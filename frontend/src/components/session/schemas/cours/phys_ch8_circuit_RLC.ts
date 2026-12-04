/**
 * Croquis et schémas de la banque du tuteur pour le cours « phys_ch8_circuit_RLC » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Toutes les courbes sont CALCULÉES (solution exacte de L·q'' + (R + r)·q' + q/C = 0 avec les valeurs du cours :
 * E = 6 V, C = 4 µF, L = 0,1 H, T₀ = 2π√(LC) ≈ 4 ms), jamais dessinées à la main. Couleurs des grandeurs : celles du
 * lexique (`Lexique.physique.GRANDEURS`) : u_C, q, E_e rouge ; i, u_R, E_m vert ; u_b violet ; E totale blanc.
 * Charte de la craie : titres jaunes, résultats verts, pièges roses. Fractions écrites en vraie fraction (⟦num|dén⟧).
 */
import type { ScientificSchema } from '../types';

const COURSE = 'phys_ch8_circuit_RLC';
const CHAPTER = 'Oscillations libres d’un circuit RLC série';
const FONT = '"Segoe Print", "Comic Sans MS", cursive';

/** Couleurs de craie du site (shared/tableau/tableau.js, COULEURS) et des grandeurs (lexique-physique.js, GRANDEURS). */
const K = {
  blanc: '#e2e8f0', faible: 'rgba(226,232,240,.55)', tresfaible: 'rgba(226,232,240,.25)',
  jaune: '#facc15', vert: '#4ade80', rouge: '#f87171', violet: '#c084fc', rose: '#f472b6',
  orange: '#fb923c', cyan: '#22d3ee',
  uC: '#f87171', i: '#4ade80', ub: '#c084fc', E: '#e2e8f0',
};

/* ── La physique du cours (mêmes valeurs que circuit-rlc-tableau/regimes.html) ─────────────────────────────── */
const E0 = 6, C0 = 4e-6, L0 = 0.1;
const W0 = 1 / Math.sqrt(L0 * C0);
const T0 = (2 * Math.PI / W0) * 1000; // ms (≈ 3,97 ms)
/** u_C(t) (t en ms) après la bascule : u_C(0) = E, i(0) = 0, résistance totale Rt (Ω). */
function uC(tms: number, Rt: number): number {
  const t = tms / 1000, a = Rt / (2 * L0), d = a * a - W0 * W0;
  if (Math.abs(d) < 1e-6 * W0 * W0) return E0 * (1 + a * t) * Math.exp(-a * t);
  if (d < 0) { const w = Math.sqrt(-d); return E0 * Math.exp(-a * t) * (Math.cos(w * t) + (a / w) * Math.sin(w * t)); }
  const s = Math.sqrt(d), s1 = -a + s, s2 = -a - s;
  return E0 * (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s2 - s1);
}
/** i = C·du_C/dt (convention récepteur), en mA. */
function iC(tms: number, Rt: number): number {
  const h = 1e-4;
  return C0 * ((uC(tms + h, Rt) - uC(tms - h, Rt)) / (2 * h / 1000)) * 1000;
}
/** Énergies en µJ. */
const Ee = (t: number, Rt: number) => 0.5 * C0 * uC(t, Rt) ** 2 * 1e6;
const Em = (t: number, Rt: number) => 0.5 * L0 * (iC(t, Rt) / 1000) ** 2 * 1e6;

/* ── Écriture : indices « u_C », fractions « ⟦num|dén⟧ », largeur estimée pour placer sans chevauchement ─── */
const ETROIT = new Set(' il.,:;()[]1I·|!\'’'.split(''));
const LARGE = new Set('mwMW=+−⇒→≤≥×≈'.split(''));
function largeurBrute(s: string, t: number): number {
  let w = 0, k = 1;
  for (let j = 0; j < s.length; j++) {
    const ch = s[j];
    if (ch === '_') { k = 0.66; continue; }
    w += t * k * (ETROIT.has(ch) ? 0.3 : LARGE.has(ch) ? 0.72 : 0.55);
    if (k < 1 && s[j + 1] !== '{') k = 1;
  }
  return w;
}
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Un morceau sans fraction, indices en tspan. */
function morceau(s: string, t: number): string {
  // chaque bout dans son tspan : l'indice descend de d, le bout suivant remonte de d (sinon la suite reste basse)
  const d = Math.round(t * 0.28);
  let out = '', buf = '', bas = false;
  const vider = () => { if (buf) { out += bas ? `<tspan dy="${-d}">${esc(buf)}</tspan>` : `<tspan>${esc(buf)}</tspan>`; bas = false; buf = ''; } };
  let j = 0;
  while (j < s.length) {
    const ch = s[j];
    if (ch === '_' && j + 1 < s.length) {
      const fin = bas;
      if (buf) vider(); else if (fin) { /* deux indices de suite : rester en bas */ }
      out += `<tspan dy="${bas ? 0 : d}" font-size="${Math.round(t * 0.66)}">${esc(s[j + 1])}</tspan>`;
      bas = true; j += 2;
    } else { buf += ch; j++; }
  }
  if (buf) vider(); else if (bas) out += `<tspan dy="${-d}"></tspan>`;
  return out;
}
function largeur(s: string, t: number): number {
  let w = 0;
  for (const p of s.split(/(⟦[^⟧]*⟧)/)) {
    if (!p) continue;
    if (p.startsWith('⟦')) { const [n, d] = p.slice(1, -1).split('|'); w += Math.max(largeurBrute(n, t * 0.9), largeurBrute(d, t * 0.9)) + t * 0.3; }
    else w += largeurBrute(p, t);
  }
  return w;
}
/** Écrit une ligne au tableau (x, y = ligne de base), ancre start | middle | end. */
function ecrire(x: number, y: number, s: string, t: number, couleur: string, ancre: 'start' | 'middle' | 'end' = 'start', gras = false): string {
  const w = largeur(s, t);
  let cx = ancre === 'start' ? x : ancre === 'middle' ? x - w / 2 : x - w;
  let out = '';
  const fw = gras ? ' font-weight="700"' : '';
  for (const p of s.split(/(⟦[^⟧]*⟧)/)) {
    if (!p) continue;
    if (p.startsWith('⟦')) {
      const [n, d] = p.slice(1, -1).split('|');
      const tf = t * 0.9, wf = Math.max(largeurBrute(n, tf), largeurBrute(d, tf)) + t * 0.3, xm = cx + wf / 2;
      out += `<text x="${xm.toFixed(1)}" y="${(y - t * 0.55).toFixed(1)}" text-anchor="middle" font-size="${tf.toFixed(1)}" fill="${couleur}" font-family=${JSON.stringify(FONT)}${fw}>${morceau(n, tf)}</text>`;
      out += `<line x1="${(cx + 2).toFixed(1)}" y1="${(y - t * 0.33).toFixed(1)}" x2="${(cx + wf - 2).toFixed(1)}" y2="${(y - t * 0.33).toFixed(1)}" stroke="${couleur}" stroke-width="${Math.max(1.6, t / 12).toFixed(1)}" stroke-linecap="round"/>`;
      out += `<text x="${xm.toFixed(1)}" y="${(y + t * 0.52).toFixed(1)}" text-anchor="middle" font-size="${tf.toFixed(1)}" fill="${couleur}" font-family=${JSON.stringify(FONT)}${fw}>${morceau(d, tf)}</text>`;
      cx += wf;
    } else {
      out += `<text x="${cx.toFixed(1)}" y="${y.toFixed(1)}" font-size="${t}" fill="${couleur}" font-family=${JSON.stringify(FONT)}${fw} xml:space="preserve">${morceau(p, t)}</text>`;
      cx += largeurBrute(p, t);
    }
  }
  return out;
}

