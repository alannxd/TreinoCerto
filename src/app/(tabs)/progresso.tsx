import { Redirect } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Alternador } from '../../components/Alternador';
import { Faixa } from '../../components/Faixa';
import { ProgressoCalendario } from '../../components/ProgressoCalendario';
import { ProgressoGraficos } from '../../components/ProgressoGraficos';
import { Texto } from '../../components/Texto';
import { useDados, useHistorico } from '../../data/useDados';
import { entrarDoLado } from '../../ui/movimento';
import { espaco } from '../../ui/tema';

type Visao = 'calendario' | 'graficos';
const VISOES: { valor: Visao; rotulo: string }[] = [
  { valor: 'calendario', rotulo: 'Calendário' },
  { valor: 'graficos', rotulo: 'Gráficos' },
];

export default function TelaProgresso() {
  const insets = useSafeAreaInsets();
  const dados = useDados();
  const [historico] = useHistorico();
  const [visao, setVisao] = useState<Visao | null>(null);
  if (!dados) return <Redirect href="/configurar" />;
  const atual = visao ?? 'calendario';

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={[styles.conteudo, { paddingTop: insets.top + espaco.m }]}
        // Vale também para o painel do peso: sem isto, o primeiro toque só fecharia o teclado.
        keyboardShouldPersistTaps="handled"
      >
        <Texto tipo="destaque">Progresso</Texto>
        <Alternador opcoes={VISOES} valor={atual} aoMudar={setVisao} />
        <Animated.View key={atual} entering={visao ? entrarDoLado(atual === 'calendario') : undefined} style={styles.visao}>
          {atual === 'calendario'
            ? <ProgressoCalendario historico={historico} />
            : <ProgressoGraficos historico={historico} perfil={dados.perfil} plano={dados.plano} />}
        </Animated.View>
      </ScrollView>
      <Faixa lado="topo" />
    </View>
  );
}

const styles = StyleSheet.create({
  conteudo: { padding: espaco.m, paddingBottom: espaco.gg, gap: 12 },
  visao: { gap: 12 },
});
