/**
 * Croquis et schémas de la banque du tuteur pour le cours « phys_ch3_ondes_lumineuses » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Valeurs : celles du cours (laser rouge λ = 650 nm, fente a = 0,10 mm, écran à D = 2,0 m → L = 2,6 cm,
 * θ = 6,5·10⁻³ rad ; verre n = 1,5 ; eau n = 1,33 ; visible 400 nm – 800 nm ; c = 3,00·10⁸ m/s).
 * Tout ce qui est courbe est CALCULÉ : la figure de diffraction (intensité sinc², taches secondaires deux fois plus
 * étroites), les droites et l'hyperbole des courbes d'exploitation, les sinusoïdes λ₀ et λ = λ₀/n, les rayons du prisme
 * (réfraction calculée, écart entre couleurs exagéré pour l'œil et dit sur le dessin).
 * Couleur d'une radiation : même formule que Lexique.physique.lumiere.couleurDe (lexique « lumiere »), recopiée ici
 * parce qu'un croquis SVG ne charge pas le module JS du lexique.
 * Charte : titres jaunes, relations (lois) jaunes, résultats et conclusions verts, pièges roses ; objets réels peints
 * (laser, fente métallique, écran, bloc de verre, prisme) avec dégradés et ombres.
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT } from '../pencilPalette';

const COURS = 'phys_ch3_ondes_lumineuses';
const CHAPITRE = 'Propagation d’une onde lumineuse';
const JAUNE = '#facc15', VERT = '#4ade80', ROSE = '#f472b6', CYAN = '#22d3ee', ORANGE = '#fb923c';
const VIOLET = '#c4b5fd', BLANC = P.ink, GRIS = P.muted;

/* ── Outils de dessin ──────────────────────────────────────────────────────────────────────── */
type O = { taille?: number; couleur?: string; ancre?: 'start' | 'middle' | 'end'; gras?: boolean };
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Texte à la craie ; « λ_0 » → indice (tspan plus petit et plus bas). */
function t(x: number, y: number, s: string, o: O = {}): string {
  const corps = esc(s).replace(/_([A-Za-z0-9]+)/g, '<tspan baseline-shift="sub" font-size="66%">$1</tspan>');
  return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${o.taille ?? 20}" fill="${o.couleur ?? BLANC}" text-anchor="${o.ancre ?? 'start'}"${o.gras ? ' font-weight="700"' : ''} font-family="${FONT}">${corps}</text>`;
}
const larg = (s: string, k: number) => s.replace(/_/g, '').length * k * 0.5;
/** Une vraie fraction (numérateur, trait, dénominateur) commençant en x ; renvoie [svg, largeur]. */
function frac(x: number, y: number, num: string, den: string, o: O = {}): [string, number] {
  const k = (o.taille ?? 20) * 0.85, w = Math.max(larg(num, k), larg(den, k)) + 12, c = o.couleur ?? BLANC, cx = x + w / 2;
  return [`${t(cx, y - k * 0.55, num, { ...o, taille: k, ancre: 'middle' })}<line x1="${x.toFixed(1)}" y1="${(y - k * 0.3).toFixed(1)}" x2="${(x + w).toFixed(1)}" y2="${(y - k * 0.3).toFixed(1)}" stroke="${c}" stroke-width="2"/>${t(cx, y + k * 0.78, den, { ...o, taille: k, ancre: 'middle' })}`, w];
}
/** « avant [num/dén] après » sur une ligne, à partir de x. */
function ligneFrac(x: number, y: number, avant: string, num: string, den: string, apres = '', o: O = {}): string {
  const k = o.taille ?? 20, wa = larg(avant, k);
  const [f, w] = frac(x + wa + 4, y, num, den, o);
  return t(x, y, avant, o) + f + (apres ? t(x + wa + w + 10, y, apres, o) : '');
}
const ligne = (x1: number, y1: number, x2: number, y2: number, c: string = BLANC, l = 2.5, pointille = '') =>
  `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${l}" stroke-linecap="round"${pointille ? ` stroke-dasharray="${pointille}"` : ''}/>`;
