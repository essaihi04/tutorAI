
/*
 * courbe.html : vues points | lecture | palier (contrat cinetique_contrat_simulations.md § 3).
 * Cours phys_ch10_cinetique « Suivi temporel d’une transformation, vitesse de réaction » (2e Bac PC BIOF, novembre 2026).
 * Exemple A : H₂O₂ + 2I⁻ + 2H⁺ → I₂ + 2H₂O, V = 100 mL, n₀(H₂O₂) = 2,0 mmol (limitant), x_max = 2,0 mmol.
 * Modèle POUR LE CALCUL seulement (jamais écrit à l’écran) : x(t) = 2,0·(1 − e^(−t/8)) mmol (20 °C), 2,0·(1 − e^(−3t/8)) (40 °C).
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
  const S = { vue: o.vues.includes(q.get('vue')) ? q.get('vue') : o.vues[0], t: 0, running: false, pause: false, fait: false,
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
  const scene = window.OndesTableau.Scene($('canvas'), (c) => o.dessiner(c, M), { large: true });
  const cadreBase = scene.cadre;
  scene.cadre = function (g) { const k = cadreBase.call(scene, g); if (Number.isFinite(k.t)) k.t *= ECRITURE; return k; };
  M.scene = scene; M.craie = scene.craie;
  const local = scene.local;   // tableau large : la figure est agrandie, les poignées suivent
  scene.local = (x, y) => { const [a, b] = local(x, y); return [(a - LARGE.dx) / LARGE.k, (b - LARGE.dy) / LARGE.k]; };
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
/* ── Tableau large (15 novembre 2026, demande de l'utilisateur : « mieux exploiter tout le tableau, grands calibres de
 * texte, simulations agrandies » ; « le texte du bas mieux à gauche de l'écran, le diagramme plus étendu ») ─────────────
 * Quand le tableau est large (scene.L ≥ 1000 : écran d'ordinateur portable), la figure (tout le dessin sauf les phrases
 * écrites en bas) est agrandie d'un facteur k et posée à droite sur toute la hauteur ; les phrases écrites au fil du
 * déroulé passent dans une colonne à gauche, coupées à la ligne et plus grosses. Les repères pointés par le professeur
 * suivent tout seuls (ils sont pris dans la transformation du dessin), les poignées aussi (scene.local).
 * Sinon (grand écran, scene.L < 1000) : la disposition d'origine 760 × 420, centrée. */
const LARGE = { actif: false, k: 1, dx: 0, dy: 0, base: null, echelle: 1, gauche: 0, taille: 20, ys: [] };
const HAUT_FIGURE = 340;                            // bas de la figure tant que sa boîte n'est pas relevée
const BOITES = {};   // par vue : la boîte de l'encre de la figure (sans les phrases écrites), relevée pendant la passe de mesure du moteur
let RELEVE = null;
/** Pendant la passe de mesure du moteur (image finale) : relève l'encre de la figure, hors colonne de gauche. */
function relever(c, M) {
  if (M.S.mesure && !RELEVE) {
    const b = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity }, f = { trait: c.trait, texte: c.texte, point: c.point, repere: c.repere };
    const pt = (x, y) => { if (!LARGE.dansGauche && Number.isFinite(x) && Number.isFinite(y)) { b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y); } };
    c.trait = function (pts, o) { for (const p of pts || []) pt(p[0], p[1]); return f.trait.call(this, pts, o); };
    // les objets peints (bécher, appareil…) ne passent pas par la craie : leurs repères donnent leur place
    c.repere = function (id, x, y, w, h, l) { if (w < 600 && h < 400) { pt(x, y); pt(x + w, y + h); } return f.repere.call(this, id, x, y, w, h, l); };
    c.point = function (x, y, r = 4, col) { pt(x - r, y - r); pt(x + r, y + r); return f.point.call(this, x, y, r, col); };
    c.texte = function (s, x, y, o = {}) {
      const t = o.taille ?? 18; let l = larg(this, String(s), t); if (o.max && l > o.max) l = o.max;
      const a = o.align === 'center' ? x - l / 2 : o.align === 'right' ? x - l : x; pt(a, y + t * .3); pt(a + l, y - t * .8);
      return f.texte.call(this, s, x, y, o);
    };
    RELEVE = { b, vue: M.S.vue, gauche: false };
  } else if (!M.S.mesure && RELEVE) {
    delete c.trait; delete c.texte; delete c.point; delete c.repere;
    const b = RELEVE.b; b.gauche = RELEVE.gauche; if (b.x1 > b.x0) BOITES[RELEVE.vue] = b;
    RELEVE = null;
  }
}
/* Deuxième passe (15 novembre 2026, « agrandir les figures elles-mêmes, pas seulement le texte autour ») : sur un tableau
 * large, les tailles sont choisies en PIXELS À L'ÉCRAN (u(px) = px / échelle). La boîte de la figure (haut ET bas relevés)
 * prend toute la hauteur ; la colonne de gauche s'écrit en 20 px à l'écran et ne prend que la largeur que la figure laisse
 * (entre 28 % et 45 % du tableau) ; le titre interne est retiré (le titre de la diapositive le dit déjà) ; aucun texte de la
 * figure sous 17 px à l'écran. Même idée que figures.html (disposer). */
