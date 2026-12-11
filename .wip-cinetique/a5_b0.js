
/*
 * figures.html : les figures des nationaux (?fig=fig_2016R | fig_2024N | fig_2019R | fig_2025R | fig_2017N | fig_2023N | fig_2025N |
 * fig_2021N | fig_2018R | fig_2017R), contrat cinetique_contrat_simulations.md § 8, données de cinetique_build/nationaux.md § 5.
 * Cours phys_ch10_cinetique « Suivi temporel d’une transformation, vitesse de réaction » (2e Bac PC BIOF, novembre 2026).
 * Chaque figure : moments axes · courbe · tangente (si le sujet en donne une) · une étape par pas de la démonstration (FIGS[…].demo :
 * palier, demi, lecture, point_a, point_b, pente…) · fin ; repères axe_t · axe_y · courbe · tangente · un repère par étape (même nom).
 * 19 novembre 2026 : la démonstration se joue sur la figure, qui remplit le tableau (plus de panneau ni de phrases écrites).
 * fig_2017R : le cadre de la figure du sujet (sujet_p3) s’arrête à 0,5 mol et coupe le début de la courbe ; on dessine selon le TEXTE
 * du sujet (0,6 mol d’acide au départ), axe jusqu’à 0,6 mol, et les points lus sur la figure à partir de 2 h.
 * 21 novembre 2026 (professeur règle 50) : chaque étape qui répond à une question du sujet porte son numéro tel qu’imprimé
 * (`q` : « 2.3.1 », « II.4 », « 3-2 ») : la bulle, le repère et l’explication commencent par « 2.3.1 : » ; en haut à gauche,
 * « National 2016 R, exercice 1 — question 2.3.1 » suit la question en cours. Figures recomparées aux scans (pages/sujet_pN.jpg) :
 * graduations écrites comme sur le sujet (tLab, yLab) ; fig_2025N redessinée (axe des temps 0 → 270 min, courbes relevées
 * sur le sujet, « Courbe (a) »…) ; fig_2023N : axe 0 → 30 h et n_a comme le sujet ; fig_2019R et fig_2025R : la lecture de t₁/₂
 * (questions II.5 et 3-3) ajoutée ; fig_2024N : t₁/₂ = 24 h (question 2, corrigé officiel).
 */
/* ── Formules chimiques à la craie : indices ₂ et charges ⁺ ⁻ ²⁻ rendus (sans modifier exposants.js ni le kit) ──────────
 * « MnO₄⁻ » devient « MnO_{4}^{−} » ; le découpage « _{…} » accepte tout caractère avant (« [I⁻]₀ »). */
(function () {
  const C = window.Tableau.Craie, P = C.prototype, texteAvant = P.texte, segAvant = C.segments;
  const SUP = { '⁺': '+', '⁻': '−', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
  const SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
  const chim = s => String(s).replace(/[⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, g => '^{' + [...g].map(ch => SUP[ch]).join('') + '}')
    .replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, g => '_{' + [...g].map(ch => SUB[ch]).join('') + '}');
  C.segments = function (s) {
    const out = [], re = /_\{([^}]+)\}/g; let i = 0, m;
    while ((m = re.exec(s))) { if (m.index > i) out.push(...segAvant(s.slice(i, m.index))); out.push({ t: m[1], sub: true }); i = re.lastIndex; }
    if (i < s.length) out.push(...segAvant(s.slice(i)));
    return out;
  };
  P.texte = function (s, x, y, o) { return texteAvant.call(this, chim(s), x, y, o); };
  window.chim = chim;
})();

/* ── Moteur du déroulé (copie de chimie/transformations-lentes-rapides-tableau/courbes.html, + M.finir) ─────────────────────────────────── */
const { fr, bulle, protocole } = window.Tableau;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lisse = p => p * p * (3 - 2 * p);
const lerp = (a, b, f) => a + (b - a) * f;
const fx = (v, d = 2) => fr(v, d).replace(/(,\d*?)0+$/, '$1').replace(/,$/, '');
const ECRITURE = 2.5;
function Moteur(o) {
  const q = new URLSearchParams(location.search);
  const S = { vue: o.vues.includes(q.get('fig')) ? q.get('fig') : o.vues[0], t: 0, running: false, pause: false, fait: false,
    jusqua: null, motif: '', emis: 0, dit: '', mesure: false };
  const V = o.vitesse ?? 1.7, T0 = o.T0 ?? .8, HOLD = {};
  let TL = null;
  function construire() {
    let s = T0; const ev = [];
    for (const e of o.etapes(S.vue)) {
      const anim = e.anim || 0, d = { ...e, anim, debut: s, ecrit: s + (e.ecritDes ?? anim) };
      d.fin = Math.max(s + anim, d.ecrit + (HOLD[e.nom] ?? 1.5)) + .35;
      s = d.fin; ev.push(d);
    }
    const mom = {}; for (const e of ev) mom[e.nom] = e.fin; mom.fin = s + (o.queue ?? .6);
    TL = { ev, M: mom };
  }
  const ev = nom => TL.ev.find(e => e.nom === nom);
  const M = {
    S, ev, evs: () => TL.ev, Moments: () => TL.M,
    p(nom) { const e = ev(nom); if (!e) return 0; return e.anim > 0 ? clamp((S.t - e.debut) / e.anim, 0, 1) : (S.t >= e.debut - 1e-6 ? 1 : 0); },
    commence(nom) { const e = ev(nom); return !!e && S.t > e.debut + 1e-6; },
    vu(nom) { if (nom === 'fin') return S.t >= TL.M.fin - 1e-6; const e = ev(nom); return !!e && S.t >= e.fin - 1e-6; },
    etape(c, nom, fn) {
      const e = ev(nom); if (!e) return;
      const t = c.t, cur = c.cur, comp = c.complet, w0 = e.ecrit;
      c.t = S.t > 1e5 ? 1e9 : w0 + (S.t - w0) * V; c.cur = w0;
      try { fn(); } finally { if (S.mesure) HOLD[nom] = Math.max(HOLD[nom] || 0, (c.cur - w0) / V); c.t = t; c.cur = cur; if (!S.running) c.complet = comp; }
    },
    etat() { return S.running ? 'en cours' : S.fait ? 'fin' : S.pause ? 'arrêt sur image' : 'pas encore lancée'; },
  };
  const scene = window.OndesTableau.Scene($('canvas'), (c) => o.dessiner(c, M), o.scene || {});
  const cadreBase = scene.cadre;
  scene.cadre = function (g) { const k = cadreBase.call(scene, g); if (Number.isFinite(k.t)) k.t *= ECRITURE; return k; };
  M.scene = scene; M.craie = scene.craie;
  function calculer() {
    construire();
    const t = S.t, r = S.running; S.t = 1e6; S.running = false; S.mesure = true;
    for (const k of Object.keys(HOLD)) delete HOLD[k];   // une étape dessinée en plusieurs morceaux garde le plus long (max ci-dessus)
    try { o.dessiner(scene.craie, M); } finally { S.t = t; S.running = r; S.mesure = false; }
    construire(); scene.sale = true;
  }
  const sansSouligne = s => String(s).replace(/([A-Za-zΔτθ])_\{?([A-Za-z0-9]+)\}?/g, (m, a, i) => a + (/^\d+$/.test(i) ? [...i].map(d => '₀₁₂₃₄₅₆₇₈₉'[d]).join('') : i));
  const dire = (texte, kind = '') => { texte = sansSouligne(texte); S.dit = texte; bulle($('feedback'), texte, kind); };
  const etiquette = () => { $('run').textContent = S.running ? 'Pause' : S.pause ? 'Reprendre' : S.fait ? 'Rejouer' : 'Lancer'; };
  let pont = null;
  const emettre = () => pont && pont.emettre();
  const noter = (a, d) => pont && pont.noter(a, d);
  scene.avancer = dt => {
    if (!S.running) return !!(o.anime && o.anime());
    const avant = S.t; S.t += dt;
    for (const e of TL.ev) if (avant < e.debut && S.t >= e.debut && e.bulle) dire(e.bulle());
    if (S.jusqua != null && S.t >= S.jusqua) {
      S.t = S.jusqua; S.jusqua = null; S.running = false;
      if (S.t >= TL.M.fin - 1e-6) { finir(); return true; }
      S.pause = true; etiquette(); dire('Arrêt sur image : ' + (S.motif || `t = ${fx(S.t, 1)} s`) + '.');
      noter('pause', { time_s: +S.t.toFixed(2) }); emettre(); return true;
    }
    if (S.t >= TL.M.fin) { S.t = TL.M.fin; finir(); return true; }
    if (performance.now() - S.emis > 500) { S.emis = performance.now(); emettre(); }
    return true;
  };
  function finir() { S.running = false; S.fait = true; S.pause = false; S.jusqua = null; etiquette(); dire(o.messageFin(M), 'good'); noter('measurement', o.params(M)); emettre(); }
  function start() { o.reprise && o.reprise(); S.t = 0; S.jusqua = null; S.motif = ''; S.running = true; S.pause = false; S.fait = false; etiquette(); dire(o.depart(M)); noter('start', o.params(M)); emettre(); }
  function pause() { if (!S.running) return; S.running = false; S.pause = true; S.jusqua = null; etiquette(); dire('Arrêt sur image.'); noter('pause', { time_s: +S.t.toFixed(2) }); emettre(); }
  function resume() { if (S.running) return; o.reprise && o.reprise(); if (!S.pause) return start(); S.running = true; S.pause = false; etiquette(); dire('Ça repart…'); noter('resume'); emettre(); }
  function setTime(p) {
    const t = +p.time_s; if (p.time_s === null || p.time_s === '' || !Number.isFinite(t)) return;
    o.reprise && o.reprise(); S.running = false; S.jusqua = null; S.t = clamp(t, 0, TL.M.fin); S.fait = S.t >= TL.M.fin - 1e-6; S.pause = !S.fait && S.t > 0;
    etiquette(); scene.sale = true; dire(`Arrêt sur image : t = ${fx(S.t, 1)} s.`); noter('set_time', { time_s: S.t }); emettre();
  }
  function playUntil(p) {
    const noms = o.etapes(S.vue).map(e => e.nom).concat('fin');
    const nom = noms.includes(p.moment) ? p.moment : null, cible = nom ? TL.M[nom] : +p.time_s;
    if (!Number.isFinite(cible) || (p.moment && !nom && (p.time_s == null || p.time_s === ''))) { dire(`Moment inconnu : ${p.moment}.`, 'bad'); emettre(); return; }
    o.reprise && o.reprise();
    if (S.fait || S.t >= cible - 1e-3) { S.t = 0; S.fait = false; }
    S.jusqua = clamp(cible, .01, TL.M.fin); S.motif = nom ? (o.motifs[nom] || nom) : ''; S.running = true; S.pause = false; etiquette(); dire('Observe…');
    noter('play_until', { moment: nom, time_s: S.jusqua }); emettre();
  }
  function setParameters(p) {
    p = p || {};
    const r = o.appliquer(p, M) || {};
    if (r.vue && o.vues.includes(r.vue) && r.vue !== S.vue) { S.vue = r.vue; r.change = true; r.vueChange = true; }
    if (r.change) { calculer(); if (r.vueChange) scene.reecrire(); }
    noter('set_parameters', o.params(M));
    if (r.apres) r.apres();
    else if (r.change && !r.garder) start();
    else { scene.sale = true; emettre(); }
  }
  Object.assign(M, { noter, calculer, dire, start, pause, resume, setTime, playUntil, setParameters, emettre, etiquette, finir });
  $('run').onclick = () => (S.running ? pause() : S.pause ? resume() : start());
  window.Tableau.explication(o.explications);
  const commandes = ['start', 'reset', 'pause', 'resume', 'set_time', 'set_parameters', 'play_until'];
  M.lancer = () => {
    calculer();
    const listeMoments = o.vues.map(v => `${o.vues.length > 1 ? v + ' : ' : ''}${o.etapes(v).map(e => e.nom).concat('fin').join(' | ')}`).join(' ; ');
    const config = { id: o.id, version: '1.0', title: o.titre, variants: o.vues.length > 1 ? o.vues.map(id => ({ id, label: o.titres[id] })) : [], commands: commandes,
      command_schema: { set_parameters: o.schema, set_time: { time_s: '0..fin (arrêt sur cet instant de la scène, en s ; voir moments)' },
        play_until: { moment: listeMoments, time_s: 'ou un instant en s' } } };
    pont = protocole({ id: o.id, commandes, config, texte: o.texte,
      etat: () => ({ simulation_status: S.running ? 'running' : S.fait ? 'finished' : S.pause ? 'paused' : 'idle',
        ce_qui_se_voit: o.voir(M) + (S.dit ? ` La bulle dit : « ${S.dit} »` : ''), current_variant: S.vue, time_s: +S.t.toFixed(2),
        parameters: o.params(M), moments: Object.fromEntries(Object.entries(TL.M).map(([k, v]) => [k, +v.toFixed(2)])) }),
      progression: () => (S.fait ? 1 : 0),
      executer: (cmd, p) => ({ start, reset: start, pause, resume, set_time: () => setTime(p), set_parameters: () => setParameters(p), play_until: () => playUntil(p) })[cmd]?.() });
    dire(o.depart(M));
    setTimeout(() => { if (!S.running && S.t === 0 && !S.pause && !S.fait) start(); }, 900);
  };
  return M;
}
/** Zone d’écriture du bas : le professeur efface les plus vieilles lignes (copie du modèle). */
function zoneEcriture(c, M, liste, ys, o = {}) {
  const S = M.S, x = o.x ?? 14, max = o.max ?? 730, taille = o.taille ?? 17, n = ys.length, vues = [];
  if (S.mesure) {
    for (const e of liste) M.etape(c, e.nom, () => { for (const [t, col] of e.lignes) c.texte(t, x, ys[0], { couleur: col, taille, max }); e.plus && e.plus(c); });
    return vues;
  }
  let k = -1;
  liste.forEach((e, j) => { const ev = M.ev(e.nom); if (ev && S.t > ev.ecrit + .05) k = j; });
  const garde = new Set(); let nb = 0;
  for (let j = k; j >= 0; j--) { const l = liste[j].lignes.length; if (nb + l > n) break; garde.add(j); nb += l; }
  let y = 0;
  liste.forEach((e, j) => {
    if (j > k) return;
    M.etape(c, e.nom, () => {
      if (garde.has(j)) for (const [t, col] of e.lignes) { c.texte(t, x, ys[y++], { couleur: col, taille, max }); vues.push(t); }
      e.plus && e.plus(c);
    });
  });
  return vues;
}
/** Largeur (cadre) d’une formule écrite à la craie, indices et charges compris. */
function larg(c, s, taille = 17) {
  const T = window.Tableau, ctx = c.ctx; if (c.echelle && c.tailleMin) taille = Math.max(taille, c.tailleMin / c.echelle);
  return T.Craie.segments(window.chim(s)).reduce((w, g) => { ctx.font = `${(g.sub || g.sup) ? taille * .62 : taille}px ${T.POLICE}`; return w + ctx.measureText(g.t).width; }, 0);
}
/** Équation « gauche → droite » : la flèche est DESSINÉE (la police n’a pas toutes les flèches). Renvoie { x, w }. */
function eqn(c, x, y, gauche, droite, o = {}) {
  if (window.Etats) { [gauche, droite] = window.Etats.cotes(gauche, droite); o = window.Etats.ajuste(c, x, gauche, droite, o); }   // états physiques (aq), (l), (s), (g)
  const t = o.taille ?? 17, w1 = larg(c, gauche, t), w2 = larg(c, droite, t), fl = 30, tot = w1 + fl + 16 + w2;
  const x0 = o.align === 'center' ? x - tot / 2 : o.align === 'right' ? x - tot : x, col = o.couleur ?? 'blanc';
  c.texte(gauche, x0, y, { couleur: col, taille: t });
  c.fleche(x0 + w1 + 8, y - t * .3, x0 + w1 + 8 + fl, y - t * .3, { couleur: col, largeur: 1.8, tete: 7 });
  c.texte(droite, x0 + w1 + 16 + fl, y, { couleur: col, taille: t });
  return { x: x0, w: tot };
}
/** Petit triangle « attention » à la craie (orange), le « ! » dedans. */
function attention(c, x, y, o = {}) {
  const col = o.couleur ?? 'orange', h = o.h ?? 16;
  c.trait([[x, y], [x + h * .58, y - h], [x + h * 1.16, y]], { couleur: col, largeur: 1.8, ferme: true });
  c.texte('!', x + h * .58, y - 3, { couleur: col, taille: h * .8, align: 'center' });
}

