/**
 * Croquis et schémas de la banque du tuteur pour le cours « phys_ch2_ondes_periodiques » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Valeurs : celles du cours (corde λ = 0,50 m, T = 0,50 s, v = 1 m/s ; cuve λ = 1,5 cm à 20 Hz, 1,1 cm à 30 Hz ;
 * air 34 cm à 1 000 Hz, 17 cm à 2 000 Hz ; ultrasons N = 40 kHz, λ = 8,5 mm, T = 25 µs = 5 div × 5 µs/div).
 * Toutes les sinusoïdes sont CALCULÉES (fonction échantillonnée), jamais dessinées à main levée.
 * Couleurs : titres jaunes, résultats verts, pièges roses ; corde peinte (lexique « corde ») ; film d'un point en rouge,
 * voie 1 cyan / voie 2 orange (lexique « oscilloscope ») ; en phase vert, opposition orange (comme methode-phase.html).
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT } from '../pencilPalette';

const COURS = 'phys_ch2_ondes_periodiques';
const CHAPITRE = 'Ondes mécaniques progressives périodiques';
const JAUNE = '#facc15', VERT = '#4ade80', ROSE = '#f472b6', CYAN = '#22d3ee', ORANGE = '#fb923c', ROUGE = '#f87171';
const VIOLET = '#c4b5fd', BLANC = P.ink, GRIS = P.muted;

type O = { taille?: number; couleur?: string; ancre?: 'start' | 'middle' | 'end'; gras?: boolean };
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Texte à la craie ; « y_M » → indice (tspan plus petit et plus bas). */
function t(x: number, y: number, s: string, o: O = {}): string {
  const corps = esc(s).replace(/_([A-Za-z0-9]+)/g, '<tspan baseline-shift="sub" font-size="66%">$1</tspan>');
  return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${o.taille ?? 20}" fill="${o.couleur ?? BLANC}" text-anchor="${o.ancre ?? 'start'}"${o.gras ? ' font-weight="700"' : ''} font-family="${FONT}">${corps}</text>`;
}
/** Largeur approchée d'un texte (police du croquis). */
const larg = (s: string, k: number) => s.replace(/_/g, '').length * k * 0.5;
/** Une vraie fraction (numérateur, trait, dénominateur) commençant en x ; renvoie [svg, largeur]. */
function frac(x: number, y: number, num: string, den: string, o: O = {}): [string, number] {
  const k = (o.taille ?? 20) * 0.85, w = Math.max(larg(num, k), larg(den, k)) + 12, c = o.couleur ?? BLANC, cx = x + w / 2;
  return [`${t(cx, y - k * 0.55, num, { ...o, taille: k, ancre: 'middle' })}<line x1="${x.toFixed(1)}" y1="${(y - k * 0.3).toFixed(1)}" x2="${(x + w).toFixed(1)}" y2="${(y - k * 0.3).toFixed(1)}" stroke="${c}" stroke-width="2"/>${t(cx, y + k * 0.78, den, { ...o, taille: k, ancre: 'middle' })}`, w];
}
/** « avant [num/dén] après » : la fraction commence en xf, « avant » finit juste avant (ancré à droite), « après » la suit.
 *  Ancrer sur la fraction évite d'estimer la largeur d'une phrase (la police du croquis varie d'un poste à l'autre). */
function ligneFrac(xf: number, y: number, avant: string, num: string, den: string, apres = '', o: O = {}): string {
  const [f, w] = frac(xf, y, num, den, o);
  return (avant ? t(xf - 6, y, avant, { ...o, ancre: 'end' }) : '') + f + (apres ? t(xf + w + 8, y, apres, { ...o, ancre: 'start' }) : '');
}
const ligne = (x1: number, y1: number, x2: number, y2: number, c: string = BLANC, l = 2.5, pointille = '') =>
  `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${l}" stroke-linecap="round"${pointille ? ` stroke-dasharray="${pointille}"` : ''}/>`;
