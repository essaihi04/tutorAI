/**
 * Croquis et schémas de la banque du tuteur pour le cours « math_ch6_nombres_complexes » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Toutes les positions de la figure (points, arcs d’angle, projections, cercles) sont CALCULÉES à partir des affixes
 * (fonctions ci-dessous), jamais placées à l’œil : un point d’affixe 1 + i√3 est exactement à l’angle π/3 et à la
 * distance 2 de O dans le repère du croquis.
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, BAC_PENCIL_PALETTE_ID, pencilDefs } from '../pencilPalette';

const R3 = Math.sqrt(3);
const f1 = (v: number) => v.toFixed(1);

/** Un repère du plan complexe dessiné dans le croquis : origine (ox, oy) en px, u px par unité. */
interface Plan { ox: number; oy: number; u: number }
const X = (p: Plan, x: number) => p.ox + p.u * x;
const Y = (p: Plan, y: number) => p.oy - p.u * y;

/** z_A → z avec A en indice. */
const indices = (s: string) => s.replace(/_([A-Za-z0-9′]+)/g, '<tspan baseline-shift="sub" font-size="70%">$1</tspan>');

function txt(x: number, y: number, s: string, couleur: string = P.ink, taille = 20, ancre: 'start' | 'middle' | 'end' = 'start', extra = ''): string {
  return `<text x="${f1(x)}" y="${f1(y)}" font-size="${taille}" fill="${couleur}" font-family="${FONT}" text-anchor="${ancre}"${extra}>${indices(s)}</text>`;
}

/** Une vraie fraction (numérateur au-dessus d’un trait, dénominateur dessous), centrée en x, trait à la hauteur y. */
function frac(x: number, y: number, num: string, den: string, couleur: string = P.ink, taille = 20, largeur = 0): string {
  const w = largeur || Math.max(num.length, den.length) * taille * 0.55 + 8;
  return `${txt(x, y - 7, num, couleur, taille, 'middle')}<line x1="${f1(x - w / 2)}" y1="${f1(y)}" x2="${f1(x + w / 2)}" y2="${f1(y)}" stroke="${couleur}" stroke-width="2"/>${txt(x, y + taille + 2, den, couleur, taille, 'middle')}`;
}

/** Axes du plan complexe, de xmin à xmax et de ymin à ymax (unités), avec u⃗ et v⃗. */
function axes(p: Plan, xmin: number, xmax: number, ymin: number, ymax: number, prefixe: string, graduations = true): string {
  let s = `<path d="M${f1(X(p, xmin))} ${f1(p.oy)} L${f1(X(p, xmax))} ${f1(p.oy)}" stroke="${P.muted}" stroke-width="2.4" marker-end="url(#${prefixe}-arrow)"/>
    <path d="M${f1(p.ox)} ${f1(Y(p, ymin))} L${f1(p.ox)} ${f1(Y(p, ymax))}" stroke="${P.muted}" stroke-width="2.4" marker-end="url(#${prefixe}-arrow)"/>
    ${txt(p.ox - 10, p.oy + 22, 'O', P.muted, 18, 'end')}`;
  if (graduations) {
    for (let k = Math.ceil(xmin); k <= Math.floor(xmax - 0.3); k++) if (k !== 0) s += `<line x1="${f1(X(p, k))}" y1="${f1(p.oy - 5)}" x2="${f1(X(p, k))}" y2="${f1(p.oy + 5)}" stroke="${P.muted}" stroke-width="2"/>`;
    for (let k = Math.ceil(ymin); k <= Math.floor(ymax - 0.3); k++) if (k !== 0) s += `<line x1="${f1(p.ox - 5)}" y1="${f1(Y(p, k))}" x2="${f1(p.ox + 5)}" y2="${f1(Y(p, k))}" stroke="${P.muted}" stroke-width="2"/>`;
  }
  return s;
}

/** Arc d’angle orienté de a0 à a1 (radians) autour du point (cx, cy) d’un plan, rayon r px, avec pointe à l’arrivée. */
function arcAngle(p: Plan, cx: number, cy: number, r: number, a0: number, a1: number, couleur: string, prefixe: string): string {
  const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * 12));
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    pts.push(`${f1(X(p, cx) + r * Math.cos(a))} ${f1(Y(p, cy) - r * Math.sin(a))}`);
  }
  const fin = couleur === P.control ? `${prefixe}-ctl-arrow` : `${prefixe}-arrow`;
  return `<path d="M${pts.join(' L')}" fill="none" stroke="${couleur}" stroke-width="3" marker-end="url(#${fin})"/>`;
}

function point(x: number, y: number, couleur: string = P.observed, r = 7): string {
  return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${couleur}"/>`;
}

