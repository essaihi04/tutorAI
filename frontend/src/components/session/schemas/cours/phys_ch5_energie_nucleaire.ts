/**
 * Croquis et schémas de la banque du tuteur pour le cours « phys_ch5_energie_nucleaire » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Valeurs : uniquement celles du cours (backend/data/curriculum/cadre_reference_2bac_pc.json, EN1–EN8, et les masses de
 * physics/energie-nucleaire-tableau/balance.html) : m_p = 1,00728 u ; m_n = 1,00866 u ; m(⁴He) = 4,00150 u ;
 * m(²H) = 2,01355 u ; m(³H) = 3,01550 u ; 1 u = 1,66·10⁻²⁷ kg = 931,5 MeV/c² ; 1 MeV = 1,6·10⁻¹³ J.
 * Lexique : proton = bille rose, neutron = bille grise (docs/lexique-visuel/proton.md, neutron.md), peints en dégradé.
 * Charte : titres jaunes, résultats verts, pièges roses.
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, BAC_PENCIL_PALETTE_ID, pencilDefs } from '../pencilPalette';

const COURSE = 'phys_ch5_energie_nucleaire';
const CHAPTER = 'Noyaux, masse et énergie';

const JAUNE = '#facc15';
const VERT = '#86efac';
const ROSE = '#f9a8d4';
const BLANC = '#f1f5f9';
const FAIBLE = '#94a3b8';
const CYAN = '#67e8f9';
const ORANGE = '#fdba74';

/** Dégradés des billes du lexique (proton rose, neutron gris) et d'un noyau, préfixés pour éviter les collisions. */
function billesDefs(prefix: string): string {
  return `
    <defs>
      <radialGradient id="${prefix}-p" cx="35%" cy="32%" r="70%">
        <stop offset="0" stop-color="#fde2f0"/><stop offset=".45" stop-color="#f472b6"/><stop offset="1" stop-color="#8a2f5e"/>
      </radialGradient>
      <radialGradient id="${prefix}-n" cx="35%" cy="32%" r="70%">
        <stop offset="0" stop-color="#eef1f5"/><stop offset=".45" stop-color="#a0a8b4"/><stop offset="1" stop-color="#4b5260"/>
      </radialGradient>
      <radialGradient id="${prefix}-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#f472b6" stop-opacity=".30"/><stop offset="1" stop-color="#f472b6" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${prefix}-metal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e5e7eb"/><stop offset=".5" stop-color="#9ca3af"/><stop offset="1" stop-color="#4b5563"/>
      </linearGradient>
    </defs>`;
}

/** Une bille (proton « + » rose ou neutron gris) avec ombre portée et reflet. */
function bille(prefix: string, x: number, y: number, r: number, t: 'p' | 'n'): string {
  const signe = t === 'p' && r >= 8 ? `<text x="${x}" y="${y + r * 0.42}" text-anchor="middle" font-size="${Math.round(r * 1.2)}" font-weight="700" fill="#3b0a24" font-family="Arial">+</text>` : '';
  return `<ellipse cx="${x + r * 0.25}" cy="${y + r * 0.9}" rx="${r * 0.9}" ry="${r * 0.3}" fill="rgba(0,0,0,.28)"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="url(#${prefix}-${t})"/>
    <ellipse cx="${x - r * 0.36}" cy="${y - r * 0.4}" rx="${r * 0.26}" ry="${r * 0.16}" fill="rgba(255,255,255,.6)" transform="rotate(-35 ${x - r * 0.36} ${y - r * 0.4})"/>${signe}`;
}

/** Un noyau : Z protons et N neutrons serrés en spirale (même placement que Lexique.nucleons), halo rose. */
function noyau(prefix: string, cx: number, cy: number, Z: number, N: number, r: number): string {
  const n = Z + N;
  const ordre: Array<'p' | 'n'> = [];
  let p = 0;
  let q = 0;
  for (let i = 0; i < n; i++) {
    const prendP = q >= N || (p < Z && (p + 0.5) / Z <= (q + 0.5) / N);
    if (prendP) { ordre.push('p'); p++; } else { ordre.push('n'); q++; }
  }
  const pts = ordre.map((t, i) => {
    const rr = n === 1 ? 0 : r * 1.9 * Math.sqrt(i + 0.35) * 0.55;
    const an = i * 2.39996;
    return { x: cx + rr * Math.cos(an), y: cy + rr * Math.sin(an), t };
  });
  const R = pts.reduce((m, k) => Math.max(m, Math.hypot(k.x - cx, k.y - cy)), 0) + r;
  const halo = `<circle cx="${cx}" cy="${cy}" r="${(R * 1.6).toFixed(1)}" fill="url(#${prefix}-halo)"/>`;
  return halo + [...pts].sort((a, b) => a.y - b.y).map(k => bille(prefix, +k.x.toFixed(1), +k.y.toFixed(1), r, k.t)).join('');
}

