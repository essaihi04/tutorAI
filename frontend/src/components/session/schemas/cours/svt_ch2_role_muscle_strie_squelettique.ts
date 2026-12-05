/**
 * Croquis et schémas de la banque du tuteur pour le cours « svt_ch2_role_muscle_strie_squelettique » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Mêmes objets, mêmes couleurs que les pages du cours (svt/role_muscle_strie_squelettique-tableau, lexique-muscle.js) :
 * actine orange, myosine bleue, strie Z violette, Ca²⁺ blanc nacré, ATP doré ; phases du myogramme latence orange,
 * contraction rose, relâchement bleu ; voies de l’ATP : phosphocréatine rose, fermentation lactique orange, respiration cyan.
 * Charte craie : titres jaunes, résultats verts, pièges roses.
 * Les myogrammes sont CALCULÉS avec le modèle du cours (myogramme.js : latence 0,01 s, contraction 0,04 s,
 * relâchement 0,05 s, 20 mm ; superposition avec saturation douce), jamais dessinés à la main.
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL, BAC_PENCIL_FONT } from '../pencilPalette';

const INK = BAC_PENCIL.ink;
const MUTED = BAC_PENCIL.muted;
const JAUNE = '#fde047';
const VERT = BAC_PENCIL.positive;
const ROSE = BAC_PENCIL.alert;
const CYAN = '#22d3ee';
const ORANGE = '#fb923c';
const BLEU = '#60a5fa';
const VIOLET = '#8b5cf6';
const FONT = BAC_PENCIL_FONT;
const COURS = 'svt_ch2_role_muscle_strie_squelettique';
const CHAPITRE = 'Consommation de la matière organique et libération de l’énergie';
const LECON = 'Rôle du muscle strié squelettique dans la conversion de l’énergie';
const PHASE = { latence: '#fb923c', contraction: '#f472b6', relachement: '#60a5fa' };

const r1 = (v: number) => Math.round(v * 10) / 10;

function texte(x: number, y: number, s: string, o: { c?: string; t?: number; a?: 'start' | 'middle' | 'end'; g?: boolean } = {}): string {
  return `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${o.a || 'start'}" font-size="${o.t || 19}" fill="${o.c || INK}" font-family="${FONT}"${o.g ? ' font-weight="700"' : ''}>${s}</text>`;
}
function ligne(x1: number, y1: number, x2: number, y2: number, c = INK, w = 2, extra = ''): string {
  return `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
}
function defs(p: string): string {
  const m = (id: string, c: string) => `<marker id="${p}-${id}" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto-start-reverse"><path d="M0,0 L10,4 L0,8 Z" fill="${c}"/></marker>`;
  return `<defs>${m('fl', INK)}${m('flv', VERT)}${m('flj', JAUNE)}${m('flc', CYAN)}${m('flo', ORANGE)}${m('flr', ROSE)}${m('flb', BLEU)}
    <filter id="${p}-ombre" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity=".5"/></filter>
    <linearGradient id="${p}-myo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dbeafe"/><stop offset=".35" stop-color="#4f9bff"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient>
    <radialGradient id="${p}-act" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#ffe4c4"/><stop offset=".55" stop-color="#ff7a2f"/><stop offset="1" stop-color="#b3300c"/></radialGradient>
    <radialGradient id="${p}-tete" cx="30%" cy="30%" r="75%"><stop offset="0" stop-color="#eff6ff"/><stop offset=".45" stop-color="#4f9bff"/><stop offset="1" stop-color="#1e3a8a"/></radialGradient>
    <radialGradient id="${p}-ca" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#cfdbe8"/><stop offset="1" stop-color="#5b6b80"/></radialGradient>
    <radialGradient id="${p}-atp" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff1c2"/><stop offset=".55" stop-color="#fabe3c"/><stop offset="1" stop-color="#8a5a06"/></radialGradient>
    <radialGradient id="${p}-tn" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#e9d5ff"/><stop offset=".55" stop-color="#9333ea"/><stop offset="1" stop-color="#4c1d95"/></radialGradient>
    <linearGradient id="${p}-ret" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5eead4" stop-opacity=".45"/><stop offset="1" stop-color="#0d9488" stop-opacity=".3"/></linearGradient>
  </defs>`;
}
const fl = (p: string, k = 'fl') => `marker-end="url(#${p}-${k})"`;

/* ── Le modèle du myogramme (copie exacte de myogramme.js du cours) ───────────────── */
const LAT = 0.01, CON = 0.04, REL = 0.05, AMP = 20, GAIN = 0.7, PLAFOND = 62, QUEUE = 1.6;
function unite(tau: number): number {
  if (!(tau > LAT)) return 0;
  const u = tau - LAT;
  if (u < CON) return (1 - Math.cos(Math.PI * u / CON)) / 2;
  const v = (u - CON) / REL;
  if (v >= 1) return 0;
  return (1 + Math.cos(Math.PI * v)) / 2 * (1 + QUEUE * v * v);
}
const sat0 = (L: number) => L / Math.pow(1 + Math.pow(L / PLAFOND, 4), 0.25);
const saturer = (L: number) => sat0(L) * AMP / sat0(AMP);
function train(stims: number[]): (t: number) => number {
  const eff: { t: number; g: number }[] = [];
  for (const s of stims.slice().sort((a, b) => a - b)) {
    const prec = eff[eff.length - 1];
    if (prec && s - prec.t < LAT) continue;
    const r = eff.reduce((a, e) => a + unite(s - e.t), 0);
    eff.push({ t: s, g: 1 + GAIN * r });
  }
  return (t: number) => saturer(eff.reduce((a, e) => a + AMP * e.g * unite(t - e.t), 0));
}
/** Chemin SVG d’une courbe y(t) échantillonnée (pas fin) dans un repère. */
function chemin(f: (t: number) => number, ta: number, tb: number, X: (t: number) => number, Y: (v: number) => number, n = 240): string {
  let d = '';
  for (let i = 0; i <= n; i++) { const t = ta + (tb - ta) * i / n; d += `${i ? 'L' : 'M'}${r1(X(t))} ${r1(Y(f(t)))} `; }
  return d.trim();
}

