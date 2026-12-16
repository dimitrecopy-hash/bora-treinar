// Regras do jogo do Bora Treinar (usadas pelo app e pelo lembrete diário).
// Tudo aqui é cálculo puro: não lê nem grava nada no banco.
import { CHEFOES, PARADO } from './chefoes.js';

export const ATIVS = [
  { id: 'muscu', nome: 'Musculação', met: 5.0 }, { id: 'caminhada', nome: 'Caminhada', met: 3.5 },
  { id: 'corrida', nome: 'Corrida', met: 8.0 }, { id: 'bike', nome: 'Bike', met: 6.8 },
  { id: 'funcional', nome: 'Funcional em casa', met: 6.0 }, { id: 'danca', nome: 'Dança', met: 5.0 },
  { id: 'natacao', nome: 'Natação', met: 7.0 }, { id: 'alonga', nome: 'Alongamento / ioga', met: 2.5 },
  { id: 'esporte', nome: 'Esporte coletivo', met: 7.0 }, { id: 'outro', nome: 'Outro', met: 4.0 }
];
// Atividades com distância: a pessoa informa a distância e o app calcula o ritmo.
// Natação é digitada em metros (como se fala na piscina); bike mostra velocidade (km/h), que é o usual.
export const DIST = {
  caminhada: { un: 'km', tipo: 'pace', max: 80 }, corrida: { un: 'km', tipo: 'pace', max: 100 },
  natacao: { un: 'm', tipo: 'pace100', max: 10000 }, bike: { un: 'km', tipo: 'vel', max: 300 }
};
const mmss = seg => { let m = Math.floor(seg / 60), s = Math.round(seg % 60); if (s === 60) { m++; s = 0; } return `${m}:${String(s).padStart(2, '0')}`; };
export const fmtTempo = seg => seg % 60 ? mmss(seg) : String(seg / 60);
// km sempre em quilômetros; seg = tempo total em segundos. Retorna { v, txt, maior } (maior = número maior é melhor).
export function ritmo(ativ, km, seg) {
  const d = DIST[ativ]; if (!d || !(km > 0) || !(seg > 0)) return null;
  if (d.tipo === 'vel') { const v = km / (seg / 3600); return { v, txt: v.toFixed(1).replace('.', ',') + ' km/h', maior: true }; }
  const por = d.tipo === 'pace100' ? seg / (km * 10) : seg / km;
  return { v: por, txt: mmss(por) + (d.tipo === 'pace100' ? ' /100 m' : ' /km'), maior: false };
}
export const fmtDist = (ativ, km) => DIST[ativ]?.un === 'm' ? `${Math.round(km * 1000)} m` : `${String(+km.toFixed(2)).replace('.', ',')} km`;
export const INT = { leve: { xp: 1.2, met: 0.8, nome: 'leve' }, media: { xp: 1.5, met: 1, nome: 'médio' }, puxada: { xp: 2, met: 1.2, nome: 'puxado' } };
export const HUMOR = [['👑','Majestade'],['😄','Animado'],['🔥','Pegando fogo'],['💪','Forte'],['🚀','Foguete'],['🍉','Leve'],['🍌','Mais ou menos'],['😴','Com sono'],['🌧️','Desanimado'],['🤕','Dolorido']];
export const CORES = ['#ff4d2e', '#2b59ff', '#16a34a', '#c026d3', '#ea8a00', '#0891b2', '#e11d48', '#65a30d'];
export const XP_MAX = 600;
// Teto de dano no chefão por pessoa por dia: o jogo premia constância, não um dia heroico.
// O XP inteiro continua valendo para o nível.
export const DANO_DIA = 100;

