/*
 * Petits outils des visuels de chimie de la banque du mode libre (05/12/2026). Chargé APRÈS tableau.js et deroule.js.
 *
 *   BanqueChimie.choix({ id, label, liste, texte, valeur, onchange }) : un curseur du kit (Tableau.curseur) qui parcourt
 *       une liste de valeurs (concentrations, acides…) ; son libellé affiche texte(valeur). Renvoie l’élément (el.maj(i)).
 *   BanqueChimie.ACIDES : les acides des cours ch11-ch13, avec les valeurs des scènes du cours (une seule source ici) :
 *       éthanoïque K = 1,6·10⁻⁵ (pH 3,40 à 1,0·10⁻² mol/L, τ = 0,040), méthanoïque K = 1,8·10⁻⁴ (pH 2,90, τ = 0,13),
 *       chlorhydrique (réaction totale, τ = 1) ; λ en mS·m²·mol⁻¹ (H₃O⁺ 35,0 ; CH₃COO⁻ 4,09 ; HCOO⁻ 5,46 ; Cl⁻ 7,63).
 *   BanqueChimie.h(acide, C) : [H₃O⁺]éq (mol/L) — racine de h² + K·h − K·C = 0 (l’eau négligée), C pour un acide fort.
 *   BanqueChimie.ecran : l’écran des appareils peints (lexique-chimie appelle `ecran(A)` de la page).
 */
(function () {
  'use strict';
  const T = window.Tableau;
  const ACIDES = [
    { id: 'ethanoique', nom: 'acide éthanoïque', AH: 'CH₃COOH', A: 'CH₃COO⁻', K: 1.6e-5, lA: 4.09 },
    { id: 'methanoique', nom: 'acide méthanoïque', AH: 'HCOOH', A: 'HCOO⁻', K: 1.8e-4, lA: 5.46 },
    { id: 'chlorhydrique', nom: 'acide chlorhydrique', AH: 'HCl', A: 'Cl⁻', K: Infinity, lA: 7.63 },
  ];
  const L_H3O = 35.0;
  function h(a, C) {
    if (!Number.isFinite(a.K)) return C;
    return (-a.K + Math.sqrt(a.K * a.K + 4 * a.K * C)) / 2;
  }
  function choix({ id, label, liste, texte, valeur = 0, onchange }) {
    const el = T.curseur({ id, label, min: 0, max: liste.length - 1, step: 1, valeur, commande: 'set_parameters', onchange: i => onchange(liste[i], i) });
    const lire = () => { el.querySelector('b').textContent = texte(liste[+el.input.value]); };
    el.input.addEventListener('input', lire);
    const maj = el.maj; el.maj = i => { maj(i); lire(); };
    lire();
    return el;
  }
  /**
   * Relation avec de vraies fractions, même quand un exposant s’y trouve (« ⟦C·τ²|1 − τ⟧ » n’est pas lu par exposants.js) :
   * parts = ['K = ', { n: 'C·τ²', d: '1 − τ' }, ' ≈ 1,6·10⁻⁵'] ; numérateur au-dessus d’un trait de craie, dénominateur dessous ;
   * { e: 'pKa₂ − pKa₁' } : un exposant (petit et haut) qui peut contenir des indices.
   * o : couleur, taille, align ('left' | 'center'), max (largeur totale). Renvoie la largeur écrite.
   */
  function frac(c, x, y, parts, o = {}) {
    let t = o.taille ?? 18;
    const larg = (p, tt) => (typeof p === 'string' ? c.largeurTexte(p, tt) : p.e != null ? c.largeurTexte(p.e, tt * .66) * 1.35 + tt * .3 : Math.max(c.largeurTexte(p.n, tt * .82), c.largeurTexte(p.d, tt * .82)) + tt * .4);
    let total = parts.reduce((s, p) => s + larg(p, t), 0);
    if (o.max && total > o.max) { t = Math.max(13, t * o.max / total); total = parts.reduce((s, p) => s + larg(p, t), 0); }
    let px = o.align === 'center' ? x - total / 2 : o.align === 'right' ? x - total : x;
    const st = { couleur: o.couleur, taille: t };
    for (const p of parts) {
      const w = larg(p, t);
      if (typeof p === 'string') c.texte(p, px, y, st);
      else if (p.e != null) c.texte(p.e, px + t * .05, y - t * .5, { ...st, taille: t * .66, plancher: false });   // exposant écrit à la main (indices permis)
      else {
        const tf = t * .82, xc = px + w / 2;
        c.texte(p.n, xc, y - t * .5, { ...st, taille: tf, align: 'center' });
        c.ligne(px + t * .12, y - t * .3, px + w - t * .12, y - t * .3, { couleur: o.couleur || 'blanc', largeur: Math.max(1.3, t * .08), tremble: .25, duree: .1 });
        c.texte(p.d, xc, y + t * .62, { ...st, taille: tf, align: 'center' });
      }
      px += w;
    }
    return total;
  }
  window.BanqueChimie = { ACIDES, L_H3O, h, choix, frac, ecran: A => ({ x: A.x + 10, y: A.y + 10, w: A.w - 20, h: 38 }) };
})();
