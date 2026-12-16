// =====================================================================
// BORA TREINAR — o comportamento do app
// Ciclo de sempre: o dado muda no banco → o app recebe → redesenha a tela.
// =====================================================================
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, signOut, deleteUser, reauthenticateWithPopup
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  initializeFirestore, persistentLocalCache, doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, where,
  onSnapshot, getDocs, writeBatch, increment, serverTimestamp, deleteField, arrayUnion
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';
import { CAMPOS, textoDoPdf, extrairCampos, analise } from './bio.js';
import { monstro, CHEFOES, armaduraDe } from './chefoes.js';
import { EXERCICIOS, ROTINAS, TRABALHO, DESCANSO, rotinaDoDia, mensagemDomingo, OBJETIVOS } from './conteudo.js';
import {
  ATIVS, INT, HUMOR, CORES, danoDos, diasEntre, partes, hoje, somaDias, semanaDe, faltamDias, chefaoDa, vidaDo, vidaExtra,
  calcXp, kcalDe, nivelDe, provocacao, tituloDe, proximoTitulo, HUMOR_BAIXO, DIST, ritmo, fmtTempo, fmtDist
} from './jogo.js';

// Chave pública das notificações (a privada fica só no GitHub, como segredo).
const VAPID_PUBLICA = 'BN30F1baZS1IErExS50oYQ52LY_WPiJ4JPa3dm4X3G_dhjvScWb5FB4S-pprNt7wLbHzmIBXLq-dJDsUGrjDWgw';
const LINK_APP = 'https://dimitrecopy-hash.github.io/bora-treinar/';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
auth.languageCode = 'pt';
let db;
try { db = initializeFirestore(app, { localCache: persistentLocalCache() }); } catch (e) { db = initializeFirestore(app, {}); }

// ---------- utilidades ----------
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fotoOk = f => typeof f === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f) ? f : '';
const corDe = uid => CORES[[...uid].reduce((s, ch) => s + ch.charCodeAt(0), 0) % CORES.length];
function aviso(txt) { const t = $('toast'); t.textContent = txt; t.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(() => t.classList.remove('on'), 3200); }
function confirmar(tit, txt, rotulo = 'Confirmar') {
  return new Promise(ok => {
    $('confTit').textContent = tit; $('confTxt').textContent = txt; $('confSim').textContent = rotulo;
    const c = $('confirma'); c.classList.add('on'); c.setAttribute('aria-hidden', 'false');
    const fim = v => { c.classList.remove('on'); c.setAttribute('aria-hidden', 'true'); $('confSim').onclick = $('confNao').onclick = null; ok(v); };
    $('confSim').onclick = () => fim(true); $('confNao').onclick = () => fim(false);
  });
}

// ---------- estado (a "memória" do app enquanto está aberto) ----------
const S = {
  user: null, perfil: null, grupo: null, membros: {}, treinos: [], medidas: { pesagens: [], calcas: [] },
  sel: { ativ: 'muscu', min: 30, seg: null, km: null, int: 'media' }, tela: 'carregando', ouvintes: [], salvando: false
};
const desligar = () => { S.ouvintes.forEach(f => f()); S.ouvintes = []; };

// ---------- navegação entre telas ----------
const TELAS_JOGO = ['inicio', 'registrar', 'rapido', 'mural', 'grupo', 'perfil'];
function ir(tela, semHistorico) {
  if ((tela === 'registrar' || tela === 'rapido') && !souJogador()) tela = 'inicio';
  if (S.tela === 'rapido' && tela !== 'rapido') pararRapido(true);
  S.tela = tela;
  document.querySelectorAll('.tela').forEach(s => s.classList.toggle('on', s.id === 't-' + tela));
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.ir === tela));
  $('nav').classList.toggle('off', !TELAS_JOGO.includes(tela));
  if (!semHistorico && TELAS_JOGO.includes(tela)) history.pushState({ tela }, '', '#' + tela);
  desenhar();
  window.scrollTo(0, 0);
}
window.addEventListener('popstate', e => { if (e.state?.tela && S.grupo) ir(e.state.tela, true); });

// ---------- cálculos derivados do estado ----------
const souJogador = () => !!(S.user && S.membros[S.user.uid]);
const souDono = () => !!(S.user && S.grupo && S.grupo.dono === S.user.uid);
function estadoSemana() {
  const dia = hoje(), semana = semanaDe(dia);
  const { n, c, temporada } = chefaoDa(S.grupo?.inicio || dia, semana);
  const treinosSemana = S.treinos.filter(t => t.semana === semana);
  const jogadores = Object.keys(S.membros).length;
  const vidaBase = vidaDo(jogadores, n);
  const extra = vidaExtra(c, vidaBase, treinosSemana, semana, dia);
  const vida = vidaBase + extra;
  const dd = danoDos(treinosSemana, c), dano = dd.total, porPessoa = dd.porPessoa;
  return { dia, semana, n, c, temporada, treinosSemana, vida, extra, dano, frac: Math.min(1, dano / vida), porPessoa, dd };
}
// Curativos: um por treino da semana (até 6). Na segunda o chefão está inteiro.
const curativosDe = st => Math.min(6, st.treinosSemana.length);
function corrente() {
  const jog = Math.max(1, Object.keys(S.membros).length), precisa = Math.ceil(jog / 2), dia = hoje();
  const porDia = {}; S.treinos.forEach(t => { (porDia[t.dia] ||= new Set()).add(t.uid); });
  const ok = d => (porDia[d]?.size || 0) >= precisa;
  const ult7 = Array.from({ length: 7 }, (_, i) => ok(somaDias(dia, i - 6)));
  let n = 0, d = ok(dia) ? dia : somaDias(dia, -1);
  while (ok(d) && n < 14) { n++; d = somaDias(d, -1); }
  return { n, ult7 };
}

// ---------- avatar com foto e adesivo de ânimo ----------
function avatar(m, tam = '') {
  const f = fotoOk(m?.foto), humor = m?.humorDia === hoje() ? m.humor : '';
  const fundo = f ? `background-image:url(${f})` : `background:${m?.cor || '#999'}`;
  return `<div class="av ${tam}" style="${fundo}">${f ? '' : esc((m?.nome || '?')[0])}${humor ? `<span class="st">${esc(humor)}</span>` : ''}</div>`;
}

// =====================================================================
// DESENHAR (cada tela)
// =====================================================================
function desenhar() {
  const eu = S.user && S.membros[S.user.uid];
  // Topo estilo jogo: sequência do grupo (chama), nível (gema) e foto.
  if (S.perfil && S.grupo) {
    const cr = corrente().n;
    $('eu').innerHTML = `<button class="st fogo" data-info="fogo" aria-label="Corrente do grupo: ${cr} dias"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 4 7 6.5 7 12.5A7 7 0 0 1 5 14.5c0-3.5 2.5-5 2.5-8 2.5 1.2 3.6 3.6 3.6 5.8C12.3 10 12.6 6 12 2z"/></svg>${cr}</button>` +
      (eu ? `<button class="st niv" data-info="nivel" aria-label="Seu nível">Nv ${nivelDe(eu.xpTotal)}</button>` : '') +
      avatar(eu || { ...S.perfil, cor: corDe(S.user.uid) }, 'p');
  } else $('eu').innerHTML = '';
  $('navMais').style.visibility = souJogador() ? '' : 'hidden';
  ({ inicio: desenharInicio, rapido: desenharRapido, registrar: desenharRegistrar, mural: desenharMural, grupo: desenharGrupo, perfil: desenharPerfil, cadastro: desenharCadastro })[S.tela]?.();
}

function desenharInicio() {
  if (!S.grupo) return;
  const st = estadoSemana(), resta = Math.max(0, st.vida - st.dano), eu = S.membros[S.user.uid];
  $('blocoHumor').classList.toggle('oculto', !eu);
  $('botoesTreino').classList.toggle('oculto', !eu);
  const ban = [], treinouHoje = S.treinos.some(t => t.uid === S.user.uid && t.dia === st.dia);
  const cut = S.perfil?.cutucadoPor;
  if (eu && cut?.dia === st.dia && !treinouHoje) ban.push(`<div class="banner cut"><span>👉 <b>${esc(cut.nome)}</b> te cutucou: bora treinar hoje?</span><button data-ir="rapido">10 min agora</button></div>`);
  const hojeQuem = new Set(S.treinos.filter(t => t.dia === st.dia).map(t => t.uid));
  if (Object.keys(S.membros).length >= 2) ban.push(hojeQuem.size >= 2
    ? `<div class="banner combo"><span>🔥 <b>COMBO de hoje!</b> ${hojeQuem.size} pessoas treinaram: todo dano de hoje vale +20%.</span></div>`
    : `<div class="banner combo"><span>⚡ ${hojeQuem.size === 1 ? 'Falta só mais 1 pessoa treinar hoje' : 'Se 2 pessoas treinarem hoje'} para liberar o <b>COMBO</b>: +20% de dano para todos.</span></div>`);
  $('banners').innerHTML = ban.join('');
  $('verDomingo').classList.toggle('oculto', !janelaDomingo() || ((S.grupo.inicio || hoje()) >= somaDias(semanaFechada(), 5) && !S.treinos.some(t => t.semana === semanaFechada())));
  checarBau(st); checarDomingo();
  $('avisoDono').classList.toggle('oculto', !!eu);
  if (eu) $('humor').innerHTML = HUMOR.map(h => `<button data-h="${h[0]}" class="${eu.humorDia === st.dia && eu.humor === h[0] ? 'on' : ''}"><span>${h[0]}</span>${h[1]}</button>`).join('');
  $('bossNome').textContent = st.c.nome;
  $('bossArm').classList.toggle('oculto', st.temporada < 2);
  $('bossArm').textContent = `🛡️ Temporada ${st.temporada}: voltou ${armaduraDe(st.temporada)} (+${(st.temporada - 1) * 10}% de vida)`;
  $('bossPoder').textContent = (st.n < 2 ? 'Semana de aquecimento: chefão 40% mais fraco · ' : '') + st.c.poder;
  if (st.extra) $('bossPoder').textContent += ` · as desculpas devolveram ${st.extra} de vida`;
  $('bossMini').innerHTML = monstro(st.frac, false, curativosDe(st), st.c, st.temporada);
  $('vida').style.width = (resta / st.vida * 100) + '%';
  $('vidaTxt').textContent = resta ? `Vida: ${resta} de ${st.vida}` : (st.c.gen === 'a' ? 'DERROTADA! 🏆' : 'DERROTADO! 🏆');
  $('bossFala').classList.toggle('oculto', !!resta);
  $('bossFala').textContent = resta ? '' : `“${st.c.derrota.replace(/\{o\}/g, S.perfil?.gen || 'a')}” · Bônus de vitória: treinos até domingo valem +50% de XP.`;
  const f = faltamDias(st.dia); $('faltam').textContent = f === 0 ? 'último dia!' : f === 1 ? 'falta 1 dia' : `faltam ${f} dias`;
  const noite = partes().hora >= 19 && !treinouHoje;
  $('cartaRapido').classList.toggle('noite', noite);
  $('rapTit').textContent = noite ? 'Ainda dá tempo hoje!' : 'Sem tempo hoje?';
  const lista = Object.entries(S.membros);
  $('fatias').innerHTML = lista.map(([uid, m]) => `<i style="width:${Math.min(100, (st.porPessoa[uid] || 0) / st.vida * 100)}%;background:${m.cor}"></i>`).join('');
  $('leg').innerHTML = lista.map(([uid, m]) => `<span style="--c:${m.cor}">${esc(m.nome)} ${m.humorDia === st.dia ? esc(m.humor || '') : ''} ${Math.min(100, Math.round((st.porPessoa[uid] || 0) / st.vida * 100))}%</span>`).join('') || '<span>Ninguém no grupo ainda. Convide pelo código na aba Grupo.</span>';
  const cr = corrente();
  contar($('corrN'), cr.n);
  $('corr').innerHTML = cr.ult7.map(c => `<i class="${c ? 'ok' : ''}"></i>`).join('');
  contar($('meuXp'), eu ? (st.porPessoa[S.user.uid] || 0) : st.dano);
  $('meuXpTxt').textContent = eu ? 'seu XP na semana' : 'dano do grupo na semana';
}

