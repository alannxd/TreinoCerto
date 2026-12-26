import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lerCopia, montarCopia, nomeDoArquivo } from '../src/domain/copia';
import { gerarPlano } from '../src/domain/generator';
import { lembreteValido, lembretePadrao, mudarHorario } from '../src/domain/lembrete';
import {
  eixo, evolucao, exerciciosComEvolucao, gradeDoMes, inicioDaSemana, medidaDe, porDia, semanas, seriesPorMusculo, sugerirDias,
} from '../src/domain/progresso';
import {
  concluirSerie, finalizarTreino, iniciarSerie, iniciarTreino, type TreinoFeito,
} from '../src/domain/treino';
import type { Perfil } from '../src/domain/types';

const PERFIL: Perfil = {
  nome: 'Teste', idade: 30, sexo: 'outro', alturaCm: 175, pesoKg: 75, objetivo: 'hipertrofia',
  nivel: 'intermediario', diasPorSemana: 4, minutosPorTreino: 60, equipamento: 'academia_completa', restricoes: [],
};
const dia = (d: number, mes = 11, hora = 18) => new Date(2026, mes, d, hora).getTime();
const PLANO = gerarPlano(PERFIL, new Date(2026, 9, 1));

/** Treino real, com uma série de cada um dos primeiros exercícios. */
function treinar(em: number, series = 2, sessao = 0): TreinoFeito {
  let t = iniciarTreino(PLANO, PLANO.sessoes[sessao], [], [], em);
  t = { ...t, exercicios: t.exercicios.map((e) => ({ ...e, cargaKg: 40 })) };
  for (let i = 0; i < series; i++) t = concluirSerie(iniciarSerie(t, em + i * 1000), em + i * 1000 + 500);
  return finalizarTreino(t, em + 3600000);
}

test('semana começa na segunda e o mês tem todos os dias uma vez', () => {
  assert.equal(new Date(inicioDaSemana(dia(27))).getDate(), 21, 'domingo pertence à semana anterior');
  assert.equal(new Date(inicioDaSemana(dia(21, 11, 0))).getDate(), 21);
  for (let mes = 0; mes < 24; mes++) {
    const grade = gradeDoMes(2026, mes);
    assert.ok(grade.every((l) => l.length === 7));
    const dias = grade.flat().filter((d) => d !== null).map((d) => new Date(d).getDate());
    assert.deepEqual(dias, dias.map((_, i) => i + 1));
    grade.forEach((l) => l.forEach((d, i) => d !== null && assert.equal((new Date(d).getDay() + 6) % 7, i)));
  }
});

test('semanas vão da primeira com treino até a atual, e dois treinos no dia contam um dia', () => {
  const h = [treinar(dia(24)), treinar(dia(24, 11, 8)), treinar(dia(8))];
  const s = semanas(h, dia(25));
  assert.deepEqual(s.map((x) => x.dias), [1, 0, 1]);
  assert.equal(s[1].cargaKg, 0);
  assert.ok(s[2].cargaKg > s[0].cargaKg);
  assert.equal(porDia(h).size, 2);
  assert.deepEqual(semanas([], dia(25)), []);
  assert.equal(semanas([treinar(dia(1, 0))], dia(25)).length, 8);
});

test('séries por músculo contam só o que foi feito no período, com meia série para quem ajuda', () => {
  const s = seriesPorMusculo([treinar(dia(24), 3), treinar(dia(1), 3)], dia(18));
  const { grupoPrimario } = PLANO.sessoes[0].exercicios[0];
  assert.equal(s[grupoPrimario], 3);
  assert.ok(Object.values(s).some((n) => n === 1.5));
});

test('evolução usa a melhor série do dia, e repetições quando a carga é o corpo', () => {
  const p = PLANO.sessoes.flatMap((s) => s.exercicios).find((e) => medidaDe(e.exercicioId) === 'kg')!;
  const feito = (em: number, series: [number, number][]) => ({
    ...treinar(em), exercicios: [{ prescrito: p, series: series.map(([cargaKg, reps]) => ({ cargaKg, reps, em })) }],
  });
  const h = [feito(dia(20), [[60, 10], [60, 6]]), feito(dia(10), [[50, 6], [0, 12]])];
  assert.deepEqual(evolucao(h, p.exercicioId).map((x) => x.valor), [60, 80]);
  assert.deepEqual(exerciciosComEvolucao(h).map((e) => e.vezes), [2]);
  assert.equal(medidaDe('barra_fixa'), 'reps');
  assert.equal(medidaDe('prancha'), 'segundos');
});

test('eixo cobre os valores com poucas divisões redondas', () => {
  for (const [min, max] of [[0, 1], [0, 4], [0, 12480], [78.5, 78.5], [74.2, 81], [0, 0], [60, 80]]) {
    const e = eixo(min, max);
    assert.ok(e[0] <= min && e.at(-1)! >= max, `${min} a ${max}: ${e}`);
    assert.ok(e.length >= 2 && e.length <= 6, `${min} a ${max}: ${e}`);
  }
});

