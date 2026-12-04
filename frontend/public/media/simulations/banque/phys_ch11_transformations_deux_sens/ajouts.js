/*
 * Ajouts locaux des pages de la banque du cours phys_ch11_transformations_deux_sens (04/12/2026).
 * Chargé APRÈS tableau.js, commun.js, exposants.js et deroule.js du dossier chimie/transformations-deux-sens-tableau.
 *
 * 1. Fractions avec exposants : exposants.js (dossier du cours) écrit d'un bloc toute chaîne qui contient un exposant
 *    (« 10⁻³ ») et ne voit donc pas la notation ⟦num|dén⟧ du kit : « τ = ⟦4,0·10⁻⁵|1,0·10⁻³⟧ » s'écrivait avec ses
 *    crochets. Ici, une chaîne qui contient ⟦ passe d'abord par le découpage en fraction du kit (_texteFractions),
 *    chaque étage étant ensuite écrit par la chaîne normale (exposants, indices, charges). Rien de modifié dans les
 *    fichiers partagés ; à reporter dans exposants.js si d'autres pages en ont besoin (signalé dans le rapport).
 */
(function () {
  'use strict';
  const T = window.Tableau; if (!T || T.Craie.__fractionsBanque) return;
  const P = T.Craie.prototype, avant = P.texte;
  P.texte = function (s, x, y, o = {}) {
    s = String(s);
    if (s.includes('⟦') && typeof this._texteFractions === 'function') {
      const conv = typeof window.chim === 'function' ? window.chim(s) : s;   // « 10⁻³ » → « 10^{−3} » : largeurs justes
      return this._texteFractions(conv, x, y, o);
    }
    return avant.call(this, s, x, y, o);
  };
  T.Craie.__fractionsBanque = true;
})();