/** Les définitions SVG de la page + une pointe de flèche jaune (angles). */
function defs(prefixe: string): string {
  return `${pencilDefs(prefixe)}<defs><marker id="${prefixe}-ctl-arrow" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto"><path d="M0,0 L9,3.5 L0,7" fill="none" stroke="${P.control}" stroke-width="1.6"/></marker></defs>`;
}

const META = {
  courseId: 'math_ch6_nombres_complexes', chapter: 'Nombres complexes (première partie)',
  visualStyle: 'pencil' as const, resourceRole: 'teacher_sketch' as const, paletteId: BAC_PENCIL_PALETTE_ID,
  auditStatus: 'curriculum_reviewed' as const,
};

/* ── 1. Module et argument sur une même figure (K5, K6) ─────────────────────────────────────────────── */
const PM: Plan = { ox: 110, oy: 430, u: 150 };
const MA = { a: 1, b: R3 };                       // z = 1 + i√3 : r = 2, θ = π/3
const MAx = X(PM, MA.a), MAy = Y(PM, MA.b);

export const MATH_CH6_CROQUIS_MODULE_ARGUMENT: ScientificSchema = {
  id: 'math_ch6_croquis_module_argument',
  title: 'Croquis — Module et argument : r = OM, θ = (u, OM)',
  subject: 'math',
  keywords: ['module', 'argument', 'module et argument', 'cos θ = a/r', 'sin θ = b/r', 'distance OM', 'angle orienté', 'forme trigonométrique', '1 + i√3', 'معيار', 'عمدة'],
  metadata: {
    ...META, lesson: 'Module et argument d’un complexe',
    learningObjectives: ['Lire le module comme la distance OM et l’argument comme l’angle (u, OM)', 'Trouver θ avec cos θ = a/r et sin θ = b/r'],
    llmIntents: ['montrer le module et l’argument sur le plan', 'expliquer cos θ = a/r et sin θ = b/r', 'passer de 1 + i√3 à la forme trigonométrique'],
    drawingSteps: ['Tracer le plan complexe et placer M(1 ; √3)', 'Projeter M sur les axes : a = 1, b = √3', 'Tracer OM : r = 2', 'Tracer l’angle θ = π/3', 'Écrire cos θ = a/r, sin θ = b/r et la forme trigonométrique'],
  },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'plan', label: 'Plan et point M', delay: 0, svgContent: `${defs('nc6-ma')}
      ${axes(PM, -0.45, 2.15, -0.35, 2.45, 'nc6-ma')}
      ${txt(X(PM, 2.15), PM.oy + 30, 'axe réel', P.muted, 17, 'end')}${txt(PM.ox + 10, Y(PM, 2.45) + 6, 'axe imaginaire', P.muted, 17)}
      <line x1="${f1(MAx)}" y1="${f1(MAy)}" x2="${f1(MAx)}" y2="${f1(PM.oy)}" stroke="${P.muted}" stroke-width="2" stroke-dasharray="7 6"/>
      <line x1="${f1(MAx)}" y1="${f1(MAy)}" x2="${f1(PM.ox)}" y2="${f1(MAy)}" stroke="${P.muted}" stroke-width="2" stroke-dasharray="7 6"/>
      ${txt(MAx, PM.oy + 30, 'a = 1', P.positive, 21, 'middle')}${txt(PM.ox - 10, MAy + 7, 'b = √3', P.positive, 21, 'end')}
      ${point(MAx, MAy)}${txt(MAx + 14, MAy - 10, 'M(z)', P.observed, 22)}` },
    { id: 'module', label: 'Module r = OM', delay: 500, svgContent: `
      <line x1="${PM.ox}" y1="${PM.oy}" x2="${f1(MAx)}" y2="${f1(MAy)}" stroke="${P.observed}" stroke-width="4"/>
      ${txt((PM.ox + MAx) / 2 - 18, (PM.oy + MAy) / 2 - 4, 'r = 2', P.observed, 22, 'end')}` },
    { id: 'argument', label: 'Argument θ', delay: 900, svgContent: `
      ${arcAngle(PM, 0, 0, 62, 0, Math.PI / 3, P.control, 'nc6-ma')}
      ${txt(PM.ox + 78 * Math.cos(Math.PI / 6), PM.oy - 78 * Math.sin(Math.PI / 6) + 8, 'θ', P.control, 24, 'middle')}` },
    { id: 'formules', label: 'Formules', delay: 1300, svgContent: `
      ${txt(470, 70, 'z = a + ib, M(a ; b)', P.control, 24)}
      ${txt(470, 118, '|z| = r = OM = √(a² + b²)', P.observed, 22)}
      ${txt(470, 172, 'cos θ =', P.ink, 22)}${frac(578, 165, 'a', 'r', P.ink, 22, 30)}
      ${txt(640, 172, 'sin θ =', P.ink, 22)}${frac(746, 165, 'b', 'r', P.ink, 22, 30)}
      ${txt(470, 236, 'arg z ≡ θ [2π]', P.control, 22)}` },
    { id: 'exemple', label: 'Exemple 1 + i√3', delay: 1700, svgContent: `
      ${txt(470, 288, 'z = 1 + i√3 : r = √(1 + 3) = 2', P.ink, 21)}
      ${txt(470, 340, 'cos θ =', P.ink, 21)}${frac(570, 333, '1', '2', P.ink, 21, 26)}${txt(600, 340, '; sin θ =', P.ink, 21)}${frac(718, 333, '√3', '2', P.ink, 21, 34)}${txt(750, 340, ': θ = π/3', P.positive, 21)}
      <rect x="458" y="384" width="410" height="50" rx="14" fill="none" stroke="${P.positive}" stroke-width="3"/>
      ${txt(663, 418, 'z = 2(cos π/3 + i sin π/3)', P.positive, 23, 'middle')}
      ${txt(663, 478, '⚠ 0 n’a pas d’argument ; r est toujours > 0', P.alert, 19, 'middle')}` },
  ],
  annotations: [
    { id: 'module', x: 100, y: 160, width: 160, height: 280, label: 'Module', description: 'Le module |z| est la distance OM : r = √(a² + b²), ici 2.', color: P.observed },
    { id: 'argument', x: 100, y: 340, width: 120, height: 100, label: 'Argument', description: 'L’argument est l’angle orienté (u, OM), à 2π près ; ici θ = π/3.', color: P.control },
    { id: 'formules', x: 455, y: 40, width: 420, height: 210, label: 'cos θ = a/r, sin θ = b/r', description: 'On divise a et b par le module pour lire cos θ et sin θ dans le tableau des angles remarquables.', color: P.ink },
  ],
  highlights: [{ id: 'triangle', cx: 190, cy: 330, radius: 120, label: 'r, a, b et θ sur une même figure' }],
};

