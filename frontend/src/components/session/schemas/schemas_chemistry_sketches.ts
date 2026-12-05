import type { ScientificSchema } from './types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, BAC_PENCIL_PALETTE_ID, pencilDefs } from './pencilPalette';
import {
  agitation, bain, becher, billesQuiVoyagent, bulles, chrono, comprime, compteGouttes, defsChimie, defsPeinture, fil,
  phmetre, lame, manometre, poudre, sonde, thermometre, TEINTES, COULEUR_ELECTRON, type Teinte,
} from './peintureSvg';

/*
 * Croquis de cinétique et d'oxydoréduction (chimie, 2 BAC PC BIOF).
 * 05/12/2026 (l'utilisateur) : « toujours privilégier le réalisme au lieu du texte ; mettre des objets réels à la place des
 * textes », puis « la simulation doit être réelle et bouger, avec des instruments plus réels ». Chaque croquis montre
 * donc la vraie verrerie PEINTE (peintureSvg.ts, bloc « Chimie ») et elle BOUGE : bulles qui montent, comprimé qui fond,
 * mélange qui se colore, thermomètre qui monte, aiguille du manomètre, phmetre du pH-mètre, électrons qui passent.
 * La craie ne garde que des légendes courtes, les flèches, les courbes et les formules ; les phrases sont dans
 * `annotations[].description` (la voix les dit). Les courbes x(t) sont CALCULÉES : x = xf·(1 − e^(−t/τ)).
 */

type Pt = [number, number];
const f1 = (v: number) => v.toFixed(1);
/** Une légende à la craie. */
const T = (x: number, y: number, s: string, couleur: string, taille = 21, ancre: 'start' | 'middle' | 'end' = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${ancre}" font-size="${taille}" fill="${couleur}" font-family="${FONT}">${s}</text>`;
/** Les définitions d'un croquis peint : flèches de craie, peau et ombres, verrerie. */
const DEFS = (p: string) => pencilDefs(p) + defsPeinture(p) + defsChimie(p);
const chemin = (pts: Pt[]) => pts.map((q, i) => `${i ? 'L' : 'M'}${f1(q[0])} ${f1(q[1])}`).join(' ');

/** Des granules de zinc au fond d'un bécher. */
function granules(p: string, x0: number, x1: number, yFond: number, n = 6): string {
  return Array.from({ length: n }, (_, i) => {
    const r = 5 + ((i * 13) % 4), x = x0 + (x1 - x0) * (i + 0.5) / n + (((i * 37) % 7) - 3);
    return `<ellipse cx="${f1(x)}" cy="${f1(yFond - r * 0.7)}" rx="${r}" ry="${f1(r * 0.7)}" fill="url(#${p}-zinc)" stroke="#334155" stroke-width="0.8"/>`;
  }).join('');
}

/** Les points de x(t) = xf·(1 − e^(−t/τ)) : origine (x0, yAxe), `larg` px de temps, xf à `haut` px au-dessus de l'axe. */
function expo(x0: number, yAxe: number, larg: number, haut: number, tau: number, n = 60): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => { const t = larg * i / n; return [x0 + t, yAxe - haut * (1 - Math.exp(-t / tau))] as Pt; });
}

/** Les instants (0 → 0,8 du cycle) d'un point qui parcourt `pts` puis s'arrête au bout jusqu'à la fin du cycle. */
const instants = (n: number) => [...Array.from({ length: n }, (_, i) => (0.8 * i / (n - 1)).toFixed(4)), '1'].join(';');

/** Un point (bille lumineuse) qui parcourt une courbe en `dur` s (sur 80 % du cycle), puis reste au bout. */
function suiveur(pts: Pt[], dur: number, couleur: string, r = 8): string {
  const xs = [...pts, pts[pts.length - 1]].map(q => f1(q[0])).join(';'), ys = [...pts, pts[pts.length - 1]].map(q => f1(q[1])).join(';');
  const kt = instants(pts.length);
  return `<circle cx="${f1(pts[0][0])}" cy="${f1(pts[0][1])}" r="${r}" fill="${couleur}" stroke="#0f172a" stroke-width="1.5">
    <animate attributeName="cx" values="${xs}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/>
    <animate attributeName="cy" values="${ys}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/></circle>`;
}

/** L'opacité d'une coloration qui suit l'avancement x/xf du même suiveur (mêmes instants). */
function virageSuivant(pts: Pt[], yAxe: number, haut: number, teinte: Teinte, dur: number) {
  const fr = [...pts, pts[pts.length - 1]].map(q => (0.95 * (yAxe - q[1]) / haut).toFixed(3));
  return { teinte, valeurs: fr.join(';'), keyTimes: instants(pts.length), dur };
}

/** Échantillonne des segments de Bézier cubiques [départ, c1, c2, arrivée]… (le chemin d'un profil énergétique). */
function bezier(segments: Pt[][], parSegment = 10): Pt[] {
  const out: Pt[] = [];
  segments.forEach((s, k) => {
    for (let i = k ? 1 : 0; i <= parSegment; i++) {
      const t = i / parSegment, u = 1 - t;
      out.push([u * u * u * s[0][0] + 3 * u * u * t * s[1][0] + 3 * u * t * t * s[2][0] + t * t * t * s[3][0],
        u * u * u * s[0][1] + 3 * u * u * t * s[1][1] + 3 * u * t * t * s[2][1] + t * t * t * s[3][1]]);
    }
  });
  return out;
}
const dBezier = (segments: Pt[][]) => `M${f1(segments[0][0][0])} ${f1(segments[0][0][1])} ` + segments.map(s => `C${s.slice(1).map(q => `${f1(q[0])} ${f1(q[1])}`).join(' ')}`).join(' ');

const FE3: Teinte = ['#f59e0b', 0.7];   // ions fer(III) : solution orangée (le catalyseur de la dismutation de H₂O₂)

// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

