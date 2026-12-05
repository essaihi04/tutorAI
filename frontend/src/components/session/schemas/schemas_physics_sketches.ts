import type { ScientificSchema } from './types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, BAC_PENCIL_PALETTE_ID, pencilDefs } from './pencilPalette';
import {
  afficheur, bosse, capteur, clocheAVide, cordeOndulante, defsPeinture, defsPhysique, diapasonEtBille, ecranOscillo, instants,
  mainQuiTient, perleSurCorde, regle, ressortAnime, bouchon, animerValeurs, clipBalayage, surfaceEau,
} from './peintureSvg';

/** Une légende courte à la craie. */
/** Une double flèche à la craie (deux pointes), de (x1, y1) à (x2, y2). */
const D2 = (x1: number, y1: number, x2: number, y2: number, c: string, m: string) => {
  const xm = (x1 + x2) / 2, ym = (y1 + y2) / 2;
  return `<path d="M${xm} ${ym} L${x1} ${y1}" stroke="${c}" stroke-width="3.5" marker-end="url(#${m})"/><path d="M${xm} ${ym} L${x2} ${y2}" stroke="${c}" stroke-width="3.5" marker-end="url(#${m})"/>`;
};
const T = (x: number, y: number, s: string, c: string, taille = 21, ancre = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${ancre}" font-size="${taille}" fill="${c}" font-family="${FONT}">${s}</text>`;
/** L'état allumé (1) ou éteint (0) d'un capteur à chaque image : la corde est soulevée sous lui. */
const allumage = (y: (x: number, t: number) => number, x: number, dur: number, images: number, seuil = 4) =>
  instants(dur, images).map(t => (y(x, t) > seuil ? 1 : 0));

const COURSE = 'phys_ch1_waves';
const CHAPTER = 'Ondes mécaniques progressives';
const LESSON = 'Propagation, retard et célérité';
const SOURCE_URL = 'https://www.youtube.com/watch?v=E79tE5gmdrk';
const SOURCE_TEACHER = 'Jihad El Goufifa';
const SOURCE_TITLE = 'Physique-Chimie 2Bac - 1: Les ondes mécaniques progressives (Cours)';

// Une bosse court le long de la corde ; la perle P monte et redescend sur place. En bas, une onde périodique à la
// surface de l'eau : le bouchon oscille sur place, il n'avance pas avec l'onde.
const PL_DUR = 4, PL_IM = 48, PL_XS = 190, PL_Y0 = 230, PL_XP = 470;
const plY = (x: number, t: number) => bosse(t - 0.3 - (x - PL_XS) / 300, 0.7, 70); // v = 300 unités/s, bosse de 0,7 s
const plEau = (x: number, t: number) => 10 * Math.sin(2 * Math.PI * (t / 1 - (x - 40) / 200)); // T = 1 s, λ = 200 → v = 200 unités/s

export const PHYS_CROQUIS_PROPAGATION_LOCALE: ScientificSchema = {
  id: 'phys_croquis_propagation_locale',
  title: 'Propagation et mouvement local',
  subject: 'physics',
  keywords: ['onde mécanique progressive', 'onde sur une corde', 'perturbation corde', 'propagation sans transport de matière', 'mouvement local', 'impulsion', 'bouchon qui flotte'],
  metadata: {
    courseId: 'phys_ch1_waves', chapter: 'Ondes mécaniques progressives', lesson: 'Propagation, retard et célérité',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1',
    sourceUrl: 'https://www.youtube.com/watch?v=E79tE5gmdrk', sourceTeacher: 'Jihad El Goufifa',
    sourceVideoTitle: 'Physique-Chimie 2Bac - 1: Les ondes mécaniques progressives (Cours)', auditStatus: 'video_reviewed',
    sourceTimecodes: ['09:30–12:00 · impulsion sur une corde et directions du mouvement'],
    learningObjectives: ['Distinguer propagation de la perturbation et mouvement local du milieu', 'Montrer l’absence de transport global de matière'],
    llmIntents: ['dessiner une impulsion qui se propage', 'expliquer ce qui bouge dans une onde mécanique'],
    drawingSteps: ['La main donne une secousse au bout de la corde', 'La bosse avance le long de la corde', 'La perle P monte puis redescend sur place', 'Le bouchon sur l’eau oscille sans avancer'],
  },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'milieu', label: 'Corde et main', delay: 0, svgContent: `${pencilDefs('phys-prop')}${defsPeinture('phpl')}${defsPhysique('phpl')}
      <line x1="${PL_XS}" y1="${PL_Y0}" x2="890" y2="${PL_Y0}" stroke="${P.muted}" stroke-width="2" stroke-dasharray="9 8"/>
      ${cordeOndulante(PL_XS, 900, PL_Y0, plY, { dur: PL_DUR, images: PL_IM })}
      ${perleSurCorde('phpl', PL_XP, PL_Y0, plY, { dur: PL_DUR, images: PL_IM })}
      ${mainQuiTient('phpl', t => [PL_XS, PL_Y0 - plY(PL_XS, t)], { dur: PL_DUR, images: PL_IM })}
      ${T(PL_XP + 28, PL_Y0 + 36, 'P', P.control, 26)}` },
    { id: 'directions', label: 'Deux mouvements', delay: 550, svgContent: `
      <path d="M330 70 L760 70" fill="none" stroke="${P.positive}" stroke-width="4" marker-end="url(#phys-prop-green-arrow)"/>
      ${T(545, 54, 'la perturbation avance', P.positive, 23)}
      ${D2(PL_XP - 34, PL_Y0 - 84, PL_XP - 34, PL_Y0 + 14, P.control, 'phys-prop-arrow')}
      ${T(PL_XP - 50, PL_Y0 - 100, 'P oscille sur place', P.control, 21, 'end')}` },
    { id: 'eau', label: 'Bouchon sur l’eau', delay: 1000, svgContent: `
      ${surfaceEau('phpl', 40, 860, 410, 500, plEau, { dur: 1, images: 24 })}
      ${bouchon('phpl', 450, t => 400 - plEau(450, t), { dur: 1, images: 24 })}
      <path d="M560 360 L780 360" stroke="${P.positive}" stroke-width="3" marker-end="url(#phys-prop-green-arrow)"/>
      ${T(670, 345, 'l’onde avance', P.positive, 20)}
      ${T(450, 350, 'le bouchon reste', P.control, 20)}` },
  ],
  annotations: [
    { id: 'pulse', x: 190, y: 120, width: 700, height: 150, label: 'Perturbation', description: 'La forme progresse de proche en proche dans le milieu matériel.', color: P.positive },
    { id: 'point', x: 420, y: 120, width: 100, height: 150, label: 'Point P', description: 'P s’écarte de sa position d’équilibre puis y revient : il ne voyage pas avec l’onde.', color: P.control },
    { id: 'bouchon', x: 40, y: 330, width: 820, height: 170, label: 'Bouchon', description: 'Le bouchon monte et descend au passage de l’onde mais reste sur place : l’onde transporte de l’énergie et une information, pas de matière.', color: P.observed },
  ],
  highlights: [{ id: 'two_motions', cx: 470, cy: 200, radius: 150, label: 'Propagation ≠ mouvement local' }],
};

