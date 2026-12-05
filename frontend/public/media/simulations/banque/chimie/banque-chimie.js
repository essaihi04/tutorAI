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
 *   BanqueChimie.horloge, espece, loupe : le mouvement des scènes (voir plus bas).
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

  /* ══ Le mouvement (05/12/2026, règle de l'utilisateur : « la simulation doit être réelle et BOUGER ») ══════════════════
   * Une horloge RÉELLE (elle ne s'arrête pas à la fin du déroulé, contrairement à D.S.t) ; les pages passent
   * `anime: () => true` à Deroule : la scène se repeint à chaque image, même à l'arrêt.
   *   BanqueChimie.horloge() : secondes depuis l'ouverture de la page.
   *   BanqueChimie.espece(ctx, nom, x, y, k, ang, a) : une molécule ou un ion PEINT (lexique : H₃O⁺, HO⁻, H₂O, Na⁺, Cl⁻,
   *       Fe²⁺… ; modèles de commun.js : CH₃COOH, CH₃COO⁻, HCOOH, HCOO⁻, NH₃, NH₄⁺ ; CH₃NH₂ et CH₃NH₃⁺ assemblés d'atomes).
   *   BanqueChimie.loupe(ctx, cx, cy, r, t, o) : la solution vue de très près (loupe peinte de deroule.js) ; les espèces
   *       o.especes = [[nom, n], …] s'agitent ; o.echange = { donneur: ['CH3COOH', 'CH3COO⁻'], accepteur: ['H2O', 'H3O⁺'],
   *       periode } : un proton H⁺ (bille rose du lexique) passe du donneur à l'accepteur puis revient (équilibre) ;
   *       o.sens = 1 : il ne revient pas (réaction totale, la paire se reforme). o.manche : angle du manche (rad).
 *   BanqueChimie.transfert(ctx, xD, yD, xA, yA, t, o) : le même échange du proton, hors loupe (molécules au tableau).
   * Tout reste DANS le cercle de la loupe (la boîte de l'encre ne bouge pas).
   */
  const T0 = performance.now();
  const horloge = () => (performance.now() - T0) / 1000;
  const L = () => window.Lexique, LCh = () => window.Lexique.chimie, Rd = () => window.Rendu;
  /** Méthylamine : CH₃ (C jaune + 3 H) lié à NH₂ (N bleu + 2 H) ; plus = true : un 3ᵉ H sur N (le proton capté, rose). */
  function methylamine(ctx, x, y, k, ang, a, plus) {
    const R = Rd(), co = Math.cos(ang), si = Math.sin(ang);
    const at = [['H', -11, -5, -1], ['H', -11, 5, 1], ['H', -6, -8, -1], ['C', -5, 0, 0], ['N', 5, 0, 0], ['H', 9, -6, -1], ['H', 10, 5, 1]];
    if (plus) at.push(['Hp', 12, -1, 2]);
    at.sort((p, q) => p[3] - q[3]).forEach(([el, dx, dy]) => R.atome(ctx, x + (dx * co - dy * si) * k, y + (dx * si + dy * co) * k, (R.EL[el]?.r ?? 5) * k, el, a));
  }
  function espece(ctx, nom, x, y, k = 1, ang = 0, a = 1) {
    const R = Rd(), Lx = L();
    switch (nom) {
      case 'H3O⁺': return Lx.h3o(ctx, x, y, { echelle: k * .9, alpha: a });
      case 'HO⁻': return Lx.ho(ctx, x, y, { echelle: k * .9, alpha: a });
      case 'H2O': return Lx.h2o(ctx, x, y, { echelle: k * .85, alpha: a });
      case 'CH3COOH': return R.molecule(ctx, 'CH3COOH', x, y, k * .85, ang, a);
      case 'CH3COO⁻': return R.molecule(ctx, 'CH3COO', x, y, k * .85, ang, a);
      case 'HCOOH': return R.molecule(ctx, 'HCOOH', x, y, k, ang, a);
      case 'HCOO⁻': return R.molecule(ctx, 'HCOOH', x, y, k, ang, a, { sansProton: true });
      case 'NH3': return R.molecule(ctx, 'NH3', x, y, k * 1.05, ang, a);
      case 'NH4⁺': return R.molecule(ctx, 'NH4', x, y, k * 1.05, ang, a);
      case 'CH3NH2': return methylamine(ctx, x, y, k * .95, ang, a, false);
      case 'CH3NH3⁺': return methylamine(ctx, x, y, k * .95, ang, a, true);
      default: { ctx.save(); ctx.globalAlpha *= a; LCh().ion(ctx, x, y, 12 * k, nom); ctx.restore(); }
    }
  }
  /** Un nombre pseudo-aléatoire fixe (i, j) → [0, 1[ : les mouvements sont les mêmes à chaque image. */
  const hasard = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  /**
   * Le transfert d'un proton H⁺ (bille rose du lexique) entre deux espèces peintes, en boucle (horloge t) :
   * o.donneur = [avant, après] (ex. ['CH3COOH', 'CH3COO⁻']), o.accepteur = [avant, après] (ex. ['H2O', 'H3O⁺']), o.periode (s),
   * o.k (échelle), o.saut (hauteur de l'arc), o.sens = 1 : pas de retour (réaction totale : la paire suivante arrive en douceur).
   * Renvoie l'état : 'avant' | 'aller' | 'apres' | 'retour'.
   */
  function transfert(ctx, xD, yD, xA, yA, t, o = {}) {
    const per = o.periode ?? 4, u = ((t / per) % 1 + 1) % 1, retour = !o.sens, k = o.k ?? 1;
    // 0 → .35 : avant ; .35 → .5 : le proton passe ; .5 → .85 : après ; .85 → 1 : il revient (ou la paire se reforme).
    const apres = u >= .5 && (u < .85 || !retour), vol = (u >= .35 && u < .5) ? (u - .35) / .15 : (retour && u >= .85) ? 1 - (u - .85) / .15 : -1;
    const alpha = retour ? 1 : u < .1 ? u / .1 : u >= .85 ? 1 - (u - .85) / .15 : 1;   // totale : la paire suivante arrive en douceur
    espece(ctx, vol >= 0 || apres ? o.donneur[1] : o.donneur[0], xD, yD, k, o.angD ?? .15, alpha);
    espece(ctx, vol >= 0 || !apres ? o.accepteur[0] : o.accepteur[1], xA, yA, k, o.angA ?? -.2, alpha);
    if (vol >= 0) {
      const s = vol * vol * (3 - 2 * vol), dx = Math.sign(xA - xD) || 1, x0 = xD + dx * 12 * k, x1 = xA - dx * 6 * k;
      L().proton(ctx, x0 + (x1 - x0) * s, yD + (yA - yD) * s - Math.sin(s * Math.PI) * (o.saut ?? 14 * k), { r: 6.5 * k });
    }
    return vol >= 0 ? (u < .5 ? 'aller' : 'retour') : apres ? 'apres' : 'avant';
  }
  function loupe(ctx, cx, cy, r, t, o = {}) {
    const P = window.Peinture, k = o.k ?? r / 58;
    ctx.save();
    if (P && P.loupeFond) P.loupeFond(ctx, cx, cy, r); else Rd().lentille(ctx, cx, cy, r);
    ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, Math.PI * 2); ctx.clip();
    const E = o.echange, paire = E ? [[cx - r * .36, cy + r * .02], [cx + r * .34, cy - r * .04]] : [];
    // Les places : une spirale régulière, sans celles de la paire qui échange le proton.
    const liste = []; for (const [nom, n] of o.especes || []) for (let i = 0; i < n; i++) liste.push(nom);
    const places = [];
    for (let N = liste.length + (E ? 3 : 0); places.length < liste.length && N < liste.length + 40; N++) {
      places.length = 0;
      for (let i = 0; i < N; i++) {
        const rho = r * .7 * Math.sqrt((i + .5) / N), th = i * 2.39996 + .7, x = cx + rho * Math.cos(th), y = cy + rho * Math.sin(th);
        if (!paire.some(([px, py]) => Math.hypot(x - px, y - py) < r * .3)) places.push([x, y]);
      }
    }
    liste.forEach((nom, i) => {
      const [bx, by] = places[i] || [cx, cy], f1 = .7 + hasard(i, 1) * .9, f2 = .6 + hasard(i, 2) * .9;
      const x = bx + Math.sin(t * f1 + hasard(i, 3) * 6.28) * r * .07, y = by + Math.cos(t * f2 + hasard(i, 4) * 6.28) * r * .07;
      espece(ctx, nom, x, y, k, Math.sin(t * .8 * f2 + i) * .9 + hasard(i, 5) * 6.28);
    });
    if (E) {
      const vib = j => [Math.sin(t * 1.3 + j) * r * .03, Math.cos(t * 1.1 + j * 2) * r * .03];
      const [d0, d1] = vib(1), [a0, a1] = vib(2);
      transfert(ctx, paire[0][0] + d0, paire[0][1] + d1, paire[1][0] + a0, paire[1][1] + a1, t, { ...E, k, saut: r * .22 });
    }
    ctx.restore();
    if (P && P.loupeCadre) P.loupeCadre(ctx, cx, cy, r, o.manche ?? Math.PI * .75);
  }
  /** Un objet PEINT (ctx) n’entre pas dans la boîte de l’encre mesurée par la scène (seuls traits et textes de craie y
   *  entrent) : on y ajoute sa boîte par un trait invisible, tracé seulement pendant la mesure. */
  function boite(c, D, x0, y0, x1, y1) {
    if (D.scene.mesurant) { c.ligne(x0, y0, x1, y1, { couleur: 'rgba(0,0,0,0)', largeur: .1 }); }
  }
  window.BanqueChimie = { ACIDES, L_H3O, h, choix, frac, ecran: A => ({ x: A.x + 10, y: A.y + 10, w: A.w - 20, h: 38 }), horloge, espece, loupe, transfert, hasard, boite };
})();