function agrandir(c, scene, M) {
  const L = scene.L;
  relever(c, M);
  LARGE.actif = L >= 1000;
  if (typeof AVANT_LARGE === 'function') AVANT_LARGE(L, LARGE.actif);   // la page adapte sa géométrie au tableau large
  if (!LARGE.actif) {   // grand écran : la figure d'origine, centrée sur la largeur du tableau
    Object.assign(LARGE, { k: 1, dx: Math.max(0, (L - 760) / 2), dy: 0 }); c.ctx.translate(LARGE.dx, 0);
    if (c.cadre) c.cadre = { ...c.cadre, w: 760 };
    return;
  }
  const s0 = c.echelle || 1, u = px => px / s0;
  const b = BOITES[M.S.vue] || { x0: 0, x1: 760, y0: 40, y1: HAUT_FIGURE, gauche: true };
  const AJ = (typeof AJUSTE_LARGE !== 'undefined' && AJUSTE_LARGE[M.S.vue]) || {};
  const x0 = b.x0 - 10, x1 = Math.max(b.x1 + 10, x0 + 300), y0 = Math.max(0, (b.y0 ?? 40) - 8), y1 = Math.max(b.y1 + 8, y0 + 160);
  const HMAX = 420 - 8, kH = HMAX / (y1 - y0), KMAX = AJ.kmax ?? 2;
  LARGE.taille = u(AJ.px ?? 20);
  let reserve = 8;
  if (b.gauche) {
    const mini = Math.max(u(AJ.colMin ?? 280), L * (AJ.partMin ?? .28)), maxi = L * .45;
    const kNat = Math.min(kH, KMAX), wNat = (x1 - x0) * kNat;
    reserve = Math.min(maxi, Math.max(mini, L - wNat - u(16)));
  }
  const k = Math.min(kH, (L - reserve - u(8)) / (x1 - x0), KMAX);
  const hFig = (y1 - y0) * k, dy = Math.max(2, (420 - hFig) / 2) - y0 * k;
  const dx = b.gauche ? L - u(6) - x1 * k : (L - (x1 - x0) * k) / 2 - x0 * k;
  Object.assign(LARGE, { k, dx, dy, base: c.ctx.getTransform(), echelle: c.echelle, gauche: dx + x0 * k - u(10), ys: [] });
  const pas = Math.round(LARGE.taille * 1.3);
  for (let y = Math.round(LARGE.taille + u(10)); y <= 420 - u(6); y += pas) LARGE.ys.push(y);
  c.ctx.translate(dx, dy); c.ctx.scale(k, k); if (c.echelle) c.echelle *= k;
  c.tailleMin = AJ.min ?? 18;   // aucun texte de la figure sous 18 px à l’écran
  if (c.cadre) c.cadre = { ...c.cadre, w: (L - dx) / k, h: (420 - dy) / k, haut: -dy / k };
}
/** Le titre interne de la figure : seulement hors tableau large (le titre de la diapositive le dit déjà), hors boîte. */
function titreFigure(c, t, o) {
  // 18 novembre 2026 : plus de titre interne, même sur un petit tableau (le titre de la diapositive le dit ; au téléphone,
  // il chevauchait les étiquettes du haut une fois le texte gardé à 15 px).
  return;
  const g = LARGE.dansGauche; LARGE.dansGauche = true;
  try { c.texte(t, 14, 26, o); } finally { LARGE.dansGauche = g; }
}
/** Dessine `fn` dans la colonne de gauche (coordonnées du tableau entier, sans l'agrandissement de la figure). */
function aGauche(c, fn) {
  LARGE.dansGauche = true; if (RELEVE) RELEVE.gauche = true;
  if (!LARGE.actif) { try { return fn(); } finally { LARGE.dansGauche = false; } }
  const ctx = c.ctx, m = ctx.getTransform(), e = c.echelle, k = c.cadre, t0 = c.tip;
  ctx.setTransform(LARGE.base); c.echelle = LARGE.echelle; if (k) c.cadre = { ...k, w: LARGE.gauche, h: 420 };
  try { return fn(); } finally {
    LARGE.dansGauche = false;
    ctx.setTransform(m); c.echelle = e; c.cadre = k;
    if (c.tip && c.tip !== t0) c.tip = [(c.tip[0] - LARGE.dx) / LARGE.k, (c.tip[1] - LARGE.dy) / LARGE.k];
  }
}
/** Une phrase coupée en lignes qui tiennent dans `max` (mesurée à la craie) ; une formule « a = b » ne se coupe pas. */
function couper(c, t, max, taille) {
  const mots = String(t).replace(/ ([=≈×→<>≤≥]) /g, '\u00a0$1\u00a0').replace(/\([^()]{1,18}\)/g, m => m.replace(/ /g, '\u00a0'))
    .replace(/(\d) (?=(mmol|mol|min|mL|L|s|h|K|Pa|g|mS|S|°C)\b)/g, '$1\u00a0').split(' ')
    .flatMap(m => (larg(c, m.replace(/\u00a0/g, ' '), taille) > max ? m.split('\u00a0') : [m])), out = []; let l = '';
  for (const m of mots) { const e = l ? l + ' ' + m : m; if (l && larg(c, e, taille) > max) { out.push(l); l = m; } else l = e; }
  if (l) out.push(l);
  return out.map(s => s.replace(/\u00a0/g, ' '));
}
function zoneEcriture(c, M, liste, ys, o = {}) {
  const S = M.S; let x = o.x ?? 14, max = o.max ?? 730, taille = o.taille ?? 17;
  // une vue sans phrase écrite (18 novembre 2026, vitesse « calcul ») ne réserve pas de colonne vide : sa figure prend la largeur
  if (LARGE.actif && liste.some(e => e.lignes.length)) {   // tableau large : la colonne de gauche, chaque phrase à la ligne (le tuteur garde la phrase entière)
    x = 14; max = LARGE.gauche - 18; taille = LARGE.taille; ys = LARGE.ys;
    liste = liste.map(e => ({ ...e, lignes: aGauche(c, () => e.lignes.flatMap(([t, col]) => couper(c, t, max, taille).map((l, i) => [l, col, i ? false : t]))) }));
  }
  const n = ys.length, vues = [], ecr = (t, col, y) => aGauche(c, () => c.texte(t, x, y, { couleur: col, taille, max }));
  if (S.mesure) {
    for (const e of liste) M.etape(c, e.nom, () => { for (const [t, col] of e.lignes) ecr(t, col, ys[0]); e.plus && e.plus(c); });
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
      if (garde.has(j)) for (const [t, col, phrase] of e.lignes) { ecr(t, col, ys[y++]); if (phrase !== false) vues.push(phrase ?? t); }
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


/* Indice après une parenthèse (« (dx/dt)₀ ») : le kit ne le découpe que derrière une lettre ; on passe alors par l’écriture
 * à indices d’exposants.js (qui utilise le découpage « _{…} » ci-dessus). */
(function () {
  const P = window.Tableau.Craie.prototype, avant = P.texte;
  P.texte = function (s, x, y, o = {}) {
    const t = window.chim(s);
    if (!/[^A-Za-zτθΔλωφ_]_\{/.test(t)) return avant.call(this, s, x, y, o);
    let taille = o.taille ?? 18;
    this.ctx.font = `${o.gras ? '700 ' : ''}${taille}px ${window.Tableau.POLICE}`;
    this._verifierCadre(t.replace(/[_^{}]/g, ''), x, y, taille, o.align);
    if (this.echelle && this.tailleMin) taille = Math.max(taille, this.tailleMin / this.echelle);
    return this._texteIndices(t, x, y, o, taille);
  };
})();

/* ── Le graphe x(t) de l’exemple A (modèle POUR LE CALCUL : x(t) = 2,0·(1 − e^(−t/8)) mmol, jamais écrit à l’écran) ──── */
const G = { x0: 66, y0: 370, w: 400, h: 300 };   // 11 décembre 2026 : plus de phrases sous le graphe, il prend la hauteur
/* Tableau large et pas trop allongé (écran sans bande de formules) : la figure est limitée par la largeur, il reste de la
 * hauteur ; le graphe s'allonge vers le bas (jusqu'à 70 de plus) pour prendre toute la hauteur du tableau. */
const G0 = { ...G };
function AVANT_LARGE(L, actif) { G.h = G0.h; G.y0 = G0.y0; }   // le graphe a déjà toute la hauteur
const GA = { tmax: 40, dt: 5, ymax: 2.5, dy: .5, nom: 'x (mmol)', dec: 1 };
let GC = GA;                                        // graphe courant (la vue « concentration » de vitesse.html en change)
const X = t => G.x0 + t / GC.tmax * G.w, Y = n => G.y0 - n / GC.ymax * G.h;
const xA = t => 2 * (1 - Math.exp(-t / 8));         // avancement (mmol), 20 °C
const x40 = t => 2 * (1 - Math.exp(-3 * t / 8));    // avancement (mmol), 40 °C
const pA = t => .25 * Math.exp(-t / 8);             // pente dx/dt (mmol/min), 20 °C
const PX = 500;                                     // panneau de droite
const ZY = [352, 376, 400];                         // lignes écrites en bas
const deux = v => fr(v, 2);                         // virgule décimale, deux décimales
const un = v => fr(v, 1);
/** Date (min) écrite sans décimale inutile : 8 → « 8 », 5,5 → « 5,5 ». */
const dmin = t => fx(t, 1);
function axes(c) {
  const g = GC;
  c.fleche(G.x0, G.y0, G.x0 + G.w + 16, G.y0, { largeur: 1.8 });
  c.fleche(G.x0, G.y0, G.x0, G.y0 - G.h - 14, { largeur: 1.8 });
  for (let t = g.dt; t <= g.tmax + 1e-9; t += g.dt) { c.ligne(X(t), G.y0 - 4, X(t), G.y0 + 4, { largeur: 1.4, duree: .03 }); c.texte(String(t), X(t), G.y0 + 21, { couleur: 'faible', taille: 15, align: 'center', duree: .1 }); }
  c.texte('0', G.x0 - 8, G.y0 + 18, { couleur: 'faible', taille: 15, align: 'right', duree: .05 });
  for (let n = g.dy; n <= g.ymax - g.dy / 2; n += g.dy) { c.ligne(G.x0 - 4, Y(n), G.x0 + 4, Y(n), { largeur: 1.4, duree: .03 }); c.texte(fr(n, g.dec), G.x0 - 9, Y(n) + 5, { couleur: 'faible', taille: 15, align: 'right', duree: .1 }); }
  c.texte('t (min)', G.x0 + G.w + 18, G.y0 + 5, { couleur: 'blanc', taille: 16 });
  c.texte(g.nom, G.x0 + 10, G.y0 - G.h - 6, { couleur: 'blanc', taille: 16 });
}
function quadrillage(c, a) {
  const g = GC, ctx = c.ctx;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(226,232,240,.09)'; ctx.lineWidth = 1;
  for (let t = g.dt / 2; t <= g.tmax + 1e-9; t += g.dt / 2) { ctx.beginPath(); ctx.moveTo(X(t), G.y0); ctx.lineTo(X(t), G.y0 - G.h); ctx.stroke(); }
  for (let n = g.dy / 2; n <= g.ymax + 1e-9; n += g.dy / 2) { ctx.beginPath(); ctx.moveTo(G.x0, Y(n)); ctx.lineTo(G.x0 + G.w, Y(n)); ctx.stroke(); }
  ctx.restore();
}
/** Trace f(t) de 0 à p·tmax (p de 0 à 1). */
function trace(c, f, p, couleur = 'bleu', o = {}) {
  if (p <= 0) return;
  const tm = (o.tmax ?? GC.tmax) * p;
  c.courbe(u => [X(u * tm), Y(f(u * tm))], Math.max(12, Math.round(100 * p)), { net: true, couleur, largeur: 2.6, ...o });
}
/** Segment de la tangente à f en t (pente s), de u1 à u2 (min), gardé dans le graphe. */
function tangente(c, t, xt, s, u1, u2, o = {}) {
  const lo = Math.max(0, u1, s > 0 ? t - xt / s : -1e9), hi = Math.min(GC.tmax + 2, u2, s > 0 ? t + (GC.ymax - .1 - xt) / s : 1e9);
  c.ligne(X(lo), Y(xt + s * (lo - t)), X(hi), Y(xt + s * (hi - t)), { couleur: o.couleur ?? 'vert', largeur: o.largeur ?? 2.4, pointille: o.pointille });
}
/** Poignée jaune posée sur l’axe des temps (glisser à gauche ou à droite). */
function poignee(ctx, x, y) {
  ctx.save(); ctx.strokeStyle = '#facc15'; ctx.fillStyle = 'rgba(250,204,21,.18)'; ctx.lineWidth = 2.2; ctx.globalAlpha = .95;
  ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 13, y - 4); ctx.lineTo(x - 18, y); ctx.lineTo(x - 13, y + 4); ctx.moveTo(x + 13, y - 4); ctx.lineTo(x + 18, y); ctx.lineTo(x + 13, y + 4); ctx.stroke();
  ctx.restore();
}
/** Pointillé à la craie, tracé jusqu’à la part p. */
function pointille(c, x1, y1, x2, y2, p, col = 'jaune') {
  if (p <= 0) return;
  c.ligne(x1, y1, x1 + (x2 - x1) * p, y1 + (y2 - y1) * p, { couleur: col, largeur: 1.8, pointille: [5, 5] });
}
/** Fraction écrite à la craie : numérateur, trait, dénominateur ; renvoie la largeur. */
function frac(c, x, yb, num, den, t, col = 'blanc') {
  const w = Math.max(larg(c, num, t), larg(c, den, t)) + 10;
  c.texte(num, x + w / 2, yb - t * .22, { couleur: col, taille: t, align: 'center' });
  c.ligne(x, yb, x + w, yb, { couleur: col, largeur: 2 });
  c.texte(den, x + w / 2, yb + t * .9, { couleur: col, taille: t, align: 'center' });
  return w;
}
const quand = (M, nom) => (M.vu(nom) ? '' : ` (au moment « ${nom} »)`);
const etapeEnCours = M => { let n = 'avant le début'; for (const e of M.evs()) if (M.commence(e.nom)) n = e.nom; return n; };


/* ── courbe.html : vues points | lecture | palier ─────────────────────────────────────────────────────────────── */
const q0 = new URLSearchParams(location.search);
const VUES = ['points', 'lecture', 'palier'];
const TITRES = { points: 'placer les points', lecture: 'lire x à une date', palier: 'le palier et l’état final' };
const TITRE_TABLEAU = { points: 'La courbe x(t) : placer les mesures', lecture: 'Lire x(t) sur la courbe', palier: 'Le palier : x_f et x_max' };
/** Le tableau des mesures (contrat, arrondi à 0,01). */
const MESURES = [[0, '0'], [2, '0,44'], [4, '0,79'], [6, '1,06'], [8, '1,26'], [10, '1,43'], [15, '1,69'], [20, '1,84'], [30, '1,95'], [40, '1,99']];
const valeur = s => +s.replace(',', '.');
/** Date de lecture (poignée), vue lecture : 0 à 40 min, pas 0,5, défaut 8. */
const tUrl = Number.isFinite(+q0.get('t')) && q0.get('t') !== null ? +q0.get('t') : 8;
const PAR = { t: clamp(Math.round(tUrl * 2) / 2, 0, 40) };
let DRAG = null;
const tVu = () => DRAG ?? PAR.t;
const lu = t => (t === 0 ? '0' : deux(xA(t)));                        // valeur lue, arrondie à 0,01

const ETAPES = {
  points: [
    { nom: 'axes', anim: .3, motif: 'les axes : x (mmol) en ordonnée, t (min) en abscisse', bulle: () => 'On place les mesures du tableau sur un graphe.' },
    { nom: 'premiers_points', anim: 5, motif: 'les premières mesures volent une à une du tableau vers leur point : de t = 0 à t = 8 min', bulle: () => 'Un point par mesure…' },
    { nom: 'tous_points', anim: 2.6, motif: 'les mesures suivantes volent plus vite : les dix points du tableau', bulle: () => 'Et les mesures suivantes.' },
    { nom: 'courbe', anim: 2.6, motif: 'la courbe lisse passe par les points', bulle: () => 'On trace une courbe lisse.' },
    { nom: 'allure', anim: .6, motif: 'l’allure : monte vite au début, puis de moins en moins', bulle: () => 'Regarde l’allure de la courbe.' },
  ],
  lecture: [
    { nom: 'axes', anim: .3, motif: 'les axes : x (mmol), t (min)', bulle: () => 'Lire une valeur sur la courbe.' },
    { nom: 'courbe', anim: 3.2, motif: 'la courbe x(t) ; le point avance, le bécher fonce avec lui', bulle: () => 'La courbe x(t) de l’exemple A.' },
    { nom: 'date', anim: 1, motif: 'la date choisie sur l’axe des temps (le point revient à cette date, le bécher reprend sa teinte)', bulle: () => `On choisit une date : t = ${dmin(PAR.t)} min.` },
    { nom: 'lecture', anim: 1.8, motif: 'les pointillés : de la date à la courbe, puis à l’axe des x', bulle: () => 'On monte jusqu’à la courbe, puis on va à l’axe des x.' },
    { nom: 'valeur', anim: .4, motif: 'la valeur lue', bulle: () => 'On lit la valeur.' },
  ],
  palier: [
    { nom: 'axes', anim: .3, motif: 'les axes : x (mmol), t (min)', bulle: () => 'Jusqu’où monte la courbe ?' },
    { nom: 'courbe', anim: 3.4, motif: 'la courbe jusqu’à 40 min ; le bécher fonce avec le point', bulle: () => 'La courbe jusqu’à 40 min.' },
    { nom: 'palier', anim: .8, motif: 'le palier horizontal : x_f = 2,0 mmol ; la teinte du bécher ne change plus', bulle: () => 'À la fin, la courbe devient horizontale : c’est le palier.' },
    { nom: 'x_max', anim: .8, motif: 'le trait x_max = 2,0 mmol, confondu avec le palier', bulle: () => 'Et x_max, calculé avec le tableau d’avancement ?' },
    { nom: 'egalite', anim: .3, motif: 'x_f = x_max : transformation totale', bulle: () => 'Les deux sont égaux.' },
    { nom: 'etat_final', anim: .8, motif: 'à partir d’environ 30 min, x ne change plus : état final', bulle: () => 'À partir de quand x ne change-t-il plus ?' },
  ],
};
const MOTIFS = new Proxy({}, { get: (_, nom) => (nom === 'fin' ? 'fin' : (ETAPES[MO ? MO.S.vue : VUES[0]].find(e => e.nom === nom) || {}).motif) });
let MO = null;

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
const TB = { x: 536, y: 44, w: 218, xs: 634, hT: 32, hL: 30 };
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

/* ── Ce que voit le tuteur ─────────────────────────────────────────────── */
function voir(M) {
  const v = M.S.vue, m = [`Vue « ${v} » (${TITRES[v]}), ${M.etat()}.`];
  m.push(`Étape en cours : ${etapeEnCours(M)}. Graphe à la craie : x (mmol) en ordonnée de 0 à 2,5, t (min) en abscisse de 0 à 40, quadrillage léger ; exemple A (H₂O₂ + 2I⁻ + 2H⁺ → I₂ + 2H₂O).`);
  if (v === 'points') {
    const n = nbPoints(M);
    m.push('Le tableau des mesures (t | x) est écrit à droite ; chaque mesure s’allume et vole vers son point (les premières lentement, les suivantes plus vite).');
    m.push(n ? `Points posés (${n} sur 10) : ${MESURES.slice(0, n).map(([t, s]) => `(${t} min ; ${s} mmol)`).join(', ')}.` : 'Aucun point encore.');
    if (M.commence('courbe')) m.push(`Courbe lisse bleue tracée jusqu’à t = ${dmin(40 * M.p('courbe'))} min, elle passe par les points.`);
    if (M.commence('allure')) m.push('Cercle jaune au début « monte vite » ; cadre jaune à la fin « de moins en moins » (la courbe s’aplatit vers 2,0 mmol).');
  } else if (v === 'lecture') {
    const t = PAR.t, tp = tPoint(M);
    m.push(`À droite : le bécher du mélange (étiqueté « mélange ») et un chronomètre ; ils suivent le point jaune de la courbe : t = ${dmin(Math.round(tp * 2) / 2)} min, teinte ${nomTeinte(fT(tp))}.`);
    if (M.commence('courbe')) m.push(`Courbe bleue x(t) tracée jusqu’à t = ${dmin(40 * M.p('courbe'))} min.`);
    if (M.commence('date')) m.push(`Poignée jaune sur l’axe des temps à t = ${dmin(t)} min (glissable de 0 à 40 min).`);
    if (M.commence('lecture')) m.push(`Pointillés jaunes : verticale de t = ${dmin(t)} min jusqu’à la courbe, puis horizontale jusqu’à l’axe des x, à x ≈ ${lu(t)} mmol.`);
    if (M.commence('valeur')) m.push(`Valeur écrite sous le bécher : « x(${dmin(t)} min) ≈ ${lu(t)} mmol ».`);
  } else {
    if (M.commence('courbe')) m.push(`Courbe bleue tracée jusqu’à t = ${dmin(40 * M.p('courbe'))} min ; à droite, le bécher du mélange et le chronomètre suivent le point jaune (teinte ${nomTeinte(fT(tPoint(M)))}).`);
    if (M.commence('palier')) m.push('Palier horizontal en jaune : « x_f = 2,0 mmol » ; sous le bécher : « teinte constante ».');
    if (M.commence('x_max')) m.push('Trait violet en pointillé « x_max = 2,0 mmol » : confondu avec le palier.');
    if (M.commence('egalite')) m.push('Cadre jaune sous le bécher : « x_f = x_max », « transformation totale ».');
    if (M.commence('etat_final')) m.push('Trait vertical en pointillé à t = 30 min, « état final ».');
  }
  if (M.vues && M.vues.length) m.push(`Lignes écrites en bas : ${M.vues.map(s => `« ${s} »`).join(' ; ')}.`);
  return m.join(' ');
}
const params = M => {
  const v = M.S.vue, p = { vue: v };
  if (v === 'lecture') Object.assign(p, { t: PAR.t, x_lu_mmol: +xA(PAR.t).toFixed(2) });
  if (v === 'palier') Object.assign(p, { x_f_mmol: 2, x_max_mmol: 2, etat_final_vers_min: 30 });
  if (v === 'points') p.mesures = MESURES.map(([t, s]) => ({ t_min: t, x_mmol: valeur(s) }));
  return p;
};
const MOT = Moteur({
  anime: (() => { let d = 0; return () => { const n = performance.now(); if (n - d < 60 || MO.S.vue === 'points') return false; d = n; return true; }; })(),
  id: 'cin_courbe', titre: 'La courbe x(t) de l’exemple A : placer les points, lire une valeur, le palier', vues: VUES, titres: TITRES,
  etapes: v => ETAPES[v], motifs: MOTIFS, dessiner, voir, params,
  depart: M => ({ points: 'Plaçons les mesures du tableau sur un graphe.', lecture: `Lisons x à la date t = ${dmin(PAR.t)} min.`, palier: 'Où s’arrête la courbe ?' })[M.S.vue],
  messageFin: M => ({ points: 'La courbe x(t) monte vite au début, puis de moins en moins.',
    lecture: `Sur la courbe : x(${dmin(PAR.t)} min) ≈ ${lu(PAR.t)} mmol. Glisse la poignée pour lire une autre date.`,
    palier: 'x_f = x_max = 2,0 mmol : transformation totale ; état final vers 30 min.' })[M.S.vue],
  appliquer: (p, M) => {
    const r = {};
    if (VUES.includes(p.vue)) r.vue = p.vue;
    if (p.t != null && p.t !== '' && Number.isFinite(+p.t)) {
      PAR.t = clamp(Math.round(+p.t * 2) / 2, 0, 40); DRAG = null; r.vue = 'lecture'; r.change = true;
      if (M.S.vue === 'lecture') { r.garder = true; r.apres = () => { if (!M.S.running) { M.S.t = M.Moments().fin; M.finir(); } else M.emettre(); }; }
    } else r.change = !!(r.vue && r.vue !== M.S.vue);
    return r;
  },
  schema: { vue: VUES.join(' | ') + ' (change la vue et relance)', t: '0..40 (min, pas 0,5 ; date lue dans la vue lecture, défaut 8 ; montre aussitôt la lecture)' },
  texte: 'La courbe x(t) de l’exemple A (H₂O₂ + 2I⁻ + 2H⁺ → I₂ + 2H₂O, V = 100 mL, n₀(H₂O₂) = 2,0 mmol limitant). Points : les dix mesures du tableau (t en min ; x en mmol) volent une à une vers leur point, 0 ; 0 · 2 ; 0,44 · 4 ; 0,79 · 6 ; 1,06 · 8 ; 1,26 · 10 ; 1,43 · 15 ; 1,69 · 20 ; 1,84 · 30 ; 1,95 · 40 ; 1,99 sont placées, puis une courbe lisse : elle monte vite au début, puis de moins en moins. Lecture : poignée sur la date t (défaut 8 min) ; pointillés de t à la courbe puis à l’axe des x : x(8 min) ≈ 1,26 mmol. Lecture et palier : à côté du graphe, le bécher du mélange et un chronomètre suivent le point qui avance sur la courbe (teinte incolore → brune ; au palier la teinte ne change plus). Palier : à la fin la courbe est horizontale, x_f = 2,0 mmol ; x_max = 2,0 mmol (tableau d’avancement) : confondus, x_f = x_max, transformation totale ; à partir d’environ 30 min x ne change plus : état final.',
  explications: {
    points: [
      { repere: 'points', texte: 'Chaque mesure du tableau donne un point.' },
      { repere: 'courbe', texte: 'On trace une courbe lisse qui passe par les points.' },
      { repere: 'debut', texte: 'Au début, elle monte vite.' },
      { repere: 'fin_courbe', texte: 'Puis de moins en moins.' },
    ],
    lecture: [
      { repere: 'poignee_t', texte: 'On part de la date sur l’axe des temps.' },
      { repere: 'pointilles', texte: 'On monte jusqu’à la courbe, puis on va à l’axe des x.' },
      { repere: 'valeur', texte: 'On lit la valeur de x.' },
    ],
    palier: [
      { repere: 'palier', texte: 'À la fin, la courbe est horizontale : x_f = 2,0 mmol.' },
      { repere: 'ligne_x_max', texte: 'x_max = 2,0 mmol : le même trait.' },
      { repere: 'phrase', texte: 'x_f = x_max : la transformation est totale.' },
    ],
  },
});
MOT.lancer();
window.Tableau.glisser(MOT.scene.craie.canvas, {
  toucher: (px, py) => {
    if (MOT.S.vue !== 'lecture' || !MOT.commence('date')) return null;
    const [x, y] = MOT.scene.local(px, py);
    return Math.abs(x - X(tVu())) < 22 && Math.abs(y - G.y0) < 22 ? 't' : null;
  },
  bouger: (id, px) => { const [x] = MOT.scene.local(px, 0); DRAG = clamp(Math.round((x - G.x0) / G.w * 40 * 2) / 2, 0, 40); MOT.scene.sale = true; },
  lacher: () => { if (DRAG != null) { const t = DRAG; MOT.setParameters({ t }); } },
});

