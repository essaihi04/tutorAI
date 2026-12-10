/**
 * Croquis et schémas de la banque du tuteur pour le cours « math_ch4_primitives » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Toutes les courbes sont CALCULÉES à partir de la fonction (échantillonnage dans `courbe`), jamais dessinées à la main ;
 * tangentes, extremums et zéros aussi. Fractions écrites en vraies fractions (`frac`, `ligne`). Charte : titres jaunes,
 * résultats verts, pièges roses ; rôles des maths (lexique) : courbe cyan, point jaune, tangente orange, + vert, − rouge.
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, BAC_PENCIL_PALETTE_ID, pencilDefs } from '../pencilPalette';

const COURS = 'math_ch4_primitives';
const CHAPITRE = 'Fonctions primitives';
/* Rôles du lexique maths (Lexique.maths.ROLES) traduits dans la palette crayon. */
const TITRE = P.control;      // titres jaunes
const RESULTAT = P.positive;  // résultats verts
const PIEGE = P.alert;        // pièges roses
const COURBE = '#22d3ee';     // courbe cyan
const POINT = '#fde047';      // point jaune
const TANGENTE = '#fb923c';   // tangente orange
const PLUS = '#4ade80';       // signe +, F croissante
const MOINS = '#f87171';      // signe −, F décroissante

/* ——— Petits outils de dessin ——— */
type Fn = (x: number) => number;
type Part = string | { n: string; d: string } | { c: string; t: string };
const CW = 0.5; // largeur moyenne d'un caractère (en fraction de la taille de police)
const largeur = (s: string, t: number) => [...s.replace(/\^\{([^}]*)\}/g, (_m, e) => e.slice(0, Math.ceil(e.length * 0.62)))].length * CW * t;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Texte SVG ; « ^{…} » s'écrit en exposant (plus petit, plus haut). */
function texte(x: number, y: number, s: string, t: number, couleur: string, o: { ancre?: 'start' | 'middle' | 'end'; gras?: boolean } = {}): string {
  const corps = esc(s).replace(/\^\{([^}]*)\}/g, (_m, e) => `<tspan dy="${(-t * 0.42).toFixed(1)}" font-size="${(t * 0.62).toFixed(1)}">${e}</tspan><tspan dy="${(t * 0.42).toFixed(1)}"> </tspan>`);
  return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${t}" fill="${couleur}" font-family="${FONT}"${o.ancre && o.ancre !== 'start' ? ` text-anchor="${o.ancre}"` : ''}${o.gras ? ' font-weight="700"' : ''}>${corps}</text>`;
}

/** Largeur d'une ligne composée de morceaux (texte, fraction {n, d}, texte coloré {c, t}). */
function largeurLigne(parts: Part[], t: number): number {
  return parts.reduce((w, p) => w + (typeof p === 'string' ? largeur(p, t) : 'n' in p ? Math.max(largeur(p.n, t * 0.8), largeur(p.d, t * 0.8)) + t * 0.35 : largeur(p.t, t)), 0);
}

/** Une ligne de formule : morceaux de texte et vraies fractions, ligne de base y. */
function ligne(x: number, y: number, parts: Part[], t: number, couleur: string, ancre: 'start' | 'middle' = 'start'): string {
  let px = ancre === 'middle' ? x - largeurLigne(parts, t) / 2 : x;
  let out = '';
  for (const p of parts) {
    if (typeof p === 'string') { out += texte(px, y, p, t, couleur); px += largeur(p, t); }
    else if ('n' in p) {
      const tf = t * 0.8, w = Math.max(largeur(p.n, tf), largeur(p.d, tf)) + t * 0.35, xc = px + w / 2, yb = y - t * 0.32;
      out += texte(xc, yb - tf * 0.25, p.n, tf, couleur, { ancre: 'middle' });
      out += `<line x1="${(px + t * 0.1).toFixed(1)}" y1="${yb.toFixed(1)}" x2="${(px + w - t * 0.1).toFixed(1)}" y2="${yb.toFixed(1)}" stroke="${couleur}" stroke-width="${Math.max(1.4, t * 0.08).toFixed(1)}" stroke-linecap="round"/>`;
      out += texte(xc, yb + tf * 0.95, p.d, tf, couleur, { ancre: 'middle' });
      px += w;
    } else { out += texte(px, y, p.t, t, p.c); px += largeur(p.t, t); }
  }
  return out;
}

