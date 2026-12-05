/**
 * Croquis et schémas de la banque du tuteur pour le cours « math_ch2_derivation_etude_fonctions » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Toutes les courbes, tangentes et demi-tangentes sont CALCULÉES (`chemin` échantillonne f et coupe au bord du cadre ;
 * `tangente` part de f et f′). Une asymptote verticale est une vraie branche qui part vers l'infini, jamais un pic.
 * Charte : titres jaunes, résultats verts, pièges roses ; courbe cyan, point jaune, tangente orange, asymptote en pointillé
 * blanc (Lexique.maths.ROLES). Les outils de dessin sont repris de cours/math_ch1_limites_continuite.ts (copie locale).
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, BAC_PENCIL_PALETTE_ID, pencilDefs } from '../pencilPalette';

// ── Outils de dessin calculé ────────────────────────────────────────────────────────────────────────────────────────
type Fn = (x: number) => number;
interface Cadre { x0: number; y0: number; w: number; h: number; xmin: number; xmax: number; ymin: number; ymax: number }

const JAUNE = '#fde047';
const VIOLET = '#c4b5fd';
const COURBE = P.observed;       // cyan
const VERT = P.positive;
const ROSE = P.alert;

const X = (c: Cadre, x: number) => c.x0 + ((x - c.xmin) / (c.xmax - c.xmin)) * c.w;
const Y = (c: Cadre, y: number) => c.y0 + c.h - ((y - c.ymin) / (c.ymax - c.ymin)) * c.h;
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Chemin SVG de y = f(x) pour x de a à b : échantillonné, coupé au bord haut/bas du cadre (point de sortie interpolé). */
function chemin(c: Cadre, f: Fn, a: number, b: number, n = 400): string {
  const morceaux: string[] = [];
  let cur: string[] = [];
  let px = NaN, py = NaN;
  const dedans = (y: number) => Number.isFinite(y) && y >= c.ymin && y <= c.ymax;
  const bord = (x1: number, y1: number, x2: number, y2: number) => {
    const lim = (y1 > c.ymax || y2 > c.ymax) ? c.ymax : c.ymin;
    const t = (lim - y1) / (y2 - y1);
    return [x1 + t * (x2 - x1), lim];
  };
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n, y = f(x);
    const d = dedans(y), dp = dedans(py);
    if (d) {
      if (!dp && Number.isFinite(py) && Math.abs(y - py) < (c.ymax - c.ymin) * 50) {
        const [bx, by] = bord(px, py, x, y); cur.push(`${r1(X(c, bx))} ${r1(Y(c, by))}`);
      }
      cur.push(`${r1(X(c, x))} ${r1(Y(c, y))}`);
    } else if (dp && Number.isFinite(y) && Math.abs(y - py) < (c.ymax - c.ymin) * 50) {
      const [bx, by] = bord(px, py, x, y); cur.push(`${r1(X(c, bx))} ${r1(Y(c, by))}`);
      if (cur.length > 1) morceaux.push('M' + cur.join(' L')); cur = [];
    } else if (cur.length) { if (cur.length > 1) morceaux.push('M' + cur.join(' L')); cur = []; }
    px = x; py = y;
  }
  if (cur.length > 1) morceaux.push('M' + cur.join(' L'));
  return morceaux.join(' ');
}

const courbe = (c: Cadre, f: Fn, a: number, b: number, coul = COURBE, l = 4) =>
  `<path d="${chemin(c, f, a, b)}" fill="none" stroke="${coul}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Repère : deux flèches (axes passant par 0 s'il est dans le cadre), noms x et y. */
function axes(c: Cadre, pre: string, o: { gx?: [number, string][]; gy?: [number, string][] } = {}): string {
  const yA = Y(c, Math.min(Math.max(0, c.ymin), c.ymax)), xA = X(c, Math.min(Math.max(0, c.xmin), c.xmax));
  let s = `<path d="M${c.x0 - 6} ${r1(yA)} L${c.x0 + c.w + 12} ${r1(yA)}" stroke="${P.muted}" stroke-width="2.4" marker-end="url(#${pre}-arrow)"/>`;
  s += `<path d="M${r1(xA)} ${c.y0 + c.h + 6} L${r1(xA)} ${c.y0 - 12}" stroke="${P.muted}" stroke-width="2.4" marker-end="url(#${pre}-arrow)"/>`;
  s += `<text x="${c.x0 + c.w + 8}" y="${r1(yA) + 22}" font-size="18" fill="${P.muted}" font-family="${FONT}">x</text>`;
  s += `<text x="${r1(xA) - 20}" y="${c.y0 - 2}" font-size="18" fill="${P.muted}" font-family="${FONT}">y</text>`;
  for (const [v, l] of o.gx || []) s += `<line x1="${r1(X(c, v))}" y1="${r1(yA) - 5}" x2="${r1(X(c, v))}" y2="${r1(yA) + 5}" stroke="${P.muted}" stroke-width="2"/><text x="${r1(X(c, v))}" y="${r1(yA) + 24}" text-anchor="middle" font-size="18" fill="${P.muted}" font-family="${FONT}">${l}</text>`;
  for (const [v, l] of o.gy || []) s += `<line x1="${r1(xA) - 5}" y1="${r1(Y(c, v))}" x2="${r1(xA) + 5}" y2="${r1(Y(c, v))}" stroke="${P.muted}" stroke-width="2"/><text x="${r1(xA) - 9}" y="${r1(Y(c, v)) + 6}" text-anchor="end" font-size="18" fill="${P.muted}" font-family="${FONT}">${l}</text>`;
  return s;
}

const txt = (x: number, y: number, s: string, coul: string = P.ink, taille = 20, ancre = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${ancre}" font-size="${taille}" fill="${coul}" font-family="${FONT}">${s}</text>`;

