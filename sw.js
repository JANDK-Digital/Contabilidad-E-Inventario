const CACHE_NAME = 'minegocio-shell-v15';
const SHELL_ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  // Cada asset por separado: si uno falla, no rompe la instalación del SW
  e.waitUntil(
    caches.open(CACHE_NAME).then((c) =>
      Promise.all(SHELL_ASSETS.map((url) => c.add(url).catch(() => null)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = e.request.url;
  if (e.request.method !== 'GET' || url.includes('supabase.co') || url.includes('/rest/') || url.includes('/auth/')) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok && url.startsWith(self.location.origin)) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});