/*
 * Petit moteur de déroulé des pages de la banque du cours « Transformations lentes et transformations rapides »
 * (banque des visuels du tuteur, 4 décembre 2026). Local à ce dossier : il ne modifie rien de partagé.
 * Repris du moteur des pages du cours (chimie/transformations-lentes-rapides-tableau/*.html, « Moteur ») en plus court :
 *
 *   const M = BanqueEtapes({
 *     id, titre, vues: ['a', 'b'], titres: { a: '…' },
 *     etapes: vue => [{ nom, anim (s), motif, bulle }],      // une étape = son animation, puis ce que la craie écrit
 *     dessiner: (c, M) => { … M.etape(c, 'nom', () => c.texte(…)) … },
 *     voir: M => 'ce qui se voit', texte: 'page_text', explications: { vue: [{ repere, texte }] },
 *     depart: M => 'bulle au départ', fin: M => 'bulle à la fin',
 *     commandes: [...] (option), executer: (cmd, p, M) => bool (option, commandes en plus),
 *     params: M => ({}) (option), avancer: dt => bool (option : animation hors déroulé, ex. une poignée)
 *   });
 *   M.lancer();
 *
 * M.p(nom) : avancement 0 → 1 de l'animation de l'étape ; M.vu(nom) : l'étape est finie ; M.commence(nom).
 * M.etape(c, nom, fn) : ce que fn écrit à la craie s'écrit à partir de la fin de l'animation de l'étape.
 * Les durées d'écriture sont mesurées au dessin : le moment `nom` = fin de son écriture (+ une respiration).
 * Commandes : start, pause, resume, reset, set_time, play_until {moment}. `?lecture=auto` : le kit lance puis joue jusqu'à `fin`.
 */
