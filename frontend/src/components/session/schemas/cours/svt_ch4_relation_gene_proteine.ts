/**
 * Croquis et schémas de la banque du tuteur pour le cours « svt_ch4_relation_gene_proteine » (banque des visuels, 04/12/2026).
 * Contrat : backend/data/banque/README.md. Un `export const` par schéma ; enregistré dans ../index.ts.
 *
 * Un objet = un seul dessin (lexique génétique commun, shared/lexique/lexique-genetique.js) : ADN squelette indigo, ARNm
 * squelette orange, bases A rouge, T jaune, C bleu, G vert, U magenta ; ribosome turquoise en deux sous-unités ; ARNt vert
 * (un acide aminé en haut, un anticodon en bas, pas de trèfle) ; acides aminés en perles de la couleur du lexique.
 * Charte de la craie : titres jaunes, résultats verts, pièges roses. Les séquences d’ARNm et d’acides aminés sont
 * CALCULÉES ici (complémentarité, code génétique), jamais recopiées à la main.
 */
import type { ScientificSchema } from '../types';
import { BAC_PENCIL, BAC_PENCIL_FONT } from '../pencilPalette';

const INK = BAC_PENCIL.ink;
const MUTED = BAC_PENCIL.muted;
const TITRE = BAC_PENCIL.control;      // jaune : titres
const RESULTAT = BAC_PENCIL.positive;  // vert : résultats
const PIEGE = BAC_PENCIL.alert;        // rose : pièges
const CYAN = BAC_PENCIL.observed;
const FONT = BAC_PENCIL_FONT;
const SANS = 'system-ui, sans-serif';
const COURS = 'svt_ch4_relation_gene_proteine';
const CHAPITRE = 'Relation gène – protéine et synthèse des protéines';

// ── Le lexique génétique (mêmes couleurs que window.Molecules) ──────────────────────────────────────────────
const BASE: Record<string, string> = { A: '#dc2626', T: '#ca8a04', C: '#2563eb', G: '#16a34a', U: '#c026d3' };
const ENCRE: Record<string, string> = { A: '#ffffff', T: '#0b1f2a', C: '#ffffff', G: '#0b1f2a', U: '#ffffff' };
const AA_COUL: Record<string, string> = {
  Met: '#ef4444', Arg: '#3b82f6', Ser: '#22c55e', Gln: '#a855f7', Glu: '#f59e0b', Val: '#14b8a6', Leu: '#ec4899', Trp: '#84cc16',
  Phe: '#f97316', Pro: '#06b6d4', Gly: '#eab308', His: '#8b5cf6', Asn: '#10b981', Ala: '#0ea5e9', Ile: '#d946ef', Thr: '#65a30d',
  Lys: '#e11d48', Cys: '#facc15', Tyr: '#fb7185', Asp: '#f43f5e',
};
const COMP_ADN: Record<string, string> = { A: 'T', T: 'A', C: 'G', G: 'C' };

/** Le code génétique complet (codon de l’ARNm → acide aminé, « Stop » pour UAA, UAG, UGA). */
const CODE: Record<string, string> = (() => {
  const L = 'UCAG', t = [
    'Phe Phe Leu Leu Ser Ser Ser Ser Tyr Tyr Stop Stop Cys Cys Stop Trp',
    'Leu Leu Leu Leu Pro Pro Pro Pro His His Gln Gln Arg Arg Arg Arg',
    'Ile Ile Ile Met Thr Thr Thr Thr Asn Asn Lys Lys Ser Ser Arg Arg',
    'Val Val Val Val Ala Ala Ala Ala Asp Asp Glu Glu Gly Gly Gly Gly'];
  const c: Record<string, string> = {};
  for (let i = 0; i < 4; i++) { const m = t[i].split(' '); let j = 0; for (const b2 of L) for (const b3 of L) c[L[i] + b2 + b3] = m[j++]; }
  return c;
})();
const versArn = (brinNonTranscrit: string) => brinNonTranscrit.replace(/T/g, 'U');
const complement = (brin: string) => brin.split('').map(b => COMP_ADN[b]).join('');
const codons = (arn: string, debut = 0) => { const out: string[] = []; for (let i = debut; i + 3 <= arn.length; i += 3) out.push(arn.slice(i, i + 3)); return out; };
/** Traduit à partir de `debut` jusqu’au premier codon stop (exclu). */
const traduire = (arn: string, debut = 0) => { const out: string[] = []; for (const c of codons(arn, debut)) { const a = CODE[c]; if (a === 'Stop') break; out.push(a); } return out; };
const grouper = (s: string) => codons(s).join(' ') + (s.length % 3 ? ' ' + s.slice(s.length - (s.length % 3)) : '');

/** Dégradés partagés d’un croquis (préfixe = id du croquis : pas de collision entre deux croquis affichés). */
function defs(p: string, perles: string[] = []): string {
  const rad = perles.map(a => `<radialGradient id="${p}-aa-${a}" cx="35%" cy="32%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".28" stop-color="${AA_COUL[a] || '#94a3b8'}"/><stop offset="1" stop-color="#1e293b"/></radialGradient>`).join('');
  return `<defs>
    <linearGradient id="${p}-adn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5b4fc"/><stop offset=".5" stop-color="#4f46e5"/><stop offset="1" stop-color="#312e81"/></linearGradient>
    <linearGradient id="${p}-arn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdba74"/><stop offset=".5" stop-color="#ea580c"/><stop offset="1" stop-color="#7c2d12"/></linearGradient>
    <radialGradient id="${p}-ribo" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#ccfbf1"/><stop offset=".45" stop-color="#2dd4bf"/><stop offset="1" stop-color="#0f766e"/></radialGradient>
    <linearGradient id="${p}-arnt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3f8f12"/><stop offset=".4" stop-color="#b6f24a"/><stop offset=".62" stop-color="#84cc16"/><stop offset="1" stop-color="#2f6f0e"/></linearGradient>
    <radialGradient id="${p}-cell" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#fde2e4"/><stop offset=".7" stop-color="#f9a8b8"/><stop offset="1" stop-color="#e05a7a"/></radialGradient>
    <radialGradient id="${p}-noyau" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#e9d5ff"/><stop offset=".6" stop-color="#a78bfa"/><stop offset="1" stop-color="#6d28d9"/></radialGradient>
    <radialGradient id="${p}-hem" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#b91c1c"/><stop offset=".4" stop-color="#ef4444"/><stop offset=".85" stop-color="#f43f3f"/><stop offset="1" stop-color="#991b1b"/></radialGradient>
    <filter id="${p}-ombre" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".45"/></filter>
    <marker id="${p}-fl" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L10,4 L0,8" fill="none" stroke="${INK}" stroke-width="1.6"/></marker>
    <marker id="${p}-flj" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L10,4 L0,8" fill="none" stroke="${TITRE}" stroke-width="1.6"/></marker>
    <marker id="${p}-flv" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L10,4 L0,8" fill="none" stroke="${RESULTAT}" stroke-width="1.6"/></marker>
    <marker id="${p}-flc" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L10,4 L0,8" fill="none" stroke="${CYAN}" stroke-width="1.6"/></marker>
    ${rad}
  </defs>`;
}

