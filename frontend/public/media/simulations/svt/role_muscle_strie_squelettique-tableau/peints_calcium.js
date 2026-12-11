/*
 * Objets peints des pages myofibrille.html et calcium_libere.html (cours « Rôle du muscle strié squelettique »,
 * 11 décembre 2026). Canvas brut, à appeler dans craie.direct, AVANT la craie (règle 32 du professeur).
 * Ce qui existe au lexique est pris au lexique : la myofibrille est l'électronographie de filaments.js (Filaments.electro,
 * bandes sombres A, claires I, stries Z) teintée rose comme la fibre du lexique ; le cadran est Lexique.physique.cadran.
 *   PeintsCalcium.myofibrille(ctx, x0, yc, h, n, Ls, k, o) : myofibrille horizontale de n sarcomères de Ls µm (k px/µm),
 *       bout gauche en x0 ; renvoie { x0, x1, w, X } (les sarcomères se resserrent quand Ls baisse).
 *   PeintsCalcium.capteur(ctx, x, yHaut, f, o) : capteur de tension (cadran à aiguille, f de 0 à 1, et corps du capteur) ;
 *       renvoie le point d'accroche de sa lame { x, y }.
 *   PeintsCalcium.ecran(ctx, x, y, w, h) : écran d'enregistreur (cadre, verre sombre, quadrillage).
 *   PeintsCalcium.stylet(ctx, x, y, couleur) : le spot lumineux qui écrit la courbe.
 */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const chemin = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

  function myofibrille(ctx, x0, yc, h, n, Ls, k, o = {}) {
    const F = window.Filaments, nn = (n - 1) / 2, G = F.geoPeriodique(Ls, nn), w = n * Ls * k, xc = x0 + w / 2, X = u => xc + u * k, y0 = yc - h / 2;
    const a = o.alpha ?? 1;
    if (a <= 0) return { x0, x1: x0 + w, w, X };
    ctx.save(); ctx.globalAlpha *= a;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 7; ctx.shadowOffsetY = 3; ctx.fillStyle = '#8a3346'; chemin(ctx, x0, y0, w, h, h / 2); ctx.fill(); ctx.restore();
    chemin(ctx, x0, y0, w, h, h / 2); ctx.clip();
    F.electro(ctx, x0, x0 + w, y0, h, G, X, { alpha: a });
    // teinte rose de la fibre du lexique : bandes sombres (A) rose foncé, bandes claires (I) rose pâle, stries Z sombres
    ctx.globalAlpha = a; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = o.teinte || '#ff9db3'; ctx.fillRect(x0, y0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
    g.addColorStop(0, 'rgba(255,255,255,.30)'); g.addColorStop(.32, 'rgba(255,255,255,0)'); g.addColorStop(.78, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(70,0,25,.35)');
    ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
    ctx.restore();
    return { x0, x1: x0 + w, w, X };
  }

  /** Capteur de tension : cadran à aiguille (lexique physique) posé sur le corps métallique du capteur ; lame en dessous. */
  function capteur(ctx, x, yHaut, f, o = {}) {
    const r = o.r ?? 30, cy = yHaut + r + 4, yb = cy + r + 6, hb = o.hCorps ?? 32;
    // corps du capteur (cylindre d'acier) et sa vis
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
    const g = ctx.createLinearGradient(x - 15, 0, x + 15, 0);
    g.addColorStop(0, '#475569'); g.addColorStop(.35, '#e2e8f0'); g.addColorStop(.6, '#94a3b8'); g.addColorStop(1, '#334155');
    ctx.fillStyle = g; chemin(ctx, x - 15, yb, 30, hb, 5); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = 'rgba(15,23,42,.55)'; ctx.fillRect(x - 15, yb + hb * .3, 30, 2); ctx.fillRect(x - 15, yb + hb * .62, 30, 2);
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(x, yb + hb - 2, 3.4, 0, TAU); ctx.fill();
    // le câble qui part vers l'enregistreur
    if (o.cable) {
      ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(x + 15, yb + hb * .45);
      ctx.bezierCurveTo(o.cable[0] - 40, yb + hb * .45, o.cable[0] - 30, o.cable[1], o.cable[0], o.cable[1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(148,163,184,.5)'; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.restore();
    window.Lexique.physique.cadran(ctx, x, cy, r, f, '');
    return { x, y: yb + hb, dial: { x, y: cy, r } };
  }

  /** Écran d'enregistreur : cadre gris, verre sombre bleuté, quadrillage discret. */
  function ecran(ctx, x, y, w, h) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    const gb = ctx.createLinearGradient(x, y, x, y + h); gb.addColorStop(0, '#4b5563'); gb.addColorStop(1, '#1f2937');
    ctx.fillStyle = gb; chemin(ctx, x, y, w, h, 10); ctx.fill();
    ctx.shadowColor = 'transparent';
    const gv = ctx.createLinearGradient(x, y, x + w, y + h); gv.addColorStop(0, '#0b1a2b'); gv.addColorStop(1, '#06101c');
    ctx.fillStyle = gv; chemin(ctx, x + 7, y + 7, w - 14, h - 14, 6); ctx.fill();
    ctx.save(); chemin(ctx, x + 7, y + 7, w - 14, h - 14, 6); ctx.clip();
    ctx.strokeStyle = 'rgba(56,189,248,.08)'; ctx.lineWidth = 1;
    for (let gx = x + 7; gx < x + w; gx += 22) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke(); }
    for (let gy = y + 7; gy < y + h; gy += 22) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
    const gr = ctx.createLinearGradient(x, y, x + w * .6, y + h * .5); gr.addColorStop(0, 'rgba(255,255,255,.07)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gr; ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1; chemin(ctx, x + .5, y + .5, w - 1, h - 1, 10); ctx.stroke();
    ctx.restore();
  }

  /** Spot lumineux au bout de la courbe (le stylet de l'enregistreur). */
  function stylet(ctx, x, y, couleur = '#22d3ee') {
    ctx.save(); ctx.shadowColor = couleur; ctx.shadowBlur = 12; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x, y, 3.6, 0, TAU); ctx.fill();
    ctx.shadowBlur = 0; ctx.strokeStyle = couleur; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, 6.5, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  /** Une courbe lumineuse (liste de points), d'un trait, avec un halo de sa couleur. */
  function trace(ctx, pts, couleur, largeur = 2.6) {
    if (pts.length < 2) return;
    ctx.save(); ctx.strokeStyle = couleur; ctx.lineWidth = largeur; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.shadowColor = couleur; ctx.shadowBlur = 8;
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    ctx.restore();
  }

  window.PeintsCalcium = { myofibrille, capteur, ecran, stylet, trace };
})();