function ctxXp() {
  const st = estadoSemana(), eu = S.membros[S.user.uid] || {};
  const passada = somaDias(st.semana, -7);
  const ativsPassada = new Set(S.treinos.filter(t => t.uid === S.user.uid && t.semana === passada).map(t => t.ativ));
  const p = partes();
  return {
    c: st.c, hora: p.hora, dow: p.dow, ultimoTreino: eu.ultimoTreino || null, diaHoje: st.dia, ativsSemanaPassada: ativsPassada,
    humorBaixo: eu.humorDia === st.dia && HUMOR_BAIXO.includes(eu.humor), primeiroDoDia: !S.treinos.some(t => t.dia === st.dia), derrotado: st.dano >= st.vida
  };
}
function desenharRegistrar() {
  const s = S.sel;
  $('ativs').innerHTML = ATIVS.map(a => `<button class="ativ ${a.id === s.ativ ? 'on' : ''}" data-a="${a.id}">${a.nome}</button>`).join('');
  const segT = s.seg || s.min * 60, d = DIST[s.ativ];
  if (document.activeElement !== $('tempo')) $('tempo').value = fmtTempo(segT);
  $('tempoDica').textContent = d ? 'Toque no número para digitar o tempo exato, ex.: 27:45' : 'Toque no número para digitar o tempo exato.';
  $('distBox').classList.toggle('oculto', !d);
  if (d) {
    $('distUn').textContent = d.un;
    const rt = ritmo(s.ativ, s.km, segT), rec = rt && recordeDe(s.ativ);
    $('ritmoPrev').textContent = !s.km ? 'Coloque a distância para ver seu ritmo.' :
      `${d.tipo === 'vel' ? 'Velocidade média' : 'Ritmo'}: ${rt.txt}` + (rec && (rt.maior ? rt.v > rec.v : rt.v < rec.v) ? ' · novo recorde! 🏅' : '');
  }
  document.querySelectorAll('#intens button').forEach(b => b.classList.toggle('on', b.dataset.i === s.int));
  const r = calcXp(s.ativ, s.min, s.int, ctxXp());
  const st = estadoSemana(), livre = st.dd.restanteHoje(S.user.uid, st.dia), dano = Math.min(r.xp, livre);
  $('pXp').textContent = '+' + r.xp;
  $('pDano').textContent = livre <= 0 ? 'Você já deu o dano máximo de hoje no chefão. O XP ainda conta para o seu nível.' : dano < r.xp ? `Dano no chefão: ${dano} (máximo de 100 por dia). O XP inteiro conta para o seu nível.` : `Dano no chefão: ${dano}`;
  $('pKcal').textContent = '≈ ' + kcalDe(s.ativ, s.min, s.int, S.perfil?.peso, S.perfil?.idade);
  $('pBonus').textContent = r.bonus.join(' · ');
}

function quando(t) {
  const ms = t.criadoEm?.toMillis ? t.criadoEm.toMillis() : Date.now();
  const p = partes(new Date(ms)), d = hoje();
  const h = `${p.hora}h${String(p.minuto).padStart(2, '0')}`;
  return p.dia === d ? 'hoje, ' + h : p.dia === somaDias(d, -1) ? 'ontem, ' + h : p.dia.split('-').reverse().slice(0, 2).join('/') + ', ' + h;
}
function desenharMural() {
  const lista = [...S.treinos].sort((a, b) => (b.criadoEm?.toMillis?.() || Date.now()) - (a.criadoEm?.toMillis?.() || Date.now())).slice(0, 40);
  const quemDia = {}; S.treinos.forEach(t => { (quemDia[t.dia] ||= new Set()).add(t.uid); });
  const combos = new Set(Object.keys(quemDia).filter(d => quemDia[d].size >= 2));
  $('mural').innerHTML = lista.length ? lista.map(t => {
    const m = S.membros[t.uid] || { nome: t.nome, cor: '#999' };
    const ativ = (ATIVS.find(a => a.id === t.ativ) || { nome: 'treino' }).nome.toLowerCase();
    const rs = t.reacoes || {}, minha = rs[S.user.uid];
    const cont = e => Object.values(rs).filter(x => x === e).length;
    return `<div class="post">${avatar(m)}<div>
      <p><b>${esc(m.nome)}</b> fez ${t.km ? fmtDist(t.ativ, t.km) + ' de ' : t.min + ' min de '}${t.rapido ? 'treino rápido em casa' : esc(ativ)}${t.km ? ` em ${t.min} min` : ''} (${INT[t.int]?.nome || ''}) · +${t.xp} XP</p><small>${quando(t)}</small>
      <div>${t.voltou ? '<span class="selo">🔁 Voltou pro ringue!</span>' : ''}${t.rapido ? '<span class="selo">⚡ 10 min em casa</span>' : ''}${combos.has(t.dia) ? '<span class="selo">🔥 dia de COMBO</span>' : ''}</div>
      ${fotoOk(t.foto) ? `<img class="fotoTreino" src="${t.foto}" alt="Foto do treino de ${esc(m.nome)}" loading="lazy">` : ''}
      <div class="reac">${['👏', '💪', '🔥'].map(e => `<button data-m="${esc(t.id)}" data-e="${e}" class="${minha === e ? 'on' : ''}" ${t.uid === S.user.uid ? 'disabled' : ''}>${e} ${cont(e)}</button>`).join('')}</div>
    </div></div>`;
  }).join('') : '<p class="vazio">Nenhum treino nos últimos 14 dias. O primeiro a treinar inaugura o mural!</p>';
}

function destaques(st) {
  const ent = Object.entries(S.membros); if (!ent.length) return [];
  const passada = somaDias(st.semana, -7), r = [];
  const cont = uid => st.treinosSemana.filter(t => t.uid === uid).length;
  const top = ent.map(([u, m]) => [m, cont(u)]).sort((a, b) => b[1] - a[1])[0];
  if (top[1] > 0) r.push(['Mais constante', `${top[0].nome} · ${top[1]} treino${top[1] > 1 ? 's' : ''}`]);
  const xpPassada = u => S.treinos.filter(t => t.uid === u && t.semana === passada).reduce((s, t) => s + t.xp, 0);
  const evo = ent.filter(([u]) => xpPassada(u) > 0).map(([u, m]) => [m, (st.porPessoa[u] || 0) - xpPassada(u)]).sort((a, b) => b[1] - a[1])[0];
  if (evo && evo[1] > 0) r.push(['Maior evolução', `${evo[0].nome} · +${evo[1]} XP vs semana passada`]);
  const animou = {}; st.treinosSemana.forEach(t => Object.keys(t.reacoes || {}).forEach(u => { animou[u] = (animou[u] || 0) + 1; }));
  const an = Object.entries(animou).filter(([u]) => S.membros[u]).sort((a, b) => b[1] - a[1])[0];
  if (an) r.push(['Quem mais animou', `${S.membros[an[0]].nome} · ${an[1]} reações`]);
  const volta = [...st.treinosSemana].filter(t => t.voltou && S.membros[t.uid]).pop();
  if (volta) r.push(['Voltou com tudo', `${S.membros[volta.uid].nome} · voltou a treinar depois de uns dias parad${S.membros[volta.uid].gen || 'a'}`]);
  return r;
}
function desenharGrupo() {
  if (!S.grupo) return;
  const st = estadoSemana(), ent = Object.entries(S.membros);
  $('grupoNome').textContent = 'Grupo ' + S.grupo.nome;
  $('grupoSub').textContent = `${ent.length} participante${ent.length === 1 ? '' : 's'} · sem limite de participantes`;
  $('membros').innerHTML = ent.sort((a, b) => (st.porPessoa[b[0]] || 0) - (st.porPessoa[a[0]] || 0)).map(([u, m]) => {
    const n = st.treinosSemana.filter(t => t.uid === u).length;
    const treinou = S.treinos.some(t => t.uid === u && t.dia === st.dia), jaCutuquei = S.perfil?.cutucadas?.[u] === st.dia;
    const botao = u !== S.user.uid && souJogador() && !treinou ? `<button class="cutucar" data-cutucar="${esc(u)}" ${jaCutuquei ? 'disabled' : ''}>${jaCutuquei ? 'Cutucado ✔' : '👉 Cutucar'}</button>` : treinou ? '<span class="selo">treinou hoje ✔</span>' : '';
    return `<div class="membro">${avatar(m)}<div class="t"><b>${esc(m.nome)}</b><br><small>${n} treino${n === 1 ? '' : 's'} na semana · ${st.porPessoa[u] || 0} de dano · nível ${nivelDe(m.xpTotal)} (${tituloDe(nivelDe(m.xpTotal))})</small></div>${botao}</div>`;
  }).join('') || '<p class="vazio">Ainda ninguém. Mande o código abaixo.</p>';
  const d = destaques(st);
  $('dest').innerHTML = d.length ? d.map(x => `<div><b>${x[0]}</b><span>${esc(x[1])}</span></div>`).join('') : '<p class="vazio">Os destaques aparecem depois dos primeiros treinos da semana.</p>';
  desenharEstante(st);
  $('codigo').textContent = S.grupo.codigo;
  $('linkApp').textContent = LINK_APP;
}

function desenharPerfil() {
  const eu = S.membros[S.user.uid];
  $('blocoMedidas').classList.toggle('oculto', !eu);
  $('blocoObjetivo').classList.toggle('oculto', !eu);
  const obj = S.perfil?.objetivo || 'perder';
  document.querySelectorAll('#objPerf button').forEach(b => b.classList.toggle('on', b.dataset.obj === obj));
  $('dicas').innerHTML = OBJETIVOS[obj].dicas.map(d => `<li>${esc(d)}</li>`).join('');
  // Resumos que aparecem na linha de cada tópico fechado
  const dm = d => d.slice(8) + '/' + d.slice(5, 7);
  const ps = S.medidas.pesagens.slice(-1)[0], cs = S.medidas.calcas.slice(-1)[0];
  const bs = [...(S.medidas.bio || [])].sort((a, b) => a.data.localeCompare(b.data)).slice(-1)[0];
  $('rs-objetivo').textContent = OBJETIVOS[obj].curto;
  $('rs-peso').textContent = ps ? `${String(ps.kg).replace('.', ',')} kg · ${dm(ps.d)}` : 'sem registro';
  $('rs-calca').textContent = cs ? `${cs.n} · ${MES[+cs.m.slice(5) - 1]}` : 'sem registro';
  $('rs-bio').textContent = bs ? `${dm(bs.data)}${bs.gordura != null ? ' · gordura ' + String(bs.gordura).replace('.', ',') + '%' : ''}` : 'sem registro';
  if (!F.lista) $('rs-fotos').textContent = '🔒 só você vê';
  $('rs-lembrete').textContent = S.perfil?.push?.ativo ? 'ligado · ' + (S.perfil.push.hora || '18:30') : 'desligado';
  $('rs-cena').textContent = { auto: 'automática', completa: 'sempre completa', curta: 'sempre curta' }[S.perfil?.cena || 'auto'];
  if (eu) { desenharGrafico(); desenharCalcas(); desenharBio(); }
  const st = estadoSemana();
  const kcal = st.treinosSemana.filter(t => t.uid === S.user.uid).reduce((s, t) => s + kcalDe(t.ativ, t.min, t.int, S.perfil?.peso, S.perfil?.idade), 0);
  $('rs-kcal').textContent = S.perfil?.peso ? `≈ ${kcal} kcal` : 'informe o peso';
  $('kcalSemana').textContent = S.perfil?.peso ? `≈ ${kcal} kcal gastas em treinos nesta semana (estimativa, pode variar 20 a 30%).` : 'Informe seu peso em "Editar perfil" para ver a estimativa de calorias.';
  document.querySelectorAll('#cena button').forEach(b => b.classList.toggle('on', b.dataset.c === (S.perfil?.cena || 'auto')));
  const p = S.perfil?.push;
  $('pushOn').checked = !!p?.ativo;
  $('pushHora').value = p?.hora || '18:30';
  $('pushInfo').textContent = !('Notification' in window) || !('PushManager' in window)
    ? 'Este navegador não recebe notificações. No Android, abra pelo Chrome e instale o app.'
    : Notification.permission === 'denied' ? 'As notificações estão bloqueadas para este site nas configurações do celular.'
    : p?.ativo ? 'O chefão vai aparecer por volta desse horário nos dias em que você ainda não treinou. Pode atrasar alguns minutos.' : '';
}
function desenharGrafico() {
  const s = $('graf'), W = s.clientWidth, H = s.clientHeight;
  if (!W) return;
  const pes = S.medidas.pesagens.slice(-8).map(p => p.kg);
  if (pes.length < 2) {
    const ult = S.medidas.pesagens.slice(-1)[0];
    s.innerHTML = ult
      ? `<circle cx="${W / 2}" cy="${H / 2 - 8}" r="9" fill="var(--ok)"/>` +
        `<text x="${W / 2}" y="${H / 2 + 22}" text-anchor="middle" font-size="15" font-weight="600" fill="var(--ink)" font-family="Nunito">${String(ult.kg).replace('.', ',')} kg · ${ult.d.slice(8)}/${ult.d.slice(5, 7)}</text>` +
        `<text x="${W / 2}" y="${H / 2 + 44}" text-anchor="middle" font-size="13" fill="var(--muted)" font-family="Nunito">A linha da tendência aparece a partir da 2ª semana</text>`
      : `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-size="14" fill="var(--muted)" font-family="Nunito">Registre sua primeira pesagem abaixo</text>`;
    return;
  }
  const tend = pes.map((_, i) => { const a = pes.slice(Math.max(0, i - 3), i + 1); return a.reduce((x, y) => x + y, 0) / a.length; });
  const min = Math.min(...pes) - .5, max = Math.max(...pes) + .5, pad = 22;
  const x = i => pad + i * (W - pad * 2) / (pes.length - 1), y = v => pad + (max - v) * (H - pad * 2) / (max - min);
  const dif = tend[tend.length - 1] - tend[Math.max(0, tend.length - 4)];
  const dir = dif < -0.3 ? 'desce' : dif > 0.3 ? 'sobe' : 'estavel', bom = OBJETIVOS[S.perfil?.objetivo || 'perder'].bom;
  const seta = [{ desce: '↘ descendo', sobe: '↗ subindo', estavel: '→ estável' }[dir], dir === bom ? 'var(--ok)' : 'var(--muted)'];
  s.innerHTML = pes.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="var(--muted)" opacity=".45"/>`).join('') +
    `<polyline points="${tend.map((v, i) => x(i) + ',' + y(v)).join(' ')}" fill="none" stroke="var(--ok)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<text x="${pad}" y="16" font-size="13" fill="var(--muted)" font-family="Nunito">${pes.length} semanas</text>` +
    `<text x="${W - pad}" y="16" font-size="13" text-anchor="end" fill="${seta[1]}" font-family="Nunito" font-weight="600">tendência ${seta[0]}</text>`;
}
new ResizeObserver(desenharGrafico).observe($('graf'));
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
function desenharCalcas() {
  const cs = S.medidas.calcas.slice(-6);
  $('calcas').innerHTML = cs.length ? cs.map((c, i) => (i ? '<i>›</i>' : '') +
    `<div class="${i && c.n < cs[i - 1].n ? 'novo' : ''}"><b>${c.n}</b><small>${MES[+c.m.slice(5) - 1]}</small></div>`).join('') : '<p class="mini">Nenhuma numeração ainda.</p>';
  const atual = cs.length ? cs[cs.length - 1].n : 42;
  $('calca').innerHTML = Array.from({ length: 14 }, (_, i) => 34 + i * 2).map(n => `<option ${n === atual ? 'selected' : ''}>${n}</option>`).join('');
}

