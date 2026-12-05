/*
 * Outils de craie des pages de la banque « math_ch4_primitives » (banque des visuels, 04/12/2026).
 * Rien du lexique ici : seulement la mise en page d'un calcul (morceaux posés à la suite, allumage d'un morceau).
 * Chargé après tableau.js, exposants.js et maths-tableau.js.
 */
(function () {
  'use strict';
  /** Écrit des morceaux à la suite sur la ligne de base y : 'texte' ou { t, couleur, taille }. Renvoie la position de
   *  chaque morceau [{ x, w }] et la fin de la ligne. Les fractions ⟦num|dén⟧ sont mesurées par le kit. */
  function rangee(c, x, y, morceaux, o = {}) {
    const t0 = o.taille || 22, pos = [];
    let px = x;
    for (const m of morceaux) {
      const s = typeof m === 'string' ? m : m.t, t = (m && m.taille) || t0;
      const w = largeur(c, s, t);
      ecrire(c, s, px, y, { couleur: (m && m.couleur) || o.couleur || 'blanc', taille: t });
      pos.push({ x: px, w, t, frac: s.includes('⟦') });
      px += w;
    }
    return { pos, x0: x, x1: px, y, t: t0 };
  }
  /** Lueur douce (rectangle arrondi jaune transparent) autour du morceau i d'une rangée : « allumer » ce que la voix dit. */
  function allumer(c, R, i, j = i, coul = 'rgba(253,224,71,.22)') {
    const a = R.pos[i], b = R.pos[j], haut = a.frac || b.frac ? R.t * 1.35 : R.t * 0.95, bas = a.frac || b.frac ? R.t * 0.75 : R.t * 0.35;
    // peindre : réserve 0,35 s dans l'écriture (un moment de la construction), puis la lueur reste
    MathsTableau.peindre(c, .35, (ctx) => {
      ctx.globalCompositeOperation = 'destination-over'; ctx.fillStyle = coul; ctx.beginPath();
      ctx.roundRect(a.x - 6, R.y - haut - 4, b.x + b.w - a.x + 12, haut + bas + 10, 8); ctx.fill();
    });
  }
  /** Cadre de craie autour d'une rangée (résultat : vert). */
  function encadrer(c, R, coul = 'vert', m = 9) {
    const frac = R.pos.some((p) => p.frac), haut = frac ? R.t * 1.4 : R.t, bas = frac ? R.t * .8 : R.t * .4;
    c.rect(R.x0 - m, R.y - haut - 6, R.x1 - R.x0 + 2 * m, haut + bas + 12, { couleur: coul, arrondi: 8, largeur: 1.8 });
  }
  /** Coche verte. */
  function coche(c, x, y) { c.trait([[x, y - 9], [x + 6, y - 1], [x + 19, y - 19]], { couleur: 'vert', largeur: 3, tremble: .4 }); }
  /** Croix rose (méthode fausse). */
  function croix(c, x, y, r = 10) { c.ligne(x - r, y - r, x + r, y + r, { couleur: 'rose', largeur: 3 }); c.ligne(x + r, y - r, x - r, y + r, { couleur: 'rose', largeur: 3 }); }
  /* Exposants ET fractions dans une même chaîne : le module partagé exposants.js prend la chaîne entière dès qu'elle
   * contient un exposant (²) et n'écrit plus les fractions ⟦num|dén⟧ (elles sortaient en clair : « ⟦1|x²⟧ »). On découpe
   * donc la chaîne en morceaux (texte / fraction) écrits l'un après l'autre. À signaler : à corriger dans exposants.js. */
  const SUP = /[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]/;
  function morceaux(s) { return String(s).split(/(⟦[^⟧]*⟧)/).filter(Boolean); }
  function largeur(c, s, t) { return morceaux(s).reduce((w, m) => w + c.largeurTexte(m, t), 0); }
  function ecrire(c, s, x, y, o = {}) {
    s = String(s);
    if (!(s.includes('⟦') && SUP.test(s))) return c.texte(s, x, y, o);
    const t = o.taille || 18, ms = morceaux(s), tot = largeur(c, s, t);
    let px = o.align === 'center' ? x - tot / 2 : o.align === 'right' ? x - tot : x;
    for (const m of ms) { c.texte(m, px, y, { ...o, align: 'left', max: undefined }); px += c.largeurTexte(m, t); }
    return c;
  }
  window.BanquePrim = { rangee, allumer, encadrer, coche, croix, ecrire, largeur };
})();
