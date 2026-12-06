/*
 * Banque des visuels, cours svt_ch2_role_muscle_strie_squelettique (06/12/2026) : petits outils partagés des pages
 * national-*.html (explications des questions du national). Chargé APRÈS tableau.js, le moteur des étapes
 * (svt/relation_gene_proteine-tableau/etapes.js), shared/lexique/lexique.js, lexique-muscle.js et lexique-genetique.js.
 * window.NatMuscle :
 *   peinture (contexte brut, dans c.direct) : coureur, tapis, nageur, eau, appareil, tube, seringue, fibreH, coupe,
 *     sarcomere, cuisse, jauge ;
 *   craie pilotée par le temps (c = craie, k = état du moteur Etapes) : axes, barres, courbe, cases, encadre, piege,
 *     tableau (un tableau de document recréé à la craie, rempli cellule par cellule).
 * Le coureur peint est celui de svt/role_muscle_strie_squelettique-tableau/voies.html (même dessin) ; tout le reste
 * (glucose, acides, ATP, mitochondrie, personne, hématie, protéine) vient du lexique partagé.
 */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const part = (t, a, b) => borne((t - a) / Math.max(1e-6, b - a), 0, 1);
  const doux = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const fr = (v, d = 1) => String(parseFloat((Math.round(v * 10 ** d) / 10 ** d).toFixed(d))).replace('.', ',');

  /* ── Peinture ─────────────────────────────────────────────────────── */
  function membre(ctx, a, b, c, larg, couleur) {
    ctx.strokeStyle = couleur; ctx.lineWidth = larg; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
  }
  /** Coureur peint de profil (celui de voies.html) : pieds en (x, yb), `phase` de la foulée, `court` = en course ;
   *  o.s échelle, o.maillot couleur du maillot, o.alpha. */
  function coureur(ctx, x, yb, phase, court, o = {}) {
    const s = o.s ?? 1;
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.translate(x, yb); ctx.scale(s, s); const X0 = x, Y0 = yb; x = 0; yb = 0;
    const lean = court ? 0.22 : 0.05;
    const hip = [x, yb - 35], sh = [x + 24 * Math.sin(lean), yb - 35 - 24 * Math.cos(lean)];
    const head = [sh[0] + 4 * Math.sin(lean) + 2, sh[1] - 10];
    const jambe = (k) => {
      const si = Math.sin(phase + k * Math.PI), co = Math.cos(phase + k * Math.PI);
      const a = court ? 0.62 * si : (k ? -0.06 : 0.08), plie = court ? 0.25 + 0.95 * Math.max(0, -co) : 0.05;
      const knee = [hip[0] + 17 * Math.sin(a), hip[1] + 17 * Math.cos(a)], b = a - plie;
      return [hip, knee, [knee[0] + 18 * Math.sin(b), knee[1] + 18 * Math.cos(b)]];
    };
    const bras = (k) => {
      const si = Math.sin(phase + k * Math.PI);
      const a = court ? -0.75 * si : (k ? 0.12 : -0.1), coude = [sh[0] + 13 * Math.sin(a), sh[1] + 13 * Math.cos(a)];
      const b = court ? a + 1.5 : a + 0.15;
      return [sh, coude, [coude[0] + 12 * Math.sin(b), coude[1] + 12 * Math.cos(b)]];
    };
    let g = ctx.createRadialGradient(x + 4, yb + 1, 1, x + 4, yb + 1, 22); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x + 4, yb + 1, 22, 4.5, 0, 0, TAU); ctx.fill();
    membre(ctx, ...jambe(1), 6.2, '#8a5a3c'); membre(ctx, ...bras(1), 4.6, '#8a5a3c');
    const [, kn1] = jambe(1), [, kn0] = jambe(0);
    ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (const kn of [kn1, kn0]) { ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(hip[0] + (kn[0] - hip[0]) * .45, hip[1] + (kn[1] - hip[1]) * .45); ctx.stroke(); }
    const m = o.maillot || ['#fca5a5', '#ef4444', '#991b1b'];
    g = ctx.createLinearGradient(hip[0] - 8, sh[1], hip[0] + 10, hip[1]); g.addColorStop(0, m[0]); g.addColorStop(.45, m[1]); g.addColorStop(1, m[2]);
    ctx.fillStyle = g; ctx.beginPath();
    const n = [Math.cos(lean), Math.sin(lean)];
    ctx.moveTo(sh[0] - 7 * n[0], sh[1] - 7 * n[1]); ctx.lineTo(sh[0] + 7 * n[0], sh[1] + 7 * n[1]);
    ctx.lineTo(hip[0] + 7, hip[1] + 2); ctx.lineTo(hip[0] - 7, hip[1] + 2); ctx.closePath(); ctx.fill();
    g = ctx.createLinearGradient(x - 15, 0, x + 25, 0); g.addColorStop(0, '#c98b5e'); g.addColorStop(1, '#e8b48a');
    const [h0, k0, f0] = jambe(0); membre(ctx, h0, k0, f0, 6.6, g);
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(f0[0] + 3, f0[1], 5, 2.6, 0, 0, TAU); ctx.fill();
    const [, , f1] = jambe(1); ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.ellipse(f1[0] + 3, f1[1], 5, 2.6, 0, 0, TAU); ctx.fill();
    membre(ctx, ...bras(0), 5, g);
    g = ctx.createRadialGradient(head[0] + 2, head[1] - 3, 1, head[0], head[1], 8); g.addColorStop(0, '#f3c9a3'); g.addColorStop(1, '#a8703f');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(head[0], head[1], 7.5, 0, TAU); ctx.fill();
    ctx.fillStyle = o.cheveux || '#2b1a10'; ctx.beginPath(); ctx.arc(head[0] - 1.5, head[1] - 2.5, 7, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    if (o.masque) {   // masque d'ergospirométrie et son tuyau vers l'analyseur
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.ellipse(head[0] + 7, head[1] + 3, 4, 4.5, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(head[0] + 10, head[1] + 4); ctx.quadraticCurveTo(head[0] + 30, head[1] + 2, (o.masque[0] - X0) / s, (o.masque[1] - Y0) / s); ctx.stroke();
    }
    ctx.restore();
    return { tete: [x + head[0] * s, yb + head[1] * s], bras: [x + sh[0] * s, yb + sh[1] * s] };
  }
  /** Tapis roulant peint (bande qui défile, rouleaux, montant et console) de x0 à x1, dessus de la bande à y. */
  function tapis(ctx, x0, x1, y, phase, o = {}) {
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, y + 16, (x1 - x0) / 2 + 6, 5, 0, 0, TAU); ctx.fill();
    const g = ctx.createLinearGradient(0, y, 0, y + 12); g.addColorStop(0, '#475569'); g.addColorStop(1, '#0f172a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x0, y, x1 - x0, 12, 6); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y, x1 - x0, 12, 6); ctx.clip();
    ctx.strokeStyle = 'rgba(203,213,225,.35)'; ctx.lineWidth = 2;
    const pas = 14, dec = ((phase * 9) % pas + pas) % pas;
    for (let xx = x0 - pas + (pas - dec); xx < x1 + pas; xx += pas) { ctx.beginPath(); ctx.moveTo(xx, y + 1); ctx.lineTo(xx - 4, y + 11); ctx.stroke(); }
    ctx.restore();
    for (const xr of [x0 + 6, x1 - 6]) { ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(xr, y + 6, 4, 0, TAU); ctx.fill(); }
    // montant et console à l'avant
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1 - 4, y + 2); ctx.lineTo(x1 + 6, y - 62); ctx.stroke();
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(x1 - 4, y - 76, 26, 16, 4); ctx.fill();
    ctx.fillStyle = '#22d3ee'; ctx.fillRect(x1, y - 72, 18, 8);
    ctx.restore();
  }
  /** Bassin vu de côté (eau peinte) : x0, y0 (surface), w, h. */
  function eau(ctx, x0, y0, w, h, phase) {
    ctx.save();
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, 'rgba(56,189,248,.55)'); g.addColorStop(1, 'rgba(12,74,110,.7)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, y0 + h);
    for (let xx = x0; xx <= x0 + w; xx += 6) ctx.lineTo(xx, y0 + 2.2 * Math.sin(xx / 17 + phase * 3));
    ctx.lineTo(x0 + w, y0 + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(224,242,254,.85)'; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let xx = x0; xx <= x0 + w; xx += 6) { const yy = y0 + 2.2 * Math.sin(xx / 17 + phase * 3); xx === x0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.setLineDash([10, 8]); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x0, y0 + h * .62); ctx.lineTo(x0 + w, y0 + h * .62); ctx.stroke(); ctx.setLineDash([]);   // ligne d'eau
    ctx.restore();
  }
  /** Nageur peint (crawl) : tête en (x, y), vers la droite ; o.s échelle, o.bonnet couleur. */
  function nageur(ctx, x, y, phase, o = {}) {
    const s = o.s ?? 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const peau = '#d99a68';
    ctx.strokeStyle = peau; ctx.lineCap = 'round';
    // jambes qui battent
    for (const k of [0, 1]) { const a = Math.sin(phase * 8 + k * Math.PI) * 5; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-34, 3); ctx.lineTo(-62, 3 + a); ctx.stroke(); }
    // corps
    const g = ctx.createLinearGradient(0, -6, 0, 8); g.addColorStop(0, '#e8b48a'); g.addColorStop(1, '#a3633b');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(-16, 3, 22, 7, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1e3a8a'; ctx.beginPath(); ctx.ellipse(-33, 4, 7, 6, 0, 0, TAU); ctx.fill();
    // bras en moulinet
    const a = phase * 4;
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-4 + 26 * Math.cos(a), -2 + 22 * Math.sin(a)); ctx.stroke();
    ctx.globalAlpha *= .7; ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(-6 + 26 * Math.cos(a + Math.PI), 2 + 22 * Math.sin(a + Math.PI)); ctx.stroke(); ctx.globalAlpha /= .7;
    // tête et bonnet
    const gt = ctx.createRadialGradient(6, -3, 1, 8, 0, 9); gt.addColorStop(0, '#f3c9a3'); gt.addColorStop(1, '#a8703f');
    ctx.fillStyle = gt; ctx.beginPath(); ctx.arc(9, 0, 8, 0, TAU); ctx.fill();
    ctx.fillStyle = o.bonnet || '#facc15'; ctx.beginPath(); ctx.arc(9, -1, 8.4, Math.PI * .95, Math.PI * 2.05); ctx.fill();
    // éclaboussures
    ctx.fillStyle = 'rgba(224,242,254,.8)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-60 + i * 4 + Math.sin(phase * 9 + i) * 3, -3 - (i % 2) * 3, 1.8, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  /** Un appareil de mesure peint (analyseur, automate, lactatomètre) : boîtier, écran sombre, valeur lumineuse.
   *  `valeur` peut être '' (écran allumé, rien encore) ; o.coul couleur des chiffres ; o.taille. */
  function appareil(ctx, x, y, w, h, valeur, o = {}) {
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.roundRect(x + 3, y + 4, w, h, 8); ctx.fill();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#e2e8f0'); g.addColorStop(1, '#94a3b8');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.2; ctx.stroke();
    const ex = x + 6, ey = y + 6, ew = w - 12, eh = h - 12;
    const ge = ctx.createLinearGradient(0, ey, 0, ey + eh); ge.addColorStop(0, '#0b1f1a'); ge.addColorStop(1, '#03110d');
    ctx.fillStyle = ge; ctx.beginPath(); ctx.roundRect(ex, ey, ew, eh, 5); ctx.fill();
    if (valeur !== '') {
      ctx.fillStyle = o.coul || '#4ade80'; ctx.shadowColor = o.coul || '#4ade80'; ctx.shadowBlur = 6;
      ctx.font = `700 ${o.taille || 18}px 'Segoe UI', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(valeur), ex + ew / 2, ey + eh / 2 + 1);
    }
    ctx.restore();
  }
  /** Tube de prélèvement (sang) à bouchon violet, en (x, y) haut, h hauteur. */
  function tube(ctx, x, y, h = 34, o = {}) {
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
    const w = 10;
    ctx.fillStyle = o.liquide || '#991b1b'; ctx.beginPath(); ctx.roundRect(x - w / 2, y + h * .35, w, h * .65, [0, 0, 5, 5]); ctx.fill();
    ctx.strokeStyle = 'rgba(226,240,250,.85)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(x - w / 2, y, w, h, [0, 0, 5, 5]); ctx.stroke();
    ctx.fillStyle = o.bouchon || '#7c3aed'; ctx.fillRect(x - w / 2 - 1, y - 6, w + 2, 7);
    ctx.restore();
  }
  /** Fibre musculaire horizontale (le dessin du lexique, tourné) : x, y coin haut-gauche, longueur w, épaisseur h. */
  function fibreH(ctx, x, y, w, h) {
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(Math.PI / 2);
    window.MoleculesPeintes.fibre(ctx, 0, -w / 2, w / 2, h);
    ctx.restore();
  }
  /** Coupe transversale de muscle (biopsie colorée) : fibres de type I (rouge sombre, riches en myoglobine) et de
   *  type II (pâles) dans un champ rond (cx, cy, r). `types` : chaîne de 'I'/'II' séparés par des espaces, une par fibre
   *  (rangées en spirale) ; o.lum = Set d'indices allumés ; renvoie la position de chaque fibre. */
  function coupe(ctx, cx, cy, r, types, o = {}) {
    const T = types.split(' '), n = T.length, pos = [];
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(cx + 3, cy + 4, r + 4, 0, TAU); ctx.fill();
    const gf = ctx.createRadialGradient(cx, cy, r * .2, cx, cy, r + 4); gf.addColorStop(0, '#fdf2f8'); gf.addColorStop(1, '#f5d0dc');
    ctx.fillStyle = gf; ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, TAU); ctx.clip();
    const fr0 = r / Math.sqrt(n) * .95;
    for (let i = 0; i < n; i++) {
      const d = Math.sqrt((i + .5) / n) * r * .9, a = i * 2.39996;
      const px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d, rr = fr0 * (.88 + .12 * Math.sin(i * 7.1));
      pos.push([px, py, rr]);
      const I = T[i] === 'I';
      ctx.beginPath();
      for (let j = 0; j <= 7; j++) { const aj = j / 7 * TAU + i, q = rr * (.86 + .14 * Math.sin(j * 2.3 + i)); const qx = px + Math.cos(aj) * q, qy = py + Math.sin(aj) * q; j ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy); }
      ctx.closePath();
      const g = ctx.createRadialGradient(px - rr * .3, py - rr * .3, 1, px, py, rr);
      if (I) { g.addColorStop(0, '#e2566b'); g.addColorStop(1, '#7f1d2d'); } else { g.addColorStop(0, '#fff1f2'); g.addColorStop(1, '#fbb6c4'); }
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#9f1239'; ctx.lineWidth = 1.2; ctx.stroke();
      if (I) { ctx.fillStyle = 'rgba(255,220,180,.55)'; for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.arc(px + Math.cos(j * 1.3 + i) * rr * .5, py + Math.sin(j * 1.3 + i) * rr * .5, 1.3, 0, TAU); ctx.fill(); } }
      if (o.lum && o.lum.has(i)) { ctx.save(); ctx.strokeStyle = 'rgba(253,224,71,.95)'; ctx.lineWidth = 2.6; ctx.shadowColor = 'rgba(253,224,71,.9)'; ctx.shadowBlur = 8; ctx.stroke(); ctx.restore(); }
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(226,232,240,.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, TAU); ctx.stroke();
    return pos;
  }
  /** Myofibrille vue au microscope électronique (bande horizontale x, y, w, h) : stries Z, bandes A sombres, zones H claires.
   *  o.lesions : désorganisée (stries décalées, zone déchirée) ; renvoie la boîte de la lésion. */
  function myofibrille(ctx, x, y, w, h, o = {}) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#d6d3d1'); g.addColorStop(1, '#a8a29e');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    const ns = 4, p = w / ns, rangs = 3, hr = h / rangs;
    for (let r = 0; r < rangs; r++) for (let i = 0; i < ns; i++) {
      const dx = o.lesions ? Math.sin(r * 2.1 + i * 1.7) * p * .18 : 0, x0 = x + i * p + dx, yy = y + r * hr;
      ctx.fillStyle = 'rgba(41,37,36,.62)'; ctx.fillRect(x0 + p * .25, yy + 3, p * .5, hr - 6);   // bande A
      ctx.fillStyle = 'rgba(214,211,209,.75)'; ctx.fillRect(x0 + p * .45, yy + 3, p * .1, hr - 6);  // zone H
      ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x0 + (o.lesions ? Math.sin(i + r) * 6 : 0), yy + 2); ctx.lineTo(x0, yy + hr - 2); ctx.stroke();   // strie Z
    }
    let boite = null;
    if (o.lesions) {
      const lx = x + w * .42, ly = y + h * .2, lw = w * .3, lh = h * .62;
      ctx.fillStyle = 'rgba(120,113,108,.95)'; ctx.beginPath();
      for (let j = 0; j <= 12; j++) { const a = j / 12 * TAU, q = .75 + .25 * Math.sin(j * 3.1); const qx = lx + lw / 2 + Math.cos(a) * lw / 2 * q, qy = ly + lh / 2 + Math.sin(a) * lh / 2 * q; j ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy); }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(28,25,23,.7)'; ctx.lineWidth = 1.4; for (let j = 0; j < 6; j++) { ctx.beginPath(); ctx.moveTo(lx + j * lw / 6, ly + 6); ctx.lineTo(lx + j * lw / 6 + 8, ly + lh - 6); ctx.stroke(); }
      boite = [lx, ly, lw, lh];
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(226,232,240,.8)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.stroke();
    return boite;
  }
  /** Coupe de cuisse (imagerie) : peau, muscle (rouge), os (fémur) ; r = rayon du muscle. */
  function cuisse(ctx, cx, cy, r) {
    ctx.save();
    ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(cx, cy, r + 8, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, TAU); ctx.fill();
    const g = ctx.createRadialGradient(cx - r * .3, cy - r * .3, 2, cx, cy, r); g.addColorStop(0, '#e2566b'); g.addColorStop(1, '#8b1d2c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,220,.35)'; ctx.lineWidth = 1; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(i * 1.25) * r, cy + Math.sin(i * 1.25) * r); ctx.stroke(); }
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(cx + r * .1, cy + r * .05, r * .2, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
  /** Jauge verticale peinte (niveau 0..1) : x, y haut, w, h, couleur [r,g,b]. */
  function jauge(ctx, x, y, w, h, niveau, coul) {
    ctx.save();
    ctx.fillStyle = 'rgba(15,23,42,.55)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 5); ctx.fill();
    const hn = h * borne(niveau, 0, 1), g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, `rgb(${coul.map(v => v * .55).join(',')})`); g.addColorStop(.5, `rgb(${coul.join(',')})`); g.addColorStop(1, `rgb(${coul.map(v => v * .6).join(',')})`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x + 2, y + h - hn, w - 4, Math.max(0, hn - 1), 4); ctx.fill();
    ctx.strokeStyle = 'rgba(226,232,240,.7)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.roundRect(x, y, w, h, 5); ctx.stroke();
    ctx.restore();
  }

  /* ── Craie pilotée par le temps ───────────────────────────────────── */
  /** Axes d'un graphique (écrits à l'instant t) : o = { id, x, y (origine), w, h, gx: [[val, px]], gy: [[val, py]], lx, ly, t }. */
  function axes(c, k, o) {
    if (!k.ecrit(c, o.id + '_axes', o.t ?? 0)) return false;
    c.fleche(o.x, o.y, o.x + o.w, o.y, { couleur: 'faible', largeur: 1.6, tete: 8 });
    c.fleche(o.x, o.y, o.x, o.y - o.h, { couleur: 'faible', largeur: 1.6, tete: 8 });
    for (const [v, px] of o.gx || []) { c.ligne(px, o.y - 3, px, o.y + 3, { couleur: 'faible', largeur: 1.2, duree: .03 }); c.texte(typeof v === 'number' ? fr(v, 2) : v, px, o.y + 19, { couleur: 'faible', taille: 15, align: 'center', duree: .1 }); }
    for (const [v, py] of o.gy || []) { c.ligne(o.x - 3, py, o.x + 3, py, { couleur: 'faible', largeur: 1.2, duree: .03 }); c.texte(typeof v === 'number' ? fr(v, 2) : v, o.x - 6, py + 5, { couleur: 'faible', taille: 15, align: 'right', duree: .1 }); }
    if (o.ly) c.texte(o.ly, o.x + 6, o.y - o.h - 4, { couleur: 'faible', taille: 15, duree: .3 });
    if (o.lx) c.texte(o.lx, o.x + o.w, o.y + (o.lxDy ?? 38), { couleur: 'faible', taille: 15, align: 'right', duree: .3 });
    return true;
  }
  /** Barres peintes qui montent l'une après l'autre ; o = { id, y (base), echelle (px par unité), v0 (valeur de la base),
   *  barres: [{ x, w, v, coul: [r,g,b], t, texte?, haut? }] } — chaque barre monte en 0,9 s depuis son instant t, sa valeur
   *  s'écrit au-dessus quand elle est en place ; un repère `${id}_${i}` par barre. o.plage : [vmin, vmax] = une barre-intervalle. */
  function barres(c, k, o) {
    const t = k.t, v0 = o.v0 ?? 0;
    o.barres.forEach((b, i) => {
      if (t < b.t) return;
      const u = doux(part(t, b.t, b.t + .9)), hv = (b.v - v0) * o.echelle * u, y1 = o.y - hv;
      c.direct(() => {
        const x = c.ctx, g = x.createLinearGradient(b.x, 0, b.x + b.w, 0), col = b.coul;
        g.addColorStop(0, `rgba(${col.map(v => v * .6).join(',')},.95)`); g.addColorStop(.45, `rgba(${col.join(',')},.95)`); g.addColorStop(1, `rgba(${col.map(v => v * .55).join(',')},.95)`);
        x.fillStyle = g; x.beginPath(); x.roundRect(b.x, y1, b.w, Math.max(0, hv), [4, 4, 0, 0]); x.fill();
        if (b.plage) { const yb = o.y - (b.plage - v0) * o.echelle * u; x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(b.x, yb, b.w, 2); }
      });
      if (u >= 1 && k.ecrit(c, `${o.id}_v${i}`, b.t + .9)) c.texte(b.texte ?? fr(b.v, 2), b.x + b.w / 2, y1 - 8, { couleur: b.craie || 'blanc', taille: b.taille || 17, align: 'center', gras: true });
      c.repere(`${o.id}_${i}`, b.x - 4, y1 - 28, b.w + 8, o.y - y1 + 30, b.nom || `barre ${i + 1}`);
    });
  }
  /** Une courbe qui se trace dans le temps : o = { id, X(v), Y(v), pts: [[x, y]], t0, t1, coul, pointille, points (bool),
   *  lab, labX, labY, labCoul } ; renvoie le dernier point atteint. */
  function courbe(c, k, o) {
    const t = k.t; if (t < o.t0) return null;
    const u = part(t, o.t0, o.t1), n = o.pts.length - 1, f = u * n, i = Math.floor(f), fr2 = f - i;
    const vis = o.pts.slice(0, i + 1).map(p => [o.X(p[0]), o.Y(p[1])]);
    if (i < n) { const a = o.pts[i], b = o.pts[i + 1]; vis.push([o.X(a[0] + (b[0] - a[0]) * fr2), o.Y(a[1] + (b[1] - a[1]) * fr2)]); }
    c.direct(() => {
      const x = c.ctx; x.save(); x.strokeStyle = o.coul; x.lineWidth = 3.2; x.lineJoin = 'round'; x.lineCap = 'round';
      x.shadowColor = o.coul; x.shadowBlur = 8; if (o.pointille) x.setLineDash([9, 7]);
      x.beginPath(); vis.forEach(([px, py], j) => (j ? x.lineTo(px, py) : x.moveTo(px, py))); x.stroke(); x.setLineDash([]);
      if (o.points) { x.fillStyle = o.coul; for (let j = 0; j <= Math.min(i, n); j++) { x.beginPath(); x.arc(o.X(o.pts[j][0]), o.Y(o.pts[j][1]), 4.2, 0, TAU); x.fill(); } }
      x.restore();
    });
    if (u >= 1 && o.lab && k.ecrit(c, o.id + '_lab', o.t1)) c.texte(o.lab, o.labX, o.labY, { couleur: o.labCoul || 'blanc', taille: o.labTaille || 16, align: o.labAlign || 'left' });
    c.repere(o.id, Math.min(...vis.map(p => p[0])) - 4, Math.min(...vis.map(p => p[1])) - 6, Math.max(8, Math.max(...vis.map(p => p[0])) - Math.min(...vis.map(p => p[0])) + 8), Math.max(12, Math.max(...vis.map(p => p[1])) - Math.min(...vis.map(p => p[1])) + 12), o.nom || o.lab || o.id);
    return vis[vis.length - 1];
  }
  /** Une chaîne de cases reliées par des flèches, qui s'allument une à une : o = { id, x, y, w, h, ecart, dir ('h'|'v'),
   *  items: [{ txt, txt2?, t, coul? }], taille } ; repères `${id}_${i + 1}`. */
  function cases(c, k, o) {
    const dir = o.dir || 'h', e = o.ecart ?? 22, T = o.taille || 16;
    o.items.forEach((it, i) => {
      if (!k.ecrit(c, `${o.id}_c${i}`, it.t)) return;
      const bx = dir === 'h' ? o.x + i * (o.w + e) : o.x, by = dir === 'h' ? o.y : o.y + i * (o.h + e);
      const coul = it.coul || 'blanc';
      c.rect(bx, by, o.w, o.h, { couleur: coul, largeur: 1.8, fond: coul, fondAlpha: .08, arrondi: 8 });
      if (it.txt2) { c.texte(it.txt, bx + o.w / 2, by + o.h / 2 - 3, { couleur: coul, taille: T, align: 'center', max: o.w - 8 }); c.texte(it.txt2, bx + o.w / 2, by + o.h / 2 + T, { couleur: coul, taille: T, align: 'center', max: o.w - 8 }); }
      else c.texte(it.txt, bx + o.w / 2, by + o.h / 2 + T * .35, { couleur: coul, taille: T, align: 'center', max: o.w - 8 });
      if (i > 0) { if (dir === 'h') c.fleche(bx - e + 3, by + o.h / 2, bx - 3, by + o.h / 2, { couleur: 'jaune', largeur: 2, tete: 7 }); else c.fleche(bx + o.w / 2, by - e + 3, bx + o.w / 2, by - 3, { couleur: 'jaune', largeur: 2, tete: 7 }); }
      c.repere(`${o.id}_${i + 1}`, bx, by, o.w, o.h, it.txt + (it.txt2 ? ' ' + it.txt2 : ''));
    });
  }
  /** Encadré vert du résultat (lignes vertes dans un cadre vert) ; repère `nom`. */
  function encadre(c, k, nom, lignes, t, x, y, w, o = {}) {
    if (!k.ecrit(c, nom, t)) return;
    const T = o.taille || 17, h = lignes.length * (T + 7) + 14;
    c.rect(x, y, w, h, { couleur: 'vert', largeur: 2.2, fond: 'vert', fondAlpha: .1, arrondi: 10 });
    lignes.forEach((s, i) => c.texte(s, x + 12, y + 8 + T + i * (T + 7), { couleur: 'vert', taille: T, max: w - 24 }));
    c.repere(nom, x, y, w, h, o.label || lignes[0]);
  }
  /** Le piège, en rose, précédé de ⚠. */
  function piege(c, k, nom, txt, t, x, y, o = {}) {
    if (!k.ecrit(c, nom, t)) return;
    c.texte('⚠ ' + txt, x, y, { couleur: 'rose', taille: o.taille || 16, max: o.max, align: o.align });
    c.repere(nom, x - 4, y - 20, o.max || 500, 26, 'le piège');
  }
  /** Un tableau de document recréé à la craie et rempli cellule par cellule : o = { id, x, y, cols: [largeurs], h (hauteur
   *  d'une ligne), lignes: [[{ s, t, coul }]], t (instant des traits) } ; une cellule sans t est écrite avec les traits. */
  function tableau(c, k, o) {
    const W = o.cols.reduce((a, b) => a + b, 0), H = o.h * o.lignes.length, T = o.taille || 16;
    if (!k.ecrit(c, o.id + '_traits', o.t)) return;
    c.rect(o.x, o.y, W, H, { couleur: 'faible', largeur: 1.4, arrondi: 4 });
    for (let r = 1; r < o.lignes.length; r++) c.ligne(o.x, o.y + r * o.h, o.x + W, o.y + r * o.h, { couleur: 'tresfaible', largeur: 1.2, duree: .1 });
    let xx = o.x; for (let j = 0; j < o.cols.length - 1; j++) { xx += o.cols[j]; c.ligne(xx, o.y, xx, o.y + H, { couleur: 'tresfaible', largeur: 1.2, duree: .1 }); }
    // d'abord les cellules écrites avec les traits, puis chacune des autres à son instant (chacune son groupe d'écriture)
    for (const passe of [0, 1]) o.lignes.forEach((ln, r) => {
      let x0 = o.x;
      ln.forEach((cel, j) => {
        const cx = x0 + o.cols[j] / 2, cy = o.y + r * o.h + o.h / 2 + T * .35; x0 += o.cols[j];
        if (!cel || !cel.s) return;
        const tc = cel.t ?? o.t, avec = cel.t == null;
        if (passe === 0 ? !avec : avec) return;
        if (avec || k.ecrit(c, `${o.id}_${r}_${j}`, tc)) {
          c.texte(cel.s, cx, cy, { couleur: cel.coul || 'blanc', taille: cel.taille || T, align: 'center', max: o.cols[j] - 8, gras: !!cel.gras });
          if (cel.id) c.repere(cel.id, cx - o.cols[j] / 2, o.y + r * o.h, o.cols[j], o.h, cel.nom || cel.s);
        }
      });
    });
    c.repere(o.id, o.x, o.y, W, H, o.nom || 'le tableau du document');
  }

  window.NatMuscle = { borne, part, doux, fr, coureur, tapis, eau, nageur, appareil, tube, fibreH, coupe, myofibrille, cuisse, jauge,
    axes, barres, courbe, cases, encadre, piege, tableau };
})();
