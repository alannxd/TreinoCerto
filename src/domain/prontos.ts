// Planos e treinos prontos. A lista diz os exercícios e as séries; repetições e descanso vêm do objetivo da pessoa.
// As divisões são clássicas da musculação. A escolha dos exercícios é deste projeto e ainda não teve revisão profissional.
import { EXERCICIOS_POR_ID } from '../data/exercises';
import {
  calcularVolume, duracaoSegundos, exerciciosPermitidos, gerarPlano, montarObservacoes, PESADOS_PARA_LOMBAR, prescrever, validarPerfil,
} from './generator';
import { precisaCautela } from './saude';
import { AVULSO } from './treino';
import type { Equipamento, Exercicio, Nivel, Perfil, PlanoTreino, Sessao } from './types';

/** Exercício e número de séries. */
type Item = [id: string, series: number];

interface SessaoPronta {
  nome: string;
  itens: Item[];
}

/** Onde a pessoa consegue fazer: quem tem academia também faz os treinos de casa. */
const SERVE_PARA: Record<Equipamento, Equipamento[]> = {
  academia_completa: ['academia_completa', 'halteres', 'peso_corporal'],
  halteres: ['halteres', 'peso_corporal'],
  peso_corporal: ['peso_corporal'],
};

export interface PlanoPronto {
  id: string;
  nome: string;
  resumo: string;
  equipamento: Equipamento;
  /** Nível mínimo para o volume e os exercícios do plano. */
  nivel: Nivel;
  dias: number;
  /** Repetições fixas nos exercícios com barra. Pede carga alta: fica fechado para quem precisa de cautela. */
  repsFixas?: { reps: number; descansoSegundos: number };
  sessoes: SessaoPronta[];
}

export interface TreinoPronto {
  id: string;
  nome: string;
  resumo: string;
  equipamento: Equipamento;
  itens: Item[];
}

