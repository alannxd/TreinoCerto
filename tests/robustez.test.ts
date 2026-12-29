import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXERCICIOS_POR_ID } from '../src/data/exercises';
import { gerarPlano, prescrever } from '../src/domain/generator';
import { lembrarCopia, somarDias } from '../src/domain/progresso';
import { planoComSumido, refazerPlano } from '../src/domain/prontos';
import {
  concluirSerie, desfazerSerie, encerrarDescanso, fimDoTreino, finalizarTreino, gruposComDor, iniciarSerie, iniciarTreino,
  irPara, marcarDor, prepararExercicio, repsPadrao, sugestoesDeTroca, terminado, trocarNoPlano, trocarNoTreino, type TreinoFeito,
} from '../src/domain/treino';
import type { ExercicioPrescrito, Perfil } from '../src/domain/types';

const PERFIL: Perfil = {
  nome: 'Teste', idade: 30, sexo: 'outro', alturaCm: 175, pesoKg: 75, objetivo: 'hipertrofia',
  nivel: 'intermediario', diasPorSemana: 4, minutosPorTreino: 60, equipamento: 'academia_completa', restricoes: [],
};
const PLANO = gerarPlano(PERFIL, new Date(2026, 9, 1));
const SUPINO = EXERCICIOS_POR_ID.supino_reto_barra;
const faixa = (repMin: number, repMax: number): ExercicioPrescrito => ({ ...prescrever(SUPINO, PERFIL), repMin, repMax });
const feito = (p: ExercicioPrescrito, cargaKg: number, reps: number, inicioMs = 1): TreinoFeito => ({
  id: String(inicioMs), planoId: 'p', sessaoId: 's', nome: 'Treino A - Superior', ordem: 0, inicioMs, fimMs: inicioMs + 1,
  parcial: false, exercicios: [{ prescrito: p, series: [1, 2, 3].map((em) => ({ cargaKg, reps, em })) }],
});

test('qualquer sequência de toques mantém o treino coerente', () => {
  let semente = 1;
  const sorte = (n: number) => {
    semente = (semente * 1103515245 + 12345) & 0x7fffffff;
    return Math.floor(semente / 65536) % n;
  };
  for (let rodada = 0; rodada < 600; rodada++) {
    let agora = 1e12;
    let t = iniciarTreino(PLANO, PLANO.sessoes[sorte(4)], [], [], agora, PERFIL);
    let ultimo: string | null = null;
    for (let i = 0; i < 40; i++) {
      agora += 1000 + sorte(60000);
      const atual = t.exercicios[t.atual];
      const id = atual.prescrito.exercicioId;
      const acao = sorte(9);
      if (acao < 4 && t.serieInicioMs !== null) {
        t = concluirSerie(t, agora);
        ultimo = id;
      } else if (acao < 4 && !terminado(atual)) t = iniciarSerie(t, agora);
      else if (acao === 4) t = irPara(t, sorte(t.exercicios.length));
      else if (acao === 5 && sorte(3) === 0 && !terminado(atual)) t = marcarDor(t);
      else if (acao === 6 && !terminado(atual)) {
        const [novo] = sugestoesDeTroca(id, PERFIL, t.exercicios.map((e) => e.prescrito.exercicioId), gruposComDor(t));
        if (novo) t = trocarNoTreino(t, prepararExercicio(prescrever(novo, PERFIL), []));
      } else if (acao === 7) t = encerrarDescanso(t);
      else if (acao === 8 && t.descanso) {
        t = desfazerSerie(t);
        ultimo = null;
      }
      const ids = t.exercicios.map((e) => e.prescrito.exercicioId);
      assert.equal(new Set(ids).size, ids.length);
      assert.ok(t.exercicios[t.atual]);
      assert.ok(t.exercicios.every((e) => e.series.length <= e.prescrito.series));
      if (ultimo) assert.equal(t.ultimo === null ? null : ids[t.ultimo], ultimo, 'a correção vale para a série certa');
    }
  }
});

test('ao mudar a faixa de repetições, a carga e as repetições se ajustam', () => {
  const mais = prepararExercicio(faixa(15, 20), [feito(faixa(3, 6), 100, 4)]);
  assert.ok(mais.cargaKg < 75 && mais.cargaKg >= 50, String(mais.cargaKg));
  assert.equal(mais.cargaReduzida, true);
  assert.equal(repsPadrao(mais), 15);
  const menos = prepararExercicio(faixa(5, 5), [feito(faixa(6, 12), 60, 12)]);
  assert.deepEqual([menos.cargaKg, repsPadrao(menos), menos.cargaReduzida], [60, 5, undefined], 'nunca sobe sozinho');
  const igual = prepararExercicio(faixa(6, 12), [feito(faixa(6, 12), 60, 14)]);
  assert.deepEqual([igual.cargaKg, repsPadrao(igual)], [60, 14]);
});

test('relógio esquecido não vira marca nem duração do treino', () => {
  const prancha = prescrever(EXERCICIOS_POR_ID.prancha, PERFIL);
  const novo = () => iniciarSerie(iniciarTreino(PLANO, { ...PLANO.sessoes[0], exercicios: [prancha] }, [], [], 0, PERFIL), 0);
  assert.equal(concluirSerie(novo(), 45000).exercicios[0].series[0].reps, 45);
  assert.equal(concluirSerie(novo(), 3 * 3600000).exercicios[0].series[0].reps, prancha.repMin);
  const t = concluirSerie(novo(), 45000);
  assert.equal(fimDoTreino(t, 10 * 60000), 10 * 60000);
  assert.equal(fimDoTreino(t, 5 * 3600000), 45000);
  assert.ok(finalizarTreino(t, fimDoTreino(t, 5 * 3600000)).fimMs >= t.inicioMs);
});

test('trocar um exercício no plano recalcula o tempo do treino', () => {
  const [sessao] = PLANO.sessoes;
  const { exercicioId } = sessao.exercicios[0];
  const longo = { ...prescrever(EXERCICIOS_POR_ID.pulldown_braco_reto, PERFIL), descansoSegundos: 600 };
  assert.ok(trocarNoPlano(PLANO, PERFIL, exercicioId, longo).sessoes[0].duracaoEstimadaMin > sessao.duracaoEstimadaMin);
});

test('plano com exercício retirado do app é refeito', () => {
  const velho = structuredClone(PLANO);
  velho.sessoes[0].exercicios[0].exercicioId = 'nao_existe';
  assert.equal(planoComSumido(PLANO), false);
  assert.equal(planoComSumido(velho), true);
  assert.equal(planoComSumido(refazerPlano(velho, PERFIL)), false);
});

test('lembra da cópia só com treinos novos e no máximo uma vez por mês', () => {
  const agora = new Date(2026, 11, 29).getTime();
  const treinos = (n: number, em = agora - 1000) => Array.from({ length: n }, () => feito(faixa(6, 12), 60, 10, em));
  assert.equal(lembrarCopia(treinos(7), 0, 0, agora), false);
  assert.equal(lembrarCopia(treinos(8), 0, 0, agora), true);
  assert.equal(lembrarCopia(treinos(8), 0, somarDias(agora, -5), agora), false, 'adiado');
  assert.equal(lembrarCopia(treinos(8), somarDias(agora, -40), 0, agora), true);
  assert.equal(lembrarCopia(treinos(8, somarDias(agora, -50)), somarDias(agora, -40), 0, agora), false, 'tudo já está na cópia');
});
