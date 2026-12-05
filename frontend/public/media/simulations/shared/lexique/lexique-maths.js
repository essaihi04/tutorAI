/*
 * LEXIQUE VISUEL COMMUN — MATHS (18 novembre 2026 ; skill simulations-au-tableau règle 15). Fiche : docs/lexique-visuel/maths.md.
 * En maths les « objets » sont des rôles : une couleur de craie par rôle, la même dans les six cours (limites, dérivation,
 * suites, primitives, ln, complexes). La voix des cours de maths ne nomme aucune couleur.
 *
 *   <script src="/media/simulations/shared/lexique/lexique-maths.js"></script>
 *   const R = Lexique.maths.ROLES;                       // R.courbe → 'cyan', R.tangente → 'orange'…
 *   Lexique.maths.tangente(c, G, x0, y0, pente, { demi }) // segment de tangente centré sur le point (craie orange)
 *   Lexique.maths.asymptote(c, G, { x } | { y } | { a, b }) // droite en pointillé blanc sur tout le repère
 *   Lexique.maths.plan(c, K, o) / vecNom / arc / codage   // plan complexe : u⃗ v⃗, nom fléché, angle orienté, codage
 *   (G : le repère de MathsTableau, avec G.X(x), G.Y(y), G.xmin, G.xmax, G.ymin, G.ymax, G.w, G.h.)
 */
