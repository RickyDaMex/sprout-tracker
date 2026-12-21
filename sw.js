/* Sprout offline cache: app shell cache-first (refreshed in background), fonts cached, food APIs always live. */
const V='sprout-v2';
const SHELL=['./','index.html','manifest.webmanifest','css/base.css','css/food.css','css/day.css','css/scan.css','css/work.css','css/prog.css','css/set.css','css/live.css',
 'js/core.js','js/food.js','js/day.js','js/scan.js','js/work.js','js/prog.js','js/set.js','js/live.js','vendor/zxing.min.js','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return; // food databases: always network
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:u.origin===location.origin});
    const net=fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());return r}).catch(()=>hit);
    return hit||net;
  }));
});
