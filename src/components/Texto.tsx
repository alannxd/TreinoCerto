import { StyleSheet, Text, type TextProps } from 'react-native';
import { useTema } from '../ui/TemaContexto';
import { fontes } from '../ui/tema';

export type TipoTexto = 'destaque' | 'titulo' | 'subtitulo' | 'corpo' | 'forte' | 'nota';

interface Props extends TextProps {
  tipo?: TipoTexto;
  cor?: string;
}

/** Único componente de texto do app: garante fonte, tamanho e cor da identidade. */
export function Texto({ tipo = 'corpo', cor, style, ...resto }: Props) {
  const { cores } = useTema();
  const titulo = tipo === 'destaque' || tipo === 'titulo' || tipo === 'subtitulo';
  return (
    <Text
      // Títulos já são grandes: crescem menos, para as palavras não quebrarem no meio. O texto comum cresce tudo.
      maxFontSizeMultiplier={titulo ? 1.4 : undefined}
      accessibilityRole={tipo === 'destaque' || tipo === 'titulo' ? 'header' : undefined}
      {...resto}
      style={[styles[tipo], { color: cor ?? cores.tinta }, style]}
    />
  );
}

const styles = StyleSheet.create({
  destaque: { fontFamily: fontes.gigante, fontSize: 44, lineHeight: 51 },
  titulo: { fontFamily: fontes.titulo, fontSize: 31, lineHeight: 35 },
  subtitulo: { fontFamily: fontes.tituloMedio, fontSize: 23, lineHeight: 28 },
  corpo: { fontFamily: fontes.corpo, fontSize: 16, lineHeight: 23 },
  forte: { fontFamily: fontes.corpoForte, fontSize: 16, lineHeight: 22 },
  nota: { fontFamily: fontes.corpoMedio, fontSize: 14, lineHeight: 19 },
});
