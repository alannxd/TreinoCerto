// Trabalhador da versão web: abre o app sem internet. scripts/web.mjs troca os valores entre sublinhados.
// Os vídeos e as imagens são baixados pela própria página (src/data/offline.web.ts), que mostra o andamento.
const APP = 'treinocerto-app-__VERSAO__';
const MIDIA = 'treinocerto-midia';
const ESSENCIAIS = __ESSENCIAIS__;
const MIDIAS = __MIDIAS__;

const endereco = (caminho) => new URL(caminho, self.registration.scope).href;

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(APP);
    // Sem skipWaiting: a versão nova só entra quando o app fecha, e nunca troca arquivos no meio de um treino.
    await cache.addAll(ESSENCIAIS.map((c) => new Request(endereco(c), { cache: 'reload' })));
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // Outros sites podem usar o mesmo domínio: só mexe no que é do TreinoCerto.
    for (const nome of await caches.keys()) {
      if (nome.startsWith('treinocerto-app-') && nome !== APP) await caches.delete(nome);
    }
    const validas = new Set(MIDIAS.map(endereco));
    const midia = await caches.open(MIDIA);
    for (const pedido of await midia.keys()) if (!validas.has(pedido.url)) await midia.delete(pedido);
    await self.clients.claim();
  })());
});

const procurar = async (url) =>
  (await (await caches.open(APP)).match(url)) ?? (await (await caches.open(MIDIA)).match(url));

/** O Safari pede vídeos em pedaços e recusa a resposta inteira. */
async function pedaco(resposta, faixa) {
  const corpo = await resposta.blob();
  const partes = /^bytes=(\d*)-(\d*)$/.exec(faixa);
  if (!partes || (!partes[1] && !partes[2])) return new Response(corpo, { headers: resposta.headers });
  const total = corpo.size;
  const inicio = partes[1] ? Number(partes[1]) : Math.max(0, total - Number(partes[2]));
  const fim = partes[1] && partes[2] ? Math.min(Number(partes[2]), total - 1) : total - 1;
  if (inicio > fim) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
  return new Response(corpo.slice(inicio, fim + 1), {
    status: 206,
    headers: {
      'Content-Type': resposta.headers.get('Content-Type') ?? 'video/mp4',
      'Content-Range': `bytes ${inicio}-${fim}/${total}`,
      'Content-Length': String(fim - inicio + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    // Todo endereço do app é a mesma página. As telas são montadas nela.
    const url = request.mode === 'navigate' ? endereco('./') : request.url.split(/[?#]/)[0];
    const guardada = await procurar(url);
    if (!guardada) return fetch(request);
    const faixa = request.headers.get('range');
    return faixa ? pedaco(guardada, faixa) : guardada;
  })());
});