(function () {
  'use strict';
  window.Lexique = window.Lexique || {};
  if (window.Lexique.maths) return;

  /* Les rôles (couleurs de la craie du kit : blanc, cyan, jaune, vert, violet, orange, bleu, rouge, rose, faible). */
  const ROLES = {
    axes: 'faible',            // repère, graduations, projections (pointillé faible)
    courbe: 'cyan',            // la courbe C_f (une deuxième courbe : violet ; C_g, C_F : vert si on compare)
    courbe2: 'violet',
    point: 'jaune',            // un point placé, M, A, l'image lue (K.rond)
    tangente: 'orange',        // tangente, demi-tangente, triangle de pente (jamais la couleur d'un point)
    asymptote: 'blanc',        // droite asymptote : pointillé blanc [8, 6]
    positif: 'vert',           // signe +, f > 0, croissante (flèche montante), zone au-dessus
    negatif: 'rouge',          // signe −, f < 0, décroissante (flèche descendante), zone au-dessous
    zone: 'cyan',              // aire / bande sous une courbe (remplissage léger, alpha ≈ .16)
    resultat: 'jaune',         // formule ou résultat encadré
    piege: 'orange',           // ce qu'il faut retenir comme piège (fiches bilan)
  };
  const POINTILLE_ASYMPTOTE = [8, 6];

  /** Segment de tangente au point (x0, y0) de pente `pente` (coordonnées du repère), demi-longueur `demi` px (42 par défaut). */
  function tangente(c, G, x0, y0, pente, o = {}) {
    const sx = G.w / (G.xmax - G.xmin), sy = G.h / (G.ymax - G.ymin);
    let dx = 1, dy = -pente * sy / sx; const n = Math.hypot(dx, dy); dx /= n; dy /= n;
    const X = G.X(x0), Y = G.Y(y0), L = o.demi ?? 42, s1 = o.seulementDroite ? 0 : -L, s2 = o.seulementGauche ? 0 : L;
    c.ligne(X + dx * s1, Y + dy * s1, X + dx * s2, Y + dy * s2, { couleur: o.couleur ?? ROLES.tangente, largeur: o.largeur ?? 2.4 });
  }
  /** Asymptote : verticale { x }, horizontale { y } ou oblique { a, b } (y = a·x + b), en pointillé blanc sur tout le repère. */
  function asymptote(c, G, d, o = {}) {
    const st = { couleur: o.couleur ?? ROLES.asymptote, largeur: o.largeur ?? 2, pointille: POINTILLE_ASYMPTOTE };
    if (d.x != null) c.ligne(G.X(d.x), G.Y(G.ymax), G.X(d.x), G.Y(G.ymin), st);
    else if (d.y != null) c.ligne(G.X(G.xmin), G.Y(d.y), G.X(G.xmax), G.Y(d.y), st);
    else c.ligne(G.X(G.xmin), G.Y(d.a * G.xmin + d.b), G.X(G.xmax), G.Y(d.a * G.xmax + d.b), st);
  }
  /** La couleur d'un signe (« + », « − », « 0 ») dans un tableau de signes ou de variations. */
  const couleurSigne = s => (s === '+' ? ROLES.positif : s === '−' || s === '-' ? ROLES.negatif : ROLES.point);


  /* ── Plan complexe (versé le 5 décembre 2026 depuis la banque math_ch6 ; mêmes dessins que maths/operations-formes-tableau) :
   *    nom de vecteur fléché, plan orthonormé (O, u⃗, v⃗, axe réel, axe imaginaire), arc d'angle orienté, codage de longueurs.
   *    K : MathsTableau (K.axes) ; G : le repère qu'il renvoie. ── */
  /* Nom de vecteur : la lettre et une petite flèche dessinée au-dessus. */
  function vecNom(c, s, x, y, t = 16, couleur = 'blanc', align = 'center') {
    const w = c.largeurTexte(s, t), xm = align === 'center' ? x : align === 'right' ? x - w / 2 : x + w / 2;
    c.texte(s, x, y, { couleur, taille: t, align });
    const yh = y - t * (/[A-Z]/.test(s) ? .9 : .72);
    c.fleche(xm - w / 2 - 1, yh, xm + w / 2 + 3, yh, { couleur, largeur: 1.2, tete: 4, duree: .06 });
  }
  /* Plan complexe orthonormé : axes, O, vecteurs u et v, « axe réel », « axe imaginaire ». */
  function plan(c, K, o) {
    const G = K.axes({ nomx: '', nomy: '', ...o });
    const U = G.X(1) - G.X(0), x0 = G.X(0), y0 = G.Y(0);
    c.fleche(x0, y0, x0 + U, y0, { couleur: 'cyan', largeur: 2.2, tete: 7 });
    c.fleche(x0, y0, x0, y0 - U, { couleur: 'cyan', largeur: 2.2, tete: 7 });
    vecNom(c, 'u', x0 + U / 2, y0 + 19, 16, 'cyan');
    vecNom(c, 'v', x0 - 12, y0 - U / 2 + 5, 16, 'cyan');
    if (o.legendes !== false) {
      c.texte('axe réel', G.x0 + G.w + 12, y0 + 38, { couleur: 'faible', taille: 15, align: 'right' });
      c.texte('axe imaginaire', x0 + 8, G.y0 - 2, { couleur: 'faible', taille: 15 });
    }
    return G;
  }
  const pol = (G, r, a) => [G.X(r * Math.cos(a)), G.Y(r * Math.sin(a))];
  /* Arc d’angle ORIENTÉ de a0 à a1 (radians, sens direct), rayon r (unités du plan), centre (cx, cy) en unités
   * (O par défaut), pointe de flèche à l’arrivée. */
  function arc(c, G, r, a0, a1, o = {}) {
    const cx = G.X(o.cx || 0), cy = G.Y(o.cy || 0), U = G.X(1) - G.X(0), R = r * U, d = a1 - a0;
    if (Math.abs(d) < 1e-3) return;
    const n = Math.max(6, Math.ceil(Math.abs(d) * R / 5)), pts = [];
    for (let i = 0; i <= n; i++) { const a = a0 + d * i / n; pts.push([cx + R * Math.cos(a), cy - R * Math.sin(a)]); }
    const opt = { couleur: o.couleur || 'jaune', largeur: o.largeur ?? 2.2, tremble: .3, duree: o.duree };
    c.trait(pts, opt);
    if (o.tete === 0) return;
    const [xa, ya] = pts[n], [xb, yb] = pts[n - 1], th = Math.atan2(ya - yb, xa - xb), t = o.tete ?? 8;
    c.trait([[xa - t * Math.cos(th - .5), ya - t * Math.sin(th - .5)], [xa, ya], [xa - t * Math.cos(th + .5), ya - t * Math.sin(th + .5)]], { ...opt, duree: .08 });
  }
  /* Petit trait de codage (longueurs égales) au milieu d’un segment, n traits. */
  function codage(c, x1, y1, x2, y2, n = 1, couleur = 'jaune') {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, L = Math.hypot(x2 - x1, y2 - y1) || 1;
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy, ny = ux;
    for (let k = 0; k < n; k++) {
      const d = (k - (n - 1) / 2) * 6, cx = mx + ux * d, cy = my + uy * d;
      c.ligne(cx - nx * 8 - ux * 3, cy - ny * 8 - uy * 3, cx + nx * 8 + ux * 3, cy + ny * 8 + uy * 3, { couleur, largeur: 2, duree: .05 });
    }
  }
  window.Lexique.maths = { ROLES, POINTILLE_ASYMPTOTE, tangente, asymptote, couleurSigne, vecNom, plan, pol, arc, codage };
})();
