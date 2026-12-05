/*
 * Petit kit des visuels de la BANQUE de maths (cours limites « lc- », dérivation « der- », suites « sui- ») — 05/12/2026.
 * Chargé après tableau.js → exposants.js → maths-tableau.js. Ne remplace rien du kit : quelques aides de dessin
 * partagées par les pages de ce dossier (courbes EXACTES calculées point par point, point au bord du cadre quand
 * f(x) sort du repère, petit tableau de valeurs, segment de tangente, échantillonnage fin près d'une asymptote).
 */
(function () {
  'use strict';
  const fr = (v, d = 2) => window.MathsTableau.fr(v, d);
  /* Fraction contenant un exposant (« ⟦2|(x − 1)²⟧ ») : exposants.js prend la main dès qu'il voit « ² » et n'écrit plus
   * la fraction. Ici la fraction passe d'abord (le kit écrit ensuite chaque étage avec `texte`, exposants compris). */
  const P = window.Tableau.Craie.prototype;
  if (!P.__fractionsDabord && P._texteFractions) {
    const texte0 = P.texte;
    P.texte = function (s, x, y, o = {}) { return String(s).includes('⟦') ? this._texteFractions(String(s), x, y, o) : texte0.call(this, s, x, y, o); };
    P.__fractionsDabord = true;
  }
  /** Nombre lisible : entier sans virgule, sinon d décimales ; « ≈ » si la valeur affichée est arrondie. */
  function val(v, d = 2) {
    if (!Number.isFinite(v)) return v > 0 ? '+∞' : '−∞';
    const r = +v.toFixed(d);
    return (Math.abs(v - r) < 1e-9 ? '' : '≈ ') + fr(r, d);
  }
  /** Courbe y = f(x) tracée finement (n points : assez pour longer une asymptote verticale jusqu'au bord). */
  function courbe(K, G, f, a, b, o = {}) { return K.courbe(G, f, a, b, { n: 1400, ...o }); }
  function courbePart(K, G, f, a, b, p, o = {}) { return K.courbePart(G, f, a, b, p, { n: 1400, ...o }); }
  /**
   * Le point (x ; f(x)) : posé sur la courbe s'il est dans le repère, sinon une flèche au bord haut (↑) ou bas (↓) à son
   * abscisse, avec son nom. Renvoie [px, py] (là où l'élève l'attrape).
   */
  function point(c, G, x, y, nom, o = {}) {
    const coul = o.couleur || 'jaune', px = G.X(x), dx = o.gauche ? -24 : 10;
    if (y > G.ymax) {
      c.fleche(px, G.y0 + 34, px, G.y0 + 2, { couleur: coul, largeur: 2.4, duree: .01 });
      c.texte(nom, px + (o.gauche ? -22 : 8), G.y0 + 22, { couleur: coul, taille: 17, duree: .01 });
      return [px, G.y0 + 18];
    }
    if (y < G.ymin) {
      c.fleche(px, G.y0 + G.h - 34, px, G.y0 + G.h - 2, { couleur: coul, largeur: 2.4, duree: .01 });
      c.texte(nom, px + (o.gauche ? -22 : 8), G.y0 + G.h - 12, { couleur: coul, taille: 17, duree: .01 });
      return [px, G.y0 + G.h - 18];
    }
    const py = G.Y(y);
    c.point(px, py, 5.5, coul);
    c.texte(nom, px + dx, py - 10, { couleur: coul, taille: 17, duree: .01 });
    return [px, py];
  }
  /** Où l'élève attrape le point (mêmes règles que `point`, sans dessiner). */
  function prise(G, x, y) { return [G.X(x), y > G.ymax ? G.y0 + 18 : y < G.ymin ? G.y0 + G.h - 18 : G.Y(y)]; }
  /**
   * Petit tableau de valeurs à la craie. T = { x, y (ligne de base de la 1re ligne), lw (colonne des titres), cw, ih,
   * titres: ['x', 'f(x)'] } ; colonnes : [[v1, v2], …] (chaînes) ; couleurs : par colonne (facultatif).
   */
  function tableau(c, T, colonnes, o = {}) {
    const n = colonnes.length, W = T.lw + n * T.cw;
    if (!o.sansCadre) {
      c.ligne(T.x - 4, T.y + 9, T.x + W + 4, T.y + 9, { couleur: 'faible', largeur: 1.2, duree: .05 });
      c.ligne(T.x + T.lw - 4, T.y - 20, T.x + T.lw - 4, T.y + (T.titres.length - 1) * T.ih + 9, { couleur: 'faible', largeur: 1.2, duree: .05 });
      T.titres.forEach((t, r) => c.texte(t, T.x, T.y + r * T.ih, { couleur: 'blanc', taille: 16, max: T.lw - 8 }));
    }
    colonnes.forEach((col, k) => col.forEach((s, r) => {
      if (s == null) return;
      c.texte(s, T.x + T.lw + (k + .5) * T.cw, T.y + r * T.ih, { couleur: (o.couleurs && o.couleurs[k]) || 'blanc', taille: 16, align: 'center', max: T.cw - 4, duree: o.duree });
    }));
    return T.y + (T.titres.length - 1) * T.ih;
  }
  /** Segment de tangente (orange) au point (x0 ; y0), de pente m, demi-longueur L px ; o.cote : 'droite' | 'gauche'. */
  function tangente(c, G, x0, y0, m, L = 60, o = {}) {
    const sx = G.w / (G.xmax - G.xmin), sy = G.h / (G.ymax - G.ymin);
    let dx = 1, dy = -m * sy / sx; const n = Math.hypot(dx, dy); dx /= n; dy /= n;
    const X = G.X(x0), Y = G.Y(y0), a = o.cote === 'droite' ? 0 : -L, b = o.cote === 'gauche' ? 0 : L;
    c.ligne(X + dx * a, Y + dy * a, X + dx * b, Y + dy * b, { couleur: o.couleur || 'orange', largeur: o.largeur ?? 2.6, duree: o.duree });
  }
  /** Droite y = m·x + p tracée d'un bord à l'autre du repère (bornée en haut et en bas). */
  function droite(c, G, m, p, o = {}) {
    const pts = [];
    for (let i = 0; i <= 200; i++) { const x = G.xmin + (G.xmax - G.xmin) * i / 200, y = m * x + p; if (y >= G.ymin && y <= G.ymax) pts.push([G.X(x), G.Y(y)]); }
    if (pts.length > 1) c.ligne(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1], { couleur: 'blanc', largeur: 2, pointille: [8, 6], ...o });
  }
  /** Asymptote verticale x = a (pointillé blanc, du haut au bas du repère). */
  function verticale(c, G, a, o = {}) { c.ligne(G.X(a), G.y0, G.X(a), G.y0 + G.h, { couleur: 'blanc', largeur: 2, pointille: [8, 6], ...o }); }
  window.BanqueMaths = { fr, val, courbe, courbePart, point, prise, tableau, tangente, droite, verticale };
})();
