import assert from 'node:assert/strict';
import { test } from 'node:test';
import { APARELHOS } from '../src/data/aparelhos';
import { EXERCICIOS_POR_ID } from '../src/data/exercises';
import { cargaInicial, sugerirCarga, sugerirProximaSerie } from '../src/domain/carga';
import { exerciciosPermitidos, gerarPlano, nivelPor, PESADOS_PARA_LOMBAR, prescrever } from '../src/domain/generator';
import { GRUPOS_PRINCIPAIS, NOME_GRUPO, VOLUME_SEMANAL_ALVO } from '../src/domain/science';
import { montarSaude, perguntasPara, situacaoSaude } from '../src/domain/saude';
import { avaliarSerie, concluirSerie, iniciarSerie, iniciarTreino, type TreinoFeito } from '../src/domain/treino';
import type { Esforco, GrupoMuscular, Perfil, Restricao } from '../src/domain/types';

const PERFIL: Perfil = {
  nome: 'Teste', idade: 30, sexo: 'outro', alturaCm: 175, pesoKg: 75, objetivo: 'hipertrofia',
  nivel: 'intermediario', diasPorSemana: 4, minutosPorTreino: 60, equipamento: 'academia_completa', restricoes: [],
};
const SUPINO = EXERCICIOS_POR_ID.supino_reto_barra;
const P = { ...prescrever(SUPINO, PERFIL), series: 3 }; // 6 a 12
const vez = (kg: number, reps: number[], esforco: Esforco = 'bom', parada?: 'dor') =>
  ({ exercicios: [{ prescrito: P, series: reps.map((r) => ({ cargaKg: kg, reps: r, em: 0, esforco })), parada }] }) as
    unknown as TreinoFeito;

test('triagem: sem resposta, com condição ou menor de idade não treina', () => {
  const nao = Object.fromEntries(perguntasPara('feminino').map((p) => [p.id, false]));
  assert.equal(situacaoSaude(PERFIL), 'responder');
  assert.equal(montarSaude({ ...nao, dor_peito: undefined }, 'feminino', false), null);
  assert.equal(situacaoSaude({ ...PERFIL, saude: montarSaude(nao, 'feminino', false)! }), 'ok');
  const com = { ...nao, coracao: true };
  assert.equal(situacaoSaude({ ...PERFIL, saude: montarSaude(com, 'feminino', false)! }), 'sem_liberacao');
  assert.equal(situacaoSaude({ ...PERFIL, saude: montarSaude(com, 'feminino', true)! }), 'ok');
  assert.equal(situacaoSaude({ ...PERFIL, idade: 17, saude: montarSaude(nao, 'feminino', false)! }), 'menor');
  assert.throws(() => gerarPlano({ ...PERFIL, idade: 17 }), /Idade/);
});

test('liberação não fica guardada quando não há condição, nem gravidez para sexo masculino', () => {
  const nao = Object.fromEntries(perguntasPara('masculino').map((p) => [p.id, false]));
  assert.equal(montarSaude(nao, 'masculino', true)!.liberacaoMedica, false);
  assert.deepEqual(montarSaude({ ...nao, gravidez: true }, 'masculino', false)!.condicoes, []);
});

test('com condição de saúde liberada, força não usa cargas muito altas', () => {
  const perfil: Perfil = {
    ...PERFIL, objetivo: 'forca', saude: { condicoes: ['coracao'], liberacaoMedica: true, respondidoEm: '' },
  };
  for (const e of gerarPlano(perfil).sessoes.flatMap((s) => s.exercicios)) {
    assert.ok(e.repMin >= 8 && e.rirAlvo >= 3, e.nome);
  }
});

test('nível vem da experiência e cai com a pausa', () => {
  assert.equal(nivelPor('nunca', 'treinando'), 'iniciante');
  assert.equal(nivelPor('mais_2_anos', 'treinando'), 'avancado');
  assert.equal(nivelPor('mais_2_anos', 'de_1_a_6_meses'), 'intermediario');
  assert.equal(nivelPor('mais_2_anos', 'mais_6_meses'), 'iniciante');
});

