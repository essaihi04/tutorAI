const T = window.Tableau, { fr } = T, P = window.Peinture, sci = window.Deroule.sci;
/* Le labo réel (11 décembre 2026, « plus de réalisme ») : lexique commun (électron, proton, ions, bécher, étiquettes,
 * afficheur, éprouvette, lait) et rendu peint du dossier (molécules, fiole jaugée, loupe). */
const LX = window.Lexique, LC = LX.chimie, LR = window.LaboReel, RD = window.Rendu;
const VUES = ['mole', 'concentration', 'ion', 'equation', 'pente', 'gaz', 'puissance', 'dilution', 'couples'];
const R = { masse_g: 36, volume_ml: 100, fois: 3, date_min: 0, molecules: 24, exposant: -3, volume_fiole_ml: 100 };
const TITRES = { mole: 'La mole : compter par paquets', concentration: 'La concentration : C = n / V', ion: 'L’ion : un atome qui a perdu ou gagné des électrons',
  equation: 'L’équation : une recette, les coefficients', pente: 'La pente d’une droite, la tangente à une courbe', gaz: 'La pression d’un gaz : P·V = n·R·T',
  puissance: 'Les puissances de dix et le log', dilution: 'La dilution : même quantité, plus d’eau', couples: 'Les deux couples de l’exemple A : I⁻ cède, H₂O₂ capte' };