/* ══ 1. La secousse légendée, comme à l’examen ════════════════════════════════════ */
const P1 = 'm2sec';
const S1 = { x0: 110, px: 5200, y0: 330, py: 11 };
const X1 = (t: number) => S1.x0 + t * S1.px, Y1 = (v: number) => S1.y0 - v * S1.py;
const secousse = (t: number) => AMP * unite(t);
const TF1 = LAT + CON + REL;

export const SVT_CH2_CROQUIS_SECOUSSE_LEGENDEE: ScientificSchema = {
  id: 'svt_ch2_croquis_secousse_legendee',
  title: 'Croquis — La secousse musculaire légendée : trois phases, amplitude, durées',
  subject: 'svt',
  keywords: ['secousse musculaire', 'myogramme', 'temps de latence', 'phase de contraction', 'phase de relâchement', 'amplitude', 'durée de la secousse', 'excitation', 'تقلص عضلي', 'رعشة عضلية'],
  metadata: {
    courseId: COURS, chapter: CHAPITRE, lesson: LECON, visualStyle: 'pencil', resourceRole: 'teacher_sketch',
    learningObjectives: ['Délimiter les trois phases d’une secousse', 'Lire l’amplitude et les durées sur un myogramme'],
    llmIntents: ['dessiner une secousse musculaire légendée', 'montrer le temps de latence', 'lire l’amplitude et la durée d’une secousse'],
    drawingSteps: ['Tracer les axes amplitude (mm) et temps (s)', 'Placer l’excitation S à t = 0', 'Tracer la secousse calculée', 'Colorer latence, contraction, relâchement', 'Coter l’amplitude et les durées'],
  },
  category: 'graph',
  viewBox: '0 0 960 540',
  layers: [
    { id: 'axes', label: 'Axes et excitation', delay: 0, svgContent: `${defs(P1)}
      ${texte(480, 34, 'Myogramme d’une secousse musculaire', { c: JAUNE, t: 26, a: 'middle' })}
      ${ligne(S1.x0, S1.y0, 780, S1.y0, MUTED, 2, fl(P1))}${ligne(S1.x0, S1.y0, S1.x0, 70, MUTED, 2, fl(P1))}
      ${[0, 5, 10, 15, 20].map(v => ligne(S1.x0 - 6, Y1(v), S1.x0 + 6, Y1(v), MUTED, 1.6) + texte(S1.x0 - 12, Y1(v) + 6, String(v), { c: MUTED, t: 18, a: 'end' })).join('')}
      ${[[0, '0'], [0.05, '0,05'], [0.1, '0,10']].map(([t, s]) => ligne(X1(+t), S1.y0 - 6, X1(+t), S1.y0 + 6, MUTED, 1.6) + texte(X1(+t), S1.y0 + 28, String(s), { c: MUTED, t: 18, a: 'middle' })).join('')}
      ${texte(S1.x0 + 10, 76, 'amplitude (mm)', { c: MUTED, t: 18 })}${texte(780, S1.y0 + 28, 't (s)', { c: MUTED, t: 18, a: 'end' })}
      <path d="M${S1.x0} 390 L${X1(0)} 390 L${X1(0)} 374 L${X1(0.002)} 374 L${X1(0.002)} 390 L780 390" fill="none" stroke="${JAUNE}" stroke-width="2.4"/>
      ${texte(X1(0) + 16, 380, 'S : excitation', { c: JAUNE, t: 18 })}` },
    { id: 'phases', label: 'Les trois phases', delay: 500, svgContent: `
      <rect x="${X1(0)}" y="${Y1(23)}" width="${r1(X1(LAT) - X1(0))}" height="${r1(Y1(0) - Y1(23))}" fill="${PHASE.latence}" fill-opacity=".22"/>
      <rect x="${X1(LAT)}" y="${Y1(23)}" width="${r1(X1(LAT + CON) - X1(LAT))}" height="${r1(Y1(0) - Y1(23))}" fill="${PHASE.contraction}" fill-opacity=".18"/>
      <rect x="${X1(LAT + CON)}" y="${Y1(23)}" width="${r1(X1(LAT + CON + REL) - X1(LAT + CON))}" height="${r1(Y1(0) - Y1(23))}" fill="${PHASE.relachement}" fill-opacity=".18"/>` },
    { id: 'courbe', label: 'La secousse (calculée)', delay: 900, svgContent: `
      <path d="${chemin(secousse, 0, 0.125, X1, Y1)}" fill="none" stroke="${CYAN}" stroke-width="4" stroke-linejoin="round"/>` },
    { id: 'mesures', label: 'Amplitude et durées', delay: 1500, svgContent: `
      ${ligne(X1(LAT + CON), Y1(20), X1(LAT + CON), Y1(0), VERT, 2.4, `${fl(P1, 'flv')} marker-start="url(#${P1}-flv)"`)}
      ${texte(X1(LAT + CON) - 10, Y1(10), 'amplitude', { c: VERT, t: 20, a: 'end' })}${texte(X1(LAT + CON) - 10, Y1(10) + 24, '20 mm', { c: VERT, t: 20, a: 'end', g: true })}
      ${[[0, LAT, PHASE.latence, 'latence', '0,01 s', 440], [LAT, LAT + CON, PHASE.contraction, 'contraction', '0,04 s', 440], [LAT + CON, LAT + CON + REL, PHASE.relachement, 'relâchement', '0,05 s', 440]]
        .map(([a, b, c, n, v, y]) => ligne(X1(+a) + 2, +y, X1(+b) - 2, +y, String(c), 2.2, `marker-start="url(#${P1}-fl)" marker-end="url(#${P1}-fl)"`)
          + (n === 'latence' ? texte(X1(+a), +y + 28, `${n} ${v}`, { c: String(c), t: 18 }) : texte((X1(+a) + X1(+b)) / 2, +y + 28, `${n} ${v}`, { c: String(c), t: 19, a: 'middle' }))).join('')}
      ${ligne(X1(0), 500, X1(TF1), 500, VERT, 2.2, `marker-start="url(#${P1}-flv)" marker-end="url(#${P1}-flv)"`)}
      ${texte(X1(TF1) + 14, 506, 'durée de la secousse = 0,10 s', { c: VERT, t: 20, g: true })}` },
    { id: 'piege', label: 'Le piège', delay: 2100, svgContent: `
      <rect x="690" y="80" width="250" height="150" rx="12" fill="none" stroke="${ROSE}" stroke-width="2" stroke-dasharray="6 5"/>
      ${texte(705, 110, '⚠ Pièges', { c: ROSE, t: 21, g: true })}
      ${texte(705, 142, 'la latence se compte', { c: ROSE, t: 18 })}${texte(705, 166, 'depuis S, pas depuis 0 mm', { c: ROSE, t: 18 })}
      ${texte(705, 198, 'amplitude : du repos', { c: ROSE, t: 18 })}${texte(705, 222, 'au sommet', { c: ROSE, t: 18 })}` },
  ],
  annotations: [
    { id: 'latence', x: X1(0) - 10, y: Y1(23), width: X1(LAT) - X1(0) + 20, height: Y1(0) - Y1(23), label: 'Temps de latence', description: 'De l’excitation S au début de la réponse : 0,01 s.', color: PHASE.latence },
    { id: 'contraction', x: X1(LAT), y: Y1(23), width: X1(LAT + CON) - X1(LAT), height: Y1(0) - Y1(23), label: 'Phase de contraction', description: 'La courbe monte jusqu’au sommet : 0,04 s.', color: PHASE.contraction },
    { id: 'relachement', x: X1(LAT + CON), y: Y1(23), width: X1(LAT + CON + REL) - X1(LAT + CON), height: Y1(0) - Y1(23), label: 'Phase de relâchement', description: 'Retour au repos : 0,05 s.', color: PHASE.relachement },
  ],
  highlights: [{ id: 'amplitude', cx: X1(LAT + CON), cy: Y1(10), radius: 120, label: 'Amplitude 20 mm' }],
};

