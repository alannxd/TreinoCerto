import { useEventListener } from 'expo';
import { useFocusEffect } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { memo, useCallback, useState } from 'react';
import { AppState, Image, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { DEMONSTRACOES } from '../demo/demonstracoes';
import { MIDIA } from '../demo/midia';
import type { Exercicio } from '../domain/types';
import { coresDemo, espaco, MAGNESIO, raio } from '../ui/tema';
import { Icone } from './Icone';
import { Texto } from './Texto';
import { Toque } from './Toque';

// Tempos dos vídeos, iguais aos de ferramentas/3d/montar.py.
const FORCA_S = 1.1;
const CONTROLE_S = 2;
const PAUSA_S = 0.35;

/** Imagem parada do exercício, para listas. */
export const Miniatura = memo(function Miniatura({ exercicio, tamanho = 76 }: { exercicio: Exercicio; tamanho?: number }) {
  return (
    <Image
      source={MIDIA[exercicio.id].mini} fadeDuration={0} accessible={false}
      style={[styles.miniatura, { width: tamanho, height: tamanho }]}
    />
  );
});

/** Vídeo em repetição, sem som. A capa fica por baixo até o primeiro quadro aparecer. */
function Video({ fonte, tocando, viradaS, aoMudarFase }: {
  fonte: number; tocando: boolean; viradaS: number; aoMudarFase: (fase: 0 | 1) => void;
}) {
  const [pronto, setPronto] = useState(false);
  const player = useVideoPlayer(fonte, (p) => {
    p.loop = true;
    p.muted = true;
    // Não interrompe a música de quem está treinando.
    p.audioMixingMode = 'mixWithOthers';
    p.keepScreenOnWhilePlaying = false;
    p.timeUpdateEventInterval = 0.1;
  });
  useEventListener(player, 'timeUpdate', ({ currentTime }) => aoMudarFase(currentTime < viradaS ? 0 : 1));

  // Só toca com a tela visível, para poupar bateria. Ao voltar da pausa, continua de onde parou.
  useFocusEffect(
    useCallback(() => {
      if (!tocando) return;
      player.play();
      // O Android pausa o vídeo quando o app sai da tela e não o retoma sozinho.
      const aoVoltar = AppState.addEventListener('change', (estado) => {
        if (estado === 'active') player.play();
      });
      return () => {
        aoVoltar.remove();
        try {
          player.pause();
        } catch {
          // Ao sair da tela, o player pode já ter sido liberado.
        }
      };
    }, [player, tocando]),
  );

  return (
    <VideoView
      player={player} nativeControls={false} contentFit="contain" surfaceType="textureView" playsInline
      onFirstFrameRender={() => setPronto(true)} style={[StyleSheet.absoluteFill, styles.capa, !pronto && { opacity: 0 }]}
    />
  );
}

/** Demonstração em 3D, com legenda da fase e botão de pausa. */
export const Demonstracao = memo(function Demonstracao({ exercicio, proporcao = 1.25, ativa = true }: {
  exercicio: Exercicio; proporcao?: number;
  /** Falso quando outra coisa cobre a demonstração, para não gastar bateria. */
  ativa?: boolean;
}) {
  const demo = DEMONSTRACOES[exercicio.id];
  const { capa, video } = MIDIA[exercicio.id];
  const [fase, setFase] = useState<0 | 1>(0);
  // Quem pede menos movimento no sistema começa com o vídeo parado.
  const reduzir = useReducedMotion();
  const [tocando, setTocando] = useState(!reduzir);

  return (
    <View style={styles.quadro}>
      <View
        style={{ aspectRatio: proporcao }}
        accessible
        accessibilityRole="image"
        accessibilityLabel={`Demonstração de ${exercicio.nome}. ${demo.passos.join(' ')}`}
      >
        <Image source={capa} resizeMode="contain" fadeDuration={0} style={styles.capa} />
        {video && (
          <Video
            fonte={video} tocando={ativa && tocando} aoMudarFase={setFase}
            viradaS={(demo.idaComForca ? FORCA_S : CONTROLE_S) + PAUSA_S}
          />
        )}
      </View>
      <View style={styles.rodape}>
        <View style={styles.legenda}>
          <Animated.View key={fase} entering={FadeInDown.duration(220)}>
            <Texto tipo="subtitulo" cor={MAGNESIO}>{demo.fases[fase]}</Texto>
          </Animated.View>
        </View>
        {video && (
          <Toque
            accessibilityLabel={tocando ? 'Pausar demonstração' : 'Continuar demonstração'}
            onPress={() => setTocando(!tocando)}
            style={styles.controle}
          >
            <Icone nome={tocando ? 'pausar' : 'tocar'} cor={coresDemo.fundo} />
          </Toque>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  miniatura: { backgroundColor: coresDemo.fundo, borderRadius: raio.p },
  quadro: { backgroundColor: coresDemo.fundo },
  capa: { width: '100%', height: '100%' },
  rodape: {
    flexDirection: 'row', alignItems: 'center', gap: espaco.m,
    paddingHorizontal: espaco.m, paddingTop: espaco.p, paddingBottom: 12,
  },
  legenda: { flex: 1 },
  controle: {
    width: 50, height: 50, borderRadius: raio.m, backgroundColor: MAGNESIO,
    alignItems: 'center', justifyContent: 'center',
  },
});
