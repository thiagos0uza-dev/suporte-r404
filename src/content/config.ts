/* ============================================================================
 *  SUPORTE TÉCNICO R-404 — ARQUIVO CENTRAL DE TEXTOS
 * ----------------------------------------------------------------------------
 *  Tudo que é texto, nome, cor ou piada mora aqui.
 *  Procure por  ✏️ PERSONALIZE  para os pontos que valem a pena editar.
 * ==========================================================================*/

export type Mood =
  | 'idle'
  | 'happy'
  | 'panic'
  | 'nervous'
  | 'sad'
  | 'love'
  | 'confused'
  | 'proud'
  | 'dizzy'
  | 'focused'

export type Line = { text: string; mood?: Mood; auto?: number }

export const people = {
  /** ✏️ PERSONALIZE — nome dela. */
  herName: 'Luisa',
  /** ✏️ PERSONALIZE — seu nome (aparece só no rodapé). */
  myName: 'Thiago',
  robotName: 'R-404',
}

export const meta = {
  title: 'SUPORTE TÉCNICO R-404',
  shortTitle: 'SUPORTE R-404',
  os: 'SUPORTE-OS v4.04 (atendimento 24h)',
}

export const palette = {
  night: '#0b0918',
  deep: '#151130',
  violet: '#7c6cff',
  lavender: '#c9bfff',
  pink: '#ff6fa5',
  coral: '#ff9a7a',
  cyan: '#7ff3ff',
  gold: '#ffd27a',
  shell: '#ece9ff',
  alert: '#ff3b5c',
}

export const audioPrefs = {
  defaultVolume: 0.7,
  ambientMusic: true,
}

export const boot = {
  lines: [
    'iniciando SUPORTE-OS...',
    'carregando paciência infinita... ok',
    'carregando piadas boas... falhou',
    'carregando piadas ruins... ok (muitas)',
    'atendente R-404: pronto para atender',
  ],
  question: 'O atendimento fica melhor com som.',
  soundOn: 'LIGAR O SOM',
  soundOff: 'SEGUIR EM SILÊNCIO',
}

export const loadingPhrases = [
  'Conectando com a central...',
  'Procurando um atendente disponível... achei um (o único)...',
  'Sua ligação é importante para nós. Sério.',
  'Aquecendo o Milk Moo...',
  'Tirando o pó do botão anti-estresse...',
]

/* ----------------------------------------------------------------------------
 *  ATENDIMENTO
 * --------------------------------------------------------------------------*/
const greeting = () => {
  const h = new Date().getHours()
  return h < 5 ? 'boa madrugada (você devia estar dormindo)' : h < 12 ? 'bom dia' : h < 18 ? 'boa tarde' : 'boa noite'
}

export type SolutionId = 'compliment' | 'joke' | 'milkmoo' | 'dance' | 'nap' | 'button'

