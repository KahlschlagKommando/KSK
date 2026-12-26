importScripts('./badge-catalog.js');
const CACHE='ksk-1.5.0-profile-badge-labels';
const ASSETS=['./','./fonts/MathJax_Fraktur-Regular.woff','./index.html','./style.css','./app.js','./room.js','./fitness-ui.js','./style.css?v=1.5.0','./app.js?v=1.5.0','./fitness-ui.js?v=1.5.0','./config.js','./manifest.json','./icon-512.png','./icon-192-v2.png','./icon-512-v2.png','./apple-touch-icon.png','./icon-maskable.png','./badges.html','./badge-catalog.js','./badges-library.js','./badges/offices/LUCIDE-LICENSE.txt',...self.KSK_BADGES.map(b=>'./'+b.path)];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ksk-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;e.respondWith(fetch(e.request).catch(async()=>await caches.match(e.request)||(e.request.mode==='navigate'?await caches.match('./index.html'):Response.error())))});

