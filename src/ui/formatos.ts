// Datas, tempos e cargas em texto.
import type { SerieFeita } from '../domain/treino';
import type { Exercicio, Unidade } from '../domain/types';

export const plural = (n: number, um: string, varios: string) => (n === 1 ? um : varios);

/** 95 vira "1:35". */
export function relogio(segundos: number): string {
  const s = Math.max(0, Math.floor(segundos));
  const h = Math.floor(s / 3600);
  const min = Math.floor((s % 3600) / 60);
  const resto = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(min).padStart(2, '0')}:${resto}` : `${min}:${resto}`;
}

export const numero = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

export const carga = (kg: number) => (kg === 0 ? 'Sem carga' : `${numero(kg)} kg`);

export function serieEmTexto(s: SerieFeita, unidade: Unidade): string {
  const quanto = unidade === 'segundos' ? `${s.reps} s` : s.cargaKg === 0 ? `${s.reps} reps` : `x ${s.reps}`;
  return s.cargaKg === 0 ? quanto : `${numero(s.cargaKg)} kg ${quanto}`;
}

const inicioDoDia = (ms: number) => new Date(ms).setHours(0, 0, 0, 0);

export function haQuantoTempo(ms: number, agora = Date.now()): string {
  const dias = Math.round((inicioDoDia(agora) - inicioDoDia(ms)) / 86400000);
  if (dias <= 0) return 'hoje';
  return dias === 1 ? 'ontem' : `há ${dias} dias`;
}

export const comMaiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const dataLonga = (ms: number) =>
  comMaiuscula(new Date(ms).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }));

/** 21/12 */
export const dataCurta = (ms: number) =>
  new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

/** "21 de dezembro", com o ano só quando não é o atual. */
export function dataMedia(ms: number): string {
  const d = new Date(ms);
  const outroAno = d.getFullYear() !== new Date().getFullYear();
  return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', ...(outroAno ? { year: 'numeric' } : {}) });
}

export const nomeDoMes = (d: Date) => `${d.toLocaleDateString('pt-BR', { month: 'long' })} ${d.getFullYear()}`;

/** 18:05 */
export const horario = (h: { hora: number; minuto: number }) =>
  `${String(h.hora).padStart(2, '0')}:${String(h.minuto).padStart(2, '0')}`;

export const hora = (ms: number) =>
  new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

/** Diz o que o número da carga representa, para o registro ser sempre igual. */
export function notaDaCarga(e: Exercicio): string {
  return {
    halter: 'kg do halter',
    halteres: 'kg em cada halter',
    corpo: 'kg extra, 0 se só o corpo',
    barra: 'kg, contando a barra',
    barra_olimpica: 'kg, contando a barra',
    aparelho: 'kg no aparelho',
  }[e.carga];
}
