/*
 * LEXIQUE VISUEL COMMUN — GÉNÉTIQUE (ADN, ARN, bases, nucléotides, ribosome, ARNt, acides aminés, protéine, noyau, cytoplasme, hématie)
 * (18 novembre 2026 ; skill simulations-au-tableau règle 15). Fiches : docs/lexique-visuel/. Module partagé par tous les
 * cours : <script src="/media/simulations/shared/lexique/lexique-genetique.js"></script> → window.Molecules (et window.Lexique.genetique).
 * Il était le module local d'un seul cours ; tout nouveau cours de SVT qui dessine ces objets l'utilise au lieu de les redessiner.
 */
/*
 * Peinture des molécules et des milieux du cours « Expression de l’information génétique » (2 Bac PC BIOF, 11 novembre 2026).
 * Règle 7 du skill simulations-au-tableau : le vivant est PEINT (dégradés, ombres), la craie sert aux légendes.
 * Un seul code couleur dans toutes les simulations du cours :
 *   ADN : squelette bleu-violet ; ARNm : squelette orange ; bases A rouge, T jaune, C bleu, G vert, U magenta ;
 *   ribosome : deux sous-unités turquoise ; ARNt vert pâle ; acides aminés en perles colorées, méthionine rouge ;
 *   nucléoplasme violet (le noyau de tous les cours), cytoplasme rosé ; mutation en rouge vif (craie « rouge »).
 * Rien d’hors programme : ni sites A / P / E, ni ARNt en trèfle, ni promoteur.
 * Toutes les fonctions prennent le contexte brut `x` (craie.ctx, à appeler dans craie.direct).
 */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const BASE = { A: '#dc2626', T: '#ca8a04', C: '#2563eb', G: '#16a34a', U: '#c026d3' };
  const COMP_ADN = { A: 'T', T: 'A', C: 'G', G: 'C' };
  const COMP_ARN = { A: 'U', T: 'A', C: 'G', G: 'C' };   // base de l’ARNm posée en face d’une base du brin transcrit
  const SQUELETTE = { adn: ['#a5b4fc', '#4f46e5'], arn: ['#fdba74', '#ea580c'] };
  // couleurs des perles (acides aminés) : stables d’une simulation à l’autre
  const AA = { Met: '#ef4444', Arg: '#3b82f6', Ser: '#22c55e', Gln: '#a855f7', Glu: '#f59e0b', Val: '#14b8a6', Leu: '#ec4899', Trp: '#84cc16',
    Phe: '#f97316', Pro: '#06b6d4', Gly: '#eab308', His: '#8b5cf6', Asn: '#10b981', Ala: '#0ea5e9', Ile: '#d946ef', Thr: '#65a30d', Lys: '#e11d48',
    Cys: '#facc15', Tyr: '#fb7185', Asp: '#f43f5e' };
  const couleurAA = n => AA[n] || '#94a3b8';

  /** Code génétique complet (codon de l’ARNm → abréviation à trois lettres ; « Stop » pour UAA, UAG, UGA). */
  const CODE = {};
  (function () {
    const L = 'UCAG';
    const t = [
      'Phe Phe Leu Leu Ser Ser Ser Ser Tyr Tyr Stop Stop Cys Cys Stop Trp',
      'Leu Leu Leu Leu Pro Pro Pro Pro His His Gln Gln Arg Arg Arg Arg',
      'Ile Ile Ile Met Thr Thr Thr Thr Asn Asn Lys Lys Ser Ser Arg Arg',
      'Val Val Val Val Ala Ala Ala Ala Asp Asp Glu Glu Gly Gly Gly Gly'];
    // ligne = 1re lettre ; dans la ligne : 2e lettre (U C A G) × 3e lettre (U C A G)
    for (let i = 0; i < 4; i++) { const m = t[i].split(' '); let j = 0; for (const b2 of L) for (const b3 of L) CODE[L[i] + b2 + b3] = m[j++]; }
  })();
  const traduire = codon => CODE[String(codon).toUpperCase().replace(/T/g, 'U')] || '?';

  /* Lisibilité (16 novembre 2026, règle 10 du skill) : une lettre écrite SUR une peinture prend une encre sombre et grasse si
   * la peinture est claire (jaune, vert, orange…), blanche (avec une ombre fine) seulement si elle est foncée. */
  const ENCRE = '#0b1f2a';
  function clarte(c) {
    const n = parseInt(String(c).slice(1), 16), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    return .2126 * f((n >> 16) & 255) + .7152 * f((n >> 8) & 255) + .0722 * f(n & 255);
  }
  // encre sombre si elle contraste nettement mieux que le blanc (le blanc garde l'avantage sur les rouges et les bleus saturés)
  const encre = c => { if (!(typeof c === 'string' && c[0] === '#' && c.length === 7)) return '#fff'; const L = clarte(c); return (L + .05) / .063 > 1.25 * 1.05 / (L + .05) ? ENCRE : '#fff'; };
  /** Écrit s centré en (px, py) sur une peinture de couleur `fond`, police grasse de `taille` px, encre choisie par encre(). */
  function lettreSur(x, s, px, py, fond, taille) {
    x.save(); const e = encre(fond); x.fillStyle = e; x.font = `700 ${taille}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (e === '#fff') { x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 2; }
    x.fillText(s, px, py); x.restore();
  }

  /** Un fond sombre arrondi sous une légende à la craie posée SUR une peinture (cellule, noyau, fond de vue) : elle reste lisible.
   *  (px, py) = point d'ancrage de la craie (ligne de base), align comme pour craie.texte. */
  function pastille(x, s, px, py, taille, align = 'left', a = 1) {
    const w = String(s).replace(/_\{?|\}/g, '').length * taille * .5 + 14, x0 = align === 'center' ? px - w / 2 : align === 'right' ? px - w + 7 : px - 7;
    x.save(); x.globalAlpha *= a; x.fillStyle = 'rgba(10,18,26,.72)'; x.beginPath();
    if (x.roundRect) x.roundRect(x0, py - taille * .95, w, taille * 1.35, Math.min(9, taille * .55)); else x.rect(x0, py - taille * .95, w, taille * 1.35);
    x.fill(); x.restore();
  }

  function sphere(x, cx, cy, r, coul, a = 1) {
    x.save(); x.globalAlpha *= a;
    x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(cx + r * .12, cy + r * .78, r * .85, r * .3, 0, 0, TAU); x.fill();   // ombre posée (16 novembre 2026)
    const g = x.createRadialGradient(cx - r * .35, cy - r * .4, r * .1, cx, cy, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.25, coul); g.addColorStop(1, ombre(coul, .45));
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
    x.restore();
  }
  /** Assombrit une couleur #rrggbb (f de 0 à 1 = part gardée). */
  function ombre(c, f) {
    const n = parseInt(c.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return `rgb(${Math.round(r * f)},${Math.round(g * f)},${Math.round(b * f)})`;
  }

  /**
   * Un brin d’acide nucléique horizontal : squelette ombré (type 'adn' ou 'arn') de x0 à x0 + n·pas, à la hauteur y ;
   * chaque base est un bâtonnet coloré qui part du squelette vers `sens` (+1 vers le bas, −1 vers le haut), longueur `lb`,
   * avec sa lettre écrite dedans. `lettres` = chaîne ; un caractère ' ' ou '-' laisse la place vide. `de`/`a` : bases visibles.
   * o.rouge = Set d’indices entourés de rouge (mutation) ; o.alpha.
   */
  function brin(x, x0, y, pas, lettres, type, sens, o = {}) {
    const n = lettres.length, lb = o.lb ?? 20, de = o.de ?? 0, a = o.a ?? n, al = o.alpha ?? 1;
    if (a <= de || al <= 0) return;
    x.save(); x.globalAlpha *= al;
    // bases
    for (let i = de; i < a; i++) {
      const L = lettres[i]; if (!BASE[L]) continue;
      const px = x0 + (i + .5) * pas;
      const g = x.createLinearGradient(px - 5, 0, px + 5, 0); g.addColorStop(0, ombre(BASE[L], .75)); g.addColorStop(.45, BASE[L]); g.addColorStop(1, ombre(BASE[L], .6));
      x.fillStyle = g; const y1 = y, y2 = y + sens * lb;
      x.beginPath(); x.roundRect ? x.roundRect(px - Math.min(6, pas * .32), Math.min(y1, y2), 2 * Math.min(6, pas * .32), Math.abs(y2 - y1), 3) : x.rect(px - 6, Math.min(y1, y2), 12, Math.abs(y2 - y1)); x.fill();
      x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(px - Math.min(6, pas * .32) + 1.5, Math.min(y1, y2) + 2, 1.6, Math.max(0, Math.abs(y2 - y1) - 4));
      if (o.lettres !== false) {
        lettreSur(x, L, px, y + sens * lb * .55, BASE[L], Math.round(Math.min(13, pas * .62)));
      }
      if (o.rouge && o.rouge.has(i)) { x.strokeStyle = '#ff2d2d'; x.lineWidth = 2.4; x.beginPath(); x.ellipse(px, y + sens * lb * .5, pas * .5, lb * .75, 0, 0, TAU); x.stroke(); }
    }
    // squelette (sucre-phosphate) : un ruban ombré
    const [cl, cf] = SQUELETTE[type] || SQUELETTE.adn, xa = x0 + de * pas, xb = x0 + a * pas;
    const gs = x.createLinearGradient(0, y - 5, 0, y + 5); gs.addColorStop(0, cl); gs.addColorStop(.5, cf); gs.addColorStop(1, ombre(cf.length === 7 ? cf : '#4f46e5', .55));
    // (16 novembre 2026) le squelette en tube : ombre portée douce, bord foncé, corps en dégradé, reflet net
    const ep = o.epaisseur ?? 7;
    x.save(); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = ep; x.shadowOffsetY = ep * .35;
    x.strokeStyle = ombre(cf.length === 7 ? cf : '#4f46e5', .45); x.lineWidth = ep + 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(xa + 2, y); x.lineTo(xb - 2, y); x.stroke(); x.restore();
    x.strokeStyle = gs; x.lineWidth = ep; x.lineCap = 'round'; x.beginPath(); x.moveTo(xa + 2, y); x.lineTo(xb - 2, y); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = Math.max(1.2, ep * .22); x.beginPath(); x.moveTo(xa + 4, y - ep * .22); x.lineTo(xb - 4, y - ep * .22); x.stroke();
    x.restore();
  }

  /** Nucléotide libre (petit rond-squelette + bâtonnet de base), pour l’ARN : rond orange ; pour l’ADN : rond violet. */
  function nucleotide(x, px, py, L, type = 'arn', ang = -Math.PI / 2, a = 1) {
    x.save(); x.globalAlpha *= a; x.translate(px, py); x.rotate(ang + Math.PI / 2);
    x.fillStyle = BASE[L] || '#999'; x.beginPath(); x.rect(-4, -16, 8, 14); x.fill();
    sphere(x, 0, 2, 5, (SQUELETTE[type] || SQUELETTE.arn)[1]);
    x.translate(0, -9); x.rotate(-(ang + Math.PI / 2)); lettreSur(x, L, 0, .5, BASE[L], 10);
    x.restore();
  }

  /**
   * Ribosome posé sur un ARNm horizontal à la hauteur y : la grande sous-unité au-dessus, la petite au-dessous.
   * (cx, y) = centre ; s = échelle (1 → 96 px de large) ; o.petite / o.grande (alpha de chaque sous-unité) ; o.dy : écart vertical.
   */
  function ribosome(x, cx, y, s = 1, o = {}) {
    const ap = o.petite ?? 1, ag = o.grande ?? 1, dyg = (o.dyg ?? 0), dyp = (o.dyp ?? 0);
    const sous = (cy, rx, ry, a, haut) => {
      if (a <= 0) return;
      x.save(); x.globalAlpha *= a;
      const g = x.createRadialGradient(cx - rx * .35, cy - ry * .45, 3, cx, cy, Math.max(rx, ry));
      g.addColorStop(0, '#ccfbf1'); g.addColorStop(.45, '#2dd4bf'); g.addColorStop(1, '#0f766e');
      x.fillStyle = g; x.beginPath();
      // forme un peu bosselée (pas un simple ovale)
      for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU, r = 1 + .05 * Math.sin(t * 5 + (haut ? 1 : 2)); const px = cx + Math.cos(t) * rx * r, py = cy + Math.sin(t) * ry * r; i ? x.lineTo(px, py) : x.moveTo(px, py); }
      x.closePath(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 10 * s; x.shadowOffsetY = 4 * s; x.fill(); x.shadowColor = 'transparent';
      x.strokeStyle = 'rgba(15,80,75,.7)'; x.lineWidth = 1.2; x.stroke();
      // reflet doux et bord assombri : un volume, pas un ovale plat
      x.save(); x.clip();
      const sb = x.createRadialGradient(cx, cy, Math.min(rx, ry) * .5, cx, cy, Math.max(rx, ry) * 1.05); sb.addColorStop(0, 'rgba(0,40,40,0)'); sb.addColorStop(1, 'rgba(0,40,40,.35)'); x.fillStyle = sb; x.fillRect(cx - rx * 1.1, cy - ry * 1.1, 2.2 * rx, 2.2 * ry);
      const h = x.createRadialGradient(cx - rx * .4, cy - ry * .5, 1, cx - rx * .4, cy - ry * .5, rx * .55); h.addColorStop(0, 'rgba(255,255,255,.4)'); h.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = h; x.fillRect(cx - rx, cy - ry, 2 * rx, 2 * ry); x.restore();
      x.restore();
    };
    sous(y - 30 * s + dyg, 50 * s, 36 * s, ag, true);
    sous(y + 16 * s + dyp, 46 * s, 18 * s, ap, false);
  }

  /**
   * ARNt simplifié (programme : un acide aminé en haut, un anticodon en bas — pas de trèfle).
   * (cx, yb) = milieu du bas de l’anticodon (les bases pointent vers le bas, sur le codon) ; `aa` : nom de l’acide aminé ou null.
   */
  function arnt(x, cx, yb, anticodon, aa, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0) return;
    x.save(); x.globalAlpha *= a;
    const pas = o.pas ?? 16, w = pas * 3 + 8, h = 46;
    // corps (17 novembre 2026) : une silhouette arrondie d’un seul tenant — tige fine en haut (porte l’acide aminé),
    // base large en bas (porte l’anticodon) — vert vif, ombre posée, reflet : on la reconnaît d’un coup d’œil
    const yt = yb - h - 26, ye = yb - h + 4, yl = yb - 16, r = 6;
    const forme = () => {
      x.beginPath(); x.moveTo(cx - 5, yt + 3); x.quadraticCurveTo(cx - 5, yt, cx, yt); x.quadraticCurveTo(cx + 5, yt, cx + 5, yt + 3);
      x.lineTo(cx + 5, ye - 12); x.bezierCurveTo(cx + 5, ye, cx + w / 2, ye - 4, cx + w / 2, ye + 12);
      x.lineTo(cx + w / 2, yl - r); x.quadraticCurveTo(cx + w / 2, yl, cx + w / 2 - r, yl); x.lineTo(cx - w / 2 + r, yl); x.quadraticCurveTo(cx - w / 2, yl, cx - w / 2, yl - r);
      x.lineTo(cx - w / 2, ye + 12); x.bezierCurveTo(cx - w / 2, ye - 4, cx - 5, ye, cx - 5, ye - 12); x.closePath();
    };
    x.save(); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 6; x.shadowOffsetY = 2;
    const g = x.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); g.addColorStop(0, '#3f8f12'); g.addColorStop(.38, '#b6f24a'); g.addColorStop(.62, '#84cc16'); g.addColorStop(1, '#2f6f0e');
    x.fillStyle = g; forme(); x.fill(); x.restore();
    x.strokeStyle = 'rgba(30,70,8,.85)'; x.lineWidth = 1.1; forme(); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - 2, yt + 5); x.lineTo(cx - 2, ye - 12); x.moveTo(cx - w / 2 + 5, ye + 12); x.lineTo(cx - w / 2 + 5, yl - 7); x.stroke();
    // anticodon : trois bases tournées vers le bas
    for (let i = 0; i < 3; i++) {
      const L = anticodon[i], px = cx + (i - 1) * pas;
      x.fillStyle = BASE[L] || '#888'; x.beginPath(); x.roundRect ? x.roundRect(px - 5.5, yb - 18, 11, 18, [0, 0, 3, 3]) : x.rect(px - 5, yb - 18, 10, 18); x.fill();
      x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(px - 4, yb - 17, 1.6, 14);
      lettreSur(x, L, px, yb - 8, BASE[L] || '#888888', 10);
    }
    if (aa) sphere(x, cx, yb - h - 36, o.r ?? 11, couleurAA(aa));
    x.restore();
  }

  /** Une perle d’acide aminé avec son abréviation (peinte, petite) ; o.noir : texte sombre. */
  function perle(x, cx, cy, r, nom, o = {}) {
    sphere(x, cx, cy, r, couleurAA(nom), o.alpha ?? 1);
    if (o.texte !== false && r >= 9) {
      x.save(); x.globalAlpha *= (o.alpha ?? 1); lettreSur(x, nom, cx, cy + .5, couleurAA(nom), Math.round(r * .72)); x.restore();
    }
  }
  /** Une chaîne d’acides aminés : pts = [[x,y],…], noms = […] ; liaisons peptidiques en traits clairs. */
  function chaine(x, pts, noms, r = 10, o = {}) {
    x.save(); x.globalAlpha *= (o.alpha ?? 1);
    x.strokeStyle = o.liaison || 'rgba(255,255,255,.75)'; x.lineWidth = 2.4;
    for (let i = 1; i < pts.length; i++) { x.beginPath(); x.moveTo(pts[i - 1][0], pts[i - 1][1]); x.lineTo(pts[i][0], pts[i][1]); x.stroke(); }
    x.restore();
    pts.forEach((p, i) => perle(x, p[0], p[1], r, noms[i], o));
  }

  /** Nucléoplasme VIOLET (comme le noyau de tous les cours : lexique visuel commun, 18/11/2026 — il était bleu ici et violet
   *  dans Etapes.Peint.noyau du même cours), enveloppe double et pores (o.pores = nombre). */
  function noyau(x, cx, cy, rx, ry, o = {}) {
    x.save(); x.globalAlpha *= (o.alpha ?? 1);
    const g = x.createRadialGradient(cx - rx * .3, cy - ry * .3, 4, cx, cy, Math.max(rx, ry));
    g.addColorStop(0, 'rgba(240,214,255,.85)'); g.addColorStop(.55, 'rgba(190,132,246,.72)'); g.addColorStop(1, 'rgba(124,58,216,.74)');
    x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(76,29,149,.95)'; x.lineWidth = 2.2; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(cx, cy, rx * .86, ry * .86, 0, Math.PI * 1.08, Math.PI * 1.45); x.stroke();   // reflet
    x.strokeStyle = 'rgba(192,132,252,.8)'; x.lineWidth = 1.3; x.beginPath(); x.ellipse(cx, cy, rx + 4, ry + 4, 0, 0, TAU); x.stroke();
    const np = o.pores ?? 10;
    for (let i = 0; i < np; i++) { const t = i / np * TAU + (o.phase ?? .3), px = cx + Math.cos(t) * (rx + 2), py = cy + Math.sin(t) * (ry + 2); x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(px, py, 3.2, 0, TAU); x.fill(); x.strokeStyle = 'rgba(124,58,216,.9)'; x.lineWidth = 1; x.stroke(); }
    x.restore();
  }
  /** Position du pore n° i (mêmes réglages que noyau()). */
  function pore(cx, cy, rx, ry, i, np = 10, phase = .3) { const t = i / np * TAU + phase; return [cx + Math.cos(t) * (rx + 2), cy + Math.sin(t) * (ry + 2)]; }
  /** Cytoplasme rosé (ellipse) avec membrane et granulations. */
  function cytoplasme(x, cx, cy, rx, ry, o = {}) {
    x.save(); x.globalAlpha *= (o.alpha ?? 1);
    const g = x.createRadialGradient(cx - rx * .3, cy - ry * .35, 6, cx, cy, Math.max(rx, ry));
    g.addColorStop(0, 'rgba(255,214,200,.62)'); g.addColorStop(.6, 'rgba(253,150,150,.5)'); g.addColorStop(1, 'rgba(236,72,130,.56)');   // (17 novembre 2026) rose pêche vif
    x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(190,24,93,.95)'; x.lineWidth = 2.4; x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, cy, rx * .93, ry * .9, 0, Math.PI * 1.1, Math.PI * 1.42); x.stroke();
    x.fillStyle = 'rgba(157,23,77,.3)';
    for (let i = 0; i < 40; i++) { const a2 = i * 2.39996, r = .3 + .62 * ((i * 37) % 23) / 23; x.beginPath(); x.arc(cx + Math.cos(a2) * rx * r, cy + Math.sin(a2) * ry * r, 1.2, 0, TAU); x.fill(); }
    x.restore();
  }
  /** Un fond rectangulaire arrondi peint (cadre d’une vue) : 'noyau' violet (lexique visuel commun, 18/11/2026 ; il était bleu) ou 'cytoplasme' rosé. */
  function milieu(x, x0, y0, w, h, type, a = 1) {
    x.save(); x.globalAlpha *= a;
    const g = x.createLinearGradient(x0, y0, x0, y0 + h);
    // (17 novembre 2026) teintes franches au lieu d’un gris délavé : nucléoplasme bleu, cytoplasme rose pêche ; un halo clair
    // en haut à gauche et un liseré donnent un milieu « éclairé », les écritures à la craie restent bien lisibles dessus
    const noy = type === 'noyau';
    if (noy) { g.addColorStop(0, 'rgba(168,110,240,.32)'); g.addColorStop(1, 'rgba(109,40,217,.28)'); }
    else { g.addColorStop(0, 'rgba(255,130,150,.22)'); g.addColorStop(1, 'rgba(236,60,140,.20)'); }   // (règle 10) un peu plus sombre : les craies colorées s'y lisent
    const forme = () => { x.beginPath(); x.roundRect ? x.roundRect(x0, y0, w, h, 14) : x.rect(x0, y0, w, h); };
    x.fillStyle = noy ? 'rgba(24,10,56,.58)' : 'rgba(52,10,32,.64)'; forme(); x.fill();   // base sombre : la teinte ne vire pas au gris-brun sur le vert du tableau
    x.fillStyle = g; forme(); x.fill();
    x.save(); forme(); x.clip();
    const hl = x.createRadialGradient(x0 + w * .22, y0 + h * .12, 4, x0 + w * .22, y0 + h * .12, Math.max(w, h) * .7);
    hl.addColorStop(0, noy ? 'rgba(225,200,255,.20)' : 'rgba(255,215,190,.20)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = hl; x.fillRect(x0, y0, w, h);
    x.fillStyle = noy ? 'rgba(235,215,255,.16)' : 'rgba(255,220,225,.16)';
    for (let i = 0; i < 46; i++) { x.beginPath(); x.arc(x0 + (i * 61.7 + 23) % w, y0 + (i * 139.3 + 11) % h, 1 + (i % 3) * .5, 0, TAU); x.fill(); }   // granulations fixes
    x.restore();
    x.strokeStyle = noy ? 'rgba(192,132,252,.55)' : 'rgba(251,113,133,.5)'; x.lineWidth = 1.4; forme(); x.stroke();
    x.restore();
  }

  /** Hématie : f = 0 disque biconcave (vue de face, centre plus clair) ; f = 1 faucille. ang = orientation. */
  function hematie(x, cx, cy, r, f = 0, ang = 0, a = 1) {
    x.save(); x.globalAlpha *= a; x.translate(cx, cy); x.rotate(ang);
    if (f < .5) {
      x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(r * .1, r * .16, r, r * (1 - f * .6), 0, 0, TAU); x.fill();   // ombre (17 novembre 2026)
      const g = x.createRadialGradient(0, 0, r * .1, 0, 0, r);
      g.addColorStop(0, '#b91c1c'); g.addColorStop(.38, '#ef4444'); g.addColorStop(.8, '#f43f3f'); g.addColorStop(1, '#991b1b');   // creux central sombre, bourrelet vif
      x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, r, r * (1 - f * .6), 0, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(255,220,220,.55)'; x.lineWidth = Math.max(1, r * .13); x.lineCap = 'round'; x.beginPath(); x.ellipse(0, 0, r * .74, r * .74 * (1 - f * .6), 0, Math.PI * 1.1, Math.PI * 1.55); x.stroke();
    } else {
      // faucille : un croissant pointu
      const g = x.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#ef4444'); g.addColorStop(1, '#7f1d1d');
      x.fillStyle = g; x.beginPath();
      x.moveTo(-r * 1.25, r * .15); x.quadraticCurveTo(0, -r * 1.25, r * 1.25, r * .15); x.quadraticCurveTo(0, -r * .35, -r * 1.25, r * .15); x.fill();
      x.strokeStyle = 'rgba(80,10,10,.6)'; x.lineWidth = 1; x.stroke();
    }
    x.restore();
  }
  /** Vaisseau sanguin horizontal (plasma, paroi rosée) entre x0 et x1, centré en y, demi-hauteur h ; o.etranglement (x, demi-hauteur). */
  function vaisseau(x, x0, x1, y, h, o = {}) {
    x.save(); x.globalAlpha *= (o.alpha ?? 1);
    const ht = px => { if (!o.etranglement) return h; const [ex, eh] = o.etranglement, d = Math.abs(px - ex); return d > 60 ? h : eh + (h - eh) * (d / 60) ** 2; };
    const haut = [], bas = [];
    for (let px = x0; px <= x1; px += 6) { haut.push([px, y - ht(px)]); bas.push([px, y + ht(px)]); }
    const g = x.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, 'rgba(254,205,160,.42)'); g.addColorStop(.5, 'rgba(254,240,200,.24)'); g.addColorStop(1, 'rgba(254,190,150,.44)');   // plasma jaune pâle
    x.fillStyle = g; x.beginPath(); haut.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); for (let i = bas.length - 1; i >= 0; i--) x.lineTo(bas[i][0], bas[i][1]); x.closePath(); x.fill();
    x.lineCap = 'round'; x.lineJoin = 'round';
    for (const [lw, col] of [[7, '#9f1239'], [4.6, '#fb7185'], [1.4, 'rgba(255,228,230,.8)']]) {   // paroi en volume (17 novembre 2026)
      x.strokeStyle = col; x.lineWidth = lw;
      for (const ligne of [haut, bas]) { x.beginPath(); ligne.forEach(([px, py], i) => (i ? x.lineTo(px, py - (lw < 2 ? 1 : 0)) : x.moveTo(px, py - (lw < 2 ? 1 : 0)))); x.stroke(); }
    }
    x.restore();
    return ht;
  }
  /** Point noir d’autoradiographie (grain d’argent) — quelques pixels sombres et flous. */
  function grain(x, px, py, a = 1) { x.save(); x.globalAlpha *= a; x.fillStyle = 'rgba(10,10,10,.9)'; x.beginPath(); x.arc(px, py, 2.1, 0, TAU); x.fill(); x.fillStyle = 'rgba(10,10,10,.35)'; x.beginPath(); x.arc(px + .8, py - .6, 3.4, 0, TAU); x.fill(); x.restore(); }

  /* ── Objets de laboratoire de la génétique (05/12/2026, « des objets réels, peints, qui bougent ») ── */
  /** Générateur pseudo-aléatoire déterministe (même dessin à chaque image). */
  function hasard(graine) { let s = (graine >>> 0) || 7; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  /**
   * Boîte de Petri vue de trois quarts : verre, gélose ambrée, colonies de bactéries. Fiche : docs/lexique-visuel/boite-petri.md.
   * o.colonies = suite de 'S' et de 'R' (une lettre = une colonie) ; S = colonie LISSE, bombée et brillante (bactéries à
   * capsule) ; R = colonie RUGUEUSE, plus petite, mate, au bord irrégulier (sans capsule). o.croissance 0 → 1 : les colonies
   * grandissent ; o.h (horloge, s) : le reflet des colonies S scintille ; o.graine : leur disposition ; o.alpha.
   */
  function boitePetri(x, cx, cy, r, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0) return;
    const ry = r * .42, k = Math.max(0, Math.min(1, o.croissance ?? 1)), h = o.h ?? 0, rnd = hasard(o.graine ?? 11);
    x.save(); x.globalAlpha *= a;
    x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.ellipse(cx + 3, cy + ry * .45 + 6, r * .98, ry * .8, 0, 0, TAU); x.fill();
    // le flanc du verre (épaisseur de la boîte), puis la gélose
    const gv = x.createLinearGradient(cx - r, 0, cx + r, 0); gv.addColorStop(0, 'rgba(203,213,225,.55)'); gv.addColorStop(.5, 'rgba(241,245,249,.25)'); gv.addColorStop(1, 'rgba(148,163,184,.55)');
    x.fillStyle = gv; x.beginPath(); x.ellipse(cx, cy + 7, r, ry, 0, 0, Math.PI); x.lineTo(cx - r, cy); x.ellipse(cx, cy, r, ry, 0, Math.PI, 0, true); x.closePath(); x.fill();
    const ga = x.createRadialGradient(cx - r * .3, cy - ry * .4, r * .05, cx, cy, r);
    ga.addColorStop(0, 'rgba(254,240,170,.95)'); ga.addColorStop(.6, 'rgba(245,180,60,.92)'); ga.addColorStop(1, 'rgba(180,100,20,.95)');
    x.fillStyle = ga; x.beginPath(); x.ellipse(cx, cy, r * .94, ry * .94, 0, 0, TAU); x.fill();
    // les colonies
    const cols = String(o.colonies || '');
    for (let i = 0; i < cols.length; i++) {
      const rr = .15 + .7 * Math.sqrt(rnd()), th = rnd() * TAU, px = cx + Math.cos(th) * r * .9 * rr, py = cy + Math.sin(th) * ry * .9 * rr, v = .8 + .4 * rnd();
      if (cols[i] === 'S') {
        const rc = r * .13 * v * k; if (rc < .5) continue;
        x.fillStyle = 'rgba(80,40,0,.3)'; x.beginPath(); x.ellipse(px + rc * .15, py + rc * .25, rc, rc * .5, 0, 0, TAU); x.fill();
        const g = x.createRadialGradient(px - rc * .35, py - rc * .3, rc * .05, px, py, rc);
        g.addColorStop(0, '#ffffff'); g.addColorStop(.35, '#fffbeb'); g.addColorStop(1, '#d6c49a');
        x.fillStyle = g; x.beginPath(); x.ellipse(px, py, rc, rc * .62, 0, 0, TAU); x.fill();
        x.fillStyle = `rgba(255,255,255,${(.55 + .4 * Math.sin(h * 2.2 + i * 1.7)).toFixed(2)})`;   // colonie lisse et brillante : son reflet bouge
        x.beginPath(); x.ellipse(px - rc * .35, py - rc * .22, rc * .3, rc * .14, -.3, 0, TAU); x.fill();
      } else {
        const rc = r * .095 * v * k; if (rc < .5) continue;
        x.fillStyle = 'rgba(80,40,0,.25)'; x.beginPath(); x.ellipse(px + rc * .1, py + rc * .2, rc, rc * .5, 0, 0, TAU); x.fill();
        const g = x.createRadialGradient(px - rc * .2, py - rc * .2, rc * .1, px, py, rc);
        g.addColorStop(0, '#e7e0d0'); g.addColorStop(1, '#9c9384');
        x.fillStyle = g; x.beginPath();
        for (let j = 0; j <= 10; j++) { const tj = j / 10 * TAU, q = rc * (.72 + .32 * Math.abs(Math.sin(j * 2.7 + i))); const qx = px + Math.cos(tj) * q, qy = py + Math.sin(tj) * q * .62; j ? x.lineTo(qx, qy) : x.moveTo(qx, qy); }
        x.closePath(); x.fill();
        x.fillStyle = 'rgba(90,80,60,.45)'; for (let j = 0; j < 3; j++) { x.beginPath(); x.arc(px + Math.cos(j * 2.1 + i) * rc * .4, py + Math.sin(j * 2.1 + i) * rc * .22, Math.max(.6, rc * .12), 0, TAU); x.fill(); }
      }
    }
    // le bord du verre et son reflet
    x.strokeStyle = 'rgba(226,240,250,.85)'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(cx, cy, r, ry, 0, 0, TAU); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 2.2; x.lineCap = 'round'; x.beginPath(); x.ellipse(cx, cy, r * .97, ry * .9, 0, Math.PI * 1.08, Math.PI * 1.45); x.stroke();
    x.restore();
    return { cx, cy, r, ry };
  }
  /**
   * Tube de centrifugation (plastique, fond conique, bouchon à vis) rempli d'une solution de chlorure de césium dont la
   * densité augmente vers le fond. Fiche : docs/lexique-visuel/tube-centrifugation.md. (cx, y0) = haut du liquide côté
   * bouchon, h = hauteur du tube sous le bouchon, w = largeur. o.bandes = [[y, f]] : une bande d'ADN à l'ordonnée y
   * (absolue), d'intensité f (0 → 1) ; o.net (0 → 1) : la bande se resserre de la traînée diffuse à la bande fine ;
   * o.h : la lueur des bandes respire ; o.alpha.
   */
  function tubeCentrifugation(x, cx, y0, h, w, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0) return;
    const net = Math.max(0, Math.min(1, o.net ?? 1)), hh = o.h ?? 0;
    x.save(); x.globalAlpha *= a;
    const yCone = y0 + h * .8, yBas = y0 + h;
    const corps = () => { x.beginPath(); x.moveTo(cx - w / 2, y0 - 4); x.lineTo(cx - w / 2, yCone); x.quadraticCurveTo(cx - w * .12, yBas - 4, cx, yBas); x.quadraticCurveTo(cx + w * .12, yBas - 4, cx + w / 2, yCone); x.lineTo(cx + w / 2, y0 - 4); x.closePath(); };
    // la solution de CsCl : plus dense (plus sombre) vers le fond
    x.save(); corps(); x.clip();
    const gl = x.createLinearGradient(0, y0 + 6, 0, yBas); gl.addColorStop(0, 'rgba(224,242,254,.16)'); gl.addColorStop(1, 'rgba(96,150,210,.48)');
    x.fillStyle = gl; x.fillRect(cx - w, y0 + 6, 2 * w, yBas - y0);
    for (const [yb, f] of o.bandes || []) {
      const ep = (2 + 6 * f) + (1 - net) * 26, lueur = .45 + .15 * Math.sin(hh * 2 + yb);
      const g = x.createLinearGradient(0, yb - ep, 0, yb + ep); g.addColorStop(0, 'rgba(125,211,252,0)'); g.addColorStop(.5, `rgba(186,230,253,${((.35 + .6 * f) * (.4 + .6 * net)).toFixed(2)})`); g.addColorStop(1, 'rgba(125,211,252,0)');
      x.fillStyle = g; x.fillRect(cx - w, yb - ep, 2 * w, 2 * ep);
      if (net > .6) { x.fillStyle = `rgba(240,249,255,${(lueur * net).toFixed(2)})`; x.fillRect(cx - w, yb - (1 + 3 * f) / 2, 2 * w, 1 + 3 * f); }
    }
    // reflets du plastique
    const gp = x.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); gp.addColorStop(0, 'rgba(203,213,225,.38)'); gp.addColorStop(.25, 'rgba(255,255,255,.05)'); gp.addColorStop(.8, 'rgba(255,255,255,.04)'); gp.addColorStop(1, 'rgba(148,163,184,.4)');
    x.fillStyle = gp; x.fillRect(cx - w, y0 - 4, 2 * w, h + 4);
    x.restore();
    x.strokeStyle = 'rgba(226,232,240,.8)'; x.lineWidth = 1.3; corps(); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - w / 2 + 4, y0 + 4); x.lineTo(cx - w / 2 + 4, yCone - 6); x.stroke();
    x.strokeStyle = 'rgba(226,232,240,.55)'; x.lineWidth = 1; for (let i = 1; i < 6; i++) { const yy = y0 + i * h * .13; x.beginPath(); x.moveTo(cx + w / 2 - 6, yy); x.lineTo(cx + w / 2, yy); x.stroke(); }   // graduations
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1; x.beginPath(); x.ellipse(cx, y0 + 6, w / 2 - 1, 2, 0, 0, TAU); x.stroke();   // ménisque
    // le bouchon à vis
    const gb = x.createLinearGradient(cx - w / 2 - 3, 0, cx + w / 2 + 3, 0); gb.addColorStop(0, '#1e40af'); gb.addColorStop(.4, '#60a5fa'); gb.addColorStop(1, '#1e3a8a');
    x.fillStyle = gb; x.beginPath(); x.roundRect ? x.roundRect(cx - w / 2 - 3, y0 - 20, w + 6, 17, 3) : x.rect(cx - w / 2 - 3, y0 - 20, w + 6, 17); x.fill();
    x.strokeStyle = 'rgba(15,23,42,.45)'; x.lineWidth = 1; for (let i = 1; i < 7; i++) { const xx = cx - w / 2 - 3 + i * (w + 6) / 7; x.beginPath(); x.moveTo(xx, y0 - 18); x.lineTo(xx, y0 - 5); x.stroke(); }
    x.restore();
    return { yCone, yBas };
  }

  /**
   * Rotor d'ultracentrifugeuse vu de dessus : disque de métal, logements des tubes ; il TOURNE (o.h, horloge en s ;
   * o.vitesse en tours par seconde, affichée ralentie : à 40 000 tr/min réels on ne verrait qu'un flou). Fiche :
   * docs/lexique-visuel/tube-centrifugation.md.
   */
  function rotorCentrifugeuse(x, cx, cy, r, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0) return;
    const ang = (o.h ?? 0) * TAU * (o.vitesse ?? .6), n = o.tubes ?? 6;
    x.save(); x.globalAlpha *= a;
    x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(cx + 3, cy + 5, r, r, 0, 0, TAU); x.fill();
    const gm = x.createRadialGradient(cx - r * .35, cy - r * .35, r * .05, cx, cy, r);
    gm.addColorStop(0, '#f1f5f9'); gm.addColorStop(.55, '#94a3b8'); gm.addColorStop(1, '#475569');
    x.fillStyle = gm; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(15,23,42,.6)'; x.lineWidth = 1.4; x.stroke();
    // traînées de rotation
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; x.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a0 = ang + i * TAU / 3; x.beginPath(); x.arc(cx, cy, r * .88, a0, a0 + .7); x.stroke(); }
    for (let i = 0; i < n; i++) {
      const ai = ang + i * TAU / n, px = cx + Math.cos(ai) * r * .62, py = cy + Math.sin(ai) * r * .62;
      x.fillStyle = '#1e293b'; x.beginPath(); x.arc(px, py, r * .16, 0, TAU); x.fill();
      x.fillStyle = '#3b82f6'; x.beginPath(); x.arc(px, py, r * .1, 0, TAU); x.fill();   // le bouchon bleu d'un tube
    }
    const gc = x.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, r * .2); gc.addColorStop(0, '#fff'); gc.addColorStop(1, '#64748b');
    x.fillStyle = gc; x.beginPath(); x.arc(cx, cy, r * .2, 0, TAU); x.fill();
    x.restore();
  }

  window.Molecules = { pastille, encre, lettreSur, ENCRE, BASE, COMP_ADN, COMP_ARN, AA, CODE, traduire, couleurAA, sphere, ombre, brin, nucleotide, ribosome, arnt, perle, chaine,
    noyau, pore, cytoplasme, milieu, hematie, vaisseau, grain, boitePetri, tubeCentrifugation, rotorCentrifugeuse };
  window.Lexique = window.Lexique || {}; window.Lexique.genetique = window.Molecules;
})();
