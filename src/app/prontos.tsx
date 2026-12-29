import { Redirect } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Alternador } from '../components/Alternador';
import { Faixa } from '../components/Faixa';
import { Icone } from '../components/Icone';
import { Texto } from '../components/Texto';
import { Toque } from '../components/Toque';
import { useDados } from '../data/useDados';
import { montarAvulso, PLANOS_PRONTOS, servePara, TREINOS_PRONTOS } from '../domain/prontos';
import { abrirTela } from '../ui/navegar';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { espaco, raio } from '../ui/tema';
import { EQUIPAMENTOS, NIVEIS, rotulo } from '../ui/textos';

type Visao = 'planos' | 'treinos';
const VISOES: { valor: Visao; rotulo: string }[] = [
  { valor: 'planos', rotulo: 'Planos' },
  { valor: 'treinos', rotulo: 'Só hoje' },
];

/** Lista de planos da semana e de treinos avulsos. Só aparece o que dá para fazer com o equipamento da pessoa. */
export default function TelaProntos() {
  const { cores } = useTema();
  const styles = useEstilos();
  const insets = useSafeAreaInsets();
  const dados = useDados();
  const [visao, setVisao] = useState<Visao>('planos');
  if (!dados) return <Redirect href="/configurar" />;
  const { perfil, plano } = dados;

  const itens = visao === 'planos'
    ? PLANOS_PRONTOS.filter((p) => servePara(p, perfil)).map((p) => ({
      id: p.id, nome: p.nome, resumo: p.resumo, emUso: p.id === plano.prontoId,
      nota: `${p.dias} dias por semana, ${rotulo(NIVEIS, p.nivel).toLowerCase()}`,
    }))
    : TREINOS_PRONTOS.filter((t) => servePara(t, perfil)).map((t) => {
      const m = montarAvulso(t, perfil);
      return {
        id: t.id, nome: t.nome, resumo: t.resumo, emUso: false,
        nota: m.ok ? `${m.valor.exercicios.length} exercícios, ${m.valor.duracaoEstimadaMin} min` : 'Não combina com o seu perfil',
      };
    });

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.conteudo, { paddingBottom: insets.bottom + espaco.g }]}>
        <Texto tipo="destaque">Planos e treinos</Texto>
        <Alternador opcoes={VISOES} valor={visao} aoMudar={setVisao} />
        <Texto cor={cores.tintaSuave}>
          {visao === 'planos'
            ? 'Semanas prontas, no lugar do plano montado pelo app. Você vê tudo antes de trocar.'
            : 'Um treino diferente para fazer uma vez. Seu plano continua de onde parou.'}
        </Texto>
        {itens.map((i) => (
          <Toque
            key={i.id} accessibilityLabel={`${i.nome}. ${i.nota}. ${i.resumo}${i.emUso ? ' Em uso.' : ''}`}
            onPress={() => abrirTela({ pathname: '/pronto/[id]', params: { id: i.id } })} style={styles.item}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Texto tipo="subtitulo">{i.nome}</Texto>
              <Texto tipo="forte">{i.nota}</Texto>
              <Texto tipo="nota" cor={cores.tintaSuave}>{i.resumo}</Texto>
              {i.emUso && <Texto tipo="forte" cor={cores.marcaTexto}>É o seu plano de agora</Texto>}
            </View>
            <Icone nome="avancar" cor={cores.tintaSuave} tamanho={20} />
          </Toque>
        ))}
        {perfil.equipamento !== 'academia_completa' && (
          <Texto tipo="nota" cor={cores.tintaSuave}>
            Seu perfil diz {rotulo(EQUIPAMENTOS, perfil.equipamento).toLowerCase()}. Com mais equipamento, aparecem mais opções.
          </Texto>
        )}
      </ScrollView>
      <Faixa lado="base" />
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  conteudo: { padding: espaco.m, gap: 10 },
  item: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingHorizontal: 20, paddingVertical: 14,
    backgroundColor: cores.cartao, borderRadius: raio.g,
  },
}));
