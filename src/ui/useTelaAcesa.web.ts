import { useEffect } from 'react';

/** Mantém a tela acesa. O navegador solta o pedido quando a página sai da frente, então ele é refeito na volta. */
export function useTelaAcesa(): void {
  useEffect(() => {
    let trava: WakeLockSentinel | undefined;
    let ativo = true;
    const pedir = async () => {
      if (!ativo || document.visibilityState !== 'visible' || (trava && !trava.released)) return;
      try {
        // Navegadores antigos não têm este recurso.
        const nova = await navigator.wakeLock?.request('screen');
        if (ativo) trava = nova;
        else await nova?.release();
      } catch {
        // Com pouca bateria, o navegador pode recusar. O treino continua.
      }
    };
    pedir();
    document.addEventListener('visibilitychange', pedir);
    return () => {
      ativo = false;
      document.removeEventListener('visibilitychange', pedir);
      trava?.release().catch(() => {});
    };
  }, []);
}
