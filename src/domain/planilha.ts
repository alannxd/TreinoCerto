// Histórico em CSV, uma linha por série. Ponto e vírgula e vírgula decimal, como as planilhas em português esperam.
import type { SerieFeita, TreinoFeito } from './treino';

const CABECALHO = ['Data', 'Início', 'Treino', 'Exercício', 'Série', 'Carga (kg)', 'Repetições', 'Segundos', 'Como foi'];
const ESFORCO: Record<NonNullable<SerieFeita['esforco']>, string> = { facil: 'Fácil', bom: 'Bom', dificil: 'Difícil' };

const dois = (n: number) => String(n).padStart(2, '0');
const decimal = (n: number) => String(n).replace('.', ',');

/** Os nomes podem vir de uma cópia alterada: um texto que começa como fórmula não pode ser executado pela planilha. */
function texto(s: string): string {
  const seguro = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[";\n\r]/.test(seguro) ? `"${seguro.replaceAll('"', '""')}"` : seguro;
}

/** Do treino mais antigo para o mais novo. A marca no começo faz o Excel ler os acentos. */
export function montarPlanilha(historico: TreinoFeito[]): string {
  const linhas = [...historico].sort((a, b) => a.inicioMs - b.inicioMs).flatMap((t) => {
    const d = new Date(t.inicioMs);
    const data = `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()}`;
    const hora = `${dois(d.getHours())}:${dois(d.getMinutes())}`;
    return t.exercicios.flatMap(({ prescrito, series }) => series.map((s, i) => {
      const segundos = prescrito.unidade === 'segundos';
      return [
        data, hora, texto(t.nome), texto(prescrito.nome), i + 1, decimal(s.cargaKg),
        segundos ? '' : s.reps, segundos ? s.reps : '', s.esforco ? ESFORCO[s.esforco] : '',
      ].join(';');
    }));
  });
  return `\uFEFF${[CABECALHO.join(';'), ...linhas].join('\r\n')}\r\n`;
}
