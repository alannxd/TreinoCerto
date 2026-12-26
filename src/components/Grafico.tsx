import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming, Easing } from 'react-native-reanimated';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { eixo } from '../domain/progresso';
import { ENCAIXE } from '../ui/movimento';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { espaco, misturar, raio } from '../ui/tema';
import { Texto } from './Texto';

export interface DadoGrafico {
  /** Texto curto do eixo, como "21/12". */
  curto: string;
  /** Texto completo, como "Semana de 21 de dezembro". */
  longo: string;
  valor: number;
  /** Valor com unidade, como "12.400 kg". */
  texto: string;
}

const ALTURA = 150;
const LARGURA_EIXO = 44;
/** Espaço em volta da linha, para os pontos das pontas não serem cortados. */
const SOBRA = 10;
const PathAnimado = Animated.createAnimatedComponent(Path);

interface PropsCartao {
  titulo: string;
  /** O que os números da pessoa dizem. */
  leitura: string;
  /** O que o gráfico mede, em uma frase. */
  explicacao: string;
  dados?: DadoGrafico[];
  children?: ReactNode;
}

/** Moldura de todos os gráficos: título, leitura, desenho, explicação e os números em lista. */
export function CartaoGrafico({ titulo, leitura, explicacao, dados = [], children }: PropsCartao) {
  const { cores } = useTema();
  const styles = useEstilos();
  const [lista, setLista] = useState(false);
  return (
    <View style={styles.cartao}>
      <Texto tipo="titulo">{titulo}</Texto>
      <Texto>{leitura}</Texto>
      {children}
      <Texto tipo="nota" cor={cores.tintaSuave}>{explicacao}</Texto>
      {dados.length > 1 && (
        <Pressable
          accessibilityRole="button" accessibilityState={{ expanded: lista }}
          onPress={() => setLista(!lista)} style={styles.verLista}
        >
          <Texto tipo="forte" cor={cores.marcaTexto}>{lista ? 'Esconder números' : 'Ver números'}</Texto>
        </Pressable>
      )}
      {lista && [...dados].reverse().map((d) => (
        <View key={d.longo} style={styles.itemLista}>
          <Texto tipo="nota" cor={cores.tintaSuave} style={{ flex: 1 }}>{d.longo}</Texto>
          <Texto tipo="forte">{d.texto}</Texto>
        </View>
      ))}
    </View>
  );
}

/** Valor escolhido, sempre no mesmo lugar, para o dedo não cobrir o número. */
function Escolhido({ dado }: { dado: DadoGrafico }) {
  const { cores } = useTema();
  const styles = useEstilos();
  return (
    <View style={styles.escolhido} accessibilityLiveRegion="polite">
      <Texto tipo="titulo">{dado.texto}</Texto>
      <Texto tipo="nota" cor={cores.tintaSuave}>{dado.longo}</Texto>
    </View>
  );
}

function Grade({ marcas, formatar, y }: { marcas: number[]; formatar: (n: number) => string; y: (v: number) => number }) {
  const { cores } = useTema();
  const styles = useEstilos();
  return (
    <>
      {marcas.map((m) => (
        <View key={m} style={[styles.marca, { top: y(m) - 9 }]} pointerEvents="none" importantForAccessibility="no-hide-descendants">
          <Texto tipo="nota" cor={cores.tintaSuave} style={styles.marcaTexto} maxFontSizeMultiplier={1.15} numberOfLines={1}>
            {formatar(m)}
          </Texto>
          <View style={styles.marcaLinha} />
        </View>
      ))}
    </>
  );
}

function Coluna({ altura, ativa, ordem }: { altura: number; ativa: boolean; ordem: number }) {
  const { cores } = useTema();
  const styles = useEstilos();
  const sobe = useSharedValue(0);
  useEffect(() => {
    sobe.value = withDelay(ordem * 45, withSpring(1, { ...ENCAIXE, overshootClamping: true }));
  }, [sobe, ordem]);
  // A coluna sobe de trás da linha de base: só se move, sem mudar de tamanho.
  const animado = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - sobe.value) * altura }] }), [altura]);
  return (
    <View style={[styles.coluna, { height: altura }]}>
      <Animated.View
        style={[styles.preenchida, { backgroundColor: ativa ? cores.marca : misturar(cores.marca, cores.cartao, 0.5) }, animado]}
      />
    </View>
  );
}

