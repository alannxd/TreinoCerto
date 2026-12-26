// O navegador não agenda avisos: o fim do descanso toca e vibra só com o app aberto na tela.
import type { Lembrete } from '../domain/lembrete';

let contexto: AudioContext | undefined;
let comSom = false;

/** O navegador só libera som depois de um toque na tela, e volta a bloquear quando a página sai da frente. */
function liberarSom(): void {
  if (!comSom || typeof AudioContext === 'undefined') return;
  if (!contexto) {
    // No iPhone, este tipo toca junto com a música em vez de interromper.
    const sessao = (navigator as { audioSession?: { type: string } }).audioSession;
    if (sessao) sessao.type = 'ambient';
    contexto = new AudioContext();
  }
  if (contexto.state !== 'running') contexto.resume().catch(() => {});
}
if (typeof document !== 'undefined') document.addEventListener('click', liberarSom, true);

function tocar(): void {
  if (!contexto || contexto.state !== 'running') return;
  [660, 660, 880].forEach((tom, i) => {
    const inicio = contexto!.currentTime + i * 0.22;
    const fim = inicio + (i === 2 ? 0.4 : 0.15);
    const nota = contexto!.createOscillator();
    const volume = contexto!.createGain();
    nota.frequency.value = tom;
    volume.gain.setValueAtTime(0.0001, inicio);
    volume.gain.exponentialRampToValueAtTime(0.5, inicio + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, fim);
    nota.connect(volume).connect(contexto!.destination);
    nota.start(inicio);
    nota.stop(fim);
  });
}

export function prepararAvisos(): void {}
export function cancelarAviso(): void {}
export function agendarAviso(_ateMs: number, _aSeguir: string, som: boolean): void {
  comSom = som;
  liberarSom();
}
/** Chamado quando o descanso acaba com o app na tela. */
export function vibrarFim(): void {
  navigator.vibrate?.([300, 200, 300]);
  if (comSom) tocar();
}

export async function pedirPermissao(): Promise<boolean> {
  return true;
}
export function agendarLembretes(_lembrete: Lembrete | undefined): void {}
export const temPermissao = async () => true;
