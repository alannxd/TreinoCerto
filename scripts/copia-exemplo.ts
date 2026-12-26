// Gera uma cópia de segurança com dez semanas de treino inventadas, para testar calendário, gráficos e restauração.
// Uso: npx tsx scripts/copia-exemplo.ts <arquivo.json>
import { writeFileSync } from 'node:fs';
import { EXERCICIOS_POR_ID } from '../src/data/exercises';
import { passoDeCarga } from '../src/domain/carga';
import { montarCopia } from '../src/domain/copia';
import { gerarPlano } from '../src/domain/generator';
import { inicioDaSemana, medidaDe, somarDias } from '../src/domain/progresso';
import { finalizarTreino, iniciarTreino, type TreinoFeito } from '../src/domain/treino';
import type { Perfil } from '../src/domain/types';

const destino = process.argv[2];
if (!destino) throw new Error('Informe o arquivo de destino.');

const agora = Date.now();
const perfil: Perfil = {
  nome: 'Alex', idade: 30, sexo: 'outro', alturaCm: 175, pesoKg: 77.4, objetivo: 'hipertrofia', nivel: 'intermediario',
  diasPorSemana: 4, minutosPorTreino: 60, equipamento: 'academia_completa', restricoes: [],
  experiencia: 'de_6_meses_a_2_anos', pausa: 'treinando',
  saude: { condicoes: [], liberacaoMedica: false, respondidoEm: new Date(agora).toISOString() },
};
// Dias treinados em cada semana, contados a partir da segunda-feira. A última é a semana atual.
const SEMANAS = [[0, 1, 3, 4], [0, 1, 3], [0, 1, 3, 4], [1, 2, 4], [0, 1, 3, 5], [0, 3], [0, 1, 3, 4], [0, 1, 3, 4], [1, 3, 4], [0, 4], [0, 1]];
const primeira = somarDias(inicioDaSemana(agora), -7 * (SEMANAS.length - 1));
const plano = gerarPlano(perfil, new Date(primeira));

const treinos: TreinoFeito[] = [];
let vez = 0;
SEMANAS.forEach((dias, semana) => dias.forEach((dia) => {
  const inicio = somarDias(primeira, semana * 7 + dia) + 18.5 * 3600000;
  if (inicio > agora) return;
  const sessao = plano.sessoes[vez % plano.sessoes.length];
  const vazio = iniciarTreino(plano, sessao, [], [], inicio);
  const parcial = vez % 7 === 5;
  const exercicios = vazio.exercicios.map((e, i) => {
    if (parcial && i > 3) return e;
    const passo = passoDeCarga(EXERCICIOS_POR_ID[e.prescrito.exercicioId]);
    const base = medidaDe(e.prescrito.exercicioId) === 'kg' ? passo * (EXERCICIOS_POR_ID[e.prescrito.exercicioId].composto ? 14 : 5) : 0;
    const cargaKg = base === 0 ? 0 : base + passo * Math.floor(semana / 2);
    return {
      ...e, cargaKg,
      series: Array.from({ length: e.prescrito.series }, (_, n) => ({
        cargaKg, reps: Math.max(e.prescrito.repMin, e.prescrito.repMax - n - ((vez + i) % 3)), em: inicio + (i * 8 + n * 2) * 60000,
      })),
    };
  });
  treinos.push(finalizarTreino({ ...vazio, exercicios }, inicio + 58 * 60000));
  vez++;
}));

const pesos = [79.8, 79.4, 79.6, 78.9, 78.5, 78.7, 78, 77.8, 77.9, 77.4]
  .map((kg, i) => ({ em: somarDias(primeira, i * 7 + 1) + 8 * 3600000, kg }));
const copia = montarCopia({ dados: { perfil, plano }, treinos: treinos.reverse(), pesos, ajustes: { tema: 'sistema' } });
writeFileSync(destino, JSON.stringify(copia));
console.log(`${treinos.length} treinos em ${destino}`);
