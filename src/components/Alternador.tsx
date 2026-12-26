import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { ENCAIXE } from '../ui/movimento';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { raio } from '../ui/tema';
import { Texto } from './Texto';

interface Props<T extends string> {
  opcoes: { valor: T; rotulo: string }[];
  valor: T;
  aoMudar: (valor: T) => void;
}

/** Troca entre visões da mesma tela. A peça escolhida desliza até o lugar. */
export function Alternador<T extends string>({ opcoes, valor, aoMudar }: Props<T>) {
  const { cores } = useTema();
  const styles = useEstilos();
  const [largura, setLargura] = useState(0);
  const parte = largura / opcoes.length;
  const indice = opcoes.findIndex((o) => o.valor === valor);
  const posicao = useSharedValue(indice);
  useEffect(() => {
    posicao.value = withSpring(indice, ENCAIXE);
  }, [posicao, indice]);
  const animado = useAnimatedStyle(() => ({ transform: [{ translateX: posicao.value * parte }] }), [parte]);

  return (
    <View style={styles.trilho} accessibilityRole="tablist">
      <View style={StyleSheet.absoluteFill} onLayout={(e) => setLargura(e.nativeEvent.layout.width - 8)} />
      <Animated.View style={[styles.peca, { width: parte }, animado]} />
      {opcoes.map((o) => (
        <Pressable
          key={o.valor} accessibilityRole="tab" accessibilityState={{ selected: o.valor === valor }}
          onPress={() => aoMudar(o.valor)} style={styles.opcao}
        >
          <Texto tipo="subtitulo" cor={o.valor === valor ? cores.fundo : cores.tintaSuave}>{o.rotulo}</Texto>
        </Pressable>
      ))}
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  trilho: { flexDirection: 'row', backgroundColor: cores.cartao, borderRadius: raio.m, padding: 4 },
  peca: { position: 'absolute', left: 4, top: 4, bottom: 4, borderRadius: raio.p, backgroundColor: cores.tinta },
  opcao: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
}));
