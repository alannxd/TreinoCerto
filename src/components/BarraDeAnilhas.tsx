import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import { ENCAIXE, TROCA_DE_COR } from '../ui/movimento';
import { misturar } from '../ui/tema';

export interface ParteDaBarra {
  /** 0 a 1. A anilha aparece no começo e cresce conforme o trabalho é feito. */
  progresso: number;
  /** Cor própria da anilha. Sem ela, usa a cor da barra. */
  cor?: string;
  atual?: boolean;
}

interface Props {
  partes: ParteDaBarra[];
  cor: string;
  /** Cor de trás. A barra é uma mistura sólida das duas, sem transparência. */
  fundo: string;
  altura?: number;
  rotulo: string;
  /** Já aparece com as anilhas no lugar, sem a sequência de entrada. */
  entraMontada?: boolean;
}

const PONTO = 10;
const PONTO_ATUAL = 16;
const MENOR_ANILHA = 0.6;

function Etapa({ parte, cor, corBarra, altura, ordem, entraMontada }: {
  parte: ParteDaBarra; cor: string; corBarra: string; altura: number; ordem: number; entraMontada: boolean;
}) {
  const alvo = parte.progresso > 0 ? MENOR_ANILHA + (1 - MENOR_ANILHA) * Math.min(1, parte.progresso) : 0;
  const tamanho = useSharedValue(entraMontada ? alvo : 0);
  const ponto = useSharedValue(parte.atual ? 1 : PONTO / PONTO_ATUAL);

  useEffect(() => {
    // Só a primeira carga entra em sequência. Depois, responde na hora.
    tamanho.value = withDelay(tamanho.value === 0 ? ordem * 45 : 0, withSpring(alvo, ENCAIXE));
  }, [tamanho, alvo, ordem]);
  useEffect(() => {
    ponto.value = withSpring(parte.atual ? 1 : PONTO / PONTO_ATUAL, ENCAIXE);
  }, [ponto, parte.atual]);

  const anilha = useAnimatedStyle(() => ({ transform: [{ scale: Math.max(0, tamanho.value) }] }));
  const marca = useAnimatedStyle(() => ({ transform: [{ scale: ponto.value }] }));
  return (
    <View style={styles.vaga}>
      <Animated.View style={[styles.ponto, TROCA_DE_COR, { backgroundColor: parte.atual ? cor : corBarra }, marca]} />
      <Animated.View
        style={[
          styles.anilha, TROCA_DE_COR,
          {
            height: altura, width: Math.round(altura * 0.62),
            backgroundColor: parte.cor ?? cor, borderColor: parte.atual ? cor : parte.cor ?? cor,
          },
          anilha,
        ]}
      />
    </View>
  );
}

/**
 * Linha do tempo em forma de barra de musculação. Cada etapa é um ponto na barra,
 * e a etapa feita vira uma anilha encaixada. Tudo em cor sólida: a barra nunca aparece por cima.
 */
export function BarraDeAnilhas({ partes, cor, fundo, altura = 28, rotulo, entraMontada = false }: Props) {
  const corBarra = misturar(cor, fundo, 0.38);
  return (
    <View style={[styles.barra, { height: altura }]} accessible accessibilityLabel={rotulo}>
      <Animated.View style={[styles.eixo, TROCA_DE_COR, { backgroundColor: corBarra, top: altura / 2 - 2 }]} />
      {partes.map((p, i) => (
        <Etapa key={i} parte={p} cor={cor} corBarra={corBarra} altura={altura} ordem={i} entraMontada={entraMontada} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  barra: { flexDirection: 'row' },
  eixo: { position: 'absolute', left: 0, right: 0, height: 4, borderRadius: 2 },
  vaga: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  ponto: { position: 'absolute', width: PONTO_ATUAL, height: PONTO_ATUAL, borderRadius: PONTO_ATUAL / 2 },
  anilha: { borderRadius: 5, borderWidth: 2 },
});