test('sugere menos dias só depois de duas semanas completas abaixo do plano', () => {
  const agora = dia(23); // semanas completas: 7 a 13 e 14 a 20
  const h = [treinar(dia(17)), treinar(dia(15)), treinar(dia(9))];
  assert.equal(sugerirDias(PERFIL, PLANO, h, agora), 2);
  assert.equal(sugerirDias(PERFIL, PLANO, h.slice(0, 2), agora), null, 'semana vazia pode ser férias');
  const tres = [...h, treinar(dia(19))];
  assert.equal(sugerirDias(PERFIL, PLANO, tres, agora), 3);
  assert.equal(sugerirDias(PERFIL, PLANO, [...tres, treinar(dia(20))], agora), null, 'uma semana cumprida');
  assert.equal(sugerirDias({ ...PERFIL, diasPorSemana: 2 }, PLANO, [h[0], h[2]], agora), null, 'mínimo é 2');
  assert.equal(sugerirDias(PERFIL, gerarPlano(PERFIL, new Date(2026, 11, 9)), h, agora), null, 'plano novo');
  assert.equal(sugerirDias(PERFIL, PLANO, h, agora, dia(15)), null, 'recusado há pouco');
  assert.equal(sugerirDias(PERFIL, PLANO, h, agora, dia(1)), 2);
});

const saude = { condicoes: [], liberacaoMedica: false, respondidoEm: '2026-12-01T00:00:00.000Z' };
const conteudo = () => ({
  dados: { perfil: { ...PERFIL, saude }, plano: PLANO },
  treinos: [treinar(dia(24)), treinar(dia(20))],
  pesos: [{ em: dia(20), kg: 78.5 }],
  ajustes: { tema: 'escuro' as const, somDescanso: false, lembrete: lembretePadrao(4) },
});

test('cópia volta igual depois de gravada em arquivo', () => {
  const c = montarCopia(conteudo(), new Date(2026, 11, 25, 9, 5));
  const lida = lerCopia(JSON.stringify(c));
  assert.deepEqual(lida, JSON.parse(JSON.stringify(c)));
  assert.equal(nomeDoArquivo(new Date(2026, 11, 25, 9, 5)), 'treinocerto-2026-12-25-0905.json');
});

test('cópia de todo perfil possível é aceita', () => {
  for (const equipamento of ['academia_completa', 'halteres', 'peso_corporal'] as const) {
    for (const diasPorSemana of [2, 3, 4, 5, 6]) {
      const perfil: Perfil = { ...PERFIL, saude, equipamento, diasPorSemana, prioridades: ['peito'], restricoes: ['joelho'] };
      const plano = gerarPlano(perfil);
      const lida = lerCopia(JSON.stringify(montarCopia({ ...conteudo(), dados: { perfil, plano } })));
      assert.equal(lida.dados!.plano.criadoEm, plano.criadoEm);
    }
  }
});

test('arquivo errado, alterado ou de versão nova é recusado', () => {
  const c = () => JSON.parse(JSON.stringify(montarCopia(conteudo())));
  const recusa = (mudar: (x: any) => void, erro: RegExp) => {
    const x = c();
    mudar(x);
    assert.throws(() => lerCopia(JSON.stringify(x)), erro);
  };
  assert.throws(() => lerCopia('foto'), /não é uma cópia/);
  assert.throws(() => lerCopia('null'), /não é uma cópia/);
  assert.throws(() => lerCopia('{"app":"outro"}'), /não é uma cópia/);
  recusa((x) => { x.versao = 2; }, /mais nova/);
  recusa((x) => { x.treinos[0].exercicios[0].series[0].cargaKg = '40'; }, /treino com problema/);
  recusa((x) => { x.treinos[0].id = '../x'; }, /treino com problema/);
  recusa((x) => { x.treinos = {}; }, /treino com problema/);
  recusa((x) => { x.pesos[0].kg = 5; }, /peso com problema/);
  recusa((x) => { x.dados.perfil.idade = 15; }, /Idade/);
  recusa((x) => { x.dados.perfil.objetivo = 'x'; }, /perfil/);
});

test('plano com exercício desconhecido é refeito, e triagem inválida volta a ser perguntada', () => {
  const x = JSON.parse(JSON.stringify(montarCopia(conteudo())));
  x.dados.plano.sessoes[0].exercicios[0].exercicioId = 'inventado';
  x.dados.perfil.saude = { condicoes: 'nenhuma' };
  const { dados } = lerCopia(JSON.stringify(x));
  assert.equal(dados!.plano.sessoes.length, 4);
  assert.notEqual(dados!.plano.criadoEm, PLANO.criadoEm);
  assert.equal(dados!.perfil.saude, undefined);
});

test('lembrete: horário dá a volta no dia e valores estranhos são recusados', () => {
  const l = lembretePadrao(4);
  assert.equal(l.ativo, false);
  assert.equal(l.dias.length, 4);
  assert.deepEqual([mudarHorario({ ...l, hora: 23, minuto: 45 }, 15).hora, mudarHorario({ ...l, hora: 0 }, -15).hora], [0, 23]);
  assert.ok(lembreteValido(l));
  assert.ok(!lembreteValido({ ...l, dias: [7] }));
  assert.ok(!lembreteValido({ ...l, hora: 24 }));
});
