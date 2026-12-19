/*
 * Commun aux simulations du cours « Classification périodique des éléments chimiques » (Tronc Commun sciences, option
 * française, chimie), 18 décembre 2026. Suite directe du cours « Modèle de l’atome » : il en reprend le moteur
 * (window.Atome de chimie/tc_atome-tableau/commun.js : scène 760 × 420, simulation à moments, play_until, ?vierge=1,
 * comptage en allumant) et les objets du lexique commun (shared/lexique/lexique.js) :
 *   proton = bille rose « + », neutron = bille grise, électron = bille bleu ciel, couche K, L, M = anneau bleu pâle (jaune
 *   allumée), ion = anneau pointillé (rose cation, bleu ciel anion), CASE D’UN ÉLÉMENT = tuile claire teintée par sa
 *   famille (Lexique.caseElement, fiche docs/lexique-visuel/case-element.md).
 *
 * window.Classif :
 *   EL[Z] = [symbole, nom, masse atomique arrondie] ; place(Z) → { p : période, g : groupe } (tableau simplifié, Z ≤ 18
 *   et K, Ca, Br) ; ROM : I … VIII ; rep(n) : [K, L, M] ;
 *   geoGrille(x, y, w, h) : la grille simplifiée 3 × 8 → { cell(p, g), entete(g), ligne(p), x, y, w, h } ;
 *   grille(c, S, G, o)    : la grille à la craie (en-têtes I … VIII en jaune, périodes 1 … 3, cases vides pointillées,
 *                           ligne / colonne / case allumées) ;
 *   tuile(c, G, Z, o)     : la case d’un élément posée dans sa cellule (Lexique.caseElement) ;
 *   atome(c, cx, cy, Z, o): l’atome en couches (noyau, couches K L M, électrons sur leurs places), avec le remplissage
 *                           animé, les couches comptées, les électrons externes comptés (numéro à la craie à côté),
 *                           l’électron qui part (cation) ou qui arrive (anion), la couche saturée en vert ;
 *   colonne(c, S, sc, x, y, w, lignes, o) : la colonne d’écriture (une ligne par moment ; dans le petit cadre du
 *                           téléphone, seulement la dernière ligne atteinte, en grand).
 */