export const PLANOS_PRONTOS: PlanoPronto[] = [
  {
    id: 'maquinas_3x', nome: 'Primeiros passos', dias: 3, nivel: 'iniciante', equipamento: 'academia_completa',
    resumo: 'Corpo inteiro só com máquinas e cabos, que guiam o movimento. Dois treinos que se alternam.',
    sessoes: [
      { nome: 'Corpo inteiro', itens: [
        ['leg_press', 3], ['supino_maquina', 3], ['puxada_frente', 3], ['mesa_flexora', 2], ['elevacao_lateral', 2],
        ['panturrilha_maquina', 2], ['prancha', 2],
      ] },
      { nome: 'Corpo inteiro', itens: [
        ['leg_press_horizontal', 3], ['remada_maquina', 3], ['desenvolvimento_maquina', 2], ['cadeira_flexora', 2],
        ['voador', 2], ['elevacao_pelvica_maquina', 2], ['dead_bug', 2],
      ] },
    ],
  },
  {
    id: 'corpo_inteiro_2x', nome: 'Dois dias na semana', dias: 2, nivel: 'iniciante', equipamento: 'academia_completa',
    resumo: 'O essencial do corpo inteiro para quem tem pouco tempo na semana.',
    sessoes: [
      { nome: 'Corpo inteiro', itens: [
        ['leg_press', 4], ['supino_reto_halter', 4], ['remada_sentada_cabo', 4], ['mesa_flexora', 3],
        ['elevacao_lateral', 3], ['panturrilha_maquina', 3], ['prancha', 3],
      ] },
      { nome: 'Corpo inteiro', itens: [
        ['agachamento_goblet', 4], ['puxada_frente', 4], ['supino_inclinado_halter', 3], ['cadeira_flexora', 3],
        ['elevacao_pelvica', 3], ['rosca_martelo', 2], ['triceps_corda', 2], ['panturrilha_sentado', 3],
      ] },
    ],
  },
  {
    id: 'corpo_inteiro_3x', nome: 'Corpo inteiro', dias: 3, nivel: 'intermediario', equipamento: 'academia_completa',
    resumo: 'Três treinos diferentes, cada um com o corpo todo. Se faltar um dia, nenhum músculo fica para trás.',
    sessoes: [
      { nome: 'Corpo inteiro', itens: [
        ['agachamento_livre', 4], ['supino_reto_barra', 4], ['remada_sentada_cabo', 4], ['mesa_flexora', 3],
        ['elevacao_lateral', 3], ['rosca_direta_barra', 2], ['panturrilha_em_pe', 3],
      ] },
      { nome: 'Corpo inteiro', itens: [
        ['stiff_barra', 4], ['puxada_frente', 4], ['desenvolvimento_halter', 3], ['cadeira_extensora', 3],
        ['voador', 3], ['triceps_corda', 3], ['panturrilha_sentado', 3], ['abdominal_cabo', 3],
      ] },
      { nome: 'Corpo inteiro', itens: [
        ['leg_press', 4], ['supino_inclinado_halter', 4], ['remada_halter', 4], ['elevacao_pelvica_barra', 3],
        ['cadeira_flexora', 3], ['face_pull', 3], ['rosca_martelo', 2], ['panturrilha_leg_press', 3], ['prancha', 3],
      ] },
    ],
  },
  {
    id: 'cinco_por_cinco', nome: 'Força 5x5', dias: 3, nivel: 'intermediario', equipamento: 'academia_completa',
    resumo: 'Base em exercícios com barra, em séries de 5 repetições com descanso longo. Dois treinos que se alternam.',
    repsFixas: { reps: 5, descansoSegundos: 180 },
    sessoes: [
      { nome: 'Agachar e empurrar', itens: [
        ['agachamento_livre', 5], ['supino_reto_barra', 5], ['remada_sentada_cabo', 4], ['panturrilha_em_pe', 3], ['prancha', 3],
      ] },
      { nome: 'Puxar e empurrar', itens: [
        ['levantamento_terra', 3], ['desenvolvimento_barra', 5], ['puxada_frente', 4], ['leg_press', 3], ['dead_bug', 3],
      ] },
    ],
  },
  {
    id: 'superior_inferior_4x', nome: 'Superior e inferior', dias: 4, nivel: 'intermediario', equipamento: 'academia_completa',
    resumo: 'Dois dias para a parte de cima e dois para a de baixo. Cada músculo treina duas vezes.',
    sessoes: [
      { nome: 'Superior', itens: [
        ['supino_reto_barra', 4], ['remada_maquina', 4], ['desenvolvimento_halter', 3], ['puxada_triangulo', 3],
        ['rosca_direta_barra', 3], ['triceps_corda', 3],
      ] },
      { nome: 'Inferior', itens: [
        ['agachamento_livre', 4], ['mesa_flexora', 4], ['leg_press', 3], ['elevacao_pelvica_barra', 3],
        ['panturrilha_em_pe', 4], ['abdominal_cabo', 3],
      ] },
      { nome: 'Superior', itens: [
        ['puxada_frente', 4], ['supino_inclinado_halter', 4], ['remada_halter', 3], ['voador', 3],
        ['elevacao_lateral', 4], ['rosca_martelo', 3], ['triceps_testa', 3],
      ] },
      { nome: 'Inferior', itens: [
        ['stiff_barra', 4], ['hack_maquina', 4], ['cadeira_extensora', 3], ['cadeira_flexora', 3],
        ['panturrilha_sentado', 4], ['prancha', 3],
      ] },
    ],
  },
  {
    id: 'gluteos_pernas_4x', nome: 'Glúteos e pernas', dias: 4, nivel: 'intermediario', equipamento: 'academia_completa',
    resumo: 'Três dias com ênfase em glúteos e pernas e um dia para a parte de cima.',
    sessoes: [
      { nome: 'Glúteos', itens: [
        ['elevacao_pelvica_barra', 4], ['gluteo_maquina', 3], ['mesa_flexora', 3], ['cadeira_abdutora', 3], ['cadeira_extensora', 3],
        ['prancha', 3],
      ] },
      { nome: 'Superior', itens: [
        ['puxada_frente', 4], ['supino_reto_halter', 4], ['remada_sentada_cabo', 4], ['desenvolvimento_maquina', 3],
        ['elevacao_lateral', 3], ['rosca_martelo', 3], ['triceps_corda', 3],
      ] },
      { nome: 'Quadríceps', itens: [
        ['agachamento_smith', 4], ['afundo_halter', 3], ['cadeira_extensora', 3], ['cadeira_adutora', 3],
        ['panturrilha_maquina', 4], ['abdominal_maquina', 3],
      ] },
      { nome: 'Posterior e glúteos', itens: [
        ['stiff_halter', 4], ['elevacao_pelvica_maquina', 3], ['cadeira_flexora', 3],
        ['supino_maquina', 3], ['remada_maquina', 3], ['panturrilha_sentado', 3],
      ] },
    ],
  },
  {
    id: 'empurrar_puxar_pernas_6x', nome: 'Empurrar, puxar e pernas', dias: 6, nivel: 'avancado', equipamento: 'academia_completa',
    resumo: 'Peito, ombro e tríceps em um dia, costas e bíceps no outro, pernas no terceiro. Duas voltas por semana.',
    sessoes: [
      { nome: 'Empurrar', itens: [
        ['supino_reto_barra', 4], ['desenvolvimento_halter', 3], ['crossover', 3], ['elevacao_lateral', 3], ['triceps_corda', 3],
      ] },
      { nome: 'Puxar', itens: [
        ['puxada_frente', 4], ['remada_cavalinho', 4], ['face_pull', 2], ['rosca_direta_barra', 3], ['rosca_martelo', 3],
      ] },
      { nome: 'Pernas', itens: [
        ['agachamento_livre', 4], ['leg_press', 3], ['mesa_flexora', 4], ['elevacao_pelvica_barra', 3],
        ['panturrilha_em_pe', 4], ['abdominal_cabo', 4],
      ] },
      { nome: 'Empurrar', itens: [
        ['supino_inclinado_halter', 4], ['desenvolvimento_maquina', 3], ['voador', 3], ['elevacao_lateral_cabo', 3],
        ['triceps_cabo_cabeca', 3],
      ] },
      { nome: 'Puxar', itens: [
        ['remada_sentada_cabo', 4], ['puxada_supinada', 4], ['pulldown_braco_reto', 3], ['crucifixo_inverso_maquina', 2],
        ['rosca_inclinada_halter', 3], ['abdominal_infra', 4],
      ] },
      { nome: 'Pernas', itens: [
        ['stiff_barra', 4], ['hack_maquina', 4], ['cadeira_extensora', 3], ['cadeira_flexora', 3], ['elevacao_pelvica_maquina', 3],
        ['panturrilha_sentado', 4],
      ] },
    ],
  },
  {
    id: 'halteres_3x', nome: 'Halteres em casa', dias: 3, nivel: 'iniciante', equipamento: 'halteres',
    resumo: 'Corpo inteiro com um par de halteres e um banco.',
    sessoes: [
      { nome: 'Corpo inteiro', itens: [
        ['agachamento_goblet', 3], ['supino_reto_halter', 3], ['remada_halter', 3], ['elevacao_pelvica', 3],
        ['elevacao_lateral', 2], ['panturrilha_em_pe', 3], ['prancha', 2],
      ] },
      { nome: 'Corpo inteiro', itens: [
        ['stiff_halter', 3], ['desenvolvimento_halter', 3], ['remada_apoiada_halter', 3], ['subida_banco', 3],
        ['rosca_alternada_halter', 2], ['triceps_frances_halter', 2], ['dead_bug', 2],
      ] },
      { nome: 'Corpo inteiro', itens: [
        ['afundo_halter', 3], ['supino_inclinado_halter', 3], ['remada_curvada_halter', 3], ['flexora_deslizante', 3],
        ['crucifixo_inverso_halter', 2], ['panturrilha_unilateral', 3], ['abdominal_supra', 2],
      ] },
    ],
  },
  {
    id: 'halteres_4x', nome: 'Halteres, superior e inferior', dias: 4, nivel: 'intermediario', equipamento: 'halteres',
    resumo: 'Mais séries por músculo, sem sair de casa.',
    sessoes: [
      { nome: 'Superior', itens: [
        ['supino_reto_halter', 4], ['remada_halter', 4], ['desenvolvimento_halter', 3], ['rosca_alternada_halter', 3],
        ['triceps_frances_halter', 3],
      ] },
      { nome: 'Inferior', itens: [
        ['agachamento_goblet', 4], ['stiff_halter', 4], ['afundo_halter', 3],
        ['panturrilha_em_pe', 4], ['prancha', 3],
      ] },
      { nome: 'Superior', itens: [
        ['remada_apoiada_halter', 4], ['supino_inclinado_halter', 4], ['pullover_halter', 3], ['elevacao_lateral', 4],
        ['rosca_martelo', 3], ['triceps_coice_halter', 3],
      ] },
      { nome: 'Inferior', itens: [
        ['agachamento_sumo_halter', 4], ['elevacao_pelvica', 4], ['flexora_deslizante', 4], ['subida_banco', 3],
        ['panturrilha_unilateral', 4], ['abdominal_infra', 3],
      ] },
    ],
  },
  {
    id: 'sem_equipamento_3x', nome: 'Sem equipamento', dias: 3, nivel: 'iniciante', equipamento: 'peso_corporal',
    resumo: 'Corpo inteiro com o peso do corpo. As costas trabalham menos: para elas, uma barra firme ajuda muito.',
    sessoes: [
      { nome: 'Corpo inteiro', itens: [
        ['agachamento_corporal', 3], ['flexao_inclinada', 3], ['ponte_gluteos', 2], ['perdigueiro', 2],
        ['panturrilha_em_pe', 3], ['prancha', 2],
      ] },
      { nome: 'Corpo inteiro', itens: [
        ['subida_banco', 3], ['remada_invertida', 3], ['flexora_deslizante', 3], ['mergulho_banco', 3],
        ['dead_bug', 2],
      ] },
      { nome: 'Corpo inteiro', itens: [
        ['agachamento_parede', 3], ['flexao_joelhos', 3], ['elevacao_pelvica', 2], ['superman', 2],
        ['panturrilha_em_pe', 3], ['prancha_lateral', 2],
      ] },
    ],
  },
];

