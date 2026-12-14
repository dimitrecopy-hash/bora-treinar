// Os chefões do Bora Treinar: desenho (SVG), poderes e provocações.
// Este arquivo é usado pelo app (navegador) e pelo lembrete diário (GitHub Actions).
  // ---------- OS CHEFÕES: um por semana ----------
  // Cada um tem corpo próprio, cor, poder, frase de derrota e provocações.
  // O rosto (4 humores + golpe) é o mesmo sistema para todos.
export const GRAN = [[104,64],[92,92],[100,118],[118,46],[142,38],[164,40],[188,50],[206,70],[212,96],[204,118],[96,76]];
  const GCOR = ['#ff5c8a','#ffd23f','#4cc9f0','#7bd88f','#fff'];
export const CHEFOES = [
    { id:'preguica', nome:'Preguiçossauro', curto:'Preguiça', braco:'#7b5cff',
      poder:'Semana de aquecimento: chefão 40% mais fraco',
      derrota:'Zzz... volto semana que vem.',
      corpo: () => ({
        fundo:`<path d="M70 150 Q60 70 120 52 Q150 20 190 50 Q245 70 232 150 Z" fill="#7b5cff"/>
          <path d="M86 150 Q84 98 124 82 Q160 70 200 88 Q226 102 220 150 Z" fill="#a08bff"/>
          <path d="M115 52 l8 -22 l10 20 M170 44 l12 -20 l6 24" stroke="#5a3fe0" stroke-width="8" fill="none" stroke-linecap="round"/>`, frente:'' }),
      prov: {
        forte:[['Segunda e eu tô INTEIRINHO 😏','Vai deixar assim, {nome}? Tô aqui no seu sofá ficando mais forte.'],['Aposto um biscoito 🍪','Que hoje você não me encosta um dedo. Topa a aposta?']],
        meio:[['{outro} me bateu hoje 👀','E você, {nome}, vai só assistir? Eu ainda tenho {vida} de vida.'],['Psiu, {nome}...','O tênis tá te olhando. Eu, se fosse você, fingia que não viu.']],
        fraco:[['Por favor... só hoje não 🤕','Tô cheio de curativo. Se você treinar hoje eu caio. Fica em casa, vai...'],['Faltam {dias} dias 😰','E eu com {vida} de vida. Melhor você nem calçar o tênis.']],
        sim:[['Tá bom, hoje você ganhou 😤','Amanhã eu me vingo. Vou passar a noite fazendo curativo.']] } },

    { id:'desculpinha', nome:'Dona Desculpinha', curto:'Desculpinha', braco:'#ff8fb1',
      poder:'Poder: se o grupo passar um dia sem treinar, ela tira uma desculpa da bolsa e recupera 5% da vida',
      derrota:'Acabaram as desculpas. Que horror!',
      corpo: dano => {
        const papeis = Math.max(0, 4 - Math.floor(dano * 4));
        return {
        fundo:`${Array.from({length: papeis}, (_, i) => `<rect x="${230 + i * 8}" y="${94 + (i % 2) * 4}" width="12" height="22" rx="2" fill="#fff" stroke="#c9ccd6" transform="rotate(${-12 + i * 9} ${236 + i * 8} 112)"/>`).join('')}
          <ellipse cx="150" cy="114" rx="76" ry="50" fill="#ff8fb1"/><ellipse cx="150" cy="130" rx="52" ry="28" fill="#ffb3c9"/>
          <circle cx="150" cy="52" r="18" fill="#d9d9e3"/><path d="M84 96 Q92 58 150 60 Q208 58 216 96 Q192 70 150 72 Q108 70 84 96Z" fill="#e6e6ee"/>
          <path d="M232 112 Q246 92 260 112" stroke="#6b431f" stroke-width="4" fill="none"/><rect x="224" y="110" width="44" height="36" rx="7" fill="#8a5a2b"/><rect x="242" y="118" width="8" height="6" rx="2" fill="#ffd23f"/>`,
        frente:`<circle cx="128" cy="86" r="20" stroke="#1c1f26" stroke-width="4" fill="none"/><circle cx="178" cy="86" r="20" stroke="#1c1f26" stroke-width="4" fill="none"/><path d="M148 86 h10" stroke="#1c1f26" stroke-width="4"/>` };
      },
      prov: {
        forte:[['Hoje tá muito frio, querid{a} ☕','Fica em casa, {nome}. Toma um chazinho. Treino é amanhã, prometo.'],['Separei uma desculpa pra você 💼','"Tô sem roupa de treino." Gostou? Tenho mais 37 na bolsa.']],
        meio:[['Você rasgou o meu "amanhã eu vou"!','Eu tinha tanto carinho por ele... {outro} também rasgou um. Que grupo malcriado.'],['Ainda tenho desculpas, viu?','"Tô cansad{a} do trabalho" continua novinha. Quer?']],
        fraco:[['Só me sobrou uma desculpa 😰','"Tô com dor de cabeça". E essa ninguém acredita mais.'],['Faltam {dias} dias e a bolsa tá vazia','Se você treinar hoje, eu vou ter que inventar desculpa pra mim mesma.']],
        sim:[['Que falta de educação!','Treinou sem nem ouvir minhas desculpas, {nome}. Amanhã trago desculpas novas.']] } },

    { id:'ex', nome:'O Ex', curto:'O Ex', braco:'#8a94a6',
      poder:'Poder: o 1º treino depois de 2 ou mais dias parado dá dano em DOBRO',
      derrota:'Bloquead{o} com sucesso. 💔',
      corpo: () => ({
        fundo:`<ellipse cx="110" cy="157" rx="20" ry="6" fill="#2b59ff"/><ellipse cx="190" cy="157" rx="20" ry="6" fill="#2b59ff"/>
          <path d="M70 152 Q60 70 120 50 Q150 38 180 50 Q240 70 230 152 Z" fill="#8a94a6"/>
          <path d="M98 124 Q92 58 150 52 Q208 58 202 124" stroke="#6c7689" stroke-width="12" fill="none" stroke-linecap="round"/>
          <ellipse cx="152" cy="98" rx="50" ry="40" fill="#b8e6a0"/>
          <path d="M136 136 v16 M166 136 v16" stroke="#e2e6ec" stroke-width="3"/><circle cx="136" cy="153" r="3" fill="#e2e6ec"/><circle cx="166" cy="153" r="3" fill="#e2e6ec"/>
          <rect x="112" y="134" width="76" height="12" rx="6" fill="#6c7689" opacity=".6"/>`,
        frente:`<g transform="translate(240 104) rotate(12)"><rect x="-15" y="-24" width="30" height="46" rx="6" fill="#1c1f26"/><rect x="-11" y="-19" width="22" height="34" rx="2" fill="#e8f0ff"/><text x="-9" y="-3" font-size="8" font-family="Inter" font-weight="600" fill="#1c1f26">oi 😏</text></g>` }),
      prov: {
        forte:[['Oi, sumid{a} 😏','Lembra da gente no sofá, {nome}? Bons tempos... volta pra mim.'],['Vi seu story ontem','Você na academia? Hahaha. Aposto que hoje você fica comigo.']],
        meio:[['Você tá diferente...','{outro} também me trocou pela academia. Tá todo mundo me esquecendo?'],['Saudade de você parad{a}','Ainda guardo seu lugar no sofá, {nome}. Quentinho.']],
        fraco:[['Tá bom, eu entendi 💔','Você seguiu em frente. Mas se quiser voltar, eu tô aqui... sempre.'],['Faltam {dias} dias e eu tô no chão','Se você treinar hoje eu juro que paro de mandar mensagem.']],
        sim:[['Visualizou e não respondeu 😢','Treinou de novo, {nome}? Tá, tudo bem. Tô bem. Super bem.']] } },

    { id:'brigadeirao', nome:'Brigadeirão', curto:'Brigadeirão', braco:'#5a341f', tinta:'#ffe8d1', boca:'#2a160c', mordida:true,
      poder:'Poder: treinos entre 15h e 18h, a hora do lanche, dão +20% de dano',
      derrota:'Virei pudim. Que vergonha.',
      corpo: () => ({
        fundo:`<circle cx="150" cy="96" r="64" fill="#5a341f"/><ellipse cx="122" cy="64" rx="18" ry="9" fill="#7a4a2e"/>
          ${GRAN.map(([x, y], i) => `<rect x="${x}" y="${y}" width="9" height="3.5" rx="1.7" fill="${GCOR[i % 5]}" transform="rotate(${(i * 47) % 180} ${x + 4} ${y + 2})"/>`).join('')}
          <path d="M122 40 L130 18 L142 32 L150 12 L158 32 L170 18 L178 40 Z" fill="#ffd23f"/><circle cx="150" cy="14" r="4" fill="#ff5c8a"/>`,
        frente:`<path d="M90 128 L104 162 L196 162 L210 128 Z" fill="#d9a441"/><path d="M108 130 l6 30 M126 130 l3 30 M144 130 v30 M162 130 l-1 30 M180 130 l-4 30 M196 130 l-6 30" stroke="#b78427" stroke-width="3"/>` }),
      prov: {
        forte:[['Eu sou docinho, você é fraquinh{a} 🍫','Fica aí, {nome}, que eu te faço companhia na hora do lanche.'],['Ninguém resiste a mim','Granulado, coroa, brilho... e você aí querendo treinar? Hahaha.']],
        meio:[['Perdi uns granulados 😤','Mas continuo irresistível. {outro} que o diga... ou não, ele(a) me mordeu.'],['15h... hora do lanche...','Eu sei que você pensa em mim, {nome}. Que tal pensar em me derrubar?']],
        fraco:[['Tô derretendo 🫠','Faltam {dias} dias e eu tô todo mordido. Treina não, vai, eu tô sensível.'],['Socorro, virei brigadeiro de colher','Mais uma pancada e eu viro pudim.']],
        sim:[['Que desfeita!','Treinou em vez de me admirar, {nome}? Amanhã eu volto com mais granulado.']] } },

    { id:'jasei', nome:'Seu Jásei', curto:'Jásei', braco:'#4fb488',
      poder:'Poder: fazer uma atividade diferente da semana passada dá dano em DOBRO',
      derrota:'Isso não estava na apostila...',
      corpo: () => ({
        fundo:`<path d="M106 160 Q150 128 194 160 Z" fill="#1c1f26"/><circle cx="150" cy="94" r="62" fill="#6fd3a6"/><ellipse cx="124" cy="62" rx="16" ry="8" fill="#9ee6c4"/>
          <g transform="translate(240 128) rotate(-14)"><rect x="-24" y="-8" width="48" height="16" rx="8" fill="#fff8e7" stroke="#c9b27a" stroke-width="2"/><rect x="-4" y="-9" width="8" height="18" fill="#ff4d2e"/></g>`,
        frente:`<rect x="106" y="68" width="44" height="36" rx="8" stroke="#1c1f26" stroke-width="4" fill="none"/><rect x="156" y="68" width="44" height="36" rx="8" stroke="#1c1f26" stroke-width="4" fill="none"/><path d="M150 84 h6" stroke="#1c1f26" stroke-width="4"/>
          <path d="M94 40 L150 22 L206 40 L150 58 Z" fill="#1c1f26"/><rect x="128" y="42" width="44" height="14" fill="#1c1f26"/><path d="M150 40 L198 46 L198 66" stroke="#ffd23f" stroke-width="3" fill="none"/><circle cx="198" cy="68" r="4" fill="#ffd23f"/>` }),
      prov: {
        forte:[['Eu sei, eu sei 🤓','Você sabe que precisa treinar, {nome}. Saber nunca me machucou.'],['Fato científico do dia','Exercício faz bem. Pronto, agora você já sabe. Pode voltar pro sofá.']],
        meio:[['Isso não estava na apostila!','{outro} fez uma atividade nova e eu levei dano dobrado. Não vale!'],['Eu sei o que você vai fazer...','Nada. Acertei? Prove que eu tô errado, {nome}.']],
        fraco:[['Retiro o que eu disse 😰','Eu NÃO sabia que doía tanto. Faltam {dias} dias, tenha piedade.'],['Revisão de conceitos','Talvez saber e fazer sejam coisas diferentes... não conta pra ninguém.']],
        sim:[['Anotado na minha caderneta 📓','Você treinou hoje, {nome}. Vou estudar como me defender amanhã.']] } }
  ];
