/*
 * LnAjouts — petites aides locales des pages de la banque du cours « Fonctions logarithmiques » (math_ch5_fonctions_ln,
 * banque des visuels, 04/12/2026). Elles n'existent ni dans le kit (maths-tableau.js) ni dans le lexique (lexique-maths.js),
 * qu'on ne modifie pas ; les couleurs restent celles de Lexique.maths.ROLES.
 *
 *   LnAjouts.courbeFine(c, G, f, a, b, p, { couleur, singulier: 'gauche' | 'droite' | 'deux' })
 *       courbe y = f(x) CALCULÉE, échantillonnée de plus en plus finement vers une borne où f part vers l'infini
 *       (asymptote verticale) : la branche monte ou plonge jusqu'au bord du repère, où elle est coupée net — jamais un pic plat.
 *   LnAjouts.segmentAxe(c, G, x1, x2, couleur)   épais trait coloré sur l'axe des abscisses (une partie de ℝ)
 *   LnAjouts.promenade(c, G, x, y)               le point x sur l'axe, le pointillé vers la courbe et le point (x ; y)
 *   LnAjouts.ligneH(c, G, y, couleur)            droite horizontale y = cte sur toute la largeur du repère
 */
(function () {
  'use strict';
  const MT = () => window.MathsTableau;
  const R = () => (window.Lexique && window.Lexique.maths ? window.Lexique.maths.ROLES : { point: 'jaune', axes: 'faible' });

  function abscisses(a, b, n, singulier) {
    const xs = [];
    for (let i = 0; i <= n; i++) xs.push(a + (b - a) * i / n);
    const L = b - a;
    if (singulier === 'gauche' || singulier === 'deux') for (let k = 1; k <= 60; k++) xs.push(a + L * Math.pow(10, -k / 8));
    if (singulier === 'droite' || singulier === 'deux') for (let k = 1; k <= 60; k++) xs.push(b - L * Math.pow(10, -k / 8));
    return xs.filter((x) => x >= a && x <= b).sort((p, q) => p - q);
  }

  /** Courbe calculée, coupée proprement au bord du repère ; p ∈ [0 ; 1] : tracée de a jusqu'à a + p(b − a). */
  function courbeFine(c, G, f, a, b, p = 1, o = {}) {
    if (p <= 0) return;
    const fin = a + (b - a) * Math.min(1, p);
    const lo = G.ymin, hi = G.ymax;
    const xs = abscisses(a, b, o.n || 240, o.singulier).filter((x) => x <= fin + 1e-12);
    if (p < 1) xs.push(fin);
    const morceaux = [[]];
    let prec = null;
    const bord = (x1, y1, x2, y2) => {   // point où le segment (x1 ; y1) → (x2 ; y2) sort par le haut ou le bas du repère
      const yb = y2 > hi ? hi : lo;
      const t = (yb - y1) / (y2 - y1);
      return [G.X(x1 + (x2 - x1) * t), G.Y(yb)];
    };
    for (const x of xs) {
      const y = f(x), ok = Number.isFinite(y) && y >= lo && y <= hi;
      const cur = morceaux[morceaux.length - 1];
      if (ok) {
        if (!cur.length && prec && Number.isFinite(prec[1])) cur.push(bord(x, y, prec[0], prec[1]));
        cur.push([G.X(x), G.Y(y)]);
      } else if (cur.length) {
        if (prec) cur.push(bord(prec[0], prec[1], x, Number.isFinite(y) ? y : (y > 0 ? 1e9 : -1e9)));
        morceaux.push([]);
      }
      prec = [x, Number.isFinite(y) ? y : (y === Infinity ? 1e9 : -1e9)];
    }
    for (const pts of morceaux) {
      if (pts.length > 1) MT().trace(c, pts, { tremble: .3, couleur: o.couleur || 'cyan', largeur: o.largeur ?? 2.8, pointille: o.pointille });
    }
  }

  function segmentAxe(c, G, x1, x2, couleur) {
    const a = Math.max(G.xmin, Math.min(x1, x2)), b = Math.min(G.xmax, Math.max(x1, x2));
    if (b <= a) return;
    const y0 = G.Y(Math.min(Math.max(0, G.ymin), G.ymax));
    c.trait([[G.X(a), y0], [G.X(b), y0]], { couleur, largeur: 6, tremble: .1 });
  }

  function promenade(c, G, x, y) {
    const y0 = Math.min(Math.max(0, G.ymin), G.ymax);
    const yc = Math.max(G.ymin, Math.min(G.ymax, y));
    c.trait([[G.X(x), G.Y(y0)], [G.X(x), G.Y(yc)]], { couleur: 'blanc', largeur: 1.6, pointille: [5, 5] });
    MT().pastille(c, G.X(x), G.Y(y0), true, 'blanc');
    if (y >= G.ymin && y <= G.ymax) MT().pastille(c, G.X(x), G.Y(y), true, R().point);
    c.texte('x', G.X(x) + 10, G.Y(y0) + (y >= 0 ? 40 : -14), { couleur: 'blanc', taille: 18, align: 'left' });
  }

  function ligneH(c, G, y, couleur, o = {}) {
    c.trait([[G.X(o.x1 ?? G.xmin), G.Y(y)], [G.X(o.x2 ?? G.xmax), G.Y(y)]], { couleur, largeur: o.largeur ?? 2.4, pointille: o.pointille, tremble: .1 });
  }

  /* Fraction et exposant dans le même texte (« ⟦1 − ln x|x²⟧ ») : exposants.js prend la main dès qu'il voit « ² » et
   * n'écrit pas les fractions (les ⟦ | ⟧ restaient affichés). Ici, un texte qui contient ⟦ passe d'abord par l'écriture des
   * fractions du kit, qui rappelle texte() pour chaque morceau : les exposants des morceaux sont alors bien écrits.
   * (Correctif local ; à reporter dans maths/commun/exposants.js.) */
  const T = window.Tableau;
  if (T && T.Craie && !T.Craie.prototype.__lnFractions) {
    const P = T.Craie.prototype, texte = P.texte;
    P.__lnFractions = true;
    P.texte = function (s, x, y, o = {}) {
      s = String(s);
      if (s.includes('⟦') && /[⁻⁰¹²³⁴⁵⁶⁷⁸⁹^]/.test(s) && this._texteFractions) return this._texteFractions(s, x, y, o);
      return texte.call(this, s, x, y, o);
    };
  }

  window.LnAjouts = { courbeFine, segmentAxe, promenade, ligneH };
})();
