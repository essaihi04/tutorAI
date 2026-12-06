/**
 * Croquis et schémas de la banque du tuteur pour le cours « phys_ch13_acides_bases » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Valeurs : celles du cours (exemple F : C = 1,0·10⁻² mol/L ; acide éthanoïque pKa 4,8, pH 3,41 ; acide méthanoïque
 * pKa 3,75 ; ammoniac pKa 9,2, pH 10,60, τ = 0,040 ; méthylamine pKa 10,7 ; exemple J : CH₃COOH 1,0·10⁻² mol/L, 20 mL,
 * dosé par la soude 1,0·10⁻² mol/L). La courbe de dosage est CALCULÉE (électroneutralité résolue par dichotomie), jamais
 * dessinée à main levée. Couleurs : titres jaunes, résultats verts, pièges roses ; AH rose et A⁻ vert comme dans le cours.
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, pencilDefs } from '../pencilPalette';

const COURS = 'phys_ch13_acides_bases';
const CHAPITRE = 'Transformations associées aux réactions acido-basiques';
const JAUNE = P.control, VERT = P.positive, ROSE = P.alert, BLEU = P.input, ORANGE = '#fb923c', CYAN = P.observed;
const AH = '#f9a8d4', AM = '#86efac';

type O = { taille?: number; couleur?: string; ancre?: 'start' | 'middle' | 'end'; gras?: boolean };
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Un texte à la craie (police du croquis). */
function t(x: number, y: number, s: string, o: O = {}): string {
  const corps = esc(s).replace(/\^\(([^)]+)\)/g, '<tspan baseline-shift="super" font-size="68%">$1</tspan>')
    .replace(/\^([0-9,]+)/g, '<tspan baseline-shift="super" font-size="68%">$1</tspan>')
    .replace(/_([A-Za-zÀ-ÿ0-9]+)/g, '<tspan baseline-shift="sub" font-size="68%">$1</tspan>');
  return `<text x="${x}" y="${y}" font-size="${o.taille ?? 20}" fill="${o.couleur ?? P.ink}" text-anchor="${o.ancre ?? 'start'}"${o.gras ? ' font-weight="700"' : ''} font-family="${FONT}">${corps}</text>`;
}
/** Une vraie fraction : numérateur au-dessus d’un trait, dénominateur au-dessous ; renvoie [svg, largeur]. */
function frac(x: number, y: number, num: string, den: string, o: O = {}): [string, number] {
  const k = o.taille ?? 20, w = Math.max(num.length, den.length) * k * 0.52 + 10, c = o.couleur ?? P.ink, cx = x + w / 2;
  const sous = /_/.test(num) ? 0.2 : 0;   // un indice au numérateur descend : on le remonte
  return [`${t(cx, y - k * (0.52 + sous), num, { ...o, ancre: 'middle' })}<line x1="${x}" y1="${y - k * 0.28}" x2="${x + w}" y2="${y - k * 0.28}" stroke="${c}" stroke-width="2"/>${t(cx, y + k * 0.78, den, { ...o, ancre: 'middle' })}`, w];
}
/** « avant fraction après » sur une ligne. */
function ligneFrac(x: number, y: number, avant: string, num: string, den: string, apres = '', o: O = {}): string {
  const k = o.taille ?? 20, wa = avant.length * k * 0.5;
  const [f, w] = frac(x + wa + 4, y, num, den, o);
  return t(x, y, avant, o) + f + (apres ? t(x + wa + w + 10, y, apres, o) : '');
}
const ligne = (x1: number, y1: number, x2: number, y2: number, c: string = P.ink, l = 2.5, pointille = '') =>
  `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${l}" stroke-linecap="round"${pointille ? ` stroke-dasharray="${pointille}"` : ''}/>`;
