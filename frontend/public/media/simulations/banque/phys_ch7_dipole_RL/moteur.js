/*
 * Moteur commun des pages de la banque « phys_ch7_dipole_RL » (banque des visuels, 4 décembre 2026).
 * Reprend le déroulé des pages du cours (physics/dipole-rl-tableau/courbe.html) : la craie écrit à l’horloge de la
 * scène, chaque moment = la fin de l’écriture de sa phase, play_until s’y fige ; un seul bouton (Lancer → Pause →
 * Reprendre → Rejouer) ; protocole du tuteur (start, reset, pause, resume, set_time, play_until, set_parameters) ;
 * ?lecture=auto (kit) dessine tout seul. La page fournit :
 *   BanqueRL.page({ id, titre, VUES, TITRES, MOTIFS, dessiner(c, api), conclusion(vue), voit(api), texte,
 *                   parametres(), regler(p) → true si la scène change, explication, ouverture })
 * api : { S, marque(c, nom), vu(nom), PX…, scene, craie, recalculer(), start(), dire() }.
 */
(function () {
  'use strict';
  const { fr, bulle, protocole } = window.Tableau;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const INDICES = { 0: '₀', 1: '₁', 2: '₂', e: 'ₑ', m: 'ₘ', a: 'ₐ', o: 'ₒ', x: 'ₓ' };
  /** La bulle est du texte HTML : pas de « _ » visible (I_0 → I₀ ; u_b → u b). */
  const lisible = s => window.Tableau.lisible ? window.Tableau.lisible(String(s)) : String(s).replace(/_\{?([A-Za-z0-9]+)\}?/g, (_, x) => [...x].map(ch => INDICES[ch] || ch).join(''));

  function page(P) {
    const $ = id => document.getElementById(id);
    const q = new URLSearchParams(location.search);
    const S = { vue: P.VUES[q.get('vue')] ? q.get('vue') : Object.keys(P.VUES)[0], t: 0, running: false, pause: false, fait: false, jusqua: null, motif: '', emis: 0 };
    let M = {}, MM = {};
    const VITESSE = P.vitesse || 2;
    const api = { S, P };
    api.marque = (c, nom) => { MM[nom] = c.cur; };
    api.vu = n => M[n] !== undefined && S.t >= M[n] - 1e-6;
    api.dire = (texte, kind = '') => bulle($('feedback'), lisible(texte), kind);

    function dessiner(c) {
      scene.cadre(31); MM = {};
      P.dessiner(c, api);
      c.pause(.8); api.marque(c, 'fin');
      const fini = c.fin();
      M = MM;
      return fini || !S.running;
    }
    const canvas = $('canvas');
    const scene = window.OndesTableau.Scene(canvas, dessiner, { camera: f => { const t = S.t, r = S.running; S.t = 1e6; S.running = false; try { f(); } finally { S.t = t; S.running = r; } } });
    const craie = scene.craie;
    api.scene = scene; api.craie = craie;
    scene.cadre = function (graine) {
      const W = craie.W, H = craie.H, VW = 760, VH = 420; scene.L = VW;
      craie.debut(graine, S.t);
      const s = Math.min(W / VW, H / VH) || 1;
      scene.s = s; scene.ox = (W - VW * s) / 2; scene.oy = (H - VH * s) / 2;
      craie.ctx.translate(scene.ox, scene.oy); craie.ctx.scale(s, s);
      craie.echelle = s; craie.tailleMin = 15; craie.cadre = { w: VW, h: VH, haut: 0 };
      return craie;
    };
    function calculer() { const t = S.t, rn = S.running; S.t = 1e6; S.running = false; try { dessiner(craie); dessiner(craie); } finally { S.t = t; S.running = rn; } scene.sale = true; }
    api.recalculer = () => { M = {}; if (scene.camera) scene.camera.oublier(); calculer(); };
    function moments() { if (M.fin === undefined) calculer(); const out = {}; for (const k of P.VUES[S.vue]) if (M[k] !== undefined) out[k] = +M[k].toFixed(2); return out; }
    const etiquette = () => { $('run').textContent = S.running ? 'Pause' : S.pause ? 'Reprendre' : S.fait ? 'Rejouer' : 'Lancer'; };

    scene.avancer = dt => {
      if (!S.running) return false;
      S.t += dt * VITESSE;
      if (S.jusqua != null && S.t >= S.jusqua) {
        S.t = S.jusqua; S.jusqua = null; S.running = false;
        if (S.t >= M.fin - 1e-6) { finir(); return true; }
        S.pause = true; etiquette(); api.dire('Arrêt sur image : ' + (S.motif || `t = ${fr(S.t, 1)} s`) + '.');
        pont.noter('pause', { time_s: +S.t.toFixed(2) }); pont.emettre(); return true;
      }
      if (M.fin !== undefined && S.t >= M.fin) { S.t = M.fin; finir(); return true; }
      if (performance.now() - S.emis > 500) { S.emis = performance.now(); pont.emettre(); }
      return true;
    };
    function finir() { S.running = false; S.fait = true; S.pause = false; etiquette(); api.dire(P.conclusion(S.vue, api), 'good'); pont.noter('measurement', { vue: S.vue }); pont.emettre(); }
    function ceQuiSeVoit() {
      if (M.fin === undefined) calculer();
      const etat = S.running ? ', la craie écrit' : S.fait ? ', fin : tout est écrit' : S.pause ? ', arrêt sur image' : ', pas encore lancée';
      const m = [`${P.titre}${P.TITRES ? ` — vue « ${S.vue} » (${P.TITRES[S.vue]})` : ''}${etat}.`, P.voit(api)];
      if (S.fait) m.push(`Conclusion : ${P.conclusion(S.vue, api)}`);
      return m.filter(Boolean).join(' ');
    }
    function start() { S.t = 0; S.jusqua = null; S.motif = ''; S.running = true; S.pause = false; S.fait = false; etiquette(); api.dire(P.ouverture || 'La craie écrit…'); pont.noter('start', { vue: S.vue }); pont.emettre(); }
    api.start = start;
    function pause() { if (!S.running) return; S.running = false; S.pause = true; S.jusqua = null; etiquette(); api.dire('Arrêt sur image.'); pont.noter('pause', { time_s: +S.t.toFixed(2) }); pont.emettre(); }
    function resume() { if (S.running) return; if (!S.pause) return start(); S.running = true; S.pause = false; etiquette(); api.dire('La craie continue…'); pont.noter('resume'); pont.emettre(); }
    function setTime(p) {
      calculer(); const t = +p.time_s; if (p.time_s === null || p.time_s === '' || !Number.isFinite(t)) return;
      S.running = false; S.jusqua = null; S.t = clamp(t, 0, M.fin); S.fait = S.t >= M.fin - 1e-6; S.pause = !S.fait && S.t > 0;
      etiquette(); scene.sale = true; api.dire(`Arrêt sur image : t = ${fr(S.t, 1)} s.`); pont.noter('set_time', { time_s: S.t }); pont.emettre();
    }
    function playUntil(p) {
      calculer();
      const nom = P.VUES[S.vue].includes(p.moment) ? p.moment : null, cible = nom ? M[nom] : +p.time_s;
      if (!Number.isFinite(cible)) return;
      if (S.fait || S.t >= cible - 1e-3) { S.t = 0; S.fait = false; }
      S.jusqua = clamp(cible, .01, M.fin); S.motif = nom ? (P.MOTIFS[nom] || nom) : ''; S.running = true; S.pause = false; etiquette(); api.dire('Observe…');
      pont.noter('play_until', { moment: nom, time_s: S.jusqua }); pont.emettre();
    }
    function setParameters(p) {
      p = p || {};
      if (p.vue && P.VUES[p.vue] && p.vue !== S.vue) { S.vue = p.vue; api.recalculer(); pont.noter('set_parameters', { vue: S.vue }); start(); return; }
      if (P.regler && P.regler(p, api)) { api.recalculer(); pont.noter('set_parameters', p); start(); return; }
      pont.emettre();
    }
    api.regler = setParameters;
    $('run').onclick = () => (S.running ? pause() : S.pause ? resume() : start());
    if (P.explication) window.Tableau.explication(P.explication);
    const commandes = ['start', 'reset', 'pause', 'resume', 'set_time', 'set_parameters', 'play_until'];
    calculer();
    const config = { id: P.id, version: '1.0', title: P.titre, variants: Object.keys(P.VUES).map(id => ({ id, label: P.TITRES ? P.TITRES[id] : id })), commands: commandes,
      command_schema: {
        set_parameters: P.schema || { vue: Object.keys(P.VUES).join(' | ') },
        set_time: { time_s: '0..fin (arrêt sur cet instant de l’écriture, en s ; voir moments)' },
        play_until: { moment: Object.entries(P.VUES).map(([v, l]) => `${v} : ${l.join(' | ')}`).join(' ; '), time_s: 'ou un instant en s' } } };
    const pont = protocole({ id: config.id, commandes, config, texte: P.texte,
      etat: () => ({ simulation_status: S.running ? 'running' : S.fait ? 'finished' : S.pause ? 'paused' : 'idle', ce_qui_se_voit: ceQuiSeVoit(), current_variant: S.vue,
        time_s: +S.t.toFixed(2), parameters: { vue: S.vue, ...(P.parametres ? P.parametres(api) : {}) }, moments: moments() }),
      progression: () => (S.fait ? 1 : 0),
      executer: (cmd, p) => ({ start, reset: start, pause, resume, set_time: () => setTime(p), set_parameters: () => setParameters(p), play_until: () => playUntil(p) })[cmd]?.() });
    api.pont = pont;
    api.dire(P.ouverture || 'La craie va écrire…');
    // hors du lecteur et sans ?lecture=auto : la scène se lance seule (comme les pages du cours)
    setTimeout(() => { if (!S.running && S.t === 0 && !S.pause && !S.fait) start(); }, 900);
    return api;
  }
  window.BanqueRL = { page, clamp, fr };
})();
