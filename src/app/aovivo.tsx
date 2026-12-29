import { Redirect, router } from 'expo-router';
import { NavigationBar } from 'expo-navigation-bar';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnelDescanso } from '../components/AnelDescanso';
import { AvisoRecorde } from '../components/AvisoRecorde';
import { BarraCarregada } from '../components/BarraCarregada';
import { BarraDeAnilhas } from '../components/BarraDeAnilhas';
import { Botao } from '../components/Botao';
import { Cobertura } from '../components/Cobertura';
import { Congelado } from '../components/Congelado';
import { Demonstracao, Miniatura } from '../components/Demonstracao';
import { Folha } from '../components/Folha';
import { Icone, type NomeIcone } from '../components/Icone';
import { Passador } from '../components/Passador';
import { Relogio } from '../components/Relogio';
import { Texto } from '../components/Texto';
import { Toque } from '../components/Toque';
import { agendarAviso, cancelarAviso, vibrarFim } from '../data/avisos';
import { EXERCICIOS_POR_ID } from '../data/exercises';
import {
  carregarAndamento, carregarDados, carregarHistorico, descartarAndamento, salvarAndamento, salvarDados, salvarTreino,
} from '../data/storage';
import { DEMONSTRACOES } from '../demo/demonstracoes';
import {
  MONTAGEM_PADRAO, passoDeCarga, sugerirCarga, sugerirProximaSerie, type SugestaoCarga, usaBarraOlimpica,
} from '../domain/carga';
import { prescrever } from '../domain/generator';
import { recordeDaUltimaSerie } from '../domain/recordes';
import { situacaoSaude } from '../domain/saude';
import { NOME_GRUPO } from '../domain/science';
import {
  ajustarDescanso, avaliarSerie, concluirSerie, corrigirReps, corrigirSerie, definirCarga, desfazerSerie, encerrarDescanso, exerciciosFeitos,
  fimDoTreino, finalizarTreino, gruposComDor, iniciarSerie, irPara, marcarDor, prepararExercicio, sugestoesDeTroca, terminado, treinoCompleto, ultimaVez,
  trocarNoPlano, trocarNoTreino, type ExercicioNoTreino, type TreinoEmAndamento,
} from '../domain/treino';
import type { Exercicio } from '../domain/types';
import { carga, notaDaCarga, plural, serieEmTexto } from '../ui/formatos';
import { entrarDoLado } from '../ui/movimento';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { coresDemo, espaco, fontes, MAGNESIO, raio } from '../ui/tema';
import { useTela } from '../ui/useTela';
import { useTelaAcesa } from '../ui/useTelaAcesa';
import { corDaSessao, ESFORCOS, partesDoNome, seriesEReps } from '../ui/textos';

const ALTURA_PROGRESSO = 30;
const TOQUE_DUPLO_MS = 600;

type Painel = 'erro' | 'lista' | 'trocar' | 'dor' | 'finalizar' | 'ajuda' | 'serie' | null;

function situacao(e: ExercicioNoTreino): string {
  if (e.parada === 'dor') return 'Parado por dor';
  if (e.parada === 'protegido') return 'Poupado por dor na mesma região';
  return `${e.series.length} de ${e.prescrito.series} ${plural(e.prescrito.series, 'série', 'séries')}`;
}

export default function TelaAoVivo() {
  const [inicial] = useState(carregarAndamento);
  const [perfil] = useState(() => carregarDados()?.perfil);
  if (!inicial || !perfil) return <Redirect href="/" />;
  // Vale também para um treino que já estava em andamento.
  if (situacaoSaude(perfil) !== 'ok') return <Redirect href="/" />;
  return <AoVivo inicial={inicial} />;
}

