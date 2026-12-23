/* Aullido: guarda la app en el dispositivo para que abra sin conexión y recibe sola las versiones nuevas. */
const V = 'aullido-a4dc181837';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './voz/motor.js?v=136eb750', './voz/ort.js', './voz/lame.js', './lib/pdf.min.js', './lib/pdf.worker.min.js'];
const OUTSIDE = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com)\//;          /* solo las tipografías vienen de fuera */

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V && k.startsWith('aullido-')) await caches.delete(k);          /* la voz descargada vive en otra caja (voz-aullido-…) y no se toca */
    await self.clients.claim();
  })());
});
/* Con estas dos cabeceras el navegador deja usar varios núcleos para generar la voz. El hospedaje no las manda, así que las pone este archivo. */
const aisla = r => {
  if (!r || r.status === 0 || r.type === 'opaque' || r.type === 'opaqueredirect' || r.type === 'error') return r;
  const h = new Headers(r.headers); h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'credentialless'); return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
};
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url), same = url.origin === self.location.origin;
  if (url.searchParams.has('reloj')) return;                      /* la consulta de la hora siempre va a la red */
  if (same && url.pathname.endsWith('.bin')) return;                /* las piezas de la voz las guarda la propia app */
  if (req.mode === 'navigate') {
    /* La página: primero la red, para recibir versiones nuevas. Sin conexión, o si tarda, la copia guardada. */
    e.respondWith((async () => {
      const c = await caches.open(V), saved = () => c.match('./index.html');
      const net = fetch(req).then(r => { if (r && r.ok) c.put('./index.html', r.clone()).catch(() => {}); return r; });
      try { const r = await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('lenta')), 3500))]); if (r && r.ok) return aisla(r); return aisla((await saved()) || r); }
      catch (err) { net.catch(() => {}); return aisla((await saved()) || await net.catch(() => Response.error())); }
    })());
    return;
  }
  if (!same && !OUTSIDE.test(req.url)) return;
  /* Lo demás: la copia guardada primero; si no está, se pide y se guarda (solo respuestas completas y legibles). */
  e.respondWith((async () => {
    const c = await caches.open(V), hit = await c.match(req, { ignoreVary: true }), js = same && url.pathname.endsWith('.js'); if (hit) return js ? aisla(hit) : hit;
    const r = await fetch(req); if (r && r.ok && r.type !== 'opaque') c.put(req, r.clone()).catch(() => {});
    return js ? aisla(r) : r;
  })());
});
