// Gatorline service worker. Precache the app shell only; pages are network-first and
// everything else (images, page scripts, vendor files) is cached the first time it loads.
const V='gl-v29-radio-1',RT=V+'-rt',RT_MAX=80,TC='gl-map-tiles-1',
PRE=["./","index.html","offline.html","styles.css","app.js","data.js","js/hq-data.js","manifest.webmanifest","assets/favicon.svg","images/icons/icon-192.png","assets/fonts/BigShouldersDisplay.woff2","assets/fonts/Manrope.woff2","garage.html","garage.css","js/garage.js","tracker.html","tracker.css","tracker.js","js/tracker-data.js","js/map.js","js/map-data.js","assets/vendor/leaflet/leaflet.js","assets/vendor/leaflet/leaflet.css","ask.html","ask.js","ask.css","data/faq.json","search-index.json","wildlife.html","wildlife.css","wildlife.js","ps5-settings.html","ps5-settings.css","ps5-settings.js","photo-spots.html","photo-spots.css","photo-spots.js","crew-card.html","crew-card.css","crew-card.js","skills.html","skills.css","skills.js","online.html","online.css","mansion-locations.html","mansions.css","mansions.js","profit-calculator.html","css/profit.css","js/profit.js","js/ux-polish.js","dualsense-controls.html","css/dualsense.css","js/dualsense.js","radio.html","js/radio.js","css/radio-finder.css","js/radio-finder.js"];const trim=(name,max)=>caches.open(name).then(c=>c.keys().then(ks=>ks.length>max?Promise.all(ks.slice(0,ks.length-max).map(k=>c.delete(k))):0));
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==RT&&k!==TC).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 if(r.mode==='navigate'||r.destination==='document'||u.pathname.endsWith('.json')){
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(RT).then(c=>c.put(r,cp)).then(()=>trim(RT,RT_MAX))}return res})
   .catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('offline.html'):undefined))));return}
 if(u.pathname.indexOf('/assets/map/')>-1){e.respondWith(caches.open(TC).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
 if(/\.(css|js)$/.test(u.pathname)&&PRE.some(p=>u.pathname.endsWith('/'+p))){
  // shell CSS/JS: serve cached copy fast, refresh it in the background
  e.respondWith(caches.match(r).then(m=>{const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>m);return m||net}));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok&&/\.(css|js|woff2|webp|avif|jpg|jpeg|svg|png|ogg|m4a)$/.test(u.pathname)){const cp=res.clone();caches.open(RT).then(c=>c.put(r,cp)).then(()=>trim(RT,RT_MAX))}return res})))});
