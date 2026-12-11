// Bioimpedância: ler números de um PDF (quando ele tem texto) e comparar a evolução.
// Tudo roda no celular da pessoa; o PDF não é enviado para lugar nenhum.

export const CAMPOS = [
  { id: 'peso', nome: 'Peso', un: 'kg', casas: 1, bom: { perder: 'desce', massa: null, saude: null } },
  { id: 'gordura', nome: 'Gordura corporal', un: '%', casas: 1, bom: { perder: 'desce', massa: 'desce', saude: 'desce' } },
  { id: 'musculo', nome: 'Massa muscular', un: 'kg', casas: 1, bom: { perder: 'sobe', massa: 'sobe', saude: 'sobe' } },
  { id: 'visceral', nome: 'Gordura visceral', un: '', casas: 0, bom: { perder: 'desce', massa: 'desce', saude: 'desce' } },
  { id: 'agua', nome: 'Água corporal', un: '%', casas: 1, bom: {} },
  { id: 'tmb', nome: 'Metabolismo basal', un: 'kcal', casas: 0, bom: { perder: 'sobe', massa: 'sobe', saude: 'sobe' } }
];

// Rótulos que os aparelhos costumam usar (InBody, Tanita, Omron, balanças de academia...).
const ROTULOS = {
  gordura: ['percentual de gordura corporal', 'percentual de gordura', 'porcentagem de gordura', 'gordura corporal (%)', 'gordura corporal %', '% gordura corporal', '% de gordura', '%gordura', 'gordura (%)', 'gordura %', 'pgc', 'gc%', '%gc', 'body fat %', 'percent body fat', 'body fat percentage', 'pbf', 'gordura corporal'],
  massaGorda: ['massa de gordura corporal', 'massa de gordura', 'massa gorda', 'gordura corporal (kg)', 'body fat mass', 'fat mass'],
  musculo: ['massa muscular esquelética', 'massa muscular esqueletica', 'mme', 'massa muscular', 'skeletal muscle mass', 'muscle mass', 'smm'],
  visceral: ['nível de gordura visceral', 'nivel de gordura visceral', 'gordura visceral', 'visceral fat level', 'visceral fat', 'gv'],
  agua: ['água corporal total %', 'agua corporal total %', 'percentual de água', 'percentual de agua', 'porcentagem de água', 'água corporal (%)', 'água corporal %', 'agua corporal %', 'água (%)', 'agua (%)', 'total body water %', 'água corporal total', 'agua corporal total', 'água corporal', 'agua corporal', 'act', 'total body water', 'tbw', 'hidratação', 'hidratacao', 'água', 'agua'],
  tmb: ['taxa metabólica basal', 'taxa metabolica basal', 'tmb', 'basal metabolic rate', 'bmr'],
  peso: ['peso corporal', 'peso', 'weight', 'massa corporal']
};
const FAIXAS = { massaGorda: [2, 150], gordura: [3, 70], musculo: [8, 90], visceral: [1, 30], agua: [15, 85], tmb: [700, 4000], peso: [30, 300] };

