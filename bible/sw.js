// Offline cache for the Bible maps. The build stamps a new version so phones fetch the new pages.
const CACHE='footsteps-202612111316';
const CORE=['./','manifest.webmanifest','steps/','steps/manifest.webmanifest','steps/landing-map.jpg','icon-192.png','icon-512.png','apple-touch-icon.png','favicon.ico'];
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
  // an old address (/<map>/ or /maps/<map>/ -> /steps/<map>/, see _redirects) comes back already redirected; a page may not be answered
  // with such a response, so send the browser a redirect of its own to the new address.
  // network first (so updates arrive), fall back to the saved copy when offline.
  // cache:'no-cache' makes the browser ask the server every time (a quick "not modified" when nothing changed),
  // so a phone never shows an older page from its own HTTP cache.
  e.respondWith(fetch(e.request.url,{cache:'no-cache',credentials:'same-origin'}).then(r=>{ if(r.redirected) return Response.redirect(r.url,301); if(r.ok){ const copy=r.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)); } return r; })
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('./'))));
});