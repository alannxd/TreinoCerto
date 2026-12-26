import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { TOQUE, TROCA_DE_COR } from '../ui/movimento';

const PressableAnimado = Animated.createAnimatedComponent(Pressable);

interface Props extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  /** Quanto encolhe ao toque. Áreas grandes pedem um valor mais perto de 1. */
  escala?: number;
}

/** Área tocável que afunda com mola e troca de cor aos poucos. */
export function Toque({ style, escala = 0.96, ...resto }: Props) {
  const tamanho = useSharedValue(1);
  const animado = useAnimatedStyle(() => ({ transform: [{ scale: tamanho.value }] }));
  return (
    <PressableAnimado
      accessibilityRole="button"
      {...resto}
      onPressIn={(e) => {
        tamanho.set(withSpring(escala, TOQUE));
        resto.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        tamanho.set(withSpring(1, TOQUE));
        resto.onPressOut?.(e);
      }}
      style={[TROCA_DE_COR, style, animado]}
    />
  );
}
