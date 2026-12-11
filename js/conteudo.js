// Conteúdo do Bora Treinar: rotinas do treino rápido e mensagens de domingo.
// Para trocar um exercício ou uma mensagem, é só editar este arquivo.

// Cada exercício: 40 s de esforço + 20 s de descanso. 10 exercícios = 10 minutos.
// Todos sem equipamento e com opção de baixo impacto.
export const EXERCICIOS = {
  marcha: { nome: 'Marcha no lugar', dica: 'Levante bem os joelhos e balance os braços.', emoji: '🚶' },
  marchaRapida: { nome: 'Marcha rápida', dica: 'Mesma marcha, só que mais acelerada.', emoji: '🏃' },
  polichinelo: { nome: 'Polichinelo sem pulo', dica: 'Abra um pé de cada vez para o lado, levantando os braços.', emoji: '🙆' },
  socos: { nome: 'Socos no ar', dica: 'Joelhos levemente dobrados, soque para frente alternando.', emoji: '🥊' },
  joelhoPeito: { nome: 'Joelho ao peito', dica: 'Em pé, puxe um joelho de cada vez em direção ao peito.', emoji: '🦵' },
  passoLateral: { nome: 'Passo lateral', dica: 'Dê dois passos para um lado e dois para o outro.', emoji: '↔️' },
  sentaLevanta: { nome: 'Senta e levanta da cadeira', dica: 'Encoste o bumbum na cadeira e levante sem usar as mãos (se precisar, use).', emoji: '🪑' },
  panturrilha: { nome: 'Ponta dos pés', dica: 'Suba na ponta dos pés e desça devagar. Pode se apoiar na parede.', emoji: '🦶' },
  afundo: { nome: 'Afundo com apoio', dica: 'Um pé à frente, desça o joelho de trás devagar. Segure numa cadeira.', emoji: '🧎' },
  ponte: { nome: 'Ponte de glúteo', dica: 'Deitada(o), pés no chão, suba o quadril e desça devagar.', emoji: '🌉' },
  agachamento: { nome: 'Agachamento', dica: 'Como quem vai sentar, peito aberto, desça só até onde for confortável.', emoji: '🏋️' },
  flexaoParede: { nome: 'Flexão na parede', dica: 'Mãos na parede, dobre os cotovelos e empurre de volta.', emoji: '🧱' },
  pranchaJoelho: { nome: 'Prancha com joelhos', dica: 'Antebraços e joelhos no chão, barriga firme. Respire!', emoji: '🛶' },
  superman: { nome: 'Super-herói deitado', dica: 'De barriga para baixo, levante braço e perna opostos.', emoji: '🦸' },
  abdominal: { nome: 'Abdominal curto', dica: 'Deitada(o), joelhos dobrados, tire só os ombros do chão.', emoji: '💥' },
  bicicleta: { nome: 'Bicicleta no ar', dica: 'Deitada(o), pedale no ar sem pressa.', emoji: '🚲' },
  rotacao: { nome: 'Rotação de tronco', dica: 'Em pé, gire o tronco de um lado para o outro, braços soltos.', emoji: '🌀' },
  bracos: { nome: 'Círculos com os braços', dica: 'Braços abertos, faça círculos pequenos e depois grandes.', emoji: '🔄' },
  alongaPerna: { nome: 'Alongar a perna de trás', dica: 'Apoiada(o) na parede, uma perna atrás esticada. Troque na metade.', emoji: '🧘' },
  alongaCosta: { nome: 'Gato e vaca', dica: 'De quatro apoios, arredonde e depois afunde as costas devagar.', emoji: '🐈' },
  respira: { nome: 'Respiração profunda', dica: 'Inspire em 4 tempos, solte em 6. Ombros relaxados.', emoji: '🌬️' },
  esquiva: { nome: 'Esquiva do chefão', dica: 'Joelhos dobrados, abaixe e desvie para os lados como no boxe.', emoji: '🙇' },
  joelhada: { nome: 'Joelhada no chefão', dica: 'Puxe os braços para baixo enquanto sobe o joelho. Alterne.', emoji: '💢' },
  uppercut: { nome: 'Gancho de baixo pra cima', dica: 'Soco de baixo para cima, girando o quadril. Alterne.', emoji: '👊' }
};