/* ── Tracés ──────────────────────────────────────────────────────────────────────────────────────────── */
/** Le chemin SVG d'une fonction échantillonnée (n points), coupé proprement aux bornes verticales [yHaut, yBas]. */
function chemin(f: (t: number) => number, t0: number, t1: number, X: (t: number) => number, Y: (v: number) => number, n = 240, yHaut = -1e9, yBas = 1e9): string {
  let d = '';
  for (let k = 0; k <= n; k++) {
    const t = t0 + (t1 - t0) * k / n, y = Math.max(yHaut, Math.min(yBas, Y(f(t))));
    d += `${k ? 'L' : 'M'}${X(t).toFixed(1)} ${y.toFixed(1)} `;
  }
  return d.trim();
}
function courbe(d: string, couleur: string, larg = 3, pointille = ''): string {
  return `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${larg}" stroke-linejoin="round" stroke-linecap="round"${pointille ? ` stroke-dasharray="${pointille}"` : ''}/>`;
}
function ligne(x1: number, y1: number, x2: number, y2: number, couleur: string, larg = 2, pointille = ''): string {
  return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${couleur}" stroke-width="${larg}" stroke-linecap="round"${pointille ? ` stroke-dasharray="${pointille}"` : ''}/>`;
}
/** Flèche à la craie (tête en deux traits), de (x1, y1) vers (x2, y2). */
function fleche(x1: number, y1: number, x2: number, y2: number, couleur: string, larg = 2.6, tete = 11): string {
  const a = Math.atan2(y2 - y1, x2 - x1), b = 0.45;
  const p1 = [x2 - tete * Math.cos(a - b), y2 - tete * Math.sin(a - b)], p2 = [x2 - tete * Math.cos(a + b), y2 - tete * Math.sin(a + b)];
  return ligne(x1, y1, x2, y2, couleur, larg) + `<path d="M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}" fill="none" stroke="${couleur}" stroke-width="${larg}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const point = (x: number, y: number, couleur = K.jaune, r = 5) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${couleur}"/>`;
/** Axes d'un repère : t horizontal (x0 → x1 à la hauteur y0), grandeur verticale (yHaut → yBas). */
function axes(x0: number, x1: number, y0: number, yHaut: number, yBas: number, nomT = 't (ms)', nomY = '', couleurY = K.blanc, tailleNom = 18, o: { tDessus?: boolean; tDy?: number; yGauche?: boolean } = {}): string {
  const yt = o.tDessus ? y0 - 12 : y0 + (o.tDy ?? 24);
  return fleche(x0 - 6, y0, x1 + 12, y0, K.blanc, 2, 9) + fleche(x0, yBas, x0, yHaut - 10, K.blanc, 2, 9)
    + ecrire(x1 + 10, yt, nomT, tailleNom, K.blanc, 'end')
    + (nomY ? (o.yGauche ? ecrire(x0 - 12, yHaut - 2, nomY, tailleNom, couleurY, 'end') : ecrire(x0 + 10, yHaut - 2, nomY, tailleNom, couleurY)) : '');
}
/** Le symbole de la bobine debout entre y1 et y2 (4 boucles vers la droite), comme symboleBobineV du lexique. */
function bobineV(x: number, y1: number, y2: number, couleur = K.blanc): string {
  const n = 4, h = (y2 - y1) / n;
  let d = `M${x} ${y1}`;
  for (let k = 0; k < n; k++) d += ` A ${h / 2} ${h / 2} 0 0 1 ${x} ${y1 + (k + 1) * h}`;
  return `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="2.6"/>`;
}
/** Le symbole du condensateur (deux traits) sur une branche verticale, comme symboleCondo du lexique. */
function condoV(x: number, yA: number, yB: number, larg = 44): string {
  return ligne(x - larg / 2, yA, x + larg / 2, yA, K.blanc, 4) + ligne(x - larg / 2, yB, x + larg / 2, yB, K.blanc, 4);
}
const meta = (lesson: string, objectifs: string[], intents: string[], etapes: string[]) => ({
  courseId: COURSE, chapter: CHAPTER, lesson, visualStyle: 'pencil' as const, resourceRole: 'teacher_sketch' as const,
  paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed' as const,
  learningObjectives: objectifs, llmIntents: intents, drawingSteps: etapes,
});

/* ════════════════════════════════════════════════════════════════════════════════════════════════════════
 * 1. C1 — La maille de décharge, le signe de i et u_b(0⁺)
 * ════════════════════════════════════════════════════════════════════════════════════════════════════════ */
const S1 = (() => {
  // Le circuit (gauche) : condensateur à gauche, R en haut, bobine à droite ; i choisi vers le condensateur (haut → gauche).
  const xg = 95, xd = 300, yh = 130, yb = 345;
  const circuit = ligne(xg, yh, 165, yh, K.blanc) + `<rect x="165" y="119" width="70" height="22" rx="3" fill="none" stroke="${K.blanc}" stroke-width="2.4"/>`
    + ligne(235, yh, xd, yh, K.blanc) + ligne(xd, yh, xd, 195, K.blanc) + bobineV(xd, 195, 280) + ligne(xd, 280, xd, yb, K.blanc)
    + ligne(xd, yb, xg, yb, K.blanc) + ligne(xg, yb, xg, 250, K.blanc) + condoV(xg, 226, 250) + ligne(xg, 226, xg, yh, K.blanc)
    + ecrire(200, 172, 'R', 20, K.blanc, 'middle') + ecrire(xd + 28, 300, 'L, r', 20, K.blanc)
    + ecrire(xg + 30, 222, 'A', 18, K.faible) + ecrire(xg + 30, 268, 'B', 18, K.faible) + ecrire(xg + 28, 245, 'C', 20, K.blanc);
  const fl = fleche(150, yh, 115, yh, K.i, 3) + ecrire(132, yh - 14, 'i', 22, K.i, 'middle')
    + fleche(165, 98, 235, 98, K.i) + ecrire(200, 88, 'u_R', 20, K.i, 'middle')
    + fleche(52, 262, 52, 212, K.uC) + ecrire(44, 245, 'u_C', 20, K.uC, 'end')
    + fleche(352, 192, 352, 282, K.ub) + ecrire(362, 248, 'u_b', 20, K.ub);
  // Les courbes (droite) : u_C(t) puis i(t), circuit LC idéal pour la lecture du signe.
  const x0 = 470, x1 = 860, tmax = 1.4 * T0;
  const X = (t: number) => x0 + (t / tmax) * (x1 - x0);
  const yu = 150, ku = 10, Yu = (v: number) => yu - v * ku;
  const yi = 335, ki = 1.45, Yi = (v: number) => yi - v * ki;
  const u = (t: number) => uC(t, 0), ii = (t: number) => iC(t, 0);
  const t1 = T0 / 2, t2 = T0;
  // Tangente à u_C en t = 0,75 ms (pente négative) : calculée.
  const ta = 0.75, pa = (u(ta + 1e-4) - u(ta - 1e-4)) / 2e-4, dt = 0.32;
  const graphes = axes(x0, x1, yu, yu - 72, yu + 70, 't (ms)', 'u_C (V)', K.uC, 18, { tDessus: true, yGauche: true })
    + axes(x0, x1, yi, yi - 66, yi + 66, 't (ms)', 'i (mA)', K.i, 18, { tDessus: true, yGauche: true })
    + ligne(X(t1), yu - 66, X(t1), yi + 62, K.tresfaible, 1.6, '6 6') + ligne(X(t2), yu - 66, X(t2), yi + 62, K.tresfaible, 1.6, '6 6')
    + ecrire(X(t1), yi + 92, '⟦T₀|2⟧', 18, K.faible, 'middle') + ecrire(X(t2), yi + 92, 'T₀', 18, K.faible, 'middle')
    + ecrire(x0 - 8, Yu(6) + 6, '6', 16, K.faible, 'end') + ecrire(x0 - 8, Yu(-6) + 6, '−6', 16, K.faible, 'end');
  const traces = courbe(chemin(u, 0, tmax, X, Yu), K.uC, 3.2) + courbe(chemin(ii, 0, tmax, X, Yi), K.i, 3.2);
  const lecture = ligne(X(ta - dt), Yu(u(ta) - pa * dt), X(ta + dt), Yu(u(ta) + pa * dt), K.orange, 3.4)
    + ecrire(x0 + 8, yu + 30, 'pente < 0', 16, K.orange)
    + point(X(0), Yu(6)) + point(X(t1), Yu(-6)) + point(X(t2), Yu(6))
    + point(X(0), Yi(0), K.jaune, 4.5) + point(X(t1), Yi(0), K.jaune, 4.5) + point(X(t2), Yi(0), K.jaune, 4.5)
    + ecrire(X(t2) + 10, Yi(0) - 12, 'i = 0', 17, K.jaune)
    // i < 0 entre 0 et T₀/2 : le dessus de l'axe est libre ; i > 0 ensuite : le dessous est libre.
    + ecrire(X(t1 / 2), yi - 26, 'u_C ↘ ⇒ i < 0', 18, K.blanc, 'middle') + ecrire(X((t1 + t2) / 2), yi + 44, 'u_C ↗ ⇒ i > 0', 18, K.blanc, 'middle');
  const bas = ecrire(40, 465, 'i = ⟦dq|dt⟧ = C·⟦du_C|dt⟧', 24, K.jaune) + ecrire(335, 465, '(convention récepteur)', 18, K.faible)
    + ecrire(40, 508, 'Juste après la bascule : i(0⁺) = 0 (i continue dans la bobine), donc u_R(0⁺) = 0', 19, K.blanc)
    + ecrire(40, 545, 'u_C + u_R + u_b = 0  ⇒  u_b(0⁺) = −u_C(0) = −E', 21, K.vert)
    + ecrire(575, 545, '⚠ signe moins : −E, pas +E', 19, K.rose);
  return { circuit: circuit + fl, graphes: graphes + traces, lecture, bas };
})();

export const PHYS_CH8_RLC_CROQUIS_SIGNE_I: ScientificSchema = {
  id: 'phys_ch8_rlc_croquis_signe_i',
  title: 'Croquis — La maille de décharge : le signe de i et u_b(0⁺)',
  subject: 'physics',
  keywords: ['signe de i', 'i = dq/dt', 'i = C du_C/dt', 'convention récepteur', 'u_b(0+)', 'continuité du courant bobine', 'décharge condensateur bobine', 'oscillations libres', 'maille RLC'],
  metadata: meta('Décharge d’un condensateur dans une bobine',
    ['Lire le signe de i sur la pente de u_C(t)', 'Trouver u_b(0⁺) = −E par la continuité de i dans la bobine'],
    ['expliquer pourquoi i est négatif quand u_C diminue', 'montrer u_b juste après la bascule'],
    ['Dessiner la maille et les flèches en convention récepteur', 'Tracer u_C(t) puis i(t)', 'Lire la pente : u_C ↘ ⇒ i < 0', 'Écrire u_b(0⁺) = −E']),
  category: 'diagram', viewBox: '0 0 900 570',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: ecrire(450, 40, 'Après la bascule : la maille de décharge (pas de générateur)', 24, K.jaune, 'middle') },
    { id: 'circuit', label: 'Maille fléchée', delay: 300, svgContent: S1.circuit },
    { id: 'graphes', label: 'u_C(t) et i(t)', delay: 800, svgContent: S1.graphes },
    { id: 'lecture', label: 'Signe de i', delay: 1400, svgContent: S1.lecture },
    { id: 'bas', label: 'u_b(0⁺)', delay: 2000, svgContent: S1.bas },
  ],
  annotations: [
    { id: 'maille', x: 30, y: 80, width: 380, height: 290, label: 'Convention récepteur', description: 'Les flèches u_C, u_R, u_b sont opposées au sens choisi pour i ; i = dq/dt avec q la charge de l’armature A vers laquelle i arrive.', color: K.i },
    { id: 'pente', x: 460, y: 70, width: 420, height: 160, label: 'Pente de u_C', description: 'i = C·du_C/dt : u_C décroît ⇒ i < 0 ; u_C croît ⇒ i > 0 ; sommet ou creux ⇒ i = 0.', color: K.orange },
    { id: 'ub0', x: 30, y: 485, width: 840, height: 75, label: 'u_b(0⁺)', description: 'i est continue dans la bobine : i(0⁺) = 0, u_R(0⁺) = 0, donc u_b(0⁺) = −u_C(0) = −E.', color: K.vert },
  ],
  highlights: [{ id: 'signe', cx: 600, cy: 260, radius: 110, label: 'u_C décroît ⇒ i < 0' }],
};

