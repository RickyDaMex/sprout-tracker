/* Sprout offline cache: app shell cache-first (refreshed in background), fonts cached, food APIs always live. */
const V='sprout-v2';
const SHELL=['./','index.html','manifest.webmanifest','css/base.css','css/food.css','css/day.css','css/scan.css','css/work.css','css/sheets.css','css/prog.css','css/set.css','css/live.css',
 'js/core.js','js/food.js','js/day.js','js/scan.js','js/work.js','js/sheets.js','js/prog.js','js/set.js','js/live.js','vendor/zxing.min.js','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png',
 ...['barbell-row','bench-press','bulgarian-split-squat','cable-crunch','cable-row','calf-raise','chest-supported-row','deadlift','dumbbell-curl','dumbbell-shoulder-press','hanging-leg-raise','incline-curl','incline-dumbbell-press','lat-pulldown','lateral-raise','leg-curl','leg-extension','leg-press','machine-shoulder-press','overhead-press','pull-ups','romanian-deadlift','squat','trap-bar-deadlift','triceps-pushdown'].map(n=>`img/ex/${n}.webp`)];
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