// À gauche, la main secoue la corde (mouvement ⟂) ; à droite, la main pousse le bout du ressort (mouvement ∥) :
// la compression avance, chaque spire avance puis revient (ξ(x, t) = s(t − x/v)).
const TL_DUR = 3, TL_IM = 45;
const tlY = (x: number, t: number) => bosse(t - 0.2 - (x - 110) / 220, 0.55, 62);
const tlXi = (x: number, t: number) => bosse(t - 0.2 - (x - 545) / 220, 0.5, 14);
const tlSpire = 545 + (327 * 12) / 26; // la spire repérée (haut de la 6ᵉ spire)
const tlSpireX = instants(TL_DUR, TL_IM).map(t => (tlSpire + tlXi(tlSpire, t)).toFixed(1));

export const PHYS_CROQUIS_TRANSVERSALE_LONGITUDINALE: ScientificSchema = {
  id: 'phys_croquis_transversale_longitudinale',
  title: 'Onde transversale ou longitudinale',
  subject: 'physics',
  keywords: ['onde transversale', 'onde longitudinale', 'corde ressort', 'compression dilatation', 'directions propagation perturbation', 'main corde ressort'],
  metadata: {
    courseId: 'phys_ch1_waves', chapter: 'Ondes mécaniques progressives', lesson: 'Propagation, retard et célérité',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1',
    sourceUrl: 'https://www.youtube.com/watch?v=E79tE5gmdrk', sourceTeacher: 'Jihad El Goufifa',
    sourceVideoTitle: 'Physique-Chimie 2Bac - 1: Les ondes mécaniques progressives (Cours)', auditStatus: 'video_reviewed',
    sourceTimecodes: ['09:30–12:00 · corde transversale', '29:00–32:00 · ressort et compression longitudinale'],
    learningObjectives: ['Comparer direction de propagation et direction du mouvement local', 'Classer une onde mécanique'],
    llmIntents: ['comparer onde transversale et longitudinale', 'dessiner corde et ressort avec les directions'],
    drawingSteps: ['À gauche, la main secoue la corde de haut en bas', 'La perle monte et descend : ⟂ à la propagation', 'À droite, la main pousse le ressort', 'La compression avance ; la spire marquée avance et recule : ∥ à la propagation'],
  },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'supports', label: 'Corde et ressort', delay: 0, svgContent: `${pencilDefs('phys-tl')}${defsPeinture('phtl')}${defsPhysique('phtl')}
      <line x1="450" y1="40" x2="450" y2="490" stroke="${P.muted}" stroke-width="2" stroke-dasharray="8 8"/>
      ${T(240, 60, 'TRANSVERSALE', P.observed, 26)}${T(690, 60, 'LONGITUDINALE', P.input, 26)}
      ${cordeOndulante(110, 430, 285, tlY, { dur: TL_DUR, images: TL_IM, pas: 10 })}
      ${perleSurCorde('phtl', 300, 285, tlY, { dur: TL_DUR, images: TL_IM })}
      ${mainQuiTient('phtl', t => [110, 285 - tlY(110, t)], { dur: TL_DUR, images: TL_IM, depuis: 'bas' })}
      <rect x="872" y="230" width="16" height="110" rx="3" fill="url(#phtl-metalH)"/>
      ${ressortAnime(545, 872, 285, 26, 13, tlXi, { dur: TL_DUR, images: TL_IM })}
      <circle cx="${tlSpireX[0]}" cy="259" r="7" fill="url(#phtl-bille)">${animerValeurs('cx', tlSpireX, TL_DUR)}</circle>
      ${mainQuiTient('phtl', t => [545 + tlXi(545, t), 285], { dur: TL_DUR, images: TL_IM, depuis: 'bas' })}` },
    { id: 'fleches', label: 'Directions', delay: 550, svgContent: `
      <path d="M150 130 L410 130" stroke="${P.positive}" stroke-width="4" marker-end="url(#phys-tl-green-arrow)"/>${T(280, 115, 'propagation', P.positive, 20)}
      ${D2(268, 200, 268, 318, P.control, 'phys-tl-arrow')}
      ${T(240, 420, 'mouvement ⟂ propagation', P.control, 21)}
      <path d="M580 130 L850 130" stroke="${P.positive}" stroke-width="4" marker-end="url(#phys-tl-green-arrow)"/>${T(715, 115, 'propagation', P.positive, 20)}
      ${D2(tlSpire - 42, 215, tlSpire + 42, 215, P.control, 'phys-tl-arrow')}
      ${T(690, 420, 'mouvement ∥ propagation', P.control, 21)}
      ${T(760, 345, 'compression', P.observed, 19)}` },
  ],
  annotations: [
    { id: 'transverse', x: 40, y: 45, width: 400, height: 400, label: 'Transversale', description: 'Le mouvement local est perpendiculaire à la direction de propagation : la perle monte et descend pendant que la bosse avance.', color: P.observed },
    { id: 'longitudinal', x: 470, y: 45, width: 410, height: 400, label: 'Longitudinale', description: 'Le mouvement local est parallèle à la direction de propagation : la spire marquée avance puis revient pendant que la compression avance.', color: P.input },
  ],
  highlights: [{ id: 'directions', cx: 450, cy: 255, radius: 235, label: 'Comparer les directions' }],
};