/** « lim » avec, dessous en petit, « x → a », puis la suite (écrite comme au cahier). */
function lim(x: number, y: number, sous: string, suite: string, coul: string, taille = 20): string {
  return txt(x, y, 'lim', coul, taille) + txt(x + taille * 0.75, y + taille * 0.85, sous, coul, Math.round(taille * 0.62), 'middle')
    + txt(x + taille * 1.75, y, suite, coul, taille);
}

/** Une vraie fraction : numérateur au-dessus du trait, dénominateur dessous, centrée en x. */
function frac(x: number, y: number, num: string, den: string, coul: string, taille = 20, largeur = 0): string {
  const w = largeur || Math.max(num.length, den.length) * taille * 0.52 + 8;
  return txt(x, y - taille * 0.45, num, coul, taille, 'middle')
    + `<line x1="${x - w / 2}" y1="${y - taille * 0.22}" x2="${x + w / 2}" y2="${y - taille * 0.22}" stroke="${coul}" stroke-width="2"/>`
    + txt(x, y + taille * 0.78, den, coul, taille, 'middle');
}

const pointille = (x1: number, y1: number, x2: number, y2: number, coul: string = P.ink, l = 2.4, d = '8 6') =>
  `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${coul}" stroke-width="${l}" stroke-dasharray="${d}"/>`;
const plein = (c: Cadre, x: number, y: number, coul = JAUNE, r = 7) => `<circle cx="${r1(X(c, x))}" cy="${r1(Y(c, y))}" r="${r}" fill="${coul}"/>`;
const vide = (c: Cadre, x: number, y: number, coul = JAUNE, r = 7) => `<circle cx="${r1(X(c, x))}" cy="${r1(Y(c, y))}" r="${r}" fill="#0f172a" stroke="${coul}" stroke-width="3"/>`;
/** Un segment épais sur l'axe des abscisses (intervalle) ou des ordonnées (image). */
const segX = (c: Cadre, a: number, b: number, coul = JAUNE) => { const y = Y(c, Math.min(Math.max(0, c.ymin), c.ymax)); return `<line x1="${r1(X(c, a))}" y1="${r1(y)}" x2="${r1(X(c, b))}" y2="${r1(y)}" stroke="${coul}" stroke-width="7" stroke-linecap="round" opacity=".85"/>`; };
const segY = (c: Cadre, a: number, b: number, coul = VERT) => { const x = X(c, Math.min(Math.max(0, c.xmin), c.xmax)); return `<line x1="${r1(x)}" y1="${r1(Y(c, a))}" x2="${r1(x)}" y2="${r1(Y(c, b))}" stroke="${coul}" stroke-width="7" stroke-linecap="round" opacity=".85"/>`; };
const cadrePanneau = (x: number, y: number, w: number, h: number, coul: string = P.muted) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="none" stroke="${coul}" stroke-width="2" stroke-dasharray="3 6" opacity=".7"/>`;

const ORANGE = '#fb923c';
const ROUGE = '#f87171';
const META = {
  courseId: 'math_ch2_derivation_etude_fonctions', chapter: 'Dérivation et étude des fonctions', visualStyle: 'pencil' as const,
  resourceRole: 'teacher_sketch' as const, paletteId: BAC_PENCIL_PALETTE_ID, auditStatus: 'curriculum_reviewed' as const,
};

/** Segment de la droite de pente m passant par (xa ; ya), x dans [a ; b], coupé au cadre (calculé, jamais à main levée). */
function droite(c: Cadre, xa: number, ya: number, m: number, a: number, b: number, coul = ORANGE, l = 3.5, tirets = ''): string {
  let x1 = Math.max(a, c.xmin), x2 = Math.min(b, c.xmax);
  if (Math.abs(m) > 1e-9) {
    const xA = xa + (c.ymin - ya) / m, xB = xa + (c.ymax - ya) / m;
    x1 = Math.max(x1, Math.min(xA, xB)); x2 = Math.min(x2, Math.max(xA, xB));
  }
  if (!(x2 > x1)) return '';
  const d = tirets ? ` stroke-dasharray="${tirets}"` : '';
  return `<line x1="${r1(X(c, x1))}" y1="${r1(Y(c, ya + m * (x1 - xa)))}" x2="${r1(X(c, x2))}" y2="${r1(Y(c, ya + m * (x2 - xa)))}" stroke="${coul}" stroke-width="${l}" stroke-linecap="round"${d}/>`;
}
/** Flèche (trait + pointe pleine) de (x1 ; y1) à (x2 ; y2), en px. */
function fleche(x1: number, y1: number, x2: number, y2: number, coul = ORANGE, l = 3.5): string {
  const a = Math.atan2(y2 - y1, x2 - x1), k = 13;
  const p1 = [x2 - k * Math.cos(a - 0.45), y2 - k * Math.sin(a - 0.45)], p2 = [x2 - k * Math.cos(a + 0.45), y2 - k * Math.sin(a + 0.45)];
  return `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${coul}" stroke-width="${l}" stroke-linecap="round"/>`
    + `<path d="M${r1(x2)} ${r1(y2)} L${r1(p1[0])} ${r1(p1[1])} L${r1(p2[0])} ${r1(p2[1])} Z" fill="${coul}"/>`;
}
/** Zone entre y = f(x) et y = g(x), x de a à b (polygone calculé). */
function zone(c: Cadre, f: Fn, g: Fn, a: number, b: number, coul: string, n = 120): string {
  const haut: string[] = [], bas: string[] = [];
  for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; haut.push(`${r1(X(c, x))} ${r1(Y(c, f(x)))}`); bas.unshift(`${r1(X(c, x))} ${r1(Y(c, g(x)))}`); }
  return `<path d="M${haut.join(' L')} L${bas.join(' L')} Z" fill="${coul}" opacity=".22" stroke="none"/>`;
}
const titre = (s: string, x = 30, y = 42) => txt(x, y, s, JAUNE, 26);

