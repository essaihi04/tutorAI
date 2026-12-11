/*
 * paillasse.js — la scène réelle À CÔTÉ des formules (10 décembre 2026, « régénérer ch12 avec plus de réalisme »).
 *
 * Plusieurs vues de ce dossier n'écrivaient que des formules à la craie (quotient.html?vue=definition : l'équation seule).
 * Ici, chaque vue déclarée dans SCENES reçoit, à GAUCHE de ses écritures, la paillasse peinte de la solution dont elle
 * parle : le flacon étiqueté qui verse, le bécher et sa solution, la sonde, l'afficheur du pH-mètre (ou du conductimètre),
 * et une loupe où les espèces bougent ; l'espèce dont la voix parle s'y allume au même instant (étapes du déroulé).
 * Tout est peint par le lexique visuel commun (Lexique.chimie : bécher, flacon, pH-mètre, sonde, conductimètre, cellule)
 * et par les modèles moléculaires du dossier (Rendu.molecule : C jaune, O rouge, H blanc, H⁺ rose) : aucun dessin local.
 *
 * Aucune vue n'est réécrite : la scène occupe la bande x ∈ [X0, −8] du cadre (à gauche du 0), que commun.js ajoute à la
 * boîte de l'encre (scene.minX) et que blocs.js reçoit comme première colonne sur un tableau large.
 *   <script src="/media/simulations/shared/lexique/lexique-chimie.js"></script>   (avant commun.js ou après : peu importe)
 *   <script src="paillasse.js"></script>                                           (après commun.js et blocs.js)
 *   Paillasse.installer('quotient', BLOCS)      // une fois, après la déclaration des BLOCS de la page
 *   Paillasse.dessiner(c, M, 'quotient')        // dans dessiner(), juste après M.scene.cadre() et AVANT la vue
 * Le temps d'écriture de la vue ne change pas (les légendes de la scène sont écrites d'un coup) : les moments restent
 * ceux des pistes déjà enregistrées.
 */
