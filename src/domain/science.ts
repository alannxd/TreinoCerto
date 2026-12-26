// Parâmetros de treino baseados em evidência.
// Cada regra abaixo cita uma fonte de docs/FONTES.md.
// IMPORTANTE: estes são valores de diretrizes gerais para adultos saudáveis.
// O app não substitui avaliação médica nem de profissional de educação física.

import { Nivel, Objetivo, GrupoMuscular } from './types';

/**
 * Séries semanais ALVO por grupo muscular, por nível.
 * Base: meta-análise de volume mostra relação dose-resposta; ~10+ séries/semana
 * por grupo favorece hipertrofia; iniciante responde bem a menos. [F1]
 */
export const VOLUME_SEMANAL_ALVO: Record<Nivel, { min: number; max: number }> = {
  iniciante: { min: 6, max: 10 },
  intermediario: { min: 10, max: 16 },
  avancado: { min: 14, max: 20 },
};

/**
 * Frequência alvo: quantas vezes por semana cada grupo é treinado.
 * Base: a diretriz ACSM 2026 recomenda ao menos 2x/semana. Com volume igualado,
 * a frequência em si parece importar pouco; 2x ajuda a distribuir as séries. [F2][F8]
 */
export const FREQUENCIA_ALVO_POR_GRUPO = 2;

/**
 * Faixa de repetições e descanso por objetivo.
 * - Força: cargas altas, poucas reps, descanso longo. [F3]
 * - Hipertrofia: faixa média; descanso de 2+ min em compostos melhora o volume. [F3][F4]
 * - Resistência muscular: reps altas, descanso curto. [F3]
 * Emagrecimento e condicionamento usam base de hipertrofia com descanso menor,
 * porque a perda de gordura depende sobretudo do déficit calórico, não do estilo
 * de treino; manter músculo com treino de força é a prioridade. [F5]
 */
export interface PrescricaoObjetivo {
  repMin: number;
  repMax: number;
  descansoCompostoSeg: number;
  descansoIsoladoSeg: number;
  rirAlvo: number; // repetições de reserva (quanto falta para a falha)
}

export const PRESCRICAO_POR_OBJETIVO: Record<Objetivo, PrescricaoObjetivo> = {
  forca: { repMin: 3, repMax: 6, descansoCompostoSeg: 210, descansoIsoladoSeg: 150, rirAlvo: 2 },
  hipertrofia: { repMin: 6, repMax: 12, descansoCompostoSeg: 120, descansoIsoladoSeg: 90, rirAlvo: 2 },
  resistencia: { repMin: 15, repMax: 20, descansoCompostoSeg: 60, descansoIsoladoSeg: 45, rirAlvo: 3 },
  emagrecimento: { repMin: 8, repMax: 15, descansoCompostoSeg: 90, descansoIsoladoSeg: 60, rirAlvo: 2 },
  condicionamento: { repMin: 10, repMax: 15, descansoCompostoSeg: 75, descansoIsoladoSeg: 60, rirAlvo: 2 },
};

/**
 * Esforço: parar a maioria das séries 1 a 3 repetições antes da falha (RIR 1-3).
 * Em média, ir até a falha não mostrou vantagem clara. [F6][F8]
 */
export const RIR_MIN = 1;
export const RIR_MAX = 3;

/**
 * Progressão de carga (progressão dupla):
 * ao atingir o topo da faixa de reps em todas as séries, aumente a carga e volte
 * ao fundo da faixa. Incremento sugerido por tipo de exercício. [F7]
 */
export const INCREMENTO_CARGA = {
  compostoKg: 2.5, // agachamento, supino, terra, remada
  compostoHalterKg: 2, // por halter: pares costumam variar de 2 em 2 kg
  isoladoKg: 1.0, // rosca, elevação lateral
};

/** Nomes legíveis dos grupos musculares, para a interface. */
export const NOME_GRUPO: Record<GrupoMuscular, string> = {
  peito: 'Peito',
  costas: 'Costas',
  ombros: 'Ombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  quadriceps: 'Quadríceps',
  posterior: 'Posterior de coxa',
  gluteos: 'Glúteos',
  panturrilha: 'Panturrilha',
  core: 'Core',
  antebraco: 'Antebraço',
  trapezio: 'Trapézio',
  lombar: 'Lombar',
  adutores: 'Adutores',
  abdutores: 'Abdutores',
};

/**
 * Já trabalham de forma indireta nos exercícios principais, então não têm meta
 * semanal própria e só entram no plano quando a pessoa pede. Escolha prática.
 */
export const COMPLEMENTARES: GrupoMuscular[] = ['antebraco', 'trapezio', 'lombar', 'adutores', 'abdutores'];
export const GRUPOS_PRINCIPAIS = (Object.keys(NOME_GRUPO) as GrupoMuscular[]).filter((g) => !COMPLEMENTARES.includes(g));
