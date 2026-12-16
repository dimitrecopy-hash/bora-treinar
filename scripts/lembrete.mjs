// Rotina do Bora Treinar — roda no GitHub Actions a cada 30 minutos. Faz cinco coisas:
// 1) Troféus: na virada da semana, grava na estante do grupo se o chefão foi derrotado.
// 2) Cutucadas: entrega a notificação para quem foi cutucado.
// 3) Volta por cima: avisa o grupo quando alguém volta a treinar depois de 3+ dias parado.
// 4) Lembrete diário: depois do horário escolhido, se a pessoa ainda não treinou, o chefão provoca.
// 5) Domingo à noite: resumo da semana. Segunda de manhã: lembrete da pesagem.
import admin from 'firebase-admin';
import webpush from 'web-push';
import { danoDos, partes, somaDias, semanaDe, diasEntre, faltamDias, chefaoDa, vidaDo, vidaExtra, provocacao } from '../js/jogo.js';
import { CHEFOES } from '../js/chefoes.js';

const VAPID_PUBLICA = 'BN30F1baZS1IErExS50oYQ52LY_WPiJ4JPa3dm4X3G_dhjvScWb5FB4S-pprNt7wLbHzmIBXLq-dJDsUGrjDWgw';
if (!process.env.FIREBASE_SA || !process.env.VAPID_PRIVATE) { console.log('Faltam os segredos FIREBASE_SA ou VAPID_PRIVATE.'); process.exit(1); }
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SA)) });
webpush.setVapidDetails('mailto:boooratreinar@gmail.com', VAPID_PUBLICA, process.env.VAPID_PRIVATE);
const db = admin.firestore();
const FV = admin.firestore.FieldValue;

const agora = partes(), dia = agora.dia, semana = semanaDe(dia), minAgora = agora.hora * 60 + agora.minuto;
const TESTE = process.env.TESTE_UID || '';   // testar com uma pessoa só: manda o lembrete agora, sem olhar horário
console.log(`Agora em São Paulo: ${dia} ${agora.hora}:${String(agora.minuto).padStart(2, '0')} (dia da semana ${agora.dow})`);

// ---------- leitura ----------
const users = new Map(); (await db.collection('users').get()).forEach(d => users.set(d.id, { ref: d.ref, ...d.data() }));
const grupos = new Map();
async function grupo(gid) {
  if (grupos.has(gid)) return grupos.get(gid);
  const g = await db.doc(`grupos/${gid}`).get();
  if (!g.exists) { grupos.set(gid, null); return null; }
  const membros = {}; (await db.collection(`grupos/${gid}/membros`).get()).forEach(d => { membros[d.id] = d.data(); });
  const treinos = (await db.collection(`grupos/${gid}/treinos`).where('dia', '>=', somaDias(dia, -14)).get()).docs.map(d => ({ ref: d.ref, ...d.data() }));
  const info = { id: gid, ref: g.ref, ...g.data(), membros, treinos };
  grupos.set(gid, info); return info;
}
function estado(g, sem, diaRef) {
  const { n, c, temporada } = chefaoDa(g.inicio || dia, sem);
  const doSem = g.treinos.filter(t => t.semana === sem);
  const v0 = vidaDo(Object.keys(g.membros).length, n), vida = v0 + vidaExtra(c, v0, doSem, sem, diaRef);
  const dano = danoDos(doSem, c).total;
  return { n, c, temporada, doSem, vida, dano, frac: Math.min(1, dano / vida) };
}

// ---------- envio ----------
let enviados = 0;
async function enviar(uid, msg) {
  const u = users.get(uid);
  if (!u?.push?.ativo || !u.push.sub) return false;
  try {
    await webpush.sendNotification(JSON.parse(u.push.sub), JSON.stringify(msg), { TTL: 6 * 3600, urgency: 'normal' });
    enviados++; return true;
  } catch (e) {
    console.log(`  falhou para ${u.nome} (${e.statusCode || e.message})`);
    if (e.statusCode === 404 || e.statusCode === 410) await u.ref.update({ 'push.ativo': false, 'push.motivo': 'inscrição expirada' });
    return false;
  }
}
const treinouHoje = (g, uid) => g.treinos.some(t => t.uid === uid && t.dia === dia);

// Grupos que têm alguém cadastrado
for (const u of users.values()) if (u.grupoId) await grupo(u.grupoId);

// ---------- 1) troféus da semana passada ----------
const passada = somaDias(semana, -7);
for (const g of grupos.values()) {
  if (!g || passada < semanaDe(g.inicio || dia)) continue;
  if ((g.trofeus || []).some(t => t.semana === passada)) continue;
  const st = estado(g, passada, semana);
  const t = { semana: passada, id: st.c.id, nome: st.c.nome, temp: st.temporada, vencido: st.dano >= st.vida, dano: Math.min(st.dano, st.vida), vida: st.vida };
  await g.ref.update({ trofeus: FV.arrayUnion(t) });
  console.log(`Troféu ${g.nome}: ${t.nome} ${t.vencido ? 'derrotado' : 'escapou'}`);
}

