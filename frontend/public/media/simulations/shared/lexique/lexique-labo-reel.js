/*
 * Le labo réel (11 décembre 2026, cours de cinétique : « plus de réalisme, des instruments qui bougent, les mesures qui
 * volent vers la courbe »). Objets PEINTS sur le contexte brut (dans craie.direct), coordonnées du cadre virtuel.
 * Fichier NOUVEAU du lexique : il ne remplace rien ; la verrerie (bécher, burette, agitateur, conductimètre, bulles)
 * reste celle de lexique-chimie.js. Fiches : docs/lexique-visuel/chronometre.md, etiquette.md, mesure-qui-vole.md,
 * comprime-effervescent.md, refrigerateur.md, manometre.md, eprouvette-a-gaz.md.
 *
 *   LaboReel.chronometre(ctx, x, y, r, t, { texte, tour })  boîtier chromé, cadran blanc, aiguille rouge (t / tour), valeur
 *   LaboReel.etiquette(ctx, x, y, texte, { w, h, sous, teinte }) étiquette de papier collée sur un bécher
 *   LaboReel.afficheur(ctx, {x, y, w, h}, texte, { nom, unite }) boîtier sombre à écran vert (manomètre, conductimètre)
 *   LaboReel.eprouvette(ctx, {x, yH, yB, w, vmax, pas}, V, { eau }) éprouvette retournée : le gaz (V) chasse l’eau
 *   LaboReel.cuve(ctx, {x, y, w, h}, { eau })              cuve à eau (cristallisoir)
 *   LaboReel.effervescence(ctx, {x0, x1, yb, ys}, t, k, n) bulles nombreuses + mousse en surface (k : 0 → 1)
 *   LaboReel.comprime(ctx, x, y, r, reste)                 comprimé effervescent (reste : 1 → 0, il fond)
 *   LaboReel.verre(ctx, {x, y, w, h}, niveau, col)         verre d’eau de la cuisine
 *   LaboReel.glacons(ctx, {x, y, w}, n)                    glaçons qui flottent
 *   LaboReel.vapeur(ctx, x, y, t, k)                       volutes au-dessus d’un liquide chaud
 *   LaboReel.thermometre(ctx, x, yH, yB, part, { chaud })  tube de verre, colonne rouge (chaud) ou bleue
 *   LaboReel.frigo(ctx, {x, y, w, h}, ouvert)              réfrigérateur, porte ouverte (0 → 1), lumière froide
 *   LaboReel.table(ctx, x0, x1, y)                         plan de travail en bois
 *   LaboReel.fruit(ctx, x, y, r, gate)                     une tomate fraîche (0) → abîmée (1)
 *   LaboReel.lait(ctx, x, y, h, gate)                      un verre de lait frais (0) → tourné (1)
 *   LaboReel.envol(ctx, A, B, p, { col, r, texte })        une mesure qui vole de A vers B (p : 0 → 1), avec sa traînée
 *   LaboReel.halo(ctx, x, y, r, col, a)                    halo doux (une valeur qui vient d’être lue)
 */
