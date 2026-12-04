/**
 * Croquis et schémas de la banque du tuteur pour le cours « svt_ch3_notion_information_genetique » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Mêmes objets, mêmes dessins que les pages du cours (svt/notion_information_genetique-tableau, `Etapes.Peint`) :
 * chromosomes peints violet / bleu (deux lots d'homologues), centromère foncé, cellule rose corail, noyau violet ;
 * bases A rouge, T jaune, C bleu, G vert ; acide phosphorique orange « P », désoxyribose pentagone gris ;
 * brin ancien bleu #3b82f6, brin radioactif rouge #ef4444, brin nouveau non radioactif blanc #f1f5f9 (thymidine.html) ;
 * phases G1 vert, S orange, G2 bleu, M violet (cycle.html). Charte craie : titres jaunes, résultats verts, pièges roses.
 * Les courbes sont CALCULÉES (fonction échantillonnée), jamais dessinées à la main.
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL, BAC_PENCIL_FONT } from '../pencilPalette';

const INK = BAC_PENCIL.ink;
const MUTED = BAC_PENCIL.muted;
const JAUNE = '#fde047';
const VERT = BAC_PENCIL.positive;
const ROSE = BAC_PENCIL.alert;
const CYAN = BAC_PENCIL.observed;
const ORANGE = '#fdba74';
const FONT = BAC_PENCIL_FONT;
const COURS = 'svt_ch3_notion_information_genetique';
const CHAPITRE = 'Notion de l’information génétique';

type Pt = [number, number];
type Couleur = [string, string, string]; // clair, corps, contour
const VIOLET: Couleur = ['#f0d4ff', '#9333ea', '#511c80'];
const BLEU: Couleur = ['#c7d2fe', '#4f46e5', '#2b2580'];
const PHASE = { G1: '#4ade80', S: '#fb923c', G2: '#60a5fa', M: '#c084fc' };
const BASE: Record<string, [string, string]> = { A: ['#fca5a5', '#dc2626'], T: ['#fef08a', '#ca8a04'], C: ['#93c5fd', '#2563eb'], G: ['#86efac', '#16a34a'] };
const COMP: Record<string, string> = { A: 'T', T: 'A', C: 'G', G: 'C' };
const BRIN = { ancien: '#3b82f6', radio: '#ef4444', nouveau: '#f1f5f9' };

const r1 = (v: number) => Math.round(v * 10) / 10;

/* ── Petits outils SVG ──────────────────────────────────────────────── */

function texte(x: number, y: number, s: string, o: { c?: string; t?: number; a?: 'start' | 'middle' | 'end'; g?: boolean } = {}): string {
  return `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${o.a || 'start'}" font-size="${o.t || 19}" fill="${o.c || INK}" font-family="${FONT}"${o.g ? ' font-weight="700"' : ''}>${s}</text>`;
}

/** Une fraction écrite comme au cahier : numérateur, trait, dénominateur ; renvoie [svg, largeur]. */
function fraction(x: number, y: number, num: string, den: string, o: { c?: string; t?: number } = {}): [string, number] {
  const t = o.t || 19, w = Math.max(num.length, den.length) * t * 0.55 + 8, c = o.c || INK;
  return [`${texte(x + w / 2, y - t * 0.55, num, { c, t, a: 'middle' })}
    <line x1="${r1(x)}" y1="${r1(y - t * 0.3)}" x2="${r1(x + w)}" y2="${r1(y - t * 0.3)}" stroke="${c}" stroke-width="1.6"/>
    ${texte(x + w / 2, y + t * 0.75, den, { c, t, a: 'middle' })}`, w];
}

/** Chemin lisse (Catmull-Rom → Bézier) passant par les points. */
function lisse(pts: Pt[]): string {
  if (pts.length < 3) return `M${pts.map(p => p.map(r1).join(' ')).join(' L')}`;
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}

/** Définitions communes d'un croquis : ombre, flèches, dégradés du vivant (préfixe = pas de collision entre croquis). */
function defs(p: string): string {
  return `<defs>
    <filter id="${p}-ombre" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2.5" stdDeviation="2.5" flood-color="#000" flood-opacity=".5"/></filter>
    <marker id="${p}-fl" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 Z" fill="${INK}"/></marker>
    <marker id="${p}-flo" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 Z" fill="${ORANGE}"/></marker>
    <marker id="${p}-flv" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 Z" fill="${VERT}"/></marker>
    <radialGradient id="${p}-cyto" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#ffe2d6" stop-opacity=".95"/><stop offset=".62" stop-color="#ff9696" stop-opacity=".85"/><stop offset="1" stop-color="#e25474" stop-opacity=".9"/></radialGradient>
    <radialGradient id="${p}-noyau" cx="35%" cy="32%" r="72%"><stop offset="0" stop-color="#f0d6ff"/><stop offset=".6" stop-color="#be84f6"/><stop offset="1" stop-color="#7c3ad8"/></radialGradient>
    <radialGradient id="${p}-nucleole" cx="40%" cy="38%" r="65%"><stop offset="0" stop-color="#a855f7"/><stop offset=".4" stop-color="#6b21a8"/><stop offset="1" stop-color="#3b0764"/></radialGradient>
    <radialGradient id="${p}-P" cx="35%" cy="32%" r="70%"><stop offset="0" stop-color="#fde2c4"/><stop offset="1" stop-color="#c2410c"/></radialGradient>
    <radialGradient id="${p}-S" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#e2e8f0"/><stop offset="1" stop-color="#64748b"/></radialGradient>
    ${Object.entries(BASE).map(([b, [c0, c1]]) => `<linearGradient id="${p}-b${b}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient>`).join('')}
  </defs>`;
}

/** Un bâtonnet peint (chromatide) le long de `pts` : contour sombre ombré, corps vif, reflet clair. */
function baton(p: string, pts: Pt[], c: Couleur, e = 12): string {
  const d = lisse(pts);
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${d}" stroke="${c[2]}" stroke-width="${e}" filter="url(#${p}-ombre)"/>
    <path d="${d}" stroke="${c[1]}" stroke-width="${r1(e * 0.78)}"/>
    <path d="${d}" stroke="${c[0]}" stroke-width="${r1(e * 0.3)}" transform="translate(${r1(-e * 0.15)} ${r1(-e * 0.15)})" opacity=".9"/>
  </g>`;
}

/** Chromosome (centre, longueur, angle) : une chromatide, ou deux reliées au centromère (position c de 0 à 1). */
function chromosome(p: string, cx: number, cy: number, L: number, ang: number, c: Couleur, o: { deux?: boolean; e?: number; centro?: number; ecart?: number } = {}): string {
  const e = o.e || 12, cc = o.centro ?? 0.4, ec = o.ecart ?? e * 0.8;
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
  const ligne = (d: number): Pt[] => Array.from({ length: 13 }, (_, i) => {
    const s = i / 12, off = o.deux ? d * ec * (0.35 + 0.65 * Math.min(1, Math.abs(s - cc) * 4)) : 0;
    return [cx + ux * (s - 0.5) * L + nx * off, cy + uy * (s - 0.5) * L + ny * off] as Pt;
  });
  const corps = o.deux ? baton(p, ligne(-1), c, e) + baton(p, ligne(1), c, e) : baton(p, ligne(0), c, e);
  const kx = cx + ux * (cc - 0.5) * L, ky = cy + uy * (cc - 0.5) * L;
  return `${corps}<circle cx="${r1(kx)}" cy="${r1(ky)}" r="${r1(e * 0.45)}" fill="#28103c" opacity=".92"/>`;
}

