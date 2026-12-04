/**
 * Croquis et schémas de la banque du tuteur pour le cours « math_ch3_suites_numeriques » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Règle des maths : tout point, toute courbe, tout escalier est CALCULÉ ici à partir de la suite ou de la fonction
 * (fonctions `repere`, `points`, `chemin`, `escalier` ci-dessous), jamais dessiné à la main.
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, BAC_PENCIL_PALETTE_ID, pencilDefs } from '../pencilPalette';

// ── Outils de dessin calculé ────────────────────────────────────────────────

interface Repere { x0: number; y0: number; w: number; h: number; xmin: number; xmax: number; ymin: number; ymax: number; X: (x: number) => number; Y: (y: number) => number }

/** Un repère : (x0, y0) coin haut gauche en px du viewBox, w × h, bornes mathématiques. */
function repere(x0: number, y0: number, w: number, h: number, xmin: number, xmax: number, ymin: number, ymax: number): Repere {
  return {
    x0, y0, w, h, xmin, xmax, ymin, ymax,
    X: (x) => +(x0 + ((x - xmin) / (xmax - xmin)) * w).toFixed(1),
    Y: (y) => +(y0 + h - ((y - ymin) / (ymax - ymin)) * h).toFixed(1),
  };
}

/** Texte du tableau : « u_n », « u_{n+1} » en indice, « q^n », « q^{n−p} » en exposant ; <, >, & échappés. */
function fmt(s: string): string {
  const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  let out = '', i = 0;
  while (i < s.length) {
    const ch = s[i];
    if ((ch === '_' || ch === '^') && i + 1 < s.length && s[i + 1] !== ' ') {
      let c: string;
      if (s[i + 1] === '{') { const j = s.indexOf('}', i + 2); c = s.slice(i + 2, j); i = j + 1; } else { c = s[i + 1]; i += 2; }
      out += `<tspan baseline-shift="${ch === '_' ? 'sub' : 'super'}" font-size="68%">${esc(c)}</tspan>`;
    } else { out += esc(ch); i++; }
  }
  return out;
}

type OptT = { taille?: number; couleur?: string; ancre?: 'start' | 'middle' | 'end'; gras?: boolean };
const t = (x: number, y: number, s: string, o: OptT = {}) =>
  `<text x="${x}" y="${y}" font-size="${o.taille ?? 20}" fill="${o.couleur ?? P.ink}" font-family="${FONT}"${o.ancre ? ` text-anchor="${o.ancre}"` : ''}${o.gras ? ' font-weight="bold"' : ''}>${fmt(s)}</text>`;

/** Longueur visible d'un texte (sans les marques d'indice). */
const lg = (s: string) => s.replace(/[_^]\{([^}]*)\}/g, '$1').replace(/[_^]/g, '').length;

/**
 * Une ligne avec une VRAIE fraction : `gauche` finit juste avant la fraction, la fraction num / den est centrée en fx
 * (numérateur au-dessus du trait, dénominateur au-dessous), `droite` commence juste après. y : ligne de base.
 */
function eq(fx: number, y: number, gauche: string, num: string, den: string, droite = '', o: OptT = {}): string {
  const T = o.taille ?? 20, ft = Math.round(T * 0.8), w = Math.max(lg(num), lg(den)) * ft * 0.5 + 10, barre = y - T * 0.32;
  const c = o.couleur ?? P.ink;
  return (gauche ? t(fx - w / 2 - 6, y, gauche, { ...o, ancre: 'end' }) : '')
    + t(fx, barre - (/_/.test(num) ? ft * 0.5 : ft * 0.25), num, { taille: ft, couleur: c, ancre: 'middle' })
    + `<path d="M${(fx - w / 2).toFixed(1)} ${barre.toFixed(1)} L${(fx + w / 2).toFixed(1)} ${barre.toFixed(1)}" stroke="${c}" stroke-width="1.8"/>`
    + t(fx, barre + ft * 0.95, den, { taille: ft, couleur: c, ancre: 'middle' })
    + (droite ? t(fx + w / 2 + 6, y, droite, { ...o, ancre: 'start' }) : '');
}

/** Axes du repère (flèches), avec noms et graduations éventuelles. */
function axes(R: Repere, o: { nomx?: string; nomy?: string; gx?: [number, string][]; gy?: [number, string][]; fl?: string } = {}): string {
  const ax = Math.min(Math.max(0, R.ymin), R.ymax), ay = Math.min(Math.max(0, R.xmin), R.xmax);
  const yA = R.Y(ax), xA = R.X(ay), fl = o.fl ?? 'url(#m3-arrow)';
  let s = `<path d="M${R.x0 - 6} ${yA} L${R.x0 + R.w + 12} ${yA}" stroke="${P.muted}" stroke-width="2" marker-end="${fl}"/>`;
  s += `<path d="M${xA} ${R.y0 + R.h + 6} L${xA} ${R.y0 - 12}" stroke="${P.muted}" stroke-width="2" marker-end="${fl}"/>`;
  if (o.nomx) s += t(R.x0 + R.w + 4, yA + 24, o.nomx, { taille: 17, couleur: P.muted });
  if (o.nomy) s += t(xA + 8, R.y0 - 4, o.nomy, { taille: 17, couleur: P.muted });
  for (const [x, l] of o.gx ?? []) s += `<path d="M${R.X(x)} ${yA - 4} L${R.X(x)} ${yA + 4}" stroke="${P.muted}" stroke-width="1.5"/>` + t(R.X(x), yA + 22, l, { taille: 16, couleur: P.muted, ancre: 'middle' });
  for (const [y, l] of o.gy ?? []) s += `<path d="M${xA - 4} ${R.Y(y)} L${xA + 4} ${R.Y(y)}" stroke="${P.muted}" stroke-width="1.5"/>` + t(xA - 8, R.Y(y) + 6, l, { taille: 16, couleur: P.muted, ancre: 'end' });
  return s;
}

/** Les points isolés (n ; u_n) d'une suite, n de n0 à n1 ; un point hors du repère n'est pas dessiné. */
function points(R: Repere, u: (n: number) => number, n0: number, n1: number, couleur: string, r = 5): string {
  let s = '';
  for (let n = n0; n <= n1; n++) {
    const y = u(n);
    if (!Number.isFinite(y) || y > R.ymax || y < R.ymin) continue;
    s += `<circle cx="${R.X(n)}" cy="${R.Y(y)}" r="${r}" fill="${couleur}"/>`;
  }
  return s;
}