// Gauche : la pompe retire l'air de la cloche (air de 1 à 0 puis rentrée d'air) ; le marteau frappe toujours, mais
// les arcs du son faiblissent avec l'air. Droite : le diapason vibre et repousse la bille.
const SM_DUR = 8;
const smAir = (t: number) => (t < 1.5 ? 1 : t < 5.5 ? 1 - (t - 1.5) / 4 : t < 7 ? 0 : (t - 7));

export const PHYS_CROQUIS_SON_MILIEU: ScientificSchema = {
  id: 'phys_croquis_son_milieu',
  title: 'Le son a besoin d’un milieu',
  subject: 'physics',
  keywords: ['son milieu matériel', 'cloche à vide', 'son dans le vide', 'diapason bille', 'onde sonore', 'pompe à vide', 'sonnette'],
  metadata: {
    courseId: 'phys_ch1_waves', chapter: 'Ondes mécaniques progressives', lesson: 'Propagation, retard et célérité',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1',
    sourceUrl: 'https://www.youtube.com/watch?v=E79tE5gmdrk', sourceTeacher: 'Jihad El Goufifa',
    sourceVideoTitle: 'Physique-Chimie 2Bac - 1: Les ondes mécaniques progressives (Cours)', auditStatus: 'video_reviewed',
    sourceTimecodes: ['18:00–22:00 · sonnette sous cloche et diapason avec bille'],
    learningObjectives: ['Établir que le son est une onde mécanique', 'Relier vibration de la source et mise en mouvement du milieu'],
    llmIntents: ['dessiner l’expérience de la cloche à vide', 'dessiner le diapason et la bille'],
    drawingSteps: ['La sonnette sonne sous la cloche de verre', 'La pompe retire l’air : le manomètre descend', 'Le marteau frappe toujours mais le son faiblit', 'Le diapason vibre et repousse la bille'],
  },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'cloche', label: 'Cloche à vide', delay: 0, svgContent: `${pencilDefs('phys-son')}${defsPeinture('phsm')}${defsPhysique('phsm')}
      ${T(230, 52, 'Sonnette sous cloche', P.observed, 24)}
      ${clocheAVide('phsm', 200, 400, smAir, { dur: SM_DUR, images: 32 })}
      ${T(410, 448, 'pompe', P.muted, 19)}
      ${T(230, 470, 'air retiré → son faible', P.alert, 21)}` },
    { id: 'diapason', label: 'Diapason', delay: 600, svgContent: `
      ${T(680, 52, 'Diapason + bille', P.input, 24)}
      ${diapasonEtBille('phsm', 640, 430)}
      ${T(680, 490, 'la bille est repoussée', P.positive, 21)}` },
  ],
  annotations: [
    { id: 'vacuum', x: 40, y: 75, width: 420, height: 410, label: 'Cloche à vide', description: 'La sonnette continue de vibrer mais le son reçu diminue lorsque la pompe retire l’air : le son a besoin d’un milieu matériel pour se propager.', color: P.alert },
    { id: 'fork', x: 500, y: 75, width: 360, height: 420, label: 'Diapason', description: 'Le déplacement de la bille rend visible la vibration de la source sonore : la source met la matière voisine en mouvement.', color: P.input },
  ],
  highlights: [{ id: 'matter', cx: 450, cy: 275, radius: 235, label: 'Le son exige de la matière' }],
};

export const PHYS_CROQUIS_SUPERPOSITION: ScientificSchema = {
  id: 'phys_croquis_superposition',
  title: 'Croquis au crayon — Superposition de deux perturbations',
  subject: 'physics',
  keywords: ['superposition ondes', 'deux perturbations se croisent', 'interférence impulsions', 'ondes après croisement'],
  metadata: {
    courseId: 'phys_ch1_waves', chapter: 'Ondes mécaniques progressives', lesson: 'Propagation, retard et célérité',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1',
    sourceUrl: 'https://www.youtube.com/watch?v=E79tE5gmdrk', sourceTeacher: 'Jihad El Goufifa',
    sourceVideoTitle: 'Physique-Chimie 2Bac - 1: Les ondes mécaniques progressives (Cours)', auditStatus: 'video_reviewed',
    sourceTimecodes: ['23:30–27:00 · approche, superposition puis séparation de deux impulsions'],
    learningObjectives: ['Appliquer le principe de superposition', 'Montrer que les perturbations poursuivent leur propagation après le croisement'],
    llmIntents: ['dessiner deux impulsions qui se croisent', 'expliquer la superposition algébrique'],
    drawingSteps: ['Tracer trois lignes temporelles', 'Dessiner les impulsions avant le croisement', 'Additionner les déformations au croisement', 'Replacer les impulsions après le croisement'],
  },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'avant', label: 'Avant', delay: 0, svgContent: `${pencilDefs('phys-sup')}
      <text x="75" y="105" font-size="21" fill="${P.muted}" font-family="${FONT}">avant</text><line x1="160" y1="100" x2="840" y2="100" stroke="${P.muted}" stroke-width="2"/>
      <path d="M180 100 L245 100 Q275 35 305 100 L430 100" fill="none" stroke="${P.input}" stroke-width="4"/>
      <path d="M500 100 L620 100 Q650 165 680 100 L820 100" fill="none" stroke="${P.alert}" stroke-width="4"/>
      <path d="M315 55 L430 55" stroke="${P.positive}" stroke-width="3" marker-end="url(#phys-sup-green-arrow)"/><path d="M685 175 L570 175" stroke="${P.positive}" stroke-width="3" marker-end="url(#phys-sup-green-arrow)"/>` },
    { id: 'pendant', label: 'Pendant', delay: 500, svgContent: `
      <text x="65" y="275" font-size="21" fill="${P.muted}" font-family="${FONT}">pendant</text><line x1="160" y1="270" x2="840" y2="270" stroke="${P.muted}" stroke-width="2"/>
      <path d="M250 270 L650 270" fill="none" stroke="${P.control}" stroke-width="5"/>
      <text x="700" y="240" font-size="19" fill="${P.control}" font-family="${FONT}">compensation exacte</text>` },
    { id: 'apres', label: 'Après', delay: 1000, svgContent: `
      <text x="75" y="445" font-size="21" fill="${P.muted}" font-family="${FONT}">après</text><line x1="160" y1="440" x2="840" y2="440" stroke="${P.muted}" stroke-width="2"/>
      <path d="M180 440 L300 440 Q330 505 360 440 L480 440" fill="none" stroke="${P.alert}" stroke-width="4"/>
      <path d="M520 440 L640 440 Q670 375 700 440 L820 440" fill="none" stroke="${P.input}" stroke-width="4"/>
      <text x="450" y="505" text-anchor="middle" font-size="20" fill="${P.positive}" font-family="${FONT}">formes retrouvées · propagation poursuivie</text>` },
  ],
  annotations: [{ id: 'sum', x: 235, y: 205, width: 465, height: 120, label: 'Superposition', description: 'Au croisement, l’élongation résultante est la somme algébrique des deux élongations.', color: P.control }],
  highlights: [{ id: 'crossing', cx: 450, cy: 270, radius: 150, label: 'Croisement temporaire' }],
};

