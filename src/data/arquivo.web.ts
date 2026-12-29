// Arquivos da cópia de segurança no navegador: baixar e escolher.
export const PODE_ESCOLHER_PASTA = false;

/** Devolve false se a pessoa desistiu. */
export async function enviarArquivo(nome: string, texto: string, tipo = 'application/json'): Promise<boolean> {
  const arquivo = new File([texto], nome, { type: tipo });
  // O app instalado no iPhone não baixa arquivos direito. Lá, a lista de compartilhar tem Salvar em Arquivos.
  if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo] });
      return true;
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return false;
      // Se não der para compartilhar, tenta baixar.
    }
  }
  const url = URL.createObjectURL(arquivo);
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return true;
}

export async function salvarEmPasta(): Promise<boolean> {
  return false;
}

export function escolherArquivo(): Promise<string | null> {
  return new Promise((resolver, recusar) => {
    const campo = document.createElement('input');
    campo.type = 'file';
    campo.accept = '.json,application/json';
    campo.addEventListener('change', () => {
      const arquivo = campo.files?.[0];
      if (arquivo) arquivo.text().then(resolver, recusar);
      else resolver(null);
    });
    campo.addEventListener('cancel', () => resolver(null));
    campo.click();
  });
}
