import type { ScientificSchema } from './types';
import { BAC_PENCIL, BAC_PENCIL_FONT } from './pencilPalette';
import {
  anime, ballonSvt, billeSvt, brasSvt, bullesSvt, carteAtp, celluleSvt, co2Svt, defsPeinture, defsSvt, echantillons,
  eclatSvt, electronSvt, erlenmeyerSvt, ethanolSvt, glucoseSvt, h2oSvt, lactiqueSvt, levureSvt, mitochondrieSvt,
  myofibrilleSvt, o2Svt, protonSvt, pyruvateSvt, taxiSvt,
} from './peintureSvg';

// ── SVT énergie et muscle : objets peints et animés (voir peintureSvg) ──
const EN_INK = BAC_PENCIL.ink;
const EN_MUTED = BAC_PENCIL.muted;
const EN_ATP = BAC_PENCIL.control;
const EN_ALERT = BAC_PENCIL.alert;
const EN_FONT = BAC_PENCIL_FONT;
const EN_DEFS = `
  <defs>
    <marker id="enArrow" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
      <path d="M0,0 L9,3.5 L0,7" fill="none" stroke="${EN_INK}" stroke-width="1.4"/>
    </marker>
  </defs>`;

// ═══════════════════════════════════════════════════════════════
// SVT — Ch1: Consommation matière organique & flux d'énergie
// ═══════════════════════════════════════════════════════════════

export const svt_glycolyse: ScientificSchema = {
  id: 'svt_glycolyse',
  title: 'La Glycolyse — Dégradation du glucose',
  subject: 'svt',
  keywords: ['glycolyse', 'glucose', 'pyruvate', 'atp', 'cytoplasme', 'تحلل سكري', 'التحلل السكري', 'dégradation'],
  category: 'process',
  viewBox: '0 0 800 600',
  backgroundColor: '#f0f9ff',
  layers: [
    { id: 'bg', label: 'Fond', delay: 0, svgContent: `
      <rect x="40" y="40" width="720" height="520" rx="24" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5" opacity="0.35"/>
      <text x="400" y="78" text-anchor="middle" font-size="26" font-weight="bold" fill="#0c4a6e" font-family="system-ui">LA GLYCOLYSE</text>
      <text x="400" y="102" text-anchor="middle" font-size="14" fill="#64748b" font-family="system-ui">Dégradation du glucose dans le cytoplasme — التحلل السكري</text>
    `},
    { id: 'glucose', label: 'Glucose', delay: 300, svgContent: `
      <rect x="290" y="125" width="220" height="50" rx="14" fill="url(#grad_blue)" stroke="#2563eb" stroke-width="2"/>
      <text x="400" y="156" text-anchor="middle" font-size="18" font-weight="bold" fill="white" font-family="system-ui">Glucose C₆H₁₂O₆</text>
      <circle cx="255" cy="150" r="20" fill="#fbbf24" stroke="#d97706" stroke-width="2"/>
      <text x="255" y="156" text-anchor="middle" font-size="13" font-weight="bold" fill="#92400e" font-family="system-ui">C6</text>
    `},
    { id: 'phase1', label: 'Phase activation', delay: 600, svgContent: `
      <line x1="400" y1="175" x2="400" y2="215" stroke="#ef4444" stroke-width="2.5" marker-end="url(#arrowRed)"/>
      <rect x="300" y="220" width="200" height="42" rx="10" fill="#fef2f2" stroke="#ef4444" stroke-width="2"/>
      <text x="400" y="246" text-anchor="middle" font-size="14" font-weight="600" fill="#dc2626" font-family="system-ui">Phase d'activation</text>
      <text x="540" y="240" font-size="14" font-weight="bold" fill="#ef4444" font-family="system-ui">−2 ATP</text>
    `},
    { id: 'clivage', label: 'Clivage', delay: 900, svgContent: `
      <line x1="400" y1="262" x2="400" y2="300" stroke="#8b5cf6" stroke-width="2.5" marker-end="url(#arrowPurple)"/>
      <rect x="275" y="305" width="110" height="38" rx="8" fill="#f5f3ff" stroke="#8b5cf6" stroke-width="2"/>
      <text x="330" y="329" text-anchor="middle" font-size="13" font-weight="600" fill="#7c3aed" font-family="system-ui">G3P (C₃)</text>
      <rect x="415" y="305" width="110" height="38" rx="8" fill="#f5f3ff" stroke="#8b5cf6" stroke-width="2"/>
      <text x="470" y="329" text-anchor="middle" font-size="13" font-weight="600" fill="#7c3aed" font-family="system-ui">G3P (C₃)</text>
      <text x="400" y="298" text-anchor="middle" font-size="11" fill="#8b5cf6" font-family="system-ui">Clivage → 2 trioses</text>
    `},
    { id: 'phase2', label: 'Phase rendement', delay: 1200, svgContent: `
      <line x1="330" y1="343" x2="330" y2="385" stroke="#16a34a" stroke-width="2" marker-end="url(#arrowGreen)"/>
      <line x1="470" y1="343" x2="470" y2="385" stroke="#16a34a" stroke-width="2" marker-end="url(#arrowGreen)"/>
      <rect x="275" y="390" width="250" height="42" rx="10" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/>
      <text x="400" y="416" text-anchor="middle" font-size="14" font-weight="600" fill="#15803d" font-family="system-ui">Phase de rendement</text>
      <text x="560" y="405" font-size="14" font-weight="bold" fill="#16a34a" font-family="system-ui">+4 ATP</text>
      <text x="560" y="425" font-size="12" fill="#0891b2" font-family="system-ui">+2 NADH,H⁺</text>
    `},
    { id: 'pyruvate', label: 'Pyruvate', delay: 1500, svgContent: `
      <line x1="400" y1="432" x2="400" y2="465" stroke="#ea580c" stroke-width="2.5" marker-end="url(#arrowOrange)"/>
      <rect x="280" y="470" width="240" height="50" rx="14" fill="url(#grad_orange)" stroke="#ea580c" stroke-width="2"/>
      <text x="400" y="501" text-anchor="middle" font-size="18" font-weight="bold" fill="white" font-family="system-ui">2 Pyruvate C₃H₄O₃</text>
    `},
    { id: 'bilan', label: 'Bilan', delay: 1800, svgContent: `
      <rect x="60" y="430" width="175" height="110" rx="12" fill="#fefce8" stroke="#ca8a04" stroke-width="2"/>
      <text x="148" y="458" text-anchor="middle" font-size="15" font-weight="bold" fill="#854d0e" font-family="system-ui">BILAN NET</text>
      <text x="148" y="485" text-anchor="middle" font-size="22" font-weight="bold" fill="#16a34a" font-family="system-ui">+2 ATP</text>
      <text x="148" y="510" text-anchor="middle" font-size="13" fill="#0891b2" font-family="system-ui">+2 NADH,H⁺</text>
      <text x="148" y="530" text-anchor="middle" font-size="12" fill="#64748b" font-family="system-ui">+2 Pyruvate</text>
    `},
  ],
  annotations: [
    { id: 'a1', x: 290, y: 125, width: 220, height: 50, label: 'Glucose', description: 'Molécule à 6 carbones (hexose) — substrat initial de la glycolyse', color: '#2563eb' },
    { id: 'a2', x: 300, y: 220, width: 200, height: 42, label: 'Phase activation', description: '2 ATP investis pour phosphoryler le glucose et le préparer au clivage', color: '#ef4444' },
    { id: 'a3', x: 275, y: 305, width: 250, height: 38, label: 'Clivage', description: 'Le fructose-1,6-bisphosphate est coupé en 2 trioses-phosphate (G3P)', color: '#8b5cf6' },
    { id: 'a4', x: 275, y: 390, width: 250, height: 42, label: 'Phase rendement', description: 'Oxydation de 2 G3P produit 4 ATP et 2 NADH,H⁺', color: '#16a34a' },
    { id: 'a5', x: 280, y: 470, width: 240, height: 50, label: 'Pyruvate', description: '2 pyruvates (C₃) — iront vers le cycle de Krebs (aérobie) ou la fermentation (anaérobie)', color: '#ea580c' },
  ],
  highlights: [
    { id: 'h1', cx: 400, cy: 150, radius: 120, label: 'Glucose' },
    { id: 'h2', cx: 400, cy: 495, radius: 130, label: 'Pyruvate' },
  ],
};

