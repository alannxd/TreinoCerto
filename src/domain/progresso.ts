// Contas do calendário e dos gráficos. Lógica pura, a partir do histórico.
import { EXERCICIOS_POR_ID } from '../data/exercises';
import { forcaEstimada } from './carga';
import { NOME_GRUPO } from './science';
import { resumir, type SerieFeita, type TreinoFeito } from './treino';
import type { GrupoMuscular, Perfil, PlanoTreino } from './types';

export interface Peso {
  em: number;
  kg: number;
}

export interface Ponto {
  em: number;
  valor: number;
}

export interface Semana {
  inicioMs: number;
  /** Dias diferentes com treino. */
  dias: number;
  cargaKg: number;
}

export function inicioDoDia(ms: number): number {
  return new Date(ms).setHours(0, 0, 0, 0);
}

/** Soma dias pelo calendário, para o horário de verão nunca deslocar a data. */
export function somarDias(ms: number, dias: number): number {
  const d = new Date(ms);
  d.setDate(d.getDate() + dias);
  return d.getTime();
}

/** A semana começa na segunda-feira. */
export function inicioDaSemana(ms: number): number {
  const dia = inicioDoDia(ms);
  return somarDias(dia, -((new Date(dia).getDay() + 6) % 7));
}

/** Treinos agrupados pelo dia em que começaram. */
export function porDia(historico: TreinoFeito[]): Map<number, TreinoFeito[]> {
  const dias = new Map<number, TreinoFeito[]>();
  for (const t of historico) {
    const dia = inicioDoDia(t.inicioMs);
    dias.set(dia, [...(dias.get(dia) ?? []), t]);
  }
  return dias;
}

/** Dias do mês em linhas de 7, de segunda a domingo. Null completa a primeira e a última linha. */
export function gradeDoMes(ano: number, mes: number): (number | null)[][] {
  const vazios = (new Date(ano, mes, 1).getDay() + 6) % 7;
  const total = new Date(ano, mes + 1, 0).getDate();
  const casas: (number | null)[] = [
    ...Array<null>(vazios).fill(null),
    ...Array.from({ length: total }, (_, i) => new Date(ano, mes, i + 1).getTime()),
  ];
  while (casas.length % 7 !== 0) casas.push(null);
  return Array.from({ length: casas.length / 7 }, (_, i) => casas.slice(i * 7, i * 7 + 7));
}

/** Da primeira semana com treino até a atual, no máximo `maximo` semanas. A última é a atual, ainda aberta. */
export function semanas(historico: TreinoFeito[], agora: number, maximo = 8): Semana[] {
  if (historico.length === 0) return [];
  const primeira = inicioDaSemana(Math.min(...historico.map((t) => t.inicioMs)));
  const lista: Semana[] = [];
  let inicioMs = inicioDaSemana(agora);
  while (lista.length < maximo && inicioMs >= primeira) {
    const fim = somarDias(inicioMs, 7);
    const treinos = historico.filter((t) => t.inicioMs >= inicioMs && t.inicioMs < fim);
    lista.unshift({
      inicioMs,
      dias: porDia(treinos).size,
      cargaKg: treinos.reduce((n, t) => n + resumir(t).cargaTotalKg, 0),
    });
    inicioMs = somarDias(inicioMs, -7);
  }
  return lista;
}

/** Séries feitas por músculo num período. Músculo que só ajuda conta meia série, como no plano. */
export function seriesPorMusculo(historico: TreinoFeito[], desde: number): Record<GrupoMuscular, number> {
  const series = Object.fromEntries(Object.keys(NOME_GRUPO).map((g) => [g, 0])) as Record<GrupoMuscular, number>;
  for (const t of historico) {
    if (t.inicioMs < desde) continue;
    for (const e of t.exercicios) {
      series[e.prescrito.grupoPrimario] += e.series.length;
      for (const g of EXERCICIOS_POR_ID[e.prescrito.exercicioId]?.gruposSecundarios ?? []) {
        series[g] += e.series.length * 0.5;
      }
    }
  }
  return series;
}

export type Medida = 'kg' | 'reps' | 'segundos';

/** Com o peso do corpo não há carga total conhecida, então a evolução é medida em repetições. */
export function medidaDe(exercicioId: string): Medida {
  const e = EXERCICIOS_POR_ID[exercicioId];
  if (e?.unidade === 'segundos') return 'segundos';
  return !e || e.carga === 'corpo' || e.equipamento.includes('peso_corporal') ? 'reps' : 'kg';
}