/* ══ 2. Les cinq réponses selon l’intervalle entre les excitations ═══════════════════ */
const P2 = 'm2rep';
type Panneau = { titre: string; sous: string; stims: number[]; tmax: number; ymax: number; x: number; y: number; w: number; h: number; c: string };
const PANNEAUX: Panneau[] = [
  { titre: 'secousses isolées', sous: 'S2 après la fin', stims: [0, 0.15], tmax: 0.3, ymax: 45, x: 40, y: 70, w: 270, h: 150, c: INK },
  { titre: 'fusion incomplète', sous: 'S2 pendant le relâchement', stims: [0, 0.07], tmax: 0.3, ymax: 45, x: 345, y: 70, w: 270, h: 150, c: BLEU },
  { titre: 'fusion complète', sous: 'S2 pendant la contraction', stims: [0, 0.03], tmax: 0.3, ymax: 45, x: 650, y: 70, w: 270, h: 150, c: '#f472b6' },
  { titre: 'tétanos imparfait', sous: '15 Hz : plateau dentelé', stims: Array.from({ length: 12 }, (_, i) => i / 15), tmax: 0.9, ymax: 66, x: 40, y: 300, w: 420, h: 170, c: ORANGE },
  { titre: 'tétanos parfait', sous: '40 Hz : plateau lisse', stims: Array.from({ length: 12 }, (_, i) => i / 40), tmax: 0.9, ymax: 66, x: 500, y: 300, w: 420, h: 170, c: VERT },
];
function panneau(p: Panneau): string {
  const x0 = p.x + 40, x1 = p.x + p.w - 10, yb = p.y + p.h - 34, yt = p.y + 34;
  const X = (t: number) => x0 + t / p.tmax * (x1 - x0), Y = (v: number) => yb - v / p.ymax * (yb - yt);
  const f = train(p.stims);
  const ticks = p.stims.map(s => `<path d="M${r1(X(s))} ${yb + 22} l0 -9 l3 0 l0 9" fill="none" stroke="${JAUNE}" stroke-width="1.8"/>`).join('');
  return `${texte(p.x + p.w / 2, p.y + 4, p.titre, { c: VERT, t: 21, a: 'middle', g: true })}
    ${texte(p.x + p.w / 2, p.y + 27, p.sous, { c: p.c === INK ? MUTED : p.c, t: 17, a: 'middle' })}
    ${ligne(x0, yb, x1, yb, MUTED, 1.6)}${ligne(x0, yb, x0, yt - 4, MUTED, 1.6)}
    ${ligne(x0 - 4, Y(20), x0 + 4, Y(20), MUTED, 1.4)}${texte(x0 - 8, Y(20) + 5, '20', { c: MUTED, t: 15, a: 'end' })}
    ${ligne(x0 - 4, yb, x1, yb + 0, MUTED, 0)}
    <path d="M${x0} ${yb + 22} L${x1} ${yb + 22}" stroke="${JAUNE}" stroke-width="1.4" stroke-opacity=".7"/>${ticks}
    <path d="${chemin(f, 0, p.tmax, X, Y, 360)}" fill="none" stroke="${CYAN}" stroke-width="3.2" stroke-linejoin="round"/>`;
}
export const SVT_CH2_CROQUIS_REPONSES_INTERVALLE: ScientificSchema = {
  id: 'svt_ch2_croquis_reponses_intervalle',
  title: 'Croquis — Les cinq réponses du muscle selon l’intervalle des excitations',
  subject: 'svt',
  keywords: ['secousses isolées', 'fusion incomplète', 'fusion complète', 'tétanos imparfait', 'tétanos parfait', 'fréquence des excitations', 'deux excitations', 'myogramme', 'كزاز عضلي'],
  metadata: {
    courseId: COURS, chapter: CHAPITRE, lesson: LECON, visualStyle: 'pencil', resourceRole: 'teacher_sketch',
    learningObjectives: ['Nommer la réponse du muscle selon le moment où tombe la seconde excitation', 'Distinguer tétanos imparfait et parfait'],
    llmIntents: ['comparer fusion incomplète et fusion complète', 'dessiner tétanos imparfait et parfait', 'montrer l’effet de la fréquence des excitations'],
    drawingSteps: ['Deux excitations de plus en plus proches : trois myogrammes', 'Une série à 15 Hz puis à 40 Hz', 'Nommer chaque réponse'],
  },
  category: 'comparison',
  viewBox: '0 0 960 540',
  layers: [
    { id: 'deux', label: 'Deux excitations', delay: 0, svgContent: `${defs(P2)}
      ${texte(480, 34, 'Même intensité, excitations de plus en plus rapprochées', { c: JAUNE, t: 24, a: 'middle' })}
      ${PANNEAUX.slice(0, 3).map(panneau).join('')}` },
    { id: 'serie', label: 'Une série d’excitations', delay: 900, svgContent: `${PANNEAUX.slice(3).map(panneau).join('')}` },
    { id: 'piege', label: 'Le piège', delay: 1700, svgContent: `
      ${texte(480, 522, '⚠ le nom dépend de la phase où tombe l’excitation suivante, pas de la hauteur de la courbe', { c: ROSE, t: 18, a: 'middle' })}` },
  ],
  annotations: PANNEAUX.map((p, i) => ({ id: `rep${i + 1}`, x: p.x, y: p.y - 18, width: p.w, height: p.h + 18, label: p.titre, description: p.sous, color: p.c })),
  highlights: [{ id: 'fusion', cx: 480, cy: 150, radius: 160, label: 'fusion incomplète / complète' }, { id: 'tetanos', cx: 710, cy: 390, radius: 170, label: 'tétanos parfait' }],
};