/* ── La figure du sujet à gauche, la démonstration écrite à côté (11 décembre 2026, « plus de réalisme », point 4 :
 * « énoncé du sujet puis démonstration sur la figure, mais l’élève trouve le résultat avant qu’on l’écrive ») ───────────
 * À gauche, la figure du sujet (axes, courbe(s), tangente donnée) : chaque étape allume ce qu’elle utilise (le palier,
 * la valeur lue sur l’axe et son trait jusqu’à la courbe, la projection vers l’axe des temps, les graduations comptées
 * une à une, la tangente, ses deux points, le triangle de la pente) et n’écrit sur la figure que les valeurs lues, là où
 * on les lit. À droite, la COLONNE de la démonstration : chaque étape y écrit sa ligne (le numéro de la question du sujet
 * en tête, professeur règle 50) au moment où la voix la dit ; une ligne « … = ? » (moment « cherche… ») dit ce qu’on
 * cherche et où regarder, le résultat s’écrit au moment suivant, distinct, quand la voix le dit (jamais avant).
 * Quand le sujet décrit une manipulation (conductimètre, dosage, trempe dans l’eau glacée, chauffage à reflux), une
 * vignette réaliste du montage (Lexique.chimie, LaboReel) occupe d’abord la colonne — la valeur de l’appareil défile
 * pendant que la courbe se trace, et la mesure vole vers la pointe de la courbe —, puis laisse la place aux lignes.
 * Tous les moments, repères et `fig=` d’avant sont gardés (on en ajoute seulement). */
