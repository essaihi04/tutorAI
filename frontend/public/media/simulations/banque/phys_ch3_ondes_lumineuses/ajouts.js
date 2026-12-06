/*
 * Banque des visuels — ondes lumineuses (phys_ch3_ondes_lumineuses, 04/12/2026).
 * Les objets peints (laser, fente, écran, faisceau, éventail, figure de diffraction) sont dans le lexique commun
 * (Lexique.physique.lumiere, fiche docs/lexique-visuel/lumiere.md, versés le 5 décembre 2026).
 *
 * Ici : un petit moteur d'animation pas à pas commun aux pages de ce dossier (moments nommés, play_until, set_time,
 * ?depart=, ?lecture=auto par le kit, un seul bouton), sur la scène 760 × 420 de `OndesTableau.Scene`.
 */
(function () {
  'use strict';
  const { fr, bulle, protocole } = window.Tableau;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lisse = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  // Les objets peints de la lumière et leurs calculs sont dans le lexique commun (Lexique.physique.lumiere, versés le
  // 5 décembre 2026) : salle, laser, faisceau, fente, écran, éventail, figure, feuille, lueur.
  const Peint = window.Lexique.physique.lumiere, { rgb, css, sinc2, eclat } = Peint;
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  /** 6,5·10⁻³ */
  function sci(x, d = 1) {
    if (!(x > 0)) return '0';
    let e = Math.floor(Math.log10(x)), m = x / 10 ** e;
    if (+m.toFixed(d) >= 10) { e += 1; m /= 10; }
    return `${fr(m, d)}·10${String(e).split('').map(ch => SUP[ch]).join('')}`;
  }

  /* ── Moteur d'animation pas à pas ────────────────────────────────────────────────────────────── */
  /**
   * o : { id, titre, canvas, moments: [[nom, t, motif]…] (le dernier : 'fin'), dessiner(c, A), texte, ceQuiSeVoit(A),
   *       explication, parametres, schemaParametres, setParameters(p, A), avancer(dt, A), glisser, accueil, finMessage }
   * A : { S, M, FIN, vu(nom), ecrit(c, t0, fn), part(t0, duree), scene, pont, rafraichir() }
   */
  function Anim(o) {
    const $ = id => document.getElementById(id);
    const S = { t: 0, running: false, fait: false, jusqua: null, motif: '', emis: 0 };
    const M = {}; for (const [n, t] of o.moments) M[n] = t;
    const FIN = M.fin;
    const MOTIFS = {}; for (const [n, , m] of o.moments) MOTIFS[n] = m;
    const A = {
      S, M, FIN, MOTIFS, sci, fr, clamp, lisse,
      vu: n => S.fait || (n in M && S.t >= M[n] - 1e-6),
      part: (t0, d = 1) => (S.fait ? 1 : clamp((S.t - t0) / d)),
      /** Écrit fn à la craie au rythme de la scène, à partir de l'instant t0 (s) de la scène. */
      ecrit(c, t0, fn) {
        const t = c.t, cur = c.cur, comp = c.complet;
        c.t = S.fait ? Infinity : S.t; c.cur = t0;
        try { fn(); } finally { c.t = t; c.cur = cur; c.complet = comp; }
      },
      rafraichir() { scene.sale = true; },
    };
    const btn = $('run'), fb = $('feedback');
    const scene = window.OndesTableau.Scene(o.canvas, c => { scene.cadre(o.graine || 19); o.dessiner(c, A); return c.fin(); }, o.scene || {});
    A.scene = scene;
    scene.avancer = dt => {
      if (o.avancer) o.avancer(dt, A);
      if (!S.running) return !!A.anime;
      S.t = Math.min(FIN, S.t + dt);
      if (S.jusqua != null && S.t >= S.jusqua && S.jusqua < FIN) {
        S.t = S.jusqua; S.running = false; S.jusqua = null; btn.textContent = 'Reprendre';
        bulle(fb, 'Arrêt sur image : ' + (S.motif || `t = ${fr(S.t, 1)} s`) + '.'); pont.noter('pause', { time_s: +S.t.toFixed(2) }); pont.emettre();
        return true;
      }
      if (S.t >= FIN) { S.running = false; S.fait = true; btn.textContent = 'Rejouer'; bulle(fb, o.finMessage ? o.finMessage(A) : 'Fin : tout est écrit.', 'good'); pont.noter('finished'); pont.emettre(); }
      else if (performance.now() - S.emis > 500) { S.emis = performance.now(); pont.emettre(); }
      return true;
    };
    function phase() {
      if (S.fait) return 'fin, tout est écrit';
      let d = null; for (const [n, t, m] of o.moments) if (S.t >= t - 1e-6) d = [n, m];
      return d ? d[1] : (S.t > 0 ? 'la scène commence' : 'scène pas encore lancée');
    }
    function start() { S.jusqua = null; S.t = 0; S.running = true; S.fait = false; btn.textContent = 'Pause'; bulle(fb, o.accueil || 'Observe…'); if (o.auDebut) o.auDebut(A); pont.noter('start'); pont.emettre(); }
    function pause() { if (!S.running) return; S.running = false; S.jusqua = null; btn.textContent = 'Reprendre'; bulle(fb, 'Arrêt sur image.'); pont.noter('pause', { time_s: +S.t.toFixed(2) }); pont.emettre(); }
    function resume() { if (S.running) return; if (S.fait || S.t >= FIN) return start(); S.running = true; btn.textContent = 'Pause'; bulle(fb, 'Observe…'); pont.noter('resume'); pont.emettre(); }
    function reset() { S.t = 0; S.running = false; S.fait = false; S.jusqua = null; S.motif = ''; btn.textContent = o.bouton || 'Lancer'; if (o.auDebut) o.auDebut(A); bulle(fb, o.accueil || 'Lance la scène.'); scene.sale = true; pont.noter('reset'); pont.emettre(); }
    function playUntil(p) {
      const nom = p && p.moment in M ? p.moment : null, cible = nom ? M[nom] : +(p && p.time_s);
      if (!Number.isFinite(cible)) return;
      if (S.fait || S.t >= cible - 1e-4) { S.t = 0; if (o.auDebut) o.auDebut(A); }
      S.jusqua = Math.min(FIN, Math.max(.001, cible)); S.motif = nom ? MOTIFS[nom] : '';
      S.running = true; S.fait = false; btn.textContent = 'Pause'; bulle(fb, 'Observe…');
      pont.noter('play_until', { moment: nom, time_s: S.jusqua }); pont.emettre();
    }
    function setTime(p) {
      const t = +p.time_s; if (!Number.isFinite(t)) return;
      S.running = false; S.jusqua = null; S.t = clamp(t, 0, FIN); S.fait = S.t >= FIN;
      if (o.auTemps) o.auTemps(A);
      btn.textContent = S.fait ? 'Rejouer' : 'Reprendre'; scene.sale = true;
      bulle(fb, `Arrêt sur image : ${phase()}.`); pont.noter('set_time', { time_s: S.t }); pont.emettre();
    }
    A.start = start; A.pause = pause; A.reset = reset;
    btn.textContent = o.bouton || 'Lancer';
    btn.onclick = () => (S.running ? pause() : (S.t > 0 && !S.fait) ? resume() : start());
    if (o.explication) window.Tableau.explication(o.explication);
    const commandes = ['start', 'pause', 'resume', 'reset', 'play_until', 'set_time'].concat(o.setParameters ? ['set_parameters'] : []);
    const schema = { play_until: { moment: Object.keys(M).join(' | ') + ' (rejoue et se fige à cet instant)' }, set_time: { time_s: `0..${FIN}` } };
    if (o.schemaParametres) schema.set_parameters = o.schemaParametres;
    const config = { id: o.id, version: '1.0', title: o.titre, variants: [{ id: o.vue || 'principale', label: o.vue || 'principale' }], commands: commandes, command_schema: schema };
    const pont = protocole({
      id: o.id, commandes, config, texte: o.texte,
      etat: () => ({ simulation_status: S.running ? 'running' : S.fait ? 'finished' : S.t > 0 ? 'paused' : 'idle', time_s: +S.t.toFixed(2), moments: { ...M },
        phase: phase(), ce_qui_se_voit: (o.ceQuiSeVoit ? o.ceQuiSeVoit(A) + ' ' : '') + `Phase : ${phase()}.`, parameters: o.parametres ? o.parametres(A) : {} }),
      progression: () => (S.fait ? 1 : clamp(S.t / FIN)),
      executer: (cmd, p) => ({ start, pause, resume, reset, play_until: () => playUntil(p), set_time: () => setTime(p),
        set_parameters: () => o.setParameters && o.setParameters(p || {}, A) })[cmd]?.(),
    });
    A.pont = pont;
    bulle(fb, o.accueil || 'Lance la scène.');
    if (o.glisser) window.Tableau.glisser(o.canvas, o.glisser(A));
    return A;
  }

  window.BanqueOL = { Peint, Anim, rgb, css, sinc2, eclat, sci, clamp, lisse };
})();
