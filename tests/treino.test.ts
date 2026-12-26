import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXERCICIOS_POR_ID } from '../src/data/exercises';
import { gerarPlano, prescrever } from '../src/domain/generator';
import {
  ajustarDescanso, concluirSerie, corrigirReps, definirCarga, desfazerSerie, finalizarTreino, iniciarSerie,
  iniciarTreino, irPara, marcarDor, pendencias, prepararExercicio, proximaSessao, resumir, sugestoesDeTroca,
  treinoCompleto, trocarNoPlano, trocarNoTreino, type TreinoEmAndamento, type TreinoFeito,
} from '../src/domain/treino';
import type { Perfil } from '../src/domain/types';

const PERFIL: Perfil = {
  nome: 'Teste', idade: 30, sexo: 'outro', alturaCm: 175, pesoKg: 75, objetivo: 'hipertrofia',
  nivel: 'intermediario', diasPorSemana: 4, minutosPorTreino: 60, equipamento: 'academia_completa', restricoes: [],
};
const PLANO = gerarPlano(PERFIL, new Date('2026-01-01T00:00:00Z'));
const comecar = (historico: TreinoFeito[] = [], i = 0, agora = 1000) =>
  iniciarTreino(PLANO, PLANO.sessoes[i], [], historico, agora);
const serie = (t: TreinoEmAndamento, agora = 2000) => concluirSerie(iniciarSerie(t, agora), agora + 30000);
const feito = (i: number, fimMs: number) => finalizarTreino(serie(comecar([], i, fimMs - 1000)), fimMs);

test('a fila segue A, B, C, D e volta ao A', () => {
  let historico: TreinoFeito[] = [];
  const ordem = [];
  for (let n = 1; n <= 6; n++) {
    const s = proximaSessao(PLANO, historico);
    ordem.push(s.ordem);
    historico = [feito(s.ordem, n * 1e6), ...historico];
  }
  assert.deepEqual(ordem, [0, 1, 2, 3, 0, 1]);
});

test('treino feito fora de ordem não apaga o que ficou para trás', () => {
  const historico = [feito(2, 2e6), feito(0, 1e6)];
  assert.equal(proximaSessao(PLANO, historico).ordem, 1);
});

test('histórico de outro plano não mexe na fila', () => {
  assert.equal(proximaSessao(PLANO, [{ ...feito(0, 1e6), planoId: 'outro' }]).ordem, 0);
});

test('concluir série registra carga e reps e abre o descanso', () => {
  let t = definirCarga(comecar(), 0, 40);
  t = serie(t);
  assert.equal(t.exercicios[0].series[0].cargaKg, 40);
  assert.equal(t.exercicios[0].series[0].reps, t.exercicios[0].prescrito.repMin);
  assert.equal(t.descanso!.ateMs - t.descanso!.inicioMs, t.exercicios[0].prescrito.descansoSegundos * 1000);
  assert.equal(corrigirReps(t, 9).exercicios[0].series[0].reps, 9);
  assert.equal(desfazerSerie(t).exercicios[0].series.length, 0);
  assert.equal(concluirSerie(t, 9e6), t, 'sem série iniciada, nada muda');
});

test('mudar a carga no descanso vale só para a próxima série', () => {
  let t = serie(definirCarga(comecar(), 0, 40));
  t = serie(definirCarga(t, 0, 45));
  assert.deepEqual(t.exercicios[0].series.map((s) => s.cargaKg), [40, 45]);
});

test('exercício sustentado registra os segundos', () => {
  const t = comecar([], 1);
  const i = t.exercicios.findIndex((e) => e.prescrito.unidade === 'segundos');
  assert.ok(i >= 0);
  assert.equal(serie(irPara(t, i)).exercicios[i].series[0].reps, 30);
});

test('ajuste de descanso soma e encerra quando passa do fim', () => {
  const t = serie(comecar());
  assert.equal(ajustarDescanso(t, 15, 40000).descanso!.ateMs, t.descanso!.ateMs + 15000);
  assert.equal(ajustarDescanso(t, -9999, 40000).descanso, null);
});

test('fazer tudo completa o treino, sem descanso no fim', () => {
  let t = comecar();
  for (let n = 0; n < 100 && !treinoCompleto(t); n++) t = serie(t, 2000 + n * 1000);
  assert.ok(treinoCompleto(t));
  assert.equal(t.descanso, null);
  assert.equal(finalizarTreino(t, 1e6).parcial, false);
});