// ── K1 · K2 · Les quatre réponses possibles du taux d'accroissement ──────────────────────────────────────────────────
const D1: Cadre = { x0: 40, y0: 120, w: 200, h: 200, xmin: -0.8, xmax: 2.3, ymin: -1.2, ymax: 4.2 };
const D2: Cadre = { x0: 285, y0: 120, w: 200, h: 200, xmin: -0.7, xmax: 2.7, ymin: -0.6, ymax: 2.9 };
const D3: Cadre = { x0: 530, y0: 120, w: 200, h: 200, xmin: -1.1, xmax: 2.2, ymin: -0.6, ymax: 3.4 };
const D4: Cadre = { x0: 775, y0: 120, w: 200, h: 200, xmin: -0.3, xmax: 2.3, ymin: -0.3, ymax: 1.7 };
const fD1: Fn = x => x * x, fD2: Fn = x => 2 - (x - 1) * (x - 1), fD3: Fn = x => Math.abs(x * x - 1), fD4: Fn = x => (x >= 0 ? Math.sqrt(x) : NaN);
const panneauTexte = (x: number, l1: string, l2: string, l3: string, l1b = '') =>
  txt(x, 368, l1, P.ink, 18, 'middle') + (l1b ? txt(x, 392, l1b, P.ink, 18, 'middle') : '')
  + txt(x, l1b ? 428 : 410, l2, VERT, 19, 'middle') + txt(x, l1b ? 462 : 448, l3, ORANGE, 18, 'middle');

export const MATH_CH2_CROQUIS_INTERPRETATIONS: ScientificSchema = {
  id: 'math_ch2_croquis_interpretations',
  title: 'Croquis — Les quatre interprétations du taux d’accroissement en x₀',
  subject: 'math',
  keywords: ['dérivabilité en un point', 'interprétation géométrique', 'tangente', 'tangente horizontale', 'point anguleux', 'demi-tangente verticale', 'taux d accroissement', 'nombre dérivé', 'dérivable à droite à gauche'],
  metadata: {
    ...META, lesson: 'Dérivabilité en un point et interprétation géométrique',
    learningObjectives: ['Relier la limite du taux d’accroissement à la forme de la courbe en x₀', 'Distinguer tangente, tangente horizontale, point anguleux et demi-tangente verticale'],
    llmIntents: ['montrer les quatre cas de la limite du taux', 'que veut dire dérivable sur le dessin', 'tangente ou point anguleux ou demi-tangente verticale'],
    drawingSteps: ['Écrire le taux en haut', 'Quatre repères : x², 2 − (x − 1)², |x² − 1|, √x', 'Tangentes et demi-tangentes calculées en orange', 'Sous chaque repère : la limite, la conclusion (vert), l’interprétation (orange)'],
  },
  category: 'comparison', viewBox: '0 0 1000 500',
  layers: [
    { id: 'taux', label: 'Le taux', delay: 0, svgContent: `${pencilDefs('ch2-int')}${titre('Ce que dit la limite du taux en x₀')}
      ${txt(560, 52, 'taux =', P.ink, 22)}${frac(720, 52, 'f(x) − f(x₀)', 'x − x₀', P.ink, 21, 140)}${txt(800, 52, 'quand x → x₀', P.muted, 19)}` },
    { id: 'reperes', label: 'Quatre courbes', delay: 400, svgContent: `
      ${axes(D1, 'ch2-int')}${courbe(D1, fD1, -0.8, 2.3)}${plein(D1, 1, 1)}${txt(140, 98, 'f(x) = x²', COURBE, 18, 'middle')}
      ${axes(D2, 'ch2-int')}${courbe(D2, fD2, -0.7, 2.7)}${plein(D2, 1, 2)}${txt(385, 98, 'f(x) = 2 − (x − 1)²', COURBE, 18, 'middle')}
      ${axes(D3, 'ch2-int')}${courbe(D3, fD3, -1.1, 2.2)}${plein(D3, 1, 0)}${txt(630, 98, 'f(x) = |x² − 1|', COURBE, 18, 'middle')}
      ${axes(D4, 'ch2-int')}${courbe(D4, fD4, 0, 2.3)}${plein(D4, 0, 0)}${txt(885, 98, 'f(x) = √x', COURBE, 18, 'middle')}` },
    { id: 'tangentes', label: 'Tangentes calculées', delay: 900, svgContent: `
      ${droite(D1, 1, 1, 2, -0.6, 2.3)}${droite(D2, 1, 2, 0, -0.5, 2.5)}
      ${droite(D3, 1, 0, 2, 1, 2.2)}${droite(D3, 1, 0, -2, -1, 1)}
      ${fleche(X(D4, 0), Y(D4, 0), X(D4, 0), Y(D4, 1.6))}` },
    { id: 'textes', label: 'Limite, conclusion, interprétation', delay: 1400, svgContent: `
      ${panneauTexte(140, 'en 1 : taux → 2', 'dérivable : f\'(1) = 2', 'tangente y = 2x − 1')}
      ${panneauTexte(385, 'en 1 : taux → 0', 'dérivable : f\'(1) = 0', 'tangente horizontale')}
      ${panneauTexte(630, 'à droite → 2', 'pas dérivable en 1', 'point anguleux', 'à gauche → −2')}
      ${panneauTexte(875, 'en 0⁺ : taux → +∞', 'pas dérivable à droite', 'demi-tangente verticale')}` },
  ],
  annotations: [
    { id: 'reel', x: 30, y: 90, width: 470, height: 380, label: 'Limite réelle l', description: 'Le taux a une limite réelle : f est dérivable, f′(x₀) = l est la pente de la tangente (horizontale si l = 0).', color: VERT },
    { id: 'pas', x: 520, y: 90, width: 470, height: 400, label: 'Pas dérivable', description: 'Deux limites différentes à droite et à gauche : point anguleux. Limite infinie : demi-tangente verticale.', color: ORANGE },
  ],
  highlights: [{ id: 'anguleux', cx: X(D3, 1), cy: Y(D3, 0), radius: 40, label: 'point anguleux' }],
};

