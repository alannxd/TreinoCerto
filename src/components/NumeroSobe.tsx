import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { numero } from '../ui/formatos';
import { Texto } from './Texto';

const DURACAO_MS = 900;

/** Número que conta até o valor final. */
export function NumeroSobe({ valor, cor, animar }: { valor: number; cor: string; animar: boolean }) {
  const parado = useReducedMotion() || !animar;
  const [visto, setVisto] = useState(0);
  /** Se o valor mudar depois, a conta segue de onde parou. */
  const de = useRef(0);
  useEffect(() => {
    if (parado) return;
    const origem = de.current;
    de.current = valor;
    let id = 0;
    let inicio = 0;
    const quadro = (agora: number) => {
      inicio ||= agora;
      const x = Math.min(1, (agora - inicio) / DURACAO_MS);
      setVisto(x === 1 ? valor : Math.round(origem + (valor - origem) * (1 - (1 - x) ** 3)));
      if (x < 1) id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [parado, valor]);
  return <Texto tipo="destaque" cor={cor} accessibilityLabel={numero(valor)}>{numero(parado ? valor : visto)}</Texto>;
}
