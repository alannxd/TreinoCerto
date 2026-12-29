import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXERCICIOS_POR_ID } from '../src/data/exercises';
import { lerCopia, montarCopia } from '../src/domain/copia';
import { exerciciosPermitidos, PESADOS_PARA_LOMBAR, prescrever } from '../src/domain/generator';
import {
  montarAvulso, montarPronto, PLANOS_PRONTOS, refazerPlano, servePara, TREINOS_PRONTOS, type PlanoPronto,
} from '../src/domain/prontos';
import { GRUPOS_PRINCIPAIS, VOLUME_SEMANAL_ALVO } from '../src/domain/science';
import {
  AVULSO, concluirSerie, finalizarTreino, iniciarSerie, iniciarTreino, pendencias, proximaSessao, trocarNoPlano,
} from '../src/domain/treino';
import type { Equipamento, Nivel, Perfil, PlanoTreino, Restricao, Sessao } from '../src/domain/types';

const saude = { condicoes: [], liberacaoMedica: false, respondidoEm: '2026-12-01T00:00:00.000Z' };
const PERFIL: Perfil = {
  nome: 'Teste', idade: 30, sexo: 'outro', alturaCm: 175, pesoKg: 75, objetivo: 'hipertrofia', saude,
  nivel: 'intermediario', diasPorSemana: 4, minutosPorTreino: 60, equipamento: 'academia_completa', restricoes: [],
};
const ideal = (p: PlanoPronto): Perfil => ({ ...PERFIL, nivel: p.nivel, equipamento: p.equipamento, diasPorSemana: p.dias });
const certo = (p: PlanoPronto, perfil: Perfil) => {
  const m = montarPronto(p, perfil);
  assert.ok(m.ok, `${p.id}: ${m.ok ? '' : m.motivo}`);
  return m;
};
const plano = (id: string) => PLANOS_PRONTOS.find((p) => p.id === id)!;

test('todo pronto usa exercícios que existem e não precisa de troca para quem ele foi feito', () => {
  const ids = [...PLANOS_PRONTOS, ...TREINOS_PRONTOS].map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const p of PLANOS_PRONTOS) {
    const m = certo(p, ideal(p));
    assert.deepEqual(m.trocas, [], p.id);
    assert.ok(p.dias >= p.sessoes.length && p.sessoes.length <= 6, p.id);
  }
  for (const t of TREINOS_PRONTOS) {
    const m = montarAvulso(t, { ...PERFIL, equipamento: t.equipamento });
    assert.ok(m.ok && m.trocas.length === 0, t.id);
  }
});

test('nenhum plano passa do teto de séries do nível, nem junta dois exercícios pesados para a lombar', () => {
  for (const p of PLANOS_PRONTOS) {
    const { valor } = certo(p, ideal(p));
    const teto = VOLUME_SEMANAL_ALVO[p.nivel].max * 1.2;
    for (const g of GRUPOS_PRINCIPAIS) {
      // O core também conta como ajuda em quase todo exercício em pé.
      if (g !== 'core') assert.ok((valor.volumeSemanalPorGrupo[g] ?? 0) <= teto, `${p.id}, ${g}: ${valor.volumeSemanalPorGrupo[g]}`);
    }
    for (const s of valor.sessoes) {
      assert.ok(s.exercicios.filter((e) => PESADOS_PARA_LOMBAR.includes(e.exercicioId)).length <= 1, `${p.id}, ${s.nome}`);
    }
  }
});