function desenharCadastro() {
  const p = S.perfil || {};
  $('cTitulo').textContent = S.perfil ? 'Editar perfil' : 'Crie seu perfil';
  if (!$('cNome').value) $('cNome').value = p.nome || S.user?.displayName?.split(' ')[0] || '';
  if (!$('cIdade').value && p.idade) $('cIdade').value = p.idade;
  if (!$('cPeso').value && p.peso) $('cPeso').value = p.peso;
  if (!S.fotoNova) $('fotoPrev').outerHTML = avatar({ ...p, cor: corDe(S.user.uid), humorDia: '' }, 'g').replace('class="av g"', 'class="av g" id="fotoPrev"');
  S.gen = S.gen || p.gen || 'a';
  S.obj = S.obj || p.objetivo || 'perder';
  document.querySelectorAll('#objCad button').forEach(b => b.classList.toggle('on', b.dataset.obj === S.obj));
  document.querySelectorAll('#gen button').forEach(b => b.classList.toggle('on', b.dataset.g === S.gen));
  $('cOkL').classList.toggle('oculto', !!S.perfil);
  $('salvarPerfil').textContent = S.perfil ? 'Salvar' : 'Continuar';
}

// =====================================================================
// LOGIN
// =====================================================================
let modoCriar = false;
$('lTroca').onclick = () => {
  modoCriar = !modoCriar;
  $('lBotao').textContent = modoCriar ? 'Criar conta' : 'Entrar';
  $('lTroca').textContent = modoCriar ? 'Já tenho conta: entrar' : 'Não tenho conta: criar agora';
  $('lSenha').autocomplete = modoCriar ? 'new-password' : 'current-password';
};
const ERROS = {
  'auth/invalid-credential': 'E-mail ou senha não conferem.', 'auth/wrong-password': 'Senha errada.',
  'auth/user-not-found': 'Não achei conta com esse e-mail. Toque em "criar agora".', 'auth/email-already-in-use': 'Esse e-mail já tem conta. Toque em "Já tenho conta".',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.', 'auth/invalid-email': 'Esse e-mail não parece válido.',
  'auth/too-many-requests': 'Muitas tentativas. Espere um pouco e tente de novo.', 'auth/network-request-failed': 'Sem internet no momento.'
};
const erroTxt = e => ERROS[e?.code] || 'Algo deu errado. Tente de novo.';
$('formEmail').onsubmit = async e => {
  e.preventDefault(); $('lErro').textContent = '';
  const em = $('lEmail').value.trim(), se = $('lSenha').value;
  try { modoCriar ? await createUserWithEmailAndPassword(auth, em, se) : await signInWithEmailAndPassword(auth, em, se); }
  catch (err) { $('lErro').textContent = erroTxt(err); }
};
$('lEsqueci').onclick = async () => {
  const em = $('lEmail').value.trim();
  if (!em) { $('lErro').textContent = 'Digite seu e-mail acima e toque de novo em "Esqueci a senha".'; return; }
  try { await sendPasswordResetEmail(auth, em); $('lErro').textContent = 'Se houver conta com esse e-mail, chegou um link para criar senha nova.'; }
  catch (err) { $('lErro').textContent = erroTxt(err); }
};
$('entrarGoogle').onclick = async () => {
  $('lErro').textContent = '';
  const prov = new GoogleAuthProvider(); prov.setCustomParameters({ prompt: 'select_account' });
  try { await signInWithPopup(auth, prov); }
  catch (err) {
    if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(err.code)) return signInWithRedirect(auth, prov);
    if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') $('lErro').textContent = erroTxt(err);
  }
};
getRedirectResult(auth).catch(err => { $('lErro').textContent = erroTxt(err); });

// =====================================================================
// QUANDO ALGUÉM ENTRA OU SAI
// =====================================================================
let inicioCarregado = false;
onAuthStateChanged(auth, user => {
  desligar(); F.lista = null; F.antes = F.depois = null; S.user = user; S.perfil = null; S.grupo = null; S.membros = {}; S.treinos = [];
  // Limpa o que ficou da pessoa anterior (celular compartilhado).
  ['cNome', 'cIdade', 'cPeso', 'gCodigo', 'gNome', 'lSenha'].forEach(id => { $(id).value = ''; });
  $('cOk').checked = false; S.gen = null; S.obj = null; S.fotoNova = null;
  if (inicioCarregado) history.replaceState(null, '', location.pathname); inicioCarregado = true;
  if (!user) { $('eu').innerHTML = ''; return ir('entrar'); }
  $('msgCarregando').textContent = 'Abrindo o seu perfil…'; ir('carregando');
  // Ouve o próprio perfil: quando ele muda, o app se reorganiza.
  S.ouvintes.push(onSnapshot(doc(db, 'users', user.uid), snap => {
    const antes = S.perfil?.grupoId;
    S.perfil = snap.exists() ? snap.data() : null;
    if (!S.perfil) return ir('cadastro');
    if (!S.perfil.grupoId) return ir('semgrupo');
    if (antes !== S.perfil.grupoId) ligarGrupo(S.perfil.grupoId); else desenhar();
  }, erroBanco));
  S.ouvintes.push(onSnapshot(doc(db, 'users', user.uid, 'privado', 'medidas'), snap => {
    S.medidas = { pesagens: [], calcas: [], ...(snap.exists() ? snap.data() : {}) };
    if ($('topDist').open) desenharDist(); else { const nd = (S.medidas.distancias || []).length; $('rs-dist').textContent = nd ? `${nd} registro${nd > 1 ? 's' : ''}` : ''; }
    if (S.tela === 'perfil') desenhar();
  }, erroBanco));
});
function erroBanco(e) { console.error(e); aviso(e.code === 'permission-denied' ? 'Sem permissão para ver isso. Saia e entre de novo.' : 'Problema de conexão. Tentando de novo…'); }

let ouvintesGrupo = [];
function ligarGrupo(gid) {
  ouvintesGrupo.forEach(f => f()); ouvintesGrupo = [];
  let prontos = 0; const pronto = () => { if (++prontos === 3 && !TELAS_JOGO.includes(S.tela)) ir(location.hash.slice(1) && TELAS_JOGO.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'inicio'); else desenhar(); };
  ouvintesGrupo.push(onSnapshot(doc(db, 'grupos', gid), snap => {
    if (!snap.exists()) { aviso('Esse grupo não existe mais.'); updateDoc(doc(db, 'users', S.user.uid), { grupoId: deleteField() }); return; }
    S.grupo = { id: gid, ...snap.data() }; pronto();
  }, erroBanco));
  ouvintesGrupo.push(onSnapshot(collection(db, 'grupos', gid, 'membros'), snap => {
    S.membros = {}; snap.forEach(d => { S.membros[d.id] = d.data(); }); pronto();
  }, erroBanco));
  // Treinos dos últimos 14 dias: servem para o chefão, a corrente, o mural e os destaques.
  ouvintesGrupo.push(onSnapshot(query(collection(db, 'grupos', gid, 'treinos'), where('dia', '>=', somaDias(hoje(), -14))), snap => {
    S.treinos = snap.docs.map(d => ({ id: d.id, ...d.data() })); pronto();
  }, erroBanco));
  S.ouvintes.push(() => { ouvintesGrupo.forEach(f => f()); ouvintesGrupo = []; });
}

// =====================================================================
// CADASTRO E PERFIL
// =====================================================================
$('fotoIn').addEventListener('change', e => {
  const arq = e.target.files[0]; if (!arq) return;
  const img = new Image(), url = URL.createObjectURL(arq);
  img.onload = () => {
    const c = document.createElement('canvas'), L = 160, lado = Math.min(img.width, img.height);
    c.width = c.height = L;
    c.getContext('2d').drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, L, L);
    S.fotoNova = c.toDataURL('image/jpeg', .8); URL.revokeObjectURL(url);
    $('fotoPrev').outerHTML = avatar({ foto: S.fotoNova }, 'g').replace('class="av g"', 'class="av g" id="fotoPrev"');
  };
  img.onerror = () => aviso('Não consegui abrir essa imagem.');
  img.src = url;
});
$('salvarPerfil').onclick = async () => {
  const nome = $('cNome').value.trim(), idade = +$('cIdade').value || null;
  const pesoTxt = String($('cPeso').value).replace(',', '.'), peso = pesoTxt ? +pesoTxt : null;
  $('cErro').textContent = '';
  if (!nome) return ($('cErro').textContent = 'Escreva seu nome.');
  if (idade !== null && (idade < 18 || idade > 100)) return ($('cErro').textContent = 'O app é para maiores de 18 anos.');
  if (peso !== null && !(peso > 25 && peso < 400)) return ($('cErro').textContent = 'Confira o peso (em kg).');
  if (!S.perfil && !$('cOk').checked) return ($('cErro').textContent = 'Para continuar, marque a caixa de concordância.');
  const dados = { nome, gen: S.gen || 'a', idade, peso, objetivo: S.obj || 'perder' };
  if (S.fotoNova) dados.foto = S.fotoNova;
  try {
    const b = writeBatch(db);
    if (S.perfil) b.update(doc(db, 'users', S.user.uid), dados);
    else b.set(doc(db, 'users', S.user.uid), { ...dados, foto: S.fotoNova || '', consentiuEm: serverTimestamp(), criadoEm: serverTimestamp(), cena: 'auto' });
    if (S.perfil && S.membros[S.user.uid]) b.update(doc(db, 'grupos', S.perfil.grupoId, 'membros', S.user.uid), { nome, gen: dados.gen, ...(S.fotoNova ? { foto: S.fotoNova } : {}) });
    await b.commit();
    S.fotoNova = null;
    if (S.perfil?.grupoId) { aviso('Perfil salvo ✔'); ir('perfil'); }
  } catch (e) { console.error(e); $('cErro').textContent = 'Não consegui salvar. Confira a internet.'; }
};

