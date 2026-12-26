// Gera a versão web em dist/, pronta para o GitHub Pages: instalável e sem internet depois da primeira abertura.
//   npm run site                     endereço em subpasta (/TreinoCerto)
//   TREINOCERTO_BASE=/outra npm run site
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '..');
const dist = join(raiz, 'dist');
const base = process.env.TREINOCERTO_BASE ?? '/TreinoCerto';

execFileSync(
  process.execPath,
  [join(raiz, 'node_modules/expo/bin/cli'), 'export', '--platform', 'web', '--output-dir', 'dist', '--clear'],
  { cwd: raiz, stdio: 'inherit', env: { ...process.env, TREINOCERTO_BASE: base, NODE_ENV: 'production', CI: '1' } },
);

// O endereço dos arquivos precisa da subpasta, porque uma tela interna pode ser a primeira a abrir.
const topo = `
    <link rel="manifest" href="${base}/manifest.json" />
    <link rel="apple-touch-icon" href="${base}/icones/180.png" />
    <meta name="theme-color" content="#1C1226" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="TreinoCerto" />
  </head>`;
const pagina = readFileSync(join(dist, 'index.html'), 'utf8').replace('</head>', topo.trimStart());
writeFileSync(join(dist, 'index.html'), pagina);
// O GitHub Pages mostra o 404.html em todo endereço que não é arquivo. Com a mesma página, os links diretos abrem.
writeFileSync(join(dist, '404.html'), pagina);
// Sem isto, o GitHub Pages esconde as pastas que começam com sublinhado.
writeFileSync(join(dist, '.nojekyll'), '');

const arquivos = readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter((a) => a.isFile())
  .map((a) => relative(dist, join(a.parentPath, a.name)).replaceAll('\\', '/'))
  .filter((a) => !['.nojekyll', '404.html', 'sw.js', 'offline.json', 'metadata.json'].includes(a) && !a.endsWith('.map'))
  .sort();
const ehMidia = (a) => a.includes('assets/demos/');
const midias = arquivos.filter(ehMidia);
const essenciais = ['./', ...arquivos.filter((a) => !ehMidia(a) && a !== 'index.html')];
const tamanho = (lista) => lista.reduce((soma, a) => soma + statSync(join(dist, a)).size, 0);

const resumo = createHash('sha256');
for (const a of arquivos) resumo.update(a).update(readFileSync(join(dist, a)));
const versao = resumo.digest('hex').slice(0, 12);

writeFileSync(join(dist, 'offline.json'), JSON.stringify({ versao, essenciais, midias }));
writeFileSync(
  join(dist, 'sw.js'),
  readFileSync(join(raiz, 'scripts/sw.js'), 'utf8')
    .replace('__VERSAO__', versao)
    .replace('__ESSENCIAIS__', JSON.stringify(essenciais))
    .replace('__MIDIAS__', JSON.stringify(midias)),
);

const mb = (n) => (n / 1048576).toFixed(1);
console.log(`\nPronto: dist/ para ${base}/, versão ${versao}.`);
console.log(`${essenciais.length} arquivos do app (${mb(tamanho(arquivos.filter((a) => !ehMidia(a))))} MB) e ${midias.length} de vídeo e imagem (${mb(tamanho(arquivos.filter(ehMidia)))} MB).`);
