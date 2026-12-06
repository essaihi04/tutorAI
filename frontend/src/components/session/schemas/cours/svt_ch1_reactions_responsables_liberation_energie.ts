/**
 * Croquis et schémas de la banque du tuteur pour le cours « svt_ch1_reactions_responsables_liberation_energie » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Couleurs : celles du lexique visuel (docs/lexique-visuel/, shared/lexique/lexique.js, objet `T` et `C`) pour les objets
 * peints (hyaloplasme vert d'eau, membrane externe orangée, espace intermembranaire orange clair, matrice bleue, crêtes
 * crème, protéines violettes, sphère pédonculée dorée, proton rose, électron cyan, NAD cyan, glucose = chaîne de 6 billes
 * jaunes) ; la craie suit la charte (titre jaune, résultat vert, piège rose). Rien hors programme : pas de complexes
 * numérotés, pas d'intermédiaires du cycle de Krebs nommés.
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL as P, BAC_PENCIL_FONT as FONT, BAC_PENCIL_PALETTE_ID } from '../pencilPalette';

const COURS = 'svt_ch1_reactions_responsables_liberation_energie';
const CHAPITRE = 'Consommation de la matière organique et flux d’énergie';
const LECON = 'Libération de l’énergie emmagasinée dans la matière organique';

/* Couleurs du lexique (lexique.js : T et C), en rgb */
const L = {
  hyalo: '96,200,150', membrane: '250,204,96', noyau: '150,110,220', mitoExt: '240,100,62', mitoEsp: '255,176,110',
  matrice: '86,180,236', crete: '255,222,150', proteine: '160,120,240', sphere: '252,196,70', carbone: '250,204,21',
  proton: '244,114,182', electron: '96,200,250', nad: '34,190,220', levure: '236,200,130',
};
const rgb = (c: string, a = 1) => `rgba(${c},${a})`;
const ENCRE = '#0b1f2a';
const JAUNE = '#fde047';
const VERT = '#86efac';
const ROSE = '#fda4af';
const BLANC = '#f1f5f9';
const CYAN = '#67e8f9';

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Texte à la craie (police du croquis). */
function txt(s: string, x: number, y: number, o: { taille?: number; couleur?: string; ancre?: 'start' | 'middle' | 'end'; gras?: boolean } = {}): string {
  return `<text x="${x}" y="${y}" font-size="${o.taille ?? 19}" fill="${o.couleur ?? BLANC}" font-family="${FONT}"${o.ancre ? ` text-anchor="${o.ancre}"` : ''}${o.gras ? ' font-weight="700"' : ''}>${s}</text>`;
}

/** Pastille numérotée (jaune, chiffre sombre). */
function pastille(n: string, x: number, y: number, r = 15): string {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${JAUNE}" stroke="#a16207" stroke-width="1.5"/>`
    + `<text x="${x}" y="${y + 6}" font-size="${r * 1.15}" fill="${ENCRE}" font-family="${FONT}" text-anchor="middle" font-weight="700">${n}</text>`;
}

/** Une bille peinte (dégradé radial du lexique, reflet blanc). */
function bille(id: string, x: number, y: number, r: number): string {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})" stroke="rgba(0,0,0,.35)" stroke-width="1"/>`
    + `<ellipse cx="${r1(x - r * .35)}" cy="${r1(y - r * .42)}" rx="${r1(r * .22)}" ry="${r1(r * .14)}" fill="rgba(255,255,255,.55)" transform="rotate(-34 ${r1(x - r * .35)} ${r1(y - r * .42)})"/>`;
}

/** Chaîne droite de n billes de carbone (glucose : 6 ; acide pyruvique : 3), liées. */
function chaine(id: string, n: number, x: number, y: number, r = 9, pas = 22): string {
  let s = `<line x1="${x}" y1="${y}" x2="${x + (n - 1) * pas}" y2="${y}" stroke="rgba(230,230,230,.75)" stroke-width="4" stroke-linecap="round"/>`;
  for (let i = 0; i < n; i++) s += bille(id, x + i * pas, y, r);
  return s;
}

function gradBille(id: string, c: string): string {
  const [r, g, b] = c.split(',').map(Number);
  const clair = `${Math.min(255, r + 60)},${Math.min(255, g + 60)},${Math.min(255, b + 60)}`;
  const sombre = `${Math.round(r * .55)},${Math.round(g * .55)},${Math.round(b * .55)}`;
  return `<radialGradient id="${id}" cx="35%" cy="32%" r="70%"><stop offset="0" stop-color="rgb(${clair})"/><stop offset=".55" stop-color="rgb(${c})"/><stop offset="1" stop-color="rgb(${sombre})"/></radialGradient>`;
}