/** Texte au crayon. */
function t(x: number, y: number, s: string, taille: number, couleur: string, ancre: 'start' | 'middle' | 'end' = 'start', gras = false): string {
  // indices écrits comme au cahier : « E_ℓ », « m_p », « E_{lib} » → petit et bas (tspan), jamais le « _ » visible
  const corps = s.replace(/_\{([^}]+)\}|_([^\s·()+−=,;:/]+?)(?=[\s·()+−=,;:/]|$)/g, (_m, a, b) => `<tspan baseline-shift="sub" font-size="68%">${a ?? b}</tspan>`);
  // exposants et indices Unicode (¹⁴⁰, ₅₄, 10⁻²⁷) réécrits en chiffres ordinaires relevés ou baissés : une seule police
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁻';
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const net = corps
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, g => `<tspan baseline-shift="super" font-size="62%">${[...g].map(ch => (ch === '⁻' ? '−' : String(SUP.indexOf(ch)))).join('')}</tspan>`)
    .replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, g => `<tspan baseline-shift="sub" font-size="62%">${[...g].map(ch => String(SUB.indexOf(ch))).join('')}</tspan>`);
  return `<text x="${x}" y="${y}" text-anchor="${ancre}" font-size="${taille}" fill="${couleur}" font-family="${FONT}"${gras ? ' font-weight="700"' : ''}>${net}</text>`;
}

/** Une fraction écrite comme au cahier : numérateur, trait, dénominateur (centrée sur x). */
function fraction(x: number, y: number, num: string, den: string, taille: number, couleur: string, largeur: number): string {
  return `${t(x, y - taille * 0.35, num, taille, couleur, 'middle')}
    <line x1="${x - largeur / 2}" y1="${y}" x2="${x + largeur / 2}" y2="${y}" stroke="${couleur}" stroke-width="2"/>
    ${t(x, y + taille * 1.0, den, taille, couleur, 'middle')}`;
}

/* ── Courbe d'Aston calculée : mêmes noyaux et même interpolation monotone (Fritsch-Carlson) que
 *    physics/energie-nucleaire-tableau/aston.html — elle passe exactement par chaque point, sans dépasser. ── */
