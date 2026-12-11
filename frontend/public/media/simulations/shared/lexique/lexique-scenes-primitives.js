/*
 * LEXIQUE VISUEL COMMUN — SCÈNES RÉELLES DES PRIMITIVES (11 décembre 2026 ; skill simulations-au-tableau règles 7, 15, 19 ;
 * professeur règle 32). Fiche : docs/lexique-visuel/scenes-primitives.md.
 *
 * Les objets de la vie réelle qui ancrent les primitives : la voiture sur la route, son compteur de vitesse (aiguille) et
 * son compteur de distance (odomètre), la borne au bord de la route, le feu ; le robinet, son filet d'eau et la cuve qui se
 * remplit ; le coffre fermé par un cadenas et la clé (« u dans la boîte, u′ est la clé »). UN objet = UN dessin, dans
 * toutes les pages du cours (et des cours suivants qui les reprennent).
 *
 *   <script src="/media/simulations/shared/lexique/lexique-scenes-primitives.js"></script>
 *   const P = Lexique.scenesPrimitives;
 *   P.route(ctx, x0, y, w, { defile })              // chaussée vue de côté, ligne blanche qui défile (y : bord haut)
 *   P.voiture(ctx, x, ySol, { longueur, couleur, roue })   // x : centre, ySol : le sol ; renvoie {x0, y0, x1, y1}
 *   P.compteur(ctx, cx, cy, r, v, { vmax })         // cadran à aiguille ORANGE (la vitesse = la pente : couleur du rôle « pente »)
 *   P.odometre(ctx, x, y, d, { chiffres, h })       // compteur de distance à tambours, le dernier chiffre tourne
 *   P.borne(ctx, x, ySol, { h })                    // borne blanche à tête rouge (repère de position au bord de la route)
 *   P.feu(ctx, x, ySol, etat)                        // feu tricolore : 'rouge' | 'orange' | 'vert'
 *   P.robinet(ctx, x, y, { ouverture, echelle })    // robinet chromé (bec vers le bas) ; renvoie la bouche {x, y}
 *   P.filet(ctx, x, y0, y1, { debit, t })           // filet d'eau du robinet à la surface (débit 0..1, t : horloge)
 *   P.cuve(ctx, x, y, w, h, niveau, { couches, graduations, t })   // cuve de verre ; niveau 0..1 ; couches [{part, teinte}]
 *   P.coffre(ctx, x, y, w, h, { ouvert, cadenasOuvert, etiquette }) // coffre en bois et son cadenas ; renvoie {serrure}
 *   P.cle(ctx, x, y, { angle, echelle, etiquette, eclat })          // clé dorée avec son étiquette (texte sombre et gras)
 *   P.carte(ctx, x, y, texte, { taille })            // petite carte de papier (u, à mettre dans le coffre)
 *
 * Tout se peint avec le contexte brut (craie.ctx, dans craie.direct, ou un canevas hors écran posé sous la craie), en
 * coordonnées du cadre virtuel 760 × 420. La craie de la page garde les nombres, les formules et les légendes : aucun
 * nombre de la leçon n'est peint ici (l'odomètre seul montre ses chiffres, comme un vrai compteur).
 */
