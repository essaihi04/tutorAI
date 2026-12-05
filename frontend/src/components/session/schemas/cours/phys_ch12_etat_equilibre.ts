/**
 * Croquis et schémas de la banque du tuteur pour le cours « phys_ch12_etat_equilibre » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Charte : titres jaunes, données et étapes à la craie blanche, résultats verts, pièges roses ; produits (numérateur)
 * en vert clair, réactifs (dénominateur) en bleu, coefficients → exposants en ambre. Les valeurs sont celles du cours
 * (exemple A : acide éthanoïque C = 1,0·10⁻² mol/L, pH 3,41 ; K = 1,6·10⁻⁵ à 25 °C ; nationaux 2019 N, 2020 R, 2017 N).
 * La courbe τ(C) du croquis « facteurs » est CALCULÉE : τ = (−K + √(K² + 4KC))/(2C), échantillonnée en TypeScript.
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, BAC_PENCIL_PALETTE_ID, pencilDefs } from '../pencilPalette';

const JAUNE = '#facc15';
const VERT = '#4ade80';
const ROSE = '#f472b6';
const BLEU = '#60a5fa';
const ORANGE = '#fb923c';
const VIOLET = '#c084fc';
const CYAN = '#22d3ee';

type O = { s?: number; c?: string; a?: 'start' | 'middle' | 'end'; b?: boolean };
/** Un texte à la craie. */
const t = (x: number, y: number, s: string, o: O = {}): string =>
  `<text x="${x}" y="${y}" font-size="${o.s ?? 22}" fill="${o.c ?? P.ink}" font-family="${FONT}" text-anchor="${o.a ?? 'start'}"${o.b ? ' font-weight="bold"' : ''}>${s}</text>`;
/** Indice et exposant (dans un texte). */
const sub = (s: string): string => `<tspan baseline-shift="sub" font-size="0.66em">${s}</tspan>`;
const sup = (s: string): string => `<tspan baseline-shift="super" font-size="0.66em">${s}</tspan>`;
/** Une vraie fraction : centrée en x, trait à la hauteur y, largeur du trait w. */
const frac = (x: number, y: number, num: string, den: string, w: number, o: O & { cn?: string; cd?: string } = {}): string => {
  const s = o.s ?? 22;
  return `${t(x, y - s * 0.38, num, { s, c: o.cn ?? o.c, a: 'middle' })}
    <line x1="${x - w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y}" stroke="${o.c ?? P.ink}" stroke-width="2.2" stroke-linecap="round"/>
    ${t(x, y + s * 1.05, den, { s, c: o.cd ?? o.c, a: 'middle' })}`;
};
const cadre = (x: number, y: number, w: number, h: number, c: string, sw = 2.6): string =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="none" stroke="${c}" stroke-width="${sw}"/>`;
const fleche = (d: string, c: string, id: string): string =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" marker-end="url(#${id})"/>`;
/** Marqueur de flèche coloré, préfixé. */
const marqueur = (id: string, c: string): string =>
  `<defs><marker id="${id}" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8" fill="none" stroke="${c}" stroke-width="1.6"/></marker></defs>`;
/** Une croix rose de « piège » sur une écriture fausse. */
const barre = (x1: number, y1: number, x2: number, y2: number): string =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ROSE}" stroke-width="3" stroke-linecap="round"/>`;

const META = {
  courseId: 'phys_ch12_etat_equilibre',
  chapter: 'État d’équilibre d’un système chimique',
  visualStyle: 'pencil' as const,
  resourceRole: 'teacher_sketch' as const,
  paletteId: BAC_PENCIL_PALETTE_ID,
  auditStatus: 'curriculum_reviewed' as const,
};

/* ── C1 : la recette de Qr ─────────────────────────────────────────────────────────────────────────────────── */
export const PHYS_CH12_CROQUIS_QR_RECETTE: ScientificSchema = {
  id: 'phys_ch12_croquis_qr_recette',
  title: 'Croquis au crayon — Écrire Qr : la recette en trois règles',
  subject: 'chemistry',
  keywords: ['quotient de réaction', 'Qr', 'écrire Qr', 'expression de Qr', 'coefficients exposants', 'produits au numérateur', 'réactifs au dénominateur', 'eau solvant', 'solides', 'sans unité'],
  metadata: {
    ...META, lesson: 'Le quotient de réaction Qr',
    learningObjectives: ['Écrire Qr à partir d’une équation en solution aqueuse', 'Appliquer les règles : exposants, eau solvant et solides absents, sans unité'],
    llmIntents: ['montrer comment écrire Qr', 'expliquer pourquoi les coefficients deviennent des exposants', 'rappeler que l’eau et les solides n’apparaissent pas'],
    drawingSteps: ['Écrire l’équation générale', 'Faire monter les produits au numérateur, descendre les réactifs', 'Transformer les coefficients en exposants', 'Les trois règles', 'Un exemple du cours'],
  },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'equation', label: 'Équation générale', delay: 0, svgContent: `${pencilDefs('ch12-rec')}${marqueur('ch12-rec-or', JAUNE)}${marqueur('ch12-rec-ve', P.positive)}${marqueur('ch12-rec-bl', BLEU)}
      ${t(450, 40, 'Écrire le quotient de réaction Q' + sub('r'), { s: 26, c: JAUNE, a: 'middle' })}
      ${t(450, 96, `<tspan fill="${JAUNE}">a</tspan> A${sub('(aq)')} + <tspan fill="${JAUNE}">b</tspan> B${sub('(aq)')}  ⇌  <tspan fill="${JAUNE}">c</tspan> C${sub('(aq)')} + <tspan fill="${JAUNE}">d</tspan> D${sub('(aq)')}`, { s: 28, a: 'middle' })}
      ${t(250, 128, 'réactifs', { s: 19, c: BLEU, a: 'middle' })}${t(640, 128, 'produits', { s: 19, c: P.positive, a: 'middle' })}` },
    { id: 'quotient', label: 'Qr', delay: 500, svgContent: `
      ${t(300, 236, 'Q' + sub('r') + ' =', { s: 32 })}
      ${frac(470, 226, `[C]${sup('<tspan fill="' + JAUNE + '">c</tspan>')} · [D]${sup('<tspan fill="' + JAUNE + '">d</tspan>')}`, `[A]${sup('<tspan fill="' + JAUNE + '">a</tspan>')} · [B]${sup('<tspan fill="' + JAUNE + '">b</tspan>')}`, 190, { s: 30, cn: P.positive, cd: BLEU })}
      ${fleche('M640 136 C640 160 560 170 520 186', P.positive, 'ch12-rec-ve')}
      ${fleche('M250 136 C230 220 300 280 400 262', BLEU, 'ch12-rec-bl')}
      ${t(610, 178, 'en haut', { s: 18, c: P.positive })}${t(170, 236, 'en bas', { s: 18, c: BLEU })}
      ${fleche('M712 104 C760 140 600 200 534 196', JAUNE, 'ch12-rec-or')}
      ${t(700, 206, 'coefficient → exposant', { s: 19, c: JAUNE })}` },
    { id: 'regles', label: 'Les trois règles', delay: 1000, svgContent: `
      ${cadre(40, 300, 260, 118, P.positive)}${t(170, 334, '① produits en haut', { s: 20, c: P.positive, a: 'middle' })}${t(170, 364, 'réactifs en bas', { s: 20, c: P.positive, a: 'middle' })}${t(170, 398, '[X] en mol/L', { s: 17, c: P.muted, a: 'middle' })}
      ${cadre(320, 300, 260, 118, JAUNE)}${t(450, 334, '② coefficients', { s: 20, c: JAUNE, a: 'middle' })}${t(450, 364, '→ exposants', { s: 20, c: JAUNE, a: 'middle' })}${t(450, 398, '2 SO₄²⁻ → [SO₄²⁻]²', { s: 17, c: P.muted, a: 'middle' })}
      ${cadre(600, 300, 260, 118, ROSE)}${t(730, 330, '③ absents de Q' + sub('r') + ' :', { s: 20, c: ROSE, a: 'middle' })}${t(730, 360, 'H₂O' + sub('(l)') + ' solvant, solides' + sub('(s)'), { s: 18, c: ROSE, a: 'middle' })}${t(730, 396, 'Q' + sub('r') + ' : sans unité', { s: 19, c: ROSE, a: 'middle' })}` },
    { id: 'exemple', label: 'Exemple', delay: 1500, svgContent: `
      ${t(40, 462, 'Exemple :', { s: 19, c: P.muted })}
      ${t(140, 462, `2I⁻${sub('(aq)')} + S₂O₈²⁻${sub('(aq)')} ⇌ I₂${sub('(aq)')} + 2SO₄²⁻${sub('(aq)')}`, { s: 20 })}
      ${t(600, 466, 'Q' + sub('r') + ' =', { s: 22 })}
      ${frac(745, 458, `[I₂]·[SO₄²⁻]${sup('2')}`, `[I⁻]${sup('2')}·[S₂O₈²⁻]`, 170, { s: 20, c: VERT })}` },
  ],
  annotations: [
    { id: 'num', x: 380, y: 170, width: 190, height: 50, label: 'Numérateur', description: 'Les produits, chacun à la puissance de son coefficient.', color: P.positive },
    { id: 'den', x: 380, y: 232, width: 190, height: 50, label: 'Dénominateur', description: 'Les réactifs, chacun à la puissance de son coefficient.', color: BLEU },
    { id: 'regle3', x: 600, y: 300, width: 260, height: 118, label: 'Absents', description: 'L’eau solvant et les solides n’apparaissent pas ; Qr n’a pas d’unité.', color: ROSE },
  ],
  highlights: [{ id: 'qr', cx: 450, cy: 226, radius: 150, label: 'Qr' }],
};

