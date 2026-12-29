// Legendas e passo a passo de cada exercício. O vídeo de mesmo nome fica em assets/demos.

export interface Demonstracao {
  /** Se a ida (início → fim) é a fase de força. A outra fase é mais lenta. */
  idaComForca: boolean;
  /** Exercício sustentado, sem ida e volta. */
  isometrico?: boolean;
  /** Legendas da ida e da volta. */
  fases: [string, string];
  passos: string[];
}

export const DEMONSTRACOES: Record<string, Demonstracao> = {
  supino_reto_barra: {
    idaComForca: false,
    fases: ['Desça a barra', 'Empurre para cima'],
    passos: [
      'Deite com os pés firmes no chão e as escápulas juntas.',
      'Desça a barra com controle até tocar de leve o peito.',
      'Empurre até quase estender os cotovelos.',
    ],
  },
  supino_reto_halter: {
    idaComForca: false,
    fases: ['Desça os halteres', 'Empurre para cima'],
    passos: [
      'Deite com um halter em cada mão, acima do peito.',
      'Desça até os halteres chegarem à altura do peito.',
      'Empurre para cima sem bater um halter no outro.',
    ],
  },
  supino_inclinado_halter: {
    idaComForca: false,
    fases: ['Desça os halteres', 'Empurre para cima'],
    passos: [
      'Ajuste o banco a cerca de 30 graus e apoie bem as costas.',
      'Desça os halteres até a parte alta do peito.',
      'Empurre para cima, na linha dos ombros.',
    ],
  },
  flexao_bracos: {
    idaComForca: false,
    fases: ['Desça o corpo', 'Empurre o chão'],
    passos: [
      'Apoie as mãos um pouco mais abertas que os ombros.',
      'Desça com o corpo reto, sem deixar o quadril cair.',
      'Empurre o chão até voltar ao início. Muito difícil? Apoie os joelhos.',
    ],
  },
  crucifixo_halter: {
    idaComForca: false,
    fases: ['Abra os braços', 'Feche em arco'],
    passos: [
      'Deite no banco com os halteres acima do peito.',
      'Abra os braços em arco, com os cotovelos levemente dobrados.',
      'Feche o arco contraindo o peito, sem dobrar mais os cotovelos.',
    ],
  },
  barra_fixa: {
    idaComForca: true,
    fases: ['Puxe o corpo', 'Desça devagar'],
    passos: [
      'Segure a barra com as mãos mais abertas que os ombros.',
      'Puxe os cotovelos para baixo até o queixo passar a barra.',
      'Desça devagar até quase estender os braços.',
    ],
  },
  puxada_frente: {
    idaComForca: true,
    fases: ['Puxe até o peito', 'Volte devagar'],
    passos: [
      'Sente e prenda as coxas sob o apoio.',
      'Puxe a barra até a parte alta do peito, levando os cotovelos para baixo.',
      'Volte devagar até estender os braços.',
    ],
  },
  remada_curvada_barra: {
    idaComForca: true,
    fases: ['Puxe a barra', 'Desça devagar'],
    passos: [
      'Incline o tronco com a coluna reta e os joelhos levemente dobrados.',
      'Puxe a barra em direção ao umbigo.',
      'Desça devagar sem arredondar as costas.',
    ],
  },
  remada_halter: {
    idaComForca: true,
    fases: ['Puxe o halter', 'Desça devagar'],
    passos: [
      'Apoie um joelho e uma mão no banco, com as costas retas.',
      'Puxe o halter em direção ao quadril.',
      'Desça até estender o braço. Faça as séries dos dois lados.',
    ],
  },
  remada_sentada_cabo: {
    idaComForca: true,
    fases: ['Puxe até o abdômen', 'Volte devagar'],
    passos: [
      'Sente com os pés apoiados e os joelhos levemente dobrados.',
      'Puxe até o abdômen, juntando as escápulas.',
      'Volte devagar sem jogar o tronco para a frente.',
    ],
  },
  desenvolvimento_halter: {
    idaComForca: true,
    fases: ['Empurre para cima', 'Desça devagar'],
    passos: [
      'Sente com as costas apoiadas e os halteres na altura dos ombros.',
      'Empurre para cima até quase estender os cotovelos.',
      'Desça devagar até a altura das orelhas.',
    ],
  },
  desenvolvimento_barra: {
    idaComForca: true,
    fases: ['Empurre para cima', 'Desça devagar'],
    passos: [
      'Em pé, segure a barra na frente dos ombros.',
      'Contraia abdômen e glúteos e empurre a barra para cima.',
      'Desça devagar até a frente dos ombros.',
    ],
  },
  elevacao_lateral: {
    idaComForca: true,
    fases: ['Suba os braços', 'Desça devagar'],
    passos: [
      'Em pé, segure os halteres ao lado do corpo.',
      'Suba os braços para os lados até a altura dos ombros.',
      'Desça devagar, sem balançar o corpo.',
    ],
  },
  rosca_direta_barra: {
    idaComForca: true,
    fases: ['Suba a barra', 'Desça devagar'],
    passos: [
      'Em pé, segure a barra com as palmas para a frente.',
      'Suba a barra dobrando só os cotovelos.',
      'Desça devagar até quase estender os braços.',
    ],
  },
  rosca_alternada_halter: {
    idaComForca: true,
    fases: ['Suba um halter', 'Desça devagar'],
    passos: [
      'Em pé, segure um halter em cada mão.',
      'Suba um braço, girando a palma para cima.',
      'Desça devagar e repita com o outro braço.',
    ],
  },
  triceps_corda: {
    idaComForca: true,
    fases: ['Estenda os braços', 'Volte devagar'],
    passos: [
      'Em pé, prenda os cotovelos ao lado do corpo.',
      'Empurre a corda para baixo e abra as pontas no final.',
      'Volte devagar sem mover os cotovelos.',
    ],
  },
  triceps_frances_halter: {
    idaComForca: true,
    fases: ['Estenda os braços', 'Desça atrás da cabeça'],
    passos: [
      'Segure um halter com as duas mãos acima da cabeça.',
      'Estenda os braços mantendo os cotovelos parados.',
      'Desça o halter devagar atrás da cabeça.',
    ],
  },
  mergulho_banco: {
    idaComForca: false,
    fases: ['Desça o quadril', 'Empurre o banco'],
    passos: [
      'Apoie as mãos na borda do banco e leve o quadril à frente.',
      'Desça dobrando os cotovelos para trás.',
      'Empurre o banco até quase estender os braços.',
    ],
  },
  agachamento_livre: {
    idaComForca: false,
    fases: ['Desça o quadril', 'Suba com força'],
    passos: [
      'Apoie a barra na parte alta das costas, com os pés na largura dos ombros.',
      'Desça levando o quadril para trás, até as coxas ficarem paralelas ao chão.',
      'Suba empurrando o chão, com os joelhos na direção dos pés.',
    ],
  },
  leg_press: {
    idaComForca: false,
    fases: ['Desça a plataforma', 'Empurre com os pés'],
    passos: [
      'Apoie bem as costas e o quadril no banco.',
      'Desça a plataforma sem tirar o quadril do apoio.',
      'Empurre com o pé inteiro, sem travar os joelhos.',
    ],
  },
  agachamento_goblet: {
    idaComForca: false,
    fases: ['Desça o quadril', 'Suba com força'],
    passos: [
      'Segure o halter na vertical, junto ao peito.',
      'Desça com o tronco firme e os cotovelos entre os joelhos.',
      'Suba empurrando o chão com o pé inteiro.',
    ],
  },
  agachamento_corporal: {
    idaComForca: false,
    fases: ['Desça o quadril', 'Suba com força'],
    passos: [
      'Fique com os pés na largura dos ombros.',
      'Desça como se fosse sentar, levando os braços à frente.',
      'Suba empurrando o chão com o pé inteiro.',
    ],
  },
  afundo_halter: {
    idaComForca: false,
    fases: ['Desça reto', 'Suba com força'],
    passos: [
      'Dê um passo longo à frente.',
      'Desça reto até o joelho de trás quase tocar o chão.',
      'Suba empurrando com o pé da frente. Faça dos dois lados.',
    ],
  },
  cadeira_extensora: {
    idaComForca: true,
    fases: ['Estenda os joelhos', 'Desça devagar'],
    passos: [
      'Sente com as costas apoiadas e o rolo acima dos pés.',
      'Estenda os joelhos até quase alinhar as pernas.',
      'Desça devagar, sem deixar o peso bater.',
    ],
  },
  levantamento_terra: {
    idaComForca: true,
    fases: ['Empurre o chão', 'Desça com controle'],
    passos: [
      'Fique com a barra perto das canelas e a coluna reta.',
      'Empurre o chão e estenda quadril e joelhos juntos.',
      'Desça levando o quadril para trás, com a barra perto do corpo.',
    ],
  },
  stiff_halter: {
    idaComForca: false,
    fases: ['Quadril para trás', 'Estenda o quadril'],
    passos: [
      'Em pé, segure os halteres na frente das coxas.',
      'Leve o quadril para trás e incline o tronco com a coluna reta.',
      'Volte contraindo glúteos e posterior de coxa.',
    ],
  },
  elevacao_pelvica: {
    idaComForca: true,
    fases: ['Suba o quadril', 'Desça devagar'],
    passos: [
      'Apoie a parte alta das costas no banco e os pés no chão.',
      'Suba o quadril até alinhar tronco e coxas.',
      'Aperte os glúteos no topo e desça devagar. Com carga, apoie o peso no quadril.',
    ],
  },
  mesa_flexora: {
    idaComForca: true,
    fases: ['Dobre os joelhos', 'Desça devagar'],
    passos: [
      'Deite de bruços com o rolo logo acima dos calcanhares.',
      'Dobre os joelhos levando os calcanhares aos glúteos.',
      'Desça devagar, com o quadril no apoio.',
    ],
  },
  panturrilha_em_pe: {
    idaComForca: true,
    fases: ['Suba na ponta', 'Desça o calcanhar'],
    passos: [
      'Apoie a ponta dos pés em um degrau. Segure em algo firme se precisar.',
      'Suba o máximo que conseguir e pare um instante.',
      'Desça devagar até sentir a panturrilha alongar.',
    ],
  },
  prancha: {
    idaComForca: true,
    isometrico: true,
    fases: ['Segure a posição', 'Segure a posição'],
    passos: [
      'Apoie os antebraços no chão, com os cotovelos abaixo dos ombros.',
      'Alinhe cabeça, quadril e pés.',
      'Contraia abdômen e glúteos e respire normalmente até o tempo acabar.',
    ],
  },
  abdominal_supra: {
    idaComForca: true,
    fases: ['Suba o tronco', 'Desça devagar'],
    passos: [
      'Deite com os joelhos dobrados e as mãos ao lado da cabeça.',
      'Suba os ombros contraindo o abdômen.',
      'Desça devagar, sem puxar o pescoço.',
    ],
  },
  elevacao_pernas: {
    idaComForca: true,
    fases: ['Suba as pernas', 'Desça devagar'],
    passos: [
      'Deite com os braços ao lado do corpo e a lombar no chão.',
      'Suba as pernas juntas até ficarem na vertical.',
      'Desça devagar e pare antes que a lombar saia do chão.',
    ],
  },
  supino_maquina: {
    idaComForca: true,
    fases: ['Empurre para a frente', 'Volte devagar'],
    passos: [
      'Ajuste o banco para as mãos ficarem na altura do meio do peito.',
      'Empurre para a frente até quase estender os cotovelos.',
      'Volte devagar, sem deixar os pesos baterem.',
    ],
  },
  voador: {
    idaComForca: true,
    fases: ['Feche os braços', 'Abra devagar'],
    passos: [
      'Sente com as costas no encosto e os pegadores na altura do peito.',
      'Feche os braços à frente, contraindo o peito.',
      'Abra devagar até sentir o peito alongar, sem forçar os ombros.',
    ],
  },
  crossover: {
    idaComForca: true,
    fases: ['Feche os braços', 'Abra devagar'],
    passos: [
      'Fique no meio das polias altas, com um pé à frente.',
      'Puxe as mãos para baixo e para a frente até quase se tocarem.',
      'Abra devagar, com os cotovelos sempre levemente dobrados.',
    ],
  },
  supino_inclinado_barra: {
    idaComForca: false,
    fases: ['Desça a barra', 'Empurre para cima'],
    passos: [
      'Ajuste o banco a cerca de 30 graus e junte as escápulas.',
      'Desça a barra até a parte alta do peito.',
      'Empurre para cima até quase estender os cotovelos.',
    ],
  },
  flexao_joelhos: {
    idaComForca: false,
    fases: ['Desça o corpo', 'Empurre o chão'],
    passos: [
      'Apoie os joelhos no chão e as mãos um pouco mais abertas que os ombros.',
      'Desça com o corpo reto dos joelhos à cabeça.',
      'Empurre o chão até quase estender os braços.',
    ],
  },
  puxada_triangulo: {
    idaComForca: true,
    fases: ['Puxe até o peito', 'Volte devagar'],
    passos: [
      'Sente, prenda as coxas e segure o triângulo com as palmas viradas uma para a outra.',
      'Puxe até a parte alta do peito, com os cotovelos perto do corpo.',
      'Volte devagar até estender os braços.',
    ],
  },
  remada_maquina: {
    idaComForca: true,
    fases: ['Puxe para trás', 'Volte devagar'],
    passos: [
      'Sente com o peito no apoio e segure os pegadores.',
      'Puxe levando os cotovelos para trás e juntando as escápulas.',
      'Volte devagar até estender os braços, sem soltar o peito do apoio.',
    ],
  },
  remada_cavalinho: {
    idaComForca: true,
    fases: ['Puxe a barra', 'Desça devagar'],
    passos: [
      'Fique com a barra entre as pernas, tronco inclinado e coluna reta.',
      'Puxe em direção ao abdômen, com os cotovelos perto do corpo.',
      'Desça devagar, sem arredondar as costas.',
    ],
  },
  remada_curvada_halter: {
    idaComForca: true,
    fases: ['Puxe os halteres', 'Desça devagar'],
    passos: [
      'Incline o tronco com a coluna reta e os joelhos levemente dobrados.',
      'Puxe os halteres em direção ao quadril.',
      'Desça devagar, sem mexer o tronco.',
    ],
  },
  pulldown_braco_reto: {
    idaComForca: true,
    fases: ['Leve até as coxas', 'Volte devagar'],
    passos: [
      'Em pé, segure a barra da polia alta com os braços quase retos.',
      'Leve a barra até as coxas, sem dobrar os cotovelos.',
      'Volte devagar até a altura dos olhos.',
    ],
  },
  remada_invertida: {
    idaComForca: true,
    fases: ['Puxe o peito', 'Desça devagar'],
    passos: [
      'Segure uma barra fixa e baixa, com o corpo reto e os calcanhares no chão.',
      'Puxe o peito em direção à barra, juntando as escápulas.',
      'Desça devagar. Para facilitar, use uma barra mais alta.',
    ],
  },
  desenvolvimento_maquina: {
    idaComForca: true,
    fases: ['Empurre para cima', 'Desça devagar'],
    passos: [
      'Sente com as costas no encosto e as mãos na altura das orelhas.',
      'Empurre para cima até quase estender os cotovelos.',
      'Desça devagar, sem deixar os pesos baterem.',
    ],
  },
  crucifixo_inverso_maquina: {
    idaComForca: true,
    fases: ['Abra os braços', 'Volte devagar'],
    passos: [
      'Sente de frente para o aparelho, com o peito no apoio.',
      'Abra os braços para trás até a linha dos ombros.',
      'Volte devagar, sem encolher os ombros.',
    ],
  },
  crucifixo_inverso_halter: {
    idaComForca: true,
    fases: ['Abra os braços', 'Desça devagar'],
    passos: [
      'Apoie o peito em um banco inclinado e deixe os halteres pendurados.',
      'Abra os braços para os lados até a linha dos ombros.',
      'Desça devagar, sem usar impulso.',
    ],
  },
  face_pull: {
    idaComForca: true,
    fases: ['Puxe até o rosto', 'Volte devagar'],
    passos: [
      'Ajuste a polia na altura do rosto e segure as pontas da corda.',
      'Puxe em direção aos olhos, com os cotovelos altos e abertos.',
      'Volte devagar até estender os braços.',
    ],
  },
  elevacao_frontal: {
    idaComForca: true,
    fases: ['Suba os braços', 'Desça devagar'],
    passos: [
      'Em pé, segure os halteres na frente das coxas.',
      'Suba os braços à frente até a altura dos ombros.',
      'Desça devagar, sem inclinar o corpo para trás.',
    ],
  },
  flexao_pike: {
    idaComForca: false,
    fases: ['Desça a cabeça', 'Empurre o chão'],
    passos: [
      'Apoie mãos e pés no chão e suba o quadril, formando um V invertido.',
      'Dobre os cotovelos e desça a cabeça à frente das mãos.',
      'Empurre o chão até estender os braços. Muito difícil? Dobre um pouco os joelhos.',
    ],
  },
  rosca_martelo: {
    idaComForca: true,
    fases: ['Suba os halteres', 'Desça devagar'],
    passos: [
      'Em pé, segure os halteres com as palmas viradas para o corpo.',
      'Suba dobrando só os cotovelos, sem girar os punhos.',
      'Desça devagar até quase estender os braços.',
    ],
  },
  rosca_cabo: {
    idaComForca: true,
    fases: ['Suba a barra', 'Desça devagar'],
    passos: [
      'Em pé, segure a barra da polia baixa com as palmas para a frente.',
      'Suba dobrando só os cotovelos.',
      'Desça devagar, sem deixar os pesos baterem.',
    ],
  },
  rosca_scott_maquina: {
    idaComForca: true,
    fases: ['Dobre os cotovelos', 'Desça devagar'],
    passos: [
      'Sente e apoie toda a parte de trás dos braços no encosto.',
      'Dobre os cotovelos levando as mãos em direção aos ombros.',
      'Desça devagar e pare antes de esticar tudo.',
    ],
  },
  rosca_concentrada_halter: {
    idaComForca: true,
    fases: ['Suba o halter', 'Desça devagar'],
    passos: [
      'Sente com as pernas abertas e apoie o cotovelo na parte de dentro da coxa.',
      'Suba o halter em direção ao ombro, sem mover o braço.',
      'Desça devagar. Faça as séries dos dois lados.',
    ],
  },
  triceps_barra_polia: {
    idaComForca: true,
    fases: ['Estenda os braços', 'Volte devagar'],
    passos: [
      'Em pé, segure a barra com as palmas para baixo e os cotovelos ao lado do corpo.',
      'Empurre a barra para baixo até estender os braços.',
      'Volte devagar, sem mover os cotovelos.',
    ],
  },
  triceps_testa: {
    idaComForca: false,
    fases: ['Desça a barra', 'Estenda os braços'],
    passos: [
      'Deite com a barra acima do peito e os braços estendidos.',
      'Dobre só os cotovelos e desça a barra até perto da testa.',
      'Estenda os braços, mantendo os cotovelos parados.',
    ],
  },
  paralelas: {
    idaComForca: false,
    fases: ['Desça o corpo', 'Empurre as barras'],
    passos: [
      'Apoie as mãos nas barras e suba com os braços estendidos.',
      'Desça dobrando os cotovelos para trás, até onde o ombro ficar confortável.',
      'Empurre as barras até quase estender os braços.',
    ],
  },
  hack_maquina: {
    idaComForca: false,
    fases: ['Desça o quadril', 'Empurre com os pés'],
    passos: [
      'Apoie costas e ombros no encosto, com os pés na largura dos ombros.',
      'Desça devagar, com os joelhos na direção dos pés.',
      'Empurre com o pé inteiro, sem travar os joelhos.',
    ],
  },
  agachamento_smith: {
    idaComForca: false,
    fases: ['Desça o quadril', 'Suba com força'],
    passos: [
      'Apoie a barra na parte alta das costas, com os pés um pouco à frente.',
      'Desça até as coxas ficarem paralelas ao chão.',
      'Suba empurrando o chão com o pé inteiro.',
    ],
  },
  agachamento_bulgaro: {
    idaComForca: false,
    fases: ['Desça reto', 'Suba com força'],
    passos: [
      'Apoie o peito do pé de trás no banco e dê um passo à frente.',
      'Desça reto até a coxa da frente ficar quase paralela ao chão.',
      'Suba empurrando com o pé da frente. Faça dos dois lados, com ou sem carga.',
    ],
  },
  subida_banco: {
    idaComForca: true,
    fases: ['Suba no banco', 'Desça devagar'],
    passos: [
      'Coloque um pé inteiro sobre um banco firme.',
      'Suba empurrando com a perna de cima até ficar em pé.',
      'Desça devagar com a mesma perna. Faça dos dois lados, com ou sem carga.',
    ],
  },
  cadeira_flexora: {
    idaComForca: true,
    fases: ['Dobre os joelhos', 'Volte devagar'],
    passos: [
      'Sente com o rolo atrás dos tornozelos e as coxas presas.',
      'Dobre os joelhos levando os calcanhares para baixo do banco.',
      'Volte devagar até quase estender as pernas.',
    ],
  },
  stiff_barra: {
    idaComForca: false,
    fases: ['Quadril para trás', 'Estenda o quadril'],
    passos: [
      'Em pé, segure a barra na frente das coxas.',
      'Leve o quadril para trás e desça a barra perto das pernas, com a coluna reta.',
      'Volte contraindo glúteos e posterior de coxa.',
    ],
  },
  flexora_deslizante: {
    idaComForca: true,
    fases: ['Puxe os calcanhares', 'Deslize devagar'],
    passos: [
      'Deite com os calcanhares sobre um pano em piso liso e suba o quadril.',
      'Puxe os calcanhares em direção ao quadril, sem deixar ele cair.',
      'Deslize de volta devagar. Muito difícil? Faça só a volta.',
    ],
  },
  elevacao_pelvica_barra: {
    idaComForca: true,
    fases: ['Suba o quadril', 'Desça devagar'],
    passos: [
      'Apoie a parte alta das costas no banco e a barra com almofada no quadril.',
      'Suba o quadril até alinhar tronco e coxas.',
      'Aperte os glúteos no topo e desça devagar.',
    ],
  },
  coice_cabo: {
    idaComForca: true,
    fases: ['Leve a perna para trás', 'Volte devagar'],
    passos: [
      'Prenda a caneleira no tornozelo e segure no aparelho.',
      'Leve a perna para trás, apertando o glúteo e sem arquear a lombar.',
      'Volte devagar. Faça dos dois lados.',
    ],
  },
  coice_solo: {
    idaComForca: true,
    fases: ['Empurre o teto', 'Desça devagar'],
    passos: [
      'Fique em quatro apoios, com as mãos abaixo dos ombros.',
      'Suba uma perna com o joelho dobrado, empurrando a sola do pé para o teto.',
      'Desça devagar. Faça dos dois lados.',
    ],
  },
  panturrilha_sentado: {
    idaComForca: true,
    fases: ['Suba os calcanhares', 'Desça devagar'],
    passos: [
      'Sente com a ponta dos pés na plataforma e o apoio sobre as coxas.',
      'Suba os calcanhares o máximo que conseguir e pare um instante.',
      'Desça devagar até sentir a panturrilha alongar.',
    ],
  },
  panturrilha_leg_press: {
    idaComForca: true,
    fases: ['Empurre com a ponta', 'Volte devagar'],
    passos: [
      'Apoie só a ponta dos pés na parte de baixo da plataforma, com as travas fechadas.',
      'Empurre com a ponta dos pés, sem travar os joelhos.',
      'Volte devagar até sentir a panturrilha alongar.',
    ],
  },
  abdominal_cabo: {
    idaComForca: true,
    fases: ['Enrole o tronco', 'Suba devagar'],
    passos: [
      'Ajoelhe de frente para a polia e segure a corda ao lado da cabeça.',
      'Enrole a coluna, levando os cotovelos em direção às coxas.',
      'Suba devagar, sem mover o quadril.',
    ],
  },
  prancha_lateral: {
    idaComForca: true,
    isometrico: true,
    fases: ['Segure a posição', 'Segure a posição'],
    passos: [
      'Deite de lado e apoie o antebraço, com o cotovelo abaixo do ombro.',
      'Suba o quadril até alinhar cabeça, quadril e pés.',
      'Respire normalmente até o tempo acabar e troque de lado.',
    ],
  },
  dead_bug: {
    idaComForca: false,
    fases: ['Estenda os opostos', 'Volte ao centro'],
    passos: [
      'Deite com os braços para cima e os joelhos dobrados acima do quadril.',
      'Estenda um braço e a perna do outro lado, com a lombar no chão.',
      'Volte ao centro e troque os lados.',
    ],
  },
  elevacao_joelhos_barra: {
    idaComForca: true,
    fases: ['Suba os joelhos', 'Desça devagar'],
    passos: [
      'Segure a barra com os braços estendidos e o corpo parado.',
      'Suba os joelhos até a altura do quadril, contraindo o abdômen.',
      'Desça devagar, sem balançar.',
    ],
  },
  rosca_punho: {
    idaComForca: true,
    fases: ['Suba os punhos', 'Desça devagar'],
    passos: [
      'Sente e apoie os antebraços nas coxas, com as palmas para cima.',
      'Suba a barra dobrando só os punhos.',
      'Desça devagar até alongar o antebraço.',
    ],
  },
  rosca_punho_halter: {
    idaComForca: true,
    fases: ['Suba o punho', 'Desça devagar'],
    passos: [
      'Sente e apoie o antebraço na coxa, com a palma para cima.',
      'Suba o halter dobrando só o punho.',
      'Desça devagar. Faça as séries dos dois lados.',
    ],
  },
  rosca_inversa: {
    idaComForca: true,
    fases: ['Suba a barra', 'Desça devagar'],
    passos: [
      'Em pé, segure a barra com as palmas para baixo.',
      'Suba dobrando só os cotovelos, com os punhos retos.',
      'Desça devagar até quase estender os braços.',
    ],
  },
  encolhimento_halter: {
    idaComForca: true,
    fases: ['Suba os ombros', 'Desça devagar'],
    passos: [
      'Em pé, segure os halteres ao lado do corpo.',
      'Suba os ombros em direção às orelhas e pare um instante.',
      'Desça devagar, sem girar os ombros.',
    ],
  },
  encolhimento_barra: {
    idaComForca: true,
    fases: ['Suba os ombros', 'Desça devagar'],
    passos: [
      'Em pé, segure a barra na frente das coxas com os braços retos.',
      'Suba os ombros em direção às orelhas e pare um instante.',
      'Desça devagar, sem dobrar os cotovelos.',
    ],
  },
  extensao_lombar: {
    idaComForca: true,
    fases: ['Suba o tronco', 'Desça devagar'],
    passos: [
      'Apoie o quadril no banco, prenda os pés e cruze os braços no peito.',
      'Suba o tronco até alinhar com as pernas, sem passar disso.',
      'Desça devagar, com a coluna reta.',
    ],
  },
  perdigueiro: {
    idaComForca: true,
    fases: ['Estenda os opostos', 'Volte devagar'],
    passos: [
      'Fique em quatro apoios, com a coluna reta.',
      'Estenda uma perna e o braço do outro lado, até a linha do tronco.',
      'Segure um instante, volte devagar e troque os lados.',
    ],
  },
  superman: {
    idaComForca: true,
    fases: ['Suba braços e pernas', 'Desça devagar'],
    passos: [
      'Deite de bruços com os braços à frente.',
      'Suba um pouco o peito e as pernas ao mesmo tempo.',
      'Segure um instante e desça devagar, olhando para o chão.',
    ],
  },
  cadeira_adutora: {
    idaComForca: true,
    fases: ['Feche as pernas', 'Abra devagar'],
    passos: [
      'Sente com as costas no encosto e os apoios por dentro dos joelhos.',
      'Feche as pernas, apertando a parte de dentro das coxas.',
      'Abra devagar até onde for confortável.',
    ],
  },
  adutor_cabo: {
    idaComForca: true,
    fases: ['Feche a perna', 'Volte devagar'],
    passos: [
      'Prenda a caneleira no tornozelo do lado da polia e segure em algo firme.',
      'Puxe a perna para dentro até passar um pouco da outra.',
      'Volte devagar. Faça dos dois lados.',
    ],
  },
  cadeira_abdutora: {
    idaComForca: true,
    fases: ['Abra as pernas', 'Feche devagar'],
    passos: [
      'Sente com as costas no encosto e os apoios por fora dos joelhos.',
      'Abra as pernas empurrando os apoios para fora.',
      'Feche devagar, sem deixar o peso bater.',
    ],
  },
  abducao_deitado: {
    idaComForca: true,
    fases: ['Suba a perna', 'Desça devagar'],
    passos: [
      'Deite de lado com as pernas estendidas, uma sobre a outra.',
      'Suba a perna de cima, sem girar o quadril para trás.',
      'Desça devagar. Faça dos dois lados.',
    ],
  },
  supino_declinado_barra: {
    idaComForca: false,
    fases: ['Desça a barra', 'Empurre para cima'],
    passos: [
      'Deite no banco declinado, prenda as pernas e segure a barra um pouco além dos ombros.',
      'Desça a barra até a parte baixa do peito.',
      'Empurre até estender os braços. Peça ajuda para tirar e guardar a barra.',
    ],
  },
  crucifixo_inclinado_halter: {
    idaComForca: false,
    fases: ['Abra os braços', 'Feche em arco'],
    passos: [
      'Deite no banco inclinado com os halteres acima do peito e as palmas viradas uma para a outra.',
      'Abra os braços em arco até sentir o peito alongar.',
      'Feche pelo mesmo caminho, sem esticar os cotovelos.',
    ],
  },
  crossover_baixo: {
    idaComForca: true,
    fases: ['Suba e feche os braços', 'Volte devagar'],
    passos: [
      'Com as polias embaixo, segure os pegadores e dê um passo à frente.',
      'Suba as mãos em arco até elas se encontrarem na altura do peito.',
      'Volte devagar, sem deixar os braços irem para trás do corpo.',
    ],
  },
  flexao_inclinada: {
    idaComForca: false,
    fases: ['Desça o corpo', 'Empurre o banco'],
    passos: [
      'Apoie as mãos num banco firme e estique o corpo para trás.',
      'Desça até o peito chegar perto do banco.',
      'Empurre até estender os braços, com o corpo reto.',
    ],
  },
  supino_smith: {
    idaComForca: false,
    fases: ['Desça a barra', 'Empurre para cima'],
    passos: [
      'Deite com a barra acima da linha do mamilo e gire para destravar.',
      'Desça a barra até perto do peito.',
      'Empurre até estender os braços. No fim, gire para travar.',
    ],
  },
  puxada_supinada: {
    idaComForca: true,
    fases: ['Puxe até o peito', 'Volte devagar'],
    passos: [
      'Sente, prenda as coxas e segure a barra na largura dos ombros, com as palmas viradas para você.',
      'Puxe a barra até o alto do peito, levando os cotovelos para baixo.',
      'Volte devagar até estender os braços.',
    ],
  },
  remada_unilateral_cabo: {
    idaComForca: true,
    fases: ['Puxe para trás', 'Volte devagar'],
    passos: [
      'De frente para a polia, segure o pegador com uma mão e deixe um pé à frente.',
      'Puxe o cotovelo para trás até a mão chegar ao lado do corpo.',
      'Volte devagar até estender o braço. Faça dos dois lados.',
    ],
  },
  remada_apoiada_halter: {
    idaComForca: true,
    fases: ['Puxe os halteres', 'Desça devagar'],
    passos: [
      'Deite de frente no banco inclinado, com um halter em cada mão.',
      'Puxe os cotovelos para trás e junte as escápulas.',
      'Desça devagar até estender os braços, sem tirar o peito do banco.',
    ],
  },
  barra_fixa_supinada: {
    idaComForca: true,
    fases: ['Puxe o corpo', 'Desça devagar'],
    passos: [
      'Segure a barra na largura dos ombros, com as palmas viradas para você.',
      'Puxe o corpo até o queixo passar da barra.',
      'Desça devagar até estender os braços.',
    ],
  },
  pullover_halter: {
    idaComForca: false,
    fases: ['Leve para trás', 'Puxe até o peito'],
    passos: [
      'Deite no banco e segure um halter com as duas mãos acima do peito.',
      'Leve o halter para trás da cabeça, com os cotovelos quase retos.',
      'Puxe de volta até acima do peito.',
    ],
  },
  arnold_halter: {
    idaComForca: true,
    fases: ['Suba girando', 'Desça girando'],
    passos: [
      'Sente com os halteres na frente do rosto e as palmas viradas para você.',
      'Suba girando as mãos até as palmas ficarem para a frente.',
      'Desça devagar, girando de volta.',
    ],
  },
  elevacao_lateral_cabo: {
    idaComForca: true,
    fases: ['Suba o braço', 'Desça devagar'],
    passos: [
      'Fique de lado para a polia baixa e segure o pegador com a mão mais distante.',
      'Suba o braço pelo lado até a altura do ombro.',
      'Desça devagar. Faça dos dois lados.',
    ],
  },
  rosca_inclinada_halter: {
    idaComForca: true,
    fases: ['Suba os halteres', 'Desça devagar'],
    passos: [
      'Sente no banco inclinado e deixe os braços soltos, com as palmas para a frente.',
      'Dobre os cotovelos sem levar os braços para a frente.',
      'Desça devagar até quase estender os braços.',
    ],
  },
  rosca_corda: {
    idaComForca: true,
    fases: ['Suba a corda', 'Desça devagar'],
    passos: [
      'Prenda a corda na polia baixa e segure com os polegares para cima.',
      'Dobre os cotovelos até as mãos chegarem perto dos ombros.',
      'Desça devagar até quase estender os braços.',
    ],
  },
  triceps_cabo_cabeca: {
    idaComForca: true,
    fases: ['Estenda os braços', 'Volte devagar'],
    passos: [
      'De costas para a polia, segure a corda atrás da cabeça e incline o corpo.',
      'Estenda os braços para a frente, com os cotovelos parados.',
      'Volte devagar até sentir o tríceps alongar.',
    ],
  },
  triceps_coice_halter: {
    idaComForca: true,
    fases: ['Estenda os braços', 'Volte devagar'],
    passos: [
      'Incline o tronco e deixe os cotovelos dobrados junto ao corpo.',
      'Estenda os braços para trás até ficarem retos.',
      'Volte devagar, sem baixar os cotovelos.',
    ],
  },
  supino_fechado: {
    idaComForca: false,
    fases: ['Desça a barra', 'Empurre para cima'],
    passos: [
      'Deite no banco e segure a barra na largura dos ombros.',
      'Desça até a parte baixa do peito, com os cotovelos junto ao corpo.',
      'Empurre até estender os braços.',
    ],
  },
  flexao_fechada: {
    idaComForca: false,
    fases: ['Desça o corpo', 'Empurre o chão'],
    passos: [
      'Apoie as mãos embaixo do peito, mais perto uma da outra que os ombros.',
      'Desça com os cotovelos junto ao corpo.',
      'Empurre o chão até estender os braços.',
    ],
  },
  agachamento_frontal: {
    idaComForca: false,
    fases: ['Desça o quadril', 'Suba com força'],
    passos: [
      'Apoie a barra na frente dos ombros e levante os cotovelos.',
      'Desça com o tronco reto até as coxas ficarem paralelas ao chão.',
      'Suba empurrando o chão, sem deixar os cotovelos caírem.',
    ],
  },
  agachamento_sumo_halter: {
    idaComForca: false,
    fases: ['Desça o quadril', 'Suba com força'],
    passos: [
      'Afaste bem os pés, com as pontas para fora, e segure um halter entre as pernas.',
      'Desça reto, abrindo os joelhos na direção dos pés.',
      'Suba empurrando o chão até estender o quadril.',
    ],
  },
  agachamento_parede: {
    idaComForca: true,
    isometrico: true,
    fases: ['Segure a posição', 'Segure a posição'],
    passos: [
      'Encoste as costas na parede e leve os pés à frente.',
      'Desça até os joelhos formarem 90°.',
      'Segure pelo tempo marcado, respirando normalmente.',
    ],
  },
  stiff_unilateral_halter: {
    idaComForca: false,
    fases: ['Incline o tronco', 'Volte com força'],
    passos: [
      'Fique sobre uma perna, com o joelho um pouco dobrado e os halteres ao lado do corpo.',
      'Incline o tronco e leve a outra perna para trás, com as costas retas.',
      'Volte apertando o glúteo. Faça dos dois lados.',
    ],
  },
  flexora_em_pe: {
    idaComForca: true,
    fases: ['Dobre o joelho', 'Desça devagar'],
    passos: [
      'Prenda a caneleira na polia baixa e segure no aparelho.',
      'Dobre o joelho levando o calcanhar até o glúteo.',
      'Desça devagar. Faça dos dois lados.',
    ],
  },
  terra_sumo: {
    idaComForca: true,
    fases: ['Empurre o chão', 'Desça com controle'],
    passos: [
      'Afaste bem os pés e segure a barra por dentro das pernas, com as costas retas.',
      'Empurre o chão e suba com a barra perto do corpo.',
      'Desça com controle, levando o quadril para trás.',
    ],
  },
  ponte_gluteos: {
    idaComForca: true,
    fases: ['Suba o quadril', 'Desça devagar'],
    passos: [
      'Deite de costas, com os joelhos dobrados e os pés no chão.',
      'Suba o quadril até alinhar os joelhos, o quadril e os ombros.',
      'Desça devagar até quase tocar o chão.',
    ],
  },
  ponte_unilateral: {
    idaComForca: true,
    fases: ['Suba o quadril', 'Desça devagar'],
    passos: [
      'Deite de costas, com um pé no chão e a outra perna estendida.',
      'Suba o quadril empurrando com o pé apoiado.',
      'Desça devagar. Faça dos dois lados.',
    ],
  },
  panturrilha_maquina: {
    idaComForca: true,
    fases: ['Suba na ponta', 'Desça o calcanhar'],
    passos: [
      'Encaixe os ombros nos apoios e pise com a ponta dos pés no degrau.',
      'Suba o máximo que conseguir na ponta dos pés.',
      'Desça o calcanhar abaixo do degrau, devagar.',
    ],
  },
  panturrilha_unilateral: {
    idaComForca: true,
    fases: ['Suba na ponta', 'Desça o calcanhar'],
    passos: [
      'Pise com a ponta de um pé no degrau, com o halter do mesmo lado.',
      'Suba o máximo que conseguir na ponta do pé.',
      'Desça o calcanhar devagar. Faça dos dois lados.',
    ],
  },
  abdominal_infra: {
    idaComForca: true,
    fases: ['Enrole o quadril', 'Desça devagar'],
    passos: [
      'Deite de costas, com os joelhos dobrados e os pés fora do chão.',
      'Leve os joelhos ao peito e tire o quadril do chão.',
      'Desça devagar, sem deixar a lombar arquear.',
    ],
  },
  giro_russo: {
    idaComForca: true,
    fases: ['Gire para um lado', 'Gire para o outro'],
    passos: [
      'Sente, incline o tronco para trás e segure a anilha na frente da barriga.',
      'Gire o tronco para um lado, com as costas retas.',
      'Gire para o outro lado. Os dois lados contam uma repetição.',
    ],
  },
  escalador: {
    idaComForca: true,
    fases: ['Traga um joelho', 'Troque a perna'],
    passos: [
      'Fique na posição de flexão, com os braços estendidos.',
      'Traga um joelho na direção do peito.',
      'Troque as pernas, sem levantar o quadril. As duas pernas contam uma repetição.',
    ],
  },
  pallof: {
    idaComForca: true,
    fases: ['Estenda os braços', 'Volte ao peito'],
    passos: [
      'Fique de lado para a polia e segure o pegador com as duas mãos junto ao peito.',
      'Estenda os braços para a frente, sem deixar o corpo girar.',
      'Volte devagar ao peito. Faça dos dois lados.',
    ],
  },
  abdominal_maquina: {
    idaComForca: true,
    fases: ['Enrole o tronco', 'Volte devagar'],
    passos: [
      'Sente, encoste as costas e segure os pegadores.',
      'Enrole o tronco levando o peito na direção das coxas.',
      'Volte devagar, sem deixar o peso bater.',
    ],
  },
  rosca_punho_inversa: {
    idaComForca: true,
    fases: ['Suba os punhos', 'Desça devagar'],
    passos: [
      'Apoie os antebraços nas coxas, com as palmas viradas para baixo.',
      'Suba as costas das mãos, movendo só os punhos.',
      'Desça devagar até o fim do movimento.',
    ],
  },
  adutor_deitado: {
    idaComForca: true,
    fases: ['Suba a perna de baixo', 'Desça devagar'],
    passos: [
      'Deite de lado e apoie o pé da perna de cima à frente da outra.',
      'Suba a perna de baixo, mantendo o joelho reto.',
      'Desça devagar. Faça dos dois lados.',
    ],
  },
  abducao_cabo: {
    idaComForca: true,
    fases: ['Abra a perna', 'Volte devagar'],
    passos: [
      'Prenda a caneleira na perna mais distante da polia e segure no apoio.',
      'Abra a perna para o lado, com o joelho reto.',
      'Volte devagar. Faça dos dois lados.',
    ],
  },
  supino_inclinado_maquina: {
    idaComForca: true,
    fases: ['Empurre para cima', 'Volte devagar'],
    passos: [
      'Ajuste o banco para as mãos começarem na altura do alto do peito.',
      'Empurre até quase estender os cotovelos.',
      'Volte devagar, sem deixar os pesos baterem.',
    ],
  },
  supino_inclinado_smith: {
    idaComForca: false,
    fases: ['Desça a barra', 'Empurre para cima'],
    passos: [
      'Coloque o banco inclinado de modo que a barra desça no alto do peito.',
      'Gire a barra para soltar as travas e desça com controle.',
      'Empurre até quase estender os cotovelos. No fim, trave a barra.',
    ],
  },
  puxada_maquina: {
    idaComForca: true,
    fases: ['Puxe para baixo', 'Suba devagar'],
    passos: [
      'Prenda as coxas embaixo do rolo e segure nas alças.',
      'Puxe para baixo, levando os cotovelos para perto do corpo.',
      'Suba devagar até quase estender os braços.',
    ],
  },
  pullover_maquina: {
    idaComForca: true,
    fases: ['Leve as alças para baixo', 'Suba devagar'],
    passos: [
      'Sente com as costas no apoio e segure as alças acima da cabeça.',
      'Leve as alças para baixo em arco, com os braços quase retos.',
      'Suba devagar, só até onde o ombro ficar confortável.',
    ],
  },
  barra_fixa_assistida: {
    idaComForca: true,
    fases: ['Puxe o corpo', 'Desça devagar'],
    passos: [
      'Escolha a ajuda: quanto mais peso na máquina, mais fácil fica.',
      'Apoie os joelhos na almofada e puxe até o queixo chegar à barra.',
      'Desça devagar até quase estender os braços.',
    ],
  },
  remada_cavalinho_apoiada: {
    idaComForca: true,
    fases: ['Puxe para trás', 'Volte devagar'],
    passos: [
      'Apoie o peito na almofada e segure nas alças.',
      'Puxe levando os cotovelos para trás e junte as escápulas.',
      'Volte devagar até quase estender os braços.',
    ],
  },
  elevacao_lateral_maquina: {
    idaComForca: true,
    fases: ['Abra os braços', 'Desça devagar'],
    passos: [
      'Ajuste o banco para o eixo da máquina ficar na altura dos ombros.',
      'Abra os braços para o lado, empurrando as almofadas, até a altura dos ombros.',
      'Desça devagar, sem deixar os pesos baterem.',
    ],
  },
  desenvolvimento_smith: {
    idaComForca: true,
    fases: ['Empurre para cima', 'Desça devagar'],
    passos: [
      'Sente com as costas no apoio e a barra à frente do rosto.',
      'Gire a barra para soltar as travas e empurre para cima.',
      'Desça devagar até a altura do queixo. No fim, trave a barra.',
    ],
  },
  triceps_maquina: {
    idaComForca: true,
    fases: ['Estenda os braços', 'Volte devagar'],
    passos: [
      'Apoie a parte de trás dos braços na almofada e segure na alça.',
      'Estenda os cotovelos até os braços quase retos.',
      'Volte devagar, sem tirar os braços da almofada.',
    ],
  },
  mergulho_maquina: {
    idaComForca: true,
    fases: ['Empurre para baixo', 'Suba devagar'],
    passos: [
      'Sente com as costas no apoio e segure nas alças ao lado do corpo.',
      'Empurre para baixo até quase estender os cotovelos.',
      'Suba devagar, só até onde o ombro ficar confortável.',
    ],
  },
  paralelas_assistida: {
    idaComForca: false,
    fases: ['Desça o corpo', 'Empurre para cima'],
    passos: [
      'Escolha a ajuda: quanto mais peso na máquina, mais fácil fica.',
      'Apoie os joelhos na almofada e desça só até onde o ombro ficar confortável.',
      'Empurre para cima até quase estender os cotovelos.',
    ],
  },
  leg_press_horizontal: {
    idaComForca: true,
    fases: ['Empurre com os pés', 'Volte devagar'],
    passos: [
      'Apoie as costas no encosto e os pés na plataforma, na largura dos ombros.',
      'Empurre com o pé inteiro até quase estender os joelhos.',
      'Volte devagar, sem tirar o quadril do banco.',
    ],
  },
  afundo_smith: {
    idaComForca: false,
    fases: ['Desça reto', 'Suba com força'],
    passos: [
      'Fique com um pé à frente e o outro atrás, com a barra nas costas.',
      'Solte as travas e desça até o joelho de trás chegar perto do chão.',
      'Suba empurrando com o pé da frente. Faça dos dois lados.',
    ],
  },
  flexora_em_pe_maquina: {
    idaComForca: true,
    fases: ['Dobre o joelho', 'Desça devagar'],
    passos: [
      'Apoie a coxa na almofada e coloque o rolo atrás do tornozelo.',
      'Dobre o joelho, levando o calcanhar para perto do glúteo.',
      'Desça devagar. Faça dos dois lados.',
    ],
  },
  gluteo_maquina: {
    idaComForca: true,
    fases: ['Empurre para trás', 'Volte devagar'],
    passos: [
      'Segure no apoio e coloque a parte de trás da coxa no rolo.',
      'Empurre a coxa para trás, apertando o glúteo.',
      'Volte devagar. Faça dos dois lados.',
    ],
  },
  elevacao_pelvica_maquina: {
    idaComForca: true,
    fases: ['Suba o quadril', 'Desça devagar'],
    passos: [
      'Apoie as costas no banco e coloque o rolo sobre o quadril.',
      'Suba o quadril até o tronco ficar reto e aperte os glúteos.',
      'Desça devagar, sem encostar no chão.',
    ],
  },
  panturrilha_smith: {
    idaComForca: true,
    fases: ['Suba na ponta dos pés', 'Desça devagar'],
    passos: [
      'Apoie a barra nas costas e a ponta dos pés no degrau.',
      'Suba o máximo que conseguir, com os joelhos retos.',
      'Desça devagar, até o calcanhar passar da linha do degrau.',
    ],
  },
  lombar_maquina: {
    idaComForca: true,
    fases: ['Leve o tronco para trás', 'Volte devagar'],
    passos: [
      'Sente com o rolo na parte de trás dos ombros e os pés firmes.',
      'Leve o tronco para trás devagar, sem tranco.',
      'Volte com controle, mantendo a barriga firme.',
    ],
  },
  rotacao_tronco_maquina: {
    idaComForca: true,
    fases: ['Gire o tronco', 'Volte devagar'],
    passos: [
      'Sente com o peito nas almofadas e segure nas alças.',
      'Gire o tronco para o lado, sem mexer o quadril.',
      'Volte devagar. Depois faça para o outro lado.',
    ],
  },
  elevacao_joelhos_apoio: {
    idaComForca: true,
    fases: ['Suba os joelhos', 'Desça devagar'],
    passos: [
      'Apoie os antebraços e encoste as costas.',
      'Suba os joelhos até a altura do quadril, enrolando um pouco a barriga.',
      'Desça devagar, sem balançar.',
    ],
  },
  supino_declinado_halter: {
    idaComForca: false,
    fases: ['Desça os halteres', 'Empurre para cima'],
    passos: [
      'Prenda os pés no apoio e deite com os halteres acima do peito.',
      'Desça devagar até a parte baixa do peito.',
      'Empurre para cima sem bater um halter no outro.',
    ],
  },
  supino_neutro_halter: {
    idaComForca: false,
    fases: ['Desça os halteres', 'Empurre para cima'],
    passos: [
      'Deite com as palmas viradas uma para a outra.',
      'Desça com os cotovelos perto do tronco.',
      'Empurre até quase esticar os braços.',
    ],
  },
  crossover_medio: {
    idaComForca: true,
    fases: ['Junte as mãos', 'Abra devagar'],
    passos: [
      'Ajuste as polias na altura do peito e dê um passo à frente.',
      'Junte as mãos na frente do peito, em arco.',
      'Abra devagar até sentir o peito alongar, sem forçar.',
    ],
  },
  flexao_aberta: {
    idaComForca: false,
    fases: ['Desça o corpo', 'Empurre o chão'],
    passos: [
      'Apoie as mãos bem mais abertas que os ombros.',
      'Desça com o corpo reto até o peito chegar perto do chão.',
      'Empurre o chão até esticar os braços.',
    ],
  },
  flexao_declinada: {
    idaComForca: false,
    fases: ['Desça o corpo', 'Empurre o chão'],
    passos: [
      'Apoie os pés em um banco firme e as mãos no chão.',
      'Desça com o corpo reto até o rosto chegar perto do chão.',
      'Empurre o chão sem deixar o quadril cair.',
    ],
  },
  paralelas_peito: {
    idaComForca: false,
    fases: ['Desça inclinado', 'Empurre as barras'],
    passos: [
      'Segure as barras e incline o tronco para a frente.',
      'Desça devagar, com os cotovelos um pouco abertos.',
      'Empurre as barras até quase esticar os braços.',
    ],
  },
  remada_curvada_supinada: {
    idaComForca: true,
    fases: ['Puxe até a barriga', 'Desça devagar'],
    passos: [
      'Segure a barra com as palmas para a frente e incline o tronco.',
      'Puxe até a barriga, com os cotovelos perto do corpo.',
      'Desça devagar, com as costas retas.',
    ],
  },
  remada_smith: {
    idaComForca: true,
    fases: ['Puxe até a barriga', 'Desça devagar'],
    passos: [
      'Destrave a barra e incline o tronco com as costas retas.',
      'Puxe até a barriga, juntando as escápulas.',
      'Desça devagar. No fim, trave a barra nos ganchos.',
    ],
  },
  remada_sentada_aberta: {
    idaComForca: true,
    fases: ['Puxe até o peito', 'Volte devagar'],
    passos: [
      'Sente com os joelhos levemente dobrados e segure a barra aberta.',
      'Puxe até o peito, com os cotovelos para fora.',
      'Volte devagar, sem curvar as costas.',
    ],
  },
  puxada_unilateral: {
    idaComForca: true,
    fases: ['Puxe até o ombro', 'Suba devagar'],
    passos: [
      'Sente, prenda as coxas e segure o pegador com uma mão.',
      'Puxe levando o cotovelo na direção do quadril.',
      'Suba devagar. Depois troque de braço.',
    ],
  },
  pulldown_corda: {
    idaComForca: true,
    fases: ['Leve até as coxas', 'Suba devagar'],
    passos: [
      'Segure a corda acima da cabeça e incline um pouco o tronco.',
      'Leve a corda até as coxas, com os braços quase retos.',
      'Suba devagar até a altura da testa.',
    ],
  },
  desenvolvimento_halter_em_pe: {
    idaComForca: true,
    fases: ['Empurre para cima', 'Desça até os ombros'],
    passos: [
      'Fique em pé com os halteres na altura dos ombros.',
      'Empurre para cima sem arquear as costas.',
      'Desça devagar até a altura dos ombros.',
    ],
  },
  elevacao_lateral_sentado: {
    idaComForca: true,
    fases: ['Suba os braços', 'Desça devagar'],
    passos: [
      'Sente na ponta do banco com um halter em cada mão.',
      'Suba os braços pelos lados até a altura dos ombros.',
      'Desça devagar, sem encostar no banco.',
    ],
  },
  elevacao_frontal_anilha: {
    idaComForca: true,
    fases: ['Suba a anilha', 'Desça devagar'],
    passos: [
      'Segure a anilha pelos lados, na frente das coxas.',
      'Suba com os braços quase retos até a altura dos olhos.',
      'Desça devagar, sem balançar o corpo.',
    ],
  },
  elevacao_frontal_cabo: {
    idaComForca: true,
    fases: ['Suba o braço', 'Desça devagar'],
    passos: [
      'Fique de costas para a polia baixa e segure o pegador.',
      'Suba o braço quase reto até a altura do ombro.',
      'Desça devagar. Depois troque de braço.',
    ],
  },
  crucifixo_inverso_curvado: {
    idaComForca: true,
    fases: ['Abra os braços', 'Desça devagar'],
    passos: [
      'Incline o tronco com as costas retas e os joelhos soltos.',
      'Abra os braços até a altura dos ombros.',
      'Desça devagar, sem mexer o tronco.',
    ],
  },
  crucifixo_inverso_cabo: {
    idaComForca: true,
    fases: ['Abra os braços', 'Volte devagar'],
    passos: [
      'Segure o cabo da direita com a mão esquerda, e o da esquerda com a direita.',
      'Abra os braços em arco até a linha dos ombros.',
      'Volte devagar até as mãos se cruzarem.',
    ],
  },
  rosca_direta_halter: {
    idaComForca: true,
    fases: ['Dobre os cotovelos', 'Desça devagar'],
    passos: [
      'Fique em pé com as palmas para a frente.',
      'Suba os dois halteres sem mover os cotovelos.',
      'Desça devagar até quase esticar os braços.',
    ],
  },
  rosca_martelo_cruzada: {
    idaComForca: true,
    fases: ['Suba cruzando', 'Desça devagar'],
    passos: [
      'Fique em pé com as palmas viradas para o corpo.',
      'Suba um halter na direção do ombro oposto.',
      'Desça devagar. Depois faça com o outro braço.',
    ],
  },
  rosca_unilateral_cabo: {
    idaComForca: true,
    fases: ['Dobre o cotovelo', 'Desça devagar'],
    passos: [
      'Fique de frente para a polia baixa e segure o pegador.',
      'Suba a mão até perto do ombro, sem mover o cotovelo.',
      'Desça devagar. Depois troque de braço.',
    ],
  },
  rosca_scott_barra: {
    idaComForca: true,
    fases: ['Dobre os cotovelos', 'Desça devagar'],
    passos: [
      'Apoie a parte de trás dos braços no banco Scott.',
      'Suba a barra sem tirar os braços do apoio.',
      'Desça devagar até quase esticar os braços.',
    ],
  },
  rosca_scott_halter: {
    idaComForca: true,
    fases: ['Dobre o cotovelo', 'Desça devagar'],
    passos: [
      'Apoie a parte de trás do braço no banco Scott.',
      'Suba o halter sem tirar o braço do apoio.',
      'Desça devagar. Depois troque de braço.',
    ],
  },
  rosca_polia_alta: {
    idaComForca: true,
    fases: ['Traga até a cabeça', 'Abra devagar'],
    passos: [
      'Segure um pegador de cada lado, com os braços abertos.',
      'Dobre os cotovelos, levando as mãos na direção da cabeça.',
      'Abra devagar, sem deixar os cotovelos caírem.',
    ],
  },
  triceps_testa_halter: {
    idaComForca: false,
    fases: ['Dobre os cotovelos', 'Estique os braços'],
    passos: [
      'Deite com os halteres acima do peito, palmas de frente.',
      'Dobre só os cotovelos, até os halteres chegarem ao lado da cabeça.',
      'Estique os braços sem mover os cotovelos.',
    ],
  },
  triceps_frances_barra: {
    idaComForca: true,
    fases: ['Estique os braços', 'Desça atrás da cabeça'],
    passos: [
      'Sente com a barra atrás da cabeça e os cotovelos para cima.',
      'Estique os braços sem abrir os cotovelos.',
      'Desça devagar atrás da cabeça.',
    ],
  },
  triceps_unilateral_cabo: {
    idaComForca: true,
    fases: ['Estique o braço', 'Suba devagar'],
    passos: [
      'Segure o pegador da polia alta com uma mão.',
      'Empurre para baixo até esticar o braço.',
      'Suba devagar. Depois troque de braço.',
    ],
  },
  triceps_supinado_polia: {
    idaComForca: true,
    fases: ['Estique os braços', 'Suba devagar'],
    passos: [
      'Segure a barra da polia com as palmas para cima.',
      'Leve a barra para baixo até esticar os braços.',
      'Suba devagar, com os cotovelos parados.',
    ],
  },
  triceps_coice_cabo: {
    idaComForca: true,
    fases: ['Estique o braço', 'Dobre devagar'],
    passos: [
      'Incline o tronco de frente para a polia, com o cotovelo alto.',
      'Estique o braço para trás sem mover o cotovelo.',
      'Dobre devagar. Depois troque de braço.',
    ],
  },
  afundo_corporal: {
    idaComForca: false,
    fases: ['Desça o joelho', 'Empurre o chão'],
    passos: [
      'Dê um passo longo à frente e ponha as mãos na cintura.',
      'Desça até o joelho de trás chegar perto do chão.',
      'Empurre o chão com o pé da frente. Depois troque de perna.',
    ],
  },
  afundo_barra: {
    idaComForca: false,
    fases: ['Desça o joelho', 'Empurre o chão'],
    passos: [
      'Apoie a barra na parte alta das costas e dê um passo longo.',
      'Desça até o joelho de trás chegar perto do chão.',
      'Empurre o chão com o pé da frente. Depois troque de perna.',
    ],
  },
  agachamento_bulgaro_corporal: {
    idaComForca: false,
    fases: ['Desça na vertical', 'Empurre o chão'],
    passos: [
      'Apoie o peito do pé de trás em um banco firme.',
      'Desça até a coxa da frente ficar quase paralela ao chão.',
      'Empurre o chão com o pé da frente. Depois troque de perna.',
    ],
  },
  agachamento_halter: {
    idaComForca: false,
    fases: ['Agache', 'Suba empurrando o chão'],
    passos: [
      'Fique em pé com um halter em cada mão, ao lado do corpo.',
      'Agache levando o quadril para trás, com as costas retas.',
      'Suba empurrando o chão com o pé inteiro.',
    ],
  },
  agachamento_sumo_corporal: {
    idaComForca: false,
    fases: ['Agache', 'Suba empurrando o chão'],
    passos: [
      'Abra bem os pés, com as pontas para fora.',
      'Agache com os joelhos na direção dos pés.',
      'Suba empurrando o chão, sem fechar os joelhos.',
    ],
  },
  extensora_unilateral: {
    idaComForca: true,
    fases: ['Estique o joelho', 'Desça devagar'],
    passos: [
      'Sente com as costas apoiadas e o rolo acima de um dos pés.',
      'Estique uma perna sem tirar o quadril do banco.',
      'Desça devagar. Depois troque de perna.',
    ],
  },
  afundo_lateral: {
    idaComForca: false,
    fases: ['Desça para o lado', 'Volte ao meio'],
    passos: [
      'Abra bem os pés, com as pontas quase para a frente.',
      'Desça para um lado, dobrando só esse joelho.',
      'Volte ao meio empurrando o chão. Depois faça do outro lado.',
    ],
  },
  subida_banco_corporal: {
    idaComForca: true,
    fases: ['Suba no banco', 'Desça devagar'],
    passos: [
      'Ponha um pé inteiro em um banco firme.',
      'Suba usando a perna de cima, até ficar em pé.',
      'Desça devagar. Depois troque de perna.',
    ],
  },
  bom_dia_barra: {
    idaComForca: false,
    fases: ['Incline o tronco', 'Suba o tronco'],
    passos: [
      'Apoie a barra na parte alta das costas, com os joelhos soltos.',
      'Leve o quadril para trás e incline o tronco, com as costas retas.',
      'Suba levando o quadril para a frente.',
    ],
  },
  stiff_smith: {
    idaComForca: false,
    fases: ['Desça a barra', 'Suba o tronco'],
    passos: [
      'Destrave a barra e fique em pé, com os joelhos soltos.',
      'Leve o quadril para trás e desça a barra perto das pernas.',
      'Suba levando o quadril para a frente. No fim, trave a barra.',
    ],
  },
  mesa_flexora_unilateral: {
    idaComForca: true,
    fases: ['Dobre o joelho', 'Desça devagar'],
    passos: [
      'Deite de bruços com o rolo acima de um dos calcanhares.',
      'Dobre uma perna, levando o calcanhar na direção do glúteo.',
      'Desça devagar. Depois troque de perna.',
    ],
  },
  elevacao_pelvica_unilateral: {
    idaComForca: true,
    fases: ['Suba o quadril', 'Desça devagar'],
    passos: [
      'Apoie as costas no banco e tire um pé do chão.',
      'Suba o quadril com a força da perna apoiada.',
      'Desça devagar. Depois troque de perna.',
    ],
  },
  abducao_quatro_apoios: {
    idaComForca: true,
    fases: ['Abra a perna', 'Volte devagar'],
    passos: [
      'Apoie as mãos e os joelhos no chão.',
      'Abra uma perna para o lado, com o joelho dobrado.',
      'Volte devagar. Depois faça com a outra perna.',
    ],
  },
  coice_solo_estendido: {
    idaComForca: true,
    fases: ['Suba a perna', 'Desça devagar'],
    passos: [
      'Apoie as mãos e os joelhos e estique uma perna para trás.',
      'Suba a perna reta até a linha do corpo.',
      'Desça devagar. Depois faça com a outra perna.',
    ],
  },
  panturrilha_halter: {
    idaComForca: true,
    fases: ['Suba na ponta', 'Desça o calcanhar'],
    passos: [
      'Apoie a ponta dos pés em um degrau, com um halter em cada mão.',
      'Suba o máximo que puder na ponta dos pés.',
      'Desça devagar até o calcanhar passar da linha do degrau.',
    ],
  },
  abdominal_bicicleta: {
    idaComForca: true,
    fases: ['Gire para um lado', 'Gire para o outro'],
    passos: [
      'Deite com as mãos ao lado da cabeça e os ombros fora do chão.',
      'Leve um cotovelo na direção do joelho oposto, com a outra perna esticada.',
      'Troque de lado devagar, sem puxar o pescoço.',
    ],
  },
  abdominal_canivete: {
    idaComForca: true,
    fases: ['Suba braços e pernas', 'Desça devagar'],
    passos: [
      'Deite com o corpo esticado e os braços acima da cabeça.',
      'Suba o tronco e as pernas ao mesmo tempo.',
      'Desça devagar, sem bater os pés no chão.',
    ],
  },
  canoinha: {
    idaComForca: true,
    isometrico: true,
    fases: ['Segure firme', 'Segure firme'],
    passos: [
      'Deite e cole a lombar no chão.',
      'Tire os ombros e as pernas do chão, com os braços esticados para trás.',
      'Segure respirando. Muito difícil? Dobre os joelhos.',
    ],
  },
  prancha_alta: {
    idaComForca: true,
    isometrico: true,
    fases: ['Segure firme', 'Segure firme'],
    passos: [
      'Apoie as mãos no chão, embaixo dos ombros.',
      'Estique as pernas e deixe o corpo em linha reta.',
      'Segure com a barriga e os glúteos firmes, respirando.',
    ],
  },
  elevacao_pernas_barra: {
    idaComForca: true,
    fases: ['Suba as pernas', 'Desça devagar'],
    passos: [
      'Pendure na barra com as pernas esticadas.',
      'Suba as pernas até a altura do quadril.',
      'Desça devagar, sem balançar. Muito difícil? Dobre os joelhos.',
    ],
  },
  inclinacao_lateral_halter: {
    idaComForca: true,
    fases: ['Suba o tronco', 'Desça devagar'],
    passos: [
      'Segure um halter ao lado do corpo e deixe o outro braço solto.',
      'Desça para o lado do halter e suba até passar um pouco do meio.',
      'Volte devagar. Depois troque de lado.',
    ],
  },
  rotacao_cabo: {
    idaComForca: true,
    fases: ['Gire o tronco', 'Volte devagar'],
    passos: [
      'Fique de lado para a polia e segure o pegador na frente do peito.',
      'Gire o tronco para o lado oposto, com o quadril firme.',
      'Volte devagar. Depois faça para o outro lado.',
    ],
  },
  sustentacao_halteres: {
    idaComForca: true,
    isometrico: true,
    fases: ['Segure firme', 'Segure firme'],
    passos: [
      'Pegue um halter pesado em cada mão, com as costas retas.',
      'Fique em pé com o peito aberto e os ombros para baixo.',
      'Segure firme pelo tempo da série e devolva os halteres com cuidado.',
    ],
  },
  rosca_inversa_cabo: {
    idaComForca: true,
    fases: ['Dobre os cotovelos', 'Desça devagar'],
    passos: [
      'Segure a barra da polia baixa com as palmas para baixo.',
      'Suba sem mover os cotovelos nem dobrar os punhos.',
      'Desça devagar até quase esticar os braços.',
    ],
  },
  remada_alta_barra: {
    idaComForca: true,
    fases: ['Suba os cotovelos', 'Desça devagar'],
    passos: [
      'Segure a barra na frente das coxas, na largura dos ombros.',
      'Suba a barra perto do corpo até o peito, com os cotovelos para fora.',
      'Desça devagar até esticar os braços.',
    ],
  },
  encolhimento_smith: {
    idaComForca: true,
    fases: ['Suba os ombros', 'Desça devagar'],
    passos: [
      'Destrave a barra e fique em pé, com os braços esticados.',
      'Suba os ombros na direção das orelhas.',
      'Desça devagar, sem dobrar os cotovelos.',
    ],
  },
  abducao_em_pe: {
    idaComForca: true,
    fases: ['Abra a perna', 'Volte devagar'],
    passos: [
      'Fique em pé e segure em um apoio firme.',
      'Abra uma perna para o lado, sem inclinar o tronco.',
      'Volte devagar. Depois faça com a outra perna.',
    ],
  },
};