/* ══ 3. Sarcomère relâché / contracté, avec les longueurs ═══════════════════════════ */
const P3 = 'm2sarc';
const K = 160;           // px par µm
function sarcomere(cx: number, y: number, demi: number, titre: string, ouvert: boolean): string {
  // demi : demi-longueur du sarcomère en µm (1,25 relâché ; 1,0 contracté)
  const zg = cx - demi * K, zd = cx + demi * K, myo = 0.75 * K, act = 1.0 * K;
  const zig = (x: number) => `<path d="M${r1(x)} ${y - 40} ${Array.from({ length: 8 }, (_, k) => `L${r1(x + (k % 2 ? -5 : 5))} ${r1(y - 40 + (k + 1) * 10)}`).join(' ')}" fill="none" stroke="${VIOLET}" stroke-width="4" stroke-linejoin="round"/>`;
  const actine = (xa: number, xb: number, yy: number) => {
    let s = `<line x1="${r1(xa)}" y1="${yy}" x2="${r1(xb)}" y2="${yy}" stroke="#c2410c" stroke-width="7" stroke-linecap="round"/>`;
    for (let x = xa + 4; x < xb - 2; x += 9) s += `<circle cx="${r1(x)}" cy="${yy + ((Math.round((x - xa) / 9) % 2) ? -1.5 : 1.5)}" r="4.2" fill="url(#${P3}-act)"/>`;
    return s;
  };
  const tetes = (xa: number, xb: number, yy: number, sens: number) => {
    let s = '';
    for (let x = xa + 12; x < xb - 8; x += 18) {
      const dir = x < cx ? -1 : 1;
      if (Math.abs(x - cx) < 22) continue;
      s += `<ellipse cx="${r1(x + dir * 6)}" cy="${yy + sens * 10}" rx="7" ry="4" fill="url(#${P3}-tete)" transform="rotate(${dir * sens * 35} ${r1(x + dir * 6)} ${yy + sens * 10})"/>`;
    }
    return s;
  };
  // bandes (vues au microscope) au-dessus
  const yb = y - 78, hb = 22, xg = cx - myo, xd = cx + myo, hG = zg + act, hD = zd - act;
  let bandes = `<rect x="${r1(zg - 30)}" y="${yb}" width="${r1(zd - zg + 60)}" height="${hb}" fill="#e5e7eb" fill-opacity=".85"/>
    <rect x="${r1(xg)}" y="${yb}" width="${r1(2 * myo)}" height="${hb}" fill="#374151"/>`;
  if (hD > hG + 1) bandes += `<rect x="${r1(hG)}" y="${yb}" width="${r1(hD - hG)}" height="${hb}" fill="#6b7280"/>`;
  bandes += ligne(zg, yb, zg, yb + hb, '#111827', 3) + ligne(zd, yb, zd, yb + hb, '#111827', 3);
  const fil = `<g filter="url(#${P3}-ombre)">
    ${actine(zg - 30, zg, y - 22)}${actine(zg - 30, zg, y + 22)}${actine(zd, zd + 30, y - 22)}${actine(zd, zd + 30, y + 22)}
    ${actine(zg, hG, y - 22)}${actine(zg, hG, y + 22)}${actine(hD, zd, y - 22)}${actine(hD, zd, y + 22)}
    <rect x="${r1(xg)}" y="${y - 6}" width="${r1(2 * myo)}" height="12" rx="6" fill="url(#${P3}-myo)"/>
    ${tetes(xg, xd, y, -1)}${tetes(xg, xd, y, 1)}</g>${zig(zg)}${zig(zd)}`;
  // cotes
  const c1 = y + 64, c2 = y + 100;
  const cote = (a: number, b: number, yy: number, c: string, s: string, k: string) => ligne(a + 1, yy, b - 1, yy, c, 2, `marker-start="url(#${P3}-${k})" marker-end="url(#${P3}-${k})"`) + texte((a + b) / 2, yy - 7, s, { c, t: 17, a: 'middle' });
  return `${texte(cx - demi * K - 30, yb - 12, titre, { c: JAUNE, t: 21 })}${bandes}${fil}
    ${cote(zg, zd, c2, INK, `sarcomère = ${demi === 1.25 ? '2,5' : '2,0'} µm`, 'fl')}
    ${cote(xg, xd, c1, BLEU, 'bande A = 1,5 µm', 'flb')}
    ${cote(zg, xg, c1, MUTED, demi === 1.25 ? '½ I' : '', 'fl')}
    ${ouvert ? cote(hG, hD, y - 50, ROSE, 'H = 0,5', 'flr') : texte(cx, y - 52, 'H = 0', { c: ROSE, t: 17, a: 'middle' })}`;
}
export const SVT_CH2_CROQUIS_SARCOMERE_RELACHE_CONTRACTE: ScientificSchema = {
  id: 'svt_ch2_croquis_sarcomere_relache_contracte',
  title: 'Croquis — Sarcomère relâché et contracté : ce qui raccourcit, ce qui ne change pas',
  subject: 'svt',
  keywords: ['sarcomère relâché', 'sarcomère contracté', 'glissement des filaments', 'bande claire I', 'bande sombre A', 'zone H', 'strie Z', 'actine', 'myosine', 'longueur', 'ساركومير'],
  metadata: {
    courseId: COURS, chapter: CHAPITRE, lesson: LECON, visualStyle: 'pencil', resourceRole: 'teacher_sketch',
    learningObjectives: ['Comparer les longueurs d’un sarcomère relâché et contracté', 'En déduire le glissement des filaments'],
    llmIntents: ['dessiner un sarcomère relâché et contracté', 'montrer ce qui raccourcit pendant la contraction', 'expliquer le glissement des filaments'],
    drawingSteps: ['Sarcomère relâché avec ses bandes', 'Sarcomère contracté aligné dessous', 'Coter sarcomère, bande A, zone H', 'Tableau des longueurs', 'Conclusion : les filaments glissent'],
  },
  category: 'comparison',
  viewBox: '0 0 960 560',
  layers: [
    { id: 'relache', label: 'Sarcomère relâché', delay: 0, svgContent: `${defs(P3)}${sarcomere(300, 140, 1.25, 'relâché', true)}` },
    { id: 'contracte', label: 'Sarcomère contracté', delay: 800, svgContent: `${sarcomere(300, 400, 1.0, 'contracté', false)}` },
    { id: 'tableau', label: 'Les longueurs (µm)', delay: 1500, svgContent: `
      ${texte(620, 70, 'Longueurs (µm)', { c: JAUNE, t: 22 })}
      ${texte(800, 100, 'relâché', { c: MUTED, t: 17, a: 'middle' })}${texte(890, 100, 'contracté', { c: MUTED, t: 17, a: 'middle' })}
      ${([['sarcomère', '2,5', '2,0', true], ['bande A', '1,5', '1,5', false], ['bande I', '1,0', '0,5', true], ['zone H', '0,5', '0', true], ['actine', '1,0', '1,0', false], ['myosine', '1,5', '1,5', false]] as [string, string, string, boolean][])
        .map(([n, a, b, ch], i) => texte(620, 134 + i * 32, n, { t: 19 }) + texte(800, 134 + i * 32, a, { t: 19, a: 'middle' }) + texte(890, 134 + i * 32, b, { c: ch ? ROSE : VERT, t: 19, a: 'middle', g: true })).join('')}
      ${texte(620, 340, 'rose : raccourcit', { c: ROSE, t: 17 })}${texte(780, 340, 'vert : constant', { c: VERT, t: 17 })}` },
    { id: 'conclusion', label: 'Conclusion', delay: 2200, svgContent: `
      ${texte(620, 400, 'Les filaments ne raccourcissent', { c: VERT, t: 19, g: true })}
      ${texte(620, 426, 'pas : l’actine glisse entre', { c: VERT, t: 19, g: true })}
      ${texte(620, 452, 'la myosine vers le centre.', { c: VERT, t: 19, g: true })}
      ${texte(620, 500, '⚠ la bande A ne change pas :', { c: ROSE, t: 18 })}${texte(620, 524, 'c’est la longueur de la myosine', { c: ROSE, t: 18 })}` },
  ],
  annotations: [
    { id: 'relache', x: 40, y: 40, width: 540, height: 230, label: 'Sarcomère relâché', description: '2,5 µm ; I = 1,0 µm ; H = 0,5 µm.', color: INK },
    { id: 'contracte', x: 40, y: 300, width: 540, height: 230, label: 'Sarcomère contracté', description: '2,0 µm ; I = 0,5 µm ; H = 0 ; A inchangée.', color: INK },
  ],
  highlights: [{ id: 'zoneH', cx: 300, cy: 120, radius: 70, label: 'zone H qui disparaît' }],
};

