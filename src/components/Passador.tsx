import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { ENCAIXE } from '../ui/movimento';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { espaco, fontes, raio } from '../ui/tema';
import { Icone } from './Icone';
import { Texto } from './Texto';
import { Toque } from './Toque';

interface Props {
  rotulo: string;
  nota?: string;
  valor: number;
  passo: number;
  aoMudar: (valor: number) => void;
  /** Mostrado embaixo do número, como as anilhas da barra. */
  children?: ReactNode;
}

const mostrar = (n: number) => String(n).replace('.', ',');

/** Número grande com menos e mais. Segurar repete, e tocar no número permite digitar. */
export function Passador({ rotulo, nota, valor, passo, aoMudar, children }: Props) {
  const { cores } = useTema();
  const styles = useEstilos();
  const [digitando, setDigitando] = useState<string | null>(null);
  const atual = useRef(valor);
  // Segurar o botão repete por um tempo, então cada passo usa a função mais nova.
  const mudar = useRef(aoMudar);
  const repeticao = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    atual.current = valor;
    mudar.current = aoMudar;
  }, [valor, aoMudar]);

  const pulo = useSharedValue(0);
  const pulando = useAnimatedStyle(() => ({ transform: [{ translateY: pulo.value }] }));

  const parar = () => {
    if (repeticao.current) clearInterval(repeticao.current);
    repeticao.current = null;
  };
  useEffect(() => parar, []);

  const somar = (n: number) => {
    const novo = Math.min(999, Math.max(0, Math.round((atual.current + n) * 100) / 100));
    atual.current = novo;
    pulo.set(withSequence(withTiming(n > 0 ? -7 : 7, { duration: 60 }), withSpring(0, ENCAIXE)));
    mudar.current(novo);
  };

  const digitar = (texto: string) => {
    const limpo = texto.replace(/[^0-9.,]/g, '');
    setDigitando(limpo);
    const n = Number(limpo.replace(',', '.'));
    if (limpo !== '' && Number.isFinite(n) && n <= 999) aoMudar(n);
  };

  const botao = (sinal: 1 | -1) => (
    <Toque
      escala={0.88}
      accessibilityLabel={`${sinal === 1 ? 'Aumentar' : 'Diminuir'} ${rotulo.toLowerCase()}`}
      onPress={() => somar(sinal * passo)}
      onLongPress={() => {
        parar();
        repeticao.current = setInterval(() => somar(sinal * passo), 110);
      }}
      onPressOut={parar}
      delayLongPress={350}
      style={styles.botao}
    >
      <Icone nome={sinal === 1 ? 'mais' : 'menos'} cor={cores.tinta} tamanho={28} />
    </Toque>
  );

  return (
    <View style={styles.caixa}>
      <View style={styles.linha}>
        {botao(-1)}
        <View style={styles.meio}>
          <Texto tipo="nota" cor={cores.tintaSuave} style={styles.nota}>{rotulo}</Texto>
          <Animated.View style={[styles.valor, pulando]}>
            <TextInput
              accessibilityLabel={rotulo}
              value={digitando ?? mostrar(valor)}
              onFocus={() => setDigitando(mostrar(valor))}
              onBlur={() => setDigitando(null)}
              onChangeText={digitar}
              keyboardType="decimal-pad"
              selectTextOnFocus
              // O número já é grande e a caixa tem altura fixa.
              maxFontSizeMultiplier={1}
              style={styles.numero}
            />
          </Animated.View>
          {nota && <Texto tipo="nota" cor={cores.tintaSuave} style={styles.nota}>{nota}</Texto>}
        </View>
        {botao(1)}
      </View>
      {children}
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  caixa: { padding: espaco.p, gap: espaco.pp, backgroundColor: cores.cartao, borderRadius: raio.m },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco.p },
  valor: { width: '100%' },
  meio: { flex: 1, minWidth: 0, alignItems: 'center' },
  numero: {
    width: '100%', textAlign: 'center', padding: 0, height: 52,
    fontFamily: fontes.gigante, fontSize: 48, color: cores.tinta,
  },
  nota: { textAlign: 'center' },
  botao: {
    width: 60, height: 60, borderRadius: raio.m, backgroundColor: cores.fundo,
    alignItems: 'center', justifyContent: 'center',
  },
}));
