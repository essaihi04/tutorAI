/*
 * Banque du mode libre — physique (5 décembre 2026, docs/banque-index.md).
 *
 * Croquis légendés et simulations à manipuler que le tuteur du mode libre montre quand l'élève n'a pas compris la scène
 * du cours : une autre approche de la même notion. Chaque page déclare ses vues (?vue=…) :
 *
 *   BanquePhysique.page({ id, titre, defaut, vues: { nom: {
 *     label, texte,                          // titre court, et ce que le tuteur doit savoir (page_text)
 *     dessiner(c, B),                        // dessin à la craie, dans le cadre virtuel 760 × 420 (scène de ondes-tableau)
 *     voir(B) → texte,                       // ce qui se voit (ce_qui_se_voit), écrit d'après B.vu(moment)
 *     explication: [{ repere, texte }],      // script d'explication (repère pointé → phrase)
 *     params, regler(p, B), schema,          // réglages (set_parameters) et leur domaine
 *     toucher(x, y, B) → id | null, bouger(id, x, y, B),   // poignées glissées par l'élève (coordonnées du dessin)
 *     anime: true,                           // la scène bouge sans cesse (B.temps, en s) : redessinée à chaque image
 *     consigne,                              // la phrase de la bulle au départ
 *   } } })
 *
 * Écriture en direct : ce que dessiner() trace à la craie s'écrit dans l'ordre des appels, comme au tableau ;
 * B.marque('nom') pose un moment (la partie écrite jusque-là) ; `play_until {moment}` s'y fige, `?depart=nom` s'y ouvre.
 * Ouverte seule, la page montre la figure entière (bouton « Rejouer » pour la réécrire) ; `?lecture=auto` (la banque)
 * la fait s'écrire d'elle-même. Les poignées montrent tout de suite la figure entière, recalculée.
 */
