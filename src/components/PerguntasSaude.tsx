import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { perguntasPara, type RespostasSaude } from '../domain/saude';
import type { CondicaoSaude, Sexo } from '../domain/types';
import { entrar } from '../ui/movimento';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { espaco, raio } from '../ui/tema';
import { Icone } from './Icone';
import { Texto } from './Texto';
import { Toque } from './Toque';

interface Props {
  sexo: Sexo;
  respostas: RespostasSaude;
  aoResponder: (id: CondicaoSaude, valor: boolean) => void;
  liberacao: boolean;
  aoLiberar: (valor: boolean) => void;
}

/** Triagem de saúde. Nenhuma resposta vem marcada, para a pessoa ler cada pergunta. */
export function PerguntasSaude({ sexo, respostas, aoResponder, liberacao, aoLiberar }: Props) {
  const { cores } = useTema();
  const styles = useEstilos();
  const perguntas = perguntasPara(sexo);
  return (
    <View style={{ gap: 12 }}>
      {perguntas.map((p) => (
        <View key={p.id} style={styles.cartao}>
          <Texto tipo="forte">{p.pergunta}</Texto>
          <View style={styles.opcoes}>
            {[false, true].map((valor) => {
              const ativo = respostas[p.id] === valor;
              return (
                <Toque
                  key={String(valor)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: ativo }}
                  accessibilityLabel={`${p.pergunta} ${valor ? 'Sim' : 'Não'}`}
                  onPress={() => aoResponder(p.id, valor)}
                  style={[styles.opcao, ativo && { backgroundColor: cores.tinta, borderColor: cores.tinta }]}
                >
                  <Texto tipo="forte" cor={ativo ? cores.fundo : cores.tinta}>{valor ? 'Sim' : 'Não'}</Texto>
                </Toque>
              );
            })}
          </View>
        </View>
      ))}
      {perguntas.some((p) => respostas[p.id]) && (
        <Animated.View entering={entrar()} style={styles.aviso}>
          <Texto tipo="subtitulo">Fale com um médico antes de treinar</Texto>
          <Texto>
            Você pode ver seu plano, mas o app só deixa começar um treino depois que um médico liberar a musculação.
          </Texto>
          <Texto>Dor no peito, falta de ar ou desmaio agora? Ligue 192 (SAMU).</Texto>
          <Toque
            accessibilityRole="checkbox"
            accessibilityState={{ checked: liberacao }}
            accessibilityLabel="Um médico já me liberou para fazer musculação"
            onPress={() => aoLiberar(!liberacao)}
            style={styles.liberar}
          >
            <View style={[styles.caixa, liberacao && { backgroundColor: cores.tinta }]}>
              {liberacao && <Icone nome="certo" cor={cores.fundo} tamanho={18} />}
            </View>
            <Texto tipo="forte" style={{ flex: 1 }}>Um médico já me liberou para fazer musculação</Texto>
          </Toque>
        </Animated.View>
      )}
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  cartao: { backgroundColor: cores.cartao, borderRadius: raio.m, padding: espaco.m, gap: 12 },
  opcoes: { flexDirection: 'row', gap: espaco.p },
  opcao: {
    flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center',
    borderRadius: raio.p, borderWidth: 1.5, borderColor: cores.borda,
  },
  aviso: { backgroundColor: cores.aviso, borderRadius: raio.m, padding: espaco.m, gap: espaco.p },
  liberar: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
  caixa: {
    width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: cores.tinta,
    alignItems: 'center', justifyContent: 'center',
  },
}));