// Ressort : AB = 0,90 m, v = 2,0 m·s⁻¹ → τ = 0,45 s, en TEMPS RÉEL (1 m = 400 unités, v = 800 unités/s).
// A est à 0,30 m de la main (tA = 0,15 s), B à 1,20 m (tB = 0,60 s). ξ(x, t) = s(t − x/v), s = poussée de 0,15 s.
const RC_DUR = 1.6, RC_IM = 48, RC_X0 = 190, RC_Y = 290;
const RC_XA = RC_X0 + 120, RC_XB = RC_XA + 360;
const rcXi = (x: number, t: number) => bosse(t - 0.05 - (x - RC_X0) / 800, 0.15, 19);
const rcLed = (x: number) => instants(RC_DUR, RC_IM).map(t => (rcXi(x, t) > 2 ? 1 : 0));
const rcVu = (ts: number) => instants(RC_DUR, RC_IM).map(t => (t - 0.05 >= ts && t < RC_DUR - 0.06 ? 1 : 0));

export const PHYS_CROQUIS_RESSORT_CELERITE: ScientificSchema = {
  id: 'phys_croquis_ressort_celerite',
  title: 'Mesurer la célérité sur un ressort',
  subject: 'physics',
  keywords: ['ressort célérité', 'onde sur ressort', 'capteurs retard distance', 'mesure vitesse propagation', 'compression ressort', 'main pousse le ressort'],
  metadata: {
    courseId: 'phys_ch1_waves', chapter: 'Ondes mécaniques progressives', lesson: 'Propagation, retard et célérité',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1',
    sourceUrl: 'https://www.youtube.com/watch?v=E79tE5gmdrk', sourceTeacher: 'Jihad El Goufifa',
    sourceVideoTitle: 'Physique-Chimie 2Bac - 1: Les ondes mécaniques progressives (Cours)', auditStatus: 'video_reviewed',
    sourceTimecodes: ['29:00–33:00 · ressort, règle et chronométrage de la propagation'],
    learningObjectives: ['Relier distance, retard et célérité', 'Identifier les grandeurs à mesurer expérimentalement'],
    llmIntents: ['dessiner le montage de mesure sur ressort', 'expliquer v égale d sur tau'],
    drawingSteps: ['La main pousse d’un coup le bout du ressort', 'La compression avance', 'Le capteur A s’allume à tA, le capteur B à tB', 'La règle donne AB ; τ = tB − tA ; v = AB / τ'],
  },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'montage', label: 'Montage', delay: 0, svgContent: `${pencilDefs('phys-res')}${defsPeinture('phrc')}${defsPhysique('phrc')}
      ${capteur('phrc', RC_XA, 175, 420, rcLed(RC_XA), RC_DUR, { bague: P.observed, faisceau: 54 })}
      ${capteur('phrc', RC_XB, 175, 420, rcLed(RC_XB), RC_DUR, { bague: P.control, faisceau: 54 })}
      ${ressortAnime(RC_X0, 900, RC_Y, 28, 24, rcXi, { dur: RC_DUR, images: RC_IM })}
      ${mainQuiTient('phrc', t => [RC_X0 + rcXi(RC_X0, t), RC_Y], { dur: RC_DUR, images: RC_IM })}
      ${T(RC_XA - 40, 185, 'A', P.observed, 28)}${T(RC_XB - 40, 185, 'B', P.control, 28)}
      <path d="M240 72 L420 72" stroke="${P.positive}" stroke-width="4" marker-end="url(#phys-res-green-arrow)"/>${T(330, 57, 'compression', P.positive, 20)}
      ${T(30, 40, 'temps réel', P.muted, 19, 'start')}` },
    { id: 'mesure', label: 'Mesure', delay: 650, svgContent: `
      ${afficheur(RC_XA, 128, 'tA = 0,15 s', { couleur: P.observed, taille: 19, visible: rcVu(0.15), dur: RC_DUR })}
      ${afficheur(RC_XB, 128, 'tB = 0,60 s', { couleur: P.control, taille: 19, visible: rcVu(0.6), dur: RC_DUR })}
      ${regle(RC_XA, 446, RC_XB - RC_XA, 8)}
      ${T((RC_XA + RC_XB) / 2, 500, 'AB = 0,90 m', P.ink, 22)}
      ${T(150, 472, 'τ = tB − tA', P.reference, 22)}${T(150, 502, '= 0,45 s', P.reference, 22)}
      ${T(800, 472, 'v = AB / τ', P.positive, 22)}${T(800, 502, '= 2,0 m·s⁻¹', P.positive, 22)}` },
  ],
  annotations: [{ id: 'measure', x: 260, y: 90, width: 470, height: 345, label: 'Mesure de propagation', description: 'La distance AB = 0,90 m est connue ; le retard vaut τ = tB − tA = 0,60 − 0,15 = 0,45 s ; donc v = AB / τ = 2,0 m·s⁻¹. Les unités doivent être en m et s.', color: P.observed }],
  highlights: [{ id: 'formula', cx: 800, cy: 485, radius: 95, label: 'v = d/τ' }],
};

