// Desa la web al mòbil per gastar menys dades i poder-la veure amb mala cobertura
const CACHE='georgia-v1';
const FITXERS=['./', 'carretera.webp', 'credits.html', 'dia1.html', 'dia2.html', 'dia3.html', 'dia4.html', 'dia5.html', 'estils.css', 'europa.webp', 'hivern.webp', 'idioma.html', 'index.html', 'menjar.html', 'metekhi.webp', 'mtskheta-hero.webp', 'nuvols.webp', 'recta.webp', 'taula.webp'];

self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(FITXERS.map(f=>c.add(f)))));
});
self.addEventListener('activate',e=>{
  e.waitUntil(self.clients.claim());
});
self.addEventListener('fetch',e=>{
  const req=e.request, url=new URL(req.url);
  if(req.method!=='GET') return;
  const propi=url.origin===location.origin;
  const extern=['commons.wikimedia.org','upload.wikimedia.org','fonts.googleapis.com','fonts.gstatic.com'].includes(url.hostname);
  if(!propi&&!extern) return;

  e.respondWith(caches.open(CACHE).then(async c=>{
    const desat=await c.match(req,{ignoreSearch:propi,ignoreVary:true});
    const baixa=()=>fetch(req,propi?{cache:'no-cache'}:{}).then(r=>{
      if(r.ok||r.type==='opaque') c.put(req,r.clone()).catch(()=>{});
      return r;
    });
    if(!desat) return baixa();
    // fitxers propis i respostes que no es poden comprovar: es mostra la còpia i s'actualitza
    if(propi) e.waitUntil(baixa().catch(()=>{}));
    else if(desat.type==='opaque') e.waitUntil(fetch(req).then(r=>c.put(req,r)).catch(()=>{}));
    return desat;
  }));
});