const ASTON: Array<[number, number]> = [
  [2, 1.11], [3, 2.83], [4, 7.07], [6, 5.33], [7, 5.61], [9, 6.46], [12, 7.68], [14, 7.52], [16, 7.98], [20, 8.03],
  [40, 8.55], [56, 8.79], [60, 8.78], [90, 8.71], [94, 8.59], [120, 8.5], [140, 8.29], [165, 8.15], [208, 7.87],
  [235, 7.59], [238, 7.57],
];
function pentesAston(): number[] {
  const XS = ASTON.map(a => a[0]);
  const YS = ASTON.map(a => a[1]);
  const n = XS.length;
  const d: number[] = [];
  const m = new Array<number>(n);
  for (let i = 0; i < n - 1; i++) d.push((YS[i + 1] - YS[i]) / (XS[i + 1] - XS[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return m;
}
const PENTES_ASTON = pentesAston();
/** E_ℓ/A (MeV/nucléon) en fonction de A, interpolée. */
export function eParNucleon(A: number): number {
  const i = Math.max(0, Math.min(ASTON.length - 2, ASTON.findIndex((p, k) => k < ASTON.length - 1 && A <= ASTON[k + 1][0])));
  const [x0, y0] = ASTON[i];
  const [x1, y1] = ASTON[i + 1];
  const h = x1 - x0;
  const s = (A - x0) / h;
  const h00 = 2 * s ** 3 - 3 * s ** 2 + 1;
  const h10 = s ** 3 - 2 * s ** 2 + s;
  const h01 = -2 * s ** 3 + 3 * s ** 2;
  const h11 = s ** 3 - s ** 2;
  return h00 * y0 + h10 * h * PENTES_ASTON[i] + h01 * y1 + h11 * h * PENTES_ASTON[i + 1];
}
/* Repère du croquis : A de 0 à 250 sur x ∈ [GX0, GX1] ; −E_ℓ/A de 0 (en haut) à −9 (en bas) sur y ∈ [GY0, GY1]. */
const GX0 = 120;
const GX1 = 840;
const GY0 = 110;
const GY1 = 430;
const ax = (A: number) => GX0 + (A / 250) * (GX1 - GX0);
const ay = (e: number) => GY0 + (e / 9) * (GY1 - GY0);
function cheminAston(): string {
  const pts: string[] = [];
  for (let A = 2; A <= 238; A += A < 20 ? 0.25 : 1) pts.push(`${ax(A).toFixed(1)},${ay(eParNucleon(A)).toFixed(1)}`);
  pts.push(`${ax(238).toFixed(1)},${ay(eParNucleon(238)).toFixed(1)}`);
  return `M${pts.join(' L')}`;
}
function graduationsAston(): string {
  let s = '';
  for (const A of [50, 100, 150, 200, 250]) {
    s += `<line x1="${ax(A)}" y1="${GY0 - 5}" x2="${ax(A)}" y2="${GY0 + 5}" stroke="${FAIBLE}" stroke-width="2"/>${t(ax(A), GY0 - 12, String(A), 18, FAIBLE, 'middle')}`;
  }
  for (const e of [2, 4, 6, 8]) {
    s += `<line x1="${GX0 - 5}" y1="${ay(e)}" x2="${GX0 + 5}" y2="${ay(e)}" stroke="${FAIBLE}" stroke-width="2"/>${t(GX0 - 10, ay(e) + 6, `−${e}`, 18, FAIBLE, 'end')}`;
  }
  return s;
}
function pointAston(A: number, e: number): string {
  const x = ax(A);
  const y = ay(e);
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" fill="${JAUNE}" stroke="#854d0e" stroke-width="1.5"/>`;
}

/* ────────────────────────────── 1. Les unités et les conversions (C1) ────────────────────────────── */
export const PHYS_CH5_CROQUIS_UNITES: ScientificSchema = {
  id: 'phys_ch5_croquis_unites',
  title: 'Croquis — Masse et énergie : u, kg, MeV/c², MeV, eV, J',
  subject: 'physics',
  keywords: ['unité de masse atomique', 'u', 'MeV', 'MeV/c²', 'électronvolt', 'joule', 'conversion', 'E = m·c²', '931,5', 'énergie de masse', 'équivalence masse énergie', 'وحدة'],
  metadata: {
    courseId: COURSE, chapter: CHAPTER, lesson: 'Équivalence masse-énergie et unités',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: BAC_PENCIL_PALETTE_ID, auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Distinguer les unités de masse (u, kg, MeV/c²) des unités d’énergie (MeV, eV, J)', 'Passer d’une masse en u à une énergie en MeV avec 931,5, puis en joules'],
    llmIntents: ['expliquer les conversions u MeV J', 'montrer pourquoi 1 u = 931,5 MeV/c²', 'corriger une confusion masse énergie'],
    drawingSteps: ['Deux colonnes : MASSE et ÉNERGIE', 'Les égalités de chaque colonne', 'Le pont × c² au milieu', 'Un exemple : le défaut de masse de l’hélium 4', 'Le piège des unités'],
  },
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'colonnes', label: 'Masse et énergie', delay: 0, svgContent: `${pencilDefs('ch5-u')}
      ${t(450, 42, 'Masse ↔ énergie : les unités', 28, JAUNE, 'middle', true)}
      <rect x="30" y="70" width="330" height="230" rx="16" fill="rgba(103,232,249,.06)" stroke="${CYAN}" stroke-width="2.5"/>
      ${t(195, 104, 'MASSE', 25, CYAN, 'middle', true)}
      ${t(50, 150, '1 u = 1,66·10⁻²⁷ kg', 23, BLANC)}
      ${t(50, 200, '1 u = 931,5 MeV/c²', 23, BLANC)}
      ${t(50, 250, 'MeV/c² : une masse', 21, FAIBLE)}
      ${t(50, 280, '(u : unité de masse atomique)', 19, FAIBLE)}
      <rect x="540" y="70" width="330" height="230" rx="16" fill="rgba(251,191,36,.06)" stroke="${JAUNE}" stroke-width="2.5"/>
      ${t(705, 104, 'ÉNERGIE', 25, JAUNE, 'middle', true)}
      ${t(560, 150, '1 eV = 1,6·10⁻¹⁹ J', 23, BLANC)}
      ${t(560, 200, '1 MeV = 10⁶ eV', 23, BLANC)}
      ${t(560, 250, '1 MeV = 1,6·10⁻¹³ J', 23, BLANC)}
      ${t(560, 280, '(MeV : méga-électronvolt)', 19, FAIBLE)}` },
    { id: 'pont', label: 'Le pont E = m·c²', delay: 600, svgContent: `
      ${t(450, 126, 'E = m·c²', 27, JAUNE, 'middle', true)}
      ${t(450, 160, '× c²', 21, ORANGE, 'middle')}
      <path d="M372 174 L526 174" stroke="${ORANGE}" stroke-width="3.5" marker-end="url(#ch5-u-arrow)"/>
      ${t(450, 202, 'm en kg → E en J', 19, BLANC, 'middle')}
      ${t(450, 236, '× 931,5', 21, ORANGE, 'middle')}
      <path d="M372 250 L526 250" stroke="${ORANGE}" stroke-width="3.5" marker-end="url(#ch5-u-arrow)"/>
      ${t(450, 278, 'm en u → E en MeV', 19, BLANC, 'middle')}
      ${t(450, 322, 'c = 3,00·10⁸ m/s', 19, FAIBLE, 'middle')}` },
    { id: 'exemple', label: 'Exemple : l’hélium 4', delay: 1200, svgContent: `
      ${t(40, 350, 'Exemple (hélium 4) :', 22, BLANC)}
      ${t(40, 388, 'Δm = 0,03038 u', 22, BLANC)}
      ${t(240, 388, '→  E = 0,03038 × 931,5 ≈ 28,3 MeV', 22, VERT)}
      ${t(240, 424, '→  28,3 × 1,6·10⁻¹³ ≈ 4,5·10⁻¹² J', 22, VERT)}` },
    { id: 'piege', label: 'Le piège', delay: 1800, svgContent: `
      <rect x="30" y="448" width="840" height="56" rx="12" fill="rgba(249,168,212,.08)" stroke="${ROSE}" stroke-width="2"/>
      ${t(450, 484, '⚠ « 1 u = 931,5 MeV » est faux : une masse n’est pas une énergie (MeV/c²)', 21, ROSE, 'middle')}` },
  ],
  annotations: [
    { id: 'masse', x: 30, y: 70, width: 330, height: 230, label: 'Unités de masse', description: 'u, kg et MeV/c² mesurent une masse : 1 u = 1,66·10⁻²⁷ kg = 931,5 MeV/c².', color: CYAN },
    { id: 'energie', x: 540, y: 70, width: 330, height: 230, label: 'Unités d’énergie', description: 'eV, MeV et J mesurent une énergie : 1 MeV = 1,6·10⁻¹³ J.', color: JAUNE },
    { id: 'pont', x: 365, y: 100, width: 170, height: 190, label: 'E = m·c²', description: 'Multiplier une masse par c² donne une énergie : × c² (kg → J) ou × 931,5 (u → MeV).', color: ORANGE },
    { id: 'piege', x: 30, y: 448, width: 840, height: 56, label: 'Piège', description: 'Écrire 1 u = 931,5 MeV mélange masse et énergie : il faut MeV/c².', color: ROSE },
  ],
  highlights: [{ id: 'pont_c2', cx: 450, cy: 190, radius: 110, label: 'Le pont × c²' }],
};

/* ────────────────────────────── 2. Le défaut de masse sur une balance (C2, C3) ────────────────────────────── */
const PB = 'ch5-dm';
export const PHYS_CH5_CROQUIS_DEFAUT_MASSE: ScientificSchema = {
  id: 'phys_ch5_croquis_defaut_masse',
  title: 'Croquis — Le défaut de masse : le noyau pèse moins que ses nucléons',
  subject: 'physics',
  keywords: ['défaut de masse', 'Δm', 'nucléons séparés', 'masse du noyau', 'énergie de liaison', 'E_ℓ = Δm·c²', 'énergie de liaison par nucléon', 'hélium 4', 'balance', 'نواة'],
  metadata: {
    courseId: COURSE, chapter: CHAPTER, lesson: 'Défaut de masse et énergie de liaison',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: BAC_PENCIL_PALETTE_ID, auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Voir que m(noyau) < Z·m_p + N·m_n', 'Calculer Δm puis E_ℓ = Δm·c² et E_ℓ/A pour l’hélium 4'],
    llmIntents: ['expliquer le défaut de masse avec une balance', 'calculer l’énergie de liaison de l’hélium', 'pourquoi le défaut de masse est positif'],
    drawingSteps: ['La balance : nucléons séparés à gauche, noyau à droite', 'Le fléau penche du côté des nucléons', 'La relation de Δm', 'Le calcul pour ⁴He', 'E_ℓ puis E_ℓ/A'],
  },
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'balance', label: 'La balance', delay: 0, svgContent: `${billesDefs(PB)}
      ${t(450, 40, 'Le défaut de masse Δm (hélium 4)', 27, JAUNE, 'middle', true)}
      <polygon points="232,300 268,300 258,128 242,128" fill="url(#${PB}-metal)"/>
      <rect x="180" y="300" width="140" height="16" rx="6" fill="url(#${PB}-metal)"/>
      <line x1="80" y1="146" x2="420" y2="110" stroke="#cbd5e1" stroke-width="7" stroke-linecap="round"/>
      <circle cx="250" cy="128" r="9" fill="#e5e7eb" stroke="#475569" stroke-width="2"/>
      <line x1="85" y1="146" x2="55" y2="226" stroke="#94a3b8" stroke-width="2"/><line x1="85" y1="146" x2="165" y2="226" stroke="#94a3b8" stroke-width="2"/>
      <path d="M40 226 L180 226 Q170 246 110 246 Q50 246 40 226 Z" fill="url(#${PB}-metal)"/>
      <line x1="415" y1="110" x2="385" y2="190" stroke="#94a3b8" stroke-width="2"/><line x1="415" y1="110" x2="455" y2="190" stroke="#94a3b8" stroke-width="2"/>
      <path d="M350 190 L480 190 Q470 210 415 210 Q360 210 350 190 Z" fill="url(#${PB}-metal)"/>
      ${bille(PB, 66, 210, 13, 'p')}${bille(PB, 96, 210, 13, 'p')}${bille(PB, 126, 210, 13, 'n')}${bille(PB, 156, 210, 13, 'n')}
      ${noyau(PB, 415, 168, 2, 2, 11)}
      ${t(110, 282, '2 protons + 2 neutrons', 20, BLANC, 'middle')}
      ${t(110, 306, 'séparés', 20, BLANC, 'middle')}
      ${t(430, 250, 'noyau ⁴₂He', 21, BLANC, 'middle')}
      ${t(110, 346, '2 m_p + 2 m_n', 21, BLANC, 'middle')}
      ${t(110, 376, '= 4,03188 u', 22, BLANC, 'middle')}
      ${t(430, 290, 'm(⁴₂He)', 21, BLANC, 'middle')}
      ${t(430, 320, '= 4,00150 u', 22, BLANC, 'middle')}` },
    { id: 'relation', label: 'La relation', delay: 700, svgContent: `
      <rect x="520" y="70" width="360" height="92" rx="12" fill="rgba(250,204,21,.07)" stroke="${JAUNE}" stroke-width="2"/>
      ${t(700, 104, 'Δm = Z·m_p + (A − Z)·m_n − m(ᴬ_{Z}X)', 20, JAUNE, 'middle')}
      ${t(700, 142, 'Δm > 0 toujours', 21, BLANC, 'middle')}
      ${t(540, 205, 'Δm = 4,03188 − 4,00150', 22, BLANC)}
      ${t(540, 240, 'Δm = 0,03038 u', 24, VERT, 'start', true)}` },
    { id: 'liaison', label: 'Énergie de liaison', delay: 1400, svgContent: `
      ${t(540, 290, 'E_ℓ = Δm·c²', 23, JAUNE)}
      ${t(540, 325, 'E_ℓ = 0,03038 × 931,5 ≈ 28,3 MeV', 22, VERT)}
      ${t(530, 384, 'E_ℓ/A =', 23, JAUNE)}
      ${fraction(640, 378, '28,3', '4', 22, VERT, 56)}
      ${t(676, 384, '≈ 7,07 MeV/nucléon', 22, VERT)}` },
    { id: 'piege', label: 'Le piège', delay: 2000, svgContent: `
      <rect x="30" y="440" width="840" height="60" rx="12" fill="rgba(249,168,212,.08)" stroke="${ROSE}" stroke-width="2"/>
      ${t(450, 478, '⚠ Le noyau pèse MOINS que ses nucléons séparés : Δm·c² = E_ℓ', 21, ROSE, 'middle')}` },
  ],
  annotations: [
    { id: 'nucleons', x: 35, y: 180, width: 155, height: 210, label: 'Nucléons séparés', description: '2 m_p + 2 m_n = 4,03188 u : le plateau le plus lourd descend.', color: BLANC },
    { id: 'noyau', x: 350, y: 130, width: 140, height: 200, label: 'Noyau d’hélium 4', description: 'm(⁴He) = 4,00150 u : moins que la somme des nucléons.', color: BLANC },
    { id: 'delta_m', x: 530, y: 180, width: 340, height: 70, label: 'Δm', description: 'Δm = 0,03038 u > 0.', color: VERT },
    { id: 'energie', x: 530, y: 265, width: 350, height: 150, label: 'E_ℓ et E_ℓ/A', description: 'E_ℓ = Δm·c² ≈ 28,3 MeV ; E_ℓ/A ≈ 7,07 MeV/nucléon.', color: VERT },
  ],
  highlights: [{ id: 'penche', cx: 250, cy: 180, radius: 190, label: 'Le fléau penche côté nucléons' }],
};

