import type { ScientificSchema } from './types';
import { BAC_PENCIL, BAC_PENCIL_FONT } from './pencilPalette';
import {
  animer, BASE_COULEUR, cellule, chromatide, chromosomeX, defsCellule, defsChromosome, defsGeologie, defsPeinture, defsSphere, defilementSur,
  defsPerle, doubleHelice, gouttes, noyauPeint, panache, polymerase, ribosomePeint, rocheEchantillon, houle, volcan,
} from './peintureSvg';

/**
 * SVT — génétique et géologie, redessinés le 05/12/2026 selon la règle de l'utilisateur : « privilégier le réalisme au
 * lieu du texte, mettre des objets réels à la place des textes », et « la simulation doit être réelle et bouger ».
 * Chaque schéma MONTRE, peint, ce dont il parle (la plaque qui plonge, le volcan qui fume, le magma qui monte, l'hélice
 * d'ADN qui tourne, l'ARN polymérase qui glisse, les chromatides qui se séparent…) ; la craie ne garde que des légendes
 * courtes, et les phrases d'explication sont dans `annotations[].description`, que la voix dit.
 *
 * Coordonnées ABSOLUES, sans `transform` de groupe (voir `peintureSvg.ts`) ; animations SMIL sur la géométrie seulement.
 */
const INK = BAC_PENCIL.ink;
const MUTED = BAC_PENCIL.muted;
const EAU = BAC_PENCIL.observed;
const MAGMA = BAC_PENCIL.alert;
const JAUNE = BAC_PENCIL.control;
const VERT = BAC_PENCIL.positive;
const BLEU = BAC_PENCIL.input;
const FONT = BAC_PENCIL_FONT;