/* ── C1 / C7 : les quatre pièges ───────────────────────────────────────────────────────────────────────────── */
export const PHYS_CH12_CROQUIS_QR_PIEGES: ScientificSchema = {
  id: 'phys_ch12_croquis_qr_pieges',
  title: 'Croquis au crayon — Qr : les quatre pièges du bac (faux / juste)',
  subject: 'chemistry',
  keywords: ['erreurs Qr', 'pièges quotient de réaction', 'eau dans Qr', 'solide dans Qr', 'coefficient exposant', 'unité de Qr', 'faux juste'],
  metadata: {
    ...META, lesson: 'Le quotient de réaction Qr',
    learningObjectives: ['Repérer les quatre erreurs fréquentes dans l’écriture de Qr', 'Corriger une expression fausse'],
    llmIntents: ['montrer les erreurs à ne pas faire dans Qr', 'corriger un élève qui met l’eau ou un solide dans Qr', 'expliquer que Qr n’a pas d’unité'],
    drawingSteps: ['Piège 1 : l’eau', 'Piège 2 : les solides', 'Piège 3 : le coefficient devant au lieu de l’exposant', 'Piège 4 : une unité'],
  },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('ch12-pie')}
      ${t(450, 38, 'Q' + sub('r') + ' : quatre pièges', { s: 26, c: JAUNE, a: 'middle' })}
      ${t(225, 74, '✗ faux', { s: 20, c: ROSE, a: 'middle' })}${t(675, 74, '✓ juste', { s: 20, c: VERT, a: 'middle' })}
      <line x1="450" y1="60" x2="450" y2="500" stroke="${P.muted}" stroke-width="1.6" stroke-dasharray="6 6"/>` },
    { id: 'eau', label: 'Piège 1 : l’eau', delay: 400, svgContent: `
      ${t(20, 112, '① l’eau (solvant)', { s: 18, c: P.muted })}
      ${frac(250, 140, '[CH₃COO⁻]·[H₃O⁺]', '[CH₃COOH]·[H₂O]', 230, { s: 20, c: ROSE })}${barre(282, 166, 332, 144)}
      ${frac(675, 140, '[CH₃COO⁻]·[H₃O⁺]', '[CH₃COOH]', 220, { s: 20, c: VERT })}` },
    { id: 'solides', label: 'Piège 2 : les solides', delay: 800, svgContent: `
      ${t(20, 214, '② les solides : Cu²⁺ + Zn' + sub('(s)') + ' ⇌ Cu' + sub('(s)') + ' + Zn²⁺', { s: 18, c: P.muted })}
      ${frac(250, 252, '[Zn²⁺]·[Cu]', '[Cu²⁺]·[Zn]', 160, { s: 20, c: ROSE })}${barre(266, 238, 312, 216)}${barre(266, 272, 312, 250)}
      ${frac(675, 252, '[Zn²⁺]', '[Cu²⁺]', 100, { s: 20, c: VERT })}` },
    { id: 'coefficient', label: 'Piège 3 : coefficient', delay: 1200, svgContent: `
      ${t(20, 330, '③ 2SO₄²⁻ : le coefficient devient un exposant', { s: 18, c: P.muted })}
      ${t(250, 372, '2·[SO₄²⁻]', { s: 22, c: ROSE, a: 'middle' })}${barre(196, 380, 304, 352)}
      ${t(675, 372, `[SO₄²⁻]${sup('2')}`, { s: 22, c: VERT, a: 'middle' })}` },
    { id: 'unite', label: 'Piège 4 : unité', delay: 1600, svgContent: `
      ${t(20, 424, '④ l’unité', { s: 18, c: P.muted })}
      ${t(250, 466, 'Q' + sub('r,éq') + ' = 1,57·10⁻⁵ mol/L', { s: 22, c: ROSE, a: 'middle' })}${barre(296, 474, 356, 448)}
      ${t(675, 466, 'Q' + sub('r,éq') + ' = 1,57·10⁻⁵', { s: 22, c: VERT, a: 'middle' })}${t(675, 496, 'sans unité', { s: 18, c: VERT, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'faux', x: 10, y: 60, width: 430, height: 440, label: 'Faux', description: 'Les quatre erreurs les plus fréquentes au national.', color: ROSE },
    { id: 'juste', x: 460, y: 60, width: 430, height: 440, label: 'Juste', description: 'La même expression, corrigée.', color: VERT },
  ],
  highlights: [{ id: 'colonne-juste', cx: 675, cy: 280, radius: 210, label: 'Ce qu’il faut écrire' }],
};