/* ────────────────────────────── 3. La courbe d'Aston, calculée (C4, C5) ────────────────────────────── */
export const PHYS_CH5_CROQUIS_ASTON: ScientificSchema = {
  id: 'phys_ch5_croquis_aston',
  title: 'Croquis — La courbe d’Aston −E_ℓ/A = f(A) : fusion, fer, fission',
  subject: 'physics',
  keywords: ['courbe d’Aston', 'Aston', 'énergie de liaison par nucléon', '−E_ℓ/A', 'stabilité', 'noyau le plus stable', 'fer 56', 'fusion', 'fission', 'noyaux légers', 'noyaux lourds'],
  metadata: {
    courseId: COURSE, chapter: CHAPTER, lesson: 'Stabilité des noyaux, courbe d’Aston',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: BAC_PENCIL_PALETTE_ID, auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Lire la courbe d’Aston : plus bas = plus stable', 'Situer les noyaux qui fusionnent (légers) et ceux qui fissionnent (lourds)'],
    llmIntents: ['dessiner la courbe d’Aston', 'expliquer pourquoi les noyaux légers fusionnent et les lourds fissionnent', 'quel est le noyau le plus stable'],
    drawingSteps: ['Les axes A et −E_ℓ/A (vers le bas)', 'La courbe calculée par les points du cours', 'Le creux : le fer 56', 'Les flèches fusion et fission vers le creux'],
  },
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'axes', label: 'Les axes', delay: 0, svgContent: `${pencilDefs('ch5-as')}
      <line x1="${GX0}" y1="${GY0}" x2="${GX1 + 30}" y2="${GY0}" stroke="${BLANC}" stroke-width="2.5" marker-end="url(#ch5-as-arrow)"/>
      <line x1="${GX0}" y1="${GY0 - 30}" x2="${GX0}" y2="${GY1 + 30}" stroke="${BLANC}" stroke-width="2.5" marker-end="url(#ch5-as-arrow)"/>
      ${t(GX1 + 34, GY0 + 28, 'A', 24, BLANC, 'end')}
      ${t(GX0 - 12, GY1 + 64, '−E_ℓ/A (MeV/nucléon)', 21, BLANC, 'start')}
      ${t(GX0 - 10, GY0 + 6, '0', 18, FAIBLE, 'end')}
      ${graduationsAston()}
      ${t(450, 36, 'La courbe d’Aston', 28, JAUNE, 'middle', true)}` },
    { id: 'courbe', label: 'La courbe', delay: 600, svgContent: `
      <path d="${cheminAston()}" fill="none" stroke="${CYAN}" stroke-width="4" stroke-linejoin="round"/>
      ${pointAston(2, 1.11)}${pointAston(4, 7.07)}${pointAston(56, 8.79)}${pointAston(235, 7.59)}
      <line x1="${ax(2) + 6}" y1="${ay(1.11)}" x2="${ax(2) + 40}" y2="${ay(1.11)}" stroke="${FAIBLE}" stroke-width="1.5"/>
      ${t(ax(2) + 46, ay(1.11) + 7, '²H : −1,11', 20, BLANC)}
      <line x1="${ax(4) + 5}" y1="${ay(7.07) - 4}" x2="${ax(13)}" y2="${ay(6.35)}" stroke="${FAIBLE}" stroke-width="1.5"/>
      ${t(ax(13) + 4, ay(6.2), '⁴He : −7,07', 20, BLANC)}
      ${t(ax(235), ay(7.59) + 36, '²³⁵U : −7,59', 20, BLANC, 'middle')}` },
    { id: 'fer', label: 'Le fer : le plus stable', delay: 1200, svgContent: `
      <circle cx="${ax(56)}" cy="${ay(8.79)}" r="17" fill="none" stroke="${VERT}" stroke-width="3"/>
      ${t(ax(56), ay(8.79) + 46, '⁵⁶Fe : −8,79', 21, VERT, 'middle', true)}
      ${t(ax(56) + 100, ay(8.79) + 70, 'le plus stable (le plus bas)', 21, VERT, 'start')}
      <path d="M${GX1 - 10} ${GY0 + 60} L${GX1 - 10} ${GY0 + 150}" stroke="${VERT}" stroke-width="3" marker-end="url(#ch5-as-green-arrow)"/>
      ${t(GX1 - 20, GY0 + 52, 'plus stable', 20, VERT, 'end')}` },
    { id: 'zones', label: 'Fusion et fission', delay: 1800, svgContent: `
      <path d="M${ax(46)} ${ay(4.4)} Q${ax(56)} ${ay(6)} ${ax(54)} ${ay(7.9)}" fill="none" stroke="${ORANGE}" stroke-width="3.5" marker-end="url(#ch5-as-arrow)"/>
      ${t(ax(24), ay(3.2), 'FUSION', 23, ORANGE, 'start', true)}
      ${t(ax(24), ay(3.2) + 26, 'noyaux légers', 19, ORANGE, 'start')}
      <path d="M${ax(220)} ${ay(6.3)} Q${ax(150)} ${ay(6.1)} ${ax(90)} ${ay(7.9)}" fill="none" stroke="${ORANGE}" stroke-width="3.5" marker-end="url(#ch5-as-arrow)"/>
      ${t(ax(160), ay(5.2), 'FISSION', 23, ORANGE, 'middle', true)}
      ${t(ax(160), ay(5.2) + 26, 'noyaux lourds', 19, ORANGE, 'middle')}
      ${t(ax(130), ay(0.9) + 6, 'On va vers le creux : énergie libérée', 21, JAUNE, 'middle')}` },
  ],
  annotations: [
    { id: 'legers', x: GX0, y: GY0, width: 110, height: 330, label: 'Noyaux légers', description: 'À gauche, −E_ℓ/A remonte vite : deux noyaux légers qui fusionnent descendent vers le creux.', color: ORANGE },
    { id: 'fer', x: ax(56) - 40, y: ay(8.79) - 40, width: 80, height: 80, label: 'Fer 56', description: 'Le point le plus bas : la plus grande E_ℓ/A (≈ 8,8 MeV/nucléon), le noyau le plus stable.', color: VERT },
    { id: 'lourds', x: ax(180), y: ay(6) , width: 150, height: 120, label: 'Noyaux lourds', description: 'À droite, un noyau lourd qui se coupe en deux noyaux moyens descend vers le creux.', color: ORANGE },
  ],
  highlights: [{ id: 'creux', cx: ax(56), cy: ay(8.79), radius: 60, label: 'Le creux de la courbe' }],
};

