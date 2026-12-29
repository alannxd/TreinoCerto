// Recordes pessoais: a melhor série de cada exercício, comparada só com as da própria pessoa.
import { medidaDe, valorDaSerie, type Medida } from './progresso';
import type { ExercicioFeito, SerieFeita, TreinoFeito } from './treino';

export interface Recorde {
  exercicioId: string;
  nome: string;
  serie: SerieFeita;
  /** A melhor série de antes. */
  anterior: SerieFeita;
}

/** A primeira das melhores séries: repetir a marca não muda a data dela. */
function melhorSerie(series: SerieFeita[], medida: Medida): { serie: SerieFeita; valor: number } | null {
  let melhor: { serie: SerieFeita; valor: number } | null = null;
  for (const serie of series) {
    const valor = valorDaSerie(serie, medida);
    if (valor !== null && (!melhor || valor > melhor.valor)) melhor = { serie, valor };
  }
  return melhor;
}

/** Séries de um exercício, da mais antiga para a mais nova. O histórico vem do mais novo para o mais antigo. */
const seriesDe = (historico: TreinoFeito[], exercicioId: string) =>
  [...historico].reverse().flatMap((t) =>
    t.exercicios.filter((e) => e.prescrito.exercicioId === exercicioId).flatMap((e) => e.series));

/** Compara séries novas com as de antes. A primeira vez de um exercício não é recorde, nem uma série com dor. */
function comparar(feito: ExercicioFeito, antes: SerieFeita[], novas: SerieFeita[]): Recorde | null {
  if (feito.parada === 'dor') return null;
  const { exercicioId, nome } = feito.prescrito;
  const medida = medidaDe(exercicioId);
  const anterior = melhorSerie(antes, medida);
  const nova = melhorSerie(novas, medida);
  if (!anterior || !nova || nova.valor <= anterior.valor) return null;
  return { exercicioId, nome, serie: nova.serie, anterior: anterior.serie };
}

/** Recorde da série que acabou de ser feita, contra os outros treinos e as séries de hoje. */
export function recordeDaUltimaSerie(historico: TreinoFeito[], feito: ExercicioFeito): Recorde | null {
  const antes = seriesDe(historico, feito.prescrito.exercicioId);
  if (antes.length === 0) return null;
  return comparar(feito, [...antes, ...feito.series.slice(0, -1)], feito.series.slice(-1));
}

/** Recordes de um treino, contra tudo que veio antes dele. No máximo um por exercício. */
export function recordesDoTreino(historico: TreinoFeito[], treino: TreinoFeito): Recorde[] {
  const antes = historico.filter((t) => t.inicioMs < treino.inicioMs);
  return treino.exercicios.flatMap((e) => comparar(e, seriesDe(antes, e.prescrito.exercicioId), e.series) ?? []);
}

export interface Vez {
  treinoId: string;
  em: number;
  series: SerieFeita[];
}

/** Melhor série e vezes em que o exercício foi feito, da mais nova para a mais antiga. */
export function historicoDoExercicio(
  historico: TreinoFeito[], exercicioId: string,
): { vezes: Vez[]; melhor: { serie: SerieFeita; em: number } | null } {
  const vezes = historico.flatMap((t) => {
    const series = t.exercicios.filter((e) => e.prescrito.exercicioId === exercicioId).flatMap((e) => e.series);
    return series.length > 0 ? [{ treinoId: t.id, em: t.inicioMs, series }] : [];
  });
  const melhor = melhorSerie(seriesDe(historico, exercicioId), medidaDe(exercicioId));
  const vez = melhor && vezes.find((v) => v.series.includes(melhor.serie));
  return { vezes, melhor: vez ? { serie: melhor.serie, em: vez.em } : null };
}