const CARTE = 'chem-map';
export const CHEM_CROQUIS_CARTE_CINETIQUE: ScientificSchema = {
  id: 'chem_croquis_carte_cinetique',
  title: 'Carte des transformations rapides et lentes',
  subject: 'chemistry',
  keywords: ['transformation rapide lente', 'cinétique chimique', 'durée transformation', 'facteurs cinétiques', 'concentration température', 'précipité instantané', 'chronomètre'],
  metadata: {
    courseId: 'chem_ch1_kinetics', chapter: 'Transformations lentes et transformations rapides', lesson: 'Durée et facteurs cinétiques',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1',
    sourceUrl: 'https://www.youtube.com/watch?v=WAHItI0S14A', sourceTeacher: 'Zakaria TAOUSSE',
    sourceVideoTitle: 'leçon 01 chimie BIOF - Les transformation rapides et lentes', auditStatus: 'video_reviewed',
    sourceTimecodes: ['00:35–02:10 · carte du cours : rapide, lente, concentration et température'],
    learningObjectives: ['Organiser les notions du premier cours de cinétique', 'Distinguer classement temporel et facteurs expérimentaux'],
    llmIntents: ['dessiner la carte rapide lente', 'résumer les facteurs cinétiques du cours'],
    drawingSteps: ['Un bécher au centre : la transformation chimique', 'Rapide : une goutte, le précipité apparaît aussitôt (chrono ≈ 1 s)', 'Lente : le diiode brunit le mélange peu à peu (chrono ≈ 30 min)', 'Concentration : deux béchers, deux fois plus d’entités', 'Température : le thermomètre monte, les bulles s’accélèrent'],
  },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'centre', label: 'Notion centrale', delay: 0, svgContent: `${DEFS(CARTE)}
      ${becher(CARTE, 'centre', 390, 195, 120, 140, { niveau: 0.6, dedans: bulles(402, 498, 330, 254, { n: 5, periode: 2.2, graine: 4 }) })}
      ${T(450, 378, 'transformation chimique', P.ink, 22)}${T(450, 410, 'critère : durée', P.muted, 20)}` },
    { id: 'classement', label: 'Rapide ou lente', delay: 450, svgContent: `
      <path d="M385 235 C350 210 320 195 290 182" fill="none" stroke="${P.positive}" stroke-width="4" marker-end="url(#${CARTE}-green-arrow)"/>
      ${T(30, 50, 'RAPIDE', P.positive, 25, 'start')}
      ${becher(CARTE, 'rapide', 150, 120, 120, 120, { niveau: 0.55, virage: { teinte: TEINTES.precipite, valeurs: '0;0;0.95;0.95;0', keyTimes: '0;0.8;0.83;0.97;1', dur: 4 } })}
      ${compteGouttes(210, 108, { yChute: 172, periode: 4 })}
      ${chrono(CARTE + 'r', 72, 185, 40, '1 s', P.positive)}${T(210, 272, 'précipité', P.ink, 20)}
      <path d="M385 300 C350 330 320 350 290 365" fill="none" stroke="${P.alert}" stroke-width="4" marker-end="url(#${CARTE}-alert-arrow)"/>
      ${T(30, 305, 'LENTE', P.alert, 25, 'start')}
      ${becher(CARTE, 'lente', 150, 330, 120, 120, { niveau: 0.6, virage: { teinte: TEINTES.diiode, valeurs: '0;0.95;0.95;0', keyTimes: '0;0.85;0.95;1', dur: 10 } })}
      ${chrono(CARTE + 'l', 72, 395, 44, '30 min', P.alert)}${T(210, 485, 'coloration lente', P.ink, 20)}` },
    { id: 'facteurs', label: 'Facteurs', delay: 900, svgContent: `
      <path d="M515 235 C560 205 590 190 615 172" fill="none" stroke="${P.control}" stroke-width="4" marker-end="url(#${CARTE}-arrow)"/>
      ${T(740, 50, 'concentration', P.control, 23)}
      ${becher(CARTE, 'c1', 620, 80, 100, 110, { niveau: 0.7, dedans: agitation(628, 118, 712, 184, { n: 4, couleur: P.input, graine: 3 }) })}
      ${becher(CARTE, 'c2', 760, 80, 100, 110, { niveau: 0.7, dedans: agitation(768, 118, 852, 184, { n: 12, couleur: P.input, graine: 7 }) })}
      ${T(670, 222, 'c', P.ink, 21)}${T(810, 222, '2c', P.ink, 21)}
      <path d="M515 300 C560 330 590 350 615 368" fill="none" stroke="${P.observed}" stroke-width="4" marker-end="url(#${CARTE}-arrow)"/>
      ${T(740, 290, 'température', P.observed, 23)}
      ${becher(CARTE, 'temp', 650, 330, 200, 125, { niveau: 0.62, dedans: bulles(662, 790, 450, 382, { n: 11, periode: 1.1, graine: 6 }) })}
      ${thermometre(818, 300, 445, 0.8, { de: 0.3, dur: 5 })}${T(750, 492, 'T ↑ : bulles ↑', P.ink, 20)}
      ${T(580, 275, 'facteurs', P.muted, 20)}` },
  ],
  annotations: [
    { id: 'classification', x: 25, y: 25, width: 300, height: 470, label: 'Classement', description: 'Rapide et lente qualifient la durée observable de la transformation : le précipité de chlorure d’argent apparaît dès la goutte, alors que le diiode brunit le mélange pendant des dizaines de minutes.', color: P.positive },
    { id: 'factors', x: 590, y: 25, width: 290, height: 475, label: 'Facteurs cinétiques', description: 'Concentration et température modifient la fréquence des chocs efficaces : plus d’entités ou plus d’agitation thermique, et la transformation va plus vite.', color: P.control },
  ],
  highlights: [{ id: 'map', cx: 450, cy: 280, radius: 185, label: 'Carte du cours' }],
};