/** Chromosome à une chromatide en V (anaphase) : le centromère en tête, vers le pôle (dir = −1 gauche, +1 droite). */
function chromatideV(p: string, kx: number, ky: number, bras: number, dir: number, c: Couleur, e = 10): string {
  const pts: Pt[] = [[kx - dir * bras * 0.85, ky - bras * 0.55], [kx - dir * bras * 0.35, ky - bras * 0.2], [kx, ky], [kx - dir * bras * 0.35, ky + bras * 0.2], [kx - dir * bras * 0.85, ky + bras * 0.55]];
  return `${baton(p, pts, c, e)}<circle cx="${r1(kx)}" cy="${r1(ky)}" r="${r1(e * 0.45)}" fill="#28103c"/>`;
}

/** Cellule animale peinte (ellipse). */
function cellule(p: string, cx: number, cy: number, rx: number, ry: number): string {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${p}-cyto)" stroke="#881c48" stroke-width="3" filter="url(#${p}-ombre)"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx - 3}" ry="${ry - 3}" fill="none" stroke="#ffd6e0" stroke-width="1.3" opacity=".7"/>`;
}

/** Fins filaments de chromatine (marches aléatoires lissées, déterministes) dans un disque. */
function chromatine(cx: number, cy: number, r: number, n = 9, graine = 12345, couleur = 'rgba(76,20,140,.75)', ep = 2): string {
  let s = graine;
  const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
  let out = '';
  for (let j = 0; j < n; j++) {
    let px = cx + (rnd() - 0.5) * r, py = cy + (rnd() - 0.5) * r, a = rnd() * Math.PI * 2;
    const pts: Pt[] = [[px, py]];
    for (let i = 0; i < 30; i++) {
      a += (rnd() - 0.5) * 1.6; px += Math.cos(a) * r * 0.09; py += Math.sin(a) * r * 0.09;
      const d = Math.hypot(px - cx, py - cy);
      if (d > r * 0.84) { a += Math.PI; px = cx + (px - cx) * 0.82 * r / d; py = cy + (py - cy) * 0.82 * r / d; }
      pts.push([px, py]);
    }
    out += `<path d="${lisse(pts)}" fill="none" stroke="${j % 2 ? couleur : 'rgba(104,40,170,.7)'}" stroke-width="${ep}" stroke-linecap="round"/>`;
  }
  return out;
}

/** Noyau en interphase peint (enveloppe, nucléole, chromatine). */
function noyau(p: string, cx: number, cy: number, r: number, o: { pointille?: boolean; chromatine?: boolean } = {}): string {
  if (o.pointille) return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(190,132,246,.18)" stroke="#7c3ad8" stroke-width="2.4" stroke-dasharray="7 7"/>`;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${p}-noyau)" filter="url(#${p}-ombre)"/>
    ${o.chromatine === false ? '' : chromatine(cx, cy, r, 9, 12345, 'rgba(76,20,140,.75)', Math.max(1.2, r / 40))}
    <circle cx="${r1(cx + r * 0.28)}" cy="${r1(cy - r * 0.08)}" r="${r1(r * 0.18)}" fill="url(#${p}-nucleole)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#4c1d95" stroke-width="${r1(Math.max(1.6, r / 26))}"/>`;
}

/** Aster : un centrosome et ses rayons. */
function aster(cx: number, cy: number, R = 22): string {
  let s = '';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<line x1="${r1(cx + Math.cos(a) * 5)}" y1="${r1(cy + Math.sin(a) * 5)}" x2="${r1(cx + Math.cos(a) * R)}" y2="${r1(cy + Math.sin(a) * R)}" stroke="#fef3c7" stroke-width="1.6" opacity=".85"/>`; }
  return `${s}<circle cx="${cx}" cy="${cy}" r="4.5" fill="#fde68a"/>`;
}

/** Fuseau achromatique : fibres en arcs d'un pôle à l'autre (pôles gauche/droite). */
function fuseau(x0: number, x1: number, cy: number, demi: number, n = 7): string {
  let s = '';
  for (let i = 0; i < n; i++) {
    const k = (i / (n - 1)) * 2 - 1, my = cy + k * demi;
    s += `<path d="M${x0} ${cy} Q${r1((x0 + x1) / 2)} ${r1(my + k * demi * 0.25)} ${x1} ${cy}" fill="none" stroke="#e0f2fe" stroke-width="1.3" opacity=".55"/>`;
  }
  return s;
}

/** Étiquette reliée à son objet par un trait fin. */
function etiquette(xo: number, yo: number, xt: number, yt: number, s: string, o: { c?: string; t?: number; a?: 'start' | 'middle' | 'end' } = {}): string {
  return `<line x1="${r1(xo)}" y1="${r1(yo)}" x2="${r1(xt)}" y2="${r1(yt)}" stroke="${o.c || INK}" stroke-width="1.4" opacity=".85"/>
    <circle cx="${r1(xo)}" cy="${r1(yo)}" r="2.6" fill="${o.c || INK}"/>
    ${texte(o.a === 'end' ? xt - 6 : o.a === 'middle' ? xt : xt + 6, yt + 6, s, { c: o.c, t: o.t || 18, a: o.a || 'start' })}`;
}

