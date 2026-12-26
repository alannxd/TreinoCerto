import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { espaco, raio } from '../ui/tema';
import { useTeclado } from '../ui/useTeclado';
import { Congelado } from './Congelado';
import { Icone } from './Icone';
import { Texto } from './Texto';
import { LARGURA_MAXIMA, useTela } from '../ui/useTela';

const ABRIR = { duration: 320, easing: Easing.out(Easing.cubic) };
const FECHAR = { duration: 200, easing: Easing.in(Easing.quad) };

interface Props {
  aberta: boolean;
  titulo: string;
  aoFechar: () => void;
  children: ReactNode;
}

/** Painel que sobe da parte de baixo da tela, ao alcance do polegar. O fundo escurece sem se mover. */
export function Folha({ aberta, titulo, aoFechar, children }: Props) {
  const { cores } = useTema();
  const styles = useEstilos();
  const insets = useSafeAreaInsets();
  const { height } = useTela();
  const teclado = useTeclado();
  const [montada, setMontada] = useState(aberta);
  if (aberta && !montada) setMontada(true);

  const altura = useSharedValue(height * 0.6);
  const subida = useSharedValue(0);
  useEffect(() => {
    if (!montada) return;
    subida.value = aberta
      ? withTiming(1, ABRIR)
      : withTiming(0, FECHAR, (terminou) => {
        if (terminou) scheduleOnRN(setMontada, false);
      });
  }, [aberta, montada, subida]);

  const escurece = useAnimatedStyle(() => ({ opacity: subida.value }));
  const sobe = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - subida.value) * altura.value }] }));

  return (
    <Modal visible={montada} transparent animationType="none" onRequestClose={aoFechar} statusBarTranslucent>
      <View style={[styles.tela, { paddingBottom: teclado }]} pointerEvents={aberta ? 'auto' : 'none'}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.sombra, escurece]}>
          <Pressable accessibilityLabel="Fechar" style={{ flex: 1 }} onPress={aoFechar} />
        </Animated.View>
        <Animated.View
          onLayout={(e) => {
            altura.value = e.nativeEvent.layout.height;
          }}
          style={[styles.folha, { paddingBottom: insets.bottom + espaco.m }, sobe]}
        >
          {/* Ao fechar, o conteúdo continua o mesmo até o painel sair da tela. */}
          <Congelado parado={!aberta}>
            <View style={styles.topo}>
              <Texto tipo="titulo" style={{ flex: 1 }}>{titulo}</Texto>
              <Pressable accessibilityRole="button" accessibilityLabel="Fechar" onPress={aoFechar} style={styles.fechar}>
                <Icone nome="fechar" cor={cores.tinta} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>
          </Congelado>
        </Animated.View>
      </View>
    </Modal>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  tela: { flex: 1, justifyContent: 'flex-end' },
  sombra: { backgroundColor: 'rgba(0,0,0,0.6)' },
  folha: {
    width: '100%', maxWidth: Platform.OS === 'web' ? LARGURA_MAXIMA : undefined, alignSelf: 'center',
    maxHeight: '85%', backgroundColor: cores.fundo,
    borderTopLeftRadius: raio.g, borderTopRightRadius: raio.g,
  },
  topo: { flexDirection: 'row', alignItems: 'center', gap: espaco.p, padding: espaco.m, paddingBottom: espaco.p },
  fechar: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  conteudo: { paddingHorizontal: espaco.m, gap: 10 },
}));
