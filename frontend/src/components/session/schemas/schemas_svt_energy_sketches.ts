import type { ScientificSchema } from './types';
import { BAC_PENCIL, BAC_PENCIL_FONT } from './pencilPalette';
import {
  anime, billeSvt, brasSvt, carteAtp, chrono, coureur, defsPeinture, defsSvt, echantillons, eclatSvt,
  muscleGrenouille, myofibrilleSvt, myographeSvt, o2Svt, piSvt, reservoir, solQuiDefile, tensionMuscle,
} from './peintureSvg';

// Croquis sobres conçus pour le Live Board : fond transparent, traits clairs
// et peu de couleurs. Le viewer ajoute la légère irrégularité du crayon et
// révèle les couches dans l'ordre où un professeur les tracerait.
const INK = BAC_PENCIL.ink;
const MUTED = BAC_PENCIL.muted;
const ATP = BAC_PENCIL.control;
const OXYGEN = BAC_PENCIL.observed;
const PRODUCT = BAC_PENCIL.positive;
const ALERT = BAC_PENCIL.alert;
const FONT = BAC_PENCIL_FONT;
const PENCIL_DEFS = `
  <defs>
    <marker id="pencilArrow" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
      <path d="M0,0 L9,3.5 L0,7" fill="none" stroke="${INK}" stroke-width="1.4"/>
    </marker>
    <marker id="oxygenArrow" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
      <path d="M0,0 L9,3.5 L0,7" fill="none" stroke="${OXYGEN}" stroke-width="1.4"/>
    </marker>
  </defs>`;

export const SVT_CROQUIS_CELLULE_MITOCHONDRIE: ScientificSchema = {
  id: 'svt_croquis_cellule_mitochondrie',
  title: 'Croquis au crayon — De la cellule à la mitochondrie',
  subject: 'svt',
  keywords: ['cellule', 'mitochondrie', 'cellule mitochondrie', 'localisation mitochondrie', 'zoom mitochondrie', 'consommation matière organique', 'خلية', 'ميتوكندريا'],
  metadata: {
    courseId: 'svt_ch1_energy',
    chapter: 'Consommation de la matière organique et libération de l\'énergie',
    lesson: 'Libération de l\'énergie emmagasinée dans la matière organique',
    visualStyle: 'pencil',
    resourceRole: 'teacher_sketch',
    learningObjectives: ['Localiser la mitochondrie dans une cellule eucaryote', 'Relier respiration cellulaire et mitochondrie'],
    llmIntents: ['dessiner une cellule avec ses mitochondries', 'faire un zoom cellule-mitochondrie', 'introduire le lieu de la respiration', 'montrer une membrane interne continue formant les crêtes'],
    drawingSteps: ['Tracer la cellule et le noyau', 'Ajouter quelques mitochondries', 'Agrandir une mitochondrie et la relier par une flèche', 'Tracer la membrane interne en un seul trait continu puis former ses replis'],
  },
  category: 'structure',
  viewBox: '0 0 900 520',
  layers: [
    { id: 'cellule', label: 'Cellule', delay: 0, svgContent: `
      ${PENCIL_DEFS}
      <path d="M80 260 C75 120 210 65 350 105 C455 135 470 305 385 385 C275 485 95 420 80 260Z" fill="none" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="245" cy="255" rx="74" ry="62" fill="none" stroke="${MUTED}" stroke-width="3"/>
      <text x="245" y="260" text-anchor="middle" font-size="20" fill="${MUTED}" font-family="${FONT}">Noyau</text>
      <g fill="none" stroke="${ATP}" stroke-width="3">
        <ellipse cx="150" cy="185" rx="34" ry="17" transform="rotate(-18 150 185)"/>
        <path d="M122 186 Q138 169 151 185 T179 184"/>
        <ellipse cx="338" cy="190" rx="34" ry="17" transform="rotate(18 338 190)"/>
        <path d="M310 190 Q325 174 340 190 T366 190"/>
        <ellipse cx="330" cy="330" rx="34" ry="17" transform="rotate(-12 330 330)"/>
        <path d="M302 330 Q317 314 332 330 T358 330"/>
      </g>
      <text x="225" y="455" text-anchor="middle" font-size="22" fill="${INK}" font-family="${FONT}">Cellule eucaryote</text>` },
    { id: 'zoom', label: 'Zoom', delay: 650, svgContent: `
      <path d="M374 190 C470 150 505 135 550 145" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <g transform="rotate(-7 705 250)">
        <ellipse cx="705" cy="250" rx="145" ry="92" fill="none" stroke="${INK}" stroke-width="4"/>
        <path d="M584 253 C588 208 620 180 663 166 C677 162 691 159 705 160 C715 161 720 168 716 177 C710 191 692 198 685 211 C679 222 688 233 700 228 C716 222 724 201 738 189 C750 178 767 180 777 191 C790 204 783 218 770 229 C757 241 742 250 742 264 C742 277 754 284 766 277 C783 268 792 246 807 240 C823 233 839 245 842 262 C848 293 813 316 771 325 C759 328 749 322 749 311 C750 296 763 284 761 270 C760 258 749 253 739 259 C724 268 720 291 709 305 C699 318 683 324 670 319 C656 314 652 303 657 291 C663 277 674 267 674 255 C673 243 663 238 653 244 C638 253 633 274 622 286 C611 298 596 295 588 284 C584 276 582 265 584 253Z" transform="translate(70.5 25) scale(.9)" fill="none" stroke="${MUTED}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <text x="705" y="392" text-anchor="middle" font-size="24" fill="${ATP}" font-family="${FONT}">Mitochondrie</text>
      <text x="705" y="425" text-anchor="middle" font-size="17" fill="${INK}" font-family="${FONT}">siège de la respiration</text>` },
  ],
  annotations: [
    { id: 'cell', x: 65, y: 80, width: 400, height: 380, label: 'Cellule eucaryote', description: 'La respiration concerne les cellules animales, végétales et de nombreux micro-organismes.', color: MUTED },
    { id: 'mito', x: 555, y: 145, width: 300, height: 285, label: 'Mitochondrie', description: 'Organite compartimenté où se déroulent l’oxydation du pyruvate, le cycle de Krebs et la phosphorylation oxydative.', color: ATP },
  ],
  highlights: [
    { id: 'mitochondrie', cx: 705, cy: 250, radius: 155, label: 'Mitochondrie' },
  ],
};

export const SVT_CROQUIS_CELLULE_CHLOROPLASTES: ScientificSchema = {
  id: 'svt_croquis_cellule_chloroplastes',
  title: 'Croquis au crayon — Cellule végétale éclairée',
  subject: 'svt',
  keywords: ['cellule végétale', 'chloroplaste', 'chloroplastes', 'lumière', 'photosynthèse', 'production matière organique', 'خلية نباتية', 'بلاستيدة خضراء'],
  metadata: {
    courseId: 'svt_ch1_energy',
    chapter: 'Consommation de la matière organique et libération de l\'énergie',
    lesson: 'Libération de l\'énergie emmagasinée dans la matière organique',
    visualStyle: 'pencil',
    resourceRole: 'teacher_sketch',
    learningObjectives: ['Localiser les chloroplastes dans une cellule végétale', 'Relier lumière, chloroplastes et production de matière organique'],
    llmIntents: ['dessiner une cellule végétale éclairée', 'montrer les chloroplastes sans surcharger le croquis', 'relier lumière et photosynthèse'],
    drawingSteps: ['Tracer la paroi et la membrane', 'Placer la grande vacuole et le noyau', 'Ajouter quelques chloroplastes et mitochondries', 'Faire arriver la lumière sur les chloroplastes'],
  },
  category: 'structure',
  viewBox: '0 0 900 520',
  layers: [
    { id: 'cellule', label: 'Cellule végétale', delay: 0, svgContent: `
      ${PENCIL_DEFS}
      <path d="M250 72 Q450 35 650 72 Q718 245 650 448 Q450 485 250 448 Q182 245 250 72Z" fill="#efffdc" fill-opacity="0.32" stroke="#4d7c0f" stroke-width="7" stroke-linejoin="round"/>
      <path d="M265 87 Q450 53 635 87 Q695 245 635 433 Q450 467 265 433 Q205 245 265 87Z" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    ` },
    { id: 'organites', label: 'Organites essentiels', delay: 500, svgContent: `
      <path d="M355 125 Q505 82 585 160 Q625 250 580 365 Q490 435 355 382 Q305 255 355 125Z" fill="#bde9f4" fill-opacity="0.52" stroke="#37839a" stroke-width="3"/>
      <circle cx="290" cy="335" r="42" fill="#f5d0a9" fill-opacity="0.62" stroke="#92400e" stroke-width="3"/>
      <circle cx="290" cy="335" r="13" fill="none" stroke="#92400e" stroke-width="2"/>
      <g fill="none" stroke="#c2410c" stroke-width="3">
        <ellipse cx="610" cy="135" rx="28" ry="15" transform="rotate(20 610 135)"/>
        <path d="M590 137 Q603 121 615 137 T633 137"/>
        <ellipse cx="300" cy="145" rx="28" ry="15" transform="rotate(-18 300 145)"/>
        <path d="M279 146 Q292 130 305 146 T325 146"/>
      </g>
    ` },
    { id: 'chloroplastes', label: 'Chloroplastes et lumière', delay: 900, svgContent: `
      <g fill="#77d65b" fill-opacity="0.7" stroke="#15803d" stroke-width="4">
        <ellipse cx="275" cy="225" rx="39" ry="22" transform="rotate(-16 275 225)"/>
        <ellipse cx="620" cy="225" rx="39" ry="22" transform="rotate(14 620 225)"/>
        <ellipse cx="610" cy="350" rx="39" ry="22" transform="rotate(-12 610 350)"/>
        <ellipse cx="365" cy="420" rx="39" ry="22" transform="rotate(8 365 420)"/>
      </g>
      <g stroke="#166534" stroke-width="2.5">
        <path d="M249 225 L301 225 M255 216 L295 216 M255 234 L295 234"/>
        <path d="M594 225 L646 225 M600 216 L640 216 M600 234 L640 234"/>
        <path d="M584 350 L636 350 M590 341 L630 341 M590 359 L630 359"/>
        <path d="M339 420 L391 420 M345 411 L385 411 M345 429 L385 429"/>
      </g>
      <circle cx="104" cy="82" r="35" fill="#facc15" fill-opacity="0.24" stroke="#fbbf24" stroke-width="4"/>
      <g stroke="#fbbf24" stroke-width="5" stroke-linecap="round">
        <line x1="104" y1="24" x2="104" y2="4"/><line x1="54" y1="44" x2="38" y2="29"/><line x1="45" y1="91" x2="22" y2="94"/>
        <line x1="148" y1="42" x2="164" y2="25"/>
      </g>
      <g fill="none" stroke="#fbbf24" stroke-width="5" stroke-linecap="round" marker-end="url(#pencilArrow)">
        <path d="M137 103 Q175 135 225 194"/>
        <path d="M147 82 Q260 90 574 202"/>
      </g>
    ` },
    { id: 'legendes', label: 'Légendes', delay: 1250, svgContent: `
      <text x="104" y="148" text-anchor="middle" font-size="21" fill="#fbbf24" font-family="${FONT}">Lumière</text>

      <path d="M650 135 L705 112" fill="none" stroke="#c2410c" stroke-width="2.5"/>
      <text x="716" y="116" font-size="20" fill="#c2410c" font-family="${FONT}">Mitochondrie</text>

      <path d="M656 225 L705 205" fill="none" stroke="#15803d" stroke-width="2.5"/>
      <text x="716" y="209" font-size="20" fill="#15803d" font-family="${FONT}">Chloroplastes</text>

      <path d="M580 300 L705 292" fill="none" stroke="#37839a" stroke-width="2.5"/>
      <text x="716" y="298" font-size="20" fill="#37839a" font-family="${FONT}">Vacuole</text>

      <path d="M250 335 L172 354" fill="none" stroke="#92400e" stroke-width="2.5"/>
      <text x="160" y="360" text-anchor="end" font-size="20" fill="#92400e" font-family="${FONT}">Noyau</text>
    ` },
  ],
  annotations: [
    { id: 'chloroplastes', x: 235, y: 195, width: 425, height: 250, label: 'Chloroplastes', description: 'Organites chlorophylliens qui captent l’énergie lumineuse et réalisent la photosynthèse.', color: '#15803d' },
    { id: 'vacuole', x: 330, y: 105, width: 280, height: 310, label: 'Vacuole', description: 'Grande cavité caractéristique de la cellule végétale.', color: '#37839a' },
    { id: 'noyau', x: 245, y: 290, width: 90, height: 90, label: 'Noyau', description: 'Organite contenant l’information génétique.', color: '#92400e' },
    { id: 'mitochondries', x: 270, y: 110, width: 375, height: 65, label: 'Mitochondries', description: 'Organites de la respiration cellulaire.', color: '#c2410c' },
  ],
  highlights: [
    { id: 'chloroplastes', cx: 620, cy: 225, radius: 62, label: 'Chloroplastes' },
  ],
};