/* ── 2. Les quatre quarts : θ, π − θ, −π + θ, −θ (K6) ───────────────────────────────────────────────── */
const PQ: Plan = { ox: 230, oy: 265, u: 92 };
const QUARTS = [
  { a: R3, b: 1, nom: '√3 + i', ang: Math.PI / 6, lab: 'π/6', rr: 46 },
  { a: -R3, b: 1, nom: '−√3 + i', ang: 5 * Math.PI / 6, lab: 'π − π/6', rr: 58 },
  { a: -R3, b: -1, nom: '−√3 − i', ang: -5 * Math.PI / 6, lab: '−π + π/6', rr: 70 },
  { a: R3, b: -1, nom: '√3 − i', ang: -Math.PI / 6, lab: '−π/6', rr: 82 },
];

export const MATH_CH6_CROQUIS_QUATRE_QUARTS: ScientificSchema = {
  id: 'math_ch6_croquis_quatre_quarts',
  title: 'Croquis — Les signes de a et b choisissent le quart : θ, π − θ, −π + θ, −θ',
  subject: 'math',
  keywords: ['argument', 'quart du plan', 'quadrant', 'signes de a et b', 'π − θ', 'π + θ', 'moins θ', 'angle de base', 'forme trigonométrique', 'cercle trigonométrique', 'angles associés'],
  metadata: {
    ...META, lesson: 'Forme trigonométrique : choisir le bon angle',
    learningObjectives: ['Trouver l’angle de base avec |a|/r et |b|/r', 'Choisir θ selon les signes de a et de b'],
    llmIntents: ['montrer les quatre quarts du plan', 'expliquer π − θ, π + θ et −θ', 'corriger un argument dans le mauvais quart'],
    drawingSteps: ['Tracer le cercle de rayon 2', 'Placer √3 + i, −√3 + i, −√3 − i, √3 − i', 'Tracer les quatre angles orientés depuis u', 'Écrire les signes dans chaque quart', 'Résumer la règle'],
  },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'cercle', label: 'Cercle et points', delay: 0, svgContent: `${defs('nc6-qq')}
      ${axes(PQ, -2.35, 2.35, -2.5, 2.5, 'nc6-qq', false)}
      <circle cx="${PQ.ox}" cy="${PQ.oy}" r="${2 * PQ.u}" fill="none" stroke="${P.muted}" stroke-width="1.6" stroke-dasharray="4 6"/>
      ${QUARTS.map(q => `<line x1="${PQ.ox}" y1="${PQ.oy}" x2="${f1(X(PQ, q.a))}" y2="${f1(Y(PQ, q.b))}" stroke="${P.observed}" stroke-width="2.4"/>${point(X(PQ, q.a), Y(PQ, q.b))}${txt(X(PQ, q.a) + (q.a > 0 ? -8 : 8), Y(PQ, q.b) + (q.b > 0 ? -16 : 30), q.nom, P.observed, 19, q.a > 0 ? 'start' : 'end')}`).join('')}` },
    { id: 'angles', label: 'Les quatre angles', delay: 500, svgContent: `
      ${QUARTS.map(q => arcAngle(PQ, 0, 0, q.rr, 0, q.ang, P.control, 'nc6-qq')).join('')}
      ${txt(PQ.ox + 60, PQ.oy - 8, 'π/6', P.control, 17)}` },
    { id: 'signes', label: 'Signes dans chaque quart', delay: 900, svgContent: `
      ${txt(X(PQ, 1.3), Y(PQ, 2.15), 'a > 0, b > 0', P.positive, 17, 'middle')}
      ${txt(X(PQ, -1.3), Y(PQ, 2.15), 'a < 0, b > 0', P.positive, 17, 'middle')}
      ${txt(X(PQ, -1.3), Y(PQ, -2.3), 'a < 0, b < 0', P.positive, 17, 'middle')}
      ${txt(X(PQ, 1.3), Y(PQ, -2.3), 'a > 0, b < 0', P.positive, 17, 'middle')}` },
    { id: 'regle', label: 'La règle', delay: 1300, svgContent: `
      ${txt(500, 62, 'r = 2 ; angle de base : π/6', P.control, 22)}
      ${txt(500, 104, 'car', P.muted, 18)}${txt(540, 104, '|a|/r =', P.muted, 18)}${frac(630, 98, '√3', '2', P.muted, 18, 30)}${txt(656, 104, 'et |b|/r =', P.muted, 18)}${frac(760, 98, '1', '2', P.muted, 18, 22)}
      ${txt(500, 154, 'a > 0, b > 0 :  θ = π/6', P.ink, 21)}
      ${txt(500, 196, 'a < 0, b > 0 :  θ = π − π/6 = 5π/6', P.ink, 21)}
      ${txt(500, 238, 'a < 0, b < 0 :  θ = −π + π/6 = −5π/6', P.ink, 21)}
      ${txt(500, 284, 'a > 0, b < 0 :  θ = −π/6', P.ink, 21)}
      <rect x="488" y="318" width="390" height="84" rx="14" fill="none" stroke="${P.positive}" stroke-width="3"/>
      ${txt(683, 352, 'même angle de base,', P.positive, 21, 'middle')}${txt(683, 386, 'le quart choisi par les signes', P.positive, 21, 'middle')}
      ${txt(683, 450, '⚠ −√3 + i : θ = π/6 est faux (a < 0)', P.alert, 19, 'middle')}
      ${txt(683, 482, '⚠ cos θ seul ne suffit pas : regarder aussi sin θ', P.alert, 19, 'middle')}` },
  ],
  annotations: [
    { id: 'quarts', x: 40, y: 60, width: 380, height: 420, label: 'Quatre quarts', description: 'Les quatre points ont le même module 2 et le même angle de base π/6 ; les signes de a et b changent le quart.', color: P.observed },
    { id: 'regle', x: 485, y: 40, width: 400, height: 370, label: 'Règle des signes', description: 'θ = α, π − α, −π + α ou −α selon les signes de a et de b.', color: P.positive },
  ],
  highlights: [{ id: 'piege', cx: 683, cy: 465, radius: 130, label: 'Ne pas oublier le signe de a' }],
};

