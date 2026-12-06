/*
 * Moteur commun des pages de la banque « Dipôle RC » (banque des visuels, 04/12/2026).
 * Une page déclare ses vues (liste ordonnée de moments), une fonction dessiner(c, S, marque) écrite à la craie,
 * ce que voit le tuteur, et, si elle en a, des poignées. Le moteur fait le reste comme les pages du cours
 * (physics/dipole-rc-tableau/courbe-charge.html) : écriture qui suit l'horloge S.t, moments calculés au dessin,
 * play_until / set_time / set_parameters, protocole Tableau, ?vue=, ?lecture=auto (kit).
 * Il s'appuie sur shared/tableau/tableau.js et sur la scène du cours (physics/dipole-rc-tableau/commun.js : cadre
 * 760 × 420 mis à l'échelle, texte ≥ 15 px à l'écran, caméra) — sans les modifier.
 */
(function () {
  'use strict';
  window.RCBanque = function (opt) {
    const { fr, bulle, protocole } = window.Tableau;
    const $ = id => document.getElementById(id);
    const q = new URLSearchParams(location.search);
    const noms = Object.keys(opt.vues);
    const S = Object.assign({ vue: opt.vues[q.get('vue')] ? q.get('vue') : noms[0], t: 0, running: false, pause: false, fait: false, jusqua: null, motif: '', emis: 0, dit: '' }, opt.etat || {});
    const VITESSE = opt.vitesse || 1.6;
    let M = {}, MM = {};
    const marque = (c, nom) => { MM[nom] = c.cur; };
    let scene = null;
    function dessiner(c) {
      if (!scene.mesurant) scene.ouvert = performance.now() - Math.min(S.t, 1e6) * 1000;   // l'écriture suit l'horloge de la scène
      scene.cadre(opt.graine || 17); MM = {};
      opt.dessiner(c, S, marque);
      c.pause(.6); marque(c, 'fin');
      const fini = c.fin();
      if (MM.fin !== undefined) M = MM;
      return fini || !S.running;
    }
    const canvas = $('canvas');
    scene = window.OndesTableau.Scene(canvas, dessiner, { camera: f => { const t = S.t, r = S.running; S.t = 1e6; S.running = false; try { f(); } finally { S.t = t; S.running = r; } } });
    const craie = scene.craie;
    function calculer() { const t = S.t, r = S.running; S.t = 1e6; S.running = false; try { dessiner(craie); } finally { S.t = t; S.running = r; } scene.sale = true; }
    function moments() { if (M.fin === undefined) calculer(); const out = {}; for (const k of opt.vues[S.vue].concat('fin')) if (M[k] !== undefined) out[k] = +M[k].toFixed(2); return out; }
    const vu = n => M[n] !== undefined && S.t >= M[n] - 1e-6;
    const etiquette = () => { $('run').textContent = S.running ? 'Pause' : S.pause ? 'Reprendre' : S.fait ? 'Rejouer' : 'Lancer'; };
    const dire = (texte, kind = '') => { S.dit = texte; bulle($('feedback'), window.Tableau.lisible(texte).replace(/_\{?([A-Za-z0-9]+)\}?/g, '$1'), kind); };
    let pont = null;
    scene.avancer = dt => {
      if (opt.anime && opt.anime(S, dt)) return true;
      if (!S.running) return false;
      S.t += dt * VITESSE;
      if (S.jusqua != null && S.t >= S.jusqua) {
        S.t = S.jusqua; S.jusqua = null; S.running = false;
        if (S.t >= M.fin - 1e-6) { finir(); return true; }
        S.pause = true; etiquette(); dire('Arrêt sur image : ' + (S.motif || `t = ${fr(S.t, 1)} s`) + '.');
        pont.noter('pause', { time_s: +S.t.toFixed(2) }); pont.emettre(); return true;
      }
      if (M.fin !== undefined && S.t >= M.fin) { S.t = M.fin; finir(); return true; }
      if (performance.now() - S.emis > 500) { S.emis = performance.now(); pont.emettre(); }
      return true;
    };
    function finir() { S.running = false; S.fait = true; S.pause = false; etiquette(); dire(opt.conclusion(S), 'good'); pont.noter('measurement', { vue: S.vue }); pont.emettre(); }
    function start() { S.t = 0; S.jusqua = null; S.motif = ''; S.running = true; S.pause = false; S.fait = false; etiquette(); dire(opt.debut || 'La craie écrit…'); pont.noter('start', { vue: S.vue }); pont.emettre(); }
    function pause() { if (!S.running) return; S.running = false; S.pause = true; S.jusqua = null; etiquette(); dire('Arrêt sur image.'); pont.noter('pause', { time_s: +S.t.toFixed(2) }); pont.emettre(); }
    function resume() { if (S.running) return; if (!S.pause) return start(); S.running = true; S.pause = false; etiquette(); dire('La craie continue…'); pont.noter('resume'); pont.emettre(); }
    function setTime(p) {
      calculer(); const t = +p.time_s; if (p.time_s === null || p.time_s === '' || !Number.isFinite(t)) return;
      S.running = false; S.jusqua = null; S.t = Math.min(M.fin, Math.max(0, t)); S.fait = S.t >= M.fin - 1e-6; S.pause = !S.fait && S.t > 0;
      etiquette(); scene.sale = true; dire(`Arrêt sur image : t = ${fr(S.t, 1)} s.`); pont.noter('set_time', { time_s: S.t }); pont.emettre();
    }
    function playUntil(p) {
      calculer();
      const nom = opt.vues[S.vue].concat('fin').includes(p.moment) ? p.moment : null, cible = nom ? M[nom] : +p.time_s;
      if (!Number.isFinite(cible)) return;
      if (S.fait || S.t >= cible - 1e-3) { S.t = 0; S.fait = false; }
      S.jusqua = Math.min(M.fin, Math.max(.01, cible)); S.motif = nom ? (opt.motifs[nom] || nom) : ''; S.running = true; S.pause = false; etiquette(); dire('Observe…');
      pont.noter('play_until', { moment: nom, time_s: S.jusqua }); pont.emettre();
    }
    /** Fige l'image entière (après un réglage par poignée ou par set_parameters). */
    function toutEcrit(msg) { M = {}; calculer(); S.running = false; S.jusqua = null; S.t = M.fin; S.fait = true; S.pause = false; etiquette(); scene.sale = true; if (msg) dire(msg); pont.emettre(); }
    function setParameters(p) {
      p = p || {};
      if (p.vue && opt.vues[p.vue] && p.vue !== S.vue) { S.vue = p.vue; M = {}; scene.camera.oublier(); calculer(); pont.noter('set_parameters', { vue: S.vue }); start(); return; }
      const msg = opt.regler ? opt.regler(S, p) : '';
      pont.noter('set_parameters', { ...p });
      if (msg) toutEcrit(msg); else pont.emettre();
    }
    $('run').onclick = () => (S.running ? pause() : S.pause ? resume() : start());
    if (opt.explication) window.Tableau.explication(opt.explication);
    const commandes = ['start', 'reset', 'pause', 'resume', 'set_time', 'set_parameters', 'play_until'];
    calculer();
    const config = { id: opt.id, version: '1.0', title: opt.titre, variants: noms.map(id => ({ id, label: (opt.titresVues || {})[id] || id })), commands: commandes,
      command_schema: {
        set_parameters: Object.assign({ vue: noms.join(' | ') + ' (change la vue et la retrace)' }, opt.schemaParametres || {}),
        set_time: { time_s: '0..fin (arrêt sur cet instant de l’écriture, en s)' },
        play_until: { moment: noms.map(v => `${v} : ${opt.vues[v].join(' | ')} | fin`).join(' ; '), time_s: 'ou un instant en s' } } };
    pont = protocole({ id: opt.id, commandes, config, texte: opt.texte,
      etat: () => ({ simulation_status: S.running ? 'running' : S.fait ? 'finished' : S.pause ? 'paused' : 'idle', ce_qui_se_voit: opt.ceQuiSeVoit(S, vu), current_variant: S.vue,
        time_s: +S.t.toFixed(2), parameters: Object.assign({ vue: S.vue }, opt.parametres ? opt.parametres(S) : {}), moments: moments() }),
      progression: () => (S.fait ? 1 : 0),
      executer: (cmd, p) => ({ start, reset: start, pause, resume, set_time: () => setTime(p), set_parameters: () => setParameters(p), play_until: () => playUntil(p) })[cmd]?.() });
    if (opt.poignees) {
      window.Tableau.glisser(canvas, {
        toucher: (px, py) => { const [x, y] = scene.local(px, py); return opt.poignees.toucher(S, x, y); },
        bouger: (id, px, py) => { const [x, y] = scene.local(px, py); const msg = opt.poignees.bouger(S, id, x, y); S.running = false; S.pause = false; S.jusqua = null; M = {}; calculer(); S.t = M.fin; S.fait = true; etiquette(); scene.sale = true; if (msg) dire(msg); },
        lacher: id => { pont.noter('set_parameters', { poignee: id, ...(opt.parametres ? opt.parametres(S) : {}) }); pont.emettre(); },
      });
    }
    dire(opt.attente || 'Le tableau va s’écrire…');
    setTimeout(() => { if (!S.running && S.t === 0 && !S.pause) start(); }, 900);
    return { S, scene, craie, dire, calculer, toutEcrit, M: () => M };
  };
})();