// ---------- entrar num grupo ou criar ----------
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const novoCodigo = () => Array.from({ length: 7 }, (_, i) => i === 3 ? '-' : LETRAS[Math.floor(Math.random() * LETRAS.length)]).join('');
function membroNovo() {
  return { nome: S.perfil.nome, gen: S.perfil.gen || 'a', foto: S.perfil.foto || '', cor: corDe(S.user.uid), humor: '', humorDia: '', xpTotal: 0, ultimoTreino: null, entrouEm: serverTimestamp() };
}
$('entrarGrupo').onclick = async () => {
  const cod = $('gCodigo').value.trim().toUpperCase().replace(/\s/g, '');
  $('gErro').textContent = '';
  if (!/^[A-Z0-9]{3}-?[A-Z0-9]{3}$/.test(cod)) return ($('gErro').textContent = 'O código tem 6 letras/números, como FAM-7K2.');
  const codigo = cod.includes('-') ? cod : cod.slice(0, 3) + '-' + cod.slice(3);
  try {
    const c = await getDoc(doc(db, 'codigos', codigo));
    if (!c.exists()) return ($('gErro').textContent = 'Não achei grupo com esse código. Confira com quem te convidou.');
    const gid = c.data().grupoId;
    await setDoc(doc(db, 'grupos', gid, 'membros', S.user.uid), membroNovo());
    await updateDoc(doc(db, 'users', S.user.uid), { grupoId: gid });
    aviso('Bem-vind' + (S.perfil.gen || 'a') + ' ao grupo! 💪');
  } catch (e) { console.error(e); $('gErro').textContent = 'Não consegui entrar. Confira a internet.'; }
};
$('criarGrupo').onclick = async () => {
  const nome = $('gNome').value.trim() || 'Família';
  try {
    let codigo = novoCodigo();
    for (let i = 0; i < 5 && (await getDoc(doc(db, 'codigos', codigo))).exists(); i++) codigo = novoCodigo();
    const gref = doc(collection(db, 'grupos'));
    const b = writeBatch(db);
    b.set(gref, { nome, dono: S.user.uid, codigo, inicio: hoje(), criadoEm: serverTimestamp() });
    b.set(doc(db, 'codigos', codigo), { grupoId: gref.id, dono: S.user.uid });
    await b.commit();
    if ($('gJoga').checked) await setDoc(doc(db, 'grupos', gref.id, 'membros', S.user.uid), membroNovo());
    await updateDoc(doc(db, 'users', S.user.uid), { grupoId: gref.id });
    aviso(`Grupo criado! Código: ${codigo}`);
  } catch (e) { console.error(e); $('gErro').textContent = 'Não consegui criar o grupo. Confira a internet.'; }
};

// =====================================================================
// REGISTRAR TREINO + A PANCADA
// =====================================================================
async function salvarTreino() {
  const s = S.sel, d = DIST[s.ativ];
  if (d && $('distIn').value.trim() && !s.km) return aviso(`Confira a distância: use só números, até ${d.max} ${d.un}.`);
  const r = await registrarTreino({ ativ: s.ativ, min: s.min, int: s.int, foto: S.fotoTreino || '', km: d ? s.km : null, seg: s.seg || s.min * 60 });
  S.sel.km = null; S.sel.seg = null; $('distIn').value = '';
  return r;
}
// Tempo digitado: "30" (minutos) ou "27:45" (minutos:segundos).
function lerTempo(v) {
  v = String(v).trim().replace(',', '.');
  let seg;
  if (v.includes(':')) { const [m, ss] = v.split(':'); seg = (+m || 0) * 60 + Math.min(59, +ss || 0); }
  else seg = Math.round(parseFloat(v) * 60);
  return seg >= 60 && seg <= 240 * 60 ? seg : null;
}
$('tempo').addEventListener('input', () => {
  const seg = lerTempo($('tempo').value); if (!seg) return;
  S.sel.seg = seg % 60 ? seg : null; S.sel.min = Math.max(1, Math.round(seg / 60)); desenharRegistrar();
});
$('tempo').addEventListener('focus', () => $('tempo').select());
$('tempo').addEventListener('blur', () => desenharRegistrar());
$('distIn').addEventListener('input', () => {
  const d = DIST[S.sel.ativ], v = parseFloat($('distIn').value.replace(',', '.'));
  S.sel.km = d && v > 0 && v <= d.max ? (d.un === 'm' ? v / 1000 : v) : null; desenharRegistrar();
});
async function registrarTreino({ ativ, min, int, foto = '', rapido = '', km = null, seg = null }) {
  if (S.salvando) return; S.salvando = true; $('salvar').disabled = true;
  const st = estadoSemana(), r = calcXp(ativ, min, int, { ...ctxXp(), rapido: !!rapido && min >= 10 }), eu = S.membros[S.user.uid] || {};
  const jaHoje = S.treinos.some(t => t.uid === S.user.uid && t.dia === st.dia);
  const voltou = !!eu.ultimoTreino && diasEntre(eu.ultimoTreino, st.dia) >= 3;
  const cena = S.perfil.cena || 'auto';
  const completa = cena === 'completa' || (cena === 'auto' && (int === 'puxada' || r.xp >= 60 || !jaHoje));
  try {
    const b = writeBatch(db);
    b.set(doc(collection(db, 'grupos', S.grupo.id, 'treinos')), {
      uid: S.user.uid, nome: S.perfil.nome, ativ, min, int, xp: r.xp, bonus: r.bonus, foto: fotoOk(foto) ? foto : '',
      rapido, voltou, dia: st.dia, semana: st.semana, reacoes: {}, criadoEm: serverTimestamp(), ...(km ? { km: +km.toFixed(3) } : {})
    });
    // Distância e tempo exato ficam também na área privada: é o histórico de evolução, que só a pessoa vê.
    if (km) b.set(doc(db, 'users', S.user.uid, 'privado', 'medidas'), { distancias: arrayUnion({ d: st.dia, a: ativ, km: +km.toFixed(3), s: seg || min * 60, t: Date.now() }) }, { merge: true });
    b.update(doc(db, 'grupos', S.grupo.id, 'membros', S.user.uid), { ultimoTreino: st.dia, xpTotal: increment(r.xp) });
    const nivelAntes = nivelDe(eu.xpTotal), nivelDepois = nivelDe((eu.xpTotal || 0) + r.xp);
    if (nivelDepois > nivelAntes) setTimeout(() => mostrarNivel(nivelDepois), completa ? 2900 : 1300);
    const dano = Math.min(r.xp, st.dd.restanteHoje(S.user.uid, st.dia));
    const pc = b.commit(); // grava; o celular mostra na hora mesmo sem internet e sincroniza depois
    S.fotoTreino = null; $('addFotoTxt').textContent = '📷 Foto do treino (opcional)';
    ir('inicio');
    if (voltou) setTimeout(() => aviso('Voltou pro ringue! 👏 O grupo vai ser avisado.'), completa ? 2700 : 1000);
    if (dano <= 0) aviso(`+${r.xp} XP! O chefão já levou o máximo de hoje de você. Amanhã tem mais 💪`);
    else completa ? pancada(dano, st) : pancadaCurta(dano);
    await pc;
  } catch (e) { console.error(e); aviso('Não consegui salvar o treino. Tente de novo.'); }
  finally { S.salvando = false; $('salvar').disabled = false; }
}

let audio;
function somPorrada() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime;
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(40, t + .25);
    g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(.001, t + .3);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .32);
    const len = audio.sampleRate * .15, buf = audio.createBuffer(1, len, audio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    const ru = audio.createBufferSource(), f = audio.createBiquadFilter(), g2 = audio.createGain();
    ru.buffer = buf; f.type = 'lowpass'; f.frequency.value = 1800; g2.gain.value = .9;
    ru.connect(f).connect(g2).connect(audio.destination); ru.start(t);
    const ta = audio.createBufferSource(), fa = audio.createBiquadFilter(), ga = audio.createGain();
    ta.buffer = buf; fa.type = 'highpass'; fa.frequency.value = 2500; ga.gain.value = .5;
    ta.connect(fa).connect(ga).connect(audio.destination); ta.start(t);
    const pi = audio.createOscillator(), gp = audio.createGain();
    pi.type = 'triangle'; pi.frequency.setValueAtTime(1400, t + .18); pi.frequency.linearRampToValueAtTime(2100, t + .3);
    pi.frequency.linearRampToValueAtTime(1400, t + .42); pi.frequency.linearRampToValueAtTime(2100, t + .54);
    gp.gain.setValueAtTime(0, t); gp.gain.setValueAtTime(.12, t + .18); gp.gain.linearRampToValueAtTime(0, t + .6);
    pi.connect(gp).connect(audio.destination); pi.start(t + .18); pi.stop(t + .62);
  } catch (e) { }
  try { navigator.vibrate && navigator.vibrate([90, 40, 60]); } catch (e) { }
}
let fecharRingue;
function pancada(xp, st) {
  const r = $('ringue'), n = curativosDe(st);
  const antes = Math.min(1, st.dano / st.vida), depois = Math.min(1, (st.dano + xp) / st.vida);
  $('bossBig').innerHTML = monstro(antes, false, n, st.c, st.temporada);
  $('powXp').textContent = '−' + xp + ' de vida';
  $('pow').classList.remove('on'); $('estrelas').classList.remove('on');
  $('estrelas').innerHTML = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return `<i style="--x:${Math.cos(a) * 160}px;--y:${Math.sin(a) * 160}px"></i>`; }).join('');
  const luva = r.querySelector('.luva'); luva.style.animation = 'none'; void luva.offsetWidth; luva.style.animation = '';
  r.classList.add('on'); r.setAttribute('aria-hidden', 'false');
  setTimeout(() => {
    somPorrada();
    $('bossBig').innerHTML = monstro(depois, true, Math.min(6, n + 1), st.c, st.temporada);
    $('bossBig').firstElementChild.classList.add('apanha');
    $('pow').classList.add('on'); $('estrelas').classList.add('on');
  }, 820);
  setTimeout(() => { $('bossBig').innerHTML = monstro(depois, false, Math.min(6, n + 1), st.c, st.temporada); $('bossBig').firstElementChild.classList.add('fica'); }, 1700);
  clearTimeout(fecharRingue); fecharRingue = setTimeout(sairRingue, 2600);
}
function sairRingue() { $('ringue').classList.remove('on'); $('ringue').setAttribute('aria-hidden', 'true'); desenhar(); }
function confete() {
  const c = $('confete'), cores = ['#ff4d2e', '#ffd23f', '#2b59ff', '#16a34a', '#c026d3'];
  c.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cores[i % 5]};animation-delay:${Math.random() * .8}s;animation-duration:${2 + Math.random() * 1.5}s"></i>`).join('');
  setTimeout(() => { c.innerHTML = ''; }, 4200);
}
$('ringue').addEventListener('click', () => { clearTimeout(fecharRingue); sairRingue(); });
function pancadaCurta(xp) {
  const st = estadoSemana();
  $('bossMini').innerHTML = monstro(st.frac, true, curativosDe(st), st.c, st.temporada);
  $('bossMini').firstElementChild.classList.add('apanha');
  somPorrada();
  const mp = $('minipow'); mp.textContent = 'POW! −' + xp; mp.classList.remove('on'); void mp.offsetWidth; mp.classList.add('on');
  $('bossMini').scrollIntoView({ block: 'center', behavior: 'smooth' });
  setTimeout(() => { mp.classList.remove('on'); desenhar(); }, 900);
}

// =====================================================================
// MEDIDAS (privadas) E PREFERÊNCIAS
// =====================================================================
async function salvarMedidas(novas, msg, ganhaXp = true) {
  try {
    await setDoc(doc(db, 'users', S.user.uid, 'privado', 'medidas'), novas);
    if (ganhaXp && S.membros[S.user.uid]) await updateDoc(doc(db, 'grupos', S.grupo.id, 'membros', S.user.uid), { xpTotal: increment(20) });
    aviso(msg);
  } catch (e) { console.error(e); aviso('Não consegui salvar. Confira a internet.'); }
}
$('pesar').onclick = async () => {
  const v = parseFloat(String($('peso').value).replace(',', '.'));
  if (!(v > 25 && v < 400)) return aviso('Digite o peso em kg, por exemplo 78,4');
  const sem = semanaDe(hoje());
  const pesagens = S.medidas.pesagens.filter(p => semanaDe(p.d) !== sem).concat([{ d: hoje(), kg: v }]).slice(-60);
  $('peso').value = '';
  await updateDoc(doc(db, 'users', S.user.uid), { peso: v }).catch(() => { });
  const jaTinha = S.medidas.pesagens.some(p => semanaDe(p.d) === sem);
  salvarMedidas({ ...S.medidas, pesagens }, jaTinha ? 'Pesagem desta semana atualizada ✔' : 'Pesagem registrada. +20 XP por cuidar de você ✔', !jaTinha);
};
$('regCalca').onclick = () => {
  const n = +$('calca').value, m = hoje().slice(0, 7), ant = S.medidas.calcas.filter(c => c.m !== m), jaTinha = ant.length !== S.medidas.calcas.length;
  const antes = ant.length ? ant[ant.length - 1].n : null;
  const calcas = ant.concat([{ m, n }]).slice(-36);
  salvarMedidas({ ...S.medidas, calcas }, antes && n < antes ? `Calça ${n}! Desceu um número 🎉 Isso é progresso de verdade.` : jaTinha ? 'Numeração deste mês atualizada ✔' : 'Numeração registrada. +20 XP por acompanhar ✔', !jaTinha);
};

