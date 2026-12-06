/*
 * Ajouts locaux des pages de la banque du cours math_ch2_derivation_etude_fonctions (04/12/2026).
 * À charger APRÈS tableau.js et exposants.js. Ne modifie pas les fichiers partagés : ce qui manque au kit est complété ici
 * et signalé (à reporter dans shared/tableau/tableau.js ou maths/commun/ si on le généralise).
 *
 * 1. Indice après le prime : « f'_d(1) », « f'_g(1) » (dérivée à droite, à gauche). Le kit ne met en indice qu'après une
 *    lettre ; même complément que la page du cours derivation-tableau/demi-tangentes.html (copie locale, à mutualiser).
 *    Le prime est l'apostrophe droite ' (le ′ U+2032 de la police du tableau ne fait que 2 px).
 */
(function () {
  'use strict';
  const T = window.Tableau; if (!T || T.Craie.__primeIndice) return;
  const C = T.Craie, seg0 = C.segments, tx0 = C.prototype.texte, RE = /('_[dg])/;
  C.__primeIndice = true;
  C.segments = function (s) {
    if (!RE.test(s)) return seg0(s);
    const out = [];
    for (const p of s.split(RE)) { if (RE.test(p)) out.push({ t: "'", sub: false }, { t: p[2], sub: true }); else if (p) out.push(...seg0(p)); }
    return out;
  };
  C.prototype.texte = function (s, x, y, o = {}) {
    s = String(s);
    if (!RE.test(s) || s.includes('⟦')) return tx0.call(this, s, x, y, o);
    let taille = o.taille ?? 18;
    this.ctx.font = `${o.gras ? '700 ' : ''}${taille}px ${T.POLICE}`;
    this._verifierCadre(s.replace(/_/g, ''), x, y, taille, o.align);
    if (this.echelle && this.tailleMin) taille = Math.max(taille, this.tailleMin / this.echelle);
    return this._texteIndices(s, x, y, o, taille);
  };
})();
