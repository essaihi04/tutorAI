import type { ScientificSchema } from './types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, BAC_PENCIL_PALETTE_ID, pencilDefs } from './pencilPalette';
import { M, craie, repere, axes, asymptote, courbe, courbeQuiSeTrace, pointQuiFile, pointQuiParcourt, surLaCourbe, longueurDe, apparait, type Repere } from './mathsAnimeSvg';

/**
 * Les quatre formes indéterminées MONTRÉES (05/12/2026) : chacune sur un exemple exact, dont la courbe se trace et dont
 * le point file vers la limite. Quatre F.I., quatre limites différentes (2, 2, 0, 1/2) : une F.I. n'est jamais un résultat.
 */
const FI_P = 'math-fi';
const fiPanneau = (x0: number, y0: number, R: Repere, f: (x: number) => number, a: number, b: number, depart: number, arrivee: number,
  couleur: string, forme: string, expr: string, tend: string, res: string, extra = '') => `
      ${axes(R, FI_P, { gx: [], gy: [], nomX: '', nomY: '', origine: false })}${extra}
      ${courbeQuiSeTrace(R, f, a, b, { trace: 1.8, tient: 7.2, n: 300 })}
      ${pointQuiFile(R, f, depart, arrivee, { duree: 4, tient: 1.5, loi: u => 1 - Math.pow(1 - u, 2) })}
      ${craie(x0 + 262, y0 + 36, forme, { couleur, taille: 30 })}
      ${craie(x0 + 262, y0 + 80, expr, { taille: 19 })}
      ${craie(x0 + 262, y0 + 116, tend, { couleur: M.faible, taille: 18 })}
      ${craie(x0 + 262, y0 + 156, res, { couleur: M.positif, taille: 24 })}`;
const fiR1 = repere(50, 50, 200, 160, -0.5, 3, -0.5, 4);
const fiR2 = repere(480, 50, 200, 160, 0, 30, -0.2, 2.6);
const fiR3 = repere(50, 300, 200, 160, 0, 1.6, -0.5, 0.8);
const fiR4 = repere(480, 300, 200, 160, 0, 20, -0.08, 0.72);

