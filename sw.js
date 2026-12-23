/* Medicinal Terps · service worker del sitio (2026-12-23).
   El panel del sistema viejo ya no se usa desde la raíz: el equipo trabaja en equipo/ (con su propio service worker).
   Este service worker sólo borra las copias que guardaba el sistema viejo (terps-equipo-…) y se da de baja,
   para que ningún equipo quede abriendo una versión vieja guardada. No toca las copias del sistema nuevo (mtong-…). */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('terps-equipo-') === 0; }).map(function (k) { return caches.delete(k); })); })
    .then(function () { return self.registration.unregister(); }));
});