/* ══ 4. Les étapes de la contraction (schéma attendu à l’examen) ═════════════════════ */
const P4 = 'm2eta';
function mini(i: number, x: number, y: number): string {
  // une vignette 280 × 130 : actine en haut, myosine en bas, selon l’étape
  const ya = y + 34, ym = y + 104, w = 270;
  const perles = (dx: number) => { let s = ''; for (let k = 0; k < 24; k++) s += `<circle cx="${r1(x + 10 + k * 11 + dx)}" cy="${ya + (k % 2 ? -2 : 2)}" r="5.5" fill="url(#${P4}-act)"/>`; return s; };
  const ouvert = i >= 2 && i <= 5;
  const dx = i >= 4 ? 11 : 0;
  const tropo = `<path d="M${x + 6} ${ouvert ? ya - 8 : ya + 3} L${x + w} ${ouvert ? ya - 8 : ya + 3}" stroke="#fbd36a" stroke-width="3.5"/>`;
  const tn = `<rect x="${x + 120 + dx}" y="${(ouvert ? ya - 16 : ya - 4)}" width="18" height="11" rx="4" fill="url(#${P4}-tn)"/>`;
  const caTn = ouvert ? `<circle cx="${x + 124 + dx}" cy="${ya - 21}" r="4.5" fill="url(#${P4}-ca)"/><circle cx="${x + 135 + dx}" cy="${ya - 21}" r="4.5" fill="url(#${P4}-ca)"/>` : '';
  const sites = ouvert ? Array.from({ length: 8 }, (_, k) => `<circle cx="${r1(x + 21 + k * 33 + dx)}" cy="${ya + 8}" r="3.4" fill="#22d3ee"/>`).join('') : '';
  const myo = `<rect x="${x + 30}" y="${ym - 6}" width="${w - 50}" height="12" rx="6" fill="url(#${P4}-myo)"/>`;
  const base = { x: x + 170, y: ym - 6 };
  let tete = '', extra = '';
  const head = (px: number, py: number, ang: number) => `<line x1="${base.x}" y1="${base.y}" x2="${r1(px)}" y2="${r1(py)}" stroke="#1d4ed8" stroke-width="5" stroke-linecap="round"/><ellipse cx="${r1(px)}" cy="${r1(py)}" rx="17" ry="9" fill="url(#${P4}-tete)" transform="rotate(${ang} ${r1(px)} ${r1(py)})"/>`;
  const atp = (px: number, py: number, s = 'ATP') => `<circle cx="${r1(px)}" cy="${r1(py)}" r="12" fill="url(#${P4}-atp)"/><text x="${r1(px)}" y="${r1(py + 4)}" text-anchor="middle" font-size="10" font-weight="700" fill="#3c2800" font-family="sans-serif">${s}</text>`;
  if (i === 0) {
    extra = `<rect x="${x + 190}" y="${ym - 40}" width="80" height="50" rx="18" fill="url(#${P4}-ret)" stroke="#5eead4" stroke-width="2"/>`
      + [[205, -60], [228, -55], [250, -66], [214, -76]].map(([a, b]) => `<circle cx="${x + a}" cy="${ym + b}" r="4.5" fill="url(#${P4}-ca)"/>`).join('');
    tete = head(base.x - 22, ym - 34, -60) + atp(base.x - 8, ym - 46);
  } else if (i === 1) {
    tete = head(base.x - 22, ym - 34, -60) + atp(base.x - 8, ym - 46);
  } else if (i === 2) {
    tete = head(base.x - 28, ya + 22, -70) + atp(base.x - 6, ya + 30);
  } else if (i === 3) {
    tete = head(base.x + 6, ya + 22, -110) + `<circle cx="${base.x + 30}" cy="${ya + 40}" r="10" fill="#9a9a9a"/><text x="${base.x + 30}" y="${ya + 44}" text-anchor="middle" font-size="9" font-weight="700" fill="#111" font-family="sans-serif">ADP</text><circle cx="${base.x + 52}" cy="${ya + 44}" r="8" fill="#f08c3c"/><text x="${base.x + 52}" y="${ya + 48}" text-anchor="middle" font-size="9" font-weight="700" fill="#2a1400" font-family="sans-serif">Pi</text>`;
    extra = `<path d="M${x + 60} ${y + 8} L${x + 120} ${y + 8}" stroke="${VERT}" stroke-width="2.6" ${fl(P4, 'flv')}/>`;
  } else if (i === 4) {
    tete = head(base.x + 6, ya + 22, -110) + atp(base.x + 26, ya + 36);
  } else {
    tete = head(base.x - 22, ym - 34, -60);
    extra = `<rect x="${x + 190}" y="${ym - 40}" width="80" height="50" rx="18" fill="url(#${P4}-ret)" stroke="#5eead4" stroke-width="2"/>`
      + [[212, -20], [232, -24], [252, -18]].map(([a, b]) => `<circle cx="${x + a}" cy="${ym + b}" r="4.5" fill="url(#${P4}-ca)"/>`).join('');
  }
  return `<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="130" rx="12" fill="none" stroke="${MUTED}" stroke-width="1.4"/>
    <g filter="url(#${P4}-ombre)">${perles(dx)}${tropo}${tn}${caTn}${sites}${myo}${tete}</g>${extra}`;
}
const ETAPES_TXT: [string, string][] = [
  ['1. l’excitation : le réticulum', 'libère les ions Ca²⁺'],
  ['2. Ca²⁺ fixé sur la troponine :', 'la tropomyosine libère les sites'],
  ['3. la tête se fixe sur l’actine :', 'complexe actomyosine'],
  ['4. hydrolyse de l’ATP : la tête', 'pivote, l’actine glisse'],
  ['5. un nouvel ATP se fixe :', 'la tête se détache'],
  ['6. Ca²⁺ repompé dans le réticulum :', 'sites masqués, relâchement'],
];
const POS4: [number, number][] = [[30, 70], [345, 70], [660, 70], [660, 330], [345, 330], [30, 330]];
export const SVT_CH2_CROQUIS_ETAPES_CONTRACTION: ScientificSchema = {
  id: 'svt_ch2_croquis_etapes_contraction',
  title: 'Croquis — Les étapes de la contraction et du relâchement, dans l’ordre',
  subject: 'svt',
  keywords: ['mécanisme de la contraction', 'étapes de la contraction', 'ions calcium', 'troponine', 'tropomyosine', 'complexe actomyosine', 'hydrolyse de l’ATP', 'rotation de la tête de myosine', 'détachement', 'relâchement', 'réticulum sarcoplasmique', 'آلية التقلص'],
  metadata: {
    courseId: COURS, chapter: CHAPITRE, lesson: LECON, visualStyle: 'pencil', resourceRole: 'teacher_sketch',
    learningObjectives: ['Ordonner les étapes de la contraction et du relâchement', 'Situer le rôle du Ca²⁺ et de l’ATP'],
    llmIntents: ['dessiner les étapes de la contraction', 'schéma du mécanisme de la contraction comme à l’examen', 'rôle du calcium et de l’ATP dans la contraction'],
    drawingSteps: ['Six vignettes en boucle', 'Libération du Ca²⁺', 'Sites libérés', 'Actomyosine', 'Hydrolyse et rotation', 'Nouvel ATP, détachement', 'Retour du Ca²⁺, relâchement'],
  },
  category: 'cycle',
  viewBox: '0 0 960 560',
  layers: [
    ...POS4.map(([x, y], i) => ({ id: `etape${i + 1}`, label: ETAPES_TXT[i][0], delay: i * 450, svgContent: `${i === 0 ? defs(P4) + texte(480, 36, 'Contraction puis relâchement, étape par étape', { c: JAUNE, t: 24, a: 'middle' }) : ''}
      ${mini(i, x, y)}${texte(x + 135, y + 150, ETAPES_TXT[i][0], { t: 17, a: 'middle', c: i === 5 ? CYAN : INK })}${texte(x + 135, y + 172, ETAPES_TXT[i][1], { t: 17, a: 'middle', c: i === 3 ? VERT : i === 5 ? CYAN : INK })}` })),
    { id: 'fleches', label: 'L’ordre', delay: 2800, svgContent: `
      ${ligne(312, 135, 337, 135, INK, 2.4, fl(P4))}${ligne(627, 135, 652, 135, INK, 2.4, fl(P4))}
      ${ligne(795, 250, 795, 322, INK, 2.4, fl(P4))}${ligne(652, 395, 627, 395, INK, 2.4, fl(P4))}
      <path d="M480 325 C480 290 560 270 640 250" fill="none" stroke="${VERT}" stroke-width="2.4" stroke-dasharray="7 5" ${fl(P4, 'flv')}/>
      ${texte(455, 292, 'tant que Ca²⁺ et ATP :', { c: VERT, t: 16, a: 'end' })}${texte(455, 312, 'le cycle recommence', { c: VERT, t: 16, a: 'end' })}
      ${ligne(337, 395, 312, 395, INK, 2.4, fl(P4))}
      ${texte(480, 546, '⚠ sans ATP : pas de détachement, les têtes restent fixées (muscle rigide)', { c: ROSE, t: 18, a: 'middle' })}` },
  ],
  annotations: POS4.map(([x, y], i) => ({ id: `e${i + 1}`, x: x - 6, y: y - 6, width: 282, height: 186, label: ETAPES_TXT[i][0], description: ETAPES_TXT[i].join(' '), color: i === 3 ? VERT : INK })),
  highlights: [{ id: 'atp', cx: 795, cy: 395, radius: 150, label: 'hydrolyse de l’ATP' }],
};

