import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Congelado } from './Congelado';
import { useTela } from '../ui/useTela';

const ABRIR = { duration: 460, easing: Easing.out(Easing.cubic) };
const FECHAR = { duration: 440, easing: Easing.inOut(Easing.cubic) };

interface Props {
  aberta: boolean;
  cor: string;
  /** Chamado quando a cor terminou de tomar a tela. */
  aoCobrir: () => void;
  children: ReactNode;
}

/**
 * Cor que nasce no botão de baixo, toma a tela e depois volta para ele.
 * Um só valor comanda a cor e o conteúdo, na ida e na volta. A peça só sai da tela quando a volta termina,
 * por isso nada some antes da hora.
 */
export function Cobertura({ aberta, cor, aoCobrir, children }: Props) {
  const { width, height } = useTela();
  const [montada, setMontada] = useState(aberta);
  if (aberta && !montada) setMontada(true);
  // Quem reabre o app no meio do descanso já encontra a tela pronta.
  const passo = useSharedValue(aberta ? 1 : 0);

  useEffect(() => {
    if (!montada) return;
    passo.value = aberta
      ? withTiming(1, ABRIR, (terminou) => {
        if (terminou) scheduleOnRN(aoCobrir);
      })
      : withTiming(0, FECHAR, (terminou) => {
        if (terminou) scheduleOnRN(setMontada, false);
      });
  }, [aberta, montada, passo, aoCobrir]);

  const raio = Math.hypot(width / 2, height);
  const onda = useAnimatedStyle(() => ({ transform: [{ scale: passo.value }] }));
  const conteudo = useAnimatedStyle(() => ({
    opacity: interpolate(passo.value, [0.72, 0.98], [0, 1], 'clamp'),
    transform: [{ translateY: interpolate(passo.value, [0.72, 1], [18, 0], 'clamp') }],
  }));

  if (!montada) return null;
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]} pointerEvents={aberta ? 'auto' : 'none'}>
      <Animated.View
        style={[
          {
            position: 'absolute', width: raio * 2, height: raio * 2, borderRadius: raio, backgroundColor: cor,
            left: width / 2 - raio, top: height - raio - 50,
          },
          onda,
        ]}
      />
      <Animated.View style={[{ flex: 1 }, conteudo]}>
        {/* Na volta, o conteúdo continua o mesmo até sair da tela. */}
        <Congelado parado={!aberta}>{children}</Congelado>
      </Animated.View>
    </View>
  );
}