test('para qualquer perfil, só entram exercícios permitidos e sem repetir no mesmo treino', () => {
  const dores: Restricao[] = ['joelho', 'ombro', 'lombar', 'cotovelo', 'punho', 'quadril'];
  const conferir = (sessoes: Sessao[], perfil: Perfil, onde: string) => {
    const permitidos = new Set(exerciciosPermitidos(perfil).map((e) => e.id));
    for (const s of sessoes) {
      const ids = s.exercicios.map((e) => e.exercicioId);
      assert.ok(ids.length > 0 && ids.every((id) => permitidos.has(id)), onde);
      assert.equal(new Set(ids).size, ids.length, onde);
      if (perfil.nivel === 'iniciante') assert.ok(!ids.some((id) => EXERCICIOS_POR_ID[id].exigente), onde);
    }
  };
  for (const equipamento of ['academia_completa', 'halteres', 'peso_corporal'] as Equipamento[]) {
    for (const nivel of ['iniciante', 'intermediario', 'avancado'] as Nivel[]) {
      for (const restricoes of [[], ...dores.map((d) => [d]), ['joelho', 'lombar'], dores] as Restricao[][]) {
        const perfil: Perfil = { ...PERFIL, equipamento, nivel, restricoes, exerciciosEvitados: ['leg_press', 'prancha'] };
        const onde = `${equipamento} ${nivel} ${restricoes}`;
        for (const p of PLANOS_PRONTOS) {
          const m = montarPronto(p, perfil);
          if (m.ok) conferir(m.valor.sessoes, perfil, `${p.id} ${onde}`);
        }
        for (const t of TREINOS_PRONTOS) {
          const m = montarAvulso(t, perfil);
          if (m.ok) conferir([m.valor], perfil, `${t.id} ${onde}`);
        }
      }
    }
  }
  assert.ok(!servePara(plano('corpo_inteiro_3x'), { ...PERFIL, equipamento: 'halteres' }));
  assert.equal(montarPronto(plano('corpo_inteiro_3x'), { ...PERFIL, equipamento: 'halteres' }).ok, false);
});

test('5x5 fixa só a barra, e fecha para iniciante e para quem precisa de cautela', () => {
  const p = plano('cinco_por_cinco');
  const [a] = certo(p, PERFIL).valor.sessoes;
  assert.deepEqual([a.exercicios[0].series, a.exercicios[0].repMin, a.exercicios[0].repMax], [5, 5, 5]);
  assert.equal(a.exercicios[2].repMax, 12);
  assert.equal(montarPronto(p, { ...PERFIL, nivel: 'iniciante' }).ok, false);
  const cautela = { ...PERFIL, saude: { ...saude, condicoes: ['coracao' as const], liberacaoMedica: true } };
  assert.equal(montarPronto(p, cautela).ok, false);
  const atual = certo(p, PERFIL).valor;
  assert.equal(refazerPlano(atual, cautela).prontoId, undefined, 'com cautela, volta para o plano do app');
  assert.equal(refazerPlano(certo(plano('superior_inferior_4x'), PERFIL).valor, cautela).prontoId, 'superior_inferior_4x');
});

test('plano pronto funciona na fila, na troca de exercício e na cópia', () => {
  const p = plano('maquinas_3x');
  const perfil = ideal(p);
  const { valor } = certo(p, perfil);
  assert.equal(proximaSessao(valor, []).id, 'sessao-0');
  const novo = prescrever(EXERCICIOS_POR_ID.hack_maquina, perfil);
  const trocado = trocarNoPlano(valor, perfil, 'leg_press', novo);
  assert.equal(trocado.prontoId, p.id);
  assert.equal(trocado.volumeSemanalPorGrupo.quadriceps, valor.volumeSemanalPorGrupo.quadriceps);
  const copia = montarCopia({ dados: { perfil, plano: valor }, treinos: [], pesos: [], ajustes: {} });
  assert.deepEqual(lerCopia(JSON.stringify(copia)).dados!.plano, JSON.parse(JSON.stringify(valor)) as PlanoTreino);
});

test('treino avulso entra no histórico sem mexer na fila nem nas pendências do plano', () => {
  const { valor } = certo(plano('superior_inferior_4x'), PERFIL);
  const fazer = (planoDe: { criadoEm: string }, s: Sessao, em: number) =>
    finalizarTreino(concluirSerie(iniciarSerie(iniciarTreino(planoDe, s, [], [], em, PERFIL), em), em + 1000), em + 2000);
  const a = fazer(valor, valor.sessoes[0], 1000);
  const m = montarAvulso(TREINOS_PRONTOS[0], PERFIL);
  assert.ok(m.ok);
  const avulso = fazer({ criadoEm: AVULSO }, m.valor, 100000);
  const [b] = [proximaSessao(valor, [a])];
  assert.equal(proximaSessao(valor, [avulso, a]).id, b.id);
  assert.deepEqual(pendencias(valor, [avulso, a], b), pendencias(valor, [a], b));
  assert.equal(lerCopia(JSON.stringify(montarCopia({ dados: null, treinos: [avulso], pesos: [], ajustes: {} }))).treinos.length, 1);
});
