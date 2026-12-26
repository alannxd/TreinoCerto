import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/**
 * Espaço que o teclado ocupa. Com o app desenhado de borda a borda, o Android não encolhe mais a janela,
 * então a tela precisa abrir esse espaço para o campo não ficar escondido.
 */
export function useTeclado(): number {
  const [altura, setAltura] = useState(0);
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const abre = Keyboard.addListener('keyboardDidShow', (e) => setAltura(e.endCoordinates.height));
    const fecha = Keyboard.addListener('keyboardDidHide', () => setAltura(0));
    return () => {
      abre.remove();
      fecha.remove();
    };
  }, []);
  return altura;
}
