// Lembrete do chefão — roda no GitHub Actions a cada 30 minutos.
// Para cada pessoa com o lembrete ligado: se já passou do horário dela e ela ainda
// não treinou hoje, o chefão da semana manda uma provocação (uma vez por dia).
// Na segunda de manhã, manda também o lembrete da pesagem semanal.
import admin from 'firebase-admin';
import webpush from 'web-push';
import { CHEFOES } from '../js/chefoes.js';
import { partes, somaDias, semanaDe, diasEntre, faltamDias, chefaoDa, vidaDo, vidaExtra, provocacao } from '../js/jogo.js';

const VAPID_PUBLICA = 'BN30F1baZS1IErExS50oYQ52LY_WPiJ4JPa3dm4X3G_dhjvScWb5FB4S-pprNt7wLbHzmIBXLq-dJDsUGrjDWgw';
if (!process.env.FIREBASE_SA || !process.env.VAPID_PRIVATE) { console.log('Faltam os segredos FIREBASE_SA ou VAPID_PRIVATE.'); process.exit(1); }
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SA)) });
webpush.setVapidDetails('mailto:boooratreinar@gmail.com', VAPID_PUBLICA, process.env.VAPID_PRIVATE);
const db = admin.firestore();

const agora = partes(), dia = agora.dia, semana = semanaDe(dia);
const minAgora = agora.hora * 60 + agora.minuto;
const TESTE = process.env.TESTE_UID || '';   // para testar com uma pessoa só, ignorando o horário
console.log(`Agora em São Paulo: ${dia} ${agora.hora}:${String(agora.minuto).padStart(2, '0')} (dia da semana ${agora.dow})`);

const grupos = new Map();
async function grupo(gid) {
  if (grupos.has(gid)) return grupos.get(gid);
  const g = await db.doc(`grupos/${gid}`).get();
  if (!g.exists) { grupos.set(gid, null); return null; }
  const membros = {}; (await db.collection(`grupos/${gid}/membros`).get()).forEach(d => { membros[d.id] = d.data(); });
  const treinos = (await db.collection(`grupos/${gid}/treinos`).where('dia', '>=', somaDias(dia, -14)).get()).docs.map(d => d.data());
  const info = { ...g.data(), membros, treinos };
  grupos.set(gid, info); return info;
}

async function enviar(ref, u, msg) {
  try {
    await webpush.sendNotification(JSON.parse(u.push.sub), JSON.stringify(msg), { TTL: 6 * 3600, urgency: 'normal' });
    return true;
  } catch (e) {
    console.log(`  falhou (${e.statusCode || e.message})`);
    if (e.statusCode === 404 || e.statusCode === 410) await ref.update({ 'push.ativo': false, 'push.motivo': 'inscrição expirada' });
    return false;
  }
}

let enviados = 0;
for (const d of (await db.collection('users').get()).docs) {
  const u = d.data(), ref = d.ref;
  if (!u.push?.ativo || !u.push?.sub || !u.grupoId) continue;
  if (TESTE && d.id !== TESTE) continue;
  const g = await grupo(u.grupoId); if (!g) continue;
  const m = g.membros[d.id]; if (!m) continue;          // dono que não joga não recebe provocação
  const env = u.enviado || {};

  // 1) Pesagem da semana: segunda, das 7h ao meio-dia.
  if ((agora.dow === 1 && minAgora >= 7 * 60 && minAgora < 12 * 60 && env.pesagem !== dia) || TESTE) {
    const calca = +dia.slice(8) <= 7 ? ' E é a primeira semana do mês: dia de anotar a numeração da calça.' : '';
    if (await enviar(ref, u, { titulo: 'Pesagem da semana ⚖️', texto: `Bom dia, ${u.nome}! Suba na balança antes do café e registre no app. Só você vê.${calca}`, tag: 'pesagem', url: './#perfil' })) {
      await ref.update({ 'enviado.pesagem': dia }); enviados++;
    }
  }

  // 2) Provocação diária: depois do horário escolhido, uma vez por dia, só se ainda não treinou.
  const [hh, mm] = String(u.push.hora || '18:30').split(':').map(Number);
  const minEscolhido = hh * 60 + (mm || 0);
  const naJanela = minAgora >= minEscolhido && minAgora - minEscolhido < 180;
  if (!TESTE && (!naJanela || env.lembrete === dia)) continue;
  const treinouHoje = g.treinos.some(t => t.uid === d.id && t.dia === dia);
  if (treinouHoje && !TESTE) { await ref.update({ 'enviado.lembrete': dia }); continue; }

  const { n, c } = chefaoDa(g.inicio || dia, semana);
  const doSemana = g.treinos.filter(t => t.semana === semana);
  const vida0 = vidaDo(Object.keys(g.membros).length, n);
  const vida = vida0 + vidaExtra(c, vida0, doSemana, semana, dia);
  const dano = doSemana.reduce((s, t) => s + (t.xp || 0), 0), frac = Math.min(1, dano / vida);
  const entrou = m.entrouEm?.toDate ? partes(m.entrouEm.toDate()).dia : dia;
  const ref3 = m.ultimoTreino || entrou;
  const parado = diasEntre(ref3, dia) >= 3;
  const quemBateu = Object.entries(g.membros).find(([uid]) => uid !== d.id && g.treinos.some(t => t.uid === uid && t.dia === dia));
  const vars = { nome: u.nome, gen: u.gen || 'a', outro: quemBateu?.[1]?.nome, vida: Math.max(0, vida - dano), dias: faltamDias(dia) };
  let idx = +dia.slice(8) + d.id.charCodeAt(0), msg;
  for (let tent = 0; tent < 4; tent++, idx++) {
    msg = provocacao(c, parado ? 'parado' : 'nao', frac, idx, vars);
    if (!msg.join(' ').includes('Alguém do grupo')) break;
  }
  if (dano >= vida) msg = ['Fui derrotado... por enquanto 😵', `Mas segunda eu volto, ${u.nome}. Aproveita e treina hoje para começar a próxima semana forte.`];
  console.log(`- ${u.nome}: ${parado ? 'parado' : 'fase ' + (frac * 100 | 0) + '%'} → ${msg[0]}`);
  if (await enviar(ref, u, { titulo: `${c.nome}: ${msg[0]}`, texto: msg[1], tag: 'chefao', url: './#registrar' })) {
    await ref.update({ 'enviado.lembrete': dia }); enviados++;
  }
}
console.log(`Notificações enviadas: ${enviados}`);
process.exit(0);
