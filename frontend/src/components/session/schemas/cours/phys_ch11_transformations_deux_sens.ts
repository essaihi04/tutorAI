/**
 * Croquis et schémas de la banque du tuteur pour le cours « phys_ch11_transformations_deux_sens » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Valeurs : celles du cours (exemple A : acide éthanoïque C = 1,0·10⁻² mol/L, V = 100 mL, pH 3,4, [H₃O⁺] = 4,0·10⁻⁴ mol/L,
 * x_f = 4,0·10⁻⁵ mol, x_max = 1,0·10⁻³ mol, τ = 0,040 ; conductimétrie : σ = 15,6 mS/m, λ(H₃O⁺) = 35,0 et
 * λ(CH₃COO⁻) = 4,09 mS·m²·mol⁻¹ ; acide chlorhydrique de même C : pH 2,0, τ = 1). Charte : titres jaunes, résultats
 * verts, pièges roses ; sens direct (1) vert, sens inverse (2) rose, H⁺ rose, comme dans le cours.
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, pencilDefs } from '../pencilPalette';

const COURS = 'phys_ch11_transformations_deux_sens';
const CHAPITRE = 'Transformations chimiques s’effectuant dans les deux sens';
const JAUNE = P.control, VERT = P.positive, ROSE = P.alert, CYAN = P.observed, BLEU = P.input;

type O = { taille?: number; couleur?: string; ancre?: 'start' | 'middle' | 'end'; gras?: boolean };
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Un texte à la craie ; « ^(…) » en exposant. */
function t(x: number, y: number, s: string, o: O = {}): string {
  const corps = esc(s).replace(/\^\(([^)]+)\)/g, '<tspan baseline-shift="super" font-size="68%">$1</tspan>')
    .replace(/([A-Za-z])_(max|f|i)\b/g, '$1<tspan baseline-shift="sub" font-size="70%">$2</tspan>');
  return `<text x="${x}" y="${y}" font-size="${o.taille ?? 20}" fill="${o.couleur ?? P.ink}" text-anchor="${o.ancre ?? 'start'}"${o.gras ? ' font-weight="700"' : ''} font-family="${FONT}">${corps}</text>`;
}
/** Une vraie fraction (numérateur, trait, dénominateur) ; renvoie [svg, largeur]. */
function frac(x: number, y: number, num: string, den: string, o: O = {}): [string, number] {
  const k = o.taille ?? 20, n = (s: string) => s.replace(/\^\(([^)]+)\)/g, '$1').replace(/_/g, '').length;
  const w = Math.max(n(num), n(den)) * k * 0.5 + 12, c = o.couleur ?? P.ink, cx = x + w / 2;
  return [`${t(cx, y - k * 0.45, num, { ...o, ancre: 'middle' })}<line x1="${x}" y1="${y - k * 0.28}" x2="${x + w}" y2="${y - k * 0.28}" stroke="${c}" stroke-width="2"/>${t(cx, y + k * 0.75, den, { ...o, ancre: 'middle' })}`, w];
}
function ligneFrac(x: number, y: number, avant: string, num: string, den: string, apres = '', o: O = {}): string {
  const k = o.taille ?? 20, wa = avant.length * k * 0.48;
  const [f, w] = frac(x + wa + 4, y, num, den, o);
  return t(x, y, avant, o) + f + (apres ? t(x + wa + w + 12, y, apres, o) : '');
}
const ligne = (x1: number, y1: number, x2: number, y2: number, c: string = P.ink, l = 2.5, pointille = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${l}" stroke-linecap="round"${pointille ? ` stroke-dasharray="${pointille}"` : ''}/>`;
const fleche = (id: string, x1: number, y1: number, x2: number, y2: number, c: string = P.ink, l = 2.5, m = 'arrow') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${l}" marker-end="url(#${id}-${m})"/>`;
const cadre = (x: number, y: number, w: number, h: number, c: string, l = 2.5) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="none" stroke="${c}" stroke-width="${l}"/>`;
const bande = (x: number, y: number, w: number, h: number, c: string, a = 0.16) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${c}" fill-opacity="${a}" stroke="${c}" stroke-width="2"/>`;
const meta = (lesson: string, objectifs: string[], intents: string[], etapes: string[]) => ({
  courseId: COURS, chapter: CHAPITRE, lesson, visualStyle: 'pencil' as const, resourceRole: 'teacher_sketch' as const,
  paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed' as const,
  learningObjectives: objectifs, llmIntents: intents, drawingSteps: etapes,
});
/** Le proton H⁺ du lexique : petite boule rose. */
const proton = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="9" fill="#f472b6" stroke="#9d174d" stroke-width="1.5"/><circle cx="${x - 3}" cy="${y - 3}" r="3" fill="#fde2ef"/>`;

/* ─────────────────────────── 1. C1 — Brønsted : couple, demi-équation, réaction ─────────────────────────── */
export const PHYS_CH11_BRONSTED_COUPLES: ScientificSchema = {
  id: 'phys_ch11_bronsted_couples',
  title: 'Croquis — Acide, base, couple : le proton H⁺ passe d’un couple à l’autre',
  subject: 'chemistry',
  keywords: ['acide de Brønsted', 'base de Brønsted', 'couple acide/base', 'demi-équation', 'réaction acido-basique', 'proton H⁺', 'céder capter un proton', 'deux couples', 'CH₃COOH/CH₃COO⁻', 'NH₄⁺/NH₃', 'eau ampholyte'],
  metadata: meta('Acides et bases selon Brønsted',
    ['Définir acide et base selon Brønsted', 'Écrire la demi-équation d’un couple', 'Écrire une réaction acido-basique à partir de deux couples'],
    ['montrer comment écrire une réaction acide-base avec deux couples', 'expliquer acide cède base capte un proton', 'dessiner le passage du proton'],
    ['Écrire les deux définitions', 'Écrire la demi-équation de chaque couple', 'Inverser celle de la base', 'Additionner : H⁺ disparaît', 'Piège : H⁺ n’apparaît jamais dans le bilan']),
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'definitions', label: 'Définitions', delay: 0, svgContent: `${pencilDefs('c11-bro')}
      ${t(450, 40, 'Selon Brønsted : tout est échange de proton H⁺', { taille: 25, couleur: JAUNE, ancre: 'middle' })}
      ${bande(40, 62, 390, 70, VERT)}${t(235, 92, 'Acide : espèce qui CÈDE un H⁺', { taille: 20, ancre: 'middle' })}${t(235, 120, 'AH  →  A⁻ + H⁺', { taille: 20, couleur: VERT, ancre: 'middle' })}
      ${bande(470, 62, 390, 70, CYAN)}${t(665, 92, 'Base : espèce qui CAPTE un H⁺', { taille: 20, ancre: 'middle' })}${t(665, 120, 'B + H⁺  →  BH⁺', { taille: 20, couleur: CYAN, ancre: 'middle' })}` },
    { id: 'couples', label: 'Les deux couples', delay: 400, svgContent: `
      ${t(40, 178, 'couple 1 : CH₃COOH/CH₃COO⁻', { taille: 20 })}${t(500, 178, 'CH₃COOH ⇌ CH₃COO⁻ + H⁺', { taille: 20, couleur: VERT })}
      ${t(40, 222, 'couple 2 : NH₄⁺/NH₃', { taille: 20 })}${t(500, 222, 'NH₃ + H⁺ ⇌ NH₄⁺', { taille: 20, couleur: CYAN })}
      ${t(40, 256, '(on écrit toujours le couple acide/base : l’acide d’abord)', { taille: 16, couleur: P.muted })}` },
    { id: 'proton', label: 'Le proton passe', delay: 900, svgContent: `
      ${t(150, 330, 'CH₃COOH', { taille: 24, ancre: 'middle' })}${t(720, 330, 'NH₃', { taille: 24, ancre: 'middle' })}
      <path d="M215 312 Q440 240 680 312" fill="none" stroke="#f472b6" stroke-width="3" stroke-dasharray="9 6" marker-end="url(#c11-bro-alert-arrow)"/>
      ${proton(440, 268)}${t(440, 300, 'H⁺', { taille: 20, couleur: '#f472b6', ancre: 'middle' })}
      ${t(150, 358, 'acide du couple 1', { taille: 17, couleur: VERT, ancre: 'middle' })}${t(720, 358, 'base du couple 2', { taille: 17, couleur: CYAN, ancre: 'middle' })}` },
    { id: 'bilan', label: 'Bilan', delay: 1400, svgContent: `
      ${t(450, 412, 'CH₃COOH(aq) + NH₃(aq) → CH₃COO⁻(aq) + NH₄⁺(aq)', { taille: 23, couleur: VERT, ancre: 'middle' })}
      ${cadre(120, 384, 660, 42, VERT)}
      ${t(450, 462, '⚠ H⁺ ne figure jamais dans l’équation-bilan : il passe d’un couple à l’autre', { taille: 18, couleur: ROSE, ancre: 'middle' })}
      ${t(450, 496, 'L’eau est dans deux couples : H₃O⁺/H₂O (base) et H₂O/HO⁻ (acide)', { taille: 18, couleur: JAUNE, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'def', x: 40, y: 62, width: 820, height: 70, label: 'Définitions', description: 'Acide : cède H⁺ ; base : capte H⁺.', color: JAUNE },
    { id: 'passage', x: 150, y: 240, width: 600, height: 120, label: 'Le proton passe', description: 'L’acide du couple 1 donne son proton à la base du couple 2.', color: ROSE },
  ],
  highlights: [{ id: 'h', cx: 440, cy: 268, radius: 30, label: 'Le proton H⁺' }],
};

/* ─────────────────────────── 2. C2 — pH ↔ [H₃O⁺], dans les deux sens ─────────────────────────── */
export const PHYS_CH11_PH_CONCENTRATION: ScientificSchema = {
  id: 'phys_ch11_ph_concentration',
  title: 'Croquis — Du pH à [H₃O⁺] et retour, avec la calculatrice',
  subject: 'chemistry',
  keywords: ['pH', 'pH = −log[H₃O⁺]', '[H₃O⁺] = 10^(−pH)', 'concentration ions oxonium', 'calculer le pH', 'puissance de dix', 'logarithme', 'pH-mètre', 'calculatrice log'],
  metadata: meta('Le pH d’une solution aqueuse',
    ['Passer du pH à [H₃O⁺] et inversement', 'Voir qu’un pas de pH divise [H₃O⁺] par 10', 'Éviter les erreurs de calculatrice'],
    ['expliquer comment calculer [H3O+] à partir du pH', 'montrer pH égale moins log', 'dessiner l’échelle des puissances de dix'],
    ['Écrire les deux relations', 'Faire l’exemple 3,4 → 4,0·10⁻⁴', 'Faire le retour', 'Échelle : un pas = ÷10', 'Pièges']),
  category: 'diagram', viewBox: '0 0 900 520',
  layers: [
    { id: 'relations', label: 'Les deux relations', delay: 0, svgContent: `${pencilDefs('c11-ph')}
      ${t(450, 40, 'pH et concentration des ions oxonium H₃O⁺', { taille: 25, couleur: JAUNE, ancre: 'middle' })}
      ${cadre(60, 66, 330, 64, JAUNE)}${t(225, 108, 'pH = −log[H₃O⁺]', { taille: 26, couleur: JAUNE, ancre: 'middle' })}
      ${cadre(510, 66, 330, 64, JAUNE)}${t(675, 108, '[H₃O⁺] = 10^(−pH)', { taille: 26, couleur: JAUNE, ancre: 'middle' })}
      ${fleche('c11-ph', 400, 88, 500, 88, P.ink, 2.5)}${fleche('c11-ph', 500, 112, 400, 112, P.ink, 2.5)}` },
    { id: 'exemple', label: 'Exemple du cours', delay: 400, svgContent: `
      ${t(60, 180, 'pH-mètre : pH = 3,4', { taille: 21 })}
      ${t(60, 216, '[H₃O⁺] = 10^(−3,4) = 4,0·10^(−4) mol/L', { taille: 21, couleur: VERT })}
      ${t(510, 180, 'touches :  10ˣ  ( − 3,4 )', { taille: 19, couleur: CYAN })}
      ${t(510, 216, 'retour :  − log( 4,0·10^(−4) ) = 3,4', { taille: 19, couleur: CYAN })}` },
    { id: 'echelle', label: 'Un pas de pH = ÷ 10', delay: 900, svgContent: `
      ${ligne(80, 330, 830, 330, P.ink, 3)}
      ${[2, 3, 4, 5, 6].map((p, i) => `${ligne(110 + i * 170, 320, 110 + i * 170, 340, P.ink, 2.5)}${t(110 + i * 170, 366, `pH ${p}`, { taille: 19, ancre: 'middle' })}${t(110 + i * 170, 304, `10^(−${p})`, { taille: 19, couleur: '#f472b6', ancre: 'middle' })}`).join('')}
      ${[0, 1, 2, 3].map((i) => t(195 + i * 170, 288, '÷ 10', { taille: 16, couleur: P.muted, ancre: 'middle' })).join('')}
      ${t(450, 262, '[H₃O⁺] en mol/L', { taille: 17, couleur: '#f472b6', ancre: 'middle' })}
      ${t(450, 400, 'pH ↑ de 1  ⇔  [H₃O⁺] divisée par 10', { taille: 21, couleur: VERT, ancre: 'middle' })}` },
    { id: 'pieges', label: 'Pièges', delay: 1400, svgContent: `
      ${t(60, 448, '⚠ 10^(−3,4) ≠ 3,4·10^(−4)', { taille: 19, couleur: ROSE })}
      ${t(470, 448, '⚠ [H₃O⁺] en mol/L (pas en mol/m³)', { taille: 19, couleur: ROSE })}
      ${t(60, 486, '⚠ pH plus petit = solution plus acide = plus d’ions H₃O⁺', { taille: 19, couleur: ROSE })}` },
  ],
  annotations: [
    { id: 'rel', x: 60, y: 66, width: 780, height: 64, label: 'Relations', description: 'Les deux relations du pH, l’une inverse de l’autre.', color: JAUNE },
    { id: 'ech', x: 80, y: 250, width: 750, height: 160, label: 'Échelle', description: 'Chaque unité de pH divise [H₃O⁺] par 10.', color: VERT },
  ],
  highlights: [{ id: 'ex', cx: 250, cy: 210, radius: 60, label: 'pH 3,4 → 4,0·10⁻⁴ mol/L' }],
};

/* ─────────────────────────── 3. C3 — La méthode τ en quatre cases ─────────────────────────── */
function caseEtape(x: number, y: number, n: string, titre: string, lignes: string[], c: string): string {
  return `${cadre(x, y, 200, 190, c)}${t(x + 100, y + 30, `${n}. ${titre}`, { taille: 19, couleur: JAUNE, ancre: 'middle' })}${lignes.map((l, i) => t(x + 100, y + 70 + i * 34, l, { taille: 17, ancre: 'middle' })).join('')}`;
}
export const PHYS_CH11_METHODE_TAUX: ScientificSchema = {
  id: 'phys_ch11_methode_taux',
  title: 'Croquis — Calculer τ en quatre étapes : équation, x_max, x_f, τ',
  subject: 'chemistry',
  keywords: ['taux d’avancement final', 'τ = x_f/x_max', 'avancement maximal', 'avancement final', 'x_max = C·V', 'x_f = [H₃O⁺]·V', 'tableau d’avancement', 'réaction totale ou limitée', 'τ = 10^(−pH)/C', 'méthode'],
  metadata: meta('Taux d’avancement final',
    ['Enchaîner équation, x_max, x_f et τ', 'Conclure totale ou limitée', 'Éviter les erreurs d’unités'],
    ['donner la méthode pour calculer tau', 'expliquer la différence entre x_f et x_max', 'résumer le calcul de tau à partir du pH'],
    ['Équation avec l’eau', 'x_max si totale', 'x_f par la mesure', 'τ puis conclusion', 'Pièges']),
  category: 'process', viewBox: '0 0 940 520',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('c11-tau')}${t(470, 40, 'Exemple A : acide éthanoïque, C = 1,0·10^(−2) mol/L, V = 0,100 L, pH = 3,4', { taille: 21, couleur: JAUNE, ancre: 'middle' })}` },
    { id: 'etapes', label: 'Les quatre étapes', delay: 300, svgContent: `
      ${caseEtape(20, 70, '1', 'Équation', ['CH₃COOH + H₂O', '⇌ CH₃COO⁻ + H₃O⁺', 'on lit : n(H₃O⁺) = x'], P.ink)}
      ${caseEtape(250, 70, '2', 'x_max', ['si totale : C·V − x_max = 0', 'x_max = C·V', '= 1,0·10^(−3) mol'], BLEU)}
      ${caseEtape(480, 70, '3', 'x_f (mesure)', ['[H₃O⁺] = 10^(−pH)', 'x_f = [H₃O⁺]·V', '= 4,0·10^(−5) mol'], CYAN)}
      ${caseEtape(710, 70, '4', 'τ', ['', '', ''], VERT)}
      ${ligneFrac(728, 168, 'τ = ', 'x_f', 'x_max', '', { taille: 20 })}
      ${t(810, 236, '= 0,040', { taille: 22, couleur: VERT, ancre: 'middle' })}
      ${fleche('c11-tau', 222, 165, 248, 165)}${fleche('c11-tau', 452, 165, 478, 165)}${fleche('c11-tau', 682, 165, 708, 165)}` },
    { id: 'conclusion', label: 'Conclusion', delay: 900, svgContent: `
      ${bande(60, 290, 820, 60, VERT)}${t(470, 328, 'τ = 0,040 < 1 : réaction limitée (⇌) ; τ = 1 : réaction totale (→)', { taille: 21, couleur: VERT, ancre: 'middle' })}
      ${ligneFrac(250, 410, 'Raccourci : τ = ', '10^(−pH)', 'C', '(V se simplifie)', { taille: 21, couleur: JAUNE })}` },
    { id: 'pieges', label: 'Pièges', delay: 1400, svgContent: `
      ${t(60, 468, '⚠ x_f se MESURE (pH, σ) ; x_max se CALCULE (réactif limitant)', { taille: 19, couleur: ROSE })}
      ${t(60, 502, '⚠ V en litre (100 mL = 0,100 L) ;  τ sans unité, 0 < τ ≤ 1', { taille: 19, couleur: ROSE })}` },
  ],
  annotations: [
    { id: 'xmax', x: 250, y: 70, width: 200, height: 190, label: 'x_max', description: 'Avancement si la réaction était totale.', color: BLEU },
    { id: 'xf', x: 480, y: 70, width: 200, height: 190, label: 'x_f', description: 'Avancement réellement atteint, donné par la mesure.', color: CYAN },
    { id: 'tau', x: 710, y: 70, width: 200, height: 190, label: 'τ', description: 'Rapport des deux avancements.', color: VERT },
  ],
  highlights: [{ id: 'c', cx: 470, cy: 320, radius: 60, label: 'Totale ou limitée' }],
};

/* ─────────────────────────── 4. C4 — Équilibre : constant ≠ arrêté ─────────────────────────── */
export const PHYS_CH11_EQUILIBRE_DYNAMIQUE: ScientificSchema = {
  id: 'phys_ch11_equilibre_dynamique',
  title: 'Croquis — L’état d’équilibre : rien ne change à l’œil, tout bouge à l’échelle des molécules',
  subject: 'chemistry',
  keywords: ['état d’équilibre', 'équilibre dynamique', 'double flèche ⇌', 'sens direct', 'sens inverse', 'réaction dans les deux sens', 'chocs efficaces', 'réaction limitée', 'la réaction ne s’arrête pas'],
  metadata: meta('Transformations dans les deux sens, état d’équilibre',
    ['Définir l’état d’équilibre (macroscopique)', 'L’interpréter comme un équilibre dynamique (microscopique)', 'Lire la double flèche'],
    ['expliquer pourquoi l’équilibre est dynamique', 'dessiner les deux sens d’une réaction', 'montrer que la réaction ne s’arrête pas à l’équilibre'],
    ['Équation et ses deux sens', 'Côté macroscopique : pH constant', 'Côté microscopique : deux flèches égales', 'Piège']),
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'equation', label: 'Les deux sens', delay: 0, svgContent: `${pencilDefs('c11-eq')}
      ${t(450, 46, 'CH₃COOH(aq) + H₂O(l)  ⇌  CH₃COO⁻(aq) + H₃O⁺(aq)', { taille: 24, ancre: 'middle' })}
      ${fleche('c11-eq', 330, 72, 570, 72, VERT, 3, 'green-arrow')}${t(450, 96, 'sens direct (1)', { taille: 18, couleur: VERT, ancre: 'middle' })}
      ${fleche('c11-eq', 570, 112, 330, 112, ROSE, 3, 'alert-arrow')}${t(450, 136, 'sens inverse (2)', { taille: 18, couleur: ROSE, ancre: 'middle' })}` },
    { id: 'macro', label: 'À notre échelle', delay: 400, svgContent: `
      ${cadre(30, 160, 400, 230, CYAN)}${t(230, 190, 'À notre échelle (macroscopique)', { taille: 19, couleur: JAUNE, ancre: 'middle' })}
      <rect x="70" y="210" width="130" height="54" rx="8" fill="#6b737b"/><rect x="80" y="218" width="110" height="30" rx="4" fill="#9fdc85"/>
      ${t(180, 241, '3,4', { taille: 22, couleur: '#12300c', ancre: 'end', gras: true })}${t(135, 284, 'pH-mètre', { taille: 15, couleur: P.muted, ancre: 'middle' })}
      ${t(225, 236, 't = 1 min : pH 3,4', { taille: 17 })}${t(225, 262, 't = 10 min : pH 3,4', { taille: 17 })}
      ${t(230, 322, 'les quantités ne changent plus', { taille: 18, couleur: VERT, ancre: 'middle' })}
      ${t(230, 352, '→ état d’équilibre', { taille: 20, couleur: VERT, ancre: 'middle' })}` },
    { id: 'micro', label: 'À l’échelle des molécules', delay: 900, svgContent: `
      ${cadre(470, 160, 400, 230, P.reference)}${t(670, 190, 'À l’échelle des molécules', { taille: 19, couleur: JAUNE, ancre: 'middle' })}
      ${fleche('c11-eq', 540, 250, 800, 250, VERT, 4, 'green-arrow')}${t(670, 222, 'chocs efficaces sens 1 par seconde', { taille: 16, couleur: VERT, ancre: 'middle' })}
      ${fleche('c11-eq', 800, 282, 540, 282, ROSE, 4, 'alert-arrow')}${t(670, 318, 'chocs efficaces sens 2 par seconde', { taille: 16, couleur: ROSE, ancre: 'middle' })}
      ${t(670, 362, 'même nombre par seconde', { taille: 20, couleur: VERT, ancre: 'middle' })}` },
    { id: 'piege', label: 'Piège', delay: 1400, svgContent: `
      ${bande(30, 410, 840, 46, VERT)}${t(450, 441, 'Équilibre dynamique : les deux sens continuent, à la même vitesse', { taille: 20, couleur: VERT, ancre: 'middle' })}
      ${t(450, 494, '⚠ « Équilibre » ne veut pas dire « réaction arrêtée » ni « autant de réactifs que de produits »', { taille: 18, couleur: ROSE, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'macro', x: 30, y: 160, width: 400, height: 230, label: 'Macroscopique', description: 'Le pH reste constant : état d’équilibre.', color: CYAN },
    { id: 'micro', x: 470, y: 160, width: 400, height: 230, label: 'Microscopique', description: 'Autant de chocs efficaces par seconde dans les deux sens.', color: VERT },
  ],
  highlights: [{ id: 'fl', cx: 450, cy: 92, radius: 60, label: 'La double flèche' }],
};

/* ─────────────────────────── 5. C5 — Conductimétrie : la chaîne σ → τ ─────────────────────────── */
export const PHYS_CH11_CONDUCTIMETRIE_CHAINE: ScientificSchema = {
  id: 'phys_ch11_conductimetrie_chaine',
  title: 'Croquis — De la conductivité σ à τ, avec les conversions d’unités',
  subject: 'chemistry',
  keywords: ['conductivité', 'conductimétrie', 'σ = Σ λᵢ·[Xᵢ]', 'conductivité molaire ionique', 'λ', 'mS/m', 'mol/m³', 'conversion unités', '[H₃O⁺] par la conductivité', 'taux d’avancement final conductimétrie'],
  metadata: meta('Conductimétrie : trouver τ',
    ['Écrire σ avec les deux ions', 'Isoler [H₃O⁺]', 'Convertir mol/m³ en mol/L', 'Calculer τ'],
    ['expliquer comment trouver tau avec la conductivité', 'montrer les conversions d’unités en conductimétrie', 'dessiner la chaîne sigma vers tau'],
    ['σ = Σ λᵢ[Xᵢ]', 'Deux ions, même concentration', 'Isoler [H₃O⁺] en SI', 'Convertir', 'τ']),
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'relation', label: 'La relation', delay: 0, svgContent: `${pencilDefs('c11-sig')}
      ${t(450, 40, 'σ = Σ λᵢ·[Xᵢ]   →   σ = (λ(H₃O⁺) + λ(CH₃COO⁻))·[H₃O⁺]', { taille: 23, couleur: JAUNE, ancre: 'middle' })}
      ${t(450, 74, 'car le tableau donne [CH₃COO⁻] = [H₃O⁺] (ions HO⁻ négligés)', { taille: 17, couleur: P.muted, ancre: 'middle' })}` },
    { id: 'chaine', label: 'La chaîne', delay: 400, svgContent: `
      ${cadre(20, 100, 200, 120, CYAN)}${t(120, 132, 'σ mesurée', { taille: 18, couleur: JAUNE, ancre: 'middle' })}${t(120, 168, '15,6 mS/m', { taille: 19, ancre: 'middle' })}${t(120, 200, '= 1,56·10^(−2) S/m', { taille: 17, ancre: 'middle' })}
      ${cadre(250, 100, 210, 120, P.ink)}${t(355, 132, '[H₃O⁺] (SI)', { taille: 18, couleur: JAUNE, ancre: 'middle' })}
      ${frac(275, 172, 'σ', 'λ(H₃O⁺) + λ(A⁻)', { taille: 15 })[0]}${t(355, 210, '= 0,40 mol/m³', { taille: 17, ancre: 'middle' })}
      ${cadre(490, 100, 180, 120, P.ink)}${t(580, 132, 'en mol/L', { taille: 18, couleur: JAUNE, ancre: 'middle' })}${t(580, 168, '× 10^(−3)', { taille: 19, couleur: ROSE, ancre: 'middle' })}${t(580, 200, '4,0·10^(−4) mol/L', { taille: 17, ancre: 'middle' })}
      ${cadre(700, 100, 180, 120, VERT)}${t(790, 132, 'x_f puis τ', { taille: 18, couleur: JAUNE, ancre: 'middle' })}${t(790, 168, 'x_f = [H₃O⁺]·V', { taille: 17, ancre: 'middle' })}${t(790, 200, 'τ = 0,040', { taille: 20, couleur: VERT, ancre: 'middle' })}
      ${fleche('c11-sig', 222, 160, 248, 160)}${fleche('c11-sig', 462, 160, 488, 160)}${fleche('c11-sig', 672, 160, 698, 160)}` },
    { id: 'donnees', label: 'Données', delay: 900, svgContent: `
      ${t(60, 270, 'λ(H₃O⁺) = 35,0 mS·m²·mol⁻¹ = 35,0·10^(−3) S·m²·mol⁻¹', { taille: 18 })}
      ${t(60, 302, 'λ(CH₃COO⁻) = 4,09 mS·m²·mol⁻¹ = 4,09·10^(−3) S·m²·mol⁻¹', { taille: 18 })}
      ${t(60, 346, 'λ(H₃O⁺) + λ(A⁻) = 39,1·10^(−3) S·m²·mol⁻¹  ⇒  [H₃O⁺] = 0,40 mol/m³', { taille: 18, couleur: VERT })}
      ${ligneFrac(60, 410, 'Relation littérale :  τ = ', 'σ', 'C·(λ(H₃O⁺) + λ(A⁻))', '(C en mol/m³)', { taille: 19, couleur: JAUNE })}` },
    { id: 'pieges', label: 'Pièges', delay: 1400, svgContent: `
      ${t(60, 466, '⚠ Tout en SI : σ en S/m, λ en S·m²·mol⁻¹ → [X] en mol/m³', { taille: 19, couleur: ROSE })}
      ${t(60, 500, '⚠ 1 mol/m³ = 10^(−3) mol/L : diviser par 1000 avant de comparer à C', { taille: 19, couleur: ROSE })}` },
  ],
  annotations: [
    { id: 'chaine', x: 20, y: 100, width: 860, height: 120, label: 'La chaîne', description: 'σ → [H₃O⁺] en mol/m³ → mol/L → x_f → τ.', color: JAUNE },
    { id: 'conv', x: 490, y: 100, width: 180, height: 120, label: 'Conversion', description: 'Le piège : diviser par 1000.', color: ROSE },
  ],
  highlights: [{ id: 'c', cx: 580, cy: 168, radius: 50, label: '× 10⁻³' }],
};

