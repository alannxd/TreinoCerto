import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Botao } from '../components/Botao';
import { PerguntasSaude } from '../components/PerguntasSaude';
import { Texto } from '../components/Texto';
import { carregarDados, salvarDados } from '../data/storage';
import { refazerPlano } from '../domain/prontos';
import { montarSaude, precisaCautela, respostasDe } from '../domain/saude';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { espaco } from '../ui/tema';
import { AQUI } from '../ui/textos';

export default function TelaSaude() {
  const { cores } = useTema();
  const styles = useEstilos();
  const insets = useSafeAreaInsets();
  const [dados] = useState(carregarDados);
  const [respostas, setRespostas] = useState(() => respostasDe(dados?.perfil.saude));
  const [liberacao, setLiberacao] = useState(dados?.perfil.saude?.liberacaoMedica ?? false);
  const [erro, setErro] = useState('');
  if (!dados) return <Redirect href="/configurar" />;
  const { perfil, plano } = dados;

  const salvar = () => {
    const saude = montarSaude(respostas, perfil.sexo, liberacao);
    if (!saude) {
      setErro('Responda todas as perguntas.');
      return;
    }
    const novo = { ...perfil, saude };
    try {
      // O plano só muda se a necessidade de cautela mudou. Senão, a fila de treinos continua igual.
      const mudou = precisaCautela(novo) !== precisaCautela(perfil);
      salvarDados({ perfil: novo, plano: mudou ? refazerPlano(plano, novo) : plano });
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.');
      return;
    }
    router.back();
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.conteudo}>
        <Texto tipo="destaque">Sua saúde</Texto>
        <Texto cor={cores.tintaSuave}>As respostas ficam só {AQUI}. Atualize se algo mudar.</Texto>
        <PerguntasSaude
          sexo={perfil.sexo} respostas={respostas}
          aoResponder={(id, valor) => {
            setErro('');
            setRespostas((r) => ({ ...r, [id]: valor }));
          }}
          liberacao={liberacao} aoLiberar={setLiberacao}
        />
      </ScrollView>
      <View style={[styles.rodape, { paddingBottom: insets.bottom + 12 }]}>
        {erro !== '' && <Texto tipo="forte" cor={cores.erro} accessibilityRole="alert">{erro}</Texto>}
        <Botao titulo="Salvar" icone="certo" onPress={salvar} />
      </View>
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  conteudo: { padding: espaco.m, gap: 12 },
  rodape: {
    paddingHorizontal: espaco.m, paddingTop: 12, gap: espaco.p, backgroundColor: cores.fundo,
    borderTopWidth: 1, borderTopColor: cores.borda,
  },
}));
