/**
 * L'année du bac, à UN seul endroit (26 novembre 2026).
 *
 * Avant, « BAC 2026 », « 4 juin 2026 » et « J-28 » étaient écrits en dur dans la landing, le diagnostic, le plan
 * d'étude et l'inscription : à la rentrée, toute la vitrine parlait encore de l'examen passé. Chaque rentrée, on
 * change ces trois lignes et rien d'autre.
 *
 * DATE PROVISOIRE : au 26 novembre 2026, le ministère n'a pas encore publié le calendrier des examens 2027. Le
 * 1er juin 2027 est la date annoncée par la presse scolaire (session normale du 1er au 3 juin 2027), à confirmer
 * dès la note ministérielle (en général en janvier).
 */
export const BAC_YEAR = 2027;
export const ANNEE_SCOLAIRE = '2026-2027';
export const BAC_DATE = new Date('2027-06-01T08:00:00');
/** La date est-elle celle du calendrier officiel ? Tant que non, la page écrit « juin 2027 » sans le jour. */
export const BAC_DATE_OFFICIELLE = false;

/** Jours restants avant la première épreuve (0 une fois l'examen commencé). */
export const joursAvantBac = (maintenant = Date.now()) =>
  Math.max(0, Math.ceil((BAC_DATE.getTime() - maintenant) / 86_400_000));
/**
 * Début de l'année pour l'admin : le 1er juillet qui suit le bac précédent. Une demande d'inscription ou un compte
 * d'avant cette date appartient à la promotion passée (10 décembre 2026 : les 110 demandes de mai 2026 cachaient
 * les 38 demandes de la promotion 2027).
 */
export const DEBUT_ANNEE = new Date(`${BAC_YEAR - 1}-07-01T00:00:00`);
export const deCetteAnnee = (iso?: string | null) => !!iso && new Date(iso) >= DEBUT_ANNEE;