/* ════════════════════════════════════════════════════════════════════════════════════════════════════════
 * 2. C2 — Les trois régimes côte à côte (courbes calculées, mêmes L et C, seule R + r change)
 * ════════════════════════════════════════════════════════════════════════════════════════════════════════ */
const S2 = (() => {
  const panneaux = [
    { Rt: 0, x: 30, nom: 'périodique', coul: K.cyan, dit: 'R + r = 0', note: 'amplitude constante' },
    { Rt: 20, x: 320, nom: 'pseudo-périodique', coul: K.uC, dit: 'R + r = 20 Ω', note: 'les sommets baissent' },
    { Rt: 1000, x: 610, nom: 'apériodique', coul: K.orange, dit: 'R + r = 1 kΩ', note: 'retour vers 0 sans osciller' },
  ];
  const w = 255, tmax = 16, y0 = 230, k = 15;
  const out: Record<string, string> = {};
  for (const p of panneaux) {
    const X = (t: number) => p.x + 14 + (t / tmax) * (w - 14), Y = (v: number) => y0 - v * k;
    let s = axes(p.x + 14, p.x + w - 6, y0, y0 - 100, y0 + 100, 't', 'u_C', K.uC, 17, { tDy: 40 })
      + ecrire(p.x + w / 2 + 6, 98, p.dit, 20, K.blanc, 'middle');
    if (p.Rt === 20) {
      const a = p.Rt / (2 * L0);
      s += courbe(chemin(t => E0 * Math.exp(-a * t / 1000), 0, tmax, X, Y, 120), K.faible, 1.8, '7 6')
        + courbe(chemin(t => -E0 * Math.exp(-a * t / 1000), 0, tmax, X, Y, 120), K.faible, 1.8, '7 6');
    }
    s += courbe(chemin(t => uC(t, p.Rt), 0, tmax, X, Y, 360), p.coul, 3.2);
    if (p.Rt === 20) {
      const wp = Math.sqrt(W0 * W0 - (p.Rt / (2 * L0)) ** 2), T = 2 * Math.PI / wp * 1000;
      s += point(X(0), Y(uC(0, 20))) + point(X(T), Y(uC(T, 20))) + point(X(2 * T), Y(uC(2 * T, 20)))
        + ecrire(X(T), Y(uC(T, 20)) - 12, `${uC(T, 20).toFixed(1).replace('.', ',')} V`, 15, K.jaune, 'middle')
        + ecrire(X(2 * T), Y(uC(2 * T, 20)) - 12, `${uC(2 * T, 20).toFixed(1).replace('.', ',')} V`, 15, K.jaune, 'middle')
        + fleche(X(0) + 4, y0 + 118, X(T) - 2, y0 + 118, K.blanc, 2, 8) + fleche(X(T) - 4, y0 + 118, X(0) + 2, y0 + 118, K.blanc, 2, 8)
        + ecrire(X(T) + 10, y0 + 124, 'T ≈ T₀ ≈ 4 ms', 17, K.blanc);
    }
    out[p.nom] = s;
    out[p.nom + '_nom'] = ecrire(p.x + w / 2 + 6, 398, 'régime ' + p.nom, 20, p.coul, 'middle') + ecrire(p.x + w / 2 + 6, 424, p.note, 17, K.blanc, 'middle');
  }
  return out;
})();

