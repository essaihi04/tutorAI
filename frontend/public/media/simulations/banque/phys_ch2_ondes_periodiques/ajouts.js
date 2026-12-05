/*
 * Banque du cours « phys_ch2_ondes_periodiques » : le VIBREUR de la corde est dans le lexique commun
 * (Lexique.physique.ondes.vibreur, versé le 5 décembre 2026 ; fiche docs/lexique-visuel/corde.md). Ce nom reste pour les pages.
 *   AjoutsOndes.vibreur(ctx, xs, ys, haut, allume)
 */
(function () {
  'use strict';
  window.AjoutsOndes = { vibreur: (...a) => window.Lexique.physique.ondes.vibreur(...a) };
})();
