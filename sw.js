// Service worker de Gestiones Administrativas.
// Solo guarda la "cáscara" de la app (HTML, manifest, iconos) para que abra rápido.
// Los datos (Google Apps Script) y recursos externos NUNCA se guardan: siempre van a la red.
// Al publicar una versión nueva, subir el número de VERSION.
const VERSION = 'gestiones-v5';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Solo archivos propios y GET; todo lo demás (API, CDN, mapas) pasa directo a la red.
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  // Red primero: así siempre se ve la última versión publicada; la caché es respaldo sin conexión.
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
