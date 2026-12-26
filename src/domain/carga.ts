// Sugestões de carga. O app sugere e a pessoa decide: nada muda sozinho.
import { INCREMENTO_CARGA } from './science';
import type { ExercicioNoTreino, SerieFeita, TreinoFeito } from './treino';
import type { Exercicio, ExercicioPrescrito, Pausa, Perfil } from './types';

export interface SugestaoCarga {
  tipo: 'subir' | 'descer';
  cargaKg: number;
  motivo: string;
}

export const usaHalter = (e: Exercicio) => e.carga === 'halteres' || e.carga === 'halter';

/** Menor mudança de carga que costuma existir na prática. */
export function passoDeCarga(e: Exercicio): number {
  if (!e.composto) return INCREMENTO_CARGA.isoladoKg;
  return usaHalter(e) ? INCREMENTO_CARGA.compostoHalterKg : INCREMENTO_CARGA.compostoKg;
}

export const BARRA_KG = 20;
const ANILHAS_KG = [25, 20, 15, 10, 5, 2.5, 1.25];

/** Exercícios feitos com a barra olímpica. A rosca usa barras menores, que variam. */
export const usaBarraOlimpica = (e: Exercicio) => e.carga === 'barra_olimpica';

/** Anilhas de um lado da barra, da maior para a menor. Null se a carga é menor que a barra. */
export function anilhasPorLado(kg: number): { anilhas: number[]; sobra: number } | null {
  if (kg < BARRA_KG) return null;
  let falta = (kg - BARRA_KG) / 2;
  const anilhas: number[] = [];
  for (const a of ANILHAS_KG) {
    while (falta >= a - 1e-9) {
      anilhas.push(a);
      falta -= a;
    }
  }
  return { anilhas, sobra: Math.max(0, Math.round(falta * 100) / 100) };
}

const paraBaixo = (kg: number, passo: number) => Math.floor(kg / passo) * passo;

/** Um passo, ou cerca de 10% quando a carga já é alta. */
const salto = (kg: number, passo: number) => Math.max(passo, paraBaixo(kg * 0.1, passo));

/** Fórmula de Epley. Serve para comparar séries, não para medir a força máxima real. */
export const forcaEstimada = (kg: number, reps: number) => kg * (1 + reps / 30);

// Margens de segurança práticas, não valores de estudo.
const FATOR_PAUSA: Record<Pausa, number> = { treinando: 1, ate_1_mes: 0.9, de_1_a_6_meses: 0.8, mais_6_meses: 0.6 };

/** Primeira carga, a partir do que a pessoa informou no cadastro. Zero quando não sabemos. */
export function cargaInicial(e: Exercicio, p: ExercicioPrescrito, perfil?: Perfil): number {
  const conhecida = perfil?.cargasConhecidas?.[e.id];
  if (!conhecida || p.unidade === 'segundos') return 0;
  const alvo = forcaEstimada(conhecida.kg, conhecida.reps) / (1 + (p.repMax + p.rirAlvo) / 30);
  const segura = Math.min(alvo, conhecida.kg) * FATOR_PAUSA[perfil.pausa ?? 'treinando'];
  return paraBaixo(segura, passoDeCarga(e));
}

const media = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;

/** Piorou: mesma carga ou menor, com desempenho menor. Subir a carga e fazer menos repetições é normal. */
function piorou(depois: SerieFeita[], antes: SerieFeita[]): boolean {
  const n = Math.min(depois.length, antes.length);
  const [a, b] = [depois.slice(0, n), antes.slice(0, n)];
  const nota = (l: SerieFeita[]) => media(l.map((s) => forcaEstimada(s.cargaKg, s.reps)));
  return media(a.map((s) => s.cargaKg)) <= media(b.map((s) => s.cargaKg)) && nota(a) < nota(b);
}

/** Sugestão para o começo do exercício, olhando os treinos anteriores (do mais novo para o mais antigo). */
export function sugerirCarga(e: Exercicio, p: ExercicioPrescrito, historico: TreinoFeito[]): SugestaoCarga | null {
  if (p.unidade === 'segundos') return null;
  const vezes = historico.flatMap((t) =>
    t.exercicios.filter((x) => x.prescrito.exercicioId === e.id && x.series.length > 0));
  if (vezes.length === 0) return null;
  const [ultima] = vezes;
  const kg = ultima.series.at(-1)!.cargaKg;
  if (kg === 0) return null;
  const passo = passoDeCarga(e);
  const menor = Math.max(passo, kg - salto(kg, passo));

  if (ultima.parada === 'dor') {
    return menor < kg ? { tipo: 'descer', cargaKg: menor, motivo: 'Você sentiu dor da última vez.' } : null;
  }
  const bateuTopo = ultima.series.length >= p.series &&
    ultima.series.every((s) => s.reps >= p.repMax && s.cargaKg >= kg && s.esforco !== 'dificil');
  if (bateuTopo) {
    return {
      tipo: 'subir', cargaKg: kg + passo, motivo: `Você fez ${p.repMax} repetições ou mais em todas as séries.`,
    };
  }
  if (
    menor < kg && vezes.length >= 3 &&
    piorou(vezes[0].series, vezes[1].series) && piorou(vezes[1].series, vezes[2].series)
  ) {
    return { tipo: 'descer', cargaKg: menor, motivo: 'Seu desempenho caiu dois treinos seguidos.' };
  }
  return null;
}

/** Sugestão para a próxima série, conforme a pessoa sentiu a última. */
export function sugerirProximaSerie(e: Exercicio, x: ExercicioNoTreino): SugestaoCarga | null {
  const s = x.series.at(-1);
  if (!s || s.cargaKg === 0 || x.prescrito.unidade === 'segundos') return null;
  const passo = passoDeCarga(e);
  const primeiraVez = x.repsAnteriores.length === 0;
  if (s.esforco === 'facil' && s.reps >= (primeiraVez ? x.prescrito.repMin : x.prescrito.repMax)) {
    const mais = primeiraVez ? salto(s.cargaKg, passo) : passo;
    return { tipo: 'subir', cargaKg: s.cargaKg + mais, motivo: 'A última série foi fácil.' };
  }
  if (s.esforco === 'dificil' && s.reps < x.prescrito.repMin) {
    const cargaKg = Math.max(passo, s.cargaKg - salto(s.cargaKg, passo));
    if (cargaKg < s.cargaKg) {
      return { tipo: 'descer', cargaKg, motivo: `Ficou abaixo de ${x.prescrito.repMin} repetições.` };
    }
  }
  return null;
}