export const TREINOS_PRONTOS: TreinoPronto[] = [
  { id: 'peito_triceps', nome: 'Peito e tríceps', resumo: 'Empurrar com carga e terminar no cabo.', equipamento: 'academia_completa',
    itens: [['supino_reto_barra', 4], ['supino_inclinado_halter', 3], ['crossover', 3], ['triceps_corda', 3], ['triceps_testa', 3]] },
  { id: 'costas_biceps', nome: 'Costas e bíceps', resumo: 'Puxadas, remadas e duas roscas.', equipamento: 'academia_completa',
    itens: [['puxada_frente', 4], ['remada_sentada_cabo', 4], ['remada_halter', 3], ['rosca_direta_barra', 3], ['rosca_martelo', 3]] },
  { id: 'pernas', nome: 'Pernas completo', resumo: 'Frente, trás, glúteos e panturrilha.', equipamento: 'academia_completa',
    itens: [['agachamento_livre', 4], ['leg_press', 3], ['mesa_flexora', 4], ['elevacao_pelvica_barra', 3], ['panturrilha_em_pe', 4]] },
  { id: 'gluteos', nome: 'Glúteos', resumo: 'Elevação pélvica, coice e abdutores.', equipamento: 'academia_completa',
    itens: [['elevacao_pelvica_barra', 4], ['afundo_smith', 3], ['gluteo_maquina', 3], ['coice_cabo', 3], ['cadeira_abdutora', 3]] },
  { id: 'ombros', nome: 'Ombros completos', resumo: 'Parte da frente, do lado e de trás.', equipamento: 'academia_completa',
    itens: [['desenvolvimento_maquina', 4], ['elevacao_lateral', 4], ['crucifixo_inverso_maquina', 3], ['face_pull', 3], ['encolhimento_halter', 3]] },
  { id: 'bracos', nome: 'Só braços', resumo: 'Bíceps e tríceps, um depois do outro.', equipamento: 'academia_completa',
    itens: [['rosca_direta_barra', 3], ['triceps_barra_polia', 3], ['rosca_scott_maquina', 3], ['triceps_cabo_cabeca', 3], ['rosca_martelo', 2], ['triceps_maquina', 2]] },
  { id: 'so_maquinas', nome: 'Corpo inteiro nas máquinas', resumo: 'Para o dia em que você quer algo simples.', equipamento: 'academia_completa',
    itens: [['leg_press', 3], ['supino_maquina', 3], ['remada_maquina', 3], ['cadeira_flexora', 3], ['desenvolvimento_maquina', 2], ['abdominal_maquina', 2]] },
  { id: 'rapido_academia', nome: 'Rápido na academia', resumo: 'Três exercícios que pegam o corpo quase todo.', equipamento: 'academia_completa',
    itens: [['leg_press', 3], ['supino_reto_halter', 3], ['puxada_frente', 3]] },
  { id: 'halteres_corpo', nome: 'Corpo inteiro com halteres', resumo: 'Só halteres e um banco.', equipamento: 'halteres',
    itens: [['agachamento_goblet', 3], ['supino_reto_halter', 3], ['remada_halter', 3], ['stiff_halter', 3], ['elevacao_lateral', 3]] },
  { id: 'halteres_superior', nome: 'Superior com halteres', resumo: 'Peito, costas, ombros e braços.', equipamento: 'halteres',
    itens: [['supino_inclinado_halter', 4], ['remada_apoiada_halter', 4], ['elevacao_lateral', 3], ['rosca_alternada_halter', 3], ['triceps_frances_halter', 3]] },
  { id: 'casa_corpo', nome: 'Em casa, sem nada', resumo: 'Só o peso do corpo. Bom para viagem.', equipamento: 'peso_corporal',
    itens: [['agachamento_corporal', 3], ['flexao_bracos', 3], ['ponte_gluteos', 3], ['superman', 3], ['prancha', 3]] },
  { id: 'casa_pernas', nome: 'Pernas em casa', resumo: 'Pernas, glúteos e panturrilha sem carga.', equipamento: 'peso_corporal',
    itens: [['subida_banco', 3], ['agachamento_corporal', 3], ['flexora_deslizante', 3], ['ponte_gluteos', 3], ['panturrilha_em_pe', 3]] },
  { id: 'core', nome: 'Core', resumo: 'Abdômen e lombar no chão, sem equipamento.', equipamento: 'peso_corporal',
    itens: [['dead_bug', 3], ['prancha', 3], ['abdominal_infra', 3], ['prancha_lateral', 2], ['perdigueiro', 2]] },
];

