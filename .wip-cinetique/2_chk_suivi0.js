
/*
 * Suivi temporel d’une transformation (cours « Suivi temporel d’une transformation, vitesse de réaction », 2e Bac PC BIOF, novembre 2026).
 * Contrat : outils/cours/notes/cours/cinetique_contrat_simulations.md § 1.
 * Vues (?vue=) : methodes (défaut) | mesures | prelevement | titrage. Pas de poignée.
 * Modèle (exemple A, pour le calcul seulement, jamais écrit) : x(t) = 2,0·(1 − e^(−t/8)) mmol.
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

/* ── Moteur du déroulé (copie de physics/circuit-rlc-tableau/circuit-lc.html, + M.evs) ─────────────────────────────────── */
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
  Object.assign(M, { noter, calculer, dire, start, pause, resume, setTime, playUntil, setParameters, emettre, etiquette });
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

const rgba = ([r, g, b, a], k = 1) => `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${(a * k).toFixed(3)})`;
const melange = (c1, c2, f) => c1.map((v, i) => lerp(v, c2[i], clamp(f, 0, 1)));
const eclair = (c, k) => [lerp(c[0], 255, k), lerp(c[1], 255, k), lerp(c[2], 255, k), c[3]];
const sombre = (c, k) => [c[0] * (1 - k), c[1] * (1 - k), c[2] * (1 - k), Math.min(1, c[3] * (1 + k * .4))];
const EAU = [112, 194, 248, .34];
/** Teinte du diiode : incolore → jaune → brun (#8a4b12 au maximum), selon la part f (0 → 1) de la teinte finale. */
const TEINTE = [[0, [222, 234, 244, .12]], [.2, [246, 226, 120, .40]], [.5, [226, 160, 48, .64]], [.8, [168, 96, 26, .80]], [1, [138, 75, 18, .90]]];
function teinte(f) {
  f = clamp(f, 0, 1);
  for (let i = 1; i < TEINTE.length; i++) if (f <= TEINTE[i][0]) { const [a, ca] = TEINTE[i - 1], [b, cb] = TEINTE[i]; return melange(ca, cb, (f - a) / (b - a)); }
  return TEINTE[TEINTE.length - 1][1];
}
const nomTeinte = f => (f < .04 ? 'incolore' : f < .25 ? 'jaune pâle' : f < .55 ? 'jaune' : f < .85 ? 'orangé, qui brunit' : f < .999 ? 'brune' : 'brune (teinte finale)');
/** Part de la teinte finale à t (min) pour τ (min) : 1 − e^(−t/τ), ramenée à 1 à t = 5τ (pour l’œil). */
const avance = (t, tau) => clamp((1 - Math.exp(-t / tau)) / (1 - Math.exp(-5)), 0, 1);
const Peint = {
  sphere(...a) { return window.Lexique.chimie.sphere(...a); },
  becher(...a) { return window.Lexique.chimie.becher(...a); },
  bain(...a) { return window.Lexique.chimie.bain(...a); },
  glacon(...a) { return window.Lexique.chimie.glacon(...a); },
  pipette(...a) { return window.Lexique.chimie.pipette(...a); },
  /** Burette graduée sur son support : solution `col` jusqu’à `niveau` (0 → 1), robinet, pointe en (x, yp). */
  burette(ctx, x, yH, yp, niveau, col, a = 1, pied = 120) {
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = '#5c6670'; ctx.fillRect(x + 46, yH - 10, 5, yp + pied - yH); ctx.fillRect(x + 6, yH + 30, 44, 5);
    const yR = yp - 16;
    ctx.fillStyle = rgba(col, 1.3); const yl = lerp(yR - 4, yH + 6, niveau); ctx.fillRect(x - 4, yl, 8, yR - yl);
    ctx.strokeStyle = 'rgba(225,238,250,.85)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(x - 5.5, yH, 11, yR - yH, 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(225,238,250,.4)'; ctx.lineWidth = 1;
    for (let k = 1; k < 10; k++) { const gy = yH + k * (yR - yH) / 10; ctx.beginPath(); ctx.moveTo(x - 5, gy); ctx.lineTo(x, gy); ctx.stroke(); }
    ctx.fillStyle = '#3b4148'; ctx.fillRect(x - 3, yR, 6, 8); ctx.fillStyle = '#c7ccd2'; ctx.fillRect(x - 11, yR + 2, 22, 4);
    ctx.strokeStyle = 'rgba(225,238,250,.85)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - 1.5, yR + 8); ctx.lineTo(x - .6, yp); ctx.moveTo(x + 1.5, yR + 8); ctx.lineTo(x + .6, yp); ctx.stroke();
    ctx.restore();
  },
  compteGouttes(...a) { return window.Lexique.chimie.compteGouttes(...a); },
  goutte(...a) { return window.Lexique.chimie.goutte(...a); },
  filet(...a) { return window.Lexique.chimie.filet(...a); },
};


