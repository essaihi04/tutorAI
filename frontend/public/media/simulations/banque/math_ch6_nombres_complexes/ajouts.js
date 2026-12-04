/*
 * Banque des visuels — cours math_ch6_nombres_complexes (04/12/2026).
 * Aides locales des pages de la banque de ce cours : les mêmes dessins que les pages du cours
 * (maths/operations-formes-tableau : plan complexe, nom de vecteur fléché, angle orienté), recopiés ici
 * parce qu'ils ne sont pas (encore) dans le lexique commun shared/lexique/lexique-maths.js.
 * À charger APRÈS maths-tableau.js. Expose window.NC.
 */
(function () {
  'use strict';
  const fr = window.MathsTableau.fr;
  const PI = Math.PI;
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
