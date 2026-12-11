/*
 * Le banc RLC réel (décembre 2026, « plus de réalisme » ; skill simulations-au-tableau règles 7 et 15) : le montage du
 * cours « Oscillations libres d’un circuit RLC série » posé sur la paillasse, avec les instruments du kit commun
 * (window.Lexique.reel, shared/lexique/instruments-reels.js) — générateur, inverseur K à deux positions, condensateur
 * chimique, résistor, bobine, boîte G du lexique, câbles à fiches banane de borne à borne, courant qui se voit,
 * oscilloscope dont la trace se dessine avec son spot. Ce fichier ne dessine AUCUN objet lui-même : il place ceux du
 * kit et tire les câbles entre leurs bornes ; la page garde sa physique, ses moments et ses repères.
 *
 *   const b = BancRLC.dessiner(ctx, { x, y, k, generateur: true, glisse: 1, branche: 'RL', R: 10, i: 0.6, t,
 *                                     oscillo: { x, y, w, h, base: '2 ms/div', sens: '2 V/div', f, u } });
 *   → b.boites (repères : generateur, K, condensateur, resistor, bobine, G, oscilloscope, ecran), b.points (A, B, p1,
 *     p2, commun…), b.ecran (écran de l’oscilloscope), b.boucle2 (le chemin de la maille de décharge, orienté vers
 *     l’armature A), b.boucle1 (la charge par le générateur).
 *
 * Coordonnées locales du banc : 450 × 280 environ (x de −14 à 436, y de 0 à 270), posées en (x, y) à l’échelle k.
 * branche : 'RL' (R puis la bobine), 'RC' (un seul résistor : rappel du dipôle RC), 'L' (la bobine seule, LC idéal),
 * 'RLG' (R, bobine et boîte G d’entretien, sans K ; g de 0 à 1 : la boîte G arrive à la place d’un câble). fondu (0 → 1) : de 'RC' à 'RL' (on remplace le résistor).
 * glisse : −1 = K en position 1, +1 = K en position 2 (entre les deux : la lame bascule).
 * i (−1 … 1) : courant de la maille, positif vers l’armature A ; electrons : décalage (px) des électrons bleus.
 */