export const SVT_CROQUIS_ATP_ADP: ScientificSchema = {
  id: 'svt_croquis_atp_adp',
  title: 'Croquis au crayon — Cycle ATP–ADP',
  subject: 'svt',
  keywords: ['ATP', 'ADP', 'cycle ATP ADP', 'hydrolyse ATP', 'phosphorylation ADP', 'couplage énergétique', 'monnaie énergétique', 'طاقة', 'أدينوزين ثلاثي الفوسفات'],
  metadata: {
    courseId: 'svt_ch1_energy',
    chapter: 'Consommation de la matière organique et libération de l\'énergie',
    lesson: 'Libération de l\'énergie emmagasinée dans la matière organique',
    visualStyle: 'pencil',
    resourceRole: 'teacher_sketch',
    learningObjectives: ['Expliquer l’hydrolyse et la régénération de l’ATP', 'Relier voies cataboliques et activités cellulaires'],
    llmIntents: ['dessiner le cycle ATP-ADP', 'expliquer le couplage énergétique', 'montrer comment ATP est consommé puis régénéré'],
    drawingSteps: ['Écrire ATP et ses trois phosphates', 'Tracer l’hydrolyse vers ADP + Pi', 'Tracer la phosphorylation en sens inverse', 'Relier libération et consommation d’énergie'],
  },
  category: 'cycle',
  viewBox: '0 0 900 520',
  layers: [
    { id: 'molecules', label: 'Molécules', delay: 0, svgContent: `
      ${PENCIL_DEFS}
      <text x="220" y="155" text-anchor="middle" font-size="36" font-weight="700" fill="${ATP}" font-family="${FONT}">ATP</text>
      <g fill="none" stroke="${ATP}" stroke-width="3">
        <circle cx="165" cy="220" r="25"/><circle cx="220" cy="220" r="25"/><circle cx="275" cy="220" r="25"/>
        <line x1="190" y1="220" x2="195" y2="220"/><line x1="245" y1="220" x2="250" y2="220"/>
      </g>
      <text x="165" y="228" text-anchor="middle" font-size="19" fill="${ATP}" font-family="${FONT}">P</text>
      <text x="220" y="228" text-anchor="middle" font-size="19" fill="${ATP}" font-family="${FONT}">P</text>
      <text x="275" y="228" text-anchor="middle" font-size="19" fill="${ATP}" font-family="${FONT}">P</text>
      <text x="680" y="155" text-anchor="middle" font-size="34" font-weight="700" fill="${INK}" font-family="${FONT}">ADP + Pi</text>
      <g fill="none" stroke="${INK}" stroke-width="3">
        <circle cx="620" cy="220" r="25"/><circle cx="675" cy="220" r="25"/><circle cx="760" cy="220" r="25" stroke-dasharray="5 4"/>
        <line x1="645" y1="220" x2="650" y2="220"/>
      </g>
      <text x="620" y="228" text-anchor="middle" font-size="19" fill="${INK}" font-family="${FONT}">P</text>
      <text x="675" y="228" text-anchor="middle" font-size="19" fill="${INK}" font-family="${FONT}">P</text>
      <text x="760" y="228" text-anchor="middle" font-size="19" fill="${INK}" font-family="${FONT}">Pi</text>` },
    { id: 'couplage', label: 'Couplage', delay: 600, svgContent: `
      <path d="M315 188 C400 115 505 115 585 188" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="450" y="105" text-anchor="middle" font-size="20" fill="${PRODUCT}" font-family="${FONT}">hydrolyse : énergie libérée</text>
      <path d="M585 270 C505 350 395 350 315 270" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="450" y="385" text-anchor="middle" font-size="20" fill="${ATP}" font-family="${FONT}">phosphorylation : énergie fournie</text>
      <text x="185" y="450" text-anchor="middle" font-size="18" fill="${MUTED}" font-family="${FONT}">mouvement · synthèse · transport</text>
      <text x="710" y="450" text-anchor="middle" font-size="18" fill="${MUTED}" font-family="${FONT}">respiration ou fermentation</text>` },
  ],
  annotations: [
    { id: 'hydrolysis', x: 300, y: 70, width: 300, height: 150, label: 'Hydrolyse', description: 'ATP + H₂O → ADP + Pi + énergie utilisable.', color: PRODUCT },
    { id: 'phosphorylation', x: 300, y: 255, width: 300, height: 150, label: 'Phosphorylation', description: 'ADP + Pi + énergie → ATP. L’ATP doit être régénéré continuellement.', color: ATP },
  ],
  highlights: [
    { id: 'atp', cx: 220, cy: 205, radius: 95, label: 'ATP' },
    { id: 'cycle', cx: 450, cy: 240, radius: 165, label: 'Couplage' },
  ],
};

export const SVT_CROQUIS_EXPERIENCE_LEVURES: ScientificSchema = {
  id: 'svt_croquis_experience_levures',
  title: 'Croquis au crayon — Levures avec ou sans dioxygène',
  subject: 'svt',
  keywords: ['levures', 'expérience levures', 'levures avec sans O2', 'EXAO O2 CO2', 'respiration fermentation expérience', 'protocole expérimental', 'خميرة', 'تنفس', 'تخمر'],
  metadata: {
    courseId: 'svt_ch1_energy',
    chapter: 'Consommation de la matière organique et libération de l\'énergie',
    lesson: 'Libération de l\'énergie emmagasinée dans la matière organique',
    visualStyle: 'pencil',
    resourceRole: 'teacher_sketch',
    learningObjectives: ['Comparer respiration et fermentation à partir de mesures', 'Identifier variable, témoins et résultats attendus'],
    llmIntents: ['dessiner le protocole avec des levures', 'comparer une culture avec et sans dioxygène', 'préparer une lecture de courbes EXAO'],
    drawingSteps: ['Tracer deux enceintes identiques avec levures et glucose', 'Indiquer +O₂ et −O₂', 'Ajouter les capteurs et les résultats mesurés'],
  },
  category: 'comparison',
  viewBox: '0 0 900 520',
  layers: [
    { id: 'montage', label: 'Montage', delay: 0, svgContent: `
      ${PENCIL_DEFS}
      <text x="235" y="70" text-anchor="middle" font-size="25" fill="${OXYGEN}" font-family="${FONT}">Condition A : + O₂</text>
      <text x="665" y="70" text-anchor="middle" font-size="25" fill="${ALERT}" font-family="${FONT}">Condition B : − O₂</text>
      <path d="M135 125 L335 125 L315 390 Q235 440 155 390Z" fill="none" stroke="${INK}" stroke-width="4"/>
      <path d="M565 125 L765 125 L745 390 Q665 440 585 390Z" fill="none" stroke="${INK}" stroke-width="4"/>
      <path d="M155 310 Q235 285 315 310" fill="none" stroke="${MUTED}" stroke-width="3"/>
      <path d="M585 310 Q665 285 745 310" fill="none" stroke="${MUTED}" stroke-width="3"/>
      <g fill="none" stroke="${MUTED}" stroke-width="2">
        <circle cx="195" cy="345" r="8"/><circle cx="230" cy="365" r="7"/><circle cx="270" cy="340" r="9"/><circle cx="295" cy="372" r="7"/>
        <circle cx="625" cy="345" r="8"/><circle cx="660" cy="365" r="7"/><circle cx="700" cy="340" r="9"/><circle cx="725" cy="372" r="7"/>
      </g>
      <text x="235" y="475" text-anchor="middle" font-size="18" fill="${INK}" font-family="${FONT}">levures + glucose</text>
      <text x="665" y="475" text-anchor="middle" font-size="18" fill="${INK}" font-family="${FONT}">levures + glucose</text>` },
    { id: 'mesures', label: 'Mesures', delay: 650, svgContent: `
      <line x1="200" y1="115" x2="200" y2="255" stroke="${OXYGEN}" stroke-width="3"/>
      <circle cx="200" cy="270" r="12" fill="none" stroke="${OXYGEN}" stroke-width="3"/>
      <text x="145" y="190" text-anchor="middle" font-size="17" fill="${OXYGEN}" font-family="${FONT}">capteur O₂</text>
      <line x1="270" y1="115" x2="270" y2="255" stroke="${PRODUCT}" stroke-width="3"/>
      <circle cx="270" cy="270" r="12" fill="none" stroke="${PRODUCT}" stroke-width="3"/>
      <text x="325" y="190" text-anchor="middle" font-size="17" fill="${PRODUCT}" font-family="${FONT}">capteur CO₂</text>
      <text x="235" y="265" text-anchor="middle" font-size="19" fill="${OXYGEN}" font-family="${FONT}">O₂ ↓</text>
      <text x="235" y="292" text-anchor="middle" font-size="19" fill="${PRODUCT}" font-family="${FONT}">CO₂ ↑</text>
      <path d="M630 160 Q665 120 700 160" fill="none" stroke="${PRODUCT}" stroke-width="3"/>
      <circle cx="635" cy="150" r="6" fill="none" stroke="${PRODUCT}" stroke-width="2"/>
      <circle cx="665" cy="125" r="8" fill="none" stroke="${PRODUCT}" stroke-width="2"/>
      <circle cx="698" cy="150" r="6" fill="none" stroke="${PRODUCT}" stroke-width="2"/>
      <text x="665" y="220" text-anchor="middle" font-size="19" fill="${PRODUCT}" font-family="${FONT}">CO₂ ↑ + éthanol</text>
      <text x="235" y="430" text-anchor="middle" font-size="20" fill="${ATP}" font-family="${FONT}">beaucoup d’ATP</text>
      <text x="665" y="430" text-anchor="middle" font-size="20" fill="${ATP}" font-family="${FONT}">2 ATP nets</text>` },
  ],
  annotations: [
    { id: 'aerobic', x: 120, y: 90, width: 235, height: 365, label: 'Avec dioxygène', description: 'Les levures respirent : elles consomment O₂, rejettent CO₂ et récupèrent davantage d’énergie.', color: OXYGEN },
    { id: 'anaerobic', x: 545, y: 90, width: 240, height: 365, label: 'Sans dioxygène', description: 'Les levures réalisent une fermentation alcoolique : production d’éthanol, de CO₂ et seulement 2 ATP nets.', color: ALERT },
  ],
  highlights: [
    { id: 'avec_o2', cx: 235, cy: 270, radius: 150, label: 'Avec O₂' },
    { id: 'sans_o2', cx: 665, cy: 270, radius: 150, label: 'Sans O₂' },
  ],
};