export const PHYS_CROQUIS_CORDE_POULIE: ScientificSchema = {
  id: 'phys_croquis_corde_poulie',
  title: 'Croquis au crayon — Corde tendue par une masse',
  subject: 'physics',
  keywords: ['corde poulie masse', 'tension corde', 'célérité tension masse linéique', 'v racine T sur mu', 'poids Mg'],
  metadata: {
    courseId: 'phys_ch1_waves', chapter: 'Ondes mécaniques progressives', lesson: 'Propagation, retard et célérité',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1',
    sourceUrl: 'https://www.youtube.com/watch?v=E79tE5gmdrk', sourceTeacher: 'Jihad El Goufifa',
    sourceVideoTitle: 'Physique-Chimie 2Bac - 1: Les ondes mécaniques progressives (Cours)', auditStatus: 'video_reviewed',
    sourceTimecodes: ['44:00–51:00 · corde de longueur L, poulie, masse et bilan des forces'],
    learningObjectives: ['Relier la célérité à la tension et à la masse linéique', 'Déduire la tension du poids de la masse suspendue'],
    llmIntents: ['dessiner corde poulie masse suspendue', 'expliquer l’effet de la tension sur la célérité'],
    drawingSteps: ['Tracer la corde et la poulie', 'Suspendre la masse M', 'Ajouter T et P', 'Écrire T voisin de Mg puis v égale racine de T sur mu'],
  },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'montage', label: 'Corde et poulie', delay: 0, svgContent: `${pencilDefs('phys-poulie')}
      <line x1="80" y1="210" x2="690" y2="210" stroke="${P.ink}" stroke-width="5"/><circle cx="720" cy="210" r="34" fill="none" stroke="${P.muted}" stroke-width="4"/>
      <path d="M690 210 Q720 176 754 210 L754 370" fill="none" stroke="${P.ink}" stroke-width="5"/>
      <rect x="700" y="370" width="108" height="90" rx="8" fill="none" stroke="${P.control}" stroke-width="4"/><text x="754" y="425" text-anchor="middle" font-size="28" fill="${P.control}" font-family="${FONT}">M</text>
      <path d="M100 165 L670 165" stroke="${P.positive}" stroke-width="4" marker-end="url(#phys-poulie-green-arrow)"/><text x="385" y="135" text-anchor="middle" font-size="21" fill="${P.positive}" font-family="${FONT}">onde sur la corde</text>
      <path d="M100 260 L670 260" stroke="${P.muted}" stroke-width="3" marker-end="url(#phys-poulie-arrow)"/><text x="385" y="295" text-anchor="middle" font-size="21" fill="${P.muted}" font-family="${FONT}">L</text>` },
    { id: 'forces', label: 'Forces et relation', delay: 650, svgContent: `
      <path d="M754 375 L754 305" stroke="${P.input}" stroke-width="4" marker-end="url(#phys-poulie-arrow)"/><text x="775" y="325" font-size="22" fill="${P.input}" font-family="${FONT}">T</text>
      <path d="M754 455 L754 505" stroke="${P.alert}" stroke-width="4" marker-end="url(#phys-poulie-alert-arrow)"/><text x="780" y="500" font-size="22" fill="${P.alert}" font-family="${FONT}">P = Mg</text>
      <rect x="125" y="340" width="455" height="115" rx="20" fill="none" stroke="${P.reference}" stroke-width="3"/>
      <text x="352" y="382" text-anchor="middle" font-size="25" fill="${P.ink}" font-family="${FONT}">à l’équilibre : T ≈ Mg</text>
      <text x="352" y="430" text-anchor="middle" font-size="30" fill="${P.positive}" font-family="${FONT}">v = √(T / μ)</text>` },
  ],
  annotations: [{ id: 'tension', x: 660, y: 160, width: 170, height: 345, label: 'Masse suspendue', description: 'À l’équilibre et avec une poulie idéale, la tension de la corde est égale au poids Mg.', color: P.control }],
  highlights: [{ id: 'law', cx: 350, cy: 400, radius: 175, label: 'Tension et inertie linéique' }],
};

// S (la main) et M (la perle) : M refait le mouvement de S avec le retard τ = SM / v. Ici SM = 450 unités,
// v = 300 unités/s → τ = 1,5 s à l'écran. L'écran trace yS(t) et yM(t) = yS(t − τ), calculées, au rythme de la corde.
const RT_DUR = 4, RT_IM = 48, RT_XS = 190, RT_XM = 640, RT_Y0 = 220, RT_TAU = (RT_XM - RT_XS) / 300;
const rtS = (t: number) => bosse(t - 0.2, 0.6, 60);
const rtY = (x: number, t: number) => rtS(t - (x - RT_XS) / 300);
const rtEcran = { x: 470, y: 330, w: 380, h: 150 };
const rtTrace = (retard: number, base: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 190; i++) { const t = (i / 190) * RT_DUR; pts.push(`${(rtEcran.x + (t / RT_DUR) * rtEcran.w).toFixed(1)} ${(base - rtS(t - retard) * 0.85).toFixed(1)}`); }
  return 'M' + pts.join(' L');
};

