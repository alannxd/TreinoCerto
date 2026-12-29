import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icone } from '../../components/Icone';
import { LinhaExercicio } from '../../components/LinhaExercicio';
import { Texto } from '../../components/Texto';
import { Toque } from '../../components/Toque';
import { EXERCICIOS } from '../../data/exercises';
import { NOME_GRUPO } from '../../domain/science';
import type { GrupoMuscular } from '../../domain/types';
import { criarEstilos, useTema } from '../../ui/TemaContexto';
import { espaco, fontes, raio } from '../../ui/tema';

const GRUPOS = Object.keys(NOME_GRUPO) as GrupoMuscular[];

/** Remove acentos e maiúsculas, para "triceps" achar "Tríceps". */
const normalizar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function TelaExercicios() {
  const { cores } = useTema();
  const styles = useEstilos();
  const insets = useSafeAreaInsets();
  const [busca, setBusca] = useState('');
  const [focada, setFocada] = useState(false);
  const [grupo, setGrupo] = useState<GrupoMuscular | null>(null);

  const lista = useMemo(() => {
    // Cada palavra pode estar em qualquer lugar: "supino halter" acha "Supino reto com halteres".
    const palavras = normalizar(busca).split(/\s+/).filter(Boolean);
    return EXERCICIOS.filter((e) => {
      if (grupo && e.grupoPrimario !== grupo) return false;
      const texto = normalizar(`${e.nome} ${NOME_GRUPO[e.grupoPrimario]} ${e.regiao ?? ''}`);
      return palavras.every((p) => texto.includes(p));
    });
  }, [busca, grupo]);

  const filtro = (valor: GrupoMuscular | null, nome: string) => {
    const ativo = grupo === valor;
    return (
      <Toque
        key={nome}
        accessibilityState={{ selected: ativo }}
        onPress={() => setGrupo(valor)}
        style={[styles.filtro, ativo && styles.filtroAtivo]}
      >
        <Texto tipo="forte" cor={ativo ? cores.fundo : cores.tinta}>{nome}</Texto>
      </Toque>
    );
  };

  return (
    <View style={{ flex: 1, paddingTop: insets.top + espaco.m }}>
      <View style={styles.topo}>
        <Texto tipo="destaque">Exercícios</Texto>
        <View style={[styles.busca, focada && { borderColor: cores.tinta }]}>
          <Icone nome="buscar" cor={cores.tintaSuave} tamanho={22} />
          <TextInput
            accessibilityLabel="Buscar exercício ou músculo"
            placeholder="Buscar exercício ou músculo"
            placeholderTextColor={cores.tintaSuave}
            value={busca}
            onChangeText={setBusca}
            onFocus={() => setFocada(true)}
            onBlur={() => setFocada(false)}
            autoCorrect={false}
            style={styles.entrada}
          />
        </View>
      </View>
      <View>
        <ScrollView
          horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtros} keyboardShouldPersistTaps="handled"
        >
          {filtro(null, 'Todos')}
          {GRUPOS.map((g) => filtro(g, NOME_GRUPO[g]))}
        </ScrollView>
      </View>
      <FlatList
        data={lista}
        keyExtractor={(e) => e.id}
        contentContainerStyle={styles.lista}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={8}
        renderItem={({ item }) => <LinhaExercicio exercicio={item} detalhe={item.regiao ?? NOME_GRUPO[item.grupoPrimario]} />}
        ListEmptyComponent={
          <Texto cor={cores.tintaSuave}>Nenhum exercício encontrado. Tente outro nome ou toque em Todos.</Texto>
        }
      />
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  topo: { paddingHorizontal: espaco.m, gap: 12 },
  busca: {
    flexDirection: 'row', alignItems: 'center', gap: espaco.p, paddingHorizontal: espaco.m,
    backgroundColor: cores.cartao, borderRadius: raio.m, borderWidth: 1.5, borderColor: cores.borda,
  },
  entrada: {
    // Na web, quem mostra o foco é a borda do campo inteiro.
    outlineStyle: 'solid', outlineWidth: 0,
    flex: 1, minHeight: 50, fontFamily: fontes.corpo, fontSize: 16, color: cores.tinta,
  },
  filtros: { paddingHorizontal: espaco.m, paddingVertical: 12, gap: espaco.p },
  filtro: {
    minHeight: 44, justifyContent: 'center', paddingHorizontal: espaco.m,
    borderRadius: raio.p, backgroundColor: cores.cartao,
  },
  filtroAtivo: { backgroundColor: cores.tinta },
  lista: { paddingHorizontal: espaco.m, paddingBottom: espaco.g, gap: 10 },
}));