// ---------- Datas no fuso de São Paulo ----------
const FUSO = 'America/Sao_Paulo';
export function partes(d = new Date()) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short' });
  const o = Object.fromEntries(f.formatToParts(d).map(p => [p.type, p.value]));
  const dow = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[o.weekday];
  return { dia: `${o.year}-${o.month}-${o.day}`, hora: +o.hour % 24, minuto: +o.minute, dow };
}
export const hoje = () => partes().dia;
export function somaDias(dia, n) {
  const d = new Date(dia + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
// Semana começa na segunda. Identificador = data da segunda-feira (AAAA-MM-DD).
export function semanaDe(dia) {
  const d = new Date(dia + 'T12:00:00Z'); const dow = (d.getUTCDay() + 6) % 7;
  return somaDias(dia, -dow);
}
export const diasEntre = (a, b) => Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 86400000);
export const faltamDias = dia => 7 - ((new Date(dia + 'T12:00:00Z').getUTCDay() + 6) % 7) - 1;

// ---------- Chefão da semana ----------
// Número da semana desde a criação do grupo (0 = primeira semana).
export const numSemana = (inicioGrupo, semana) => Math.max(0, Math.floor(diasEntre(semanaDe(inicioGrupo), semana) / 7));
export function chefaoDa(inicioGrupo, semana) {
  const n = numSemana(inicioGrupo, semana);
  return { n, c: CHEFOES[n % CHEFOES.length], temporada: Math.floor(n / CHEFOES.length) + 1 };
}
// Vida: 200 por jogador (≈135 min de treino médio, perto do mínimo da OMS). Semanas 1 e 2 = aquecimento (60%).
// A partir da temporada 2 os chefões voltam 10% mais fortes a cada volta.
export function vidaDo(jogadores, n) {
  const base = Math.max(1, jogadores) * 200;
  const aquece = n < 2 ? 0.6 : 1;
  const temporada = 1 + Math.floor(n / CHEFOES.length) * 0.1;
  return Math.round(base * aquece * temporada);
}
// Dona Desculpinha: cada dia já passado da semana sem nenhum treino do grupo devolve 5% da vida.
export function vidaExtra(c, vida, treinosSemana, semana, diaHoje) {
  if (c.id !== 'desculpinha') return 0;
  const dias = new Set(treinosSemana.map(t => t.dia));
  let vazios = 0;
  for (let i = 0; i < 7; i++) { const d = somaDias(semana, i); if (d >= diaHoje) break; if (!dias.has(d)) vazios++; }
  return Math.round(vida * 0.05 * vazios);
}

// Dano de cada treino respeitando o teto diário de cada pessoa (na ordem em que foram feitos).
// c = chefão da semana (a Tia Fofoca deixa o combo mais forte).
export function danoDos(treinos, c) {
  const usado = {}, porPessoa = {}, porTreino = new Map(); let total = 0;
  // COMBO: dia em que 2 ou mais pessoas treinaram → todo o dano daquele dia vale +20%.
  const quem = {}; treinos.forEach(t => { (quem[t.dia] ||= new Set()).add(t.uid); });
  const combo = dia => (quem[dia]?.size || 0) >= 2;
  const ms = t => t.criadoEm?.toMillis ? t.criadoEm.toMillis() : (t.criadoEm?._seconds ? t.criadoEm._seconds * 1000 : Infinity);
  [...treinos].sort((a, b) => ms(a) - ms(b)).forEach(t => {
    const k = t.uid + '|' + t.dia, livre = Math.max(0, DANO_DIA - (usado[k] || 0)), base = Math.min(t.xp || 0, livre);
    const d = combo(t.dia) ? Math.round(base * (c?.id === 'fofoca' ? 1.4 : 1.2)) : base;
    usado[k] = (usado[k] || 0) + base; porPessoa[t.uid] = (porPessoa[t.uid] || 0) + d; porTreino.set(t, d); total += d;
  });
  return { total, porPessoa, porTreino, combo, restanteHoje: (uid, dia) => Math.max(0, DANO_DIA - (usado[uid + '|' + dia] || 0)) };
}

// ---------- XP e calorias de um treino ----------
// ctx: { c (chefão), hora, ultimoTreino (dia ou null), diaHoje, ativsSemanaPassada (Set) }
// ctx: { c (chefão), hora, dow (1=seg … 7=dom), ultimoTreino, diaHoje, ativsSemanaPassada (Set),
//        rapido, humorBaixo, primeiroDoDia, derrotado }
const EM_CASA = ['funcional', 'danca', 'alonga'];
const LEVANTA = ['caminhada', 'bike', 'alonga'];
export function calcXp(ativ, min, int, ctx = {}) {
  const base = Math.round(min * INT[int].xp);
  let mult = 1; const bonus = [], id = ctx.c?.id;
  const soma = (k, txt) => { mult *= k; bonus.push(txt); };
  if (ctx.rapido) soma(2, 'Treino rápido completo: vale em DOBRO');
  if (id === 'preguica' && ctx.ultimoTreino && diasEntre(ctx.ultimoTreino, ctx.diaHoje) === 1) soma(1.2, 'Dias seguidos: +20%');
  if (id === 'brigadeirao' && ctx.hora >= 15 && ctx.hora < 18) soma(1.2, 'Hora do lanche: +20%');
  if (id === 'ex' && (!ctx.ultimoTreino || diasEntre(ctx.ultimoTreino, ctx.diaHoje) >= 3)) soma(2, 'Voltou pro ringue: dano em DOBRO');
  if (id === 'jasei' && ctx.ativsSemanaPassada && !ctx.ativsSemanaPassada.has(ativ)) soma(2, 'Atividade nova: dano em DOBRO');
  if (id === 'soneca' && ctx.hora < 9) soma(1.3, 'Treino cedinho: +30%');
  if (id === 'toro' && (EM_CASA.includes(ativ) || ctx.rapido)) soma(1.25, 'Treino em casa: +25%');
  if (id === 'maratonao' && min >= 40) soma(1.25, 'Treino longo: +25%');
  if (id === 'segunda' && (ctx.dow === 1 || ctx.dow === 2)) soma(1.3, 'Começo de semana: +30%');
  if (id === 'cadeirao' && LEVANTA.includes(ativ)) soma(1.3, 'Saiu da cadeira: +30%');
  if (id === 'procrastinildo' && ctx.primeiroDoDia) soma(1.3, 'Primeiro treino do grupo hoje: +30%');
  if (id === 'domingao' && (ctx.dow === 6 || ctx.dow === 7)) soma(1.4, 'Treino no fim de semana: +40%');
  if (id === 'edredom' && int === 'leve') soma(1.25, 'Treino leve vale como médio');
  if (id === 'resmungao' && ctx.humorBaixo) soma(2, 'Treinou mesmo sem vontade: dano em DOBRO');
  // Bônus de vitória: chefão já derrotado, os treinos seguintes valem +50% de XP para o nível.
  if (ctx.derrotado) soma(1.5, 'Bônus de vitória: +50% de XP');
  return { xp: Math.min(XP_MAX, Math.round(base * mult)), bonus };
}
export function kcalDe(ativ, min, int, peso, idade) {
  const a = ATIVS.find(x => x.id === ativ) || ATIVS[0];
  const met = a.met * INT[int].met;
  return Math.round(met * (peso || 70) * (min / 60) * (1 - Math.max(0, (idade || 30) - 30) * 0.003));
}
export const nivelDe = xpTotal => Math.floor(Math.sqrt((xpTotal || 0) / 120)) + 1;
// Títulos por faixa de nível: dão sentido ao número.
export const TITULOS = [[1, 'Iniciante'], [3, 'Em ritmo'], [6, 'Constante'], [10, 'Imparável'], [15, 'Lenda da família']];
export const tituloDe = nivel => [...TITULOS].reverse().find(([n]) => nivel >= n)[1];
export const proximoTitulo = nivel => TITULOS.find(([n]) => n > nivel) || null;
// Humores que contam como "sem vontade" para o Resmungão.
export const HUMOR_BAIXO = ['🍌', '😴', '🌧️', '🤕'];

// ---------- Humor do chefão e provocações ----------
export const fase = frac => frac < .25 ? 'forte' : frac < .75 ? 'meio' : 'fraco';
export function provocacao(c, situacao, frac, idx, vars) {
  const grupo = situacao === 'nao' ? fase(frac) : situacao;
  const lista = grupo === 'parado' ? PARADO : (c.prov[grupo] || c.prov.forte);
  const [t, x] = lista[idx % lista.length];
  const troca = s => s.replace(/\{nome\}/g, vars.nome || '').replace(/\{a\}|\{o\}/g, vars.gen || 'a')
    .replace(/\{outro\}/g, vars.outro || 'Alguém do grupo').replace(/\{vida\}/g, vars.vida ?? '')
    .replace(/\{dias\}/g, vars.dias ?? '');
  return [troca(t), troca(x)];
}
