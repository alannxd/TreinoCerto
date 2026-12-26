import { StyleSheet, View } from 'react-native';
import { resumir, type TreinoFeito } from '../domain/treino';
import { dataLonga, plural } from '../ui/formatos';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { raio } from '../ui/tema';
import { partesDoNome } from '../ui/textos';
import { EtiquetaTreino } from './EtiquetaTreino';
import { Icone } from './Icone';
import { Texto } from './Texto';
import { Toque } from './Toque';

/** Um treino do histórico, em lista. */
export function LinhaTreino({ treino, aoTocar }: { treino: TreinoFeito; aoTocar: () => void }) {
  const { cores } = useTema();
  const styles = useEstilos();
  const r = resumir(treino);
  const { letra, nome } = partesDoNome(treino);
  return (
    <Toque
      accessibilityLabel={`${dataLonga(treino.inicioMs)}, Treino ${letra}, ${nome}`}
      onPress={aoTocar} style={styles.linha}
    >
      <EtiquetaTreino sessao={treino} />
      <View style={{ flex: 1 }}>
        <Texto tipo="subtitulo">{dataLonga(treino.inicioMs)}</Texto>
        <Texto tipo="nota" cor={cores.tintaSuave}>
          {nome}{treino.parcial ? ', parcial' : ''} · {r.series} {plural(r.series, 'série', 'séries')} · {r.minutos} min
        </Texto>
      </View>
      <Icone nome="avancar" cor={cores.tintaSuave} tamanho={20} />
    </Toque>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  linha: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12,
    backgroundColor: cores.cartao, borderRadius: raio.m,
  },
}));