function fleche(x1: number, y1: number, x2: number, y2: number, p: string, m = 'fl', c = INK, e = 2.4): string {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${e}" marker-end="url(#${p}-${m})"/>`;
}


/* ═══ 1. Chromatine, chromosome, chromatide ═════════════════════════════ */

const P1 = 'nigcc';
export const SVT_CH3_CROQUIS_CHROMATINE_CHROMOSOME: ScientificSchema = {
  id: 'svt_ch3_croquis_chromatine_chromosome',
  title: 'Chromatine, chromosome à 1 chromatide, chromosome à 2 chromatides',
  subject: 'svt',
  keywords: ['chromatine', 'chromosome', 'chromatide', 'centromère', 'chromosome à une chromatide', 'chromosome à deux chromatides', 'chromatides sœurs', 'condensation', 'histones', 'différence chromatine chromosome', 'كروماتين', 'صبغي', 'صبيغي'],
  metadata: {
    courseId: 'svt_ch3_notion_information_genetique',
    chapter: 'Notion de l’information génétique',
    lesson: 'Dans le noyau : chromatine, chromosomes et chromatides',
    visualStyle: 'pencil',
    resourceRole: 'teacher_sketch',
    learningObjectives: ['Distinguer chromatine, chromosome et chromatide', 'Reconnaître un chromosome à une chromatide et à deux chromatides reliées par le centromère'],
    llmIntents: ['montrer la différence entre chromatine, chromosome et chromatide', 'expliquer qu’un chromosome peut avoir une ou deux chromatides', 'corriger la confusion deux chromatides = deux chromosomes'],
    drawingSteps: ['Peindre le noyau et sa chromatine en fins filaments', 'Dessiner un chromosome à une chromatide', 'Flèche « réplication (phase S) »', 'Dessiner le chromosome à deux chromatides et légender centromère et chromatides', 'Écrire la règle et le piège'],
    paletteId: 'bac-pencil-v1',
    auditStatus: 'curriculum_reviewed',
  },
  category: 'comparison',
  viewBox: '0 0 1000 560',
  layers: [
    { id: 'chromatine', label: 'La chromatine (interphase)', delay: 0, svgContent: `
      ${defs(P1)}
      ${texte(500, 34, 'Le même ADN, trois aspects', { c: JAUNE, t: 26, a: 'middle' })}
      ${texte(160, 92, 'Chromatine', { c: JAUNE, t: 24, a: 'middle' })}
      ${noyau(P1, 160, 235, 98)}
      ${texte(160, 368, 'ADN + histones', { t: 19, a: 'middle' })}
      ${texte(160, 394, 'fins filaments décondensés', { t: 17, a: 'middle' })}
      ${texte(160, 420, '(noyau en interphase)', { c: MUTED, t: 17, a: 'middle' })}` },
    { id: 'une', label: 'Chromosome à une chromatide', delay: 700, svgContent: `
      ${texte(445, 80, 'Chromosome', { c: JAUNE, t: 24, a: 'middle' })}
      ${texte(445, 108, 'à 1 chromatide', { c: JAUNE, t: 22, a: 'middle' })}
      ${chromosome(P1, 445, 235, 190, Math.PI / 2, VIOLET, { e: 18 })}
      ${etiquette(437, 216, 395, 190, 'centromère', { t: 17, a: 'end' })}
      ${texte(445, 368, '= 1 molécule d’ADN', { t: 19, a: 'middle' })}
      ${texte(445, 394, '(G1, fin de mitose)', { c: MUTED, t: 17, a: 'middle' })}` },
    { id: 'replication', label: 'Réplication', delay: 1300, svgContent: `
      ${fleche(530, 240, 640, 240, P1, 'flo', ORANGE, 3)}
      ${texte(585, 218, 'réplication', { c: ORANGE, t: 18, a: 'middle' })}
      ${texte(585, 270, '(phase S)', { c: ORANGE, t: 17, a: 'middle' })}` },
    { id: 'deux', label: 'Chromosome à deux chromatides', delay: 1900, svgContent: `
      ${texte(800, 80, 'Chromosome', { c: JAUNE, t: 24, a: 'middle' })}
      ${texte(800, 108, 'à 2 chromatides', { c: JAUNE, t: 22, a: 'middle' })}
      ${chromosome(P1, 800, 235, 190, Math.PI / 2, VIOLET, { e: 18, deux: true, ecart: 16 })}
      ${etiquette(778, 290, 700, 318, 'chromatide', { t: 18, a: 'end' })}
      ${etiquette(822, 290, 880, 318, 'chromatide', { t: 18 })}
      ${etiquette(806, 216, 880, 180, 'centromère', { t: 18 })}
      ${texte(800, 368, '= 2 molécules d’ADN', { t: 19, a: 'middle' })}
      ${texte(800, 394, 'identiques', { t: 19, a: 'middle' })}
      ${texte(800, 420, '(G2, prophase, métaphase)', { c: MUTED, t: 17, a: 'middle' })}` },
    { id: 'regle', label: 'La règle et le piège', delay: 2600, svgContent: `
      <rect x="120" y="448" width="760" height="44" rx="10" fill="rgba(134,239,172,.10)" stroke="${VERT}" stroke-width="1.6"/>
      ${texte(500, 477, 'On compte les chromosomes par les centromères : 1 centromère = 1 chromosome', { c: VERT, t: 19, a: 'middle' })}
      ${texte(500, 530, '⚠ Deux chromatides sœurs forment UN seul chromosome, pas deux', { c: ROSE, t: 20, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'chromatine', x: 55, y: 70, width: 210, height: 360, label: 'Chromatine', description: 'ADN associé aux histones, décondensé en fins filaments dans le noyau en interphase.', color: '#c084fc' },
    { id: 'une', x: 360, y: 60, width: 170, height: 345, label: 'Chromosome à 1 chromatide', description: 'Une seule molécule d’ADN condensée : en G1 et en fin de mitose.', color: '#c084fc' },
    { id: 'deux', x: 690, y: 60, width: 220, height: 370, label: 'Chromosome à 2 chromatides', description: 'Deux chromatides sœurs identiques, reliées par le centromère, après la réplication (phase S).', color: '#c084fc' },
  ],
  highlights: [
    { id: 'centromere', cx: 806, cy: 216, radius: 26, label: 'Centromère' },
    { id: 'chromatine', cx: 160, cy: 235, radius: 104, label: 'Chromatine' },
  ],
};

/* ═══ 2. La courbe de la quantité d'ADN, calculée ═══════════════════════ */

const P2 = 'nigq';
// Cycle de 20 h du cours (cycle.html) : G1 0–9 h, S 9–15 h, G2 15–19 h, M 19–20 h ; puis G1 de la cellule fille jusqu'à 24 h.
const QX0 = 120, QX1 = 940, QY0 = 440, QH = 24, QPX = (QX1 - QX0) / QH, QQ = 110;
const qx = (h: number) => QX0 + h * QPX;
const qy = (q: number) => QY0 - q * QQ;
/** Quantité d'ADN (en q) à l'heure h : palier q, montée linéaire en S, palier 2q, chute à la fin de la mitose. */
const quantiteADN = (h: number) => (h < 9 ? 1 : h < 15 ? 1 + (h - 9) / 6 : h < 19.9 ? 2 : h < 20 ? 2 - (h - 19.9) / 0.1 : 1);
function courbeADN(): string {
  const pts: string[] = [];
  for (let i = 0; i <= 480; i++) { const h = i * QH / 480; pts.push(`${r1(qx(h))} ${r1(qy(quantiteADN(h)))}`); }
  return `M${pts.join(' L')}`;
}
function bandesPhases(): string {
  const b: [string, number, number][] = [['G1', 0, 9], ['S', 9, 15], ['G2', 15, 19], ['M', 19, 20], ['G1', 20, 24]];
  return b.map(([ph, a, z]) => `<rect x="${r1(qx(a))}" y="${qy(2.35)}" width="${r1(qx(z) - qx(a))}" height="${r1(QY0 - qy(2.35))}" fill="${PHASE[ph as keyof typeof PHASE]}" opacity=".12"/>
    ${texte((qx(a) + qx(z)) / 2, 425, ph, { c: PHASE[ph as keyof typeof PHASE], t: ph === 'M' ? 17 : 19, a: 'middle', g: true })}`).join('');
}
function iconeFil(cx: number, cy: number, dy: number, bulles: boolean): string {
  const pts: Pt[] = Array.from({ length: 21 }, (_, i) => [cx - 42 + 84 * i / 20, cy + dy + Math.sin(i / 20 * 14) * 2.6] as Pt);
  const bl = bulles ? [-22, 2, 24].map(b => `<ellipse cx="${cx + b}" cy="${cy + dy}" rx="8" ry="5" fill="none" stroke="#fb923c" stroke-width="2.6"/>`).join('') : '';
  return `<path d="${lisse(pts)}" fill="none" stroke="#a855f7" stroke-width="3.2" stroke-linecap="round"/>${bl}`;
}
export const SVT_CH3_CROQUIS_COURBE_ADN: ScientificSchema = {
  id: 'svt_ch3_croquis_courbe_adn',
  title: 'Courbe de la quantité d’ADN au cours du cycle cellulaire (q, 2q, q)',
  subject: 'svt',
  keywords: ['quantité d’ADN', 'courbe ADN', 'cycle cellulaire', 'q 2q', 'phase S', 'réplication', 'interphase', 'G1', 'G2', 'mitose', 'variation de la quantité d’ADN', 'كمية ADN', 'دورة خلوية'],
  metadata: {
    courseId: 'svt_ch3_notion_information_genetique',
    chapter: 'Notion de l’information génétique',
    lesson: 'Le cycle cellulaire et la quantité d’ADN',
    visualStyle: 'pencil',
    resourceRole: 'teacher_sketch',
    learningObjectives: ['Exploiter la courbe de la quantité d’ADN au cours du cycle (q → 2q → q)', 'Relier la courbe à l’aspect des chromosomes'],
    llmIntents: ['dessiner la courbe de la quantité d’ADN au cours du cycle', 'expliquer pourquoi la quantité d’ADN double en phase S', 'relier chaque phase de la courbe à l’aspect du chromosome'],
    drawingSteps: ['Tracer les axes et les bandes des phases', 'Tracer la courbe calculée : palier q, montée en S, palier 2q, chute en fin de mitose', 'Placer au-dessus l’aspect du chromosome dans chaque phase', 'Écrire l’explication de la montée et de la chute', 'Écrire le piège'],
    paletteId: 'bac-pencil-v1',
    auditStatus: 'curriculum_reviewed',
  },
  category: 'graph',
  viewBox: '0 0 1000 560',
  layers: [
    { id: 'axes', label: 'Axes et phases', delay: 0, svgContent: `
      ${defs(P2)}
      ${bandesPhases()}
      ${fleche(QX0, QY0, QX1 + 30, QY0, P2)}
      ${fleche(QX0, QY0, QX0, qy(2.55), P2)}
      ${texte(QX0 + 10, qy(2.55) + 6, 'quantité d’ADN', { c: MUTED, t: 17 })}
      ${texte(QX1 + 36, QY0 + 46, 'temps (h)', { c: MUTED, t: 17, a: 'end' })}
      ${[0, 9, 15, 19, 20, 24].map(h => `<line x1="${r1(qx(h))}" y1="${QY0}" x2="${r1(qx(h))}" y2="${QY0 + 7}" stroke="${INK}" stroke-width="1.6"/>${texte(qx(h) + (h === 19 ? -4 : h === 20 ? 4 : 0), QY0 + 26, String(h), { t: 16, a: h === 19 ? 'end' : h === 20 ? 'start' : 'middle' })}`).join('')}
      ${[1, 2].map(q => `<line x1="${QX0}" y1="${qy(q)}" x2="${QX1}" y2="${qy(q)}" stroke="${MUTED}" stroke-width="1" stroke-dasharray="4 7" opacity=".7"/>${texte(QX0 - 12, qy(q) + 7, q === 1 ? 'q' : '2q', { c: JAUNE, t: 20, a: 'end' })}`).join('')}
      ${texte(500, 34, 'La quantité d’ADN d’une cellule au cours du cycle', { c: JAUNE, t: 24, a: 'middle' })}` },
    { id: 'courbe', label: 'La courbe calculée', delay: 700, svgContent: `
      <path d="${courbeADN()}" fill="none" stroke="#67e8f9" stroke-width="9" opacity=".22" stroke-linejoin="round"/>
      <path d="${courbeADN()}" fill="none" stroke="#67e8f9" stroke-width="3.4" stroke-linejoin="round"/>` },
    { id: 'chromosomes', label: 'L’aspect du chromosome', delay: 1400, svgContent: `
      ${iconeFil(qx(4.5), 92, 0, false)}
      ${texte(qx(4.5), 132, '1 chromatide', { c: INK, t: 16, a: 'middle' })}
      ${iconeFil(qx(12), 92, 0, true)}
      ${texte(qx(12), 132, 'yeux de réplication', { c: INK, t: 16, a: 'middle' })}
      ${iconeFil(qx(16.6), 92, -5, false)}${iconeFil(qx(16.6), 92, 5, false)}<circle cx="${r1(qx(16.6) - 6)}" cy="92" r="4" fill="#3b0764"/>
      ${texte(qx(16.6), 132, '2 chromatides', { c: INK, t: 16, a: 'middle' })}
      ${chromosome(P2, qx(19.5) + 6, 90, 50, Math.PI / 2, VIOLET, { e: 9, deux: true, ecart: 7 })}
      ${texte(qx(19.5) + 6, 132, 'condensé', { c: INK, t: 16, a: 'middle' })}
      ${chromosome(P2, qx(22.5) - 14, 90, 40, Math.PI / 2, VIOLET, { e: 8 })}${chromosome(P2, qx(22.5) + 14, 90, 40, Math.PI / 2, VIOLET, { e: 8 })}
      ${texte(qx(22.5), 132, '1 chromatide', { c: INK, t: 16, a: 'middle' })}
      ${[4.5, 12, 16.6, 19.5, 22.5].map(h => `<line x1="${r1(qx(h) + (h === 19.5 ? 6 : 0))}" y1="142" x2="${r1(qx(h) + (h === 19.5 ? 6 : 0))}" y2="${r1(qy(quantiteADN(h)) - 10)}" stroke="${MUTED}" stroke-width="1" stroke-dasharray="2 6" opacity=".6"/>`).join('')}` },
    { id: 'explication', label: 'Montée et chute expliquées', delay: 2100, svgContent: `
      ${texte(qx(9) - 8, 266, 'q → 2q : réplication', { c: ORANGE, t: 19, a: 'end' })}
      ${texte(qx(9) - 8, 292, 'de l’ADN (phase S)', { c: ORANGE, t: 19, a: 'end' })}
      ${texte(qx(20) + 12, 262, '2q → q : partage', { c: '#d8b4fe', t: 18 })}
      ${texte(qx(20) + 12, 286, 'égal entre les deux', { c: '#d8b4fe', t: 18 })}
      ${texte(qx(20) + 12, 310, 'cellules filles', { c: '#d8b4fe', t: 18 })}` },
    { id: 'retenir', label: 'À retenir', delay: 2800, svgContent: `
      ${texte(500, 506, 'Chaque cellule fille reçoit q : la même information génétique que la cellule mère', { c: VERT, t: 19, a: 'middle' })}
      ${texte(500, 540, '⚠ La quantité d’ADN double en phase S (interphase), pas pendant la mitose', { c: ROSE, t: 19, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'palier_q', x: qx(0), y: qy(1) - 20, width: qx(9) - qx(0), height: 40, label: 'G1 : q', description: 'Quantité d’ADN constante q : chromosomes à une chromatide.', color: PHASE.G1 },
    { id: 'montee', x: qx(9), y: qy(2) - 10, width: qx(15) - qx(9), height: QQ + 20, label: 'Phase S : q → 2q', description: 'La réplication double la quantité d’ADN.', color: PHASE.S },
    { id: 'chute', x: qx(19.6), y: qy(2) - 10, width: qx(20.4) - qx(19.6), height: QQ + 20, label: 'Fin de mitose : 2q → q', description: 'Les chromatides séparées sont partagées entre deux cellules filles.', color: PHASE.M },
  ],
  highlights: [
    { id: 'montee', cx: qx(12), cy: qy(1.5), radius: 70, label: 'Réplication (phase S)' },
    { id: 'chute', cx: qx(20), cy: qy(1.5), radius: 40, label: 'Partage (fin de mitose)' },
  ],
};

/* ═══ 3. Les quatre phases de la mitose, 2n = 4 ═════════════════════════ */

const P3 = 'nigm';
// 2n = 4 : deux paires d'homologues (une longue, une courte) ; un homologue violet, l'autre bleu.
const PAIRES: [number, Couleur][] = [[64, VIOLET], [64, BLEU], [38, VIOLET], [38, BLEU]];
function prophase(cx: number, cy: number): string {
  const pos: [number, number, number][] = [[-28, -26, 0.5], [30, -20, -0.7], [-22, 30, 1.9], [28, 30, 2.6]];
  return `${cellule(P3, cx, cy, 125, 112)}${noyau(P3, cx, cy, 78, { pointille: true })}
    ${aster(cx - 98, cy, 18)}${aster(cx + 98, cy, 18)}
    ${PAIRES.map(([L, c], i) => chromosome(P3, cx + pos[i][0], cy + pos[i][1], L, pos[i][2], c, { deux: true, e: 9, ecart: 6.5 })).join('')}`;
}
function metaphase(cx: number, cy: number): string {
  // centromères sur la plaque, bras de part et d'autre (un peu inclinés), sans se toucher
  const ys = [-76, -24, 28, 74], inc = [0.32, -0.32, 0.4, -0.4];
  return `${cellule(P3, cx, cy, 125, 118)}${fuseau(cx - 100, cx + 100, cy, 92)}
    <line x1="${cx}" y1="${cy - 112}" x2="${cx}" y2="${cy + 112}" stroke="${JAUNE}" stroke-width="1.8" stroke-dasharray="6 6" opacity=".85"/>
    ${aster(cx - 100, cy, 18)}${aster(cx + 100, cy, 18)}
    ${PAIRES.map(([L, c], i) => chromosome(P3, cx, cy + ys[i], L * 0.72, Math.PI / 2 + inc[i], c, { deux: true, e: 9, ecart: 6.5, centro: 0.5 })).join('')}`;
}
function anaphase(cx: number, cy: number): string {
  const ys = [-66, -22, 22, 62];
  let s = `${cellule(P3, cx, cy, 138, 108)}${fuseau(cx - 116, cx + 116, cy, 80)}${aster(cx - 116, cy, 18)}${aster(cx + 116, cy, 18)}`;
  PAIRES.forEach(([L, c], i) => {
    const bras = L * 0.5;
    s += chromatideV(P3, cx - 62, cy + ys[i] * 0.95, bras, -1, c, 8.5) + chromatideV(P3, cx + 62, cy + ys[i] * 0.95, bras, 1, c, 8.5);
  });
  return s;
}
function telophase(cx: number, cy: number): string {
  const d = 66, r = 74;
  // deux cellules filles reliées par l'étranglement : contour calculé (deux cercles raccordés par un col)
  const g = cx - d, dr = cx + d, col = 34;
  const path = `M${cx} ${cy - col} C${cx - 14} ${cy - col - 6} ${g + 20} ${cy - r} ${g} ${cy - r} A${r} ${r} 0 1 0 ${g} ${cy + r} C${g + 20} ${cy + r} ${cx - 14} ${cy + col + 6} ${cx} ${cy + col} C${cx + 14} ${cy + col + 6} ${dr - 20} ${cy + r} ${dr} ${cy + r} A${r} ${r} 0 1 0 ${dr} ${cy - r} C${dr - 20} ${cy - r} ${cx + 14} ${cy - col - 6} ${cx} ${cy - col} Z`;
  let s = `<path d="${path}" fill="url(#${P3}-cyto)" stroke="#881c48" stroke-width="3" filter="url(#${P3}-ombre)"/>`;
  for (const nx of [g - 6, dr + 6]) {
    s += noyau(P3, nx, cy, 44, { pointille: true });
    s += PAIRES.map(([L, c], i) => chromosome(P3, nx - 18 + (i % 2) * 36, cy - 12 + Math.floor(i / 2) * 26, L * 0.62, 0.3 + i * 0.5, c, { e: 6.5 })).join('');
  }
  return s;
}
const MX = [150, 450, 755, 1055], MY = 300;
export const SVT_CH3_CROQUIS_MITOSE_2N4: ScientificSchema = {
  id: 'svt_ch3_croquis_mitose_2n4',
  title: 'Les quatre phases de la mitose d’une cellule animale (2n = 4), légendées',
  subject: 'svt',
  keywords: ['mitose', 'prophase', 'métaphase', 'anaphase', 'télophase', 'phases de la mitose', '2n = 4', 'plaque équatoriale', 'fuseau achromatique', 'aster', 'clivage du centromère', 'étranglement équatorial', 'schéma de la mitose', 'انقسام غير مباشر'],
  metadata: {
    courseId: 'svt_ch3_notion_information_genetique',
    chapter: 'Notion de l’information génétique',
    lesson: 'La mitose',
    visualStyle: 'pencil',
    resourceRole: 'teacher_sketch',
    learningObjectives: ['Reconnaître et décrire les quatre phases de la mitose', 'Dessiner et légender une phase pour 2n = 4', 'Dire le rôle de la mitose : deux cellules filles génétiquement identiques'],
    llmIntents: ['montrer les quatre phases de la mitose côte à côte', 'expliquer ce qui caractérise chaque phase', 'montrer un schéma de mitose légendé comme au bac (2n = 4)'],
    drawingSteps: ['Dessiner la prophase : chromosomes à deux chromatides, enveloppe qui disparaît, asters', 'Dessiner la métaphase : fuseau, plaque équatoriale, centromères alignés', 'Dessiner l’anaphase : clivage des centromères, chromatides vers les pôles', 'Dessiner la télophase : deux noyaux, étranglement équatorial', 'Écrire le bilan et le piège'],
    paletteId: 'bac-pencil-v1',
    auditStatus: 'curriculum_reviewed',
  },
  category: 'process',
  viewBox: '0 0 1200 652',
  layers: [
    { id: 'prophase', label: 'Prophase', delay: 0, svgContent: `
      ${defs(P3)}
      ${texte(MX[0], 42, '1. Prophase', { c: JAUNE, t: 26, a: 'middle' })}
      ${texte(MX[0], 74, 'les chromosomes se condensent', { t: 17, a: 'middle' })}
      ${prophase(MX[0], MY)}
      ${etiquette(MX[0] + 34, MY - 34, MX[0] + 40, 456, 'chromosome à', { t: 17, a: 'middle' })}
      ${texte(MX[0] + 40, 482, '2 chromatides', { t: 17, a: 'middle' })}
      ${etiquette(MX[0] - 60, MY + 50, MX[0] - 40, 530, 'enveloppe nucléaire', { t: 17, a: 'middle' })}
      ${texte(MX[0] - 40, 554, 'qui disparaît', { t: 17, a: 'middle' })}` },
    { id: 'metaphase', label: 'Métaphase', delay: 800, svgContent: `
      ${texte(MX[1], 42, '2. Métaphase', { c: JAUNE, t: 26, a: 'middle' })}
      ${texte(MX[1], 74, 'alignement sur l’équateur', { t: 17, a: 'middle' })}
      ${metaphase(MX[1], MY)}
      ${etiquette(MX[1], MY + 108, MX[1], 456, 'plaque équatoriale', { t: 17, c: JAUNE, a: 'middle' })}
      ${etiquette(MX[1] - 60, MY + 60, MX[1] - 50, 500, 'fuseau achromatique', { t: 17, a: 'middle' })}
      ${etiquette(MX[1] + 100, MY - 10, MX[1] + 112, 150, 'aster', { t: 17, a: 'middle' })}` },
    { id: 'anaphase', label: 'Anaphase', delay: 1600, svgContent: `
      ${texte(MX[2], 42, '3. Anaphase', { c: JAUNE, t: 26, a: 'middle' })}
      ${texte(MX[2], 74, 'clivage du centromère', { t: 17, a: 'middle' })}
      ${anaphase(MX[2], MY)}
      ${fleche(MX[2] - 26, MY - 128, MX[2] - 92, MY - 128, P3)}${fleche(MX[2] + 26, MY - 128, MX[2] + 92, MY - 128, P3)}
      ${etiquette(MX[2] + 62, MY + 59, MX[2] + 30, 456, 'chromosome à', { t: 17, a: 'middle' })}
      ${texte(MX[2] + 30, 482, '1 chromatide', { t: 17, a: 'middle' })}
      ${texte(MX[2], 520, 'les chromatides sœurs', { t: 17, a: 'middle' })}
      ${texte(MX[2], 544, 'migrent vers les pôles', { t: 17, a: 'middle' })}` },
    { id: 'telophase', label: 'Télophase', delay: 2400, svgContent: `
      ${texte(MX[3], 42, '4. Télophase', { c: JAUNE, t: 26, a: 'middle' })}
      ${texte(MX[3], 74, 'deux noyaux se reforment', { t: 17, a: 'middle' })}
      ${telophase(MX[3], MY)}
      ${etiquette(MX[3], MY + 34, MX[3], 456, 'étranglement équatorial', { t: 17, a: 'middle' })}
      ${texte(MX[3] - 72, 520, '2n = 4', { c: VERT, t: 19, a: 'middle' })}
      ${texte(MX[3] + 72, 520, '2n = 4', { c: VERT, t: 19, a: 'middle' })}` },
    { id: 'bilan', label: 'Bilan et piège', delay: 3200, svgContent: `
      ${[0, 1, 2].map(i => fleche(MX[i] + 133, MY, MX[i + 1] - 140, MY, P3)).join('')}
      ${texte(600, 600, 'Cellule mère 2n = 4 → deux cellules filles 2n = 4, génétiquement identiques', { c: VERT, t: 20, a: 'middle' })}
      ${texte(600, 632, '⚠ En anaphase, chaque chromatide devient un chromosome : 8 chromosomes dans la cellule, 4 par pôle', { c: ROSE, t: 18, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'prophase', x: 20, y: 20, width: 265, height: 400, label: 'Prophase', description: 'Condensation des chromosomes à deux chromatides, disparition de l’enveloppe nucléaire, formation des asters et du fuseau.', color: JAUNE },
    { id: 'metaphase', x: 320, y: 20, width: 265, height: 400, label: 'Métaphase', description: 'Les centromères des chromosomes à deux chromatides sont alignés sur la plaque équatoriale.', color: JAUNE },
    { id: 'anaphase', x: 610, y: 20, width: 290, height: 400, label: 'Anaphase', description: 'Clivage des centromères, les chromatides sœurs migrent vers les pôles opposés.', color: JAUNE },
    { id: 'telophase', x: 915, y: 20, width: 285, height: 400, label: 'Télophase', description: 'Décondensation, réapparition des enveloppes nucléaires, étranglement équatorial : deux cellules filles.', color: JAUNE },
  ],
  highlights: [
    { id: 'plaque', cx: MX[1], cy: MY, radius: 60, label: 'Plaque équatoriale' },
    { id: 'clivage', cx: MX[2], cy: MY, radius: 80, label: 'Clivage du centromère' },
  ],
};

/* ═══ 4. L'ADN : nucléotides, brins antiparallèles, complémentarité, Chargaff ═══ */

const P4 = 'niga';
const SEQ4 = ['A', 'C', 'G', 'T', 'C'];
const AX = { P1: 120, S1: 160, B1: 182, B2: 316, S2: 452, P2: 492, W: 104, H: 34, y0: 120, dy: 74 };
function sucre(cx: number, cy: number, r = 15): string {
  const pts = Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return `${r1(cx + r * Math.cos(a))},${r1(cy + r * Math.sin(a))}`; }).join(' ');
  return `<polygon points="${pts}" fill="url(#${P4}-S)" stroke="#1e293b" stroke-width="1"/>`;
}
function phosphate(cx: number, cy: number, r = 13): string {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${P4}-P)"/><text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#431407" font-family="sans-serif">P</text>`;
}
function baseRect(x: number, y: number, L: string): string {
  return `<rect x="${x}" y="${y - AX.H / 2}" width="${AX.W}" height="${AX.H}" rx="5" fill="url(#${P4}-b${L})"/><text x="${x + AX.W / 2}" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="#111827" font-family="sans-serif">${L}</text>`;
}
function echelle(): string {
  let s = '';
  const y = (i: number) => AX.y0 + i * AX.dy;
  // squelettes : brin de gauche 5′ en haut (P au-dessus du sucre), brin de droite 5′ en bas (P au-dessous du sucre)
  const n = SEQ4.length;
  s += `<path d="${SEQ4.map((_, i) => `${i ? 'L' : 'M'}${AX.P1} ${y(i) - 40} L${AX.S1} ${y(i)}`).join(' ')}" fill="none" stroke="#cbd5e1" stroke-width="4"/>`;
  s += `<path d="${SEQ4.map((_, i) => `${i ? 'L' : 'M'}${AX.S2} ${y(i)} L${AX.P2} ${y(i) + 40}`).join(' ')}" fill="none" stroke="#cbd5e1" stroke-width="4"/>`;
  void n;
  SEQ4.forEach((L, i) => {
    const yy = y(i), c = COMP[L], n = (L === 'A' || L === 'T') ? 2 : 3;
    s += baseRect(AX.B1, yy, L) + baseRect(AX.B2, yy, c);
    for (let k = 0; k < n; k++) { const hy = yy + (k - (n - 1) / 2) * 9; s += `<line x1="${AX.B1 + AX.W + 3}" y1="${hy}" x2="${AX.B2 - 3}" y2="${hy}" stroke="#f8fafc" stroke-width="2" stroke-dasharray="4 3"/>`; }
    s += phosphate(AX.P1, yy - 40) + sucre(AX.S1, yy) + phosphate(AX.P2, yy + 40) + sucre(AX.S2, yy);
  });
  return s;
}
export const SVT_CH3_CROQUIS_ADN_CHARGAFF: ScientificSchema = {
  id: 'svt_ch3_croquis_adn_chargaff',
  title: 'L’ADN : nucléotides, brins antiparallèles, complémentarité des bases et règle de Chargaff',
  subject: 'svt',
  keywords: ['ADN', 'nucléotide', 'désoxyribose', 'acide phosphorique', 'base azotée', 'complémentarité des bases', 'brins antiparallèles', '5′ 3′', 'liaisons hydrogène', 'Chargaff', 'A = T', 'C = G', 'pourcentage des bases', 'بنية ADN'],
  metadata: {
    courseId: 'svt_ch3_notion_information_genetique',
    chapter: 'Notion de l’information génétique',
    lesson: 'La molécule d’ADN',
    visualStyle: 'pencil',
    resourceRole: 'teacher_sketch',
    learningObjectives: ['Décrire la composition chimique de l’ADN (nucléotide)', 'Décrire la structure : deux brins antiparallèles, complémentarité A–T et C–G par liaisons hydrogène', 'Exploiter la règle de Chargaff pour calculer le pourcentage des bases'],
    llmIntents: ['montrer la structure d’un fragment d’ADN légendé', 'expliquer la complémentarité des bases et les liaisons hydrogène', 'calculer le pourcentage des bases avec la règle de Chargaff'],
    drawingSteps: ['Dessiner les deux squelettes acide phosphorique – désoxyribose', 'Poser les bases face à face : A–T, C–G, avec 2 ou 3 liaisons hydrogène', 'Écrire 5′ et 3′ aux extrémités : brins antiparallèles', 'Encadrer un nucléotide', 'Écrire la règle de Chargaff et un exemple calculé'],
    paletteId: 'bac-pencil-v1',
    auditStatus: 'curriculum_reviewed',
  },
  category: 'structure',
  viewBox: '0 0 1000 560',
  layers: [
    { id: 'echelle', label: 'Les deux brins', delay: 0, svgContent: `
      ${defs(P4)}
      ${echelle()}
      ${texte(AX.P1 - 24, AX.y0 - 34, '5′', { c: CYAN, t: 22, a: 'end' })}
      ${texte(AX.S1 - 22, AX.y0 + 4 * AX.dy + 34, '3′', { c: CYAN, t: 22, a: 'end' })}
      ${texte(AX.S2 + 22, AX.y0 - 22, '3′', { c: CYAN, t: 22 })}
      ${texte(AX.P2 + 22, AX.y0 + 4 * AX.dy + 48, '5′', { c: CYAN, t: 22 })}
      ${fleche(60, 150, 60, 400, P4)}${fleche(560, 400, 560, 150, P4)}
      ${texte(60, 432, '5′→3′', { c: CYAN, t: 17, a: 'middle' })}${texte(560, 128, '5′→3′', { c: CYAN, t: 17, a: 'middle' })}` },
    { id: 'nucleotide', label: 'Un nucléotide', delay: 800, svgContent: `
      <rect x="104" y="${AX.y0 - 60}" width="190" height="84" rx="12" fill="none" stroke="${JAUNE}" stroke-width="2" stroke-dasharray="7 5"/>
      ${texte(195, AX.y0 - 68, '1 nucléotide', { c: JAUNE, t: 18, a: 'middle' })}` },
    { id: 'legende', label: 'Complémentarité', delay: 1500, svgContent: `
      ${texte(615, 70, 'Nucléotide =', { c: JAUNE, t: 22 })}
      ${phosphate(632, 104, 12)}${texte(652, 110, 'acide phosphorique', { t: 18 })}
      ${sucre(632, 138, 13)}${texte(652, 144, 'désoxyribose', { t: 18 })}
      <rect x="618" y="160" width="28" height="22" rx="4" fill="url(#${P4}-bG)"/>${texte(652, 178, 'base azotée : A, T, C ou G', { t: 18 })}
      ${texte(615, 222, 'A = T : 2 liaisons hydrogène', { t: 19 })}
      ${texte(615, 252, 'C ≡ G : 3 liaisons hydrogène', { t: 19 })}
      ${texte(615, 282, 'brins antiparallèles (5′ face à 3′)', { c: CYAN, t: 18 })}` },
    { id: 'chargaff', label: 'Règle de Chargaff', delay: 2300, svgContent: `
      ${texte(615, 326, 'Chargaff : A = T et C = G', { c: JAUNE, t: 21 })}
      ${texte(615, 356, 'donc A + G = T + C = 50 %', { t: 19 })}
      ${texte(615, 392, 'Exemple : C = 20 %, alors G = 20 %', { t: 18 })}
      ${texte(615, 434, 'A = T =', { c: VERT, t: 19 })}
      ${fraction(690, 434, '100 − 40', '2', { c: VERT, t: 18 })[0]}
      ${texte(690 + fraction(690, 434, '100 − 40', '2', { t: 18 })[1] + 10, 434, '= 30 %', { c: VERT, t: 19 })}
      ${texte(500, 530, '⚠ A + T ne vaut pas 50 % en général : c’est A + G (ou T + C) qui vaut 50 %', { c: ROSE, t: 19, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'nucleotide', x: 98, y: 60, width: 194, height: 84, label: 'Nucléotide', description: 'Acide phosphorique + désoxyribose + base azotée.', color: JAUNE },
    { id: 'complementarite', x: 182, y: 100, width: 238, height: 330, label: 'Bases complémentaires', description: 'A en face de T (2 liaisons hydrogène), C en face de G (3 liaisons hydrogène).', color: CYAN },
  ],
  highlights: [
    { id: 'antiparalleles', cx: 310, cy: 270, radius: 230, label: 'Deux brins antiparallèles' },
  ],
};

/* ═══ 5. Thymidine radioactive : deux cycles, molécules et chromatides ═══ */

const P5 = 'nigt';
/** Molécule d'ADN verticale : deux brins (couleurs gauche, droite) reliés par des barreaux. */
function molecule(cx: number, cy: number, h: number, g: string, d: string): string {
  let s = '';
  for (let j = 1; j < 6; j++) { const yy = cy - h / 2 + j * h / 6; s += `<line x1="${cx - 8}" y1="${r1(yy)}" x2="${cx + 8}" y2="${r1(yy)}" stroke="#94a3b8" stroke-width="2"/>`; }
  const brin = (x: number, c: string) => `<line x1="${x}" y1="${cy - h / 2}" x2="${x}" y2="${cy + h / 2}" stroke="${c}" stroke-width="7" stroke-linecap="round"/>` + (c === BRIN.radio ? `<line x1="${x}" y1="${cy - h / 2}" x2="${x}" y2="${cy + h / 2}" stroke="#fecaca" stroke-width="2" stroke-linecap="round" transform="translate(-1.5 0)"/>` : '');
  return s + brin(cx - 9, g) + brin(cx + 9, d);
}
/** Chromatide métaphasique ; `marquee` : couverte de grains noirs (autoradiographie). */
function chromatideM(cx: number, cy: number, h: number, dir: number, marquee: boolean): string {
  const pts: Pt[] = [[cx + dir * 10, cy - h / 2], [cx + dir * 4, cy - h * 0.1], [cx + dir * 2, cy], [cx + dir * 4, cy + h * 0.1], [cx + dir * 10, cy + h / 2]];
  let s = baton(P5, pts, VIOLET, 15);
  if (marquee) {
    let g = 777;
    const rnd = () => { g = (Math.imul(g, 1103515245) + 12345) >>> 0; return g / 4294967296; };
    for (let i = 0; i < 26; i++) { const u = rnd(); const yy = cy - h / 2 + 4 + u * (h - 8), xx = cx + dir * (3 + 7 * Math.abs(yy - cy) / (h / 2)) + (rnd() - 0.5) * 9; s += `<circle cx="${r1(xx)}" cy="${r1(yy)}" r="2.3" fill="#0b0b0b"/>`; }
  }
  return s;
}
function chromosomeM(cx: number, cy: number, h: number, mg: boolean, md: boolean): string {
  return chromatideM(cx - 8, cy, h, -1, mg) + chromatideM(cx + 8, cy, h, 1, md) + `<circle cx="${cx}" cy="${cy}" r="6" fill="#2e1065"/>`;
}
const TY1 = 175, TY2 = 425;
export const SVT_CH3_CROQUIS_THYMIDINE_CHROMATIDES: ScientificSchema = {
  id: 'svt_ch3_croquis_thymidine_chromatides',
  title: 'Thymidine radioactive : brins d’ADN et chromatides marquées sur deux cycles',
  subject: 'svt',
  keywords: ['thymidine radioactive', 'autoradiographie', 'chromatide marquée', 'réplication semi-conservative', 'brin ancien', 'brin nouveau', 'deux cycles', 'colchicine', 'métaphase', 'national 2017', 'تيميدين مشع'],
  metadata: {
    courseId: 'svt_ch3_notion_information_genetique',
    chapter: 'Notion de l’information génétique',
    lesson: 'La réplication semi-conservative de l’ADN',
    visualStyle: 'pencil',
    resourceRole: 'teacher_sketch',
    learningObjectives: ['Exploiter le marquage à la thymidine radioactive pour montrer que la réplication est semi-conservative', 'Schématiser les molécules et les chromatides de chaque génération'],
    llmIntents: ['expliquer pourquoi les deux chromatides sont marquées après un cycle en milieu radioactif', 'expliquer pourquoi une seule chromatide sur deux est marquée après le second cycle', 'schématiser les brins d’ADN de chaque chromatide'],
    drawingSteps: ['Premier cycle en milieu radioactif : une molécule, réplication, deux molécules (brin ancien + brin radioactif)', 'Le chromosome métaphasique : les deux chromatides marquées', 'Second cycle en milieu normal : une molécule marquée et une non marquée', 'Le chromosome métaphasique : une chromatide marquée sur deux', 'Légende des couleurs'],
    paletteId: 'bac-pencil-v1',
    auditStatus: 'curriculum_reviewed',
  },
  category: 'process',
  viewBox: '0 0 1000 560',
  layers: [
    { id: 'cycle1', label: 'Premier cycle (milieu radioactif)', delay: 0, svgContent: `
      ${defs(P5)}
      ${texte(20, 40, '1ᵉʳ cycle : milieu à thymidine radioactive', { c: JAUNE, t: 22 })}
      ${molecule(90, TY1, 140, BRIN.ancien, BRIN.ancien)}
      ${texte(90, TY1 + 96, '1 chromatide', { t: 16, a: 'middle' })}
      ${fleche(122, TY1, 205, TY1, P5, 'flo', ORANGE)}${texte(163, TY1 - 14, 'réplication', { c: ORANGE, t: 16, a: 'middle' })}
      ${molecule(250, TY1, 140, BRIN.ancien, BRIN.radio)}${molecule(310, TY1, 140, BRIN.radio, BRIN.ancien)}
      ${fleche(342, TY1, 405, TY1, P5)}${texte(373, TY1 - 14, 'métaphase', { t: 16, a: 'middle' })}
      ${chromosomeM(460, TY1, 150, true, true)}
      ${texte(515, TY1 - 6, 'les 2 chromatides', { c: VERT, t: 20 })}
      ${texte(515, TY1 + 20, 'sont marquées', { c: VERT, t: 20 })}` },
    { id: 'cycle2', label: 'Second cycle (milieu normal)', delay: 1200, svgContent: `
      ${texte(20, 292, '2ᵉ cycle : milieu normal (non radioactif)', { c: JAUNE, t: 22 })}
      ${molecule(90, TY2, 140, BRIN.ancien, BRIN.radio)}
      ${texte(90, TY2 + 96, '1 chromatide', { t: 16, a: 'middle' })}
      ${fleche(122, TY2, 205, TY2, P5, 'flo', ORANGE)}${texte(163, TY2 - 14, 'réplication', { c: ORANGE, t: 16, a: 'middle' })}
      ${molecule(250, TY2, 140, BRIN.ancien, BRIN.nouveau)}${molecule(310, TY2, 140, BRIN.nouveau, BRIN.radio)}
      ${fleche(342, TY2, 405, TY2, P5)}${texte(373, TY2 - 14, 'métaphase', { t: 16, a: 'middle' })}
      ${chromosomeM(460, TY2, 150, false, true)}
      ${texte(515, TY2 - 6, '1 chromatide', { c: VERT, t: 20 })}
      ${texte(515, TY2 + 20, 'marquée sur 2', { c: VERT, t: 20 })}` },
    { id: 'legende', label: 'Légende', delay: 2200, svgContent: `
      <rect x="745" y="70" width="240" height="250" rx="12" fill="rgba(15,23,42,.35)" stroke="${MUTED}" stroke-width="1.2"/>
      ${texte(865, 100, 'Légende', { c: JAUNE, t: 20, a: 'middle' })}
      <line x1="765" y1="128" x2="765" y2="168" stroke="${BRIN.ancien}" stroke-width="7" stroke-linecap="round"/>${texte(782, 142, 'brin ancien', { t: 17 })}${texte(782, 164, 'non radioactif', { t: 17 })}
      <line x1="765" y1="188" x2="765" y2="228" stroke="${BRIN.radio}" stroke-width="7" stroke-linecap="round"/>${texte(782, 202, 'brin nouveau', { t: 17 })}${texte(782, 224, 'radioactif', { t: 17 })}
      <line x1="765" y1="248" x2="765" y2="288" stroke="${BRIN.nouveau}" stroke-width="7" stroke-linecap="round"/>${texte(782, 262, 'brin nouveau', { t: 17 })}${texte(782, 284, 'non radioactif', { t: 17 })}
      ${[0, 1, 2, 3, 4].map(i => `<circle cx="${770 + (i % 3) * 7}" cy="${306 + Math.floor(i / 3) * 6}" r="2.3" fill="#0b0b0b"/>`).join('')}${texte(796, 314, 'grains = radioactivité', { t: 15 })}` },
    { id: 'conclusion', label: 'Conclusion', delay: 3000, svgContent: `
      <rect x="712" y="345" width="276" height="160" rx="12" fill="rgba(134,239,172,.10)" stroke="${VERT}" stroke-width="1.6"/>
      ${texte(850, 375, 'Chaque molécule fille', { c: VERT, t: 19, a: 'middle' })}
      ${texte(850, 401, 'garde un brin ancien', { c: VERT, t: 19, a: 'middle' })}
      ${texte(850, 427, 'et reçoit un brin nouveau :', { c: VERT, t: 18, a: 'middle' })}
      ${texte(850, 459, 'réplication', { c: VERT, t: 20, a: 'middle', g: true })}
      ${texte(850, 487, 'semi-conservative', { c: VERT, t: 20, a: 'middle', g: true })}
      ${texte(500, 540, '⚠ Une chromatide = une molécule d’ADN (deux brins) : elle est marquée si un de ses brins est radioactif', { c: ROSE, t: 17, a: 'middle' })}` },
  ],
  annotations: [
    { id: 'cycle1', x: 20, y: 60, width: 700, height: 200, label: 'Premier cycle', description: 'Milieu radioactif : chaque molécule fille = un brin ancien + un brin radioactif ; les deux chromatides sont marquées.', color: BRIN.radio },
    { id: 'cycle2', x: 20, y: 310, width: 560, height: 200, label: 'Second cycle', description: 'Milieu normal : une molécule garde le brin radioactif (chromatide marquée), l’autre n’a aucun brin radioactif.', color: BRIN.ancien },
  ],
  highlights: [
    { id: 'chromosome1', cx: 460, cy: TY1, radius: 80, label: 'Deux chromatides marquées' },
    { id: 'chromosome2', cx: 460, cy: TY2, radius: 80, label: 'Une chromatide marquée sur deux' },
  ],
};
