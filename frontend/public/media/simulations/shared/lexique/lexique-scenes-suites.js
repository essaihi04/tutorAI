/*
 * LEXIQUE VISUEL — LES OBJETS RÉELS DES SUITES (décembre 2026 ; skill simulations-au-tableau règles 7, 15 et 19).
 * Fiche : docs/lexique-visuel/scenes-suites.md. Un objet = un dessin, dans toutes les pages qui le montrent
 * (cours « Suites numériques », math_ch3_suites_numeriques, et les cours qui les reprendront).
 *
 *   <script src="/media/simulations/shared/lexique/lexique-scenes-suites.js"></script>
 *   const O = Lexique.scenesSuites;
 *   O.tirelire(ctx, x, y, s, { secoue })      tirelire cochon rose, vue de profil (museau à droite) ; (x, y) = centre du ventre,
 *                                             s = demi-largeur du ventre ; renvoie { fx, fy } = la fente (où tombent les pièces)
 *   O.piece(ctx, x, y, r, { valeur, angle })  pièce dorée vue de face (angle : rotation en l’air, l’ellipse s’aplatit)
 *   O.pile(ctx, x, yBas, r, n, { e, neuves }) pile de n pièces vues de côté (e : épaisseur ; les `neuves` du haut brillent)
 *   O.balle(ctx, x, y, r, { ecrase, sol })    balle de tennis (jaune-vert, couture blanche) ; ecrase 0..1 au contact du sol,
 *                                             sol : ordonnée du sol pour l’ombre portée (plus petite quand la balle est haute)
 *   O.sol(ctx, x0, x1, y, { h })              plancher de bois (lattes), dessus à l’ordonnée y
 *   O.domino(ctx, px, py, L, H, ang, { points, teinte })  domino d’ivoire à points noirs, qui pivote autour de son coin
 *                                             bas-droit (px, py) d’un angle ang (radians, sens horaire) ; teinte : halo
 *   O.tasse(ctx, x, yTable, s, { vapeur, h }) tasse de café sur sa soucoupe ; vapeur 0..1 (café chaud → froid), h : horloge (s)
 *   O.reservoir(ctx, x, y, w, h, niveau, { h: t })  réservoir d’eau transparent (cuve cylindrique) ; niveau 0..1 de la hauteur
 * Le thermomètre est celui de la chimie (Lexique.chimie.thermometre), la boîte de Petri celle de la SVT
 * (Molecules.boitePetri) : on les charge, on ne les redessine pas.
 * Toutes les fonctions prennent le contexte brut (craie.ctx, dans craie.direct) et les coordonnées du cadre virtuel.
 */
