/* Diachrone Terrain — fonctionnement hors réseau : la page et ses icônes sont gardées par le téléphone */
const V="pelles-v271-1", FICHIERS=["./","index.html","manifest.webmanifest","icone-180.png","icone-192.png","icone-512.png"];
const DELAI=2500;          // ms : réseau trop lent (une barre, fond de vallée) → page gardée ; la nouvelle version arrive en arrière-plan pour la fois suivante
self.addEventListener("install",e=>{ e.waitUntil(caches.open(V).then(c=>c.addAll(FICHIERS)).then(()=>self.skipWaiting())); });
// « ign-… » : fonds de carte des chantiers, rangés par la page — à ne pas effacer à la mise à jour
self.addEventListener("activate",e=>{ e.waitUntil(caches.keys().then(L=>Promise.all(L.filter(k=>k!==V && !k.startsWith("ign-")).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
async function reponse(e){ const r=e.request, c=await caches.open(V), garde=await c.match(r,{ignoreSearch:true}) || (r.mode==="navigate"?await c.match("index.html"):undefined);
  const reseau=fetch(r).then(res=>{ if(!res.ok) return garde||res; const k=res.clone(); return c.put(r,k).catch(()=>{}).then(()=>res); });
  if(!garde) return reseau;
  e.waitUntil(reseau.catch(()=>{}));
  return Promise.race([reseau.catch(()=>garde), new Promise(z=>setTimeout(()=>z(garde),DELAI))]); }
self.addEventListener("fetch",e=>{ const r=e.request; if(r.method!=="GET") return; if(new URL(r.url).origin!==location.origin) return; e.respondWith(reponse(e)); });
