// Web-App ohne Internet (iPhone, Browser). Die Android-App benutzt diese Datei nicht.
// Alle Dateien der App liegen als ein Satz im Speicher: gestartet wird immer daraus, im Hintergrund wird nach einer neuen Fassung gesehen.
// Erst wenn jede Datei der neuen Fassung da ist, wird umgeschaltet. So mischen sich nie alte und neue Dateien, und es gibt keine Versionsnummer zu pflegen.
const META='kk-meta',LAZY='kk-lazy',ZEIGER=new URL('./__fassung',self.registration.scope).href,START=self.registration.scope;
const aktiv=async()=>{const r=await (await caches.open(META)).match(ZEIGER);return r?r.text():null};
const hol=async u=>{const r=await fetch(u,{cache:'no-cache'});if(!r.ok||r.redirected)throw new Error(u+' '+r.status);return r};
let lauf=null;
const laden=()=>lauf||(lauf=neu().finally(()=>{lauf=null}));
async function neu(){
  const html=await hol(START),text=await html.clone().text();
  const L=[...text.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|png|webmanifest))"/g)].map(m=>new URL(m[1],START).href);
  if(!L.length)throw new Error('Startseite unvollständig');                        // z. B. Anmeldeseite eines WLANs
  const U=[START,...new Set([...L,new URL('aldi.json',START).href,new URL('vendor/pdf.worker.min.js',START).href])];
  const R=[html,...await Promise.all(U.slice(1).map(hol))];
  const teile=await Promise.all(R.map(r=>r.clone().arrayBuffer())),zahl=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
  const name='kk-app-'+(await zahl(new TextEncoder().encode((await Promise.all(teile.map(zahl))).join('')+U.join()))).slice(0,16),alt=await aktiv();
  if(name===alt)return false;
  const c=await caches.open(name);await Promise.all(U.map((u,i)=>c.put(u,R[i])));
  await (await caches.open(META)).put(ZEIGER,new Response(name));
  for(const k of await caches.keys())if(k.startsWith('kk-app-')&&k!==name)await caches.delete(k);
  return!!alt}
self.addEventListener('install',e=>e.waitUntil(laden().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data!=='pruefen')return;
  e.waitUntil(laden().then(n=>n?'neu':'aktuell',()=>'fehler').then(s=>e.source&&e.source.postMessage({fassung:s})))});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
  if(q.method!=='GET'||!u.href.startsWith(START))return;                               // Open Food Facts und GitHub gehen direkt ins Netz
  e.respondWith((async()=>{
    const n=await aktiv(),c=n&&await caches.open(n),t=c&&await c.match(q.mode==='navigate'?START:u.origin+u.pathname);if(t)return t;
    // Große Beigaben (Barcode-Listen, Texterkennung): beim ersten Gebrauch laden und behalten
    if(!/\/(eans|vendor)\//.test(u.pathname))return fetch(q);
    const z=await caches.open(LAZY),da=await z.match(u.href),netz=()=>fetch(q).then(async r=>{if(r.ok&&r.status===200)await z.put(u.href,r.clone()).catch(()=>{});return r});
    if(!da)return netz();
    if(/\.(json|txt)$/.test(u.pathname))e.waitUntil(netz().catch(()=>{}));
    return da})())});
