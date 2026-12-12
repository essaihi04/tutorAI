import { inserer } from './clavierTouches';
import { montrerLeChamp } from './clavierVue';

/**
 * Écrire dans le champ de réponse depuis le clavier scientifique : insérer au curseur, déplacer le curseur, effacer.
 * (Sorti de `ClavierScientifique.tsx`, qui n'exporte plus que des composants.)
 */
type Champ = HTMLInputElement | HTMLTextAreaElement;

/** Insère au curseur du champ (ou autour de la sélection, pour un gabarit) et y replace le curseur, après le rendu. */
export function insererAuCurseur(champ: Champ | null, valeur: string, texte: string, poser: (v: string) => void) {
  const debut = champ?.selectionStart ?? valeur.length;
  const fin = champ?.selectionEnd ?? debut;
  const r = inserer(valeur, debut, fin, texte);
  poser(r.valeur);
  placerCurseur(champ, r.curseur);
}

function placerCurseur(champ: Champ | null, curseur: number) {
  requestAnimationFrame(() => {
    if (!champ) return;
    champ.focus({ preventScroll: true });
    try { champ.setSelectionRange(curseur, curseur); } catch { /* champ sans sélection */ }
    // (11/12/2026, user) l'élève voit ce qu'il écrit : le champ revient à l'écran, la ligne du curseur aussi
    montrerLeChamp(champ);
    if (champ instanceof HTMLTextAreaElement && curseur >= champ.value.length) champ.scrollTop = champ.scrollHeight;
  });
}

export type ActionClavier = 'gauche' | 'droite' | 'effacer';

/** ◀ ▶ ⌫ dans le champ : le curseur bouge d'un caractère, ou le caractère avant lui (la sélection) s'efface. */
export function agirDansLeChamp(champ: Champ | null, valeur: string, a: ActionClavier, poser: (v: string) => void) {
  if (!champ) return;
  const d = champ.selectionStart ?? valeur.length, f = champ.selectionEnd ?? d;
  if (a === 'effacer') {
    if (d !== f) { poser(valeur.slice(0, d) + valeur.slice(f)); placerCurseur(champ, d); return; }
    if (d === 0) return;
    // une flèche de vecteur (⃗) ou une barre (̄) part avec sa lettre
    const k = /[\u0300-\u036f\u20d0-\u20ff]/.test(valeur[d - 1]) && d > 1 ? 2 : 1;
    poser(valeur.slice(0, d - k) + valeur.slice(d)); placerCurseur(champ, d - k); return;
  }
  placerCurseur(champ, Math.max(0, Math.min(valeur.length, (a === 'gauche' ? Math.min(d, f) - 1 : Math.max(d, f) + 1))));
}