// ---------- notificações (lembrete do chefão) ----------
const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };
let swReg = null;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(r => { swReg = r; }).catch(e => console.warn('sw', e));
$('pushOn').onchange = async e => {
  const ligar = e.target.checked, hora = $('pushHora').value || '18:30';
  try {
    if (ligar) {
      if (!('Notification' in window) || !swReg) throw new Error('sem suporte');
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { e.target.checked = false; return aviso('Sem permissão, o chefão não consegue te provocar 😢'); }
      const sub = await swReg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID_PUBLICA) });
      await updateDoc(doc(db, 'users', S.user.uid), { push: { ativo: true, hora, sub: JSON.stringify(sub), atualizado: serverTimestamp() } });
      aviso('Lembrete ligado. O chefão já está ensaiando as provocações 😏');
    } else {
      const sub = await swReg?.pushManager.getSubscription(); await sub?.unsubscribe();
      await updateDoc(doc(db, 'users', S.user.uid), { push: { ativo: false, hora } });
      aviso('Lembrete desligado.');
    }
  } catch (err) { console.error(err); e.target.checked = false; aviso('Este celular não aceitou notificações. Abra pelo Chrome e instale o app.'); }
};
$('pushHora').onchange = async e => {
  if (!S.perfil?.push) return;
  await updateDoc(doc(db, 'users', S.user.uid), { 'push.hora': e.target.value || '18:30' }).catch(() => { });
  aviso('Horário salvo.');
};

// ---------- instalar como app ----------
let pedidoInstalar = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedidoInstalar = e; $('instalar').classList.remove('oculto'); });
$('instalar').onclick = async () => { if (!pedidoInstalar) return; pedidoInstalar.prompt(); await pedidoInstalar.userChoice; pedidoInstalar = null; $('instalar').classList.add('oculto'); };

// ---------- sair e apagar conta ----------
$('sair').onclick = async () => { if (await confirmar('Sair da conta?', 'Seus treinos ficam guardados. É só entrar de novo depois.', 'Sair')) signOut(auth); };
$('apagar').onclick = async () => {
  if (!await confirmar('Apagar sua conta?', 'Some tudo: perfil, foto, treinos, peso, calça, bioimpedância e fotos de antes e depois. Não dá para desfazer.', 'Apagar tudo')) return;
  const uid = S.user.uid, gid = S.perfil?.grupoId;
  try {
    if (gid) {
      const meus = await getDocs(query(collection(db, 'grupos', gid, 'treinos'), where('uid', '==', uid)));
      const b = writeBatch(db); meus.forEach(d => b.delete(d.ref));
      if (S.membros[uid]) b.delete(doc(db, 'grupos', gid, 'membros', uid));
      await b.commit();
    }
    const fotos = await getDocs(collection(db, 'users', uid, 'fotos'));
    for (const d of fotos.docs) await deleteDoc(d.ref);
    await deleteDoc(doc(db, 'users', uid, 'privado', 'medidas'));
    await deleteDoc(doc(db, 'users', uid));
    desligar();
    try { await deleteUser(auth.currentUser); }
    catch (e) {
      if (e.code === 'auth/requires-recent-login') {
        aviso('Por segurança, confirme sua conta mais uma vez.');
        await reauthenticateWithPopup(auth.currentUser, new GoogleAuthProvider()).catch(() => { });
        await deleteUser(auth.currentUser);
      } else throw e;
    }
    aviso('Conta apagada. Obrigado por ter treinado com a gente!');
  } catch (e) { console.error(e); aviso('Não consegui apagar tudo. Saia, entre de novo e tente outra vez.'); }
};

// =====================================================================
// TREINO RÁPIDO DE 10 MINUTOS (rodízio de rotinas)
// =====================================================================
const R = { rotina: null, idx: 0, fase: 'trab', resta: TRABALHO, timer: null, pausado: false, feito: 0, wake: null };
function desenharRapido() {
  if (!R.rotina) R.rotina = rotinaDoDia(hoje(), S.user.uid);
  if (R.timer || R.pausado) return;
  $('rapEscolha').classList.remove('oculto'); $('rapRodando').classList.add('oculto');
  $('rapNome').textContent = R.rotina.nome;
  $('rapTipo').textContent = `${R.rotina.tipo} · intensidade ${INT[R.rotina.int].nome} · completo vale ${calcXp('funcional', 10, R.rotina.int, { ...ctxXp(), rapido: true }).xp} XP`;
  $('rapLista').innerHTML = R.rotina.passos.map(id => `<li>${EXERCICIOS[id].emoji} ${EXERCICIOS[id].nome}</li>`).join('');
}
function falar(txt) {
  try {
    if (!$('rapVoz').checked || !('speechSynthesis' in window)) return;
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'pt-BR'; u.rate = 1.05; speechSynthesis.speak(u);
  } catch (e) { }
}
function bip(f = 880, dur = .12) {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; g.gain.value = .15; o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur); } catch (e) { }
}
function mostrarPasso() {
  const ex = EXERCICIOS[R.rotina.passos[R.idx]], prox = EXERCICIOS[R.rotina.passos[R.idx + 1]];
  const trab = R.fase === 'trab';
  $('rapFase').textContent = trab ? `Exercício ${R.idx + 1} de 10 · VAI!` : 'Descansa e respira';
  $('rapEmoji').textContent = trab ? ex.emoji : '😮‍💨';
  $('rapExer').textContent = trab ? ex.nome : (prox ? 'Próximo: ' + prox.nome : 'Último esforço feito!');
  $('rapDica').textContent = trab ? ex.dica : (prox ? prox.dica : '');
  $('rapTempo').textContent = R.resta; $('rapTempo').classList.toggle('desc', !trab);
  $('rapProx').textContent = trab && prox ? 'Depois: ' + prox.nome : '';
  $('rapBarra').style.width = (R.feito / ((TRABALHO + DESCANSO) * 10) * 100) + '%';
}
async function comecarRapido() {
  R.idx = 0; R.fase = 'trab'; R.resta = TRABALHO; R.feito = 0; R.pausado = false;
  $('rapEscolha').classList.add('oculto'); $('rapRodando').classList.remove('oculto'); $('rapPausa').textContent = 'Pausar';
  try { R.wake = await navigator.wakeLock?.request('screen'); } catch (e) { }
  bip(660); falar(`${R.rotina.nome}. Primeiro: ${EXERCICIOS[R.rotina.passos[0]].nome}. Vai!`);
  mostrarPasso(); R.timer = setInterval(tique, 1000);
}
function tique() {
  if (R.pausado) return;
  R.resta--; R.feito++;
  if (R.resta <= 3 && R.resta > 0) bip(R.fase === 'trab' ? 660 : 990, .08);
  if (R.resta <= 0) {
    if (R.fase === 'trab') {
      if (R.idx === 9) return terminarRapido(true);
      R.fase = 'desc'; R.resta = DESCANSO; bip(520, .25);
      falar('Descansa. Próximo: ' + EXERCICIOS[R.rotina.passos[R.idx + 1]].nome);
    } else {
      R.idx++; R.fase = 'trab'; R.resta = TRABALHO; bip(990, .25); falar('Vai! ' + EXERCICIOS[R.rotina.passos[R.idx]].nome);
    }
  }
  mostrarPasso();
}
function pararRapido(silencioso) {
  clearInterval(R.timer); R.timer = null; R.pausado = false;
  try { R.wake?.release(); speechSynthesis.cancel(); } catch (e) { } R.wake = null;
  if (!silencioso) desenharRapido();
}
async function terminarRapido(completo) {
  const minutos = completo ? 10 : Math.round(R.feito / 60);
  pararRapido(true);
  if (minutos < 3) { aviso('Treino encerrado. Menos de 3 minutos não conta, mas amanhã tem mais!'); R.timer = null; return ir('inicio'); }
  falar(completo ? 'Treino completo! Agora vai lá bater no chefão!' : 'Boa! Vamos registrar o que você fez.');
  confete();
  await registrarTreino({ ativ: 'funcional', min: minutos, int: R.rotina.int, rapido: R.rotina.id });
  R.rotina = null;
}
$('rapComecar').onclick = comecarRapido;
$('rapTrocar').onclick = () => { const i = ROTINAS.indexOf(R.rotina); R.rotina = ROTINAS[(i + 1) % ROTINAS.length]; desenharRapido(); };
$('rapPausa').onclick = () => { R.pausado = !R.pausado; $('rapPausa').textContent = R.pausado ? 'Continuar' : 'Pausar'; if (R.pausado) speechSynthesis?.cancel?.(); };
$('rapParar').onclick = async () => {
  R.pausado = true;
  const min = Math.round(R.feito / 60);
  if (await confirmar('Encerrar o treino?', min >= 3 ? `Você fez ${min} minutos. Eles vão contar no chefão.` : 'Com menos de 3 minutos o treino não é registrado.', 'Encerrar')) terminarRapido(false);
  else { R.pausado = false; $('rapPausa').textContent = 'Pausar'; }
};

