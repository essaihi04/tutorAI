/**
 * La phrase que la voix du professeur dit EN CE MOMENT (05/12/2026).
 *
 * Dans la salle du mode libre, la voix est souvent celle du chat (le texte du LLM, lu par morceaux) pendant que le
 * tableau, muet, s'écrit à côté. Le doigt du tuteur visait alors la dernière ligne écrite (« Cycle de Krebs ») alors
 * que la voix parlait d'autre chose. La page publie ici le morceau en cours de lecture ; le tableau s'y abonne et
 * pose le doigt sur ce que cette phrase nomme (services/cibleDuDoigt.js).
 */
class VoixEnCours {
  constructor() {
    /** @type {string | null} */
    this.texte = null;
    /** @type {Set<(texte: string | null) => void>} */
    this.listeners = new Set();
  }

  /** @param {string | null | undefined} texte */
  publier(texte) {
    const valeur = typeof texte === 'string' && texte.trim() ? texte.trim() : null;
    if (valeur === this.texte) return;
    this.texte = valeur;
    this.listeners.forEach(listener => { try { listener(valeur); } catch { /* un abonné fautif n'arrête pas les autres */ } });
  }

  /** @param {(texte: string | null) => void} fn */
  subscribe(fn) {
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  }
}

export const voixEnCours = new VoixEnCours();
