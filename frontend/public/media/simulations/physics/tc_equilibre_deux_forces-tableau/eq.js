/*
 * Commun aux simulations du cours « Équilibre d'un corps solide soumis à deux forces : applications » (Tronc Commun
 * Sciences, option française, physique), 29 novembre 2026. Contrat (moments, repères de chaque vue) :
 * docs/tcf/ARCHITECTURE_tc_phys_equilibre_deux_forces.md.
 *
 * Les pages chargent, dans l'ordre : shared/tableau/tableau.js, shared/lexique/lexique-physique.js, lexique-maths.js,
 * physics/tc_mouvement_inertie-tableau/commun.js (la scène à moments, le panneau d'écriture, les vecteurs à la craie, les
 * objets peints du cours mouvement : UN SEUL DESSIN par objet dans les deux cours de mécanique), puis ce fichier.
 * Les objets nés ici (potence, fil, crochet, ressort, dynamomètre vertical, masse marquée, plaque, récipient d'eau, plan
 * incliné, bloc de bois) sont dans Lexique.physique.mecanique (fiche docs/lexique-visuel/mecanique.md).
 * Couleurs : P⃗ rouge · T⃗ orange (fil, ressort) · F⃗ violet (dynamomètre, main) · R⃗ bleu (R⃗_N et f⃗ en bleu pointillé) ·
 * poussée d'Archimède F⃗_A cyan · G point rose. Craie : titres jaune, données blanc, résultats et conclusions vert, pièges rose.
 */
(function () {
  'use strict';
  const M = window.Mvt, LM = window.Lexique.physique.mecanique, ME = window.Lexique.physique.MECANIQUE;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rot = (p, c, a) => { const dx = p[0] - c[0], dy = p[1] - c[1], co = Math.cos(a), si = Math.sin(a); return [c[0] + dx * co - dy * si, c[1] + dx * si + dy * co]; };
  const lerp = (a, b, f) => a + (b - a) * f;
  const fr = v => String(v).replace('.', ',');

  /** Un dynamomètre horizontal (le même dessin que la vue « compense » du cours mouvement), crochet en (xc, y), corps vers `sens`. */
  function dynamometreH(g, xc, y, sens, lu, L = 170) {
    const h = 32, x0 = sens > 0 ? xc + 16 : xc - 16 - L;
    g.save();
    M.P.ombre(g, () => { const gr = g.createLinearGradient(0, y - h / 2, 0, y + h / 2); gr.addColorStop(0, 'rgba(226,232,240,.95)'); gr.addColorStop(.5, 'rgba(148,163,184,.9)'); gr.addColorStop(1, 'rgba(71,85,105,.95)'); g.fillStyle = gr; g.beginPath(); g.roundRect(x0, y - h / 2, L, h, 8); g.fill(); }, 6);
    g.fillStyle = 'rgba(15,23,42,.85)'; g.fillRect(x0 + 16, y - 9, L - 32, 18);
    g.strokeStyle = '#e2e8f0'; g.lineWidth = 1; g.fillStyle = '#e2e8f0'; g.font = '700 11px sans-serif'; g.textAlign = 'center';
    for (let k = 0; k <= 5; k++) { const xx = sens > 0 ? x0 + 20 + k * (L - 40) / 5 : x0 + L - 20 - k * (L - 40) / 5; g.beginPath(); g.moveTo(xx, y - 9); g.lineTo(xx, y - 3); g.stroke(); g.fillText(String(k), xx, y + 8); }
    const xi = sens > 0 ? x0 + 20 + lu * (L - 40) / 5 : x0 + L - 20 - lu * (L - 40) / 5;
    g.strokeStyle = '#f87171'; g.lineWidth = 3; g.beginPath(); g.moveTo(xi, y - 10); g.lineTo(xi, y + 10); g.stroke();
    g.strokeStyle = '#94a3b8'; g.lineWidth = 3; g.beginPath(); g.moveTo(xc + sens * 4, y); g.lineTo(sens > 0 ? x0 : x0 + L, y); g.stroke();
    // l'attache fixe (une cheville vissée dans la table)
    const xp = sens > 0 ? x0 + L + 14 : x0 - 14;
    g.strokeStyle = '#94a3b8'; g.lineWidth = 3; g.beginPath(); g.moveTo(sens > 0 ? x0 + L : x0, y); g.lineTo(xp, y); g.stroke();
    LM.boule(g, xp, y, 8, '#f1f5f9', '#64748b', '#1e293b');
    g.restore();
  }
  /** Une petite étiquette de valeur sous un appareil (« 3 N »), allumée si `vive`. */
  function valeur(c, s, x, y, o = {}) { c.texte(s, x, y, Object.assign({ couleur: 'blanc', taille: 22, gras: true, align: 'center' }, o)); }

  window.Eq = { M, LM, ME, TAU, clamp, rot, lerp, fr, dynamometreH, valeur };
})();