test('aparelhos existem no banco, e o que falta sai do plano', () => {
  for (const a of APARELHOS) for (const id of a.exercicios) assert.ok(EXERCICIOS_POR_ID[id], id);
  for (const a of APARELHOS) {
    const ids = gerarPlano({ ...PERFIL, aparelhosFaltando: [a.valor] }).sessoes
      .flatMap((s) => s.exercicios.map((e) => e.exercicioId));
    assert.ok(!ids.some((id) => a.exercicios.includes(id)), a.rotulo);
  }
});

test('músculo prioritário nunca perde volume, e o tempo continua valendo', () => {
  for (const diasPorSemana of [2, 3, 4, 5, 6])
    for (const g of ['peito', 'biceps', 'gluteos', 'panturrilha', 'ombros'] as const) {
      const base = { ...PERFIL, diasPorSemana };
      const plano = gerarPlano({ ...base, prioridades: [g] });
      const antes = gerarPlano(base).volumeSemanalPorGrupo[g] ?? 0;
      assert.ok((plano.volumeSemanalPorGrupo[g] ?? 0) >= antes, `${g} ${diasPorSemana}x`);
      for (const s of plano.sessoes) assert.ok(s.duracaoEstimadaMin <= 60);
    }
});

test('4 dias de 60 min no intermediário: 10 séries ou mais em tudo, menos panturrilha', () => {
  const { min } = VOLUME_SEMANAL_ALVO.intermediario;
  const volume = gerarPlano(PERFIL).volumeSemanalPorGrupo;
  for (const g of GRUPOS_PRINCIPAIS) {
    if (g !== 'panturrilha') assert.ok((volume[g] ?? 0) >= min, `${g} ${volume[g]}`);
  }
});

test('em academia completa, nenhum treino junta dois exercícios pesados para a lombar', () => {
  for (const diasPorSemana of [2, 3, 4, 5, 6]) for (const prioridades of [[], ['costas'], ['posterior']] as const) {
    for (const s of gerarPlano({ ...PERFIL, diasPorSemana, prioridades: [...prioridades] }).sessoes) {
      const n = s.exercicios.filter((e) => PESADOS_PARA_LOMBAR.includes(e.exercicioId)).length;
      assert.ok(n <= 1, `${diasPorSemana}x ${s.nome}`);
    }
  }
});

test('3 dias com foco: a região abre a semana e os grandes grupos aparecem 2 vezes', () => {
  for (const [g, nome] of [['gluteos', 'Inferior'], ['peito', 'Superior'], ['costas', 'Superior']] as const) {
    const { sessoes } = gerarPlano({ ...PERFIL, diasPorSemana: 3, prioridades: [g] });
    assert.equal(sessoes[0].nome, `Treino A - ${nome}`);
    assert.equal(sessoes[0].exercicios[0].grupoPrimario, g);
    for (const grande of ['peito', 'costas', 'quadriceps', 'posterior', 'gluteos', g]) {
      const vezes = sessoes.filter((s) => s.exercicios.some((e) => e.grupoPrimario === grande)).length;
      assert.ok(vezes >= 2, `foco ${g}: ${grande} ${vezes}x`);
    }
  }
  assert.equal(gerarPlano({ ...PERFIL, diasPorSemana: 3 }).divisao, 'Corpo inteiro 3x');
});

test('foco respeita tempo, restrições e nunca deixa treino vazio', () => {
  for (const equipamento of ['academia_completa', 'halteres', 'peso_corporal'] as const)
    for (const diasPorSemana of [2, 3, 4, 5, 6])
      for (const minutosPorTreino of [30, 60, 120])
        for (const g of Object.keys(NOME_GRUPO) as GrupoMuscular[])
          for (const restricoes of [[], ['joelho'], ['ombro'], ['lombar', 'quadril']] as Restricao[][]) {
            const p: Perfil = {
              ...PERFIL, equipamento, diasPorSemana, minutosPorTreino, restricoes, prioridades: [g],
            };
            const ids = new Set(exerciciosPermitidos(p).map((e) => e.id));
            for (const s of gerarPlano(p).sessoes) {
              assert.ok(s.exercicios.length > 0 && s.duracaoEstimadaMin <= minutosPorTreino);
              assert.ok(s.exercicios.every((e) => ids.has(e.exercicioId) && e.series <= 4));
            }
          }
});

