import { StyleSheet, View } from 'react-native';
import Animated, { FadeOut, LinearTransition, SlideInLeft, SlideInRight } from 'react-native-reanimated';
import { anilhasPorLado, MONTAGEM_PADRAO } from '../domain/carga';
import { numero } from '../ui/formatos';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { Texto } from './Texto';

/** Cores das anilhas olímpicas, ajustadas à paleta. Altura e largura seguem o peso. */
const VISUAL: Record<number, { cor: string; altura: number; largura: number }> = {
  25: { cor: '#FF5A36', altura: 46, largura: 11 },
  20: { cor: '#7F9BFF', altura: 46, largura: 10 },
  15: { cor: '#FFC83D', altura: 41, largura: 9 },
  10: { cor: '#3CC986', altura: 35, largura: 8 },
  5: { cor: '#B9A0FF', altura: 27, largura: 7 },
  2.5: { cor: '#FF9CC2', altura: 21, largura: 6 },
  1.25: { cor: '#A89BBB', altura: 16, largura: 5 },
};

/** Mostra quais anilhas colocar na barra. As anilhas deslizam ao mudar a carga. */
export function BarraCarregada({ kg }: { kg: number }) {
  const { cores, ajustes } = useTema();
  const styles = useEstilos();
  const escolhida = ajustes.montagem ?? MONTAGEM_PADRAO;
  const barra = numero(escolhida.barraKg);
  const montagem = anilhasPorLado(kg, escolhida);
  const { anilhas, sobra } = montagem ?? { anilhas: [], sobra: 0 };

  const texto = !montagem
    ? `A barra sozinha pesa ${barra} kg`
    : anilhas.length === 0
    ? `Só a barra de ${barra} kg`
    : `Barra de ${barra} kg e, de cada lado, ${anilhas.map(numero).join(' + ')}`;

  const lado = (esquerdo: boolean) => (
    <View style={[styles.lado, esquerdo && { flexDirection: 'row-reverse' }]}>
      {anilhas.map((a, i) => (
        <Animated.View
          key={`${a}-${anilhas.slice(0, i).filter((x) => x === a).length}`}
          entering={(esquerdo ? SlideInLeft : SlideInRight).springify().mass(1).damping(17).stiffness(160)}
          exiting={FadeOut.duration(120)}
          layout={LinearTransition.springify().mass(1).damping(18)}
          style={{
            width: VISUAL[a].largura, height: VISUAL[a].altura, borderRadius: 3, backgroundColor: VISUAL[a].cor,
          }}
        />
      ))}
    </View>
  );

  return (
    <View accessible accessibilityLabel={texto} style={{ gap: 2 }}>
      <View style={styles.palco}>
        <View style={styles.eixo} />
        {lado(true)}
        <View style={styles.meio} />
        {lado(false)}
      </View>
      <Texto tipo="nota" cor={cores.tintaSuave} style={{ textAlign: 'center' }}>
        {texto}{sobra > 0 ? ` (faltam ${numero(sobra * 2)} kg)` : ''}
      </Texto>
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  palco: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  eixo: { position: 'absolute', left: 24, right: 24, height: 5, borderRadius: 3, backgroundColor: cores.tintaSuave },
  lado: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 2 },
  meio: { width: 110, height: 9, borderRadius: 2, backgroundColor: cores.tintaSuave },
}));
