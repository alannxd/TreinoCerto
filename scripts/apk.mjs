// Gera o APK assinado neste computador, sem conta e sem nuvem.
//   npm run apk            celulares (arm)
//   npm run apk -- --x86   inclui o emulador
//   npm run apk -- --teste versão de teste: instala ao lado do app oficial e não precisa da chave
//
// Precisa do Android SDK (ANDROID_HOME) e do JDK (JAVA_HOME).
// A chave fica fora do projeto, na pasta TREINOCERTO_CHAVE, e nunca pode ir para o repositório.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const windows = process.platform === 'win32';
const raiz = resolve(import.meta.dirname, '..');
const sdk = process.env.ANDROID_HOME ?? (windows ? 'C:\\Android\\Sdk' : join(homedir(), 'Android', 'Sdk'));
const chave = process.env.TREINOCERTO_CHAVE ?? join(homedir(), 'Chaves', 'TreinoCerto');
const jks = join(chave, 'treinocerto.jks');
const senha = join(chave, 'senha.txt');
const { version } = JSON.parse(readFileSync(join(raiz, 'app.json'), 'utf8')).expo;
const teste = process.argv.includes('--teste');
const arquiteturas = ['arm64-v8a', 'armeabi-v7a', ...(process.argv.includes('--x86') ? ['x86_64'] : [])];

for (const caminho of teste ? [sdk] : [sdk, jks, senha]) {
  if (!existsSync(caminho)) {
    console.error(`Não encontrei ${caminho}. Veja docs/APK.md.`);
    process.exit(1);
  }
}

const env = { ...process.env, ANDROID_HOME: sdk, NODE_ENV: 'production', CI: '1', TREINOCERTO_TESTE: teste ? '1' : '' };
const rodar = (comando, args, pasta = raiz) =>
  execFileSync(comando, args, { cwd: pasta, env, stdio: 'inherit', shell: windows && comando.endsWith('.bat') });

const android = join(raiz, 'android');
// O prebuild troca atalhos do package.json. Aqui a pasta android é descartável, então o arquivo volta ao que era.
const pacote = readFileSync(join(raiz, 'package.json'));
rodar(process.execPath, [join(raiz, 'node_modules/expo/bin/cli'), 'prebuild', '--platform', 'android', '--no-install', '--clean']);
writeFileSync(join(raiz, 'package.json'), pacote);
writeFileSync(join(android, 'local.properties'), `sdk.dir=${sdk.replaceAll('\\', '/')}\n`);
rodar(join(android, windows ? 'gradlew.bat' : 'gradlew'), [
  'assembleRelease', `-PreactNativeArchitectures=${arquiteturas.join(',')}`, '--console=plain',
  // O CMake padrão não aceita os caminhos longos do Windows.
  ...(windows ? ['-Pandroid.cmakeVersion=3.31.6'] : []),
], android);

const saida = join(raiz, 'saida');
mkdirSync(saida, { recursive: true });
const sufixo = (teste ? '-teste' : '') + (process.argv.includes('--x86') ? '-emulador' : '');
const apk = join(saida, `TreinoCerto-${version}${sufixo}.apk`);
rmSync(apk, { force: true });
copyFileSync(join(android, 'app/build/outputs/apk/release/app-release.apk'), apk);

// O modelo do Expo assina com uma chave de teste. Esta assinatura troca pela chave do app.
if (!teste) {
  const ferramentas = join(sdk, 'build-tools', '37.0.0');
  rodar(join(process.env.JAVA_HOME, 'bin', windows ? 'java.exe' : 'java'), [
    '-jar', join(ferramentas, 'lib', 'apksigner.jar'), 'sign', '--ks', jks, '--ks-pass', `file:${senha}`, apk,
  ]);
  rmSync(`${apk}.idsig`, { force: true });
}
console.log(`\nPronto: ${apk} (${(statSync(apk).size / 1048576).toFixed(1)} MB)`);