// ---------- 2) cutucadas ----------
for (const [uid, u] of users) {
  const g = u.grupoId && grupos.get(u.grupoId); if (!g || !g.membros[uid]) continue;
  for (const [alvo, d] of Object.entries(u.cutucadas || {})) {
    if (d !== dia || (u.cutucadasEnviadas || {})[alvo] === dia) continue;
    await u.ref.update({ [`cutucadasEnviadas.${alvo}`]: dia });
    const a = users.get(alvo);
    if (!a || a.grupoId !== u.grupoId || !g.membros[alvo] || treinouHoje(g, alvo)) continue;
    await a.ref.update({ cutucadoPor: { nome: u.nome, dia } });
    console.log(`Cutucada: ${u.nome} → ${a.nome}`);
    await enviar(alvo, { titulo: `${u.nome} te cutucou 👉`, texto: 'Bora treinar hoje? Até 10 minutinhos de treino rápido em casa já machucam o chefão.', tag: 'cutucada', url: './#rapido' });
  }
}

// ---------- 3) volta por cima ----------
for (const g of grupos.values()) {
  if (!g) continue;
  for (const t of g.treinos.filter(x => x.dia === dia && x.voltou && !x.avisado)) {
    await t.ref.update({ avisado: true });
    const quem = g.membros[t.uid]?.nome || t.nome;
    console.log(`Voltou pro ringue: ${quem}`);
    for (const uid of Object.keys(g.membros)) if (uid !== t.uid)
      await enviar(uid, { titulo: `👏 ${quem} voltou pro ringue!`, texto: `Depois de uns dias parad${g.membros[t.uid]?.gen || 'a'}, ${quem} treinou hoje. Manda um aplauso no mural!`, tag: 'voltou', url: './#mural' });
  }
}

// ---------- 4 e 5) lembretes de cada pessoa ----------
for (const [uid, u] of users) {
  if (!u.grupoId || (TESTE && uid !== TESTE)) continue;
  const g = grupos.get(u.grupoId); if (!g || !g.membros[uid] || !u.push?.ativo) continue;
  const m = g.membros[uid], env = u.enviado || {};

  // Pesagem da semana: segunda, das 7h ao meio-dia.
  if (agora.dow === 1 && minAgora >= 7 * 60 && minAgora < 12 * 60 && env.pesagem !== dia) {
    const calca = +dia.slice(8) <= 7 ? ' E é a primeira semana do mês: dia de anotar a numeração da calça.' : '';
    if (await enviar(uid, { titulo: 'Pesagem da semana ⚖️', texto: `Bom dia, ${u.nome}! Suba na balança antes do café e registre no app. Só você vê.${calca}`, tag: 'pesagem', url: './#perfil' }))
      await u.ref.update({ 'enviado.pesagem': dia });
  }

  // Domingo a partir das 20h: fechamento da semana.
  if (agora.dow === 7 && minAgora >= 20 * 60 && env.resumo !== semana) {
    const st = estado(g, semana, somaDias(semana, 7));
    const prox = CHEFOES[(st.n + 1) % CHEFOES.length].com;
    const Cap = x => x[0].toUpperCase() + x.slice(1);
    const venceu = st.dano >= st.vida;
    if (await enviar(uid, {
      titulo: venceu ? `🏆 Vocês derrotaram ${st.c.com}!` : `🏁 Fechamento da semana`,
      texto: venceu ? `Abre o app: tem baú, troféu e uma mensagem pra você. Segunda vem ${prox}.` : `${Cap(st.c.com)} escapou por ${st.vida - st.dano} de vida. Abre o app: tem uma mensagem pra você. Segunda vem ${prox}.`,
      tag: 'domingo', url: './#inicio'
    })) await u.ref.update({ 'enviado.resumo': semana });
  }

  // Provocação diária.
  const [hh, mm] = String(u.push.hora || '18:30').split(':').map(Number);
  const minEscolhido = hh * 60 + (mm || 0);
  const naJanela = minAgora >= minEscolhido && minAgora - minEscolhido < 180;
  if (!TESTE && (!naJanela || env.lembrete === dia)) continue;
  if (treinouHoje(g, uid) && !TESTE) { await u.ref.update({ 'enviado.lembrete': dia }); continue; }

  const st = estado(g, semana, dia);
  const entrou = m.entrouEm?.toDate ? partes(m.entrouEm.toDate()).dia : dia;
  const parado = diasEntre(m.ultimoTreino || entrou, dia) >= 3;
  const quemBateu = Object.entries(g.membros).find(([id]) => id !== uid && treinouHoje(g, id));
  const vars = { nome: u.nome, gen: u.gen || 'a', outro: quemBateu?.[1]?.nome, vida: Math.max(0, st.vida - st.dano), dias: faltamDias(dia) };
  let idx = +dia.slice(8) + uid.charCodeAt(0), msg;
  for (let k = 0; k < 4; k++, idx++) {
    msg = provocacao(st.c, parado ? 'parado' : 'nao', st.frac, idx, vars);
    if (!msg.join(' ').includes('Alguém do grupo')) break;
  }
  if (st.dano >= st.vida) msg = [`Fui derrotad${st.c.gen} ... por enquanto 😵`.replace(' ...', '...'), `Mas segunda eu volto, ${u.nome}. Treina hoje para chegar forte na próxima semana.`];
  console.log(`- ${u.nome}: ${parado ? 'parado' : 'fase ' + (st.frac * 100 | 0) + '%'} → ${msg[0]}`);
  if (await enviar(uid, { titulo: `${st.c.nome}: ${msg[0]}`, texto: msg[1], tag: 'chefao', url: './#rapido' }))
    await u.ref.update({ 'enviado.lembrete': dia });
}
console.log(`Notificações enviadas: ${enviados}`);
process.exit(0);
