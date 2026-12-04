/*
 * Moteur commun des pages de la banque « phys_ch5_energie_nucleaire » (banque des visuels, 04/12/2026).
 * Repris du déroulé de physics/energie-nucleaire-tableau/diagramme.html (même horloge, mêmes commandes) pour ne pas
 * le recopier dans chaque page : cadre virtuel 760 × 420 mis à l’échelle, écriture à la craie pilotée par l’horloge
 * S.t, moments nommés (play_until), arrêt sur image, ?depart=, ?lecture=auto (géré par le kit), poignées.
 *
 *   const sim = BanqueEN({
 *     id, titre, texte,                        // manifeste
 *     moments: ['…', 'fin'], motifs: {…},      // instants nommés (le dernier : 'fin') et leur phrase d’arrêt sur image
 *     dessiner(c, A),                          // A.marque(nom) à la fin de chaque phase ; A.vu(t0) ; A.S (état)
 *     ceQuiSeVoit(A),                          // A.ok(nom) : ce moment est-il passé ?
 *     parametres(), setParameters(p),          // facultatif : réglages (renvoie true si le dessin change)
 *     schema: { set_parameters: {…} },         // description des paramètres pour le tuteur
 *     glisser: { toucher(x, y), bouger(id, x, y), lacher(id) },   // facultatif : coordonnées du dessin
 *     explication: {…}, finBulle: () => '…',
 *   });
 * Ne modifie aucun fichier partagé : utilise Tableau (kit) et OndesTableau.Scene (commun.js du cours).
 */