export const support = {
  welcomeFirst: (name: string): Line[] => [
    { text: `Central de Suporte Técnico R-404, ${greeting()}!`, mood: 'happy' },
    { text: `Fila de espera: 0 pessoas. Você é a cliente número 1, ${name}. Na verdade, a única.`, mood: 'proud' },
    { text: 'Aqui a gente não conserta computador. A gente conserta dia. Vamos abrir um chamado?', mood: 'focused' },
  ],
  welcomeBack: (name: string, n: number): Line[] => [
    { text: `${name}! Voltou! A central sentiu sua falta. O café também.`, mood: 'happy' },
    { text: `Esse vai ser o chamado nº ${n}. Cliente fiel ganha atendimento VIP (é o mesmo, só que com mais entusiasmo).`, mood: 'proud' },
  ],
  ticket: {
    title: 'ABRIR CHAMADO',
    question: 'Como tá o dia hoje?',
    hint: 'escolha com sinceridade. o robô não julga (julga um pouquinho).',
  },
  moods: [
    { id: 'meh', emoji: '😐', label: 'meh. normal. sem graça.' },
    { id: 'tired', emoji: '😩', label: 'cansativo demais' },
    { id: 'sleepy', emoji: '😴', label: 'só sono' },
    { id: 'stress', emoji: '😤', label: 'estressante' },
    { id: 'good', emoji: '🙂', label: 'tá bom! só vim visitar' },
  ],
  diagnosis: {
    meh: ['Escaneando o dia...', 'Detectado: tédio de nível 7.', 'Graça do dia: 12% (abaixo do recomendado).'],
    tired: ['Medindo a bateria da cliente...', 'Bateria: 8%. Modo economia ativado.', 'Causa provável: o mundo exige demais.'],
    sleepy: ['Verificando pálpebras...', 'Peso das pálpebras: 3 toneladas cada.', 'Bocejos por minuto: preocupante.'],
    stress: ['Medindo pressão interna...', 'Paciência restante: quase nada.', 'Culpados encontrados: muitos. Culpa sua: zero.'],
    good: ['Escaneando...', 'Humor: ótimo. Estranho. Nunca vi isso aqui.', 'Problema não encontrado. Vou atender assim mesmo.'],
  } as Record<string, string[]>,
  diagnosisVerdict: 'Receita: um sorriso. Aplicando solução...',
  /** Quais soluções combinam com cada humor (sorteadas na hora). */
  solutionsFor: {
    meh: ['joke', 'dance', 'compliment', 'milkmoo'],
    tired: ['milkmoo', 'nap', 'compliment'],
    sleepy: ['nap', 'milkmoo', 'joke'],
    stress: ['button', 'compliment', 'joke'],
    good: ['dance', 'compliment', 'joke', 'button'],
  } as Record<string, SolutionId[]>,
  resolved: {
    question: 'E aí, resolveu?',
    yes: 'Resolveu ✅',
    meh: 'Mais ou menos',
    no: 'Nada a ver kkkk',
    escalate: [
      { text: 'Entendido. Encaminhando para o supervisor...', mood: 'nervous' },
      { text: 'Supervisor na linha.', mood: 'focused' },
      { text: 'Sou eu. De chapéu. Agora eu tenho autoridade.', mood: 'proud' },
    ] as Line[],
    escalate2: [
      { text: 'Encaminhando para a diretoria...', mood: 'nervous' },
      { text: 'A diretoria também sou eu. A empresa inteira sou eu, na verdade.', mood: 'sad' },
      { text: 'Mas o diretor tem a chave do estoque secreto. Solução definitiva:', mood: 'proud' },
    ] as Line[],
  },
  /** Portas: escolher é responder. */
  doors: {
    ask: 'E aí, resolveu? Escolhe uma porta.',
    askAgain: [
      'E agora? Escolhe a porta.',
      'Hmm. E agora, resolveu? Porta, por favor.',
      'Por favor diz que resolveu. Escolhe a porta. (A verde. A verde.)',
    ],
    yes: 'RESOLVEU ✅',
    /** Plaquinhas da porta vermelha, cada vez mais dramáticas. */
    no: ['NÃO RESOLVEU → Supervisor', 'AINDA NÃO → Fazenda da Dona Vaca 🐮', 'PIOROU → Arquivo Morto 📚', 'NÃO. → ⚠ Plataforma de Lançamento'],
    exitAfterSpace: 'SAÍDA → foto oficial 📸',
  },
  /** Placa que aparece ao atravessar cada porta. */
  rooms: {
    central: { name: 'CENTRAL DE SUPORTE', sub: 'de volta ao balcão' },
    supervisor: { name: 'SALA DO SUPERVISOR', sub: 'andar 2 · só chamados difíceis' },
    farm: { name: 'FAZENDA DA DONA VACA', sub: 'especialista em casos perdidos' },
    archive: { name: 'ARQUIVO MORTO', sub: 'onde ficam os manuais que ninguém lê' },
    launch: { name: 'PLATAFORMA DE LANÇAMENTO', sub: '⚠ último recurso ⚠' },
    studio: { name: 'ESTÚDIO DE FOTOS', sub: 'registro oficial do atendimento' },
  } as Record<string, { name: string; sub: string }>,
  /** Escalada: nível 2 — ligação para a Dona Vaca. */
  cow: {
    lines: [
      { text: 'Essa é a Dona Vaca. Especialista em casos perdidos. Ela estava no telefone com outro cliente.', mood: 'nervous' },
      { text: 'Dona Vaca, com licença. Código vermelho: a Luisa disse que não resolveu.', mood: 'focused' },
    ] as Line[],
    moo: 'MUUUUUU.',
    moo2: 'MU. MU MU. MUUU.',
    translate: [{ text: '(tradução simultânea)', mood: 'focused' }] as Line[],
    verdict: [{ text: 'Ela disse que o único tratamento é Milk Moo em dose dupla. Ela é muito técnica.', mood: 'proud' }] as Line[],
    alreadyHad: [{ text: 'Ela disse que você já tomou o Milk Moo e que agora é com Deus. Ela é muito direta.', mood: 'sad' }] as Line[],
  },
  /** Escalada: nível 3 — o manual gigante. */
  manual: {
    lines: [{ text: 'Arquivo Morto. Aqui fica o manual oficial do dia. 4.040 páginas. Ninguém nunca leu.', mood: 'nervous' }] as Line[],
    title: 'MANUAL DO DIA · ed. 404',
    pages: [
      'Cap. 1 — Reiniciar o dia. (Não funciona. Já tentaram.)',
      'Cap. 7 — Colocar o dia no arroz por 24h.',
      'Cap. 12 — Soprar o dia igual cartucho de videogame.',
      'Cap. 33 — Desligar o dia da tomada, contar até 10, ligar de novo.',
      'Página 404: "Como consertar o dia da Luisa" — página não encontrada.',
    ],
    close: 'fechar o manual',
    after: [
      { text: 'A página que importava não existe. Clássico.', mood: 'sad' },
      { text: 'Vou tentar o capítulo 12. Segura aí.', mood: 'focused' },
    ] as Line[],
    blow: [{ text: 'Soprei o dia. Ele tá com cheiro de Milk Moo agora. Não sei se melhorou.', mood: 'confused' }] as Line[],
  },
  /** Escalada final — viagem ao espaço. */
  space: {
    lines: [
      { text: 'Muito bem. Medidas extremas.', mood: 'focused' },
      { text: 'Vou buscar um dia novo. De fábrica. Lá no espaço, onde fabricam os dias.', mood: 'proud' },
    ] as Line[],
    countdown: ['3...', '2...', '1...', 'DECOLAR!'],
    back: [{ text: 'Voltei! Trouxe um dia novinho, ainda com plástico. Só tirar e usar.', mood: 'happy' }] as Line[],
    card: {
      kicker: 'ENTREGA ESPECIAL',
      title: 'Dia Novo de Fábrica',
      lines: ['✓ zero problemas de fábrica', '✓ vem com Milk Moo incluso', '✓ garantia: até amanhã', '✗ não cobre segunda-feira'],
      cta: 'aceitar o dia novo',
    },
    lastAsk: 'E AGORA?',
    lastYes: 'Resolveu ✅ (finalmente)',
    lastNo: 'kkkk não',
    giveUp: [
      { text: 'Ok. Eu desisto.', mood: 'sad' },
      { text: 'Mentira, eu nunca desisto. Amanhã a central abre de novo e eu tento outra coisa.', mood: 'proud' },
    ] as Line[],
  },
  /** Polaroid de registro do atendimento. */
  polaroid: {
    intro: [{ text: 'Antes de fechar: foto oficial do atendimento! Protocolo da empresa. (Eu que inventei o protocolo.)', mood: 'happy' }] as Line[],
    ask: 'Escolhe o adesivo da foto:',
    stickers: [
      { id: '🐮', label: '🐮 vaca do Milk Moo' },
      { id: '⭐', label: '⭐ estrelinha' },
      { id: '😎', label: '😎 óculos escuros' },
      { id: '🌈', label: '🌈 arco-íris' },
    ],
    countdown: ['Sorria! (eu, no caso)', '3...', '2...', '1...'],
    title: 'FOTO OFICIAL DO ATENDIMENTO',
    download: 'baixar a foto',
    cont: 'continuar',
    caption: (num: string, date: string) => `chamado #${num} · ${date}`,
    caption2: 'atendente: R-404 · cliente: Luisa',
  },
  rating: {
    title: 'Avalie o atendimento',
    reactions: {
      1: 'Uma estrela. Anotado. Vou chorar um pouquinho no almoxarifado.',
      2: 'Duas estrelas. Justo. O café daqui também é duas estrelas.',
      3: 'Três estrelas! Já vou pendurar na parede.',
      4: 'Quatro estrelas! Vou contar pro meu supervisor. Que sou eu.',
      5: 'CINCO ESTRELAS?! Funcionário do mês. De novo. Sou o único, mas conta.',
    } as Record<number, string>,
  },
  closing: {
    title: 'CHAMADO ENCERRADO',
    status: 'RESOLVIDO',
    line: 'A central fica aberta 24h. Dia chato? Abre outro chamado.',
    again: 'abrir novo chamado',
    /** ✏️ PERSONALIZE — rodapé discreto. */
    footer: (me: string) => `central mantida por ${me} · sem fins lucrativos · com fins de sorriso`,
  },
}