function fleche(id: string, couleur: string): string {
  return `<marker id="${id}" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L10,4 L0,8 Z" fill="${couleur}"/></marker>`;
}

/**
 * La membrane interne et ses crêtes : un seul trait fermé (ellipse dont le rayon plonge vers l'intérieur en n doigts).
 * Calculé point par point : les crêtes sont des replis réguliers de la même membrane.
 */
function cheminCretes(cx: number, cy: number, rx: number, ry: number, n: number, profondeur: number): string {
  const pts: string[] = [];
  const N = 480;
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * Math.PI * 2;
    const doigt = Math.pow(0.5 + 0.5 * Math.cos(n * t + Math.PI / 2), 18);
    const k = 1 - profondeur * doigt;
    pts.push(`${r1(cx + rx * k * Math.cos(t))},${r1(cy + ry * k * Math.sin(t))}`);
  }
  return `M${pts.join(' L')} Z`;
}

/** Une mitochondrie peinte : membrane externe, espace intermembranaire, membrane interne repliée, matrice. */
function mitochondriePeinte(p: string, cx: number, cy: number, rx: number, ry: number, n = 7): string {
  const crete = cheminCretes(cx, cy, rx - 11, ry - 11, n, 0.58);
  return `<ellipse cx="${cx + 4}" cy="${cy + 8}" rx="${rx}" ry="${ry}" fill="rgba(0,0,0,.28)"/>`
    + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${p}-esp)" stroke="rgb(${L.mitoExt})" stroke-width="6"/>`
    + `<path d="${crete}" fill="url(#${p}-mat)" stroke="rgb(${L.crete})" stroke-width="4.5" stroke-linejoin="round"/>`;
}

function defsMito(p: string): string {
  return `<radialGradient id="${p}-esp" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="${rgb(L.mitoEsp, .95)}"/><stop offset="1" stop-color="rgba(220,130,70,.9)"/></radialGradient>`
    + `<radialGradient id="${p}-mat" cx="40%" cy="38%" r="70%"><stop offset="0" stop-color="rgba(140,215,250,.98)"/><stop offset=".5" stop-color="${rgb(L.matrice, .95)}"/><stop offset="1" stop-color="rgba(30,95,160,.95)"/></radialGradient>`;
}

const META = (objectifs: string[], intentions: string[], etapes: string[]) => ({
  courseId: COURS, chapter: CHAPITRE, lesson: LECON, visualStyle: 'pencil' as const, resourceRole: 'teacher_sketch' as const,
  paletteId: BAC_PENCIL_PALETTE_ID, auditStatus: 'curriculum_reviewed' as const,
  learningObjectives: objectifs, llmIntents: intentions, drawingSteps: etapes,
});

