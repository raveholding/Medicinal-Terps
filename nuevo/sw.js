/* /nuevo/ se mudó a /equipo/: este service worker se da de baja solo y no guarda nada (las copias del sistema las maneja equipo/sw.js). */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(self.registration.unregister().then(function () { return self.clients.matchAll({ type: 'window' }); }).then(function (cs) { cs.forEach(function (c) { try { c.navigate(c.url); } catch (x) { /* nada */ } }); }));
});
