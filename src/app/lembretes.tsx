import { useEffect, useRef, useState } from 'react';
import { AppState, Linking, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Botao } from '../components/Botao';
import { Faixa } from '../components/Faixa';
import { Icone } from '../components/Icone';
import { Opcoes } from '../components/Opcoes';
import { Texto } from '../components/Texto';
import { Toque } from '../components/Toque';
import { pedirPermissao, temPermissao } from '../data/avisos';
import { carregarDados } from '../data/storage';
import { lembretePadrao, mudarHorario, type Lembrete } from '../domain/lembrete';
import { horario } from '../ui/formatos';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { espaco, fontes, raio } from '../ui/tema';
import { DIAS_DA_SEMANA } from '../ui/textos';

export default function TelaLembretes() {
  const { cores, ajustes, mudarAjustes } = useTema();
  const styles = useEstilos();
  const insets = useSafeAreaInsets();
  const [padrao] = useState(() => lembretePadrao(carregarDados()?.perfil.diasPorSemana ?? 3));
  const [lembrete, setLembrete] = useState(ajustes.lembrete ?? padrao);
  const [bloqueado, setBloqueado] = useState(false);

  // Segurar o botão repete, então cada passo parte do último valor, não do que está na tela.
  const atual = useRef(lembrete);
  const mostrar = (novo: Lembrete) => {
    atual.current = novo;
    setLembrete(novo);
  };
  const mudar = (novo: Lembrete) => {
    mostrar(novo);
    mudarAjustes({ lembrete: novo });
  };

  const repeticao = useRef<ReturnType<typeof setInterval> | null>(null);
  const parar = () => {
    if (repeticao.current) clearInterval(repeticao.current);
    repeticao.current = null;
  };
  useEffect(() => parar, []);

  // Um lembrete ligado pode não chegar: a permissão pode ter sido retirada nos ajustes do celular.
  const ligado = lembrete.ativo;
  useEffect(() => {
    if (!ligado) return;
    const conferir = () => temPermissao().then((pode) => setBloqueado(!pode)).catch(() => {});
    conferir();
    const aoVoltar = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') conferir();
    });
    return () => aoVoltar.remove();
  }, [ligado]);

  const ligar = async (ativo: boolean) => {
    const permitido = !ativo || await pedirPermissao();
    setBloqueado(!permitido);
    if (permitido) mudar({ ...atual.current, ativo });
  };

  const passo = (minutos: number) => (
    <Toque
      escala={0.88} accessibilityLabel={minutos > 0 ? 'Mais tarde' : 'Mais cedo'}
      onPress={() => mudar(mudarHorario(atual.current, minutos))}
      onLongPress={() => {
        parar();
        repeticao.current = setInterval(() => mostrar(mudarHorario(atual.current, minutos)), 110);
      }}
      onPressOut={() => {
        // Ao segurar, só o horário final é gravado e agendado.
        if (repeticao.current) mudar(atual.current);
        parar();
      }}
      delayLongPress={350} style={styles.passo}
    >
      <Icone nome={minutos > 0 ? 'mais' : 'menos'} cor={cores.tinta} tamanho={28} />
    </Toque>
  );

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.conteudo, { paddingBottom: insets.bottom + espaco.g }]}>
        <Texto tipo="destaque">Lembrete de treino</Texto>
        <Texto cor={cores.tintaSuave}>Um aviso nos dias que você escolher. Se não puder ir, o treino espera você.</Texto>

        <View style={[styles.cartao, styles.linha]}>
          <Texto tipo="forte" style={{ flex: 1 }}>Quero ser lembrado</Texto>
          <Switch
            accessibilityLabel="Quero ser lembrado" value={lembrete.ativo} onValueChange={ligar}
            trackColor={{ true: cores.marca, false: cores.borda }} thumbColor="#FFFFFF"
          />
        </View>

        {bloqueado && (
          <View style={styles.aviso}>
            <Texto>
              As notificações do TreinoCerto estão bloqueadas neste celular. Libere nos ajustes para o lembrete chegar.
            </Texto>
            <Botao titulo="Abrir ajustes" secundario onPress={() => Linking.openSettings()} />
          </View>
        )}

        {lembrete.ativo && (
          <>
            <View style={styles.cartao}>
              <Opcoes
                titulo="Dias" opcoes={DIAS_DA_SEMANA} selecionados={lembrete.dias} multipla
                aoTocar={(d) => mudar({
                  ...lembrete, dias: lembrete.dias.includes(d) ? lembrete.dias.filter((x) => x !== d) : [...lembrete.dias, d],
                })}
              />
              {lembrete.dias.length === 0 && (
                <Texto cor={cores.tintaSuave}>Escolha pelo menos um dia para receber o aviso.</Texto>
              )}
            </View>
            <View style={styles.cartao}>
              <Texto tipo="subtitulo">Horário</Texto>
              <View style={styles.linha}>
                {passo(-15)}
                <Texto style={styles.horario} accessibilityLiveRegion="polite" maxFontSizeMultiplier={1.2}>
                  {horario(lembrete)}
                </Texto>
                {passo(15)}
              </View>
            </View>
          </>
        )}
      </ScrollView>
      <Faixa lado="base" />
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  conteudo: { padding: espaco.m, gap: 12 },
  cartao: { backgroundColor: cores.cartao, borderRadius: raio.g, padding: 20, gap: 12 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  aviso: { backgroundColor: cores.aviso, borderRadius: raio.m, padding: espaco.m, gap: 12 },
  passo: {
    width: 60, height: 60, borderRadius: raio.m, backgroundColor: cores.fundo, alignItems: 'center', justifyContent: 'center',
  },
  horario: { flex: 1, textAlign: 'center', fontFamily: fontes.gigante, fontSize: 52, lineHeight: 62 },
}));
