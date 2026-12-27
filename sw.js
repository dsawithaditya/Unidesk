/* Unidesk Campus Helpdesk - Offline Service Worker (Same-Origin Network-First + Safe CDN Bypass) */
const CACHE_NAME = 'unidesk-v16.0';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './unidesk-3d.js',
  './unidesk-footer-fx.js',
  './unidesk-motion.js',
  './app.js',
  './manifest.json',
  './logo-icon.svg',
  './logo-icon.png',
  './logo-white.svg',
  './logo-white.png',
  './logo.svg',
  './logo.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      await Promise.all(
        PRECACHE_ASSETS.map(url =>
          fetch(new Request(url, { cache: 'reload' }))
            .then(res => {
              if (res && res.ok) return cache.put(url, res);
            })
            .catch(() => {})
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (!url.protocol.startsWith('http')) return;

  // Let browser natively handle third-party CDNs, fonts & Supabase APIs without SW interference
  if (url.origin !== self.location.origin) return;

  // Same-Origin Static Assets: Network-First with Offline Cache Fallback
  event.respondWith(
    fetch(req).then(networkRes => {
      if (networkRes && networkRes.status === 200) {
        const resClone = networkRes.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(req, resClone));
      }
      return networkRes;
    }).catch(() => {
      return caches.match(req, { ignoreSearch: true }).then(cached => {
        if (cached) return cached;
        if (req.mode === 'navigate') {
          return caches.match('./index.html', { ignoreSearch: true });
        }
        return Response.error();
      });
    })
  );
});
