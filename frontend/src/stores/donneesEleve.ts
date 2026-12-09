/**
 * Ce que l'élève laisse dans le navigateur, et à qui cela appartient (10 décembre 2026).
 *
 * Avant, la déconnexion n'ôtait que le jeton : les réponses aux questions, la place dans chaque cours, les brouillons
 * d'examen… restaient dans le navigateur, sans nom. Sur un téléphone partagé, l'élève suivant retrouvait les
 * questions déjà faites par le précédent.
 *
 * Règle :
 *   - l'élève clique « Déconnexion » → tout ce qui est à lui est effacé de l'appareil ;
 *   - la séance expire toute seule → rien n'est effacé (un brouillon d'examen doit survivre à une coupure), mais
 *     l'appareil retient à qui sont ces données ;
 *   - un AUTRE élève se connecte → les données du précédent sont effacées avant qu'il n'entre.
 *
 * Les réglages de l'appareil (filtres, mode sombre, onglet du clavier) et les pages sans compte (liens libres, mode
 * classe) ne sont pas concernés.
 */
const PROPRIETAIRE = 'moalim:proprietaire';
/** Identifiant provisoire posé par la page de connexion quand le profil n'a pas pu être lu : ce n'est personne. */
const INCONNU = 'authenticated-student';

const PREFIXES = ['reponse:', 'course-player:', 'resume:', 'moalim:feuille:', 'exam_practice_autosave_v1_', 'exam_real_autosave_v1_'];
const CLES = ['moalim:exercices:progres', 'moalim.invitationsCahier', 'moalim_calendar_seen'];
const PREFIXES_SEANCE = ['exam_state_'];
const CLES_SEANCE = ['explain_context', 'explain_return_path'];

function vider(stock: Storage, prefixes: string[], cles: string[]) {
  const a_oter: string[] = [];
  for (let i = 0; i < stock.length; i++) {
    const k = stock.key(i);
    if (k && (cles.includes(k) || prefixes.some(p => k.startsWith(p)))) a_oter.push(k);
  }
  a_oter.forEach(k => stock.removeItem(k));
}

/** Efface de l'appareil tout ce qui appartient à l'élève. */
export function effacerDonneesEleve(): void {
  try {
    vider(localStorage, PREFIXES, CLES);
    vider(sessionStorage, PREFIXES_SEANCE, CLES_SEANCE);
    localStorage.removeItem(PROPRIETAIRE);
  } catch { /* navigation privée : rien n'est gardé de toute façon */ }
}

/**
 * À appeler quand on sait qui est connecté. Si l'appareil gardait les données d'un autre élève, elles sont effacées.
 * Un appareil qui ne sait pas encore à qui sont ses données (avant cette mise à jour) les attribue à l'élève présent.
 */
export function prendrePossession(idEleve: string | null | undefined): void {
  if (!idEleve || idEleve === INCONNU) return;
  try {
    const avant = localStorage.getItem(PROPRIETAIRE);
    if (avant && avant !== idEleve) effacerDonneesEleve();
    localStorage.setItem(PROPRIETAIRE, idEleve);
  } catch { /* navigation privée */ }
}