export const PHYS_CH8_RLC_CROQUIS_TROIS_REGIMES: ScientificSchema = {
  id: 'phys_ch8_rlc_croquis_trois_regimes',
  title: 'Croquis — Les trois régimes : périodique, pseudo-périodique, apériodique',
  subject: 'physics',
  keywords: ['régimes RLC', 'régime périodique', 'régime pseudo-périodique', 'régime apériodique', 'amortissement', 'résistance totale R + r', 'pseudo-période', 'oscillogramme u_C'],
  metadata: meta('Les régimes d’oscillation',
    ['Reconnaître les trois régimes sur la courbe u_C(t)', 'Relier l’amortissement à la résistance totale R + r'],
    ['comparer les trois régimes côte à côte', 'expliquer le rôle de R + r'],
    ['Trois repères identiques', 'Tracer u_C(t) pour R + r = 0, 20 Ω et 1 kΩ', 'Nommer chaque régime', 'Conclure : R + r amortit, L et C font osciller']),
  category: 'comparison', viewBox: '0 0 900 530',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: ecrire(450, 42, 'Mêmes L = 0,1 H et C = 4 µF, u_C(0) = 6 V : seule R + r change', 23, K.jaune, 'middle') },
    { id: 'periodique', label: 'Périodique', delay: 300, svgContent: S2['périodique'] + S2['périodique_nom'] },
    { id: 'pseudo', label: 'Pseudo-périodique', delay: 900, svgContent: S2['pseudo-périodique'] + S2['pseudo-périodique_nom'] },
    { id: 'aperiodique', label: 'Apériodique', delay: 1500, svgContent: S2['apériodique'] + S2['apériodique_nom'] },
    { id: 'conclusion', label: 'Conclusion', delay: 2100, svgContent:
      fleche(120, 458, 780, 458, K.vert, 3) + ecrire(450, 450, 'R + r plus grande  ⇒  amortissement plus fort', 21, K.vert, 'middle')
      + ecrire(450, 500, '⚠ C’est L et C qui font osciller ; R + r ne fait qu’amortir. Apériodique : u_C ne change jamais de signe.', 17, K.rose, 'middle') },
  ],
  annotations: [
    { id: 'p', x: 30, y: 70, width: 260, height: 360, label: 'Périodique', description: 'R + r = 0 (circuit LC idéal) : oscillations sinusoïdales d’amplitude constante, période propre T₀.', color: K.cyan },
    { id: 'pp', x: 320, y: 70, width: 260, height: 360, label: 'Pseudo-périodique', description: 'Faible R + r : u_C oscille mais ses sommets baissent ; la pseudo-période T est voisine de T₀.', color: K.uC },
    { id: 'a', x: 610, y: 70, width: 260, height: 360, label: 'Apériodique', description: 'Grande R + r : u_C revient vers 0 sans osciller.', color: K.orange },
  ],
  highlights: [{ id: 'ordre', cx: 450, cy: 458, radius: 80, label: 'L’amortissement augmente avec R + r' }],
};

/* ════════════════════════════════════════════════════════════════════════════════════════════════════════
 * 3. C3 — L'équation différentielle, ligne par ligne
 * ════════════════════════════════════════════════════════════════════════════════════════════════════════ */
const S3 = (() => {
  // Petite maille fléchée à gauche (mêmes conventions que le croquis 1).
  const xg = 70, xd = 250, yh = 120, yb = 320;
  const maille = ligne(xg, yh, 130, yh, K.blanc) + `<rect x="130" y="110" width="60" height="20" rx="3" fill="none" stroke="${K.blanc}" stroke-width="2.4"/>`
    + ligne(190, yh, xd, yh, K.blanc) + ligne(xd, yh, xd, 180, K.blanc) + bobineV(xd, 180, 260) + ligne(xd, 260, xd, yb, K.blanc)
    + ligne(xd, yb, xg, yb, K.blanc) + ligne(xg, yb, xg, 232, K.blanc) + condoV(xg, 208, 232, 40) + ligne(xg, 208, xg, yh, K.blanc)
    + fleche(118, yh, 88, yh, K.i, 3) + ecrire(103, yh - 12, 'i', 20, K.i, 'middle')
    + fleche(130, 92, 190, 92, K.i) + ecrire(160, 82, 'u_R', 19, K.i, 'middle')
    + fleche(32, 244, 32, 196, K.uC) + ecrire(28, 186, 'u_C', 19, K.uC, 'middle')
    + fleche(298, 178, 298, 262, K.ub) + ecrire(308, 228, 'u_b', 19, K.ub)
    + ecrire(160, 158, 'R', 19, K.blanc, 'middle') + ecrire(xd + 22, 300, 'L, r', 18, K.blanc) + ecrire(xg + 26, 226, 'C', 19, K.blanc);
  const X = 355;
  return {
    maille,
    l1: ecrire(X, 100, '1) Additivité : u_C + u_R + u_b = 0', 23, K.blanc) + ecrire(X + 40, 132, '(second membre 0 : plus de générateur)', 17, K.faible),
    l2: ecrire(X, 190, '2) ⟦q|C⟧ + R·i + L·⟦di|dt⟧ + r·i = 0', 23, K.blanc),
    l3: ecrire(X, 262, '3) i = ⟦dq|dt⟧  et  ⟦di|dt⟧ = ⟦d²q|dt²⟧', 23, K.blanc),
    l4: `<rect x="${X - 12}" y="300" width="530" height="66" rx="8" fill="none" stroke="${K.vert}" stroke-width="2.6"/>`
      + ecrire(X, 344, 'L·⟦d²q|dt²⟧ + (R + r)·⟦dq|dt⟧ + ⟦q|C⟧ = 0', 25, K.vert),
    l5: ecrire(40, 420, 'En u_C (q = C·u_C) :', 20, K.blanc) + ecrire(250, 420, '⟦d²u_C|dt²⟧ + ⟦R + r|L⟧·⟦du_C|dt⟧ + ⟦u_C|LC⟧ = 0', 22, K.vert)
      + ecrire(40, 490, 'Circuit LC idéal (R + r = 0) :', 20, K.blanc) + ecrire(345, 490, '⟦d²q|dt²⟧ + ⟦q|LC⟧ = 0', 22, K.vert)
      + ecrire(600, 490, '⚠ = 0, pas E', 20, K.rose),
  };
})();

