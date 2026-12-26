import { StyleSheet, View } from 'react-native';
import type { Sessao } from '../domain/types';
import { fontes, raio } from '../ui/tema';
import { corDaSessao, partesDoNome } from '../ui/textos';
import { Texto } from './Texto';

/** Letra do treino em uma anilha vista de lado. */
export function EtiquetaTreino({ sessao }: { sessao: Pick<Sessao, 'nome' | 'ordem'> }) {
  const cor = corDaSessao(sessao);
  return (
    <View style={[styles.anilha, { backgroundColor: cor.fundo }]}>
      <Texto cor={cor.texto} style={styles.letra}>{partesDoNome(sessao).letra}</Texto>
    </View>
  );
}

const styles = StyleSheet.create({
  anilha: { width: 42, height: 58, borderRadius: raio.p, alignItems: 'center', justifyContent: 'center' },
  letra: { fontFamily: fontes.gigante, fontSize: 34, lineHeight: 40 },
});