export const servePara = (p: { equipamento: Equipamento }, perfil: Perfil) =>
  SERVE_PARA[perfil.equipamento].includes(p.equipamento);

export interface Troca {
  de: string;
  /** Ausente quando não há outra opção para a região: o exercício só sai. */
  para?: string;
}

/** O substituto trabalha o mesmo músculo principal e já respeita dores, equipamento e o que a pessoa não quer. */
function substituto(original: Exercicio, permitidos: Exercicio[], naSessao: string[], nivel: Nivel): Exercicio | undefined {
  const temPesado = naSessao.some((id) => PESADOS_PARA_LOMBAR.includes(id));
  const pontos = (e: Exercicio) =>
    (e.padrao === original.padrao ? 0 : 2) + (e.composto === original.composto ? 0 : 1) + (e.carga === original.carga ? 0 : 1) +
    (e.exigente && nivel !== 'avancado' ? 5 : 0) + (temPesado && PESADOS_PARA_LOMBAR.includes(e.id) ? 5 : 0);
  return permitidos
    .filter((e) => e.grupoPrimario === original.grupoPrimario && !naSessao.includes(e.id))
    .filter((e) => !(e.exigente && nivel === 'iniciante'))
    .sort((a, b) => pontos(a) - pontos(b))[0];
}