/* ── 3. Le quotient : multiplier par le conjugué du dénominateur (K2) ────────────────────────────────── */
export const MATH_CH6_CROQUIS_QUOTIENT_CONJUGUE: ScientificSchema = {
  id: 'math_ch6_croquis_quotient_conjugue',
  title: 'Croquis — Le quotient : multiplier par le conjugué du dénominateur',
  subject: 'math',
  keywords: ['quotient', 'diviser deux complexes', 'conjugué du dénominateur', 'forme algébrique d’un quotient', 'inverse', '(3 + i)/(1 − i)', 'a² + b²', 'i² = −1', 'مرافق'],
  metadata: {
    ...META, lesson: 'Calculer un quotient sous forme algébrique',
    learningObjectives: ['Multiplier numérateur et dénominateur par le conjugué du dénominateur', 'Reconnaître que (a + ib)(a − ib) = a² + b² est réel'],
    llmIntents: ['montrer comment écrire un quotient sous forme algébrique', 'expliquer pourquoi on multiplie par le conjugué', 'corriger (1 − i)(1 + i) = 0'],
    drawingSteps: ['Écrire le quotient', 'Multiplier en haut et en bas par 1 + i', 'Calculer le dénominateur : 1² + 1² = 2', 'Développer le numérateur avec i² = −1', 'Simplifier : 1 + 2i'],
  },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'quotient', label: 'Le quotient', delay: 0, svgContent: `${defs('nc6-qc')}
      ${txt(40, 58, 'Écrire sous forme algébrique :', P.control, 24)}
      ${frac(160, 150, '3 + i', '1 − i', P.ink, 30, 104)}
      ${txt(232, 160, '=', P.ink, 30)}
      ${frac(390, 150, '(3 + i)(1 + i)', '(1 − i)(1 + i)', P.ink, 30, 230)}
      <rect x="296" y="160" width="0" height="0"/>
      <path d="M470 205 Q520 250 560 255" fill="none" stroke="${P.control}" stroke-width="3" marker-end="url(#nc6-qc-ctl-arrow)"/>
      ${txt(570, 262, 'on multiplie en haut ET en bas', P.control, 20)}${txt(570, 290, 'par le conjugué : 1 + i', P.control, 20)}` },
    { id: 'denominateur', label: 'Dénominateur réel', delay: 500, svgContent: `
      ${txt(40, 360, 'en bas :', P.muted, 20)}
      ${txt(140, 360, '(1 − i)(1 + i) = 1² + 1² = 2', P.positive, 24)}
      ${txt(140, 392, 'z·z̄ = a² + b² : un réel, le i disparaît', P.ink, 19)}` },
    { id: 'numerateur', label: 'Numérateur', delay: 900, svgContent: `
      ${txt(40, 444, 'en haut :', P.muted, 20)}
      ${txt(140, 444, '3 + 3i + i + i² = 3 + 4i − 1 = 2 + 4i', P.ink, 24)}` },
    { id: 'resultat', label: 'Résultat', delay: 1300, svgContent: `
      ${txt(560, 150, '=', P.ink, 30)}
      ${frac(650, 142, '2 + 4i', '2', P.ink, 30, 110)}
      ${txt(718, 152, '=', P.ink, 30)}
      <rect x="742" y="116" width="140" height="52" rx="14" fill="none" stroke="${P.positive}" stroke-width="3"/>
      ${txt(812, 152, '1 + 2i', P.positive, 30, 'middle')}
      ${txt(870, 492, '⚠ (1 − i)(1 + i) = 1 − i² = 2, et non 1 − 1 = 0', P.alert, 20, 'end')}` },
  ],
  annotations: [
    { id: 'conjugue', x: 280, y: 90, width: 250, height: 130, label: 'Le conjugué', description: 'On multiplie le numérateur et le dénominateur par le conjugué du dénominateur : la valeur ne change pas.', color: P.control },
    { id: 'reel', x: 130, y: 330, width: 450, height: 70, label: 'Dénominateur réel', description: '(a − ib)(a + ib) = a² + b² : le dénominateur devient un réel positif.', color: P.positive },
  ],
  highlights: [{ id: 'resultat', cx: 812, cy: 142, radius: 80, label: 'Forme algébrique a + ib' }],
};