test('finalizar exige uma série, e treino incompleto vira parcial com pendências', () => {
  assert.throws(() => finalizarTreino(comecar(), 5000), /pelo menos uma/);
  const f = finalizarTreino(serie(comecar()), 1e6);
  assert.equal(f.parcial, true);
  const faltou = pendencias(PLANO, [f], PLANO.sessoes[1]).map((p) => p.exercicioId);
  assert.deepEqual(faltou, PLANO.sessoes[0].exercicios.slice(1).map((e) => e.exercicioId));
});

test('a próxima vez já vem com a carga e as reps anteriores', () => {
  const f = finalizarTreino(corrigirReps(serie(definirCarga(comecar(), 0, 42.5)), 11), 1e6);
  const t = comecar([f]);
  assert.equal(t.exercicios[0].cargaKg, 42.5);
  assert.equal(serie(t).exercicios[0].series[0].reps, 11);
});

test('dor encerra o exercício e protege a mesma região', () => {
  const base = comecar();
  const extra = prepararExercicio(prescrever(EXERCICIOS_POR_ID.puxada_frente, PERFIL), []);
  const t = marcarDor({ ...base, exercicios: [...base.exercicios, extra] });
  assert.equal(base.exercicios[0].prescrito.grupoPrimario, 'costas');
  assert.equal(t.exercicios[0].parada, 'dor');
  assert.equal(t.exercicios.at(-1)!.parada, 'protegido');
  assert.notEqual(t.atual, 0);
  const f = finalizarTreino(serie(t), 1e6);
  assert.ok(!pendencias(PLANO, [f], PLANO.sessoes[1]).some((p) => p.grupoPrimario === 'costas'));
});

test('troca no meio do exercício guarda as séries feitas', () => {
  const t = serie(comecar());
  const novo = prepararExercicio(prescrever(EXERCICIOS_POR_ID.puxada_frente, PERFIL), []);
  const r = trocarNoTreino(t, novo);
  assert.equal(r.exercicios.length, t.exercicios.length + 1);
  assert.equal(r.exercicios[0].series.length, 1);
  assert.equal(r.exercicios[1].prescrito.exercicioId, 'puxada_frente');
  assert.equal(r.exercicios[1].prescrito.series, t.exercicios[0].prescrito.series - 1);
  assert.equal(r.atual, 1);
});

test('sugestões respeitam região, lesão, equipamento e exercícios evitados', () => {
  const perfil: Perfil = {
    ...PERFIL, equipamento: 'halteres', restricoes: ['punho'], exerciciosEvitados: ['crucifixo_halter'],
  };
  const ids = sugestoesDeTroca('supino_reto_halter', perfil, []).map((e) => e.id);
  assert.ok(ids.includes('supino_inclinado_halter'));
  assert.ok(!ids.includes('flexao_bracos') && !ids.includes('crucifixo_halter') && !ids.includes('supino_reto_barra'));
  assert.ok(ids.length <= 8);
});

test('troca não sugere exercício que use região com dor', () => {
  const semDor = sugestoesDeTroca('rosca_punho', PERFIL, []);
  assert.ok(semDor.some((e) => e.gruposSecundarios.includes('antebraco') && e.grupoPrimario === 'biceps'));
  const comDor = sugestoesDeTroca('rosca_punho', PERFIL, [], ['biceps']);
  assert.ok(comDor.length > 0);
  assert.ok(!comDor.some((e) => [e.grupoPrimario, ...e.gruposSecundarios].includes('biceps')));
});

test('exercício trocado só hoje e não feito também vira pendência', () => {
  const base = irPara(comecar(), 1);
  const novo = prepararExercicio(prescrever(EXERCICIOS_POR_ID.crucifixo_halter, PERFIL), []);
  const f = finalizarTreino(serie(irPara(trocarNoTreino(base, novo), 0)), 1e6);
  assert.ok(pendencias(PLANO, [f], PLANO.sessoes[1]).some((p) => p.exercicioId === 'crucifixo_halter'));
});

test('troca permanente atualiza o plano e o volume', () => {
  const antigo = PLANO.sessoes[0].exercicios[0].exercicioId;
  const novo = prescrever(EXERCICIOS_POR_ID.remada_sentada_cabo, PERFIL);
  const p = trocarNoPlano(PLANO, PERFIL, antigo, novo);
  assert.ok(!p.sessoes.some((s) => s.exercicios.some((e) => e.exercicioId === antigo)));
  assert.equal(p.sessoes[0].exercicios[0].series, PLANO.sessoes[0].exercicios[0].series);
  assert.equal(p.criadoEm, PLANO.criadoEm);
});

test('resumo soma carga vezes repetições', () => {
  const f = finalizarTreino(corrigirReps(serie(definirCarga(comecar(), 0, 50)), 10), 601000);
  assert.deepEqual(resumir(f), { series: 1, cargaTotalKg: 500, exercicios: 1, minutos: 10 });
});