export const PHYS_CH8_RLC_CROQUIS_EQUATION: ScientificSchema = {
  id: 'phys_ch8_rlc_croquis_equation',
  title: 'Croquis — Établir l’équation différentielle du RLC, ligne par ligne',
  subject: 'physics',
  keywords: ['équation différentielle RLC', 'équation en q', 'équation en u_C', 'loi d’additivité des tensions', 'u_b = L di/dt + r i', 'circuit LC idéal', 'dérivée seconde', 'second ordre'],
  metadata: meta('Équation différentielle',
    ['Écrire l’additivité sans générateur', 'Remplacer chaque tension puis tout écrire avec q', 'Passer au cas LC idéal'],
    ['établir l’équation différentielle vérifiée par q', 'écrire l’équation en u_C'],
    ['Flécher la maille', 'Additivité', 'Remplacer u_C, u_R, u_b', 'i = dq/dt', 'Équation encadrée', 'Cas LC']),
  category: 'process', viewBox: '0 0 900 530',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: ecrire(450, 42, 'L’équation différentielle de la décharge, en quatre lignes', 24, K.jaune, 'middle') },
    { id: 'maille', label: 'Maille', delay: 250, svgContent: S3.maille },
    { id: 'l1', label: 'Additivité', delay: 700, svgContent: S3.l1 },
    { id: 'l2', label: 'Remplacer', delay: 1200, svgContent: S3.l2 },
    { id: 'l3', label: 'Tout en q', delay: 1700, svgContent: S3.l3 },
    { id: 'l4', label: 'Équation en q', delay: 2200, svgContent: S3.l4 },
    { id: 'l5', label: 'En u_C et cas LC', delay: 2800, svgContent: S3.l5 },
  ],
  annotations: [
    { id: 'add', x: 345, y: 70, width: 540, height: 70, label: 'Additivité', description: 'Après la bascule il n’y a plus de générateur : la somme des tensions vaut 0.', color: K.blanc },
    { id: 'eqq', x: 343, y: 300, width: 530, height: 66, label: 'Équation en q', description: 'L·d²q/dt² + (R + r)·dq/dt + q/C = 0 : équation différentielle du second ordre ; le terme en dq/dt est l’amortissement.', color: K.vert },
  ],
  highlights: [{ id: 'amort', cx: 620, cy: 333, radius: 70, label: 'Le terme (R + r)·dq/dt : l’amortissement' }],
};

/* ════════════════════════════════════════════════════════════════════════════════════════════════════════
 * 4. C4 — Trouver φ : cos φ donne deux angles, le sens de départ choisit
 * ════════════════════════════════════════════════════════════════════════════════════════════════════════ */
const S4 = (() => {
  const x0 = 110, x1 = 540, tmax = 5.2, y0 = 215, k = 15;
  const X = (t: number) => x0 + (t / tmax) * (x1 - x0), Y = (v: number) => y0 - v * k;
  const om = 2 * Math.PI / T0;
  const um = (phi: number) => (t: number) => 6 * Math.cos(om * t + phi);
  const fm = um(-Math.PI / 3), fp = um(Math.PI / 3);
  const pente = (f: (t: number) => number) => (f(1e-4) - f(-1e-4)) / 2e-4;
  const tan = (f: (t: number) => number, c: string) => { const p = pente(f), d = 0.24; return ligne(X(0), Y(f(0)), X(d), Y(f(0) + p * d), c, 3.4); };
  const graphe = axes(x0, x1, y0, y0 - 100, y0 + 100, 't (ms)', 'u_C (V)', K.uC, 18, { tDessus: true, yGauche: true })
    + ligne(x0, Y(6), x1, Y(6), K.tresfaible, 1.4, '5 6') + ligne(x0, Y(-6), x1, Y(-6), K.tresfaible, 1.4, '5 6')
    + ecrire(x0 - 8, Y(6) + 6, '6', 16, K.faible, 'end') + ecrire(x0 - 8, Y(3) + 6, '3', 16, K.faible, 'end') + ecrire(x0 - 8, Y(-6) + 6, '−6', 16, K.faible, 'end')
    + ligne(x0 - 4, Y(3), x0 + 4, Y(3), K.blanc, 2);
  const courbes = courbe(chemin(fm, 0, tmax, X, Y), K.uC, 3.2) + courbe(chemin(fp, 0, tmax, X, Y), K.rose, 2.8, '9 7')
    + tan(fm, K.orange) + tan(fp, K.orange) + point(X(0), Y(3))
    + ligne(x0, 352, x0 + 40, 352, K.uC, 3.2) + ecrire(x0 + 50, 358, 'monte au départ : φ = −⟦π|3⟧', 18, K.uC)
    + ligne(x0 + 300, 352, x0 + 340, 352, K.rose, 2.8, '9 7') + ecrire(x0 + 350, 358, 'descend : φ = +⟦π|3⟧', 18, K.rose);
  // Le cercle trigonométrique : cos φ = 0,5 donne deux points symétriques.
  const cx = 735, cy = 200, R = 100;
  const pt = (a: number) => [cx + R * Math.cos(a), cy - R * Math.sin(a)];
  const [ax, ay] = pt(Math.PI / 3), [bx, by] = pt(-Math.PI / 3);
  const cercle = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${K.blanc}" stroke-width="2.4"/>`
    + fleche(cx - R - 22, cy, cx + R + 26, cy, K.faible, 1.8, 8) + fleche(cx, cy + R + 18, cx, cy - R - 24, K.faible, 1.8, 8)
    + ecrire(cx + R + 6, cy + 26, 'cos', 16, K.faible)
    + ligne(cx + R / 2, cy - R - 6, cx + R / 2, cy + R + 6, K.jaune, 2, '6 5')
    + ligne(cx, cy, ax, ay, K.rose, 2.6) + ligne(cx, cy, bx, by, K.uC, 2.6) + point(ax, ay, K.rose) + point(bx, by, K.uC)
    + ecrire(ax + 16, ay - 4, '+⟦π|3⟧', 18, K.rose) + ecrire(bx + 16, by + 24, '−⟦π|3⟧', 18, K.uC)
    + ecrire(cx + R / 2, cy + R + 40, '0,5', 18, K.jaune, 'middle');
  const methode = ecrire(40, 410, '1) u_C(0) = U_m·cos φ  ⇒  cos φ = ⟦u_C(0)|U_m⟧ = ⟦3|6⟧ = 0,5  ⇒  φ = +⟦π|3⟧ ou −⟦π|3⟧', 20, K.blanc)
    + ecrire(40, 462, '2) ⟦du_C|dt⟧(0) = −⟦2π|T₀⟧·U_m·sin φ : la courbe monte ⇒ sin φ < 0', 20, K.blanc)
    + ecrire(40, 518, '⇒ φ = −⟦π|3⟧ rad', 23, K.vert) + ecrire(330, 518, '⚠ u_C(0) seule ne suffit pas : deux angles', 19, K.rose);
  return { graphe, courbes, cercle, methode };
})();