/* ── 4. Calculer avec la forme trigonométrique : produit, quotient, Moivre (K7) ──────────────────────── */
const PT: Plan = { ox: 120, oy: 420, u: 95 };
const Z1 = { r: Math.SQRT2, t: Math.PI / 4 }, Z2 = { r: 2, t: Math.PI / 3 };
const ZP = { r: Z1.r * Z2.r, t: Z1.t + Z2.t };          // 2√2, 7π/12
const pPol = (z: { r: number; t: number }) => [X(PT, z.r * Math.cos(z.t)), Y(PT, z.r * Math.sin(z.t))];
const [z1x, z1y] = pPol(Z1), [z2x, z2y] = pPol(Z2), [zpx, zpy] = pPol(ZP);

export const MATH_CH6_CROQUIS_REGLES_TRIGO: ScientificSchema = {
  id: 'math_ch6_croquis_regles_trigo',
  title: 'Croquis — Forme trigonométrique : modules multipliés, arguments additionnés',
  subject: 'math',
  keywords: ['produit forme trigonométrique', 'arguments additionnés', 'modules multipliés', 'quotient', 'inverse', 'conjugué', 'opposé', 'Moivre', 'puissance', 'arg(zz′)', 'arg(z/z′)', 'règles des arguments'],
  metadata: {
    ...META, lesson: 'Calculer avec la forme trigonométrique',
    learningObjectives: ['Multiplier les modules et additionner les arguments', 'Appliquer les règles du quotient, de l’inverse, du conjugué, de l’opposé et de Moivre'],
    llmIntents: ['montrer le produit de deux complexes sur le plan', 'résumer les règles des arguments', 'rappeler la formule de Moivre'],
    drawingSteps: ['Placer z = 1 + i et z′ = 1 + i√3', 'Écrire leurs modules et arguments', 'Placer zz′ : module 2√2, argument 7π/12', 'Écrire les règles et la formule de Moivre'],
  },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'figure', label: 'z, z′ et zz′', delay: 0, svgContent: `${defs('nc6-rt')}
      ${axes(PT, -1.05, 1.9, -0.3, 3.1, 'nc6-rt', false)}
      <line x1="${PT.ox}" y1="${PT.oy}" x2="${f1(z1x)}" y2="${f1(z1y)}" stroke="${P.observed}" stroke-width="3"/>${point(z1x, z1y)}
      ${txt(z1x + 12, z1y + 8, 'z = 1 + i', P.observed, 19)}
      <line x1="${PT.ox}" y1="${PT.oy}" x2="${f1(z2x)}" y2="${f1(z2y)}" stroke="${P.input}" stroke-width="3"/>${point(z2x, z2y, P.input)}
      ${txt(z2x + 12, z2y - 4, 'z′ = 1 + i√3', P.input, 19)}
      ${arcAngle(PT, 0, 0, 48, 0, Z1.t, P.observed, 'nc6-rt')}${txt(PT.ox + 58, PT.oy - 14, 'π/4', P.observed, 16)}` },
    { id: 'produit', label: 'Le produit', delay: 600, svgContent: `
      <line x1="${PT.ox}" y1="${PT.oy}" x2="${f1(zpx)}" y2="${f1(zpy)}" stroke="${P.positive}" stroke-width="3.4"/>${point(zpx, zpy, P.positive)}
      ${txt(zpx - 12, zpy - 12, 'zz′', P.positive, 21, 'end')}
      ${arcAngle(PT, 0, 0, 80, 0, ZP.t, P.control, 'nc6-rt')}
      ${txt(PT.ox + 92 * Math.cos(ZP.t / 2) + 6, PT.oy - 92 * Math.sin(ZP.t / 2), '7π/12', P.control, 17)}
      ${txt(40, 496, '|zz′| = √2 × 2 = 2√2 ; arg(zz′) ≡ π/4 + π/3 = 7π/12', P.positive, 19)}` },
    { id: 'regles', label: 'Les règles', delay: 1100, svgContent: `
      ${txt(470, 56, 'z = r(cos θ + i sin θ), z′ = r′(cos θ′ + i sin θ′)', P.control, 19)}
      ${txt(470, 100, 'zz′ = rr′(cos(θ + θ′) + i sin(θ + θ′))', P.ink, 20)}
      ${txt(470, 150, 'arg(z/z′) ≡ θ − θ′ ;  |z/z′| =', P.ink, 20)}${frac(812, 143, 'r', 'r′', P.ink, 20, 28)}
      ${txt(470, 200, 'arg(1/z) ≡ −θ ;  arg z̄ ≡ −θ', P.ink, 20)}
      ${txt(470, 240, 'arg(−z) ≡ π + θ   [2π]', P.ink, 20)}
      <rect x="458" y="268" width="425" height="88" rx="14" fill="none" stroke="${P.positive}" stroke-width="3"/>
      ${txt(670, 300, 'Moivre :', P.positive, 20, 'middle')}
      ${txt(670, 336, '[r(cos θ + i sin θ)]ⁿ = rⁿ(cos nθ + i sin nθ)', P.positive, 20, 'middle')}
      ${txt(670, 400, '⚠ |z + z′| ≠ |z| + |z′| : pas de règle pour la somme', P.alert, 18, 'middle')}
      ${txt(670, 432, '⚠ les arguments s’ajoutent, ils ne se multiplient pas', P.alert, 18, 'middle')}` },
  ],
  annotations: [
    { id: 'figure', x: 40, y: 100, width: 330, height: 330, label: 'Le produit sur la figure', description: 'zz′ a pour module √2 × 2 = 2√2 et pour argument π/4 + π/3 = 7π/12.', color: P.positive },
    { id: 'regles', x: 455, y: 30, width: 430, height: 330, label: 'Règles', description: 'Produit, quotient, inverse, conjugué, opposé et puissance sous forme trigonométrique.', color: P.ink },
  ],
  highlights: [{ id: 'moivre', cx: 670, cy: 312, radius: 120, label: 'Formule de Moivre' }],
};

