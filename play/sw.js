// Keeps a copy of the game on the device, so it opens without internet. A new upload replaces the copy the next time the game is started.
const V='towershift-2.5.2-season',FILES=["app.webmanifest","art/cover.jpg","art/poster.jpg","css/app.css","css/style.css","fonts/archivo.woff2","icons/apple-touch-icon.png","icons/favicon.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","index.html","js/account.js","js/audio.js","js/blitz.js","js/bots.js","js/engine.js","js/foundry.js","js/fx.js","js/hud.js","js/icons.js","js/input.js","js/lobby.js","js/main.js","js/maps.js","js/match.js","js/models.js","js/net.js","js/netcode.js","js/offline.js","js/p2p.js","js/rally.js","js/realms.js","js/save.js","js/stage.js","js/tour.js","js/ui.js","js/view.js","js/world.js","lib/peerjs.min.js","lib/three.core.min.js","lib/three.module.min.js","models.json"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(L=>Promise.all(L.filter(k=>k.startsWith('towershift-')&&k!==V).map(k=>caches.delete(k))))));
self.addEventListener('message',e=>{
  if(e.data?.type==='GET_VERSION')e.ports[0]?.postMessage({cache:V,version:'2.5.2'});
  if(e.data?.type==='APPLY_UPDATE')e.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'&&(/\/play\/?$|\/play\/index\.html$/.test(u.pathname))?'index.html':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
