// Keeps the buddies working offline and opening instantly: the page is fetched fresh when there's a connection,
// everything else (versioned with ?v=) comes from the cache. A new VERSION means a new cache.
const PREFIX = 'buddies-' + self.registration.scope + '-';
const CACHE = PREFIX + '%REVISION%';
const CORE = ['./', 'manifest.webmanifest', 'icons/apple-touch-icon.png', 'icons/icon-192.png',
  'meshes.bin?v=%MESHESV%', 'models.bin?v=%MODELSV%', 'scene.js?v=%REVISION%', 'chat.js?v=%REVISION%', 'shell.js?v=%REVISION%'];

// (the big files are versioned by their content: one already in an older cache is the same file, so it's copied over, not downloaded)
const KEEP = (u) => /^(meshes|models)\.bin\?v=/.test(u);
const fill = (c) => Promise.all(CORE.map(u => (KEEP(u) ? caches.match(u) : Promise.resolve()).then(hit => hit ? c.put(u, hit) : c.add(u))));
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then(fill).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('/version.txt')) return;   // weather, place search and chat go straight to the network
  if (e.request.mode === 'navigate') {
    if (url.pathname.endsWith('/motion.html') || url.pathname.endsWith('/days.html')) return;   // (nor with the special-days preview)   // Never replace the offline app with the animation review.
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./', copy)); return r; })
      .catch(() => caches.open(CACHE).then(c => c.match('./'))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request)).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  })));
});
