import { memo, type ReactNode } from 'react';

/** Enquanto está parado, mantém na tela o último conteúdo que mostrou. */
export const Congelado = memo(
  function Congelado({ children }: { parado: boolean; children: ReactNode }) {
    return children;
  },
  (_antes, agora) => agora.parado,
);