(function () {
  'use strict';
  const R = () => window.Lexique.reel, P = () => window.Lexique.physique;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* La géométrie locale (fixe) : chaque objet du kit renvoie ses bornes, les câbles en partent. */
  const GEN = [0, 92, 84, 102];          // générateur : bornes + (21, 174) et − (60, 174)
  const KX = 138, KY = 46, KW = 52;      // inverseur : commun (138, 46), plot 1 (190, 24), plot 2 (190, 68)
  const CAP = [148, 112, 36, 66];        // condensateur chimique : pattes + (159, 192) et − (172, 196)
  const RES = [252, 59, 60, 18];         // résistor : pattes (240, 68) et (324, 68)
  const BOB = [300, 158, 108, 40];       // bobine : bornes (304, 212) et (404, 212)
  const GB = [226, 236, 58, 32];         // boîte G : bornes (226, 252) et (284, 252)

  function dessiner(ctx, o = {}) {
    const k = o.k ?? 1, X0 = o.x ?? 0, Y0 = o.y ?? 0, a = o.a ?? 1, t = o.t ?? 0;
    const T = p => [X0 + p[0] * k, Y0 + p[1] * k];
    const B = (x, y, w, h) => [X0 + x * k, Y0 + y * k, w * k, h * k];
    const br = o.branche || 'RL', f = br === 'RC' ? 0 : br === 'RL' && o.fondu != null ? clamp(o.fondu, 0, 1) : 1;
    const avecK = br !== 'RLG', gen = !!o.generateur && avecK;
    const g = {};
    ctx.save();
    ctx.translate(X0, Y0); ctx.scale(k, k);
    if (o.plaque !== false) R().plaque(ctx, gen ? -22 : 84, 0, gen ? 468 : 362, 280, { a });
    // les objets du kit (le condensateur est repeint à la fin : il est devant ses câbles)
    const G = gen ? R().generateur(ctx, ...GEN, { tension: o.tension ?? '6,0', a }) : null;
    const K = avecK ? R().inverseur(ctx, KX, KY, KW, o.glisse != null ? { glisse: o.glisse, a } : { position: o.position ?? 2, a }) : null;
    const C = R().condensateur(ctx, ...CAP, { a });
    const resAlpha = br === 'L' ? 0 : 1;
    const Rk = br === 'RC' || (br === 'RL' && f < 1) ? R().resistor(ctx, ...RES, o.Rrappel ?? 1000, { a: a * (1 - f) }) : null;
    const Rr = resAlpha && f > 0 ? R().resistor(ctx, ...RES, o.R ?? 10, { a: a * f }) : null;
    const L = f > 0 ? R().bobine(ctx, ...BOB, { a: a * f, noyau: !!o.noyau }) : null;
    const BG = br === 'RLG' ? GB : null;
    const ga = BG ? clamp(o.g ?? 1, 0, 1) : 0;   // g (0 → 1) : la boîte G arrive (avant : un simple câble à sa place)
    if (BG && ga > .01) P().boiteG(ctx, ...BG, a * ga);
    const A = C.plus, Bm = C.moins, ra = [240, 68], rb = [324, 68], ba = [304, 212], bb = [404, 212];
    // les câbles, de borne à borne
    const cab = (pts, couleur, al = 1, fiches) => R().cable(ctx, pts, { couleur, a: a * al, fiches });
    const chemins = {};
    if (avecK) {
      chemins.capK = [A, [A[0], 222], [112, 222], [112, KY], K.commun];
      cab(chemins.capK, 'rouge');
      if (br === 'L') chemins.p2R = [K.p2, [424, 68], [424, 232], [bb[0], 232], bb];
      else chemins.p2R = [K.p2, ra];
      cab(chemins.p2R, 'rouge');
    } else {
      chemins.capK = [A, [A[0], 222], [112, 222], [112, 68], ra];
      cab(chemins.capK, 'rouge');
    }
    if (gen) {
      chemins.gen1 = [G.plus, [G.plus[0], 222], [-12, 222], [-12, 6], [206, 6], [206, K.p1[1]], K.p1];
      chemins.genB = [G.moins, [G.moins[0], 252], [166, 252], [166, 214], Bm];
      cab(chemins.gen1, 'rouge'); cab(chemins.genB, 'noir');
    }
    if (br !== 'L') {
      if (f < 1) { chemins.RC = [rb, [424, 68], [424, 262], [178, 262], [178, 214], Bm]; cab(chemins.RC, 'noir', 1 - f); }
      if (f > 0) {
        chemins.RL = [rb, [424, 68], [424, 232], [bb[0], 232], bb];
        cab(chemins.RL, 'rouge', f);
        if (BG) { chemins.LG = [ba, [ba[0], 252], [BG[0] + BG[2], 252]]; chemins.GB = [[BG[0], 252], [178, 252], [178, 214], Bm]; cab(chemins.LG, 'noir', f); cab(chemins.GB, 'noir', f); if (ga < 1) cab([[BG[0] + BG[2], 252], [BG[0], 252]], 'noir', 1 - ga, false); }
        else { chemins.LB = [ba, [ba[0], 262], [178, 262], [178, 214], Bm]; cab(chemins.LB, 'noir', f); }
      }
    } else chemins.LB = [ba, [ba[0], 262], [178, 262], [178, 214], Bm], cab(chemins.LB, 'noir');
    // la maille de décharge, orientée vers l’armature A (de B, par la bobine et R, jusqu’à A)
    const rev = p => p.slice().reverse();
    let b2;
    if (br === 'L') b2 = [...rev(chemins.LB), ...rev(chemins.p2R), ...(K ? [K.commun] : []), ...rev(chemins.capK)];
    else if (br === 'RC' || (br === 'RL' && f < .5)) b2 = [...rev(chemins.RC), ...rev(chemins.p2R), ...rev(chemins.capK)];
    else if (BG) b2 = [...rev(chemins.GB), ...rev(chemins.LG), ...rev(chemins.RL), ...rev(chemins.capK)];
    else b2 = [...rev(chemins.LB), ...rev(chemins.RL), ...rev(chemins.p2R), ...rev(chemins.capK)];
    const b1 = gen ? [...chemins.gen1, ...rev(chemins.capK)] : null;
    const b1b = gen ? rev(chemins.genB) : null;
    // le courant qui se voit (grains verts du kit) ou les électrons (sphères bleues du lexique)
    const charge = o.boucle != null ? o.boucle === 1 && !!b1 : gen && o.glisse != null && o.glisse < -.5;
    if (o.i != null && Math.abs(o.i) > .015) {
      if (charge) { R().courant(ctx, b1, t, { i: o.i, a }); R().courant(ctx, b1b, t, { i: o.i, a }); }
      else R().courant(ctx, b2, t, { i: o.i, a });
    }
    if (o.electrons != null) {
      const liste = charge ? [b1, b1b] : [b2];
      for (const p of liste) {
        const Lg = R().longueurs(p), tot = Lg[Lg.length - 1], pas = 24, n = Math.floor(tot / pas);
        for (let j = 0; j < n; j++) {
          const s = (((j + .5) * pas - o.electrons) % tot + tot) % tot;
          if (s < 6 || s > tot - 6) continue;
          const [x, y] = R().pointSur(p, Lg, s); P().sphere(ctx, x, y, 3.4, undefined, a);
        }
      }
    }
    R().condensateur(ctx, ...CAP, { a });
    if (L && o.devant !== false) R().bobine(ctx, ...BOB, { a: a * f, noyau: !!o.noyau });
    ctx.restore();
    // l’oscilloscope (coordonnées de la page), voie 1 aux bornes du condensateur, masse en B
    let osc = null;
    if (o.oscillo) {
      const q = o.oscillo;
      osc = R().oscilloscope(ctx, q.x, q.y, q.w, q.h, { base: q.base, sens: q.sens, a });
      const At = T(A), Bt = T(Bm), yb = q.yb ?? Math.max(q.y + q.h + 12, Y0 + 276 * k);
      R().cable(ctx, [osc.y1, [osc.y1[0], yb], [At[0] - 4 * k, yb], [At[0] - 4 * k, At[1] + 20 * k], At], { couleur: 'jaune', epais: 2.6, a });
      R().cable(ctx, [osc.masse, [osc.masse[0], yb + 8], [Bt[0] + 3 * k, yb + 8], [Bt[0] + 3 * k, Bt[1] + 22 * k], Bt], { couleur: 'noir', epais: 2.6, a });
      // le condensateur reste devant les fiches des sondes
      ctx.save(); ctx.translate(X0, Y0); ctx.scale(k, k); R().condensateur(ctx, ...CAP, { a }); ctx.restore();
      if (q.f) R().trace(ctx, osc.ecran, q.f, q.u ?? 1, { couleur: q.couleur || R().COULEURS.u_C, zero: q.zero ?? 0, spot: q.spot, epais: q.epais });
    }
    const map = p => p.map(T);
    Object.assign(g, {
      k, T,
      boites: {
        generateur: gen ? B(...GEN) : null,
        K: avecK ? B(KX - 14, KY - 34, KW + 30, 68) : null,
        position_1: avecK ? B(KX + KW - 14, KY - 38, 34, 28) : null,
        position_2: avecK ? B(KX + KW - 14, KY + 8, 34, 28) : null,
        condensateur: B(CAP[0] - 8, CAP[1] - 6, CAP[2] + 16, CAP[3] + 34),
        armature_A: B(CAP[0] - 16, CAP[1] - 8, CAP[2] / 2 + 16, CAP[3] / 2 + 6),
        armature_B: B(CAP[0] + CAP[2] / 2, CAP[1] + CAP[3] / 2, CAP[2] / 2 + 16, CAP[3] / 2 + 22),
        resistor: br === 'L' ? null : B(RES[0] - 14, RES[1] - 10, RES[2] + 28, RES[3] + 20),
        bobine: f > 0 ? B(BOB[0] - 6, BOB[1] - 8, BOB[2] + 12, BOB[3] + 24) : null,
        G: BG ? B(BG[0] - 8, BG[1] - 6, BG[2] + 16, BG[3] + 12) : null,
        banc: B(gen ? -22 : 84, 0, gen ? 468 : 362, 280),
        oscilloscope: osc ? osc.boite : null,
        ecran: osc ? [osc.ecran.x, osc.ecran.y, osc.ecran.w, osc.ecran.h] : null,
      },
      points: { A: T(A), B: T(Bm), commun: K ? T(K.commun) : null, p1: K ? T(K.p1) : null, p2: K ? T(K.p2) : null, gen: gen ? [T(G.plus), T(G.moins)] : null,
        resistor: T([(RES[0] + RES[0] + RES[2]) / 2, RES[1]]), bobine: T([BOB[0] + BOB[2] / 2, BOB[1] + BOB[3]]), corps: T([CAP[0] + CAP[2] / 2, CAP[1]]) },
      boucle2: map(b2), boucle1: b1 ? map(b1) : null,
      ecran: osc ? osc.ecran : null, osc,
    });
    return g;
  }
  window.BancRLC = { dessiner };
})();