export const SVT_CROQUIS_GLYCOLYSE: ScientificSchema = {
  id: 'svt_croquis_glycolyse',
  title: 'Croquis au crayon — Bilan de la glycolyse',
  subject: 'svt',
  keywords: ['glycolyse', 'bilan glycolyse', 'glucose pyruvate', '2 ATP nets', '2 NADH H+', 'cytoplasme', 'تحلل سكري'],
  metadata: {
    courseId: 'svt_ch1_energy',
    chapter: 'Consommation de la matière organique et libération de l\'énergie',
    lesson: 'Libération de l\'énergie emmagasinée dans la matière organique',
    visualStyle: 'pencil',
    resourceRole: 'teacher_sketch',
    learningObjectives: ['Établir le bilan carboné et énergétique de la glycolyse', 'Localiser la glycolyse dans le cytoplasme'],
    llmIntents: ['dessiner le bilan de la glycolyse', 'montrer le passage glucose-pyruvate', 'expliquer les 2 ATP nets'],
    drawingSteps: ['Écrire glucose C₆', 'Tracer la phase d’activation et la coupure', 'Dessiner deux pyruvates C₃', 'Ajouter le bilan net ATP et NADH,H⁺'],
  },
  category: 'process',
  viewBox: '0 0 900 520',
  layers: [
    { id: 'carbone', label: 'Carbone', delay: 0, svgContent: `
      ${PENCIL_DEFS}
      <rect x="55" y="45" width="790" height="425" rx="28" fill="none" stroke="${MUTED}" stroke-width="2" stroke-dasharray="10 8"/>
      <text x="90" y="85" font-size="18" fill="${MUTED}" font-family="${FONT}">cytoplasme</text>
      <text x="150" y="235" text-anchor="middle" font-size="28" fill="${INK}" font-family="${FONT}">Glucose</text>
      <text x="150" y="275" text-anchor="middle" font-size="23" fill="${MUTED}" font-family="${FONT}">C₆</text>
      <g fill="none" stroke="${INK}" stroke-width="3">
        <circle cx="105" cy="320" r="15"/><circle cx="123" cy="320" r="15"/><circle cx="141" cy="320" r="15"/>
        <circle cx="159" cy="320" r="15"/><circle cx="177" cy="320" r="15"/><circle cx="195" cy="320" r="15"/>
      </g>
      <path d="M230 275 C325 275 350 275 420 275" fill="none" stroke="${INK}" stroke-width="4" marker-end="url(#pencilArrow)"/>
      <path d="M470 270 C545 220 585 195 650 185" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <path d="M470 280 C545 330 585 355 650 365" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="735" y="175" text-anchor="middle" font-size="24" fill="${INK}" font-family="${FONT}">Pyruvate C₃</text>
      <text x="735" y="355" text-anchor="middle" font-size="24" fill="${INK}" font-family="${FONT}">Pyruvate C₃</text>` },
    { id: 'energie', label: 'Bilan', delay: 650, svgContent: `
      <text x="350" y="220" text-anchor="middle" font-size="18" fill="${ALERT}" font-family="${FONT}">− 2 ATP investis</text>
      <text x="525" y="410" text-anchor="middle" font-size="18" fill="${PRODUCT}" font-family="${FONT}">+ 4 ATP formés</text>
      <path d="M300 130 Q450 95 600 130" fill="none" stroke="${ATP}" stroke-width="3"/>
      <text x="450" y="105" text-anchor="middle" font-size="24" font-weight="700" fill="${ATP}" font-family="${FONT}">gain net : 2 ATP</text>
      <text x="450" y="455" text-anchor="middle" font-size="21" fill="${OXYGEN}" font-family="${FONT}">+ 2 NADH,H⁺ · aucun O₂ consommé directement</text>` },
  ],
  annotations: [
    { id: 'carbon', x: 80, y: 150, width: 730, height: 240, label: 'Bilan carboné', description: 'Les 6 carbones du glucose se retrouvent dans deux pyruvates à 3 carbones.', color: INK },
    { id: 'energy', x: 255, y: 70, width: 390, height: 100, label: 'Bilan énergétique', description: '4 ATP sont formés mais 2 ont été investis : le gain net vaut 2 ATP.', color: ATP },
  ],
  highlights: [
    { id: 'bilan_net', cx: 450, cy: 120, radius: 150, label: '2 ATP nets' },
    { id: 'pyruvates', cx: 730, cy: 270, radius: 135, label: '2 pyruvates' },
  ],
};

export const SVT_CROQUIS_MITOCHONDRIE: ScientificSchema = {
  id: 'svt_croquis_mitochondrie',
  title: 'Croquis au crayon — Ultrastructure de la mitochondrie',
  subject: 'svt',
  keywords: ['mitochondrie', 'croquis mitochondrie', 'ultrastructure mitochondrie', 'crêtes mitochondriales', 'membrane interne externe', 'matrice mitochondriale', 'espace intermembranaire', 'ميتوكندريا', 'بنية الميتوكندريا'],
  metadata: {
    courseId: 'svt_ch1_energy',
    chapter: 'Consommation de la matière organique et libération de l\'énergie',
    lesson: 'Libération de l\'énergie emmagasinée dans la matière organique',
    visualStyle: 'pencil',
    resourceRole: 'teacher_sketch',
    learningObjectives: ['Identifier les compartiments mitochondriaux', 'Relier structure et étapes de la respiration'],
    llmIntents: ['dessiner une mitochondrie annotée', 'expliquer que les crêtes sont des replis de la membrane interne', 'localiser Krebs et chaîne respiratoire'],
    drawingSteps: ['Tracer la membrane externe', 'Tracer la membrane interne en un seul trait continu autour de la matrice', 'Former plusieurs replis de cette même membrane sur toute la longueur', 'Nommer espace intermembranaire, crêtes et matrice', 'Localiser Krebs et chaîne respiratoire'],
  },
  category: 'structure',
  viewBox: '0 0 900 520',
  layers: [
    { id: 'enveloppe', label: 'Enveloppe', delay: 0, svgContent: `
      ${PENCIL_DEFS}
      <path d="M96 290 C85 205 146 114 252 76 C371 32 514 70 590 155 C666 241 641 357 549 423 C458 488 315 492 198 440 C133 411 102 359 96 290Z" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M129 288 C119 219 170 142 262 108 C291 98 319 91 347 88 C366 86 379 96 376 112 C373 134 348 151 328 163 C310 174 309 190 324 202 C342 217 365 208 382 190 C405 166 416 128 442 111 C460 99 484 102 499 117 C518 136 510 156 494 173 C476 193 455 207 454 229 C453 248 471 261 489 253 C513 243 526 211 548 195 C570 179 596 187 610 210 C630 242 627 286 611 321 C597 350 575 373 546 390 C528 401 509 407 490 410 C472 413 460 403 460 386 C460 361 481 340 480 317 C479 298 463 288 447 297 C424 311 417 347 400 372 C387 392 366 403 346 401 C326 399 316 383 321 365 C327 340 345 322 344 300 C343 282 327 273 311 283 C288 298 281 333 263 354 C247 373 224 376 204 365 C166 344 135 320 129 288Z" fill="none" stroke="${MUTED}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="390" y="268" text-anchor="middle" font-size="18" fill="${PRODUCT}" font-family="${FONT}">cycle de Krebs</text>` },
    { id: 'legendes', label: 'Légendes', delay: 650, svgContent: `
      <path d="M520 92 L670 52" fill="none" stroke="${ATP}" stroke-width="2.5"/>
      <text x="690" y="46" font-size="18" fill="${ATP}" font-family="${FONT}">Espace</text>
      <text x="690" y="68" font-size="18" fill="${ATP}" font-family="${FONT}">intermembranaire</text>
      <path d="M616 181 L670 143" fill="none" stroke="${INK}" stroke-width="2.5"/>
      <text x="690" y="149" font-size="19" fill="${INK}" font-family="${FONT}">Membrane externe</text>
      <path d="M611 321 L670 229" fill="none" stroke="${MUTED}" stroke-width="2.5"/>
      <text x="690" y="235" font-size="19" fill="${MUTED}" font-family="${FONT}">Membrane interne</text>
      <path d="M505 292 L670 302" fill="none" stroke="${PRODUCT}" stroke-width="2.5"/>
      <text x="690" y="308" font-size="21" fill="${PRODUCT}" font-family="${FONT}">Matrice</text>
      <path d="M480 317 L590 417 L670 417" fill="none" stroke="${OXYGEN}" stroke-width="2.5"/>
      <text x="690" y="412" font-size="20" fill="${OXYGEN}" font-family="${FONT}">Crête</text>
      <text x="690" y="434" font-size="15" fill="${OXYGEN}" font-family="${FONT}">repli membranaire</text>` },
  ],
  annotations: [
    { id: 'matrix', x: 250, y: 185, width: 290, height: 170, label: 'Matrice', description: 'Compartiment où se déroulent l’oxydation du pyruvate et le cycle de Krebs.', color: PRODUCT },
    { id: 'inner', x: 120, y: 85, width: 515, height: 330, label: 'Membrane interne', description: 'Membrane continue dont les replis forment les crêtes et portent la chaîne respiratoire et l’ATP synthase.', color: OXYGEN },
  ],
  highlights: [
    { id: 'cretes', cx: 420, cy: 255, radius: 185, label: 'Crêtes mitochondriales' },
    { id: 'matrice', cx: 390, cy: 280, radius: 105, label: 'Matrice' },
  ],
};

export const SVT_CROQUIS_KREBS: ScientificSchema = {
  id: 'svt_croquis_krebs',
  title: 'Croquis au crayon — Bilan du cycle de Krebs',
  subject: 'svt',
  keywords: ['krebs', 'cycle de Krebs', 'bilan cycle Krebs', 'acétyl CoA oxaloacétate', 'matrice mitochondriale', 'NADH FADH2 CO2', 'دورة كريبس'],
  metadata: {
    courseId: 'svt_ch1_energy',
    chapter: 'Consommation de la matière organique et libération de l\'énergie',
    lesson: 'Libération de l\'énergie emmagasinée dans la matière organique',
    visualStyle: 'pencil',
    resourceRole: 'teacher_sketch',
    learningObjectives: ['Établir le bilan du cycle de Krebs pour un glucose', 'Montrer le rôle majeur des transporteurs réduits'],
    llmIntents: ['dessiner le cycle de Krebs', 'résumer les entrées et sorties de Krebs', 'expliquer NADH et FADH2 avant la chaîne'],
    drawingSteps: ['Tracer un cycle simple dans la matrice', 'Faire entrer deux acétyl-CoA', 'Faire sortir CO₂, NADH,H⁺, FADH₂ et ATP', 'Préciser deux tours par glucose'],
  },
  category: 'cycle',
  viewBox: '0 0 900 520',
  layers: [
    { id: 'cycle', label: 'Cycle', delay: 0, svgContent: `
      ${PENCIL_DEFS}
      <rect x="45" y="45" width="810" height="430" rx="28" fill="none" stroke="${MUTED}" stroke-width="2" stroke-dasharray="10 8"/>
      <text x="80" y="82" font-size="18" fill="${MUTED}" font-family="${FONT}">matrice mitochondriale</text>
      <path d="M360 150 C555 105 650 250 585 365 C515 485 300 420 290 275 C285 215 310 175 360 150" fill="none" stroke="${INK}" stroke-width="4" marker-end="url(#pencilArrow)"/>
      <text x="455" y="250" text-anchor="middle" font-size="31" fill="${INK}" font-family="${FONT}">Cycle de Krebs</text>
      <text x="455" y="290" text-anchor="middle" font-size="20" fill="${MUTED}" font-family="${FONT}">2 tours par glucose</text>
      <path d="M105 190 L300 205" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="100" y="155" font-size="22" fill="${INK}" font-family="${FONT}">2 acétyl-CoA</text>` },
    { id: 'bilan', label: 'Bilan', delay: 650, svgContent: `
      <path d="M590 180 L790 130" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="795" y="120" font-size="20" fill="${PRODUCT}" font-family="${FONT}">4 CO₂</text>
      <path d="M640 250 L815 250" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="815" y="238" text-anchor="end" font-size="20" fill="${OXYGEN}" font-family="${FONT}">6 NADH,H⁺</text>
      <path d="M600 330 L790 390" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="800" y="402" font-size="20" fill="${OXYGEN}" font-family="${FONT}">2 FADH₂</text>
      <path d="M355 410 L205 440" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="90" y="455" font-size="22" fill="${ATP}" font-family="${FONT}">2 ATP</text>
      <text x="450" y="505" text-anchor="middle" font-size="17" fill="${MUTED}" font-family="${FONT}">Les transporteurs réduits gardent l’essentiel de l’énergie.</text>` },
  ],
  annotations: [
    { id: 'cycle', x: 275, y: 105, width: 390, height: 330, label: 'Cycle de Krebs', description: 'Pour un glucose, le cycle tourne deux fois et régénère l’oxaloacétate.', color: INK },
    { id: 'carriers', x: 600, y: 195, width: 245, height: 230, label: 'Transporteurs réduits', description: 'NADH,H⁺ et FADH₂ livrent ensuite leurs électrons à la chaîne respiratoire.', color: OXYGEN },
  ],
  highlights: [
    { id: 'cycle_krebs', cx: 455, cy: 275, radius: 175, label: 'Cycle' },
    { id: 'transporteurs', cx: 735, cy: 300, radius: 125, label: 'Transporteurs réduits' },
  ],
};

