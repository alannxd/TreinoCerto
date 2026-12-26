// Imprime um plano de exemplo no terminal: npm run exemplo
import { gerarPlano } from '../src/domain/generator';

const plano = gerarPlano({
  nome: 'Exemplo',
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
});

console.log(plano.divisao);
for (const s of plano.sessoes) {
  console.log(`\n${s.nome} (${s.duracaoEstimadaMin} min)`);
  for (const e of s.exercicios) {
    const un = e.unidade === 'segundos' ? 's' : '';
    console.log(`  ${e.nome}: ${e.series}x${e.repMin}-${e.repMax}${un}, descanso ${e.descansoSegundos}s`);
  }
}
console.log('\nVolume:', plano.volumeSemanalPorGrupo);
console.log(plano.observacoes.join('\n'));
