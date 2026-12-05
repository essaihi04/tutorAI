/**
 * Croquis et schémas de la banque du tuteur pour le cours « phys_ch9_transformations_lentes_rapides » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 * Les courbes n(I₂)(t) sont CALCULÉES (même modèle pour l'œil que les pages du cours, courbe-reglable.html :
 * n(t) = n_f·(1 − e^(−t/τ)), τ = 6 min · 3^((20 − θ)/20) · (0,1 / [I⁻]₀) ; ce modèle n'est jamais écrit sur le dessin).
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, pencilDefs } from '../pencilPalette';

const META = { courseId: 'phys_ch9_transformations_lentes_rapides', chapter: 'Transformations lentes et transformations rapides', visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed' };
const txt = (x: number, y: number, s: string, o: { t?: number; c?: string; a?: 'start' | 'middle' | 'end'; w?: string } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${o.a ?? 'start'}" font-size="${o.t ?? 22}" fill="${o.c ?? P.ink}" font-family="${FONT}"${o.w ? ` font-weight="${o.w}"` : ''}>${s}</text>`;

/* ── Repère n(I₂)(t) commun aux deux croquis de courbes ── */
const G = { x0: 110, x1: 600, y0: 430, y1: 110, tMax: 40, nMax: 4.5 };
const gx = (t: number) => G.x0 + (t / G.tMax) * (G.x1 - G.x0);
const gy = (n: number) => G.y0 - (n / G.nMax) * (G.y0 - G.y1);
const tau = (theta: number, c: number) => 6 * Math.pow(3, (20 - theta) / 20) * (0.1 / c);
/** Le chemin SVG de n(t) = nf·(1 − e^(−t/τ)), échantillonné (200 points) de 0 à tMax. */
function courbe(nf: number, ta: number): string {
  const pts: string[] = [];
  for (let i = 0; i <= 200; i++) { const t = (i / 200) * G.tMax; pts.push(`${gx(t).toFixed(1)},${gy(nf * (1 - Math.exp(-t / ta))).toFixed(1)}`); }
  return 'M' + pts.join(' L');
}
function repere(id: string): string {
  let s = `${pencilDefs(id)}<path d="M${G.x0} ${G.y0} L${G.x1 + 20} ${G.y0}" stroke="${P.ink}" stroke-width="3" marker-end="url(#${id}-arrow)"/>`
    + `<path d="M${G.x0} ${G.y0} L${G.x0} ${G.y1 - 30}" stroke="${P.ink}" stroke-width="3" marker-end="url(#${id}-arrow)"/>`
    + txt(G.x1 - 10, G.y0 + 40, 't (min)', { t: 19, c: P.muted }) + txt(G.x0 + 10, G.y1 - 32, 'n(I₂) (mmol)', { t: 19, c: P.muted });
  for (let t = 10; t <= 40; t += 10) s += `<line x1="${gx(t)}" y1="${G.y0 - 5}" x2="${gx(t)}" y2="${G.y0 + 5}" stroke="${P.ink}" stroke-width="2"/>` + txt(gx(t), G.y0 + 26, String(t), { t: 17, c: P.muted, a: 'middle' });
  for (let n = 1; n <= 4; n++) s += `<line x1="${G.x0 - 5}" y1="${gy(n)}" x2="${G.x0 + 5}" y2="${gy(n)}" stroke="${P.ink}" stroke-width="2"/>` + txt(G.x0 - 12, gy(n) + 6, String(n), { t: 17, c: P.muted, a: 'end' });
  return s;
}