export const PHYS_CH8_RLC_CROQUIS_PHASE: ScientificSchema = {
  id: 'phys_ch8_rlc_croquis_phase',
  title: 'Croquis — Trouver φ : cos φ donne deux angles, le sens de départ choisit',
  subject: 'physics',
  keywords: ['phase à l’origine', 'phi', 'φ', 'U_m cos', 'conditions initiales', 'cos φ', 'sin φ', 'cercle trigonométrique', 'u_C(t) = U_m cos(2πt/T₀ + φ)'],
  metadata: meta('Solution de l’équation du circuit LC',
    ['Déterminer φ avec u_C(0) et le sens de variation au départ', 'Éviter le piège des deux angles'],
    ['expliquer comment choisir le signe de φ', 'montrer les deux courbes qui partent de la même valeur'],
    ['Deux courbes partent de 3 V', 'Le cercle : cos φ = 0,5 donne ±π/3', 'La dérivée à t = 0 donne le signe de sin φ', 'Conclure φ = −π/3']),
  category: 'graph', viewBox: '0 0 900 545',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: ecrire(450, 42, 'u_C = U_m·cos(⟦2π|T₀⟧·t + φ), U_m = 6 V, u_C(0) = 3 V : quel φ ?', 23, K.jaune, 'middle') },
    { id: 'graphe', label: 'Repère', delay: 300, svgContent: S4.graphe },
    { id: 'courbes', label: 'Deux courbes', delay: 800, svgContent: S4.courbes },
    { id: 'cercle', label: 'Cercle', delay: 1400, svgContent: S4.cercle },
    { id: 'methode', label: 'Méthode', delay: 2000, svgContent: S4.methode },
  ],
  annotations: [
    { id: 'depart', x: 60, y: 140, width: 120, height: 100, label: 'Départ', description: 'Les deux courbes partent de 3 V ; la tangente au départ (orange) dit si u_C monte ou descend.', color: K.orange },
    { id: 'cercle', x: 600, y: 85, width: 240, height: 260, label: 'Deux angles', description: 'cos φ = 0,5 : deux points du cercle, φ = +π/3 et φ = −π/3.', color: K.jaune },
  ],
  highlights: [{ id: 'choix', cx: 140, cy: 505, radius: 60, label: 'φ = −π/3 rad' }],
};

/* ════════════════════════════════════════════════════════════════════════════════════════════════════════
 * 5. C5 — Lire T, puis calculer C (ou L) : le carré d'abord
 * ════════════════════════════════════════════════════════════════════════════════════════════════════════ */
const S5 = (() => {
  // Oscillogramme 2020 N : T ≈ T₀ = 10 ms ; 2,5 ms par division ; on mesure 3T sur 12 divisions.
  const x0 = 50, y0 = 205, div = 30, nx = 13, ny = 6;
  const ecran = `<rect x="${x0}" y="${y0 - ny / 2 * div}" width="${nx * div}" height="${ny * div}" rx="6" fill="#0b1f18" stroke="${K.faible}" stroke-width="1.6"/>`;
  let grille = '';
  for (let k = 1; k < nx; k++) grille += ligne(x0 + k * div, y0 - ny / 2 * div, x0 + k * div, y0 + ny / 2 * div, K.tresfaible, 1);
  for (let k = 1; k < ny; k++) grille += ligne(x0, y0 - ny / 2 * div + k * div, x0 + nx * div, y0 - ny / 2 * div + k * div, k === ny / 2 ? K.faible : K.tresfaible, 1);
  const Tms = 10, a = 25; // un léger amortissement (T ≈ T₀)
  const X = (t: number) => x0 + (t / 2.5) * div, Y = (v: number) => y0 - v * 13;
  const f = (t: number) => 6 * Math.exp(-a * t / 1000) * Math.cos(2 * Math.PI * t / Tms);
  const trace = courbe(chemin(f, 0, 32, X, Y, 360), K.uC, 3);
  const mesure = point(X(0), Y(f(0))) + point(X(30), Y(f(30)))
    + fleche(X(0) + 3, y0 + 112, X(30) - 3, y0 + 112, K.jaune, 2.4, 9) + fleche(X(30) - 3, y0 + 112, X(0) + 3, y0 + 112, K.jaune, 2.4, 9)
    + ecrire((X(0) + X(30)) / 2, y0 + 140, '3T = 12 div × 2,5 ms = 30 ms  ⇒  T = 10 ms', 18, K.jaune, 'middle')
    + ecrire(x0 + nx * div, y0 - ny / 2 * div - 10, '2,5 ms / div', 16, K.faible, 'end');
  const X2 = 480;
  const calcul = ecrire(X2, 105, 'T ≈ T₀ = 2π√(LC)', 23, K.jaune)
    + ecrire(X2, 160, '1) au carré : T₀² = 4π²·L·C', 21, K.blanc)
    + ecrire(X2, 222, '2) C = ⟦T₀²|4π²·L⟧', 22, K.blanc) + ecrire(X2 + 205, 222, 'L = ⟦T₀²|4π²·C⟧', 22, K.blanc)
    + ecrire(X2, 290, '3) T₀ = 10 ms = 10⁻² s ; L = 1 H ; π² = 10', 19, K.blanc)
    + ecrire(X2, 350, 'C = ⟦(10⁻²)²|40 × 1⟧ = 2,5·10⁻⁶ F = 2,5 µF', 21, K.vert);
  const pieges = ecrire(40, 420, '⚠ T₀ en secondes avant le calcul (10 ms = 10⁻² s)', 19, K.rose)
    + ecrire(40, 452, '⚠ élever au carré d’abord : la racine disparaît, 4π² = 40', 19, K.rose)
    + ecrire(40, 484, '⚠ mesurer sur plusieurs périodes, puis diviser', 19, K.rose)
    + ecrire(560, 452, 'C × 4  ⇒  T₀ × 2', 21, K.vert) + ecrire(560, 484, 'T₀ ne dépend pas de E', 19, K.blanc);
  return { ecran: ecran + grille, trace, mesure, calcul, pieges };
})();

export const PHYS_CH8_RLC_CROQUIS_CALCUL_LC: ScientificSchema = {
  id: 'phys_ch8_rlc_croquis_calcul_lc',
  title: 'Croquis — Lire T sur l’oscillogramme, puis calculer C (ou L) : le carré d’abord',
  subject: 'physics',
  keywords: ['calculer C', 'calculer L', 'T0 = 2π√(LC)', 'période propre', 'lire la période', 'oscillogramme', 'pi² = 10', 'T ≈ T0', 'influence de L et C'],
  metadata: meta('Exploiter un oscillogramme',
    ['Lire T sur plusieurs périodes', 'Isoler C ou L dans T₀ = 2π√(LC) en élevant au carré', 'Convertir T₀ en secondes'],
    ['calculer la capacité à partir de la période', 'montrer les pièges du calcul de L ou C'],
    ['Oscillogramme 2020 N', 'Mesurer 3T', 'Élever au carré', 'Isoler C', 'Application numérique', 'Les pièges']),
  category: 'process', viewBox: '0 0 900 530',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: ecrire(450, 42, 'National 2020 N : T sur l’écran, puis C avec L = 1 H', 24, K.jaune, 'middle') },
    { id: 'ecran', label: 'Écran', delay: 250, svgContent: S5.ecran },
    { id: 'trace', label: 'u_C(t)', delay: 600, svgContent: S5.trace },
    { id: 'mesure', label: 'Mesure de T', delay: 1100, svgContent: S5.mesure },
    { id: 'calcul', label: 'Calcul', delay: 1700, svgContent: S5.calcul },
    { id: 'pieges', label: 'Pièges', delay: 2400, svgContent: S5.pieges },
  ],
  annotations: [
    { id: 'lecture', x: 45, y: 110, width: 400, height: 260, label: 'Lecture', description: 'Du 1er au 4e sommet : 3T sur 12 divisions de 2,5 ms, donc T = 10 ms ≈ T₀.', color: K.jaune },
    { id: 'calcul', x: 470, y: 75, width: 420, height: 300, label: 'Calcul', description: 'T₀² = 4π²·L·C, donc C = T₀²/(4π²·L) = 2,5 µF.', color: K.vert },
  ],
  highlights: [{ id: 'carre', cx: 620, cy: 160, radius: 70, label: 'Le carré d’abord' }],
};

