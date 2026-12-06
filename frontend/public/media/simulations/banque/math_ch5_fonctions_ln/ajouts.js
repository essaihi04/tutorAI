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

  window.LnAjouts = { courbeFine, segmentAxe, promenade, ligneH };
})();

/*
 * LnNational (06/12/2026) — aides des pages « national-*.html » de ce cours (scènes des explications du national) :
 *   LnNational.cadreVert(c, s, x, y, t, coul)      résultat écrit dans un encadré vert (charte : résultat = vert)
 *   LnNational.morceaux(c, x, y, liste, t)         écrit une ligne en morceaux ([texte, couleur] ou texte) ; renvoie leurs boîtes
 *   LnNational.lueur(c, b, coul, n)                allume un morceau (fond doux + cadre) ; n : son numéro écrit au-dessus (on compte)
 *   LnNational.barrer(c, b, coul)                  barre un morceau (remplacé ensuite par sa valeur)
 *   LnNational.clignote(K, c, x, y, w, h, duree, coul)   une case qui clignote pendant `duree` s (temps réservé)
 *   LnNational.pointe(c, x, y, r, coul)            point peint plus gros (le point M qui glisse)
 */
(function () {
  'use strict';
  /* taille réellement écrite : le kit relève l'écriture au plancher du petit écran (c.tailleMin / c.echelle) */
  const reelle = (c, t) => (c.echelle && c.tailleMin ? Math.max(t, c.tailleMin / c.echelle) : t);
  function cadreVert(c, s, x, y, t = 20, coul = 'vert') {
    c.texte(s, x, y, { couleur: coul, taille: t });
    const frac = String(s).includes('⟦'), te = reelle(c, t);
    const h = frac ? te * 2.3 : te + 14, haut = frac ? y - te * 1.55 : y - te - 4;
    c.rect(x - 8, haut, c.largeurTexte(s, te) + 18, h, { couleur: coul, arrondi: 6, largeur: 1.6 });
  }
  function boite(c, s, x, y, t) {
    const frac = String(s).includes('⟦'), te = reelle(c, t);
    return { s, x, y, t: te, w: c.largeurTexte(s, te), haut: frac ? y - te * 1.45 : y - te - 1, bas: frac ? y + te * .78 : y + te * .32 };
  }
  function morceaux(c, x, y, liste, t = 19) {
    const out = [];
    for (const m of liste) {
      const [s, coul] = Array.isArray(m) ? m : [m, 'blanc'];
      const b = boite(c, s, x, y, t);
      c.texte(s, x, y, { couleur: coul, taille: t });
      out.push(b); x += b.w;
    }
    return out;
  }
  /* b : une boîte de morceaux(), ou une liste de boîtes voisines allumées ensemble ; le texte est réécrit dans la couleur */
  function lueur(c, b, coul = 'jaune', n = null) {
    const L = [].concat(b), larg = (s, t) => (s ? c.largeurTexte(s, t) : 0);
    const a = L[0], z = L[L.length - 1], sa = String(a.s || ''), sz = String(z.s || '');
    const x0 = a.x + larg(sa.slice(0, sa.length - sa.trimStart().length), a.t);
    const x1 = z.x + z.w - larg(sz.slice(sz.trimEnd().length), z.t);
    const haut = Math.min(...L.map((q) => q.haut)), bas = Math.max(...L.map((q) => q.bas));
    c.rect(x0 - 3, haut - 3, x1 - x0 + 6, bas - haut + 6, { couleur: coul, fond: coul, fondAlpha: .1, arrondi: 6, largeur: 1.4 });
    for (const q of L) if (q.s) c.texte(q.s, q.x, q.y, { couleur: coul, taille: q.t, duree: .05 });
    if (n != null) c.texte(String(n), (x0 + x1) / 2, haut - 8, { couleur: coul, taille: 15, align: 'center' });
  }
  function barrer(c, b, coul = 'rose') {
    c.ligne(b.x - 2, (b.haut + b.bas) / 2 + 2, b.x + b.w + 2, (b.haut + b.bas) / 2 - 2, { couleur: coul, largeur: 2.4 });
  }
  function clignote(K, c, x, y, w, h, duree = 1.6, coul = 'jaune') {
    K.anime(duree, (p) => {
      const a = .25 + .7 * Math.abs(Math.sin(p * Math.PI * 4));
      c.rect(x, y, w, h, { couleur: coul, alpha: a, fond: coul, fondAlpha: .1 + .2 * a, arrondi: 4, largeur: 2 });
    });
  }
  function pointe(c, x, y, r = 6, coul = 'jaune') {
    const ctx = c.ctx; ctx.save(); ctx.globalAlpha = .28; ctx.fillStyle = c.couleur(coul);
    ctx.beginPath(); ctx.arc(x, y, r * 2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    c.point(x, y, r, coul);
  }
  window.LnNational = { cadreVert, morceaux, lueur, barrer, clignote, pointe };
})();