/* ── Petites peintures en couleur (règle 32), sous la craie ─────────────────────────────────────────────── */
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const clamp01 = v => Math.min(1, Math.max(0, v));
const lisse = p => { p = clamp01(p); return p * p * (3 - 2 * p); };
const lerp = (a, b, f) => a + (b - a) * f;
const horloge = () => performance.now() / 1000;
function hasard(n) { let s = n * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
/** Les objets peints ne passent pas par la craie : pendant la mesure de la boîte de l’encre, on marque leurs coins. */
function encre(c, D, x0, y0, x1, y1) { if (D.scene.mesurant) { c.point(x0, y0, .01); c.point(x1, y1, .01); } }
/** Teinte du diiode (la même que avancement.html) : incolore → jaune → brun, selon la part f de la teinte finale. */
const TEINTE = [[0, [222, 234, 244, .12]], [.2, [246, 226, 120, .40]], [.5, [226, 160, 48, .64]], [.8, [168, 96, 26, .80]], [1, [138, 75, 18, .90]]];
function teinte(f) {
  f = clamp01(f);
  for (let i = 1; i < TEINTE.length; i++) if (f <= TEINTE[i][0]) { const [a, ca] = TEINTE[i - 1], [b, cb] = TEINTE[i]; const k = (f - a) / (b - a); return ca.map((v, j) => lerp(v, cb[j], k)); }
  return TEINTE[TEINTE.length - 1][1];
}
function oeufs(ctx, x, y) {
  ctx.save();
  const g = ctx.createLinearGradient(0, y, 0, y + 64); g.addColorStop(0, '#b9a27f'); g.addColorStop(1, '#8a7558');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y + 22, 196, 44, 6); ctx.fill();
  for (let k = 0; k < 12; k++) {
    const ex = x + 18 + (k % 6) * 32, ey = y + (k < 6 ? 30 : 50);
    const e = ctx.createRadialGradient(ex - 4, ey - 6, 2, ex, ey, 15); e.addColorStop(0, '#fffaf0'); e.addColorStop(.6, '#f1e3c8'); e.addColorStop(1, '#c9b48e');
    ctx.fillStyle = e; ctx.beginPath(); ctx.ellipse(ex, ey - 8, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
/** Caisse en bois, « 1 mol » peint au pochoir. */
function caisse(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + w / 2 + 4, y + h + 4, w * .52, 5, 0, 0, 7); ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#b98552'); g.addColorStop(1, '#7a4e26');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(60,35,15,.75)'; ctx.lineWidth = 2;
  for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x, y + k * h / 4); ctx.lineTo(x + w, y + k * h / 4); ctx.stroke(); }
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(70,40,18,.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 6, y + 6); ctx.lineTo(x + w - 6, y + h - 6); ctx.stroke();
  ctx.fillStyle = 'rgba(30,18,8,.55)'; ctx.font = `700 ${Math.round(h * .34)}px "Courier New", monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('1 mol', x + w / 2, y + h / 2 + 2);
  ctx.restore();
}
/** Balance de laboratoire : plateau (dessus à y), boîtier, afficheur vert (masse en g). Rend le haut du plateau. */
function balance(ctx, cx, y, m, allumee = true) {
  ctx.save();
  const w = 240, bx = cx - w / 2, by = y + 14, bh = 78;
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(cx + 4, by + bh + 4, w * .52, 6, 0, 0, 7); ctx.fill();
  let g = ctx.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#eef1f4'); g.addColorStop(.4, '#c3cad1'); g.addColorStop(1, '#868f98');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx + 14, by); ctx.lineTo(bx + w - 14, by); ctx.lineTo(bx + w, by + bh); ctx.lineTo(bx, by + bh); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,80,90,.6)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = '#9aa3ab'; ctx.fillRect(cx - 9, y + 3, 18, 12);
  g = ctx.createLinearGradient(0, y - 6, 0, y + 6); g.addColorStop(0, '#f6f8fa'); g.addColorStop(1, '#9aa3ab');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, y + 2, w * .36, 8, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(80,90,100,.6)'; ctx.stroke();
  const e = { x: cx - 74, y: by + 18, w: 148, h: 44 };
  g = ctx.createLinearGradient(0, e.y, 0, e.y + e.h); g.addColorStop(0, '#22402f'); g.addColorStop(1, '#0f2419');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(e.x, e.y, e.w, e.h, 5); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.stroke();
  if (allumee) { ctx.fillStyle = '#7CFC9A'; ctx.font = '700 28px "Courier New", monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(`${fr(m, 1)} g`, e.x + e.w - 10, e.y + e.h / 2 + 1); }
  for (const [dx, col] of [[bx + 30, '#c0392b'], [bx + w - 30, '#4b5563']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(dx, by + 42, 6, 0, 7); ctx.fill(); }
  ctx.restore();
  return { e };
}
/** Éprouvette graduée DROITE (pied, graduations), liquide jusqu’à `part` (0 → 1 de la graduation). */
function eprouvetteDroite(ctx, x, yH, yB, w, part, col, o = {}) {
  ctx.save();
  const x0 = x - w / 2, yl = yB - 8 - part * (yB - yH - 30);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + 3, yB + 3, w, 4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(200,228,250,.45)'; ctx.beginPath(); ctx.roundRect(x - w * .9, yB - 6, w * 1.8, 7, 3); ctx.fill();
  const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, rgba(col, Math.min(1, col[3] * 1.5))); g.addColorStop(.5, rgba(col, col[3] * .8)); g.addColorStop(1, rgba(col, Math.min(1, col[3] * 1.6)));
  ctx.fillStyle = g; ctx.fillRect(x0 + 2, yl, w - 4, yB - 8 - yl);
  ctx.strokeStyle = 'rgba(235,248,255,.95)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x0 + 2, yl); ctx.quadraticCurveTo(x, yl + 3.5, x0 + w - 2, yl); ctx.stroke();
  ctx.strokeStyle = 'rgba(228,240,252,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 - 4, yH); ctx.lineTo(x0, yH + 4); ctx.lineTo(x0, yB - 7); ctx.lineTo(x0 + w, yB - 7); ctx.lineTo(x0 + w, yH); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0 + 5, yH + 8); ctx.lineTo(x0 + 5, yB - 14); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,248,255,.85)'; ctx.lineWidth = 1;
  for (let k = 0; k <= 10; k++) { const y = yB - 8 - k / 10 * (yB - yH - 30); ctx.beginPath(); ctx.moveTo(x0 + w - (k % 5 ? 7 : 13), y); ctx.lineTo(x0 + w, y); ctx.stroke(); }
  ctx.restore();
  return yl;
}
function ballon(ctx, cx, cy, r) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(cx + 4, cy + r + 5, r * .6, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(190,220,240,.1)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(225,240,252,.85)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2 + .16, Math.PI * 1.5 - .16); ctx.stroke();
  const col = r * Math.sin(.16);
  ctx.beginPath(); ctx.moveTo(cx - col, cy - r * Math.cos(.16)); ctx.lineTo(cx - col, cy - r - 46); ctx.moveTo(cx + col, cy - r * Math.cos(.16)); ctx.lineTo(cx + col, cy - r - 46); ctx.stroke();
  const g = ctx.createLinearGradient(cx - col - 4, 0, cx + col + 4, 0); g.addColorStop(0, '#5a2e12'); g.addColorStop(.5, '#a0603a'); g.addColorStop(1, '#5a2e12');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(cx - col - 4, cy - r - 62, 2 * col + 8, 24, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, r * .8, Math.PI * 1.1, Math.PI * 1.4); ctx.stroke();
  ctx.restore();
}
/** Verre de montre (vu de profil) et ses cristaux bleus (n cristaux restants). */
function verreMontre(ctx, x, y, r, n, col) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 10, r * .9, 4, 0, 0, 7); ctx.fill();
  const rr = hasard(5);
  for (let k = 0; k < n; k++) { const a = (rr() - .5) * 1.6 * r, b = rr() * 9; ctx.save(); ctx.translate(x + a * .7, y - 2 - b * .8); ctx.rotate(rr() * 3); ctx.fillStyle = rgba([col[0] + 30, col[1] + 40, Math.min(255, col[2] + 30)], .95); ctx.fillRect(-4, -3, 8, 6); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-3, -2, 3, 2); ctx.restore(); }
  ctx.strokeStyle = 'rgba(228,240,252,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - 4, r, 9, 0, 0, Math.PI); ctx.stroke();
  ctx.strokeStyle = 'rgba(228,240,252,.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, y - 4, r, 4, 0, Math.PI, 2 * Math.PI); ctx.stroke();
  ctx.restore();
}
const CPK = P.CPK;
function eau(ctx, x, y, s = 1) { P.sphere(ctx, x, y, 8 * s, CPK.O); P.sphere(ctx, x - 8 * s, y + 6 * s, 5 * s, CPK.H); P.sphere(ctx, x + 8 * s, y + 6 * s, 5 * s, CPK.H); }
/** L’ion iodure I⁻ : la bille violette de l’iode et l’électron (bleu ciel, lexique) qu’il a en trop, accroché à lui. */
function iodure(ctx, x, y, k = 1, a = 1, sansElectron = false) {
  RD.atome(ctx, x, y, 7.4 * k, 'I', a);
  if (!sansElectron) LX.electron(ctx, x + 9 * k, y - 9 * k, { r: Math.max(4.5, 4.2 * k), alpha: a });
}
const proton = (ctx, x, y, r = 10, a = 1) => LX.proton(ctx, x, y, { r, alpha: a });

/* ── Les étapes de chaque vue ───────────────────────────────────────────────────────────────────────────── */
const ETAPES = {
  mole: [
    { nom: 'entites', duree: 1.4, motif: 'des molécules d’eau vues à la loupe : trop nombreuses pour les compter une à une' },
    { nom: 'douzaine', duree: 1.2, motif: 'une boîte d’œufs' },
    // Compter en allumant (19 novembre 2026, règle 16) : les 12 œufs s’allument un à un, numérotés ; « 12 » s’écrit à la fin.
    ...Array.from({ length: 12 }, (_, k) => ({ nom: `oeuf_${k + 1}`, duree: .32, motif: `l’œuf ${k + 1}${k === 11 ? ' : 1 douzaine = 12 œufs' : ''}` })),
    { nom: 'paquet', duree: 1.6, motif: 'la mole : les molécules volent dans la caisse « 1 mol » = 6,02·10²³ entités' },
    { nom: 'millimole', duree: 1, motif: '1 mmol = 10⁻³ mol' },
    { nom: 'masse', duree: 2.6, motif: 'le bécher d’eau posé sur la balance : l’afficheur monte jusqu’à m ; n = m / M' },
    { nom: 'eau', duree: 1.6, motif: 'la masse lue vole vers le calcul : M(H₂O) = 18 g/mol, n = m / M' },
    { nom: 'liquide', duree: 1.6, motif: 'un liquide : l’éprouvette donne V = 36 mL, m = ρ·V = 36 g, n = 2,0 mol' },
  ],
  concentration: [
    { nom: 'solute', duree: 1, motif: 'le verre de montre : n = 2,0 mmol de cristaux bleus' },
    { nom: 'dissoudre', duree: 2.6, motif: 'les cristaux tombent dans la fiole jaugée, on complète au trait : la solution bleue' },
    { nom: 'relation', duree: 1, motif: 'C = n / V' },
    { nom: 'plus_eau', duree: 2.4, motif: 'la même quantité dans une fiole de 200 mL : bleu plus pâle, C plus petite' },
    { nom: 'n_cv', duree: 1, motif: 'n = C · V' },
  ],
  ion: [
    { nom: 'atome', duree: 1.2, motif: 'l’atome de sodium : autant de protons (+) que d’électrons (−), il est neutre' },
    { nom: 'perd', duree: 1.8, motif: 'Na perd un électron : Na⁺, un ion positif' },
    { nom: 'gagne', duree: 1.8, motif: 'Cl gagne un électron : Cl⁻, un ion négatif' },
    { nom: 'proton', duree: 1.8, motif: 'H perd son électron : H⁺, il ne reste qu’un proton' },
    { nom: 'solution', duree: 1.6, motif: 'des ions Na⁺ et Cl⁻ qui bougent dans l’eau du bécher : la lampe s’allume, le courant passe' },
  ],
  equation: [
    { nom: 'equation', duree: 1.2, motif: 'l’équation de la réaction' },
    { nom: 'coefficients', duree: 2.2, motif: 'les coefficients allumés un à un : 1, 2, 2 donnent 1, 2' },
    { nom: 'une_fois', duree: 2.6, motif: 'une fois la recette : 1 H₂O₂ et 2 I⁻ (et 2 H⁺) donnent 1 I₂ et 2 H₂O' },
    { nom: 'trois_fois', duree: 1.8, motif: 'plusieurs fois la recette : toujours les mêmes proportions' },
    { nom: 'recette', duree: 1, motif: 'comme une recette : 1 œuf et 2 verres de lait' },
  ],
  pente: [
    { nom: 'droite', duree: 1.4, motif: 'une droite : x monte toujours de la même façon' },
    { nom: 'triangle', duree: 1.2, motif: 'un triangle : Δt en bas, Δx à droite' },
    { nom: 'pente', duree: 1, motif: 'pente = Δx / Δt' },
    { nom: 'courbe', duree: 1.6, motif: 'une courbe : sa pente change d’un point à l’autre' },
    { nom: 'tangente', duree: 1.4, motif: 'la tangente : la droite qui touche la courbe en un point' },
    { nom: 'loupe', duree: 1.4, motif: 'vue de très près, la courbe se confond avec sa tangente' },
  ],
  gaz: [
    { nom: 'ballon', duree: 1, motif: 'un ballon fermé relié à un manomètre à afficheur' },
    { nom: 'chocs', duree: 1.6, motif: 'les molécules frappent la paroi : c’est la pression' },
    { nom: 'plus', duree: 1.4, motif: 'plus de molécules, plus de chocs : l’afficheur du manomètre monte' },
    { nom: 'relation', duree: 1, motif: 'P · V = n · R · T' },
    { nom: 'unites', duree: 1, motif: 'les unités : Pa, m³, mol, K' },
  ],
  puissance: [
    { nom: 'dix', duree: 1.2, motif: '10¹ = 10, 10² = 100, 10³ = 1000' },
    { nom: 'negatif', duree: 1.6, motif: 'puissance négative : chaque pas divise par dix' },
    { nom: 'ecriture', duree: 1.2, motif: '4,0·10⁻⁴ = 0,00040' },
    { nom: 'log', duree: 1.2, motif: 'log(10⁻³) = −3 : le log donne l’exposant' },
    { nom: 'moins_log', duree: 1, motif: '− log(10⁻³) = 3 : un nombre simple' },
  ],
  dilution: [
    { nom: 'mere', duree: 1, motif: 'la solution mère' },
    { nom: 'prelever', duree: 1.6, motif: 'la pipette prélève 10 mL' },
    { nom: 'fiole', duree: 1.4, motif: 'les 10 mL vont dans la fiole jaugée' },
    { nom: 'completer', duree: 1.8, motif: 'on complète avec l’eau jusqu’au trait' },
    { nom: 'meme_quantite', duree: 1, motif: 'la quantité de soluté n’a pas changé : C₀·V₀ = C₁·V₁' },
    { nom: 'facteur', duree: 1, motif: 'C₁ = C₀ / F : diluée F fois' },
  ],
  // 11 décembre 2026 : la vue NOUVELLE de la diapositive ci_z4b_couples (le bécher réel de l’exemple A, puis la loupe).
  couples: [
    { nom: 'flacons', duree: 1, motif: 'le bécher d’eau oxygénée H₂O₂ et le bécher d’iodure de potassium acidifié (KI + acide), incolores' },
    { nom: 'general', duree: 1, motif: 'un couple : Ox + n e⁻ ⇌ Red' },
    { nom: 'melange', duree: 2.6, motif: 'on verse H₂O₂ dans le bécher : le mélange, d’abord incolore, commence à jaunir ; la loupe montre H₂O₂, H⁺ et I⁻' },
    { nom: 'couple_1', duree: 1, motif: 'le couple H₂O₂/H₂O' },
    { nom: 'capte', duree: 1.4, motif: 'H₂O₂ est l’oxydant : il capte les électrons (allumé dans la loupe)' },
    { nom: 'demi_1', duree: 1.2, motif: 'H₂O₂ + 2H⁺ + 2e⁻ ⇌ 2H₂O' },
    { nom: 'couple_2', duree: 1, motif: 'le couple I₂/I⁻' },
    { nom: 'cede', duree: 1.4, motif: 'I⁻ est le réducteur : il cède son électron (allumé dans la loupe)' },
    { nom: 'demi_2', duree: 1.2, motif: '2I⁻ ⇌ I₂ + 2e⁻' },
    { nom: 'echange', duree: 3, motif: 'dans la loupe, les 2 électrons des I⁻ passent à H₂O₂ : I₂ et 2 H₂O se forment' },
    { nom: 'somme', duree: 1.2, motif: 'on additionne les deux demi-équations : les 2 e⁻ se simplifient' },
    { nom: 'bilan', duree: 1.4, motif: 'H₂O₂ + 2I⁻ + 2H⁺ → I₂ + 2H₂O ; le mélange brunit (diiode)' },
  ],
};
const etapes = v => ETAPES[v];

/* ── Dessins ───────────────────────────────────────────────────────────────────────────────────────────── */
// tableau large : le titre de la diapositive le dit déjà, toute la hauteur va à la figure
function titre() { /* 11 décembre 2026 : plus de titre interne (le titre de la diapositive le dit), la figure prend la place */ }
function ecrire(c, D, nom, fn) { if (!D.commence(nom)) return; D.ecrire(c, nom); fn(); }

/* La mole (11 décembre 2026) : la loupe sur les molécules, la boîte d’œufs, la caisse « 1 mol », puis la VRAIE pesée :
 * le bécher d’eau posé sur la balance, l’afficheur qui monte ; la masse lue vole vers n = m / M ; l’éprouvette pour un liquide. */
const LP = { x: 100, y: 98, r: 78 }, OE = { x: 222, y: 56, k: 1.12 }, CA = { x: 478, y: 50, w: 266, h: 118 };
const BAL = { cx: 160, y: 304 };
const oeufXY = i => [OE.x + OE.k * (18 + (i % 6) * 32), OE.y + OE.k * ((i < 6 ? 30 : 50) - 8)];
function vueMole(c, D) {
  const ctx = c.ctx, m = R.masse_g, n = m / 18, t = horloge();
  ecrire(c, D, 'entites', () => {
    c.direct(() => {
      RD.lentille(ctx, LP.x, LP.y, LP.r, [120, 180, 230]);
      ctx.save(); ctx.beginPath(); ctx.arc(LP.x, LP.y, LP.r - 3, 0, 7); ctx.clip();
      const r = hasard(3);
      for (let k = 0; k < 44; k++) { const a = r() * 6.28, d = Math.sqrt(r()) * (LP.r - 10); eau(ctx, LP.x + d * Math.cos(a) + 2 * Math.sin(t * 1.3 + k), LP.y + d * Math.sin(a) + 2 * Math.cos(t * 1.1 + k), .6); }
      ctx.restore(); P.loupeCadre(ctx, LP.x, LP.y, LP.r, Math.PI * .8);
    });
    encre(c, D, LP.x - LP.r - 8, LP.y - LP.r - 8, LP.x + LP.r + 8, LP.y + LP.r + 8);
    c.texte('des molécules d’eau', LP.x, 200, { couleur: 'blanc', taille: 18, align: 'center' });
    c.repere('entites', LP.x - LP.r, LP.y - LP.r, 2 * LP.r, 2 * LP.r, 'des molécules d’eau vues à la loupe : trop nombreuses');
  });
  ecrire(c, D, 'douzaine', () => {
    c.direct(() => { ctx.save(); ctx.translate(OE.x, OE.y); ctx.scale(OE.k, OE.k); oeufs(ctx, 0, 0); ctx.restore(); });
    encre(c, D, OE.x, OE.y + 20, OE.x + 196 * OE.k, OE.y + 74 * OE.k);
    c.repere('douzaine', OE.x - 4, OE.y + 6, 196 * OE.k + 8, 80, 'la douzaine : 12 œufs');
  });
  // Les œufs comptés un à un : halo fort sur l’œuf en cours, doux sur les œufs déjà comptés ; son numéro à côté.
  let dernier = 0; for (let k = 1; k <= 12; k++) if (D.commence(`oeuf_${k}`)) dernier = k;
  for (let k = 0; k < 12; k++) {
    const [ex, ey] = oeufXY(k), nom = `oeuf_${k + 1}`, fort = k + 1 === dernier && !D.vu('oeuf_12');
    if (D.commence(nom)) c.direct(() => { ctx.save(); ctx.strokeStyle = fort ? 'rgba(250,204,21,.95)' : 'rgba(250,204,21,.45)'; ctx.lineWidth = fort ? 2.6 : 1.4;
      if (fort) { ctx.fillStyle = 'rgba(250,204,21,.25)'; ctx.beginPath(); ctx.ellipse(ex, ey, 15, 18, 0, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.ellipse(ex, ey, 14, 17, 0, 0, 7); ctx.stroke(); ctx.restore(); });
    ecrire(c, D, nom, () => c.texte(String(k + 1), ex, k < 6 ? ey - 22 : ey + 38, { couleur: 'jaune', taille: 17, align: 'center' }));
    c.repere(nom, ex - 14, ey - 17, 28, 34, `l’œuf numéro ${k + 1}${D.commence(nom) ? '' : ' (pas encore compté)'}`);
  }
  ecrire(c, D, 'oeuf_12', () => c.texte('1 douzaine = 12 œufs', OE.x + 98 * OE.k, 196, { couleur: 'jaune', taille: 20, align: 'center' }));
  ecrire(c, D, 'paquet', () => {
    const p = lisse(D.p('paquet'));
    c.direct(() => {
      caisse(ctx, CA.x, CA.y, CA.w, CA.h);
      const r = hasard(7);
      for (let k = 0; k < 26; k++) { const x0 = LP.x + (r() - .5) * 60, y0 = LP.y + (r() - .5) * 60, x1 = CA.x + 20 + r() * (CA.w - 40), y1 = CA.y + 14 + r() * (CA.h - 28); eau(ctx, lerp(x0, x1, p), lerp(y0, y1, p) - Math.sin(p * Math.PI) * 60, .5); }
    });
    encre(c, D, CA.x - 4, CA.y, CA.x + CA.w + 4, CA.y + CA.h + 6);
    c.texte('1 mole = 6,02·10²³ entités', CA.x + CA.w / 2, 34, { couleur: 'jaune', taille: 21, align: 'center' });
    c.repere('mole', CA.x - 6, 12, CA.w + 12, CA.h + 46, 'la mole : un paquet de 6,02·10²³ entités');
  });
  ecrire(c, D, 'millimole', () => {
    c.texte('1 mmol = 10⁻³ mol', CA.x + CA.w / 2, 198, { couleur: 'blanc', taille: 20, align: 'center' });
    c.repere('millimole', CA.x, 178, CA.w, 28, '1 mmol = 10⁻³ mol');
  });
  // La pesée : le bécher se pose (0 → 0,35), puis l’afficheur monte de 0 à m (0,4 → 0,85).
  const pM = D.p('masse'), pose = lisse(pM / .35), lu = D.commence('masse') ? m * lisse((pM - .4) / .45) : 0;
  const BW = 100, BH = 64 + 30 * Math.min(1, m / 90);
  if (D.commence('masse')) c.direct(() => {
    balance(ctx, BAL.cx, BAL.y, lu, true);
    const yb = BAL.y - 2 - BH - (1 - pose) * 26;
    LC.becher(ctx, { x: BAL.cx - BW / 2, y: yb, w: BW, h: BH }, .3 + .5 * Math.min(1, m / 90), LC.SOLUTIONS.incolore, .3 + .7 * pose);
    LR.etiquette(ctx, BAL.cx - 8, yb + BH * .62, 'eau', { taille: 16, angle: -.02 });
  });
  ecrire(c, D, 'masse', () => {
    encre(c, D, BAL.cx - 124, BAL.y - BH - 6, BAL.cx + 124, BAL.y + 96);
    c.texte('n = ⟦m|M⟧', 300, 268, { couleur: 'jaune', taille: 30 });
    c.repere('relation', 292, 232, 240, 58, 'n = m / M');
    c.repere('balance', BAL.cx - 124, BAL.y - BH - 8, 248, BH + 104, `la balance : elle affiche m = ${fr(m, 1)} g`);
  });
  ecrire(c, D, 'eau', () => {
    const e = { x: BAL.cx - 74, y: BAL.y + 32, w: 148, h: 44 }, A = [e.x + e.w / 2, e.y + e.h / 2], B = [372, 382];
    c.direct(() => LR.envol(ctx, A, B, D.p('eau') / .6, { col: [124, 252, 154], texte: `${fr(m, 0)} g`, arrivee: D.vu('eau') ? 0 : 1 }));
    c.texte('M(H₂O) = 18 g/mol', 300, 330, { couleur: 'blanc', taille: 20 });
    c.direct(() => c.texte(`n = ⟦${fr(m, 0)}|18⟧ = ${fr(n, 1)} mol`, 300, 392, { couleur: 'vert', taille: 23 }));
    c.repere('eau', 292, 306, 250, 112, `eau : M = 18 g/mol ; m = ${fr(m, 0)} g → n = ${fr(n, 1)} mol`);
  });
  ecrire(c, D, 'liquide', () => {
    const pL = lisse(D.p('liquide'));
    c.direct(() => { const yl = eprouvetteDroite(ctx, 590, 226, 404, 34, .72 * pL, [112, 194, 248, .5]); LR.etiquette(ctx, 590, 392 - 40, 'eau', { taille: 14 }); void yl; });
    encre(c, D, 566, 224, 614, 406);
    c.texte('V = 36 mL', 626, 258, { couleur: 'blanc', taille: 19 });
    c.texte('ρ = 1 g/mL', 626, 294, { couleur: 'blanc', taille: 19 });
    c.texte('m = ρ·V', 626, 334, { couleur: 'jaune', taille: 21 });
    c.texte('m = 36 g', 626, 370, { couleur: 'vert', taille: 20 });
    c.texte('n = 2,0 mol', 626, 404, { couleur: 'vert', taille: 20 });
    c.repere('liquide', 560, 222, 196, 192, 'un liquide : V = 36 mL, m = ρ·V = 36 g, n = 2,0 mol');
  });
}

/* La concentration (11 décembre 2026) : les cristaux bleus du verre de montre tombent dans la fiole jaugée de 100 mL,
 * on complète au trait (la solution bleue), puis la même quantité dans une fiole de 200 mL : bleu plus pâle. */
function vueConcentration(c, D) {
  const ctx = c.ctx, V = R.volume_ml, n = 2.0, C = n / (V / 1000), C2 = n / 0.2;
  const CU = LC.SOLUTIONS.cuivre, coul = C => [CU[0], CU[1], CU[2], Math.min(.86, .1 + C / 46)];
  const VM = { x: 64, y: 360 }, F1 = { cx: 232, yH: 54, yB: 404, R: 60 + 25 * (V - 50) / 200 }, F2 = { cx: 440, yH: 46, yB: 404, R: 90 };
  const geo = F => { const cy = F.yB - F.R * .92, yCol = cy - F.R * .86; return { cy, yCol, jauge: F.yH + (yCol - F.yH) * .45 }; };
  const g1 = geo(F1), g2 = geo(F2);
  const pD = D.p('dissoudre'), tombe = clamp01(pD / .35), remplit = lisse((pD - .35) / .65);
  ecrire(c, D, 'solute', () => {
    c.direct(() => verreMontre(ctx, VM.x, VM.y, 46, Math.round(16 * (1 - tombe)), CU));
    encre(c, D, VM.x - 48, VM.y - 30, VM.x + 48, VM.y + 12);
    c.texte('n = 2,0 mmol', VM.x, VM.y + 40, { couleur: 'blanc', taille: 19, align: 'center' });
    c.repere('solute', VM.x - 52, VM.y - 34, 104, 82, 'le soluté : n = 2,0 mmol de cristaux');
  });
  ecrire(c, D, 'dissoudre', () => {
    c.direct(() => {
      const surf = remplit > 0 ? lerp(F1.yB - 6, g1.jauge, remplit) : null;
      RD.fiole(ctx, F1.cx, F1.yH, F1.yB, F1.R, { surface: surf, liquide: coul(C * (.35 + .65 * remplit)), jauge: g1.jauge, bouchon: D.vu('dissoudre') });
      if (tombe > 0 && tombe < 1) { const r = hasard(9); for (let k = 0; k < 8; k++) { const q = clamp01(tombe * 1.3 - k * .04); if (q <= 0 || q >= 1) continue; const x = lerp(VM.x + (r() - .5) * 40, F1.cx, q), y = lerp(VM.y - 8, F1.yH + 30, q) - Math.sin(q * Math.PI) * 120; ctx.fillStyle = rgba([CU[0] + 30, CU[1] + 40, 250], .95); ctx.fillRect(x - 3, y - 3, 6, 6); } }
      LR.etiquette(ctx, F1.cx, g1.cy + F1.R * .3, `${fr(V, 0)} mL`, { taille: 17, sous: D.commence('relation') ? `C = ${fr(C, 0)} mmol/L` : undefined, w: D.commence('relation') ? 118 : undefined });
    });
    encre(c, D, F1.cx - F1.R, F1.yH - 12, F1.cx + F1.R, F1.yB + 4);
    c.repere('becher', F1.cx - F1.R, F1.yH - 10, 2 * F1.R, F1.yB - F1.yH + 14, `la fiole jaugée : n = 2,0 mmol dans V = ${fr(V, 0)} mL`);
  });
  ecrire(c, D, 'relation', () => {
    c.texte('C = ⟦n|V⟧', 568, 92, { couleur: 'jaune', taille: 32 });
    c.direct(() => c.texte(`C = ⟦2,0 mmol|${fr(V / 1000, 3)} L⟧`, 568, 176, { couleur: 'blanc', taille: 20 }));
    c.direct(() => c.texte(`C = ${fr(C, 0)} mmol/L`, 568, 232, { couleur: 'vert', taille: 23 }));
    c.repere('relation', 560, 52, 196, 192, 'C = n / V');
  });
  ecrire(c, D, 'plus_eau', () => {
    const p = lisse(D.p('plus_eau'));
    c.direct(() => {
      RD.fiole(ctx, F2.cx, F2.yH, F2.yB, F2.R, { surface: lerp(F2.yB - 6, g2.jauge, p), liquide: coul(lerp(C2 * 4, C2, p)), jauge: g2.jauge, bouchon: p >= 1 });
      LR.etiquette(ctx, F2.cx, g2.cy + F2.R * .3, '200 mL', { taille: 17, sous: p >= .9 ? `C = ${fr(C2, 0)} mmol/L` : undefined, w: p >= .9 ? 118 : undefined });
    });
    encre(c, D, F2.cx - F2.R, F2.yH - 12, F2.cx + F2.R, F2.yB + 4);
    c.repere('becher_2', F2.cx - F2.R, F2.yH - 10, 2 * F2.R, F2.yB - F2.yH + 14, 'la même quantité dans 200 mL : C = 10 mmol/L');
  });
  ecrire(c, D, 'n_cv', () => {
    c.texte('n = C · V', 568, 330, { couleur: 'jaune', taille: 30 });
    c.repere('n_cv', 560, 300, 196, 44, 'n = C · V');
  });
}

/* L’ion (11 décembre 2026) : noyau (protons roses, neutrons gris) et électrons bleu ciel du lexique ; l’électron part ou
 * arrive pour de vrai, l’anneau de charge du lexique se pose ; puis un bécher d’eau salée où les ions bougent et la lampe s’allume. */
const AT = [{ cx: 120, cy: 112 }, { cx: 380, cy: 112 }, { cx: 640, cy: 112 }], ORB = 60;
function noyau(ctx, cx, cy, nP, nN) {
  const pts = []; let p = 0, q = 0;
  for (let k = 0; k < nP + nN; k++) { const a = k * 2.4, d = 7.5 * Math.sqrt(k), pr = (k % 2 === 0 && p < nP) || q >= nN; if (pr) p++; else q++; pts.push([cx + d * Math.cos(a), cy + d * Math.sin(a), pr]); }
  for (const [x, y, pr] of pts.slice().reverse()) if (pr) LX.proton(ctx, x, y, { r: 8, nom: '+', taille: 12 }); else LX.neutron(ctx, x, y, { r: 8 });
}
function orbite(ctx, cx, cy) { ctx.save(); ctx.strokeStyle = 'rgba(147,197,253,.4)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(cx, cy, ORB, 0, 7); ctx.stroke(); ctx.restore(); }
function vueIon(c, D) {
  const ctx = c.ctx, t = horloge(), rot = t * .35;
  const eOrb = (cx, cy, k, n) => { const a = k / n * Math.PI * 2 + rot; return [cx + ORB * Math.cos(a), cy + ORB * Math.sin(a)]; };
  const elec = (x, y, a = 1) => LX.electron(ctx, x, y, { r: 10, alpha: a });
  // Na : 3 électrons (modèle simplifié), il en perd un.
  ecrire(c, D, 'atome', () => {
    const { cx, cy } = AT[0], p = lisse(D.p('perd'));
    c.direct(() => {
      orbite(ctx, cx, cy); noyau(ctx, cx, cy, 3, 3);
      for (let k = 0; k < 3; k++) { const [x, y] = eOrb(cx, cy, k, 3); if (k === 0 && D.commence('perd')) elec(lerp(x, cx + 112, p), lerp(y, cy - 84, p)); else elec(x, y); }
      if (D.vu('perd')) LX.charge(ctx, cx, cy, ORB + 14, 1, { taille: 24 });
    });
    encre(c, D, cx - ORB - 26, cy - ORB - 26, cx + ORB + 26, cy + ORB + 12);
    c.texte('atome Na : neutre', cx, 212, { couleur: 'blanc', taille: 19, align: 'center' });
    c.repere('atome', cx - ORB - 10, cy - ORB - 10, 2 * ORB + 20, 2 * ORB + 20, 'l’atome de sodium : 3 + et 3 −, neutre');
  });
  ecrire(c, D, 'perd', () => {
    c.texte('→ Na⁺ : ion positif', AT[0].cx, 244, { couleur: 'rose', taille: 19, align: 'center' });
    c.repere('cation', AT[0].cx - 100, 224, 200, 28, 'Na⁺ : ion positif');
  });
  ecrire(c, D, 'gagne', () => {
    const { cx, cy } = AT[1], p = lisse(D.p('gagne'));
    c.direct(() => {
      orbite(ctx, cx, cy); noyau(ctx, cx, cy, 3, 3);
      for (let k = 0; k < 3; k++) { const [x, y] = eOrb(cx, cy, k, 4); elec(x, y); }
      const [x4, y4] = eOrb(cx, cy, 3, 4); elec(lerp(cx + 120, x4, p), lerp(cy - 86, y4, p));
      if (D.vu('gagne')) LX.charge(ctx, cx, cy, ORB + 14, -1, { taille: 24 });
    });
    encre(c, D, cx - ORB - 26, cy - ORB - 26, cx + ORB + 26, cy + ORB + 12);
    c.texte('atome Cl : neutre', cx, 212, { couleur: 'blanc', taille: 19, align: 'center' });
    c.texte('→ Cl⁻ : ion négatif', cx, 244, { couleur: 'cyan', taille: 19, align: 'center' });
    c.repere('anion', cx - 100, cy - ORB - 10, 200, 190, 'Cl⁻ : ion négatif');
  });
  ecrire(c, D, 'proton', () => {
    const { cx, cy } = AT[2], p = lisse(D.p('proton'));
    c.direct(() => {
      orbite(ctx, cx, cy); LX.proton(ctx, cx, cy, { r: 12 });
      const [x, y] = eOrb(cx, cy, 0, 1); elec(lerp(x, cx + 96, p), lerp(y, cy - 80, p));
      if (D.vu('proton')) LX.charge(ctx, cx, cy, 24, 1, { taille: 22 });
    });
    encre(c, D, cx - ORB - 26, cy - ORB - 26, cx + ORB + 26, cy + ORB + 12);
    c.texte('atome H : 1 p, 1 e⁻', cx, 212, { couleur: 'blanc', taille: 19, align: 'center' });
    c.texte('→ H⁺ : un proton seul', cx, 244, { couleur: 'rose', taille: 19, align: 'center' });
    c.repere('proton', cx - 105, cy - ORB - 10, 210, 190, 'H⁺ : un proton seul');
  });
  // L’eau salée : électrodes, fils, pile et lampe ; Na⁺ vers l’électrode −, Cl⁻ vers l’électrode +.
  const BK = { x: 40, y: 286, w: 300, h: 120 };
  ecrire(c, D, 'solution', () => {
    const on = lisse(D.p('solution'));
    c.direct(() => {
      LC.becher(ctx, BK, .8, LC.SOLUTIONS.incolore);
      const ys = BK.y + BK.h - 3 - .8 * (BK.h - 16);
      ctx.save(); ctx.beginPath(); ctx.rect(BK.x + 4, ys + 4, BK.w - 8, BK.y + BK.h - ys - 8); ctx.clip();
      const r = hasard(11);
      for (let k = 0; k < 14; k++) {
        const pos = k % 2 === 0, x0 = BK.x + 50 + r() * (BK.w - 100), y = ys + 14 + r() * (BK.y + BK.h - ys - 30) + 3 * Math.sin(t * 2 + k);
        const larg = BK.w - 110, x = BK.x + 55 + (((x0 - BK.x - 55 + (pos ? -1 : 1) * t * 16 * on) % larg) + larg) % larg;
        LC.ion(ctx, x, y, 10, pos ? 'Na⁺' : 'Cl⁻');
      }
      ctx.restore();
      // électrodes
      for (const [x, col] of [[BK.x + 28, '#4b5563'], [BK.x + BK.w - 28, '#9ca3af']]) { ctx.fillStyle = col; ctx.fillRect(x - 4, BK.y - 18, 8, BK.h - 6); }
      // fils, pile, lampe
      ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(BK.x + 28, BK.y - 18); ctx.lineTo(BK.x + 28, 272); ctx.lineTo(400, 272); ctx.lineTo(400, 300); ctx.moveTo(BK.x + BK.w - 28, BK.y - 18); ctx.lineTo(BK.x + BK.w - 28, 280); ctx.lineTo(372, 280); ctx.lineTo(372, 380); ctx.lineTo(456, 380); ctx.lineTo(456, 340); ctx.stroke();
      const gP = ctx.createLinearGradient(380, 0, 420, 0); gP.addColorStop(0, '#374151'); gP.addColorStop(.5, '#6b7280'); gP.addColorStop(1, '#1f2937');
      ctx.fillStyle = gP; ctx.beginPath(); ctx.roundRect(386, 300, 28, 50, 4); ctx.fill(); ctx.fillStyle = '#d1d5db'; ctx.fillRect(394, 295, 12, 6);
      ctx.strokeStyle = '#1f2937'; ctx.beginPath(); ctx.moveTo(400, 350); ctx.lineTo(400, 380); ctx.stroke();
      if (on > 0) LR.halo(ctx, 456, 318, 46 * on, [253, 224, 71], on);
      const gL = ctx.createRadialGradient(452, 312, 2, 456, 318, 20); gL.addColorStop(0, on > .2 ? '#fffbe6' : 'rgba(230,240,250,.5)'); gL.addColorStop(1, on > .2 ? `rgba(253,224,71,${.5 + .4 * on})` : 'rgba(200,220,240,.2)');
      ctx.fillStyle = gL; ctx.beginPath(); ctx.arc(456, 318, 18, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(230,240,250,.8)'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#9aa3ab'; ctx.fillRect(448, 334, 16, 10);
    });
    encre(c, D, BK.x - 8, 266, 480, BK.y + BK.h + 6);
    c.texte('Na⁺ et Cl⁻ bougent dans l’eau', 500, 318, { couleur: 'blanc', taille: 19, max: 250 });
    c.texte('→ le courant passe', 500, 352, { couleur: 'vert', taille: 19 });
    c.repere('solution', BK.x - 6, 262, 720, 152, 'la solution ionique : les ions bougent, la lampe s’allume');
  });
}

/* L’équation (11 décembre 2026) : sous l’équation, chaque coefficient allumé à son tour au-dessus de SES molécules peintes ;
 * la recette faite une fois (les réactifs vont à la flèche, l’éclair, les produits apparaissent), puis f fois. */
const COLS = [{ x: 82, n: 1, nom: 'H₂O₂' }, { x: 210, n: 2, nom: 'I⁻' }, { x: 330, n: 2, nom: 'H⁺' }, { x: 520, n: 1, nom: 'I₂' }, { x: 660, n: 2, nom: 'H₂O' }], XFL = 425;
function molCol(ctx, i, x, y, k = 2.2, a = 1) {
  if (i === 0) RD.molecule(ctx, 'H2O2', x, y, k, 0, a);
  else if (i === 1) iodure(ctx, x, y, k, a);
  else if (i === 2) proton(ctx, x, y, 4.6 * k, a);
  else if (i === 3) RD.molecule(ctx, 'I2', x, y, k, 0, a);
  else RD.molecule(ctx, 'H2O', x, y, k, 0, a);
}
function vueEquation(c, D) {
  const ctx = c.ctx;
  ecrire(c, D, 'equation', () => {
    c.texte('H₂O₂ + 2I⁻ + 2H⁺ → I₂ + 2H₂O', 380, 46, { couleur: 'blanc', taille: 28, align: 'center' });
    c.repere('equation', 70, 16, 620, 40, 'l’équation');
  });
  const pc = D.p('coefficients'), courant = Math.min(4, Math.floor(pc * 5));
  const pU = D.p('une_fois'), va = lisse(pU / .5), apparait = lisse((pU - .55) / .45);
  ecrire(c, D, 'coefficients', () => {
    COLS.forEach((col, i) => {
      if (pc * 5 < i) return;
      const fort = i === courant && !D.vu('coefficients');
      c.direct(() => { ctx.save(); ctx.fillStyle = fort ? 'rgba(250,204,21,.28)' : 'rgba(250,204,21,.1)'; ctx.strokeStyle = fort ? 'rgba(250,204,21,.95)' : 'rgba(250,204,21,.55)'; ctx.lineWidth = fort ? 2.6 : 1.6;
        ctx.beginPath(); ctx.arc(col.x, 94, 19, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); });
      c.texte(String(col.n), col.x, 103, { couleur: 'jaune', taille: 24, align: 'center' });
    });
    c.direct(() => {
      COLS.forEach((col, i) => {
        for (let j = 0; j < col.n; j++) {
          const y = col.n === 1 ? 162 : 142 + j * 44;
          if (i < 3) { const x = lerp(col.x, XFL - 24, va), yy = lerp(y, 162, va); if (D.vu('une_fois')) molCol(ctx, i, col.x, y, 2.2, .22); else if (va < 1) molCol(ctx, i, x, yy, 2.2, 1 - .8 * lisse((pU - .35) / .2)); }
          else molCol(ctx, i, col.x, y, 2.2, D.commence('une_fois') ? .18 + .82 * apparait : .18);
        }
      });
      if (pU > .4 && pU < .75) RD.choc(ctx, XFL, 162, 26, 1 - Math.abs(pU - .55) / .2);
    });
    encre(c, D, 40, 70, 720, 196);
    c.repere('coefficients', 60, 72, 640, 46, 'les coefficients : 1, 2, 2 → 1, 2');
  });
  ecrire(c, D, 'une_fois', () => {
    c.fleche(XFL - 8, 166, XFL + 34, 166, { couleur: 'blanc', largeur: 2.4 });
    c.texte('1 fois', XFL + 12, 218, { couleur: 'jaune', taille: 19, align: 'center' });
    c.repere('molecules', 40, 118, 680, 110, 'une fois la recette : 1 H₂O₂ + 2 I⁻ (+ 2 H⁺) → 1 I₂ + 2 H₂O');
  });
  ecrire(c, D, 'trois_fois', () => {
    const f = R.fois, p = lisse(D.p('trois_fois'));
    c.direct(() => {
      for (let k = 0; k < f; k++) RD.molecule(ctx, 'H2O2', 40 + k * 40, 258, 1.4, 0, p);
      for (let k = 0; k < 2 * f; k++) iodure(ctx, 36 + k * 30, 292, 1.25, p);
      for (let k = 0; k < 2 * f; k++) proton(ctx, 36 + k * 30, 322, 7, p);
      for (let k = 0; k < f; k++) RD.molecule(ctx, 'I2', 480 + k * 44, 264, 1.4, 0, p);
      for (let k = 0; k < 2 * f; k++) RD.molecule(ctx, 'H2O', 476 + k * 26, 304, 1.4, 0, p);
    });
    encre(c, D, 20, 240, 740, 336);
    c.fleche(XFL - 30, 292, XFL + 30, 292, { couleur: 'blanc', largeur: 2.2 });
    c.direct(() => c.texte(`${f} H₂O₂ + ${2 * f} I⁻ + ${2 * f} H⁺ → ${f} I₂ + ${2 * f} H₂O`, 380, 364, { couleur: 'blanc', taille: 21, align: 'center' }));
    c.texte('2 I⁻ pour 1 H₂O₂', 740, 404, { couleur: 'jaune', taille: 20, align: 'right' });
    c.repere('proportions', 20, 236, 720, 136, 'plusieurs fois la recette');
  });
  ecrire(c, D, 'recette', () => {
    c.direct(() => {
      ctx.save(); const e = ctx.createRadialGradient(36, 392, 2, 40, 398, 16); e.addColorStop(0, '#fffaf0'); e.addColorStop(.6, '#f1e3c8'); e.addColorStop(1, '#c9b48e');
      ctx.fillStyle = e; ctx.beginPath(); ctx.ellipse(40, 398, 12, 15, 0, 0, 7); ctx.fill(); ctx.restore();
      LR.lait(ctx, 78, 414, 36, 0); LR.lait(ctx, 106, 414, 36, 0);
    });
    encre(c, D, 26, 376, 124, 416);
    c.texte('recette : 1 œuf + 2 verres de lait', 134, 406, { couleur: 'orange', taille: 19, max: 330 });
    c.repere('recette', 20, 376, 450, 42, 'une recette : 1 œuf et 2 verres de lait');
  });
}

const G = { x0: 70, y0: 382, w: 430, h: 320, tm: 32, xm: 2.4 };
const gx = t => G.x0 + t / G.tm * G.w, gy = x => G.y0 - x / G.xm * G.h;
const courbeX = t => 2 * (1 - Math.exp(-t / 8)), penteX = t => .25 * Math.exp(-t / 8);
function vuePente(c, D) {
  const ctx = c.ctx;
  c.axe(G.x0, G.y0, G.x0 + G.w + 14, G.y0, [0, 8, 16, 24, 32].map(t => [t / G.tm * G.w / (G.w + 14), String(t)]), { taille: 16 });
  c.axe(G.x0, G.y0, G.x0, G.y0 - G.h - 14, [0, 1, 2].map(x => [x / G.xm * G.h / (G.h + 14), String(x)]), { taille: 16, vertical: true });
  c.texte('t (min)', G.x0 + G.w + 14, G.y0 + 34, { couleur: 'blanc', taille: 17, align: 'right' });
  c.texte('x (mmol)', G.x0 + 10, G.y0 - G.h - 18, { couleur: 'blanc', taille: 17 });
  const RX = 540;
  const droiteVisible = !D.commence('courbe');
  ecrire(c, D, 'droite', () => {
    if (droiteVisible) c.ligne(gx(0), gy(0), gx(22), gy(2.2), { couleur: 'cyan', largeur: 2.8 });
    c.repere('droite', G.x0, G.y0 - G.h, G.w, G.h, 'la droite');
  });
  ecrire(c, D, 'triangle', () => {
    if (droiteVisible) { c.ligne(gx(8), gy(.8), gx(16), gy(.8), { couleur: 'orange', largeur: 2.4 }); c.ligne(gx(16), gy(.8), gx(16), gy(1.6), { couleur: 'orange', largeur: 2.4 }); c.texte('Δt = 8 min', gx(12), gy(.8) + 24, { couleur: 'orange', taille: 18, align: 'center' }); c.texte('Δx = 0,8', gx(16) + 8, gy(1.2) + 6, { couleur: 'orange', taille: 18 }); }
    c.repere('triangle', gx(8) - 6, gy(1.6) - 6, gx(16) - gx(8) + 90, gy(.8) - gy(1.6) + 34, 'le triangle Δt, Δx');
  });
  ecrire(c, D, 'pente', () => {
    c.texte('pente = ⟦Δx|Δt⟧', RX, 96, { couleur: 'jaune', taille: 27 });
    c.texte('= ⟦0,8|8⟧ = 0,1 mmol/min', RX, 166, { couleur: 'vert', taille: 20 });
    c.repere('pente', RX - 6, 56, 216, 130, 'pente = Δx / Δt');
  });
  ecrire(c, D, 'courbe', () => {
    const p = D.p('courbe');
    c.direct(() => c.courbe(u => [gx(u * 32 * p), gy(courbeX(u * 32 * p))], 80, { net: true, couleur: 'cyan', largeur: 2.8 }));
    c.repere('courbe', G.x0, G.y0 - G.h, G.w, G.h, 'la courbe x(t)');
  });
  const t0 = R.date_min, x0 = courbeX(t0), s = penteX(t0);
  ecrire(c, D, 'tangente', () => {
    const a = Math.max(0, t0 - 9), b = Math.min(32, t0 + 9);
    c.direct(() => {
      c.ligne(gx(a), gy(Math.max(0, x0 + s * (a - t0))), gx(b), gy(Math.min(2.4, x0 + s * (b - t0))), { couleur: 'orange', largeur: 2.8 });
      c.point(gx(t0), gy(x0), 6, 'jaune');
      c.texte(`t = ${fr(t0, 0)} min : ${fr(s, 2)} mmol/min`, RX, 330, { couleur: 'vert', taille: 18, max: 216 });
    });
    c.texte('tangente :', RX, 236, { couleur: 'orange', taille: 21 });
    c.texte('pente = ⟦dx|dt⟧', RX, 288, { couleur: 'jaune', taille: 25 });
    c.repere('tangente', RX - 6, 212, 216, 128, 'la tangente et sa pente');
  });
  // Vue de très près (la loupe) : autour du point, la courbe et la tangente se confondent.
  const LO = { x: gx(25), y: gy(.66), r: 62 }, Z = 7;
  ecrire(c, D, 'loupe', () => {
    const pL = lisse(D.p('loupe'));
    c.direct(() => {
      ctx.save(); ctx.globalAlpha = pL;
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(gx(t0), gy(x0)); ctx.lineTo(LO.x - LO.r * .7, LO.y - LO.r * .7); ctx.stroke(); ctx.setLineDash([]);
      RD.lentille(ctx, LO.x, LO.y, LO.r, [120, 180, 230]);
      ctx.save(); ctx.beginPath(); ctx.arc(LO.x, LO.y, LO.r - 3, 0, 7); ctx.clip();
      const sx = G.w / G.tm * Z, sy = G.h / G.xm * Z, X = t => LO.x + (t - t0) * sx, Y = x => LO.y - (x - x0) * sy;
      ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(t0 - 3), Y(x0 - 3 * s)); ctx.lineTo(X(t0 + 3), Y(x0 + 3 * s)); ctx.stroke();
      ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2.6; ctx.beginPath(); for (let k = 0; k <= 30; k++) { const tt = t0 - 3 + k / 5; if (k) ctx.lineTo(X(tt), Y(courbeX(tt))); else ctx.moveTo(X(tt), Y(courbeX(tt))); } ctx.stroke();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(LO.x, LO.y, 5, 0, 7); ctx.fill();
      ctx.restore(); P.loupeCadre(ctx, LO.x, LO.y, LO.r, Math.PI * .25);
      ctx.restore();
    });
    encre(c, D, LO.x - LO.r - 6, LO.y - LO.r - 6, LO.x + LO.r + 6, LO.y + LO.r + 6);
    c.texte('de très près : une droite', RX, 386, { couleur: 'blanc', taille: 18, max: 216 });
    c.repere('loupe', LO.x - LO.r, LO.y - LO.r, 2 * LO.r, 2 * LO.r, 'la loupe : de très près, la courbe ressemble à sa tangente');
  });
}

/* La pression d’un gaz (11 décembre 2026) : ballon fermé, molécules qui frappent la paroi (éclairs), manomètre à AFFICHEUR
 * (le même boîtier sombre à écran vert que partout) dont la valeur monte quand on ajoute du gaz, et sa jauge lumineuse. */
const GZ = { cx: 196, cy: 270, r: 126 }, MANO = { x: 420, y: 44, w: 240, h: 118 };
const pressionHPa = N => Math.round(1013 * N / 24);
let P_LU = null, P_T = 0;
function vueGaz(c, D) {
  const ctx = c.ctx, { cx, cy, r } = GZ, N = R.molecules, t = horloge();
  const cible = pressionHPa(N), dt = Math.min(.1, t - P_T); P_T = t;
  P_LU = P_LU == null ? cible : P_LU + (cible - P_LU) * Math.min(1, dt * 2.5);
  ecrire(c, D, 'ballon', () => {
    c.direct(() => {
      ballon(ctx, cx, cy, r);
      ctx.save(); ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy - r - 62); ctx.lineTo(cx, cy - r - 80); ctx.lineTo(MANO.x - 30, cy - r - 80); ctx.lineTo(MANO.x - 30, MANO.y + MANO.h / 2); ctx.lineTo(MANO.x, MANO.y + MANO.h / 2); ctx.stroke(); ctx.restore();
      const e = LR.afficheur(ctx, MANO, `${Math.round(P_LU)} hPa`, { taille: 30 });
      const part = Math.min(1, P_LU / 2600), jx = MANO.x + 64, jw = MANO.w - 80, jy = MANO.y + MANO.h - 20;
      ctx.save(); ctx.fillStyle = '#111827'; ctx.fillRect(jx, jy, jw, 9);
      for (let k = 0; k < 12; k++) if ((k + .5) / 12 <= part) { ctx.fillStyle = k < 8 ? '#4ade80' : k < 10 ? '#facc15' : '#f87171'; ctx.fillRect(jx + 1 + k * jw / 12, jy + 1, jw / 12 - 2, 7); }
      ctx.restore(); void e;
    });
    encre(c, D, cx - r - 8, cy - r - 86, cx + r + 8, cy + r + 8); encre(c, D, MANO.x, MANO.y, MANO.x + MANO.w + 4, MANO.y + MANO.h + 6);
    c.texte('ballon fermé', cx - r + 8, cy - r + 6, { couleur: 'blanc', taille: 18, align: 'right' });
    c.texte('manomètre', MANO.x + MANO.w / 2, MANO.y + MANO.h + 30, { couleur: 'blanc', taille: 18, align: 'center' });
    c.repere('ballon', cx - r, cy - r - 62, 2 * r, 2 * r + 70, 'le ballon fermé');
    c.repere('manometre', MANO.x - 4, MANO.y - 4, MANO.w + 8, MANO.h + 40, `le manomètre : il affiche ${pressionHPa(N)} hPa`);
  });
  ecrire(c, D, 'chocs', () => {
    c.direct(() => {
      const rr = hasard(13);
      for (let k = 0; k < N; k++) {
        const ax = rr() * 6.28, sp = .5 + rr(), ph = rr() * 6.28, u = Math.abs(Math.sin(t * sp * 1.6 + ph)), rad = (r - 12) * u, a = ax + t * .2;
        const x = cx + rad * Math.cos(a), y = cy + rad * Math.sin(a);
        P.sphere(ctx, x, y, 6, [148, 163, 184]);
        if (u > .965) RD.choc(ctx, cx + (r - 4) * Math.cos(a), cy + (r - 4) * Math.sin(a), 8, (u - .965) / .035);
      }
    });
    c.repere('molecules', cx - r, cy - r, 2 * r, 2 * r, 'les molécules du gaz frappent la paroi');
  });
  ecrire(c, D, 'plus', () => {
    c.direct(() => c.texte(`N = ${N} molécules`, 432, 248, { couleur: 'cyan', taille: 21 }));
    c.texte('plus de gaz → P monte', 432, 284, { couleur: 'vert', taille: 20 });
    c.repere('plus', 424, 224, 320, 70, 'plus de gaz, plus de pression');
  });
  ecrire(c, D, 'relation', () => {
    c.texte('P · V = n · R · T', 432, 338, { couleur: 'jaune', taille: 31 });
    c.repere('relation', 424, 308, 320, 40, 'P · V = n · R · T');
  });
  ecrire(c, D, 'unites', () => {
    c.texte('P (Pa) · V (m³) · n (mol) · T (K)', 432, 376, { couleur: 'blanc', taille: 18, max: 318 });
    c.texte('R = 8,31 ; T = θ + 273', 432, 406, { couleur: 'faible', taille: 17, max: 318 });
    c.repere('unites', 424, 356, 320, 58, 'les unités');
  });
}