export const ROTINAS = [
  { id: 'acorda', nome: 'Acorda, corpo!', tipo: 'cardio leve', int: 'media',
    passos: ['marcha', 'polichinelo', 'socos', 'joelhoPeito', 'passoLateral', 'marchaRapida', 'polichinelo', 'socos', 'joelhoPeito', 'marcha'] },
  { id: 'pernas', nome: 'Pernas de aço', tipo: 'força para pernas', int: 'media',
    passos: ['marcha', 'sentaLevanta', 'panturrilha', 'afundo', 'ponte', 'agachamento', 'panturrilha', 'sentaLevanta', 'ponte', 'marcha'] },
  { id: 'barriga', nome: 'Barriga e postura', tipo: 'abdômen e costas', int: 'media',
    passos: ['marcha', 'flexaoParede', 'pranchaJoelho', 'superman', 'abdominal', 'ponte', 'bicicleta', 'flexaoParede', 'superman', 'respira'] },
  { id: 'soltinha', nome: 'Soltinha', tipo: 'alongamento e mobilidade', int: 'leve',
    passos: ['marcha', 'bracos', 'rotacao', 'alongaPerna', 'alongaCosta', 'ponte', 'rotacao', 'alongaPerna', 'bracos', 'respira'] },
  { id: 'boxe', nome: 'Boxe contra o chefão', tipo: 'cardio puxado', int: 'puxada',
    passos: ['marchaRapida', 'socos', 'esquiva', 'uppercut', 'joelhada', 'socos', 'esquiva', 'uppercut', 'joelhada', 'marcha'] }
];
export const TRABALHO = 40, DESCANSO = 20;

// Rodízio: cada dia uma rotina diferente (e cada pessoa começa num ponto diferente do rodízio).
export function rotinaDoDia(dia, uid = '') {
  const n = Math.floor(new Date(dia + 'T12:00:00Z').getTime() / 86400000) + [...uid].reduce((s, c) => s + c.charCodeAt(0), 0);
  return ROTINAS[n % ROTINAS.length];
}

// Mensagens de domingo: motivação, autoestima, saúde, descanso e comida sem culpa.
// Nunca falam de peso, corpo "ideal" ou cardápio.
export const DOMINGO = [
  'Cada treino desta semana foi um "sim" que você disse para você mesma(o). Isso não some. Isso vira força.',
  'Você não precisa ser perfeita(o). Precisa só voltar. E voltar é exatamente o que gente forte faz.',
  'Seu corpo não é um projeto para consertar. É a casa onde você mora. Cuidar dele é um carinho, não um castigo.',
  'Descansar também é treino. Dorme bem hoje: é no sono que o corpo se recupera e fica mais forte.',
  'Beba água, coma com calma, sem culpa. Comida não é inimiga, é combustível para a próxima pancada no chefão.',
  'Ninguém vê a disputa que acontece dentro da gente para levantar do sofá. Você venceu essa disputa. Orgulhe-se.',
  'Dez minutos contam. Uma caminhada conta. Subir a escada conta. Tudo o que tira você da inércia conta.',
  'Compare você com você de um mês atrás. É a única comparação que vale.',
  'Disposição não aparece antes do treino. Ela aparece depois. Comece, que ela vem.',
  'Você está treinando junto com quem você ama. Isso é mais forte que qualquer força de vontade sozinha.',
  'Seu coração, seu humor e seu sono agradecem cada minuto de movimento, mesmo quando a balança não mexe.',
  'Semana nova, chefão novo, chance nova. O que passou, passou. Segunda é página em branco.'
];
export const mensagemDomingo = semana => DOMINGO[Math.floor(new Date(semana + 'T12:00:00Z').getTime() / (7 * 86400000)) % DOMINGO.length];

// Objetivo de cada pessoa: muda as setas do gráfico e as dicas do Perfil (o jogo é igual para todos).
export const OBJETIVOS = {
  perder: { nome: 'Perder peso / gordura', curto: 'Perder peso', bom: 'desce',
    dicas: ['Constância vale mais que intensidade: 3 a 4 treinos na semana, todo mês.', 'Caminhada e as rotinas "Acorda, corpo!" e "Boxe contra o chefão" ajudam muito.', 'Água ao longo do dia e prato com verdura, proteína e comida de verdade. Sem culpa e sem dieta maluca.', 'Durma bem: sono ruim aumenta a fome no dia seguinte.', 'A balança oscila 1 a 2 kg por água. Olhe a tendência e a calça, não o número do dia.'] },
  massa: { nome: 'Ganhar massa e perder gordura', curto: 'Ganhar massa', bom: 'sobe',
    dicas: ['Priorize treino de força: musculação e as rotinas "Pernas de aço" e "Barriga e postura".', 'Aumente a carga ou as repetições aos poucos, semana após semana.', 'Proteína em todas as refeições e comida suficiente: sem comer o bastante, o músculo não cresce.', 'O músculo cresce no descanso: durma bem e respeite os dias de recuperação.', 'O peso pode subir e isso ser ótimo. A calça e a bioimpedância contam melhor essa história.'] },
  saude: { nome: 'Manter o peso e ter saúde e disposição', curto: 'Saúde e disposição', bom: 'estavel',
    dicas: ['Mexa-se quase todo dia: até 10 minutos contam.', 'Misture as rotinas: um dia cardio, outro força, outro alongamento.', 'Repare no sono, no humor e na disposição: é aí que o resultado aparece primeiro.', 'Água, comida de verdade e menos tempo sentado(a) seguido.'] }
};
