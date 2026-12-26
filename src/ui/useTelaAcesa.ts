import { useKeepAwake } from 'expo-keep-awake';

/** Mantém a tela acesa enquanto o componente está montado. */
export const useTelaAcesa = (): void => useKeepAwake();