// 05/12/2026 : une vraie cellule peinte, et dedans une vraie mitochondrie. Le glucose entre et se coupe dans le
// cytoplasme (2 ATP) ; le pyruvate passe dans la matrice où la roue de Krebs tourne (CO₂ sort, NADH,H⁺ part) ; sur la
// crête, les e⁻ filent jusqu'à O₂, les H⁺ passent dans la crête, l'ATP pleut et H₂O sort.
const RC = 'respcell';
const RC_DUR = 4;
const RC_ROUE: [number, number] = [478, 345];
const rcRoue = (j: number) => Array.from({ length: 13 }, (_, i) => { const a = 2 * Math.PI * (i / 12 + j / 4); return [RC_ROUE[0] + 40 * Math.cos(a), RC_ROUE[1] + 40 * Math.sin(a)] as [number, number]; });
const rcTrajet = (pts: [number, number][], o: number[]) => ({ x: pts.map(q => q[0]), y: pts.map(q => q[1]), o });
export const svt_respiration_cellulaire: ScientificSchema = {
  id: 'svt_respiration_cellulaire',
  title: 'Respiration cellulaire — vue d\'ensemble',
  subject: 'svt',
  keywords: ['respiration', 'cellulaire', 'aérobie', 'mitochondrie', 'krebs', 'chaîne respiratoire', 'atp', 'oxygène', 'تنفس خلوي', 'السلسلة التنفسية', 'respiration cellulaire', 'glycolyse'],
  category: 'process',
  viewBox: '0 0 900 620',
  layers: [
    { id: 'cellule', label: 'La cellule et sa mitochondrie', delay: 0, svgContent: `
      ${EN_DEFS}${defsSvt(RC)}
      ${celluleSvt(RC, 450, 345, 425, 235, { noyau: [118, 455, 42], graine: 3, grains: 90 })}
      ${mitochondrieSvt(RC, 628, 345, 222, 158, { cretes: 2, graine: 4 })}
      <text x="450" y="46" text-anchor="middle" font-size="24" fill="${EN_INK}" font-family="${EN_FONT}">C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O</text>
      <text x="628" y="176" text-anchor="middle" font-size="20" fill="#fb923c" font-family="${EN_FONT}">mitochondrie</text>
      <text x="240" y="420" text-anchor="middle" font-size="20" fill="#86efac" font-family="${EN_FONT}">cytoplasme</text>` },
    { id: 'glycolyse', label: 'Glycolyse', delay: 500, svgContent: `
      ${glucoseSvt(RC, 0, 0, 0.62, { dur: RC_DUR, ...rcTrajet([[40, 150], [95, 182], [150, 215], [150, 215], [150, 215], [150, 215], [150, 215], [150, 215], [40, 150]], [0, 1, 1, 1, 0, 0, 0, 0, 0]) })}
      ${[-1, 1].map(s => pyruvateSvt(RC, 0, 0, 0.62, { dur: RC_DUR, ...rcTrajet([[150, 215], [150, 215], [150, 215], [150, 215], [160, 215 + 22 * s], [240, 262 + 20 * s], [320, 300 + 18 * s], [400, 338 + 12 * s], [150, 215]], [0, 0, 0, 0, 1, 1, 1, 0, 0]) })).join('')}
      ${[0, 1].map(i => carteAtp(RC, 0, 0, 'atp', 0.8, { dur: RC_DUR, ...rcTrajet([[150, 250], [150, 250], [150, 250], [150, 250], [150 - i * 56, 280], [135 - i * 56, 310], [120 - i * 56, 340], [105 - i * 56, 370], [150, 250]], [0, 0, 0, 0, 1, 1, 1, 0, 0]) })).join('')}
      <text x="36" y="128" font-size="20" fill="#facc15" font-family="${EN_FONT}">glucose</text>
      <text x="196" y="196" font-size="21" fill="${EN_INK}" font-family="${EN_FONT}">glycolyse</text>
      <text x="300" y="250" font-size="19" fill="#facc15" font-family="${EN_FONT}">pyruvate</text>
      <text x="40" y="404" font-size="20" fill="${EN_ATP}" font-family="${EN_FONT}">2 ATP</text>` },
    { id: 'krebs', label: 'Cycle de Krebs', delay: 1000, svgContent: `
      <circle cx="${RC_ROUE[0]}" cy="${RC_ROUE[1]}" r="40" fill="none" stroke="#fde68a" stroke-width="7" stroke-opacity="0.85" stroke-dasharray="20 11.4">${anime('stroke-dashoffset', [0, -62.8], RC_DUR / 2)}</circle>
      ${[0, 1, 2, 3].map(j => { const r = rcRoue(j); return billeSvt(RC, 'carbone', 0, 0, 8, { dur: RC_DUR, x: r.map(q => q[0]), y: r.map(q => q[1]) }); }).join('')}
      ${[0, 2].map(d => co2Svt(RC, 0, 0, 0.85, { dur: RC_DUR, debut: -d, ...rcTrajet([[490, 300], [520, 230], [545, 150], [565, 80]], [0, 1, 1, 0]) })).join('')}
      ${[0, 1.33, 2.66].map(d => taxiSvt(RC, 0, 0, 'nad', true, 0.75, { dur: RC_DUR, debut: -d, ...rcTrajet([[505, 385], [580, 430], [660, 420], [735, 405]], [0, 1, 1, 0]) })).join('')}
      ${carteAtp(RC, 0, 0, 'atp', 0.8, { dur: RC_DUR, debut: -1, ...rcTrajet([[460, 395], [440, 450], [420, 505], [400, 560]], [0, 1, 1, 0]) })}
      <path d="M440 380 L388 520" stroke="${EN_MUTED}" stroke-width="1.6"/>
      <text x="380" y="545" text-anchor="end" font-size="20" fill="${EN_INK}" font-family="${EN_FONT}">cycle de Krebs</text>
      <text x="380" y="572" text-anchor="end" font-size="20" fill="${EN_ATP}" font-family="${EN_FONT}">2 ATP</text>
      <text x="574" y="76" font-size="20" fill="${EN_INK}" font-family="${EN_FONT}">CO₂</text>` },
    { id: 'chaine', label: 'Chaîne respiratoire', delay: 1500, svgContent: `
      ${[0, 1, 2, 3].map(i => electronSvt(RC, 0, 0, 0.8, { dur: RC_DUR, debut: -i, ...rcTrajet([[732, 470], [732, 420], [732, 370], [732, 320], [760, 300]], [0, 1, 1, 1, 0]) })).join('')}
      ${[0, 1, 2].map(i => protonSvt(RC, 0, 0, 0.75, { dur: RC_DUR, debut: -i * 1.33, ...rcTrajet([[760, 400], [705, 380], [693, 430], [693, 488]], [0, 1, 1, 0]) })).join('')}
      ${[0, 2].map(d => o2Svt(RC, 0, 0, 0.85, { dur: RC_DUR, debut: -d, ...rcTrajet([[892, 250], [850, 272], [805, 292], [768, 305]], [0, 1, 1, 0]) })).join('')}
      ${[0, 2].map(d => h2oSvt(RC, 0, 0, 1.1, { dur: RC_DUR, debut: -d - 1, ...rcTrajet([[775, 320], [810, 380], [840, 460], [860, 560]], [0, 1, 1, 0]) })).join('')}
      ${[0, 1, 2, 3, 4, 5].map(i => carteAtp(RC, 0, 0, 'atp', 0.8, { dur: RC_DUR, debut: -i * 0.66, ...rcTrajet([[700, 500], [660, 530], [610, 560], [560, 592]], [0, 1, 1, 0]) })).join('')}
      <text x="888" y="236" text-anchor="end" font-size="20" fill="#fca5a5" font-family="${EN_FONT}">O₂</text>
      <text x="868" y="590" text-anchor="end" font-size="20" fill="#7dd3fc" font-family="${EN_FONT}">H₂O</text>
      <path d="M745 285 L790 172" stroke="${EN_MUTED}" stroke-width="1.6"/>
      <text x="870" y="140" text-anchor="end" font-size="20" fill="${EN_INK}" font-family="${EN_FONT}">chaîne</text>
      <text x="870" y="164" text-anchor="end" font-size="20" fill="${EN_INK}" font-family="${EN_FONT}">respiratoire</text>
      <text x="600" y="612" text-anchor="end" font-size="20" fill="${EN_ATP}" font-family="${EN_FONT}">32 à 34 ATP</text>
      <text x="40" y="612" font-size="21" fill="${EN_ATP}" font-family="${EN_FONT}">total ≈ 36 à 38 ATP / glucose</text>` },
  ],
  annotations: [
    { id: 'a1', x: 30, y: 120, width: 300, height: 300, label: 'Glycolyse', cle: 'cytoplasme : glucose → 2 pyruvates, 2 ATP', description: 'Dans le cytoplasme, le glucose (C₆) est coupé en 2 acides pyruviques (C₃). Bilan : 2 ATP et 2 NADH,H⁺.', color: '#2563eb' },
    { id: 'a2', x: 430, y: 300, width: 100, height: 100, label: 'Cycle de Krebs', cle: 'matrice : CO₂, NADH,H⁺, FADH₂, 2 ATP', description: 'Dans la matrice mitochondriale, le pyruvate est oxydé complètement : le carbone part en CO₂, les transporteurs sont réduits. Pour 2 tours : 2 ATP, 8 NADH,H⁺ (avec la formation de l’acétyl-CoA) et 2 FADH₂.', color: '#16a34a' },
    { id: 'a3', x: 670, y: 290, width: 120, height: 220, label: 'Chaîne respiratoire', cle: 'membrane interne : O₂ → H₂O, 32 à 34 ATP', description: 'Sur la membrane interne, les électrons des transporteurs réduits vont jusqu’à O₂, accepteur final, qui devient H₂O ; le flux de H⁺ fait tourner l’ATP synthase : 32 à 34 ATP.', color: '#dc2626' },
  ],
  highlights: [
    { id: 'h1', cx: 150, cy: 240, radius: 110, label: 'Glycolyse' },
    { id: 'h2', cx: RC_ROUE[0], cy: RC_ROUE[1], radius: 60, label: 'Krebs' },
    { id: 'h3', cx: 720, cy: 400, radius: 110, label: 'Chaîne respiratoire' },
  ],
};

// 05/12/2026 : la glycolyse commune en haut (le glucose se coupe, 2 ATP), puis deux scènes réelles : à gauche un bras qui
// soulève un haltère, le pyruvate y devient acide lactique ; à droite la levure fermente dans l'erlenmeyer, le ballon se
// gonfle de CO₂ et l'éthanol s'accumule. Les NADH,H⁺ descendent et remontent en NAD⁺ : le recyclage qui fait tourner tout.
const FE = 'ferment';
const FE_DUR = 4;
const feTrajet = (pts: [number, number][], o: number[]) => ({ x: pts.map(q => q[0]), y: pts.map(q => q[1]), o });
export const svt_fermentation: ScientificSchema = {
  id: 'svt_fermentation',
  title: 'Fermentation — voies anaérobies',
  subject: 'svt',
  keywords: ['fermentation', 'anaérobie', 'lactique', 'alcoolique', 'éthanol', 'sans oxygène', 'تخمر', 'comparaison', 'fermentation lactique', 'fermentation alcoolique', 'levure'],
  category: 'comparison',
  viewBox: '0 0 850 520',
  layers: [
    { id: 'commun', label: 'Glycolyse commune', delay: 0, svgContent: `
      ${EN_DEFS}${defsPeinture(FE)}${defsSvt(FE)}
      ${glucoseSvt(FE, 0, 0, 0.62, { dur: FE_DUR, ...feTrajet([[425, 20], [425, 52], [425, 52], [425, 52], [425, 52], [425, 52], [425, 52], [425, 52], [425, 20]], [0, 1, 1, 0, 0, 0, 0, 0, 0]) })}
      ${pyruvateSvt(FE, 0, 0, 0.62, { dur: FE_DUR, ...feTrajet([[425, 52], [425, 52], [425, 52], [400, 90], [350, 135], [300, 180], [255, 225], [255, 225], [425, 52]], [0, 0, 0, 1, 1, 1, 1, 0, 0]) })}
      ${pyruvateSvt(FE, 0, 0, 0.62, { dur: FE_DUR, ...feTrajet([[425, 52], [425, 52], [425, 52], [450, 90], [500, 135], [550, 180], [595, 225], [595, 225], [425, 52]], [0, 0, 0, 1, 1, 1, 1, 0, 0]) })}
      ${[0, 1].map(i => carteAtp(FE, 0, 0, 'atp', 0.8, { dur: FE_DUR, ...feTrajet([[425, 80], [425, 80], [425, 80], [425, 105], [425 + (i ? 29 : -29), 130], [425 + (i ? 29 : -29), 150], [425 + (i ? 29 : -29), 150], [425, 80], [425, 80]], [0, 0, 0, 1, 1, 1, 0, 0, 0]) })).join('')}
      <text x="490" y="40" font-size="20" fill="#facc15" font-family="${EN_FONT}">glucose</text>
      <text x="360" y="40" text-anchor="end" font-size="21" fill="${EN_INK}" font-family="${EN_FONT}">glycolyse</text>
      <text x="425" y="186" text-anchor="middle" font-size="20" fill="${EN_ATP}" font-family="${EN_FONT}">2 ATP</text>
      <text x="425" y="212" text-anchor="middle" font-size="19" fill="#facc15" font-family="${EN_FONT}">2 pyruvates</text>
      <text x="425" y="250" text-anchor="middle" font-size="20" fill="${EN_ALERT}" font-family="${EN_FONT}">sans O₂</text>` },
    { id: 'lactique', label: 'Fermentation lactique', delay: 500, svgContent: `
      ${brasSvt(FE, 105, 300, { k: 0.95, angles: [25, 25, 125, 125, 25], dur: FE_DUR })}
      ${[0, 1, 2].map(i => lactiqueSvt(FE, 0, 0, 0.6, { dur: FE_DUR, debut: -i * 1.33, ...feTrajet([[255, 230], [215, 280], [170, 320], [128, 352]], [0, 1, 1, 0]) })).join('')}
      ${taxiSvt(FE, 0, 0, 'nad', true, 0.72, { dur: FE_DUR, ...feTrajet([[335, 70], [300, 140], [275, 195], [275, 195], [275, 195]], [1, 1, 1, 0, 0]) })}
      ${taxiSvt(FE, 0, 0, 'nad', false, 0.72, { dur: FE_DUR, ...feTrajet([[275, 195], [275, 195], [275, 195], [300, 140], [335, 70]], [0, 0, 1, 1, 0]) })}
      <text x="20" y="122" font-size="21" fill="#fda4af" font-family="${EN_FONT}">fermentation lactique</text>
      <text x="215" y="250" font-size="19" fill="#fda4af" font-family="${EN_FONT}">acide lactique</text>
      <text x="310" y="505" text-anchor="middle" font-size="19" fill="${EN_MUTED}" font-family="${EN_FONT}">muscle en effort intense</text>` },
    { id: 'alcoolique', label: 'Fermentation alcoolique', delay: 900, svgContent: `
      <rect x="610" y="468" width="190" height="30" rx="6" fill="url(#${FE}-metalv)" stroke="#1e293b" stroke-width="1.5"/>
      ${erlenmeyerSvt(FE, 705, 466, 150, 190, 0.55)}
      ${bullesSvt(655, 755, 450, 380, 7, 2, { r: 3.5, couleur: '#bbf7d0', graine: 6 })}
      ${levureSvt(FE, 685, 430, 10, { bourgeon: true, graine: 3 })}${levureSvt(FE, 724, 445, 8, { graine: 8 })}${levureSvt(FE, 708, 410, 7, { graine: 12 })}
      ${ballonSvt(705, 276, 14, 44, FE_DUR * 2)}
      ${[0, 2].map(d => co2Svt(FE, 0, 0, 0.75, { dur: FE_DUR, debut: -d, ...feTrajet([[690, 330], [700, 300], [705, 270], [705, 240]], [0, 1, 1, 0]) })).join('')}
      ${[0, 2].map(d => ethanolSvt(FE, 0, 0, 0.6, { dur: FE_DUR, debut: -d, ...feTrajet([[595, 235], [630, 290], [665, 350], [690, 400]], [0, 1, 1, 0]) })).join('')}
      ${taxiSvt(FE, 0, 0, 'nad', true, 0.72, { dur: FE_DUR, ...feTrajet([[515, 70], [550, 140], [575, 195], [575, 195], [575, 195]], [1, 1, 1, 0, 0]) })}
      ${taxiSvt(FE, 0, 0, 'nad', false, 0.72, { dur: FE_DUR, ...feTrajet([[575, 195], [575, 195], [575, 195], [550, 140], [515, 70]], [0, 0, 1, 1, 0]) })}
      <text x="842" y="150" text-anchor="end" font-size="21" fill="#c4b5fd" font-family="${EN_FONT}">fermentation alcoolique</text>
      <text x="760" y="230" font-size="20" fill="${EN_INK}" font-family="${EN_FONT}">CO₂</text>
      <text x="635" y="345" text-anchor="end" font-size="19" fill="#fde68a" font-family="${EN_FONT}">éthanol</text>
      <text x="705" y="514" text-anchor="middle" font-size="19" fill="${EN_MUTED}" font-family="${EN_FONT}">levures dans du jus sucré</text>` },
  ],
  annotations: [
    { id: 'a0', x: 330, y: 20, width: 190, height: 200, label: 'Glycolyse', description: 'Étape commune, dans le cytoplasme : C₆H₁₂O₆ → 2 CH₃COCOOH, avec un gain de 2 ATP et 2 NADH,H⁺. Sans O₂, c’est le seul ATP produit.', color: '#2563eb' },
    { id: 'a1', x: 30, y: 230, width: 330, height: 280, label: 'Ferm. lactique', description: 'Le pyruvate est réduit en acide lactique par NADH,H⁺, ce qui régénère NAD⁺. Cas du muscle en effort intense et des bactéries lactiques (yaourt). Bilan : C₆H₁₂O₆ → 2 CH₃CHOHCOOH + 2 ATP.', color: '#dc2626' },
    { id: 'a2', x: 500, y: 230, width: 340, height: 280, label: 'Ferm. alcoolique', description: 'Le pyruvate perd un CO₂ puis est réduit en éthanol, ce qui régénère NAD⁺. Cas des levures (pain, boissons fermentées). Bilan : C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂ + 2 ATP.', color: '#7c3aed' },
  ],
  highlights: [
    { id: 'h1', cx: 200, cy: 370, radius: 140, label: 'Lactique' },
    { id: 'h2', cx: 690, cy: 370, radius: 140, label: 'Alcoolique' },
  ],
};

