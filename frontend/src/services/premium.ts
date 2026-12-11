/**
 * Ce qui est réservé à la version Premium dans les cours ouverts par lien public (11/12/2026, demande de l'utilisateur :
 * « bloquer l'utilisation du micro dans les cours de lien public, et aussi les réponses de l'IA par voix ; indiquer avec
 * une icône d'erreur qu'il faut la version Premium, en couleur dorée, bien affichée »).
 *
 * Les pages publiques (cours des ondes, bac2pcf, tcf, tronc commun) appellent `reserverAuPremium()` au chargement :
 *  - les boutons 🎙️ du lecteur sont remplacés par l'étiquette dorée `BadgePremium` (question libre, réponse orale à une
 *    observation, saisie d'une réponse) ;
 *  - la voix générée à l'instant pour une réponse de l'IA n'est pas demandée : le texte reste écrit et une étiquette
 *    dorée « ⚠️ Voix de l'IA : version Premium » s'affiche en haut de l'écran quelques secondes.
 * Les pistes enregistrées du cours (diapositives, réactions préparées) restent jouées. Le serveur refuse de toute façon
 * /public/…/transcrire et /public/…/voix. Les élèves connectés gardent tout.
 */
let reserve = false;

export function reserverAuPremium(): void {
  reserve = true;
}

export function microAutorise(): boolean {
  return !reserve;
}

export function voixIAAutorisee(): boolean {
  return !reserve;
}

/** Couleurs de l'étiquette dorée, partagées avec le composant BadgePremium. */
export const DORE = {
  fond: 'linear-gradient(135deg, #fff1b8 0%, #f5c84c 38%, #d4a017 70%, #a87408 100%)',
  texte: '#3a2600',
  bord: '#ffe38a',
  ombre: '0 0 0 1px rgba(120,80,0,.35), 0 4px 14px rgba(212,160,23,.45)',
};

let minuterie: number | undefined;

/** Étiquette dorée en haut de l'écran : ce que l'élève vient de demander est réservé à la version Premium. */
export function signalerPremium(quoi: string): void {
  if (typeof document === 'undefined') return;
  let el = document.getElementById('moalim-premium-signal');
  if (!el) {
    el = document.createElement('div');
    el.id = 'moalim-premium-signal';
    el.setAttribute('role', 'status');
    Object.assign(el.style, {
      position: 'fixed', top: 'calc(10px + env(safe-area-inset-top, 0px))', left: '50%', transform: 'translateX(-50%)',
      zIndex: '2147483000', padding: '8px 16px', borderRadius: '999px', background: DORE.fond, color: DORE.texte,
      border: `1px solid ${DORE.bord}`, boxShadow: DORE.ombre, font: '700 15px/1.3 system-ui, sans-serif',
      whiteSpace: 'nowrap', pointerEvents: 'none', transition: 'opacity .3s', maxWidth: 'calc(100vw - 24px)',
      overflow: 'hidden', textOverflow: 'ellipsis',
    } as Partial<CSSStyleDeclaration>);
    document.body.appendChild(el);
  }
  el.textContent = `⚠️ ${quoi} : version Premium 👑`;
  el.style.opacity = '1';
  window.clearTimeout(minuterie);
  minuterie = window.setTimeout(() => { if (el) el.style.opacity = '0'; }, 6000);
}
