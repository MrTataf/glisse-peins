// Glisse et Peins : toujours la dernière version, copie de secours hors connexion
const V = 'gp-v2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const page = req.mode === 'navigate' || req.url.endsWith('.html') || req.url.endsWith('/');
  if (page) {
    // la page du jeu : réseau d'abord, copie seulement sans connexion
    e.respondWith(fetch(req, {cache: 'no-store'}).then(r => {
      const copy = r.clone(); caches.open(V).then(c => c.put(req, copy)); return r;
    }).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
    return;
  }
  // le reste (icônes, polices) : copie d'abord, mise à jour en arrière-plan
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(req, {ignoreSearch: true});
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