(function () {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const rgba = (c, k = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp((c[3] ?? 1) * k).toFixed(3)})`;
  const doux = p => p * p * (3 - 2 * p);
  const R = {};

  R.halo = function (ctx, x, y, r, col = [250, 204, 21], a = 1) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba([...col, .55 * a])); g.addColorStop(1, rgba([...col, 0]));
    ctx.save(); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
  };

  /** Chronomètre de laboratoire : l’aiguille fait un tour en `tour` unités de t ; `texte` s’affiche dessous (« t = 8 min »). */
  R.chronometre = function (ctx, x, y, r, t = 0, o = {}) {
    const tour = o.tour ?? 60;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + 3, y + r + 3, r * .9, r * .16, 0, 0, TAU); ctx.fill();
    // couronne et poussoirs
    ctx.fillStyle = '#9aa3ab'; ctx.fillRect(x - r * .12, y - r * 1.3, r * .24, r * .3);
    ctx.fillStyle = '#d7dce0'; ctx.beginPath(); ctx.roundRect(x - r * .2, y - r * 1.42, r * .4, r * .18, 3); ctx.fill();
    for (const s of [-1, 1]) { ctx.save(); ctx.translate(x, y); ctx.rotate(s * .62); ctx.fillStyle = '#b8c0c7'; ctx.fillRect(-r * .08, -r * 1.2, r * .16, r * .22); ctx.restore(); }
    // boîtier chromé
    const gb = ctx.createLinearGradient(x - r, y - r, x + r, y + r); gb.addColorStop(0, '#f3f5f7'); gb.addColorStop(.5, '#8b949c'); gb.addColorStop(1, '#3d444b');
    ctx.fillStyle = gb; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    // cadran
    const gc = ctx.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r * .86); gc.addColorStop(0, '#ffffff'); gc.addColorStop(1, '#dfe5ea');
    ctx.fillStyle = gc; ctx.beginPath(); ctx.arc(x, y, r * .84, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#27303a';
    for (let i = 0; i < 60; i += 5) {
      const a = i / 60 * TAU, l = i % 15 === 0 ? .2 : .11; ctx.lineWidth = i % 15 === 0 ? 2 : 1.1;
      ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * r * .8, y - Math.cos(a) * r * .8); ctx.lineTo(x + Math.sin(a) * r * (.8 - l), y - Math.cos(a) * r * (.8 - l)); ctx.stroke();
    }
    // secteur déjà parcouru, aiguille rouge
    const a = (t / tour) * TAU;
    if (t > 0) { ctx.fillStyle = 'rgba(239,68,68,.16)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * .62, -Math.PI / 2, -Math.PI / 2 + (a % TAU || (t >= tour ? TAU : 0))); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = Math.max(2, r * .07); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - Math.sin(a) * r * .14, y + Math.cos(a) * r * .14); ctx.lineTo(x + Math.sin(a) * r * .7, y - Math.cos(a) * r * .7); ctx.stroke();
    ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.arc(x, y, r * .09, 0, TAU); ctx.fill();
    // reflet du verre
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * .72, -2.5, -1.9); ctx.stroke();
    if (o.texte) {
      const tw = Math.max(r * 2.1, o.texte.length * (o.taille ?? 17) * .6 + 16), th = (o.taille ?? 17) + 9, ty = y + r + 8;
      ctx.fillStyle = '#10181f'; ctx.beginPath(); ctx.roundRect(x - tw / 2, ty, tw, th, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.font = `700 ${o.taille ?? 17}px "Courier New", monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(o.texte, x, ty + th / 2 + 1);
    }
    ctx.restore();
  };

  /** Étiquette de papier collée sur le verre (centre x, y). `sous` : seconde ligne plus petite. */
  R.etiquette = function (ctx, x, y, texte, o = {}) {
    const t = o.taille ?? 15, w = o.w ?? Math.max(44, String(texte).replace(/[_{}^]/g, '').length * t * .58 + 14), h = o.h ?? (o.sous ? t * 2.3 : t + 10);
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.angle ?? -.03);
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 1.5, -h / 2 + 2, w, h, 3); ctx.fill();
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); const c = o.teinte || [252, 250, 240];
    g.addColorStop(0, rgba(c)); g.addColorStop(1, rgba([c[0] - 22, c[1] - 22, c[2] - 26]));
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(60,70,90,.55)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#0b1f2a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `700 ${t}px "Trebuchet MS", Arial, sans-serif`;
    R._chim(ctx, String(texte), 0, o.sous ? -h * .2 : 1, t);
    if (o.sous) { ctx.font = `600 ${Math.max(11, t - 3)}px "Trebuchet MS", Arial, sans-serif`; ctx.fillStyle = '#334155'; ctx.fillText(o.sous, 0, h * .24); }
    ctx.restore();
  };
  /** Texte centré avec indices ₂ et charges ⁺ dessinés (les polices de l’étiquette n’ont pas tous les glyphes). */
  R._chim = function (ctx, s, x, y, t) {
    const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { '⁺': '+', '⁻': '−', '²': '2', '³': '3', '⁰': '0', '¹': '1', '⁴': '4' };
    const seg = []; for (const ch of s) { const i = SUB.indexOf(ch); if (i >= 0) seg.push([String(i), 1]); else if (SUP[ch]) seg.push([SUP[ch], 2]); else seg.push([ch, 0]); }
    const f0 = ctx.font, fp = f0.replace(/(\d+(\.\d+)?)px/, (m, v) => `${(+v * .68).toFixed(1)}px`);
    let w = 0; for (const [c, k] of seg) { ctx.font = k ? fp : f0; w += ctx.measureText(c).width; }
    let cx = x - w / 2; ctx.textAlign = 'left';
    for (const [c, k] of seg) { ctx.font = k ? fp : f0; ctx.fillText(c, cx, y + (k === 1 ? t * .22 : k === 2 ? -t * .28 : 0)); cx += ctx.measureText(c).width; }
    ctx.font = f0; ctx.textAlign = 'center';
  };

  /** Appareil de mesure à afficheur (le même boîtier que Lexique.chimie.appareil) : `nom` écrit sur la façade. */
  R.afficheur = function (ctx, A, texte, o = {}) {
    const { x, y, w, h } = A; ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.roundRect(x + 4, y + 5, w, h, 9); ctx.fill();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#4d565f'); g.addColorStop(1, '#22272d');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.2; ctx.stroke();
    const e = { x: x + 9, y: y + 8, w: w - 18, h: h * .54 }, ge = ctx.createLinearGradient(0, e.y, 0, e.y + e.h);
    ge.addColorStop(0, '#c2e0ae'); ge.addColorStop(1, '#8fb47c');
    ctx.fillStyle = ge; ctx.beginPath(); ctx.roundRect(e.x, e.y, e.w, e.h, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(e.x + 3, e.y + 3, e.w - 6, 3);
    ctx.fillStyle = '#16260f'; ctx.font = `700 ${o.taille ?? Math.min(22, e.h * .7)}px "Courier New", monospace`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText(texte, e.x + e.w - 7, e.y + e.h / 2 + 1);
    for (let i = 0; i < 2; i++) { const bx = x + 17 + i * 20, by = y + h - 13; const gs = ctx.createRadialGradient(bx - 2, by - 2, 1, bx, by, 6); gs.addColorStop(0, '#e5e9ec'); gs.addColorStop(1, '#4a5158'); ctx.fillStyle = gs; ctx.beginPath(); ctx.arc(bx, by, 5.5, 0, TAU); ctx.fill(); }
    if (o.nom) { ctx.fillStyle = '#e2e8f0'; ctx.font = `600 ${o.tailleNom ?? 12}px "Trebuchet MS", Arial, sans-serif`; ctx.textAlign = 'right'; ctx.fillText(o.nom, x + w - 10, y + h - 12); }
    if (o.voyant) { ctx.fillStyle = `rgba(110,231,183,${.5 + .5 * Math.sin(o.voyant * 6)})`; ctx.beginPath(); ctx.arc(x + w - 12, y + 12, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    return e;
  };

  /** Cuve à eau (cristallisoir) : y = bord supérieur ; `eau` : hauteur d’eau en part de h (0 → 1). */
  R.cuve = function (ctx, C, o = {}) {
    const { x, y, w, h } = C, ys = y + h * (1 - (o.eau ?? .7)); ctx.save();
    const g = ctx.createLinearGradient(0, ys, 0, y + h); g.addColorStop(0, 'rgba(120,196,246,.50)'); g.addColorStop(1, 'rgba(40,110,180,.58)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x + 2, ys, w - 4, y + h - ys - 2, [0, 0, 8, 8]); ctx.fill();
    ctx.strokeStyle = 'rgba(220,240,255,.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 3, ys); ctx.lineTo(x + w - 3, ys); ctx.stroke();
    ctx.strokeStyle = 'rgba(225,238,250,.85)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h - 8); ctx.quadraticCurveTo(x, y + h, x + 8, y + h); ctx.lineTo(x + w - 8, y + h); ctx.quadraticCurveTo(x + w, y + h, x + w, y + h - 8); ctx.lineTo(x + w, y); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 7, y + 10); ctx.lineTo(x + 7, y + h - 16); ctx.stroke();
    ctx.restore(); return ys;
  };

  /**
   * Éprouvette graduée RETOURNÉE sur la cuve à eau : fermée en haut (yH), ouverte en bas (yB). Le gaz recueilli (V, en
   * unités de la graduation) s’accumule en haut et chasse l’eau : le niveau de l’eau DESCEND. Graduations 0 en haut.
   * E = { x (axe), yH, yB, w, vmax, pas, y0 (ordonnée du 0, défaut yH + 14), yMax (ordonnée de vmax, défaut yB − 26) }.
   * Rend l’ordonnée du niveau de l’eau (où lire V).
   */
  R.eprouvette = function (ctx, E, V = 0, o = {}) {
    const w = E.w ?? 34, x0 = E.x - w / 2, y0 = E.y0 ?? E.yH + 14, yM = E.yMax ?? E.yB - 26;
    const yv = y0 + clamp(V / E.vmax) * (yM - y0); ctx.save();
    // l’eau restante (sous le gaz) puis le gaz (très clair)
    const ge = ctx.createLinearGradient(x0, 0, x0 + w, 0); ge.addColorStop(0, 'rgba(96,170,235,.62)'); ge.addColorStop(.5, 'rgba(140,205,250,.48)'); ge.addColorStop(1, 'rgba(70,140,210,.66)');
    ctx.fillStyle = ge; ctx.fillRect(x0 + 2, yv, w - 4, E.yB - yv);
    ctx.fillStyle = 'rgba(235,245,255,.10)'; ctx.beginPath(); ctx.roundRect(x0 + 2, E.yH + 2, w - 4, Math.max(0, yv - E.yH - 2), [w / 2, w / 2, 0, 0]); ctx.fill();
    // ménisque
    ctx.strokeStyle = 'rgba(235,248,255,.95)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0 + 2, yv); ctx.quadraticCurveTo(E.x, yv + 3.5, x0 + w - 2, yv); ctx.stroke();
    // verre
    ctx.strokeStyle = 'rgba(228,240,252,.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, E.yB); ctx.lineTo(x0, E.yH + w / 2); ctx.arc(E.x, E.yH + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x0 + w, E.yB); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0 + 5, E.yH + w / 2); ctx.lineTo(x0 + 5, E.yB - 8); ctx.stroke();
    // graduations (nombres à gauche si o.nombres !== false)
    const pas = E.pas ?? E.vmax / 5, petit = E.petit ?? pas / 5;
    ctx.strokeStyle = 'rgba(240,248,255,.9)'; ctx.fillStyle = '#f1f5f9'; ctx.font = `600 ${o.taille ?? 13}px "Trebuchet MS", Arial, sans-serif`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let v = 0; v <= E.vmax + 1e-9; v += petit) {
      const y = y0 + v / E.vmax * (yM - y0), long = Math.abs(v / pas - Math.round(v / pas)) < 1e-6;
      ctx.lineWidth = long ? 1.5 : .9; ctx.beginPath(); ctx.moveTo(x0 + w - (long ? w * .55 : w * .3), y); ctx.lineTo(x0 + w, y); ctx.stroke();
      if (long && o.nombres !== false) ctx.fillText(String(Math.round(v * 100) / 100).replace('.', ','), x0 - 5, y + 1);
    }
    ctx.restore(); return yv;
  };

  /** Effervescence : beaucoup de bulles qui montent de yb à ys, plus une mousse blanche en surface. k : 0 → 1. */
  R.effervescence = function (ctx, Z, t, k = 1, n = 26) {
    if (k <= 0) return; ctx.save();
    for (let i = 0; i < n; i++) {
      if (i / n > k) break;
      const h1 = ((i * 7919 + 3) % 97) / 97, h2 = ((i * 104729 + 13) % 89) / 89;
      const ph = ((t * (.55 + h1 * .9) + h2) % 1 + 1) % 1, y = Z.yb - ph * (Z.yb - Z.ys);
      const xc = (Z.xc ?? (Z.x0 + Z.x1) / 2), etal = .25 + .75 * ph;
      const x = clamp(xc + (h2 - .5) * (Z.x1 - Z.x0) * etal + Math.sin(t * 4 + i) * 2, Z.x0 + 3, Z.x1 - 3), r = 1.4 + h1 * 2.2 + ph * 1.4;
      ctx.strokeStyle = 'rgba(245,250,255,.85)'; ctx.lineWidth = 1; ctx.fillStyle = 'rgba(225,242,255,.22)';
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(x - r * .4, y - r * .5, 1.2, 1.2);
    }
    // mousse
    const m = Math.round(14 * k);
    for (let i = 0; i < m; i++) {
      const x = Z.x0 + 4 + (i + .5) / m * (Z.x1 - Z.x0 - 8) + Math.sin(t * 2 + i * 1.7) * 1.5, r = 2.2 + ((i * 53) % 7) / 3;
      ctx.fillStyle = `rgba(255,255,255,${.35 + .35 * k})`; ctx.beginPath(); ctx.arc(x, Z.ys - r * .3 + Math.sin(t * 5 + i) * .8, r, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };

  /** Comprimé effervescent, vu de trois quarts : `reste` 1 (entier) → 0 (disparu). */
  R.comprime = function (ctx, x, y, r, reste = 1) {
    const k = Math.sqrt(clamp(reste)); if (k <= .02) return; const rr = r * k; ctx.save();
    ctx.fillStyle = '#cfd6dc'; ctx.beginPath(); ctx.ellipse(x, y + rr * .22, rr, rr * .42, 0, 0, TAU); ctx.fill();
    ctx.fillRect(x - rr, y - rr * .0, rr * 2, rr * .22);
    const g = ctx.createLinearGradient(x - rr, y - rr * .4, x + rr, y + rr * .4); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e3e8ec');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rr, rr * .42, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(120,130,140,.7)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - rr * .8, y); ctx.lineTo(x + rr * .8, y); ctx.strokeStyle = 'rgba(150,160,170,.6)'; ctx.stroke();
    ctx.restore();
  };

  /** Verre d’eau (gobelet légèrement évasé) : y = bord, h = hauteur ; niveau en part de h. Rend l’ordonnée de la surface. */
  R.verre = function (ctx, V, niveau = .75, col = [112, 194, 248, .40]) {
    const { x, y, w, h } = V, d = w * .09, ys = y + h * (1 - niveau), fx = yy => d * (yy - y) / h;   // retrait du bord à la hauteur yy
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x + w / 2 + 3, y + h + 3, w * .46, 5, 0, 0, TAU); ctx.fill();
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, rgba(col, 1.15)); g.addColorStop(.45, rgba(col, .8)); g.addColorStop(1, rgba(col, 1.25));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + fx(ys) + 2, ys); ctx.lineTo(x + w - fx(ys) - 2, ys); ctx.lineTo(x + w - d - 2, y + h - 5); ctx.quadraticCurveTo(x + w / 2, y + h + 1, x + d + 2, y + h - 5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(235,248,255,.9)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(x + w / 2, ys, w / 2 - fx(ys) - 2, 3, 0, 0, TAU); ctx.stroke();
    // verre : fond épais, parois, bord
    ctx.fillStyle = 'rgba(220,235,250,.28)'; ctx.beginPath(); ctx.moveTo(x + d, y + h - 7); ctx.lineTo(x + w - d, y + h - 7); ctx.lineTo(x + w - d - 1, y + h); ctx.lineTo(x + d + 1, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(228,240,252,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + d, y + h); ctx.lineTo(x + w - d, y + h); ctx.lineTo(x + w, y); ctx.stroke();
    ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x + w / 2, y, w / 2, 3.5, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.42)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x + 8, y + 12); ctx.lineTo(x + 8 + d * .8, y + h - 14); ctx.stroke();
    ctx.restore(); return ys;
  };

  /** Glaçons qui flottent à la surface (G.y = surface). */
  R.glacons = function (ctx, G, n = 3, t = 0) {
    ctx.save();
    for (let i = 0; i < n; i++) {
      const s = Math.min(17, G.w / n * .62), x = G.x + (i + .5) * G.w / n - s / 2, y = G.y - s * .35 + Math.sin(t * 1.3 + i * 2) * 1.2;
      ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.rotate((i % 2 ? .22 : -.16) + Math.sin(t + i) * .03);
      const g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(170,215,245,.72)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-s / 2, -s / 2, s, s, 3.5); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  };

  /** Vapeur : trois volutes qui montent au-dessus de (x, y). k : intensité 0 → 1. */
  R.vapeur = function (ctx, x, y, t, k = 1, larg = 30) {
    if (k <= 0) return; ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const ph = ((t * .35 + i / 3) % 1), x0 = x + (i - 1) * larg / 2.4, yy = y - ph * 46;
      ctx.strokeStyle = `rgba(235,240,245,${(.5 * k * Math.sin(ph * Math.PI)).toFixed(3)})`; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(x0, yy); ctx.bezierCurveTo(x0 + 7, yy - 8, x0 - 7, yy - 16, x0 + 2, yy - 25); ctx.stroke();
    }
    ctx.restore();
  };

  /** Thermomètre : colonne à `part` (0 → 1) entre yB et yH ; rouge si chaud, bleue sinon. */
  R.thermometre = function (ctx, x, yH, yB, part, o = {}) {
    const col = o.chaud ? '#ef4444' : '#38bdf8'; ctx.save();
    ctx.fillStyle = 'rgba(235,245,255,.30)'; ctx.strokeStyle = 'rgba(230,240,250,.9)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(x - 3.5, yH, 7, yB - yH, 3.5); ctx.fill(); ctx.stroke();
    const yc = yB - 6 - clamp(part) * (yB - yH - 14);
    ctx.fillStyle = col; ctx.fillRect(x - 1.6, yc, 3.2, yB - yc - 2);
    ctx.beginPath(); ctx.arc(x, yB, 6, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(230,240,250,.9)'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(x - 2, yB - 2, 1.6, 0, TAU); ctx.fill();
    ctx.restore();
  };

  /** Plan de travail en bois, de x0 à x1, dessus à y. */
  R.table = function (ctx, x0, x1, y, h = 12) {
    ctx.save(); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#c08a4f'); g.addColorStop(1, '#7a5230');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x0, y, x1 - x0, h, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,190,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0 + 4, y + 2.5); ctx.lineTo(x1 - 4, y + 2.5); ctx.stroke();
    ctx.strokeStyle = 'rgba(70,40,20,.35)'; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x0 + 6, y + h * i / 4 + .5); ctx.lineTo(x1 - 6, y + h * i / 4 + .5); ctx.stroke(); }
    ctx.restore();
  };

  /** Réfrigérateur vu de face, porte qui s’ouvre vers la gauche (ouvert : 0 → 1). Rend la zone intérieure { x, y, w, h, etageres: [y…] }. */
  R.frigo = function (ctx, F, ouvert = 1) {
    const { x, y, w, h } = F; ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 4, w * .6, 6, 0, 0, TAU); ctx.fill();
    // caisse
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#f1f5f9'); g.addColorStop(1, '#b6c0ca');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5; ctx.stroke();
    // intérieur éclairé
    const I = { x: x + 7, y: y + 7, w: w - 14, h: h - 14 };
    const gi = ctx.createLinearGradient(0, I.y, 0, I.y + I.h); gi.addColorStop(0, '#e8f6ff'); gi.addColorStop(1, '#bfdcf0');
    ctx.fillStyle = gi; ctx.beginPath(); ctx.roundRect(I.x, I.y, I.w, I.h, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,220,.9)'; ctx.beginPath(); ctx.roundRect(I.x + I.w / 2 - 12, I.y + 2, 24, 5, 2); ctx.fill();
    I.etageres = [I.y + I.h * .36, I.y + I.h * .68, I.y + I.h - 3];
    ctx.strokeStyle = 'rgba(100,130,160,.8)'; ctx.lineWidth = 2;
    for (const ye of I.etageres.slice(0, 2)) { ctx.beginPath(); ctx.moveTo(I.x, ye); ctx.lineTo(I.x + I.w, ye); ctx.stroke(); }
    // givre / froid
    ctx.fillStyle = 'rgba(180,225,255,.55)'; ctx.font = '700 15px Arial'; ctx.textAlign = 'center'; ctx.fillText('❄', I.x + I.w - 12, I.y + 20);
    // porte ouverte (en perspective, à gauche)
    const lp = w * (.18 + .5 * clamp(ouvert));
    const gp = ctx.createLinearGradient(x - lp, 0, x, 0); gp.addColorStop(0, '#dfe6ec'); gp.addColorStop(1, '#f8fafc');
    ctx.fillStyle = gp; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - lp, y + 10); ctx.lineTo(x - lp, y + h + 8); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - lp + 7, y + h * .38); ctx.lineTo(x - lp + 7, y + h * .6); ctx.stroke();
    ctx.restore(); return I;
  };

  /** Une tomate : fraîche (gate = 0, rouge brillant) → abîmée (gate = 1 : brune, taches de moisissure, affaissée). (x, y) = sa base. */
  R.fruit = function (ctx, x, y, r, gate = 0) {
    const k = clamp(gate), ry = r * (1 - .14 * k), cy = y - ry; ctx.save();
    const c = [228 - 118 * k, 46 + 34 * k, 40 + 6 * k];
    const g = ctx.createRadialGradient(x - r * .35, cy - ry * .4, r * .1, x, cy, r * 1.05);
    g.addColorStop(0, rgba([c[0] + 30 * (1 - k), c[1] + 70 * (1 - k), c[2] + 60 * (1 - k)])); g.addColorStop(.6, rgba(c)); g.addColorStop(1, rgba([c[0] * .55, c[1] * .5, c[2] * .5]));
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 1, r * .85, 3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, cy, r, ry, 0, 0, TAU); ctx.fill();
    if (k < .6) { ctx.fillStyle = `rgba(255,255,255,${.5 * (1 - k / .6)})`; ctx.beginPath(); ctx.ellipse(x - r * .38, cy - ry * .42, r * .2, ry * .12, -.5, 0, TAU); ctx.fill(); }
    // taches (moisissure gris-vert) qui grandissent
    if (k > .15) for (const [dx, dy, s] of [[.3, -.1, .3], [-.35, .25, .24], [.05, .45, .2], [-.1, -.45, .17]]) {
      ctx.fillStyle = `rgba(188,204,170,${.85 * (k - .15) / .85})`; ctx.beginPath(); ctx.arc(x + dx * r, cy + dy * ry, s * r * k, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgba(90,110,80,${.6 * (k - .15) / .85})`; ctx.beginPath(); ctx.arc(x + dx * r, cy + dy * ry, s * r * k * .45, 0, TAU); ctx.fill();
    }
    // pédoncule vert (il brunit)
    ctx.strokeStyle = rgba([60 + 60 * k, 150 - 70 * k, 60]); ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .55; ctx.beginPath(); ctx.moveTo(x, cy - ry * .92); ctx.lineTo(x + Math.cos(a) * r * .34, cy - ry * .92 + Math.sin(a) * r * .14 + r * .12); ctx.stroke(); }
    ctx.restore();
  };

  /** Un verre de lait : frais (0, blanc) → tourné (1 : jaunâtre, grumeaux, petit-lait). (x, y) = base ; h = hauteur. */
  R.lait = function (ctx, x, y, h, gate = 0) {
    const k = clamp(gate), w = h * .62, V = { x: x - w / 2, y: y - h, w, h };
    const ys = R.verre(ctx, V, .8, [250 - 8 * k, 250 - 14 * k, 246 - 60 * k, .96]);
    if (k > .2) { ctx.save(); const a = (k - .2) / .8;
      ctx.fillStyle = `rgba(214,222,170,${.75 * a})`; ctx.fillRect(V.x + 5, ys + 1, w - 10, h * .16 * a);
      for (let i = 0; i < 7; i++) { ctx.fillStyle = `rgba(255,253,235,${.95 * a})`; ctx.beginPath(); ctx.arc(V.x + 9 + (i * 37 % (w - 18)), ys + h * .2 + (i * 53 % (h * .5)), 2.5 + (i % 3), 0, TAU); ctx.fill(); ctx.strokeStyle = `rgba(160,160,110,${.6 * a})`; ctx.lineWidth = .8; ctx.stroke(); }
      ctx.restore(); }
    return V;
  };

  /**
   * Une mesure qui vole de A = [x, y] (l’instrument) vers B = [x, y] (le tableau, la courbe) : p de 0 à 1.
   * Arc au-dessus de la ligne droite, traînée lumineuse, halo à l’arrivée ; `texte` voyage avec le point.
   * Rend la position [x, y] courante (null hors de 0 < p < 1).
   */
  R.envol = function (ctx, A, B, p, o = {}) {
    if (!(p > 0) || p >= 1) { if (p >= 1 && o.arrivee) R.halo(ctx, B[0], B[1], 16 * o.arrivee, o.col, o.arrivee); return null; }
    const col = o.col || [250, 204, 21], e = doux(clamp(p)), haut = o.haut ?? Math.min(70, Math.hypot(B[0] - A[0], B[1] - A[1]) * .28);
    const pos = u => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - Math.sin(u * Math.PI) * haut];
    ctx.save();
    for (let i = 8; i >= 1; i--) { const u = e - i * .028; if (u <= 0) continue; const q = pos(u); ctx.fillStyle = rgba([...col, .09 * (9 - i)]); ctx.beginPath(); ctx.arc(q[0], q[1], (o.r ?? 5) * (1 - i * .08), 0, TAU); ctx.fill(); }
    const q = pos(e); R.halo(ctx, q[0], q[1], (o.r ?? 5) * 3.2, col, 1);
    ctx.fillStyle = rgba(col); ctx.beginPath(); ctx.arc(q[0], q[1], o.r ?? 5, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.2; ctx.stroke();
    if (o.texte) { ctx.font = `700 ${o.taille ?? 15}px "Trebuchet MS", Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      const tw = ctx.measureText(o.texte).width + 10; ctx.fillStyle = 'rgba(12,24,32,.82)'; ctx.beginPath(); ctx.roundRect(q[0] - tw / 2, q[1] - 30, tw, 20, 5); ctx.fill();
      ctx.fillStyle = rgba(col); ctx.fillText(o.texte, q[0], q[1] - 15); }
    ctx.restore(); return q;
  };

  R.doux = doux; R.clamp = clamp; R.rgba = rgba;
  window.LaboReel = R;
  if (window.Lexique) window.Lexique.reel = R;
})();
