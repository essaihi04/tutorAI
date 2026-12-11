/*
 * LEXIQUE VISUEL COMMUN — LE BANC D'ÉLECTRICITÉ RÉEL (décembre 2026 ; skill simulations-au-tableau règles 7 et 15,
 * professeur règles 32 et 43). Demande du propriétaire : « plus de réalisme : des simulations réelles qui bougent,
 * des instruments réalistes, un objet = un seul dessin dans tous les cours ».
 * Fiche : docs/lexique-visuel/banc-electrique.md (et les fiches generateur, interrupteur, resistor, condensateur,
 * bobine, lampe, oscilloscope, appareils-de-mesure).
 *
 * Ce module ne redessine PAS ce que le lexique de physique peint déjà : le corps du générateur, le résistor, le
 * condensateur chimique, la bobine, la lampe viennent de Lexique.physique (un objet, un seul dessin). Il ajoute ce
 * qui manquait pour un VRAI montage qui fonctionne : les bornes et les pattes où l'on branche, les câbles à fiches
 * banane, le courant qui se voit circuler, l'interrupteur et l'inverseur sur socle, le multimètre à afficheur
 * (voltmètre / ampèremètre), l'oscilloscope dont la trace se dessine avec son spot, l'étincelle, et les scènes de la
 * vie réelle des accroches (appareil photo et son flash, balançoire, poste radio).
 *
 *   <script src="/media/simulations/shared/lexique/lexique-physique.js"></script>
 *   <script src="/media/simulations/shared/lexique/instruments-reels.js"></script>
 *   const R = window.Lexique.reel;                       // tout se peint au contexte brut, dans craie.direct
 *   const g = R.generateur(ctx, 30, 150, 92, 112, { tension: '6,0' });      // → { plus, moins }
 *   const k = R.interrupteur(ctx, 160, 90, 70, { ferme: 1 });               // → { a, b }
 *   R.cable(ctx, [g.plus, [g.plus[0], 90], k.a], { couleur: 'rouge' });
 *   R.courant(ctx, boucle, t, { i: 0.6 });                                  // grains verts qui avancent (i en −1 … 1)
 *   const o = R.oscilloscope(ctx, 470, 60, 270, 200, { base: '2 ms/div', sens: '2 V/div' });
 *   R.trace(ctx, o.ecran, s => 1 - Math.exp(-5 * s), u, { couleur: R.COULEURS.u_C });   // u : part déjà tracée (0 → 1)
 *
 * Coordonnées : celles du cadre virtuel 760 × 420. Chaque fonction renvoie sa géométrie (bornes, écran) pour y
 * brancher les câbles et poser les repères. Le peint ne change jamais la physique : c'est la page qui calcule.
 */
