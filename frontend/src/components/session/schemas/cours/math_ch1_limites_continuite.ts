/**
 * Croquis et schémas de la banque du tuteur pour le cours « math_ch1_limites_continuite » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Toutes les courbes sont CALCULÉES à partir de leur fonction (`chemin` échantillonne f et coupe proprement au bord
 * du cadre) : une asymptote verticale est une vraie branche qui part vers l'infini, jamais un pic dessiné à la main.
 * Couleurs (charte) : titres jaunes, résultats verts, pièges roses ; courbe cyan, point jaune, asymptote en pointillé
 * blanc (Lexique.maths.ROLES), seconde courbe (f⁻¹) violette.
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

const META = {
  courseId: 'math_ch1_limites_continuite', chapter: 'Limites et continuité', visualStyle: 'pencil' as const,
  resourceRole: 'teacher_sketch' as const, paletteId: BAC_PENCIL_PALETTE_ID, auditStatus: 'curriculum_reviewed' as const,
};

// ── K1 · Interpréter une limite : nommer la droite ─────────────────────────────────────────────────────────────────
const I1: Cadre = { x0: 40, y0: 90, w: 230, h: 220, xmin: -1.6, xmax: 3.6, ymin: -4.5, ymax: 4.5 };
const I2: Cadre = { x0: 330, y0: 90, w: 230, h: 220, xmin: -0.8, xmax: 9, ymin: -0.6, ymax: 3.4 };
const I3: Cadre = { x0: 625, y0: 90, w: 230, h: 220, xmin: -0.8, xmax: 4.4, ymin: -0.6, ymax: 6 };
const fI1: Fn = x => 1 / (x - 1);
const fI2: Fn = x => 2 - 2 / (x + 1);
const fI3: Fn = x => (x * x) / 3;

export const MATH_CH1_LIM_INTERPRETATION: ScientificSchema = {
  id: 'math_ch1_lim_interpretation',
  title: 'Croquis — Interpréter une limite : asymptote verticale, horizontale, ou aucune',
  subject: 'math',
  keywords: ['interprétation géométrique limite', 'asymptote verticale', 'asymptote horizontale', 'limite infinie en a', 'limite finie en l’infini', 'nommer la droite', 'pas d’asymptote'],
  metadata: {
    ...META, lesson: 'Interpréter géométriquement une limite',
    learningObjectives: ['Traduire une limite infinie en un réel a par l’asymptote verticale x = a', 'Traduire une limite finie L en ±∞ par l’asymptote horizontale y = L', 'Ne pas inventer d’asymptote horizontale quand la limite à l’infini est infinie'],
    llmIntents: ['montrer les trois cas d’interprétation d’une limite', 'expliquer x = a contre y = L', 'quelle droite pour quelle limite'],
    drawingSteps: ['Trois repères côte à côte', 'Courbes calculées : 1/(x − 1), 2 − 2/(x + 1), x²/3', 'Asymptotes en pointillés blancs', 'Sous chaque repère : la limite, puis la droite (vert) ou le piège (rose)'],
  },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('m1i')}
      ${txt(450, 42, 'Une limite → une droite (ou aucune)', JAUNE, 28, 'middle')}` },
    { id: 'verticale', label: 'Asymptote verticale', delay: 400, svgContent: `
      ${axes(I1, 'm1i', { gx: [[1, 'a']] })}
      ${pointille(X(I1, 1), I1.y0 - 4, X(I1, 1), I1.y0 + I1.h)}
      ${courbe(I1, fI1, I1.xmin + 0.05, 0.995)}${courbe(I1, fI1, 1.005, I1.xmax - 0.05)}
      ${txt(X(I1, 1) - 10, I1.y0 + 14, 'x = a', P.ink, 19, 'end')}
      ${lim(48, 360, 'x → a', 'f(x) = ±∞', P.ink, 21)}
      ${txt(48, 404, 'asymptote', VERT, 21)}${txt(48, 432, 'verticale x = a', VERT, 21)}` },
    { id: 'horizontale', label: 'Asymptote horizontale', delay: 900, svgContent: `
      ${axes(I2, 'm1i', { gy: [[2, 'L']] })}
      ${pointille(I2.x0, Y(I2, 2), I2.x0 + I2.w, Y(I2, 2))}
      ${courbe(I2, fI2, -0.1, I2.xmax - 0.1)}
      ${txt(I2.x0 + I2.w - 52, Y(I2, 2) - 10, 'y = L', P.ink, 19)}
      ${lim(338, 360, 'x → +∞', 'f(x) = L', P.ink, 21)}
      ${txt(338, 404, 'asymptote', VERT, 21)}${txt(338, 432, 'horizontale y = L', VERT, 21)}` },
    { id: 'piege', label: 'Pas d’asymptote horizontale', delay: 1400, svgContent: `
      ${axes(I3, 'm1i')}
      ${courbe(I3, fI3, 0, I3.xmax - 0.05)}
      ${lim(633, 360, 'x → +∞', 'f(x) = +∞', P.ink, 21)}
      ${txt(633, 404, '⚠ pas d’asymptote', ROSE, 21)}${txt(633, 432, 'horizontale', ROSE, 21)}
      ${txt(450, 492, 'on regarde où va x, puis où va f(x) : x → a donne « x = a », f(x) → L donne « y = L »', P.muted, 17, 'middle')}` },
  ],
  annotations: [
    { id: 'vert', x: 30, y: 80, width: 255, height: 365, label: 'x → a, f(x) → ±∞', description: 'Une limite infinie en un réel a : la branche longe la droite verticale x = a.', color: VERT },
    { id: 'horiz', x: 320, y: 80, width: 255, height: 365, label: 'x → ±∞, f(x) → L', description: 'Une limite finie à l’infini : la courbe se colle à la droite horizontale y = L.', color: VERT },
    { id: 'piege', x: 615, y: 80, width: 255, height: 365, label: 'Piège', description: 'Une limite infinie à l’infini ne donne aucune asymptote horizontale.', color: ROSE },
  ],
  highlights: [{ id: 'droite', cx: X(I1, 1), cy: 200, radius: 110, label: 'x = a : verticale' }],
};

// ── K2 · Continuité en un point : trois cas ────────────────────────────────────────────────────────────────────────
const C1: Cadre = { x0: 45, y0: 95, w: 225, h: 210, xmin: -0.4, xmax: 4, ymin: -0.4, ymax: 3.6 };
const C2: Cadre = { ...C1, x0: 335 };
const C3: Cadre = { ...C1, x0: 625 };
const fC1: Fn = x => 0.2 * x * x + 0.6;
const fC2g: Fn = x => 0.5 * x + 0.4, fC2d: Fn = x => 0.5 * x + 1.6;
const fC3: Fn = x => 0.3 * (x - 2) * (x - 2) + 1.3;

export const MATH_CH1_CONTINUITE_TROIS_CAS: ScientificSchema = {
  id: 'math_ch1_continuite_trois_cas',
  title: 'Croquis — Continuité en a : soudée, saut, point à part',
  subject: 'math',
  keywords: ['continuité en un point', 'continue en a', 'lim f(x) = f(a)', 'saut', 'limite à gauche limite à droite', 'continue à droite', 'continue à gauche', 'discontinuité'],
  metadata: {
    ...META, lesson: 'Continuité en un point',
    learningObjectives: ['Comparer la limite en a à l’image f(a)', 'Distinguer un saut (limites à gauche et à droite différentes) d’un point à part (limite ≠ f(a))'],
    llmIntents: ['montrer quand une fonction est continue en un point', 'comparer continue, saut et point isolé', 'expliquer lim f(x) = f(a)'],
    drawingSteps: ['Trois repères, a marqué', 'Courbe soudée passant par (a ; f(a))', 'Deux branches qui ne se rejoignent pas (rond plein, rond vide)', 'Courbe trouée en a et f(a) placé ailleurs', 'Sous chaque repère : la comparaison et la conclusion'],
  },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('m1c')}
      ${txt(450, 42, 'Continue en a : la limite égale l’image', JAUNE, 28, 'middle')}` },
    { id: 'soudee', label: 'Continue', delay: 400, svgContent: `
      ${axes(C1, 'm1c', { gx: [[2, 'a']], gy: [[fC1(2), 'f(a)']] })}
      ${pointille(X(C1, 2), Y(C1, 0), X(C1, 2), Y(C1, fC1(2)), P.muted, 1.6, '5 5')}${pointille(X(C1, 0), Y(C1, fC1(2)), X(C1, 2), Y(C1, fC1(2)), P.muted, 1.6, '5 5')}
      ${courbe(C1, fC1, 0.05, 3.9)}${plein(C1, 2, fC1(2))}
      ${lim(55, 360, 'x → a', 'f(x) = f(a)', VERT, 21)}
      ${txt(55, 410, 'continue en a', VERT, 22)}` },
    { id: 'saut', label: 'Saut', delay: 900, svgContent: `
      ${axes(C2, 'm1c', { gx: [[2, 'a']] })}
      ${courbe(C2, fC2g, 0.05, 2)}${courbe(C2, fC2d, 2, 3.9)}
      ${plein(C2, 2, fC2g(2))}${vide(C2, 2, fC2d(2))}
      ${pointille(X(C2, 2) + 14, Y(C2, fC2g(2)), X(C2, 2) + 14, Y(C2, fC2d(2)) + 8, ROSE, 2, '4 4')}${txt(X(C2, 2) + 22, Y(C2, 1.85), 'saut', ROSE, 18)}
      ${txt(345, 360, 'lim à gauche ≠ lim à droite', ROSE, 19)}
      ${txt(345, 400, 'pas continue en a', ROSE, 22)}
      ${txt(345, 434, '(ici : continue à gauche seulement)', P.muted, 16)}` },
    { id: 'point_a_part', label: 'Point à part', delay: 1400, svgContent: `
      ${axes(C3, 'm1c', { gx: [[2, 'a']] })}
      ${courbe(C3, fC3, 0.05, 3.9)}${vide(C3, 2, fC3(2), COURBE)}${plein(C3, 2, 2.9)}
      ${txt(X(C3, 2) + 12, Y(C3, 2.9) + 6, 'f(a)', JAUNE, 18)}${txt(X(C3, 2) + 12, Y(C3, fC3(2)) + 26, 'ℓ', COURBE, 20)}
      ${lim(635, 360, 'x → a', 'f(x) = ℓ ≠ f(a)', ROSE, 21)}
      ${txt(635, 410, 'pas continue en a', ROSE, 22)}
      ${txt(450, 492, 'la rédaction : ① f(a) ; ② la limite (à gauche et à droite si f a deux expressions) ; ③ on compare', P.muted, 17, 'middle')}` },
  ],
  annotations: [
    { id: 'continue', x: 35, y: 85, width: 260, height: 340, label: 'Continue', description: 'La courbe passe par (a ; f(a)) sans lever la craie : lim f(x) = f(a) quand x → a.', color: VERT },
    { id: 'saut', x: 325, y: 85, width: 260, height: 360, label: 'Saut', description: 'Les limites à gauche et à droite sont différentes : f n’a pas de limite en a, elle n’est pas continue.', color: ROSE },
    { id: 'point', x: 615, y: 85, width: 260, height: 340, label: 'Point à part', description: 'La limite existe mais ne vaut pas f(a) : pas continue en a.', color: ROSE },
  ],
  highlights: [{ id: 'saut', cx: X(C2, 2), cy: Y(C2, 1.8), radius: 70, label: 'les deux côtés ne se rejoignent pas' }],
};

// ── K4 · Image d'un intervalle : quatre cas ────────────────────────────────────────────────────────────────────────
const G1: Cadre = { x0: 52, y0: 78, w: 170, h: 150, xmin: -0.3, xmax: 4.3, ymin: -0.3, ymax: 3.4 };
const G2: Cadre = { ...G1, x0: 502 };
const G3: Cadre = { ...G1, y0: 318 };
const G4: Cadre = { ...G1, x0: 502, y0: 318 };
const fG1: Fn = x => 0.35 + 0.6 * x;                 // croissante
const fG2: Fn = x => 3.1 - 0.55 * x;                 // décroissante
const fG3: Fn = x => 2.6 - 2.2 / (x + 0.6);          // croissante, limite 2,6 en +∞
const fG4: Fn = x => 0.45 * (x - 2) * (x - 2) + 0.4; // pas monotone

export const MATH_CH1_IMAGE_INTERVALLE: ScientificSchema = {
  id: 'math_ch1_image_intervalle',
  title: 'Croquis — L’image d’un intervalle : croissante, décroissante, borne ouverte, piège',
  subject: 'math',
  keywords: ['image d’un intervalle', 'f(I)', 'f([a ; b])', 'fonction continue strictement monotone', 'l’ordre s’inverse', 'borne ouverte limite', 'J = f(I)'],
  metadata: {
    ...META, lesson: 'Image d’un intervalle par une fonction continue',
    learningObjectives: ['Écrire f([a ; b]) selon le sens de variation', 'Remplacer une borne ouverte ou infinie par la limite', 'Ne pas appliquer [f(a) ; f(b)] quand f n’est pas monotone'],
    llmIntents: ['montrer l’image d’un intervalle par une fonction monotone', 'expliquer pourquoi l’ordre s’inverse quand f décroît', 'image d’un intervalle ouvert'],
    drawingSteps: ['Quatre petits repères', 'Intervalle en jaune sur l’axe des abscisses', 'Image en vert sur l’axe des ordonnées, pointillés de projection', 'À côté de chaque repère : la formule'],
  },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('m1j')}
      ${txt(450, 38, 'f continue : les hauteurs atteintes sur l’intervalle', JAUNE, 26, 'middle')}` },
    { id: 'croissante', label: 'Croissante', delay: 400, svgContent: `
      ${axes(G1, 'm1j', { gx: [[1, 'a'], [3.5, 'b']] })}
      ${segX(G1, 1, 3.5)}${courbe(G1, fG1, 0, 4)}
      ${pointille(X(G1, 1), Y(G1, fG1(1)), X(G1, 0), Y(G1, fG1(1)), P.muted, 1.6, '5 5')}${pointille(X(G1, 3.5), Y(G1, fG1(3.5)), X(G1, 0), Y(G1, fG1(3.5)), P.muted, 1.6, '5 5')}
      ${segY(G1, fG1(1), fG1(3.5))}
      ${txt(250, 120, 'f croissante :', P.ink, 19)}${txt(250, 160, 'f([a ; b]) =', P.ink, 19)}${txt(250, 196, '[f(a) ; f(b)]', VERT, 22)}` },
    { id: 'decroissante', label: 'Décroissante', delay: 800, svgContent: `
      ${axes(G2, 'm1j', { gx: [[1, 'a'], [3.5, 'b']] })}
      ${segX(G2, 1, 3.5)}${courbe(G2, fG2, 0, 4)}
      ${pointille(X(G2, 1), Y(G2, fG2(1)), X(G2, 0), Y(G2, fG2(1)), P.muted, 1.6, '5 5')}${pointille(X(G2, 3.5), Y(G2, fG2(3.5)), X(G2, 0), Y(G2, fG2(3.5)), P.muted, 1.6, '5 5')}
      ${segY(G2, fG2(3.5), fG2(1))}
      ${txt(700, 120, 'f décroissante :', P.ink, 19)}${txt(700, 160, 'f([a ; b]) =', P.ink, 19)}${txt(700, 196, '[f(b) ; f(a)]', VERT, 22)}${txt(700, 226, 'l’ordre s’inverse', ROSE, 17)}` },
    { id: 'ouverte', label: 'Borne infinie', delay: 1200, svgContent: `
      ${axes(G3, 'm1j', { gx: [[0.8, 'a']], gy: [[2.6, 'L']] })}
      ${segX(G3, 0.8, 4.2)}${pointille(G3.x0, Y(G3, 2.6), G3.x0 + G3.w, Y(G3, 2.6), P.ink, 1.8)}
      ${courbe(G3, fG3, 0.2, 4.2)}
      ${pointille(X(G3, 0.8), Y(G3, fG3(0.8)), X(G3, 0), Y(G3, fG3(0.8)), P.muted, 1.6, '5 5')}
      ${segY(G3, fG3(0.8), 2.52)}${vide(G3, 0, 2.6, VERT, 6)}
      ${txt(250, 350, 'f croissante sur [a ; +∞[ :', P.ink, 18)}${txt(250, 390, 'f([a ; +∞[) =', P.ink, 19)}${txt(250, 428, '[f(a) ; L[', VERT, 22)}
      ${lim(250, 466, 'x → +∞', 'f(x) = L (non atteinte)', P.muted, 16)}` },
    { id: 'piege', label: 'Pas monotone', delay: 1600, svgContent: `
      ${axes(G4, 'm1j', { gx: [[0.6, 'a'], [3, 'b']] })}
      ${segX(G4, 0.6, 3)}${courbe(G4, fG4, 0, 4)}
      ${plein(G4, 2, fG4(2), VERT, 6)}${plein(G4, 0.6, fG4(0.6), VERT, 6)}
      ${pointille(X(G4, 2), Y(G4, fG4(2)), X(G4, 0), Y(G4, fG4(2)), P.muted, 1.6, '5 5')}${pointille(X(G4, 0.6), Y(G4, fG4(0.6)), X(G4, 0), Y(G4, fG4(0.6)), P.muted, 1.6, '5 5')}
      ${segY(G4, fG4(2), fG4(0.6))}
      ${txt(700, 350, 'f pas monotone :', ROSE, 19)}${txt(700, 390, 'on prend le plus bas', P.ink, 18)}${txt(700, 420, 'et le plus haut', P.ink, 18)}${txt(700, 458, '⚠ pas [f(a) ; f(b)]', ROSE, 20)}` },
  ],
  annotations: [
    { id: 'croissante', x: 40, y: 60, width: 420, height: 200, label: 'Croissante', description: 'f continue et strictement croissante : f([a ; b]) = [f(a) ; f(b)].', color: VERT },
    { id: 'decroissante', x: 490, y: 60, width: 400, height: 200, label: 'Décroissante', description: 'f continue et strictement décroissante : f([a ; b]) = [f(b) ; f(a)], l’ordre s’inverse.', color: VERT },
    { id: 'ouverte', x: 40, y: 300, width: 420, height: 185, label: 'Borne ouverte ou infinie', description: 'À une borne ouverte ou infinie, on prend la limite, et le crochet reste ouvert.', color: VERT },
    { id: 'piege', x: 490, y: 300, width: 400, height: 185, label: 'Piège', description: 'Si f n’est pas monotone, l’image va du minimum au maximum, pas de f(a) à f(b).', color: ROSE },
  ],
  highlights: [{ id: 'inverse', cx: 760, cy: 190, radius: 80, label: 'l’ordre s’inverse' }],
};

// ── K5 · TVI : ce qu'il faut, et deux pièges ───────────────────────────────────────────────────────────────────────
const T1: Cadre = { x0: 45, y0: 95, w: 225, h: 215, xmin: -0.4, xmax: 4.2, ymin: -2.2, ymax: 2.4 };
const T2: Cadre = { ...T1, x0: 335 };
const T3: Cadre = { ...T1, x0: 625 };
const fT1: Fn = x => 0.12 * x * x * x - 1.6 + 0.35 * x;   // strictement croissante sur [0,5 ; 3,5]
const fT2g: Fn = x => 0.3 * x - 1.6, fT2d: Fn = x => 0.3 * x + 0.3;
const fT3: Fn = x => 0.9 * (x - 0.9) * (x - 2) * (x - 3.1) - 0.0;
const racine = (f: Fn, a: number, b: number) => { for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return (a + b) / 2; };

export const MATH_CH1_TVI_PIEGES: ScientificSchema = {
  id: 'math_ch1_tvi_pieges',
  title: 'Croquis — TVI : les trois conditions, et ce qui arrive sans elles',
  subject: 'math',
  keywords: ['théorème des valeurs intermédiaires', 'TVI', 'solution unique', 'strictement monotone', 'continue sur [a ; b]', 'f(a) × f(b) < 0', 'au moins une solution', 'unicité'],
  metadata: {
    ...META, lesson: 'Le théorème des valeurs intermédiaires',
    learningObjectives: ['Citer les conditions : continue, strictement monotone, f(a) × f(b) < 0', 'Voir qu’une courbe qui saute peut ne pas couper l’axe', 'Voir qu’une courbe non monotone peut le couper plusieurs fois'],
    llmIntents: ['pourquoi faut-il la continuité dans le TVI', 'pourquoi la stricte monotonie donne l’unicité', 'montrer les pièges du TVI'],
    drawingSteps: ['Trois repères avec a et b', 'Courbe continue croissante : un seul α (vert)', 'Courbe qui saute par-dessus l’axe : aucune solution (rose)', 'Courbe en vague : trois solutions, pas d’unicité (rose)'],
  },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('m1t')}
      ${txt(450, 42, 'f(x) = 0 sur [a ; b] : quand peut-on conclure ?', JAUNE, 27, 'middle')}` },
    { id: 'bon', label: 'Les trois conditions', delay: 400, svgContent: `
      ${axes(T1, 'm1t', { gx: [[0.5, 'a'], [3.5, 'b']] })}
      ${courbe(T1, fT1, 0.5, 3.5)}${plein(T1, 0.5, fT1(0.5), ROSE, 6)}${plein(T1, 3.5, fT1(3.5), VERT, 6)}
      ${plein(T1, racine(fT1, 0.5, 3.5), 0)}${txt(X(T1, racine(fT1, 0.5, 3.5)) - 6, Y(T1, 0) - 14, 'α', JAUNE, 22)}
      ${txt(55, 350, 'continue', P.ink, 19)}${txt(55, 378, 'strictement croissante', P.ink, 19)}${txt(55, 406, 'f(a) × f(b) < 0', P.ink, 19)}
      ${txt(55, 446, '→ une solution unique α', VERT, 20)}` },
    { id: 'saut', label: 'Sans continuité', delay: 900, svgContent: `
      ${axes(T2, 'm1t', { gx: [[0.5, 'a'], [3.5, 'b']] })}
      ${courbe(T2, fT2g, 0.5, 2)}${courbe(T2, fT2d, 2, 3.5)}
      ${plein(T2, 2, fT2g(2), COURBE, 5)}${vide(T2, 2, fT2d(2), COURBE, 6)}
      ${plein(T2, 0.5, fT2g(0.5), ROSE, 6)}${plein(T2, 3.5, fT2d(3.5), VERT, 6)}
      ${txt(345, 350, 'f(a) × f(b) < 0 mais', P.ink, 19)}${txt(345, 378, 'f n’est pas continue :', ROSE, 19)}
      ${txt(345, 418, '⚠ la courbe saute', ROSE, 20)}${txt(345, 446, 'l’axe : aucune solution', ROSE, 20)}` },
    { id: 'vague', label: 'Sans monotonie', delay: 1400, svgContent: `
      ${axes(T3, 'm1t', { gx: [[0.4, 'a'], [3.6, 'b']] })}
      ${courbe(T3, fT3, 0.4, 3.6)}${plein(T3, 0.4, fT3(0.4), ROSE, 6)}${plein(T3, 3.6, fT3(3.6), VERT, 6)}
      ${[0.9, 2, 3.1].map((r, i) => plein(T3, r, 0) + txt(X(T3, r) - 8, Y(T3, 0) + (i === 1 ? -14 : 28), String(i + 1), JAUNE, 18)).join('')}
      ${txt(635, 350, 'continue, f(a) × f(b) < 0', P.ink, 19)}${txt(635, 378, 'mais pas monotone :', ROSE, 19)}
      ${txt(635, 418, '⚠ au moins une solution,', ROSE, 20)}${txt(635, 446, 'pas forcément unique', ROSE, 20)}
      ${txt(450, 496, 'existence : continue + f(a) × f(b) < 0 ; unicité : en plus, strictement monotone', P.muted, 17, 'middle')}` },
  ],
  annotations: [
    { id: 'bon', x: 35, y: 85, width: 260, height: 375, label: 'Solution unique', description: 'Continue, strictement monotone et f(a) × f(b) < 0 : f(x) = 0 a une solution unique α dans ]a ; b[.', color: VERT },
    { id: 'saut', x: 325, y: 85, width: 260, height: 375, label: 'Sans continuité', description: 'Une fonction qui n’est pas continue peut passer de négatif à positif sans jamais valoir 0.', color: ROSE },
    { id: 'vague', x: 615, y: 85, width: 260, height: 375, label: 'Sans monotonie', description: 'Sans stricte monotonie, le TVI donne au moins une solution, mais il peut y en avoir plusieurs.', color: ROSE },
  ],
  highlights: [{ id: 'alpha', cx: X(T1, racine(fT1, 0.5, 3.5)), cy: Y(T1, 0), radius: 60, label: 'une seule rencontre avec l’axe' }],
};

// ── K7 · Fonction réciproque : la démarche du national ─────────────────────────────────────────────────────────────
const RG: Cadre = { x0: 600, y0: 95, w: 250, h: 250, xmin: -1.6, xmax: 4.2, ymin: -1.6, ymax: 4.2 };
const fR: Fn = x => x * x - 2 * x;
const fRi: Fn = x => 1 + Math.sqrt(x + 1);

export const MATH_CH1_RECIPROQUE_METHODE: ScientificSchema = {
  id: 'math_ch1_reciproque_methode',
  title: 'Croquis — Fonction réciproque : existence, J = f(I), sens, expression',
  subject: 'math',
  keywords: ['fonction réciproque', 'f⁻¹', 'continue et strictement monotone', 'J = f(I)', 'même sens de variation', 'expression de f⁻¹(x)', 'résoudre f(y) = x', 'f⁻¹ n’est pas 1/f'],
  metadata: {
    ...META, lesson: 'La fonction réciproque',
    learningObjectives: ['Justifier l’existence de f⁻¹ par la continuité et la stricte monotonie', 'Déterminer J = f(I)', 'Donner le sens de variation de f⁻¹', 'Trouver f⁻¹(x) en résolvant f(y) = x avec y ∈ I'],
    llmIntents: ['les étapes pour montrer qu’une fonction admet une réciproque', 'comment trouver l’expression de f⁻¹', 'déterminer J = f(I)'],
    drawingSteps: ['Quatre étapes numérotées sur l’exemple f(x) = x² − 2x sur [1 ; +∞[', 'À droite : C_f, y = x et C_f⁻¹ calculées', 'En rose : f⁻¹ n’est pas 1/f ; y ≥ 1 donc on garde + √'],
  },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('m1r')}
      ${txt(450, 40, 'f(x) = x² − 2x sur I = [1 ; +∞[ : la réciproque en 4 étapes', JAUNE, 25, 'middle')}` },
    { id: 'existence', label: '① Existence', delay: 400, svgContent: `
      ${txt(30, 96, '①', JAUNE, 24)}${txt(64, 96, 'f continue et strictement croissante sur I', P.ink, 20)}
      ${txt(64, 124, '(f′(x) = 2(x − 1) > 0 sur ]1 ; +∞[)', P.muted, 17)}
      ${txt(64, 152, 'donc f admet une fonction réciproque f⁻¹', VERT, 20)}` },
    { id: 'J', label: '② J = f(I)', delay: 900, svgContent: `
      ${txt(30, 206, '②', JAUNE, 24)}${txt(64, 206, 'J = f(I) = [f(1) ; lim f(x)[ = [−1 ; +∞[', P.ink, 20)}
      ${txt(64, 232, 'f⁻¹ est définie sur J', VERT, 20)}` },
    { id: 'sens', label: '③ Sens', delay: 1300, svgContent: `
      ${txt(30, 284, '③', JAUNE, 24)}${txt(64, 284, 'même sens : f⁻¹ strictement croissante sur J', P.ink, 20)}` },
    { id: 'expression', label: '④ Expression', delay: 1700, svgContent: `
      ${txt(30, 336, '④', JAUNE, 24)}${txt(64, 336, 'x ∈ J, y ∈ I : f⁻¹(x) = y ⇔ f(y) = x', P.ink, 20)}
      ${txt(64, 366, '⇔ (y − 1)² = x + 1 ⇔ y − 1 = √(x + 1)', P.ink, 20)}
      ${txt(64, 392, '(y ≥ 1 : on garde la racine positive)', ROSE, 17)}
      <rect x="54" y="404" width="300" height="42" rx="10" fill="none" stroke="${VERT}" stroke-width="2.4"/>
      ${txt(66, 433, 'f⁻¹(x) = 1 + √(x + 1)', VERT, 22)}` },
    { id: 'figure', label: 'Les deux courbes', delay: 2100, svgContent: `
      ${axes(RG, 'm1r', { gx: [[1, '1'], [3, '3']], gy: [[1, '1'], [3, '3']] })}
      <line x1="${X(RG, -1.5)}" y1="${Y(RG, -1.5)}" x2="${X(RG, 4.1)}" y2="${Y(RG, 4.1)}" stroke="${P.ink}" stroke-width="1.6"/>
      ${txt(X(RG, -1.4), Y(RG, -0.9), 'y = x', P.ink, 17)}
      ${courbe(RG, fR, 1, 3.4)}${courbe(RG, fRi, -1, fR(3.4), VIOLET)}
      ${plein(RG, 1, -1, COURBE, 5)}${plein(RG, -1, 1, VIOLET, 5)}
      ${txt(X(RG, 2.45) + 10, Y(RG, 1.0), 'C<tspan font-size="13" dy="5">f</tspan>', COURBE, 19)}${txt(X(RG, -1.55), Y(RG, 2.35), 'C<tspan font-size="13" dy="5">f⁻¹</tspan>', VIOLET, 19)}
      ${txt(600, 420, '⚠ f⁻¹ n’est pas', ROSE, 20)}${frac(752, 422, '1', 'f', ROSE, 20, 26)}
      ${txt(600, 470, 'courbes symétriques par rapport à y = x', P.muted, 16)}` },
  ],
  annotations: [
    { id: 'existence', x: 20, y: 70, width: 540, height: 95, label: 'Existence', description: 'Continue et strictement monotone sur un intervalle I : f admet une fonction réciproque.', color: VERT },
    { id: 'J', x: 20, y: 180, width: 540, height: 65, label: 'J = f(I)', description: 'L’intervalle de définition de f⁻¹ se lit avec f(1) et la limite en +∞.', color: VERT },
    { id: 'expression', x: 20, y: 310, width: 540, height: 145, label: 'Expression', description: 'On résout f(y) = x d’inconnue y, en gardant y dans I.', color: VERT },
  ],
  highlights: [{ id: 'resultat', cx: 205, cy: 425, radius: 120, label: 'f⁻¹(x) = 1 + √(x + 1)' }],
};

// ── K9 · Racine n-ième : la réciproque de xⁿ, les règles, les pièges ──────────────────────────────────────────────
const NG: Cadre = { x0: 60, y0: 100, w: 300, h: 300, xmin: -0.3, xmax: 2.6, ymin: -0.3, ymax: 2.6 };

export const MATH_CH1_RACINE_N_REGLES: ScientificSchema = {
  id: 'math_ch1_racine_n_regles',
  title: 'Croquis — Racine n-ième : réciproque de xⁿ, règles et pièges',
  subject: 'math',
  keywords: ['racine n-ième', 'racine cubique', 'ⁿ√x', 'réciproque de x puissance n', 'règles des racines', 'puissance rationnelle', 'équation xⁿ = a', 'x^(1/n)'],
  metadata: {
    ...META, lesson: 'Racine n-ième et puissances rationnelles',
    learningObjectives: ['Voir ⁿ√ comme la réciproque de x ↦ xⁿ sur [0 ; +∞[', 'Appliquer les règles du produit, du quotient et des puissances', 'Éviter ⁿ√(a + b) = ⁿ√a + ⁿ√b'],
    llmIntents: ['expliquer la racine n-ième', 'règles de calcul des racines n-ièmes', 'résoudre xⁿ = a'],
    drawingSteps: ['Repère : y = x³ et y = ∛x calculées, symétriques par rapport à y = x', 'À droite : les règles (blanc), les résultats (vert), les pièges (rose)'],
  },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('m1n')}
      ${txt(450, 42, 'ⁿ√ défait la puissance n (x ≥ 0)', JAUNE, 28, 'middle')}` },
    { id: 'figure', label: 'x³ et ∛x', delay: 400, svgContent: `
      ${axes(NG, 'm1n', { gx: [[1, '1'], [2, '2']], gy: [[1, '1'], [2, '2']] })}
      <line x1="${X(NG, -0.2)}" y1="${Y(NG, -0.2)}" x2="${X(NG, 2.5)}" y2="${Y(NG, 2.5)}" stroke="${P.ink}" stroke-width="1.6"/>
      ${txt(X(NG, 2.0), Y(NG, 2.45), 'y = x', P.ink, 17)}
      ${courbe(NG, x => x * x * x, 0, 1.38)}${courbe(NG, x => Math.cbrt(x), 0, 2.55, VIOLET)}
      ${plein(NG, 1, 1, JAUNE, 6)}
      ${txt(X(NG, 1.12), Y(NG, 2.5), 'y = x³', COURBE, 19)}${txt(X(NG, 1.7), Y(NG, Math.cbrt(2)) + 30, 'y = ∛x', VIOLET, 19)}
      ${txt(60, 460, '∛8 = 2 car 2³ = 8', VERT, 21)}` },
    { id: 'regles', label: 'Règles', delay: 900, svgContent: `
      ${txt(430, 112, 'a ≥ 0, b ≥ 0 :', P.muted, 18)}
      ${txt(430, 150, 'ⁿ√a × ⁿ√b = ⁿ√(ab)', P.ink, 21)}
      ${txt(430, 200, '(ⁿ√a)ⁿ = a', P.ink, 21)}${txt(600, 200, 'ⁿ√(aⁿ) = a', P.ink, 21)}
      ${txt(430, 250, 'x > 0 : x<tspan font-size="14" dy="-10">1/n</tspan><tspan dy="10"> = ⁿ√x</tspan>', P.ink, 21)}
      ${txt(430, 296, 'xⁿ = a (a > 0) :', P.ink, 20)}
      ${txt(450, 326, 'n impair → x = ⁿ√a', VERT, 20)}
      ${txt(450, 354, 'n pair → x = ⁿ√a ou x = −ⁿ√a', VERT, 20)}` },
    { id: 'pieges', label: 'Pièges', delay: 1400, svgContent: `
      ${txt(430, 410, '⚠ ⁿ√(a + b) ≠ ⁿ√a + ⁿ√b', ROSE, 21)}
      ${txt(430, 446, '⚠ ⁿ√x n’existe que pour x ≥ 0', ROSE, 20)}
      ${txt(430, 482, '⚠ √(x²) = |x|, pas x', ROSE, 20)}` },
  ],
  annotations: [
    { id: 'figure', x: 40, y: 80, width: 340, height: 400, label: 'Réciproque', description: 'ⁿ√ est la réciproque de x ↦ xⁿ sur [0 ; +∞[ : courbes symétriques par rapport à y = x.', color: VIOLET },
    { id: 'pieges', x: 420, y: 385, width: 460, height: 110, label: 'Pièges', description: 'La racine d’une somme n’est pas la somme des racines.', color: ROSE },
  ],
  highlights: [{ id: 'un', cx: X(NG, 1), cy: Y(NG, 1), radius: 40, label: '(1 ; 1) sur les deux courbes' }],
};