function fleche(x1: number, y1: number, x2: number, y2: number, c: string = BLANC, l = 2.5, tete = 11): string {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (s: number) => `${(x2 - tete * Math.cos(a + s)).toFixed(1)},${(y2 - tete * Math.sin(a + s)).toFixed(1)}`;
  return ligne(x1, y1, x2, y2, c, l) + `<polyline points="${p(-0.45)} ${x2.toFixed(1)},${y2.toFixed(1)} ${p(0.45)}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
/** Cote ↔ horizontale (texte au-dessus) ou verticale (texte à droite). */
function coteH(x1: number, x2: number, y: number, texte: string, c: string, k = 20, dy = -8): string {
  return fleche((x1 + x2) / 2, y, x1, y, c, 2.2, 9) + fleche((x1 + x2) / 2, y, x2, y, c, 2.2, 9) + (texte ? t((x1 + x2) / 2, y + dy, texte, { taille: k, couleur: c, ancre: 'middle' }) : '');
}
function coteV(x: number, y1: number, y2: number, texte: string, c: string, k = 20, dx = 10): string {
  return fleche(x, (y1 + y2) / 2, x, y1, c, 2.2, 9) + fleche(x, (y1 + y2) / 2, x, y2, c, 2.2, 9) + (texte ? t(x + dx, (y1 + y2) / 2 + k * 0.35, texte, { taille: k, couleur: c }) : '');
}
const cadre = (x: number, y: number, w: number, h: number, c: string, l = 2.2, fond = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fond ? c : 'none'}"${fond ? ` fill-opacity="${fond}"` : ''} stroke="${c}" stroke-width="${l}"/>`;
function chemin(f: (x: number) => number, x0: number, x1: number, n = 240): string {
  let d = '';
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${f(x).toFixed(1)} `; }
  return d.trim();
}
/** Trace lumineuse : halo de la couleur et cœur clair. */
function trace(d: string, c: string, w = 3.2): string {
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w * 2.6}" stroke-opacity=".2" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="${w * 0.35}" stroke-linecap="round"/>`;
}

/* ── Lumière : couleur d'une radiation (formule de Lexique.physique.lumiere.couleurDe) ──────── */
function rgbDe(l: number) {
  let r = 0, g = 0, b = 0;
  if (l < 440) { r = Math.max(0, (440 - l) / 60); b = 1; }
  else if (l < 490) { g = (l - 440) / 50; b = 1; }
  else if (l < 510) { g = 1; b = (510 - l) / 20; }
  else if (l < 580) { r = (l - 510) / 70; g = 1; }
  else if (l < 645) { r = 1; g = (645 - l) / 65; }
  else r = 1;
  let k = 0;
  if (l >= 400 && l < 425) k = 0.35 + 0.65 * (l - 400) / 25;
  else if (l >= 425 && l <= 700) k = 1;
  else if (l > 700 && l <= 800) k = 1 - 0.7 * (l - 700) / 100;
  return { r: r ** 0.8, g: g ** 0.8, b: b ** 0.8, k };
}
function couleurDe(l: number, alpha = 1, blanc = 0): string {
  const c = rgbDe(l), k = blanc ? 1 : c.k, m = (v: number) => Math.round(255 * ((v * k) * (1 - blanc) + blanc));
  return `rgba(${m(c.r)},${m(c.g)},${m(c.b)},${alpha})`;
}
const ROUGE_LASER = couleurDe(650);
/** Intensité relative de la figure d'une fente (sinc²) ; u = x / (L/2) : extinctions en u = ±1, ±2… */
const sinc2 = (u: number) => (Math.abs(u) < 1e-9 ? 1 : (Math.sin(Math.PI * u) / (Math.PI * u)) ** 2);

/* ── Objets peints (mêmes formes que les scènes du cours, diffraction.html) ────────────────── */
/** Dégradés communs, préfixés par schéma. */
function defs(p: string): string {
  return `<defs>
    <linearGradient id="${p}-laser" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7280"/><stop offset=".35" stop-color="#374151"/><stop offset="1" stop-color="#111827"/></linearGradient>
    <linearGradient id="${p}-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9ca3af"/><stop offset=".4" stop-color="#4b5563"/><stop offset="1" stop-color="#1f2937"/></linearGradient>
    <linearGradient id="${p}-ecran" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5b6472"/><stop offset=".5" stop-color="#3b414c"/><stop offset="1" stop-color="#22262e"/></linearGradient>
    <radialGradient id="${p}-salle" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="rgba(14,17,24,.95)"/><stop offset="1" stop-color="rgba(5,7,11,.95)"/></radialGradient>
    <filter id="${p}-flou" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="${p}-ombre" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="3" dy="4" stdDeviation="3" flood-color="#000" flood-opacity=".45"/></filter>
  </defs>`;
}
/** Laser : boîtier ombré, ouverture lumineuse de la couleur de la radiation. */
function laser(p: string, x: number, y: number, w = 86, h = 32, c: string = ROUGE_LASER): string {
  return `<g filter="url(#${p}-ombre)"><rect x="${x}" y="${y - h / 2}" width="${w}" height="${h}" rx="6" fill="url(#${p}-laser)"/></g>
    <rect x="${x + 5}" y="${y - h / 2 + 3}" width="${w - 10}" height="2.5" fill="rgba(255,255,255,.18)"/>
    <circle cx="${x + w}" cy="${y}" r="9" fill="${c}" opacity=".9" filter="url(#${p}-flou)"/><circle cx="${x + w}" cy="${y}" r="3.5" fill="#fff6f0"/>`;
}
/** Fente verticale : deux lèvres métalliques séparées de `gap` (px), centrées en (x, y). */
function fente(p: string, x: number, y: number, gap: number, demi = 110): string {
  return `<rect x="${x - 5}" y="${y - demi}" width="10" height="${demi - gap / 2}" fill="url(#${p}-metal)"/>
    <rect x="${x - 5}" y="${y + gap / 2}" width="10" height="${demi - gap / 2}" fill="url(#${p}-metal)"/>`;
}
/** Écran vu par la tranche. */
const ecranTranche = (p: string, x: number, y: number, demi = 130) => `<rect x="${x - 3}" y="${y - demi}" width="9" height="${2 * demi}" rx="2" fill="url(#${p}-ecran)"/>`;
/**
 * Figure de diffraction vue de face, calculée : bandes verticales fines dont l'éclat suit √(sinc²) — tache centrale de
 * largeur L (px), taches secondaires deux fois plus étroites. Orientation horizontale (fente verticale) ou verticale.
 */
function figure(cx: number, cy: number, L: number, demiEtendue: number, c = rgbDe(650), vertical = false, epais = 16): string {
  let s = '';
  const pas = 1.5;
  for (let u = -demiEtendue; u <= demiEtendue; u += pas) {
    const I = Math.sqrt(sinc2(u / (L / 2))), B = Math.min(1, 1.5 * I), sur = 0.6 * Math.max(0, 1.6 * I - 1);
    if (B < 0.03) continue;
    const col = `rgb(${[c.r, c.g, c.b].map(v => Math.round(255 * Math.min(1, v * B + sur))).join(',')})`;
    const h = epais * (0.55 + 0.45 * I);
    s += vertical ? `<rect x="${(cx - h / 2).toFixed(1)}" y="${(cy + u).toFixed(1)}" width="${h.toFixed(1)}" height="${pas + 0.4}" fill="${col}"/>`
      : `<rect x="${(cx + u).toFixed(1)}" y="${(cy - h / 2).toFixed(1)}" width="${pas + 0.4}" height="${h.toFixed(1)}" fill="${col}"/>`;
  }
  return `<g>${s}</g>`;
}
/** Feuille d'écran vue de face (salle sombre). */
const feuille = (p: string, x: number, y: number, w: number, h: number) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="url(#${p}-salle)"/><rect x="${x + 8}" y="${y + 8}" width="${w - 16}" height="${h - 16}" rx="4" fill="#22262e"/>`;

const meta = (lecon: string, objectifs: string[], intentions: string[], etapes: string[]) => ({
  courseId: COURS, chapter: CHAPITRE, lesson: lecon, visualStyle: 'pencil' as const, resourceRole: 'teacher_sketch' as const, paletteId: 'bac-pencil-v1',
  learningObjectives: objectifs, llmIntents: intentions, drawingSteps: etapes,
});

/* ══ 1. Le montage de diffraction, légendé ═══════════════════════════════════════════════════ */
const M = { yc: 215, xl: 40, xf: 200, xe: 500, L: 96 };   // L dessinée = 96 px (angle exagéré)
export const PHYS_CH3_CROQUIS_MONTAGE_DIFFRACTION: ScientificSchema = {
  id: 'phys_ch3_croquis_montage_diffraction',
  title: 'Croquis — Le montage de diffraction : a, D, L et θ',
  subject: 'physics',
  keywords: ['diffraction', 'montage diffraction', 'laser', 'fente', 'écran', 'tache centrale', 'écart angulaire', 'largeur tache centrale', 'θ = λ/a', 'L = 2λD/a', 'aspect ondulatoire', 'حيود'],
  metadata: meta('La diffraction de la lumière', ['Nommer les éléments du montage (laser, fente de largeur a, écran à la distance D)', 'Situer l’écart angulaire θ et la largeur L de la tache centrale'],
    ['dessiner le montage de diffraction légendé', 'montrer où sont θ, L, a et D'], ['Peindre le laser, la fente et l’écran', 'Tracer le faisceau et l’éventail diffracté', 'Écrire a, D, L et θ', 'Écrire θ = λ/a et L = 2λD/a']),
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'montage', label: 'Laser, fente, écran', delay: 0, svgContent: `${defs('c3m')}
      ${t(30, 40, 'Vue de dessus (angle exagéré)', { taille: 22, couleur: JAUNE })}
      <rect x="20" y="58" width="530" height="320" rx="12" fill="url(#c3m-salle)"/>
      ${laser('c3m', M.xl, M.yc)}
      ${fente('c3m', M.xf, M.yc, 10)}
      ${ecranTranche('c3m', M.xe, M.yc)}
      ${t(M.xl + 43, M.yc - 28, 'laser', { taille: 20, ancre: 'middle' })}
      ${t(M.xf, 82, 'fente', { taille: 20, ancre: 'middle' })}
      ${t(M.xe, 82, 'écran', { taille: 20, ancre: 'middle' })}` },
    { id: 'lumiere', label: 'Faisceau et éventail', delay: 500, svgContent: `
      <rect x="${M.xl + 86}" y="${M.yc - 4}" width="${M.xf - M.xl - 86}" height="8" fill="${couleurDe(650, 0.35)}" filter="url(#c3m-flou)"/>
      <rect x="${M.xl + 86}" y="${M.yc - 1.5}" width="${M.xf - M.xl - 86}" height="3" fill="#ffd0c8"/>
      <polygon points="${M.xf},${M.yc - 4} ${M.xe},${M.yc - M.L / 2} ${M.xe},${M.yc + M.L / 2} ${M.xf},${M.yc + 4}" fill="${couleurDe(650, 0.32)}"/>
      <polygon points="${M.xf},${M.yc - 3} ${M.xe},${M.yc - M.L} ${M.xe},${M.yc - M.L / 2 - 4} ${M.xf},${M.yc}" fill="${couleurDe(650, 0.1)}"/>
      <polygon points="${M.xf},${M.yc + 3} ${M.xe},${M.yc + M.L} ${M.xe},${M.yc + M.L / 2 + 4} ${M.xf},${M.yc}" fill="${couleurDe(650, 0.1)}"/>
      ${figure(M.xe - 1, M.yc, M.L, 125, rgbDe(650), true, 6)}
      ${feuille('c3m', 590, 58, 290, 200)}
      ${t(600, 40, 'Écran vu de face', { taille: 22, couleur: JAUNE })}
      ${figure(735, 158, 88, 136, rgbDe(650), false, 22)}` },
    { id: 'grandeurs', label: 'a, D, L, θ', delay: 1000, svgContent: `
      ${coteH(M.xf, M.xe, 350, 'D', ORANGE, 22)}
      ${ligne(M.xf - 8, M.yc - 5, M.xf - 30, M.yc - 5, CYAN, 1.6)}${ligne(M.xf - 8, M.yc + 5, M.xf - 30, M.yc + 5, CYAN, 1.6)}
      ${fleche(M.xf - 24, M.yc - 30, M.xf - 24, M.yc - 7, CYAN, 1.6, 7)}${fleche(M.xf - 24, M.yc + 30, M.xf - 24, M.yc + 7, CYAN, 1.6, 7)}
      ${t(M.xf - 24, M.yc - 36, 'a', { taille: 22, couleur: CYAN, ancre: 'middle' })}
      ${ligne(M.xf, M.yc, M.xe, M.yc, GRIS, 1.6, '7 6')}
      ${ligne(M.xf, M.yc, M.xe, M.yc - M.L / 2, ROSE, 2)}
      <path d="M ${M.xf + 120} ${M.yc} A 120 120 0 0 0 ${(M.xf + 120 * Math.cos(Math.atan2(M.L / 2, M.xe - M.xf))).toFixed(1)} ${(M.yc - 120 * Math.sin(Math.atan2(M.L / 2, M.xe - M.xf))).toFixed(1)}" fill="none" stroke="${ROSE}" stroke-width="2.2"/>
      ${t(M.xf + 132, M.yc - 4, 'θ', { taille: 24, couleur: ROSE })}
      ${coteV(M.xe + 30, M.yc - M.L / 2, M.yc + M.L / 2, 'L', ORANGE, 22)}
      ${coteH(691, 779, 184, 'L', ORANGE, 22, 24)}
      ${t(735, 100, 'tache centrale', { taille: 19, ancre: 'middle' })}
      ${fleche(735, 106, 735, 140, BLANC, 1.8, 8)}
      ${t(735, 226, 'taches secondaires : moins lumineuses,', { taille: 16, couleur: GRIS, ancre: 'middle' })}
      ${t(735, 246, 'deux fois plus étroites', { taille: 16, couleur: GRIS, ancre: 'middle' })}
      ${t(600, 300, 'fente verticale → figure', { taille: 18 })}
      ${t(600, 322, 'étalée horizontalement', { taille: 18 })}
      ${t(600, 344, '(perpendiculaire à la fente)', { taille: 18, couleur: GRIS })}` },
    { id: 'relations', label: 'Les deux relations', delay: 1500, svgContent: `
      ${cadre(30, 400, 840, 100, JAUNE, 2, 0.06)}
      ${ligneFrac(60, 460, 'θ = ', 'λ', 'a', '(θ en rad, λ et a en m)', { taille: 26, couleur: JAUNE })}
      ${ligneFrac(500, 460, 'L = ', '2λD', 'a', '(θ petit : tan θ ≈ θ)', { taille: 26, couleur: JAUNE })}` },
  ],
  annotations: [
    { id: 'fente', x: 175, y: 95, width: 50, height: 240, label: 'Fente de largeur a', description: 'Plus a est petite, plus la lumière s’étale.', color: CYAN },
    { id: 'theta', x: 200, y: 150, width: 200, height: 70, label: 'Écart angulaire θ', description: 'Angle entre le centre de la tache centrale et la première extinction : θ = λ/a.', color: ROSE },
    { id: 'L', x: 500, y: 160, width: 80, height: 110, label: 'Largeur L', description: 'Largeur de la tache centrale sur l’écran : L = 2λD/a.', color: ORANGE },
    { id: 'face', x: 590, y: 58, width: 290, height: 200, label: 'Écran vu de face', description: 'Tache centrale très lumineuse, deux fois plus large que les taches secondaires.', color: JAUNE },
  ],
  highlights: [{ id: 'relations', cx: 450, cy: 450, radius: 60, label: 'θ = λ/a et L = 2λD/a' }],
};

/* ══ 2. Dans quel sens la figure s'étale ? ═══════════════════════════════════════════════════ */
function panneau(p: string, x: number, titre: string, objet: 'fv' | 'fh' | 'fil', note: string): string {
  const cx = x + 135, oy = 190, ey = 345;
  let obj = '';
  if (objet === 'fv') obj = `<rect x="${cx - 40}" y="${oy - 70}" width="34" height="140" fill="url(#${p}-metal)"/><rect x="${cx + 6}" y="${oy - 70}" width="34" height="140" fill="url(#${p}-metal)"/>`;
  else if (objet === 'fh') obj = `<rect x="${cx - 70}" y="${oy - 46}" width="140" height="40" fill="url(#${p}-metal)"/><rect x="${cx - 70}" y="${oy + 6}" width="140" height="40" fill="url(#${p}-metal)"/>`;
  else obj = `<rect x="${cx - 46}" y="${oy - 72}" width="92" height="144" rx="4" fill="none" stroke="rgba(148,163,184,.7)" stroke-width="4"/><rect x="${cx - 3}" y="${oy - 70}" width="6" height="140" fill="url(#${p}-metal)"/>`;
  const fig = objet === 'fh' ? figure(cx, ey, 26, 42, rgbDe(650), true, 18) : figure(cx, ey, 50, 112, rgbDe(650), false, 18);
  return `${t(cx, 62, titre, { taille: 22, couleur: JAUNE, ancre: 'middle' })}
    <rect x="${x + 15}" y="80" width="240" height="190" rx="10" fill="url(#${p}-salle)"/>${obj}
    ${t(cx, 105 - (objet === 'fh' ? 0 : 0), objet === 'fil' ? 'fil' : 'fente', { taille: 18, couleur: GRIS, ancre: 'middle' })}
    ${fleche(cx, 274, cx, 292, GRIS, 2, 8)}
    ${feuille(p, x + 15, 296, 240, 100)}${fig}
    ${t(cx, 424, note, { taille: 19, couleur: BLANC, ancre: 'middle' })}`;
}
export const PHYS_CH3_CROQUIS_DIRECTION_ETALEMENT: ScientificSchema = {
  id: 'phys_ch3_croquis_direction_etalement',
  title: 'Croquis — Fente verticale, horizontale ou fil : dans quel sens la lumière s’étale',
  subject: 'physics',
  keywords: ['diffraction', 'sens de la figure', 'direction étalement', 'fente verticale', 'fente horizontale', 'fil', 'perpendiculaire à la fente', 'aspect ondulatoire', 'figure de diffraction'],
  metadata: meta('La diffraction de la lumière', ['Prévoir la direction d’étalement de la figure de diffraction', 'Savoir qu’un fil donne la même figure qu’une fente de même largeur'],
    ['montrer dans quel sens la tache s’étale', 'corriger l’erreur « la figure s’étale dans le sens de la fente »'], ['Trois objets peints', 'Leur figure sur l’écran, calculée', 'La règle et le piège']),
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'objets', label: 'Trois objets et leurs figures', delay: 0, svgContent: `${defs('c3d')}
      ${panneau('c3d', 15, 'Fente verticale', 'fv', 'taches sur une ligne horizontale')}
      ${panneau('c3d', 315, 'Fente horizontale', 'fh', 'taches sur une ligne verticale')}
      ${panneau('c3d', 615, 'Fil vertical', 'fil', 'même figure qu’une fente')}` },
    { id: 'regle', label: 'La règle', delay: 700, svgContent: `
      ${cadre(40, 444, 820, 66, VERT, 2, 0.08)}
      ${t(450, 470, 'La lumière s’étale PERPENDICULAIREMENT à la fente (ou au fil) : c’est la diffraction,', { taille: 19, couleur: VERT, ancre: 'middle' })}
      ${t(450, 496, 'elle met en évidence l’aspect ondulatoire de la lumière.', { taille: 19, couleur: VERT, ancre: 'middle' })}` },
    { id: 'piege', label: 'Le piège', delay: 1200, svgContent: `
      ${t(450, 26, '⚠ Piège : une fente verticale ne donne PAS une figure verticale.', { taille: 19, couleur: ROSE, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'verticale', x: 30, y: 80, width: 240, height: 320, label: 'Fente verticale', description: 'Figure horizontale.', color: JAUNE },
    { id: 'horizontale', x: 330, y: 80, width: 240, height: 320, label: 'Fente horizontale', description: 'Figure verticale.', color: JAUNE },
    { id: 'fil', x: 630, y: 80, width: 240, height: 320, label: 'Fil', description: 'Un fil de diamètre d donne la même figure qu’une fente de largeur a = d.', color: JAUNE },
  ],
  highlights: [{ id: 'regle', cx: 450, cy: 477, radius: 50, label: 'perpendiculaire à la fente' }],
};

/* ══ 3. Exploiter une courbe : L = f(a) n'est pas une droite, L = f(1/a), θ = f(1/a), L = f(D) le sont ═══ */
type Graphe = { x: number; y: number; w: number; h: number; xmax: number; ymax: number; f: (u: number) => number; pts: number[];
  titre: string; ax: string; ay: string; gx: [number, string][]; gy: [number, string][]; couleur: string; pente?: (string | [string, string, string])[]; piege?: boolean };
function graphe(g: Graphe): string {
  const X = (u: number) => g.x + g.w * u / g.xmax, Y = (v: number) => g.y + g.h - g.h * v / g.ymax;
  let s = t(g.x + g.w / 2, g.y - 24, g.titre, { taille: 21, couleur: g.piege ? ROSE : JAUNE, ancre: 'middle' });
  s += fleche(g.x, g.y + g.h, g.x + g.w + 16, g.y + g.h, BLANC, 2, 9) + fleche(g.x, g.y + g.h, g.x, g.y - 8, BLANC, 2, 9);
  s += t(g.x + g.w + 4, g.y + g.h + 40, g.ax, { taille: 17, ancre: 'end' }) + t(g.x + 8, g.y + 4, g.ay, { taille: 17 });
  for (const [u, lab] of g.gx) s += ligne(X(u), g.y + g.h - 4, X(u), g.y + g.h + 4, BLANC, 1.6) + t(X(u), g.y + g.h + 20, lab, { taille: 15, ancre: 'middle', couleur: GRIS });
  for (const [v, lab] of g.gy) s += ligne(g.x - 4, Y(v), g.x + 4, Y(v), BLANC, 1.6) + t(g.x - 8, Y(v) + 5, lab, { taille: 15, ancre: 'end', couleur: GRIS });
  // la courbe, calculée ; coupée proprement au bord du repère
  let d = '', dedans = false;
  for (let i = 0; i <= 300; i++) {
    const u = g.xmax * i / 300, v = g.f(u);
    if (!Number.isFinite(v) || v > g.ymax || v < 0) { dedans = false; continue; }
    d += `${dedans ? 'L' : 'M'}${X(u).toFixed(1)} ${Y(v).toFixed(1)} `; dedans = true;
  }
  s += `<path d="${d.trim()}" fill="none" stroke="${g.couleur}" stroke-width="3" stroke-linecap="round"/>`;
  for (const u of g.pts) s += `<circle cx="${X(u).toFixed(1)}" cy="${Y(g.f(u)).toFixed(1)}" r="5.5" fill="#facc15"/>`;
  if (g.pente) {
    const u1 = g.xmax * 0.45, u2 = g.xmax * 0.8;
    s += ligne(X(u1), Y(g.f(u1)), X(u2), Y(g.f(u1)), ORANGE, 2, '6 5') + ligne(X(u2), Y(g.f(u1)), X(u2), Y(g.f(u2)), ORANGE, 2, '6 5');
    let yy = g.y + 26;
    g.pente.forEach((l, i) => {
      const o = { taille: 18, couleur: i === 0 ? ORANGE : VERT };
      if (typeof l === 'string') { s += t(g.x + 14, yy, l, o); yy += 26; }
      else { yy += 6; s += ligneFrac(g.x + 14, yy, l[0], l[1], l[2], '', o); yy += 34; }
    });
  }
  return s;
}
export const PHYS_CH3_CROQUIS_COURBES_DIFFRACTION: ScientificSchema = {
  id: 'phys_ch3_croquis_courbes_diffraction',
  title: 'Croquis — Les courbes de la diffraction : L = f(1/a), θ = f(1/a), L = f(D) et le piège L = f(a)',
  subject: 'physics',
  keywords: ['courbe diffraction', 'L = f(1/a)', 'θ = f(1/a)', 'L = f(D)', 'coefficient directeur', 'pente', 'droite passant par l’origine', 'déterminer λ', 'exploiter une courbe', 'hyperbole'],
  metadata: meta('Exploiter une courbe de diffraction', ['Reconnaître les courbes linéaires de la diffraction et ce que vaut leur pente', 'Éviter de tracer L en fonction de a'],
    ['montrer pourquoi on trace en fonction de 1/a', 'donner le sens de la pente de chaque courbe'], ['Le piège : L = f(a)', 'Les trois droites', 'La pente de chacune']),
  category: 'graph', viewBox: '0 0 900 600',
  layers: [
    { id: 'piege', label: 'L = f(a) : pas une droite', delay: 0, svgContent: `
      ${graphe({ x: 70, y: 60, w: 300, h: 160, xmax: 0.4, ymax: 6, f: a => (a > 0 ? 0.26 / a : NaN), pts: [0.05, 0.1, 0.2, 0.3], titre: '⚠ L = f(a) : une hyperbole', ax: 'a (mm)', ay: 'L (cm)',
        gx: [[0.1, '0,1'], [0.2, '0,2'], [0.3, '0,3']], gy: [[2, '2'], [4, '4']], couleur: ROSE, piege: true })}
      ${t(220, 288, 'L est proportionnelle à 1/a, pas à a :', { taille: 17, couleur: ROSE, ancre: 'middle' })}
      ${t(220, 310, 'on trace L en fonction de 1/a.', { taille: 17, couleur: ROSE, ancre: 'middle' })}` },
    { id: 'L1a', label: 'L = f(1/a)', delay: 600, svgContent: `
      ${graphe({ x: 520, y: 60, w: 300, h: 160, xmax: 25, ymax: 7, f: u => 0.26 * u, pts: [5, 10, 15, 20], titre: 'L = f(1/a) : une droite', ax: '1/a (mm⁻¹)', ay: 'L (cm)',
        gx: [[10, '10'], [20, '20']], gy: [[2, '2'], [4, '4'], [6, '6']], couleur: CYAN, pente: ['pente k = 2λD', ['λ = ', 'k', '2D']] })}` },
    { id: 'theta', label: 'θ = f(1/a)', delay: 1100, svgContent: `
      ${graphe({ x: 70, y: 400, w: 300, h: 130, xmax: 25, ymax: 18, f: u => 0.65 * u, pts: [5, 10, 15, 20], titre: 'θ = f(1/a) : une droite', ax: '1/a (mm⁻¹)', ay: 'θ (10⁻³ rad)',
        gx: [[10, '10'], [20, '20']], gy: [[5, '5'], [10, '10'], [15, '15']], couleur: CYAN, pente: ['pente = λ'] })}` },
    { id: 'LD', label: 'L = f(D)', delay: 1600, svgContent: `
      ${graphe({ x: 520, y: 400, w: 300, h: 130, xmax: 3, ymax: 4.5, f: D => 1.3 * D, pts: [0.5, 1, 1.5, 2, 2.5], titre: 'L = f(D) : une droite', ax: 'D (m)', ay: 'L (cm)',
        gx: [[1, '1'], [2, '2'], [3, '3']], gy: [[1, '1'], [2, '2'], [3, '3'], [4, '4']], couleur: CYAN, pente: [['pente = ', '2λ', 'a']] })}
      ${t(450, 592, 'Une droite qui passe par l’origine : y = k·x ; la pente k se lit avec deux points éloignés de la droite, unités comprises.', { taille: 16, couleur: GRIS, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'hyperbole', x: 60, y: 30, width: 330, height: 300, label: 'Piège : L = f(a)', description: 'La courbe L = f(a) n’est pas une droite : L est inversement proportionnelle à a.', color: ROSE },
    { id: 'droite', x: 510, y: 30, width: 330, height: 260, label: 'L = f(1/a)', description: 'Droite de pente k = 2λD : λ = k/(2D).', color: CYAN },
    { id: 'theta', x: 60, y: 340, width: 330, height: 200, label: 'θ = f(1/a)', description: 'Droite de pente λ.', color: CYAN },
    { id: 'LD', x: 510, y: 340, width: 330, height: 200, label: 'L = f(D)', description: 'Droite de pente 2λ/a.', color: CYAN },
  ],
  highlights: [{ id: 'pente', cx: 670, cy: 140, radius: 100, label: 'la pente donne λ' }],
};

/* ══ 4. Du vide au milieu d'indice n : ν ne change pas, v et λ diminuent ═══════════════════════ */
const VM = { x0: 60, xv: 430, x1: 860, y1: 150, y2: 330, amp: 46, lam0: 120, n: 1.5 };
export const PHYS_CH3_CROQUIS_VIDE_MILIEU: ScientificSchema = {
  id: 'phys_ch3_croquis_vide_milieu',
  title: 'Croquis — Du vide au verre : la fréquence ne change pas, v = c/n et λ = λ₀/n',
  subject: 'physics',
  keywords: ['indice de réfraction', 'n = c/v', 'λ = λ₀/n', 'fréquence ne change pas', 'célérité dans un milieu', 'longueur d’onde dans un milieu', 'milieu transparent', 'verre', 'λ₀ = c/ν'],
  metadata: meta('La lumière dans un milieu d’indice n', ['Savoir que la fréquence d’une radiation ne change pas en changeant de milieu', 'Calculer v = c/n et λ = λ₀/n'],
    ['comparer la radiation dans le vide et dans le verre', 'corriger l’erreur « la fréquence change dans le verre »'], ['La radiation dans le vide', 'La même dans le verre, resserrée', 'Ce qui change, ce qui ne change pas']),
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'milieux', label: 'Vide et verre', delay: 0, svgContent: `${defs('c3v')}
      <defs><linearGradient id="c3v-verre" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="rgba(200,240,235,.42)"/><stop offset=".6" stop-color="rgba(110,185,180,.38)"/><stop offset="1" stop-color="rgba(70,140,140,.5)"/></linearGradient></defs>
      ${t(VM.x0, 50, 'Dans le vide', { taille: 24, couleur: JAUNE })}
      ${t(VM.xv + 20, 50, 'Dans le verre (n = 1,5)', { taille: 24, couleur: JAUNE })}
      <g filter="url(#c3v-ombre)"><rect x="${VM.xv}" y="80" width="${VM.x1 - VM.xv}" height="320" rx="6" fill="url(#c3v-verre)"/></g>
      <polygon points="${VM.xv + 30},84 ${VM.xv + 80},84 ${VM.xv + 50},396 ${VM.xv + 10},396" fill="rgba(255,255,255,.12)"/>
      ${ligne(VM.xv, 70, VM.xv, 410, GRIS, 1.6, '7 6')}` },
    { id: 'ondes', label: 'La radiation, calculée', delay: 500, svgContent: (() => {
      const k0 = 2 * Math.PI / VM.lam0, kn = k0 * VM.n, c = ROUGE_LASER;
      const yv = (x: number) => VM.y1 + VM.amp * Math.sin(k0 * (x - VM.x0));
      const ym = (x: number) => VM.y2 + VM.amp * Math.sin(kn * (x - VM.xv) + k0 * (VM.xv - VM.x0));
      const yva = (x: number) => VM.y2 + VM.amp * Math.sin(k0 * (x - VM.x0));
      const xa = VM.x0 + VM.lam0 * 0.25, xb = VM.xv + (VM.lam0 / VM.n) * 0.25 + (VM.lam0 - ((VM.xv - VM.x0) % VM.lam0)) / VM.n;
      return `${t(VM.x0, VM.y1 - 70, 'référence : la radiation dans le vide sur toute la largeur', { taille: 16, couleur: GRIS })}
        ${trace(chemin(yv, VM.x0, VM.x1), c)}
        ${trace(chemin(yva, VM.x0, VM.xv), c)}${trace(chemin(ym, VM.xv, VM.x1), c)}
        ${coteH(xa, xa + VM.lam0, VM.y1 + VM.amp + 16, 'λ₀', BLANC, 22, 26)}
        ${coteH(xb, xb + VM.lam0 / VM.n, VM.y2 - VM.amp - 14, 'λ', CYAN, 22)}
        ${t(VM.x0, VM.y2 - 70, 'la même radiation qui entre dans le verre', { taille: 16, couleur: GRIS })}`;
    })() },
    { id: 'tableau', label: 'Ce qui change', delay: 1100, svgContent: `
      ${t(VM.x0, 438, 'ν : ne change pas', { taille: 22, couleur: VERT })}
      ${ligneFrac(VM.x0 + 230, 438, 'v = ', 'c', 'n', '< c', { taille: 22, couleur: JAUNE })}
      ${ligneFrac(VM.x0 + 430, 438, 'λ = ', 'λ₀', 'n', '< λ₀', { taille: 22, couleur: JAUNE })}
      ${ligneFrac(VM.x0 + 640, 438, 'n = ', 'c', 'v', '≥ 1', { taille: 22, couleur: JAUNE })}
      ${t(450, 500, '⚠ Piège : la fréquence (et la couleur) ne changent jamais d’un milieu à l’autre ; seules v et λ diminuent.', { taille: 18, couleur: ROSE, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'vide', x: 40, y: 80, width: 390, height: 320, label: 'Vide', description: 'λ₀ = c/ν, c = 3,00·10⁸ m/s.', color: JAUNE },
    { id: 'verre', x: 430, y: 80, width: 430, height: 320, label: 'Verre', description: 'La même fréquence, mais v = c/n et λ = λ₀/n : l’onde se resserre.', color: CYAN },
  ],
  highlights: [{ id: 'nu', cx: 160, cy: 430, radius: 70, label: 'ν identique' }],
};

/* ══ 5. La dispersion de la lumière blanche par un prisme ═══════════════════════════════════ */
const PR = { A: [430, 95] as [number, number], B: [300, 380] as [number, number], C: [560, 380] as [number, number] };
let ROUGE_Y = 0, VIOLET_Y = 0;
function rayonsPrisme(): string {
  // réfraction calculée (loi de la réfraction utilisée pour le dessin seulement, pas écrite) ; écart d'indice exagéré
  const [A, B, C] = [PR.A, PR.B, PR.C];
  const sub = (p: number[], q: number[]) => [p[0] - q[0], p[1] - q[1]], dot = (p: number[], q: number[]) => p[0] * q[0] + p[1] * q[1];
  const norm = (p: number[]) => { const l = Math.hypot(p[0], p[1]); return [p[0] / l, p[1] / l]; };
  const refr = (d: number[], nrm: number[], n1: number, n2: number) => {   // nrm du côté d'où vient la lumière
    const cosi = -dot(nrm, d), r = n1 / n2, k = 1 - r * r * (1 - cosi * cosi);
    if (k < 0) return null; const c2 = Math.sqrt(k); return norm([r * d[0] + (r * cosi - c2) * nrm[0], r * d[1] + (r * cosi - c2) * nrm[1]]);
  };
  const inter = (p: number[], d: number[], q1: number[], q2: number[]) => {
    const e = sub(q2, q1), den = d[0] * e[1] - d[1] * e[0]; const s = ((q1[0] - p[0]) * e[1] - (q1[1] - p[1]) * e[0]) / den; return [p[0] + s * d[0], p[1] + s * d[1]];
  };
  const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  const sortante = (p: number[], q: number[]) => { const e = norm(sub(q, p)); let nn = [e[1], -e[0]]; const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (dot(nn, sub(G, m)) > 0) nn = [-nn[0], -nn[1]]; return nn; };
  const nAB = sortante(A, B), nAC = sortante(A, C);
  const P0 = [60, 300], I = [365, 0];
  I[1] = A[1] + (B[1] - A[1]) * (I[0] - A[0]) / (B[0] - A[0]);
  const d0 = norm(sub(I, P0));
  let s = `<line x1="${P0[0]}" y1="${P0[1]}" x2="${I[0].toFixed(1)}" y2="${I[1].toFixed(1)}" stroke="rgba(255,255,255,.35)" stroke-width="10" stroke-linecap="round"/><line x1="${P0[0]}" y1="${P0[1]}" x2="${I[0].toFixed(1)}" y2="${I[1].toFixed(1)}" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>`;
  const fins: [number, number[]][] = [];
  for (let l = 400; l <= 780; l += 12) {
    const n = 1.5 + 0.22 * (780 - l) / 380;         // n augmente du rouge au violet (écart exagéré pour l'œil)
    const d1 = refr(d0, nAB, 1, n); if (!d1) continue;
    const J = inter(I, d1, A, C);
    const d2 = refr(d1, [-nAC[0], -nAC[1]], n, 1); if (!d2) continue;
    const xe = 770, sE = (xe - J[0]) / d2[0], E = [xe, J[1] + sE * d2[1]];
    const col = couleurDe(l, 0.85);
    s += `<line x1="${I[0].toFixed(1)}" y1="${I[1].toFixed(1)}" x2="${J[0].toFixed(1)}" y2="${J[1].toFixed(1)}" stroke="${couleurDe(l, 0.35)}" stroke-width="2"/>`;
    s += `<line x1="${J[0].toFixed(1)}" y1="${J[1].toFixed(1)}" x2="${E[0].toFixed(1)}" y2="${E[1].toFixed(1)}" stroke="${col}" stroke-width="2.6"/>`;
    fins.push([l, E]);
  }
  for (const [l, E] of fins) s += `<rect x="${E[0] - 1}" y="${(E[1] - 5).toFixed(1)}" width="14" height="11" fill="${couleurDe(l, 1)}"/>`;
  ROUGE_Y = fins[fins.length - 1][1][1]; VIOLET_Y = fins[0][1][1];
  return s;
}
export const PHYS_CH3_CROQUIS_PRISME_DISPERSION: ScientificSchema = {
  id: 'phys_ch3_croquis_prisme_dispersion',
  title: 'Croquis — Le prisme disperse la lumière blanche : le violet est le plus dévié',
  subject: 'physics',
  keywords: ['dispersion', 'prisme', 'lumière blanche', 'lumière polychromatique', 'milieu dispersif', 'violet le plus dévié', 'rouge le moins dévié', 'spectre', 'indice dépend de la fréquence', 'تبدد'],
  metadata: meta('La dispersion de la lumière blanche', ['Interpréter la dispersion : l’indice du verre dépend de la fréquence', 'Savoir que le violet est le plus dévié'],
    ['dessiner la dispersion par un prisme', 'expliquer pourquoi les couleurs se séparent'], ['Peindre le prisme', 'Le faisceau blanc entre', 'Les radiations sortent séparées', 'L’interprétation']),
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'prisme', label: 'Le prisme et la lumière blanche', delay: 0, svgContent: `${defs('c3p')}
      <defs><linearGradient id="c3p-verre" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="rgba(220,245,255,.5)"/><stop offset=".55" stop-color="rgba(140,200,220,.3)"/><stop offset="1" stop-color="rgba(90,150,180,.48)"/></linearGradient></defs>
      <g filter="url(#c3p-ombre)"><polygon points="${PR.A.join(',')} ${PR.B.join(',')} ${PR.C.join(',')}" fill="url(#c3p-verre)" stroke="rgba(230,250,255,.8)" stroke-width="2"/></g>
      <polygon points="${PR.A[0]},${PR.A[1] + 20} ${PR.A[0] - 30},${PR.B[1] - 12} ${PR.A[0] - 10},${PR.B[1] - 12}" fill="rgba(255,255,255,.14)"/>
      <rect x="770" y="80" width="14" height="380" rx="2" fill="url(#c3p-ecran)"/>
      ${t(430, 420, 'prisme en verre', { taille: 19, couleur: GRIS, ancre: 'middle' })}
      ${t(777, 70, 'écran', { taille: 18, couleur: GRIS, ancre: 'middle' })}
      ${t(40, 270, 'lumière blanche', { taille: 20 })}
      ${t(40, 345, '(polychromatique)', { taille: 18, couleur: GRIS })}` },
    { id: 'rayons', label: 'Les radiations séparées', delay: 600, svgContent: rayonsPrisme() },
    { id: 'legendes', label: 'Le plus et le moins dévié', delay: 1100, svgContent: `
      ${t(796, ROUGE_Y + 6, 'rouge', { taille: 19, couleur: couleurDe(650) })}
      ${t(796, VIOLET_Y + 6, 'violet', { taille: 19, couleur: VIOLET })}
      ${t(40, 400, 'rouge : le moins dévié', { taille: 20, couleur: couleurDe(650) })}
      ${t(40, 430, 'violet : le plus dévié', { taille: 20, couleur: VIOLET })}
      ${t(40, 40, 'La dispersion de la lumière blanche', { taille: 24, couleur: JAUNE })}
      ${t(40, 70, '(écart entre les couleurs exagéré)', { taille: 16, couleur: GRIS })}` },
    { id: 'interpretation', label: 'Interprétation', delay: 1600, svgContent: `
      ${cadre(30, 460, 840, 52, VERT, 2, 0.08)}
      ${t(450, 493, 'Le verre est dispersif : n dépend de ν ; n_violet > n_rouge, donc v_violet < v_rouge.', { taille: 20, couleur: VERT, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'blanche', x: 40, y: 240, width: 300, height: 110, label: 'Lumière blanche', description: 'Superposition de radiations de fréquences différentes.', color: BLANC },
    { id: 'prisme', x: 300, y: 95, width: 260, height: 290, label: 'Prisme', description: 'Chaque radiation a son indice : elle est déviée différemment.', color: CYAN },
    { id: 'spectre', x: 760, y: 150, width: 100, height: 300, label: 'Spectre', description: 'Du rouge (moins dévié) au violet (plus dévié).', color: VIOLET },
  ],
  highlights: [{ id: 'interpretation', cx: 450, cy: 486, radius: 50, label: 'n dépend de la fréquence' }],
};

/* ══ 6. Le spectre visible : 400 nm – 800 nm, λ₀ = c/ν ═════════════════════════════════════ */
const SP = { x0: 110, x1: 790, y: 150, h: 70 };
const xDe = (l: number) => SP.x0 + (SP.x1 - SP.x0) * (l - 400) / 400;
export const PHYS_CH3_CROQUIS_SPECTRE_VISIBLE: ScientificSchema = {
  id: 'phys_ch3_croquis_spectre_visible',
  title: 'Croquis — Le spectre visible : de 400 nm à 800 nm dans le vide, λ₀ = c/ν',
  subject: 'physics',
  keywords: ['spectre visible', 'longueur d’onde dans le vide', 'λ₀ = c/ν', 'fréquence', 'ultraviolet', 'infrarouge', 'lumière monochromatique', 'lumière polychromatique', 'radiation', 'couleur'],
  metadata: meta('Radiation, fréquence et spectre', ['Connaître les limites du visible (400 nm – 800 nm) et situer UV et IR', 'Relier λ₀ et ν par λ₀ = c/ν'],
    ['dessiner le spectre visible gradué', 'calculer la fréquence d’une radiation visible'], ['Le spectre peint', 'Les graduations en nm et les fréquences', 'UV et IR', 'λ₀ = c/ν et un exemple']),
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'spectre', label: 'Le spectre peint', delay: 0, svgContent: (() => {
      let stops = '';
      for (let l = 400; l <= 800; l += 10) stops += `<stop offset="${((l - 400) / 400).toFixed(3)}" stop-color="${couleurDe(l)}"/>`;
      let s = `<defs><linearGradient id="c3s-spectre" x1="0" y1="0" x2="1" y2="0">${stops}</linearGradient></defs>`;
      s += t(450, 50, 'Le spectre visible (longueurs d’onde dans le vide)', { taille: 24, couleur: JAUNE, ancre: 'middle' });
      s += `<rect x="${SP.x0}" y="${SP.y}" width="${SP.x1 - SP.x0}" height="${SP.h}" rx="4" fill="url(#c3s-spectre)"/>`;
      for (const l of [400, 500, 600, 700, 800]) s += ligne(xDe(l), SP.y + SP.h, xDe(l), SP.y + SP.h + 10, BLANC, 2) + t(xDe(l), SP.y + SP.h + 32, `${l}`, { taille: 19, ancre: 'middle' });
      s += t(SP.x1 + 26, SP.y + SP.h + 32, 'λ₀ (nm)', { taille: 18, couleur: GRIS });
      return s;
    })() },
    { id: 'uvir', label: 'UV et IR', delay: 500, svgContent: `
      ${t(SP.x0 - 12, SP.y + 44, 'UV', { taille: 24, couleur: VIOLET, ancre: 'end' })}
      ${t(SP.x1 + 12, SP.y + 44, 'IR', { taille: 24, couleur: '#f87171' })}
      ${t(SP.x0 - 12, SP.y - 14, 'ultraviolet : λ₀ < 400 nm', { taille: 17, couleur: VIOLET })}
      ${t(SP.x1 + 12, SP.y - 14, 'infrarouge : λ₀ > 800 nm', { taille: 17, couleur: '#f87171', ancre: 'end' })}
      ${t(xDe(420), 112, 'violet', { taille: 18, couleur: VIOLET, ancre: 'middle' })}
      ${t(xDe(470), 112, 'bleu', { taille: 18, couleur: couleurDe(470), ancre: 'middle' })}
      ${t(xDe(530), 112, 'vert', { taille: 18, couleur: couleurDe(530), ancre: 'middle' })}
      ${t(xDe(580), 112, 'jaune', { taille: 18, couleur: couleurDe(580), ancre: 'middle' })}
      ${t(xDe(610), 132, 'orange', { taille: 18, couleur: couleurDe(605), ancre: 'middle' })}
      ${t(xDe(700), 112, 'rouge', { taille: 18, couleur: couleurDe(660), ancre: 'middle' })}` },
    { id: 'frequences', label: 'Les fréquences', delay: 1000, svgContent: `
      ${t(xDe(400), 290, 'ν = 7,5·10¹⁴ Hz', { taille: 18, couleur: CYAN, ancre: 'start' })}
      ${t(xDe(800), 290, 'ν = 3,75·10¹⁴ Hz', { taille: 18, couleur: CYAN, ancre: 'end' })}
      ${fleche(xDe(560), 284, xDe(470), 284, CYAN, 2, 9)}${t(xDe(565), 290, 'ν augmente', { taille: 18, couleur: CYAN })}` },
    { id: 'relation', label: 'λ₀ = c/ν et un exemple', delay: 1500, svgContent: `
      ${cadre(60, 320, 380, 120, JAUNE, 2, 0.06)}
      ${ligneFrac(90, 375, 'λ₀ = ', 'c', 'ν', '', { taille: 30, couleur: JAUNE })}
      ${t(90, 420, 'c = 3,00·10⁸ m/s ; λ₀ en m ; ν en Hz', { taille: 17 })}
      ${t(480, 350, 'Exemple : laser rouge, λ₀ = 650 nm', { taille: 19 })}
      ${ligneFrac(480, 398, 'ν = ', 'c', 'λ₀', '= 4,6·10¹⁴ Hz', { taille: 22, couleur: VERT })}
      ${t(60, 478, 'monochromatique : une seule radiation (laser) ; polychromatique : plusieurs (lumière blanche)', { taille: 18, couleur: BLANC })}
      ${t(60, 506, '⚠ 400 nm – 800 nm : c’est dans le VIDE ; une radiation est caractérisée par sa fréquence ν.', { taille: 18, couleur: ROSE })}` },
  ],
  annotations: [
    { id: 'visible', x: SP.x0, y: SP.y, width: SP.x1 - SP.x0, height: SP.h, label: 'Visible', description: '400 nm (violet) à 800 nm (rouge), dans le vide.', color: JAUNE },
    { id: 'relation', x: 60, y: 320, width: 380, height: 120, label: 'λ₀ = c/ν', description: 'Longueur d’onde dans le vide d’une radiation de fréquence ν.', color: JAUNE },
  ],
  highlights: [{ id: 'limites', cx: 450, cy: 185, radius: 340, label: '400 nm – 800 nm' }],
};
