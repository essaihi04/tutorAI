/**
 * La carte de réponse (QCM, vrai/faux) s'ouvre quand le tuteur POSE la question, pas avant (08/12/2026).
 *
 * L'utilisateur : « pour les questions de QCM dans le mode libre, ne pas afficher au départ, jusqu'à ce que le tuteur
 * la pose ». La carte arrive dès que la réponse du tuteur est écrite, alors que sa voix commence à peine l'explication
 * — la question est à la fin. L'élève lisait les choix pendant que le prof expliquait encore.
 *
 * La page retient donc la carte et l'ouvre au premier de ces moments :
 *   1. la phrase que la voix dit en ce moment (voixEnCours) est la question ;
 *   2. la voix a parlé, puis s'est tue (la question est toujours la dernière phrase) ;
 *   3. aucune voix n'a démarré au bout de quelques secondes (son coupé, voix en panne) : rien n'attend plus.
 */

/** Mots trop communs pour reconnaître une phrase. */
const MOTS_VIDES = new Set(('les des une dans est sont pour avec sur par qui que quoi aux elle ils lui cette ces '
  + 'son ses mais donc car pas plus moins tout fait faire quel quelle quels quelles est-ce comment pourquoi '
  + 'ديال هاد هادي هادا واش شنو اشنو علاش كيفاش فين واحد اللي على').split(' '));

/** @param {string} texte */
export function motsDe(texte) {
  return (texte || '')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ًͯ-ْ]/g, '')   // accents latins, voyelles arabes
    .split(/[^\p{L}\p{N}]+/u)
    .filter((m) => m.length >= 3 && !MOTS_VIDES.has(m));
}

/**
 * La voix est-elle en train de dire cette question ? La voix lit un texte un peu réécrit pour l'oral (nombres en
 * mots, formules dites) : on compare les mots, pas les lettres. La moitié des mots de la question suffit.
 * @param {string | null | undefined} phrase  ce que la voix dit en ce moment
 * @param {string | null | undefined} question  la question posée (dernière phrase de la réponse)
 */
export function laVoixPoseLaQuestion(phrase, question) {
  const q = [...new Set(motsDe(question || ''))];
  if (!q.length || !phrase) return false;
  const dits = new Set(motsDe(phrase));
  const communs = q.filter((m) => dits.has(m)).length;
  return q.length <= 2 ? communs >= 1 : communs >= 2 && communs / q.length >= 0.5;
}

/** Sans voix au bout de ce délai, la carte s'ouvre quand même. */
export const ATTENTE_SANS_VOIX_MS = 4000;
/** La voix doit rester muette ce temps (deux morceaux se suivent avec un blanc) avant d'être dite finie. */
export const SILENCE_FIN_MS = 1200;
/** Jamais plus longtemps que ça. */
export const ATTENTE_MAX_MS = 90000;

/**
 * Où en est l'attente ? Pur : la page l'appelle régulièrement avec l'état de la voix.
 * @param {{ recueA: number, aParle: boolean, silenceDepuis: number | null, question?: string }} attente
 * @param {{ maintenant: number, parle: boolean, phrase: string | null }} voix
 * @returns {{ montrer: boolean, raison?: string, attente: { recueA: number, aParle: boolean, silenceDepuis: number | null, question?: string } }}
 */
export function etape(attente, voix) {
  const suite = { ...attente };
  if (voix.parle) {
    suite.aParle = true;
    suite.silenceDepuis = null;
    if (laVoixPoseLaQuestion(voix.phrase, attente.question)) return { montrer: true, raison: 'question dite', attente: suite };
  } else if (suite.aParle) {
    suite.silenceDepuis = suite.silenceDepuis ?? voix.maintenant;
    if (voix.maintenant - suite.silenceDepuis >= SILENCE_FIN_MS) return { montrer: true, raison: 'voix finie', attente: suite };
  } else if (voix.maintenant - attente.recueA >= ATTENTE_SANS_VOIX_MS) {
    return { montrer: true, raison: 'sans voix', attente: suite };
  }
  if (voix.maintenant - attente.recueA >= ATTENTE_MAX_MS) return { montrer: true, raison: 'attente trop longue', attente: suite };
  return { montrer: false, attente: suite };
}