/* ── Pièces peintes propres au suivi : conductimètre, cellule, ballon, manomètre, ruban de magnésium ──────────────────── */
Object.assign(Peint, {
  /** Afficheur numérique (boîtier sombre, écran vert pâle) ; le texte est peint (c’est l’appareil qui l’affiche, pas la craie). */
  afficheur(ctx, x, y, w, h, txt, a = 1) {
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#3a4148'); g.addColorStop(1, '#1d2226');
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.roundRect(x + 3, y + 4, w, h, 6); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill();
    ctx.fillStyle = '#b9e4b0'; ctx.beginPath(); ctx.roundRect(x + 7, y + 7, w - 14, h * .52, 3); ctx.fill();
    ctx.fillStyle = '#17331a'; ctx.font = `600 ${Math.round(h * .3)}px monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, x + w / 2, y + 7 + h * .26 + 1);
    ctx.fillStyle = '#6b747c'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x + w * (.28 + k * .22), y + h * .8, 3.2, 0, 7); ctx.fill(); }
    ctx.restore();
  },
  /** Cellule de conductimétrie : tige sombre et deux petites plaques parallèles (en bas, dans la solution). */
  cellule(ctx, x, yH, yB, a = 1) {
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(x - 5, 0, x + 5, 0); g.addColorStop(0, '#2b2f33'); g.addColorStop(.4, '#6c757d'); g.addColorStop(1, '#202326');
    ctx.fillStyle = g; ctx.fillRect(x - 5, yH, 10, yB - yH - 22);
    ctx.strokeStyle = 'rgba(225,238,250,.7)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.roundRect(x - 13, yB - 26, 26, 26, 3); ctx.stroke();
    ctx.fillStyle = '#9aa3ab'; ctx.fillRect(x - 10, yB - 22, 3, 18); ctx.fillRect(x + 7, yB - 22, 3, 18);
    ctx.restore();
  },
  /** Fil électrique (courbe de Bézier). */
  fil(ctx, pts, col = '#1f2a33', a = 1) {
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(...pts[0]); ctx.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  },
  /** Ballon à fond rond (centre (x, y), rayon r), col, bouchon ; liquide jusqu’à la part `niv` de la panse. */
  ballon(ctx, x, y, r, niv, col, a = 1) {
    ctx.save(); ctx.globalAlpha = a;
    const col0 = 10, yCol = y - r * .92, hCol = 34;
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x + 3, y + r + 5, r * .7, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(210,230,250,.06)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - 2.5, 0, 7); ctx.clip();
    const yS = y + r - niv * 2 * r, gl = ctx.createLinearGradient(0, yS, 0, y + r); gl.addColorStop(0, rgba(eclair(col, .2))); gl.addColorStop(1, rgba(sombre(col, .25)));
    ctx.fillStyle = gl; ctx.fillRect(x - r, yS, 2 * r, y + r - yS);
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - r, yS); ctx.lineTo(x + r, yS); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(225,238,250,.78)'; ctx.lineWidth = 2.2;
    const a0 = Math.asin(col0 / r);
    ctx.beginPath(); ctx.moveTo(x - col0, yCol - hCol); ctx.lineTo(x - col0, y - r * Math.cos(a0)); ctx.arc(x, y, r, -Math.PI / 2 - a0 + Math.PI * 2, -Math.PI / 2 + a0, true);
    ctx.lineTo(x + col0, yCol - hCol); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.beginPath(); ctx.ellipse(x - r * .45, y - r * .3, r * .1, r * .35, .5, 0, 7); ctx.fill();
    const gb = ctx.createLinearGradient(x - 12, 0, x + 12, 0); gb.addColorStop(0, '#5a2e1c'); gb.addColorStop(.4, '#a2583a'); gb.addColorStop(1, '#4a2416');
    ctx.fillStyle = gb; ctx.beginPath(); ctx.moveTo(x - 13, yCol - hCol - 12); ctx.lineTo(x + 13, yCol - hCol - 12); ctx.lineTo(x + 10, yCol - hCol + 10); ctx.lineTo(x - 10, yCol - hCol + 10); ctx.closePath(); ctx.fill();
    ctx.restore();
    return { yS, yBouchon: yCol - hCol - 12 };
  },
  /** Ruban de magnésium (gris métal), un peu tordu. */
  ruban(ctx, x, y, L, a = 1) {
    if (L <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(0, y - 3, 0, y + 3); g.addColorStop(0, '#eef1f4'); g.addColorStop(.5, '#9aa2aa'); g.addColorStop(1, '#5f666d');
    ctx.strokeStyle = g; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + L * .3, y - 6, x + L * .6, y + 5, x + L, y - 2); ctx.stroke(); ctx.restore();
  },
  /** Bulles de dihydrogène qui montent depuis (x0..x1, yB) jusqu’à ySurf ; `k` : abondance 0 → 1 ; t : temps de la scène. */
  bulles(ctx, x0, x1, yB, ySurf, t, k, n = 9) {
    if (k <= 0) return;
    ctx.save();
    for (let i = 0; i < n; i++) {
      if (i / n > k) break;
      const ph = ((t * .7 + i * .379) % 1 + 1) % 1, x = x0 + ((i * .618) % 1) * (x1 - x0) + Math.sin(t * 4 + i) * 2, y = yB - ph * (yB - ySurf), r = 1.6 + (i % 3) * .7;
      ctx.strokeStyle = 'rgba(240,250,255,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(x - r * .3, y - r * .3, r * .35, 0, 7); ctx.fill();
    }
    ctx.restore();
  },
  /** Manomètre à cadran (centre (x, y), rayon r) : boîtier métal, cadran blanc, aiguille rouge (part 0 → 1). */
  manometre(ctx, x, y, r, part, a = 1) {
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(x - r * .3, y - r * .3, r * .2, x, y, r); g.addColorStop(0, '#f1f4f6'); g.addColorStop(.7, '#a7b0b8'); g.addColorStop(1, '#5d666e');
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.arc(x + 3, y + 4, r, 0, 7); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#fbfbf6'; ctx.beginPath(); ctx.arc(x, y, r * .8, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2a2f34'; ctx.lineWidth = 1.2;
    for (let k = 0; k <= 10; k++) { const an = Math.PI * (.75 + 1.5 * k / 10); ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r * .62, y + Math.sin(an) * r * .62); ctx.lineTo(x + Math.cos(an) * r * .74, y + Math.sin(an) * r * .74); ctx.stroke(); }
    const an = Math.PI * (.75 + 1.5 * clamp(part, 0, 1));
    ctx.strokeStyle = '#c62828'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(an) * r * .66, y + Math.sin(an) * r * .66); ctx.stroke();
    ctx.fillStyle = '#2a2f34'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
    ctx.restore();
  },
});

/* ── Exemple A (contrat) : x(t) = 2,0·(1 − e^(−t/8)) mmol, POUR LE CALCUL SEULEMENT (jamais écrit) ─────────────────── */
const xA = t => 2 * (1 - Math.exp(-t / 8));
const MESURES = [[0, '0'], [2, '0,44'], [4, '0,79'], [6, '1,06'], [8, '1,26'], [10, '1,43'], [15, '1,69'], [20, '1,84'], [30, '1,95'], [40, '1,99']];
const TP = 8;                     // date du prélèvement (min)
const RT = .2;                    // temps accéléré : 1 min simulée dure 0,2 s
const VE = 12.6;                  // volume équivalent (mL)
const THIO = [235, 240, 248, .14];
const min = v => `${fx(v, 1)} min`;
/** Part de la teinte brune finale : x/x_max (le brun suit la quantité de diiode formé). */
const fT = t => clamp(xA(t) / 2, 0, 1);

const VUES = ['methodes', 'mesures', 'prelevement', 'titrage'];
const TITRES = { methodes: 'trois méthodes de suivi', mesures: 'une série de mesures', prelevement: 'le prélèvement et la trempe', titrage: 'le titrage du prélèvement' };
const TITRE_TABLEAU = { methodes: 'Suivre l’avancement x au cours du temps', mesures: 'Mesurer x à des dates successives', prelevement: 'Prélever et bloquer la réaction (trempe)', titrage: 'Titrer le diiode du prélèvement' };
function ETAPES(v) {
  return ({
    methodes: [
      { nom: 'titre', anim: .3, motif: 'on veut connaître l’avancement x à chaque date t', bulle: () => 'Comment suivre une transformation lente ?' },
      { nom: 'titrage', anim: 1.6, motif: 'méthode 1 : titrage d’un prélèvement (la burette verse goutte à goutte)', bulle: () => 'Première méthode : le titrage.' },
      { nom: 'conductimetrie', anim: 1.6, motif: 'méthode 2 : conductimétrie (l’afficheur du conductimètre défile)', bulle: () => 'Deuxième méthode : la conductimétrie.' },
      { nom: 'pression', anim: 1.6, motif: 'méthode 3 : pression d’un gaz dans un ballon fermé (afficheur du manomètre)', bulle: () => 'Troisième méthode : la pression d’un gaz.' },
      { nom: 'point_commun', anim: .3, motif: 'point commun : on mesure une grandeur à des dates, on en déduit x(t)', bulle: () => 'Qu’ont-elles en commun ?' },
    ],
    mesures: [
      { nom: 'montage', anim: 4.0, ecritDes: 0, motif: 'le matériel : le bécher vide, dix tubes dans l’eau glacée, le chronomètre, le tableau t → x vide', bulle: () => 'Le bécher, les tubes dans l’eau glacée, le tableau.' },
      { nom: 'melange', anim: 1.6, motif: 'on mélange H₂O₂, I⁻ et H⁺ (100 mL) : incolore au départ', bulle: () => 'On prépare le mélange de l’exemple A.' },
      planMesure({ nom: 'premiere_mesure', sim: [0, 0], run: 0, trip: 3.4, motif: 't = 0 min : premier prélèvement, incolore, titré : x = 0 mmol ; il vole dans la première ligne du tableau', bulle: () => 'Top chrono ! Premier prélèvement.' }),
      planMesure({ nom: 'mesure_2', sim: [0, 2], run: 4.4, trip: 3.4, motif: 't = 2 min : le chronomètre s’arrête, prélèvement jaune pâle titré (V_E = 4,4 mL), x = 0,44 mmol vole dans le tableau', bulle: () => 'Le mélange jaunit… prélèvement à 2 min.' }),
      planMesure({ nom: 'mesure_4', sim: [2, 4], run: 1.4, trip: 2.6, motif: 't = 4 min : prélèvement plus jaune titré (V_E = 7,9 mL), x = 0,79 mmol', bulle: () => 'Prélèvement à 4 min.' }),
      planMesure({ nom: 'mesure_8', sim: [4, 8], run: 1.2, trip: 2.0, motif: 't = 6 et 8 min : prélèvements orangés titrés, x = 1,06 puis 1,26 mmol', bulle: () => 'À 6 min, puis à 8 min.' }),
      planMesure({ nom: 'mesures', sim: [8, 40], run: 1.5, trip: 1.1, motif: 't = 10 à 40 min : cinq prélèvements de plus en plus bruns, titrés plus vite, x = 1,43 … 1,99 mmol ; le tableau est rempli', bulle: () => 'Et ainsi de suite jusqu’à 40 min…' }),
      { nom: 'tableau_fini', anim: .3, motif: 'le tableau des mesures est complet : x(t) de 0 à 40 min ; les tubes du plus clair au plus brun', bulle: () => 'Le tableau est complet.' },
    ],
    prelevement: [
      { nom: 'reaction', anim: RT * TP * 1.25, sim: [0, TP], motif: `t = ${TP} min : le grand bécher brunit`, bulle: () => 'Le mélange réagit dans le grand bécher (temps accéléré)…' },
      { nom: 'prelevement', anim: 3.0, sim: [TP, TP + .5], motif: 'la pipette plonge dans le grand bécher : le liquide brun monte jusqu’au trait de jauge, 10 mL', bulle: () => 'On prélève 10 mL à la pipette.' },
      { nom: 'eau_glacee', anim: 2.6, sim: [TP + .5, TP + 1], motif: 'le prélèvement est versé dans l’eau glacée (glaçons)', bulle: () => 'On le verse dans de l’eau glacée.' },
      { nom: 'fige', anim: .5, motif: 'la teinte du prélèvement ne bouge plus', bulle: () => 'Regarde la teinte du prélèvement…' },
      { nom: 'continue', anim: RT * (30 - TP - 1), sim: [TP + 1, 30], motif: 't = 30 min : le grand bécher a continué de foncer, le prélèvement non', bulle: () => 'Pendant ce temps, le grand bécher…' },
      { nom: 'phrase', anim: .3, motif: '« trempe : on bloque la réaction pour mesurer x à cette date »', bulle: () => 'Pourquoi l’eau glacée ?' },
    ],
    titrage: [
      { nom: 'burette', anim: 1.2, motif: 'le montage : potence, burette de thiosulfate (C = 0,020 mol/L), prélèvement brun sur l’agitateur magnétique', bulle: () => 'Le prélèvement de t = 8 min, sous la burette de thiosulfate.' },
      { nom: 'verser', anim: 5.2, motif: 'on verse goutte à goutte : le niveau de la burette descend, le brun pâlit, jaune pâle', bulle: () => 'On verse le thiosulfate goutte à goutte…' },
      { nom: 'equivalence', anim: 1.6, motif: 'équivalence : la solution devient incolore ; la loupe sur la burette : V_E = 12,6 mL', bulle: () => 'La dernière goutte…' },
      { nom: 'equation', anim: 1.2, motif: 'le montage se range à gauche ; l’équation du titrage : I₂ + 2S₂O₃²⁻ → 2I⁻ + S₄O₆²⁻', bulle: () => 'L’équation du titrage.' },
      { nom: 'relation', anim: 1.6, motif: 'V_E vole de la burette vers la relation : n(I₂) = C·V_E/2', bulle: () => 'La relation à l’équivalence.' },
      { nom: 'conversion', anim: .3, motif: 'la conversion : V_E = 12,6 mL = 12,6·10⁻³ L', bulle: () => 'V_E en litres.' },
      { nom: 'application', anim: .3, motif: 'l’application numérique : n(I₂) = 1,26·10⁻⁴ mol dans le prélèvement', bulle: () => 'L’application numérique.' },
      { nom: 'dilution', anim: .3, motif: 'dans le mélange (100 mL = 10 prélèvements) : × 10 → 1,26·10⁻³ mol', bulle: () => 'Dans tout le mélange…' },
      { nom: 'resultat', anim: .3, motif: 'x = n(I₂) = 1,26 mmol à t = 8 min', bulle: () => 'Le résultat.' },
    ],
  })[v];
}
const MOTIFS = new Proxy({}, { get: (_, nom) => (nom === 'fin' ? 'fin' : (ETAPES(MO ? MO.S.vue : VUES[0]).find(e => e.nom === nom) || {}).motif) });
let MO = null;
/** Temps simulé (min) : il avance pendant l’animation des étapes qui ont `sim: [début, fin]`. */
function tSim(M = MO) {
  let t = 0;
  for (const e of M.evs()) {
    if (!e.sim) continue; if (!M.commence(e.nom)) break;
    t = e.mes ? phaseMesure(e, M.S.t - e.debut).t : e.sim[0] + (e.sim[1] - e.sim[0]) * (e.anim > 0 ? clamp((M.S.t - e.debut) / e.anim, 0, 1) : 1);
  }
  return t;
}
/* Vue mesures : une étape = le chronomètre avance (run, en s) jusqu’à chaque date de mesure, puis un prélèvement (trip, en s par mesure) :
 * la pipette prend un peu du mélange, le verse dans un tube de l’eau glacée (trempe), x s’écrit sur le tube et vole dans le tableau.
 * Pendant le prélèvement, le chronomètre est arrêté sur la date de la mesure. */
function planMesure(e) {
  const mes = MESURES.map((m, k) => k).filter(k => (e.sim[0] === e.sim[1] ? MESURES[k][0] === e.sim[0] : MESURES[k][0] > e.sim[0] && MESURES[k][0] <= e.sim[1]));
  return { ...e, mes, anim: e.run + mes.length * e.trip, ecritDes: 0 };
}
/** Les prélèvements d’une étape : { k, d } (d = début du prélèvement, en s depuis le début de l’étape). */
function tripsDe(e) {
  const span = (e.sim[1] - e.sim[0]) || 1, out = []; let prev = e.sim[0], tau = 0;
  for (const k of e.mes) { tau += (MESURES[k][0] - prev) / span * e.run; prev = MESURES[k][0]; out.push({ k, d: tau }); tau += e.trip; }
  return out;
}
/** À u secondes du début de l’étape : la date simulée t, et le prélèvement en cours (k, p de 0 à 1) ou k = −1. */
function phaseMesure(e, u) {
  const span = (e.sim[1] - e.sim[0]) || 1; let prev = e.sim[0], tau = 0;
  for (const k of e.mes) {
    const dt = (MESURES[k][0] - prev) / span * e.run;
    if (u < tau + dt) return { t: prev + (MESURES[k][0] - prev) * clamp((u - tau) / dt, 0, 1), k: -1 };
    tau += dt; prev = MESURES[k][0];
    if (u < tau + e.trip) return { t: prev, k, p: clamp((u - tau) / e.trip, 0, 1) };
    tau += e.trip;
  }
  const dt = (e.sim[1] - prev) / span * e.run;
  return { t: dt > 0 ? prev + (e.sim[1] - prev) * clamp((u - tau) / dt, 0, 1) : e.sim[1], k: -1 };
}
const ZY = [352, 376, 400];

/* ── Le labo réel (11 décembre 2026, « plus de réalisme : la manipulation se déroule sous les yeux ») ─────────────────
 * Verrerie et appareils PEINTS (lexique-chimie.js, lexique-labo-reel.js) dans c.direct, AVANT la craie qui les légende.
 * Les phrases écrites sous le dessin sont supprimées (la voix les dit) : seuls les noms, les valeurs et les relations
 * restent, écrits au moment où la voix les dit. Ce qui bouge même figé (barreau, bulles) suit l’horloge réelle. */
const LR = window.LaboReel, LC = window.Lexique.chimie;
const horloge = () => performance.now() / 1000;
let ECH = 1;   // échelle du cadre (px écran par unité du cadre), relevée à chaque image
/** Taille d’un texte PEINT : jamais sous 15 px à l’écran tant que le cadre le permet (plafond `max`). */
const pt = (t, max = t * 1.45) => Math.min(max, Math.max(t, 15.5 / (ECH || 1)));
const THIO_B = LC.SOLUTIONS.incolore;   // le thiosulfate : incolore (bleuté), la teinte du lexique
/** Texte peint (appareils, étiquettes, graduations). */
function peint(ctx, s, x, y, o = {}) {
  ctx.save(); ctx.font = `${o.poids ?? 700} ${pt(o.taille ?? 15, o.max)}px "Trebuchet MS", Arial, sans-serif`;
  ctx.fillStyle = o.col || '#e2e8f0'; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  if (o.fond) { const w = ctx.measureText(s).width + 12, h = pt(o.taille ?? 15, o.max) + 8, x0 = o.align === 'left' ? x - 6 : o.align === 'right' ? x - w + 6 : x - w / 2;
    ctx.fillStyle = o.fond; ctx.beginPath(); ctx.roundRect(x0, y - h / 2, w, h, 5); ctx.fill(); ctx.fillStyle = o.col || '#e2e8f0'; }
  ctx.fillText(s, x, y + 1); ctx.restore();
}
/** Étiquette de papier collée sur le verre : une ou deux lignes à la même taille (lisibles). */
function etiq(ctx, x, y, l1, l2, t = 15) {
  const tt = pt(t, t * 1.4), n = Math.max(l1.replace(/[₀-₉⁰-⁹⁺⁻]/g, '').length + .6 * (l1.match(/[₀-₉⁰-⁹⁺⁻]/g) || []).length, l2 ? l2.length : 0);
  const w = n * tt * .56 + 18, h = l2 ? tt * 2.45 : tt + 12;
  LR.etiquette(ctx, x, y, '', { w, h, taille: tt });
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.03); ctx.fillStyle = '#0b1f2a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${tt}px "Trebuchet MS", Arial, sans-serif`; LR._chim(ctx, l1, 0, l2 ? -h * .2 : 1, tt);
  if (l2) { ctx.font = `600 ${tt}px "Trebuchet MS", Arial, sans-serif`; ctx.fillStyle = '#334155'; ctx.fillText(l2, 0, h * .24); }
  ctx.restore(); return { w, h };
}
/** Le chronomètre réaliste du labo (remplace les cercles à la craie) : l’aiguille tourne, la date s’affiche dessous. */
function chronoReel(c, CH, t) {
  c.direct(() => LR.chronometre(c.ctx, CH.x, CH.y, CH.r, t, { tour: 60, texte: `t = ${min(t)}`, taille: pt(CH.taille ?? 18, 24) }));
}
/** La burette graduée du lexique, élargie de sx (plus lisible) : axe x, 0 mL en yH, 50 mL en yR, pointe en yp. */
function buretteG(ctx, x, yH, yR, yp, V, sx = 1.6, a = 1) {
  ctx.save(); ctx.translate(x, 0); ctx.scale(sx, 1);
  const y = LC.burette(ctx, { x: 0, yH, yR, yp }, V, a, THIO_B);
  ctx.restore(); return y;
}
/** Les nombres de la graduation de la burette (0, 10 … 50 mL), à gauche (cote −1) ou à droite (+1) du tube. */
function nombresBurette(ctx, x, yH, yR, cote = -1, ecart = 17) {
  for (let v = 0; v <= 50; v += 10) peint(ctx, String(v), x + cote * ecart, yH + v * (yR - yH) / 50, { taille: 13, max: 17, align: cote < 0 ? 'right' : 'left', col: '#cbd5e1', poids: 600 });
}
/** Gouttes qui tombent de la pointe (yp) jusqu’à la surface (yS) ; ph : phase (s). */
function gouttes(ctx, x, yp, yS, ph, col = THIO_B, n = 2) {
  for (let k = 0; k < n; k++) { const p = ((ph * 1.9 + k / n) % 1 + 1) % 1; LC.goutte(ctx, x, yp + 6 + p * Math.max(0, yS - yp - 8), col); }
}
/** Le verre d’une loupe (cercle cerclé de noir, manche) ; fn peint le contenu grossi, découpé dans le cercle. */
function loupe(ctx, L, fn, a = 1) {
  ctx.save(); ctx.globalAlpha *= a;
  ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(L.x + L.r * .72, L.y + L.r * .72); ctx.lineTo(L.x + L.r * 1.22, L.y + L.r * 1.22); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(L.x, L.y, L.r, 0, 7); ctx.clip();
  ctx.fillStyle = 'rgba(16,30,40,.92)'; ctx.fillRect(L.x - L.r, L.y - L.r, 2 * L.r, 2 * L.r);
  fn(); ctx.restore();
  ctx.strokeStyle = '#111827'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(L.x, L.y, L.r, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(L.x, L.y, L.r - 5, -2.6, -1.7); ctx.stroke();
  ctx.restore();
}

/** « mesure → x », la flèche dessinée. */
function versX(c, cx, y, gauche = 'mesure', droite = 'avancement x', col = 'jaune') { eqn(c, cx, y, gauche, droite, { align: 'center', taille: 18, couleur: col }); }

/* ── Dessin ──────────────────────────────────────────────────────────── */
function dessiner(c, M) {
  MO = M; M.scene.cadre(61); agrandir(c, M.scene, M); ECH = c.echelle || 1;
  const v = M.S.vue;
  titreFigure(c, TITRE_TABLEAU[v], { couleur: 'cyan', taille: 20 });
  M.vues = ({ methodes: vueMethodes, mesures: vueMesures, prelevement: vuePrelevement, titrage: vueTitrage })[v](c, M) || [];
  reperes(c, M);
  return c.fin();
}

/* Vue methodes : les trois montages, chacun animé, avec les MÊMES instruments que le reste du cours. */
const VG = [0, 1, 2].map(i => ({ x: 8 + i * 250, y: 6, w: 244, h: 372, cx: 8 + i * 250 + 122 }));
const TABLE_V = 314;
const A1 = { x: 64, y: 278, w: 130, h: 24 }, MB1 = { x: 81, y: 198, w: 96, h: 78 }, BU1 = { x: 129, yH: 46, yR: 166, yp: 194 };
const A2 = { x: 290, y: 290, w: 136, h: 24 }, MB2 = { x: 300, y: 196, w: 116, h: 92 }, AFF = { x: 362, y: 30, w: 132, h: 72 }, CEL = { x: 338, yH: 122 };
const BAL = { x: 600, y: 248, r: 54 }, MAN = { x: 628, y: 30, w: 118, h: 72 };
/** Temps (min, accéléré) depuis l’apparition d’un montage. */
const depuis = (M, nom, k = 6) => (M.commence(nom) ? Math.max(0, M.S.t - M.ev(nom).debut) * k : 0);
const vMethode = M => clamp(1.2 + depuis(M, 'titrage', 1) * 2.4, 0, VE);                 // mL versés (vignette 1)
const sigma = M => { const t = depuis(M, 'conductimetrie'); return .249 - (.249 - .091) * t / (t + 10); };   // S/m (exemple B)
const pression = M => 101.3 + 2.49 * (1 - Math.exp(-depuis(M, 'pression') / 8));              // kPa (exemple C)
function vueMethodes(c, M) {
  const H = horloge();
  const vign = (i, nom, titre, g, d) => {
    const V = VG[i];
    M.etape(c, nom, () => {
      c.rect(V.x, V.y, V.w, V.h, { couleur: 'faible', largeur: 1.6, arrondi: 10 });
      c.texte(titre, V.cx, V.y + V.h - 34, { couleur: 'blanc', taille: 19, align: 'center' });
      versX(c, V.cx, V.y + V.h - 9, g, d);
    });
  };
  c.direct(() => { if (M.commence('titre')) LR.table(c.ctx, 14, 746, TABLE_V, 10); });
  if (M.commence('titrage')) c.direct(() => {
    const ctx = c.ctx, a = lisse(clamp(M.p('titrage') * 2, 0, 1)), V = vMethode(M), f = .62 * Math.sqrt(clamp(1 - V / VE, 0, 1));
    ctx.save(); ctx.globalAlpha = a;
    LC.potence(ctx, 38, TABLE_V, 290, { socle: 172, pinces: [{ y: 120, x2: BU1.x, ouverture: 10 }] });
    LC.agitateur(ctx, A1, 1, { voyant: .6 + .4 * Math.sin(H * 3) });
    const yS = LC.becher(ctx, MB1, .5, teinte(f));
    LC.barreau(ctx, MB1.x + MB1.w / 2, MB1.y + MB1.h - 8, H * 9);
    buretteG(ctx, BU1.x, BU1.yH, BU1.yR, BU1.yp, V, 1.4);
    if (V < VE - .01) gouttes(ctx, BU1.x, BU1.yp, yS, M.S.t);
    etiq(ctx, 196, 78, 'S₂O₃²⁻');
    ctx.restore();
  });
  if (M.commence('conductimetrie')) c.direct(() => {
    const ctx = c.ctx, a = lisse(clamp(M.p('conductimetrie') * 2, 0, 1));
    ctx.save(); ctx.globalAlpha = a;
    LC.agitateur(ctx, A2, 1, { voyant: .6 + .4 * Math.sin(H * 3 + 1) });
    LC.becher(ctx, MB2, .62, [200, 225, 240, .2]);
    LC.cellule(ctx, CEL.x, CEL.yH, 238, 22, 38);
    LC.barreau(ctx, MB2.x + MB2.w * .62, MB2.y + MB2.h - 8, H * 9 + 1);
    Peint.fil(ctx, [[CEL.x, CEL.yH], [CEL.x, 86], [AFF.x - 30, 116], [AFF.x + 6, AFF.y + AFF.h - 14]]);
    LR.afficheur(ctx, AFF, fr(sigma(M), 3), { taille: pt(22, 28) });
    ctx.restore();
  });
  if (M.commence('pression')) c.direct(() => {
    const ctx = c.ctx, a = lisse(clamp(M.p('pression') * 2, 0, 1)), k = clamp(1 - Math.exp(-depuis(M, 'pression') / 8), 0, 1);
    ctx.save(); ctx.globalAlpha = a;
    // anneau de liège sous le ballon
    ctx.fillStyle = '#a16207'; ctx.beginPath(); ctx.ellipse(BAL.x, TABLE_V - 4, 30, 6, 0, 0, 7); ctx.fill();
    const b = Peint.ballon(ctx, BAL.x, BAL.y, BAL.r, .42, [205, 225, 240, .2]);
    Peint.ruban(ctx, BAL.x - 20, BAL.y + BAL.r - 12, 34 * (1 - .7 * k));
    if (k < .995) LC.bulles(ctx, BAL.x - 22, BAL.x + 18, BAL.y + BAL.r - 14, b.yS + 3, H, .5 + .5 * (1 - k), 12);
    ctx.strokeStyle = 'rgba(225,238,250,.85)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(BAL.x, b.yBouchon); ctx.lineTo(BAL.x, MAN.y + 50); ctx.quadraticCurveTo(BAL.x, MAN.y + 40, MAN.x + 2, MAN.y + 40); ctx.stroke();
    LR.afficheur(ctx, MAN, fr(pression(M), 1), { taille: pt(22, 28) });
    ctx.restore();
  });
  vign(0, 'titrage', 'titrage d’un prélèvement', 'V_E', 'x');
  vign(1, 'conductimetrie', 'conductimétrie', 'σ', 'x');
  M.etape(c, 'conductimetrie', () => { c.texte('σ (S/m)', AFF.x + AFF.w / 2, AFF.y + AFF.h + 26, { couleur: 'blanc', taille: 17, align: 'center' }); });
  vign(2, 'pression', 'pression d’un gaz', 'P', 'x');
  M.etape(c, 'pression', () => {
    c.texte('P (kPa)', MAN.x + MAN.w / 2, MAN.y + MAN.h + 26, { couleur: 'blanc', taille: 17, align: 'center' });
    c.texte('Mg', BAL.x - 74, BAL.y + BAL.r - 6, { couleur: 'faible', taille: 17 }); c.texte('H₂', BAL.x + 62, BAL.y - 8, { couleur: 'faible', taille: 17 });
  });
  M.etape(c, 'point_commun', () => {
    c.rect(30, 384, 700, 34, { couleur: 'jaune', largeur: 1.8, arrondi: 8 });
    c.texte('on mesure une grandeur à des dates, on en déduit x(t)', 380, 408, { couleur: 'jaune', taille: 19, align: 'center' });
  });
  return zoneEcriture(c, M, [
    { nom: 'titre', lignes: [] }, { nom: 'titrage', lignes: [] }, { nom: 'conductimetrie', lignes: [] },
    { nom: 'pression', lignes: [] }, { nom: 'point_commun', lignes: [] },
  ], ZY);
}

/* Vue mesures (règle 28 : la donnée tabulée est d’abord PRODUITE par la manip) : le bécher qui brunit, le chronomètre qui
 * s’arrête à chaque date ; la pipette prélève, verse dans un tube de l’eau glacée (trempe) ; le prélèvement est titré
 * (version courte, à la station de titrage) ; puis t (du chronomètre) et x (du titrage) VOLENT dans leurs cases. */
const BM = { x: 16, y: 160, w: 134, h: 190 }, CHM = { x: 74, y: 58, r: 38, taille: 17 };
const TABLE_M = 350;
const TBM = { x: 590, y: 24, w: 164, h: 328, xs: 652, hT: 28, hL: 30 };          // tableau : colonne t | colonne x
const BAIN = { x: 164, y: 262, w: 296, h: 88 }, Y_BAIN = 280;                      // cristallisoir d’eau glacée
const TUBE = { w: 16, haut: 196, bas: 338, niv: .42 };                            // tubes à essais (prélèvements)
const xTube = k => 181 + k * 29.2;
const yLigne = k => TBM.y + TBM.hT + TBM.hL * k + 21;                            // ligne de base du texte de la ligne k
const xColT = TBM.x + (TBM.xs - TBM.x) / 2 + 6, xColX = TBM.xs + (TBM.x + TBM.w - TBM.xs) / 2;
const REPOS = [143, 150];                                                         // pointe de la pipette au repos, au-dessus du bécher
const EAU_GLACE = [190, 225, 245, .2];
const ST = { x: 524, yH: 52, yR: 222, yp: 258, A: { x: 478, y: 328, w: 92, h: 22 }, B: { x: 490, y: 262, w: 68, h: 64 } };   // station de titrage
const veDe = k => 10 * +MESURES[k][1].replace(',', '.');                          // V_E (mL) = 10·x (mmol) : 0,020 mol/L, prélèvement 1/10
/** Pipette jaugée peinte (plus courte que Peint.pipette) : pointe en (x, yp). */
function pipetteCourte(ctx, x, yp, rempli, col, a = 1) {
  const L = 66, yH = yp - L;
  ctx.save(); ctx.globalAlpha = a;
  if (rempli > 0) { ctx.fillStyle = rgba(col, 1.6); ctx.fillRect(x - 2.4, yp - 4 - rempli * (L - 24), 4.8, rempli * (L - 24)); }
  ctx.strokeStyle = 'rgba(225,238,250,.85)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x - 1.2, yp); ctx.lineTo(x - 3.5, yp - 9); ctx.lineTo(x - 3.5, yH + 16); ctx.moveTo(x + 1.2, yp); ctx.lineTo(x + 3.5, yp - 9); ctx.lineTo(x + 3.5, yH + 16); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(x - 5, yp - 40); ctx.lineTo(x + 5, yp - 40); ctx.stroke();
  const g = ctx.createRadialGradient(x - 3, yH + 4, 1, x, yH + 8, 10); g.addColorStop(0, '#ff9a8a'); g.addColorStop(.5, '#d33a2c'); g.addColorStop(1, '#6e1209');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, yH + 7, 7, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8e1d12'; ctx.fillRect(x - 4, yH + 15, 8, 4);
  ctx.restore();
}
/** Tube à essais en verre : niveau 0 → 1 (part de TUBE.niv), solution `col`. */
function tubeEssai(ctx, cx, niveau, col) {
  const x = cx - TUBE.w / 2, w = TUBE.w, y = TUBE.haut, b = TUBE.bas, r = w / 2, yS = b - niveau * TUBE.niv * (b - y);
  ctx.save();
  ctx.fillStyle = 'rgba(210,230,250,.07)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, b - r); ctx.arc(cx, b - r, r, Math.PI, 0, true); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill();
  if (niveau > .01) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(x + 2, yS); ctx.lineTo(x + 2, b - r); ctx.arc(cx, b - r, r - 2, Math.PI, 0, true); ctx.lineTo(x + w - 2, yS); ctx.closePath(); ctx.clip();
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, rgba(sombre(col, .2), 1.6)); g.addColorStop(.45, rgba(eclair(col, .12), 1.6)); g.addColorStop(1, rgba(sombre(col, .3), 1.6));
    ctx.fillStyle = g; ctx.fillRect(x, yS, w, b - yS + 2); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 2, yS); ctx.lineTo(x + w - 2, yS); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(225,238,250,.75)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x - 2, y - 2); ctx.lineTo(x, y + 2); ctx.lineTo(x, b - r); ctx.arc(cx, b - r, r, Math.PI, 0, true); ctx.lineTo(x + w, y + 2); ctx.lineTo(x + w + 2, y - 2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(x + 3, y + 8, 2, b - y - 20);
  ctx.restore();
}
/** L’état de la manip à l’instant : prélèvement en cours (k, p) et prélèvements déjà finis. */
function etatMesures(M) {
  let cours = { k: -1 }; const finis = new Set();
  for (const e of M.evs()) {
    if (!e.mes || !M.commence(e.nom)) continue;
    const u = M.S.t - e.debut;
    for (const { k, d } of tripsDe(e)) { if (u >= d + e.trip) finis.add(k); else if (u >= d) cours = { k, p: (u - d) / e.trip }; }
  }
  return { cours, finis };
}
/* Un prélèvement (p de 0 à 1) : pipette 0 → .36 (elle verse dans le tube .28 → .34), station de titrage .36 → .80
 * (remplie .36 → .42, gouttes .42 → .72, équivalence .72 → .80), envol de t et de x .80 → .98. */
const PH = { verse: [.28, .34], station: [.36, .42], titre: [.42, .72], equiv: .72, envol: [.8, .98] };
/** Position de la pipette pendant un prélèvement (p de 0 à 1) vers le tube k. */
function pipetteMesure(p, k, ySol) {
  const P = (f, a, b) => [lerp(a[0], b[0], lisse(f)), lerp(a[1], b[1], lisse(f))];
  const dans = [REPOS[0] - 2, ySol + 40], haut = [xTube(k), TUBE.haut - 22], tube = [xTube(k), TUBE.haut + 24];
  if (p < .06) return { pos: P(p / .06, REPOS, dans), r: 0 };
  if (p < .12) return { pos: dans, r: (p - .06) / .06 };
  if (p < .17) return { pos: P((p - .12) / .05, dans, REPOS), r: 1 };
  if (p < .24) return { pos: P((p - .17) / .07, REPOS, haut), r: 1 };
  if (p < .28) return { pos: P((p - .24) / .04, haut, tube), r: 1 };
  if (p < .34) return { pos: tube, r: 1 - (p - .28) / .06 };
  if (p < .42) return { pos: P((p - .34) / .08, tube, REPOS), r: 0 };
  return { pos: REPOS, r: 0 };
}
function vueMesures(c, M) {
  const t = tSim(), niv = .62 * lisse(M.p('melange')), { cours, finis } = etatMesures(M), H = horloge();
  const yLiq = BM.y + BM.h - 3 - .62 * (BM.h - 16);
  const pc = cours.k >= 0 ? cours.p : -1, kc = cours.k;
  c.direct(() => {
    const ctx = c.ctx;
    LR.table(ctx, 8, 584, TABLE_M, 12);
    LC.becher(ctx, BM, niv, teinte(fT(t)));
    if (M.commence('melange') && M.p('melange') < 1) Peint.filet(ctx, BM.x + BM.w * .4, 100, BM.y + BM.h - 3 - niv * (BM.h - 16), EAU);
    if (M.commence('melange')) etiq(ctx, BM.x + 46, BM.y + 124, 'mélange', '100 mL', 14);
    for (let k = 0; k < MESURES.length; k++) {
      const n = finis.has(k) ? 1 : kc === k ? clamp((pc - PH.verse[0]) / (PH.verse[1] - PH.verse[0]), 0, 1) : 0;
      tubeEssai(ctx, xTube(k), n, teinte(fT(MESURES[k][0])));
    }
    Peint.bain(ctx, BAIN, Y_BAIN, EAU_GLACE);
    LR.glacons(ctx, { x: BAIN.x + 6, y: Y_BAIN + 2, w: BAIN.w - 12 }, 6, H);
    // la station de titrage (version courte) : potence, burette, petit bécher sur l’agitateur
    LC.potence(ctx, 578, TABLE_M, 326, { socle: 40, pinces: [{ y: 150, x2: ST.x, ouverture: 9 }] });
    LC.agitateur(ctx, ST.A, 1, { voyant: .6 + .4 * Math.sin(H * 3) });
    let V = 0, nivS = 0, colS = teinte(0);
    if (kc >= 0 && pc >= PH.station[0]) {
      const f0 = fT(MESURES[kc][0]), ve = veDe(kc), q = clamp((pc - PH.titre[0]) / (PH.titre[1] - PH.titre[0]), 0, 1);
      nivS = .5 * lisse(clamp((pc - PH.station[0]) / (PH.station[1] - PH.station[0]), 0, 1));
      V = ve * q; colS = teinte(f0 * Math.sqrt(clamp(1 - q, 0, 1)));
    }
    const yS = LC.becher(ctx, ST.B, nivS, colS);
    if (nivS > 0) LC.barreau(ctx, ST.B.x + ST.B.w / 2, ST.B.y + ST.B.h - 7, H * 9);
    buretteG(ctx, ST.x, ST.yH, ST.yR, ST.yp, V, 1.3);
    if (kc >= 0 && pc > PH.titre[0] && pc < PH.titre[1] && veDe(kc) > 0) gouttes(ctx, ST.x, ST.yp, yS, M.S.t * 1.6);
    if (kc >= 0 && pc >= PH.equiv && pc < 1) {
      LR.halo(ctx, ST.B.x + ST.B.w / 2, yS + 18, 46, [250, 204, 21], .5);
      c.texte(`V_E = ${fx(veDe(kc), 1)} mL`, ST.x, 36, { couleur: 'jaune', taille: 16, align: 'center' });
    }
    // la pipette
    if (M.vu('melange') || M.commence('premiere_mesure')) {
      const pip = kc >= 0 ? pipetteMesure(pc, kc, yLiq) : { pos: REPOS, r: 0 };
      pipetteCourte(ctx, pip.pos[0], pip.pos[1], pip.r, teinte(fT(kc >= 0 ? MESURES[kc][0] : t)));
    }
  });
  chronoReel(c, CHM, t);
  c.texte('eau glacée', BAIN.x + BAIN.w / 2, TUBE.haut - 14, { couleur: 'bleu', taille: 17, align: 'center' });
  // le tableau vide (craie), écrit pendant le montage
  M.etape(c, 'montage', () => {
    c.rect(TBM.x, TBM.y, TBM.w, TBM.h, { couleur: 'blanc', largeur: 1.6, arrondi: 4, duree: .25 });
    c.ligne(TBM.x, TBM.y + TBM.hT, TBM.x + TBM.w, TBM.y + TBM.hT, { largeur: 1.4, duree: .1 });
    c.ligne(TBM.xs, TBM.y, TBM.xs, TBM.y + TBM.h, { largeur: 1.4, duree: .1 });
    c.texte('t (min)', TBM.x + (TBM.xs - TBM.x) / 2, TBM.y + 20, { couleur: 'cyan', taille: 15, align: 'center' });
    c.texte('x (mmol)', xColX, TBM.y + 20, { couleur: 'cyan', taille: 15, align: 'center' });
    for (let k = 0; k < MESURES.length; k++) c.texte(String(MESURES[k][0]), xTube(k), TABLE_M + 32, { couleur: 'faible', taille: 15, align: 'center', duree: .05 });
  });
  // pendant chaque prélèvement : t (du chronomètre) et x (de la station de titrage) VOLENT dans leurs cases
  c.direct(() => {
    if (kc < 0) return;
    const q = (pc - PH.envol[0]) / (PH.envol[1] - PH.envol[0]);
    if (q > 0 && q < 1) {
      LR.envol(c.ctx, [CHM.x, CHM.y + CHM.r + 20], [xColT, yLigne(kc) - 6], q, { col: [226, 232, 240], texte: String(MESURES[kc][0]), taille: pt(15, 20) });
      LR.envol(c.ctx, [ST.x, ST.B.y + 30], [xColX, yLigne(kc) - 6], q, { col: [250, 204, 21], texte: MESURES[kc][1], taille: pt(15, 20) });
    }
  });
  const vues = zoneEcriture(c, M, [
    { nom: 'montage', lignes: [] }, { nom: 'melange', lignes: [] }, { nom: 'premiere_mesure', lignes: [] }, { nom: 'mesure_2', lignes: [] },
    { nom: 'mesure_4', lignes: [] }, { nom: 'mesure_8', lignes: [] }, { nom: 'mesures', lignes: [] },
    { nom: 'tableau_fini', lignes: [],
      plus: () => { c.texte('10 mesures', TBM.x + TBM.w / 2, TBM.y + TBM.h + 26, { couleur: 'jaune', taille: 18, align: 'center' }); c.rect(TBM.xs + 4, TBM.y + TBM.hT + 3, TBM.x + TBM.w - TBM.xs - 8, TBM.h - TBM.hT - 6, { couleur: 'jaune', largeur: 2, arrondi: 6 }); } },
  ], ZY);
  /* Compter en allumant (19 novembre 2026, règle 16) : chaque mesure écrite s’allume à son tour, son numéro « 1, 2, 3… »
   * écrit au début de sa ligne, elle reste allumée (plus doucement) ; le total « 10 mesures » s’écrit une fois à la fin. */
  const derniere = finis.size ? Math.max(...finis) : -1, fini = M.commence('tableau_fini') || M.S.fait;
  c.direct(() => {
    const ctx = c.ctx; ctx.save();
    for (const k of finis) {
      const fort = k === derniere && !fini;
      ctx.fillStyle = fort ? 'rgba(250,204,21,.22)' : 'rgba(250,204,21,.07)'; ctx.strokeStyle = fort ? 'rgba(250,204,21,.95)' : 'rgba(250,204,21,.3)';
      ctx.lineWidth = fort ? 2 : 1; ctx.beginPath(); ctx.roundRect(TBM.x + 3, yLigne(k) - 21, TBM.w - 6, TBM.hL - 1, 4); ctx.fill(); ctx.stroke();
      if (fort) LR.halo(ctx, xColX, yLigne(k) - 6, 26, [250, 204, 21], .6);
    }
    ctx.restore();
  });
  // la ligne k s’écrit à la craie quand les nombres se posent dans les cases
  for (const e of M.evs()) {
    if (!e.mes) continue;
    M.etape(c, e.nom, () => {
      const w0 = c.cur, V = 1.7;
      for (const { k, d } of tripsDe(e)) {
        c.depuis(w0 + (d + e.trip) * V);
        c.texte(String(MESURES[k][0]), xColT, yLigne(k), { couleur: 'blanc', taille: 16, align: 'center', duree: .05 });
        c.texte(MESURES[k][1], xColX, yLigne(k), { couleur: k === 9 ? 'jaune' : 'blanc', taille: 16, align: 'center', duree: .08 });
        c.texte(String(k + 1), TBM.x + 5, yLigne(k), { couleur: 'jaune', taille: 14, duree: .05 });
      }
    });
  }
  return vues;
}

/* Vue prelevement : la trempe. Le grand bécher étiqueté brunit pendant que le chronomètre tourne ; la pipette prélève
 * réellement 10 mL (le liquide monte jusqu’au trait de jauge), les verse dans le bécher d’eau glacée (glaçons) ; la
 * teinte du prélèvement ne bouge plus, le grand bécher continue de foncer. */
const GB = { x: 30, y: 168, w: 186, h: 200 }, BG = { x: 292, y: 250, w: 150, h: 118 }, CHP = { x: 612, y: 78, r: 46, taille: 19 }, TABLE_P = 368;
const PIP = 1.55;                                     // la pipette du lexique, agrandie (92 → 143)
function pipetteEtat(M) {
  const R = [258, 206], A = [150, 150], dansGB = [150, 330], B = [367, 172], dansBG = [367, 300];
  const P = (p, a, b) => [lerp(a[0], b[0], lisse(p)), lerp(a[1], b[1], lisse(p))];
  if (!M.commence('prelevement')) return { pos: R, rempli: 0, a: 1, phase: 'repos' };
  if (!M.commence('eau_glacee')) {
    const p = M.p('prelevement');
    if (p < .22) return { pos: P(p / .22, R, A), rempli: 0, a: 1, phase: 'va' };
    if (p < .38) return { pos: P((p - .22) / .16, A, dansGB), rempli: 0, a: 1, phase: 'plonge' };
    if (p < .74) return { pos: dansGB, rempli: lisse((p - .38) / .36), a: 1, phase: 'aspire' };
    return { pos: P((p - .74) / .26, dansGB, A), rempli: 1, a: 1, phase: 'remonte' };
  }
  if (!M.commence('fige')) {
    const p = M.p('eau_glacee');
    if (p < .32) return { pos: P(p / .32, A, B), rempli: 1, a: 1, phase: 'porte' };
    if (p < .48) return { pos: P((p - .32) / .16, B, dansBG), rempli: 1, a: 1, phase: 'descend' };
    if (p < .9) return { pos: dansBG, rempli: 1 - (p - .48) / .42, a: 1, phase: 'verse' };
    return { pos: dansBG, rempli: 0, a: 1, phase: 'vide' };
  }
  const p = M.p('fige');
  return { pos: P(p, dansBG, B), rempli: 0, a: 1 - p, phase: 'range' };
}
const EAU_FROIDE = [200, 228, 245, .16];
function couleurGlace(M) {
  const verse = M.commence('fige') ? 1 : M.commence('eau_glacee') ? clamp((M.p('eau_glacee') - .48) / .42, 0, 1) : 0;
  return melange(EAU_FROIDE, teinte(fT(TP) * .9), verse);
}
function vuePrelevement(c, M) {
  const t = tSim(), pip = pipetteEtat(M), H = horloge();
  c.direct(() => {
    const ctx = c.ctx;
    LR.table(ctx, 14, 456, TABLE_P, 12);
    LC.becher(ctx, GB, .66, teinte(fT(t)));
    etiq(ctx, GB.x + 52, GB.y + 150, 'mélange', '100 mL', 15);
    const yS = LC.becher(ctx, BG, .5, couleurGlace(M));
    LR.glacons(ctx, { x: BG.x + 12, y: yS, w: BG.w - 24 }, 3, H);
    etiq(ctx, BG.x + BG.w / 2, BG.y + 92, 'eau glacée', null, 15);
    if (pip.phase === 'verse') Peint.filet(ctx, pip.pos[0], pip.pos[1] + 2, yS, teinte(fT(TP)));
    if (M.commence('fige') && M.p('fige') < 1) LR.halo(ctx, BG.x + BG.w / 2, BG.y + 70, 120, [255, 255, 255], (1 - M.p('fige')) * .9);   // le « déclic » : la photo
    if (pip.a > 0) {
      ctx.save(); ctx.globalAlpha = pip.a; ctx.translate(pip.pos[0], pip.pos[1]); ctx.scale(PIP, PIP);
      LC.pipette(ctx, 0, 0, pip.rempli, teinte(fT(TP))); ctx.restore();
      if (pip.rempli > .97) peint(ctx, '10 mL', pip.pos[0] + 14, pip.pos[1] - 58 * PIP, { taille: 15, max: 20, col: '#fde047', align: 'left', fond: 'rgba(12,24,32,.8)' });
    }
  });
  chronoReel(c, CHP, t);
  return zoneEcriture(c, M, [
    { nom: 'reaction', lignes: [] },
    { nom: 'prelevement', lignes: [] },
    { nom: 'eau_glacee', lignes: [] },
    { nom: 'fige', lignes: [], plus: () => c.texte('teinte figée', BG.x + BG.w / 2, TABLE_P + 36, { couleur: 'jaune', taille: 20, align: 'center' }) },
    { nom: 'continue', lignes: [], plus: () => c.texte('continue de foncer', GB.x + GB.w / 2, TABLE_P + 36, { couleur: 'blanc', taille: 20, align: 'center' }) },
    { nom: 'phrase', lignes: [],
      plus: () => { c.rect(462, 196, 290, 158, { couleur: 'jaune', largeur: 1.8, arrondi: 8 });
        c.texte('trempe :', 478, 228, { couleur: 'jaune', taille: 22 });
        c.texte('on bloque la réaction', 478, 264, { couleur: 'jaune', taille: 20, max: 262 }); c.texte('pour mesurer x', 478, 298, { couleur: 'jaune', taille: 20, max: 262 }); c.texte('à cette date', 478, 332, { couleur: 'jaune', taille: 20, max: 262 }); } },
  ], ZY);
}

/* Vue titrage : le montage GRAND (potence, burette graduée étiquetée, agitateur magnétique et barreau qui tourne, bécher du
 * prélèvement brun). Les gouttes tombent, le niveau de la burette descend, la teinte pâlit brun → jaune pâle → incolore ;
 * à l’équivalence, la loupe sur la graduation : V_E = 12,6 mL. Puis le montage se range à gauche et le calcul s’écrit à
 * côté, ligne par ligne ; V_E vole de la burette vers la relation. */
const TT = { rod: 70, base: 412, x: 226, yH: 54, yR: 254, yp: 280 };
const BT = { x: 154, y: 276, w: 144, h: 92 }, AG = { x: 136, y: 370, w: 180, h: 30 };
const yNiveau = V => TT.yH + V * (TT.yR - TT.yH) / 50;
const LOU = { x: 338, y: yNiveau(VE), r: 60 };
const PX = 404;
/** Décalage du montage : centré tant que le calcul n’a pas commencé, puis rangé à gauche (moment « equation »). */
const decal = M => 170 * (1 - lisse(M.p('equation')));
/** Teinte pendant le titrage : brun → jaune pâle → incolore à l’équivalence (racine : pour l’œil, le jaune pâle reste visible jusqu’au bout). */
const fTitre = Vv => fT(TP) * Math.sqrt(clamp(1 - Vv / VE, 0, 1));
/** Volume versé (mL) selon l’étape. */
function vVerse(M) {
  if (!M.commence('verser')) return 0;
  if (!M.commence('equivalence')) return 12.2 * lisse(M.p('verser'));
  return 12.2 + .4 * clamp(M.p('equivalence') / .6, 0, 1);
}
/** La loupe sur la graduation : la burette vue de très près, 11 à 14 mL, le bas du ménisque sur 12,6. */
function loupeBurette(ctx, L, a) {
  const k = 30, yv = v => L.y + (v - VE) * k, x0 = L.x - 10, w = 44;
  loupe(ctx, L, () => {
    const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, rgba(THIO_B, 1.6)); g.addColorStop(.5, rgba(eclair(THIO_B, .4), 1.2)); g.addColorStop(1, rgba(THIO_B, 1.9));
    ctx.fillStyle = g; ctx.fillRect(x0, L.y, w, L.r + 4);
    ctx.strokeStyle = 'rgba(235,248,255,.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, L.y - 5); ctx.quadraticCurveTo(x0 + w / 2, L.y + 5, x0 + w, L.y - 5); ctx.stroke();
    ctx.strokeStyle = 'rgba(225,238,250,.85)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x0, L.y - L.r); ctx.lineTo(x0, L.y + L.r); ctx.moveTo(x0 + w, L.y - L.r); ctx.lineTo(x0 + w, L.y + L.r); ctx.stroke();
    ctx.strokeStyle = 'rgba(240,248,255,.9)';
    for (let v = 10.6; v <= 14.6; v += .2) { const long = Math.abs(v - Math.round(v)) < .01, mi = Math.abs(v * 2 - Math.round(v * 2)) < .01; ctx.lineWidth = long ? 2 : 1.2; ctx.beginPath(); ctx.moveTo(x0, yv(v)); ctx.lineTo(x0 + (long ? 22 : mi ? 15 : 9), yv(v)); ctx.stroke(); }
    for (const v of [12, 13]) peint(ctx, String(v), x0 - 6, yv(v), { taille: 15, max: 20, align: 'right', col: '#f1f5f9' });
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(x0 - 4, L.y + 3); ctx.lineTo(x0 + w + 16, L.y + 3); ctx.stroke(); ctx.setLineDash([]);
  }, a);
}
function vueTitrage(c, M) {
  const Vv = vVerse(M), f = fTitre(Vv), H = horloge(), dx = decal(M);
  const a = lisse(M.p('burette')), eq = M.commence('equivalence') ? clamp(M.p('equivalence'), 0, 1) : 0, loupeA = lisse(clamp((eq - .5) / .5, 0, 1));
  c.direct(() => {
    const ctx = c.ctx; ctx.save(); ctx.translate(dx, 0);
    LC.potence(ctx, TT.rod, TT.base, 388, { socle: 296, pinces: [{ y: 234, x2: TT.x, ouverture: 13 }] });
    LC.agitateur(ctx, AG, 1, { voyant: .6 + .4 * Math.sin(H * 3) });
    peint(ctx, 'agitateur', AG.x + AG.w / 2 - 4, AG.y + AG.h * .58, { taille: 13, max: 17, col: '#1e293b' });
    const yS = LC.becher(ctx, BT, .45, teinte(f));
    etiq(ctx, BT.x + 66, BT.y + 64, 'prélèvement', null, 13);
    LC.barreau(ctx, BT.x + BT.w / 2, BT.y + BT.h - 8, H * 9);
    if (a > 0) {
      ctx.save(); ctx.globalAlpha = a;
      const yl = buretteG(ctx, TT.x, TT.yH, TT.yR, TT.yp, Vv, 1.6);
      nombresBurette(ctx, TT.x, TT.yH, TT.yR, -1, 18);
      etiq(ctx, TT.x, 24, 'S₂O₃²⁻', '0,020 mol/L', 14);
      const enCours = M.commence('verser') && eq < .6;
      if (enCours) gouttes(ctx, TT.x, TT.yp, yS, M.S.t * 1.4);
      // la lecture qui suit le ménisque pendant qu’on verse
      if (M.commence('verser') && eq < .5) peint(ctx, `V = ${fr(Vv, 1)} mL`, TT.x + 20, yl, { taille: 16, max: 22, align: 'left', col: '#f8fafc', fond: 'rgba(12,24,32,.78)' });
      ctx.restore();
    }
    if (eq > 0) LR.halo(ctx, BT.x + BT.w / 2, yS + 20, 80, [250, 250, 255], (1 - eq) * .7);
    if (loupeA > 0) {
      ctx.save(); ctx.globalAlpha = loupeA; ctx.strokeStyle = 'rgba(250,204,21,.7)'; ctx.lineWidth = 1.4; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(TT.x + 9, yNiveau(VE)); ctx.lineTo(LOU.x - LOU.r * .95, LOU.y - 14); ctx.moveTo(TT.x + 9, yNiveau(VE)); ctx.lineTo(LOU.x - LOU.r * .95, LOU.y + 14); ctx.stroke(); ctx.restore();
      loupeBurette(ctx, LOU, loupeA);
    }
    ctx.restore();
  });
  const enMontage = fn => { const ctx = c.ctx; ctx.save(); ctx.translate(dx, 0); try { fn(); } finally { ctx.restore(); } };
  M.etape(c, 'equivalence', () => enMontage(() => {
    c.texte('V_E = 12,6 mL', LOU.x, LOU.y + LOU.r + 34, { couleur: 'jaune', taille: 22, align: 'center' });
    c.texte('incolore', BT.x + BT.w + 14, BT.y + 34, { couleur: 'jaune', taille: 18 });
  }));
  // V_E vole de la loupe vers la relation (moment « relation »)
  const pr = M.commence('relation') ? M.p('relation') : 0;
  if (pr > 0 && pr < 1) c.direct(() => LR.envol(c.ctx, [LOU.x + dx, LOU.y + LOU.r + 26], [PX + 150, 116], lisse(clamp(pr / .85, 0, 1)), { col: [250, 204, 21], texte: '12,6 mL', taille: pt(15, 20) }));
  M.etape(c, 'equation', () => eqn(c, PX, 52, 'I₂ + 2S₂O₃²⁻', '2I⁻ + S₄O₆²⁻', { taille: 18 }));
  M.etape(c, 'relation', () => {
    c.texte('n(I₂) = ⟦C·V_E|2⟧', PX + 10, 124, { couleur: 'jaune', taille: 26 });
    c.texte('(prélèvement)', PX + 196, 124, { couleur: 'faible', taille: 17 });
  });
  M.etape(c, 'conversion', () => c.texte('V_E = 12,6 mL = 12,6·10⁻³ L', PX, 186, { couleur: 'blanc', taille: 20 }));
  M.etape(c, 'application', () => {
    c.texte('n(I₂) = ⟦0,020 × 12,6·10⁻³|2⟧', PX, 244, { couleur: 'blanc', taille: 20 });
    c.texte('= 1,26·10⁻⁴ mol', PX + 52, 290, { couleur: 'blanc', taille: 20 });
  });
  M.etape(c, 'dilution', () => c.texte('mélange (× 10) : 1,26·10⁻³ mol', PX, 336, { couleur: 'blanc', taille: 20 }));
  M.etape(c, 'resultat', () => {
    c.rect(PX - 8, 354, 300, 48, { couleur: 'vert', largeur: 2, arrondi: 8 });
    c.texte('x(8 min) = 1,26 mmol', PX + 6, 386, { couleur: 'vert', taille: 24 });
  });
  return zoneEcriture(c, M, [
    { nom: 'burette', lignes: [] }, { nom: 'verser', lignes: [] }, { nom: 'equivalence', lignes: [] }, { nom: 'equation', lignes: [] },
    { nom: 'relation', lignes: [] }, { nom: 'conversion', lignes: [] }, { nom: 'application', lignes: [] }, { nom: 'dilution', lignes: [] }, { nom: 'resultat', lignes: [] },
  ], ZY);
}

