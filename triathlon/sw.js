// Network first, cache only as an offline fallback, so testers always get the
// latest build. Also keeps this folder out of reach of any cache-first service
// worker registered higher up on the same site (SkyFrame's is).
const CACHE = 'triathlon-shell';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request.url, copy))); }
    return r;
  }).catch(async () => (await (await caches.open(CACHE)).match(e.request.url)) || Response.error()));
});