/* ----------------------------------------------------------------------------
 *  SOLUÇÕES
 * --------------------------------------------------------------------------*/
export const solutions = {
  compliment: {
    intro: [{ text: 'Solução técnica: Gerador de Elogios 3000. Calibrado, testado e levemente exagerado.', mood: 'focused' }] as Line[],
    title: 'GERADOR DE ELOGIOS 3000',
    /** O gerador sorteia um começo + um meio + um fim. */
    a: ['Relatório oficial:', 'Os dados confirmam:', 'Segundo a ciência:', 'Fontes confiáveis dizem:', 'Fato verificado:'],
    b: [
      'você é uma das pessoas mais legais',
      'a sua risada é a melhor',
      'você deixa qualquer conversa melhor',
      'você é engraçada sem nem tentar',
      'você tem o melhor gosto pra Milk Moo',
      'você aguenta dia difícil melhor do que acha',
    ],
    c: ['que o sistema já registrou.', 'da galáxia.', 'do universo conhecido.', 'num raio de 400 anos-luz.', '(e isso não é opinião, é estatística).'],
    spin: 'GIRAR',
    again: 'girar de novo',
    done: 'pronto, gostei',
    after: [{ text: 'O gerador não erra. Ele foi programado por mim, então talvez erre. Mas não dessa vez.', mood: 'proud' }] as Line[],
  },
  joke: {
    intro: [{ text: 'Solução técnica: humor. Atenção: as piadas a seguir foram classificadas como "crime".', mood: 'nervous' }] as Line[],
    /** ✏️ PERSONALIZE — piadas ruins (pergunta → resposta). */
    list: [
      ['Por que o robô foi ao médico?', 'Porque ele tava com um vírus. Mas era de computador. Ele tá bem.'],
      ['O que o zero disse pro oito?', 'Que cinto bonito.'],
      ['Por que a vaca foi pro espaço?', 'Pra visitar a Via Láctea. Ela também gosta de Milk Moo.'],
      ['Qual o contrário de volátil?', 'Vem cá, sobrinho.'],
      ['Por que o livro de matemática tava triste?', 'Porque tinha muitos problemas. Igual o meu código.'],
      ['O que o pagodeiro foi fazer na igreja?', 'Cantar pá God.'],
    ] as [string, string][],
    laugh: 'kkkkkk',
    cringe: 'que horror 😑',
    afterLaugh: [{ text: 'ELA RIU! Registrando no histórico da empresa. Dia histórico.', mood: 'happy' }] as Line[],
    afterCringe: [{ text: 'Justo. Mas o scanner detectou uma risadinha interna. Não adianta negar.', mood: 'confused' }] as Line[],
  },
  milkmoo: {
    intro: [{ text: 'Solução técnica: o item lendário. Um momento, vou buscar na máquina.', mood: 'focused' }] as Line[],
    after: [{ text: 'Milk Moo aplicado com sucesso. Efeito colateral: vontade de outro Milk Moo.', mood: 'happy' }] as Line[],
  },
  dance: {
    intro: [{ text: 'Protocolo de emergência: dancinha. Não tente fazer isso em casa.', mood: 'proud' }] as Line[],
    after: [{ text: 'Desculpa. Eu não sei dançar. Mas o importante é a intenção.', mood: 'dizzy' }] as Line[],
  },
  nap: {
    intro: [
      { text: 'Solução técnica: Modo Soneca. Vou apagar as luzes da central.', mood: 'focused' },
      { text: 'Cinco minutos de silêncio total. Brincadeira. Cinco segundos. A central é pequena.', mood: 'happy' },
    ] as Line[],
    after: [{ text: 'Pronto. Descansada? Não? Normal. Recomendação do robô: dormir cedo hoje. (Ninguém nunca segue.)', mood: 'happy' }] as Line[],
  },
  button: {
    intro: [{ text: 'Solução técnica: Botão Anti-Estresse. Aperta. Sem dó. Ele aguenta. Eu acho.', mood: 'nervous' }] as Line[],
    hint: 'aperte o botão até o estresse zerar',
    meter: 'estresse',
    quips: ['isso!', 'mais forte!', 'pela fila do banco!', 'pelo despertador!', 'pela internet que caiu!', 'quase lá!', 'pelo boleto!', 'ÚLTIMA!'],
    after: [{ text: 'Estresse descarregado. O botão pediu férias, mas tá tudo bem.', mood: 'happy' }] as Line[],
  },
}

