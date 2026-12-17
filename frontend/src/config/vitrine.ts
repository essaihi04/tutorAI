/**
 * Ce que la vitrine montre aux élèves (27 novembre 2026).
 *
 * Demande de l'utilisateur : « l'orientation et le prix, veuillez les masquer ». Rien n'est supprimé : le code de
 * la page Orientation, du pack et du code promo reste en place ; pour les remettre, passer le drapeau à `true`.
 */

/** La page /orientation (seuils des concours, conseiller IA) et les liens qui y mènent. */
export const AFFICHER_ORIENTATION = false;

/** Les prix, packs payants et codes promo (inscription, accueil). */
export const AFFICHER_PRIX = false;

/**
 * Les témoignages de l'accueil (17 décembre 2026). Masqués : ceux du code sont des exemples écrits avant l'ouverture,
 * pas de vrais élèves. À remettre avec de vrais avis, donnés avec l'accord de l'élève ou du parent.
 */
export const AFFICHER_TEMOIGNAGES = false;