/* ── C2 : Qr,i d’un mélange ────────────────────────────────────────────────────────────────────────────────── */
const flacon = (id: string, x: number, y: number, teinte: string): string => `
  <defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${teinte}" stop-opacity=".55"/><stop offset=".45" stop-color="#ffffff" stop-opacity=".35"/><stop offset="1" stop-color="${teinte}" stop-opacity=".7"/></linearGradient></defs>
  <ellipse cx="${x + 30}" cy="${y + 104}" rx="34" ry="5" fill="rgba(0,0,0,.35)"/>
  <path d="M${x + 18} ${y} h24 v20 q18 10 18 30 v46 q0 8 -8 8 h-44 q-8 0 -8 -8 v-46 q0 -20 18 -30 z" fill="rgba(200,225,245,.12)" stroke="rgba(230,245,255,.85)" stroke-width="2"/>
  <path d="M${x + 2} ${y + 50} q0 -6 6 -9 h44 q6 3 6 9 v46 q0 6 -6 6 h-44 q-6 0 -6 -6 z" fill="url(#${id})"/>
  <path d="M${x + 8} ${y + 52} v40" stroke="rgba(255,255,255,.6)" stroke-width="3" stroke-linecap="round"/>`;
export const PHYS_CH12_CROQUIS_QRI_MELANGE: ScientificSchema = {
  id: 'phys_ch12_croquis_qri_melange',
  title: 'Croquis au crayon — Qr,i d’un mélange : concentrations après mélange',
  subject: 'chemistry',
  keywords: ['Qr,i', 'quotient de réaction initial', 'mélange', 'concentration après mélange', 'volume total', 'le volume se simplifie', 'état initial'],
  metadata: {
    ...META, lesson: 'Qr dans l’état initial : Qr,i',
    learningObjectives: ['Calculer les concentrations initiales après mélange avec le volume total', 'Voir que le volume se simplifie quand Qr a autant de facteurs en haut qu’en bas'],
    llmIntents: ['expliquer le calcul de Qr,i d’un mélange', 'montrer qu’on divise par le volume total', 'corriger l’erreur : prendre la concentration de la solution mère'],
    drawingSteps: ['Quatre quantités versées dans un même bécher', 'Volume total V', '[X]i = n(X)/V', 'Qr,i : V se simplifie', 'Le piège'],
  },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'melange', label: 'Le mélange', delay: 0, svgContent: `${pencilDefs('ch12-mel')}
      <defs><linearGradient id="ch12-mel-sol" x1="0" x2="1"><stop offset="0" stop-color="#9cc8e8" stop-opacity=".5"/><stop offset=".4" stop-color="#e8f4ff" stop-opacity=".3"/><stop offset="1" stop-color="#7fb2d8" stop-opacity=".6"/></linearGradient></defs>
      ${t(450, 36, 'Q' + sub('r,i') + ' d’un mélange : tout dans le même volume V', { s: 25, c: JAUNE, a: 'middle' })}
      ${t(40, 76, 'HCOOH' + sub('(aq)') + ' + CH₃COO⁻' + sub('(aq)') + ' ⇌ HCOO⁻' + sub('(aq)') + ' + CH₃COOH' + sub('(aq)'), { s: 21 })}
      ${flacon('ch12-mel-f1', 40, 110, '#9ad0f5')}${flacon('ch12-mel-f2', 120, 110, '#c7b8f5')}${flacon('ch12-mel-f3', 200, 110, '#a8e6c3')}${flacon('ch12-mel-f4', 280, 110, '#f5d9a8')}
      ${t(70, 240, '1,0·10⁻²', { s: 16, a: 'middle' })}${t(150, 240, '1,0·10⁻²', { s: 16, a: 'middle' })}${t(230, 240, '5,0·10⁻³', { s: 16, a: 'middle' })}${t(310, 240, '5,0·10⁻³', { s: 16, a: 'middle' })}
      ${t(70, 262, 'HCOOH', { s: 16, c: BLEU, a: 'middle' })}${t(150, 262, 'CH₃COO⁻', { s: 16, c: BLEU, a: 'middle' })}${t(230, 262, 'HCOO⁻', { s: 16, c: P.positive, a: 'middle' })}${t(310, 262, 'CH₃COOH', { s: 16, c: P.positive, a: 'middle' })}
      ${t(190, 288, 'quantités apportées (mol)', { s: 16, c: P.muted, a: 'middle' })}
      <path d="M350 170 C 400 170 420 190 440 214" fill="none" stroke="${P.ink}" stroke-width="2.6" marker-end="url(#ch12-mel-arrow)"/>
      <ellipse cx="530" cy="318" rx="88" ry="7" fill="rgba(0,0,0,.35)"/>
      <path d="M450 186 v118 q0 10 10 10 h140 q10 0 10 -10 v-118" fill="rgba(200,225,245,.1)" stroke="rgba(230,245,255,.9)" stroke-width="2.4"/>
      <path d="M453 232 h154 v72 q0 7 -7 7 h-140 q-7 0 -7 -7 z" fill="url(#ch12-mel-sol)"/>
      <path d="M460 238 v64" stroke="rgba(255,255,255,.55)" stroke-width="4" stroke-linecap="round"/>
      ${t(530, 176, 'V = 300 mL', { s: 20, c: CYAN, a: 'middle' })}
      ${t(530, 346, 'volume TOTAL du mélange', { s: 17, c: CYAN, a: 'middle' })}` },
    { id: 'concentrations', label: 'Concentrations après mélange', delay: 600, svgContent: `
      ${t(650, 214, '[X]' + sub('i') + ' =', { s: 24 })}
      ${frac(780, 206, 'n(X)', 'V', 70, { s: 24 })}
      ${t(650, 290, 'même V pour', { s: 18, c: CYAN })}${t(650, 314, 'les quatre espèces', { s: 18, c: CYAN })}` },
    { id: 'calcul', label: 'Le calcul', delay: 1200, svgContent: `
      ${t(40, 400, 'Q' + sub('r,i') + ' =', { s: 24 })}
      ${frac(225, 392, '[HCOO⁻]' + sub('i') + '·[CH₃COOH]' + sub('i'), '[HCOOH]' + sub('i') + '·[CH₃COO⁻]' + sub('i'), 240, { s: 19, cn: P.positive, cd: BLEU })}
      ${t(366, 400, '=', { s: 24 })}
      ${frac(500, 392, '5,0·10⁻³ × 5,0·10⁻³', '1,0·10⁻² × 1,0·10⁻²', 200, { s: 19 })}
      ${t(618, 400, '= 0,25', { s: 26, c: VERT })}
      ${t(470, 448, 'V se simplifie (deux facteurs en haut, deux en bas)', { s: 17, c: CYAN, a: 'middle' })}` },
    { id: 'piege', label: 'Le piège', delay: 1700, svgContent: `
      ${cadre(40, 470, 820, 40, ROSE, 2)}
      ${t(450, 498, '⚠ jamais la concentration du flacon : on divise par le volume TOTAL du mélange', { s: 18, c: ROSE, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'volume', x: 440, y: 160, width: 180, height: 200, label: 'Volume total', description: 'Toutes les espèces sont dans le même volume V = 300 mL.', color: CYAN },
    { id: 'resultat', x: 30, y: 350, width: 640, height: 110, label: 'Qr,i', description: 'Qr,i = (5,0·10⁻³ × 5,0·10⁻³)/(1,0·10⁻² × 1,0·10⁻²) = 0,25, sans unité.', color: VERT },
  ],
  highlights: [{ id: 'v', cx: 530, cy: 250, radius: 95, label: 'V total' }],
};

/* ── C3 : de pH à Qr,éq ────────────────────────────────────────────────────────────────────────────────────── */
export const PHYS_CH12_CROQUIS_QREQ_PH: ScientificSchema = {
  id: 'phys_ch12_croquis_qreq_ph',
  title: 'Croquis au crayon — Du pH à Qr,éq : la chaîne de calcul',
  subject: 'chemistry',
  keywords: ['Qr,éq', 'quotient de réaction à l’équilibre', 'pH', '10 puissance moins pH', 'concentration à l’équilibre', 'tableau d’avancement', 'C − [H3O+]', 'acide éthanoïque'],
  metadata: {
    ...META, lesson: 'Le quotient de réaction à l’équilibre Qr,éq',
    learningObjectives: ['Tirer [H₃O⁺]éq du pH', 'Écrire [CH₃COOH]éq = C − [H₃O⁺]éq avec le tableau', 'Exprimer Qr,éq en fonction de C et du pH'],
    llmIntents: ['montrer comment calculer Qr,éq à partir du pH', 'expliquer pourquoi [CH₃COOH]éq n’est pas C', 'établir Qr,éq = 10^(−2pH)/(C − 10^(−pH))'],
    drawingSteps: ['Le tableau d’avancement en concentrations', 'pH → [H₃O⁺]éq', '[CH₃COO⁻]éq = [H₃O⁺]éq', '[CH₃COOH]éq = C − [H₃O⁺]éq', 'Qr,éq en fonction de C et du pH', 'Application : exemple A'],
  },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'tableau', label: 'Tableau en concentrations', delay: 0, svgContent: `${pencilDefs('ch12-ph')}
      ${t(450, 36, 'Du pH à Q' + sub('r,éq') + ' (acide éthanoïque, C = 1,0·10⁻² mol/L)', { s: 24, c: JAUNE, a: 'middle' })}
      ${t(470, 78, 'CH₃COOH' + sub('(aq)') + ' + H₂O' + sub('(l)') + ' ⇌ CH₃COO⁻' + sub('(aq)') + ' + H₃O⁺' + sub('(aq)'), { s: 20, a: 'middle' })}
      <g stroke="${P.muted}" stroke-width="1.6" fill="none"><rect x="40" y="92" width="820" height="88" rx="6"/><line x1="40" y1="136" x2="860" y2="136"/><line x1="230" y1="92" x2="230" y2="180"/><line x1="420" y1="92" x2="420" y2="180"/><line x1="560" y1="92" x2="560" y2="180"/><line x1="710" y1="92" x2="710" y2="180"/></g>
      ${t(135, 122, 'état initial', { s: 18, a: 'middle' })}${t(135, 166, 'équilibre', { s: 18, a: 'middle' })}
      ${t(325, 122, 'C', { s: 20, a: 'middle' })}${t(490, 122, 'excès', { s: 18, c: P.muted, a: 'middle' })}${t(635, 122, '0', { s: 20, a: 'middle' })}${t(785, 122, '0', { s: 20, a: 'middle' })}
      ${t(325, 166, 'C − x', { s: 20, c: CYAN, a: 'middle' })}${t(490, 166, 'excès', { s: 18, c: P.muted, a: 'middle' })}${t(635, 166, 'x', { s: 20, c: VIOLET, a: 'middle' })}${t(785, 166, 'x', { s: 20, c: VIOLET, a: 'middle' })}` },
    { id: 'chaine', label: 'La chaîne', delay: 600, svgContent: `
      ${cadre(40, 204, 190, 66, P.observed)}${t(135, 232, 'pH-mètre', { s: 18, c: P.observed, a: 'middle' })}${t(135, 258, 'pH = 3,41', { s: 20, a: 'middle' })}
      ${t(250, 244, '→', { s: 30, c: P.muted })}
      ${t(290, 232, '[H₃O⁺]' + sub('éq') + ' = 10' + sup('−pH') + ' = x', { s: 20, c: VIOLET })}${t(290, 260, '= 3,89·10⁻⁴ mol/L', { s: 20, c: VIOLET })}
      ${t(600, 232, '[CH₃COO⁻]' + sub('éq') + ' = [H₃O⁺]' + sub('éq'), { s: 20, c: VIOLET })}${t(600, 260, '(même x)', { s: 17, c: P.muted })}
      ${t(40, 318, '[CH₃COOH]' + sub('éq') + ' = C − [H₃O⁺]' + sub('éq') + ' = 1,0·10⁻² − 3,89·10⁻⁴ = 9,61·10⁻³ mol/L', { s: 20, c: CYAN })}` },
    { id: 'formule', label: 'Qr,éq en fonction de C et du pH', delay: 1200, svgContent: `
      ${t(40, 398, 'Q' + sub('r,éq') + ' =', { s: 24, c: JAUNE })}
      ${frac(230, 390, '[CH₃COO⁻]' + sub('éq') + '·[H₃O⁺]' + sub('éq'), '[CH₃COOH]' + sub('éq'), 230, { s: 19 })}
      ${t(360, 398, '=', { s: 24 })}
      ${frac(450, 390, '10' + sup('−2pH'), 'C − 10' + sup('−pH'), 140, { s: 22, c: JAUNE })}
      ${t(540, 398, '=', { s: 24 })}
      ${frac(650, 390, '(3,89·10⁻⁴)' + sup('2'), '9,61·10⁻³', 160, { s: 19 })}
      ${t(740, 398, '= 1,57·10⁻⁵', { s: 24, c: VERT })}` },
    { id: 'piege', label: 'Le piège', delay: 1700, svgContent: `
      ${cadre(40, 452, 820, 50, ROSE, 2)}
      ${t(450, 485, '⚠ [CH₃COOH]' + sub('éq') + ' ≠ C : une partie de l’acide a réagi (x)', { s: 20, c: ROSE, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'tableau', x: 40, y: 92, width: 820, height: 88, label: 'Tableau d’avancement', description: 'En concentrations : x = [H₃O⁺]éq = [CH₃COO⁻]éq.', color: P.muted },
    { id: 'acide', x: 30, y: 296, width: 840, height: 34, label: '[CH₃COOH]éq', description: 'C moins ce qui a réagi : 9,61·10⁻³ mol/L.', color: CYAN },
    { id: 'resultat', x: 30, y: 350, width: 840, height: 90, label: 'Qr,éq', description: 'Qr,éq = 10^(−2pH)/(C − 10^(−pH)) = 1,57·10⁻⁵, sans unité.', color: VERT },
  ],
  highlights: [{ id: 'piege', cx: 450, cy: 477, radius: 120, label: 'Le piège' }],
};

/* ── C4 : K ne dépend que de la température ; réaction inverse ────────────────────────────────────────────── */
export const PHYS_CH12_CROQUIS_K_TEMPERATURE: ScientificSchema = {
  id: 'phys_ch12_croquis_k_temperature',
  title: 'Croquis au crayon — La constante K : ce qui la change, ce qui ne la change pas',
  subject: 'chemistry',
  keywords: ['constante d’équilibre', 'K', 'K = Qr,éq', 'K dépend de la température', 'K ne dépend pas de l’état initial', 'dilution K', 'réaction inverse', '1/K'],
  metadata: {
    ...META, lesson: 'La constante d’équilibre K',
    learningObjectives: ['Savoir que K = Qr,éq ne dépend que de la température', 'Écrire la constante de la réaction inverse : 1/K'],
    llmIntents: ['expliquer de quoi dépend K', 'corriger un élève qui pense que la dilution change K', 'calculer la constante de la réaction inverse'],
    drawingSteps: ['K = Qr,éq', 'La température : seule à changer K', 'Ce qui ne change pas K', 'Réaction inverse : K’ = 1/K'],
  },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'definition', label: 'K = Qr,éq', delay: 0, svgContent: `${pencilDefs('ch12-k')}
      <defs><linearGradient id="ch12-k-verre" x1="0" x2="1"><stop offset="0" stop-color="#dbeafe" stop-opacity=".25"/><stop offset=".5" stop-color="#ffffff" stop-opacity=".45"/><stop offset="1" stop-color="#bfdbfe" stop-opacity=".2"/></linearGradient>
      <radialGradient id="ch12-k-boule" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#fecaca"/><stop offset=".5" stop-color="#ef4444"/><stop offset="1" stop-color="#7f1d1d"/></radialGradient></defs>
      ${cadre(300, 18, 300, 56, JAUNE)}${t(450, 56, 'K = Q' + sub('r,éq'), { s: 30, c: JAUNE, a: 'middle' })}
      ${t(450, 102, 'acide éthanoïque : K = 1,6·10⁻⁵ à 25 °C', { s: 19, a: 'middle' })}` },
    { id: 'temperature', label: 'La température', delay: 500, svgContent: `
      <rect x="92" y="140" width="22" height="170" rx="11" fill="url(#ch12-k-verre)" stroke="rgba(230,245,255,.85)" stroke-width="2"/>
      <rect x="99" y="200" width="8" height="118" rx="4" fill="#ef4444"/>
      <circle cx="103" cy="326" r="18" fill="url(#ch12-k-boule)"/>
      <g stroke="rgba(230,245,255,.6)" stroke-width="1.4">${[160, 185, 210, 235, 260, 285].map(y => `<line x1="114" y1="${y}" x2="124" y2="${y}"/>`).join('')}</g>
      ${t(150, 190, 'la température', { s: 22, c: VERT })}${t(150, 222, 'change K', { s: 22, c: VERT })}
      ${t(150, 262, 'K dépend de la réaction', { s: 18, c: P.muted })}${t(150, 288, 'et de la température seulement', { s: 18, c: P.muted })}` },
    { id: 'invariants', label: 'Ce qui ne change pas K', delay: 1000, svgContent: `
      ${t(520, 160, 'ne changent PAS K :', { s: 22, c: ROSE })}
      ${t(540, 200, '• la concentration C (diluer)', { s: 19 })}${t(540, 234, '• l’état initial', { s: 19 })}${t(560, 260, '(partir des réactifs ou des produits)', { s: 16, c: P.muted })}
      ${t(540, 294, '• le volume de la solution', { s: 19 })}
      ${t(520, 334, '⚠ diluer change τ, pas K', { s: 20, c: ROSE })}` },
    { id: 'inverse', label: 'Réaction inverse', delay: 1500, svgContent: `
      <line x1="40" y1="372" x2="860" y2="372" stroke="${P.muted}" stroke-width="1.4" stroke-dasharray="6 6"/>
      ${t(40, 410, 'sens direct : CH₃COOH + H₂O ⇌ CH₃COO⁻ + H₃O⁺', { s: 18 })}${t(620, 410, 'K = 1,6·10⁻⁵', { s: 20, c: JAUNE })}
      ${t(40, 448, 'réaction inverse : CH₃COO⁻ + H₃O⁺ ⇌ CH₃COOH + H₂O', { s: 18 })}
      ${t(620, 456, 'K’ =', { s: 22, c: JAUNE })}${frac(700, 448, '1', 'K', 30, { s: 22, c: JAUNE })}
      ${t(730, 456, '= 6,25·10⁴', { s: 22, c: VERT })}
      ${t(450, 506, 'on retourne l’équation : numérateur et dénominateur s’échangent', { s: 17, c: P.muted, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'temp', x: 70, y: 130, width: 380, height: 220, label: 'Température', description: 'Seule la température change la valeur de K pour une réaction donnée.', color: VERT },
    { id: 'non', x: 500, y: 130, width: 380, height: 220, label: 'Sans effet sur K', description: 'Concentration, état initial, volume : K ne bouge pas (τ, lui, change).', color: ROSE },
    { id: 'inv', x: 30, y: 380, width: 840, height: 130, label: 'K’ = 1/K', description: 'La réaction inverse a pour constante 1/K = 6,25·10⁴.', color: JAUNE },
  ],
  highlights: [{ id: 'k', cx: 450, cy: 46, radius: 160, label: 'K = Qr,éq' }],
};

/* ── C5 : K = C·τ²/(1 − τ) ─────────────────────────────────────────────────────────────────────────────────── */
export const PHYS_CH12_CROQUIS_K_C_TAU: ScientificSchema = {
  id: 'phys_ch12_croquis_k_c_tau',
  title: 'Croquis au crayon — Établir K = C·τ²/(1 − τ) en quatre lignes',
  subject: 'chemistry',
  keywords: ['K = Cτ²/(1−τ)', 'constante d’équilibre et taux d’avancement', 'taux d’avancement final', 'démonstration', 'tableau d’avancement', 'x_éq = τ·C·V', 'national 2019'],
  metadata: {
    ...META, lesson: 'K en fonction de C et τ',
    learningObjectives: ['Établir K = C·τ²/(1 − τ) pour un acide AH dans l’eau', 'Appliquer la relation (national 2019 N)'],
    llmIntents: ['démontrer K = C tau carré sur un moins tau', 'montrer d’où viennent C·τ et C(1 − τ)', 'faire l’application numérique du national 2019'],
    drawingSteps: ['Le tableau d’avancement en quantités', 'x_max = C·V et x_éq = τ·C·V', 'Les concentrations : C·τ et C(1 − τ)', 'K = (C·τ)²/(C(1 − τ))', 'Simplifier par C', 'Application 2019 N'],
  },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'tableau', label: 'Tableau', delay: 0, svgContent: `${pencilDefs('ch12-ct')}
      ${t(450, 36, 'Établir K en fonction de C et de τ', { s: 26, c: JAUNE, a: 'middle' })}
      ${t(450, 76, 'AH' + sub('(aq)') + ' + H₂O' + sub('(l)') + ' ⇌ A⁻' + sub('(aq)') + ' + H₃O⁺' + sub('(aq)') + '   (volume V)', { s: 20, a: 'middle' })}
      <g stroke="${P.muted}" stroke-width="1.6" fill="none"><rect x="40" y="92" width="820" height="88" rx="6"/><line x1="40" y1="136" x2="860" y2="136"/><line x1="230" y1="92" x2="230" y2="180"/><line x1="420" y1="92" x2="420" y2="180"/><line x1="560" y1="92" x2="560" y2="180"/><line x1="710" y1="92" x2="710" y2="180"/></g>
      ${t(135, 122, 'état initial', { s: 18, a: 'middle' })}${t(135, 166, 'équilibre', { s: 18, a: 'middle' })}
      ${t(325, 122, 'C·V', { s: 20, a: 'middle' })}${t(490, 122, 'excès', { s: 18, c: P.muted, a: 'middle' })}${t(635, 122, '0', { s: 20, a: 'middle' })}${t(785, 122, '0', { s: 20, a: 'middle' })}
      ${t(325, 166, 'C·V − x' + sub('éq'), { s: 20, c: CYAN, a: 'middle' })}${t(490, 166, 'excès', { s: 18, c: P.muted, a: 'middle' })}${t(635, 166, 'x' + sub('éq'), { s: 20, c: VIOLET, a: 'middle' })}${t(785, 166, 'x' + sub('éq'), { s: 20, c: VIOLET, a: 'middle' })}` },
    { id: 'lignes', label: 'Les quatre lignes', delay: 600, svgContent: `
      ${t(40, 230, '①', { s: 22, c: JAUNE })}${t(76, 230, 'x' + sub('max') + ' = C·V', { s: 21 })}${t(260, 230, 'et', { s: 19, c: P.muted })}${t(300, 230, 'τ =', { s: 21, c: ORANGE })}${frac(370, 222, 'x' + sub('éq'), 'x' + sub('max'), 54, { s: 20, c: ORANGE })}${t(410, 230, '⇒  x' + sub('éq') + ' = τ·C·V', { s: 21, c: ORANGE })}
      ${t(40, 296, '②', { s: 22, c: JAUNE })}${t(76, 296, '[A⁻]' + sub('éq') + ' = [H₃O⁺]' + sub('éq') + ' = C·τ', { s: 21, c: VIOLET })}
      ${t(40, 340, '③', { s: 22, c: JAUNE })}${t(76, 340, '[AH]' + sub('éq') + ' = C − C·τ = C(1 − τ)', { s: 21, c: CYAN })}
      ${t(40, 414, '④', { s: 22, c: JAUNE })}${t(76, 414, 'K =', { s: 24 })}${frac(190, 406, '(C·τ)' + sup('2'), 'C(1 − τ)', 120, { s: 22 })}${t(262, 414, '=', { s: 24 })}
      ${frac(350, 406, 'C·τ' + sup('2'), '1 − τ', 100, { s: 26, c: VERT })}
      <rect x="290" y="368" width="122" height="78" rx="12" fill="none" stroke="${VERT}" stroke-width="2.6"/>` },
    { id: 'application', label: 'Application 2019 N', delay: 1200, svgContent: `
      ${cadre(500, 260, 360, 186, P.observed, 2)}
      ${t(680, 290, 'National 2019 N', { s: 19, c: P.observed, a: 'middle' })}
      ${t(520, 326, 'C = 1,0·10⁻³ mol/L ; τ = 0,22', { s: 19 })}
      ${t(520, 380, 'K =', { s: 22 })}${frac(668, 372, '1,0·10⁻³ × 0,22' + sup('2'), '1 − 0,22', 170, { s: 19 })}
      ${t(680, 432, '≈ 6,2·10⁻⁵', { s: 24, c: VERT, a: 'middle' })}` },
    { id: 'piege', label: 'Le piège', delay: 1600, svgContent: `
      ${t(450, 494, '⚠ C en mol/L, τ sans unité (0,22 et non 22 %) ; ne pas oublier le carré de τ', { s: 18, c: ROSE, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'tableau', x: 40, y: 92, width: 820, height: 88, label: 'Tableau', description: 'x_éq = τ·x_max = τ·C·V.', color: P.muted },
    { id: 'k', x: 290, y: 368, width: 122, height: 78, label: 'Résultat', description: 'K = C·τ²/(1 − τ).', color: VERT },
    { id: 'app', x: 500, y: 260, width: 360, height: 186, label: '2019 N', description: 'C = 1,0·10⁻³ mol/L, τ = 0,22 : K ≈ 6,2·10⁻⁵.', color: P.observed },
  ],
  highlights: [{ id: 'resultat', cx: 350, cy: 406, radius: 70, label: 'K = C·τ²/(1 − τ)' }],
};

/* ── C5 : conductimétrie, de σ à K ─────────────────────────────────────────────────────────────────────────── */
export const PHYS_CH12_CROQUIS_CONDUCTIMETRIE: ScientificSchema = {
  id: 'phys_ch12_croquis_conductimetrie',
  title: 'Croquis au crayon — Conductimétrie : de σ à K, sans se tromper d’unité',
  subject: 'chemistry',
  keywords: ['conductimétrie', 'conductivité σ', 'conductance G = k·σ', 'conductivité molaire ionique λ', 'mol/m³ en mol/L', 'déterminer K par conductimétrie', 'σ = (λ1 + λ2)[H3O+]'],
  metadata: {
    ...META, lesson: 'Déterminer K par la conductimétrie',
    learningObjectives: ['Écrire σ = (λ(H₃O⁺) + λ(A⁻))·[H₃O⁺]éq', 'Convertir mol/m³ en mol/L', 'Enchaîner σ → [H₃O⁺]éq → τ → K'],
    llmIntents: ['montrer comment passer de la conductivité à K', 'expliquer la conversion mol par mètre cube en mol par litre', 'corriger une erreur d’unité en conductimétrie'],
    drawingSteps: ['G = k·σ', 'σ = (λ₁ + λ₂)·[H₃O⁺]éq', '[H₃O⁺]éq en mol/m³ puis en mol/L', 'τ = [H₃O⁺]éq/C', 'K = C·τ²/(1 − τ)'],
  },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'relation', label: 'La relation', delay: 0, svgContent: `${pencilDefs('ch12-co')}${marqueur('ch12-co-f', P.ink)}
      ${t(450, 36, 'Conductimétrie : de σ à K (acide éthanoïque, C = 1,0·10⁻³ mol/L)', { s: 23, c: JAUNE, a: 'middle' })}
      ${t(40, 86, 'G = k·σ', { s: 22, c: P.observed })}${t(160, 86, '(la cellule mesure G ; σ en S/m)', { s: 17, c: P.muted })}
      ${cadre(40, 104, 560, 58, JAUNE)}${t(320, 142, 'σ = (λ(H₃O⁺) + λ(CH₃COO⁻))·[H₃O⁺]' + sub('éq'), { s: 22, c: JAUNE, a: 'middle' })}
      ${t(620, 124, 'car [CH₃COO⁻]' + sub('éq') + ' = [H₃O⁺]' + sub('éq'), { s: 17, c: P.muted })}${t(620, 150, '(HO⁻ négligés)', { s: 17, c: P.muted })}` },
    { id: 'unites', label: 'Les unités', delay: 600, svgContent: `
      ${t(40, 206, 'Unités :', { s: 19, c: P.observed })}${t(140, 206, 'σ en S/m', { s: 19 })}${t(290, 206, 'λ en S·m²/mol', { s: 19 })}${t(480, 206, '⇒  [H₃O⁺] en mol/m³', { s: 19, c: ROSE })}` },
    { id: 'chaine', label: 'La chaîne', delay: 1100, svgContent: `
      ${t(40, 266, '[H₃O⁺]' + sub('éq') + ' =', { s: 21 })}
      ${frac(250, 258, 'σ', 'λ(H₃O⁺) + λ(CH₃COO⁻)', 210, { s: 20 })}
      ${t(362, 266, '=', { s: 21 })}${frac(460, 258, '4,6·10⁻³', '39,09·10⁻³', 120, { s: 20 })}
      ${t(530, 266, '= 0,118 mol/m³', { s: 21, c: VIOLET })}
      ${marqueur('ch12-co-r', ROSE)}<path d="M540 278 C 515 296 515 316 528 328" fill="none" stroke="${ROSE}" stroke-width="2.4" marker-end="url(#ch12-co-r)"/>
      ${t(506, 314, '÷ 1000', { s: 20, c: ROSE, a: 'end' })}
      ${t(530, 346, '= 1,18·10⁻⁴ mol/L', { s: 21, c: VIOLET })}
      ${t(40, 410, 'τ =', { s: 22, c: ORANGE })}${frac(120, 402, '[H₃O⁺]' + sub('éq'), 'C', 90, { s: 20, c: ORANGE })}${t(176, 410, '=', { s: 22 })}${frac(260, 402, '1,18·10⁻⁴', '1,0·10⁻³', 110, { s: 19 })}${t(322, 410, '= 0,118', { s: 22, c: ORANGE })}
      ${t(470, 410, 'K =', { s: 22 })}${frac(580, 402, 'C·τ' + sup('2'), '1 − τ', 70, { s: 20 })}${t(624, 410, '=', { s: 22 })}${t(650, 410, '1,58·10⁻⁵', { s: 24, c: VERT })}` },
    { id: 'piege', label: 'Le piège', delay: 1600, svgContent: `
      ${cadre(40, 452, 820, 50, ROSE, 2)}
      ${t(450, 485, '⚠ 1 mol/m³ = 10⁻³ mol/L : diviser par 1000 avant de comparer à C', { s: 20, c: ROSE, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'rel', x: 40, y: 104, width: 560, height: 58, label: 'Relation', description: 'σ = (λ(H₃O⁺) + λ(A⁻))·[H₃O⁺]éq, concentrations en mol/m³.', color: JAUNE },
    { id: 'conv', x: 520, y: 240, width: 300, height: 120, label: 'Conversion', description: '0,118 mol/m³ = 1,18·10⁻⁴ mol/L.', color: ROSE },
    { id: 'res', x: 460, y: 380, width: 400, height: 60, label: 'K', description: 'K = 1,58·10⁻⁵.', color: VERT },
  ],
  highlights: [{ id: 'conversion', cx: 700, cy: 306, radius: 60, label: '÷ 1000' }],
};

/* ── C6 : τ dépend de K et de C (courbes calculées) ───────────────────────────────────────────────────────── */
const TG = { x0: 90, y0: 420, w: 400, h: 330 };              // repère : log C de −4 à −1, τ de 0 à 1
const tauDe = (K: number, C: number): number => (-K + Math.sqrt(K * K + 4 * K * C)) / (2 * C);
const XT = (lc: number): number => TG.x0 + (lc + 4) / 3 * TG.w;
const YT = (tau: number): number => TG.y0 - tau * TG.h;
function cheminTau(K: number): string {
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) { const lc = -4 + 3 * i / 120; pts.push(`${i ? 'L' : 'M'}${XT(lc).toFixed(1)} ${YT(tauDe(K, 10 ** lc)).toFixed(1)}`); }
  return pts.join(' ');
}
const KA = 1.6e-5, KM = 1.8e-4;
const pt = (K: number, lc: number, c: string): string => `<circle cx="${XT(lc).toFixed(1)}" cy="${YT(tauDe(K, 10 ** lc)).toFixed(1)}" r="6" fill="${c}"/>`;
export const PHYS_CH12_CROQUIS_TAU_FACTEURS: ScientificSchema = {
  id: 'phys_ch12_croquis_tau_facteurs',
  title: 'Croquis au crayon — τ dépend de K et de C ; K ne dépend que de T',
  subject: 'chemistry',
  keywords: ['taux d’avancement final', 'τ dépend de la concentration', 'τ dépend de K', 'dilution augmente τ', 'acide éthanoïque', 'acide méthanoïque', 'nature de la réaction', 'état initial'],
  metadata: {
    ...META, lesson: 'De quoi dépend le taux d’avancement final ?',
    learningObjectives: ['Savoir que τ dépend de K (nature de la réaction) et de C (état initial)', 'Savoir que la dilution augmente τ sans changer K'],
    llmIntents: ['montrer que τ augmente quand on dilue', 'comparer deux acides de même concentration', 'distinguer τ et K'],
    drawingSteps: ['Le repère τ en fonction de C', 'Courbe de l’acide éthanoïque (calculée)', 'Courbe de l’acide méthanoïque (calculée)', 'Lecture : diluer → τ augmente', 'Lecture : K plus grande → τ plus grand', 'Le bilan'],
  },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'repere', label: 'Repère', delay: 0, svgContent: `${pencilDefs('ch12-tf')}${marqueur('ch12-tf-ax', P.muted)}${marqueur('ch12-tf-vert', VERT)}
      ${t(450, 34, 'τ dépend de K et de C (25 °C)', { s: 26, c: JAUNE, a: 'middle' })}
      <line x1="${TG.x0}" y1="${TG.y0}" x2="${TG.x0 + TG.w + 26}" y2="${TG.y0}" stroke="${P.muted}" stroke-width="2" marker-end="url(#ch12-tf-ax)"/>
      <line x1="${TG.x0}" y1="${TG.y0}" x2="${TG.x0}" y2="${TG.y0 - TG.h - 26}" stroke="${P.muted}" stroke-width="2" marker-end="url(#ch12-tf-ax)"/>
      ${[-4, -3, -2, -1].map(lc => `<line x1="${XT(lc)}" y1="${TG.y0 - 5}" x2="${XT(lc)}" y2="${TG.y0 + 5}" stroke="${P.muted}" stroke-width="1.6"/>${t(XT(lc), TG.y0 + 28, '10' + sup(String(lc).replace('-', '−')), { s: 18, c: P.muted, a: 'middle' })}`).join('')}
      ${[0.25, 0.5, 0.75, 1].map(v => `<line x1="${TG.x0 - 5}" y1="${YT(v)}" x2="${TG.x0 + 5}" y2="${YT(v)}" stroke="${P.muted}" stroke-width="1.6"/>${t(TG.x0 - 10, YT(v) + 6, String(v).replace('.', ','), { s: 17, c: P.muted, a: 'end' })}`).join('')}
      ${t(TG.x0 + TG.w + 20, TG.y0 + 58, 'C (mol/L)', { s: 18, a: 'end' })}${t(TG.x0 + 12, TG.y0 - TG.h - 14, 'τ', { s: 24, c: ORANGE })}` },
    { id: 'courbes', label: 'Les deux courbes (calculées)', delay: 500, svgContent: `
      <path d="${cheminTau(KM)}" fill="none" stroke="${VIOLET}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="${cheminTau(KA)}" fill="none" stroke="${CYAN}" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="${XT(-2.6)}" y1="${YT(0.92)}" x2="${XT(-2.35)}" y2="${YT(0.92)}" stroke="${VIOLET}" stroke-width="3.2"/>${t(XT(-2.3), YT(0.92) + 6, 'méthanoïque K = 1,8·10⁻⁴', { s: 17, c: VIOLET })}
      <line x1="${XT(-2.6)}" y1="${YT(0.82)}" x2="${XT(-2.35)}" y2="${YT(0.82)}" stroke="${CYAN}" stroke-width="3.2"/>${t(XT(-2.3), YT(0.82) + 6, 'éthanoïque K = 1,6·10⁻⁵', { s: 17, c: CYAN })}` },
    { id: 'lectures', label: 'Les deux lectures', delay: 1000, svgContent: `
      ${pt(KA, -2, CYAN)}${pt(KA, -3, CYAN)}${pt(KM, -2, VIOLET)}
      <path d="M${XT(-2) - 8} ${YT(tauDe(KA, 1e-2)) - 10} L${XT(-3) + 10} ${YT(tauDe(KA, 1e-3)) + 8}" fill="none" stroke="${VERT}" stroke-width="2.4" stroke-dasharray="6 5" marker-end="url(#ch12-tf-vert)"/>
      <path d="M${XT(-2)} ${YT(tauDe(KA, 1e-2)) - 10} L${XT(-2)} ${YT(tauDe(KM, 1e-2)) + 10}" fill="none" stroke="${VERT}" stroke-width="2.4" stroke-dasharray="6 5" marker-end="url(#ch12-tf-vert)"/>
      ${t(XT(-2) + 14, YT(tauDe(KA, 1e-2)) + 4, '0,039', { s: 16, c: CYAN })}${t(XT(-3) - 8, YT(tauDe(KA, 1e-3)) - 12, '0,12', { s: 16, c: CYAN, a: 'end' })}${t(XT(-2) + 10, YT(tauDe(KM, 1e-2)) - 6, '0,13', { s: 16, c: VIOLET })}` },
    { id: 'bilan', label: 'Bilan', delay: 1500, svgContent: `
      ${cadre(540, 76, 340, 112, VERT, 2.2)}${t(556, 108, 'même K, C ÷ 10 (diluer)', { s: 19, c: VERT })}${t(556, 140, 'τ : 0,039 → 0,12', { s: 19, c: VERT })}${t(556, 170, 'τ augmente', { s: 19, c: VERT })}
      ${cadre(540, 204, 340, 112, VERT, 2.2)}${t(556, 236, 'même C = 1,0·10⁻² mol/L', { s: 19, c: VERT })}${t(556, 268, 'K plus grande → τ plus grand', { s: 19, c: VERT })}${t(556, 298, '0,039 (éthanoïque) < 0,13', { s: 18, c: VERT })}
      ${cadre(540, 332, 340, 112, ROSE, 2.2)}${t(556, 364, '⚠ diluer change τ,', { s: 19, c: ROSE })}${t(556, 394, 'pas K : K ne dépend', { s: 19, c: ROSE })}${t(556, 424, 'que de la température', { s: 19, c: ROSE })}` },
  ],
  annotations: [
    { id: 'graph', x: 60, y: 60, width: 460, height: 400, label: 'τ(C)', description: 'Courbes calculées : τ = (−K + √(K² + 4KC))/(2C) pour les deux acides.', color: CYAN },
    { id: 'dilution', x: 540, y: 76, width: 340, height: 112, label: 'Dilution', description: 'Même K : C plus petite donne τ plus grand.', color: VERT },
    { id: 'nature', x: 540, y: 204, width: 340, height: 112, label: 'Nature', description: 'Même C : la plus grande K donne le plus grand τ.', color: VERT },
  ],
  highlights: [{ id: 'piege', cx: 710, cy: 388, radius: 120, label: 'τ change, K non' }],
};

/* ── C7 : rédiger au national ──────────────────────────────────────────────────────────────────────────────── */
export const PHYS_CH12_CROQUIS_REDIGER_NATIONAL: ScientificSchema = {
  id: 'phys_ch12_croquis_rediger_national',
  title: 'Croquis au crayon — Rédiger un exercice Qr / K du national en cinq étapes',
  subject: 'chemistry',
  keywords: ['rédiger national', 'méthode exercice Qr', 'expression littérale', 'application numérique', 'résultat sans unité', 'vérifier que Qr,éq', 'national chimie équilibre'],
  metadata: {
    ...META, lesson: 'Rédiger un exercice du national',
    learningObjectives: ['Organiser la réponse : équation, expression littérale, tableau, application numérique, résultat sans unité', 'Répondre à « vérifier que » en montrant le calcul'],
    llmIntents: ['montrer la méthode de rédaction au bac', 'expliquer ce que le correcteur attend', 'corriger un élève qui recopie la valeur à vérifier'],
    drawingSteps: ['L’équation avec les états', 'L’expression littérale de Qr', 'Le tableau d’avancement', 'L’application numérique', 'Le résultat sans unité'],
  },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('ch12-red')}${marqueur('ch12-red-f', P.muted)}
      ${t(450, 38, 'Au national : cinq étapes, dans l’ordre', { s: 26, c: JAUNE, a: 'middle' })}` },
    { id: 'etapes', label: 'Les étapes', delay: 400, svgContent: [
      ['1', 'L’équation, avec les états', 'AH' + sub('(aq)') + ' + H₂O' + sub('(l)') + ' ⇌ A⁻' + sub('(aq)') + ' + H₃O⁺' + sub('(aq)')],
      ['2', 'L’expression littérale', 'Q' + sub('r,éq') + ' : [A⁻]' + sub('éq') + '·[H₃O⁺]' + sub('éq') + ' en haut, [AH]' + sub('éq') + ' en bas'],
      ['3', 'Le tableau d’avancement', 'x' + sub('éq') + ' = [H₃O⁺]' + sub('éq') + '·V ; [AH]' + sub('éq') + ' = C − [H₃O⁺]' + sub('éq')],
      ['4', 'L’application numérique', 'on remplace : C en mol/L, τ sans unité'],
      ['5', 'Le résultat, sans unité', 'Q' + sub('r,éq') + ' = 5,0·10⁻⁴ (national 2022 R)'],
    ].map(([n, titre, ex], i) => {
      const y = 92 + i * 80;
      return `<circle cx="64" cy="${y + 14}" r="22" fill="none" stroke="${JAUNE}" stroke-width="2.6"/>${t(64, y + 22, n, { s: 22, c: JAUNE, a: 'middle' })}
        ${t(104, y + 10, titre, { s: 21 })}${t(104, y + 40, ex, { s: 18, c: i === 4 ? VERT : P.observed })}
        ${i < 4 ? `<line x1="64" y1="${y + 38}" x2="64" y2="${y + 56}" stroke="${P.muted}" stroke-width="2" marker-end="url(#ch12-red-f)"/>` : ''}`;
    }).join('') },
    { id: 'pieges', label: 'Ce que le correcteur refuse', delay: 1100, svgContent: `
      ${cadre(560, 96, 320, 300, ROSE, 2.2)}
      ${t(720, 128, 'refusé', { s: 22, c: ROSE, a: 'middle' })}
      ${t(578, 170, '✗ « vérifier que » :', { s: 18, c: ROSE })}${t(600, 196, 'recopier la valeur', { s: 18, c: ROSE })}
      ${t(578, 238, '✗ C à la place', { s: 18, c: ROSE })}${t(600, 264, 'de [AH]' + sub('éq'), { s: 18, c: ROSE })}
      ${t(578, 306, '✗ une unité à Q' + sub('r') + ' ou K', { s: 18, c: ROSE })}
      ${t(578, 348, '✗ l’AN sans la', { s: 18, c: ROSE })}${t(600, 374, 'formule littérale', { s: 18, c: ROSE })}` },
  ],
  annotations: [
    { id: 'etapes', x: 30, y: 70, width: 520, height: 420, label: 'Méthode', description: 'Équation, expression littérale, tableau, application numérique, résultat sans unité.', color: JAUNE },
    { id: 'refus', x: 560, y: 96, width: 320, height: 300, label: 'Refusé', description: 'Les réponses qui perdent les points au national.', color: ROSE },
  ],
  highlights: [{ id: 'resultat', cx: 300, cy: 434, radius: 120, label: 'Résultat sans unité' }],
};