/* ----------------------------------------------------------------------------
 *  EASTER EGGS
 * --------------------------------------------------------------------------*/
export const easterEggs = {
  robotClicks: {
    5: 'Oi. Sim, eu sou clicável. Isso conta como atendimento?',
    9: 'Você já clicou em mim 9 vezes. Estou contando.',
    14: 'Catorze cliques. Vou abrir um chamado contra você.',
    20: 'Chamado aberto. Atendente responsável: eu. Conclusão: pode continuar.',
    30: 'Ok, você venceu. Pode clicar. Eu gosto da atenção. Não conta pra ninguém.',
  } as Record<number, string>,
  milkMoo: {
    3: 'Milk Moo infinito confirmado. A física pediu licença.',
    5: 'O copo encheu de novo. Sozinho. Estou com medo.',
    8: 'Estoque mundial de Milk Moo em risco. Mentira, ele é infinito.',
    12: 'Uma vaca foi contratada como consultora técnica da central.',
    16: 'O robô abriu uma franquia de Milk Moo no anel 3 da estação.',
    21: 'Relatório: o universo agora é 12% Milk Moo. E subindo.',
    27: 'A vaca pediu aumento. Concedido. Ela merece.',
    35: 'Fim da linha. O Milk Moo venceu. Rendição total e feliz.',
  } as Record<number, string>,
}
