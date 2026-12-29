// Aparelhos que podem faltar na academia e os exercícios que dependem deles.

export type Aparelho =
  | 'barra' | 'pulley' | 'maquinas_superior' | 'voador' | 'smith' | 'leg_press' | 'hack' | 'extensora' | 'flexora'
  | 'cadeira_flexora' | 'adutora_abdutora' | 'panturrilha_sentado' | 'panturrilha_maquina' | 'abdominal_maquina' | 'scott' | 'paralelas' | 'banco_lombar' | 'barra_fixa'
  | 'leg_press_horizontal' | 'graviton' | 'triceps_maquina' | 'pullover_maquina' | 'elevacao_lateral_maquina' | 'gluteo_maquina'
  | 'flexora_em_pe_maquina' | 'tronco_maquina' | 'apoio_joelhos' | 'banco_scott' | 'banco_declinado';

export const APARELHOS: { valor: Aparelho; rotulo: string; exercicios: string[] }[] = [
  {
    valor: 'barra',
    rotulo: 'Barra e anilhas',
    exercicios: [
      'supino_reto_barra', 'remada_curvada_barra', 'desenvolvimento_barra', 'rosca_direta_barra',
      'agachamento_livre', 'levantamento_terra', 'supino_inclinado_barra', 'triceps_testa', 'stiff_barra',
      'elevacao_pelvica_barra', 'rosca_punho', 'rosca_inversa', 'encolhimento_barra',
      'supino_declinado_barra', 'supino_fechado', 'agachamento_frontal', 'terra_sumo', 'rosca_punho_inversa', 'giro_russo',
      'remada_curvada_supinada', 'elevacao_frontal_anilha', 'triceps_frances_barra', 'afundo_barra', 'bom_dia_barra',
      'remada_alta_barra', 'rosca_scott_barra',
    ],
  },
  { valor: 'pulley', rotulo: 'Polia (cabos)', exercicios: [
    'puxada_frente', 'remada_sentada_cabo', 'triceps_corda', 'crossover', 'puxada_triangulo', 'pulldown_braco_reto',
    'face_pull', 'rosca_cabo', 'triceps_barra_polia', 'coice_cabo', 'abdominal_cabo', 'adutor_cabo',
    'crossover_baixo', 'puxada_supinada', 'remada_unilateral_cabo', 'elevacao_lateral_cabo', 'rosca_corda', 'triceps_cabo_cabeca',
    'flexora_em_pe', 'pallof', 'abducao_cabo',
    'crossover_medio', 'remada_sentada_aberta', 'puxada_unilateral', 'pulldown_corda', 'elevacao_frontal_cabo', 'crucifixo_inverso_cabo',
    'rosca_unilateral_cabo', 'rosca_polia_alta', 'triceps_unilateral_cabo', 'triceps_supinado_polia', 'triceps_coice_cabo',
    'rotacao_cabo', 'rosca_inversa_cabo',
  ] },
  {
    valor: 'maquinas_superior', rotulo: 'Máquinas de supino, remada e ombro',
    exercicios: ['supino_maquina', 'remada_maquina', 'remada_cavalinho', 'desenvolvimento_maquina', 'supino_inclinado_maquina', 'puxada_maquina', 'remada_cavalinho_apoiada'],
  },
  {
    valor: 'panturrilha_maquina', rotulo: 'Panturrilha em pé', exercicios: ['panturrilha_maquina'],
  },
  {
    valor: 'abdominal_maquina', rotulo: 'Abdominal na máquina', exercicios: ['abdominal_maquina'],
  },
  { valor: 'voador', rotulo: 'Voador', exercicios: ['voador', 'crucifixo_inverso_maquina'] },
  { valor: 'smith', rotulo: 'Smith', exercicios: [
    'agachamento_smith', 'supino_smith', 'supino_inclinado_smith', 'desenvolvimento_smith', 'afundo_smith', 'panturrilha_smith',
    'remada_smith', 'stiff_smith', 'encolhimento_smith',
  ] },
  { valor: 'leg_press', rotulo: 'Leg press', exercicios: ['leg_press', 'panturrilha_leg_press'] },
  { valor: 'leg_press_horizontal', rotulo: 'Leg press horizontal', exercicios: ['leg_press_horizontal'] },
  { valor: 'hack', rotulo: 'Hack', exercicios: ['hack_maquina'] },
  { valor: 'extensora', rotulo: 'Cadeira extensora', exercicios: ['cadeira_extensora', 'extensora_unilateral'] },
  { valor: 'flexora', rotulo: 'Mesa flexora', exercicios: ['mesa_flexora', 'mesa_flexora_unilateral'] },
  { valor: 'cadeira_flexora', rotulo: 'Cadeira flexora', exercicios: ['cadeira_flexora'] },
  { valor: 'adutora_abdutora', rotulo: 'Adutora e abdutora', exercicios: ['cadeira_adutora', 'cadeira_abdutora'] },
  { valor: 'panturrilha_sentado', rotulo: 'Panturrilha sentado', exercicios: ['panturrilha_sentado'] },
  { valor: 'scott', rotulo: 'Scott na máquina', exercicios: ['rosca_scott_maquina'] },
  { valor: 'banco_scott', rotulo: 'Banco Scott', exercicios: ['rosca_scott_barra', 'rosca_scott_halter'] },
  { valor: 'banco_declinado', rotulo: 'Banco declinado', exercicios: ['supino_declinado_barra', 'supino_declinado_halter'] },
  { valor: 'paralelas', rotulo: 'Paralelas', exercicios: ['paralelas', 'paralelas_peito'] },
  { valor: 'graviton', rotulo: 'Graviton (barra e paralelas com ajuda)', exercicios: ['barra_fixa_assistida', 'paralelas_assistida'] },
  { valor: 'triceps_maquina', rotulo: 'Tríceps e mergulho na máquina', exercicios: ['triceps_maquina', 'mergulho_maquina'] },
  { valor: 'pullover_maquina', rotulo: 'Pullover na máquina', exercicios: ['pullover_maquina'] },
  { valor: 'elevacao_lateral_maquina', rotulo: 'Elevação lateral na máquina', exercicios: ['elevacao_lateral_maquina'] },
  { valor: 'gluteo_maquina', rotulo: 'Glúteo e elevação pélvica na máquina', exercicios: ['gluteo_maquina', 'elevacao_pelvica_maquina'] },
  { valor: 'flexora_em_pe_maquina', rotulo: 'Flexora em pé', exercicios: ['flexora_em_pe_maquina'] },
  { valor: 'tronco_maquina', rotulo: 'Lombar e rotação de tronco na máquina', exercicios: ['lombar_maquina', 'rotacao_tronco_maquina'] },
  { valor: 'apoio_joelhos', rotulo: 'Apoio para elevação de joelhos', exercicios: ['elevacao_joelhos_apoio'] },
  { valor: 'banco_lombar', rotulo: 'Banco lombar', exercicios: ['extensao_lombar'] },
  { valor: 'barra_fixa', rotulo: 'Barra fixa', exercicios: ['barra_fixa', 'barra_fixa_supinada', 'remada_invertida', 'elevacao_joelhos_barra', 'elevacao_pernas_barra'] },
];

export const exerciciosSemAparelho = (faltando: Aparelho[] = []): string[] =>
  APARELHOS.filter((a) => faltando.includes(a.valor)).flatMap((a) => a.exercicios);
