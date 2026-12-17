// Cache simple : réseau d'abord pour l'appli, cache en secours (hors ligne). Jamais de cache pour l'API GitHub.
const C='renfo-v45';
const FILES=['./','index.html','figures.js','repas.js','bg.jpg','img/bg-repas.webp','img/bg-lib.webp','img/bg-poids.webp','img/bg-hist.webp','img/bg-set.webp','img/bg-player.webp','img/b-knee.webp','img/b-back.webp','img/b-mix.webp','img/b-cardio.webp','img/b-stretch.webp','img/b-glob.webp','img/b-douce.webp','img/sk/h-face.webp','img/sk/h-prof.webp','img/sk/cage-p.webp','img/sk/cage-f.webp','img/sk/bassin-p.webp','img/sk/bassin-f.webp','img/sk/main.webp','img/sk/pied.webp','img/sk/humerus.webp','img/sk/avbras.webp','img/sk/femur.webp','img/sk/tibia.webp','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  // Réseau d'abord en revalidant toujours le cache HTTP ; index.html seulement pour une page, jamais à la place d'un script.
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r})
    .catch(()=>caches.match(e.request).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