// 05/12/2026 : deux sarcomères peints qui se contractent et se relâchent : l'actine glisse le long de la myosine, les
// stries Z se rapprochent. Au-dessus, l'aspect strié au microscope suit le même mouvement ; en dessous, les accolades
// suivent les bandes : I et H raccourcissent, A ne change pas. Géométrie exacte (mêmes longueurs que les filaments).
const SA = 'sarcomere';
const SA_DUR = 5;
const SA_XC = 430, SA_Y = 250, SA_LA = 130, SA_LM = 180, SA_H = 150;
const SA_FLEX = echantillons([0, 0, 1, 1, 0], 16);
const SA_D = SA_FLEX.map(f => 195 - 45 * f);
const SA_MYO = myofibrilleSvt(SA, SA_XC, SA_Y, { n: 2, demi: SA_D, dur: SA_DUR, actine: SA_LA, myosine: SA_LM, h: SA_H });
const saAn = (attr: string, f: (d: number) => number | string) => anime(attr, SA_D.map(f), SA_DUR);
/** Accolade horizontale animée entre g(d) et h(d), à la hauteur y, avec son mot au milieu (au-dessus si haut). */
const saAccolade = (y: number, g: (d: number) => number, h: (d: number) => number, mot: string, couleur: string, haut = false) => {
  const d0 = SA_D[0], ty = haut ? y - 10 : y + 28;
  return `<line x1="${g(d0)}" y1="${y}" x2="${h(d0)}" y2="${y}" stroke="${couleur}" stroke-width="2.5">${saAn('x1', g)}${saAn('x2', h)}</line>`
    + [g, h].map(f => `<line x1="${f(d0)}" y1="${y - 9}" x2="${f(d0)}" y2="${y + 9}" stroke="${couleur}" stroke-width="2.5">${saAn('x1', f)}${saAn('x2', f)}</line>`).join('')
    + `<text x="${(g(d0) + h(d0)) / 2}" y="${ty}" text-anchor="middle" font-size="20" fill="${couleur}" font-family="${EN_FONT}">${mot}${saAn('x', d => (g(d) + h(d)) / 2)}</text>`;
};
/** Une bande de l'aspect au microscope (rectangle animé entre g(d) et h(d)). */
const saBande = (g: (d: number) => number, h: (d: number) => number, fill: string) =>
  `<rect x="${g(SA_D[0])}" y="78" width="${h(SA_D[0]) - g(SA_D[0])}" height="30" fill="${fill}">${saAn('x', g)}${saAn('width', d => h(d) - g(d))}</rect>`;
export const svt_muscle_sarcomere: ScientificSchema = {
  id: 'svt_muscle_sarcomere',
  title: 'Structure du sarcomère — il se contracte',
  subject: 'svt',
  keywords: ['sarcomère', 'sarcomere', 'muscle', 'strié', 'actine', 'myosine', 'contraction', 'عضلة', 'بنية العضلة', 'bande A', 'bande I', 'zone H', 'strie Z', 'glissement des filaments'],
  category: 'structure',
  viewBox: '0 0 860 480',
  layers: [
    { id: 'microscope', label: 'Aspect au microscope', delay: 0, svgContent: `
      ${EN_DEFS}${defsSvt(SA)}
      <rect x="${SA_XC - 2 * SA_D[0] - 30}" y="74" width="${4 * SA_D[0] + 60}" height="38" rx="8" fill="#000" fill-opacity="0.35">${saAn('x', d => SA_XC - 2 * d - 30)}${saAn('width', d => 4 * d + 60)}</rect>
      ${saBande(d => SA_XC - 2 * d - 26, d => SA_XC + 2 * d + 26, 'rgb(250,214,214)')}
      ${[-1, 1].map(s => saBande(d => SA_XC + s * d - SA_LM / 2, d => SA_XC + s * d + SA_LM / 2, 'rgb(150,40,60)')).join('')}
      ${[-1, 1].map(s => saBande(d => SA_XC + s * d - (d - SA_LA), d => SA_XC + s * d + (d - SA_LA), 'rgb(196,92,104)')).join('')}
      ${[-2, 0, 2].map(s => saBande(d => SA_XC + s * d - 2, d => SA_XC + s * d + 2, '#1f2937')).join('')}
      <text x="20" y="62" font-size="20" fill="${EN_MUTED}" font-family="${EN_FONT}">au microscope</text>` },
    { id: 'filaments', label: 'Filaments', delay: 400, svgContent: `
      ${SA_MYO.svg}` },
    { id: 'bandes', label: 'Bandes', delay: 900, svgContent: `
      ${saAccolade(146, d => SA_XC - 2 * d, () => SA_XC, 'sarcomère', EN_INK, true)}
      ${saAccolade(368, d => SA_XC - d - SA_LM / 2, d => SA_XC - d + SA_LM / 2, 'bande A', '#93c5fd')}
      ${saAccolade(368, d => SA_XC - d + SA_LM / 2, d => SA_XC + d - SA_LM / 2, 'bande I', '#fdba74')}
      ${saAccolade(368, d => SA_XC + d - (d - SA_LA), d => SA_XC + d + (d - SA_LA), 'zone H', '#e2e8f0')}
      <text x="${SA_XC + 8}" y="166" font-size="19" fill="${EN_INK}" font-family="${EN_FONT}">strie Z</text>
      <text x="${SA_XC + SA_D[0]}" y="166" text-anchor="middle" font-size="19" fill="#bfdbfe" font-family="${EN_FONT}">ligne M${saAn('x', d => SA_XC + d)}</text>
      <path d="M${SA_XC - 2 * SA_D[0] + 30} 318 L70 440" stroke="#fdba74" stroke-width="1.6">${saAn('d', d => `M${SA_XC - 2 * d + 30} 318 L70 440`)}</path>
      <text x="70" y="462" text-anchor="middle" font-size="20" fill="#fdba74" font-family="${EN_FONT}">actine</text>
      <path d="M${SA_XC - SA_D[0] - 50} 304 L260 440" stroke="#93c5fd" stroke-width="1.6">${saAn('d', d => `M${SA_XC - d - 50} 304 L260 440`)}</path>
      <text x="260" y="462" text-anchor="middle" font-size="20" fill="#93c5fd" font-family="${EN_FONT}">myosine</text>
      <text x="780" y="462" text-anchor="middle" font-size="21" fill="${EN_ALERT}" font-family="${EN_FONT}" opacity="0">contracté${anime('opacity', SA_FLEX.map(f => (f > 0.5 ? 1 : 0)), SA_DUR)}</text>
      <text x="780" y="462" text-anchor="middle" font-size="21" fill="${EN_MUTED}" font-family="${EN_FONT}">relâché${anime('opacity', SA_FLEX.map(f => (f > 0.5 ? 0 : 1)), SA_DUR)}</text>` },
  ],
  annotations: [
    { id: 'a1', x: 40, y: 170, width: 390, height: 160, label: 'Actine', description: 'Filaments fins fixés aux stries Z. Pendant la contraction, ils glissent vers la ligne M entre les filaments de myosine, sans se raccourcir.', color: '#ef4444' },
    { id: 'a2', x: 150, y: 170, width: 560, height: 160, label: 'Myosine', description: 'Filaments épais, au centre du sarcomère, portant des têtes qui tirent l’actine (ponts actomyosiques, consommation d’ATP, en présence de Ca²⁺).', color: '#2563eb' },
    { id: 'a3', x: 40, y: 350, width: 780, height: 90, label: 'Bandes', description: 'Bande A (sombre) = longueur de la myosine : constante. Bande I (claire), de part et d’autre d’une strie Z, et zone H raccourcissent ; le sarcomère raccourcit.', color: '#059669' },
  ],
  highlights: [
    { id: 'h1', cx: SA_XC - SA_D[0], cy: SA_Y, radius: 140, label: 'Sarcomère' },
    { id: 'h2', cx: SA_XC, cy: 380, radius: 110, label: 'Bande I' },
  ],
};

// ═══════════════════════════════════════════════════════════════
// SVT — Ch2: Information génétique
// ═══════════════════════════════════════════════════════════════




// ═══════════════════════════════════════════════════════════════
// SVT — Ch4: Géologie
// ═══════════════════════════════════════════════════════════════


