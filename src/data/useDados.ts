import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { carregarAndamento, carregarDados, carregarHistorico, carregarPesos } from './storage';

const igual = (a: unknown, b: unknown) =>
  a === b || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]));

/** Lê algo salvo e relê quando a tela volta a aparecer. Se nada mudou, a tela não é redesenhada. */
function useSalvo<T>(ler: () => T): [T, () => void] {
  const [valor, setValor] = useState(ler);
  const recarregar = useCallback(() => setValor((antes) => {
    const novo = ler();
    return igual(antes, novo) ? antes : novo;
  }), [ler]);
  useFocusEffect(recarregar);
  return [valor, recarregar];
}

export const useDados = () => useSalvo(carregarDados)[0];
/** Também devolve a função que relê, para quem muda o plano sem sair da tela. */
export const useDadosEditaveis = () => useSalvo(carregarDados);
export const usePesos = () => useSalvo(carregarPesos);
export const useHistorico = () => useSalvo(carregarHistorico);
export const useAndamento = () => useSalvo(carregarAndamento);
