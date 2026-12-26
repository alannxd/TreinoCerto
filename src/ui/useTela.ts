import { Platform, useWindowDimensions } from 'react-native';

/** No computador, o app fica em uma coluna. O mesmo valor está em public/index.html. */
export const LARGURA_MAXIMA = 480;

/** Tamanho da área do app, que em tela larga é menor que a janela. */
export function useTela(): { width: number; height: number } {
  const { width, height } = useWindowDimensions();
  return { width: Platform.OS === 'web' ? Math.min(width, LARGURA_MAXIMA) : width, height };
}
