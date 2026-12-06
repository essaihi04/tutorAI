/*
 * Ajouts locaux de la banque « phys_ch12_etat_equilibre » (04/12/2026) — à signaler pour le kit partagé.
 *
 * Fraction(c, x, y, num, den, o) : une vraie fraction à la craie dont le numérateur ou le dénominateur porte des
 * exposants (ions : H₃O⁺, CH₃COO⁻). Le kit sait écrire « ⟦num|dén⟧ », mais dans ce dossier exposants.js remplace
 * Craie.texte dès qu’un exposant est présent et la notation ⟦⟧ n’est plus lue (elle s’écrit telle quelle). Ce petit
 * module écrit donc les deux étages avec c.texte (indices, exposants et états restent gérés) et le trait entre eux.
 *   x : bord gauche de la fraction ; y : ligne du trait (le numérateur au-dessus, le dénominateur en dessous).
 *   o : { taille, couleur, couleurNum, couleurDen } ; renvoie la largeur de la fraction.
 */
(function () {
  'use strict';
  const brut = s => String(s).replace(/_\{([^}]*)\}/g, '$1').replace(/[_^{}]/g, '');
  function largeur(c, s, t) {
    // Les indices et exposants s’écrivent à 62 % : on les compte à 62 %.
    c.ctx.font = `${t}px ${window.Tableau.POLICE}`;
    let w = 0;
    for (const m of String(s).split(/(_\{[^}]*\}|[₀-₉⁰-⁹⁺⁻]+)/)) {
      if (!m) continue;
      const petit = /^_\{|^[₀-₉⁰-⁹⁺⁻]/.test(m);
      w += c.ctx.measureText(brut(m)).width * (petit ? .62 : 1);
    }
    return w;
  }
  window.Fraction = function (c, x, y, num, den, o = {}) {
    const t = o.taille ?? 18, wn = largeur(c, num, t), wd = largeur(c, den, t), w = Math.max(wn, wd) + t * .5;
    c.texte(num, x + (w - wn) / 2, y - t * .42, { taille: t, couleur: o.couleurNum || o.couleur || 'blanc' });
    c.ligne(x, y, x + w, y, { couleur: o.couleur || 'blanc', largeur: Math.max(1.4, t * .09), tremble: .25, duree: .12 });
    c.texte(den, x + (w - wd) / 2, y + t * 1.12, { taille: t, couleur: o.couleurDen || o.couleur || 'blanc' });
    return w;
  };
  window.Fraction.largeur = (c, num, den, t = 18) => Math.max(largeur(c, num, t), largeur(c, den, t)) + t * .5;
})();
