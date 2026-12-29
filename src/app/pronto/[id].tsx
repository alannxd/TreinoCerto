import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router';
import { Fragment, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AvisoSaude } from '../../components/AvisoSaude';
import { BarrasMusculo } from '../../components/BarrasMusculo';
import { Botao } from '../../components/Botao';
import { EtiquetaTreino } from '../../components/EtiquetaTreino';
import { Folha } from '../../components/Folha';
import { LinhaExercicio } from '../../components/LinhaExercicio';
import { Texto } from '../../components/Texto';
import { prepararAvisos } from '../../data/avisos';
import { EXERCICIOS_POR_ID } from '../../data/exercises';
import { salvarAndamento, salvarDados } from '../../data/storage';
import { useAndamento, useDados, useHistorico } from '../../data/useDados';
import { montarAvulso, montarPronto, PLANOS_PRONTOS, TREINOS_PRONTOS } from '../../domain/prontos';
import { situacaoSaude } from '../../domain/saude';
import { VOLUME_SEMANAL_ALVO } from '../../domain/science';
import { AVULSO, iniciarTreino } from '../../domain/treino';
import { criarEstilos, useTema } from '../../ui/TemaContexto';
import { espaco, raio } from '../../ui/tema';
import { abrirTela } from '../../ui/navegar';
import { NIVEIS, partesDoNome, rotulo, seriesEReps, tempo } from '../../ui/textos';

const ORDEM_NIVEL = NIVEIS.map((n) => n.valor);