/* ════════════════════════════════════════════════════════════════════════════════════════════════════════
 * 6. C6 — L'échange d'énergie dans le circuit LC idéal
 * ════════════════════════════════════════════════════════════════════════════════════════════════════════ */
const S6 = (() => {
  const x0 = 70, x1 = 640, tmax = 1.5 * T0, y0 = 340, k = 3.0;
  const X = (t: number) => x0 + (t / tmax) * (x1 - x0), Y = (v: number) => y0 - v * k;
  const tot = Ee(0, 0);
  const repere = axes(x0, x1, y0, y0 - 245, y0 + 10, 't', 'énergie (µJ)', K.blanc)
    + ecrire(x0 - 8, Y(72) + 6, '72', 16, K.faible, 'end') + ecrire(x0 - 8, Y(36) + 6, '36', 16, K.faible, 'end')
    + ligne(x0, Y(36), x1, Y(36), K.tresfaible, 1.2, '4 6');
  let grad = '';
  for (const [t, s] of [[T0 / 4, '⟦T₀|4⟧'], [T0 / 2, '⟦T₀|2⟧'], [3 * T0 / 4, '⟦3T₀|4⟧'], [T0, 'T₀']] as [number, string][]) {
    grad += ligne(X(t), y0 - 4, X(t), y0 + 4, K.blanc, 2) + ecrire(X(t), y0 + 34, s, 17, K.faible, 'middle');
  }
  const courbes = courbe(chemin(t => Ee(t, 0), 0, tmax, X, Y), K.uC, 3.2) + courbe(chemin(t => Em(t, 0), 0, tmax, X, Y), K.i, 3.2)
    + courbe(chemin(() => tot, 0, tmax, X, Y, 4), K.E, 3.4)
    + ecrire(x1, Y(tot) - 14, 'E = E_e + E_m = 72 µJ (constante)', 19, K.E, 'end')
    + ecrire(X(T0 / 4), Y(50), 'E_m', 20, K.i, 'middle') + ecrire(X(T0 / 2), Y(50), 'E_e', 20, K.uC, 'middle');
  // Les deux réservoirs aux instants clés (barres collées, à droite).
  const instants: [string, number][] = [['t = 0', 0], ['⟦T₀|4⟧', T0 / 4], ['⟦T₀|2⟧', T0 / 2]];
  let barres = ecrire(785, 80, 'les deux réservoirs', 18, K.blanc, 'middle');
  instants.forEach(([s, t], j) => {
    const xb = 690 + j * 70, hb = 160, yb = 300, e = Ee(t, 0) / tot, m = Em(t, 0) / tot;
    barres += `<rect x="${xb}" y="${yb - hb}" width="24" height="${hb}" fill="none" stroke="${K.faible}" stroke-width="1.4"/>`
      + `<rect x="${xb + 24}" y="${yb - hb}" width="24" height="${hb}" fill="none" stroke="${K.faible}" stroke-width="1.4"/>`
      + (e > 0.01 ? `<rect x="${xb}" y="${(yb - hb * e).toFixed(1)}" width="24" height="${(hb * e).toFixed(1)}" fill="${K.uC}" opacity=".85"/>` : '')
      + (m > 0.01 ? `<rect x="${xb + 24}" y="${(yb - hb * m).toFixed(1)}" width="24" height="${(hb * m).toFixed(1)}" fill="${K.i}" opacity=".85"/>` : '')
      + ecrire(xb + 24, yb + 34, s, 17, K.blanc, 'middle');
  });
  barres += ecrire(702, 128, 'E_e', 16, K.uC, 'middle') + ecrire(726, 128, 'E_m', 16, K.i, 'middle');
  const bas = ecrire(40, 430, 'E = ⟦1|2⟧·C·u_C² + ⟦1|2⟧·L·i²', 24, K.jaune)
    + ecrire(520, 430, 'R + r = 0 : E se conserve', 21, K.vert)
    + ecrire(40, 480, 'E_e et E_m varient avec la période ⟦T₀|2⟧', 19, K.blanc)
    + ecrire(40, 520, 'u_C extrême ⇒ i = 0 : tout dans le condensateur ; u_C = 0 ⇒ |i| max : tout dans la bobine', 18, K.blanc);
  return { repere: repere + grad, courbes, barres, bas };
})();

export const PHYS_CH8_RLC_CROQUIS_ENERGIE_ECHANGE: ScientificSchema = {
  id: 'phys_ch8_rlc_croquis_energie_echange',
  title: 'Croquis — L’échange d’énergie entre condensateur et bobine (LC idéal)',
  subject: 'physics',
  keywords: ['énergie totale', 'énergie électrique', 'énergie magnétique', 'E_e', 'E_m', 'échange d’énergie', 'conservation de l’énergie', '½ C u_C²', '½ L i²', 'circuit LC'],
  metadata: meta('Énergie du circuit',
    ['Exprimer E = ½·C·u_C² + ½·L·i²', 'Décrire l’échange entre condensateur et bobine', 'Savoir que E se conserve si R + r = 0'],
    ['montrer l’échange d’énergie dans le circuit LC', 'expliquer pourquoi l’énergie totale est constante'],
    ['Tracer E_e(t) et E_m(t) calculées', 'Tracer leur somme', 'Les réservoirs à 0, T₀/4, T₀/2', 'La formule de E']),
  category: 'graph', viewBox: '0 0 900 545',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: ecrire(450, 42, 'Circuit LC (R + r = 0) : l’énergie passe d’un réservoir à l’autre', 23, K.jaune, 'middle') },
    { id: 'repere', label: 'Repère', delay: 300, svgContent: S6.repere },
    { id: 'courbes', label: 'Énergies', delay: 800, svgContent: S6.courbes },
    { id: 'barres', label: 'Réservoirs', delay: 1400, svgContent: S6.barres },
    { id: 'bas', label: 'Formule', delay: 2000, svgContent: S6.bas },
  ],
  annotations: [
    { id: 'somme', x: 70, y: 100, width: 570, height: 40, label: 'Somme constante', description: 'E_e + E_m = ½·C·E² = 72 µJ à chaque instant : pas d’effet Joule.', color: K.E },
    { id: 'reservoirs', x: 680, y: 75, width: 200, height: 290, label: 'Réservoirs', description: 'À t = 0 tout est dans le condensateur, à T₀/4 tout dans la bobine, à T₀/2 de nouveau dans le condensateur (chargé à l’envers).', color: K.blanc },
  ],
  highlights: [{ id: 'quart', cx: 230, cy: 200, radius: 60, label: 'T₀/4 : toute l’énergie dans la bobine' }],
};

