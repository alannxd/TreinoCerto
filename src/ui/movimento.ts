// Movimento da identidade: coisas pesadas que deslizam e encaixam.
// O Reanimated já desliga estas animações quando o sistema pede menos movimento.
import { FadeInDown, FadeInLeft, FadeInRight } from 'react-native-reanimated';

/** Encaixe de anilha: chega rápido, com um leve recuo. */
export const ENCAIXE = { damping: 15, stiffness: 190, mass: 0.9 };
/** A barra vira o sinal de certo: passa um pouco do ponto e assenta em menos de um segundo. */
export const DOBRA = { damping: 13, stiffness: 190, mass: 1 };
/** Resposta ao toque: curta e firme. */
export const TOQUE = { damping: 18, stiffness: 420, mass: 0.6 };

/** Entrada de itens em sequência. O atraso para no oitavo, para listas longas não demorarem. */
export const entrar = (ordem = 0) =>
  FadeInDown.delay(Math.min(ordem, 8) * 45).springify().mass(1).damping(18).stiffness(170);

/** Avançar vem da direita, voltar vem da esquerda. */
export const entrarDoLado = (volta = false) =>
  (volta ? FadeInLeft : FadeInRight).springify().mass(1).damping(22).stiffness(190);

/** Troca de cor suave, para itens que mudam de estado. */
export const TROCA_DE_COR = {
  transitionProperty: ['backgroundColor', 'borderColor'] as ('backgroundColor' | 'borderColor')[],
  transitionDuration: 180,
};