export const SVT_CROQUIS_CHAINE_RESPIRATOIRE: ScientificSchema = {
  id: 'svt_croquis_chaine_respiratoire',
  title: 'Croquis au crayon — Chaîne respiratoire et ATP synthase',
  subject: 'svt',
  keywords: ['chaîne respiratoire', 'croquis chaîne respiratoire', 'phosphorylation oxydative', 'gradient H+', 'ATP synthase', 'dioxygène accepteur final', 'NADH électrons', 'السلسلة التنفسية', 'أكسجين'],
  metadata: {
    courseId: 'svt_ch1_energy',
    chapter: 'Consommation de la matière organique et libération de l\'énergie',
    lesson: 'Libération de l\'énergie emmagasinée dans la matière organique',
    visualStyle: 'pencil',
    resourceRole: 'teacher_sketch',
    learningObjectives: ['Distinguer flux d’électrons, pompage de H⁺ et synthèse d’ATP', 'Expliquer le rôle final de O₂'],
    llmIntents: ['dessiner la chaîne respiratoire', 'expliquer le gradient protonique', 'montrer le rôle de ATP synthase et O2'],
    drawingSteps: ['Tracer la membrane interne', 'Placer les complexes et le trajet des électrons', 'Dessiner le pompage des H⁺', 'Ajouter l’ATP synthase et le retour des H⁺'],
  },
  category: 'process',
  viewBox: '0 0 900 520',
  layers: [
    { id: 'chaine', label: 'Chaîne', delay: 0, svgContent: `
      ${PENCIL_DEFS}
      <text x="70" y="75" font-size="19" fill="${MUTED}" font-family="${FONT}">espace intermembranaire</text>
      <path d="M55 205 Q120 180 185 205 T315 205 T445 205 T575 205 T705 205 T845 205" fill="none" stroke="${INK}" stroke-width="4"/>
      <path d="M55 245 Q120 220 185 245 T315 245 T445 245 T575 245 T705 245 T845 245" fill="none" stroke="${MUTED}" stroke-width="4"/>
      <text x="70" y="470" font-size="19" fill="${MUTED}" font-family="${FONT}">matrice</text>
      <g fill="none" stroke="${INK}" stroke-width="3">
        <rect x="190" y="170" width="70" height="115" rx="18"/>
        <rect x="370" y="170" width="70" height="115" rx="18"/>
        <rect x="550" y="170" width="70" height="115" rx="18"/>
      </g>
      <text x="225" y="235" text-anchor="middle" font-size="22" fill="${INK}" font-family="${FONT}">I</text>
      <text x="405" y="235" text-anchor="middle" font-size="22" fill="${INK}" font-family="${FONT}">III</text>
      <text x="585" y="235" text-anchor="middle" font-size="22" fill="${INK}" font-family="${FONT}">IV</text>
      <path d="M105 335 C180 330 180 275 210 260 L370 260 L550 260 L690 330" fill="none" stroke="${OXYGEN}" stroke-width="3" marker-end="url(#oxygenArrow)"/>
      <text x="85" y="355" font-size="18" fill="${OXYGEN}" font-family="${FONT}">NADH,H⁺ → e⁻</text>
      <text x="700" y="350" font-size="18" fill="${OXYGEN}" font-family="${FONT}">O₂ → H₂O</text>` },
    { id: 'gradient', label: 'Gradient et ATP', delay: 650, svgContent: `
      <g fill="none" stroke="${ATP}" stroke-width="3" marker-end="url(#pencilArrow)">
        <path d="M225 180 L225 105"/><path d="M405 180 L405 105"/><path d="M585 180 L585 105"/>
      </g>
      <g fill="none" stroke="${ATP}" stroke-width="2">
        <circle cx="190" cy="110" r="12"/><circle cx="265" cy="105" r="12"/><circle cx="365" cy="110" r="12"/>
        <circle cx="445" cy="105" r="12"/><circle cx="545" cy="110" r="12"/><circle cx="625" cy="105" r="12"/>
      </g>
      <text x="410" y="65" text-anchor="middle" font-size="20" fill="${ATP}" font-family="${FONT}">accumulation de H⁺</text>
      <path d="M735 165 L790 165 L790 285 L735 285Z" fill="none" stroke="${PRODUCT}" stroke-width="4"/>
      <circle cx="762" cy="305" r="34" fill="none" stroke="${PRODUCT}" stroke-width="4"/>
      <path d="M760 105 L760 270" fill="none" stroke="${PRODUCT}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="760" y="390" text-anchor="middle" font-size="18" fill="${PRODUCT}" font-family="${FONT}">ATP synthase</text>
      <text x="760" y="430" text-anchor="middle" font-size="22" fill="${ATP}" font-family="${FONT}">ADP + Pi → ATP</text>` },
  ],
  annotations: [
    { id: 'electrons', x: 80, y: 250, width: 660, height: 135, label: 'Flux d’électrons', description: 'Les électrons des transporteurs réduits passent entre les complexes jusqu’au dioxygène, accepteur final.', color: OXYGEN },
    { id: 'gradient', x: 160, y: 45, width: 500, height: 150, label: 'Gradient de protons', description: 'L’énergie des transferts pompe des H⁺ vers l’espace intermembranaire.', color: ATP },
    { id: 'synthase', x: 700, y: 120, width: 150, height: 330, label: 'ATP synthase', description: 'Le retour des H⁺ vers la matrice fournit l’énergie de phosphorylation de l’ADP.', color: PRODUCT },
  ],
  highlights: [
    { id: 'flux_electrons', cx: 405, cy: 300, radius: 190, label: 'Électrons' },
    { id: 'gradient_h', cx: 405, cy: 105, radius: 160, label: 'Gradient H⁺' },
    { id: 'atp_synthase', cx: 760, cy: 265, radius: 95, label: 'ATP synthase' },
  ],
};

export const SVT_CROQUIS_RESPIRATION_FERMENTATION: ScientificSchema = {
  id: 'svt_croquis_respiration_fermentation',
  title: 'Croquis au crayon — Respiration ou fermentation',
  subject: 'svt',
  keywords: ['respiration', 'fermentation', 'respiration versus fermentation', 'avec sans dioxygène', 'pyruvate bifurcation', 'rendement ATP comparé', 'fermentation lactique alcoolique', 'تنفس', 'تخمر'],
  metadata: {
    courseId: 'svt_ch1_energy',
    chapter: 'Consommation de la matière organique et libération de l\'énergie',
    lesson: 'Libération de l\'énergie emmagasinée dans la matière organique',
    visualStyle: 'pencil',
    resourceRole: 'teacher_sketch',
    learningObjectives: ['Comparer respiration et fermentation', 'Expliquer l’effet de O₂ sur l’oxydation et le rendement'],
    llmIntents: ['dessiner la bifurcation respiration-fermentation', 'comparer les voies avec et sans O2', 'expliquer pourquoi la respiration produit plus ATP'],
    drawingSteps: ['Tracer la glycolyse commune', 'Faire bifurquer les pyruvates selon la présence de O₂', 'Écrire les produits finaux', 'Comparer les rendements ATP'],
  },
  category: 'comparison',
  viewBox: '0 0 900 520',
  layers: [
    { id: 'commun', label: 'Voie commune', delay: 0, svgContent: `
      ${PENCIL_DEFS}
      <text x="450" y="65" text-anchor="middle" font-size="27" fill="${INK}" font-family="${FONT}">Glucose C₆</text>
      <path d="M450 85 L450 155" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <rect x="335" y="160" width="230" height="62" rx="18" fill="none" stroke="${MUTED}" stroke-width="3"/>
      <text x="450" y="199" text-anchor="middle" font-size="24" fill="${INK}" font-family="${FONT}">Glycolyse : +2 ATP</text>
      <path d="M450 225 L450 275" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="450" y="305" text-anchor="middle" font-size="24" fill="${INK}" font-family="${FONT}">2 pyruvates C₃</text>` },
    { id: 'branches', label: 'Deux voies', delay: 650, svgContent: `
      <path d="M400 315 C330 350 250 365 180 385" fill="none" stroke="${OXYGEN}" stroke-width="3" marker-end="url(#oxygenArrow)"/>
      <path d="M500 315 C570 350 650 365 720 385" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="250" y="340" text-anchor="middle" font-size="20" fill="${OXYGEN}" font-family="${FONT}">avec O₂</text>
      <text x="650" y="340" text-anchor="middle" font-size="20" fill="${ALERT}" font-family="${FONT}">sans O₂</text>
      <rect x="55" y="385" width="310" height="105" rx="20" fill="none" stroke="${OXYGEN}" stroke-width="3"/>
      <text x="210" y="420" text-anchor="middle" font-size="23" fill="${OXYGEN}" font-family="${FONT}">Respiration</text>
      <text x="210" y="452" text-anchor="middle" font-size="18" fill="${PRODUCT}" font-family="${FONT}">CO₂ + H₂O</text>
      <text x="210" y="478" text-anchor="middle" font-size="18" fill="${ATP}" font-family="${FONT}">plusieurs dizaines d’ATP</text>
      <rect x="535" y="385" width="310" height="105" rx="20" fill="none" stroke="${ALERT}" stroke-width="3"/>
      <text x="690" y="420" text-anchor="middle" font-size="23" fill="${ALERT}" font-family="${FONT}">Fermentation</text>
      <text x="690" y="452" text-anchor="middle" font-size="17" fill="${PRODUCT}" font-family="${FONT}">lactate ou éthanol + CO₂</text>
      <text x="690" y="478" text-anchor="middle" font-size="18" fill="${ATP}" font-family="${FONT}">2 ATP nets</text>` },
  ],
  annotations: [
    { id: 'common', x: 315, y: 35, width: 270, height: 285, label: 'Étape commune', description: 'La glycolyse précède aussi bien la respiration que les fermentations.', color: MUTED },
    { id: 'respiration', x: 45, y: 330, width: 330, height: 170, label: 'Respiration', description: 'En présence de dioxygène, le glucose est oxydé plus complètement et le rendement est élevé.', color: OXYGEN },
    { id: 'fermentation', x: 525, y: 330, width: 330, height: 170, label: 'Fermentation', description: 'Sans dioxygène, les produits restent organiques et le gain se limite aux 2 ATP nets de la glycolyse.', color: ALERT },
  ],
  highlights: [
    { id: 'voie_commune', cx: 450, cy: 185, radius: 145, label: 'Glycolyse' },
    { id: 'comparaison', cx: 450, cy: 420, radius: 390, label: 'Deux voies' },
  ],
};

