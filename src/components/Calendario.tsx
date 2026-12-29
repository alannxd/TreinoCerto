import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { gradeDoMes, inicioDoDia } from '../domain/progresso';
import type { TreinoFeito } from '../domain/treino';
import { dataLonga } from '../ui/formatos';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { AMEIXA, fontes, misturar, raio } from '../ui/tema';
import { corDaSessao, marcaDoTreino, partesDoNome } from '../ui/textos';
import { Texto } from './Texto';

const DIAS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];

interface Props {
  ano: number;
  mes: number;
  dias: Map<number, TreinoFeito[]>;
  aoTocar: (treinos: TreinoFeito[]) => void;
}

/** Um treino feito é uma anilha cheia com a letra dele. Parcial é uma anilha vazada. Dia sem treino é só o número. */
export function Calendario({ ano, mes, dias, aoTocar }: Props) {
  const { cores } = useTema();
  const styles = useEstilos();
  const hoje = inicioDoDia(Date.now());
  return (
    <View>
      <View style={styles.semana}>
        {DIAS.map((d) => (
          <Texto key={d} tipo="nota" cor={cores.tintaSuave} style={styles.nome} maxFontSizeMultiplier={1.2}>{d}</Texto>
        ))}
      </View>
      {gradeDoMes(ano, mes).map((semana, linha) => (
        <View key={linha} style={styles.semana}>
          {semana.map((dia, coluna) => {
            if (dia === null) return <View key={coluna} style={styles.casa} />;
            const treinos = dias.get(dia);
            const numero = (
              <View style={[styles.numero, dia === hoje && { backgroundColor: cores.tinta }]}>
                <Texto
                  tipo="nota" maxFontSizeMultiplier={1.2}
                  cor={dia === hoje ? cores.fundo : treinos ? cores.tinta : cores.tintaSuave}
                >
                  {new Date(dia).getDate()}
                </Texto>
              </View>
            );
            if (!treinos) {
              return (
                <View key={coluna} style={styles.casa} accessible accessibilityLabel={`${dataLonga(dia)}, sem treino`}>
                  {numero}
                </View>
              );
            }
            const [treino] = treinos;
            const letra = marcaDoTreino(treino);
            return (
              <Pressable
                key={coluna} onPress={() => aoTocar(treinos)} accessibilityRole="button" style={styles.casa}
                accessibilityLabel={`${dataLonga(dia)}, ${treinos.map((t) =>
                  `Treino ${partesDoNome(t).letra}${t.parcial ? ' parcial' : ''}`).join(' e ')}`}
              >
                {numero}
                <Animated.View entering={ZoomIn.delay(80 + (linha * 7 + coluna) * 12).springify().mass(0.9).damping(14)}>
                  <Anilha cor={corDaSessao(treino).fundo} parcial={treino.parcial} letra={letra} />
                </Animated.View>
                {treinos.length > 1 && (
                  <View style={styles.mais}>
                    <Texto cor={cores.fundo} style={styles.maisTexto} allowFontScaling={false}>{treinos.length}</Texto>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
      <View style={styles.legenda}>
        <Anilha cor={cores.marca} letra="A" />
        <Texto tipo="nota" cor={cores.tintaSuave}>Feito</Texto>
        <View style={{ width: 12 }} />
        <Anilha cor={cores.marca} letra="A" parcial />
        <Texto tipo="nota" cor={cores.tintaSuave}>Parcial</Texto>
      </View>
    </View>
  );
}

function Anilha({ cor, letra, parcial = false }: { cor: string; letra: string; parcial?: boolean }) {
  const { cores } = useTema();
  const styles = useEstilos();
  return (
    <View style={[styles.anilha, { borderColor: cor, backgroundColor: parcial ? misturar(cor, cores.cartao, 0.18) : cor }]}>
      <Texto cor={parcial ? cores.tinta : AMEIXA} style={styles.letra} allowFontScaling={false}>{letra}</Texto>
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  semana: { flexDirection: 'row' },
  nome: { flex: 1, textAlign: 'center', paddingBottom: 6 },
  casa: { flex: 1, height: 64, alignItems: 'center', gap: 2 },
  numero: { minWidth: 24, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  anilha: { width: 28, height: 34, borderRadius: raio.p, borderWidth: 2.5, alignItems: 'center', justifyContent: 'center' },
  letra: { fontFamily: fontes.gigante, fontSize: 21, lineHeight: 25 },
  mais: {
    position: 'absolute', right: 2, top: 18, width: 18, height: 18, borderRadius: 9,
    backgroundColor: cores.tinta, alignItems: 'center', justifyContent: 'center',
  },
  maisTexto: { fontFamily: fontes.corpoForte, fontSize: 11, lineHeight: 14 },
  legenda: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
}));