/* ── Repères ─────────────────────────────────────────────────────────── */
function reperes(c, M) {
  const v = M.S.vue, quand = nom => (M.vu(nom) ? '' : ` (au moment « ${nom} »)`);
  const R = (id, x, y, w, h, l) => c.repere(id, x, y, w, h, l);
  if (v === 'methodes') {
    R('vignette_titrage', VG[0].x, VG[0].y, VG[0].w, VG[0].h, `la vignette 1 : titrage d’un prélèvement (burette sur sa potence, bécher sur l’agitateur magnétique, gouttes)${quand('titrage')}`);
    R('vignette_conductimetrie', VG[1].x, VG[1].y, VG[1].w, VG[1].h, `la vignette 2 : conductimétrie (bécher, cellule, conductimètre à afficheur)${quand('conductimetrie')}`);
    R('vignette_pression', VG[2].x, VG[2].y, VG[2].w, VG[2].h, `la vignette 3 : pression d’un gaz (ballon fermé, bulles de H₂, manomètre à afficheur)${quand('pression')}`);
    R('afficheur', AFF.x - 4, AFF.y - 4, AFF.w + 8, AFF.h + 36, `l’afficheur du conductimètre : σ = ${fr(sigma(M), 3)} S/m${quand('conductimetrie')}`);
    R('manometre', MAN.x - 4, MAN.y - 4, MAN.w + 8, MAN.h + 36, `l’afficheur du manomètre : P = ${fr(pression(M), 1)} kPa${quand('pression')}`);
    R('burette', BU1.x - 14, BU1.yH - 8, 28, BU1.yp - BU1.yH + 10, `la burette de thiosulfate qui verse goutte à goutte${quand('titrage')}`);
    R('phrase', 30, 384, 700, 34, `« on mesure une grandeur à des dates, on en déduit x(t) »${quand('point_commun')}`);
  } else if (v === 'mesures') {
    const t = tSim(), ligneR = (id, k, l, mom) => R(id, TBM.x + 2, yLigne(k) - 21, TBM.w - 4, TBM.hL, `${l}${quand(mom)}`);
    const tubeR = (id, k, mom) => R(id, xTube(k) - 14, TUBE.haut - 10, 28, TUBE.bas - TUBE.haut + 52, `le prélèvement de t = ${MESURES[k][0]} min : teinte ${nomTeinte(fT(MESURES[k][0]))}, x = ${MESURES[k][1]} mmol${quand(mom)}`);
    R('becher', BM.x - 8, BM.y - 6, BM.w + 16, BM.h + 12, `le bécher de l’exemple A (100 mL, étiqueté « mélange ») : teinte ${nomTeinte(fT(t))}`);
    R('chrono', CHM.x - CHM.r - 4, CHM.y - CHM.r * 1.45, 2 * CHM.r + 8, CHM.r * 2.45 + 34, `le chronomètre : t = ${min(t)} (temps accéléré ; il s’arrête à chaque prélèvement)`);
    R('tubes', BAIN.x - 4, TUBE.haut - 30, BAIN.w + 8, TABLE_M + 40 - TUBE.haut, 'les dix prélèvements dans l’eau glacée, du plus clair (t = 0) au plus brun (t = 40 min)');
    R('pipette', REPOS[0] - 10, REPOS[1] - 70, 20, 74, 'la pipette qui prélève le mélange à chaque date');
    R('station', ST.A.x - 6, 18, 112, TABLE_M - 14, 'la station de titrage : burette de thiosulfate, petit bécher sur l’agitateur ; chaque prélèvement y est titré, V_E = 10 × x');
    tubeR('tube_0', 0, 'premiere_mesure'); tubeR('tube_2', 1, 'mesure_2'); tubeR('tube_4', 2, 'mesure_4'); tubeR('tube_8', 4, 'mesure_8'); tubeR('tube_40', 9, 'mesures');
    R('tableau', TBM.x, TBM.y, TBM.w, TBM.h, 'le tableau des mesures t (min) → x (mmol)');
    R('colonne_x', TBM.xs, TBM.y, TBM.x + TBM.w - TBM.xs, TBM.h, `la colonne x (mmol) : 0 ; 0,44 ; 0,79 ; … ; 1,99${quand('mesures')}`);
    ligneR('ligne_premiere', 0, 'la première ligne : « t = 0 min : x = 0 mmol »', 'premiere_mesure');
    ligneR('ligne_2', 1, 'la ligne « t = 2 min : x = 0,44 mmol »', 'mesure_2');
    ligneR('ligne_4', 2, 'la ligne « t = 4 min : x = 0,79 mmol »', 'mesure_4');
    ligneR('ligne_8', 4, 'la ligne « t = 8 min : x = 1,26 mmol »', 'mesure_8');
    ligneR('ligne_derniere', 9, 'la dernière ligne : « t = 40 min : x = 1,99 mmol »', 'mesures');
  } else if (v === 'prelevement') {
    const t = tSim(), pip = pipetteEtat(M);
    R('grand_becher', GB.x - 8, GB.y - 6, GB.w + 16, GB.h + 12, `le grand bécher étiqueté « mélange, 100 mL » : teinte ${nomTeinte(fT(t))}`);
    R('pipette', pip.pos[0] - 16, pip.pos[1] - 92 * PIP - 4, 32, 92 * PIP + 8, `la pipette de 10 mL${pip.a > .5 ? (pip.rempli > .5 ? ' (pleine du mélange brun)' : '') : ' (déjà vidée dans l’eau glacée)'}`);
    R('becher_glace', BG.x - 8, BG.y - 6, BG.w + 16, BG.h + 12, 'le bécher d’eau glacée (étiquette « eau glacée »)');
    R('glacons', BG.x + 6, BG.y + BG.h - 3 - .5 * (BG.h - 16) - 16, BG.w - 12, 28, 'les glaçons');
    R('chrono', CHP.x - CHP.r - 4, CHP.y - CHP.r * 1.45, 2 * CHP.r + 8, CHP.r * 2.45 + 36, `le chronomètre : t = ${min(t)} (temps accéléré)`);
    R('teinte_figee', BG.x - 8, BG.y - 6, BG.w + 16, TABLE_P + 44 - BG.y, `la teinte figée du prélèvement dans l’eau glacée (celle de t = ${TP} min)${quand('fige')}`);
    R('teinte_continue', GB.x - 8, GB.y - 6, GB.w + 16, TABLE_P + 44 - GB.y, `le grand bécher, qui continue de foncer${quand('continue')}`);
    R('phrase', 462, 196, 290, 158, `« trempe : on bloque la réaction pour mesurer x à cette date »${quand('phrase')}`);
  } else {
    const dx = decal(M), RM = (id, x, y, w, h, l) => R(id, x + dx, y, w, h, l);
    RM('burette', TT.x - 46, TT.yH - 46, 92, TT.yp - TT.yH + 50, `la burette graduée de thiosulfate S₂O₃²⁻, C = 0,020 mol/L ; V versé = ${fr(vVerse(M), 1)} mL${quand('burette')}`);
    RM('becher', BT.x - 8, BT.y - 6, BT.w + 16, BT.h + 12, `le prélèvement de t = 8 min sur l’agitateur : ${nomTeinte(fTitre(vVerse(M)))}`);
    RM('agitateur', AG.x - 4, AG.y - 4, AG.w + 8, AG.h + 8, 'l’agitateur magnétique : le barreau tourne au fond du bécher');
    RM('lecture_VE', LOU.x - LOU.r - 8, LOU.y - LOU.r - 8, 2 * LOU.r + 16, 2 * LOU.r + 52, `la loupe sur la graduation de la burette : V_E = 12,6 mL${quand('equivalence')}`);
    R('equation', PX - 4, 30, 352, 34, `I₂ + 2S₂O₃²⁻ → 2I⁻ + S₄O₆²⁻${quand('equation')}`);
    R('relation', PX - 4, 92, 352, 50, `« n(I₂) = C·V_E/2 » (dans le prélèvement)${quand('relation')}`);
    R('conversion', PX - 4, 166, 352, 28, `« V_E = 12,6 mL = 12,6·10⁻³ L »${quand('conversion')}`);
    R('application', PX - 4, 216, 352, 84, `« n(I₂) = 0,020 × 12,6·10⁻³ / 2 = 1,26·10⁻⁴ mol »${quand('application')}`);
    R('dilution', PX - 4, 316, 352, 28, `« mélange (× 10) : 1,26·10⁻³ mol »${quand('dilution')}`);
    R('resultat', PX - 8, 354, 300, 48, `« x(8 min) = 1,26 mmol »${quand('resultat')}`);
  }
}

