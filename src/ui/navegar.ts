import { router, type Href } from 'expo-router';

const INTERVALO_MS = 600;
let ultima = 0;

/** Abre uma tela. Ignora o segundo toque de um toque duplo, que abriria a mesma tela duas vezes. */
export function abrirTela(destino: Href): void {
  const agora = Date.now();
  if (agora - ultima < INTERVALO_MS) return;
  ultima = agora;
  router.push(destino);
}
