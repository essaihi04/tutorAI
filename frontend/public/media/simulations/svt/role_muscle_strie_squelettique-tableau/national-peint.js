/*
 * Dessins peints de national.html (11 décembre 2026, audit de réalisme des vues voies, fibres, trois_voies, chaine,
 * restitution ; professeur règles 32, 35 et 43). Canvas brut, à appeler dans craie.direct, AVANT la craie.
 * Ce qui existe au lexique vient du lexique (glucose, acide lactique, O₂, mitochondrie, personne, pastille ATP) ;
 * ici seulement ce qui lui manque : le nageur et son couloir, le coureur et sa piste (même dessin que voies.html),
 * le chronomètre, le réservoir de phosphocréatine (même dessin et même rose que voies.html), la coupe transversale
 * d'un muscle (mosaïque de fibres de type I et II), la fibre de type I / II en gros plan, les trois sources de l'ATP,
 * le muscle et sa pince thermoélectrique (même dessin que chaleur.html) et des particules sans mémoire (flux).
 * Tout est fonction du temps de la scène : un saut (set_time, ?depart=) redonne la même image.
 */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const L = () => window.Lexique, LM = () => window.Lexique.muscle;
  /* Un nombre pseudo-aléatoire stable dans [0, 1[ pour un entier k (et une graine). */
  const hash = (k, g = 0) => { let s = Math.imul((k | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(g + 17, 0xc2b2ae35); s ^= s >>> 13; s = Math.imul(s, 0x27d4eb2f); s ^= s >>> 16; return (s >>> 0) / 4294967296; };
  const borne = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ── Particules sans mémoire ─────────────────────────────────────────────
   * flux({ t, t0, t1, taux, duree, actif, graine }) : les particules émises entre t0 et min(t, t1), une toutes les 1/taux s,
   * gardées si hash < actif(instant d'émission) ; renvoie celles encore en vol : [{ k, u (0..1 du trajet), te }]. */
  function flux(o) {
    const dt = 1 / Math.max(1e-6, o.taux), fin = Math.min(o.t, o.t1 ?? Infinity), out = [];
    if (fin < o.t0) return out;
    const k1 = Math.floor((fin - o.t0) / dt), k0 = Math.max(0, Math.floor((o.t - o.duree - o.t0) / dt));
    for (let k = k0; k <= k1; k++) {
      const te = o.t0 + k * dt, u = (o.t - te) / o.duree;
      if (u < 0 || u > 1) continue;
      const a = typeof o.actif === 'function' ? o.actif(te) : (o.actif ?? 1);
      if (hash(k, o.graine || 0) >= a) continue;
      out.push({ k, u, te });
    }
    return out;
  }
  /* Un point sur un arc de (x0, y0) à (x1, y1), bombé de `h` px vers le haut. */
  const arc = (x0, y0, x1, y1, u, h = 40) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - h * 4 * u * (1 - u)];

  /* ── Le nageur dans son couloir ─────────────────────────────────────────── */
  /** Le couloir d'eau vu de côté : eau en dégradé, vaguelettes, ligne de bouées rouges et blanches, mur au bout. */
  function couloir(ctx, x, y, w, h, o = {}) {
    const t = o.t || 0;
    ctx.save();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(125,211,252,.85)'); g.addColorStop(.35, 'rgba(14,165,233,.78)'); g.addColorStop(1, 'rgba(7,89,133,.85)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill();
    // carrelage du fond (lignes sombres) et reflets mouvants
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.clip();
    ctx.strokeStyle = 'rgba(2,44,74,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 8, y + h - 6); ctx.lineTo(x + w - 8, y + h - 6); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < Math.ceil(w / 26); i++) {
      const xx = x + ((i * 26 + t * 14) % (w + 26)) - 13, yy = y + h * (.35 + .4 * hash(i, 3));
      ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 6, yy - 2, xx + 12, yy); ctx.stroke();
    }
    ctx.restore();
    // surface de l'eau
    const ys = y + h * .38;
    ctx.strokeStyle = 'rgba(224,242,254,.9)'; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let xx = x + 2; xx <= x + w - 2; xx += 4) { const yy = ys + 1.6 * Math.sin(xx / 9 + t * 3); xx === x + 2 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy); }
    ctx.stroke();
    // ligne de bouées (en bas du couloir)
    const yb = y + h - 2;
    for (let xx = x + 6, i = 0; xx < x + w - 4; xx += 9, i++) {
      const gb = ctx.createRadialGradient(xx - 1.5, yb - 1.5, .5, xx, yb, 4.5);
      const rouge = Math.floor(i / 3) % 2 === 0;
      gb.addColorStop(0, '#fff'); gb.addColorStop(.5, rouge ? '#ef4444' : '#f1f5f9'); gb.addColorStop(1, rouge ? '#7f1d1d' : '#94a3b8');
      ctx.fillStyle = gb; ctx.beginPath(); ctx.ellipse(xx, yb, 4.6, 3.6, 0, 0, TAU); ctx.fill();
    }
    // murs du bassin (plots de départ)
    for (const xm of [x - 3, x + w - 5]) {
      const gm = ctx.createLinearGradient(xm, 0, xm + 8, 0); gm.addColorStop(0, '#cbd5e1'); gm.addColorStop(1, '#64748b');
      ctx.fillStyle = gm; ctx.beginPath(); ctx.roundRect(xm, y - 4, 8, h + 6, 2); ctx.fill();
    }
    ctx.restore();
    return { ys };
  }
  /**
   * Le nageur de crawl, vu de côté, posé à la surface (ys) ; tête vers `dir` (1 : vers la droite). phase (rad) : le battement
   * des bras ; `fort` (0..1) : un 100 m bref et violent (bras rapides, gerbes d'eau) ; o.bonnet : couleur du bonnet ;
   * o.repos : à l'arrêt, accroché au mur. k : échelle (1 → 54 px de long).
   */
  function nageur(ctx, x, ys, phase, o = {}) {
    const k = o.k ?? 1, dir = o.dir ?? 1, fort = o.fort ?? 0, peau = ['#f6c99d', '#d99a68', '#a3633b'];
    ctx.save(); ctx.translate(x, ys); ctx.scale(dir * k, k);
    if (o.repos) {
      // debout dans l'eau, la tête et les épaules dehors, accoudé au mur
      const g = ctx.createRadialGradient(-2, -14, 1, 0, -12, 8); g.addColorStop(0, peau[0]); g.addColorStop(1, peau[2]);
      ctx.fillStyle = peau[1]; ctx.beginPath(); ctx.ellipse(0, 0, 11, 6, 0, Math.PI, TAU); ctx.fill();
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -11, 7, 0, TAU); ctx.fill();
      ctx.fillStyle = o.bonnet || '#facc15'; ctx.beginPath(); ctx.arc(0, -12, 7.3, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.fillRect(1, -12, 6, 2.4);
      ctx.restore(); return;
    }
    // corps à demi immergé : le bas est voilé par l'eau
    const ond = Math.sin(phase * 2) * 1.2;
    ctx.save();
    const gc = ctx.createLinearGradient(0, -6, 0, 6); gc.addColorStop(0, peau[0]); gc.addColorStop(.6, peau[1]); gc.addColorStop(1, peau[2]);
    ctx.fillStyle = gc; ctx.beginPath(); ctx.ellipse(-4, 1 + ond * .3, 18, 5.4, -.03, 0, TAU); ctx.fill();
    // maillot
    ctx.fillStyle = '#1e3a8a'; ctx.beginPath(); ctx.ellipse(-17, 2, 6, 4.6, 0, 0, TAU); ctx.fill();
    // jambes qui battent (ciseau)
    for (const s of [-1, 1]) {
      const a = Math.sin(phase * (3 + 3 * fort) + (s > 0 ? Math.PI : 0)) * (.18 + .12 * fort);
      ctx.strokeStyle = s > 0 ? peau[1] : peau[2]; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-21, 2); ctx.lineTo(-38, 2 + 16 * Math.sin(a)); ctx.stroke();
    }
    ctx.restore();
    // l'eau recouvre le bas du corps
    ctx.fillStyle = 'rgba(14,165,233,.45)'; ctx.fillRect(-44, 2.5, 80, 8);
    // bras : l'un sort de l'eau et passe en avant, l'autre tire sous l'eau
    for (const s of [0, 1]) {
      const p = (phase + s * Math.PI) % TAU, epaule = [9, -1];
      let main;
      if (p < Math.PI) { const a = p / Math.PI; main = [epaule[0] - 22 + 44 * a, epaule[1] - 18 * Math.sin(a * Math.PI)]; }   // retour aérien
      else { const a = (p - Math.PI) / Math.PI; main = [epaule[0] + 22 - 44 * a, epaule[1] + 9 * Math.sin(a * Math.PI)]; }       // traction sous l'eau
      const coude = [(epaule[0] + main[0]) / 2, Math.min(epaule[1], main[1]) - 4];
      ctx.strokeStyle = p < Math.PI ? peau[1] : 'rgba(217,154,104,.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(...epaule); ctx.lineTo(...coude); ctx.lineTo(...main); ctx.stroke();
      if (p > Math.PI * .85 && p < Math.PI * 1.25) { // la main entre dans l'eau : gerbe
        ctx.fillStyle = 'rgba(240,249,255,.85)';
        for (let i = 0; i < 4 + 4 * fort; i++) { const a = -Math.PI * (.15 + .7 * hash(i, s)), r = 4 + 8 * fort * hash(i + 9, s); ctx.beginPath(); ctx.arc(main[0] + Math.cos(a) * r, -1 + Math.sin(a) * r, 1.3, 0, TAU); ctx.fill(); }
      }
    }
    // tête : bonnet, lunettes
    const gt = ctx.createRadialGradient(18, -5, 1, 19, -3, 7.5); gt.addColorStop(0, peau[0]); gt.addColorStop(1, peau[2]);
    ctx.fillStyle = gt; ctx.beginPath(); ctx.arc(19, -2, 6.6, 0, TAU); ctx.fill();
    ctx.fillStyle = o.bonnet || '#facc15'; ctx.beginPath(); ctx.arc(18, -3, 6.9, Math.PI * .95, Math.PI * 1.85); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(19, -4, 6, 2.6, 1); ctx.fill();
    // remous derrière les pieds
    ctx.fillStyle = 'rgba(240,249,255,.6)';
    for (let i = 0; i < 3 + 5 * fort; i++) { ctx.beginPath(); ctx.arc(-40 - 6 * hash(i, 7) - 4 * Math.sin(phase * 4 + i), -1 + 4 * (hash(i, 8) - .5), 1.2 + fort, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  /* ── Le coureur et sa piste (même dessin que voies.html) ─────────────────── */
  function membre(ctx, a, b, c, larg, couleur) {
    ctx.strokeStyle = couleur; ctx.lineWidth = larg; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
  }
  function coureur(ctx, x, yb, phase, court, k = 1) {
    ctx.save(); ctx.translate(x, yb); ctx.scale(k, k); x = 0; yb = 0;
    const lean = court ? 0.22 : 0.05;
    const hip = [x, yb - 35], sh = [x + 24 * Math.sin(lean), yb - 35 - 24 * Math.cos(lean)];
    const head = [sh[0] + 4 * Math.sin(lean) + 2, sh[1] - 10];
    const jambe = (q) => {
      const s = Math.sin(phase + q * Math.PI), co = Math.cos(phase + q * Math.PI);
      const a = court ? 0.62 * s : (q ? -0.06 : 0.08), plie = court ? 0.25 + 0.95 * Math.max(0, -co) : 0.05;
      const knee = [hip[0] + 17 * Math.sin(a), hip[1] + 17 * Math.cos(a)], b = a - plie;
      return [hip, knee, [knee[0] + 18 * Math.sin(b), knee[1] + 18 * Math.cos(b)]];
    };
    const bras = (q) => {
      const s = Math.sin(phase + q * Math.PI);
      const a = court ? -0.75 * s : (q ? 0.12 : -0.1), coude = [sh[0] + 13 * Math.sin(a), sh[1] + 13 * Math.cos(a)];
      const b = court ? a + 1.5 : a + 0.15;
      return [sh, coude, [coude[0] + 12 * Math.sin(b), coude[1] + 12 * Math.cos(b)]];
    };
    let g = ctx.createRadialGradient(x + 4, yb + 1, 1, x + 4, yb + 1, 22); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x + 4, yb + 1, 22, 4.5, 0, 0, TAU); ctx.fill();
    membre(ctx, ...jambe(1), 6.2, '#8a5a3c'); membre(ctx, ...bras(1), 4.6, '#8a5a3c');
    const [, kn1] = jambe(1), [, kn0] = jambe(0);
    ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (const kn of [kn1, kn0]) { ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(hip[0] + (kn[0] - hip[0]) * .45, hip[1] + (kn[1] - hip[1]) * .45); ctx.stroke(); }
    g = ctx.createLinearGradient(hip[0] - 8, sh[1], hip[0] + 10, hip[1]); g.addColorStop(0, '#fca5a5'); g.addColorStop(.45, '#ef4444'); g.addColorStop(1, '#991b1b');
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
    ctx.fillStyle = '#2b1a10'; ctx.beginPath(); ctx.arc(head[0] - 1.5, head[1] - 2.5, 7, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.restore();
  }
  /** La piste d'athlétisme : bande rouge brique grenue, lignes blanches de couloir. */
  function piste(ctx, x0, x1, y, h) {
    ctx.save();
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#c2573a'); g.addColorStop(.5, '#a8432a'); g.addColorStop(1, '#7c2d1b');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x0, y, x1 - x0, h, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,200,.16)';
    for (let i = 0; i < (x1 - x0) * h / 30; i++) ctx.fillRect(x0 + hash(i, 1) * (x1 - x0), y + hash(i, 2) * h, 1.4, 1.4);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.6;
    for (const yy of [y + 1.5, y + h - 1.5]) { ctx.beginPath(); ctx.moveTo(x0 + 2, yy); ctx.lineTo(x1 - 2, yy); ctx.stroke(); }
    ctx.restore();
  }
  /**
   * Un chronomètre : boîtier de métal, couronne et poussoirs, cadran blanc gradué, aiguille rouge des secondes, petit
   * compteur des minutes. `secondes` : le temps qu'il marque.
   */
  function chrono(ctx, cx, cy, r, secondes) {
    ctx.save();
    // couronne et poussoirs
    let g = ctx.createLinearGradient(cx - 6, 0, cx + 6, 0); g.addColorStop(0, '#6b7280'); g.addColorStop(.5, '#f3f4f6'); g.addColorStop(1, '#4b5563');
    ctx.fillStyle = g; ctx.fillRect(cx - 5, cy - r - 13, 10, 10); ctx.fillRect(cx - 8, cy - r - 17, 16, 5);
    ctx.save(); ctx.translate(cx, cy); for (const a of [-.75, .75]) { ctx.save(); ctx.rotate(a); ctx.fillStyle = g; ctx.fillRect(-4, -r - 9, 8, 9); ctx.restore(); } ctx.restore();
    // boîtier
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    g = ctx.createRadialGradient(cx - r * .4, cy - r * .5, r * .2, cx, cy, r * 1.05); g.addColorStop(0, '#f9fafb'); g.addColorStop(.6, '#9ca3af'); g.addColorStop(1, '#374151');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent';
    // cadran
    g = ctx.createRadialGradient(cx, cy - r * .3, r * .1, cx, cy, r * .88); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e7e5e4');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * .86, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#1f2937';
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * TAU - Math.PI / 2, l = i % 5 ? r * .07 : r * .14;
      ctx.lineWidth = i % 5 ? .8 : 1.6; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * .8, cy + Math.sin(a) * r * .8); ctx.lineTo(cx + Math.cos(a) * (r * .8 - l), cy + Math.sin(a) * (r * .8 - l)); ctx.stroke();
    }
    // petit compteur des minutes
    const mx = cx, my = cy + r * .36, mr = r * .2, mn = secondes / 60;
    ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.stroke();
    const am = (mn % 30) / 30 * TAU - Math.PI / 2;
    ctx.strokeStyle = '#111827'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(am) * mr * .85, my + Math.sin(am) * mr * .85); ctx.stroke();
    // aiguille des secondes
    const as = (secondes % 60) / 60 * TAU - Math.PI / 2;
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - Math.cos(as) * r * .15, cy - Math.sin(as) * r * .15); ctx.lineTo(cx + Math.cos(as) * r * .76, cy + Math.sin(as) * r * .76); ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(cx, cy, r * .07, 0, TAU); ctx.fill();
    // reflet du verre
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(cx - r * .3, cy - r * .45, r * .35, r * .14, -.5, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* ── Le réservoir de phosphocréatine (même dessin et même rose que voies.html) ── */
  function reservoirPC(ctx, x, y, w, h, niv) {
    const haut = '#fbcfe8', bas = '#be185d', ry = Math.min(5, w * .14), yl = y + h * (1 - borne(niv));
    ctx.save();
    ctx.fillStyle = 'rgba(200,225,255,.07)'; ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fill();
    let g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, bas); g.addColorStop(.42, haut); g.addColorStop(1, bas);
    ctx.fillStyle = g; ctx.globalAlpha = .88;
    ctx.beginPath(); ctx.moveTo(x, yl); ctx.lineTo(x, y + h); ctx.ellipse(x + w / 2, y + h, w / 2, ry, 0, Math.PI, 0, true); ctx.lineTo(x + w, yl); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    g = ctx.createLinearGradient(0, yl - ry, 0, yl + ry); g.addColorStop(0, haut); g.addColorStop(1, bas);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x + w / 2, yl, w / 2, ry, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(225,238,255,.6)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.ellipse(x + w / 2, y + h, w / 2, ry, 0, Math.PI, 0, true); ctx.lineTo(x + w, y); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + w / 2, y, w / 2, ry, 0, 0, TAU); ctx.stroke();
    g = ctx.createLinearGradient(x + 3, 0, x + 10, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.32)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x + 3, y + 6, 7, h - 10);
    ctx.restore();
  }

  /* ── La fibre musculaire de type I ou II, en long (gros plan) ──────────────────
   * Type I : fine, rouge sombre (myoglobine), bordée de capillaires, pleine de mitochondries (lexique) ;
   * type II : grosse, pâle, peu de mitochondries. (x, y) coin haut-gauche, w × h ; o.mito : nombre de mitochondries
   * montrées ; o.lueurMito (0..1) : elles s'allument ; o.f (0..1) : contraction (la fibre se raccourcit et s'épaissit) ;
   * o.fatigue (0..1) : la fibre pâlit. Renvoie les centres des mitochondries. */
  function fibreType(ctx, x, y, w, h, type, o = {}) {
    const I = type === 'I', f = o.f || 0, fat = o.fatigue || 0;
    const hh = h * (I ? .62 : .92) * (1 + .1 * f), ww = w * (1 - .1 * f), xc = x + w / 2, yc = y + h / 2, x0 = xc - ww / 2, y0 = yc - hh / 2;
    ctx.save();
    // capillaires (type I : deux vaisseaux le long de la fibre ; type II : un seul, fin)
    const vaisseau = (yy, ep) => {
      const g = ctx.createLinearGradient(0, yy - ep / 2, 0, yy + ep / 2); g.addColorStop(0, '#fda4af'); g.addColorStop(.5, '#dc2626'); g.addColorStop(1, '#7f1d1d');
      ctx.strokeStyle = g; ctx.lineWidth = ep; ctx.lineCap = 'round'; ctx.beginPath();
      for (let xx = x0 - 4; xx <= x0 + ww + 4; xx += 6) { const v = yy + 1.5 * Math.sin(xx / 13); xx === x0 - 4 ? ctx.moveTo(xx, v) : ctx.lineTo(xx, v); }
      ctx.stroke();
    };
    if (I) { vaisseau(y0 - 4, 4.4); vaisseau(y0 + hh + 4, 4.4); } else vaisseau(y0 + hh + 3, 2.4);
    // le corps de la fibre
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + hh);
    const c = I ? ['#5e0f1b', '#a3202f', '#d0505c', '#9b1d2c', '#4f0c16'] : ['#b05a68', '#e9a3ad', '#fbd5da', '#e3a0aa', '#a45362'];
    [0, .25, .5, .75, 1].forEach((p, i) => g.addColorStop(p, c[i]));
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x0, y0, ww, hh, hh * .45); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, ww, hh, hh * .45); ctx.clip();
    ctx.globalAlpha = I ? .25 : .18; ctx.strokeStyle = I ? '#2a0208' : '#7a2836'; ctx.lineWidth = 2;
    for (let xx = x0 + 5; xx < x0 + ww; xx += 7 * (1 - .1 * f)) { ctx.beginPath(); ctx.moveTo(xx, y0); ctx.lineTo(xx, y0 + hh); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // noyaux au bord
    for (let i = 0; i < 2; i++) {
      const nx = x0 + ww * (.3 + .4 * i), ny = i ? y0 + hh - 4 : y0 + 4;
      const gn = ctx.createRadialGradient(nx - 1, ny - 1, .5, nx, ny, 5); gn.addColorStop(0, '#d8b4fe'); gn.addColorStop(.6, '#7e22ce'); gn.addColorStop(1, '#3b0764');
      ctx.fillStyle = gn; ctx.beginPath(); ctx.ellipse(nx, ny, 6, 2.6, 0, 0, TAU); ctx.fill();
    }
    if (fat > 0) { ctx.fillStyle = `rgba(226,232,240,${.45 * fat})`; ctx.fillRect(x0, y0, ww, hh); }
    ctx.restore();
    // mitochondries (lexique), en rangées entre les myofibrilles
    const n = o.mito ?? (I ? 6 : 2), pts = [];
    const rx = Math.min(13, ww / (n + 1) * .42 + 4), ry = Math.min(hh * .2, 7);
    for (let i = 0; i < n; i++) {
      const mx = x0 + ww * (i + .7) / (n + .4), my = yc + (i % 2 ? hh * .2 : -hh * .2);
      if (o.lueurMito > 0) {
        const gl = ctx.createRadialGradient(mx, my, 2, mx, my, rx * 1.8); gl.addColorStop(0, `rgba(250,204,21,${.55 * o.lueurMito})`); gl.addColorStop(1, 'rgba(250,204,21,0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(mx, my, rx * 1.8, 0, TAU); ctx.fill();
      }
      L().mitochondrie(ctx, mx, my, rx, ry, { cretes: 4, graine: 3 + i, grains: 2 });
      pts.push([mx, my]);
    }
    ctx.restore();
    return { x0, y0, w: ww, h: hh, mito: pts };
  }

  /* ── La coupe transversale d'un muscle : une mosaïque de 100 fibres ──────────
   * planCoupe(nI, nII, graine) : 100 cellules hexagonales irrégulières (sommets partagés, décalés de façon stable), triées
   * de haut en bas pour le comptage ; les nI premières tirées au sort sont de type I, les nII suivantes de type II,
   * le reste (non compté par le document) reste neutre. Coordonnées relatives au centre, pour un rayon 1. */
  function planCoupe(nI, nII, graine = 1) {
    const s = 0.105, cand = [];
    for (let q = -12; q <= 12; q++) for (let r = -12; r <= 12; r++) {
      const cx = s * Math.sqrt(3) * (q + r / 2), cy = s * 1.5 * r;
      cand.push({ q, r, cx, cy, d: Math.hypot(cx * 1, cy * 1.08) + .02 * hash(q * 31 + r, graine) });
    }
    cand.sort((a, b) => a.d - b.d);
    const cel = cand.slice(0, 100);
    const sommet = (cx, cy, k) => {
      const a = Math.PI / 180 * (60 * k - 30), vx = cx + s * Math.cos(a), vy = cy + s * Math.sin(a);
      const key = Math.round(vx * 1000) * 7919 + Math.round(vy * 1000);
      return [vx + s * .26 * (hash(key, graine) - .5), vy + s * .26 * (hash(key, graine + 5) - .5)];
    };
    cel.forEach(c => { c.pts = [0, 1, 2, 3, 4, 5].map(k => sommet(c.cx, c.cy, k)); });
    const ordre = cel.map((c, i) => [hash(i, graine + 11), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
    ordre.forEach((i, j) => { cel[i].type = j < nI ? 'I' : j < nI + nII ? 'II' : 'autre'; });
    const parRang = (ty) => cel.filter(c => c.type === ty).sort((a, b) => (a.cy - b.cy) || (a.cx - b.cx));
    parRang('I').forEach((c, j) => { c.rang = j; }); parRang('II').forEach((c, j) => { c.rang = j; });
    return { cel, s, rmax: Math.max(...cel.map(c => Math.hypot(c.cx, c.cy))) + s };
  }
  /**
   * Peint la coupe (centre cx, cy ; rayon R) : épimysium nacré, fibres serrées (type I rouge sombre piqué de mitochondries,
   * bordé de capillaires ; type II pâle et un peu plus grosse ; les autres beige), lueur jaune sur les fibres comptées.
   * o.compteI / o.compteII : combien de fibres de chaque type sont déjà allumées (comptées) ; o.vif : 'I' | 'II' (le type
   * qu'on compte en ce moment, plus vif) ; o.alpha ; o.souligne : 'II' — les fibres de ce type brillent (chaîne).
   */
  function coupe(ctx, cx, cy, R, plan, o = {}) {
    const k = R / plan.rmax, a = o.alpha ?? 1;
    if (a <= .01) return;
    ctx.save(); ctx.globalAlpha *= a;
    // épimysium (gaine conjonctive) : anneau nacré
    ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    let g = ctx.createRadialGradient(cx - R * .3, cy - R * .3, R * .2, cx, cy, R * 1.08);
    g.addColorStop(0, '#fff7ed'); g.addColorStop(.8, '#e7dccb'); g.addColorStop(1, '#a8977c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.04, R * 1.04 / 1.08, 0, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent';
    for (const c of plan.cel) {
      const ctr = [cx + c.cx * k, cy + c.cy * k], ret = c.type === 'II' ? .94 : c.type === 'I' ? .82 : .86;
      const pts = c.pts.map(([px, py]) => [ctr[0] + (cx + px * k - ctr[0]) * ret, ctr[1] + (cy + py * k - ctr[1]) * ret]);
      const rr = plan.s * k;
      const col = c.type === 'I' ? ['#e05a68', '#a3202f', '#5e0f1b'] : c.type === 'II' ? ['#fff1f2', '#f4b8c0', '#c27a86'] : ['#f5e6d3', '#d9bfa0', '#a08466'];
      g = ctx.createRadialGradient(ctr[0] - rr * .3, ctr[1] - rr * .3, rr * .1, ctr[0], ctr[1], rr);
      g.addColorStop(0, col[0]); g.addColorStop(.6, col[1]); g.addColorStop(1, col[2]);
      ctx.fillStyle = g; ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.fill();
      if (c.type === 'I' && rr > 5) { // mitochondries : petits grains orangés
        ctx.fillStyle = 'rgba(255,190,110,.85)';
        for (let i = 0; i < 4; i++) { const an = hash(i + c.q * 13, c.r) * TAU, d = rr * .45 * hash(i, c.q + c.r); ctx.beginPath(); ctx.arc(ctr[0] + Math.cos(an) * d, ctr[1] + Math.sin(an) * d, Math.max(.9, rr * .09), 0, TAU); ctx.fill(); }
      }
      if (c.type === 'I') { // capillaire à un coin
        const [px, py] = c.pts[c.q & 1 ? 0 : 3]; const vx = cx + px * k, vy = cy + py * k;
        const gc = ctx.createRadialGradient(vx - .6, vy - .6, .2, vx, vy, rr * .22); gc.addColorStop(0, '#fecaca'); gc.addColorStop(1, '#991b1b');
        ctx.fillStyle = gc; ctx.beginPath(); ctx.arc(vx, vy, Math.max(1.4, rr * .2), 0, TAU); ctx.fill();
      }
      const compte = c.type === 'I' ? (o.compteI || 0) : c.type === 'II' ? (o.compteII || 0) : 0;
      const souligne = o.souligne && c.type === o.souligne;
      if ((c.rang != null && c.rang < compte) || souligne) {
        const vif = o.vif === c.type && c.rang === Math.floor(compte) - 1;
        ctx.save(); ctx.strokeStyle = vif ? 'rgba(254,240,138,1)' : souligne ? `rgba(250,204,21,${.55 + .35 * (o.pulse || 0)})` : 'rgba(250,204,21,.75)';
        ctx.lineWidth = vif ? 2.6 : 1.6; ctx.shadowColor = 'rgba(250,204,21,.9)'; ctx.shadowBlur = vif ? 10 : 4;
        ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.stroke(); ctx.restore();
      }
    }
    ctx.restore();
  }
  /** Le centre (coordonnées du dessin) de la fibre de type `ty` de rang `rang` dans une coupe peinte en (cx, cy, R). */
  function centreFibre(plan, cx, cy, R, ty, rang) {
    const k = R / plan.rmax, c = plan.cel.find(e => e.type === ty && e.rang === rang) || plan.cel[0];
    return [cx + c.cx * k, cy + c.cy * k];
  }

  /* ── Les trois sources de l'ATP dans la fibre (gros plan) ────────────────────
   * sources(ctx, G, E) : G = { x, y, w, h } la bande de fibre ; E = { t, act: { pc, lact, aero } (0..1, l'activité de chaque
   * voie), pcNiv (0..1, le niveau du réservoir), lactique (0..1, l'acide lactique accumulé), o2 (bool, O₂ présent),
   * mitos (nombre de mitochondries, défaut 1), estompe: { pc, lact, aero } (0..1 : voie hors sujet pâlie) }.
   * Renvoie les points de sortie de l'ATP : { pc, lact, aero } = [x, y], et les boîtes des trois sources. */
  function sources(ctx, G, E) {
    const t = E.t || 0, act = E.act || {}, es = E.estompe || {};
    const yc = G.y + G.h * .5, xs = { pc: G.x + G.w * .15, lact: G.x + G.w * .5, aero: G.x + G.w * .84 };
    ctx.save();
    // la bande de fibre : rouge sombre, striée
    let g = ctx.createLinearGradient(0, G.y, 0, G.y + G.h);
    g.addColorStop(0, 'rgba(94,15,27,.78)'); g.addColorStop(.3, 'rgba(160,40,56,.62)'); g.addColorStop(.6, 'rgba(176,52,66,.55)'); g.addColorStop(1, 'rgba(79,12,22,.8)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(G.x, G.y, G.w, G.h, Math.min(26, G.h * .35)); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(40,2,10,.25)'; ctx.lineWidth = 2;
    for (let xx = G.x + 6; xx < G.x + G.w; xx += 10) { ctx.beginPath(); ctx.moveTo(xx, G.y); ctx.lineTo(xx, G.y + G.h); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(253,164,175,.55)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.roundRect(G.x, G.y, G.w, G.h, Math.min(26, G.h * .35)); ctx.stroke();
    const h = G.h, boites = {};
    // 1. phosphocréatine : le réservoir rose
    ctx.save(); ctx.globalAlpha *= 1 - .7 * (es.pc || 0);
    const rw = Math.min(30, h * .4), rh = h * .64;
    reservoirPC(ctx, xs.pc - rw / 2, yc - rh / 2, rw, rh, E.pcNiv ?? 1);
    if (act.pc > .05) { const gl = ctx.createRadialGradient(xs.pc, yc, 3, xs.pc, yc, rh * .8); gl.addColorStop(0, `rgba(244,114,182,${.35 * act.pc})`); gl.addColorStop(1, 'rgba(244,114,182,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(xs.pc, yc, rh * .8, 0, TAU); ctx.fill(); }
    ctx.restore();
    boites.pc = [xs.pc - rw / 2 - 6, yc - rh / 2 - 8, rw + 12, rh + 16];
    // 2. fermentation lactique : un glucose (lexique) se coupe en deux, chaque moitié devient un acide lactique (lexique)
    ctx.save(); ctx.globalAlpha *= 1 - .7 * (es.lact || 0);
    const e = Math.min(.36, h / 200), xg = xs.lact - G.w * .07, cyc = act.lact > .02 ? (t * (.8 + 1.4 * act.lact)) % 1 : 0;
    const coupeU = borne((cyc - .3) / .4);
    L().glucose(ctx, xg, yc - h * .12, { echelle: e, coupe: coupeU, ecart: 22 });
    // les acides lactiques accumulés, en tas à droite
    const nL = Math.round(borne(E.lactique || 0) * 6);
    for (let i = 0; i < nL; i++) L().acideLactique(ctx, xs.lact + G.w * .08 + (i % 3) * 3 * 28 * e * .55, yc + h * .14 - Math.floor(i / 3) * 16 * e * 2 + (i % 2) * 3, { echelle: e * .8 });
    ctx.restore();
    boites.lact = [xg - 5 * 28 * e / 2 - 30, G.y + 4, G.w * .3, h - 8];
    // 3. respiration : mitochondrie (lexique) ; le dioxygène (lexique) y entre
    ctx.save(); ctx.globalAlpha *= 1 - .7 * (es.aero || 0);
    const nm = E.mitos ?? 1, mrx = Math.min(34, G.w * .07), mry = Math.min(h * .25, 19);
    for (let i = 0; i < nm; i++) {
      const mx = xs.aero + (nm > 1 ? (i - (nm - 1) / 2) * mrx * 2.3 : 0), my = yc + h * .08;
      L().mitochondrie(ctx, mx, my, mrx, mry, { cretes: 6, graine: 7 + i });
    }
    if (E.o2 !== false) {
      const parts = flux({ t, t0: 0, taux: 2.4, duree: 1.1, actif: () => act.aero || 0, graine: 41 });
      for (const p of parts) { const [px, py] = arc(xs.aero - G.w * .13, G.y + 10, xs.aero, yc + h * .08, p.u, -6); L().o2(ctx, px, py, { echelle: .55, alpha: 1 - Math.max(0, p.u - .8) * 5 }); }
    }
    ctx.restore();
    boites.aero = [xs.aero - G.w * .15, G.y + 2, G.w * .29, h - 4];
    ctx.restore();
    return { pc: [xs.pc, yc - rh / 2], lact: [xs.lact + G.w * .02, yc - h * .1], aero: [xs.aero, yc - mry], boites, xs, yc };
  }
  /** Une pastille ATP du lexique (dorée), avec un halo de la couleur de sa voie. */
  function pastilleVoie(ctx, x, y, couleur, r = 9, alpha = 1) {
    ctx.save(); ctx.globalAlpha *= alpha;
    const gl = ctx.createRadialGradient(x, y, r * .6, x, y, r * 1.9); gl.addColorStop(0, couleur); gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha *= .55; ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, r * 1.9, 0, TAU); ctx.fill(); ctx.globalAlpha /= .55;
    LM().pastille(ctx, x, y, 'ATP', { r });
    ctx.restore();
  }
  /** Une barre de verre (tube) qui se remplit de pastilles ATP empilées : segments [[couleur, hauteur px]] du bas vers le haut. */
  function barreATP(ctx, x, yb, w, H, segs) {
    ctx.save();
    ctx.fillStyle = 'rgba(200,225,255,.06)'; ctx.fillRect(x, yb - H, w, H);
    let y = yb;
    for (const [col, hh] of segs) {
      if (hh <= .2) continue;
      const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, col); g.addColorStop(.45, 'rgba(255,255,255,.55)'); g.addColorStop(.55, col); g.addColorStop(1, col);
      ctx.globalAlpha = .78; ctx.fillStyle = g; ctx.fillRect(x, y - hh, w, hh); ctx.globalAlpha = 1;
      // les pastilles empilées (texture)
      ctx.save(); ctx.beginPath(); ctx.rect(x, y - hh, w, hh); ctx.clip();
      const r = 4.2, nx = Math.max(1, Math.floor(w / (2 * r + 3)));
      for (let j = 0; j * (2 * r + 1) < hh + r; j++) for (let i = 0; i < nx; i++) {
        const px = x + (i + .5 + (j % 2 ? .25 : -.25)) * w / nx, py = y - r - j * (2 * r + 1);
        const gp = ctx.createRadialGradient(px - 1.2, py - 1.2, .4, px, py, r); gp.addColorStop(0, '#fff1c2'); gp.addColorStop(.6, '#fabe3c'); gp.addColorStop(1, '#8a5a06');
        ctx.globalAlpha = .55; ctx.fillStyle = gp; ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
      }
      ctx.restore(); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(15,23,42,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - hh); ctx.lineTo(x + w, y - hh); ctx.stroke();
      y -= hh;
    }
    // le verre
    ctx.strokeStyle = 'rgba(225,238,255,.6)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, yb - H); ctx.lineTo(x, yb); ctx.lineTo(x + w, yb); ctx.lineTo(x + w, yb - H); ctx.stroke();
    const gv = ctx.createLinearGradient(x + 3, 0, x + 10, 0); gv.addColorStop(0, 'rgba(255,255,255,0)'); gv.addColorStop(.5, 'rgba(255,255,255,.22)'); gv.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gv; ctx.fillRect(x + 3, yb - H + 4, 7, H - 8);
    ctx.restore();
  }

  /* ── Le muscle et sa pince thermoélectrique (même dessin que chaleur.html) ─────
   * Peint dans le repère de chaleur.html (muscle d'axe x = 95, potence en y = 47), mis à l'échelle k et posé en (ox, oy).
   * f : contraction (0..1) ; chaleur : déviation de l'aiguille (0..1). */
  const MX = 95;
  function formeMuscle(f) {
    const y0 = 58, y1 = y0 + 28, Lb = 150 * (1 - 0.12 * f), W = 74 * (1 + 0.12 * f), y2 = y1 + Lb, y3 = y2 + 32;
    return { y0, y1, y2, y3, Lb, W, py: y1 + Lb * 0.5 };
  }
  function tendon(ctx, x, ya, yb, wa, wb) {
    const g = ctx.createLinearGradient(x - wa, 0, x + wa, 0);
    g.addColorStop(0, '#bdb8ae'); g.addColorStop(.35, '#f6f3ec'); g.addColorStop(.55, '#ffffff'); g.addColorStop(1, '#cbc5ba');
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(x - wa / 2, ya); ctx.lineTo(x + wa / 2, ya);
    ctx.quadraticCurveTo(x + wb / 2, (ya + yb) / 2, x + wb / 2, yb); ctx.lineTo(x - wb / 2, yb);
    ctx.quadraticCurveTo(x - wb / 2, (ya + yb) / 2, x - wa / 2, ya); ctx.closePath(); ctx.fill();
  }
  function muscleEtPince(ctx, ox, oy, k, f, chaleur) {
    ctx.save(); ctx.translate(ox, oy); ctx.scale(k, k);
    const m = formeMuscle(f), { y0, y1, y2, y3, W } = m;
    let g = ctx.createLinearGradient(0, 46, 0, 58); g.addColorStop(0, '#9aa3ad'); g.addColorStop(.5, '#e3e7ec'); g.addColorStop(1, '#6b737c');
    ctx.fillStyle = g; ctx.fillRect(40, 47, 112, 9);
    ctx.fillStyle = '#59616a'; ctx.fillRect(MX - 9, 55, 18, 6);
    tendon(ctx, MX, y0 + 4, y1 + 6, 9, 22);
    tendon(ctx, MX, y3, y2 - 6, 7, 22);
    const chemin = () => {
      ctx.beginPath(); ctx.moveTo(MX - 11, y1);
      ctx.bezierCurveTo(MX - W * 0.62, y1 + m.Lb * 0.25, MX - W * 0.58, y1 + m.Lb * 0.7, MX - 10, y2);
      ctx.lineTo(MX + 10, y2);
      ctx.bezierCurveTo(MX + W * 0.58, y1 + m.Lb * 0.7, MX + W * 0.62, y1 + m.Lb * 0.25, MX + 11, y1); ctx.closePath();
    };
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 3;
    g = ctx.createLinearGradient(MX - W / 2, 0, MX + W / 2, 0);
    g.addColorStop(0, '#7a1626'); g.addColorStop(.3, '#c23a4a'); g.addColorStop(.45, '#e0707a'); g.addColorStop(.7, '#b83242'); g.addColorStop(1, '#6d1220');
    chemin(); ctx.fillStyle = g; ctx.fill(); ctx.restore();
    ctx.save(); chemin(); ctx.clip();
    ctx.strokeStyle = 'rgba(255,190,195,.22)'; ctx.lineWidth = .7;
    for (let i = -5; i <= 5; i++) { const q = i / 5.6; ctx.beginPath(); ctx.moveTo(MX + q * 10, y1); ctx.bezierCurveTo(MX + q * W * 0.6, y1 + m.Lb * 0.25, MX + q * W * 0.56, y1 + m.Lb * 0.7, MX + q * 9, y2); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(80,0,10,.25)';
    for (let i = -4; i <= 4; i++) { const q = (i + .5) / 5.2; ctx.beginPath(); ctx.moveTo(MX + q * 10, y1); ctx.bezierCurveTo(MX + q * W * 0.6, y1 + m.Lb * 0.25, MX + q * W * 0.56, y1 + m.Lb * 0.7, MX + q * 9, y2); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(230,230,220,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(MX, y3); ctx.lineTo(MX, y3 + 20); ctx.stroke();
    // la pince : deux aiguilles piquées dans le muscle, le corps, les fils, l'appareil et son cadran
    const py = m.py, bx = 150, bw = 28;
    for (const dy of [-4, 4]) {
      const gg = ctx.createLinearGradient(0, py + dy - 1.5, 0, py + dy + 1.5); gg.addColorStop(0, '#f2f4f7'); gg.addColorStop(1, '#808890');
      ctx.strokeStyle = gg; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      const bord = MX + m.W * 0.47;
      ctx.beginPath(); ctx.moveTo(bx, py + dy); ctx.lineTo(bord, py + dy); ctx.stroke();
      ctx.globalAlpha = .35; ctx.beginPath(); ctx.moveTo(bord, py + dy); ctx.lineTo(MX + 4, py + dy); ctx.stroke(); ctx.globalAlpha = 1;
    }
    g = ctx.createLinearGradient(0, py - 10, 0, py + 10); g.addColorStop(0, '#5d6670'); g.addColorStop(.4, '#9aa4ae'); g.addColorStop(1, '#353b42');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(bx, py - 10, bw, 20, 4); ctx.fill();
    const A = { x: 176, y: 232, w: 74, h: 52 };
    for (const [c, dy, dx] of [['#d64545', -3, 22], ['#1f2328', 3, 34]]) {
      ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx + bw, py + dy);
      ctx.bezierCurveTo(bx + bw + 30, py + dy + 10, A.x + dx - 6, A.y - 40, A.x + dx, A.y); ctx.stroke();
    }
    g = ctx.createLinearGradient(0, A.y, 0, A.y + A.h); g.addColorStop(0, '#4a525b'); g.addColorStop(1, '#22272c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(A.x, A.y, A.w, A.h, 6); ctx.fill();
    const cx = A.x + A.w / 2, cy = A.y + A.h - 8, r = 28;
    g = ctx.createRadialGradient(cx, cy - 8, 4, cx, cy, r); g.addColorStop(0, '#fbf7ea'); g.addColorStop(1, '#d6d0bf');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - r + 4, cy); ctx.arc(cx, cy, r - 4, Math.PI, 2 * Math.PI); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,40,40,.6)'; ctx.lineWidth = 1;
    for (let i = 0; i <= 6; i++) { const a = Math.PI + i / 6 * Math.PI * .8 + .1 * Math.PI; ctx.beginPath(); ctx.moveTo(cx + (r - 6) * Math.cos(a), cy + (r - 6) * Math.sin(a)); ctx.lineTo(cx + (r - 10) * Math.cos(a), cy + (r - 10) * Math.sin(a)); ctx.stroke(); }
    const a = Math.PI + .1 * Math.PI + borne(chaleur) * Math.PI * .8;
    ctx.strokeStyle = '#b3261e'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (r - 8) * Math.cos(a), cy + (r - 8) * Math.sin(a)); ctx.stroke();
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, TAU); ctx.fill();
    ctx.restore();
    const P = (x, y) => [ox + x * k, oy + y * k];
    return { muscle: [...P(MX - m.W * .62, m.y1), m.W * 1.24 * k, (m.y2 - m.y1) * k], pince: [...P(MX + 4, py - 14), (bx + bw - MX - 4) * k, 28 * k], appareil: [...P(A.x, A.y), A.w * k, A.h * k] };
  }

  /* ── Le sarcomère, relâché ou contracté (lexique : actine, myosine) ───────────
   * (x, y) : milieu du sarcomère ; f (0..1) : contraction ; renvoie les bornes de la bande sombre et des bandes claires. */
  function sarcomere(ctx, x, y, f, o = {}) {
    const Lm = o.Lm ?? 110, la = o.la ?? 84, demi = (o.L0 ?? 150) / 2 * (1 - .28 * f), h = o.h ?? 46;
    ctx.save();
    // stries Z
    for (const s of [-1, 1]) { const g = ctx.createLinearGradient(x + s * demi - 3, 0, x + s * demi + 3, 0); g.addColorStop(0, '#9ca3af'); g.addColorStop(.5, '#f9fafb'); g.addColorStop(1, '#6b7280'); ctx.fillStyle = g; ctx.fillRect(x + s * demi - 2.5, y - h / 2 - 6, 5, h + 12); }
    // filaments fins (actine) partant de chaque strie Z
    for (const s of [-1, 1]) for (const dy of [-h * .34, 0, h * .34]) {
      const x0 = s < 0 ? x - demi : x + demi - la, x1 = s < 0 ? x - demi + la : x + demi;
      LM().actine(ctx, { x0, x1, y: y + dy, X0: s < 0 ? x - demi : x + demi, dx: 0, pas: 7, r: 3.2, amp: 2 });
    }
    // filaments épais (myosine) au centre
    for (const dy of [-h * .17, h * .17]) LM().filamentEpais(ctx, x - Lm / 2, x + Lm / 2, y + dy, { h: 9 });
    ctx.restore();
    return { A: [x - Lm / 2, x + Lm / 2], Z: [x - demi, x + demi], h };
  }

  window.NationalPeint = { hash, borne, flux, arc, couloir, nageur, coureur, piste, chrono, reservoirPC, fibreType, planCoupe, coupe, centreFibre, sources, pastilleVoie, barreATP, muscleEtPince, sarcomere };
})();
