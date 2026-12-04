/*
 * Banque des visuels — cours « phys_ch1_waves_exemple » (04/12/2026).
 * Ajouts LOCAUX, signalés dans le rapport (à verser dans le lexique s'ils reviennent ailleurs) :
 *   - BanqueOndes.hautParleur(ctx, x, y, sens) : le haut-parleur peint, copié mot pour mot de
 *     physics/ondes-tableau/national.html (peindreHP) — il n'est pas encore dans shared/lexique/lexique-physique.js ;
 *   - BanqueOndes.paroi(ctx, x, yHaut, yBas) : une paroi rocheuse (falaise) peinte, qui renvoie l'écho ;
 *   - BanqueOndes.anim({...}) : petit moteur commun aux pages de ce dossier (une horloge t en secondes de scène,
 *     un bouton Lancer → Pause → Reprendre → Rejouer, les moments clés, play_until, set_time, ?depart, ?lecture=auto
 *     par le kit). La peinture des objets vient du lexique (Lexique.physique.ondes) ; la scène de commun.js des ondes.
 */
(function () {
  'use strict';
  const O = () => window.Lexique.physique.ondes;

  function hautParleur(ctx, x, y, sens = 1, k = 1.3) {
    const P = O();
    ctx.save(); ctx.translate(x, y); ctx.scale(sens * k, k);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; P.rr(ctx, -14, -15, 22, 34, 4); ctx.fill();
    ctx.fillStyle = P.lin(ctx, 0, -16, 0, 16, [[0, '#6b7280'], [.5, '#374151'], [1, '#111827']]); P.rr(ctx, -18, -18, 20, 36, 4); ctx.fill();
    ctx.fillStyle = P.lin(ctx, 2, 0, 16, 0, [[0, '#9ca3af'], [1, '#374151']]);
    ctx.beginPath(); ctx.moveTo(2, -9); ctx.lineTo(16, -18); ctx.lineTo(16, 18); ctx.lineTo(2, 9); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /** Falaise : bloc de roche ombré (dégradé, strates, ombre portée), face gauche verticale en x. */
  function paroi(ctx, x, yHaut, yBas, w = 46) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x + 6, yHaut + 8, w, yBas - yHaut);
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, '#d6c3a0'); g.addColorStop(.25, '#a88a62'); g.addColorStop(1, '#5b4630');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x, yHaut + 6); ctx.lineTo(x + w * .4, yHaut); ctx.lineTo(x + w, yHaut + 4); ctx.lineTo(x + w, yBas); ctx.lineTo(x, yBas); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,20,.45)'; ctx.lineWidth = 1;
    for (let yy = yHaut + 18; yy < yBas - 4; yy += 17) { ctx.beginPath(); ctx.moveTo(x + 2, yy); ctx.quadraticCurveTo(x + w / 2, yy + 4, x + w - 2, yy - 2); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,245,220,.35)'; ctx.fillRect(x, yHaut + 6, 2.5, yBas - yHaut - 6);
    ctx.restore();
  }

  /**
   * Moteur d'animation pas à pas (temps de scène t en secondes, 0 → duree).
   * o = { id, titre, canvas, bouton, bulle, duree, dessiner(c, t, ctx), moments() → {nom: t}, motifs {nom: phrase},
   *       ceQuiSeVoit(t), texte, parametres?() , setParameters?(p), schema?, explication?, toucher/bouger (glisser) }
   */
  function anim(o) {
    const { fr, bulle, protocole } = window.Tableau;
    const D = () => (typeof o.duree === 'function' ? o.duree() : o.duree);
    const S = { t: 0, running: false, pause: false, jusqua: null, fait: false, emis: 0, motif: '', apparu: {} };
    const btn = o.bouton, bul = o.bulle;
    const ouvert = () => (performance.now() - scene.ouvert) / 1000;
    /** Un élément qui paraît quand `cond` devient vraie : il s'écrit à la craie à partir de cet instant. */
    function quand(c, cle, cond, fn) {
      if (!cond) { delete S.apparu[cle]; return; }
      if (scene.mesurant) { fn(c); return; }
      if (S.apparu[cle] == null) S.apparu[cle] = ouvert();
      c.depuis(S.apparu[cle]); fn(c);
    }
    const scene = window.OndesTableau.Scene(o.canvas, c => { scene.cadre(5); o.dessiner(c, S.t, { quand, S, scene }); return c.fin(); }, { large: true });
    const moments = () => { const m = o.moments(); for (const k in m) m[k] = +(+m[k]).toFixed(3); return m; };
    const libelle = () => { btn.textContent = S.running ? 'Pause' : S.pause ? 'Reprendre' : S.fait ? 'Rejouer' : 'Lancer'; };
    scene.avancer = dt => {
      if (!S.running) return false;
      S.t = Math.min(D(), S.t + dt);
      if (S.jusqua != null && S.t >= S.jusqua) {
        S.t = S.jusqua; S.jusqua = null; S.running = false; S.pause = S.t < D(); S.fait = !S.pause; libelle();
        bulle(bul, 'Arrêt sur image : ' + (S.motif || 'instant choisi') + '.'); pont.noter('pause'); pont.emettre(); return true;
      }
      if (S.t >= D()) { S.running = false; S.pause = false; S.fait = true; libelle(); bulle(bul, o.finTexte || 'Fin : tout est écrit.', 'good'); pont.emettre(); }
      else if (performance.now() - S.emis > 500) { S.emis = performance.now(); pont.emettre(); }
      return true;
    };
    function start() { S.t = 0; S.apparu = {}; S.jusqua = null; S.running = true; S.pause = false; S.fait = false; libelle(); scene.sale = true; bulle(bul, o.departTexte || 'Regarde…'); pont.noter('start'); pont.emettre(); }
    function pause() { if (!S.running) return; S.jusqua = null; S.running = false; S.pause = true; libelle(); bulle(bul, 'Arrêt sur image.'); pont.noter('pause'); pont.emettre(); }
    function resume() { if (S.running) return; if (!S.pause) return start(); S.running = true; S.pause = false; libelle(); pont.noter('resume'); pont.emettre(); }
    function setTime(p) {
      const t = Math.max(0, Math.min(D(), +p.time_s)); if (!Number.isFinite(t)) return;
      S.t = t; S.apparu = {}; S.jusqua = null; S.running = false; S.pause = t < D(); S.fait = t >= D(); libelle(); scene.sale = true; pont.emettre();
    }
    function playUntil(p) {
      const M = moments(), nom = p.moment in M ? p.moment : null, cible = nom ? M[nom] : +p.time_s;
      if (!Number.isFinite(cible)) return;
      if (!(S.running || S.pause) || S.t >= cible - 1e-3) { S.t = 0; S.apparu = {}; S.fait = false; }
      S.jusqua = Math.min(cible, D()); S.motif = nom ? (o.motifs[nom] || nom) : `t = ${fr(cible, 1)} s`;
      S.running = true; S.pause = false; libelle(); scene.sale = true; pont.noter('play_until', { moment: nom, time_s: cible }); pont.emettre();
    }
    function reset() {
      S.t = 0; S.apparu = {}; S.running = false; S.pause = false; S.fait = false; S.jusqua = null; libelle(); scene.sale = true; bulle(bul, o.attenteTexte || 'Appuie sur Lancer.'); pont.emettre();
    }
    function setParameters(p) { if (o.setParameters) { o.setParameters(p); reset(); pont.noter('set_parameters', p); pont.emettre(); } }
    btn.onclick = () => (S.running ? pause() : S.pause ? resume() : start());
    if (o.toucher) window.Tableau.glisser(o.canvas, {
      toucher: (px, py) => { const [x, y] = scene.local(px, py); return o.toucher(x, y); },
      bouger: (id, px, py) => { const [x, y] = scene.local(px, py); o.bouger(id, x, y); reset(); },
      lacher: () => { if (o.lacher) bulle(bul, o.lacher()); },
    });
    const commandes = ['start', 'pause', 'resume', 'reset', 'play_until', 'set_time'].concat(o.setParameters ? ['set_parameters'] : []);
    const schema = { play_until: { moment: Object.keys(o.motifs).join(' | ') + ' (rejoue et se fige à cet instant clé)' }, set_time: { time_s: `0..${D()}` } };
    if (o.schema) Object.assign(schema, o.schema);
    const config = { id: o.id, version: '1.0', title: o.titre, variants: [{ id: o.vue || 'defaut', label: o.vue || 'défaut' }], commands: commandes, command_schema: schema };
    const pont = protocole({ id: o.id, commandes, config, texte: o.texte,
      etat: () => ({ simulation_status: S.running ? 'running' : S.pause ? 'paused' : S.fait ? 'finished' : 'idle', t_s: +S.t.toFixed(2),
        ce_qui_se_voit: o.ceQuiSeVoit(S.t), moments: moments(), parameters: o.parametres ? o.parametres() : {} }),
      progression: () => S.t / D(),
      executer: (cmd, p) => ({ start, pause, resume, reset, play_until: () => playUntil(p), set_time: () => setTime(p), set_parameters: () => setParameters(p) })[cmd]?.() });
    if (o.explication) window.Tableau.explication(o.explication);
    libelle(); bulle(bul, o.attenteTexte || 'Appuie sur Lancer.');
    return { S, scene, pont, reset };
  }

  window.BanqueOndes = { hautParleur, paroi, anim };
})();
