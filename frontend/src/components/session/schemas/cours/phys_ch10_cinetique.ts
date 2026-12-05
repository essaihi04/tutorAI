/**
 * Croquis et schémas de la banque du tuteur pour le cours « phys_ch10_cinetique » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Valeurs : celles du cours. Exemple A : H₂O₂ + 2I⁻ + 2H⁺ → I₂ + 2H₂O, V = 100 mL, n₀(H₂O₂) = 2,0 mmol,
 * n₀(I⁻) = 10,0 mmol, x(t) = 2,0·(1 − e^(−t/8)) mmol (modèle pour le calcul seulement, jamais écrit).
 * Exemple B (saponification, conductimétrie) : σ₀ = 0,249 S/m, σ_f = 0,091 S/m, x_max = 1,0 mmol, x(t) = 1,0·t/(t + 10).
 * Toutes les courbes, tangentes, triangles de pente et lectures de t₁/₂ sont CALCULÉS (échantillonnage de la fonction),
 * jamais dessinés à main levée. Couleurs : titres jaunes, résultats verts, pièges roses ; lexique maths : courbe cyan,
 * point jaune, tangente orange.
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, pencilDefs } from '../pencilPalette';

const COURS = 'phys_ch10_cinetique';
const CHAPITRE = 'Suivi temporel d’une transformation chimique, vitesse de réaction';
const JAUNE = '#facc15', VERT = '#4ade80', ROSE = '#f472b6', CYAN = '#22d3ee', ORANGE = '#fb923c', BLEU = '#60a5fa', VIOLET = '#c084fc';
const FAIBLE = '#94a3b8';

type O = { taille?: number; couleur?: string; ancre?: 'start' | 'middle' | 'end'; gras?: boolean };
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Un texte à la craie : « x_{max} » en indice, « 10^{-3} » en exposant. */
function t(x: number, y: number, s: string, o: O = {}): string {
  const corps = esc(s).replace(/_\{([^}]+)\}/g, '<tspan baseline-shift="sub" font-size="68%">$1</tspan>')
    .replace(/\^\{([^}]+)\}/g, '<tspan baseline-shift="super" font-size="68%">$1</tspan>');
  return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${o.taille ?? 20}" fill="${o.couleur ?? P.ink}" text-anchor="${o.ancre ?? 'start'}"${o.gras ? ' font-weight="700"' : ''} font-family="${FONT}">${corps}</text>`;
}
/** Largeur approchée d’un texte (indices comptés plus petits). */
const largeur = (s: string, k: number) => s.replace(/[_^]\{([^}]+)\}/g, (_, g: string) => g.slice(0, Math.ceil(g.length * 0.7))).length * k * 0.5;
/** Une vraie fraction : numérateur au-dessus d’un trait, dénominateur au-dessous ; renvoie [svg, largeur]. */
function frac(x: number, y: number, num: string, den: string, o: O = {}): [string, number] {
  const k = o.taille ?? 20, w = Math.max(largeur(num, k), largeur(den, k)) + 12, c = o.couleur ?? P.ink, cx = x + w / 2;
  return [`${t(cx, y - k * 0.5, num, { ...o, ancre: 'middle' })}<line x1="${x.toFixed(1)}" y1="${(y - k * 0.3).toFixed(1)}" x2="${(x + w).toFixed(1)}" y2="${(y - k * 0.3).toFixed(1)}" stroke="${c}" stroke-width="2"/>${t(cx, y + k * 0.72, den, { ...o, ancre: 'middle' })}`, w];
}
/** « avant fraction après » sur une ligne. */
function ligneFrac(x: number, y: number, avant: string, num: string, den: string, apres = '', o: O = {}): string {
  const k = o.taille ?? 20, wa = largeur(avant, k);
  const [f, w] = frac(x + wa + 4, y, num, den, o);
  return t(x, y, avant, o) + f + (apres ? t(x + wa + w + 12, y, apres, o) : '');
}
const ligne = (x1: number, y1: number, x2: number, y2: number, c: string = P.ink, l = 2.5, pointille = '') =>
  `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${l}" stroke-linecap="round"${pointille ? ` stroke-dasharray="${pointille}"` : ''}/>`;
const fleche = (id: string, x1: number, y1: number, x2: number, y2: number, c = P.ink, l = 2.5, m = 'arrow') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${l}" marker-end="url(#${id}-${m})"/>`;
const cadre = (x: number, y: number, w: number, h: number, c: string, l = 2.5) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="none" stroke="${c}" stroke-width="${l}"/>`;
const bande = (x: number, y: number, w: number, h: number, c: string, a = 0.16) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c}" fill-opacity="${a}" stroke="${c}" stroke-width="2"/>`;
const point = (x: number, y: number, c = JAUNE, r = 6) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}"/>`;
const meta = (lesson: string, objectifs: string[], intents: string[], etapes: string[]) => ({
  courseId: COURS, chapter: CHAPITRE, lesson, visualStyle: 'pencil' as const, resourceRole: 'teacher_sketch' as const,
  paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed' as const,
  learningObjectives: objectifs, llmIntents: intents, drawingSteps: etapes,
});