// ── K2 · Demi-tangente verticale : vers le haut ou vers le bas ? ─────────────────────────────────────────────────────
const S1: Cadre = { x0: 50, y0: 125, w: 190, h: 190, xmin: -1.2, xmax: 2.2, ymin: -1.6, ymax: 1.6 };
const S2: Cadre = { x0: 295, y0: 125, w: 190, h: 190, xmin: -1.2, xmax: 2.2, ymin: -1.6, ymax: 1.6 };
const S3: Cadre = { x0: 540, y0: 125, w: 190, h: 190, xmin: -2.2, xmax: 1.2, ymin: -1.6, ymax: 1.6 };
const S4: Cadre = { x0: 785, y0: 125, w: 190, h: 190, xmin: -2.2, xmax: 1.2, ymin: -1.6, ymax: 1.6 };
const rac: Fn = x => (x >= 0 ? Math.sqrt(x) : NaN);
const sens = (c: Cadre, f: Fn, a: number, b: number, haut: boolean) =>
  axes(c, 'ch2-sens') + courbe(c, f, a, b) + fleche(X(c, 0), Y(c, 0), X(c, 0), Y(c, haut ? 1.45 : -1.45)) + plein(c, 0, 0);
export const MATH_CH2_CROQUIS_SENS_DEMI_TANGENTE: ScientificSchema = {
  id: 'math_ch2_croquis_sens_demi_tangente',
  title: 'Croquis — Demi-tangente verticale : vers le haut ou vers le bas',
  subject: 'math',
  keywords: ['demi-tangente verticale', 'dirigée vers le haut', 'dirigée vers le bas', 'limite infinie du taux', 'dérivable à gauche', 'dérivable à droite', 'sens de la demi-tangente'],
  metadata: {
    ...META, lesson: 'Interpréter une limite infinie du taux à droite ou à gauche',
    learningObjectives: ['Trouver le sens de la demi-tangente verticale à partir du côté et du signe de la limite', 'Éviter le piège « +∞ donc vers le haut » à gauche'],
    llmIntents: ['demi-tangente verticale vers le haut ou vers le bas', 'les quatre cas à droite à gauche plus ou moins l infini'],
    drawingSteps: ['Quatre repères : à droite +∞, à droite −∞, à gauche +∞, à gauche −∞', 'Courbes √x, −√x, −√(−x), √(−x) calculées', 'Demi-tangente orange du côté de la courbe', 'Règle en vert, piège en rose'],
  },
  category: 'comparison', viewBox: '0 0 1000 500',
  layers: [
    { id: 'cas', label: 'Les quatre cas', delay: 0, svgContent: `${pencilDefs('ch2-sens')}${titre('Demi-tangente verticale : vers le haut ou vers le bas ?')}
      ${sens(S1, rac, 0, 2.2, true)}${sens(S2, x => -rac(x), 0, 2.2, false)}${sens(S3, x => -rac(-x), -2.2, 0, false)}${sens(S4, x => rac(-x), -2.2, 0, true)}
      ${txt(145, 94, 'f(x) = √x', COURBE, 18, 'middle')}${txt(390, 94, 'f(x) = −√x', COURBE, 18, 'middle')}${txt(635, 94, 'f(x) = −√(−x)', COURBE, 18, 'middle')}${txt(880, 94, 'f(x) = √(−x)', COURBE, 18, 'middle')}` },
    { id: 'limites', label: 'Limites et sens', delay: 600, svgContent: `
      ${txt(145, 350, 'à droite : taux → +∞', P.ink, 18, 'middle')}${txt(145, 382, 'vers le haut', ORANGE, 20, 'middle')}
      ${txt(390, 350, 'à droite : taux → −∞', P.ink, 18, 'middle')}${txt(390, 382, 'vers le bas', ORANGE, 20, 'middle')}
      ${txt(635, 350, 'à gauche : taux → +∞', P.ink, 18, 'middle')}${txt(635, 382, 'vers le bas', ORANGE, 20, 'middle')}
      ${txt(880, 350, 'à gauche : taux → −∞', P.ink, 18, 'middle')}${txt(880, 382, 'vers le haut', ORANGE, 20, 'middle')}` },
    { id: 'regle', label: 'Règle et piège', delay: 1100, svgContent: `
      ${txt(500, 432, 'Règle : la demi-tangente part du côté où est la courbe', VERT, 21, 'middle')}
      ${txt(500, 470, '⚠ à gauche, +∞ donne une demi-tangente vers le BAS (x − x₀ < 0)', ROSE, 20, 'middle')}` },
  ],
  annotations: [
    { id: 'droite', x: 40, y: 80, width: 460, height: 320, label: 'À droite', description: 'À droite de x₀, x − x₀ > 0 : le signe du taux est celui de f(x) − f(x₀). +∞ : la courbe monte, demi-tangente vers le haut.', color: VERT },
    { id: 'gauche', x: 520, y: 80, width: 460, height: 320, label: 'À gauche', description: 'À gauche de x₀, x − x₀ < 0 : le signe s’inverse. +∞ : f(x) − f(x₀) < 0, la courbe est en dessous, demi-tangente vers le bas.', color: ROSE },
  ],
  highlights: [{ id: 'piege', cx: X(S3, 0), cy: Y(S3, 0), radius: 60, label: 'à gauche, +∞ : vers le bas' }],
};

