/*
 * Banque du cours phys_ch13_acides_bases : la BURETTE graduée est dans le lexique commun (Lexique.chimie.burette, versée le
 * 5 décembre 2026). Ces noms restent pour les pages.
 *   Ajouts.burette(ctx, { x, yH, yR, yp }, V, a) ; Ajouts.SOUDE : la teinte du titrant.
 */
(function () {
  'use strict';
  const L = window.Lexique.chimie;
  window.Ajouts = Object.assign(window.Ajouts || {}, { burette: (ctx, Bu, V, a) => L.burette(ctx, Bu, V, a), SOUDE: L.SOUDE });
})();
