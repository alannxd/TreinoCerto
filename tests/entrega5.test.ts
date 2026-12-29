import assert from 'node:assert/strict';
import { test } from 'node:test';
import { APARELHOS } from '../src/data/aparelhos';
import { EXERCICIOS, EXERCICIOS_POR_ID } from '../src/data/exercises';
import { exerciciosPermitidos, gerarPlano } from '../src/domain/generator';
import { COMPLEMENTARES, GRUPOS_PRINCIPAIS } from '../src/domain/science';
import type { Perfil, Restricao } from '../src/domain/types';

const PERFIL: Perfil = {
  nome: '', idade: 30, sexo: 'outro', alturaCm: 170, pesoKg: 70, objetivo: 'hipertrofia', nivel: 'intermediario',
  diasPorSemana: 4, minutosPorTreino: 60, equipamento: 'academia_completa', restricoes: [],
};
const idsDo = (p: Perfil) => gerarPlano(p).sessoes.flatMap((s) => s.exercicios.map((e) => e.exercicioId));

test('o banco tem 195 exercícios ou mais, com nomes únicos e todos os grupos', () => {
  assert.ok(EXERCICIOS.length >= 195);
  assert.equal(new Set(EXERCICIOS.map((e) => e.nome)).size, EXERCICIOS.length);
  for (const g of [...GRUPOS_PRINCIPAIS, ...COMPLEMENTARES]) {
    assert.ok(EXERCICIOS.filter((e) => e.grupoPrimario === g).length >= 2, g);
  }
  assert.ok(EXERCICIOS.some((e) => e.regiao === 'Parte de trás do ombro'));
});

test('empurrar com peso composto nunca entra para quem tem dor no ombro', () => {
  for (const e of EXERCICIOS) {
    if (e.composto && e.padrao === 'empurrar_horizontal') assert.ok(e.contraindicacoes.includes('ombro'), e.id);
  }
});

test('exercício só de academia usa um aparelho da lista, e halter não depende de aparelho', () => {
  const comAparelho = new Set(APARELHOS.flatMap((a) => a.exercicios));
  for (const e of EXERCICIOS) {
    if (e.equipamento.join() === 'academia_completa') assert.ok(comAparelho.has(e.id), e.id);
    if (e.equipamento.includes('halteres')) assert.ok(!comAparelho.has(e.id), e.id);
    if (e.carga === 'aparelho' || e.carga.startsWith('barra')) {
      assert.deepEqual(e.equipamento, ['academia_completa'], e.id);
    }
  }
});

test('complemento só entra se a pessoa pedir, em até 2 dias, sem passar do tempo', () => {
  assert.ok(!idsDo(PERFIL).some((id) => COMPLEMENTARES.includes(EXERCICIOS_POR_ID[id].grupoPrimario)));
  for (const equipamento of ['academia_completa', 'halteres', 'peso_corporal'] as const)
    for (const diasPorSemana of [2, 3, 4, 5, 6]) for (const minutosPorTreino of [30, 60, 90])
      for (const restricoes of [[], ['lombar'], ['quadril', 'punho']] as Restricao[][]) {
        const p: Perfil = {
          ...PERFIL, equipamento, diasPorSemana, minutosPorTreino, restricoes, complementos: COMPLEMENTARES,
        };
        const permitidos = new Set(exerciciosPermitidos(p).map((e) => e.id));
        const { sessoes, observacoes } = gerarPlano(p);
        for (const s of sessoes) {
          assert.ok(s.duracaoEstimadaMin <= minutosPorTreino);
          assert.ok(s.exercicios.every((e) => permitidos.has(e.exercicioId)));
        }
        for (const g of COMPLEMENTARES) {
          const dias = sessoes.filter((s) => s.exercicios.some((e) => e.grupoPrimario === g)).length;
          assert.ok(dias <= 2);
          // Quem pediu e não recebeu fica sabendo o motivo.
          if (dias === 0) assert.ok(observacoes.some((o) => /Não coube|Sem exercício/.test(o)), g);
        }
      }
});

test('com 60 minutos e um complemento, os músculos principais continuam no plano', () => {
  for (const g of COMPLEMENTARES) {
    const { sessoes } = gerarPlano({ ...PERFIL, complementos: [g] });
    assert.equal(sessoes.filter((s) => s.gruposAlvo.includes(g)).length, 2, g);
    for (const p of GRUPOS_PRINCIPAIS) assert.ok(sessoes.some((s) => s.gruposAlvo.includes(p)), p);
  }
});

test('iniciante só recebe exercício exigente quando não há outro do mesmo músculo no dia', () => {
  for (const diasPorSemana of [2, 3, 4]) {
    const ids = idsDo({ ...PERFIL, nivel: 'iniciante', diasPorSemana });
    assert.ok(!ids.some((id) => EXERCICIOS_POR_ID[id].exigente), `${diasPorSemana}x ${ids}`);
  }
});
