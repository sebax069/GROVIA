const CACHE_NAME = 'grovia-v5-restrizioni';
const ASSETS = ['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./catalogo.js','./local-foods.js'];
self.addEventListener('install', event=>{event.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(ASSETS)));self.skipWaiting();});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('grovia-')&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 if(event.request.mode==='navigate'){event.respondWith(fetch(event.request).then(r=>{if(r.ok){let copy=r.clone();caches.open(CACHE_NAME).then(c=>c.put('./index.html',copy));}return r}).catch(()=>caches.match('./index.html')));return}
 event.respondWith(caches.match(event.request).then(r=>r||fetch(event.request)));
});