/** Flèche de craie (tête dessinée, pas de marqueur : la couleur suit le trait). */
function fleche(x1: number, y1: number, x2: number, y2: number, c: string = BLANC, l = 2.5, tete = 11): string {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (s: number) => `${(x2 - tete * Math.cos(a + s)).toFixed(1)},${(y2 - tete * Math.sin(a + s)).toFixed(1)}`;
  return ligne(x1, y1, x2, y2, c, l) + `<polyline points="${p(-0.45)} ${x2.toFixed(1)},${y2.toFixed(1)} ${p(0.45)}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
/** Cote ↔ entre deux points d'une même horizontale, avec son texte au-dessus. */
function cote(x1: number, x2: number, y: number, texte: string, c: string, k = 20): string {
  return fleche((x1 + x2) / 2, y, x1, y, c, 2.2, 9) + fleche((x1 + x2) / 2, y, x2, y, c, 2.2, 9) + (texte ? t((x1 + x2) / 2, y - 8, texte, { taille: k, couleur: c, ancre: 'middle' }) : '');
}
const cadre = (x: number, y: number, w: number, h: number, c: string, l = 2.2, fond = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fond ? c : 'none'}"${fond ? ` fill-opacity="${fond}"` : ''} stroke="${c}" stroke-width="${l}"/>`;
/** Chemin SVG d'une fonction échantillonnée : x de x0 à x1, n pas. */
function chemin(f: (x: number) => number, x0: number, x1: number, n = 240): string {
  let d = '';
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${f(x).toFixed(1)} `; }
  return d.trim();
}
/** Corde de chanvre peinte (comme Lexique.physique.ondes.corde) : ombre portée, cordon brun, reflet clair. */
function corde(d: string): string {
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${d}" transform="translate(2,6)" stroke="rgba(0,0,0,.35)" stroke-width="9"/>
    <path d="${d}" transform="translate(0,1)" stroke="#6b4521" stroke-width="7"/>
    <path d="${d}" stroke="#c99a5b" stroke-width="5"/>
    <path d="${d}" stroke="rgba(92,58,26,.55)" stroke-width="3" stroke-dasharray="2 4"/>
    <path d="${d}" transform="translate(0,-2)" stroke="rgba(255,238,205,.78)" stroke-width="1.3"/></g>`;
}
/** Trace lumineuse (écran d'oscilloscope, film d'un point) : halo de la couleur et cœur clair. */
function trace(d: string, c: string, w = 3.2): string {
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w * 2.6}" stroke-opacity=".18" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="${w * 0.35}" stroke-linecap="round"/>`;
}
/** Perle (sphère ombrée) : un point du milieu. */
function perle(x: number, y: number, r: number, id: string, c0: string, c1: string, c2: string): string {
  return `<defs><radialGradient id="${id}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="${c0}"/><stop offset=".45" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
    <ellipse cx="${x + 2}" cy="${y + 5}" rx="${r}" ry="${r * 0.7}" fill="rgba(0,0,0,.3)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>
    <ellipse cx="${x - r * 0.38}" cy="${y - r * 0.42}" rx="${r * 0.22}" ry="${r * 0.14}" fill="rgba(255,255,255,.7)"/>`;
}
const PERLE = {
  rouge: ['#ffd5cc', '#ef4444', '#7f1d1d'], vert: ['#dcfce7', '#22c55e', '#14532d'], orange: ['#ffe2c2', '#f97316', '#7c2d12'],
} as const;
/** Écran d'oscilloscope peint (boîtier gris, écran vert sombre, grille nx × ny). */
function oscillo(id: string, x: number, y: number, w: number, h: number, nx: number, ny: number): string {
  let g = '';
  for (let i = 1; i < nx; i++) g += ligne(x + i * w / nx, y, x + i * w / nx, y + h, 'rgba(134,239,172,.22)', 1);
  for (let j = 1; j < ny; j++) g += ligne(x, y + j * h / ny, x + w, y + j * h / ny, 'rgba(134,239,172,.22)', 1);
  return `<defs><linearGradient id="${id}-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7480"/><stop offset=".5" stop-color="#3b434c"/><stop offset="1" stop-color="#22282e"/></linearGradient>
    <radialGradient id="${id}-e" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#12382a"/><stop offset="1" stop-color="#06180f"/></radialGradient></defs>
    <rect x="${x - 9 + 5}" y="${y - 9 + 7}" width="${w + 18}" height="${h + 18}" rx="10" fill="rgba(0,0,0,.35)"/>
    <rect x="${x - 9}" y="${y - 9}" width="${w + 18}" height="${h + 18}" rx="10" fill="url(#${id}-b)" stroke="rgba(255,255,255,.18)"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="url(#${id}-e)"/>${g}`;
}
/** Eau de la cuve vue de dessus (dégradé du bassin, clippé au rectangle). */
function eau(id: string, x: number, y: number, w: number, h: number): string {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f6f86"/><stop offset=".55" stop-color="#14526a"/><stop offset="1" stop-color="#0c3a4c"/></linearGradient>
    <clipPath id="${id}-c"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/></clipPath></defs>
    <rect x="${x + 4}" y="${y + 6}" width="${w}" height="${h}" rx="10" fill="rgba(0,0,0,.35)"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="url(#${id})" stroke="#9fd6e4" stroke-opacity=".45" stroke-width="2"/>`;
}
/** Une crête de ride : trait clair, côté éclairé, et son ombre (eau vue de dessus). */
const ride = (d: string, alpha = 1) =>
  `<path d="${d}" fill="none" stroke="rgba(4,30,40,${0.55 * alpha})" stroke-width="7" transform="translate(3,0)"/><path d="${d}" fill="none" stroke="rgba(190,240,250,${0.85 * alpha})" stroke-width="3.2"/>`;
const meta = (lesson: string, objectifs: string[], intents: string[], etapes: string[]) => ({
  courseId: COURS, chapter: CHAPITRE, lesson, visualStyle: 'pencil' as const, resourceRole: 'teacher_sketch' as const,
  paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed' as const,
  learningObjectives: objectifs, llmIntents: intents, drawingSteps: etapes,
});

/* ───────────────────── 1. Double périodicité : la photo donne λ, le film donne T ───────────────────── */
const DP = { y0: 235, A: 62, px: 116 };
const dpPhoto = (x: number) => DP.y0 - DP.A * Math.sin(2 * Math.PI * (x - 60) / DP.px);
const dpFilm = (x: number) => DP.y0 - DP.A * Math.sin(2 * Math.PI * (x - 492) / DP.px);

export const PHYS_CH2_DOUBLE_PERIODICITE: ScientificSchema = {
  id: 'phys_ch2_double_periodicite',
  title: 'Double périodicité — la photo donne λ, le film d’un point donne T',
  subject: 'physics',
  keywords: ['double périodicité', 'longueur d’onde', 'période', 'lambda', 'aspect de la corde', 'élongation d’un point', 'y en fonction de x', 'y en fonction de t', 'T ou lambda', 'périodicité spatiale', 'périodicité temporelle'],
  metadata: meta('Double périodicité', ['Distinguer l’aspect du milieu (λ) et l’élongation d’un point au cours du temps (T)', 'Relier les deux : λ = v·T'],
    ['montrer la différence entre T et λ', 'dessiner la photo de la corde et le film d’un point côte à côte'],
    ['Tracer la photo y(x) et coter λ entre deux crêtes', 'Tracer le film y_M(t) et coter T', 'Écrire la règle : unité de l’axe', 'Relier λ = v·T']),
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'photo', label: 'Photo de la corde', delay: 0, svgContent: `
      ${t(235, 46, 'Photo à un instant t', { taille: 25, couleur: JAUNE, ancre: 'middle' })}
      ${t(235, 76, 'aspect de la corde : y en fonction de x', { taille: 19, ancre: 'middle' })}
      ${fleche(60, DP.y0, 425, DP.y0, GRIS, 2)}${fleche(60, 320, 60, 110, GRIS, 2)}
      ${t(70, 118, 'y', { taille: 20, couleur: GRIS })}${t(428, DP.y0 - 14, 'x (m)', { taille: 21, couleur: CYAN, ancre: 'end' })}
      ${corde(chemin(dpPhoto, 60, 408))}` },
    { id: 'film', label: 'Film du point M', delay: 600, svgContent: `
      ${t(670, 46, 'Film d’un point M', { taille: 25, couleur: JAUNE, ancre: 'middle' })}
      ${t(670, 76, 'élongation : y_M en fonction de t', { taille: 19, ancre: 'middle' })}
      ${fleche(492, DP.y0, 860, DP.y0, GRIS, 2)}${fleche(492, 320, 492, 110, GRIS, 2)}
      ${t(502, 118, 'y_M', { taille: 20, couleur: GRIS })}${t(862, DP.y0 - 14, 't (s)', { taille: 21, couleur: VIOLET, ancre: 'end' })}
      ${trace(chemin(dpFilm, 492, 840), ROUGE)}` },
    { id: 'cotes', label: 'λ et T', delay: 1200, svgContent: `
      ${ligne(89, 173, 89, 140, CYAN, 1.6, '5 5')}${ligne(205, 173, 205, 140, CYAN, 1.6, '5 5')}${cote(89, 205, 146, 'λ', CYAN, 24)}
      ${ligne(521, 173, 521, 140, VIOLET, 1.6, '5 5')}${ligne(637, 173, 637, 140, VIOLET, 1.6, '5 5')}${cote(521, 637, 146, 'T', VIOLET, 24)}
      ${t(235, 334, 'λ = 0,50 m : une distance', { taille: 21, couleur: CYAN, ancre: 'middle' })}
      ${t(670, 334, 'T = 0,50 s : une durée', { taille: 21, couleur: VIOLET, ancre: 'middle' })}` },
    { id: 'regle', label: 'La règle', delay: 1800, svgContent: `
      ${cadre(40, 358, 820, 152, JAUNE, 2, 0.06)}
      ${t(450, 394, 'Même forme, axes différents : lis d’abord l’unité de l’axe', { taille: 22, couleur: JAUNE, ancre: 'middle' })}
      ${t(450, 430, 'axe en mètres → λ (périodicité spatiale)   ·   axe en secondes → T (périodicité temporelle)', { taille: 18, ancre: 'middle' })}
      ${t(450, 466, 'λ = v·T : pendant une période T, l’onde avance de λ', { taille: 22, couleur: VERT, ancre: 'middle' })}
      ${t(450, 492, '⚠ Une crête-à-crête sur un graphe y(t) n’est jamais λ', { taille: 18, couleur: ROSE, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'lambda', x: 60, y: 110, width: 370, height: 230, label: 'λ sur la photo', description: 'Sur l’aspect du milieu (axe des x en mètres), la distance entre deux crêtes voisines est la longueur d’onde λ.', color: CYAN },
    { id: 'periode', x: 490, y: 110, width: 370, height: 230, label: 'T sur le film', description: 'Sur l’élongation d’un point au cours du temps (axe en secondes), la durée entre deux maximums voisins est la période T.', color: VIOLET },
  ],
  highlights: [{ id: 'regle', cx: 450, cy: 430, radius: 120, label: 'Lis l’unité de l’axe' }],
};

/* ───────────────────── 2. En phase, en opposition de phase ───────────────────── */
const PH = { y0: 200, A: 62, px: 240, xM: 110 };
// onde vers la droite, y = A sin(ωt − k(x − xM)) : M passe par 0 en montant à l'instant de la photo
const phY = (x: number) => PH.y0 - PH.A * Math.sin(-2 * Math.PI * (x - PH.xM) / PH.px);
const PH_P = PH.xM + PH.px, PH_Q = PH.xM + PH.px / 2;

export const PHYS_CH2_PHASE_OPPOSITION: ScientificSchema = {
  id: 'phys_ch2_phase_opposition',
  title: 'Deux points d’une corde : en phase (d = k·λ) ou en opposition de phase (d = (2k+1)·λ/2)',
  subject: 'physics',
  keywords: ['en phase', 'opposition de phase', 'état vibratoire', 'deux points', 'd sur lambda', 'd = k lambda', 'demi longueur d’onde', 'comparer deux points', 'vibrent ensemble', 'à contretemps'],
  metadata: meta('Comparer l’état vibratoire de deux points', ['Reconnaître deux points en phase ou en opposition de phase', 'Utiliser d/λ pour conclure'],
    ['montrer deux points en phase et deux points en opposition', 'expliquer la méthode d sur lambda'],
    ['Peindre la corde à un instant', 'Placer M, P à λ et Q à λ/2', 'Flèches : sens du mouvement', 'Coter d, écrire les deux conditions', 'Méthode d/λ']),
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'corde', label: 'La corde', delay: 0, svgContent: `
      ${t(450, 40, 'Une corde à un instant : trois points', { taille: 25, couleur: JAUNE, ancre: 'middle' })}
      ${ligne(60, PH.y0, 840, PH.y0, 'rgba(226,232,240,.25)', 1.5, '6 6')}
      ${corde(chemin(phY, 60, 830))}
      ${fleche(690, 76, 820, 76, BLANC, 2.2)}${t(690, 66, 'propagation', { taille: 18, couleur: GRIS })}` },
    { id: 'points', label: 'M, P, Q et leur mouvement', delay: 600, svgContent: `
      ${perle(PH.xM, PH.y0, 9, 'ph-m', ...PERLE.rouge)}${perle(PH_P, PH.y0, 9, 'ph-p', ...PERLE.vert)}${perle(PH_Q, PH.y0, 9, 'ph-q', ...PERLE.orange)}
      ${fleche(PH.xM + 20, PH.y0 + 8, PH.xM + 20, PH.y0 - 34, ROUGE, 2.6)}${t(PH.xM - 30, PH.y0 - 14, 'M', { taille: 24, couleur: ROUGE })}
      ${fleche(PH_P + 20, PH.y0 + 8, PH_P + 20, PH.y0 - 34, VERT, 2.6)}${t(PH_P - 30, PH.y0 - 14, 'P', { taille: 24, couleur: VERT })}
      ${fleche(PH_Q + 20, PH.y0 - 8, PH_Q + 20, PH.y0 + 34, ORANGE, 2.6)}${t(PH_Q - 30, PH.y0 + 30, 'Q', { taille: 24, couleur: ORANGE })}
      ${t(PH_P + 40, 108, 'M et P montent ensemble', { taille: 18, couleur: VERT })}
      ${t(PH_Q - 60, PH.y0 + 94, 'Q descend quand M monte', { taille: 18, couleur: ORANGE })}` },
    { id: 'cotes', label: 'Les distances', delay: 1200, svgContent: `
      ${ligne(PH.xM, 214, PH.xM, 318, GRIS, 1.4, '4 5')}${ligne(PH_Q, 300, PH_Q, 318, GRIS, 1.4, '4 5')}${ligne(PH_P, 214, PH_P, 362, GRIS, 1.4, '4 5')}
      ${cote(PH.xM, PH_Q, 314, '', ORANGE)}${ligneFrac(PH_Q + 52, 324, 'd =', 'λ', '2', '', { taille: 20, couleur: ORANGE })}
      ${cote(PH.xM, PH_P, 356, 'd = λ', VERT, 20)}` },
    { id: 'regles', label: 'Les deux conditions', delay: 1800, svgContent: `
      ${cadre(470, 280, 400, 108, BLANC, 1.8, 0.05)}
      ${t(490, 316, 'En phase : d = k·λ', { taille: 22, couleur: VERT })}
      ${ligneFrac(790, 364, 'Opposition : d = (2k + 1)·', 'λ', '2', '', { taille: 22, couleur: ORANGE })}
      ${cadre(40, 398, 830, 116, JAUNE, 2, 0.06)}
      ${ligneFrac(250, 432, 'Méthode : calcule', 'd', 'λ', '', { taille: 21, couleur: JAUNE })}
      ${t(60, 468, 'entier → en phase ; entier + ½ → opposition ; sinon ni l’un ni l’autre', { taille: 19 })}
      ${t(455, 500, '⚠ d et λ dans la même unité avant de diviser', { taille: 19, couleur: ROSE, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'phase', x: PH.xM - 20, y: 120, width: PH.px + 40, height: 250, label: 'En phase', description: 'M et P sont séparés de λ : ils ont à chaque instant la même élongation et le même sens de mouvement.', color: VERT },
    { id: 'opposition', x: PH.xM - 20, y: 150, width: PH.px / 2 + 40, height: 180, label: 'Opposition de phase', description: 'M et Q sont séparés de λ/2 : quand l’un monte, l’autre descend, leurs élongations sont opposées.', color: ORANGE },
  ],
  highlights: [{ id: 'methode', cx: 455, cy: 450, radius: 110, label: 'Calcule d/λ' }],
};

/* ───────────────────── 3. Deux récepteurs d'ultrasons : mesurer λ ───────────────────── */
const RC = { x0: 64, y0: 166, w: 210, h: 120, nx: 10, ny: 6 };
function ecranRecepteurs(id: string, x: number, retard: number, titre: string, couleur: string): string {
  const dx = RC.w / RC.nx, yc = RC.y0 + RC.h / 2, A = RC.h * 0.3, Tdiv = 5;   // T = 5 divisions
  const v1 = (u: number) => yc - A * Math.sin(2 * Math.PI * (u - x) / (Tdiv * dx));
  const v2 = (u: number) => yc - A * 0.82 * Math.sin(2 * Math.PI * ((u - x) / (Tdiv * dx) - retard));
  return `${oscillo(id, x, RC.y0, RC.w, RC.h, RC.nx, RC.ny)}${trace(chemin(v1, x + 2, x + RC.w - 2, 160), CYAN, 2.6)}${trace(chemin(v2, x + 2, x + RC.w - 2, 160), ORANGE, 2.6)}
    ${titre.includes('λ/2') ? ligneFrac(x + 62, RC.y0 + RC.h + 42, 'd =', 'λ', '2', ': opposition', { taille: 19, couleur }) : t(x + RC.w / 2, RC.y0 + RC.h + 40, titre, { taille: 19, couleur, ancre: 'middle' })}`;
}
function boitier(x: number, y: number, nom: string, c: string, grand = false): string {
  const w = grand ? 46 : 30, h = grand ? 38 : 30;
  return `<rect x="${x - w / 2 + 3}" y="${y - h / 2 + 5}" width="${w}" height="${h}" rx="5" fill="rgba(0,0,0,.35)"/>
    <rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="5" fill="#3b434c" stroke="#9ca3af" stroke-width="1.5"/>
    <circle cx="${grand ? x + w / 2 - 6 : x}" cy="${y}" r="${grand ? 10 : 9}" fill="#111827" stroke="${c}" stroke-width="3"/>
    ${t(x, y - h / 2 - 10, nom, { taille: 20, couleur: c, ancre: 'middle' })}`;
}

export const PHYS_CH2_RECEPTEURS_LAMBDA: ScientificSchema = {
  id: 'phys_ch2_recepteurs_lambda',
  title: 'Deux récepteurs d’ultrasons : reculer R₂ jusqu’au retour en phase pour mesurer λ',
  subject: 'physics',
  keywords: ['deux récepteurs', 'ultrasons', 'émetteur', 'oscilloscope', 'courbes en phase', 'mesurer lambda', 'retour en phase', 'n-ième fois en phase', 'd = n lambda', '40 kHz', 'célérité des ultrasons'],
  metadata: meta('Exploiter un montage à deux récepteurs', ['Relier le déplacement de R₂ entre deux retours en phase à λ', 'Lire T sur l’écran puis calculer v = λ/T'],
    ['dessiner le montage émetteur et deux récepteurs', 'expliquer pourquoi le premier retour en phase donne lambda'],
    ['Dessiner E, R₁ fixe, R₂ mobile', 'Trois écrans : en phase, opposition, de nouveau en phase', 'Écrire d = n·λ', 'Calculer v']),
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'montage', label: 'Le montage', delay: 0, svgContent: `
      ${t(450, 36, 'R₁ fixe, on recule R₂ : on regarde l’écran', { taille: 24, couleur: JAUNE, ancre: 'middle' })}
      ${ligne(110, 104, 840, 104, GRIS, 3)}
      ${boitier(110, 84, 'E : 40 kHz', BLANC, true)}${boitier(330, 84, 'R₁', CYAN)}${boitier(480, 84, 'R₂', ORANGE)}
      ${fleche(500, 120, 600, 120, ORANGE, 2.4)}${t(610, 126, 'R₂ recule de d', { taille: 19, couleur: ORANGE })}
` },
    { id: 'ecrans', label: 'Trois écrans', delay: 600, svgContent: `
      ${ecranRecepteurs('rc1', 64, 0, 'd = 0 : en phase', VERT)}
      ${ecranRecepteurs('rc2', 345, 0.5, 'd = λ/2 : opposition', ORANGE)}
      ${ecranRecepteurs('rc3', 626, 1, 'd = λ : de nouveau en phase', VERT)}
      ${t(64, RC.y0 - 18, 'voie 1 : R₁ (cyan) · voie 2 : R₂ (orange) · 5 µs/div', { taille: 17, couleur: GRIS })}` },
    { id: 'conclusion', label: 'La mesure', delay: 1300, svgContent: `
      ${cadre(40, 372, 830, 134, JAUNE, 2, 0.06)}
      ${t(60, 406, 'Deux retours en phase successifs : R₂ a reculé de λ', { taille: 21, couleur: JAUNE })}
      ${t(60, 442, 'n-ième retour en phase : d = n·λ   (λ = 8,5 mm)', { taille: 21 })}
      ${t(60, 484, 'T = 5 div × 5 µs = 25 µs', { taille: 21 })}${ligneFrac(440, 484, '→  v =', 'λ', 'T', '= 340 m/s', { taille: 22, couleur: VERT })}
      ${t(690, 484, '⚠ λ en m, T en s', { taille: 19, couleur: ROSE })}` },
  ],
  annotations: [
    { id: 'retour', x: 620, y: 140, width: 230, height: 190, label: 'Retour en phase', description: 'Quand les deux courbes coïncident de nouveau, R₂ a reculé d’une longueur d’onde : d = λ (et d = n·λ au n-ième retour).', color: VERT },
  ],
  highlights: [{ id: 'mesure', cx: 455, cy: 440, radius: 120, label: 'd = n·λ puis v = λ/T' }],
};

/* ───────────────────── 4. Diffraction : a comparée à λ ───────────────────── */
function cuveFente(id: string, x0: number, large: boolean): string {
  const y0 = 92, w = 390, h = 248, xp = x0 + 150, yc = y0 + h / 2, lam = 30, a = large ? 120 : 22;
  let s = eau(id, x0, y0, w, h) + `<g clip-path="url(#${id}-c)">`;
  for (let x = x0 + 18; x < xp - 6; x += lam) s += ride(`M${x} ${y0 + 4} L${x} ${y0 + h - 4}`);
  if (large) {
    // onde diaphragmée : la partie qui passe garde ses crêtes droites, bords à peine arrondis
    for (let k = 1; k * lam < w - 160; k++) {
      const xr = xp + k * lam - 12, r = 10 + k * 3;
      s += ride(`M${xr - r * 0.6} ${yc - a / 2 - r} Q${xr} ${yc - a / 2 - r * 0.2} ${xr} ${yc - a / 2 + 4} L${xr} ${yc + a / 2 - 4} Q${xr} ${yc + a / 2 + r * 0.2} ${xr - r * 0.6} ${yc + a / 2 + r}`, 1 - k * 0.06);
    }
  } else {
    for (let k = 1; k * lam < w - 150; k++) {
      const r = k * lam - 8;
      s += ride(`M${xp + 4} ${yc - r} A${r} ${r} 0 0 1 ${xp + 4} ${yc + r}`, 1 - k * 0.07);
    }
  }
  s += `</g><rect x="${xp - 5}" y="${y0}" width="10" height="${(h - a) / 2}" fill="#9ca3af" stroke="#e5e7eb" stroke-width="1"/>
    <rect x="${xp - 5}" y="${yc + a / 2}" width="10" height="${(h - a) / 2}" fill="#9ca3af" stroke="#e5e7eb" stroke-width="1"/>`;
  s += fleche(xp - 18, yc, xp - 18, yc - a / 2 + 2, JAUNE, 2) + fleche(xp - 18, yc, xp - 18, yc + a / 2 - 2, JAUNE, 2) + t(xp - 30, yc + 7, 'a', { taille: 22, couleur: JAUNE, ancre: 'end' });
  s += cote(x0 + 18 + lam, x0 + 18 + 2 * lam, y0 + h - 22, 'λ', CYAN, 20);
  return s;
}

export const PHYS_CH2_DIFFRACTION: ScientificSchema = {
  id: 'phys_ch2_diffraction',
  title: 'Diffraction par une ouverture : a comparée à λ, ce qui change et ce qui ne change pas',
  subject: 'physics',
  keywords: ['diffraction', 'ouverture', 'fente', 'largeur a', 'a et lambda', 'onde diffractée', 'onde diaphragmée', 'arcs de cercle', 'même fréquence', 'même longueur d’onde', 'même célérité', 'cuve à ondes'],
  metadata: meta('Diffraction', ['Reconnaître la diffraction quand a est voisine de λ ou plus petite', 'Savoir que N, λ et v ne changent pas (même milieu)'],
    ['comparer une ouverture large et une ouverture étroite', 'dessiner l’onde diffractée'],
    ['Deux cuves vues de dessus', 'Large : onde diaphragmée', 'Étroite : arcs de cercle centrés sur l’ouverture', 'Écrire la condition et les invariants']),
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'cuves', label: 'Deux ouvertures', delay: 0, svgContent: `
      ${t(232, 40, 'a grande devant λ', { taille: 24, couleur: JAUNE, ancre: 'middle' })}${t(232, 72, 'onde diaphragmée', { taille: 20, ancre: 'middle' })}
      ${t(668, 40, 'a voisine de λ ou plus petite', { taille: 24, couleur: JAUNE, ancre: 'middle' })}${t(668, 72, 'diffraction : arcs centrés sur l’ouverture', { taille: 20, ancre: 'middle' })}
      ${cuveFente('df1', 37, true)}${cuveFente('df2', 473, false)}` },
    { id: 'invariants', label: 'Ce qui ne change pas', delay: 900, svgContent: `
      ${cadre(40, 362, 830, 152, JAUNE, 2, 0.06)}
      ${t(60, 394, 'Condition : a ≤ λ ou a voisine de λ (même unité !)', { taille: 21, couleur: JAUNE })}
      ${t(60, 428, 'L’onde diffractée garde N, λ et v (même milieu) : seule la forme change', { taille: 21, couleur: VERT })}
      ${t(60, 462, 'Dessin : arcs de cercle centrés sur l’ouverture, séparés de λ', { taille: 20 })}
      ${t(60, 496, '⚠ λ ne change pas après l’ouverture : ne resserre pas les arcs', { taille: 19, couleur: ROSE })}` },
  ],
  annotations: [
    { id: 'large', x: 37, y: 92, width: 390, height: 250, label: 'Ouverture large', description: 'a grande devant λ : l’onde passe presque sans changer de forme (onde diaphragmée).', color: CYAN },
    { id: 'etroite', x: 473, y: 92, width: 390, height: 250, label: 'Ouverture étroite', description: 'a voisine de λ ou plus petite : l’ouverture devient une source d’ondes circulaires, de même λ.', color: VERT },
  ],
  highlights: [{ id: 'arcs', cx: 700, cy: 217, radius: 120, label: 'Onde diffractée' }],
};

/* ───────────────────── 5. Milieu dispersif ou non : v = λ·N pour deux fréquences ───────────────────── */
const DS = { gx: 610, gy: 300, gw: 240, gh: 190 };
function grapheDispersif(): string {
  const X = (N: number) => DS.gx + (N - 0) / 40 * DS.gw, Y = (v: number) => DS.gy - (v - 0.2) / 0.2 * DS.gh;
  let s = fleche(DS.gx, DS.gy, DS.gx + DS.gw + 20, DS.gy, GRIS, 2) + fleche(DS.gx, DS.gy, DS.gx, DS.gy - DS.gh - 20, GRIS, 2);
  s += t(DS.gx + DS.gw + 20, DS.gy - 12, 'N (Hz)', { taille: 18, couleur: GRIS, ancre: 'end' }) + t(DS.gx - 6, DS.gy - DS.gh - 26, 'v (m/s)', { taille: 18, couleur: GRIS });
  for (const N of [10, 20, 30]) s += ligne(X(N), DS.gy - 5, X(N), DS.gy + 5, GRIS, 1.6) + t(X(N), DS.gy + 26, String(N), { taille: 17, couleur: GRIS, ancre: 'middle' });
  for (const v of [0.2, 0.3, 0.4]) s += ligne(DS.gx - 5, Y(v), DS.gx + 5, Y(v), GRIS, 1.6) + t(DS.gx - 10, Y(v) + 6, String(v).replace('.', ','), { taille: 17, couleur: GRIS, ancre: 'end' });
  s += ligne(X(20), Y(0.30), X(30), Y(0.33), CYAN, 2, '6 5');
  s += perle(X(20), Y(0.30), 7, 'ds-a', '#e0fbff', '#22d3ee', '#155e75') + perle(X(30), Y(0.33), 7, 'ds-b', '#e0fbff', '#22d3ee', '#155e75');
  s += t(X(20) - 10, Y(0.30) + 30, '0,30', { taille: 18, couleur: CYAN, ancre: 'middle' }) + t(X(30) + 12, Y(0.33) - 14, '0,33', { taille: 18, couleur: CYAN, ancre: 'middle' });
  s += t(DS.gx + DS.gw / 2 + 10, DS.gy - DS.gh + 4, 'eau : v change avec N', { taille: 18, couleur: CYAN, ancre: 'middle' });
  return s;
}

export const PHYS_CH2_MILIEU_DISPERSIF: ScientificSchema = {
  id: 'phys_ch2_milieu_dispersif',
  title: 'Milieu dispersif ou non : calculer v = λ·N pour deux fréquences et comparer',
  subject: 'physics',
  keywords: ['milieu dispersif', 'dispersion', 'célérité dépend de la fréquence', 'v = lambda N', 'eau dispersive', 'air non dispersif', 'deux fréquences', 'comparer les célérités', 'cuve 20 Hz 30 Hz', 'son 1000 Hz 2000 Hz'],
  metadata: meta('Milieu dispersif', ['Définir un milieu dispersif', 'Conclure en comparant v pour deux fréquences'],
    ['montrer que l’eau est dispersive et l’air non', 'faire le tableau des célérités'],
    ['Tableau N, λ, v pour l’eau', 'Tableau pour l’air', 'Graphe v(N) de l’eau', 'Définition et conclusion']),
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'eau', label: 'Surface de l’eau', delay: 0, svgContent: `
      ${t(450, 36, 'v = λ·N pour deux fréquences, puis on compare', { taille: 24, couleur: JAUNE, ancre: 'middle' })}
      ${t(40, 82, 'Surface de l’eau (cuve)', { taille: 21, couleur: CYAN })}
      ${t(40, 116, '20 Hz : λ = 1,5 cm → v = 0,015 × 20 = 0,30 m/s', { taille: 18 })}
      ${t(40, 148, '30 Hz : λ = 1,1 cm → v = 0,011 × 30 = 0,33 m/s', { taille: 18 })}
      ${t(40, 182, 'v dépend de N : l’eau est dispersive', { taille: 20, couleur: VERT })}` },
    { id: 'air', label: 'Air', delay: 700, svgContent: `
      ${t(40, 232, 'Air (son)', { taille: 21, couleur: ORANGE })}
      ${t(40, 266, '1 000 Hz : λ = 34 cm → v = 340 m/s', { taille: 18 })}
      ${t(40, 298, '2 000 Hz : λ = 17 cm → v = 340 m/s', { taille: 18 })}
      ${t(40, 332, 'même v : l’air n’est pas dispersif', { taille: 20, couleur: VERT })}` },
    { id: 'graphe', label: 'Graphe v(N) de l’eau', delay: 1300, svgContent: grapheDispersif() },
    { id: 'definition', label: 'Définition', delay: 1800, svgContent: `
      ${cadre(40, 372, 830, 132, JAUNE, 2, 0.06)}
      ${t(60, 406, 'Milieu dispersif : la célérité de l’onde dépend de sa fréquence', { taille: 21, couleur: JAUNE })}
      ${t(60, 444, 'Méthode : calcule v pour deux fréquences (λ en m), puis compare', { taille: 20 })}
      ${t(60, 482, '⚠ λ qui change ne suffit pas : c’est v qu’il faut comparer', { taille: 20, couleur: ROSE })}` },
  ],
  annotations: [
    { id: 'eau', x: 30, y: 60, width: 470, height: 135, label: 'Eau', description: 'La célérité passe de 0,30 à 0,33 m/s quand N passe de 20 à 30 Hz : milieu dispersif.', color: CYAN },
    { id: 'air', x: 30, y: 210, width: 470, height: 135, label: 'Air', description: 'La célérité reste 340 m/s : λ est divisée par deux quand N double. Milieu non dispersif.', color: ORANGE },
  ],
  highlights: [{ id: 'def', cx: 450, cy: 420, radius: 110, label: 'v dépend de N ?' }],
};

/* ───────────────────── 6. Retard pour une onde périodique : y_M(t) = y_S(t − τ) ───────────────────── */
const RT = { x0: 110, x1: 580, px: 80, A: 40 };     // 1 s = 160 px ; T = 0,50 s = 80 px ; τ = 0,75 s = 120 px
const rtS = (y0: number) => (x: number) => (x < RT.x0 ? y0 : y0 - RT.A * Math.sin(2 * Math.PI * (x - RT.x0) / RT.px));
const rtM = (y0: number) => (x: number) => (x < RT.x0 + 120 ? y0 : y0 - RT.A * Math.sin(2 * Math.PI * (x - RT.x0 - 120) / RT.px));
function axesRetard(y0: number, nom: string, c: string): string {
  let s = fleche(RT.x0, y0, RT.x1 + 30, y0, GRIS, 2) + fleche(RT.x0, y0 + 52, RT.x0, y0 - 58, GRIS, 2);
  s += t(RT.x0 - 12, y0 + 7, nom, { taille: 21, couleur: c, ancre: 'end' }) + t(RT.x1 + 8, y0 + 30, 't (s)', { taille: 17, couleur: GRIS });
  return s;
}

export const PHYS_CH2_RETARD_PERIODIQUE: ScientificSchema = {
  id: 'phys_ch2_retard_periodique',
  title: 'Retard pour une onde périodique : y_M(t) = y_S(t − τ) avec τ = SM/v',
  subject: 'physics',
  keywords: ['retard', 'tau', 'y_M(t) = y_S(t − τ)', 'élongation de la source', 'point M reprend le mouvement de S', 'tau = SM sur v', 'courbe décalée', 'retard et période', 'tau = k T', 'onde périodique retard'],
  metadata: meta('Retard et onde périodique', ['Lire τ comme un décalage de la courbe de S', 'Écrire y_M(t) = y_S(t − τ) et τ = SM/v', 'Reconnaître τ = k·T (en phase)'],
    ['montrer que M refait ce que S a fait avec un retard', 'expliquer le signe moins dans y_S(t − τ)'],
    ['Tracer y_S(t)', 'Tracer y_M(t) : même courbe décalée de τ', 'Coter τ', 'Écrire les deux relations', 'Cas τ = k·T']),
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'source', label: 'La source', delay: 0, svgContent: `
      ${t(450, 34, 'M refait ce que S a fait, τ plus tard', { taille: 24, couleur: JAUNE, ancre: 'middle' })}
      ${axesRetard(120, 'y_S', BLANC)}${trace(chemin(rtS(120), RT.x0, RT.x1), BLANC, 2.8)}
      ${t(RT.x0 + 6, 186, 'S démarre à t = 0', { taille: 17, couleur: GRIS })}` },
    { id: 'point', label: 'Le point M', delay: 700, svgContent: `
      ${axesRetard(300, 'y_M', ROUGE)}${trace(chemin(rtM(300), RT.x0, RT.x1), ROUGE)}
      ${ligne(RT.x0 + 120, 300, RT.x0 + 120, 198, GRIS, 1.4, '5 6')}
      ${cote(RT.x0, RT.x0 + 120, 236, 'τ', VERT, 24)}
      ${t(RT.x0 + 126, 370, 'M démarre à t = τ', { taille: 17, couleur: GRIS })}` },
    { id: 'relations', label: 'Les relations', delay: 1300, svgContent: `
      ${cadre(630, 70, 262, 300, BLANC, 1.8, 0.05)}
      ${t(760, 110, 'y_M(t) = y_S(t − τ)', { taille: 23, couleur: JAUNE, ancre: 'middle' })}
      ${ligneFrac(740, 170, 'τ =', 'SM', 'v', '', { taille: 24, couleur: JAUNE })}
      ${t(648, 228, 'SM = 0,75 m', { taille: 18 })}${t(770, 228, 'v = 1 m/s', { taille: 18 })}
      ${t(648, 260, 'τ = 0,75 s = 1,5 T', { taille: 20, couleur: VERT })}
      ${t(648, 296, 'si τ = k·T : M et S', { taille: 18 })}${t(648, 322, 'vibrent en phase', { taille: 18 })}
      ${t(648, 352, 'ici 1,5 T : opposition', { taille: 18, couleur: ORANGE })}` },
    { id: 'piege', label: 'Le piège', delay: 1800, svgContent: `
      ${cadre(40, 400, 840, 104, ROSE, 2, 0.06)}
      ${t(60, 438, '⚠ Moins τ, pas plus : M vient APRÈS S.  τ en secondes.', { taille: 21, couleur: ROSE })}
      ${t(60, 478, 'Avant t = τ, M est au repos : y_M = 0 ; après, la même sinusoïde que S (T = 0,50 s).', { taille: 19 })}` },
  ],
  annotations: [
    { id: 'tau', x: RT.x0, y: 210, width: 130, height: 110, label: 'Le retard τ', description: 'La courbe de M est celle de S décalée de τ = SM/v vers la droite (vers les t plus grands).', color: VERT },
  ],
  highlights: [{ id: 'relation', cx: 760, cy: 140, radius: 90, label: 'y_M(t) = y_S(t − τ)' }],
};