(function () {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ECRITURE = 2.5, V = 1.7, T0 = .6, SOUFFLE = 1.4;
  window.BanqueEtapes = function (o) {
    const { bulle, protocole, fr } = window.Tableau;
    const $ = id => document.getElementById(id);
    const q = new URLSearchParams(location.search);
    const S = { vue: o.vues.includes(q.get('vue')) ? q.get('vue') : o.vues[0], t: 0, running: false, pause: false, fait: false, jusqua: null, motif: '', dit: '', emis: 0, mesure: false };
    const HOLD = {};
    let TL = { ev: [], M: { fin: 1 } };
    function construire() {
      let s = T0; const ev = [];
      for (const e of o.etapes(S.vue)) {
        const anim = e.anim || 0, d = { ...e, anim, debut: s, ecrit: s + anim };
        d.fin = d.ecrit + (HOLD[e.nom] ?? 1.2) + SOUFFLE;
        s = d.fin; ev.push(d);
      }
      const mom = {}; for (const e of ev) mom[e.nom] = e.fin; mom.fin = s + .4;
      TL = { ev, M: mom };
    }
    const ev = nom => TL.ev.find(e => e.nom === nom);
    const M = {
      S, ev, moments: () => TL.M,
      p(nom) { const e = ev(nom); if (!e) return 0; return e.anim > 0 ? clamp((S.t - e.debut) / e.anim, 0, 1) : (S.t >= e.debut - 1e-6 ? 1 : 0); },
      commence(nom) { const e = ev(nom); return !!e && S.t > e.debut + 1e-6; },
      vu(nom) { if (nom === 'fin') return S.t >= TL.M.fin - 1e-6; const e = ev(nom); return !!e && S.t >= e.fin - 1e-6; },
      etape(c, nom, fn) {
        const e = ev(nom); if (!e) return;
        const t = c.t, cur = c.cur, comp = c.complet, w0 = e.ecrit;
        c.t = S.t > 1e5 ? 1e9 : w0 + (S.t - w0) * V; c.cur = w0;
        try { fn(); } finally { if (S.mesure) HOLD[nom] = (c.cur - w0) / V; c.t = t; c.cur = cur; if (!S.running) c.complet = comp; }
      },
    };
    const scene = window.OndesTableau.Scene($('canvas'), c => o.dessiner(c, M), o.scene || { ajuster: true, complet: f => { const t = S.t; S.t = 1e6; try { f(); } finally { S.t = t; } } });
    const cadreBase = scene.cadre;
    scene.cadre = function (g) { const k = cadreBase.call(scene, g); if (Number.isFinite(k.t)) k.t *= ECRITURE; return k; };
    M.scene = scene;
    function calculer() {
      construire();
      const t = S.t, r = S.running; S.t = 1e6; S.running = false; S.mesure = true;
      try { o.dessiner(scene.craie, M); } catch (e) { console.warn('[banque] mesure', e); } finally { S.t = t; S.running = r; S.mesure = false; }
      construire(); scene.sale = true;
    }
    const dire = (texte, kind = '') => { S.dit = texte; bulle($('feedback'), texte, kind); };
    const etiquette = () => { $('run').textContent = S.running ? 'Pause' : S.pause ? 'Reprendre' : S.fait ? 'Rejouer' : 'Lancer'; };
    let pont = null;
    const emettre = () => pont && pont.emettre();
    const noter = (a, d) => pont && pont.noter(a, d);
    scene.avancer = dt => {
      const autre = o.avancer ? o.avancer(dt, M) : false;
      if (!S.running) return !!autre;
      const avant = S.t; S.t += dt;
      for (const e of TL.ev) if (avant < e.debut && S.t >= e.debut && e.bulle) dire(e.bulle);
      if (S.jusqua != null && S.t >= S.jusqua) {
        S.t = S.jusqua; S.jusqua = null; S.running = false;
        if (S.t >= TL.M.fin - 1e-6) { finir(); return true; }
        S.pause = true; etiquette(); dire('Arrêt sur image : ' + (S.motif || `t = ${fr(S.t, 1)} s`) + '.');
        noter('pause', { time_s: +S.t.toFixed(2) }); emettre(); return true;
      }
      if (S.t >= TL.M.fin) { S.t = TL.M.fin; finir(); return true; }
      if (performance.now() - S.emis > 500) { S.emis = performance.now(); emettre(); }
      return true;
    };
    function finir() { S.running = false; S.fait = true; S.pause = false; S.jusqua = null; etiquette(); dire(o.fin(M), 'good'); noter('finished'); emettre(); }
    function start() { S.t = 0; S.jusqua = null; S.motif = ''; S.running = true; S.pause = false; S.fait = false; etiquette(); dire(o.depart(M)); noter('start'); emettre(); }
    function pause() { if (!S.running) return; S.running = false; S.pause = true; S.jusqua = null; etiquette(); dire('Arrêt sur image.'); noter('pause', { time_s: +S.t.toFixed(2) }); emettre(); }
    function resume() { if (S.running) return; if (!S.pause) return start(); S.running = true; S.pause = false; etiquette(); dire('Ça repart…'); noter('resume'); emettre(); }
    function reset() { S.t = 0; S.running = false; S.pause = false; S.fait = false; S.jusqua = null; etiquette(); scene.reecrire(); dire(o.accueil || 'Appuie sur Lancer.'); noter('reset'); emettre(); }
    function setTime(p) {
      const t = +p.time_s; if (!Number.isFinite(t)) return;
      S.running = false; S.jusqua = null; S.t = clamp(t, 0, TL.M.fin); S.fait = S.t >= TL.M.fin - 1e-6; S.pause = !S.fait && S.t > 0;
      etiquette(); scene.sale = true; dire(`Arrêt sur image : t = ${fr(S.t, 1)} s.`); noter('set_time', { time_s: S.t }); emettre();
    }
    function playUntil(p) {
      const noms = TL.ev.map(e => e.nom).concat('fin');
      const nom = noms.includes(p.moment) ? p.moment : null, cible = nom ? TL.M[nom] : +p.time_s;
      if (!Number.isFinite(cible)) { dire(`Moment inconnu : ${p.moment}.`, 'bad'); emettre(); return; }
      if (S.fait || S.t >= cible - 1e-3) { S.t = 0; S.fait = false; }
      S.jusqua = clamp(cible, .01, TL.M.fin); S.motif = nom ? ((ev(nom) || {}).motif || nom) : ''; S.running = true; S.pause = false; etiquette(); dire('Observe…');
      noter('play_until', { moment: nom, time_s: S.jusqua }); emettre();
    }
    Object.assign(M, { calculer, dire, start, pause, resume, reset, setTime, playUntil, emettre, noter, etiquette });
    $('run').onclick = () => (S.running ? pause() : S.pause ? resume() : start());
    M.lancer = () => {
      calculer();
      if (o.explications) window.Tableau.explication(o.explications);
      const commandes = ['start', 'pause', 'resume', 'reset', 'set_time', 'play_until'].concat(o.commandes || []);
      const listeMoments = o.vues.map(v => `${o.vues.length > 1 ? v + ' : ' : ''}${o.etapes(v).map(e => e.nom).concat('fin').join(' | ')}`).join(' ; ');
      const config = { id: o.id, version: '1.0', title: o.titre, variants: o.vues.map(id => ({ id, label: (o.titres || {})[id] || id })), commands: commandes,
        command_schema: { ...(o.schema || {}), set_time: { time_s: '0..fin (s)' }, play_until: { moment: listeMoments } } };
      pont = protocole({ id: o.id, commandes, config, texte: o.texte,
        etat: () => ({ simulation_status: S.running ? 'running' : S.fait ? 'finished' : S.pause ? 'paused' : 'idle', current_variant: S.vue,
          ce_qui_se_voit: o.voir(M) + (S.dit ? ` La bulle dit : « ${S.dit} »` : ''), time_s: +S.t.toFixed(2),
          parameters: o.params ? o.params(M) : { vue: S.vue },
          moments: Object.fromEntries(Object.entries(TL.M).map(([k, v]) => [k, +v.toFixed(2)])) }),
        progression: () => (S.fait ? 1 : clamp(S.t / TL.M.fin, 0, 1)),
        executer: (cmd, p) => {
          if (o.executer && o.executer(cmd, p || {}, M)) return;
          ({ start, pause, resume, reset, set_time: () => setTime(p || {}), play_until: () => playUntil(p || {}) })[cmd]?.();
        } });
      M.pont = pont;
      etiquette(); dire(o.accueil || 'Appuie sur Lancer.');
    };
    return M;
  };
})();