/* ── 5. Dictionnaire : écriture complexe ↔ sens géométrique (K8) ─────────────────────────────────────── */
/** Mini-figure dans une case : affixes en unités, placées dans un carré de côté s px centré en (cx, cy). */
function mini(cx: number, cy: number, s: number, pts: Array<[number, number, string]>, segs: Array<[number, number, string]>, extra = ''): string {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
  const e = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1);
  const k = s / e;
  const px = (x: number) => cx + (x - mx) * k, py = (y: number) => cy - (y - my) * k;
  let out = segs.map(([i, j, c]) => `<line x1="${f1(px(pts[i][0]))}" y1="${f1(py(pts[i][1]))}" x2="${f1(px(pts[j][0]))}" y2="${f1(py(pts[j][1]))}" stroke="${c}" stroke-width="2.6"/>`).join('');
  out += pts.map(([x, y, n]) => `${point(px(x), py(y), P.observed, 5)}${txt(px(x) + 8, py(y) - 6, n, P.observed, 16)}`).join('');
  return out + extra;
}

const LIGNES_DICO: Array<[string, string, string]> = [
  ['|z_B − z_A|', 'la distance AB', P.ink],
  ['|z − z_A| = r', 'M sur le cercle de centre A, de rayon r', P.ink],
  ['|z − z_A| = |z − z_B|', 'M sur la médiatrice de [AB]', P.ink],
  ['arg Q', 'l’angle (AB⃗, AC⃗)  [2π]', P.ink],
  ['Q réel', 'A, B, C alignés', P.positive],
  ['Q imaginaire pur', '(AB) ⊥ (AC)', P.positive],
  ['Q = i', 'ABC rectangle isocèle en A', P.positive],
];

