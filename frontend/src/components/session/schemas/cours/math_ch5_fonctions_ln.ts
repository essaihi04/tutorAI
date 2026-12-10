/**
 * Croquis et schémas de la banque du tuteur pour le cours « math_ch5_fonctions_ln » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Toutes les courbes sont CALCULÉES à partir de la fonction (`chemin` échantillonne f et écrit le tracé SVG), jamais
 * dessinées à la main : près d'une asymptote verticale, la branche part vers l'infini et elle est coupée net au bord du
 * repère. Couleurs : celles du lexique des maths (courbe cyan, point jaune, tangente orange, asymptote en pointillés blancs,
 * + vert, − rouge/rose) ; titres jaunes, résultats verts, pièges roses (docs/lexique-visuel/README.md).
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, pencilDefs } from '../pencilPalette';

// ── Couleurs des rôles (Lexique.maths.ROLES, en teintes du crayon) ─────────────────────────────────────────────
const COURBE = P.observed;     // cyan
const COURBE2 = P.reference;   // violet (deuxième courbe)
const POINT = P.control;       // jaune
const TANGENTE = '#fb923c';    // orange de la craie
const PLUS = P.positive;       // vert
const MOINS = '#f87171';       // rouge de la craie (signe −)
const TITRE = P.control;       // titres jaunes
const PIEGE = P.alert;         // pièges roses

// ── Petites aides de dessin ──────────────────────────────────────────────────────────────────────────────────────
interface Repere { x0: number; y0: number; w: number; h: number; xmin: number; xmax: number; ymin: number; ymax: number }
const X = (G: Repere, x: number) => G.x0 + ((x - G.xmin) / (G.xmax - G.xmin)) * G.w;
const Y = (G: Repere, y: number) => G.y0 + G.h - ((y - G.ymin) / (G.ymax - G.ymin)) * G.h;
const r1 = (v: number) => Math.round(v * 10) / 10;

/**
 * Le tracé SVG de y = f(x) sur [a ; b], CALCULÉ point par point. `sing` : bornes où f part vers l'infini ('a', 'b' ou
 * 'ab') — l'échantillonnage s'y resserre (progression géométrique) ; la courbe est coupée exactement au bord du repère.
 */
function chemin(f: (x: number) => number, a: number, b: number, G: Repere, sing = '', n = 320): string {
  const xs: number[] = [];
  for (let i = 0; i <= n; i++) xs.push(a + ((b - a) * i) / n);
  const L = b - a;
  if (sing.includes('a')) for (let k = 1; k <= 80; k++) xs.push(a + L * Math.pow(10, -k / 10));
  if (sing.includes('b')) for (let k = 1; k <= 80; k++) xs.push(b - L * Math.pow(10, -k / 10));
  xs.sort((p, q) => p - q);
  const morceaux: string[][] = [];
  let cur: string[] = [];
  let prec: [number, number] | null = null;
  const pt = (x: number, y: number) => `${r1(X(G, x))} ${r1(Y(G, y))}`;
  const bord = (x1: number, y1: number, x2: number, y2: number) => {
    const yb = y2 > G.ymax ? G.ymax : G.ymin;
    const t = (yb - y1) / (y2 - y1);
    return pt(x1 + (x2 - x1) * t, yb);
  };
  for (const x of xs) {
    if (x < a || x > b) continue;
    let y = f(x);
    if (!Number.isFinite(y)) y = y > 0 ? 1e9 : -1e9;
    if (Number.isNaN(y)) { prec = null; continue; }
    const dedans = y >= G.ymin && y <= G.ymax;
    if (dedans) {
      if (!cur.length && prec) cur.push(bord(x, y, prec[0], prec[1]));
      cur.push(pt(x, y));
    } else if (cur.length && prec) {
      cur.push(bord(prec[0], prec[1], x, y));
      morceaux.push(cur); cur = [];
    }
    prec = [x, y];
  }
  if (cur.length) morceaux.push(cur);
  return morceaux.filter((m) => m.length > 1).map((m) => 'M' + m.join(' L')).join(' ');
}

/** Un texte au crayon. */
function t(x: number, y: number, s: string, taille = 20, couleur: string = P.ink, ancre = 'start'): string {
  return `<text x="${r1(x)}" y="${r1(y)}" font-size="${taille}" fill="${couleur}" font-family='${FONT}' text-anchor="${ancre}">${s}</text>`;
}

/** Largeur approximative d'un texte au crayon (la police du crayon fait ≈ 0,5 em par caractère). */
const largeur = (s: string, taille: number) => [...s.replace(/<[^>]+>/g, '')].length * taille * 0.42;

/** Une ligne faite de morceaux : du texte, ou une vraie fraction { n, d } (numérateur sur la barre, dénominateur dessous). */
type Morceau = string | { n: string; d: string };
function ligne(x: number, y: number, morceaux: Morceau[], taille = 20, couleur: string = P.ink, ancre: 'start' | 'middle' = 'start'): string {
  const tf = taille * 0.82;
  const w = (m: Morceau) => (typeof m === 'string' ? largeur(m, taille) : Math.max(largeur(m.n, tf), largeur(m.d, tf)) + taille * 0.5);
  const total = morceaux.reduce((s, m) => s + w(m), 0);
  let px = ancre === 'middle' ? x - total / 2 : x;
  let out = '';
  for (const m of morceaux) {
    if (typeof m === 'string') out += t(px, y, m.split(/(<[^>]+>)/).map((q) => (q.startsWith('<') ? q : q.replace(/ /g, '\u00a0'))).join(''), taille, couleur);
    else {
      const l = w(m), xc = px + l / 2, yb = y - taille * 0.32;
      out += t(xc, yb - tf * 0.3, m.n, tf, couleur, 'middle');
      out += `<line x1="${r1(px + taille * 0.12)}" y1="${r1(yb)}" x2="${r1(px + l - taille * 0.12)}" y2="${r1(yb)}" stroke="${couleur}" stroke-width="2"/>`;
      out += t(xc, yb + tf * 0.98, m.d, tf, couleur, 'middle');
    }
    px += w(m);
  }
  return out;
}