/* ─────────────────────────── 6. C6 — Dilution et nature de l'acide ─────────────────────────── */
function barreTau(x: number, tau: number, nom: string, c: string, val: string): string {
  const h = tau * 200;
  return `<rect x="${x}" y="${400 - h}" width="64" height="${h}" fill="${c}" fill-opacity="0.35" stroke="${c}" stroke-width="2.5"/>${t(x + 32, 392 - h, val, { taille: 18, couleur: c, ancre: 'middle' })}${t(x + 32, 428, nom, { taille: 16, couleur: c, ancre: 'middle' })}`;
}
export const PHYS_CH11_DILUTION_NATURE: ScientificSchema = {
  id: 'phys_ch11_dilution_nature',
  title: 'Croquis — τ augmente quand on dilue ; τ dépend de l’acide',
  subject: 'chemistry',
  keywords: ['influence de la dilution', 'dilution augmente τ', 'nature de l’acide', 'concentration initiale', 'taux d’avancement final', 'acide éthanoïque', 'acide méthanoïque', 'acide chlorhydrique', 'pH monte quand on dilue'],
  metadata: meta('Dilution et nature de l’acide',
    ['Prévoir l’effet de la dilution sur τ', 'Comparer τ de trois acides de même C', 'Ne pas confondre pH qui monte et τ qui baisse'],
    ['expliquer pourquoi la dilution augmente tau', 'comparer le taux de plusieurs acides', 'dessiner les barres de tau'],
    ['Barres de τ pour trois dilutions', 'Barres de τ pour trois acides', 'Conclusions', 'Piège']),
  category: 'comparison', viewBox: '0 0 900 520',
  layers: [
    { id: 'titres', label: 'Deux expériences', delay: 0, svgContent: `${pencilDefs('c11-dil')}
      ${t(225, 40, 'On dilue l’acide éthanoïque', { taille: 21, couleur: JAUNE, ancre: 'middle' })}
      ${t(675, 40, 'Trois acides, même C = 1,0·10^(−2)', { taille: 21, couleur: JAUNE, ancre: 'middle' })}
      ${ligne(450, 60, 450, 440, P.muted, 1.5, '6 6')}${ligne(30, 400, 420, 400, P.ink, 2)}${ligne(480, 400, 870, 400, P.ink, 2)}` },
    { id: 'dilution', label: 'Dilution', delay: 300, svgContent: `
      ${barreTau(60, 0.04, 'C = 10^(−2)', VERT, '0,040')}${barreTau(180, 0.13, 'C = 10^(−3)', VERT, '0,13')}${barreTau(300, 0.32, 'C = 10^(−4)', VERT, '0,32')}
      ${t(225, 92, 'pH : 3,4  →  3,9  →  4,5', { taille: 18, ancre: 'middle' })}
      ${fleche('c11-dil', 90, 128, 360, 128, VERT, 2.5, 'green-arrow')}${t(225, 118, 'on dilue 10 fois, puis 10 fois', { taille: 16, couleur: VERT, ancre: 'middle' })}` },
    { id: 'nature', label: 'Nature', delay: 800, svgContent: `
      ${barreTau(510, 1, 'HCl', CYAN, '1')}${barreTau(640, 0.13, 'HCOOH', '#c084fc', '0,13')}${barreTau(770, 0.04, 'CH₃COOH', VERT, '0,040')}
      ${t(675, 92, 'pH : 2,0  ;  2,9  ;  3,4', { taille: 18, ancre: 'middle' })}` },
    { id: 'conclusions', label: 'Conclusions', delay: 1300, svgContent: `
      ${t(225, 466, 'Plus on dilue, plus τ est grand', { taille: 19, couleur: VERT, ancre: 'middle' })}
      ${t(675, 466, 'À même C, τ dépend de l’acide', { taille: 19, couleur: VERT, ancre: 'middle' })}
      ${t(450, 504, '⚠ En diluant, le pH monte (moins de H₃O⁺ par litre) ET τ augmente', { taille: 18, couleur: ROSE, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'dil', x: 30, y: 60, width: 400, height: 380, label: 'Dilution', description: 'τ : 0,040 → 0,13 → 0,32.', color: VERT },
    { id: 'nat', x: 480, y: 60, width: 390, height: 380, label: 'Nature', description: 'τ : 1 ; 0,13 ; 0,040 à même concentration.', color: CYAN },
  ],
  highlights: [{ id: 'p', cx: 450, cy: 500, radius: 40, label: 'Piège' }],
};

/* ─────────────────────────── 7. C7 — Rédiger comme le barème ─────────────────────────── */
export const PHYS_CH11_REDACTION_NATIONAL: ScientificSchema = {
  id: 'phys_ch11_redaction_national',
  title: 'Croquis — Rédiger un exercice du national : les cinq lignes qui rapportent les points',
  subject: 'chemistry',
  keywords: ['rédaction', 'barème', 'national', 'méthode exercice', 'relation littérale', 'application numérique', 'unités', 'conclusion τ', 'équation avec ⇌', 'tableau d’avancement'],
  metadata: meta('Sujets du national',
    ['Organiser une réponse complète sur τ', 'Ne perdre aucun point de rédaction'],
    ['donner le plan de rédaction d’un exercice sur tau', 'montrer ce que le barème attend'],
    ['Équation avec ⇌ et états', 'Tableau', 'Relation littérale', 'AN avec unités', 'Conclusion']),
  category: 'process', viewBox: '0 0 900 520',
  layers: [
    { id: 'titre', label: 'Titre', delay: 0, svgContent: `${pencilDefs('c11-red')}${t(450, 40, 'Une réponse complète sur τ, ligne par ligne', { taille: 24, couleur: JAUNE, ancre: 'middle' })}` },
    { id: 'lignes', label: 'Les cinq lignes', delay: 300, svgContent: [
      ['1', 'Équation avec ⇌ et les états', 'HCOOH(aq) + H₂O(l) ⇌ HCOO⁻(aq) + H₃O⁺(aq)'],
      ['2', 'Tableau d’avancement', 'état initial, état final x_f, (si totale) x_max'],
      ['3', 'Relation littérale d’abord', 'τ en fraction : x_f sur x_max, puis 10^(−pH) sur C'],
      ['4', 'Application numérique + unité', 'valeurs du sujet, unités cohérentes (L, mol/L)'],
      ['5', 'Conclusion', 'τ < 1 : limitée  ;  τ = 1 : totale'],
    ].map(([n, a, b], i) => `<circle cx="50" cy="${100 + i * 70}" r="18" fill="none" stroke="${JAUNE}" stroke-width="2.5"/>${t(50, 107 + i * 70, n, { taille: 20, couleur: JAUNE, ancre: 'middle' })}${t(84, 100 + i * 70, a, { taille: 20, couleur: i === 4 ? VERT : P.ink })}${t(84, 126 + i * 70, b, { taille: 17, couleur: i === 4 ? VERT : CYAN })}`).join('') },
    { id: 'pieges', label: 'Pièges', delay: 1000, svgContent: `
      ${cadre(560, 80, 320, 300, ROSE)}${t(720, 112, 'Points perdus', { taille: 20, couleur: ROSE, ancre: 'middle' })}
      ${t(580, 156, '⚠ flèche simple → pour', { taille: 17, couleur: ROSE })}${t(600, 180, 'une réaction limitée', { taille: 17, couleur: ROSE })}
      ${t(580, 220, '⚠ résultat sans unité', { taille: 17, couleur: ROSE })}
      ${t(580, 260, '⚠ mL non convertis en L', { taille: 17, couleur: ROSE })}
      ${t(580, 300, '⚠ AN sans relation', { taille: 17, couleur: ROSE })}
      ${t(580, 340, '⚠ pas de conclusion', { taille: 17, couleur: ROSE })}` },
  ],
  annotations: [{ id: 'l', x: 30, y: 80, width: 520, height: 360, label: 'Les cinq lignes', description: 'L’ordre attendu par le barème.', color: JAUNE }],
  highlights: [{ id: 'c', cx: 200, cy: 380, radius: 50, label: 'Conclusion' }],
};