// 05/12/2026 : une vraie cellule peinte (noyau, mitochondries) et le zoom sur une mitochondrie peinte. On y voit OÙ se
// passe chaque étape : le glucose se coupe dans le cytoplasme (glycolyse), le pyruvate entre dans la matrice (Krebs : CO₂
// sort), les H⁺ passent dans l'espace intermembranaire au niveau des crêtes (chaîne respiratoire) et l'ATP en sort.
const CM = 'cellmitoz';
const CM_DUR = 4;
const CM_M = { cx: 735, cy: 320, rx: 200, ry: 140, n: 4 };
const cmIx = CM_M.rx - CM_M.ry * 0.13;
const cmCrete = (i: number) => CM_M.cx - cmIx + ((i + 1) * 2 * cmIx) / (CM_M.n + 1);
const cmTr = (pts: [number, number][], o: number[]) => ({ x: pts.map(q => q[0]), y: pts.map(q => q[1]), o });
export const svt_cellule_mitochondrie: ScientificSchema = {
  id: 'svt_cellule_mitochondrie',
  title: 'De la cellule à la mitochondrie',
  subject: 'svt',
  keywords: ['cellule', 'cellule eucaryote', 'cytoplasme', 'noyau', 'mitochondrie', 'respiration cellulaire', 'خلية', 'الميتوكندري', 'localisation', 'crêtes', 'matrice'],
  category: 'structure',
  viewBox: '0 0 960 620',
  layers: [
    { id: 'cellule', label: 'Cellule', delay: 0, svgContent: `
      ${EN_DEFS}${defsSvt(CM)}
      ${celluleSvt(CM, 250, 330, 210, 190, { noyau: [190, 345, 58], graine: 5 })}
      ${[[330, 205, -20], [120, 450, 30], [300, 470, 15], [375, 330, 70]].map(([x, y, a], i) => mitochondrieSvt(CM, x, y, 30, 14, { cretes: 4, angle: a, graine: i + 2 })).join('')}
      <circle cx="375" cy="330" r="40" fill="none" stroke="#fb923c" stroke-width="2.5" stroke-dasharray="8 5"/>
      <path d="M405 303 L560 210 M405 357 L560 440" stroke="${EN_MUTED}" stroke-width="1.6" stroke-dasharray="6 5"/>
      <text x="250" y="560" text-anchor="middle" font-size="21" fill="${EN_INK}" font-family="${EN_FONT}">cellule</text>
      <text x="190" y="440" text-anchor="middle" font-size="20" fill="#c4b5fd" font-family="${EN_FONT}">noyau</text>` },
    { id: 'zoom', label: 'Zoom mitochondrie', delay: 500, svgContent: `
      ${mitochondrieSvt(CM, CM_M.cx, CM_M.cy, CM_M.rx, CM_M.ry, { cretes: CM_M.n, graine: 9 })}
      <path d="M585 236 L560 150" stroke="#fdba74" stroke-width="1.6"/><text x="560" y="140" text-anchor="middle" font-size="20" fill="#fdba74" font-family="${EN_FONT}">membrane externe</text>
      <path d="M830 207 L870 150" stroke="#fda4af" stroke-width="1.6"/><text x="940" y="116" text-anchor="end" font-size="20" fill="#fda4af" font-family="${EN_FONT}">espace</text><text x="940" y="140" text-anchor="end" font-size="20" fill="#fda4af" font-family="${EN_FONT}">intermembranaire</text>
      <path d="M612 402 L580 490" stroke="#fde68a" stroke-width="1.6"/><text x="560" y="512" text-anchor="middle" font-size="20" fill="#fde68a" font-family="${EN_FONT}">membrane interne</text>
      <path d="M735 380 L745 490" stroke="#7dd3fc" stroke-width="1.6"/><text x="745" y="512" text-anchor="middle" font-size="20" fill="#7dd3fc" font-family="${EN_FONT}">matrice</text>
      <path d="M${cmCrete(3)} 360 L900 490" stroke="#fde68a" stroke-width="1.6"/><text x="905" y="512" text-anchor="middle" font-size="20" fill="#fde68a" font-family="${EN_FONT}">crête</text>` },
    { id: 'etapes', label: 'Où se passe quoi', delay: 1000, svgContent: `
      ${glucoseSvt(CM, 0, 0, 0.55, { dur: CM_DUR, ...cmTr([[20, 150], [80, 185], [140, 215], [140, 215], [140, 215], [140, 215], [140, 215], [20, 150]], [0, 1, 1, 0, 0, 0, 0, 0]) })}
      ${[-1, 1].map(s => pyruvateSvt(CM, 0, 0, 0.55, { dur: CM_DUR, ...cmTr([[140, 215], [140, 215], [140, 215], [150, 215 + 14 * s], [230, 250 + 14 * s], [300, 290 + 10 * s], [360, 325], [140, 215]], [0, 0, 0, 1, 1, 1, 0, 0]) })).join('')}
      ${pyruvateSvt(CM, 0, 0, 0.75, { dur: CM_DUR, ...cmTr([[560, 300], [610, 300], [660, 290], [700, 300]], [0, 1, 1, 0]) })}
      ${[0, 2].map(d => co2Svt(CM, 0, 0, 0.85, { dur: CM_DUR, debut: -d, ...cmTr([[700, 300], [705, 240], [690, 170], [680, 110]], [0, 1, 1, 0]) })).join('')}
      ${[0, 1, 2, 3].map(i => protonSvt(CM, 0, 0, 0.75, { dur: CM_DUR, debut: -i, ...cmTr([[800, 330], [cmCrete(2) + 22, 300], [cmCrete(2), 280], [cmCrete(2), 230], [cmCrete(2), 200]], [0, 1, 1, 1, 0]) })).join('')}
      ${[0, 1, 2, 3].map(i => carteAtp(CM, 0, 0, 'atp', 0.7, { dur: CM_DUR, debut: -i, ...cmTr([[cmCrete(1) + 24, 380], [660, 420], [560, 470], [470, 500]], [0, 1, 1, 0]) })).join('')}
      <text x="130" y="200" font-size="21" fill="${EN_INK}" font-family="${EN_FONT}">glycolyse</text>
      <text x="745" y="538" text-anchor="middle" font-size="20" fill="#86efac" font-family="${EN_FONT}">cycle de Krebs</text>
      <text x="560" y="538" text-anchor="middle" font-size="20" fill="#f9a8d4" font-family="${EN_FONT}">chaîne respiratoire</text>
      <text x="660" y="104" font-size="20" fill="${EN_INK}" font-family="${EN_FONT}">CO₂</text>
      <text x="440" y="560" text-anchor="end" font-size="20" fill="${EN_ATP}" font-family="${EN_FONT}">ATP</text>` },
  ],
  annotations: [
    { id: 'cell', x: 40, y: 140, width: 420, height: 380, label: 'Cellule eucaryote', description: 'La glycolyse se déroule dans le cytoplasme (hyaloplasme). Les étapes suivantes de la respiration ont lieu dans la mitochondrie.', color: '#2563eb' },
    { id: 'nucleus', x: 132, y: 287, width: 116, height: 116, label: 'Noyau', description: 'Compartiment contenant l’information génétique. Il ne réalise pas la respiration cellulaire.', color: '#7c3aed' },
    { id: 'mito', x: 535, y: 180, width: 400, height: 280, label: 'Mitochondrie', description: 'Deux membranes : l’externe, lisse ; l’interne, repliée en crêtes, porte la chaîne respiratoire et l’ATP synthase. La matrice accueille le cycle de Krebs ; les H⁺ sont accumulés dans l’espace intermembranaire.', color: '#ea580c' },
  ],
  highlights: [
    { id: 'h1', cx: 375, cy: 330, radius: 44, label: 'Mitochondrie cellulaire' },
    { id: 'h2', cx: CM_M.cx, cy: CM_M.cy, radius: 200, label: 'Zoom mitochondrie' },
  ],
};