/** Une légende à la craie (2 à 5 mots). */
const craie = (x: number, y: number, s: string, { c = INK as string, t = 21, a = 'start' } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${t}" fill="${c}" font-family="${FONT}">${s}</text>`;
/** Un trait de rappel à la craie. */
const rappel = (x1: number, y1: number, x2: number, y2: number, c: string = MUTED) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="1.6"/>`;
/** Une flèche de craie (marqueur local au schéma). */
const marqueurs = (p: string) => `<defs>${[['', INK], ['-eau', EAU], ['-magma', MAGMA], ['-vert', VERT], ['-jaune', JAUNE], ['-bleu', BLEU]].map(([n, c]) =>
  `<marker id="${p}-fl${n}" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8" fill="none" stroke="${c}" stroke-width="1.6"/></marker>`).join('')}</defs>`;

// ═══════════════════════════════════════════════════════════════
// Subduction : la plaque qui plonge, l'eau qui monte, le magma, l'arc volcanique qui fume
// ═══════════════════════════════════════════════════════════════
const SUB = 'sub';
// axe de la plaque plongeante : les marques blanches y défilent, la plaque avance et s'enfonce
const SUB_AXE = 'M24 238 L396 238 Q498 276 571 378 Q620 448 644 534';

export const svt_subduction: ScientificSchema = {
  id: 'svt_subduction',
  title: 'Subduction — Plongement d\'une plaque océanique',
  subject: 'svt',
  keywords: ['subduction', 'plaque plongeante', 'plaque océanique', 'fosse', 'volcanisme',
    'arc volcanique', 'fusion partielle', 'déshydratation', 'métamorphisme', 'الغوص', 'صفيحة',
    'volcan', 'magma', 'schiste bleu', 'éclogite'],
  category: 'process',
  viewBox: '0 0 920 620',
  layers: [
    { id: 'manteau', label: 'Asthénosphère', delay: 0, svgContent: `${defsGeologie(SUB)}${marqueurs(SUB)}
      <rect x="24" y="214" width="872" height="384" rx="6" fill="url(#${SUB}-astheno)"/>
      ${craie(60, 580, 'asthénosphère', { c: '#fed7aa', t: 20 })}` },
    { id: 'ocean', label: 'Océan', delay: 300, svgContent: `
      <path d="M24 170 L420 170 L404 216 L24 216 Z" fill="url(#${SUB}-eau)"/>
      ${houle(24, 414, 170, { a: 2.5, longueur: 70, periode: 3 })}
      ${craie(46, 202, 'océan', { c: '#e0f2fe' })}` },
    { id: 'plaque_oceanique', label: 'Plaque plongeante', delay: 600, svgContent: `
      <path d="M24 215 L396 215 Q520 261 596 365 Q648 437 672 525 L616 543 Q592 457 546 391 Q476 293 366 261 L24 261 Z"
            fill="url(#${SUB}-litho)" stroke="#0f172a" stroke-width="2"/>
      <path d="M24 222 L398 222 Q514 266 590 368 Q640 438 664 527" fill="none" stroke="#78716c" stroke-width="5" stroke-opacity="0.7"/>
      ${defilementSur(SUB_AXE, { periode: 2.5, trait: 10, vide: 30 })}
      ${craie(60, 296, 'plaque océanique', { c: '#f1f5f9' })}
      <line x1="200" y1="194" x2="330" y2="194" stroke="${INK}" stroke-width="3" marker-end="url(#${SUB}-fl)"/>` },
    { id: 'fosse', label: 'Fosse océanique', delay: 900, svgContent: `
      <path d="M376 215 L410 215 L398 238 Z" fill="#0b1220"/>
      ${craie(345, 140, 'fosse', { t: 20, a: 'end' })}${rappel(350, 146, 394, 222)}` },
    { id: 'continent', label: 'Plaque chevauchante', delay: 1200, svgContent: `
      <path d="M404 216 Q424 186 452 162 L896 162 L896 325 L563 325 Q495 252 400 216 Z" fill="url(#${SUB}-continent)" stroke="#451a03" stroke-width="2"/>
      <path d="M470 196 L896 196 M520 232 L896 232 M560 268 L896 268" stroke="#fde68a" stroke-opacity="0.22" stroke-width="2"/>
      ${craie(800, 302, 'plaque continentale', { c: '#fef3c7', a: 'middle' })}` },
    { id: 'eau', label: 'Déshydratation', delay: 1500, svgContent: `
      ${gouttes(SUB, [[560, 322], [568, 300], [578, 276], [590, 252]], { eau: true, r: 5, periode: 3.6 })}
      ${gouttes(SUB, [[602, 372], [618, 368], [636, 364], [652, 362]], { eau: true, r: 5, periode: 3.2 })}
      ${gouttes(SUB, [[634, 428], [642, 410], [650, 392], [656, 376]], { eau: true, r: 5, periode: 3.4 })}
      ${craie(724, 474, 'eau libérée', { c: EAU })}${rappel(720, 462, 650, 410, EAU)}` },
    { id: 'metamorphisme', label: 'Métamorphisme', delay: 1800, svgContent: `
      ${rocheEchantillon(SUB, 'vert', 420, 330, 32, 'schisteVert')}${rappel(444, 318, 500, 268)}${craie(380, 338, 'schiste vert', { c: VERT, a: 'end' })}
      ${rocheEchantillon(SUB, 'bleu', 470, 430, 32, 'schisteBleu')}${rappel(494, 418, 566, 372)}${craie(430, 438, 'schiste bleu', { c: BLEU, a: 'end' })}
      ${rocheEchantillon(SUB, 'eclo', 530, 530, 32, 'eclogite')}${rappel(556, 520, 618, 470)}${craie(490, 538, 'éclogite', { c: MAGMA, a: 'end' })}` },
    { id: 'fusion', label: 'Fusion partielle', delay: 2100, svgContent: `
      <ellipse cx="668" cy="360" rx="56" ry="28" fill="url(#${SUB}-lueur)"><animate attributeName="rx" values="52;60;52" dur="2.4s" repeatCount="indefinite"/></ellipse>
      <ellipse cx="664" cy="358" rx="20" ry="11" fill="url(#${SUB}-magma)" opacity="0.9"/>
      ${craie(728, 372, 'fusion partielle', { c: '#fdba74' })}
      <ellipse cx="690" cy="242" rx="28" ry="12" fill="url(#${SUB}-magma)" stroke="#7f1d1d" stroke-width="1.5"/>
      ${gouttes(SUB, [[662, 350], [668, 318], [676, 288], [684, 258]], { r: 7, periode: 3, n: 3 })}
      ${gouttes(SUB, [[690, 236], [690, 190], [690, 130], [690, 78]], { r: 6, periode: 2.6, n: 3 })}` },
    { id: 'volcans', label: 'Arc volcanique', delay: 2400, svgContent: `
      ${volcan(SUB, 690, 163, 180, 92, { periode: 4.5, panacheH: 44 })}
      ${volcan(SUB, 830, 163, 110, 56, { periode: 5.2, panacheH: 60 })}
      ${craie(590, 128, 'arc volcanique', { c: '#fecaca', t: 20, a: 'end' })}` },
  ],
  annotations: [
    { id: 'a_fosse', x: 366, y: 205, width: 52, height: 40, label: 'Fosse océanique', color: MAGMA,
      description: "Point le plus bas du plancher océanique : c'est là que la plaque s'enfonce sous la plaque voisine." },
    { id: 'a_slab', x: 520, y: 300, width: 120, height: 120, label: 'Plaque plongeante', color: INK,
      description: "La plaque océanique, vieille, froide et dense, plonge dans l'asthénosphère : c'est son poids qui l'entraîne. Elle s'enfonce de quelques centimètres par an." },
    { id: 'a_eau', x: 550, y: 245, width: 120, height: 190, label: 'Déshydratation', color: EAU,
      description: "En s'enfonçant, les roches de la plaque se transforment (schistes verts, schistes bleus, éclogites) et libèrent leur eau vers le manteau situé au-dessus." },
    { id: 'a_fusion', x: 606, y: 328, width: 124, height: 64, label: 'Fusion partielle', color: '#fdba74',
      description: "L'eau abaisse la température de fusion des péridotites du coin de manteau : elles fondent partiellement et donnent un magma qui monte." },
    { id: 'a_arc', x: 590, y: 4, width: 310, height: 160, label: 'Arc volcanique', color: MAGMA,
      description: "Le magma alimente des volcans explosifs, alignés à l'aplomb de la zone de fusion, à environ 100 km au-dessus de la plaque plongeante." },
    { id: 'a_meta', x: 300, y: 300, width: 260, height: 260, label: 'Métamorphisme', color: BLEU,
      description: "Le long du plongement, la pression augmente vite et la température peu : la même roche devient schiste vert, puis schiste bleu à glaucophane, puis éclogite à grenat et jadéite." },
  ],
  highlights: [
    { id: 'h_fosse', cx: 394, cy: 222, radius: 40, label: 'Fosse océanique' },
    { id: 'h_slab', cx: 575, cy: 370, radius: 60, label: 'Plaque plongeante' },
    { id: 'h_eau', cx: 620, cy: 340, radius: 56, label: 'Déshydratation' },
    { id: 'h_fusion', cx: 668, cy: 360, radius: 58, label: 'Fusion partielle' },
    { id: 'h_arc', cx: 730, cy: 110, radius: 80, label: 'Arc volcanique' },
    { id: 'h_metamorphisme', cx: 470, cy: 430, radius: 60, label: 'Métamorphisme HP-BT' },
  ],
};

// ═══════════════════════════════════════════════════════════════
// Dorsale : le magma qui monte, les plaques qui s'écartent, les bandes magnétiques qui s'éloignent de l'axe
// ═══════════════════════════════════════════════════════════════
const DOR = 'dor';
// motif des anomalies : normale (sombre) / inverse (claire), le même de part et d'autre de l'axe
const DOR_PAS = 224;
// bandes normales (sombres) dans un motif de 224 px : [début, largeur] ; le côté droit est le miroir du côté gauche
const DOR_BANDES = [[0, 34], [56, 18], [104, 46], [170, 26]];
/**
 * Les bandes du plancher s'éloignent de l'axe à la même vitesse des deux côtés : deux motifs qui glissent en sens
 * opposés (x du motif animé). Le motif de droite est le miroir de celui de gauche : la symétrie est exacte à tout instant.
 */
const bandesMagnetiques = () => {
  const motif = (id: string, miroir: boolean, x0: number, x1: number) => `<pattern id="${DOR}-${id}" patternUnits="userSpaceOnUse" x="${x0}" y="50" width="${DOR_PAS}" height="24">
      ${DOR_BANDES.map(([a, l]) => `<rect x="${miroir ? DOR_PAS - a - l : a}" y="0" width="${l}" height="24" fill="#1e293b"/>`).join('')}
      <animate attributeName="x" values="${x0};${x1}" dur="14s" repeatCount="indefinite"/></pattern>`;
  return `<defs>${motif('magG', false, 460, 460 - DOR_PAS)}${motif('magD', true, 460, 460 + DOR_PAS)}</defs>
      <rect x="24" y="50" width="872" height="24" fill="#e2e8f0" fill-opacity="0.85"/>
      <rect x="24" y="50" width="436" height="24" fill="url(#${DOR}-magG)"/>
      <rect x="460" y="50" width="436" height="24" fill="url(#${DOR}-magD)"/>`;
};
const coussins = (x: number, y: number) => [[-26, 4, 15], [-6, -2, 16], [16, 3, 14], [-16, -16, 12], [6, -18, 13], [24, -12, 10]]
  .map(([dx, dy, r], i) => `<ellipse cx="${x + dx}" cy="${y + dy}" rx="${r}" ry="${r * 0.72}" fill="url(#${DOR}-basalte)" stroke="#0c0a09" stroke-width="1.2"/>
    <path d="M${x + dx - r * 0.5} ${y + dy} Q${x + dx} ${y + dy + r * 0.3} ${x + dx + r * 0.5} ${y + dy - r * 0.1}" fill="none" stroke="#fb923c" stroke-width="1.6"><animate attributeName="stroke-opacity" values="0.2;0.95;0.2" dur="${2 + i * 0.4}s" repeatCount="indefinite"/></path>`).join('');

export const svt_dorsale_accretion: ScientificSchema = {
  id: 'svt_dorsale_accretion',
  title: 'Dorsale océanique — Accrétion et expansion océanique',
  subject: 'svt',
  keywords: ['dorsale', 'accrétion', 'expansion océanique', 'expansion des fonds',
    'plancher océanique', 'rift', 'basalte', 'gabbro', 'chambre magmatique',
    'anomalies magnétiques', 'asthénosphère', 'الظهرة المحيطية', 'التوسع المحيطي',
    'fumeur noir', 'basaltes en coussins'],
  category: 'process',
  viewBox: '0 0 920 620',
  layers: [
    { id: 'anomalies', label: 'Anomalies magnétiques', delay: 0, svgContent: `${defsGeologie(DOR)}${marqueurs(DOR)}
      ${craie(24, 36, 'anomalies magnétiques', { c: MUTED })}
${bandesMagnetiques()}
      <line x1="460" y1="44" x2="460" y2="84" stroke="${MAGMA}" stroke-width="2.5" stroke-dasharray="5 4"/>` },
    { id: 'ocean', label: 'Océan', delay: 300, svgContent: `
      <path d="M24 108 L896 108 L896 252 Q680 228 484 204 L476 228 L444 228 L436 204 Q240 228 24 252 Z" fill="url(#${DOR}-eau)"/>
      ${houle(24, 896, 108, { a: 2.5, longueur: 80, periode: 3.5 })}
      ${craie(40, 140, 'océan', { c: '#e0f2fe' })}
      <line x1="380" y1="160" x2="250" y2="160" stroke="${INK}" stroke-width="3" marker-end="url(#${DOR}-fl)"/>
      <line x1="540" y1="160" x2="670" y2="160" stroke="${INK}" stroke-width="3" marker-end="url(#${DOR}-fl)"/>
      ${craie(315, 146, '≈ 2 cm/an', { a: 'middle', t: 19 })}${craie(605, 146, '≈ 2 cm/an', { a: 'middle', t: 19 })}` },
    { id: 'croute', label: 'Croûte océanique', delay: 600, svgContent: `
      <path d="M24 246 Q240 226 436 200 L444 224 L476 224 L484 200 Q680 226 896 246
               L896 280 Q680 260 484 234 L476 258 L444 258 L436 234 Q240 260 24 280 Z" fill="url(#${DOR}-basalte)" stroke="#0c0a09" stroke-width="1.5"/>
      <path d="M24 280 Q240 260 436 234 L444 258 L476 258 L484 234 Q680 260 896 280
               L896 322 Q680 302 484 276 L476 300 L444 300 L436 276 Q240 302 24 322 Z" fill="url(#${DOR}-gabbro)" stroke="#292524" stroke-width="1.5"/>
      <path d="M24 322 Q240 302 436 276 L444 300 L476 300 L484 276 Q680 302 896 322
               L896 424 Q680 392 484 330 L436 330 Q240 392 24 424 Z" fill="url(#${DOR}-manteauL)" stroke="#1a2e05" stroke-width="1.5"/>
      ${defilementSur('M440 218 Q240 244 24 264', { periode: 3, trait: 10, vide: 34, opacite: 0.5 })}
      ${defilementSur('M480 218 Q680 244 896 264', { periode: 3, trait: 10, vide: 34, opacite: 0.5 })}
      ${defilementSur('M440 316 Q240 350 24 372', { periode: 3, trait: 10, vide: 34, opacite: 0.4 })}
      ${defilementSur('M480 316 Q680 350 896 372', { periode: 3, trait: 10, vide: 34, opacite: 0.4 })}
      ${craie(690, 300, 'gabbros', { c: '#f5f5f4', t: 19 })}
      ${craie(640, 378, 'manteau lithosphérique', { c: '#ecfccb', t: 19 })}` },
    { id: 'sediments', label: 'Sédiments', delay: 900, svgContent: `
      <path d="M24 248 L24 216 Q200 212 344 213 Q240 230 24 248 Z" fill="url(#${DOR}-sediments)" stroke="#a16207" stroke-width="1.2"/>
      <path d="M896 248 L896 216 Q720 212 576 213 Q680 230 896 248 Z" fill="url(#${DOR}-sediments)" stroke="#a16207" stroke-width="1.2"/>
      ${craie(40, 206, 'sédiments', { c: '#fde68a', t: 19 })}` },
    { id: 'asthenosphere', label: 'Asthénosphère', delay: 1200, svgContent: `
      <path d="M24 424 Q240 392 436 330 L484 330 Q680 392 896 424 L896 600 L24 600 Z" fill="url(#${DOR}-astheno)"/>
      <path d="M380 590 Q440 520 452 410" fill="none" stroke="#fdba74" stroke-width="3" marker-end="url(#${DOR}-fl-magma)"/>
      <path d="M540 590 Q480 520 468 410" fill="none" stroke="#fdba74" stroke-width="3" marker-end="url(#${DOR}-fl-magma)"/>
      <path d="M430 440 Q300 460 160 520" fill="none" stroke="#fdba74" stroke-width="2.5" stroke-opacity="0.7" marker-end="url(#${DOR}-fl-magma)"/>
      <path d="M490 440 Q620 460 760 520" fill="none" stroke="#fdba74" stroke-width="2.5" stroke-opacity="0.7" marker-end="url(#${DOR}-fl-magma)"/>
      ${craie(40, 580, 'asthénosphère', { c: '#fed7aa' })}` },
    { id: 'magma', label: 'Chambre magmatique', delay: 1500, svgContent: `
      <ellipse cx="460" cy="330" rx="96" ry="44" fill="url(#${DOR}-lueur)"><animate attributeName="ry" values="40;48;40" dur="2.6s" repeatCount="indefinite"/></ellipse>
      <ellipse cx="460" cy="330" rx="62" ry="24" fill="url(#${DOR}-magma)" stroke="#7f1d1d" stroke-width="2"/>
      ${gouttes(DOR, [[460, 520], [458, 470], [460, 420], [460, 360]], { r: 8, periode: 3.4, n: 3 })}
      ${gouttes(DOR, [[460, 312], [460, 288], [460, 262], [460, 232]], { r: 6, periode: 2.4, n: 2 })}
      ${craie(570, 342, 'chambre magmatique', { c: '#fdba74', t: 19 })}${rappel(566, 336, 522, 332, '#fdba74')}` },
    { id: 'rift', label: 'Rift et fumeur noir', delay: 1800, svgContent: `
      ${coussins(460, 226)}
      ${craie(250, 196, 'basaltes en coussins', { c: '#e7e5e4', t: 19, a: 'middle' })}${rappel(330, 200, 434, 222)}
      ${craie(460, 98, 'rift', { c: MAGMA, a: 'middle' })}${rappel(460, 104, 460, 196, MAGMA)}
      <path d="M526 208 L531 172 L539 172 L544 208 Z" fill="url(#${DOR}-cone)" stroke="#0c0a09" stroke-width="1.2"/>
      <ellipse cx="535" cy="172" rx="5" ry="2" fill="#f97316"/>
      ${panache(DOR, 535, 168, { hauteur: 50, derive: 18, r0: 5, r1: 15, n: 4, periode: 3, noire: true })}
      ${craie(610, 196, 'fumeur noir', { c: '#e7e5e4', t: 19 })}${rappel(606, 190, 546, 186)}` },
  ],
  annotations: [
    { id: 'a_rift', x: 412, y: 188, width: 96, height: 50, label: 'Rift axial', color: MAGMA,
      description: "Fossé d'effondrement à l'axe de la dorsale : la lave s'y épanche en basaltes en coussins et les deux plaques s'y séparent." },
    { id: 'a_magma', x: 364, y: 290, width: 192, height: 80, label: 'Chambre magmatique', color: '#fdba74',
      description: "Le magma vient de la fusion partielle des péridotites de l'asthénosphère qui remonte : la pression baisse, elles fondent (décompression). Il refroidit en basaltes en surface et en gabbros en profondeur." },
    { id: 'a_sediments', x: 24, y: 210, width: 200, height: 40, label: 'Sédiments', color: JAUNE,
      description: "Leur épaisseur augmente en s'éloignant de l'axe : plus la croûte est ancienne, plus elle a eu le temps d'en accumuler." },
    { id: 'a_anomalies', x: 24, y: 48, width: 872, height: 28, label: 'Anomalies magnétiques', color: INK,
      description: "Les basaltes enregistrent le champ magnétique au moment de leur refroidissement. Les bandes normales et inverses, symétriques de part et d'autre de l'axe, s'éloignent avec le plancher : c'est la preuve de l'expansion océanique." },
    { id: 'a_asthenosphere', x: 300, y: 420, width: 320, height: 170, label: 'Asthénosphère', color: '#fed7aa',
      description: "Manteau chaud et ductile qui remonte sous l'axe. En s'éloignant de l'axe, la lithosphère refroidit, s'épaissit et devient plus dense." },
    { id: 'a_fumeur', x: 510, y: 110, width: 60, height: 100, label: 'Fumeur noir', color: MUTED,
      description: "L'eau de mer s'infiltre dans la croûte chaude, se réchauffe et ressort chargée de sulfures noirs : c'est l'hydrothermalisme de la dorsale." },
  ],
  highlights: [
    { id: 'h_rift', cx: 460, cy: 216, radius: 46, label: 'Rift axial' },
    { id: 'h_magma', cx: 460, cy: 330, radius: 70, label: 'Chambre magmatique' },
    { id: 'h_sediments', cx: 110, cy: 230, radius: 50, label: 'Sédiments' },
    { id: 'h_anomalies', cx: 460, cy: 62, radius: 60, label: 'Anomalies magnétiques' },
    { id: 'h_asthenosphere', cx: 460, cy: 480, radius: 80, label: 'Asthénosphère' },
  ],
};

// ═══════════════════════════════════════════════════════════════
// Métamorphisme : le plan pression-température, les roches peintes, et une roche qui descend le chemin de subduction
// ═══════════════════════════════════════════════════════════════
const MET = 'met';
// repère : T = 0 °C en x = 140, 200 °C tous les 125 px ; P = 0 en y = 470, 1 GPa tous les 116,7 px (≈ 30 km)
const MET_FACIES = {
  verts: { x: 327, y: 377, w: 140, h: 70, c: '#22c55e' },
  bleus: { x: 252, y: 248, w: 150, h: 120, c: '#3b82f6' },
  eclogites: { x: 412, y: 140, w: 165, h: 120, c: '#ef4444' },
};
type Pt2 = [number, number];
const bezier2 = (a: Pt2, c: Pt2, b: Pt2, t: number): Pt2 => [
  (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]];
// le chemin de subduction du schéma (deux arcs) échantillonné : la roche le suit pas à pas
const MET_CHEMIN: Pt2[] = [
  ...Array.from({ length: 12 }, (_, i) => bezier2([150, 466], [210, 400], [262, 320], i / 12)),
  ...Array.from({ length: 13 }, (_, i) => bezier2([262, 320], [320, 240], [470, 176], i / 12)),
];
const dans = (q: Pt2, f: { x: number; y: number; w: number; h: number }) => q[0] >= f.x && q[0] <= f.x + f.w && q[1] >= f.y && q[1] <= f.y + f.h;
/** La roche qui descend : elle prend la couleur du faciès qu'elle traverse (basalte → schiste vert → schiste bleu → éclogite). */
const rocheQuiDescend = () => {
  const n = MET_CHEMIN.length, dur = 10;
  const kt = MET_CHEMIN.map((_, i) => (i / (n - 1)).toFixed(3)).join(';');
  const xs = MET_CHEMIN.map(q => q[0].toFixed(1)), ys = MET_CHEMIN.map(q => q[1].toFixed(1));
  const etat = (q: Pt2) => dans(q, MET_FACIES.eclogites) ? 'eclogites' : dans(q, MET_FACIES.bleus) ? 'bleus' : dans(q, MET_FACIES.verts) ? 'verts' : 'basalte';
  const couches: [string, string, string][] = [['basalte', '#a8a29e', '#292524'], ['verts', '#86efac', '#166534'], ['bleus', '#93c5fd', '#1e3a8a'], ['eclogites', '#fca5a5', '#7f1d1d']];
  // une fois l'éclogite atteinte, elle reste éclogite (pas de retour en arrière sur le chemin)
  let vu = 'basalte';
  const etats = MET_CHEMIN.map(q => { const e = etat(q); if (e !== 'basalte' || vu === 'basalte') vu = e === 'basalte' ? vu : e; return vu; });
  return couches.map(([nom, cl, fo]) => `<defs><radialGradient id="${MET}-r-${nom}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity="0.8"/><stop offset="0.3" stop-color="${cl}"/><stop offset="1" stop-color="${fo}"/></radialGradient></defs>
      <circle cx="${xs[0]}" cy="${ys[0]}" r="13" fill="url(#${MET}-r-${nom})" stroke="#0f172a" stroke-width="1.5" opacity="${etats[0] === nom ? 1 : 0}">
        <animate attributeName="cx" values="${xs.join(';')}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/>
        <animate attributeName="cy" values="${ys.join(';')}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="${etats.map(e => (e === nom ? 1 : 0)).join(';')}" keyTimes="${kt}" dur="${dur}s" repeatCount="indefinite"/>
      </circle>`).join('');
};

export const svt_metamorphisme: ScientificSchema = {
  id: 'svt_metamorphisme',
  title: 'Métamorphisme — Faciès et gradients (subduction / collision)',
  subject: 'svt',
  keywords: ['métamorphisme', 'faciès métamorphique', 'schistes verts', 'schistes bleus',
    'éclogite', 'glaucophane', 'grenat', 'jadéite', 'gradient métamorphique',
    'pression température', 'التحول', 'التحول الصخري', 'chlorite', 'diagramme P-T'],
  category: 'diagram',
  viewBox: '0 0 920 620',
  layers: [
    { id: 'axes', label: 'Repère P–T', delay: 0, svgContent: `${defsGeologie(MET)}${marqueurs(MET)}
      <line x1="140" y1="470" x2="650" y2="470" stroke="${INK}" stroke-width="2.5" marker-end="url(#${MET}-fl)"/>
      <line x1="140" y1="470" x2="140" y2="96" stroke="${INK}" stroke-width="2.5" marker-end="url(#${MET}-fl)"/>
      ${craie(600, 508, 'T (°C)', { a: 'middle' })}
      ${craie(140, 80, 'P (GPa)', { a: 'middle' })}
      ${[[265, '200'], [390, '400'], [515, '600']].map(([x, v]) => `<line x1="${x}" y1="470" x2="${x}" y2="462" stroke="${INK}" stroke-width="2"/>${craie(+x, 494, String(v), { c: MUTED, t: 17, a: 'middle' })}`).join('')}
      ${[[353, '1'], [237, '2'], [120, '3']].map(([y, v]) => `<line x1="140" y1="${y}" x2="148" y2="${y}" stroke="${INK}" stroke-width="2"/>${craie(130, +y + 6, String(v), { c: MUTED, t: 17, a: 'end' })}`).join('')}
      ${craie(64, 359, '30 km', { c: MUTED, t: 16, a: 'end' })}${craie(64, 243, '60 km', { c: MUTED, t: 16, a: 'end' })}${craie(64, 126, '90 km', { c: MUTED, t: 16, a: 'end' })}` },
    { id: 'facies', label: 'Faciès métamorphiques', delay: 400, svgContent: `
      ${Object.entries(MET_FACIES).map(([, f]) => `<rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="10" fill="${f.c}" fill-opacity="0.22" stroke="${f.c}" stroke-width="2"/>`).join('')}
      ${craie(397, 440, 'schistes verts', { c: VERT, t: 19, a: 'middle' })}
      ${craie(327, 360, 'schistes bleus', { c: BLEU, t: 19, a: 'middle' })}
      ${craie(494, 252, 'éclogites', { c: MAGMA, t: 19, a: 'middle' })}` },
    { id: 'gradients', label: 'Les deux gradients', delay: 800, svgContent: `
      <path d="M150 466 Q210 400 262 320 Q320 240 470 176" fill="none" stroke="#60a5fa" stroke-width="4" stroke-linecap="round" marker-end="url(#${MET}-fl-bleu)"/>
      <path d="M150 466 Q300 442 420 404 Q520 372 596 344" fill="none" stroke="${JAUNE}" stroke-width="4" stroke-linecap="round" marker-end="url(#${MET}-fl-jaune)"/>
      ${defilementSur('M150 466 Q300 442 420 404 Q520 372 596 344', { couleur: '#fef3c7', periode: 2.5, trait: 6, vide: 30, largeur: 3, opacite: 0.8 })}
      <text x="186" y="250" font-size="19" fill="#60a5fa" font-family="${FONT}" transform="rotate(-56 186 250)">subduction : froid</text>
      <text x="476" y="450" font-size="19" fill="${JAUNE}" font-family="${FONT}" transform="rotate(-17 476 450)">collision : plus chaud</text>
      ${rocheQuiDescend()}` },
    { id: 'mineraux', label: 'Roches et minéraux', delay: 1200, svgContent: `
      ${rocheEchantillon(MET, 'eclo', 712, 178, 36, 'eclogite')}${craie(760, 172, 'éclogite', { c: MAGMA })}${craie(760, 196, 'grenat + jadéite', { c: MUTED, t: 16 })}
      ${rocheEchantillon(MET, 'bleu', 712, 300, 36, 'schisteBleu')}${craie(760, 294, 'schiste bleu', { c: BLEU })}${craie(760, 318, 'glaucophane', { c: MUTED, t: 16 })}
      ${rocheEchantillon(MET, 'vert', 712, 422, 36, 'schisteVert')}${craie(760, 416, 'schiste vert', { c: VERT })}${craie(760, 440, 'chlorite', { c: MUTED, t: 16 })}
      ${rocheEchantillon(MET, 'bas', 712, 540, 30, 'basalte')}${craie(760, 536, 'basalte, gabbro', { c: INK })}${craie(760, 560, 'roche de départ', { c: MUTED, t: 16 })}` },
  ],
  annotations: [
    { id: 'a_verts', x: 327, y: 377, width: 140, height: 70, label: 'Faciès des schistes verts', color: VERT,
      description: "Premier stade : chlorite et actinote apparaissent vers 300 à 500 °C, à faible profondeur." },
    { id: 'a_bleus', x: 252, y: 248, width: 150, height: 120, label: 'Faciès des schistes bleus', color: BLEU,
      description: "Le glaucophane, bleu, ne se forme qu'à pression forte et température basse : c'est la signature de la subduction." },
    { id: 'a_eclogites', x: 412, y: 140, width: 165, height: 120, label: 'Faciès des éclogites', color: MAGMA,
      description: "Grenat et jadéite, au-delà de 60 km. La roche devient très dense : elle entraîne la plaque vers le bas." },
    { id: 'a_gradient', x: 168, y: 300, width: 120, height: 90, label: 'Gradient de subduction', color: '#60a5fa',
      description: "Chemin froid : la pression augmente vite, la température peu. La roche ne fond pas : elle change de minéraux à l'état solide et libère de l'eau." },
    { id: 'a_collision', x: 400, y: 340, width: 210, height: 90, label: 'Gradient de collision', color: JAUNE,
      description: "Dans une chaîne de collision, la croûte épaissie se réchauffe : le chemin part vers les hautes températures." },
  ],
  highlights: [
    { id: 'h_verts', cx: 397, cy: 412, radius: 56, label: 'Schistes verts' },
    { id: 'h_bleus', cx: 327, cy: 308, radius: 60, label: 'Schistes bleus' },
    { id: 'h_eclogites', cx: 494, cy: 200, radius: 66, label: 'Éclogites' },
    { id: 'h_subduction', cx: 262, cy: 320, radius: 52, label: 'Gradient de subduction' },
    { id: 'h_collision', cx: 470, cy: 396, radius: 52, label: 'Gradient de collision' },
  ],
};

// ═══════════════════════════════════════════════════════════════
// Chaîne de montagnes : des sommets enneigés, des couches plissées qui se serrent, la racine, l'ophiolite
// ═══════════════════════════════════════════════════════════════
const MON = 'mon';
/** Une couche de la croûte, plissée au centre : y = y0 + a·sin(…) atténué loin de l'axe ; `a` grandit avec le serrage. */
const couchePlissee = (y0: number, a: number, phase = 0) => {
  let d = '';
  for (let x = 24; x <= 896; x += 8) {
    const env = Math.exp(-(((x - 460) / 190) ** 2));
    // la couche se bombe sous la chaîne (épaississement) et ondule en plis serrés au centre
    d += `${d ? 'L' : 'M'}${x} ${(y0 - 64 * env + a * env * Math.sin((x - 460) / 26 + phase)).toFixed(1)} `;
  }
  return d.trim();
};
const plisQuiSeSerrent = () => [266, 284, 302, 320].map((y0, i) => {
  const ds = [couchePlissee(y0, 6, i * 0.4), couchePlissee(y0, 12, i * 0.4)];
  return `<path d="${ds[0]}" fill="none" stroke="#fde68a" stroke-opacity="${0.6 - i * 0.08}" stroke-width="2.2"><animate attributeName="d" values="${ds[0]};${ds[1]};${ds[0]}" dur="6s" repeatCount="indefinite"/></path>`;
}).join('');
const sapin = (x: number, y: number, h: number) => `<ellipse cx="${x + 2}" cy="${y}" rx="${h * 0.3}" ry="${h * 0.06}" fill="url(#${MON}-ombre)"/>
  <path d="M${x} ${y - h} L${x + h * 0.28} ${y - h * 0.2} L${x - h * 0.28} ${y - h * 0.2} Z" fill="url(#${MON}-sapin)"/><rect x="${x - 2}" y="${y - h * 0.22}" width="4" height="${h * 0.22}" fill="#713f12"/>`;
// le relief : des sommets dentelés au-dessus de la racine
const MON_RELIEF = 'M24 250 L290 250 L330 226 L352 206 L372 214 L398 164 L420 176 L444 128 L462 150 L478 118 L500 160 L522 146 L548 196 L572 186 L600 228 L630 250 L896 250';
const MON_NEIGE = [[444, 128], [478, 118], [398, 164], [522, 146]].map(([x, y]) =>
  `<path d="M${x} ${y} L${x + 14} ${y + 20} L${x + 6} ${y + 16} L${x} ${y + 24} L${x - 7} ${y + 15} L${x - 13} ${y + 19} Z" fill="url(#${MON}-neige)"/>`).join('');

export const svt_chaine_montagnes: ScientificSchema = {
  id: 'svt_chaine_montagnes',
  title: 'Chaîne de montagnes — Collision continentale',
  subject: 'svt',
  keywords: ['chaîne de montagnes', 'collision', 'collision continentale', 'orogenèse',
    'racine crustale', 'nappe de charriage', 'pli', 'faille inverse', 'ophiolite',
    'suture', 'moho', 'raccourcissement', 'سلسلة جبلية', 'التصادم القاري', 'montagne', 'Himalaya'],
  category: 'structure',
  viewBox: '0 0 920 620',
  layers: [
    { id: 'manteau', label: 'Manteau', delay: 0, svgContent: `${defsGeologie(MON)}${marqueurs(MON)}
      <defs><linearGradient id="${MON}-neige" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient>
      <linearGradient id="${MON}-roc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8a29e"/><stop offset="0.5" stop-color="#78716c"/><stop offset="1" stop-color="#44403c"/></linearGradient>
      <linearGradient id="${MON}-croute" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7c08f"/><stop offset="0.6" stop-color="#c2853f"/><stop offset="1" stop-color="#a16207"/></linearGradient>
      <linearGradient id="${MON}-manteau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f1d1d"/><stop offset="1" stop-color="#3b0a0a"/></linearGradient>
      <linearGradient id="${MON}-sapin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4ade80"/><stop offset="1" stop-color="#14532d"/></linearGradient></defs>
      <rect x="24" y="300" width="872" height="290" rx="6" fill="url(#${MON}-manteau)"/>
      ${craie(800, 560, 'manteau', { c: '#fed7aa', a: 'middle' })}` },
    { id: 'croute', label: 'Croûte continentale', delay: 300, svgContent: `
      <path d="${MON_RELIEF} L896 330 Q700 340 560 366 Q500 434 460 446 Q420 434 360 366 Q220 340 24 330 Z" fill="url(#${MON}-croute)" stroke="#451a03" stroke-width="2"/>
      <path d="${MON_RELIEF.replace('M24 250 L290 250 ', 'M290 250 ').replace(' L630 250 L896 250', ' L630 250')} Z" fill="url(#${MON}-roc)" stroke="#292524" stroke-width="1.5"/>
      ${MON_NEIGE}
      ${plisQuiSeSerrent()}
      ${[80, 112, 150, 196, 236, 690, 730, 772, 812, 850].map((x, i) => sapin(x, 251, 22 + (i % 3) * 5)).join('')}
      ${craie(36, 318, 'croûte continentale', { c: '#fef3c7', t: 19 })}` },
    { id: 'moho', label: 'Moho et racine', delay: 600, svgContent: `
      <path d="M24 330 Q220 340 360 366 Q420 434 460 446 Q500 434 560 366 Q700 340 896 330" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="10 6"/>
      ${craie(700, 324, 'Moho', { t: 20 })}
      ${craie(460, 400, 'racine', { c: '#fef3c7', a: 'middle' })}` },
    { id: 'plis', label: 'Plis et failles', delay: 900, svgContent: `
      <path d="M300 318 L410 196" fill="none" stroke="#f87171" stroke-width="3.5"/>
      <line x1="352" y1="262" x2="372" y2="240" stroke="#f87171" stroke-width="3" marker-end="url(#${MON}-fl-magma)"/>
      ${craie(250, 196, 'faille inverse', { c: '#fca5a5', a: 'middle' })}${rappel(268, 202, 344, 268, '#fca5a5')}
      ${craie(640, 196, 'plis', { c: '#fde68a' })}${rappel(636, 202, 546, 240, '#fde68a')}` },
    { id: 'suture', label: "Indices de l'océan disparu", delay: 1200, svgContent: `
      <defs><linearGradient id="${MON}-ophio" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4d7c0f"/><stop offset="1" stop-color="#14290f"/></linearGradient></defs>
      <path d="M430 214 Q460 196 492 212 Q478 232 458 230 Q438 230 430 214 Z" fill="url(#${MON}-ophio)" stroke="#022c22" stroke-width="1.6"/>
      <line x1="460" y1="232" x2="462" y2="300" stroke="#4ade80" stroke-width="2.5" stroke-dasharray="6 4"/>
      ${craie(460, 80, 'ophiolite (suture)', { c: '#86efac', a: 'middle' })}${rappel(460, 88, 460, 116, '#86efac')}` },
    { id: 'convergence', label: 'Raccourcissement', delay: 1500, svgContent: `
      ${defilementSur('M30 296 L300 296', { periode: 2.6, trait: 12, vide: 30, opacite: 0.6 })}
      ${defilementSur('M890 296 L620 296', { periode: 2.6, trait: 12, vide: 30, opacite: 0.6 })}
      <line x1="60" y1="476" x2="220" y2="476" stroke="${INK}" stroke-width="4" marker-end="url(#${MON}-fl)"/>
      <line x1="860" y1="476" x2="700" y2="476" stroke="${INK}" stroke-width="4" marker-end="url(#${MON}-fl)"/>
      ${craie(140, 458, 'convergence', { a: 'middle', t: 19 })}${craie(780, 458, 'convergence', { a: 'middle', t: 19 })}` },
  ],
  annotations: [
    { id: 'a_racine', x: 380, y: 350, width: 160, height: 96, label: 'Racine crustale', color: '#fef3c7',
      description: "Sous une chaîne, la croûte s'enfonce jusqu'à 70 km, alors que le relief ne dépasse pas quelques kilomètres : ce qui dépasse en haut est porté par ce qui plonge en bas." },
    { id: 'a_ophiolites', x: 426, y: 196, width: 70, height: 40, label: 'Ophiolites', color: '#86efac',
      description: "Fragments de croûte océanique (basaltes, gabbros, péridotites) charriés sur le continent, le long de la suture : la preuve qu'un océan existait ici." },
    { id: 'a_plis', x: 330, y: 200, width: 220, height: 120, label: 'Plis et failles inverses', color: '#fde68a',
      description: "Marqueurs du raccourcissement : les couches se plissent, se chevauchent le long de failles inverses et forment des nappes de charriage." },
    { id: 'a_moho', x: 620, y: 300, width: 170, height: 44, label: 'Moho', color: INK,
      description: "La limite croûte/manteau plonge sous la chaîne. Sa profondeur mesure l'épaississement de la croûte." },
  ],
  highlights: [
    { id: 'h_racine', cx: 460, cy: 400, radius: 70, label: 'Racine crustale' },
    { id: 'h_ophiolites', cx: 460, cy: 214, radius: 40, label: 'Ophiolites' },
    { id: 'h_plis', cx: 450, cy: 260, radius: 70, label: 'Plis' },
    { id: 'h_faille', cx: 336, cy: 250, radius: 48, label: 'Faille inverse' },
    { id: 'h_moho', cx: 700, cy: 336, radius: 50, label: 'Moho' },
  ],
};

// ═══════════════════════════════════════════════════════════════
// ADN : de la cellule au chromosome, la double hélice qui tourne, et l'échelle déroulée de ses nucléotides
// ═══════════════════════════════════════════════════════════════
const ADN = 'adn';
const ADN_PAIRES: [string, number][] = [['A', 150], ['G', 225], ['C', 300], ['T', 375]];
const COMPL: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };
/** Un désoxyribose : un pentagone peint. */
const sucre = (x: number, y: number) => {
  const pts = Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return `${(x + 13 * Math.cos(a)).toFixed(1)} ${(y + 13 * Math.sin(a)).toFixed(1)}`; });
  return `<path d="M${pts.join(' L')} Z" fill="url(#${ADN}-sucre)" stroke="#475569" stroke-width="1.5"/>`;
};
const phosphate = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="11" fill="url(#${ADN}-phos2)" stroke="#9a3412" stroke-width="1"/>`;
const baseBloc = (x: number, y: number, l: number, b: string, versDroite: boolean) => `<rect x="${x}" y="${y - 15}" width="${l}" height="30" rx="${versDroite ? 4 : 4}" fill="url(#${ADN}-b${b})" stroke="#0f172a" stroke-opacity="0.5" stroke-width="1.2"/>
  <text x="${x + l / 2}" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="#fff" font-family="system-ui">${b}</text>`;
/** Les liaisons hydrogène : 2 entre A et T, 3 entre G et C ; elles scintillent. */
const liaisonsH = (y: number, n: number) => Array.from({ length: n }, (_, i) => {
  const yy = y + (i - (n - 1) / 2) * 9;
  return `<line x1="608" y1="${yy}" x2="632" y2="${yy}" stroke="#f8fafc" stroke-width="2.4" stroke-dasharray="4 3"><animate attributeName="opacity" values="1;0.35;1" dur="${1.6 + i * 0.3}s" repeatCount="indefinite"/></line>`;
}).join('');
const echelle = () => {
  const brinG = ADN_PAIRES.map(([, y]) => `L522 ${y} L486 ${y + 37}`).join(' ');
  const brinD = ADN_PAIRES.map(([, y]) => `L718 ${y} L754 ${y + 37}`).join(' ');
  return `<path d="M486 113 ${brinG}" fill="none" stroke="#6366f1" stroke-width="5" stroke-linejoin="round"/>
    <path d="M754 113 ${brinD}" fill="none" stroke="#6366f1" stroke-width="5" stroke-linejoin="round"/>
    ${ADN_PAIRES.map(([b, y]) => `${phosphate(486, y - 37)}${phosphate(754, y - 37)}${sucre(522, y)}${sucre(718, y)}
      ${baseBloc(536, y, 70, b, true)}${baseBloc(634, y, 70, COMPL[b], false)}${liaisonsH(y, b === 'A' || b === 'T' ? 2 : 3)}`).join('')}
    ${phosphate(486, 412)}${phosphate(754, 412)}`;
};

export const svt_adn_structure: ScientificSchema = {
  id: 'svt_adn_structure',
  title: 'Structure de l\'ADN — Double hélice',
  subject: 'svt',
  keywords: ['adn', 'double hélice', 'nucléotide', 'base azotée', 'watson', 'crick', 'complémentarité', 'الحمض النووي', 'بنية',
    'désoxyribose', 'phosphate', 'liaison hydrogène', 'brins antiparallèles', 'chromosome'],
  category: 'structure',
  viewBox: '0 0 800 550',
  layers: [
    { id: 'cellule', label: 'Cellule et chromosome', delay: 0, svgContent: `${defsPeinture(ADN)}${defsCellule(ADN)}${marqueurs(ADN)}
      <defs>${defsChromosome(ADN, 'chr', '#a855f7')}${defsSphere(`${ADN}-phos2`, '#fdba74', '#c2410c')}
        <linearGradient id="${ADN}-sucre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8fafc"/><stop offset="1" stop-color="#94a3b8"/></linearGradient>
        ${Object.entries(BASE_COULEUR).map(([b, c]) => `<linearGradient id="${ADN}-b${b}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="0.35" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0.8"/></linearGradient>`).join('')}</defs>
      ${cellule(ADN, 120, 112, 86, 64)}${noyauPeint(ADN, 128, 116, 42, 32)}
      ${craie(120, 212, 'cellule', { a: 'middle', t: 20 })}
      <path d="M150 140 Q170 200 150 240" fill="none" stroke="${MUTED}" stroke-width="2" stroke-dasharray="5 5" marker-end="url(#${ADN}-fl)"/>
      ${chromosomeX(ADN, 'chr', 130, 318, 110)}
      ${craie(130, 404, 'chromosome', { a: 'middle', t: 20 })}
      <path d="M152 286 L300 64 M152 350 L300 506" fill="none" stroke="${MUTED}" stroke-width="1.6" stroke-dasharray="5 5"/>` },
    { id: 'helix', label: 'Double hélice', delay: 400, svgContent: `
      ${doubleHelice(ADN, 360, 64, 506, { rayon: 52, pas: 180, periode: 8 })}
      ${craie(360, 40, 'double hélice', { a: 'middle', t: 21 })}
      ${craie(360, 538, 'ADN', { a: 'middle', t: 21 })}` },
    { id: 'echelle', label: 'Nucléotides et bases', delay: 900, svgContent: `
      ${echelle()}
      ${craie(486, 92, '5′', { c: JAUNE, a: 'middle', t: 21 })}${craie(754, 92, '3′', { c: JAUNE, a: 'middle', t: 21 })}
      ${craie(486, 448, '3′', { c: JAUNE, a: 'middle', t: 21 })}${craie(754, 448, '5′', { c: JAUNE, a: 'middle', t: 21 })}
      <line x1="458" y1="120" x2="458" y2="400" stroke="${JAUNE}" stroke-width="2" marker-end="url(#${ADN}-fl-jaune)"/>
      <line x1="782" y1="400" x2="782" y2="120" stroke="${JAUNE}" stroke-width="2" marker-end="url(#${ADN}-fl-jaune)"/>
      <rect x="626" y="340" width="146" height="84" rx="10" fill="none" stroke="${VERT}" stroke-width="2" stroke-dasharray="6 4"/>
      ${craie(780, 470, 'nucléotide', { c: VERT, a: 'end', t: 20 })}
      ${craie(470, 478, 'A=T : 2 liaisons H', { t: 18 })}
      ${craie(470, 506, 'G≡C : 3 liaisons H', { t: 18 })}` },
  ],
  annotations: [
    { id: 'a1', x: 300, y: 50, width: 120, height: 470, label: 'Double hélice', color: '#a5b4fc',
      description: "L'ADN est formé de deux brins de nucléotides enroulés en double hélice autour d'un même axe. Les bases sont tournées vers l'intérieur, comme les barreaux d'une échelle tordue." },
    { id: 'a2', x: 470, y: 80, width: 300, height: 360, label: 'Complémentarité des bases', color: JAUNE,
      description: "En face d'une adénine il y a toujours une thymine (deux liaisons hydrogène), en face d'une guanine toujours une cytosine (trois liaisons hydrogène). Les deux brins sont antiparallèles : l'un va de 5′ vers 3′, l'autre de 3′ vers 5′." },
    { id: 'a3', x: 626, y: 340, width: 146, height: 84, label: 'Nucléotide', color: VERT,
      description: "Un nucléotide = un groupement phosphate, un sucre à cinq carbones (le désoxyribose) et une base azotée : A, T, G ou C." },
    { id: 'a4', x: 40, y: 40, width: 180, height: 380, label: 'Localisation', color: MUTED,
      description: "L'ADN se trouve dans le noyau ; au moment de la division il se condense en chromosomes visibles au microscope." },
  ],
  highlights: [
    { id: 'h_helice', cx: 360, cy: 285, radius: 120, label: 'Double hélice' },
    { id: 'h_complementarite', cx: 620, cy: 260, radius: 140, label: 'Complémentarité' },
    { id: 'h_nucleotide', cx: 700, cy: 382, radius: 70, label: 'Nucléotide' },
  ],
};

// ═══════════════════════════════════════════════════════════════
// Mitose : quatre cellules peintes, chacune en train de faire sa phase (2n = 4)
// ═══════════════════════════════════════════════════════════════
const MIT = 'mit';
// les quatre chromosomes : deux paires d'homologues (rose d'origine maternelle, bleu d'origine paternelle), un long et un court
const MIT_CHR: { nom: 'rose' | 'bleu'; h: number }[] = [{ nom: 'rose', h: 38 }, { nom: 'bleu', h: 38 }, { nom: 'rose', h: 25 }, { nom: 'bleu', h: 25 }];
const MIT_Y = [140, 182, 220, 252];
const centrosome = (xs: number[], ys: number[], dur: number) =>
  `<circle cx="${xs[0]}" cy="${ys[0]}" r="12" fill="url(#${MIT}-centro)">${xs.length > 1 ? animer('cx', xs, dur) + animer('cy', ys, dur) : ''}</circle>`;
const ec = (h: number) => Math.max(3.2, h * 0.11) * 0.95;

/** Prophase : la chromatine (fins filaments) se condense en chromosomes ; les centrosomes gagnent les pôles. */
const prophase = (cx: number, cy: number) => {
  const fils = [0, 1, 2, 3, 4].map(i => {
    let d = `M${cx - 40} ${cy - 30 + i * 15}`;
    for (let k = 1; k <= 8; k++) d += ` Q${cx - 40 + k * 10 - 5} ${cy - 30 + i * 15 + (k % 2 ? -9 : 9)} ${cx - 40 + k * 10} ${cy - 30 + i * 15 + Math.sin(k + i) * 4}`;
    return `<path d="${d}" fill="none" stroke="#e9d5ff" stroke-width="1.6"/>`;
  }).join('');
  const pos: [number, number][] = [[cx - 22, cy - 14], [cx + 20, cy - 18], [cx - 16, cy + 22], [cx + 22, cy + 18]];
  return `${cellule(MIT, cx, cy, 92, 84)}
    <ellipse cx="${cx}" cy="${cy}" rx="56" ry="52" fill="url(#${MIT}-noyau)" stroke="#4c1d95" stroke-width="2.5" stroke-dasharray="14 0"><animate attributeName="opacity" values="0.95;0.95;0.3;0.3;0.95" dur="7s" repeatCount="indefinite"/></ellipse>
    <g><animate attributeName="opacity" values="1;1;0;0;1" dur="7s" repeatCount="indefinite"/>${fils}</g>
    <g opacity="0"><animate attributeName="opacity" values="0;0;1;1;0" dur="7s" repeatCount="indefinite"/>${MIT_CHR.map((c, i) => chromosomeX(MIT, c.nom, pos[i][0], pos[i][1], c.h)).join('')}</g>
    ${centrosome([cx - 6, cx - 6, cx - 80, cx - 80, cx - 6], [cy - 70, cy - 70, cy, cy, cy - 70], 7)}
    ${centrosome([cx + 6, cx + 6, cx + 80, cx + 80, cx + 6], [cy - 70, cy - 70, cy, cy, cy - 70], 7)}`;
};

/** Métaphase : les chromosomes alignés sur la plaque équatoriale, tirés de part et d'autre par le fuseau ; ils oscillent. */
const metaphase = (cx: number, cy: number) => {
  const jig = [0, 2, 0, -2];
  const fuseau = MIT_CHR.map((c, i) => {
    const e = ec(c.h), y = MIT_Y[i];
    return `<line x1="${cx - 80}" y1="${cy}" x2="${cx - e}" y2="${y}" stroke="#fef9c3" stroke-opacity="0.75" stroke-width="1.4">${animer('x2', jig.map(j => cx - e + j), 2)}</line>`
      + `<line x1="${cx + 80}" y1="${cy}" x2="${cx + e}" y2="${y}" stroke="#fef9c3" stroke-opacity="0.75" stroke-width="1.4">${animer('x2', jig.map(j => cx + e + j), 2)}</line>`;
  }).join('');
  return `${cellule(MIT, cx, cy, 92, 84)}
    <line x1="${cx}" y1="${cy - 70}" x2="${cx}" y2="${cy + 70}" stroke="${MUTED}" stroke-width="1.5" stroke-dasharray="5 5"/>
    ${fuseau}${centrosome([cx - 80], [cy], 1)}${centrosome([cx + 80], [cy], 1)}
    ${MIT_CHR.map((c, i) => chromosomeX(MIT, c.nom, cx, MIT_Y[i], c.h, { xs: [...jig, 0].map(j => cx + j), ys: [0, 0, 0, 0, 0].map(() => MIT_Y[i]), periode: 2 })).join('')}`;
};

/** Anaphase : les centromères se séparent, chaque chromatide est tirée vers son pôle, bras en arrière. */
const anaphase = (cx: number, cy: number) => {
  const kt = '0;0.15;0.8;1', dur = 4.5;
  let s = `${cellule(MIT, cx, cy, 92, 84)}${centrosome([cx - 80], [cy], 1)}${centrosome([cx + 80], [cy], 1)}`;
  MIT_CHR.forEach((c, i) => {
    const e = ec(c.h), y0 = MIT_Y[i], y1 = cy + (y0 - cy) * 0.55;
    for (const sens of [-1, 1]) {
      const x0 = cx + sens * e, x1 = cx + sens * 58;
      const xs = [x0, x0, x1, x1], ys = [y0, y0, y1, y1];
      s += `<line x1="${cx + sens * 80}" y1="${cy}" x2="${x0}" y2="${y0}" stroke="#fef9c3" stroke-opacity="0.75" stroke-width="1.4">${animer('x2', xs, dur, { fermer: false, keyTimes: kt })}${animer('y2', ys, dur, { fermer: false, keyTimes: kt })}</line>`;
      s += chromatide(MIT, c.nom, xs, ys, c.h, [0, 0, -sens, -sens], dur, { keyTimes: kt });
    }
  });
  return s;
};

/** Télophase : la cellule s'étrangle (cytocinèse), deux noyaux se reforment, chacun avec 4 chromosomes à une chromatide. */
const telophase = (cx: number, cy: number) => {
  const contour = (k: number) => {
    const H = (x: number) => 80 * Math.sqrt(Math.max(0, 1 - ((x - cx) / 98) ** 2)) * (1 - k * Math.exp(-(((x - cx) / 24) ** 2)));
    const xs = Array.from({ length: 33 }, (_, i) => cx - 98 + i * 196 / 32);
    return 'M' + xs.map(x => `${x.toFixed(1)} ${(cy - H(x)).toFixed(1)}`).join(' L') + ' L' + [...xs].reverse().map(x => `${x.toFixed(1)} ${(cy + H(x)).toFixed(1)}`).join(' L') + ' Z';
  };
  const ds = [0.15, 0.15, 0.85, 0.85].map(contour);
  const kt = '0;0.1;0.8;1', dur = 5;
  const fille = (nx: number) => `<ellipse cx="${nx}" cy="${cy}" rx="30" ry="32" fill="url(#${MIT}-noyau)" stroke="#4c1d95" stroke-width="2" opacity="0.2">${animer('opacity', [0.15, 0.15, 0.85, 0.85], dur, { fermer: false, keyTimes: kt })}</ellipse>
    <g>${animer('opacity', [1, 1, 0.45, 0.45], dur, { fermer: false, keyTimes: kt })}${MIT_CHR.map((c, i) => chromatide(MIT, c.nom, [nx - 12 + (i % 2) * 24], [cy - 10 + Math.floor(i / 2) * 22], c.h * 0.8, [0], 1)).join('')}</g>`;
  return `<ellipse cx="${cx + 5}" cy="${cy + 78}" rx="86" ry="10" fill="url(#${MIT}-ombre)"/>
    <path d="${ds[0]}" fill="url(#${MIT}-cyto)" stroke="#f472b6" stroke-width="2.5">${animer('d', ds, dur, { fermer: false, keyTimes: kt })}</path>
    ${fille(cx - 46)}${fille(cx + 46)}`;
};

/** Une petite cellule (mère ou fille) avec ses 4 chromosomes, pour le bilan 2n = 4 → 2 × (2n = 4). */
const petiteCellule = (x: number, y: number, deuxChromatides: boolean) => `${cellule(MIT, x, y, 46, 40)}
  <ellipse cx="${x}" cy="${y}" rx="28" ry="25" fill="url(#${MIT}-noyau)" stroke="#4c1d95" stroke-width="1.5" opacity="0.6"/>
  ${MIT_CHR.map((c, i) => {
    const px = x - 12 + (i % 2) * 24, py = y - 9 + Math.floor(i / 2) * 19, h = c.h * 0.5;
    return deuxChromatides ? chromosomeX(MIT, c.nom, px, py, h) : chromatide(MIT, c.nom, [px], [py], h, [0], 1);
  }).join('')}`;

export const svt_mitose: ScientificSchema = {
  id: 'svt_mitose',
  title: 'La Mitose — Division cellulaire conservatrice',
  subject: 'svt',
  keywords: ['mitose', 'division', 'prophase', 'métaphase', 'anaphase', 'télophase', 'chromosome', 'انقسام غير مباشر',
    'chromatide', 'centromère', 'fuseau', 'plaque équatoriale', 'cytocinèse', 'cellules filles'],
  category: 'process',
  viewBox: '0 0 900 500',
  layers: [
    { id: 'prophase', label: 'Prophase', delay: 0, svgContent: `${defsPeinture(MIT)}${defsCellule(MIT)}${marqueurs(MIT)}
      <defs>${defsChromosome(MIT, 'rose', '#f472b6')}${defsChromosome(MIT, 'bleu', '#60a5fa')}</defs>
      ${prophase(120, 200)}${craie(120, 322, 'prophase', { c: '#fca5a5', a: 'middle' })}` },
    { id: 'metaphase', label: 'Métaphase', delay: 500, svgContent: `
      ${metaphase(340, 200)}${craie(340, 322, 'métaphase', { c: VERT, a: 'middle' })}` },
    { id: 'anaphase', label: 'Anaphase', delay: 1000, svgContent: `
      ${anaphase(560, 200)}${craie(560, 322, 'anaphase', { c: JAUNE, a: 'middle' })}` },
    { id: 'telophase', label: 'Télophase', delay: 1500, svgContent: `
      ${telophase(780, 200)}${craie(780, 322, 'télophase', { c: '#c4b5fd', a: 'middle' })}` },
    { id: 'arrows', label: 'Flèches', delay: 1800, svgContent: `
      ${[[178, 282], [398, 502], [618, 722]].map(([a, b]) => `<line x1="${a}" y1="316" x2="${b}" y2="316" stroke="${MUTED}" stroke-width="2" marker-end="url(#${MIT}-fl)"/>`).join('')}` },
    { id: 'bilan', label: 'Bilan', delay: 2100, svgContent: `
      ${petiteCellule(330, 420, true)}
      <line x1="392" y1="420" x2="500" y2="420" stroke="${INK}" stroke-width="3" marker-end="url(#${MIT}-fl)"/>
      ${petiteCellule(560, 420, false)}${petiteCellule(670, 420, false)}
      ${craie(270, 414, 'cellule mère', { a: 'end', t: 19 })}${craie(270, 442, '2n = 4', { c: JAUNE, a: 'end', t: 19 })}
      ${craie(730, 414, 'cellules filles', { t: 19 })}${craie(730, 442, '2n = 4', { c: JAUNE, t: 19 })}` },
  ],
  annotations: [
    { id: 'a1', x: 28, y: 116, width: 184, height: 214, label: 'Prophase', color: '#fca5a5',
      description: "La chromatine se condense : chaque chromosome, déjà formé de deux chromatides, devient visible. L'enveloppe du noyau disparaît et le fuseau se forme entre les deux pôles." },
    { id: 'a2', x: 248, y: 116, width: 184, height: 214, label: 'Métaphase', color: VERT,
      description: "Les chromosomes s'alignent sur la plaque équatoriale, leurs deux chromatides tournées vers les deux pôles." },
    { id: 'a3', x: 468, y: 116, width: 184, height: 214, label: 'Anaphase', color: JAUNE,
      description: "Les centromères se divisent : les chromatides sœurs se séparent et migrent vers les pôles opposés. Chaque pôle reçoit un lot identique." },
    { id: 'a4', x: 682, y: 116, width: 196, height: 214, label: 'Télophase', color: '#c4b5fd',
      description: "Les chromosomes se décondensent, deux noyaux se reforment, et le cytoplasme se divise (cytocinèse)." },
    { id: 'a5', x: 200, y: 370, width: 560, height: 100, label: 'Bilan', color: INK,
      description: "Une cellule mère à 2n chromosomes donne deux cellules filles à 2n chromosomes, identiques entre elles et à la cellule mère : la mitose conserve l'information génétique. Elle sert à la croissance, au renouvellement des cellules et à la cicatrisation." },
  ],
  highlights: [
    { id: 'h_prophase', cx: 120, cy: 200, radius: 100, label: 'Prophase' },
    { id: 'h_metaphase', cx: 340, cy: 200, radius: 100, label: 'Métaphase' },
    { id: 'h_anaphase', cx: 560, cy: 200, radius: 100, label: 'Anaphase' },
    { id: 'h_telophase', cx: 780, cy: 200, radius: 105, label: 'Télophase' },
  ],
};

// ═══════════════════════════════════════════════════════════════
// Transcription et traduction : l'ARN polymérase glisse sur l'ADN, l'ARNm sort par un pore, le ribosome lit les codons
// ═══════════════════════════════════════════════════════════════
const TT = 'tt';
const TT_DUR = 10;
const TT_N = 41; // une image tous les quarts de seconde
const ttTemps = Array.from({ length: TT_N }, (_, i) => i * TT_DUR / (TT_N - 1));
const lisse = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const sur = (f: (t: number) => number) => ttTemps.map(t => f(t).toFixed(1));
const anim = (attr: string, f: (t: number) => number) => animer(attr, sur(f), TT_DUR, { fermer: false });

// — transcription : l'ADN du gène, la polymérase qui avance, l'ARNm qui s'allonge derrière elle —
const TT_ADN = 'TACCGACTTTACCGGATTC';
const TT_Y = 214;
const polX = (t: number) => 104 + 210 * lisse(t, 0, 9);
const adnGene = () => {
  let s = `<line x1="64" y1="${TT_Y - 11}" x2="356" y2="${TT_Y - 11}" stroke="#4338ca" stroke-width="5"/><line x1="64" y1="${TT_Y + 11}" x2="356" y2="${TT_Y + 11}" stroke="#4338ca" stroke-width="5"/>`;
  for (let i = 0; i < TT_ADN.length; i++) {
    const x = 72 + i * 15.5, b = TT_ADN[i], c = COMPL[b];
    s += `<line x1="${x}" y1="${TT_Y - 9}" x2="${x}" y2="${TT_Y}" stroke="${BASE_COULEUR[c]}" stroke-width="5"/><line x1="${x}" y1="${TT_Y}" x2="${x}" y2="${TT_Y + 9}" stroke="${BASE_COULEUR[b]}" stroke-width="5"/>`;
  }
  return s;
};
/** L'ARNm en cours de synthèse : de son extrémité 5′ libre jusqu'à la polymérase (30 points par image). */
const arnmCroissant = () => {
  const ds = ttTemps.map(t => {
    const x3 = polX(t), L = Math.max(2, x3 - 100);
    const pts = Array.from({ length: 30 }, (_, i) => {
      const u = L * (1 - i / 29); // u = distance à la polymérase, de l'extrémité 5′ (i = 0) à la polymérase (i = 29)
      return `${(x3 - 6 - u * 0.8).toFixed(1)} ${(TT_Y - 26 - u * 0.42 - 7 * Math.sin(u / 22)).toFixed(1)}`;
    });
    return 'M' + pts.join(' L');
  });
  const a = animer('d', ds, TT_DUR, { fermer: false });
  const bases = ['A', 'U', 'G', 'C'].map((b, k) => `<path d="${ds[0]}" fill="none" stroke="${BASE_COULEUR[b]}" stroke-width="6" stroke-dasharray="1 31" stroke-dashoffset="${-k * 8}">${a}</path>`).join('');
  return `<path d="${ds[0]}" fill="none" stroke="#ea580c" stroke-width="5">${a}</path>${bases}`;
};

// — traduction : ARNm AUG GCU AAA UGG UAA → Met-Ala-Lys-Trp, puis le codon stop —
const TT_CODONS = ['AUG', 'GCU', 'AAA', 'UGG', 'UAA'];
// couleurs des perles du lexique génétique (lexique-genetique.js, AA) : Met rouge, Ala bleu ciel, Lys framboise, Trp lime
const TT_AA: [string, string, string][] = [['Met', '#ef4444', 'UAC'], ['Ala', '#0ea5e9', 'CGA'], ['Lys', '#e11d48', 'UUU'], ['Trp', '#84cc16', 'ACC']];
const TT_ARNM_Y = 336;
const codonX = (j: number) => 504 + 48 * j; // centre du codon j
// avancée du ribosome : un codon à chaque translocation (t = 2, 4, 6 s)
const pas = (t: number) => lisse(t, 2, 2.5) + lisse(t, 4, 4.5) + lisse(t, 6, 6.5);
const riboX = (t: number) => 528 + 48 * pas(t);
const TT_LIE = TT_ARNM_Y - 14; // bas de l'ARNt : son anticodon touche le codon
const arriveeArnt = (j: number) => (j === 0 ? -1 : 2 * (j - 1) + 0.6);
const departArnt = (j: number) => (j < 3 ? 2 * (j + 1) + 0.5 : 8.6);
const arntY = (j: number) => (t: number) => {
  if (j > 0 && t < arriveeArnt(j) + 0.8) return 175 + (TT_LIE - 175) * lisse(t, arriveeArnt(j), arriveeArnt(j) + 0.8);
  return TT_LIE - 90 * lisse(t, departArnt(j), departArnt(j) + 0.7);
};
const arntOp = (j: number) => (t: number) => (j > 0 ? lisse(t, arriveeArnt(j), arriveeArnt(j) + 0.5) : 1) * (1 - lisse(t, departArnt(j), departArnt(j) + 0.7));
/**
 * La silhouette de l'ARNt du lexique (lexique-genetique.js, `arnt`) : pas de trèfle (hors programme) — une tige fine en
 * haut qui porte l'acide aminé, une base large en bas qui porte l'anticodon. (x, yb) = milieu du bas de l'anticodon.
 */
const formeArnt = (x: number, yb: number) => {
  const w = 56, h = 46, yt = yb - h - 26, ye = yb - h + 4, yl = yb - 16, r = 6, f = (v: number) => v.toFixed(1);
  return `M${x - 5} ${f(yt + 3)} Q${x - 5} ${f(yt)} ${x} ${f(yt)} Q${x + 5} ${f(yt)} ${x + 5} ${f(yt + 3)} L${x + 5} ${f(ye - 12)} C${x + 5} ${f(ye)} ${x + w / 2} ${f(ye - 4)} ${x + w / 2} ${f(ye + 12)} L${x + w / 2} ${f(yl - r)} Q${x + w / 2} ${f(yl)} ${x + w / 2 - r} ${f(yl)} L${x - w / 2 + r} ${f(yl)} Q${x - w / 2} ${f(yl)} ${x - w / 2} ${f(yl - r)} L${x - w / 2} ${f(ye + 12)} C${x - w / 2} ${f(ye - 4)} ${x - 5} ${f(ye)} ${x - 5} ${f(ye - 12)} Z`;
};
/** Un ARNt peint, son anticodon en bas, son acide aminé en haut tant qu'il ne l'a pas donné à la chaîne. */
const arnt = (j: number) => {
  const x = codonX(j), fy = arntY(j), anti = TT_AA[j][2];
  const Y = (dy: number) => anim('y', t => fy(t) + dy), CY = (dy: number) => anim('cy', t => fy(t) + dy);
  const y0 = fy(0);
  const donne = j === 0 ? 0 : 2 * j; // l'acide aminé passe à la chaîne pendant la translocation
  return `<g opacity="${arntOp(j)(0).toFixed(2)}">${anim('opacity', arntOp(j))}
    <path d="${formeArnt(x, y0)}" fill="url(#${TT}-arnt)" stroke="#1e4608" stroke-width="1.2">${animer('d', ttTemps.map(t => formeArnt(x, fy(t))), TT_DUR, { fermer: false })}</path>
    ${[...anti].map((b, k) => `<rect x="${x - 21.5 + k * 16}" y="${y0 - 18}" width="11" height="18" rx="2" fill="${BASE_COULEUR[b]}">${Y(-18)}</rect>`).join('')}
    <circle cx="${x}" cy="${y0 - 82}" r="11" fill="url(#${TT}-aa-${j})" opacity="${j === 0 ? 0 : 1}">${CY(-82)}${anim('opacity', t => (j === 0 || t >= donne ? 0 : 1))}</circle>
  </g>`;
};
/** La chaîne d'acides aminés qui s'allonge au-dessus du ribosome, puis la protéine libérée au codon stop. */
const chaine = () => TT_AA.map((_, i) => {
  const entre = i === 0 ? 0 : 2 * i;
  const X = (t: number) => codonX(0) + 48 * pas(t) - 22 * Math.max(0, pas(t) - i) - 30 * lisse(t, 9, 9.8);
  const Yc = (t: number) => TT_LIE - 82 - 16 * Math.max(0, pas(t) - i) - 60 * lisse(t, 9, 9.8);
  const op = (t: number) => (t >= entre ? 1 : 0) * (1 - lisse(t, 9.3, 9.9));
  return `<circle cx="${X(0).toFixed(1)}" cy="${Yc(0).toFixed(1)}" r="11" fill="url(#${TT}-aa-${i})" opacity="${op(0)}">${anim('cx', X)}${anim('cy', Yc)}${anim('opacity', op)}</circle>`;
}).join('');
const arnmTraduit = () => {
  let s = `<path d="M384 268 Q424 270 432 304 Q440 ${TT_ARNM_Y} 474 ${TT_ARNM_Y} L800 ${TT_ARNM_Y}" fill="none" stroke="#ea580c" stroke-width="6"/>`;
  TT_CODONS.forEach((cod, j) => [...cod].forEach((b, k) => {
    const x = codonX(j) - 16 + k * 16;
    s += `<rect x="${x - 4}" y="${TT_ARNM_Y - 14}" width="8" height="12" rx="1.5" fill="${BASE_COULEUR[b]}"/>`
      + `<text x="${x}" y="${TT_ARNM_Y + 52}" text-anchor="middle" font-size="16" font-weight="700" fill="${BASE_COULEUR[b]}" font-family="system-ui">${b}</text>`;
  }));
  return s;
};

export const svt_transcription_traduction: ScientificSchema = {
  id: 'svt_transcription_traduction',
  title: 'Expression génétique — Transcription et Traduction',
  subject: 'svt',
  keywords: ['transcription', 'traduction', 'arnm', 'protéine', 'ribosome', 'codon', 'code génétique', 'codon initiateur', 'codon stop', 'acide aminé', 'استنساخ', 'ترجمة', 'expression',
    'ARN polymérase', 'ARNt', 'anticodon', 'pore nucléaire'],
  category: 'process',
  viewBox: '0 0 850 550',
  layers: [
    { id: 'cellule', label: 'Cellule', delay: 0, svgContent: `${defsPeinture(TT)}${defsCellule(TT)}${marqueurs(TT)}
      <defs><linearGradient id="${TT}-arnt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3f8f12"/><stop offset="0.38" stop-color="#b6f24a"/><stop offset="0.62" stop-color="#84cc16"/><stop offset="1" stop-color="#2f6f0e"/></linearGradient>
      ${TT_AA.map(([, c], i) => defsPerle(TT, String(i), c)).join('')}</defs>
      <radialGradient id="${TT}-cyto2" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#f9a8d4" stop-opacity="0.16"/><stop offset="0.8" stop-color="#db2777" stop-opacity="0.2"/><stop offset="1" stop-color="#9d174d" stop-opacity="0.45"/></radialGradient>
      <ellipse cx="430" cy="${282 + 236}" rx="360" ry="16" fill="url(#${TT}-ombre)"/>
      <ellipse cx="425" cy="282" rx="404" ry="246" fill="url(#${TT}-cyto2)" stroke="#f472b6" stroke-width="3"><animate attributeName="rx" values="404;400;404" dur="7s" repeatCount="indefinite"/></ellipse>
      <ellipse cx="215" cy="252" rx="176" ry="166" fill="url(#${TT}-noyau)" fill-opacity="0.3" stroke="#a78bfa" stroke-width="3"/>
      ${[0.2, 0.9, 1.6, 2.4, 3.3, 4.2, 5.0, 5.7].map(a => `<circle cx="${(215 + 176 * Math.cos(a)).toFixed(1)}" cy="${(252 + 166 * Math.sin(a)).toFixed(1)}" r="4" fill="#f5f3ff"/>`).join('')}
      <circle cx="390" cy="268" r="6" fill="#f5f3ff"/>
      ${craie(215, 404, 'noyau', { c: '#ddd6fe', a: 'middle' })}${craie(640, 500, 'cytoplasme', { c: '#fbcfe8', a: 'middle' })}` },
    { id: 'transcription', label: 'Transcription', delay: 500, svgContent: `
      ${craie(215, 122, 'transcription', { c: VERT, a: 'middle', t: 23 })}
      ${adnGene()}${arnmCroissant()}
      ${polymerase(TT, ttTemps.map(t => polX(t)).filter((_, i) => i % 4 === 0), TT_Y, TT_DUR, { rx: 30, ry: 24 })}
      ${craie(318, 254, 'ADN', { c: '#a5b4fc', t: 20 })}
      ${craie(180, 262, 'ARN polymérase', { c: '#5eead4', a: 'middle', t: 19 })}
      ${craie(58, 150, 'ARNm', { c: '#fdba74', t: 20 })}` },
    { id: 'traduction', label: 'Traduction', delay: 1100, svgContent: `
      ${craie(640, 122, 'traduction', { c: JAUNE, a: 'middle', t: 23 })}
      ${arnmTraduit()}
      ${ribosomePeint(TT, sur(riboX).map(Number), TT_ARNM_Y, TT_DUR, { s: 1.25 })}
      ${[0, 1, 2, 3].map(arnt).join('')}${chaine()}
      ${craie(404, 250, 'pore', { c: '#ddd6fe', t: 17 })}
      ${craie(800, 324, 'ARNm', { c: '#fdba74', a: 'end', t: 19 })}
      ${craie(780, 214, 'ARNt', { c: VERT, a: 'end', t: 20 })}
      ${craie(462, 176, 'protéine', { c: '#fca5a5', a: 'end', t: 20 })}
      <rect x="478" y="370" width="52" height="30" rx="6" fill="none" stroke="${JAUNE}" stroke-width="1.6" stroke-dasharray="4 3"/>
      ${craie(504, 422, 'codon', { c: JAUNE, a: 'middle', t: 18 })}
      ${craie(696, 422, 'stop', { c: MAGMA, a: 'middle', t: 18 })}
      ${craie(610, 452, 'ribosome', { c: '#5eead4', a: 'middle', t: 20 })}` },
  ],
  annotations: [
    { id: 'a1', x: 50, y: 160, width: 320, height: 90, label: 'Transcription', color: VERT,
      description: "Dans le noyau, l'ARN polymérase ouvre l'ADN et copie un brin du gène en ARN messager, en suivant la complémentarité : A en face de T, U en face de A, G en face de C, C en face de G. L'ARNm s'allonge de 5′ vers 3′." },
    { id: 'a2', x: 470, y: 250, width: 330, height: 130, label: 'Traduction', color: JAUNE,
      description: "Dans le cytoplasme, le ribosome lit l'ARNm codon par codon (trois bases). Chaque ARNt apporte l'acide aminé qui correspond au codon grâce à son anticodon : AUG donne la méthionine, puis GCU l'alanine, AAA la lysine, UGG le tryptophane. Au codon stop UAA, la protéine est libérée." },
    { id: 'a3', x: 474, y: 366, width: 60, height: 64, label: 'Codon', color: JAUNE,
      description: "Un codon = trois nucléotides de l'ARNm = un acide aminé. Le code génétique est universel, redondant et sans chevauchement ; AUG est le codon initiateur, UAA, UAG et UGA sont les codons stop." },
    { id: 'a4', x: 370, y: 240, width: 70, height: 60, label: 'Pore nucléaire', color: '#ddd6fe',
      description: "L'ARNm quitte le noyau par un pore de l'enveloppe nucléaire pour rejoindre les ribosomes du cytoplasme." },
  ],
  highlights: [
    { id: 'h_transcription', cx: 215, cy: 214, radius: 110, label: 'Transcription' },
    { id: 'h_traduction', cx: 600, cy: 300, radius: 120, label: 'Traduction' },
    { id: 'h_codon', cx: 504, cy: 386, radius: 40, label: 'Codon' },
  ],
};
