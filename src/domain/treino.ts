// Regras do treino ao vivo. Lógica pura: cada função devolve um novo estado.
import { EXERCICIOS_POR_ID } from '../data/exercises';
import { cargaInicial, cargaParaFaixa, type Montagem } from './carga';
import { calcularVolume, duracaoSegundos, exerciciosPermitidos, montarObservacoes } from './generator';
import type {
  Esforco, Exercicio, ExercicioPrescrito, GrupoMuscular, Perfil, PlanoTreino, Sessao,
} from './types';

export interface SerieFeita {
  cargaKg: number;
  /** Repetições, ou segundos quando o exercício é sustentado. */
  reps: number;
  em: number;
  esforco?: Esforco;
}

export interface ExercicioNoTreino {
  prescrito: ExercicioPrescrito;
  series: SerieFeita[];
  /** Carga da próxima série. */
  cargaKg: number;
  /** A faixa de repetições mudou desde a última vez, e a carga foi reduzida para ela. */
  cargaReduzida?: boolean;
  /** Repetições da última vez, para já vir preenchido. */
  repsAnteriores: number[];
  /** 'dor': a pessoa parou por dor. 'protegido': mesma região de um exercício com dor. */
  parada?: 'dor' | 'protegido';
}

export interface TreinoEmAndamento {
  planoId: string;
  sessaoId: string;
  nome: string;
  ordem: number;
  inicioMs: number;
  atualizadoMs: number;
  atual: number;
  exercicios: ExercicioNoTreino[];
  serieInicioMs: number | null;
  descanso: { inicioMs: number; ateMs: number } | null;
  /** Índice do exercício que recebeu a última série. */
  ultimo: number | null;
}

export interface ExercicioFeito {
  prescrito: ExercicioPrescrito;
  series: SerieFeita[];
  parada?: 'dor' | 'protegido';
}

export interface TreinoFeito {
  id: string;
  planoId: string;
  sessaoId: string;
  nome: string;
  ordem: number;
  inicioMs: number;
  fimMs: number;
  parcial: boolean;
  exercicios: ExercicioFeito[];
}

/** Marca os treinos feitos fora do plano. */
export const AVULSO = 'avulso';

export const HORAS_PARA_PERGUNTAR = 4;

/** Última vez que o exercício foi feito. O histórico vem do mais novo para o mais antigo. */
function ultimoRegistro(historico: TreinoFeito[], exercicioId: string): ExercicioFeito | undefined {
  for (const t of historico) {
    const e = t.exercicios.find((x) => x.prescrito.exercicioId === exercicioId && x.series.length > 0);
    if (e) return e;
  }
  return undefined;
}

export const ultimaVez = (historico: TreinoFeito[], exercicioId: string): SerieFeita[] =>
  ultimoRegistro(historico, exercicioId)?.series ?? [];

export function prepararExercicio(
  prescrito: ExercicioPrescrito, historico: TreinoFeito[], perfil?: Perfil, montagem?: Montagem,
): ExercicioNoTreino {
  const exercicio = EXERCICIOS_POR_ID[prescrito.exercicioId];
  const antes = ultimoRegistro(historico, prescrito.exercicioId);
  const ultima = antes?.series.at(-1);
  if (!antes || !ultima) {
    return { prescrito, series: [], cargaKg: cargaInicial(exercicio, prescrito, perfil, montagem), repsAnteriores: [] };
  }
  const { repMin, repMax, unidade } = prescrito;
  if (repMin === antes.prescrito.repMin && repMax === antes.prescrito.repMax) {
    return { prescrito, series: [], cargaKg: ultima.cargaKg, repsAnteriores: antes.series.map((s) => s.reps) };
  }
  // Mudou o objetivo ou o plano: a carga de 4 repetições não serve para 20.
  const pedeMais = unidade === 'repeticoes' && ultima.cargaKg > 0 && ultima.reps > 0 && repMax > ultima.reps;
  const cargaKg = pedeMais
    ? cargaParaFaixa(exercicio, prescrito, { kg: ultima.cargaKg, reps: ultima.reps }, 1, montagem) : ultima.cargaKg;
  return {
    prescrito, series: [], cargaKg,
    ...(cargaKg < ultima.cargaKg ? { cargaReduzida: true } : {}),
    repsAnteriores: antes.series.map((s) => Math.min(repMax, Math.max(repMin, s.reps))),
  };
}