const LETRAS = 'ABCDEF';

function montarSessoes(
  prontas: SessaoPronta[], perfil: Perfil, fixas?: PlanoPronto['repsFixas'],
): { sessoes: Sessao[]; trocas: Troca[] } {
  const permitidos = exerciciosPermitidos(perfil);
  const trocas = new Map<string, Troca>();
  const sessoes = prontas.map(({ nome, itens }, ordem): Sessao => {
    const serve = (id: string) =>
      permitidos.some((e) => e.id === id) && !(perfil.nivel === 'iniciante' && EXERCICIOS_POR_ID[id].exigente);
    // Os que ficam já contam, para um substituto não repetir um exercício que vem depois.
    const naSessao = itens.map(([id]) => id).filter(serve);
    const exercicios = itens.flatMap(([id, series]) => {
      const original = EXERCICIOS_POR_ID[id];
      const usado = serve(id) ? original : substituto(original, permitidos, naSessao, perfil.nivel);
      if (usado !== original) trocas.set(`${id}:${usado?.id}`, { de: original.nome, para: usado?.nome });
      if (!usado) return [];
      if (usado !== original) naSessao.push(usado.id);
      const base = { ...prescrever(usado, perfil), series };
      if (!fixas || usado.carga !== 'barra_olimpica') return [base];
      return [{ ...base, repMin: fixas.reps, repMax: fixas.reps, descansoSegundos: fixas.descansoSegundos }];
    });
    return {
      id: `sessao-${ordem}`, nome: `Treino ${LETRAS[ordem]} - ${nome}`, ordem, exercicios,
      gruposAlvo: [...new Set(exercicios.map((e) => e.grupoPrimario))],
      duracaoEstimadaMin: Math.ceil(duracaoSegundos(exercicios) / 60),
    };
  });
  return { sessoes, trocas: [...trocas.values()] };
}

