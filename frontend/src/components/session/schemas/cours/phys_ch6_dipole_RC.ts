/**
 * Croquis et schémas de la banque du tuteur pour le cours « phys_ch6_dipole_RC » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Couleurs : code des grandeurs du lexique (Lexique.physique.GRANDEURS) — u_C, q et E_e ROUGE ; i et u_R VERT ;
 * E et le générateur BLANC ; charges + roses, − bleu ciel. Charte de la craie : titres jaunes, résultats verts,
 * pièges roses. Toutes les courbes sont CALCULÉES à partir des fonctions exactes (u_C = E(1 − e^(−t/τ)), …).
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, BAC_PENCIL_PALETTE_ID, pencilDefs } from '../pencilPalette';

/* ── Couleurs (craie du tableau, mêmes valeurs que shared/tableau/tableau.js) ── */
const JAUNE = '#facc15';
const ROUGE = '#f87171';
const VERT = '#4ade80';
const ROSE = '#f472b6';
const BLEU = '#7dd3fc';
const BLANC = '#e2e8f0';
const FAIBLE = '#94a3b8';
const ORANGE = '#fb923c';
const CYAN = '#22d3ee';

/* ── Petits outils d'écriture ── */
/** « u_C » → u avec C en indice ; « 10^{−6} » → exposant. */
function ix(s: string): string {
  return s
    .replace(/_\{([^}]+)\}|_([A-Za-z0-9]+)/g, (_m, a, b) => `<tspan baseline-shift="sub" font-size="68%">${a ?? b}</tspan>`)
    .replace(/\^\{([^}]+)\}/g, (_m, a) => `<tspan baseline-shift="super" font-size="68%">${a}</tspan>`);
}
function tx(x: number, y: number, s: string, couleur = BLANC, taille = 20, ancre: 'start' | 'middle' | 'end' = 'start', gras = false): string {
  return `<text x="${x}" y="${y}" font-size="${taille}" fill="${couleur}" text-anchor="${ancre}" font-family="${FONT}"${gras ? ' font-weight="bold"' : ''}>${ix(s)}</text>`;
}
/** Une vraie fraction : numérateur au-dessus d'un trait, dénominateur dessous ; (x, y) = début, ligne de base du texte voisin. */
function frac(x: number, y: number, num: string, den: string, couleur = BLANC, taille = 20): string {
  const l = Math.max(num.replace(/[_{}]/g, '').length, den.replace(/[_{}]/g, '').length) * taille * 0.52 + 10;
  const yb = y - taille * 0.32, cx = x + l / 2;
  return `<line x1="${x}" y1="${yb}" x2="${x + l}" y2="${yb}" stroke="${couleur}" stroke-width="2"/>`
    + tx(cx, yb - taille * (num.includes('_') ? 0.42 : 0.2), num, couleur, taille, 'middle') + tx(cx, yb + taille * 0.92, den, couleur, taille, 'middle');
}
/** Largeur approchée d'une fraction écrite par `frac`. */
function lFrac(num: string, den: string, taille = 20): number {
  return Math.max(num.replace(/[_{}]/g, '').length, den.replace(/[_{}]/g, '').length) * taille * 0.52 + 10;
}
function ligne(x1: number, y1: number, x2: number, y2: number, couleur = BLANC, l = 2.5, tirets = ''): string {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${couleur}" stroke-width="${l}" stroke-linecap="round"${tirets ? ` stroke-dasharray="${tirets}"` : ''}/>`;
}
function fleche(x1: number, y1: number, x2: number, y2: number, couleur = BLANC, l = 3): string {
  const a = Math.atan2(y2 - y1, x2 - x1), k = 13, o = 0.45;
  const p1 = [x2 - k * Math.cos(a - o), y2 - k * Math.sin(a - o)], p2 = [x2 - k * Math.cos(a + o), y2 - k * Math.sin(a + o)];
  return ligne(x1, y1, x2, y2, couleur, l)
    + `<path d="M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} L${x2} ${y2} L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}" fill="none" stroke="${couleur}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
/** Chemin d'une fonction échantillonnée (calculée, jamais dessinée à la main). */
function chemin(f: (t: number) => number, t0: number, t1: number, X: (t: number) => number, Y: (v: number) => number, n = 120): string {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = t0 + (t1 - t0) * i / n;
    d += `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(f(t)).toFixed(1)} `;
  }
  return d.trim();
}
function courbe(f: (t: number) => number, t0: number, t1: number, X: (t: number) => number, Y: (v: number) => number, couleur: string, l = 3.6): string {
  return `<path d="${chemin(f, t0, t1, X, Y)}" fill="none" stroke="${couleur}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