/** « lim » avec, dessous en petit, « x → a », puis la suite. */
function lim(x: number, y: number, sous: string, suite: Morceau[], taille = 20, couleur: string = P.ink): string {
  return t(x, y, 'lim', taille, couleur) + t(x + taille * 0.75, y + taille * 0.78, sous, taille * 0.62, couleur, 'middle')
    + ligne(x + taille * 1.7, y, suite, taille, couleur);
}

/** Le repère : deux axes fléchés, graduations et leurs nombres. */
function axes(G: Repere, prefixe: string, gx: [number, string][] = [], gy: [number, string][] = [], taille = 15): string {
  const ax = Math.min(Math.max(0, G.ymin), G.ymax), ay = Math.min(Math.max(0, G.xmin), G.xmax);
  const yA = Y(G, ax), xA = X(G, ay);
  let s = `<path d="M${G.x0 - 6} ${r1(yA)} L${G.x0 + G.w + 10} ${r1(yA)}" stroke="${P.muted}" stroke-width="2.2" marker-end="url(#${prefixe}-arrow)"/>`;
  s += `<path d="M${r1(xA)} ${G.y0 + G.h + 6} L${r1(xA)} ${G.y0 - 10}" stroke="${P.muted}" stroke-width="2.2" marker-end="url(#${prefixe}-arrow)"/>`;
  for (const [v, l] of gx) s += `<line x1="${r1(X(G, v))}" y1="${r1(yA - 4)}" x2="${r1(X(G, v))}" y2="${r1(yA + 4)}" stroke="${P.muted}" stroke-width="1.6"/>` + (l ? t(X(G, v), yA + taille + 5, l, taille, P.muted, 'middle') : '');
  for (const [v, l] of gy) s += `<line x1="${r1(xA - 4)}" y1="${r1(Y(G, v))}" x2="${r1(xA + 4)}" y2="${r1(Y(G, v))}" stroke="${P.muted}" stroke-width="1.6"/>` + (l ? t(xA - 8, Y(G, v) + 5, l, taille, P.muted, 'end') : '');
  return s;
}

const trace = (d: string, couleur: string, epaisseur = 4, tirets = '') =>
  `<path d="${d}" fill="none" stroke="${couleur}" stroke-width="${epaisseur}" stroke-linecap="round" stroke-linejoin="round"${tirets ? ` stroke-dasharray="${tirets}"` : ''}/>`;
const point = (G: Repere, x: number, y: number, couleur: string = POINT, plein = true) =>
  `<circle cx="${r1(X(G, x))}" cy="${r1(Y(G, y))}" r="6" fill="${plein ? couleur : '#0f2a22'}" stroke="${couleur}" stroke-width="2.5"/>`;
const asymptoteV = (G: Repere, x: number) =>
  `<line x1="${r1(X(G, x))}" y1="${G.y0 - 4}" x2="${r1(X(G, x))}" y2="${G.y0 + G.h}" stroke="${P.ink}" stroke-width="2.4" stroke-dasharray="9 7"/>`;
const asymptoteH = (G: Repere, y: number) =>
  `<line x1="${G.x0}" y1="${r1(Y(G, y))}" x2="${G.x0 + G.w}" y2="${r1(Y(G, y))}" stroke="${P.ink}" stroke-width="2.4" stroke-dasharray="9 7"/>`;
