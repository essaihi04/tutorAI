/**
 * Croquis et schémas de la banque du tuteur pour le cours « phys_ch4_radioactivite » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Les courbes (N(t), a/a₀, vallée de stabilité) et les valeurs numériques sont CALCULÉES ici, jamais dessinées à la main.
 * Couleurs du cours : proton rose, neutron gris-bleu, électron bleu ciel, positon jaune-orangé, γ violet ;
 * zones du diagramme (N, Z) : β⁻ bleu, β⁺ orange, α jaune (comme physics/radioactivite-tableau/segre.html).
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, pencilDefs } from '../pencilPalette';

const COURS = 'phys_ch4_radioactivite';
const CHAPITRE = 'Décroissance radioactive';
const COUL = { p: '#f472b6', n: '#8fa3b8', e: '#60c8fa', pos: '#fbbf24', g: '#c084fc', bm: '#60a5fa', bp: '#fb923c', a: '#facc15' };

/* ── Petits outils SVG ─────────────────────────────────────────────────────── */
/** Base avec indice : N_A, N_P… (le reste de la ligne remonte à la ligne de base). */
const ind = (b: string, i: string, reste = ''): string => `${b}<tspan dy="5" font-size="13">${i}</tspan><tspan dy="-5">${reste || '&#8203;'}</tspan>`;
const f2 = (v: number, d = 2): string => v.toFixed(d).replace('.', ',');
const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
/** v en écriture scientifique française : 4,60·10¹⁸. */
function sci(v: number, d = 2): string {
  const e = Math.floor(Math.log10(Math.abs(v)));
  return `${f2(v / 10 ** e, d)}·10${String(e).split('').map(c => SUP[c]).join('')}`;
}
function txt(x: number, y: number, s: string, size = 20, fill: string = P.ink, anchor = 'start', extra = ''): string {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-family="${FONT}" text-anchor="${anchor}" ${extra}>${s}</text>`;
}
/** Notation ᴬ_Z X : A en haut et Z en bas, alignés à droite contre le symbole ; renvoie [svg, x de fin]. */
function nuc(x: number, y: number, A: string | number, Z: string | number, X: string, size = 22, fill: string = P.ink, fillAZ: string = P.control): [string, number] {
  const p = size * 0.6, w = Math.max(String(A).length, String(Z).length) * p * 0.56 + 2;
  const s = txt(x + w, y - size * 0.42, String(A), p, fillAZ, 'end') + txt(x + w, y + size * 0.22, String(Z).replace('-', '−'), p, fillAZ, 'end') + txt(x + w + 1, y, X, size, fill);
  return [s, x + w + 1 + X.length * size * 0.55];
}
/** Une équation « [A,Z]X → [A,Z]Y + … » écrite à partir de x ; renvoie [svg, x de fin]. */
function eq(x: number, y: number, s: string, size = 22, fill: string = P.ink, fillAZ: string = P.control): [string, number] {
  let out = '', px = x; const re = /\[(-?\w+),(-?\w+)\]([A-Za-z*]+)/g; let i = 0, m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    const t = s.slice(i, m.index); if (t) { out += txt(px, y, t.replace(/ /g, '&#160;'), size, fill); px += t.length * size * 0.5; }
    const [sv, xe] = nuc(px, y, m[1], m[2], m[3], size, fill, fillAZ); out += sv; px = xe; i = re.lastIndex;
  }
  const t = s.slice(i); if (t) { out += txt(px, y, t.replace(/ /g, '&#160;'), size, fill); px += t.length * size * 0.5; }
  return [out, px];
}
/** Fraction : numérateur au-dessus d'un trait, dénominateur dessous, centrés sur cx (y = ligne de base du trait). */
function frac(cx: number, y: number, num: string, den: string, size = 20, fill: string = P.ink, w = 0): string {
  const L = w || Math.max(num.length, den.length) * size * 0.52 + 8;
  return txt(cx, y - 6, num, size, fill, 'middle') + `<line x1="${cx - L / 2}" y1="${y}" x2="${cx + L / 2}" y2="${y}" stroke="${fill}" stroke-width="1.8"/>` + txt(cx, y + size + 2, den, size, fill, 'middle');
}
/** Sphère peinte (dégradé radial défini dans defsSpheres). */
const bille = (pre: string, cx: number, cy: number, r: number, k: 'p' | 'n' | 'e' | 'pos'): string =>
  `<ellipse cx="${cx + r * 0.22}" cy="${cy + r * 0.32}" rx="${r}" ry="${r * 0.9}" fill="rgba(0,0,0,.3)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${pre}-${k})"/>`;
function defsSpheres(pre: string): string {
  const g = (k: string, a: string, b: string, c: string) => `<radialGradient id="${pre}-${k}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
  return `<defs>${g('p', '#fde2ef', '#f472b6', '#9d174d')}${g('n', '#e3ebf3', '#8fa3b8', '#3a4757')}${g('e', '#e0f2fe', '#60c8fa', '#0c4a6e')}${g('pos', '#fff7cc', '#fbbf24', '#a8520a')}</defs>`;
}
const alphaPeinte = (pre: string, x: number, y: number, r = 9): string =>
  ([[-1, -1, 'p'], [1, -1, 'n'], [-1, 1, 'n'], [1, 1, 'p']] as const).map(([u, v, k]) => bille(pre, x + u * r * 0.8, y + v * r * 0.8, r, k)).join('');