interface PropsColunas {
  dados: DadoGrafico[];
  formatarEixo: (n: number) => string;
  /** Linha de comparação, como os dias planejados. */
  referencia?: { valor: number; nome: string };
  /** O eixo só mostra números inteiros. */
  inteiro?: boolean;
}

/** Uma coluna por semana. Tocar escolhe a semana. */
export function GraficoColunas({ dados, formatarEixo, referencia, inteiro }: PropsColunas) {
  const { cores } = useTema();
  const styles = useEstilos();
  const [tocada, setTocada] = useState<number | null>(null);
  const atual = Math.min(tocada ?? dados.length - 1, dados.length - 1);
  const maior = Math.max(referencia?.valor ?? 0, ...dados.map((d) => d.valor));
  const marcas = eixo(0, maior).filter((m) => !inteiro || Number.isInteger(m));
  const topo = Math.max(marcas.at(-1)!, maior);
  const y = (v: number) => ALTURA - (v / topo) * ALTURA;
  return (
    <View>
      <Escolhido dado={dados[atual]} />
      <View style={styles.area}>
        <Grade marcas={marcas} formatar={formatarEixo} y={y} />
        <View style={styles.colunas}>
          {dados.map((d, i) => (
            <Pressable
              key={d.longo} onPress={() => setTocada(i)} style={styles.vaga} accessibilityRole="button"
              accessibilityLabel={`${d.longo}: ${d.texto}`} accessibilityState={{ selected: i === atual }}
            >
              <View style={styles.pista}>
                <Coluna altura={ALTURA - y(d.valor)} ativa={i === atual} ordem={i} />
              </View>
              <Texto
                tipo="nota" cor={i === atual ? cores.tinta : cores.tintaSuave} numberOfLines={1}
                style={styles.curto} maxFontSizeMultiplier={1}
              >
                {(dados.length - 1 - i) % 2 === 0 ? d.curto : ' '}
              </Texto>
            </Pressable>
          ))}
        </View>
        {referencia && (
          <View style={[styles.referencia, { top: y(referencia.valor) - 1 }]} pointerEvents="none">
            <Svg width="100%" height={2}>
              <Line x1="0" y1="1" x2="100%" y2="1" stroke={cores.tintaSuave} strokeWidth={1.5} strokeDasharray="6 4" />
            </Svg>
          </View>
        )}
      </View>
      {referencia && (
        <Texto tipo="nota" cor={cores.tintaSuave}>Tracejado: {referencia.nome}</Texto>
      )}
    </View>
  );
}

interface PropsLinha {
  dados: (DadoGrafico & { em: number })[];
  formatarEixo: (n: number) => string;
}

