import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXERCICIOS_POR_ID } from '../src/data/exercises';
import {
  alternarAnilha, anilhasPorLado, cargaInicial, MONTAGEM_PADRAO, montagemValida, passoDeCarga, sugerirCarga,
  sugerirProximaSerie, usaBarraOlimpica, type Montagem,
} from '../src/domain/carga';
import { lerCopia, montarCopia } from '../src/domain/copia';
import { prescrever } from '../src/domain/generator';
import { montarPlanilha } from '../src/domain/planilha';
import { historicoDoExercicio, recordeDaUltimaSerie, recordesDoTreino } from '../src/domain/recordes';
import {
  corrigirFeito, podeTirarSerie, somarSerie, tirarSerie, type SerieFeita, type TreinoFeito,
} from '../src/domain/treino';
import type { Perfil } from '../src/domain/types';

const PERFIL: Perfil = {
  nome: 'Teste', idade: 30, sexo: 'outro', alturaCm: 175, pesoKg: 75, objetivo: 'hipertrofia',
  nivel: 'intermediario', diasPorSemana: 4, minutosPorTreino: 60, equipamento: 'academia_completa', restricoes: [],
};
const SUPINO = EXERCICIOS_POR_ID.supino_reto_barra;
const P = { ...prescrever(SUPINO, PERFIL), series: 2, repMin: 8, repMax: 12 };
const series = (l: [number, number][], em = 0): SerieFeita[] => l.map(([cargaKg, reps]) => ({ cargaKg, reps, em }));
const treino = (dia: number, l: [number, number][], id = 'supino_reto_barra', parada?: 'dor'): TreinoFeito => {
  const inicioMs = new Date(2026, 11, dia, 18, 5).getTime();
  const prescrito = id === P.exercicioId ? P : { ...prescrever(EXERCICIOS_POR_ID[id], PERFIL), series: 2 };
  return {
    id: String(inicioMs), planoId: 'p', sessaoId: 's', nome: 'Treino A - Superior', ordem: 0, inicioMs,
    fimMs: inicioMs + 3600000, parcial: false, exercicios: [{ prescrito, series: series(l, inicioMs), parada }],
  };
};

test('recorde exige uma marca anterior e passar dela', () => {
  const [a, b, c] = [treino(1, [[60, 10]]), treino(3, [[60, 10], [60, 11]]), treino(5, [[60, 11]])];
  const h = [c, b, a];
  assert.deepEqual(recordesDoTreino(h, a), [], 'a primeira vez não é recorde');
  const [r] = recordesDoTreino(h, b);
  assert.deepEqual([r.serie.reps, r.anterior.reps], [11, 10]);
  assert.deepEqual(recordesDoTreino(h, c), [], 'igualar não é recorde');
  assert.deepEqual(recordesDoTreino([treino(8, [[80, 10]], P.exercicioId, 'dor'), ...h], treino(8, [[80, 10]], P.exercicioId, 'dor')), []);
  assert.equal(recordesDoTreino([treino(1, [[0, 8]], 'barra_fixa')], treino(2, [[0, 9]], 'barra_fixa')).length, 1);
});

test('ao vivo, só a última série conta, e contra as de hoje também', () => {
  const h = [treino(1, [[60, 10]])];
  const feito = (l: [number, number][]) => ({ prescrito: P, series: series(l) });
  assert.equal(recordeDaUltimaSerie(h, feito([]) ), null);
  assert.equal(recordeDaUltimaSerie(h, feito([[60, 11]]))?.anterior.reps, 10);
  assert.equal(recordeDaUltimaSerie(h, feito([[60, 11], [60, 11]])), null);
  assert.equal(recordeDaUltimaSerie(h, feito([[60, 11], [60, 12]]))?.anterior.reps, 11);
  assert.equal(recordeDaUltimaSerie([], feito([[60, 11], [60, 12]])), null, 'sem outro treino para comparar');
});

test('histórico do exercício guarda a data da primeira vez da melhor marca', () => {
  const h = [treino(5, [[60, 11]]), treino(3, [[60, 11]]), treino(1, [[60, 10]])];
  const { vezes, melhor } = historicoDoExercicio(h, P.exercicioId);
  assert.equal(vezes.length, 3);
  assert.equal(melhor!.em, h[1].inicioMs);
  assert.deepEqual(historicoDoExercicio(h, 'barra_fixa'), { vezes: [], melhor: null });
});

const SEM_PEQUENAS: Montagem = { barraKg: 15, anilhas: [20, 10, 5] };

