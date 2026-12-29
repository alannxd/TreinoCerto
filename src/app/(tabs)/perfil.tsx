import Constants from 'expo-constants';
import { Redirect } from 'expo-router';
import { Platform, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Botao } from '../../components/Botao';
import { Faixa } from '../../components/Faixa';
import { Icone } from '../../components/Icone';
import { Opcoes } from '../../components/Opcoes';
import { Texto } from '../../components/Texto';
import { Toque } from '../../components/Toque';
import { VersaoWeb } from '../../components/VersaoWeb';
import { EXERCICIOS_POR_ID } from '../../data/exercises';
import { APARELHOS } from '../../data/aparelhos';
import { salvarDados, type EscolhaTema } from '../../data/storage';
import { useDadosEditaveis } from '../../data/useDados';
import { ANILHAS_KG, MONTAGEM_PADRAO } from '../../domain/carga';
import { PERGUNTAS_SAUDE } from '../../domain/saude';
import { NOME_GRUPO } from '../../domain/science';
import { haQuantoTempo, horario, numero } from '../../ui/formatos';
import { abrirTela } from '../../ui/navegar';
import { criarEstilos, useTema } from '../../ui/TemaContexto';
import { espaco, raio } from '../../ui/tema';
import { AQUI, DIAS_DA_SEMANA, EQUIPAMENTOS, NIVEIS, OBJETIVOS, RESTRICOES, rotulo } from '../../ui/textos';

const TEMAS: { valor: EscolhaTema; rotulo: string }[] = [
  { valor: 'sistema', rotulo: Platform.OS === 'web' ? 'Igual ao aparelho' : 'Igual ao celular' },
  { valor: 'claro', rotulo: 'Claro' },
  { valor: 'escuro', rotulo: 'Escuro' },
];

