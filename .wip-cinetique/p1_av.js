/* ── Le labo réel (11 décembre 2026, « plus de réalisme ») ─────────────────────────────────────────────────────────────
 * Sous le tableau, la paillasse de l’exemple A : le bécher d’eau oxygénée H₂O₂ et le bécher d’iodure de potassium acidifié
 * (étiquetés, incolores). On verse : le mélange (x = 0), puis il jaunit (x avance), puis il est brun (x = x_max). Les
 * quantités partent du bécher et VOLENT vers leurs cases (LaboReel.envol) ; la craie écrit la ligne quand elles se posent. */
const LR = window.LaboReel, LCX = window.Lexique.chimie;
const PA = { banc: 404, src: { x: 34, w: 66, h: 80 }, mix: { x: 150, w: 150, h: 118 } };
const JAUNE = [250, 204, 21];
/** La paillasse : `verse` (0 → 1) on verse H₂O₂ dans KI ; f : part de la teinte du diiode ; nom : étiquette du mélange. */
function paillasse(c, M, verse, f, nom) {
  const ctx = c.ctx, { src, mix, banc } = PA;
  const lev = lisse(clamp(verse / .25, 0, 1)) * (1 - lisse(clamp((verse - .82) / .18, 0, 1))), coule = clamp((verse - .25) / .55, 0, 1);
  const sx = lerp(src.x, mix.x - 4, lev), sy = lerp(banc - src.h, banc - mix.h - src.h + 14, lev);
  c.direct(() => {
    LR.table(ctx, 14, 330, banc, 12);
    const ysM = LCX.becher(ctx, { x: mix.x, y: banc - mix.h, w: mix.w, h: mix.h }, .36 + .3 * coule, verse > .3 ? teinte(f) : LCX.SOLUTIONS.incolore);
    LR.etiquette(ctx, mix.x + mix.w / 2, banc - 34, verse > .6 ? nom : 'KI + acide', { taille: 16, sous: verse > .6 ? undefined : 'I⁻ : 10,0 mmol', w: verse > .6 ? undefined : 118 });
    ctx.save(); ctx.translate(sx + src.w, sy); ctx.rotate(.62 * lev); ctx.translate(-src.w, 0);
    LCX.becher(ctx, { x: 0, y: 0, w: src.w, h: src.h }, .6 * (1 - coule) + .04, LCX.SOLUTIONS.incolore);
    LR.etiquette(ctx, src.w / 2, src.h * .6, 'H₂O₂', { taille: 15, sous: coule > .5 ? undefined : '2,0 mmol', w: 62 });
    ctx.restore();
    if (coule > 0 && coule < 1) LCX.filet(ctx, sx + src.w + 4, sy + 6, ysM, LCX.SOLUTIONS.incolore);
  });
  return { x: mix.x + mix.w / 2, y: banc - mix.h * .55 };
}
/** Des mesures qui volent du bécher (A) vers leurs cases : liste [[cible, texte, début, fin]] sur la part p de l’étape. */
function envols(c, A, liste, p) {
  c.direct(() => { for (const [B, texte, a, b] of liste) LR.envol(c.ctx, A, B, (p - a) / (b - a), { col: JAUNE, texte, r: 6, arrivee: p >= b && p < b + .12 ? 1 - (p - b) / .12 : 0 }); });
}
const centreCase = (g, id, k) => [g.cx(k), g.ys[id] + (id === 'en_cours' ? g.hc : g.h) / 2];
function vueTableau(c, M) {
  const g = TB(), yA = g.yf + 30;
  RANGS.forEach(([nom, id], i) => {
    if (!M.commence(nom)) return;
    const hh = id === 'en_cours' ? g.hc : g.h, cy = g.ys[id] + hh / 2;
    allumeA(c, g.x + 2, g.ys[id] + 2, g.xf - g.x - 4, hh - 4, enCoursA(M, nom));
    c.direct(() => { const ctx = c.ctx; ctx.save(); ctx.strokeStyle = 'rgba(250,204,21,.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(g.xf + 18, cy, 12, 0, 7); ctx.stroke(); ctx.restore(); });
  });
  const numero = (id, n) => { const hh = id === 'en_cours' ? g.hc : g.h; c.texte(String(n), g.xf + 18, g.ys[id] + hh / 2 + 7, { couleur: 'jaune', taille: 19, align: 'center' }); };
  // la paillasse : le mélange et sa teinte, ligne par ligne
  const verse = M.commence('etat_initial') ? clamp(M.p('etat_initial') / .55, 0, 1) : 0;
  const f = M.commence('etat_final') ? lerp(.45, .92, lisse(M.p('etat_final'))) : M.commence('en_cours') ? .45 * lisse(M.p('en_cours')) : 0;
  if (M.commence('equation')) {
    const A = paillasse(c, M, verse, f, 'mélange');
    if (M.commence('etat_initial')) envols(c, A, [[centreCase(g, 'initial', 0), '2,0', .58, .78], [centreCase(g, 'initial', 1), '10,0', .66, .86], [centreCase(g, 'initial', 3), '0', .74, .94]], M.p('etat_initial'));
    if (M.commence('en_cours')) envols(c, A, [[centreCase(g, 'en_cours', 0), '− x', .2, .5], [centreCase(g, 'en_cours', 1), '− 2x', .32, .62], [centreCase(g, 'en_cours', 3), '+ x', .44, .74]], M.p('en_cours'));
    if (M.commence('etat_final')) envols(c, A, [[centreCase(g, 'final', 0), 'x_max', .2, .5], [centreCase(g, 'final', 1), 'x_max', .32, .62], [centreCase(g, 'final', 3), 'x_max', .44, .74]], M.p('etat_final'));
  }
  M.etape(c, 'equation', () => { grille(c, g); entete(c, g); c.texte('en mmol · V = 100 mL', 560, 300, { couleur: 'faible', taille: 17, align: 'center' }); });
  M.etape(c, 'etat_initial', () => { ligne(c, g, 'initial'); numero('initial', 1); });
  M.etape(c, 'en_cours', () => {
    ligne(c, g, 'en_cours'); numero('en_cours', 2);
    c.texte('au cours de la réaction :', g.x + 8, yA, { couleur: 'jaune', taille: 16 });
    [[0, '− x'], [1, '− 2x'], [3, '+ x']].forEach(([k, s]) => c.texte(s, g.cx(k), yA, { couleur: 'jaune', taille: 18, align: 'center' }));
  });
  M.etape(c, 'etat_final', () => { ligne(c, g, 'final'); numero('final', 3); c.texte('3 lignes', g.xf - 4, g.yf + 30, { couleur: 'jaune', taille: 18, align: 'right' }); });
  // ce que montre le mélange, à côté de lui : un seul mot à la fois
  const etat = M.commence('etat_final') ? ['etat_final', 'x = x_max : brun', 'vert'] : M.commence('en_cours') ? ['en_cours', 'x augmente : il jaunit', 'jaune'] : M.commence('etat_initial') ? ['etat_initial', 'x = 0 : incolore', 'blanc'] : null;
  if (etat) M.etape(c, etat[0], () => c.texte(etat[1], 330, 360, { couleur: etat[2], taille: 19 }));
  return zoneEcriture(c, M, [], ZY);
}
/* Vue lien (11 décembre 2026) : le mélange brun de la paillasse ; on en prélève à la pipette, on le titre sous la burette de
 * thiosulfate (le niveau descend goutte à goutte, le brun disparaît) ; la quantité n(I₂) VOLE vers la colonne I₂ = x. */
const BL = { x: 24, y: 262, w: 120, h: 130 }, TI = { bx: 610, bw: 110, bh: 92, agY: 356, bu: 665 };
function vueLien(c, M) {
  const g = TB(), k3 = 3, yE = g.yf + 40, ctx = c.ctx;
  M.etape(c, 'tableau', () => tableauComplet(c, g));
  M.etape(c, 'colonne_i2', () => c.rect(g.xs[k3] + 10, g.y + 3, g.cols[k3] - 20, g.yf - g.y - 6, { couleur: 'jaune', largeur: 2.4, arrondi: 8 }));
  M.etape(c, 'egalite', () => {
    c.texte('n(I₂) = x', g.cx(k3), yE, { couleur: 'jaune', taille: 26, align: 'center' });
    c.texte('à chaque date t', g.cx(k3), yE + 26, { couleur: 'jaune', taille: 16, align: 'center' });
  });
  // La paillasse est là dès le début : le mélange brun (le diiode s’est formé) et le montage de titrage.
  const pm = M.commence('mesure') ? M.p('mesure') : 0, preleve = lisse(clamp(pm / .3, 0, 1)), verse = clamp((pm - .32) / .4, 0, 1);
  const tb = { x: TI.bx, y: TI.agY - TI.bh, w: TI.bw, h: TI.bh }, fTitre = M.commence('mesure') ? .63 * (1 - lisse(clamp((verse - .55) / .45, 0, 1))) : .63;
  c.direct(() => {
    LR.table(ctx, 14, 160, BL.y + BL.h, 10);
    LCX.becher(ctx, BL, .62, teinte(.63));
    LR.etiquette(ctx, BL.x + BL.w / 2, BL.y + BL.h - 32, 'mélange', { taille: 16 });
    ctx.fillStyle = '#5c6670'; ctx.fillRect(TI.bu + 44, 30, 6, TI.agY + 28 - 30); ctx.fillRect(TI.bu + 8, 64, 42, 5);
    LCX.burette(ctx, { x: TI.bu, yH: 46, yR: 220, yp: 244 }, 2 + 9 * verse, 1, { col: LCX.SOLUTIONS.incolore });
    LCX.agitateur(ctx, { x: TI.bx - 12, y: TI.agY, w: TI.bw + 24, h: 26 }, 1, { voyant: M.commence('mesure') ? 1 : 0 });
    const ys = LCX.becher(ctx, tb, M.commence('mesure') ? .3 * preleve + .05 : .05, teinte(fTitre));
    if (M.commence('mesure')) LCX.barreau(ctx, tb.x + tb.w / 2, TI.agY - 8, performance.now() / 90);
    if (verse > 0 && verse < 1) for (let k = 0; k < 2; k++) { const yy = 248 + ((performance.now() / 5 + k * 40) % Math.max(10, ys - 252)); LCX.goutte(ctx, TI.bu, yy, LCX.SOLUTIONS.incolore); }
    LR.etiquette(ctx, TI.bu - 40, 120, 'S₂O₃²⁻', { taille: 15 });
    // la pipette : elle plonge dans le mélange, puis va vider son prélèvement sous la burette
    if (M.commence('mesure') && pm < .36) {
      const allee = lisse(clamp((pm - .1) / .18, 0, 1)), px = lerp(BL.x + BL.w / 2, tb.x + tb.w / 2 - 20, allee), py = lerp(BL.y + 60, tb.y + 20, allee) - Math.sin(allee * Math.PI) * 80;
      LCX.pipette(ctx, px, py, pm < .1 ? pm / .1 : 1 - clamp((pm - .28) / .08, 0, 1), teinte(.63));
    }
  });
  if (M.commence('mesure')) c.direct(() => LR.envol(ctx, [tb.x + tb.w / 2, tb.y + 10], [g.cx(k3), g.ys.en_cours + g.h / 2], (pm - .74) / .22, { col: JAUNE, texte: 'n(I₂)', r: 6, arrivee: pm >= .96 ? 1 : 0 }));
  M.etape(c, 'mesure', () => {
    c.texte('titrage du diiode', TI.bx + TI.bw / 2, TI.agY + 52, { couleur: 'blanc', taille: 17, align: 'center' });
    eqn(c, 372, 336, 'on mesure n(I₂)', 'on connaît x', { align: 'center', taille: 21, couleur: 'jaune' });
  });
  return zoneEcriture(c, M, [], [352, 378, 404]);
}
/* Vue composition (11 décembre 2026) : le chronomètre tourne jusqu’à la date choisie, le mélange a la teinte de cette date ;
 * x est lu sur la courbe, puis la valeur VOLE du point lu vers les cases de la ligne « en cours ». Poignée t sur l’axe. */
const G2 = { x0: 572, y0: 292, w: 168, h: 196 };
const XG = t => G2.x0 + t / 40 * G2.w, YG = x => G2.y0 - x / 2.5 * G2.h;
function vueComposition(c, M) {
  const g = TB(), k = compo(tVu()), xp = XG(k.t), yp = YG(xA(k.t)), ctx = c.ctx;
  // La petite courbe : écrite dès l’ouverture (partie fixe).
  c.fleche(G2.x0, G2.y0, G2.x0 + G2.w + 12, G2.y0, { largeur: 1.6 });
  c.fleche(G2.x0, G2.y0, G2.x0, G2.y0 - G2.h - 12, { largeur: 1.6 });
  for (const t of [10, 20, 30, 40]) { c.ligne(XG(t), G2.y0 - 3, XG(t), G2.y0 + 3, { largeur: 1.2, duree: .02 }); c.texte(String(t), XG(t), G2.y0 + 19, { couleur: 'faible', taille: 15, align: 'center', duree: .05 }); }
  c.texte('0', G2.x0 - 6, G2.y0 + 17, { couleur: 'faible', taille: 15, align: 'right', duree: .05 });
  for (const x of [1, 2]) { c.ligne(G2.x0 - 3, YG(x), G2.x0 + 3, YG(x), { largeur: 1.2, duree: .02 }); c.texte(String(x), G2.x0 - 7, YG(x) + 5, { couleur: 'faible', taille: 15, align: 'right', duree: .05 }); }
  c.texte('t (min)', G2.x0 + G2.w + 10, G2.y0 + 38, { taille: 15, align: 'right' });
  c.texte('x (mmol)', G2.x0 + 6, G2.y0 - G2.h - 8, { taille: 15 });
  c.courbe(u => [XG(40 * u), YG(xA(40 * u))], 60, { net: true, couleur: 'cyan', largeur: 2.6 });
  grille(c, g); entete(c, g); ligne(c, g, 'initial'); ligne(c, g, 'en_cours'); ligne(c, g, 'final');
  // La paillasse : le mélange à la date choisie et le chronomètre qui tourne jusqu’à elle.
  const tc = M.commence('date') ? k.t * lisse(M.p('date')) : 0;
  c.direct(() => {
    LR.table(ctx, 14, 330, 400, 10);
    const B = { x: 30, y: 290, w: 120, h: 110 };
    LCX.becher(ctx, B, .62, teinte(xA(tc) / 2));
    LR.etiquette(ctx, B.x + B.w / 2, B.y + B.h - 30, 'mélange', { taille: 16 });
    LR.chronometre(ctx, 244, 300, 40, tc, { tour: 60, texte: M.commence('date') ? `t = ${fr(tc, 0)} min` : 't = 0 min', taille: 18 });
  });
  // Poignée : anneau jaune sur l’axe des temps (glisser de 0 à 40 min).
  c.direct(() => {
    ctx.save(); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(xp, G2.y0, 7, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(xp - 12, G2.y0 - 4); ctx.lineTo(xp - 17, G2.y0); ctx.lineTo(xp - 12, G2.y0 + 4); ctx.moveTo(xp + 12, G2.y0 - 4); ctx.lineTo(xp + 17, G2.y0); ctx.lineTo(xp + 12, G2.y0 + 4); ctx.stroke(); ctx.restore();
    if (M.commence('date')) c.ligne(xp, G2.y0, xp, lerp(G2.y0, yp, lisse(M.p('date'))), { couleur: 'jaune', largeur: 1.6, pointille: [4, 4] });
    if (M.commence('lecture')) {
      const p = lisse(M.p('lecture'));
      LR.halo(ctx, xp, yp, 18, JAUNE, 1);
      c.point(xp, yp, 5, 'jaune');
      c.ligne(xp, yp, lerp(xp, G2.x0, p), yp, { couleur: 'jaune', largeur: 1.6, pointille: [4, 4] });
    }
  });
  if (M.commence('remplir')) envols(c, [xp, yp], [[centreCase(g, 'en_cours', 0), f2(k.h2o2), .05, .4], [centreCase(g, 'en_cours', 1), f2(k.iod), .2, .55], [centreCase(g, 'en_cours', 3), f2(k.i2), .35, .7]], M.p('remplir'));
  M.etape(c, 'lecture', () => c.texte(`x(${k.t} min) = ${f2(k.x)} mmol`, 560, 62, { couleur: 'jaune', taille: 19 }));
  M.etape(c, 'remplir', () => {
    const yb = g.ys.en_cours + 47;
    c.texte(`t = ${k.t} min`, g.x + 8, yb, { couleur: 'jaune', taille: g.taille });
    [[0, k.h2o2], [1, k.iod], [3, k.i2]].forEach(([j, val]) => c.texte(`= ${f2(val)}`, g.cx(j), yb, { couleur: 'jaune', taille: g.taille + 1, align: 'center' }));
  });
  M.etape(c, 'verifier', () => {
    c.texte(`vérification : 2,0 − ${f2(k.x)} = ${f2(k.h2o2)} mmol`, 300, 372, { couleur: 'vert', taille: 19 });
    c.texte(`10,0 − 2 × ${f2(k.x)} = ${f2(k.iod)} mmol`, 300, 402, { couleur: 'vert', taille: 17 });
  });
  return zoneEcriture(c, M, [], ZY);
}