// ---------- foto opcional do treino (reduzida para caber de graça) ----------
$('fotoTreinoIn').addEventListener('change', e => {
  const arq = e.target.files[0]; if (!arq) return;
  const img = new Image(), url = URL.createObjectURL(arq);
  img.onload = () => {
    const L = 480, k = Math.min(1, L / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    S.fotoTreino = c.toDataURL('image/jpeg', .7); URL.revokeObjectURL(url);
    $('addFotoTxt').innerHTML = `<img src="${S.fotoTreino}" alt=""> Foto adicionada (toque para trocar)`;
  };
  img.onerror = () => aviso('Não consegui abrir essa imagem.');
  img.src = url;
});

// =====================================================================
// TROFÉUS, BAÚ E FECHAMENTO DE DOMINGO
// =====================================================================
const guardado = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };
// Monstros e troféus: um cartão por monstro (não cresce sem parar).
function placarDe(st) {
  const lista = [...(S.grupo.trofeus || [])];
  if (st.dano >= st.vida && !lista.some(t => t.semana === st.semana)) lista.push({ semana: st.semana, id: st.c.id, vencido: true });
  const p = {}; lista.forEach(t => { const x = (p[t.id] ||= { v: 0, e: 0, ult: '' }); t.vencido ? x.v++ : x.e++; if (t.semana > x.ult) x.ult = t.semana; });
  return p;
}
function desenharEstante(st) {
  const p = placarDe(st), N = CHEFOES.length, idxAtual = st.n % N;
  const vistos = st.n >= N ? N : st.n + 1;
  const total = Object.values(p).reduce((s, x) => s + x.v, 0);
  $('bestSub').textContent = `${total} troféu${total === 1 ? '' : 's'} · ${vistos} de ${N} monstros enfrentados${st.temporada > 1 ? ` · temporada ${st.temporada}` : ''}. Toque para ver a ficha.`;
  $('estante').innerHTML = CHEFOES.map((c, i) => {
    const visto = i < vistos, x = p[c.id];
    return `<button class="besta${visto ? '' : ' oculto2'}${i === idxAtual ? ' atual' : ''}" data-besta="${i}">${x?.v ? `<span class="trof">🏆${x.v}</span>` : ''}${monstro(visto && x?.v ? .9 : .1, false, visto && x?.v ? 2 : 0, c, visto ? st.temporada - (i > idxAtual ? 1 : 0) : 1).replace(/<text[^>]*>[^<]*<\/text>/g, '')}<b>${visto ? esc(c.nome) : '???'}</b></button>`;
  }).join('');
  $('estante').querySelectorAll('[data-besta]').forEach(b => b.onclick = () => abrirFicha(+b.dataset.besta));
}
function abrirFicha(i) {
  const st = estadoSemana(), c = CHEFOES[i], N = CHEFOES.length, idxAtual = st.n % N, visto = i < (st.n >= N ? N : st.n + 1);
  const daqui = (i - idxAtual + N) % N, temp = st.temporada + (i < idxAtual ? 1 : 0);
  const x = placarDe(st)[c.id] || { v: 0, e: 0 };
  if (!visto) {
    $('fichaMonstro').innerHTML = `<div style="filter:brightness(0);opacity:.4">${monstro(.1, false, 0, c).replace(/<text[^>]*>[^<]*<\/text>/g, '')}</div>`;
    $('fichaNome').textContent = '???';
    $('fichaTags').innerHTML = `<span>chega em ${daqui} semana${daqui === 1 ? '' : 's'}</span>`;
    $('fichaHist').textContent = 'Um monstro que o grupo ainda não enfrentou. A ficha abre quando ele aparecer.';
    $('fichaPoder').textContent = 'Segredo.'; $('fichaFrase').textContent = '…'; $('fichaHist2').textContent = 'Ainda não apareceu.';
  } else {
    const frac = i === idxAtual ? st.frac : .1;
    $('fichaMonstro').innerHTML = monstro(frac, false, i === idxAtual ? curativosDe(st) : 0, c, i === idxAtual ? st.temporada : temp);
    $('fichaNome').textContent = c.nome;
    const tags = [];
    if (i === idxAtual) tags.push('chefão desta semana');
    if (x.v) tags.push(`🏆 derrotad${c.gen} ${x.v}×`);
    if (x.e) tags.push(`💨 escapou ${x.e}×`);
    const tProx = i === idxAtual ? st.temporada : temp;
    if (tProx > 1) tags.push(`🛡️ ${armaduraDe(tProx)}`);
    $('fichaTags').innerHTML = tags.map(t => `<span>${esc(t)}</span>`).join('');
    $('fichaHist').textContent = c.hist;
    $('fichaPoder').textContent = c.poder.replace(/^Poder: /, '');
    const [t1, t2] = provocacao(c, 'nao', 0, i, { nome: S.perfil?.nome || '', gen: S.perfil?.gen || 'a', outro: 'Alguém do grupo', vida: '', dias: '' });
    $('fichaFrase').textContent = `“${t1} ${t2}”`;
    $('fichaHist2').textContent = i === idxAtual
      ? (st.dano >= st.vida ? `Já foi derrotad${c.gen} nesta semana.` : `Está com ${Math.max(0, st.vida - st.dano)} de ${st.vida} de vida. Faltam ${faltamDias(st.dia)} dias.`)
      : `Volta daqui a ${daqui} semana${daqui === 1 ? '' : 's'}${temp > 1 ? `, ${armaduraDe(temp)} e ${(temp - 1) * 10}% mais forte` : ''}.`;
  }
  abrirCena('cenaFicha');
}
$('fichaFechar').onclick = () => fecharCena('cenaFicha');
$('bossCard').onclick = () => { if (S.grupo) abrirFicha(estadoSemana().n % CHEFOES.length); };
// Explicações do topo (chama e nível)
function mostrarInfo(tit, txt) { $('infoTit').textContent = tit; $('infoTxt').textContent = txt; abrirCena('cenaInfo'); }
$('infoFechar').onclick = () => fecharCena('cenaInfo');
$('eu').addEventListener('click', e => {
  const b = e.target.closest('[data-info]'); if (!b) return;
  if (b.dataset.info === 'fogo') {
    const cr = corrente().n, jog = Math.max(1, Object.keys(S.membros).length);
    mostrarInfo(`🔥 Corrente do grupo: ${cr} dia${cr === 1 ? '' : 's'}`, `São os dias seguidos em que ${jog > 1 ? `pelo menos ${Math.ceil(jog / 2)} pessoa${Math.ceil(jog / 2) > 1 ? 's' : ''} do grupo treinou` : 'você treinou'}. Se passar um dia sem, a corrente volta a zero. É do grupo inteiro, não só sua.`);
  } else {
    const eu = S.membros[S.user.uid], xp = eu?.xpTotal || 0, n = nivelDe(xp), prox = 120 * n * n, pt = proximoTitulo(n);
    mostrarInfo(`Nível ${n} · ${tituloDe(n)}`, `Você sobe de nível com o XP de todos os seus treinos, sem limite por dia. Faltam ${prox - xp} XP para o nível ${n + 1}.${pt ? ` No nível ${pt[0]} você vira "${pt[1]}".` : ' Você já tem o título máximo!'}`);
  }
});
function abrirCena(id) { const c = $(id); c.classList.add('on'); c.setAttribute('aria-hidden', 'false'); }
function fecharCena(id) { const c = $(id); c.classList.remove('on'); c.setAttribute('aria-hidden', 'true'); }
function checarBau(st) {
  if (!S.grupo || st.dano < st.vida || $('ringue').classList.contains('on')) return;
  const k = `bau-${S.grupo.id}-${st.semana}-${S.user.uid}`;
  if (guardado.get(k)) return;
  guardado.set(k, '1');
  setTimeout(() => {
    $('bauTit').textContent = `Vocês derrotaram ${st.c.com}!`;
    $('bauTxt').textContent = 'Toque no baú do grupo para abrir.';
    $('bau').classList.remove('aberto'); $('bauPremio').classList.add('oculto');
    $('bauTrofeu').innerHTML = monstro(1, false, 6, st.c, st.temporada);
    $('bauNome').textContent = `🏆 Troféu: ${st.c.nome}`;
    $('bauObs').textContent = `${st.c.gen === 'a' ? 'Ela' : 'Ele'} já está na estante do grupo. "${st.c.derrota.replace(/\{o\}/g, S.perfil?.gen || 'a')}" Até domingo, cada treino ainda vale +50% de XP. Segunda vem o próximo chefão.`;
    abrirCena('cenaBau');
  }, 600);
}
$('bau').onclick = () => { if ($('bau').classList.contains('aberto')) return; $('bau').classList.add('aberto'); somPorrada(); confete(); setTimeout(() => { $('bauPremio').classList.remove('oculto'); $('bauTxt').textContent = 'O baú se abriu!'; }, 600); };
$('bauFechar').onclick = () => fecharCena('cenaBau');

// Fechamento: domingo a partir das 18h até segunda ao meio-dia.
function janelaDomingo() { const p = partes(); return (p.dow === 7 && p.hora >= 18) || (p.dow === 1 && p.hora < 12); }
function semanaFechada() { const p = partes(); return p.dow === 1 ? somaDias(semanaDe(p.dia), -7) : semanaDe(p.dia); }
function abrirDomingo() {
  if (!S.grupo) return;
  const sem = semanaFechada(), { n, c, temporada } = chefaoDa(S.grupo.inicio || hoje(), sem);
  const doSem = S.treinos.filter(t => t.semana === sem), dd = danoDos(doSem, c);
  const jog = Object.keys(S.membros).length, vida = vidaDo(jog, n) + vidaExtra(c, vidaDo(jog, n), doSem, sem, somaDias(sem, 7));
  const venceu = dd.total >= vida, meus = doSem.filter(t => t.uid === S.user.uid).length;
  const top = Object.entries(S.membros).map(([u, m]) => [m.nome, doSem.filter(t => t.uid === u).length]).sort((a, b) => b[1] - a[1])[0];
  const fr = dd.total / vida;
  const Cap = x => x[0].toUpperCase() + x.slice(1);
  $('domTit').textContent = venceu ? `A família derrotou ${c.com}! 🏆` : fr >= .7 ? `${Cap(c.com)} escapou… por pouco!` : `${Cap(c.com)} escapou desta vez`;
  $('domMonstro').innerHTML = monstro(venceu ? 1 : Math.min(1, dd.total / vida), false, Math.min(6, doSem.length), c, temporada);
  $('domResumo').textContent = `Nesta semana o grupo fez ${doSem.length} treino${doSem.length === 1 ? '' : 's'} e tirou ${Math.min(dd.total, vida)} de ${vida} de vida.` +
    (souJogador() ? ` Você treinou ${meus} vez${meus === 1 ? '' : 'es'}.` : '') + (top && top[1] ? ` Mais constante: ${top[0]}.` : '');
  $('domMsg').textContent = mensagemDomingo(sem).replace(/\(a\)|\(o\)/g, '');
  abrirCena('cenaDomingo'); if (venceu) confete();
}
function checarDomingo() {
  if (!janelaDomingo() || !S.grupo || $('ringue').classList.contains('on') || $('cenaBau').classList.contains('on')) return;
  // Grupo criado na própria semana que está fechando e sem nenhum treino: não há o que fechar.
  if ((S.grupo.inicio || hoje()) >= somaDias(semanaFechada(), 5) && !S.treinos.some(t => t.semana === semanaFechada())) return;
  const k = `dom-${S.grupo.id}-${semanaFechada()}-${S.user.uid}`;
  if (guardado.get(k)) return; guardado.set(k, '1');
  setTimeout(abrirDomingo, 800);
}
$('verDomingo').onclick = abrirDomingo;
$('domOuvir').onclick = () => {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance($('domTit').textContent + '. ' + $('domResumo').textContent + '. ' + $('domMsg').textContent);
    u.lang = 'pt-BR'; u.rate = .98; speechSynthesis.speak(u);
  } catch (e) { aviso('Este celular não tem voz disponível.'); }
};
$('domFechar').onclick = () => { try { speechSynthesis.cancel(); } catch (e) { } fecharCena('cenaDomingo'); };

