/* Aullido: guarda la app en el dispositivo para que abra sin conexión y recibe sola las versiones nuevas. */
const V = 'aullido-387dec6b70';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];
/* El lector de PDF viene de una biblioteca pública; se guarda desde el primer día para abrir libros sin conexión. */
const EXTRA = ['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'];
const OUTSIDE = /^https:\/\/(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })));
    await Promise.allSettled(EXTRA.map(u => c.add(new Request(u, { mode: 'cors' }))));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V && k.startsWith('aullido-')) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url), same = url.origin === self.location.origin;
  if (url.searchParams.has('reloj')) return;                      /* la consulta de la hora siempre va a la red */
  if (req.mode === 'navigate') {
    /* La página: primero la red, para recibir versiones nuevas. Sin conexión, o si tarda, la copia guardada. */
    e.respondWith((async () => {
      const c = await caches.open(V), saved = () => c.match('./index.html');
      const net = fetch(req).then(r => { if (r && r.ok) c.put('./index.html', r.clone()).catch(() => {}); return r; });
      try { const r = await Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('lenta')), 3500))]); if (r && r.ok) return r; return (await saved()) || r; }
      catch (err) { net.catch(() => {}); return (await saved()) || net.catch(() => Response.error()); }
    })());
    return;
  }
  if (!same && !OUTSIDE.test(req.url)) return;
  /* Lo demás: la copia guardada primero; si no está, se pide y se guarda (solo respuestas completas y legibles). */
  e.respondWith((async () => {
    const c = await caches.open(V), hit = await c.match(req, { ignoreVary: true }); if (hit) return hit;
    const r = await fetch(req); if (r && r.ok && r.type !== 'opaque') c.put(req, r.clone()).catch(() => {});
    return r;
  })());
});
