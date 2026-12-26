// Frases que explicam os gráficos com os números da pessoa. Sem cobrança e sem promessa de resultado.
import { inicioDoDia, type Medida, type Ponto, type Semana } from '../domain/progresso';
import { dataMedia, numero, plural } from './formatos';

const UNIDADE: Record<Medida, string> = { kg: 'kg', reps: 'repetições', segundos: 'segundos' };
const UMA: Record<Medida, string> = { kg: 'kg', reps: 'repetição', segundos: 'segundo' };

/** "1 repetição", "12 repetições", "82,5 kg". */
export const comUnidade = (n: number, medida: Medida) => `${numero(n)} ${plural(n, UMA[medida], UNIDADE[medida])}`;

const media = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length;
const umaCasa = (n: number) => numero(Math.round(n * 10) / 10);

export function leituraFrequencia(semanas: Semana[], planejado: number): string {
  const atual = semanas.at(-1)!;
  const completas = semanas.slice(0, -1).slice(-4);
  const plano = `Seu plano tem ${planejado} por semana.`;
  if (completas.length === 0) {
    return `Você treinou ${atual.dias} ${plural(atual.dias, 'dia', 'dias')} nesta semana. ${plano}`;
  }
  const n = media(completas.map((s) => s.dias));
  if (completas.length === 1) return `Na semana passada, você treinou ${n} ${plural(n, 'dia', 'dias')}. ${plano}`;
  return `Nas últimas ${completas.length} semanas completas, você treinou ${umaCasa(n)} ${plural(n, 'dia', 'dias')} por semana, em média. ${plano}`;
}

export function leituraCarga(semanas: Semana[]): string {
  const completas = semanas.slice(0, -1);
  if (completas.length < 2) return 'Com duas semanas completas, você poderá comparar uma com a outra aqui.';
  const ultima = completas.at(-1)!.cargaKg;
  const antes = media(completas.slice(0, -1).map((s) => s.cargaKg));
  const total = `Na semana passada, você levantou ${numero(Math.round(ultima))} kg no total`;
  if (antes === 0 || ultima === 0) return `${total}.`;
  const mudou = Math.round((ultima / antes - 1) * 100);
  const como = mudou === 0 ? 'igual à' : `${Math.abs(mudou)}% ${mudou > 0 ? 'acima da' : 'abaixo da'}`;
  return `${total}, ${como} média das anteriores.`;
}

export function leituraEvolucao(pontos: Ponto[], medida: Medida): string {
  if (pontos.length === 1) return 'Este é o primeiro registro. A linha aparece quando você repetir o exercício.';
  const diferenca = pontos.at(-1)!.valor - pontos[0].valor;
  const inicio = dataMedia(pontos[0].em);
  if (Math.abs(diferenca) < 0.05) return `Você está no mesmo nível desde ${inicio}.`;
  const quanto = comUnidade(Math.round(Math.abs(diferenca) * 10) / 10, medida);
  return diferenca > 0
    ? `Você subiu ${quanto} desde ${inicio}.`
    : `Você está ${quanto} abaixo de ${inicio}. Oscilar entre treinos é normal.`;
}

export function leituraPeso(pontos: Ponto[]): string {
  const { em, valor } = pontos.at(-1)!;
  const quando = inicioDoDia(em) === inicioDoDia(Date.now()) ? 'Hoje' : `Em ${dataMedia(em)}`;
  if (pontos.length === 1) return `${quando}: ${umaCasa(valor)} kg. Anote de novo outro dia para ver a tendência.`;
  const diferenca = valor - pontos[0].valor;
  const mudou = Math.abs(diferenca) < 0.05
    ? 'igual ao'
    : `${umaCasa(Math.abs(diferenca))} kg ${diferenca > 0 ? 'acima do' : 'abaixo do'}`;
  return `${quando}: ${umaCasa(valor)} kg, ${mudou} primeiro registro do gráfico.`;
}