// ── K6 · Les six branches infinies ───────────────────────────────────────────────────────────────────────────────────
const B = (i: number, j: number, o: Partial<Cadre>): Cadre => ({ x0: 50 + 325 * i, y0: 92 + 290 * j, w: 250, h: 150, xmin: -1, xmax: 5, ymin: -1, ymax: 5, ...o });
const B1 = B(0, 0, { xmin: -1, xmax: 5, ymin: -4, ymax: 6 }), B2 = B(1, 0, { xmin: -1, xmax: 9, ymin: -2, ymax: 5 }), B3 = B(2, 0, { xmin: -0.5, xmax: 6, ymin: -0.5, ymax: 5.5 });
const B4 = B(0, 1, { xmin: -2.4, xmax: 2.4, ymin: -0.5, ymax: 5 }), B5 = B(1, 1, { xmin: -0.5, xmax: 9, ymin: -0.5, ymax: 3.6 }), B6 = B(2, 1, { xmin: -0.5, xmax: 6, ymin: -0.5, ymax: 8.5 });
const fB1: Fn = x => 1 / (x - 1) + 1, fB3: Fn = x => 0.5 * x + 1 + 1 / x;
const legende = (c: Cadre, l1: string, l2: string) => txt(c.x0 + c.w / 2, c.y0 + c.h + 42, l1, P.ink, 18, 'middle') + txt(c.x0 + c.w / 2, c.y0 + c.h + 72, l2, VERT, 19, 'middle');
const asV = (c: Cadre, x: number) => pointille(X(c, x), c.y0, X(c, x), c.y0 + c.h);
const asH = (c: Cadre, y: number) => pointille(c.x0, Y(c, y), c.x0 + c.w, Y(c, y));
export const MATH_CH2_CROQUIS_BRANCHES_INFINIES: ScientificSchema = {
  id: 'math_ch2_croquis_branches_infinies',
  title: 'Croquis — Les six branches infinies, chacune avec sa limite',
  subject: 'math',
  keywords: ['branche infinie', 'asymptote verticale', 'asymptote horizontale', 'asymptote oblique', 'branche parabolique', 'direction axe des ordonnées', 'direction axe des abscisses', 'direction y = ax', 'f(x)/x'],
  metadata: {
    ...META, lesson: 'Branches infinies : déterminer et interpréter',
    learningObjectives: ['Associer chaque calcul de limite à la branche infinie et à la phrase de conclusion', 'Reconnaître une branche parabolique par la limite de f(x)/x'],
    llmIntents: ['montrer toutes les branches infinies', 'asymptote oblique ou branche parabolique', 'quelle phrase écrire pour f(x)/x'],
    drawingSteps: ['Six repères en deux lignes', 'Courbes calculées : 1/(x − 1) + 1, x/2 + 1 + 1/x, x², √x, x + √x', 'Asymptotes en pointillés blancs', 'Sous chaque repère : la limite (blanc), la conclusion (vert)'],
  },
  category: 'comparison', viewBox: '0 0 1000 640',
  layers: [
    { id: 'asymptotes', label: 'Les trois asymptotes', delay: 0, svgContent: `${pencilDefs('ch2-br')}${titre('Branches infinies : la limite décide')}
      ${axes(B1, 'ch2-br')}${asV(B1, 1)}${courbe(B1, fB1, -1, 5)}${txt(X(B1, 1) - 8, B1.y0 + B1.h - 6, 'x = 1', P.ink, 17, 'end')}
      ${axes(B2, 'ch2-br')}${asH(B2, 1)}${courbe(B2, fB1, 1.05, 9)}${txt(B2.x0 + B2.w - 4, Y(B2, 1) - 10, 'y = 1', P.ink, 17, 'end')}
      ${axes(B3, 'ch2-br')}${droite(B3, 0, 1, 0.5, -0.5, 6, P.ink, 2.4, '8 6')}${courbe(B3, fB3, 0.05, 6)}${txt(X(B3, 5.9), Y(B3, 0.5 * 5.9 + 1) + 34, 'y = ½x + 1', P.ink, 17, 'end')}
      ${legende(B1, 'lim f(x) = ±∞ quand x → 1', 'asymptote verticale x = 1')}
      ${legende(B2, 'lim f(x) = 1 quand x → +∞', 'asymptote horizontale y = 1')}
      ${legende(B3, 'f(x) − (½x + 1) → 0 en +∞', 'asymptote oblique y = ½x + 1')}` },
    { id: 'paraboliques', label: 'Les trois branches paraboliques', delay: 700, svgContent: `
      ${axes(B4, 'ch2-br')}${courbe(B4, x => x * x, -2.4, 2.4)}
      ${axes(B5, 'ch2-br')}${courbe(B5, rac, 0, 9)}
      ${axes(B6, 'ch2-br')}${droite(B6, 0, 0, 1, -0.5, 6, P.muted, 2, '4 6')}${courbe(B6, x => x + rac(x), 0, 6)}${txt(X(B6, 5.6), Y(B6, 5.6) + 24, 'y = x', P.muted, 16, 'end')}
      ${legende(B4, 'f(x) → +∞ et f(x)/x → +∞', 'branche parabolique, direction (Oy)')}
      ${legende(B5, 'f(x) → +∞ et f(x)/x → 0', 'branche parabolique, direction (Ox)')}
      ${legende(B6, 'f(x)/x → 1 et f(x) − x → +∞', 'branche parabolique, direction y = x')}` },
  ],
  annotations: [
    { id: 'asym', x: 30, y: 70, width: 950, height: 290, label: 'Asymptotes', description: 'Une droite que la courbe longe : x = a (limite infinie en a), y = b (limite b à l’infini), y = ax + b (f(x) − (ax + b) → 0).', color: VERT },
    { id: 'para', x: 30, y: 360, width: 950, height: 280, label: 'Branches paraboliques', description: 'f(x) → ±∞ sans droite à longer : on calcule f(x)/x. ±∞ : direction (Oy) ; 0 : direction (Ox) ; a réel non nul puis f(x) − ax → ±∞ : direction y = ax.', color: ORANGE },
  ],
  highlights: [{ id: 'verticale', cx: X(B1, 1), cy: B1.y0 + 75, radius: 60, label: 'la branche part vers l’infini' }],
};

