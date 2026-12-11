/*
 * Téléphone en paysage (décembre 2026, « plus de réalisme » du cours RC) : sur un cadre peu haut (canvas de moins de
 * 420 px CSS de haut, téléphone ≈ 724 × 350), les PHRASES écrites à la craie (cinq mots ou plus, même règle que le mode
 * compact de commun.js, qui ne se déclenche que sous 700 × 250 px) se taisent : la voix les dit. Les étiquettes, les
 * valeurs et les formules restent (15 px au moins à l'écran : plancher de commun.js). Le dessin restant est agrandi par
 * la caméra de commun.js (Scene(…, { camera })) et remplit la scène.
 * Usage : RCTelephone(scene) une fois la scène créée (sans effet au second appel) ; RCTelephone.actif(craie) → booléen.
 * Une phrase à garder sur téléphone : { garder: true } (ou { encadre: … }).
 */
(function () {
  'use strict';
  const prose = s => (String(s).replace(/⟦[^⟧]*⟧|[_^]\{[^}]*\}|[_^]\S/g, ' ').match(/[A-Za-zÀ-ÿœ’']{2,}/g) || []).length >= 5;
  const actif = c => c.H > 1 && c.H < 420 && c.tailleMin > 0;
  function RCTelephone(scene) {
    const craie = scene.craie;
    if (!craie || craie.__telephone) return;
    craie.__telephone = true;
    const texte = craie.texte;
    craie.texte = function (s, x, y, o = {}) {
      if (!o.__ligne && !o.garder && !o.encadre && actif(this) && prose(s)) return this;
      return texte.call(this, s, x, y, o);
    };
  }
  RCTelephone.actif = actif;
  RCTelephone.prose = prose;
  window.RCTelephone = RCTelephone;
})();
