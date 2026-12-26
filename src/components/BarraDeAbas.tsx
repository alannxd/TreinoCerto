import type { Tabs } from 'expo-router';
import { useEffect, type ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ENCAIXE } from '../ui/movimento';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { AMEIXA, fontes, raio } from '../ui/tema';
import { useTeclado } from '../ui/useTeclado';
import { Icone, type NomeIcone } from './Icone';
import { Texto } from './Texto';
import { useTela } from '../ui/useTela';

type PropsAbas = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const ICONES: Record<string, NomeIcone> = {
  index: 'treinos', exercicios: 'exercicios', progresso: 'progresso', perfil: 'perfil',
};
const LARGURA_ANILHA = 58;

/** Menu inferior. Uma anilha desliza pela barra até a aba escolhida. */
export function BarraDeAbas({ state, descriptors, emitter, navigateToTab }: PropsAbas) {
  const { cores } = useTema();
  const styles = useEstilos();
  const insets = useSafeAreaInsets();
  const { width } = useTela();
  const teclado = useTeclado();
  const aba = width / state.routes.length;
  const alvo = aba * state.index + (aba - LARGURA_ANILHA) / 2;
  const x = useSharedValue(alvo);

  useEffect(() => {
    x.value = withSpring(alvo, ENCAIXE);
  }, [x, alvo]);

  const animado = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  if (teclado > 0) return null;

  return (
    <View style={[styles.barra, { paddingBottom: insets.bottom + 6 }]} accessibilityRole="tablist">
      <Animated.View style={[styles.anilha, animado]} />
      {state.routes.map((rota, i) => {
        const ativa = state.index === i;
        const titulo = descriptors[rota.key].options.title ?? rota.name;
        return (
          <Pressable
            key={rota.key}
            accessibilityRole="tab"
            accessibilityLabel={titulo}
            accessibilityState={{ selected: ativa }}
            onPress={() => {
              const evento = emitter.emit({ type: 'tabPress', target: rota.key, canPreventDefault: true });
              if (!ativa && !evento.defaultPrevented) navigateToTab(rota.key);
            }}
            style={styles.aba}
          >
            <View style={styles.icone}>
              <Icone nome={ICONES[rota.name]} cor={ativa ? AMEIXA : cores.tintaSuave} tamanho={25} />
            </View>
            <Texto
              cor={ativa ? cores.tinta : cores.tintaSuave} style={styles.nome}
              maxFontSizeMultiplier={1.3} numberOfLines={1} adjustsFontSizeToFit
            >
              {titulo}
            </Texto>
          </Pressable>
        );
      })}
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  barra: {
    flexDirection: 'row', backgroundColor: cores.cartao, borderTopWidth: 1, borderTopColor: cores.borda, paddingTop: 8,
  },
  anilha: {
    position: 'absolute', top: 8, left: 0, width: LARGURA_ANILHA, height: 34,
    borderRadius: raio.p, backgroundColor: cores.marca,
  },
  aba: { flex: 1, alignItems: 'center', gap: 3, minHeight: 56 },
  icone: { height: 34, justifyContent: 'center' },
  nome: { fontFamily: fontes.corpoForte, fontSize: 13, lineHeight: 18 },
}));