// ── K4 · Du signe de f′ au tableau de variations ─────────────────────────────────────────────────────────────────────
const V1: Cadre = { x0: 70, y0: 70, w: 460, h: 190, xmin: -2.3, xmax: 2.3, ymin: -3, ymax: 3 };
const V2: Cadre = { x0: 70, y0: 310, w: 460, h: 180, xmin: -2.3, xmax: 2.3, ymin: -3.5, ymax: 6.5 };
const fV: Fn = x => x * x * x - 3 * x, fpV: Fn = x => 3 * x * x - 3;
const TX = 590;
export const MATH_CH2_CROQUIS_SIGNE_DERIVEE_VARIATIONS: ScientificSchema = {
  id: 'math_ch2_croquis_signe_derivee_variations',
  title: 'Croquis — Du signe de f′ au tableau de variations',
  subject: 'math',
  keywords: ['signe de la dérivée', 'tableau de variations', 'croissante décroissante', 'extremum', 'maximum minimum', 'f prime positive', 'f prime s annule', 'courbe de f prime'],
  metadata: {
    ...META, lesson: 'Signe de f′ et variations ; extremums',
    learningObjectives: ['Lire le sens de variation de f dans le signe de f′', 'Placer un extremum là où f′ s’annule en changeant de signe'],
    llmIntents: ['relier la courbe de f prime et celle de f', 'dresser le tableau de variations à partir du signe', 'pourquoi un maximum quand f prime change de signe'],
    drawingSteps: ['En haut la courbe de f(x) = x³ − 3x, en bas celle de f′(x) = 3x² − 3', 'Zones vertes où f′ > 0, rouges où f′ < 0', 'Pointillés en x = −1 et x = 1', 'Le tableau de variations à droite'],
  },
  category: 'graph', viewBox: '0 0 1000 540',
  layers: [
    { id: 'courbes', label: 'f et f′', delay: 0, svgContent: `${pencilDefs('ch2-var')}${titre('Le signe de f′ donne le sens de variation de f')}
      ${axes(V1, 'ch2-var')}${courbe(V1, fV, -2.3, 2.3)}${txt(V1.x0 + 4, V1.y0 + 14, 'f(x) = x³ − 3x', COURBE, 19)}
      ${axes(V2, 'ch2-var')}${zone(V2, x => Math.min(fpV(x), V2.ymax), () => 0, -2.3, -1, VERT)}${zone(V2, fpV, () => 0, -1, 1, ROUGE)}${zone(V2, x => Math.min(fpV(x), V2.ymax), () => 0, 1, 2.3, VERT)}
      ${courbe(V2, fpV, -2.3, 2.3, VIOLET)}${txt(V2.x0 + V2.w - 10, V2.y0 + V2.h - 6, 'f\'(x) = 3x² − 3', VIOLET, 19, 'end')}` },
    { id: 'liens', label: 'Changements de signe', delay: 600, svgContent: `
      ${pointille(X(V1, -1), Y(V1, 2), X(V2, -1), Y(V2, 0), JAUNE, 2)}${pointille(X(V1, 1), Y(V1, -2), X(V2, 1), Y(V2, 0), JAUNE, 2)}
      ${plein(V1, -1, 2)}${plein(V1, 1, -2)}${plein(V2, -1, 0)}${plein(V2, 1, 0)}
      ${txt(X(V1, -1) + 16, Y(V1, 2) - 6, 'max 2', VERT, 18)}${txt(X(V1, 1), Y(V1, -2) + 30, 'min −2', VERT, 18, 'middle')}
      ${txt(X(V2, -1.75), Y(V2, 3.6), '+', VERT, 26, 'middle')}${txt(X(V2, 0), Y(V2, -1.4), '−', ROUGE, 28, 'middle')}${txt(X(V2, 1.75), Y(V2, 3.6), '+', VERT, 26, 'middle')}` },
    { id: 'tableau', label: 'Tableau de variations', delay: 1100, svgContent: `
      <line x1="${TX}" y1="140" x2="${TX + 390}" y2="140" stroke="${P.muted}" stroke-width="2"/><line x1="${TX}" y1="186" x2="${TX + 390}" y2="186" stroke="${P.muted}" stroke-width="2"/>
      <line x1="${TX + 70}" y1="100" x2="${TX + 70}" y2="320" stroke="${P.muted}" stroke-width="2"/>
      ${txt(TX + 35, 128, 'x', P.ink, 20, 'middle')}${txt(TX + 95, 128, '−∞', P.ink, 19, 'middle')}${txt(TX + 180, 128, '−1', JAUNE, 20, 'middle')}${txt(TX + 280, 128, '1', JAUNE, 20, 'middle')}${txt(TX + 365, 128, '+∞', P.ink, 19, 'middle')}
      ${txt(TX + 35, 172, 'f\'(x)', VIOLET, 20, 'middle')}${txt(TX + 135, 172, '+', VERT, 24, 'middle')}${txt(TX + 180, 172, '0', JAUNE, 20, 'middle')}${txt(TX + 230, 172, '−', ROUGE, 26, 'middle')}${txt(TX + 280, 172, '0', JAUNE, 20, 'middle')}${txt(TX + 325, 172, '+', VERT, 24, 'middle')}
      ${txt(TX + 35, 260, 'f(x)', COURBE, 20, 'middle')}${txt(TX + 180, 214, '2', JAUNE, 20, 'middle')}${txt(TX + 280, 308, '−2', JAUNE, 20, 'middle')}
      ${txt(TX + 95, 308, '−∞', P.ink, 19, 'middle')}${txt(TX + 365, 214, '+∞', P.ink, 19, 'middle')}
      ${fleche(TX + 110, 292, TX + 165, 222, VERT, 3)}${fleche(TX + 195, 222, TX + 262, 290, ROUGE, 3)}${fleche(TX + 298, 290, TX + 350, 222, VERT, 3)}
      ${txt(TX, 380, 'f\' > 0 : f croissante ↗', VERT, 20)}${txt(TX, 414, 'f\' < 0 : f décroissante ↘', ROUGE, 20)}
      ${txt(TX, 448, 'f\' s\'annule en changeant de signe :', P.ink, 19)}${txt(TX, 476, 'extremum', VERT, 20)}
      ${txt(TX, 516, '⚠ f\'(x₀) = 0 seul ne suffit pas', ROSE, 19)}` },
  ],
  annotations: [
    { id: 'derivee', x: 60, y: 300, width: 480, height: 200, label: 'Signe de f′', description: 'Au-dessus de l’axe : f′ > 0, f monte ; en dessous : f′ < 0, f descend.', color: VERT },
    { id: 'tab', x: 580, y: 95, width: 400, height: 230, label: 'Tableau de variations', description: 'Les signes de f′ sur la ligne du milieu, les flèches de f en dessous, les extremums aux changements de signe.', color: JAUNE },
  ],
  highlights: [{ id: 'max', cx: X(V1, -1), cy: Y(V1, 2), radius: 30, label: 'maximum en −1' }],
};

