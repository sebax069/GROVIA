const CACHE_NAME='grovia-v12-spesa-cache';
const WORLD_CACHE='grovia-world-v2';
const ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./catalogo.js','./local-foods.js','./world-meta.js','./world-worker.js','./jobs-catalog.js','./jobs-work.js?v=11','./extra-activities.js?v=11','./shopping-planner.js?v=12'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(ASSETS.map(url=>new Request(url,{cache:"reload"})))));self.skipWaiting();});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('grovia-')&&k!==CACHE_NAME&&k!==WORLD_CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 const path=new URL(event.request.url).pathname;
 if(/\/mondo-[^/]+\.ndjson\.gz$/.test(path)){
   event.respondWith(caches.open(WORLD_CACHE).then(async c=>{const found=await c.match(event.request);if(found)return found;const r=await fetch(event.request);if(r.ok)try{await c.put(event.request,r.clone())}catch{}return r}));return;
 }
 if(event.request.mode==='navigate'){event.respondWith(fetch(event.request).then(r=>{if(r.ok){let copy=r.clone();caches.open(CACHE_NAME).then(c=>c.put('./index.html',copy));}return r}).catch(()=>caches.match('./index.html')));return}
 event.respondWith(caches.match(event.request).then(r=>r||fetch(event.request)));
});
