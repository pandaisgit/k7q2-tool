// Network-first: always try the network so updates are never stuck; the cache is only an offline fallback.
const C='collage-v2';
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./apple-touch-icon.png','./manifest.webmanifest'])).catch(()=>{}));
});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==C)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const nav=r.mode==='navigate';
  e.respondWith((async()=>{
    try{
      const res=await fetch(nav?r.url:r,{cache:'no-cache'});
      if(nav&&res.redirected)return Response.redirect(res.url,302);
      if(res.ok){const c=await caches.open(C);c.put(nav?'./':r,res.clone()).catch(()=>{})}
      return res;
    }catch(err){
      const m=await caches.match(nav?'./':r,{ignoreSearch:true});
      if(m)return m;
      throw err;
    }
  })());
});
