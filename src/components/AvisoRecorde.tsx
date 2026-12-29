import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { espaco, raio } from '../ui/tema';
import { Icone } from './Icone';
import { Texto } from './Texto';

/** Aparece quando a série passa a melhor marca da pessoa. */
export function AvisoRecorde({ texto }: { texto: string }) {
  const { cores } = useTema();
  const styles = useEstilos();
  return (
    <Animated.View entering={ZoomIn.duration(220)} accessible accessibilityLiveRegion="polite" style={styles.caixa}>
      <Icone nome="trofeu" cor={cores.fundo} tamanho={28} />
      <View style={{ flex: 1 }}>
        <Texto tipo="subtitulo" cor={cores.fundo}>Novo recorde</Texto>
        <Texto tipo="nota" cor={cores.fundo}>{texto}</Texto>
      </View>
    </Animated.View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  caixa: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: espaco.m, paddingVertical: espaco.p,
    backgroundColor: cores.tinta, borderRadius: raio.m,
  },
}));