/**
 * Treino do dia: o que está há mais tempo sem ser feito neste plano.
 * Na ordem normal isso é uma fila (A, B, C, D). Se a pessoa faltar, nada muda;
 * se fizer um treino fora de ordem, o que ficou para trás continua na frente.
 */
export function proximaSessao(plano: PlanoTreino, historico: TreinoFeito[]): Sessao {
  const feitoEm = (s: Sessao) => ultimoFeito(plano, historico, s.id)?.fimMs ?? 0;
  return [...plano.sessoes].sort((a, b) => feitoEm(a) - feitoEm(b) || a.ordem - b.ordem)[0];
}

export function ultimoFeito(plano: PlanoTreino, historico: TreinoFeito[], sessaoId: string): TreinoFeito | undefined {
  return historico.find((t) => t.planoId === plano.criadoEm && t.sessaoId === sessaoId);
}

/** Exercícios que ficaram sem nenhuma série no último treino, sem contar os parados por dor. */
export function pendencias(plano: PlanoTreino, historico: TreinoFeito[], sessao: Sessao): ExercicioPrescrito[] {
  const ultimo = historico.find((t) => t.planoId !== AVULSO);
  if (!ultimo || ultimo.planoId !== plano.criadoEm) return [];
  const naSessao = new Set(sessao.exercicios.map((e) => e.exercicioId));
  return ultimo.exercicios
    .filter((e) => e.series.length === 0 && !e.parada && !naSessao.has(e.prescrito.exercicioId))
    .map((e) => e.prescrito);
}

export function iniciarTreino(
  plano: Pick<PlanoTreino, 'criadoEm'>, sessao: Sessao, extras: ExercicioPrescrito[], historico: TreinoFeito[], agora: number,
  perfil?: Perfil, montagem?: Montagem,
): TreinoEmAndamento {
  return {
    planoId: plano.criadoEm,
    sessaoId: sessao.id,
    nome: sessao.nome,
    ordem: sessao.ordem,
    inicioMs: agora,
    atualizadoMs: agora,
    atual: 0,
    exercicios: [...sessao.exercicios, ...extras].map((p) => prepararExercicio(p, historico, perfil, montagem)),
    serieInicioMs: null,
    descanso: null,
    ultimo: null,
  };
}

export const terminado = (e: ExercicioNoTreino) => !!e.parada || e.series.length >= e.prescrito.series;

export const treinoCompleto = (t: TreinoEmAndamento) => t.exercicios.every(terminado);

/** Próximo exercício por fazer, dando a volta na lista. Devolve o atual se não houver outro. */
function proximoPendente(t: TreinoEmAndamento): number {
  const n = t.exercicios.length;
  for (let i = 0; i < n; i++) {
    const indice = (t.atual + i) % n;
    if (!terminado(t.exercicios[indice])) return indice;
  }
  return t.atual;
}

function trocarItem(t: TreinoEmAndamento, indice: number, mudanca: Partial<ExercicioNoTreino>): TreinoEmAndamento {
  return { ...t, exercicios: t.exercicios.map((e, i) => (i === indice ? { ...e, ...mudanca } : e)) };
}

export function irPara(t: TreinoEmAndamento, indice: number): TreinoEmAndamento {
  return { ...t, atual: indice, serieInicioMs: null };
}

export function iniciarSerie(t: TreinoEmAndamento, agora: number): TreinoEmAndamento {
  return { ...t, serieInicioMs: agora, descanso: null };
}

export function definirCarga(t: TreinoEmAndamento, indice: number, cargaKg: number): TreinoEmAndamento {
  return trocarItem(t, indice, { cargaKg: Math.max(0, cargaKg) });
}

