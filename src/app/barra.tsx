import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarraCarregada } from '../components/BarraCarregada';
import { Faixa } from '../components/Faixa';
import { Opcoes } from '../components/Opcoes';
import { Texto } from '../components/Texto';
import { alternarAnilha, ANILHAS_KG, BARRAS_KG, MONTAGEM_PADRAO } from '../domain/carga';
import { numero } from '../ui/formatos';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { espaco, raio } from '../ui/tema';

const emKg = (kg: number) => ({ valor: kg, rotulo: `${numero(kg)} kg` });

/** A barra e as anilhas da academia da pessoa. O treino ao vivo usa isto para montar a barra e sugerir cargas. */
export default function TelaBarra() {
  const { cores, ajustes, mudarAjustes } = useTema();
  const styles = useEstilos();
  const insets = useSafeAreaInsets();
  const montagem = ajustes.montagem ?? MONTAGEM_PADRAO;
  const menor = Math.min(...montagem.anilhas);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.conteudo, { paddingBottom: insets.bottom + espaco.g }]}>
        <Texto tipo="destaque">Barra e anilhas</Texto>
        <Texto cor={cores.tintaSuave}>
          Marque o que existe na sua academia. O desenho da barra e as sugestões de carga usam só o que você tem.
        </Texto>
        <View style={styles.cartao}>
          <Opcoes
            titulo="Peso da barra" opcoes={BARRAS_KG.map(emKg)} selecionados={[montagem.barraKg]}
            aoTocar={(barraKg) => mudarAjustes({ montagem: { ...montagem, barraKg } })}
          />
          <Texto tipo="nota" cor={cores.tintaSuave}>
            Na dúvida, pergunte na recepção. A barra olímpica grande costuma pesar 20 kg.
          </Texto>
        </View>
        <View style={styles.cartao}>
          <Opcoes
            titulo="Anilhas" opcoes={ANILHAS_KG.map(emKg)} selecionados={montagem.anilhas} multipla
            aoTocar={(kg) => mudarAjustes({ montagem: alternarAnilha(montagem, kg) })}
          />
          <Texto tipo="nota" cor={cores.tintaSuave}>
            Com a de {numero(menor)} kg de cada lado, a carga muda de {numero(menor * 2)} em {numero(menor * 2)} kg.
            {menor > 1.25 ? ' Quando isso for muito para a sua carga, o app não sugere subir: some repetições antes.' : ''}
          </Texto>
        </View>
        <View style={styles.cartao}>
          <Texto tipo="subtitulo">Exemplo com 60 kg</Texto>
          <BarraCarregada kg={60} />
        </View>
      </ScrollView>
      <Faixa lado="base" />
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  conteudo: { padding: espaco.m, gap: 12 },
  cartao: { backgroundColor: cores.cartao, borderRadius: raio.g, padding: 20, gap: 12 },
}));
