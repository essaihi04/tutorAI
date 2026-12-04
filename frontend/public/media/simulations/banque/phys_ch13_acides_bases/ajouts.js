/*
 * Ajouts locaux au lexique visuel (banque des visuels, phys_ch13_acides_bases, 04/12/2026).
 * Élément absent de shared/lexique/ : la BURETTE graduée (le README du lexique relève « burette en 5 versions » et aucune
 * fonction commune). Copie mot pour mot de Mat.burette de chimie/acides-bases-tableau/dosage.html, pour que la burette des
 * pages de la banque soit celle du cours. À verser dans lexique-chimie.js (Lexique.chimie.burette) au prochain passage.
 *   Ajouts.burette(ctx, { x, yH, yR, yp }, V, a) : burette 0 → 50 mL (0 en haut), V = volume déjà versé, robinet, pointe en (x, yp).
 */
(function () {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rgba = ([r, g, b, a], k = 1) => `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${Math.max(0, Math.min(1, a * k)).toFixed(3)})`;
  const eclair = (c, k) => [c[0] + (255 - c[0]) * k, c[1] + (255 - c[1]) * k, c[2] + (255 - c[2]) * k, c[3]];
  const sombre = (c, k) => [c[0] * (1 - k), c[1] * (1 - k), c[2] * (1 - k), Math.min(1, c[3] * (1 + k * .4))];
  const SOUDE = [112, 194, 248, .38];
  function burette(ctx, Bu, V, a = 1) {
    const { x, yH, yR, yp } = Bu, k = (yR - yH) / 50;
    ctx.save(); ctx.globalAlpha = a;
    const yl = yH + clamp(V, 0, 50) * k;
    const g = ctx.createLinearGradient(x - 5, 0, x + 5, 0); g.addColorStop(0, rgba(sombre(SOUDE, .1), 1.6)); g.addColorStop(.5, rgba(eclair(SOUDE, .4), 1.2)); g.addColorStop(1, rgba(SOUDE, 1.8));
    ctx.fillStyle = g; ctx.fillRect(x - 5, yl, 10, yR - yl);
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 5, yl); ctx.lineTo(x + 5, yl); ctx.stroke();
    ctx.strokeStyle = 'rgba(225,238,250,.85)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect(x - 6.5, yH - 6, 13, yR - yH + 6, 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(225,238,250,.5)'; ctx.lineWidth = 1;
    for (let v = 0; v <= 50; v += 5) { const gy = yH + v * k; ctx.beginPath(); ctx.moveTo(x - 6, gy); ctx.lineTo(x - (v % 10 ? 2 : 0), gy); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x + 2, yH, 2, yR - yH);
    ctx.fillStyle = '#3b4148'; ctx.fillRect(x - 3.5, yR, 7, 9); ctx.fillStyle = '#c7ccd2'; ctx.fillRect(x - 12, yR + 2.5, 24, 4);
    ctx.strokeStyle = 'rgba(225,238,250,.85)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - 2, yR + 9); ctx.lineTo(x - .7, yp); ctx.moveTo(x + 2, yR + 9); ctx.lineTo(x + .7, yp); ctx.stroke();
    ctx.restore();
  }
  window.Ajouts = Object.assign(window.Ajouts || {}, { burette, SOUDE });
})();