/** Repetições sugeridas: as da última vez nesta série, as da série anterior ou o mínimo da faixa. */
export function repsPadrao(e: ExercicioNoTreino): number {
  return e.repsAnteriores[e.series.length] ?? e.series.at(-1)?.reps ?? e.prescrito.repMin;
}

/** Depois disto, a pessoa esqueceu a série aberta: o tempo do relógio não vale como marca. */
const MAXIMO_SEGUNDOS = 600;

export function concluirSerie(t: TreinoEmAndamento, agora: number): TreinoEmAndamento {
  const e = t.exercicios[t.atual];
  if (t.serieInicioMs === null || terminado(e)) return t;
  const segundos = Math.max(1, Math.round((agora - t.serieInicioMs) / 1000));
  const reps = e.prescrito.unidade === 'segundos' && segundos <= MAXIMO_SEGUNDOS ? segundos : repsPadrao(e);
  const feito = trocarItem(t, t.atual, { series: [...e.series, { cargaKg: e.cargaKg, reps, em: agora }] });
  const novo = { ...feito, ultimo: t.atual, serieInicioMs: null };
  if (treinoCompleto(novo)) return { ...novo, descanso: null };
  return {
    ...novo,
    atual: proximoPendente(novo),
    descanso: { inicioMs: agora, ateMs: agora + e.prescrito.descansoSegundos * 1000 },
  };
}

function mudarUltima(t: TreinoEmAndamento, mudanca: Partial<SerieFeita>): TreinoEmAndamento {
  if (t.ultimo === null) return t;
  const series = [...t.exercicios[t.ultimo].series];
  const ultima = series.pop();
  if (!ultima) return t;
  return trocarItem(t, t.ultimo, { series: [...series, { ...ultima, ...mudanca }] });
}

/** Corrige as repetições da última série registrada. */
export const corrigirReps = (t: TreinoEmAndamento, reps: number) =>
  mudarUltima(t, { reps: Math.max(0, Math.round(reps)) });

/** Corrige qualquer série já feita do exercício atual. A carga da última também vale para a próxima, se ela ainda não mudou. */
export function corrigirSerie(t: TreinoEmAndamento, indice: number, mudanca: Partial<SerieFeita>): TreinoEmAndamento {
  const e = t.exercicios[t.atual];
  const series = e.series.map((s, i) => (i === indice ? { ...s, ...mudanca } : s));
  const segue = indice === series.length - 1 && e.cargaKg === e.series[indice].cargaKg;
  return trocarItem(t, t.atual, { series, cargaKg: segue ? series[indice].cargaKg : e.cargaKg });
}

export const avaliarSerie = (t: TreinoEmAndamento, esforco: Esforco) => mudarUltima(t, { esforco });

export function desfazerSerie(t: TreinoEmAndamento): TreinoEmAndamento {
  if (t.ultimo === null) return t;
  const series = t.exercicios[t.ultimo].series.slice(0, -1);
  return { ...trocarItem(t, t.ultimo, { series }), atual: t.ultimo, ultimo: null, descanso: null };
}

export function ajustarDescanso(t: TreinoEmAndamento, segundos: number, agora: number): TreinoEmAndamento {
  if (!t.descanso) return t;
  const ateMs = t.descanso.ateMs + segundos * 1000;
  return { ...t, descanso: ateMs <= agora ? null : { ...t.descanso, ateMs } };
}

export function encerrarDescanso(t: TreinoEmAndamento): TreinoEmAndamento {
  return { ...t, descanso: null };
}

/** Encerra o exercício e protege a mesma região pelo resto do treino. */
export function marcarDor(t: TreinoEmAndamento): TreinoEmAndamento {
  const grupo = t.exercicios[t.atual].prescrito.grupoPrimario;
  const exercicios = t.exercicios.map((e, i): ExercicioNoTreino => {
    if (i === t.atual) return { ...e, parada: 'dor' };
    return e.prescrito.grupoPrimario === grupo && !terminado(e) ? { ...e, parada: 'protegido' } : e;
  });
  const novo = { ...t, exercicios, serieInicioMs: null, descanso: null };
  return { ...novo, atual: proximoPendente(novo) };
}

