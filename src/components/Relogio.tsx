import { useEffect, useState } from 'react';
import { relogio } from '../ui/formatos';
import { Texto, type TipoTexto } from './Texto';
import type { StyleProp, TextStyle } from 'react-native';

interface Props {
  /** Conta para cima a partir daqui. */
  desdeMs?: number;
  /** Conta para baixo até aqui. */
  ateMs?: number;
  tipo?: TipoTexto;
  cor?: string;
  style?: StyleProp<TextStyle>;
  maxFontSizeMultiplier?: number;
}

/** Relógio que atualiza só o próprio texto, uma vez por segundo, sem redesenhar a tela. */
export function Relogio({ desdeMs, ateMs, ...texto }: Props) {
  const ler = () => (ateMs !== undefined
    ? Math.max(0, Math.ceil((ateMs - Date.now()) / 1000))
    : Math.floor((Date.now() - (desdeMs ?? 0)) / 1000));
  const [, setVisto] = useState(ler);
  useEffect(() => {
    const id = setInterval(() => setVisto(ler()), 200);
    return () => clearInterval(id);
  });
  return <Texto {...texto}>{relogio(ler())}</Texto>;
}