/** Mostra um plano ou treino pronto já adaptado à pessoa, antes de ela decidir. */
export default function TelaPronto() {
  const { cores, ajustes } = useTema();
  const styles = useEstilos();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const dados = useDados();
  const [historico] = useHistorico();
  const [andamento] = useAndamento();
  const [confirmar, setConfirmar] = useState(false);
  const planoPronto = PLANOS_PRONTOS.find((p) => p.id === id);
  const treinoPronto = TREINOS_PRONTOS.find((t) => t.id === id);

  const montado = useMemo(() => {
    if (!dados) return null;
    if (planoPronto) {
      const m = montarPronto(planoPronto, dados.perfil);
      return m.ok ? { ...m, plano: m.valor, sessoes: m.valor.sessoes } : m;
    }
    if (!treinoPronto) return null;
    const m = montarAvulso(treinoPronto, dados.perfil);
    return m.ok ? { ...m, plano: null, sessoes: [m.valor] } : m;
  }, [dados, planoPronto, treinoPronto]);

  if (!dados) return <Redirect href="/configurar" />;
  const pronto = planoPronto ?? treinoPronto;
  if (!pronto || !montado) return <Redirect href="/prontos" />;
  const { perfil } = dados;
  const plano = montado.ok ? montado.plano : null;
  const liberado = situacaoSaude(perfil) === 'ok';
  const minimo = VOLUME_SEMANAL_ALVO[perfil.nivel].min;
  const acimaDoNivel = !!planoPronto && ORDEM_NIVEL.indexOf(planoPronto.nivel) > ORDEM_NIVEL.indexOf(perfil.nivel);
  const maisLongo = montado.ok ? Math.max(...montado.sessoes.map((s) => s.duracaoEstimadaMin)) : 0;

  const usarPlano = () => {
    if (!planoPronto || !plano) return;
    setConfirmar(false);
    // Os dias do perfil acompanham o plano, para a frequência e os lembretes compararem com a meta certa.
    salvarDados({ perfil: { ...perfil, diasPorSemana: planoPronto.dias }, plano });
    router.dismissTo('/');
  };

  const comecarAvulso = () => {
    if (!montado.ok || andamento) return;
    salvarAndamento(iniciarTreino(
      { criadoEm: AVULSO }, montado.sessoes[0], [], historico, Date.now(), perfil, ajustes.montagem,
    ));
    prepararAvisos();
    abrirTela('/aovivo');
  };

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: planoPronto ? 'Plano pronto' : 'Treino para hoje' }} />
      <ScrollView contentContainerStyle={styles.conteudo}>
        <Texto tipo="destaque">{pronto.nome}</Texto>
        <Texto cor={cores.tintaSuave}>{pronto.resumo}</Texto>
        {planoPronto && (
          <Texto tipo="forte">{planoPronto.dias} dias por semana, {rotulo(NIVEIS, planoPronto.nivel).toLowerCase()}</Texto>
        )}

        {!montado.ok ? (
          <View style={styles.aviso}><Texto>{montado.motivo}</Texto></View>
        ) : (
          <>
            {acimaDoNivel && (
              <View style={styles.aviso}>
                <Texto tipo="subtitulo">Acima do seu nível</Texto>
                <Texto>
                  Este plano tem mais séries do que o sugerido para {rotulo(NIVEIS, perfil.nivel).toLowerCase()}. Um plano do seu
                  nível costuma ser um começo melhor.
                </Texto>
              </View>
            )}
            {planoPronto && maisLongo > perfil.minutosPorTreino && (
              <View style={styles.aviso}>
                <Texto>O treino mais longo leva cerca de {maisLongo} min, e o seu perfil diz {perfil.minutosPorTreino}.</Texto>
              </View>
            )}
            {montado.trocas.length > 0 && (
              <View style={styles.cartao}>
                <Texto tipo="subtitulo">Adaptado para você</Texto>
                {montado.trocas.map((t) => (
                  <Texto key={`${t.de}-${t.para}`}>
                    {t.para ? `${t.para} no lugar de ${t.de}` : `${t.de} saiu, sem outra opção para a região`}
                  </Texto>
                ))}
              </View>
            )}
            {montado.sessoes.map((s) => (
              <Fragment key={s.id}>
                {planoPronto && (
                  <View style={styles.sessao}>
                    <EtiquetaTreino sessao={s} />
                    <View style={{ flex: 1 }}>
                      <Texto tipo="titulo">{partesDoNome(s).nome}</Texto>
                      <Texto tipo="nota" cor={cores.tintaSuave}>{s.exercicios.length} exercícios, {s.duracaoEstimadaMin} min</Texto>
                    </View>
                  </View>
                )}
                {s.exercicios.map((e) => (
                  <LinhaExercicio
                    key={e.exercicioId} exercicio={EXERCICIOS_POR_ID[e.exercicioId]}
                    detalheForte={seriesEReps(e)} detalhe={`Descanse ${tempo(e.descansoSegundos)}`}
                  />
                ))}
              </Fragment>
            ))}
            {plano && (
              <View style={styles.cartao}>
                <Texto tipo="subtitulo">Séries por músculo na semana</Texto>
                <Texto tipo="nota" cor={cores.tintaSuave}>O traço marca {minimo}, o mínimo sugerido para o seu nível.</Texto>
                <BarrasMusculo series={plano.volumeSemanalPorGrupo} minimo={minimo} />
              </View>
            )}
            <Texto tipo="nota" cor={cores.tintaSuave}>
              As repetições e o descanso seguem o seu objetivo{planoPronto?.repsFixas ? ', menos nos exercícios com barra' : ''}. Este
              treino ainda não foi revisado por um profissional de educação física.
            </Texto>
          </>
        )}
      </ScrollView>
      {montado.ok && (
        <View style={[styles.rodape, { paddingBottom: insets.bottom + 12 }]}>
          {planoPronto ? (
            <Botao
              titulo={dados.plano.prontoId === id ? 'Recomeçar este plano' : 'Usar este plano'} icone="certo"
              onPress={() => setConfirmar(true)}
            />
          ) : !liberado ? <AvisoSaude perfil={perfil} />
            : andamento ? (
              <>
                <Texto cor={cores.tintaSuave}>Você já tem um treino em andamento. Termine ele antes de começar outro.</Texto>
                <Botao titulo="Voltar para o Início" secundario onPress={() => router.dismissTo('/')} />
              </>
            ) : <Botao titulo="Começar agora" icone="tocar" onPress={comecarAvulso} />}
        </View>
      )}
      <Folha aberta={confirmar} titulo="Trocar de plano?" aoFechar={() => setConfirmar(false)}>
        <Texto>
          {pronto.nome} entra no lugar do plano atual e começa no Treino A. Seu histórico e suas cargas continuam.
          {dados.plano.prontoId ? '' : ' Para voltar a um plano montado pelo app, use Perfil ou Foco do plano.'}
        </Texto>
        <Botao titulo="Trocar" icone="certo" onPress={usarPlano} />
        <Botao titulo="Manter o atual" secundario onPress={() => setConfirmar(false)} />
      </Folha>
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  conteudo: { padding: espaco.m, gap: 10, paddingBottom: espaco.g },
  cartao: { backgroundColor: cores.cartao, borderRadius: raio.g, padding: 20, gap: espaco.p },
  aviso: { backgroundColor: cores.aviso, borderRadius: raio.m, padding: espaco.m, gap: espaco.pp },
  sessao: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: espaco.m },
  rodape: {
    paddingHorizontal: espaco.m, paddingTop: 12, gap: espaco.p, backgroundColor: cores.fundo,
    borderTopWidth: 1, borderTopColor: cores.borda,
  },
}));