/** Troca só neste treino. Séries já feitas ficam guardadas no exercício antigo. */
export function trocarNoTreino(t: TreinoEmAndamento, novo: ExercicioNoTreino): TreinoEmAndamento {
  const antigo = t.exercicios[t.atual];
  const feitas = antigo.series.length;
  const substituto = {
    ...novo,
    prescrito: { ...novo.prescrito, series: Math.max(1, antigo.prescrito.series - feitas) },
  };
  const exercicios = [...t.exercicios];
  if (feitas === 0) {
    exercicios[t.atual] = substituto;
    return { ...t, exercicios, ultimo: t.ultimo === t.atual ? null : t.ultimo, serieInicioMs: null };
  }
  exercicios[t.atual] = { ...antigo, prescrito: { ...antigo.prescrito, series: feitas } };
  exercicios.splice(t.atual + 1, 0, substituto);
  // Quem estava depois andou uma posição, e a última série feita precisa continuar no exercício certo.
  const ultimo = t.ultimo !== null && t.ultimo > t.atual ? t.ultimo + 1 : t.ultimo;
  return { ...t, exercicios, atual: t.atual + 1, ultimo, serieInicioMs: null };
}

/** Troca em todo o plano. Se o novo já está na sessão, o antigo só sai. */
export function trocarNoPlano(
  plano: PlanoTreino, perfil: Perfil, antigoId: string, novo: ExercicioPrescrito,
): PlanoTreino {
  const sessoes = plano.sessoes.map((s) => {
    if (!s.exercicios.some((e) => e.exercicioId === antigoId)) return s;
    const repetido = s.exercicios.some((e) => e.exercicioId === novo.exercicioId);
    const exercicios = repetido
      ? s.exercicios.filter((e) => e.exercicioId !== antigoId)
      : s.exercicios.map((e) => (e.exercicioId === antigoId ? { ...novo, series: e.series } : e));
    return { ...s, exercicios, duracaoEstimadaMin: Math.ceil(duracaoSegundos(exercicios) / 60) };
  });
  const volume = calcularVolume(sessoes);
  // Um plano pronto pode repetir os treinos na semana, e não usa foco nem complementos.
  if (plano.prontoId) {
    const voltas = perfil.diasPorSemana / sessoes.length;
    for (const g of Object.keys(volume) as GrupoMuscular[]) volume[g] = Math.round(volume[g]! * voltas * 2) / 2;
  }
  const base = plano.prontoId ? { ...perfil, complementos: [] } : perfil;
  return {
    ...plano,
    sessoes,
    volumeSemanalPorGrupo: volume,
    observacoes: montarObservacoes(base, volume, exerciciosPermitidos(perfil), sessoes, !!plano.prontoId),
  };
}

/** Regiões em que a pessoa sentiu dor neste treino. */
export const gruposComDor = (t: TreinoEmAndamento): GrupoMuscular[] =>
  t.exercicios.filter((e) => e.parada === 'dor').map((e) => e.prescrito.grupoPrimario);

/**
 * Até 5 opções para a mesma região: primeiro as que têm o mesmo músculo principal.
 * Nenhuma opção trabalha uma região com dor, nem como músculo secundário.
 */
export function sugestoesDeTroca(
  exercicioId: string, perfil: Perfil, jaNoTreino: string[], comDor: GrupoMuscular[] = [],
): Exercicio[] {
  const original = EXERCICIOS_POR_ID[exercicioId];
  const grupo = original.grupoPrimario;
  const pontos = (e: Exercicio) =>
    (e.grupoPrimario === grupo ? 0 : 10) +
    (e.padrao === original.padrao ? 0 : 2) +
    (e.composto === original.composto ? 0 : 1) +
    (e.exigente && perfil.nivel === 'iniciante' ? 4 : 0);
  return exerciciosPermitidos(perfil)
    .filter((e) => e.id !== exercicioId && !jaNoTreino.includes(e.id))
    .filter((e) => e.grupoPrimario === grupo || e.gruposSecundarios.includes(grupo))
    .filter((e) => ![e.grupoPrimario, ...e.gruposSecundarios].some((g) => comDor.includes(g)))
    .sort((a, b) => pontos(a) - pontos(b))
    .slice(0, 8);
}

