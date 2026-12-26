// O caso da sonda. A sonda é ficção; os dados vêm do catálogo
// (src/content/destinations/), e os tempos de sinal são distância dividida pela
// velocidade da luz. Fora do catálogo: pinturas em cavernas há 27 mil anos
// (https://en.wikipedia.org/wiki/Cosquer_Cave).
export const LOST_PROBE_CASE = Object.freeze({
  title: 'O sinal da sonda',
  invite: 'Uma sonda desconhecida está mandando mensagens. Ela não diz onde está. Você consegue descobrir?',
  notice: 'A sonda é ficção. Os lugares, as distâncias e os tempos da luz são reais.',
  mysteries: [
    {
      answerId: 'moon',
      message: 'Pousei. Chão cinza, buraco por todo lado, nenhum som. No céu, uma bola azul com nuvens que nunca sai do lugar.',
      hints: [
        'A bola azul é a Terra. De onde ela pareceria tão grande?',
        'Afaste a vista a partir da Terra e procure quem está logo ao lado.',
      ],
      replies: {
        earth: 'A Terra é a bola azul no céu da sonda. Ela está em um lugar de onde se vê a Terra inteira.',
        mercury: 'Cinza e cheio de crateras, sim. Mas de lá a Terra é só um pontinho, não uma bola.',
      },
      fallbackReply: 'De lá, a Terra não apareceria como uma bola no céu. Procure mais perto de casa.',
      signal: 'O sinal levou 1,3 segundo para chegar.',
      reveal: 'A sonda está na Lua. De lá, a Terra nunca nasce nem se põe: a Lua gira no mesmo ritmo em que dá a volta em nós, então mostra sempre a mesma face.',
    },
    {
      answerId: 'venus',
      message: 'Vim na direção do Sol. De longe parecia calmo: um mundo quase do tamanho da Terra, todo coberto de nuvens. Embaixo delas, minhas peças de chumbo derreteram.',
      hints: [
        'Abra a camada Planetas rochosos. Só dois deles ficam mais perto do Sol do que nós.',
        'Dos dois, procure o que não mostra o chão.',
      ],
      replies: {
        sun: 'Na direção do Sol, mas a sonda parou antes. Lá ela não teria onde pousar.',
        mercury: 'É o mais perto do Sol, mas quase não tem ar, muito menos nuvens. E a sonda está em um lugar ainda mais quente.',
        earth: 'Nuvens, sim. Chumbo derretido, ainda bem que não.',
        mars: 'Marte é frio e fica para o outro lado, mais longe do Sol.',
      },
      fallbackReply: 'Longe demais. A sonda foi na direção do Sol, para dentro da órbita da Terra.',
      signal: 'O sinal levou alguns minutos: de 2 a 14, conforme a posição dos planetas.',
      reveal: 'A sonda está em Vênus. O ar denso prende o calor e faz dele o planeta mais quente do Sistema Solar, mais que Mercúrio, que está mais perto do Sol. E o ano lá é curto: dura 225 dias, menos que os 243 que Vênus leva para girar uma vez.',
    },
    {
      answerId: 'io',
      message: 'Um gigante listrado toma conta do céu. O chão tem enxofre e não para de explodir. Vejo outra lua passar, clara e gelada, mais longe do gigante do que eu.',
      hints: [
        'O gigante listrado é Júpiter. Viaje até ele e afaste a vista.',
        'Duas luas aparecem em volta dele no mapa. Fique com a mais próxima.',
      ],
      replies: {
        europa: 'Essa é a outra lua, a clara e gelada. A sonda está na vizinha, mais perto do gigante.',
        jupiter: 'Esse é o gigante no céu da sonda. Procure quem gira em volta dele.',
        saturn: 'Gigante, sim, mas a sonda teria falado dos anéis.',
        titan: 'É a lua de um gigante, mas lá uma névoa densa esconde o céu.',
        moon: 'É uma lua, mas quieta. E no céu dela está a Terra, não um gigante.',
      },
      fallbackReply: 'De lá não se vê um gigante listrado tomando conta do céu.',
      signal: 'O sinal levou entre 35 e 52 minutos.',
      reveal: 'A sonda está em Io, o lugar com mais atividade vulcânica que conhecemos. A gravidade de Júpiter e das luas vizinhas espreme Io sem parar, e o atrito esquenta tudo por dentro.',
    },
    {
      answerId: 'pluto',
      message: 'Faz muito frio. O Sol virou só uma estrela forte. Daqui vejo as órbitas dos planetas quase deitadas na mesma mesa. A minha é torta.',
      hints: [
        'Abra a camada Sistema Solar e gire a vista até ver as órbitas de lado.',
        'Uma linha não acompanha as outras. Siga essa linha até achar quem está nela.',
      ],
      replies: {
        neptune: 'Está perto! Mas a órbita de Netuno acompanha as outras. Procure a linha torta.',
        uranus: 'Urano gira deitado, mas a órbita dele acompanha as outras. Procure a linha torta.',
      },
      fallbackReply: 'Não é aí. Procure, no Sistema Solar, a órbita que não acompanha as outras.',
      signal: 'O sinal levou cerca de 5 horas e meia.',
      reveal: 'A sonda está em Plutão. A órbita dele é inclinada 17 graus, e uma volta leva 248 anos. Desde que foi descoberto, em 1930, Plutão ainda não completou nem metade de uma.',
    },
    {
      answerId: 'sagittarius-a-star',
      message: 'Não há mais planetas. As estrelas aqui correm em volta de um ponto escuro. Mandei uma luz para lá. Ela não voltou.',
      hints: [
        'Abra a camada Via Láctea. Em volta de que ponto a galáxia parece girar?',
        'Em Navegação, busque por “buraco negro”.',
      ],
      replies: {
        'galactic-center': 'Você está na região certa. Mas o que há bem no meio dela?',
        'milky-way': 'A galáxia inteira é grande demais. Mergulhe no centro.',
        'crab-nebula': 'Ali restou uma estrela morta que ainda pisca. O que a sonda viu não devolve luz.',
      },
      fallbackReply: 'Não é aí. Procure algo que engole a luz e tem estrelas correndo em volta.',
      signal: 'O sinal levou 27 mil anos para chegar.',
      reveal: 'A sonda está perto de Sagittarius A*, o buraco negro no meio da nossa galáxia. Ele tem a massa de 4 milhões de sóis, e dele nem a luz escapa.',
    },
  ],
  ending: {
    title: 'Espere um pouco.',
    paragraphs: [
      'Nada viaja mais rápido que a luz. Se a sonda está a 27 mil anos-luz, a última mensagem saiu de lá há 27 mil anos.',
      'Naquela época, na Terra, as pessoas pintavam animais em cavernas.',
      'Então quem construiu a sonda?',
    ],
  },
})