/* ───────────────────────── 1. Où se passe chaque étape ? ───────────────────────── */
const PL = 'svt1loc';
/* Le milieu d'une crête (repli n° 2 de la mitochondrie, en bas à droite) : la pastille 3 est posée dessus. */
const CRETE3 = (() => {
  const n = 9, t = (2 * Math.PI * 2 - Math.PI / 2) / n, k = 1 - 0.58 * 0.45;
  return [Math.round(420 + (228 - 11) * k * Math.cos(t)), Math.round(352 + (128 - 11) * k * Math.sin(t))];
})();
export const SVT_CH1_LIB_LOCALISATION_ETAPES: ScientificSchema = {
  id: 'svt_ch1_lib_localisation_etapes',
  title: 'Où se passe chaque étape de la respiration ? (cellule et mitochondrie peintes)',
  subject: 'svt',
  keywords: ['localiser les étapes', 'lieu de la glycolyse', 'hyaloplasme', 'matrice', 'membrane interne', 'crêtes', 'espace intermembranaire', 'cycle de Krebs lieu', 'chaîne respiratoire lieu', 'où se passe', 'mitochondrie', 'compartiments'],
  metadata: META(
    ['Localiser la glycolyse, la formation de l’acétyl-CoA, le cycle de Krebs et la chaîne respiratoire', 'Relier chaque compartiment de la mitochondrie à une étape'],
    ['montrer où se passe chaque étape', 'localiser glycolyse, Krebs et chaîne respiratoire', 'répondre à « où se déroule le cycle de Krebs ? »'],
    ['Peindre la cellule et son hyaloplasme', 'Peindre une grande mitochondrie (deux membranes, crêtes, matrice)', 'Poser les pastilles 1 à 4 sur chaque lieu', 'Écrire la légende : étape → lieu'],
  ),
  category: 'structure',
  viewBox: '0 0 1000 580',
  layers: [
    { id: 'cellule', label: 'La cellule et son hyaloplasme', delay: 0, svgContent: `
      <defs>
        <radialGradient id="${PL}-hya" cx="40%" cy="40%" r="70%"><stop offset="0" stop-color="${rgb(L.hyalo, .42)}"/><stop offset="1" stop-color="${rgb(L.hyalo, .2)}"/></radialGradient>
        <radialGradient id="${PL}-noy" cx="38%" cy="35%" r="70%"><stop offset="0" stop-color="rgba(190,160,245,.95)"/><stop offset="1" stop-color="${rgb(L.noyau, .9)}"/></radialGradient>
        ${defsMito(PL)}
        ${gradBille(`${PL}-c`, L.carbone)}
        ${gradBille(`${PL}-h`, L.proton)}
        ${fleche(`${PL}-f`, BLANC)}
      </defs>
      ${txt('Où se passe chaque étape ?', 30, 38, { taille: 26, couleur: JAUNE })}
      <ellipse cx="362" cy="318" rx="332" ry="238" fill="url(#${PL}-hya)" stroke="rgb(${L.membrane})" stroke-width="5"/>
      <ellipse cx="128" cy="330" rx="52" ry="46" fill="url(#${PL}-noy)" stroke="rgba(90,60,160,.9)" stroke-width="3"/>
      ${txt('noyau', 128, 337, { taille: 17, couleur: ENCRE, ancre: 'middle', gras: true })}
      ${txt('hyaloplasme', 186, 512, { taille: 19, couleur: VERT })}` },
    { id: 'glycolyse', label: '1 · La glycolyse dans le hyaloplasme', delay: 500, svgContent: `
      ${chaine(`${PL}-c`, 6, 132, 158)}
      <path d="M266 158 L318 158" stroke="${BLANC}" stroke-width="3" marker-end="url(#${PL}-f)"/>
      ${chaine(`${PL}-c`, 3, 336, 140)}
      ${chaine(`${PL}-c`, 3, 336, 178)}
      ${txt('glucose', 132, 132, { taille: 17, couleur: JAUNE })}
      ${txt('2 acide pyruvique', 410, 166, { taille: 17, couleur: BLANC })}
      ${pastille('1', 112, 196)}` },
    { id: 'mitochondrie', label: 'La mitochondrie', delay: 1000, svgContent: `
      ${mitochondriePeinte(PL, 420, 352, 228, 128, 9)}
      ${bille(`${PL}-h`, 300, 236, 6)}${bille(`${PL}-h`, 360, 228, 6)}${bille(`${PL}-h`, 470, 227, 6)}${bille(`${PL}-h`, 540, 236, 6)}
      ${bille(`${PL}-h`, 610, 280, 6)}${bille(`${PL}-h`, 214, 300, 6)}` },
    { id: 'etapes', label: '2, 3, 4 · Les lieux dans la mitochondrie', delay: 1500, svgContent: `
      ${pastille('2', 420, 352, 17)}
      ${pastille('3', CRETE3[0], CRETE3[1], 15)}
      ${pastille('4', 628, 214, 15)}
      <path d="M622 228 L600 262" stroke="${JAUNE}" stroke-width="2.5"/>` },
    { id: 'legende', label: 'Légende : étape → lieu', delay: 2000, svgContent: `
      ${pastille('1', 735, 104)}${txt('Glycolyse', 760, 100, { taille: 20, couleur: JAUNE })}${txt('→ hyaloplasme', 760, 126, { taille: 19, couleur: VERT })}
      ${pastille('2', 735, 194)}${txt('Acétyl-CoA', 760, 190, { taille: 20, couleur: JAUNE })}${txt('et cycle de Krebs', 760, 214, { taille: 20, couleur: JAUNE })}${txt('→ matrice', 760, 240, { taille: 19, couleur: VERT })}
      ${pastille('3', 735, 308)}${txt('Chaîne respiratoire,', 760, 304, { taille: 20, couleur: JAUNE })}${txt('sphères pédonculées', 760, 328, { taille: 20, couleur: JAUNE })}${txt('→ membrane interne', 760, 354, { taille: 19, couleur: VERT })}${txt('(crêtes)', 760, 378, { taille: 19, couleur: VERT })}
      ${pastille('4', 735, 446)}${txt('Protons H⁺ accumulés', 760, 442, { taille: 20, couleur: JAUNE })}${txt('→ espace', 760, 468, { taille: 19, couleur: VERT })}${txt('intermembranaire', 760, 492, { taille: 19, couleur: VERT })}` },
  ],
  annotations: [
    { id: 'hyaloplasme', x: 40, y: 110, width: 600, height: 80, label: 'Hyaloplasme', description: 'La glycolyse : glucose → 2 acide pyruvique, sans dioxygène, dans le hyaloplasme.', color: P.positive },
    { id: 'matrice', x: 260, y: 260, width: 320, height: 190, label: 'Matrice', description: 'Formation de l’acétyl-CoA puis cycle de Krebs (décarboxylations, réduction de NAD⁺ et FAD, 1 ATP par tour).', color: P.observed },
    { id: 'membrane_interne', x: 500, y: 400, width: 120, height: 80, label: 'Membrane interne (crêtes)', description: 'Chaîne respiratoire et sphères pédonculées : réoxydation des transporteurs, synthèse d’ATP.', color: P.control },
    { id: 'espace', x: 560, y: 200, width: 130, height: 90, label: 'Espace intermembranaire', description: 'Les protons H⁺ pompés par la chaîne s’y accumulent.', color: P.alert },
  ],
  highlights: [
    { id: 'h_glycolyse', cx: 240, cy: 160, radius: 110, label: 'Glycolyse : hyaloplasme' },
    { id: 'h_matrice', cx: 420, cy: 352, radius: 90, label: 'Krebs : matrice' },
    { id: 'h_cretes', cx: 553, cy: 440, radius: 50, label: 'Chaîne : membrane interne' },
  ],
};

