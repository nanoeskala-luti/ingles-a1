/* Trabajador de servicio de Lutimoca ECOEMS: deja la app lista para abrir sin conexión.
   - La página y el banco: primero la red (para recibir cambios), y si no hay o tarda, la copia guardada.
   - Imágenes, íconos y fuentes: la copia guardada, y la red solo la primera vez.
   - reloj.txt y el video: siempre por la red.
   Solo toca sus propios cachés (prefijo lutimoca-ecoems-): en el mismo sitio puede haber otras apps. */
const PREFIJO = 'lutimoca-ecoems-', CACHE = PREFIJO + '5c19a1052fce';
const BASE = ['./', 'manifest.json', 'data/banco2.json', 'img/marca.png', 'img/lobo-avatar.jpg', 'img/bienvenida.jpg', 'icons/icono-192.png'];
const FUENTES = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    // «no-cache» pregunta al servidor si cambió: si la página acaba de bajar el banco, no se descarga dos veces
    return c.addAll(BASE.map(function (u) { return new Request(u, { cache: 'no-cache' }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (nombres) {
    return Promise.all(nombres.filter(function (n) { return n.indexOf(PREFIJO) === 0 && n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

function guardar(req, res) {
  if (res && (res.ok || res.type === 'opaque')) { const copia = res.clone(); caches.open(CACHE).then(function (c) { return c.put(req, copia); }).catch(function () { /* sin espacio */ }); }
  return res;
}
/* La red primero; si falla, o tarda más de `ms` y hay copia, la copia. */
function redPrimero(req, ms) {
  return caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then(function (copia) {
    const red = fetch(req).then(function (res) { return guardar(req, res); });
    if (!copia) return red;
    return new Promise(function (resolver) {
      const t = setTimeout(function () { resolver(copia); }, ms);
      red.then(function (res) { clearTimeout(t); resolver(res.ok ? res : copia); }, function () { clearTimeout(t); resolver(copia); });
    });
  });
}
function copiaPrimero(req) {
  return caches.match(req).then(function (copia) { return copia || fetch(req).then(function (res) { return guardar(req, res); }); });
}

self.addEventListener('fetch', function (e) {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url), propia = url.origin === self.location.origin;
  if (!propia) { if (FUENTES.indexOf(url.origin) >= 0) e.respondWith(copiaPrimero(req)); return; }
  if (url.pathname.indexOf(new URL('./', self.location.href).pathname) !== 0) return;   // fuera de la carpeta de esta app
  if (req.headers.has('range') || /\.mp4$|\/reloj\.txt$|\/sw\.js$/.test(url.pathname)) return; // siempre por la red
  if (req.mode === 'navigate') {   // sin red y sin copia de esa dirección exacta: la app guardada
    const app = function () { return caches.match(new URL('./', self.location.href).href); };
    e.respondWith(redPrimero(req, 3500).then(function (res) { return res || app(); }, app));
  } else if (/\.html$|\.json$/.test(url.pathname)) e.respondWith(redPrimero(req, 3500));
  else e.respondWith(copiaPrimero(req));
});
