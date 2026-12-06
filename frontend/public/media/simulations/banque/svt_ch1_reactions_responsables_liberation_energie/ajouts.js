/*
 * Banque, cours svt_ch1_reactions_responsables_liberation_energie : outils communs des pages national-*.html
 * (explications des questions du national, 06/12/2026). Chargé APRÈS tableau.js, le moteur des étapes
 * (svt/notion_information_genetique-tableau/commun.js + etapes.js), le lexique partagé (shared/lexique/lexique.js)
 * et peinture.js du cours. Rien ici ne redessine un objet du lexique : NADH,H⁺, FADH₂, e⁻, H⁺, O₂, H₂O, ATP, CO₂,
 * glucose, mitochondrie, membrane, protéines, sphère pédonculée viennent de window.Lexique.
 *
 *   NAT.Membrane : la membrane interne mitochondriale en grand (complexes CI à CIV, AOX, UCP, ATP synthase) dont les
 *     flux (électrons, pompage des H⁺, retour des H⁺, ATP, chaleur, O₂ consommé) sont CALCULÉS à partir des réglages
 *     (activité du cycle de Krebs et de chaque complexe, succinate, AOX, UCP, canal de l'ATP synthase, poison, O₂).
 *   NAT.regime(cfg) : l'état stable de ces flux (modèle qualitatif, sans valeurs inventées : les jauges n'ont pas de nombre
 *     sauf ceux du sujet, passés par la page).
 *   NAT.chrono(phases) : réglages qui changent au fil de la scène (fondu de 1,4 s).
 *   NAT.jauge, NAT.cadran, NAT.encadre, NAT.graphe, NAT.courbe, NAT.coureur, NAT.tapis, NAT.tube, NAT.cuve, NAT.goutte.
 *   Les dessins du coureur, du tapis roulant et de la cuve d'oxygraphe sont locaux faute de fiche du lexique (à verser
 *   dans shared/lexique/).
 */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const LX = () => window.Lexique;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lisse = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const entre = (a, b, u) => a + (b - a) * u;
  const fr = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d).replace('.', ',') : '—');

  /* ───────────── Le modèle des flux de la membrane interne ───────────── */
  const DEFAUT = { krebs: 1, ci: 1, succ: 0, ciii: 1, civ: 1, aox: 0, ucp: 0.1, canal: 1, poison: 0, o2: 1 };
  function regime(cfg0) {
    const c = { ...DEFAUT, ...cfg0 };
    const offreN = c.krebs * c.ci, offreF = c.succ, offre = offreN + offreF;
    const capClass = Math.min(c.ciii, c.civ * (1 - c.poison)) * 1.6 * c.o2, capAox = c.aox * 1.6 * c.o2;
    const R = c.canal + c.ucp + 0.06;
    let g = 0, r = null;
    for (let i = 0; i < 60; i++) {
      const bp = clamp(1 - 0.85 * g * g, 0.03, 1);
      const voieAox = offre * c.aox, voieClass = offre * (1 - c.aox);
      const Jclass = Math.min(voieClass, capClass) * bp;
      const Jaox = Math.min(voieAox, capAox) * (0.55 + 0.45 * bp);
      const J = Jclass + Jaox, fN = offre > 0 ? offreN / offre : 0, JN = J * fN;
      const pompe = 0.4 * JN * bp + 0.6 * Jclass;
      const gn = clamp(0.75 * pompe / R);
      g = g + (gn - g) * 0.5;
      r = { J, JN, JF: J - JN, Jclass, Jaox, pompeCI: JN * bp, pompeIII: Jclass, pompeIV: Jclass, grad: g };
    }
    r.retourATP = r.grad * c.canal; r.retourUCP = r.grad * c.ucp;
    r.atp = r.retourATP; r.chaleur = r.retourUCP * 1.6 + r.Jaox * 0.8 + 0.04; r.o2 = r.J;
    r.bloqueIV = (c.poison > .5 || c.o2 < .5) && offre > 0 && c.aox < .5;
    r.cfg = c;
    return r;
  }

  /* Réglages au fil de la scène : phases [{t, cfg}] (chaque phase garde les réglages des précédentes) ; fondu de `d` s. */
  function chrono(phases, d = 1.4) {
    const pleins = []; let acc = { ...DEFAUT };
    for (const p of phases) { acc = { ...acc, ...p.cfg }; pleins.push({ t: p.t, d: p.d ?? d, cfg: { ...acc } }); }
    return t => {
      let a = pleins[0].cfg;
      for (let i = 1; i < pleins.length; i++) {
        const p = pleins[i];
        if (t < p.t) break;
        const u = lisse((t - p.t) / p.d), out = {};
        for (const kk of Object.keys(p.cfg)) out[kk] = entre(a[kk], p.cfg[kk], u);
        a = out;
      }
      return a;
    };
  }

  /* ───────────── La membrane interne peinte ─────────────
   * Repère de base : 560 × 330 (espace intermembranaire 0..110, membrane 110..150, matrice 150..330), posé en (G.x, G.y)
   * à l'échelle G.s. opts : { krebs: true (anneau du cycle de Krebs), succinate: bool (FADH₂ → CII), aox, ucp, poison:
   * 'CN⁻' | 'CO' | 'HCN', noms: { ci: 'CI', … } (2016 : T₁…T₆), echelleATP }.
   */
  const X = { ci: 72, cii: 152, ciii: 244, civ: 334, aox: 288, ucp: 414, as: 494 };
  const YM = 130;   // milieu de la membrane
  function grainesIMS() { const r = LX().graine(91), o = []; while (o.length < 60) { const p = [14 + r() * 520, 16 + r() * 68]; if (!(p[0] > 380 && p[1] < 46) && !(p[0] < 240 && p[1] < 44)) o.push(p); } return o; }
  let GIMS = null;
  function membrane(c, k, R, G = { x: 0, y: 20, s: 1 }, o = {}) {
    const L = LX(), ctx = c.ctx, s = G.s, P = (u, v) => [G.x + u * s, G.y + v * s];
    const t = k.h, cfg = R.cfg, noms = { ci: 'CI', cii: 'CII', ciii: 'CIII', civ: 'CIV', ...(o.noms || {}) };
    GIMS = GIMS || grainesIMS();
    c.direct(() => {
      ctx.save(); ctx.translate(G.x, G.y); ctx.scale(s, s);
      // compartiments
      const gh = ctx.createLinearGradient(0, 0, 0, 110); gh.addColorStop(0, 'rgba(255,176,110,.10)'); gh.addColorStop(1, 'rgba(255,176,110,.26)');
      ctx.fillStyle = gh; ctx.fillRect(0, 0, 560, 110);
      window.SVTPeinture.fondMatrice(ctx, 0, 150, 560, 180, { cx: 200, cy: 230 });
      L.membrane(ctx, 0, 110, 560, 40, { pas: 10 });
      // H⁺ de l'espace intermembranaire : leur nombre suit le gradient
      const n = Math.round(R.grad * 44);
      for (let i = 0; i < n; i++) { const [px, py] = GIMS[i]; L.proton(ctx, px, py + Math.sin(t * 1.3 + i) * 2, { r: 7 }); }
      for (const [px, py] of [[120, 205], [300, 300], [420, 210], [130, 300]]) L.proton(ctx, px, py, { r: 7, alpha: .8 });
      // complexes
      const prot = (x, y, w, h) => L.proteine(ctx, x, y, w, h, { couleur: L.T.proteine });
      prot(X.ci, YM, 54, 84); L.etiquette(ctx, noms.ci, X.ci, YM, { taille: 17, couleur: '#1a0838' });
      if (o.succinate !== false) { prot(X.cii, 158, 46, 40); L.etiquette(ctx, noms.cii, X.cii, 158, { taille: 16, couleur: '#1a0838' }); }
      if (o.mobiles) { for (const [mx, my, nm] of [[X.cii + 2, 114, 'T₃'], [X.ciii + 46, 112, 'T₅']]) { L.proteine(ctx, mx, my, 30, 26, { couleur: L.T.proteine }); L.etiquette(ctx, nm, mx, my, { taille: 15, couleur: '#1a0838' }); } }
      prot(X.ciii, YM, 54, 84); L.etiquette(ctx, noms.ciii, X.ciii, YM, { taille: 17, couleur: '#1a0838' });
      prot(X.civ, YM, 54, 84); L.etiquette(ctx, noms.civ, X.civ, YM, { taille: 17, couleur: '#1a0838' });
      if (o.aox) { L.proteine(ctx, X.aox, 170, 44, 32, { couleur: [90, 200, 190] }); L.etiquette(ctx, 'AOX', X.aox, 170, { taille: 15, couleur: '#062a26' }); }
      if (o.ucp) { const k2 = clamp(.6 + .4 * cfg.ucp / 1.4, .6, 1.15); L.proteine(ctx, X.ucp, YM, 40 * k2, 62, { couleur: [200, 90, 200] }); L.etiquette(ctx, 'UCP', X.ucp, YM, { taille: 15, couleur: '#2a0630' }); }
      // ATP synthase : la tête tourne quand des H⁺ la traversent
      L.spherePedonculee(ctx, X.as, YM, 40, 1, { r: 24 });
      if (cfg.canal < .5) { ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 3; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.ellipse(X.as, YM, 14, 26, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
      const ang = t * 6 * R.retourATP;
      ctx.strokeStyle = 'rgba(120,70,10,.85)'; ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) { const a = ang + i * TAU / 3; ctx.beginPath(); ctx.moveTo(X.as, 188); ctx.lineTo(X.as + Math.cos(a) * 18, 188 + Math.sin(a) * 18); ctx.stroke(); }
      // poison fixé sur CIV
      if (o.poison && cfg.poison > .05) {
        ctx.globalAlpha = clamp(cfg.poison * 12);
        L.bille(ctx, X.civ + 30, 176, 12, [150, 156, 168]); L.etiquette(ctx, o.poison, X.civ + 30, 176, { taille: 14, couleur: '#111827' });
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    });
    // les flux, en particules (nombre et vitesse proportionnels aux flux calculés)
    c.direct(() => {
      ctx.save(); ctx.translate(G.x, G.y); ctx.scale(s, s);
      const chemin = (pts, u) => { let Ltot = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); Ltot += d; } let q = u * Ltot; for (let i = 0; i < seg.length; i++) { if (q <= seg[i]) { const f = q / seg[i]; return [entre(pts[i][0], pts[i + 1][0], f), entre(pts[i][1], pts[i + 1][1], f)]; } q -= seg[i]; } return pts[pts.length - 1]; };
      const flux = (pts, J, nMax, vit, dessin, ph = 0) => { const n = Math.round(clamp(J / 1.1) * nMax); for (let i = 0; i < n; i++) { const u = ((t * vit * (0.35 + J) + i / n + ph) % 1 + 1) % 1; const [x, y] = chemin(pts, u); dessin(x, y, u); } };
      const elec = (x, y) => L.electron(ctx, x, y, { r: 7 });
      // donneurs : NADH,H⁺ (et FADH₂) dans la matrice
      L.nad(ctx, 46, 236, { etat: 'reduit', echelle: .95, taille: 15 });
      if (o.succinate !== false && cfg.succ > .05) L.fad(ctx, 152, 236, { etat: 'reduit', echelle: .95, alpha: clamp(cfg.succ * 1.6), taille: 15 });
      const tronc = [[X.ci - 30, 150], [X.ci - 6, 124], [X.ciii, 124]];
      flux([[60, 222], [X.ci - 10, 160], [X.ci, 124], [X.ciii - 22, 124]], R.JN, 5, .45, elec);
      if (R.JF > .02) flux([[152, 222], [X.cii, 160], [X.cii + 20, 124], [X.ciii - 22, 124]], R.JF, 4, .45, elec, .3);
      if (R.Jclass > .02) flux([[X.ciii - 22, 124], [X.civ, 124], [X.civ + 12, 168], [X.civ + 22, 218]], R.Jclass, 5, .5, elec, .15);
      if (o.aox && R.Jaox > .02) flux([[X.ciii - 50, 128], [X.aox, 160], [X.aox, 216]], R.Jaox, 5, .5, elec, .6);
      if (R.bloqueIV) for (const [ex, ey] of [[281, 135], [297, 135], [281, 150], [297, 150]]) elec(ex, ey);   // les électrons s'entassent en amont
      void tronc;
      // O₂ → H₂O
      if (cfg.o2 > .5) {
        const xo = X.civ + 22;
        if (R.Jclass > .02 || !o.aox) { L.o2(ctx, xo, 232, { echelle: 1.2 }); if (R.Jclass > .05) L.h2o(ctx, xo + 40, 262, { echelle: 1.3, alpha: clamp(R.Jclass * 2) }); }
        if (o.aox && R.Jaox > .02) { L.o2(ctx, X.aox, 232, { echelle: 1.2 }); L.h2o(ctx, X.aox - 36, 262, { echelle: 1.3, alpha: clamp(R.Jaox * 2) }); }
      }
      // pompage des H⁺ (matrice → espace intermembranaire)
      const pompe = (x, J, ph) => flux([[x + 22, 196], [x + 22, 60]], J, 3, .55, (px, py) => L.proton(ctx, px, py, { r: 7 }), ph);
      pompe(X.ci, R.pompeCI, 0); pompe(X.ciii, R.pompeIII, .3); pompe(X.civ, R.pompeIV, .6);
      // retour des H⁺ : ATP synthase, UCP
      flux([[X.as - 16, 60], [X.as - 16, 200]], R.retourATP * 1.6, 4, .55, (px, py) => L.proton(ctx, px, py, { r: 7 }));
      if (o.ucp) {
        flux([[X.ucp, 60], [X.ucp, 200]], R.retourUCP * 2.2, 4, .55, (px, py) => L.proton(ctx, px, py, { r: 7 }), .2);
        const ch = clamp(R.retourUCP * 2.5);
        if (ch > .03) for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1; L.eclat(ctx, X.ucp - 14 + i * 14, 214 + u * 40, 16, ch * (1 - u)); ctx.save(); ctx.globalAlpha = .5 * ch * (1 - u); ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(X.ucp - 14 + i * 14, 214 + u * 40, 6, 0, TAU); ctx.fill(); ctx.restore(); }
      }
      if (o.aox && R.Jaox > .05) for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1; L.eclat(ctx, X.aox + 26 + i * 10, 200 + u * 40, 15, clamp(R.Jaox) * (1 - u)); }
      // ATP formés (cartes dorées), nombre ∝ flux de retour par l'ATP synthase
      const nA = Math.round(clamp(R.retourATP / .6, 0, 1) * 3);
      for (let i = 0; i < nA; i++) { const u = (t * .35 + i / Math.max(1, nA)) % 1; L.atp(ctx, X.as + 8 + u * 22, 234 + u * 76, { alpha: 1 - u * .6 }); }
      L.atp(ctx, X.as - 44, 290, { etat: 'adp', echelle: .9 }); L.pi(ctx, X.as - 44, 316, { r: 9 });
      ctx.restore();
    });
    // la craie : noms des compartiments et des molécules
    const T = (s2, u, v, oo = {}) => { const [x, y] = P(u, v); c.direct(() => c.texte(s2, x, y, { taille: Math.max(15, (oo.taille || 16) * s), ...oo, taille: Math.max(15, (oo.taille || 16) * s) })); };
    T('espace intermembranaire', 24, 30, { couleur: 'orange', taille: 16 });
    T('matrice', 14, 322, { couleur: 'cyan', taille: 17 });
    if (cfg.o2 > .5) T('O₂', X.civ + 40, 238, { couleur: 'rose', taille: 16 });
    T('ATP synthase', X.as - 42, 34, { couleur: 'jaune', taille: 16 });
    if (o.ucp) T('UCP', X.ucp - 14, 34, { couleur: 'violet', taille: 16 });
    // repères du professeur
    const rep = (id, u, v, w, h, lab) => { const [x, y] = P(u, v); c.repere(id, x, y, w * s, h * s, lab); };
    rep('chaine', X.ci - 30, 84, X.civ - X.ci + 60, 92, 'la chaîne respiratoire (complexes de la membrane interne)');
    rep('complexe_ci', X.ci - 28, 86, 56, 88, 'le complexe I');
    rep('complexe_iv', X.civ - 28, 86, 56, 88, 'le complexe IV');
    rep('atp_synthase', X.as - 30, 60, 70, 170, 'l’ATP synthase (sphère pédonculée)');
    rep('gradient', 0, 0, 560, 108, 'les H+ de l’espace intermembranaire : le gradient');
    rep('electrons', 30, 112, X.civ, 30, 'les électrons qui circulent');
    rep('nadh', 0, 220, 100, 32, 'le NADH,H+ qui cède ses électrons');
    if (o.ucp) rep('ucp', X.ucp - 26, 60, 52, 200, 'la protéine UCP et la chaleur');
    if (o.aox) rep('aox', X.aox - 28, 150, 56, 90, 'l’oxydase alternative AOX');
    if (o.succinate !== false) rep('complexe_ii', X.cii - 26, 136, 52, 44, 'le complexe II');
    if (o.krebs) krebsAnneau(c, k, R, G);
  }
  /** Le cycle de Krebs : un anneau dans la matrice qui tourne d'autant plus vite que son activité est grande. */
  function krebsAnneau(c, k, R, G) {
    const ctx = c.ctx, s = G.s, cx = G.x + 250 * s, cy = G.y + 270 * s, r = 34 * s, v = R.cfg.krebs;
    c.direct(() => {
      ctx.save(); ctx.strokeStyle = 'rgba(250,204,21,.9)'; ctx.lineWidth = 3.4 * s; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
      const a = k.h * 1.6 * v;
      for (let i = 0; i < 3; i++) { const b = a + i * TAU / 3; LX().bille(ctx, cx + Math.cos(b) * r, cy + Math.sin(b) * r, 6 * s, LX().C.carbone); }
      ctx.restore();
      c.texte('Krebs', cx, cy + 6 * s, { couleur: 'jaune', taille: 16, align: 'center' });
    });
    c.repere('krebs', cx - r - 4, cy - r - 4, 2 * r + 8, 2 * r + 8, 'le cycle de Krebs');
  }

  /* ───────────── Jauges, cadrans, encadré du résultat ───────────── */
  /** Une jauge : nom à la craie, barre peinte (0..1), valeur (texte facultatif) à droite. */
  function jauge(c, x, y, w, nom, v, couleur, val) {
    const ctx = c.ctx;
    c.direct(() => {
      c.texte(nom, x, y, { couleur: 'blanc', taille: 15 });
      if (val != null) c.texte(val, x + w, y, { couleur: 'jaune', taille: 16, align: 'right' });
      ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.strokeStyle = 'rgba(226,232,240,.5)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y + 7, w, 15, 7) : ctx.rect(x, y + 7, w, 15); ctx.fill(); ctx.stroke();
      const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, couleur); g.addColorStop(1, '#ffffff');
      ctx.fillStyle = couleur; ctx.globalAlpha = .9; ctx.beginPath(); const ww = Math.max(0, Math.min(1, v)) * (w - 2);
      if (ww > 1) { ctx.roundRect ? ctx.roundRect(x + 1, y + 8, ww, 13, 6) : ctx.rect(x + 1, y + 8, ww, 13); ctx.fill(); }
      ctx.restore();
    });
  }
  /** Un cadran d'appareil (carte sombre) : titre au-dessus, valeur en grand dedans. */
  function cadran(c, x, y, w, h, titre, valeur, o = {}) {
    c.direct(() => {
      window.SVTPeinture.carte(c.ctx, x, y, w, h, { arrondi: 10, bord: o.bord });
      if (titre) c.texte(titre, x + w / 2, y + (o.tTitre ?? 20), { couleur: o.cTitre || 'faible', taille: 15, align: 'center' });
      if (valeur != null) c.texte(valeur, x + w / 2, y + h - (o.bas ?? 12), { couleur: o.couleur || 'vert', taille: o.taille || 22, align: 'center' });
    });
  }
  /** L'encadré vert du résultat (écrit à la craie à son instant). */
  function encadre(c, k, t0, x, y, w, lignes, nom = 'resultat') {
    if (!k.ecrit(c, nom, t0)) return;
    const h = 14 + lignes.length * 22;
    c.rect(x, y, w, h, { couleur: 'vert', largeur: 1.8, arrondi: 9, fond: 'vert', fondAlpha: .09 });
    lignes.forEach((l, i) => k.T(c, l, x + w / 2, y + 24 + i * 22, { couleur: 'vert', taille: 17, align: 'center' }));
    c.repere(nom, x, y, w, h, 'le résultat');
  }

  /* ───────────── Graphes ───────────── */
  /** Axes d'un graphe (écrits une fois à t0). G = { x, y (coin bas gauche), w, h, x0, x1, y0, y1, gx: [[v, lib]], gy: [[v, lib]], tx, ty } */
  function graphe(c, k, G, t0 = 0, nom = 'axes') {
    if (!k.ecrit(c, nom, t0)) return;
    c.axe(G.x, G.y, G.x + G.w + 8, G.y, (G.gx || []).map(([v, l]) => [(v - G.x0) / (G.x1 - G.x0) * G.w / (G.w + 8), l]), { couleur: 'faible', taille: 15 });
    c.axe(G.x, G.y, G.x, G.y - G.h - 8, (G.gy || []).map(([v, l]) => [(v - G.y0) / (G.y1 - G.y0) * G.h / (G.h + 8), l]), { couleur: 'faible', taille: 15, vertical: true });
    if (G.tx) c.texte(G.tx, G.x + G.w + 8, G.y + 36, { couleur: 'faible', taille: 15, align: 'right' });
    if (G.ty) c.texte(G.ty, G.x + (G.tyDx ?? -6), G.y - G.h - 16, { couleur: 'faible', taille: 15 });
  }
  const gx = (G, v) => G.x + (v - G.x0) / (G.x1 - G.x0) * G.w;
  const gy = (G, v) => G.y - (v - G.y0) / (G.y1 - G.y0) * G.h;
  /** Une courbe peinte tracée jusqu'à l'abscisse xMax (le phénomène avance), point lumineux au bout. */
  function courbe(c, G, fn, xMax, couleur, o = {}) {
    const ctx = c.ctx, pts = [], a = o.depuis ?? G.x0, b = Math.min(xMax, o.jusqua ?? G.x1);
    if (b <= a) return null;
    for (let i = 0; i <= 160; i++) { const v = a + (b - a) * i / 160; const y = fn(v); if (y != null) pts.push([gx(G, v), gy(G, y)]); }
    c.direct(() => {
      ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = couleur; if (o.pointille) ctx.setLineDash([7, 6]);
      ctx.globalAlpha = .3; ctx.lineWidth = 8; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
      if (o.point !== false && pts.length) { const [x, y] = pts[pts.length - 1]; window.Etapes.Peint.halo(ctx, x, y, 10, 'rgba(250,204,21,.85)'); }
    });
    return pts[pts.length - 1];
  }
  /** Une barre d'histogramme peinte (base au sol de G), hauteur v (valeur du graphe), qui pousse avec u (0..1). */
  function barre(c, G, xc, w, v, couleur, u = 1, o = {}) {
    const ctx = c.ctx, y0 = G.y, y1 = gy(G, entre(G.y0, v, clamp(u)));
    c.direct(() => {
      ctx.save(); const g = ctx.createLinearGradient(xc - w / 2, 0, xc + w / 2, 0);
      g.addColorStop(0, couleur); g.addColorStop(.5, '#ffffff'); g.addColorStop(1, couleur);
      ctx.globalAlpha = .85; ctx.fillStyle = o.plein === false ? 'rgba(255,255,255,.05)' : couleur; ctx.fillRect(xc - w / 2, y1, w, y0 - y1);
      ctx.globalAlpha = .25; ctx.fillStyle = g; ctx.fillRect(xc - w / 2, y1, w, y0 - y1);
      ctx.globalAlpha = 1; ctx.strokeStyle = couleur; ctx.lineWidth = 2; ctx.strokeRect(xc - w / 2, y1, w, y0 - y1); ctx.restore();
    });
    return y1;
  }

  /* ───────────── Le vivant et le matériel (dessins locaux : pas encore de fiche du lexique) ───────────── */
  /** Un coureur peint, de profil (vers la droite) : pieds au sol en (x, ySol), taille h, phase de la foulée (rad). */
  function coureur(ctx, x, ySol, h, phase, o = {}) {
    const k = h / 100, peau = ['#f6c99d', '#d99a68', '#a3633b'], maillot = o.maillot || '#ef4444', short = o.short || '#1e3a8a';
    const sw = Math.sin(phase), sw2 = Math.sin(phase + Math.PI), rebond = Math.abs(Math.cos(phase)) * 3 * k;
    const hanche = [x, ySol - 50 * k - rebond], epaule = [x + 6 * k, ySol - 82 * k - rebond], tete = [x + 10 * k, ySol - 94 * k - rebond];
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha *= o.alpha ?? 1;
    ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(x, ySol + 2 * k, 26 * k, 4.5 * k, 0, 0, TAU); ctx.fill();
    const membre = (pts, ep, c) => { ctx.strokeStyle = c; ctx.lineWidth = ep * k; ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke(); };
    const jambe = (s, col) => { const genou = [hanche[0] + s * 16 * k, hanche[1] + 22 * k - Math.max(0, s) * 4 * k], pied = [genou[0] - 4 * k + s * 6 * k, ySol - (s < 0 ? -s * 10 : 0) * k]; membre([hanche, genou, pied], 9, col); ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(pied[0] + 4 * k, pied[1] - 1 * k, 7 * k, 3.4 * k, 0, 0, TAU); ctx.fill(); };
    const bras = (s, col) => { const coude = [epaule[0] - s * 12 * k, epaule[1] + 16 * k], main = [coude[0] + 10 * k, coude[1] - 4 * k + s * 4 * k]; membre([epaule, coude, main], 6.5, col); };
    jambe(sw2, peau[2]); bras(sw, peau[2]);
    membre([hanche, epaule], 15, maillot);
    ctx.fillStyle = short; ctx.beginPath(); ctx.ellipse(hanche[0], hanche[1] + 2 * k, 10 * k, 8 * k, 0, 0, TAU); ctx.fill();
    jambe(sw, peau[1]); bras(sw2, peau[1]);
    if (o.masque) { ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.moveTo(tete[0] + 9 * k, tete[1] + 4 * k); ctx.quadraticCurveTo(tete[0] + 30 * k, tete[1] + 20 * k, tete[0] + 40 * k, tete[1] - 30 * k); ctx.stroke(); }
    membre([epaule, [tete[0] - 1 * k, tete[1] + 6 * k]], 6, peau[1]);
    const r = 10 * k, gt = ctx.createRadialGradient(tete[0] - r * .3, tete[1] - r * .35, r * .1, tete[0], tete[1], r);
    gt.addColorStop(0, peau[0]); gt.addColorStop(.6, peau[1]); gt.addColorStop(1, peau[2]);
    ctx.fillStyle = gt; ctx.beginPath(); ctx.arc(tete[0], tete[1], r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(tete[0] - 1 * k, tete[1] - 2 * k, r * 1.02, Math.PI * .95, Math.PI * 1.9); ctx.fill();
    ctx.fillStyle = '#1c110a'; ctx.beginPath(); ctx.arc(tete[0] + 5 * k, tete[1] - 1 * k, 1.3 * k, 0, TAU); ctx.fill();
    if (o.masque) { ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.ellipse(tete[0] + 9 * k, tete[1] + 4 * k, 5 * k, 6 * k, 0, 0, TAU); ctx.fill(); }
    if (o.sueur) { ctx.fillStyle = 'rgba(186,230,253,.85)'; const yg = tete[1] + ((phase * 2) % 8) * k; ctx.beginPath(); ctx.ellipse(tete[0] - r, yg, 1.5 * k, 2.4 * k, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    return { tete, hanche, cuisse: [hanche[0] + 6 * k, hanche[1] + 12 * k] };
  }
  /** Un tapis roulant de physiologie : bande qui défile à `v` (rayures), cadre, montant et console. */
  function tapis(ctx, x, y, w, t, v, o = {}) {
    ctx.save();
    ctx.fillStyle = '#334155'; ctx.fillRect(x - 6, y + 6, w + 12, 16);
    ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y - 4, w, 12, 6) : ctx.rect(x, y - 4, w, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(148,163,184,.55)'; ctx.lineWidth = 2;
    const dec = (t * v * 40) % 24; for (let px = x + 24 - dec; px < x + w - 4; px += 24) { ctx.beginPath(); ctx.moveTo(px, y - 2); ctx.lineTo(px - 6, y + 6); ctx.stroke(); }
    ctx.fillStyle = '#64748b'; ctx.fillRect(x + w - 16, y - 86, 8, 86);
    ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x + w - 44, y - 112, 58, 30, 6) : ctx.rect(x + w - 44, y - 112, 58, 30); ctx.fill();
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.restore();
  }
  /** Un tube à essai de sang (bouchon coloré). */
  function tube(ctx, cx, y0, h, w, o = {}) {
    window.Etapes.Peint.tube(ctx, cx, y0, h, w, o.liquide || ['#7f1d1d', '#dc2626'], o.alpha ?? 1, o.niveau ?? .7);
    ctx.save(); ctx.fillStyle = o.bouchon || '#7c3aed'; ctx.fillRect(cx - w / 2 - 2, y0 - 10, w + 4, 12); ctx.restore();
  }
  /** Une cuve d'oxygraphe (ExAO) : verre, suspension teintée, barreau aimanté qui tourne, sonde à O₂ plongée. */
  function cuve(ctx, x, y, w, h, t, o = {}) {
    LX().becher(ctx, x, y, w, h, { niveau: .78, teinte: o.teinte || [214, 150, 90], alpha: .38 });
    const r = LX().graine(o.graine || 7);
    for (let i = 0; i < (o.mitos ?? 7); i++) { const mx = x + 18 + r() * (w - 36), my = y + h * .32 + r() * h * .5; LX().mitochondrie(ctx, mx, my + Math.sin(t + i) * 1.5, 13, 7, { cretes: 3, angle: r() * 3, grains: 2 }); }
    ctx.save(); ctx.translate(x + w / 2, y + h - 10); ctx.rotate(t * 5); ctx.fillStyle = '#e5e7eb'; ctx.fillRect(-12, -3, 24, 6); ctx.restore();
    ctx.save(); ctx.fillStyle = '#cbd5e1'; ctx.fillRect(x + w - 26, y - 30, 10, h * .62); ctx.fillStyle = '#475569'; ctx.fillRect(x + w - 28, y - 40, 14, 14);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + w - 21, y - 40); ctx.quadraticCurveTo(x + w - 10, y - 70, x + w + 30, y - 66); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.fillStyle = '#374151'; ctx.fillRect(x - 10, y + h + 2, w + 20, 12); ctx.restore();
  }
  /** Une seringue qui injecte (piston enfoncé de u), une goutte qui tombe juste après. */
  function seringue(ctx, x, y, u, coul = [250, 204, 21]) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(220,235,245,.25)'; ctx.strokeStyle = 'rgba(220,235,245,.8)'; ctx.lineWidth = 1.6;
    ctx.fillRect(-7, -60, 14, 46); ctx.strokeRect(-7, -60, 14, 46);
    ctx.fillStyle = `rgba(${coul[0]},${coul[1]},${coul[2]},.65)`; ctx.fillRect(-6, -60 + 44 * u, 12, 44 * (1 - u) + 1);
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(-2, -86 + 44 * u, 4, 26); ctx.fillRect(-9, -88 + 44 * u, 18, 4);
    ctx.strokeStyle = '#cbd5e1'; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 2); ctx.stroke();
    ctx.restore();
  }
  function goutte(ctx, x, y, coul = [250, 204, 21], a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = `rgb(${coul.join(',')})`; ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.quadraticCurveTo(x + 6, y + 2, x, y + 5); ctx.quadraticCurveTo(x - 6, y + 2, x, y - 7); ctx.fill(); ctx.restore(); }

  window.NAT = { regime, chrono, membrane, krebsAnneau, jauge, cadran, encadre, graphe, courbe, barre, gx, gy, coureur, tapis, tube, cuve, seringue, goutte, clamp, lisse, entre, fr, X, DEFAUT };
})();