(function () {
  'use strict';
  window.Lexique = window.Lexique || {};
  if (window.Lexique.scenesSuites) return;
  const TAU = Math.PI * 2;

  function ombre(ctx, x, y, rx, ry, a = .32) {
    ctx.save(); ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); ctx.restore();
  }

  /* ── La tirelire : un cochon rose, vu de profil ─────────────────────────────────────────────────────────────── */
  function tirelire(ctx, x, y, s, o = {}) {
    const rx = s, ry = s * .76, a = o.secoue ? Math.sin(o.secoue * TAU * 2) * .05 * (1 - o.secoue) : 0;
    ctx.save();
    ombre(ctx, x, y + ry + s * .2, rx * .95, s * .1);
    ctx.translate(x, y); ctx.rotate(a);
    const pattes = (dx, fonce) => {
      const g = ctx.createLinearGradient(0, ry * .6, 0, ry + s * .2);
      g.addColorStop(0, fonce ? '#d9668f' : '#f59ab9'); g.addColorStop(1, fonce ? '#9c3560' : '#c64b79');
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(dx - s * .1, ry * .55, s * .2, ry * .45 + s * .18, s * .07); ctx.fill();
    };
    pattes(-s * .42, true); pattes(s * .48, true);              // les pattes de derrière, plus sombres
    // la queue en tire-bouchon
    ctx.strokeStyle = '#e0779e'; ctx.lineWidth = s * .05; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i <= 20; i++) { const t = i / 20, px = -rx * .98 - t * s * .22 + Math.sin(t * TAU * 1.3) * s * .05, py = -ry * .1 - Math.cos(t * TAU * 1.3) * s * .07 - t * s * .05; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke();
    // le ventre
    const g = ctx.createRadialGradient(-rx * .25, -ry * .45, s * .08, 0, 0, rx * 1.05);
    g.addColorStop(0, '#ffe1ec'); g.addColorStop(.45, '#f7a3c2'); g.addColorStop(1, '#c9547f');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
    // l’oreille
    const go = ctx.createLinearGradient(rx * .35, -ry * 1.2, rx * .6, -ry * .7);
    go.addColorStop(0, '#f9b5cd'); go.addColorStop(1, '#d6618d');
    ctx.fillStyle = go; ctx.beginPath(); ctx.moveTo(rx * .32, -ry * .78); ctx.quadraticCurveTo(rx * .42, -ry * 1.28, rx * .7, -ry * 1.08); ctx.quadraticCurveTo(rx * .66, -ry * .86, rx * .6, -ry * .68); ctx.closePath(); ctx.fill();
    // le museau (un disque, deux narines)
    const gm = ctx.createRadialGradient(rx * 1.02, -ry * .02, s * .02, rx * 1.02, ry * .05, s * .26);
    gm.addColorStop(0, '#ffc2d6'); gm.addColorStop(1, '#d35f8a');
    ctx.fillStyle = gm; ctx.beginPath(); ctx.ellipse(rx * .98, ry * .06, s * .16, s * .24, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8c2d55'; for (const dy of [-.07, .13]) { ctx.beginPath(); ctx.ellipse(rx * 1.04, ry * .06 + dy * s, s * .035, s * .055, 0, 0, TAU); ctx.fill(); }
    // l’œil
    ctx.fillStyle = '#2a1020'; ctx.beginPath(); ctx.ellipse(rx * .6, -ry * .32, s * .055, s * .07, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(rx * .615, -ry * .35, s * .02, 0, TAU); ctx.fill();
    // les pattes de devant
    pattes(-s * .25, false); pattes(s * .3, false);
    // la fente sur le dos
    ctx.fillStyle = '#5a1733'; ctx.beginPath(); ctx.roundRect(-s * .24, -ry * .99, s * .4, s * .07, s * .03); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-s * .22, -ry * .99 + s * .065, s * .36, 1.2);
    // reflet
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(-rx * .38, -ry * .5, rx * .26, ry * .12, -.4, 0, TAU); ctx.fill();
    ctx.restore();
    return { fx: x - s * .04, fy: y - ry * .99, x, y, rx, ry };
  }

  /* ── Une pièce dorée, de face ──────────────────────────────────────────────────────────────────────────────── */
  function piece(ctx, x, y, r, o = {}) {
    const k = Math.max(.12, Math.abs(Math.cos(o.angle || 0)));
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 1);
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(2, 3, r * k, r, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#9a6a12'; ctx.beginPath(); ctx.ellipse(r * .08 * (1 - k), 0, r * k, r, 0, 0, TAU); ctx.fill();   // la tranche
    const g = ctx.createRadialGradient(-r * .35 * k, -r * .4, r * .05, 0, 0, r);
    g.addColorStop(0, '#fff6c2'); g.addColorStop(.5, '#f6c844'); g.addColorStop(1, '#b07d16');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r * k * .97, r * .97, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,10,.75)'; ctx.lineWidth = Math.max(1, r * .08); ctx.beginPath(); ctx.ellipse(0, 0, r * k * .78, r * .78, 0, 0, TAU); ctx.stroke();
    if (o.valeur && k > .5) {
      ctx.scale(k, 1); ctx.fillStyle = '#7a4f08'; ctx.font = `700 ${Math.round(r * (String(o.valeur).length > 1 ? .8 : 1.05))}px system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(o.valeur), 0, r * .05);
    }
    ctx.restore();
  }

  /* ── Une pile de pièces, vues de côté ──────────────────────────────────────────────────────────────────────── */
  function pile(ctx, x, yBas, r, n, o = {}) {
    const e = o.e ?? 6, ry = r * .3, neuves = o.neuves || 0;
    ctx.save();
    ombre(ctx, x + 3, yBas + 2, r * 1.08, ry * 1.1, .3);
    for (let i = 0; i < n; i++) {
      const yb = yBas - i * e, neuve = i >= n - neuves;
      const g = ctx.createLinearGradient(x - r, 0, x + r, 0);
      g.addColorStop(0, neuve ? '#b98a1c' : '#8a5e0f'); g.addColorStop(.35, neuve ? '#ffe27a' : '#e5b437'); g.addColorStop(1, neuve ? '#a87812' : '#7a520c');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, yb, r, ry, 0, 0, Math.PI); ctx.lineTo(x - r, yb - e); ctx.ellipse(x, yb - e, r, ry, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(90,60,5,.55)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(x, yb, r, ry, 0, 0, Math.PI); ctx.stroke();
    }
    if (n > 0) {
      const yh = yBas - n * e, g = ctx.createRadialGradient(x - r * .3, yh - ry * .3, 1, x, yh, r);
      g.addColorStop(0, '#fff6c2'); g.addColorStop(.6, '#f6c844'); g.addColorStop(1, '#b8861c');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, yh, r, ry, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(120,80,10,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, yh, r * .78, ry * .78, 0, 0, TAU); ctx.stroke();
      if (neuves) { ctx.fillStyle = 'rgba(255,250,200,.22)'; ctx.beginPath(); ctx.ellipse(x, yh + neuves * e / 2, r * 1.25, neuves * e / 2 + ry * 1.4, 0, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
    return { haut: yBas - n * e };
  }

  /* ── Une balle de tennis ───────────────────────────────────────────────────────────────────────────────────── */
  function balle(ctx, x, y, r, o = {}) {
    const ec = Math.max(0, Math.min(.35, o.ecrase || 0));
    ctx.save();
    if (o.sol != null) { const d = Math.max(0, o.sol - y - r), k = 1 / (1 + d / 120); ombre(ctx, x, o.sol + 2, r * 1.1 * k + 2, r * .28 * k + 1, .38 * k); }
    ctx.translate(x, y + r * ec); ctx.scale(1 + ec * .8, 1 - ec);
    const g = ctx.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r);
    g.addColorStop(0, '#f4ffb0'); g.addColorStop(.45, '#c8ea3a'); g.addColorStop(1, '#6f8f12');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,250,.92)'; ctx.lineWidth = Math.max(1.4, r * .13);
    ctx.beginPath(); ctx.arc(-r * 1.25, 0, r * .95, -.9, .9); ctx.stroke();
    ctx.beginPath(); ctx.arc(r * 1.25, 0, r * .95, Math.PI - .9, Math.PI + .9); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-r * .38, -r * .42, r * .24, r * .14, -.6, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* ── Un plancher de bois ───────────────────────────────────────────────────────────────────────────────────── */
  function sol(ctx, x0, x1, y, o = {}) {
    const h = o.h ?? 16;
    ctx.save();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#c98d55'); g.addColorStop(.25, '#a8693a'); g.addColorStop(1, '#5e3519');
    ctx.fillStyle = g; ctx.fillRect(x0, y, x1 - x0, h);
    ctx.fillStyle = 'rgba(255,230,190,.35)'; ctx.fillRect(x0, y, x1 - x0, 1.5);
    ctx.strokeStyle = 'rgba(40,20,5,.45)'; ctx.lineWidth = 1;
    for (let x = x0 + 37; x < x1; x += 74) { ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x, y + h); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(60,30,10,.25)'; ctx.beginPath(); ctx.moveTo(x0, y + h * .55); ctx.lineTo(x1, y + h * .55); ctx.stroke();
    ctx.restore();
  }

  /* ── Un domino ─────────────────────────────────────────────────────────────────────────────────────────────── */
  const PIPS = { 0: [], 1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.25, .2], [.75, .2], [.25, .5], [.75, .5], [.25, .8], [.75, .8]] };
  function domino(ctx, px, py, L, H, ang, o = {}) {
    const [a, b] = o.points || [3, 5];
    ctx.save();
    // ombre au sol, qui s’allonge quand le domino penche
    ombre(ctx, px - L / 2 + Math.sin(ang) * H * .5, py + 2, L * .7 + Math.sin(ang) * H * .5, 3.5, .35);
    ctx.translate(px, py); ctx.rotate(ang); ctx.translate(-L, -H);
    if (o.teinte) { ctx.save(); ctx.shadowColor = o.teinte; ctx.shadowBlur = 16; ctx.fillStyle = o.teinte; ctx.beginPath(); ctx.roundRect(-2, -2, L + 4, H + 4, 5); ctx.fill(); ctx.restore(); }
    const g = ctx.createLinearGradient(0, 0, L, 0);
    g.addColorStop(0, '#fffdf3'); g.addColorStop(.6, '#f1ead6'); g.addColorStop(1, '#c9bf9f');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(0, 0, L, H, Math.min(5, L * .22)); ctx.fill();
    ctx.strokeStyle = 'rgba(60,50,30,.75)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(2, 3, 1.6, H - 6);
    ctx.strokeStyle = 'rgba(40,35,25,.8)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(3, H / 2); ctx.lineTo(L - 3, H / 2); ctx.stroke();
    const rp = Math.max(1.6, L * .1);
    ctx.fillStyle = '#1d1a17';
    for (const [n, y0] of [[a, 0], [b, H / 2]]) for (const [u, v] of PIPS[n] || []) { ctx.beginPath(); ctx.arc(L * u, y0 + H / 2 * v, rp, 0, TAU); ctx.fill(); }
    ctx.restore();
  }

  /* ── Une tasse de café ─────────────────────────────────────────────────────────────────────────────────────── */
  function tasse(ctx, x, yT, s, o = {}) {
    const w = s, hC = s * .78, v = Math.max(0, Math.min(1, o.vapeur ?? 1)), h = o.h || 0;
    ctx.save();
    ombre(ctx, x + 4, yT + 2, w * 1.05, w * .16, .3);
    // la soucoupe
    const gs = ctx.createLinearGradient(0, yT - w * .14, 0, yT + 4);
    gs.addColorStop(0, '#ffffff'); gs.addColorStop(1, '#a9b4c2');
    ctx.fillStyle = gs; ctx.beginPath(); ctx.ellipse(x, yT - w * .04, w * .98, w * .17, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(120,130,150,.35)'; ctx.beginPath(); ctx.ellipse(x, yT - w * .07, w * .55, w * .09, 0, 0, TAU); ctx.fill();
    // l’anse
    ctx.strokeStyle = '#d9dee6'; ctx.lineWidth = w * .1; ctx.beginPath(); ctx.ellipse(x + w * .62, yT - hC * .55, w * .2, hC * .24, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(110,120,140,.5)'; ctx.lineWidth = 1.2; ctx.stroke();
    // le corps de la tasse
    const top = yT - w * .1 - hC, gc = ctx.createLinearGradient(x - w * .62, 0, x + w * .62, 0);
    gc.addColorStop(0, '#c3cad6'); gc.addColorStop(.3, '#ffffff'); gc.addColorStop(.75, '#e6eaf0'); gc.addColorStop(1, '#9aa5b5');
    ctx.fillStyle = gc; ctx.beginPath(); ctx.moveTo(x - w * .62, top); ctx.lineTo(x + w * .62, top);
    ctx.quadraticCurveTo(x + w * .58, yT - w * .1, x + w * .3, yT - w * .1); ctx.lineTo(x - w * .3, yT - w * .1);
    ctx.quadraticCurveTo(x - w * .58, yT - w * .1, x - w * .62, top); ctx.closePath(); ctx.fill();
    // le café (surface et crème)
    ctx.fillStyle = '#e4e8ee'; ctx.beginPath(); ctx.ellipse(x, top, w * .62, w * .13, 0, 0, TAU); ctx.fill();
    const gk = ctx.createRadialGradient(x - w * .15, top - w * .02, 1, x, top, w * .58);
    gk.addColorStop(0, '#a8703f'); gk.addColorStop(.5, '#5a3218'); gk.addColorStop(1, '#2b160a');
    ctx.fillStyle = gk; ctx.beginPath(); ctx.ellipse(x, top + 1.5, w * .56, w * .105, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(x - w * .25, top + 2, w * .12, w * .025, -.1, 0, TAU); ctx.fill();
    // la vapeur : trois volutes qui montent (d’autant plus visibles que le café est chaud)
    if (v > .02) {
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const x0 = x + (i - 1) * w * .28, ph = h * 1.6 + i * 2.1;
        const gv = ctx.createLinearGradient(0, top, 0, top - s * 1.1);
        gv.addColorStop(0, `rgba(255,255,255,${(.5 * v).toFixed(3)})`); gv.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = gv; ctx.lineWidth = w * .09; ctx.beginPath();
        for (let k = 0; k <= 16; k++) { const t = k / 16, yy = top - 6 - t * s * 1.05 * (.55 + .45 * v), xx = x0 + Math.sin(t * 5 + ph) * w * .09 * (1 + t); k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
        ctx.stroke();
      }
    }
    ctx.restore();
    return { top, x };
  }

  /* ── Un réservoir d’eau (cuve cylindrique transparente) ────────────────────────────────────────────────────── */
  function reservoir(ctx, x, y, w, h, niveau, o = {}) {
    const ry = w * .12, t = o.h || 0, n = Math.max(0, Math.min(1, niveau)), yN = y + h - n * h;
    ctx.save();
    ombre(ctx, x + w / 2 + 5, y + h + 4, w * .58, ry * 1.1, .32);
    // la paroi arrière
    const gp = ctx.createLinearGradient(x, 0, x + w, 0);
    gp.addColorStop(0, 'rgba(180,200,220,.30)'); gp.addColorStop(.5, 'rgba(230,240,250,.10)'); gp.addColorStop(1, 'rgba(150,170,195,.32)');
    ctx.fillStyle = gp; ctx.fillRect(x, y, w, h);
    // l’eau
    if (n > 0) {
      const ge = ctx.createLinearGradient(0, yN, 0, y + h);
      ge.addColorStop(0, 'rgba(96,180,250,.80)'); ge.addColorStop(1, 'rgba(20,70,160,.92)');
      ctx.fillStyle = ge; ctx.beginPath(); ctx.moveTo(x, yN); ctx.lineTo(x, y + h); ctx.ellipse(x + w / 2, y + h, w / 2, ry, 0, Math.PI, 0, true); ctx.lineTo(x + w, yN); ctx.closePath(); ctx.fill();
      const gs = ctx.createLinearGradient(x, 0, x + w, 0);
      gs.addColorStop(0, 'rgba(150,215,255,.95)'); gs.addColorStop(.5, 'rgba(210,240,255,.95)'); gs.addColorStop(1, 'rgba(120,190,245,.95)');
      ctx.fillStyle = gs; ctx.beginPath(); ctx.ellipse(x + w / 2, yN, w / 2, ry, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.2;
      for (let k = 0; k < 3; k++) { const rr = ((t * .35 + k / 3) % 1); ctx.globalAlpha = 1 - rr; ctx.beginPath(); ctx.ellipse(x + w / 2, yN, w * .45 * rr + 3, ry * rr + 1, 0, 0, TAU); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    // la paroi avant, les cerclages et le bord
    ctx.strokeStyle = 'rgba(220,235,250,.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.ellipse(x + w / 2, y + h, w / 2, ry, 0, Math.PI, 0, true); ctx.lineTo(x + w, y); ctx.stroke();
    const gb = ctx.createLinearGradient(x, 0, x + w, 0);
    gb.addColorStop(0, '#7b8794'); gb.addColorStop(.5, '#e5e9ee'); gb.addColorStop(1, '#6b7684');
    ctx.strokeStyle = gb; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x + w / 2, y, w / 2, ry, 0, 0, TAU); ctx.stroke();
    ctx.lineWidth = 3.5; for (const f of [.34, .67]) { ctx.beginPath(); ctx.ellipse(x + w / 2, y + h * f, w / 2, ry, 0, 0, Math.PI); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(x + w * .12, y + 6, w * .06, h - 10);
    ctx.restore();
    return { yN };
  }

  window.Lexique.scenesSuites = { tirelire, piece, pile, balle, sol, domino, tasse, reservoir, ombre };
})();