/* ══ 5. Les trois voies de régénération de l’ATP ═════════════════════════════════════ */
const P5 = 'm2voies';
const VOIES = [
  { nom: 'voie anaérobie alactique', sous: '(phosphocréatine)', c: '#f472b6', eq: ['PC + ADP → C + ATP', 'ADP + ADP → ATP + AMP'], l: ['sans O₂, sans acide lactique', 'immédiate, quelques secondes', 'effort bref et très intense'] },
  { nom: 'voie anaérobie lactique', sous: '(fermentation lactique)', c: ORANGE, eq: ['C₆H₁₂O₆ + 2 ADP + 2 Pi →', '2 CH₃-CHOH-COOH + 2 ATP'], l: ['sans O₂, acide lactique', 'rapide, 1 à 2 minutes', '2 ATP par glucose'] },
  { nom: 'voie aérobie', sous: '(respiration)', c: CYAN, eq: ['C₆H₁₂O₆ + 6 O₂ + 36 ADP + 36 Pi', '→ 6 CO₂ + 6 H₂O + 36 ATP'], l: ['avec O₂, mitochondrie', 'lente à démarrer, durable', '36 ATP par glucose'] },
];
export const SVT_CH2_CROQUIS_TROIS_VOIES_ATP: ScientificSchema = {
  id: 'svt_ch2_croquis_trois_voies_atp',
  title: 'Croquis — Les trois voies de régénération de l’ATP : équations et comparaison',
  subject: 'svt',
  keywords: ['régénération de l’ATP', 'phosphocréatine', 'voie anaérobie alactique', 'fermentation lactique', 'voie anaérobie lactique', 'respiration', 'voie aérobie', 'acide lactique', 'créatine kinase', 'équation', 'effort', 'تجديد ATP'],
  metadata: {
    courseId: COURS, chapter: CHAPITRE, lesson: LECON, visualStyle: 'pencil', resourceRole: 'teacher_sketch',
    learningObjectives: ['Écrire la réaction globale de chaque voie', 'Comparer rapidité, durée et bilan des trois voies'],
    llmIntents: ['écrire les équations des trois voies de régénération de l’ATP', 'comparer phosphocréatine fermentation respiration', 'quelle voie selon la durée de l’effort'],
    drawingSteps: ['L’ATP consommé par la contraction au centre', 'Trois colonnes, une par voie', 'Équation de chaque voie', 'Rapidité, durée, bilan', 'Flèche de la durée de l’effort'],
  },
  category: 'comparison',
  viewBox: '0 0 960 560',
  layers: [
    { id: 'atp', label: 'L’ATP consommé', delay: 0, svgContent: `${defs(P5)}
      ${texte(480, 34, 'La contraction consomme l’ATP : trois voies le régénèrent', { c: JAUNE, t: 24, a: 'middle' })}
      <circle cx="480" cy="84" r="24" fill="url(#${P5}-atp)" filter="url(#${P5}-ombre)"/><text x="480" y="90" text-anchor="middle" font-size="15" font-weight="700" fill="#3c2800" font-family="sans-serif">ATP</text>
      ${texte(520, 80, 'ATP → ADP + Pi + énergie', { t: 18 })}${texte(520, 102, '(contraction)', { c: MUTED, t: 16 })}
      ${ligne(400, 108, 170, 140, INK, 2, fl(P5))}${ligne(480, 110, 480, 140, INK, 2, fl(P5))}${ligne(560, 108, 790, 140, INK, 2, fl(P5))}` },
    ...VOIES.map((v, i) => {
      const x = 20 + i * 312, w = 296;
      return { id: `voie${i + 1}`, label: v.nom, delay: 600 + i * 600, svgContent: `
      <rect x="${x}" y="150" width="${w}" height="320" rx="14" fill="${v.c}" fill-opacity=".07" stroke="${v.c}" stroke-width="2.4"/>
      ${texte(x + w / 2, 182, v.nom, { c: v.c, t: 20, a: 'middle', g: true })}${texte(x + w / 2, 206, v.sous, { c: v.c, t: 17, a: 'middle' })}
      ${texte(x + w / 2, 252, v.eq[0], { t: i === 2 ? 15 : 17, a: 'middle' })}${texte(x + w / 2, 278, v.eq[1], { t: i === 2 ? 15 : 17, a: 'middle' })}
      ${ligne(x + 20, 300, x + w - 20, 300, v.c, 1, 'stroke-opacity=".5"')}
      ${v.l.map((s, k) => texte(x + w / 2, 336 + k * 34, s, { t: 18, a: 'middle', c: k === 2 ? VERT : INK })).join('')}` };
    }),
    { id: 'duree', label: 'Durée de l’effort', delay: 2600, svgContent: `
      ${ligne(40, 500, 920, 500, INK, 2.4, fl(P5))}${texte(920, 528, 'durée de l’effort', { t: 18, a: 'end' })}
      ${texte(170, 528, 'quelques secondes', { c: '#f472b6', t: 17, a: 'middle' })}${texte(480, 528, '1 à 2 minutes', { c: ORANGE, t: 17, a: 'middle' })}${texte(720, 528, 'effort long', { c: CYAN, t: 17, a: 'middle' })}
      ${texte(480, 552, '⚠ les voies se chevauchent : on parle de voie DOMINANTE, jamais de voie unique', { c: ROSE, t: 17, a: 'middle' })}` },
  ],
  annotations: VOIES.map((v, i) => ({ id: `voie${i + 1}`, x: 20 + i * 312, y: 150, width: 296, height: 320, label: v.nom, description: `${v.eq.join(' ')} ; ${v.l.join(', ')}`, color: v.c })),
  highlights: [{ id: 'atp', cx: 480, cy: 84, radius: 40, label: 'ATP' }],
};
