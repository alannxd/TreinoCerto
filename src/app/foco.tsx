import { Redirect, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Botao } from '../components/Botao';
import { EtiquetaTreino } from '../components/EtiquetaTreino';
import { Opcoes } from '../components/Opcoes';
import { Texto } from '../components/Texto';
import { carregarDados, salvarDados } from '../data/storage';
import { gerarPlano } from '../domain/generator';
import { NOME_GRUPO } from '../domain/science';
import type { GrupoMuscular, PlanoTreino } from '../domain/types';
import { numero } from '../ui/formatos';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { espaco, raio } from '../ui/tema';
import { alternarFoco, COMPLEMENTOS, GRUPOS, MAX_FOCOS, partesDoNome } from '../ui/textos';

const OPCOES = [{ valor: 'equilibrado' as const, rotulo: 'Equilibrado' }, ...GRUPOS];

/** Troca rápida do foco, com prévia da semana antes de confirmar. */
export default function TelaFoco() {
  const { cores } = useTema();
  const styles = useEstilos();
  const insets = useSafeAreaInsets();
  const [dados] = useState(carregarDados);
  const [foco, setFoco] = useState<GrupoMuscular[]>(dados?.perfil.prioridades ?? []);

  const [complementos, setComplementos] = useState<GrupoMuscular[]>(dados?.perfil.complementos ?? []);

  const previa = useMemo((): { plano?: PlanoTreino; erro?: string } => {
    if (!dados) return {};
    try {
      return { plano: gerarPlano({ ...dados.perfil, prioridades: foco, complementos }) };
    } catch (e) {
      return { erro: e instanceof Error ? e.message : 'Não foi possível montar o plano.' };
    }
  }, [dados, foco, complementos]);
  if (!dados) return <Redirect href="/configurar" />;
  const { plano, erro } = previa;

  const aplicar = () => {
    if (!plano) return;
    salvarDados({ perfil: { ...dados.perfil, prioridades: foco, complementos }, plano });
    router.dismissTo('/');
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.conteudo}>
        <Texto tipo="destaque">Qual é o foco agora?</Texto>
        <Texto cor={cores.tintaSuave}>
          Escolha até {MAX_FOCOS} regiões. O resto do corpo continua no treino, e você pode mudar quando quiser.
        </Texto>
        {dados.plano.prontoId && (
          <Texto tipo="forte">Você usa um plano pronto. Se confirmar aqui, ele sai e entra um plano montado pelo app.</Texto>
        )}
        <Opcoes
          titulo="Foco" opcoes={OPCOES} selecionados={foco.length ? foco : ['equilibrado']} multipla
          aoTocar={(v) => setFoco((l) => (v === 'equilibrado' ? [] : alternarFoco(l, v)))}
        />
        <Opcoes
          titulo="Incluir também" opcoes={COMPLEMENTOS} selecionados={complementos} multipla
          aoTocar={(g) => setComplementos((l) => (l.includes(g) ? l.filter((x) => x !== g) : [...l, g]))}
        />
        {plano && (
          <View style={styles.cartao}>
            <Texto tipo="subtitulo">Como fica sua semana</Texto>
            {plano.sessoes.map((s) => {
              const { nome } = partesDoNome(s);
              return (
                <View key={s.id} style={styles.linha}>
                  <EtiquetaTreino sessao={s} />
                  <View style={{ flex: 1 }}>
                    <Texto tipo="forte">{nome}</Texto>
                    <Texto tipo="nota" cor={cores.tintaSuave}>
                      {s.gruposAlvo.map((g) => NOME_GRUPO[g]).join(', ')}
                    </Texto>
                  </View>
                </View>
              );
            })}
            {[...foco, ...complementos].map((g) => (
              <Texto key={g} tipo="forte">
                {NOME_GRUPO[g]}: {numero(plano.volumeSemanalPorGrupo[g] ?? 0)} séries por semana
              </Texto>
            ))}
          </View>
        )}
        <Texto cor={cores.tintaSuave}>
          Seu histórico e suas cargas continuam. A fila recomeça no Treino A, e trocas marcadas como sempre são mantidas.
        </Texto>
      </ScrollView>
      <View style={[styles.rodape, { paddingBottom: insets.bottom + 12 }]}>
        {erro && <Texto tipo="forte" cor={cores.erro} accessibilityRole="alert">{erro}</Texto>}
        <Botao titulo="Usar este plano" icone="certo" disabled={!plano} onPress={aplicar} />
      </View>
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  conteudo: { padding: espaco.m, gap: espaco.m },
  cartao: { backgroundColor: cores.cartao, borderRadius: raio.g, padding: espaco.m, gap: 12 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rodape: {
    paddingHorizontal: espaco.m, paddingTop: 12, gap: espaco.p, backgroundColor: cores.fundo,
    borderTopWidth: 1, borderTopColor: cores.borda,
  },
}));
