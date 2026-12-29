// Tipos centrais do domínio do TreinoCerto.
// Tudo aqui é lógica pura, sem React e sem banco: fácil de testar.
import type { Aparelho } from '../data/aparelhos';

/** Grupos musculares usados para distribuir volume e montar divisões. */
export type GrupoMuscular =
  | 'peito'
  | 'costas'
  | 'ombros'
  | 'biceps'
  | 'triceps'
  | 'quadriceps'
  | 'posterior' // posterior de coxa (isquiotibiais)
  | 'gluteos'
  | 'panturrilha'
  | 'core'
  // Complementos: só entram no plano se a pessoa pedir.
  | 'antebraco'
  | 'trapezio'
  | 'lombar'
  | 'adutores'
  | 'abdutores';

/** Padrão de movimento, usado para equilibrar empurrar/puxar e evitar repetição. */
export type PadraoMovimento =
  | 'empurrar_horizontal'
  | 'empurrar_vertical'
  | 'puxar_horizontal'
  | 'puxar_vertical'
  | 'agachamento'
  | 'dobradica' // hinge (levantamento terra, stiff)
  | 'core'
  | 'panturrilha';

/** O que a pessoa tem disponível para treinar. */
export type Equipamento =
  | 'academia_completa'
  | 'halteres' // halteres + banco em casa
  | 'peso_corporal';

export type Objetivo =
  | 'hipertrofia'
  | 'forca'
  | 'emagrecimento'
  | 'resistencia'
  | 'condicionamento';

export type Nivel = 'iniciante' | 'intermediario' | 'avancado';

export type Sexo = 'masculino' | 'feminino' | 'outro';

/** Restrições que removem exercícios perigosos para aquela articulação. */
export type Restricao = 'joelho' | 'ombro' | 'lombar' | 'cotovelo' | 'punho' | 'quadril';

/** O que o número da carga representa no registro. */
export type TipoDeCarga =
  | 'barra_olimpica' // conta o peso da barra
  | 'barra' // barras menores, de peso variado
  | 'halteres' // um em cada mão: anota o peso de um
  | 'halter' // um só
  | 'aparelho'
  | 'corpo'; // só o que for somado ao peso do corpo

/** Um exercício no banco de dados do app. */
export interface Exercicio {
  id: string;
  nome: string;
  grupoPrimario: GrupoMuscular;
  gruposSecundarios: GrupoMuscular[];
  padrao: PadraoMovimento;
  /** Composto trabalha vários grupos; isolado, um só. Compostos têm prioridade quando o tempo é curto. */
  composto: boolean;
  /** Pede força ou equilíbrio que iniciantes costumam não ter. O gerador deixa por último para eles. */
  exigente?: boolean;
  /** Parte do músculo que mais trabalha, quando ajuda a escolher. */
  regiao?: string;
  /** Equipamentos em que o exercício pode ser feito. */
  equipamento: Equipamento[];
  carga: TipoDeCarga;
  /** Articulações que este exercício estressa; se a pessoa marcou a restrição, ele é cortado. */
  contraindicacoes: Restricao[];
  /** Dica curta de execução, mostrada durante o treino. */
  dica: string;
  /** Como a série é medida. Ausente significa repetições. */
  unidade?: Unidade;
}

/** Medida de uma série: repetições ou tempo sustentado (isometria). */
export type Unidade = 'repeticoes' | 'segundos';

/** Há quanto tempo a pessoa treina com regularidade. */
export type Experiencia = 'nunca' | 'ate_6_meses' | 'de_6_meses_a_2_anos' | 'mais_2_anos';

/** Há quanto tempo está sem treinar. */
export type Pausa = 'treinando' | 'ate_1_mes' | 'de_1_a_6_meses' | 'mais_6_meses';

/** Como a pessoa sentiu a série. */
export type Esforco = 'facil' | 'bom' | 'dificil';

export type CondicaoSaude = 'coracao' | 'dor_peito' | 'tontura' | 'gravidez' | 'outra';

export interface Saude {
  condicoes: CondicaoSaude[];
  /** A pessoa confirmou que um médico liberou a musculação. */
  liberacaoMedica: boolean;
  respondidoEm: string;
}

/** Perfil preenchido pela pessoa no onboarding. */
export interface Perfil {
  nome: string;
  idade: number;
  sexo: Sexo;
  alturaCm: number;
  pesoKg: number;
  objetivo: Objetivo;
  nivel: Nivel;
  diasPorSemana: number; // 2 a 6
  minutosPorTreino: number; // 30 a 120
  equipamento: Equipamento;
  restricoes: Restricao[];
  /** Exercícios que a pessoa trocou para sempre. */
  exerciciosEvitados?: string[];
  /** Ausente até a pessoa responder a triagem. */
  saude?: Saude;
  experiencia?: Experiencia;
  pausa?: Pausa;
  /** Até 2 músculos que recebem mais séries. */
  prioridades?: GrupoMuscular[];
  /** Grupos complementares que a pessoa quer no plano. */
  complementos?: GrupoMuscular[];
  aparelhosFaltando?: Aparelho[];
  /** Carga e repetições que a pessoa já faz, por exercício. */
  cargasConhecidas?: Record<string, { kg: number; reps: number }>;
}

/** Um exercício já prescrito dentro de uma sessão (com séries, reps, descanso). */
export interface ExercicioPrescrito {
  exercicioId: string;
  nome: string;
  grupoPrimario: GrupoMuscular;
  series: number;
  /** Define se repMin/repMax são repetições ou segundos. */
  unidade: Unidade;
  repMin: number;
  repMax: number;
  descansoSegundos: number;
  /** Repetições de reserva alvo (quantas faltam para a falha). */
  rirAlvo: number;
  dica: string;
}

/** Uma sessão de treino (um dia). */
export interface Sessao {
  id: string;
  nome: string; // ex.: "Treino A - Superior"
  ordem: number; // 0..n, ordem na semana
  gruposAlvo: GrupoMuscular[];
  exercicios: ExercicioPrescrito[];
  duracaoEstimadaMin: number;
}

/** O plano semanal completo gerado para a pessoa. */
export interface PlanoTreino {
  criadoEm: string; // ISO date
  objetivo: Objetivo;
  nivel: Nivel;
  /** Plano pronto escolhido pela pessoa. Ausente quando o app montou o plano. */
  prontoId?: string;
  divisao: string; // ex.: "Superior/Inferior 4x"
  sessoes: Sessao[];
  /** Volume semanal real por grupo (nº de séries), para conferência. */
  volumeSemanalPorGrupo: Partial<Record<GrupoMuscular, number>>;
  observacoes: string[];
}
