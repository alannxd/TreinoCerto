import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useTema } from '../ui/TemaContexto';
import { fontes } from '../ui/tema';
import { Texto } from './Texto';

// Geometria em um quadro de 100 x 100. É a mesma de assets/marca.svg.
const VERTICE = { x: 38, y: 76 };
const TRACO = 14;
const CURTO = { comprimento: 34, anilha: 30, reto: 180, dobrado: 225 };
const LONGO = { comprimento: 70, anilha: 44, reto: 360, dobrado: 315 };
/** Deslocamento que centraliza a barra quando ela está reta. */
const RETA = { x: -6, y: -26 };

interface PropsSimbolo {
  tamanho: number;
  corBarra: string;
  corAnilha: string;
  /** 0 = barra reta, 1 = sinal de certo. Sem valor, fica dobrada. */
  dobra?: SharedValue<number>;
  /** 0 = anilhas fora da barra, 1 = encaixadas. */
  encaixe?: SharedValue<number>;
}

function Braco({ parte, u, corBarra, corAnilha, dobra, encaixe }: {
  parte: typeof CURTO; u: number; corBarra: string; corAnilha: string;
  dobra: SharedValue<number>; encaixe: SharedValue<number>;
}) {
  const giro = useAnimatedStyle(() => ({
    transform: [{ rotate: `${parte.reto + (parte.dobrado - parte.reto) * dobra.value}deg` }],
  }));
  const deslize = useAnimatedStyle(() => ({
    opacity: Math.min(1, encaixe.value * 2),
    transform: [{ translateX: (1 - encaixe.value) * 60 * u }],
  }));
  const meio = (TRACO / 2) * u;
  return (
    <Animated.View
      style={[
        {
          position: 'absolute', left: VERTICE.x * u - meio, top: VERTICE.y * u - meio,
          width: (parte.comprimento + TRACO) * u, height: TRACO * u, borderRadius: meio,
          backgroundColor: corBarra, transformOrigin: [meio, meio, 0],
        },
        giro,
      ]}
    >
      <Animated.View
        style={[
          {
            position: 'absolute', left: (parte.comprimento - 9) * u, top: ((TRACO - parte.anilha) / 2) * u,
            width: TRACO * u, height: parte.anilha * u, borderRadius: 4 * u, backgroundColor: corAnilha,
          },
          deslize,
        ]}
      />
    </Animated.View>
  );
}

/** Símbolo da marca: a barra carregada que vira um sinal de certo. */
export function Simbolo({ tamanho, corBarra, corAnilha, dobra, encaixe }: PropsSimbolo) {
  const pronto = useSharedValue(1);
  const d = dobra ?? pronto;
  const e = encaixe ?? pronto;
  const u = tamanho / 100;
  const centro = useAnimatedStyle(() => ({
    transform: [{ translateX: RETA.x * u * (1 - d.value) }, { translateY: RETA.y * u * (1 - d.value) }],
  }));
  const comum = { u, corBarra, corAnilha, dobra: d, encaixe: e };
  return (
    <Animated.View style={[{ width: tamanho, height: tamanho }, centro]}>
      <Braco parte={LONGO} {...comum} />
      <Braco parte={CURTO} {...comum} />
    </Animated.View>
  );
}

/** Símbolo e nome, para o topo das telas. */
export function Marca({ cor }: { cor?: string }) {
  const { cores } = useTema();
  const tinta = cor ?? cores.tinta;
  return (
    <View style={styles.marca} accessible accessibilityLabel="TreinoCerto">
      <Simbolo tamanho={34} corBarra={tinta} corAnilha={cor ?? cores.marca} />
      <Texto cor={tinta} style={styles.nome}>TreinoCerto</Texto>
    </View>
  );
}

const styles = StyleSheet.create({
  marca: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nome: { fontFamily: fontes.gigante, fontSize: 25, lineHeight: 30 },
});
