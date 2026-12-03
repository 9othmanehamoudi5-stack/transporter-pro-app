// Transporter-Pro — Service Worker
// Stratégie : réseau d'abord pour les navigations (pages), cache versionné pour les assets statiques.
const CACHE_VERSION = 'tp-cache-v1';

const STATIC_CACHE_RE = /\.(js|css|png|jpe?g|webp|svg|ico|woff2?|ttf|mp4|webmanifest)(\?|$)/i;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // Purge des anciennes versions de cache, puis prise en main des clients
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // on ne met en cache que son propre domaine

  // 1) Navigations (pages) : réseau d'abord, repli sur le cache sinon
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() =>
          caches.match(req).then((hit) => hit || caches.match('/index.html'))
        )
    );
    return;
  }

  // 2) Assets statiques : cache versionné d'abord, repli réseau (et mise en cache)
  if (STATIC_CACHE_RE.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(req, copy));
          }
          return res;
        });
      })
    );
  }
});
