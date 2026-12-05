// Offline cache for the Bible maps. The build stamps a new version so phones fetch the new pages.
const CACHE='footsteps-202612051732';
const CORE=['./','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil((async()=>{
  // carry over map pages saved by the previous version (still readable offline; refreshed on the next online visit)
  const keep=await caches.open(CACHE);
  for(const k of await caches.keys()){ if(k===CACHE) continue;
    const old=await caches.open(k);
    for(const req of await old.keys()){ if(!(await keep.match(req))){ const r=await old.match(req); if(r) await keep.put(req,r); } }
    await caches.delete(k); }
  await self.clients.claim();
})()); });
self.addEventListener('message',e=>{ const u=e.data&&e.data.keep; if(u) e.waitUntil(caches.open(CACHE).then(c=>c.add(u)).catch(()=>{})); });
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET' || new URL(e.request.url).origin!==location.origin) return;
  // network first (so updates arrive), fall back to the saved copy when offline
  e.respondWith(fetch(e.request).then(r=>{ if(r.ok){ const copy=r.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)); } return r; })
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('./'))));
});