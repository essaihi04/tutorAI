/**
 * Le message d'une erreur du serveur, toujours sous forme de texte (10 décembre 2026).
 *
 * `err.response.data.detail` n'est pas toujours une phrase : quand une saisie est refusée (422), le serveur renvoie un
 * TABLEAU d'objets. Posé tel quel dans l'écran (`setError(detail)`), React ne sait pas l'afficher et toute la page
 * devenait blanche — à la connexion, à l'inscription, au diagnostic.
 */
export function messageErreur(err: unknown, defaut: string): string {
  const detail = (err as { response?: { data?: { detail?: unknown } } } | null)?.response?.data?.detail;
  if (typeof detail === 'string' && detail.trim()) return detail;
  if (Array.isArray(detail)) {
    const phrases = detail
      .map(d => (typeof d === 'string' ? d : typeof (d as { msg?: unknown })?.msg === 'string' ? (d as { msg: string }).msg : ''))
      .filter(Boolean);
    if (phrases.length) return `${defaut} (${phrases.slice(0, 2).join(' ; ')})`;
  }
  return defaut;
}
