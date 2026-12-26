import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation, Easing, ReduceMotion, useAnimatedProps, useSharedValue, withTiming, ZoomIn,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

const CirculoAnimado = Animated.createAnimatedComponent(Circle);
const RAIO = 43;
const VOLTA = 2 * Math.PI * RAIO;

interface Props {
  inicioMs: number;
  ateMs: number;
  tamanho: number;
  cor: string;
  children: ReactNode;
}

/** Anilha vista de frente, que esvazia até o fim do descanso. Roda fora do JavaScript, então não engasga. */
export function AnelDescanso({ inicioMs, ateMs, tamanho, cor, children }: Props) {
  const resta = useSharedValue(1);

  useEffect(() => {
    const falta = Math.max(0, ateMs - Date.now());
    resta.value = Math.min(1, falta / Math.max(1, ateMs - inicioMs));
    // O anel é informação de tempo, não enfeite: continua mesmo com "reduzir movimento".
    resta.value = withTiming(0, { duration: falta, easing: Easing.linear, reduceMotion: ReduceMotion.Never });
    return () => cancelAnimation(resta);
  }, [inicioMs, ateMs, resta]);

  const animado = useAnimatedProps(() => ({ strokeDashoffset: VOLTA * (1 - resta.value) }));

  return (
    <Animated.View
      entering={ZoomIn.delay(120).springify().mass(1).damping(15).stiffness(170)}
      style={{ width: tamanho, height: tamanho }}
    >
      <Svg width={tamanho} height={tamanho} viewBox="0 0 100 100" style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={50} cy={50} r={RAIO} stroke={cor} strokeOpacity={0.18} strokeWidth={13} fill="none" />
        <CirculoAnimado
          cx={50} cy={50} r={RAIO} stroke={cor} strokeWidth={13} fill="none"
          strokeDasharray={VOLTA} animatedProps={animado}
        />
      </Svg>
      <View style={styles.centro}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  centro: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
