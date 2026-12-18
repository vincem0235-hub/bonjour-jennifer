const C="bonjour-jen-202612181950";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
 /* les sons (voix de Vincent) vont directement au réseau : Safari sur iPhone ne les lit pas s'ils passent par ici */
 if(e.request.headers.has("range")||e.request.destination==="audio"||/\.(mp3|m4a|webm|ogg)$/i.test(new URL(e.request.url).pathname))return;
 const fresh=e.request.mode==="navigate"||/\.(html|json|webmanifest)$|\/$/.test(new URL(e.request.url).pathname);
 e.respondWith((fresh?fetch(e.request.url,{cache:"no-cache"}):fetch(e.request)).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))))});
