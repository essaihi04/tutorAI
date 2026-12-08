/**
 * Où le doigt du tuteur se pose pendant qu'une phrase est dite (05/12/2026).
 *
 * Règle maison « nombre dit = nombre allumé, le doigt s'y pose » : le doigt va sur ce que la voix nomme à cet
 * instant — une ligne de craie, ou un élément du schéma (mitochondrie, glycolyse, CO₂…) — et sur rien d'autre.
 * Faute d'élément nommé, il ne vise rien (le tuteur garde sa colonne) : mieux vaut pas de doigt qu'un doigt faux.
 *
 * La phrase peut être en darija écrite en arabe : seuls les mots en lettres latines (les mots techniques, que
 * l'oral garde en français) et les nombres comptent.
 */

const INDICES = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
  '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };

/** Mots trop communs pour désigner quoi que ce soit. */
const MOTS_VIDES = new Set(('les des une dans est sont pour avec sur par qui que quoi aux elle elles ils lui leur '
  + 'cette ces son ses sous entre comme mais donc car pas plus moins tres tout tous toute toutes fait faire '
  + 'regarde regardez voici voila ici ainsi alors puis aussi bien encore deja chaque meme autre autres nous vous '
  + 'the and').split(' '));

/**
 * (07/12/2026, prod) Les nombres DITS : la voix dit « deux ATP », « quatre ATP », « two ATP », « جوج » ; le schéma
 * écrit « 2 ATP investis », « + 4 ATP formés ». Sans eux, « 2 ATP investis » et « 4 ATP formés » se valaient et le
 * doigt allait au mauvais. Ils deviennent des chiffres avant la comparaison (« un/une », articles, restent des mots).
 */
const NOMBRES_DITS = {
  deux: '2', trois: '3', quatre: '4', cinq: '5', six: '6', sept: '7', huit: '8', neuf: '9', dix: '10', douze: '12',
  vingt: '20', trente: '30', quarante: '40', cinquante: '50', soixante: '60',
  two: '2', three: '3', four: '4', five: '5',
  'عشرين': '20', 'تلاتين': '30', 'ثلاثين': '30', 'ربعين': '40', 'أربعين': '40', 'خمسين': '50', 'ستين': '60',
  'جوج': '2', 'زوج': '2', 'تلاتة': '3', 'ثلاثة': '3', 'ربعة': '4', 'أربعة': '4', 'خمسة': '5', 'ستة': '6', 'عشرة': '10',
};
const NOMBRES_DITS_RE = new RegExp(`(^|[^a-z\u0600-\u06FF])(${Object.keys(NOMBRES_DITS).join('|')})(?=$|[^a-z\u0600-\u06FF])`, 'giu');
const chiffrer = texte => String(texte || '').replace(NOMBRES_DITS_RE, (_, avant, mot) => `${avant}${NOMBRES_DITS[mot.toLowerCase()]}`);

/** Minuscules, sans accents, indices en chiffres. */
export function normaliser(texte) {
  return String(texte || '')
    .replace(/[₀-₉⁰¹²³⁴-⁹]/g, c => INDICES[c] || c)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

/** Racine grossière : « pyruvates » et « pyruvate », « mitochondries » et « mitochondrie » se rejoignent. */
// 06/12/2026 : « déshydrogénases » → « deshydrogenas » mais « déshydrogénase » restait entier : le pluriel d'un mot
// en -e ne retrouvait plus son singulier (membranes/membrane, matrices/matrice). On retire s/x, puis le e final.
const racine = mot => (mot.length > 4 ? mot.replace(/[sx]$/, '').replace(/e$/, '') : mot);

/** Les mots qui désignent : `forts` (racines de 3 lettres et plus) et `nombres`. */
export function motsCles(texte) {
  const forts = new Set();
  const nombres = new Set();
  for (const jeton of normaliser(chiffrer(texte)).match(/[a-z0-9]+/g) || []) {
    if (/^\d+$/.test(jeton)) { nombres.add(jeton); continue; }
    if (jeton.length < 3 || MOTS_VIDES.has(jeton)) continue;
    forts.add(racine(jeton));
  }
  return { forts, nombres };
}

/**
 * Le candidat que la phrase nomme le mieux, ou null.
 *
 * Score = mots forts communs (pesés par leur longueur, jusqu'à 8 lettres), + 0,5 par nombre commun (qui départage « 2 ATP » de « 32 ATP » mais ne suffit jamais
 * seul). À égalité : la plus haute `priorite` (le schéma passe avant la ligne qui le résume), puis le texte le plus
 * court (le plus précis).
 *
 * @param {string} phrase
 * @param {{ id: string, texte: string, priorite?: number }[]} candidats
 * @returns {string | null}
 */
export function choisirCible(phrase, candidats) {
  const dit = motsCles(phrase);
  // 08/12/2026 (banc, ADN) : « C عشرين pour cent، G عشرين pour cent » ne nommait rien (C et G sont trop courts)
  // alors que « Exemple : C = 20 %, alors G = 20 % » est au tableau. Un nombre d'au moins deux chiffres, dit et
  // écrit, désigne à lui seul ; « deux » ou « trois », partout, jamais.
  const precis = [...dit.nombres].filter(n => n.length >= 2);
  if (dit.forts.size === 0 && precis.length === 0) return null;
  let meilleur = null;
  for (const candidat of candidats || []) {
    if (!candidat || !candidat.texte) continue;
    const cle = motsCles(candidat.texte);
    // Un mot long et précis (« mitochondrie ») pèse plus qu'un sigle court (« ATP ») que dix éléments portent.
    let forts = 0;
    cle.forts.forEach(m => { if (dit.forts.has(m)) forts += Math.min(m.length, 8) / 8; });
    let score = forts;
    cle.nombres.forEach(n => { if (dit.nombres.has(n)) score += 0.5; });
    if (forts === 0 && !precis.some(n => cle.nombres.has(n))) continue;
    const priorite = candidat.priorite || 0;
    const longueur = candidat.texte.length;
    if (!meilleur
      || score > meilleur.score
      || (score === meilleur.score && priorite > meilleur.priorite)
      || (score === meilleur.score && priorite === meilleur.priorite && longueur < meilleur.longueur)) {
      meilleur = { id: candidat.id, score, priorite, longueur };
    }
  }
  return meilleur ? meilleur.id : null;
}

/**
 * La ligne de craie d'un intitulé de schéma : l'intitulé et seulement les mots-clés qui le suivent.
 * `cle` (écrite à la main dans le schéma) d'abord ; sinon le « Bilan : … » de la description s'il est court ;
 * sinon l'intitulé seul. La description entière reste dans la voix et dans la bulle du schéma.
 */
export function ligneDeCraie(intitule, description, cle) {
  const titre = String(intitule || '').trim();
  const resume = String(cle || '').trim();
  if (resume) return titre ? `${titre} → ${resume}` : resume;
  const bilan = /bilan\s*:\s*([^.;]+)/i.exec(String(description || ''));
  if (titre && bilan && bilan[1].trim().split(/\s+/).length <= 7) return `${titre} → ${bilan[1].trim()}`;
  return titre || String(description || '').trim().split(/\s+/).slice(0, 8).join(' ');
}
