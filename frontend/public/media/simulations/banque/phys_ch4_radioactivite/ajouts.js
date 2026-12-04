/*
 * Banque des visuels — radioactivité (phys_ch4_radioactivite, 04/12/2026) : ajouts LOCAUX aux pages de ce dossier.
 *
 * 1. Les particules peintes du cours (mêmes teintes que physics/radioactivite-tableau/desintegration.html) :
 *    proton rose, neutron gris-bleu, électron ⁰₋₁e bleu ciel, positon ⁰₊₁e jaune-orangé, particule α = grappe 2 p + 2 n.
 *    Le lexique partagé (shared/lexique/lexique.js) a le proton, le neutron, l'électron et le noyau, mais pas la
 *    particule α, le positon ni le rayonnement γ : ils sont dessinés ici (à verser au lexique, voir le rapport).
 * 2. Un petit moteur de temps commun (Lancer → Pause → Reprendre → Rejouer, moments, play_until, set_time,
 *    ?depart=, ?lecture=auto par le kit) : la craie s'écrit au rythme de S.t, une scène figée se redessine à l'identique.
 *
 * Chargé APRÈS tableau.js, commun.js (OndesTableau.Scene), exposants.js et noyaux.js du cours.
 */
(function () {
  'use strict';
  const T = window.Tableau;
  const TEINTES = {
    p: ['#fde2ef', '#f472b6', '#9d174d'], n: ['#e3ebf3', '#8fa3b8', '#3a4757'],
    e: ['#e0f2fe', '#60c8fa', '#0c4a6e'], pos: ['#fff7cc', '#fbbf24', '#a8520a'],
  };
  /** Sphère peinte : ombre douce, dégradé radial, reflet. */
  function sphere(ctx, x, y, r, t, alpha = 1) {
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + r * .22, y + r * .32, r, r * .9, 0, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r);
    g.addColorStop(0, t[0]); g.addColorStop(.5, t[1]); g.addColorStop(1, t[2]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    if (r > 3) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(x - r * .38, y - r * .42, r * .26, r * .16, -.6, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  const proton = (ctx, x, y, r = 8, a = 1) => sphere(ctx, x, y, r, TEINTES.p, a);
  const neutron = (ctx, x, y, r = 8, a = 1) => sphere(ctx, x, y, r, TEINTES.n, a);
  const electron = (ctx, x, y, r = 6, a = 1) => sphere(ctx, x, y, r, TEINTES.e, a);
  const positon = (ctx, x, y, r = 6, a = 1) => sphere(ctx, x, y, r, TEINTES.pos, a);
  /** Particule α : 2 protons + 2 neutrons serrés. */
  function alpha(ctx, x, y, r = 7, a = 1) {
    for (const [u, v, s] of [[-.55, -.55, 'p'], [.55, -.55, 'n'], [-.55, .55, 'n'], [.55, .55, 'p']]) sphere(ctx, x + u * r * 1.5, y + v * r * 1.5, r, TEINTES[s], a);
  }
  /** Noyau en grappe compacte de Z protons et N neutrons (positions en spirale de Fermat, mélange fixe). */
  function grappe(ctx, cx, cy, Z, N, r = 6, a = 1) {
    const n = Z + N, R = r * Math.sqrt(n) * 1.05, pts = [], rnd = T.graine(n * 7 + Z);
    for (let i = 0; i < n; i++) { const k = Math.sqrt((i + .5) / n) * R, th = i * 2.39996; pts.push([cx + k * Math.cos(th), cy + k * Math.sin(th)]); }
    const types = Array.from({ length: n }, (_, i) => (i < Z ? 'p' : 'n'));
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [types[i], types[j]] = [types[j], types[i]]; }
    for (let i = n - 1; i >= 0; i--) sphere(ctx, pts[i][0], pts[i][1], r, TEINTES[types[i]], a);
    return R + r;
  }
  /** Halo jaune doux (on allume ce qu'on compte, règle 16). */
  function allume(ctx, x, y, w, h, vive = false) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(250,204,21,${vive ? .22 : .12})`; ctx.shadowColor = '#facc15'; ctx.shadowBlur = vive ? 18 : 10;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, 8) : ctx.rect(x, y, w, h); ctx.fill(); ctx.restore();
  }
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lisse = u => { u = clamp(u); return u * u * (3 - 2 * u); };

  /**
   * Moteur : moteur({ id, titre, canvas, bouton, bulle, moments, motifs, fin, dessiner(c, S, scene), ceQuiSeVoit(S),
   *   texte, variantes, vue, parametres?, commandesEnPlus?, executerEnPlus?(cmd, p), schemaEnPlus?, explication? })
   * dessiner(c, S) : la craie est déjà prête (c.t = S.t, c.cur = 0) ; utiliser c.depuis(instant) pour placer l'écriture.
   */
  function moteur(o) {
    const S = { t: 0, running: false, pause: false, fait: false, jusqua: null, motif: '', emis: 0 };
    const M = o.moments, FIN = o.fin, btn = o.bouton, bul = o.bulle;
    const vu = nom => S.fait || S.t >= M[nom] - 1e-6;
    function dessin(c, scene) {
      scene.cadre(o.graine || 11);
      c.t = S.fait ? Infinity : S.t; c.cur = 0; c.complet = true; c.tip = null;
      o.dessiner(c, S, vu);
      c.fin();
      return !S.running;
    }
    const scene = window.OndesTableau.Scene(o.canvas, dessin);
    scene.avancer = dt => {
      if (!S.running) return false;
      S.t = Math.min(FIN, S.t + dt);
      if (S.jusqua != null && S.t >= S.jusqua && S.jusqua < FIN - 1e-6) {
        S.t = S.jusqua; S.jusqua = null; S.running = false; S.pause = true; btn.textContent = 'Reprendre';
        T.bulle(bul, 'Arrêt sur image : ' + (S.motif || 'instant choisi') + '.'); pont.noter('pause'); pont.emettre(); return true;
      }
      if (S.t >= FIN) {
        S.jusqua = null;
        S.running = false; S.fait = true; S.pause = false; btn.textContent = 'Rejouer';
        T.bulle(bul, o.conclusion || 'Fin.', 'good'); pont.noter('finished'); pont.emettre();
      } else if (performance.now() - S.emis > 450) { S.emis = performance.now(); pont.emettre(); }
      return true;
    };
    const etatSim = () => (S.running ? 'running' : S.pause ? 'paused' : S.fait ? 'finished' : 'idle');
    function start() { S.t = 0; S.jusqua = null; S.running = true; S.pause = false; S.fait = false; btn.textContent = 'Pause'; T.bulle(bul, 'Observe…'); pont.noter('start'); pont.emettre(); }
    function pause() { if (!S.running) return; S.running = false; S.pause = true; S.jusqua = null; btn.textContent = 'Reprendre'; T.bulle(bul, 'Arrêt sur image.'); scene.sale = true; pont.noter('pause'); pont.emettre(); }
    function resume() { if (S.running) return; if (S.fait || !S.pause) return start(); S.running = true; S.pause = false; btn.textContent = 'Pause'; pont.noter('resume'); pont.emettre(); }
    function reset() { S.t = 0; S.running = false; S.pause = false; S.fait = false; S.jusqua = null; btn.textContent = 'Lancer'; T.bulle(bul, o.accueil || 'Appuie sur Lancer.'); scene.sale = true; pont.noter('reset'); pont.emettre(); }
    function setTime(p) {
      const t = p.moment in M ? M[p.moment] : +p.time_s; if (!Number.isFinite(t)) return;
      S.t = clamp(t, 0, FIN); S.running = false; S.jusqua = null; S.fait = S.t >= FIN; S.pause = !S.fait; btn.textContent = S.fait ? 'Rejouer' : 'Reprendre';
      scene.sale = true; pont.noter('set_time', { time_s: S.t }); pont.emettre();
    }
    function playUntil(p) {
      const nom = p.moment in M ? p.moment : null, cible = nom ? M[nom] : +p.time_s;
      if (!Number.isFinite(cible)) return;
      if (S.fait || S.t >= cible - 1e-3 || !(S.running || S.pause)) { S.t = 0; S.fait = false; }
      S.jusqua = cible; S.motif = nom ? (o.motifs[nom] || nom) : ''; S.running = true; S.pause = false; btn.textContent = 'Pause';
      pont.noter('play_until', { moment: nom }); pont.emettre();
    }
    btn.onclick = () => (S.running ? pause() : S.pause ? resume() : start());
    const commandes = ['start', 'pause', 'resume', 'reset', 'set_time', 'play_until'].concat(o.commandesEnPlus || []);
    const config = { id: o.id, version: '1.0', title: o.titre, variants: o.variantes || [{ id: o.vue || 'defaut', label: o.vue || 'défaut' }], commands: commandes,
      command_schema: { play_until: { moment: Object.keys(M).join(' | ') + ' (rejoue et se fige à cet instant clé)' }, set_time: { moment: Object.keys(M).join(' | '), time_s: `0..${FIN}` }, ...(o.schemaEnPlus || {}) } };
    const pont = T.protocole({ id: o.id, commandes, config, texte: o.texte,
      etat: () => ({ simulation_status: etatSim(), variante: o.vue, ce_qui_se_voit: o.ceQuiSeVoit(S, vu), moments: { ...M }, time_s: +S.t.toFixed(2), parameters: o.parametres ? o.parametres() : {} }),
      progression: () => (S.fait ? 1 : clamp(S.t / FIN)),
      executer: (cmd, p) => ({ start, pause, resume, reset, set_time: () => setTime(p), play_until: () => playUntil(p) })[cmd]?.() ?? (o.executerEnPlus && o.executerEnPlus(cmd, p)) });
    if (o.explication) T.explication(o.explication);
    T.bulle(bul, o.accueil || 'Appuie sur Lancer.');
    return { S, scene, pont, vu, start, pause, reset };
  }

  window.BanqueRadio = { TEINTES, sphere, proton, neutron, electron, positon, alpha, grappe, allume, moteur, clamp, lisse };
})();