// 05/12/2026 : une grande mitochondrie peinte (remplace le dessin importé) : membrane externe lisse, espace
// intermembranaire, membrane interne repliée en crêtes hérissées de sphères pédonculées (ATP synthase), matrice avec
// l'ADN mitochondrial en boucle et des ribosomes. Les H⁺ circulent dans l'espace intermembranaire et repassent dans la
// matrice par les sphères pédonculées, où naît l'ATP.
const MS = 'mitostruct';
const MS_DUR = 6;
const MS_M = { cx: 450, cy: 318, rx: 330, ry: 190, n: 7 };
const msE = MS_M.ry * 0.13, msIx = MS_M.rx - msE, msIy = MS_M.ry - msE;
const msW = ((2 * msIx) / (MS_M.n + 1)) * 0.16;
const msYEll = (x: number) => msIy * Math.sqrt(Math.max(0, 1 - (x * x) / (msIx * msIx)));
const msPos = (i: number) => -msIx + ((i + 1) * 2 * msIx) / (MS_M.n + 1);
/** Une crête : x absolu, y de la base (sur la membrane) et y de la pointe. */
const msCrete = (i: number) => {
  const x = msPos(i), haut = i % 2 === 0, s = haut ? -1 : 1;
  return { x: MS_M.cx + x, base: MS_M.cy + s * msYEll(x), pointe: MS_M.cy + s * msYEll(x) - s * 2 * msIy * 0.58 };
};
/** Sphères pédonculées : de part et d'autre de chaque crête, tournées vers la matrice. */
const MS_SPHERES = Array.from({ length: MS_M.n }, (_, i) => msCrete(i)).flatMap(c => [0.3, 0.52, 0.74, 0.94].flatMap(t => [-1, 1].map(s => [c.x + s * msW, c.base + (c.pointe - c.base) * t, s] as [number, number, number])));
const msAnneau = (j: number, n: number) => Array.from({ length: 25 }, (_, i) => { const a = 2 * Math.PI * (i / 24 + j / n); return [MS_M.cx + (MS_M.rx - msE / 2) * Math.cos(a), MS_M.cy + (MS_M.ry - msE / 2) * Math.sin(a)] as [number, number]; });
export const svt_mitochondrie_structure: ScientificSchema = {
  id: 'svt_mitochondrie_structure',
  title: 'Structure de la mitochondrie — ultrastructure',
  subject: 'svt',
  keywords: ['mitochondrie', 'ultrastructure de la mitochondrie', 'crêtes mitochondriales',
    'membrane interne', 'membrane externe', 'crêtes', 'matrice', 'espace intermembranaire',
    'الميتوكندري', 'بنية الميتوكندري', 'sphères pédonculées', 'ATP synthase', 'ADN mitochondrial'],
  category: 'structure',
  viewBox: '0 0 920 620',
  layers: [
    { id: 'organite', label: 'Organite', delay: 0, svgContent: `
      ${EN_DEFS}${defsSvt(MS)}
      ${mitochondrieSvt(MS, MS_M.cx, MS_M.cy, MS_M.rx, MS_M.ry, { cretes: MS_M.n, graine: 3 })}` },
    { id: 'contenu', label: 'Contenu de la matrice', delay: 500, svgContent: `
      ${MS_SPHERES.map(([x, y, s]) => `<line x1="${x}" y1="${y}" x2="${x + s * 6}" y2="${y}" stroke="#fde68a" stroke-width="2"/><circle cx="${x + s * 9}" cy="${y}" r="4.2" fill="url(#${MS}-b-atp)" stroke="#8a5a06" stroke-width="0.8"/>`).join('')}
      <ellipse cx="732" cy="292" rx="20" ry="13" fill="none" stroke="#f87171" stroke-width="3" stroke-dasharray="6 3">${anime('rx', [20, 23, 20], 3)}${anime('ry', [13, 11, 13], 3)}</ellipse>
      ${[[722, 345], [740, 352], [728, 362], [180, 300], [168, 316]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="url(#${MS}-b-chlorophylle)">${anime('cy', [y, y - 3, y], 2 + i * 0.3)}</circle>`).join('')}` },
    { id: 'flux', label: 'H⁺ et ATP', delay: 900, svgContent: `
      ${Array.from({ length: 10 }, (_, j) => { const a = msAnneau(j, 10); return protonSvt(MS, 0, 0, 0.7, { dur: MS_DUR * 3, x: a.map(q => q[0]), y: a.map(q => q[1]) }); }).join('')}
      ${[1, 3, 5].map((i, k) => { const c = msCrete(i), y0 = c.base + (c.pointe - c.base) * 0.52; return protonSvt(MS, 0, 0, 0.7, { dur: MS_DUR / 2, debut: -k, x: [c.x, c.x, c.x + msW + 9, c.x + msW + 30], y: [c.base, y0, y0, y0], o: [0, 1, 1, 0] }) + carteAtp(MS, 0, 0, 'atp', 0.55, { dur: MS_DUR / 2, debut: -k, x: [c.x + msW + 30, c.x + msW + 30, c.x + msW + 34, c.x + msW + 38], y: [y0, y0, y0 - 18, y0 - 36], o: [0, 0, 1, 0] }); }).join('')}` },
    { id: 'legendes', label: 'Légendes', delay: 1300, svgContent: `
      <path d="M200 176 L160 96" stroke="#fdba74" stroke-width="1.8"/><text x="160" y="86" text-anchor="middle" font-size="21" fill="#fdba74" font-family="${EN_FONT}">membrane externe</text>
      ${(() => { const [x, y] = msAnneau(0, 1)[20]; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} L700 96" stroke="#fda4af" stroke-width="1.8"/>`; })()}<text x="700" y="62" text-anchor="middle" font-size="21" fill="#fda4af" font-family="${EN_FONT}">espace</text><text x="700" y="86" text-anchor="middle" font-size="21" fill="#fda4af" font-family="${EN_FONT}">intermembranaire</text>
      <path d="M754 292 L800 270" stroke="#f87171" stroke-width="1.8"/><text x="806" y="268" font-size="21" fill="#f87171" font-family="${EN_FONT}">ADN mt</text>
      <path d="M748 352 L800 345" stroke="#86efac" stroke-width="1.8"/><text x="806" y="352" font-size="21" fill="#86efac" font-family="${EN_FONT}">ribosomes</text>
      <path d="M760 400 L800 420" stroke="#7dd3fc" stroke-width="1.8"/><text x="806" y="428" font-size="21" fill="#7dd3fc" font-family="${EN_FONT}">matrice</text>
      ${(() => { const c = msCrete(1); return `<path d="M${c.x.toFixed(1)} ${((c.base + c.pointe) / 2).toFixed(1)} L250 560" stroke="#fde68a" stroke-width="1.8"/>`; })()}<text x="250" y="582" text-anchor="middle" font-size="21" fill="#fde68a" font-family="${EN_FONT}">crête</text>
      ${(() => { const x = MS_M.cx + 60, y = MS_M.cy + msYEll(60); return `<path d="M${x} ${y.toFixed(1)} L470 560" stroke="#fde68a" stroke-width="1.8"/>`; })()}<text x="470" y="582" text-anchor="middle" font-size="21" fill="#fde68a" font-family="${EN_FONT}">membrane interne</text>
      ${(() => { const [x, y] = MS_SPHERES[5 * 8 + 1]; return `<path d="M${(x + 9).toFixed(1)} ${y.toFixed(1)} L720 556" stroke="${EN_ATP}" stroke-width="1.8"/>`; })()}<text x="720" y="578" text-anchor="middle" font-size="21" fill="${EN_ATP}" font-family="${EN_FONT}">sphères pédonculées</text><text x="720" y="602" text-anchor="middle" font-size="20" fill="${EN_ATP}" font-family="${EN_FONT}">(ATP synthase)</text>` },
  ],
  annotations: [
    { id: 'a_membrane_externe', x: 160, y: 150, width: 100, height: 60, label: 'Membrane externe', color: '#8b5e3c',
      description: "Lisse et perméable aux petites molécules grâce aux porines. Elle délimite l'organite." },
    { id: 'a_espace', x: 640, y: 130, width: 100, height: 60, label: 'Espace intermembranaire', color: '#0e7490',
      description: "Les protons H⁺ y sont accumulés par la chaîne respiratoire : c'est le réservoir du gradient qui fait tourner l'ATP synthase." },
    { id: 'a_cretes', x: 290, y: 140, width: 60, height: 260, label: 'Crête mitochondriale', color: '#b8860b',
      description: "Repli de la membrane interne. Les crêtes multiplient la surface portant la chaîne respiratoire et les sphères pédonculées (ATP synthase), où les H⁺ repassent dans la matrice en produisant l'ATP." },
    { id: 'a_matrice', x: 690, y: 260, width: 90, height: 130, label: 'Matrice', color: '#7c2d12',
      description: "Contient l'ADN mitochondrial, des ribosomes et les enzymes du cycle de Krebs." },
  ],
  highlights: [
    { id: 'h_membrane_externe', cx: 200, cy: 180, radius: 40, label: 'Membrane externe' },
    { id: 'h_espace', cx: 640, cy: 160, radius: 34, label: 'Espace intermembranaire' },
    { id: 'h_cretes', cx: msCrete(1).x, cy: 400, radius: 60, label: 'Crête' },
    { id: 'h_matrice', cx: 735, cy: 330, radius: 50, label: 'Matrice' },
    { id: 'h_adn', cx: 732, cy: 292, radius: 30, label: 'ADN mitochondrial' },
  ],
};

export const svt_chaine_respiratoire: ScientificSchema = {
  id: 'svt_chaine_respiratoire',
  title: 'Chaîne respiratoire et Phosphorylation oxydative',
  subject: 'svt',
  keywords: ['chaîne respiratoire', 'phosphorylation oxydative', 'atp synthase', 'complexe', 'gradient', 'nadh', 'fadh2', 'السلسلة التنفسية', 'الفسفرة التأكسدية'],
  category: 'process',
  viewBox: '0 0 950 580',
  backgroundColor: '#f0f9ff',
  layers: [
    { id: 'title', label: 'Titre', delay: 0, svgContent: `
      <text x="475" y="35" text-anchor="middle" font-size="22" font-weight="bold" fill="#0f172a" font-family="system-ui">CHAÎNE RESPIRATOIRE — Membrane interne mitochondriale</text>
      <text x="475" y="55" text-anchor="middle" font-size="12" fill="#64748b" font-family="system-ui">Phosphorylation oxydative: NADH/FADH₂ → gradient H⁺ → ATP — الفسفرة التأكسدية</text>
    `},
    { id: 'membrane', label: 'Membrane', delay: 200, svgContent: `
      <rect x="30" y="230" width="890" height="90" rx="6" fill="#fde68a" stroke="#d97706" stroke-width="2.5" opacity="0.6"/>
      <text x="475" y="280" text-anchor="middle" font-size="11" font-weight="600" fill="#92400e" font-family="system-ui">MEMBRANE INTERNE MITOCHONDRIALE</text>
      <text x="80" y="100" font-size="13" font-weight="600" fill="#0891b2" font-family="system-ui">ESPACE INTERMEMBRANAIRE (H⁺ concentré)</text>
      <text x="80" y="380" font-size="13" font-weight="600" fill="#92400e" font-family="system-ui">MATRICE MITOCHONDRIALE</text>
    `},
    { id: 'complexe1', label: 'Complexe I', delay: 400, svgContent: `
      <path d="M 80 235 L 80 195 Q 80 180, 95 180 L 135 180 Q 150 180, 150 195 L 150 235" fill="#ef4444" stroke="#dc2626" stroke-width="2"/>
      <path d="M 80 285 L 80 310 Q 80 325, 95 325 L 135 325 Q 150 325, 150 310 L 150 285" fill="#ef4444" stroke="#dc2626" stroke-width="2"/>
      <text x="115" y="215" text-anchor="middle" font-size="10" font-weight="bold" fill="white" font-family="system-ui">I</text>
      <text x="115" y="310" text-anchor="middle" font-size="9" fill="white" font-family="system-ui">NADH</text>
      <text x="115" y="350" text-anchor="middle" font-size="10" fill="#dc2626" font-family="system-ui">NADH</text>
      <text x="115" y="365" text-anchor="middle" font-size="10" fill="#dc2626" font-family="system-ui">déshydrog.</text>
      <path d="M 115 180 L 115 140" stroke="#0891b2" stroke-width="2" marker-end="url(#arrowCyan)"/>
      <text x="115" y="130" text-anchor="middle" font-size="10" font-weight="bold" fill="#0891b2" font-family="system-ui">H⁺</text>
      <text x="115" y="400" text-anchor="middle" font-size="9" fill="#64748b" font-family="system-ui">NAD⁺ + H⁺</text>
      <path d="M 115 375 L 115 390" stroke="#64748b" stroke-width="1" marker-end="url(#arrowGray)"/>
    `},
    { id: 'complexe2', label: 'Complexe II', delay: 600, svgContent: `
      <path d="M 220 250 L 220 215 Q 220 200, 235 200 L 265 200 Q 280 200, 280 215 L 280 250" fill="#f97316" stroke="#ea580c" stroke-width="2"/>
      <path d="M 220 285 L 220 310 Q 220 325, 235 325 L 265 325 Q 280 325, 280 310 L 280 285" fill="#f97316" stroke="#ea580c" stroke-width="2"/>
      <text x="250" y="232" text-anchor="middle" font-size="10" font-weight="bold" fill="white" font-family="system-ui">II</text>
      <text x="250" y="310" text-anchor="middle" font-size="9" fill="white" font-family="system-ui">FADH₂</text>
      <text x="250" y="350" text-anchor="middle" font-size="10" fill="#ea580c" font-family="system-ui">Succinate</text>
      <text x="250" y="365" text-anchor="middle" font-size="10" fill="#ea580c" font-family="system-ui">déshydrog.</text>
    `},
    { id: 'ubiquinone', label: 'Ubiquinone', delay: 750, svgContent: `
      <circle cx="350" cy="260" r="18" fill="#fbbf24" stroke="#d97706" stroke-width="2"/>
      <text x="350" y="264" text-anchor="middle" font-size="9" font-weight="bold" fill="#92400e" font-family="system-ui">UQ</text>
      <path d="M 150 260 Q 200 245, 332 260" stroke="#fbbf24" stroke-width="2" fill="none" marker-end="url(#arrowOrange)"/>
      <path d="M 280 265 Q 310 262, 332 260" stroke="#fbbf24" stroke-width="2" fill="none"/>
      <text x="350" y="300" text-anchor="middle" font-size="9" fill="#d97706" font-family="system-ui">Coenzyme Q</text>
      <text x="200" y="245" text-anchor="middle" font-size="8" fill="#dc2626" font-family="system-ui">e⁻</text>
    `},
    { id: 'complexe3', label: 'Complexe III', delay: 900, svgContent: `
      <path d="M 430 230 L 430 190 Q 430 175, 445 175 L 495 175 Q 510 175, 510 190 L 510 230" fill="#8b5cf6" stroke="#7c3aed" stroke-width="2"/>
      <path d="M 430 290 L 430 315 Q 430 330, 445 330 L 495 330 Q 510 330, 510 315 L 510 290" fill="#8b5cf6" stroke="#7c3aed" stroke-width="2"/>
      <text x="470" y="215" text-anchor="middle" font-size="10" font-weight="bold" fill="white" font-family="system-ui">III</text>
      <text x="470" y="320" text-anchor="middle" font-size="8" fill="white" font-family="system-ui">Cyt bc₁</text>
      <path d="M 368 260 L 430 260" stroke="#8b5cf6" stroke-width="2" marker-end="url(#arrowPurple)"/>
      <path d="M 470 175 L 470 140" stroke="#0891b2" stroke-width="2" marker-end="url(#arrowCyan)"/>
      <text x="470" y="130" text-anchor="middle" font-size="10" font-weight="bold" fill="#0891b2" font-family="system-ui">H⁺</text>
    `},
    { id: 'cytc', label: 'Cytochrome c', delay: 1050, svgContent: `
      <circle cx="570" cy="240" r="14" fill="#ec4899" stroke="#db2777" stroke-width="2"/>
      <text x="570" y="244" text-anchor="middle" font-size="8" font-weight="bold" fill="white" font-family="system-ui">Cyt c</text>
      <path d="M 510 240 L 556 240" stroke="#ec4899" stroke-width="2" marker-end="url(#arrowRed)"/>
      <text x="540" y="232" font-size="8" fill="#db2777" font-family="system-ui">e⁻</text>
    `},
    { id: 'complexe4', label: 'Complexe IV', delay: 1200, svgContent: `
      <path d="M 620 230 L 620 188 Q 620 172, 636 172 L 684 172 Q 700 172, 700 188 L 700 230" fill="#06b6d4" stroke="#0891b2" stroke-width="2"/>
      <path d="M 620 290 L 620 318 Q 620 333, 636 333 L 684 333 Q 700 333, 700 318 L 700 290" fill="#06b6d4" stroke="#0891b2" stroke-width="2"/>
      <text x="660" y="212" text-anchor="middle" font-size="10" font-weight="bold" fill="white" font-family="system-ui">IV</text>
      <text x="660" y="318" text-anchor="middle" font-size="8" fill="white" font-family="system-ui">Cyt oxyd.</text>
      <path d="M 584 240 L 620 240" stroke="#06b6d4" stroke-width="2" marker-end="url(#arrowCyan)"/>
      <path d="M 660 172 L 660 140" stroke="#0891b2" stroke-width="2" marker-end="url(#arrowCyan)"/>
      <text x="660" y="130" text-anchor="middle" font-size="10" font-weight="bold" fill="#0891b2" font-family="system-ui">H⁺</text>
      <text x="660" y="360" text-anchor="middle" font-size="10" fill="#0891b2" font-family="system-ui">½O₂ + 2H⁺ → H₂O</text>
      <text x="660" y="400" text-anchor="middle" font-size="10" font-weight="bold" fill="#dc2626" font-family="system-ui">O₂ = accepteur final</text>
    `},
    { id: 'atp_synthase', label: 'ATP Synthase', delay: 1500, svgContent: `
      <path d="M 800 175 L 800 230" stroke="#16a34a" stroke-width="3"/>
      <ellipse cx="800" cy="165" rx="30" ry="18" fill="#bbf7d0" stroke="#16a34a" stroke-width="2.5"/>
      <text x="800" y="170" text-anchor="middle" font-size="9" font-weight="bold" fill="#166534" font-family="system-ui">F₀</text>
      <path d="M 800 290 L 800 330" stroke="#16a34a" stroke-width="3"/>
      <ellipse cx="800" cy="345" rx="35" ry="22" fill="#bbf7d0" stroke="#16a34a" stroke-width="2.5"/>
      <text x="800" y="350" text-anchor="middle" font-size="10" font-weight="bold" fill="#166534" font-family="system-ui">F₁</text>
      <path d="M 800 175 Q 825 140, 820 120" stroke="#0891b2" stroke-width="2" fill="none"/>
      <text x="838" y="140" font-size="10" font-weight="bold" fill="#0891b2" font-family="system-ui">H⁺</text>
      <text x="800" y="420" text-anchor="middle" font-size="12" font-weight="bold" fill="#16a34a" font-family="system-ui">ADP + Pi → ATP</text>
      <text x="800" y="440" text-anchor="middle" font-size="10" fill="#16a34a" font-family="system-ui">ATP SYNTHASE</text>
      <text x="800" y="455" text-anchor="middle" font-size="9" fill="#16a34a" font-family="system-ui">(Complexe V)</text>
    `},
    { id: 'bilan', label: 'Bilan', delay: 1800, svgContent: `
      <rect x="200" y="480" width="550" height="60" rx="12" fill="#ecfdf5" stroke="#059669" stroke-width="2"/>
      <text x="475" y="505" text-anchor="middle" font-size="14" font-weight="bold" fill="#065f46" font-family="system-ui">BILAN: NADH → 3 ATP | FADH₂ → 2 ATP | Total ≈ 32-34 ATP</text>
      <text x="475" y="528" text-anchor="middle" font-size="11" fill="#059669" font-family="system-ui">Gradient chimiosmotique de H⁺ (force proton-motrice) → rotation ATP synthase</text>
    `},
  ],
  annotations: [
    { id: 'a1', x: 70, y: 170, width: 90, height: 170, label: 'Complexe I', description: 'NADH déshydrogénase. Oxyde NADH, transfère 2e⁻ à l\'ubiquinone, pompe 4 H⁺ vers l\'espace intermembranaire.', color: '#ef4444' },
    { id: 'a2', x: 215, y: 195, width: 70, height: 140, label: 'Complexe II', description: 'Succinate déshydrogénase. Oxyde FADH₂, transfère e⁻ à l\'ubiquinone. Ne pompe PAS de H⁺.', color: '#f97316' },
    { id: 'a3', x: 425, y: 170, width: 90, height: 170, label: 'Complexe III', description: 'Cytochrome bc₁. Transfère e⁻ de l\'ubiquinone au cytochrome c. Pompe 4 H⁺.', color: '#8b5cf6' },
    { id: 'a4', x: 615, y: 165, width: 90, height: 175, label: 'Complexe IV', description: 'Cytochrome c oxydase. Transfère e⁻ à O₂ (accepteur final) → H₂O. Pompe 2 H⁺.', color: '#06b6d4' },
    { id: 'a5', x: 765, y: 155, width: 70, height: 220, label: 'ATP Synthase', description: 'Complexe V (F₀F₁). Le flux de H⁺ fait tourner F₀ → changement conformationnel de F₁ → ADP + Pi → ATP.', color: '#16a34a' },
  ],
  highlights: [
    { id: 'h1', cx: 115, cy: 260, radius: 60, label: 'Complexe I' },
    { id: 'h2', cx: 800, cy: 280, radius: 80, label: 'ATP Synthase' },
  ],
};

export const svt_cycle_krebs: ScientificSchema = {
  id: 'svt_cycle_krebs',
  title: 'Cycle de Krebs — Détail des réactions',
  subject: 'svt',
  keywords: ['krebs', 'cycle', 'acétyl-coa', 'citrate', 'oxaloacétate', 'matrice', 'حلقة كريبس', 'دورة كريبس'],
  category: 'cycle',
  viewBox: '0 0 850 620',
  backgroundColor: '#f0fdf4',
  layers: [
    { id: 'title', label: 'Titre', delay: 0, svgContent: `
      <text x="425" y="35" text-anchor="middle" font-size="22" font-weight="bold" fill="#0f172a" font-family="system-ui">CYCLE DE KREBS (Cycle de l'acide citrique)</text>
      <text x="425" y="55" text-anchor="middle" font-size="12" fill="#64748b" font-family="system-ui">Dans la matrice mitochondriale — 2 tours par glucose — حلقة كريبس</text>
    `},
    { id: 'entree', label: 'Entrée pyruvate', delay: 300, svgContent: `
      <rect x="310" y="70" width="160" height="35" rx="10" fill="url(#grad_orange)" stroke="#ea580c" stroke-width="2"/>
      <text x="390" y="93" text-anchor="middle" font-size="13" font-weight="bold" fill="white" font-family="system-ui">Pyruvate (C₃)</text>
      <line x1="390" y1="105" x2="390" y2="135" stroke="#ea580c" stroke-width="2" marker-end="url(#arrowOrange)"/>
      <text x="475" y="125" font-size="10" fill="#dc2626" font-family="system-ui">CO₂ ↑ + NADH</text>
      <rect x="320" y="140" width="140" height="35" rx="10" fill="url(#grad_green)" stroke="#16a34a" stroke-width="2"/>
      <text x="390" y="163" text-anchor="middle" font-size="13" font-weight="bold" fill="white" font-family="system-ui">Acétyl-CoA (C₂)</text>
      <line x1="390" y1="175" x2="390" y2="205" stroke="#16a34a" stroke-width="2" marker-end="url(#arrowGreen)"/>
    `},
    { id: 'cycle_circle', label: 'Cercle du cycle', delay: 500, svgContent: `
      <circle cx="390" cy="370" r="155" fill="none" stroke="#16a34a" stroke-width="3" stroke-dasharray="12,6" opacity="0.4"/>
      <text x="390" y="365" text-anchor="middle" font-size="15" font-weight="bold" fill="#14532d" font-family="system-ui" opacity="0.3">CYCLE DE</text>
      <text x="390" y="385" text-anchor="middle" font-size="15" font-weight="bold" fill="#14532d" font-family="system-ui" opacity="0.3">KREBS</text>
    `},
    { id: 'molecules', label: 'Molécules', delay: 800, svgContent: `
      <ellipse cx="390" cy="215" rx="65" ry="22" fill="#bbf7d0" stroke="#16a34a" stroke-width="2"/>
      <text x="390" y="220" text-anchor="middle" font-size="12" font-weight="bold" fill="#166534" font-family="system-ui">Citrate (C₆)</text>
      <ellipse cx="560" cy="280" rx="68" ry="22" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
      <text x="560" y="285" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e40af" font-family="system-ui">Isocitrate (C₆)</text>
      <ellipse cx="580" cy="370" rx="75" ry="22" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
      <text x="580" y="375" text-anchor="middle" font-size="11" font-weight="bold" fill="#92400e" font-family="system-ui">α-Cétoglutarate (C₅)</text>
      <ellipse cx="540" cy="460" rx="65" ry="22" fill="#fce7f3" stroke="#db2777" stroke-width="2"/>
      <text x="540" y="465" text-anchor="middle" font-size="11" font-weight="bold" fill="#9d174d" font-family="system-ui">Succinyl-CoA (C₄)</text>
      <ellipse cx="390" cy="525" rx="60" ry="22" fill="#e0e7ff" stroke="#4f46e5" stroke-width="2"/>
      <text x="390" y="530" text-anchor="middle" font-size="11" font-weight="bold" fill="#3730a3" font-family="system-ui">Succinate (C₄)</text>
      <ellipse cx="235" cy="460" rx="60" ry="22" fill="#ccfbf1" stroke="#0d9488" stroke-width="2"/>
      <text x="235" y="465" text-anchor="middle" font-size="11" font-weight="bold" fill="#115e59" font-family="system-ui">Fumarate (C₄)</text>
      <ellipse cx="215" cy="370" rx="55" ry="22" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/>
      <text x="215" y="375" text-anchor="middle" font-size="11" font-weight="bold" fill="#991b1b" font-family="system-ui">Malate (C₄)</text>
      <ellipse cx="255" cy="275" rx="70" ry="22" fill="#fefce8" stroke="#ca8a04" stroke-width="2"/>
      <text x="255" y="280" text-anchor="middle" font-size="11" font-weight="bold" fill="#854d0e" font-family="system-ui">Oxaloacétate (C₄)</text>
    `},
    { id: 'arrows_products', label: 'Flèches et produits', delay: 1200, svgContent: `
      <path d="M 450 225 Q 510 240, 500 268" stroke="#16a34a" stroke-width="2" fill="none" marker-end="url(#arrowGreen)"/>
      <path d="M 585 302 Q 590 330, 585 348" stroke="#d97706" stroke-width="2" fill="none" marker-end="url(#arrowOrange)"/>
      <text x="650" y="325" font-size="9" fill="#dc2626" font-family="system-ui">CO₂ + NADH</text>
      <path d="M 575 392 Q 565 420, 555 438" stroke="#db2777" stroke-width="2" fill="none" marker-end="url(#arrowRed)"/>
      <text x="650" y="415" font-size="9" fill="#dc2626" font-family="system-ui">CO₂ + NADH</text>
      <path d="M 485 470 Q 440 500, 420 515" stroke="#4f46e5" stroke-width="2" fill="none" marker-end="url(#arrowPurple)"/>
      <text x="480" y="510" font-size="9" fill="#16a34a" font-family="system-ui">GTP (=ATP)</text>
      <path d="M 335 530 Q 290 520, 270 480" stroke="#0d9488" stroke-width="2" fill="none" marker-end="url(#arrowCyan)"/>
      <text x="290" y="530" font-size="9" fill="#7c3aed" font-family="system-ui">FADH₂</text>
      <path d="M 230 438 Q 225 410, 220 392" stroke="#dc2626" stroke-width="2" fill="none" marker-end="url(#arrowRed)"/>
      <path d="M 220 348 Q 235 315, 260 297" stroke="#ca8a04" stroke-width="2" fill="none" marker-end="url(#arrowOrange)"/>
      <text x="150" y="340" font-size="9" fill="#0891b2" font-family="system-ui">NADH</text>
      <path d="M 310 265 Q 350 235, 355 218" stroke="#16a34a" stroke-width="2" fill="none" marker-end="url(#arrowGreen)"/>
    `},
    { id: 'bilan', label: 'Bilan', delay: 1600, svgContent: `
      <rect x="660" y="80" width="170" height="160" rx="12" fill="#ecfdf5" stroke="#059669" stroke-width="2"/>
      <text x="745" y="105" text-anchor="middle" font-size="13" font-weight="bold" fill="#065f46" font-family="system-ui">BILAN (×2 tours)</text>
      <text x="745" y="128" text-anchor="middle" font-size="11" fill="#dc2626" font-family="system-ui">→ 4 CO₂</text>
      <text x="745" y="148" text-anchor="middle" font-size="11" fill="#0891b2" font-family="system-ui">→ 6 NADH,H⁺</text>
      <text x="745" y="168" text-anchor="middle" font-size="11" fill="#7c3aed" font-family="system-ui">→ 2 FADH₂</text>
      <text x="745" y="188" text-anchor="middle" font-size="11" fill="#16a34a" font-family="system-ui">→ 2 GTP (=2 ATP)</text>
      <text x="745" y="220" text-anchor="middle" font-size="10" fill="#64748b" font-family="system-ui">+1 NADH décarboxylation</text>
      <text x="745" y="235" text-anchor="middle" font-size="10" fill="#64748b" font-family="system-ui">pyruvate → acétyl-CoA</text>
    `},
  ],
  annotations: [
    { id: 'a1', x: 310, y: 70, width: 160, height: 110, label: 'Entrée', description: 'Le pyruvate (C₃) perd un CO₂ et se lie au CoA → Acétyl-CoA (C₂). Produit 1 NADH par tour.', color: '#ea580c' },
    { id: 'a2', x: 325, y: 193, width: 130, height: 50, label: 'Citrate', description: 'L\'acétyl-CoA (C₂) + oxaloacétate (C₄) → citrate (C₆). Première réaction du cycle.', color: '#16a34a' },
    { id: 'a3', x: 660, y: 80, width: 170, height: 160, label: 'Bilan', description: 'Par glucose (2 tours): 6 NADH, 2 FADH₂, 2 ATP, 4 CO₂. Les coenzymes réduits iront à la chaîne respiratoire.', color: '#059669' },
  ],
  highlights: [
    { id: 'h1', cx: 390, cy: 370, radius: 170, label: 'Cycle' },
  ],
};

// 05/12/2026 : du bras à la fibre : une fibre musculaire peinte, ouverte. Sous le sarcolemme, les noyaux ; dedans, les
// myofibrilles striées, entourées du réticulum sarcoplasmique, les tubules T et des mitochondries. Le potentiel d'action
// court sur le sarcolemme et descend dans les tubules T, le réticulum libère Ca²⁺, les myofibrilles se contractent, Ca²⁺
// est repompé, elles se relâchent ; les mitochondries fournissent l'ATP.
const FI = 'fibre';
const FI_DUR = 4;
const FI_X0 = 250, FI_X1 = 870, FI_Y0 = 120, FI_Y1 = 470, FI_XC = 570;
const FI_FLEX = echantillons([0, 0, 0, 1, 1, 1, 0, 0], 16);
const FI_D = FI_FLEX.map(f => 54 - 12 * f);
const FI_RANGS = [200, 295, 390];
const FI_MYOS = FI_RANGS.map(y => myofibrilleSvt(FI, FI_XC, y, { n: 5, demi: FI_D, dur: FI_DUR, actine: 34, myosine: 52, h: 54 }));
const fiAn = (attr: string, v: (number | string)[]) => anime(attr, v, FI_DUR);
const fiZ = (j: number) => FI_D.map(d => FI_XC + (j - 2.5) * 2 * d);
/** Calcium : sort des citernes (près de la strie Z j) quand le potentiel arrive, entre dans la myofibrille, puis est repompé. */
const fiCalcium = (j: number, yc: number, ym: number, dx: number) => {
  const z = fiZ(j), on = FI_FLEX.map((_f, i) => (i >= 4 && i <= 13 ? 1 : 0));
  const y = FI_FLEX.map((_f, i) => (i >= 6 && i <= 11 ? ym : yc));
  return billeSvt(FI, 'calcium', 0, 0, 5.5, { dur: FI_DUR, x: z.map(v => v + dx), y, o: on }, '', '#0f172a');
};
export const svt_fibre_musculaire: ScientificSchema = {
  id: 'svt_fibre_musculaire',
  title: 'Ultrastructure de la fibre musculaire striée',
  subject: 'svt',
  keywords: ['fibre musculaire', 'myofibrille', 'réticulum sarcoplasmique', 'tubule t', 'triade', 'ultrastructure', 'الألياف العضلية', 'بنية العضلة', 'sarcolemme', 'calcium', 'Ca2+'],
  category: 'structure',
  viewBox: '0 0 900 560',
  layers: [
    { id: 'muscle', label: 'Le muscle', delay: 0, svgContent: `
      ${EN_DEFS}${defsPeinture(FI)}${defsSvt(FI)}
      ${brasSvt(FI, 95, 110, { k: 0.8, angles: FI_FLEX.map(f => 30 + 80 * f).filter((_v, i) => i % 2 === 0), dur: FI_DUR })}
      <path d="M120 150 L${FI_X0} ${FI_Y0} M118 172 L${FI_X0} ${FI_Y1}" stroke="${EN_MUTED}" stroke-width="1.6" stroke-dasharray="6 5"/>
      <text x="40" y="60" font-size="20" fill="${EN_INK}" font-family="${EN_FONT}">biceps</text>` },
    { id: 'fibre', label: 'La fibre', delay: 400, svgContent: `
      <rect x="${FI_X0 + 6}" y="${FI_Y0 + 10}" width="${FI_X1 - FI_X0}" height="${FI_Y1 - FI_Y0}" rx="40" fill="#000" fill-opacity="0.3"/>
      <rect x="${FI_X0}" y="${FI_Y0}" width="${FI_X1 - FI_X0}" height="${FI_Y1 - FI_Y0}" rx="40" fill="rgb(92,22,36)" stroke="rgb(255,170,170)" stroke-width="4"/>
      <rect x="${FI_X0 + 8}" y="${FI_Y0 + 8}" width="${FI_X1 - FI_X0 - 16}" height="60" rx="30" fill="url(#${FI}-reflet)"/>
      ${[[300, FI_Y0 + 12], [700, FI_Y0 + 12], [460, FI_Y1 - 12], [800, FI_Y1 - 12]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="32" ry="9" fill="url(#${FI}-noyau)" stroke="rgb(225,205,255)" stroke-width="1.5"/>`).join('')}
      ${FI_RANGS.map(y => [-1, 1].map(s => `<rect x="${FI_X0 + 24}" y="${y + s * 38 - 7}" width="${FI_X1 - FI_X0 - 48}" height="14" rx="7" fill="rgb(170,140,240)" fill-opacity="0.55" stroke="rgb(205,190,255)" stroke-width="1"/>`).join('')).join('')}
      ${[0, 1, 2, 3, 4, 5].map(j => { const z = fiZ(j); return `<line x1="${z[0]}" y1="${FI_Y0 + 2}" x2="${z[0]}" y2="${FI_Y1 - 2}" stroke="#22d3ee" stroke-width="3" stroke-opacity="0.75">${fiAn('x1', z)}${fiAn('x2', z)}</line>`; }).join('')}
      ${FI_MYOS.map(m => m.svg).join('')}
      ${[[350, 247], [520, 343], [700, 247], [800, 343]].map(([x, y], i) => mitochondrieSvt(FI, x, y, 30, 8, { cretes: 3, graine: i + 3 })).join('')}` },
    { id: 'excitation', label: 'Excitation et calcium', delay: 900, svgContent: `
      <rect x="${FI_X0}" y="${FI_Y0}" width="${FI_X1 - FI_X0}" height="${FI_Y1 - FI_Y0}" rx="40" fill="none" stroke="#fde047" stroke-width="5" stroke-dasharray="90 2000" stroke-dashoffset="0" opacity="0">${fiAn('stroke-dashoffset', FI_FLEX.map((_f, i) => -Math.min(i, 5) * 130))}${fiAn('opacity', FI_FLEX.map((_f, i) => (i <= 5 ? 1 : 0)))}</rect>
      ${[0, 1, 2, 3, 4, 5].map(j => { const z = fiZ(j); return `<circle cx="${z[0]}" cy="${FI_Y0}" r="6" fill="#fde047" opacity="0">${fiAn('cx', z)}${fiAn('cy', FI_FLEX.map((_f, i) => (i <= 2 ? FI_Y0 : i <= 5 ? FI_Y0 + (FI_Y1 - FI_Y0) * (i - 2) / 3 : FI_Y1)))}${fiAn('opacity', FI_FLEX.map((_f, i) => (i >= 2 && i <= 5 ? 1 : 0)))}</circle>`; }).join('')}
      ${FI_RANGS.flatMap(y => [0, 1, 2, 3, 4, 5].flatMap(j => [fiCalcium(j, y - 38, y - 16, -10), fiCalcium(j, y + 38, y + 16, 10)])).join('')}
      ${[0, 2].map(d => carteAtp(FI, 0, 0, 'atp', 0.6, { dur: FI_DUR, debut: -d, x: [700, 712, 724], y: [258, 272, 282], o: [0, 1, 0] })).join('')}
      ${[0, 2].map(d => carteAtp(FI, 0, 0, 'atp', 0.6, { dur: FI_DUR, debut: -d - 1, x: [520, 532, 544], y: [332, 318, 308], o: [0, 1, 0] })).join('')}` },
    { id: 'legendes', label: 'Légendes', delay: 1300, svgContent: `
      <text x="${FI_X0}" y="${FI_Y0 - 14}" font-size="20" fill="#fca5a5" font-family="${EN_FONT}">sarcolemme</text>
      <path d="M700 ${FI_Y0 + 4} L740 ${FI_Y0 - 30}" stroke="#c4b5fd" stroke-width="1.6"/><text x="744" y="${FI_Y0 - 32}" font-size="20" fill="#c4b5fd" font-family="${EN_FONT}">noyau</text>
      <text x="440" y="${FI_Y0 - 14}" font-size="20" fill="#fde047" font-family="${EN_FONT}">potentiel d’action</text>
      <path d="M${FI_X0 + 30} 200 L180 300" stroke="#fda4af" stroke-width="1.6"/><text x="176" y="320" text-anchor="end" font-size="20" fill="#fda4af" font-family="${EN_FONT}">myofibrille</text>
      <path d="M${FI_X0 + 30} 333 L180 360" stroke="#c4b5fd" stroke-width="1.6"/><text x="176" y="372" text-anchor="end" font-size="20" fill="#c4b5fd" font-family="${EN_FONT}">réticulum</text><text x="176" y="394" text-anchor="end" font-size="20" fill="#c4b5fd" font-family="${EN_FONT}">sarcoplasmique</text>
      <path d="M${fiZ(0)[0]} ${FI_Y1} L230 460" stroke="#22d3ee" stroke-width="1.6">${fiAn('d', fiZ(0).map(z => `M${z} ${FI_Y1} L230 460`))}</path><text x="226" y="470" text-anchor="end" font-size="20" fill="#22d3ee" font-family="${EN_FONT}">tubule T</text>
      <path d="M800 351 L800 505" stroke="#fb923c" stroke-width="1.6"/><text x="800" y="528" text-anchor="middle" font-size="20" fill="#fb923c" font-family="${EN_FONT}">mitochondrie → ATP</text>
      <path d="M${fiZ(2)[0] - 10} 362 L520 505" stroke="${EN_INK}" stroke-width="1.6">${fiAn('d', fiZ(2).map(z => `M${z - 10} 362 L520 505`))}</path><text x="520" y="528" text-anchor="middle" font-size="20" fill="${EN_INK}" font-family="${EN_FONT}">Ca²⁺</text>` },
  ],
  annotations: [
    { id: 'a1', x: 30, y: 40, width: 200, height: 230, label: 'Muscle → fibre', description: 'Le muscle est formé de faisceaux de fibres musculaires ; chaque fibre est une cellule géante à plusieurs noyaux, placés sous le sarcolemme.', color: '#dc2626' },
    { id: 'a2', x: FI_X0, y: FI_Y0, width: FI_X1 - FI_X0, height: FI_Y1 - FI_Y0, label: 'Fibre musculaire', description: 'Elle contient des myofibrilles striées (succession de sarcomères), des mitochondries qui fournissent l’ATP, et le réticulum sarcoplasmique, réserve de Ca²⁺.', color: '#be123c' },
    { id: 'a3', x: 440, y: 160, width: 260, height: 260, label: 'Excitation-contraction', description: 'Le potentiel d’action se propage sur le sarcolemme et dans les tubules T ; le réticulum libère Ca²⁺, ce qui permet la formation des ponts actine-myosine : les myofibrilles se raccourcissent. Ca²⁺ est ensuite repompé (avec consommation d’ATP) et la fibre se relâche.', color: '#0891b2' },
  ],
  highlights: [
    { id: 'h1', cx: FI_XC, cy: 295, radius: 200, label: 'Myofibrilles' },
  ],
};

// 05/12/2026 : un même glucose, deux sorts. À gauche, la mitochondrie respire (O₂ entre, CO₂ et H₂O sortent) et les
// cartes ATP tombent une à une jusqu'à une pile de 36 ; à droite, la levure fermente : 2 ATP seulement, et l'éthanol
// (ou l'acide lactique) garde encore de l'énergie — il brille. Les 2 premières cartes, des deux côtés, sont celles de la
// glycolyse commune.
const BI = 'bilan';
const BI_DUR = 10;
const BI_N = 60;
/** Une carte qui tombe à son tour (rang i sur `sur`) et se pose en (x, yRepos) ; tout disparaît en fin de cycle. */
const biCarte = (i: number, sur: number, x: number, yRepos: number, yHaut: number) => {
  const t0 = 0.04 + (0.62 * i) / sur, t1 = t0 + 0.05;
  const u = Array.from({ length: BI_N + 1 }, (_, s) => s / BI_N);
  const y = u.map(v => (v < t0 ? yHaut : v < t1 ? yHaut + ((yRepos - yHaut) * (v - t0)) / (t1 - t0) : yRepos));
  const o = u.map(v => (v < t0 || v > 0.94 ? 0 : 1));
  return carteAtp(BI, x, yRepos, 'atp', 0.62, { dur: BI_DUR, x: u.map(() => x), y, o });
};
const BI_PILE = Array.from({ length: 36 }, (_, i) => biCarte(i, 36, 45 + (i % 6) * 52, 528 - Math.floor(i / 6) * 23, 300)).join('');
export const svt_bilan_energetique: ScientificSchema = {
  id: 'svt_bilan_energetique',
  title: 'Bilan énergétique — respiration et fermentation',
  subject: 'svt',
  keywords: ['bilan', 'énergétique', 'rendement', 'comparaison', 'respiration', 'fermentation', 'atp', 'حصيلة طاقية', 'مقارنة', 'bilan énergétique', 'rendement énergétique'],
  category: 'comparison',
  viewBox: '0 0 900 560',
  layers: [
    { id: 'glucose', label: 'Un glucose', delay: 0, svgContent: `
      ${EN_DEFS}${defsSvt(BI)}
      ${glucoseSvt(BI, 450, 62, 0.8)}
      <text x="450" y="34" text-anchor="middle" font-size="21" fill="#facc15" font-family="${EN_FONT}">1 glucose</text>
      <path d="M380 90 C320 120 280 140 250 160" fill="none" stroke="#fca5a5" stroke-width="3" marker-end="url(#enArrow)"/>
      <path d="M520 90 C580 120 620 140 650 160" fill="none" stroke="${EN_ALERT}" stroke-width="3" marker-end="url(#enArrow)"/>
      <text x="300" y="112" text-anchor="end" font-size="21" fill="#fca5a5" font-family="${EN_FONT}">avec O₂</text>
      <text x="600" y="112" font-size="21" fill="${EN_ALERT}" font-family="${EN_FONT}">sans O₂</text>` },
    { id: 'respiration', label: 'Respiration', delay: 400, svgContent: `
      ${mitochondrieSvt(BI, 200, 225, 120, 62, { cretes: 5, angle: -4, graine: 6 })}
      ${[0, 1.5].map(d => o2Svt(BI, 0, 0, 0.9, { dur: 3, debut: -d, x: [30, 55, 80], y: [160, 185, 210], o: [0, 1, 0] })).join('')}
      ${[0, 1.5].map(d => co2Svt(BI, 0, 0, 0.9, { dur: 3, debut: -d, x: [330, 360, 390], y: [250, 280, 310], o: [0, 1, 0] })).join('')}
      ${h2oSvt(BI, 0, 0, 1.1, { dur: 3, debut: -0.7, x: [320, 345, 370], y: [270, 310, 350], o: [0, 1, 0] })}
      <text x="40" y="150" font-size="20" fill="#fca5a5" font-family="${EN_FONT}">O₂</text>
      <text x="400" y="345" font-size="20" fill="${EN_INK}" font-family="${EN_FONT}">CO₂ + H₂O</text>
      <text x="200" y="316" text-anchor="middle" font-size="22" fill="#fb923c" font-family="${EN_FONT}">respiration</text>
      ${BI_PILE}
      <text x="345" y="450" font-size="22" fill="${EN_ATP}" font-family="${EN_FONT}">36 à 38 ATP</text>
      <text x="345" y="478" font-size="20" fill="${EN_INK}" font-family="${EN_FONT}">rendement ≈ 40 %</text>
      <text x="345" y="506" font-size="19" fill="${EN_MUTED}" font-family="${EN_FONT}">dégradation complète</text>` },
    { id: 'fermentation', label: 'Fermentation', delay: 700, svgContent: `
      ${levureSvt(BI, 690, 225, 52, { bourgeon: true, graine: 9 })}
      ${[0, 1.5].map(d => co2Svt(BI, 0, 0, 0.8, { dur: 3, debut: -d, x: [745, 770, 795], y: [190, 165, 140], o: [0, 1, 0] })).join('')}
      ${eclatSvt(BI, 800, 268, 34, 1.6)}${ethanolSvt(BI, 800, 268, 0.85)}
      ${eclatSvt(BI, 800, 338, 34, 1.6, -0.8)}${lactiqueSvt(BI, 800, 338, 0.75)}
      <text x="812" y="140" font-size="20" fill="${EN_INK}" font-family="${EN_FONT}">CO₂</text>
      <text x="840" y="310" text-anchor="middle" font-size="19" fill="#fde68a" font-family="${EN_FONT}">éthanol</text>
      <text x="800" y="384" text-anchor="middle" font-size="19" fill="#fda4af" font-family="${EN_FONT}">ou acide lactique</text>
      <text x="690" y="316" text-anchor="middle" font-size="22" fill="${EN_ALERT}" font-family="${EN_FONT}">fermentation</text>
      ${biCarte(0, 36, 640, 528, 300)}${biCarte(1, 36, 640, 504, 300)}
      <text x="680" y="528" font-size="22" fill="${EN_ATP}" font-family="${EN_FONT}">2 ATP</text>
      <text x="600" y="456" font-size="20" fill="${EN_INK}" font-family="${EN_FONT}">rendement ≈ 2 %</text>
      <text x="600" y="484" font-size="19" fill="${EN_MUTED}" font-family="${EN_FONT}">dégradation incomplète</text>
      <text x="800" y="412" text-anchor="middle" font-size="19" fill="#fde68a" font-family="${EN_FONT}">énergie restante</text>` },
  ],
  annotations: [
    { id: 'a1', x: 30, y: 150, width: 380, height: 390, label: 'Respiration', description: 'Avec O₂, le glucose est oxydé complètement en CO₂ et H₂O : glycolyse (2 ATP) + cycle de Krebs (2 ATP) + chaîne respiratoire (32 à 34 ATP) = 36 à 38 ATP. Rendement ≈ 40 %, le reste est dissipé en chaleur.', color: '#16a34a' },
    { id: 'a2', x: 560, y: 150, width: 320, height: 390, label: 'Fermentation', description: 'Sans O₂, seule la glycolyse produit de l’ATP : 2 ATP. Le produit (éthanol ou acide lactique) est encore une molécule organique riche en énergie : rendement ≈ 2 %.', color: '#dc2626' },
  ],
  highlights: [
    { id: 'h1', cx: 175, cy: 470, radius: 120, label: '36-38 ATP' },
    { id: 'h2', cx: 645, cy: 516, radius: 45, label: '2 ATP' },
  ],
};




/**
 * Cellule végétale — le schéma qui manquait, et son absence se voyait.
 *
 * Faute de l'avoir, le tuteur répondait « structure de la cellule végétale »
 * par un TABLEAU organite / rôle. Le tableau était juste, mais on ne peut pas
 * situer une paroi dans un tableau : l'élève doit voir que la vacuole occupe
 * presque tout le volume et REPOUSSE le noyau contre la membrane.
 *
 * Aucun des moteurs ne pouvait le dessiner — ni repère, ni réseau, ni
 * mécanique — et rien n'existait à afficher. Le seul remède était de le
 * dessiner.
 *
 * La composition suit les trois questions du BAC : ce qui entoure (paroi puis
 * membrane, deux traits distincts qu'on confond sans cesse), ce qui occupe
 * (la vacuole), et ce qui est PROPRE au végétal — rappelé en bas, parce que
 * c'est la comparaison qui est demandée, pas la liste.
 */
// 05/12/2026 : une vraie cellule végétale peinte : paroi de cellulose épaisse, membrane, cytoplasme vert pâle, grande
// vacuole qui plaque le reste contre la paroi, noyau repoussé dans un coin. Les chloroplastes et les mitochondries
// tournent autour de la vacuole (cyclose), comme au microscope.
const CV = 'cellveg';
const CV_C: [number, number] = [460, 300];
const CV_DUR = 36;
/** Boucle de cyclose : un rectangle aux coins arrondis (superellipse) entre la vacuole et la membrane. */
const cvTour = (j: number, n: number) => Array.from({ length: 41 }, (_, i) => {
  const a = 2 * Math.PI * (i / 40 + j / n), c = Math.cos(a), s = Math.sin(a);
  return [CV_C[0] + 152 * Math.sign(c) * Math.abs(c) ** 0.45, CV_C[1] + 166 * Math.sign(s) * Math.abs(s) ** 0.45] as [number, number];
});
const cvChloroplaste = (j: number, n: number) => {
  const tr = cvTour(j, n), X = tr.map(q => q[0]), Y = tr.map(q => q[1]);
  const a = (dx: number, dy: number) => anime('cx', X.map(v => v + dx), CV_DUR) + anime('cy', Y.map(v => v + dy), CV_DUR);
  return `<ellipse cx="${X[0]}" cy="${Y[0]}" rx="20" ry="13" fill="url(#${CV}-b-chlorophylle)" stroke="#14532d" stroke-width="1.5">${a(0, 0)}</ellipse>`
    + [-8, 0, 8].map(dx => `<circle cx="${X[0] + dx}" cy="${Y[0]}" r="3.4" fill="#166534">${a(dx, 0)}</circle>`).join('')
    + `<circle cx="${X[0] - 7}" cy="${Y[0] - 5}" r="2.6" fill="#fff" fill-opacity="0.45">${a(-7, -5)}</circle>`;
};
const cvMito = (j: number, n: number) => {
  const tr = cvTour(j, n);
  return `<ellipse cx="${tr[0][0]}" cy="${tr[0][1]}" rx="13" ry="8" fill="rgb(255,176,110)" stroke="rgb(200,60,30)" stroke-width="1.6">${anime('cx', tr.map(q => q[0]), CV_DUR)}${anime('cy', tr.map(q => q[1]), CV_DUR)}</ellipse>`
    + `<ellipse cx="${tr[0][0]}" cy="${tr[0][1]}" rx="8" ry="4" fill="none" stroke="rgb(200,60,30)" stroke-width="1" stroke-dasharray="3 2">${anime('cx', tr.map(q => q[0]), CV_DUR)}${anime('cy', tr.map(q => q[1]), CV_DUR)}</ellipse>`;
};
export const svt_cellule_vegetale: ScientificSchema = {
  id: 'svt_cellule_vegetale',
  title: 'La cellule végétale et ses organites',
  subject: 'svt',
  keywords: ['cellule végétale', 'paroi cellulosique', 'paroi', 'vacuole', 'chloroplaste',
    'chlorophylle', 'photosynthèse', 'membrane plasmique', 'cytoplasme', 'organite',
    'الخلية النباتية', 'الجدار السليلوزي', 'الفجوة', 'cyclose'],
  category: 'structure',
  viewBox: '0 0 920 620',
  layers: [
    { id: 'paroi', label: 'Paroi cellulosique', delay: 0, svgContent: `
      ${EN_DEFS}${defsSvt(CV)}
      <rect x="258" y="82" width="420" height="450" rx="34" fill="#000" fill-opacity="0.32"/>
      <rect x="250" y="72" width="420" height="450" rx="34" fill="url(#${CV}-paroi)" stroke="#365314" stroke-width="2"/>
      ${[0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${262 + i * 60} 76 L${282 + i * 60} 84" stroke="#ecfccb" stroke-opacity="0.35" stroke-width="2"/>`).join('')}` },
    { id: 'membrane', label: 'Membrane et cytoplasme', delay: 300, svgContent: `
      <rect x="266" y="88" width="388" height="418" rx="24" fill="#0f2a22"/>
      <rect x="266" y="88" width="388" height="418" rx="24" fill="url(#${CV}-hyalo)" stroke="rgb(250,204,96)" stroke-width="3"/>
      <ellipse cx="380" cy="130" rx="90" ry="18" fill="url(#${CV}-reflet)"/>` },
    { id: 'vacuole', label: 'Vacuole', delay: 600, svgContent: `
      <path d="M352 170 Q352 146 380 146 L540 146 Q568 146 568 172 L568 428 Q568 454 540 454 L420 454 Q400 454 396 430 Q390 400 360 396 Q352 394 352 380 Z" fill="url(#${CV}-vacuole)" stroke="#7dd3fc" stroke-width="2.5"/>
      <ellipse cx="450" cy="180" rx="80" ry="16" fill="url(#${CV}-reflet)"/>` },
    { id: 'organites', label: 'Chloroplastes et mitochondries (cyclose)', delay: 1200, svgContent: `
      ${Array.from({ length: 9 }, (_, j) => cvChloroplaste(j, 9)).join('')}
      ${[0.5, 3.5, 6.5].map(j => cvMito(j, 9)).join('')}` },
    { id: 'noyau', label: 'Noyau', delay: 1400, svgContent: `
      <circle cx="328" cy="438" r="38" fill="url(#${CV}-noyau)" stroke="rgb(225,205,255)" stroke-width="2.5"/>
      <circle cx="336" cy="444" r="11" fill="rgb(80,40,140)" fill-opacity="0.65"/>
      <ellipse cx="318" cy="420" rx="16" ry="7" fill="url(#${CV}-reflet)"/>` },
    { id: 'legendes', label: 'Légendes', delay: 1600, svgContent: `
      <path d="M254 140 L214 140" stroke="#a3e635" stroke-width="1.8"/><text x="208" y="134" text-anchor="end" font-size="21" fill="#a3e635" font-family="${EN_FONT}">paroi</text><text x="208" y="158" text-anchor="end" font-size="21" fill="#a3e635" font-family="${EN_FONT}">cellulosique</text>
      <path d="M268 230 L214 230" stroke="#fcd34d" stroke-width="1.8"/><text x="208" y="224" text-anchor="end" font-size="21" fill="#fcd34d" font-family="${EN_FONT}">membrane</text><text x="208" y="248" text-anchor="end" font-size="21" fill="#fcd34d" font-family="${EN_FONT}">plasmique</text>
      <path d="M290 320 L214 330" stroke="#86efac" stroke-width="1.8"/><text x="208" y="336" text-anchor="end" font-size="21" fill="#86efac" font-family="${EN_FONT}">cytoplasme</text>
      <path d="M292 446 L214 470" stroke="#c4b5fd" stroke-width="1.8"/><text x="208" y="476" text-anchor="end" font-size="21" fill="#c4b5fd" font-family="${EN_FONT}">noyau</text>
      <path d="M560 300 L712 300" stroke="#7dd3fc" stroke-width="1.8"/><text x="718" y="306" font-size="21" fill="#7dd3fc" font-family="${EN_FONT}">vacuole</text>
      <path d="M640 200 L712 180" stroke="#4ade80" stroke-width="1.8"/><text x="718" y="186" font-size="21" fill="#4ade80" font-family="${EN_FONT}">chloroplaste</text>
      <path d="M640 420 L712 430" stroke="#fb923c" stroke-width="1.8"/><text x="718" y="436" font-size="21" fill="#fb923c" font-family="${EN_FONT}">mitochondrie</text>
      <text x="460" y="570" text-anchor="middle" font-size="20" fill="${EN_MUTED}" font-family="${EN_FONT}">les organites circulent : cyclose</text>` },
  ],
  annotations: [
    { id: 'a_paroi', x: 250, y: 72, width: 420, height: 18, label: 'Paroi cellulosique', color: '#a16207',
      description: "Enveloppe rigide de cellulose, à l'extérieur de la membrane. Elle donne sa forme à la cellule et l'empêche d'éclater quand elle absorbe l'eau. La cellule animale n'en a pas." },
    { id: 'a_vacuole', x: 352, y: 146, width: 216, height: 308, label: 'Vacuole', color: '#2563eb',
      description: "Poche remplie de suc cellulaire (eau, sels, pigments). Chez une cellule végétale adulte, elle occupe l'essentiel du volume et plaque le cytoplasme contre la membrane." },
    { id: 'a_chloroplastes', x: 290, y: 110, width: 340, height: 380, label: 'Chloroplastes', color: '#15803d',
      description: "Organites verts contenant la chlorophylle : ils captent la lumière et réalisent la photosynthèse. Ils sont propres à la cellule végétale ; mitochondries, noyau et cytoplasme sont communs avec la cellule animale." },
    { id: 'a_noyau', x: 290, y: 400, width: 76, height: 76, label: 'Noyau', color: '#92400e',
      description: "Il contient l'information génétique. Repoussé en périphérie par la vacuole — position typique de la cellule végétale." },
  ],
  highlights: [
    { id: 'h_paroi', cx: 254, cy: 200, radius: 40, label: 'Paroi cellulosique' },
    { id: 'h_membrane', cx: 268, cy: 300, radius: 34, label: 'Membrane plasmique' },
    { id: 'h_vacuole', cx: 460, cy: 300, radius: 110, label: 'Vacuole' },
    { id: 'h_noyau', cx: 328, cy: 438, radius: 46, label: 'Noyau' },
    { id: 'h_chloroplastes', cx: 612, cy: 300, radius: 60, label: 'Chloroplastes' },
  ],
};

export const SVT_SCHEMAS = [
  svt_cellule_vegetale,
  svt_dorsale_accretion,
  svt_metamorphisme,
  svt_chaine_montagnes,
  svt_glycolyse,
  svt_respiration_cellulaire,
  svt_fermentation,
  svt_muscle_sarcomere,
  svt_adn_structure,
  svt_transcription_traduction,
  svt_mitose,
  svt_subduction,
  svt_cellule_mitochondrie,
  svt_mitochondrie_structure,
  svt_chaine_respiratoire,
  svt_cycle_krebs,
  svt_fibre_musculaire,
  svt_bilan_energetique,
];

// Génétique et géologie : redessinés, peints et animés (05/12/2026).
import {
  svt_subduction,
  svt_dorsale_accretion,
  svt_metamorphisme,
  svt_chaine_montagnes,
  svt_adn_structure,
  svt_mitose,
  svt_transcription_traduction,
} from './schemas_svt_genetique_geologie';

export {
  svt_subduction,
  svt_dorsale_accretion,
  svt_metamorphisme,
  svt_chaine_montagnes,
  svt_adn_structure,
  svt_mitose,
  svt_transcription_traduction,
};