const cadre = (x: number, y: number, w: number, h: number, couleur: string, epaisseur = 2.5) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="none" stroke="${couleur}" stroke-width="${epaisseur}"/>`;
const segAxe = (G: Repere, a: number, b: number, couleur: string) =>
  `<line x1="${r1(X(G, a))}" y1="${r1(Y(G, 0))}" x2="${r1(X(G, b))}" y2="${r1(Y(G, 0))}" stroke="${couleur}" stroke-width="7" stroke-linecap="round" opacity="0.9"/>`;

const ln = Math.log;
const E = Math.E;
const DF = 'D<tspan baseline-shift="sub" font-size="70%">f</tspan>';
const META = { courseId: 'math_ch5_fonctions_ln', chapter: 'Fonctions logarithmiques', visualStyle: 'pencil' as const,
  resourceRole: 'teacher_sketch' as const, paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed' as const };

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 1. La courbe de référence de ln, tout ce qu'il faut y lire (K1, K5, K8)
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
const G1: Repere = { x0: 70, y0: 50, w: 520, h: 420, xmin: -0.6, xmax: 8.2, ymin: -3.2, ymax: 2.6 };

export const MATH_CH5_LN_CROQUIS_COURBE_REFERENCE: ScientificSchema = {
  id: 'math_ch5_ln_croquis_courbe_reference',
  title: 'Croquis — La courbe de ln : asymptote x = 0, ln 1 = 0, ln e = 1, tangente y = x − 1',
  subject: 'math',
  keywords: ['courbe de ln', 'logarithme népérien', 'asymptote verticale x = 0', 'ln 1 = 0', 'ln e = 1', 'nombre e', 'tangente y = x − 1', 'signe de ln x', 'ln croissante', 'branche parabolique'],
  metadata: { ...META, lesson: 'La fonction ln et sa courbe',
    learningObjectives: ['Lire sur la courbe ln 1 = 0, ln e = 1, le signe de ln x et la croissance', 'Relier les limites de ln à l’asymptote x = 0 et à la branche parabolique', 'Voir que la courbe reste sous sa tangente y = x − 1'],
    llmIntents: ['dessiner la courbe de ln', 'montrer l’asymptote verticale de ln', 'où ln est négatif', 'tangente de ln en 1'],
    drawingSteps: ['Tracer le repère', 'Tracer la courbe calculée de ln', 'Placer (1 ; 0) et (e ; 1)', 'Tracer la tangente y = x − 1', 'Colorier le signe sur l’axe', 'Écrire la fiche à droite'] },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'repere', label: 'Repère', delay: 0, svgContent: `${pencilDefs('ln1')}
      ${axes(G1, 'ln1', [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7']], [[-3, '−3'], [-2, '−2'], [-1, '−1'], [1, '1'], [2, '2']])}
      ${t(G1.x0 + G1.w + 6, Y(G1, 0) + 30, 'x', 18, P.muted)}${t(X(G1, 0) - 26, G1.y0 + 4, 'y', 18, P.muted)}` },
    { id: 'asymptote', label: 'Asymptote x = 0', delay: 350, svgContent: `${asymptoteV(G1, 0)}
      ${t(X(G1, 0) + 12, Y(G1, -2.85), 'asymptote x = 0', 18, P.ink)}` },
    { id: 'courbe', label: 'Courbe de ln (calculée)', delay: 700, svgContent: `${trace(chemin(ln, 0, 8.1, G1, 'a'), COURBE, 4.5)}
      ${t(X(G1, 7.2), Y(G1, ln(7.2)) + 34, 'ln', 24, COURBE)}` },
    { id: 'signe', label: 'Signe de ln x', delay: 1050, svgContent: `${segAxe(G1, 0.03, 1, MOINS)}${segAxe(G1, 1, 8.1, PLUS)}
      ${t(X(G1, 0.5), Y(G1, 0) - 14, 'ln x < 0', 17, MOINS, 'middle')}${t(X(G1, 5.6), Y(G1, 0) + 32, 'ln x > 0', 18, PLUS, 'middle')}` },
    { id: 'points', label: 'ln 1 = 0 et ln e = 1', delay: 1400, svgContent: `
      <line x1="${r1(X(G1, E))}" y1="${r1(Y(G1, 1))}" x2="${r1(X(G1, E))}" y2="${r1(Y(G1, 0))}" stroke="${POINT}" stroke-width="2" stroke-dasharray="5 5"/>
      <line x1="${r1(X(G1, 0))}" y1="${r1(Y(G1, 1))}" x2="${r1(X(G1, E))}" y2="${r1(Y(G1, 1))}" stroke="${POINT}" stroke-width="2" stroke-dasharray="5 5"/>
      ${point(G1, 1, 0)}${point(G1, E, 1)}
      ${t(X(G1, E), Y(G1, 0) + 24, 'e', 20, POINT, 'middle')}${t(X(G1, E) + 10, Y(G1, 1) - 14, '(e ; 1)', 18, POINT)}${t(X(G1, 1.1), Y(G1, 0) + 46, '(1 ; 0)', 18, POINT)}` },
    { id: 'tangente', label: 'Tangente y = x − 1', delay: 1750, svgContent: `${trace(chemin((x) => x - 1, -0.2, 3.6, G1), TANGENTE, 3, '12 7')}
      ${t(X(G1, 3.65) - 4, Y(G1, 2.5) + 6, 'y = x − 1', 18, TANGENTE, 'end')}` },
    { id: 'fiche', label: 'Ce qu’il faut lire', delay: 2100, svgContent: `
      ${t(620, 70, 'À lire sur la courbe', 22, TITRE)}
      ${t(620, 108, 'D = ]0 ; +∞[', 19)}
      ${t(620, 140, 'ln 1 = 0   ;   ln e = 1', 19, POINT)}
      ${t(620, 170, 'e ≈ 2,718', 19, POINT)}
      ${ligne(620, 212, ['(ln x)’ = ', { n: '1', d: 'x' }, ' > 0 : ln monte'], 19)}
      ${lim(620, 262, 'x→0⁺', ['ln x = −∞'], 19)}
      ${t(620, 302, '→ asymptote x = 0', 18, P.ink)}
      ${lim(620, 344, 'x→+∞', ['ln x = +∞'], 19)}
      ${t(620, 384, '→ branche parabolique (Ox)', 17, P.ink)}
      ${cadre(610, 408, 280, 46, PLUS)}${t(750, 439, 'ln x ≤ x − 1 (x > 0)', 19, PLUS, 'middle')}` },
  ],
  annotations: [
    { id: 'asym', x: X(G1, 0) - 20, y: G1.y0, width: 40, height: G1.h, label: 'Asymptote x = 0', description: 'Quand x tend vers 0 à droite, ln x tend vers −∞ : la courbe plonge le long de l’axe des ordonnées sans jamais le toucher.', color: P.ink },
    { id: 'points', x: X(G1, 0.8), y: Y(G1, 1.3), width: X(G1, 3.2) - X(G1, 0.8), height: Y(G1, -0.3) - Y(G1, 1.3), label: 'ln 1 = 0, ln e = 1', description: 'La courbe coupe l’axe des abscisses en 1 et atteint la hauteur 1 en e ≈ 2,718.', color: POINT },
    { id: 'tangente', x: X(G1, -0.2), y: Y(G1, 2.6), width: X(G1, 3.7) - X(G1, -0.2), height: Y(G1, -1.3) - Y(G1, 2.6), label: 'Tangente en 1', description: 'La tangente en (1 ; 0) a pour équation y = x − 1 ; la courbe reste en dessous : ln x ≤ x − 1.', color: TANGENTE },
  ],
  highlights: [{ id: 'e', cx: r1(X(G1, E)), cy: r1(Y(G1, 1)), radius: 40, label: 'ln e = 1' }],
};

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 2. Les six limites de base, chacune avec sa courbe calculée (K5)
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
const PW = 290, PH = 250;
const panneau = (i: number) => ({ px: 8 + (i % 3) * (PW + 7), py: 6 + Math.floor(i / 3) * (PH + 8) });
const mini = (i: number, b: Omit<Repere, 'x0' | 'y0' | 'w' | 'h'>): Repere => {
  const { px, py } = panneau(i);
  return { x0: px + 26, y0: py + 92, w: PW - 50, h: PH - 112, ...b };
};
const L1 = mini(0, { xmin: 0, xmax: 12, ymin: -2, ymax: 3 });
const L2 = mini(1, { xmin: -0.15, xmax: 2.2, ymin: -4.2, ymax: 1.2 });
const L3 = mini(2, { xmin: 0, xmax: 24, ymin: -0.8, ymax: 0.6 });
const L4 = mini(3, { xmin: -0.08, xmax: 1.5, ymin: -0.5, ymax: 0.75 });
const L5 = mini(4, { xmin: -0.9, xmax: 3.2, ymin: 0, ymax: 2.4 });
const L6 = mini(5, { xmin: 0, xmax: 4.2, ymin: 0, ymax: 2.4 });
const contour = (i: number, couleur: string) => { const { px, py } = panneau(i); return `<rect x="${px}" y="${py}" width="${PW}" height="${PH}" rx="16" fill="none" stroke="${couleur}" stroke-width="2" opacity="0.55"/>`; };
const formule = (i: number, sous: string, suite: Morceau[], couleur: string) => { const { px, py } = panneau(i); return lim(px + 18, py + 40, sous, suite, 21, couleur); };

export const MATH_CH5_LN_CROQUIS_SIX_LIMITES: ScientificSchema = {
  id: 'math_ch5_ln_croquis_six_limites',
  title: 'Croquis — Les six limites de base de ln, chacune sur sa courbe',
  subject: 'math',
  keywords: ['limites de ln', 'limite ln x en 0', 'limite ln x en plus infini', 'ln x sur x tend vers 0', 'x ln x tend vers 0', 'ln(1+x)/x tend vers 1', 'croissances comparées', 'asymptote verticale', 'nombre dérivé', 'formes indéterminées ln'],
  metadata: { ...META, lesson: 'Les limites logarithmiques de base',
    learningObjectives: ['Associer chaque limite de base à ce que fait la courbe', 'Retenir que x l’emporte sur ln x (croissances comparées)', 'Reconnaître les deux limites qui sont un nombre dérivé'],
    llmIntents: ['rappeler les limites de ln', 'montrer que ln x sur x tend vers 0', 'montrer x ln x en 0', 'limite ln(1+x)/x'],
    drawingSteps: ['Six cadres', 'Dans chaque cadre : la limite écrite, un petit repère, la courbe calculée', 'Marquer ce vers quoi la courbe tend (asymptote, point creux)'] },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'infinis', label: 'ln en +∞ et en 0⁺', delay: 0, svgContent: `${pencilDefs('ln2')}
      ${contour(0, COURBE)}${formule(0, 'x→+∞', ['ln x = +∞'], P.ink)}
      ${axes(L1, 'ln2', [[1, '1'], [5, '5'], [10, '10']], [[1, '1'], [2, '2']], 13)}
      ${trace(chemin(ln, 0, 11.8, L1, 'a'), COURBE, 3.5)}
      ${t(X(L1, 6), Y(L1, 2.6), 'lentement', 15, P.muted, 'middle')}
      ${contour(1, COURBE)}${formule(1, 'x→0⁺', ['ln x = −∞'], P.ink)}
      ${axes(L2, 'ln2', [[1, '1'], [2, '2']], [[-4, '−4'], [-2, '−2']], 13)}
      ${asymptoteV(L2, 0)}${trace(chemin(ln, 0, 2.15, L2, 'a'), COURBE, 3.5)}
      ${t(X(L2, 0.12), Y(L2, -3.7), 'asymptote x = 0', 15, P.ink)}` },
    { id: 'comparees', label: 'Croissances comparées', delay: 500, svgContent: `
      ${contour(2, PLUS)}${formule(2, 'x→+∞', [{ n: 'ln x', d: 'x' }, ' = 0'], PLUS)}
      ${axes(L3, 'ln2', [[10, '10'], [20, '20']], [[0.5, '0,5']], 13)}
      ${asymptoteH(L3, 0)}${trace(chemin((x) => ln(x) / x, 0, 23.8, L3, 'a'), COURBE, 3.5)}
      ${t(X(L3, 12), Y(L3, -0.5), 'x l’emporte sur ln x', 15, PLUS, 'middle')}
      ${contour(3, PLUS)}${formule(3, 'x→0⁺', ['x ln x = 0'], PLUS)}
      ${axes(L4, 'ln2', [[1, '1']], [[0.5, '0,5']], 13)}
      ${trace(chemin((x) => x * ln(x), 0.0005, 1.48, L4), COURBE, 3.5)}${point(L4, 0, 0, PLUS, false)}
      ${t(X(L4, 0.75), Y(L4, 0.5), 'elle arrive en O', 15, PLUS, 'middle')}` },
    { id: 'derives', label: 'Deux nombres dérivés', delay: 1000, svgContent: `
      ${contour(4, POINT)}${formule(4, 'x→0', [{ n: 'ln(1 + x)', d: 'x' }, ' = 1'], POINT)}
      ${axes(L5, 'ln2', [[1, '1'], [2, '2'], [3, '3']], [[1, '1'], [2, '2']], 13)}
      ${trace(chemin((x) => ln(1 + x) / x, -0.88, 3.15, L5), COURBE, 3.5)}${point(L5, 0, 1, POINT, false)}
      ${t(X(L5, 0.15), Y(L5, 1) - 14, 'trou en (0 ; 1)', 15, POINT)}
      ${contour(5, POINT)}${formule(5, 'x→1', [{ n: 'ln x', d: 'x − 1' }, ' = 1'], POINT)}
      ${axes(L6, 'ln2', [[1, '1'], [2, '2'], [3, '3'], [4, '4']], [[1, '1'], [2, '2']], 13)}
      ${trace(chemin((x) => ln(x) / (x - 1), 0.03, 4.15, L6), COURBE, 3.5)}${point(L6, 1, 1, POINT, false)}
      ${t(X(L6, 1.2), Y(L6, 1) - 16, 'trou en (1 ; 1) : ln’(1) = 1', 15, POINT)}` },
  ],
  annotations: [
    { id: 'infinis', x: 8, y: 6, width: 2 * PW + 7, height: PH, label: 'ln en +∞ et en 0⁺', description: 'ln x → +∞ en +∞ (lentement, branche parabolique) ; ln x → −∞ en 0⁺ : asymptote verticale x = 0.', color: COURBE },
    { id: 'comparees', x: 8 + 2 * (PW + 7), y: 6, width: PW, height: 2 * PH + 8, label: 'Croissances comparées', description: 'x l’emporte sur ln x : (ln x)/x → 0 en +∞ et x ln x → 0 en 0⁺ ; plus généralement (ln x)/xⁿ → 0 et xⁿ ln x → 0.', color: PLUS },
    { id: 'derives', x: 8, y: PH + 14, width: 2 * PW + 7, height: PH, label: 'Deux nombres dérivés', description: 'ln(1 + x)/x → 1 en 0 et (ln x)/(x − 1) → 1 en 1 : c’est ln’(1) = 1 ; la fonction n’est pas définie au point, la courbe y a un trou.', color: POINT },
  ],
  highlights: [{ id: 'comparees', cx: 8 + 2 * (PW + 7) + PW / 2, cy: 6 + PH / 2, radius: 130, label: 'x l’emporte sur ln x' }],
};

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 3. Les règles de calcul et les pièges, vérifiés en nombres (K3)
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
export const MATH_CH5_LN_CROQUIS_REGLES_PIEGES: ScientificSchema = {
  id: 'math_ch5_ln_croquis_regles_pieges',
  title: 'Croquis — Les règles de ln et les pièges qui coûtent des points',
  subject: 'math',
  keywords: ['propriétés algébriques de ln', 'ln(ab) = ln a + ln b', 'ln du quotient', 'ln de la puissance', 'ln racine', 'ln(a + b) piège', 'ln(x²) = 2 ln|x|', 'simplifier une expression avec ln', 'erreurs fréquentes ln'],
  metadata: { ...META, lesson: 'Les propriétés algébriques de ln',
    learningObjectives: ['Appliquer les règles ln(ab), ln(a/b), ln(aⁿ), ln √a avec a, b > 0', 'Refuser les fausses règles : ln(a + b), ln a × ln b, (ln a)/(ln b)', 'Écrire ln(x²) = 2 ln|x|'],
    llmIntents: ['rappeler les règles de calcul de ln', 'erreur ln de la somme', 'simplifier ln 12', 'pourquoi ln(x²) = 2 ln|x|'],
    drawingSteps: ['Colonne verte des règles', 'Colonne rose des pièges, chacun vérifié avec des nombres', 'Un exemple de simplification en bas'] },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'regles', label: 'Les règles (a > 0, b > 0)', delay: 0, svgContent: `
      ${cadre(14, 14, 420, 386, PLUS)}
      ${t(224, 50, 'Les règles   (a > 0, b > 0)', 22, TITRE, 'middle')}
      ${t(36, 98, 'ln(ab) = ln a + ln b', 21, PLUS)}
      ${ligne(36, 152, ['ln ', { n: '1', d: 'a' }, ' = −ln a'], 21, PLUS)}
      ${ligne(36, 214, ['ln ', { n: 'a', d: 'b' }, ' = ln a − ln b'], 21, PLUS)}
      ${t(36, 266, 'ln(aⁿ) = n ln a   (n ∈ ℤ)', 21, PLUS)}
      ${ligne(36, 318, ['ln √a = ', { n: '1', d: '2' }, ' ln a'], 21, PLUS)}
      ${t(36, 372, 'ln(eʳ) = r   ;   ln 1 = 0', 21, PLUS)}` },
    { id: 'pieges', label: 'Les pièges', delay: 600, svgContent: `
      ${cadre(452, 14, 434, 386, PIEGE)}
      ${t(669, 50, '⚠ Les pièges', 22, PIEGE, 'middle')}
      ${t(472, 96, 'ln(a + b) ≠ ln a + ln b', 21, PIEGE)}
      ${t(492, 124, 'ln(2 + 3) = ln 5 ≈ 1,61', 17, P.ink)}
      ${t(492, 148, 'ln 2 + ln 3 = ln 6 ≈ 1,79', 17, P.ink)}
      ${t(472, 190, 'ln a × ln b ≠ ln(ab)', 21, PIEGE)}
      ${ligne(472, 240, [{ n: 'ln a', d: 'ln b' }, ' ≠ ln ', { n: 'a', d: 'b' }], 21, PIEGE)}
      ${t(472, 292, 'ln(x²) = 2 ln|x|   (x ≠ 0)', 21, PIEGE)}
      ${t(492, 318, 'pas 2 ln x : x peut être négatif', 17, P.ink)}
      ${t(472, 364, 'ln 0 et ln(−2) n’existent pas', 21, PIEGE)}` },
    { id: 'exemple', label: 'Exemple : simplifier', delay: 1200, svgContent: `
      ${t(30, 448, 'Simplifier : d’abord les nombres premiers', 20, TITRE)}
      ${t(30, 490, 'ln 12 = ln(2² × 3) = 2 ln 2 + ln 3', 22, PLUS)}
      ${ligne(500, 490, ['ln ', { n: '8', d: '9' }, ' = 3 ln 2 − 2 ln 3'], 22, PLUS)}` },
  ],
  annotations: [
    { id: 'regles', x: 14, y: 14, width: 420, height: 386, label: 'Règles', description: 'Valables seulement pour a > 0 et b > 0 : ln transforme un produit en somme, un quotient en différence, une puissance en facteur.', color: PLUS },
    { id: 'pieges', x: 452, y: 14, width: 434, height: 386, label: 'Pièges', description: 'ln ne casse ni les sommes, ni les produits de ln ; ln(x²) = 2 ln|x| car x² existe aussi pour x < 0.', color: PIEGE },
  ],
  highlights: [{ id: 'somme', cx: 600, cy: 120, radius: 70, label: 'ln(a + b) ≠ ln a + ln b' }],
};

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 4. Dériver ln u ⇄ primitive de u’/u (K6, K7)
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
export const MATH_CH5_LN_CROQUIS_DERIVEE_PRIMITIVE: ScientificSchema = {
  id: 'math_ch5_ln_croquis_derivee_primitive',
  title: 'Croquis — (ln u)’ = u’/u, et à l’envers : la primitive de u’/u est ln|u|',
  subject: 'math',
  keywords: ['dérivée de ln u', 'u prime sur u', 'primitive de u’/u', 'ln valeur absolue de u', 'faire apparaître u’', 'dérivée ln(x² + 1)', 'primitive 1/(x − 3)', 'dériver une fonction avec ln'],
  metadata: { ...META, lesson: 'Dérivée de ln u et primitives de u’/u',
    learningObjectives: ['Dériver ln(u(x)) en u’(x)/u(x) quand u > 0', 'Reconnaître u’/u et donner la primitive ln|u|', 'Faire apparaître u’ avec un coefficient ; écrire ln(3 − x) quand u < 0'],
    llmIntents: ['dériver ln u', 'primitive de u’ sur u', 'primitive de x/(x² + 1)', 'quand mettre une valeur absolue'],
    drawingSteps: ['Deux cadres ln u et u’/u', 'Flèche « dériver » vers la droite, flèche « primitive » vers la gauche', 'Trois exemples et le piège de la valeur absolue'] },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'aller_retour', label: 'Dériver ⇄ primitive', delay: 0, svgContent: `${pencilDefs('ln4')}
      ${cadre(70, 40, 230, 92, COURBE)}${t(185, 100, 'ln u', 34, COURBE, 'middle')}
      ${cadre(600, 30, 230, 112, COURBE2)}${ligne(715, 104, [{ n: 'u’', d: 'u' }], 38, COURBE2, 'middle')}
      <path d="M318 66 L582 66" stroke="${PLUS}" stroke-width="3.5" marker-end="url(#ln4-green-arrow)"/>
      ${t(450, 54, 'dériver   (u > 0)', 19, PLUS, 'middle')}
      <path d="M582 112 L318 112" stroke="${POINT}" stroke-width="3.5" marker-end="url(#ln4-arrow)"/>
      ${t(450, 142, 'primitive : ln|u| + C   (u ≠ 0)', 19, POINT, 'middle')}` },
    { id: 'exemples', label: 'Exemples', delay: 600, svgContent: `
      ${t(30, 196, 'Dériver', 21, TITRE)}
      ${ligne(30, 244, ['f(x) = ln(x² + 1)  ⇒  f’(x) = ', { n: '2x', d: 'x² + 1' }], 20, PLUS)}
      ${t(30, 296, 'Reconnaître u’/u', 21, TITRE)}
      ${ligne(30, 348, [{ n: '2x − 1', d: 'x² − x + 3' }, '  a pour primitive  ln(x² − x + 3)'], 20, PLUS)}
      ${t(30, 400, 'Faire apparaître u’', 21, TITRE)}
      ${ligne(30, 452, [{ n: 'x', d: 'x² + 1' }, ' = ', { n: '1', d: '2' }, ' × ', { n: '2x', d: 'x² + 1' }, '  ⇒  ', { n: '1', d: '2' }, ' ln(x² + 1)'], 20, PLUS)}` },
    { id: 'piege', label: 'Le piège de la valeur absolue', delay: 1200, svgContent: `
      ${cadre(560, 300, 326, 196, PIEGE)}
      ${t(723, 334, '⚠ si u < 0', 21, PIEGE, 'middle')}
      ${ligne(580, 384, [{ n: '1', d: 'x − 3' }, '  sur  ]−∞ ; 3['], 20, P.ink)}
      ${t(580, 428, '→ ln|x − 3| = ln(3 − x)', 20, PIEGE)}
      ${t(580, 466, 'jamais ln(x − 3) ici', 19, PIEGE)}` },
  ],
  annotations: [
    { id: 'aller', x: 60, y: 30, width: 780, height: 125, label: 'Aller-retour', description: 'Dériver ln u donne u’/u (u > 0) ; une primitive de u’/u est ln|u| sur un intervalle où u ne s’annule pas.', color: PLUS },
    { id: 'piege', x: 560, y: 300, width: 326, height: 196, label: 'Valeur absolue', description: 'Si u < 0 sur l’intervalle, ln u n’existe pas : la primitive est ln|u| = ln(−u).', color: PIEGE },
  ],
  highlights: [{ id: 'coef', cx: 250, cy: 440, radius: 90, label: 'faire apparaître u’' }],
};

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 5. Le domaine : ce que je vois → la condition, puis un tableau de signe (K2)
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
export const MATH_CH5_LN_CROQUIS_DOMAINE: ScientificSchema = {
  id: 'math_ch5_ln_croquis_domaine',
  title: 'Croquis — Ensemble de définition avec ln : la condition, puis le tableau de signe',
  subject: 'math',
  keywords: ['ensemble de définition ln', 'domaine de définition', 'u(x) > 0', 'ln valeur absolue u différent de 0', 'ln x différent de 0', 'tableau de signe quotient', 'D_f avec ln', 'condition d’existence'],
  metadata: { ...META, lesson: 'Ensemble de définition d’une fonction comportant ln',
    learningObjectives: ['Écrire la condition imposée par chaque écriture (ln u, ln|u|, 1/ln x, √(ln x))', 'Résoudre u(x) > 0 par un tableau de signe', 'Exclure les valeurs interdites (double barre) et les zéros de u'],
    llmIntents: ['trouver le domaine d’une fonction avec ln', 'domaine de ln((x − 1)/(x + 2))', 'condition pour ln', 'domaine ln valeur absolue'],
    drawingSteps: ['Tableau des conditions à gauche', 'Exemple f(x) = ln((x − 1)/(x + 2))', 'Tableau de signe', 'D_f en vert'] },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'conditions', label: 'Ce que je vois → la condition', delay: 0, svgContent: `
      ${t(24, 40, 'Je vois…', 22, TITRE)}${t(250, 40, 'Je pose…', 22, TITRE)}
      <line x1="20" y1="54" x2="410" y2="54" stroke="${P.muted}" stroke-width="2"/>
      ${t(24, 92, 'ln(u(x))', 21, COURBE)}${t(250, 92, 'u(x) > 0', 21, PLUS)}
      ${t(24, 140, 'ln|u(x)|', 21, COURBE)}${t(250, 140, 'u(x) ≠ 0', 21, PLUS)}
      ${ligne(24, 196, [{ n: '…', d: 'ln x' }], 21, COURBE)}${t(250, 190, 'x > 0 et x ≠ 1', 21, PLUS)}
      ${t(24, 248, '√(ln x)', 21, COURBE)}${t(250, 248, 'x ≥ 1', 21, PLUS)}
      ${ligne(24, 304, [{ n: 'ln x', d: 'v(x)' }], 21, COURBE)}${t(250, 298, 'x > 0 et v(x) ≠ 0', 21, PLUS)}
      ${cadre(14, 340, 400, 76, PIEGE)}
      ${t(30, 372, '⚠ ln 0 n’existe pas : u(x) > 0', 19, PIEGE)}
      ${t(30, 402, 'strictement, jamais u(x) ≥ 0', 19, PIEGE)}` },
    { id: 'exemple', label: 'Exemple : tableau de signe', delay: 600, svgContent: `
      ${ligne(440, 44, ['f(x) = ln ', { n: 'x − 1', d: 'x + 2' }], 22, TITRE)}
      ${ligne(440, 112, ['x ∈ ' + DF + ' ⇔ ', { n: 'x − 1', d: 'x + 2' }, ' > 0'], 20)}
      <line x1="440" y1="170" x2="886" y2="170" stroke="${P.ink}" stroke-width="2"/>
      <line x1="440" y1="214" x2="886" y2="214" stroke="${P.ink}" stroke-width="1.6"/>
      <line x1="440" y1="258" x2="886" y2="258" stroke="${P.ink}" stroke-width="1.6"/>
      <line x1="540" y1="134" x2="540" y2="312" stroke="${P.ink}" stroke-width="2"/>
      ${t(490, 160, 'x', 20, P.ink, 'middle')}${t(570, 160, '−∞', 19, P.ink, 'middle')}${t(660, 160, '−2', 19, P.ink, 'middle')}${t(760, 160, '1', 19, P.ink, 'middle')}${t(860, 160, '+∞', 19, P.ink, 'middle')}
      ${t(490, 202, 'x − 1', 19, P.ink, 'middle')}${t(612, 202, '−', 22, MOINS, 'middle')}${t(712, 202, '−', 22, MOINS, 'middle')}${t(760, 202, '0', 19, P.ink, 'middle')}${t(816, 202, '+', 22, PLUS, 'middle')}
      ${t(490, 246, 'x + 2', 19, P.ink, 'middle')}${t(612, 246, '−', 22, MOINS, 'middle')}${t(660, 246, '0', 19, P.ink, 'middle')}${t(712, 246, '+', 22, PLUS, 'middle')}${t(816, 246, '+', 22, PLUS, 'middle')}
      ${ligne(490, 298, [{ n: 'x − 1', d: 'x + 2' }], 16, COURBE, 'middle')}${t(612, 294, '+', 22, PLUS, 'middle')}${t(712, 294, '−', 22, MOINS, 'middle')}${t(760, 294, '0', 19, P.ink, 'middle')}${t(816, 294, '+', 22, PLUS, 'middle')}
      <line x1="656" y1="258" x2="656" y2="312" stroke="${P.ink}" stroke-width="1.6"/><line x1="664" y1="258" x2="664" y2="312" stroke="${P.ink}" stroke-width="1.6"/>` },
    { id: 'resultat', label: 'D_f', delay: 1200, svgContent: `
      ${t(440, 350, 'garder les « + » : −2 interdit, 1 exclu', 18, P.ink)}
      ${cadre(434, 372, 452, 56, PLUS)}${t(660, 410, DF + ' = ]−∞ ; −2[ ∪ ]1 ; +∞[', 23, PLUS, 'middle')}` },
  ],
  annotations: [
    { id: 'conditions', x: 14, y: 14, width: 404, height: 410, label: 'Conditions', description: 'Chaque ln impose u(x) > 0 (u(x) ≠ 0 avec une valeur absolue) ; un dénominateur impose ≠ 0 ; une racine impose ≥ 0.', color: PLUS },
    { id: 'tableau', x: 434, y: 130, width: 456, height: 190, label: 'Tableau de signe', description: 'Le signe d’un quotient se lit colonne par colonne ; la double barre marque la valeur interdite −2.', color: COURBE },
  ],
  highlights: [{ id: 'df', cx: 660, cy: 400, radius: 120, label: 'D_f' }],
};

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 6. Résoudre une équation ou une inéquation avec ln : domaine, transformer, trier (K4)
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
export const MATH_CH5_LN_CROQUIS_EQUATION_METHODE: ScientificSchema = {
  id: 'math_ch5_ln_croquis_equation_methode',
  title: 'Croquis — Équation et inéquation avec ln : domaine, transformer, trier les solutions',
  subject: 'math',
  keywords: ['équation avec ln', 'inéquation avec ln', 'ln a = ln b', 'ln a < ln b', 'conditions d’existence', 'solution à rejeter', 'ln(x − 1) + ln(x + 1) = ln 3', 'résoudre ln', 'méthode équation logarithmique'],
  metadata: { ...META, lesson: 'Équations et inéquations logarithmiques',
    learningObjectives: ['Poser le domaine AVANT de transformer', 'Utiliser ln a = ln b ⇔ a = b et ln a < ln b ⇔ a < b pour a, b > 0', 'Rejeter une solution hors du domaine'],
    llmIntents: ['résoudre une équation avec ln', 'pourquoi rejeter une solution', 'inéquation ln(2x − 1) < 0', 'méthode équation logarithmique'],
    drawingSteps: ['Trois étapes numérotées', 'Exemple d’équation avec une solution rejetée', 'Exemple d’inéquation où ln garde le sens'] },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'etapes', label: 'Trois étapes', delay: 0, svgContent: `
      ${cadre(14, 12, 278, 70, COURBE)}${t(153, 56, '① le domaine', 23, COURBE, 'middle')}
      ${cadre(311, 12, 278, 70, POINT)}${t(450, 56, '② transformer', 23, POINT, 'middle')}
      ${cadre(608, 12, 278, 70, PLUS)}${t(747, 56, '③ trier', 23, PLUS, 'middle')}` },
    { id: 'equation', label: 'Équation', delay: 500, svgContent: `
      ${t(24, 126, 'ln(x − 1) + ln(x + 1) = ln 3', 22, TITRE)}
      ${t(24, 168, '①  x − 1 > 0 et x + 1 > 0  ⇔  x > 1', 20, COURBE)}
      ${t(24, 208, '②  ln((x − 1)(x + 1)) = ln 3  ⇔  x² − 1 = 3', 20, POINT)}
      ${t(70, 244, 'x² = 4  ⇔  x = 2  ou  x = −2', 20, POINT)}
      ${t(24, 284, '③  2 > 1 : gardé', 20, PLUS)}${t(250, 284, '−2 ≤ 1 : rejeté ✗', 20, PIEGE)}
      ${cadre(560, 250, 160, 50, PLUS)}${t(640, 284, 'S = {2}', 23, PLUS, 'middle')}` },
    { id: 'inequation', label: 'Inéquation', delay: 1100, svgContent: `
      ${t(24, 346, 'ln(2x − 1) < 0', 22, TITRE)}
      ${t(24, 386, '①  2x − 1 > 0  ⇔  x > ½', 20, COURBE)}
      ${t(24, 426, '②  ln(2x − 1) < ln 1  ⇔  2x − 1 < 1  ⇔  x < 1', 20, POINT)}
      ${t(70, 456, '(ln est croissante : le sens est gardé)', 17, P.ink)}
      ${cadre(560, 438, 230, 50, PLUS)}${t(675, 472, 'S = ]½ ; 1[', 23, PLUS, 'middle')}
      ${t(24, 496, '③  intersection avec le domaine', 20, PLUS)}
      ${cadre(620, 320, 266, 96, PIEGE)}${t(753, 352, '⚠ sans l’étape ①,', 19, PIEGE, 'middle')}${t(753, 380, 'on garde −2 ou', 19, PIEGE, 'middle')}${t(753, 406, 'on oublie x > ½', 19, PIEGE, 'middle')}` },
  ],
  annotations: [
    { id: 'equation', x: 14, y: 100, width: 720, height: 200, label: 'Équation', description: 'Domaine x > 1, puis ln a = ln b ⇔ a = b ; la solution −2 n’est pas dans le domaine : rejetée.', color: POINT },
    { id: 'inequation', x: 14, y: 320, width: 780, height: 190, label: 'Inéquation', description: 'ln garde le sens car elle est croissante ; on croise avec le domaine x > ½.', color: COURBE },
  ],
  highlights: [{ id: 'rejet', cx: 340, cy: 278, radius: 80, label: 'solution rejetée' }],
};

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 7. Le logarithme décimal : log = ln / ln 10, log 10 = 1, le pH (K9)
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
const G7: Repere = { x0: 50, y0: 60, w: 470, h: 400, xmin: -0.5, xmax: 12, ymin: -2.2, ymax: 2.8 };

export const MATH_CH5_LN_CROQUIS_LOG_DECIMAL: ScientificSchema = {
  id: 'math_ch5_ln_croquis_log_decimal',
  title: 'Croquis — Le logarithme décimal : log x = ln x / ln 10, log 10 = 1, 10ˣ = a',
  subject: 'math',
  keywords: ['logarithme décimal', 'log', 'log x = ln x / ln 10', 'log 10 = 1', '10 puissance x = a', 'pH = −log', 'courbe de log', 'équation 10^x'],
  metadata: { ...META, lesson: 'Le logarithme décimal',
    learningObjectives: ['Définir log x = ln x / ln 10 et connaître log 1 = 0, log 10 = 1, log(10ⁿ) = n', 'Résoudre 10ˣ = a ⇔ x = log a (a > 0)', 'Relier au pH en physique-chimie'],
    llmIntents: ['c’est quoi log', 'différence entre ln et log', 'résoudre 10^x = a', 'pH et log'],
    drawingSteps: ['Repère', 'Courbes calculées de ln et de log', 'Points (1 ; 0), (e ; 1), (10 ; 1)', 'Fiche à droite'] },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'repere', label: 'Repère', delay: 0, svgContent: `${pencilDefs('ln7')}
      ${axes(G7, 'ln7', [[1, '1'], [5, '5'], [10, '10']], [[-2, '−2'], [-1, '−1'], [1, '1'], [2, '2']])}` },
    { id: 'courbes', label: 'ln et log (calculées)', delay: 400, svgContent: `
      ${trace(chemin(ln, 0, 11.9, G7, 'a'), COURBE, 4)}${t(X(G7, 11), Y(G7, ln(11)) - 14, 'ln', 22, COURBE, 'middle')}
      ${trace(chemin(Math.log10, 0, 11.9, G7, 'a'), COURBE2, 4)}${t(X(G7, 11), Y(G7, Math.log10(11)) + 30, 'log', 22, COURBE2, 'middle')}` },
    { id: 'points', label: 'Points remarquables', delay: 800, svgContent: `
      <line x1="${r1(X(G7, 0))}" y1="${r1(Y(G7, 1))}" x2="${r1(X(G7, 10))}" y2="${r1(Y(G7, 1))}" stroke="${POINT}" stroke-width="2" stroke-dasharray="5 5"/>
      <line x1="${r1(X(G7, 10))}" y1="${r1(Y(G7, 1))}" x2="${r1(X(G7, 10))}" y2="${r1(Y(G7, 0))}" stroke="${POINT}" stroke-width="2" stroke-dasharray="5 5"/>
      ${point(G7, 1, 0)}${point(G7, E, 1)}${point(G7, 10, 1)}
      ${t(X(G7, E), Y(G7, 1) - 14, 'ln e = 1', 18, COURBE, 'middle')}${t(X(G7, 10), Y(G7, 1) - 14, 'log 10 = 1', 18, COURBE2, 'middle')}
      ${t(X(G7, 1) + 8, Y(G7, 0) + 26, '(1 ; 0)', 17, POINT)}` },
    { id: 'fiche', label: 'À retenir', delay: 1200, svgContent: `
      ${t(560, 70, 'Le logarithme décimal', 22, TITRE)}
      ${ligne(560, 124, ['log x = ', { n: 'ln x', d: 'ln 10' }, '   (x > 0)'], 21, COURBE2)}
      ${t(560, 176, 'log 1 = 0  ;  log 10 = 1', 20)}
      ${t(560, 210, 'log(10ⁿ) = n', 20)}
      ${t(560, 244, 'mêmes règles que ln', 18, P.muted)}
      ${cadre(552, 266, 334, 56, PLUS)}${t(719, 302, '10ˣ = a  ⇔  x = log a   (a > 0)', 20, PLUS, 'middle')}
      ${t(560, 360, 'exemple : 10ˣ = 1000 ⇔ x = 3', 19)}
      ${t(560, 410, 'En chimie :', 20, TITRE)}
      ${t(560, 444, 'pH = −log[H₃O⁺]', 20)}
      ${t(560, 478, '[H₃O⁺] = 10⁻ᵖᴴ mol/L', 20)}` },
  ],
  annotations: [
    { id: 'courbes', x: 50, y: 60, width: 470, height: 400, label: 'ln et log', description: 'log x = ln x / ln 10 : la même forme que ln, aplatie (ln 10 ≈ 2,3) ; les deux passent par (1 ; 0).', color: COURBE2 },
    { id: 'fiche', x: 552, y: 40, width: 336, height: 450, label: 'À retenir', description: 'log 10 = 1, log(10ⁿ) = n ; 10ˣ = a ⇔ x = log a ; pH = −log[H₃O⁺].', color: PLUS },
  ],
  highlights: [{ id: 'log10', cx: r1(X(G7, 10)), cy: r1(Y(G7, 1)), radius: 40, label: 'log 10 = 1' }],
};
