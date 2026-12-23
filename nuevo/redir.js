/* La dirección /nuevo/ se mudó a /equipo/ (el sistema) y a la raíz (el sitio público). Se quita el service worker viejo de esta carpeta. */
(function () {
  try { if (navigator.serviceWorker) navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { if (/\/nuevo\/$/.test(new URL(r.scope).pathname)) r.unregister(); }); }); } catch (e) { /* nada */ }
  var h = location.hash || '';
  location.replace(/^#\/m(\/|$)/.test(h) || h === '' ? '../equipo/#/acceso' : '../equipo/' + h);
})();