(function () {
  'use strict';
  const A = window.Atome, Lx = () => window.Lexique, TAU = Math.PI * 2;
  const EL = {
    1: ['H', 'hydrogène', 1], 2: ['He', 'hélium', 4], 3: ['Li', 'lithium', 7], 4: ['Be', 'béryllium', 9], 5: ['B', 'bore', 11],
    6: ['C', 'carbone', 12], 7: ['N', 'azote', 14], 8: ['O', 'oxygène', 16], 9: ['F', 'fluor', 19], 10: ['Ne', 'néon', 20],
    11: ['Na', 'sodium', 23], 12: ['Mg', 'magnésium', 24], 13: ['Al', 'aluminium', 27], 14: ['Si', 'silicium', 28],
    15: ['P', 'phosphore', 31], 16: ['S', 'soufre', 32], 17: ['Cl', 'chlore', 35], 18: ['Ar', 'argon', 40],
    19: ['K', 'potassium', 39], 20: ['Ca', 'calcium', 40], 32: ['Ge', 'germanium', 73], 35: ['Br', 'brome', 80],
  };
  const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  const NOMS = ['K', 'L', 'M'], CAP = [2, 8, 8];
  const rep = n => Lx().repartition(n);
  function place(Z) {
    if (Z === 2) return { p: 1, g: 8 };
    if (Z === 19) return { p: 4, g: 1 };
    if (Z === 20) return { p: 4, g: 2 };
    if (Z === 35) return { p: 4, g: 7 };
    const r = rep(Z); return { p: r.length, g: r[r.length - 1] };
  }
  const neutrons = Z => Math.max(0, (EL[Z] ? EL[Z][2] : 2 * Z) - Z);
  const doux = A.doux;
  const entre = (S, nom, d = 1) => A.avant(S, nom, d);

  /* ── La grille simplifiée (3 périodes × 8 groupes) ── */
  function geoGrille(x, y, w, h, o = {}) {
    const nl = o.lignes || 3, lw = o.lw ?? Math.max(28, w * .055), hh = o.hh ?? Math.max(26, h * .14);
    const cw = (w - lw) / 8, ch = (h - hh) / nl;
    return {
      x, y, w, h, lw, hh, cw, ch, nl,
      cell: (p, g) => ({ x: x + lw + (g - 1) * cw, y: y + hh + (p - 1) * ch, w: cw, h: ch }),
      entete: g => ({ x: x + lw + (g - 1) * cw, y, w: cw, h: hh }),
      ligne: p => ({ x: x + lw, y: y + hh + (p - 1) * ch, w: 8 * cw, h: ch }),
      colonne: g => ({ x: x + lw + (g - 1) * cw, y: y + hh, w: cw, h: nl * ch }),
    };
  }
  /** La grille : o.entetes (I … VIII), o.periodes (1 … 3), o.vides (cases vides pointillées), o.ligneVive (p),
   *  o.colonneVive (g), o.caseVive ([p, g]), o.taille (des en-têtes). Déclare les repères grille, ligne_p, col_g. */
  function grille(c, S, G, o = {}) {
    const t = o.taille || Math.min(24, G.hh * .8);
    if (o.vides !== false) c.direct(() => {
      for (let p = 1; p <= G.nl; p++) for (let g = 1; g <= 8; g++) {
        const q = G.cell(p, g); Lx().caseElement(c.ctx, q.x + 3, q.y + 3, q.w - 6, q.h - 6, { vide: true });
      }
    });
    if (o.ligneVive) { const q = G.ligne(o.ligneVive); A.lueur(c, q.x - G.lw + 2, q.y + 1, q.w + G.lw - 2, q.h - 2, { vive: true }); }
    if (o.colonneVive) [].concat(o.colonneVive).forEach(g => { const q = G.colonne(g); A.lueur(c, q.x + 1, q.y - G.hh + 2, q.w - 2, q.h + G.hh - 2, { vive: true }); });
    if (o.entetes !== false) for (let g = 1; g <= 8; g++) {
      const q = G.entete(g); c.texte(ROM[g - 1], q.x + q.w / 2, q.y + q.h * .78, { couleur: 'jaune', taille: t, align: 'center', gras: true, duree: .05 });
    }
    if (o.periodes !== false) for (let p = 1; p <= G.nl; p++) {
      const q = G.ligne(p); c.texte(String(p), G.x + G.lw * .45, q.y + q.h / 2 + t * .35, { couleur: 'jaune', taille: t, align: 'center', gras: true, duree: .05 });
    }
    c.repere('grille', G.x, G.y, G.w, G.h, 'le tableau simplifié');
    for (let p = 1; p <= G.nl; p++) { const q = G.ligne(p); c.repere('ligne_' + p, q.x - G.lw, q.y, q.w + G.lw, q.h, 'la période ' + p); }
    for (let g = 1; g <= 8; g++) { const q = G.colonne(g); c.repere('col_' + g, q.x, q.y - G.hh, q.w, q.h + G.hh, 'le groupe ' + ROM[g - 1]); }
  }
  /** La case de l’élément Z dans la grille G (o.p, o.g : une autre cellule ; o.dx, o.dy : décalage ; o.alpha, o.vive,
   *  o.nom, o.struct, o.inconnu, o.petit : pas de Z ; o.k : échelle). */
  function tuile(c, G, Z, o = {}) {
    const pl = place(Z), q = G.cell(o.p ?? pl.p, o.g ?? pl.g), m = Math.max(2, q.w * .05), k = o.k ?? 1;
    const w = (q.w - 2 * m) * k, h = (q.h - 2 * m) * k, x = q.x + m + (q.w - 2 * m - w) / 2 + (o.dx || 0), y = q.y + m + (q.h - 2 * m - h) / 2 + (o.dy || 0);
    const e = EL[Z] || ['?', '', 0];
    c.direct(() => Lx().caseElement(c.ctx, x, y, w, h, {
      Z: o.sansZ ? null : Z, sym: e[0], nom: o.nom ? e[1] : null, struct: o.struct ? A.structure(Z) : null, alpha: o.alpha, vive: o.vive,
      inconnu: o.inconnu, famille: o.famille, tailleZ: o.tailleZ ?? Math.max(13, Math.round(Math.min(w, h) * .27)), tailleSym: o.tailleSym, tailleNom: o.tailleNom,
    }));
    return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
  }

  /* ── L’atome en couches ──
   * o : ne (électrons, défaut Z), R (rayon de la couche externe), Rs (rayons), rn (bille du noyau), re (électron),
   *     nC (couches dessinées, défaut : celles qui sont occupées), remplir { t0, dt } (les électrons tombent un à un dans
   *     l’ordre K, L, M à partir de S.t = t0, dt s chacun), S (la simulation, pour remplir), couchesLit (k couches
   *     comptées : allumées, numéro à la craie), extLit (k électrons externes comptés : halo + numéro à la craie),
   *     sat (les couches saturées cernées de vert), extVive (la couche externe allumée), part (0..1 : l’électron externe
   *     — ou o.nPart électrons — s’en va vers le haut à droite), arrive (0..1 : un électron arrive sur la couche externe),
   *     charge (anneau de l’ion, avec son alpha chargeAlpha), lettres (K, L, M écrits), alpha.
   * Renvoie { Rs, elec : [{x, y, i}], ext : indices de la couche externe, R }.
   */
  function atome(c, cx, cy, Z, o = {}) {
    const ne = o.ne ?? Z, r = rep(Math.max(1, ne)), nC = o.nC ?? (ne === 0 ? 1 : r.length);
    const R = o.R || 90, Rs = o.Rs || Array.from({ length: nC }, (_, i) => R * (i + 1 + (nC === 1 ? .2 : 0)) / (nC + (nC === 1 ? .2 : 0)));
    const re = o.re || Math.max(6, Math.min(10, R / 10)), a = o.alpha ?? 1, S = o.S;
    const elec = [];
    r.forEach((n, i) => { if (i < nC) Lx().placesCouche(cx, cy, Rs[i], CAP[i]).slice(0, n).forEach((p, k) => elec.push({ x: p.x, y: p.y, i, k })); });
    const iExt = Math.min(nC, r.length) - 1, ext = elec.map((e, j) => j).filter(j => elec[j].i === iExt);
    const lit = o.couchesLit || 0;
    c.direct(() => {
      const g = c.ctx; g.save(); g.globalAlpha *= a;
      for (let i = 0; i < nC; i++) {
        const sature = o.sat && r[i] === CAP[i] && elec.filter(e => e.i === i).length === CAP[i] && (!o.remplir || !S || remplis(S, o.remplir, elec.length) >= elec.filter(e => e.i <= i).length);
        Lx().couche(g, cx, cy, Rs[i], { vive: (i < lit) || (o.extVive && i === iExt) });
        if (sature) { g.save(); g.strokeStyle = 'rgba(74,222,128,.6)'; g.lineWidth = Math.max(5, re * .8); g.beginPath(); g.arc(cx, cy, Rs[i], 0, TAU); g.stroke(); g.restore(); }
        Lx().placesCouche(cx, cy, Rs[i], CAP[i]).forEach(p => Lx().placeVide(g, p.x, p.y, re + 1, .35 * a));
      }
      Lx().noyau(g, cx, cy, Math.min(Z, 20), Math.min(neutrons(Z), 22), { r: o.rn || Math.max(2.6, Math.min(4.2, R / 26)), alpha: a });
      const nVus = o.remplir && S ? remplis(S, o.remplir, elec.length) : elec.length;
      elec.forEach((e, j) => {
        let x = e.x, y = e.y, al = 1;
        if (o.remplir && S) {
          const t0 = o.remplir.t0 + j * o.remplir.dt, u = S.t <= 0 ? 1 : Math.max(0, Math.min(1, (S.t - t0) / Math.max(.15, o.remplir.dt * 1.4)));
          if (u <= 0) return; y = e.y - (1 - doux(u)) * 70; al = Math.min(1, u * 2);
        }
        const nPart = o.nPart || 1, part = o.part && ext.slice(-nPart).includes(j) ? o.part : 0;
        if (part > 0) { const d = doux(part); x += (cx + Rs[iExt] * 1.9 - e.x) * d + 40 * d; y += (cy - Rs[iExt] * 1.5 - e.y) * d - 20 * d; al = 1 - Math.max(0, (part - .7) / .3); }
        const k = o.extLit ? ext.indexOf(j) : -1, litE = k >= 0 && k < o.extLit;
        if (litE) Lx().allume(g, x, y, re * 1.7, k === o.extLit - 1);
        if (al > 0) Lx().electron(g, x, y, { r: re, alpha: al * a });
      });
      if (o.arrive != null && o.arrive > 0 && iExt >= 0) {
        const libre = Lx().placesCouche(cx, cy, Rs[iExt], CAP[iExt])[r[iExt]];
        if (libre) { const d = doux(o.arrive), x0 = cx + Rs[iExt] * 2.1, y0 = cy - Rs[iExt] * 1.6; const x = x0 + (libre.x - x0) * d, y = y0 + (libre.y - y0) * d; if (o.arrive >= 1) Lx().allume(g, x, y, re * 1.6, false); Lx().electron(g, x, y, { r: re, alpha: a }); }
      }
      if (o.charge) Lx().charge(g, cx, cy, Rs[Rs.length - 1] + re + 9, o.charge, { alpha: (o.chargeAlpha ?? 1) * a, taille: o.tailleCharge || 26 });
      g.restore();
      void nVus;
    });
    // numéros des couches comptées et des électrons externes comptés : à la craie (le kit les garde lisibles)
    const tN = o.tailleNum || 20;
    for (let i = 0; i < Math.min(lit, nC); i++) {
      const an = -Math.PI * .25; c.texte(String(i + 1), cx + Rs[i] * Math.cos(an) + 9, cy + Rs[i] * Math.sin(an) - 1, { couleur: 'jaune', taille: tN, gras: true, align: 'center', duree: .05 });
    }
    if (o.lettres !== false && !lit) for (let i = 0; i < nC; i++) {
      const an = -Math.PI * .25; c.texte(NOMS[i], cx + Rs[i] * Math.cos(an) + 8, cy + Rs[i] * Math.sin(an) - 2, { couleur: 'faible', taille: o.tailleLettre || 18, gras: true, duree: .05 });
    }
    if (o.extLit) ext.slice(0, o.extLit).forEach((j, k) => {
      const e = elec[j], dx = e.x - cx, dy = e.y - cy, d = Math.hypot(dx, dy) || 1;
      c.texte(String(k + 1), e.x + dx / d * (re + 13), e.y + dy / d * (re + 13) + tN * .35, { couleur: 'jaune', taille: tN, gras: true, align: 'center', duree: .05 });
    });
    return { Rs, elec, ext, R: Rs[Rs.length - 1], re };
  }
  function remplis(S, rp, n) { if (S.t <= 0) return n; return Math.max(0, Math.min(n, Math.floor((S.t - rp.t0) / rp.dt) + 1)); }

  /* ── La colonne d’écriture ──
   * lignes : [{ m : moment, t : texte, coul, cadre (encadré vert : résultat), concl (cachée tant que conclusions = false), tp (texte court du téléphone),
   *            taille }] ; o : pas (interligne), taille, yPetit, tPetit, repere (préfixe). */
  function colonne(c, S, sc, x, y, w, lignes, o = {}) {
    const vis = l => (S.t <= 0 || S.a(l.m)) && (!l.concl || S.conclusions);
    if (sc.petit && o.petit !== false) {
      const der = [...lignes].reverse().find(vis);
      if (!der) return;
      const tp = o.tPetit || 28, ls = A.lignes(c, der.tp || der.t, w - 10, tp), y0 = o.yPetit ?? y;
      if (der.cadre) c.rect(x - 8, y0 - tp - 4, w, ls.length * (tp + 10) + 12, { couleur: 'vert', fond: 'vert', fondAlpha: .1, largeur: 1.8, duree: .15 });
      if (S.ecrit(c, der.m) || S.t <= 0) ls.forEach((s, i) => c.texte(s, x, y0 + i * (tp + 10), { couleur: der.coul || 'blanc', taille: tp, gras: true, max: w - 10 }));
      c.repere(der.m + '_txt', x - 8, y0 - tp - 4, w, ls.length * (tp + 10) + 12, der.tp || der.t);
      return;
    }
    const t = o.taille || 22, pas = o.pas || t * 1.55;
    let yy = y;
    lignes.forEach(l => {
      if (!vis(l)) return;
      const tl = l.taille || t, ls = A.lignes(c, l.t, w - 12, tl), h = ls.length * pas;
      if (S.ecrit(c, l.m) || S.t <= 0) {
        if (l.cadre) c.rect(x - 8, yy - tl - 2, w, h + 6, { couleur: 'vert', fond: 'vert', fondAlpha: .1, largeur: 1.8, duree: .15 });
        ls.forEach((s, i) => c.texte(s, x, yy + i * pas, { couleur: l.coul || 'blanc', taille: tl, gras: true, max: w - 12 }));
      }
      c.repere(l.m + '_txt', x - 8, yy - tl - 2, w, h + 6, l.t);
      yy += h + (l.cadre ? 10 : 4);
    });
  }

  /* ── Objets de laboratoire du cours (peints) ── */
  /** Un bocal de gaz à large col (verre, reflets), rempli de dioxygène : (x, y) = coin haut gauche. */
  function bocal(ctx, x, y, w, h, o = {}) {
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + w / 2 + 3, y + h + 4, w * .55, 6, 0, 0, TAU); ctx.fill();
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(190,225,245,.20)'); g.addColorStop(.5, 'rgba(190,225,245,.07)'); g.addColorStop(1, 'rgba(190,225,245,.22)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, [4, 4, 12, 12]); ctx.fill();
    if (o.lueur) { const gl = ctx.createRadialGradient(x + w / 2, y + h * .55, 4, x + w / 2, y + h * .55, w * .9); gl.addColorStop(0, `rgba(${o.lueur},${.45 * (o.k ?? 1)})`); gl.addColorStop(1, `rgba(${o.lueur},0)`); ctx.fillStyle = gl; ctx.fillRect(x, y, w, h); }
    ctx.strokeStyle = 'rgba(225,240,252,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y, w, h, [4, 4, 12, 12]); ctx.stroke();
    ctx.fillStyle = 'rgba(203,213,225,.9)'; ctx.fillRect(x - 6, y - 7, w + 12, 8);   // le couvercle de verre
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 8, y + 14); ctx.lineTo(x + 8, y + h - 14); ctx.stroke();
    ctx.restore();
  }
  /** La cuillère à combustion (tige, petite coupelle) qui plonge dans le bocal ; o.morceau : couleur du métal, o.flamme
   *  [r, g, b] et o.t : la flamme colorée qui danse. (x, yCoupelle) = la coupelle. */
  function cuillere(ctx, x, yC, o = {}) {
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
    ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, yC - 4); ctx.lineTo(x, yC - (o.tige || 150)); ctx.stroke();
    ctx.fillStyle = '#d1d5db'; ctx.fillRect(x - 18, yC - (o.tige || 150) + 30, 36, 5);   // le disque qui ferme le bocal
    if (o.flamme) {
      const t = o.t || 0, k = o.k ?? 1, [r, gg, b] = o.flamme;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [s, al] of [[1, .55], [.65, .8], [.35, .95]]) {
        const hh = 46 * s * k * (1 + .1 * Math.sin(t * 11 + s * 4)), ww = 16 * s * k;
        const gr = ctx.createRadialGradient(x, yC - hh * .35, 1, x, yC - hh * .4, hh * .8);
        gr.addColorStop(0, `rgba(255,255,240,${al})`); gr.addColorStop(.35, `rgba(${r},${gg},${b},${al})`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
        ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - ww, yC - 2); ctx.quadraticCurveTo(x - ww * 1.2, yC - hh * .55, x + Math.sin(t * 8) * ww * .3, yC - hh);
        ctx.quadraticCurveTo(x + ww * 1.2, yC - hh * .55, x + ww, yC - 2); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    ctx.fillStyle = '#6b7280'; ctx.beginPath(); ctx.ellipse(x, yC, 13, 6, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#9ca3af'; ctx.beginPath(); ctx.ellipse(x, yC, 13, 4, 0, 0, TAU); ctx.fill();
    if (o.morceau) { ctx.fillStyle = o.morceau; ctx.beginPath(); ctx.ellipse(x, yC - 3, 7, 4, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  /** Un morceau de sodium sur une soucoupe, et le couteau qui le coupe (k : 0 → 1) : la coupe brille comme du métal. */
  function sodium(ctx, x, y, w, k = 0, o = {}) {
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 4, y + 26, w * .75, 10, 0, 0, TAU); ctx.fill();
    const gs = ctx.createLinearGradient(0, y + 10, 0, y + 30); gs.addColorStop(0, '#f8fafc'); gs.addColorStop(1, '#94a3b8');
    ctx.fillStyle = gs; ctx.beginPath(); ctx.ellipse(x, y + 20, w * .7, 11, 0, 0, TAU); ctx.fill();   // la soucoupe
    const gx = ctx.createLinearGradient(x - w / 2, y - 22, x + w / 2, y + 14); gx.addColorStop(0, '#d6d3c4'); gx.addColorStop(1, '#8b8676');
    const coupe = x - w * .5 + w * .55;
    ctx.fillStyle = gx; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 18, w, 32, 6); ctx.fill();   // le bloc de sodium (terne)
    if (k > .5) {   // la coupe fraîche : brillante, argentée
      const u = Math.min(1, (k - .5) / .5), gb = ctx.createLinearGradient(coupe - 6, 0, coupe + 6, 0); gb.addColorStop(0, '#e2e8f0'); gb.addColorStop(.5, '#ffffff'); gb.addColorStop(1, '#cbd5e1');
      ctx.globalAlpha *= .4 + .6 * u; ctx.fillStyle = gb; ctx.fillRect(coupe - 5, y - 18, 10, 32); ctx.globalAlpha /= (.4 + .6 * u);
    }
    // le couteau : il descend dans le bloc
    const yl = y - 60 + Math.min(1, k * 1.6) * 54;
    ctx.fillStyle = '#e5e7eb'; ctx.beginPath(); ctx.moveTo(coupe - 3, yl - 40); ctx.lineTo(coupe + 4, yl - 40); ctx.lineTo(coupe + 4, yl + 8); ctx.lineTo(coupe - 3, yl); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7c2d12'; ctx.beginPath(); ctx.roundRect(coupe - 5, yl - 82, 11, 44, 3); ctx.fill();
    ctx.restore();
  }

  window.Classif = { EL, ROM, NOMS, CAP, rep, place, neutrons, geoGrille, grille, tuile, atome, colonne, bocal, cuillere, sodium, entre, remplis };
})();
