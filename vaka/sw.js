// Offline worker: keeps the app (one HTML file) and icons so it opens without internet.
const CACHE = 'vaka-acik-cb37e8e32b';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('vaka-acik-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url), scope = new URL(self.registration.scope);
  if (u.origin !== scope.origin || !u.pathname.startsWith(scope.pathname)) return;
  const page = req.mode === 'navigate' || u.pathname === scope.pathname || u.pathname.endsWith('/index.html');
  const key = page ? './' : req;
  // Network first (so updates arrive), cached copy when offline.
  e.respondWith(caches.open(CACHE).then(c => fetch(req).then(r => {
    if (r.ok) c.put(key, r.clone());
    return r;
  }).catch(() => c.match(key).then(hit => hit || Response.error()))));
});