(function () {
  'use strict';
  window.Lexique = window.Lexique || {};
  if (window.Lexique.scenesPrimitives) return;

  const TEINTES = {
    voiture: '#d93a3a',        // LA voiture du cours : rouge
    voiture2: '#2f6fd6',       // la deuxième voiture (comparaisons) : bleue
    aiguille: '#fb923c',       // aiguille du compteur = orange (rôle « tangente / pente » de Lexique.maths)
    eau: [70, 160, 230],       // eau du robinet 1 / de la cuve
    eau2: [40, 200, 190],      // eau du robinet 2 (couche distincte dans la cuve)
    bois: [150, 98, 52],
    or: [236, 186, 60],
  };
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (c, k) => c.map((v) => Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k)));

  /* ── La route ── */
  function route(ctx, x0, y, w, o = {}) {
    const h = o.h ?? 34, d = o.defile ?? 0;
    ctx.save();
    // bas-côté herbeux, très discret (le tableau reste le fond)
    ctx.fillStyle = 'rgba(90,140,70,.35)'; ctx.fillRect(x0, y - 5, w, 5);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#5b6068'); g.addColorStop(.5, '#474b52'); g.addColorStop(1, '#34373c');
    ctx.fillStyle = g; ctx.fillRect(x0, y, w, h);
    // grain de l'asphalte (fixe)
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    for (let i = 0; i < w / 6; i++) { const px = x0 + ((i * 53) % w), py = y + 3 + ((i * 29) % (h - 6)); ctx.fillRect(px, py, 1.4, 1.2); }
    // bords blancs et ligne du milieu qui défile
    ctx.fillStyle = 'rgba(240,240,240,.85)'; ctx.fillRect(x0, y + 1, w, 1.6); ctx.fillRect(x0, y + h - 2.6, w, 1.6);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y, w, h); ctx.clip();
    ctx.fillStyle = 'rgba(250,250,250,.75)';
    const pas = 34, dec = ((d % pas) + pas) % pas;
    for (let x = x0 - pas + dec; x < x0 + w; x += pas) ctx.fillRect(x, y + h / 2 - 1.2, 18, 2.4);
    ctx.restore();
    ctx.restore();
    return { x0, y, w, h };
  }

  /* ── La voiture (vue de côté, vers la droite) ── */
  function roue(ctx, x, y, r, a) {
    ctx.save();
    ctx.fillStyle = '#141414'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(x - r * .2, y - r * .2, r * .1, x, y, r * .62);
    g.addColorStop(0, '#f1f3f5'); g.addColorStop(1, '#8a9099');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * .6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4b5058'; ctx.lineWidth = Math.max(1, r * .12);
    for (let i = 0; i < 5; i++) { const b = a + i * Math.PI * 2 / 5; ctx.beginPath(); ctx.moveTo(x + Math.cos(b) * r * .14, y + Math.sin(b) * r * .14); ctx.lineTo(x + Math.cos(b) * r * .55, y + Math.sin(b) * r * .55); ctx.stroke(); }
    ctx.fillStyle = '#2c3036'; ctx.beginPath(); ctx.arc(x, y, r * .16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function voiture(ctx, x, ySol, o = {}) {
    const L = o.longueur ?? 130, base = hex(o.couleur || TEINTES.voiture), a = o.roue ?? 0;
    const P = (u, v) => [x + u * L, ySol + v * L];
    ctx.save();
    // ombre au sol
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, ySol + 1, L * .52, L * .035, 0, 0, Math.PI * 2); ctx.fill();
    // carrosserie
    const corps = [[-.5, -.11], [-.5, -.24], [-.46, -.28], [-.34, -.30], [-.25, -.45], [.12, -.46], [.25, -.31], [.45, -.27], [.5, -.21], [.5, -.11]];
    ctx.beginPath(); corps.forEach(([u, v], i) => { const [px, py] = P(u, v); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
    // bas de caisse avec passages de roues
    const [xr2] = P(.3, 0), [xr1] = P(-.3, 0), yb = ySol - .11 * L, rr = .125 * L;
    ctx.lineTo(xr2 + rr, yb); ctx.arc(xr2, yb, rr, 0, Math.PI, true); ctx.lineTo(xr1 + rr, yb); ctx.arc(xr1, yb, rr, 0, Math.PI, true);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, ySol - .46 * L, 0, ySol - .1 * L);
    g.addColorStop(0, rgba(mix(base, .35), 1)); g.addColorStop(.45, rgba(base, 1)); g.addColorStop(1, rgba(mix(base, -.45), 1));
    ctx.fillStyle = g; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = rgba(mix(base, -.6), .9); ctx.lineWidth = 1; ctx.stroke();
    // reflet le long de la caisse
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = Math.max(1, L * .012);
    ctx.beginPath(); ctx.moveTo(...P(-.47, -.235)); ctx.lineTo(...P(.44, -.235)); ctx.stroke();
    // vitres
    const vitre = (pts) => {
      ctx.beginPath(); pts.forEach(([u, v], i) => { const [px, py] = P(u, v); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.closePath();
      const gv = ctx.createLinearGradient(...P(-.2, -.44), ...P(.1, -.3));
      gv.addColorStop(0, '#d9ecf7'); gv.addColorStop(.5, '#8fb7cf'); gv.addColorStop(1, '#4d7189');
      ctx.fillStyle = gv; ctx.fill(); ctx.strokeStyle = 'rgba(20,20,20,.6)'; ctx.lineWidth = 1; ctx.stroke();
    };
    vitre([[-.3, -.30], [-.23, -.425], [-.07, -.425], [-.07, -.30]]);
    vitre([[-.04, -.30], [-.04, -.425], [.10, -.425], [.21, -.30]]);
    // portière, poignée
    ctx.strokeStyle = rgba(mix(base, -.55), .8); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(...P(-.055, -.30)); ctx.lineTo(...P(-.055, -.13)); ctx.stroke();
    ctx.fillStyle = 'rgba(30,30,30,.55)'; ctx.fillRect(...P(.0, -.265), L * .05, L * .012);
    // phares
    ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.ellipse(...P(.475, -.235), L * .022, L * .018, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff4d4d'; ctx.fillRect(...P(-.505, -.245), L * .02, L * .04);
    // pare-chocs
    ctx.fillStyle = '#2a2d33'; ctx.fillRect(...P(.43, -.15), L * .075, L * .03); ctx.fillRect(...P(-.505, -.15), L * .07, L * .03);
    // roues
    roue(ctx, xr1, yb + .0 * L, rr * .88, a); roue(ctx, xr2, yb, rr * .88, a);
    ctx.restore();
    return { x0: x - L / 2, y0: ySol - .47 * L, x1: x + L / 2, y1: ySol };
  }

  /* ── Le compteur de vitesse (cadran à aiguille) ── */
  function compteur(ctx, cx, cy, r, v, o = {}) {
    const vmax = o.vmax ?? 10, a0 = Math.PI * .75, a1 = Math.PI * 2.25;
    const ang = a0 + (a1 - a0) * Math.max(0, Math.min(1, v / vmax));
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    const bez = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    bez.addColorStop(0, '#f3f4f6'); bez.addColorStop(.5, '#9ca3af'); bez.addColorStop(1, '#4b5563');
    ctx.fillStyle = bez; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = 'transparent';
    const face = ctx.createRadialGradient(cx, cy - r * .3, r * .1, cx, cy, r * .9);
    face.addColorStop(0, '#2b3442'); face.addColorStop(1, '#0b0f16');
    ctx.fillStyle = face; ctx.beginPath(); ctx.arc(cx, cy, r * .88, 0, Math.PI * 2); ctx.fill();
    // zone rouge en fin d'échelle
    ctx.strokeStyle = 'rgba(239,68,68,.85)'; ctx.lineWidth = r * .07;
    ctx.beginPath(); ctx.arc(cx, cy, r * .74, a0 + (a1 - a0) * .82, a1); ctx.stroke();
    // graduations
    for (let i = 0; i <= 20; i++) {
      const b = a0 + (a1 - a0) * i / 20, grand = i % 4 === 0;
      ctx.strokeStyle = grand ? '#f8fafc' : 'rgba(226,232,240,.6)'; ctx.lineWidth = grand ? r * .045 : r * .022;
      const r1 = r * (grand ? .62 : .68);
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(b) * r1, cy + Math.sin(b) * r1); ctx.lineTo(cx + Math.cos(b) * r * .8, cy + Math.sin(b) * r * .8); ctx.stroke();
    }
    // aiguille orange (la vitesse = la pente)
    ctx.shadowColor = 'rgba(251,146,60,.7)'; ctx.shadowBlur = 6;
    ctx.strokeStyle = TEINTES.aiguille; ctx.lineWidth = r * .07; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - Math.cos(ang) * r * .12, cy - Math.sin(ang) * r * .12); ctx.lineTo(cx + Math.cos(ang) * r * .74, cy + Math.sin(ang) * r * .74); ctx.stroke();
    ctx.shadowColor = 'transparent';
    const cap = ctx.createRadialGradient(cx - r * .03, cy - r * .03, 1, cx, cy, r * .12);
    cap.addColorStop(0, '#e5e7eb'); cap.addColorStop(1, '#374151');
    ctx.fillStyle = cap; ctx.beginPath(); ctx.arc(cx, cy, r * .11, 0, Math.PI * 2); ctx.fill();
    // reflet du verre
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.ellipse(cx - r * .2, cy - r * .42, r * .5, r * .22, -.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r };
  }

  /* ── Le compteur de distance (odomètre à tambours) ── */
  function odometre(ctx, x, y, d, o = {}) {
    const n = o.chiffres ?? 3, h = o.h ?? 26, wc = h * .72, W = n * wc + 8;
    const v = Math.max(0, d);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#111317'; ctx.beginPath(); ctx.roundRect(x, y, W, h + 8, 5); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.font = `700 ${Math.round(h * .78)}px 'DejaVu Sans Mono', 'Courier New', monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < n; i++) {
      const cx = x + 4 + i * wc, cy = y + 4, p = 10 ** (n - 1 - i);
      const cellule = ctx.createLinearGradient(0, cy, 0, cy + h);
      cellule.addColorStop(0, '#9aa0a8'); cellule.addColorStop(.18, '#f5f5f4'); cellule.addColorStop(.82, '#f5f5f4'); cellule.addColorStop(1, '#9aa0a8');
      ctx.fillStyle = cellule; ctx.fillRect(cx + 1, cy, wc - 2, h);
      // le tambour : chiffre courant et suivant ; le dernier tourne en continu, les autres basculent à la retenue
      const q = v / p, ch = Math.floor(q) % 10;
      let frac = i === n - 1 ? q - Math.floor(q) : Math.max(0, (v % p) - (p - 1)) ;
      ctx.save(); ctx.beginPath(); ctx.rect(cx + 1, cy, wc - 2, h); ctx.clip();
      ctx.fillStyle = '#111827';
      ctx.fillText(String(ch), cx + wc / 2, cy + h / 2 - frac * h + 1);
      ctx.fillText(String((ch + 1) % 10), cx + wc / 2, cy + h / 2 + (1 - frac) * h + 1);
      ctx.restore();
    }
    ctx.restore();
    return { x, y, w: W, h: h + 8 };
  }

  /* ── La borne (repère de position au bord de la route) ── */
  function borne(ctx, x, ySol, o = {}) {
    const h = o.h ?? 30, w = h * .55;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 3, ySol, w * .7, 3, 0, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, '#d4d4d4'); g.addColorStop(.4, '#ffffff'); g.addColorStop(1, '#a3a3a3');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w / 2, ySol); ctx.lineTo(x - w / 2, ySol - h * .62); ctx.arc(x, ySol - h * .62, w / 2, Math.PI, 0); ctx.lineTo(x + w / 2, ySol); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    const gr = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, '#b91c1c'); gr.addColorStop(.4, '#ef4444'); gr.addColorStop(1, '#991b1b');
    ctx.fillStyle = gr; ctx.fillRect(x - w / 2, ySol - h - 2, w, h * .42);
    ctx.restore();
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = .8; ctx.stroke();
    ctx.restore();
    return { x: x - w / 2, y: ySol - h, w, h };
  }

  /* ── Le feu tricolore ── */
  function feu(ctx, x, ySol, etat = 'rouge', o = {}) {
    const h = o.h ?? 96, bw = h * .2, bh = h * .5, top = ySol - h;
    ctx.save();
    ctx.fillStyle = '#3f4650'; ctx.fillRect(x - 2.5, top + bh - 4, 5, h - bh + 4);
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#1f2329'; ctx.beginPath(); ctx.roundRect(x - bw / 2, top, bw, bh, 5); ctx.fill();
    ctx.shadowColor = 'transparent';
    const lampes = [['rouge', '#ef4444'], ['orange', '#f59e0b'], ['vert', '#22c55e']];
    lampes.forEach(([nom, c], i) => {
      const cy = top + bh * (i + .5) / 3, r = bw * .32, on = nom === etat;
      if (on) { ctx.shadowColor = c; ctx.shadowBlur = 14; }
      ctx.fillStyle = on ? c : 'rgba(80,80,80,.9)'; ctx.beginPath(); ctx.arc(x, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.shadowColor = 'transparent';
      if (on) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(x - r * .3, cy - r * .3, r * .3, 0, Math.PI * 2); ctx.fill(); }
    });
    ctx.restore();
    return { x: x - bw / 2, y: top, w: bw, h };
  }

  /* ── Le robinet (chromé, fixé à un tuyau venant de la gauche ; bec vers le bas) ── */
  function robinet(ctx, x, y, o = {}) {
    const k = o.echelle ?? 1, ouv = Math.max(0, Math.min(1, o.ouverture ?? 0)), sens = o.sens ?? 1;
    const S = (u, v) => [x + sens * u * k, y + v * k];
    ctx.save();
    const chrome = (x0, y0, x1, y1) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#f8fafc'); g.addColorStop(.35, '#cbd5e1'); g.addColorStop(.7, '#64748b'); g.addColorStop(1, '#334155'); return g; };
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
    // tuyau d'arrivée
    ctx.fillStyle = chrome(0, y - 8 * k, 0, y + 8 * k);
    const [tx0] = S(-60, 0), [tx1] = S(0, 0);
    ctx.fillRect(Math.min(tx0, tx1), y - 7 * k, Math.abs(tx1 - tx0), 14 * k);
    // corps
    ctx.fillStyle = chrome(0, y - 16 * k, 0, y + 16 * k);
    ctx.beginPath(); ctx.roundRect(Math.min(...[S(-6, 0)[0], S(26, 0)[0]]), y - 15 * k, 32 * k, 30 * k, 7 * k); ctx.fill();
    // bec : part vers l'avant puis descend
    ctx.fillStyle = chrome(0, y - 6 * k, 0, y + 6 * k);
    const [bx0] = S(20, 0), [bx1] = S(58, 0);
    ctx.beginPath(); ctx.roundRect(Math.min(bx0, bx1), y - 6 * k, Math.abs(bx1 - bx0), 12 * k, 5 * k); ctx.fill();
    ctx.fillStyle = chrome(S(46, 0)[0] - 7 * k, 0, S(46, 0)[0] + 7 * k, 0);
    const [mx] = S(52, 0);
    ctx.beginPath(); ctx.roundRect(mx - 7 * k, y - 2 * k, 14 * k, 24 * k, 4 * k); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.ellipse(mx, y + 22 * k, 5.5 * k, 2.2 * k, 0, 0, Math.PI * 2); ctx.fill();
    // manette (tourne avec l'ouverture)
    const [hx] = S(10, 0), hy = y - 15 * k;
    ctx.fillStyle = chrome(hx - 4 * k, 0, hx + 4 * k, 0); ctx.fillRect(hx - 3.5 * k, hy - 10 * k, 7 * k, 10 * k);
    ctx.save(); ctx.translate(hx, hy - 11 * k); ctx.rotate(-sens * ouv * Math.PI / 2.2);
    ctx.fillStyle = chrome(-18 * k, -4 * k, 18 * k, 4 * k);
    ctx.beginPath(); ctx.roundRect(-20 * k, -4 * k, 40 * k, 8 * k, 4 * k); ctx.fill();
    ctx.fillStyle = '#2563eb'; ctx.beginPath(); ctx.arc(0, 0, 4.2 * k, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
    return { bouche: { x: mx, y: y + 23 * k }, rect: { x: Math.min(tx0, bx1) , y: y - 40 * k, w: 120 * k, h: 64 * k } };
  }

  /* ── Le filet d'eau (largeur selon le débit, reflets qui descendent) ── */
  function filet(ctx, x, y0, y1, o = {}) {
    const q = Math.max(0, Math.min(1, o.debit ?? .5)), t = o.t ?? 0, c = o.teinte || TEINTES.eau;
    if (q <= 0 || y1 <= y0) return;
    const w = 3 + 9 * q;
    ctx.save();
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, rgba(mix(c, -.2), .55)); g.addColorStop(.45, rgba(mix(c, .55), .9)); g.addColorStop(1, rgba(mix(c, -.3), .6));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w * .4, y0); ctx.lineTo(x + w * .4, y0); ctx.lineTo(x + w / 2, y1); ctx.lineTo(x - w / 2, y1); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.rect(x - w, y0, 2 * w, y1 - y0); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 6; i++) { const yy = y0 + (((t * 160 + i * 31) % (y1 - y0 + 30)) - 15); ctx.fillRect(x - w * .15, yy, w * .3, 7); }
    ctx.restore();
    // éclaboussure à l'arrivée
    ctx.save(); ctx.fillStyle = rgba(mix(c, .6), .75);
    for (let i = 0; i < 5; i++) { const a = Math.PI + (i + .5) * Math.PI / 5, rr = 4 + 5 * q + 2 * Math.sin(t * 9 + i); ctx.beginPath(); ctx.arc(x + Math.cos(a) * rr * 1.6, y1 + Math.sin(a) * rr * .7, 1.6 + q, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }

  /* ── La cuve de verre ── */
  function cuve(ctx, x, y, w, h, niveau, o = {}) {
    const t = o.t ?? 0, couches = o.couches || [{ part: 1, teinte: TEINTES.eau }];
    const n = Math.max(0, Math.min(1, niveau)), yS = y + h - n * h;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    ctx.fillStyle = 'rgba(200,225,240,.10)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, [2, 2, 8, 8]); ctx.fill();
    ctx.shadowColor = 'transparent';
    // l'eau, en couches (de bas en haut)
    if (n > 0) {
      ctx.save(); ctx.beginPath(); ctx.roundRect(x + 3, y, w - 6, h - 3, [0, 0, 6, 6]); ctx.clip();
      let yb = y + h - 3; const tot = couches.reduce((s, c) => s + c.part, 0) || 1;
      couches.forEach((cc, i) => {
        const hh = (n * h - 3) * cc.part / tot, c = cc.teinte || TEINTES.eau;
        const g = ctx.createLinearGradient(0, yb - hh, 0, yb);
        g.addColorStop(0, rgba(mix(c, .25), .78)); g.addColorStop(1, rgba(mix(c, -.35), .9));
        ctx.fillStyle = g; ctx.fillRect(x + 3, yb - hh, w - 6, hh + .5);
        yb -= hh;
      });
      // surface : ligne claire légèrement ondulée
      ctx.strokeStyle = 'rgba(235,248,255,.95)'; ctx.lineWidth = 2; ctx.beginPath();
      for (let px = 0; px <= w - 6; px += 4) { const yy = yS + Math.sin(px / 9 + t * 6) * (o.agite ? 1.6 : .4); px ? ctx.lineTo(x + 3 + px, yy) : ctx.moveTo(x + 3, yy); }
      ctx.stroke();
      ctx.restore();
    }
    // graduations sur la paroi droite
    if (o.graduations !== false) {
      ctx.strokeStyle = 'rgba(240,248,255,.55)'; ctx.lineWidth = 1;
      const ng = o.graduations || 10;
      for (let i = 1; i < ng; i++) { const yy = y + h - i * h / ng, l = i % 5 === 0 ? 12 : 6; ctx.beginPath(); ctx.moveTo(x + w - 3 - l, yy); ctx.lineTo(x + w - 3, yy); ctx.stroke(); }
    }
    // le verre : parois épaisses claires, reflet vertical
    ctx.strokeStyle = 'rgba(220,240,250,.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(x, y + h - 8); ctx.quadraticCurveTo(x, y + h, x + 8, y + h); ctx.lineTo(x + w - 8, y + h); ctx.quadraticCurveTo(x + w, y + h, x + w, y + h - 8); ctx.lineTo(x + w, y - 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(x + 7, y + 6, 6, h - 16);
    ctx.restore();
    return { x, y, w, h, surface: yS };
  }

  /* ── Le coffre en bois et son cadenas ── */
  function coffre(ctx, x, y, w, h, o = {}) {
    const ouvert = Math.max(0, Math.min(1, o.ouvert ?? 0)), base = TEINTES.bois, hc = h * .28;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x + w / 2 + 4, y + h + 3, w * .55, 6, 0, 0, Math.PI * 2); ctx.fill();
    const planches = (x0, y0, ww, hh, sombre) => {
      const g = ctx.createLinearGradient(0, y0, 0, y0 + hh);
      g.addColorStop(0, rgba(mix(base, .18 - sombre), 1)); g.addColorStop(1, rgba(mix(base, -.35 - sombre), 1));
      ctx.fillStyle = g; ctx.fillRect(x0, y0, ww, hh);
      ctx.strokeStyle = 'rgba(40,20,5,.45)'; ctx.lineWidth = 1;
      const np = Math.max(2, Math.round(hh / 14));
      for (let i = 1; i < np; i++) { const yy = y0 + i * hh / np; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + ww, yy); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,230,190,.10)';
      for (let i = 0; i < np; i++) { const yy = y0 + (i + .35) * hh / np; ctx.beginPath(); ctx.moveTo(x0 + 4, yy); ctx.bezierCurveTo(x0 + ww * .3, yy - 2, x0 + ww * .6, yy + 2, x0 + ww - 4, yy); ctx.stroke(); }
    };
    // couvercle ouvert : sa face intérieure se dresse derrière la caisse (un peu en perspective), l'intérieur est sombre
    if (ouvert > 0) {
      const hi = hc * 1.7 * ouvert, ins = 12 * ouvert;
      const gi = ctx.createLinearGradient(0, y - hi, 0, y);
      gi.addColorStop(0, rgba(mix(base, -.25), 1)); gi.addColorStop(1, rgba(mix(base, -.6), 1));
      ctx.fillStyle = gi; ctx.beginPath(); ctx.moveTo(x - 4 + ins, y - hi); ctx.lineTo(x + w + 4 - ins, y - hi); ctx.lineTo(x + w + 4, y); ctx.lineTo(x - 4, y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(20,10,0,.7)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#6b7280'; for (const fx of [x + w * .12, x + w * .88 - 6]) ctx.fillRect(fx + (fx < x + w / 2 ? ins * .5 : -ins * .5), y - hi, 6, hi);
      ctx.fillStyle = '#1f1006'; ctx.fillRect(x + 3, y - 3, w - 6, 9);
    }
    // caisse
    planches(x, y, w, h, 0);
    // cerclages métalliques
    ctx.fillStyle = '#6b7280'; for (const fx of [x + w * .12, x + w * .88 - 6]) ctx.fillRect(fx, y, 6, h);
    ctx.strokeStyle = 'rgba(20,10,0,.7)'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h);
    // couvercle (pivote vers l'arrière autour de son bord haut)
    if (ouvert < 1) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(1, 1 - ouvert); ctx.translate(-x, -y);
    planches(x - 4, y - hc, w + 8, hc, .05);
    ctx.fillStyle = '#6b7280'; for (const fx of [x + w * .12, x + w * .88 - 6]) ctx.fillRect(fx, y - hc, 6, hc);
    ctx.strokeStyle = 'rgba(20,10,0,.7)'; ctx.strokeRect(x - 4, y - hc, w + 8, hc);
    ctx.restore();
    }
    // plaque et cadenas au milieu du bord avant
    const sx = x + w / 2, sy = y + 6;
    ctx.fillStyle = '#9ca3af'; ctx.fillRect(sx - 9, y - 4, 18, 14);
    const co = o.cadenasOuvert ? 1 : 0, lh = 22, lw = 24;
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(sx + (co ? 8 : 0), sy + 6 - co * 8, lw * .38, Math.PI, 0); ctx.stroke();
    const gc = ctx.createLinearGradient(sx - lw / 2, 0, sx + lw / 2, 0);
    gc.addColorStop(0, '#b8862b'); gc.addColorStop(.45, '#f4d27a'); gc.addColorStop(1, '#8a5f12');
    ctx.fillStyle = gc; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 4;
    ctx.beginPath(); ctx.roundRect(sx - lw / 2, sy + 6, lw, lh, 4); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(sx, sy + 14, 3, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(sx - 1.3, sy + 14, 2.6, 7);
    // étiquette peinte sur la face avant (texte sombre et gras)
    if (o.etiquette) {
      const t = o.tailleEtiquette ?? 20;
      ctx.font = `700 ${t}px 'Patrick Hand','Caveat','Comic Sans MS',cursive`;
      const lw2 = ctx.measureText(o.etiquette).width + 18, ex = x + w / 2 - lw2 / 2, ey = y + h * .55;
      ctx.fillStyle = '#f5ecd2'; ctx.beginPath(); ctx.roundRect(ex, ey, lw2, t + 10, 4); ctx.fill();
      ctx.strokeStyle = 'rgba(60,40,10,.6)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#0b1f2a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.etiquette, x + w / 2, ey + (t + 10) / 2 + 1);
    }
    ctx.restore();
    return { serrure: { x: sx, y: sy + 17 }, rect: { x: x - 4, y: y - hc, w: w + 8, h: h + hc } };
  }

  /* ── La clé dorée et son étiquette ── */
  function cle(ctx, x, y, o = {}) {
    const k = o.echelle ?? 1, a = o.angle ?? 0, or = TEINTES.or;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(k, k);
    if (o.eclat) { ctx.shadowColor = 'rgba(250,204,21,.9)'; ctx.shadowBlur = 16 * o.eclat; }
    const g = ctx.createLinearGradient(0, -10, 0, 10);
    g.addColorStop(0, rgba(mix(or, .5), 1)); g.addColorStop(.5, rgba(or, 1)); g.addColorStop(1, rgba(mix(or, -.45), 1));
    ctx.fillStyle = g;
    // anneau (à gauche), tige, panneton (à droite) : la pointe est en (0, 0) + 0 ; l'anneau en -70
    ctx.beginPath(); ctx.arc(-62, 0, 12, 0, Math.PI * 2); ctx.arc(-62, 0, 5.5, 0, Math.PI * 2, true); ctx.fill('evenodd');
    ctx.fillRect(-52, -3.5, 50, 7);
    ctx.beginPath(); ctx.moveTo(-22, 3); ctx.lineTo(-22, 11); ctx.lineTo(-16, 11); ctx.lineTo(-16, 7); ctx.lineTo(-11, 7); ctx.lineTo(-11, 12); ctx.lineTo(-5, 12); ctx.lineTo(-5, 3); ctx.closePath(); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(90,60,10,.7)'; ctx.lineWidth = .8; ctx.strokeRect(-52, -3.5, 50, 7);
    ctx.restore();
    if (o.etiquette) {
      const t = o.taille ?? 19;
      ctx.save(); ctx.font = `700 ${t}px 'Patrick Hand','Caveat','Comic Sans MS',cursive`;
      const ax = x + Math.cos(a) * -62 * k - Math.sin(a) * 0, ay = y + Math.sin(a) * -62 * k;
      const lw = ctx.measureText(o.etiquette).width + 16, ex = ax - lw / 2, ey = ay + 16 * k;
      ctx.strokeStyle = 'rgba(230,230,230,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ax, ay + 10 * k); ctx.lineTo(ax, ey); ctx.stroke();
      ctx.fillStyle = '#fff7e0'; ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 3; ctx.beginPath(); ctx.roundRect(ex, ey, lw, t + 9, 4); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#0b1f2a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.etiquette, ax, ey + (t + 9) / 2 + 1);
      ctx.restore();
    }
  }

  /* ── La petite carte de papier (ce qu'on range dans le coffre) ── */
  function carte(ctx, x, y, texte, o = {}) {
    const t = o.taille ?? 20;
    ctx.save(); ctx.font = `700 ${t}px 'Patrick Hand','Caveat','Comic Sans MS',cursive`;
    const w = ctx.measureText(texte).width + 22, h = t + 14;
    ctx.translate(x, y); ctx.rotate(o.angle ?? -.04);
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#fdf6e3'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 3); ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = '#0b1f2a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(texte, 0, 1);
    ctx.restore();
    return { x: x - w / 2, y: y - h / 2, w, h };
  }

  window.Lexique.scenesPrimitives = { TEINTES, route, voiture, roue, compteur, odometre, borne, feu, robinet, filet, cuve, coffre, cle, carte };
})();