export const SVT_CROQUIS_BILAN_RESPIRATION: ScientificSchema = {
  id: 'svt_croquis_bilan_respiration',
  title: 'Croquis au crayon — Bilan de la respiration cellulaire',
  subject: 'svt',
  keywords: ['respiration cellulaire', 'bilan respiration cellulaire', 'glucose O2 CO2 H2O ATP', 'glycolyse Krebs chaîne respiratoire', 'bilan énergétique global', 'libération énergie', 'تنفس خلوي'],
  metadata: {
    courseId: 'svt_ch1_energy',
    chapter: 'Consommation de la matière organique et libération de l\'énergie',
    lesson: 'Libération de l\'énergie emmagasinée dans la matière organique',
    visualStyle: 'pencil',
    resourceRole: 'teacher_sketch',
    learningObjectives: ['Organiser les étapes de la respiration et leurs lieux', 'Construire le bilan global de l’oxydation du glucose'],
    llmIntents: ['dessiner le schéma-bilan de la respiration', 'résumer tout le premier cours', 'relier glycolyse Krebs chaîne et ATP'],
    drawingSteps: ['Écrire le glucose à l’entrée', 'Aligner glycolyse, Krebs et chaîne respiratoire', 'Associer cytoplasme, matrice et membrane interne', 'Ajouter O₂, CO₂, H₂O, ATP et chaleur'],
  },
  category: 'diagram',
  viewBox: '0 0 900 520',
  layers: [
    { id: 'etapes', label: 'Étapes', delay: 0, svgContent: `
      ${PENCIL_DEFS}
      <text x="95" y="185" text-anchor="middle" font-size="24" fill="${INK}" font-family="${FONT}">Glucose</text>
      <path d="M150 180 L230 180" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <rect x="235" y="125" width="170" height="110" rx="22" fill="none" stroke="${MUTED}" stroke-width="3"/>
      <text x="320" y="175" text-anchor="middle" font-size="23" fill="${INK}" font-family="${FONT}">Glycolyse</text>
      <text x="320" y="207" text-anchor="middle" font-size="17" fill="${MUTED}" font-family="${FONT}">cytoplasme</text>
      <path d="M410 180 L490 180" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <ellipse cx="650" cy="250" rx="155" ry="150" fill="none" stroke="${INK}" stroke-width="4"/>
      <path d="M518 250 C518 170 575 116 641 112 C658 111 670 119 668 132 C665 150 646 166 638 181 C632 193 640 205 652 205 C670 205 681 184 693 168 C706 151 727 151 739 166 C751 181 747 196 737 210 C726 225 714 236 717 250 C720 264 734 270 745 262 C759 252 765 232 780 226 C792 222 801 232 803 245 C807 280 792 319 765 345 C751 359 735 368 717 375 C702 380 690 372 690 358 C691 339 707 323 706 306 C705 293 694 286 683 293 C668 303 663 327 651 340 C640 352 623 352 612 341 C601 330 604 316 614 304 C626 289 638 278 635 265 C632 252 619 247 608 256 C592 269 587 293 573 304 C558 315 540 307 530 292 C522 280 518 265 518 250Z" fill="none" stroke="${MUTED}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="660" y="235" text-anchor="middle" font-size="22" fill="${PRODUCT}" font-family="${FONT}">Krebs</text>
      <text x="660" y="264" text-anchor="middle" font-size="17" fill="${MUTED}" font-family="${FONT}">matrice</text>
      <text x="650" y="355" text-anchor="middle" font-size="21" fill="${OXYGEN}" font-family="${FONT}">chaîne respiratoire</text>
      <text x="650" y="385" text-anchor="middle" font-size="16" fill="${MUTED}" font-family="${FONT}">membrane interne</text>` },
    { id: 'bilan', label: 'Bilan global', delay: 650, svgContent: `
      <path d="M320 100 C400 45 515 45 560 105" fill="none" stroke="${OXYGEN}" stroke-width="3" marker-end="url(#oxygenArrow)"/>
      <text x="455" y="42" text-anchor="middle" font-size="22" fill="${OXYGEN}" font-family="${FONT}">O₂ consommé en fin de chaîne</text>
      <path d="M730 120 L825 75" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="830" y="65" text-anchor="end" font-size="20" fill="${PRODUCT}" font-family="${FONT}">CO₂</text>
      <path d="M775 245 L850 245" fill="none" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="850" y="235" text-anchor="end" font-size="20" fill="${PRODUCT}" font-family="${FONT}">H₂O</text>
      <path d="M650 405 L650 470" fill="none" stroke="${ATP}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="650" y="505" text-anchor="middle" font-size="25" font-weight="700" fill="${ATP}" font-family="${FONT}">ATP + chaleur</text>
      <text x="240" y="430" font-size="22" fill="${INK}" font-family="${FONT}">Glucose + O₂</text>
      <text x="430" y="430" font-size="22" fill="${INK}" font-family="${FONT}">→</text>
      <text x="470" y="430" font-size="22" fill="${PRODUCT}" font-family="${FONT}">CO₂ + H₂O</text>` },
  ],
  annotations: [
    { id: 'glycolysis', x: 220, y: 105, width: 200, height: 150, label: 'Glycolyse', description: 'Dans le cytoplasme : glucose → 2 pyruvates, 2 ATP nets et 2 NADH,H⁺.', color: MUTED },
    { id: 'mitochondrial', x: 485, y: 80, width: 330, height: 350, label: 'Étapes mitochondriales', description: 'Le cycle de Krebs fournit les transporteurs réduits ; la chaîne respiratoire produit la majorité de l’ATP.', color: OXYGEN },
    { id: 'equation', x: 210, y: 395, width: 410, height: 70, label: 'Bilan global', description: 'L’oxydation complète du glucose consomme du dioxygène et produit CO₂, H₂O, ATP et chaleur.', color: PRODUCT },
  ],
  highlights: [
    { id: 'glycolyse', cx: 320, cy: 180, radius: 100, label: 'Glycolyse' },
    { id: 'mitochondrie', cx: 650, cy: 250, radius: 170, label: 'Mitochondrie' },
    { id: 'atp', cx: 650, cy: 465, radius: 120, label: 'ATP' },
  ],
};

