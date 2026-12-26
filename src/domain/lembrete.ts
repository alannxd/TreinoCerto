// Lembrete de treino: opcional, nos dias e no horário que a pessoa escolher.
export interface Lembrete {
  ativo: boolean;
  /** 0 é domingo e 6 é sábado, como em Date. */
  dias: number[];
  hora: number;
  minuto: number;
}

const DIAS_SUGERIDOS: Record<number, number[]> = {
  2: [2, 5], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6],
};

export const lembretePadrao = (diasPorSemana: number): Lembrete =>
  ({ ativo: false, dias: DIAS_SUGERIDOS[diasPorSemana] ?? [1, 3, 5], hora: 18, minuto: 0 });

export function lembreteValido(v: unknown): v is Lembrete {
  if (typeof v !== 'object' || v === null) return false;
  const l = v as Record<string, unknown>;
  const inteiro = (n: unknown, max: number) => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= max;
  return typeof l.ativo === 'boolean' && inteiro(l.hora, 23) && inteiro(l.minuto, 59) &&
    Array.isArray(l.dias) && l.dias.every((d) => inteiro(d, 6)) && new Set(l.dias).size === l.dias.length;
}

/** Soma minutos dando a volta no dia. */
export function mudarHorario(l: Lembrete, minutos: number): Lembrete {
  const total = (((l.hora * 60 + l.minuto + minutos) % 1440) + 1440) % 1440;
  return { ...l, hora: Math.floor(total / 60), minuto: total % 60 };
}