export default function TelaPerfil() {
  const { cores, ajustes, mudarAjustes } = useTema();
  const styles = useEstilos();
  const insets = useSafeAreaInsets();
  const [dados, recarregarDados] = useDadosEditaveis();
  if (!dados) return <Redirect href="/configurar" />;
  const { perfil, plano } = dados;
  const evitados = perfil.exerciciosEvitados ?? [];

  const medidas: [string, string][] = [
    [String(perfil.idade), 'anos'],
    [String(perfil.alturaCm), 'cm'],
    [String(perfil.pesoKg).replace('.', ','), 'kg'],
  ];
  const saude = !perfil.saude
    ? 'Falta responder'
    : PERGUNTAS_SAUDE.filter((p) => perfil.saude!.condicoes.includes(p.id)).map((p) => p.resumo).join(', ') || 'Sem condições';
  const faltando = APARELHOS.filter((a) => perfil.aparelhosFaltando?.includes(a.valor)).map((a) => a.rotulo);
  const linhas: [string, string][] = [
    ['Objetivo', rotulo(OBJETIVOS, perfil.objetivo)],
    ['Nível', rotulo(NIVEIS, perfil.nivel)],
    ['Rotina', `${perfil.diasPorSemana} dias, ${perfil.minutosPorTreino} min`],
    ['Equipamento', rotulo(EQUIPAMENTOS, perfil.equipamento)],
    ['Dor ou lesão', perfil.restricoes.map((r) => rotulo(RESTRICOES, r)).join(', ') || 'Nenhuma'],
    ['Saúde', saude],
    ...(perfil.prioridades?.length
      ? [['Foco', perfil.prioridades.map((g) => NOME_GRUPO[g]).join(', ')] as [string, string]] : []),
    ...(perfil.complementos?.length
      ? [['Inclui também', perfil.complementos.map((g) => NOME_GRUPO[g]).join(', ')] as [string, string]] : []),
    ...(faltando.length ? [['Falta na academia', faltando.join(', ')] as [string, string]] : []),
  ];

  const { lembrete, ultimaCopiaEm, montagem = MONTAGEM_PADRAO } = ajustes;
  const atalhos: { titulo: string; nota: string; abrir: () => void }[] = [
    // O navegador não avisa em um horário marcado.
    ...(Platform.OS === 'web' ? [] : [{
      titulo: 'Lembrete de treino',
      nota: lembrete?.ativo && lembrete.dias.length > 0
        ? `${DIAS_DA_SEMANA.filter((d) => lembrete.dias.includes(d.valor)).map((d) => d.rotulo).join(', ')}, às ${horario(lembrete)}`
        : 'Desligado',
      abrir: () => abrirTela('/lembretes'),
    }]),
    ...(perfil.equipamento === 'academia_completa' ? [{
      titulo: 'Barra e anilhas',
      nota: `Barra de ${numero(montagem.barraKg)} kg, ${montagem.anilhas.length === ANILHAS_KG.length
        ? 'todas as anilhas' : `anilhas de ${montagem.anilhas.map(numero).join(', ')}`}`,
      abrir: () => abrirTela('/barra'),
    }] : []),
    {
      titulo: 'Cópia de segurança',
      nota: ultimaCopiaEm ? `Última feita ${haQuantoTempo(ultimaCopiaEm)}` : 'Nenhuma ainda',
      abrir: () => abrirTela('/copia'),
    },
  ];

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.conteudo, { paddingTop: insets.top + espaco.m }]}>
        <Texto tipo="destaque">{perfil.nome || 'Seu perfil'}</Texto>

        <View style={styles.medidas}>
          {medidas.map(([valor, unidade]) => (
            <View key={unidade}>
              <Texto tipo="destaque" cor="#FFFFFF">{valor}</Texto>
              <Texto tipo="nota" cor="#FFFFFF">{unidade}</Texto>
            </View>
          ))}
        </View>

        <View style={styles.painel}>
          {linhas.map(([nome, valor], i) => (
            <View key={nome} style={[styles.linha, i > 0 && styles.divisor]}>
              <Texto cor={cores.tintaSuave}>{nome}</Texto>
              <Texto tipo="forte" style={styles.valor}>{valor}</Texto>
            </View>
          ))}
        </View>

        <Botao titulo="Editar e gerar outro plano" icone="editar" onPress={() => abrirTela('/configurar')} />

        <Botao titulo="Atualizar saúde" icone="alerta" secundario onPress={() => abrirTela('/saude')} />

        {atalhos.map((a) => (
          <Toque key={a.titulo} accessibilityLabel={`${a.titulo}. ${a.nota}`} onPress={a.abrir} style={styles.atalho}>
            <View style={{ flex: 1 }}>
              <Texto tipo="subtitulo">{a.titulo}</Texto>
              <Texto tipo="nota" cor={cores.tintaSuave}>{a.nota}</Texto>
            </View>
            <Icone nome="avancar" cor={cores.tintaSuave} tamanho={20} />
          </Toque>
        ))}

        <VersaoWeb completo />

        <View style={styles.bloco}>
          <Opcoes titulo="Aparência" opcoes={TEMAS} selecionados={[ajustes.tema]} aoTocar={(tema) => mudarAjustes({ tema })} />
        </View>

        <View style={[styles.painel, styles.linha]}>
          <View style={{ flex: 1 }}>
            <Texto tipo="forte">Som no fim do descanso</Texto>
            <Texto tipo="nota" cor={cores.tintaSuave}>{Platform.OS === 'web' ? 'Toca junto com a sua música.' : 'A vibração continua ligada.'}</Texto>
          </View>
          <Switch
            accessibilityLabel="Som no fim do descanso"
            value={ajustes.somDescanso}
            onValueChange={(somDescanso) => mudarAjustes({ somDescanso })}
            trackColor={{ true: cores.marca, false: cores.borda }}
            thumbColor="#FFFFFF"
          />
        </View>

        {evitados.length > 0 && (
          <View style={styles.bloco}>
            <Texto tipo="subtitulo">Exercícios que você não quer</Texto>
            <Texto>{evitados.map((e) => EXERCICIOS_POR_ID[e]?.nome ?? e).join(', ')}</Texto>
            <Texto tipo="nota" cor={cores.tintaSuave}>
              Eles não entram em planos novos. Ao liberar, voltam a ser opção, e o plano atual não muda.
            </Texto>
            <Botao
              titulo="Liberar todos" secundario
              onPress={() => {
                salvarDados({ plano, perfil: { ...perfil, exerciciosEvitados: [] } });
                recarregarDados();
              }}
            />
          </View>
        )}

        <View style={styles.avisos}>
          <Texto tipo="subtitulo">Sobre o seu plano</Texto>
          {plano.observacoes.map((o) => <Texto key={o}>{o}</Texto>)}
        </View>
        <Texto tipo="nota" cor={cores.tintaSuave}>
          Seus dados ficam só {AQUI}. TreinoCerto {Constants.expoConfig?.version}.
        </Texto>
      </ScrollView>
      <Faixa lado="topo" />
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  conteudo: { padding: espaco.m, paddingBottom: espaco.gg, gap: 12 },
  medidas: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: cores.painel, borderRadius: raio.g, padding: 20, gap: 12 },
  painel: { backgroundColor: cores.cartao, borderRadius: raio.g, paddingHorizontal: 20, paddingVertical: espaco.p },
  bloco: { backgroundColor: cores.cartao, borderRadius: raio.g, padding: 20, gap: 12 },
  atalho: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingHorizontal: 20, paddingVertical: 12,
    backgroundColor: cores.cartao, borderRadius: raio.g,
  },
  linha: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: espaco.m, paddingVertical: 12,
  },
  divisor: { borderTopWidth: 1, borderTopColor: cores.borda },
  valor: { flexShrink: 1, textAlign: 'right' },
  avisos: { backgroundColor: cores.aviso, borderRadius: raio.m, padding: espaco.m, gap: espaco.p },
}));