// ── K7 · Position relative de la courbe et d'une droite ─────────────────────────────────────────────────────────────
const PR: Cadre = { x0: 60, y0: 80, w: 440, h: 400, xmin: -4.2, xmax: 4.2, ymin: -5.2, ymax: 5.2 };
const fP: Fn = x => x + 1 / x;
export const MATH_CH2_CROQUIS_POSITION_RELATIVE: ScientificSchema = {
  id: 'math_ch2_croquis_position_relative',
  title: 'Croquis — Position relative : le signe de f(x) − (ax + b)',
  subject: 'math',
  keywords: ['position relative', 'courbe au-dessus de la droite', 'courbe en dessous', 'signe de la différence', 'asymptote oblique', 'f(x) moins y', 'tableau de position'],
  metadata: {
    ...META, lesson: 'Position relative d’une courbe et d’une droite',
    learningObjectives: ['Étudier le signe de f(x) − (ax + b) pour placer la courbe', 'Dresser le tableau de position et le lire sur le dessin'],
    llmIntents: ['montrer quand la courbe est au-dessus de la droite', 'expliquer le signe de f(x) − y', 'tableau de position relative'],
    drawingSteps: ['Repère, droite (D) : y = x en pointillés', 'Courbe de x + 1/x calculée', 'Écart coloré : vert au-dessus, rouge en dessous', 'Le tableau de signe de 1/x à droite'],
  },
  category: 'graph', viewBox: '0 0 1000 520',
  layers: [
    { id: 'figure', label: 'Courbe et droite', delay: 0, svgContent: `${pencilDefs('ch2-pos')}${titre('Au-dessus ou en dessous ? Le signe de la différence')}
      ${axes(PR, 'ch2-pos', { gx: [[-2, '−2'], [2, '2']], gy: [[-2, '−2'], [2, '2']] })}
      ${zone(PR, fP, x => x, 0.21, 4.2, VERT)}${zone(PR, fP, x => x, -4.2, -0.21, ROUGE)}
      ${droite(PR, 0, 0, 1, -4.2, 4.2, P.ink, 2.6, '8 6')}${courbe(PR, fP, -4.2, 4.2)}
      ${txt(X(PR, 4.1), Y(PR, 1), '(D) : y = x', P.ink, 19, 'end')}${txt(X(PR, 0.5) + 8, Y(PR, 4.6), '(Cf)', COURBE, 19)}` },
    { id: 'calcul', label: 'La différence', delay: 600, svgContent: `
      ${txt(560, 110, 'f(x) = x +', COURBE, 22)}${frac(690, 110, '1', 'x', COURBE, 22, 26)}
      ${txt(560, 176, 'f(x) − x =', P.ink, 22)}${frac(690, 176, '1', 'x', P.ink, 22, 26)}
      <line x1="560" y1="240" x2="980" y2="240" stroke="${P.muted}" stroke-width="2"/><line x1="560" y1="286" x2="980" y2="286" stroke="${P.muted}" stroke-width="2"/><line x1="660" y1="200" x2="660" y2="340" stroke="${P.muted}" stroke-width="2"/>
      ${txt(610, 228, 'x', P.ink, 20, 'middle')}${txt(690, 228, '−∞', P.ink, 19, 'middle')}${txt(820, 228, '0', JAUNE, 20, 'middle')}${txt(950, 228, '+∞', P.ink, 19, 'middle')}
      ${txt(610, 272, 'f(x) − x', P.ink, 19, 'middle')}${txt(750, 272, '−', ROUGE, 26, 'middle')}${txt(890, 272, '+', VERT, 26, 'middle')}
      <line x1="817" y1="246" x2="817" y2="340" stroke="${P.ink}" stroke-width="2"/><line x1="823" y1="246" x2="823" y2="340" stroke="${P.ink}" stroke-width="2"/>
      ${txt(610, 318, 'position', P.ink, 19, 'middle')}${txt(740, 318, '(Cf) sous (D)', ROUGE, 18, 'middle')}${txt(900, 318, '(Cf) au-dessus', VERT, 18, 'middle')}` },
    { id: 'regle', label: 'Règle', delay: 1100, svgContent: `
      ${txt(560, 390, 'f(x) − y > 0 : (Cf) au-dessus de (D)', VERT, 20)}${txt(560, 424, 'f(x) − y < 0 : (Cf) en dessous de (D)', ROUGE, 20)}
      ${txt(560, 458, 'f(x) − y = 0 : point d’intersection', JAUNE, 20)}${txt(560, 496, '⚠ on étudie le signe, pas la limite', ROSE, 19)}` },
  ],
  annotations: [
    { id: 'dessus', x: X(PR, 0.2), y: PR.y0, width: PR.w / 2, height: PR.h / 2, label: 'Au-dessus', description: 'Pour x > 0, f(x) − x = 1/x > 0 : la courbe est au-dessus de (D).', color: VERT },
    { id: 'dessous', x: PR.x0, y: Y(PR, 0), width: PR.w / 2, height: PR.h / 2, label: 'En dessous', description: 'Pour x < 0, f(x) − x = 1/x < 0 : la courbe est en dessous de (D).', color: ROUGE },
  ],
  highlights: [],
};

