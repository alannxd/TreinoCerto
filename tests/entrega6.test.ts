import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXERCICIOS_POR_ID } from '../src/data/exercises';
import { gerarPlano } from '../src/domain/generator';
import { concluirSerie, corrigirSerie, iniciarSerie, iniciarTreino } from '../src/domain/treino';
import type { Perfil } from '../src/domain/types';

const perfil: Perfil = {
  nome: '', idade: 30, alturaCm: 170, pesoKg: 70, sexo: 'outro', objetivo: 'hipertrofia', nivel: 'iniciante',
  equipamento: 'academia_completa', restricoes: [], diasPorSemana: 3, minutosPorTreino: 60,
};
const ids = (p: Perfil) => gerarPlano(p).sessoes.flatMap((s) => s.exercicios.map((e) => e.exercicioId));

test('na academia, iniciante não recebe exercício exigente, nem com dor em uma região', () => {
  for (const diasPorSemana of [2, 3, 4, 5, 6]) {
    for (const r of [[], ['joelho'], ['ombro'], ['lombar'], ['cotovelo'], ['punho'], ['quadril']] as Perfil['restricoes'][]) {
      const exigentes = ids({ ...perfil, diasPorSemana, restricoes: r }).filter((id) => EXERCICIOS_POR_ID[id].exigente);
      assert.deepEqual(exigentes, [], `${diasPorSemana}x ${r}`);
    }
  }
});

test('quem treina só com o corpo não recebe exercício com halteres no nome', () => {
  for (const id of ids({ ...perfil, equipamento: 'peso_corporal' })) {
    assert.doesNotMatch(EXERCICIOS_POR_ID[id].nome, /halter|barra livre|polia/i);
  }
});

test('explica quando o treino fica menor que o tempo pedido', () => {
  const avisa = (p: Perfil) => gerarPlano(p).observacoes.some((o) => o.includes('mais curtos'));
  assert.ok(avisa({ ...perfil, minutosPorTreino: 120 }));
  assert.ok(!avisa(perfil));
});

test('corrige uma série antiga sem mudar as outras', () => {
  const plano = gerarPlano(perfil);
  let t = iniciarTreino(plano, plano.sessoes[0], [], [], 0);
  for (const agora of [1000, 2000]) t = { ...concluirSerie(iniciarSerie({ ...t, atual: 0 }, agora), agora + 500), atual: 0 };
  const antes = t.exercicios[0].series;
  const depois = corrigirSerie(t, 0, { reps: 9, cargaKg: 30 }).exercicios[0].series;
  assert.deepEqual([depois[0].reps, depois[0].cargaKg], [9, 30]);
  assert.deepEqual(depois[1], antes[1]);
  assert.equal(corrigirSerie(t, 0, { cargaKg: 30 }).exercicios[0].cargaKg, 0);
  assert.equal(corrigirSerie(t, 1, { cargaKg: 30 }).exercicios[0].cargaKg, 30);
});
