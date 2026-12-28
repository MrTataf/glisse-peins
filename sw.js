// Billes Malines : jouable sans réseau, et toujours à jour dès qu'il y en a
const V='bm-3.2';
const CORE=['./','index.html','jeu.js','regles.js','niveaux.js','son.js','scene.js','three.js','police.woff2','carte-g.webp','carte-m.webp','carte-c.webp','carte-e.webp','billes2.webmanifest','bm-icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bm-')&&x!==V||x.startsWith('gp-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('.apk'))return;
  const dedans=u.pathname.startsWith(new URL('./',location).pathname);
  // les fichiers du jeu viennent tous de la même version : jamais de mélange entre deux mises à jour
  if(dedans)return e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request.url,{cache:'no-cache'}).catch(x=>e.request.mode==='navigate'?caches.match('index.html'):Promise.reject(x))));
  e.respondWith(fetch(e.request).then(r=>{if(r.ok&&u.pathname.startsWith('/jeux/')){const k=r.clone();caches.open(V).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())));
});