/** Un repère : X(t), Y(v), axes fléchés, graduations. */
type Repere = { x0: number; y0: number; w: number; h: number; tmax: number; ymax: number; ymin?: number };
const RX = (g: Repere, tt: number) => g.x0 + (tt / g.tmax) * g.w;
const RY = (g: Repere, v: number) => g.y0 - ((v - (g.ymin ?? 0)) / (g.ymax - (g.ymin ?? 0))) * g.h;
function axes(id: string, g: Repere, nomT: string, nomY: string, gradT: number[], gradY: number[], fmt = (v: number) => String(v).replace('.', ','), k = 17): string {
  let s = fleche(id, g.x0, g.y0, g.x0 + g.w + 26, g.y0, FAIBLE, 2.2) + fleche(id, g.x0, g.y0, g.x0, g.y0 - g.h - 26, FAIBLE, 2.2);
  for (const v of gradT) s += ligne(RX(g, v), g.y0 - 5, RX(g, v), g.y0 + 5, FAIBLE, 2) + t(RX(g, v), g.y0 + 24, fmt(v), { taille: k, couleur: FAIBLE, ancre: 'middle' });
  for (const v of gradY) s += ligne(g.x0 - 5, RY(g, v), g.x0 + 5, RY(g, v), FAIBLE, 2) + t(g.x0 - 10, RY(g, v) + 6, fmt(v), { taille: k, couleur: FAIBLE, ancre: 'end' });
  s += t(g.x0 + g.w + 26, g.y0 + 26, nomT, { taille: k + 1, couleur: FAIBLE, ancre: 'end' }) + t(g.x0 + 10, g.y0 - g.h - 22, nomY, { taille: k + 1, couleur: FAIBLE });
  return s;
}
/** Le chemin d’une courbe calculée : f échantillonnée de a à b, coupée proprement au cadre du repère. */
function courbe(g: Repere, f: (tt: number) => number, a: number, b: number, c = CYAN, l = 4, n = 160): string {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const tt = a + ((b - a) * i) / n, v = Math.min(g.ymax, Math.max(g.ymin ?? 0, f(tt)));
    d += `${i ? 'L' : 'M'}${RX(g, tt).toFixed(1)} ${RY(g, v).toFixed(1)} `;
  }
  return `<path d="${d.trim()}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
/** t tel que f(t) = cible (f monotone sur [a, b]), par dichotomie. */
function resoudre(f: (tt: number) => number, cible: number, a: number, b: number): number {
  const croissante = f(b) > f(a);
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if ((f(m) < cible) === croissante) a = m; else b = m; }
  return (a + b) / 2;
}
const fr = (v: number, d = 1) => v.toFixed(d).replace('.', ',');

/* Les objets peints (dégradés, ombres) : bécher, liquide, ballon, appareil de mesure. */
function defsPeints(p: string): string {
  return `<defs>
    <linearGradient id="${p}-verre" x1="0" x2="1"><stop offset="0" stop-color="#dbeafe" stop-opacity=".35"/><stop offset=".25" stop-color="#ffffff" stop-opacity=".12"/><stop offset="1" stop-color="#93c5fd" stop-opacity=".25"/></linearGradient>
    <linearGradient id="${p}-brun" x1="0" x2="1"><stop offset="0" stop-color="#7c3a0e"/><stop offset=".45" stop-color="#c2692a"/><stop offset="1" stop-color="#6b2f0a"/></linearGradient>
    <linearGradient id="${p}-froid" x1="0" x2="1"><stop offset="0" stop-color="#7dd3fc" stop-opacity=".55"/><stop offset=".5" stop-color="#e0f2fe" stop-opacity=".55"/><stop offset="1" stop-color="#38bdf8" stop-opacity=".55"/></linearGradient>
    <linearGradient id="${p}-clair" x1="0" x2="1"><stop offset="0" stop-color="#93c5fd" stop-opacity=".45"/><stop offset=".5" stop-color="#dbeafe" stop-opacity=".4"/><stop offset="1" stop-color="#60a5fa" stop-opacity=".45"/></linearGradient>
    <linearGradient id="${p}-boitier" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b6673"/><stop offset="1" stop-color="#252c33"/></linearGradient>
    <linearGradient id="${p}-ecran" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bef264"/><stop offset="1" stop-color="#84a83a"/></linearGradient>
    <radialGradient id="${p}-glace" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#bae6fd"/></radialGradient>
    <filter id="${p}-ombre" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="2" dy="4" stdDeviation="3" flood-color="#000" flood-opacity=".45"/></filter>
  </defs>`;
}
function becher(p: string, x: number, y: number, w: number, h: number, liquide: string, niveau = 0.55): string {
  const ys = y + h * (1 - niveau);
  return `<g filter="url(#${p}-ombre)"><path d="M${x} ${y} L${x} ${y + h - 8} Q${x} ${y + h} ${x + 8} ${y + h} L${x + w - 8} ${y + h} Q${x + w} ${y + h} ${x + w} ${y + h - 8} L${x + w} ${y}" fill="url(#${p}-verre)" stroke="#e0f2fe" stroke-width="2.2"/></g>
    <path d="M${x + 3} ${ys} L${x + 3} ${y + h - 9} Q${x + 3} ${y + h - 3} ${x + 9} ${y + h - 3} L${x + w - 9} ${y + h - 3} Q${x + w - 3} ${y + h - 3} ${x + w - 3} ${y + h - 9} L${x + w - 3} ${ys} Z" fill="url(#${p}-${liquide})"/>
    <ellipse cx="${x + w / 2}" cy="${ys}" rx="${w / 2 - 3}" ry="3.5" fill="#ffffff" fill-opacity=".35"/>
    <rect x="${x + 6}" y="${y + 10}" width="6" height="${h - 24}" rx="3" fill="#ffffff" fill-opacity=".35"/>`;
}

/* ─────────────────────────────── 1. C1 : trois façons de suivre, et la trempe ─────────────────────────────── */
const M1 = 'cin-meth';
function methodesPanneaux(): string {
  let s = '';
  // Titrage après trempe : un prélèvement brun versé dans l’eau glacée (glaçons peints), puis titré.
  s += cadre(20, 74, 280, 300, JAUNE, 2) + t(160, 106, '1. Titrage après trempe', { taille: 21, couleur: JAUNE, ancre: 'middle' });
  s += becher(M1, 48, 140, 84, 96, 'brun', 0.6) + becher(M1, 170, 160, 96, 76, 'froid', 0.6);
  s += `<rect x="190" y="174" width="18" height="15" rx="4" fill="url(#${M1}-glace)" transform="rotate(-12 199 181)"/><rect x="222" y="178" width="17" height="14" rx="4" fill="url(#${M1}-glace)" transform="rotate(10 230 185)"/>`;
  s += fleche(M1, 136, 168, 166, 182, P.ink, 2.2);
  s += t(90, 260, 'mélange', { taille: 17, couleur: FAIBLE, ancre: 'middle' }) + t(218, 260, 'eau glacée', { taille: 17, couleur: BLEU, ancre: 'middle' });
  s += t(38, 296, 'on mesure : V_{E} (dosage)', { taille: 18 }) + t(38, 326, 'puis n(I₂) = x', { taille: 18 }) + t(38, 356, 'si la réaction est lente', { taille: 18, couleur: FAIBLE });
  // Conductimétrie : une cellule plongée dans le mélange, un conductimètre peint.
  s += cadre(310, 74, 280, 300, JAUNE, 2) + t(450, 106, '2. Conductimétrie', { taille: 21, couleur: JAUNE, ancre: 'middle' });
  s += becher(M1, 340, 150, 100, 90, 'clair', 0.62);
  s += `<rect x="382" y="128" width="14" height="88" rx="4" fill="#2d3748" stroke="#94a3b8"/><line x1="384" y1="216" x2="384" y2="232" stroke="#cbd5e1" stroke-width="2.5"/><line x1="394" y1="216" x2="394" y2="232" stroke="#cbd5e1" stroke-width="2.5"/>`;
  s += `<path d="M389 128 C 389 110, 440 110, 462 132" fill="none" stroke="#1f2937" stroke-width="3.5"/>`;
  s += `<g filter="url(#${M1}-ombre)"><rect x="458" y="128" width="112" height="62" rx="8" fill="url(#${M1}-boitier)"/></g><rect x="467" y="137" width="94" height="30" rx="4" fill="url(#${M1}-ecran)"/>`;
  s += t(514, 159, 'σ', { taille: 20, couleur: '#0b1f2a', ancre: 'middle', gras: true });
  s += t(328, 296, 'on mesure : σ (ou G)', { taille: 18 }) + t(328, 326, 'des ions sont consommés', { taille: 18 }) + t(328, 356, 'ou formés ; sans prélèvement', { taille: 18, couleur: FAIBLE });
  // Pression : un ballon fermé relié à un manomètre (cadran peint).
  s += cadre(600, 74, 280, 300, JAUNE, 2) + t(740, 106, '3. Pression d’un gaz', { taille: 21, couleur: JAUNE, ancre: 'middle' });
  s += `<g filter="url(#${M1}-ombre)"><path d="M660 138 L660 168 C 620 180, 610 240, 650 258 C 670 266, 700 266, 720 258 C 760 240, 750 180, 710 168 L710 138 Z" fill="url(#${M1}-verre)" stroke="#e0f2fe" stroke-width="2.2"/></g>`;
  s += `<path d="M622 225 C 640 262, 730 262, 748 225 Z" fill="url(#${M1}-clair)"/><rect x="655" y="128" width="60" height="14" rx="3" fill="#8b5a2b"/>`;
  s += `<path d="M685 128 L685 116 L790 116 L790 140" fill="none" stroke="#e2e8f0" stroke-width="3"/><circle cx="790" cy="170" r="30" fill="#f8fafc" stroke="#475569" stroke-width="4" filter="url(#${M1}-ombre)"/><line x1="790" y1="170" x2="808" y2="152" stroke="#dc2626" stroke-width="3"/>`;
  for (let k = 0; k < 7; k++) { const a = Math.PI * (0.8 + (1.4 * k) / 6); s += ligne(790 + 22 * Math.cos(a), 170 + 22 * Math.sin(a), 790 + 27 * Math.cos(a), 170 + 27 * Math.sin(a), '#334155', 2); }
  s += t(618, 296, 'on mesure : P (ou V de gaz)', { taille: 18 }) + t(618, 326, 'un gaz se forme dans', { taille: 18 }) + t(618, 356, 'un ballon fermé', { taille: 18, couleur: FAIBLE });
  return s;
}
export const PHYS_CH10_METHODES_SUIVI: ScientificSchema = {
  id: 'phys_ch10_methodes_suivi',
  title: 'Croquis — Trois façons de suivre une transformation, et la trempe',
  subject: 'chemistry',
  keywords: ['suivi temporel', 'méthode de suivi', 'titrage après trempe', 'trempe', 'eau glacée', 'conductimétrie', 'mesure de pression', 'volume de gaz', 'choisir une méthode', 'prélèvement'],
  metadata: meta('Principe du suivi temporel et choix d’une méthode',
    ['Associer chaque méthode à la grandeur mesurée', 'Justifier la trempe : bloquer la réaction avant le dosage', 'Choisir la méthode selon les espèces (ions, gaz) et la durée'],
    ['montrer les trois méthodes de suivi côte à côte', 'expliquer pourquoi on verse le prélèvement dans l’eau glacée', 'aider à choisir entre titrage, conductimétrie et pression'],
    ['Dessiner les trois panneaux', 'Écrire la grandeur mesurée dans chacun', 'Écrire la règle commune : mesure → x', 'Expliquer la trempe', 'Écrire le piège sans trempe']),
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs(M1)}${defsPeints(M1)}${t(450, 44, 'Suivre x(t) : on mesure une grandeur à des dates, on en déduit x', { taille: 24, couleur: JAUNE, ancre: 'middle' })}` },
    { id: 'panneaux', label: 'Les trois méthodes', delay: 400, svgContent: methodesPanneaux() },
    { id: 'trempe', label: 'La trempe', delay: 1100, svgContent: `${bande(20, 388, 860, 58, JAUNE, 0.1)}${t(36, 414, 'La trempe : prélèvement + eau glacée → on refroidit et on dilue → la réaction est bloquée', { taille: 19, couleur: JAUNE })}${t(36, 438, 'on dose ensuite ce qu’il y avait à la date t du prélèvement', { taille: 19, couleur: VERT })}` },
    { id: 'piege', label: 'Le piège', delay: 1600, svgContent: `${t(450, 486, '⚠ sans trempe, la réaction continue pendant le dosage : on doserait plus que n(t)', { taille: 19, couleur: ROSE, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'titrage', x: 20, y: 74, width: 280, height: 300, label: 'Titrage après trempe', description: 'Un prélèvement à la date t, refroidi dans l’eau glacée (trempe), puis titré : V_E donne n(I₂) = x.', color: JAUNE },
    { id: 'conductimetrie', x: 310, y: 74, width: 280, height: 300, label: 'Conductimétrie', description: 'Si des ions sont consommés ou formés, σ change : on la mesure en continu, sans prélèvement.', color: JAUNE },
    { id: 'pression', x: 600, y: 74, width: 280, height: 300, label: 'Pression', description: 'Si un gaz se forme dans un ballon fermé, P augmente : (P − P₀)·V = n(gaz)·R·T donne x.', color: JAUNE },
    { id: 'trempe', x: 20, y: 388, width: 860, height: 58, label: 'La trempe', description: 'Refroidir brusquement et diluer bloque la réaction : on dose la quantité présente à la date du prélèvement.', color: VERT },
  ],
  highlights: [{ id: 'eau_glacee', cx: 218, cy: 200, radius: 60, label: 'L’eau glacée' }],
};

/* ─────────────────────────────── 2. C2 : le tableau d’avancement et x_max ─────────────────────────────── */
const M2 = 'cin-tab';
const COLS = [150, 300, 430, 545, 660, 790];   // centres des colonnes : état | H₂O₂ | 2I⁻ | 2H⁺ | I₂ | 2H₂O
function tableauAvancement(): string {
  const xs = [20, 230, 370, 490, 600, 720, 880], ys = [70, 118, 162, 206, 250];
  let s = `<rect x="${xs[0]}" y="${ys[0]}" width="${xs[6] - xs[0]}" height="${ys[4] - ys[0]}" rx="10" fill="none" stroke="${P.ink}" stroke-width="2.2"/>`;
  for (const y of ys.slice(1, 4)) s += ligne(xs[0], y, xs[6], y, FAIBLE, 1.6);
  for (const x of xs.slice(1, 6)) s += ligne(x, ys[1], x, ys[4], FAIBLE, 1.6);
  s += ligne(xs[1], ys[0], xs[1], ys[1], FAIBLE, 1.6);
  s += t(COLS[0] - 10, 102, 'équation', { taille: 20, couleur: CYAN, ancre: 'middle' });
  s += t(555, 102, 'H₂O₂(aq) + 2I⁻(aq) + 2H⁺(aq) → I₂(aq) + 2H₂O(l)', { taille: 21, ancre: 'middle' });
  const lignes: [string, string[], string][] = [
    ['initial (x = 0)', ['2,0', '10,0', 'excès', '0', 'solvant'], P.ink],
    ['en cours (x)', ['2,0 − x', '10,0 − 2x', 'excès', 'x', 'solvant'], BLEU],
    ['final (x_{max})', ['2,0 − x_{max}', '10,0 − 2x_{max}', 'excès', 'x_{max}', 'solvant'], VERT],
  ];
  lignes.forEach(([nom, cases, c], i) => {
    const y = ys[i + 1] + 30;
    s += t(COLS[0] - 10, y, nom, { taille: 19, couleur: c, ancre: 'middle' });
    cases.forEach((v, j) => { s += t(COLS[j + 1], y, v, { taille: 19, couleur: v === 'excès' || v === 'solvant' ? FAIBLE : c, ancre: 'middle' }); });
  });
  s += t(450, 280, 'quantités de matière en mmol', { taille: 17, couleur: FAIBLE, ancre: 'middle' });
  return s;
}
export const PHYS_CH10_TABLEAU_AVANCEMENT: ScientificSchema = {
  id: 'phys_ch10_tableau_avancement',
  title: 'Croquis — Le tableau d’avancement, x_max et le réactif limitant',
  subject: 'chemistry',
  keywords: ['tableau d’avancement', 'avancement maximal', 'x_max', 'réactif limitant', 'état initial', 'état final', 'coefficients stœchiométriques', 'deux hypothèses', 'composition à une date'],
  metadata: meta('Dresser le tableau d’avancement, trouver x_max et le réactif limitant',
    ['Remplir les trois lignes du tableau avec les coefficients', 'Trouver x_max par les deux hypothèses et garder la plus petite', 'Éviter l’oubli du coefficient 2'],
    ['dessiner le tableau d’avancement de l’exemple A', 'montrer comment on trouve x_max et le limitant', 'expliquer l’erreur du coefficient oublié'],
    ['Écrire l’équation avec les états', 'Remplir l’état initial', 'Écrire la ligne en cours avec les coefficients', 'Faire les deux hypothèses', 'Conclure : la plus petite valeur, réactif limitant']),
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'tableau', label: 'Le tableau', delay: 0, svgContent: `${pencilDefs(M2)}${t(450, 44, 'Exemple A : V = 100 mL, n₀(H₂O₂) = 2,0 mmol, n₀(I⁻) = 10,0 mmol, H⁺ en excès', { taille: 21, couleur: JAUNE, ancre: 'middle' })}${tableauAvancement()}` },
    { id: 'hypotheses', label: 'Les deux hypothèses', delay: 700, svgContent: `${t(30, 326, 'Si H₂O₂ s’épuise : 2,0 − x_{max} = 0 → x_{max} = 2,0 mmol', { taille: 21, couleur: BLEU })}${t(30, 366, 'Si I⁻ s’épuise : 10,0 − 2x_{max} = 0 → x_{max} = 5,0 mmol', { taille: 21, couleur: VIOLET })}` },
    { id: 'conclusion', label: 'La plus petite valeur', delay: 1300, svgContent: `${bande(24, 386, 852, 52, VERT, 0.12)}${t(450, 420, 'on garde la plus petite : x_{max} = 2,0 mmol ; H₂O₂ est le réactif limitant', { taille: 22, couleur: VERT, ancre: 'middle' })}` },
    { id: 'piege', label: 'Le piège du coefficient', delay: 1800, svgContent: `${t(450, 480, '⚠ oublier le 2 de 2I⁻ donne x_{max} = 10,0 mmol : faux', { taille: 20, couleur: ROSE, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'en_cours', x: 20, y: 162, width: 860, height: 44, label: 'Ligne en cours', description: 'Un réactif perd (coefficient × x), un produit gagne (coefficient × x).', color: BLEU },
    { id: 'hypotheses', x: 20, y: 300, width: 860, height: 80, label: 'Deux hypothèses', description: 'Chaque réactif épuisé donne une valeur de x_max ; la vraie est la plus petite.', color: VIOLET },
    { id: 'limitant', x: 24, y: 386, width: 852, height: 52, label: 'Réactif limitant', description: 'H₂O₂ s’épuise le premier : x_max = 2,0 mmol.', color: VERT },
  ],
  highlights: [{ id: 'coefficient', cx: COLS[2], cy: 184, radius: 55, label: 'Le coefficient 2' }],
};

/* ─────────────────────────────── 3. C3 : de la conductivité σ à l’avancement x ─────────────────────────────── */
const M3 = 'cin-sig';
const S0 = 0.249, SF = 0.091, XMB = 1.0;
const GS: Repere = { x0: 90, y0: 400, w: 330, h: 300, tmax: 1.2, ymax: 0.30 };
const sigmaDeX = (x: number) => S0 - ((S0 - SF) * x) / XMB;
function sigmaGraphe(): string {
  const fmt = (v: number) => (v >= 0.05 && v < 1 && GS.tmax > 1 ? v.toFixed(2) : v.toFixed(1)).replace('.', ',');
  let s = fleche(M3, GS.x0, GS.y0, GS.x0 + GS.w + 26, GS.y0, FAIBLE, 2.2) + fleche(M3, GS.x0, GS.y0, GS.x0, GS.y0 - GS.h - 26, FAIBLE, 2.2);
  for (const v of [0.2, 0.4, 0.6, 0.8, 1.0]) s += ligne(RX(GS, v), GS.y0 - 5, RX(GS, v), GS.y0 + 5, FAIBLE, 2) + t(RX(GS, v), GS.y0 + 24, v.toFixed(1).replace('.', ','), { taille: 16, couleur: FAIBLE, ancre: 'middle' });
  for (const v of [0.05, 0.10, 0.15, 0.20, 0.25]) s += ligne(GS.x0 - 5, RY(GS, v), GS.x0 + 5, RY(GS, v), FAIBLE, 2) + t(GS.x0 - 10, RY(GS, v) + 6, v.toFixed(2).replace('.', ','), { taille: 16, couleur: FAIBLE, ancre: 'end' });
  s += t(GS.x0 + GS.w + 26, GS.y0 + 46, 'x (mmol)', { taille: 18, couleur: FAIBLE, ancre: 'end' }) + t(GS.x0 + 10, GS.y0 - GS.h - 22, 'σ (S/m)', { taille: 18, couleur: FAIBLE });
  void fmt;
  return s;
}
function sigmaDroite(): string {
  let s = ligne(RX(GS, 0), RY(GS, S0), RX(GS, XMB), RY(GS, SF), CYAN, 4);
  s += point(RX(GS, 0), RY(GS, S0)) + t(RX(GS, 0) + 14, RY(GS, S0) - 10, 'x = 0 : σ₀ = 0,249', { taille: 18, couleur: JAUNE });
  s += point(RX(GS, XMB), RY(GS, SF)) + t(RX(GS, XMB) - 6, RY(GS, SF) + 34, 'x_{max} : σ_{f} = 0,091', { taille: 18, couleur: JAUNE, ancre: 'middle' });
  return s;
}
function sigmaLecture(): string {
  const xm = 0.5, sm = sigmaDeX(xm);
  let s = ligne(GS.x0, RY(GS, sm), RX(GS, xm), RY(GS, sm), ORANGE, 2.2, '7 6') + ligne(RX(GS, xm), RY(GS, sm), RX(GS, xm), GS.y0, ORANGE, 2.2, '7 6');
  s += point(RX(GS, xm), RY(GS, sm), ORANGE) + t(RX(GS, xm) + 12, RY(GS, sm) - 12, 'σ mesurée = 0,170', { taille: 18, couleur: ORANGE });
  return s;
}
export const PHYS_CH10_SIGMA_VERS_X: ScientificSchema = {
  id: 'phys_ch10_sigma_vers_x',
  title: 'Croquis — De la conductivité σ à l’avancement x (droite σ = f(x))',
  subject: 'chemistry',
  keywords: ['conductimétrie', 'conductivité', 'σ en fonction de x', 'x = x_max·(σ₀ − σ)/(σ₀ − σ_f)', 'σ₀', 'σ_f', 'saponification', 'déterminer l’avancement', 'mesure de conductivité', 'relation affine'],
  metadata: meta('Déterminer x à partir d’une mesure de conductivité',
    ['Voir que σ est une fonction affine de x', 'Placer σ₀ (x = 0) et σ_f (x = x_max)', 'Écrire et utiliser x = x_max·(σ₀ − σ)/(σ₀ − σ_f)'],
    ['montrer comment passer de σ à x', 'expliquer pourquoi σ diminue pendant la saponification', 'faire le calcul de x pour une conductivité mesurée'],
    ['Tracer σ en fonction de x', 'Placer σ₀ et σ_f', 'Relier : une droite', 'Lire x pour σ mesurée', 'Écrire la relation et le calcul']),
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'repere', label: 'Le repère σ(x)', delay: 0, svgContent: `${pencilDefs(M3)}${t(450, 40, 'Exemple B : CH₃COOC₂H₅(aq) + HO⁻(aq) → CH₃COO⁻(aq) + C₂H₅OH(aq)', { taille: 21, couleur: JAUNE, ancre: 'middle' })}${sigmaGraphe()}` },
    { id: 'droite', label: 'σ₀ et σ_f, une droite', delay: 500, svgContent: sigmaDroite() },
    { id: 'pourquoi', label: 'Pourquoi σ diminue', delay: 900, svgContent: `${t(490, 112, 'un ion HO⁻ (grand λ) est remplacé', { taille: 19 })}${t(490, 140, 'par un ion CH₃COO⁻ (petit λ) : σ diminue', { taille: 19 })}${t(490, 176, 'σ est une fonction affine de x', { taille: 19, couleur: CYAN })}` },
    { id: 'relation', label: 'La relation', delay: 1400, svgContent: `${bande(482, 200, 400, 76, JAUNE, 0.1)}${ligneFrac(500, 248, 'x = x_{max} ·', 'σ₀ − σ', 'σ₀ − σ_{f}', '', { taille: 24, couleur: JAUNE })}` },
    { id: 'lecture', label: 'Une mesure, un x', delay: 1900, svgContent: `${sigmaLecture()}${ligneFrac(490, 336, 'x = 1,0 ×', '0,249 − 0,170', '0,249 − 0,091', '', { taille: 20 })}${t(490, 396, 'x = 0,50 mmol', { taille: 24, couleur: VERT })}` },
    { id: 'piege', label: 'Le piège', delay: 2400, svgContent: `${t(450, 486, '⚠ σ diminue : on écrit σ₀ − σ (positif), jamais σ − σ₀', { taille: 20, couleur: ROSE, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'sigma0', x: 70, y: 70, width: 220, height: 50, label: 'σ₀', description: 'Au départ (x = 0), la soude seule : σ₀ = 0,249 S/m.', color: JAUNE },
    { id: 'sigmaf', x: 300, y: 270, width: 160, height: 80, label: 'σ_f', description: 'À la fin (x = x_max = 1,0 mmol) : σ_f = 0,091 S/m.', color: JAUNE },
    { id: 'relation', x: 482, y: 200, width: 400, height: 76, label: 'La relation', description: 'σ affine en x : x = x_max·(σ₀ − σ)/(σ₀ − σ_f).', color: JAUNE },
    { id: 'calcul', x: 482, y: 300, width: 400, height: 110, label: 'Le calcul', description: 'σ = 0,170 S/m donne x = 0,50 mmol.', color: VERT },
  ],
  highlights: [{ id: 'mesure', cx: RX(GS, 0.5), cy: RY(GS, sigmaDeX(0.5)), radius: 40, label: 'La mesure' }],
};

/* ─────────────────────────────── 4. C5 : la vitesse volumique par la tangente, en quatre gestes ─────────────────────────────── */
const M4 = 'cin-tan';
const XA = (tt: number) => 2.0 * (1 - Math.exp(-tt / 8));
const PA = (tt: number) => (2.0 / 8) * Math.exp(-tt / 8);
const GT: Repere = { x0: 80, y0: 420, w: 420, h: 330, tmax: 40, ymax: 2.5 };
function tangenteGestes(): { point: string; tangente: string; triangle: string } {
  const t0 = 8, x0 = XA(t0), s = PA(t0);
  // La tangente (calculée) : de t = 0 jusqu’à x = 2,5 (bord haut du repère).
  const tA = Math.max(0, t0 - x0 / s), tB = Math.min(GT.tmax, t0 + (GT.ymax - x0) / s);
  const yA = x0 + s * (tA - t0), yB = x0 + s * (tB - t0);
  const tangente = ligne(RX(GT, tA), RY(GT, yA), RX(GT, tB), RY(GT, yB), ORANGE, 3.5);
  // Deux points bien écartés de la tangente : A (t = 0) et B (t = 20 min), lus sur le quadrillage.
  const t1 = 0, t2 = 20, y1 = x0 + s * (t1 - t0), y2 = x0 + s * (t2 - t0);
  let triangle = ligne(RX(GT, t1), RY(GT, y1), RX(GT, t2), RY(GT, y1), ORANGE, 2.2, '7 5') + ligne(RX(GT, t2), RY(GT, y1), RX(GT, t2), RY(GT, y2), ORANGE, 2.2, '7 5');
  triangle += point(RX(GT, t1), RY(GT, y1), ORANGE, 5) + point(RX(GT, t2), RY(GT, y2), ORANGE, 5);
  triangle += t(RX(GT, t1) + 10, RY(GT, y1) - 10, `A (0 ; ${fr(y1, 2)})`, { taille: 17, couleur: ORANGE });
  triangle += t(RX(GT, t2) + 10, RY(GT, y2) + 4, `B (20 ; ${fr(y2, 2)})`, { taille: 17, couleur: ORANGE });
  triangle += t((RX(GT, t1) + RX(GT, t2)) / 2, RY(GT, y1) + 26, 'Δt = 20 min', { taille: 17, couleur: ORANGE, ancre: 'middle' });
  triangle += t(RX(GT, t2) + 10, (RY(GT, y1) + RY(GT, y2)) / 2 + 30, `Δx = ${fr(y2 - y1, 2)}`, { taille: 17, couleur: ORANGE });
  const pt = ligne(RX(GT, t0), RY(GT, x0), RX(GT, t0), GT.y0, FAIBLE, 1.8, '5 5') + point(RX(GT, t0), RY(GT, x0), JAUNE, 7) + t(RX(GT, t0) - 12, RY(GT, x0) - 12, 'M', { taille: 20, couleur: JAUNE, ancre: 'end' });
  return { point: pt, tangente, triangle };
}
const TG = tangenteGestes();
const PENTE8 = (XA(8) + PA(8) * 12 - (XA(8) - PA(8) * 8)) / 20;   // (y2 − y1)/(t2 − t1), lu sur la tangente
export const PHYS_CH10_TANGENTE_QUATRE_GESTES: ScientificSchema = {
  id: 'phys_ch10_tangente_quatre_gestes',
  title: 'Croquis — La vitesse volumique par la tangente, en quatre gestes',
  subject: 'chemistry',
  keywords: ['vitesse volumique', 'v = (1/V)·dx/dt', 'tangente', 'pente de la tangente', 'coefficient directeur', 'dx/dt', 'méthode graphique', 'calculer la vitesse', 'mol·L⁻¹·min⁻¹', 'triangle de pente'],
  metadata: meta('Calculer la vitesse volumique par la tangente à x(t)',
    ['Tracer la tangente au point de la date demandée', 'Lire deux points bien écartés de la tangente', 'Calculer v = (1/V)·Δx/Δt avec V en litres'],
    ['montrer la méthode de la tangente pas à pas', 'calculer la vitesse à t = 8 min', 'expliquer le rôle de 1/V'],
    ['Placer le point M à t = 8 min', 'Tracer la tangente en M', 'Choisir deux points A et B de la tangente', 'Calculer la pente Δx/Δt', 'Diviser par V en litres']),
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'courbe', label: 'La courbe x(t)', delay: 0, svgContent: `${pencilDefs(M4)}${t(450, 36, 'Exemple A : V = 100 mL ; vitesse à t = 8 min', { taille: 23, couleur: JAUNE, ancre: 'middle' })}${axes(M4, GT, 't (min)', 'x (mmol)', [0, 10, 20, 30, 40], [0.5, 1, 1.5, 2])}${courbe(GT, XA, 0, 40)}` },
    { id: 'geste1', label: '1. Le point M', delay: 500, svgContent: `${TG.point}${t(560, 100, '1. le point M de la courbe à t = 8 min', { taille: 19 })}` },
    { id: 'geste2', label: '2. La tangente', delay: 1000, svgContent: `${TG.tangente}${t(560, 140, '2. la tangente en M (orange)', { taille: 19, couleur: ORANGE })}` },
    { id: 'geste3', label: '3. Deux points bien écartés', delay: 1500, svgContent: `${TG.triangle}${t(560, 180, '3. deux points A et B de la tangente', { taille: 19, couleur: ORANGE })}${ligneFrac(560, 236, 'pente =', 'Δx', 'Δt', `= ${fr(PENTE8, 3)} mmol/min`, { taille: 20 })}` },
    { id: 'geste4', label: '4. Diviser par V', delay: 2100, svgContent: `${ligneFrac(560, 304, '4. v =', '1', 'V', '·', { taille: 20, couleur: JAUNE })}${frac(660, 304, 'dx', 'dt', { taille: 20, couleur: JAUNE })[0]}${ligneFrac(560, 370, 'v =', '1', '0,100 L', `× ${fr(PENTE8, 3)}`, { taille: 20 })}${bande(552, 392, 330, 46, VERT, 0.12)}${t(717, 423, `v ≈ ${fr(PENTE8 / 0.1, 2)} mmol·L⁻¹·min⁻¹`, { taille: 21, couleur: VERT, ancre: 'middle' })}` },
    { id: 'piege', label: 'Le piège', delay: 2600, svgContent: `${t(560, 476, '⚠ V en litres : 100 mL = 0,100 L', { taille: 20, couleur: ROSE })}` },
  ],
  annotations: [
    { id: 'tangente', x: 80, y: 80, width: 420, height: 340, label: 'La tangente', description: 'Elle touche la courbe en M et a sa direction ; sa pente est dx/dt à t = 8 min.', color: ORANGE },
    { id: 'pente', x: 552, y: 200, width: 330, height: 60, label: 'La pente', description: 'Deux points bien écartés de la tangente : pente = Δx/Δt ≈ 0,092 mmol/min.', color: ORANGE },
    { id: 'resultat', x: 552, y: 392, width: 330, height: 46, label: 'Le résultat', description: 'v = (1/V)·dx/dt ≈ 0,92 mmol·L⁻¹·min⁻¹ (V = 0,100 L).', color: VERT },
  ],
  highlights: [{ id: 'point_M', cx: RX(GT, 8), cy: RY(GT, XA(8)), radius: 30, label: 'Le point M' }],
};

/* ─────────────────────────────── 5. C7 : t₁/₂ sur quatre courbes ─────────────────────────────── */
const M5 = 'cin-demi';
type Cas = { titre: string; f: (tt: number) => number; y0: number; yf: number; ymax: number; nomY: string; xmax?: number; note: string; noteCouleur: string; pos: [number, number] };
const CAS: Cas[] = [
  { titre: 'x(t), totale : x_{f} = x_{max}', f: XA, y0: 0, yf: 2.0, ymax: 2.5, nomY: 'x (mmol)', note: 'x_{f}/2 = 1,0 → t₁/₂', noteCouleur: VERT, pos: [30, 70] },
  { titre: 'x(t), non totale : x_{f} < x_{max}', f: (tt) => 1.4 * (1 - Math.exp(-tt / 8)), y0: 0, yf: 1.4, ymax: 2.5, nomY: 'x (mmol)', xmax: 2.0, note: 'x_{f}/2 = 0,7 (pas x_{max}/2)', noteCouleur: ROSE, pos: [470, 70] },
  { titre: 'n(H₂O₂)(t) : le réactif diminue', f: (tt) => 2.0 - XA(tt), y0: 2.0, yf: 0, ymax: 2.5, nomY: 'n (mmol)', note: 'n = 1,0 : la moitié consommée', noteCouleur: VERT, pos: [30, 290] },
  { titre: 'σ(t), exemple B : σ diminue', f: (tt) => sigmaDeX(tt / (tt + 10)), y0: S0, yf: SF, ymax: 0.30, nomY: 'σ (S/m)', note: 'σ½ = (σ₀ + σ_{f})/2 = 0,170', noteCouleur: VERT, pos: [470, 290] },
];
function casGraphe(c: Cas, i: number): string {
  const [ox, oy] = c.pos, g: Repere = { x0: ox + 50, y0: oy + 170, w: 320, h: 130, tmax: i === 3 ? 60 : 40, ymax: c.ymax };
  const tmax = g.tmax, ymid = (c.y0 + c.yf) / 2, th = resoudre(c.f, ymid, 0, tmax);
  let s = t(ox + 200, oy + 4, c.titre, { taille: 18, couleur: JAUNE, ancre: 'middle' });
  s += fleche(M5, g.x0, g.y0, g.x0 + g.w + 18, g.y0, FAIBLE, 2) + fleche(M5, g.x0, g.y0, g.x0, g.y0 - g.h - 18, FAIBLE, 2);
  s += t(g.x0 + g.w + 18, g.y0 + 22, 't', { taille: 17, couleur: FAIBLE, ancre: 'end' }) + t(g.x0 + 8, g.y0 - g.h - 8, c.nomY, { taille: 16, couleur: FAIBLE });
  if (c.xmax) s += ligne(g.x0, RY(g, c.xmax), g.x0 + g.w, RY(g, c.xmax), FAIBLE, 1.6, '4 6') + t(g.x0 + g.w, RY(g, c.xmax) - 6, 'x_{max} = 2,0', { taille: 15, couleur: FAIBLE, ancre: 'end' });
  s += ligne(g.x0, RY(g, c.yf), g.x0 + g.w, RY(g, c.yf), FAIBLE, 1.6, '6 5');
  s += courbe(g, c.f, 0, tmax, CYAN, 3.4);
  s += ligne(g.x0, RY(g, ymid), RX(g, th), RY(g, ymid), JAUNE, 2, '6 5') + ligne(RX(g, th), RY(g, ymid), RX(g, th), g.y0, JAUNE, 2, '6 5');
  s += point(RX(g, th), RY(g, ymid), JAUNE, 5) + t(RX(g, th), g.y0 + 22, 't₁/₂', { taille: 17, couleur: JAUNE, ancre: 'middle' });
  s += t(RX(g, th) + 14, RY(g, ymid) + (c.y0 > c.yf ? 22 : -10), c.note, { taille: 16, couleur: c.noteCouleur });
  return s;
}
export const PHYS_CH10_T_DEMI_QUATRE_COURBES: ScientificSchema = {
  id: 'phys_ch10_t_demi_quatre_courbes',
  title: 'Croquis — Lire t₁/₂ sur quatre sortes de courbes',
  subject: 'chemistry',
  keywords: ['temps de demi-réaction', 't₁/₂', 'x_f/2', 'lecture graphique', 'transformation non totale', 'courbe décroissante', 'conductivité σ(t)', 'quantité de réactif n(t)', 'piège x_max/2', 'moitié de l’avancement final'],
  metadata: meta('Définir t₁/₂ et le lire sur une courbe x, n ou σ en fonction de t',
    ['Lire t₁/₂ à x = x_f/2 sur une courbe croissante', 'Utiliser x_f et non x_max quand la transformation n’est pas totale', 'Lire t₁/₂ sur une courbe décroissante (réactif, σ) à mi-chemin entre valeur initiale et valeur finale'],
    ['montrer comment lire t₁/₂ sur différentes courbes', 'expliquer le piège x_max/2', 'lire t₁/₂ sur la courbe de conductivité'],
    ['Repérer la valeur initiale et la valeur finale', 'Calculer la valeur à mi-chemin', 'Horizontale jusqu’à la courbe', 'Verticale jusqu’à l’axe des t', 'Lire t₁/₂']),
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'definition', label: 'La définition', delay: 0, svgContent: `${pencilDefs(M5)}${t(450, 34, 't₁/₂ : durée au bout de laquelle x atteint la moitié de sa valeur finale x_{f}', { taille: 21, couleur: JAUNE, ancre: 'middle' })}` },
    { id: 'cas1', label: 'x(t), totale', delay: 400, svgContent: casGraphe(CAS[0], 0) },
    { id: 'cas2', label: 'x(t), non totale', delay: 900, svgContent: casGraphe(CAS[1], 1) },
    { id: 'cas3', label: 'n(réactif)(t)', delay: 1400, svgContent: casGraphe(CAS[2], 2) },
    { id: 'cas4', label: 'σ(t)', delay: 1900, svgContent: casGraphe(CAS[3], 3) },
    { id: 'regle', label: 'La règle', delay: 2400, svgContent: `${t(450, 508, 'toujours à mi-chemin entre la valeur initiale et la valeur finale (le palier)', { taille: 19, couleur: VERT, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'totale', x: 30, y: 60, width: 420, height: 210, label: 'Totale', description: 'x_f = x_max = 2,0 mmol : t₁/₂ se lit à x = 1,0 mmol.', color: VERT },
    { id: 'non_totale', x: 470, y: 60, width: 420, height: 210, label: 'Non totale', description: 'Le palier x_f = 1,4 mmol reste sous x_max : t₁/₂ se lit à x_f/2 = 0,7 mmol, pas à x_max/2.', color: ROSE },
    { id: 'reactif', x: 30, y: 280, width: 420, height: 210, label: 'Réactif', description: 'n(H₂O₂) passe de 2,0 à 0 : t₁/₂ quand il en reste 1,0 mmol.', color: VERT },
    { id: 'conductivite', x: 470, y: 280, width: 420, height: 210, label: 'Conductivité', description: 'σ passe de 0,249 à 0,091 S/m : t₁/₂ quand σ = 0,170 S/m.', color: VERT },
  ],
  highlights: [{ id: 'piege', cx: 680, cy: 170, radius: 90, label: 'Le piège x_max/2' }],
};

/* ─────────────────────────────── 6. C8 : rédiger au barème, les unités ─────────────────────────────── */
const M6 = 'cin-red';
export const PHYS_CH10_UNITES_REDACTION: ScientificSchema = {
  id: 'phys_ch10_unites_redaction',
  title: 'Croquis — Rédiger un calcul de cinétique : relation, unités, résultat',
  subject: 'chemistry',
  keywords: ['rédaction', 'barème', 'unités', 'conversion', 'V en litres', 'mol/m³', 'mS·m²·mol⁻¹', 'application numérique', 'résultat avec unité', 'piège d’unités'],
  metadata: meta('Rédiger un exercice de suivi temporel comme le barème',
    ['Écrire la relation littérale avant l’application numérique', 'Convertir V, [X] et λ dans les bonnes unités', 'Donner le résultat avec son unité'],
    ['montrer les trois étapes de rédaction', 'rappeler les conversions qui font perdre des points', 'corriger une application numérique sans unités'],
    ['Écrire les trois étapes', 'Lister les conversions', 'Écrire un exemple rédigé', 'Encadrer le résultat avec son unité']),
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'etapes', label: 'Trois étapes', delay: 0, svgContent: `${pencilDefs(M6)}${t(450, 40, 'Rédiger comme le barème : trois étapes', { taille: 24, couleur: JAUNE, ancre: 'middle' })}
      ${bande(30, 64, 260, 70, CYAN, 0.1)}${t(160, 94, '1. la relation littérale', { taille: 19, couleur: CYAN, ancre: 'middle' })}${t(160, 120, 'avant tout nombre', { taille: 17, couleur: FAIBLE, ancre: 'middle' })}
      ${fleche(M6, 296, 99, 336, 99, P.ink, 2.4)}${bande(340, 64, 240, 70, P.ink, 0.06)}${t(460, 94, '2. l’application', { taille: 19, ancre: 'middle' })}${t(460, 120, 'numérique, unités SI', { taille: 17, couleur: FAIBLE, ancre: 'middle' })}
      ${fleche(M6, 586, 99, 626, 99, P.ink, 2.4)}${bande(630, 64, 240, 70, VERT, 0.12)}${t(750, 94, '3. le résultat', { taille: 19, couleur: VERT, ancre: 'middle' })}${t(750, 120, 'avec son unité', { taille: 17, couleur: FAIBLE, ancre: 'middle' })}` },
    { id: 'conversions', label: 'Les conversions', delay: 700, svgContent: `${t(30, 180, 'Les conversions qui coûtent des points', { taille: 20, couleur: JAUNE })}
      ${t(30, 216, '• V en litres : 100 mL = 0,100 L', { taille: 19 })}${t(30, 248, '• 1 mmol = 10^{−3} mol', { taille: 19 })}
      ${t(30, 280, '• conductimétrie : [X] en mol/m³ ; 1 mol/L = 10³ mol/m³', { taille: 19 })}${t(30, 312, '• λ : 1 mS·m²·mol⁻¹ = 10^{−3} S·m²·mol⁻¹ ; σ en S/m', { taille: 19 })}
      ${t(30, 344, '• gaz : P en Pa, V en m³ (1 L = 10^{−3} m³), T en K', { taille: 19 })}` },
    { id: 'exemple', label: 'Un exemple rédigé', delay: 1400, svgContent: `${cadre(500, 160, 380, 214, CYAN, 2)}${t(516, 190, 'Exemple : v à t = 0', { taille: 19, couleur: CYAN })}
      ${ligneFrac(516, 238, '1. v(t) =', '1', 'V', '', { taille: 19 })}${frac(616, 238, 'dx', 'dt', { taille: 19 })[0]}
      ${ligneFrac(516, 300, '2. v(0) =', '1', '0,100', '× 0,25', { taille: 19 })}
      ${t(516, 352, '3. v(0) = 2,5 mmol·L⁻¹·min⁻¹', { taille: 20, couleur: VERT })}` },
    { id: 'pieges', label: 'Les pièges', delay: 2000, svgContent: `${t(30, 410, '⚠ v(0) = 0,25/100 = 0,0025 : faux, V était en mL', { taille: 19, couleur: ROSE })}${t(30, 444, '⚠ σ₀ calculée avec [X] en mol/L : 1000 fois trop petite', { taille: 19, couleur: ROSE })}${t(30, 478, '⚠ un résultat sans unité ne rapporte pas le point', { taille: 19, couleur: ROSE })}` },
  ],
  annotations: [
    { id: 'relation', x: 30, y: 64, width: 260, height: 70, label: 'Relation littérale', description: 'On écrit la relation avec les symboles avant de remplacer.', color: CYAN },
    { id: 'conversions', x: 20, y: 160, width: 470, height: 200, label: 'Conversions', description: 'V en L pour v, [X] en mol/m³ et λ en S·m²·mol⁻¹ pour σ, P en Pa et V en m³ pour les gaz.', color: JAUNE },
    { id: 'exemple', x: 500, y: 160, width: 380, height: 214, label: 'Exemple', description: 'v(0) = (1/0,100) × 0,25 = 2,5 mmol·L⁻¹·min⁻¹.', color: VERT },
  ],
  highlights: [{ id: 'litres', cx: 160, cy: 210, radius: 50, label: 'V en litres' }],
};

void BLEU;