(function () {
  'use strict';
  const LARG = 232, X0 = -(LARG + 8), TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const doux = p => { p = clamp(p, 0, 1); return p * p * (3 - 2 * p); };

  /* Modèles ajoutés à ceux du dossier (mêmes atomes, mêmes couleurs) : acide butanoïque, méthylamine et leurs ions. */
  function modeles() {
    const R = window.Rendu; if (!R || R.MODELES.C3H7COOH) return;
    const queue = [['H', -30.6, -3.6, -1], ['H', -30.2, 4.6, 1], ['H', -26.2, -6.6, -1], ['C', -24.6, .4, 0], ['H', -17.4, 6.8, 1], ['C', -15.6, .4, 0], ['H', -8.4, -6.8, -1], ['C', -6.6, .4, 0]];
    R.MODELES.C3H7COO = [...queue, ['C', 2.6, .4, 0], ['O', 6.4, -6.8, 1], ['O', 8.6, 4.6, 1]];
    R.MODELES.C3H7COOH = [...R.MODELES.C3H7COO, ['Hp', 13.6, 3.2, 2]];
    R.MODELES.CH3NH2 = [['H', -10.6, -3.6, -1], ['H', -10.2, 4.6, 1], ['H', -6.2, -6.6, -1], ['C', -4.6, .4, 0], ['N', 4.6, .4, 0], ['H', 8.4, -5, 1], ['H', 9, 5, 1]];
    R.MODELES.CH3NH3 = [...R.MODELES.CH3NH2, ['Hp', 11.6, .2, 2]];
    R.MODELES.C6H5COO = [['C', -20, -5, 0], ['C', -20, 5, 0], ['C', -12, -10, 0], ['C', -12, 10, 0], ['C', -4, -5, 0], ['C', -4, 5, 0], ['C', 4.6, .4, 0], ['O', 8.4, -6.8, 1], ['O', 10.6, 4.6, 1]];
    R.MODELES.C6H5COOH = [...R.MODELES.C6H5COO, ['Hp', 15.6, 3.2, 2]];
  }

  const A_ETH = { CH3COOH: 3, H2O: 3, CH3COO: 1, H3O: 1 };
  const NOMS = { CH3COOH: 'CH₃COOH', CH3COO: 'CH₃COO⁻', H3O: 'H₃O⁺', H2O: 'H₂O', HO: 'HO⁻', C3H7COOH: 'C₃H₇COOH', C3H7COO: 'C₃H₇COO⁻',
    CH3NH2: 'CH₃NH₂', CH3NH3: 'CH₃NH₃⁺', HCOOH: 'HCOOH', C6H5COOH: 'C₆H₅COOH', C6H5COO: 'C₆H₅COO⁻' };
  const entre = (M, a, b) => M.commence(a) && !(b && M.commence(b));
  const exA = { flacon: 'CH₃COOH', nom: 'acide éthanoïque', detail: 'C = 1,0·10⁻² mol/L', mesure: '3,41', especes: A_ETH };

  /* Les scènes : page → vue → { flacon, nom, detail, mesure (texte ou fonction), appareil 'ph' | 'sigma', especes, allume(M), teinte(M) }. */
  const SCENES = {
    quotient: {
      definition: { ...exA, allume: M => (entre(M, 'produits', 'reactifs') ? ['CH3COO', 'H3O'] : entre(M, 'reactifs', 'quotient') ? ['CH3COOH'] : []) },
      eau: { ...exA, allume: M => (entre(M, 'eau', 'phrase') ? ['H2O'] : []) },
      sans_unite: { ...exA, detail: 'pendant la transformation', mesure: '3,70', allume: M => (entre(M, 'donnees', 'remplacer') ? ['H3O', 'CH3COO'] : []) },
      au_cours: { ...exA, detail: 'la transformation avance',   // l'afficheur suit la transformation, puis la poignée x si l'élève la déplace
        mesure: M => {
          let h = 0;
          try { h = xVu() > 0 ? hDe(xVu()) : M.vu('arrivee') || M.commence('arrivee') ? 3.89e-4 : M.vu('points') ? 3e-4 : M.commence('points') ? 3e-4 * M.p('points') : 0; } catch (e) { h = 3.89e-4; }
          return (-Math.log10(Math.max(h, 1e-7))).toFixed(2).replace('.', ',');
        },
        allume: M => (entre(M, 'points', 'palier') ? ['CH3COO', 'H3O'] : []) },
      generale: { flacon: 'KI', nom: 'I⁻ et S₂O₈²⁻ : I₂ se forme', detail: 'la solution brunit peu à peu', appareil: null, especes: null,
        teinte: M => { const k = doux((performance.now() / 1000 % 14) / 9); return [112 + (176 - 112) * k, 194 + (108 - 194) * k, 248 + (28 - 248) * k, .36 + .5 * k]; } },
    },
    rappel: {
      taux: { ...exA, allume: M => (entre(M, 'x_eq', 'taux') ? ['H3O'] : entre(M, 'limitee') ? ['CH3COOH'] : []) },
    },
    equilibre: {
      qr_eq: { ...exA, allume: M => (entre(M, 'definition', 'resultat') ? ['CH3COO', 'H3O'] : []) },
      expression: { ...exA, allume: M => (entre(M, 'depart', 'relation') ? ['H3O'] : []) },
      national_2017: { flacon: 'C₃H₇COOH', nom: 'acide butanoïque', detail: 'C = 1,0·10⁻² mol/L', mesure: '3,41',
        especes: { C3H7COOH: 3, H2O: 4, C3H7COO: 1, H3O: 1 }, allume: M => (entre(M, 'relation', 'resultat') ? ['C3H7COO', 'H3O'] : []) },
      national_2021: { flacon: 'AH', nom: 'un acide carboxylique AH', detail: 'C_a = 0,10 mol/L', mesure: '2,88', especes: null },
      base: { flacon: 'CH₃NH₂', nom: 'méthylamine', detail: 'C_b = 1,0·10⁻² mol/L', mesure: '11,3',
        especes: { CH3NH2: 3, H2O: 4, CH3NH3: 1, HO: 1 }, allume: M => (entre(M, 'taux', 'resultat') ? ['CH3NH3', 'HO'] : []) },
    },
    constante: {
      definition: { ...exA, detail: 'à 25 °C', allume: M => (entre(M, 'valeur', 'etat_initial') ? ['CH3COO', 'H3O'] : []) },
      // « inverse » : deux équations côte à côte occupent toute la largeur, la paillasse les ferait déborder.
      c_tau: { ...exA, allume: M => (entre(M, 'tableau', 'remplacer') ? ['H3O', 'CH3COO'] : []) },
    },
  };

  /* Positions de repos des espèces dans la loupe (tirage fixe : la même image à chaque ouverture). */
  function semis(especes, r) {
    let s = 20261210; const alea = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    const liste = []; for (const [nom, n] of Object.entries(especes)) for (let i = 0; i < n; i++) liste.push({ nom });
    const gros = n => /COO|NH/.test(n);
    liste.sort((a, b) => gros(b.nom) - gros(a.nom));
    const places = [];
    for (const m of liste) {
      const ray = gros(m.nom) ? (/C6|C3/.test(m.nom) ? 20 : 15) : 8;
      let best = null, bd = -1e9;
      for (let k = 0; k < 60; k++) {
        const a = alea() * TAU, d = Math.sqrt(alea()) * (r - ray - 5), x = Math.cos(a) * d, y = Math.sin(a) * d;
        let dm = 1e9; for (const p of places) dm = Math.min(dm, Math.hypot(p.x - x, p.y - y) - p.ray - ray);
        if (dm > bd) { bd = dm; best = { x, y }; }
        if (dm > 5) break;
      }
      Object.assign(m, best, { ray, ph: alea() * TAU, w: .5 + alea() * .6, ang: (alea() - .5) * 1.6 });
      places.push(m);
    }
    return liste;
  }
  const SEMIS = new Map();

  function etatDe(M) {
    if (!M.__paillasse) {
      M.__paillasse = { dernier: 0 };
      const sc = M.scene, av = sc.avancer;
      // La scène vit (espèces qui bougent, filet qui coule) : une image toutes les 70 ms quand rien d'autre ne bouge.
      sc.avancer = dt => { const r = av ? av(dt) : false; if (r) return r; const n = performance.now(); if (n - M.__paillasse.dernier > 70) { M.__paillasse.dernier = n; return true; } return false; };
    }
    return M.__paillasse;
  }

  function dessiner(c, M, page) {
    const cfg = (SCENES[page] || {})[M.S.vue]; if (!cfg || !window.Lexique || !window.Lexique.chimie) return;
    modeles();
    const LC = window.Lexique.chimie, R = window.Rendu, sc = M.scene, S = M.S;
    sc.minX = X0;
    if (sc.mesurant) { c.trait([[X0 + 2, 26], [-10, 408]], { largeur: 1 }); return; }
    etatDe(M);
    const now = performance.now() / 1000;
    const p = S.t > 1e5 ? 1 : clamp(S.t / 3.2, 0, 1);                    // l'installation : on verse, on plonge la sonde, on lit
    const verse = clamp(p / .55, 0, 1), range = clamp((p - .55) / .2, 0, 1), lit = clamp((p - .75) / .25, 0, 1);
    const x = u => X0 + u;
    const B = { x: x(86), y: 122, w: 118, h: 106 }, niveau = .62 * doux(verse);
    const base = cfg.teinte ? cfg.teinte(M) : LC.SOLUTIONS.incolore;
    const col = cfg.teinte ? (verse < 1 ? LC.SOLUTIONS.incolore : base) : base;
    const allume = new Set((cfg.allume && S.t > 0 ? cfg.allume(M) : []) || []);
    const mesure = typeof cfg.mesure === 'function' ? cfg.mesure(M) : cfg.mesure;
    const sig = cfg.appareil === 'sigma';
    const A = { x: x(70), y: 22, w: 148, h: 60 }, xs = x(170);
    c.direct(() => {
      const ctx = c.ctx; ctx.save();
      // La paillasse : un plan de travail clair sous la verrerie.
      const gp = ctx.createLinearGradient(0, 226, 0, 242); gp.addColorStop(0, 'rgba(226,232,240,.22)'); gp.addColorStop(1, 'rgba(226,232,240,0)');
      ctx.fillStyle = gp; ctx.fillRect(x(2), 228, LARG - 6, 12);
      const yS = LC.becher(ctx, B, niveau, col);
      // Le flacon : il verse (incliné au-dessus du bécher), puis se range à gauche, étiquette vers nous.
      const k = doux(verse < 1 ? Math.min(1, verse / .18) : 1 - range), fx = x(40) + (B.x + 10 - x(40)) * k * .55, fy = 142 - 60 * k, ang = 1.05 * k;
      ctx.save(); ctx.translate(fx, fy + 42); ctx.rotate(ang); ctx.translate(-fx, -(fy + 42));
      LC.flacon(ctx, fx, fy, 62, 84, { col: [...base.slice(0, 3), Math.max(.4, base[3])], nom: cfg.flacon, taille: 11, niveau: .7 - .4 * doux(verse), bouchon: k > .05 ? 'rgba(0,0,0,0)' : '#1e3a8a' });
      ctx.restore();
      if (verse > .16 && verse < 1) { const xf = B.x + 24; LC.filet(ctx, xf, 114, Math.max(122, yS), col, .9); for (let i = 0; i < 3; i++) LC.goutte(ctx, xf + Math.sin(now * 9 + i * 2) * 5, yS - 2 - ((now * 60 + i * 9) % 14), col, .7); }
      // L'appareil, son câble, la sonde plongée dans la solution.
      if (cfg.appareil !== null) {
        const plonge = doux(clamp((p - .5) / .25, 0, 1)), yB = B.y + B.h - 14 - (1 - plonge) * 96;
        ctx.strokeStyle = '#15191d'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(xs, A.y + A.h - 2); ctx.bezierCurveTo(xs + 16, A.y + A.h + 16, xs - 10, yB - 96, xs, yB - 84); ctx.stroke();
        if (sig) LC.cellule(ctx, xs, yB - 84, yB - 40, 24, 40); else LC.sonde(ctx, xs, yB - 84, yB);
        // La solution, repeinte en voile devant la sonde : elle paraît plongée.
        if (yB > yS) { ctx.fillStyle = LC.rgba(col, .45); ctx.fillRect(xs - 14, yS + 2, 28, Math.min(yB + 6, B.y + B.h - 4) - yS - 2); }
      }
      ctx.restore();
    });
    if (cfg.appareil !== null) {
      // La lecture se stabilise : des chiffres qui défilent, puis la valeur mesurée.
      const aff = lit >= 1 ? mesure : lit <= 0 ? '– –' : (sig ? mesure.replace(/\d/g, () => String(Math.floor(Math.random() * 10))) : `${clamp(7 - (7 - parseFloat(mesure.replace(',', '.'))) * doux(lit), 0, 14).toFixed(2).replace('.', ',')}`);
      if (sig) LC.appareil(c, A, aff, { taille: 19 }); else LC.phmetre(c, A, aff, { voyant: lit });
    }
    // Légendes à la craie, écrites d'un coup : la durée d'écriture de la vue ne change pas.
    const t = c.t, cur = c.cur, tip = c.tip; c.t = 1e9;
    try {
      c.texte(cfg.nom, x(4), 254, { couleur: 'blanc', taille: 15, max: LARG - 8 });
      if (cfg.detail) c.texte(cfg.detail, x(4), 273, { couleur: cfg.teinte ? 'faible' : 'blanc', taille: 15, max: LARG - 8 });
      if (cfg.appareil !== null && lit >= 1) c.texte(sig ? 'σ mesurée' : `pH = ${mesure}`, x(4), 106, { couleur: 'vert', taille: 15 });
    } finally { c.t = t; c.cur = cur; c.tip = tip; }
    c.repere('scene_reelle', B.x - 6, B.y - 6, B.w + 12, B.h + 12, cfg.nom);
    if (cfg.appareil !== null) c.repere('scene_afficheur', A.x, A.y, A.w, A.h, sig ? 'conductimètre' : 'pH-mètre');

    /* La loupe : la solution vue de très près, les espèces en mouvement ; celles dont on parle s'allument. */
    if (cfg.especes && R) {
      const LP = { x: x(150), y: 349, r: 60 }, vis = doux(clamp((p - .6) / .3, 0, 1));
      const cle = page + '/' + S.vue; if (!SEMIS.has(cle)) SEMIS.set(cle, semis(cfg.especes, LP.r));
      const liste = SEMIS.get(cle);
      if (vis > 0) {
        c.direct(() => {
          const ctx = c.ctx; ctx.save(); ctx.globalAlpha = vis;
          ctx.strokeStyle = 'rgba(226,232,240,.35)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(B.x + 30, B.y + B.h - 26); ctx.lineTo(LP.x - LP.r * .8, LP.y - LP.r * .62); ctx.moveTo(B.x + 52, B.y + B.h - 26); ctx.lineTo(LP.x + LP.r * .5, LP.y - LP.r * .88); ctx.stroke(); ctx.setLineDash([]);
          R.lentille(ctx, LP.x, LP.y, LP.r);
          ctx.save(); ctx.beginPath(); ctx.arc(LP.x, LP.y, LP.r - 2, 0, TAU); ctx.clip();
          for (const m of liste) {
            const mx = LP.x + m.x + Math.sin(now * m.w + m.ph) * 5, my = LP.y + m.y + Math.cos(now * m.w * .8 + m.ph * 1.7) * 4, on = allume.has(m.nom);
            if (on) { const g = ctx.createRadialGradient(mx, my, 2, mx, my, m.ray + 12); g.addColorStop(0, 'rgba(253,224,71,.75)'); g.addColorStop(1, 'rgba(253,224,71,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, m.ray + 12, 0, TAU); ctx.fill(); }
            R.molecule(ctx, m.nom, mx, my, /C6|C3/.test(m.nom) ? .8 : 1.05, m.ang + Math.sin(now * .4 + m.ph) * .25, allume.size && !on ? .38 : 1);
          }
          ctx.restore();
          if (window.Peinture && window.Peinture.loupeCadre) window.Peinture.loupeCadre(ctx, LP.x, LP.y, LP.r, Math.PI * .8);
          else { ctx.strokeStyle = '#cfd6dc'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(LP.x, LP.y, LP.r + 1, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#5a3418'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(LP.x - LP.r * .78, LP.y + LP.r * .78); ctx.lineTo(LP.x - LP.r * 1.3, LP.y + LP.r * 1.22); ctx.stroke(); }
          ctx.restore();
        });
        const t2 = c.t, cur2 = c.cur, tip2 = c.tip; c.t = 1e9;
        try {
          if (vis >= 1) {
            c.texte('à la loupe', x(4), 302, { couleur: 'faible', taille: 15 });
            [...allume].slice(0, 2).forEach((n, i) => c.texte(NOMS[n] || n, x(2), 384 + i * 20, { couleur: 'jaune', taille: 15 }));
          }
        } finally { c.t = t2; c.cur = cur2; c.tip = tip2; }
        c.repere('scene_loupe', LP.x - LP.r, LP.y - LP.r, LP.r * 2, LP.r * 2, 'la solution vue à la loupe');
      }
    }
  }

  /** La première colonne des dispositions en blocs (tableau large) : la scène, sur toute la hauteur. */
  function installer(page, BLOCS) {
    if (!BLOCS) return;
    const ajoute = def => {
      if (!def || def.__paillasse) return def;
      const n = { ...def, cols: [[{ r: [X0, 0, -8, 420], k: 1.3 }], ...def.cols], __paillasse: true };
      if (def.directs) n.directs = def.directs.map(i => i + 1);
      if (def.direct != null) n.direct = def.direct + 1;
      if (!def.enleve) n.enleve = [[0, 0, 760, 36]];
      return n;
    };
    for (const vue of Object.keys(SCENES[page] || {})) {
      const def = BLOCS[vue]; if (!def) continue;
      BLOCS[vue] = typeof def === 'function' ? L => ajoute(def(L)) : ajoute(def);
    }
  }
  /** Ce que la scène montre, en mots (pour ce_qui_se_voit). */
  function voir(M, page) {
    const cfg = (SCENES[page] || {})[M.S.vue]; if (!cfg) return '';
    const mesure = typeof cfg.mesure === 'function' ? cfg.mesure(M) : cfg.mesure, a = (cfg.allume && cfg.allume(M)) || [];
    return ` À gauche, la paillasse peinte : flacon « ${cfg.flacon} », bécher (${cfg.nom}${cfg.detail ? ', ' + cfg.detail : ''})` +
      (cfg.appareil === null ? '' : `, ${cfg.appareil === 'sigma' ? 'conductimètre' : 'pH-mètre'} qui affiche ${mesure}`) +
      (cfg.especes ? `, loupe sur les espèces en mouvement${a.length ? ' (allumées : ' + a.map(n => NOMS[n] || n).join(', ') + ')' : ''}` : '') + '.';
  }
  window.Paillasse = { dessiner, installer, voir, SCENES, X0, LARG };
})();
