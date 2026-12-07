// Unsnoozed offline support. Network-first for the app so updates arrive quickly; the cache is the offline fallback.
// Fonts from Google are cached on first use so the app keeps its look offline.
// Only touches caches whose names start with "unsnoozed-": other apps on this site keep theirs.
const APP='unsnoozed-v1',FONTS='unsnoozed-fonts-v1',SHELL=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(APP).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('unsnoozed-')&&k!==APP&&k!==FONTS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
  e.respondWith(caches.open(FONTS).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}))));return}
 if(u.origin!==location.origin)return;
 e.respondWith(fetch(r).then(res=>{if(res.ok){const copy=res.clone();caches.open(APP).then(c=>c.put(r,copy))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