function AoVivo({ inicial }: { inicial: TreinoEmAndamento }) {
  useTelaAcesa();
  const { cores, escuro, ajustes } = useTema();
  const styles = useEstilos();
  const insets = useSafeAreaInsets();
  const { width } = useTela();
  const montagem = ajustes.montagem ?? MONTAGEM_PADRAO;
  const tamanhoAnel = Math.min(190, width - 176);
  const acabouSozinho = useRef(false);
  const [t, setT] = useState(inicial);
  const [historico] = useState(carregarHistorico);
  const [painel, setPainel] = useState<Painel>(null);
  const [escolhido, setEscolhido] = useState<Exercicio | null>(null);
  /** Série aberta para correção, contada do zero. */
  const [corrigindo, setCorrigindo] = useState(0);
  const encerrado = useRef(false);

  /** Toda mudança é salva na hora: se o app fechar, o treino continua de onde parou. */
  const mudar = useCallback((novo: TreinoEmAndamento) => {
    const datado = { ...novo, atualizadoMs: Date.now() };
    setT(datado);
    try {
      salvarAndamento(datado);
    } catch {
      // Sem espaço, o treino segue na tela, e a pessoa fica sabendo.
      setPainel('erro');
    }
  }, []);

  const atual = t.exercicios[t.atual];
  const exercicio = EXERCICIOS_POR_ID[atual.prescrito.exercicioId];
  const cor = corDaSessao(t);
  const { letra } = partesDoNome(t);
  const completo = treinoCompleto(t);
  const feitos = exerciciosFeitos(t);
  const { descanso } = t;
  const ateMs = descanso?.ateMs ?? null;

  useEffect(() => {
    if (ateMs !== null) agendarAviso(ateMs, atual.prescrito.nome, ajustes.somDescanso);
    // No fim natural o aviso está tocando agora: cancelar poderia calar o som.
    else if (!acabouSozinho.current) cancelarAviso();
    acabouSozinho.current = false;
  }, [ateMs, atual.prescrito.nome, ajustes.somDescanso]);

  useEffect(() => {
    if (ateMs === null) return;
    // Confere a hora em vez de esperar um tempo fixo, porque o app pode ficar parado em segundo plano.
    const id = setInterval(() => {
      const passou = Date.now() - ateMs;
      if (passou < 0) return;
      clearInterval(id);
      // Se o app voltou bem depois do fim, a notificação já avisou.
      if (passou < 2000) vibrarFim();
      acabouSozinho.current = true;
      mudar(encerrarDescanso(t));
    }, 200);
    return () => clearInterval(id);
  }, [ateMs, t, mudar]);

  const fechar = () => {
    setPainel(null);
    setEscolhido(null);
  };

  const concluir = () => {
    // O botão fica no mesmo lugar do anterior: um toque duplo não pode concluir a série que acabou de começar.
    if (Date.now() - t.serieInicioMs! < TOQUE_DUPLO_MS) return;
    mudar(concluirSerie(t, Date.now()));
  };

  const finalizar = () => {
    // Um toque duplo não pode finalizar duas vezes.
    if (encerrado.current) return;
    encerrado.current = true;
    const feito = finalizarTreino(t, fimDoTreino(t, Date.now()));
    try {
      salvarTreino(feito);
    } catch {
      encerrado.current = false;
      setPainel('erro');
      return;
    }
    descartarAndamento();
    cancelarAviso();
    fechar();
    // Troca direto pelo resumo, sem mostrar o Início no meio do caminho.
    router.replace({ pathname: '/feito/[id]', params: { id: feito.id, novo: '1' } });
  };

  const descartar = () => {
    descartarAndamento();
    cancelarAviso();
    fechar();
    router.dismissTo('/');
  };

  const dados = carregarDados();
  const sugestoes = painel === 'trocar' && dados
    ? sugestoesDeTroca(exercicio.id, dados.perfil, t.exercicios.map((e) => e.prescrito.exercicioId), gruposComDor(t))
    : [];

  const trocar = (sempre: boolean) => {
    if (!escolhido || !dados) return;
    const novo = prescrever(escolhido, dados.perfil);
    if (sempre) {
      const evitados = new Set(dados.perfil.exerciciosEvitados);
      evitados.add(exercicio.id);
      evitados.delete(escolhido.id);
      const perfil = { ...dados.perfil, exerciciosEvitados: [...evitados] };
      salvarDados({ perfil, plano: trocarNoPlano(dados.plano, perfil, exercicio.id, novo) });
    }
    mudar(trocarNoTreino(t, prepararExercicio(novo, historico, dados.perfil, montagem)));
    fechar();
  };

  /** Botão com a sugestão. Some quando a carga já é a sugerida ou a pessoa escolheu outra. */
  const botaoSugestao = (s: SugestaoCarga | null, cargaBase: number | undefined) =>
    s && atual.cargaKg === cargaBase && (
      <Toque
        accessibilityRole="button"
        accessibilityLabel={`${s.motivo} ${s.tipo === 'subir' ? 'Subir' : 'Baixar'} para ${carga(s.cargaKg)}`}
        onPress={() => mudar(definirCarga(t, t.atual, s.cargaKg))}
        style={styles.sugestao}
      >
        <View style={{ flex: 1 }}>
          <Texto tipo="nota">{s.motivo}</Texto>
          <Texto tipo="forte">{s.tipo === 'subir' ? 'Subir' : 'Baixar'} para {carga(s.cargaKg)}?</Texto>
        </View>
        <Texto tipo="subtitulo">Usar</Texto>
      </Toque>
    );
  const sugestaoInicial = atual.series.length === 0
    ? botaoSugestao(
      sugerirCarga(exercicio, atual.prescrito, historico, montagem), ultimaVez(historico, exercicio.id).at(-1)?.cargaKg,
    ) : null;
  const sugestaoProxima = botaoSugestao(sugerirProximaSerie(exercicio, atual, montagem), atual.series.at(-1)?.cargaKg);

  const passoCarga = passoDeCarga(exercicio, montagem);
  // Com a barra desenhada, a legenda dela já diz o que o número conta. Ela aparece desde o zero,
  // para os botões de carga não mudarem de lugar enquanto a pessoa toca.
  const mostraBarra = usaBarraOlimpica(exercicio);
  /** Do zero, o primeiro passo já é a barra sem anilhas. */
  const comBarra = (antes: number, kg: number) => (mostraBarra && antes === 0 && kg === passoCarga ? montagem.barraKg : kg);
  const passadorCarga = (rotulo: string) => (
    <Passador
      key={`carga-${t.atual}`}
      rotulo={mostraBarra ? `${rotulo} (kg)` : rotulo} nota={mostraBarra ? undefined : notaDaCarga(exercicio)}
      valor={atual.cargaKg} passo={passoCarga}
      aoMudar={(kg) => mudar(definirCarga(t, t.atual, comBarra(atual.cargaKg, kg)))}
    >
      {mostraBarra && <BarraCarregada kg={atual.cargaKg} />}
    </Passador>
  );
  const numeroSerie = Math.min(atual.series.length + 1, atual.prescrito.series);
  const ultimo = t.ultimo === null ? null : t.exercicios[t.ultimo];
  const ultimaSerie = ultimo?.series.at(-1);
  const segundos = ultimo?.prescrito.unidade === 'segundos';

  const recorde = ultimo && recordeDaUltimaSerie(historico, ultimo);
  const correcao = ultimo && ultimaSerie && (
    <>
      {recorde && (
        <AvisoRecorde
          texto={`${serieEmTexto(recorde.serie, ultimo.prescrito.unidade)}. Antes: ${serieEmTexto(recorde.anterior, ultimo.prescrito.unidade)}.`}
        />
      )}
      <Passador
        key={`reps-${t.ultimo}-${ultimo.series.length}`}
        rotulo={segundos ? 'Quantos segundos você segurou?' : 'Quantas repetições você fez?'}
        nota={`${ultimo.prescrito.nome}, série ${ultimo.series.length}`}
        valor={ultimaSerie.reps} passo={segundos ? 5 : 1}
        aoMudar={(n) => mudar(corrigirReps(t, n))}
      />
      <View style={styles.esforcos}>
        {ESFORCOS.map((e) => {
          const ativo = ultimaSerie.esforco === e.valor;
          return (
            <Toque
              key={e.valor}
              accessibilityRole="radio"
              accessibilityState={{ checked: ativo }}
              accessibilityLabel={`A série foi: ${e.rotulo}, ${e.ajuda}`}
              onPress={() => mudar(avaliarSerie(t, e.valor))}
              style={[styles.esforco, ativo && { backgroundColor: cores.tinta }]}
            >
              <Texto tipo="forte" cor={ativo ? cores.fundo : cores.tinta}>{e.rotulo}</Texto>
              <Texto tipo="nota" cor={ativo ? cores.fundo : cores.tintaSuave} style={styles.centralizado}>{e.ajuda}</Texto>
            </Toque>
          );
        })}
      </View>
    </>
  );

  const acao = (nome: NomeIcone, rotulo: string, aoTocar: () => void) => (
    <Toque
      accessibilityRole="button" onPress={aoTocar}
      style={styles.acao}
    >
      <Icone nome={nome} cor={cores.tinta} tamanho={20} />
      <Texto tipo="nota">{rotulo}</Texto>
    </Toque>
  );

  const topo = (corTexto: string) => (
    <View style={[styles.topo, { paddingTop: insets.top + espaco.pp }]}>
      <Toque
        accessibilityRole="button" accessibilityLabel="Sair e continuar depois"
        onPress={() => router.dismissTo('/')} style={styles.botaoTopo}
      >
        <Icone nome="fechar" cor={corTexto} />
      </Toque>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Texto tipo="subtitulo" cor={corTexto}>Treino {letra}</Texto>
        <Relogio tipo="nota" cor={corTexto} desdeMs={t.inicioMs} />
      </View>
      <Toque
        accessibilityRole="button" accessibilityLabel="Ver lista de exercícios"
        onPress={() => setPainel('lista')} style={styles.botaoTopo}
      >
        <Icone nome="lista" cor={corTexto} />
      </Toque>
    </View>
  );

  const naCor = completo || !!descanso;
  const [coberto, setCoberto] = useState(naCor);
  const aoCobrir = useCallback(() => setCoberto(true), []);
  if (!naCor && coberto) setCoberto(false);
  const alturaTopo = insets.top + espaco.pp + 48 + ALTURA_PROGRESSO + 14;
  /** Cada camada tem o seu cabeçalho: a cor cobre e descobre o de baixo junto com o resto. */
  const cabecalho = (corTexto: string, fundo: string, corAnilha?: string) => (
    <View style={{ height: alturaTopo, backgroundColor: corAnilha && fundo }}>
      {topo(corTexto)}
      <BarraDeAnilhas
        cor={corTexto} fundo={fundo} altura={ALTURA_PROGRESSO}
        entraMontada={!corAnilha}
        rotulo={`${t.exercicios.filter(terminado).length} de ${t.exercicios.length} exercícios terminados`}
        partes={t.exercicios.map((e, i) => ({
          progresso: terminado(e) ? 1 : e.series.length / e.prescrito.series,
          cor: corAnilha,
          atual: i === t.atual,
        }))}
      />
    </View>
  );

  let cobertura: ReactNode = null;
  if (completo) {
    cobertura = (
      <View key="fim" style={{ flex: 1 }}>
        {cabecalho(cor.texto, cor.fundo)}
        <ScrollView contentContainerStyle={styles.centro} keyboardShouldPersistTaps="handled">
          <Texto tipo="destaque" cor={cor.texto} style={styles.centralizado}>
            {feitos > 0 ? 'Você terminou todos os exercícios' : 'Treino encerrado por dor'}
          </Texto>
          {correcao}
        </ScrollView>
        <View style={[styles.rodape, styles.semFundo, { paddingBottom: insets.bottom + 12 }]}>
          {feitos > 0
            ? <Botao titulo="Finalizar treino" icone="certo" cor={cor.texto} corTexto={cor.fundo} onPress={finalizar} />
            : <Botao titulo="Sair sem registrar" cor={cor.texto} corTexto={cor.fundo} onPress={descartar} />}
        </View>
      </View>
    );
  } else if (descanso) {
    cobertura = (
      <View key="descanso" style={{ flex: 1 }}>
        {cabecalho(cor.texto, cor.fundo)}
        <ScrollView contentContainerStyle={styles.centro} keyboardShouldPersistTaps="handled">
          <View style={styles.relogio}>
            <Toque
              accessibilityRole="button" accessibilityLabel="Tirar 15 segundos do descanso"
              onPress={() => mudar(ajustarDescanso(t, -15, Date.now()))}
              style={[styles.ajuste, { borderColor: cor.texto }]}
            >
              <Texto tipo="subtitulo" cor={cor.texto}>-15</Texto>
            </Toque>
            <AnelDescanso inicioMs={descanso.inicioMs} ateMs={descanso.ateMs} tamanho={tamanhoAnel} cor={cor.texto}>
              <Texto tipo="nota" cor={cor.texto} maxFontSizeMultiplier={1.2}>Descanse</Texto>
              <Relogio
                ateMs={descanso.ateMs} cor={cor.texto} tipo="destaque" maxFontSizeMultiplier={1}
                style={[styles.contagem, { fontSize: tamanhoAnel * 0.32, lineHeight: tamanhoAnel * 0.35 }]}
              />
            </AnelDescanso>
            <Toque
              accessibilityRole="button" accessibilityLabel="Somar 15 segundos ao descanso"
              onPress={() => mudar(ajustarDescanso(t, 15, Date.now()))}
              style={[styles.ajuste, { borderColor: cor.texto }]}
            >
              <Texto tipo="subtitulo" cor={cor.texto}>+15</Texto>
            </Toque>
          </View>
          {correcao}
          <View style={styles.seguinte}>
            <Miniatura exercicio={exercicio} tamanho={60} />
            <View style={{ flex: 1 }}>
              <Texto tipo="nota" cor={cores.tintaSuave}>A seguir</Texto>
              <Texto tipo="forte">{exercicio.nome}, série {numeroSerie} de {atual.prescrito.series}</Texto>
            </View>
          </View>
          {atual.series.length === 0 ? sugestaoInicial : sugestaoProxima}
          {passadorCarga('Carga da próxima série')}
          <Toque accessibilityRole="button" onPress={() => mudar(desfazerSerie(t))} style={styles.desfazer}>
            <Texto tipo="forte" cor={cor.texto} style={{ textDecorationLine: 'underline' }}>Desfazer última série</Texto>
          </Toque>
        </ScrollView>
        <View style={[styles.rodape, styles.semFundo, { paddingBottom: insets.bottom + 12 }]}>
          <Botao
            titulo="Pular descanso" icone="avancar" cor={cor.texto} corTexto={cor.fundo}
            onPress={() => mudar(encerrarDescanso(t))}
          />
        </View>
      </View>
    );
  }

  const contando = t.serieInicioMs !== null;
  const acabou = terminado(atual);
  // A tela do exercício fica sempre por baixo. Enquanto a cor sobe, ela continua como estava.
  const base = (
    <Congelado parado={naCor && !coberto}>
      <View
        style={styles.cheia} aria-hidden={naCor} accessibilityElementsHidden={naCor}
        importantForAccessibility={naCor ? 'no-hide-descendants' : 'auto'}
      >
        {cabecalho(MAGNESIO, coresDemo.fundo, cor.fundo)}
        <ScrollView
          key={t.atual} contentContainerStyle={{ paddingBottom: espaco.m }} keyboardShouldPersistTaps="handled"
        >
          <View style={{ backgroundColor: coresDemo.fundo }}>
            <Animated.View key={exercicio.id} entering={FadeIn.duration(300)}>
              <Demonstracao
                exercicio={exercicio} ativa={!naCor} proporcao={usaBarraOlimpica(exercicio) ? 2.3 : 2.05}
              />
            </Animated.View>
          </View>
          <Animated.View key={`texto-${exercicio.id}`} entering={entrarDoLado()} style={styles.conteudo}>
            <View>
              <Texto tipo="titulo">{exercicio.nome}</Texto>
              <Texto cor={cores.tintaSuave}>
                {seriesEReps(atual.prescrito)}{atual.prescrito.unidade === 'segundos' ? '' : ' repetições'}
                , {NOME_GRUPO[exercicio.grupoPrimario].toLowerCase()}
              </Texto>
            </View>
            <View style={styles.acoes}>
              {acao('ajuda', 'Como fazer', () => setPainel('ajuda'))}
              {!acabou && acao('trocar', 'Trocar', () => setPainel('trocar'))}
              {!acabou && acao('alerta', 'Senti dor', () => setPainel('dor'))}
            </View>
            <View style={styles.series}>
              {Array.from({ length: atual.prescrito.series }, (_, i) => {
                const s = atual.series[i];
                if (s) {
                  return (
                    <Toque
                      key={i} accessibilityLabel={`Corrigir série ${i + 1}: ${serieEmTexto(s, atual.prescrito.unidade)}`}
                      hitSlop={4}
                      onPress={() => {
                        setCorrigindo(i);
                        setPainel('serie');
                      }}
                      style={[styles.serie, { backgroundColor: cores.tinta, borderColor: cores.tinta }]}
                    >
                      <Texto tipo="forte" cor={cores.fundo}>{serieEmTexto(s, atual.prescrito.unidade)}</Texto>
                      <Icone nome="editar" cor={cores.fundo} tamanho={14} />
                    </Toque>
                  );
                }
                const vez = i === atual.series.length && !acabou;
                return (
                  <View key={i} style={[styles.serie, vez && { borderColor: cores.tinta }]}>
                    <Texto tipo="forte" cor={vez ? cores.tinta : cores.tintaSuave}>Série {i + 1}</Texto>
                  </View>
                );
              })}
            </View>
          </Animated.View>
        </ScrollView>
        <View style={[styles.rodape, { paddingBottom: insets.bottom + 12 }]}>
          {acabou ? (
            <Botao titulo="Escolher outro exercício" icone="lista" onPress={() => setPainel('lista')} />
          ) : (
            <>
              {contando ? (
                <Animated.View key="contando" entering={FadeInDown.duration(220)} style={[styles.contando, styles.acimaDoBotao]}>
                  <Texto tipo="subtitulo" cor={cores.tintaSuave} style={{ flexShrink: 1 }}>Série {numeroSerie} em andamento</Texto>
                  <Relogio tipo="destaque" desdeMs={t.serieInicioMs!} style={styles.contagem} maxFontSizeMultiplier={1} />
                </Animated.View>
              ) : (
                <Animated.View key="preparar" entering={FadeIn.duration(220)} style={[styles.acimaDoBotao, { gap: 10 }]}>
                  {atual.series.length === 0 ? sugestaoInicial : sugestaoProxima}
                  {passadorCarga('Carga')}
                  {atual.series.length === 0 && atual.cargaReduzida && (
                    <Texto tipo="nota" cor={cores.tintaSuave} style={styles.centralizado}>
                      Agora são mais repetições, então a carga começa menor que a da última vez.
                    </Texto>
                  )}
                  {atual.series.length === 0 && atual.repsAnteriores.length === 0 && (
                    <Texto tipo="nota" cor={cores.tintaSuave} style={styles.centralizado}>
                      Primeira vez aqui? Comece leve e aumente aos poucos.
                    </Texto>
                  )}
                </Animated.View>
              )}
              {/* O mesmo botão nos dois momentos: ele não pisca nem sai do lugar. */}
              <Botao
                titulo={contando ? 'Série feita' : `Começar série ${numeroSerie}`} icone={contando ? 'certo' : 'tocar'}
                cor={cor.fundo} corTexto={cor.texto} onPress={contando ? concluir : () => mudar(iniciarSerie(t, Date.now()))}
              />
            </>
          )}
        </View>
      </View>
    </Congelado>
  );

  return (
    <View style={styles.raiz}>
      <StatusBar style={naCor ? 'dark' : 'light'} />
      <NavigationBar style={naCor || !escuro ? 'dark' : 'light'} />
      {base}
      <Cobertura aberta={naCor} cor={cor.fundo} aoCobrir={aoCobrir}>{cobertura}</Cobertura>

      <Folha aberta={painel === 'lista'} titulo="Exercícios" aoFechar={fechar}>
        {t.exercicios.map((e, i) => (
          <Toque
            key={i}
            accessibilityRole="button"
            accessibilityLabel={`Ir para ${e.prescrito.nome}. ${situacao(e)}`}
            onPress={() => {
              mudar(irPara(t, i));
              fechar();
            }}
            style={[styles.item, i === t.atual && { borderColor: cores.tinta }]}
          >
            <Miniatura exercicio={EXERCICIOS_POR_ID[e.prescrito.exercicioId]} tamanho={56} />
            <View style={{ flex: 1 }}>
              <Texto tipo="forte">{e.prescrito.nome}</Texto>
              <Texto tipo="nota" cor={cores.tintaSuave}>{situacao(e)}</Texto>
            </View>
            {terminado(e) && !e.parada && <Icone nome="certo" cor={cores.tinta} />}
          </Toque>
        ))}
        <Botao titulo="Finalizar treino" onPress={() => setPainel('finalizar')} />
      </Folha>

      <Folha aberta={painel === 'finalizar'} titulo="Finalizar treino?" aoFechar={fechar}>
        <Texto>
          {feitos === 0
            ? 'Faça pelo menos uma série para o treino contar.'
            : `Você fez ${feitos} de ${t.exercicios.length} exercícios. O treino conta como feito, e o que faltou aparece como sugestão no próximo.`}
        </Texto>
        {feitos > 0 && <Botao titulo="Finalizar" icone="certo" onPress={finalizar} />}
        <Botao titulo="Continuar treinando" secundario onPress={fechar} />
        {feitos === 0 && <Botao titulo="Descartar treino" secundario onPress={descartar} />}
      </Folha>

      <Folha aberta={painel === 'erro'} titulo="Não deu para salvar" aoFechar={fechar}>
        <Texto>
          O aparelho pode estar sem espaço. Não feche o app: libere espaço, volte aqui e continue. O que está na tela ainda
          não foi guardado.
        </Texto>
        <Botao titulo="Tentar de novo" onPress={() => {
          fechar();
          mudar(t);
        }} />
      </Folha>

      <Folha aberta={painel === 'dor'} titulo="Sentiu dor?" aoFechar={fechar}>
        <Texto>
          Pare agora. O app encerra este exercício e tira do treino de hoje os outros que têm{' '}
          {NOME_GRUPO[exercicio.grupoPrimario].toLowerCase()} como músculo principal.
        </Texto>
        <Texto>
          Se a dor for forte ou não passar, procure um profissional de saúde. Dor no peito, falta de ar ou tontura:
          pare o treino e ligue 192 (SAMU).
        </Texto>
        <Botao
          titulo="Encerrar este exercício"
          onPress={() => {
            mudar(marcarDor(t));
            fechar();
          }}
        />
        <Botao titulo="Foi só cansaço, continuar" secundario onPress={fechar} />
      </Folha>

      <Folha aberta={painel === 'ajuda'} titulo={exercicio.nome} aoFechar={fechar}>
        {DEMONSTRACOES[exercicio.id].passos.map((p, i) => <Texto key={p}>{i + 1}. {p}</Texto>)}
        <Texto cor={cores.tintaSuave}>{exercicio.dica}</Texto>
      </Folha>

      <Folha aberta={painel === 'serie' && !!atual.series[corrigindo]} titulo={`Corrigir série ${corrigindo + 1}`} aoFechar={fechar}>
        <Passador
          rotulo={atual.prescrito.unidade === 'segundos' ? 'Segundos' : 'Repetições'}
          valor={atual.series[corrigindo]?.reps ?? 0} passo={atual.prescrito.unidade === 'segundos' ? 5 : 1}
          aoMudar={(n) => mudar(corrigirSerie(t, corrigindo, { reps: Math.round(n) }))}
        />
        <Passador
          rotulo="Carga" nota={notaDaCarga(exercicio)} valor={atual.series[corrigindo]?.cargaKg ?? 0} passo={passoCarga}
          aoMudar={(kg) => mudar(corrigirSerie(t, corrigindo, {
            cargaKg: comBarra(atual.series[corrigindo]?.cargaKg ?? 0, kg),
          }))}
        />
        <Botao titulo="Pronto" icone="certo" onPress={fechar} />
      </Folha>

      <Folha
        aberta={painel === 'trocar'}
        titulo={escolhido ? 'Trocar por quanto tempo?' : `Trocar ${exercicio.nome}`}
        aoFechar={fechar}
      >
        {escolhido ? (
          <>
            <Texto>{exercicio.nome} sai e entra {escolhido.nome}.</Texto>
            <Botao titulo="Só hoje" onPress={() => trocar(false)} />
            <Botao titulo="Sempre" secundario onPress={() => trocar(true)} />
            <Texto tipo="nota" cor={cores.tintaSuave}>
              Escolha sempre se sua academia não tem o aparelho ou se você não se adapta a ele.
            </Texto>
          </>
        ) : sugestoes.length > 0 ? (
          sugestoes.map((e) => (
            <Toque
              key={e.id} accessibilityRole="button" accessibilityLabel={`Trocar por ${e.nome}`}
              onPress={() => setEscolhido(e)} style={styles.item}
            >
              <Miniatura exercicio={e} tamanho={64} />
              <View style={{ flex: 1 }}>
                <Texto tipo="forte">{e.nome}</Texto>
                <Texto tipo="nota" cor={cores.tintaSuave}>
                  {e.grupoPrimario === exercicio.grupoPrimario
                    ? `Mesmo foco: ${NOME_GRUPO[e.grupoPrimario].toLowerCase()}`
                    : `Foco em ${NOME_GRUPO[e.grupoPrimario].toLowerCase()}, também trabalha ${NOME_GRUPO[exercicio.grupoPrimario].toLowerCase()}`}
                </Texto>
              </View>
              <Icone nome="avancar" cor={cores.tintaSuave} tamanho={20} />
            </Toque>
          ))
        ) : (
          <Texto>
            Não há outra opção para esta região com seu equipamento e suas restrições. Você pode pular pela lista de
            exercícios.
          </Texto>
        )}
      </Folha>
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cores.fundo },
  cheia: { ...StyleSheet.absoluteFill, backgroundColor: cores.fundo },
  topo: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: espaco.p },
  botaoTopo: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  conteudo: { padding: espaco.m, gap: 14 },
  series: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.p },
  serie: {
    minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12,
    borderRadius: raio.p, borderWidth: 2, borderColor: cores.borda,
  },
  acoes: { flexDirection: 'row', gap: espaco.p },
  acao: {
    flex: 1, minHeight: 60, alignItems: 'center', justifyContent: 'center', gap: 2,
    backgroundColor: cores.cartao, borderRadius: raio.p,
  },
  rodape: {
    paddingHorizontal: espaco.m, paddingTop: 12, gap: 10, backgroundColor: cores.fundo,
    borderTopWidth: 1, borderTopColor: cores.borda,
  },
  semFundo: { backgroundColor: 'transparent', borderTopWidth: 0 },
  acimaDoBotao: { minHeight: 104 },
  contando: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  centro: { flexGrow: 1, justifyContent: 'center', gap: 10, padding: espaco.m },
  centralizado: { textAlign: 'center' },
  relogio: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: espaco.p },
  ajuste: {
    width: 60, height: 60, borderRadius: raio.m, borderWidth: 2, alignItems: 'center', justifyContent: 'center',
  },
  contagem: { fontFamily: fontes.gigante, fontSize: 62, lineHeight: 66 },
  seguinte: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: espaco.p,
    backgroundColor: cores.cartao, borderRadius: raio.m,
  },
  esforcos: { flexDirection: 'row', gap: espaco.p },
  esforco: {
    flex: 1, minHeight: 60, alignItems: 'center', justifyContent: 'center', padding: 4, paddingVertical: espaco.p,
    backgroundColor: cores.cartao, borderRadius: raio.m,
  },
  sugestao: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: espaco.m, paddingVertical: espaco.p,
    backgroundColor: cores.aviso, borderRadius: raio.m,
  },
  desfazer: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  item: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10,
    backgroundColor: cores.cartao, borderRadius: raio.m, borderWidth: 2, borderColor: 'transparent',
  },
}));
