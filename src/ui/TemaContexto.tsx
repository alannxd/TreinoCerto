import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Appearance, Platform, useColorScheme } from 'react-native';
import { carregarAjustes, salvarAjustes, type Ajustes } from '../data/storage';
import { coresClaro, coresEscuro, type Cores } from './tema';

interface Contexto {
  cores: Cores;
  escuro: boolean;
  ajustes: Ajustes;
  mudarAjustes: (mudanca: Partial<Ajustes>) => void;
}

const TemaContexto = createContext<Contexto | null>(null);

export function TemaProvider({ children }: { children: ReactNode }) {
  const doSistema = useColorScheme();
  const [ajustes, setAjustes] = useState(carregarAjustes);
  const escuro = ajustes.tema === 'sistema' ? doSistema === 'dark' : ajustes.tema === 'escuro';

  // Avisa o sistema, para a barra de botões, o teclado e os menus seguirem a escolha.
  useEffect(() => {
    if (Platform.OS === 'web') return;
    Appearance.setColorScheme(ajustes.tema === 'sistema' ? 'unspecified' : ajustes.tema === 'escuro' ? 'dark' : 'light');
  }, [ajustes.tema]);

  const valor = useMemo<Contexto>(() => ({
    cores: escuro ? coresEscuro : coresClaro,
    escuro,
    ajustes,
    mudarAjustes: (mudanca) => {
      const novos = { ...ajustes, ...mudanca };
      salvarAjustes(novos);
      setAjustes(novos);
    },
  }), [escuro, ajustes]);

  return <TemaContexto.Provider value={valor}>{children}</TemaContexto.Provider>;
}

export function useTema(): Contexto {
  const contexto = useContext(TemaContexto);
  if (!contexto) throw new Error('useTema precisa estar dentro de TemaProvider.');
  return contexto;
}

/** Cria um hook de estilos que muda com o tema. Cada tema monta seus estilos uma vez só. */
export function criarEstilos<T>(criar: (cores: Cores) => T): () => T {
  const prontos = new Map<Cores, T>();
  return function useEstilos() {
    const { cores } = useTema();
    let estilos = prontos.get(cores);
    if (!estilos) {
      estilos = criar(cores);
      prontos.set(cores, estilos);
    }
    return estilos;
  };
}