test('excluir quase tudo dá erro claro, não plano vazio', () => {
  assert.throws(
    () => gerarPlano({ ...PERFIL, exerciciosEvitados: Object.keys(EXERCICIOS_POR_ID) }), /poucos exercícios/,
  );
});

test('sobe a carga só com o topo em todas as séries e sem ser difícil', () => {
  assert.equal(sugerirCarga(SUPINO, P, [vez(40, [12, 12, 12])])?.cargaKg, 42.5);
  assert.equal(sugerirCarga(SUPINO, P, [vez(40, [12, 12, 11])]), null);
  assert.equal(sugerirCarga(SUPINO, P, [vez(40, [12, 12])]), null, 'faltou série');
  assert.equal(sugerirCarga(SUPINO, P, [vez(40, [12, 12, 12], 'dificil')]), null);
  assert.equal(sugerirCarga(SUPINO, P, [vez(0, [12, 12, 12])]), null, 'sem carga registrada');
  assert.equal(sugerirCarga(SUPINO, P, []), null);
});

test('baixa só depois de piorar dois treinos seguidos, ou se houve dor', () => {
  assert.equal(sugerirCarga(SUPINO, P, [vez(60, [7, 6, 6]), vez(60, [8, 8, 7]), vez(60, [10, 9, 9])])?.tipo, 'descer');
  assert.equal(sugerirCarga(SUPINO, P, [vez(60, [7, 6, 6]), vez(60, [10, 9, 9])]), null);
  assert.equal(
    sugerirCarga(SUPINO, P, [vez(62.5, [6, 6, 6]), vez(60, [8, 8, 7]), vez(60, [10, 9, 9])]), null,
    'subir a carga e fazer menos repetições não é piora',
  );
  const dor = sugerirCarga(SUPINO, P, [vez(60, [12, 12, 12], 'bom', 'dor')]);
  assert.equal(dor?.tipo, 'descer');
  assert.ok(dor!.cargaKg < 60);
});

test('esforço da série ajusta a próxima', () => {
  const plano = gerarPlano(PERFIL);
  const fazer = (kg: number, reps: number, esforco: Esforco) => ({
    prescrito: P, cargaKg: kg, repsAnteriores: [], series: [{ cargaKg: kg, reps, em: 0, esforco }],
  });
  assert.equal(sugerirProximaSerie(SUPINO, fazer(60, 10, 'facil'))?.cargaKg, 65);
  assert.equal(sugerirProximaSerie(SUPINO, fazer(60, 10, 'bom')), null);
  assert.equal(sugerirProximaSerie(SUPINO, fazer(60, 4, 'dificil'))?.cargaKg, 55);
  assert.equal(sugerirProximaSerie(SUPINO, fazer(2.5, 4, 'dificil')), null, 'não sugere carga zero');
  const t = concluirSerie(iniciarSerie(iniciarTreino(plano, plano.sessoes[0], [], [], 0), 0), 30000);
  assert.equal(avaliarSerie(t, 'facil').exercicios[0].series[0].esforco, 'facil');
});

test('carga conhecida vira começo prudente, menor depois de pausa', () => {
  const perfil: Perfil = { ...PERFIL, cargasConhecidas: { supino_reto_barra: { kg: 60, reps: 8 } } };
  const normal = cargaInicial(SUPINO, P, perfil);
  assert.ok(normal > 0 && normal <= 60 && normal % 2.5 === 0, String(normal));
  assert.ok(cargaInicial(SUPINO, P, { ...perfil, pausa: 'mais_6_meses' }) < normal);
  assert.equal(cargaInicial(SUPINO, P, PERFIL), 0);
});