test('anilhas e passo seguem o que existe na academia', () => {
  assert.ok(usaBarraOlimpica(SUPINO));
  assert.deepEqual(anilhasPorLado(65, SEM_PEQUENAS), { anilhas: [20, 5], sobra: 0 });
  assert.deepEqual(anilhasPorLado(62.5, SEM_PEQUENAS), { anilhas: [20], sobra: 3.75 });
  assert.equal(passoDeCarga(SUPINO), 2.5);
  assert.equal(passoDeCarga(SUPINO, SEM_PEQUENAS), 10);
  assert.equal(passoDeCarga(EXERCICIOS_POR_ID.leg_press, SEM_PEQUENAS), passoDeCarga(EXERCICIOS_POR_ID.leg_press));
  assert.equal(alternarAnilha({ barraKg: 20, anilhas: [5] }, 5).anilhas.length, 1, 'sempre sobra uma');
  assert.deepEqual(alternarAnilha(SEM_PEQUENAS, 15).anilhas, [20, 15, 10, 5]);
});

test('sugestões só pedem carga que dá para montar, sem salto grande demais', () => {
  const topo = (kg: number) => [treino(1, [[kg, 12], [kg, 12]])];
  assert.equal(sugerirCarga(SUPINO, P, topo(65), SEM_PEQUENAS), null, '10 kg passam de 10% de 65');
  assert.equal(sugerirCarga(SUPINO, P, topo(105), SEM_PEQUENAS)?.cargaKg, 115);
  assert.equal(sugerirCarga(SUPINO, P, topo(20))?.cargaKg, 22.5, 'com as anilhas comuns nada muda');
  const x = (kg: number) => ({
    prescrito: P, cargaKg: kg, repsAnteriores: [8], series: [{ cargaKg: kg, reps: 3, em: 0, esforco: 'dificil' as const }],
  });
  assert.equal(sugerirProximaSerie(SUPINO, x(20)), null, 'não existe menos que a barra');
  assert.equal(sugerirProximaSerie(SUPINO, x(22.5))?.cargaKg, 20);
  const perfil = { ...PERFIL, cargasConhecidas: { [SUPINO.id]: { kg: 70, reps: 10 } } };
  const kg = cargaInicial(SUPINO, P, perfil, SEM_PEQUENAS);
  assert.ok(kg <= 70 && kg >= 15);
  assert.equal(anilhasPorLado(kg, SEM_PEQUENAS)!.sobra, 0);
});

test('barra e anilhas vão na cópia, e valores estranhos ficam de fora', () => {
  const c = (montagem: unknown) => lerCopia(JSON.stringify(montarCopia({
    dados: null, treinos: [], pesos: [], ajustes: { montagem: montagem as Montagem },
  }))).ajustes.montagem;
  assert.deepEqual(c(SEM_PEQUENAS), SEM_PEQUENAS);
  assert.ok(montagemValida(MONTAGEM_PADRAO));
  for (const ruim of [null, {}, { barraKg: 0, anilhas: [5] }, { barraKg: 20, anilhas: [] }, { barraKg: 20, anilhas: [5, 5] }, { barraKg: 20, anilhas: ['5'] }]) {
    assert.equal(c(ruim), undefined, JSON.stringify(ruim));
  }
});

test('corrigir um treino salvo muda só a série escolhida e recalcula o parcial', () => {
  const t = treino(1, [[60, 10], [60, 9]]);
  const corrigido = corrigirFeito(t, 0, 1, { reps: 12 });
  assert.deepEqual(corrigido.exercicios[0].series.map((s) => s.reps), [10, 12]);
  assert.equal(t.exercicios[0].series[1].reps, 9, 'o original não muda');
  const menos = tirarSerie(t, 0, 0);
  assert.equal(menos.parcial, true);
  assert.equal(podeTirarSerie(menos), false);
  assert.equal(tirarSerie(menos, 0, 0), menos, 'a última série não sai');
  const mais = somarSerie(menos, 0);
  assert.equal(mais.parcial, false);
  assert.deepEqual(mais.exercicios[0].series.at(-1), mais.exercicios[0].series[0]);
  assert.equal(somarSerie(treino(1, []), 0).exercicios[0].series[0].reps, P.repMin);
  const copia = montarCopia({ dados: null, treinos: [mais], pesos: [], ajustes: {} });
  assert.equal(lerCopia(JSON.stringify(copia)).treinos.length, 1);
});

test('planilha tem uma linha por série, em ordem, e não executa fórmulas', () => {
  const prancha = treino(3, [[0, 45]], 'prancha');
  const estranho = { ...treino(4, [[10, 8]]), nome: '=1+1;"x"' };
  const csv = montarPlanilha([estranho, prancha, treino(1, [[62.5, 10], [60, 9]])]);
  assert.ok(csv.startsWith('\uFEFFData;'));
  const linhas = csv.trim().split('\r\n');
  assert.equal(linhas.length, 5);
  assert.equal(linhas[1], `01/12/2026;18:05;Treino A - Superior;${SUPINO.nome};1;62,5;10;;`);
  assert.match(linhas[3], /;0;;45;$/);
  assert.match(linhas[4], /;"'=1\+1;""x""";/);
});
