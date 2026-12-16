// Os chefões do Bora Treinar: desenho (SVG), poderes e provocações.
// Este arquivo é usado pelo app (navegador) e pelo lembrete diário (GitHub Actions).
  // ---------- OS CHEFÕES: um por semana ----------
  // Cada um tem corpo próprio, cor, poder, frase de derrota e provocações.
  // O rosto (4 humores + golpe) é o mesmo sistema para todos.
export const GRAN = [[104,64],[92,92],[100,118],[118,46],[142,38],[164,40],[188,50],[206,70],[212,96],[204,118],[96,76]];
  const GCOR = ['#ff5c8a','#ffd23f','#4cc9f0','#7bd88f','#fff'];
export const CHEFOES = [
    { id:'preguica', nome:'Preguiçossauro', com:'o Preguiçossauro', gen:'o', hist:'Mora no sofá de todo mundo. Cresce cada vez que alguém diz "amanhã eu começo". É o mais antigo dos chefões.', curto:'Preguiça', braco:'#7b5cff',
      poder:'Poder: treinar em dias seguidos dá +20% de dano (ele odeia constância)',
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

    { id:'desculpinha', nome:'Dona Desculpinha', com:'a Dona Desculpinha', gen:'a', hist:'Carrega uma bolsa com 38 desculpas prontas: frio, calor, cansaço, chuva, falta de roupa. Muito educada, nunca desiste.', curto:'Desculpinha', braco:'#ff8fb1',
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

    { id:'ex', nome:'O Ex', com:'o Ex', gen:'o', hist:'Some quando você está bem e aparece quando você para. Manda "oi, sumida" no pior momento possível.', curto:'O Ex', braco:'#8a94a6',
      poder:'Poder: o 1º treino depois de 3 ou mais dias parado dá dano em DOBRO',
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

    { id:'brigadeirao', nome:'Brigadeirão', com:'o Brigadeirão', gen:'o', hist:'O rei da hora do lanche. Não é inimigo da comida: só quer que você troque o treino por ele todo dia às 16h.', curto:'Brigadeirão', braco:'#5a341f', tinta:'#ffe8d1', boca:'#2a160c', mordida:true,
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

    { id:'jasei', nome:'Seu Jásei', com:'o Seu Jásei', gen:'o', hist:'Sabe tudo sobre exercício e nunca fez nenhum. Detesta novidade: qualquer atividade diferente o pega desprevenido.', curto:'Jásei', braco:'#4fb488',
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
,
    { id:'soneca', nome:'Seu Soneca', com:'o Seu Soneca', gen:'o', curto:'Soneca', braco:'#e5533d',
      hist:'Um despertador que só sabe dizer "mais 5 minutinhos". Já fez muita gente perder a hora do treino da manhã.',
      poder:'Poder: treinos antes das 9h da manhã dão +30% de dano',
      derrota:'Tá bom, tá bom... já acordei.',
      corpo: () => ({
        fundo:`<path d="M96 150 l-14 14 M204 150 l14 14" stroke="#7a2a1e" stroke-width="9" stroke-linecap="round"/>
          <circle cx="98" cy="40" r="22" fill="#ffd23f"/><circle cx="202" cy="40" r="22" fill="#ffd23f"/><path d="M118 30 Q150 6 182 30" stroke="#b8860b" stroke-width="7" fill="none" stroke-linecap="round"/>
          <circle cx="150" cy="98" r="66" fill="#e5533d"/><circle cx="150" cy="100" r="54" fill="#ffe9e3"/>
          ${[0,1,2,3,4,5,6,7,8,9,10,11].map(i => { const a = i * Math.PI / 6, r1 = 48, r2 = i % 3 ? 44 : 40; return `<path d="M${150 + Math.sin(a) * r1} ${100 - Math.cos(a) * r1} L${150 + Math.sin(a) * r2} ${100 - Math.cos(a) * r2}" stroke="#e5533d" stroke-width="3"/>`; }).join('')}
          <path d="M150 100 L150 58 M150 100 L176 112" stroke="#e5533d" stroke-width="3" stroke-linecap="round" opacity=".55"/>`, frente:'' }),
      prov: {
        forte:[['Mais 5 minutinhos... 😴','Pra que treinar hoje, {nome}? A cama tá tão quentinha.'],['Desliguei seu alarme ⏰','De nada, {nome}. Treino de manhã é coisa de gente maluca.']],
        meio:[['{outro} acordou cedo e me bateu!','Isso é uma afronta. E você, {nome}, ainda vai me deixar com {vida} de vida?'],['Soneca ativada','Toda vez que você aperta soneca eu fico mais forte. Ou ficava...']],
        fraco:[['Meus ponteiros tão tortos 😵','Faltam {dias} dias e eu tô todo atrasado. Dorme mais um pouco, vai.'],['Trimmm... socorro','Se você treinar hoje eu paro de tocar. Prometo.']],
        sim:[['Você nem apertou soneca!','Treinou hoje, {nome}? Amanhã eu toco mais baixinho pra você não ouvir.']] } },

    { id:'toro', nome:'Toró', com:'o Toró', gen:'o', curto:'Toró', braco:'#7d8fa3',
      hist:'Uma nuvem carregada que adora cancelar caminhada. Mal sabe ele que dá para treinar dentro de casa.',
      poder:'Poder: treino em casa (funcional, dança, alongamento ou treino rápido) dá +25% de dano',
      derrota:'Abriu o sol. Que decepção.',
      corpo: () => ({
        fundo:`${[[104,166],[132,172],[168,170],[196,164]].map(([x, y]) => `<path d="M${x} ${y - 14} q6 9 0 14 q-6 -5 0 -14z" fill="#6cc3ff"/>`).join('')}
          <path d="M80 148 Q46 146 52 112 Q56 84 86 86 Q90 44 132 42 Q156 20 186 40 Q228 38 230 80 Q258 88 252 118 Q248 148 218 148 Z" fill="#8fa3b8"/>
          <path d="M92 140 Q72 128 82 108 Q100 92 122 100 Q140 78 172 90 Q206 86 212 112 Q232 120 222 140 Z" fill="#a9bbcd"/>
          <path d="M226 40 l-12 22 h12 l-10 20" stroke="#ffd23f" stroke-width="5" fill="none" stroke-linejoin="round"/>`, frente:'' }),
      prov: {
        forte:[['Vai chover, nem sai de casa ☔','Hoje não dá, {nome}. Olha esse tempo. Sofá e cobertor.'],['Previsão: 100% de preguiça','Eu sou a desculpa perfeita. Aproveita.']],
        meio:[['{outro} treinou na sala!','Ninguém me avisou que dava pra treinar em casa. Que trapaça.'],['Ainda tenho {vida} de chuva','Pode ficar aí, {nome}. A calçada tá molhada.']],
        fraco:[['Tô virando garoa 🌦️','Faltam {dias} dias e eu tô quase sumindo. Não treina, vai.'],['Cadê meus trovões?','Se você treinar em casa hoje, eu viro um dia de sol. Que horror.']],
        sim:[['Treinou com chuva e tudo?','Que absurdo, {nome}. Amanhã eu venho com granizo.']] } },

    { id:'fofoca', nome:'Tia Fofoca', com:'a Tia Fofoca', gen:'a', curto:'Fofoca', braco:'#b06ce0',
      hist:'Sabe quem treinou, quem não treinou e quem disse que ia. Só tem medo de uma coisa: o grupo inteiro unido.',
      poder:'Poder: o COMBO (2 ou mais pessoas no mesmo dia) vale +40% em vez de +20%',
      derrota:'Ninguém vai acreditar quando eu contar isso...',
      corpo: () => ({
        fundo:`<ellipse cx="150" cy="108" rx="74" ry="56" fill="#c084fc"/><ellipse cx="150" cy="128" rx="50" ry="26" fill="#d8b4fe"/>
          <path d="M82 92 Q86 48 150 46 Q214 48 218 92 Q196 66 150 66 Q104 66 82 92Z" fill="#7c3aed"/>
          ${[[100,52],[128,40],[158,38],[188,46],[210,64]].map(([x, y], i) => `<rect x="${x - 9}" y="${y - 6}" width="18" height="12" rx="6" fill="${['#ff5c8a','#4cc9f0','#ffd23f'][i % 3]}"/>`).join('')}
          <g transform="translate(244 54)"><path d="M-30 -18 h56 a8 8 0 0 1 8 8 v22 a8 8 0 0 1 -8 8 h-30 l-12 10 l2 -10 h-16 a8 8 0 0 1 -8 -8 v-22 a8 8 0 0 1 8 -8z" fill="#fff"/><text x="-22" y="6" font-family="Nunito" font-weight="800" font-size="14" fill="#7c3aed">psiu!</text></g>`, frente:'' }),
      prov: {
        forte:[['Psiu, sabia que ninguém treinou? 👀','Relaxa, {nome}. Se ninguém vai, você também não precisa.'],['Contei pra todo mundo','Que você ia treinar hoje. Vamos ver se é verdade...']],
        meio:[['Olha só o que eu soube...','{outro} já treinou. E você, {nome}? Vou ter que comentar no grupo.'],['Ainda tenho {vida} de vida','E muita fofoca pra contar. Fica aí que eu te conto.']],
        fraco:[['Me contaram que vocês treinaram JUNTOS 😱','Faltam {dias} dias e eu tô sem assunto. Isso é o fim.'],['Não espalha, mas tô fraca','Se mais alguém treinar hoje junto com você, eu desmaio.']],
        sim:[['Já tô sabendo que você treinou!','Vou contar pra todo mundo, {nome}. Ai, que inveja.']] } },

    { id:'maratonao', nome:'Maratonão', com:'o Maratonão', gen:'o', curto:'Maratonão', braco:'#3d4a5c',
      hist:'Uma TV que sempre diz "só mais um episódio". Odeia treino longo, porque é o tempo de três episódios.',
      poder:'Poder: treinos de 40 minutos ou mais dão +25% de dano',
      derrota:'Fim da temporada. Sem episódio extra.',
      corpo: () => ({
        fundo:`<path d="M120 40 L96 8 M180 40 L206 8" stroke="#3d4a5c" stroke-width="5" stroke-linecap="round"/><circle cx="96" cy="8" r="6" fill="#ff5c8a"/><circle cx="206" cy="8" r="6" fill="#ff5c8a"/>
          <path d="M108 156 l-10 10 M192 156 l10 10" stroke="#2a3342" stroke-width="9" stroke-linecap="round"/>
          <rect x="66" y="38" width="168" height="122" rx="22" fill="#3d4a5c"/><rect x="80" y="50" width="140" height="98" rx="14" fill="#9ad0ff"/>
          <circle cx="222" cy="154" r="0" fill="none"/>
          <g transform="translate(244 128) rotate(18)"><rect x="-9" y="-22" width="18" height="44" rx="6" fill="#1c1f26"/><circle cx="0" cy="-12" r="3" fill="#ff4d2e"/><circle cx="0" cy="0" r="2.5" fill="#9aa4b1"/><circle cx="0" cy="9" r="2.5" fill="#9aa4b1"/></g>`, frente:'' }),
      prov: {
        forte:[['Só mais um episódio 📺','Treino? Depois desse. E do próximo. Fica aí, {nome}.'],['Temporada nova saiu!','Eu sei que você quer ver. O treino pode esperar.']],
        meio:[['{outro} treinou 50 minutos!','Isso dava três episódios. Que desperdício. E você, {nome}?'],['Ainda tenho {vida} de vida','E uma lista enorme de séries pra você.']],
        fraco:[['Minha tela tá rachando 😵','Faltam {dias} dias. Se você fizer um treino longo hoje, eu desligo.'],['Pausa... por favor, pausa','Aperta o pause em mim, {nome}, não no treino.']],
        sim:[['Você pulou o episódio!','Treinou em vez de me assistir, {nome}? Amanhã eu solto o final da temporada.']] } },

    { id:'segunda', nome:'Dona Segunda', com:'a Dona Segunda', gen:'a', curto:'Segunda', braco:'#e2e6ec',
      hist:'A folha de calendário mais temida do mundo. Fica fraca quando o grupo começa a semana com tudo.',
      poder:'Poder: treinos na segunda e na terça dão +30% de dano',
      derrota:'Pronto, virei terça. Satisfeitos?',
      corpo: () => ({
        fundo:`<rect x="70" y="36" width="160" height="124" rx="18" fill="#f4f5f8" stroke="#d6dae1" stroke-width="3"/>
          <path d="M70 54 a18 18 0 0 1 18 -18 h124 a18 18 0 0 1 18 18 v10 h-160z" fill="#ff4d2e"/>
          <text x="150" y="60" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="18" fill="#fff">SEG</text>
          <circle cx="104" cy="32" r="7" fill="none" stroke="#5d6672" stroke-width="5"/><circle cx="196" cy="32" r="7" fill="none" stroke="#5d6672" stroke-width="5"/>
          <path d="M84 146 h132" stroke="#e2e6ec" stroke-width="3"/>`, frente:'' }),
      prov: {
        forte:[['Bom dia... ou não 😑','Segunda é dia de descansar do fim de semana, {nome}. Fica quietinh{a}.'],['Eu começo a semana te cansando','Treino? Começa na semana que vem. Ou na outra.']],
        meio:[['{outro} começou a semana treinando!','Que gente animada. Eu odeio gente animada.'],['Ainda tenho {vida} de vida','A semana é longa, {nome}. Pra que pressa?']],
        fraco:[['Tô quase virando sexta 😰','Faltam {dias} dias e eu tô toda amassada. Me deixa em paz.'],['Arrancaram minha folha','Se você treinar hoje, eu viro feriado. Que vergonha.']],
        sim:[['Treinou na minha cara?','Que ousadia, {nome}. Semana que vem eu volto mais segunda ainda.']] } },

    { id:'cadeirao', nome:'Cadeirão', com:'o Cadeirão', gen:'o', curto:'Cadeirão', braco:'#3b3f4a', tinta:'#eef1f5', boca:'#111',
      hist:'A cadeira do escritório que gruda em você o dia inteiro. Só perde a força quando você levanta e anda.',
      poder:'Poder: caminhada, bike e alongamento dão +30% de dano',
      derrota:'Rodinha quebrada. Vou pro conserto.',
      corpo: () => ({
        fundo:`<path d="M150 150 v12 M150 162 l-34 6 M150 162 l34 6 M150 162 l-14 10 M150 162 l14 10" stroke="#5d6672" stroke-width="6" stroke-linecap="round"/>
          ${[[114,170],[186,170],[134,174],[166,174]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#1c1f26"/>`).join('')}
          <rect x="76" y="132" width="148" height="22" rx="11" fill="#2a2e37"/>
          <rect x="84" y="28" width="132" height="116" rx="40" fill="#3b3f4a"/><rect x="96" y="40" width="108" height="92" rx="32" fill="#4a505d"/>
          <path d="M70 120 v-26 M230 120 v-26" stroke="#2a2e37" stroke-width="10" stroke-linecap="round"/>`, frente:'' }),
      prov: {
        forte:[['Senta aqui, {nome} 🪑','Eu sou tão confortável. Por que levantar?'],['Você passou 9 horas comigo','E vai passar mais 3. Treino é coisa de quem não tem cadeira boa.']],
        meio:[['{outro} levantou e foi andar!','Me abandonaram. Ainda tenho {vida} de vida, {nome}, senta aí.'],['Minha rodinha travou','Mas eu continuo te segurando aqui. Né?']],
        fraco:[['Tô rangendo 😵','Faltam {dias} dias. Se você sair pra caminhar hoje, eu desmonto.'],['Encosto solto...','Uma caminhada sua e eu vou parar no lixo.']],
        sim:[['Você levantou de mim!','Que traição, {nome}. Amanhã eu fico mais fofinho pra você não sair.']] } },

    { id:'procrastinildo', nome:'Procrastinildo', com:'o Procrastinildo', gen:'o', curto:'Procrastinildo', braco:'#8cc865',
      hist:'Um caracol que deixa tudo para depois. Perde a força quando alguém do grupo resolve treinar logo.',
      poder:'Poder: o 1º treino do grupo no dia dá +30% de dano',
      derrota:'Ia fugir... mas deixei pra depois.',
      corpo: () => ({
        fundo:`<circle cx="214" cy="80" r="46" fill="#c98a4b"/><path d="M214 80 m0 -30 a30 30 0 1 1 -28 20 a20 20 0 1 1 22 -10 a10 10 0 1 1 -4 10" stroke="#8a5a2b" stroke-width="5" fill="none"/>
          <path d="M120 40 L110 12 M168 40 L178 12" stroke="#6aa84f" stroke-width="5" stroke-linecap="round"/><circle cx="110" cy="12" r="6" fill="#6aa84f"/><circle cx="178" cy="12" r="6" fill="#6aa84f"/>
          <path d="M70 156 Q60 110 92 76 Q120 44 160 50 Q206 60 210 110 Q214 140 250 152 Q260 158 248 162 Z" fill="#a3d977"/>
          <path d="M92 150 Q90 112 118 92 Q150 76 180 96" stroke="#c4ea9f" stroke-width="10" fill="none" stroke-linecap="round" opacity=".6"/>`, frente:'' }),
      prov: {
        forte:[['Depois você treina 🐌','Agora não, {nome}. Mais tarde. Ou amanhã. Ou mês que vem.'],['Tô com uma lista ótima','"Treinar" tá lá embaixo, depois de "ver o celular".']],
        meio:[['{outro} treinou logo cedo!','Quem faz as coisas na hora? Que gente esquisita.'],['Ainda tenho {vida} de vida','E todo o tempo do mundo. Depois a gente vê isso.']],
        fraco:[['Minha casca rachou 😰','Faltam {dias} dias. Se você treinar AGORA, eu não tenho tempo de fugir.'],['Eu ia me defender...','Mas deixei pra depois. Erro meu.']],
        sim:[['Já treinou? Assim, de primeira?','Que pressa, {nome}. Amanhã eu chego antes de você... devagarinho.']] } },

    { id:'domingao', nome:'Domingão', com:'o Domingão', gen:'o', curto:'Domingão', braco:'#f59e0b',
      hist:'Uma almofada de óculos escuros que transforma todo fim de semana em sofá. Detesta quem se mexe no sábado.',
      poder:'Poder: treinos no sábado e no domingo dão +40% de dano',
      derrota:'Acabou o fim de semana mais cedo.',
      corpo: () => ({
        fundo:`<path d="M72 52 Q150 30 228 52 Q246 100 228 150 Q150 170 72 150 Q54 100 72 52Z" fill="#fbbf24"/>
          <path d="M86 64 Q150 48 214 64 Q228 100 214 138 Q150 152 86 138 Q72 100 86 64Z" fill="#fcd34d"/>
          ${[[68,52],[232,52],[68,150],[232,150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#ea580c"/>`).join('')}
          <path d="M104 44 h40 q4 0 4 4 v4 q-2 10 -22 10 q-20 0 -22 -10z M156 44 h40 q4 0 4 4 v4 q-2 10 -22 10 q-20 0 -22 -10z M144 48 h12" fill="#1c1f26" stroke="#1c1f26" stroke-width="3"/>`, frente:'' }),
      prov: {
        forte:[['Fim de semana é sagrado 😎','Sábado é pra descansar, {nome}. Deita aqui comigo.'],['Churrasco, sofá e soneca','Esse é o plano perfeito. Treino não tá na lista.']],
        meio:[['{outro} treinou no sábado!','Isso devia ser proibido. Ainda tenho {vida} de vida, viu?'],['Segunda você treina','Hoje é dia de almofada, {nome}.']],
        fraco:[['Tô murchando 😵','Faltam {dias} dias. Se você treinar no fim de semana, eu viro travesseiro velho.'],['Meus óculos caíram','Agora eu vejo que vocês não param. Que medo.']],
        sim:[['Treinou no meu dia de folga?','Que desrespeito com o descanso, {nome}. Volto mais fofo.']] } },

    { id:'edredom', nome:'Edredonzão', com:'o Edredonzão', gen:'o', curto:'Edredom', braco:'#6b8cff',
      hist:'O edredom mais quentinho do inverno. Acha que só treino puxado vale, e por isso morre de medo de quem começa leve.',
      poder:'Poder: treino leve vale como treino médio (+25% de dano)',
      derrota:'Fui pra lavanderia. Até o próximo frio.',
      corpo: () => ({
        fundo:`<path d="M64 150 Q56 70 100 54 Q120 40 150 50 Q180 40 202 54 Q246 70 236 150 Z" fill="#7aa7ff"/>
          ${[[90,70,'#a5c4ff'],[180,64,'#5a86f0'],[120,120,'#5a86f0'],[196,118,'#a5c4ff'],[76,116,'#a5c4ff']].map(([x, y, cor]) => `<rect x="${x}" y="${y}" width="30" height="24" rx="4" fill="${cor}" opacity=".7"/>`).join('')}
          <path d="M64 150 Q100 136 150 146 Q200 136 236 150 Q236 162 150 164 Q64 162 64 150Z" fill="#f4f5f8"/>
          <path d="M100 54 Q150 72 202 54" stroke="#f4f5f8" stroke-width="10" fill="none" stroke-linecap="round"/>`, frente:'' }),
      prov: {
        forte:[['Tá frio, fica embaixo de mim 🛌','Treino leve nem conta, {nome}. Então pra que sair daqui?'],['Cinco minutos de abraço','Só mais cinco. Depois mais cinco.']],
        meio:[['{outro} fez um treino leve e me machucou!','Ninguém me disse que treino leve valia tanto.'],['Ainda tenho {vida} de vida','E muito algodão. Volta pra cama, {nome}.']],
        fraco:[['Tô cheio de bolinha 😰','Faltam {dias} dias. Até uma caminhada leve sua me derruba agora.'],['Alguém me dobra, por favor','Mais um treino e eu vou pro armário.']],
        sim:[['Saiu da cama e treinou?!','Com esse frio, {nome}? Amanhã eu venho mais pesado.']] } },

    { id:'resmungao', nome:'Resmungão', com:'o Resmungão', gen:'o', curto:'Resmungão', braco:'#3f9d4a',
      hist:'Um cacto mal-humorado que espeta a vontade de todo mundo. Não suporta ver alguém desanimado treinar mesmo assim.',
      poder:'Poder: se você marcou humor baixo hoje (com sono, desanimado, dolorido ou mais ou menos) e treina mesmo assim, o dano vale em DOBRO',
      derrota:'Hunf. Até que foi legal. Não conta pra ninguém.',
      corpo: () => ({
        fundo:`<path d="M96 162 h108 l-10 -22 h-88z" fill="#c2410c"/>
          <rect x="88" y="34" width="124" height="120" rx="58" fill="#4caf50"/>
          <path d="M120 40 v108 M150 34 v120 M180 40 v108" stroke="#3f9d4a" stroke-width="4" opacity=".7"/>
          ${[[100,60],[200,60],[96,100],[204,100],[106,138],[194,138],[132,46],[168,46]].map(([x, y]) => `<path d="M${x} ${y} l${x < 150 ? -8 : 8} -3" stroke="#e7f6d5" stroke-width="2.5" stroke-linecap="round"/>`).join('')}
          <circle cx="150" cy="30" r="10" fill="#ff5c8a"/><circle cx="150" cy="30" r="4" fill="#ffd23f"/>`, frente:'' }),
      prov: {
        forte:[['Hunf. Treinar pra quê? 🌵','Tá todo mundo cansado, {nome}. Fica de mau humor comigo.'],['Hoje não, tô de mal','E você também tá. Então nada de treino.']],
        meio:[['{outro} tava desanimad{o} e treinou mesmo assim','Isso me irrita profundamente. Ainda tenho {vida} de vida.'],['Resmungar é melhor','Do que suar. Concorda, {nome}?']],
        fraco:[['Perdi meus espinhos 😤','Faltam {dias} dias. Se você treinar mesmo sem vontade, eu murcho.'],['Tá, tá, admito...','Treinar desanimad{a} é coisa de gente forte. Não espalha.']],
        sim:[['Treinou de mau humor e tudo?','Hunf. Que coragem, {nome}. Amanhã eu espeto mais.']] } }
  ];
export const PARADO = [['Senti sua falta no ringue','10 minutos de caminhada já me derrubam um pouquinho. Topa hoje, {nome}?'],['O grupo tá segurando sozinho','Ninguém precisa de treino perfeito. Qualquer movimento já me acerta.']];

  // ---------- O ROSTO E O CORPO DO CHEFÃO ----------
  // dano: 0 a 1. golpe: true no instante da pancada. n: curativos (ou mordidas).
// Armadura: cada vez que um chefão volta (nova temporada), ele vem mais protegido.
export const ARMADURA = ['', 'com capacete', 'com capacete e ombreiras', 'com armadura de ouro', 'com armadura de ouro e escudo'];
export const armaduraDe = temp => ARMADURA[Math.min(ARMADURA.length - 1, Math.max(0, temp - 1))];
function armadura(temp) {
  if (temp < 2) return { tras: '', frente: '' };
  const ouro = temp >= 4, m = ouro ? '#f2c14e' : '#b8c2cc', md = ouro ? '#c99a2e' : '#7d8794', br = ouro ? '#fff3c4' : '#eef2f6';
  let frente = `<g transform="translate(0 8)"><path d="M100 44 Q104 4 150 2 Q196 4 200 44 Q176 32 150 32 Q124 32 100 44Z" fill="${m}" stroke="${md}" stroke-width="3"/>
    <path d="M150 2 v30" stroke="${md}" stroke-width="3"/><circle cx="118" cy="30" r="2.5" fill="${md}"/><circle cx="182" cy="30" r="2.5" fill="${md}"/>
    <path d="M118 14 Q132 8 142 10" stroke="${br}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`;
  if (ouro) frente += `<path d="M136 4 l6 -12 l8 8 l8 -8 l6 12z" fill="${m}" stroke="${md}" stroke-width="2"/>`;
  frente += '</g>';
  if (temp >= 3) frente += [[74, -1], [226, 1]].map(([x, d]) => `<g transform="translate(${x} 116)"><ellipse rx="22" ry="16" fill="${m}" stroke="${md}" stroke-width="3"/><path d="M${-14 * d} -6 q${8 * d} -8 ${18 * d} -4" stroke="${br}" stroke-width="3" fill="none" opacity=".8"/><path d="M${-4 * d} -16 l${4 * d} -12 l${4 * d} 12" fill="${m}" stroke="${md}" stroke-width="2"/></g>`).join('');
  if (temp >= 5) frente += `<g transform="translate(50 138)"><path d="M-20 -24 h40 v18 q0 22 -20 30 q-20 -8 -20 -30z" fill="${m}" stroke="${md}" stroke-width="3"/><path d="M0 -14 l4 9 h9 l-7 6 l3 9 l-9 -6 l-9 6 l3 -9 l-7 -6 h9z" fill="#ff4d2e"/></g>`;
  return { tras: '', frente };
}
export function monstro(dano, golpe, n, c, temp = 1) {
    const k = c.tinta || '#1c1f26', bocaF = c.boca || '#1c1f26';
    const curativo = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-22" y="-8" width="44" height="16" rx="8" fill="#f3c99b" stroke="#c99b6b" stroke-width="2"/><rect x="-8" y="-8" width="16" height="16" fill="#e7b483"/><circle cx="-3" cy="-3" r="1.4" fill="#c99b6b"/><circle cx="3" cy="3" r="1.4" fill="#c99b6b"/><circle cx="3" cy="-3" r="1.4" fill="#c99b6b"/><circle cx="-3" cy="3" r="1.4" fill="#c99b6b"/></g>`;
    const lugares = [[176,58,-25],[100,112,20],[214,120,-10],[150,40,8],[84,140,-30],[222,92,35]];
    const mordidas = [[92,62],[212,72],[88,110],[216,108],[150,34],[112,40]];
    const T = (x, y, txt, cor = '#ffd23f', sz = 22) => `<text x="${x}" y="${y}" fill="${cor}" font-family="Nunito" font-size="${sz}" font-weight="800" stroke="#1c1a36" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${txt}</text>`;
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
      ${c.mordida ? marcas : ''}${rosto}${cp.frente}${armadura(temp).frente}${c.mordida ? '' : marcas}${extra}
    </svg>`;
  }

