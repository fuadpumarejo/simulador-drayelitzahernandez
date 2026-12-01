/* Simulador SKIND: funcionamiento sin conexión. Red primero (para recibir actualizaciones) y copia local si no hay red. No guarda datos de pacientes: esos viven en IndexedDB. */
const C='skind-app-1.16.0',FILES=['./','index.html','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png','assets/skind-logo-transparent.webp','assets/skind-logo-light.webp','assets/skind-logo-dark.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('skind-app-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!FILES.some(f=>new URL(f,self.registration.scope).pathname===u.pathname)||u.search)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});

/* Sin datos sensibles ni URLs arbitrarias en las notificaciones. */
self.addEventListener('push',e=>{e.waitUntil(self.registration.showNotification('SKIND',{body:'Abre SKIND para revisar tu jornada.',icon:'icons/icon-192.png',tag:'skind-review',data:{kind:'review'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async list=>{const scope=self.registration.scope;const c=list.find(x=>x.url===scope||x.url===new URL('index.html',scope).href);if(c)return c.focus();return self.clients.openWindow(scope)}))});
