/*
 * Ajouts locaux au lexique visuel, banque du cours « phys_ch2_ondes_periodiques » (04/12/2026).
 * Élément absent de shared/lexique/ : le VIBREUR de la corde. Il est dessiné ici EXACTEMENT comme dans le cours
 * (physics/ondes-periodiques-tableau/corde.html, peindreVibreur) — même boîtier, même haut-parleur, même voyant,
 * même tige — pour que l'objet garde un seul dessin. À verser dans lexique-physique.js (Lexique.physique.ondes.vibreur)
 * et dans docs/lexique-visuel/corde.md, puis à remplacer ici par l'appel du lexique.
 *
 *   AjoutsOndes.vibreur(ctx, xs, ys, haut, allume)
 *     xs : abscisse de la tige (le point S) ; ys : ordonnée de la pince (le bout de la corde) ;
 *     haut : ordonnée du dessus du boîtier ; allume : voyant vert.
 */
(function () {
  'use strict';
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function vibreur(ctx, xs, ys, haut, allume = true) {
    const bx = xs - 64, bw = 76, bh = 44;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.3)'; rr(ctx, bx + 4, haut + 6, bw, bh, 7); ctx.fill();
    const g = ctx.createLinearGradient(0, haut, 0, haut + bh);
    g.addColorStop(0, '#9aa6b2'); g.addColorStop(.45, '#5d6873'); g.addColorStop(1, '#2b3239');
    ctx.fillStyle = g; rr(ctx, bx, haut, bw, bh, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1; ctx.stroke();
    const cx = bx + 24, cy = haut + bh / 2, hp = ctx.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, 13);
    hp.addColorStop(0, '#59636e'); hp.addColorStop(.7, '#15191d'); hp.addColorStop(1, '#a9b4bf');
    ctx.fillStyle = hp; ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = allume ? '#4ade80' : '#334155'; ctx.beginPath(); ctx.arc(bx + bw - 13, haut + 11, 3.2, 0, Math.PI * 2); ctx.fill();
    if (allume) { ctx.fillStyle = 'rgba(74,222,128,.25)'; ctx.beginPath(); ctx.arc(bx + bw - 13, haut + 11, 6.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#1f252b'; ctx.fillRect(xs - 6, haut - 4, 12, 5);                     // le guide de la tige
    const tg = ctx.createLinearGradient(xs - 2.5, 0, xs + 2.5, 0);
    tg.addColorStop(0, '#6b7280'); tg.addColorStop(.5, '#f1f5f9'); tg.addColorStop(1, '#6b7280');
    ctx.fillStyle = tg; ctx.fillRect(xs - 2.2, ys, 4.4, haut - ys);                        // la tige
    ctx.fillStyle = '#22282e'; rr(ctx, xs - 5, ys - 5, 10, 10, 2.5); ctx.fill();         // la pince qui tient la corde
    ctx.restore();
  }
  window.AjoutsOndes = { vibreur };
})();
