/**
 * Croquis et schémas de la banque du tuteur pour le cours « phys_ch7_dipole_RL » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Toutes les courbes sont CALCULÉES (échantillonnage de i(t), u_b(t)… avec les valeurs du cours : E = 6 V, R = 50 Ω,
 * r = 10 Ω, L = 0,12 H → I₀ = E/(R + r) = 0,1 A = 100 mA, τ = L/(R + r) = 2 ms), jamais dessinées à la main.
 * Couleurs (lexique, grandeurs électriques) : i et u_R verts, u_b violet, E blanc ; tangente orange, asymptote en
 * pointillés blancs, lectures (63 %, 37 %) cyan ; titres jaunes, résultats verts, pièges roses.
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, BAC_PENCIL_PALETTE_ID, pencilDefs } from '../pencilPalette';

const COURSE = 'phys_ch7_dipole_RL';
const CHAPTER = 'Dipôle RL';
const ORANGE = '#fb923c';          // tangente (Lexique.maths.ROLES)
const JAUNE = '#fde047';           // titres (charte craie)
const VERT = P.positive;           // i, u_R, résultats
const VIOLET = P.reference;        // u_b (Lexique.physique.GRANDEURS)
const CYAN = P.observed;           // lectures graphiques
const ROSE = P.alert;              // pièges

/* ── Valeurs du cours ───────────────────────────────────────────────── */
const E = 6, R = 50, r = 10, L = 0.12;
const I0 = E / (R + r);            // 0,1 A
const TAU = L / (R + r) * 1000;    // 2 ms

/* ── Outils de dessin ───────────────────────────────────────────────── */
const fmt = (v: number) => v.toFixed(1);

/** Chemin SVG d'une fonction échantillonnée : t de t0 à t1 (n pas), X(t) et Y(f(t)) en coordonnées du dessin. */
function chemin(f: (t: number) => number, t0: number, t1: number, X: (t: number) => number, Y: (v: number) => number, n = 120): string {
  let d = '';
  for (let k = 0; k <= n; k++) {
    const t = t0 + (t1 - t0) * k / n;
    d += `${k ? 'L' : 'M'}${fmt(X(t))} ${fmt(Y(f(t)))} `;
  }
  return d.trim();
}

/** Texte à la craie. */
function txt(x: number, y: number, s: string, size: number, color: string, anchor: 'start' | 'middle' | 'end' = 'start', bold = false): string {
  return `<text x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}" font-size="${size}"${bold ? ' font-weight="bold"' : ''} fill="${color}" font-family="${FONT}">${indices(s)}</text>`;
}

/** Écriture du cahier : « u_b » → u indice b, « e^(−t/τ) » → e exposant −t/τ. */
function indices(s: string): string {
  return s
    .replace(/\^\(([^)]*)\)/g, '<tspan baseline-shift="super" font-size="68%">$1</tspan>')
    .replace(/_([A-Za-z0-9]+)/g, '<tspan baseline-shift="sub" font-size="70%">$1</tspan>');
}

/** Largeur approchée d'un texte (police manuscrite). */
const larg = (s: string, size: number) => s.replace(/<[^>]+>|[_^()]/g, '').length * size * 0.5;

/**
 * Une vraie fraction (numérateur sur une barre, dénominateur dessous), comme dans le cahier.
 * (x, y) = début de la fraction sur la ligne de base du texte qui l'entoure. Rend { svg, w }.
 */
function frac(x: number, y: number, num: string, den: string, size: number, color: string): { svg: string; w: number } {
  const s = size * 0.86, w = Math.max(larg(num, s), larg(den, s)) + 8, cx = x + w / 2, yb = y - size * 0.32;
  return {
    svg: `${txt(cx, yb - 5, num, s, color, 'middle')}<line x1="${fmt(x)}" y1="${fmt(yb)}" x2="${fmt(x + w)}" y2="${fmt(yb)}" stroke="${color}" stroke-width="2"/>${txt(cx, yb + s * 0.95, den, s, color, 'middle')}`,
    w,
  };
}

/** Une ligne de relation faite de morceaux : texte simple ou fraction [num, den]. */
function relation(x: number, y: number, morceaux: (string | [string, string])[], size: number, color: string): string {
  let svg = '', cx = x;
  // un texte suivi d'une fraction s'écrit calé à droite contre elle : pas de trou si la police est plus étroite que prévu
  morceaux.forEach((m, k) => {
    if (typeof m === 'string') {
      const w = larg(m, size);
      svg += typeof morceaux[k + 1] === 'object' ? txt(cx + w, y, m, size, color, 'end') : txt(cx, y, m, size, color);
      cx += w;
    } else { const f = frac(cx + 3, y, m[0], m[1], size, color); svg += f.svg; cx += f.w + 8; }
  });
  return svg;
}