export const exerciciosFeitos = (t: { exercicios: { series: SerieFeita[] }[] }) =>
  t.exercicios.filter((e) => e.series.length > 0).length;

const ESQUECIDO_MS = 30 * 60000;

/** Hora do fim. Se a pessoa só voltou ao app bem depois da última série, vale a hora da série. */
export function fimDoTreino(t: TreinoEmAndamento, agora: number): number {
  const ultima = Math.max(t.inicioMs, ...t.exercicios.flatMap((e) => e.series.map((s) => s.em)));
  return agora - ultima > ESQUECIDO_MS ? ultima : agora;
}

const faltouSerie = (l: ExercicioFeito[]) => l.some((e) => e.series.length < e.prescrito.series);

/** Exige pelo menos um exercício feito. */
export function finalizarTreino(t: TreinoEmAndamento, fimMs: number): TreinoFeito {
  if (exerciciosFeitos(t) === 0) throw new Error('Faça pelo menos uma série antes de finalizar.');
  return {
    id: String(t.inicioMs),
    planoId: t.planoId,
    sessaoId: t.sessaoId,
    nome: t.nome,
    ordem: t.ordem,
    inicioMs: t.inicioMs,
    fimMs,
    parcial: faltouSerie(t.exercicios),
    exercicios: t.exercicios.map((e) => ({
      prescrito: e.prescrito,
      series: e.series,
      ...(e.parada ? { parada: e.parada } : {}),
    })),
  };
}

function mudarSeries(t: TreinoFeito, exercicio: number, mudar: (s: SerieFeita[]) => SerieFeita[]): TreinoFeito {
  const exercicios = t.exercicios.map((e, i) => (i === exercicio ? { ...e, series: mudar(e.series) } : e));
  return { ...t, exercicios, parcial: faltouSerie(exercicios) };
}

/** Corrige uma série de um treino já salvo. */
export const corrigirFeito = (t: TreinoFeito, exercicio: number, serie: number, mudanca: Partial<SerieFeita>) =>
  mudarSeries(t, exercicio, (l) => l.map((s, i) => (i === serie ? { ...s, ...mudanca } : s)));

/** Um treino salvo tem pelo menos uma série: sem nenhuma, o certo é apagar o registro. */
export const podeTirarSerie = (t: TreinoFeito) => t.exercicios.reduce((n, e) => n + e.series.length, 0) > 1;

export const tirarSerie = (t: TreinoFeito, exercicio: number, serie: number) =>
  (podeTirarSerie(t) ? mudarSeries(t, exercicio, (l) => l.filter((_, i) => i !== serie)) : t);

/** Soma uma série esquecida, igual à última, ou no mínimo da faixa se não houver nenhuma. */
export const somarSerie = (t: TreinoFeito, exercicio: number) =>
  mudarSeries(t, exercicio, (l) => {
    const ultima = l.at(-1);
    return [...l, {
      cargaKg: ultima?.cargaKg ?? 0, reps: ultima?.reps ?? t.exercicios[exercicio].prescrito.repMin, em: ultima?.em ?? t.fimMs,
    }];
  });

export function resumir(t: TreinoFeito) {
  const series = t.exercicios.reduce((n, e) => n + e.series.length, 0);
  const cargaTotalKg = t.exercicios
    .filter((e) => e.prescrito.unidade === 'repeticoes')
    .flatMap((e) => e.series)
    .reduce((n, s) => n + s.cargaKg * s.reps, 0);
  return {
    series,
    cargaTotalKg,
    exercicios: exerciciosFeitos(t),
    minutos: Math.max(1, Math.round((t.fimMs - t.inicioMs) / 60000)),
  };
}
