// Versão web: guarda o app no navegador para funcionar sem internet, e oferece a instalação.
import { useSyncExternalStore } from 'react';

const MIDIA = 'treinocerto-midia';
const AO_MESMO_TEMPO = 6;

interface EventoInstalar extends Event {
  prompt: () => Promise<unknown>;
}

export interface Offline {
  /** `ausente`: endereço de teste ou navegador sem suporte. `parado`: faltou internet ou espaço. */
  situacao: 'ausente' | 'baixando' | 'pronto' | 'parado';
  /** De 0 a 1. */
  progresso: number;
  /** Presente quando o navegador deixa o app oferecer a instalação. */
  instalar?: () => void;
  instalado: boolean;
}

const janela = typeof window === 'undefined' ? undefined : window;
const comoApp = () =>
  !!janela?.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

let estado: Offline = { situacao: 'ausente', progresso: 0, instalado: !!janela && comoApp() };
const ouvintes = new Set<() => void>();
function mudar(mudanca: Partial<Offline>): void {
  estado = { ...estado, ...mudanca };
  ouvintes.forEach((avisar) => avisar());
}
const ouvir = (avisar: () => void) => {
  ouvintes.add(avisar);
  return () => ouvintes.delete(avisar);
};
export const useOffline = () => useSyncExternalStore(ouvir, () => estado, () => estado);

// O navegador avisa uma vez só, cedo. Por isso a escuta começa junto com o app.
janela?.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  mudar({
    instalar: () => {
      mudar({ instalar: undefined });
      (e as EventoInstalar).prompt().catch(() => {});
    },
  });
});
janela?.addEventListener('appinstalled', () => mudar({ instalado: true, instalar: undefined }));

let baixando = false;

/** Baixa o que falta. Pode parar no meio: na próxima abertura, continua de onde parou. */
export async function guardarTudo(): Promise<void> {
  const base = document.querySelector<HTMLLinkElement>('link[rel=manifest]')?.href;
  if (!base || !('caches' in window) || baixando) return;
  baixando = true;
  try {
    mudar({ situacao: 'baixando' });
    let lista: { versao: string; essenciais: string[]; midias: string[] };
    try {
      lista = await (await fetch(new URL('offline.json', base), { cache: 'no-cache' })).json();
    } catch {
      // Sem internet não dá para conferir a lista. O que já foi guardado continua valendo.
      mudar({ situacao: 'parado' });
      return;
    }
    // Outro site do mesmo domínio pode apagar o que foi guardado. Por isso tudo é conferido a cada abertura.
    const falta: { cache: Cache; url: string }[] = [];
    for (const [nome, arquivos] of [[`treinocerto-app-${lista.versao}`, lista.essenciais], [MIDIA, lista.midias]] as const) {
      const cache = await caches.open(nome);
      const tem = new Set((await cache.keys()).map((p) => p.url));
      for (const arquivo of arquivos) {
        const { href: url } = new URL(arquivo, base);
        if (!tem.has(url)) falta.push({ cache, url });
      }
    }
    const total = lista.essenciais.length + lista.midias.length;
    let feitos = total - falta.length;
    mudar({ progresso: feitos / total });
    const baixar = async () => {
      for (let item = falta.shift(); item; item = falta.shift()) {
        await item.cache.add(item.url);
        feitos += 1;
        // Avisar a cada arquivo redesenharia a tela centenas de vezes.
        if (feitos % 10 === 0) mudar({ progresso: feitos / total });
      }
    };
    await Promise.all(Array.from({ length: AO_MESMO_TEMPO }, baixar));
    mudar({ situacao: 'pronto', progresso: 1 });
  } catch {
    mudar({ situacao: 'parado' });
  } finally {
    baixando = false;
  }
}

export function iniciarOffline(): void {
  const base = document.querySelector<HTMLLinkElement>('link[rel=manifest]')?.href;
  // No servidor de desenvolvimento não há manifesto, e nada é guardado.
  if (!base || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register(new URL('sw.js', base)).catch(() => {});
  // Pede ao navegador para não apagar os treinos quando faltar espaço.
  navigator.storage?.persist?.().catch(() => {});
  // Quem economiza dados no celular escolhe quando baixar os vídeos.
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) mudar({ situacao: 'parado' });
  // Espera a abertura terminar, para o download não disputar com ela.
  else setTimeout(guardarTudo, 2500);
}
