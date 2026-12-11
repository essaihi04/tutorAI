
/* Les deux couples de l’exemple A (11 décembre 2026, vue NOUVELLE pour ci_z4b_couples) : le vrai bécher d’abord — on verse
 * l’eau oxygénée dans l’iodure de potassium acidifié, le mélange incolore jaunit puis brunit (le diiode se forme) —, puis la
 * loupe : I⁻ porte un électron en trop (bleu ciel, lexique) ; il le CÈDE, H₂O₂ le CAPTE avec deux H⁺ ; les deux
 * demi-équations s’écrivent alignées sur leur flèche, les e⁻ se simplifient, l’équation bilan s’écrit dessous. */
const CP = { banc: 266, src: { x: 26, w: 64, h: 76 }, mix: { x: 118, w: 140, h: 124 }, lo: { x: 410, y: 140, r: 118 }, xA: 392 };
let MIX_T0 = null;
/** Part de la teinte finale du mélange : le diiode se forme dès que H₂O₂ est versé, la teinte monte avec le temps. */
function partMelange(D) {
  if (!D.commence('melange')) { MIX_T0 = null; return 0; }
  if (MIX_T0 == null) MIX_T0 = horloge() - (D.vu('melange') ? 2.6 : D.p('melange') * 2.6);
  const vecu = clamp01((horloge() - MIX_T0 - 1.4) / 55);
  const plancher = D.S.fait ? .85 : D.commence('bilan') ? .7 : D.commence('echange') ? .45 : D.commence('couple_2') ? .3 : D.commence('couple_1') ? .15 : .04 * lisse((D.p('melange') - .55) / .45);
  return Math.min(.92, Math.max(plancher, vecu));
}
/** Une double flèche d’équilibre ⇌ dessinée (la police n’a pas toutes les flèches), de x à x + w, à la hauteur du texte. */
function doubleFleche(c, x, y, w, t, col) {
  const h1 = y - t * .46, h2 = y - t * .2, b = t * .3;
  c.trait([[x, h1], [x + w, h1], [x + w - b, h1 - b * .7]], { couleur: col, largeur: 2 });
  c.trait([[x + w, h2], [x, h2], [x + b, h2 + b * .7]], { couleur: col, largeur: 2 });
}
/** Une équation alignée sur sa flèche (xA) : côté gauche fini à xA − 10, côté droit dès xA + w + 10 ; états physiques ajoutés. */
function eqAlignee(c, y, gauche, droite, o = {}) {
  const t = o.taille ?? 22, w = o.w ?? 42, col = o.couleur ?? 'blanc';
  let [g, d] = window.Etats ? window.Etats.cotes(gauche, droite) : [gauche, droite];
  c.texte(g, CP.xA - 10, y, { couleur: col, taille: t, align: 'right' });
  if (o.simple) c.fleche(CP.xA, y - t * .32, CP.xA + w, y - t * .32, { couleur: col, largeur: 2.2, tete: 8 });
  else doubleFleche(c, CP.xA, y, w, t, col);
  c.texte(d, CP.xA + w + 10, y, { couleur: col, taille: t });
  return { g, d, xg: CP.xA - 10, xd: CP.xA + w + 10, t };
}
function vueCouples(c, D) {
  const ctx = c.ctx, t = horloge(), { src, mix, lo } = CP, yb = CP.banc;
  const f = partMelange(D), pM = D.p('melange');
  // ── Le banc, les deux béchers étiquetés ; on verse H₂O₂ (0,05 → 0,75 de l’étape), le mélange jaunit ──
  ecrire(c, D, 'flacons', () => {
    const lev = lisse(pM / .22) * (1 - lisse((pM - .8) / .2)), verse = clamp01((pM - .22) / .5);
    const sx = lerp(src.x, mix.x - 6, lev), sy = lerp(yb - src.h, yb - mix.h - src.h + 10, lev), ang = .62 * lev;
    const nSrc = .62 * (1 - verse) + .04, nMix = .38 + .3 * verse;
    c.direct(() => {
      LR.table(ctx, 8, 280, yb, 12);
      const ysM = LC.becher(ctx, { x: mix.x, y: yb - mix.h, w: mix.w, h: mix.h }, nMix, D.commence('melange') && verse > 0 ? teinte(f) : LC.SOLUTIONS.incolore);
      if (D.vu('melange')) { ctx.save(); ctx.globalAlpha = .55; LC.barreau(ctx, mix.x + mix.w / 2, yb - 8, t * 9); ctx.restore(); }
      LR.etiquette(ctx, mix.x + mix.w / 2, yb - 36, D.commence('melange') && verse > .5 ? 'mélange' : 'KI + acide', { taille: 16 });
      // le bécher d’eau oxygénée : levé, penché, il se vide ; le filet tombe dans le mélange
      ctx.save(); ctx.translate(sx + src.w, sy); ctx.rotate(ang); ctx.translate(-src.w, 0);
      LC.becher(ctx, { x: 0, y: 0, w: src.w, h: src.h }, nSrc, LC.SOLUTIONS.incolore);
      LR.etiquette(ctx, src.w / 2, src.h * .62, 'H₂O₂', { taille: 15 });
      ctx.restore();
      if (verse > 0 && verse < 1) LC.filet(ctx, sx + src.w + 4, sy + 6, ysM, LC.SOLUTIONS.incolore);
    });
    encre(c, D, 8, yb - mix.h - src.h, 280, yb + 12);
    c.repere('flacons', 10, yb - mix.h - 10, 266, mix.h + 22, 'les deux béchers : H₂O₂ et KI + acide (incolores)');
  });
  ecrire(c, D, 'general', () => {
    c.texte('Ox + n e⁻', 640, 56, { couleur: 'jaune', taille: 24, align: 'right' });
    doubleFleche(c, 648, 56, 38, 24, 'jaune');
    c.texte('Red', 694, 56, { couleur: 'jaune', taille: 24 });
    c.repere('general', 540, 28, 210, 40, 'un couple : Ox + n e⁻ ⇌ Red');
  });
  // ── La loupe sur le mélange ──
  const pE = D.p('echange'), pC = D.p('capte'), pD = D.p('cede');
  const wob = k => [2.5 * Math.sin(t * 1.4 + k * 1.7), 2.5 * Math.cos(t * 1.2 + k * 2.3)];
  const POS = { h2o2: [lo.x - 58, lo.y - 18], hp1: [lo.x - 78, lo.y + 46], hp2: [lo.x - 34, lo.y + 62], i1: [lo.x + 48, lo.y - 46], i2: [lo.x + 62, lo.y + 30] };
  ecrire(c, D, 'melange', () => {
    const a = lisse((pM - .5) / .5);
    c.direct(() => {
      ctx.save(); ctx.globalAlpha = a;
      // les traits de la loupe, du mélange vers la lentille
      ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.2; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(mix.x + mix.w - 30, yb - 70); ctx.lineTo(lo.x - lo.r * .82, lo.y - lo.r * .57); ctx.moveTo(mix.x + mix.w - 30, yb - 46); ctx.lineTo(lo.x - lo.r * .7, lo.y + lo.r * .71); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(mix.x + mix.w - 30, yb - 58, 13, 0, 7); ctx.fill();
      const tt = teinte(f); RD.lentille(ctx, lo.x, lo.y, lo.r, [Math.min(255, tt[0] + 20), Math.min(255, tt[1] + 20), Math.min(255, tt[2] + 20)]);
      ctx.save(); ctx.beginPath(); ctx.arc(lo.x, lo.y, lo.r - 3, 0, 7); ctx.clip();
      // halos : H₂O₂ (capte), les I⁻ (cède)
      if (D.commence('capte') && !D.commence('echange')) LR.halo(ctx, POS.h2o2[0], POS.h2o2[1], 40, [96, 200, 250], .6 + .4 * Math.sin(t * 4));
      if (D.commence('cede') && !D.commence('echange')) { LR.halo(ctx, POS.i1[0], POS.i1[1], 34, [250, 204, 21], .6 + .4 * Math.sin(t * 4)); LR.halo(ctx, POS.i2[0], POS.i2[1], 34, [250, 204, 21], .6 + .4 * Math.sin(t * 4)); }
      const fin = D.vu('echange'), part = pE;
      // côté I⁻ : les électrons partent (0,1 → 0,6), les deux I se rapprochent en I₂ (0,55 → 1)
      const rap = lisse((part - .55) / .45), I2c = [lo.x + 58, lo.y - 6];
      const iA = [lerp(POS.i1[0], I2c[0] - 12, rap), lerp(POS.i1[1], I2c[1], rap)], iB = [lerp(POS.i2[0], I2c[0] + 12, rap), lerp(POS.i2[1], I2c[1], rap)];
      if (fin) RD.molecule(ctx, 'I2', I2c[0] + wob(1)[0], I2c[1] + wob(1)[1], 2.3);
      else { RD.atome(ctx, iA[0] + wob(1)[0], iA[1] + wob(1)[1], 17, 'I'); RD.atome(ctx, iB[0] + wob(2)[0], iB[1] + wob(2)[1], 17, 'I'); }
      // côté H₂O₂ : H₂O₂ + 2 H⁺ + 2 e⁻ → 2 H₂O (0,6 → 1)
      const forme = lisse((part - .62) / .38);
      if (!fin) { RD.molecule(ctx, 'H2O2', POS.h2o2[0] + wob(3)[0], POS.h2o2[1] + wob(3)[1], 2.9, 0, 1 - forme); proton(ctx, lerp(POS.hp1[0], POS.h2o2[0] - 20, forme), lerp(POS.hp1[1], POS.h2o2[1], forme), 11, 1 - forme); proton(ctx, lerp(POS.hp2[0], POS.h2o2[0] + 20, forme), lerp(POS.hp2[1], POS.h2o2[1], forme), 11, 1 - forme); }
      if (forme > 0) { RD.molecule(ctx, 'H2O', lo.x - 78 + wob(4)[0], lo.y - 26 + wob(4)[1], 2.9, 0, forme); RD.molecule(ctx, 'H2O', lo.x - 40 + wob(5)[0], lo.y + 36 + wob(5)[1], 2.9, 0, forme); }
      if (part > .52 && part < .8) { RD.choc(ctx, POS.h2o2[0], POS.h2o2[1], 22, 1 - Math.abs(part - .64) / .16); RD.choc(ctx, I2c[0], I2c[1], 18, 1 - Math.abs(part - .64) / .16); }
      // les deux électrons : sur les I⁻, puis en vol vers H₂O₂ (arc au-dessus), puis absorbés
      const vol = lisse((part - .1) / .5);
      [[iA, 0], [iB, 1]].forEach(([io, k]) => {
        if (fin || part > .66) return;
        const dep = [io[0] + 15 + wob(k)[0], io[1] - 15 + wob(k)[1]], arr = [POS.h2o2[0] + (k ? 18 : -6), POS.h2o2[1] - 8 + k * 14];
        const x = lerp(dep[0], arr[0], vol), y = lerp(dep[1], arr[1], vol) - Math.sin(vol * Math.PI) * 52;
        if (vol > 0 && vol < 1) LR.halo(ctx, x, y, 18, [96, 200, 250], .8);
        LX.electron(ctx, x, y, { r: 9, alpha: 1 - lisse((part - .6) / .06) });
      });
      ctx.restore();
      P.loupeCadre(ctx, lo.x, lo.y, lo.r, Math.PI * .26);
      ctx.restore();
    });
    encre(c, D, lo.x - lo.r - 6, lo.y - lo.r - 6, lo.x + lo.r + 6, lo.y + lo.r + 6);
    c.repere('becher', mix.x - 6, yb - mix.h - 8, mix.w + 12, mix.h + 20, 'le mélange : il jaunit puis brunit (le diiode se forme)');
    c.repere('loupe', lo.x - lo.r, lo.y - lo.r, 2 * lo.r, 2 * lo.r, 'la loupe : H₂O₂, les H⁺ et les I⁻ (avec leur électron en trop)');
  });
  // Les noms dans la loupe : écrits à la craie, à côté des molécules (avant/après l’échange).
  if (D.commence('melange') && D.p('melange') > .5) {
    const fin = D.vu('echange');
    c.direct(() => {
      if (!fin) { c.texte('H₂O₂', POS.h2o2[0], POS.h2o2[1] - 26, { couleur: 'blanc', taille: 17, align: 'center' }); c.texte('H⁺', POS.hp2[0] + 24, POS.hp2[1] + 24, { couleur: 'rose', taille: 17, align: 'center' }); c.texte('I⁻', lo.x + 92, lo.y - 50, { couleur: 'blanc', taille: 17, align: 'center' }); c.texte('I⁻', lo.x + 98, lo.y + 36, { couleur: 'blanc', taille: 17, align: 'center' }); }
      else { c.texte('I₂', lo.x + 58, lo.y + 32, { couleur: 'orange', taille: 18, align: 'center' }); c.texte('2 H₂O', lo.x - 56, lo.y + 84, { couleur: 'blanc', taille: 17, align: 'center' }); }
    });
  }
  ecrire(c, D, 'couple_1', () => {
    c.texte('H₂O₂/H₂O', 548, 112, { couleur: 'blanc', taille: 22 });
    c.repere('couple_1', 540, 90, 210, 54, 'le couple H₂O₂/H₂O');
  });
  ecrire(c, D, 'capte', () => {
    c.texte('H₂O₂ : oxydant, capte e⁻', 548, 140, { couleur: 'cyan', taille: 17, max: 208 });
    c.repere('capte', POS.h2o2[0] - 36, POS.h2o2[1] - 34, 72, 64, 'H₂O₂, l’oxydant : il capte les électrons');
  });
  let L1 = null, L2 = null;
  ecrire(c, D, 'demi_1', () => {
    L1 = eqAlignee(c, 318, 'H₂O₂ + 2H⁺ + 2e⁻', '2H₂O', { taille: 22 });
    c.repere('demi_1', 40, 292, 700, 34, 'H₂O₂ + 2H⁺ + 2e⁻ ⇌ 2H₂O');
  });
  ecrire(c, D, 'couple_2', () => {
    c.texte('I₂/I⁻', 548, 188, { couleur: 'blanc', taille: 22 });
    c.repere('couple_2', 540, 166, 210, 54, 'le couple I₂/I⁻');
  });
  ecrire(c, D, 'cede', () => {
    c.texte('I⁻ : réducteur, cède e⁻', 548, 216, { couleur: 'jaune', taille: 17, max: 208 });
    c.repere('cede', lo.x + 20, lo.y - 70, 80, 130, 'les ions iodure, le réducteur : ils cèdent leur électron');
  });
  ecrire(c, D, 'demi_2', () => {
    L2 = eqAlignee(c, 356, '2I⁻', 'I₂ + 2e⁻', { taille: 22 });
    c.repere('demi_2', 40, 330, 700, 34, '2I⁻ ⇌ I₂ + 2e⁻');
  });
  ecrire(c, D, 'echange', () => {
    c.texte('2 e⁻', lo.x + 2, lo.y - lo.r + 30, { couleur: 'cyan', taille: 18, align: 'center' });
    c.repere('echange', lo.x - lo.r, lo.y - lo.r, 2 * lo.r, 2 * lo.r, 'l’échange : les 2 électrons passent des I⁻ à H₂O₂');
  });
  ecrire(c, D, 'somme', () => {
    c.ligne(120, 370, 680, 370, { couleur: 'blanc', largeur: 1.8 });
    c.texte('+', 104, 356, { couleur: 'blanc', taille: 24, align: 'center' });
    // les électrons se simplifient : barrés (rose, le piège évité) sur les deux lignes
    if (L1 && L2) {
      const w = c.largeurTexte('2e⁻', 22), x1 = L1.xg - w, x2 = L2.xd + c.largeurTexte(L2.d, 22) - w;
      for (const [x, y] of [[x1, 318], [x2, 356]]) c.ligne(x - 2, y + 4, x + w + 2, y - 20, { couleur: 'rose', largeur: 2.4 });
    }
    c.repere('somme', 90, 296, 600, 80, 'la somme : 2 e⁻ captés, 2 e⁻ cédés, ils se simplifient');
  });
  ecrire(c, D, 'bilan', () => {
    eqAlignee(c, 404, 'H₂O₂ + 2I⁻ + 2H⁺', 'I₂ + 2H₂O', { taille: 23, couleur: 'vert', simple: true });
    c.repere('bilan', 40, 378, 700, 36, 'l’équation bilan : H₂O₂ + 2I⁻ + 2H⁺ → I₂ + 2H₂O');
  });
}