/** Flèche (tension ou courant) avec un marqueur de sa couleur. */
function fleche(x1: number, y1: number, x2: number, y2: number, color: string, id: string, w = 3): string {
  return `<defs><marker id="${id}" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 Z" fill="${color}"/></marker></defs>
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}" marker-end="url(#${id})"/>`;
}

/** Symbole normalisé de la bobine (4 boucles), couché entre xa et xb à la hauteur y. */
function symboleBobine(xa: number, xb: number, y: number, color = P.ink, h = 22): string {
  const n = 4, w = (xb - xa) / n;
  let d = `M${xa} ${y}`;
  for (let k = 0; k < n; k++) d += ` C${fmt(xa + k * w)} ${y - h * 1.3} ${fmt(xa + (k + 1) * w)} ${y - h * 1.3} ${fmt(xa + (k + 1) * w)} ${y}`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="3.4" stroke-linecap="round"/>`;
}

/** Axes d'un petit graphe : origine (ox, oy), longueurs lx, ly, noms des axes. */
function axes(ox: number, oy: number, lx: number, ly: number, nomX: string, nomY: string, id: string, size = 19): string {
  return `${fleche(ox, oy, ox + lx, oy, P.muted, `${id}-ax`, 2)}${fleche(ox, oy, ox, oy - ly, P.muted, `${id}-ay`, 2)}
    ${txt(ox + lx, oy + 28, nomX, size, P.ink, 'end')}${txt(ox + 10, oy - ly + 4, nomY, size, P.ink)}`;
}

const META = (lesson: string, objectifs: string[], intents: string[], etapes: string[]) => ({
  courseId: COURSE, chapter: CHAPTER, lesson,
  visualStyle: 'pencil' as const, resourceRole: 'teacher_sketch' as const, paletteId: BAC_PENCIL_PALETTE_ID,
  auditStatus: 'curriculum_reviewed' as const,
  learningObjectives: objectifs, llmIntents: intents, drawingSteps: etapes,
});

/* ════════════════════════════════════════════════════════════════════
 * 1. La bobine en convention récepteur : u_b = L·di/dt + r·i, et les trois cas du signe de di/dt (C1)
 * ════════════════════════════════════════════════════════════════════ */
function petitCas(x: number, titre: string, f: (u: number) => number, ligne1: string, ligne2: string, couleur2: string, id: string): string {
  const ox = x + 30, oy = 410, lx = 200, ly = 86;
  const X = (u: number) => ox + 10 + u * (lx - 30), Y = (v: number) => oy - 12 - v * (ly - 30);
  return `<rect x="${x}" y="284" width="270" height="228" rx="14" fill="none" stroke="${P.muted}" stroke-width="2" stroke-dasharray="6 6"/>
    ${txt(x + 135, 310, titre, 21, JAUNE, 'middle')}
    ${axes(ox, oy, lx, ly, 't', 'i', id, 18)}
    <path d="${chemin(f, 0, 1, X, Y, 40)}" fill="none" stroke="${VERT}" stroke-width="4" stroke-linecap="round"/>
    ${relation(x + 85, 462, [['di', 'dt'], ligne1], 21, P.ink)}
    ${txt(x + 135, 500, ligne2, 21, couleur2, 'middle')}`;
}

export const PHYS_CH7_RL_CONVENTION_BOBINE: ScientificSchema = {
  id: 'phys_ch7_rl_convention_bobine',
  title: 'Croquis — La bobine : u_b = L·di/dt + r·i et le signe de di/dt',
  subject: 'physics',
  keywords: ['bobine', 'inductance', 'henry', 'résistance interne r', 'convention récepteur', 'u_b = L di/dt + r i', 'tension aux bornes de la bobine', 'bobine idéale', 'di/dt', 'pente du courant', 'وشيعة'],
  metadata: META('La bobine et la tension à ses bornes',
    ['Écrire u_b = L·di/dt + r·i en convention récepteur', 'Relier le signe de di/dt (pente de i) au signe du terme L·di/dt'],
    ['dessiner le symbole de la bobine en convention récepteur', 'expliquer les trois cas : i monte, i constant, i descend'],
    ['Dessiner le symbole (L, r) avec la flèche i et la flèche u_b opposée', 'Écrire la relation et le cas de la bobine idéale', 'Trois cadres : i croît, i constant, i décroît']),
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'symbole', label: 'Symbole et convention récepteur', delay: 0, svgContent: `${pencilDefs('rl-conv')}
      ${txt(40, 42, 'Convention récepteur', 26, JAUNE)}
      <line x1="40" y1="150" x2="130" y2="150" stroke="${P.ink}" stroke-width="3"/>
      ${symboleBobine(130, 330, 150)}
      <line x1="330" y1="150" x2="420" y2="150" stroke="${P.ink}" stroke-width="3"/>
      <circle cx="40" cy="150" r="6" fill="${P.ink}"/><circle cx="420" cy="150" r="6" fill="${P.ink}"/>
      ${txt(28, 186, 'A', 22, P.ink, 'middle')}${txt(432, 186, 'B', 22, P.ink, 'middle')}
      ${txt(230, 104, '(L, r)', 24, P.ink, 'middle')}
      ${fleche(56, 136, 118, 136, VERT, 'rl-conv-i')}${txt(86, 124, 'i', 24, VERT, 'middle')}
      ${fleche(400, 214, 60, 214, VIOLET, 'rl-conv-u')}${txt(230, 246, 'u_b = u_AB', 22, VIOLET, 'middle')}` },
    { id: 'relation', label: 'La relation (admise)', delay: 500, svgContent: `
      <rect x="470" y="70" width="400" height="88" rx="12" fill="none" stroke="${JAUNE}" stroke-width="2.5"/>
      ${relation(492, 128, ['u_b = L·', ['di', 'dt'], ' + r·i'], 32, P.ink)}
      ${txt(480, 190, 'L : inductance en henry (H)', 21, P.ink)}
      ${txt(480, 218, 'r : résistance du fil en ohm (Ω)', 21, P.ink)}
      ${relation(480, 256, ['idéale (r = 0) : u_b = L·', ['di', 'dt']], 21, VERT)}` },
    { id: 'trois_cas', label: 'Le signe de di/dt', delay: 1000, svgContent: `
      ${petitCas(20, 'i croît', u => u * 0.9, ' > 0', 'u_b > r·i', P.ink, 'rl-c1')}
      ${petitCas(315, 'i constant', () => 0.6, ' = 0', 'u_b = r·i', VERT, 'rl-c2')}
      ${petitCas(610, 'i décroît', u => 0.9 - u * 0.9, ' < 0', 'u_b < r·i', P.ink, 'rl-c3')}` },
  ],
  annotations: [
    { id: 'convention', x: 30, y: 90, width: 400, height: 170, label: 'Convention récepteur', description: 'La flèche de u_b est opposée au sens de i : c’est dans ce sens que u_b = L·di/dt + r·i.', color: VIOLET },
    { id: 'relation', x: 470, y: 70, width: 400, height: 200, label: 'u_b = L·di/dt + r·i', description: 'Expression admise. di/dt est la pente de la courbe i(t), en A/s.', color: JAUNE },
    { id: 'cas', x: 20, y: 284, width: 860, height: 228, label: 'Trois cas', description: 'Régime permanent (i constant) : la bobine se comporte comme un résistor de résistance r. Si i décroît, L·di/dt est négatif.', color: VERT },
  ],
  highlights: [{ id: 'pente', cx: 450, cy: 390, radius: 140, label: 'di/dt = pente de i(t)' }],
};

/* ════════════════════════════════════════════════════════════════════
 * 2. Continuité de i, saut de u_b (C2)
 * ════════════════════════════════════════════════════════════════════ */
const T1 = 12, TFIN = 24;                                  // ms : rupture à t₁ = 12 ms (6τ), fin du graphe à 24 ms
const iCont = (t: number) => (t < 0 ? 0 : t < T1 ? I0 * (1 - Math.exp(-t / TAU)) : I0 * (1 - Math.exp(-T1 / TAU)) * Math.exp(-(t - T1) / TAU));
const ubCont = (t: number) => (t < 0 ? 0 : t < T1 ? E - R * iCont(t) : -R * iCont(t));   // établissement : u_b = E − R·i ; rupture (maille R + bobine) : u_b = −R·i
const C2 = { ox: 110, lx: 640, oyI: 205, hI: 115, oyU: 395, hU: 21 };
const X2 = (t: number) => C2.ox + (t + 2) * C2.lx / (TFIN + 2);
const YI2 = (i: number) => C2.oyI - i * C2.hI / 0.11;
const YU2 = (u: number) => C2.oyU - u * C2.hU;

export const PHYS_CH7_RL_CONTINUITE_I: ScientificSchema = {
  id: 'phys_ch7_rl_continuite_i',
  title: 'Croquis — i est continue dans la bobine, u_b peut sauter',
  subject: 'physics',
  keywords: ['continuité de i', 'continuité du courant', 'auto-induction', 'retard du courant', 'la bobine s’oppose aux variations de i', 'saut de tension', 'u_b discontinue', 'fermeture et ouverture de K', 'établissement et rupture'],
  metadata: META('Le rôle de la bobine : retard et continuité de i',
    ['Savoir que i ne saute jamais dans une bobine', 'Voir que la tension u_b, elle, peut changer brusquement à la fermeture et à l’ouverture'],
    ['montrer la continuité de i à la fermeture et à l’ouverture', 'opposer i continue et u_b discontinue sur un même axe des temps'],
    ['Tracer i(t) : montée progressive puis descente progressive', 'Tracer u_b(t) avec ses deux sauts', 'Entourer les instants 0 et t₁']),
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'courant', label: 'i(t) continue', delay: 0, svgContent: `${pencilDefs('rl-cont')}
      ${txt(890, 36, 'Fermeture (t = 0), puis ouverture (t = t₁)', 24, JAUNE, 'end')}
      ${axes(C2.ox, C2.oyI, C2.lx + 20, C2.hI + 26, 't', 'i', 'rl-cont-i')}
      <line x1="${X2(0)}" y1="${C2.oyI - C2.hI - 10}" x2="${X2(0)}" y2="${C2.oyU + 120}" stroke="${P.muted}" stroke-width="1.5" stroke-dasharray="5 6"/>
      <line x1="${fmt(X2(T1))}" y1="${C2.oyI - C2.hI - 10}" x2="${fmt(X2(T1))}" y2="${C2.oyU + 120}" stroke="${P.muted}" stroke-width="1.5" stroke-dasharray="5 6"/>
      <path d="${chemin(iCont, -2, TFIN, X2, YI2, 240)}" fill="none" stroke="${VERT}" stroke-width="4" stroke-linecap="round"/>
      <line x1="${C2.ox}" y1="${fmt(YI2(I0))}" x2="${fmt(X2(T1))}" y2="${fmt(YI2(I0))}" stroke="${P.ink}" stroke-width="1.6" stroke-dasharray="8 6"/>
      ${txt(C2.ox - 10, YI2(I0) + 7, 'I₀', 21, P.ink, 'end')}
      ${txt(X2(T1) + 70, YI2(0.075), 'i descend sans saut', 21, VERT)}
      ${txt(X2(3.2), YI2(0.03), 'i monte sans saut', 21, VERT)}` },
    { id: 'tension', label: 'u_b(t) peut sauter', delay: 600, svgContent: `
      ${axes(C2.ox, C2.oyU, C2.lx + 20, 160, 't', 'u_b', 'rl-cont-u')}
      <line x1="${C2.ox}" y1="${C2.oyU}" x2="${C2.ox + C2.lx + 20}" y2="${C2.oyU}" stroke="${P.muted}" stroke-width="2"/>
      <path d="${chemin(ubCont, -2, -0.001, X2, YU2, 10)}" fill="none" stroke="${VIOLET}" stroke-width="4"/>
      <path d="${chemin(ubCont, 0, T1 - 0.001, X2, YU2, 140)}" fill="none" stroke="${VIOLET}" stroke-width="4"/>
      <path d="${chemin(ubCont, T1, TFIN, X2, YU2, 140)}" fill="none" stroke="${VIOLET}" stroke-width="4"/>
      <line x1="${X2(0)}" y1="${YU2(0)}" x2="${X2(0)}" y2="${fmt(YU2(E))}" stroke="${ROSE}" stroke-width="2.5" stroke-dasharray="4 4"/>
      <line x1="${fmt(X2(T1))}" y1="${fmt(YU2(ubCont(T1 - 0.001)))}" x2="${fmt(X2(T1))}" y2="${fmt(YU2(ubCont(T1)))}" stroke="${ROSE}" stroke-width="2.5" stroke-dasharray="4 4"/>
      ${txt(X2(0) + 12, YU2(E) + 6, 'E = 6 V', 20, P.ink)}
      ${txt(X2(T1) - 8, YU2(r * I0) - 12, 'r·I₀ = 1 V', 20, P.ink, 'end')}
      ${txt(X2(T1) + 14, YU2(-R * I0) + 8, '−R·I₀ = −5 V', 20, P.ink)}
` },
    { id: 'retenir', label: 'À retenir', delay: 1200, svgContent: `
      <rect x="560" y="240" width="320" height="88" rx="12" fill="none" stroke="${VERT}" stroke-width="2.5"/>
      ${txt(720, 274, 'i est continue :', 22, VERT, 'middle')}
      ${txt(720, 308, 'elle ne saute jamais', 22, VERT, 'middle')}
      ${txt(760, 470, '⚠ u_b, elle, peut sauter', 22, ROSE, 'middle')}` },
  ],
  annotations: [
    { id: 'i', x: 110, y: 50, width: 660, height: 150, label: 'i(t)', description: 'À la fermeture, i part de 0 ; à l’ouverture, i part de sa valeur et décroît : la bobine retarde l’établissement et la disparition du courant (auto-induction).', color: VERT },
    { id: 'ub', x: 110, y: 230, width: 660, height: 290, label: 'u_b(t)', description: 'u_b passe de 0 à E = 6 V à la fermeture, puis de r·I₀ = 1 V à −R·I₀ = −5 V à l’ouverture (maille R + bobine).', color: VIOLET },
  ],
  highlights: [{ id: 'sauts', cx: 140, cy: 300, radius: 70, label: 'Saut de u_b, pas de i' }],
};

/* ════════════════════════════════════════════════════════════════════
 * 3. Établir l'équation différentielle : additivité → remplacer → ranger (C4)
 * ════════════════════════════════════════════════════════════════════ */
export const PHYS_CH7_RL_EQUATION_ETAPES: ScientificSchema = {
  id: 'phys_ch7_rl_equation_etapes',
  title: 'Croquis — Établir l’équation différentielle du dipôle RL en trois lignes',
  subject: 'physics',
  keywords: ['équation différentielle', 'dipôle RL', 'loi d’additivité des tensions', 'établissement du courant', 'rupture du courant', 'L di/dt + (R + r) i = E', 'forme canonique', 'u_R = R i', 'معادلة تفاضلية'],
  metadata: META('L’équation différentielle (établissement et rupture)',
    ['Établir L·di/dt + (R + r)·i = E par l’additivité des tensions', 'Passer à la rupture en remplaçant E par 0'],
    ['dessiner le circuit avec les flèches des tensions', 'écrire les trois lignes : additivité, remplacer, ranger'],
    ['Circuit : E, R, bobine (L, r), flèches i, u_R, u_b', 'Ligne 1 : u_R + u_b = E', 'Ligne 2 : remplacer u_R et u_b', 'Ligne 3 : ranger, puis diviser par L', 'Rupture : E = 0']),
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'circuit', label: 'Le circuit et ses tensions', delay: 0, svgContent: `${pencilDefs('rl-eq')}
      ${txt(30, 40, 'Établissement (K fermé)', 25, JAUNE)}
      <path d="M70 120 L70 420 L330 420 L330 120 Z" fill="none" stroke="${P.ink}" stroke-width="3"/>
      <rect x="40" y="245" width="60" height="50" fill="#0f2a22" stroke="none"/>
      <circle cx="70" cy="270" r="22" fill="#0f2a22" stroke="${P.ink}" stroke-width="3"/>
      ${txt(70, 278, 'E', 22, P.ink, 'middle')}
      <rect x="160" y="104" width="90" height="32" fill="#0f2a22" stroke="${P.ink}" stroke-width="3"/>
      ${txt(205, 92, 'R', 24, P.ink, 'middle')}
      <rect x="310" y="185" width="40" height="190" fill="#0f2a22" stroke="none"/>
      <path d="M330 190 C300 190 300 230 330 230 C300 230 300 270 330 270 C300 270 300 310 330 310 C300 310 300 350 330 350" fill="none" stroke="${P.ink}" stroke-width="3.4"/>
      ${txt(240, 278, '(L, r)', 22, P.ink, 'middle')}
      ${fleche(100, 120, 150, 120, VERT, 'rl-eq-i')}${txt(120, 106, 'i', 23, VERT, 'middle')}
      ${fleche(250, 160, 162, 160, VERT, 'rl-eq-ur')}${txt(205, 190, 'u_R', 23, VERT, 'middle')}
      ${fleche(372, 360, 372, 186, VIOLET, 'rl-eq-ub')}${txt(384, 280, 'u_b', 23, VIOLET)}
      ${fleche(30, 360, 30, 186, P.ink, 'rl-eq-e')}` },
    { id: 'lignes', label: 'Les trois lignes', delay: 600, svgContent: `
      ${txt(440, 112, '①', 24, JAUNE)}${txt(480, 112, 'u_R + u_b = E', 27, P.ink)}
      ${txt(440, 186, '②', 24, JAUNE)}${relation(480, 186, ['R·i + L·', ['di', 'dt'], ' + r·i = E'], 27, P.ink)}
      ${txt(440, 262, '③', 24, JAUNE)}${relation(480, 262, ['L·', ['di', 'dt'], ' + (R + r)·i = E'], 27, VERT)}
      ${txt(480, 316, 'ou, en divisant par L :', 20, P.muted)}
      ${relation(480, 368, [['di', 'dt'], '+', ['R + r', 'L'], '·i =', ['E', 'L']], 27, VERT)}` },
    { id: 'rupture', label: 'Rupture et piège', delay: 1200, svgContent: `
      <rect x="430" y="400" width="450" height="64" rx="12" fill="none" stroke="${CYAN}" stroke-width="2.2"/>
      ${relation(446, 444, ['Rupture : E = 0 → L·', ['di', 'dt'], ' + (R + r)·i = 0'], 21, CYAN)}
      ${txt(40, 490, '⚠ ne pas oublier le terme r·i de la bobine (R + r, pas R seul)', 22, ROSE)}` },
  ],
  annotations: [
    { id: 'circuit', x: 20, y: 60, width: 390, height: 380, label: 'Circuit', description: 'Convention récepteur pour R et pour la bobine : u_R = R·i et u_b = L·di/dt + r·i.', color: P.ink },
    { id: 'eq', x: 430, y: 70, width: 450, height: 320, label: 'Équation', description: 'Additivité, remplacer, ranger : L·di/dt + (R + r)·i = E.', color: VERT },
  ],
  highlights: [{ id: 'ligne3', cx: 660, cy: 255, radius: 120, label: 'L·di/dt + (R + r)·i = E' }],
};

/* ════════════════════════════════════════════════════════════════════
 * 4. Lire τ sur la courbe : tangente à l'origine et 63 % (établissement), 37 % (rupture) (C7)
 * ════════════════════════════════════════════════════════════════════ */
const G4 = { lx: 330, ly: 240, oy: 400, tmax: 10 };
const iEtab = (t: number) => 100 * (1 - Math.exp(-t / TAU));       // mA
const iRupt = (t: number) => 100 * Math.exp(-t / TAU);
function panneauTau(ox: number, etab: boolean, id: string): string {
  const X = (t: number) => ox + t * G4.lx / G4.tmax, Y = (i: number) => G4.oy - i * G4.ly / 110;
  const f = etab ? iEtab : iRupt, p = etab ? 63 : 37;
  const tang = etab
    ? `<line x1="${X(0)}" y1="${fmt(Y(0))}" x2="${fmt(X(TAU * 1.15))}" y2="${fmt(Y(115))}" stroke="${ORANGE}" stroke-width="3"/>`
    : `<line x1="${X(0)}" y1="${fmt(Y(100))}" x2="${fmt(X(TAU))}" y2="${fmt(Y(0))}" stroke="${ORANGE}" stroke-width="3"/>`;
  return `${axes(ox, G4.oy, G4.lx + 22, G4.ly + 30, 't (ms)', 'i (mA)', id, 19)}
    <path d="${chemin(f, 0, G4.tmax, X, Y, 120)}" fill="none" stroke="${VERT}" stroke-width="4"/>
    ${etab ? `<line x1="${ox}" y1="${fmt(Y(100))}" x2="${fmt(X(G4.tmax))}" y2="${fmt(Y(100))}" stroke="${P.ink}" stroke-width="1.6" stroke-dasharray="8 6"/>` : ''}
    ${txt(ox - 8, Y(100) + 7, etab ? 'I₀' : 'I₀', 20, P.ink, 'end')}
    ${tang}
    <line x1="${ox}" y1="${fmt(Y(p))}" x2="${fmt(X(TAU))}" y2="${fmt(Y(p))}" stroke="${CYAN}" stroke-width="2" stroke-dasharray="6 5"/>
    <line x1="${fmt(X(TAU))}" y1="${fmt(Y(etab ? 100 : p))}" x2="${fmt(X(TAU))}" y2="${G4.oy}" stroke="${CYAN}" stroke-width="2" stroke-dasharray="6 5"/>
    <circle cx="${fmt(X(TAU))}" cy="${fmt(Y(p))}" r="6" fill="${JAUNE}"/>
    ${txt(ox - 8, Y(p) + 7, `${p} %`, 19, CYAN, 'end')}
    ${txt(X(TAU), G4.oy + 30, 'τ', 24, CYAN, 'middle')}`;
}

export const PHYS_CH7_RL_LIRE_TAU: ScientificSchema = {
  id: 'phys_ch7_rl_lire_tau',
  title: 'Croquis — Lire τ : tangente à l’origine, 63 % et 37 %',
  subject: 'physics',
  keywords: ['constante de temps', 'déterminer tau graphiquement', 'tangente à l’origine', '63 %', '37 %', '0,63 I0', '0,37 I0', 'établissement du courant', 'rupture du courant', 'lecture graphique', 'ثابتة الزمن'],
  metadata: META('Exploiter les courbes pour trouver τ',
    ['Lire τ par la tangente à l’origine', 'Lire τ par 63 % de I₀ (établissement) et 37 % de I₀ (rupture)'],
    ['montrer les deux méthodes de lecture de τ côte à côte', 'comparer établissement et rupture'],
    ['Tracer i(t) de l’établissement et son asymptote I₀', 'Tangente à l’origine jusqu’à l’asymptote', 'Horizontale à 63 %, verticale vers τ', 'Même chose à la rupture avec 37 %']),
  category: 'graph', viewBox: '0 0 900 520',
  layers: [
    { id: 'etablissement', label: 'Établissement : tangente et 63 %', delay: 0, svgContent: `${pencilDefs('rl-tau')}
      ${txt(60, 40, 'Établissement', 25, JAUNE)}
      ${panneauTau(80, true, 'rl-tau-e')}
      ${txt(80, 470, 'tangente ∩ asymptote → t = τ', 20, ORANGE)}
      ${txt(80, 502, 'i(τ) = 0,63·I₀', 21, CYAN)}` },
    { id: 'rupture', label: 'Rupture : tangente et 37 %', delay: 700, svgContent: `
      ${txt(510, 40, 'Rupture', 25, JAUNE)}
      ${panneauTau(530, false, 'rl-tau-r')}
      ${txt(530, 470, 'tangente ∩ axe des temps → t = τ', 20, ORANGE)}
      ${txt(530, 502, 'i(τ) = 0,37·I₀', 21, CYAN)}` },
    { id: 'valeur', label: 'Valeur', delay: 1300, svgContent: `
      ${relation(250, 110, ['τ = ', ['L', 'R + r'], ' = 2 ms'], 24, VERT)}` },
  ],
  annotations: [
    { id: 'etab', x: 40, y: 50, width: 400, height: 460, label: 'Établissement', description: 'La tangente à l’origine coupe l’asymptote i = I₀ en t = τ ; i(τ) = 0,63·I₀.', color: ORANGE },
    { id: 'rupt', x: 490, y: 50, width: 400, height: 460, label: 'Rupture', description: 'La tangente à l’origine coupe l’axe des temps en t = τ ; i(τ) = 0,37·I₀.', color: CYAN },
  ],
  highlights: [{ id: 'tau', cx: 450, cy: 260, radius: 200, label: 'Deux façons de lire τ' }],
};

/* ════════════════════════════════════════════════════════════════════
 * 5. Établissement / rupture : équation, solution, A, τ, i(t), u_R(t), u_b(t) côte à côte (C5, C3)
 * ════════════════════════════════════════════════════════════════════ */
function vignette(x: number, y: number, f: (t: number) => number, couleur: string, id: string, bas = false): string {
  // bas : la grandeur est négative, l'axe des temps passe en haut de la vignette et l'axe vertical descend sous lui
  const lx = 150, ly = 70, y0 = bas ? y - ly : y, X = (t: number) => x + t * lx / 10, Y = (v: number) => y0 - v * ly / 1.05;
  const vertical = bas ? `<line x1="${x}" y1="${y0 - 14}" x2="${x}" y2="${y0 + ly + 4}" stroke="${P.muted}" stroke-width="2"/>` : '';
  return `${axes(x, y0, lx + 10, bas ? 16 : ly + 10, 't', '', id, 16)}${vertical}
    <path d="${chemin(f, 0, 10, X, Y, 80)}" fill="none" stroke="${couleur}" stroke-width="3.4"/>`;
}

export const PHYS_CH7_RL_SOLUTIONS: ScientificSchema = {
  id: 'phys_ch7_rl_solutions',
  title: 'Croquis — Établissement et rupture : solution, A, τ, i(t), u_R(t), u_b(t)',
  subject: 'physics',
  keywords: ['solution de l’équation différentielle', 'i(t) = A(1 − e^(−t/τ))', 'i(t) = I0 e^(−t/τ)', 'déterminer A et tau', 'condition initiale i(0)', 'u_R(t)', 'u_b(t)', 'établissement', 'rupture', 'régime permanent', 'I0 = E/(R + r)'],
  metadata: META('La solution et ses constantes',
    ['Écrire i(t), u_R(t), u_b(t) à l’établissement et à la rupture', 'Retrouver A = I₀ = E/(R + r) et τ = L/(R + r)'],
    ['comparer établissement et rupture en un tableau', 'rappeler la condition initiale i(0) de chaque cas'],
    ['Deux colonnes : établissement, rupture', 'Équation, solution, condition initiale', 'Vignettes calculées i(t) et u_b(t)']),
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'colonnes', label: 'Deux colonnes', delay: 0, svgContent: `${pencilDefs('rl-sol')}
      <line x1="450" y1="20" x2="450" y2="462" stroke="${P.muted}" stroke-width="2" stroke-dasharray="6 6"/>
      ${txt(225, 40, 'Établissement', 25, JAUNE, 'middle')}${txt(675, 40, 'Rupture', 25, JAUNE, 'middle')}
      ${relation(30, 90, ['L·', ['di', 'dt'], ' + (R + r)·i = E'], 22, P.ink)}
      ${relation(480, 90, ['L·', ['di', 'dt'], ' + (R + r)·i = 0'], 22, P.ink)}
      ${txt(30, 136, 'i(0) = 0', 21, P.ink)}${txt(480, 136, 'i(0) = I₀', 21, P.ink)}` },
    { id: 'solutions', label: 'Solutions', delay: 600, svgContent: `
      ${txt(30, 180, 'i(t) = A·(1 − e^(−t/τ))', 23, VERT)}
      ${txt(480, 180, 'i(t) = I₀·e^(−t/τ)', 23, VERT)}
      ${relation(30, 232, ['A = I₀ = ', ['E', 'R + r']], 22, VERT)}${relation(250, 232, ['τ = ', ['L', 'R + r']], 22, VERT)}
      ${relation(480, 232, ['τ = ', ['L', 'R + r'], ' (le même τ)'], 22, VERT)}
      ${txt(30, 290, 'u_R = R·i ; u_b = E − R·i', 21, P.ink)}
      ${txt(480, 290, 'u_R = R·i ; u_b = −R·i', 21, P.ink)}` },
    { id: 'vignettes', label: 'Courbes calculées', delay: 1200, svgContent: `
      ${txt(30, 330, 'i(t)', 19, VERT)}${vignette(40, 420, t => 1 - Math.exp(-t / TAU), VERT, 'rl-sol-v1')}
      ${txt(230, 330, 'u_b(t)', 19, VIOLET)}${vignette(240, 420, t => (E - R * iEtab(t) / 1000) / E, VIOLET, 'rl-sol-v2')}
      ${txt(480, 330, 'i(t)', 19, VERT)}${vignette(490, 420, t => Math.exp(-t / TAU), VERT, 'rl-sol-v3')}
      ${txt(708, 334, 'u_b(t) < 0', 19, VIOLET)}${vignette(690, 420, t => -Math.exp(-t / TAU), VIOLET, 'rl-sol-v4', true)}
      ${txt(30, 500, '⚠ vérifier une solution : remplacer i(t) et di/dt dans l’équation', 21, ROSE)}` },
  ],
  annotations: [
    { id: 'etab', x: 20, y: 20, width: 420, height: 480, label: 'Établissement', description: 'i(0) = 0 ; i(t) = I₀(1 − e^(−t/τ)), I₀ = E/(R + r), τ = L/(R + r).', color: VERT },
    { id: 'rupt', x: 460, y: 20, width: 420, height: 480, label: 'Rupture', description: 'i(0) = I₀ ; i(t) = I₀·e^(−t/τ) ; dans la maille R + bobine, u_b = −R·i.', color: VERT },
  ],
  highlights: [{ id: 'A', cx: 220, cy: 220, radius: 110, label: 'A = I₀ = E/(R + r)' }],
};
