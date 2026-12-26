import { StyleSheet, type PressableProps } from 'react-native';
import { criarEstilos, useTema } from '../ui/TemaContexto';
import { AMEIXA, espaco, raio } from '../ui/tema';
import { Icone, type NomeIcone } from './Icone';
import { Texto } from './Texto';
import { Toque } from './Toque';

interface Props extends Omit<PressableProps, 'style' | 'children'> {
  titulo: string;
  secundario?: boolean;
  icone?: NomeIcone;
  cor?: string;
  corTexto?: string;
  flex?: number;
}

export function Botao({ titulo, secundario, icone, cor, corTexto = AMEIXA, flex, ...resto }: Props) {
  const { cores } = useTema();
  const styles = useEstilos();
  const texto = secundario ? cores.tinta : corTexto;
  return (
    <Toque
      {...resto}
      style={[
        styles.base,
        { flex },
        secundario ? styles.secundario : { backgroundColor: cor ?? cores.marca },
        resto.disabled && { opacity: 0.45 },
      ]}
    >
      <Texto tipo="subtitulo" cor={texto} style={styles.texto}>{titulo}</Texto>
      {icone && <Icone nome={icone} cor={texto} tamanho={20} />}
    </Toque>
  );
}

const useEstilos = criarEstilos((cores) => StyleSheet.create({
  base: {
    minHeight: 58, borderRadius: raio.m, paddingHorizontal: espaco.m, paddingVertical: espaco.p,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: espaco.p,
  },
  secundario: { backgroundColor: cores.cartao, borderWidth: 1.5, borderColor: cores.borda },
  texto: { flexShrink: 1, textAlign: 'center' },
}));
