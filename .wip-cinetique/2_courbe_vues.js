/* ── Dessin ──────────────────────────────────────────────────────────── */
/* Le labo réel (11 décembre 2026, « plus de réalisme ») : les mesures du tableau VOLENT une à une vers leur point (les
 * premières lentement, les suivantes plus vite), puis la courbe lisse se trace par les points ; en lecture et au palier,
 * le bécher réel du mélange est à côté du graphe, sa teinte suit le point qui avance sur la courbe (au palier : elle ne
 * change plus). Plus de phrases sous le graphe (la voix les dit) : le graphe prend la hauteur. */
const LR = window.LaboReel, LC = window.Lexique.chimie;
let ECH = 1;
const pt = (t, max = t * 1.45) => Math.min(max, Math.max(t, 15.5 / (ECH || 1)));
/** Teinte du diiode (la même que suivi.html) : incolore → jaune → brun, selon la part f (0 → 1) de la teinte finale. */
const melange = (c1, c2, f) => c1.map((v, i) => lerp(v, c2[i], clamp(f, 0, 1)));
const TEINTE = [[0, [222, 234, 244, .12]], [.2, [246, 226, 120, .40]], [.5, [226, 160, 48, .64]], [.8, [168, 96, 26, .80]], [1, [138, 75, 18, .90]]];
function teinte(f) {
  f = clamp(f, 0, 1);
  for (let i = 1; i < TEINTE.length; i++) if (f <= TEINTE[i][0]) { const [a, ca] = TEINTE[i - 1], [b, cb] = TEINTE[i]; return melange(ca, cb, (f - a) / (b - a)); }
  return TEINTE[TEINTE.length - 1][1];
}
const fT = t => clamp(xA(t) / 2, 0, 1);
const nomTeinte = f => (f < .04 ? 'incolore' : f < .25 ? 'jaune pâle' : f < .55 ? 'jaune' : f < .85 ? 'orangé, qui brunit' : f < .999 ? 'brune' : 'brune (teinte finale)');
/** Étiquette de papier (une ou deux lignes, même taille). */
function etiq(ctx, x, y, l1, l2, t = 15) {
  const tt = pt(t, t * 1.4), n = Math.max(l1.length, l2 ? l2.length : 0), w = n * tt * .56 + 18, h = l2 ? tt * 2.45 : tt + 12;
  LR.etiquette(ctx, x, y, '', { w, h, taille: tt });
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.03); ctx.fillStyle = '#0b1f2a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${tt}px "Trebuchet MS", Arial, sans-serif`; ctx.fillText(l1, 0, l2 ? -h * .2 : 1);
  if (l2) { ctx.font = `600 ${tt}px "Trebuchet MS", Arial, sans-serif`; ctx.fillStyle = '#334155'; ctx.fillText(l2, 0, h * .24); }
  ctx.restore();
}
/* Le tableau des mesures (vue points) et le bécher du mélange (vues lecture et palier), à droite du graphe. */
const TB = { x: 528, y: 44, w: 224, xs: 628, hT: 32, hL: 30 };
const yRang = k => TB.y + TB.hT + TB.hL * k + 21;
const xTcol = TB.x + (TB.xs - TB.x) / 2, xXcol = TB.xs + (TB.x + TB.w - TB.xs) / 2;
const BK = { x: 530, y: 150, w: 124, h: 150 }, CH = { x: 696, y: 92, r: 32 }, TABLE_C = 300;
/** Avancement (0 → 1) du vol de la mesure k : 5 premières sur « premiers_points » (lentes), 5 suivantes sur « tous_points ». */
function volPoint(M, k) {
  if (k < 5) return M.commence('premiers_points') ? clamp(M.p('premiers_points') * 5 - k, 0, 1) : 0;
  return M.commence('tous_points') ? clamp(M.p('tous_points') * 5 - (k - 5), 0, 1) : 0;
}
const POSE = .8;   // le point se pose à 80 % de son créneau ; le reste : le halo
/** Combien de points sont posés (0 à 10). */
function nbPoints(M) { let n = 0; for (let k = 0; k < 10; k++) if (volPoint(M, k) >= POSE) n = k + 1; return n; }
/** La date du point qui avance sur la courbe (vues lecture et palier) : il suit le tracé, puis (lecture) revient à la date choisie. */
function tPoint(M) {
  if (!M.commence('courbe')) return 0;
  const tc = 40 * M.p('courbe');
  if (M.S.vue !== 'lecture' || !M.commence('date')) return tc;
  return lerp(40, tVu(), lisse(M.p('date')));
}
/** Le bécher du mélange et le chronomètre, à côté du graphe : la teinte et la date du point de la courbe. */
function becherReel(c, M) {
  const t = tPoint(M);
  c.direct(() => {
    const ctx = c.ctx;
    LR.table(ctx, BK.x - 10, 752, TABLE_C, 10);
    LC.becher(ctx, BK, .66, teinte(fT(t)));
    etiq(ctx, BK.x + BK.w / 2 - 6, BK.y + 104, 'mélange', null, 14);
    LR.chronometre(ctx, CH.x, CH.y, CH.r, t, { tour: 60, texte: `t = ${dmin(Math.round(t * 2) / 2)} min`, taille: pt(17, 23) });
    if (M.commence('courbe')) { LR.halo(ctx, X(t), Y(xA(t)), 18, [250, 204, 21], .9); c.point(X(t), Y(xA(t)), 5.5, 'jaune'); }
  });
}
function dessiner(c, M) {
  MO = M; M.scene.cadre(61); agrandir(c, M.scene, M); ECH = c.echelle || 1;
  const v = M.S.vue;
  titreFigure(c, TITRE_TABLEAU[v], { couleur: 'cyan', taille: 20 });
  eqn(c, 724, 26, 'H₂O₂ + 2I⁻ + 2H⁺', 'I₂ + 2H₂O', { align: 'right', taille: 16 });
  if (M.commence('axes')) c.direct(() => quadrillage(c, lisse(M.p('axes'))));
  let vues = [];
  if (v === 'points') {
    const n = nbPoints(M);
    c.direct(() => {
      if (M.commence('courbe')) trace(c, xA, M.p('courbe'), 'bleu');
      for (let k = 0; k < n; k++) { const [t, s] = MESURES[k]; c.point(X(t), Y(valeur(s)), 5, k === n - 1 && !M.commence('courbe') ? 'jaune' : 'blanc'); }
      // Le tableau des mesures, à droite : chaque mesure s’allume et VOLE vers son point.
      if (M.commence('axes')) {
        c.rect(TB.x, TB.y, TB.w, TB.hT + 10 * TB.hL + 4, { couleur: 'faible', largeur: 1.4, arrondi: 8 });
        c.ligne(TB.xs, TB.y + 6, TB.xs, TB.y + TB.hT + 10 * TB.hL, { couleur: 'faible', largeur: 1.2 });
        c.texte('t (min)', xTcol, TB.y + 22, { couleur: 'cyan', taille: 17, align: 'center' });
        c.texte('x (mmol)', xXcol, TB.y + 22, { couleur: 'cyan', taille: 17, align: 'center' });
        c.ligne(TB.x + 6, TB.y + TB.hT, TB.x + TB.w - 6, TB.y + TB.hT, { couleur: 'faible', largeur: 1.2 });
        MESURES.forEach(([t, s], k) => {
          const p = volPoint(M, k), vole = p > 0 && p < 1 && !M.commence('courbe');
          if (vole) { const ctx = c.ctx; ctx.save(); ctx.fillStyle = 'rgba(250,204,21,.18)'; ctx.strokeStyle = 'rgba(250,204,21,.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(TB.x + 4, yRang(k) - 21, TB.w - 8, TB.hL - 1, 5); ctx.fill(); ctx.stroke(); ctx.restore(); }
          const col = vole ? 'jaune' : p >= 1 ? 'blanc' : 'faible';
          c.texte(String(t), xTcol, yRang(k), { couleur: col, taille: 17, align: 'center' });
          c.texte(s, xXcol, yRang(k), { couleur: col, taille: 17, align: 'center' });
        });
      }
      for (let k = 0; k < 10; k++) {
        const p = volPoint(M, k), [t, s] = MESURES[k], B = [X(t), Y(valeur(s))];
        if (p > 0 && p < POSE) LR.envol(c.ctx, [xXcol - 30, yRang(k) - 6], B, lisse(p / POSE), { col: [250, 204, 21], texte: `(${t} ; ${s})`, taille: pt(14, 19) });
        else if (p >= POSE && p < 1) LR.halo(c.ctx, B[0], B[1], 20, [250, 204, 21], (1 - p) / (1 - POSE));
      }
    });
    vues = zoneEcriture(c, M, [
      { nom: 'axes', lignes: [], plus: () => axes(c) },
      { nom: 'premiers_points', lignes: [] },
      { nom: 'tous_points', lignes: [] },
      { nom: 'courbe', lignes: [] },
      { nom: 'allure', lignes: [], plus: () => {
        c.cercle(X(2.2), Y(.6), 40, { couleur: 'jaune', largeur: 1.8 });
        c.texte('monte vite', X(2.2) + 46, Y(.6) + 34, { couleur: 'jaune', taille: 18 });
        c.rect(X(24), Y(2.08), X(40) - X(24) + 10, 32, { couleur: 'jaune', largeur: 1.8, arrondi: 12 });
        c.texte('de moins en moins', X(40) + 10, Y(2.08) - 10, { couleur: 'jaune', taille: 18, align: 'right' });
      } },
    ], ZY);
  } else if (v === 'lecture') {
    const t = tVu(), xt = xA(t);
    c.direct(() => {
      if (M.commence('courbe')) trace(c, xA, M.p('courbe'), 'bleu');
      if (M.commence('lecture')) {
        const p = M.p('lecture');
        pointille(c, X(t), G.y0, X(t), Y(xt), clamp(p * 2, 0, 1));
        if (p >= .5) { c.point(X(t), Y(xt), 4.5, 'jaune'); pointille(c, X(t), Y(xt), G.x0, Y(xt), clamp(p * 2 - 1, 0, 1)); }
      }
      if (M.commence('valeur')) c.point(G.x0, Y(xt), 4.5, 'jaune');
      if (M.commence('date') || DRAG != null) poignee(c.ctx, X(t), G.y0);
    });
    becherReel(c, M);
    vues = zoneEcriture(c, M, [
      { nom: 'axes', lignes: [], plus: () => axes(c) },
      { nom: 'courbe', lignes: [] },
      { nom: 'date', lignes: [], plus: () => c.direct(() => c.texte(`t = ${dmin(tVu())} min`, X(tVu()), G.y0 - 12, { couleur: 'jaune', taille: 17, align: X(tVu()) > G.x0 + G.w - 40 ? 'right' : 'left' })) },
      { nom: 'lecture', lignes: [] },
      { nom: 'valeur', lignes: [], plus: () => {
        c.direct(() => c.texte(`x(${dmin(tVu())} min) ≈ ${lu(tVu())} mmol`, BK.x - 6, 356, { couleur: 'jaune', taille: 22, max: 228 }));
      } },
    ], ZY);
  } else {
    c.direct(() => { if (M.commence('courbe')) trace(c, xA, M.p('courbe'), 'bleu'); });
    becherReel(c, M);
    vues = zoneEcriture(c, M, [
      { nom: 'axes', lignes: [], plus: () => axes(c) },
      { nom: 'courbe', lignes: [] },
      { nom: 'palier', lignes: [], plus: () => {
        c.ligne(X(27), Y(2), X(40) + 6, Y(2), { couleur: 'jaune', largeur: 3.2 });
        c.texte('palier : x_f = 2,0 mmol', X(40) + 6, Y(2) - 10, { couleur: 'jaune', taille: 18, align: 'right' });
        c.texte('teinte constante', BK.x + BK.w / 2 + 30, TABLE_C + 34, { couleur: 'jaune', taille: 18, align: 'center' });
      } },
      { nom: 'x_max', lignes: [], plus: () => {
        c.ligne(G.x0, Y(2), X(40) + 6, Y(2), { couleur: 'violet', largeur: 1.8, pointille: [7, 6] });
        c.texte('x_max = 2,0 mmol', G.x0 + 8, Y(2) + 24, { couleur: 'violet', taille: 18 });
      } },
      { nom: 'egalite', lignes: [], plus: () => {
        c.rect(BK.x - 8, 350, 230, 64, { couleur: 'jaune', largeur: 2, arrondi: 8 });
        c.texte('x_f = x_max', BK.x + 4, 376, { couleur: 'jaune', taille: 22 });
        c.texte('transformation totale', BK.x + 4, 404, { couleur: 'vert', taille: 19, max: 206 });
      } },
      { nom: 'etat_final', lignes: [], plus: () => {
        c.ligne(X(30), Y(2), X(30), G.y0, { couleur: 'blanc', largeur: 1.4, pointille: [4, 5] });
        c.texte('état final', X(35), Y(2) + 30, { couleur: 'blanc', taille: 18, align: 'center' });
      } },
    ], ZY);
  }
  reperes(c, M);
  M.vues = vues;
  return c.fin();
}

/* ── Repères (tous déclarés dès le début ; le libellé dit à quel moment ils apparaissent) ─────────────── */
function reperes(c, M) {
  const v = M.S.vue, R = (id, x, y, w, h, l) => c.repere(id, x, y, w, h, l), q = nom => quand(M, nom);
  R('axe_t', G.x0, G.y0 - 10, G.w + 60, 40, 'l’axe des temps t (min), de 0 à 40 min');
  R('axe_x', G.x0 - 50, G.y0 - G.h - 26, 60, G.h + 36, 'l’axe des ordonnées : x (mmol), de 0 à 2,5 mmol');
  R('courbe', G.x0, Y(2.05), G.w + 6, G.y0 - Y(2.05), `la courbe x(t) de l’exemple A, bleue${q('courbe')}`);
  if (v === 'points') {
    R('points', G.x0 - 8, Y(2.05), G.w + 16, G.y0 - Y(2.05) + 8, `les dix points des mesures (t ; x), venus du tableau${q('tous_points')}`);
    R('tableau', TB.x, TB.y, TB.w, TB.hT + 10 * TB.hL + 4, 'le tableau des mesures t (min) | x (mmol) : chaque ligne vole vers son point');
    R('debut', X(2.2) - 42, Y(.6) - 42, 84, 84, `le début de la courbe : elle monte vite${q('allure')}`);
    R('fin_courbe', X(24), Y(2.08) - 28, X(40) - X(24) + 12, 60, `la fin de la courbe : elle ne monte presque plus${q('allure')}`);
  } else {
    const t = tPoint(M);
    R('becher', BK.x - 8, BK.y - 6, BK.w + 16, BK.h + 12, `le bécher du mélange : sa teinte (${nomTeinte(fT(t))}) est celle du point de la courbe, t = ${dmin(Math.round(t * 2) / 2)} min`);
    R('chrono', CH.x - CH.r - 4, CH.y - CH.r * 1.45, 2 * CH.r + 8, CH.r * 2.45 + 34, `le chronomètre : la date du point de la courbe, t = ${dmin(Math.round(t * 2) / 2)} min`);
    if (v === 'lecture') {
      const tv = tVu(), xt = xA(tv);
      R('poignee_t', X(tv) - 20, G.y0 - 12, 40, 24, `la poignée jaune : la date t = ${dmin(tv)} min (glisser de 0 à 40 min)${q('date')}`);
      R('pointilles', G.x0, Y(xt) - 6, Math.max(12, X(tv) - G.x0 + 6), G.y0 - Y(xt) + 6, `les pointillés : de t = ${dmin(tv)} min à la courbe, puis à l’axe des x${q('lecture')}`);
      R('valeur', BK.x - 10, 330, 232, 36, `la valeur lue : x(${dmin(tv)} min) ≈ ${lu(tv)} mmol${q('valeur')}`);
    } else {
      R('palier', X(26), Y(2) - 30, X(40) - X(26) + 10, 38, `le palier : x_f = 2,0 mmol${q('palier')}`);
      R('ligne_x_max', G.x0, Y(2) - 6, G.w + 8, 36, `le trait pointillé x_max = 2,0 mmol, confondu avec le palier${q('x_max')}`);
      R('phrase', BK.x - 8, 350, 230, 64, `« x_f = x_max : transformation totale »${q('egalite')} ; à partir d’environ 30 min, x ne change plus : état final${q('etat_final')}`);
    }
  }
}
