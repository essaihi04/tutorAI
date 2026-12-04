/*
 * Banque des visuels, cours « phys_ch2_ondes_periodiques » (04/12/2026) — pilote commun des pages pas à pas.
 *
 * Une page = une ligne du temps (secondes d'écran) découpée en MOMENTS nommés (les instants où un professeur
 * s'arrête) ; un seul bouton (Lancer → Pause → Reprendre → Rejouer) ; `play_until {moment}` joue jusqu'à un moment et
 * s'y fige ; `?lecture=auto` (kit Tableau.protocole) lance puis joue jusqu'au dernier moment ; `?depart=<moment>`
 * ouvre figé sur ce moment (set_time). Le temps libre `S.phase` continue après la fin (une corde qui vibre encore).
 *
 *   const A = BanqueAnim({ id, titre, moments: { nom: t }, motifs: { nom: 'ce qui se voit à ce moment' }, tfin,
 *     dessiner(c, scene, S), ceQuiSeVoit(S), texte, debut, fin, parametres?: { valeurs, schema, appliquer(p) },
 *     explication?: [{ repere, texte }], large?: true, glisser?: { toucher, bouger, lacher } });
 *   S.t (ligne du temps), S.phase (temps libre), S.vu(nom), S.part(nom, durée) → 0..1 depuis ce moment.
 * Ce fichier ne dessine rien : la page dessine avec la craie (kit tableau.js) et les objets du lexique.
 */
(function () {
  'use strict';
  function BanqueAnim(o) {
    const { fr, bulle, protocole } = window.Tableau;
    const $ = id => document.getElementById(id);
    const btn = $('run'), fb = $('feedback'), canvas = $('canvas');
    const T = o.moments, TFIN = o.tfin;
    const S = { t: 0, phase: 0, running: false, pause: false, fait: false, jusqua: null, motif: '', emis: 0 };
    S.vu = nom => S.t >= T[nom] - 1e-6;
    S.part = (nom, d = 1) => Math.max(0, Math.min(1, (S.t - T[nom]) / d));
    const scene = window.OndesTableau.Scene(canvas, c => o.dessiner(c, scene, S), { large: o.large !== false });
    scene.avancer = dt => {
      if (S.pause || !(S.running || S.fait)) return false;
      S.phase += dt;
      if (!S.running) return !!o.vivant;                     // fini : la page peut continuer de bouger (corde qui vibre)
      S.t = Math.min(TFIN, S.t + dt);
      if (arreter()) return true;
      if (S.t >= TFIN) {
        S.running = false; S.fait = true; btn.textContent = 'Rejouer';
        bulle(fb, o.fin || 'Fini.', 'good'); pont.noter('finished'); pont.emettre();
      } else if (performance.now() - S.emis > 450) { S.emis = performance.now(); pont.emettre(); }
      return true;
    };
    function arreter() {
      if (S.jusqua == null || S.t < S.jusqua) return false;
      S.t = S.jusqua; S.jusqua = null; S.running = false; S.pause = true; btn.textContent = 'Reprendre';
      bulle(fb, 'Arrêt sur image : ' + (S.motif || 'instant choisi') + '.'); pont.noter('pause'); pont.emettre();
      return true;
    }
    function start() { S.jusqua = null; S.t = 0; S.phase = 0; S.running = true; S.pause = false; S.fait = false; btn.textContent = 'Pause'; scene.reecrire(); bulle(fb, o.debut || ''); pont.noter('start'); pont.emettre(); }
    function pause() { if (!S.running) return; S.jusqua = null; S.running = false; S.pause = true; btn.textContent = 'Reprendre'; bulle(fb, 'Arrêt sur image.'); pont.noter('pause'); pont.emettre(); }
    function resume() { if (!S.pause) return start(); S.pause = false; S.running = S.t < TFIN; S.fait = !S.running; btn.textContent = S.running ? 'Pause' : 'Rejouer'; pont.noter('resume'); pont.emettre(); }
    function reset() { S.t = 0; S.phase = 0; S.running = false; S.pause = false; S.fait = false; S.jusqua = null; btn.textContent = 'Lancer'; scene.reecrire(); bulle(fb, o.debut || ''); pont.noter('reset'); pont.emettre(); }
    function playUntil(p) {
      const nom = p.moment in T ? p.moment : null, cible = nom ? T[nom] : Number.isFinite(+p.time_s) ? +p.time_s : NaN;
      if (!Number.isFinite(cible)) return;
      if (S.t >= cible - 1e-3 && (S.running || S.pause || S.fait)) { S.t = Math.max(S.t, cible); scene.sale = true; pont.noter('play_until', { moment: nom }); pont.emettre(); return; }
      if (!(S.running || S.pause)) { S.t = 0; S.phase = 0; S.fait = false; scene.reecrire(); }
      S.jusqua = cible; S.motif = nom ? (o.motifs[nom] || nom) : '';
      S.running = true; S.pause = false; btn.textContent = 'Pause';
      pont.noter('play_until', { moment: nom }); pont.emettre();
    }
    /** Figé sur un instant (?depart=, set_time) : tout ce qui précède est écrit d'un coup. */
    function setTime(p) {
      const t = Math.max(0, Math.min(TFIN, +p.time_s || 0));
      S.t = t; S.phase = t; S.jusqua = null; S.running = false; S.pause = true; S.fait = false; btn.textContent = 'Reprendre';
      scene.ouvert = -1e9; scene.sale = true; pont.noter('set_time', { time_s: t }); pont.emettre();
    }
    btn.onclick = () => (S.running ? pause() : S.pause ? resume() : start());
    if (o.glisser) window.Tableau.glisser(canvas, o.glisser(scene, S, () => pont));
    if (o.explication) window.Tableau.explication({ principale: o.explication });
    const commandes = ['start', 'pause', 'resume', 'reset', 'play_until', 'set_time'].concat(o.parametres ? ['set_parameters'] : []);
    const schema = { play_until: { moment: Object.keys(T).join(' | ') + ' (se fige à cet instant)' }, set_time: { time_s: `0..${TFIN}` } };
    if (o.parametres) schema.set_parameters = o.parametres.schema;
    const config = { id: o.id, version: '1.0', title: o.titre, variants: [{ id: 'principale', label: o.titre }], commands: commandes, command_schema: schema };
    const pont = protocole({ id: o.id, commandes, config, texte: o.texte,
      etat: () => ({ simulation_status: S.running ? 'running' : S.pause ? 'paused' : (S.fait ? 'finished' : 'idle'), ce_qui_se_voit: o.ceQuiSeVoit(S),
        moments: { ...T }, time_s: +S.t.toFixed(2), ...(o.parametres ? { parameters: o.parametres.valeurs() } : {}) }),
      progression: () => (S.fait ? 1 : Math.min(1, S.t / TFIN)),
      executer: (cmd, p) => ({ start, pause, resume, reset, play_until: () => playUntil(p), set_time: () => setTime(p),
        set_parameters: () => { if (o.parametres) { o.parametres.appliquer(p); scene.sale = true; pont.noter('set_parameters', p); pont.emettre(); } } })[cmd]?.() });
    bulle(fb, o.debut || '');
    return { S, scene, pont, fr };
  }
  window.BanqueAnim = BanqueAnim;
})();
