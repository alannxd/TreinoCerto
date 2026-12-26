// Armazenamento chave-valor em SQLite, no próprio aparelho.
import Storage from 'expo-sqlite/kv-store';

export const kv = {
  ler: (chave: string): string | null => Storage.getItemSync(chave),
  gravar: (chave: string, valor: string): void => Storage.setItemSync(chave, valor),
  apagar: (chave: string): void => void Storage.removeItemSync(chave),
  chaves: (): string[] => Storage.getAllKeysSync(),
};