interface Repere { x0: number; y0: number; w: number; h: number; xmin: number; xmax: number; ymin: number; ymax: number; X: Fn; Y: Fn }
function repere(o: Omit<Repere, 'X' | 'Y'>): Repere {
  return { ...o, X: (x) => o.x0 + (x - o.xmin) / (o.xmax - o.xmin) * o.w, Y: (y) => o.y0 + o.h - (y - o.ymin) / (o.ymax - o.ymin) * o.h };
}
/** Axes (flèches grises), graduations facultatives. */
function axes(R: Repere, id: string, o: { gx?: [number, string][]; gy?: [number, string][]; nomx?: string; nomy?: string } = {}): string {
  const yA = R.Y(Math.min(Math.max(0, R.ymin), R.ymax)), xA = R.X(Math.min(Math.max(0, R.xmin), R.xmax));
  let s = `<line x1="${R.x0 - 6}" y1="${yA}" x2="${R.x0 + R.w + 10}" y2="${yA}" stroke="${P.muted}" stroke-width="2" marker-end="url(#${id}-arrow)"/>`;
  s += `<line x1="${xA}" y1="${R.y0 + R.h + 6}" x2="${xA}" y2="${R.y0 - 10}" stroke="${P.muted}" stroke-width="2" marker-end="url(#${id}-arrow)"/>`;
  s += texte(R.x0 + R.w + 14, yA + 20, o.nomx ?? 'x', 18, P.muted);
  if (o.nomy) s += texte(xA + 8, R.y0 - 4, o.nomy, 18, P.muted);
  for (const [v, l] of o.gx || []) s += `<line x1="${R.X(v)}" y1="${yA - 5}" x2="${R.X(v)}" y2="${yA + 5}" stroke="${P.muted}" stroke-width="1.6"/>` + (l ? texte(R.X(v), yA + 22, l, 17, P.muted, { ancre: 'middle' }) : '');
  for (const [v, l] of o.gy || []) s += `<line x1="${xA - 5}" y1="${R.Y(v)}" x2="${xA + 5}" y2="${R.Y(v)}" stroke="${P.muted}" stroke-width="1.6"/>` + (l ? texte(xA - 9, R.Y(v) + 6, l, 17, P.muted, { ancre: 'end' }) : '');
  return s;
}
/** Chemin SVG de y = f(x) entre a et b, échantillonné (n points), coupé hors du repère (le clip fait le bord net). */
function chemin(R: Repere, f: Fn, a: number, b: number, n = 160): string {
  const marge = (R.ymax - R.ymin) * 0.08;
  let d = '', dedans = false;
  for (let i = 0; i <= n; i++) {
    const x = a + (b - a) * i / n, y = f(x);
    if (!Number.isFinite(y) || y < R.ymin - marge || y > R.ymax + marge) { dedans = false; continue; }
    d += `${dedans ? 'L' : 'M'}${R.X(x).toFixed(1)} ${R.Y(y).toFixed(1)} `;
    dedans = true;
  }
  return d.trim();
}
function clip(id: string, R: Repere): string {
  return `<defs><clipPath id="${id}"><rect x="${R.x0}" y="${R.y0}" width="${R.w}" height="${R.h}"/></clipPath></defs>`;
}
function courbe(R: Repere, f: Fn, a: number, b: number, couleur: string, larg: number, clipId: string, o: { pointille?: string; opacite?: number } = {}): string {
  return `<path d="${chemin(R, f, a, b)}" fill="none" stroke="${couleur}" stroke-width="${larg}" stroke-linejoin="round" stroke-linecap="round" clip-path="url(#${clipId})"${o.pointille ? ` stroke-dasharray="${o.pointille}"` : ''}${o.opacite != null ? ` opacity="${o.opacite}"` : ''}/>`;
}
/** Segment de tangente au point (x0, f(x0)), de pente p, de demi-longueur L px (à l'écran). */
function tangente(R: Repere, x0: number, y0: number, p: number, L = 46, couleur = TANGENTE): string {
  const sx = R.w / (R.xmax - R.xmin), sy = R.h / (R.ymax - R.ymin);
  let dx = 1, dy = -p * sy / sx; const n = Math.hypot(dx, dy); dx /= n; dy /= n;
  const X = R.X(x0), Y = R.Y(y0);
  return `<line x1="${(X - dx * L).toFixed(1)}" y1="${(Y - dy * L).toFixed(1)}" x2="${(X + dx * L).toFixed(1)}" y2="${(Y + dy * L).toFixed(1)}" stroke="${couleur}" stroke-width="3" stroke-linecap="round"/>`;
}
const rond = (x: number, y: number, r = 6, c: string = POINT) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}" stroke="#0f2a22" stroke-width="1.5"/>`;
const cadre = (x: number, y: number, w: number, h: number, c: string, o: { plein?: string; trait?: number } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${o.plein ?? 'none'}" stroke="${c}" stroke-width="${o.trait ?? 2.5}"/>`;

function meta(lecon: string, objectifs: string[], intents: string[], etapes: string[]) {
  return {
    courseId: COURS, chapter: CHAPITRE, lesson: lecon, visualStyle: 'pencil' as const, resourceRole: 'teacher_sketch' as const,
    paletteId: BAC_PENCIL_PALETTE_ID, auditStatus: 'curriculum_reviewed' as const,
    learningObjectives: objectifs, llmIntents: intents, drawingSteps: etapes,
  };
}

/* ═══ K1 — Vérifier une primitive : on dérive F ═══ */
export const MATH_CH4_CROQUIS_VERIFIER_PRIMITIVE: ScientificSchema = {
  id: 'math_ch4_croquis_verifier_primitive',
  title: 'Croquis — Vérifier une primitive : on dérive F, en trois lignes',
  subject: 'math',
  keywords: ['vérifier une primitive', 'montrer que F est une primitive de f', 'F prime égale f', 'dériver F', 'rédaction primitive', 'intervalle', 'primitive'],
  metadata: meta('Définition et vérification d’une primitive',
    ['Vérifier que F est une primitive de f sur I en dérivant F', 'Rédiger la vérification en trois lignes (dérivable, F′ = f, conclusion)'],
    ['dessiner le sens de la vérification : dériver F, pas primitiver f', 'montrer la rédaction en trois lignes'],
    ['Écrire F et f dans deux bulles', 'Flèche verte « dériver » de F vers f', 'Les trois lignes de la rédaction', 'Le piège en rose']),
  category: 'process', viewBox: '0 0 900 540',
  layers: [
    { id: 'sens', label: 'Le bon sens : dériver F', delay: 0, svgContent: `${pencilDefs('m4v')}
      ${texte(450, 40, 'Montrer que F est une primitive de f sur I', 26, TITRE, { ancre: 'middle' })}
      <ellipse cx="170" cy="135" rx="105" ry="50" fill="none" stroke="${COURBE}" stroke-width="3.5"/>
      ${texte(170, 132, 'F(x) = x³ + 2x', 22, COURBE, { ancre: 'middle' })}${texte(170, 160, 'donnée', 17, P.muted, { ancre: 'middle' })}
      <ellipse cx="730" cy="135" rx="105" ry="50" fill="none" stroke="${POINT}" stroke-width="3.5"/>
      ${texte(730, 132, 'f(x) = 3x² + 2', 22, POINT, { ancre: 'middle' })}${texte(730, 160, 'donnée', 17, P.muted, { ancre: 'middle' })}
      <path d="M285 112 Q450 62 615 112" fill="none" stroke="${RESULTAT}" stroke-width="4" marker-end="url(#m4v-green-arrow)"/>
      ${texte(450, 72, 'dériver F : on calcule F′(x)', 21, RESULTAT, { ancre: 'middle' })}
      <path d="M615 165 Q450 212 285 165" fill="none" stroke="${PIEGE}" stroke-width="3" stroke-dasharray="9 7" marker-end="url(#m4v-alert-arrow)"/>
      ${texte(450, 222, 'primitiver f : inutile ici', 20, PIEGE, { ancre: 'middle' })}` },
    { id: 'redaction', label: 'La rédaction en trois lignes', delay: 500, svgContent: `
      ${cadre(40, 250, 820, 190, P.ink, { trait: 2 })}
      ${texte(62, 288, '①  F est dérivable sur ℝ (polynôme).', 22, P.ink)}
      ${texte(62, 330, '②  Pour tout x de ℝ : F′(x) = 3x² + 2 = f(x).', 22, P.ink)}
      ${cadre(52, 352, 796, 46, RESULTAT, { trait: 2.5 })}
      ${texte(62, 384, '③  Donc F est une primitive de f sur ℝ.', 22, RESULTAT)}
      ${texte(450, 428, 'dérivable sur I  ·  F′(x) = f(x) pour tout x de I  ·  conclure sur I', 17, P.muted, { ancre: 'middle' })}` },
    { id: 'piege', label: 'Le piège', delay: 1000, svgContent: `
      ${texte(450, 478, '⚠ Primitiver f et comparer ne prouve rien : x³ + 2x + 7 est aussi une primitive de f.', 19, PIEGE, { ancre: 'middle' })}
      ${texte(450, 512, '⚠ Toujours écrire l’intervalle I (]0 ; +∞[, pas ℝ*).', 19, PIEGE, { ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'sens', x: 60, y: 60, width: 780, height: 175, label: 'Le sens de la vérification', description: 'On dérive la fonction F donnée et on retrouve f : c’est la définition F′ = f sur I.', color: RESULTAT },
    { id: 'redaction', x: 40, y: 250, width: 820, height: 190, label: 'Rédaction', description: 'Trois lignes : F dérivable sur I ; F′(x) = f(x) pour tout x de I ; conclusion sur I.', color: P.ink },
  ],
  highlights: [{ id: 'fleche', cx: 450, cy: 90, radius: 120, label: 'Dériver F' }],
};

/* ═══ K3 — La famille F + k : translations verticales, mêmes pentes, une seule par A ═══ */
const fK3: Fn = (x) => x * x - 1;
const F0K3: Fn = (x) => x ** 3 / 3 - x;
const R_K3 = repere({ x0: 60, y0: 70, w: 440, h: 420, xmin: -2.4, xmax: 2.4, ymin: -2.6, ymax: 3.6 });
const XT = 1.6; // abscisse des tangentes parallèles
function familleK3(): string {
  let s = clip('m4f-clip', R_K3) + axes(R_K3, 'm4f', { gx: [[-2, '−2'], [-1, '−1'], [1, '1'], [2, '2']], gy: [[1, '1'], [2, '2'], [3, '3'], [-1, '−1'], [-2, '−2']] });
  for (const k of [-1, 0, 2]) s += courbe(R_K3, (x) => F0K3(x) + k, R_K3.xmin, R_K3.xmax, P.reference, 2.2, 'm4f-clip', { opacite: 0.85 });
  s += courbe(R_K3, (x) => F0K3(x) + 1, R_K3.xmin, R_K3.xmax, COURBE, 4, 'm4f-clip');
  // étiquettes des courbes : au-dessus du sommet x = −1 (calculé) ; F − 1 sous son creux x = 1 (l'axe des x est au-dessus)
  for (const k of [-1, 0, 1, 2]) {
    const xl = k === -1 ? 1 : -1, y = F0K3(xl) + k;
    s += texte(R_K3.X(xl), R_K3.Y(y) + (k === -1 ? 28 : -12), k === 0 ? 'F' : k > 0 ? `F + ${k}` : `F − ${-k}`, 19, k === 1 ? COURBE : P.reference, { ancre: 'middle' });
  }
  return s;
}
function tangentesK3(): string {
  let s = `<line x1="${R_K3.X(XT)}" y1="${R_K3.y0}" x2="${R_K3.X(XT)}" y2="${R_K3.y0 + R_K3.h}" stroke="${P.muted}" stroke-width="1.6" stroke-dasharray="6 6"/>`;
  for (const k of [-1, 0, 1]) s += tangente(R_K3, XT, F0K3(XT) + k, fK3(XT), 34);
  s += texte(R_K3.X(XT) - 6, R_K3.y0 + R_K3.h - 8, 'même x', 17, P.muted, { ancre: 'end' });
  return s;
}
export const MATH_CH4_CROQUIS_FAMILLE_TRANSLATION: ScientificSchema = {
  id: 'math_ch4_croquis_famille_translation',
  title: 'Croquis — Les primitives F + k : courbes translatées, une seule passe par A',
  subject: 'math',
  keywords: ['toutes les primitives', 'F plus k', 'constante k', 'famille de primitives', 'translation verticale', 'primitive qui vérifie une condition', 'F(x0) = y0', 'primitive qui passe par un point'],
  metadata: meta('Existence, famille F + k et condition',
    ['Voir que les primitives de f sont les F + k (translations verticales, mêmes pentes au même x)', 'Trouver la seule primitive qui vérifie F(x₀) = y₀'],
    ['dessiner la famille des primitives F + k', 'montrer la primitive qui passe par un point A', 'expliquer pourquoi la constante k est unique'],
    ['Tracer F(x) = x³/3 − x et ses translatées', 'Tangentes parallèles au même x', 'Le point A(0 ; 1) et la seule courbe qui y passe', 'Le calcul de k à droite']),
  category: 'graph', viewBox: '0 0 900 540',
  layers: [
    { id: 'famille', label: 'La famille F + k', delay: 0, svgContent: `${pencilDefs('m4f')}
      ${texte(450, 36, 'Toutes les primitives de f(x) = x² − 1 : F(x) + k', 25, TITRE, { ancre: 'middle' })}
      ${familleK3()}` },
    { id: 'pentes', label: 'Mêmes pentes au même x', delay: 500, svgContent: `${tangentesK3()}
      ${texte(540, 104, 'Au même x, même pente f(x) :', 20, TANGENTE)}
      ${texte(540, 132, 'les tangentes sont parallèles.', 20, TANGENTE)}
      ${texte(540, 168, 'Une courbe se déduit d’une autre', 20, P.ink)}
      ${texte(540, 194, 'par translation verticale.', 20, P.ink)}` },
    { id: 'condition', label: 'Une seule passe par A', delay: 1000, svgContent: `${rond(R_K3.X(0), R_K3.Y(1), 7)}
      ${texte(R_K3.X(0) + 12, R_K3.Y(1) - 12, 'A(0 ; 1)', 19, POINT)}
      ${texte(540, 244, 'Condition F(0) = 1 :', 21, TITRE)}
      ${ligne(540, 284, ['F(x) = ', { n: 'x³', d: '3' }, ' − x + k'], 21, P.ink)}
      ${texte(540, 330, 'F(0) = 0 − 0 + k = 1', 21, P.ink)}
      ${cadre(530, 346, 330, 74, RESULTAT)}
      ${texte(544, 376, 'k = 1, une seule primitive :', 20, RESULTAT)}
      ${ligne(544, 410, ['F(x) = ', { n: 'x³', d: '3' }, ' − x + 1'], 20, RESULTAT)}
      ${texte(540, 462, '⚠ Écrire « + k » avant de remplacer x par x₀ ;', 18, PIEGE)}
      ${texte(540, 488, 'sans k, on ne peut pas vérifier la condition.', 18, PIEGE)}` },
  ],
  annotations: [
    { id: 'famille', x: 60, y: 70, width: 440, height: 420, label: 'Famille F + k', description: 'Chaque valeur de k donne une primitive ; les courbes sont translatées verticalement.', color: COURBE },
    { id: 'condition', x: 530, y: 220, width: 340, height: 280, label: 'Condition', description: 'F(x₀) = y₀ fixe k : une seule primitive passe par A.', color: RESULTAT },
  ],
  highlights: [{ id: 'A', cx: R_K3.X(0), cy: R_K3.Y(1), radius: 40, label: 'Le point A' }],
};

/* ═══ K4 — Le tableau des primitives usuelles, lu comme des dérivées à l'envers ═══ */
const LIGNES_K4: { f: Part[]; F: Part[]; I: string | Part[]; piege?: boolean }[] = [
  { f: ['k  (constante)'], F: ['kx'], I: 'ℝ' },
  { f: ['xⁿ  (n ∈ ℕ*)'], F: [{ n: 'xⁿ⁺¹', d: 'n + 1' }], I: 'ℝ' },
  { f: [{ n: '1', d: 'x²' }], F: [{ c: PIEGE, t: '−' }, { n: '1', d: 'x' }], I: ']−∞ ; 0[ ou ]0 ; +∞[', piege: true },
  { f: [{ n: '1', d: 'xⁿ' }, '  (n ≥ 2)'], F: [{ c: PIEGE, t: '−' }, { n: '1', d: '(n − 1)xⁿ⁻¹' }], I: ']−∞ ; 0[ ou ]0 ; +∞[', piege: true },
  { f: [{ n: '1', d: '√x' }], F: [{ c: PIEGE, t: '2' }, '√x'], I: ']0 ; +∞[', piege: true },
  { f: ['xʳ  (r ∈ ℚ*, r ≠ −1)'], F: [{ n: 'xʳ⁺¹', d: 'r + 1' }], I: ']0 ; +∞[' },
  { f: ['cos x'], F: ['sin x'], I: 'ℝ' },
  { f: ['sin x'], F: [{ c: PIEGE, t: '−' }, 'cos x'], I: 'ℝ', piege: true },
  { f: ['cos(ax + b)'], F: [{ n: '1', d: 'a' }, ' sin(ax + b)'], I: 'ℝ  (a ≠ 0)' },
  { f: ['sin(ax + b)'], F: [{ c: PIEGE, t: '−' }, { n: '1', d: 'a' }, ' cos(ax + b)'], I: 'ℝ  (a ≠ 0)', piege: true },
  { f: ['1 + tan²x'], F: ['tan x'], I: [']−', { n: 'π', d: '2' }, ' ; ', { n: 'π', d: '2' }, '['] },
];
function tableauK4(): string {
  const x0 = 40, x1 = 330, x2 = 600, x3 = 860, y0 = 82, hh = 44, hl = 44;
  let s = cadre(x0, y0, x3 - x0, hh + LIGNES_K4.length * hl, P.ink, { trait: 2 });
  s += `<line x1="${x0}" y1="${y0 + hh}" x2="${x3}" y2="${y0 + hh}" stroke="${P.ink}" stroke-width="2"/>`;
  for (const xv of [x1, x2]) s += `<line x1="${xv}" y1="${y0}" x2="${xv}" y2="${y0 + hh + LIGNES_K4.length * hl}" stroke="${P.muted}" stroke-width="1.6"/>`;
  s += texte((x0 + x1) / 2, y0 + 30, 'f(x)', 21, POINT, { ancre: 'middle' });
  s += texte((x1 + x2) / 2, y0 + 30, 'une primitive F(x)', 21, COURBE, { ancre: 'middle' });
  s += texte((x2 + x3) / 2, y0 + 30, 'sur l’intervalle', 21, P.muted, { ancre: 'middle' });
  LIGNES_K4.forEach((l, i) => {
    const y = y0 + hh + i * hl + 30;
    if (i) s += `<line x1="${x0 + 8}" y1="${y - 30}" x2="${x3 - 8}" y2="${y - 30}" stroke="${P.muted}" stroke-width="0.8" opacity="0.5"/>`;
    s += ligne((x0 + x1) / 2, y, l.f, 20, P.ink, 'middle');
    s += ligne((x1 + x2) / 2, y, l.F, 20, COURBE, 'middle');
    s += typeof l.I === 'string' ? texte((x2 + x3) / 2, y, l.I, 17, P.muted, { ancre: 'middle' }) : ligne((x2 + x3) / 2, y, l.I, 17, P.muted, 'middle');
  });
  return s;
}
export const MATH_CH4_CROQUIS_TABLEAU_PRIMITIVES: ScientificSchema = {
  id: 'math_ch4_croquis_tableau_primitives',
  title: 'Croquis — Le tableau des primitives usuelles (dérivées lues à l’envers)',
  subject: 'math',
  keywords: ['tableau des primitives', 'primitives usuelles', 'primitive de x puissance n', 'primitive de 1 sur x carré', 'primitive de 1 sur racine de x', 'primitive de cos', 'primitive de sin', 'cos(ax+b)', 'linéarité'],
  metadata: meta('Le tableau des primitives usuelles',
    ['Lire le tableau des primitives du programme (1.2.14) avec ses intervalles', 'Repérer les signes et les coefficients piégeux (−1/x, 2√x, −cos x, 1/a)'],
    ['dessiner le tableau des primitives usuelles', 'rappeler la primitive de 1/x², 1/√x, sin x, cos(ax + b)', 'rappeler la linéarité'],
    ['Tracer le tableau à trois colonnes', 'Écrire chaque ligne, les pièges en rose', 'La flèche : F dérivée redonne f', 'La linéarité en bas']),
  category: 'comparison', viewBox: '0 0 900 690',
  layers: [
    { id: 'titre', label: 'Titre et sens de lecture', delay: 0, svgContent: `${pencilDefs('m4t')}
      ${texte(450, 34, 'Primitives usuelles : les dérivées lues à l’envers', 25, TITRE, { ancre: 'middle' })}
      <path d="M520 64 L250 64" fill="none" stroke="${RESULTAT}" stroke-width="3" marker-end="url(#m4t-green-arrow)"/>
      ${texte(540, 70, 'on dérive F, on retrouve f', 18, RESULTAT)}` },
    { id: 'tableau', label: 'Le tableau', delay: 400, svgContent: tableauK4() },
    { id: 'linearite', label: 'Linéarité', delay: 900, svgContent: `
      ${texte(450, 646, 'F + G primitive de f + g ;  αF primitive de αf ;  une seule constante k à la fin.', 19, RESULTAT, { ancre: 'middle' })}
      ${texte(450, 676, 'En rose : les signes et nombres qu’on oublie.', 17, PIEGE, { ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'tableau', x: 40, y: 82, width: 820, height: 550, label: 'Tableau', description: 'Chaque ligne se vérifie en dérivant F ; toujours sur un intervalle.', color: COURBE },
  ],
  highlights: [{ id: 'pieges', cx: 465, cy: 260, radius: 90, label: 'Les signes moins' }],
};

/* ═══ K5 — Faire apparaître u′ : la recette en quatre étapes ═══ */
export const MATH_CH4_CROQUIS_FAIRE_APPARAITRE_U_PRIME: ScientificSchema = {
  id: 'math_ch4_croquis_faire_apparaitre_u_prime',
  title: 'Croquis — La forme u′uⁿ : faire apparaître u′ en quatre étapes',
  subject: 'math',
  keywords: ['forme u prime u puissance n', "u'u^n", 'faire apparaître u prime', 'multiplier et diviser', 'primitive de x(x²+1)³', 'primitive composée', 'il manque un nombre'],
  metadata: meta('Les formes composées u′uⁿ',
    ['Repérer u et calculer u′', 'Faire apparaître u′ en multipliant et divisant par une constante', 'Écrire uⁿ⁺¹/(n + 1) et vérifier en dérivant'],
    ['dessiner la recette de la forme u′uⁿ', 'montrer comment faire apparaître u′', 'expliquer pourquoi on ne prête qu’un nombre'],
    ['① repérer u', '② calculer u′', '③ il manque un nombre : multiplier et diviser', '④ écrire la primitive, vérifier']),
  category: 'process', viewBox: '0 0 900 560',
  layers: [
    { id: 'reperer', label: '① et ② : u et u′', delay: 0, svgContent: `${pencilDefs('m4u')}
      ${texte(450, 36, 'f(x) = x(x² + 1)³ sur ℝ : une primitive ?', 25, TITRE, { ancre: 'middle' })}
      ${texte(60, 96, '①  u(x) = x² + 1', 23, COURBE)}${texte(470, 96, '②  u′(x) = 2x', 23, TANGENTE)}
      ${texte(60, 150, 'f(x) = x · (', 23, P.ink)}${texte(60 + largeur('f(x) = x · (', 23), 150, 'x² + 1', 23, COURBE)}${texte(60 + largeur('f(x) = x · (x² + 1', 23), 150, ')³', 23, P.ink)}
      ${texte(560, 150, 'on a x, pas 2x :', 21, PIEGE)}${texte(560, 178, 'il manque le nombre 2', 21, PIEGE)}` },
    { id: 'preter', label: '③ multiplier et diviser par 2', delay: 500, svgContent: `
      ${ligne(60, 240, ['③  f(x) = ', { n: '1', d: '2' }, ' · ', { c: TANGENTE, t: '2x' }, ' · (', { c: COURBE, t: 'x² + 1' }, ')³ = ', { n: '1', d: '2' }, ' · ', { c: TANGENTE, t: 'u′' }, { c: COURBE, t: 'u' }, '³'], 23, P.ink)}
      ${texte(60, 290, '× 2 et ÷ 2 : f ne change pas ; on a écrit u′u³.', 19, P.muted)}` },
    { id: 'primitive', label: '④ la primitive', delay: 1000, svgContent: `
      ${cadre(46, 314, 808, 80, RESULTAT)}
      ${ligne(62, 366, ['④  F(x) = ', { n: '1', d: '2' }, ' · ', { n: '(x² + 1)⁴', d: '4' }, ' = ', { n: '(x² + 1)⁴', d: '8' }, '   (u′uⁿ → ', { n: 'uⁿ⁺¹', d: 'n + 1' }, ')'], 23, RESULTAT)}
      ${ligne(62, 446, ['Vérification : F′(x) = ', { n: '4 · 2x(x² + 1)³', d: '8' }, ' = x(x² + 1)³ = f(x)'], 21, P.ink)}` },
    { id: 'piege', label: 'Le piège', delay: 1500, svgContent: `
      ${texte(450, 506, '⚠ On ne prête qu’un NOMBRE (une constante), jamais x :', 20, PIEGE, { ancre: 'middle' })}
      ${texte(450, 536, 'pour (x² + 1)³ seul, il manque 2x : ce n’est pas la forme u′uⁿ.', 19, PIEGE, { ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'u', x: 50, y: 70, width: 800, height: 120, label: 'u et u′', description: 'u(x) = x² + 1, u′(x) = 2x : il manque un facteur 2.', color: COURBE },
    { id: 'F', x: 46, y: 314, width: 808, height: 80, label: 'Primitive', description: 'F(x) = (x² + 1)⁴/8, vérifiée en dérivant.', color: RESULTAT },
  ],
  highlights: [{ id: 'facteur', cx: 300, cy: 235, radius: 90, label: 'Le facteur 1/2' }],
};

/* ═══ K5 / K6 — Les formes composées : tableau u′uⁿ, u′/u², u′/√u, u′cos u, u′sin u ═══ */
const LIGNES_K6: { f: Part[]; F: Part[]; cond: string; exf: Part[]; exF: Part[] }[] = [
  { f: ['u′uⁿ  (n ∈ ℕ*)'], F: [{ n: 'uⁿ⁺¹', d: 'n + 1' }], cond: '', exf: ['2(2x + 1)³'], exF: [{ n: '(2x + 1)⁴', d: '4' }] },
  { f: ['u′uʳ  (r ≠ −1)'], F: [{ n: 'uʳ⁺¹', d: 'r + 1' }], cond: 'u > 0', exf: ['2x√(x² + 1)'], exF: [{ n: '2', d: '3' }, '(x² + 1)^{3/2}'] },
  { f: [{ n: 'u′', d: 'u²' }], F: [{ c: PIEGE, t: '−' }, { n: '1', d: 'u' }], cond: 'u ≠ 0', exf: [{ n: '2x', d: '(x² + 1)²' }], exF: [{ c: PIEGE, t: '−' }, { n: '1', d: 'x² + 1' }] },
  { f: [{ n: 'u′', d: '√u' }], F: [{ c: PIEGE, t: '2' }, '√u'], cond: 'u > 0', exf: [{ n: '2x', d: '√(x² + 1)' }], exF: [{ c: PIEGE, t: '2' }, '√(x² + 1)'] },
  { f: ['u′ · cos u'], F: ['sin u'], cond: '', exf: ['2x cos(x² + 1)'], exF: ['sin(x² + 1)'] },
  { f: ['u′ · sin u'], F: [{ c: PIEGE, t: '−' }, 'cos u'], cond: '', exf: ['2x sin(x² + 1)'], exF: [{ c: PIEGE, t: '−' }, 'cos(x² + 1)'] },
];
function tableauK6(): string {
  const xs = [30, 230, 400, 510, 740, 890], y0 = 74, hh = 44, hl = 58;
  let s = cadre(xs[0], y0, xs[5] - xs[0], hh + LIGNES_K6.length * hl, P.ink, { trait: 2 });
  s += `<line x1="${xs[0]}" y1="${y0 + hh}" x2="${xs[5]}" y2="${y0 + hh}" stroke="${P.ink}" stroke-width="2"/>`;
  for (const xv of xs.slice(1, 5)) s += `<line x1="${xv}" y1="${y0}" x2="${xv}" y2="${y0 + hh + LIGNES_K6.length * hl}" stroke="${xv === xs[3] ? P.ink : P.muted}" stroke-width="${xv === xs[3] ? 2 : 1.4}"/>`;
  const tete = ['forme de f', 'une primitive', 'si', 'exemple : f(x)', 'F(x)'];
  const coul = [POINT, COURBE, P.muted, POINT, COURBE];
  tete.forEach((t, i) => { s += texte((xs[i] + xs[i + 1]) / 2, y0 + 30, t, 20, coul[i], { ancre: 'middle' }); });
  LIGNES_K6.forEach((l, i) => {
    const y = y0 + hh + i * hl + 38;
    if (i) s += `<line x1="${xs[0] + 8}" y1="${y - 38}" x2="${xs[5] - 8}" y2="${y - 38}" stroke="${P.muted}" stroke-width="0.8" opacity="0.5"/>`;
    s += ligne((xs[0] + xs[1]) / 2, y, l.f, 20, P.ink, 'middle');
    s += ligne((xs[1] + xs[2]) / 2, y, l.F, 20, COURBE, 'middle');
    s += texte((xs[2] + xs[3]) / 2, y, l.cond, 17, P.muted, { ancre: 'middle' });
    s += ligne((xs[3] + xs[4]) / 2, y, l.exf, 18, P.ink, 'middle');
    s += ligne((xs[4] + xs[5]) / 2, y, l.exF, 18, COURBE, 'middle');
  });
  return s;
}
export const MATH_CH4_CROQUIS_FORMES_COMPOSEES: ScientificSchema = {
  id: 'math_ch4_croquis_formes_composees',
  title: 'Croquis — Les formes composées u′uⁿ, u′/u², u′/√u, u′cos u, u′sin u',
  subject: 'math',
  keywords: ['formes composées', "u'/u²", 'u prime sur u carré', 'u prime sur racine de u', 'u prime cos u', 'u prime sin u', 'moins 1 sur u', 'deux racine de u', 'primitive composée'],
  metadata: meta('Les formes composées u′uⁿ, u′/u², u′/√u, u′cos u',
    ['Reconnaître la forme composée de f et écrire sa primitive', 'Retenir le signe moins de −1/u et de −cos u, le 2 de 2√u'],
    ['dessiner le tableau des formes composées', 'comparer u′/u² et u′/√u', 'donner un exemple avec u = x² + 1'],
    ['Tracer le tableau', 'Les six formes avec leur primitive', 'Un exemple par ligne avec la même u = x² + 1 (ou 2x + 1)', 'Les pièges en rose']),
  category: 'comparison', viewBox: '0 0 920 550',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('m4c')}
      ${texte(460, 36, 'Formes composées : on reconnaît u′, on lit la primitive', 25, TITRE, { ancre: 'middle' })}` },
    { id: 'tableau', label: 'Les six formes', delay: 400, svgContent: tableauK6() },
    { id: 'pieges', label: 'Les pièges', delay: 900, svgContent: `
      ${ligne(460, 494, ['⚠ ', { n: 'u′', d: 'u²' }, ' → −', { n: '1', d: 'u' }, ' (le moins) ;  ', { n: 'u′', d: '√u' }, ' → 2√u (le 2) ;  u′ sin u → −cos u'], 19, PIEGE, 'middle')}
      ${texte(460, 530, 'Toujours vérifier en dérivant F : on doit retrouver f.', 19, RESULTAT, { ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'tableau', x: 30, y: 74, width: 860, height: 392, label: 'Formes composées', description: 'u′uⁿ → uⁿ⁺¹/(n+1) ; u′/u² → −1/u ; u′/√u → 2√u ; u′cos u → sin u ; u′sin u → −cos u.', color: COURBE },
  ],
  highlights: [{ id: 'carre', cx: 315, cy: 270, radius: 70, label: '−1/u' }],
};

/* ═══ K7 — Produit : pas facteur par facteur ; reconnaître (uv)′ et (u/v)′ ═══ */
export const MATH_CH4_CROQUIS_PRODUIT_RECONNAITRE: ScientificSchema = {
  id: 'math_ch4_croquis_produit_reconnaitre',
  title: 'Croquis — Un produit ne se primitive pas facteur par facteur : reconnaître (uv)′ et (u/v)′',
  subject: 'math',
  keywords: ['primitive d’un produit', 'primitive d’un quotient', "u'v + uv'", 'dérivée d’un produit à l’envers', 'dérivée d’un quotient à l’envers', 'reconnaître une dérivée', 'transformer l’écriture'],
  metadata: meta('Reconnaître une dérivée ; transformer l’écriture',
    ['Savoir qu’une primitive d’un produit n’est pas le produit des primitives', 'Reconnaître u′v + uv′ = (uv)′ et (u′v − uv′)/v² = (u/v)′', 'Transformer l’écriture avant de primitiver'],
    ['montrer le contre-exemple du produit', 'dessiner la reconnaissance de u′v + uv′', 'montrer les transformations avant de primitiver'],
    ['Le contre-exemple x · x en rose', 'u′v + uv′ = (uv)′ avec x sin x', '(u′v − uv′)/v² = (u/v)′', 'Transformer : développer, puissance, séparer']),
  category: 'comparison', viewBox: '0 0 900 560',
  layers: [
    { id: 'contre', label: 'Le contre-exemple', delay: 0, svgContent: `${pencilDefs('m4p')}
      ${texte(450, 36, 'Un produit : la primitive ne se fait pas facteur par facteur', 24, TITRE, { ancre: 'middle' })}
      ${cadre(30, 58, 400, 200, PIEGE)}
      ${texte(48, 92, 'f(x) = x · x = x²', 22, P.ink)}
      ${ligne(48, 140, ['faux : ', { n: 'x²', d: '2' }, ' · ', { n: 'x²', d: '2' }, ' = ', { n: 'x⁴', d: '4' }], 22, PIEGE)}
      ${ligne(48, 190, ['car (', { n: 'x⁴', d: '4' }, ')′ = x³ ≠ x²'], 20, PIEGE)}
      ${ligne(48, 236, ['juste : F(x) = ', { n: 'x³', d: '3' }], 22, RESULTAT)}` },
    { id: 'produit', label: 'Reconnaître (uv)′', delay: 500, svgContent: `
      ${cadre(460, 58, 410, 200, COURBE)}
      ${texte(478, 92, 'f(x) = sin x + x cos x', 22, P.ink)}
      ${texte(478, 132, 'u = x, u′ = 1 ; v = sin x, v′ = cos x', 19, TANGENTE)}
      ${texte(478, 172, 'f = u′v + uv′ = (uv)′', 22, COURBE)}
      ${texte(478, 230, 'F(x) = x sin x', 24, RESULTAT)}` },
    { id: 'quotient', label: 'Reconnaître (u/v)′', delay: 1000, svgContent: `
      ${cadre(30, 282, 840, 112, COURBE)}
      ${ligne(48, 336, ['f(x) = ', { n: '(x² + 1) − x · 2x', d: '(x² + 1)²' }, ' = ', { n: 'u′v − uv′', d: 'v²' }, '   avec u = x, v = x² + 1'], 21, P.ink)}
      ${ligne(48, 380, ['donc F(x) = ', { n: 'u', d: 'v' }, ' = ', { n: 'x', d: 'x² + 1' }], 21, RESULTAT)}` },
    { id: 'transformer', label: 'Transformer l’écriture', delay: 1500, svgContent: `
      ${texte(450, 432, 'Sinon, transformer AVANT de primitiver :', 21, TITRE, { ancre: 'middle' })}
      ${texte(40, 476, '(x + 1)² = x² + 2x + 1', 19, P.ink)}
      ${texte(330, 476, 'x√x = x^{3/2}  (x > 0)', 19, P.ink)}
      ${ligne(600, 476, [{ n: 'x² + 1', d: 'x²' }, ' = 1 + ', { n: '1', d: 'x²' }], 19, P.ink)}
      ${texte(450, 536, 'développer · écrire en puissance · séparer la fraction', 18, P.muted, { ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'contre', x: 30, y: 58, width: 400, height: 200, label: 'Contre-exemple', description: 'x · x : le produit des primitives x²/2 · x²/2 n’est pas une primitive.', color: PIEGE },
    { id: 'produit', x: 460, y: 58, width: 410, height: 200, label: '(uv)′', description: 'sin x + x cos x = (x sin x)′.', color: COURBE },
  ],
  highlights: [{ id: 'uv', cx: 665, cy: 172, radius: 90, label: 'u′v + uv′' }],
};

/* ═══ K8 — Signe de f, variations de F (avec le piège : f s'annule sans changer de signe) ═══ */
const fK8: Fn = (x) => x * x * (x - 2);
const FK8: Fn = (x) => x ** 4 / 4 - 2 * x ** 3 / 3;
const R_F8 = repere({ x0: 70, y0: 66, w: 440, h: 170, xmin: -1.1, xmax: 2.7, ymin: -1.6, ymax: 1.6 });
const R_f8 = repere({ x0: 70, y0: 300, w: 440, h: 200, xmin: -1.1, xmax: 2.7, ymin: -3.6, ymax: 3.4 });
function grapheK8F(): string {
  let s = clip('m4s-clipF', R_F8) + axes(R_F8, 'm4s', { gx: [[2, '2']], gy: [[1, '1'], [-1, '−1']], nomy: 'F' });
  s += courbe(R_F8, FK8, R_F8.xmin, 2, MOINS, 3.6, 'm4s-clipF');
  s += courbe(R_F8, FK8, 2, R_F8.xmax, PLUS, 3.6, 'm4s-clipF');
  s += tangente(R_F8, 0, FK8(0), 0, 40, TANGENTE) + tangente(R_F8, 2, FK8(2), 0, 40, TANGENTE);
  s += rond(R_F8.X(0), R_F8.Y(FK8(0)), 6) + rond(R_F8.X(2), R_F8.Y(FK8(2)), 6);
  s += texte(R_F8.X(2), R_F8.Y(FK8(2)) + 26, 'minimum', 18, RESULTAT, { ancre: 'middle' });
  return s;
}
function grapheK8f(): string {
  let s = clip('m4s-clipf', R_f8) + axes(R_f8, 'm4s', { gx: [[-1, '−1'], [1, '1'], [2, '2']], gy: [[2, '2'], [-2, '−2']], nomy: 'f' });
  // zones colorées sous la courbe de f (calculées)
  const zone = (a: number, b: number, c: string) => {
    const n = 60; let d = `M${R_f8.X(a).toFixed(1)} ${R_f8.Y(0).toFixed(1)} `;
    for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; d += `L${R_f8.X(x).toFixed(1)} ${R_f8.Y(Math.max(R_f8.ymin, Math.min(R_f8.ymax, fK8(x)))).toFixed(1)} `; }
    return `<path d="${d}L${R_f8.X(b).toFixed(1)} ${R_f8.Y(0).toFixed(1)} Z" fill="${c}" opacity="0.18"/>`;
  };
  s += zone(R_f8.xmin, 2, MOINS) + zone(2, R_f8.xmax, PLUS);
  s += courbe(R_f8, fK8, R_f8.xmin, R_f8.xmax, COURBE, 3.4, 'm4s-clipf');
  s += rond(R_f8.X(0), R_f8.Y(0), 6, '#ffffff') + rond(R_f8.X(2), R_f8.Y(0), 6, '#ffffff');
  for (const a of [0, 2]) s += `<line x1="${R_F8.X(a)}" y1="${R_F8.Y(FK8(a))}" x2="${R_f8.X(a)}" y2="${R_f8.Y(0)}" stroke="${P.muted}" stroke-width="1.4" stroke-dasharray="4 6"/>`;
  return s;
}
function tableauK8(): string {
  const x0 = 556, w = 334, y0 = 92, xg = x0 + 46, pas = (w - 46) / 7, P_ = (i: number) => xg + pas * (i + 0.5);
  let s = cadre(x0, y0, w, 150, P.ink, { trait: 2 });
  s += `<line x1="${x0}" y1="${y0 + 40}" x2="${x0 + w}" y2="${y0 + 40}" stroke="${P.ink}" stroke-width="1.6"/><line x1="${x0}" y1="${y0 + 82}" x2="${x0 + w}" y2="${y0 + 82}" stroke="${P.ink}" stroke-width="1.6"/><line x1="${xg}" y1="${y0}" x2="${xg}" y2="${y0 + 150}" stroke="${P.ink}" stroke-width="1.6"/>`;
  s += texte(x0 + 23, y0 + 28, 'x', 20, P.ink, { ancre: 'middle' }) + texte(x0 + 23, y0 + 70, 'f(x)', 17, POINT, { ancre: 'middle' }) + texte(x0 + 23, y0 + 124, 'F', 20, COURBE, { ancre: 'middle' });
  (['−1', '0', '2', '3'] as const).forEach((t, k) => { s += texte(P_(2 * k), y0 + 28, t, 19, P.ink, { ancre: 'middle' }); });
  s += texte(P_(1), y0 + 70, '−', 26, MOINS, { ancre: 'middle' }) + texte(P_(2), y0 + 70, '0', 19, P.ink, { ancre: 'middle' }) + texte(P_(3), y0 + 70, '−', 26, MOINS, { ancre: 'middle' }) + texte(P_(4), y0 + 70, '0', 19, P.ink, { ancre: 'middle' }) + texte(P_(5), y0 + 70, '+', 24, PLUS, { ancre: 'middle' });
  s += `<line x1="${P_(0) - 4}" y1="${y0 + 96}" x2="${P_(2) - 6}" y2="${y0 + 118}" stroke="${MOINS}" stroke-width="3" marker-end="url(#m4s-alert-arrow)"/>`;
  s += `<line x1="${P_(2) + 6}" y1="${y0 + 120}" x2="${P_(4) - 8}" y2="${y0 + 140}" stroke="${MOINS}" stroke-width="3" marker-end="url(#m4s-alert-arrow)"/>`;
  s += `<line x1="${P_(4) + 8}" y1="${y0 + 140}" x2="${P_(6) - 4}" y2="${y0 + 98}" stroke="${PLUS}" stroke-width="3" marker-end="url(#m4s-green-arrow)"/>`;
  return s;
}
export const MATH_CH4_CROQUIS_SIGNE_VARIATIONS: ScientificSchema = {
  id: 'math_ch4_croquis_signe_variations',
  title: 'Croquis — Signe de f, variations de F (f = pente de F)',
  subject: 'math',
  keywords: ['signe de f variations de F', 'f est la pente de F', 'F prime égale f', 'tableau de variations d’une primitive', 'extremum d’une primitive', 'tangente horizontale', 'f positive F croissante'],
  metadata: meta('La courbe de f est la pente de F',
    ['Déduire les variations d’une primitive F du signe de f', 'Savoir qu’un zéro de f sans changement de signe ne donne pas d’extremum de F'],
    ['dessiner f et F l’une sous l’autre', 'expliquer pourquoi F a un minimum en 2 mais pas d’extremum en 0', 'construire le tableau de variations de F'],
    ['Tracer f(x) = x²(x − 2) en bas, zones de signe', 'Tracer F(x) = x⁴/4 − 2x³/3 en haut, coloriée selon le signe de f', 'Tangentes horizontales aux zéros de f', 'Le tableau signe de f / variations de F']),
  category: 'graph', viewBox: '0 0 900 560',
  layers: [
    { id: 'f', label: 'La courbe de f et son signe', delay: 0, svgContent: `${pencilDefs('m4s')}
      ${texte(450, 34, 'Le signe de f donne le sens de variation de F (F′ = f)', 24, TITRE, { ancre: 'middle' })}
      ${grapheK8f()}
      ${texte(R_f8.X(2.35), R_f8.Y(2.6), 'f(x) = x²(x − 2)', 18, COURBE, { ancre: 'end' })}` },
    { id: 'F', label: 'La courbe de F', delay: 500, svgContent: `${grapheK8F()}
      ${tableauK8()}
      ${texte(560, 280, 'f < 0 : F décroît', 20, MOINS)}${texte(740, 280, 'f > 0 : F croît', 20, PLUS)}
      ${texte(560, 318, 'f s’annule et change de signe en 2 :', 19, P.ink)}
      ${texte(560, 344, 'F a un minimum en 2.', 19, RESULTAT)}` },
    { id: 'piege', label: 'Le piège du zéro double', delay: 1000, svgContent: `
      ${cadre(548, 370, 340, 120, PIEGE)}
      ${texte(562, 402, '⚠ En 0, f s’annule SANS changer', 19, PIEGE)}
      ${texte(562, 428, 'de signe : tangente horizontale,', 19, PIEGE)}
      ${texte(562, 454, 'mais F continue de décroître :', 19, PIEGE)}
      ${texte(562, 480, 'pas d’extremum en 0.', 19, PIEGE)}` },
  ],
  annotations: [
    { id: 'f', x: 70, y: 300, width: 440, height: 200, label: 'Courbe de f', description: 'f(x) = x²(x − 2) : négative avant 2 (sauf en 0 où elle s’annule), positive après.', color: COURBE },
    { id: 'F', x: 70, y: 66, width: 440, height: 170, label: 'Courbe de F', description: 'F décroît puis croît : minimum en 2 ; en 0 tangente horizontale sans extremum.', color: RESULTAT },
  ],
  highlights: [{ id: 'zero', cx: R_F8.X(0), cy: R_F8.Y(0), radius: 36, label: 'Pas d’extremum en 0' }],
};
