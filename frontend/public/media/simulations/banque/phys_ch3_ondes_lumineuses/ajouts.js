/*
 * Banque des visuels — ondes lumineuses (phys_ch3_ondes_lumineuses, 04/12/2026) : ce qui manque au lexique partagé.
 *
 * Le lexique (`shared/lexique/lexique-physique.js`, fiche docs/lexique-visuel/lumiere.md) ne donne pour la lumière que la
 * couleur d'une radiation (`Lexique.physique.lumiere.couleurDe / rgbDe`). Le laser, la fente métallique, l'écran (par la
 * tranche et de face), le faisceau, l'éventail diffracté et la figure de diffraction sont donc peints ICI, avec les
 * mêmes formes et les mêmes dégradés que les scènes du cours (physics/ondes-lumineuses-tableau/diffraction.html),
 * pour que l'élève reconnaisse les mêmes objets. À verser au lexique (fiche « lumiere ») quand il sera complété.
 *
 * Aussi : un petit moteur d'animation pas à pas commun aux pages de ce dossier (moments nommés, play_until, set_time,
 * ?depart=, ?lecture=auto par le kit, un seul bouton), sur la scène 760 × 420 de `OndesTableau.Scene`.
 */
(function () {
  'use strict';
  const { fr, bulle, protocole } = window.Tableau;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lisse = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  const lum = () => window.Lexique.physique.lumiere;
  /** Couleur d'une radiation (lexique) en [r, g, b] de 0 à 1. */
  function rgb(l) { const x = lum().rgbDe(l); const k = Math.max(.35, x.k); return [x.r * k, x.g * k, x.b * k]; }
  const css = (c, a = 1) => `rgba(${c.map(v => Math.round(clamp(v) * 255)).join(',')},${a})`;
  /** Intensité relative d'une fente : u = x / (L/2), extinctions en u = ±1, ±2… */
  const sinc2 = u => (Math.abs(u) < 1e-9 ? 1 : (Math.sin(Math.PI * u) / (Math.PI * u)) ** 2);
  /** Éclat peint (centre saturé vers le blanc, pour l'œil). */
  function eclat(c, I, gain = 1.7) { const B = gain * Math.sqrt(I), sur = .55 * Math.max(0, B - 1); return c.map(v => Math.min(1, v * B + sur)); }
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  /** 6,5·10⁻³ */
  function sci(x, d = 1) {
    if (!(x > 0)) return '0';
    let e = Math.floor(Math.log10(x)), m = x / 10 ** e;
    if (+m.toFixed(d) >= 10) { e += 1; m /= 10; }
    return `${fr(m, d)}·10${String(e).split('').map(ch => SUP[ch]).join('')}`;
  }

  /* ── Objets peints (canvas brut, dans craie.direct, AVANT la craie) ───────────────────────────── */
  const Peint = {
    rr(ctx, R, r = 8) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(R.x, R.y, R.w, R.h, r); else ctx.rect(R.x, R.y, R.w, R.h); },
    /** Salle sombre dans le cadre de la vue. */
    salle(ctx, R, eau = 0) {
      const g = ctx.createRadialGradient(R.x + R.w / 2, R.y + R.h / 2, 20, R.x + R.w / 2, R.y + R.h / 2, R.w * .7);
      g.addColorStop(0, 'rgba(14,17,24,.95)'); g.addColorStop(1, 'rgba(5,7,11,.95)');
      ctx.fillStyle = g; Peint.rr(ctx, R); ctx.fill();
      if (eau > 0) {                                                    // eau : teinte bleue translucide, reflet
        ctx.save(); Peint.rr(ctx, R); ctx.clip();
        const ge = ctx.createLinearGradient(0, R.y, 0, R.y + R.h); ge.addColorStop(0, `rgba(90,170,230,${.30 * eau})`); ge.addColorStop(1, `rgba(20,80,170,${.42 * eau})`);
        ctx.fillStyle = ge; ctx.fillRect(R.x, R.y, R.w, R.h);
        ctx.fillStyle = `rgba(255,255,255,${.08 * eau})`; ctx.fillRect(R.x + 6, R.y + 6, 5, R.h - 12);
        ctx.restore();
      }
    },
    /** Le laser : boîtier ombré, ouverture de la couleur de la radiation (allumé : lueur). */
    laser(ctx, x, y, lambda, allume, w = 68, h = 26) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
      const gl = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
      gl.addColorStop(0, '#6b7280'); gl.addColorStop(.35, '#374151'); gl.addColorStop(1, '#111827');
      ctx.fillStyle = gl; Peint.rr(ctx, { x, y: y - h / 2, w, h }, 5); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x + 4, y - h / 2 + 2, w - 8, 2);
      const c = rgb(lambda), o = ctx.createRadialGradient(x + w, y, 0, x + w, y, 9);
      o.addColorStop(0, allume > 0 ? css(c.map(v => Math.min(1, v + .4)), 1) : '#0b0f14'); o.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = o; ctx.beginPath(); ctx.arc(x + w, y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    },
    /** Le faisceau du laser, de x0 à x1 (cœur clair et halo). */
    faisceau(ctx, x0, x1, y, lambda, a = 1) {
      if (a <= 0 || x1 <= x0) return;
      const col = rgb(lambda);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [w, al] of [[12, .16], [5, .55], [2, .9]]) {
        const g = ctx.createLinearGradient(0, y - w, 0, y + w);
        g.addColorStop(0, css(col, 0)); g.addColorStop(.5, css(col.map(v => Math.min(1, v + (w < 3 ? .45 : 0))), al * a)); g.addColorStop(1, css(col, 0));
        ctx.fillStyle = g; ctx.fillRect(x0, y - w, x1 - x0, 2 * w);
      }
      ctx.restore();
    },
    /** Fente verticale : deux lèvres métalliques séparées de gap (px), centrées en (x, y) ; arêtes éclairées. */
    fente(ctx, x, y, gap, demi, lambda, eclaire = 0) {
      ctx.save();
      const metal = (yy, h) => { const g = ctx.createLinearGradient(x - 4, 0, x + 4, 0); g.addColorStop(0, '#9ca3af'); g.addColorStop(.4, '#4b5563'); g.addColorStop(1, '#1f2937'); ctx.fillStyle = g; ctx.fillRect(x - 4, yy, 8, h); };
      metal(y - demi, demi - gap / 2); metal(y + gap / 2, demi - gap / 2);
      if (eclaire > 0) { ctx.fillStyle = css(rgb(lambda).map(v => Math.min(1, v + .3)), .8 * eclaire); ctx.fillRect(x - 5, y - gap / 2 - 9, 2, 9); ctx.fillRect(x - 5, y + gap / 2, 2, 9); }
      ctx.restore();
    },
    /** L'écran vu par la tranche, éclairé par la figure (Lpx : largeur de la tache centrale sur ce dessin). */
    ecranTranche(ctx, x, y, demi, lambda, Lpx, a = 0) {
      const ge = ctx.createLinearGradient(x - 3, 0, x + 5, 0);
      ge.addColorStop(0, '#5b6472'); ge.addColorStop(.5, '#3b414c'); ge.addColorStop(1, '#22262e');
      ctx.fillStyle = ge; ctx.fillRect(x - 2, y - demi, 7, 2 * demi);
      if (a > 0) {
        const c = rgb(lambda);
        for (let u = -demi; u < demi; u += 1.5) { ctx.fillStyle = css(eclat(c, sinc2(u / (Lpx / 2))), a); ctx.fillRect(x - 3, y + u, 3, 1.6); }
      }
    },
    /** L'éventail diffracté de la fente (xf, y) vers l'écran xe : coins fins de la couleur et de l'éclat de l'écran en face. */
    eventail(ctx, xf, y, xe, demi, lambda, Lpx, gap, a = 1) {
      if (a <= 0) return;
      const c = rgb(lambda), N = 140, pas = 2 * demi / N;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < N; i++) {
        const y0 = -demi + pas * i, y1 = y0 + pas, I = sinc2(((y0 + y1) / 2) / (Lpx / 2));
        const col = eclat(c, I, .55).map(v => v * .5 * a);
        if (col[0] + col[1] + col[2] < .01) continue;
        ctx.fillStyle = css(col); ctx.beginPath();
        ctx.moveTo(xf, y - gap * .2); ctx.lineTo(xe, y + y0 - .3); ctx.lineTo(xe, y + y1 + .3); ctx.lineTo(xf, y + gap * .2); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    },
    /** Figure de diffraction vue de face (fente verticale → figure horizontale), calculée : tache centrale Lpx. */
    figure(ctx, R, cx, cy, Lpx, lambda, a = 1, epais = 16) {
      if (a <= 0) return;
      const c = rgb(lambda), demi = Math.max(cx - R.x, R.x + R.w - cx), NS = 300;
      ctx.save(); Peint.rr(ctx, R, 4); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(cx - demi, 0, cx + demi, 0);
      for (let i = 0; i <= NS; i++) { const u = -demi + 2 * demi * i / NS; g.addColorStop(i / NS, css(eclat(c, sinc2(u / (Lpx / 2))), 1)); }
      ctx.fillStyle = g; const sig = epais / 4;
      for (let j = -12; j <= 12; j++) { ctx.globalAlpha = a * Math.exp(-(((j * 1.2) / sig) ** 2) / 2); ctx.fillRect(cx - demi, cy + j * 1.2 - .6, 2 * demi, 1.3); }
      ctx.filter = 'blur(5px)'; ctx.globalAlpha = .35 * a; ctx.fillRect(cx - demi, cy - 7, 2 * demi, 14);
      ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.restore();
    },
    /** La feuille de l'écran vue de face (dans une salle sombre). */
    feuille(ctx, R, eau = 0) {
      Peint.salle(ctx, R, eau);
      const E = { x: R.x + 8, y: R.y + 8, w: R.w - 16, h: R.h - 16 };
      const gc = ctx.createLinearGradient(E.x, E.y, E.x + E.w, E.y + E.h);
      gc.addColorStop(0, '#20242c'); gc.addColorStop(.5, '#262a33'); gc.addColorStop(1, '#1a1d24');
      ctx.save(); ctx.globalAlpha = eau ? .75 : 1; ctx.fillStyle = gc; ctx.fillRect(E.x, E.y, E.w, E.h); ctx.restore();
      return E;
    },
    /** Lueur douce (repère allumé, point compté). */
    lueur(ctx, x, y, r, couleur = 'rgba(250,204,21,.45)') {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, couleur); g.addColorStop(1, 'rgba(250,204,21,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    },
  };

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
