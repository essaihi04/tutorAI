/*
 * Banque des visuels — cours math_ch6_nombres_complexes (04/12/2026).
 * Aides des pages de la banque de ce cours. Le plan complexe, le nom de vecteur fléché, l'angle orienté et le codage
 * sont dans le lexique commun (shared/lexique/lexique-maths.js, versés le 5 décembre 2026) ; reste ici l'écriture a + ib.
 * À charger APRÈS maths-tableau.js et lexique-maths.js. Expose window.NC.
 */
(function () {
  'use strict';
  const fr = window.MathsTableau.fr;
  const PI = Math.PI;
  const { vecNom, plan, pol, arc, codage } = window.Lexique.maths;   // plan complexe : dans le lexique commun (5 décembre 2026)
  /* a + ib écrit à la française (valeurs décimales). */
  function cplx(a, b, d = 2) {
    a = +a.toFixed(d); b = +b.toFixed(d);
    if (b === 0) return fr(a, d);
    const ib = (Math.abs(b) === 1 ? '' : fr(Math.abs(b), d)) + 'i';
    if (a === 0) return (b < 0 ? '−' : '') + ib;
    return `${fr(a, d)} ${b < 0 ? '−' : '+'} ${ib}`;
  }
  window.NC = { fr, PI, vecNom, plan, pol, arc, codage, cplx };
})();