function ondeGamma(x: number, y: number, L = 90): string {
  const pts: string[] = [];
  for (let s = 0; s <= L; s += 2) pts.push(`${(x + s).toFixed(1)},${(y + 9 * Math.sin(Math.PI * s / L) * Math.sin(s / 5)).toFixed(1)}`);
  return `<polyline points="${pts.join(' ')}" fill="none" stroke="${COUL.g}" stroke-width="3" stroke-linecap="round"/>`;
}
/** Chemin d'une fonction échantillonnée (coordonnées écran déjà calculées). */
function chemin(fx: (u: number) => [number, number], n = 120): string {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) { const [x, y] = fx(i / n); pts.push(`${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`); }
  return pts.join(' ');
}
function meta(lesson: string, objectifs: string[], intents: string[], etapes: string[]) {
  return {
    courseId: COURS, chapter: CHAPITRE, lesson, visualStyle: 'pencil' as const, resourceRole: 'teacher_sketch' as const,
    paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed' as const,
    learningObjectives: objectifs, llmIntents: intents, drawingSteps: etapes,
  };
}

/* ═══ 1. Les quatre désintégrations côte à côte ═══════════════════════════════ */
const Q = 'ra4q';
const COLS = [
  { x: 20, titre: 'α', c: COUL.a, part: 'noyau d’hélium', nota: ['4', '2', 'He'], dA: 'A − 4', dZ: 'Z − 2', dedans: 'noyaux lourds (Z > 82)', e1: '[210,84]Po →', e2: '[206,82]Pb + [4,2]He' },
  { x: 255, titre: 'β⁻', c: COUL.bm, part: 'électron', nota: ['0', '-1', 'e'], dA: 'A inchangé', dZ: 'Z + 1', dedans: '[1,0]n → [1,1]p + [0,-1]e', e1: '[14,6]C →', e2: '[14,7]N + [0,-1]e' },
  { x: 490, titre: 'β⁺', c: COUL.bp, part: 'positon', nota: ['0', '1', 'e'], dA: 'A inchangé', dZ: 'Z − 1', dedans: '[1,1]p → [1,0]n + [0,1]e', e1: '[30,15]P →', e2: '[30,14]Si + [0,1]e' },
  { x: 725, titre: 'γ', c: COUL.g, part: 'rayonnement γ', nota: ['', '', 'γ'], dA: 'A inchangé', dZ: 'Z inchangé', dedans: 'noyau fils excité Y*', e1: '[206,82]Pb* →', e2: '[206,82]Pb + γ' },
];
const W4 = 215;
function colonne4(k: number, part: 'cadre' | 'particule' | 'bilan' | 'dedans' | 'exemple'): string {
  const C = COLS[k], cx = C.x + W4 / 2;
  if (part === 'cadre') return `<rect x="${C.x}" y="62" width="${W4}" height="380" rx="14" fill="none" stroke="${C.c}" stroke-width="2.4" stroke-dasharray="${k === 3 ? '8 6' : ''}"/>` + txt(cx, 104, C.titre, 38, C.c, 'middle');
  if (part === 'particule') {
    const peint = k === 0 ? alphaPeinte(Q, cx - 50, 146) : k === 1 ? bille(Q, cx - 50, 146, 12, 'e') : k === 2 ? bille(Q, cx - 50, 146, 12, 'pos') : ondeGamma(cx - 95, 146, 80);
    const [n] = k === 3 ? [txt(cx + 25, 154, 'γ', 26, COUL.g, 'middle')] : nuc(cx + 4, 156, C.nota[0], C.nota[1], C.nota[2], 28, C.c, C.c);
    return peint + n + txt(cx, 192, C.part, 19, P.ink, 'middle');
  }
  if (part === 'bilan') return txt(cx, 236, C.dA, 22, P.ink, 'middle') + txt(cx, 268, C.dZ, 24, k === 1 || k === 2 ? C.c : P.ink, 'middle', 'font-weight="700"');
  if (part === 'dedans') {
    if (k === 1 || k === 2) { const [s] = eq(C.x + 14, 316, C.dedans, 18); return txt(cx, 292, 'dans le noyau :', 16, P.muted, 'middle') + s; }
    return txt(cx, 304, C.dedans, 17, P.muted, 'middle');
  }
  const [a] = eq(C.x + 18, 372, C.e1, 21, P.positive, P.positive), [b] = eq(C.x + 18, 412, C.e2, 21, P.positive, P.positive);
  return txt(C.x + 14, 342, 'exemple :', 16, P.muted) + a + b;
}
export const phys_ch4_croquis_quatre_desintegrations: ScientificSchema = {
  id: 'phys_ch4_croquis_quatre_desintegrations',
  title: 'Croquis — α, β⁻, β⁺, γ côte à côte : particule, A, Z, exemple',
  subject: 'physics',
  keywords: ['désintégration alpha', 'désintégration bêta moins', 'désintégration bêta plus', 'désexcitation gamma', 'particule émise', 'positon', 'électron', 'noyau d’hélium', 'lois de Soddy', 'équation de désintégration', 'تفتت', 'إشعاع ألفا'],
  metadata: meta('Les désintégrations α, β⁻, β⁺ et la désexcitation γ',
    ['Associer chaque type à sa particule et à la variation de A et de Z', 'Écrire n → p + e⁻ et p → n + e⁺'],
    ['comparer les types de radioactivité', 'tableau récapitulatif alpha bêta gamma'],
    ['Quatre colonnes', 'La particule peinte et sa notation', 'Ce que deviennent A et Z', 'Ce qui se passe dans le noyau', 'Un exemple par type']),
  category: 'comparison', viewBox: '0 0 960 500',
  layers: [
    { id: 'cadres', label: 'Quatre colonnes', delay: 0, svgContent: defsSpheres(Q) + txt(480, 40, 'Les quatre désintégrations : ce qui sort, ce que deviennent A et Z', 24, P.control, 'middle') + [0, 1, 2, 3].map(k => colonne4(k, 'cadre')).join('') },
    { id: 'particules', label: 'Particule émise', delay: 500, svgContent: [0, 1, 2, 3].map(k => colonne4(k, 'particule')).join('') },
    { id: 'bilan', label: 'A et Z', delay: 1000, svgContent: [0, 1, 2, 3].map(k => colonne4(k, 'bilan')).join('') },
    { id: 'dedans', label: 'Dans le noyau', delay: 1500, svgContent: [0, 1, 2, 3].map(k => colonne4(k, 'dedans')).join('') },
    { id: 'exemples', label: 'Exemples', delay: 2000, svgContent: [0, 1, 2, 3].map(k => colonne4(k, 'exemple')).join('') },
    { id: 'piege', label: 'Piège', delay: 2500, svgContent: txt(480, 480, '⚠ β⁻ : Z augmente de 1 ; β⁺ : Z diminue de 1 ; A ne change pas', 21, P.alert, 'middle') },
  ],
  annotations: [
    { id: 'alpha', x: 20, y: 62, width: W4, height: 380, label: 'α', description: 'Émission d’un noyau d’hélium ⁴₂He : A − 4, Z − 2.', color: COUL.a },
    { id: 'beta_moins', x: 255, y: 62, width: W4, height: 380, label: 'β⁻', description: 'Un neutron devient proton, un électron ⁰₋₁e est émis : Z + 1.', color: COUL.bm },
    { id: 'beta_plus', x: 490, y: 62, width: W4, height: 380, label: 'β⁺', description: 'Un proton devient neutron, un positon ⁰₁e est émis : Z − 1.', color: COUL.bp },
    { id: 'gamma', x: 725, y: 62, width: W4, height: 380, label: 'γ', description: 'Le noyau fils excité se désexcite : ni A ni Z ne changent.', color: COUL.g },
  ],
  highlights: [{ id: 'z', cx: 480, cy: 252, radius: 60, label: 'Z change en β⁻ et β⁺' }],
};