/** Evolução no tempo. A distância entre os pontos segue as datas. Tocar ou arrastar escolhe o ponto. */
export function GraficoLinha({ dados, formatarEixo }: PropsLinha) {
  const { cores } = useTema();
  const styles = useEstilos();
  const [largura, setLargura] = useState(0);
  const [tocado, setTocado] = useState<number | null>(null);
  const atual = Math.min(tocado ?? dados.length - 1, dados.length - 1);
  const valores = dados.map((d) => d.valor);
  const marcas = eixo(Math.min(...valores), Math.max(...valores));
  const [min, max] = [marcas[0], marcas.at(-1)!];
  const [inicio, fim] = [dados[0].em, dados.at(-1)!.em];
  const margem = SOBRA;
  const x = (em: number) =>
    fim === inicio ? largura / 2 : margem + ((em - inicio) / (fim - inicio)) * (largura - margem * 2);
  const y = (v: number) => ALTURA - ((v - min) / (max - min)) * ALTURA;
  const pontos = dados.map((d) => ({ x: x(d.em), y: y(d.valor) }));
  const caminho = pontos.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
  const tamanho = pontos.slice(1).reduce((n, p, i) => n + Math.hypot(p.x - pontos[i].x, p.y - pontos[i].y), 0) + 1;

  const desenho = useSharedValue(0);
  useEffect(() => {
    if (largura === 0) return;
    desenho.value = 0;
    desenho.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) });
  }, [desenho, largura, caminho]);
  const traco = useAnimatedProps(() => ({ strokeDashoffset: tamanho * (1 - desenho.value) }), [tamanho]);

  const escolher = (e: GestureResponderEvent) => {
    const toque = e.nativeEvent.locationX;
    let perto = 0;
    pontos.forEach((p, i) => {
      if (Math.abs(p.x - toque) < Math.abs(pontos[perto].x - toque)) perto = i;
    });
    setTocado(perto);
  };

  return (
    <View>
      <Escolhido dado={dados[atual]} />
      <View style={styles.area}>
        <Grade marcas={marcas} formatar={formatarEixo} y={y} />
        <View
          style={styles.linha}
          onLayout={(e) => setLargura(e.nativeEvent.layout.width)}
          onStartShouldSetResponder={() => true}
          onResponderGrant={escolher}
          onResponderMove={escolher}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={`Gráfico com ${dados.length} registros`}
          accessibilityValue={{ text: `${dados[atual].longo}: ${dados[atual].texto}` }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => setTocado(
            Math.min(dados.length - 1, Math.max(0, atual + (e.nativeEvent.actionName === 'increment' ? 1 : -1))),
          )}
        >
          {largura > 0 && (
            <Svg width={largura} height={ALTURA + SOBRA * 2} style={styles.desenho} viewBox={`0 ${-SOBRA} ${largura} ${ALTURA + SOBRA * 2}`} pointerEvents="none">
              {dados.length > 1 && (
                <Line x1={pontos[atual].x} x2={pontos[atual].x} y1={0} y2={ALTURA} stroke={cores.borda} strokeWidth={1.5} />
              )}
              <PathAnimado
                d={caminho} stroke={cores.marca} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" fill="none"
                strokeDasharray={[tamanho, tamanho]} animatedProps={traco}
              />
              {dados.length <= 12 && pontos.map((p, i) => (
                <Circle key={dados[i].em} cx={p.x} cy={p.y} r={4} fill={cores.marca} stroke={cores.cartao} strokeWidth={2} />
              ))}
              <Circle cx={pontos[atual].x} cy={pontos[atual].y} r={7} fill={cores.marca} stroke={cores.cartao} strokeWidth={2.5} />
            </Svg>
          )}
        </View>
      </View>
      <View style={styles.pontas}>
        <Texto tipo="nota" cor={cores.tintaSuave}>{dados[0].curto}</Texto>
        {dados.length > 1 && <Texto tipo="nota" cor={cores.tintaSuave}>{dados.at(-1)!.curto}</Texto>}
      </View>
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  cartao: { backgroundColor: cores.cartao, borderRadius: raio.g, padding: 20, gap: 12 },
  verLista: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  itemLista: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8,
    borderTopWidth: 1, borderTopColor: cores.borda,
  },
  escolhido: { marginBottom: espaco.m },
  area: { minHeight: ALTURA },
  marca: { position: 'absolute', left: 0, right: 0, height: 18, flexDirection: 'row', alignItems: 'center', gap: 6 },
  marcaTexto: { width: LARGURA_EIXO - 6, textAlign: 'right', fontSize: 13, lineHeight: 18 },
  marcaLinha: { flex: 1, height: 1, backgroundColor: cores.borda },
  colunas: { flexDirection: 'row', marginLeft: LARGURA_EIXO },
  vaga: { flex: 1, alignItems: 'center' },
  pista: { width: '100%', height: ALTURA, alignItems: 'center', justifyContent: 'flex-end' },
  coluna: { width: '64%', maxWidth: 24, overflow: 'hidden' },
  preenchida: { flex: 1, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  curto: { fontSize: 12, marginTop: 6, width: 60, textAlign: 'center' },
  referencia: { position: 'absolute', left: LARGURA_EIXO, right: 0, height: 2 },
  linha: { height: ALTURA, marginLeft: LARGURA_EIXO },
  desenho: { position: 'absolute', top: -SOBRA, left: 0 },
  pontas: { flexDirection: 'row', justifyContent: 'space-between', marginLeft: LARGURA_EIXO, marginTop: 6 },
}));