export const MATH_CROQUIS_FORMES_INDETERMINEES: ScientificSchema = {
  id: 'math_croquis_formes_indeterminees',
  title: 'Les quatre formes indéterminées — quatre limites différentes',
  subject: 'math',
  keywords: ['formes indéterminées', 'FI limites', 'zéro sur zéro', 'infini sur infini', 'zéro fois infini', 'infini moins infini', 'lever une indétermination exemples'],
  metadata: {
    courseId: 'math_ch1_limits', chapter: 'Limites et continuité', lesson: 'Lever une forme indéterminée',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1',
    sourceUrl: 'https://www.youtube.com/watch?v=rhN5zNtTiuE', sourceTeacher: 'Mouad Tahiri',
    sourceVideoTitle: 'Séance N°1 : Les limites - 2bac astuces et méthode', auditStatus: 'video_reviewed',
    sourceTimecodes: ['04:20–06:00 · rappel au tableau des quatre formes indéterminées'],
    learningObjectives: ['Reconnaître une forme indéterminée sans lui attribuer une valeur', 'Choisir ensuite une transformation algébrique adaptée'],
    llmIntents: ['dessiner la carte des formes indéterminées', 'rappeler les quatre FI en limites'],
    drawingSteps: ['0/0 : (x²−1)/(x−1) se trace, le point file vers le trou (1 ; 2)', '∞/∞ : (2x+1)/(x+3) file vers y = 2', '0×∞ : x·ln x file vers l’origine', '∞−∞ : √(x²+x) − x file vers y = 1/2', 'Conclure : une F.I. se transforme, elle n’est pas un résultat'],
  },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'zero_zero', label: '0/0', delay: 0, svgContent: `${pencilDefs(FI_P)}${fiPanneau(50, 40, fiR1, x => x + 1, -0.5, 3, 0.1, 0.985, P.input, '0 / 0', '(x²−1)/(x−1)', 'x → 1', '→ 2',
      `${asymptote(fiR1, { y: 2 }, { couleur: M.faible })}<circle cx="${fiR1.X(1)}" cy="${fiR1.Y(2)}" r="7" fill="#0f172a" stroke="${P.control}" stroke-width="3"/>${craie(fiR1.X(0) - 8, fiR1.Y(2) - 6, '2', { couleur: M.faible, taille: 17, ancre: 'end' })}`)}` },
    { id: 'inf_inf', label: '∞/∞', delay: 400, svgContent: fiPanneau(480, 40, fiR2, x => (2 * x + 1) / (x + 3), 0, 30, 0.5, 30, P.observed, '∞ / ∞', '(2x+1)/(x+3)', 'x → +∞', '→ 2', asymptote(fiR2, { y: 2 }) + craie(fiR2.X(0) - 8, fiR2.Y(2) + 6, '2', { couleur: M.faible, taille: 17, ancre: 'end' })) },
    { id: 'zero_inf', label: '0×∞', delay: 800, svgContent: fiPanneau(50, 290, fiR3, x => x * Math.log(x), 0.0005, 1.6, 1.4, 0.002, P.control, '0 × ∞', 'x · ln x', 'x → 0⁺', '→ 0') },
    { id: 'inf_moins_inf', label: '∞−∞', delay: 1200, svgContent: `${fiPanneau(480, 290, fiR4, x => Math.sqrt(x * x + x) - x, 0, 20, 0.05, 20, P.reference, '∞ − ∞', '√(x²+x) − x', 'x → +∞', '→ 1/2', asymptote(fiR4, { y: 0.5 }) + craie(fiR4.X(0) - 8, fiR4.Y(0.5) + 6, '1/2', { couleur: M.faible, taille: 17, ancre: 'end' }))}
      ${craie(450, 272, 'F.I. ⇒ transformer', { couleur: P.alert, taille: 22, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'fi', x: 40, y: 30, width: 820, height: 470, label: 'Formes indéterminées', description: 'Ces écritures signalent que les règles opératoires usuelles ne suffisent pas : quatre formes indéterminées, quatre limites différentes. Il faut transformer l’expression : factoriser, conjugué, terme dominant.', color: P.alert },
  ],
  highlights: [{ id: 'center', cx: 450, cy: 265, radius: 90, label: 'Transformer avant de conclure' }],
};

/**
 * Factorisation MONTRÉE (05/12/2026) : a² − b² se construit sous les yeux — du carré a × a on retire le carré b × b,
 * puis la bande du bas glisse et pivote pour former le rectangle (a + b) × (a − b). En bas, P(x) = x³ − 2x² − x + 2
 * exacte : le point la parcourt et s'arrête sur ses racines −1, 1, 2 (P(a) = 0 ⇒ facteur x − a).
 */
const FA_P = 'math-fact';
const faPuzzle = (() => {
  const x = 90, y = 64, a = 170, b = 70, T = 9;
  const kt = 'keyTimes="0;0.22;0.5;0.86;1"';
  const an = (att: string, v: (number | string)[]) => `<animate attributeName="${att}" values="${v.join(';')}" ${kt} dur="${T}s" repeatCount="indefinite"/>`;
  const opApres = an('opacity', [0, 0, 1, 1, 0]), opAvant = an('opacity', [1, 1, 0, 0, 1]);
  return `<rect x="${x}" y="${y}" width="${a}" height="${a - b}" fill="${P.input}" fill-opacity="0.45" stroke="${P.input}" stroke-width="3"/>
    <rect x="${x}" y="${y + a - b}" width="${a - b}" height="${b}" fill="${P.positive}" fill-opacity="0.45" stroke="${P.positive}" stroke-width="3">${an('x', [x, x, x + a, x + a, x])}${an('y', [y + a - b, y + a - b, y, y, y + a - b])}${an('width', [a - b, a - b, b, b, a - b])}${an('height', [b, b, a - b, a - b, b])}</rect>
    <rect x="${x + a - b}" y="${y + a - b}" width="${b}" height="${b}" fill="none" stroke="${P.alert}" stroke-width="2.4" stroke-dasharray="7 6">${opAvant}</rect>
    <g>${opAvant}${craie(x + a / 2, y - 12, 'a', { taille: 22, ancre: 'middle' })}${craie(x - 12, y + a / 2, 'a', { taille: 22, ancre: 'end' })}${craie(x + a - b / 2, y + a + 26, 'b', { couleur: P.alert, taille: 22, ancre: 'middle' })}${craie(x + a / 2, y + a + 58, 'a² − b²', { couleur: P.control, taille: 24, ancre: 'middle' })}</g>
    <g opacity="0">${opApres}${craie(x + (a + b) / 2, y - 12, 'a + b', { taille: 22, ancre: 'middle' })}${craie(x - 12, y + (a - b) / 2 + 8, 'a − b', { taille: 22, ancre: 'end' })}${craie(x + (a + b) / 2, y + a - b + 40, '(a − b)(a + b)', { couleur: P.control, taille: 24, ancre: 'middle' })}</g>`;
})();
const faR = repere(80, 362, 360, 140, -1.4, 2.5, -2.5, 2.5);
const faP = (x: number) => x * x * x - 2 * x * x - x + 2;

export const MATH_CROQUIS_BOITE_FACTORISATION: ScientificSchema = {
  id: 'math_croquis_boite_factorisation',
  title: 'Factoriser — a² − b² construit, racines d’un polynôme',
  subject: 'math',
  keywords: ['factorisation limite', 'identités remarquables', 'a carré moins b carré', 'a cube moins b cube', 'racine polynôme', 'lever 0 sur 0', 'facteur x moins a'],
  metadata: {
    courseId: 'math_ch1_limits', chapter: 'Limites et continuité', lesson: 'Lever une forme indéterminée',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1',
    sourceUrl: 'https://www.youtube.com/watch?v=rhN5zNtTiuE', sourceTeacher: 'Mouad Tahiri',
    sourceVideoTitle: 'Séance N°1 : Les limites - 2bac astuces et méthode', auditStatus: 'video_reviewed',
    sourceTimecodes: ['04:30–11:00 · identités remarquables et factorisation', '14:30–22:30 · factoriser par x−a lorsque P(a)=0'],
    learningObjectives: ['Choisir une identité remarquable pour factoriser', 'Extraire le facteur x−a d’un polynôme qui s’annule en a'],
    llmIntents: ['dessiner la boîte des identités remarquables', 'montrer les factorisations utiles pour une limite'],
    drawingSteps: ['Carré a × a, on retire le carré b × b', 'La bande glisse : rectangle (a − b)(a + b)', 'Écrire les identités de degré deux et trois', 'P(x) = x³ − 2x² − x + 2 se trace, le point s’arrête sur les racines', 'P(1) = 0 ⇒ P(x) = (x − 1)Q(x)'],
  },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'carre', label: 'a² − b²', delay: 0, svgContent: `${pencilDefs(FA_P)}${faPuzzle}` },
    { id: 'identites', label: 'Identités', delay: 500, svgContent: `
      ${craie(470, 90, 'ab − ac = a(b − c)', { couleur: P.observed, taille: 23 })}
      ${craie(470, 145, 'a² − b² = (a − b)(a + b)', { couleur: P.control, taille: 23 })}
      ${craie(470, 200, 'a³ − b³ = (a − b)(a² + ab + b²)', { couleur: P.positive, taille: 21 })}
      ${craie(470, 255, 'a³ + b³ = (a + b)(a² − ab + b²)', { couleur: P.reference, taille: 21 })}` },
    { id: 'racine', label: 'Facteur x−a', delay: 1000, svgContent: `
      ${axes(faR, FA_P, { gx: [-1, 1, 2], gy: [], nomY: '' })}
      ${courbeQuiSeTrace(faR, faP, -1.4, 2.5, { trace: 2.4, tient: 6.6 })}
      ${pointQuiFile(faR, faP, -1.4, 2.5, { duree: 6, tient: 1 })}
      ${[-1, 1, 2].map(r => `<circle cx="${faR.X(r)}" cy="${faR.Y(0)}" r="8" fill="none" stroke="${P.positive}" stroke-width="3"/>`).join('')}
      ${craie(500, 410, 'P(1) = 0', { couleur: P.control, taille: 23 })}
      ${craie(500, 450, '⇒ P(x) = (x − 1)Q(x)', { couleur: P.positive, taille: 23 })}
      ${craie(500, 490, 'simplifier pour x ≠ 1', { couleur: P.alert, taille: 19 })}
      ${craie(500, 370, 'P(x) = x³ − 2x² − x + 2', { couleur: M.courbe, taille: 21 })}` },
  ],
  annotations: [
    { id: 'carre', x: 30, y: 40, width: 400, height: 290, label: 'a² − b²', description: 'Du carré de côté a on retire le carré de côté b ; la bande restante pivote et forme un rectangle de côtés a − b et a + b : a² − b² = (a − b)(a + b).', color: P.control },
    { id: 'toolbox', x: 450, y: 50, width: 420, height: 230, label: 'Identités', description: 'La factorisation fait apparaître un facteur commun qui peut être simplifié avant le passage à la limite.', color: P.observed },
    { id: 'root', x: 60, y: 325, width: 810, height: 180, label: 'Facteur x − a', description: 'P s’annule en −1, 1 et 2. Si P(a) = 0, on peut écrire P(x) = (x − a)Q(x) ; on simplifie par x − a seulement pour x différent de a, puis on calcule la limite.', color: P.positive },
  ],
  highlights: [{ id: 'root', cx: 600, cy: 440, radius: 130, label: 'Facteur x−a' }],
};

/**
 * Lever 0/0, MONTRÉ (05/12/2026) : (x² − 4)/(3x − 6) se simplifie en (x + 2)/3 pour x ≠ 2. La droite exacte se trace avec
 * son trou en (2 ; 4/3) ; deux points s'en approchent par la gauche et par la droite, et les valeurs du tableau
 * s'écrivent l'une après l'autre. À droite, les étapes apparaissent dans l'ordre : remplacer, factoriser, simplifier, conclure.
 */
const ST_P = 'math-flow';
const stR = repere(70, 70, 360, 300, -0.5, 4, -0.2, 2.3);
const stF = (x: number) => (x + 2) / 3;
const stEtapes: [string, string, number][] = [
  ['x = 2 : 0/0', P.alert, 24],
  ['(x − 2)(x + 2) / 3(x − 2)', P.ink, 22],
  ['= (x + 2)/3   (x ≠ 2)', P.control, 22],
  ['lim = (2 + 2)/3 = 4/3', P.positive, 24],
];
const stFleches = ['factoriser', 'simplifier', 'remplacer'];

export const MATH_CROQUIS_STRATEGIE_FI: ScientificSchema = {
  id: 'math_croquis_strategie_fi',
  title: 'Lever 0/0 — remplacer, factoriser, simplifier',
  subject: 'math',
  keywords: ['méthode limite 0 sur 0', '0/0', 'lever une indétermination', 'stratégie forme indéterminée', 'substitution factorisation simplification', 'limite quotient polynômes', 'x carré moins 4'],
  metadata: {
    courseId: 'math_ch1_limits', chapter: 'Limites et continuité', lesson: 'Lever une forme indéterminée',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1',
    sourceUrl: 'https://www.youtube.com/watch?v=rhN5zNtTiuE', sourceTeacher: 'Mouad Tahiri',
    sourceVideoTitle: 'Séance N°1 : Les limites - 2bac astuces et méthode', auditStatus: 'video_reviewed',
    sourceTimecodes: ['05:00–08:30 · exemple (x²−4)/(3x−6)', '12:00–22:30 · méthode répétée sur des polynômes de degré supérieur'],
    learningObjectives: ['Structurer la résolution d’une limite donnant 0/0', 'Justifier la factorisation puis la simplification au voisinage du point'],
    llmIntents: ['dessiner l’algorithme pour lever zéro sur zéro', 'résoudre graphiquement la méthode factoriser simplifier remplacer'],
    drawingSteps: ['Remplacer x par 2 : 0/0', 'Factoriser numérateur et dénominateur', 'Simplifier le facteur x − 2', 'Remplacer de nouveau : 4/3', 'Sur la courbe : deux points approchent le trou (2 ; 4/3)'],
  },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'courbe', label: 'Courbe trouée', delay: 0, svgContent: `${pencilDefs(ST_P)}
      ${axes(stR, ST_P, { gx: [1, 2, 3], gy: [1, 2] })}
      ${courbeQuiSeTrace(stR, stF, -0.5, 4, { trace: 1.8, tient: 7.2 })}
      ${asymptote(stR, { x: 2 }, { couleur: M.faible })}${asymptote(stR, { y: 4 / 3 }, { couleur: M.faible })}
      <circle cx="${stR.X(2)}" cy="${stR.Y(4 / 3)}" r="9" fill="#0f172a" stroke="${P.control}" stroke-width="3.5"/>
      ${pointQuiFile(stR, stF, 0.2, 1.97, { duree: 4, tient: 1.5, projection: true, loi: u => 1 - Math.pow(1 - u, 2) })}
      ${pointQuiFile(stR, stF, 3.8, 2.03, { duree: 4, tient: 1.5, projection: true, couleur: P.positive, loi: u => 1 - Math.pow(1 - u, 2) })}
      ${craie(stR.X(-0.4), stR.Y(4 / 3) - 10, '4/3', { couleur: P.control, taille: 20 })}
      ${craie(80, 50, 'f(x) = (x² − 4)/(3x − 6)', { couleur: M.courbe, taille: 20 })}
      ${[['1,9', '1,3'], ['1,99', '1,33'], ['2,01', '1,337'], ['2,1', '1,37']].map(([x, y], i) => `<g opacity="0">${apparait(i, 4, { dur: 7.5, fin: 2 })}${craie(90 + 92 * i, 422, x, { couleur: M.faible, taille: 18, ancre: 'middle' })}${craie(90 + 92 * i, 452, y, { couleur: P.control, taille: 18, ancre: 'middle' })}</g>`).join('')}
      ${craie(52, 422, 'x', { couleur: M.faible, taille: 18, ancre: 'end' })}${craie(52, 452, 'f(x)', { couleur: P.control, taille: 18, ancre: 'end' })}` },
    { id: 'etapes', label: 'Étapes', delay: 600, svgContent: `
      ${stEtapes.map(([t, c, k], i) => `<g opacity="0">${apparait(i * 2, 8, { dur: 10, fin: 3 })}${craie(500, 92 + 120 * i, t, { couleur: c, taille: k })}</g>`).join('')}
      ${stFleches.map((t, i) => `<g opacity="0">${apparait(i * 2 + 1, 8, { dur: 10, fin: 3 })}<line x1="520" y1="${108 + 120 * i}" x2="520" y2="${170 + 120 * i}" stroke="${P.positive}" stroke-width="3.5" marker-end="url(#${ST_P}-green-arrow)"/>${craie(540, 146 + 120 * i, t, { couleur: P.positive, taille: 19 })}</g>`).join('')}` },
  ],
  annotations: [
    { id: 'detect', x: 40, y: 30, width: 420, height: 440, label: 'Le trou', description: 'La fonction n’est pas définie en 2, mais quand x s’approche de 2 par la gauche ou par la droite, f(x) s’approche de 4/3.', color: P.control },
    { id: 'solve', x: 480, y: 50, width: 400, height: 440, label: 'Lever 0/0', description: 'La substitution donne 0/0 : on factorise, on simplifie par x − 2 pour x voisin de 2, puis on remplace de nouveau : la limite vaut 4/3.', color: P.positive },
  ],
  highlights: [{ id: 'workflow', cx: 250, cy: 220, radius: 120, label: 'Remplacer → transformer → conclure' }],
};

/**
 * Un trou, mais une limite finie (05/12/2026) : f(x) = (x² − 1)/(x − 1) vaut x + 1 sauf en 1. La droite EXACTE se trace,
 * le trou (1 ; 2) reste vide ; deux points s'en approchent par la gauche et par la droite, et les valeurs s'écrivent.
 */
const TR_P = 'math-hole';
const trR = repere(110, 60, 420, 380, -1.5, 3, -0.6, 4.2);

export const MATH_CROQUIS_TROU_LIMITE: ScientificSchema = {
  id: 'math_croquis_trou_limite',
  title: 'Un trou, mais une limite finie',
  subject: 'math',
  keywords: ['trou dans la courbe', 'limite finie fonction non définie', 'x carré moins 1 sur x moins 1', 'limite en 1 égale 2', 'prolongement par continuité'],
  metadata: {
    courseId: 'math_ch1_limits', chapter: 'Limites et continuité', lesson: 'Calculer — reconnaître puis lever une indétermination',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Distinguer valeur f(a) et limite quand x tend vers a', 'Interpréter une simplification valable au voisinage de a'],
    llmIntents: ['dessiner une droite avec un trou', 'expliquer pourquoi la limite existe même si f de a n’existe pas'],
    drawingSteps: ['Tracer les axes et la droite exacte y = x + 1', 'Laisser vide le point (1 ; 2)', 'Deux points approchent le trou par la gauche et par la droite', 'Les valeurs 1,9 ; 1,99 ; 2,01 ; 2,1 s’écrivent', 'f non définie en 1, mais limite égale à 2'],
  },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'repere', label: 'Repère', delay: 0, svgContent: `${pencilDefs(TR_P)}
      ${axes(trR, TR_P, { gx: [-1, 1, 2], gy: [1, 2, 3] })}
      ${asymptote(trR, { x: 1 }, { couleur: M.faible })}${asymptote(trR, { y: 2 }, { couleur: M.faible })}` },
    { id: 'courbe', label: 'Courbe trouée', delay: 400, svgContent: `
      ${courbeQuiSeTrace(trR, x => x + 1, -1.5, 3, { trace: 1.8, tient: 7.2 })}
      <circle cx="${trR.X(1)}" cy="${trR.Y(2)}" r="11" fill="#0f172a" stroke="${P.control}" stroke-width="4"/>
      ${pointQuiFile(trR, x => x + 1, -0.6, 0.97, { duree: 4, tient: 1.5, projection: true, loi: u => 1 - Math.pow(1 - u, 2) })}
      ${pointQuiFile(trR, x => x + 1, 2.7, 1.03, { duree: 4, tient: 1.5, projection: true, couleur: P.positive, loi: u => 1 - Math.pow(1 - u, 2) })}
      ${craie(600, 70, 'f(x) = (x² − 1)/(x − 1)', { couleur: M.courbe, taille: 22 })}
      ${craie(600, 108, '= x + 1 si x ≠ 1', { couleur: M.courbe, taille: 20 })}
      ${craie(trR.X(1) + 18, trR.Y(2) + 34, 'f(1) : non définie', { couleur: P.control, taille: 19 })}` },
    { id: 'approche', label: 'Approche bilatérale', delay: 900, svgContent: `
      ${craie(600, 200, 'x', { couleur: M.faible, taille: 19 })}${craie(700, 200, 'f(x)', { couleur: P.control, taille: 19 })}
      ${[['0,9', '1,9'], ['0,99', '1,99'], ['1,01', '2,01'], ['1,1', '2,1']].map(([x, y], i) => `<g opacity="0">${apparait(i, 4, { dur: 7.5, fin: 2 })}${craie(600, 236 + 32 * i, x, { couleur: i < 2 ? M.point : P.positive, taille: 19 })}${craie(700, 236 + 32 * i, y, { couleur: P.control, taille: 19 })}</g>`).join('')}
      ${craie(600, 400, 'x → 1⁻ et x → 1⁺', { couleur: P.reference, taille: 21 })}
      ${craie(600, 444, 'f(x) → 2', { couleur: P.positive, taille: 28 })}` },
  ],
  annotations: [
    { id: 'hole', x: 330, y: 150, width: 260, height: 120, label: 'Valeur absente', description: 'Le point (1 ; 2) ne fait pas partie de la courbe : f(1) n’existe pas, car le dénominateur s’annule.', color: P.control },
    { id: 'limit', x: 590, y: 175, width: 290, height: 290, label: 'Limite présente', description: 'Les valeurs de f(x) s’approchent de 2 aussi bien à gauche qu’à droite de 1 : la limite en 1 vaut 2.', color: P.positive },
  ],
  highlights: [{ id: 'distinction', cx: 343, cy: 234, radius: 90, label: 'f(1) ≠ limite en 1' }],
};

export const MATH_CROQUIS_ASYMPTOTES: ScientificSchema = {
  id: 'math_croquis_asymptotes',
  title: 'Croquis au crayon — Asymptotes verticale et horizontale',
  subject: 'math',
  keywords: ['asymptote verticale horizontale', 'limite infinie en a', 'limite finie à infini', 'x égale a y égale L', 'fonction 1 sur x'],
  metadata: {
    courseId: 'math_ch1_limits', chapter: 'Limites et continuité', lesson: 'Asymptotes — traduire une limite en géométrie',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Associer chaque type de limite à l’équation correcte de l’asymptote', 'Lire les comportements unilatéraux près d’une asymptote verticale'],
    llmIntents: ['dessiner asymptote verticale et horizontale', 'expliquer x égale a contre y égale L'],
    drawingSteps: ['Tracer le repère', 'Dessiner x=a en pointillés', 'Dessiner y=L en pointillés', 'Tracer deux branches qui s’en approchent', 'Écrire les limites justificatives'],
  },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'repere', label: 'Repère et asymptotes', delay: 0, svgContent: `${pencilDefs('math-asym')}
      <path d="M80 285 L825 285" stroke="${P.ink}" stroke-width="4" marker-end="url(#math-asym-arrow)"/><path d="M360 475 L360 45" stroke="${P.ink}" stroke-width="4" marker-end="url(#math-asym-arrow)"/>
      <line x1="510" y1="55" x2="510" y2="475" stroke="${P.alert}" stroke-width="4" stroke-dasharray="10 8"/><text x="525" y="85" font-size="23" fill="${P.alert}" font-family="${FONT}">x = a</text>
      <line x1="80" y1="170" x2="825" y2="170" stroke="${P.reference}" stroke-width="4" stroke-dasharray="10 8"/><text x="740" y="155" font-size="23" fill="${P.reference}" font-family="${FONT}">y = L</text>` },
    { id: 'branches', label: 'Branches', delay: 500, svgContent: `
      <path d="M90 420 C250 385 405 330 465 200 C492 140 503 85 507 55" fill="none" stroke="${P.input}" stroke-width="5"/>
      <path d="M514 475 C525 385 550 300 610 235 C670 180 735 172 820 170" fill="none" stroke="${P.positive}" stroke-width="5"/>
      <path d="M455 110 L500 65" stroke="${P.alert}" stroke-width="4" marker-end="url(#math-asym-alert-arrow)"/><path d="M700 210 L800 180" stroke="${P.positive}" stroke-width="4" marker-end="url(#math-asym-green-arrow)"/>` },
    { id: 'justifications', label: 'Limites justificatives', delay: 950, svgContent: `
      <rect x="55" y="40" width="330" height="105" rx="20" fill="none" stroke="${P.alert}" stroke-width="3"/><text x="220" y="80" text-anchor="middle" font-size="20" fill="${P.alert}" font-family="${FONT}">x → a : f(x) → ±∞</text><text x="220" y="117" text-anchor="middle" font-size="20" fill="${P.ink}" font-family="${FONT}">⇒ verticale x = a</text>
      <rect x="560" y="350" width="315" height="105" rx="20" fill="none" stroke="${P.reference}" stroke-width="3"/><text x="717" y="390" text-anchor="middle" font-size="20" fill="${P.reference}" font-family="${FONT}">x → ±∞ : f(x) → L</text><text x="717" y="427" text-anchor="middle" font-size="20" fill="${P.ink}" font-family="${FONT}">⇒ horizontale y = L</text>` },
  ],
  annotations: [
    { id: 'vertical', x: 430, y: 40, width: 105, height: 440, label: 'Asymptote verticale', description: 'La variable x approche une valeur finie a tandis que f(x) devient infinie.', color: P.alert },
    { id: 'horizontal', x: 550, y: 130, width: 330, height: 80, label: 'Asymptote horizontale', description: 'À l’infini sur l’axe des x, la courbe se rapproche d’une hauteur finie L.', color: P.reference },
  ],
  highlights: [{ id: 'equations', cx: 510, cy: 170, radius: 170, label: 'x=a ou y=L' }],
};

/**
 * Le TVI CONSTRUIT (05/12/2026) : f(x) = x³ + x − 1, continue et strictement croissante sur [0 ; 1], f(0) = −1 < 0 < 1 = f(1).
 * La courbe EXACTE se trace ; le point part de (a ; f(a)) et la parcourt sans saut ; il traverse forcément l'axe :
 * en α ≈ 0,68, la racine (unique, car f est strictement croissante).
 */
const TV_P = 'math-tvi';
const tvF = (x: number) => x * x * x + x - 1;
const tvR = repere(110, 50, 440, 400, -0.3, 1.3, -1.6, 1.8);
const tvAlpha = (() => { let u = 0, v = 1; for (let k = 0; k < 60; k++) { const m = (u + v) / 2; if (tvF(m) < 0) u = m; else v = m; } return u; })();
const tvBande = `<rect x="${tvR.x0}" y="${tvR.Y(1).toFixed(1)}" width="${tvR.w}" height="${(tvR.Y(-1) - tvR.Y(1)).toFixed(1)}" fill="${P.observed}" fill-opacity="0.08"/>
  <line x1="${tvR.x0}" y1="${tvR.Y(1).toFixed(1)}" x2="${tvR.X(1).toFixed(1)}" y2="${tvR.Y(1).toFixed(1)}" stroke="${P.positive}" stroke-width="1.8" stroke-dasharray="6 6"/>
  <line x1="${tvR.x0}" y1="${tvR.Y(-1).toFixed(1)}" x2="${tvR.X(0).toFixed(1)}" y2="${tvR.Y(-1).toFixed(1)}" stroke="${P.alert}" stroke-width="1.8" stroke-dasharray="6 6"/>`;
const tvRacine = (() => { // α s'allume quand le point la traverse (le point part à 0 s et met 5 s pour aller de 0 à 1)
  const pts = surLaCourbe(tvR, tvF, 0, 1, 200), L = longueurDe(pts), La = longueurDe(surLaCourbe(tvR, tvF, 0, tvAlpha, 200));
  const T = 6.5, t = 5 * La / L, kt = `0;${(t / T).toFixed(3)};${((t + 0.15) / T).toFixed(3)};0.97;1`;
  const op = `<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="${kt}" dur="${T}s" repeatCount="indefinite"/>`;
  return `<g opacity="0">${op}<circle cx="${tvR.X(tvAlpha).toFixed(1)}" cy="${tvR.Y(0).toFixed(1)}" r="12" fill="none" stroke="${P.control}" stroke-width="4"/>
    <line x1="${tvR.X(tvAlpha).toFixed(1)}" y1="${tvR.Y(0).toFixed(1)}" x2="${tvR.X(tvAlpha).toFixed(1)}" y2="${(tvR.Y(0) + 40).toFixed(1)}" stroke="${P.control}" stroke-width="2.4" stroke-dasharray="6 5"/>
    ${craie(tvR.X(tvAlpha), tvR.Y(0) + 66, 'α ≈ 0,68', { couleur: P.control, taille: 22, ancre: 'middle' })}</g>`;
})();

export const MATH_CROQUIS_TVI: ScientificSchema = {
  id: 'math_croquis_tvi',
  title: 'Théorème des valeurs intermédiaires — le point traverse l’axe',
  subject: 'math',
  keywords: ['théorème valeurs intermédiaires', 'TVI solution f x égale zéro', 'continuité intervalle', 'changement de signe', 'existence unicité racine'],
  metadata: {
    courseId: 'math_ch1_limits', chapter: 'Limites et continuité', lesson: 'Continuité et TVI — existence puis unicité',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Vérifier les trois hypothèses du TVI', 'Distinguer existence et unicité d’une solution'],
    llmIntents: ['dessiner le TVI avec changement de signe', 'expliquer existence puis unicité d’une racine'],
    drawingSteps: ['Tracer l’intervalle de 0 à 1 et la courbe exacte de f(x) = x³ + x − 1', 'Placer f(0) = −1 sous l’axe et f(1) = 1 au-dessus', 'Colorer la bande des valeurs entre f(a) et f(b)', 'Le point parcourt la courbe et traverse l’axe en α ≈ 0,68', 'Stricte croissance : α est unique'],
  },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'repere', label: 'Intervalle', delay: 0, svgContent: `${pencilDefs(TV_P)}${tvBande}
      ${axes(tvR, TV_P, { gx: [], gy: [-1, 1] })}
      ${asymptote(tvR, { x: 1 }, { couleur: M.faible })}
      ${craie(tvR.X(0) + 14, tvR.Y(0) + 26, 'a = 0', { couleur: M.faible, taille: 20 })}${craie(tvR.X(1) + 8, tvR.Y(0) + 26, 'b = 1', { couleur: M.faible, taille: 20 })}` },
    { id: 'courbe', label: 'Continuité et signe', delay: 450, svgContent: `
      ${courbe(tvR, tvF, -0.3, 1.3, { couleur: M.courbe, largeur: 2, opacite: 0.35 })}
      ${courbeQuiSeTrace(tvR, tvF, 0, 1, { trace: 5, tient: 1.5, largeur: 5 })}
      <circle cx="${tvR.X(0)}" cy="${tvR.Y(-1)}" r="9" fill="${P.alert}"/><circle cx="${tvR.X(1)}" cy="${tvR.Y(1)}" r="9" fill="${P.positive}"/>
      ${pointQuiParcourt(surLaCourbe(tvR, tvF, 0, 1, 200), { duree: 5, tient: 1.5, n: 80 })}
      ${tvRacine}
      ${craie(tvR.X(0) + 18, tvR.Y(-1) + 8, 'f(a) = −1 < 0', { couleur: P.alert, taille: 20 })}${craie(tvR.X(1) - 14, tvR.Y(1) - 18, 'f(b) = 1 > 0', { couleur: P.positive, taille: 20, ancre: 'end' })}
      ${craie(215, 40, 'f(x) = x³ + x − 1', { couleur: M.courbe, taille: 21 })}` },
    { id: 'racine', label: 'Existence et unicité', delay: 900, svgContent: `
      ${craie(600, 120, 'f continue sur [a ; b]', { couleur: P.observed, taille: 21 })}
      ${craie(600, 162, 'f(a) · f(b) < 0', { couleur: P.control, taille: 21 })}
      ${craie(600, 220, '⇒ ∃ α ∈ ]a ; b[', { couleur: P.positive, taille: 22 })}
      ${craie(630, 256, 'f(α) = 0', { couleur: P.positive, taille: 22 })}
      ${craie(600, 330, 'f strictement ↗', { couleur: P.reference, taille: 21 })}
      ${craie(600, 368, '⇒ α unique', { couleur: P.reference, taille: 22 })}` },
  ],
  annotations: [
    { id: 'hypotheses', x: 100, y: 40, width: 470, height: 440, label: 'Hypothèses du TVI', description: 'f est continue sur l’intervalle [0 ; 1] et 0 est compris entre f(0) = −1 et f(1) = 1 : en parcourant la courbe sans lever le crayon, on traverse forcément l’axe des abscisses.', color: P.observed },
    { id: 'uniqueness', x: 590, y: 300, width: 280, height: 90, label: 'Existence ≠ unicité', description: 'Le TVI garantit au moins une solution. Comme f est strictement croissante, la solution α est unique.', color: P.alert },
  ],
  highlights: [{ id: 'root', cx: 410, cy: 260, radius: 90, label: 'Passage par zéro' }],
};

/**
 * La carte des méthodes MONTRÉE (05/12/2026) : chaque branche porte son petit graphe EXACT qui bouge — la substitution
 * (le point arrive sur f(a)), la forme indéterminée (un trou), l'asymptote (le point file le long de x = a et de y = L),
 * le TVI (le point traverse l'axe). La craie ne garde que des légendes courtes.
 */
const CM_P = 'math-map';
const cmR1 = repere(70, 60, 190, 120, -0.2, 3, -0.3, 2.6);
const cmR2 = repere(70, 330, 190, 120, -0.5, 3, -0.3, 3.5);
const cmR3 = repere(650, 60, 190, 120, -0.5, 4, -1.5, 4);
const cmR4 = repere(650, 330, 190, 120, -0.2, 1.3, -1.4, 1.4);
const cmBranche = (x1: number, y1: number, x2: number, y2: number, c: string, m: string) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c}" stroke-width="4" marker-end="url(#${CM_P}-${m})"/>`;

export const MATH_CROQUIS_CARTE_METHODES: ScientificSchema = {
  id: 'math_croquis_carte_methodes',
  title: 'Carte des méthodes de limites — quatre gestes',
  subject: 'math',
  keywords: ['carte méthodes limites', 'calcul direct factoriser conjugué terme dominant', 'asymptote continuité TVI', 'synthèse limites', 'méthode BAC limites'],
  metadata: {
    courseId: 'math_ch1_limits', chapter: 'Limites et continuité', lesson: 'Bilan de compétence',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Choisir une méthode à partir du diagnostic initial', 'Relier calcul de limite, géométrie et preuve d’existence'],
    llmIntents: ['dessiner la carte complète du chapitre limites', 'choisir entre factoriser conjugué dominant asymptote et TVI'],
    drawingSteps: ['Écrire lim f(x) au centre', 'Branche substitution : le point arrive sur f(a)', 'Branche F.I. : un trou à lever (factoriser, conjugué, terme dominant)', 'Branche interpréter : asymptotes x = a et y = L', 'Branche démontrer : continuité, TVI, monotonie'],
  },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'centre', label: 'Diagnostic', delay: 0, svgContent: `${pencilDefs(CM_P)}
      <ellipse cx="450" cy="262" rx="112" ry="56" fill="none" stroke="${P.ink}" stroke-width="4"/>
      ${craie(450, 256, 'lim f(x) ?', { taille: 28, ancre: 'middle' })}${craie(450, 290, 'remplacer x', { couleur: M.faible, taille: 19, ancre: 'middle' })}` },
    { id: 'calcul', label: 'Calcul', delay: 400, svgContent: `
      ${cmBranche(352, 232, 280, 175, P.positive, 'green-arrow')}${cmBranche(352, 292, 280, 350, P.alert, 'alert-arrow')}
      ${axes(cmR1, CM_P, { gx: [], gy: [], nomX: '', nomY: '', origine: false })}
      ${courbeQuiSeTrace(cmR1, x => 0.25 * x * x + 0.3, -0.2, 3, { trace: 1.5, tient: 6.5 })}
      ${pointQuiFile(cmR1, x => 0.25 * x * x + 0.3, 0.2, 2, { duree: 3, tient: 2, projection: true })}
      ${craie(70, 212, 'valeur f(a) : conclure', { couleur: P.positive, taille: 20 })}
      ${axes(cmR2, CM_P, { gx: [], gy: [], nomX: '', nomY: '', origine: false })}
      ${courbeQuiSeTrace(cmR2, x => x + 0.5, -0.5, 3, { trace: 1.5, tient: 6.5 })}
      <circle cx="${cmR2.X(1.5)}" cy="${cmR2.Y(2)}" r="7" fill="#0f172a" stroke="${P.control}" stroke-width="3"/>
      ${pointQuiFile(cmR2, x => x + 0.5, 0, 1.36, { duree: 3, tient: 2, loi: u => 1 - Math.pow(1 - u, 2) })}
      ${craie(70, 316, 'F.I. : transformer', { couleur: P.alert, taille: 21 })}
      ${craie(70, 484, 'factoriser · conjugué', { taille: 18 })}${craie(70, 510, 'terme dominant', { taille: 18 })}` },
    { id: 'interpreter', label: 'Interpréter et démontrer', delay: 850, svgContent: `
      ${cmBranche(548, 232, 620, 175, P.reference, 'arrow')}${cmBranche(548, 292, 620, 350, P.observed, 'arrow')}
      ${axes(cmR3, CM_P, { gx: [], gy: [], nomX: '', nomY: '', origine: false })}
      ${asymptote(cmR3, { x: 1 })}${asymptote(cmR3, { y: 1 })}
      ${courbeQuiSeTrace(cmR3, x => 1 + 1 / (x - 1), 1.02, 4, { trace: 1.5, tient: 6.5 })}
      ${pointQuiFile(cmR3, x => 1 + 1 / (x - 1), 1.6, 4, { duree: 3.5, tient: 1.5, couleur: P.positive })}
      ${pointQuiFile(cmR3, x => 1 + 1 / (x - 1), 2.2, 1.12, { duree: 3.5, tient: 1.5, loi: u => 1 - Math.pow(1 - u, 0.6) })}
      ${craie(650, 212, 'asymptotes x = a, y = L', { couleur: P.reference, taille: 19 })}
      ${axes(cmR4, CM_P, { gx: [], gy: [], nomX: '', nomY: '', origine: false })}
      ${courbeQuiSeTrace(cmR4, x => x * x * x + x - 1, -0.2, 1.3, { trace: 1.5, tient: 6.5 })}
      ${pointQuiFile(cmR4, x => x * x * x + x - 1, 0, 1, { duree: 3.5, tient: 1.5 })}
      ${craie(650, 316, 'démontrer : TVI', { couleur: P.observed, taille: 21 })}
      ${craie(650, 484, 'continuité + signe', { taille: 18 })}${craie(650, 510, 'monotonie ⇒ unicité', { couleur: P.alert, taille: 18 })}` },
  ],
  annotations: [
    { id: 'diagnostic', x: 330, y: 195, width: 240, height: 135, label: 'Diagnostiquer avant d’agir', description: 'La première substitution choisit la branche : une valeur, et le calcul est terminé ; une forme indéterminée, et il faut transformer.', color: P.ink },
    { id: 'proof', x: 640, y: 300, width: 240, height: 215, label: 'Preuve d’existence', description: 'Le TVI n’est pas une méthode de calcul de limite : il réutilise la continuité pour établir l’existence d’une solution.', color: P.observed },
  ],
  highlights: [{ id: 'map', cx: 450, cy: 262, radius: 130, label: 'Choisir la bonne branche' }],
};

void BAC_PENCIL_PALETTE_ID;