export const PHYS_CROQUIS_RETARD: ScientificSchema = {
  id: 'phys_croquis_retard',
  title: 'Retard entre la source S et le point M',
  subject: 'physics',
  keywords: ['retard onde source point M', 'tau SM sur v', 'élongation yM yS', 'onde progressive relation temporelle', 'oscilloscope deux voies'],
  metadata: {
    courseId: 'phys_ch1_waves', chapter: 'Ondes mécaniques progressives', lesson: 'Propagation, retard et célérité',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1',
    sourceUrl: 'https://www.youtube.com/watch?v=E79tE5gmdrk', sourceTeacher: 'Jihad El Goufifa',
    sourceVideoTitle: 'Physique-Chimie 2Bac - 1: Les ondes mécaniques progressives (Cours)', auditStatus: 'video_reviewed',
    sourceTimecodes: ['56:00–58:20 · source S, point M, distance et retard temporel'],
    learningObjectives: ['Interpréter le retard comme une translation temporelle', 'Écrire τ égale SM sur v et yM de t égale yS de t moins τ'],
    llmIntents: ['dessiner le retard entre S et M', 'expliquer la relation yM(t)=yS(t−tau)'],
    drawingSteps: ['La main en S secoue la corde', 'La perle M refait le même mouvement plus tard', 'La règle donne SM', 'L’écran montre yS(t) puis yM(t), décalée de τ', 'τ = SM / v et yM(t) = yS(t − τ)'],
  },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'positions', label: 'S et M', delay: 0, svgContent: `${pencilDefs('phys-ret')}${defsPeinture('phrt')}${defsPhysique('phrt')}
      ${cordeOndulante(RT_XS, 900, RT_Y0, rtY, { dur: RT_DUR, images: RT_IM })}
      ${perleSurCorde('phrt', RT_XM, RT_Y0, rtY, { dur: RT_DUR, images: RT_IM })}
      ${mainQuiTient('phrt', t => [RT_XS, RT_Y0 - rtY(RT_XS, t)], { dur: RT_DUR, images: RT_IM })}
      ${T(RT_XS + 28, RT_Y0 - 30, 'S', P.input, 26)}${T(RT_XM, RT_Y0 + 44, 'M', P.control, 26)}
      ${regle(RT_XS, 280, RT_XM - RT_XS, 9)}${T((RT_XS + RT_XM) / 2, 270, 'SM = d', P.ink, 21)}
      <path d="M300 70 L560 70" stroke="${P.positive}" stroke-width="4" marker-end="url(#phys-ret-green-arrow)"/>${T(430, 55, 'célérité v', P.positive, 20)}` },
    { id: 'profils', label: 'Signaux décalés', delay: 550, svgContent: `
      ${ecranOscillo('phrt', rtEcran.x, rtEcran.y, rtEcran.w, rtEcran.h)}
      ${clipBalayage('phrt-bal', rtEcran.x, rtEcran.y, rtEcran.w, rtEcran.h, RT_DUR, { images: RT_IM })}
      <path d="${rtTrace(0, 395)}" fill="none" stroke="${P.input}" stroke-width="3" clip-path="url(#phrt-bal)"/>
      <path d="${rtTrace(RT_TAU, 465)}" fill="none" stroke="${P.control}" stroke-width="3" clip-path="url(#phrt-bal)"/>
      ${T(rtEcran.x - 22, 400, 'yS', P.input, 19, 'end')}${T(rtEcran.x - 22, 470, 'yM', P.control, 19, 'end')}
      <path d="M${(rtEcran.x + (0.5 / RT_DUR) * rtEcran.w).toFixed(0)} 352 L${(rtEcran.x + ((0.5 + RT_TAU) / RT_DUR) * rtEcran.w).toFixed(0)} 352" stroke="${P.positive}" stroke-width="3" marker-end="url(#phys-ret-green-arrow)"/>
      ${T(rtEcran.x + ((0.5 + RT_TAU / 2) / RT_DUR) * rtEcran.w, 346, 'τ', P.positive, 22)}` },
    { id: 'relations', label: 'Relations', delay: 1000, svgContent: `
      ${T(220, 400, 'τ = SM / v', P.positive, 26)}
      ${T(220, 450, 'yM(t) = yS(t − τ)', P.reference, 25)}` },
  ],
  annotations: [{ id: 'delay', x: 100, y: 40, width: 780, height: 460, label: 'Retard', description: 'M reproduit le mouvement de S avec un retard τ = SM/v, sans changement de forme dans le modèle idéal : yM(t) = yS(t − τ).', color: P.reference }],
  highlights: [{ id: 'relation', cx: 220, cy: 425, radius: 150, label: 'Translation temporelle' }],
};

// Deux capteurs : AB = 0,80 m, v = 40 m·s⁻¹ → tA = 12 ms, tB = 32 ms. Échelle 1 m = 450 unités ; ralenti ×100
// (1 ms de l'expérience = 0,1 s à l'écran). La corde suit y(x, t) = s(t − (x − xS)/v), s = bosse de 10 ms.
const AB_DUR = 6, AB_IM = 60, AB_XS = 190, AB_Y0 = 300;
const AB_XA = AB_XS + 0.48 * 450, AB_XB = AB_XA + 0.8 * 450; // A en 406, B en 766
const abY = (x: number, t: number) => bosse(t * 10 - 2 - (x - AB_XS) / 18, 10, 62); // t affiché (s) → t réel (ms) ; 18 unités par ms
const abVu = (tms: number) => instants(AB_DUR, AB_IM).map(t => (t * 10 - 2 >= tms && t * 10 - 2 < 56 ? 1 : 0));

export const PHYS_CROQUIS_DEUX_CAPTEURS: ScientificSchema = {
  id: 'phys_croquis_deux_capteurs',
  title: 'Deux capteurs sur une corde',
  subject: 'physics',
  keywords: ['deux capteurs onde', 'capteurs A B corde', 'distance retard célérité', 'AB 80 cm 20 ms', 'protocole onde', 'main agite la corde', 'cellule photoélectrique'],
  metadata: {
    courseId: 'phys_ch1_waves', chapter: 'Ondes mécaniques progressives', lesson: 'Retard et célérité — mesurer sans confondre',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Identifier d, tA et tB dans un montage', 'Convertir les unités avant le calcul de v'],
    llmIntents: ['dessiner deux capteurs sur une corde', 'poser un calcul de célérité à partir de AB et du retard'],
    drawingSteps: ['Une main agite le bout de la corde : une bosse part', 'Le capteur A s’allume à tA = 12 ms', 'Le capteur B s’allume à tB = 32 ms', 'La règle donne AB = 0,80 m', 'τ = 20 ms = 0,020 s puis v = 40 m·s⁻¹'],
  },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'montage', label: 'Montage', delay: 0, svgContent: `${pencilDefs('phys-ab')}${defsPeinture('phab')}${defsPhysique('phab')}
      ${capteur('phab', AB_XA, 175, 430, allumage(abY, AB_XA, AB_DUR, AB_IM), AB_DUR, { bague: P.observed, faisceau: 66 })}
      ${capteur('phab', AB_XB, 175, 430, allumage(abY, AB_XB, AB_DUR, AB_IM), AB_DUR, { bague: P.control, faisceau: 66 })}
      ${cordeOndulante(AB_XS, 900, AB_Y0, abY, { dur: AB_DUR, images: AB_IM })}
      ${mainQuiTient('phab', t => [AB_XS, AB_Y0 - abY(AB_XS, t)], { dur: AB_DUR, images: AB_IM })}
      ${T(AB_XA - 40, 185, 'A', P.observed, 28)}${T(AB_XB - 40, 185, 'B', P.control, 28)}
      <path d="M250 70 L420 70" stroke="${P.positive}" stroke-width="4" marker-end="url(#phys-ab-green-arrow)"/>${T(335, 56, 'propagation', P.positive, 20)}
      ${T(30, 40, 'ralenti ×100', P.muted, 19, 'start')}` },
    { id: 'mesures', label: 'Mesures et unités', delay: 600, svgContent: `
      ${afficheur(AB_XA, 128, 'tA = 12 ms', { couleur: P.observed, taille: 19, visible: abVu(12), dur: AB_DUR })}
      ${afficheur(AB_XB, 128, 'tB = 32 ms', { couleur: P.control, taille: 19, visible: abVu(32), dur: AB_DUR })}
      ${regle(AB_XA, 446, AB_XB - AB_XA, 9)}
      ${T((AB_XA + AB_XB) / 2, 500, 'AB = 80 cm = 0,80 m', P.ink, 21)}
      ${T(150, 472, 'τ = 20 ms', P.reference, 22)}${T(150, 502, '= 0,020 s', P.reference, 22)}
      ${T(812, 502, 'v = 40 m·s⁻¹', P.positive, 24)}` },
  ],
  annotations: [
    { id: 'ab', x: 340, y: 90, width: 490, height: 345, label: 'Deux détections', description: 'Le même signal est détecté en A puis en B ; le retard est la différence des deux dates : τ = tB − tA = 32 − 12 = 20 ms.', color: P.observed },
    { id: 'calc', x: 40, y: 380, width: 840, height: 130, label: 'Calcul', description: 'On convertit avant de calculer : AB = 0,80 m et τ = 0,020 s, donc v = AB / τ = 0,80 / 0,020 = 40 m·s⁻¹.', color: P.positive },
  ],
  highlights: [{ id: 'units', cx: 586, cy: 470, radius: 190, label: 'Convertir avant de calculer' }],
};

