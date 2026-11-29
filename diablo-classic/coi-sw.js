// Scope: Diablo Classic only. No cache, external data requests or telemetry.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),s=new URL(self.registration.scope);
 if(u.origin!==s.origin||!u.pathname.startsWith(s.pathname))return;
 e.respondWith((async()=>{
  const r=await fetch(e.request);if(r.status===0||(r.redirected&&e.request.mode==='navigate'))return r;
  const h=new Headers(r.headers);
  h.set('Cross-Origin-Opener-Policy','same-origin');
  h.set('Cross-Origin-Embedder-Policy','require-corp');
  h.set('Cross-Origin-Resource-Policy','same-origin');
  return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h});
 })());
});