const fleche = (id: string, x1: number, y1: number, x2: number, y2: number, c = P.ink, l = 2.5, m = 'arrow') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${l}" marker-end="url(#${id}-${m})"/>`;
const cadre = (x: number, y: number, w: number, h: number, c: string, l = 2.5) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="none" stroke="${c}" stroke-width="${l}"/>`;
const bande = (x: number, y: number, w: number, h: number, c: string, a = 0.22) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}" fill-opacity="${a}" stroke="${c}" stroke-width="2"/>`;
const meta = (lesson: string, objectifs: string[], intents: string[], etapes: string[]) => ({
  courseId: COURS, chapter: CHAPITRE, lesson, visualStyle: 'pencil' as const, resourceRole: 'teacher_sketch' as const,
  paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed' as const,
  learningObjectives: objectifs, llmIntents: intents, drawingSteps: etapes,
});

/* ─────────────────────────────── 1. Ke : deux échelles opposées ─────────────────────────────── */
const KE_X0 = 165, KE_X1 = 825, KE_Y = 250;
const keX = (pH: number) => KE_X0 + pH / 14 * (KE_X1 - KE_X0);
const sup = (n: number) => String(n).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]);
function keEchelle(): string {
  let s = ligne(KE_X0, KE_Y, KE_X1 + 18, KE_Y, P.ink, 3);
  for (let p = 0; p <= 14; p += 2) {
    s += ligne(keX(p), KE_Y - 8, keX(p), KE_Y + 8, P.ink, 2.5) + t(keX(p), KE_Y + 32, String(p), { taille: 20, ancre: 'middle' });
  }
  s += t(KE_X1 + 30, KE_Y + 7, 'pH', { taille: 22, couleur: JAUNE });
  return s;
}
function keConcentrations(): string {
  let s = t(KE_X0 - 40, 170, '[H₃O⁺]', { taille: 19, couleur: AH, ancre: 'end' }) + t(KE_X0 - 40, 345, '[HO⁻]', { taille: 19, couleur: CYAN, ancre: 'end' });
  for (let p = 0; p <= 14; p += 2) {
    s += t(keX(p), 170, p === 0 ? '1' : `10^(−${p})`, { taille: 20, couleur: AH, ancre: 'middle' });
    s += t(keX(p), 345, p === 14 ? '1' : `10^(−${14 - p})`, { taille: 20, couleur: CYAN, ancre: 'middle' });
  }
  s += `<path d="M${keX(1)} 135 L${keX(13)} 135" stroke="${AH}" stroke-width="2.5" marker-end="url(#ab-ke-alert-arrow)"/>`;
  s += t(keX(7), 125, '[H₃O⁺] diminue quand le pH augmente', { taille: 17, couleur: AH, ancre: 'middle' });
  s += `<path d="M${keX(1)} 378 L${keX(13)} 378" stroke="${CYAN}" stroke-width="2.5" marker-end="url(#ab-ke-arrow)"/>`;
  s += t(keX(7), 402, '[HO⁻] augmente quand le pH augmente', { taille: 17, couleur: CYAN, ancre: 'middle' });
  return s;
}
export const PHYS_CH13_KE_DEUX_ECHELLES: ScientificSchema = {
  id: 'phys_ch13_ke_deux_echelles',
  title: 'Croquis — Ke : [H₃O⁺] et [HO⁻] sur l’axe des pH',
  subject: 'chemistry',
  keywords: ['produit ionique de l’eau', 'Ke', 'pKe = 14', 'autoprotolyse', '[HO⁻] = Ke/[H₃O⁺]', 'solution acide neutre basique', 'pH 7 neutre', '[H₃O⁺] et [HO⁻]'],
  metadata: meta('Le produit ionique de l’eau Ke',
    ['Lire [H₃O⁺] et [HO⁻] à chaque pH', 'Voir que leur produit reste 1,0·10⁻¹⁴ à 25 °C', 'Situer acide, neutre et basique'],
    ['montrer pourquoi [HO⁻] = Ke/[H₃O⁺]', 'dessiner l’axe des pH avec les deux concentrations', 'expliquer solution acide neutre basique'],
    ['Tracer l’axe des pH de 0 à 14', 'Écrire [H₃O⁺] = 10^(−pH) au-dessus', 'Écrire [HO⁻] = 10^(pH−14) au-dessous', 'Encadrer une colonne : produit 10⁻¹⁴', 'Colorer acide, neutre, basique']),
  category: 'diagram', viewBox: '0 0 900 540',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('ab-ke')}${t(450, 46, 'Ke = [H₃O⁺]·[HO⁻] = 1,0·10^(−14) à 25 °C   (pKe = 14)', { taille: 25, couleur: JAUNE, ancre: 'middle' })}` },
    { id: 'zones', label: 'Acide, neutre, basique', delay: 300, svgContent: `${bande(KE_X0, 205, keX(7) - KE_X0 - 6, 90, AH, 0.12)}${bande(keX(7) + 6, 205, KE_X1 - keX(7) - 6, 90, CYAN, 0.12)}
      ${t(keX(3), 230, 'acide : pH < 7', { taille: 19, couleur: AH, ancre: 'middle' })}${t(keX(12.4), 230, 'basique : pH > 7', { taille: 19, couleur: CYAN, ancre: 'middle' })}` },
    { id: 'axe', label: 'Axe des pH', delay: 600, svgContent: keEchelle() },
    { id: 'concentrations', label: '[H₃O⁺] et [HO⁻]', delay: 1100, svgContent: keConcentrations() },
    { id: 'neutre', label: 'Neutre', delay: 1600, svgContent: `${ligne(keX(7), 156, keX(7), 352, VERT, 3, '7 6')}
      <rect x="${keX(7) - 16}" y="148" width="32" height="212" rx="10" fill="none" stroke="${VERT}" stroke-width="3"/>
      ${t(40, 448, 'neutre (25 °C) : [H₃O⁺] = [HO⁻] = 10^(−7) mol/L, pH = 7', { taille: 20, couleur: VERT })}` },
    { id: 'produit', label: 'Le produit reste 10⁻¹⁴', delay: 2100, svgContent: `<rect x="${keX(10) - 40}" y="148" width="80" height="212" rx="10" fill="none" stroke="${JAUNE}" stroke-width="2.5"/>
      ${t(560, 448, 'pH = 10 : 10^(−10) × 10^(−4) = 10^(−14)', { taille: 19, couleur: JAUNE })}
      ${ligneFrac(40, 506, '[HO⁻] = ', 'Ke', '[H₃O⁺]', '= 10^(pH − 14)', { taille: 21, couleur: VERT })}
      ${t(560, 506, '⚠ pH = 7 neutre : seulement à 25 °C', { taille: 18, couleur: ROSE })}` },
  ],
  annotations: [
    { id: 'axe', x: KE_X0, y: 205, width: KE_X1 - KE_X0, height: 90, label: 'Axe des pH', description: 'De 0 à 14 à 25 °C : acide à gauche de 7, basique à droite.', color: JAUNE },
    { id: 'colonne', x: keX(10) - 40, y: 148, width: 80, height: 212, label: 'Une colonne', description: 'Dans chaque colonne, le produit des deux concentrations vaut Ke = 10⁻¹⁴.', color: VERT },
  ],
  highlights: [{ id: 'neutre', cx: keX(7), cy: 255, radius: 70, label: 'Solution neutre' }],
};

/* ─────────────────────────────── 2. τ d'une base : la chaîne pH → [HO⁻] → τ ─────────────────────────────── */
function tableauBase(): string {
  const x0 = 40, ys = [150, 190, 230, 270], cols = [40, 300, 420, 570, 720, 860];
  let s = '';
  for (const y of [ys[0] - 26, ys[1] - 26, ys[2] - 26, ys[3] - 26, ys[3] + 14]) s += ligne(x0, y, 860, y, P.muted, 1.6);
  for (const x of cols) s += ligne(x, ys[0] - 26, x, ys[3] + 14, P.muted, 1.6);
  s += t(170, ys[0], 'équation', { taille: 18, ancre: 'middle', couleur: JAUNE });
  s += t(360, ys[0], 'NH₃(aq)', { taille: 19, ancre: 'middle' }) + t(495, ys[0], '+ H₂O(l) ⇌', { taille: 19, ancre: 'middle' });
  s += t(645, ys[0], 'NH₄⁺(aq)', { taille: 19, ancre: 'middle' }) + t(790, ys[0], '+ HO⁻(aq)', { taille: 19, ancre: 'middle', couleur: CYAN });
  s += t(170, ys[1], 'état initial (x = 0)', { taille: 17, ancre: 'middle' });
  s += t(360, ys[1], 'C·V', { taille: 19, ancre: 'middle' }) + t(495, ys[1], 'excès', { taille: 17, ancre: 'middle', couleur: P.muted }) + t(645, ys[1], '0', { taille: 19, ancre: 'middle' }) + t(790, ys[1], '0', { taille: 19, ancre: 'middle' });
  s += t(170, ys[2], 'état final (x_f)', { taille: 17, ancre: 'middle' });
  s += t(360, ys[2], 'C·V − x_f', { taille: 19, ancre: 'middle' }) + t(495, ys[2], 'excès', { taille: 17, ancre: 'middle', couleur: P.muted }) + t(645, ys[2], 'x_f', { taille: 19, ancre: 'middle' }) + t(790, ys[2], 'x_f', { taille: 19, ancre: 'middle', couleur: CYAN });
  s += t(170, ys[3], 'si totale (x_max)', { taille: 17, ancre: 'middle' });
  s += t(360, ys[3], '0', { taille: 19, ancre: 'middle' }) + t(495, ys[3], 'excès', { taille: 17, ancre: 'middle', couleur: P.muted }) + t(645, ys[3], 'x_max = C·V', { taille: 18, ancre: 'middle' }) + t(790, ys[3], 'x_max', { taille: 19, ancre: 'middle' });
  return s;
}
export const PHYS_CH13_TAUX_BASE: ScientificSchema = {
  id: 'phys_ch13_taux_base',
  title: 'Croquis — Taux d’avancement d’une base : du pH à τ par Ke',
  subject: 'chemistry',
  keywords: ['taux d’avancement final base', 'τ base pH', 'ammoniac dans l’eau', '[HO⁻] = Ke/[H₃O⁺]', 'tableau d’avancement base', 'τ = [HO⁻]/C', 'pH d’une base', 'NH₃ + H₂O'],
  metadata: meta('Le taux d’avancement final d’une base',
    ['Dresser le tableau d’avancement de la réaction d’une base avec l’eau', 'Passer du pH à [HO⁻] par Ke', 'Calculer τ = [HO⁻]_éq/C'],
    ['montrer comment calculer τ pour une base', 'expliquer pourquoi on passe par Ke pour une base', 'dessiner le tableau d’avancement de l’ammoniac'],
    ['Écrire l’équation avec les états', 'Remplir le tableau d’avancement', 'Écrire la chaîne pH → [H₃O⁺] → [HO⁻] → τ', 'Faire l’application numérique', 'Signaler le piège 10^(−pH)/C']),
  category: 'process', viewBox: '0 0 900 540',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('ab-tb')}${t(450, 42, 'Une base dans l’eau : ammoniac, C = 1,0·10⁻² mol/L, pH = 10,60', { taille: 23, couleur: JAUNE, ancre: 'middle' })}
      ${t(450, 78, 'la base capte un proton de l’eau : il se forme des ions HO⁻', { taille: 18, ancre: 'middle', couleur: P.muted })}` },
    { id: 'tableau', label: 'Tableau d’avancement', delay: 400, svgContent: tableauBase() },
    { id: 'chaine', label: 'La chaîne de calcul', delay: 1000, svgContent: `
      ${cadre(40, 312, 200, 70, BLEU)}${t(140, 343, 'pH = 10,60', { taille: 20, ancre: 'middle', couleur: BLEU })}${t(140, 369, '(mesuré)', { taille: 16, ancre: 'middle', couleur: P.muted })}
      ${fleche('ab-tb', 244, 347, 282, 347)}
      ${cadre(286, 312, 230, 70, AH)}${t(401, 343, '[H₃O⁺] = 10^(−pH)', { taille: 19, ancre: 'middle', couleur: AH })}${t(401, 369, '= 2,5·10^(−11) mol/L', { taille: 17, ancre: 'middle', couleur: AH })}
      ${fleche('ab-tb', 520, 347, 558, 347)}
      ${cadre(562, 300, 298, 94, CYAN)}${ligneFrac(600, 334, '[HO⁻] = ', 'Ke', '[H₃O⁺]', '', { taille: 20, couleur: CYAN })}${t(711, 384, '= 3,98·10^(−4) mol/L', { taille: 18, couleur: CYAN, ancre: 'middle' })}` },
    { id: 'tau', label: 'Le taux τ', delay: 1600, svgContent: `
      ${ligneFrac(60, 450, 'τ = ', 'x_f', 'x_max', '', { taille: 22, couleur: VERT })}${ligneFrac(190, 450, '= ', '[HO⁻]_éq', 'C', '', { taille: 22, couleur: VERT })}${ligneFrac(360, 450, '= ', '3,98·10⁻⁴', '1,0·10⁻²', '= 0,040', { taille: 22, couleur: VERT })}
      <rect x="44" y="408" width="640" height="76" rx="12" fill="none" stroke="${VERT}" stroke-width="2.5"/>
      ${t(700, 440, 'τ < 1 :', { taille: 19, couleur: VERT })}${t(700, 466, 'réaction limitée', { taille: 19, couleur: VERT })}` },
    { id: 'piege', label: 'Le piège', delay: 2100, svgContent: `${t(450, 524, '⚠ pour une base, 10^(−pH) donne [H₃O⁺], pas [HO⁻] : on passe par Ke', { taille: 19, couleur: ROSE, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'tableau', x: 40, y: 124, width: 820, height: 160, label: 'Tableau d’avancement', description: 'x_f = n(HO⁻) formé ; x_max = C·V car la base est le réactif limitant (l’eau est en excès).', color: JAUNE },
    { id: 'ke', x: 562, y: 300, width: 298, height: 94, label: 'Passage par Ke', description: 'Le pH donne [H₃O⁺] ; Ke donne [HO⁻], la concentration de l’ion formé.', color: CYAN },
    { id: 'tau', x: 44, y: 408, width: 640, height: 76, label: 'Résultat', description: 'τ = 0,040 : 4 % seulement des molécules d’ammoniac ont réagi.', color: VERT },
  ],
  highlights: [{ id: 'ke', cx: 711, cy: 347, radius: 80, label: 'Ke donne [HO⁻]' }],
};

/* ─────────────────────────────── 3. Prédominance : l'axe des pH coupé au pKa ─────────────────────────────── */
const PR_X0 = 80, PR_X1 = 820, PR_Y = 200, PKA = 4.8;
const prX = (pH: number) => PR_X0 + pH / 14 * (PR_X1 - PR_X0);
function prAxe(): string {
  let s = ligne(PR_X0, PR_Y, PR_X1 + 20, PR_Y, P.ink, 3);
  for (let p = 0; p <= 14; p += 1) s += ligne(prX(p), PR_Y - 6, prX(p), PR_Y + 6, P.ink, 2) + (p % 2 === 0 ? t(prX(p), PR_Y + 30, String(p), { taille: 18, ancre: 'middle', couleur: P.muted }) : '');
  return s + t(PR_X1 + 30, PR_Y + 7, 'pH', { taille: 22, couleur: JAUNE });
}
export const PHYS_CH13_PREDOMINANCE: ScientificSchema = {
  id: 'phys_ch13_predominance',
  title: 'Croquis — Domaines de prédominance : pH comparé au pKa',
  subject: 'chemistry',
  keywords: ['domaine de prédominance', 'espèce prédominante', 'pH = pKa + log', 'pH et pKa', 'forme acide forme basique', 'diagramme de prédominance', 'AH prédomine', 'A⁻ prédomine'],
  metadata: meta('Les domaines de prédominance',
    ['Écrire pH = pKa + log([A⁻]_éq/[AH]_éq)', 'Trouver l’espèce qui prédomine en comparant pH et pKa', 'Relier le signe du log au rapport des concentrations'],
    ['dessiner l’axe de prédominance d’un couple', 'expliquer quelle espèce prédomine à un pH donné', 'montrer pourquoi pH = pKa donne [AH] = [A⁻]'],
    ['Tracer l’axe des pH', 'Marquer le pKa', 'Colorer AH à gauche et A⁻ à droite', 'Écrire la relation avec la fraction', 'Lire les trois cas', 'Signaler le piège de l’inversion']),
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('ab-pr')}${t(450, 44, 'Couple CH₃COOH/CH₃COO⁻ (AH/A⁻) : pKa = 4,8', { taille: 25, couleur: JAUNE, ancre: 'middle' })}` },
    { id: 'relation', label: 'La relation', delay: 300, svgContent: `${ligneFrac(250, 104, 'pH = pKa + log ', '[A⁻]_éq', '[AH]_éq', '', { taille: 26, couleur: JAUNE })}` },
    { id: 'axe', label: 'Axe des pH', delay: 700, svgContent: prAxe() },
    { id: 'domaines', label: 'Domaines', delay: 1100, svgContent: `${bande(PR_X0, PR_Y - 44, prX(PKA) - PR_X0 - 4, 34, AH, 0.3)}${bande(prX(PKA) + 4, PR_Y - 44, PR_X1 - prX(PKA) - 4, 34, AM, 0.3)}
      ${t((PR_X0 + prX(PKA)) / 2, PR_Y - 20, 'AH prédomine', { taille: 20, couleur: AH, ancre: 'middle' })}${t((prX(PKA) + PR_X1) / 2, PR_Y - 20, 'A⁻ prédomine', { taille: 20, couleur: AM, ancre: 'middle' })}
      ${ligne(prX(PKA), PR_Y - 56, prX(PKA), PR_Y + 10, JAUNE, 3.5)}${t(prX(PKA), PR_Y + 56, 'pKa = 4,8', { taille: 20, couleur: JAUNE, ancre: 'middle' })}` },
    { id: 'cas', label: 'Les trois cas', delay: 1600, svgContent: `
      ${cadre(30, 288, 270, 140, AH)}${t(165, 318, 'pH < pKa', { taille: 21, couleur: AH, ancre: 'middle' })}${t(165, 348, 'log(…) < 0', { taille: 18, ancre: 'middle' })}${t(165, 376, '[A⁻] < [AH]', { taille: 19, ancre: 'middle' })}${t(165, 410, 'AH prédomine', { taille: 20, couleur: VERT, ancre: 'middle' })}
      ${cadre(315, 288, 270, 140, JAUNE)}${t(450, 318, 'pH = pKa', { taille: 21, couleur: JAUNE, ancre: 'middle' })}${t(450, 348, 'log(…) = 0', { taille: 18, ancre: 'middle' })}${t(450, 376, '[A⁻] = [AH]', { taille: 19, ancre: 'middle' })}${t(450, 410, 'autant des deux', { taille: 20, couleur: VERT, ancre: 'middle' })}
      ${cadre(600, 288, 270, 140, AM)}${t(735, 318, 'pH > pKa', { taille: 21, couleur: AM, ancre: 'middle' })}${t(735, 348, 'log(…) > 0', { taille: 18, ancre: 'middle' })}${t(735, 376, '[A⁻] > [AH]', { taille: 19, ancre: 'middle' })}${t(735, 410, 'A⁻ prédomine', { taille: 20, couleur: VERT, ancre: 'middle' })}` },
    { id: 'piege', label: 'Le piège', delay: 2100, svgContent: `${t(450, 470, '⚠ à gauche du pKa (pH petit, milieu plus acide), c’est la forme ACIDE AH', { taille: 19, couleur: ROSE, ancre: 'middle' })}
      ${t(450, 500, 'exemple : pH = 8 > 4,8 → l’ion éthanoate CH₃COO⁻ prédomine', { taille: 18, couleur: VERT, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'pka', x: prX(PKA) - 50, y: PR_Y - 60, width: 100, height: 130, label: 'pKa', description: 'La frontière des deux domaines : [AH] = [A⁻].', color: JAUNE },
    { id: 'cas', x: 30, y: 288, width: 840, height: 140, label: 'Trois cas', description: 'Le signe de pH − pKa est le signe de log([A⁻]/[AH]).', color: VERT },
  ],
  highlights: [{ id: 'frontiere', cx: prX(PKA), cy: PR_Y - 20, radius: 50, label: 'pH = pKa' }],
};

/* ─────────────────────────────── 4. Courbe de dosage (exemple J), calculée ─────────────────────────────── */
const KA_J = Math.pow(10, -4.8), KE = 1e-14, CA = 1e-2, VA = 20, CB = 1e-2;
/** pH du mélange après V mL de soude : électroneutralité [Na⁺] + [H₃O⁺] = [A⁻] + [HO⁻], résolue par dichotomie. */
function phJ(V: number): number {
  const na = CB * V / (VA + V), ca = CA * VA / (VA + V);
  let lo = 0, hi = 14;
  for (let i = 0; i < 60; i++) { const p = (lo + hi) / 2, h = Math.pow(10, -p); if (na + h - ca * KA_J / (KA_J + h) - KE / h > 0) lo = p; else hi = p; }
  return (lo + hi) / 2;
}
const G = { x0: 90, y0: 460, w: 500, h: 392, vmax: 30 };
const gX = (V: number) => G.x0 + V / G.vmax * G.w, gY = (p: number) => G.y0 - p / 14 * G.h;
const derJ = (V: number) => (phJ(V + 1e-3) - phJ(V - 1e-3)) / 2e-3;
const PENTE = 0.2;
function contact(a: number, b: number, montant: boolean): number { for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if ((derJ(m) < PENTE) === montant) a = m; else b = m; } return (a + b) / 2; }
const TV1 = contact(14, 19.95, true), TV2 = contact(20.05, 29, false);
const TB1 = phJ(TV1) - PENTE * TV1, TB2 = phJ(TV2) - PENTE * TV2, TBM = (TB1 + TB2) / 2;
const VE_J = (() => { let a = 19, b = 21; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (phJ(m) - (PENTE * m + TBM) < 0) a = m; else b = m; } return (a + b) / 2; })();
const VE_LU = Math.round(VE_J * 10) / 10, PHE_J = phJ(VE_LU), PH_DEMI = phJ(VE_LU / 2);
const fr1 = (v: number, d = 1) => v.toFixed(d).replace('.', ',');
function cheminCourbe(): string {
  const pts: string[] = [];
  for (let i = 0; i <= 600; i++) { const V = i * G.vmax / 600; pts.push(`${gX(V).toFixed(1)},${gY(phJ(V)).toFixed(1)}`); }
  return `<polyline points="${pts.join(' ')}" fill="none" stroke="${BLEU}" stroke-width="3.5" stroke-linejoin="round"/>`;
}
function axesDosage(): string {
  let s = fleche('ab-cd', G.x0, G.y0, G.x0 + G.w + 26, G.y0, P.ink, 2.2) + fleche('ab-cd', G.x0, G.y0, G.x0, G.y0 - G.h - 22, P.ink, 2.2);
  for (let V = 5; V <= G.vmax; V += 5) s += ligne(gX(V), G.y0 - 5, gX(V), G.y0 + 5, P.ink, 2) + t(gX(V), G.y0 + 26, String(V), { taille: 17, ancre: 'middle', couleur: P.muted });
  for (let p = 2; p <= 14; p += 2) s += ligne(G.x0 - 5, gY(p), G.x0 + 5, gY(p), P.ink, 2) + t(G.x0 - 10, gY(p) + 6, String(p), { taille: 17, ancre: 'end', couleur: P.muted });
  s += t(G.x0 - 10, G.y0 + 6, '0', { taille: 17, ancre: 'end', couleur: P.muted });
  s += t(G.x0 + 12, G.y0 - G.h - 12, 'pH', { taille: 21, couleur: JAUNE }) + t(G.x0 + G.w + 4, G.y0 + 50, 'V_B (mL)', { taille: 18, ancre: 'end', couleur: JAUNE });
  return s;
}
function tangentes(): string {
  const seg = (V0: number, b: number) => ligne(gX(V0 - 7), gY(PENTE * (V0 - 7) + b), gX(V0 + 7), gY(PENTE * (V0 + 7) + b), ORANGE, 2.6);
  return seg(TV1, TB1) + seg(TV2, TB2) + ligne(gX(VE_J - 6), gY(PENTE * (VE_J - 6) + TBM), gX(VE_J + 6), gY(PENTE * (VE_J + 6) + TBM), ORANGE, 2.2, '8 6')
    + t(gX(TV1 + 7) + 4, gY(PENTE * (TV1 + 7) + TB1) + 20, 'T₁', { taille: 18, couleur: ORANGE }) + t(gX(TV2 - 7) - 6, gY(PENTE * (TV2 - 7) + TB2) - 8, 'T₂', { taille: 18, couleur: ORANGE, ancre: 'end' });
}
function pointE(): string {
  const x = gX(VE_LU), y = gY(PHE_J);
  return ligne(x, y, x, G.y0, JAUNE, 2, '6 5') + ligne(G.x0, y, x, y, JAUNE, 2, '6 5') + `<circle cx="${x}" cy="${y}" r="7" fill="${JAUNE}"/>`
    + t(x + 12, y + 26, 'E', { taille: 22, couleur: JAUNE, gras: true }) + t(x, G.y0 + 50, `V_BE = ${fr1(VE_LU)} mL`, { taille: 18, couleur: VERT, ancre: 'middle' })
    + t(G.x0 + 8, y - 8, `pH_E = ${fr1(PHE_J, 2)}`, { taille: 18, couleur: VERT });
}
function demi(): string {
  const x = gX(VE_LU / 2), y = gY(PH_DEMI);
  return ligne(x, y, x, G.y0, AM, 2, '6 5') + ligne(G.x0, y, x, y, AM, 2, '6 5') + `<circle cx="${x}" cy="${y}" r="6.5" fill="${AM}"/>`
    + t(x - 4, G.y0 - 10, 'V_BE/2', { taille: 16, couleur: AM, ancre: 'end' }) + t(G.x0 + 8, y - 8, `pH = pKa = ${fr1(PH_DEMI)}`, { taille: 18, couleur: AM });
}
export const PHYS_CH13_COURBE_DOSAGE: ScientificSchema = {
  id: 'phys_ch13_courbe_dosage',
  title: 'Croquis — Lire une courbe de dosage : E, pH_E et pKa',
  subject: 'chemistry',
  keywords: ['courbe de dosage pH = f(V)', 'point d’équivalence', 'méthode des tangentes parallèles', 'demi-équivalence pH = pKa', 'pH à l’équivalence', 'saut de pH', 'dosage acide éthanoïque soude', 'V_BE'],
  metadata: meta('Exploiter une courbe de dosage',
    ['Trouver E par la méthode des tangentes parallèles', 'Lire pH_E et dire pourquoi il dépasse 7', 'Lire le pKa à la demi-équivalence'],
    ['montrer comment lire une courbe de dosage pH-métrique', 'dessiner les tangentes parallèles et le point E', 'expliquer pH = pKa à la demi-équivalence'],
    ['Tracer les axes pH et V_B', 'Tracer la courbe calculée', 'Tracer deux tangentes parallèles et leur parallèle équidistante', 'Placer E, lire V_BE et pH_E', 'Placer V_BE/2 et lire pKa']),
  category: 'graph', viewBox: '0 0 900 540',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('ab-cd')}${t(450, 34, 'CH₃COOH (20 mL ; 1,0·10⁻² mol/L) dosé par la soude 1,0·10⁻² mol/L', { taille: 21, couleur: JAUNE, ancre: 'middle' })}` },
    { id: 'axes', label: 'Axes', delay: 250, svgContent: axesDosage() },
    { id: 'courbe', label: 'Courbe calculée', delay: 600, svgContent: cheminCourbe() },
    { id: 'tangentes', label: 'Tangentes parallèles', delay: 1200, svgContent: tangentes() },
    { id: 'equivalence', label: 'Point E', delay: 1700, svgContent: pointE() + `${cadre(630, 90, 255, 150, JAUNE)}${t(645, 120, 'À l’équivalence :', { taille: 19, couleur: JAUNE })}${t(645, 150, 'C_A·V_A = C_B·V_BE', { taille: 19, couleur: VERT })}${t(645, 182, `pH_E = ${fr1(PHE_J, 2)} > 7 :`, { taille: 18 })}${t(645, 210, 'il reste la base A⁻', { taille: 18 })}` },
    { id: 'demi', label: 'Demi-équivalence', delay: 2200, svgContent: demi() + `${cadre(630, 262, 255, 120, AM)}${t(645, 292, 'À V_BE/2 :', { taille: 19, couleur: AM })}${t(645, 322, '[AH] = [A⁻]', { taille: 19 })}${t(645, 354, 'donc pH = pKa', { taille: 19, couleur: VERT })}` },
    { id: 'piege', label: 'Le piège', delay: 2600, svgContent: `${t(640, 420, '⚠ E n’est pas à pH = 7', { taille: 18, couleur: ROSE })}${t(640, 446, '(acide faible + base forte)', { taille: 17, couleur: ROSE })}` },
  ],
  annotations: [
    { id: 'saut', x: gX(17), y: gY(11), width: gX(23) - gX(17), height: gY(5) - gY(11), label: 'Saut de pH', description: 'Le pH monte brutalement autour de l’équivalence.', color: BLEU },
    { id: 'E', x: gX(VE_LU) - 30, y: gY(PHE_J) - 30, width: 60, height: 60, label: 'Point E', description: `V_BE = ${fr1(VE_LU)} mL ; pH_E = ${fr1(PHE_J, 2)}.`, color: JAUNE },
    { id: 'demi', x: gX(10) - 30, y: gY(PH_DEMI) - 30, width: 60, height: 60, label: 'Demi-équivalence', description: 'pH = pKa = 4,8.', color: AM },
  ],
  highlights: [{ id: 'E', cx: gX(VE_LU), cy: gY(PHE_J), radius: 40, label: 'Point d’équivalence' }],
};

