/*
 * Scènes du national de chimie (06/12/2026) — explications d’examen du semestre 1, chapitres phys_ch11, phys_ch12, phys_ch13.
 * Un moteur commun aux trois pages de la banque (une vue par question, ?vue=…) :
 *   banque/phys_ch13_acides_bases/national-dosages.html     (dosages, préparation, étiquette, droite pH = f(−log C_A))
 *   banque/phys_ch12_etat_equilibre/national-equilibre.html  (Qr,éq de l’acide propanoïque ; estérification déplacée)
 *   banque/phys_ch11_transformations_deux_sens/national-deux-sens.html (τ de l’acide propanoïque ; mélange ; droite)
 * Chargé APRÈS tableau.js, lexique.js, lexique-chimie.js, commun.js, exposants.js, deroule.js (acides-bases-tableau).
 * Toutes les valeurs sont celles du sujet (exam.json et barème) ; les courbes de dosage sont CALCULÉES
 * (électroneutralité résolue par dichotomie) avec les données du sujet et retombent sur ses lectures.
 * La scène réelle d’abord (verrerie et molécules du lexique commun), la craie pour les lectures ; titres jaunes,
 * résultats verts dans un encadré vert, pièges roses (⚠). Chaque étape est un moment (play_until) et pose un repère.
 *   NationalChimie.page({ id, titre, vues: ['…'] })
 */