export const PHYS_CH9_OX_RED_RECONNAITRE: ScientificSchema = {
  id: 'phys_ch9_ox_red_reconnaitre',
  title: 'Croquis — Reconnaître l’oxydant, le réducteur et les deux couples dans une équation',
  subject: 'chemistry',
  keywords: ['oxydant réducteur', 'reconnaître oxydant', 'couple ox red', 'oxydation réduction', 'zinc ions cuivre', 'gagne perd électrons', 'identifier les couples'],
  metadata: { ...META, lesson: 'Oxydant, réducteur, couple Ox/Red',
    learningObjectives: ['Repérer dans une équation qui gagne et qui perd des électrons', 'En déduire l’oxydant, le réducteur et les deux couples'],
    llmIntents: ['montrer comment reconnaître l’oxydant et le réducteur', 'retrouver les couples à partir d’une équation'],
    drawingSteps: ['Écrire l’équation Zn + Cu²⁺ → Zn²⁺ + Cu', 'Relier Cu²⁺ à Cu : gagne 2 e⁻', 'Relier Zn à Zn²⁺ : perd 2 e⁻', 'Écrire les couples Cu²⁺/Cu et Zn²⁺/Zn', 'Le piège : l’oxydant est réduit'] },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'equation', label: 'L’équation', delay: 0, svgContent: `${pencilDefs('ch9-oxred')}
      ${txt(450, 50, 'Qui gagne, qui perd des électrons ?', { t: 26, c: P.control, a: 'middle' })}
      ${txt(450, 225, 'Zn(s)  +  Cu²⁺(aq)  →  Zn²⁺(aq)  +  Cu(s)', { t: 34, a: 'middle' })}` },
    { id: 'reduction', label: 'Cu²⁺ gagne 2 e⁻', delay: 500, svgContent: `
      <path d="M392 182 C430 105 600 105 680 182" fill="none" stroke="${P.alert}" stroke-width="3.5" marker-end="url(#ch9-oxred-alert-arrow)"/>
      ${txt(540, 100, 'Cu²⁺ + 2e⁻ → Cu : il GAGNE 2 e⁻', { t: 21, c: P.alert, a: 'middle' })}
      ${txt(540, 130, 'réduction → Cu²⁺ est l’OXYDANT', { t: 21, c: P.alert, a: 'middle' })}` },
    { id: 'oxydation', label: 'Zn perd 2 e⁻', delay: 1000, svgContent: `
      <path d="M190 245 C240 330 440 330 520 245" fill="none" stroke="${P.positive}" stroke-width="3.5" marker-end="url(#ch9-oxred-green-arrow)"/>
      ${txt(355, 345, 'Zn → Zn²⁺ + 2e⁻ : il PERD 2 e⁻', { t: 21, c: P.positive, a: 'middle' })}
      ${txt(355, 375, 'oxydation → Zn est le RÉDUCTEUR', { t: 21, c: P.positive, a: 'middle' })}` },
    { id: 'couples', label: 'Les deux couples', delay: 1500, svgContent: `
      <rect x="560" y="320" width="300" height="78" rx="16" fill="none" stroke="${P.positive}" stroke-width="3"/>
      ${txt(710, 352, 'couples Ox/Red :', { t: 20, c: P.positive, a: 'middle' })}${txt(710, 384, 'Cu²⁺/Cu  et  Zn²⁺/Zn', { t: 22, c: P.positive, a: 'middle' })}
      <rect x="70" y="420" width="760" height="74" rx="16" fill="none" stroke="${P.alert}" stroke-width="3" stroke-dasharray="9 6"/>
      ${txt(450, 450, '⚠ L’oxydant SUBIT la réduction ; le réducteur SUBIT l’oxydation.', { t: 21, c: P.alert, a: 'middle' })}
      ${txt(450, 480, 'Dans un couple, l’oxydant s’écrit toujours à gauche : Ox/Red.', { t: 20, c: P.ink, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'gain', x: 380, y: 75, width: 320, height: 70, label: 'Réduction', description: 'Cu²⁺ capte 2 électrons : il est réduit, c’est l’oxydant.', color: P.alert },
    { id: 'perte', x: 180, y: 320, width: 360, height: 70, label: 'Oxydation', description: 'Zn cède 2 électrons : il est oxydé, c’est le réducteur.', color: P.positive },
  ],
  highlights: [{ id: 'piege', cx: 450, cy: 457, radius: 120, label: 'Le piège' }],
};

export const PHYS_CH9_DEMI_EQUATION_4_GESTES: ScientificSchema = {
  id: 'phys_ch9_demi_equation_4_gestes',
  title: 'Croquis — Demi-équation en milieu acide : les quatre gestes (Cr₂O₇²⁻/Cr³⁺)',
  subject: 'chemistry',
  keywords: ['demi-équation électronique', 'équilibrer demi-équation', 'milieu acide', 'H2O H+ électrons', 'dichromate', 'quatre gestes', 'conservation des charges'],
  metadata: { ...META, lesson: 'Demi-équation électronique',
    learningObjectives: ['Équilibrer une demi-équation en milieu acide dans l’ordre : atomes, O, H, charges', 'Vérifier éléments et charges'],
    llmIntents: ['fiche méthode demi-équation', 'équilibrer le couple dichromate'],
    drawingSteps: ['Écrire le couple', 'Atomes autres que O et H', 'O avec H₂O', 'H avec H⁺', 'Charges avec e⁻', 'Vérifier'] },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'couple', label: 'Le couple', delay: 0, svgContent: `
      ${txt(450, 42, 'Demi-équation du couple Cr₂O₇²⁻ / Cr³⁺ (milieu acide)', { t: 25, c: P.control, a: 'middle' })}
      ${txt(40, 100, '0.', { t: 22, c: P.muted })}${txt(90, 100, 'Cr₂O₇²⁻  ⇌  Cr³⁺', { t: 25 })}${txt(560, 100, 'oxydant à gauche', { t: 19, c: P.muted })}` },
    { id: 'atomes', label: 'Geste 1', delay: 400, svgContent: `
      ${txt(40, 165, '1.', { t: 22, c: P.control })}${txt(90, 165, 'Cr₂O₇²⁻  ⇌  <tspan fill="${P.control}">2</tspan>Cr³⁺', { t: 25 })}${txt(560, 165, 'atomes ≠ O, H : 2 Cr', { t: 19, c: P.control })}` },
    { id: 'oxygene', label: 'Geste 2', delay: 800, svgContent: `
      ${txt(40, 230, '2.', { t: 22, c: P.control })}${txt(90, 230, 'Cr₂O₇²⁻  ⇌  2Cr³⁺ <tspan fill="${P.control}">+ 7H₂O</tspan>', { t: 25 })}${txt(560, 230, 'O avec H₂O : 7 O', { t: 19, c: P.control })}` },
    { id: 'hydrogene', label: 'Geste 3', delay: 1200, svgContent: `
      ${txt(40, 295, '3.', { t: 22, c: P.control })}${txt(90, 295, 'Cr₂O₇²⁻ <tspan fill="${P.control}">+ 14H⁺</tspan>  ⇌  2Cr³⁺ + 7H₂O', { t: 25 })}${txt(560, 295, 'H avec H⁺ : 14 H', { t: 19, c: P.control })}` },
    { id: 'charges', label: 'Geste 4', delay: 1600, svgContent: `
      ${txt(40, 360, '4.', { t: 22, c: P.control })}${txt(90, 360, 'Cr₂O₇²⁻ + 14H⁺ <tspan fill="${P.control}">+ 6e⁻</tspan>  ⇌  2Cr³⁺ + 7H₂O', { t: 25 })}${txt(640, 360, 'charges : +12 → +6', { t: 19, c: P.control })}` },
    { id: 'verifier', label: 'Vérifier', delay: 2000, svgContent: `
      <rect x="60" y="390" width="780" height="70" rx="16" fill="none" stroke="${P.positive}" stroke-width="3"/>
      ${txt(450, 422, 'Cr₂O₇²⁻(aq) + 14H⁺(aq) + 6e⁻ ⇌ 2Cr³⁺(aq) + 7H₂O(l)', { t: 24, c: P.positive, a: 'middle' })}
      ${txt(450, 450, 'Cr 2 = 2 · O 7 = 7 · H 14 = 14 · charges +6 = +6', { t: 19, c: P.positive, a: 'middle' })}
      ${txt(450, 498, '⚠ les électrons s’ajoutent du côté de l’OXYDANT', { t: 20, c: P.alert, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'ordre', x: 30, y: 135, width: 840, height: 240, label: 'Ordre des gestes', description: 'Atomes autres que O et H, puis O avec H₂O, puis H avec H⁺, puis charges avec e⁻.', color: P.control },
    { id: 'verif', x: 60, y: 390, width: 780, height: 70, label: 'Vérification', description: 'Éléments et charges conservés.', color: P.positive },
  ],
  highlights: [{ id: 'electrons', cx: 330, cy: 352, radius: 70, label: '6 e⁻' }],
};

const PALIER2 = gy(2), PALIER4 = gy(4);
export const PHYS_CH9_CONCENTRATION_LIMITANT: ScientificSchema = {
  id: 'phys_ch9_concentration_limitant',
  title: 'Croquis — Augmenter une concentration : réactif en excès ou réactif limitant ?',
  subject: 'chemistry',
  keywords: ['concentration facteur cinétique', 'réactif limitant', 'réactif en excès', 'palier', 'état final', 'courbes comparées', 'eau oxygénée iodure'],
  metadata: { ...META, lesson: 'La concentration initiale, facteur cinétique',
    learningObjectives: ['Voir qu’une concentration plus grande accélère la transformation', 'Distinguer : plus de réactif en excès → même palier ; plus de réactif limitant → palier plus haut'],
    llmIntents: ['expliquer le piège du réactif limitant sur les courbes', 'comparer des courbes à concentrations différentes'],
    drawingSteps: ['Tracer le repère n(I₂)(t)', 'Courbe de référence', 'I⁻ doublé : plus raide, même palier', 'H₂O₂ doublé : palier doublé', 'Conclure'] },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'repere', label: 'Repère', delay: 0, svgContent: `${repere('ch9-conc')}
      ${txt(450, 34, 'H₂O₂(aq) + 2I⁻(aq) + 2H⁺(aq) → I₂(aq) + 2H₂O(l)  à 20 °C', { t: 20, c: P.control, a: 'middle' })}` },
    { id: 'reference', label: 'Référence', delay: 400, svgContent: `
      <path d="${courbe(2, tau(20, 0.1))}" fill="none" stroke="${P.observed}" stroke-width="3.5"/>
      ${txt(620, 132, 'réf. : [I⁻]₀ = 0,1 mol/L', { t: 18, c: P.observed })}${txt(620, 156, 'n(H₂O₂)₀ = 2 mmol', { t: 18, c: P.observed })}` },
    { id: 'exces', label: 'I⁻ en excès doublé', delay: 900, svgContent: `
      <path d="${courbe(2, tau(20, 0.2))}" fill="none" stroke="${P.positive}" stroke-width="3.5"/>
      <line x1="${G.x0}" y1="${PALIER2}" x2="${G.x1}" y2="${PALIER2}" stroke="${P.muted}" stroke-width="1.5" stroke-dasharray="6 6"/>
      ${txt(620, 210, '[I⁻]₀ doublé (en excès) :', { t: 18, c: P.positive })}${txt(620, 234, 'plus raide, MÊME palier', { t: 18, c: P.positive })}${txt(620, 258, '2 mmol', { t: 18, c: P.positive })}` },
    { id: 'limitant', label: 'H₂O₂ limitant doublé', delay: 1400, svgContent: `
      <path d="${courbe(4, tau(20, 0.1))}" fill="none" stroke="${P.alert}" stroke-width="3.5"/>
      <line x1="${G.x0}" y1="${PALIER4}" x2="${G.x1}" y2="${PALIER4}" stroke="${P.muted}" stroke-width="1.5" stroke-dasharray="6 6"/>
      ${txt(620, 310, 'n(H₂O₂)₀ doublé (limitant) :', { t: 18, c: P.alert })}${txt(620, 334, 'plus raide ET palier', { t: 18, c: P.alert })}${txt(620, 358, 'doublé : 4 mmol', { t: 18, c: P.alert })}` },
    { id: 'conclusion', label: 'Conclusion', delay: 1900, svgContent: `
      ${txt(620, 410, '⚠ le palier = x_max :', { t: 18, c: P.alert })}${txt(620, 434, 'il dépend du limitant', { t: 18, c: P.alert })}
      ${txt(450, 505, 'Concentration plus grande → transformation plus rapide', { t: 21, c: P.positive, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'meme', x: G.x0, y: PALIER2 - 20, width: G.x1 - G.x0, height: 40, label: 'Même palier', description: 'Augmenter le réactif en excès ne change pas x_max.', color: P.positive },
    { id: 'double', x: G.x0, y: PALIER4 - 20, width: G.x1 - G.x0, height: 40, label: 'Palier doublé', description: 'Augmenter le réactif limitant augmente x_max.', color: P.alert },
  ],
  highlights: [{ id: 'debut', cx: gx(3), cy: gy(1.5), radius: 70, label: 'Début des courbes' }],
};

export const PHYS_CH9_TEMPERATURE_COURBES: ScientificSchema = {
  id: 'phys_ch9_temperature_courbes',
  title: 'Croquis — La température : trois courbes, un seul état final',
  subject: 'chemistry',
  keywords: ['température facteur cinétique', 'courbes à différentes températures', 'même état final', 'durée de la transformation', 'plus chaud plus rapide', 'palier'],
  metadata: { ...META, lesson: 'La température, facteur cinétique',
    learningObjectives: ['Lire sur des courbes que la température diminue la durée', 'Retenir que l’état final ne dépend pas de la température'],
    llmIntents: ['comparer trois températures sur la courbe n(I₂)', 'montrer le même palier'],
    drawingSteps: ['Repère n(I₂)(t)', '20 °C : palier vers 30 min', '40 °C : vers 10 min', '60 °C : vers 3 min', 'Même palier 2 mmol'] },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'repere', label: 'Repère', delay: 0, svgContent: `${repere('ch9-temp')}
      ${txt(450, 34, 'Même mélange ([I⁻]₀ = 0,1 mol/L ; n(H₂O₂)₀ = 2 mmol), trois températures', { t: 20, c: P.control, a: 'middle' })}` },
    { id: 'froid', label: '20 °C', delay: 400, svgContent: `
      <path d="${courbe(2, tau(20, 0.1))}" fill="none" stroke="${P.observed}" stroke-width="3.5"/>
      <line x1="${gx(5 * tau(20, 0.1))}" y1="${PALIER2 - 8}" x2="${gx(5 * tau(20, 0.1))}" y2="${G.y0}" stroke="${P.observed}" stroke-width="1.5" stroke-dasharray="5 5"/>
      ${txt(625, 160, '20 °C : palier vers 30 min', { t: 19, c: P.observed })}` },
    { id: 'tiede', label: '40 °C', delay: 900, svgContent: `
      <path d="${courbe(2, tau(40, 0.1))}" fill="none" stroke="${P.control}" stroke-width="3.5"/>
      <line x1="${gx(5 * tau(40, 0.1))}" y1="${PALIER2 - 8}" x2="${gx(5 * tau(40, 0.1))}" y2="${G.y0}" stroke="${P.control}" stroke-width="1.5" stroke-dasharray="5 5"/>
      ${txt(625, 200, '40 °C : vers 10 min', { t: 19, c: P.control })}` },
    { id: 'chaud', label: '60 °C', delay: 1400, svgContent: `
      <path d="${courbe(2, tau(60, 0.1))}" fill="none" stroke="${P.alert}" stroke-width="3.5"/>
      ${txt(625, 240, '60 °C : vers 3 min', { t: 19, c: P.alert })}` },
    { id: 'conclusion', label: 'Même palier', delay: 1900, svgContent: `
      <line x1="${G.x0}" y1="${PALIER2}" x2="${G.x1}" y2="${PALIER2}" stroke="${P.positive}" stroke-width="2" stroke-dasharray="7 6"/>
      ${txt(G.x1 - 4, PALIER2 - 12, '2 mmol', { t: 19, c: P.positive, a: 'end' })}
      ${txt(625, 320, 'θ plus haute :', { t: 20, c: P.positive })}${txt(625, 346, 'durée plus courte,', { t: 20, c: P.positive })}${txt(625, 372, 'MÊME état final', { t: 20, c: P.positive })}
      ${txt(625, 420, '⚠ la température ne', { t: 18, c: P.alert })}${txt(625, 444, 'change pas x_max', { t: 18, c: P.alert })}` },
  ],
  annotations: [
    { id: 'palier', x: G.x0, y: PALIER2 - 20, width: G.x1 - G.x0, height: 40, label: 'Même palier', description: 'L’état final ne dépend pas de la température.', color: P.positive },
  ],
  highlights: [{ id: 'durees', cx: gx(12), cy: G.y0 - 10, radius: 110, label: 'Durées' }],
};

/* Échelle de temps logarithmique : x = a + b·log10(t en s). */
const ex = (s: number) => 90 + (Math.log10(s) + 1) * 80;
export const PHYS_CH9_ECHELLE_DUREES: ScientificSchema = {
  id: 'phys_ch9_echelle_durees',
  title: 'Croquis — Rapide ou lente : une échelle des durées',
  subject: 'chemistry',
  keywords: ['transformation rapide', 'transformation lente', 'durée', 'échelle de temps', 'exemples', 'moyens d’observation', 'précipitation', 'rouille'],
  metadata: { ...META, lesson: 'Transformations rapides et lentes',
    learningObjectives: ['Classer des transformations selon leur durée', 'Savoir que le classement dépend du moyen d’observation'],
    llmIntents: ['situer des exemples rapides et lents sur une échelle de durées'],
    drawingSteps: ['Tracer un axe des durées', 'Zone rapide : on ne voit pas d’évolution', 'Zone lente : on peut la suivre', 'Placer les exemples', 'Le piège du moyen d’observation'] },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'axe', label: 'Axe des durées', delay: 0, svgContent: `${pencilDefs('ch9-ech')}
      ${txt(450, 42, 'Durée d’une transformation (échelle de 10 en 10)', { t: 24, c: P.control, a: 'middle' })}
      <path d="M70 260 L860 260" stroke="${P.ink}" stroke-width="3" marker-end="url(#ch9-ech-arrow)"/>
      ${[[0.1, '0,1 s'], [1, '1 s'], [60, '1 min'], [3600, '1 h'], [86400, '1 jour'], [31536000, '1 an']].map(([s, l]) => `<line x1="${ex(+s)}" y1="252" x2="${ex(+s)}" y2="268" stroke="${P.ink}" stroke-width="2"/>${txt(ex(+s), 292, String(l), { t: 17, c: P.muted, a: 'middle' })}`).join('')}` },
    { id: 'zones', label: 'Rapide / lente', delay: 500, svgContent: `
      <rect x="70" y="80" width="${ex(1) - 70}" height="150" rx="14" fill="${P.positive}" fill-opacity="0.08" stroke="${P.positive}" stroke-width="2.5"/>
      ${txt((70 + ex(1)) / 2, 110, 'RAPIDE', { t: 23, c: P.positive, a: 'middle' })}${txt((70 + ex(1)) / 2, 136, 'on ne voit', { t: 17, c: P.positive, a: 'middle' })}${txt((70 + ex(1)) / 2, 158, 'pas l’évolution', { t: 17, c: P.positive, a: 'middle' })}
      <rect x="${ex(1) + 10}" y="80" width="${850 - ex(1) - 10}" height="150" rx="14" fill="${P.observed}" fill-opacity="0.06" stroke="${P.observed}" stroke-width="2.5"/>
      ${txt((ex(1) + 860) / 2, 110, 'LENTE : on peut suivre l’évolution (secondes, minutes, heures…)', { t: 20, c: P.observed, a: 'middle' })}` },
    { id: 'exemples', label: 'Exemples', delay: 1000, svgContent: `
      <circle cx="${ex(0.2)}" cy="200" r="7" fill="${P.positive}"/>${txt(ex(0.2), 330, 'précipité', { t: 17, c: P.positive, a: 'middle' })}${txt(ex(0.2), 352, 'Ag⁺ + Cl⁻', { t: 17, c: P.positive, a: 'middle' })}
      <circle cx="${ex(0.5)}" cy="180" r="7" fill="${P.positive}"/>${txt(ex(0.5) + 30, 390, 'titrage (I₂ + S₂O₃²⁻)', { t: 17, c: P.positive, a: 'middle' })}
      <line x1="${ex(0.5)}" y1="188" x2="${ex(0.5) + 20}" y2="372" stroke="${P.positive}" stroke-width="1.2" stroke-dasharray="4 4"/>
      <circle cx="${ex(1200)}" cy="200" r="7" fill="${P.observed}"/>${txt(ex(1200), 330, 'H₂O₂ + I⁻', { t: 17, c: P.observed, a: 'middle' })}${txt(ex(1200), 352, '(minutes)', { t: 17, c: P.observed, a: 'middle' })}
      <circle cx="${ex(86400 * 3)}" cy="200" r="7" fill="${P.observed}"/>${txt(ex(86400 * 3), 330, 'estérification', { t: 17, c: P.observed, a: 'middle' })}${txt(ex(86400 * 3), 352, '(jours)', { t: 17, c: P.observed, a: 'middle' })}
      <circle cx="${ex(31536000)}" cy="200" r="7" fill="${P.observed}"/>${txt(ex(31536000) - 10, 330, 'rouille du fer', { t: 17, c: P.observed, a: 'middle' })}${txt(ex(31536000) - 10, 352, '(années)', { t: 17, c: P.observed, a: 'middle' })}` },
    { id: 'piege', label: 'Moyen d’observation', delay: 1500, svgContent: `
      <rect x="90" y="420" width="720" height="72" rx="16" fill="none" stroke="${P.alert}" stroke-width="3" stroke-dasharray="9 6"/>
      ${txt(450, 450, '⚠ Le classement dépend du moyen d’observation :', { t: 20, c: P.alert, a: 'middle' })}
      ${txt(450, 478, 'l’œil, un capteur ou un enregistrement rapide ne voient pas la même chose.', { t: 18, c: P.ink, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'rapide', x: 70, y: 80, width: ex(1) - 70, height: 150, label: 'Rapide', description: 'L’état final semble atteint dès le mélange.', color: P.positive },
    { id: 'lente', x: ex(1) + 10, y: 80, width: 850 - ex(1) - 10, height: 150, label: 'Lente', description: 'L’évolution dure assez pour être suivie.', color: P.observed },
  ],
  highlights: [{ id: 'piege', cx: 450, cy: 456, radius: 120, label: 'Moyen d’observation' }],
};