(function () {
  'use strict';
  window.BanqueEN = function (cfg) {
    const { fr, bulle, protocole } = window.Tableau;
    const $ = id => document.getElementById(id);
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const VW = 760, VH = 420, VITESSE = cfg.vitesse ?? 1.5;
    const canvas = $('canvas');
    const S = { t: 0, running: false, pause: false, fait: false, jusqua: null, motif: '', emis: 0 };
    let M = {}, MM = {};
    const A = {
      S,
      marque: (c, nom) => { MM[nom] = c.cur; },
      vu: (c, t0) => !Number.isFinite(c.t) || c.t >= t0,
      ok: nom => M[nom] !== undefined && S.t >= M[nom] - 1e-6,
    };
    function dessin(c) {
      scene.cadre(cfg.graine || 37); MM = {};
      cfg.dessiner(c, A, scene);
      const fini = c.fin();
      M = MM;
      return fini || !S.running;
    }
    const scene = window.OndesTableau.Scene(canvas, dessin);
    const craie = scene.craie;
    scene.cadre = function (graine) {
      const W = craie.W, H = craie.H;
      scene.L = VW;
      craie.debut(graine, S.t);
      const s = Math.min(W / VW, H / VH) || 1;
      scene.s = s; scene.ox = (W - VW * s) / 2; scene.oy = (H - VH * s) / 2;
      craie.ctx.translate(scene.ox, scene.oy); craie.ctx.scale(s, s);
      craie.echelle = s; craie.tailleMin = 15;
      craie.cadre = !document.fonts || document.fonts.status === 'loaded' ? { w: VW, h: VH, haut: 0 } : null;
      return craie;
    };
    function calculer() { const t = S.t, r = S.running; S.t = 1e6; S.running = false; dessin(craie); dessin(craie); S.t = t; S.running = r; scene.sale = true; }
    const liste = () => cfg.moments;
    function moments() { if (M.fin === undefined) calculer(); const out = {}; for (const k of liste()) if (M[k] !== undefined) out[k] = +M[k].toFixed(2); return out; }
    const etiquette = () => { $('run').textContent = S.running ? 'Pause' : S.pause ? 'Reprendre' : S.fait ? 'Rejouer' : 'Lancer'; };
    scene.avancer = dt => {
      if (!S.running) return false;
      S.t += dt * VITESSE;
      if (S.jusqua != null && S.t >= S.jusqua) {
        S.t = S.jusqua; S.jusqua = null; S.running = false;
        if (S.t >= M.fin - 1e-6) { finir(); return true; }
        S.pause = true; etiquette(); bulle($('feedback'), 'Arrêt sur image : ' + (S.motif || `t = ${fr(S.t, 1)} s`) + '.');
        pont.noter('pause', { time_s: +S.t.toFixed(2) }); pont.emettre(); return true;
      }
      if (M.fin !== undefined && S.t >= M.fin) { S.t = M.fin; finir(); return true; }
      if (performance.now() - S.emis > 500) { S.emis = performance.now(); pont.emettre(); }
      return true;
    };
    function finir() {
      S.running = false; S.fait = true; S.pause = false; etiquette();
      bulle($('feedback'), cfg.finBulle ? cfg.finBulle() : 'Tout est écrit.', 'good');
      pont.noter('measurement', parametres()); pont.emettre();
    }
    function phase() { let p = 'rien encore'; for (const k of liste()) if (A.ok(k)) p = k; return p; }
    const parametres = () => (cfg.parametres ? cfg.parametres() : {});
    function ceQuiSeVoit() {
      if (M.fin === undefined) calculer();
      const etat = S.running ? 'la craie écrit' : S.fait ? 'fin : tout est écrit' : S.pause ? 'arrêt sur image' : 'pas encore lancée';
      return `${cfg.titre} : ${etat} ; phase : ${phase()}. ` + cfg.ceQuiSeVoit(A);
    }
    function start() { S.t = 0; S.jusqua = null; S.motif = ''; S.running = true; S.pause = false; S.fait = false; etiquette(); bulle($('feedback'), 'Observe…'); pont.noter('start', parametres()); pont.emettre(); }
    const DEPART = new URLSearchParams(location.search).get('depart');
    function reset() { calculer(); S.t = DEPART && M[DEPART] !== undefined ? M[DEPART] : 0; S.jusqua = null; S.motif = ''; S.running = false; S.pause = true; S.fait = false; scene.sale = true; etiquette(); bulle($('feedback'), 'Observe…'); pont.noter('reset', { time_s: +S.t.toFixed(2) }); pont.emettre(); }
    function pause() { if (!S.running) return; S.running = false; S.pause = true; S.jusqua = null; etiquette(); bulle($('feedback'), 'Arrêt sur image.'); pont.noter('pause', { time_s: +S.t.toFixed(2) }); pont.emettre(); }
    function resume() { if (S.running) return; if (!S.pause) return start(); S.running = true; S.pause = false; etiquette(); bulle($('feedback'), 'La craie continue…'); pont.noter('resume'); pont.emettre(); }
    function setTime(p) {
      calculer(); const t = +p.time_s; if (!Number.isFinite(t)) return;
      S.running = false; S.jusqua = null; S.t = clamp(t, 0, M.fin); S.fait = S.t >= M.fin - 1e-6; S.pause = !S.fait && S.t > 0;
      etiquette(); scene.sale = true; bulle($('feedback'), `Arrêt sur image : t = ${fr(S.t, 1)} s.`); pont.noter('set_time', { time_s: S.t }); pont.emettre();
    }
    function playUntil(p) {
      calculer();
      const nom = liste().includes(p.moment) ? p.moment : null, cible = nom ? M[nom] : +p.time_s;
      if (!Number.isFinite(cible)) return;
      if (S.fait || S.t >= cible - 1e-3) { S.t = 0; S.fait = false; }
      S.jusqua = clamp(cible, .01, M.fin); S.motif = nom ? (cfg.motifs || {})[nom] || nom : ''; S.running = true; S.pause = false; etiquette(); bulle($('feedback'), 'Observe…');
      pont.noter('play_until', { moment: nom, time_s: S.jusqua }); pont.emettre();
    }
    function setParameters(p) {
      if (!cfg.setParameters) return;
      const change = cfg.setParameters(p || {});
      M = {}; calculer(); scene.sale = true;
      pont.noter('set_parameters', parametres());
      if (cfg.bulleReglage) bulle($('feedback'), cfg.bulleReglage());
      if (change === 'rejouer') start(); else pont.emettre();
    }
    $('run').onclick = () => (S.running ? pause() : S.pause ? resume() : start());
    if (cfg.glisser) {
      window.Tableau.glisser(canvas, {
        toucher: (px, py) => { if (M.fin === undefined) return null; const [x, y] = scene.local(px, py); return cfg.glisser.toucher(x, y); },
        bouger: (id, px, py) => { const [x, y] = scene.local(px, py); cfg.glisser.bouger(id, x, y); scene.sale = true; if (cfg.bulleReglage) bulle($('feedback'), cfg.bulleReglage()); },
        lacher: (id) => { if (cfg.glisser.lacher) cfg.glisser.lacher(id); scene.sale = true; pont.noter('set_parameters', parametres()); pont.emettre(); },
      });
    }
    if (cfg.explication) window.Tableau.explication(cfg.explication);
    const commandes = ['start', 'reset', 'pause', 'resume', 'set_time', 'play_until'].concat(cfg.setParameters ? ['set_parameters'] : []);
    calculer();
    const config = { id: cfg.id, version: '1.0', title: cfg.titre, commands: commandes,
      command_schema: Object.assign({
        set_time: { time_s: '0..fin (arrêt sur cet instant de l’écriture, en s ; voir moments)' },
        play_until: { moment: liste().join(' | '), time_s: 'ou un instant en s' } }, cfg.schema || {}) };
    const pont = protocole({ id: cfg.id, commandes, config, texte: cfg.texte,
      etat: () => ({ simulation_status: S.running ? 'running' : S.fait ? 'finished' : S.pause ? 'paused' : 'idle', ce_qui_se_voit: ceQuiSeVoit(),
        time_s: +S.t.toFixed(2), parameters: parametres(), moments: moments() }),
      progression: () => (S.fait ? 1 : 0),
      executer: (cmd, p) => ({ start, reset, pause, resume, set_time: () => setTime(p), set_parameters: () => setParameters(p), play_until: () => playUntil(p) })[cmd]?.() });
    bulle($('feedback'), cfg.bulleDepart || 'La craie va écrire…');
    setTimeout(() => { if (DEPART) reset(); else if (!S.running && S.t === 0 && !S.pause) start(); }, 900);
    return { S, scene, craie, pont, calculer, rafraichir: () => { scene.sale = true; pont.emettre(); } };
  };

  /* ── Écriture d’un noyau ᴬ_ZX à la craie (A en haut, Z en bas, alignés à droite contre le symbole), comme le cours ── */
  const taillePlus = (c, t) => (c.echelle && c.tailleMin ? Math.max(t, c.tailleMin / c.echelle) : t);
  function largeurNoyau(c, A, Z, X, t) {
    const p = taillePlus(c, t * .6);
    return Math.max(c.largeurTexte(String(A), p), c.largeurTexte(String(Z), p)) + 1 + c.largeurTexte(X, taillePlus(c, t));
  }
  function noyauTexte(c, A, Z, X, x, y, o = {}) {
    const t = o.taille ?? 18, p = t * .6, pp = taillePlus(c, p), d = o.duree ?? .25;
    const pre = Math.max(c.largeurTexte(String(A), pp), c.largeurTexte(String(Z), pp));
    c.texte(String(A), x + pre, y - t * .45, { couleur: o.couleur, taille: p, align: 'right', duree: d / 3 });
    c.texte(String(Z), x + pre, y + t * .3, { couleur: o.couleur, taille: p, align: 'right', duree: d / 3 });
    c.texte(X, x + pre + 1, y, { couleur: o.couleur, taille: t, duree: d / 3 });
    return pre + 1 + c.largeurTexte(X, taillePlus(c, t));
  }
  /** Une expression : chaînes et noyaux [A, Z, X] ; renvoie la largeur écrite. o.align 'center' centre sur x. */
  function largeurExpr(c, parts, t) { return parts.reduce((w, q) => w + (Array.isArray(q) ? largeurNoyau(c, ...q, t) : c.largeurTexte(q, taillePlus(c, t))), 0); }
  function exprTexte(c, parts, x, y, o = {}) {
    const t = o.taille ?? 18;
    let cx = o.align === 'center' ? x - largeurExpr(c, parts, t) / 2 : x;
    const x0 = cx;
    for (const q of parts) {
      if (Array.isArray(q)) cx += noyauTexte(c, ...q, cx, y, o);
      else { c.texte(q, cx, y, { couleur: o.couleur, taille: t, duree: Math.max(.08, q.length / 20) }); cx += c.largeurTexte(q, taillePlus(c, t)); }
    }
    return cx - x0;
  }
  window.BanqueEN.noyau = { largeurNoyau, noyauTexte, largeurExpr, exprTexte };
})();