export const MATH_CH6_CROQUIS_DICTIONNAIRE_GEOMETRIE: ScientificSchema = {
  id: 'math_ch6_croquis_dictionnaire_geometrie',
  title: 'Croquis — Le dictionnaire : écriture complexe ↔ figure',
  subject: 'math',
  keywords: ['interprétation géométrique', 'distance AB', 'cercle', 'médiatrice', 'angle de deux vecteurs', 'alignement', 'points alignés', 'orthogonalité', 'imaginaire pur', 'quotient réel', 'nature d’un triangle', 'triangle rectangle isocèle', 'ensemble de points'],
  metadata: {
    ...META, lesson: 'Interprétation géométrique : traduire une écriture complexe',
    learningObjectives: ['Traduire un module en distance et un argument de quotient en angle', 'Conclure alignement, orthogonalité ou nature d’un triangle à partir du quotient'],
    llmIntents: ['résumer les traductions géométriques des complexes', 'montrer quand des points sont alignés', 'expliquer un quotient imaginaire pur'],
    drawingSteps: ['Écrire la colonne des écritures complexes', 'En face, le sens géométrique', 'Dessiner une mini-figure pour l’alignement, l’orthogonalité et le triangle rectangle isocèle'],
  },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'titres', label: 'Deux colonnes', delay: 0, svgContent: `${defs('nc6-dg')}
      ${txt(30, 44, 'on lit…', P.control, 22)}${txt(400, 44, '… on comprend', P.control, 22)}
      <line x1="30" y1="58" x2="870" y2="58" stroke="${P.muted}" stroke-width="2"/>` },
    { id: 'distances', label: 'Modules : distances', delay: 400, svgContent: LIGNES_DICO.slice(0, 3).map(([a, b, c], i) =>
      `${txt(30, 96 + 50 * i, a, P.observed, 20)}<path d="M330 ${89 + 50 * i} L382 ${89 + 50 * i}" stroke="${P.muted}" stroke-width="2.4" marker-end="url(#nc6-dg-arrow)"/>${txt(400, 96 + 50 * i, b, c, 20)}`).join('') },
    { id: 'angles', label: 'Quotient : angle, alignement, orthogonalité', delay: 900, svgContent: `
      <rect x="22" y="262" width="250" height="86" rx="14" fill="none" stroke="${P.control}" stroke-width="2.6"/>
      ${txt(36, 312, 'Q =', P.control, 22)}${frac(172, 304, 'z_C − z_A', 'z_B − z_A', P.control, 22, 132)}` + LIGNES_DICO.slice(3).map(([a, b, c], i) =>
      `${txt(300, 262 + 50 * i, a, P.observed, 20)}<path d="M478 ${255 + 50 * i} L520 ${255 + 50 * i}" stroke="${P.muted}" stroke-width="2.4" marker-end="url(#nc6-dg-arrow)"/>${txt(532, 262 + 50 * i, b, c, 20)}`).join('') },
    { id: 'figures', label: 'Mini-figures', delay: 1400, svgContent: `
      ${mini(120, 420, 70, [[0, 0, 'A'], [1, 0.5, 'B'], [2, 1, 'C']], [[0, 2, P.positive]])}
      ${txt(120, 480, 'Q réel', P.positive, 16, 'middle')}
      ${mini(260, 420, 56, [[0, 0, 'A'], [1.2, 0.4, 'B'], [-0.4, 1.2, 'C']], [[0, 1, P.positive], [0, 2, P.positive]])}
      ${txt(260, 480, 'Q imaginaire pur', P.positive, 16, 'middle')}
      ${txt(870, 500, '⚠ l’ordre compte : Q donne l’angle de AB⃗ vers AC⃗', P.alert, 18, 'end')}` },
  ],
  annotations: [
    { id: 'modules', x: 25, y: 66, width: 850, height: 150, label: 'Un module = une distance', description: '|z_B − z_A| = AB ; les égalités de modules donnent cercles et médiatrices.', color: P.observed },
    { id: 'quotients', x: 25, y: 230, width: 850, height: 230, label: 'Un quotient = un angle', description: 'L’argument du quotient est l’angle (AB⃗, AC⃗) : réel → alignés, imaginaire pur → perpendiculaires, i → rectangle isocèle.', color: P.positive },
  ],
  highlights: [{ id: 'quotient', cx: 450, cy: 340, radius: 160, label: 'Le quotient (z_C − z_A)/(z_B − z_A)' }],
};

