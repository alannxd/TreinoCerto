import { Redirect, Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AvisoSaude } from '../../components/AvisoSaude';
import { Botao } from '../../components/Botao';
import { Icone } from '../../components/Icone';
import { LinhaExercicio } from '../../components/LinhaExercicio';
import { Texto } from '../../components/Texto';
import { Toque } from '../../components/Toque';
import { prepararAvisos } from '../../data/avisos';
import { EXERCICIOS_POR_ID } from '../../data/exercises';
import { salvarAndamento } from '../../data/storage';
import { useAndamento, useDados, useHistorico } from '../../data/useDados';
import { situacaoSaude } from '../../domain/saude';
import { iniciarTreino, pendencias } from '../../domain/treino';
import { entrar } from '../../ui/movimento';
import { abrirTela } from '../../ui/navegar';
import { criarEstilos, useTema } from '../../ui/TemaContexto';
import { espaco, fontes, raio } from '../../ui/tema';
import { corDaSessao, partesDoNome, seriesEReps, tempo } from '../../ui/textos';

export default function TelaTreino() {
  const { cores, ajustes } = useTema();
  const styles = useEstilos();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const dados = useDados();
  const [historico] = useHistorico();
  const [andamento] = useAndamento();
  const [incluidos, setIncluidos] = useState<string[]>([]);
  const sessao = dados?.plano.sessoes.find((s) => s.id === id);
  if (!dados || !sessao) return <Redirect href="/" />;

  const cor = corDaSessao(sessao);
  const { letra, nome } = partesDoNome(sessao);
  const series = sessao.exercicios.reduce((total, e) => total + e.series, 0);
  const faltou = pendencias(dados.plano, historico, sessao);

  const liberado = situacaoSaude(dados.perfil) === 'ok';

  const comecar = () => {
    if (!andamento) {
      const extras = faltou.filter((e) => incluidos.includes(e.exercicioId));
      salvarAndamento(iniciarTreino(
        dados.plano, sessao, extras, historico, Date.now(), dados.perfil, ajustes.montagem,
      ));
      prepararAvisos();
    }
    abrirTela('/aovivo');
  };

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="dark" />
      <Stack.Screen
        options={{ title: `Treino ${letra}`, headerStyle: { backgroundColor: cor.fundo }, headerTintColor: cor.texto }}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: espaco.g }}>
        <View style={[styles.topo, { backgroundColor: cor.fundo }]}>
          <Animated.View entering={FadeInRight.springify().mass(1).damping(17)} style={styles.gigante}>
            <Texto cor={cor.texto} style={styles.letraGigante} accessible={false}>{letra}</Texto>
          </Animated.View>
          <View style={{ flex: 1, gap: espaco.pp }}>
            <Texto tipo="destaque" cor={cor.texto}>{nome}</Texto>
            <Texto tipo="forte" cor={cor.texto}>
              {sessao.exercicios.length} exercícios, {series} séries, {sessao.duracaoEstimadaMin} min
            </Texto>
          </View>
        </View>
        <View style={styles.lista}>
          <Texto cor={cores.tintaSuave}>
            Comece com 5 minutos de aquecimento leve. Toque em um exercício para ver como fazer.
          </Texto>
          {sessao.exercicios.map((e, i) => (
            <Animated.View key={e.exercicioId} entering={entrar(i)}>
              <LinhaExercicio
                exercicio={EXERCICIOS_POR_ID[e.exercicioId]}
                detalheForte={seriesEReps(e)}
                detalhe={`Descanse ${tempo(e.descansoSegundos)}`}
                sessaoId={sessao.id}
              />
            </Animated.View>
          ))}
          {!andamento && faltou.length > 0 && (
            <>
              <Texto tipo="titulo" style={{ marginTop: espaco.p }}>Faltou no último treino</Texto>
              <Texto cor={cores.tintaSuave}>Se tiver tempo, toque para incluir hoje.</Texto>
              {faltou.map((e) => {
                const marcado = incluidos.includes(e.exercicioId);
                return (
                  <Toque
                    key={e.exercicioId}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: marcado }}
                    accessibilityLabel={`Incluir ${e.nome}`}
                    onPress={() =>
                      setIncluidos((l) => (marcado ? l.filter((x) => x !== e.exercicioId) : [...l, e.exercicioId]))}
                    style={styles.faltou}
                  >
                    <View style={[styles.caixa, marcado && { backgroundColor: cores.tinta, borderColor: cores.tinta }]}>
                      {marcado && <Icone nome="certo" cor={cores.fundo} tamanho={18} />}
                    </View>
                    <Texto tipo="forte" style={{ flex: 1 }}>{e.nome}</Texto>
                    <Texto tipo="nota" cor={cores.tintaSuave}>{seriesEReps(e)}</Texto>
                  </Toque>
                );
              })}
            </>
          )}
        </View>
      </ScrollView>
      <View style={[styles.rodape, { paddingBottom: insets.bottom + 12 }]}>
        {liberado ? (
          <Botao
            titulo={andamento ? 'Continuar treino em andamento' : 'Começar treino'}
            icone="tocar" cor={cor.fundo} corTexto={cor.texto} onPress={comecar}
          />
        ) : <AvisoSaude perfil={dados.perfil} />}
      </View>
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  topo: {
    flexDirection: 'row', alignItems: 'center', minHeight: 128, padding: 20, paddingRight: 110, overflow: 'hidden',
  },
  gigante: { position: 'absolute', right: 4, top: -46 },
  letraGigante: { fontFamily: fontes.gigante, fontSize: 210, lineHeight: 220, opacity: 0.16 },
  lista: { padding: espaco.m, gap: 10 },
  faltou: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, padding: 12,
    backgroundColor: cores.cartao, borderRadius: raio.m,
  },
  caixa: {
    width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: cores.tintaSuave,
    alignItems: 'center', justifyContent: 'center',
  },
  rodape: { paddingHorizontal: espaco.m, paddingTop: 12, backgroundColor: cores.fundo },
}));