/** Le chemin SVG de y = f(x) pour x de a à b (échantillonné, coupé hors du repère). */
function chemin(R: Repere, f: (x: number) => number, a: number, b: number, n = 120): string {
  let d = '', dedans = false;
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n, y = f(x);
    if (!Number.isFinite(y) || y > R.ymax || y < R.ymin) { dedans = false; continue; }
    d += `${dedans ? 'L' : 'M'}${R.X(x)} ${R.Y(y)} `;
    dedans = true;
  }
  return d.trim();
}

/** L'escalier de u_{n+1} = f(u_n) depuis u0 : vertical vers la courbe, horizontal vers y = x, k marches. */
function escalier(R: Repere, f: (x: number) => number, u0: number, k: number): string {
  let u = u0, d = `M${R.X(u0)} ${R.Y(0)} `;
  for (let i = 0; i < k; i++) {
    const v = f(u);
    d += `L${R.X(u)} ${R.Y(v)} L${R.X(v)} ${R.Y(v)} `;
    u = v;
  }
  return d.trim();
}

const META = (lesson: string, objectifs: string[], intents: string[], etapes: string[]) => ({
  courseId: 'math_ch3_suites_numeriques', chapter: 'Suites numériques', lesson,
  visualStyle: 'pencil' as const, resourceRole: 'teacher_sketch' as const, paletteId: BAC_PENCIL_PALETTE_ID,
  auditStatus: 'curriculum_reviewed' as const,
  learningObjectives: objectifs, llmIntents: intents, drawingSteps: etapes,
});

// ── 1. Arithmétique / géométrique : les points et les formules (SU1) ─────────

const RA = repere(70, 95, 330, 200, -0.4, 6.6, 0, 5);
const RG = repere(520, 95, 330, 200, -0.4, 6.6, 0, 5);
const ua = (n: number) => 1 + 0.5 * n;          // arithmétique : u_0 = 1, r = 0,5
const ug = (n: number) => 0.4 * 1.5 ** n;        // géométrique : u_0 = 0,4, q = 1,5
const marchesArith = Array.from({ length: 6 }, (_, n) =>
  `<path d="M${RA.X(n)} ${RA.Y(ua(n))} L${RA.X(n + 1)} ${RA.Y(ua(n))} L${RA.X(n + 1)} ${RA.Y(ua(n + 1))}" fill="none" stroke="${P.control}" stroke-width="2" stroke-dasharray="5 4"/>`).join('');
const flechesGeo = Array.from({ length: 5 }, (_, n) =>
  `<path d="M${RG.X(n) + 6} ${RG.Y(ug(n)) - 4} Q${(RG.X(n) + RG.X(n + 1)) / 2} ${RG.Y(ug(n + 0.5)) - 26} ${RG.X(n + 1) - 6} ${RG.Y(ug(n + 1)) - 6}" fill="none" stroke="${P.control}" stroke-width="1.6" marker-end="url(#m3-arrow)"/>`).join('');

