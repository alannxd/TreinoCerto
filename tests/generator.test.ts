import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXERCICIOS, EXERCICIOS_POR_ID } from '../src/data/exercises';
import { gerarPlano } from '../src/domain/generator';
import type { Equipamento, Nivel, Objetivo, Perfil, Restricao } from '../src/domain/types';

const BASE: Perfil = {
  nome: 'Teste',
  idade: 30,
  sexo: 'outro',
  alturaCm: 175,
  pesoKg: 75,
  objetivo: 'hipertrofia',
  nivel: 'intermediario',
  diasPorSemana: 4,
  minutosPorTreino: 60,
  equipamento: 'academia_completa',
  restricoes: [],
};

const OBJETIVOS: Objetivo[] = ['hipertrofia', 'forca', 'emagrecimento', 'resistencia', 'condicionamento'];
const NIVEIS: Nivel[] = ['iniciante', 'intermediario', 'avancado'];
const EQUIPAMENTOS: Equipamento[] = ['academia_completa', 'halteres', 'peso_corporal'];
const RESTRICOES: Restricao[][] = [
  [], ['joelho'], ['ombro'], ['lombar'], ['cotovelo'], ['punho'], ['quadril'],
  ['joelho', 'ombro', 'lombar', 'cotovelo', 'punho', 'quadril'],
];

test('ids de exercícios são únicos', () => {
  assert.equal(new Set(EXERCICIOS.map((e) => e.id)).size, EXERCICIOS.length);
});

test('toda combinação de perfil respeita dias, tempo, equipamento e restrições', () => {
  for (const objetivo of OBJETIVOS)
    for (const nivel of NIVEIS)
      for (const equipamento of EQUIPAMENTOS)
        for (const restricoes of RESTRICOES)
          for (const diasPorSemana of [2, 3, 4, 5, 6])
            for (const minutosPorTreino of [30, 60, 120]) {
              const perfil = { ...BASE, objetivo, nivel, equipamento, restricoes, diasPorSemana, minutosPorTreino };
              const ctx = JSON.stringify(perfil);
              const plano = gerarPlano(perfil);
              assert.equal(plano.sessoes.length, diasPorSemana, ctx);
              for (const s of plano.sessoes) {
                assert.ok(s.exercicios.length > 0, `sessão vazia (${s.nome}): ${ctx}`);
                assert.ok(s.duracaoEstimadaMin <= minutosPorTreino, `passou do tempo: ${ctx}`);
                const ids = s.exercicios.map((e) => e.exercicioId);
                assert.equal(new Set(ids).size, ids.length, `exercício repetido: ${ctx}`);
                for (const id of ids) {
                  const e = EXERCICIOS_POR_ID[id];
                  assert.ok(e.equipamento.includes(equipamento), ctx);
                  assert.ok(!e.contraindicacoes.some((c) => restricoes.includes(c)), ctx);
                }
              }
            }
});

test('toda restrição oferecida corta ao menos um exercício', () => {
  for (const [r] of RESTRICOES.filter((x) => x.length === 1)) {
    assert.ok(EXERCICIOS.some((e) => e.contraindicacoes.includes(r)), `restrição sem efeito: ${r}`);
  }
});

test('mesmo perfil e data geram o mesmo plano', () => {
  const data = new Date('2026-01-01T00:00:00Z');
  assert.deepEqual(gerarPlano(BASE, data), gerarPlano(BASE, data));
});

test('perfil inválido é recusado', () => {
  assert.throws(() => gerarPlano({ ...BASE, diasPorSemana: 7 }), /Dias por semana/);
  assert.throws(() => gerarPlano({ ...BASE, pesoKg: NaN }), /Peso/);
});
