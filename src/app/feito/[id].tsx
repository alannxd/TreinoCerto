import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarraDeAnilhas } from '../../components/BarraDeAnilhas';
import { Botao } from '../../components/Botao';
import { Faixa } from '../../components/Faixa';
import { Folha } from '../../components/Folha';
import { Simbolo } from '../../components/Marca';
import { NumeroSobe } from '../../components/NumeroSobe';
import { Texto } from '../../components/Texto';
import { apagarTreino } from '../../data/storage';
import { useHistorico } from '../../data/useDados';
import { resumir, type ExercicioFeito } from '../../domain/treino';
import { dataLonga, hora, plural, serieEmTexto } from '../../ui/formatos';
import { DOBRA, ENCAIXE, entrar } from '../../ui/movimento';
import { criarEstilos, useTema } from '../../ui/TemaContexto';
import { espaco, raio } from '../../ui/tema';
import { corDaSessao, partesDoNome } from '../../ui/textos';

function situacao(e: ExercicioFeito): string {
  if (e.parada === 'dor') return 'Parado por dor. Se ela continuar, procure um profissional.';
  if (e.parada === 'protegido') return 'Poupado, porque você sentiu dor na mesma região.';
  if (e.series.length === 0) return 'Não feito';
  return `${e.series.length} de ${e.prescrito.series} ${plural(e.prescrito.series, 'série', 'séries')}`;
}

/** A barra do treino vira o sinal de certo. */
function Comemoracao({ cor }: { cor: string }) {
  const encaixe = useSharedValue(0);
  const dobra = useSharedValue(0);
  useEffect(() => {
    encaixe.value = withDelay(250, withSpring(1, ENCAIXE));
    dobra.value = withDelay(650, withSpring(1, DOBRA));
  }, [encaixe, dobra]);
  return <Simbolo tamanho={150} corBarra={cor} corAnilha={cor} dobra={dobra} encaixe={encaixe} />;
}

/** Resumo de um treino. Com o parâmetro novo, comemora o treino que acabou de ser finalizado. */
export default function TelaFeito() {
  const { cores } = useTema();
  const styles = useEstilos();
  const insets = useSafeAreaInsets();
  const { id, novo } = useLocalSearchParams<{ id: string; novo?: string }>();
  const [historico] = useHistorico();
  const [apagar, setApagar] = useState(false);
  const treino = historico.find((t) => t.id === id);
  // Depois de um treino novo, o botão voltar do Android também leva ao Início.
  useEffect(() => {
    if (!novo) return;
    const escuta = BackHandler.addEventListener('hardwareBackPress', () => {
      router.dismissTo('/');
      return true;
    });
    return () => escuta.remove();
  }, [novo]);
  if (!treino) return <Redirect href="/progresso" />;

  const r = resumir(treino);
  const cor = corDaSessao(treino);
  const { letra, nome } = partesDoNome(treino);
  const numeros: [number, string][] = [
    [r.minutos, plural(r.minutos, 'minuto', 'minutos')],
    [r.series, plural(r.series, 'série', 'séries')],
    [r.cargaTotalKg, 'kg no total'],
  ];

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <Stack.Screen
        options={{
          title: novo ? 'Resumo' : `Treino ${letra}`,
          headerBackVisible: !novo,
          headerStyle: { backgroundColor: cor.fundo },
          headerTintColor: cor.texto,
        }}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + espaco.g }}>
        <View style={[styles.topo, { backgroundColor: cor.fundo }]}>
          {novo && <Comemoracao cor={cor.texto} />}
          <Texto tipo="destaque" cor={cor.texto} style={styles.titulo}>{novo ? 'Treino feito!' : nome}</Texto>
          <Texto tipo="forte" cor={cor.texto}>
            {dataLonga(treino.inicioMs)}, das {hora(treino.inicioMs)} às {hora(treino.fimMs)}
          </Texto>
          <View style={styles.numeros}>
            {numeros.map(([valor, rotulo]) => (
              <View key={rotulo} style={{ flex: 1 }}>
                <NumeroSobe valor={valor} cor={cor.texto} animar={!!novo} />
                <Texto tipo="nota" cor={cor.texto}>{rotulo}</Texto>
              </View>
            ))}
          </View>
          <BarraDeAnilhas
            cor={cor.texto} fundo={cor.fundo} rotulo={`${r.exercicios} de ${treino.exercicios.length} exercícios feitos`}
            partes={treino.exercicios.map((e) => ({ progresso: Math.min(1, e.series.length / e.prescrito.series) }))}
          />
        </View>
        <View style={styles.lista}>
          {treino.parcial && (
            <Texto cor={cores.tintaSuave}>
              Treino parcial: {r.exercicios} de {treino.exercicios.length} exercícios. Conta como feito.
            </Texto>
          )}
          {treino.exercicios.map((e, i) => (
            <Animated.View key={`${e.prescrito.exercicioId}-${i}`} entering={entrar(i)} style={styles.exercicio}>
              <Texto tipo="subtitulo">{e.prescrito.nome}</Texto>
              <Texto tipo="nota" cor={e.parada ? cores.erro : cores.tintaSuave}>{situacao(e)}</Texto>
              {e.series.length > 0 && (
                <View style={styles.series}>
                  {e.series.map((s, n) => (
                    <View key={n} style={styles.serie}>
                      <Texto tipo="forte">{serieEmTexto(s, e.prescrito.unidade)}</Texto>
                    </View>
                  ))}
                </View>
              )}
            </Animated.View>
          ))}
          {novo
            ? <Botao titulo="Concluir" icone="certo" onPress={() => router.dismissTo('/')} />
            : <Botao titulo="Apagar este registro" secundario onPress={() => setApagar(true)} />}
        </View>
      </ScrollView>
      <Faixa lado="base" />
      <Folha aberta={apagar} titulo="Apagar este treino?" aoFechar={() => setApagar(false)}>
        <Texto>As séries e cargas deste dia serão apagadas. Não dá para desfazer.</Texto>
        <Botao
          titulo="Apagar"
          onPress={() => {
            setApagar(false);
            apagarTreino(treino.id);
            router.dismissTo('/progresso');
          }}
        />
        <Botao titulo="Manter" secundario onPress={() => setApagar(false)} />
      </Folha>
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  topo: { gap: espaco.p, padding: 20, paddingTop: espaco.p, overflow: 'hidden' },
  titulo: { fontSize: 58, lineHeight: 69 },
  numeros: { flexDirection: 'row', gap: 12, marginVertical: 12 },
  lista: { padding: espaco.m, gap: 10 },
  exercicio: { backgroundColor: cores.cartao, borderRadius: raio.m, padding: espaco.m, gap: espaco.pp },
  series: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.p, marginTop: espaco.pp },
  serie: { backgroundColor: cores.fundo, borderRadius: raio.p, paddingHorizontal: 12, paddingVertical: 6 },
}));
