import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming,
} from 'react-native-reanimated';
import { DOBRA, ENCAIXE } from '../ui/movimento';
import { AMEIXA, fontes, LARANJA, MAGNESIO } from '../ui/tema';
import { Simbolo } from './Marca';
import { Texto } from './Texto';
import { useTela } from '../ui/useTela';

const DOBRA_MS = 420;
const SAIDA_MS = 1250;
const DURACAO_SAIDA_MS = 420;

/**
 * Abertura do app: as anilhas encaixam, a barra vira um sinal de certo e a tela sobe.
 * Não bloqueia toques e não aparece para quem pede menos movimento.
 */
export function Abertura() {
  const semMovimento = useReducedMotion();
  const { height } = useTela();
  const [visivel, setVisivel] = useState(!semMovimento);
  const encaixe = useSharedValue(0);
  const dobra = useSharedValue(0);
  const nome = useSharedValue(0);
  const saida = useSharedValue(0);

  useEffect(() => {
    encaixe.value = withDelay(80, withSpring(1, ENCAIXE));
    dobra.value = withDelay(DOBRA_MS, withSpring(1, DOBRA));
    nome.value = withDelay(DOBRA_MS + 180, withSpring(1, ENCAIXE));
    saida.value = withDelay(
      SAIDA_MS, withTiming(1, { duration: DURACAO_SAIDA_MS, easing: Easing.inOut(Easing.cubic) }),
    );
    const fim = setTimeout(() => setVisivel(false), SAIDA_MS + DURACAO_SAIDA_MS + 50);
    return () => clearTimeout(fim);
  }, [encaixe, dobra, nome, saida]);

  const sobe = useAnimatedStyle(() => ({ transform: [{ translateY: -height * 1.05 * saida.value }] }));
  const surge = useAnimatedStyle(() => ({
    opacity: nome.value, transform: [{ translateY: (1 - nome.value) * 24 }],
  }));

  if (!visivel) return null;
  return (
    <Animated.View
      pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[styles.tela, sobe]}
    >
      <Simbolo tamanho={150} corBarra={MAGNESIO} corAnilha={LARANJA} dobra={dobra} encaixe={encaixe} />
      <Animated.View style={surge}>
        <Texto cor={MAGNESIO} style={styles.nome}>TreinoCerto</Texto>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tela: {
    ...StyleSheet.absoluteFill, backgroundColor: AMEIXA, alignItems: 'center', justifyContent: 'center',
    gap: 12, zIndex: 10,
  },
  nome: { fontFamily: fontes.gigante, fontSize: 52, lineHeight: 60 },
});
