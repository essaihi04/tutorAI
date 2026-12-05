/** Internal board cue; DOM nodes never come from model-generated selectors. */
export const PROFESSOR_FOCUS = 'moalim:board-focus';
/**
 * Délai entre l'arrivée d'une commande de simulation et son exécution : le temps que le
 * professeur vole jusqu'au bouton et appuie dessus. La scène l'attend, l'avatar l'anime.
 */
export const PROFESSOR_REACH_MS = 850;
/** Ce que le tableau demande au professeur de viser. */
export interface ProfessorFocusDetail {
  /** Une ligne, une zone du tableau, ou un élément d'un schéma SVG (mitochondrie, légende…). */
  element: Element;
  /**
   * Il suit la plume tant que la ligne s'écrit, puis rend la main — sans garder le doigt sur la ligne finie
   * (05/12/2026 : le tableau écrit en silence pendant que la voix parle d'autre chose).
   */
  ecritureSeule?: boolean;
}
export function focusProfessor(element: Element | null, options: { ecritureSeule?: boolean } = {}) {
  const detail: ProfessorFocusDetail | null = element ? { element, ecritureSeule: !!options.ecritureSeule } : null;
  window.dispatchEvent(new CustomEvent(PROFESSOR_FOCUS, { detail }));
}
/** Durée pendant laquelle le professeur garde le doigt sur un repère de simulation qu'il explique. */
export const PROFESSOR_POINT_HOLD_MS = 5200;
/** Commandes de simulation qui montrent un repère au lieu d'appuyer sur un bouton. */
export const POINTING_COMMANDS = new Set(['highlight', 'point', 'montrer', 'show']);