/* ── 6. Résoudre une équation avec z̄ (K4) ─────────────────────────────────────────────────────────── */
const PE: Plan = { ox: 700, oy: 260, u: 85 };

export const MATH_CH6_CROQUIS_EQUATION_CONJUGUE: ScientificSchema = {
  id: 'math_ch6_croquis_equation_conjugue',
  title: 'Croquis — Résoudre une équation avec z̄ : poser z = x + iy',
  subject: 'math',
  keywords: ['équation avec conjugué', 'z barre', 'résoudre 2z + z̄', 'poser z = x + iy', 'identifier parties réelle et imaginaire', 'conjugué', 'symétrique par rapport à l’axe réel', 'égalité de deux complexes'],
  metadata: {
    ...META, lesson: 'Le conjugué : résoudre une équation où z̄ apparaît',
    learningObjectives: ['Poser z = x + iy et z̄ = x − iy', 'Identifier parties réelles et parties imaginaires pour obtenir deux équations réelles'],
    llmIntents: ['montrer la méthode pour une équation avec z barre', 'expliquer pourquoi on pose z = x + iy', 'montrer z et z̄ symétriques'],
    drawingSteps: ['Écrire l’équation 2z + z̄ = 3 − i', 'Poser z = x + iy, z̄ = x − iy', 'Regrouper : 3x + iy', 'Identifier : 3x = 3 et y = −1', 'Conclure z = 1 − i et placer z et z̄'],
  },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'equation', label: 'L’équation', delay: 0, svgContent: `${defs('nc6-eq')}
      ${txt(30, 56, 'Résoudre dans ℂ :  2z + z̄ = 3 − i', P.control, 25)}
      ${txt(30, 112, '① on pose z = x + iy (x, y réels)', P.ink, 21)}
      ${txt(30, 148, '     donc z̄ = x − iy', P.ink, 21)}` },
    { id: 'calcul', label: 'Regrouper', delay: 500, svgContent: `
      ${txt(30, 206, '② 2(x + iy) + (x − iy) = 3x + iy', P.ink, 21)}
      ${txt(30, 252, '③ 3x + iy = 3 − i : deux complexes égaux', P.ink, 21)}
      ${txt(64, 296, 'parties réelles : 3x = 3', P.positive, 21)}${txt(64, 332, 'parties imaginaires : y = −1', P.positive, 21)}` },
    { id: 'conclusion', label: 'Conclure', delay: 1000, svgContent: `
      <rect x="20" y="360" width="310" height="52" rx="14" fill="none" stroke="${P.positive}" stroke-width="3"/>
      ${txt(175, 396, 'S = { 1 − i }', P.positive, 25, 'middle')}
      ${txt(30, 452, 'vérification : 2(1 − i) + (1 + i) = 3 − i ✓', P.ink, 19)}
      ${txt(30, 496, '⚠ z̄ n’est pas −z : on change seulement le signe de y', P.alert, 19)}` },
    { id: 'figure', label: 'z et z̄ symétriques', delay: 1400, svgContent: `
      ${axes(PE, -1.6, 1.9, -2.2, 2.2, 'nc6-eq')}
      ${txt(X(PE, 1.9), PE.oy + 28, 'axe réel', P.muted, 16, 'end')}
      <line x1="${f1(X(PE, 1))}" y1="${f1(Y(PE, -1))}" x2="${f1(X(PE, 1))}" y2="${f1(Y(PE, 1))}" stroke="${P.muted}" stroke-width="2" stroke-dasharray="7 6"/>
      ${point(X(PE, 1), Y(PE, -1))}${txt(X(PE, 1) + 12, Y(PE, -1) + 8, 'M(z), z = 1 − i', P.observed, 19)}
      ${point(X(PE, 1), Y(PE, 1), P.input)}${txt(X(PE, 1) + 12, Y(PE, 1) + 2, 'M′(z̄), z̄ = 1 + i', P.input, 19)}
      ${txt(X(PE, 0.1), Y(PE, 2.25), 'symétriques par rapport', P.muted, 17, 'middle')}${txt(X(PE, 0.1), Y(PE, 2.25) + 22, 'à l’axe réel', P.muted, 17, 'middle')}` },
  ],
  annotations: [
    { id: 'methode', x: 20, y: 80, width: 440, height: 270, label: 'La méthode', description: 'Poser z = x + iy, remplacer z̄ par x − iy, regrouper, puis identifier les parties réelles et imaginaires.', color: P.ink },
    { id: 'figure', x: 540, y: 60, width: 340, height: 400, label: 'z et z̄', description: 'Les images de z et de z̄ sont symétriques par rapport à l’axe réel.', color: P.input },
  ],
  highlights: [{ id: 'identifier', cx: 200, cy: 312, radius: 120, label: 'Identifier : deux équations réelles' }],
};
