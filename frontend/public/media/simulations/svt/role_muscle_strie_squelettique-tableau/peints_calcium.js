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
 *   PeintsCalcium.fibreRS(ctx, x0, yc, h, n, Ls, k, o) : une fibre musculaire couchée, coupée en long : au milieu une
 *       myofibrille de n sarcomères (Ls µm, k px/µm), au-dessus et au-dessous un sac de réticulum sarcoplasmique (lexique)
 *       par sarcomère, autour le sarcoplasme. o : { alpha, excite (0..1, membrane des sacs), sarco (0..1, le sarcoplasme
 *       s'éclaire), rs (0..1, les sacs s'éclairent) }. Renvoie { x0, x1, W, h, yc, myoH, sacs[{x,y,w,h}], sarco(i,j) } où
 *       sarco(i, j) donne une place libre dans le sarcoplasme (i : sarcomère, j : 0..3).
 *   PeintsCalcium.caRadio(ctx, x, y, r, brille) : un ion Ca²⁺ radioactif = la bille Ca²⁺ du lexique qui brille d'un halo
 *       vert-jaune (convention du site pour une molécule marquée).
 *   PeintsCalcium.equorine(ctx, x, y, r, lum) : une molécule d'équorine (protéine en lobes, gris-bleu) ; lum (0..1) :
 *       elle a fixé du Ca²⁺ et brille en bleu.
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

  /** Fibre couchée coupée en long : sarcoplasme, myofibrille au centre, sacs du réticulum sarcoplasmique de part et d'autre. */
  function fibreRS(ctx, x0, yc, h, n, Ls, k, o = {}) {
    const L = window.Lexique.muscle, a = o.alpha ?? 1, pad = Math.round(h * .2), ws = Ls * k, myoW = n * ws, W = myoW + 2 * pad;
    const myoH = Math.round(h * .24), sh = Math.round(h * .19), gap = 3, xm0 = x0 + pad, y0 = yc - h / 2;
    const sacs = [];
    for (let i = 0; i < n; i++) {
      const sx = xm0 + i * ws + ws * .09, sw = ws * .82;
      sacs.push({ x: sx, y: yc - myoH / 2 - gap - sh, w: sw, h: sh, i, haut: true }, { x: sx, y: yc + myoH / 2 + gap, w: sw, h: sh, i, haut: false });
    }
    const yBandeH = (y0 + (yc - myoH / 2 - gap - sh)) / 2, yBandeB = (y0 + h + (yc + myoH / 2 + gap + sh)) / 2;
    const sarco = (i, j) => {                     // places libres du sarcoplasme : bandes du bord et intervalles entre les sacs
      const xs = xm0 + i * ws;
      return [{ x: xs + ws * .3, y: yBandeH }, { x: xs + ws * .72, y: yBandeB }, { x: xs + ws * .97, y: yc - myoH / 2 - gap - sh / 2 }, { x: xs + ws * .97, y: yc + myoH / 2 + gap + sh / 2 }][j % 4];
    };
    const geo = { x0, x1: x0 + W, W, h, yc, myoH, sacs, sarco, xm0 };
    if (a <= 0) return geo;
    ctx.save(); ctx.globalAlpha *= a;
    // le corps de la fibre (sarcolemme et sarcoplasme)
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 9; ctx.shadowOffsetY = 3;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
    g.addColorStop(0, '#6b1430'); g.addColorStop(.22, '#b8435f'); g.addColorStop(.5, '#d9768e'); g.addColorStop(.78, '#b8435f'); g.addColorStop(1, '#5e0f29');
    ctx.fillStyle = g; chemin(ctx, x0, y0, W, h, h * .42); ctx.fill(); ctx.restore();
    if (o.sarco > 0) { ctx.save(); chemin(ctx, x0, y0, W, h, h * .42); ctx.clip(); ctx.fillStyle = `rgba(255,236,242,${.42 * o.sarco})`; ctx.fillRect(x0, y0, W, h); ctx.restore(); }
    ctx.strokeStyle = 'rgba(255,214,224,.7)'; ctx.lineWidth = 1.6; chemin(ctx, x0 + .8, y0 + .8, W - 1.6, h - 1.6, h * .42); ctx.stroke();
    // les sacs du réticulum, puis la myofibrille
    for (const s of sacs) {
      L.reticulum(ctx, s.x, s.y, s.w, s.h, { excite: o.excite ?? 0 });
      if (o.rs > 0) { ctx.save(); ctx.globalAlpha *= o.rs; ctx.shadowColor = 'rgba(94,234,212,.9)'; ctx.shadowBlur = 12; ctx.strokeStyle = 'rgba(204,251,241,.95)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(s.x + s.w / 2, s.y + s.h / 2, s.w / 2 + 2, s.h / 2 + 2, 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    }
    myofibrille(ctx, xm0, yc, myoH, n, Ls, k);
    ctx.restore();
    return geo;
  }

  /** Ion Ca²⁺ radioactif : la bille du lexique, avec le halo vert-jaune d'une molécule marquée. */
  function caRadio(ctx, x, y, r = 4.2, brille = 1, alpha = 1) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha *= alpha;
    if (brille > 0) { const R = r * 3.3, g = ctx.createRadialGradient(x, y, r * .6, x, y, R);
      g.addColorStop(0, `rgba(217,249,157,${.85 * brille})`); g.addColorStop(.45, `rgba(163,230,53,${.38 * brille})`); g.addColorStop(1, 'rgba(163,230,53,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill(); }
    ctx.restore();
    window.Lexique.muscle.ca(ctx, x, y, r, alpha);
  }

  /** Équorine : protéine en lobes ; elle brille en bleu quand elle a fixé du Ca²⁺ (lum 0..1). */
  function equorine(ctx, x, y, r = 8, lum = 0, alpha = 1) {
    if (alpha <= 0) return;
    const lobes = [[0, 0, 1], [-.55, -.35, .62], [.55, -.4, .6], [.62, .38, .58], [-.5, .45, .6]];
    const mixc = (c1, c2) => c1.map((v, i) => Math.round(v + (c2[i] - v) * lum));
    const cl = mixc([203, 213, 225], [224, 242, 254]), mi = mixc([100, 116, 139], [96, 165, 250]), fo = mixc([51, 65, 85], [29, 78, 216]);
    ctx.save(); ctx.globalAlpha *= alpha;
    if (lum > 0) { const R = r * 3.4, g = ctx.createRadialGradient(x, y, r * .4, x, y, R);
      g.addColorStop(0, `rgba(147,197,253,${.9 * lum})`); g.addColorStop(.5, `rgba(59,130,246,${.35 * lum})`); g.addColorStop(1, 'rgba(59,130,246,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill(); }
    for (const [dx, dy, k] of lobes) {
      const cx = x + dx * r, cy = y + dy * r, rr = r * k * .78;
      const gl = ctx.createRadialGradient(cx - rr * .35, cy - rr * .4, rr * .1, cx, cy, rr);
      gl.addColorStop(0, `rgb(${cl})`); gl.addColorStop(.55, `rgb(${mi})`); gl.addColorStop(1, `rgb(${fo})`);
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  window.PeintsCalcium = { myofibrille, capteur, ecran, stylet, trace, fibreRS, caRadio, equorine };
})();
