import type { ScientificSchema } from './types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, pencilDefs } from './pencilPalette';
import {
  agitateur, agitation, bain, becher, billesQuiVoyagent, bulles, burette, chrono, compteGouttes, defsChimie, defsPeinture,
  fil, phmetre, generateur, lame, lampe, montageReflux, pontSalin, potence, poudre, sonde, thermometre, tube, TEINTES,
  COULEUR_ELECTRON, type Teinte,
} from './peintureSvg';

/*
 * Schémas de synthèse de chimie (2 BAC PC BIOF). 05/12/2026 (l'utilisateur) : « toujours privilégier le réalisme au lieu
 * du texte », « la simulation doit être réelle et bouger, avec des instruments plus réels ». Les cadres de texte sont
 * remplacés par la vraie verrerie peinte qui BOUGE (peintureSvg.ts, bloc « Chimie ») ; la craie garde des légendes
 * courtes, les formules en notation et les valeurs ; les explications sont dans `annotations[].description`.
 * La courbe de dosage est CALCULÉE (électroneutralité, voir `phDosage`).
 */

type Pt = [number, number];
const f1 = (v: number) => v.toFixed(1);
const T = (x: number, y: number, s: string, couleur: string, taille = 20, ancre: 'start' | 'middle' | 'end' = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${ancre}" font-size="${taille}" fill="${couleur}" font-family="${FONT}">${s}</text>`;
const DEFS = (p: string) => pencilDefs(p) + defsPeinture(p) + defsChimie(p);
const FE3: Teinte = ['#f59e0b', 0.7];

/** Un atome peint (bille à reflet) : O rouge, H blanc… couleurs du lexique commun. */
const atome = (x: number, y: number, r: number, c: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#0f172a" stroke-opacity="0.5" stroke-width="1"/><circle cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.32)}" r="${f1(r * 0.3)}" fill="#fff" fill-opacity="0.55"/>`;
const ROUGE_O = '#eb5546', BLANC_H = '#ebf0f5';
const eau = (x: number, y: number) => atome(x - 15, y + 15, 9, BLANC_H) + atome(x + 15, y + 15, 9, BLANC_H) + atome(x, y, 17, ROUGE_O);

// ═══════════════════════════════════════════════════════════════
// CHIMIE — Ch1: Cinétique chimique
// ═══════════════════════════════════════════════════════════════

const CIN = 'chem-cin';
export const chem_cinetique: ScientificSchema = {
  id: 'chem_cinetique',
  title: 'Transformations lentes et rapides — facteurs cinétiques',
  subject: 'chemistry',
  keywords: ['cinétique', 'vitesse', 'réaction', 'concentration', 'temps demi-réaction', 'demi-réaction', 'temps de demi-réaction', 'avancement', 'transformations lentes', 'transformations rapides', 'suivi temporel', 'سرعة التفاعل', 'حركية كيميائية', 'facteurs cinétiques', 'précipité', 'catalyseur', 'température'],
  category: 'diagram',
  viewBox: '0 0 850 480',
  layers: [
    { id: 'classification', label: 'Classer par durée', delay: 0, svgContent: `${DEFS(CIN)}
      ${T(40, 40, 'RAPIDE', P.positive, 24, 'start')}
      ${chrono(CIN + 'r', 75, 165, 40, '1 s', P.positive)}
      ${becher(CIN, 'rapide', 140, 110, 120, 120, { niveau: 0.55, virage: { teinte: TEINTES.precipite, valeurs: '0;0;0.95;0.95;0', keyTimes: '0;0.8;0.83;0.97;1', dur: 4 } })}
      ${compteGouttes(200, 98, { yChute: 162, periode: 4 })}${T(200, 262, 'précipitation', P.ink, 20)}
      ${T(450, 40, 'LENTE', P.alert, 24, 'start')}
      ${chrono(CIN + 'l', 490, 165, 44, '30 min', P.alert)}
      ${becher(CIN, 'lente', 560, 110, 120, 120, { niveau: 0.6, virage: { teinte: TEINTES.diiode, valeurs: '0;0.95;0.95;0', keyTimes: '0;0.85;0.95;1', dur: 10 } })}
      ${T(610, 262, 'I₂ se forme', P.ink, 20)}` },
    { id: 'facteurs', label: 'Facteurs cinétiques', delay: 600, svgContent: `
      ${bain(CIN, 'bain', 38, 360, 130, 80, 'chaud')}
      ${becher(CIN, 'chaud', 62, 330, 80, 105, { niveau: 0.5, dedans: bulles(70, 134, 432, 386, { n: 8, periode: 0.9, graine: 3 }) })}
      ${thermometre(158, 296, 430, 0.82, { de: 0.3, dur: 5 })}${T(105, 468, 'T ↑', P.control, 22)}
      ${becher(CIN, 'conc', 245, 330, 110, 110, { niveau: 0.68, dedans: agitation(252, 368, 348, 436, { n: 14, r: 4, vif: 1.3, couleur: P.input, graine: 4 }) })}${T(300, 468, 'c ↑', P.input, 22)}
      ${becher(CIN, 'poudre', 440, 330, 110, 110, { niveau: 0.6, dedans: poudre(452, 538, 437, { effervescent: true, ySurface: 378, graine: 6 }) })}${T(495, 468, 'surface ↑', P.observed, 22)}
      ${T(300, 300, 'pour accélérer', P.muted, 20)}` },
    { id: 'catalyseur', label: 'Catalyseur', delay: 1100, svgContent: `
      ${becher(CIN, 'cat', 640, 345, 120, 95, { niveau: 0.6, virage: { teinte: FE3, valeurs: '0.3;0.3', dur: 1 }, dedans: bulles(652, 748, 436, 386, { n: 12, periode: 0.8, graine: 9 }) })}
      ${compteGouttes(700, 333, { teinte: FE3, yChute: 386, periode: 2.4 })}
      ${T(700, 468, 'catalyseur', P.reference, 22)}${T(790, 300, 'régénéré', P.reference, 19)}` },
  ],
  annotations: [
    { id: 'a1', x: 30, y: 15, width: 390, height: 260, label: 'Rapide', description: 'La transformation paraît immédiate à l’échelle de l’observation : le précipité apparaît dès que la goutte tombe (précipitation, réaction acide-base).', color: '#2563eb' },
    { id: 'a2', x: 440, y: 15, width: 390, height: 260, label: 'Lente', description: 'L’évolution est observable et peut être suivie dans le temps : le diiode brunit le mélange pendant des dizaines de minutes (corrosion, estérification).', color: '#f97316' },
    { id: 'a3', x: 30, y: 285, width: 560, height: 190, label: 'Facteurs cinétiques', description: 'Une température plus élevée, des réactifs plus concentrés ou un solide divisé en poudre rendent la transformation plus rapide.', color: '#ca8a04' },
    { id: 'a4', x: 610, y: 285, width: 230, height: 190, label: 'Catalyseur', description: 'Le catalyseur accélère la réaction, il est régénéré au bilan et ne change pas l’état final d’un même système.', color: '#8b5cf6' },
  ],
  highlights: [
    { id: 'h1', cx: 160, cy: 165, radius: 110, label: 'Rapide', targetLayerId: 'classification' },
    { id: 'h2', cx: 580, cy: 165, radius: 110, label: 'Lente', targetLayerId: 'classification' },
    { id: 'h3', cx: 710, cy: 390, radius: 82, label: 'Catalyseur', targetLayerId: 'catalyseur' },
  ],
};

// ═══════════════════════════════════════════════════════════════
// CHIMIE — Ch3: Radioactivité
// ═══════════════════════════════════════════════════════════════

export const chem_radioactivite: ScientificSchema = {
  id: 'chem_radioactivite',
  title: 'Radioactivité — Décroissance radioactive',
  subject: 'chemistry',
  keywords: ['radioactivité', 'décroissance', 'demi-vie', 'alpha', 'beta', 'gamma', 'noyau', 'نشاط إشعاعي', 'عمر النصف', 'تفكك'],
  category: 'diagram',
  viewBox: '0 0 850 480',
  layers: [
    { id: 'title', label: 'Titre', delay: 0, svgContent: `<text x="425" y="35" text-anchor="middle" font-size="22" font-weight="bold" fill="#0f172a" font-family="system-ui">RADIOACTIVITÉ — التفكك الإشعاعي</text>` },
    { id: 'types', label: 'Types', delay: 300, svgContent: `<rect x="50" y="65" width="750" height="90" rx="10" fill="white" stroke="#e5e7eb" stroke-width="1.5"/><text x="425" y="87" text-anchor="middle" font-size="14" font-weight="bold" fill="#854d0e" font-family="system-ui">Types de radioactivité</text><rect x="70" y="100" width="200" height="42" rx="8" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="170" y="126" text-anchor="middle" font-size="13" font-weight="bold" fill="#dc2626" font-family="system-ui">α: ⁴₂He (noyau He)</text><rect x="290" y="100" width="260" height="42" rx="8" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/><text x="420" y="126" text-anchor="middle" font-size="13" font-weight="bold" fill="#2563eb" font-family="system-ui">β⁻: ⁰₋₁e | β⁺: ⁰₊₁e</text><rect x="570" y="100" width="210" height="42" rx="8" fill="#f0fdf4" stroke="#16a34a" stroke-width="2"/><text x="675" y="126" text-anchor="middle" font-size="13" font-weight="bold" fill="#16a34a" font-family="system-ui">γ: photon (énergie)</text>` },
    { id: 'courbe', label: 'Décroissance', delay: 600, svgContent: `<rect x="50" y="175" width="380" height="200" rx="10" fill="white" stroke="#e5e7eb" stroke-width="1.5"/><text x="240" y="197" text-anchor="middle" font-size="14" font-weight="bold" fill="#7c3aed" font-family="system-ui">Décroissance N(t)</text><line x1="90" y1="355" x2="400" y2="355" stroke="#94a3b8" stroke-width="1.5"/><line x1="90" y1="200" x2="90" y2="360" stroke="#94a3b8" stroke-width="1.5"/><text x="82" y="198" font-size="10" fill="#64748b" font-family="system-ui">N</text><text x="405" y="355" font-size="10" fill="#64748b" font-family="system-ui">t</text><text x="72" y="218" font-size="10" fill="#16a34a" font-family="system-ui">N₀</text><path d="M 90 210 Q 150 280, 210 320 Q 280 348, 400 352" fill="none" stroke="#7c3aed" stroke-width="3"/><line x1="90" y1="282" x2="180" y2="282" stroke="#ea580c" stroke-width="1" stroke-dasharray="3,3"/><line x1="180" y1="282" x2="180" y2="355" stroke="#ea580c" stroke-width="1" stroke-dasharray="3,3"/><text x="138" y="276" font-size="10" font-weight="bold" fill="#ea580c" font-family="system-ui">N₀/2</text><text x="180" y="368" text-anchor="middle" font-size="11" font-weight="bold" fill="#ea580c" font-family="system-ui">t½</text>` },
    { id: 'activite', label: 'Activité', delay: 900, svgContent: `<rect x="460" y="175" width="370" height="200" rx="10" fill="white" stroke="#e5e7eb" stroke-width="1.5"/><text x="645" y="197" text-anchor="middle" font-size="14" font-weight="bold" fill="#dc2626" font-family="system-ui">Activité A(t)</text><line x1="500" y1="355" x2="790" y2="355" stroke="#94a3b8" stroke-width="1.5"/><line x1="500" y1="200" x2="500" y2="360" stroke="#94a3b8" stroke-width="1.5"/><text x="492" y="198" font-size="10" fill="#64748b" font-family="system-ui">A</text><text x="795" y="355" font-size="10" fill="#64748b" font-family="system-ui">t</text><path d="M 500 210 Q 560 280, 620 320 Q 690 348, 790 352" fill="none" stroke="#dc2626" stroke-width="3"/><text x="645" y="260" font-size="11" fill="#dc2626" font-family="system-ui">A = λN = A₀×e^(−λt)</text><text x="645" y="280" font-size="10" fill="#64748b" font-family="system-ui">A en Becquerel (Bq)</text>` },
    { id: 'formules', label: 'Formules', delay: 1200, svgContent: `<rect x="50" y="395" width="380" height="70" rx="10" fill="#fefce8" stroke="#ca8a04" stroke-width="2"/><text x="240" y="418" text-anchor="middle" font-size="13" font-weight="bold" fill="#854d0e" font-family="system-ui">Loi de décroissance</text><text x="70" y="440" font-size="12" fill="#374151" font-family="system-ui">N(t) = N₀×e^(−λt) | λ = ln2/t½</text><text x="70" y="458" font-size="12" fill="#374151" font-family="system-ui">A(t) = λN(t) | m(t) = m₀×e^(−λt)</text><rect x="460" y="395" width="370" height="70" rx="10" fill="white" stroke="#e5e7eb" stroke-width="1.5"/><text x="645" y="418" text-anchor="middle" font-size="13" font-weight="bold" fill="#0f172a" font-family="system-ui">Lois de conservation</text><text x="480" y="440" font-size="12" fill="#374151" font-family="system-ui">Conservation de A (masse) et Z (charge)</text><text x="480" y="458" font-size="12" fill="#374151" font-family="system-ui">ΔE = Δm×c² (énergie libérée)</text>` },
  ],
  annotations: [
    { id: 'a1', x: 50, y: 175, width: 380, height: 200, label: 'N(t)', description: 'Décroissance exponentielle du nombre de noyaux. N(t½)=N₀/2.', color: '#7c3aed' },
    { id: 'a2', x: 460, y: 175, width: 370, height: 200, label: 'A(t)', description: 'Activité A=λN décroît aussi exponentiellement. Unité: Bq.', color: '#dc2626' },
  ],
  highlights: [],
};

// ═══════════════════════════════════════════════════════════════
// CHIMIE — Ch5-6: Acides-bases et pH
// ═══════════════════════════════════════════════════════════════

/**
 * pH exact du dosage de l'acide éthanoïque (CA = 1,0·10⁻² mol/L, VA = 20 mL, pKa = 4,8) par la soude
 * (CB = 1,0·10⁻² mol/L) après ajout de V mL : électroneutralité [H₃O⁺] + [Na⁺] = [HO⁻] + [A⁻], résolue par dichotomie.
 */
export function phDosage(V: number, { CA = 1e-2, VA = 20, CB = 1e-2, pKa = 4.8 } = {}): number {
  const Ka = 10 ** -pKa, Ke = 1e-14, Vt = VA + V, C = CA * VA / Vt, Na = CB * V / Vt;
  const ecart = (pH: number) => { const h = 10 ** -pH; return h + Na - Ke / h - C * Ka / (Ka + h); };
  let a = 0, b = 14;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (ecart(m) > 0) a = m; else b = m; }
  return (a + b) / 2;
}
const DOS = { x0: 290, y0: 470, kx: 6.25, ky: 13.5 };   // V de 0 à 40 mL → x de 290 à 540 ; pH 0 → 14 vers le haut
const dosX = (V: number) => DOS.x0 + DOS.kx * V, dosY = (pH: number) => DOS.y0 - DOS.ky * pH;
const DOSAGE_PTS: Pt[] = Array.from({ length: 81 }, (_, i) => [dosX(i / 2), dosY(phDosage(i / 2))]);
const PH_E = phDosage(20);
const virgule = (v: number) => v.toFixed(1).replace('.', ',');
// 12 s par dosage : la bille parcourt la courbe (V de 0 à 40 mL) sur 80 % du cycle, puis reste au bout ;
// le pH-mètre montre le pH de 2 en 2 mL pendant la même durée, puis la valeur finale.
const DUREE_DOSAGE = 12;
const AFFICHAGE_DOSAGE = [...Array.from({ length: 20 }, (_, i) => virgule(phDosage(2 * i))), ...Array(5).fill(virgule(phDosage(40)))];
const suivreDosage = () => {
  const pts = DOSAGE_PTS.filter((_, i) => i % 2 === 0), m = pts.length;
  const kt = [...pts.map((_, i) => (0.8 * i / (m - 1)).toFixed(4)), '1'].join(';');
  const xs = [...pts, pts[m - 1]].map(q => f1(q[0])).join(';'), ys = [...pts, pts[m - 1]].map(q => f1(q[1])).join(';');
  return `<circle cx="${f1(pts[0][0])}" cy="${f1(pts[0][1])}" r="7" fill="${P.control}" stroke="#0f172a" stroke-width="1.5">
    <animate attributeName="cx" values="${xs}" keyTimes="${kt}" dur="${DUREE_DOSAGE}s" repeatCount="indefinite"/>
    <animate attributeName="cy" values="${ys}" keyTimes="${kt}" dur="${DUREE_DOSAGE}s" repeatCount="indefinite"/></circle>`;
};

const AB = 'chem-ab';
export const chem_acides_bases: ScientificSchema = {
  id: 'chem_acides_bases',
  title: 'Acides et bases — Équilibres en solution aqueuse',
  subject: 'chemistry',
  keywords: ['acide', 'base', 'pH', 'Ka', 'pKa', 'tampon', 'titrage', 'dosage', 'حمض', 'قاعدة', 'معايرة', 'équilibre', 'burette', 'pH-mètre', 'Brønsted', 'proton'],
  category: 'diagram',
  viewBox: '0 0 850 500',
  layers: [
    { id: 'echelle', label: 'Échelle pH', delay: 0, svgContent: `${DEFS(AB)}
      <rect x="80" y="14" width="690" height="30" rx="15" fill="url(#phGrad)" opacity="0.85"/>
      ${[0, 7, 14].map(v => T(Math.round(95 + v * 660 / 14), 70, String(v), P.ink, 20)).join('')}
      ${T(260, 70, 'acide', '#fca5a5', 20)}${T(610, 70, 'basique', '#93c5fd', 20)}` },
    { id: 'definitions', label: 'Définitions', delay: 400, svgContent: `
      ${T(210, 110, 'acide : cède H⁺', P.alert, 21)}
      ${atome(105, 168, 22, '#a78bfa')}${eau(255, 160)}
      ${billesQuiVoyagent(AB, [[130, 160], [170, 132], [215, 126], [252, 140]], { n: 1, dur: 2.6, r: 7, couleur: 'proton', fondu: true })}
      ${T(110, 215, 'AH', P.ink, 20)}${T(255, 215, 'H₂O', P.ink, 20)}
      ${T(210, 248, 'AH + H₂O ⇌ A⁻ + H₃O⁺', P.ink, 20)}
      ${T(600, 110, 'base : capte H⁺', P.input, 21)}
      ${atome(500, 168, 22, '#60a5fa')}${eau(660, 160)}
      ${billesQuiVoyagent(AB, [[675, 175], [640, 132], [580, 125], [522, 150]], { n: 1, dur: 2.6, r: 7, couleur: 'proton', fondu: true })}
      ${T(500, 215, 'B', P.ink, 20)}${T(660, 215, 'H₂O', P.ink, 20)}
      ${T(600, 248, 'B + H₂O ⇌ BH⁺ + HO⁻', P.ink, 20)}` },
    { id: 'titrage', label: 'Titrage', delay: 900, svgContent: `
      ${potence(AB, 46, 490, 228)}
      ${burette(AB, 100, 262, 100, { niveau: 0.75, periode: 0.9, yChute: 425, potenceX: 46 })}
      ${becher(AB, 'dosage', 58, 395, 88, 62, { niveau: 0.6, graduations: false, virage: { teinte: ['#ec4899', 0.6], valeurs: '0;0;0.85;0.85;0', keyTimes: '0;0.4;0.42;0.99;1', dur: DUREE_DOSAGE } })}
      ${agitateur(AB, 102, 458, 112, { yBarreau: 451 })}
      ${fil([[134, 362], [134, 374], [196, 374], [196, 362]])}${sonde(134, 360, 452)}
      ${phmetre(AB, 160, 296, AFFICHAGE_DOSAGE, { dur: DUREE_DOSAGE, k: 0.85 })}
      <path d="M${DOS.x0} ${DOS.y0} L548 ${DOS.y0}" stroke="${P.ink}" stroke-width="2.5" marker-end="url(#${AB}-arrow)"/><path d="M${DOS.x0} ${DOS.y0} L${DOS.x0} 268" stroke="${P.ink}" stroke-width="2.5" marker-end="url(#${AB}-arrow)"/>
      ${T(305, 280, 'pH', P.ink, 20, 'start')}${T(548, 494, 'V (mL)', P.ink, 18, 'end')}
      <path d="${DOSAGE_PTS.map((q, i) => `${i ? 'L' : 'M'}${f1(q[0])} ${f1(q[1])}`).join(' ')}" fill="none" stroke="${P.reference}" stroke-width="3.5"/>
      <line x1="${dosX(20)}" y1="${f1(dosY(PH_E))}" x2="${dosX(20)}" y2="${DOS.y0}" stroke="${P.control}" stroke-width="2" stroke-dasharray="5 5"/>
      <circle cx="${dosX(20)}" cy="${f1(dosY(PH_E))}" r="5" fill="${P.control}"/>${T(dosX(20) + 10, Math.round(dosY(PH_E)) + 6, 'E', P.control, 20, 'start')}
      <line x1="${DOS.x0}" y1="${f1(dosY(4.8))}" x2="${dosX(10)}" y2="${f1(dosY(4.8))}" stroke="${P.positive}" stroke-width="2" stroke-dasharray="5 5"/><line x1="${dosX(10)}" y1="${f1(dosY(4.8))}" x2="${dosX(10)}" y2="${DOS.y0}" stroke="${P.positive}" stroke-width="2" stroke-dasharray="5 5"/>
      ${T(DOS.x0 - 6, Math.round(dosY(4.8)) + 6, 'pKa', P.positive, 18, 'end')}${T(dosX(20), 494, 'VE', P.control, 18)}
      ${suivreDosage()}` },
    { id: 'formules', label: 'Formules', delay: 1300, svgContent: `
      ${T(578, 290, 'pH = −log[H₃O⁺]', P.ink, 20, 'start')}
      ${T(578, 325, 'Ka = [A⁻]·[H₃O⁺] / [AH]', P.input, 20, 'start')}
      ${T(578, 360, 'pH = pKa + log([A⁻]/[AH])', P.input, 20, 'start')}
      ${T(578, 395, 'Ke = [H₃O⁺]·[HO⁻] = 10⁻¹⁴', P.ink, 20, 'start')}
      ${T(578, 430, 'à E : CA·VA = CB·VE', P.control, 20, 'start')}
      ${T(578, 465, 'à VE/2 : pH = pKa', P.positive, 20, 'start')}` },
  ],
  annotations: [
    { id: 'a1', x: 80, y: 10, width: 690, height: 70, label: 'Échelle pH', description: 'pH < 7 : acide ; pH = 7 : neutre ; pH > 7 : basique, à 25 °C. pH = −log[H₃O⁺].', color: '#16a34a' },
    { id: 'a3', x: 60, y: 95, width: 740, height: 165, label: 'Brønsted', description: 'Un acide est une espèce capable de céder un proton H⁺, une base une espèce capable d’en capter un : la bille rose passe de l’acide à l’eau, puis de l’eau à la base.', color: '#dc2626' },
    { id: 'a2', x: 30, y: 262, width: 525, height: 235, label: 'Titrage', description: 'La soude tombe goutte à goutte de la burette ; le pH-mètre suit le pH, calculé exactement ici pour l’acide éthanoïque à 1,0·10⁻² mol/L. Au point d’équivalence E, CA·VA = CB·VE et la phénolphtaléine rosit ; à la demi-équivalence, pH = pKa.', color: '#7c3aed' },
  ],
  highlights: [],
};

// ═══════════════════════════════════════════════════════════════
// CHIMIE — Ch8-9: Piles et électrolyse
// ═══════════════════════════════════════════════════════════════

const PILE = 'chem-pile';
const CUCL2: Teinte = ['#3aa0c8', 0.6];
export const chem_piles_electrolyse: ScientificSchema = {
  id: 'chem_piles_electrolyse',
  title: 'Piles électrochimiques et électrolyse',
  subject: 'chemistry',
  keywords: ['pile', 'électrolyse', 'anode', 'cathode', 'oxydation', 'réduction', 'fem', 'galvani', 'عمود كهروكيميائي', 'تحليل كهربائي', 'قطب', 'pile Daniell', 'pont salin', 'générateur', 'électrons'],
  category: 'comparison',
  viewBox: '0 0 850 500',
  layers: [
    { id: 'pile', label: 'Pile', delay: 0, svgContent: `${DEFS(PILE)}
      ${fil([[95, 110], [95, 55], [199, 55]])}${fil([[231, 55], [335, 55], [335, 110]])}
      ${lampe(PILE, 215, 50, 16)}
      ${becher(PILE, 'zn', 30, 150, 130, 140, { niveau: 0.7, dedans: lame(PILE, 82, 108, 26, 174, 'zinc', { ronge: true, ySurface: 192, dur: 10 }) })}
      ${becher(PILE, 'cu', 270, 150, 130, 140, { niveau: 0.7, teinte: TEINTES.cuivre, palit: { valeurs: '1;0.45;1', keyTimes: '0;0.95;1', dur: 10 }, dedans: lame(PILE, 322, 108, 26, 174, 'cuivre', { depot: true, ySurface: 192, dur: 10 }) })}
      ${pontSalin(130, 300, 125, 230)}
      ${billesQuiVoyagent(PILE, [[95, 112], [95, 55], [335, 55], [335, 112]], { n: 6, dur: 4.5 })}
      ${T(150, 40, 'e⁻', COULEUR_ELECTRON, 22)}${T(215, 115, 'pont salin', '#fde68a', 18)}
      ${T(95, 318, 'Zn : pôle −', P.input, 20)}${T(335, 318, 'Cu : pôle +', P.control, 20)}
      ${T(95, 345, 'oxydation', P.input, 19)}${T(335, 345, 'réduction', P.control, 19)}
      ${T(215, 380, 'transformation spontanée', P.positive, 20)}` },
    { id: 'electrolyse', label: 'Électrolyse', delay: 700, svgContent: `
      ${generateur(585, 22)}${T(705, 52, 'générateur', P.ink, 19, 'start')}
      ${fil([[609, 67], [609, 92], [554, 92], [554, 110]])}${fil([[671, 67], [671, 92], [724, 92], [724, 110]])}
      ${becher(PILE, 'cucl2', 500, 150, 280, 140, { niveau: 0.7, teinte: CUCL2, dedans:
        lame(PILE, 545, 108, 18, 174, 'graphite') + lame(PILE, 715, 108, 18, 174, 'graphite', { depot: true, ySurface: 192, dur: 9 })
        + bulles(538, 570, 272, 196, { n: 7, periode: 1.4, graine: 4, couleur: '#d9f99d' }) })}
      ${billesQuiVoyagent(PILE, [[671, 72], [671, 92], [724, 92], [724, 112]], { n: 3, dur: 1.8 })}
      ${billesQuiVoyagent(PILE, [[554, 112], [554, 92], [609, 92], [609, 72]], { n: 3, dur: 1.8 })}
      ${T(488, 232, 'Cl₂', '#d9f99d', 20, 'end')}${T(792, 262, 'Cu', '#f0a070', 20, 'start')}
      ${T(554, 318, 'anode (+)', P.input, 20)}${T(724, 318, 'cathode (−)', P.control, 20)}
      ${T(554, 345, 'oxydation', P.input, 19)}${T(724, 345, 'réduction', P.control, 19)}
      ${T(640, 380, 'transformation forcée', P.alert, 20)}` },
    { id: 'formules', label: 'Formules', delay: 1100, svgContent: `
      ${T(215, 425, 'Qr < K : la pile débite', P.ink, 20)}${T(215, 458, 'pile usée : Qr = K', P.muted, 20)}
      ${T(640, 425, 'Q = I·Δt = n(e⁻)·F', P.ink, 20)}${T(640, 458, 'F = 9,65·10⁴ C·mol⁻¹', P.muted, 20)}
      ${T(425, 492, 'oxydation à l’anode · réduction à la cathode', P.positive, 19)}` },
  ],
  annotations: [
    { id: 'a1', x: 20, y: 20, width: 400, height: 370, label: 'Pile', description: 'Pile Daniell : le zinc s’oxyde (pôle −, anode), les ions Cu²⁺ se réduisent en cuivre sur la plaque de cuivre (pôle +, cathode). Les électrons vont du zinc au cuivre par le fil et allument la lampe ; le pont salin ferme le circuit. La transformation est spontanée.', color: '#2563eb' },
    { id: 'a2', x: 440, y: 15, width: 390, height: 375, label: 'Électrolyse', description: 'Le générateur force la transformation inverse : à l’anode reliée au pôle +, les ions chlorure s’oxydent en dichlore ; à la cathode reliée au pôle −, les ions Cu²⁺ se réduisent en cuivre.', color: '#dc2626' },
    { id: 'a3', x: 20, y: 400, width: 810, height: 100, label: 'Quantité d’électricité', description: 'La quantité d’électricité Q = I·Δt = n(e⁻)·F relie le courant et la durée à la quantité d’électrons échangés ; la pile s’arrête quand le quotient de réaction atteint la constante d’équilibre.', color: '#ca8a04' },
  ],
  highlights: [],
};

// ═══════════════════════════════════════════════════════════════
// CHIMIE — Ch10: Chimie organique (estérification)
// ═══════════════════════════════════════════════════════════════

const EST = 'chem-ester';
export const chem_esterification: ScientificSchema = {
  id: 'chem_esterification',
  title: 'Estérification et hydrolyse',
  subject: 'chemistry',
  keywords: ['ester', 'estérification', 'hydrolyse', 'acide carboxylique', 'alcool', 'rendement', 'catalyse', 'أسترة', 'حلمأة', 'كيمياء عضوية', 'chauffage à reflux', 'montage à reflux'],
  category: 'process',
  viewBox: '0 0 850 440',
  layers: [
    { id: 'reaction', label: 'Réaction', delay: 0, svgContent: `${DEFS(EST)}
      ${T(425, 38, 'R−COOH + R′−OH ⇌ R−COO−R′ + H₂O', P.ink, 25)}
      ${T(425, 68, 'acide + alcool ⇌ ester + eau', P.muted, 20)}` },
    { id: 'sens', label: 'Sens', delay: 300, svgContent: `
      ${T(300, 100, 'estérification →', P.alert, 20)}${T(560, 100, '← hydrolyse', P.input, 20)}` },
    { id: 'caract', label: 'Caractéristiques', delay: 700, svgContent: `
      ${montageReflux(EST, 150, 425, { r: 40, hRefrigerant: 140 })}
      ${T(262, 150, 'reflux', P.ink, 20, 'start')}${T(262, 300, '+ H₂SO₄', P.reference, 20, 'start')}
      ${T(262, 340, 'lente · limitée', P.alert, 20, 'start')}${T(262, 378, 'K = 4', P.control, 22, 'start')}
      ${T(557, 140, 'rendement', P.control, 21)}
      ${tube(EST, 'r1', 470, 160, 34, 180, 0.67, { monte: 7 })}${tube(EST, 'r2', 540, 160, 34, 180, 0.6, { monte: 7 })}${tube(EST, 'r3', 610, 160, 34, 180, 0.05, { monte: 7 })}
      ${T(487, 372, '67 %', P.ink, 20)}${T(557, 372, '60 %', P.ink, 20)}${T(627, 372, '5 %', P.ink, 20)}
      ${T(487, 402, '1°', P.muted, 20)}${T(557, 402, '2°', P.muted, 20)}${T(627, 402, '3°', P.muted, 20)}
      ${T(680, 160, 'rendement ↑', P.positive, 21, 'start')}${T(680, 198, 'excès de réactif', P.ink, 19, 'start')}
      ${T(680, 226, 'élimination', P.ink, 19, 'start')}${T(680, 250, 'de l’eau', P.ink, 19, 'start')}${T(680, 280, 'anhydride :', P.reference, 19, 'start')}${T(680, 308, 'totale', P.reference, 19, 'start')}` },
  ],
  annotations: [
    { id: 'a1', x: 50, y: 10, width: 750, height: 100, label: 'Réaction', description: 'Réaction réversible entre un acide carboxylique et un alcool formant un ester et de l’eau ; la réaction inverse est l’hydrolyse.', color: '#2563eb' },
    { id: 'a2', x: 40, y: 120, width: 370, height: 310, label: 'Caractéristiques', description: 'Lente et limitée, on la chauffe à reflux avec de l’acide sulfurique comme catalyseur : le réfrigérant condense les vapeurs qui retombent dans le ballon. Pour un mélange équimolaire, K = 4.', color: '#ca8a04' },
    { id: 'a3', x: 450, y: 120, width: 220, height: 300, label: 'Rendement', description: 'Mélange équimolaire : rendement de 67 % avec un alcool primaire, 60 % avec un secondaire, 5 % avec un tertiaire.', color: '#16a34a' },
    { id: 'a4', x: 670, y: 130, width: 175, height: 200, label: 'Améliorer le rendement', description: 'Un excès d’un réactif ou l’élimination de l’eau déplace l’équilibre ; un anhydride d’acide à la place de l’acide rend la réaction rapide et totale. Le catalyseur accélère sans changer le rendement.', color: '#7c3aed' },
  ],
  highlights: [],
};

export const CHEMISTRY_SCHEMAS = [
  chem_cinetique,
  chem_radioactivite,
  chem_acides_bases,
  chem_piles_electrolyse,
  chem_esterification,
];