export type Montado<T> = { ok: true; valor: T; trocas: Troca[] } | { ok: false; motivo: string };

const POUCOS = 'Com suas dores, seu equipamento e o que você não quer fazer, sobram poucos exercícios deste treino.';
/** Se cair mais da metade de um treino, ele já não é o que o nome diz. */
const sobrou = (s: Sessao, itens: Item[]) => s.exercicios.length > itens.length / 2;

/** Monta o plano pronto para esta pessoa, ou diz por que ele não serve. Não muda nada salvo. */
export function montarPronto(pronto: PlanoPronto, perfil: Perfil, agora: Date = new Date()): Montado<PlanoTreino> {
  validarPerfil(perfil);
  if (!servePara(pronto, perfil)) return { ok: false, motivo: 'Este plano pede um equipamento que você não marcou no perfil.' };
  if (pronto.repsFixas && precisaCautela(perfil)) {
    return { ok: false, motivo: 'Este plano usa cargas altas, e o app não indica isso com a condição de saúde que você informou.' };
  }
  if (pronto.repsFixas && perfil.nivel === 'iniciante') {
    return { ok: false, motivo: 'Este plano usa cargas altas na barra livre. Aprenda os movimentos com um plano de iniciante antes.' };
  }
  const { sessoes, trocas } = montarSessoes(pronto.sessoes, perfil, pronto.repsFixas);
  if (!sessoes.every((s, i) => sobrou(s, pronto.sessoes[i].itens))) return { ok: false, motivo: POUCOS };
  // Se o plano tem menos treinos que dias, eles se repetem: a semana é a média das voltas.
  const voltas = pronto.dias / sessoes.length;
  const volume = calcularVolume(sessoes);
  for (const g of Object.keys(volume) as (keyof typeof volume)[]) volume[g] = Math.round(volume[g]! * voltas * 2) / 2;
  // Foco e complementos valem para o plano montado pelo app, não para este.
  const semEscolhas = { ...perfil, diasPorSemana: pronto.dias, prioridades: [], complementos: [] };
  return {
    ok: true, trocas,
    valor: {
      criadoEm: agora.toISOString(), objetivo: perfil.objetivo, nivel: perfil.nivel, prontoId: pronto.id,
      divisao: `${pronto.nome} ${pronto.dias}x`, sessoes, volumeSemanalPorGrupo: volume,
      observacoes: montarObservacoes(semEscolhas, volume, exerciciosPermitidos(perfil), sessoes, true),
    },
  };
}

/** Treino para um dia só. O plano continua na mesma posição. */
export function montarAvulso(pronto: TreinoPronto, perfil: Perfil): Montado<Sessao> {
  if (!servePara(pronto, perfil)) return { ok: false, motivo: 'Este treino pede um equipamento que você não marcou no perfil.' };
  const { sessoes: [sessao], trocas } = montarSessoes([{ nome: pronto.nome, itens: pronto.itens }], perfil);
  if (!sobrou(sessao, pronto.itens)) return { ok: false, motivo: POUCOS };
  const ordem = TREINOS_PRONTOS.indexOf(pronto) % LETRAS.length;
  return { ok: true, trocas, valor: { ...sessao, id: `${AVULSO}-${pronto.id}`, nome: `Treino Avulso - ${pronto.nome}`, ordem } };
}

export const planoProntoDe = (plano: PlanoTreino) => PLANOS_PRONTOS.find((p) => p.id === plano.prontoId);

/** Refaz o plano quando o perfil muda, mantendo o pronto que a pessoa escolheu, se ele ainda servir. */
export function refazerPlano(plano: PlanoTreino, perfil: Perfil): PlanoTreino {
  const pronto = planoProntoDe(plano);
  const montado = pronto && montarPronto(pronto, perfil);
  return montado?.ok ? montado.valor : gerarPlano(perfil);
}

/** Uma versão nova do app pode ter retirado um exercício. Aí o plano guardado é refeito com o mesmo perfil. */
export const planoComSumido = (plano: PlanoTreino) =>
  plano.sessoes.some((s) => s.exercicios.some((e) => !Object.hasOwn(EXERCICIOS_POR_ID, e.exercicioId)));