(function () {
  'use strict';
  const T = window.Tableau;
  const { fr, bulle, protocole } = T;
  /** 2,50 → 2,5 ; 8,00 → 8 */
  const fx = (v, d = 2) => fr(v, d).replace(/(,\d*?)0+$/, '$1').replace(/,$/, '');
  /** 7,58·10¹⁰ : écriture scientifique avec exposants (exposants.js les écrit petits et relevés). */
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  function sci(v, d = 2) {
    if (!Number.isFinite(v) || v === 0) return fr(v, d);
    let e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e;
    if (Math.abs(+m.toFixed(d)) >= 10) { m /= 10; e += 1; }
    return `${fr(m, d)}·10${String(e).split('').map(ch => SUP[ch]).join('')}`;
  }

  function page(def) {
    const $ = id => document.getElementById(id);
    const q = new URLSearchParams(location.search);
    const nomVue = def.vues[q.get('vue')] ? q.get('vue') : def.defaut;
    const V = def.vues[nomVue];
    const auto = q.get('lecture') === 'auto' || !!q.get('depart');
    // montre : la figure entière (ouverture seule, ou après une poignée) ; sinon elle s'écrit jusqu'à S.t (s)
    const S = { t: 0, running: false, fait: !auto, montre: !auto, jusqua: null, motif: '', emis: 0, total: 0, moments: {}, debut: performance.now() };
    const B = {
      vue: nomVue, S, p: Object.assign({}, V.params || {}), c: null, temps: 0, mom: {},
      /** Pose un moment : la partie déjà écrite (instant de la craie). */
      marque(nom) { if (B.c) B.mom[nom] = B.c.duree(); },
      /** Ce moment est-il passé (déjà écrit) ? */
      vu(nom) { return S.montre || S.fait || (nom in S.moments && S.t >= S.moments[nom] - 1e-6); },
      /** Objet peint (contexte brut) : il paraît quand la craie arrive à cet endroit du dessin, puis une courte pause. */
      peint(fn, d = .3) {
        const c = B.c, arrive = !Number.isFinite(c.t) || c.t >= c.cur;
        if (arrive) c.direct(() => fn(c.ctx)); else c.complet = false;
        c.pause(d);
      },
    };
    const canvas = $('canvas');
    const scene = window.OndesTableau.Scene(canvas, (c) => {
      if (!scene.mesurant) scene.ouvert = performance.now() - ((S.montre || S.fait) ? 1e9 : S.t * 1000);
      scene.cadre(def.graine || 13);
      B.c = c; B.mom = {}; B.scene = scene;
      V.dessiner(c, B);
      if (!scene.mesurant) { S.total = c.duree(); S.moments = { ...B.mom, fin: S.total }; }
      return c.fin();
    });
    B.scene = scene;
    const MOTIFS = () => Object.fromEntries(Object.keys(S.moments).map(k => [k, k.replace(/_/g, ' ')]));
    const run = $('run'), fb = $('feedback');
    const libelle = () => { run.textContent = S.running ? 'Pause' : (S.fait || S.montre) ? 'Rejouer' : S.t > 0 ? 'Reprendre' : 'Lancer'; };
    scene.avancer = (dt) => {
      B.temps = (performance.now() - S.debut) / 1000;
      if (!S.running) return !!V.anime;
      S.t += dt;
      if (S.jusqua != null && S.t >= S.jusqua) {
        S.t = S.jusqua; S.jusqua = null; S.running = false; libelle();
        bulle(fb, 'Arrêt sur image : ' + (S.motif || 'instant choisi') + '.'); pont.noter('pause'); pont.emettre();
        return true;
      }
      if (S.total > 0 && S.t >= S.total) {
        S.t = S.total; S.running = false; S.fait = true; libelle();
        bulle(fb, V.fin || 'La figure est complète : lis-la.', 'good'); pont.emettre();
        return true;
      }
      if (performance.now() - S.emis > 500) { S.emis = performance.now(); pont.emettre(); }
      return true;
    };
    const redessiner = () => { scene.sale = true; };
    function start() { S.montre = false; S.fait = false; S.jusqua = null; S.t = 0; S.running = true; libelle(); bulle(fb, V.consigne || 'Regarde la figure se dessiner.'); pont.noter('start'); pont.emettre(); redessiner(); }
    function pause() { if (!S.running) return; S.running = false; S.jusqua = null; libelle(); bulle(fb, 'Arrêt sur image.'); pont.noter('pause'); pont.emettre(); }
    function resume() { if (S.running) return; if (S.fait || S.montre) return start(); S.running = true; libelle(); pont.noter('resume'); pont.emettre(); }
    function reset() { start(); }
    function setTime(p) {
      const t = +p.time_s; if (!Number.isFinite(t)) return;
      S.montre = false; S.running = false; S.jusqua = null; S.t = Math.max(0, Math.min(S.total || t, t)); S.fait = S.total > 0 && S.t >= S.total;
      libelle(); redessiner(); pont.emettre();
    }
    function playUntil(p) {
      const nom = p.moment in S.moments ? p.moment : null, cible = nom ? S.moments[nom] : +p.time_s;
      if (!Number.isFinite(cible)) return;
      if (S.montre || S.fait || S.t >= cible - 1e-3) { S.t = 0; S.montre = false; S.fait = false; }
      S.jusqua = Math.max(0.01, cible); S.motif = nom ? MOTIFS()[nom] : ''; S.running = true; libelle(); redessiner();
      pont.noter('play_until', { moment: nom }); pont.emettre();
    }
    function setParameters(p) {
      if (!V.regler) return;
      V.regler(p || {}, B); S.montre = true; S.running = false; S.fait = true; S.jusqua = null; libelle(); redessiner();
      bulle(fb, V.apres ? V.apres(B) : 'Réglage changé.'); pont.noter('set_parameters', { ...B.p }); pont.emettre();
    }
    run.onclick = () => (S.running ? pause() : (S.t > 0 && !S.fait && !S.montre) ? resume() : start());
    if (V.toucher) {
      T.glisser(canvas, {
        toucher: (px, py) => { const [x, y] = scene.local(px, py); return V.toucher(x, y, B); },
        bouger: (id, px, py) => { const [x, y] = scene.local(px, py); V.bouger(id, x, y, B); S.montre = true; S.running = false; S.fait = true; S.jusqua = null; libelle(); redessiner(); },
        lacher: () => { if (V.apres) bulle(fb, V.apres(B)); pont.noter('set_parameters', { ...B.p }); pont.emettre(); },
      });
    }
    if (V.explication) T.explication({ [nomVue]: V.explication });
    const commandes = ['start', 'pause', 'resume', 'reset', 'set_time', 'play_until'].concat(V.regler ? ['set_parameters'] : []);
    const config = { id: def.id + '_' + nomVue, version: '1.0', title: def.titre + ' — ' + V.label,
      variants: Object.entries(def.vues).map(([id, v]) => ({ id, label: v.label })), commands: commandes,
      command_schema: Object.assign({ play_until: { moment: '(voir moments de l’état) — rejoue et se fige à cet instant' } }, V.regler ? { set_parameters: V.schema || {} } : {}) };
    const pont = protocole({ id: config.id, commandes, config, texte: V.texte,
      etat: () => ({
        simulation_status: S.running ? 'running' : (S.fait || S.montre) ? 'finished' : (S.t > 0 ? 'paused' : 'idle'),
        current_variant: nomVue, moments: { ...S.moments }, parameters: { ...B.p }, time_s: +S.t.toFixed(2),
        ce_qui_se_voit: (S.running || (!S.fait && !S.montre) ? 'Figure en cours d’écriture. ' : '') + (V.voir ? V.voir(B) : ''),
      }),
      progression: () => (S.montre || S.fait ? 1 : S.total ? S.t / S.total : 0),
      executer: (cmd, p) => ({ start, pause, resume, reset, set_time: () => setTime(p), set_parameters: () => setParameters(p), play_until: () => playUntil(p) })[cmd]?.() });
    libelle();
    bulle(fb, V.consigne || '');
    return { B, S, scene, pont };
  }

  /** Un repère gradué simple, à la craie : origine (x0, y0), longueurs en px, graduations [[valeur, libellé]]. */
  function axes(c, o) {
    const { x0, y0, lx, ly } = o, coul = o.couleur || 'faible';
    c.fleche(x0, y0, x0 + lx, y0, { couleur: coul, largeur: 1.8 });
    if (ly) c.fleche(x0, y0 + (o.bas || 0), x0, y0 - ly, { couleur: coul, largeur: 1.8 });
    if (o.nomX) c.texte(o.nomX, x0 + lx, y0 + (o.decalNomX ?? 26), { couleur: o.couleurNoms || 'blanc', taille: o.tailleNoms || 17, align: 'right' });
    if (o.nomY) c.texte(o.nomY, x0 + 8, y0 - ly + 4, { couleur: o.couleurNoms || 'blanc', taille: o.tailleNoms || 17 });
    for (const [px, lib] of o.gradX || []) { c.ligne(px, y0 - 4, px, y0 + 4, { couleur: coul, largeur: 1.3, duree: .03 }); if (lib != null) c.texte(lib, px, y0 + 20, { couleur: 'faible', taille: 15, align: 'center', duree: .1 }); }
    for (const [py, lib] of o.gradY || []) { c.ligne(x0 - 4, py, x0 + 4, py, { couleur: coul, largeur: 1.3, duree: .03 }); if (lib != null) c.texte(lib, x0 - 8, py + 5, { couleur: 'faible', taille: 15, align: 'right', duree: .1 }); }
    return c;
  }
  /** Pointillé à la craie (segments courts). */
  function pointille(c, x1, y1, x2, y2, o = {}) {
    const L = Math.hypot(x2 - x1, y2 - y1), pas = o.pas || 9, n = Math.max(1, Math.floor(L / pas));
    for (let i = 0; i < n; i += 2) {
      const a = i / n, b = Math.min(1, (i + 1) / n);
      c.ligne(x1 + (x2 - x1) * a, y1 + (y2 - y1) * a, x1 + (x2 - x1) * b, y1 + (y2 - y1) * b, { couleur: o.couleur || 'faible', largeur: o.largeur || 1.4, duree: .015, tremble: .2 });
    }
    return c;
  }
  /** Encadré de résultat (vert, fond vert léger) autour d'un texte déjà placé. */
  function resultat(c, s, x, y, o = {}) {
    const t = o.taille || 21, w = c.largeurTexte(s, t) * 1.06 + 24, h = (s.includes('⟦') ? 2 : 1.2) * t + 14;
    const x0 = o.align === 'center' ? x - w / 2 : x - 11;
    const arrive = !Number.isFinite(c.t) || c.t >= c.cur;   // le fond du cadre ne paraît qu'avec son trait (le kit le peint d'avance)
    c.rect(x0, y - t - (s.includes('⟦') ? t * .55 : 0) - 4, w, h, arrive ? { couleur: 'vert', largeur: 2, fond: 'vert', fondAlpha: .1, duree: .25 } : { couleur: 'vert', largeur: 2, duree: .25 });
    c.texte(s, o.align === 'center' ? x : x, y, { couleur: 'vert', taille: t, align: o.align });
    return c;
  }

  window.BanquePhysique = { page, axes, pointille, resultat, fx, sci };
})();