/* ────────────────────────────── 4. Fission et fusion côte à côte (C5) ────────────────────────────── */
const PF = 'ch5-ff';
export const PHYS_CH5_CROQUIS_FISSION_FUSION: ScientificSchema = {
  id: 'phys_ch5_croquis_fission_fusion',
  title: 'Croquis — Fission et fusion : deux réactions provoquées',
  subject: 'physics',
  keywords: ['fission', 'fusion', 'réaction provoquée', 'uranium 235', 'deutérium', 'tritium', 'lois de Soddy', 'conservation de A et de Z', 'réaction en chaîne', 'neutron', 'انشطار', 'اندماج'],
  metadata: {
    courseId: COURSE, chapter: CHAPTER, lesson: 'Fission et fusion',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: BAC_PENCIL_PALETTE_ID, auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Distinguer fission (un noyau lourd se coupe) et fusion (deux noyaux légers s’unissent)', 'Vérifier une équation par la conservation de A et de Z'],
    llmIntents: ['comparer fission et fusion', 'dessiner une fission de l’uranium 235', 'écrire une équation de fusion avec Soddy'],
    drawingSteps: ['Deux colonnes', 'Fission : neutron, uranium 235, deux fragments et deux neutrons', 'Fusion : deutérium et tritium donnent hélium 4 et un neutron', 'Les équations et la conservation de A et Z'],
  },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'fission', label: 'Fission', delay: 0, svgContent: `${billesDefs(PF)}${pencilDefs(PF)}
      <line x1="450" y1="20" x2="450" y2="400" stroke="${FAIBLE}" stroke-width="2" stroke-dasharray="8 8"/>
      ${t(225, 42, 'FISSION', 27, JAUNE, 'middle', true)}
      ${t(225, 72, 'un noyau LOURD se coupe', 20, BLANC, 'middle')}
      ${bille(PF, 40, 170, 10, 'n')}
      <path d="M54 170 L92 170" stroke="${BLANC}" stroke-width="2.5" marker-end="url(#${PF}-arrow)"/>
      ${noyau(PF, 150, 170, 18, 26, 6.5)}
      ${t(150, 250, '²³⁵₉₂U', 22, BLANC, 'middle')}
      <path d="M205 170 L245 170" stroke="${BLANC}" stroke-width="3" marker-end="url(#${PF}-arrow)"/>
      ${noyau(PF, 300, 125, 8, 11, 6.5)}
      ${noyau(PF, 310, 225, 10, 15, 6.5)}
      ${t(360, 118, '⁹⁴₃₈Sr', 21, BLANC)}
      ${t(360, 238, '¹⁴⁰₅₄Xe', 21, BLANC)}
      ${bille(PF, 405, 160, 10, 'n')}${bille(PF, 418, 192, 10, 'n')}
      ${t(400, 290, '2 neutrons', 19, FAIBLE, 'middle')}` },
    { id: 'fusion', label: 'Fusion', delay: 600, svgContent: `
      ${t(675, 42, 'FUSION', 27, JAUNE, 'middle', true)}
      ${t(675, 72, 'deux noyaux LÉGERS s’unissent', 20, BLANC, 'middle')}
      ${noyau(PF, 520, 130, 1, 1, 11)}
      ${noyau(PF, 520, 220, 1, 2, 11)}
      ${t(520, 182, '²₁H', 21, BLANC, 'middle')}
      ${t(520, 270, '³₁H', 21, BLANC, 'middle')}
      <path d="M560 175 L620 175" stroke="${BLANC}" stroke-width="3" marker-end="url(#${PF}-arrow)"/>
      ${noyau(PF, 690, 175, 2, 2, 11)}
      ${t(690, 232, '⁴₂He', 21, BLANC, 'middle')}
      ${bille(PF, 800, 150, 11, 'n')}
      <path d="M740 165 L780 155" stroke="${FAIBLE}" stroke-width="2" marker-end="url(#${PF}-arrow)"/>
      ${t(800, 190, '¹₀n', 21, BLANC, 'middle')}` },
    { id: 'equations', label: 'Les équations', delay: 1200, svgContent: `
      ${t(225, 340, '¹₀n + ²³⁵₉₂U → ⁹⁴₃₈Sr + ¹⁴⁰₅₄Xe + 2 ¹₀n', 20, BLANC, 'middle')}
      ${t(225, 374, 'A : 1 + 235 = 94 + 140 + 2', 19, VERT, 'middle')}
      ${t(225, 400, 'Z : 0 + 92 = 38 + 54 + 0', 19, VERT, 'middle')}
      ${t(675, 340, '²₁H + ³₁H → ⁴₂He + ¹₀n', 21, BLANC, 'middle')}
      ${t(675, 374, 'A : 2 + 3 = 4 + 1', 19, VERT, 'middle')}
      ${t(675, 400, 'Z : 1 + 1 = 2 + 0', 19, VERT, 'middle')}` },
    { id: 'commun', label: 'Ce qui est commun', delay: 1800, svgContent: `
      <rect x="30" y="424" width="840" height="82" rx="12" fill="rgba(250,204,21,.06)" stroke="${JAUNE}" stroke-width="2"/>
      ${t(450, 456, 'Deux réactions PROVOQUÉES ; lois de Soddy : A et Z se conservent', 21, JAUNE, 'middle')}
      ${t(450, 490, 'Δm < 0 : de l’énergie est libérée (≈ 185 MeV pour la fission, ≈ 17,6 MeV pour la fusion)', 19, VERT, 'middle')}` },
  ],
  annotations: [
    { id: 'fission', x: 20, y: 20, width: 420, height: 390, label: 'Fission', description: 'Un neutron frappe l’uranium 235 qui se coupe en deux noyaux moyens et libère 2 neutrons (réaction en chaîne possible).', color: JAUNE },
    { id: 'fusion', x: 460, y: 20, width: 420, height: 390, label: 'Fusion', description: 'Le deutérium et le tritium s’unissent en hélium 4 et un neutron (le Soleil).', color: JAUNE },
    { id: 'soddy', x: 30, y: 424, width: 840, height: 82, label: 'Soddy', description: 'Conservation du nombre de masse A et du nombre de charge Z.', color: VERT },
  ],
  highlights: [{ id: 'neutrons', cx: 410, cy: 176, radius: 40, label: 'Les neutrons libérés' }],
};

