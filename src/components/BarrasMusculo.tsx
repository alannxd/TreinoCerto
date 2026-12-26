import { StyleSheet, View } from 'react-native';
import { COMPLEMENTARES, NOME_GRUPO } from '../domain/science';
import type { GrupoMuscular } from '../domain/types';
import { numero } from '../ui/formatos';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { Texto } from './Texto';

interface Props {
  series: Partial<Record<GrupoMuscular, number>>;
  /** Marcado com um traço em todas as barras. */
  minimo: number;
}

/** Séries por músculo, da maior para a menor. */
export function BarrasMusculo({ series, minimo }: Props) {
  const { cores } = useTema();
  const styles = useEstilos();
  const lista = (Object.entries(series) as [GrupoMuscular, number][])
    // Complementos não têm mínimo: só aparecem quando foram treinados.
    .filter(([g, n]) => n > 0 || !COMPLEMENTARES.includes(g))
    .sort((a, b) => b[1] - a[1]);
  const maior = Math.max(minimo, ...lista.map(([, v]) => v));
  return (
    <>
      {lista.map(([grupo, n]) => (
        <View key={grupo} style={styles.linha} accessible accessibilityLabel={`${NOME_GRUPO[grupo]}: ${numero(n)} séries`}>
          <Texto tipo="nota" style={styles.nome} maxFontSizeMultiplier={1.3}>{NOME_GRUPO[grupo]}</Texto>
          <View style={styles.trilho}>
            <View
              style={[
                styles.barra,
                { width: `${(n / maior) * 100}%`, backgroundColor: n < minimo && !COMPLEMENTARES.includes(grupo) ? cores.marca : cores.tinta },
              ]}
            />
            {!COMPLEMENTARES.includes(grupo) && (
              <View style={[styles.minimo, { left: `${(minimo / maior) * 100}%` }]} />
            )}
          </View>
          <Texto tipo="subtitulo" style={styles.valor} maxFontSizeMultiplier={1.2}>{numero(n)}</Texto>
        </View>
      ))}
      <Texto tipo="nota" cor={cores.tintaSuave}>
        Em laranja, abaixo do mínimo. Músculo que só ajuda conta meia série.
      </Texto>
    </>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  nome: { width: 96 },
  trilho: { flex: 1, height: 16, borderRadius: 4, backgroundColor: cores.fundo },
  barra: { height: 16, borderRadius: 4 },
  minimo: { position: 'absolute', top: -3, width: 3, marginLeft: -3, height: 22, backgroundColor: '#7F9BFF' },
  valor: { width: 48, textAlign: 'right' },
}));