export const PARADO = [['Senti sua falta no ringue','10 minutos de caminhada já me derrubam um pouquinho. Topa hoje, {nome}?'],['O grupo tá segurando sozinho','Ninguém precisa de treino perfeito. Qualquer movimento já me acerta.']];

  // ---------- O ROSTO E O CORPO DO CHEFÃO ----------
  // dano: 0 a 1. golpe: true no instante da pancada. n: curativos (ou mordidas).
export function monstro(dano, golpe, n, c) {
    const k = c.tinta || '#1c1f26', bocaF = c.boca || '#1c1f26';
    const curativo = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-22" y="-8" width="44" height="16" rx="8" fill="#f3c99b" stroke="#c99b6b" stroke-width="2"/><rect x="-8" y="-8" width="16" height="16" fill="#e7b483"/><circle cx="-3" cy="-3" r="1.4" fill="#c99b6b"/><circle cx="3" cy="3" r="1.4" fill="#c99b6b"/><circle cx="3" cy="-3" r="1.4" fill="#c99b6b"/><circle cx="-3" cy="3" r="1.4" fill="#c99b6b"/></g>`;
    const lugares = [[176,58,-25],[100,112,20],[214,120,-10],[150,40,8],[84,140,-30],[222,92,35]];
    const mordidas = [[92,62],[212,72],[88,110],[216,108],[150,34],[112,40]];
    const T = (x, y, txt, cor = '#ffd23f', sz = 22) => `<text x="${x}" y="${y}" fill="${cor}" font-family="Nunito" font-size="${sz}" font-weight="800">${txt}</text>`;
    const pupilas = (dx = 0, dy = 0) => `<circle cx="128" cy="86" r="15" fill="#fff"/><circle cx="178" cy="86" r="15" fill="#fff"/><circle cx="${131 + dx}" cy="${88 + dy}" r="7" fill="#1c1f26"/><circle cx="${181 + dx}" cy="${88 + dy}" r="7" fill="#1c1f26"/><circle cx="${133 + dx}" cy="${85 + dy}" r="2.4" fill="#fff"/><circle cx="${183 + dx}" cy="${85 + dy}" r="2.4" fill="#fff"/>`;
    let rosto, extra, bracos = '';
    if (golpe) {
      rosto = `<path d="M118 76 l20 20 M138 76 l-20 20 M168 76 l20 20 M188 76 l-20 20" stroke="${k}" stroke-width="7" stroke-linecap="round"/><ellipse cx="154" cy="122" rx="14" ry="12" fill="${bocaF}"/><path d="M146 116 h16" stroke="#fff" stroke-width="4"/><ellipse cx="104" cy="104" rx="12" ry="7" fill="#ff6b8a" opacity=".8"/>`;
      extra = T(214, 58, '!!', '#ffd23f', 26);
    } else if (dano < .25) {
      rosto = pupilas() + `<path d="M112 64 Q128 54 142 62 M164 62 Q178 54 194 64" stroke="${k}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M124 110 Q154 146 186 110 Z" fill="${bocaF}"/><path d="M130 112 h50 l-4 9 h-42 z" fill="#fff"/><path d="M146 112 v9 M160 112 v9" stroke="${bocaF}" stroke-width="2"/>`;
      bracos = `<path d="M74 120 Q40 112 44 80 Q46 66 58 70" stroke="${c.braco}" stroke-width="18" fill="none" stroke-linecap="round"/><circle cx="58" cy="66" r="11" fill="${c.braco}"/>
        <path d="M228 120 Q262 112 258 80 Q256 66 244 70" stroke="${c.braco}" stroke-width="18" fill="none" stroke-linecap="round"/><circle cx="244" cy="66" r="11" fill="${c.braco}"/>`;
      extra = T(204, 40, 'HA HA!');
    } else if (dano < .5) {
      rosto = pupilas(0, 1) + `<path d="M114 64 L142 74 M164 74 L192 64" stroke="${k}" stroke-width="7" stroke-linecap="round"/><path d="M136 120 h36" stroke="${k}" stroke-width="6" stroke-linecap="round"/>`;
      extra = T(214, 50, 'Hmpf!', '#fff', 20);
    } else if (dano < .75) {
      rosto = pupilas(-2, 3) + `<path d="M114 70 L140 62 M166 62 L192 70" stroke="${k}" stroke-width="6" stroke-linecap="round"/><path d="M134 126 Q154 112 174 126" stroke="${k}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <path d="M206 70 q8 12 0 18 q-8 -6 0 -18z" fill="#6cc3ff"/>`;
      extra = T(214, 50, 'Ai...', '#fff', 20);
    } else {
      rosto = `<circle cx="128" cy="86" r="15" fill="#fff"/><circle cx="178" cy="86" r="15" fill="#fff"/><path d="M128 86 m-8 0 a8 8 0 1 1 8 8 a4 4 0 1 1 -4 -4 M178 86 m-8 0 a8 8 0 1 1 8 8 a4 4 0 1 1 -4 -4" stroke="#1c1f26" stroke-width="3" fill="none"/>
        <path d="M132 124 q8 -8 14 0 t14 0 t14 0" stroke="${k}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      extra = T(206, 50, '@_@');
    }
    const cp = c.corpo(dano);
    const marcas = c.mordida
      ? mordidas.slice(0, n).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="var(--mord,#1c1f26)"/>`).join('')
      : lugares.slice(0, n).map(l => curativo(...l)).join('');
    return `<svg class="m" viewBox="0 0 300 170" role="img" aria-label="${c.nome}">
      <ellipse cx="150" cy="160" rx="90" ry="8" fill="#000" opacity=".35"/>
      ${bracos}${cp.fundo}
      <ellipse cx="118" cy="68" rx="30" ry="16" fill="#fff" opacity=".16" transform="rotate(-20 118 68)"/>
      <path d="M78 150 Q150 166 222 150 L222 156 Q150 172 78 156Z" fill="#000" opacity=".12"/>
      ${c.mordida ? marcas : ''}${rosto}${cp.frente}${c.mordida ? '' : marcas}${extra}
    </svg>`;
  }