/* ────────────────────────────── 5. Deux méthodes pour E_lib (C6, C7, C9) ────────────────────────────── */
export const PHYS_CH5_CROQUIS_DEUX_METHODES: ScientificSchema = {
  id: 'phys_ch5_croquis_deux_methodes',
  title: 'Croquis — L’énergie libérée : avec les masses ou avec les énergies de liaison',
  subject: 'physics',
  keywords: ['énergie libérée', 'E_lib', 'ΔE', 'Δm', 'bilan énergétique', 'énergies de liaison', 'masses', 'produits moins réactifs', 'réactifs moins produits', 'signe', 'fusion deutérium tritium', 'méthode'],
  metadata: {
    courseId: COURSE, chapter: CHAPTER, lesson: 'Bilan énergétique d’une réaction nucléaire',
    visualStyle: 'pencil', resourceRole: 'teacher_sketch', paletteId: BAC_PENCIL_PALETTE_ID, auditStatus: 'curriculum_reviewed',
    learningObjectives: ['Calculer ΔE avec les masses (produits − réactifs) ou avec les énergies de liaison (réactifs − produits)', 'Conclure E_lib = |ΔE| quand ΔE < 0'],
    llmIntents: ['quelle formule pour l’énergie libérée', 'pourquoi l’ordre change entre masses et énergies de liaison', 'calculer l’énergie libérée par la fusion'],
    drawingSteps: ['La réaction ²H + ³H → ⁴He + n', 'Colonne masses', 'Colonne énergies de liaison', 'Même résultat ≈ 17,6 MeV', 'Le piège de l’ordre'],
  },
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'reaction', label: 'La réaction', delay: 0, svgContent: `
      ${t(450, 38, 'Énergie libérée : deux chemins, un seul résultat', 26, JAUNE, 'middle', true)}
      ${t(450, 76, '²₁H + ³₁H → ⁴₂He + ¹₀n', 24, BLANC, 'middle')}
      <line x1="450" y1="96" x2="450" y2="340" stroke="${FAIBLE}" stroke-width="2" stroke-dasharray="8 8"/>` },
    { id: 'masses', label: 'Avec les masses', delay: 600, svgContent: `
      ${t(225, 120, 'Avec les MASSES', 23, CYAN, 'middle', true)}
      ${t(30, 160, 'Δm = Σm(produits) − Σm(réactifs)', 20, JAUNE)}
      ${t(30, 196, 'Δm = (4,00150 + 1,00866)', 19, BLANC)}
      ${t(110, 224, '− (2,01355 + 3,01550)', 19, BLANC)}
      ${t(30, 258, 'Δm = −0,01889 u', 20, BLANC)}
      ${t(30, 296, 'ΔE = Δm·c² = −0,01889 × 931,5', 19, BLANC)}
      ${t(30, 334, 'ΔE ≈ −17,6 MeV', 22, VERT, 'start', true)}` },
    { id: 'liaison', label: 'Avec les énergies de liaison', delay: 1200, svgContent: `
      ${t(675, 120, 'Avec les ÉNERGIES DE LIAISON', 23, ORANGE, 'middle', true)}
      ${t(470, 160, 'ΔE = ΣE_ℓ(réactifs) − ΣE_ℓ(produits)', 20, JAUNE)}
      ${t(470, 196, 'E_ℓ = A·(E_ℓ/A), en MeV :', 19, BLANC)}
      ${t(470, 224, '²H : 2,22 ; ³H : 8,49 ; ⁴He : 28,28', 19, BLANC)}
      ${t(470, 258, 'ΔE = (2,22 + 8,49) − (28,28 + 0)', 19, BLANC)}
      ${t(470, 296, 'ΔE = 10,71 − 28,28', 19, BLANC)}
      ${t(870, 296, '(n seul : E_ℓ = 0)', 18, FAIBLE, 'end')}
      ${t(470, 334, 'ΔE ≈ −17,6 MeV', 22, VERT, 'start', true)}` },
    { id: 'conclusion', label: 'Conclusion et piège', delay: 1800, svgContent: `
      <rect x="150" y="352" width="600" height="50" rx="12" fill="rgba(134,239,172,.08)" stroke="${VERT}" stroke-width="2.5"/>
      ${t(450, 386, 'ΔE < 0 : énergie libérée, E_lib = |ΔE| ≈ 17,6 MeV', 22, VERT, 'middle', true)}
      <rect x="30" y="420" width="840" height="86" rx="12" fill="rgba(249,168,212,.08)" stroke="${ROSE}" stroke-width="2"/>
      ${t(450, 454, '⚠ L’ordre s’inverse : masses → produits − réactifs ;', 21, ROSE, 'middle')}
      ${t(450, 488, 'énergies de liaison → réactifs − produits', 21, ROSE, 'middle')}` },
  ],
  annotations: [
    { id: 'masses', x: 20, y: 100, width: 420, height: 245, label: 'Méthode des masses', description: 'Δm = Σm(produits) − Σm(réactifs) = −0,01889 u, puis ΔE = Δm·c² ≈ −17,6 MeV.', color: CYAN },
    { id: 'liaison', x: 460, y: 100, width: 420, height: 245, label: 'Méthode des énergies de liaison', description: 'ΔE = ΣE_ℓ(réactifs) − ΣE_ℓ(produits) ≈ −17,6 MeV.', color: ORANGE },
    { id: 'piege', x: 30, y: 420, width: 840, height: 86, label: 'Piège de l’ordre', description: 'Les deux différences ne sont pas dans le même ordre.', color: ROSE },
  ],
  highlights: [{ id: 'resultat', cx: 450, cy: 377, radius: 120, label: 'E_lib ≈ 17,6 MeV' }],
};
