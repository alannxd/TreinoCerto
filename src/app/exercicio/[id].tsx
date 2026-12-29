import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Botao } from '../../components/Botao';
import { Demonstracao } from '../../components/Demonstracao';
import { Icone } from '../../components/Icone';
import { Faixa } from '../../components/Faixa';
import { Texto } from '../../components/Texto';
import { EXERCICIOS_POR_ID } from '../../data/exercises';
import { useDados, useHistorico } from '../../data/useDados';
import { DEMONSTRACOES } from '../../demo/demonstracoes';
import { historicoDoExercicio } from '../../domain/recordes';
import { NOME_GRUPO } from '../../domain/science';
import { comMaiuscula, dataMedia, haQuantoTempo, plural, serieEmTexto } from '../../ui/formatos';
import { criarEstilos, useTema } from '../../ui/TemaContexto';
import { coresDemo, espaco, raio } from '../../ui/tema';
import { corDaSessao, partesDoNome, RESTRICOES, rotulo, tempo } from '../../ui/textos';

const VEZES_VISIVEIS = 3;

export default function TelaExercicio() {
  const { cores } = useTema();
  const styles = useEstilos();
  const { id, sessao: sessaoId } = useLocalSearchParams<{ id: string; sessao?: string }>();
  const insets = useSafeAreaInsets();
  const dados = useDados();
  const [historico] = useHistorico();
  const exercicio = EXERCICIOS_POR_ID[id];
  if (!exercicio) return <Redirect href="/exercicios" />;

  const { vezes, melhor } = historicoDoExercicio(historico, id);
  const unidade = exercicio.unidade ?? 'repeticoes';
  const { passos } = DEMONSTRACOES[id];
  const sessao = dados?.plano.sessoes.find((s) => s.id === sessaoId);
  const posicao = sessao?.exercicios.findIndex((e) => e.exercicioId === id) ?? -1;
  const prescrito = sessao?.exercicios[posicao];
  const cor = sessao ? corDaSessao(sessao) : undefined;
  const conflitos = exercicio.contraindicacoes.filter((r) => dados?.perfil.restricoes.includes(r));

  // Troca o exercício na mesma tela, para o botão voltar levar direto ao treino.
  const irPara = (destino: number) => {
    const alvo = sessao?.exercicios[destino];
    if (alvo) router.replace({ pathname: '/exercicio/[id]', params: { id: alvo.exercicioId, sessao: sessao.id } });
  };

  const dose: [string, string][] = prescrito
    ? [
        [String(prescrito.series), 'séries'],
        [`${prescrito.repMin} a ${prescrito.repMax}`, prescrito.unidade === 'segundos' ? 'segundos' : 'repetições'],
        [tempo(prescrito.descansoSegundos), 'descanso'],
      ]
    : [];

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="light" />
      <Stack.Screen
        options={{
          title: sessao && posicao >= 0
            ? `Treino ${partesDoNome(sessao).letra}: ${posicao + 1} de ${sessao.exercicios.length}`
            : 'Como fazer',
          headerStyle: { backgroundColor: coresDemo.fundo },
          headerTintColor: '#FFFFFF',
        }}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + espaco.g }}>
        <Demonstracao key={id} exercicio={exercicio} />
        {cor && (
          <View style={[styles.dose, { backgroundColor: cor.fundo }]}>
            {dose.map(([valor, nome]) => (
              <View key={nome} style={styles.doseItem}>
                <Texto tipo="titulo" cor={cor.texto}>{valor}</Texto>
                <Texto tipo="nota" cor={cor.texto}>{nome}</Texto>
              </View>
            ))}
          </View>
        )}
        <View style={styles.conteudo}>
          <Texto tipo="destaque">{exercicio.nome}</Texto>
          <View style={styles.musculos}>
            <View style={styles.musculo}>
              <View style={[styles.amostra, { backgroundColor: coresDemo.primario }]} />
              <Texto tipo="forte">{NOME_GRUPO[exercicio.grupoPrimario]}</Texto>
            </View>
            {exercicio.gruposSecundarios.length > 0 && (
              <View style={styles.musculo}>
                <View style={[styles.amostra, { backgroundColor: coresDemo.secundario }]} />
                <Texto style={{ flexShrink: 1 }}>
                  Ajudam: {exercicio.gruposSecundarios.map((g) => NOME_GRUPO[g]).join(', ')}
                </Texto>
              </View>
            )}
          </View>

          {conflitos.length > 0 && (
            <View style={styles.aviso}>
              <Icone nome="alerta" cor={cores.tinta} />
              <Texto style={{ flex: 1 }}>
                Pode sobrecarregar regiões que você marcou com dor ou lesão:{' '}
                {conflitos.map((r) => rotulo(RESTRICOES, r)).join(', ')}. Por isso ficou fora do seu plano.
              </Texto>
            </View>
          )}

          <Texto tipo="titulo" style={{ marginTop: espaco.p }}>Passo a passo</Texto>
          {passos.map((p, i) => (
            <View key={p} style={styles.passo}>
              <View style={styles.numero}><Texto tipo="subtitulo" cor={cores.fundo}>{i + 1}</Texto></View>
              <Texto style={{ flex: 1 }}>{p}</Texto>
            </View>
          ))}

          {vezes.length > 0 && (
            <>
              <Texto tipo="titulo" style={{ marginTop: espaco.p }}>Seu histórico</Texto>
              {melhor && (
                <View style={styles.recorde}>
                  <Icone nome="trofeu" cor={cores.tinta} />
                  <Texto style={{ flex: 1 }}>
                    Sua melhor série: <Texto tipo="forte">{serieEmTexto(melhor.serie, unidade)}</Texto>, em {dataMedia(melhor.em)}.
                  </Texto>
                </View>
              )}
              {vezes.slice(0, VEZES_VISIVEIS).map((v) => (
                <View key={v.treinoId} style={styles.vez}>
                  <Texto tipo="nota" cor={cores.tintaSuave}>{comMaiuscula(haQuantoTempo(v.em))}</Texto>
                  <Texto tipo="forte">{v.series.map((s) => serieEmTexto(s, unidade)).join('   ')}</Texto>
                </View>
              ))}
              {vezes.length > VEZES_VISIVEIS && (
                <Texto tipo="nota" cor={cores.tintaSuave}>
                  Mais {vezes.length - VEZES_VISIVEIS} {plural(vezes.length - VEZES_VISIVEIS, 'vez', 'vezes')} no calendário do Progresso.
                </Texto>
              )}
            </>
          )}

          {prescrito && (
            <Texto cor={cores.tintaSuave}>
              {prescrito.unidade === 'segundos'
                ? 'Pare a série quando não conseguir mais manter a posição certa.'
                : `Escolha uma carga em que você ainda conseguiria fazer mais ${prescrito.rirAlvo} repetições no fim da série.`}
            </Texto>
          )}
        </View>
      </ScrollView>
      <Faixa lado="base" />
      {sessao && cor && posicao >= 0 && (
        <View style={[styles.rodape, { paddingBottom: insets.bottom + 12 }]}>
          {posicao > 0 && <Botao titulo="Anterior" secundario flex={1} onPress={() => irPara(posicao - 1)} />}
          {posicao < sessao.exercicios.length - 1 ? (
            <Botao
              titulo="Próximo" icone="avancar" flex={2} cor={cor.fundo} corTexto={cor.texto}
              onPress={() => irPara(posicao + 1)}
            />
          ) : (
            <Botao
              titulo="Voltar ao treino" flex={2} cor={cor.fundo} corTexto={cor.texto}
              onPress={() => router.dismissTo({ pathname: '/treino/[id]', params: { id: sessao.id } })}
            />
          )}
        </View>
      )}
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  dose: { flexDirection: 'row', paddingHorizontal: espaco.m, paddingVertical: 12, gap: 12 },
  doseItem: { flex: 1 },
  conteudo: { padding: espaco.m, gap: 12 },
  musculos: { gap: espaco.pp },
  musculo: { flexDirection: 'row', alignItems: 'center', gap: espaco.p },
  amostra: { width: 14, height: 14, borderRadius: 7 },
  aviso: { flexDirection: 'row', gap: 12, padding: espaco.m, backgroundColor: cores.aviso, borderRadius: raio.m },
  recorde: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: espaco.m, backgroundColor: cores.aviso, borderRadius: raio.m },
  vez: { padding: 12, gap: 2, backgroundColor: cores.cartao, borderRadius: raio.m },
  passo: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  numero: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: cores.tinta,
    alignItems: 'center', justifyContent: 'center',
  },
  rodape: {
    flexDirection: 'row', gap: 10, paddingHorizontal: espaco.m, paddingTop: 12,
    backgroundColor: cores.fundo, borderTopWidth: 1, borderTopColor: cores.borda,
  },
}));