/** Un brin peint (lexique) : squelette en tube, bases en bâtonnets colorés vers `sens` (+1 bas, −1 haut), lettre dedans. */
function brin(p: string, x0: number, y: number, pas: number, seq: string, type: 'adn' | 'arn', sens: 1 | -1, o: { lb?: number; rouge?: number[]; alpha?: number } = {}): string {
  const lb = o.lb ?? 26, w = Math.min(22, pas * .66), a = o.alpha ?? 1;
  let s = `<g opacity="${a}">`;
  seq.split('').forEach((L, i) => {
    if (!BASE[L]) return;
    const cx = x0 + (i + .5) * pas, yb = sens > 0 ? y : y - lb;
    s += `<rect x="${cx - w / 2}" y="${yb}" width="${w}" height="${lb}" rx="4" fill="${BASE[L]}" stroke="rgba(0,0,0,.35)" stroke-width="1"/>`;
    s += `<rect x="${cx - w / 2 + 3}" y="${yb + 3}" width="2.4" height="${lb - 6}" fill="rgba(255,255,255,.35)"/>`;
    s += `<text x="${cx}" y="${y + sens * lb * .56 + 6}" text-anchor="middle" font-size="17" font-weight="700" font-family="${SANS}" fill="${ENCRE[L]}">${L}</text>`;
    if (o.rouge && o.rouge.includes(i)) s += `<ellipse cx="${cx}" cy="${y + sens * lb * .5}" rx="${pas * .52}" ry="${lb * .78}" fill="none" stroke="#ff4d6d" stroke-width="3"/>`;
  });
  const xa = x0 + 2, xb = x0 + seq.length * pas - 2;
  s += `<line x1="${xa}" y1="${y}" x2="${xb}" y2="${y}" stroke="url(#${p}-${type})" stroke-width="9" stroke-linecap="round" filter="url(#${p}-ombre)"/>`;
  s += `<line x1="${xa + 3}" y1="${y - 2}" x2="${xb - 3}" y2="${y - 2}" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-linecap="round"/>`;
  return s + '</g>';
}
/** Une perle d’acide aminé peinte, son abréviation dedans. */
function perle(p: string, cx: number, cy: number, r: number, aa: string, o: { cercle?: boolean } = {}): string {
  const clair = ['Glu', 'Trp', 'Gly', 'Cys', 'Phe', 'Ser', 'Asn', 'Thr'].includes(aa);
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${p}-aa-${aa})" filter="url(#${p}-ombre)"/>`
    + `<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="${Math.round(r * .78)}" font-weight="700" font-family="${SANS}" fill="${clair ? '#0b1f2a' : '#ffffff'}">${aa}</text>`
    + (o.cercle ? `<circle cx="${cx}" cy="${cy}" r="${r + 6}" fill="none" stroke="#ff4d6d" stroke-width="3"/>` : '');
}
/** Une rangée d’acides aminés reliés par des liaisons peptidiques. */
function rangee(p: string, x0: number, y: number, ecart: number, r: number, aas: string[], changes: number[] = []): string {
  let s = '';
  for (let i = 1; i < aas.length; i++) s += `<line x1="${x0 + (i - 1) * ecart}" y1="${y}" x2="${x0 + i * ecart}" y2="${y}" stroke="rgba(226,232,240,.8)" stroke-width="3"/>`;
  aas.forEach((a, i) => { s += perle(p, x0 + i * ecart, y, r, a, { cercle: changes.includes(i) }); });
  return s;
}
const txt = (x: number, y: number, s: string, coul: string = INK, taille = 20, ancre: 'start' | 'middle' | 'end' = 'start', extra = '') =>
  `<text x="${x}" y="${y}" text-anchor="${ancre}" font-size="${taille}" fill="${coul}" font-family="${FONT}" ${extra}>${s}</text>`;

// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 1. Écrire l’ARNm : les deux chemins (C4)
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
const NT1 = 'ATGGCATTCGGA';
const TR1 = complement(NT1);
const ARN1 = versArn(NT1);
const P1 = 'svt_ch4_deux_chemins_arnm';
const X1 = 250, PAS1 = 34;
export const SVT_CH4_DEUX_CHEMINS_ARNM: ScientificSchema = {
  id: 'svt_ch4_deux_chemins_arnm',
  title: 'Écrire l’ARNm : deux chemins (brin transcrit ou brin non transcrit)',
  subject: 'svt',
  keywords: ['écrire l’ARNm', 'ARNm', 'brin transcrit', 'brin non transcrit', 'complémentarité', 'transcription', 'uracile', 'T remplacé par U', 'antiparallèle', 'استنساخ'],
  metadata: {
    courseId: COURS, chapter: CHAPITRE, lesson: 'La transcription', visualStyle: 'pencil', resourceRole: 'teacher_sketch',
    learningObjectives: ['Écrire la séquence de l’ARNm à partir du brin transcrit (complémentarité) ou du brin non transcrit (T → U)'],
    llmIntents: ['montrer comment écrire l’ARNm', 'brin transcrit ou non transcrit', 'l’élève a écrit des T dans l’ARNm', 'l’élève a pris le complément du brin non transcrit'],
    drawingSteps: ['Tracer le gène en double brin', 'Tracer l’ARNm', 'Chemin 1 : complémentarité depuis le brin transcrit', 'Chemin 2 : recopier le brin non transcrit, T → U', 'Écrire les pièges'],
    paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
  },
  category: 'process',
  viewBox: '0 0 960 540',
  layers: [
    { id: 'gene', label: 'Le gène', delay: 0, svgContent: `${defs(P1)}
      ${txt(480, 40, 'Écrire l’ARNm : deux chemins', TITRE, 30, 'middle')}
      ${txt(X1 - 40, 132, 'brin non transcrit', INK, 20, 'end')}
      ${txt(X1 - 40, 196, 'brin transcrit', INK, 20, 'end')}
      ${brin(P1, X1, 110, PAS1, NT1, 'adn', 1)}
      ${brin(P1, X1, 206, PAS1, TR1, 'adn', -1)}
      ${txt(X1 - 26, 116, '5’', INK, 19)}${txt(X1 + NT1.length * PAS1 + 8, 116, '3’', INK, 19)}
      ${txt(X1 - 26, 212, '3’', INK, 19)}${txt(X1 + NT1.length * PAS1 + 8, 212, '5’', INK, 19)}` },
    { id: 'arnm', label: 'L’ARNm', delay: 700, svgContent: `
      ${txt(X1 - 40, 392, 'ARNm', '#fb923c', 22, 'end')}
      ${brin(P1, X1, 400, PAS1, ARN1, 'arn', -1)}
      ${txt(X1 - 26, 406, '5’', INK, 19)}${txt(X1 + ARN1.length * PAS1 + 8, 406, '3’', INK, 19)}` },
    { id: 'chemin1', label: 'Chemin 1 : complémentarité', delay: 1400, svgContent: `
      ${[0, 1, 2].map(i => `<line x1="${X1 + (i + .5) * PAS1}" y1="214" x2="${X1 + (i + .5) * PAS1}" y2="364" stroke="${RESULTAT}" stroke-width="2.4" stroke-dasharray="6 5" marker-end="url(#${P1}-flv)"/>`).join('')}
      ${txt(X1 + 3 * PAS1 + 24, 262, 'chemin 1 : brin transcrit', RESULTAT, 21)}
      ${txt(X1 + 3 * PAS1 + 24, 290, '→ complémentarité', RESULTAT, 21)}
      ${txt(X1 + 3 * PAS1 + 24, 326, 'A→U\u00a0\u00a0\u00a0T→A\u00a0\u00a0\u00a0C→G\u00a0\u00a0\u00a0G→C', INK, 22)}` },
    { id: 'chemin2', label: 'Chemin 2 : on recopie', delay: 2100, svgContent: `
      <path d="M ${X1 + NT1.length * PAS1 + 36} 124 C ${X1 + NT1.length * PAS1 + 90} 170, ${X1 + NT1.length * PAS1 + 90} 340, ${X1 + NT1.length * PAS1 + 36} 388" fill="none" stroke="${CYAN}" stroke-width="2.6" stroke-dasharray="7 5" marker-end="url(#${P1}-flc)"/>
      ${txt(760, 236, 'chemin 2 :', CYAN, 21)}
      ${txt(760, 264, 'brin non transcrit', INK, 20)}
      ${txt(760, 292, '→ on recopie,', INK, 20)}
      ${txt(760, 320, 'T remplacé par U', INK, 20)}` },
    { id: 'resultat', label: 'Résultat et pièges', delay: 2800, svgContent: `
      ${txt(40, 446, 'ARNm : 5’ ' + grouper(ARN1) + ' 3’', RESULTAT, 23)}
      ${txt(40, 478, '⚠ jamais de T dans l’ARNm', PIEGE, 20)}
      ${txt(40, 504, '⚠ ARNm 5’→3’ en face du brin transcrit 3’→5’ : ils sont antiparallèles', PIEGE, 20)}
      ${txt(40, 530, '⚠ ne pas prendre le complément du brin non transcrit', PIEGE, 20)}` },
  ],
  annotations: [
    { id: 'transcrit', x: X1, y: 176, width: NT1.length * PAS1, height: 36, label: 'Brin transcrit', description: 'Le brin lu par l’ARN polymérase (3’→5’) : l’ARNm lui est complémentaire.', color: RESULTAT },
    { id: 'non_transcrit', x: X1, y: 104, width: NT1.length * PAS1, height: 36, label: 'Brin non transcrit', description: 'Même séquence que l’ARNm, avec T à la place de U.', color: CYAN },
    { id: 'arnm', x: X1, y: 370, width: NT1.length * PAS1, height: 36, label: 'ARNm', description: 'Simple brin, écrit 5’→3’, A U C G (jamais de T).', color: '#fb923c' },
  ],
  highlights: [{ id: 'chemins', cx: 600, cy: 280, radius: 120, label: 'Les deux chemins' }],
};

// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 2. Traduire un ARNm : la méthode en quatre étapes (C5)
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
const ARN2 = 'CCAUGGAAUUCCGUUGACA';
const DEB2 = ARN2.indexOf('AUG');
const COD2 = (() => { const out: string[] = []; for (const c of codons(ARN2, DEB2)) { out.push(c); if (CODE[c] === 'Stop') break; } return out; })();
const AA2 = traduire(ARN2, DEB2);
const P2 = 'svt_ch4_methode_traduire_arnm';
const X2 = 150, PAS2 = 34, Y2 = 116;
const cx2 = (j: number) => X2 + (DEB2 + 3 * j + 1.5) * PAS2;
export const SVT_CH4_METHODE_TRADUIRE_ARNM: ScientificSchema = {
  id: 'svt_ch4_methode_traduire_arnm',
  title: 'Traduire un ARNm avec le code génétique : la méthode en quatre étapes',
  subject: 'svt',
  keywords: ['traduire', 'code génétique', 'codon', 'codon d’initiation', 'AUG', 'codon stop', 'acide aminé', 'tableau du code génétique', 'séquence d’acides aminés', 'ترجمة'],
  metadata: {
    courseId: COURS, chapter: CHAPITRE, lesson: 'Le code génétique', visualStyle: 'pencil', resourceRole: 'teacher_sketch',
    learningObjectives: ['Traduire un ARNm en séquence d’acides aminés avec le tableau du code génétique'],
    llmIntents: ['montrer la méthode pour traduire un ARNm', 'l’élève commence à la première base au lieu de AUG', 'l’élève traduit le codon stop'],
    drawingSteps: ['Tracer l’ARNm', 'Encadrer AUG', 'Découper en codons à partir de AUG', 'Écrire l’acide aminé de chaque codon', 'S’arrêter au codon stop'],
    paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
  },
  category: 'process',
  viewBox: '0 0 960 540',
  layers: [
    { id: 'arnm', label: 'L’ARNm', delay: 0, svgContent: `${defs(P2, AA2)}
      ${txt(480, 38, 'Traduire un ARNm : quatre étapes', TITRE, 30, 'middle')}
      ${txt(X2, Y2 - 30, 'ARNm', '#fb923c', 21)}
      ${brin(P2, X2, Y2, PAS2, ARN2, 'arn', 1)}
      ${txt(X2 - 30, Y2 + 7, '5’', INK, 19)}${txt(X2 + ARN2.length * PAS2 + 8, Y2 + 7, '3’', INK, 19)}` },
    { id: 'aug', label: '① AUG', delay: 600, svgContent: `
      <rect x="${X2 + DEB2 * PAS2 + 2}" y="${Y2 - 10}" width="${3 * PAS2 - 4}" height="44" rx="8" fill="rgba(251,191,36,.12)" stroke="${TITRE}" stroke-width="3"/>
      ${txt(X2 + (DEB2 + 1.5) * PAS2, Y2 - 22, '① AUG', TITRE, 21, 'middle')}` },
    { id: 'codons', label: '② les codons', delay: 1200, svgContent: `
      ${COD2.map((c, j) => { const xa = X2 + (DEB2 + 3 * j) * PAS2 + 5, xb = xa + 3 * PAS2 - 10, st = CODE[c] === 'Stop'; return `<path d="M ${xa} ${Y2 + 36} L ${xa} ${Y2 + 42} L ${xb} ${Y2 + 42} L ${xb} ${Y2 + 36}" fill="none" stroke="${st ? PIEGE : INK}" stroke-width="2.2"/>${txt((xa + xb) / 2, Y2 + 66, String(j + 1), st ? PIEGE : CYAN, 20, 'middle')}`; }).join('')}` },
    { id: 'acides', label: '③ les acides aminés', delay: 1800, svgContent: `
      ${AA2.map((_a, j) => `<line x1="${cx2(j)}" y1="${Y2 + 74}" x2="${cx2(j)}" y2="${Y2 + 112}" stroke="rgba(226,232,240,.5)" stroke-width="1.6" stroke-dasharray="3 4"/>`).join('')}
      ${rangee(P2, cx2(0), Y2 + 136, 3 * PAS2, 22, AA2)}
      ${AA2.map((a, j) => txt(cx2(j), Y2 + 186, COD2[j] + ' → ' + a, INK, 18, 'middle')).join('')}
      ${txt(cx2(COD2.length - 1), Y2 + 132, COD2[COD2.length - 1] + ' : stop', PIEGE, 20, 'middle')}
      ${txt(cx2(COD2.length - 1), Y2 + 158, 'aucun acide aminé', PIEGE, 17, 'middle')}` },
    { id: 'etapes', label: 'La méthode', delay: 2400, svgContent: `
      ${txt(40, 360, '① chercher AUG (codon d’initiation)', TITRE, 21)}
      ${txt(40, 392, '② découper en codons à partir de AUG', TITRE, 21)}
      ${txt(40, 424, '③ chaque codon → son acide aminé (tableau)', TITRE, 21)}
      ${txt(40, 456, '④ s’arrêter au codon stop', TITRE, 21)}
      <rect x="560" y="336" width="370" height="132" rx="10" fill="rgba(226,232,240,.05)" stroke="${MUTED}" stroke-width="1.6"/>
      ${txt(745, 362, 'extrait du code génétique', MUTED, 18, 'middle')}
      ${COD2.map((c, j) => txt(590 + (j % 3) * 115, 396 + Math.floor(j / 3) * 34, c + ' ' + (CODE[c] === 'Stop' ? 'stop' : CODE[c]), CODE[c] === 'Stop' ? PIEGE : INK, 19)).join('')}` },
    { id: 'resultat', label: 'Résultat et pièges', delay: 3000, svgContent: `
      ${txt(40, 498, 'séquence : ' + AA2.join(' – '), RESULTAT, 24)}
      ${txt(560, 498, '⚠ commencer à AUG, pas à la 1re base', PIEGE, 19)}
      ${txt(560, 528, '⚠ le stop ne code aucun acide aminé', PIEGE, 19)}` },
  ],
  annotations: [
    { id: 'aug', x: X2 + DEB2 * PAS2, y: Y2 - 10, width: 3 * PAS2, height: 44, label: 'Codon d’initiation AUG', description: 'La lecture commence au premier AUG (méthionine).', color: TITRE },
    { id: 'stop', x: cx2(COD2.length - 1) - 60, y: Y2 + 100, width: 120, height: 70, label: 'Codon stop', description: 'UAA, UAG ou UGA : aucun acide aminé, la traduction s’arrête.', color: PIEGE },
  ],
  highlights: [{ id: 'chaine', cx: cx2(1.5), cy: Y2 + 136, radius: 150, label: 'La séquence d’acides aminés' }],
};

// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 3. Les conséquences d’une mutation (C7) — séquences du cours (mutation.html), traductions calculées
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
const NT3 = 'ATGCTGGAGTGGCAATAA';
const sub = (s: string, i: number, b: string) => s.slice(0, i) + b + s.slice(i + 1);
const MUT3 = [
  { type: 'substitution', nom: 'silencieuse', nt: sub(NT3, 5, 'A'), i: 1, csq: 'même protéine', coul: RESULTAT },
  { type: 'substitution', nom: 'faux-sens', nt: sub(NT3, 7, 'T'), i: 2, csq: '1 acide aminé changé', coul: TITRE },
  { type: 'substitution', nom: 'non-sens', nt: sub(NT3, 10, 'A'), i: 3, csq: 'protéine raccourcie', coul: PIEGE },
  { type: 'délétion de 1 nucléotide', nom: 'décalage', nt: NT3.slice(0, 6) + NT3.slice(7), i: 2, csq: 'tout change après', coul: PIEGE },
];
const ARN3 = versArn(NT3), AA3 = traduire(ARN3);
const P3 = 'svt_ch4_consequences_mutations';
const AA3_TOUS = Array.from(new Set([...AA3, ...MUT3.flatMap(m => traduire(versArn(m.nt)))]));
const ligne3 = (y: number, nom: string, sousNom: string, codonAvant: string, codonApres: string, aas: string[], changes: number[], csq: string, coul: string, stopTot = false) => `
  ${txt(30, y - 4, nom, coul, 21)}${txt(30, y + 22, sousNom, MUTED, 17)}
  ${txt(330, y + 7, codonAvant + ' → ' + codonApres, INK, 20, 'middle')}
  ${rangee(P3, 450, y, 50, 19, aas, changes)}
  ${stopTot ? txt(450 + aas.length * 50, y + 7, 'stop', PIEGE, 19) : ''}
  ${txt(940, y + 7, csq, coul, 19, 'end')}`;
export const SVT_CH4_CONSEQUENCES_MUTATIONS: ScientificSchema = {
  id: 'svt_ch4_consequences_mutations',
  title: 'Les conséquences d’une mutation : silencieuse, faux-sens, non-sens, décalage',
  subject: 'svt',
  keywords: ['mutation', 'substitution', 'délétion', 'insertion', 'mutation silencieuse', 'faux-sens', 'non-sens', 'codon stop prématuré', 'décalage du cadre de lecture', 'allèle muté', 'طفرة'],
  metadata: {
    courseId: COURS, chapter: CHAPITRE, lesson: 'Les mutations', visualStyle: 'pencil', resourceRole: 'teacher_sketch',
    learningObjectives: ['Déduire la conséquence d’une mutation sur la séquence d’acides aminés avec le code génétique'],
    llmIntents: ['comparer les types de mutations', 'différence entre faux-sens et non-sens', 'pourquoi une mutation est silencieuse', 'expliquer le décalage du cadre de lecture'],
    drawingSteps: ['Écrire l’allèle normal et sa protéine', 'Une ligne par type de mutation', 'Entourer ce qui change', 'Écrire la conséquence'],
    paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
  },
  category: 'comparison',
  viewBox: '0 0 960 540',
  layers: [
    { id: 'normal', label: 'Allèle normal', delay: 0, svgContent: `${defs(P3, AA3_TOUS)}
      ${txt(480, 36, 'Une mutation : quelle conséquence ?', TITRE, 30, 'middle')}
      ${txt(30, 78, 'ARNm normal : ' + grouper(ARN3), INK, 20)}
      ${txt(330, 116, 'codon', MUTED, 17, 'middle')}${txt(560, 116, 'acides aminés', MUTED, 17, 'middle')}${txt(940, 116, 'conséquence', MUTED, 17, 'end')}
      ${txt(30, 160, 'normal', INK, 21)}
      ${rangee(P3, 450, 154, 50, 19, AA3)}${txt(450 + AA3.length * 50 - 12, 161, 'stop', MUTED, 18)}
      <line x1="24" y1="192" x2="940" y2="192" stroke="${MUTED}" stroke-width="1.2" stroke-dasharray="4 6"/>` },
    ...MUT3.map((m, n) => {
      const arn = versArn(m.nt), aas = traduire(arn), y = 236 + n * 74;
      const avant = codons(ARN3)[m.i], apres = codons(arn)[m.i];
      const changes = aas.map((a, i) => (a !== AA3[i] ? i : -1)).filter(i => i >= 0);
      const stopTot = aas.length < AA3.length;
      return { id: 'mutation_' + (n + 1), label: m.nom, delay: 700 + n * 700, svgContent: ligne3(y, m.nom, m.type, avant, apres + (CODE[apres] === 'Stop' ? ' (stop)' : ''), aas, m.nom === 'décalage' ? changes : changes, m.csq, m.coul, stopTot) };
    }),
    { id: 'piege', label: 'Le piège', delay: 3600, svgContent: `
      ${txt(30, 528, '⚠ comparer codon par codon : une substitution ne change pas toujours l’acide aminé (code redondant)', PIEGE, 18)}` },
  ],
  annotations: [
    { id: 'silencieuse', x: 20, y: 206, width: 920, height: 60, label: 'Silencieuse', description: 'Le codon change mais code le même acide aminé (code redondant) : même protéine.', color: RESULTAT },
    { id: 'faux_sens', x: 20, y: 280, width: 920, height: 60, label: 'Faux-sens', description: 'Un acide aminé est remplacé par un autre.', color: TITRE },
    { id: 'non_sens', x: 20, y: 354, width: 920, height: 60, label: 'Non-sens', description: 'Un codon devient un codon stop : protéine raccourcie, non fonctionnelle.', color: PIEGE },
    { id: 'decalage', x: 20, y: 428, width: 920, height: 60, label: 'Décalage', description: 'Délétion ou insertion d’un nucléotide : le cadre de lecture se décale, tous les acides aminés suivants changent.', color: PIEGE },
  ],
  highlights: [],
};

// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 4. La traduction légendée : l’élongation (C6)
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
const ARN4 = 'AUGGCAUUCGGACGUUAA';
const COD4 = codons(ARN4), AA4 = traduire(ARN4);        // Met Ala Phe Gly Arg
const P4 = 'svt_ch4_traduction_legendee';
const X4 = 150, PAS4 = 36, Y4 = 352;
const cc4 = (j: number) => X4 + (3 * j + 1.5) * PAS4;
const ANTI = (c: string) => c.split('').map(b => ({ A: 'U', U: 'A', C: 'G', G: 'C' } as Record<string, string>)[b]).join('');
/** ARNt simplifié du programme : tige qui porte l’acide aminé, base large qui porte l’anticodon (pas de trèfle). */
function arnt(p: string, cx: number, yb: number, anticodon: string): string {
  const w = 3 * PAS4 - 4, h = 64, yt = yb - h - 34, ye = yb - h;
  let s = `<path d="M ${cx - 7} ${yt} L ${cx + 7} ${yt} L ${cx + 7} ${ye - 6} C ${cx + 7} ${ye + 6}, ${cx + w / 2} ${ye}, ${cx + w / 2} ${ye + 16} L ${cx + w / 2} ${yb - 24} Q ${cx + w / 2} ${yb - 18} ${cx + w / 2 - 6} ${yb - 18} L ${cx - w / 2 + 6} ${yb - 18} Q ${cx - w / 2} ${yb - 18} ${cx - w / 2} ${yb - 24} L ${cx - w / 2} ${ye + 16} C ${cx - w / 2} ${ye}, ${cx - 7} ${ye + 6}, ${cx - 7} ${ye - 6} Z" fill="url(#${p}-arnt)" stroke="rgba(30,70,8,.9)" stroke-width="1.4" filter="url(#${p}-ombre)"/>`;
  anticodon.split('').forEach((L, i) => {
    const x = cx + (i - 1) * PAS4;
    s += `<rect x="${x - 10}" y="${yb - 20}" width="20" height="22" rx="3" fill="${BASE[L]}" stroke="rgba(0,0,0,.35)"/>`;
    s += `<text x="${x}" y="${yb - 3}" text-anchor="middle" font-size="16" font-weight="700" font-family="${SANS}" fill="${ENCRE[L]}">${L}</text>`;
  });
  return s;
}
export const SVT_CH4_TRADUCTION_LEGENDEE: ScientificSchema = {
  id: 'svt_ch4_traduction_legendee',
  title: 'La traduction au niveau du ribosome (élongation) : schéma légendé',
  subject: 'svt',
  keywords: ['traduction', 'ribosome', 'ARNt', 'anticodon', 'codon', 'élongation', 'liaison peptidique', 'petite sous-unité', 'grande sous-unité', 'chaîne polypeptidique', 'schéma à légender', 'ترجمة'],
  metadata: {
    courseId: COURS, chapter: CHAPITRE, lesson: 'La traduction', visualStyle: 'pencil', resourceRole: 'teacher_sketch',
    learningObjectives: ['Légender le schéma de la traduction : ribosome, ARNm, ARNt, codon, anticodon, acide aminé, liaison peptidique'],
    llmIntents: ['légender le schéma de la traduction', 'rôle de l’ARNt et de l’anticodon', 'ce qui se passe pendant l’élongation', 'reconnaître l’élongation sur un schéma'],
    drawingSteps: ['Tracer l’ARNm', 'Poser le ribosome (deux sous-unités)', 'Placer les deux ARNt sur leurs codons', 'Dessiner la chaîne et la liaison peptidique', 'Légender'],
    paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
  },
  category: 'structure',
  viewBox: '0 0 960 540',
  layers: [
    { id: 'arnm', label: 'L’ARNm', delay: 0, svgContent: `${defs(P4, AA4)}
      ${txt(480, 38, 'La traduction : l’élongation', TITRE, 30, 'middle')}
      ${brin(P4, X4, Y4, PAS4, ARN4, 'arn', -1)}
      ${txt(X4 - 30, Y4 + 7, '5’', INK, 19)}${txt(X4 + ARN4.length * PAS4 + 8, Y4 + 7, '3’', INK, 19)}` },
    { id: 'ribosome', label: 'Le ribosome', delay: 600, svgContent: `
      <ellipse cx="${X4 + 9 * PAS4}" cy="${Y4 - 112}" rx="150" ry="80" fill="url(#${P4}-ribo)" opacity=".82" filter="url(#${P4}-ombre)" stroke="rgba(15,80,75,.8)" stroke-width="1.4"/>
      <ellipse cx="${X4 + 9 * PAS4}" cy="${Y4 + 30}" rx="140" ry="30" fill="url(#${P4}-ribo)" opacity=".9" filter="url(#${P4}-ombre)" stroke="rgba(15,80,75,.8)" stroke-width="1.4"/>` },
    { id: 'arnt', label: 'Les ARNt', delay: 1200, svgContent: `
      ${arnt(P4, cc4(2), Y4 - 30, ANTI(COD4[2]))}
      ${arnt(P4, cc4(3), Y4 - 30, ANTI(COD4[3]))}
      ${perle(P4, cc4(3), Y4 - 152, 22, AA4[3])}
      ${rangee(P4, cc4(2), Y4 - 152, 0, 22, [AA4[2]])}
      <line x1="${cc4(2) - 18}" y1="${Y4 - 166}" x2="${cc4(2) - 70}" y2="${Y4 - 196}" stroke="rgba(226,232,240,.85)" stroke-width="3"/>
      <line x1="${cc4(2) - 70}" y1="${Y4 - 196}" x2="${cc4(2) - 128}" y2="${Y4 - 214}" stroke="rgba(226,232,240,.85)" stroke-width="3"/>
      ${perle(P4, cc4(2) - 70, Y4 - 196, 22, AA4[1])}
      ${perle(P4, cc4(2) - 128, Y4 - 214, 22, AA4[0])}
      <path d="M ${cc4(2) + 24} ${Y4 - 152} L ${cc4(3) - 24} ${Y4 - 152}" stroke="${TITRE}" stroke-width="3" stroke-dasharray="5 4"/>` },
    { id: 'legendes', label: 'Légendes', delay: 1900, svgContent: `
      ${txt(40, 120, 'chaîne polypeptidique', RESULTAT, 20)}<line x1="150" y1="128" x2="${cc4(2) - 140}" y2="${Y4 - 214}" stroke="${MUTED}" stroke-width="1.4"/>
      ${txt(40, 228, 'ARNt', INK, 20)}<line x1="90" y1="222" x2="${cc4(2) - 50}" y2="${Y4 - 70}" stroke="${MUTED}" stroke-width="1.4"/>
      ${txt(40, 300, 'anticodon', INK, 20)}<line x1="140" y1="296" x2="${cc4(2) - 56}" y2="${Y4 - 40}" stroke="${MUTED}" stroke-width="1.4"/>
      ${txt(40, 420, 'codon', INK, 20)}<line x1="100" y1="414" x2="${cc4(2) - 40}" y2="${Y4 - 14}" stroke="${MUTED}" stroke-width="1.4"/>
      ${txt(40, 470, 'petite sous-unité', CYAN, 20)}<line x1="200" y1="464" x2="${X4 + 9 * PAS4 - 120}" y2="${Y4 + 40}" stroke="${MUTED}" stroke-width="1.4"/>
      ${txt(720, 94, 'acide aminé (' + AA4[3] + ')', INK, 20)}<line x1="718" y1="90" x2="${cc4(3) + 22}" y2="${Y4 - 160}" stroke="${MUTED}" stroke-width="1.4"/>
      ${txt(720, 140, 'liaison peptidique', TITRE, 20)}<line x1="718" y1="136" x2="${(cc4(2) + cc4(3)) / 2}" y2="${Y4 - 156}" stroke="${MUTED}" stroke-width="1.4"/>
      ${txt(720, 200, 'grande sous-unité', CYAN, 20)}<line x1="718" y1="196" x2="${X4 + 9 * PAS4 + 130}" y2="${Y4 - 140}" stroke="${MUTED}" stroke-width="1.4"/>
      ${txt(X4 + ARN4.length * PAS4 + 8, Y4 - 22, 'ARNm', '#fb923c', 21)}` },
    { id: 'sens', label: 'Le sens', delay: 2500, svgContent: `
      <line x1="${X4 + 6 * PAS4}" y1="${Y4 + 92}" x2="${X4 + 13 * PAS4}" y2="${Y4 + 92}" stroke="${TITRE}" stroke-width="2.6" marker-end="url(#${P4}-flj)"/>
      ${txt(X4 + 9.5 * PAS4, Y4 + 124, 'le ribosome avance codon par codon, de 5’ vers 3’', TITRE, 20, 'middle')}
      ${txt(480, Y4 + 162, 'un nouvel acide aminé se lie à la chaîne à chaque codon lu', RESULTAT, 20, 'middle')}` },
  ],
  annotations: [
    { id: 'ribosome', x: X4 + 9 * PAS4 - 150, y: Y4 - 192, width: 300, height: 254, label: 'Ribosome', description: 'Deux sous-unités ; il lit l’ARNm codon par codon de 5’ vers 3’.', color: CYAN },
    { id: 'arnt', x: cc4(2) - 60, y: Y4 - 130, width: 2 * 3 * PAS4 + 20, height: 100, label: 'ARNt', description: 'Porte un acide aminé ; son anticodon s’apparie au codon de l’ARNm (complémentarité).', color: '#84cc16' },
    { id: 'liaison', x: cc4(2), y: Y4 - 170, width: 3 * PAS4, height: 36, label: 'Liaison peptidique', description: 'Relie l’acide aminé apporté à la chaîne en cours.', color: TITRE },
  ],
  highlights: [{ id: 'codon_anticodon', cx: cc4(2.5), cy: Y4 - 20, radius: 90, label: 'Codon – anticodon' }],
};

// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 5. Transcription et traduction comparées (C4, C6)
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
const P5 = 'svt_ch4_transcription_traduction_comparees';
const LIGNES5: [string, string[], string[]][] = [
  ['lieu', ['noyau'], ['cytoplasme']],
  ['ce qui est lu', ['le brin transcrit de l’ADN', '(lu de 3’ vers 5’)'], ['l’ARNm, codon par codon', '(de 5’ vers 3’)']],
  ['acteurs', ['ARN polymérase,', 'nucléotides libres A, U, C, G'], ['ribosomes, ARNt,', 'acides aminés'], ],
  ['appariement', ['A–U, T–A, C–G, G–C'], ['codon – anticodon']],
  ['produit', ['l’ARNm'], ['une chaîne d’acides aminés', '(la protéine)']],
];
const C5 = [30, 250, 600, 940], H5 = 72, Y5 = 92;
export const SVT_CH4_TRANSCRIPTION_TRADUCTION_COMPAREES: ScientificSchema = {
  id: 'svt_ch4_transcription_traduction_comparees',
  title: 'Transcription et traduction comparées : lieu, matrice, acteurs, produit',
  subject: 'svt',
  keywords: ['transcription', 'traduction', 'différence transcription traduction', 'noyau', 'cytoplasme', 'ARN polymérase', 'ribosome', 'ARNt', 'ARNm', 'synthèse des protéines'],
  metadata: {
    courseId: COURS, chapter: CHAPITRE, lesson: 'Le schéma de la synthèse des protéines', visualStyle: 'pencil', resourceRole: 'teacher_sketch',
    learningObjectives: ['Distinguer transcription et traduction (lieu, matrice lue, acteurs, appariement, produit)'],
    llmIntents: ['différence entre transcription et traduction', 'l’élève confond transcription et traduction', 'tableau comparatif de la synthèse des protéines'],
    drawingSteps: ['Tracer le tableau', 'Remplir ligne par ligne'],
    paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
  },
  category: 'comparison',
  viewBox: '0 0 960 540',
  layers: [
    { id: 'tableau', label: 'Le tableau', delay: 0, svgContent: `${defs(P5)}
      ${txt(480, 38, 'Transcription ou traduction ?', TITRE, 30, 'middle')}
      <rect x="${C5[0]}" y="${Y5 - 36}" width="${C5[3] - C5[0]}" height="${36 + LIGNES5.length * H5}" rx="10" fill="none" stroke="${INK}" stroke-width="2"/>
      ${[1, 2].map(i => `<line x1="${C5[i]}" y1="${Y5 - 36}" x2="${C5[i]}" y2="${Y5 + LIGNES5.length * H5}" stroke="${INK}" stroke-width="1.6"/>`).join('')}
      ${LIGNES5.map((_, i) => `<line x1="${C5[0]}" y1="${Y5 + i * H5}" x2="${C5[3]}" y2="${Y5 + i * H5}" stroke="${MUTED}" stroke-width="1.2"/>`).join('')}
      ${txt((C5[1] + C5[2]) / 2, Y5 - 10, 'transcription', RESULTAT, 23, 'middle')}
      ${txt((C5[2] + C5[3]) / 2, Y5 - 10, 'traduction', '#fb923c', 23, 'middle')}
      ${LIGNES5.map(([n], i) => txt(C5[0] + 14, Y5 + i * H5 + 43, n, TITRE, 21)).join('')}` },
    ...LIGNES5.map(([n, a, b], i) => ({
      id: 'ligne_' + (i + 1), label: n, delay: 500 + i * 450, svgContent:
        [a, b].map((col, k) => col.map((s, l) => txt((C5[1 + k] + C5[2 + k]) / 2, Y5 + i * H5 + (col.length === 1 ? 43 : 30 + l * 28), s, INK, 20, 'middle')).join('')).join(''),
    })),
    { id: 'bilan', label: 'Le bilan', delay: 3000, svgContent: `
      ${txt(480, Y5 + LIGNES5.length * H5 + 46, 'gène (ADN)  →  transcription  →  ARNm  →  traduction  →  protéine', RESULTAT, 23, 'middle')}
      ${txt(480, Y5 + LIGNES5.length * H5 + 82, '⚠ l’ADN ne sort jamais du noyau : c’est l’ARNm qui sort par les pores nucléaires', PIEGE, 19, 'middle')}` },
  ],
  annotations: [
    { id: 'transcription', x: C5[1], y: Y5 - 36, width: C5[2] - C5[1], height: 36 + LIGNES5.length * H5, label: 'Transcription', description: 'Dans le noyau : l’ARN polymérase copie le brin transcrit en ARNm.', color: RESULTAT },
    { id: 'traduction', x: C5[2], y: Y5 - 36, width: C5[3] - C5[2], height: 36 + LIGNES5.length * H5, label: 'Traduction', description: 'Dans le cytoplasme : les ribosomes lisent l’ARNm et assemblent les acides aminés apportés par les ARNt.', color: '#fb923c' },
  ],
  highlights: [],
};

// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 6. La chaîne de l’origine génétique (C8, C2) — exemple de la drépanocytose
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
const BT6 = 'CACGTGGACTGAGGACTCCTC', BT6M = sub(BT6, 16, 'A');
const arnDuTranscrit = (bt: string) => bt.split('').map(b => ({ A: 'U', T: 'A', C: 'G', G: 'C' } as Record<string, string>)[b]).join('');
const C6A = codons(arnDuTranscrit(BT6))[5], C6M = codons(arnDuTranscrit(BT6M))[5];
const P6 = 'svt_ch4_chaine_origine_genetique';
const R6: [string, string, string][] = [
  ['gène', 'mutation : un nucléotide change', `triplet 6 : ${BT6.slice(15, 18)} → ${BT6M.slice(15, 18)} (substitution)`],
  ['ARNm', 'le codon change', `codon 6 : ${C6A} → ${C6M}`],
  ['protéine', 'un acide aminé change', `${CODE[C6A]} → ${CODE[C6M]} : hémoglobine S anormale`],
  ['cellule', 'la cellule change', 'hématies en faucille'],
  ['organisme', 'le caractère change', 'anémie, crises : drépanocytose'],
];
const Y6 = 70, H6 = 76;
export const SVT_CH4_CHAINE_ORIGINE_GENETIQUE: ScientificSchema = {
  id: 'svt_ch4_chaine_origine_genetique',
  title: 'L’origine génétique d’une maladie : de la mutation au caractère (drépanocytose)',
  subject: 'svt',
  keywords: ['origine génétique', 'relation gène protéine caractère', 'mutation', 'drépanocytose', 'hémoglobine S', 'phénotype', 'échelle moléculaire', 'échelle cellulaire', 'rédiger', 'barème'],
  metadata: {
    courseId: COURS, chapter: CHAPITRE, lesson: 'Rédiger comme le barème', visualStyle: 'pencil', resourceRole: 'teacher_sketch',
    learningObjectives: ['Expliquer l’origine génétique d’une maladie : mutation → codon → acide aminé → protéine → caractère', 'Relier caractère et protéine aux trois échelles'],
    llmIntents: ['rédiger l’origine génétique d’une maladie', 'relation gène protéine caractère', 'expliquer la drépanocytose du gène au malade', 'les trois échelles du phénotype'],
    drawingSteps: ['Écrire les cinq étages', 'Remplir l’exemple de la drépanocytose', 'Accolades des échelles', 'Écrire la phrase type'],
    paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
  },
  category: 'process',
  viewBox: '0 0 960 540',
  layers: [
    { id: 'etages', label: 'Les étages', delay: 0, svgContent: `${defs(P6)}
      ${txt(480, 36, 'Du gène au caractère : l’origine génétique', TITRE, 30, 'middle')}
      ${R6.map(([n, g], i) => `<rect x="30" y="${Y6 + i * H6}" width="320" height="56" rx="10" fill="rgba(226,232,240,.05)" stroke="${INK}" stroke-width="2"/>
        ${txt(46, Y6 + i * H6 + 24, n, TITRE, 21)}${txt(46, Y6 + i * H6 + 48, g, INK, 18)}
        ${i < R6.length - 1 ? `<line x1="190" y1="${Y6 + i * H6 + 58}" x2="190" y2="${Y6 + (i + 1) * H6 - 3}" stroke="${TITRE}" stroke-width="2.4" marker-end="url(#${P6}-flj)"/>` : ''}`).join('')}` },
    { id: 'exemple', label: 'La drépanocytose', delay: 800, svgContent: `
      ${txt(380, Y6 - 8, 'exemple : la drépanocytose', CYAN, 19)}
      ${R6.map(([, , e], i) => `<line x1="356" y1="${Y6 + i * H6 + 28}" x2="378" y2="${Y6 + i * H6 + 28}" stroke="${MUTED}" stroke-width="1.6"/>${txt(386, Y6 + i * H6 + 35, e, i === 4 ? PIEGE : INK, 20)}`).join('')}
      <ellipse cx="660" cy="${Y6 + 3 * H6 + 28}" rx="20" ry="20" fill="url(#${P6}-hem)" filter="url(#${P6}-ombre)"/>
      <path d="M 690 ${Y6 + 3 * H6 + 32} Q 715 ${Y6 + 3 * H6 + 6} 740 ${Y6 + 3 * H6 + 32} Q 715 ${Y6 + 3 * H6 + 20} 690 ${Y6 + 3 * H6 + 32} Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="1.2" filter="url(#${P6}-ombre)"/>` },
    { id: 'echelles', label: 'Les échelles', delay: 1600, svgContent: `
      ${txt(800, Y6 - 8, 'échelles', BAC_PENCIL.reference, 19)}
      ${[[0, 3, 'moléculaire'], [3, 4, 'cellulaire'], [4, 5, 'organisme']].map(([a, b, n]) => {
        const y1 = Y6 + (a as number) * H6 + 4, y2 = Y6 + (b as number) * H6 - 24;
        return `<path d="M 772 ${y1} Q 784 ${y1} 784 ${y1 + 10} L 784 ${(y1 + y2) / 2 - 6} L 794 ${(y1 + y2) / 2} L 784 ${(y1 + y2) / 2 + 6} L 784 ${y2 - 10} Q 784 ${y2} 772 ${y2}" fill="none" stroke="${BAC_PENCIL.reference}" stroke-width="2"/>${txt(802, (y1 + y2) / 2 + 6, n as string, BAC_PENCIL.reference, 18)}`;
      }).join('')}` },
    { id: 'phrase', label: 'La phrase type', delay: 2400, svgContent: `
      <rect x="30" y="448" width="900" height="84" rx="10" fill="rgba(134,239,172,.07)" stroke="${RESULTAT}" stroke-width="2"/>
      ${txt(46, 478, 'mutation (type, position) → codon modifié → acide aminé modifié', RESULTAT, 21)}
      ${txt(46, 512, '→ protéine non fonctionnelle → phénotype modifié (cellule, organisme)', RESULTAT, 21)}` },
  ],
  annotations: [
    { id: 'moleculaire', x: 30, y: Y6, width: 740, height: 3 * H6 - 18, label: 'Échelle moléculaire', description: 'Gène, ARNm et protéine : la séquence des nucléotides détermine la séquence des acides aminés.', color: BAC_PENCIL.reference },
    { id: 'phrase', x: 30, y: 448, width: 900, height: 84, label: 'Phrase du barème', description: 'L’enchaînement attendu pour expliquer l’origine génétique d’une maladie.', color: RESULTAT },
  ],
  highlights: [],
};

// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 7. Lire les expériences de marquage (C3)
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════
const P7 = 'svt_ch4_lire_marquage';
/** Grains d’autoradiographie, positions fixes (pseudo-aléatoires) dans le noyau ou dans le cytoplasme. */
function grains(cx: number, cy: number, ou: 'noyau' | 'cytoplasme', n: number, graine: number): string {
  let s = '', g = graine;
  const r = () => { g = (g * 1103515245 + 12345) % 2147483648; return g / 2147483648; };
  let k = 0, essais = 0;
  while (k < n && essais < 2000) {
    essais++;
    const a = r() * Math.PI * 2, d = Math.sqrt(r());
    const x = cx + Math.cos(a) * d * 128, y = cy + Math.sin(a) * d * 70;
    const enCellule = ((x - cx) / 124) ** 2 + ((y - cy) / 66) ** 2 < 1, enNoyau = ((x - cx) / 44) ** 2 + ((y - cy) / 38) ** 2 < 1;
    if (!enCellule || (ou === 'noyau') !== enNoyau || (ou === 'cytoplasme' && ((x - cx) / 50) ** 2 + ((y - cy) / 44) ** 2 < 1)) continue;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.8" fill="#111"/>`; k++;
  }
  return s;
}
const cellule7 = (cx: number, cy: number) => `<ellipse cx="${cx}" cy="${cy}" rx="130" ry="72" fill="url(#${P7}-cell)" filter="url(#${P7}-ombre)" stroke="#be185d" stroke-width="1.6"/>
  <ellipse cx="${cx}" cy="${cy}" rx="46" ry="40" fill="url(#${P7}-noyau)" stroke="#6d28d9" stroke-width="1.6"/>`;
const XC7 = [200, 500], YC7 = [184, 390];
export const SVT_CH4_LIRE_MARQUAGE: ScientificSchema = {
  id: 'svt_ch4_lire_marquage',
  title: 'Lire les expériences de marquage : uracile radioactif et acides aminés radioactifs',
  subject: 'svt',
  keywords: ['marquage', 'uracile radioactif', 'acides aminés radioactifs', 'autoradiographie', 'ARN', 'ARNm', 'noyau', 'cytoplasme', 'lieu de synthèse des protéines', 'intermédiaire'],
  metadata: {
    courseId: COURS, chapter: CHAPITRE, lesson: 'L’ARN, intermédiaire entre l’ADN et la protéine', visualStyle: 'pencil', resourceRole: 'teacher_sketch',
    learningObjectives: ['Exploiter des expériences de marquage pour localiser la synthèse de l’ARN (noyau) et celle des protéines (cytoplasme)'],
    llmIntents: ['interpréter une autoradiographie', 'pourquoi l’uracile radioactif marque d’abord le noyau', 'où se fait la synthèse des protéines', 'justifier un intermédiaire entre ADN et protéine'],
    drawingSteps: ['Deux cellules par ligne : temps court et temps long', 'Placer les grains', 'Conclure ligne par ligne'],
    paletteId: 'bac-pencil-v1', auditStatus: 'curriculum_reviewed',
  },
  category: 'comparison',
  viewBox: '0 0 960 540',
  layers: [
    { id: 'cellules', label: 'Les cellules', delay: 0, svgContent: `${defs(P7)}
      ${txt(480, 36, 'Lire une autoradiographie', TITRE, 30, 'middle')}
      ${txt(XC7[0], 92, 'peu après (5 min)', MUTED, 20, 'middle')}${txt(XC7[1], 92, 'plus tard (30 min)', MUTED, 20, 'middle')}
      ${YC7.map(y => XC7.map(x => cellule7(x, y)).join('')).join('')}` },
    { id: 'uracile', label: 'Uracile radioactif', delay: 700, svgContent: `
      ${txt(690, YC7[0] - 54, 'uracile radioactif', CYAN, 21)}
      ${grains(XC7[0], YC7[0], 'noyau', 26, 7)}
      ${grains(XC7[1], YC7[0], 'noyau', 6, 11)}${grains(XC7[1], YC7[0], 'cytoplasme', 30, 13)}
      ${txt(690, YC7[0] - 26, 'l’ARN est fabriqué', INK, 19)}${txt(690, YC7[0] + 2, 'dans le noyau,', INK, 19)}${txt(690, YC7[0] + 30, 'puis il passe dans', INK, 19)}${txt(690, YC7[0] + 58, 'le cytoplasme', INK, 19)}` },
    { id: 'acides', label: 'Acides aminés radioactifs', delay: 1400, svgContent: `
      ${txt(690, YC7[1] - 54, 'acides aminés radioactifs', CYAN, 21)}
      ${grains(XC7[0], YC7[1], 'cytoplasme', 26, 17)}
      ${grains(XC7[1], YC7[1], 'cytoplasme', 36, 19)}
      ${txt(690, YC7[1] - 26, 'les protéines sont', INK, 19)}${txt(690, YC7[1] + 2, 'fabriquées dans le', INK, 19)}${txt(690, YC7[1] + 30, 'cytoplasme (ribosomes)', INK, 19)}` },
    { id: 'conclusion', label: 'Conclusion', delay: 2100, svgContent: `
      ${txt(480, 500, 'l’ARNm porte l’information du noyau (ADN) aux ribosomes du cytoplasme', RESULTAT, 21, 'middle')}
      ${txt(480, 530, '⚠ un grain noir = une molécule radioactive incorporée ; on compare noyau et cytoplasme', PIEGE, 18, 'middle')}` },
  ],
  annotations: [
    { id: 'uracile', x: 70, y: 86, width: 600, height: 160, label: 'Uracile radioactif', description: 'L’uracile n’entre que dans l’ARN : d’abord dans le noyau, puis dans le cytoplasme.', color: CYAN },
    { id: 'acides', x: 70, y: 296, width: 600, height: 160, label: 'Acides aminés radioactifs', description: 'Incorporés aux protéines dans le cytoplasme, au niveau des ribosomes.', color: CYAN },
  ],
  highlights: [],
};