let pdfjs;
async function carregarPdf() {
  if (pdfjs) return pdfjs;
  pdfjs = await import('../vendor/pdfjs/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
  return pdfjs;
}
export async function textoDoPdf(arquivo) {
  const lib = await carregarPdf();
  const pdf = await lib.getDocument({ data: await arquivo.arrayBuffer() }).promise;
  let txt = '';
  for (let i = 1; i <= Math.min(pdf.numPages, 4); i++) {
    const c = await (await pdf.getPage(i)).getTextContent();
    txt += c.items.map(it => it.str).join(' ') + '\n';
  }
  return txt;
}
const num = s => parseFloat(String(s).replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));
// Procura cada rótulo e pega o primeiro número plausível logo depois dele.
export function extrairCampos(texto) {
  const t = ' ' + texto.toLowerCase().replace(/\s+/g, ' ') + ' ';
  const out = {}, unidade = {};
  for (const [campo, rotulos] of Object.entries(ROTULOS)) {
    const [min, max] = FAIXAS[campo];
    for (const r of rotulos) {
      let i = t.indexOf(r);
      while (i >= 0 && out[campo] === undefined) {
        // rótulo precisa estar "inteiro" (não pegar 'act' dentro de outra palavra)
        const antesOk = !/[a-zà-ú]/.test(t[i - 1] || ' '), depoisOk = !/[a-zà-ú]/.test(t[i + r.length] || ' ');
        if (!antesOk || !depoisOk) { i = t.indexOf(r, i + r.length); continue; }
        const trecho = t.slice(i + r.length, i + r.length + 60);
        let m = trecho.match(/(\d{1,3}(?:\.\d{3})+(?![\d,])|\d{1,4}(?:[.,]\d{1,2})?)/);
        // o número precisa vir logo depois do rótulo, sem outro nome no meio (ex.: "Água ... Peso 82")
        const meio = m ? trecho.slice(0, m.index).replace(/\b(kg|l|litros?|kcal|total|corporal|n[ií]vel|valor|resultado|atual|medido)\b/g, '') : '';
        if (m && /[a-zà-ú]{3,}/.test(meio)) m = null;
        if (m) { const v = num(m[1]); if (v >= min && v <= max) out[campo] = v; unidade[campo] = trecho.slice(m.index + m[0].length, m.index + m[0].length + 4); }
        if (out[campo] === undefined) {   // número escrito antes do rótulo (colunas invertidas)
          const antes = t.slice(Math.max(0, i - 25), i).match(/(\d{1,3}(?:[.,]\d{1,2})?)\s*(%|kg|l)?\s*$/);
          if (antes) { const v = num(antes[1]); if (v >= min && v <= max) { out[campo] = v; unidade[campo] = antes[2] || ''; } }
        }
        i = t.indexOf(r, i + r.length);
      }
      if (out[campo] !== undefined) break;
    }
  }
  // Reservas: % de gordura pela massa de gordura; água em litros vira % do peso.
  if (out.gordura === undefined && out.massaGorda && out.peso) out.gordura = Math.round(out.massaGorda / out.peso * 1000) / 10;
  if (out.agua !== undefined && /^\s*(l|litro)/.test(unidade.agua || '') && out.peso) out.agua = Math.round(out.agua / out.peso * 1000) / 10;
  else if (out.agua !== undefined && out.peso && out.agua > 15 && out.agua < 0.85 * out.peso && !/%/.test(unidade.agua || '') && out.agua < 50 && out.peso > 60) out.agua = Math.round(out.agua / out.peso * 1000) / 10;
  delete out.massaGorda;
  const d = t.match(/(\d{2})[\/.-](\d{2})[\/.-](20\d{2})/);
  if (d) out.data = `${d[3]}-${d[2]}-${d[1]}`;
  return out;
}

// Comparação entre as duas últimas medições, olhando o objetivo da pessoa.
export function analise(lista, objetivo = 'perder') {
  if (!lista.length) return '';
  const fmt = (v, c) => String(Math.abs(v).toFixed(c.casas)).replace('.', ',');
  if (lista.length === 1) return 'Primeira bioimpedância registrada. No mês que vem você já vê a comparação aqui.';
  const [a, b] = lista.slice(-2), partes = [], bons = [], ruins = [];
  for (const c of CAMPOS) {
    if (a[c.id] == null || b[c.id] == null) continue;
    const dif = b[c.id] - a[c.id], lim = c.casas ? 0.15 : 0.5;
    if (Math.abs(dif) < lim) continue;
    const dir = dif > 0 ? 'sobe' : 'desce', alvo = c.bom[objetivo];
    const txt = `${c.nome.toLowerCase()} ${dif > 0 ? '+' : '−'}${fmt(dif, c)}${c.un === '%' ? ' ponto' + (Math.abs(dif) >= 2 ? 's' : '') : ' ' + c.un}`;
    partes.push(txt.trim());
    if (alvo) (alvo === dir ? bons : ruins).push(c.nome.toLowerCase());
  }
  const desde = a.data.slice(8) + '/' + a.data.slice(5, 7);
  if (!partes.length) return `Desde ${desde}, tudo praticamente igual. Estabilidade também é resultado: siga firme.`;
  const junta = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] : l[0];
  let fim = '';
  if (bons.length && !ruins.length) fim = ' Tudo na direção do seu objetivo. Excelente! 🎉';
  else if (bons.length && ruins.length) fim = ` Bom avanço em ${junta(bons)}. Fique de olho em ${junta(ruins)}.`;
  else if (ruins.length) fim = ` Mês mais difícil em ${junta(ruins)}. Acontece: confira se mediu nas mesmas condições (hidratação muda muito o resultado) e siga treinando.`;
  return `Desde ${desde}: ${partes.join(', ')}.${fim}`;
}
