/* Service worker Portofolio Rijal 5.0 — cache dulu, lalu jaringan */
const CACHE = 'portfolio-v11';
const PAGE = './index.html';
const CORE = [
  PAGE,
  './',
  './manifest.webmanifest',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/favicon.png',
  './foto/fotome2.jpeg',
  './foto/fotome3.jpeg',
  './foto/about.jpg',
  './assets/projects-bg.jpg',
  './assets/contact-bg.jpg',
  './assets/proj-1.jpg',
  './assets/proj-2.jpg',
  './assets/proj-3.jpg',
  './assets/proj-4.jpg',
  './assets/proj-5.jpg',
  './assets/proj-6.jpg',
  './assets/proj-7.jpg',
  './assets/certs/cert-1.jpg',
  './assets/certs/cert-2.jpg',
  './assets/certs/cert-3.jpg',
  './assets/certs/cert-4.jpg',
  './assets/certs/cert-5.jpg'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; /* font Google & CDN tetap lewat jaringan */
  if (req.mode === 'navigate') { /* halaman: jaringan dulu, cache cadangan */
    e.respondWith(
      fetch(req).then(res => {
        if (res && res.ok) caches.open(CACHE).then(c => c.put(req, res.clone()));
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match(PAGE)))
    );
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => {
        if (req.mode === 'navigate') return caches.match(PAGE);
        return Response.error();
      });
    })
  );
});