// 05/12/2026 : un vrai bras qui soulève un haltère, son biceps peint qui se contracte, puis le zoom jusqu'au sarcomère —
// la fibre, la myofibrille et le sarcomère se raccourcissent EN MÊME TEMPS que le bras fléchit (même cycle de 3 s).
const HIE = 'hierarchie';
const HIE_DUR = 3;
const HIE_ANGLES = [25, 118, 25];
const HIE_FLEX = echantillons(HIE_ANGLES).map(a => (a - 25) / 93);          // 0 relâché → 1 contracté
const HIE_SARCO = myofibrilleSvt(HIE, 450, 405, { demi: HIE_FLEX.map(f => 175 - 40 * f), dur: HIE_DUR, actine: 120, myosine: 160, h: 78 });
const HIE_MYOF = myofibrilleSvt(HIE, 735, 150, { n: 3, demi: HIE_FLEX.map(f => 37 - 8 * f), dur: HIE_DUR, actine: 25, myosine: 34, h: 28 });
const hieZ = (j: number) => HIE_SARCO.zs.map(z => z[j]);
export const SVT_CROQUIS_HIERARCHIE_MUSCLE: ScientificSchema = {
  id: 'svt_croquis_hierarchie_muscle',
  title: 'Du muscle au sarcomère — le bras qui soulève',
  subject: 'svt',
  keywords: ['muscle', 'myofibrille', 'sarcomère', 'organisation hiérarchique du muscle', 'zoom du muscle au sarcomère', 'biceps', 'bras haltère', 'عضلة', 'لييف عضلي'],
  metadata: {
    courseId: 'svt_ch1_muscle', chapter: 'Consommation de la matière organique et libération de l\'énergie', lesson: 'Rôle du muscle strié squelettique dans la conversion de l\'énergie', visualStyle: 'pencil', resourceRole: 'teacher_sketch',
    learningObjectives: ['Décrire les niveaux d’organisation du muscle strié', 'Relier fibre, myofibrille et sarcomère'],
    llmIntents: ['dessiner du muscle au sarcomère', 'faire les niveaux d organisation du muscle', 'montrer fibre myofibrille sarcomère', 'montrer un biceps qui se contracte'],
    drawingSteps: ['Un bras soulève un haltère : le biceps se contracte', 'Une fibre musculaire extraite du biceps', 'Une myofibrille et ses sarcomères', 'Le sarcomère agrandi entre deux stries Z : les filaments glissent'],
  },
  category: 'structure', viewBox: '0 0 900 520',
  layers: [
    { id: 'bras', label: 'Le biceps', delay: 0, svgContent: `
      ${PENCIL_DEFS}${defsPeinture(HIE)}${defsSvt(HIE)}
      ${brasSvt(HIE, 95, 70, { k: 1.05, angles: HIE_ANGLES, dur: HIE_DUR })}
      <path d="M140 118 L190 92" stroke="${ALERT}" stroke-width="2.5"/>
      <text x="196" y="92" font-size="21" fill="${ALERT}" font-family="${FONT}">biceps</text>` },
    { id: 'fibre', label: 'Fibre musculaire', delay: 500, svgContent: `
      <path d="M150 150 L292 110 M150 175 L292 205" stroke="${MUTED}" stroke-width="1.6" stroke-dasharray="6 5"/>
      <path d="M300 110 L560 110 Q580 158 560 206 L300 206 Q282 158 300 110Z" fill="url(#${HIE}-fibre)" stroke="#fecdd3" stroke-opacity="0.7" stroke-width="1.5"/>
      ${Array.from({ length: 19 }, (_, i) => `<line x1="${312 + i * 13.5}" y1="114" x2="${312 + i * 13.5}" y2="202" stroke="#6b1028" stroke-opacity="0.45" stroke-width="3"/>`).join('')}
      ${[[340, 128], [420, 190], [495, 124], [535, 182]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="6" fill="url(#${HIE}-noyau)" stroke="#e9d5ff" stroke-width="1"/>`).join('')}
      <ellipse cx="560" cy="158" rx="9" ry="48" fill="#fb7f98" stroke="#fecdd3" stroke-width="1.5"/>
      ${[[556, 132], [562, 150], [556, 168], [562, 184], [557, 146], [560, 176]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#9f1239"/>`).join('')}
      <text x="430" y="92" text-anchor="middle" font-size="21" fill="${INK}" font-family="${FONT}">fibre musculaire</text>
      <path d="M420 190 L398 236" stroke="#c4b5fd" stroke-width="2"/><text x="398" y="256" text-anchor="middle" font-size="19" fill="#c4b5fd" font-family="${FONT}">noyaux</text>` },
    { id: 'myofibrille', label: 'Myofibrille', delay: 900, svgContent: `
      <path d="M566 140 L616 132 M566 176 L616 168" stroke="${MUTED}" stroke-width="1.6" stroke-dasharray="6 5"/>
      ${HIE_MYOF.svg}
      <text x="735" y="104" text-anchor="middle" font-size="21" fill="${INK}" font-family="${FONT}">myofibrille</text>` },
    { id: 'sarcomere', label: 'Sarcomère', delay: 1300, svgContent: `
      <path d="M700 170 L280 358 M772 170 L622 358" stroke="${MUTED}" stroke-width="1.6" stroke-dasharray="6 5"/>
      ${HIE_SARCO.svg}
      <text x="${hieZ(0)[0]}" y="345" text-anchor="middle" font-size="20" fill="${INK}" font-family="${FONT}">Z${anime('x', hieZ(0), HIE_DUR)}</text>
      <text x="${hieZ(1)[0]}" y="345" text-anchor="middle" font-size="20" fill="${INK}" font-family="${FONT}">Z${anime('x', hieZ(1), HIE_DUR)}</text>
      <line x1="370" y1="463" x2="530" y2="463" stroke="${OXYGEN}" stroke-width="3"/><line x1="370" y1="456" x2="370" y2="470" stroke="${OXYGEN}" stroke-width="3"/><line x1="530" y1="456" x2="530" y2="470" stroke="${OXYGEN}" stroke-width="3"/>
      <text x="450" y="492" text-anchor="middle" font-size="20" fill="${OXYGEN}" font-family="${FONT}">bande A (constante)</text>
      <line x1="${hieZ(0)[0]}" y1="463" x2="370" y2="463" stroke="${ATP}" stroke-width="3">${anime('x1', hieZ(0), HIE_DUR)}</line>
      <text x="200" y="492" text-anchor="middle" font-size="20" fill="${ATP}" font-family="${FONT}">demi-bande I</text>
      <path d="M${hieZ(0)[0]} 512 L${hieZ(1)[0]} 512" stroke="${INK}" stroke-width="2.5" marker-end="url(#pencilArrow)">${anime('d', hieZ(0).map((z, i) => `M${z.toFixed(1)} 512 L${hieZ(1)[i].toFixed(1)} 512`), HIE_DUR)}</path>
      <text x="740" y="420" font-size="20" fill="${INK}" font-family="${FONT}">1 sarcomère</text>
      <text x="740" y="446" font-size="19" fill="${MUTED}" font-family="${FONT}">se raccourcit</text>` },
  ],
  annotations: [
    { id: 'muscle', x: 40, y: 40, width: 220, height: 260, label: 'Muscle', description: 'Le biceps raccourcit et s’épaissit quand le bras fléchit : il tire sur l’avant-bras par son tendon.', color: ALERT },
    { id: 'fiber', x: 290, y: 80, width: 285, height: 185, label: 'Fibre musculaire', description: 'Cellule plurinucléée contenant de nombreuses myofibrilles parallèles.', color: ALERT },
    { id: 'sarcomere', x: 250, y: 330, width: 400, height: 185, label: 'Sarcomère', description: 'Unité contractile répétée d’une myofibrille, comprise entre deux stries Z. Pendant la contraction les filaments fins d’actine glissent entre les filaments épais de myosine : la bande A reste constante, la bande I et la zone H raccourcissent.', color: ATP },
  ],
  highlights: [{ id: 'levels', cx: 430, cy: 160, radius: 390, label: 'Niveaux d’organisation' }, { id: 'unit', cx: 450, cy: 415, radius: 230, label: 'Sarcomère' }],
};

// 05/12/2026 : un vrai myographe EN MARCHE — muscle de grenouille, stimulateur, levier inscripteur, cylindre enregistreur
// qui tourne. La plume inscrit la tension calculée (`tensionMuscle`) : secousse isolée, fusion incomplète (14 Hz), tétanos
// parfait (40 Hz). En bas, le même enregistrement, fixe, pour le lire.
const MYO = 'myogrammes';
const MYO_STIM = [0.03, ...Array.from({ length: 7 }, (_, k) => 0.42 + k * 0.07), ...Array.from({ length: 17 }, (_, k) => 1.17 + k * 0.025)];
const MYO_DUREE = 2;
const MYO_APP = myographeSvt(MYO, 40, 70, { stimuli: MYO_STIM, duree: MYO_DUREE, ralenti: 4, v: 160, ampli: 42, largeur: 360 });
const myoX = (t: number) => 100 + (t / MYO_DUREE) * 750;
const myoY = (t: number) => 470 - tensionMuscle(t, MYO_STIM) * 40;
const MYO_COURBE = 'M' + Array.from({ length: 401 }, (_, i) => { const t = (i / 400) * MYO_DUREE; return `${myoX(t).toFixed(1)} ${myoY(t).toFixed(1)}`; }).join(' L');
export const SVT_CROQUIS_MYOGRAMMES: ScientificSchema = {
  id: 'svt_croquis_myogrammes', title: 'Secousse, fusion incomplète et tétanos — le myographe', subject: 'svt',
  keywords: ['muscle', 'myogramme', 'secousse musculaire', 'sommation', 'tétanos incomplet', 'tétanos complet', 'fréquence stimulation', 'myographe', 'cylindre enregistreur', 'fusion incomplète', 'tétanos parfait', 'تقلص عضلي'],
  metadata: { courseId: 'svt_ch1_muscle', chapter: 'Consommation de la matière organique et libération de l\'énergie', lesson: 'Rôle du muscle strié squelettique dans la conversion de l\'énergie', visualStyle: 'pencil', resourceRole: 'teacher_sketch', learningObjectives: ['Analyser une secousse, une sommation et un tétanos'], llmIntents: ['dessiner les myogrammes', 'comparer secousse sommation tetanos', 'montrer un myographe qui enregistre'], drawingSteps: ['Le myographe : muscle de grenouille, stimulateur, levier, cylindre qui tourne', 'Une stimulation isolée : une secousse', 'Des stimulations rapprochées : fusion incomplète', 'Des stimulations très rapprochées : tétanos parfait'] },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'myographe', label: 'Le myographe', delay: 0, svgContent: `${PENCIL_DEFS}${defsSvt(MYO)}
      ${MYO_APP.svg}
      <text x="${MYO_APP.plumeX + 325}" y="${MYO_APP.ligneY - 54}" text-anchor="middle" font-size="19" fill="${MUTED}" font-family="${FONT}">stimulateur</text>
      <text x="${MYO_APP.xm - 26}" y="${MYO_APP.ligneY - 92}" text-anchor="end" font-size="19" fill="${ALERT}" font-family="${FONT}">muscle</text>
      <text x="${MYO_APP.cyl[0] + MYO_APP.cyl[2] / 2}" y="${MYO_APP.cyl[1] - 12}" text-anchor="middle" font-size="19" fill="${MUTED}" font-family="${FONT}">cylindre enregistreur</text>
      <text x="${MYO_APP.plumeX + 60}" y="${MYO_APP.ligneY + 30}" font-size="19" fill="${MUTED}" font-family="${FONT}">levier</text>` },
    { id: 'enregistrement', label: 'L’enregistrement', delay: 600, svgContent: `
      <line x1="100" y1="470" x2="862" y2="470" stroke="${INK}" stroke-width="2.5" marker-end="url(#pencilArrow)"/>
      <line x1="100" y1="470" x2="100" y2="364" stroke="${INK}" stroke-width="2.5" marker-end="url(#pencilArrow)"/>
      <text x="108" y="372" font-size="19" fill="${INK}" font-family="${FONT}">tension</text><text x="862" y="500" text-anchor="end" font-size="19" fill="${INK}" font-family="${FONT}">temps</text>
      <path d="${MYO_COURBE}" fill="none" stroke="${PRODUCT}" stroke-width="3" stroke-linejoin="round"/>
      ${MYO_STIM.map(t => `<line x1="${myoX(t).toFixed(1)}" y1="474" x2="${myoX(t).toFixed(1)}" y2="486" stroke="${ATP}" stroke-width="2"/>`).join('')}
      <text x="${myoX(0.1)}" y="412" text-anchor="middle" font-size="19" fill="${INK}" font-family="${FONT}">secousse</text>
      <text x="${myoX(0.63)}" y="402" text-anchor="middle" font-size="19" fill="${INK}" font-family="${FONT}">fusion incomplète</text>
      <text x="${myoX(1.4)}" y="364" text-anchor="middle" font-size="19" fill="${INK}" font-family="${FONT}">tétanos parfait</text>
      <text x="${myoX(0.98)}" y="507" text-anchor="middle" font-size="19" fill="${ATP}" font-family="${FONT}">stimulations</text>` },
  ],
  annotations: [
    { id: 'appareil', x: 20, y: 20, width: 860, height: 300, label: 'Myographe', description: 'Le muscle de grenouille, fixé par le genou, tire sur un levier quand il se contracte ; la plume du levier inscrit sa contraction sur le cylindre qui tourne.', color: MUTED },
    { id: 'frequency', x: 90, y: 345, width: 780, height: 170, label: 'Fréquence des stimulations', description: 'Une stimulation isolée donne une secousse. Quand l’intervalle entre stimulations diminue, les secousses se somment : fusion incomplète, puis tétanos parfait, plus intense.', color: ATP },
  ],
  highlights: [{ id: 'twitch', cx: myoX(0.1), cy: 440, radius: 70, label: 'Secousse' }, { id: 'tetany', cx: myoX(1.4), cy: 420, radius: 120, label: 'Tétanos parfait' }],
};

// 05/12/2026 : le cycle EN MOUVEMENT — filament d'actine en perles orange, filament épais de myosine bleu, une tête
// (cou + domaine moteur) qui se fixe, pivote (l'actine glisse d'un pas), reçoit un ATP, se détache, l'hydrolyse et se réarme.
// Un cycle de 4 s découpé en 16 images ; la légende de l'étape en cours s'allume.
const ACT = 'actomyosine';
const ACT_DUR = 4;
const ACT_N: [number, number] = [445, 292];                                      // le cou part du filament épais
//                 0    1    2    3    4    5    6    7    8    9   10   11   12   13   14   15   16
const ACT_MX = [470, 466, 462, 462, 462, 452, 442, 432, 432, 432, 432, 432, 432, 444, 456, 468, 470];
const ACT_MY = [208, 194, 182, 182, 182, 182, 182, 182, 182, 182, 182, 214, 214, 213, 211, 209, 208];
const ACT_GLISSE = [0, 0, 0, 0, 0, 10, 20, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30];  // l'actine avance d'un pas (2 perles)
const actPhase = (i0: number, i1: number) => Array.from({ length: 17 }, (_, i) => (i >= i0 && i < i1 ? 1 : 0));
const ACT_ADP = [1, 1, 1, 1, 1, 1, 0.4, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1];
const ACT_ATP = [0, 0, 0, 0, 0, 0, 0, 0, 0.3, 1, 1, 1, 1, 0, 0, 0, 0];
const ACT_ATP_X = [620, 620, 620, 620, 620, 620, 620, 620, 570, 510, 478, 478, 478, 490, 502, 514, 620];
const ACT_ATP_Y = [250, 250, 250, 250, 250, 250, 250, 250, 245, 225, 214, 246, 246, 245, 243, 241, 250];
const actActine = (y: number, dec: number) => `<line x1="70" y1="${y}" x2="830" y2="${y}" stroke="#ff7a2f" stroke-width="13" stroke-linecap="round" stroke-dasharray="0 15" stroke-dashoffset="${dec}">${anime('stroke-dashoffset', ACT_GLISSE.map(g => dec + g), ACT_DUR)}</line>`;
const ACT_ETAPES = [['① fixation', 0, 4], ['② pivotement', 4, 8], ['③ ATP : détachement', 8, 12], ['④ hydrolyse : réarmement', 12, 16]] as const;
export const SVT_CROQUIS_CYCLE_ACTOMYOSINE: ScientificSchema = {
  id: 'svt_croquis_cycle_actomyosine', title: 'Cycle actine–myosine et ATP — la tête qui pivote', subject: 'svt',
  keywords: ['muscle', 'actine myosine', 'cycle ponts', 'ATP contraction', 'Ca2+', 'pivotement myosine', 'détachement', 'tête de myosine', 'glissement des filaments', 'تقلص', 'ATP عضلة'],
  metadata: { courseId: 'svt_ch1_muscle', chapter: 'Consommation de la matière organique et libération de l\'énergie', lesson: 'Rôle du muscle strié squelettique dans la conversion de l\'énergie', visualStyle: 'pencil', resourceRole: 'teacher_sketch', learningObjectives: ['Expliquer le cycle des ponts actine–myosine et le rôle de l’ATP'], llmIntents: ['dessiner le cycle actomyosine', 'montrer role ATP contraction', 'animer la tete de myosine qui pivote'], drawingSteps: ['Le filament fin d’actine et le filament épais de myosine', 'Ca²⁺ libère les sites : la tête se fixe', 'Le pivotement fait glisser l’actine', 'Un ATP détache la tête ; son hydrolyse la réarme'] },
  category: 'cycle', viewBox: '0 0 900 520',
  layers: [
    { id: 'filaments', label: 'Actine et myosine', delay: 0, svgContent: `${PENCIL_DEFS}${defsSvt(ACT)}
      <line x1="70" y1="150" x2="830" y2="150" stroke="#b3300c" stroke-width="16" stroke-linecap="round" stroke-opacity="0.5"/>
      ${actActine(144, 0)}${actActine(156, 7.5)}
      <path d="M70 150 C160 134 250 166 340 150 S520 134 610 150 S790 166 830 150" fill="none" stroke="#fbd36a" stroke-width="3" stroke-opacity="0.9">${anime('d', ACT_GLISSE.map(g => `M${70 - g} 150 C${160 - g} 134 ${250 - g} 166 ${340 - g} 150 S${520 - g} 134 ${610 - g} 150 S${790 - g} 166 ${830 - g} 150`), ACT_DUR)}</path>
      <rect x="70" y="292" width="760" height="26" rx="13" fill="url(#${ACT}-myosine)"/>
      <rect x="84" y="296" width="732" height="5" rx="2.5" fill="#fff" fill-opacity="0.35"/>
      ${[160, 250, 340, 560, 650, 740].map(x => `<line x1="${x}" y1="292" x2="${x + 14}" y2="250" stroke="#2563eb" stroke-width="7" stroke-linecap="round"/><ellipse cx="${x + 18}" cy="236" rx="13" ry="17" fill="#4f9bff" stroke="#1e3a8a" stroke-width="1.2" opacity="0.75"/>`).join('')}
      ${billeSvt(ACT, 'calcium', 640, 118, 9)}${billeSvt(ACT, 'calcium', 300, 120, 9)}
      <text x="660" y="104" font-size="19" fill="#e2e8f0" font-family="${FONT}">Ca²⁺</text>
      <text x="840" y="140" text-anchor="end" font-size="19" fill="#ff9a5c" font-family="${FONT}">actine</text>
      <text x="840" y="350" text-anchor="end" font-size="19" fill="#93c5fd" font-family="${FONT}">myosine</text>` },
    { id: 'tete', label: 'La tête qui pivote', delay: 500, svgContent: `
      <line x1="${ACT_N[0]}" y1="${ACT_N[1]}" x2="${ACT_MX[0]}" y2="${ACT_MY[0] + 22}" stroke="#1d4ed8" stroke-width="10" stroke-linecap="round">${anime('x2', ACT_MX, ACT_DUR)}${anime('y2', ACT_MY.map(y => y + 22), ACT_DUR)}</line>
      <ellipse cx="${ACT_MX[0]}" cy="${ACT_MY[0]}" rx="17" ry="23" fill="url(#${ACT}-myosine)" stroke="#1e3a8a" stroke-width="1.5">${anime('cx', ACT_MX, ACT_DUR)}${anime('cy', ACT_MY, ACT_DUR)}</ellipse>
      <ellipse cx="${ACT_MX[0] - 5}" cy="${ACT_MY[0] - 9}" rx="5" ry="7" fill="#fff" fill-opacity="0.4">${anime('cx', ACT_MX.map(x => x - 5), ACT_DUR)}${anime('cy', ACT_MY.map(y => y - 9), ACT_DUR)}</ellipse>
      ${carteAtp(ACT, 0, 0, 'adp', 1.2, { dur: ACT_DUR, x: ACT_MX.map((x, i) => (i >= 6 && i <= 12 ? 370 - 10 * (i - 6) : x + 48)), y: ACT_MY.map((y, i) => (i >= 6 && i <= 12 ? 240 : y + 30)), o: ACT_ADP })}
      ${piSvt(ACT, 0, 0, 1.3, { dur: ACT_DUR, x: ACT_MX.map((x, i) => (i >= 5 && i <= 12 ? 372 : x + 100)), y: ACT_MY.map((y, i) => (i >= 5 && i <= 12 ? 205 : y + 30)), o: ACT_ADP.map((a, i) => (i === 5 ? 0.5 : a)) })}
      ${carteAtp(ACT, 0, 0, 'atp', 1.2, { dur: ACT_DUR, x: ACT_ATP_X, y: ACT_ATP_Y, o: ACT_ATP })}
      ${eclatSvt(ACT, ACT_N[0], ACT_N[1], 0)}
      <path d="M520 104 L420 104" stroke="${PRODUCT}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="470" y="92" text-anchor="middle" font-size="19" fill="${PRODUCT}" font-family="${FONT}">l’actine glisse</text>` },
    { id: 'etapes', label: 'Les quatre étapes', delay: 900, svgContent: `
      ${ACT_ETAPES.map(([t, i0, i1], j) => `<text x="${[95, 270, 480, 745][j]}" y="420" text-anchor="middle" font-size="20" fill="${j === 2 || j === 3 ? ATP : INK}" font-family="${FONT}" opacity="${actPhase(i0, i1)[0] ? 1 : 0.3}">${t}${anime('opacity', actPhase(i0, i1).map(v => 0.3 + 0.7 * v), ACT_DUR)}</text>`).join('')}
      ${ACT_ETAPES.map((_e, j) => `<circle cx="${[95, 270, 480, 745][j]}" cy="450" r="8" fill="${ATP}" opacity="0.3">${anime('opacity', actPhase(ACT_ETAPES[j][1], ACT_ETAPES[j][2]).map(v => 0.25 + 0.75 * v), ACT_DUR)}</circle>`).join('')}
      <path d="M110 470 C300 505 560 505 735 470" fill="none" stroke="${MUTED}" stroke-width="2.5" marker-end="url(#pencilArrow)"/>
      <text x="450" y="512" text-anchor="middle" font-size="19" fill="${MUTED}" font-family="${FONT}">et le cycle recommence</text>` },
  ],
  annotations: [
    { id: 'tete', x: 330, y: 90, width: 300, height: 240, label: 'Tête de myosine', description: 'Grâce au Ca²⁺ qui libère les sites de l’actine, la tête se fixe puis pivote : l’actine glisse vers le centre du sarcomère.', color: '#93c5fd' },
    { id: 'atp', x: 440, y: 395, width: 420, height: 70, label: 'Double rôle de l’ATP', description: 'La fixation d’ATP détache la myosine ; son hydrolyse réarme la tête pour un nouveau cycle.', color: ATP },
  ],
  highlights: [{ id: 'power', cx: 450, cy: 220, radius: 95, label: 'Pivotement' }, { id: 'atp', cx: 520, cy: 230, radius: 90, label: 'ATP' }],
};

// 05/12/2026 : l'expérience, peinte et EN MARCHE — muscle de grenouille contre une pile thermoélectrique, reliée à un
// galvanomètre dont l'aiguille suit la chaleur dégagée : grand coup pendant la secousse (chaleur initiale), petite
// déviation longue pendant la récupération (chaleur retardée), quand O₂ entre et que l'ATP est régénéré. Un curseur
// parcourt les courbes calculées en même temps. Deux échelles de temps : la secousse dure ≈ 0,2 s, la récupération des minutes.
const CHA = 'chaleurs';
const chaG = (t: number, m: number, s: number) => Math.exp(-(((t - m) / s) ** 2) / 2);
const chaInit = (t: number) => chaG(t, 0.05, 0.022) + 0.45 * chaG(t, 0.15, 0.035);           // activation + relâchement
const chaRet = (u: number) => 0.3 * (u / 0.25) * Math.exp(1 - u / 0.25);                    // u : fraction de la récupération
const chaX1 = (t: number) => 455 + (t / 0.4) * 160, chaX2 = (u: number) => 640 + u * 220;
const chaTens = (t: number) => tensionMuscle(t, [0.01]);
const CHA_N1 = 36, CHA_N2 = 30, CHA_GARDE = 4;
const CHA_DUR = 6.5;
const chaEtat = [
  ...Array.from({ length: CHA_N1 }, (_, i) => { const t = (i / CHA_N1) * 0.4; return { x: chaX1(t), h: chaInit(t), T: chaTens(t), rec: 0 }; }),
  ...Array.from({ length: CHA_N2 }, (_, i) => { const u = i / CHA_N2; return { x: chaX2(u), h: chaRet(u), T: 0, rec: 1 }; }),
  ...Array(CHA_GARDE).fill({ x: chaX2(1), h: 0, T: 0, rec: 1 }),
];
chaEtat.push(chaEtat[0]);
const CHA_GALVA: [number, number] = [320, 196];
const chaAiguille = (h: number): [number, number] => { const a = (-60 + 110 * h) * Math.PI / 180; return [CHA_GALVA[0] + 58 * Math.sin(a), CHA_GALVA[1] - 58 * Math.cos(a)]; };
const chaCourbe = (f: (v: number) => [number, number], n = 120) => 'M' + Array.from({ length: n + 1 }, (_, i) => f(i / n).map(v => v.toFixed(1)).join(' ')).join(' L');
const CHA_O2 = [0, 1, 2, 3].map(j => chaEtat.map((e, i) => (e.rec ? 1 : 0) * (((i + j * 8) % 30) / 30)));
export const SVT_CROQUIS_CHALEURS_MUSCLE: ScientificSchema = {
  id: 'svt_croquis_chaleurs_muscle', title: 'Chaleurs du muscle — la pile thermoélectrique', subject: 'svt',
  keywords: ['chaleur musculaire', 'chaleur initiale', 'chaleur retardée', 'myogramme chaleur', 'O2 récupération', 'glycogène lactate', 'phénomènes chimiques contraction', 'thermopile', 'galvanomètre'],
  metadata: { courseId: 'svt_ch1_muscle', chapter: 'Consommation de la matière organique et libération de l\'énergie', lesson: 'Rôle du muscle strié squelettique dans la conversion de l\'énergie', visualStyle: 'pencil', resourceRole: 'teacher_sketch', learningObjectives: ['Exploiter les phénomènes thermiques et chimiques associés à la contraction'], llmIntents: ['dessiner chaleur initiale et retardée', 'relier myogramme chaleur oxygen', 'montrer la mesure de la chaleur du muscle'], drawingSteps: ['Le muscle contre une pile thermoélectrique reliée à un galvanomètre', 'La secousse et la chaleur initiale, pendant la contraction et le relâchement', 'La chaleur retardée, pendant la récupération', 'O₂ consommé : l’ATP est régénéré'] },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'montage', label: 'La mesure', delay: 0, svgContent: `${PENCIL_DEFS}${defsSvt(CHA)}
      <rect x="60" y="48" width="160" height="9" rx="3" fill="url(#${CHA}-metalv)"/><rect x="56" y="48" width="10" height="300" rx="3" fill="url(#${CHA}-metal)"/><rect x="20" y="340" width="110" height="14" rx="4" fill="url(#${CHA}-metalv)"/>
      ${muscleGrenouille(CHA, 160, 66, 150, chaEtat.map(e => e.T * 9), CHA_DUR, 1.1)}
      <rect x="112" y="128" width="22" height="70" rx="4" fill="#3f3f46" stroke="#a1a1aa" stroke-width="1.5"/>
      ${[138, 152, 166, 180].map(y => `<line x1="114" y1="${y}" x2="132" y2="${y}" stroke="#f59e0b" stroke-width="2"/>`).join('')}
      <path d="M112 150 C70 150 70 300 150 300 S280 300 285 232" fill="none" stroke="#ef4444" stroke-width="2.2"/>
      <path d="M112 176 C84 182 90 318 170 318 S330 318 340 232" fill="none" stroke="#64748b" stroke-width="2.2"/>
      <rect x="250" y="122" width="140" height="110" rx="14" fill="url(#${CHA}-bois)" stroke="#3b2416" stroke-width="2"/>
      <path d="M268 210 A60 60 0 0 1 372 210 L372 214 L268 214 Z" fill="#fafaf9" stroke="#a8a29e" stroke-width="1.5"/>
      ${[-60, -30, 0, 30, 60].map(d => { const a = d * Math.PI / 180; return `<line x1="${(CHA_GALVA[0] + 50 * Math.sin(a)).toFixed(1)}" y1="${(CHA_GALVA[1] - 50 * Math.cos(a)).toFixed(1)}" x2="${(CHA_GALVA[0] + 58 * Math.sin(a)).toFixed(1)}" y2="${(CHA_GALVA[1] - 58 * Math.cos(a)).toFixed(1)}" stroke="#44403c" stroke-width="2"/>`; }).join('')}
      <line x1="${CHA_GALVA[0]}" y1="${CHA_GALVA[1]}" x2="${chaAiguille(0)[0].toFixed(1)}" y2="${chaAiguille(0)[1].toFixed(1)}" stroke="#b91c1c" stroke-width="2.6" stroke-linecap="round">${anime('x2', chaEtat.map(e => chaAiguille(e.h)[0]), CHA_DUR)}${anime('y2', chaEtat.map(e => chaAiguille(e.h)[1]), CHA_DUR)}</line>
      <circle cx="${CHA_GALVA[0]}" cy="${CHA_GALVA[1]}" r="6" fill="#1c1917"/>
      ${CHA_O2.map((op, j) => o2Svt(CHA, 0, 0, 1, { dur: CHA_DUR, x: op.map(f => 238 - f * 58), y: op.map(f => 84 + j * 24 + f * 20), o: op.map((f, i) => (chaEtat[i].rec ? Math.min(1, 4 * f * (1 - f) * 1.6) : 0)) })).join('')}
      ${carteAtp(CHA, 218, 252, 'atp', 1.2, { dur: CHA_DUR, o: chaEtat.map((e, i) => (e.rec ? Math.min(1, (i - CHA_N1) / 20) : Math.max(0, 1 - i / 10))) })}
      ${carteAtp(CHA, 218, 252, 'adp', 1.2, { dur: CHA_DUR, o: chaEtat.map((e, i) => (e.rec ? Math.max(0, 1 - (i - CHA_N1) / 20) : Math.min(1, i / 10))) })}
      <text x="320" y="110" text-anchor="middle" font-size="19" fill="${INK}" font-family="${FONT}">galvanomètre</text>
      <text x="20" y="400" font-size="19" fill="#f59e0b" font-family="${FONT}">pile thermoélectrique</text>
      <path d="M100 384 L118 202" stroke="#f59e0b" stroke-width="1.8"/>` },
    { id: 'courbes', label: 'Secousse et chaleurs', delay: 600, svgContent: `
      <line x1="455" y1="400" x2="872" y2="400" stroke="${INK}" stroke-width="2.5" marker-end="url(#pencilArrow)"/>
      <line x1="455" y1="400" x2="455" y2="60" stroke="${INK}" stroke-width="2.5" marker-end="url(#pencilArrow)"/>
      <path d="M620 392 L630 408 M628 392 L638 408" stroke="${INK}" stroke-width="2.5"/>
      <text x="535" y="428" text-anchor="middle" font-size="19" fill="${MUTED}" font-family="${FONT}">≈ 0,2 s</text>
      <text x="750" y="428" text-anchor="middle" font-size="19" fill="${MUTED}" font-family="${FONT}">plusieurs minutes</text>
      <path d="${chaCourbe(v => [chaX1(v * 0.4), 230 - chaTens(v * 0.4) * 110])}" fill="none" stroke="${INK}" stroke-width="3.5"/>
      <text x="${chaX1(0.16)}" y="112" font-size="19" fill="${INK}" font-family="${FONT}">secousse</text>
      <path d="${chaCourbe(v => [chaX1(v * 0.4), 400 - chaInit(v * 0.4) * 120])}" fill="none" stroke="${ALERT}" stroke-width="3.5"/>
      <text x="${chaX1(0.2)}" y="272" font-size="19" fill="${ALERT}" font-family="${FONT}">chaleur initiale</text>
      <path d="${chaCourbe(v => [chaX2(v), 400 - chaRet(v) * 120])}" fill="none" stroke="${OXYGEN}" stroke-width="3.5"/>
      <text x="${chaX2(0.32)}" y="342" font-size="19" fill="${OXYGEN}" font-family="${FONT}">chaleur retardée</text>
      <line x1="${chaEtat[0].x}" y1="70" x2="${chaEtat[0].x}" y2="400" stroke="${ATP}" stroke-width="2" stroke-dasharray="5 5">${anime('x1', chaEtat.map(e => e.x), CHA_DUR)}${anime('x2', chaEtat.map(e => e.x), CHA_DUR)}</line>` },
    { id: 'chimie', label: 'Bilan chimique', delay: 1100, svgContent: `
      <text x="535" y="470" text-anchor="middle" font-size="20" fill="${ATP}" font-family="${FONT}">ATP → ADP + Pi</text>
      <text x="750" y="470" text-anchor="middle" font-size="20" fill="${OXYGEN}" font-family="${FONT}">O₂ consommé</text>
      <text x="750" y="500" text-anchor="middle" font-size="19" fill="${PRODUCT}" font-family="${FONT}">ATP régénéré</text>
      <text x="214" y="70" font-size="19" fill="${OXYGEN}" font-family="${FONT}">O₂</text>` },
  ],
  annotations: [{ id: 'initial', x: 440, y: 240, width: 190, height: 175, label: 'Chaleur initiale', description: 'Elle accompagne la contraction et le relâchement, liés à l’utilisation immédiate de l’ATP.', color: ALERT }, { id: 'delayed', x: 635, y: 290, width: 240, height: 125, label: 'Chaleur retardée', description: 'Elle apparaît pendant la récupération et dépend surtout des réactions oxydatives utilisant O₂ : l’ATP et la phosphocréatine sont régénérés.', color: OXYGEN }],
  highlights: [{ id: 'initial', cx: 520, cy: 340, radius: 100, label: 'Chaleur initiale' }, { id: 'delayed', cx: 740, cy: 360, radius: 120, label: 'Chaleur retardée' }],
};

