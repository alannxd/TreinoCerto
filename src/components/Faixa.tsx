import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../ui/TemaContexto';

/** Cobre a área do relógio ou dos botões do Android, para o texto rolado não se misturar com eles. */
export function Faixa({ lado, cor }: { lado: 'topo' | 'base'; cor?: string }) {
  const { cores } = useTema();
  const insets = useSafeAreaInsets();
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute', left: 0, right: 0, backgroundColor: cor ?? cores.fundo,
        ...(lado === 'topo' ? { top: 0, height: insets.top } : { bottom: 0, height: insets.bottom }),
      }}
    />
  );
}