/** Axes d'un repère : origine (ox, oy), longueurs lx (vers la droite), hautHaut (vers le haut), basBas (vers le bas). */
function axes(ox: number, oy: number, lx: number, hautHaut: number, basBas = 0, nomX = 't', nomY = 'u_C'): string {
  return fleche(ox - 4, oy, ox + lx, oy, BLANC, 2.2) + fleche(ox, oy + basBas + 4, ox, oy - hautHaut, BLANC, 2.2)
    + tx(ox + lx - 4, oy + 26, nomX, BLANC, 18, 'end') + tx(ox + 10, oy - hautHaut + 14, nomY, BLANC, 18);
}
function signe(x: number, y: number, plus: boolean): string {
  const c = plus ? ROSE : BLEU;
  return `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${c}" stroke-width="2"/>`
    + ligne(x - 5, y, x + 5, y, c, 2.4) + (plus ? ligne(x, y - 5, x, y + 5, c, 2.4) : '');
}
function cadre(x: number, y: number, w: number, h: number, couleur: string, l = 2.2): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="none" stroke="${couleur}" stroke-width="${l}"/>`;
}
/** Résistor (rectangle) couché entre x1 et x2. */
function resistor(x1: number, x2: number, y: number, nom = 'R'): string {
  const m = (x1 + x2) / 2;
  return ligne(x1, y, m - 34, y) + `<rect x="${m - 34}" y="${y - 13}" width="68" height="26" rx="3" fill="none" stroke="${BLANC}" stroke-width="2.6"/>` + ligne(m + 34, y, x2, y)
    + tx(m, y - 22, nom, BLANC, 20, 'middle');
}
/** Condensateur debout (fil vertical) entre y1 et y2, armatures horizontales. */
function condoV(x: number, y1: number, y2: number, nom = 'C', couleur = BLANC): string {
  const m = (y1 + y2) / 2;
  return ligne(x, y1, x, m - 9) + ligne(x - 26, m - 9, x + 26, m - 9, couleur, 4.2) + ligne(x - 26, m + 9, x + 26, m + 9, couleur, 4.2) + ligne(x, m + 9, x, y2)
    + tx(x + 36, m + 7, nom, BLANC, 20);
}
/** Générateur de tension (cercle + trait) debout. */
function generateurV(x: number, y1: number, y2: number): string {
  const m = (y1 + y2) / 2;
  return ligne(x, y1, x, m - 24) + `<circle cx="${x}" cy="${m}" r="24" fill="none" stroke="${BLANC}" stroke-width="2.6"/>` + ligne(x, m - 24, x, m + 24, BLANC, 2.2) + ligne(x, m + 24, x, y2)
    + tx(x - 34, m + 7, 'E', BLANC, 22, 'end');
}

const meta = (lecon: string, objectifs: string[], intentions: string[], etapes: string[]) => ({
  courseId: 'phys_ch6_dipole_RC', chapter: 'Dipôle RC', lesson: lecon,
  visualStyle: 'pencil' as const, resourceRole: 'teacher_sketch' as const, paletteId: BAC_PENCIL_PALETTE_ID,
  auditStatus: 'curriculum_reviewed' as const,
  learningObjectives: objectifs, llmIntents: intentions, drawingSteps: etapes,
});

/* ════════════════════════════════════════════════════════════════════════════
 * 1. Le condensateur : armatures, convention récepteur, q = C·u_C, i = C·du_C/dt (C1)
 * ════════════════════════════════════════════════════════════════════════════ */
export const PHYS_CH6_CROQUIS_CONDENSATEUR_RELATIONS: ScientificSchema = {
  id: 'phys_ch6_croquis_condensateur_relations',
  title: 'Croquis — Le condensateur : charges des armatures, q = C·u_C et i = C·du_C/dt',
  subject: 'physics',
  keywords: ['condensateur', 'armature', 'charge q', 'q = C u_C', 'capacité', 'farad', 'i = dq/dt', 'i = C du_C/dt', 'convention récepteur', 'مكثف'],
  metadata: meta('Le condensateur', ['Relier la charge q de l’armature A à u_C', 'Écrire i = dq/dt = C·du_C/dt en convention récepteur'],
    ['dessiner un condensateur avec ses charges', 'expliquer q = C u_C et i = C du_C/dt', 'signe de i en charge et en décharge'],
    ['Dessiner les deux armatures et l’isolant', 'Placer +q sur A et −q sur B', 'Flécher i vers A et u_C (convention récepteur)', 'Écrire q = C·u_C puis i = C·du_C/dt', 'Le piège : le signe de i']),
  category: 'structure', viewBox: '0 0 900 520',
  layers: [
    { id: 'armatures', label: 'Deux armatures et un isolant', delay: 0, svgContent: `${pencilDefs('rc6-cond')}
      ${tx(450, 42, 'Le condensateur : deux armatures face à face', JAUNE, 26, 'middle')}
      <rect x="226" y="132" width="28" height="136" fill="${JAUNE}" fill-opacity="0.12"/>
      ${ligne(60, 200, 222, 200)}${ligne(258, 200, 410, 200)}
      ${ligne(222, 132, 222, 268, BLANC, 6)}${ligne(258, 132, 258, 268, BLANC, 6)}
      ${tx(222, 118, 'A', BLANC, 24, 'middle')}${tx(258, 118, 'B', BLANC, 24, 'middle')}
      ${tx(240, 300, 'isolant', FAIBLE, 17, 'middle')}` },
    { id: 'charges', label: 'Charges +q et −q', delay: 450, svgContent: `
      ${signe(203, 150, true)}${signe(203, 185, true)}${signe(203, 220, true)}${signe(203, 255, true)}
      ${signe(277, 150, false)}${signe(277, 185, false)}${signe(277, 220, false)}${signe(277, 255, false)}
      ${tx(150, 350, 'q_A = +q', ROSE, 22, 'middle')}${tx(330, 350, 'q_B = −q', BLEU, 22, 'middle')}` },
    { id: 'fleches', label: 'i et u_C en convention récepteur', delay: 900, svgContent: `
      ${fleche(80, 200, 160, 200, VERT, 3.4)}${tx(118, 186, 'i', VERT, 24, 'middle')}
      <path d="M290 392 Q240 372 196 392" fill="none" stroke="${ROUGE}" stroke-width="3.2" stroke-linecap="round"/>
      ${fleche(205, 388, 192, 394, ROUGE, 3.2)}
      ${tx(240, 420, 'u_C', ROUGE, 24, 'middle')}
      ${tx(240, 452, 'flèche de u_C opposée à i', FAIBLE, 17, 'middle')}` },
    { id: 'relations', label: 'q = C·u_C et i = C·du_C/dt', delay: 1350, svgContent: `
      ${cadre(450, 84, 420, 270, P.muted, 1.6)}
      ${tx(470, 124, 'q = C · u_C', ROUGE, 30)}
      ${tx(470, 156, 'q en C · C en F · u_C en V', FAIBLE, 17)}
      ${tx(470, 184, '1 µF = 10^{−6} F ; 1 nF = 10^{−9} F', FAIBLE, 17)}
      ${tx(470, 250, 'i =', VERT, 28)}${frac(518, 250, 'dq', 'dt', VERT, 28)}
      ${tx(518 + lFrac('dq', 'dt', 28) + 10, 250, '= C ·', VERT, 28)}${frac(518 + lFrac('dq', 'dt', 28) + 84, 250, 'du_C', 'dt', VERT, 28)}
      ${tx(470, 330, 'C est constante : on la sort de la dérivée', BLANC, 17)}` },
    { id: 'piege', label: 'Le piège : le signe de i', delay: 1800, svgContent: `
      ${cadre(450, 372, 420, 118, ROSE, 2)}
      ${tx(470, 404, '⚠ charge : u_C augmente → i > 0', ROSE, 20)}
      ${tx(470, 436, '⚠ décharge : u_C diminue → i < 0', ROSE, 20)}
      ${tx(470, 468, '⚠ q_A + q_B = 0 (neutre au total)', ROSE, 20)}` },
  ],
  annotations: [
    { id: 'arm', x: 180, y: 110, width: 120, height: 200, label: 'Armatures A et B', description: 'Deux conducteurs séparés par un isolant ; A porte +q, B porte −q.', color: ROSE },
    { id: 'rel', x: 450, y: 84, width: 420, height: 270, label: 'Les deux relations', description: 'q = C·u_C ; en convention récepteur, i = dq/dt = C·du_C/dt.', color: VERT },
    { id: 'pie', x: 450, y: 372, width: 420, height: 118, label: 'Le signe de i', description: 'i > 0 pendant la charge, i < 0 pendant la décharge.', color: ROSE },
  ],
  highlights: [
    { id: 'h_uc', cx: 240, cy: 405, radius: 55, label: 'u_C, flèche opposée à i', targetLayerId: 'fleches' },
    { id: 'h_i', cx: 640, cy: 245, radius: 90, label: 'i = C·du_C/dt', targetLayerId: 'relations' },
  ],
};

/* ════════════════════════════════════════════════════════════════════════════
 * 2. Établir l'équation différentielle en quatre lignes, charge et décharge (C4)
 * ════════════════════════════════════════════════════════════════════════════ */
const ED_Y = [118, 190, 262, 346];
export const PHYS_CH6_CROQUIS_EQUATION_DIFFERENTIELLE: ScientificSchema = {
  id: 'phys_ch6_croquis_equation_differentielle',
  title: 'Croquis — L’équation différentielle de u_C en quatre lignes (charge et décharge)',
  subject: 'physics',
  keywords: ['équation différentielle', 'loi d’additivité', 'u_R + u_C = E', 'RC du_C/dt + u_C = E', 'charge', 'décharge', 'établir', 'معادلة تفاضلية'],
  metadata: meta('L’équation différentielle', ['Établir l’équation différentielle de u_C pendant la charge', 'Passer à la décharge (second membre nul)'],
    ['établir l’équation différentielle du dipôle RC', 'méthode en quatre lignes pour l’équation de u_C', 'équation de la décharge'],
    ['Dessiner le circuit et flécher i, u_R, u_C', 'Loi d’additivité', 'Loi d’Ohm', 'i = C du_C/dt', 'Remplacer et ranger', 'Décharge : E devient 0']),
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'circuit', label: 'Le circuit fléché', delay: 0, svgContent: `${pencilDefs('rc6-ed')}
      ${tx(450, 40, 'Établir l’équation de u_C : quatre lignes', JAUNE, 26, 'middle')}
      ${generateurV(70, 110, 330)}${ligne(70, 110, 120, 110)}${resistor(120, 260, 110)}${ligne(260, 110, 300, 110)}
      ${condoV(300, 110, 330)}${ligne(70, 330, 300, 330)}
      ${fleche(88, 110, 118, 110, VERT, 3)}${tx(98, 96, 'i', VERT, 20, 'middle')}
      ${fleche(220, 150, 160, 150, VERT, 3)}${tx(190, 176, 'u_R', VERT, 20, 'middle')}
      ${fleche(258, 250, 258, 190, ROUGE, 3)}${tx(236, 228, 'u_C', ROUGE, 20, 'end')}
      ${fleche(30, 280, 30, 160, BLANC, 2.6)}
      ${tx(70, 372, 'charge : K fermé sur E', FAIBLE, 17)}` },
    { id: 'l1', label: '① additivité', delay: 400, svgContent: `
      ${tx(390, ED_Y[0], '①', JAUNE, 24)}${tx(426, ED_Y[0], 'u_R + u_C = E', BLANC, 26)}${tx(870, ED_Y[0], 'additivité', FAIBLE, 17, 'end')}` },
    { id: 'l2', label: '② loi d’Ohm', delay: 800, svgContent: `
      ${tx(390, ED_Y[1], '②', JAUNE, 24)}${tx(426, ED_Y[1], 'u_R = R · i', VERT, 26)}${tx(870, ED_Y[1], 'loi d’Ohm', FAIBLE, 17, 'end')}` },
    { id: 'l3', label: '③ i = C du_C/dt', delay: 1200, svgContent: `
      ${tx(390, ED_Y[2], '③', JAUNE, 24)}${tx(426, ED_Y[2], 'i = C ·', VERT, 26)}${frac(512, ED_Y[2], 'du_C', 'dt', VERT, 26)}${tx(870, ED_Y[2], 'condensateur', FAIBLE, 17, 'end')}` },
    { id: 'l4', label: '④ on remplace', delay: 1600, svgContent: `
      ${tx(390, ED_Y[3], '④', JAUNE, 24)}${tx(426, ED_Y[3], 'R·C ·', VERT, 28)}${frac(506, ED_Y[3], 'du_C', 'dt', VERT, 28)}${tx(512 + lFrac('du_C', 'dt', 28), ED_Y[3], '+ u_C = E', VERT, 28)}
      ${cadre(380, ED_Y[3] - 50, 490, 80, VERT, 2.4)}` },
    { id: 'decharge', label: 'La décharge', delay: 2000, svgContent: `
      ${tx(40, 432, 'Décharge (plus de générateur) :', JAUNE, 22)}
      ${tx(380, 432, 'R·C ·', VERT, 26)}${frac(452, 432, 'du_C', 'dt', VERT, 26)}${tx(458 + lFrac('du_C', 'dt', 26), 432, '+ u_C = 0', VERT, 26)}
      ${tx(40, 490, '⚠ en décharge le second membre est 0 ; ne pas oublier R·C devant la dérivée', ROSE, 19)}` },
  ],
  annotations: [
    { id: 'c', x: 20, y: 80, width: 330, height: 300, label: 'Circuit fléché', description: 'Convention récepteur : u_R et u_C fléchées contre i.', color: VERT },
    { id: 'eq', x: 380, y: 296, width: 490, height: 80, label: 'Équation de la charge', description: 'R·C·du_C/dt + u_C = E.', color: VERT },
  ],
  highlights: [
    { id: 'h4', cx: 620, cy: 336, radius: 110, label: 'L’équation obtenue', targetLayerId: 'l4' },
    { id: 'hd', cx: 520, cy: 425, radius: 100, label: 'Décharge : = 0', targetLayerId: 'decharge' },
  ],
};

/* ════════════════════════════════════════════════════════════════════════════
 * 3. Les quatre courbes, charge et décharge (C5) — calculées
 * ════════════════════════════════════════════════════════════════════════════ */
const Q_TMAX = 5.6;   // en unités de τ
function petitGraphe(ox: number, oy: number, lx: number, h: number, f: (t: number) => number, couleur: string, nomY: string, negatif = false): string {
  const X = (t: number) => ox + t * (lx - 18) / Q_TMAX, Y = (v: number) => oy - v * h;
  return axes(ox, oy, lx, h + 26, negatif ? h + 8 : 0, 't', nomY) + courbe(f, 0, Q_TMAX, X, Y, couleur, 3.4);
}
const ex = Math.exp;
export const PHYS_CH6_CROQUIS_QUATRE_COURBES: ScientificSchema = {
  id: 'phys_ch6_croquis_quatre_courbes',
  title: 'Croquis — u_C, q, i et u_R pendant la charge et la décharge (courbes calculées)',
  subject: 'physics',
  keywords: ['quatre courbes', 'u_C(t)', 'q(t)', 'i(t)', 'u_R(t)', 'charge', 'décharge', 'exponentielle', 'E/R', 'solution'],
  metadata: meta('La solution et les quatre courbes', ['Associer à chaque grandeur sa courbe et son expression', 'Voir que q suit u_C et que u_R suit i'],
    ['dessiner les courbes de charge et de décharge', 'allure de i(t) pendant la charge', 'pourquoi i est négatif pendant la décharge'],
    ['Partager le tableau : charge à gauche, décharge à droite', 'u_C (et q = C·u_C) en haut', 'i (et u_R = R·i) en bas', 'Écrire les expressions', 'Le piège : i < 0 en décharge']),
  category: 'graph', viewBox: '0 0 900 540',
  layers: [
    { id: 'titres', label: 'Charge et décharge', delay: 0, svgContent: `${pencilDefs('rc6-qc')}
      ${tx(225, 36, 'Charge', JAUNE, 26, 'middle')}${tx(675, 36, 'Décharge', JAUNE, 26, 'middle')}
      ${ligne(450, 20, 450, 484, FAIBLE, 1.6, '6 6')}` },
    { id: 'uc', label: 'u_C(t) et q(t)', delay: 400, svgContent: `
      ${petitGraphe(60, 196, 360, 110, t => 1 - ex(-t), ROUGE, 'u_C , q')}
      ${ligne(60, 86, 410, 86, BLANC, 1.6, '7 6')}${tx(52, 92, 'E', BLANC, 18, 'end')}
      ${tx(150, 140, 'u_C = E(1 − e^{−t/τ})', ROUGE, 19)}
      ${petitGraphe(500, 196, 360, 110, t => ex(-t), ROUGE, 'u_C , q')}
      ${tx(492, 92, 'E', BLANC, 18, 'end')}
      ${tx(640, 128, 'u_C = E · e^{−t/τ}', ROUGE, 19)}
      ${tx(240, 250, 'q = C · u_C : même allure que u_C', ROUGE, 18, 'middle')}${tx(690, 250, 'q = C · u_C', ROUGE, 18, 'middle')}` },
    { id: 'i', label: 'i(t) et u_R(t)', delay: 900, svgContent: `
      ${petitGraphe(60, 410, 360, 110, t => ex(-t), VERT, 'i , u_R')}
      ${frac(20, 310, 'E', 'R', VERT, 18)}
      ${tx(150, 356, 'i =', VERT, 19)}${frac(186, 356, 'E', 'R', VERT, 19)}${tx(210, 356, '· e^{−t/τ}', VERT, 19)}
      ${petitGraphe(500, 362, 360, 92, t => -ex(-t), VERT, 'i , u_R', true)}
      ${tx(470, 458, '−', VERT, 18, 'end')}${frac(472, 462, 'E', 'R', VERT, 18)}
      ${tx(640, 436, 'i = −', VERT, 19)}${frac(690, 436, 'E', 'R', VERT, 19)}${tx(714, 436, '· e^{−t/τ}', VERT, 19)}
      ${tx(225, 470, 'u_R = R · i : même allure que i', VERT, 18, 'middle')}` },
    { id: 'piege', label: 'Le piège', delay: 1400, svgContent: `
      ${tx(450, 512, '⚠ u_C ne saute jamais ; i saute quand K bascule (positif en charge, négatif en décharge), puis tend vers 0', ROSE, 18, 'middle')}` },
  ],
  annotations: [
    { id: 'ch', x: 30, y: 50, width: 400, height: 430, label: 'Charge', description: 'u_C et q montent vers E et C·E ; i et u_R descendent de E/R et E vers 0.', color: ROUGE },
    { id: 'de', x: 470, y: 50, width: 400, height: 430, label: 'Décharge', description: 'u_C et q descendent vers 0 ; i est négatif, de −E/R vers 0.', color: VERT },
  ],
  highlights: [
    { id: 'hi', cx: 560, cy: 440, radius: 50, label: 'i(0) = −E/R', targetLayerId: 'i' },
  ],
};

/* ════════════════════════════════════════════════════════════════════════════
 * 4. Trois lectures de τ sur les courbes (C7) — tangente et pourcentages calculés
 * ════════════════════════════════════════════════════════════════════════════ */
const LT = { ox: 60, oy: 330, lx: 370, h: 230, tmax: 5.2 };
const ltX = (ox: number) => (t: number) => ox + t * (LT.lx - 20) / LT.tmax;
const ltY = (v: number) => LT.oy - v * LT.h;
export const PHYS_CH6_CROQUIS_LECTURES_TAU: ScientificSchema = {
  id: 'phys_ch6_croquis_lectures_tau',
  title: 'Croquis — Lire τ : tangente à l’origine, 63 % en charge, 37 % en décharge',
  subject: 'physics',
  keywords: ['constante de temps', 'τ graphiquement', 'tangente à l’origine', '63 %', '37 %', 'lecture graphique', 'asymptote', 'déterminer τ'],
  metadata: meta('La constante de temps : la lire', ['Déterminer τ par la tangente à l’origine', 'Déterminer τ par 0,63·E (charge) ou 0,37·E (décharge)'],
    ['comment trouver tau sur la courbe', 'méthode de la tangente à l’origine', 'méthode des 63 % et des 37 %'],
    ['Tracer la courbe de charge et son asymptote', 'Tangente à l’origine jusqu’à l’asymptote', 'Horizontale à 0,63·E', 'Courbe de décharge : tangente jusqu’à l’axe des temps et 0,37·E']),
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'charge', label: 'Courbe de charge', delay: 0, svgContent: `${pencilDefs('rc6-lt')}
      ${tx(225, 40, 'Charge', JAUNE, 26, 'middle')}
      ${axes(LT.ox, LT.oy, LT.lx, LT.h + 40)}
      ${ligne(LT.ox, ltY(1), LT.ox + LT.lx - 10, ltY(1), BLANC, 1.8, '8 6')}${tx(LT.ox - 8, ltY(1) + 6, 'E', BLANC, 20, 'end')}
      ${courbe(t => 1 - ex(-t), 0, LT.tmax, ltX(LT.ox), ltY, ROUGE)}` },
    { id: 'tangente_c', label: 'Tangente à l’origine', delay: 450, svgContent: `
      ${ligne(ltX(LT.ox)(0), ltY(0), ltX(LT.ox)(1.15), ltY(1.15), ORANGE, 2.8)}
      ${ligne(ltX(LT.ox)(1), ltY(1), ltX(LT.ox)(1), LT.oy, ORANGE, 1.8, '5 5')}
      <circle cx="${ltX(LT.ox)(1)}" cy="${ltY(1)}" r="6" fill="${JAUNE}"/>
      ${tx(ltX(LT.ox)(1), LT.oy + 30, 'τ', ORANGE, 24, 'middle')}` },
    { id: 'pourcent_c', label: '0,63·E', delay: 900, svgContent: `
      ${ligne(LT.ox, ltY(0.632), ltX(LT.ox)(1), ltY(0.632), CYAN, 2, '7 5')}
      <circle cx="${ltX(LT.ox)(1)}" cy="${ltY(0.632)}" r="6" fill="${JAUNE}"/>
      ${tx(LT.ox - 8, ltY(0.632) + 6, '0,63·E', CYAN, 18, 'end')}
      ${tx(ltX(LT.ox)(1) + 14, ltY(0.632) + 26, 'à t = τ : u_C = 0,63·E', CYAN, 18)}` },
    { id: 'decharge', label: 'Courbe de décharge', delay: 1350, svgContent: `
      ${tx(675, 40, 'Décharge', JAUNE, 26, 'middle')}
      ${axes(510, LT.oy, LT.lx, LT.h + 40)}
      ${tx(502, ltY(1) + 6, 'E', BLANC, 20, 'end')}
      ${courbe(t => ex(-t), 0, LT.tmax, ltX(510), ltY, ROUGE)}` },
    { id: 'tangente_d', label: 'Tangente et 0,37·E', delay: 1800, svgContent: `
      ${ligne(ltX(510)(0), ltY(1), ltX(510)(1.08), ltY(-0.08), ORANGE, 2.8)}
      <circle cx="${ltX(510)(1)}" cy="${LT.oy}" r="6" fill="${JAUNE}"/>
      ${tx(ltX(510)(1), LT.oy + 30, 'τ', ORANGE, 24, 'middle')}
      ${ligne(510, ltY(0.368), ltX(510)(1), ltY(0.368), CYAN, 2, '7 5')}${ligne(ltX(510)(1), ltY(0.368), ltX(510)(1), LT.oy, CYAN, 1.6, '4 5')}
      <circle cx="${ltX(510)(1)}" cy="${ltY(0.368)}" r="6" fill="${JAUNE}"/>
      ${tx(502, ltY(0.368) + 6, '0,37·E', CYAN, 18, 'end')}
      ${tx(ltX(510)(1) + 16, ltY(0.368) - 14, 'à t = τ : u_C = 0,37·E', CYAN, 18)}` },
    { id: 'bilan', label: 'Bilan', delay: 2250, svgContent: `
      ${tx(450, 410, 'La tangente à l’origine coupe l’asymptote (charge) ou l’axe des temps (décharge) en t = τ', ORANGE, 18, 'middle')}
      ${tx(450, 448, 'Résultat : τ = R·C se lit en abscisse, en secondes', VERT, 21, 'middle')}
      ${tx(450, 492, '⚠ 63 % de E en charge, 37 % de E en décharge — jamais l’inverse', ROSE, 19, 'middle')}` },
  ],
  annotations: [
    { id: 'c', x: 30, y: 60, width: 410, height: 300, label: 'Charge', description: 'Tangente à l’origine jusqu’à u_C = E ; ou horizontale à 0,63·E.', color: ORANGE },
    { id: 'd', x: 470, y: 60, width: 410, height: 300, label: 'Décharge', description: 'Tangente à l’origine jusqu’à l’axe des temps ; ou horizontale à 0,37·E.', color: CYAN },
  ],
  highlights: [
    { id: 'h1', cx: 127, cy: 100, radius: 40, label: 'Tangente ∩ asymptote : t = τ', targetLayerId: 'tangente_c' },
    { id: 'h2', cx: 577, cy: 330, radius: 40, label: 'Tangente ∩ axe des temps : t = τ', targetLayerId: 'tangente_d' },
  ],
};

/* ════════════════════════════════════════════════════════════════════════════
 * 5. τ = R·C est un temps : l'analyse dimensionnelle (C6)
 * ════════════════════════════════════════════════════════════════════════════ */
export const PHYS_CH6_CROQUIS_DIMENSION_TAU: ScientificSchema = {
  id: 'phys_ch6_croquis_dimension_tau',
  title: 'Croquis — Analyse dimensionnelle : τ = R·C a la dimension d’un temps',
  subject: 'physics',
  keywords: ['analyse dimensionnelle', 'dimension de τ', 'τ = RC', 'unité de τ', 'seconde', 'constante de temps', 'influence de R et C', 'تحليل بعدي'],
  metadata: meta('La constante de temps : la calculer', ['Montrer que R·C a la dimension d’un temps', 'Prévoir l’effet de R et de C sur la durée de la charge'],
    ['montrer que tau est un temps', 'analyse dimensionnelle de RC', 'influence de R et C sur la charge'],
    ['[R] par la loi d’Ohm', '[C] par q = C·u et q = I·t', 'Multiplier et simplifier', 'R ou C plus grand : charge plus lente']),
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'R', label: 'Dimension de R', delay: 0, svgContent: `${pencilDefs('rc6-dim')}
      ${tx(450, 42, 'τ = R·C est un temps', JAUNE, 28, 'middle')}
      ${tx(60, 112, 'Loi d’Ohm : u = R·i', FAIBLE, 18)}
      ${tx(60, 162, '[R] =', BLANC, 28)}${frac(140, 162, '[U]', '[I]', BLANC, 28)}` },
    { id: 'C', label: 'Dimension de C', delay: 500, svgContent: `
      ${tx(480, 112, 'q = C·u  et  q = I·t', FAIBLE, 18)}
      ${tx(480, 162, '[C] =', BLANC, 28)}${frac(562, 162, '[Q]', '[U]', BLANC, 28)}${tx(630, 162, '=', BLANC, 28)}${frac(660, 162, '[I]·[T]', '[U]', BLANC, 28)}` },
    { id: 'produit', label: 'Le produit R·C', delay: 1000, svgContent: `
      ${tx(150, 290, '[R·C] =', BLANC, 30)}${frac(270, 290, '[U]', '[I]', BLANC, 30)}${tx(336, 290, '×', BLANC, 30)}${frac(370, 290, '[I]·[T]', '[U]', BLANC, 30)}
      ${ligne(276, 262, 326, 248, ROSE, 3)}${ligne(380, 312, 430, 298, ROSE, 3)}
      ${ligne(276, 312, 326, 298, ROSE, 3)}${ligne(378, 262, 412, 250, ROSE, 3)}
      ${tx(500, 290, '= [T]', VERT, 34)}
      ${cadre(130, 216, 520, 108, VERT, 2.4)}
      ${tx(680, 278, 'τ en seconde (s)', VERT, 24)}` },
    { id: 'influence', label: 'Influence de R et de C', delay: 1500, svgContent: `
      ${tx(60, 384, 'R plus grand  ou  C plus grand  →  τ plus grand  →  charge plus lente', BLANC, 21)}
      ${tx(60, 424, 'régime permanent atteint vers t ≈ 5τ', BLANC, 21)}
      ${tx(60, 476, '⚠ R en Ω et C en F (pas en µF) : 1 kΩ × 220 µF = 10^{3} × 220·10^{−6} = 0,22 s', ROSE, 19)}` },
  ],
  annotations: [
    { id: 'p', x: 130, y: 216, width: 520, height: 108, label: '[R·C] = [T]', description: 'Les dimensions [U] et [I] se simplifient : il reste un temps.', color: VERT },
  ],
  highlights: [
    { id: 'hp', cx: 540, cy: 280, radius: 60, label: '= [T]', targetLayerId: 'produit' },
  ],
};

/* ════════════════════════════════════════════════════════════════════════════
 * 6. Le montage, l'acquisition et les échelons de tension (C3)
 * ════════════════════════════════════════════════════════════════════════════ */
const ech = (x0: number, y0: number, montant: boolean): string => {
  const h = 58, l = 220, xs = x0 + 70;
  const pts = montant ? `M${x0} ${y0} L${xs} ${y0} L${xs} ${y0 - h} L${x0 + l} ${y0 - h}` : `M${x0} ${y0 - h} L${xs} ${y0 - h} L${xs} ${y0} L${x0 + l} ${y0}`;
  return fleche(x0 - 4, y0, x0 + l + 16, y0, BLANC, 2) + fleche(x0, y0 + 4, x0, y0 - h - 26, BLANC, 2)
    + `<path d="${pts}" fill="none" stroke="${BLANC}" stroke-width="3.4" stroke-linejoin="round"/>`
    + tx(x0 - 8, y0 - h + 6, 'E', BLANC, 18, 'end') + tx(xs, y0 + 24, 'K bascule', FAIBLE, 16, 'middle');
};
export const PHYS_CH6_CROQUIS_MONTAGE_ACQUISITION: ScientificSchema = {
  id: 'phys_ch6_croquis_montage_acquisition',
  title: 'Croquis — Le montage RC à deux positions, l’acquisition de u_C et les échelons de tension',
  subject: 'physics',
  keywords: ['montage RC', 'interrupteur K', 'échelon de tension', 'acquisition', 'entrée Y', 'masse', 'brancher', 'oscilloscope', 'régime transitoire', 'continuité de u_C'],
  metadata: meta('Le montage : ce qu’on voit, ce qu’on règle', ['Brancher l’acquisition pour visualiser u_C', 'Reconnaître l’échelon montant (charge) et descendant (décharge)'],
    ['comment brancher l’oscilloscope pour voir u_C', 'qu’est-ce qu’un échelon de tension', 'K en position 1 et 2'],
    ['Dessiner E, K (1 et 2), R et C', 'Flécher u_C', 'Entrée Y à la tête de flèche, masse à l’autre borne', 'Échelon montant puis descendant', 'u_C continue, i discontinu']),
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'circuit', label: 'Le circuit à deux positions', delay: 0, svgContent: `${pencilDefs('rc6-mont')}
      ${tx(450, 40, 'Le montage, l’acquisition, les échelons', JAUNE, 26, 'middle')}
      ${generateurV(70, 80, 360)}${ligne(70, 80, 146, 80)}
      <circle cx="150" cy="80" r="5" fill="${BLANC}"/><circle cx="150" cy="150" r="5" fill="${BLANC}"/><circle cx="214" cy="80" r="5" fill="${BLANC}"/>
      ${ligne(214, 80, 156, 84, JAUNE, 3)}
      ${tx(150, 62, '1', BLANC, 18, 'middle')}${tx(132, 156, '2', BLANC, 18, 'end')}${tx(214, 112, 'K', BLANC, 20, 'middle')}
      ${ligne(214, 80, 240, 80)}${resistor(240, 360, 80)}${ligne(360, 80, 400, 80)}
      ${ligne(150, 155, 150, 360)}
      ${condoV(400, 80, 360)}${ligne(70, 360, 400, 360)}
      ${fleche(372, 260, 372, 190, ROUGE, 3)}${tx(352, 232, 'u_C', ROUGE, 20, 'end')}` },
    { id: 'acquisition', label: 'Entrée Y et masse', delay: 500, svgContent: `
      <rect x="520" y="90" width="150" height="110" rx="10" fill="#0d1a10" stroke="${FAIBLE}" stroke-width="2"/>
      ${tx(595, 126, 'acquisition', FAIBLE, 17, 'middle')}
      <circle cx="560" cy="170" r="7" fill="${ROUGE}"/><circle cx="630" cy="170" r="7" fill="#1f2937" stroke="${BLANC}" stroke-width="1.6"/>
      ${tx(560, 228, 'entrée Y', ROUGE, 17, 'middle')}${tx(640, 228, 'masse', BLANC, 17, 'middle')}
      <path d="M400 80 L470 80 Q500 80 520 120 L560 163" fill="none" stroke="${ROUGE}" stroke-width="2.4" stroke-dasharray="7 5"/>
      <path d="M400 360 L630 360 L630 178" fill="none" stroke="${BLANC}" stroke-width="2.4" stroke-dasharray="7 5"/>
      ${tx(700, 290, 'tête de flèche de u_C', ROUGE, 17)}${tx(700, 312, '→ entrée Y', ROUGE, 17)}
      ${tx(700, 340, 'autre borne → masse', BLANC, 17)}` },
    { id: 'echelons', label: 'Échelons montant et descendant', delay: 1000, svgContent: `
      ${ech(60, 482, true)}${tx(170, 390, 'K en 1 : échelon montant → charge', BLANC, 17, 'middle')}
      ${ech(360, 482, false)}${tx(470, 390, 'K en 2 : échelon descendant → décharge', BLANC, 17, 'middle')}` },
    { id: 'piege', label: 'Continuité', delay: 1500, svgContent: `
      ${cadre(640, 384, 240, 116, ROSE, 2)}
      ${tx(760, 414, '⚠ u_C ne saute pas', ROSE, 19, 'middle')}
      ${tx(760, 444, 'i saute, puis tend vers 0', ROSE, 19, 'middle')}
      ${tx(760, 478, '(charge stockée)', FAIBLE, 16, 'middle')}` },
  ],
  annotations: [
    { id: 'm', x: 30, y: 60, width: 420, height: 320, label: 'Montage', description: 'K en 1 : charge sous E ; K en 2 : R et C seuls, décharge.', color: BLANC },
    { id: 'a', x: 500, y: 80, width: 380, height: 280, label: 'Acquisition', description: 'Entrée Y à la tête de flèche de u_C, masse à l’autre borne.', color: ROUGE },
  ],
  highlights: [
    { id: 'hy', cx: 560, cy: 170, radius: 30, label: 'entrée Y', targetLayerId: 'acquisition' },
    { id: 'hk', cx: 182, cy: 85, radius: 45, label: 'interrupteur K', targetLayerId: 'circuit' },
  ],
};

/* ════════════════════════════════════════════════════════════════════════════
 * 7. Associer deux condensateurs : parallèle et série (C2)
 * ════════════════════════════════════════════════════════════════════════════ */
export const PHYS_CH6_CROQUIS_ASSOCIATIONS: ScientificSchema = {
  id: 'phys_ch6_croquis_associations',
  title: 'Croquis — Condensateurs en parallèle et en série : la capacité équivalente',
  subject: 'physics',
  keywords: ['association de condensateurs', 'capacité équivalente', 'parallèle', 'série', 'C_eq = C1 + C2', '1/C_eq', 'même charge', 'même tension'],
  metadata: meta('Associer des condensateurs', ['Calculer C_eq en parallèle et en série', 'Savoir ce qui est commun : la tension (parallèle) ou la charge (série)'],
    ['capacité équivalente de deux condensateurs', 'différence entre série et parallèle pour les condensateurs'],
    ['Dessiner deux condensateurs côte à côte', 'Même tension, les charges s’ajoutent', 'Dessiner deux condensateurs l’un après l’autre', 'Même charge, les tensions s’ajoutent']),
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'parallele', label: 'En parallèle', delay: 0, svgContent: `${pencilDefs('rc6-assoc')}
      ${tx(225, 42, 'En parallèle', JAUNE, 26, 'middle')}
      ${ligne(80, 90, 370, 90)}${ligne(80, 290, 370, 290)}${ligne(80, 90, 80, 290)}
      ${condoV(170, 90, 290, 'C_1')}${condoV(300, 90, 290, 'C_2')}
      ${tx(225, 330, 'même tension u', BLANC, 20, 'middle')}
      ${tx(225, 362, 'q = q_1 + q_2', BLANC, 20, 'middle')}
      ${tx(225, 420, 'C_{eq} = C_1 + C_2', VERT, 28, 'middle')}
      ${tx(225, 456, 'plus grande que C_1 et C_2', FAIBLE, 17, 'middle')}` },
    { id: 'serie', label: 'En série', delay: 600, svgContent: `
      ${ligne(450, 20, 450, 480, FAIBLE, 1.6, '6 6')}
      ${tx(675, 42, 'En série', JAUNE, 26, 'middle')}
      ${ligne(540, 90, 540, 120)}${condoV(540, 120, 200, 'C_1')}${condoV(540, 200, 280, 'C_2')}${ligne(540, 280, 540, 300)}
      ${tx(675, 324, 'même charge q', BLANC, 20, 'middle')}
      ${tx(675, 354, 'u = u_1 + u_2', BLANC, 20, 'middle')}
      ${frac(568, 410, '1', 'C_{eq}', VERT, 28)}${tx(630, 410, '=', VERT, 28)}${frac(658, 410, '1', 'C_1', VERT, 28)}${tx(710, 410, '+', VERT, 28)}${frac(738, 410, '1', 'C_2', VERT, 28)}
      ${tx(675, 470, 'plus petite que C_1 et C_2', FAIBLE, 17, 'middle')}` },
    { id: 'piege', label: 'Le piège', delay: 1200, svgContent: `
      ${tx(450, 506, '⚠ c’est l’inverse des résistors : en série, les capacités ne s’ajoutent pas', ROSE, 19, 'middle')}` },
  ],
  annotations: [
    { id: 'p', x: 40, y: 60, width: 380, height: 410, label: 'Parallèle', description: 'Même tension ; C_eq = C₁ + C₂.', color: VERT },
    { id: 's', x: 480, y: 60, width: 380, height: 430, label: 'Série', description: 'Même charge ; 1/C_eq = 1/C₁ + 1/C₂.', color: VERT },
  ],
  highlights: [],
};
