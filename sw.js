// Billes Malines — service worker
// Pages HTML : toujours la version en ligne (sans cache), sinon la copie hors connexion.
// Images et autres fichiers : copie locale, rafraîchie en arrière-plan.
const V = 'bm-2.1'; // à changer à chaque mise en ligne : les joueurs reçoivent la nouvelle version au passage par l'accueil
const CORE = ['./', 'index.html', 'glisse.html', 'miroir.html', 'couleurs.html', 'echo.html',
  'billes2.webmanifest', 'bm-icon-192.png', 'bm-icon-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u =>
    fetch(u, { cache: 'no-cache' }).then(r => r.ok && c.put(u, r)).catch(() => {})))));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === 'navigate' || req.destination === 'document' || /\.html?$|\/$/.test(new URL(req.url).pathname);
  if (isPage) {
    e.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(k => k.put(req, c)); } return r; })
        .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(k => k.put(req, c)); } return r; }).catch(() => hit);
      return hit || net;
    })
  );
});