/** Nota de uma série para comparar com outras do mesmo exercício. Null se ela não serve para comparar. */
export function valorDaSerie(s: SerieFeita, medida: Medida): number | null {
  if (s.reps <= 0 || (medida === 'kg' && s.cargaKg <= 0)) return null;
  return Math.round((medida === 'kg' ? forcaEstimada(s.cargaKg, s.reps) : s.reps) * 10) / 10;
}

/** Melhor série de cada treino, do mais antigo para o mais novo. */
export function evolucao(historico: TreinoFeito[], exercicioId: string): Ponto[] {
  const medida = medidaDe(exercicioId);
  return historico
    .flatMap((t) => {
      const valores = t.exercicios
        .filter((e) => e.prescrito.exercicioId === exercicioId)
        .flatMap((e) => e.series)
        .flatMap((s) => valorDaSerie(s, medida) ?? []);
      return valores.length === 0 ? [] : [{ em: t.inicioMs, valor: Math.max(...valores) }];
    })
    .sort((a, b) => a.em - b.em);
}

/** Exercícios com registro: primeiro os que têm carga, e entre eles os feitos em mais treinos. */
export function exerciciosComEvolucao(historico: TreinoFeito[]): { id: string; nome: string; vezes: number }[] {
  const vistos = new Map<string, string>();
  for (const t of historico) {
    for (const e of t.exercicios) {
      if (!vistos.has(e.prescrito.exercicioId)) vistos.set(e.prescrito.exercicioId, e.prescrito.nome);
    }
  }
  return [...vistos]
    .map(([id, nome]) => ({ id, nome, vezes: evolucao(historico, id).length }))
    .filter((e) => e.vezes > 0)
    .sort((a, b) => Number(medidaDe(b.id) === 'kg') - Number(medidaDe(a.id) === 'kg') || b.vezes - a.vezes || a.nome.localeCompare(b.nome));
}

/** Divisões redondas para um eixo, sempre cobrindo os valores. */
export function eixo(min: number, max: number, divisoes = 3): number[] {
  const vao = Math.max(max - min, max * 0.02, 1);
  const bruto = vao / divisoes;
  const base = 10 ** Math.floor(Math.log10(bruto));
  const passo = [1, 2, 2.5, 5, 10].map((m) => m * base).find((p) => p >= bruto) ?? base * 10;
  const primeiro = Math.floor(min / passo);
  const ultimo = Math.max(primeiro + 1, Math.ceil(max / passo));
  return Array.from({ length: ultimo - primeiro + 1 }, (_, i) => Math.round((primeiro + i) * passo * 100) / 100);
}

const DIAS_SEM_PERGUNTAR = 14;

/**
 * Duas semanas completas seguidas abaixo do planejado: sugere um plano do tamanho da rotina real.
 * Semanas sem nenhum treino não contam, porque podem ser férias ou doença.
 */
export function sugerirDias(
  perfil: Perfil, plano: PlanoTreino, historico: TreinoFeito[], agora: number, recusadoEm = 0,
): number | null {
  if (agora < somarDias(recusadoEm, DIAS_SEM_PERGUNTAR)) return null;
  const atual = inicioDaSemana(agora);
  const desde = somarDias(atual, -14);
  if (Date.parse(plano.criadoEm) >= somarDias(desde, 1)) return null;
  const feitas = [desde, somarDias(atual, -7)].map((inicio) => {
    const fim = somarDias(inicio, 7);
    return porDia(historico.filter((t) => t.inicioMs >= inicio && t.inicioMs < fim)).size;
  });
  if (feitas.some((n) => n === 0 || n >= perfil.diasPorSemana)) return null;
  const novo = Math.max(2, ...feitas);
  return novo < perfil.diasPorSemana ? novo : null;
}

const TREINOS_PARA_LEMBRAR = 8;
const DIAS_ENTRE_COPIAS = 30;

/** Hora de lembrar da cópia: há treinos que só existem neste aparelho, e faz um mês desde a última cópia ou recusa. */
export function lembrarCopia(historico: TreinoFeito[], copiaEm = 0, adiouEm = 0, agora = Date.now()): boolean {
  return historico.length >= TREINOS_PARA_LEMBRAR && historico.some((t) => t.fimMs > copiaEm) &&
    agora >= somarDias(Math.max(copiaEm, adiouEm), DIAS_ENTRE_COPIAS);
}