(function () {
  'use strict';
  const T = window.Tableau, fr = T.fr, LX = window.Lexique, LC = window.Lexique.chimie, RD = window.Rendu, PT = window.Peinture;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, f) => a + (b - a) * f;
  const doux = p => RD.doux(clamp(p, 0, 1));
  const now = () => performance.now() / 1000;

  /* ───────────────────────── La chimie des courbes ───────────────────────── */
  /** Acide faible (Ca, Va mL, pKa) dosé par la soude Cb : pH(V_B). */
  function courbeAcide(Ca, Va, Cb, pKa, Vmax) {
    const Ka = 10 ** -pKa, Ke = 1e-14;
    const f = V => { const ca = Ca * Va / (Va + V), na = Cb * V / (Va + V); let lo = 0, hi = 14;
      for (let i = 0; i < 60; i++) { const p = (lo + hi) / 2, h = 10 ** -p; if (na + h - ca * Ka / (Ka + h) - Ke / h > 0) lo = p; else hi = p; }
      return (lo + hi) / 2; };
    return table(f, Vmax);
  }
  /** Base faible (Cb, Vb mL, pKa du couple) dosée par l’acide chlorhydrique Ca : pH(V_A). */
  function courbeBase(Cb, Vb, Ca, pKa, Vmax) {
    const Ka = 10 ** -pKa, Ke = 1e-14;
    const f = V => { const cb = Cb * Vb / (Vb + V), cl = Ca * V / (Vb + V); let lo = 0, hi = 14;
      for (let i = 0; i < 60; i++) { const p = (lo + hi) / 2, h = 10 ** -p; if (cb * h / (h + Ka) + h - cl - Ke / h > 0) lo = p; else hi = p; }
      return (lo + hi) / 2; };
    return table(f, Vmax);
  }
  function table(f, Vmax) {
    const N = 1200, T0 = Array.from({ length: N + 1 }, (_, i) => f(i * Vmax / N));
    const ph = V => { const u = clamp(V, 0, Vmax) / Vmax * N, i = Math.min(N - 1, Math.floor(u)); return T0[i] + (T0[i + 1] - T0[i]) * (u - i); };
    ph.derivee = V => (ph(Math.min(Vmax, V + .05)) - ph(Math.max(0, V - .05))) / (Math.min(Vmax, V + .05) - Math.max(0, V - .05));
    ph.Vmax = Vmax;
    return ph;
  }

  /* ───────────────────────── Dessin : aides ───────────────────────── */
  const SOUDE = LC.SOUDE, ACIDE = [190, 225, 245, .34];
  function entete(c, K, sujet, donnees) {
    c.texte(sujet, 14, 25, { couleur: 'jaune', taille: 21, max: K.L - 28 });
    if (donnees) c.texte(donnees, 14, 51, { couleur: 'blanc', taille: 16, max: K.L - 28 });
    c.repere('donnees', 8, 6, K.L - 16, 52, 'le sujet et ses données');
  }
  /** Fraction écrite à la main (numérateur, trait, dénominateur) : les étages peuvent porter indices et exposants. */
  function frac(c, x, y, num, den, o = {}) {
    const t = o.taille || 19, tf = t * .86, coul = o.couleur || 'blanc';
    const w = Math.max(c.largeurTexte(num, tf), c.largeurTexte(den, tf)) + 10;
    c.texte(num, x + w / 2, y - t * .6, { couleur: coul, taille: tf, align: 'center' });
    c.ligne(x + 2, y - t * .33, x + w - 2, y - t * .33, { couleur: coul, largeur: 1.7, tremble: .2, duree: .1 });
    c.texte(den, x + w / 2, y + t * .62, { couleur: coul, taille: tf, align: 'center' });
    return w;
  }
  /** Une ligne faite de morceaux : texte, ou [numérateur, dénominateur] (fraction). Renvoie la largeur écrite. */
  function ligne(c, x, y, morceaux, o = {}) {
    const t = o.taille || 19; let xx = x;
    for (const m of morceaux) {
      if (typeof m === 'string') { c.texte(m, xx, y, { couleur: o.couleur || 'blanc', taille: t }); xx += c.largeurTexte(m.replace(/[_{}^]/g, ''), t) + 5; }
      else xx += frac(c, xx, y, m[0], m[1], { ...o, couleur: m[2] || o.couleur }) + 5;
    }
    return xx - x;
  }
  /** Encadré vert du résultat. */
  function resultat(c, x, y, w, h) { c.rect(x, y, w, h, { couleur: 'vert', largeur: 2.6, fond: 'vert', fondAlpha: .1, arrondi: 8 }); }
  function piege(c, x, y, s, max) { c.texte('⚠ ' + s, x, y, { couleur: 'rose', taille: 17, max }); }
  function lueur(c, on, coul, fn) { const ctx = c.ctx; ctx.save(); if (on) { ctx.shadowColor = coul; ctx.shadowBlur = 14; } try { fn(); } finally { ctx.restore(); } }
  function halo(c, x, y, r = 14, coul = [250, 204, 21]) {
    c.direct(() => { const ctx = c.ctx; ctx.save(); ctx.fillStyle = `rgba(${coul.join(',')},.22)`; ctx.strokeStyle = `rgba(${coul.join(',')},.95)`; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); });
  }

  /* Le graphe : G = { x0, x1, y0, y1, vmin, vmax, pmin, pmax } ; X(v), Y(p). */
  function Graphe(G) { G.vmin = G.vmin || 0; G.X = v => G.x0 + (v - G.vmin) / (G.vmax - G.vmin) * (G.x1 - G.x0); G.Y = p => G.y1 - (p - G.pmin) / (G.pmax - G.pmin) * (G.y1 - G.y0); return G; }
  function axes(c, G, o) {
    c.direct(() => {
      const ctx = c.ctx; ctx.save(); ctx.strokeStyle = 'rgba(226,232,240,.07)'; ctx.lineWidth = 1;
      for (const v of o.grilleX || o.xs) { ctx.beginPath(); ctx.moveTo(G.X(v), G.y1); ctx.lineTo(G.X(v), G.y0); ctx.stroke(); }
      for (const p of o.grilleY || o.ys) { ctx.beginPath(); ctx.moveTo(G.x0, G.Y(p)); ctx.lineTo(G.x1, G.Y(p)); ctx.stroke(); }
      ctx.restore();
    });
    c.fleche(G.x0, G.y1, G.x1 + 16, G.y1, { largeur: 1.8, couleur: 'blanc' });
    c.fleche(G.x0, G.y1, G.x0, G.y0 - 14, { largeur: 1.8, couleur: 'blanc' });
    for (const v of o.xs) c.texte(o.fx ? o.fx(v) : String(v), G.X(v), G.y1 + 19, { couleur: 'faible', taille: 15, align: 'center', duree: .05 });
    for (const p of o.ys) c.texte(o.fy ? o.fy(p) : String(p), G.x0 - 7, G.Y(p) + 5, { couleur: 'faible', taille: 15, align: 'right', duree: .05 });
    c.texte(o.ylab, G.x0 + 9, G.y0 - 4, { taille: 17 });
    c.texte(o.xlab, G.x1 + 14, G.y1 + (o.xlabDy || 38), { taille: 16, align: 'right' });
    c.repere(o.id || 'graphe', G.x0 - 34, G.y0 - 20, G.x1 - G.x0 + 52, G.y1 - G.y0 + 50, o.nom || 'le graphe');
  }
  function trace(c, G, f, v0, v1, coul = 'cyan', larg = 2.7, pas = .05) {
    if (v1 <= v0) return;
    const pts = [], n = Math.max(2, Math.ceil((v1 - v0) / pas));
    for (let i = 0; i <= n; i++) { const v = v0 + (v1 - v0) * i / n; pts.push([G.X(v), G.Y(f(v))]); }
    c.direct(() => { const ctx = c.ctx; ctx.save(); ctx.shadowColor = c.couleur(coul); ctx.shadowBlur = 8; c.trait(pts, { couleur: coul, largeur: larg, tremble: 0 }); ctx.restore(); });
  }
  /** Pointillés d’un point vers les axes. */
  function projette(c, G, v, p, coul = 'jaune', o = {}) {
    if (o.vers !== 'x') c.ligne(G.x0, G.Y(p), G.X(v), G.Y(p), { couleur: coul, largeur: 1.8, pointille: [6, 5], tremble: 0 });
    if (o.vers !== 'y') c.ligne(G.X(v), G.Y(p), G.X(v), G.y1, { couleur: coul, largeur: 1.8, pointille: [6, 5], tremble: 0 });
  }

  /* ── Le montage du dosage (colonne de gauche, x de 0 à 270) : potence, burette, bécher sur l’agitateur, pH-mètre ── */
  const LAB = { Bu: { x: 120, yH: 108, yR: 238, yp: 258 }, B: { x: 64, y: 284, w: 112, h: 72 }, A: { x: 50, y: 358, w: 140, h: 24 }, PM: { x: 168, y: 142, w: 100, h: 66 }, sx: 158 };
  function labo(c, D, cfg, V, o = {}) {
    const a = o.alpha ?? 1, ph = cfg.ph ? cfg.ph(V) : null;
    const niveau = .36 + clamp(V / 40, 0, 1) * .36;
    c.direct(() => {
      const ctx = c.ctx; ctx.save(); ctx.globalAlpha = a;
      LC.potence(ctx, 28, 384, 290, { socle: 96, pinces: [{ y: 150, x2: LAB.Bu.x, ouverture: 9 }] });
      LC.agitateur(ctx, LAB.A, 1);
      const yS = LC.becher(ctx, LAB.B, niveau, o.teinte || cfg.teinte || LC.SOLUTIONS.incolore, 1);
      LC.barreau(ctx, LAB.B.x + LAB.B.w / 2 - 8, LAB.B.y + LAB.B.h - 8, now() * 7, 1);
      LC.burette(ctx, LAB.Bu, V, 1, cfg.titrantCol || SOUDE);
      if (o.coule) for (let k = 0; k < 2; k++) { const u = (now() * 2.6 + k * .5) % 1; LC.goutte(ctx, LAB.Bu.x, LAB.Bu.yp + 4 + (yS - LAB.Bu.yp - 6) * u * u, cfg.titrantCol || SOUDE, 1); }
      // Le câble du pH-mètre, puis l’électrode plongée dans le bécher.
      ctx.strokeStyle = '#1b1f24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(LAB.PM.x + 14, LAB.PM.y + LAB.PM.h + 2);
      ctx.bezierCurveTo(LAB.PM.x + 8, LAB.PM.y + LAB.PM.h + 22, LAB.sx + 6, 214, LAB.sx, 226); ctx.stroke();
      LC.sonde(ctx, LAB.sx, 226, LAB.B.y + LAB.B.h - 10);
      ctx.restore();
    });
    LC.phmetre(c, LAB.PM, ph == null ? '— —' : fr(ph, o.decimales ?? 2));
    c.texte(cfg.titrant, LAB.Bu.x, 74, { couleur: 'cyan', taille: 17, align: 'center', max: 236 });
    c.texte(cfg.titrantC, LAB.Bu.x, 96, { couleur: 'blanc', taille: 16, align: 'center', max: 236 });
    c.texte(cfg.analyte, LAB.B.x + LAB.B.w / 2 + 6, 405, { couleur: 'blanc', taille: 16, align: 'center', max: 250 });
    c.repere('burette', LAB.Bu.x - 22, 60, 52, LAB.Bu.yp - 56, 'la burette : ' + cfg.titrant);
    c.repere('becher', LAB.B.x - 10, LAB.B.y - 10, LAB.B.w + 20, 130, 'le bécher : ' + T.lisible(cfg.analyte));
    c.repere('phmetre', LAB.PM.x - 4, LAB.PM.y - 4, LAB.PM.w + 8, LAB.PM.h + 8, 'le pH-mètre');
  }

  /* ── Les molécules (couleurs du lexique : C jaune, H blanc, O rouge, N bleu ; le proton H⁺ rose) ── */
  const MOD = {
    CH3NH2: { at: [['C', -7, 0], ['N', 5, 0], ['H', -13, -5], ['H', -13, 5], ['H', -7, -8], ['H', 10, -6], ['H', 10, 6]], site: [12, 0] },
    TMA: { at: [['C', -9, -6], ['C', 9, -6], ['C', 0, 10], ['N', 0, 0]], site: [0, -10] },
    RNH2: { at: [['R', -10, 0], ['N', 4, 0], ['H', 9, -6], ['H', 9, 6]], site: [11, 0] },
    AH: { at: [['C', -14, 0], ['C', -5, 0], ['C', 4, 0], ['O', 10, -6], ['O', 11, 6]], site: [17, 8] },
    C2H5COOH: { at: [['H', -19, -4], ['H', -18, 5], ['H', -14, -8], ['C', -13, 0], ['H', -5, -8], ['H', -5, 8], ['C', -4, 0], ['C', 5, 0], ['O', 9, -7], ['O', 11, 6]], site: [17, 8] },
    CH3COOH: { at: [['H', -12.6, -3.6], ['H', -12.2, 4.6], ['H', -8.2, -6.6], ['C', -6.6, .4], ['C', 2.6, .4], ['O', 6.4, -6.8], ['O', 8.6, 4.6]], site: [14, 6] },
    HCOO: { at: [['H', -6.6, 2.8], ['C', -1.6, .4], ['O', 2.2, -6.8], ['O', 4.4, 4.6]], site: [10, 6] },
  };
  const R_EL = { C: 5.4, N: 5.3, O: 5.2, H: 3.3, R: 8 };
  function molecule(ctx, nom, x, y, k = 1.5, a = 1) {
    const m = MOD[nom]; if (!m) return;
    for (const [el, dx, dy] of m.at) {
      if (el === 'R') { LX.bille(ctx, x + dx * k, y + dy * k, R_EL.R * k, [150, 160, 175], { alpha: a }); continue; }
      RD.atome(ctx, x + dx * k, y + dy * k, R_EL[el] * k, el, a);
    }
  }
  const site = (nom, x, y, k = 1.5) => [x + MOD[nom].site[0] * k, y + MOD[nom].site[1] * k];
  /**
   * Un échange de proton dans la loupe : le donneur cède son H⁺ (bille rose du lexique) à l’accepteur.
   * d = { nom: 'H3O' | 'HO' | 'H2O' | MOD…, x, y } ; f : 0 → 1 (le proton voyage), retour : le sens inverse.
   */
  function echange(ctx, dn, ac, f, k = 1.5) {
    const pos = (s, x, y) => s === 'H3O' || s === 'H2O' ? [x + 9 * k, y - 7 * k] : s === 'HO' ? [x + 8, y - 6] : site(s, x, y, k);
    const peint = (s, x, y, avecH) => {
      if (s === 'H3O' || s === 'H2O') LX.h2o(ctx, x, y, { echelle: k * .95 });
      else if (s === 'HO') LX.ho(ctx, x, y, { echelle: k * .95, texte: !avecH });
      else molecule(ctx, s, x, y, k);
    };
    const p0 = pos(dn.nom, dn.x, dn.y), p1 = pos(ac.nom, ac.x, ac.y);
    peint(dn.nom, dn.x, dn.y, f <= 0); peint(ac.nom, ac.x, ac.y, f >= 1);
    const u = doux(f), x = lerp(p0[0], p1[0], u), y = lerp(p0[1], p1[1], u) - Math.sin(u * Math.PI) * 26;
    LX.proton(ctx, x, y, { r: 7, taille: 9 });
  }
  function loupe(c, cx, cy, r, fn) {
    c.direct(() => { const ctx = c.ctx; PT.loupeFond(ctx, cx, cy, r); ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, 7); ctx.clip(); fn(ctx); ctx.restore(); PT.loupeCadre(ctx, cx, cy, r); });
  }
  /** Les barres de quantités (verticales) : items [{ nom, v, coul, txt }] ; vmax : l’échelle ; h : hauteur pleine. */
  function barres(c, x, yb, h, w, gap, items, vmax, o = {}) {
    items.forEach((it, i) => {
      const xx = x + i * (w + gap), hh = clamp(it.v / vmax, 0, 1) * h;
      c.direct(() => {
        RD.barre(c, xx, yb - hh, w, hh, it.coul);
        const ctx = c.ctx; ctx.save(); ctx.strokeStyle = 'rgba(226,232,240,.35)'; ctx.lineWidth = 1; ctx.strokeRect(xx, yb - h, w, h); ctx.restore();
        if (it.lueur) { const ctx2 = c.ctx; ctx2.save(); ctx2.shadowColor = c.couleur(it.coul); ctx2.shadowBlur = 16; ctx2.strokeStyle = c.couleur(it.coul); ctx2.lineWidth = 2.6; ctx2.strokeRect(xx - 2, yb - h - 2, w + 4, h + 4); ctx2.restore(); }
      });
      c.texte(it.nom, xx + w / 2, yb + 20, { couleur: it.coul, taille: o.tn || 16, align: 'center', max: w + gap - 4 });
      if (it.txt) c.direct(() => c.texte(it.txt, xx + w / 2, yb - hh - 8, { couleur: it.coul, taille: 15, align: 'center', max: w + gap }));
    });
  }

  /* ───────────────────────── Les vues ───────────────────────── */
  const VUES = {};

  /* ═══ Dosages : la fiche de chaque sujet ═══ */
  const DOS = {
    '2022R': { sujet: 'National 2022 R', ph: courbeBase(1e-2, 15, 1e-2, 10.7, 25), Vmax: 25, VE: 15, pKa: 10.7, titrant: 'acide chlorhydrique', titrantC: 'C_a = 10⁻² mol/L', titrantCol: ACIDE,
      analyte: 'V_b = 15 mL de CH₃–NH₂', donnees: 'V_b = 15 mL de méthylamine · acide chlorhydrique C_a = 10⁻² mol/L · pK_A = 10,7', base: 'CH3NH2', B: 'CH₃–NH₂', BH: 'CH₃–NH₃⁺', V: 'V_a', VEn: 'V_aE', n0: 0.15, Cs: 'C_a', Ca: 1e-2, xs: [0, 5, 10, 15, 20, 25] },
    '2023R': { sujet: 'National 2023 R', ph: courbeBase(4e-2, 20, 4e-2, 9.9, 30), Vmax: 30, VE: 20, pKa: 9.9, titrant: 'acide chlorhydrique', titrantC: 'C_A = 4·10⁻² mol/L', titrantCol: ACIDE,
      analyte: 'V_B = 20 mL de (CH₃)₃N', donnees: 'V_B = 20 mL de S_B (triméthylamine) · S_A : acide chlorhydrique C_A = 4·10⁻² mol/L', base: 'TMA', B: '(CH₃)₃N', BH: '(CH₃)₃NH⁺', V: 'V_A', VEn: 'V_AE', n0: 0.8, Ca: 4e-2, xs: [0, 5, 10, 15, 20, 25, 30] },
    '2024R': { sujet: 'National 2024 R', ph: courbeBase(9e-2, 10, 4.5e-2, 10.8, 30), Vmax: 30, VE: 20, pKa: 10.8, titrant: 'acide chlorhydrique', titrantC: 'C_A = 4,5·10⁻² mol/L', titrantCol: ACIDE,
      analyte: 'V_B = 10,0 mL de R–NH₂', donnees: 'V_B = 10,0 mL de S_B (amine, C_B = 9,0·10⁻² mol/L) · S_A : C_A = 4,5·10⁻² mol/L', base: 'RNH2', B: 'R–NH₂', BH: 'R–NH₃⁺', V: 'V_A', VEn: 'V_AE', n0: 0.9, Ca: 4.5e-2, xs: [0, 5, 10, 15, 20, 25, 30] },
  };

  /** Les premières gouttes de l’acide chlorhydrique : H₃O⁺ cède son proton à la base ; l’équation à flèche simple. */
  function vueEquationBase(code, q) {
    const S = DOS[code];
    return {
      sujet: `${S.sujet} · question ${q}`, donnees: S.donnees,
      etapes: [
        { nom: 'montage', duree: 1.2, motif: `le montage : burette d’acide chlorhydrique, bécher de ${S.B}, pH-mètre` },
        { nom: 'gouttes', duree: 3, motif: 'les premières gouttes tombent, le pH-mètre descend', bulle: () => 'La burette s’ouvre : l’acide chlorhydrique tombe goutte à goutte.' },
        { nom: 'loupe', duree: 3.4, motif: `à la loupe : H₃O⁺ cède son proton H⁺ à ${S.B}, Cl⁻ reste spectateur`, bulle: () => `Le proton rose passe de H₃O⁺ à ${T.lisible(S.B)}.` },
        { nom: 'equation', duree: 2.2, motif: 'l’équation de la réaction du dosage' },
        { nom: 'piege', duree: 1.6, motif: 'le piège : ni Cl⁻ ni double flèche' },
        { nom: 'resultat', duree: 1.4, motif: 'la flèche simple : réaction totale et rapide' },
      ],
      dessiner(c, D, K) {
        const V = D.commence('gouttes') ? 2 * D.p('gouttes') : 0;
        if (D.commence('montage')) { D.ecrire(c, 'montage'); labo(c, D, S, V, { alpha: Math.min(1, D.p('montage') * 1.5), coule: D.S.running && D.commence('gouttes') && !D.vu('gouttes') }); }
        const cx = 290 + (K.L - 300) * .36, cy = 168, r = 92;
        if (D.commence('loupe')) {
          D.ecrire(c, 'loupe');
          const f = clamp((D.p('loupe') - .15) / .7, 0, 1);
          loupe(c, cx, cy, r, ctx => {
            LC.ion(ctx, cx, cy - 58, 10, 'Cl⁻');
            echange(ctx, { nom: 'H3O', x: cx - 50, y: cy + 10 }, { nom: S.base, x: cx + 36, y: cy + 10 }, f, 2.3);
          });
          c.direct(() => {
            c.texte(f < 1 ? 'H₃O⁺' : 'H₂O', cx - 50, cy + 62, { couleur: 'blanc', taille: 17, align: 'center' });
            c.texte(f < 1 ? S.B : S.BH, cx + 36, cy + 62, { couleur: f < 1 ? 'cyan' : 'vert', taille: 17, align: 'center' });
          });
          c.texte('Cl⁻ : spectateur', cx + r + 14, cy - 54, { couleur: 'faible', taille: 16, max: K.L - cx - r - 20 });
          c.texte('H⁺ : le proton', cx + r + 14, cy - 14, { couleur: 'rose', taille: 16, max: K.L - cx - r - 20 });
          c.repere('loupe', cx - r, cy - r, 2 * r, 2 * r, 'la loupe : le proton passe de H₃O⁺ à la base');
        }
        const ye = 318, xe = 284;
        if (D.commence('equation')) {
          D.ecrire(c, 'equation');
          c.texte(`${S.B}(aq) + H₃O⁺(aq) ⟶ ${S.BH}(aq) + H₂O(l)`, xe + 10, ye, { couleur: 'jaune', taille: 22, max: K.L - xe - 24 });
          c.repere('equation', xe, ye - 30, K.L - xe - 10, 42, 'l’équation du dosage');
        }
        if (D.commence('piege')) { D.ecrire(c, 'piege'); piege(c, xe + 10, ye + 42, 'Cl⁻ n’entre pas dans l’équation ; pas de ⇌ : le dosage est total', K.L - xe - 24); c.repere('piege', xe, ye + 22, K.L - xe - 10, 28, 'le piège'); }
        if (D.commence('resultat')) {
          D.ecrire(c, 'resultat');
          resultat(c, xe, ye - 32, K.L - xe - 10, 46);
          c.texte('flèche simple : réaction rapide et totale', xe + 10, ye + 78, { couleur: 'vert', taille: 18, max: K.L - xe - 24 });
        }
      },
      voir: D => D.commence('gouttes') ? `pH-mètre : ${fr(S.ph(D.commence('gouttes') ? 2 * D.p('gouttes') : 0), 2)}.` : '',
      texte: `${S.sujet} : dosage de ${T.lisible(S.B)} (${T.lisible(S.analyte)}) par l’acide chlorhydrique (${T.lisible(S.titrantC)}). Les premières gouttes ; à la loupe un ion H₃O⁺ (O rouge, H blancs) cède son proton H⁺ rose à ${T.lisible(S.B)} qui devient ${T.lisible(S.BH)}, Cl⁻ spectateur ; puis l’équation ${T.lisible(S.B)} + H₃O⁺ → ${T.lisible(S.BH)} + H₂O, flèche simple (réaction totale), encadrée en vert.`,
      explication: [
        { repere: 'burette', texte: 'Dans la burette, l’acide chlorhydrique : le réactif titrant apporte H₃O⁺.' },
        { repere: 'loupe', texte: 'Le proton passe de l’ion oxonium à la base ; l’ion chlorure ne fait rien.' },
        { repere: 'equation', texte: 'L’équation du dosage, avec une flèche simple.' },
      ],
    };
  }

  /** Le curseur s’arrête au volume équivalent : les deux barres de quantités sont égales. */
  function vueEquivalenceBase(code, q, o) {
    const S = DOS[code], n0 = S.n0, nA = V => S.Ca * V;   // mmol
    const G = () => null;
    return {
      sujet: `${S.sujet} · question ${q}`, donnees: S.donnees,
      etapes: [
        { nom: 'montage', duree: 1, motif: 'le montage du dosage' },
        { nom: 'courbe', duree: 6, motif: `l’acide coule : le pH descend, la courbe pH = f(${S.V}) se trace`, bulle: () => 'Chaque goutte : le pH-mètre lit, le point se pose sur la courbe.' },
        { nom: 'point_e', duree: 1.4, motif: `le point d’équivalence E (${fr(S.VE, 0)} mL)` },
        ...(o.q ? [{ nom: 'point_q', duree: 1.2, motif: 'le point Q (10 mL ; 9,9) : la demi-équivalence, pas l’équivalence' }] : []),
        { nom: 'curseur', duree: 3.6, motif: `le curseur ${S.V} monte jusqu’à ${S.VEn} : n(H₃O⁺) versé rattrape n(${S.B}) initial`, bulle: () => 'La barre de H₃O⁺ versé monte jusqu’à celle de la base.' },
        { nom: 'egalite', duree: 1.4, motif: `à l’équivalence : n(H₃O⁺) versé = n(${S.B}) initial` },
        { nom: 'relation', duree: 1.6, motif: o.relation },
        { nom: 'piege', duree: 1.6, motif: o.piegeMotif },
        { nom: 'resultat', duree: 1.6, motif: o.resultat },
      ],
      dessiner(c, D, K) {
        const Gr = Graphe({ x0: 316, x1: K.L - 222, y0: 92, y1: 262, vmax: S.Vmax, pmin: 0, pmax: 14 });
        let V = 0;
        if (D.commence('courbe')) V = S.Vmax * D.p('courbe');
        if (D.vu('courbe')) V = S.Vmax;
        if (D.commence('curseur')) V = S.VE * doux(D.p('curseur'));
        if (D.commence('montage')) { D.ecrire(c, 'montage'); labo(c, D, S, V, { alpha: Math.min(1, D.p('montage') * 1.5), coule: D.S.running && ((D.commence('courbe') && !D.vu('courbe')) || (D.commence('curseur') && !D.vu('curseur'))) }); }
        if (D.commence('courbe')) {
          D.ecrire(c, 'courbe');
          axes(c, Gr, { xs: S.xs, ys: [0, 2, 4, 6, 8, 10, 12, 14], xlab: `${S.V} (mL)`, ylab: 'pH', nom: `la courbe pH = f(${S.V})` });
          trace(c, Gr, S.ph, 0, D.vu('courbe') ? S.Vmax : V);
        }
        if (D.commence('point_e')) {
          D.ecrire(c, 'point_e');
          const pe = S.ph(S.VE);
          projette(c, Gr, S.VE, pe, 'vert');
          c.point(Gr.X(S.VE), Gr.Y(pe), 6, 'vert');
          c.texte('E', Gr.X(S.VE) + 9, Gr.Y(pe) - 6, { couleur: 'vert', taille: 20 });
          c.texte(`${S.VEn} = ${fr(S.VE, 0)} mL`, Gr.X(S.VE) + 6, Gr.y1 - 8, { couleur: 'vert', taille: 16 });
          c.repere('point_e', Gr.X(S.VE) - 20, Gr.Y(pe) - 20, 40, Gr.y1 - Gr.Y(pe) + 24, 'le point d’équivalence E');
        }
        if (D.commence('point_q')) {
          D.ecrire(c, 'point_q');
          projette(c, Gr, 10, 9.9, 'rose');
          c.point(Gr.X(10), Gr.Y(9.9), 5.5, 'rose');
          c.texte('Q (10 mL ; 9,9)', Gr.X(10) + 8, Gr.Y(9.9) - 9, { couleur: 'rose', taille: 16 });
          c.repere('point_q', Gr.X(10) - 16, Gr.Y(9.9) - 26, 150, 36, 'le point Q');
        }
        // Les deux barres : n(base) initial (fixe), n(H₃O⁺) versé (suit le curseur).
        const bx = K.L - 168, by = 262, bh = 150;
        if (D.commence('curseur')) {
          D.ecrire(c, 'curseur');
          const Vc = S.VE * doux(D.p('curseur'));
          c.direct(() => { c.ligne(Gr.X(Vc), Gr.Y(S.ph(Vc)), Gr.X(Vc), Gr.y1, { couleur: 'jaune', largeur: 1.4, pointille: [4, 5], tremble: 0 }); c.point(Gr.X(Vc), Gr.Y(S.ph(Vc)), 6.5, 'jaune'); });
          c.direct(() => c.texte(`${S.V} = ${fr(Vc, 1)} mL`, Gr.X(Vc), Gr.y0 - 2, { couleur: 'jaune', taille: 16, align: 'center' }));
          const eg = D.commence('egalite');
          barres(c, bx, by, bh, 46, 26, [
            { nom: S.B, v: n0, coul: 'cyan', txt: eg ? fr(n0, 2) : '', lueur: eg },
            { nom: 'H₃O⁺', v: nA(Vc), coul: 'rose', txt: eg ? fr(nA(Vc), 2) : '', lueur: eg },
          ], n0 * 1.3, { tn: 15 });
          c.texte('n (mmol)', bx + 59, by - bh - 8, { couleur: 'faible', taille: 15, align: 'center' });
          c.texte('initial', bx + 23, by + 38, { couleur: 'faible', taille: 15, align: 'center' });
          c.texte('versé', bx + 95, by + 38, { couleur: 'faible', taille: 15, align: 'center' });
          c.repere('barres', bx - 8, by - bh - 30, 140, bh + 76, 'les quantités : base initiale, H₃O⁺ versé');
        }
        if (D.commence('egalite')) {
          D.ecrire(c, 'egalite');
          c.texte('=', bx + 59, by - bh / 2.6 + 8, { couleur: 'vert', taille: 26, align: 'center' });
        }
        const xr = 290, yr = 322;
        if (D.commence('relation')) { D.ecrire(c, 'relation'); c.texte(o.relationTexte, xr + 10, yr, { couleur: 'blanc', taille: 21, max: K.L - xr - 30 }); c.repere('relation', xr, yr - 28, 380, 38, 'la relation à l’équivalence'); }
        if (D.commence('piege')) {
          D.ecrire(c, 'piege');
          if (o.q) piege(c, xr + 10, yr + 34, 'Q (10 mL) est la demi-équivalence : l’équivalence est en E (20 mL)', K.L - xr - 30);
          else piege(c, xr + 10, yr + 34, o.piegeTexte, K.L - xr - 30);
          // Le volume versé par la burette, entre 0 et V_E (accolade rose sur les graduations).
          const k = (LAB.Bu.yR - LAB.Bu.yH) / 50, y0 = LAB.Bu.yH, y1 = LAB.Bu.yH + S.VE * k;
          c.ligne(LAB.Bu.x - 14, y0, LAB.Bu.x - 14, y1, { couleur: 'rose', largeur: 2.4 });
          c.ligne(LAB.Bu.x - 14, y0, LAB.Bu.x - 8, y0, { couleur: 'rose', largeur: 2.4 }); c.ligne(LAB.Bu.x - 14, y1, LAB.Bu.x - 8, y1, { couleur: 'rose', largeur: 2.4 });
          c.texte(S.VEn, LAB.Bu.x - 18, (y0 + y1) / 2 + 6, { couleur: 'rose', taille: 17, align: 'right' });
          c.repere('piege', xr, yr + 12, K.L - xr - 10, 30, 'le piège');
        }
        if (D.commence('resultat')) {
          D.ecrire(c, 'resultat');
          const w = ligne(c, xr + 12, yr + 76, o.resultatMorceaux, { couleur: 'vert', taille: 19 });
          resultat(c, xr, yr + 48, Math.min(K.L - xr - 10, w + 24), 50);
          c.repere('resultat', xr, yr + 48, w + 24, 50, 'le résultat');
        }
      },
      voir: D => { let V = D.commence('courbe') ? S.Vmax * D.p('courbe') : 0; if (D.commence('curseur')) V = S.VE * doux(D.p('curseur')); return `${T.lisible(S.V)} = ${fr(V, 1)} mL, pH = ${fr(S.ph(V), 2)}.`; },
      texte: `${S.sujet} : dosage pH-métrique de ${T.lisible(S.analyte)} par l’acide chlorhydrique (${T.lisible(S.titrantC)}). La courbe pH = f(${T.lisible(S.V)}) se trace (calculée, pK_A = ${fr(S.pKa, 1)}), E (${fr(S.VE, 0)} mL) ; un curseur remonte de 0 à ${T.lisible(S.VEn)} : la barre n(H₃O⁺) versé rattrape la barre n(${T.lisible(S.B)}) initial = ${fr(n0, 2)} mmol ; la relation ${T.lisible(o.relationTexte)}, le piège, puis le résultat encadré en vert.`,
      explication: [
        { repere: 'graphe', texte: 'La courbe du dosage : le pH descend, avec un saut à l’équivalence.' },
        { repere: 'barres', texte: 'Les quantités : la base dans le bécher, l’acide versé par la burette.' },
        { repere: 'relation', texte: 'À l’équivalence, les deux quantités sont égales.' },
      ],
    };
  }

  /** Lire un pH sur la courbe, le placer sur l’axe des pH coupé au pKa, puis le rapport des formes. */
  function vueRapportBase() {
    const S = DOS['2022R'], V1 = 20.4, p1 = S.ph(V1);
    return {
      sujet: `${S.sujet} · question 2.5`, donnees: S.donnees,
      etapes: [
        { nom: 'montage', duree: 1, motif: 'le montage du dosage' },
        { nom: 'courbe', duree: 6, motif: 'la courbe pH = f(V_a) se trace de 0 à 25 mL' },
        { nom: 'curseur', duree: 2.4, motif: 'le curseur V_a dépasse l’équivalence et s’arrête à V_a1 = 20,4 mL' },
        { nom: 'lecture', duree: 1.4, motif: 'on lit le pH : 2,8' },
        { nom: 'axe', duree: 1.8, motif: 'l’axe des pH coupé au pK_A = 10,7 : CH₃–NH₃⁺ à gauche, CH₃–NH₂ à droite' },
        { nom: 'place', duree: 1.2, motif: 'pH = 2,8 est loin à gauche du pK_A' },
        { nom: 'relation', duree: 1.8, motif: 'le quotient : 10^(pH − pK_A)' },
        { nom: 'resultat', duree: 1.8, motif: 'quotient ≈ 1,3·10⁻⁸ ≪ 1 : CH₃–NH₃⁺ prédomine' },
      ],
      dessiner(c, D, K) {
        const Gr = Graphe({ x0: 316, x1: K.L - 36, y0: 92, y1: 222, vmax: 25, pmin: 0, pmax: 14 });
        let V = D.commence('courbe') ? 25 * D.p('courbe') : 0;
        if (D.commence('curseur')) V = lerp(0, V1, doux(D.p('curseur')));
        if (D.commence('montage')) { D.ecrire(c, 'montage'); labo(c, D, S, V, { alpha: Math.min(1, D.p('montage') * 1.5), coule: D.S.running && ((D.commence('courbe') && !D.vu('courbe')) || (D.commence('curseur') && !D.vu('curseur'))) }); }
        if (D.commence('courbe')) { D.ecrire(c, 'courbe'); axes(c, Gr, { xs: S.xs, ys: [0, 4, 8, 12], grilleY: [0, 2, 4, 6, 8, 10, 12, 14], xlab: 'V_a (mL)', ylab: 'pH' }); trace(c, Gr, S.ph, 0, D.vu('courbe') ? 25 : V); }
        if (D.commence('curseur')) {
          D.ecrire(c, 'curseur');
          const Vc = lerp(0, V1, doux(D.p('curseur')));
          c.direct(() => { c.ligne(Gr.X(Vc), Gr.Y(S.ph(Vc)), Gr.X(Vc), Gr.y1, { couleur: 'jaune', largeur: 1.4, pointille: [4, 5], tremble: 0 }); c.point(Gr.X(Vc), Gr.Y(S.ph(Vc)), 6.5, 'jaune'); });
          c.direct(() => c.texte(`V_a = ${fr(Vc, 1)} mL`, Gr.X(Vc), Gr.y0 - 4, { couleur: 'jaune', taille: 16, align: 'center' }));
          c.texte('V_aE = 15 mL', Gr.X(15) - 6, Gr.y1 - 10, { couleur: 'faible', taille: 15, align: 'right' });
        }
        if (D.commence('lecture')) {
          D.ecrire(c, 'lecture');
          projette(c, Gr, V1, p1, 'jaune', { vers: 'y' });
          c.texte('pH ≈ 2,8', Gr.x0 + 8, Gr.Y(p1) - 8, { couleur: 'jaune', taille: 17 });
          c.repere('lecture', Gr.x0, Gr.Y(p1) - 26, Gr.X(V1) - Gr.x0 + 20, 36, 'la lecture du pH à 20,4 mL');
        }
        // L’axe des pH coupé au pKa.
        const ax0 = 300, ax1 = K.L - 30, ay = 286, AX = p => ax0 + p / 14 * (ax1 - ax0);
        if (D.commence('axe')) {
          D.ecrire(c, 'axe');
          c.fleche(ax0, ay, ax1 + 10, ay, { couleur: 'blanc', largeur: 1.8 });
          c.texte('pH', ax1 + 8, ay + 24, { taille: 16, align: 'right' });
          c.ligne(AX(10.7), ay - 14, AX(10.7), ay + 10, { couleur: 'orange', largeur: 2.6 });
          c.texte('pK_A = 10,7', AX(10.7), ay - 20, { couleur: 'orange', taille: 16, align: 'center' });
          c.texte('CH₃–NH₃⁺ prédomine', (ax0 + AX(10.7)) / 2, ay + 26, { couleur: 'rose', taille: 17, align: 'center' });
          c.texte('CH₃–NH₂', (AX(10.7) + ax1) / 2, ay + 26, { couleur: 'cyan', taille: 16, align: 'center' });
          for (const p of [0, 7, 14]) c.texte(String(p), AX(p), ay - 8, { couleur: 'faible', taille: 15, align: 'center', duree: .05 });
          c.repere('axe_pka', ax0, ay - 40, ax1 - ax0, 74, 'l’axe des pH coupé au pK_A');
        }
        if (D.commence('place')) { D.ecrire(c, 'place'); halo(c, AX(2.8), ay, 11); c.point(AX(2.8), ay, 6, 'jaune'); c.texte('2,8', AX(2.8), ay - 20, { couleur: 'jaune', taille: 16, align: 'center' }); }
        const xr = 300, yr = 346;
        if (D.commence('relation')) {
          D.ecrire(c, 'relation');
          ligne(c, xr, yr, [['[CH₃–NH₂]', '[CH₃–NH₃⁺]'], '= 10^{pH − pKA}'], { taille: 19 });
          c.repere('relation', xr - 6, yr - 32, 300, 54, 'la relation');
        }
        if (D.commence('resultat')) {
          D.ecrire(c, 'resultat');
          const s = '= 10^{2,8 − 10,7} ≈ 1,3·10⁻⁸ ≪ 1 → CH₃–NH₃⁺ prédomine', w = c.largeurTexte(s, 19) + 24;
          c.texte(s, xr + 10, yr + 50, { couleur: 'vert', taille: 19, max: K.L - xr - 24 });
          resultat(c, xr, yr + 26, Math.min(K.L - xr - 6, w), 36);
          piege(c, xr + 290, yr, 'la base au numérateur', K.L - xr - 296);
          c.repere('resultat', xr, yr + 26, w, 36, 'le résultat');
        }
      },
      voir: D => D.commence('lecture') ? 'À V_a1 = 20,4 mL, après l’équivalence (15 mL), le pH lu est 2,8.' : '',
      texte: 'National 2022 R, question 2.5 : la méthylamine dosée par l’acide chlorhydrique. La courbe calculée (pK_A = 10,7, E à 15 mL ; pH 6,6) ; le curseur dépasse l’équivalence jusqu’à V_a1 = 20,4 mL, le pH-mètre et la courbe donnent pH ≈ 2,8 ; l’axe des pH coupé au pK_A = 10,7 (CH₃–NH₃⁺ à gauche, CH₃–NH₂ à droite), le point 2,8 loin à gauche ; [CH₃–NH₂]/[CH₃–NH₃⁺] = 10^(pH − pK_A) = 10^(2,8 − 10,7) ≈ 1,3·10⁻⁸ ≪ 1 : CH₃–NH₃⁺ prédomine.',
      explication: [
        { repere: 'lecture', texte: 'Après l’équivalence, le pH est très bas : 2,8.' },
        { repere: 'axe_pka', texte: 'À gauche du pK_A, c’est la forme acide qui domine.' },
        { repere: 'resultat', texte: 'Le quotient est très petit devant 1.' },
      ],
    };
  }

  /** 2023 R, 2.7 : au point Q (10 mL), le tableau d’avancement donne le rapport des deux formes. */
  function vueRapportTMA() {
    const S = DOS['2023R'];
    return {
      sujet: `${S.sujet} · question 2.7`, donnees: S.donnees,
      etapes: [
        { nom: 'montage', duree: 1, motif: 'le montage du dosage' },
        { nom: 'courbe', duree: 5, motif: 'la courbe pH = f(V_A) se trace ; E (20 mL ; 5,8)' },
        { nom: 'curseur', duree: 2.4, motif: 'le curseur s’arrête à V_A = 10 mL : le point Q' },
        { nom: 'tableau', duree: 1.6, motif: 'le tableau d’avancement du dosage' },
        { nom: 'initial', duree: 1.6, motif: 'l’état initial : n((CH₃)₃N) = C_B·V_B = 0,8 mmol ; H₃O⁺ versé : C_A·V_A = 0,4 mmol' },
        { nom: 'avance', duree: 2, motif: 'H₃O⁺ est limitant : x = C_A·V_A = 0,4 mmol' },
        { nom: 'barres', duree: 1.6, motif: '(CH₃)₃N restant et (CH₃)₃NH⁺ formé : deux barres égales' },
        { nom: 'resultat', duree: 1.6, motif: 'même volume : le rapport des concentrations vaut 1' },
      ],
      dessiner(c, D, K) {
        const Gr = Graphe({ x0: 316, x1: K.L - 196, y0: 92, y1: 222, vmax: 30, pmin: 0, pmax: 14 });
        let V = D.commence('courbe') ? 30 * D.p('courbe') : 0;
        if (D.commence('curseur')) V = lerp(0, 10, doux(D.p('curseur')));
        if (D.commence('montage')) { D.ecrire(c, 'montage'); labo(c, D, S, V, { alpha: Math.min(1, D.p('montage') * 1.5), coule: D.S.running && ((D.commence('courbe') && !D.vu('courbe')) || (D.commence('curseur') && !D.vu('curseur'))) }); }
        if (D.commence('courbe')) {
          D.ecrire(c, 'courbe'); axes(c, Gr, { xs: [0, 10, 20, 30], ys: [0, 4, 8, 12], grilleX: [0, 5, 10, 15, 20, 25, 30], grilleY: [0, 2, 4, 6, 8, 10, 12, 14], xlab: 'V_A (mL)', ylab: 'pH' });
          trace(c, Gr, S.ph, 0, D.vu('courbe') ? 30 : V);
          if (D.vu('courbe')) { c.point(Gr.X(20), Gr.Y(S.ph(20)), 5, 'vert'); c.texte('E', Gr.X(20) + 8, Gr.Y(S.ph(20)) + 4, { couleur: 'vert', taille: 18 }); }
        }
        if (D.commence('curseur')) {
          D.ecrire(c, 'curseur');
          const Vc = lerp(0, 10, doux(D.p('curseur')));
          c.direct(() => { c.ligne(Gr.X(Vc), Gr.Y(S.ph(Vc)), Gr.X(Vc), Gr.y1, { couleur: 'jaune', largeur: 1.4, pointille: [4, 5], tremble: 0 }); c.point(Gr.X(Vc), Gr.Y(S.ph(Vc)), 6.5, 'jaune'); });
          if (D.vu('curseur')) c.texte('Q (10 mL ; 9,9)', Gr.X(10) + 10, Gr.Y(9.9) - 8, { couleur: 'jaune', taille: 16 });
          c.repere('point_q', Gr.X(10) - 14, Gr.Y(9.9) - 26, 140, 36, 'le point Q');
        }
        // Le tableau d’avancement à la craie (recréé, puis rempli).
        const tx = 292, ty = 264, cw = [116, Math.max(96, (K.L - tx - 126) / 3)], cols = [tx, tx + cw[0], tx + cw[0] + cw[1], tx + cw[0] + 2 * cw[1], tx + cw[0] + 3 * cw[1]], rh = 32;
        if (D.commence('tableau')) {
          D.ecrire(c, 'tableau');
          for (let i = 0; i <= 3; i++) c.ligne(tx, ty + i * rh, cols[4], ty + i * rh, { couleur: 'faible', largeur: 1.4, duree: .1 });
          for (const x of cols) c.ligne(x, ty, x, ty + 3 * rh, { couleur: 'faible', largeur: 1.4, duree: .06 });
          const tete = ['(mmol)', '(CH₃)₃N', 'H₃O⁺', '(CH₃)₃NH⁺'];
          tete.forEach((s, i) => c.texte(s, (cols[i] + cols[i + 1]) / 2, ty + 23, { couleur: i ? 'jaune' : 'faible', taille: 16, align: 'center', max: (cols[i + 1] - cols[i]) - 6 }));
          c.texte('initial', tx + 8, ty + rh + 23, { couleur: 'faible', taille: 16 });
          c.texte('V_A = 10 mL', tx + 8, ty + 2 * rh + 23, { couleur: 'faible', taille: 16, max: cw[0] - 10 });
          c.repere('tableau', tx, ty, cols[4] - tx, 3 * rh, 'le tableau d’avancement');
        }
        const cel = (i, r, s, coul = 'blanc') => c.texte(s, (cols[i] + cols[i + 1]) / 2, ty + r * rh + 23, { couleur: coul, taille: 16, align: 'center', max: cols[i + 1] - cols[i] - 6 });
        if (D.commence('initial')) { D.ecrire(c, 'initial'); cel(1, 1, 'C_B·V_B = 0,8'); cel(2, 1, 'C_A·V_A = 0,4'); cel(3, 1, '0'); }
        if (D.commence('avance')) { D.ecrire(c, 'avance'); cel(1, 2, '0,8 − x = 0,4', 'cyan'); cel(2, 2, '0 (limitant)', 'rose'); cel(3, 2, 'x = 0,4', 'vert'); }
        const bx = K.L - 168, by = 222, bh = 112;
        if (D.commence('barres')) {
          D.ecrire(c, 'barres');
          const k = doux(D.p('barres'));
          barres(c, bx, by, bh, 46, 26, [{ nom: '(CH₃)₃N', v: .4 * k, coul: 'cyan', txt: '0,4' }, { nom: '(CH₃)₃NH⁺', v: .4 * k, coul: 'vert', txt: '0,4' }], .8, { tn: 15 });
          c.texte('n (mmol)', bx + 59, by - bh - 8, { couleur: 'faible', taille: 15, align: 'center' });
          c.repere('barres', bx - 8, by - bh - 20, 140, bh + 50, 'restant et formé');
        }
        if (D.commence('resultat')) {
          D.ecrire(c, 'resultat');
          const yy = ty + 3 * rh + 30, w = ligne(c, tx + 12, yy, [['[(CH₃)₃NH⁺]', '[(CH₃)₃N]'], '= ', ['0,4', '0,4'], '= 1'], { couleur: 'vert', taille: 19 });
          resultat(c, tx, yy - 28, w + 22, 50);
          piege(c, tx + w + 34, yy + 4, '(CH₃)₃NH⁺ en haut', K.L - tx - w - 40);
          c.repere('resultat', tx, yy - 30, w + 22, 50, 'le rapport');
        }
      },
      voir: D => D.commence('curseur') ? 'Curseur sur Q : V_A = 10 mL, pH = 9,9.' : '',
      texte: 'National 2023 R, question 2.7 : triméthylamine (V_B = 20 mL) dosée par l’acide chlorhydrique C_A = 4·10⁻² mol/L. La courbe calculée (pK_A = 9,9) avec E (20 mL ; 5,8) ; le curseur s’arrête en Q (10 mL ; 9,9). Le tableau d’avancement se remplit : initial 0,8 mmol de (CH₃)₃N, 0,4 mmol de H₃O⁺ versé ; H₃O⁺ limitant, x = C_A·V_A = 0,4 mmol ; restent 0,4 mmol de (CH₃)₃N, formé 0,4 mmol de (CH₃)₃NH⁺ (deux barres égales) ; même volume : rapport [(CH₃)₃NH⁺]/[(CH₃)₃N] = 1.',
      explication: [
        { repere: 'point_q', texte: 'Le point Q est à la moitié du volume équivalent.' },
        { repere: 'tableau', texte: 'Le tableau : l’acide versé est entièrement consommé.' },
        { repere: 'barres', texte: 'Il reste autant de base qu’il s’est formé d’acide conjugué.' },
      ],
    };
  }

  /** 2022 N, 2.5 : l’acide propanoïque dosé par la soude ; à V_b = 5 mL, le pourcentage de la forme acide. */
  function vuePropanoique5() {
    const ph = courbeAcide(5e-2, 20, 5e-2, 4.9, 30), V1 = 5;
    const S = { titrant: 'soude', titrantC: 'C_b = 5·10⁻² mol/L', analyte: 'V_a = 20 mL de C₂H₅COOH', ph };
    return {
      sujet: 'National 2022 N · question 2.5', donnees: 'V_a = 20 mL de S_a (acide propanoïque) · soude S_b : C_b = 5·10⁻² mol/L · pK_A = 4,9',
      etapes: [
        { nom: 'montage', duree: 1, motif: 'le montage du dosage' },
        { nom: 'courbe', duree: 5.5, motif: 'la soude coule : la courbe pH = f(V_b) se trace' },
        { nom: 'curseur', duree: 2, motif: 'le curseur arrête la burette à V_b = 5 mL' },
        { nom: 'lecture', duree: 1.4, motif: 'on lit pH = 4,4' },
        { nom: 'axe', duree: 1.8, motif: 'l’axe des pH coupé au pK_A = 4,9' },
        { nom: 'pourcentages', duree: 2.2, motif: 'les deux barres de pourcentage se remplissent' },
        { nom: 'resultat', duree: 1.8, motif: '%(C₂H₅COOH) ≈ 76 %' },
      ],
      dessiner(c, D, K) {
        const Gr = Graphe({ x0: 316, x1: K.L - 196, y0: 92, y1: 240, vmax: 30, pmin: 0, pmax: 14 });
        let V = D.commence('courbe') ? 30 * D.p('courbe') : 0;
        if (D.commence('curseur')) V = lerp(30, V1, doux(D.p('curseur')));
        if (D.commence('montage')) { D.ecrire(c, 'montage'); labo(c, D, S, V, { alpha: Math.min(1, D.p('montage') * 1.5), coule: D.S.running && D.commence('courbe') && !D.vu('courbe'), decimales: 1 }); }
        if (D.commence('courbe')) { D.ecrire(c, 'courbe'); axes(c, Gr, { xs: [0, 10, 20, 30], ys: [0, 4, 8, 12], grilleX: [0, 5, 10, 15, 20, 25, 30], grilleY: [0, 2, 4, 6, 8, 10, 12, 14], xlab: 'V_b (mL)', ylab: 'pH' }); trace(c, Gr, ph, 0, D.vu('courbe') ? 30 : V); }
        if (D.commence('curseur')) {
          D.ecrire(c, 'curseur');
          c.direct(() => { c.ligne(Gr.X(V), Gr.Y(ph(V)), Gr.X(V), Gr.y1, { couleur: 'jaune', largeur: 1.4, pointille: [4, 5], tremble: 0 }); c.point(Gr.X(V), Gr.Y(ph(V)), 6.5, 'jaune'); });
          c.direct(() => c.texte(`V_b = ${fr(V, 1)} mL`, Gr.X(V) + 8, Gr.y1 - 10, { couleur: 'jaune', taille: 16 }));
        }
        if (D.commence('lecture')) { D.ecrire(c, 'lecture'); projette(c, Gr, V1, 4.4, 'jaune', { vers: 'y' }); c.texte('pH = 4,4', Gr.x0 + 8, Gr.Y(4.4) - 8, { couleur: 'jaune', taille: 17 }); c.repere('lecture', Gr.x0, Gr.Y(4.4) - 26, Gr.X(V1) - Gr.x0 + 20, 36, 'la lecture du pH'); }
        const ax0 = 300, ax1 = K.L - 30, ay = 316, pm = 2, pM = 8, AX = p => ax0 + (p - pm) / (pM - pm) * (ax1 - ax0);
        if (D.commence('axe')) {
          D.ecrire(c, 'axe');
          c.fleche(ax0, ay, ax1 + 10, ay, { couleur: 'blanc', largeur: 1.8 });
          c.texte('pH', ax1 + 8, ay + 24, { taille: 16, align: 'right' });
          for (const p of [3, 4, 5, 6, 7]) c.texte(String(p), AX(p), ay + 19, { couleur: 'faible', taille: 15, align: 'center', duree: .05 });
          c.ligne(AX(4.9), ay - 14, AX(4.9), ay + 10, { couleur: 'orange', largeur: 2.6 });
          c.texte('pK_A = 4,9', AX(4.9) + 6, ay - 16, { couleur: 'orange', taille: 16 });
          c.texte('C₂H₅COOH prédomine', (ax0 + AX(4.9)) / 2, ay + 37, { couleur: 'rose', taille: 17, align: 'center' });
          c.texte('C₂H₅COO⁻', (AX(4.9) + ax1) / 2, ay + 37, { couleur: 'cyan', taille: 17, align: 'center' });
          halo(c, AX(4.4), ay, 10); c.point(AX(4.4), ay, 5.5, 'jaune');
          c.repere('axe_pka', ax0, ay - 40, ax1 - ax0, 74, 'l’axe des pH coupé au pK_A');
        }
        const bx = K.L - 168, by = 240, bh = 140, pa = 1 / (1 + 10 ** (4.4 - 4.9));
        if (D.commence('pourcentages')) {
          D.ecrire(c, 'pourcentages');
          const k = doux(D.p('pourcentages')), fin = D.commence('resultat');
          barres(c, bx, by, bh, 46, 26, [{ nom: 'C₂H₅COOH', v: pa * k, coul: 'rose', txt: fin ? '76 %' : '' }, { nom: 'C₂H₅COO⁻', v: (1 - pa) * k, coul: 'cyan', txt: fin ? '24 %' : '' }], 1, { tn: 15 });
          c.repere('pourcentages', bx - 8, by - bh - 20, 140, bh + 50, 'les pourcentages des deux formes');
        }
        if (D.commence('resultat')) {
          D.ecrire(c, 'resultat');
          const yy = 397, w = ligne(c, 312, yy, ['%(C₂H₅COOH) =', ['1', '1 + 10^{4,4 − 4,9}'], '≈ 76 %'], { couleur: 'vert', taille: 19 });
          resultat(c, 300, yy - 34, Math.min(K.L - 306, w + 24), 58);
          c.repere('resultat', 300, yy - 34, w + 24, 58, 'le pourcentage de la forme acide');
        }
      },
      voir: D => D.commence('lecture') ? 'Curseur à V_b = 5 mL : pH = 4,4 sur la courbe.' : '',
      texte: 'National 2022 N, question 2.5 : 20 mL d’acide propanoïque dosés par la soude C_b = 5·10⁻² mol/L ; la courbe calculée (pK_A = 4,9, équivalence 20 mL). Le curseur arrête la burette à V_b = 5 mL, le pH-mètre et la courbe donnent pH = 4,4 ; l’axe des pH coupé au pK_A = 4,9 : on est du côté de C₂H₅COOH ; deux barres de pourcentage se remplissent (76 % et 24 %) ; %(C₂H₅COOH) = 1/(1 + 10^(4,4 − 4,9)) ≈ 76 %.',
      explication: [
        { repere: 'lecture', texte: 'À 5 mL de soude, le pH vaut 4,4.' },
        { repere: 'axe_pka', texte: 'Le pH est sous le pK_A : la forme acide domine.' },
        { repere: 'pourcentages', texte: 'Les deux pourcentages font 100 % ensemble.' },
      ],
    };
  }

  /* ═══ Vitamine C (2024 N) ═══ */
  const VC = { ph: courbeAcide(2.5e-2, 15, 1.5e-2, 4.09, 35), titrant: 'soude S_B', titrantC: 'C_B = 1,50·10⁻² mol/L', analyte: 'V_A = 15,0 mL de S_A (AH)' };
  function grapheVC(K, marge) {
    const x1 = K.L - marge;
    return { C1: Graphe({ x0: 316, x1, y0: 92, y1: 216, vmax: 35, pmin: 2, pmax: 12 }), C2: Graphe({ x0: 316, x1, y0: 248, y1: 312, vmax: 35, pmin: 0, pmax: 1.7 }) };
  }
  function dessinerVC(c, D, K, V, montrer, marge = 30) {
    const g = grapheVC(K, marge), d = v => Math.min(1.7, VC.ph.derivee(v));
    if (!D.commence('courbe')) return g;
    D.ecrire(c, 'courbe');
    axes(c, g.C1, { xs: [0, 5, 10, 15, 20, 25, 30, 35], ys: [2, 4, 6, 8, 10, 12], xlab: '', ylab: '(C₁) pH', nom: 'la courbe (C₁) pH = f(V_B)', id: 'c1' });
    axes(c, g.C2, { xs: [0, 5, 10, 15, 20, 25, 30, 35], ys: [0, 1], fy: p => fr(p, 0), xlab: 'V_B (mL)', xlabDy: 36, ylab: '(C₂) dpH/dV_B', nom: 'la courbe (C₂) dpH/dV_B', id: 'c2' });
    trace(c, g.C1, VC.ph, 0, montrer);
    trace(c, g.C2, d, 0, montrer, 'orange', 2.4, .04);
    return g;
  }
  function vueVCvbe() {
    return {
      sujet: 'National 2024 N · partie 2, question 2', donnees: 'V_A = 15,0 mL de S_A (acide ascorbique AH) · soude S_B : C_B = 1,50·10⁻² mol/L',
      etapes: [
        { nom: 'montage', duree: 1, motif: 'burette de soude, bécher de S_A sur l’agitateur, pH-mètre' },
        { nom: 'courbe', duree: 6.5, motif: 'chaque goutte : un point de (C₁) pH = f(V_B) et de (C₂) dpH/dV_B', bulle: () => 'La soude coule : (C₁) monte, (C₂) dessine un pic.' },
        { nom: 'pic', duree: 1.4, motif: 'le sommet du pic de (C₂)' },
        { nom: 'verticale', duree: 1.6, motif: 'la verticale du pic descend jusqu’à l’axe V_B et traverse le saut de (C₁)' },
        { nom: 'piege', duree: 1.4, motif: 'le piège : lire une abscisse, pas un pH' },
        { nom: 'resultat', duree: 1.4, motif: 'V_BE = 25 mL' },
      ],
      dessiner(c, D, K) {
        let V = D.commence('courbe') ? 35 * D.p('courbe') : 0;
        if (D.commence('montage')) { D.ecrire(c, 'montage'); labo(c, D, VC, V, { alpha: Math.min(1, D.p('montage') * 1.5), coule: D.S.running && D.commence('courbe') && !D.vu('courbe') }); }
        const g = dessinerVC(c, D, K, V, D.vu('courbe') ? 35 : V);
        const VE = 25, X = g.C2.X(VE), yp = g.C2.Y(Math.min(1.7, VC.ph.derivee(VE)));
        if (D.commence('pic')) { D.ecrire(c, 'pic'); halo(c, X, yp, 13, [251, 146, 60]); c.texte('pic', X + 16, yp + 6, { couleur: 'orange', taille: 17 }); c.repere('pic', X - 18, yp - 18, 60, 36, 'le pic de (C₂)'); }
        if (D.commence('verticale')) {
          D.ecrire(c, 'verticale');
          c.ligne(X, g.C1.y0 + 6, X, g.C2.y1, { couleur: 'jaune', largeur: 2, pointille: [6, 5] });
          c.point(X, g.C1.Y(VC.ph(VE)), 5.5, 'jaune');
          c.texte('E', X + 8, g.C1.Y(VC.ph(VE)) + 4, { couleur: 'jaune', taille: 18 });
          c.repere('verticale', X - 14, g.C1.y0, 28, g.C2.y1 - g.C1.y0 + 10, 'la verticale du pic');
        }
        if (D.commence('piege')) { D.ecrire(c, 'piege'); piege(c, 300, 408, 'V_BE se lit sur l’axe V_B, sous le pic de (C₂) : pas sur l’axe des pH', K.L - 310); }
        if (D.commence('resultat')) {
          D.ecrire(c, 'resultat');
          c.texte('V_BE = 25 mL', X, 382, { couleur: 'vert', taille: 19, align: 'center' });
          c.ligne(X, g.C2.y1 + 26, X, 360, { couleur: 'vert', largeur: 1.8 });
          resultat(c, X - 66, 360, 132, 32);
          c.repere('resultat', X - 66, 360, 132, 32, 'V_BE');
        }
      },
      voir: D => D.commence('courbe') ? `V_B = ${fr(D.vu('courbe') ? 35 : 35 * D.p('courbe'), 1)} mL.` : '',
      texte: 'National 2024 N, partie 2, question 2 : 15,0 mL de S_A (acide ascorbique) dosés par la soude 1,50·10⁻² mol/L. Chaque goutte place un point de (C₁) pH = f(V_B) et de (C₂) dpH/dV_B (courbes calculées, pK_A = 4,09) ; le pic de (C₂) s’allume, sa verticale traverse le saut de (C₁) et descend sur l’axe : V_BE = 25 mL (encadré vert). Piège : on lit une abscisse, pas un pH.',
      explication: [
        { repere: 'c2', texte: 'La courbe dérivée : un pic à l’équivalence.' },
        { repere: 'pic', texte: 'Le sommet du pic.' },
        { repere: 'verticale', texte: 'On descend du pic sur l’axe des volumes.' },
      ],
    };
  }
  function vueVCpka() {
    const V1 = 8.5, VE = 25, p1 = 3.8;
    return {
      sujet: 'National 2024 N · partie 2, question 5-3', donnees: 'V_A = 15,0 mL de S_A · C_B = 1,50·10⁻² mol/L · V_BE = 25 mL (question 2) · V_B = 8,5 mL',
      etapes: [
        { nom: 'montage', duree: 1, motif: 'le montage du dosage' },
        { nom: 'courbe', duree: 5, motif: 'les courbes (C₁) et (C₂) se tracent' },
        { nom: 'curseur', duree: 2, motif: 'le curseur V_B s’arrête à 8,5 mL : une verticale relie (C₁) et (C₂)' },
        { nom: 'lecture', duree: 1.4, motif: 'on lit pH ≈ 3,8 sur (C₁)' },
        { nom: 'piege', duree: 1.4, motif: 'le piège : (C₂) n’est pas le pH' },
        { nom: 'barres', duree: 2, motif: 'n(AH) restant et n(A⁻) formé à 8,5 mL' },
        { nom: 'rapport', duree: 1.6, motif: 'le rapport V_BE/V_B − 1' },
        { nom: 'resultat', duree: 1.6, motif: 'pK_A ≈ 4,09' },
      ],
      dessiner(c, D, K) {
        let V = D.commence('courbe') ? 35 * D.p('courbe') : 0;
        if (D.commence('curseur')) V = lerp(35, V1, doux(D.p('curseur')));
        if (D.commence('montage')) { D.ecrire(c, 'montage'); labo(c, D, VC, V, { alpha: Math.min(1, D.p('montage') * 1.5), coule: D.S.running && D.commence('courbe') && !D.vu('courbe'), decimales: 1 }); }
        const g = dessinerVC(c, D, K, V, D.vu('courbe') ? 35 : V, 150);
        const X = g.C1.X(V);
        if (D.commence('curseur')) {
          D.ecrire(c, 'curseur');
          c.direct(() => { c.ligne(X, g.C1.y0, X, g.C2.y1, { couleur: 'jaune', largeur: 1.6, pointille: [5, 5], tremble: 0 }); c.point(X, g.C1.Y(VC.ph(V)), 6, 'jaune'); });
          c.direct(() => c.texte(`V_B = ${fr(V, 1)} mL`, X + 8, g.C1.y0 + 2, { couleur: 'jaune', taille: 16 }));
          c.repere('curseur', X - 12, g.C1.y0, 24, g.C2.y1 - g.C1.y0, 'le curseur V_B');
        }
        if (D.commence('lecture')) { D.ecrire(c, 'lecture'); projette(c, g.C1, V1, p1, 'vert', { vers: 'y' }); c.texte('pH ≈ 3,8', g.C1.x0 + 8, g.C1.Y(p1) - 8, { couleur: 'vert', taille: 17 }); c.repere('lecture', g.C1.x0, g.C1.Y(p1) - 26, X - g.C1.x0 + 20, 36, 'la lecture du pH sur (C₁)'); }
        if (D.commence('piege')) {
          D.ecrire(c, 'piege');
          const yd = g.C2.Y(VC.ph.derivee(V1)); c.ligne(X - 8, yd - 8, X + 8, yd + 8, { couleur: 'rose', largeur: 2.6 }); c.ligne(X - 8, yd + 8, X + 8, yd - 8, { couleur: 'rose', largeur: 2.6 });
          c.texte('⚠ pas le pH', X + 16, g.C2.Y(1.15), { couleur: 'rose', taille: 16 });
        }
        // Les barres : n(AH) restant = C_B(V_BE − V_B), n(A⁻) formé = C_B·V_B (mmol), dans le coin libre de (C₁).
        const bx = K.L - 130, by = g.C1.y1, bh = 110, nAH = 1.5e-2 * (VE - V1), nA = 1.5e-2 * V1;
        if (D.commence('barres')) {
          D.ecrire(c, 'barres');
          const k = doux(D.p('barres'));
          barres(c, bx, by, bh, 32, 36, [{ nom: 'AH', v: nAH * k, coul: 'rose', txt: '' }, { nom: 'A⁻', v: nA * k, coul: 'cyan', txt: '' }], .375, { tn: 16 });
          c.repere('barres', bx - 8, by - bh - 10, 116, bh + 34, 'n(AH) restant et n(A⁻) formé');
        }
        const xr = 300, yr = 366;
        if (D.commence('rapport')) {
          D.ecrire(c, 'rapport');
          ligne(c, xr, yr, [['[AH]', '[A⁻]'], '=', ['V_BE', 'V_B'], '− 1 =', ['25', '8,5'], '− 1 ≈ 1,94'], { taille: 18 });
          c.repere('rapport', xr - 4, yr - 34, 330, 56, 'le rapport des concentrations');
        }
        if (D.commence('resultat')) {
          D.ecrire(c, 'resultat');
          const w = ligne(c, xr + 10, 408, ['pK_A = pH + log([AH]/[A⁻]) ≈ 3,8 + log 1,94 ≈ 4,09'], { couleur: 'vert', taille: 17 });
          resultat(c, xr, 388, Math.min(K.L - xr - 4, w + 18), 30);
          c.repere('resultat', xr, 388, w + 18, 30, 'le pK_A');
        }
      },
      voir: D => D.commence('lecture') ? 'V_B = 8,5 mL : pH ≈ 3,8 lu sur (C₁).' : '',
      texte: 'National 2024 N, question 5-3 : vitamine C dosée par la soude. (C₁) et (C₂) tracées ; le curseur V_B s’arrête à 8,5 mL, la verticale relie (C₁) et (C₂) ; pH ≈ 3,8 lu sur (C₁) (pas sur (C₂), barrée en rose) ; deux barres n(AH) restant = C_B(V_BE − V_B) et n(A⁻) formé = C_B·V_B ; [AH]/[A⁻] = V_BE/V_B − 1 = 25/8,5 − 1 ≈ 1,94 ; pK_A = pH + log(V_BE/V_B − 1) ≈ 3,8 + 0,29 ≈ 4,09.',
      explication: [
        { repere: 'lecture', texte: 'Le pH se lit sur la courbe (C₁).' },
        { repere: 'barres', texte: 'Avant l’équivalence, il reste de l’acide et il s’est formé de la base conjuguée.' },
        { repere: 'rapport', texte: 'Le rapport des concentrations, en volumes.' },
      ],
    };
  }

  /* ═══ Préparation d’une solution à partir d’un comprimé (2019 R aspirine ; 2024 N vitamine C) ═══ */
  function vuePreparation(P) {
    return {
      sujet: P.sujet, donnees: P.donnees,
      etapes: [
        { nom: 'comprime', duree: 1.8, motif: `le comprimé ${P.nomComprime} écrasé dans le mortier` },
        { nom: 'dissolution', duree: 2.6, motif: `la poudre dans la fiole jaugée, complétée d’eau jusqu’au trait de jauge : ${P.solution}, V = ${P.Vtxt}` },
        { nom: 'prelevement', duree: 3, motif: `la pipette prélève ${P.VAtxt} et les verse dans le bécher du dosage` },
        { nom: 'barres', duree: 2, motif: `n dans toute la fiole et n dans le prélèvement : ${P.facteur}` },
        { nom: 'piege', duree: 1.4, motif: `le piège : ${P.Vtxt}, pas ${P.VAtxt}` },
        { nom: 'relation', duree: 1.6, motif: 'm = n·M = C·V·M' },
        { nom: 'balance', duree: 2.2, motif: `la balance affiche ${P.masse}` },
        { nom: 'resultat', duree: 1.4, motif: P.resultatMotif },
      ],
      dessiner(c, D, K) {
        const fx = 236, fyH = 110, fyB = 336, fR = 58, bec = { x: 380, y: 270, w: 96, h: 68 }, mx = 92, my = 330;
        // Le mortier et le comprimé.
        if (D.commence('comprime')) {
          D.ecrire(c, 'comprime');
          const p = D.p('comprime'), verse = D.commence('dissolution') ? D.p('dissolution') : 0;
          c.direct(() => {
            const ctx = c.ctx; ctx.save();
            // Le mortier (porcelaine blanche) et le pilon qui écrase.
            ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(mx + 3, my + 34, 52, 6, 0, 0, 7); ctx.fill();
            let g = ctx.createLinearGradient(mx - 50, 0, mx + 50, 0); g.addColorStop(0, '#9aa3ab'); g.addColorStop(.4, '#f4f6f8'); g.addColorStop(1, '#8a939b');
            ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(mx - 50, my); ctx.quadraticCurveTo(mx - 46, my + 32, mx, my + 34); ctx.quadraticCurveTo(mx + 46, my + 32, mx + 50, my); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#d7dce0'; ctx.beginPath(); ctx.ellipse(mx, my, 50, 9, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#aab2b9'; ctx.beginPath(); ctx.ellipse(mx, my + 1, 44, 6.5, 0, 0, 7); ctx.fill();
            if (verse < .5) {
              if (p < .35) { LX.bille(ctx, mx, my - 2, 11, [244, 244, 240]); }
              else { ctx.fillStyle = '#f8fafc'; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(mx - 22 + (i * 37 % 44), my - 1 + (i % 3) * 1.6, 2.4, 0, 7); ctx.fill(); } }
              const a = Math.sin(p * 18) * .35, px = mx + 18 + Math.sin(p * 18) * 8, py = my - 34 + Math.abs(Math.cos(p * 18)) * 8;
              ctx.save(); ctx.translate(px, py); ctx.rotate(.5 + a * .3); g = ctx.createLinearGradient(-5, 0, 5, 0); g.addColorStop(0, '#9aa3ab'); g.addColorStop(.5, '#f4f6f8'); g.addColorStop(1, '#8a939b');
              ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-5, -40, 10, 46, 5); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 6, 8, 6, 0, 0, 7); ctx.fill(); ctx.restore();
            }
            ctx.restore();
          });
          c.texte(P.nomComprime, mx, my + 64, { couleur: 'blanc', taille: 16, align: 'center', max: 170 });
          c.repere('comprime', mx - 56, my - 50, 112, 110, 'le comprimé écrasé');
        }
        // La fiole jaugée : la poudre, puis l’eau jusqu’au trait de jauge.
        if (D.commence('dissolution')) {
          D.ecrire(c, 'dissolution');
          const p = D.p('dissolution'), yj = fyH + 34;
          c.direct(() => {
            const ctx = c.ctx;
            if (p < .4) { const u = p / .4; ctx.fillStyle = '#f8fafc'; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(lerp(mx + 20, fx, u) + i % 3 * 3, lerp(my - 10, fyB - 20, u) - i * 3, 2, 0, 7); ctx.fill(); } }
            const surf = p < .35 ? fyB + 2 : lerp(fyB - 10, yj, doux((p - .35) / .55));
            const prel = D.commence('prelevement') ? clamp((D.p('prelevement') - .1) / .3, 0, 1) * 8 : 0;
            RD.fiole(ctx, fx, fyH, fyB, fR, { surface: surf + prel, liquide: [150, 205, 240, .38], jauge: yj, bouchon: !D.commence('prelevement') && p > .95 });
            if (p > .9 && !D.commence('prelevement')) { const w = Math.sin(now() * 9) * 1.5; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.ellipse(fx + w, fyB - fR * .6, fR * .5, 6, 0, 0, 7); ctx.fill(); }
          });
          c.texte(P.solution, fx + fR + 10, fyB - 70, { couleur: 'cyan', taille: 17 });
          c.texte(`V = ${P.Vtxt}`, fx + fR + 10, fyB - 46, { couleur: 'blanc', taille: 17 });
          c.direct(() => { const ctx = c.ctx; ctx.save(); ctx.fillStyle = '#fefce8'; ctx.beginPath(); ctx.roundRect(fx - 24, fyB - 52, 48, 24, 4); ctx.fill(); ctx.restore(); }); c.texte(P.Cnom, fx, fyB - 34, { couleur: '#1e293b', taille: 15, align: 'center' });
          c.repere('fiole', fx - fR, fyH - 10, 2 * fR + 120, fyB - fyH + 20, 'la fiole jaugée : toute la solution');
        }
        // La pipette prélève V_A et le verse dans le bécher.
        if (D.commence('prelevement')) {
          D.ecrire(c, 'prelevement');
          const p = D.p('prelevement'), aller = clamp((p - .35) / .3, 0, 1), vide = clamp((p - .7) / .3, 0, 1), rempli = clamp(p / .3, 0, 1) * (1 - vide);
          const px = lerp(fx, bec.x + bec.w / 2, doux(aller)), py = lerp(fyB - 24, bec.y + 20, doux(aller)) - Math.sin(aller * Math.PI) * 60;
          c.direct(() => {
            const ctx = c.ctx;
            LC.becher(ctx, bec, .06 + .34 * vide, [150, 205, 240, .38], 1);
            LC.pipette(ctx, px, py, rempli, [150, 205, 240, .5], 1);
            if (vide > 0 && vide < 1) LC.goutte(ctx, px, py + 8 + (vide * 40 % 18), [150, 205, 240, .5], 1);
            ctx.save(); ctx.fillStyle = '#fefce8'; ctx.beginPath(); ctx.roundRect(bec.x + bec.w / 2 - 24, bec.y + bec.h - 30, 48, 22, 4); ctx.fill(); ctx.restore();
          });
          c.texte(P.Cnom, bec.x + bec.w / 2, bec.y + bec.h - 13, { couleur: '#1e293b', taille: 15, align: 'center' });
          c.texte(`V_A = ${P.VAtxt}`, bec.x + bec.w / 2, bec.y + bec.h + 26, { couleur: 'blanc', taille: 17, align: 'center' });
          c.repere('becher', bec.x - 10, bec.y - 20, bec.w + 20, bec.h + 70, 'le bécher du dosage');
        }
        // Deux barres : la quantité d’acide dans toute la fiole et dans le prélèvement.
        const bx = Math.max(520, K.L - 250), by = 96, bw = K.L - bx - 30;
        if (D.commence('barres')) {
          D.ecrire(c, 'barres');
          const k = doux(D.p('barres'));
          c.texte('n dans la fiole (V)', bx, by, { couleur: 'cyan', taille: 16 });
          c.direct(() => RD.barre(c, bx, by + 8, bw * k, 22, 'cyan'));
          c.texte('n prélevé (V_A)', bx, by + 56, { couleur: 'faible', taille: 16 });
          c.direct(() => RD.barre(c, bx, by + 64, Math.max(2, bw * k / P.rapport), 22, 'blanc'));
          c.texte(P.facteur, bx, by + 116, { couleur: 'jaune', taille: 18 });
          c.repere('barres', bx - 6, by - 20, bw + 12, 130, 'la quantité dans toute la fiole et dans le prélèvement');
        }
        if (D.commence('piege')) { D.ecrire(c, 'piege'); piege(c, 14, 84, P.piege, Math.min(K.L - 28, bx - 40)); }
        if (D.commence('relation')) { D.ecrire(c, 'relation'); c.texte(P.relation, bx, by + 186, { couleur: 'blanc', taille: 20, max: K.L - bx - 10 }); c.repere('relation', bx - 6, by + 164, K.L - bx, 32, 'la relation'); }
        const blx = Math.max(bec.x + bec.w + 90, bx + 60), bly = 330;
        if (D.commence('balance')) {
          D.ecrire(c, 'balance');
          const p = doux(D.p('balance'));
          c.direct(() => { const ctx = c.ctx; LC.balance(ctx, blx, bly, 130, 52, p < .3 ? '0,000 g' : P.affiche(p)); LX.bille(ctx, blx, bly - 16, 10, [244, 244, 240]); });
          c.repere('balance', blx - 70, bly - 30, 140, 90, 'la balance');
        }
        if (D.commence('resultat')) {
          D.ecrire(c, 'resultat');
          const w = c.largeurTexte(P.resultat, 19) + 20, x0 = clamp(K.L - w - 14, 290, K.L);
          c.texte(P.resultat, x0 + 10, 405, { couleur: 'vert', taille: 19, max: K.L - x0 - 20 });
          resultat(c, x0, 384, Math.min(w, K.L - x0 - 6), 30);
          c.repere('resultat', x0, 384, w, 30, 'le résultat');
        }
      },
      voir: D => D.commence('barres') ? `n dans la fiole ${P.facteur.toLowerCase()} que dans le prélèvement.` : '',
      texte: P.texte,
      explication: [
        { repere: 'fiole', texte: 'Tout le comprimé est dissous dans la fiole.' },
        { repere: 'becher', texte: 'La pipette n’en prélève qu’une partie, à la même concentration.' },
        { repere: 'barres', texte: 'La masse du comprimé correspond à toute la fiole.' },
      ],
    };
  }

  /* ═══ 2025 N : l’étiquette « 500 g/L » ═══ */
  function vueEtiquette() {
    return {
      sujet: 'National 2025 N · question 1.4', donnees: 'C₀ = 4,80 mol/L (question 1.3) · M(NaHSO₃) = 104 g/mol · étiquette : 500 g/L',
      etapes: [
        { nom: 'flacon', duree: 1.2, motif: 'le flacon de (S₀) et son étiquette « 500 g/L »' },
        { nom: 'fiole', duree: 1.6, motif: '1 L de (S₀) dans une fiole jaugée : n = C₀·V = 4,80 mol' },
        { nom: 'paquets', duree: 5, motif: 'chaque mole devient un paquet de 104 g sur la balance : 1, 2, 3, 4, puis 0,80', bulle: () => 'Une mole de NaHSO₃ pèse 104 g : un paquet par mole.' },
        { nom: 'affichage', duree: 1.2, motif: 'la balance affiche 499,2 g' },
        { nom: 'piege', duree: 1.2, motif: 'le piège : mol/L et g/L ne se comparent pas' },
        { nom: 'comparaison', duree: 1.6, motif: 'C_m = C₀·M = 499,2 g/L contre l’étiquette 500 g/L' },
        { nom: 'resultat', duree: 1.4, motif: 'l’indication est vérifiée' },
      ],
      dessiner(c, D, K) {
        const flx = 80, fly = 140;
        if (D.commence('flacon')) {
          D.ecrire(c, 'flacon');
          c.direct(() => LC.flacon(c.ctx, flx, fly, 92, 170, { nom: '500 g/L', col: [170, 214, 245, .42], niveau: .78, bouchon: '#334155', taille: 18 }));
          c.texte('(S₀) NaHSO₃', flx, fly + 196, { couleur: 'cyan', taille: 17, align: 'center' });
          c.repere('etiquette', flx - 50, fly - 12, 100, 190, 'l’étiquette du flacon');
        }
        const fx = 236, fyH = 112, fyB = 330, fR = 64;
        if (D.commence('fiole')) {
          D.ecrire(c, 'fiole');
          const p = doux(D.p('fiole'));
          c.direct(() => RD.fiole(c.ctx, fx, fyH, fyB, fR, { surface: lerp(fyB, fyH + 30, p), liquide: [170, 214, 245, .42], jauge: fyH + 30 }));
          c.texte('V = 1 L', fx, fyB + 26, { couleur: 'blanc', taille: 17, align: 'center' });
          c.texte('n = C₀·V = 4,80 mol', fx, fyB + 50, { couleur: 'jaune', taille: 17, align: 'center' });
          c.repere('fiole', fx - fR, fyH - 6, 2 * fR, fyB - fyH + 64, 'un litre de (S₀)');
        }
        const blx = Math.min(K.L - 120, 640), bly = 322, PK = [];
        for (let i = 0; i < 5; i++) PK.push({ x: blx - 84 + i * 42, y: bly - 26 });
        if (D.commence('paquets')) {
          D.ecrire(c, 'paquets');
          const p = D.p('paquets'), n = Math.min(4.8, p * 5.6), aff = n * 104;
          c.direct(() => {
            const ctx = c.ctx;
            LC.balance(ctx, blx, bly, 230, 58, fr(D.commence('affichage') ? 499.2 : Math.floor(Math.min(4, n)) * 104 + (n > 4 ? (n - 4) * 104 : 0), 1) + ' g');
            for (let i = 0; i < 5; i++) {
              const part = clamp(n - i, 0, 1); if (part <= 0) continue;
              const tombe = clamp((n - i) * 1.6, 0, 1), pk = PK[i], w = i === 4 ? 30 * .8 : 30, y = lerp(fyH, pk.y, doux(tombe)), x = lerp(fx, pk.x, doux(tombe));
              ctx.save(); ctx.shadowColor = 'rgba(250,204,21,.7)'; ctx.shadowBlur = i === Math.floor(Math.min(4, n)) ? 14 : 0;
              const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#b45309'); g.addColorStop(.5, '#f59e0b'); g.addColorStop(1, '#92400e');
              ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 18, w, 34, 4); ctx.fill(); ctx.restore();
            }
          });
          for (let i = 0; i < 5; i++) if (n > i + .55) c.direct(() => c.texte(i < 4 ? String(i + 1) : '0,80', PK[i].x, PK[i].y + 5, { couleur: '#1a0f00', taille: 15, align: 'center', gras: true }));
          c.texte('1 paquet = 1 mol = 104 g', blx, bly - 70, { couleur: 'orange', taille: 17, align: 'center' });
          c.repere('paquets', blx - 120, bly - 92, 240, 160, 'les paquets de 104 g sur la balance');
        }
        if (D.commence('affichage')) { D.ecrire(c, 'affichage'); halo(c, blx, bly + 31, 34, [74, 222, 128]); }
        const xr = 330, yr = 92;
        if (D.commence('piege')) { D.ecrire(c, 'piege'); piege(c, xr, yr, 'C₀ en mol/L, l’étiquette en g/L : convertir avec M', K.L - xr - 10); }
        if (D.commence('comparaison')) {
          D.ecrire(c, 'comparaison');
          c.texte('C_m = C₀·M = 4,80 × 104 = 499,2 g/L', xr, yr + 40, { couleur: 'blanc', taille: 20, max: K.L - xr - 10 });
          c.repere('comparaison', xr - 6, yr + 14, K.L - xr, 34, 'la concentration massique');
        }
        if (D.commence('resultat')) {
          D.ecrire(c, 'resultat');
          const s = '499,2 g/L ≈ 500 g/L : l’indication est vérifiée ✓', w = c.largeurTexte(s, 19) + 22;
          c.texte(s, xr + 10, yr + 90, { couleur: 'vert', taille: 19, max: K.L - xr - 20 });
          resultat(c, xr, yr + 66, Math.min(w, K.L - xr - 6), 34);
          c.repere('resultat', xr, yr + 66, w, 34, 'la conclusion');
        }
      },
      voir: D => D.commence('paquets') ? `Balance : ${fr(Math.min(4.8, D.p('paquets') * 5.6) * 104, 1)} g.` : '',
      texte: 'National 2025 N, question 1.4 : le flacon de (S₀) porte « 500 g/L ». Un litre de (S₀) contient n = C₀·V = 4,80 mol ; chaque mole devient un paquet de 104 g (M(NaHSO₃)) qui tombe sur la balance, comptés 1, 2, 3, 4 puis 0,80 ; la balance affiche 499,2 g ; C_m = C₀·M = 4,80 × 104 = 499,2 g/L ≈ 500 g/L : l’indication est vérifiée. Piège : comparer des g/L avec des g/L.',
      explication: [
        { repere: 'fiole', texte: 'Un litre de solution contient 4,80 moles.' },
        { repere: 'paquets', texte: 'Une mole pèse 104 grammes.' },
        { repere: 'comparaison', texte: 'La concentration massique se compare à l’étiquette.' },
      ],
    };
  }

  /* ═══ 2026 N : synthèse du butanoate de méthyle suivie par dosage ═══ */
  function vueEster() {
    const nac = t => 33 + 67 * Math.exp(-Math.LN2 / 14 * t), TS = [0, 10, 20, 30, 45, 60, 80, 100, 120, 150];
    return {
      sujet: 'National 2026 N · question 2.2.3', donnees: 'n₀ = 0,10 mol d’acide butanoïque + 0,10 mol de méthanol, acide sulfurique, bain-marie · soude C_b = 2,0 mol/L',
      etapes: [
        { nom: 'tubes', duree: 1.4, motif: 'les tubes au bain-marie, le chronomètre démarre' },
        { nom: 'suivi', duree: 6, motif: 'à chaque instant on sort un tube, on dose l’acide restant : un point n_ac(t)', bulle: () => 'Chaque tube dosé donne un point : l’acide restant diminue.' },
        { nom: 'courbe', duree: 1.2, motif: 'la courbe n_ac(t) tend vers 33 mmol' },
        { nom: 'arret', duree: 1.4, motif: 'arrêt sur le tube de t = 30 min' },
        { nom: 'trempe', duree: 1.6, motif: 'le tube dans l’eau glacée : la réaction est bloquée' },
        { nom: 'lecture', duree: 1.6, motif: 'la projection horizontale donne n_ac = 48 mmol' },
        { nom: 'dosage', duree: 3, motif: 'la soude coule jusqu’au virage de la phénolphtaléine (rose)' },
        { nom: 'relation', duree: 1.4, motif: 'à l’équivalence : n_ac = C_b·V_BE' },
        { nom: 'resultat', duree: 1.6, motif: 'V_BE = 24 mL' },
      ],
      dessiner(c, D, K) {
        const Gr = Graphe({ x0: 316, x1: K.L - 214, y0: 92, y1: 272, vmax: 150, pmin: 0, pmax: 100 });
        // Le bain-marie et ses tubes.
        const bain = { x: 20, y: 250, w: 250, h: 110 };
        const tSuivi = D.commence('suivi') ? 150 * D.p('suivi') : 0;
        const sortis = TS.filter(t => t <= tSuivi + 1e-6 && D.commence('suivi')).length;
        if (D.commence('tubes')) {
          D.ecrire(c, 'tubes');
          c.direct(() => {
            const ctx = c.ctx;
            LC.becher(ctx, bain, .6, [96, 165, 250, .32], 1);
            for (let i = 0; i < 10; i++) { if (i < sortis && !(D.commence('arret') && !D.commence('trempe') && TS[i] === 30)) continue; const x = bain.x + 20 + i * 23.5, y = bain.y - 22; LC.tube(ctx, x, y, 14, 96, { niveau: .32, col: [250, 224, 140, .62] }); }
          });
          // Le chronomètre.
          const t = D.commence('arret') ? 30 : tSuivi;
          c.direct(() => { const ctx = c.ctx, cx = 70, cy = 150, r = 34; ctx.save(); ctx.fillStyle = '#e5e7eb'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#475569'; ctx.lineWidth = 4; ctx.stroke();
            ctx.fillStyle = '#475569'; ctx.fillRect(cx - 5, cy - r - 9, 10, 7); ctx.strokeStyle = '#b91c1c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, cy); const a = (t % 60) / 60 * 2 * Math.PI - Math.PI / 2; ctx.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6)); ctx.stroke(); ctx.restore(); });
          c.direct(() => c.texte(`t = ${fr(t, 0)} min`, 118, 158, { couleur: 'jaune', taille: 18 }));
          c.texte('bain-marie', bain.x + bain.w / 2, bain.y + bain.h + 26, { couleur: 'blanc', taille: 16, align: 'center' });
          c.repere('tubes', bain.x - 4, bain.y - 30, bain.w + 8, bain.h + 40, 'les tubes au bain-marie');
        }
        if (D.commence('suivi')) {
          D.ecrire(c, 'suivi');
          axes(c, Gr, { xs: [0, 30, 60, 90, 120, 150], ys: [0, 20, 33, 100], grilleX: [0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150], grilleY: [0, 20, 40, 60, 80, 100], xlab: 't (min)', ylab: 'n_ac (mmol)', nom: 'la courbe n_ac(t)' });
          TS.forEach((t, i) => { if (i < sortis) c.direct(() => c.point(Gr.X(t), Gr.Y(nac(t)), 4.5, 'blanc')); });
        }
        if (D.commence('courbe')) {
          D.ecrire(c, 'courbe');
          trace(c, Gr, nac, 0, 150 * doux(D.p('courbe')), 'cyan', 2.6, .3);
          c.ligne(Gr.x0, Gr.Y(33), Gr.x1, Gr.Y(33), { couleur: 'faible', largeur: 1.5, pointille: [6, 6] });
        }
        if (D.commence('arret')) { D.ecrire(c, 'arret'); halo(c, Gr.X(30), Gr.Y(nac(30)), 12); c.repere('point_30', Gr.X(30) - 16, Gr.Y(nac(30)) - 16, 32, 32, 'le point de t = 30 min'); }
        // La trempe puis le dosage (colonne de droite).
        const dx = K.L - 120, bec = { x: dx - 46, y: 300, w: 92, h: 62 }, Bu = { x: dx, yH: 120, yR: 236, yp: 256 };
        if (D.commence('trempe')) {
          D.ecrire(c, 'trempe');
          const p = doux(D.p('trempe')), coul = D.commence('dosage') && D.p('dosage') > .92 ? LC.SOLUTIONS.phenolphtaleine : [250, 224, 140, .5];
          c.direct(() => {
            const ctx = c.ctx;
            LC.becher(ctx, bec, .55, coul, 1);
            for (let i = 0; i < 3; i++) LC.glacon(ctx, bec.x + 20 + i * 26, bec.y + 26 + (i % 2) * 6, 14, i * .5, 1);
            if (p < 1) LC.tube(ctx, lerp(bain.x + 20 + 3 * 23.5, bec.x + bec.w / 2, p), lerp(bain.y - 22, bec.y - 70, p), 14, 96, { niveau: .32, col: [250, 224, 140, .62] });
          });
          c.texte('eau glacée', bec.x + bec.w / 2, bec.y + bec.h + 24, { couleur: 'cyan', taille: 16, align: 'center' });
          c.repere('trempe', bec.x - 10, bec.y - 20, bec.w + 20, bec.h + 50, 'le tube trempé dans l’eau glacée');
        }
        if (D.commence('lecture')) {
          D.ecrire(c, 'lecture');
          projette(c, Gr, 30, nac(30), 'jaune');
          c.texte('48', Gr.x0 - 7, Gr.Y(48) + 5, { couleur: 'jaune', taille: 16, align: 'right' }); c.texte('n_ac = 48 mmol', Gr.X(50), Gr.Y(72), { couleur: 'jaune', taille: 17 });
          c.repere('lecture', Gr.x0, Gr.Y(nac(30)) - 26, Gr.X(30) - Gr.x0 + 20, 36, 'la lecture de n_ac à 30 min');
        }
        if (D.commence('dosage')) {
          D.ecrire(c, 'dosage');
          const p = D.p('dosage'), V = 24 * clamp(p / .95, 0, 1);
          c.direct(() => { const ctx = c.ctx; LC.potence(ctx, dx - 70, 380, 290, { socle: 40, pinces: [{ y: 150, x2: dx, ouverture: 9 }] }); LC.burette(ctx, Bu, V, 1, SOUDE);
            if (D.S.running && p < .95) LC.goutte(ctx, dx, Bu.yp + 6 + (now() * 90 % 30), SOUDE, 1); });
          c.texte('soude', dx + 14, Bu.yH + 20, { couleur: 'cyan', taille: 16 });
          c.texte('C_b = 2,0 mol/L', dx + 14, Bu.yH + 40, { couleur: 'blanc', taille: 15, max: K.L - dx - 18 });
          c.direct(() => c.texte(D.commence('resultat') ? 'V_BE = 24 mL' : 'V_BE = ?', dx, 96, { couleur: D.commence('resultat') ? 'vert' : 'jaune', taille: 17, align: 'center' }));
          c.repere('burette', dx - 20, Bu.yH - 10, 120, Bu.yp - Bu.yH + 20, 'la burette de soude');
        }
        const xr = 300, yr = 332;
        if (D.commence('relation')) { D.ecrire(c, 'relation'); c.texte('à l’équivalence : n_ac = C_b·V_BE', xr, yr, { couleur: 'blanc', taille: 19, max: dx - 60 - xr }); piege(c, xr, yr + 26, 'mmol ÷ (mol/L) donne des mL', dx - 60 - xr); }
        if (D.commence('resultat')) {
          D.ecrire(c, 'resultat');
          const w = ligne(c, xr + 10, yr + 64, ['V_BE =', ['n_ac', 'C_b'], '=', ['48·10⁻³', '2,0'], '= 24 mL'], { couleur: 'vert', taille: 18 });
          resultat(c, xr, yr + 36, Math.min(dx - 60 - xr, w + 20), 50);
          c.repere('resultat', xr, yr + 36, w + 20, 50, 'V_BE');
        }
      },
      voir: D => D.commence('lecture') ? 'À t = 30 min : n_ac = 48 mmol.' : '',
      texte: 'National 2026 N, question 2.2.3 : 10 tubes (0,10 mol d’acide butanoïque + 0,10 mol de méthanol, acide sulfurique) au bain-marie ; à chaque instant un tube est sorti et l’acide restant dosé : les points n_ac(t) font une courbe qui part de 100 mmol et tend vers 33 mmol. Arrêt sur le tube de 30 min : trempe dans l’eau glacée, lecture n_ac = 48 mmol, la soude C_b = 2,0 mol/L coule jusqu’au virage rose de la phénolphtaléine ; n_ac = C_b·V_BE, V_BE = 48·10⁻³/2,0 = 24 mL.',
      explication: [
        { repere: 'graphe', texte: 'Chaque point est un tube dosé.' },
        { repere: 'lecture', texte: 'À trente minutes, il reste 48 millimoles d’acide.' },
        { repere: 'burette', texte: 'La soude dose cet acide restant.' },
      ],
    };
  }

  /* ═══ 2026 R : la droite pH = f(−log C_A) ═══ */
  const DR = [{ c: '0,10', x: 1, p: 2.9 }, { c: '5,6·10⁻²', x: 1.25, p: 3.025 }, { c: '3,2·10⁻²', x: 1.5, p: 3.15 }];
  function droiteBase(c, D, K, marge = 60) {
    const Gr = Graphe({ x0: 330, x1: K.L - marge, y0: 92, y1: 300, vmin: .75, vmax: 1.75, pmin: 2.7, pmax: 3.3 });
    const BX = [42, 120, 198], by = 296;
    if (D.commence('dilution')) {
      D.ecrire(c, 'dilution');
      const p = D.p('dilution');
      DR.forEach((d, i) => {
        if (p * 3 < i + .1) return;
        const k = clamp(p * 3 - i, 0, 1);
        c.direct(() => LC.becher(c.ctx, { x: BX[i], y: by, w: 66, h: 64 }, .55 * doux(k), [150, 205, 240, .3 + .12 * (2 - i) / 2], 1));
        c.texte(d.c, BX[i] + 33, by + 88, { couleur: 'blanc', taille: 15, align: 'center', max: 76 });
      });
      c.texte('C_A (mol/L)', 140, by + 112, { couleur: 'faible', taille: 15, align: 'center' });
      c.repere('bechers', 30, by - 20, 250, 130, 'les solutions de AH de plus en plus diluées');
    }
    const mes = D.commence('mesures') ? D.p('mesures') * 3 : 0, idx = Math.min(2, Math.floor(mes));
    if (D.commence('mesures')) {
      D.ecrire(c, 'mesures');
      axes(c, Gr, { xs: [1, 1.25, 1.5], ys: [2.8, 2.9, 3, 3.1, 3.2], fx: v => fr(v, v === 1 ? 0 : (v === 1.5 ? 1 : 2)), fy: p => fr(p, 1), grilleX: [.75, 1, 1.25, 1.5, 1.75], xlab: '−log C_A', ylab: 'pH', nom: 'la droite pH = f(−log C_A)' });
      const fini = D.vu('mesures'), i = fini ? 2 : idx, sx = BX[i] + 46;
      c.direct(() => { const ctx = c.ctx; ctx.strokeStyle = '#1b1f24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(200, 210); ctx.bezierCurveTo(200, 240, sx + 10, 240, sx, 250); ctx.stroke(); LC.sonde(ctx, sx, 250, by + 54); });
      LC.phmetre(c, { x: 160, y: 140, w: 100, h: 66 }, fr(DR[i].p, 2));
      DR.forEach((d, j) => {
        if (mes < j + .5 && !fini) return;
        const on = !fini && j === idx;
        c.direct(() => { if (on) halo(c, Gr.X(d.x), Gr.Y(d.p), 11); c.point(Gr.X(d.x), Gr.Y(d.p), 5.5, 'blanc'); c.texte(String(j + 1), Gr.X(d.x) + 8, Gr.Y(d.p) + 22, { couleur: 'jaune', taille: 15 }); });
      });
      c.repere('phmetre', 156, 136, 108, 74, 'le pH-mètre');
    }
    if (D.commence('droite')) { D.ecrire(c, 'droite'); const f = v => 2.4 + .5 * v; c.ligne(Gr.X(.8), Gr.Y(f(.8)), Gr.X(1.7), Gr.Y(f(1.7)), { couleur: 'cyan', largeur: 2.6, tremble: 0 }); c.repere('droite', Gr.X(.8), Gr.Y(f(1.7)), Gr.X(1.7) - Gr.X(.8), Gr.Y(f(.8)) - Gr.Y(f(1.7)), 'la droite'); }
    return Gr;
  }
  const ETAPES_DROITE = [
    { nom: 'dilution', duree: 2.4, motif: 'trois solutions de AH de plus en plus diluées' },
    { nom: 'mesures', duree: 4.5, motif: 'le pH-mètre plongé tour à tour : chaque mesure place un point (−log C_A ; pH), 1, 2, 3' },
    { nom: 'droite', duree: 1.2, motif: 'la droite passe par les points' },
  ];
  function vueDroiteCA() {
    return {
      sujet: 'National 2026 R · partie II, question 3.1', donnees: 'Solutions de l’acide AH diluées · courbe pH = f(−log C_A) · vérifier C_A = 0,10 mol/L pour pH = 2,9',
      etapes: [...ETAPES_DROITE,
        { nom: 'horizontale', duree: 1.6, motif: 'l’horizontale part de pH = 2,9 et rencontre la droite' },
        { nom: 'verticale', duree: 1.4, motif: 'la verticale descend : −log C_A = 1' },
        { nom: 'piege', duree: 1.2, motif: 'le piège : l’axe porte −log C_A, pas C_A' },
        { nom: 'resultat', duree: 1.6, motif: 'C_A = 10⁻¹ = 0,10 mol/L' },
      ],
      dessiner(c, D, K) {
        const Gr = droiteBase(c, D, K);
        if (D.commence('horizontale')) { D.ecrire(c, 'horizontale'); c.ligne(Gr.x0, Gr.Y(2.9), Gr.X(1), Gr.Y(2.9), { couleur: 'jaune', largeur: 2.2, pointille: [6, 5] }); halo(c, Gr.x0, Gr.Y(2.9), 9); c.repere('horizontale', Gr.x0 - 30, Gr.Y(2.9) - 14, Gr.X(1) - Gr.x0 + 40, 28, 'pH = 2,9'); }
        if (D.commence('verticale')) { D.ecrire(c, 'verticale'); c.ligne(Gr.X(1), Gr.Y(2.9), Gr.X(1), Gr.y1, { couleur: 'jaune', largeur: 2.2, pointille: [6, 5] }); halo(c, Gr.X(1), Gr.y1, 9); c.texte('−log C_A = 1', Gr.X(1) + 8, Gr.y1 - 10, { couleur: 'jaune', taille: 17 }); c.repere('verticale', Gr.X(1) - 12, Gr.Y(2.9), 140, Gr.y1 - Gr.Y(2.9) + 10, 'la lecture −log C_A = 1'); }
        if (D.commence('piege')) { D.ecrire(c, 'piege'); piege(c, 300, 372, 'l’axe porte −log C_A : C_A = 10 puissance (− la valeur lue)', K.L - 310); }
        if (D.commence('resultat')) {
          D.ecrire(c, 'resultat');
          const s = '−log C_A = 1 ⇒ C_A = 10⁻¹ = 0,10 mol/L', w = c.largeurTexte(s, 20) + 24;
          c.texte(s, 312, 406, { couleur: 'vert', taille: 20, max: K.L - 330 });
          resultat(c, 300, 384, Math.min(w, K.L - 306), 32);
          c.repere('resultat', 300, 384, w, 32, 'C_A');
        }
      },
      voir: D => D.commence('verticale') ? 'Le point de la droite d’ordonnée pH = 2,9 a pour abscisse −log C_A = 1.' : '',
      texte: 'National 2026 R, partie II, question 3.1 : trois solutions de l’acide AH de plus en plus diluées (C_A = 0,10 ; 5,6·10⁻² ; 3,2·10⁻² mol/L), le pH-mètre plongé tour à tour (2,90 ; 3,03 ; 3,15) ; chaque mesure place un point (−log C_A ; pH), puis la droite. Une horizontale part de pH = 2,9, rencontre la droite, une verticale descend : −log C_A = 1, donc C_A = 10⁻¹ = 0,10 mol/L.',
      explication: [
        { repere: 'droite', texte: 'La droite passe par les mesures.' },
        { repere: 'horizontale', texte: 'On part du pH donné.' },
        { repere: 'verticale', texte: 'On lit l’abscisse : moins log de C_A.' },
      ],
    };
  }
  function vueDroitePka() {
    return {
      sujet: 'National 2026 R · partie II, question 4.2', donnees: 'pH = −½·log C_A + ½·pK_A (question 4.1) · pK_A : CH₃COOH 4,8 ; HCOOH 3,75 ; NH₄⁺ 9,2',
      etapes: [...ETAPES_DROITE,
        { nom: 'point', duree: 1.6, motif: 'le curseur sur le point (−log C_A = 1 ; pH = 2,9)' },
        { nom: 'relation', duree: 1.6, motif: 'la relation pH = −½·log C_A + ½·pK_A' },
        { nom: 'remplace', duree: 2, motif: 'on remplace : log C_A = −1 (signe en rose)' },
        { nom: 'resultat', duree: 1.4, motif: 'pK_A = 4,8' },
        { nom: 'tableau', duree: 2, motif: 'le tableau des trois couples : 4,8 → CH₃COOH' },
      ],
      dessiner(c, D, K) {
        const Gr = droiteBase(c, D, K, 236);
        if (D.commence('point')) { D.ecrire(c, 'point'); projette(c, Gr, 1, 2.9, 'jaune'); halo(c, Gr.X(1), Gr.Y(2.9), 12); c.texte('(1 ; 2,9)', Gr.X(1) + 24, Gr.Y(2.9) + 40, { couleur: 'jaune', taille: 17 }); c.repere('point', Gr.X(1) - 14, Gr.Y(2.9) - 14, 110, 60, 'le point (1 ; 2,9)'); }
        const xr = 300, yr = 362, y2 = 404, x2 = Math.max(540, K.L - 230);
        if (D.commence('relation')) { D.ecrire(c, 'relation'); c.texte('pH = −⟦1|2⟧·log C_A + ⟦1|2⟧·pK_A', xr, yr, { couleur: 'blanc', taille: 19 }); c.repere('relation', xr - 4, yr - 26, 240, 40, 'la relation'); }
        if (D.commence('remplace')) {
          D.ecrire(c, 'remplace');
          c.texte('2,9 = −⟦1|2⟧ ×', xr, y2, { couleur: 'blanc', taille: 19 });
          const w = c.largeurTexte('2,9 = −⟦1|2⟧ ×', 19) + 6, w2 = c.largeurTexte('(−1)', 19) + 8;
          c.texte('(−1)', xr + w, y2, { couleur: 'rose', taille: 19 }); c.texte('+ ⟦1|2⟧·pK_A', xr + w + w2, y2, { couleur: 'blanc', taille: 19 });
          piege(c, x2, y2, 'log C_A = −1', K.L - x2 - 6);
          c.repere('remplace', xr - 4, y2 - 26, x2 - xr, 40, 'le remplacement');
        }
        if (D.commence('resultat')) {
          D.ecrire(c, 'resultat');
          const s = 'pK_A = 2 × 2,9 − 1 = 4,8', w = c.largeurTexte(s, 18) + 22;
          c.texte(s, x2 + 10, yr, { couleur: 'vert', taille: 18 }); resultat(c, x2, yr - 24, Math.min(w, K.L - x2 - 4), 34);
          c.repere('resultat', x2, yr - 24, w, 34, 'le pK_A');
        }
        if (D.commence('tableau')) {
          D.ecrire(c, 'tableau');
          const p = doux(D.p('tableau')), x0 = K.L - 222, tx = lerp(x0 + 16, x0, p), ty = 120, rows = [['CH₃COOH/CH₃COO⁻', '4,8'], ['HCOOH/HCOO⁻', '3,75'], ['NH₄⁺/NH₃', '9,2']];
          c.direct(() => rows.forEach((r, i) => {
            const on = i === 0 && p > .95;
            c.texte(r[0], tx, ty + i * 34, { couleur: on ? 'vert' : 'blanc', taille: 16 }); c.texte(r[1], tx + 160, ty + i * 34, { couleur: on ? 'vert' : 'blanc', taille: 16 });
          }));
          if (p > .95) { c.rect(x0 - 8, ty - 22, 216, 32, { couleur: 'vert', largeur: 2.2 }); c.texte('AH = CH₃COOH', x0, ty + 128, { couleur: 'vert', taille: 19 }); }
          c.repere('tableau', x0 - 10, ty - 24, 220, 160, 'le tableau des couples');
        }
      },
      voir: D => D.commence('point') ? 'Point de la droite : −log C_A = 1, pH = 2,9.' : '',
      texte: 'National 2026 R, partie II, question 4.2 : la droite pH = f(−log C_A) naît des mesures (trois solutions diluées de AH) ; curseur sur le point (−log C_A = 1 ; pH = 2,9) ; la relation pH = −½·log C_A + ½·pK_A se remplit avec log C_A = −1 (signe rose) : 2,9 = −½ × (−1) + ½·pK_A, pK_A = 4,8 ; le tableau des couples (4,8 ; 3,75 ; 9,2) glisse : AH = CH₃COOH.',
      explication: [
        { repere: 'point', texte: 'Un point de la droite, lu sur les deux axes.' },
        { repere: 'remplace', texte: 'Attention au signe : log C_A vaut moins un.' },
        { repere: 'tableau', texte: 'Le pK_A trouvé désigne l’acide éthanoïque.' },
      ],
    };
  }

  /* ═══ 2023 N : acide éthanoïque + ions méthanoate ═══ */
  function melangeBase(c, D, K, o) {
    const B = { x: 70, y: 270, w: 120, h: 84 };
    const ajout = D.commence('ajout') ? D.p('ajout') : 0, pHtxt = o.pH(D);
    if (D.commence('montage')) {
      D.ecrire(c, 'montage');
      c.direct(() => {
        const ctx = c.ctx;
        LC.agitateur(ctx, { x: B.x - 14, y: B.y + B.h + 2, w: B.w + 28, h: 24 }, 1);
        const yS = LC.becher(ctx, B, .3 + .3 * doux(ajout), LC.SOLUTIONS.incolore, 1);
        LC.barreau(ctx, B.x + B.w / 2 - 10, B.y + B.h - 8, now() * 7, 1);
        ctx.strokeStyle = '#1b1f24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(190, 214); ctx.bezierCurveTo(190, 232, 176, 236, 172, 244); ctx.stroke();
        LC.sonde(ctx, 172, 244, B.y + B.h - 10);
        if (ajout > 0 && ajout < 1) { const px = B.x + 40, py = B.y - 26; LC.pipette(ctx, px, py, 1 - ajout, LC.SOLUTIONS.incolore.slice(0, 3).concat([.5]), 1); LC.filet(ctx, px, py, yS, LC.SOLUTIONS.incolore, 1); }
      });
      LC.phmetre(c, { x: 150, y: 140, w: 100, h: 66 }, pHtxt);
      c.texte('V₁ de S_A : CH₃COOH', B.x + B.w / 2, 396, { couleur: 'blanc', taille: 16, align: 'center', max: 250 });
      c.repere('becher', B.x - 10, B.y - 10, B.w + 20, B.h + 40, 'le bécher du mélange');
      c.repere('phmetre', 146, 136, 108, 74, 'le pH-mètre');
    }
    if (D.commence('ajout')) { D.ecrire(c, 'ajout'); c.texte('+ V₂ = V₁ de S_B : Na⁺ + HCOO⁻', 20, 96, { couleur: 'cyan', taille: 16, max: 250 }); c.texte('C_B = C_A = 5·10⁻² mol/L', 20, 118, { couleur: 'blanc', taille: 15, max: 250 }); }
    return B;
  }
  /** La loupe du mélange : pour (proton qui passe de CH₃COOH à HCOO⁻), puis retour (HCOOH le rend). */
  function loupeMelange(c, D, cx, cy, r, aller, retour, sansNoms) {
    loupe(c, cx, cy, r, ctx => {
      LC.ion(ctx, cx, cy - r + 22, 10, 'Na⁺');
      ctx.save(); ctx.globalAlpha = .5; LC.ion(ctx, cx + r - 26, cy + 6, 10, 'Na⁺'); ctx.restore();
      echange(ctx, { nom: 'CH3COOH', x: cx - 46, y: cy - 14 }, { nom: 'HCOO', x: cx + 30, y: cy - 18 }, aller, 1.35);
      if (retour != null) echange(ctx, { nom: 'HCOO', x: cx + 26, y: cy + 46 }, { nom: 'CH3COOH', x: cx - 44, y: cy + 44 }, 1 - retour, 1.35);
    });
    if (!sansNoms) c.direct(() => {
      c.texte(aller < 1 ? 'CH₃COOH' : 'CH₃COO⁻', cx - 46, cy + 16, { couleur: aller < 1 ? 'blanc' : 'cyan', taille: 15, align: 'center' });
      c.texte(aller < 1 ? 'HCOO⁻' : 'HCOOH', cx + 34, cy + 14, { couleur: aller < 1 ? 'cyan' : 'blanc', taille: 15, align: 'center' });
    });
  }
  function vueMelangeEquation() {
    return {
      sujet: 'National 2023 N · question 2.1', donnees: 'V₁ de S_A (acide éthanoïque, C_A = 5·10⁻² mol/L) + V₂ = V₁ de S_B (méthanoate de sodium, C_B = C_A)',
      etapes: [
        { nom: 'montage', duree: 1.2, motif: 'le bécher de S_A sur l’agitateur, le pH-mètre' },
        { nom: 'ajout', duree: 2.4, motif: 'la pipette verse S_B (Na⁺ + HCOO⁻)' },
        { nom: 'loupe', duree: 3.2, motif: 'à la loupe : un proton H⁺ passe de CH₃COOH à HCOO⁻ ; Na⁺ reste spectateur' },
        { nom: 'retour', duree: 2.4, motif: 'quelques HCOOH le rendent : la réaction va dans les deux sens' },
        { nom: 'demi', duree: 2.4, motif: 'les deux demi-équations' },
        { nom: 'bilan', duree: 2, motif: 'on additionne : H⁺ disparaît, double flèche' },
        { nom: 'resultat', duree: 1.4, motif: 'l’équation de la réaction' },
      ],
      dessiner(c, D, K) {
        melangeBase(c, D, K, { pH: () => D.commence('loupe') ? '4,27' : D.commence('ajout') ? '— —' : '3,05' });
        const cx = 300 + (K.L - 300) * .3, cy = 172, r = 96;
        if (D.commence('loupe')) {
          D.ecrire(c, 'loupe');
          const a = clamp((D.p('loupe') - .2) / .7, 0, 1), rt = D.commence('retour') ? clamp(D.p('retour') / .8, 0, 1) : null;
          loupeMelange(c, D, cx, cy, r, a, rt);
          c.texte('Na⁺ : spectateur', cx + r + 14, cy - r + 40, { couleur: 'faible', taille: 16 });
          c.fleche(cx + r + 14, cy - 20, cx + r + 84, cy - 20, { couleur: 'vert', largeur: 2.2 }); c.texte('(1) aller', cx + r + 92, cy - 14, { couleur: 'vert', taille: 16 });
          c.repere('loupe', cx - r, cy - r, 2 * r, 2 * r, 'la loupe : le proton passe');
        }
        if (D.commence('retour')) { D.ecrire(c, 'retour'); c.fleche(cx + r + 84, cy + 30, cx + r + 14, cy + 30, { couleur: 'rose', largeur: 2.2 }); c.texte('(2) retour', cx + r + 92, cy + 36, { couleur: 'rose', taille: 16 }); }
        const xr = 290, yr = 306;
        if (D.commence('demi')) {
          D.ecrire(c, 'demi');
          c.texte('CH₃COOH ⇌ CH₃COO⁻ + H⁺', xr + 10, yr, { couleur: 'blanc', taille: 19, max: (K.L - xr) / 2 + 40 });
          c.texte('HCOO⁻ + H⁺ ⇌ HCOOH', xr + 10, yr + 30, { couleur: 'blanc', taille: 19, max: (K.L - xr) / 2 + 40 });
          c.repere('demi', xr, yr - 24, K.L - xr - 10, 62, 'les deux demi-équations');
        }
        if (D.commence('bilan')) {
          D.ecrire(c, 'bilan');
          c.texte('CH₃COOH + HCOO⁻ ⇌ CH₃COO⁻ + HCOOH', xr + 10, yr + 78, { couleur: 'jaune', taille: 21, max: K.L - xr - 24 });
          piege(c, xr + 10, yr + 104, 'Na⁺ ne figure pas ; H⁺ s’élimine', K.L - xr - 24);
          c.repere('bilan', xr, yr + 52, K.L - xr - 10, 36, 'l’équation bilan');
        }
        if (D.commence('resultat')) { D.ecrire(c, 'resultat'); resultat(c, xr, yr + 52, K.L - xr - 10, 38); }
      },
      voir: D => D.commence('loupe') ? 'Dans la loupe, un proton H⁺ passe de CH₃COOH à HCOO⁻.' : '',
      texte: 'National 2023 N, question 2.1 : un bécher de V₁ de S_A (acide éthanoïque) sur agitateur, une pipette verse V₂ = V₁ de S_B (méthanoate de sodium). Dans la loupe, un proton H⁺ rose passe de CH₃COOH à HCOO⁻ (flèche verte, aller), quelques HCOOH le rendent (flèche rose, retour), Na⁺ spectateur. Demi-équations CH₃COOH ⇌ CH₃COO⁻ + H⁺ et HCOO⁻ + H⁺ ⇌ HCOOH, puis le bilan CH₃COOH + HCOO⁻ ⇌ CH₃COO⁻ + HCOOH encadré en vert.',
      explication: [
        { repere: 'loupe', texte: 'Le proton quitte l’acide éthanoïque pour l’ion méthanoate.' },
        { repere: 'demi', texte: 'Chaque couple donne sa demi-équation.' },
        { repere: 'bilan', texte: 'Le proton échangé disparaît du bilan.' },
      ],
    };
  }
  function vueMelangePH() {
    const xe = .232;   // part de chaque réactif transformée à l’équilibre (Qr,éq = K = 10^(3,75 − 4,79))
    return {
      sujet: 'National 2023 N · question 2.3', donnees: 'Mélange équimolaire de CH₃COOH et HCOO⁻ · pK_A1 = 4,79 (CH₃COOH/CH₃COO⁻) · pK_A2 = 3,75 (HCOOH/HCOO⁻)',
      etapes: [
        { nom: 'montage', duree: 1, motif: 'le bécher de S_A, le pH-mètre' },
        { nom: 'ajout', duree: 2, motif: 'la pipette verse S_B' },
        { nom: 'loupe', duree: 2.6, motif: 'à la loupe : les protons passent de CH₃COOH à HCOO⁻' },
        { nom: 'equilibre', duree: 2.4, motif: 'à l’équilibre : [CH₃COOH] = [HCOO⁻] et [CH₃COO⁻] = [HCOOH]' },
        { nom: 'axes', duree: 2, motif: 'deux axes des pH superposés : pK_A2 = 3,75 et pK_A1 = 4,79' },
        { nom: 'relations', duree: 2.6, motif: 'pH = pK_A1 + log(…) et pH = pK_A2 + log(…) : rapports inverses' },
        { nom: 'somme', duree: 1.6, motif: 'on additionne : 2·pH = pK_A1 + pK_A2' },
        { nom: 'resultat', duree: 1.6, motif: 'pH = ½(4,79 + 3,75) = 4,27, à mi-chemin' },
      ],
      dessiner(c, D, K) {
        melangeBase(c, D, K, { pH: () => D.commence('resultat') ? '4,27' : D.commence('ajout') ? '— —' : '3,05' });
        const cx = 352, cy = 142, r = 58;
        if (D.commence('loupe')) {
          D.ecrire(c, 'loupe');
          loupeMelange(c, D, cx, cy, r, clamp((D.p('loupe') - .2) / .7, 0, 1), null, true);
          c.repere('loupe', cx - r, cy - r, 2 * r, 2 * r, 'la loupe');
        }
        const bx = cx + r + 40, by = 194, bh = 100, bw = 38, gap = Math.max(40, (K.L - bx - 30 - 4 * bw) / 3);
        if (D.commence('equilibre')) {
          D.ecrire(c, 'equilibre');
          const k = doux(D.p('equilibre')), a = lerp(1, 1 - xe, k), b = lerp(0, xe, k), fin = D.vu('equilibre');
          barres(c, bx, by, bh, bw, gap, [
            { nom: 'CH₃COOH', v: a, coul: 'rose', lueur: fin }, { nom: 'HCOO⁻', v: a, coul: 'cyan', lueur: fin },
            { nom: 'CH₃COO⁻', v: b, coul: 'orange' }, { nom: 'HCOOH', v: b, coul: 'violet' }], 1.05, { tn: 15 });
          if (fin) { c.texte('=', bx + bw + gap / 2, by - bh * (1 - xe) / 1.05 - 6, { couleur: 'vert', taille: 24, align: 'center' }); c.texte('=', bx + 3 * bw + 2.5 * gap, by - bh * xe / 1.05 - 6, { couleur: 'vert', taille: 24, align: 'center' }); }
          c.repere('concentrations', bx - 6, by - bh - 14, K.L - bx, bh + 44, 'les concentrations à l’équilibre');
        }
        const ax0 = 300, ax1 = K.L - 30, pm = 3, pM = 6, AX = p => ax0 + (p - pm) / (pM - pm) * (ax1 - ax0), ay1 = 246, ay2 = 266;
        if (D.commence('axes')) {
          D.ecrire(c, 'axes');
          c.fleche(ax0, ay1, ax1 + 10, ay1, { couleur: 'faible', largeur: 1.6 }); c.fleche(ax0, ay2, ax1 + 10, ay2, { couleur: 'faible', largeur: 1.6 });
          c.ligne(AX(3.75), ay1 - 10, AX(3.75), ay1 + 8, { couleur: 'violet', largeur: 2.6 }); c.texte('3,75', AX(3.75) - 6, ay1 - 6, { couleur: 'violet', taille: 15, align: 'right' });
          c.ligne(AX(4.79), ay2 - 8, AX(4.79), ay2 + 10, { couleur: 'orange', largeur: 2.6 }); c.texte('4,79', AX(4.79) + 6, ay2 + 22, { couleur: 'orange', taille: 15 });
          c.texte('HCOOH | HCOO⁻', AX(3.75) + 8, ay1 - 6, { couleur: 'faible', taille: 15 });
          c.texte('CH₃COOH | CH₃COO⁻', AX(4.79) - 8, ay2 + 22, { couleur: 'faible', taille: 15, align: 'right' });
          c.texte('pH', ax1 + 6, ay2 + 20, { taille: 15, align: 'right' });
          c.repere('axes_pka', ax0, ay1 - 24, ax1 - ax0, 50, 'les deux axes des pH');
        }
        const xr = 300, yr = 318;
        if (D.commence('relations')) {
          D.ecrire(c, 'relations');
          ligne(c, xr, yr, ['pH = pK_A1 + log', ['[CH₃COO⁻]', '[CH₃COOH]']], { taille: 17 });
          ligne(c, xr + (K.L - xr) / 2, yr, ['pH = pK_A2 + log', ['[HCOO⁻]', '[HCOOH]']], { taille: 17 });
          c.repere('relations', xr - 4, yr - 30, K.L - xr, 52, 'les deux relations');
        }
        if (D.commence('somme')) { D.ecrire(c, 'somme'); c.texte('rapports inverses : les log s’annulent → 2·pH = pK_A1 + pK_A2', xr, yr + 38, { couleur: 'blanc', taille: 17, max: K.L - xr - 10 }); }
        if (D.commence('resultat')) {
          D.ecrire(c, 'resultat');
          halo(c, AX(4.27), (ay1 + ay2) / 2, 10); c.ligne(AX(4.27), ay1 - 6, AX(4.27), ay2 + 6, { couleur: 'vert', largeur: 2.6 });
          const s = 'pH = ⟦pK_A1 + pK_A2|2⟧ = ⟦4,79 + 3,75|2⟧ = 4,27', w = c.largeurTexte(s, 18) + 24, x0 = xr;
          c.texte(s, x0 + 10, 398, { couleur: 'vert', taille: 18, max: K.L - x0 - 16 }); resultat(c, x0, 370, Math.min(w, K.L - x0 - 4), 46);
          c.repere('resultat', x0, 370, w, 46, 'le pH du mélange');
        }
      },
      voir: D => D.commence('equilibre') ? 'Barres : [CH₃COOH] = [HCOO⁻] (hautes), [CH₃COO⁻] = [HCOOH] (basses).' : '',
      texte: 'National 2023 N, question 2.3 : le mélange équimolaire de S_A et S_B au pH-mètre ; la loupe montre les protons qui passent de CH₃COOH à HCOO⁻ ; à l’équilibre quatre barres : [CH₃COOH] = [HCOO⁻] et [CH₃COO⁻] = [HCOOH] ; deux axes des pH superposés (pK_A2 = 3,75 ; pK_A1 = 4,79) ; pH = pK_A1 + log([CH₃COO⁻]/[CH₃COOH]) et pH = pK_A2 + log([HCOO⁻]/[HCOOH]), rapports inverses, la somme donne pH = (pK_A1 + pK_A2)/2 = 4,27, placé à mi-chemin des deux pK_A ; le pH-mètre affiche 4,27 à la fin.',
      explication: [
        { repere: 'concentrations', texte: 'Le mélange est équimolaire : les barres vont par paires égales.' },
        { repere: 'relations', texte: 'Une relation par couple ; les deux rapports sont inverses.' },
        { repere: 'resultat', texte: 'Le pH est la moyenne des deux pK_A.' },
      ],
    };
  }

  /* ═══ 2022 N : l’acide propanoïque dans l’eau (τ ; Qr,éq) ═══ */
  function acideEauBase(c, D, K) {
    const B = { x: 66, y: 266, w: 128, h: 90 }, mesure = D.commence('mesure') ? D.p('mesure') : 0;
    if (D.commence('montage')) {
      D.ecrire(c, 'montage');
      c.direct(() => {
        const ctx = c.ctx;
        LC.agitateur(ctx, { x: B.x - 14, y: B.y + B.h + 2, w: B.w + 28, h: 24 }, 1);
        LC.becher(ctx, B, .62, LC.SOLUTIONS.incolore, 1);
        LC.barreau(ctx, B.x + B.w / 2 - 10, B.y + B.h - 8, now() * 7, 1);
        ctx.strokeStyle = '#1b1f24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(190, 214); ctx.bezierCurveTo(190, 232, 176, 236, 172, 244); ctx.stroke();
        LC.sonde(ctx, 172, 244, B.y + B.h - 10);
      });
      const ph = mesure <= 0 ? '— —' : fr(mesure < .75 ? 3.1 + (1 - mesure / .75) * 1.4 + Math.sin(now() * 13) * .05 : 3.1, 2);
      LC.phmetre(c, { x: 150, y: 140, w: 100, h: 66 }, ph, { voyant: mesure >= 1 ? 1 : .3 });
      c.texte('S_a : acide propanoïque', B.x + B.w / 2, 404, { couleur: 'blanc', taille: 16, align: 'center', max: 250 });
      c.texte('C_a = 5·10⁻² mol/L', 20, 96, { couleur: 'cyan', taille: 16, max: 250 });
      c.repere('becher', B.x - 10, B.y - 10, B.w + 20, B.h + 40, 'le bécher de S_a');
      c.repere('phmetre', 146, 136, 108, 74, 'le pH-mètre');
    }
    if (D.commence('mesure')) { D.ecrire(c, 'mesure'); if (D.vu('mesure')) c.texte('pH = 3,1', 200, 238, { couleur: 'jaune', taille: 17, align: 'center' }); }
  }
  /** La loupe : dix molécules d’acide propanoïque, UNE seule cède son proton à l’eau. */
  function loupePropanoique(c, D, cx, cy, r, f) {
    const P = [[-50, -40], [6, -52], [48, -20], [-60, 8], [-18, -6], [52, 28], [-44, 48], [10, 50]];
    loupe(c, cx, cy, r, ctx => {
      P.forEach(([dx, dy], i) => { if (i !== 4) { molecule(ctx, 'C2H5COOH', cx + dx, cy + dy, .95); LX.proton(ctx, ...site('C2H5COOH', cx + dx, cy + dy, .95), { r: 4.6, texte: false }); } });
      echange(ctx, { nom: 'C2H5COOH', x: cx - 18, y: cy - 6 }, { nom: 'H2O', x: cx + 30, y: cy + 4 }, f, .95);
    });
  }
  function vuePropanoique(mode) {
    const H = 10 ** -3.1, Ca = 5e-2;
    const communes = [
      { nom: 'montage', duree: 1.2, motif: 'le bécher de S_a sur l’agitateur, la sonde du pH-mètre plongée' },
      { nom: 'mesure', duree: 2.2, motif: 'l’afficheur se stabilise sur pH = 3,1' },
      { nom: 'loupe', duree: 3, motif: 'à la loupe : une seule molécule C₂H₅COOH sur beaucoup cède son proton à l’eau' },
    ];
    const tau = {
      sujet: 'National 2022 N · question 1.2', donnees: 'S_a : acide propanoïque C_a = 5·10⁻² mol/L · pH = 3,1',
      etapes: [...communes,
        { nom: 'xmax', duree: 1.6, motif: 'si tout l’acide réagissait : x_max = C_a·V' },
        { nom: 'xf', duree: 1.6, motif: 'ce qui a réagi : x_f = [H₃O⁺]_{éq}·V = 10^(−pH)·V' },
        { nom: 'compare', duree: 1.6, motif: 'la barre x_f comparée à la barre x_max : τ = x_f/x_max' },
        { nom: 'resultat', duree: 1.8, motif: 'τ ≈ 0,016 = 1,6 % < 1 : réaction limitée' },
      ],
    };
    const qr = {
      sujet: 'National 2022 N · question 1.3', donnees: 'S_a : acide propanoïque C_a = 5·10⁻² mol/L · pH = 3,1',
      etapes: [...communes,
        { nom: 'concentrations', duree: 2.4, motif: 'les trois concentrations à l’équilibre se remplissent' },
        { nom: 'egalites', duree: 1.6, motif: '[C₂H₅COO⁻]_{éq} = [H₃O⁺]_{éq} ; [C₂H₅COOH]_{éq} = C_a − [H₃O⁺]_{éq}' },
        { nom: 'quotient', duree: 2.2, motif: 'le quotient Qr,éq s’écrit, sans l’eau' },
        { nom: 'piege', duree: 1.2, motif: 'le piège : ni H₂O, ni C_a au dénominateur' },
        { nom: 'resultat', duree: 1.6, motif: 'Qr,éq ≈ 1,28·10⁻⁵ (sans unité)' },
      ],
    };
    const V = mode === 'tau' ? tau : qr;
    return {
      ...V,
      dessiner(c, D, K) {
        acideEauBase(c, D, K);
        const cx = 300 + Math.min(110, (K.L - 300) * .2), cy = 170, r = 88;
        if (D.commence('loupe')) {
          D.ecrire(c, 'loupe');
          loupePropanoique(c, D, cx, cy, r, clamp((D.p('loupe') - .2) / .7, 0, 1));
          c.texte('C₂H₅COOH', cx - r + 4, cy + r + 22, { couleur: 'blanc', taille: 15 });
          if (D.p('loupe') > .9) c.texte('H₃O⁺', cx + 30, cy + r + 22, { couleur: 'rose', taille: 15 });
          c.repere('loupe', cx - r, cy - r, 2 * r, 2 * r, 'la loupe : une molécule sur beaucoup a réagi');
        }
        const bx = cx + r + 40, by = mode === 'tau' ? 270 : 262, bh = mode === 'tau' ? 170 : 128;
        if (mode === 'tau') {
          if (D.commence('xmax')) { D.ecrire(c, 'xmax'); barres(c, bx, by, bh, 54, 46, [{ nom: 'x_max', v: doux(D.p('xmax')), coul: 'jaune', txt: 'C_a·V' }], 1); c.repere('xmax', bx - 6, by - bh - 24, 66, bh + 50, 'la barre x_max'); }
          if (D.commence('xf')) {
            D.ecrire(c, 'xf');
            const xx = bx + 62;
            c.direct(() => RD.barre(c, xx, by - Math.max(2.5, bh * H / Ca), 40, Math.max(2.5, bh * H / Ca), 'rose'));
            c.texte('x_f', xx + 20, by + 20, { couleur: 'rose', taille: 16, align: 'center' });
            c.direct(() => c.texte('[H₃O⁺]_{éq}·V', xx + 48, by - 4, { couleur: 'rose', taille: 15 }));
            halo(c, xx + 20, by - 2, 10, [244, 114, 182]);
            c.repere('xf', xx - 6, by - 30, 52, 56, 'la barre x_f');
          }
          if (D.commence('compare')) { D.ecrire(c, 'compare'); ligne(c, bx - 6, 330, ['τ =', ['x_f', 'x_max'], '=', ['10^{−pH}', 'C_a']], { taille: 19 }); c.repere('relation', bx - 10, 300, K.L - bx, 46, 'τ'); }
          if (D.commence('resultat')) {
            D.ecrire(c, 'resultat');
            const x0 = 290, w = ligne(c, x0 + 10, 392, ['τ =', ['10^{−3,1}', '5·10⁻²'], '≈ 0,016 = 1,6 % < 1 : réaction limitée'], { couleur: 'vert', taille: 18 });
            resultat(c, x0, 360, Math.min(K.L - x0 - 6, w + 18), 54);
            c.repere('resultat', x0, 360, w + 18, 54, 'τ');
          }
        } else {
          if (D.commence('concentrations')) {
            D.ecrire(c, 'concentrations');
            const k = doux(D.p('concentrations')), z = 20;    // les deux petites barres sont montrées 20 fois plus grandes (loupe)
            barres(c, bx, by, bh, 44, 30, [
              { nom: '[C₂H₅COOH]', v: (Ca - H) * k, coul: 'rose', txt: '' },
              { nom: '[C₂H₅COO⁻]', v: H * z * k, coul: 'cyan', txt: '' },
              { nom: '[H₃O⁺]', v: H * z * k, coul: 'orange', txt: '' }], Ca, { tn: 15 });
            c.texte('(× 20)', bx + 74 + 22 + 37, by - bh * H * z / Ca - 30, { couleur: 'faible', taille: 15, align: 'center' });
            c.repere('concentrations', bx - 6, by - bh - 14, 230, bh + 44, 'les concentrations à l’équilibre');
          }
          if (D.commence('egalites')) {
            D.ecrire(c, 'egalites');
            const yy = by - bh * H * 20 / Ca - 8; c.texte('=', bx + 74 + 22 + 37, yy - 2, { couleur: 'vert', taille: 24, align: 'center' });
            c.texte('C_a − [H₃O⁺]_{éq}', bx + 22, by - bh - 22, { couleur: 'rose', taille: 16, align: 'center' });
          }
          const xr = 290, yr = 330;
          if (D.commence('quotient')) {
            D.ecrire(c, 'quotient');
            const w = ligne(c, xr, yr, ['Q_{r,éq} =', ['[C₂H₅COO⁻]_{éq}·[H₃O⁺]_{éq}', '[C₂H₅COOH]_{éq}'], '=', ['[H₃O⁺]²_{éq}', 'C_a − [H₃O⁺]_{éq}']], { taille: 18 });
            c.repere('quotient', xr - 4, yr - 34, w + 8, 60, 'le quotient');
          }
          if (D.commence('piege')) { D.ecrire(c, 'piege'); piege(c, xr, yr + 44, 'pas de H₂O dans Q_{r} ; au dénominateur C_a − [H₃O⁺]_{éq}, pas C_a', K.L - xr - 10); }
          if (D.commence('resultat')) {
            D.ecrire(c, 'resultat');
            const s = 'Q_{r,éq} ≈ 1,28·10⁻⁵ (sans unité)', w = c.largeurTexte(s, 19) + 24, x0 = xr;
            c.texte(s, x0 + 10, 408, { couleur: 'vert', taille: 19 }); resultat(c, x0, 386, w, 32);
            c.repere('resultat', x0, 386, w, 32, 'Q_{r,éq}');
          }
        }
      },
      voir: D => D.vu('mesure') ? 'Le pH-mètre affiche 3,1.' : '',
      texte: mode === 'tau'
        ? 'National 2022 N, question 1.2 : bécher de S_a (acide propanoïque C_a = 5·10⁻² mol/L) sur agitateur, le pH-mètre se stabilise sur 3,1 ; la loupe montre qu’une seule molécule C₂H₅COOH sur beaucoup cède son proton à l’eau (H₃O⁺) ; la barre x_max = C_a·V, la toute petite barre x_f = [H₃O⁺]_{éq}·V vient se poser contre elle : τ = 10^(−pH)/C_a = 10^(−3,1)/(5·10⁻²) ≈ 0,016 = 1,6 % < 1 : réaction limitée.'
        : 'National 2022 N, question 1.3 : même bécher (pH = 3,1) ; trois barres de concentrations à l’équilibre (les deux petites montrées × 20) : [C₂H₅COO⁻]_{éq} = [H₃O⁺]_{éq} = 10^(−3,1) et [C₂H₅COOH]_{éq} = C_a − [H₃O⁺]_{éq} ; Qr,éq = [C₂H₅COO⁻]_{éq}·[H₃O⁺]_{éq}/[C₂H₅COOH]_{éq} = [H₃O⁺]²_{éq}/(C_a − [H₃O⁺]_{éq}) ≈ 1,28·10⁻⁵, sans unité ; piège : ni l’eau ni C_a seul au dénominateur.',
      explication: [
        { repere: 'phmetre', texte: 'Le pH mesuré : 3,1.' },
        { repere: 'loupe', texte: 'Très peu de molécules ont cédé leur proton.' },
        mode === 'tau' ? { repere: 'xf', texte: 'La barre x_f est minuscule devant x_max.' } : { repere: 'concentrations', texte: 'Les deux ions ont la même concentration.' },
      ],
    };
  }

  /* ═══ 2023 N, 3.6 : on ajoute 0,1 mol d’acide à l’équilibre de l’estérification ═══ */
  function vueEsterAjout() {
    const x2 = (4 - Math.sqrt(16 - 1.44)) / 6;   // 3x² − 4x + 0,12 = 0 : racine x < 0,3
    return {
      sujet: 'National 2023 N · question 3.6', donnees: 'n₀ = 0,9 mol d’acide éthanoïque + 0,9 mol de méthanol · équilibre : 0,3 | 0,3 | 0,6 | 0,6 mol · K = 4',
      etapes: [
        { nom: 'montage', duree: 1.2, motif: 'le montage à reflux : acide éthanoïque + méthanol' },
        { nom: 'evolution', duree: 4, motif: 'les quatre barres évoluent jusqu’à l’équilibre : 0,3 | 0,3 | 0,6 | 0,6 mol' },
        { nom: 'equilibre', duree: 1.2, motif: 'Qr = K = 4 : les barres ne bougent plus' },
        { nom: 'ajout', duree: 1.8, motif: 'on ajoute 0,1 mol d’acide : la barre acide monte à 0,4 mol' },
        { nom: 'qr', duree: 1.8, motif: 'Qr = 0,6²/(0,4 × 0,3) = 3 < K : sens direct' },
        { nom: 'deplacement', duree: 3, motif: 'les barres repartent dans le sens direct : avancement x supplémentaire' },
        { nom: 'limitant', duree: 1.6, motif: 'le méthanol est le réactif limitant : x_max = 0,9 mol' },
        { nom: 'resultat', duree: 1.8, motif: 'r’ ≈ 70 %' },
      ],
      dessiner(c, D, K) {
        if (D.commence('montage')) {
          D.ecrire(c, 'montage');
          c.direct(() => LC.montageReflux(c.ctx, 160, 392, { s: .74, chaud: 1, couches: [{ f: .55, col: LC.LIQUIDES.melange }], bulles: now(), agite: .4, phase: now() }));
          c.texte('acide éthanoïque + méthanol', 140, 82, { couleur: 'blanc', taille: 15, align: 'center', max: 260 });
          c.repere('montage', 40, 90, 230, 300, 'le montage à reflux');
        }
        let n = [.9, .9, 0, 0];
        if (D.commence('evolution')) { const k = doux(D.p('evolution')); n = [.9 - .6 * k, .9 - .6 * k, .6 * k, .6 * k]; }
        if (D.commence('ajout')) n[0] += .1 * doux(D.p('ajout'));
        if (D.commence('deplacement')) { const k = doux(D.p('deplacement')) * x2; n = [.4 - k, .3 - k, .6 + k, .6 + k]; }
        const bx = 296, by = 232, bh = 124, bw = 42, gap = 22;
        if (D.commence('evolution')) {
          D.ecrire(c, 'evolution');
          const lim = D.commence('limitant');
          barres(c, bx, by, bh, bw, gap, [
            { nom: 'acide', v: n[0], coul: 'rose', txt: fr(n[0], 2) }, { nom: 'méthanol', v: n[1], coul: 'cyan', txt: fr(n[1], 2), lueur: lim },
            { nom: 'ester', v: n[2], coul: 'jaune', txt: fr(n[2], 2) }, { nom: 'eau', v: n[3], coul: 'bleu', txt: fr(n[3], 2) }], 1, { tn: 16 });
          c.texte('n (mol)', bx + 2 * bw + 1.5 * gap, by - bh - 30, { couleur: 'faible', taille: 15, align: 'center' });
          if (lim) c.texte('limitant', bx + 1.5 * bw + gap, by + 38, { couleur: 'cyan', taille: 15, align: 'center' });
          c.repere('barres', bx - 6, by - bh - 24, 4 * bw + 3 * gap + 12, bh + 66, 'les quantités de matière');
        }
        const xr = bx + 4 * bw + 3 * gap + 34, xl = 296;
        const qr = D.commence('deplacement') ? (n[2] * n[3]) / (n[0] * n[1]) : D.commence('ajout') ? .36 / ((.3 + .1 * doux(D.p('ajout'))) * .3) : D.commence('evolution') ? (n[2] * n[3]) / Math.max(1e-6, n[0] * n[1]) : 0;
        if (D.commence('equilibre')) {
          D.ecrire(c, 'equilibre');
          c.direct(() => c.texte(`Qr = ${fr(qr, 2)}`, xr, 112, { couleur: qr < 3.98 ? 'orange' : 'vert', taille: 20 }));
          c.texte('K = 4', xr, 142, { couleur: 'blanc', taille: 20 });
          c.repere('qr_k', xr - 6, 88, 150, 62, 'Qr et K');
        }
        if (D.commence('ajout')) {
          D.ecrire(c, 'ajout');
          const p = D.p('ajout');
          c.direct(() => { if (p < 1) LC.pipette(c.ctx, bx + bw / 2, by - bh - 30 + 20 * p, 1 - p, LC.LIQUIDES.acide, 1); });
          c.texte('+ 0,1 mol', bx + bw / 2, by - bh - 30, { couleur: 'rose', taille: 16, align: 'center' });
        }
        if (D.commence('qr')) {
          D.ecrire(c, 'qr');
          const w = ligne(c, xr, 206, ['Qr =', ['0,6 × 0,6', '0,4 × 0,3'], '= 3 < K'], { taille: 18 });
          c.fleche(xr, 246, xr + 70, 246, { couleur: 'vert', largeur: 2.4 }); c.texte('sens direct', xr + 78, 252, { couleur: 'vert', taille: 17 });
          c.repere('qr', xr - 4, 176, Math.max(w, 180) + 8, 84, 'Qr comparé à K');
        }
        if (D.commence('deplacement')) {
          D.ecrire(c, 'deplacement');
          const w = ligne(c, xl, 318, ['4 =', ['(0,6 + x)²', '(0,4 − x)(0,3 − x)']], { taille: 18 });
          c.texte(`x ≈ ${fr(x2, 2)} mol`, xl + w + 24, 318, { couleur: 'blanc', taille: 18 });
          c.repere('equation_x', xl - 4, 290, w + 150, 50, 'l’équation en x');
        }
        if (D.commence('limitant')) { D.ecrire(c, 'limitant'); piege(c, xl, 362, 'garder la racine x < 0,3 mol ; méthanol limitant : x_max = 0,9 mol', K.L - xl - 10); }
        if (D.commence('resultat')) {
          D.ecrire(c, 'resultat');
          const w = ligne(c, xl + 10, 398, ['r’ =', ['n_ester', 'x_max'], '=', ['0,6 + x', '0,9'], '≈ 0,70 = 70 %'], { couleur: 'vert', taille: 18 });
          resultat(c, xl, 374, Math.min(K.L - xl - 4, w + 20), 46);
          c.repere('resultat', xl, 374, w + 20, 46, 'le nouveau rendement');
        }
      },
      voir: D => D.commence('evolution') ? 'Barres : acide, méthanol, ester, eau.' : '',
      texte: 'National 2023 N, question 3.6 : montage à reflux, 0,9 mol d’acide éthanoïque et 0,9 mol de méthanol ; quatre barres évoluent jusqu’à l’équilibre (0,3 | 0,3 | 0,6 | 0,6 mol), Qr = K = 4. On ajoute 0,1 mol d’acide : la barre acide monte à 0,4 mol, Qr = 0,36/(0,4 × 0,3) = 3 < K, les barres repartent dans le sens direct d’un avancement x ≈ 0,03 mol (racine x < 0,3 de 4 = (0,6 + x)²/((0,4 − x)(0,3 − x))) ; le méthanol est le réactif limitant, x_max = 0,9 mol ; r’ = (0,6 + x)/0,9 ≈ 70 %.',
      explication: [
        { repere: 'barres', texte: 'Les quantités des quatre espèces.' },
        { repere: 'qr', texte: 'Après l’ajout, Qr est plus petit que K : la réaction repart dans le sens direct.' },
        { repere: 'resultat', texte: 'Le rendement augmente un peu.' },
      ],
    };
  }

  /* ───────────────────────── Le catalogue des vues ───────────────────────── */
  Object.assign(VUES, {
    // phys_ch13_acides_bases
    aspirine_masse: () => vuePreparation({
      sujet: 'National 2019 R · question I.2.2', donnees: 'Solution S : V = 278 mL, C_A = 10⁻² mol/L (question I.2.1) · prélèvement V_A = 10 mL · M(C₉H₈O₄) = 180 g/mol',
      nomComprime: 'comprimé d’aspirine', solution: 'solution S', Vtxt: '278 mL', VAtxt: '10 mL', Cnom: 'C_A', rapport: 27.8, facteur: '× 27,8 : 2,78 mmol contre 0,10 mmol',
      piege: 'm se calcule avec V = 278 mL (toute S), pas V_A = 10 mL', relation: 'm = n·M = C_A·V·M', masse: '0,50 g', affiche: p => fr(.5 * clamp((p - .3) / .7, 0, 1), 3) + ' g',
      resultatMotif: 'm = 10⁻² × 0,278 × 180 ≈ 0,5 g', resultat: 'm = 10⁻² × 0,278 × 180 ≈ 0,5 g',
      texte: 'National 2019 R, question I.2.2 : un comprimé d’aspirine écrasé au mortier est dissous dans une fiole jaugée complétée à 278 mL (solution S, C_A = 10⁻² mol/L) ; la pipette en prélève V_A = 10 mL pour le bécher du dosage (même étiquette C_A) ; deux barres : n dans toute la fiole = C_A·V = 2,78 mmol, n prélevé = 0,10 mmol (27,8 fois moins) ; piège : V = 278 mL ; m = C_A·V·M = 10⁻² × 0,278 × 180 ≈ 0,5 g, la balance affiche 0,50 g.',
    }),
    propanoique_5ml: vuePropanoique5,
    methylamine_equation: () => vueEquationBase('2022R', '2.1'),
    methylamine_cb: () => vueEquivalenceBase('2022R', '2.3', {
      relation: 'à l’équivalence : C_b·V_b = C_a·V_aE', relationTexte: 'à l’équivalence : C_b·V_b = C_a·V_aE',
      piegeMotif: 'le piège : V_b est dans le bécher, V_aE sort de la burette', piegeTexte: 'V_b : dans le bécher ; V_aE : versé par la burette',
      resultat: 'C_b = 10⁻² mol/L', resultatMorceaux: ['C_b =', ['C_a·V_aE', 'V_b'], '= 10⁻² mol/L'] }),
    methylamine_quotient: vueRapportBase,
    melange_ph: vueMelangePH,
    trimethylamine_equation: () => vueEquationBase('2023R', '2.2'),
    trimethylamine_cb: () => vueEquivalenceBase('2023R', '2.3', { q: true,
      relation: 'à l’équivalence : C_B·V_B = C_A·V_AE', relationTexte: 'à l’équivalence : C_B·V_B = C_A·V_AE',
      piegeMotif: 'le piège : Q (10 mL) n’est pas l’équivalence', piegeTexte: '',
      resultat: 'C_B = 4·10⁻² mol/L', resultatMorceaux: ['C_B =', ['C_A·V_AE', 'V_B'], '= 4·10⁻² mol/L'] }),
    trimethylamine_rapport: vueRapportTMA,
    vitc_vbe: vueVCvbe,
    vitc_masse: () => vuePreparation({
      sujet: 'National 2024 N · partie 2, question 4', donnees: 'S_A : V_SA = 50,0 mL, C_A = 2,5·10⁻² mol/L (question 3) · prélèvement V_A = 15,0 mL · M(AH) = 176 g/mol',
      nomComprime: 'comprimé de vitamine C', solution: 'solution S_A', Vtxt: '50,0 mL', VAtxt: '15,0 mL', Cnom: 'C_A', rapport: 50 / 15, facteur: '× 3,3 : 1,25 mmol contre 0,375 mmol',
      piege: 'tout le comprimé est dans V_SA = 50,0 mL, pas dans V_A = 15,0 mL', relation: 'm = C_A·V_SA·M(AH)', masse: '220 mg', affiche: p => fr(220 * clamp((p - .3) / .7, 0, 1), 0) + ' mg',
      resultatMotif: 'm = 220 mg (sur 250 mg au départ)', resultat: 'm = 2,5·10⁻² × 50,0·10⁻³ × 176 = 0,22 g = 220 mg',
      texte: 'National 2024 N, partie 2, question 4 : le comprimé laissé à l’air, écrasé, est dissous dans une fiole jaugée de 50,0 mL (S_A, C_A = 2,5·10⁻² mol/L) ; la pipette jaugée n’en prélève que V_A = 15,0 mL pour le dosage ; deux barres : n dans toute la fiole = C_A·V_SA = 1,25 mmol, n prélevé = 0,375 mmol ; piège : le comprimé est dans les 50,0 mL ; m = C_A·V_SA·M(AH) = 2,5·10⁻² × 50,0·10⁻³ × 176 = 0,22 g = 220 mg (250 mg au départ), affiché sur la balance.',
    }),
    vitc_pka: vueVCpka,
    amine_equation: () => vueEquationBase('2024R', '2.1'),
    amine_vae: () => vueEquivalenceBase('2024R', '2.2', {
      relation: 'à l’équivalence : C_B·V_B = C_A·V_AE', relationTexte: 'à l’équivalence : C_B·V_B = C_A·V_AE',
      piegeMotif: 'le piège : l’acide est dans la burette, V_B reste fixe dans le bécher', piegeTexte: 'ici l’acide est dans la burette : V_B fixe, V_AE inconnu',
      resultat: 'V_AE = 20,0 mL', resultatMorceaux: ['V_AE =', ['C_B·V_B', 'C_A'], '= 20,0 mL'] }),
    etiquette: vueEtiquette,
    ester_vbe: vueEster,
    droite_pka: vueDroitePka,
    // phys_ch12_etat_equilibre
    propanoique_qr: () => vuePropanoique('qr'),
    esterification_ajout: vueEsterAjout,
    // phys_ch11_transformations_deux_sens
    propanoique_tau: () => vuePropanoique('tau'),
    melange_equation: vueMelangeEquation,
    droite_ca: vueDroiteCA,
  });

  /* ───────────────────────── La page ───────────────────────── */
  function page(o) {
    const q = new URLSearchParams(location.search), nom = o.vues.includes(q.get('vue')) ? q.get('vue') : o.vues[0];
    const V = VUES[nom]();
    const K = { L: 760 };
    const DER = window.Deroule({
      id: `${o.id}_${nom}`, titre: `${o.titre} : ${V.sujet}`, vues: o.vues, scene: { large: true },
      etapes: () => V.etapes,
      dessiner(c, D) {
        D.scene.cadre(41); K.L = D.scene.L;
        entete(c, K, V.sujet, V.donnees);
        V.dessiner(c, D, K);
        return c.fin();
      },
      voir: D => { const faits = V.etapes.filter(e => D.commence(e.nom)).map(e => e.motif); return (faits.length ? 'Montré : ' + faits.join(' ; ') + '. ' : 'Le tableau est vide. ') + (V.voir ? V.voir(D) : ''); },
      params: () => ({}), appliquer: () => false, schema: {},
      depart: () => V.etapes[0].motif[0].toUpperCase() + V.etapes[0].motif.slice(1) + '.',
      accueil: () => `${V.sujet} : lance la scène.`,
      messageFin: () => V.etapes[V.etapes.length - 1].motif[0].toUpperCase() + V.etapes[V.etapes.length - 1].motif.slice(1) + '.',
      texte: V.texte, explication: V.explication,
      anime: D => D.commence(V.etapes[0].nom),   // l’agitateur tourne, les gouttes tombent : on redessine
    });
    window.__nationalChimie = { DER, vue: nom };
    return DER;
  }
  window.NationalChimie = { page, VUES };
})();