/* ═══ 2. Le diagramme (N, Z) : vallée calculée, zones et trois flèches ════════ */
const DZ = { x0: 70, y0: 450, w: 400, h: 380, zmax: 100, nmax: 150 };
const xz = (z: number) => DZ.x0 + DZ.w * z / DZ.zmax, yn = (n: number) => DZ.y0 - DZ.h * n / DZ.nmax;
/** Vallée de stabilité (allure du programme) : N ≈ Z + 0,0065·Z², demi-largeur 1 + 0,04·Z ; jusqu’à Z = 83. */
const vallee = (z: number) => z + 0.0065 * z * z;
function bandeVallee(): string {
  const haut: string[] = [], bas: string[] = [];
  for (let z = 1; z <= 83; z += 2) { const d = 1.5 + 0.05 * z; haut.push(`${xz(z).toFixed(1)},${yn(vallee(z) + d).toFixed(1)}`); bas.unshift(`${xz(z).toFixed(1)},${yn(vallee(z) - d).toFixed(1)}`); }
  return `<polygon points="${haut.concat(bas).join(' ')}" fill="${P.ink}" fill-opacity=".85"/>`;
}
const ZZ = { cx: 720, cy: 250, pas: 46 };   // zoom : une case = 1 en Z (horizontal) et 1 en N (vertical)
const zx = (dz: number) => ZZ.cx + dz * ZZ.pas, zy = (dn: number) => ZZ.cy - dn * ZZ.pas;
function grilleZoom(): string {
  let s = '';
  for (let i = -3; i <= 2; i++) s += `<line x1="${zx(i) - ZZ.pas / 2}" y1="${zy(2.5)}" x2="${zx(i) - ZZ.pas / 2}" y2="${zy(-2.5)}" stroke="${P.muted}" stroke-width="1" opacity=".5"/>`;
  for (let j = -2; j <= 3; j++) s += `<line x1="${zx(-2.5)}" y1="${zy(j) + ZZ.pas / 2}" x2="${zx(2.5)}" y2="${zy(j) + ZZ.pas / 2}" stroke="${P.muted}" stroke-width="1" opacity=".5"/>`;
  return s + txt(zx(2.6), zy(-2.5) + 22, 'Z →', 18, P.muted, 'end') + txt(zx(-2.5) - 8, zy(2.5) + 4, 'N ↑', 18, P.muted, 'end');
}
const fleche = (x1: number, y1: number, x2: number, y2: number, c: string): string => {
  const a = Math.atan2(y2 - y1, x2 - x1), t = 12;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="3.4"/><polyline points="${x2 - t * Math.cos(a - 0.45)},${y2 - t * Math.sin(a - 0.45)} ${x2},${y2} ${x2 - t * Math.cos(a + 0.45)},${y2 - t * Math.sin(a + 0.45)}" fill="none" stroke="${c}" stroke-width="3.4"/>`;
};
const DN = 'ra4nz';
export const phys_ch4_croquis_diagramme_nz: ScientificSchema = {
  id: 'phys_ch4_croquis_diagramme_nz',
  title: 'Croquis — Diagramme (N, Z) : vallée de stabilité, zones β⁻, β⁺, α et les trois flèches',
  subject: 'physics',
  keywords: ['diagramme N Z', 'diagramme de Segrè', 'vallée de stabilité', 'noyau stable', 'noyau instable', 'excès de neutrons', 'excès de protons', 'noyaux lourds', 'prévoir le type de désintégration', 'flèche alpha', 'مخطط سيغري'],
  metadata: meta('Stabilité et instabilité des noyaux',
    ['Situer la vallée de stabilité et les trois zones d’instabilité', 'Prévoir le déplacement dans le diagramme pour α, β⁻ et β⁺'],
    ['dessiner le diagramme N Z', 'expliquer pourquoi un noyau est β⁻ ou β⁺'],
    ['Axes Z horizontal, N vertical', 'La vallée et la droite N = Z', 'Les trois zones', 'Le zoom : un noyau et ses trois flèches']),
  category: 'graph', viewBox: '0 0 960 520',
  layers: [
    { id: 'axes', label: 'Axes et vallée', delay: 0, svgContent: defsSpheres(DN) + pencilDefs(DN) +
      txt(24, 36, 'Diagramme (N, Z) : où se trouve un noyau instable ?', 24, P.control) +
      `<line x1="${DZ.x0}" y1="${DZ.y0}" x2="${DZ.x0 + DZ.w + 20}" y2="${DZ.y0}" stroke="${P.muted}" stroke-width="2" marker-end="url(#${DN}-arrow)"/><line x1="${DZ.x0}" y1="${DZ.y0}" x2="${DZ.x0}" y2="${DZ.y0 - DZ.h - 20}" stroke="${P.muted}" stroke-width="2" marker-end="url(#${DN}-arrow)"/>` +
      [20, 40, 60, 80, 100].map(z => txt(xz(z), DZ.y0 + 24, String(z), 16, P.muted, 'middle')).join('') +
      [50, 100, 150].map(n => txt(DZ.x0 - 8, yn(n) + 6, String(n), 16, P.muted, 'end')).join('') +
      txt(DZ.x0 + DZ.w + 14, DZ.y0 + 26, 'Z', 20, P.ink, 'middle') + txt(DZ.x0 + 8, DZ.y0 - DZ.h - 14, 'N', 20, P.ink) +
      `<line x1="${xz(0)}" y1="${yn(0)}" x2="${xz(100)}" y2="${yn(100)}" stroke="${P.muted}" stroke-width="1.6" stroke-dasharray="7 6"/>` + txt(xz(92), yn(86), 'N = Z', 17, P.muted, 'middle') +
      bandeVallee() + txt(xz(36), yn(vallee(36)) - 30, 'vallée de stabilité', 18, P.ink, 'end') },
    { id: 'zones', label: 'Zones', delay: 600, svgContent:
      txt(xz(10), yn(78), 'excès de neutrons', 18, COUL.bm) + txt(xz(10), yn(68), '→ β⁻', 22, COUL.bm, 'start', 'font-weight="700"') +
      txt(xz(52), yn(28), 'excès de protons', 18, COUL.bp) + txt(xz(52), yn(18), '→ β⁺', 22, COUL.bp, 'start', 'font-weight="700"') +
      `<rect x="${xz(83)}" y="${yn(150)}" width="${xz(100) - xz(83)}" height="${yn(110) - yn(150)}" fill="${COUL.a}" fill-opacity=".18" stroke="${COUL.a}" stroke-dasharray="5 4"/>` +
      txt(xz(91.5), yn(138), 'Z > 82', 16, COUL.a, 'middle') + txt(xz(91.5), yn(124), '→ α', 22, COUL.a, 'middle', 'font-weight="700"') },
    { id: 'zoom', label: 'Zoom et flèches', delay: 1200, svgContent: grilleZoom() + txt(ZZ.cx, 70, 'Un noyau (Z, N) et ses trois déplacements', 19, P.ink, 'middle') +
      bille(DN, zx(0) - 7, zy(0), 9, 'p') + bille(DN, zx(0) + 7, zy(0) + 2, 9, 'n') + bille(DN, zx(0), zy(0) - 9, 9, 'p') + txt(zx(0) + 18, zy(0) + 30, '(Z, N)', 16, P.ink) +
      fleche(zx(0), zy(0), zx(1) - 8, zy(-1) + 8, COUL.bm) + fleche(zx(0), zy(0), zx(-1) + 8, zy(1) - 8, COUL.bp) + fleche(zx(0), zy(0), zx(-2) + 8, zy(-2) - 8, COUL.a) },
    { id: 'legende', label: 'Légende des flèches', delay: 1800, svgContent:
      txt(zx(1) + 18, zy(-1) + 30, 'β⁻ : (Z + 1, N − 1)', 19, COUL.bm) + txt(zx(-1) - 10, zy(1) - 18, 'β⁺ : (Z − 1, N + 1)', 19, COUL.bp, 'end') + txt(zx(-2) - 14, zy(-2) + 38, 'α : (Z − 2, N − 2)', 19, COUL.a, 'middle') +
      txt(480, 510, '⚠ β⁻ rapproche de la vallée en descendant N, β⁺ en descendant Z', 18, P.alert, 'middle') },
  ],
  annotations: [
    { id: 'diagramme', x: DZ.x0, y: DZ.y0 - DZ.h, width: DZ.w, height: DZ.h, label: 'Vallée de stabilité', description: 'Les noyaux stables sont sur la vallée ; au-dessus excès de neutrons (β⁻), au-dessous excès de protons (β⁺), Z > 82 lourds (α).', color: P.ink },
    { id: 'zoom', x: zx(-2.5), y: zy(2.5), width: 5 * ZZ.pas, height: 5 * ZZ.pas, label: 'Trois flèches', description: 'β⁻ : Z + 1, N − 1 ; β⁺ : Z − 1, N + 1 ; α : Z − 2, N − 2.', color: COUL.a },
  ],
  highlights: [{ id: 'fleches', cx: ZZ.cx, cy: ZZ.cy, radius: 120, label: 'Les trois déplacements' }],
};

/* ═══ 3. La courbe N(t) et ses lectures (calculée : iode 131, t½ = 8 jours) ═══ */
const LC = { x0: 80, y0: 440, w: 470, h: 360, tmax: 40, nmax: 9, N0: 8, th: 8 };
const lam = Math.LN2 / LC.th, tau = 1 / lam;
const xt = (t: number) => LC.x0 + LC.w * t / LC.tmax, yN = (n: number) => LC.y0 - LC.h * n / LC.nmax;
const Nt = (t: number) => LC.N0 * Math.exp(-lam * t);
const CL = 'ra4lc';
function paliers(): string {
  let s = '';
  [1, 2, 3].forEach(k => {
    const t = k * LC.th, n = Nt(t);
    s += `<line x1="${xt(0)}" y1="${yN(n)}" x2="${xt(t)}" y2="${yN(n)}" stroke="${P.observed}" stroke-width="1.6" stroke-dasharray="6 5"/><line x1="${xt(t)}" y1="${yN(n)}" x2="${xt(t)}" y2="${LC.y0}" stroke="${P.observed}" stroke-width="1.6" stroke-dasharray="6 5"/>`;
    s += `<circle cx="${xt(t)}" cy="${yN(n)}" r="6" fill="${P.control}"/>` + frac(xt(t) + 26, yN(n) - 16, 'N₀', String(2 ** k), 17, P.observed, 26);
    s += txt(xt(t), LC.y0 + 46, `${k === 1 ? '' : k}t½`, 18, P.control, 'middle');
  });
  return s;
}
export const phys_ch4_croquis_courbe_lectures: ScientificSchema = {
  id: 'phys_ch4_croquis_courbe_lectures',
  title: 'Croquis — Courbe N(t) calculée : N₀, paliers N₀/2ⁿ, tangente à l’origine et τ à 0,37·N₀',
  subject: 'physics',
  keywords: ['loi de décroissance', 'courbe N(t)', 'demi-vie', 'constante de temps', 'tau', 'tangente à l’origine', '0,37 N0', 'N0/2', 'exponentielle décroissante', 'lecture graphique', 'عمر النصف'],
  metadata: meta('Loi de décroissance, demi-vie et constante de temps',
    ['Lire N₀, t½ (N₀/2) et τ (tangente à l’origine ou 0,37·N₀) sur une courbe N(t)', 'Relier t½ = τ·ln2'],
    ['montrer les lectures sur la courbe de décroissance', 'comment lire tau et la demi-vie'],
    ['Axes et courbe N(t) = N₀·e^(−λt)', 'Les paliers N₀/2, N₀/4, N₀/8', 'La tangente à l’origine et τ', 'Les relations']),
  category: 'graph', viewBox: '0 0 960 520',
  layers: [
    { id: 'courbe', label: 'Courbe N(t)', delay: 0, svgContent: pencilDefs(CL) + txt(24, 36, 'Lire une courbe N(t) : N₀, t½ et τ', 24, P.control) +
      `<line x1="${LC.x0}" y1="${LC.y0}" x2="${LC.x0 + LC.w + 24}" y2="${LC.y0}" stroke="${P.muted}" stroke-width="2" marker-end="url(#${CL}-arrow)"/><line x1="${LC.x0}" y1="${LC.y0}" x2="${LC.x0}" y2="${LC.y0 - LC.h - 22}" stroke="${P.muted}" stroke-width="2" marker-end="url(#${CL}-arrow)"/>` +
      [0, 8, 16, 24, 32, 40].map(t => txt(xt(t), LC.y0 + 22, String(t), 16, P.muted, 'middle')).join('') + [2, 4, 6, 8].map(n => txt(LC.x0 - 8, yN(n) + 6, String(n), 16, P.muted, 'end')).join('') +
      txt(LC.x0 + LC.w + 20, LC.y0 - 12, 't (jours)', 17, P.muted, 'end') + txt(LC.x0 + 10, LC.y0 - LC.h - 10, 'N (10<tspan dy="-8" font-size="12">20</tspan><tspan dy="8"> noyaux)</tspan>', 17, P.muted) +
      `<path d="${chemin(u => [xt(u * LC.tmax), yN(Nt(u * LC.tmax))])}" fill="none" stroke="${P.observed}" stroke-width="3.6"/>` + txt(LC.x0 + 12, yN(8) + 2, 'N₀', 20, P.observed) },
    { id: 'paliers', label: 'Paliers', delay: 700, svgContent: paliers() },
    { id: 'tau', label: 'Tangente et τ', delay: 1400, svgContent:
      `<line x1="${xt(0)}" y1="${yN(LC.N0)}" x2="${xt(tau)}" y2="${yN(0)}" stroke="#fb923c" stroke-width="2.6"/>` +
      `<line x1="${xt(0)}" y1="${yN(0.37 * LC.N0)}" x2="${xt(tau)}" y2="${yN(0.37 * LC.N0)}" stroke="${P.reference}" stroke-width="1.6" stroke-dasharray="3 5"/>` +
      `<line x1="${xt(tau)}" y1="${yN(Nt(tau))}" x2="${xt(tau)}" y2="${LC.y0}" stroke="${P.reference}" stroke-width="1.6" stroke-dasharray="3 5"/><circle cx="${xt(tau)}" cy="${yN(Nt(tau))}" r="6" fill="${P.reference}"/>` +
      txt(xt(tau) + 6, LC.y0 - 8, 'τ', 20, '#fb923c') + txt(xt(0.6), yN(0.37 * LC.N0) - 6, '0,37·N₀', 16, P.reference) +
      `<line x1="${xt(2.4)}" y1="${yN(6.34)}" x2="${xt(11.6)}" y2="${yN(6.9)}" stroke="#fb923c" stroke-width="1.2"/>` + txt(xt(12), yN(6.8), 'tangente à l’origine', 17, '#fb923c') },
    { id: 'relations', label: 'Relations', delay: 2100, svgContent:
      `<rect x="600" y="70" width="340" height="380" rx="14" fill="none" stroke="${P.muted}" stroke-width="1.4"/>` +
      txt(620, 112, 'N(t) = N₀·e', 23, P.control) + txt(744, 100, '−λt', 15, P.control) +
      txt(620, 176, 'λ =', 22) + frac(690, 168, 'ln2', 't½', 20, P.ink, 48) + txt(724, 176, `= ${sci(lam / 86400, 2)} s⁻¹`, 19) +
      txt(620, 246, 'τ =', 22) + frac(676, 238, '1', 'λ', 20) + txt(698, 246, '=', 22) + frac(744, 238, 't½', 'ln2', 20, P.ink, 46) + txt(778, 246, `≈ ${f2(tau, 1)} j`, 20, P.positive) +
      txt(620, 312, 'N(t½) =', 21) + frac(724, 304, 'N₀', '2', 20) + txt(620, 362, `N(τ) = e⁻¹·N₀ ≈ 0,37·N₀`, 20) +
      txt(620, 412, 'N(n·t½) =', 21) + frac(740, 404, 'N₀', '2ⁿ', 20) },
    { id: 'piege', label: 'Piège', delay: 2700, svgContent: txt(480, 506, '⚠ t½ se lit à N₀/2, τ à 0,37·N₀ : ce ne sont pas la même durée (t½ = τ·ln2)', 19, P.alert, 'middle') },
  ],
  annotations: [
    { id: 'paliers', x: LC.x0, y: yN(4) - 20, width: xt(24) - LC.x0 + 30, height: LC.y0 - yN(4) + 20, label: 'Paliers', description: 'À t½, 2t½, 3t½ il reste N₀/2, N₀/4, N₀/8.', color: P.observed },
    { id: 'tau', x: LC.x0, y: yN(8), width: xt(tau) - LC.x0, height: LC.y0 - yN(8), label: 'τ', description: 'La tangente à l’origine coupe l’axe des temps en t = τ ; N(τ) = 0,37·N₀.', color: '#fb923c' },
  ],
  highlights: [{ id: 'th', cx: xt(8), cy: yN(4), radius: 22, label: 'N₀/2 à t½' }],
};

/* ═══ 4. De la masse à l’activité : la chaîne m → n → N → a (unités et pièges) ═ */
const EX = { m: 1.0e-3, M: 131, NA: 6.02e23, th: 8 };
const exN = EX.m / EX.M * EX.NA, exLam = Math.LN2 / (EX.th * 86400), exA = exLam * exN;
const BX = [40, 270, 500, 730], BW = 190;
function boite(k: number, haut: string, unite: string, val: string, c: string): string {
  return `<rect x="${BX[k]}" y="120" width="${BW}" height="110" rx="14" fill="${c}" fill-opacity=".1" stroke="${c}" stroke-width="2.4"/>` +
    txt(BX[k] + BW / 2, 164, haut, 30, c, 'middle', 'font-weight="700"') + txt(BX[k] + BW / 2, 196, unite, 18, P.ink, 'middle') + txt(BX[k] + BW / 2, 262, val, 19, P.positive, 'middle');
}
const CH = 'ra4ch';
const op = (k: number, s: string, c: string = P.control): string => `<line x1="${BX[k] + BW + 4}" y1="175" x2="${BX[k + 1] - 6}" y2="175" stroke="${c}" stroke-width="2.6" marker-end="url(#${CH}-arrow)"/>` + txt((BX[k] + BW + BX[k + 1]) / 2, 112, s, 20, c, 'middle');
export const phys_ch4_croquis_activite_chaine: ScientificSchema = {
  id: 'phys_ch4_croquis_activite_chaine',
  title: 'Croquis — De la masse à l’activité : m → n → N → a, unités et pièges',
  subject: 'physics',
  keywords: ['activité', 'becquerel', 'a = λN', 'nombre de noyaux', 'N = m/M · NA', 'nombre d’Avogadro', 'masse molaire', 'lambda en s-1', 'conversion jours en secondes', 'activité initiale', 'النشاط الإشعاعي'],
  metadata: meta('Activité d’un échantillon',
    ['Passer d’une masse à un nombre de noyaux puis à une activité', 'Convertir t½ en secondes pour avoir λ en s⁻¹ et a en Bq'],
    ['calculer l’activité à partir de la masse', 'chaîne masse mole noyaux activité'],
    ['Quatre boîtes m, n, N, a', 'Les opérations sur les flèches', 'Un exemple chiffré (iode 131)', 'Les relations et les pièges d’unités']),
  category: 'process', viewBox: '0 0 960 520',
  layers: [
    { id: 'boites', label: 'Les quatre grandeurs', delay: 0, svgContent: pencilDefs(CH) + txt(24, 40, 'De la masse à l’activité : quatre grandeurs, trois opérations', 24, P.control) +
      boite(0, 'm', 'masse (g)', '', P.input) + boite(1, 'n', 'quantité de matière (mol)', '', P.input) + boite(2, 'N', 'nombre de noyaux', '', P.observed) + boite(3, 'a', 'activité (Bq)', '', P.positive) },
    { id: 'operations', label: 'Opérations', delay: 600, svgContent: op(0, '÷ M') + op(1, '× ' + ind('N', 'A')) + op(2, '× λ (s⁻¹)') },
    { id: 'exemple', label: 'Exemple iode 131', delay: 1200, svgContent: txt(40, 82, 'Exemple : 1,0 mg d’iode 131 ; M = 131 g/mol ; ' + ind('N', 'A', ' = 6,02·10²³ mol⁻¹ ; t½ = 8 jours'), 18, P.muted) +
      txt(BX[0] + BW / 2, 262, '1,0·10⁻³ g', 19, P.positive, 'middle') + txt(BX[1] + BW / 2, 262, `${sci(EX.m / EX.M)} mol`, 19, P.positive, 'middle') + txt(BX[2] + BW / 2, 262, sci(exN), 19, P.positive, 'middle') + txt(BX[3] + BW / 2, 262, `${sci(exA)} Bq`, 19, P.positive, 'middle') },
    { id: 'relations', label: 'Relations', delay: 1800, svgContent:
      txt(60, 340, 'N =', 24) + frac(122, 332, 'm', 'M', 22) + txt(144, 340, '· N', 24) + txt(176, 346, 'A', 15) +
      txt(300, 340, 'a = −', 24) + frac(380, 332, 'dN', 'dt', 22) + txt(408, 340, '= λ·N', 24) +
      txt(580, 340, 'λ =', 24) + frac(648, 332, 'ln2', 't½', 22, P.ink, 50) + txt(684, 340, `= ${sci(exLam)} s⁻¹`, 21) },
    { id: 'pieges', label: 'Pièges', delay: 2400, svgContent:
      txt(60, 420, '⚠ a en Bq exige λ en s⁻¹ : t½ = 8 j = 8 × 86 400 s', 20, P.alert) +
      txt(60, 452, '⚠ 1 Bq = 1 désintégration par seconde ; m en g avec M en g/mol', 20, P.alert) +
      txt(60, 490, 'Inverse : N = a/λ, puis m = (N/' + ind('N', 'A', ')·M'), 20, P.ink) },
  ],
  annotations: [
    { id: 'chaine', x: 40, y: 120, width: 880, height: 110, label: 'La chaîne', description: 'm ÷ M → n ; × Nᴀ → N ; × λ (s⁻¹) → a (Bq).', color: P.control },
    { id: 'pieges', x: 50, y: 395, width: 820, height: 70, label: 'Pièges d’unités', description: 'λ en s⁻¹ pour une activité en becquerels.', color: P.alert },
  ],
  highlights: [{ id: 'lambda', cx: (BX[2] + BW + BX[3]) / 2, cy: 168, radius: 40, label: '× λ en s⁻¹' }],
};

/* ═══ 5. Dater : la méthode (activités) et la roche (rapport fils / père) ═════ */
const DT = 'ra4dt';
const th14 = 5730, lam14 = Math.LN2 / th14, r = 0.6, age = Math.log(1 / r) / lam14;
const GD = { x0: 70, y0: 470, w: 330, h: 180, tmax: 20000 };
const xd = (t: number) => GD.x0 + GD.w * t / GD.tmax, yd = (q: number) => GD.y0 - GD.h * q;
const rocheNF = 0.25, ageRoche = 'ln(1 + 0,25)';
export const phys_ch4_croquis_datation: ScientificSchema = {
  id: 'phys_ch4_croquis_datation',
  title: 'Croquis — Dater un échantillon : t = (1/λ)·ln(a₀/a), et la roche par le rapport fils / père',
  subject: 'physics',
  keywords: ['datation', 'carbone 14', 'âge d’un échantillon', 't = 1/λ ln(a0/a)', 'rapport a/a0', 'noyaux fils noyaux père', 'datation d’une roche', 'ln', 'logarithme', 'التأريخ'],
  metadata: meta('Datation par radioactivité',
    ['Établir t = (1/λ)·ln(a₀/a) à partir de a = a₀·e^(−λt)', 'Dater une roche avec N₀ = N_père + N_fils'],
    ['expliquer la méthode de datation', 'dater une roche avec le rapport fils père'],
    ['Les données', 'De la loi à la relation de datation', 'La courbe a/a₀ et l’âge lu', 'La roche : N₀ = N_P + N_F']),
  category: 'process', viewBox: '0 0 960 520',
  layers: [
    { id: 'methode', label: 'Méthode', delay: 0, svgContent: txt(24, 36, 'Dater un échantillon : la même loi, lue à l’envers', 24, P.control) +
      txt(40, 84, '1. Données : a₀ (vivant), a (mesurée aujourd’hui), t½', 19) +
      txt(40, 124, '2. a = a₀·e', 20) + txt(140, 113, '−λt', 14) + txt(178, 124, '⇒', 20) + txt(206, 124, 'ln', 20) + frac(240, 116, 'a₀', 'a', 19) + txt(262, 124, '= λ·t', 20) },
    { id: 'relation', label: 'Relation', delay: 600, svgContent: `<rect x="34" y="150" width="380" height="62" rx="10" fill="none" stroke="${P.positive}" stroke-width="2.2"/>` +
      txt(50, 190, '3.  t =', 24, P.positive) + frac(140, 182, '1', 'λ', 22, P.positive) + txt(158, 190, '· ln', 24, P.positive) + frac(214, 182, 'a₀', 'a', 22, P.positive) + txt(244, 190, 'avec λ =', 20, P.ink) + frac(352, 182, 'ln2', 't½', 19, P.ink, 46) },
    { id: 'courbe', label: 'Courbe a/a₀', delay: 1200, svgContent: pencilDefs(DT) +
      `<line x1="${GD.x0}" y1="${GD.y0}" x2="${GD.x0 + GD.w + 20}" y2="${GD.y0}" stroke="${P.muted}" stroke-width="2" marker-end="url(#${DT}-arrow)"/><line x1="${GD.x0}" y1="${GD.y0}" x2="${GD.x0}" y2="${GD.y0 - GD.h - 20}" stroke="${P.muted}" stroke-width="2" marker-end="url(#${DT}-arrow)"/>` +
      `<path d="${chemin(u => [xd(u * GD.tmax), yd(Math.exp(-lam14 * u * GD.tmax))])}" fill="none" stroke="${P.observed}" stroke-width="3.4"/>` +
      txt(GD.x0 - 8, yd(1) + 6, '1', 16, P.muted, 'end') + txt(GD.x0 - 8, yd(r) + 6, '0,6', 16, P.control, 'end') + txt(GD.x0 + 8, GD.y0 - GD.h - 6, 'a/a₀ (carbone 14)', 16, P.muted) + txt(GD.x0 + GD.w + 18, GD.y0 + 22, 't (ans)', 16, P.muted, 'end') +
      `<line x1="${GD.x0}" y1="${yd(r)}" x2="${xd(age)}" y2="${yd(r)}" stroke="#fb923c" stroke-width="1.8" stroke-dasharray="6 5"/><line x1="${xd(age)}" y1="${yd(r)}" x2="${xd(age)}" y2="${GD.y0}" stroke="#fb923c" stroke-width="1.8" stroke-dasharray="6 5"/><circle cx="${xd(age)}" cy="${yd(r)}" r="6" fill="${P.control}"/>` +
      txt(xd(age), GD.y0 + 24, `${Math.round(age)} ans`, 17, P.positive, 'middle') + txt(40, 250, `ex. : a/a₀ = 0,60, t½ = 5730 ans → t = ${Math.round(age)} ans`, 17, P.positive) },
    { id: 'roche', label: 'La roche', delay: 1800, svgContent: `<rect x="470" y="60" width="470" height="300" rx="14" fill="none" stroke="${P.input}" stroke-width="2"/>` +
      txt(490, 96, 'Une roche : on compte les noyaux', 20, P.input) +
      txt(490, 136, 'père restants ' + ind('N', 'P', ' ; fils formés ') + ind('N', 'F'), 19) +
      txt(490, 180, 'chaque fils vient d’un père :', 19) + txt(490, 214, 'N₀ = ' + ind('N', 'P', ' + ') + ind('N', 'F'), 21) +
      txt(490, 272, 't =', 22, P.positive) + frac(546, 264, '1', 'λ', 21, P.positive) + txt(564, 272, '· ln(1 +', 22, P.positive) + frac(672, 264, ind('N', 'F'), ind('N', 'P'), 19, P.positive, 46) + txt(700, 272, ')', 22, P.positive) +
      txt(490, 336, 'ex. : ' + ind('N', 'F', '/') + ind('N', 'P', ` = 0,25 → t = (1/λ)·${ageRoche}`), 17, P.muted) },
    { id: 'piege', label: 'Piège', delay: 2400, svgContent: txt(470, 410, '⚠ ln(a₀/a) > 0 car a < a₀ : si tu écris ln(a/a₀), t sort négatif', 19, P.alert) +
      txt(470, 446, '⚠ λ et t dans la même unité (an⁻¹ et ans)', 19, P.alert) },
  ],
  annotations: [
    { id: 'relation', x: 34, y: 150, width: 380, height: 62, label: 'Relation de datation', description: 't = (1/λ)·ln(a₀/a), avec λ = ln2/t½.', color: P.positive },
    { id: 'roche', x: 470, y: 60, width: 470, height: 300, label: 'La roche', description: 'N₀ = N_P + N_F, donc t = (1/λ)·ln(1 + N_F/N_P).', color: P.input },
  ],
  highlights: [{ id: 'age', cx: xd(age), cy: yd(r), radius: 18, label: 'âge lu' }],
};
void rocheNF;
