import { StyleSheet, View } from 'react-native';
import { IDADE_MINIMA, situacaoSaude } from '../domain/saude';
import type { Perfil } from '../domain/types';
import { abrirTela } from '../ui/navegar';
import { criarEstilos } from '../ui/TemaContexto';
import { espaco, raio } from '../ui/tema';
import { Botao } from './Botao';
import { Texto } from './Texto';

const MENSAGENS = {
  responder: {
    titulo: 'Falta uma etapa: sua saúde',
    texto: 'Responda algumas perguntas rápidas antes de começar a treinar.',
    botao: 'Responder agora',
  },
  sem_liberacao: {
    titulo: 'Treino aguardando liberação médica',
    texto: 'Pelas suas respostas, fale com um médico antes de treinar. Quando ele liberar, confirme aqui.',
    botao: 'Já tenho liberação',
  },
  menor: {
    titulo: `O app é para maiores de ${IDADE_MINIMA} anos`,
    texto: 'Procure um profissional de educação física para treinar com acompanhamento.',
    botao: null,
  },
};

/** Explica por que o treino está bloqueado e leva para resolver. Não mostra nada quando está tudo certo. */
export function AvisoSaude({ perfil }: { perfil: Perfil }) {
  const styles = useEstilos();
  const situacao = situacaoSaude(perfil);
  if (situacao === 'ok') return null;
  const { titulo, texto, botao } = MENSAGENS[situacao];
  return (
    <View style={styles.aviso}>
      <Texto tipo="subtitulo">{titulo}</Texto>
      <Texto>{texto}</Texto>
      {botao && <Botao titulo={botao} onPress={() => abrirTela('/saude')} />}
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  aviso: { backgroundColor: cores.aviso, borderRadius: raio.m, padding: espaco.m, gap: espaco.p },
}));