// ── K3 · Le formulaire des dérivées du chapitre, avec ses pièges ─────────────────────────────────────────────────────
const ligneF = (x: number, y: number, gauche: string, droiteTxt: string, coul: string = P.ink) => txt(x, y, gauche, COURBE, 21) + txt(x + 150, y, droiteTxt, coul, 21);
export const MATH_CH2_CROQUIS_FORMULAIRE_DERIVEES: ScientificSchema = {
  id: 'math_ch2_croquis_formulaire_derivees',
  title: 'Croquis — Le formulaire des dérivées du chapitre et ses pièges',
  subject: 'math',
  keywords: ['formules de dérivation', 'dérivée produit', 'dérivée quotient', 'dérivée u puissance n', 'dérivée racine de u', 'dérivée racine n-ième', 'dérivée composée', 'tableau des dérivées', 'dérivées usuelles'],
  metadata: {
    ...META, lesson: 'Calculer une dérivée',
    learningObjectives: ['Retrouver la bonne formule (produit, quotient, uⁿ, √u, ⁿ√u, composée)', 'Éviter les erreurs fréquentes : signe moins du quotient, u′ oublié, domaine de √u'],
    llmIntents: ['rappeler toutes les formules de dérivation du chapitre', 'quelle formule pour dériver un quotient ou une racine'],
    drawingSteps: ['À gauche les dérivées usuelles', 'Au milieu les opérations, en vraies fractions', 'À droite les pièges en rose'],
  },
  category: 'diagram', viewBox: '0 0 1000 540',
  layers: [
    { id: 'usuelles', label: 'Dérivées usuelles', delay: 0, svgContent: `${titre('Dériver : les formules du chapitre')}
      ${txt(40, 92, 'Usuelles', JAUNE, 22)}
      ${ligneF(40, 140, 'k', '0')}${ligneF(40, 184, 'xⁿ', 'n xⁿ⁻¹')}
      ${frac(52, 238, '1', 'x', COURBE, 21, 22)}${txt(190, 244, '−', P.ink, 21)}${frac(220, 238, '1', 'x²', P.ink, 21, 30)}
      ${txt(40, 300, '√x', COURBE, 21)}${frac(212, 294, '1', '2√x', P.ink, 21, 44)}
      ${ligneF(40, 350, 'sin x', 'cos x')}${ligneF(40, 394, 'cos x', '− sin x')}` },
    { id: 'operations', label: 'Opérations', delay: 500, svgContent: `
      ${txt(330, 92, 'Opérations', JAUNE, 22)}
      ${txt(330, 140, '(u + v)\' = u\' + v\'', P.ink, 21)}${txt(560, 140, '(ku)\' = k u\'', P.ink, 21)}
      ${txt(330, 184, '(uv)\' = u\'v + uv\'', P.ink, 21)}
      ${txt(330, 240, '(', P.ink, 21)}${frac(352, 236, 'u', 'v', P.ink, 21, 18)}${txt(364, 240, ')\' =', P.ink, 21)}${frac(470, 236, 'u\'v − uv\'', 'v²', P.ink, 21, 100)}
      ${txt(330, 300, '(uⁿ)\' = n u\' uⁿ⁻¹', P.ink, 21)}
      ${txt(330, 356, '(√u)\' =', P.ink, 21)}${frac(450, 352, 'u\'', '2√u', P.ink, 21, 50)}
      ${txt(330, 418, '(ⁿ√u)\' =', P.ink, 21)}${frac(480, 414, 'u\'', 'n ⁿ√(uⁿ⁻¹)', P.ink, 21, 100)}
      ${txt(330, 476, '(f∘g)\'(x) = g\'(x) × f\'(g(x))', P.ink, 21)}` },
    { id: 'pieges', label: 'Pièges', delay: 1000, svgContent: `
      ${txt(690, 92, 'Pièges', ROSE, 22)}
      ${txt(690, 140, '⚠ quotient : « − » et v²', ROSE, 19)}${txt(690, 166, 'on ne développe pas v²', ROSE, 18)}
      ${txt(690, 220, '⚠ (uⁿ)\' : ne pas oublier u\'', ROSE, 19)}
      ${txt(690, 276, '⚠ √u dérivable où u > 0', ROSE, 19)}${txt(690, 302, '(pas là où u = 0)', ROSE, 18)}
      ${txt(690, 356, '⚠ ⁿ√u : u > 0 aussi', ROSE, 19)}
      ${txt(690, 430, 'Le signe de f\' : garder', VERT, 19)}${txt(690, 456, 'la forme factorisée', VERT, 19)}` },
  ],
  annotations: [
    { id: 'quotient', x: 320, y: 205, width: 360, height: 60, label: 'Quotient', description: '(u/v)′ = (u′v − uv′)/v² : le dénominateur v² est positif, le signe vient du numérateur.', color: ROSE },
  ],
  highlights: [],
};