// Deux capteurs, temps réel : pic en A à 1,5 s, pic en B à 3,5 s → τ = 2,0 s. y(x, t) = s(t − (x − 120)/190),
// s = bosse de 1 s (pic à 0,5 s) ; A en 310, B en 690. L'écran (0,5 s par division) trace les deux signaux calculés.
const SR_DUR = 6, SR_IM = 60, SR_Y0 = 165, SR_XA = 310, SR_XB = 690;
const srS = (u: number) => bosse(u, 1, 48);
const srY = (x: number, t: number) => srS(t - (x - 120) / 190);
const SR_E = { x: 120, y: 268, w: 720, h: 180 }; // écran : 0 → 5 s
const srX = (t: number) => SR_E.x + (t / 5) * SR_E.w;
const srTrace = (pic: number, base: number) => {
  const pts: string[] = [];
  for (let i = 0; i <= 250; i++) { const t = (i / 250) * 5; pts.push(`${srX(t).toFixed(1)} ${(base - srS(t - pic + 0.5) * 1.35).toFixed(1)}`); }
  return 'M' + pts.join(' L');
};

export const PHYS_CROQUIS_SIGNAUX_RETARD: ScientificSchema = {
  id: 'phys_croquis_signaux_retard',
  title: 'Décalage de deux signaux',
  subject: 'physics',
  keywords: ['signaux capteurs A B', 'signaux homologues', 'pics décalés retard', 'retard graphique', 'lecture graphique retard', 'points homologues', 'tA 1,5 tB 3,5', 'écran deux voies'],
  metadata: {
    courseId: 'phys_ch1_waves', chapter: 'Ondes mécaniques progressives', lesson: 'Méthode BAC — exploiter deux signaux',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Repérer deux points homologues sur des signaux', 'Lire τ puis calculer la célérité'],
    llmIntents: ['dessiner deux pics décalés', 'montrer comment lire un retard sur un graphe'],
    drawingSteps: ['La bosse passe sous le capteur A puis sous le capteur B', 'L’écran trace le signal de A puis celui de B', 'On projette les deux pics sur l’axe du temps', 'tA = 1,5 s et tB = 3,5 s donc τ = 2,0 s'],
  },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'axes', label: 'Corde et capteurs', delay: 0, svgContent: `${pencilDefs('phys-signals')}${defsPeinture('phsr')}${defsPhysique('phsr')}
      ${capteur('phsr', SR_XA, 62, 222, allumage(srY, SR_XA, SR_DUR, SR_IM, 6), SR_DUR, { bague: P.observed, faisceau: 40 })}
      ${capteur('phsr', SR_XB, 62, 222, allumage(srY, SR_XB, SR_DUR, SR_IM, 6), SR_DUR, { bague: P.control, faisceau: 40 })}
      ${cordeOndulante(120, 900, SR_Y0, srY, { dur: SR_DUR, images: SR_IM })}
      ${mainQuiTient('phsr', t => [120, SR_Y0 - srY(120, t)], { dur: SR_DUR, images: SR_IM, depuis: 'bas' })}
      ${T(SR_XA - 38, 72, 'A', P.observed, 26)}${T(SR_XB - 38, 72, 'B', P.control, 26)}` },
    { id: 'courbes', label: 'Deux signaux', delay: 450, svgContent: `
      ${ecranOscillo('phsr', SR_E.x, SR_E.y, SR_E.w, SR_E.h)}
      ${clipBalayage('phsr-bal', SR_E.x, SR_E.y, SR_E.w, SR_E.h, SR_DUR, { tFin: 5, images: SR_IM })}
      <path d="${srTrace(1.5, 385)}" fill="none" stroke="${P.observed}" stroke-width="3.5" clip-path="url(#phsr-bal)"/>
      <path d="${srTrace(3.5, 440)}" fill="none" stroke="${P.control}" stroke-width="3.5" clip-path="url(#phsr-bal)"/>
      ${T(srX(1.5) - 34, 325, 'A', P.observed, 22)}${T(srX(3.5) + 34, 385, 'B', P.control, 22)}
      <line x1="${srX(1.5)}" y1="${385 - 48 * 1.35}" x2="${srX(1.5)}" y2="${SR_E.y + SR_E.h + 6}" stroke="${P.observed}" stroke-width="2.5" stroke-dasharray="7 6"/>
      <line x1="${srX(3.5)}" y1="${440 - 48 * 1.35}" x2="${srX(3.5)}" y2="${SR_E.y + SR_E.h + 6}" stroke="${P.control}" stroke-width="2.5" stroke-dasharray="7 6"/>
      ${T(srX(1.5), SR_E.y + SR_E.h + 40, 'tA = 1,5 s', P.observed, 20)}${T(srX(3.5), SR_E.y + SR_E.h + 40, 'tB = 3,5 s', P.control, 20)}
      ${T(SR_E.x + SR_E.w + 4, SR_E.y + SR_E.h + 40, 't (s)', P.ink, 20, 'end')}${T(SR_E.x, SR_E.y + SR_E.h + 40, '0', P.ink, 20)}` },
    { id: 'retard', label: 'Retard', delay: 900, svgContent: `
      <path d="M${srX(1.5) + 6} 300 L${srX(3.5) - 6} 300" stroke="${P.positive}" stroke-width="4" marker-end="url(#phys-signals-green-arrow)"/>
      ${T(srX(2.5), 292, 'τ = 2,0 s', P.positive, 22)}
      ${T(760, 512, 'même pic = points homologues', P.reference, 19)}` },
  ],
  annotations: [{ id: 'peaks', x: 120, y: 255, width: 720, height: 260, label: 'Pics homologues', description: 'On mesure le décalage horizontal entre deux points de même forme, ici les maxima : τ = tB − tA = 3,5 − 1,5 = 2,0 s.', color: P.positive }],
  highlights: [{ id: 'tau', cx: 480, cy: 300, radius: 150, label: 'Décalage horizontal' }],
};

