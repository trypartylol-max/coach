const assets=["./wake.js","./diag.js","./progress.js","./backup.js","./i18n.js","./i18n-en.js","./theme.js","./library.js","./personal.js","./livelog.js","./figure.js","./videos.js","./coach-maskable-512.png","./fonts/outfit-latin-600-normal.woff2","./fonts/outfit-latin-700-normal.woff2","./fonts/inter-latin-400-normal.woff2","./fonts/inter-latin-500-normal.woff2","./fonts/inter-latin-600-normal.woff2","./session.js","./tabs.js","./orbit.js","./training.js","./coach.css","./framing.js","./live.js","./", "./coach-180.png", "./coach-192.png", "./coach-512.png", "./index.html", "./core.js", "./flow.js", "./guide.js", "./modes.js", "./manifest.webmanifest", "./pose.js", "./pose_landmark_full.tflite", "./pose_solution_packed_assets.data", "./pose_solution_packed_assets_loader.js", "./pose_solution_simd_wasm_bin.js", "./pose_solution_simd_wasm_bin.wasm", "./pose_solution_wasm_bin.js", "./pose_solution_wasm_bin.wasm", "./pose_web.binarypb", "./offline.js"];
const CACHE='coach-tecnica-v24';
const urls=assets.map(x=>new URL(x,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const olds=(await caches.keys()).filter(k=>k.startsWith('coach-tecnica-')&&k!==CACHE);
 for(const url of urls){
  // el modelo (~25 MB) no cambia entre versiones: se copia de la versión anterior en vez de descargarlo otra vez
  if(/\/pose[._]/.test(url)){let hit;for(const k of olds)hit=hit||await (await caches.open(k)).match(url);if(hit){await cache.put(url,hit);continue}}
  const r=await fetch(url,{cache:'reload',redirect:'error'});
  if(!r.ok||(!url.endsWith('/')&&!url.endsWith('.html')&&/text\/html/i.test(r.headers.get('Content-Type')||'')))throw Error('Unavailable asset');
  await cache.put(url,r);
 }
 await self.skipWaiting();
})()));
// Borra las cachés de versiones anteriores (cada una ocupa ~25 MB).
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('coach-tecnica-')&&k!==CACHE)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{if(e.data==='check')e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const found=new Set((await cache.keys()).map(r=>r.url));
 e.ports[0].postMessage(urls.every(url=>found.has(url)));
})())});
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&urls.includes(e.request.url))e.respondWith(caches.open(CACHE).then(async c=>await c.match(e.request)||fetch(e.request)));
});