// 05/12/2026 (l'utilisateur) : « mieux de mettre des athlètes et des personnages au lieu de mettre seulement du texte ;
// toujours privilégier le réalisme », puis « il doit courir comme sur le tapis roulant ». Les trois filières sont trois coureurs peints qui courent sur place (sprint, 400 m, marathon), chacun
// avec son chrono et la réserve de sa filière ; la craie ne garde que le nom de la filière et deux mots.
const FIL = 'filieres';
export const SVT_CROQUIS_FILIERES_MUSCLE: ScientificSchema = {
  id: 'svt_croquis_filieres_muscle', title: 'Filières de régénération de l’ATP — trois coureurs', subject: 'svt',
  keywords: ['filières énergétiques', 'phosphocréatine', 'glycolyse anaérobie', 'respiration aérobie', 'effort bref intense prolongé', 'ATP muscle', 'sprint', 'marathon', '400 m'],
  metadata: { courseId: 'svt_ch1_muscle', chapter: 'Consommation de la matière organique et libération de l\'énergie', lesson: 'Rôle du muscle strié squelettique dans la conversion de l\'énergie', visualStyle: 'pencil', resourceRole: 'teacher_sketch', learningObjectives: ['Identifier la filière de régénération de l’ATP selon l’effort'], llmIntents: ['dessiner les filieres du muscle', 'comparer effort bref intense prolonge', 'sprinteur marathonien filiere'], drawingSteps: ['Trois coureurs : sprint de 10 s, 400 m d’une minute, marathon de deux heures', 'Sous chacun, la filière qui régénère son ATP', 'La réserve de chaque filière : petite, moyenne, énorme', 'La flèche de la durée de l’effort'] },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'coureurs', label: 'Trois efforts', delay: 0, svgContent: `${PENCIL_DEFS}${defsPeinture(FIL)}
      ${solQuiDefile(FIL, 30, 270, 252, { periode: 0.22 })}${solQuiDefile(FIL, 330, 570, 252, { periode: 0.34 })}${solQuiDefile(FIL, 630, 870, 252, { route: true, periode: 0.9 })}
      ${coureur(FIL, 130, 258, { pose: 'sprint', echelle: 1.2, maillot: ATP, foulee: 0.42 })}
      ${coureur(FIL, 440, 258, { pose: 'demi_fond', echelle: 1.2, maillot: ALERT, foulee: 0.56 })}
      ${coureur(FIL, 745, 258, { pose: 'endurance', echelle: 1.2, maillot: OXYGEN, foulee: 0.8 })}
      <text x="40" y="74" font-size="19" fill="${MUTED}" font-family="${FONT}">100 m</text><text x="340" y="74" font-size="19" fill="${MUTED}" font-family="${FONT}">400 m</text><text x="640" y="74" font-size="19" fill="${MUTED}" font-family="${FONT}">marathon</text>
      ${chrono(FIL, 245, 80, 27, '10 s', ATP)}${chrono(FIL + 'b', 545, 80, 27, '1 min', ALERT)}${chrono(FIL + 'c', 845, 80, 27, '2 h', OXYGEN)}` },
    { id: 'filieres', label: 'Trois filières', delay: 600, svgContent: `
      <text x="150" y="318" text-anchor="middle" font-size="23" fill="${ATP}" font-family="${FONT}">Phosphocréatine</text>
      <text x="150" y="346" text-anchor="middle" font-size="18" fill="${INK}" font-family="${FONT}">très rapide</text>
      <text x="450" y="318" text-anchor="middle" font-size="23" fill="${ALERT}" font-family="${FONT}">Glycolyse anaérobie</text>
      <text x="450" y="346" text-anchor="middle" font-size="18" fill="${INK}" font-family="${FONT}">rapide · sans O₂ → lactate</text>
      <text x="750" y="318" text-anchor="middle" font-size="23" fill="${OXYGEN}" font-family="${FONT}">Respiration</text>
      <text x="750" y="346" text-anchor="middle" font-size="18" fill="${INK}" font-family="${FONT}">lente · avec O₂</text>` },
    { id: 'reserves', label: 'Réserves', delay: 1100, svgContent: `
      ${reservoir(FIL, 'pc', 132, 392, 36, 52, 0.18, ATP)}<text x="182" y="428" font-size="17" fill="${MUTED}" font-family="${FONT}">réserve faible</text>
      ${reservoir(FIL, 'gly', 402, 372, 36, 72, 0.5, ALERT)}<text x="452" y="418" font-size="17" fill="${MUTED}" font-family="${FONT}">moyenne</text>
      ${reservoir(FIL, 'resp', 690, 362, 36, 82, 1, OXYGEN)}<text x="740" y="412" font-size="17" fill="${MUTED}" font-family="${FONT}">très grande</text>
      <line x1="60" y1="470" x2="850" y2="470" stroke="${INK}" stroke-width="3" marker-end="url(#pencilArrow)"/>
      <text x="845" y="503" text-anchor="end" font-size="20" fill="${INK}" font-family="${FONT}">durée de l’effort</text>` },
  ],
  annotations: [{ id: 'pc', x: 30, y: 40, width: 250, height: 410, label: 'Phosphocréatine', description: 'Régénère très vite l’ATP mais ses réserves sont faibles : le sprint de quelques secondes.', color: ATP }, { id: 'anaerobic', x: 325, y: 40, width: 250, height: 410, label: 'Glycolyse anaérobie', description: 'Fournit rapidement peu d’ATP et produit du lactate : l’effort intense d’environ une minute.', color: ALERT }, { id: 'aerobic', x: 620, y: 40, width: 250, height: 410, label: 'Respiration', description: 'Fournit durablement beaucoup d’ATP en présence de dioxygène : l’effort prolongé.', color: OXYGEN }],
  highlights: [{ id: 'short', cx: 150, cy: 220, radius: 130, label: 'Très bref' }, { id: 'long', cx: 750, cy: 220, radius: 130, label: 'Prolongé' }],
};

export const SVT_ENERGY_PENCIL_SKETCHES = [
  SVT_CROQUIS_CELLULE_MITOCHONDRIE,
  SVT_CROQUIS_ATP_ADP,
  SVT_CROQUIS_EXPERIENCE_LEVURES,
  SVT_CROQUIS_GLYCOLYSE,
  SVT_CROQUIS_MITOCHONDRIE,
  SVT_CROQUIS_KREBS,
  SVT_CROQUIS_CHAINE_RESPIRATOIRE,
  SVT_CROQUIS_RESPIRATION_FERMENTATION,
  SVT_CROQUIS_BILAN_RESPIRATION,
  SVT_CROQUIS_HIERARCHIE_MUSCLE,
  SVT_CROQUIS_MYOGRAMMES,
  SVT_CROQUIS_CYCLE_ACTOMYOSINE,
  SVT_CROQUIS_CHALEURS_MUSCLE,
  SVT_CROQUIS_FILIERES_MUSCLE,
] as const;