export const MATH_CH3_CROQUIS_ARITH_GEO: ScientificSchema = {
  id: 'math_ch3_croquis_arith_geo',
  title: 'Croquis — Suite arithmétique ou géométrique : les points, le terme général, la somme',
  subject: 'math',
  keywords: ['suite arithmétique', 'suite géométrique', 'raison', 'terme général', 'somme des termes', 'nombre de termes', 'u_n = u_p + (n − p)r', 'u_n = u_p q^(n−p)', 'متتالية حسابية', 'متتالية هندسية'],
  metadata: META('Suites arithmétiques et géométriques (rappels)',
    ['Reconnaître une suite arithmétique (on ajoute r) ou géométrique (on multiplie par q)', 'Écrire le terme général et la somme de termes consécutifs'],
    ['comparer suite arithmétique et suite géométrique', 'montrer les points alignés d’une suite arithmétique', 'rappeler les formules de somme'],
    ['Deux repères côte à côte', 'Points calculés de u_n = 1 + 0,5n et u_n = 0,4 × 1,5ⁿ', 'Marches + r et flèches × q', 'Formules du terme général et de la somme', 'Piège du nombre de termes']),
  category: 'comparison', viewBox: '0 0 900 540',
  layers: [
    { id: 'reperes', label: 'Deux repères', delay: 0, svgContent: `${pencilDefs('m3')}
      ${t(235, 40, 'Arithmétique : on AJOUTE r', { taille: 24, couleur: P.control, ancre: 'middle' })}
      ${t(685, 40, 'Géométrique : on MULTIPLIE par q', { taille: 24, couleur: P.control, ancre: 'middle' })}
      ${axes(RA, { nomx: 'n', gx: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], gy: [[1, '1'], [2, '2'], [3, '3'], [4, '4']] })}
      ${axes(RG, { nomx: 'n', gx: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], gy: [[1, '1'], [2, '2'], [3, '3'], [4, '4']] })}` },
    { id: 'points', label: 'Les termes, calculés', delay: 450, svgContent: `
      ${marchesArith}${points(RA, ua, 0, 6, P.observed)}
      ${t(RA.X(1.2), RA.Y(ua(1)) + 26, '+ r', { taille: 19, couleur: P.control })}
      ${t(110, 80, 'u_0 = 1, r = 0,5 : points alignés', { taille: 18 })}
      ${flechesGeo}${points(RG, ug, 0, 5, P.observed)}
      ${t(RG.X(2.5), RG.Y(ug(3)) - 34, '× q', { taille: 19, couleur: P.control, ancre: 'middle' })}
      ${t(560, 80, 'u_0 = 0,4, q = 1,5 : écarts qui grandissent', { taille: 18 })}` },
    { id: 'formules', label: 'Terme général et somme', delay: 900, svgContent: `
      ${t(60, 355, 'u_{n+1} = u_n + r', { taille: 22 })}
      ${t(60, 392, 'u_n = u_p + (n − p) r', { taille: 22, couleur: P.positive })}
      ${eq(240, 444, 'S =', '(nombre de termes) × (premier + dernier)', '2', '', { taille: 18 })}
      ${t(510, 355, 'u_{n+1} = q × u_n', { taille: 22 })}
      ${t(510, 392, 'u_n = u_p × q^{n−p}', { taille: 22, couleur: P.positive })}
      ${eq(690, 444, 'S = premier ×', '1 − q^{nombre de termes}', '1 − q', '', { taille: 18 })}
      ${t(805, 470, '(q ≠ 1)', { taille: 16, couleur: P.muted })}
      <path d="M450 330 L450 472" stroke="${P.muted}" stroke-width="2" stroke-dasharray="6 6"/>` },
    { id: 'piege', label: 'Le piège', delay: 1350, svgContent: `
      <rect x="150" y="482" width="600" height="44" rx="10" fill="none" stroke="${P.alert}" stroke-width="2.5"/>
      ${t(450, 512, '⚠ de u_p à u_n : n − p + 1 termes (de u_0 à u_5 : 6 termes)', { taille: 19, couleur: P.alert, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'arith', x: 40, y: 50, width: 400, height: 260, label: 'Arithmétique', description: 'On ajoute toujours r : les points (n ; u_n) sont alignés.', color: P.observed },
    { id: 'geo', x: 490, y: 50, width: 400, height: 260, label: 'Géométrique', description: 'On multiplie toujours par q : les écarts entre termes sont multipliés par q.', color: P.observed },
    { id: 'nb', x: 150, y: 482, width: 600, height: 44, label: 'Nombre de termes', description: 'De u_p à u_n il y a n − p + 1 termes.', color: P.alert },
  ],
  highlights: [{ id: 'formules', cx: 450, cy: 395, radius: 150, label: 'Terme général et somme' }],
};

// ── 2. La rédaction d'une récurrence (SU2) ──────────────────────────────────

const domino = (x: number, angle: number, c: string) =>
  `<rect x="${x}" y="60" width="18" height="62" rx="3" fill="none" stroke="${c}" stroke-width="2.5" transform="rotate(${angle} ${x + 18} 122)"/>`;

export const MATH_CH3_CROQUIS_RECURRENCE: ScientificSchema = {
  id: 'math_ch3_croquis_recurrence',
  title: 'Croquis — Rédiger une récurrence : initialisation, hérédité, conclusion',
  subject: 'math',
  keywords: ['raisonnement par récurrence', 'initialisation', 'hérédité', 'hypothèse de récurrence', 'conclusion', 'majoration', 'minoration', 'encadrement', 'rédaction récurrence', 'برهان بالترجع'],
  metadata: META('Le raisonnement par récurrence',
    ['Écrire les trois étapes d’une récurrence avec la bonne phrase pour chacune', 'Utiliser l’hypothèse de récurrence pour UN entier n'],
    ['montrer le modèle de rédaction d’une récurrence', 'corriger une hérédité mal rédigée'],
    ['Rangée de dominos', 'Bloc initialisation', 'Bloc hérédité avec les opérations sur l’hypothèse', 'Bloc conclusion', 'Piège : « pour tout n » dans l’hypothèse']),
  category: 'process', viewBox: '0 0 900 540',
  layers: [
    { id: 'dominos', label: 'Les dominos', delay: 0, svgContent: `${pencilDefs('m3r')}
      ${domino(80, 30, P.positive)}${domino(130, 28, P.positive)}${domino(180, 24, P.positive)}${domino(230, 0, P.ink)}${domino(280, 0, P.ink)}${domino(330, 0, P.ink)}
      ${t(400, 85, 'le 1^{er} tombe (initialisation)', { taille: 19, couleur: P.positive })}
      ${t(400, 115, 'chacun fait tomber le suivant (hérédité)', { taille: 19, couleur: P.positive })}
      ${t(60, 168, 'Exemple : u_0 = 1 et u_{n+1} = ½ u_n + 1. Montrons que, pour tout n ∈ ℕ, u_n < 2.', { taille: 19 })}` },
    { id: 'init', label: 'Initialisation', delay: 450, svgContent: `
      <rect x="40" y="190" width="250" height="150" rx="12" fill="none" stroke="${P.control}" stroke-width="2.5"/>
      ${t(165, 222, '① Initialisation', { taille: 22, couleur: P.control, ancre: 'middle' })}
      ${t(60, 262, 'pour n = 0 :', { taille: 19 })}
      ${t(60, 296, 'u_0 = 1 < 2', { taille: 21, couleur: P.positive })}
      ${t(60, 326, 'vrai au rang 0', { taille: 18, couleur: P.muted })}` },
    { id: 'heredite', label: 'Hérédité', delay: 900, svgContent: `
      <rect x="310" y="190" width="300" height="250" rx="12" fill="none" stroke="${P.control}" stroke-width="2.5"/>
      ${t(460, 222, '② Hérédité', { taille: 22, couleur: P.control, ancre: 'middle' })}
      ${t(325, 258, 'Soit n ∈ ℕ. Supposons u_n < 2.', { taille: 18 })}
      ${t(325, 290, 'Montrons u_{n+1} < 2.', { taille: 18 })}
      ${t(325, 326, 'u_n < 2', { taille: 20, couleur: P.observed })}
      ${t(325, 360, '½ u_n < 1', { taille: 20, couleur: P.observed })}${t(470, 360, '(× ½ > 0)', { taille: 16, couleur: P.muted })}
      ${t(325, 394, '½ u_n + 1 < 2', { taille: 20, couleur: P.observed })}${t(470, 394, '(+ 1)', { taille: 16, couleur: P.muted })}
      ${t(325, 428, 'donc u_{n+1} < 2', { taille: 20, couleur: P.positive })}` },
    { id: 'conclusion', label: 'Conclusion', delay: 1350, svgContent: `
      <rect x="630" y="190" width="240" height="150" rx="12" fill="none" stroke="${P.control}" stroke-width="2.5"/>
      ${t(750, 222, '③ Conclusion', { taille: 22, couleur: P.control, ancre: 'middle' })}
      ${t(645, 262, 'Pour tout', { taille: 19 })}
      ${t(645, 294, 'n ∈ ℕ,', { taille: 19 })}
      ${t(645, 326, 'u_n < 2', { taille: 21, couleur: P.positive })}
      <path d="M290 265 L308 265" stroke="${P.ink}" stroke-width="2" marker-end="url(#m3r-arrow)"/>
      <path d="M610 265 L628 265" stroke="${P.ink}" stroke-width="2" marker-end="url(#m3r-arrow)"/>` },
    { id: 'piege', label: 'Le piège', delay: 1800, svgContent: `
      <rect x="40" y="458" width="830" height="66" rx="10" fill="none" stroke="${P.alert}" stroke-width="2.5"/>
      ${t(455, 486, '⚠ Interdit dans l’hérédité : « supposons que pour tout n, u_n < 2 »', { taille: 19, couleur: P.alert, ancre: 'middle' })}
      ${t(455, 514, '(c’est ce qu’on veut démontrer) : on suppose pour UN entier n.', { taille: 18, couleur: P.alert, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'init', x: 40, y: 190, width: 250, height: 150, label: 'Initialisation', description: 'On vérifie au premier rang (souvent n = 0).', color: P.control },
    { id: 'hered', x: 310, y: 190, width: 300, height: 250, label: 'Hérédité', description: 'On suppose la propriété pour un n et on la montre au rang n + 1, en partant de l’hypothèse.', color: P.control },
    { id: 'concl', x: 630, y: 190, width: 240, height: 150, label: 'Conclusion', description: 'La propriété est vraie pour tout n ∈ ℕ.', color: P.positive },
  ],
  highlights: [{ id: 'hered', cx: 460, cy: 315, radius: 150, label: 'L’hérédité' }],
};

// ── 3. Les trois outils du sens de variation (SU4) ───────────────────────────

const R31 = repere(60, 162, 220, 138, -0.4, 5.6, 0, 4);
const R32 = repere(355, 162, 220, 138, -0.4, 5.6, 0, 4);
const R33 = repere(650, 162, 210, 138, 0, 2.3, 0, 2.3);
const v1 = (n: number) => 3 - 2 / (n + 1);           // croissante : u_{n+1} − u_n > 0
const v2 = (n: number) => 3.6 * 0.6 ** n;             // termes > 0, u_{n+1} / u_n = 0,6 < 1
const f3 = (x: number) => (2 * x) / (x + 1);          // la fonction du cours : f(x) ≤ x sur [1 ; 2]

export const MATH_CH3_CROQUIS_TROIS_OUTILS_VARIATION: ScientificSchema = {
  id: 'math_ch3_croquis_trois_outils_variation',
  title: 'Croquis — Sens de variation d’une suite : trois outils',
  subject: 'math',
  keywords: ['sens de variation', 'suite croissante', 'suite décroissante', 'monotone', 'signe de u_{n+1} − u_n', 'quotient u_{n+1}/u_n', 'signe de f(x) − x', 'تغيرات متتالية'],
  metadata: META('Sens de variation d’une suite',
    ['Choisir l’outil : différence, quotient comparé à 1 (termes positifs) ou signe de f(x) − x', 'Conclure croissante ou décroissante pour tout n'],
    ['montrer les trois méthodes du sens de variation', 'expliquer le signe de f(x) − x sur la courbe'],
    ['Trois colonnes', 'Points calculés d’une suite croissante, puis d’une suite géométrique positive', 'Courbe de 2x/(x + 1) sous la droite y = x sur [1 ; 2]', 'Piège : f croissante ne donne pas le sens de (u_n)']),
  category: 'comparison', viewBox: '0 0 900 540',
  layers: [
    { id: 'titres', label: 'Trois outils', delay: 0, svgContent: `${pencilDefs('m3v')}
      ${t(170, 40, '① la différence', { taille: 23, couleur: P.control, ancre: 'middle' })}
      ${t(465, 40, '② le quotient', { taille: 23, couleur: P.control, ancre: 'middle' })}
      ${t(755, 40, '③ si u_{n+1} = f(u_n)', { taille: 23, couleur: P.control, ancre: 'middle' })}
      ${t(170, 80, 'signe de u_{n+1} − u_n', { taille: 20, ancre: 'middle' })}
      ${t(465, 80, 'u_n > 0 : comparer', { taille: 20, ancre: 'middle' })}
      ${eq(445, 118, '', 'u_{n+1}', 'u_n', 'à 1', { taille: 20 })}
      ${t(755, 80, 'signe de f(x) − x', { taille: 20, ancre: 'middle' })}
      ${t(755, 108, 'sur I qui contient les u_n', { taille: 18, ancre: 'middle' })}
      <path d="M318 30 L318 470 M612 30 L612 470" stroke="${P.muted}" stroke-width="2" stroke-dasharray="6 6"/>` },
    { id: 'graphes', label: 'Trois exemples calculés', delay: 450, svgContent: `
      ${axes(R31, { nomx: 'n', fl: 'url(#m3v-arrow)' })}${points(R31, v1, 0, 5, P.observed)}
      ${axes(R32, { nomx: 'n', fl: 'url(#m3v-arrow)' })}${points(R32, v2, 0, 5, P.observed)}
      ${axes(R33, { nomx: 'x', gx: [[1, '1'], [2, '2']], fl: 'url(#m3v-arrow)' })}
      <path d="M${R33.X(0)} ${R33.Y(0)} L${R33.X(2.2)} ${R33.Y(2.2)}" stroke="${P.ink}" stroke-width="2"/>
      ${t(R33.X(1.55), R33.Y(2.2) + 4, 'y = x', { taille: 16 })}
      <path d="${chemin(R33, f3, 0, 2.25)}" fill="none" stroke="${P.observed}" stroke-width="3"/>
      <path d="${chemin(R33, (x) => x, 1, 2, 10)} L${R33.X(2)} ${R33.Y(f3(2))} ${chemin(R33, f3, 2, 1, 20).replace(/^M/, 'L')} Z" fill="${P.control}" fill-opacity="0.25" stroke="none"/>` },
    { id: 'conclusions', label: 'Conclusions', delay: 900, svgContent: `
      ${t(60, 350, 'u_{n+1} − u_n ≥ 0 pour tout n', { taille: 19 })}
      ${t(60, 384, '⇒ croissante', { taille: 21, couleur: P.positive })}
      ${t(60, 420, '≤ 0 ⇒ décroissante', { taille: 19, couleur: P.positive })}
      ${eq(415, 350, 'ici', 'u_{n+1}', 'u_n', '= 0,6 ≤ 1', { taille: 19 })}
      ${t(350, 384, '⇒ décroissante', { taille: 21, couleur: P.positive })}
      ${t(350, 420, '(u_n > 0 obligatoire)', { taille: 18, couleur: P.alert })}
      ${t(640, 350, 'sur [1 ; 2] : f(x) ≤ x', { taille: 19 })}
      ${t(640, 384, 'u_{n+1} − u_n = f(u_n) − u_n ≤ 0', { taille: 18 })}
      ${t(640, 420, '⇒ décroissante', { taille: 21, couleur: P.positive })}` },
    { id: 'piege', label: 'Le piège', delay: 1350, svgContent: `
      <rect x="90" y="462" width="720" height="58" rx="10" fill="none" stroke="${P.alert}" stroke-width="2.5"/>
      ${t(450, 498, '⚠ « f croissante » ne veut pas dire « (u_n) croissante »', { taille: 21, couleur: P.alert, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'diff', x: 40, y: 20, width: 270, height: 420, label: 'La différence', description: 'On étudie le signe de u_{n+1} − u_n pour tout n.', color: P.control },
    { id: 'quot', x: 330, y: 20, width: 270, height: 420, label: 'Le quotient', description: 'Seulement si tous les termes sont strictement positifs : on compare u_{n+1}/u_n à 1.', color: P.control },
    { id: 'fx', x: 625, y: 20, width: 260, height: 420, label: 'Signe de f(x) − x', description: 'Courbe sous la droite y = x sur I : f(x) ≤ x, donc u_{n+1} ≤ u_n.', color: P.control },
  ],
  highlights: [{ id: 'zone', cx: R33.X(1.5), cy: R33.Y(1.35), radius: 60, label: 'Courbe sous la droite' }],
};

// ── 4. La suite auxiliaire, en chaîne (SU5) ──────────────────────────────────

export const MATH_CH3_CROQUIS_SUITE_AUXILIAIRE: ScientificSchema = {
  id: 'math_ch3_croquis_suite_auxiliaire',
  title: 'Croquis — Suite auxiliaire : de v_n géométrique à u_n en fonction de n',
  subject: 'math',
  keywords: ['suite auxiliaire', 'v_n = u_n − ℓ', 'montrer que v_n est géométrique', 'v_{n+1} = q v_n', 'exprimer u_n en fonction de n', 'suite homographique', 'متتالية مساعدة'],
  metadata: META('La suite auxiliaire',
    ['Calculer v_{n+1} et le ramener à q × v_n', 'Revenir de v_n = v_0q^n à u_n, puis à la limite'],
    ['montrer la méthode de la suite auxiliaire en chaîne', 'expliquer pourquoi on factorise par q'],
    ['Énoncé : u_0 = 17, u_{n+1} = ¼u_n + 12, v_n = u_n − 16', 'Calcul de v_{n+1} jusqu’à ¼v_n', 'v_n = v_0 × (¼)^n', 'u_n = 16 + (¼)^n et la limite', 'Le cas homographique : même chemin']),
  category: 'process', viewBox: '0 0 900 540',
  layers: [
    { id: 'enonce', label: 'Énoncé', delay: 0, svgContent: `${pencilDefs('m3x')}
      ${t(40, 40, 'u_0 = 17,  u_{n+1} = ¼ u_n + 12,  v_n = u_n − 16', { taille: 23, couleur: P.control })}
      ${t(40, 74, '(u_n) n’est ni arithmétique ni géométrique : on passe par (v_n)', { taille: 18, couleur: P.muted })}` },
    { id: 'calcul', label: 'v_{n+1} = q v_n', delay: 450, svgContent: `
      <rect x="30" y="92" width="500" height="200" rx="12" fill="none" stroke="${P.observed}" stroke-width="2.5"/>
      ${t(50, 124, '① v_{n+1} en fonction de v_n', { taille: 21, couleur: P.observed })}
      ${t(50, 160, 'v_{n+1} = u_{n+1} − 16', { taille: 20 })}
      ${t(50, 194, '= ¼ u_n + 12 − 16 = ¼ u_n − 4', { taille: 20 })}
      ${t(50, 228, '= ¼ (u_n − 16) = ¼ v_n', { taille: 21, couleur: P.positive })}
      ${t(50, 266, 'géométrique, q = ¼,  v_0 = u_0 − 16 = 1', { taille: 19, couleur: P.positive })}
      ${t(365, 228, '← on factorise par ¼', { taille: 16, couleur: P.control })}` },
    { id: 'retour', label: 'Retour à u_n', delay: 900, svgContent: `
      <path d="M530 190 L570 190" stroke="${P.ink}" stroke-width="2.5" marker-end="url(#m3x-arrow)"/>
      <rect x="575" y="92" width="300" height="200" rx="12" fill="none" stroke="${P.positive}" stroke-width="2.5"/>
      ${t(595, 124, '② v_n, puis u_n', { taille: 21, couleur: P.positive })}
      ${t(595, 162, 'v_n = v_0 × q^n = (¼)^n', { taille: 20 })}
      ${t(595, 198, 'u_n = v_n + 16', { taille: 20 })}
      ${t(595, 234, 'u_n = 16 + (¼)^n', { taille: 22, couleur: P.positive })}
      ${t(595, 272, '−1 < ¼ < 1 ⇒ lim u_n = 16', { taille: 18, couleur: P.positive })}` },
    { id: 'homographique', label: 'Le cas en fraction', delay: 1350, svgContent: `
      <rect x="30" y="312" width="845" height="120" rx="12" fill="none" stroke="${P.reference}" stroke-width="2.5"/>
      ${t(50, 350, 'Même chemin si', { taille: 19, couleur: P.reference })}${eq(318, 350, 'u_{n+1} =', 'a u_n + b', 'c u_n + d', '', { taille: 19, couleur: P.reference })}${eq(600, 350, 'et  v_n =', 'u_n − α', 'u_n − β', ':', { taille: 19, couleur: P.reference })}
      ${t(50, 390, 'remplacer u_{n+1} en haut ET en bas, réduire au même dénominateur,', { taille: 19 })}
      ${t(50, 420, 'simplifier jusqu’à obtenir q × v_n (ou v_n + r : arithmétique).', { taille: 19 })}` },
    { id: 'piege', label: 'Les pièges', delay: 1800, svgContent: `
      <rect x="30" y="450" width="845" height="74" rx="10" fill="none" stroke="${P.alert}" stroke-width="2.5"/>
      ${t(452, 480, '⚠ v_0 = u_0 − 16 = 1, pas u_0 = 17', { taille: 19, couleur: P.alert, ancre: 'middle' })}
      ${t(452, 510, '⚠ on veut q × v_n : écrire ¼ u_n − 4 ne suffit pas, il faut faire apparaître v_n', { taille: 18, couleur: P.alert, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'calc', x: 30, y: 92, width: 500, height: 200, label: 'Montrer que v_n est géométrique', description: 'On calcule v_{n+1}, on remplace u_{n+1}, on factorise pour retrouver v_n.', color: P.observed },
    { id: 'ret', x: 575, y: 92, width: 300, height: 200, label: 'Revenir à u_n', description: 'v_n = v_0q^n, puis u_n = v_n + 16, puis la limite avec q^n.', color: P.positive },
  ],
  highlights: [{ id: 'factor', cx: 200, cy: 222, radius: 90, label: 'Factoriser par q' }],
};

// ── 5. Les quatre cas de q^n (SU6) ────────────────────────────────────────────

const Q = [
  { q: 1.5, R: repere(50, 110, 170, 150, -0.4, 7.5, -1.6, 4.4), titre: 'q > 1', res: 'lim q^n = +∞', ex: 'ex. q = 1,5', c: P.positive },
  { q: 1, R: repere(270, 110, 170, 150, -0.4, 7.5, -1.6, 4.4), titre: 'q = 1', res: 'lim q^n = 1', ex: 'q^n = 1', c: P.positive },
  { q: 0.6, R: repere(490, 110, 170, 150, -0.4, 7.5, -1.6, 4.4), titre: '−1 < q < 1', res: 'lim q^n = 0', ex: 'q = 0,6 et q = −0,6', c: P.positive },
  { q: -1.3, R: repere(710, 110, 170, 150, -0.4, 7.5, -2.6, 3.4), titre: 'q ≤ −1', res: 'pas de limite', ex: 'ex. q = −1,3', c: P.alert },
];
const panneauQ = Q.map(({ q, R, titre, ex }) => `
  ${t(R.x0 + R.w / 2, 50, titre, { taille: 23, couleur: P.control, ancre: 'middle' })}
  ${t(R.x0 + R.w / 2, 82, ex, { taille: 17, couleur: P.muted, ancre: 'middle' })}
  ${axes(R, { nomx: 'n', gy: [[1, '1']], fl: 'url(#m3q-arrow)' })}
  ${points(R, (n) => q ** n, 0, 7, P.observed, 4.5)}
  ${q === 0.6 ? points(R, (n) => (-0.6) ** n, 1, 7, P.reference, 4.5) : ''}
  ${q === 1.5 ? `<path d="M${R.X(4.6)} ${R.Y(4)} L${R.X(5.4)} ${R.y0 - 6}" stroke="${P.observed}" stroke-width="2" marker-end="url(#m3q-arrow)"/>` : ''}`).join('');

export const MATH_CH3_CROQUIS_QN_QUATRE_CAS: ScientificSchema = {
  id: 'math_ch3_croquis_qn_quatre_cas',
  title: 'Croquis — Limite de q^n : les quatre cas, points calculés',
  subject: 'math',
  keywords: ['limite de q puissance n', 'q^n', 'q^n', 'suite géométrique limite', 'q entre −1 et 1', 'q supérieur à 1', 'pas de limite', 'suite de référence', 'نهاية متتالية'],
  metadata: META('Limites des suites de référence',
    ['Donner la limite de q^n selon la place de q', 'Reconnaître le cas sans limite (q ≤ −1)'],
    ['montrer les quatre cas de q^n', 'expliquer pourquoi q négatif oscille'],
    ['Quatre repères', 'Points calculés de q^n pour q = 1,5 ; 1 ; 0,6 et −0,6 ; −1,3', 'Axe des q colorié par cas', 'Conclusions']),
  category: 'comparison', viewBox: '0 0 900 540',
  layers: [
    { id: 'panneaux', label: 'Quatre cas', delay: 0, svgContent: `${pencilDefs('m3q')}${panneauQ}` },
    { id: 'resultats', label: 'Les limites', delay: 500, svgContent: Q.map(({ R, res, c }) => t(R.x0 + R.w / 2, 310, res, { taille: 21, couleur: c, ancre: 'middle' })).join('') },
    { id: 'axe_q', label: 'L’axe des q', delay: 1000, svgContent: (() => {
      const A = repere(80, 380, 740, 10, -2.5, 2.5, 0, 1), y = 400;
      return `<path d="M${A.X(-2.5)} ${y} L${A.X(2.5) + 10} ${y}" stroke="${P.muted}" stroke-width="2" marker-end="url(#m3q-arrow)"/>
        <path d="M${A.X(-2.45)} ${y} L${A.X(-1)} ${y}" stroke="${P.alert}" stroke-width="7" stroke-opacity="0.7"/>
        <path d="M${A.X(-1) + 6} ${y} L${A.X(1) - 6} ${y}" stroke="${P.positive}" stroke-width="7" stroke-opacity="0.7"/>
        <path d="M${A.X(1) + 6} ${y} L${A.X(2.45)} ${y}" stroke="${P.observed}" stroke-width="7" stroke-opacity="0.7"/>
        ${[-1, 0, 1].map((v) => `<path d="M${A.X(v)} ${y - 8} L${A.X(v)} ${y + 8}" stroke="${P.ink}" stroke-width="2"/>` + t(A.X(v), y + 32, String(v).replace('-', '−'), { taille: 19, ancre: 'middle' })).join('')}
        <circle cx="${A.X(1)}" cy="${y}" r="6" fill="${P.control}"/>
        ${t(A.X(2.55), y + 6, 'q', { taille: 19, couleur: P.muted })}
        ${t(A.X(-1.75), y - 18, 'pas de limite', { taille: 18, couleur: P.alert, ancre: 'middle' })}
        ${t(A.X(0), y - 18, 'q^n → 0', { taille: 18, couleur: P.positive, ancre: 'middle' })}
        ${t(A.X(1), y - 18, '1', { taille: 18, couleur: P.control, ancre: 'middle' })}
        ${t(A.X(1.75), y - 18, 'q^n → +∞', { taille: 18, couleur: P.observed, ancre: 'middle' })}`;
    })() },
    { id: 'piege', label: 'Le piège', delay: 1500, svgContent: `
      <rect x="110" y="458" width="680" height="62" rx="10" fill="none" stroke="${P.alert}" stroke-width="2.5"/>
      ${t(450, 496, '⚠ q = −0,6 : les termes changent de signe mais tendent vers 0', { taille: 20, couleur: P.alert, ancre: 'middle' })}` },
  ],
  annotations: Q.map(({ R, titre, res }, i) => ({ id: `cas${i + 1}`, x: R.x0 - 20, y: 25, width: R.w + 30, height: 300, label: titre, description: res, color: P.control })),
  highlights: [{ id: 'axe', cx: 450, cy: 400, radius: 120, label: 'La place de q décide' }],
};

// ── 6. Les critères de convergence et de comparaison (SU7, SU8) ──────────────

const C1 = repere(60, 66, 330, 140, -0.4, 10.5, 0, 3.2);
const C2 = repere(510, 66, 330, 140, -0.4, 10.5, 0, 3.2);
const C3 = repere(60, 328, 330, 132, -0.4, 10.5, 0, 3.2);
const C4 = repere(510, 328, 330, 132, -0.4, 10.5, 0, 6.5);
const mont = (n: number) => 2.4 - 1.8 * 0.72 ** n;     // croissante, majorée par 3, limite 2,4 (< 3)
const bas = (n: number) => 1.6 - 1.2 / (n + 1), haut = (n: number) => 1.6 + 1.2 / (n + 1);
const coince = (n: number) => 1.6 + ((-1) ** n * 0.7) / (n + 1);
const ecart = (n: number) => 1.2 * 0.75 ** n, proche = (n: number) => 1.6 + (-1) ** n * 1.2 * 0.7 ** n;
const vInf = (n: number) => 0.5 * n, uInf = (n: number) => 0.5 * n + 1 + (-1) ** n * 0.6;

export const MATH_CH3_CROQUIS_CRITERES_CONVERGENCE: ScientificSchema = {
  id: 'math_ch3_croquis_criteres_convergence',
  title: 'Croquis — Converger : monotone et bornée, gendarmes, écart, minoration',
  subject: 'math',
  keywords: ['suite convergente', 'croissante et majorée', 'décroissante et minorée', 'théorème des gendarmes', 'critère de comparaison', '|u_n − ℓ| ≤ v_n', 'u_n ≥ v_n', 'encadrement limite', 'تقارب متتالية'],
  metadata: META('Convergence et comparaison',
    ['Justifier qu’une suite converge (monotone et bornée)', 'Conclure une limite par comparaison'],
    ['montrer les critères de convergence d’une suite', 'expliquer que le majorant n’est pas la limite', 'montrer le théorème des gendarmes sur des points'],
    ['Quatre repères', 'Croissante majorée par 3 (limite 2,4)', 'Gendarmes v_n ≤ u_n ≤ w_n', 'Bande ℓ ± v_n qui se resserre', 'u_n ≥ v_n → +∞']),
  category: 'comparison', viewBox: '0 0 900 540',
  layers: [
    { id: 'monotone', label: 'Monotone et bornée', delay: 0, svgContent: `${pencilDefs('m3c')}
      ${t(40, 34, '① croissante + majorée ⇒ converge', { taille: 20, couleur: P.control })}
      ${axes(C1, { nomx: 'n', fl: 'url(#m3c-arrow)' })}
      <path d="M${C1.X(0)} ${C1.Y(3)} L${C1.X(10.3)} ${C1.Y(3)}" stroke="${P.alert}" stroke-width="2" stroke-dasharray="8 6"/>${t(C1.X(10.3), C1.Y(3) - 8, 'M = 3', { taille: 17, couleur: P.alert, ancre: 'end' })}
      <path d="M${C1.X(0)} ${C1.Y(2.4)} L${C1.X(10.3)} ${C1.Y(2.4)}" stroke="${P.positive}" stroke-width="2" stroke-dasharray="3 5"/>${t(C1.X(10.3), C1.Y(2.4) + 22, 'ℓ = 2,4', { taille: 17, couleur: P.positive, ancre: 'end' })}
      ${points(C1, mont, 0, 10, P.observed)}
      ${t(70, 250, '⚠ M n’est pas forcément ℓ : ℓ ≤ M', { taille: 18, couleur: P.alert })}` },
    { id: 'gendarmes', label: 'Gendarmes', delay: 450, svgContent: `
      ${t(490, 34, '② v_n ≤ u_n ≤ w_n, même limite ℓ', { taille: 20, couleur: P.control })}
      ${axes(C2, { nomx: 'n', fl: 'url(#m3c-arrow)' })}
      ${points(C2, haut, 0, 10, P.reference, 3.5)}${points(C2, bas, 0, 10, P.reference, 3.5)}${points(C2, coince, 0, 10, P.observed)}
      <path d="M${C2.X(0)} ${C2.Y(1.6)} L${C2.X(10.3)} ${C2.Y(1.6)}" stroke="${P.positive}" stroke-width="1.5" stroke-dasharray="3 5"/>
      ${t(C2.X(0) + 12, C2.Y(haut(0)) + 4, 'w_n', { taille: 17, couleur: P.reference })}${t(C2.X(0) + 12, C2.Y(bas(0)) + 4, 'v_n', { taille: 17, couleur: P.reference })}
      ${t(520, 250, '⇒ lim u_n = ℓ', { taille: 20, couleur: P.positive })}` },
    { id: 'ecart', label: 'Écart', delay: 900, svgContent: `
      ${t(40, 298, '③ |u_n − ℓ| ≤ v_n et v_n → 0', { taille: 20, couleur: P.control })}
      <path d="M${C3.X(0)} ${C3.Y(1.6)} L${C3.X(10.3)} ${C3.Y(1.6)}" stroke="${P.positive}" stroke-width="1.5" stroke-dasharray="3 5"/>${t(C3.X(0) - 8, C3.Y(1.6) + 6, 'ℓ', { taille: 18, couleur: P.positive, ancre: 'end' })}
      ${axes(C3, { nomx: 'n', fl: 'url(#m3c-arrow)' })}
      <path d="${chemin(C3, (x) => 1.6 + ecart(x), 0, 10.2)} ${chemin(C3, (x) => 1.6 - ecart(x), 10.2, 0).replace(/^M/, 'L')} Z" fill="${P.reference}" fill-opacity="0.18" stroke="${P.reference}" stroke-width="1.2"/>
      ${points(C3, proche, 0, 10, P.observed)}
      ${t(C3.X(10.3), C3.Y(1.6) - 30, 'ℓ ± v_n', { taille: 17, couleur: P.reference, ancre: 'end' })}
      ${t(70, 512, '⇒ lim u_n = ℓ', { taille: 20, couleur: P.positive })}` },
    { id: 'minoration', label: 'Minoration', delay: 1350, svgContent: `
      ${t(490, 298, '④ u_n ≥ v_n et v_n → +∞', { taille: 20, couleur: P.control })}
      ${axes(C4, { nomx: 'n', fl: 'url(#m3c-arrow)' })}
      ${points(C4, vInf, 0, 10, P.reference, 4)}${points(C4, uInf, 0, 10, P.observed)}
      ${t(C4.X(9.4), C4.Y(vInf(9.4)) + 24, 'v_n', { taille: 17, couleur: P.reference })}
      ${t(520, 512, '⇒ lim u_n = +∞', { taille: 20, couleur: P.positive })}` },
  ],
  annotations: [
    { id: 'mono', x: 30, y: 10, width: 420, height: 265, label: 'Monotone et bornée', description: 'Croissante et majorée (ou décroissante et minorée) : la suite converge, vers une limite ℓ ≤ M.', color: P.control },
    { id: 'gend', x: 480, y: 10, width: 410, height: 265, label: 'Gendarmes', description: 'Coincée entre deux suites de même limite ℓ : elle tend vers ℓ.', color: P.control },
    { id: 'ecart', x: 30, y: 278, width: 420, height: 250, label: 'Écart à ℓ', description: '|u_n − ℓ| ≤ v_n avec v_n → 0 : la bande se resserre, u_n → ℓ.', color: P.control },
    { id: 'mino', x: 480, y: 278, width: 410, height: 250, label: 'Minoration', description: 'u_n ≥ v_n avec v_n → +∞ : u_n → +∞.', color: P.control },
  ],
  highlights: [{ id: 'plafond', cx: C1.X(8), cy: C1.Y(2.7), radius: 60, label: 'Le plafond n’est pas la limite' }],
};

// ── 7. La carte de l'étude de u_{n+1} = f(u_n) (SU10) ────────────────────────────

const RF = repere(55, 70, 330, 330, 0, 4.2, 0, 4.2);
const gN = (x: number) => (4 * x + 3) / (x + 2);   // national : u_0 = 1, I = [1 ; 3], ℓ = 3

export const MATH_CH3_CROQUIS_ETUDE_F_UN: ScientificSchema = {
  id: 'math_ch3_croquis_etude_f_un',
  title: 'Croquis — Étudier u_{n+1} = f(u_n) : encadrement, sens, convergence, limite',
  subject: 'math',
  keywords: ['u_{n+1} = f(u_n)', 'suite récurrente', 'escalier', 'intervalle stable', 'f(I) ⊂ I', 'f(ℓ) = ℓ', 'première bissectrice', 'construction graphique des termes', 'limite d’une suite récurrente'],
  metadata: META('La suite u_{n+1} = f(u_n)',
    ['Enchaîner les quatre questions : encadrement, sens de variation, convergence, limite', 'Vérifier les conditions avant de résoudre f(ℓ) = ℓ'],
    ['montrer le plan d’étude d’une suite u_{n+1} = f(u_n)', 'montrer l’escalier et le point où la courbe coupe y = x'],
    ['Courbe de g(x) = (4x + 3)/(x + 2) et droite y = x', 'Escalier calculé depuis u_0 = 1', 'Quatre étapes numérotées', 'Choix de ℓ = 3 dans I']),
  category: 'process', viewBox: '0 0 900 540',
  layers: [
    { id: 'graphe', label: 'Courbe, droite, escalier', delay: 0, svgContent: `${pencilDefs('m3f')}
      ${t(40, 40, 'u_0 = 1,  u_{n+1} = g(u_n),', { taille: 22, couleur: P.control })}${eq(420, 40, 'g(x) =', '4x + 3', 'x + 2', '', { taille: 22, couleur: P.control })}
      ${axes(RF, { nomx: 'x', nomy: 'y', gx: [[1, '1'], [2, '2'], [3, '3'], [4, '4']], gy: [[1, '1'], [2, '2'], [3, '3'], [4, '4']], fl: 'url(#m3f-arrow)' })}
      <path d="M${RF.X(0)} ${RF.Y(0)} L${RF.X(4.1)} ${RF.Y(4.1)}" stroke="${P.ink}" stroke-width="2"/>${t(RF.X(3.55), RF.Y(4.1) + 4, 'y = x', { taille: 17 })}
      <path d="${chemin(RF, gN, 0, 4.15)}" fill="none" stroke="${P.observed}" stroke-width="3"/>${t(RF.X(0.15), RF.Y(gN(0.4)) - 12, 'C_g', { taille: 20, couleur: P.observed })}
      <path d="${escalier(RF, gN, 1, 5)}" fill="none" stroke="${P.control}" stroke-width="2.2"/>
      <circle cx="${RF.X(1)}" cy="${RF.Y(0)}" r="6" fill="${P.control}"/>${t(RF.X(1), RF.Y(0) + 44, 'u_0', { taille: 17, couleur: P.control, ancre: 'middle' })}
      <circle cx="${RF.X(3)}" cy="${RF.Y(3)}" r="12" fill="none" stroke="${P.positive}" stroke-width="2.5"/>
      <path d="M${RF.X(1)} ${RF.Y(0) - 3} L${RF.X(3)} ${RF.Y(0) - 3}" stroke="${P.positive}" stroke-width="6" stroke-opacity="0.6"/>${t(RF.X(2), RF.Y(0) - 12, 'I = [1 ; 3]', { taille: 17, couleur: P.positive, ancre: 'middle' })}` },
    { id: 'etape1', label: '① Encadrement', delay: 450, svgContent: `
      ${t(430, 92, '① récurrence : 1 ≤ u_n ≤ 3', { taille: 21, couleur: P.control })}
      ${eq(656, 126, 'g croissante sur I, g(1) =', '7', '3', ', g(3) = 3', { taille: 18 })}` },
    { id: 'etape2', label: '② Sens', delay: 900, svgContent: `
      ${t(430, 176, '② sens : signe de g(x) − x sur I', { taille: 21, couleur: P.control })}
      ${t(460, 206, 'g(x) − x ≥ 0 : courbe au-dessus de y = x', { taille: 18 })}${t(460, 232, 'donc u_{n+1} ≥ u_n : croissante', { taille: 18 })}` },
    { id: 'etape3', label: '③ Convergence', delay: 1350, svgContent: `
      ${t(430, 274, '③ croissante et majorée par 3', { taille: 21, couleur: P.control })}
      ${t(460, 302, 'donc (u_n) converge vers ℓ', { taille: 18 })}` },
    { id: 'etape4', label: '④ Limite', delay: 1800, svgContent: `
      ${t(430, 350, '④ g continue sur I, g(I) ⊂ I, u_0 ∈ I', { taille: 20, couleur: P.control })}
      ${t(460, 380, 'ℓ = g(ℓ) : ℓ = −1 ou ℓ = 3', { taille: 18 })}
      ${t(460, 408, 'ℓ ∈ I, donc lim u_n = 3', { taille: 21, couleur: P.positive })}
      <rect x="420" y="438" width="460" height="80" rx="10" fill="none" stroke="${P.alert}" stroke-width="2.5"/>
      ${t(650, 470, '⚠ écrire les conditions AVANT ℓ = g(ℓ)', { taille: 19, couleur: P.alert, ancre: 'middle' })}
      ${t(650, 502, '⚠ garder la solution qui est dans I', { taille: 19, couleur: P.alert, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'graphe', x: 30, y: 50, width: 380, height: 420, label: 'L’escalier', description: 'Les marches montent de u_0 = 1 et se tassent vers le point (3 ; 3) où la courbe coupe y = x.', color: P.observed },
    { id: 'plan', x: 420, y: 60, width: 460, height: 360, label: 'Le plan en quatre questions', description: 'Encadrement par récurrence, sens par g(x) − x, convergence, limite par ℓ = g(ℓ) dans I.', color: P.control },
  ],
  highlights: [{ id: 'point', cx: RF.X(3), cy: RF.Y(3), radius: 30, label: 'Le point (3 ; 3)' }],
};
