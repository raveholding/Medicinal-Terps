/* Medicinal Terps · el sitio público es el frente propio de la organización (la raíz del sitio), no el menú público del sistema ONG.
   Si el sistema del equipo va a su menú público (#/m, o sin pantalla), se abre el sitio de Medicinal Terps. El resto queda igual. */
(function (g) {
  'use strict';
  function alFrente() { var h = String(g.location.hash || ''); if (h === '' || h === '#' || h === '#/' || /^#\/m(\/|$)/.test(h)) { g.location.replace('../'); return true; } return false; }
  alFrente();
  g.addEventListener('hashchange', alFrente);
})(window);