/* ── Ce que voit le tuteur ─────────────────────────────────────────────── */
function voir(M) {
  const v = M.S.vue, m = [`Vue « ${v} » (${TITRES[v]}), ${M.etat()}.`];
  const etape = (() => { let n = 'avant le début'; for (const e of M.evs()) if (M.commence(e.nom)) n = e.nom; return n; })();
  m.push(`Étape en cours : ${etape}.`);
  if (v === 'methodes') {
    const vus = [];
    if (M.commence('titrage')) vus.push(`1) titrage d’un prélèvement : burette de thiosulfate sur sa potence qui verse goutte à goutte (V = ${fr(vMethode(M), 1)} mL), bécher sur l’agitateur magnétique (barreau qui tourne), teinte qui pâlit`);
    if (M.commence('conductimetrie')) vus.push(`2) conductimétrie : bécher sur l’agitateur, cellule à deux plaques, conductimètre dont l’afficheur défile : σ = ${fr(sigma(M), 3)} S/m`);
    if (M.commence('pression')) vus.push(`3) pression d’un gaz : ballon fermé par un bouchon, ruban de magnésium qui se dissout, bulles de H₂, manomètre à afficheur : P = ${fr(pression(M), 1)} kPa`);
    m.push(vus.length ? `Montages peints : ${vus.join(' ; ')}. Sous chacun : son nom et « V_E → x », « σ → x », « P → x ».` : 'Pas encore de montage.');
    if (M.commence('point_commun')) m.push('Cadre jaune : « on mesure une grandeur à des dates, on en déduit x(t) ».');
  } else if (v === 'mesures') {
    const t = tSim(), { cours, finis } = etatMesures(M), faits = [...finis].sort((a, b) => a - b);
    m.push(`Bécher peint étiqueté « mélange, 100 mL » (exemple A : H₂O₂ 2,0 mmol + I⁻ 10,0 mmol, milieu acide), teinte ${nomTeinte(fT(t))} ; chronomètre réaliste t = ${min(t)} (temps accéléré). Au milieu, un cristallisoir d’eau glacée avec des glaçons et dix tubes à essais (dates 0, 2, 4, 6, 8, 10, 15, 20, 30, 40 min écrites dessous) ; à côté, une station de titrage (burette, petit bécher sur l’agitateur). À droite, un tableau à deux colonnes t (min) | x (mmol).`);
    if (cours.k >= 0) m.push(`Prélèvement en cours à t = ${MESURES[cours.k][0]} min (chronomètre arrêté) : la pipette le verse dans le tube, il est titré à la station (V_E = ${fx(veDe(cours.k), 1)} mL), puis t et x = ${MESURES[cours.k][1]} mmol volent dans la ligne du tableau.`);
    m.push(faits.length ? `Tubes remplis (teinte figée par l’eau glacée) et lignes du tableau écrites (${faits.length}) : ${faits.map(k => `t = ${MESURES[k][0]} min : ${nomTeinte(fT(MESURES[k][0]))}, x = ${MESURES[k][1]} mmol`).join(' ; ')}.` : 'Aucun prélèvement encore : tubes vides, tableau vide.');
    if (M.commence('tableau_fini')) m.push('Colonne x encadrée en jaune, « 10 mesures » ; les tubes vont du plus clair au plus brun.');
  } else if (v === 'prelevement') {
    const t = tSim(), pip = pipetteEtat(M);
    m.push(`Chronomètre réaliste t = ${min(t)} (temps accéléré). Grand bécher étiqueté « mélange, 100 mL » : teinte ${nomTeinte(fT(t))}. Bécher étiqueté « eau glacée » avec des glaçons${M.commence('fige') ? `, qui contient le prélèvement de t = ${TP} min (10 mL), teinte figée ${nomTeinte(fT(TP) * .9)}` : ''}.`);
    if (M.commence('prelevement') && !M.vu('fige')) m.push(`La pipette de 10 mL : ${({ va: 'elle va vers le grand bécher', plonge: 'elle plonge dans le mélange', aspire: 'le liquide brun monte dans la pipette', remonte: 'pleine (10 mL), elle remonte', porte: 'elle passe au-dessus de l’eau glacée', descend: 'elle descend vers l’eau glacée', verse: 'elle se vide dans l’eau glacée', vide: 'vide', range: 'rangée' })[pip.phase] || 'au repos'}.`);
    if (M.commence('fige')) m.push('Sous le bécher d’eau glacée : « teinte figée ».');
    if (M.commence('continue')) m.push('Sous le grand bécher : « continue de foncer » (il est plus foncé que le prélèvement).');
    if (M.commence('phrase')) m.push('Cadre jaune : « trempe : on bloque la réaction pour mesurer x à cette date ».');
  } else {
    const Vv = vVerse(M);
    m.push(`Montage peint ${decal(M) > 1 ? 'au centre' : 'à gauche'} : potence, burette graduée (0 à 50 mL) étiquetée « S₂O₃²⁻ 0,020 mol/L », bécher étiqueté « prélèvement, t = 8 min » sur l’agitateur magnétique (barreau qui tourne) ; volume versé V = ${fx(Vv, 1)} mL ; teinte du prélèvement : ${nomTeinte(fTitre(Vv))}.`);
    if (M.commence('verser') && !M.commence('equivalence')) m.push('Les gouttes tombent, le niveau de la burette descend.');
    if (M.commence('equivalence')) m.push('Équivalence : incolore ; une loupe grossit la graduation de la burette (12 à 13 mL), le bas du ménisque sur 12,6 ; écrit « V_E = 12,6 mL ».');
    if (M.commence('equation')) m.push('À droite, écrit : I₂ + 2S₂O₃²⁻ → 2I⁻ + S₄O₆²⁻.');
    if (M.commence('relation')) m.push('V_E a volé de la loupe vers la relation : « n(I₂) = C·V_E/2 (prélèvement) ».');
    if (M.commence('conversion')) m.push('« V_E = 12,6 mL = 12,6·10⁻³ L ».');
    if (M.commence('application')) m.push('« n(I₂) = 0,020 × 12,6·10⁻³ / 2 = 1,26·10⁻⁴ mol ».');
    if (M.commence('dilution')) m.push('« mélange (× 10) : 1,26·10⁻³ mol ».');
    if (M.commence('resultat')) m.push('Cadre vert : « x(8 min) = 1,26 mmol ».');
  }
  if (M.vues && M.vues.length) m.push(`Lignes écrites en bas : ${M.vues.map(s => `« ${s} »`).join(' ; ')}.`);
  return m.join(' ');
}
const params = M => {
  const v = M.S.vue, p = { vue: v };
  if (v === 'mesures' || v === 'prelevement') p.t_min = +tSim(M).toFixed(2);
  if (v === 'prelevement') Object.assign(p, { t_prelevement_min: TP, V_prelevement_mL: 10 });
  if (v === 'titrage') Object.assign(p, { C_mol_L: .02, V_E_mL: VE, n_I2_prelevement_mmol: .126, x_mmol: 1.26 });
  return p;
};
const MOT = Moteur({
  anime: (() => { let d = 0; return () => { const n = performance.now(); if (n - d < 40) return false; d = n; return true; }; })(),   // barreau, bulles : ils bougent même figés
  id: 'cin_suivi', titre: 'Suivre une transformation : trois méthodes, une série de mesures, le prélèvement et la trempe, le titrage', vues: VUES, titres: TITRES,
  etapes: ETAPES, motifs: MOTIFS, dessiner, voir, params,
  depart: M => ({ methodes: 'Trois façons de suivre l’avancement x au cours du temps.', mesures: 'L’exemple A : mesurons x à des dates successives.',
    prelevement: 'Comment mesurer x à une date précise ?', titrage: 'On titre le diiode du prélèvement de t = 8 min.' })[M.S.vue],
  messageFin: M => ({ methodes: 'Titrage, conductimétrie, pression : on mesure une grandeur à des dates, on en déduit x(t).',
    mesures: 'Dix prélèvements, de t = 0 à 40 min : les tubes foncent et x passe de 0 à 1,99 mmol.',
    prelevement: 'Trempe : le prélèvement refroidi et dilué ne réagit plus ; on peut mesurer x à cette date.',
    titrage: 'V_E = 12,6 mL → n(I₂) = 1,26 mmol dans le mélange : x(8 min) = 1,26 mmol.' })[M.S.vue],
  appliquer: (p, M) => { const r = {}; if (VUES.includes(p.vue)) r.vue = p.vue; r.change = !!(r.vue && r.vue !== M.S.vue); return r; },
  schema: { vue: VUES.join(' | ') + ' (change la vue et relance)' },
  texte: 'Suivi temporel d’une transformation (exemple A : H₂O₂ + 2I⁻ + 2H⁺ → I₂ + 2H₂O, 100 mL, n₀(H₂O₂) = 2,0 mmol, n₀(I⁻) = 10,0 mmol). Méthodes : titrage d’un prélèvement (burette qui verse), conductimétrie (afficheur σ en S/m qui défile, exemple B), pression d’un gaz (manomètre à afficheur, P en kPa, exemple C) ; point commun : on mesure une grandeur à des dates, on en déduit x(t). Mesures : à chaque date un prélèvement versé dans un tube de l’eau glacée (trempe), titré ; t (min) 0, 2, 4, 6, 8, 10, 15, 20, 30, 40 ↔ x (mmol) 0 ; 0,44 ; 0,79 ; 1,06 ; 1,26 ; 1,43 ; 1,69 ; 1,84 ; 1,95 ; 1,99. Chaque prélèvement est titré à la station de titrage (V_E = 10 × x en mL), puis t (du chronomètre) et x volent dans le tableau. Prélèvement de 10 mL à t = 8 min (la pipette se remplit jusqu’au trait de jauge) versé dans l’eau glacée (trempe) : sa teinte se fige, le grand bécher continue de foncer. Titrage par le thiosulfate C = 0,020 mol/L (potence, burette graduée, agitateur magnétique) : I₂ + 2S₂O₃²⁻ → 2I⁻ + S₄O₆²⁻ ; V_E = 12,6 mL (loupe sur la graduation) ; puis à côté : n(I₂) = C·V_E/2 ; V_E = 12,6·10⁻³ L ; n(I₂) = 1,26·10⁻⁴ mol dans le prélèvement ; × 10 dans le mélange : 1,26·10⁻³ mol ; x = n(I₂) = 1,26 mmol. Temps accéléré : 1 min dure 0,2 s.',
  explications: {
    methodes: [
      { repere: 'vignette_titrage', texte: 'Le titrage : on dose le diiode d’un prélèvement.' },
      { repere: 'afficheur', texte: 'La conductimétrie : on lit la conductivité σ.' },
      { repere: 'manometre', texte: 'La pression : un gaz se forme dans le ballon fermé.' },
      { repere: 'phrase', texte: 'Dans les trois cas, on mesure une grandeur à des dates et on en déduit x(t).' },
    ],
    mesures: [
      { repere: 'becher', texte: 'Le mélange brunit : du diiode se forme.' },
      { repere: 'chrono', texte: 'On note la date de chaque mesure.' },
      { repere: 'tubes', texte: 'À chaque date, un prélèvement dans l’eau glacée : sa teinte se fige, on le titre, on a x.' },
      { repere: 'tableau', texte: 'Puis t et x se rangent dans le tableau.' },
      { repere: 'ligne_derniere', texte: 'À 40 min, x vaut presque 2,0 mmol.' },
    ],
    prelevement: [
      { repere: 'pipette', texte: 'On prélève 10,0 mL du mélange.' },
      { repere: 'glacons', texte: 'Dans l’eau glacée, la réaction est bloquée.' },
      { repere: 'teinte_figee', texte: 'Sa teinte ne bouge plus…' },
      { repere: 'teinte_continue', texte: '… alors que le grand bécher continue de foncer.' },
      { repere: 'phrase', texte: 'C’est la trempe : on mesure x à cette date.' },
    ],
    titrage: [
      { repere: 'burette', texte: 'La burette contient le thiosulfate.' },
      { repere: 'lecture_VE', texte: 'À l’équivalence, on lit V_E = 12,6 mL.' },
      { repere: 'relation', texte: 'n(I₂) = C·V_E/2 dans le prélèvement.' },
      { repere: 'dilution', texte: 'Le mélange contient dix prélèvements : on multiplie par 10.' },
      { repere: 'resultat', texte: 'x = 1,26 mmol à t = 8 min.' },
    ],
  },
});
MOT.lancer();