// Quatre petites scènes : corde (transversale), ressort (longitudinale), bouchon sur l'eau (énergie sans matière),
// deux capteurs (retard et célérité). Chaque mouvement suit son équation.
const BI_DUR = 3, BI_IM = 45;
const biY = (x: number, t: number) => bosse(t - 0.2 - (x - 170) / 200, 0.55, 46);
const biXi = (x: number, t: number) => bosse(t - 0.2 - (x - 560) / 200, 0.5, 11);
const biEau = (x: number, t: number) => 8 * Math.sin(2 * Math.PI * (t / 1 - (x - 40) / 160));
const biC = (x: number, t: number) => bosse(t - 0.2 - (x - 560) / 260, 0.45, 40);

export const PHYS_CROQUIS_BILAN_ONDES: ScientificSchema = {
  id: 'phys_croquis_bilan_ondes',
  title: 'Bilan des ondes mécaniques',
  subject: 'physics',
  keywords: ['bilan ondes mécaniques', 'carte onde propagation retard célérité', 'milieu énergie transversale longitudinale', 'synthèse chapitre ondes'],
  metadata: {
    courseId: 'phys_ch1_waves', chapter: 'Ondes mécaniques progressives', lesson: 'Bilan de compétence',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Relier définition, types et mesure d’une onde mécanique', 'Mobiliser τ et v avec les unités SI'],
    llmIntents: ['dessiner le bilan du chapitre des ondes', 'faire une carte propagation types retard célérité'],
    drawingSteps: ['Une corde secouée : onde transversale', 'Un ressort poussé : onde longitudinale', 'Un bouchon sur l’eau : l’énergie avance, pas la matière', 'Deux capteurs : τ = tB − tA puis v = d / τ'],
  },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'centre', label: 'Deux types', delay: 0, svgContent: `${pencilDefs('phys-bilan')}${defsPeinture('phbi')}${defsPhysique('phbi')}
      <line x1="450" y1="20" x2="450" y2="500" stroke="${P.muted}" stroke-width="2" stroke-dasharray="8 8"/>
      <line x1="20" y1="262" x2="880" y2="262" stroke="${P.muted}" stroke-width="2" stroke-dasharray="8 8"/>
      ${cordeOndulante(170, 440, 150, biY, { dur: BI_DUR, images: BI_IM, pas: 10, epaisseur: 6 })}
      ${mainQuiTient('phbi', t => [170, 150 - biY(170, t)], { dur: BI_DUR, images: BI_IM })}
      ${T(300, 52, 'transversale ⟂', P.observed, 22)}
      <rect x="860" y="105" width="14" height="90" rx="3" fill="url(#phbi-metalH)"/>
      ${ressortAnime(560, 860, 150, 22, 12, biXi, { dur: BI_DUR, images: BI_IM })}
      ${mainQuiTient('phbi', t => [560 + biXi(560, t), 150], { dur: BI_DUR, images: BI_IM })}
      ${T(700, 52, 'longitudinale ∥', P.input, 22)}` },
    { id: 'sens', label: 'Énergie sans matière', delay: 450, svgContent: `
      ${surfaceEau('phbi', 40, 430, 400, 480, biEau, { dur: 1, images: 24 })}
      ${bouchon('phbi', 235, t => 391 - biEau(235, t), { dur: 1, images: 24 })}
      ${T(235, 315, 'milieu matériel', P.positive, 22)}${T(235, 345, 'énergie, pas matière', P.muted, 19)}` },
    { id: 'mesure', label: 'Mesure', delay: 900, svgContent: `
      ${capteur('phbi', 640, 318, 470, allumage(biC, 640, BI_DUR, BI_IM), BI_DUR, { bague: P.observed, faisceau: 50 })}
      ${capteur('phbi', 780, 318, 470, allumage(biC, 780, BI_DUR, BI_IM), BI_DUR, { bague: P.control, faisceau: 50 })}
      ${cordeOndulante(560, 880, 430, biC, { dur: BI_DUR, images: BI_IM, pas: 10, epaisseur: 6 })}
      ${T(605, 310, 'A', P.observed, 22)}${T(745, 310, 'B', P.control, 22)}
      ${T(480, 505, 'τ = tB − tA', P.control, 22, 'start')}${T(880, 505, 'v = d / τ', P.positive, 24, 'end')}` },
  ],
  annotations: [
    { id: 'summary', x: 30, y: 30, width: 840, height: 220, label: 'Deux types', description: 'Transversale : le milieu bouge perpendiculairement à la propagation (corde). Longitudinale : parallèlement (ressort).', color: P.observed },
    { id: 'energie', x: 30, y: 280, width: 410, height: 220, label: 'Milieu et énergie', description: 'Une onde mécanique exige un milieu matériel et transfère de l’énergie sans transport global de matière : le bouchon reste sur place.', color: P.positive },
    { id: 'mesure', x: 470, y: 280, width: 410, height: 220, label: 'Retard et célérité', description: 'Le retard τ = tB − tA entre deux points distants de d donne la célérité v = d / τ (m et s).', color: P.control },
  ],
  highlights: [{ id: 'core', cx: 450, cy: 262, radius: 185, label: 'Onde mécanique progressive' }],
};

// Les constantes de provenance sont volontairement conservées au niveau du
// module : elles rendent les divergences détectables lors d'une future révision.
void [COURSE, CHAPTER, LESSON, SOURCE_URL, SOURCE_TEACHER, SOURCE_TITLE, BAC_PENCIL_PALETTE_ID];