/* ───────────────────────── 2. La chaîne respiratoire en quatre temps ───────────────────────── */
const PC = 'svt1ch';
const XT = [230, 380, 530, 680];   // les quatre transporteurs T1 à T4 (comme dans le cours)
function proteine(x: number, nom: string): string {
  return `<rect x="${x - 36}" y="206" width="72" height="118" rx="26" fill="url(#${PC}-prot)" stroke="rgba(60,30,120,.9)" stroke-width="2"/>`
    + `<rect x="${x - 26}" y="212" width="52" height="22" rx="11" fill="rgba(255,255,255,.22)"/>`
    + txt(nom, x - 13, 300, { taille: 19, couleur: '#1a0838', ancre: 'middle', gras: true });
}
function tetes(y: number): string {
  let s = '';
  for (let x = 14; x < 1000; x += 17) if (!XT.some(t => Math.abs(t - x) < 42) && Math.abs(x - 880) > 22) s += `<circle cx="${x}" cy="${y}" r="7" fill="url(#${PC}-tete)"/>`;
  return s;
}
export const SVT_CH1_LIB_CHAINE_QUATRE_TEMPS: ScientificSchema = {
  id: 'svt_ch1_lib_chaine_quatre_temps',
  title: 'La chaîne respiratoire en quatre temps, numérotés comme au barème',
  subject: 'svt',
  keywords: ['chaîne respiratoire', 'phosphorylation oxydative', 'réoxydation NADH', 'accepteur final', 'dioxygène', 'gradient de protons', 'pompage des protons', 'sphère pédonculée', 'ATP synthase', 'membrane interne', 'quatre étapes'],
  metadata: META(
    ['Ordonner les événements de la chaîne respiratoire : réoxydation, transfert des électrons jusqu’à O₂, pompage des H⁺, retour par les sphères et synthèse d’ATP'],
    ['expliquer la chaîne respiratoire étape par étape', 'montrer le gradient de protons', 'expliquer le rôle du dioxygène accepteur final'],
    ['Peindre la membrane interne entre l’espace intermembranaire et la matrice', 'Placer quatre transporteurs et une sphère pédonculée', '1 : NADH,H⁺ cède 2 H⁺ et 2 e⁻', '2 : les électrons vont jusqu’à O₂ qui devient H₂O', '3 : des H⁺ sont pompés vers l’espace', '4 : les H⁺ reviennent par la sphère : ATP'],
  ),
  category: 'process',
  viewBox: '0 0 1000 600',
  layers: [
    { id: 'milieux', label: 'Espace, membrane interne, matrice', delay: 0, svgContent: `
      <defs>
        <linearGradient id="${PC}-esp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rgb(L.mitoEsp, .30)}"/><stop offset="1" stop-color="${rgb(L.mitoEsp, .55)}"/></linearGradient>
        <linearGradient id="${PC}-mat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rgb(L.matrice, .62)}"/><stop offset="1" stop-color="rgba(22,72,128,.45)"/></linearGradient>
        <linearGradient id="${PC}-mb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(250,204,96,.25)"/><stop offset=".5" stop-color="rgba(250,220,150,.12)"/><stop offset="1" stop-color="rgba(250,204,96,.25)"/></linearGradient>
        <linearGradient id="${PC}-prot" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="rgb(196,165,250)"/><stop offset="1" stop-color="rgb(${L.proteine})"/></linearGradient>
        ${gradBille(`${PC}-tete`, L.membrane)}
        ${gradBille(`${PC}-sph`, L.sphere)}
        ${gradBille(`${PC}-h`, L.proton)}
        ${gradBille(`${PC}-e`, L.electron)}
        ${fleche(`${PC}-fe`, CYAN)}
        ${fleche(`${PC}-fh`, ROSE)}
        ${fleche(`${PC}-fb`, BLANC)}
      </defs>
      <rect x="0" y="58" width="1000" height="172" fill="url(#${PC}-esp)"/>
      <rect x="0" y="300" width="1000" height="300" fill="url(#${PC}-mat)"/>
      <rect x="0" y="230" width="1000" height="70" fill="url(#${PC}-mb)"/>
      ${tetes(236)}${tetes(294)}
      ${txt('espace intermembranaire', 16, 86, { taille: 19, couleur: '#fed7aa' })}
      ${txt('membrane interne', 16, 222, { taille: 17, couleur: '#fde68a' })}
      ${txt('matrice', 16, 588, { taille: 19, couleur: '#bae6fd' })}
      ${txt('La chaîne respiratoire en quatre temps', 500, 36, { taille: 25, couleur: JAUNE, ancre: 'middle' })}` },
    { id: 'transporteurs', label: 'Les transporteurs et la sphère pédonculée', delay: 400, svgContent: `
      ${XT.map((x, i) => proteine(x, `T${i + 1}`)).join('')}
      <rect x="871" y="200" width="18" height="130" rx="7" fill="rgb(200,150,80)" stroke="rgba(90,60,20,.8)" stroke-width="1.5"/>
      ${bille(`${PC}-sph`, 880, 362, 32)}
      ${txt('sphère', 880, 420, { taille: 17, couleur: '#fde68a', ancre: 'middle' })}
      ${txt('pédonculée', 880, 440, { taille: 17, couleur: '#fde68a', ancre: 'middle' })}` },
    { id: 'temps1', label: '1 · Réoxydation de NADH,H⁺', delay: 900, svgContent: `
      <path d="M150 470 C170 410 200 370 214 330" fill="none" stroke="${BLANC}" stroke-width="2.5" marker-end="url(#${PC}-fb)"/>
      ${pastille('1', 34, 500)}
      ${txt('NADH,H⁺ → NAD⁺ + 2 H⁺ + 2 e⁻', 58, 507, { taille: 19, couleur: BLANC })}` },
    { id: 'temps2', label: '2 · Les électrons vont jusqu’au dioxygène', delay: 1500, svgContent: `
      ${[0, 1, 2].map(i => `<path d="M${XT[i] + 38} 265 L${XT[i + 1] - 40} 265" stroke="${CYAN}" stroke-width="3.5" stroke-dasharray="8 5" marker-end="url(#${PC}-fe)"/>${bille(`${PC}-e`, (XT[i] + XT[i + 1]) / 2, 265, 7)}`).join('')}
      <path d="M672 326 C668 370 670 410 676 440" fill="none" stroke="${CYAN}" stroke-width="3.5" marker-end="url(#${PC}-fe)"/>
      ${pastille('2', 300, 400)}
      ${txt('e⁻ de transporteur en transporteur', 322, 407, { taille: 17, couleur: CYAN })}
      ${txt('½ O₂ + 2 H⁺ + 2 e⁻ → H₂O', 560, 472, { taille: 19, couleur: BLANC })}
      ${txt('O₂ : accepteur final', 590, 500, { taille: 18, couleur: VERT })}` },
    { id: 'temps3', label: '3 · Pompage des protons', delay: 2100, svgContent: `
      ${[XT[0], XT[2], XT[3]].map(x => `<path d="M${x + 16} 372 L${x + 16} 150" stroke="${ROSE}" stroke-width="3.5" marker-end="url(#${PC}-fh)"/>${bille(`${PC}-h`, x + 16, 380, 7)}`).join('')}
      ${[[180, 120], [300, 112], [350, 150], [470, 118], [610, 108], [650, 160], [760, 128], [800, 172], [570, 170], [420, 172]].map(([x, y]) => bille(`${PC}-h`, x, y, 8)).join('')}
      ${pastille('3', 34, 140)}
      ${txt('H⁺ pompés : ils s’accumulent', 58, 147, { taille: 18, couleur: ROSE })}` },
    { id: 'temps4', label: '4 · Retour des H⁺ par la sphère : ATP', delay: 2700, svgContent: `
      <path d="M906 120 C930 200 920 260 912 320" fill="none" stroke="${ROSE}" stroke-width="3.5" marker-end="url(#${PC}-fh)"/>
      ${pastille('4', 832, 112)}
      ${txt('ADP + Pi → ATP', 880, 506, { taille: 20, couleur: VERT, ancre: 'middle' })}
      ${txt('phosphorylation oxydative', 880, 534, { taille: 16, couleur: VERT, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'reoxydation', x: 20, y: 470, width: 340, height: 50, label: '1 · Réoxydation', description: 'NADH,H⁺ (et FADH₂) rendent leurs électrons à la chaîne : NAD⁺ et FAD sont régénérés.', color: P.ink },
    { id: 'transfert', x: 220, y: 330, width: 560, height: 180, label: '2 · Transfert des électrons', description: 'Les électrons passent de transporteur en transporteur jusqu’au dioxygène, accepteur final, qui forme de l’eau.', color: P.observed },
    { id: 'gradient', x: 150, y: 90, width: 680, height: 100, label: '3 · Gradient de protons', description: 'L’énergie du transfert pompe des H⁺ de la matrice vers l’espace intermembranaire.', color: P.alert },
    { id: 'atp', x: 820, y: 100, width: 170, height: 440, label: '4 · Phosphorylation oxydative', description: 'Les H⁺ ne reviennent que par les sphères pédonculées : ADP + Pi → ATP.', color: P.positive },
  ],
  highlights: [
    { id: 'h_o2', cx: 690, cy: 470, radius: 80, label: 'O₂ accepteur final' },
    { id: 'h_sphere', cx: 880, cy: 362, radius: 60, label: 'Sphère pédonculée' },
  ],
};

/* ───────────────────────── 3. Les pièges du chapitre ───────────────────────── */
const PIEGES: [string, string[]][] = [
  ['La fermentation lactique dégage du CO₂.', ['Non : elle donne seulement de l’acide lactique.', 'Seule l’alcoolique dégage du CO₂.']],
  ['Le cycle de Krebs a lieu dans le hyaloplasme.', ['Glycolyse : hyaloplasme ; Krebs : matrice ;', 'chaîne respiratoire : membrane interne.']],
  ['Le dioxygène devient du CO₂.', ['O₂ accepte les électrons : il devient H₂O.', 'Le CO₂ vient des décarboxylations.']],
  ['La glycolyse produit 4 ATP.', ['4 ATP formés − 2 ATP consommés :', 'gain net = 2 ATP.']],
  ['Les H⁺ s’accumulent dans la matrice.', ['Ils sont pompés vers l’espace intermembranaire', 'et reviennent par les sphères pédonculées.']],
  ['Un tour de Krebs = le bilan d’un glucose.', ['1 glucose → 2 acide pyruvique → 2 tours :', 'tout se multiplie par 2.']],
];
export const SVT_CH1_LIB_PIEGES: ScientificSchema = {
  id: 'svt_ch1_lib_pieges',
  title: 'Les six pièges du chapitre : faux à gauche, juste à droite',
  subject: 'svt',
  keywords: ['pièges', 'erreurs fréquentes', 'faux', 'confusion', 'fermentation lactique CO2', 'lieu du cycle de Krebs', 'dioxygène devient eau', 'gain net glycolyse', 'protons espace intermembranaire', 'fois deux'],
  metadata: META(
    ['Corriger les confusions qui coûtent des points au national'],
    ['montrer les erreurs fréquentes du chapitre', 'corriger une confusion de l’élève', 'réviser avant l’examen'],
    ['Écrire à gauche, en rose, l’affirmation fausse', 'Écrire à droite, en vert, la correction', 'Une ligne par piège'],
  ),
  category: 'comparison',
  viewBox: '0 0 1000 600',
  layers: [
    { id: 'titre', label: 'Faux / juste', delay: 0, svgContent: `
      ${txt('Les pièges du chapitre', 500, 36, { taille: 26, couleur: JAUNE, ancre: 'middle' })}
      ${txt('✗ Faux', 30, 76, { taille: 21, couleur: ROSE, gras: true })}
      ${txt('✓ Juste', 490, 76, { taille: 21, couleur: VERT, gras: true })}
      <line x1="470" y1="56" x2="470" y2="588" stroke="${P.muted}" stroke-width="2" stroke-dasharray="6 6"/>` },
    ...PIEGES.map(([faux, juste], i) => {
      const y = 116 + i * 80;
      return {
        id: `piege${i + 1}`, label: `Piège ${i + 1}`, delay: 400 + i * 450, svgContent: `
      <line x1="20" y1="${y - 30}" x2="980" y2="${y - 30}" stroke="rgba(148,163,184,.35)" stroke-width="1.5"/>
      ${txt(faux, 30, y + 8, { taille: 19, couleur: ROSE })}
      ${txt(juste[0], 490, y, { taille: 19, couleur: VERT })}
      ${txt(juste[1], 490, y + 26, { taille: 19, couleur: VERT })}`,
      };
    }),
  ],
  annotations: PIEGES.map(([faux, juste], i) => ({
    id: `piege${i + 1}`, x: 20, y: 86 + i * 80, width: 960, height: 76, label: `Piège ${i + 1}`,
    description: `Faux : ${faux} Juste : ${juste.join(' ')}`, color: P.alert,
  })),
  highlights: [],
};

/* ───────────────────────── 4. Les deux fermentations côte à côte ───────────────────────── */
const PF = 'svt1fe';
function levurePeinte(x: number, y: number): string {
  return `<ellipse cx="${x + 3}" cy="${y + 5}" rx="34" ry="28" fill="rgba(0,0,0,.25)"/>`
    + `<ellipse cx="${x}" cy="${y}" rx="34" ry="28" fill="url(#${PF}-lev)" stroke="rgba(150,110,50,.9)" stroke-width="2"/>`
    + `<ellipse cx="${x + 36}" cy="${y - 14}" rx="13" ry="11" fill="url(#${PF}-lev)" stroke="rgba(150,110,50,.9)" stroke-width="2"/>`
    + `<circle cx="${x - 8}" cy="${y + 2}" r="9" fill="rgba(150,110,200,.75)"/>`
    + `<ellipse cx="${x + 12}" cy="${y - 8}" rx="7" ry="4" fill="rgba(255,255,255,.4)"/>`;
}
function musclePeint(x: number, y: number): string {
  let s = `<rect x="${x - 50 + 3}" y="${y - 22 + 5}" width="100" height="44" rx="22" fill="rgba(0,0,0,.25)"/>`
    + `<rect x="${x - 50}" y="${y - 22}" width="100" height="44" rx="22" fill="url(#${PF}-mus)" stroke="rgba(120,20,30,.9)" stroke-width="2"/>`;
  for (let i = -40; i <= 40; i += 10) s += `<line x1="${x + i}" y1="${y - 19}" x2="${x + i}" y2="${y + 19}" stroke="rgba(255,200,200,.35)" stroke-width="${i % 20 === 0 ? 3 : 1.5}"/>`;
  return s + `<rect x="${x - 40}" y="${y - 16}" width="80" height="8" rx="4" fill="rgba(255,255,255,.22)"/>`;
}
export const SVT_CH1_LIB_FERMENTATIONS_COMPAREES: ScientificSchema = {
  id: 'svt_ch1_lib_fermentations_comparees',
  title: 'Fermentation lactique et fermentation alcoolique, côte à côte',
  subject: 'svt',
  keywords: ['fermentation lactique', 'fermentation alcoolique', 'comparer les fermentations', 'acide lactique', 'éthanol', 'CO2', 'résidu organique', 'levure', 'cellule musculaire', 'réaction globale fermentation', 'sans dioxygène'],
  metadata: META(
    ['Comparer les deux fermentations : lieu, produits, réaction globale, résidu organique', 'Voir ce qui est commun : glycolyse, absence de O₂, 2 ATP, NAD⁺ régénéré'],
    ['comparer fermentation lactique et alcoolique', 'écrire les réactions globales des fermentations', 'dire quel est le résidu organique'],
    ['Écrire la glycolyse commune en haut', 'À gauche : cellule musculaire, acide lactique', 'À droite : levure, éthanol + CO₂', 'En bas : ce qui est commun'],
  ),
  category: 'comparison',
  viewBox: '0 0 1000 600',
  layers: [
    { id: 'commun_haut', label: 'La glycolyse commune', delay: 0, svgContent: `
      <defs>
        ${gradBille(`${PF}-c`, L.carbone)}
        <radialGradient id="${PF}-lev" cx="38%" cy="35%" r="70%"><stop offset="0" stop-color="rgb(250,228,180)"/><stop offset="1" stop-color="rgb(${L.levure})"/></radialGradient>
        <linearGradient id="${PF}-mus" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(235,110,110)"/><stop offset="1" stop-color="rgb(170,40,55)"/></linearGradient>
        ${fleche(`${PF}-f`, BLANC)}
      </defs>
      ${chaine(`${PF}-c`, 6, 330, 40)}
      ${txt('glucose', 460, 47, { taille: 19, couleur: JAUNE })}
      <path d="M385 56 L385 92" stroke="${BLANC}" stroke-width="3" marker-end="url(#${PF}-f)"/>
      ${txt('glycolyse (hyaloplasme)', 405, 82, { taille: 18, couleur: BLANC })}
      ${chaine(`${PF}-c`, 3, 330, 116)}${chaine(`${PF}-c`, 3, 410, 116)}
      ${txt('2 acide pyruvique + 2 NADH,H⁺ + 2 ATP', 490, 123, { taille: 18, couleur: BLANC })}
      <path d="M370 136 C330 160 270 170 240 190" fill="none" stroke="${BLANC}" stroke-width="3" marker-end="url(#${PF}-f)"/>
      <path d="M430 136 C520 160 660 170 720 190" fill="none" stroke="${BLANC}" stroke-width="3" marker-end="url(#${PF}-f)"/>
      ${txt('sans O₂', 150, 172, { taille: 18, couleur: ROSE })}${txt('sans O₂', 700, 166, { taille: 18, couleur: ROSE })}
      <line x1="500" y1="200" x2="500" y2="510" stroke="${P.muted}" stroke-width="2" stroke-dasharray="6 6"/>` },
    { id: 'lactique', label: 'Fermentation lactique', delay: 600, svgContent: `
      ${musclePeint(80, 226)}
      ${txt('Fermentation lactique', 150, 222, { taille: 22, couleur: JAUNE })}
      ${txt('(cellule musculaire)', 150, 246, { taille: 17, couleur: P.muted })}
      ${txt('acide pyruvique + NADH,H⁺', 30, 292, { taille: 18, couleur: BLANC })}
      ${txt('→ acide lactique + NAD⁺', 50, 318, { taille: 18, couleur: BLANC })}
      ${txt('Réaction globale :', 30, 362, { taille: 18, couleur: JAUNE })}
      ${txt('C₆H₁₂O₆ + 2 ADP + 2 Pi', 30, 390, { taille: 18, couleur: BLANC })}
      ${txt('→ 2 CH₃-CHOH-COOH + 2 ATP', 50, 416, { taille: 18, couleur: BLANC })}
      ${txt('Résidu organique : acide lactique', 30, 460, { taille: 18, couleur: VERT })}
      ${txt('pas de CO₂', 30, 488, { taille: 18, couleur: ROSE })}` },
    { id: 'alcoolique', label: 'Fermentation alcoolique', delay: 1200, svgContent: `
      ${levurePeinte(560, 228)}
      ${txt('Fermentation alcoolique', 620, 222, { taille: 22, couleur: JAUNE })}
      ${txt('(levure)', 620, 246, { taille: 17, couleur: P.muted })}
      ${txt('acide pyruvique + NADH,H⁺', 520, 292, { taille: 18, couleur: BLANC })}
      ${txt('→ éthanol + CO₂ + NAD⁺', 540, 318, { taille: 18, couleur: BLANC })}
      ${txt('Réaction globale :', 520, 362, { taille: 18, couleur: JAUNE })}
      ${txt('C₆H₁₂O₆ + 2 ADP + 2 Pi', 520, 390, { taille: 18, couleur: BLANC })}
      ${txt('→ 2 CH₃-CH₂-OH + 2 CO₂ + 2 ATP', 540, 416, { taille: 18, couleur: BLANC })}
      ${txt('Résidu organique : éthanol', 520, 460, { taille: 18, couleur: VERT })}
      ${txt('dégage du CO₂', 520, 488, { taille: 18, couleur: VERT })}` },
    { id: 'commun_bas', label: 'Ce qui est commun', delay: 1800, svgContent: `
      <rect x="20" y="518" width="960" height="70" rx="14" fill="rgba(134,239,172,.08)" stroke="${VERT}" stroke-width="2"/>
      ${txt('Les deux : dans le hyaloplasme, sans O₂, dégradation incomplète du glucose,', 500, 546, { taille: 18, couleur: VERT, ancre: 'middle' })}
      ${txt('NAD⁺ régénéré, seulement 2 ATP par glucose.', 500, 574, { taille: 18, couleur: VERT, ancre: 'middle' })}` },
  ],
  annotations: [
    { id: 'lactique', x: 20, y: 196, width: 470, height: 300, label: 'Fermentation lactique', description: 'Acide pyruvique réduit en acide lactique par NADH,H⁺ : NAD⁺ régénéré, pas de CO₂.', color: P.control },
    { id: 'alcoolique', x: 510, y: 196, width: 470, height: 300, label: 'Fermentation alcoolique', description: 'Acide pyruvique → éthanol + CO₂ ; NAD⁺ régénéré.', color: P.positive },
  ],
  highlights: [
    { id: 'h_co2', cx: 600, cy: 480, radius: 70, label: 'Seule l’alcoolique dégage du CO₂' },
  ],
};
