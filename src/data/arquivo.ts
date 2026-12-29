// Arquivos da cópia de segurança. A pessoa escolhe onde guardar, e o app não pede acesso aos arquivos dela.
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const TIPO = 'application/json';
const MAXIMO_BYTES = 50 * 1024 * 1024;

export const PODE_ESCOLHER_PASTA = true;

/** Abre a lista de apps do celular, como Drive ou Arquivos. O sistema não informa se o envio terminou, e a resposta é sempre true. */
export async function enviarArquivo(nome: string, texto: string, tipo = TIPO): Promise<boolean> {
  const pasta = new Directory(Paths.cache, 'copia');
  // Cópias antigas têm dados de saúde: não ficam esquecidas no cache.
  if (pasta.exists) pasta.delete();
  pasta.create();
  const arquivo = new File(pasta, nome);
  await arquivo.write(texto);
  await Sharing.shareAsync(arquivo.uri, { mimeType: tipo, dialogTitle: 'Guardar arquivo do TreinoCerto' });
  return true;
}

/** Devolve false se a pessoa desistiu. */
export async function salvarEmPasta(nome: string, texto: string): Promise<boolean> {
  let pasta: Directory;
  try {
    pasta = await Directory.pickDirectoryAsync();
  } catch (e) {
    if (/cancel/i.test(String(e))) return false;
    throw e;
  }
  const arquivo = pasta.createFile(nome, TIPO);
  await arquivo.write(texto);
  // Confere o que ficou gravado antes de dizer que deu certo.
  if (await arquivo.text() !== texto) throw new Error('A cópia não foi gravada por inteiro. Tente outra pasta.');
  return true;
}

/** Devolve null se a pessoa desistiu. */
export async function escolherArquivo(): Promise<string | null> {
  const escolha = await File.pickFileAsync();
  if (escolha.canceled) return null;
  if (escolha.result.size > MAXIMO_BYTES) throw new Error('Este arquivo não é uma cópia do TreinoCerto.');
  return escolha.result.text();
}
