// Versão web: os dados ficam no navegador.
export const kv = {
  ler: (chave: string): string | null => globalThis.localStorage?.getItem(chave) ?? null,
  gravar: (chave: string, valor: string): void => globalThis.localStorage?.setItem(chave, valor),
  apagar: (chave: string): void => globalThis.localStorage?.removeItem(chave),
  chaves: (): string[] => Object.keys(globalThis.localStorage ?? {}),
};