// =====================================================================
// BIOIMPEDÂNCIA (privada, uma por mês)
// =====================================================================
const fmtN = (v, c) => v == null ? '–' : String(Number(v).toFixed(c)).replace('.', ',');
function desenharBio() {
  const lista = [...(S.medidas.bio || [])].sort((a, b) => a.data.localeCompare(b.data)), obj = S.perfil?.objetivo || 'perder';
  if (!lista.length) { $('bioResumo').innerHTML = '<p class="mini" style="margin:0">Nenhuma bioimpedância ainda. Registre a do mês: dá para anexar o PDF.</p>'; $('bioFigBox').classList.add('oculto'); return; }
  const ult = lista[lista.length - 1], ant = lista[lista.length - 2];
  const cel = c => {
    if (ult[c.id] == null) return '';
    let seta = '';
    if (ant && ant[c.id] != null) {
      const d = ult[c.id] - ant[c.id], lim = c.casas ? 0.15 : 0.5;
      if (Math.abs(d) >= lim) { const dir = d > 0 ? 'sobe' : 'desce', alvo = c.bom[obj]; seta = `<i style="color:${!alvo ? 'var(--muted)' : alvo === dir ? 'var(--ok)' : 'var(--acc)'}">${d > 0 ? '↗ +' : '↘ −'}${fmtN(Math.abs(d), c.casas)}</i>`; }
      else seta = '<i style="color:var(--muted)">→ igual</i>';
    }
    return `<div><span>${c.nome}</span><b>${fmtN(ult[c.id], c.casas)}${c.un ? ' <small>' + c.un + '</small>' : ''}</b>${seta}</div>`;
  };
  $('bioResumo').innerHTML = `<p style="margin:0">${esc(analise(lista, obj))}</p><div class="biotab">${CAMPOS.map(cel).join('')}</div>
    <p class="mini" style="margin:8px 0 0">Último exame: ${ult.data.split('-').reverse().join('/')} · ${lista.length} registro${lista.length > 1 ? 's' : ''} · <button class="btn link" id="bioApagar" style="display:inline;min-height:0;margin:0;padding:0;font-size:13px">apagar o último</button></p>`;
  const box = $('bioFigBox'); box.classList.toggle('oculto', lista.length < 2);
  if (lista.length >= 2) requestAnimationFrame(() => desenharBioGraf(lista));
}
function desenharBioGraf(lista) {
  const s = $('bioGraf'), W = s.clientWidth, H = s.clientHeight; if (!W) return;
  const series = [['gordura', 'Gordura %', '#ff4d2e'], ['musculo', 'Músculo kg', '#2b59ff']], pad = 26, meio = H / 2;
  s.innerHTML = series.map(([id, nome, cor], k) => {
    const pts = lista.map((m, i) => [i, m[id]]).filter(p => p[1] != null); if (pts.length < 2) return '';
    const vs = pts.map(p => p[1]), mn = Math.min(...vs) - .5, mx = Math.max(...vs) + .5, y0 = k * meio + 22, h = meio - 34;
    const x = i => pad + i * (W - pad * 2) / (lista.length - 1), y = v => y0 + (mx - v) * h / (mx - mn);
    return `<text x="${pad}" y="${y0 - 6}" font-size="12" fill="${cor}" font-family="Nunito" font-weight="600">${nome}</text>` +
      `<polyline points="${pts.map(p => x(p[0]) + ',' + y(p[1])).join(' ')}" fill="none" stroke="${cor}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
      pts.map(p => `<circle cx="${x(p[0])}" cy="${y(p[1])}" r="3.5" fill="${cor}"/>`).join('') +
      `<text x="${W - pad}" y="${y0 - 6}" text-anchor="end" font-size="12" fill="var(--muted)" font-family="Nunito">${fmtN(vs[vs.length - 1], 1)}</text>`;
  }).join('');
}
const bioIds = ['peso', 'gordura', 'musculo', 'visceral', 'agua', 'tmb'];
$('bioNova').onclick = () => {
  $('bioForm').classList.remove('oculto'); $('bioNova').classList.add('oculto');
  $('bio-data').value = hoje(); bioIds.forEach(id => { $('bio-' + id).value = ''; }); $('bioErro').textContent = ''; $('bioPdfMsg').textContent = '';
  $('bioPdfTxt').textContent = '📄 Anexar o PDF (opcional: o app tenta ler os números)';
};
$('bioCancelar').onclick = () => { $('bioForm').classList.add('oculto'); $('bioNova').classList.remove('oculto'); };
$('bioPdf').addEventListener('change', async e => {
  const arq = e.target.files[0]; if (!arq) return;
  $('bioPdfTxt').textContent = '📄 ' + arq.name; $('bioPdfMsg').textContent = 'Lendo o PDF…';
  try {
    const texto = await textoDoPdf(arq); S.bioTexto = texto;
    const achou = extrairCampos(texto), n = bioIds.filter(id => achou[id] != null).length;
    bioIds.forEach(id => { if (achou[id] != null) $('bio-' + id).value = String(achou[id]).replace('.', ','); });
    if (achou.data) $('bio-data').value = achou.data;
    const faltam = ['gordura', 'musculo', 'agua'].filter(id => achou[id] == null).map(id => CAMPOS.find(c => c.id === id).nome.toLowerCase());
    $('bioPdfMsg').innerHTML = (n ? `Li ${n} número${n > 1 ? 's' : ''} do PDF. Confira cada campo antes de salvar e complete o que faltar.` : 'Não consegui ler números neste PDF (pode ser uma imagem escaneada). Digite os valores abaixo.') +
      (faltam.length && texto.trim() ? ` <button class="btn link" id="bioCopiaTexto" style="display:inline;min-height:0;margin:0;padding:0;font-size:13px">Não achei ${esc(faltam.join(', '))}: copiar o texto do PDF para mandar ao suporte</button>` : '');
  } catch (err) { console.error(err); $('bioPdfMsg').textContent = 'Não consegui abrir este PDF. Digite os valores abaixo.'; }
  e.target.value = '';
});
$('bioSalvar').onclick = async () => {
  const novo = { data: $('bio-data').value || hoje() };
  for (const id of bioIds) { const t = $('bio-' + id).value.trim(); if (t) { const v = parseFloat(t.replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')); if (isNaN(v)) return ($('bioErro').textContent = 'Confira o campo ' + CAMPOS.find(c => c.id === id).nome + '.'); novo[id] = v; } }
  if (novo.gordura == null && novo.musculo == null) return ($('bioErro').textContent = 'Preencha pelo menos a gordura (%) ou a massa muscular.');
  if (novo.gordura != null && !(novo.gordura > 2 && novo.gordura < 75)) return ($('bioErro').textContent = 'A gordura precisa estar em %, por exemplo 22,5.');
  const mes = novo.data.slice(0, 7), lista = (S.medidas.bio || []).filter(b => b.data.slice(0, 7) !== mes).concat([novo]).sort((a, b) => a.data.localeCompare(b.data)).slice(-36);
  const jaTinha = lista.length === (S.medidas.bio || []).length;
  $('bioForm').classList.add('oculto'); $('bioNova').classList.remove('oculto');
  await salvarMedidas({ ...S.medidas, bio: lista }, jaTinha ? 'Bioimpedância do mês atualizada ✔' : 'Bioimpedância registrada. +20 XP por acompanhar ✔', !jaTinha);
};
document.addEventListener('click', async e => {
  if (e.target.id === 'bioCopiaTexto') {
    try { await navigator.clipboard.writeText((S.bioTexto || '').slice(0, 6000)); aviso('Texto copiado. Cole na conversa com o Claude.'); } catch (err) { aviso('Não consegui copiar.'); }
    return;
  }
  if (e.target.id !== 'bioApagar') return;
  if (!await confirmar('Apagar a última bioimpedância?', 'Use se registrou algo errado.', 'Apagar')) return;
  const lista = [...(S.medidas.bio || [])].sort((a, b) => a.data.localeCompare(b.data)).slice(0, -1);
  await salvarMedidas({ ...S.medidas, bio: lista }, 'Registro apagado.', false);
});


// =====================================================================
// ANTES E DEPOIS (fotos privadas: users/{uid}/fotos/{AAAA-MM})
// As regras do banco só deixam a própria pessoa ler e gravar nesse caminho.
// As fotos são carregadas só quando o tópico é aberto, nunca vão para o grupo.
// =====================================================================
const POSES = [
  { id: 'frente', nome: 'Frente', svg: '<svg viewBox="0 0 40 80" fill="currentColor"><circle cx="20" cy="9" r="7"/><path d="M11 19h18l3 26h-5l-2-14v45h-6V50h-2v26h-6V31l-2 14H8z"/></svg>' },
  { id: 'lado', nome: 'Lado', svg: '<svg viewBox="0 0 40 80" fill="currentColor"><circle cx="21" cy="9" r="7"/><path d="M15 19h11l2 27h-4l-1-12v42h-6V50h-1v26h-5V34z"/></svg>' },
  { id: 'costas', nome: 'Costas', svg: '<svg viewBox="0 0 40 80" fill="currentColor"><circle cx="20" cy="9" r="7.5"/><path d="M11 19h18l3 26h-5l-2-14v45h-6V50h-2v26h-6V31l-2 14H8z"/><path d="M20 20v24" stroke="var(--zone)" stroke-width="1.5"/></svg>' }
];
const F = { lista: null, carregando: false, antes: null, depois: null, pose: 'frente', corte: 50 };
const mesAtual = () => hoje().slice(0, 7);
const nomeMes = m => `${MES[+m.slice(5) - 1]}/${m.slice(2, 4)}`;
async function carregarFotos(forcar) {
  if (!S.user || F.carregando || (F.lista && !forcar)) return desenharFotos();
  F.carregando = true; $('fotoMsg').textContent = 'Carregando suas fotos…';
  try {
    const snap = await getDocs(collection(db, 'users', S.user.uid, 'fotos'));
    F.lista = snap.docs.map(d => ({ mes: d.id, ...d.data() })).sort((a, b) => a.mes.localeCompare(b.mes));
    $('fotoMsg').textContent = '';
  } catch (e) { erroBanco(e); F.lista = F.lista || []; }
  F.carregando = false; desenharFotos();
}
function desenharFotos() {
  const lista = F.lista || [], m = mesAtual(), deste = lista.find(x => x.mes === m) || {};
  $('rs-fotos').textContent = F.lista ? (lista.length ? `🔒 ${lista.length} ${lista.length > 1 ? 'meses' : 'mês'}` : '🔒 só você vê') : '🔒 só você vê';
  $('fotoMesTit').textContent = `Fotos de ${nomeMes(m)}`;
  $('poses').innerHTML = POSES.map(p => {
    const f = fotoOk(deste[p.id]);
    return `<label class="pose${f ? ' tem' : ''}" data-pose="${p.id}">${f ? `<img src="${f}" alt="${p.nome}">` : p.svg}<span class="${f ? 'rot' : ''}">${f ? p.nome + ' · trocar' : p.nome}</span><input type="file" accept="image/*" data-pose="${p.id}"></label>`;
  }).join('');
  $('poses').querySelectorAll('input').forEach(inp => inp.addEventListener('change', e => fotoEscolhida(e.target.dataset.pose, e.target.files[0])));
  desenharComparar(lista);
  $('fotoMeses').innerHTML = lista.length ? '<h3 class="fotoTit">Meses guardados</h3>' + [...lista].reverse().map(x =>
    `<div class="mesFoto"><span class="mini3">${POSES.map(p => fotoOk(x[p.id]) ? `<img src="${fotoOk(x[p.id])}" alt="">` : '').join('')}</span><b>${nomeMes(x.mes)}</b><button class="btn link" data-apaga="${esc(x.mes)}" style="min-height:0;margin:0;padding:6px;font-size:13px;width:auto">apagar</button></div>`).join('') : '';
  $('fotoMeses').querySelectorAll('[data-apaga]').forEach(b => b.onclick = () => apagarMesFotos(b.dataset.apaga));
}
function desenharComparar(lista) {
  const box = $('fotoComparar');
  if (lista.length < 2) {
    box.innerHTML = `<p class="mini" style="margin:12px 0 0">${lista.length ? 'A comparação aparece quando você tiver fotos de outro mês. O corpo muda devagar: o ideal é comparar com pelo menos 4 semanas de distância.' : ''}</p>`;
    return;
  }
  if (!lista.some(x => x.mes === F.antes)) F.antes = lista[0].mes;
  if (!lista.some(x => x.mes === F.depois) || F.depois === F.antes) F.depois = lista[lista.length - 1].mes;
  const A = lista.find(x => x.mes === F.antes), D = lista.find(x => x.mes === F.depois);
  const poseOk = POSES.filter(p => fotoOk(A[p.id]) && fotoOk(D[p.id]));
  if (poseOk.length && !poseOk.some(p => p.id === F.pose)) F.pose = poseOk[0].id;
  const op = sel => lista.map(x => `<option value="${esc(x.mes)}"${x.mes === sel ? ' selected' : ''}>${nomeMes(x.mes)}</option>`).join('');
  const dias = A.data && D.data ? Math.abs(diasEntre(A.data, D.data)) : 99;
  let corpo;
  if (F.antes === F.depois) corpo = '<p class="mini">Escolha dois meses diferentes.</p>';
  else if (dias < 28) corpo = '<p class="mini">Ainda é cedo para comparar essas duas: têm menos de 4 semanas entre elas, e mudança de verdade leva mais tempo para aparecer na foto.</p>';
  else if (!poseOk.length) corpo = '<p class="mini">Esses dois meses não têm a mesma pose para comparar.</p>';
  else corpo = `<div class="seg" id="cmpPose" style="margin-top:10px;grid-template-columns:repeat(${poseOk.length},minmax(0,1fr))">${poseOk.map(p => `<button data-p="${p.id}" class="${p.id === F.pose ? 'on' : ''}">${p.nome}</button>`).join('')}</div>
    <div class="cmp" id="cmp" style="--corte:${F.corte}%"><img src="${fotoOk(A[F.pose])}" alt="Antes"><img class="dep" src="${fotoOk(D[F.pose])}" alt="Depois"><span class="linha"></span><span class="tag a">${nomeMes(A.mes)}</span><span class="tag d">${nomeMes(D.mes)}</span></div>
    <input type="range" class="cmpRange" id="cmpRange" min="0" max="100" value="${F.corte}" aria-label="Deslize para comparar">
    <p class="mini" style="margin:4px 0 0">Deslize para revelar o depois. Repare em postura, roupa e contorno, não só no número da balança.</p>`;
  box.innerHTML = `<h3 class="fotoTit">Comparar</h3><div class="cmpSel"><select id="cmpA" aria-label="Antes">${op(F.antes)}</select><select id="cmpD" aria-label="Depois">${op(F.depois)}</select></div>${corpo}`;
  $('cmpA').onchange = e => { F.antes = e.target.value; desenharComparar(lista); };
  $('cmpD').onchange = e => { F.depois = e.target.value; desenharComparar(lista); };
  box.querySelectorAll('#cmpPose button').forEach(b => b.onclick = () => { F.pose = b.dataset.p; desenharComparar(lista); });
  const r = $('cmpRange'); if (r) r.oninput = e => { F.corte = +e.target.value; $('cmp').style.setProperty('--corte', F.corte + '%'); };
}
// Reduz a foto (lado maior 720 px) para caber de graça e carregar rápido.
function reduzirFoto(arq) {
  return new Promise((ok, falha) => {
    const img = new Image(), url = URL.createObjectURL(arq);
    img.onload = () => {
      const L = 720, k = Math.min(1, L / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      let q = .75, d = c.toDataURL('image/jpeg', q);
      while (d.length > 260000 && q > .4) { q -= .1; d = c.toDataURL('image/jpeg', q); }
      ok(d);
    };
    img.onerror = () => { URL.revokeObjectURL(url); falha(new Error('imagem')); };
    img.src = url;
  });
}
async function fotoEscolhida(pose, arq) {
  if (!arq || !S.user) return;
  const lbl = document.querySelector(`.pose[data-pose="${pose}"]`); lbl?.classList.add('carregando');
  try {
    const foto = await reduzirFoto(arq), m = mesAtual(), r = doc(db, 'users', S.user.uid, 'fotos', m);
    const existe = (F.lista || []).some(x => x.mes === m);
    if (existe) await updateDoc(r, { [pose]: foto, data: hoje() });
    else await setDoc(r, { [pose]: foto, data: hoje() });
    const lista = F.lista || (F.lista = []), item = lista.find(x => x.mes === m);
    if (item) { item[pose] = foto; item.data = hoje(); } else { lista.push({ mes: m, data: hoje(), [pose]: foto }); lista.sort((a, b) => a.mes.localeCompare(b.mes)); }
    aviso('Foto guardada. Só você vê.');
  } catch (e) { if (e.message === 'imagem') aviso('Não consegui abrir essa imagem.'); else erroBanco(e); }
  desenharFotos();
}
async function apagarMesFotos(m) {
  if (!await confirmar(`Apagar as fotos de ${nomeMes(m)}?`, 'Elas somem de vez. Não dá para desfazer.', 'Apagar')) return;
  try { await deleteDoc(doc(db, 'users', S.user.uid, 'fotos', m)); F.lista = (F.lista || []).filter(x => x.mes !== m); aviso('Fotos apagadas.'); }
  catch (e) { erroBanco(e); }
  desenharFotos();
}

// Perfil em tópicos: abrir um fecha os outros; ao abrir, redesenha os gráficos.
document.querySelectorAll('.topico').forEach(d => d.addEventListener('toggle', () => {
  if (!d.open) return;
  document.querySelectorAll('.topico[open]').forEach(o => { if (o !== d) o.open = false; });
  requestAnimationFrame(() => { desenharGrafico(); if (d.dataset.t === 'bio') desenharBio(); if (d.dataset.t === 'fotos') carregarFotos(); if (d.dataset.t === 'dist') desenharDist(); d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
}));

// ---------- tela de subir de nível ----------
const FRASES_NIVEL = ['Cada treino conta. Olha você aí!', 'Constância é o seu superpoder.', 'O chefão está começando a ficar preocupado.', 'Você está virando referência no grupo!', 'Nível de quem não desiste.'];
function mostrarNivel(n) {
  $('nivelNum').textContent = n;
  const tt = tituloDe(n), novo = tituloDe(n - 1) !== tt;
  $('nivelTitulo').textContent = novo ? `Novo título: ${tt}!` : tt;
  $('nivelTxt').textContent = FRASES_NIVEL[(n - 2) % FRASES_NIVEL.length];
  abrirCena('cenaNivel'); confete(); bip(660, .12); setTimeout(() => bip(990, .18), 140);
}
$('nivelFechar').onclick = () => fecharCena('cenaNivel');

// ---------- números que sobem contando ----------
function contar(el, ate) {
  const de = +el.dataset.v || 0; el.dataset.v = ate;
  if (de === ate || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = ate; return; }
  const t0 = performance.now(), dur = 700;
  const passo = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - (1 - k) ** 3; el.textContent = Math.round(de + (ate - de) * e); if (k < 1) requestAnimationFrame(passo); };
  requestAnimationFrame(passo);
}

// =====================================================================
// CLIQUES GERAIS
// =====================================================================
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.ir) return ir(b.dataset.ir);
  if (b.dataset.a) { S.sel.ativ = b.dataset.a; S.sel.km = null; $('distIn').value = ''; return desenharRegistrar(); }
  if (b.dataset.t) { S.sel.seg = null; S.sel.min = Math.min(240, Math.max(5, Math.round(S.sel.min / 5) * 5 + +b.dataset.t)); return desenharRegistrar(); }
  if (b.dataset.i) { S.sel.int = b.dataset.i; return desenharRegistrar(); }
  if (b.dataset.obj) {
    if (b.closest('#objCad')) { S.obj = b.dataset.obj; document.querySelectorAll('#objCad button').forEach(x => x.classList.toggle('on', x === b)); return; }
    await updateDoc(doc(db, 'users', S.user.uid), { objetivo: b.dataset.obj }).then(() => aviso('Objetivo salvo ✔')).catch(() => aviso('Não consegui salvar.'));
    return;
  }
  if (b.dataset.g) { S.gen = b.dataset.g; document.querySelectorAll('#gen button').forEach(x => x.classList.toggle('on', x === b)); return; }
  if (b.dataset.c) {
    await updateDoc(doc(db, 'users', S.user.uid), { cena: b.dataset.c }).catch(() => aviso('Não consegui salvar.'));
    return;
  }
  if (b.dataset.h) {
    const eu = S.membros[S.user.uid]; if (!eu) return;
    const tirar = eu.humorDia === hoje() && eu.humor === b.dataset.h;
    await updateDoc(doc(db, 'grupos', S.grupo.id, 'membros', S.user.uid), { humor: tirar ? '' : b.dataset.h, humorDia: tirar ? '' : hoje() }).catch(() => aviso('Não consegui salvar.'));
    return;
  }
  if (b.dataset.e) {
    const t = S.treinos.find(x => x.id === b.dataset.m); if (!t) return;
    const minha = (t.reacoes || {})[S.user.uid];
    await updateDoc(doc(db, 'grupos', S.grupo.id, 'treinos', t.id), { ['reacoes.' + S.user.uid]: minha === b.dataset.e ? deleteField() : b.dataset.e }).catch(() => aviso('Não consegui reagir.'));
    return;
  }
  if (b.id === 'salvar') return salvarTreino();
  if (b.dataset.cutucar) {
    const alvo = b.dataset.cutucar, m = S.membros[alvo]; b.disabled = true;
    try { await updateDoc(doc(db, 'users', S.user.uid), { ['cutucadas.' + alvo]: hoje() }); aviso(`Você cutucou ${m?.nome || ''} 👉 A notificação chega em alguns minutos.`); }
    catch (err) { b.disabled = false; aviso('Não consegui cutucar. Confira a internet.'); }
    return;
  }
  if (b.id === 'copiarConvite') {
    const txt = `Bora treinar comigo! 💪 Baixe o app: ${LINK_APP} e use o código ${S.grupo.codigo} para entrar no grupo ${S.grupo.nome}.`;
    try { await navigator.clipboard.writeText(txt); aviso('Convite copiado. Cole no WhatsApp ✔'); }
    catch (err) { aviso('Copie o código: ' + S.grupo.codigo); }
  }
});

// Atualiza a tela quando o dia vira (o chefão muda na segunda).
let diaAtual = hoje();
setInterval(() => { if (hoje() !== diaAtual) { diaAtual = hoje(); if (S.grupo) ligarGrupo(S.grupo.id); } }, 60000);
if (location.hostname === 'localhost') window.__recarregarFotos = () => { F.lista = null; return carregarFotos(); };

// ---------- tema (guardado só neste celular) ----------
function aplicarTema(t) {
  const r = document.documentElement;
  if (t === 'light' || t === 'dark') r.dataset.theme = t; else delete r.dataset.theme;
  const escuro = t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelectorAll('meta[name=theme-color]').forEach(m => { m.removeAttribute('media'); m.content = escuro ? '#111318' : '#ffffff'; });
  document.querySelectorAll('#tema button').forEach(b => b.classList.toggle('on', b.dataset.tema === (t || 'auto')));
}
function temaSalvo() { try { return localStorage.getItem('tema') || 'auto'; } catch (e) { return 'auto'; } }
document.querySelectorAll('#tema button').forEach(b => b.onclick = () => {
  try { localStorage.setItem('tema', b.dataset.tema); } catch (e) { }
  aplicarTema(b.dataset.tema); desenhar();
});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (temaSalvo() === 'auto') { aplicarTema('auto'); desenhar(); } });
aplicarTema(temaSalvo());

// =====================================================================
// DISTÂNCIA E RITMO (privado: users/{uid}/privado/medidas.distancias)
// =====================================================================
const DIST_SEL = { ativ: null };
const distsDe = ativ => (S.medidas.distancias || []).filter(x => x.a === ativ).sort((a, b) => a.t - b.t);
function recordeDe(ativ) {
  const l = distsDe(ativ).map(x => ritmo(ativ, x.km, x.s)).filter(Boolean);
  if (!l.length) return null;
  return l.reduce((m, r) => (r.maior ? r.v > m.v : r.v < m.v) ? r : m);
}
function desenharDist() {
  const todas = S.medidas.distancias || [];
  const com = Object.keys(DIST).filter(a => todas.some(x => x.a === a));
  $('rs-dist').textContent = todas.length ? `${todas.length} registro${todas.length > 1 ? 's' : ''}` : '';
  if (!com.length) {
    $('distAtiv').innerHTML = ''; $('distStats').innerHTML = ''; $('distLista').innerHTML = '';
    $('grafDist').innerHTML = '<text x="50%" y="50%" text-anchor="middle" font-size="14" fill="var(--muted)" font-family="Nunito">Registre uma caminhada, corrida, bike ou natação com a distância</text>';
    return;
  }
  if (!com.includes(DIST_SEL.ativ)) DIST_SEL.ativ = [...todas].sort((x, y) => x.t - y.t).pop().a;
  const a = DIST_SEL.ativ, nomeA = id => ATIVS.find(x => x.id === id)?.nome || id;
  $('distAtiv').style.gridTemplateColumns = `repeat(${com.length},minmax(0,1fr))`;
  $('distAtiv').innerHTML = com.map(id => `<button data-da="${id}" class="${id === a ? 'on' : ''}">${nomeA(id)}</button>`).join('');
  $('distAtiv').querySelectorAll('button').forEach(b => b.onclick = () => { DIST_SEL.ativ = b.dataset.da; desenharDist(); });
  const l = distsDe(a), rt = l.map(x => ritmo(a, x.km, x.s)), rec = recordeDe(a), ult = rt[rt.length - 1];
  const mes = hoje().slice(0, 7), kmMes = l.filter(x => x.d.startsWith(mes)).reduce((t, x) => t + x.km, 0), kmTot = l.reduce((t, x) => t + x.km, 0);
  const vel = DIST[a].tipo === 'vel';
  $('distStats').innerHTML = `<div><b>${ult.txt}</b><span>${vel ? 'velocidade' : 'ritmo'} da última</span></div><div><b>${rec.txt}</b><span>seu recorde 🏅</span></div>` +
    `<div><b>${fmtDist(a, kmMes)}</b><span>neste mês</span></div><div><b>${fmtDist(a, kmTot)}</b><span>no total (${l.length}×)</span></div>`;
  desenharGrafDist(a, l, rt);
  $('distLista').innerHTML = '<h3 class="fotoTit">Últimos</h3>' + l.slice(-8).reverse().map((x, i, arr) => {
    const r = ritmo(a, x.km, x.s), eRec = r.v === rec.v;
    return `<div class="distItem"><span>${x.d.slice(8)}/${x.d.slice(5, 7)} · <b>${fmtDist(a, x.km)}</b> em ${fmtTempo(x.s)} min</span><span class="${eRec ? 'rec' : ''}">${r.txt}${eRec ? ' 🏅' : ''}</span></div>`;
  }).join('');
}
function desenharGrafDist(a, l, rt) {
  const s = $('grafDist'), W = s.clientWidth, H = s.clientHeight;
  if (!W) return;
  const pts = rt.slice(-12), lst = l.slice(-12);
  if (pts.length < 2) {
    s.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-size="14" fill="var(--muted)" font-family="Nunito">O gráfico aparece a partir do 2º registro</text>`;
    return;
  }
  const vs = pts.map(r => r.v), maior = pts[0].maior, pad = 24;
  let lo = Math.min(...vs), hi = Math.max(...vs); const folga = (hi - lo) * .15 || hi * .05; lo -= folga; hi += folga;
  // Para cima = melhor: no pace (menor é melhor) o eixo é invertido.
  const x = i => pad + i * (W - pad * 2) / (pts.length - 1), y = v => maior ? pad + (hi - v) * (H - pad * 2) / (hi - lo) : pad + (v - lo) * (H - pad * 2) / (hi - lo);
  const prim = vs[0], ultv = vs[vs.length - 1], melhorou = maior ? ultv > prim : ultv < prim;
  s.innerHTML = `<polyline points="${vs.map((v, i) => x(i) + ',' + y(v)).join(' ')}" fill="none" stroke="#2b59ff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
    vs.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="#2b59ff"/><text x="${x(i)}" y="${H - 6}" text-anchor="middle" font-size="10" fill="var(--muted)" font-family="Nunito">${fmtDist(a, lst[i].km).replace(' km', 'k').replace(' m', 'm')}</text>`).join('') +
    `<text x="${pad}" y="16" font-size="13" fill="var(--muted)" font-family="Nunito">para cima = mais rápido</text>` +
    `<text x="${W - pad}" y="16" font-size="13" text-anchor="end" fill="${melhorou ? 'var(--ok)' : 'var(--muted)'}" font-family="Nunito" font-weight="700">${melhorou ? '↗ evoluindo' : '→ siga firme'}</text>`;
}
new ResizeObserver(() => { if ($('topDist').open) desenharDist(); }).observe($('grafDist'));