const G = { x0: 74, y0: 362, w: 560, h: 300 };
const COL = { x: 470, y: 40, w: 300, bas: 398 };
const VIG = { x: 470, y: 36, w: 300, h: 236 };
let D = null;
function disposer(L) {
  const gauche = 72, colMin = Math.round(clamp(L * .37, 282, 440));
  const w = Math.min(L - gauche - colMin - 86, 2.3 * 300);
  Object.assign(G, { x0: gauche, y0: 362, w, h: 300 });
  const xc = gauche + w + 74;
  Object.assign(COL, { x: xc, y: 40, w: L - 12 - xc, bas: 398 });
  Object.assign(VIG, { x: xc, y: 36, w: Math.min(L - 12 - xc, 330), h: 236 });
  D = { L, axes: 17, nomAxe: 18, eti: 19, val: 18, col: L >= 1000 ? 19 : 18 };
}
let F = null;                                       // figure courante
const X = t => G.x0 + t / F.tmax * G.w, Y = v => G.y0 - v / F.ymax * G.h;
const pointille = (c, x1, y1, x2, y2, p, col = 'jaune') => { if (p > 0) c.ligne(x1, y1, x1 + (x2 - x1) * p, y1 + (y2 - y1) * p, { couleur: col, largeur: 2, pointille: [6, 5] }); };
const quand = (M, nom) => (M.vu(nom) ? '' : ` (au moment « ${nom} »)`);
const etapeEnCours = M => { let n = 'avant le début'; for (const e of M.evs()) if (M.commence(e.nom)) n = e.nom; return n; };
const nb = v => fr(v, 3).replace(/(,\d*?)0+$/, '$1').replace(/,$/, '');   // 0,250 → « 0,25 », 15 → « 15 »
/** Courbe lisse qui passe par des points lus (Hermite monotone ; `pentes` impose la pente en certains points, ex. la tangente donnée). */
function lissee(pts, pentes = {}) {
  const n = pts.length, t = pts.map(p => p[0]), y = pts.map(p => p[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (t[i + 1] - t[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
  for (const [k, s] of Object.entries(pentes)) { const i = t.indexOf(+k); if (i >= 0) m[i] = s; }
  return u => {
    if (u <= t[0]) return y[0] + m[0] * (u - t[0]);
    if (u >= t[n - 1]) return y[n - 1];
    let i = 0; while (u > t[i + 1]) i++;
    const h = t[i + 1] - t[i], s = (u - t[i]) / h, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * y[i] + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * y[i + 1] + (s3 - s2) * h * m[i + 1];
  };
}
/** La date où la courbe f atteint la valeur v (recherche par dichotomie entre a et b). */
function atteint(f, v, a, b) {
  const s = Math.sign(f(b) - f(a));
  for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if ((f(m) - v) * s < 0) a = m; else b = m; }
  return (a + b) / 2;
}

/* ── Les figures (nationaux.md § 5). Les modèles servent seulement au calcul du tracé : jamais écrits à l’écran.
 * `montage` : la vignette du montage décrit par le sujet ({ type: 'conductimetre' | 'dosage' | 'trempe' | 'reflux', … }).
 * `demo` : les étapes, dans l’ordre de la voix (un moment et un repère chacune). Sortes :
 *   palier {y, lab}                      le palier (trait horizontal), sa valeur écrite sur l’axe
 *   demi   {y, courbe, lab}              la valeur sur l’axe des ordonnées, le trait jusqu’à la courbe, le point
 *   cherche_y {y}                        le niveau où regarder (trait), « ? » sur l’axe : la valeur n’est pas écrite
 *   cherche_t {y, courbe}                du point de la courbe jusqu’à l’axe des temps, « ? » à l’arrivée : la date n’est pas écrite
 *   compte {jusqua}                      les graduations de l’axe des temps allumées une à une (1, 2…), règle 16
 *   lecture{y, courbe, lab}              du point jusqu’à l’axe des temps, la date lue écrite sous l’axe
 *   croise {t, y, courbe, ylab, tlab}    une date et sa valeur : les deux traits et le point
 *   point  {qui: 'A'|'B', lab, at}       un point de la tangente, sa valeur écrite sur l’axe
 *   pente  {dt, dy}                      le triangle de la pente entre A et B, Δt et Δy sur ses côtés
 *   courbes{courbe:[…]}                  une ou plusieurs courbes allumées
 *   pentes {ts:[…], lab:[…]}             de petites tangentes comparées (la pente diminue)
 *   ecart  {t, y1, y2}                   une flèche verticale entre deux valeurs (x_f = n₀ − n_f)
 *   ligne                                rien sur la figure : seulement la ligne de la colonne
 *   phase                                une étape de la vignette du montage (le tube passe dans l’eau glacée…)
 * `col` : les lignes écrites dans la colonne ([texte, couleur] ; le numéro `q` de la question en tête de la première).
 * `concl: true` : l’étape répond à la question d’observation (se tait avec conclusions = false).
 * `avantAxes` / `avantTangente` : l’étape se joue avant les axes / avant la tangente. `garde` : la vignette reste. */
const L2 = Math.LN2;
const FIGS = {
  fig_2016R: {
    session: '2016 R', diapo: 'p4', ex: 'National 2016 R, exercice 1',
    yNom: 'σ (mS·m⁻¹)', ymax: 275, yTop: 250, dy: 50, gy: 25, tNom: 't (min)', tmax: 65, tTop: 65, dt: 15, gt: 7.5, tLab: [15, 30],
    courbes: [{ f: lissee([[0, 250], [5, 209], [10, 190], [15, 174], [20, 163], [30, 144], [45, 112], [60, 94], [63, 91]], { 0: -150 / 18 }), fin: 63, col: 'bleu', nom: 'σ(t)' }],
    tangente: { A: [0, 250], B: [18, 100], contact: [0, 250], de: 0, a: 20, lab: [20.5, 84], dit: 'à l’origine, par (0 ; 250) et (18 ; 100) mS·m⁻¹' },
    montage: { type: 'conductimetre', affiche: v => `${Math.round(v)} mS/m`, nom: 'conductimètre', mesure: 'σ' },
    demo: [
      { nom: 'relation', q: '2.3.1', k: 'ligne', col: [['relation donnée (σ en S·m⁻¹) :', 'blanc'], ['x = −6,3·10⁻³·σ + 1,57·10⁻³', 'jaune']], motif: 'la relation donnée par le sujet, σ en S·m⁻¹' },
      { nom: 'x_demi', q: '2.3.1', k: 'ligne', col: [['x = ⟦x_max|2⟧ = 5·10⁻⁴ mol', 'blanc']], motif: 'x = x_max/2 = 5·10⁻⁴ mol (x_max = 1,0·10⁻³ mol)' },
      { nom: 'isole', q: '2.3.1', k: 'ligne', col: [['σ = ⟦1,57·10⁻³ − x|6,3·10⁻³⟧', 'jaune'], ['σ₁/₂ = ?', 'cyan']], motif: 'on isole σ ; σ₁/₂ = ? (à calculer avant qu’on l’écrive)' },
      { nom: 'demi', q: '2.3.1', k: 'demi', y: 170, courbe: 0, lab: '170', col: [['σ₁/₂ = ⟦1,07·10⁻³|6,3·10⁻³⟧ = 0,170 S·m⁻¹', 'blanc'], ['σ₁/₂ = 170 mS·m⁻¹', 'vert']], motif: 'σ₁/₂ = 0,170 S·m⁻¹ = 170 mS·m⁻¹ : la valeur sur l’axe, le trait jusqu’à la courbe' },
      { nom: 'cherche_t', q: '2.3.2', k: 'cherche_t', y: 170, courbe: 0, col: [['date où σ = 170 mS·m⁻¹ : t = ?', 'cyan']], motif: 'du point de la courbe on descend vers l’axe des temps : la date n’est pas encore écrite' },
      { nom: 'compte_t', q: '2.3.2', k: 'compte', jusqua: 17, col: [['1 graduation = 15 min', 'blanc']], motif: 'les graduations de l’axe des temps comptées une à une : 15 min chacune' },
      { nom: 'lecture', q: '2.3.2', k: 'lecture', y: 170, courbe: 0, lab: '≈ 17', col: [['t₁/₂ ≈ 17 min', 'vert']], motif: 'du point jusqu’à l’axe des temps : t₁/₂ ≈ 17 min' },
    ],
    valeur: 'σ₁/₂ = 170 mS·m⁻¹ ; t₁/₂ ≈ 17 min',
    resume: 'σ(t) d’un ester avec les ions hydroxyde (conductimétrie) : σ part de 250 mS·m⁻¹ et baisse vers 90 mS·m⁻¹ en 65 min.',
  },
  fig_2024N: {
    session: '2024 N', diapo: 'p6', ex: 'National 2024 N, exercice 1, partie 1',
    yNom: 'x (mmol)', ymax: .58, yTop: .5, dy: .1, gy: .05, yLab: [.1, .2], dec: 1, tNom: 't (h)', tmax: 230, tTop: 200, dt: 40, gt: 20, tLab: [40, 80],
    // Passe par les valeurs dites : x(24 h) = 0,25 ; x(48 h) ≈ 0,38 ; contact de (T) en (60 ; 0,40), pente 0,0025 ; palier 0,5 mmol.
    courbes: [{ f: lissee([[0, 0], [8, .1], [24, .25], [48, .38], [60, .40], [100, .462], [150, .492], [220, .5]], { 60: .0025 }), fin: 220, col: 'bleu', nom: 'x(t)' }],
    tangente: { A: [0, .25], B: [60, .40], contact: [60, .40], de: 0, a: 112, lab: [114, .53], dit: 'à t₁ = 60 h, par (0 ; 0,25) et (60 ; 0,40) mmol' },
    montage: { type: 'dosage', teinte: [251, 146, 60, .62], etiquette: 'jus d’orange', nom: 'dosage', sous: 'à l’air' },
    demo: [
      { nom: 'cherche_palier', q: '2', k: 'cherche_y', y: .5, avantTangente: true, col: [['unité de t ? x_f = ?', 'cyan']], motif: 'le palier : où lire x_f, et l’unité de l’axe des temps (pas encore écrites)' },
      { nom: 'palier', q: '2', k: 'palier', y: .5, lab: '0,5', avantTangente: true, col: [['t en heures ; x_f ≈ 0,5 mmol', 'vert']], motif: 'le palier : x_f ≈ 0,5 mmol ; t en heures' },
      { nom: 'demi', q: '2', k: 'demi', y: .25, courbe: 0, lab: '0,25', col: [['x(t₁/₂) = ⟦x_f|2⟧ = 0,25 mmol', 'blanc']], motif: 'x_f/2 = 0,25 mmol, jusqu’à la courbe' },
      { nom: 'cherche_t', q: '2', k: 'cherche_t', y: .25, courbe: 0, col: [['t₁/₂ = ?', 'cyan']], motif: 'du point vers l’axe des temps : t₁/₂ pas encore écrit' },
      { nom: 'lecture', q: '2', k: 'croise', t: 24, y: .25, courbe: 0, ylab: '0,25', tlab: '24', col: [['t₁/₂ = 24 h', 'vert']], motif: 'à 24 h, x = 0,25 mmol = x_f/2 : t₁/₂ = 24 h' },
      { nom: 'quarante_huit', k: 'croise', t: 48, courbe: 0, ylab: '≈ 0,38', tlab: '48', col: [['x(48 h) ≈ 0,38 mmol < x_f : pas fini', 'blanc']], motif: 'à 48 h, x ≈ 0,38 mmol : pas encore x_f' },
    ],
    valeur: 'x_f ≈ 0,5 mmol ; x(24 h) = 0,25 mmol = x_f/2 : t₁/₂ = 24 h ; x(48 h) ≈ 0,38 mmol',
    resume: 'x(t) de l’oxydation de la vitamine C : x monte de 0 vers 0,5 mmol en 200 h.',
  },
  fig_2019R: {
    session: '2019 R', diapo: 'n1', ex: 'National 2019 R, exercice 1, partie II',
    yNom: 'x (mmol)', ymax: 3.25, yTop: 3, dy: 1, gy: .5, yLab: [1, 2], tNom: 't (s)', tmax: 540, tTop: 500, dt: 100, gt: 50, tLab: [100, 200],
    courbes: [{ f: t => 2.8 * (1 - Math.pow(2, -t / 70)), fin: 520, col: 'bleu', nom: 'x(t)' }],
    tangente: { A: [0, .75], B: [75, 1.5], contact: [100, 2.8 * (1 - Math.pow(2, -100 / 70))], de: 0, a: 220, lab: [222, 2.95], dit: 'à t = 100 s, par (0 ; 0,75) et (75 ; 1,5) mmol' },
    demo: [
      { nom: 'hyp', q: 'II.3', k: 'ligne', avantTangente: true, col: [['2,8 − x_max = 0 ou 5 − x_max = 0', 'blanc']], motif: 'les deux hypothèses : 2,8 − x_max = 0 ou 5 − x_max = 0' },
      { nom: 'x_max', q: 'II.3', k: 'palier', y: 2.8, lab: '2,8', concl: true, avantTangente: true, col: [['x_max = 2,8 mmol : aspirine limitante', 'vert']], motif: 'x_max = 2,8 mmol : l’aspirine est limitante' },
      { nom: 'relation_v', q: 'II.4', k: 'ligne', col: [['v = ⟦1|V⟧·⟦dx|dt⟧ ; ⟦dx|dt⟧ : pente de (T)', 'jaune']], motif: 'v = (1/V)·dx/dt, dx/dt = pente de la tangente (T)' },
      { nom: 'point_a', q: 'II.4', k: 'point', qui: 'A', lab: '0,75', col: [['A (0 ; 0,75 mmol)', 'blanc']], motif: 'le premier point de (T) : (0 ; 0,75 mmol)' },
      { nom: 'point_b', q: 'II.4', k: 'point', qui: 'B', lab: '1,5', tlab: '75', col: [['B (75 s ; 1,5 mmol)', 'blanc']], motif: 'le deuxième point de (T) : (75 s ; 1,5 mmol)' },
      { nom: 'pente', q: 'II.4', k: 'pente', dt: 'Δt = 75 s', dy: 'Δx = 0,75 mmol', col: [['⟦dx|dt⟧ = ⟦1,5 − 0,75|75 − 0⟧ = 0,01 mmol·s⁻¹', 'blanc'], ['= 1,0·10⁻⁵ mol·s⁻¹ ; V = 1,0·10⁻² L', 'blanc']], motif: 'la pente de (T) : 0,75/75 = 0,010 mmol·s⁻¹' },
      { nom: 'vitesse', q: 'II.4', k: 'ligne', col: [['v(100 s) = 1,0·10⁻³ mol·L⁻¹·s⁻¹', 'vert']], motif: 'v(100 s) = 1,0·10⁻³ mol·L⁻¹·s⁻¹' },
      // II.5 (corrigé : x_max/2 = 1,4 mmol → t₁/₂ = 70 s) : l’axe porte déjà 1,5 et 75 : les valeurs sont écrites dans la colonne.
      { nom: 'demi', q: 'II.5', k: 'demi', y: 1.4, courbe: 0, col: [['x_f = x_max ; ⟦x_f|2⟧ = 1,4 mmol', 'blanc']], motif: 'x_f/2 = 2,8/2 = 1,4 mmol, jusqu’à la courbe' },
      { nom: 'cherche_t', q: 'II.5', k: 'cherche_t', y: 1.4, courbe: 0, col: [['t₁/₂ = ? (t en s)', 'cyan']], motif: 'du point vers l’axe des temps : t₁/₂ pas encore écrit' },
      { nom: 'lecture', q: 'II.5', k: 'lecture', y: 1.4, courbe: 0, col: [['t₁/₂ = 70 s', 'vert']], motif: 'du point jusqu’à l’axe des temps : t₁/₂ = 70 s' },
    ],
    valeur: 'x_max = 2,8 mmol ; pente de (T) = 0,010 mmol·s⁻¹ ; v(100 s) = 1,0·10⁻³ mol·L⁻¹·s⁻¹ ; t₁/₂ = 70 s',
    resume: 'x(t) de la réaction de l’aspirine avec HCO₃⁻ : x monte de 0 vers 2,8 mmol en 500 s.',
  },
  fig_2025R: {
    session: '2025 R', diapo: 'n2', ex: 'National 2025 R, exercice 1, partie 3',
    yNom: 'x (mmol)', ymax: .65, yTop: .6, dy: .1, gy: .05, yLab: [.1, .2], yFmt: v => fr(v, 2), tNom: 't (min)', tmax: 8.6, tTop: 8, dt: 1, gt: .5, tLab: [1, 2],
    courbes: [{ f: t => .8 * (1 - Math.pow(2, -t / 4)), fin: 8, col: 'bleu', nom: 'x(t)' }],
    tangente: { A: [0, .08], B: [1, .16], contact: [3, .8 * (1 - Math.pow(2, -3 / 4))], de: 0, a: 6.2, lab: [6.3, .6], dit: 'au point × de date 3 min, par (0 ; 0,08) et (1 ; 0,16) mmol' },
    demo: [
      { nom: 'relation_v', q: '3-2', k: 'ligne', avantTangente: true, col: [['v(t) = ⟦1|V⟧·⟦dx|dt⟧ ; ⟦dx|dt⟧ : pente', 'jaune']], motif: 'v(t) = (1/V)·dx/dt : la pente de la tangente' },
      { nom: 'pentes', q: '3-2', k: 'pentes', ts: [.4, 6.6], lab: ['pente forte', 'pente faible'], concl: true, avantTangente: true, col: [['la pente diminue : v diminue : vrai', 'vert']], motif: 'au début la pente est forte, à la fin elle est faible : v diminue' },
      { nom: 'point_a', q: '3-4', k: 'point', qui: 'A', lab: '0,08', col: [['A (0 ; 0,08 mmol)', 'blanc']], motif: 'le premier point de (T) : (0 ; 0,08 mmol)' },
      { nom: 'point_b', q: '3-4', k: 'point', qui: 'B', lab: '0,16', col: [['B (1 min ; 0,16 mmol)', 'blanc']], motif: 'le deuxième point de (T) : (1 min ; 0,16 mmol)' },
      { nom: 'pente', q: '3-4', k: 'pente', dt: 'Δt = 1 min', dy: 'Δx = 0,08 mmol', col: [['⟦dx|dt⟧ = ⟦0,16 − 0,08|1 − 0⟧ = 0,08 mmol·min⁻¹', 'blanc']], motif: 'la pente de (T) : 0,08 mmol·min⁻¹' },
      { nom: 'an_v', q: '3-4', k: 'ligne', col: [['V = 50 mL = 0,050 L ; v = ⟦0,08|0,050⟧', 'blanc']], motif: 'V = 0,050 L ; v = 0,08/0,050' },
      { nom: 'vitesse', q: '3-4', k: 'ligne', col: [['v(3 min) = 1,6 mmol·L⁻¹·min⁻¹', 'vert']], motif: 'v(3 min) = 1,6 mmol·L⁻¹·min⁻¹' },
      // 3-3 (corrigé : x_f = x_max = n₀₁ = 0,8 mmol ; x_f/2 = 0,4 mmol → t₁/₂ = 4 min).
      { nom: 'demi', q: '3-3', k: 'demi', y: .4, courbe: 0, lab: '0,4', col: [['⟦x_f|2⟧ = ⟦0,8|2⟧ = 0,4 mmol', 'blanc']], motif: 'x_f/2 = 0,8/2 = 0,4 mmol, jusqu’à la courbe' },
      { nom: 'cherche_t', q: '3-3', k: 'cherche_t', y: .4, courbe: 0, col: [['t₁/₂ = ?', 'cyan']], motif: 'du point vers l’axe des temps : t₁/₂ pas encore écrit' },
      { nom: 'lecture', q: '3-3', k: 'lecture', y: .4, courbe: 0, lab: '4', col: [['t₁/₂ = 4 min', 'vert']], motif: 'du point jusqu’à l’axe des temps : t₁/₂ = 4 min' },
    ],
    valeur: 'v diminue (la pente diminue) ; pente de (T) = 0,08 mmol·min⁻¹ ; v(3 min) = 1,6 mmol·L⁻¹·min⁻¹ ; t₁/₂ = 4 min',
    resume: 'x(t) d’un ester avec les ions hydroxyde : x monte de 0 à 0,6 mmol en 8 min (le palier 0,8 mmol n’est pas sur la figure).',
  },
  fig_2017N: {
    session: '2017 N', diapo: 'n3', ex: 'National 2017 N, exercice 1, partie II',
    yNom: 'x (mol)', ymax: .35, yTop: .3, dy: .1, gy: .05, dec: 1, tNom: 't (min)', tmax: 72, tTop: 60, dt: 20, gt: 10, tLab: [20, 40],
    // les étiquettes (1) et (2) à droite, (2) au-dessus de son palier, (1) au-dessous du sien, comme sur le sujet
    courbes: [
      { f: t => .2 * (1 - Math.pow(2, -t / 8)), fin: 68, col: 'bleu', nom: '(1)', lab: [61, .155, 'center'] },
      { f: t => .3 * (1 - Math.pow(2, -t / 2)), fin: 68, col: 'violet', nom: '(2)', lab: [61, .325, 'center'] },
    ],
    montage: { type: 'reflux', nom: 'chauffage à reflux' },
    demo: [
      { nom: 'paliers', q: '2.2', k: 'palier', y: [.2, .3], lab: ['0,2', '0,3'], col: [['x_f(1) = 0,2 mol ; x_f(2) = 0,3 mol', 'blanc']], motif: 'deux paliers : x_f(1) = 0,2 mol et x_f(2) = 0,3 mol' },
      { nom: 'demi_1', q: '2.2', k: 'demi', y: .1, courbe: 0, lab: '0,1', col: [['(1) : ⟦x_f|2⟧ = 0,1 mol (pas 0,15)', 'blanc']], motif: 'courbe (1) : x_f/2 = 0,1 mol, jusqu’à la courbe' },
      { nom: 'cherche_1', q: '2.2', k: 'cherche_t', y: .1, courbe: 0, col: [['t₁/₂(1) = ?', 'cyan']], motif: 'courbe (1) : du point vers l’axe des temps, t₁/₂ pas encore écrit' },
      { nom: 'lecture_1', q: '2.2', k: 'lecture', y: .1, courbe: 0, lab: '8', align: 'left', col: [['t₁/₂(1) = 8 min', 'vert']], motif: 'courbe (1) : t₁/₂ = 8 min' },
      { nom: 'demi_2', q: '2.2', k: 'demi', y: .15, courbe: 1, lab: '0,15', col: [['(2) : ⟦x_f|2⟧ = 0,15 mol', 'blanc']], motif: 'courbe (2) : x_f/2 = 0,15 mol, jusqu’à la courbe' },
      { nom: 'cherche_2', q: '2.2', k: 'cherche_t', y: .15, courbe: 1, col: [['t₁/₂(2) = ?', 'cyan']], motif: 'courbe (2) : du point vers l’axe des temps, t₁/₂ pas encore écrit' },
      { nom: 'lecture_2', q: '2.2', k: 'lecture', y: .15, courbe: 1, lab: '2', align: 'right', col: [['t₁/₂(2) = 2 min', 'vert']], motif: 'courbe (2) : t₁/₂ = 2 min, la plus rapide' },
      { nom: 'conclusion', q: '2.2', k: 'ligne', col: [['2 min < 8 min : (2) la plus rapide', 'vert']], motif: 't₁/₂(2) < t₁/₂(1) : l’expérience (2) est la plus rapide' },
    ],
    valeur: 't₁/₂(1) = 8 min ; t₁/₂(2) = 2 min ; (2) plus rapide',
    resume: 'deux courbes x(t) : (1) palier 0,2 mol, (2) palier 0,3 mol atteint plus tôt.',
  },
  fig_2023N: {
    session: '2023 N', diapo: 'n4', ex: 'National 2023 N, exercice 1',
    // Le sujet (sujet_p2) : n_a (mol) de 0 à 1, graduations écrites 0,2 et 0,4 ; t (h) de 0 à 30, graduations écrites 5 et 10 ;
    // C₂ écrit au-dessus de sa courbe vers 7 h, C₁ au-dessous de la sienne vers 6 h.
    yNom: 'n_a (mol)', ymax: 1.0, yTop: 1, dy: .2, gy: .1, yLab: [.2, .4], dec: 1, tNom: 't (h)', tmax: 31, tTop: 30, dt: 5, gt: 2.5, tLab: [5, 10],
    courbes: [
      { f: t => .3 + .6 * Math.pow(2, -t / 1.7), fin: 29.5, col: 'bleu', nom: 'C₁', lab: [5.6, .22, 'left'] },
      { f: t => .3 + .6 * Math.pow(2, -t / 3.5), fin: 29.5, col: 'violet', nom: 'C₂', lab: [7.2, .52, 'left'] },
    ],
    demo: [
      { nom: 'palier', q: '3.3', k: 'palier', y: .3, lab: '0,3', col: [['palier : n_a = 0,3 mol', 'blanc']], motif: 'le même palier : n_a = 0,3 mol' },
      { nom: 'relation_na', q: '3.3', k: 'ligne', col: [['n_a = n₀ − x ; x_f = 0,9 − 0,3 = ?', 'cyan']], motif: 'n_a = n₀ − x ; x_f = 0,9 − 0,3 = ? (à calculer avant qu’on l’écrive)' },
      { nom: 'xf', q: '3.3', k: 'ligne', col: [['x_f = 0,6 mol', 'vert']], motif: 'x_f = 0,6 mol' },
      { nom: 'composition', q: '3.3', k: 'ligne', col: [['acide 0,3 mol ; méthanol 0,3 mol', 'vert'], ['ester 0,6 mol ; eau 0,6 mol', 'vert']], motif: 'à l’équilibre : acide 0,3 mol, méthanol 0,3 mol, ester 0,6 mol, eau 0,6 mol' },
      { nom: 'x_demi', q: '3.4', k: 'ligne', col: [['x(t₁/₂) = ⟦x_f|2⟧ = 0,3 mol', 'blanc']], motif: 'à t₁/₂ : x = x_f/2 = 0,3 mol' },
      { nom: 'demi', q: '3.4', k: 'demi', y: .6, courbe: 1, lab: '0,6', col: [['n_a = 0,9 − 0,3 = 0,6 mol', 'blanc']], motif: 'à t₁/₂ : n_a = 0,9 − 0,3 = 0,6 mol, jusqu’à la courbe C₂' },
      { nom: 'cherche_t', q: '3.4', k: 'cherche_t', y: .6, courbe: 1, col: [['t₁/₂(C₂) = ?', 'cyan']], motif: 'sur C₂, du point vers l’axe des temps : t₁/₂ pas encore écrit' },
      { nom: 'lecture', q: '3.4', k: 'lecture', y: .6, courbe: 1, lab: '≈ 3,5', col: [['t₁/₂(C₂) ≈ 3,5 h', 'vert']], motif: 'sur C₂ : t₁/₂ ≈ 3,5 h' },
      { nom: 'cherche_cat', q: '3.2', k: 'ligne', col: [['même palier : laquelle l’atteint avant ?', 'cyan']], motif: 'le même palier : quelle courbe l’atteint la première ?' },
      { nom: 'catalyseur', q: '3.2', k: 'courbes', courbe: [0], col: [['C₁ : avec le catalyseur', 'vert']], motif: 'C₁ atteint le même palier plus tôt : le catalyseur' },
    ],
    valeur: 'x_f = 0,6 mol (acide 0,3 ; méthanol 0,3 ; ester 0,6 ; eau 0,6 mol) ; n_a = 0,6 mol à t₁/₂ ; t₁/₂(C₂) ≈ 3,5 h ; C₁ : catalyseur',
    resume: 'deux courbes n_a(t) (acide restant) : de 0,9 mol vers 0,3 mol en 30 h ; C₁ plus rapide.',
  },
  fig_2025N: {
    session: '2025 N', diapo: 'n5', ex: 'National 2025 N, exercice 1, partie 2',
    // Redessinée le 21 novembre 2026 sur le sujet (sujet_p3, figure « ci-contre ») : t (min) de 0 à 270, graduations écrites 30 et 60 ;
    // x (mmol) de 0 à ≈ 139, graduations écrites 26,6 et 53,2 ; points relevés sur le scan tous les 15 à 30 min. Corrigé : (a) ↔ exp. (3) ;
    // x_f = 133 mmol pour les trois ; (b) : x_f/2 = 66,5 mmol → t₁/₂ ≈ 90 min.
    yNom: 'x (mmol)', ymax: 150, yTop: 139, dy: 26.6, gy: 13.3, yLab: [26.6, 53.2], yFmt: v => fr(v, 1), tNom: 't (min)', tmax: 282, tTop: 270, dt: 30, gt: 15, tLab: [30, 60],
    courbes: [
      { f: lissee([[0, 0], [15, 40], [30, 66.8], [45, 86], [60, 99.5], [75, 109.6], [90, 117], [120, 125], [150, 129], [180, 131.5], [210, 132.4], [270, 133]]), fin: 270, col: 'bleu', nom: 'Courbe (a)', lab: [33, 116, 'left'] },
      { f: lissee([[0, 0], [15, 14], [30, 26.6], [45, 39.3], [60, 48.8], [75, 58.4], [90, 66.5], [105, 73.6], [120, 80], [150, 91], [180, 100.6], [210, 106.2], [240, 112], [270, 116.9]]), fin: 270, col: 'violet', nom: 'Courbe (b)', lab: [99, 93, 'left'] },
      { f: lissee([[0, 0], [15, 8], [30, 17], [45, 24.6], [60, 31.4], [75, 38.7], [90, 44.9], [105, 51], [120, 56.7], [150, 65.7], [180, 74], [210, 82], [240, 88.8], [270, 95]]), fin: 270, col: 'rose', nom: 'Courbe (c)', lab: [163, 61, 'left'] },
    ],
    demo: [
      { nom: 'conditions', k: 'ligne', avantAxes: true, col: [['exp. (1) : θ₁ ; exp. (2) : θ₂ > θ₁', 'blanc'], ['exp. (3) : θ₂ et un catalyseur', 'blanc']], motif: 'les trois expériences : θ₁ ; θ₂ > θ₁ ; θ₂ avec catalyseur' },
      { nom: 'experiences', q: '2-2', k: 'courbes', courbe: [0, 1, 2], col: [['(a) : exp. (3) ; (b) : exp. (2)', 'vert'], ['(c) : exp. (1)', 'vert']], motif: '(a) monte le plus vite : expérience (3) ; (b) : expérience (2) ; (c) : expérience (1)' },
      { nom: 'palier', q: '2-3', k: 'palier', y: 133, lab: '133', col: [['vrai : x_f = 133 mmol pour les trois', 'vert']], motif: 'vrai : le même x_f = 133 mmol pour les trois' },
      { nom: 'demi', q: '2-4', k: 'demi', y: 66.5, courbe: 1, lab: '66,5', col: [['(b) : ⟦x_f|2⟧ = 66,5 mmol', 'blanc']], motif: 'x_f/2 = 66,5 mmol, jusqu’à la courbe (b)' },
      { nom: 'cherche_t', q: '2-4', k: 'cherche_t', y: 66.5, courbe: 1, col: [['t₁/₂ = ?', 'cyan']], motif: 'sur (b), du point vers l’axe des temps : t₁/₂ pas encore écrit' },
      { nom: 'lecture', q: '2-4', k: 'lecture', y: 66.5, courbe: 1, lab: '≈ 90', col: [['t₁/₂ ≈ 90 min', 'vert']], motif: 'sur (b) : t₁/₂ ≈ 90 min' },
    ],
    valeur: '(a) : exp. (3) ; x_f = 133 mmol pour les trois ; x_f/2 = 66,5 mmol ; t₁/₂(b) ≈ 90 min',
    resume: 'trois courbes x(t), « Courbe (a) », « Courbe (b) », « Courbe (c) », de 0 à 270 min, qui montent vers le même x_f = 133 mmol ; (a) la plus rapide.',
  },
  fig_2021N: {
    session: '2021 N', diapo: 'n6', ex: 'National 2021 N, exercice 1, partie 1',
    yNom: 'σ (S·m⁻¹)', ymax: .275, yTop: .25, dy: .05, gy: .025, yFmt: v => fr(v, 2), tNom: 't (min)', tmax: 26, tTop: 24, dt: 4, gt: 2,
    courbes: [{ f: lissee([[0, .25], [2, .2], [4, .17], [8, .13], [12, .11], [16, .1], [20, .095], [24, .093]], { 4: -.0125 }), fin: 24, col: 'bleu', nom: 'σ(t)' }],
    tangente: { A: [0, .22], B: [4, .17], contact: [4, .17], de: 0, a: 15, lab: [15.2, .045], dit: 'à t₁ = 4 min, par (0 ; 0,22) et (4 ; 0,17) S·m⁻¹' },
    demo: [
      { nom: 'demi', q: '2.2', k: 'demi', y: .17, courbe: 0, lab: '0,17', col: [['σ₁/₂ = 0,17 S·m⁻¹', 'blanc']], motif: 'σ₁/₂ = 0,17 S·m⁻¹, jusqu’à la courbe' },
      { nom: 'lecture', q: '2.2', k: 'lecture', y: .17, courbe: 0, lab: '4', col: [['t₁/₂ = 4 min', 'vert']], motif: 't₁/₂ = 4 min' },
    ],
    valeur: 'σ₁/₂ = 0,17 S·m⁻¹ ; t₁/₂ = 4 min',
    resume: 'σ(t) d’un ester avec les ions hydroxyde : σ part de 0,25 S·m⁻¹ et baisse vers 0,09 S·m⁻¹ en 24 min.',
  },
  fig_2018R: {
    session: '2018 R', diapo: 'n7', ex: 'National 2018 R, exercice 1, partie II',
    yNom: 'G (mS)', ymax: 29, yTop: 25, dy: 5, gy: 2.5, tNom: 't (min)', tmax: 66, tTop: 65, dt: 15, gt: 7.5, tLab: [15, 30],
    courbes: [{ f: lissee([[0, 25], [5, 21.7], [10, 19.3], [15, 17.5], [20, 16.3], [30, 14.2], [45, 11.5], [60, 9.5], [64, 9.2]]), fin: 64, col: 'bleu', nom: 'G(t)' }],
    montage: { type: 'conductimetre', affiche: v => `${fr(v, 1)} mS`, nom: 'conductimètre', mesure: 'G' },
    demo: [
      { nom: 'donnees', k: 'ligne', avantAxes: true, garde: true, col: [['x_max = C₀·V₀ = 10⁻² × 0,1 = 10⁻³ mol', 'blanc']], motif: 'x_max = C₀·V₀ = 10⁻³ mol (transformation totale)' },
      { nom: 'relation', q: '2.2.1', k: 'ligne', col: [['relation donnée (G en S) :', 'blanc'], ['x = −6,3·10⁻²·G + 1,57·10⁻³', 'jaune']], motif: 'la relation donnée par le sujet, G en S' },
      { nom: 'x_demi', q: '2.2.1', k: 'ligne', col: [['x = ⟦x_f|2⟧ = 5·10⁻⁴ mol', 'blanc']], motif: 'à t₁/₂ : x = x_f/2 = 5·10⁻⁴ mol' },
      { nom: 'isole', q: '2.2.1', k: 'ligne', col: [['G = ⟦1,57·10⁻³ − x|6,3·10⁻²⟧', 'jaune'], ['G₁/₂ = ? (en mS)', 'cyan']], motif: 'on isole G ; G₁/₂ = ? (à calculer avant qu’on l’écrive)' },
      { nom: 'demi', q: '2.2.1', k: 'demi', y: 17, courbe: 0, lab: '17', col: [['G₁/₂ = 0,017 S = 17 mS', 'vert']], motif: 'G₁/₂ = 17 mS : la valeur sur l’axe, le trait jusqu’à la courbe' },
      { nom: 'cherche_t', q: '2.2.2', k: 'cherche_t', y: 17, courbe: 0, col: [['t₁/₂ = ? (en min)', 'cyan']], motif: 'du point vers l’axe des temps : t₁/₂ pas encore écrit' },
      { nom: 'compte_t', q: '2.2.2', k: 'compte', jusqua: 17, col: [['1 graduation = 15 min', 'blanc']], motif: 'les graduations de l’axe des temps comptées une à une : 15 min chacune' },
      { nom: 'lecture', q: '2.2.2', k: 'lecture', y: 17, courbe: 0, lab: '≈ 17', col: [['t₁/₂ ≈ 17 min', 'vert']], motif: 'du point jusqu’à l’axe des temps : t₁/₂ ≈ 17 min' },
    ],
    valeur: 'G₁/₂ = 0,017 S = 17 mS ; t₁/₂ ≈ 17 min',
    resume: 'G(t) d’un ester avec les ions hydroxyde : G part de 25 mS et baisse vers 9 mS en 65 min.',
  },
  fig_2017R: {
    session: '2017 R', diapo: 'n8', ex: 'National 2017 R, exercice 1, deuxième partie',
    yNom: 'n (mol)', ymax: .66, yTop: .6, dy: .2, gy: .1, dec: 1, tNom: 't (h)', tmax: 215, tTop: 200, dt: 40, gt: 20,
    // Départ à 0,6 mol (texte du sujet) ; au-delà de 2 h, les points lus sur la figure du sujet (sujet_p3), dont le cadre s’arrête à 0,5 mol.
    courbes: [{ f: t => .2 + .12 * Math.exp(-t / 1.75) + .28 * Math.exp(-t / 33), fin: 200, col: 'bleu', nom: 'n(t)' }],
    montage: { type: 'trempe', nom: 'bain-marie à 100 °C' },
    demo: [
      { nom: 'glace', k: 'phase', avantAxes: true, motif: 'un tube sort du bain-marie et passe dans l’eau glacée' },
      { nom: 'dosage', k: 'phase', avantAxes: true, motif: 'on dose l’acide restant à la burette (soude)' },
      { nom: 'trempe', q: '1', k: 'ligne', avantAxes: true, garde: true, col: [['eau glacée : refroidissement brusque', 'blanc'], ['→ la réaction est bloquée (trempe)', 'vert']], motif: 'la trempe : le refroidissement brusque bloque la réaction' },
      { nom: 'palier', q: '5', k: 'palier', y: .2, lab: '0,2', col: [['palier : n_f = 0,2 mol d’acide', 'blanc']], motif: 'le palier : n_f = 0,2 mol d’acide' },
      { nom: 'cherche_xf', q: '5', k: 'ligne', col: [['x_f = n₀ − n_f = ?', 'cyan']], motif: 'x_f = n₀ − n_f = ? (à calculer avant qu’on l’écrive)' },
      { nom: 'x_f', q: '5', k: 'ecart', t: 150, y1: .6, y2: .2, col: [['x_f = 0,6 − 0,2 = 0,4 mol', 'vert']], motif: 'x_f = n₀ − n_f = 0,6 − 0,2 = 0,4 mol' },
      { nom: 'composition', q: '5', k: 'ligne', col: [['acide 0,2 mol ; alcool 0,2 mol', 'vert'], ['ester 0,4 mol ; eau 0,4 mol', 'vert']], motif: 'à l’équilibre : acide 0,2 mol, alcool 0,2 mol, ester 0,4 mol, eau 0,4 mol' },
    ],
    valeur: 'trempe : réaction bloquée ; n_f = 0,2 mol ; x_f = 0,4 mol ; acide 0,2, alcool 0,2, ester 0,4, eau 0,4 mol',
    resume: 'n(acide)(t) : n descend de 0,6 mol vers le palier 0,2 mol en 200 h.',
  },
};
const CLES = Object.keys(FIGS);
for (const k of CLES) {                                          // dates lues (sortes demi, lecture, croise, cherche_t)
  const f = FIGS[k];
  for (const d of f.demo) {
    if (d.q) d.motif = `${d.q} : ${d.motif}`;                     // règle 50 : la question du sujet en tête de l’étape
    if (d.k === 'demi' || d.k === 'lecture' || d.k === 'cherche_t') { const c = f.courbes[d.courbe]; d.t = atteint(c.f, d.y, 0, c.fin); }
    if (d.k === 'croise' && d.y == null) d.y = f.courbes[d.courbe].f(d.t);
  }
}

/* ── Déroulé : [montage], [étapes d’avant les axes], axes, courbe, [avant la tangente], tangente, démonstration, fin ── */
const ANIM = { palier: 1, courbes: 1, pentes: 1, ecart: 1, ligne: .2, phase: 2.2, cherche_y: 1, cherche_t: 1.1 };
const etapesDe = cle => {
  const f = FIGS[cle], avAxes = f.demo.filter(d => d.avantAxes), avant = f.demo.filter(d => d.avantTangente && !d.avantAxes), apres = f.demo.filter(d => !d.avantTangente && !d.avantAxes);
  const etape = d => ({ nom: d.nom, anim: d.k === 'compte' ? .6 * nGrad(f, d) + .3 : ANIM[d.k] ?? 1.2, concl: !!d.concl, motif: d.motif, bulle: () => d.motif.charAt(0).toUpperCase() + d.motif.slice(1) + '.' });
  const e = [];
  if (f.montage) e.push({ nom: 'montage', anim: 1.6, motif: `le montage du sujet : ${f.montage.nom}`, bulle: () => `Le montage du sujet : ${f.montage.nom}.` });
  e.push(...avAxes.map(etape));
  e.push({ nom: 'axes', anim: .4, motif: `les axes : ${f.yNom} en ordonnée, ${f.tNom} en abscisse`, bulle: () => `Figure du national ${f.session}.` });
  e.push({ nom: 'courbe', anim: 2.8, motif: f.courbes.length > 1 ? `les ${f.courbes.length} courbes ${f.courbes.map(c => c.nom).join(', ')}` : 'la courbe du sujet', bulle: () => 'On trace la courbe comme sur le sujet.' });
  e.push(...avant.map(etape));
  if (f.tangente) e.push({ nom: 'tangente', anim: 1.2, motif: `la tangente (T) ${f.tangente.dit}`, bulle: () => 'La tangente (T) donnée par le sujet.' });
  e.push(...apres.map(etape));
  return e;
};
const nGrad = (f, d) => Math.max(1, Math.ceil(d.jusqua / f.dt + 1e-9));
const MOTIFS = new Proxy({}, { get: (_, nom) => (nom === 'fin' ? 'fin' : (etapesDe(MO ? MO.S.vue : CLES[0]).find(e => e.nom === nom) || {}).motif) });
let MO = null;
/* Question d’observation : `conclusions: false` tait les étapes `concl` (fig_2019R : x_max ; fig_2025R : « v diminue »). */
let CONCL = new URLSearchParams(location.search).get('conclusions') !== 'false';
const voit = (M, d) => M.commence(d.nom) && (CONCL || !d.concl);
const enCours = (M, nom) => etapeEnCours(M) === nom && !M.S.fait;
let ANIME = false;                                  // la vignette (barreau, gouttes) et le « ? » bougent : on redessine

function quadrillage(c, a) {
  const ctx = c.ctx;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(226,232,240,.09)'; ctx.lineWidth = 1;
  for (let t = F.gt; t <= F.tTop + 1e-9; t += F.gt) { ctx.beginPath(); ctx.moveTo(X(t), G.y0); ctx.lineTo(X(t), Y(F.yTop)); ctx.stroke(); }
  for (let v = F.gy; v <= F.yTop + 1e-9; v += F.gy) { ctx.beginPath(); ctx.moveTo(G.x0, Y(v)); ctx.lineTo(X(F.tTop), Y(v)); ctx.stroke(); }
  ctx.restore();
}
const proche = (v, l) => l.some(u => Math.abs(u - v) < 1e-6);
/** Les valeurs lues pendant la démonstration, écrites sur les axes : la graduation voisine se tait pour ne pas les toucher. */
function valeursLues(M) {
  const ys = [], ts = [];
  for (const d of F.demo) {
    if (!voit(M, d)) continue;
    if ((d.k === 'demi' && d.lab) || d.k === 'croise' || d.k === 'point') ys.push(d.k === 'point' ? F.tangente[d.qui][1] : d.y);
    if (d.k === 'palier' && d.lab) ys.push(...[].concat(d.y));
    if ((d.k === 'lecture' && d.lab) || d.k === 'croise' || (d.k === 'point' && d.tlab)) ts.push(d.k === 'point' ? F.tangente[d.qui][0] : d.t);
  }
  return { ys, ts };
}
function axes(c, M) {
  c.fleche(G.x0, G.y0, G.x0 + G.w + 14, G.y0, { largeur: 1.8 });
  c.fleche(G.x0, G.y0, G.x0, G.y0 - G.h - 12, { largeur: 1.8 });
  const tt = F.tTaille ?? D.axes, lu = valeursLues(M), pasY = G.h / (F.ymax / F.dy);
  const libre = (v, l, pas, pas0) => !l.some(u => Math.abs(u - v) / pas0 * pas < 30);
  for (let k = 1; k * F.dt <= F.tTop + 1e-9; k++) {
    const t = k * F.dt; c.ligne(X(t), G.y0 - 4, X(t), G.y0 + 4, { largeur: 1.4, duree: .03 });
    if (!F.tLab || proche(t, F.tLab)) c.texte(nb(t), X(t), G.y0 + 22, { couleur: 'faible', taille: tt, align: 'center', duree: .1 });
  }
  c.texte('0', G.x0 - 8, G.y0 + 20, { couleur: 'faible', taille: D.axes, align: 'right', duree: .05 });
  for (let k = 1; k * F.dy <= F.yTop + 1e-9; k++) {
    const v = k * F.dy; c.ligne(G.x0 - 4, Y(v), G.x0 + 4, Y(v), { largeur: 1.4, duree: .03 });
    if ((!F.yLab || proche(v, F.yLab)) && libre(v, lu.ys, pasY, F.dy)) c.texte(F.yFmt ? F.yFmt(v) : F.dec ? fr(v, F.dec) : nb(v), G.x0 - 8, Y(v) + 6, { couleur: 'faible', taille: D.axes, align: 'right', duree: .1 });
  }
  c.texte(F.tNom, G.x0 + G.w + 16, G.y0 - 12, { couleur: 'blanc', taille: D.nomAxe, align: 'right' });   // au-dessus de la flèche
  c.texte(F.yNom, G.x0 + 12, G.y0 - G.h - 2, { couleur: 'blanc', taille: D.nomAxe });
}
function trace(c, f, fin, p, col, largeur = 2.6) {
  if (p <= 0) return;
  const tm = fin * p;
  c.courbe(u => [X(u * tm), Y(f(u * tm))], Math.max(16, Math.round(160 * p)), { net: true, couleur: col, largeur });
}
const penteT = T => (T.B[1] - T.A[1]) / (T.B[0] - T.A[0]);
const surT = (T, t) => T.A[1] + penteT(T) * (t - T.A[0]);
/** Marque « × » à la craie (point du sujet). */
function croix(c, x, y, col = 'blanc') { c.ligne(x - 5, y - 5, x + 5, y + 5, { couleur: col, largeur: 2 }); c.ligne(x - 5, y + 5, x + 5, y - 5, { couleur: col, largeur: 2 }); }
/** Halo jaune (allumage) : fort pour l’étape en cours, doux pour les étapes déjà jouées. */
function haloPoint(c, x, y, fort, r = 12) {
  const ctx = c.ctx; ctx.save();
  ctx.fillStyle = fort ? 'rgba(250,204,21,.32)' : 'rgba(250,204,21,.12)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(250,204,21,.9)'; ctx.lineWidth = fort ? 2 : 1; ctx.stroke(); ctx.restore();
}
function haloTrait(c, pts, fort, l = 10) {
  const ctx = c.ctx; ctx.save(); ctx.strokeStyle = fort ? 'rgba(250,204,21,.34)' : 'rgba(250,204,21,.12)'; ctx.lineWidth = l; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore();
}
function haloCourbe(c, k, fort) {
  const f = F.courbes[k], pts = []; for (let i = 0; i <= 80; i++) { const t = f.fin * i / 80; pts.push([X(t), Y(f.f(t))]); }
  haloTrait(c, pts, fort, 9);
}
/** « ? » qui palpite (ce qu’on cherche : la valeur n’est pas encore écrite). */
function interrogation(c, x, y) {
  const ctx = c.ctx, k = .5 + .5 * Math.sin(performance.now() / 260);
  ctx.save(); ctx.fillStyle = `rgba(34,211,238,${(.16 + .18 * k).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, 13 + 3 * k, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(34,211,238,.9)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = '#a5f3fc'; ctx.font = `700 19px ${window.Tableau.POLICE}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', x, y + 1);
  ctx.restore(); ANIME = true;
}
/** Le « ? » d’une étape « cherche… » ne reste que tant qu’aucune étape suivante n’a commencé. */
const encoreCherche = (M, d) => { const l = M.evs(), i = l.findIndex(e => e.nom === d.nom); return i >= 0 && !(l[i + 1] && M.commence(l[i + 1].nom)) && !M.S.fait; };

/* ── Une étape de la démonstration : le dessin (allumé), puis la valeur lue écrite à la craie ─────────────────────── */
function dessinDemo(c, M, d) {
  const p = M.p(d.nom), fort = enCours(M, d.nom), T = F.tangente;
  if (d.k === 'palier') {
    const ys = [].concat(d.y);
    ys.forEach(y => { if (fort) haloTrait(c, [[G.x0, Y(y)], [X(F.tTop), Y(y)]], true, 8); pointille(c, G.x0, Y(y), X(F.tTop), Y(y), p); if (p >= 1) haloPoint(c, G.x0, Y(y), fort, 10); });
  } else if (d.k === 'cherche_y') {
    pointille(c, G.x0, Y(d.y), X(F.tTop), Y(d.y), p, 'cyan');
    if (p >= 1 && encoreCherche(M, d)) interrogation(c, G.x0 - 26, Y(d.y));
  } else if (d.k === 'demi') {
    const x = X(d.t), y = Y(d.y);
    haloPoint(c, G.x0, y, fort, 10);
    pointille(c, G.x0, y, x, y, p);
    if (p >= 1) { c.point(x, y, 5, 'jaune'); haloPoint(c, x, y, fort, 10); }
  } else if (d.k === 'cherche_t') {
    const x = X(d.t), y = Y(d.y);
    c.point(x, y, 5, 'jaune'); haloPoint(c, x, y, fort, 11);
    pointille(c, x, y, x, G.y0, p, 'cyan');
    if (p >= 1 && encoreCherche(M, d)) interrogation(c, x, G.y0 + 34);
  } else if (d.k === 'compte') {
    const n = nGrad(F, d);
    for (let k = 1; k <= n; k++) {
      if (p * n < k - .5) break;
      const x = X(k * F.dt), der = p * n < k + .5 && fort;
      haloPoint(c, x, G.y0, der, der ? 13 : 9);
      c.ligne(x, G.y0 - 9, x, G.y0 + 9, { couleur: 'jaune', largeur: 2.6 });
    }
  } else if (d.k === 'lecture') {
    const x = X(d.t), y = Y(d.y);
    pointille(c, x, y, x, G.y0, p);
    if (p >= 1) { c.point(x, G.y0, 5, 'jaune'); haloPoint(c, x, G.y0, fort, 11); }
  } else if (d.k === 'croise') {
    const x = X(d.t), y = Y(d.y);
    pointille(c, x, G.y0, x, y, clamp(p * 2, 0, 1)); if (p >= .5) pointille(c, x, y, G.x0, y, clamp(p * 2 - 1, 0, 1));
    if (p >= .5) { c.point(x, y, 5, 'jaune'); haloPoint(c, x, y, fort, 10); }
  } else if (d.k === 'point') {
    const [t, v] = T[d.qui], x = X(t), y = Y(v);
    if (t > 0) { pointille(c, x, y, G.x0, y, p, 'vert'); pointille(c, x, y, x, G.y0, p, 'vert'); }
    c.point(x, y, 5, 'vert'); haloPoint(c, x, y, fort, 11);
  } else if (d.k === 'pente') {
    const xa = X(T.A[0]), ya = Y(T.A[1]), xb = X(T.B[0]), yb = Y(T.B[1]);
    const ctx = c.ctx; ctx.save(); ctx.fillStyle = fort ? 'rgba(250,204,21,.22)' : 'rgba(250,204,21,.08)';
    ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xb, ya); ctx.lineTo(xb, yb); ctx.closePath(); ctx.fill(); ctx.restore();
    c.ligne(xa, ya, xa + (xb - xa) * clamp(p * 2, 0, 1), ya, { couleur: 'jaune', largeur: 2.2 });
    if (p > .5) c.ligne(xb, ya, xb, ya + (yb - ya) * clamp(p * 2 - 1, 0, 1), { couleur: 'jaune', largeur: 2.2 });
  } else if (d.k === 'courbes') {
    d.courbe.forEach(k => haloCourbe(c, k, fort));
  } else if (d.k === 'pentes') {
    const f = F.courbes[0].f, h = .7;
    d.ts.forEach((t, i) => {
      const s = (f(t + 1e-3) - f(t - 1e-3)) / 2e-3, h0 = Math.min(h, t), a = [X(t - h0), Y(f(t) - s * h0)], b = [X(t + h), Y(f(t) + s * h)];
      if (clamp(p * 2 - i, 0, 1) <= 0) return;
      if (fort) haloTrait(c, [a, b], true, 9);
      c.ligne(a[0], a[1], b[0], b[1], { couleur: 'orange', largeur: 2.6 }); c.point(X(t), Y(f(t)), 4, 'orange');
    });
  } else if (d.k === 'ecart') {
    const x = X(d.t), y1 = Y(d.y1), y2 = Y(d.y2), q = clamp(p, 0, 1);
    pointille(c, G.x0, y1, x + 12, y1, q, 'jaune');
    if (fort) haloTrait(c, [[x, y1], [x, y2]], true, 10);
    if (q > .5) c.fleche(x, y1, x, y1 + (y2 - y1) * clamp(q * 2 - 1, 0, 1), { couleur: 'jaune', largeur: 2.2, tete: 8 });
    if (q >= 1) c.fleche(x, y2, x, y1, { couleur: 'jaune', largeur: 2.2, tete: 8 });
  }
}
/** Sur la figure, seulement les valeurs lues, là où on les lit (les phrases et les calculs vont dans la colonne). */
function ecritDemo(c, d) {
  const T = F.tangente, v = D.val, surAxe = (lab, y, col = 'jaune') => c.texte(lab, G.x0 - 8, Y(y) + 6, { couleur: col, taille: D.axes + 1, align: 'right' });
  if (d.k === 'palier' && d.lab) [].concat(d.lab).forEach((l, i) => surAxe(l, [].concat(d.y)[i]));
  else if (d.k === 'demi' && d.lab) surAxe(d.lab, d.y);
  else if (d.k === 'lecture' && d.lab) { const al = d.align || 'center'; c.texte(d.lab, X(d.t) + (al === 'right' ? 6 : al === 'left' ? -6 : 0), G.y0 + 44, { couleur: 'jaune', taille: v, align: al }); }
  else if (d.k === 'croise') { surAxe(d.ylab, d.y); c.texte(d.tlab, X(d.t), G.y0 + 44, { couleur: 'jaune', taille: v, align: 'center' }); }
  else if (d.k === 'compte') { const n = nGrad(F, d); for (let k = 1; k <= n; k++) c.texte(String(k), X(k * F.dt), G.y0 - 14, { couleur: 'jaune', taille: D.axes + 1, align: 'center' }); }
  else if (d.k === 'point') {
    const [t, val] = T[d.qui];
    surAxe(d.lab, val, 'vert');
    if (d.tlab) c.texte(d.tlab, X(t), G.y0 + 44, { couleur: 'vert', taille: v, align: 'center' });
  } else if (d.k === 'pente') {
    const xa = X(T.A[0]), ya = Y(T.A[1]), xb = X(T.B[0]), yb = Y(T.B[1]);
    // Δt au bout du côté horizontal, Δx (ou Δσ) le long du côté vertical : hors de la courbe et de (T).
    c.texte(d.dt, xb + 8, ya + 6, { couleur: 'jaune', taille: v - 1 });
    c.texte(d.dy, xb + 10, (ya + yb) / 2 + (yb < ya ? -2 : 14), { couleur: 'jaune', taille: v - 1 });
  } else if (d.k === 'pentes') { const f = F.courbes[0].f; d.ts.forEach((t, i) => c.texte(d.lab[i], X(t) + (i ? 0 : 12), Y(f(t)) + (i ? 28 : 22), { couleur: 'orange', taille: v - 1, align: i ? 'center' : 'left' })); }   // sous la courbe, loin de (T)
  else if (d.k === 'ecart') c.texte('x_f', X(d.t) + 12, (Y(d.y1) + Y(d.y2)) / 2 + 6, { couleur: 'jaune', taille: v });
}
/** Le rectangle du repère d’une étape de la démonstration (sur la figure, ou sa ligne dans la colonne). */
const RECT_COL = {};
function rectDemo(d) {
  const T = F.tangente;
  if (d.k === 'palier') { const ys = [].concat(d.y).map(Y); return [G.x0 - 50, Math.min(...ys) - 26, X(F.tTop) - G.x0 + 50, Math.max(...ys) - Math.min(...ys) + 34]; }
  if (d.k === 'cherche_y') return [G.x0 - 50, Y(d.y) - 20, X(F.tTop) - G.x0 + 50, 40];
  if (d.k === 'demi') return [G.x0 - 60, Y(d.y) - 16, X(d.t) - G.x0 + 76, 32];
  if (d.k === 'lecture' || d.k === 'cherche_t') return [X(d.t) - 50, Y(d.y) - 10, 100, G.y0 - Y(d.y) + 50];
  if (d.k === 'compte') return [G.x0, G.y0 - 30, X(nGrad(F, d) * F.dt) - G.x0 + 16, 44];
  if (d.k === 'croise') return [G.x0 - 60, Y(d.y) - 14, X(d.t) - G.x0 + 100, G.y0 - Y(d.y) + 50];
  if (d.k === 'point') { const [t, v] = T[d.qui]; return [X(t) - 14, Y(v) - 14, 28, 28]; }
  if (d.k === 'pente') { const xa = X(T.A[0]), ya = Y(T.A[1]), xb = X(T.B[0]), yb = Y(T.B[1]); return [xa - 6, Math.min(ya, yb) - 26, xb - xa + 120, Math.abs(yb - ya) + 40]; }
  if (d.k === 'courbes' || d.k === 'pentes') return [G.x0, Y(F.yTop) - 4, X(F.tTop) - G.x0, G.y0 - Y(F.yTop)];
  if (d.k === 'ecart') return [X(d.t) - 14, Y(d.y1) - 6, 60, Y(d.y2) - Y(d.y1) + 12];
  if (d.k === 'phase') return [VIG.x, VIG.y, VIG.w, VIG.h];
  return RECT_COL[d.nom] || [COL.x, COL.y, COL.w, 40];
}

/* ── La colonne de la démonstration ─────────────────────────────────────────────────────────────────────────── */
const estFrac = s => s.includes('⟦');
/** Les lignes d’une étape, le numéro de la question en tête de la première ligne d’une nouvelle question. */
function lignesDe() {
  const out = []; let q = null;
  for (const d of F.demo) {
    if (!d.col) continue;
    d.col.forEach(([t, col], i) => { out.push({ d, t: i === 0 && d.q && d.q !== q ? `${d.q} : ${t}` : t, col }); });
    if (d.q) q = d.q;
  }
  return out;
}
/** Alpha de la vignette : 1, puis elle s’efface quand la première ligne de démonstration (étape non `garde`) commence. */
function alphaVignette(M) {
  if (!F.montage || !M.commence('montage')) return 0;
  const d = F.demo.find(x => x.col && !x.garde);
  if (!d || !M.commence(d.nom)) return 1;
  const e = M.ev(d.nom); return clamp(1 - (M.S.t - e.debut) / .5, 0, 1);
}
function colonne(c, M, aV) {
  const toutes = lignesDe(), taille = D.col, hl = s => (estFrac(s) ? taille * 2.7 : taille * 1.6);
  if (M.S.mesure) { for (const d of F.demo) if (d.col) M.etape(c, d.nom, () => toutes.filter(l => l.d === d).forEach(l => c.texte(l.t, COL.x, COL.y + 30, { couleur: l.col, taille, max: COL.w }))); return; }
  const haut = aV > .02 ? VIG.y + VIG.h + 8 : COL.y, dispo = COL.bas - haut;
  const vues = toutes.filter(l => voit(M, l.d));
  const garde = []; let h = 0;
  for (let i = vues.length - 1; i >= 0; i--) { const hh = hl(vues[i].t); if (h + hh > dispo && garde.length) break; garde.unshift(vues[i]); h += hh; }
  let y = haut;
  const parEtape = new Map();
  for (const l of garde) { const hh = hl(l.t); (parEtape.get(l.d) || parEtape.set(l.d, []).get(l.d)).push({ ...l, y: y + (estFrac(l.t) ? hh * .56 : hh * .72) }); y += hh; }
  for (const [d, ls] of parEtape) {
    RECT_COL[d.nom] = [COL.x - 6, ls[0].y - taille - (estFrac(ls[0].t) ? 14 : 4), COL.w + 8, ls.at(-1).y - ls[0].y + taille + 22];
    M.etape(c, d.nom, () => ls.forEach(l => c.texte(l.t, COL.x, l.y, { couleur: l.col, taille, max: COL.w })));
  }
  // la ligne en cours, allumée doucement (la dernière ligne écrite)
  const der = garde.at(-1);
  if (der && enCours(M, der.d.nom)) { const r = RECT_COL[der.d.nom]; c.direct(() => { const ctx = c.ctx; ctx.save(); ctx.fillStyle = 'rgba(250,204,21,.07)'; ctx.strokeStyle = 'rgba(250,204,21,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(r[0], r[1], r[2], r[3], 6); ctx.fill(); ctx.stroke(); ctx.restore(); }); }
}

/* ── Les vignettes du montage (peintes avec Lexique.chimie et LaboReel, dans la colonne, avant la démonstration) ── */
const LC = () => window.Lexique && window.Lexique.chimie, LR = () => window.LaboReel;
/** La valeur que lit l’appareil pendant que la courbe se trace (sa date et sa valeur). */
function mesureEnCours(M) {
  const k = F.courbes[0], tc = M.commence('courbe') ? k.fin * M.p('courbe') : 0;
  return { t: tc, v: k.f(tc), x: X(tc), y: Y(k.f(tc)) };
}
/** Tube à essai scellé (Lexique.chimie.tube) avec son mélange. */
function tubeEssai(ctx, x, y, h, col, a = 1) {
  const lc = LC(); ctx.save(); ctx.globalAlpha *= a;
  lc.tube(ctx, x, y, 14, h, { couches: [{ f: .62, col }] });
  ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.roundRect(x - 8, y - 6, 16, 7, 3); ctx.fill();   // bouchon : le tube est scellé
  ctx.restore();
}
function vignette(c, M, a) {
  const m = F.montage, lc = LC(), lr = LR(); if (!lc || !lr || a <= 0) return null;
  const R = VIG, ctx = c.ctx, t = performance.now() / 1000, me = mesureEnCours(M), lab = [];
  ANIME = true;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(15,30,25,.35)'; ctx.strokeStyle = 'rgba(226,232,240,.22)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(R.x - 6, R.y - 4, R.w + 10, R.h + 6, 10); ctx.fill(); ctx.stroke();
  const fond = R.y + R.h - 8;
  if (m.type === 'conductimetre') {
    lr.table(ctx, R.x + 4, R.x + R.w - 4, fond - 4, 10);
    const A = { x: R.x + 18, y: fond - 30, w: 150, h: 26 }, B = { x: A.x + 25, y: A.y - 126, w: 100, h: 124 };
    lc.agitateur(ctx, A);
    lc.becher(ctx, B, .62, lc.SOLUTIONS.incolore);
    lc.barreau(ctx, B.x + B.w / 2, B.y + B.h - 9, t * 9);
    const cx = B.x + B.w * .4; lc.cellule(ctx, cx, R.y + 26, B.y + B.h - 26);
    lr.etiquette(ctx, B.x + B.w * .62, B.y + B.h * .74, 'mélange', { taille: 15 });
    const Af = { x: R.x + R.w - 148, y: R.y + 14, w: 140, h: 72 };
    ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, R.y + 28); ctx.bezierCurveTo(cx, R.y + 4, Af.x - 30, R.y + 4, Af.x, Af.y + 40); ctx.stroke();
    const e = lr.afficheur(ctx, Af, m.affiche(me.v));
    lr.chronometre(ctx, R.x + R.w - 70, R.y + 150, 30, me.t, { tour: 60, texte: `t = ${Math.round(me.t)} min`, taille: 15 });
    lab.push([m.nom, Af.x + Af.w / 2, Af.y + Af.h + 20]);
    // la mesure vole de l’afficheur vers la pointe de la courbe pendant qu’elle se trace
    if (M.commence('courbe') && !M.vu('courbe')) { const q = (M.p('courbe') * 6) % 1; lr.envol(ctx, [e.x + e.w / 2, e.y + e.h / 2], [me.x, me.y], q, { r: 5 }); lr.halo(ctx, me.x, me.y, 16, [250, 204, 21], 1); }
  } else if (m.type === 'dosage') {
    lr.table(ctx, R.x + 4, R.x + R.w - 4, fond - 4, 10);
    const A = { x: R.x + 40, y: fond - 30, w: 150, h: 26 }, B = { x: A.x + 25, y: A.y - 86, w: 100, h: 84 }, xb = B.x + B.w / 2;
    lc.potence(ctx, R.x + 26, fond - 4, R.h - 28, { socle: 40, pinces: [{ y: R.y + 60, x2: xb, ouverture: 10 }] });
    lc.agitateur(ctx, A);
    const V = 6 + (t * 1.2) % 14;
    lc.becher(ctx, B, .55, m.teinte);
    lc.barreau(ctx, xb, B.y + B.h - 9, t * 9);
    lc.burette(ctx, { x: xb, yH: R.y + 22, yR: B.y - 34, yp: B.y - 16 }, V);
    const g = (t * 1.6) % 1, yg = B.y - 14 + g * (B.h * .45 + 14); lc.goutte(ctx, xb, yg, lc.SOUDE);
    lr.etiquette(ctx, xb + 6, B.y + B.h * .66, m.etiquette, { taille: 15 });
    lab.push(['burette', xb + 74, R.y + 60], [m.sous, R.x + R.w - 46, R.y + 128]);
  } else if (m.type === 'trempe') {
    // le bain-marie à 100 °C et ses tubes ; un tube passe dans l’eau glacée (phase « glace »), puis on dose (phase « dosage »)
    const pg = M.p('glace'), pd = M.p('dosage');
    const Bm = { x: R.x + 10, y: R.y + 40, w: 120, h: 86 }, Bg = { x: R.x + 160, y: R.y + 54, w: 92, h: 72 };
    const pos = [0, 1, 2].map(i => [Bm.x + 26 + i * 34, Bm.y - 6]);
    for (let i = 1; i < 3; i++) tubeEssai(ctx, pos[i][0], pos[i][1], 70, lc.SOLUTIONS.incolore);
    const u = lisse(clamp(pg, 0, 1)), tx = lerp(pos[0][0], Bg.x + Bg.w / 2, u), ty = lerp(pos[0][1], Bg.y - 8, u) - Math.sin(u * Math.PI) * 40;
    if (pd < 1) tubeEssai(ctx, tx, ty, 70, lc.SOLUTIONS.incolore, pd > 0 ? 1 - pd : 1);
    lc.bain(ctx, Bm, Bm.y + 18, [239, 120, 80, .38]);
    lr.vapeur(ctx, Bm.x + Bm.w / 2, Bm.y + 14, t, 1, 70);
    lr.thermometre(ctx, Bm.x + Bm.w - 12, Bm.y - 30, Bm.y + Bm.h - 14, .9, { chaud: true });
    lc.bain(ctx, Bg, Bg.y + 16, [125, 200, 245, .45]);
    lr.glacons(ctx, { x: Bg.x + 8, y: Bg.y + 16, w: Bg.w - 16 }, 3, t);
    lab.push(['100 °C', Bm.x + Bm.w / 2, Bm.y + Bm.h + 22], ['eau glacée', Bg.x + Bg.w / 2, Bg.y + Bg.h + 22]);
    if (pd > 0) {
      const A = { x: R.x + 150, y: fond - 22, w: 110, h: 20 }, B = { x: A.x + 22, y: A.y - 52, w: 66, h: 50 }, xb = B.x + B.w / 2;
      ctx.save(); ctx.globalAlpha *= clamp(pd * 2, 0, 1);
      lc.agitateur(ctx, A); lc.becher(ctx, B, .5, lc.SOLUTIONS.incolore); lc.barreau(ctx, xb, B.y + B.h - 8, t * 9);
      lc.burette(ctx, { x: xb, yH: Bg.y + Bg.h + 34, yR: B.y - 24, yp: B.y - 10 }, 8 + (t * 1.2) % 12);
      lc.goutte(ctx, xb, B.y - 8 + ((t * 1.6) % 1) * (B.h * .5 + 8), lc.SOUDE);
      ctx.restore();
      lab.push(['dosage (soude)', R.x + 74, fond - 30]);
    }
  } else if (m.type === 'reflux') {
    lc.montageReflux(ctx, R.x + R.w * .5, fond - 4, { s: .62, couches: [{ f: .5, col: lc.LIQUIDES.melange }], chaud: 1, vapeur: { t, k: 1, gouttes: 1 } });
    lab.push([m.nom, R.x + R.w * .5, R.y + 16]);
  }
  ctx.restore();
  return lab;
}

function dessiner(c, M) {
  MO = M; F = FIGS[M.S.vue]; M.scene.cadre(73); disposer(M.scene.L); ANIME = false;
  const aV = alphaVignette(M);
  if (M.commence('axes')) c.direct(() => quadrillage(c, lisse(M.p('axes'))));
  let labV = null;
  c.direct(() => {
    labV = vignette(c, M, aV);
    if (M.commence('courbe')) F.courbes.forEach(k => trace(c, k.f, k.fin, M.p('courbe'), k.col));
    if (F.tangente && M.commence('tangente')) {
      const T = F.tangente, p = M.p('tangente'), a = T.de + (T.a - T.de) * p;
      if (enCours(M, 'tangente')) haloTrait(c, [[X(T.de), Y(surT(T, T.de))], [X(a), Y(surT(T, a))]], true, 9);
      c.ligne(X(T.de), Y(surT(T, T.de)), X(a), Y(surT(T, a)), { couleur: 'vert', largeur: 2.4, pointille: [8, 5] });
      if (p >= 1) croix(c, X(T.contact[0]), Y(T.contact[1]), 'blanc');
    }
    for (const d of F.demo) if (voit(M, d)) dessinDemo(c, M, d);
  });
  // Écritures à la craie, chacune dans son étape (la craie écrit au rythme de l’étape) : légendes du montage, axes, étiquettes, valeurs lues.
  if (F.montage) M.etape(c, 'montage', () => { if (M.S.mesure || aV > .3) (labV || []).forEach(([s, x, y]) => c.texte(s, x, y, { couleur: 'blanc', taille: 16, align: 'center' })); });
  M.etape(c, 'axes', () => axes(c, M));
  M.etape(c, 'courbe', () => F.courbes.forEach(k => { if (k.lab) c.texte(k.nom, X(k.lab[0]), Y(k.lab[1]), { couleur: k.col, taille: D.eti, align: k.lab[2] || 'left' }); }));
  if (F.tangente) M.etape(c, 'tangente', () => { if (M.commence('tangente')) c.texte('(T)', X(F.tangente.lab[0]), Y(F.tangente.lab[1]), { couleur: 'vert', taille: D.eti }); });
  for (const d of F.demo) M.etape(c, d.nom, () => { if (M.S.mesure || voit(M, d)) ecritDemo(c, d); });
  colonne(c, M, aV);
  // Règle 50 : en haut à gauche, l’exercice du sujet et la question à laquelle on répond (celle de la dernière étape commencée).
  if (M.commence('axes')) c.direct(() => c.texte(etiquetteQuestion(M), G.x0, 26, { couleur: 'cyan', taille: 17 }));
  reperes(c, M);
  return c.fin();
}

/** « National 2016 R, exercice 1 — question 2.3.1 » : la question de la dernière étape commencée (sinon l’exercice seul). */
function etiquetteQuestion(M) {
  let q = null; for (const d of F.demo) if (d.q && voit(M, d)) q = d.q;
  return `${F.ex}${q ? ` — question ${q}` : ''}`;
}
/* ── Repères (tous déclarés dès le début ; le libellé dit à quel moment ils apparaissent) ─────────────── */
function reperes(c, M) {
  const R = (id, x, y, w, h, l) => c.repere(id, x, y, w, h, l), q = nom => quand(M, nom);
  R('question', G.x0, 8, 520, 24, `en haut : « ${etiquetteQuestion(M)} »`);
  if (F.montage) R('montage', VIG.x, VIG.y, VIG.w, VIG.h, `la vignette du montage du sujet (${F.montage.nom}), à droite de la figure${q('montage')}`);
  R('colonne', COL.x, COL.y, COL.w, COL.bas - COL.y, 'à droite : la colonne de la démonstration, une ligne par étape');
  R('axe_t', G.x0, G.y0 - 10, G.w + 60, 40, `l’axe des temps : ${F.tNom}, de 0 à ${nb(F.tTop)}`);
  R('axe_y', G.x0 - 60, G.y0 - G.h - 20, 70, G.h + 30, `l’axe des ordonnées : ${F.yNom}, de 0 à ${F.yFmt ? F.yFmt(F.yTop) : nb(F.yTop)}`);
  R('courbe', G.x0, Y(F.yTop) - 4, X(F.tTop) - G.x0 + 8, G.y0 - Y(F.yTop) + 4, `${F.courbes.length > 1 ? 'les courbes ' + F.courbes.map(k => k.nom).join(', ') : 'la courbe du sujet'}${q('courbe')}`);
  if (F.tangente) {
    const T = F.tangente, y1 = Y(surT(T, T.de)), y2 = Y(surT(T, T.a));
    R('tangente', X(T.de) - 6, Math.min(y1, y2) - 6, X(T.a) - X(T.de) + 12, Math.abs(y2 - y1) + 12, `la tangente (T) verte, ${T.dit}${q('tangente')}`);
  }
  for (const d of F.demo) R(d.nom, ...rectDemo(d), `${d.motif}${d.concl && !CONCL ? ' (réponse pas encore écrite)' : q(d.nom)}`);
}

/* ── Ce que voit le tuteur ─────────────────────────────────────────────── */
function voir(M) {
  const f = FIGS[M.S.vue], m = [`Figure ${M.S.vue} (national ${f.session}, diapositive ${f.diapo}), ${M.etat()}. Étape en cours : ${etapeEnCours(M)}.`];
  if (M.commence('axes')) m.push(`En haut à gauche : « ${etiquetteQuestion(M)} ».`);
  if (f.montage && M.commence('montage')) m.push(alphaVignette(M) > 0 ? `À droite, la vignette réaliste du montage du sujet : ${f.montage.nom}${f.montage.type === 'conductimetre' ? ` (l’afficheur lit ${f.montage.affiche(mesureEnCours(M).v)} ; la mesure vole vers la pointe de la courbe pendant le tracé)` : ''}.` : 'La vignette du montage s’est effacée : la colonne de démonstration a pris sa place.');
  m.push(`Graphe à la craie à gauche : ${f.yNom} en ordonnée de 0 à ${f.yFmt ? f.yFmt(f.yTop) : nb(f.yTop)}, ${f.tNom} en abscisse de 0 à ${nb(f.tTop)}.`);
  if (M.commence('courbe')) m.push(`Courbe${f.courbes.length > 1 ? 's' : ''} tracée${f.courbes.length > 1 ? 's' : ''} (${M.vu('courbe') ? 'en entier' : 'en cours'}) : ${f.resume}`);
  if (f.tangente && M.commence('tangente')) m.push(`Tangente (T) verte en pointillés ${f.tangente.dit} ; point de contact marqué ×.`);
  const faites = f.demo.filter(d => voit(M, d));
  if (faites.length) m.push(`Démonstration sur la figure (allumée en jaune, l’étape en cours plus fort) : ${faites.map(d => d.motif).join(' ; ')}.`);
  const lignes = lignesDe().filter(l => voit(M, l.d)).map(l => window.Tableau.lisible ? window.Tableau.lisible(l.t) : l.t);
  if (lignes.length) m.push(`Colonne de la démonstration, à droite (dernières lignes visibles) : ${lignes.join(' | ')}.`);
  if (!CONCL && f.demo.some(d => d.concl)) m.push('Question d’observation en cours : la réponse n’est pas encore sur la figure (conclusions = false).');
  return m.join(' ');
}
const params = M => {
  const f = FIGS[M.S.vue];
  return { fig: M.S.vue, conclusions: CONCL, session: f.session, diapositive: f.diapo, tangente: !!f.tangente, valeurs: f.valeur,
    demonstration: f.demo.map(d => d.nom) };
};
const MOT = Moteur({
  id: 'cin_figures', titre: 'Figures des examens nationaux : suivi temporel, tangente, t₁/₂ — la démonstration sur la figure', vues: CLES, scene: { large: true },
  titres: Object.fromEntries(CLES.map(k => [k, `national ${FIGS[k].session}`])),
  etapes: etapesDe, motifs: MOTIFS, dessiner, voir, params, anime: () => ANIME,
  depart: M => `Figure du national ${FIGS[M.S.vue].session}.`,
  messageFin: M => `Figure du national ${FIGS[M.S.vue].session} : ${FIGS[M.S.vue].valeur}.`,
  appliquer: (p, M) => { const r = {}; if (typeof p.conclusions === 'boolean') { CONCL = p.conclusions; M.scene.sale = true; } if (CLES.includes(p.fig)) r.vue = p.fig; else if (CLES.includes(p.vue)) r.vue = p.vue; r.change = !!(r.vue && r.vue !== M.S.vue); return r; },
  schema: { fig: CLES.join(' | ') + ' (change de figure et relance)', conclusions: 'true | false : false tait la réponse d’une question d’observation (fig_2019R : x_max ; fig_2025R : « v diminue ») ; true par défaut' },
  texte: 'Figures des examens nationaux (2016-2025) du suivi temporel, dessinées comme les sujets ; la démonstration se joue sur la figure, étape par étape : ' + CLES.map(k => `${k} (${FIGS[k].session}) : ${FIGS[k].resume} Étapes : ${FIGS[k].demo.map(d => d.nom).join(', ')}. Valeurs : ${FIGS[k].valeur}.`).join(' '),
  explications: Object.fromEntries(CLES.map(k => [k, [
    { repere: 'axe_y', texte: `En ordonnée : ${FIGS[k].yNom}.` },
    { repere: 'axe_t', texte: `En abscisse : ${FIGS[k].tNom}.` },
    { repere: 'courbe', texte: FIGS[k].resume },
    ...(FIGS[k].tangente ? [{ repere: 'tangente', texte: `La tangente (T) ${FIGS[k].tangente.dit}.` }] : []),
    ...FIGS[k].demo.map(d => ({ repere: d.nom, texte: d.motif.charAt(0).toUpperCase() + d.motif.slice(1) + '.' })),
  ]])),
});
MOT.lancer();
