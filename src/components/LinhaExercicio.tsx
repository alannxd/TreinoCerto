import { StyleSheet, View } from 'react-native';
import type { Exercicio } from '../domain/types';
import { abrirTela } from '../ui/navegar';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { espaco, raio } from '../ui/tema';
import { Miniatura } from './Demonstracao';
import { Icone } from './Icone';
import { Texto } from './Texto';
import { Toque } from './Toque';

interface Props {
  exercicio: Exercicio;
  detalhe: string;
  detalheForte?: string;
  /** Se veio de um treino, a tela do exercício mostra séries e o próximo. */
  sessaoId?: string;
}

export function LinhaExercicio({ exercicio, detalhe, detalheForte, sessaoId }: Props) {
  const { cores } = useTema();
  const styles = useEstilos();
  return (
    <Toque
      accessibilityLabel={`${exercicio.nome}. ${detalheForte ?? ''} ${detalhe}. Ver demonstração`}
      onPress={() =>
        abrirTela({
          pathname: '/exercicio/[id]',
          params: sessaoId ? { id: exercicio.id, sessao: sessaoId } : { id: exercicio.id },
        })
      }
      style={styles.linha}
    >
      <Miniatura exercicio={exercicio} />
      <View style={styles.texto}>
        <Texto tipo="forte">{exercicio.nome}</Texto>
        {detalheForte && <Texto tipo="subtitulo">{detalheForte}</Texto>}
        <Texto tipo="nota" cor={cores.tintaSuave}>{detalhe}</Texto>
      </View>
      <Icone nome="avancar" cor={cores.tintaSuave} tamanho={20} />
    </Toque>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  linha: {
    flexDirection: 'row', alignItems: 'center', gap: espaco.m, padding: 12,
    backgroundColor: cores.cartao, borderRadius: raio.m,
  },
  texto: { flex: 1, gap: 2 },
}));