/* ─────────────────────────────── 5. L'équivalence : avant, à, après ─────────────────────────────── */
function colonneEq(x: number, titre: string, couleur: string, lignes: [string, string][], conclusion: string): string {
  let s = cadre(x, 150, 270, 230, couleur) + t(x + 135, 182, titre, { taille: 21, couleur, ancre: 'middle' });
  lignes.forEach(([a, c], i) => { s += t(x + 18, 222 + i * 34, a, { taille: 18, couleur: c }); });
  return s + t(x + 135, 362, conclusion, { taille: 18, couleur: VERT, ancre: 'middle' });
}
export const PHYS_CH13_EQUIVALENCE: ScientificSchema = {
  id: 'phys_ch13_equivalence',
  title: 'Croquis — L’équivalence d’un dosage : avant, à, après',
  subject: 'chemistry',
  keywords: ['équivalence dosage', 'C_A·V_A = C_B·V_BE', 'réactif limitant dosage', 'réaction de dosage totale', 'n(AH) = n(HO⁻)', 'dosage acido-basique', 'calcul de concentration dosage', 'solution titrante titrée'],
  metadata: meta('Le dosage et l’équivalence',
    ['Écrire la réaction de dosage (rapide, totale, unique)', 'Définir l’équivalence par le changement de réactif limitant', 'Utiliser C_A·V_A = C_B·V_BE'],
    ['expliquer ce qui se passe avant, à et après l’équivalence', 'montrer d’où vient C_A·V_A = C_B·V_BE', 'calculer une concentration par dosage'],
    ['Écrire l’équation de dosage', 'Avant E : HO⁻ limitant', 'À E : mélange stœchiométrique', 'Après E : HO⁻ en excès', 'Écrire la relation et l’application numérique']),
  category: 'comparison', viewBox: '0 0 900 540',
  layers: [
    { id: 'titre', label: 'Équation', delay: 0, svgContent: `${pencilDefs('ab-eq')}${t(450, 42, 'Réaction de dosage : rapide, totale, unique', { taille: 24, couleur: JAUNE, ancre: 'middle' })}
      ${t(450, 92, 'CH₃COOH(aq) + HO⁻(aq) → CH₃COO⁻(aq) + H₂O(l)', { taille: 24, ancre: 'middle' })}` },
    { id: 'avant', label: 'Avant E', delay: 500, svgContent: colonneEq(20, 'avant E (V_B < V_BE)', BLEU, [['HO⁻ versé : limitant', CYAN], ['il reste CH₃COOH', AH], ['CH₃COO⁻ se forme', AM]], 'le pH monte doucement') },
    { id: 'a', label: 'À E', delay: 1000, svgContent: colonneEq(315, 'à E (V_B = V_BE)', JAUNE, [['n(HO⁻) versé', CYAN], ['= n(CH₃COOH) initial', AH], ['les deux sont épuisés', P.ink]], 'changement de limitant') },
    { id: 'apres', label: 'Après E', delay: 1500, svgContent: colonneEq(610, 'après E (V_B > V_BE)', CYAN, [['CH₃COOH épuisé', AH], ['HO⁻ s’accumule', CYAN], ['(en excès)', P.muted]], 'le pH se stabilise') },
    { id: 'relation', label: 'La relation', delay: 2000, svgContent: `${t(450, 424, 'À l’équivalence : C_A·V_A = C_B·V_BE', { taille: 24, couleur: JAUNE, ancre: 'middle' })}
      ${ligneFrac(170, 482, 'C_A = ', 'C_B·V_BE', 'V_A', '', { taille: 22, couleur: VERT })}${ligneFrac(350, 482, '= ', '1,0·10⁻² × 20,0', '20,0', '= 1,0·10⁻² mol/L', { taille: 22, couleur: VERT })}` },
    { id: 'piege', label: 'Le piège', delay: 2500, svgContent: `${t(450, 528, '⚠ V_A : volume de la prise d’essai dosée ; si elle a été diluée, remonter à C₀ par C₀·V₀ = C₁·V₁', { taille: 17, couleur: ROSE, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'a', x: 315, y: 150, width: 270, height: 230, label: 'Équivalence', description: 'Les réactifs ont été mélangés dans les proportions stœchiométriques.', color: JAUNE },
    { id: 'relation', x: 140, y: 400, width: 620, height: 100, label: 'Relation', description: 'n(AH) initial = n(HO⁻) versé à l’équivalence.', color: VERT },
  ],
  highlights: [{ id: 'a', cx: 450, cy: 265, radius: 140, label: 'À l’équivalence' }],
};

/* ─────────────────────────────── 6. Comparer deux acides, deux bases ─────────────────────────────── */
function chaineComp(x: number, y: number, items: [string, string][], couleur: string): string {
  let s = '';
  items.forEach(([a, b], i) => {
    const yy = y + i * 66;
    s += t(x, yy, a, { taille: 20, couleur: i === items.length - 1 ? VERT : couleur }) + t(x + 210, yy, b, { taille: 18, couleur: P.muted });
    if (i < items.length - 1) s += `<path d="M${x + 30} ${yy + 12} L${x + 30} ${yy + 44}" stroke="${couleur}" stroke-width="2.4" marker-end="url(#ab-cmp-arrow)"/>`;
  });
  return s;
}
export const PHYS_CH13_COMPARER: ScientificSchema = {
  id: 'phys_ch13_comparer',
  title: 'Croquis — Comparer deux acides ou deux bases avec le pKa',
  subject: 'chemistry',
  keywords: ['comparer deux acides', 'comparer deux bases', 'acide le plus fort', 'base la plus forte', 'pKa et τ', 'Ka grand pKa petit', 'même concentration', 'axe des pKa'],
  metadata: meta('Comparer des acides et des bases',
    ['Classer deux acides de même concentration par pKa, τ et pH', 'Classer deux bases de même concentration par le pKa de leur couple', 'Éviter l’inversion pour les bases'],
    ['expliquer quel acide est le plus fort', 'expliquer pourquoi une base est plus forte quand le pKa est grand', 'comparer τ et pH de deux solutions'],
    ['Séparer le tableau en deux', 'Acides : pKa petit → Ka grand → τ grand → pH petit', 'Bases : pKa grand → τ grand → pH grand', 'Poser les exemples du cours', 'Signaler le piège']),
  category: 'comparison', viewBox: '0 0 900 540',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('ab-cmp')}${t(450, 42, 'Même concentration C = 1,0·10⁻² mol/L : qui est le plus fort ?', { taille: 24, couleur: JAUNE, ancre: 'middle' })}${ligne(450, 70, 450, 470, P.muted, 2, '6 6')}` },
    { id: 'acides', label: 'Deux acides', delay: 400, svgContent: `${t(225, 92, 'Deux ACIDES', { taille: 23, couleur: AH, ancre: 'middle' })}
      ${chaineComp(40, 140, [['pKa plus petit', 'méthanoïque 3,75'], ['Ka plus grand', '1,8·10⁻⁴'], ['τ plus grand', '0,126 > 0,039'], ['pH plus petit', '2,90 < 3,41'], ['acide plus fort', 'HCOOH']], AH)}` },
    { id: 'bases', label: 'Deux bases', delay: 1100, svgContent: `${t(675, 92, 'Deux BASES', { taille: 23, couleur: CYAN, ancre: 'middle' })}
      ${chaineComp(480, 140, [['pKa plus GRAND', 'méthylamine 10,7'], ['Ka plus petit', '2,0·10⁻¹¹'], ['τ plus grand', '0,20 > 0,040'], ['pH plus grand', '11,30 > 10,60'], ['base plus forte', 'CH₃NH₂']], CYAN)}` },
    { id: 'piege', label: 'Le piège', delay: 1800, svgContent: `${t(450, 500, '⚠ pour les bases, c’est le pKa le plus GRAND (de leur couple) qui donne la base la plus forte', { taille: 18, couleur: ROSE, ancre: 'middle' })}
      ${t(450, 528, 'Ka grand ⇔ pKa petit, car pKa = −log Ka', { taille: 18, couleur: JAUNE, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'acides', x: 20, y: 70, width: 420, height: 400, label: 'Acides', description: 'Le plus petit pKa donne le plus grand τ et le plus petit pH.', color: AH },
    { id: 'bases', x: 460, y: 70, width: 420, height: 400, label: 'Bases', description: 'Le plus grand pKa du couple donne la base la plus forte.', color: CYAN },
  ],
  highlights: [{ id: 'piege', cx: 450, cy: 500, radius: 60, label: 'Piège des bases' }],
};

/* ─────────────────────────────── 7. K d'une réaction acide-base avec les pKa ─────────────────────────────── */
const KX = 250, KY0 = 470, KY1 = 90;
const kY = (pKa: number) => KY0 - pKa / 14 * (KY0 - KY1);
function axePka(): string {
  let s = fleche('ab-k', KX, KY0 + 10, KX, KY1 - 22, P.ink, 3);
  for (const p of [0, 2, 4, 6, 8, 10, 12, 14]) s += ligne(KX - 6, kY(p), KX + 6, kY(p), P.ink, 2) + t(KX - 14, kY(p) + 6, String(p), { taille: 16, ancre: 'end', couleur: P.muted });
  return s + t(KX + 12, KY1 - 26, 'pKa', { taille: 22, couleur: JAUNE });
}
const couple = (pKa: number, acide: string, base: string, note: string) =>
  ligne(KX - 10, kY(pKa), KX + 10, kY(pKa), JAUNE, 4) + t(KX - 20, kY(pKa) + 7, acide, { taille: 20, couleur: AH, ancre: 'end' })
  + t(KX + 20, kY(pKa) + 7, base, { taille: 20, couleur: AM }) + t(KX + 20, kY(pKa) + 34, note, { taille: 17, couleur: P.muted });
export const PHYS_CH13_K_DEUX_COUPLES: ScientificSchema = {
  id: 'phys_ch13_k_deux_couples',
  title: 'Croquis — Constante K d’une réaction acide-base : K = Ka₁/Ka₂',
  subject: 'chemistry',
  keywords: ['constante d’équilibre acide-base', 'K = Ka1/Ka2', 'K = 10^(pKa2 − pKa1)', 'réaction entre deux couples', 'réaction totale K > 10⁴', 'Ka de l’acide qui réagit', 'axe des pKa', 'CH₃COOH + NH₃'],
  metadata: meta('La constante d’une réaction acide-base',
    ['Identifier Ka₁ (couple de l’acide qui réagit) et Ka₂ (couple de la base qui réagit)', 'Calculer K = Ka₁/Ka₂ = 10^(pKa₂ − pKa₁)', 'Juger si la réaction est pratiquement totale'],
    ['montrer quel Ka se met en haut dans K', 'calculer K avec les pKa', 'dessiner deux couples sur l’axe des pKa'],
    ['Tracer l’axe des pKa', 'Placer les deux couples', 'Relier l’acide réactif à la base réactive', 'Écrire K = Ka₁/Ka₂ puis 10^(pKa₂ − pKa₁)', 'Conclure : K > 10⁴']),
  category: 'diagram', viewBox: '0 0 900 540',
  layers: [
    { id: 'titre', label: 'Équation', delay: 0, svgContent: `${pencilDefs('ab-k')}${t(560, 44, 'CH₃COOH(aq) + NH₃(aq) ⇌ CH₃COO⁻(aq) + NH₄⁺(aq)', { taille: 22, couleur: P.ink, ancre: 'middle' })}` },
    { id: 'axe', label: 'Axe des pKa', delay: 300, svgContent: axePka() },
    { id: 'couples', label: 'Les deux couples', delay: 700, svgContent: couple(4.8, 'CH₃COOH', '/ CH₃COO⁻', 'pKa₁ = 4,8') + couple(9.2, 'NH₄⁺', '/ NH₃', 'pKa₂ = 9,2') },
    { id: 'reactifs', label: 'Les réactifs', delay: 1200, svgContent: `<ellipse cx="${KX - 88}" cy="${kY(4.8)}" rx="82" ry="26" fill="none" stroke="${AH}" stroke-width="2.5"/><ellipse cx="${KX + 50}" cy="${kY(9.2)}" rx="44" ry="24" fill="none" stroke="${AM}" stroke-width="2.5"/>
      <path d="M${KX - 120} ${kY(4.8) - 24} C ${KX - 170} ${kY(12.2)}, ${KX + 10} ${kY(12.6)}, ${KX + 42} ${kY(9.2) - 26}" fill="none" stroke="${ORANGE}" stroke-width="3" marker-end="url(#ab-k-arrow)"/>
      ${t(KX - 150, kY(8.6), 'H⁺', { taille: 22, couleur: '#f472b6', ancre: 'end' })}` },
    { id: 'formule', label: 'K', delay: 1700, svgContent: `${t(440, 140, 'Ka₁ : couple de l’ACIDE qui réagit', { taille: 19, couleur: AH })}${t(440, 172, 'Ka₂ : couple de la BASE qui réagit', { taille: 19, couleur: AM })}
      ${ligneFrac(440, 238, 'K = ', 'Ka₁', 'Ka₂', '= 10^(pKa₂ − pKa₁)', { taille: 24, couleur: JAUNE })}
      ${t(440, 300, 'K = 10^(9,2 − 4,8) = 10^4,4', { taille: 22 })}${t(440, 340, 'K ≈ 2,5·10⁴', { taille: 24, couleur: VERT })}` },
    { id: 'conclusion', label: 'Conclusion', delay: 2200, svgContent: `${cadre(426, 360, 450, 70, VERT)}${t(651, 403, 'K > 10⁴ : pratiquement totale', { taille: 21, couleur: VERT, ancre: 'middle' })}
      ${t(440, 470, '⚠ Ka₁ n’est pas « le plus petit pKa » :', { taille: 18, couleur: ROSE })}${t(440, 496, 'c’est le couple de l’acide écrit à gauche', { taille: 18, couleur: ROSE })}` },
  ],
  annotations: [
    { id: 'axe', x: 40, y: 60, width: 340, height: 420, label: 'Axe des pKa', description: 'Acide réactif en bas (pKa₁), base réactive en haut (pKa₂) : K > 1.', color: JAUNE },
    { id: 'K', x: 426, y: 200, width: 450, height: 160, label: 'Calcul de K', description: 'Multiplier en haut et en bas par [H₃O⁺]_éq fait apparaître Ka₁/Ka₂.', color: VERT },
  ],
  highlights: [{ id: 'K', cx: 650, cy: 238, radius: 120, label: 'K = Ka₁/Ka₂' }],
};
