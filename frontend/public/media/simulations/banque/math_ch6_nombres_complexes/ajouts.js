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

/*
 * Ajout du 6 décembre 2026 : aides des pages « national-20xx » (explications du national, semestre 1). Expose window.NCN.
 * Rien de ce qui précède n'est modifié.
 *   NCN.ecrire(c, morceaux, x, y, {taille, couleur, align})  une ligne en morceaux : 'texte' ou ['texte', couleur] ;
 *       '→AB' = nom de vecteur fléché ; une lettre suivie de U+0304 (c̄, z̄) reçoit une barre DESSINÉE. Renvoie {x0, x1, pos}.
 *   NCN.cadre(c, morceaux, x, y, {taille, couleur:'vert', frac})   la même ligne dans un encadré (résultat).
 *   NCN.nommer(c, G, nom, [x, y], dx, dy, couleur)   point du plan et son nom.
 *   NCN.seg / NCN.vec (c, G, p, q, o)                segment / flèche entre deux points du plan.
 *   NCN.angleDroit(c, G, S, P, Q, couleur)           petit carré de l'angle droit en S.
 *   NCN.clignote(c, K, x, y, w, h, couleur, duree)   un rectangle lumineux qui clignote derrière l'écriture (temps réservé).
 *   NCN.numero(c, n, x, y, couleur)                  numéro cerclé (compter en allumant).
 *   NCN.barrer(c, x, y, w, taille)                   trait rose sur un terme remplacé (il reste visible).
 */
(function () {
  'use strict';
  const MT = window.MathsTableau, { vecNom } = window.Lexique.maths, BARRE = '̄';
  const net = (s) => String(s).split(BARRE).join('');
  function W(c, s, t) {
    s = String(s);
    if (s.startsWith('→')) return c._largeur(s.slice(1), t) + 3;
    s = net(s);
    return s.includes('⟦') ? c.largeurTexte(s, t) : c._largeur(s, t);
  }
  function ecrire(c, parts, x, y, o = {}) {
    const t = o.taille ?? 18, coul = o.couleur || 'blanc';
    if (!Array.isArray(parts)) parts = [parts];
    const L = parts.map((p) => (Array.isArray(p) ? [p[0], p[1] || coul] : [p, coul]));
    const total = L.reduce((w, [s]) => w + W(c, s, t), 0);
    let px = o.align === 'center' ? x - total / 2 : o.align === 'right' ? x - total : x;
    const x0 = px, pos = [];
    for (const [s, cl] of L) {
      const w = W(c, s, t);
      if (s.startsWith('→')) vecNom(c, s.slice(1), px, y, t, cl, 'left');
      else if (s.includes(BARRE)) {
        const barres = []; let n = '';
        for (const ch of s) { if (ch === BARRE) { if (n) barres.push(n.length - 1); } else n += ch; }
        c.texte(n, px, y, { couleur: cl, taille: t });
        for (const i of barres) {
          const bx = px + c._largeur(n.slice(0, i), t), bw = c._largeur(n[i], t);
          c.ligne(bx + bw * .08, y - t * .68, bx + bw * .92, y - t * .68, { couleur: cl, largeur: 1.8, duree: .08, tremble: .3 });
        }
      } else c.texte(s, px, y, { couleur: cl, taille: t });
      pos.push({ x: px, w }); px += w;
    }
    return { x0, x1: px, pos };
  }
  function cadre(c, parts, x, y, o = {}) {
    const t = o.taille ?? 20, coul = o.couleur || 'vert';
    if (!Array.isArray(parts)) parts = [parts];
    const r = ecrire(c, parts.map((p) => (Array.isArray(p) ? p : [p, coul])), x, y, { taille: t, couleur: coul, align: o.align });
    const h = o.frac ? t * 2.3 : t + 14, top = o.frac ? y - t * 1.45 : y - t - 4;
    c.rect(r.x0 - 9, top, r.x1 - r.x0 + 18, h, { couleur: coul, arrondi: 6, largeur: 1.6 });
    return r;
  }
  function nommer(c, G, nom, [x, y], dx = 8, dy = -10, coul = 'jaune', taille = 18) {
    c.point(G.X(x), G.Y(y), 5, coul);
    if (nom) c.texte(nom, G.X(x) + dx, G.Y(y) + dy, { couleur: coul, taille });
  }
  const seg = (c, G, p, q, o) => c.ligne(G.X(p[0]), G.Y(p[1]), G.X(q[0]), G.Y(q[1]), o);
  const vec = (c, G, p, q, o) => c.fleche(G.X(p[0]), G.Y(p[1]), G.X(q[0]), G.Y(q[1]), o);
  function angleDroit(c, G, S, P, Q, coul = 'jaune', s = 13) {
    const sx = G.X(S[0]), sy = G.Y(S[1]);
    const u = [G.X(P[0]) - sx, G.Y(P[1]) - sy], v = [G.X(Q[0]) - sx, G.Y(Q[1]) - sy];
    const nu = Math.hypot(...u), nv = Math.hypot(...v);
    const a = [u[0] / nu * s, u[1] / nu * s], b = [v[0] / nv * s, v[1] / nv * s];
    c.trait([[sx + a[0], sy + a[1]], [sx + a[0] + b[0], sy + a[1] + b[1]], [sx + b[0], sy + b[1]]], { couleur: coul, largeur: 2, duree: .15 });
  }
  function clignote(c, K, x, y, w, h, coul = 'jaune', duree = 1.2, fois = 3) {
    const pts = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    K.anime(duree, (p) => { const a = .42 * Math.abs(Math.sin(fois * Math.PI * p)); if (a > .01) MT.remplir(c, pts, { couleur: coul, alpha: a }); });
  }
  function numero(c, n, x, y, coul = 'jaune') {
    // pastille sombre dessous : le numéro reste lisible même posé sur un trait
    const t = c.t, avant = c.cur;
    if (!Number.isFinite(t) || t > avant) {
      const pts = []; for (let i = 0; i < 24; i++) pts.push([x + 11 * Math.cos(i / 24 * Math.PI * 2), y - 6 + 11 * Math.sin(i / 24 * Math.PI * 2)]);
      MT.remplir(c, pts, { couleur: '#173a2e', alpha: .97, dessus: true });
    }
    c.cercle(x, y - 6, 11, { couleur: coul, largeur: 1.5, duree: .12 });
    c.texte(String(n), x, y, { couleur: coul, taille: 16, align: 'center', duree: .08 });
  }
  function barrer(c, x, y, w, t = 18) { c.ligne(x - 2, y - t * .3 + 4, x + w + 2, y - t * .3 - 4, { couleur: 'rose', largeur: 2.4, duree: .15 }); }
  window.NCN = { ecrire, cadre, nommer, seg, vec, angleDroit, clignote, numero, barrer, largeur: W };
})();