const REDOX = 'chem-redox';
export const CHEM_CROQUIS_TRANSFERT_ELECTRONS: ScientificSchema = {
  id: 'chem_croquis_transfert_electrons',
  title: 'Transfert d’électrons en oxydoréduction — zinc dans le sulfate de cuivre',
  subject: 'chemistry',
  keywords: ['oxydoréduction', 'oxydant réducteur', 'transfert électrons', 'demi équation électronique', 'couple ox red', 'zinc sulfate de cuivre', 'dépôt de cuivre'],
  metadata: {
    courseId: 'chem_ch1_kinetics', chapter: 'Transformations lentes et transformations rapides', lesson: 'Rappel : réactions d’oxydoréduction',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1',
    sourceUrl: 'https://www.youtube.com/watch?v=WAHItI0S14A', sourceTeacher: 'Zakaria TAOUSSE',
    sourceVideoTitle: 'leçon 01 chimie BIOF - Les transformation rapides et lentes', auditStatus: 'video_reviewed',
    sourceTimecodes: ['02:30–09:30 · oxydant, réducteur, couples et transfert des électrons'],
    learningObjectives: ['Identifier donneur et accepteur d’électrons', 'Assembler deux demi-équations sans laisser d’électrons dans le bilan'],
    llmIntents: ['dessiner le transfert d’électrons', 'rappeler oxydant et réducteur avant la cinétique'],
    drawingSteps: ['Une lame de zinc dans la solution bleue de Cu²⁺', 'Le cuivre rouge se dépose, le bleu pâlit', 'À la loupe : les électrons passent d’un atome Zn à un ion Cu²⁺', 'Les deux demi-équations, puis le bilan sans électrons'],
  },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'acteurs', label: 'Donneur et accepteur', delay: 0, svgContent: `${DEFS(REDOX)}
      ${becher(REDOX, 'cu', 50, 130, 230, 250, { niveau: 0.72, teinte: TEINTES.cuivre, palit: { valeurs: '1;0.3;1', keyTimes: '0;0.95;1', dur: 8 },
        dedans: lame(REDOX, 150, 80, 28, 292, 'zinc', { depot: true, ySurface: 200, dur: 8 }) })}
      ${T(190, 66, 'lame de zinc', P.ink, 20, 'start')}${T(165, 418, 'solution de Cu²⁺', '#93c5fd', 20)}
      ${T(292, 330, 'dépôt de cuivre', '#f0a070', 20, 'start')}
      <path d="M180 250 L470 175 M180 330 L470 285" stroke="${P.muted}" stroke-width="2" stroke-dasharray="6 6"/>
      <circle cx="610" cy="225" r="150" fill="#0b1220" fill-opacity="0.55" stroke="${P.ink}" stroke-width="4"/>
      ${[135, 165, 195, 225, 255, 285, 315].map(y => `<circle cx="500" cy="${y}" r="14" fill="url(#${REDOX}-zinc)" stroke="#334155" stroke-width="1"/>`).join('')}
      ${[[655, 165], [700, 262], [628, 310], [728, 190]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#3a7bd5" stroke="#bfdbfe" stroke-width="1"/><circle cx="${x}" cy="${y}" r="17" fill="none" stroke="#f472b6" stroke-width="2"/><circle cx="${x - 4}" cy="${y - 4}" r="3.5" fill="#fff" fill-opacity="0.6"/>`).join('')}
      ${T(530, 410, 'Zn : réducteur', P.input, 21)}${T(700, 410, 'Cu²⁺ : oxydant', P.control, 21)}` },
    { id: 'electrons', label: 'Électrons', delay: 500, svgContent: `
      <path d="M516 220 C555 175 600 158 638 163 M516 232 C575 248 640 262 683 262" fill="none" stroke="${COULEUR_ELECTRON}" stroke-width="2" stroke-dasharray="5 6" opacity="0.7"/>
      ${billesQuiVoyagent(REDOX, [[516, 220], [545, 188], [590, 164], [638, 163]], { n: 2, dur: 2.4, fondu: true })}
      ${billesQuiVoyagent(REDOX, [[516, 232], [560, 244], [630, 258], [683, 262]], { n: 2, dur: 2.4, fondu: true })}
      ${T(585, 140, 'e⁻', COULEUR_ELECTRON, 24)}` },
    { id: 'equations', label: 'Demi-équations', delay: 950, svgContent: `
      ${T(230, 455, 'Zn → Zn²⁺ + 2e⁻', P.input, 24)}${T(680, 455, 'Cu²⁺ + 2e⁻ → Cu', P.control, 24)}
      ${T(450, 500, 'Zn + Cu²⁺ → Zn²⁺ + Cu', P.positive, 25)}` },
  ],
  annotations: [
    { id: 'donor', x: 460, y: 110, width: 80, height: 230, label: 'Réducteur', description: 'Le réducteur, ici le zinc, cède des électrons : il est oxydé, Zn → Zn²⁺ + 2e⁻.', color: P.input },
    { id: 'acceptor', x: 600, y: 130, width: 160, height: 210, label: 'Oxydant', description: 'L’oxydant, ici l’ion Cu²⁺, capte les électrons : il est réduit en cuivre, qui se dépose sur la lame ; la solution perd sa couleur bleue.', color: P.control },
    { id: 'bilan', x: 120, y: 430, width: 660, height: 85, label: 'Bilan', description: 'On multiplie les demi-équations pour échanger le même nombre d’électrons, puis on les additionne : les électrons ne figurent pas dans le bilan.', color: P.positive },
  ],
  highlights: [{ id: 'transfer', cx: 600, cy: 210, radius: 145, label: 'e⁻ transférés' }],
};

// x(t) d'une transformation : courbe calculée, point qui la parcourt, mélange qui se colore au même rythme.
const DUREE = 'chem-time';
const DUREE_PTS = expo(110, 420, 480, 295, 72, 40);
export const CHEM_CROQUIS_DUREE_TRANSFORMATION: ScientificSchema = {
  id: 'chem_croquis_duree_transformation',
  title: 'Durée d’une transformation chimique',
  subject: 'chemistry',
  keywords: ['durée transformation', 'transformation rapide lente', 'avancement temps plateau', 'courbe cinétique', 'instantanée', 'diiode coloration'],
  metadata: {
    courseId: 'chem_ch1_kinetics', chapter: 'Transformations lentes et transformations rapides', lesson: 'Durée et facteurs cinétiques',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1',
    sourceUrl: 'https://www.youtube.com/watch?v=WAHItI0S14A', sourceTeacher: 'Zakaria TAOUSSE',
    sourceVideoTitle: 'leçon 01 chimie BIOF - Les transformation rapides et lentes', auditStatus: 'video_reviewed',
    sourceTimecodes: ['23:50–26:40 · courbe d’évolution, plateau et durée Δt'],
    learningObjectives: ['Lire la durée d’une transformation sur une courbe', 'Classer rapide et lente relativement au moyen d’observation'],
    llmIntents: ['dessiner une courbe cinétique vers un plateau', 'expliquer la durée delta t'],
    drawingSteps: ['Tracer les axes t et x', 'La courbe x = xf·(1 − e^(−t/τ)) monte vers le plateau xf', 'Le point parcourt la courbe pendant que le mélange brunit', 'Projeter la fin (5τ) sur l’axe du temps : Δt', 'Comparer à la durée d’observation'],
  },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'axes', label: 'Axes', delay: 0, svgContent: `${DEFS(DUREE)}
      <path d="M110 420 L620 420" stroke="${P.ink}" stroke-width="4" marker-end="url(#${DUREE}-arrow)"/><path d="M110 420 L110 70" stroke="${P.ink}" stroke-width="4" marker-end="url(#${DUREE}-arrow)"/>
      ${T(635, 430, 't', P.ink, 25)}${T(88, 76, 'x', P.ink, 25)}
      <line x1="110" y1="125" x2="600" y2="125" stroke="${P.muted}" stroke-width="2" stroke-dasharray="8 7"/>${T(80, 133, 'xf', P.muted, 21)}` },
    { id: 'courbe', label: 'Évolution', delay: 500, svgContent: `
      <path d="${chemin(DUREE_PTS)}" fill="none" stroke="${P.positive}" stroke-width="5"/>
      <circle cx="470" cy="127" r="9" fill="${P.control}"/><line x1="470" y1="127" x2="470" y2="420" stroke="${P.control}" stroke-width="3" stroke-dasharray="8 7"/>
      ${T(470, 455, 'Δt', P.control, 24)}${T(470, 105, 'état final', P.positive, 21)}
      ${suiveur(DUREE_PTS.filter((_, i) => i % 2 === 0), 8, P.positive)}
      ${becher(DUREE, 'melange', 680, 160, 160, 210, { niveau: 0.62, virage: virageSuivant(DUREE_PTS.filter((_, i) => i % 2 === 0), 420, 295, TEINTES.diiode, 8) })}
      ${T(760, 405, 'le mélange', P.ink, 21)}` },
    { id: 'lecture', label: 'Lecture', delay: 950, svgContent: `
      ${T(110, 480, 'Δt très court → rapide', P.observed, 21, 'start')}${T(110, 510, 'Δt long → lente', P.alert, 21, 'start')}
      ${T(760, 470, 'selon l’observation', P.muted, 20)}` },
  ],
  annotations: [
    { id: 'duration', x: 100, y: 90, width: 520, height: 375, label: 'Durée de transformation', description: 'La durée correspond au temps nécessaire pour atteindre pratiquement l’état final ; elle se lit là où la courbe rejoint le plateau xf. Une transformation est rapide ou lente selon le moyen d’observation : à l’œil, une durée inférieure à une seconde paraît instantanée.', color: P.control },
    { id: 'mixture', x: 660, y: 150, width: 200, height: 270, label: 'Le mélange', description: 'Pendant que le point parcourt la courbe, le diiode formé brunit le mélange au même rythme : la couleur suit l’avancement x.', color: P.observed },
  ],
  highlights: [{ id: 'delta', cx: 470, cy: 285, radius: 145, label: 'Δt' }],
};

const FACT = 'chem-factors';
export const CHEM_CROQUIS_FACTEURS_CONTROLES: ScientificSchema = {
  id: 'chem_croquis_facteurs_controles',
  title: 'Comparer deux concentrations à même température',
  subject: 'chemistry',
  keywords: ['facteurs cinétiques expérience', 'concentration température', 'deux béchers comparaison', 'essai témoin', 'variables contrôlées', 'zinc acide chlorhydrique'],
  metadata: {
    courseId: 'chem_ch1_kinetics', chapter: 'Transformations lentes et transformations rapides', lesson: 'Durée et facteurs cinétiques',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1',
    sourceUrl: 'https://www.youtube.com/watch?v=WAHItI0S14A', sourceTeacher: 'Zakaria TAOUSSE',
    sourceVideoTitle: 'leçon 01 chimie BIOF - Les transformation rapides et lentes', auditStatus: 'video_reviewed',
    sourceTimecodes: ['27:00–31:20 · comparaison de béchers à concentration ou température différente'],
    learningObjectives: ['Construire une comparaison où une seule variable change', 'Prévoir l’effet d’une concentration ou température plus élevée'],
    llmIntents: ['dessiner deux béchers pour comparer la température', 'dessiner une expérience sur la concentration'],
    drawingSteps: ['Deux béchers identiques, mêmes granules de zinc', 'Deux thermomètres à 25 °C', 'L’acide deux fois plus concentré dans l’essai B', 'Le dihydrogène se dégage plus vite dans B'],
  },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'bechers', label: 'Deux essais', delay: 0, svgContent: `${DEFS(FACT)}
      ${T(235, 50, 'Essai A', P.input, 25)}${T(665, 50, 'Essai B', P.control, 25)}
      ${becher(FACT, 'a', 110, 150, 250, 260, { niveau: 0.55, dedans: granules(FACT, 135, 300, 408, 7) + agitation(125, 300, 300, 395, { n: 5, r: 4, couleur: '#f472b6', graine: 2 }) + bulles(135, 300, 400, 298, { n: 4, periode: 2.6, graine: 2 }) })}
      ${becher(FACT, 'b', 540, 150, 250, 260, { niveau: 0.55, dedans: granules(FACT, 565, 730, 408, 7) + agitation(555, 300, 730, 395, { n: 10, r: 4, couleur: '#f472b6', graine: 5 }) + bulles(565, 730, 400, 298, { n: 10, periode: 1.3, graine: 5 }) })}
      ${thermometre(332, 120, 395, 0.45)}${thermometre(762, 120, 395, 0.45)}` },
    { id: 'conditions', label: 'Conditions contrôlées', delay: 550, svgContent: `
      ${T(235, 88, 'c = 1,0 mol·L⁻¹', P.input, 22)}${T(665, 88, 'c = 2,0 mol·L⁻¹', P.control, 22)}
      ${T(220, 125, 'T = 25 °C', P.ink, 21)}${T(650, 125, 'T = 25 °C', P.ink, 21)}
      ${T(450, 505, 'une seule variable change', P.muted, 21)}` },
    { id: 'conclusion', label: 'Conclusion', delay: 1000, svgContent: `
      ${T(235, 460, 'mêmes volumes · même zinc', P.muted, 20)}${T(665, 460, 'c ↑ → durée ↓', P.positive, 23)}` },
  ],
  annotations: [
    { id: 'control', x: 95, y: 30, width: 710, height: 445, label: 'Comparaison contrôlée', description: 'Pour attribuer l’effet à un facteur, tous les autres paramètres doivent rester identiques : même masse de zinc, même volume, même température. Seule la concentration de l’acide change : avec deux fois plus d’ions H₃O⁺, le dihydrogène se dégage plus vite.', color: P.control },
  ],
  highlights: [{ id: 'one_variable', cx: 450, cy: 280, radius: 200, label: 'Une variable à la fois' }],
};

const TROIS = 'chem-three';
/** Un essai du croquis « trois béchers » : bain, bécher de réaction, granules, bulles, thermomètre. */
function essaiBain(cx: number, genre: 'froid' | 'tiede' | 'chaud', frac: number, n: number, periode: number, graine: number): string {
  return bain(TROIS, 'bain-' + genre, cx - 115, 290, 230, 150, genre)
    + becher(TROIS, 'r-' + genre, cx - 65, 232, 130, 200, { niveau: 0.5, dedans: granules(TROIS, cx - 52, cx + 30, 429, 5) + bulles(cx - 50, cx + 30, 422, 336, { n, periode, graine }) })
    + thermometre(cx + 46, 180, 420, frac);
}
export const CHEM_CROQUIS_TROIS_BECHERS: ScientificSchema = {
  id: 'chem_croquis_trois_bechers',
  title: 'Trois béchers à températures différentes',
  subject: 'chemistry',
  keywords: ['trois béchers température', 'dégagement gazeux température', 'bulles réaction froide chaude', 'diagnostic cinétique', 'bain glacé bain chaud', 'thermomètre'],
  metadata: {
    courseId: 'chem_ch1_kinetics', chapter: 'Transformations lentes et transformations rapides', lesson: 'Diagnostic — mêmes réactifs, durées différentes',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Comparer qualitativement la rapidité dans trois conditions', 'Formuler l’hypothèse que la température est un facteur cinétique'],
    llmIntents: ['dessiner trois béchers froid tempéré chaud', 'faire prédire l’intensité du dégagement gazeux'],
    drawingSteps: ['Trois béchers identiques, mêmes granules de zinc dans le même acide', 'Un bain glacé, un bain à 25 °C, un bain chaud qui fume', 'Les thermomètres : 10, 25 et 40 °C', 'Peu, moyennement puis beaucoup de bulles', 'Formuler l’hypothèse'],
  },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'bechers', label: 'Montages identiques', delay: 0, svgContent: `${DEFS(TROIS)}
      ${essaiBain(155, 'froid', 0.25, 2, 3.4, 1)}${essaiBain(450, 'tiede', 0.45, 6, 1.9, 2)}${essaiBain(745, 'chaud', 0.7, 14, 0.85, 3)}
      ${T(155, 478, '10 °C · froid', P.observed, 22)}${T(450, 478, '25 °C · témoin', P.input, 22)}${T(745, 478, '40 °C · chaud', P.control, 22)}` },
    { id: 'bulles', label: 'Indices observés', delay: 550, svgContent: `
      ${T(140, 160, 'peu de bulles', P.muted, 21)}${T(435, 160, 'dégagement visible', P.positive, 21)}${T(730, 160, 'dégagement intense', P.control, 21)}` },
    { id: 'hypothese', label: 'Hypothèse', delay: 1000, svgContent: `
      <path d="M160 125 C340 80 560 80 740 125" fill="none" stroke="${P.alert}" stroke-width="3"/>
      ${T(450, 52, 'mêmes réactifs · même volume · seule T change', P.alert, 22)}` },
  ],
  annotations: [{ id: 'temperature', x: 40, y: 30, width: 820, height: 465, label: 'Effet de la température', description: 'À composition identique, un dégagement plus intense ou une durée plus courte indique une transformation plus rapide : la température est un facteur cinétique.', color: P.control }],
  highlights: [{ id: 'comparison', cx: 450, cy: 320, radius: 235, label: 'Comparer à conditions contrôlées' }],
};

const IND = 'chem-index';
export const CHEM_CROQUIS_INDICES_MACROSCOPIQUES: ScientificSchema = {
  id: 'chem_croquis_indices_macroscopiques',
  title: 'Indices macroscopiques d’une transformation',
  subject: 'chemistry',
  keywords: ['indice macroscopique transformation', 'couleur absorbance gaz pression pH conductivité', 'suivi cinétique grandeur mesurable', 'précipité', 'manomètre', 'pH-mètre', 'conductimètre'],
  metadata: {
    courseId: 'chem_ch1_kinetics', chapter: 'Transformations lentes et transformations rapides', lesson: 'Classer — rapide ou lente à l’échelle de l’observation',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Choisir une grandeur mesurable liée à l’avancement', 'Distinguer observation qualitative et suivi quantitatif'],
    llmIntents: ['dessiner les indices d’une transformation chimique', 'choisir entre couleur gaz pH et conductivité'],
    drawingSteps: ['Un mélange qui se colore', 'Un flacon bouché qui dégage un gaz, relié à un manomètre dont l’aiguille tourne', 'Un pH-mètre dont l’phmetre change', 'Un conductimètre dont l’phmetre change', 'Relier chaque indice à une grandeur suivie'],
  },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'qualitatif', label: 'Indices visibles', delay: 0, svgContent: `${DEFS(IND)}
      ${T(235, 55, 'COULEUR', P.observed, 23)}
      ${becher(IND, 'couleur', 95, 90, 130, 140, { niveau: 0.62, virage: { teinte: TEINTES.diiode, valeurs: '0;0.95;0.95;0', keyTimes: '0;0.8;0.95;1', dur: 8 } })}
      ${T(330, 150, 'incolore', P.ink, 21)}${T(330, 185, '→ brun', '#d6a06a', 21)}
      ${T(665, 55, 'GAZ · PRESSION', P.positive, 23)}
      ${fil([[560, 96], [560, 74], [760, 74], [760, 108]], '#7f1d1d')}
      ${becher(IND, 'gaz', 500, 100, 120, 130, { niveau: 0.55, dedans: granules(IND, 515, 600, 228, 5) + bulles(515, 600, 222, 166, { n: 8, periode: 1.3, graine: 8 }) })}
      <rect x="512" y="88" width="96" height="16" rx="4" fill="#5b3a22" stroke="#2d1b0e"/>
      ${manometre(IND, 760, 160, 50, { a0: 25, a1: 155, dur: 7 })}` },
    { id: 'quantitatif', label: 'Grandeurs mesurées', delay: 600, svgContent: `
      ${T(235, 300, 'pH', P.control, 25)}
      ${fil([[140, 334], [140, 318], [232, 318], [232, 368], [262, 368]])}
      ${becher(IND, 'ph', 70, 360, 140, 125, { niveau: 0.62, dedans: granules(IND, 85, 175, 482, 4) + bulles(85, 175, 476, 412, { n: 4, periode: 2, graine: 3 }) })}
      ${sonde(140, 330, 470)}
      ${phmetre(IND, 262, 340, ['1,0', '1,1', '1,3', '1,5', '1,8', '2,0'], { dur: 7 })}
      ${T(665, 300, 'CONDUCTIVITÉ', P.reference, 23)}
      ${fil([[576, 334], [576, 318], [668, 318], [668, 368], [698, 368]])}
      ${becher(IND, 'sigma', 500, 360, 140, 125, { niveau: 0.62 })}
      <rect x="566" y="330" width="20" height="70" rx="4" fill="#1e293b"/>${lame(IND, 562, 396, 7, 70, 'graphite')}${lame(IND, 583, 396, 7, 70, 'graphite')}
      ${phmetre(IND, 698, 340, ['42', '38', '33', '29', '26', '24'], { dur: 7, unite: 'mS/m' })}` },
  ],
  annotations: [
    { id: 'indicator', x: 35, y: 30, width: 830, height: 220, label: 'Indices visibles', description: 'Une couleur qui apparaît ou disparaît, un gaz qui se dégage et fait monter la pression : la transformation avance. Un précipité qui trouble la solution est un autre indice.', color: P.observed },
    { id: 'measures', x: 35, y: 280, width: 830, height: 225, label: 'Grandeurs mesurées', description: 'Une grandeur pertinente varie de façon reproductible avec l’avancement et peut être relevée à différents instants : le pH quand des ions H₃O⁺ sont consommés, la conductivité σ quand des ions sont remplacés par des ions moins conducteurs.', color: P.reference },
  ],
  highlights: [{ id: 'choice', cx: 450, cy: 260, radius: 235, label: 'Choisir une grandeur qui évolue' }],
};

const QUATRE = 'chem-four';
export const CHEM_CROQUIS_QUATRE_FACTEURS: ScientificSchema = {
  id: 'chem_croquis_quatre_facteurs',
  title: 'Les quatre facteurs cinétiques',
  subject: 'chemistry',
  keywords: ['quatre facteurs cinétiques', 'température concentration surface catalyseur', 'chocs efficaces', 'accélérer transformation', 'carte facteurs', 'eau oxygénée catalyseur'],
  metadata: {
    courseId: 'chem_ch1_kinetics', chapter: 'Transformations lentes et transformations rapides', lesson: 'Facteurs cinétiques — accélérer sans changer le bilan',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Relier chaque facteur à un mécanisme microscopique', 'Séparer rapidité et état final'],
    llmIntents: ['dessiner les quatre facteurs cinétiques', 'expliquer chocs fréquents surface et catalyse'],
    drawingSteps: ['Un chronomètre au centre : la durée diminue', 'Température : bain chaud, thermomètre qui monte', 'Concentration : beaucoup d’entités qui s’agitent', 'Surface : la poudre qui mousse', 'Catalyseur : une goutte de Fe³⁺ dans l’eau oxygénée', 'Préciser que le bilan final ne change pas'],
  },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'centre', label: 'Rapidité', delay: 0, svgContent: `${DEFS(QUATRE)}
      ${chrono(QUATRE, 450, 245, 44, 'Δt ↓', P.positive)}${T(450, 325, 'rapidité ↑', P.positive, 25)}` },
    { id: 'rencontres', label: 'Rencontres efficaces', delay: 450, svgContent: `
      <path d="M400 215 L300 160" stroke="${P.control}" stroke-width="4" marker-end="url(#${QUATRE}-arrow)"/>
      ${T(165, 38, 'TEMPÉRATURE ↑', P.control, 23)}
      ${bain(QUATRE, 'bain', 60, 120, 200, 100, 'chaud')}
      ${becher(QUATRE, 'chaud', 100, 82, 110, 130, { niveau: 0.5, dedans: granules(QUATRE, 112, 190, 210, 4) + bulles(112, 190, 205, 152, { n: 10, periode: 0.9, graine: 4 }) })}
      ${thermometre(242, 55, 205, 0.82, { de: 0.3, dur: 5 })}
      <path d="M400 290 L300 360" stroke="${P.input}" stroke-width="4" marker-end="url(#${QUATRE}-arrow)"/>
      ${becher(QUATRE, 'conc', 90, 325, 160, 140, { niveau: 0.7, dedans: agitation(100, 370, 240, 460, { n: 16, r: 4.5, vif: 1.3, couleur: P.input, graine: 9 }) })}
      ${T(170, 505, 'CONCENTRATION ↑', P.input, 23)}` },
    { id: 'facilitation', label: 'Contact et voie', delay: 900, svgContent: `
      <path d="M500 215 L620 160" stroke="${P.observed}" stroke-width="4" marker-end="url(#${QUATRE}-arrow)"/>
      ${T(742, 38, 'SURFACE ↑', P.observed, 23)}
      ${becher(QUATRE, 'poudre', 665, 80, 155, 135, { niveau: 0.6, dedans: poudre(680, 805, 212, { effervescent: true, ySurface: 140, graine: 4 }) })}
      <path d="M500 290 L620 360" stroke="${P.reference}" stroke-width="4" marker-end="url(#${QUATRE}-arrow)"/>
      ${becher(QUATRE, 'cat', 665, 345, 155, 125, { niveau: 0.6, virage: { teinte: FE3, valeurs: '0.28;0.28', dur: 1 }, dedans: bulles(678, 805, 465, 400, { n: 14, periode: 0.8, graine: 11 }) })}
      ${compteGouttes(742, 332, { teinte: FE3, yChute: 396, periode: 2.2 })}
      ${T(742, 505, 'CATALYSEUR', P.reference, 23)}
      ${T(450, 400, 'accélérer ≠ plus de produit', P.alert, 21)}` },
  ],
  annotations: [
    { id: 'collisions', x: 40, y: 20, width: 270, height: 490, label: 'Rencontres efficaces', description: 'Une température plus élevée rend les chocs plus fréquents et plus énergétiques ; une concentration plus grande multiplie les rencontres entre réactifs.', color: P.control },
    { id: 'pathway', x: 610, y: 20, width: 270, height: 490, label: 'Contact ou voie facilitée', description: 'Un solide en poudre expose une plus grande surface de contact ; un catalyseur, comme les ions Fe³⁺ pour l’eau oxygénée, offre une autre voie plus rapide et se retrouve intact à la fin. Aucun de ces facteurs ne change la quantité finale de produit.', color: P.reference },
  ],
  highlights: [{ id: 'speed', cx: 450, cy: 270, radius: 150, label: 'Même état final, durée différente' }],
};

// Profil énergétique (deux chemins, mêmes extrémités) ; une bille parcourt chaque chemin, plus vite sur la voie catalysée.
const CAT = 'chem-cat';
const SANS_CAT: Pt[][] = [[[185, 330], [250, 320], [250, 85], [310, 85]], [[310, 85], [370, 85], [370, 350], [430, 360]]];
const AVEC_CAT: Pt[][] = [[[185, 330], [235, 325], [245, 205], [285, 205]], [[285, 205], [315, 205], [325, 285], [350, 285]], [[350, 285], [380, 285], [395, 350], [430, 360]]];
const lePlongDe = (segs: Pt[][]): Pt[] => [[100, 330], ...bezier(segs, 12), [525, 360]];
export const CHEM_CROQUIS_CATALYSEUR: ScientificSchema = {
  id: 'chem_croquis_catalyseur',
  title: 'Ce que change un catalyseur',
  subject: 'chemistry',
  keywords: ['catalyseur énergie activation', 'profil énergie activation', 'profil énergétique catalysé', 'catalyseur régénéré', 'même état final', 'voie réactionnelle', 'eau oxygénée ions fer'],
  metadata: {
    courseId: 'chem_ch1_kinetics', chapter: 'Transformations lentes et transformations rapides', lesson: 'Le catalyseur : trois idées à ne pas confondre',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Expliquer l’accélération par une voie d’activation plus basse', 'Montrer que le catalyseur est régénéré et ne change pas l’état final'],
    llmIntents: ['dessiner le profil énergétique avec et sans catalyseur', 'expliquer catalyseur régénéré et même quantité finale'],
    drawingSteps: ['Tracer énergie en fonction de l’avancement', 'Placer mêmes niveaux initial et final', 'Dessiner la barrière haute sans catalyseur', 'Dessiner la barrière basse catalysée', 'À côté : l’eau oxygénée seule, puis avec une goutte d’ions Fe³⁺ qui la fait mousser', 'Le catalyseur est régénéré à la fin'],
  },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'axes', label: 'Profil énergétique', delay: 0, svgContent: `${DEFS(CAT)}
      <path d="M80 420 L555 420" stroke="${P.ink}" stroke-width="4" marker-end="url(#${CAT}-arrow)"/><path d="M80 420 L80 50" stroke="${P.ink}" stroke-width="4" marker-end="url(#${CAT}-arrow)"/>
      ${T(555, 452, 'avancement', P.ink, 21, 'end')}${T(92, 48, 'énergie', P.ink, 21, 'start')}
      <line x1="100" y1="330" x2="185" y2="330" stroke="${P.input}" stroke-width="4"/><line x1="430" y1="360" x2="525" y2="360" stroke="${P.positive}" stroke-width="4"/>
      ${T(142, 315, 'réactifs', P.input, 20)}${T(478, 345, 'produits', P.positive, 20)}` },
    { id: 'profils', label: 'Deux voies', delay: 500, svgContent: `
      <path d="${dBezier(SANS_CAT)}" fill="none" stroke="${P.alert}" stroke-width="5"/>${T(310, 70, 'sans catalyseur', P.alert, 21)}
      <path d="${dBezier(AVEC_CAT)}" fill="none" stroke="${P.reference}" stroke-width="5"/>${T(372, 232, 'avec', P.reference, 21, 'start')}
      <path d="M215 330 L215 212" stroke="${P.control}" stroke-width="3" marker-end="url(#${CAT}-arrow)"/>${T(205, 285, 'Ea ↓', P.control, 21, 'end')}
      ${suiveur(lePlongDe(SANS_CAT), 7, P.alert, 7)}${suiveur(lePlongDe(AVEC_CAT), 3.5, P.reference, 7)}` },
    { id: 'bilan', label: 'Bilan du catalyseur', delay: 1000, svgContent: `
      ${T(685, 72, 'H₂O₂ seule', P.alert, 21)}
      ${becher(CAT, 'sans', 620, 100, 130, 110, { niveau: 0.62, dedans: bulles(632, 738, 206, 146, { n: 2, periode: 3.6, graine: 2 }) })}
      ${becher(CAT, 'avec', 620, 330, 130, 110, { niveau: 0.62, virage: { teinte: FE3, valeurs: '0.3;0.3', dur: 1 }, dedans: bulles(632, 738, 436, 376, { n: 15, periode: 0.75, graine: 7 }) })}
      ${compteGouttes(685, 318, { teinte: FE3, yChute: 372, periode: 2.4 })}
      ${T(685, 475, '+ ions Fe³⁺', P.reference, 21)}
      ${T(310, 495, 'catalyseur régénéré · même état final', P.observed, 21)}` },
  ],
  annotations: [
    { id: 'barrier', x: 180, y: 50, width: 260, height: 330, label: 'Énergie d’activation', description: 'Le catalyseur accélère la réaction en proposant un autre chemin, fait d’étapes dont la barrière d’énergie est plus basse : la bille le parcourt plus vite.', color: P.reference },
    { id: 'final', x: 420, y: 300, width: 130, height: 90, label: 'Même état final', description: 'Le catalyseur n’abaisse pas l’énergie des produits et ne modifie pas la composition finale d’un même équilibre ; il est régénéré à la fin.', color: P.positive },
    { id: 'experience', x: 600, y: 50, width: 170, height: 440, label: 'L’expérience', description: 'L’eau oxygénée se décompose très lentement seule ; une goutte d’ions fer(III) la fait mousser de dioxygène, et les ions Fe³⁺ se retrouvent intacts à la fin.', color: P.reference },
  ],
  highlights: [{ id: 'two_paths', cx: 310, cy: 235, radius: 190, label: 'Deux chemins, mêmes extrémités' }],
};

const SURF = 'chem-surface';
export const CHEM_CROQUIS_SURFACE_CONTACT: ScientificSchema = {
  id: 'chem_croquis_surface_contact',
  title: 'Comprimé entier ou réduit en poudre',
  subject: 'chemistry',
  keywords: ['surface de contact', 'comprimé entier poudre', 'même masse solide', 'facteur cinétique solide', 'protocole surface', 'comprimé effervescent'],
  metadata: {
    courseId: 'chem_ch1_kinetics', chapter: 'Transformations lentes et transformations rapides', lesson: 'Méthode BAC — proposer et critiquer un protocole',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Proposer un protocole contrôlé sur la surface de contact', 'Relier poudre et nombre de sites accessibles'],
    llmIntents: ['dessiner comprimé entier contre poudre', 'expliquer l’effet de la surface de contact'],
    drawingSteps: ['Tracer deux béchers d’eau identiques', 'Un comprimé effervescent entier dans l’un, la même masse en poudre dans l’autre', 'Le comprimé fond lentement en dégageant du CO₂', 'La poudre mousse et disparaît bien plus vite', 'Conclure : surface plus grande donc plus rapide'],
  },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'montages', label: 'Deux formes du solide', delay: 0, svgContent: `${DEFS(SURF)}
      ${becher(SURF, 'entier', 100, 120, 280, 295, { niveau: 0.6, dedans: comprime(240, 410, 80, { effervescent: true, dur: 14, ySurface: 244, graine: 3 }) })}
      ${becher(SURF, 'poudre', 520, 120, 280, 295, { niveau: 0.6, dedans: poudre(560, 760, 410, { effervescent: true, ySurface: 244, graine: 5, dur: 3.5 }) })}
      ${T(240, 465, 'comprimé entier', P.input, 22)}${T(660, 465, 'même masse en poudre', P.control, 22)}` },
    { id: 'reaction', label: 'Zone de contact', delay: 550, svgContent: `
      ${T(450, 65, 'même masse · même eau · même T', P.alert, 22)}
      <path d="M395 255 L505 255" stroke="${P.positive}" stroke-width="4" marker-end="url(#${SURF}-green-arrow)"/>${T(450, 235, 'surface ↑', P.positive, 21)}
      ${T(450, 505, 'la poudre disparaît bien plus vite', P.positive, 21)}` },
  ],
  annotations: [{ id: 'surface', x: 80, y: 40, width: 740, height: 440, label: 'Surface exposée', description: 'À masse égale, la poudre présente une surface totale plus grande, donc davantage de contacts simultanés avec l’eau : le dioxyde de carbone se dégage plus vite et la poudre disparaît bien avant le comprimé.', color: P.control }],
  highlights: [{ id: 'powder', cx: 660, cy: 315, radius: 150, label: 'Davantage de sites accessibles' }],
};

// Deux cinétiques calculées, x = xf·(1 − e^(−t/τ)), même xf ; t½ = τ·ln 2 tombe exactement sur la courbe.
const COURBES = 'chem-curves';
const TAU_A = 60, TAU_T = 170, X0 = 110, YAXE = 420, HAUT = 305;
const PTS_A = expo(X0, YAXE, 540, HAUT, TAU_A, 60), PTS_T = expo(X0, YAXE, 540, HAUT, TAU_T, 60);
const DEMI_A = X0 + TAU_A * Math.LN2, DEMI_T = X0 + TAU_T * Math.LN2, Y_DEMI = YAXE - HAUT / 2;
const sous = (pts: Pt[]) => pts.filter((_, i) => i % 3 === 0);
export const CHEM_CROQUIS_COURBES_FACTEUR: ScientificSchema = {
  id: 'chem_croquis_courbes_facteur',
  title: 'Deux cinétiques, même état final',
  subject: 'chemistry',
  keywords: ['deux courbes cinétiques', 'pente initiale durée demi réaction', 'même plateau facteur cinétique', 'plus rapide courbe', 'avancement temps comparaison', 'temps de demi-réaction'],
  metadata: {
    courseId: 'chem_ch1_kinetics', chapter: 'Transformations lentes et transformations rapides', lesson: 'Laboratoire — isoler l’effet d’un facteur',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Comparer pentes initiales et durées caractéristiques', 'Conclure qu’un facteur cinétique accélère sans modifier le plateau'],
    llmIntents: ['dessiner deux courbes rapide et lente', 'expliquer même état final mais durées différentes'],
    drawingSteps: ['Tracer x en fonction de t', 'Placer le plateau commun xf', 'Dessiner la courbe témoin', 'Dessiner la courbe accélérée plus raide', 'Deux points parcourent les courbes, deux mélanges brunissent au même rythme', 'Comparer t1/2 et l’état final'],
  },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'repere', label: 'Repère et état final', delay: 0, svgContent: `${DEFS(COURBES)}
      <path d="M110 420 L665 420" stroke="${P.ink}" stroke-width="4" marker-end="url(#${COURBES}-arrow)"/><path d="M110 420 L110 65" stroke="${P.ink}" stroke-width="4" marker-end="url(#${COURBES}-arrow)"/>${T(680, 430, 't', P.ink, 23)}${T(88, 70, 'x', P.ink, 23)}
      <line x1="110" y1="115" x2="650" y2="115" stroke="${P.muted}" stroke-width="3" stroke-dasharray="8 7"/>${T(78, 123, 'xf', P.muted, 21)}` },
    { id: 'courbes', label: 'Rapide et lente', delay: 500, svgContent: `
      <path d="${chemin(PTS_A)}" fill="none" stroke="${P.control}" stroke-width="5"/>${T(300, 160, 'accéléré', P.control, 22, 'start')}
      <path d="${chemin(PTS_T)}" fill="none" stroke="${P.observed}" stroke-width="5"/>${T(390, 255, 'témoin', P.observed, 22, 'start')}
      <line x1="110" y1="${Y_DEMI}" x2="650" y2="${Y_DEMI}" stroke="${P.reference}" stroke-width="2" stroke-dasharray="7 7"/>${T(65, Y_DEMI + 8, 'xf/2', P.reference, 20)}
      ${suiveur(sous(PTS_A), 9, P.control)}${suiveur(sous(PTS_T), 9, P.observed)}
      ${becher(COURBES, 'a', 710, 75, 130, 140, { niveau: 0.62, virage: virageSuivant(sous(PTS_A), YAXE, HAUT, TEINTES.diiode, 9) })}${T(775, 250, 'accéléré', P.control, 21)}
      ${becher(COURBES, 't', 710, 290, 130, 140, { niveau: 0.62, virage: virageSuivant(sous(PTS_T), YAXE, HAUT, TEINTES.diiode, 9) })}${T(775, 465, 'témoin', P.observed, 21)}` },
    { id: 'comparaison', label: 'Durées caractéristiques', delay: 950, svgContent: `
      <line x1="${f1(DEMI_A)}" y1="${Y_DEMI}" x2="${f1(DEMI_A)}" y2="420" stroke="${P.control}" stroke-width="3" stroke-dasharray="7 7"/><line x1="${f1(DEMI_T)}" y1="${Y_DEMI}" x2="${f1(DEMI_T)}" y2="420" stroke="${P.observed}" stroke-width="3" stroke-dasharray="7 7"/>
      ${T(Math.round(DEMI_A), 452, 't½', P.control, 22)}${T(Math.round(DEMI_T), 452, 't½', P.observed, 22)}
      ${T(380, 505, 'pente ↑ · t½ ↓ · même xf', P.positive, 22)}` },
  ],
  annotations: [
    { id: 'initial', x: 100, y: 185, width: 300, height: 245, label: 'Évolution initiale', description: 'La transformation la plus rapide présente une pente initiale plus forte et atteint plus tôt une fraction donnée de xf : son temps de demi-réaction t½ est plus court.', color: P.control },
    { id: 'plateau', x: 400, y: 80, width: 260, height: 70, label: 'État final identique', description: 'Si seul un facteur cinétique est modifié, les deux courbes atteignent le même plateau xf ; les deux mélanges finissent avec la même couleur.', color: P.positive },
  ],
  highlights: [{ id: 'half_time', cx: 200, cy: 330, radius: 140, label: 'Comparer t½' }],
};

void BAC_PENCIL_PALETTE_ID;