/* ════════════════════════════════════════════════════════════════════════════════════════════════════════
 * 7. C7 — L'amortissement : E diminue par paliers, dE/dt = −(R + r)·i², énergie perdue entre deux sommets
 * ════════════════════════════════════════════════════════════════════════════════════════════════════════ */
const S7 = (() => {
  const Rt = 20, x0 = 70, x1 = 590, tmax = 9.2, y0 = 330, k = 3.0;
  const X = (t: number) => x0 + (t / tmax) * (x1 - x0), Y = (v: number) => y0 - v * k;
  const E = (t: number) => Ee(t, Rt) + Em(t, Rt);
  const wp = Math.sqrt(W0 * W0 - (Rt / (2 * L0)) ** 2), T = 2 * Math.PI / wp * 1000;
  const repere = axes(x0, x1, y0, y0 - 235, y0 + 10, 't (ms)', 'énergie (µJ)', K.blanc)
    + ecrire(x0 - 8, Y(72) + 6, '72', 16, K.faible, 'end')
    + ligne(X(T), y0 - 4, X(T), y0 + 4, K.blanc, 2) + ecrire(X(T), y0 + 28, 'T', 17, K.faible, 'middle')
    + ligne(X(2 * T), y0 - 4, X(2 * T), y0 + 4, K.blanc, 2) + ecrire(X(2 * T), y0 + 28, '2T', 17, K.faible, 'middle');
  const courbes = courbe(chemin(t => Ee(t, Rt), 0, tmax, X, Y, 400), K.uC, 2.4) + courbe(chemin(t => Em(t, Rt), 0, tmax, X, Y, 400), K.i, 2.4)
    + courbe(chemin(E, 0, tmax, X, Y, 400), K.E, 3.6)
    + ecrire(X(7.0), Y(E(7.0)) - 14, 'E', 22, K.E, 'middle')
    + ecrire(X(T) - 4, Y(52), 'E_e', 19, K.uC, 'end') + ecrire(X(T / 4), Y(30), 'E_m', 19, K.i, 'middle');
  // ① palier (i = 0, sommet ou creux de u_C) et ② pente la plus forte (|i| max) : repérés sur E, expliqués à droite.
  const tp = T / 2, tq = T / 4;
  const pq = (E(tq + 1e-3) - E(tq - 1e-3)) / 2e-3, dq = 0.4;
  const lecture = point(X(tp), Y(E(tp))) + ligne(X(tp) - 34, Y(E(tp)), X(tp) + 34, Y(E(tp)), K.orange, 3.4)
    + ecrire(X(tp) + 6, Y(E(tp)) - 14, '1', 20, K.orange, 'middle')
    + point(X(tq), Y(E(tq))) + ligne(X(tq - dq), Y(E(tq) - pq * dq), X(tq + dq), Y(E(tq) + pq * dq), K.orange, 3.4)
    + ecrire(X(tq) + 10, Y(E(tq)) - 16, '2', 20, K.orange, 'middle')
    + ecrire(625, 255, '1  palier : i = 0', 18, K.orange) + ecrire(650, 292, '⟦dE|dt⟧ = 0', 18, K.orange)
    + ecrire(625, 335, '2  |i| max : E baisse', 18, K.orange) + ecrire(650, 362, 'le plus vite', 18, K.orange);
  // Deux sommets de u_C : t = 0 (6 V) et t = T (≈ 4 V).
  const E2 = Ee(T, Rt);
  const perte = point(X(0), Y(72), K.jaune) + point(X(T), Y(E2), K.jaune)
    + ligne(X(T) + 34, Y(72), X(T) + 34, Y(E2), K.vert, 3) + ligne(X(0) + 8, Y(72), X(T) + 44, Y(72), K.vert, 1.6, '5 5') + ligne(X(T), Y(E2), X(T) + 44, Y(E2), K.vert, 1.6, '5 5')
    + ecrire(X(T) + 44, (Y(72) + Y(E2)) / 2 + 6, '|ΔE|', 20, K.vert);
  const droite = ecrire(615, 110, '⟦dE|dt⟧ = −(R + r)·i² ≤ 0', 22, K.jaune)
    + ecrire(625, 160, 'R + r = 20 Ω', 19, K.blanc)
    + ecrire(625, 200, 'chaleur : effet Joule', 19, K.blanc);
  const bas = ecrire(40, 418, 'Aux sommets de u_C, i = 0 : E = ⟦1|2⟧·C·u_C². Sommets 6 V (t = 0) et ≈ 4 V (t = T) :', 19, K.blanc)
    + ecrire(40, 470, '|ΔE| = ⟦1|2⟧·C·(U₁² − U₂²) = ⟦1|2⟧ × 4·10⁻⁶ × (36 − 16) = 4·10⁻⁵ J', 21, K.vert)
    + ecrire(40, 520, '⚠ (U₁² − U₂²), pas (U₁ − U₂)² ; le carré efface le signe d’un creux négatif', 18, K.rose);
  return { repere, courbes, lecture, perte, droite, bas };
})();

export const PHYS_CH8_RLC_CROQUIS_ENERGIE_DISSIPEE: ScientificSchema = {
  id: 'phys_ch8_rlc_croquis_energie_dissipee',
  title: 'Croquis — L’amortissement : E diminue par paliers, dE/dt = −(R + r)·i²',
  subject: 'physics',
  keywords: ['amortissement', 'effet Joule', 'dE/dt = −(R + r) i²', 'énergie dissipée', 'énergie perdue entre deux sommets', 'énergie totale qui diminue', 'courbes E_e E_m E', 'pseudo-périodique énergie'],
  metadata: meta('Amortissement et effet Joule',
    ['Expliquer la décroissance de E par l’effet Joule', 'Lire paliers et pentes de E(t)', 'Calculer l’énergie perdue entre deux sommets'],
    ['montrer pourquoi l’énergie diminue par paliers', 'calculer l’énergie dissipée entre deux instants'],
    ['Tracer E_e, E_m, E calculées (R + r = 20 Ω)', 'Marquer un palier (i = 0) et la pente la plus forte', 'Mesurer |ΔE| entre deux sommets', 'Formule et piège']),
  category: 'graph', viewBox: '0 0 900 545',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: ecrire(450, 42, 'Avec une résistance, l’énergie totale E descend par paliers', 24, K.jaune, 'middle') },
    { id: 'repere', label: 'Repère', delay: 300, svgContent: S7.repere },
    { id: 'courbes', label: 'Énergies', delay: 800, svgContent: S7.courbes },
    { id: 'lecture', label: 'Paliers et pente', delay: 1400, svgContent: S7.lecture },
    { id: 'droite', label: 'dE/dt', delay: 1900, svgContent: S7.droite },
    { id: 'perte', label: '|ΔE|', delay: 2400, svgContent: S7.perte + S7.bas },
  ],
  annotations: [
    { id: 'palier', x: 610, y: 230, width: 285, height: 150, label: 'Palier', description: 'Quand i = 0 (sommet ou creux de u_C), dE/dt = −(R + r)·i² = 0 : E ne baisse pas à cet instant.', color: K.orange },
    { id: 'perte', x: 40, y: 380, width: 840, height: 140, label: 'Énergie perdue', description: '|ΔE| = ½·C·(U₁² − U₂²) entre deux sommets de u_C, dissipée en chaleur par effet Joule.', color: K.vert },
  ],
  highlights: [{ id: 'joule', cx: 760, cy: 115, radius: 90, label: 'dE/dt = −(R + r)·i² ≤ 0' }],
};
