const CACHE='urban-conquest-0.9.192';
const RESOURCES=["./", "./index.html", "./manifest.webmanifest", "./icon.svg", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./assets/performance946.js?v=0.9.192", "./assets/art96.js", "./assets/badge-art933.js", "./assets/audio-art936.js", "./assets/sound936.js?v=0.9.192", "./assets/desktop940.js", "./assets/core940.js?v=0.9.192", "./assets/menu.js?v=0.9.192","./assets/i18n987.js?v=0.9.192","./assets/intro987.js?v=0.9.192","./assets/intro987/scene-01.webp","./assets/intro987/scene-02.webp","./assets/intro987/scene-03.webp","./assets/intro987/scene-04.webp","./assets/intro987/scene-05.webp","./assets/intro987/scene-06.webp","./assets/intro987/scene-07.webp","./assets/intro987/scene-08.webp","./assets/intro987/scene-09.webp", "./assets/app.js", "./assets/account.js?v=0.9.192", "./assets/avatar-models.js", "./assets/avatar.js?v=0.9.192", "./assets/faction-poster.png", "./assets/fort-models.js", "./assets/fort.js?v=0.9.192", "./assets/towers969.js","./assets/tower-render969.js","./assets/energy970.js?v=0.9.192","./assets/landmark-overview986.js","./assets/landmarks980.js?v=0.9.192","./assets/arsenal971.js?v=0.9.192","./assets/game.js?v=0.9.192", "./assets/maplibre.js", "./assets/three.js"];
RESOURCES.push('./assets/tactical116.js?v=0.9.192',...['ion','arc','quantum','photon','gravity','fusion','nova','singularity','tactical_assistant'].flatMap(id=>['nexus','inferno','venom','eclipse'].map(team=>'./assets/tactical-shop-116-assets/'+id+'-'+team+'.webp')));
RESOURCES.push('./assets/defense117.js?v=0.9.192',...['energy_barrier','defense_turret','emp_jammer','regeneration_core','guardian_drone','aegis_fortress'].flatMap(id=>['nexus','inferno','venom','eclipse'].map(team=>'./assets/tower-defense-117-assets/'+id+'-'+team+'.webp')));
const arsenal143=new URL('./assets/arsenal143.webp',self.registration.scope).href;
const ALLOWED=new Set(RESOURCES.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll([...RESOURCES.filter(p=>p!=="./assets/audio-art936.js"),'./assets/conquest.mp3','./assets/urban-conquest-welcome.mp3']).then(()=>self.skipWaiting()))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('urban-conquest-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;if(r.mode==='navigate'&&u.pathname===new URL('./',self.registration.scope).pathname){event.respondWith(fetch(r,{cache:'no-store'}).then(response=>{if(!response.ok)throw Error('Network unavailable');return response;}).catch(()=>caches.open(CACHE).then(c=>c.match('./'))));return;}if(u.href===arsenal143){
 event.respondWith(caches.open(CACHE).then(async cache=>{
  const hit=await cache.match(r);if(hit)return hit;
  const response=await fetch(r);
  if(response.ok)await cache.put(r,response.clone()).catch(()=>{});
  return response
 }));return
}
if(ALLOWED.has(u.href)){event.respondWith(caches.open(CACHE).then(async c=>{if(u.searchParams.get('v')==='0.9.192'||/\/assets\/(?:tactical-shop-116-assets|tower-defense-117-assets)\/[^/]+\.webp$/.test(u.pathname)){const hit=await c.match(r);if(hit)return hit}return fetch(r,{cache:'no-cache'}).then(async response=>{if(!response.ok)throw Error('Unavailable');if(u.href.endsWith('/assets/audio-art936.js'))await c.put(r,response.clone()).catch(()=>{});return response}).catch(()=>c.match(r))}));}});

// Cache complete audio tracks on first use; serve byte ranges for native media playback.
const MUSIC974=new Set(['intro','map','core','clan','battle','wandering','space-atmosphere'].map(k=>new URL('./assets/audio974/'+k+'.mp3',self.registration.scope).href));
MUSIC974.add(new URL('./assets/conquest.mp3',self.registration.scope).href);
MUSIC974.add(new URL('./assets/urban-conquest-welcome.mp3',self.registration.scope).href);
self.addEventListener('fetch',event=>{const r=event.request;if(r.method!=='GET'||!MUSIC974.has(r.url))return;event.respondWith((async()=>{
 const cache=await caches.open(CACHE),key=new Request(r.url),range=r.headers.get('Range');
 let response=await cache.match(key);
 if(!response){try{response=await fetch(key);if(!response.ok)throw Error('audio');await cache.put(key,response.clone())}catch{return fetch(r)}}
 if(!range)return response;
 const match=/^bytes=(\d*)-(\d*)$/.exec(range);if(!match)return fetch(r);
 const bytes=await response.arrayBuffer(),size=bytes.byteLength;let start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2])),end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
 if(start>=size||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+size,'Accept-Ranges':'bytes'}})
})())});