(function () {
  'use strict';
  window.Lexique = window.Lexique || {};
  if (window.Lexique.reel) return;
  const P = () => window.Lexique.physique;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); };
  const lin = (ctx, x0, y0, x1, y1, arrets) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); arrets.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const boule = (ctx, x, y, r, c, a = 1) => {
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, c[0]); g.addColorStop(.45, c[1]); g.addColorStop(1, c[2]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
  };
  const ROUGE = ['#ffd0d0', '#e0393e', '#6d0f12'], NOIR = ['#9aa0a6', '#2b2f33', '#050607'], LAITON = ['#fff1c9', '#cfa046', '#5e4210'];

  /** Les couleurs du phosphore et des câbles : celles des grandeurs du lexique (u_C rouge, i et u_R vert, u_b violet, E blanc). */
  const COULEURS = { u_C: '#ff6b6b', q: '#ff6b6b', i: '#4ade80', u_R: '#4ade80', u_b: '#c4a5ff', u_L: '#c4a5ff', E: '#f1f5f9', voie1: '#ffe066', voie2: '#67e8f9' };

  /** Borne de sécurité (douille banane) : collerette de couleur, trou sombre. */
  function borne(ctx, x, y, rouge, r = 6, a = 1) {
    boule(ctx, x, y, r, rouge ? ROUGE : NOIR, a);
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#0a0b0c'; ctx.beginPath(); ctx.arc(x, y, r * .38, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(x, y, r * .82, -2.4, -.9); ctx.stroke(); ctx.restore();
  }

  /** Texte d'afficheur lumineux (diodes ou cristaux liquides), écrit par fillText : le nombre dit par la voix s'y allume. */
  function afficheur(ctx, texte, x, y, h, o = {}) {
    ctx.save();
    ctx.font = `700 ${Math.round(h)}px "DejaVu Sans Mono", "Courier New", monospace`; ctx.textAlign = o.align || 'right'; ctx.textBaseline = 'middle';
    if (o.lueur !== false) { ctx.shadowColor = o.couleur || '#7dfc8a'; ctx.shadowBlur = h * .35; }
    ctx.fillStyle = o.couleur || '#7dfc8a'; ctx.fillText(String(texte), x, y + 1);
    ctx.restore();
  }

  /**
   * Générateur de tension continue (alimentation de labo, vue de face) : le coffret et l'afficheur du lexique, plus le
   * voyant, la molette et les deux bornes où l'on branche (rouge +, noire −), en bas de la façade.
   */
  function generateur(ctx, x, y, w, h, o = {}) {
    const a = o.a ?? 1, allume = o.allume !== false;
    P().generateur(ctx, x, y, w, h, '', a);
    ctx.save(); ctx.globalAlpha *= a;
    if (allume) {   // l'afficheur : la valeur tient toujours dans sa fenêtre
      const txt = `${o.tension ?? '6,0'} ${o.unite ?? 'V'}`, ew = w * .72, eh = h * .26;
      afficheur(ctx, txt, x + w / 2, y + h * .3 + eh / 2, Math.min(eh * .72, ew * 1.5 / txt.length), { align: 'center', lueur: false });
    }
    // liseré du haut, pieds, molette et voyant
    ctx.fillStyle = 'rgba(255,255,255,.1)'; rr(ctx, x + 3, y + 3, w - 6, h * .1, 4); ctx.fill();
    ctx.fillStyle = '#15191c'; ctx.fillRect(x + w * .12, y + h, w * .14, 4); ctx.fillRect(x + w * .74, y + h, w * .14, 4);
    const mr = Math.min(w, h) * .09;
    boule(ctx, x + w * .78, y + h * .17, mr, ['#cfd4d9', '#59616a', '#14181c']);
    ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + w * .78, y + h * .17); ctx.lineTo(x + w * .78 + mr * .7, y + h * .17 - mr * .7); ctx.stroke();
    const vx = x + w * .2, vy = y + h * .17;
    if (allume) { ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 8; }
    boule(ctx, vx, vy, 3.2, allume ? ['#eafff0', '#4ade80', '#14532d'] : ['#7c858d', '#3c444b', '#15191c']); ctx.shadowBlur = 0;
    const by = y + h * .8, px = x + w * .28, mx = x + w * .72;
    borne(ctx, px, by, true, Math.min(7, w * .085)); borne(ctx, mx, by, false, Math.min(7, w * .085));
    ctx.fillStyle = '#e2e8f0'; ctx.font = `700 ${Math.round(Math.max(9, h * .1))}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('+', px, by - h * .13); ctx.fillText('−', mx, by - h * .13);
    ctx.restore();
    return { plus: [px, by], moins: [mx, by], boite: [x, y, w, h], ecran: [x + w * .14, y + h * .3, w * .72, h * .26] };
  }

  /**
   * Interrupteur à couteau sur socle : deux plots de laiton, la lame pivote sur le plot de gauche.
   * ferme : 0 (ouvert, lame levée) → 1 (fermé). Renvoie { a, b } : où brancher.
   */
  function interrupteur(ctx, x, y, w, o = {}) {
    const f = clamp(o.ferme ?? 0, 0, 1), a = o.a ?? 1, ang = -(1 - f) * .62, L = w - 4;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; rr(ctx, x - 9, y - 4, w + 22, 17, 5); ctx.fill();
    ctx.fillStyle = lin(ctx, 0, y - 7, 0, y + 9, [[0, '#4a5058'], [1, '#1d2125']]); rr(ctx, x - 12, y - 7, w + 24, 16, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1; ctx.stroke();
    boule(ctx, x + w, y, 5, LAITON);
    // mâchoire du plot de droite (la lame s'y engage)
    ctx.fillStyle = '#b98a2e'; ctx.fillRect(x + w - 3, y - 9, 2, 9); ctx.fillRect(x + w + 1, y - 9, 2, 9);
    const bx = x + Math.cos(ang) * L, by = y + Math.sin(ang) * L;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#4a4f55'; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 3.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y - 1.2); ctx.lineTo(bx, by - 1.2); ctx.stroke();
    // manche isolant rouge, au bout de la lame
    const mx = x + Math.cos(ang) * (L + 9), my = y + Math.sin(ang) * (L + 9);
    ctx.strokeStyle = '#7a1418'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(mx, my); ctx.stroke();
    ctx.strokeStyle = '#e0393e'; ctx.lineWidth = 5.4; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(mx, my); ctx.stroke();
    boule(ctx, x, y, 5.2, LAITON);
    ctx.restore();
    return { a: [x, y], b: [x + w, y], bout: [bx, by], socle: [x - 12, y - 30, w + 34, 42] };
  }

  /**
   * Inverseur à deux positions sur socle (le « K » des montages de charge / décharge) : le plot commun à gauche, le
   * plot 1 en haut à droite, le plot 2 en bas à droite. position : 1, 2, ou 0 (au milieu, rien n'est relié) ;
   * `glisse` (−1 … 1) remplace `position` pendant la bascule (−1 = plot 1, +1 = plot 2).
   */
  function inverseur(ctx, x, y, w, o = {}) {
    const a = o.a ?? 1, e = o.ecart ?? 22, L = Math.hypot(w, e);
    const g = o.glisse ?? (o.position === 1 ? -1 : o.position === 2 ? 1 : 0), ang = Math.atan2(e, w) * clamp(g, -1, 1);
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; rr(ctx, x - 9, y - e - 6, w + 22, 2 * e + 16, 6); ctx.fill();
    ctx.fillStyle = lin(ctx, 0, y - e - 9, 0, y + e + 9, [[0, '#4a5058'], [1, '#1d2125']]); rr(ctx, x - 12, y - e - 10, w + 24, 2 * e + 20, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1; ctx.stroke();
    boule(ctx, x + w, y - e, 5, LAITON); boule(ctx, x + w, y + e, 5, LAITON);
    ctx.fillStyle = '#f1f5f9'; ctx.font = '700 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (o.numeros !== false) { ctx.fillText('1', x + w - 12, y - e - 1); ctx.fillText('2', x + w - 12, y + e + 1); }
    const bx = x + Math.cos(ang) * L, by = y + Math.sin(ang) * L;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#4a4f55'; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 3.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx, by); ctx.stroke();
    boule(ctx, bx - Math.cos(ang) * 8, by - Math.sin(ang) * 8, 5.2, ROUGE);
    boule(ctx, x, y, 5.2, LAITON);
    ctx.restore();
    return { commun: [x, y], p1: [x + w, y - e], p2: [x + w, y + e], socle: [x - 12, y - e - 10, w + 24, 2 * e + 20] };
  }

  /** Résistor du lexique (corps beige, anneaux de couleur lus sur la valeur) avec ses deux pattes. Renvoie { a, b }. */
  function resistor(ctx, x, y, w, h, ohm, o = {}) {
    const a = o.a ?? 1, p = o.pattes ?? 12, cy = y + h / 2;
    ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
    ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x - p, cy); ctx.lineTo(x + 2, cy); ctx.moveTo(x + w - 2, cy); ctx.lineTo(x + w + p, cy); ctx.stroke();
    ctx.strokeStyle = '#d1d5db'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - p, cy - .6); ctx.lineTo(x + 2, cy - .6); ctx.moveTo(x + w - 2, cy - .6); ctx.lineTo(x + w + p, cy - .6); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,.28)'; rr(ctx, x + 2, y + 3, w, h, h / 2.2); ctx.fill();
    ctx.restore();
    P().resistor(ctx, x, y, w, h, ohm || 1000, a);
    return { a: [x - p, cy], b: [x + w + p, cy], corps: [x, y, w, h] };
  }

  /** Condensateur chimique du lexique (cylindre bleu debout, bande « − ») sur ses deux pattes. Renvoie { plus, moins }. */
  function condensateur(ctx, x, y, w, h, o = {}) {
    const a = o.a ?? 1;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x + w / 2 + 3, y + h + 3, w * .55, 3.5, 0, 0, TAU); ctx.fill(); ctx.restore();
    P().chimique(ctx, x, y, w, h, a);
    return { plus: [x + w * .32, y + h + 14], moins: [x + w * .68, y + h + 18], corps: [x, y, w, h] };
  }

  /** Bobine du lexique (cuivre enroulé sur son mandrin), avec ou sans noyau de fer doux. Renvoie { a, b }. */
  function bobine(ctx, x, y, w, h, o = {}) {
    const a = o.a ?? 1;
    if (o.noyau) P().noyau(ctx, x - w * .12, y + h * .3, w * 1.24, h * .4, a);
    const [p1, p2] = P().bobine(ctx, x, y, w, h, a);
    return { a: p1, b: p2, corps: [x, y, w, h] };
  }

  /** Lampe du lexique sur son support ; eclat de 0 à 1. Renvoie { a, b } (les deux bornes du socle) et le centre du verre. */
  function lampe(ctx, cx, yf, eclat = 0, o = {}) {
    P().lampe(ctx, cx, yf, eclat, o.a ?? 1);
    return { a: [cx - 21, yf], b: [cx + 21, yf], verre: [cx, yf - 30, 14] };
  }

  /** Diode sur ses pattes (corps noir, anneau argent du côté de la cathode). sens : 1 = passante de a vers b. */
  function diode(ctx, x, y, w, o = {}) {
    const a = o.a ?? 1, h = 11, p = 10, s = o.sens === -1 ? -1 : 1;
    ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
    ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x - p, y); ctx.lineTo(x + w + p, y); ctx.stroke();
    ctx.fillStyle = lin(ctx, 0, y - h / 2, 0, y + h / 2, [[0, '#5b6168'], [.4, '#1f2327'], [1, '#050607']]); rr(ctx, x, y - h / 2, w, h, 3); ctx.fill();
    ctx.fillStyle = '#d7dce1'; ctx.fillRect(s > 0 ? x + w * .74 : x + w * .14, y - h / 2, w * .12, h);
    ctx.restore();
    return { a: [x - p, y], b: [x + w + p, y], corps: [x, y - h / 2, w, h] };
  }

  /* ── Câbles et courant ── */
  function chemin(ctx, pts, r = 9) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length - 1; k++) ctx.arcTo(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], r);
    const d = pts[pts.length - 1]; ctx.lineTo(d[0], d[1]);
  }
  const TEINTES = { rouge: ['#7a1418', '#e0393e', '#ff9a9a'], noir: ['#050607', '#3b4045', '#8a9199'], bleu: ['#0b2a6b', '#2f6fe0', '#9cc0ff'], jaune: ['#6b4d05', '#e3b021', '#fff0a8'], vert: ['#0c4a24', '#22a559', '#9af0bd'] };
  /**
   * Câble souple gainé qui suit une suite de points (coins arrondis), avec son ombre, son reflet et ses fiches banane.
   * couleur : 'rouge' | 'noir' | 'bleu' | 'jaune' | 'vert' ; fiches : false pour un fil soudé ; coupe (0 → 1) : part tracée.
   */
  function cable(ctx, pts, o = {}) {
    if (!pts || pts.length < 2) return;
    const a = o.a ?? 1, t = TEINTES[o.couleur] || TEINTES.noir, e = o.epais ?? 3.6;
    ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.translate(1.5, 2.5); ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.lineWidth = e + 1; chemin(ctx, pts); ctx.stroke(); ctx.translate(-1.5, -2.5);
    ctx.strokeStyle = t[0]; ctx.lineWidth = e + 1.6; chemin(ctx, pts); ctx.stroke();
    ctx.strokeStyle = t[1]; ctx.lineWidth = e; chemin(ctx, pts); ctx.stroke();
    ctx.translate(-.6, -.9); ctx.strokeStyle = t[2]; ctx.globalAlpha *= .45; ctx.lineWidth = 1; chemin(ctx, pts); ctx.stroke();
    ctx.restore();
    if (o.fiches !== false) for (const [p, q] of [[pts[0], pts[1]], [pts[pts.length - 1], pts[pts.length - 2]]]) {
      const an = Math.atan2(q[1] - p[1], q[0] - p[0]);
      ctx.save(); ctx.globalAlpha *= a; ctx.translate(p[0], p[1]); ctx.rotate(an);
      ctx.fillStyle = lin(ctx, 0, -4, 0, 4, [[0, t[2]], [.5, t[1]], [1, t[0]]]); rr(ctx, 1, -3.8, 12, 7.6, 2.5); ctx.fill();
      ctx.restore();
    }
  }
  /** Longueurs cumulées d'une ligne brisée, puis le point à l'abscisse s. */
  function longueurs(pts) { const L = [0]; for (let k = 1; k < pts.length; k++) L.push(L[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); return L; }
  function pointSur(pts, L, s) {
    let k = 1; while (k < L.length - 1 && L[k] < s) k++;
    const f = (s - L[k - 1]) / Math.max(1e-6, L[k] - L[k - 1]);
    return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f];
  }
  /**
   * Le courant qui se voit : des grains lumineux (vert = la couleur de i dans le lexique) avancent le long du chemin,
   * dans le sens de i, d'autant plus vite et plus brillants que |i| est grand (i de −1 à 1 ; 0 : rien ne bouge, rien
   * ne s'allume). `t` : le temps de la scène (s). Pour l'œil seulement : la valeur exacte est celle de l'ampèremètre.
   */
  function courant(ctx, pts, t, o = {}) {
    const i = clamp(o.i ?? 1, -1, 1), m = Math.abs(i); if (m < .015 || !pts || pts.length < 2) return;
    const L = longueurs(pts), tot = L[L.length - 1], pas = o.pas ?? 30, v = (o.vitesse ?? 70) * (.25 + .75 * m);
    const n = Math.max(1, Math.floor(tot / pas)), dec = ((t * v * Math.sign(i)) % pas + pas) % pas, c = o.couleur || COULEURS.i;
    ctx.save(); ctx.globalAlpha *= (o.a ?? 1) * (.35 + .65 * m);
    ctx.shadowColor = c; ctx.shadowBlur = 7;
    for (let k = 0; k <= n; k++) {
      const s = k * pas + dec; if (s > tot) continue;
      const [x, y] = pointSur(pts, L, s);
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, o.r ?? 2.6, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(x - .6, y - .6, (o.r ?? 2.6) * .4, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Multimètre numérique (voltmètre ou ampèremètre à afficheur) : la même coque jaune que l'ohmmètre du lexique,
   * afficheur à cristaux liquides, sélecteur tourné vers V ou A, deux prises (rouge : V ou A ; noire : COM).
   * mode : 'V' | 'A' | 'mA' ; valeur : le texte affiché (« 4,52 ») ; l'unité s'écrit à côté. Renvoie { plus, com, lcd }.
   */
  function multimetre(ctx, x, y, w, h, o = {}) {
    const a = o.a ?? 1, mode = o.mode || 'V', volt = mode === 'V';
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; rr(ctx, x + 4, y + 5, w, h, 11); ctx.fill();
    ctx.fillStyle = lin(ctx, x, y, x + w, y + h, [[0, '#f6c84a'], [1, '#b8861a']]); rr(ctx, x, y, w, h, 11); ctx.fill();
    ctx.fillStyle = '#2a2d31'; rr(ctx, x + 6, y + 6, w - 12, h - 12, 7); ctx.fill();
    const lx = x + 11, ly = y + 11, lw = w - 22, lh = h * .3;
    ctx.fillStyle = lin(ctx, 0, ly, 0, ly + lh, [[0, '#cfd9c6'], [1, '#a9b49e']]); rr(ctx, lx, ly, lw, lh, 3); ctx.fill();
    ctx.fillStyle = '#1b1f1a'; ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(lh * .3)}px sans-serif`; ctx.textAlign = 'right'; ctx.fillText(mode, lx + lw - 4, ly + lh * .72);
    const val = String(o.valeur ?? '0,00'), place = lw - 12 - lh * .26 * mode.length;
    ctx.font = `700 ${Math.round(Math.min(lh * .66, place * 1.55 / val.length))}px "DejaVu Sans Mono", "Courier New", monospace`; ctx.fillText(val, lx + lw - 8 - lh * .26 * mode.length, ly + lh / 2 + 1);
    // sélecteur
    const sx = x + w / 2, sy = y + h * .6, sr = Math.min(w * .17, h * .13), an = volt ? -2.25 : -.9;
    boule(ctx, sx, sy, sr, ['#9aa0a6', '#3a3f45', '#0d0f11']);
    ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + sr * .8 * Math.cos(an), sy + sr * .8 * Math.sin(an)); ctx.stroke();
    ctx.font = `700 ${Math.round(Math.max(9, w * .12))}px sans-serif`; ctx.textAlign = 'center';
    ctx.fillStyle = volt ? '#ffffff' : '#7c858d'; ctx.fillText('V', sx + sr * 1.7 * Math.cos(-2.25), sy + sr * 1.7 * Math.sin(-2.25));
    ctx.fillStyle = volt ? '#7c858d' : '#ffffff'; ctx.fillText('A', sx + sr * 1.7 * Math.cos(-.9), sy + sr * 1.7 * Math.sin(-.9));
    ctx.restore();
    const py = y + h - Math.max(13, h * .13), r = Math.min(6, w * .08);
    borne(ctx, x + w * .28, py, false, r, a); borne(ctx, x + w * .72, py, true, r, a);
    return { com: [x + w * .28, py], plus: [x + w * .72, py], lcd: [lx, ly, lw, lh], boite: [x, y, w, h] };
  }

  /**
   * Oscilloscope réel : coffret, écran à phosphore quadrillé (10 × 8 divisions, axes gradués), colonne de boutons,
   * prises voie 1 (Y1), voie 2 (Y2) et masse sous les boutons. base et sens : écrits sur la façade (« 2 ms/div »).
   * Renvoie { ecran: {x, y, w, h}, y1, y2, masse, boite } ; la trace se dessine ensuite avec trace().
   */
  function oscilloscope(ctx, x, y, w, h, o = {}) {
    const a = o.a ?? 1, bw = Math.max(46, w * .2), m = 9;
    const e = { x: x + m, y: y + m, w: w - bw - m * 1.6, h: h - 2 * m - (o.base || o.sens ? 16 : 0) };
    const px = x + w - bw / 2, y1 = [px - bw * .24, y + h * .66], y2 = [px + bw * .24, y + h * .66], ms = [px, y + h * .86];
    P().oscillo(ctx, x, y, w, h, e, [[...y1, false], [...y2, false], [...ms, true]], a);
    ctx.save(); ctx.globalAlpha *= a;
    // axes gradués au centre de l'écran, reflet du verre
    ctx.strokeStyle = 'rgba(150,255,190,.22)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(e.x + 3, e.y + e.h / 2); ctx.lineTo(e.x + e.w - 3, e.y + e.h / 2); ctx.moveTo(e.x + e.w / 2, e.y + 3); ctx.lineTo(e.x + e.w / 2, e.y + e.h - 3); ctx.stroke();
    ctx.beginPath();
    for (let k = 1; k < 50; k++) { const gx = e.x + k * e.w / 50; ctx.moveTo(gx, e.y + e.h / 2 - 2); ctx.lineTo(gx, e.y + e.h / 2 + 2); }
    for (let k = 1; k < 40; k++) { const gy = e.y + k * e.h / 40; ctx.moveTo(e.x + e.w / 2 - 2, gy); ctx.lineTo(e.x + e.w / 2 + 2, gy); }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.beginPath(); ctx.moveTo(e.x + 4, e.y + 4); ctx.lineTo(e.x + e.w * .55, e.y + 4); ctx.lineTo(e.x + e.w * .3, e.y + e.h * .45); ctx.lineTo(e.x + 4, e.y + e.h * .7); ctx.closePath(); ctx.fill();
    // boutons : base de temps, sensibilités ; voyant de marche
    const by = y + m + 4, br = Math.min(bw * .2, h * .075);
    boule(ctx, px, by + br, br * 1.25, ['#cfd4d9', '#59616a', '#14181c']);
    ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(px, by + br); ctx.lineTo(px + br * .9, by + br * .2); ctx.stroke();
    boule(ctx, px - bw * .24, y + h * .42, br, ['#cfd4d9', '#59616a', '#14181c']); boule(ctx, px + bw * .24, y + h * .42, br, ['#cfd4d9', '#59616a', '#14181c']);
    ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 6; boule(ctx, x + w - 9, y + 9, 2.6, ['#eafff0', '#4ade80', '#14532d']); ctx.shadowBlur = 0;
    ctx.fillStyle = '#e2e8f0'; ctx.font = '700 9px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Y1', y1[0], y1[1] - 12); ctx.fillText('Y2', y2[0], y2[1] - 12);
    // la masse : son symbole
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let k = 0; k < 3; k++) { ctx.moveTo(ms[0] - 6 + k * 2, ms[1] - 12 + k * 2.4 - 3); ctx.lineTo(ms[0] + 6 - k * 2, ms[1] - 12 + k * 2.4 - 3); }
    ctx.stroke();
    if (o.base || o.sens) {
      ctx.font = '600 11px sans-serif'; ctx.fillStyle = '#cbd5e1'; ctx.textBaseline = 'middle';
      if (o.sens) { ctx.textAlign = 'left'; ctx.fillText(o.sens, e.x + 2, e.y + e.h + 11); }
      if (o.base) { ctx.textAlign = 'right'; ctx.fillText(o.base, e.x + e.w - 2, e.y + e.h + 11); }
    }
    ctx.restore();
    return { ecran: e, y1, y2, masse: ms, boite: [x, y, w, h] };
  }

  /**
   * La trace de l'oscilloscope qui se dessine : f(s) rend la hauteur (en demi-écrans : −1 en bas, +1 en haut) pour
   * s de 0 (bord gauche) à 1 (bord droit) ; u (0 → 1) : la part déjà balayée ; le spot brille au bout tant que u < 1.
   * o : { couleur, zero (−1 … 1 : où se trouve le 0 V), epais, spot }. Renvoie la position du spot [x, y].
   */
  function trace(ctx, e, f, u = 1, o = {}) {
    const c = o.couleur || COULEURS.voie1, n = Math.max(2, Math.round((o.n ?? 220) * clamp(u, 0, 1))), z = o.zero ?? 0;
    const X = s => e.x + 3 + s * (e.w - 6), Y = v => e.y + e.h / 2 - clamp(v + z, -1.02, 1.02) * (e.h / 2 - 4);
    let sx = X(0), sy = Y(f(0));
    ctx.save(); ctx.globalAlpha *= o.a ?? 1;
    ctx.beginPath(); ctx.rect(e.x, e.y, e.w, e.h); ctx.clip();
    if (u > 0) {
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      const dessin = () => { ctx.beginPath(); for (let k = 0; k <= n; k++) { const s = k / n * u; sx = X(s); sy = Y(f(s)); if (k) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy); } ctx.stroke(); };
      ctx.strokeStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 9; ctx.globalAlpha *= .55; ctx.lineWidth = (o.epais ?? 2.2) + 2.4; dessin();
      ctx.globalAlpha /= .55; ctx.shadowBlur = 3; ctx.lineWidth = o.epais ?? 2.2; dessin();
    }
    if (o.spot !== false && u < 1) {
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 9); g.addColorStop(0, '#ffffff'); g.addColorStop(.3, c); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, 9, 0, TAU); ctx.fill();
    }
    ctx.restore();
    return [sx, sy];
  }

  /** Étincelle (arc entre deux contacts) : éclairs blanc-bleu qui changent à chaque image, halo. a : 0 → 1. */
  function etincelle(ctx, x, y, r = 14, a = 1, graine = 0) {
    if (a <= .01) return;
    let s = Math.floor(graine * 30) * 9301 + 49297; const alea = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    ctx.save(); ctx.globalAlpha *= clamp(a, 0, 1);
    const h = ctx.createRadialGradient(x, y, 1, x, y, r * 1.9); h.addColorStop(0, 'rgba(255,255,255,.95)'); h.addColorStop(.25, 'rgba(160,210,255,.6)'); h.addColorStop(1, 'rgba(120,170,255,0)');
    ctx.fillStyle = h; ctx.beginPath(); ctx.arc(x, y, r * 1.9, 0, TAU); ctx.fill();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = '#9cc8ff'; ctx.shadowBlur = 8;
    for (let k = 0; k < 6; k++) {
      const an = alea() * TAU, l = r * (.6 + alea() * .9);
      ctx.strokeStyle = k % 2 ? '#ffffff' : '#bfe0ff'; ctx.lineWidth = 1 + alea() * 1.4; ctx.beginPath(); ctx.moveTo(x, y);
      let px = x, py = y; for (let j = 1; j <= 3; j++) { px = x + Math.cos(an) * l * j / 3 + (alea() - .5) * r * .45; py = y + Math.sin(an) * l * j / 3 + (alea() - .5) * r * .45; ctx.lineTo(px, py); }
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Plaque de montage (la paillasse sous le circuit) : un plateau sombre percé, pour poser le montage quelque part. */
  function plaque(ctx, x, y, w, h, o = {}) {
    ctx.save(); ctx.globalAlpha *= o.a ?? 1;
    ctx.fillStyle = 'rgba(0,0,0,.22)'; rr(ctx, x + 4, y + 6, w, h, 12); ctx.fill();
    ctx.fillStyle = lin(ctx, x, y, x, y + h, [[0, 'rgba(38,58,50,.92)'], [1, 'rgba(20,36,30,.92)']]); rr(ctx, x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    for (let gx = x + 14; gx < x + w - 8; gx += 22) for (let gy = y + 14; gy < y + h - 8; gy += 22) { ctx.beginPath(); ctx.arc(gx, gy, 1.2, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  /* ── Les scènes de la vie réelle (accroches des chapitres) ── */
  /**
   * Appareil photo compact vu de face, avec son flash. flash (0 → 1) : l'éclair, plein au déclenchement puis qui
   * s'éteint ; pret (0 → 1) : la recharge du flash (voyant orange qui clignote, vert quand il est prêt).
   * Renvoie { flash, voyant, objectif, boite }.
   */
  function appareilPhoto(ctx, x, y, w, o = {}) {
    const a = o.a ?? 1, h = w * .62, fl = clamp(o.flash ?? 0, 0, 1), pret = clamp(o.pret ?? 1, 0, 1);
    const fx = x + w * .2, fy = y + h * .2, fw = w * .2, fh = h * .15;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(x + w / 2 + 4, y + h + 5, w * .5, 6, 0, 0, TAU); ctx.fill();
    // déclencheur et bosse du viseur
    ctx.fillStyle = '#c9ced4'; rr(ctx, x + w * .68, y - h * .07, w * .14, h * .1, 3); ctx.fill();
    ctx.fillStyle = '#1b1f24'; rr(ctx, x + w * .36, y - h * .08, w * .24, h * .12, 4); ctx.fill();
    // boîtier : capot métal, gainage sombre
    ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, '#dfe3e8'], [.22, '#aab1b9'], [.23, '#2a2f35'], [1, '#14171b']]); rr(ctx, x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.04)'; for (let k = 0; k < 7; k++) ctx.fillRect(x + 6, y + h * .3 + k * h * .09, w - 12, 1);
    // objectif
    const ox = x + w * .58, oy = y + h * .6, R = h * .3;
    boule(ctx, ox, oy, R, ['#8b939c', '#2c3138', '#07090b']);
    ctx.strokeStyle = '#c9ced4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ox, oy, R, 0, TAU); ctx.stroke();
    boule(ctx, ox, oy, R * .68, ['#3d5a80', '#10203a', '#020409']);
    boule(ctx, ox, oy, R * .36, ['#5b7fb0', '#0b1730', '#000000']);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(ox - R * .3, oy - R * .32, R * .16, R * .09, -.7, 0, TAU); ctx.fill();
    // fenêtre du flash (réflecteur strié)
    ctx.fillStyle = lin(ctx, 0, fy, 0, fy + fh, [[0, '#f8fafc'], [1, '#b9c2cc']]); rr(ctx, fx, fy, fw, fh, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(60,70,80,.45)'; ctx.lineWidth = .8; ctx.beginPath(); for (let k = 1; k < 6; k++) { ctx.moveTo(fx + k * fw / 6, fy + 1); ctx.lineTo(fx + k * fw / 6, fy + fh - 1); } ctx.stroke();
    // voyant de charge
    const vx = x + w * .88, vy = y + h * .3, c = pret >= 1 ? ['#eafff0', '#4ade80', '#14532d'] : ['#fff3d6', '#fb923c', '#7c2d12'];
    ctx.shadowColor = c[1]; ctx.shadowBlur = pret >= 1 ? 9 : 4; boule(ctx, vx, vy, 3.4, c); ctx.shadowBlur = 0;
    ctx.restore();
    if (fl > .01) eclair(ctx, fx + fw / 2, fy + fh / 2, w * (1.1 + 1.4 * fl), fl * a);
    return { flash: [fx + fw / 2, fy + fh / 2], fenetre: [fx, fy, fw, fh], voyant: [vx, vy], objectif: [ox, oy, R], boite: [x, y, w, h] };
  }
  /** L'éclair d'un flash : halo blanc qui déborde, et quatre rayons. */
  function eclair(ctx, x, y, r, a = 1) {
    ctx.save(); ctx.globalAlpha *= clamp(a, 0, 1); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,250,225,.75)'); g.addColorStop(.5, 'rgba(255,240,190,.22)'); g.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const an = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x - Math.cos(an) * r * .55, y - Math.sin(an) * r * .55); ctx.lineTo(x + Math.cos(an) * r * .55, y + Math.sin(an) * r * .55); ctx.stroke(); }
    ctx.restore();
  }

  /**
   * Balançoire : portique de bois, deux cordes, planche, et un enfant assis qui se balance. (x, y) : le pivot, en
   * haut ; h : la longueur des cordes ; angle (rad, + vers la droite). Renvoie { pivot, siege, portique }.
   */
  function balancoire(ctx, x, y, h, angle = 0, o = {}) {
    const a = o.a ?? 1, e = h * .5, sol = y + h * 1.22;
    ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, sol + 3, e * 1.5, 6, 0, 0, TAU); ctx.fill();
    // portique : deux montants en A et la poutre
    const bois = (x1, y1, x2, y2, l) => { ctx.strokeStyle = '#4a2c12'; ctx.lineWidth = l + 2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.strokeStyle = '#a8703a'; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.strokeStyle = 'rgba(255,225,180,.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x1 - 1.5, y1); ctx.lineTo(x2 - 1.5, y2); ctx.stroke(); };
    bois(x - e * 1.25, sol, x - e * .85, y - 4, 7); bois(x + e * 1.25, sol, x + e * .85, y - 4, 7); bois(x - e * 1.0, y - 4, x + e * 1.0, y - 4, 8);
    // le siège et l'enfant tournent autour du pivot
    ctx.translate(x, y); ctx.rotate(-angle);
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-13, h); ctx.moveTo(9, 0); ctx.lineTo(13, h); ctx.stroke();
    // enfant : jambes, corps, bras tenant les cordes, tête
    ctx.strokeStyle = '#27457a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-2, h - 4); ctx.lineTo(10, h + 2); ctx.lineTo(12, h + 22); ctx.stroke();
    ctx.fillStyle = '#3a2a1c'; rr(ctx, 8, h + 20, 13, 6, 3); ctx.fill();
    ctx.fillStyle = lin(ctx, -9, 0, 9, 0, [[0, '#c2410c'], [.5, '#fb923c'], [1, '#9a3412']]); rr(ctx, -9, h - 34, 17, 32, 6); ctx.fill();
    ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-3, h - 28); ctx.lineTo(-12, h - 42); ctx.stroke();
    boule(ctx, 0, h - 44, 9.5, ['#ffe2c4', '#e8b48a', '#9a6a45']);
    ctx.fillStyle = '#2b1a0e'; ctx.beginPath(); ctx.arc(0, h - 46, 9.8, Math.PI * 1.05, Math.PI * 2.05); ctx.fill();
    ctx.fillStyle = lin(ctx, 0, h - 2, 0, h + 5, [[0, '#c98a4b'], [1, '#6b3f16']]); rr(ctx, -19, h - 2, 38, 6, 2); ctx.fill();
    ctx.restore();
    boule(ctx, x, y - 4, 3.2, ['#e5e7eb', '#6b7280', '#111827'], a);
    return { pivot: [x, y], siege: [x + Math.sin(angle) * h, y + Math.cos(angle) * h], portique: [x - e * 1.3, y - 10, e * 2.6, sol - y + 14], sol };
  }

  /**
   * Poste radio : coffret de bois, haut-parleur à grille, cadran gradué (les stations) avec son aiguille rouge,
   * gros bouton d'accord. aiguille (0 → 1) : la position sur le cadran ; son (0 → 1) : la force du son reçu (ondes
   * qui sortent du haut-parleur). Renvoie { cadran, bouton, hp, boite }.
   */
  function radio(ctx, x, y, w, h, o = {}) {
    const a = o.a ?? 1, ai = clamp(o.aiguille ?? .2, 0, 1), son = clamp(o.son ?? 0, 0, 1), t = o.t ?? 0;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; rr(ctx, x + 5, y + 7, w, h, 14); ctx.fill();
    ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + w * .86, y + 4); ctx.lineTo(x + w * 1.02, y - h * .5); ctx.stroke();
    boule(ctx, x + w * 1.02, y - h * .5, 3, ['#f3f4f6', '#9ca3af', '#374151']);
    ctx.fillStyle = lin(ctx, x, y, x + w, y + h, [[0, '#a8632a'], [.5, '#7c4519'], [1, '#4f2a0d']]); rr(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(40,18,4,.35)'; ctx.lineWidth = 1; for (let k = 1; k < 7; k++) { ctx.beginPath(); ctx.moveTo(x + 8, y + k * h / 7); ctx.bezierCurveTo(x + w * .3, y + k * h / 7 - 3, x + w * .7, y + k * h / 7 + 3, x + w - 8, y + k * h / 7); ctx.stroke(); }
    // haut-parleur
    const hx = x + w * .27, hy = y + h * .52, hr = Math.min(w * .2, h * .36);
    boule(ctx, hx, hy, hr, ['#5a4632', '#2a1f14', '#0e0905']);
    ctx.strokeStyle = 'rgba(230,200,150,.35)'; ctx.lineWidth = 1; for (let k = 1; k <= 4; k++) { ctx.beginPath(); ctx.arc(hx, hy, hr * k / 4.4, 0, TAU); ctx.stroke(); }
    ctx.strokeStyle = '#d6b370'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, TAU); ctx.stroke();
    // cadran des stations
    const cx = x + w * .52, cy = y + h * .2, cw = w * .42, ch = h * .3;
    ctx.fillStyle = lin(ctx, 0, cy, 0, cy + ch, [[0, '#fff6d8'], [1, '#e7d39a']]); rr(ctx, cx, cy, cw, ch, 4); ctx.fill();
    ctx.strokeStyle = '#5b3a12'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = '#3b2a12'; ctx.lineWidth = 1; ctx.beginPath(); for (let k = 0; k <= 20; k++) { const gx = cx + 5 + k * (cw - 10) / 20; ctx.moveTo(gx, cy + ch - 3); ctx.lineTo(gx, cy + ch - (k % 5 ? 7 : 11)); } ctx.stroke();
    const ax = cx + 5 + ai * (cw - 10);
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, cy + 3); ctx.lineTo(ax, cy + ch - 3); ctx.stroke();
    // bouton d'accord (tourne avec l'aiguille) et petit bouton du volume
    const bx = x + w * .73, by = y + h * .73, br = Math.min(w * .09, h * .17);
    boule(ctx, bx, by, br, ['#f5e9c8', '#b08a45', '#4a3310']);
    const an = -2.4 + ai * 4.8; ctx.strokeStyle = '#2b1a0e'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(an) * br * .85, by + Math.sin(an) * br * .85); ctx.stroke();
    boule(ctx, x + w * .56, by, br * .6, ['#f5e9c8', '#b08a45', '#4a3310']);
    ctx.restore();
    // le son : arcs qui s'éloignent du haut-parleur
    if (son > .02) {
      ctx.save(); ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const f = ((t * .9 + k / 3) % 1), r = hr * (1.15 + f * 1.5);
        ctx.globalAlpha = a * son * (1 - f) * .9; ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2 + 2 * son;
        ctx.beginPath(); ctx.arc(hx, hy, r, Math.PI * .75, Math.PI * 1.25); ctx.stroke();
      }
      ctx.restore();
    }
    return { cadran: [cx, cy, cw, ch], aiguille: [ax, cy + ch / 2], bouton: [bx, by, br], hp: [hx, hy, hr], boite: [x, y, w, h] };
  }

  window.Lexique.reel = {
    COULEURS, borne, afficheur, generateur, interrupteur, inverseur, resistor, condensateur, bobine, lampe, diode,
    cable, courant, longueurs, pointSur, multimetre, oscilloscope, trace, etincelle, plaque,
    appareilPhoto, eclair, balancoire, radio,
  };
})();
