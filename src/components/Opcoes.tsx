import { StyleSheet, View } from 'react-native';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { espaco, raio } from '../ui/tema';
import { Texto } from './Texto';
import { Toque } from './Toque';

export interface Opcao<T extends string | number> {
  valor: T;
  rotulo: string;
  ajuda?: string;
}

interface Props<T extends string | number> {
  titulo: string;
  opcoes: Opcao<T>[];
  selecionados: T[];
  aoTocar: (valor: T) => void;
  multipla?: boolean;
  /** Uma opção por linha, com texto de ajuda. */
  lista?: boolean;
}

/** Grupo de botões para escolha única ou múltipla. */
export function Opcoes<T extends string | number>({
  titulo, opcoes, selecionados, aoTocar, multipla = false, lista = false,
}: Props<T>) {
  const { cores } = useTema();
  const styles = useEstilos();
  return (
    <View style={styles.bloco}>
      <Texto tipo="subtitulo">{titulo}</Texto>
      <View style={lista ? styles.coluna : styles.linha}>
        {opcoes.map(({ valor, rotulo, ajuda }) => {
          const ativo = selecionados.includes(valor);
          return (
            <Toque
              key={valor}
              accessibilityRole={multipla ? 'checkbox' : 'radio'}
              accessibilityState={{ checked: ativo }}
              accessibilityLabel={`${titulo}: ${rotulo}${ajuda ? `. ${ajuda}` : ''}`}
              onPress={() => aoTocar(valor)}
              style={[styles.opcao, lista && styles.opcaoLista, ativo && styles.opcaoAtiva]}
            >
              <Texto tipo="forte" cor={ativo ? cores.fundo : cores.tinta}>{rotulo}</Texto>
              {ajuda && <Texto tipo="nota" cor={ativo ? cores.fundo : cores.tintaSuave}>{ajuda}</Texto>}
            </Toque>
          );
        })}
      </View>
    </View>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  bloco: { gap: 12 },
  linha: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.p },
  coluna: { gap: espaco.p },
  opcao: {
    minHeight: 48, minWidth: 54, paddingHorizontal: espaco.m, paddingVertical: espaco.p,
    justifyContent: 'center', alignItems: 'center', borderRadius: raio.p,
    borderWidth: 1.5, borderColor: cores.borda, backgroundColor: cores.cartao,
  },
  opcaoLista: { alignItems: 'flex-start', minHeight: 60 },
  opcaoAtiva: { backgroundColor: cores.tinta, borderColor: cores.tinta },
}));
