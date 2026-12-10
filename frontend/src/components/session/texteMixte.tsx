import type { ReactNode } from 'react';

/**
 * Une phrase en arabe ou en darija qui contient une formule ou un mot français (10/12/2026).
 *
 * Dans un paragraphe écrit de droite à gauche, le navigateur range les morceaux « neutres » d'une formule (=, /, ×,
 * espaces) dans le sens de l'arabe : « C = i·t / u » s'affichait « C i·t / u = », « U/I × I·T/U » se retournait. Chaque
 * passage en lettres latines (formule, terme scientifique) est isolé et gardé de gauche à droite, comme on l'écrit au
 * tableau ; l'arabe autour reste de droite à gauche.
 */
const ARABE = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;
/** Un passage sans lettre arabe (ni saut de ligne). */
const PASSAGE = /[^؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿\n]+/g;
/** Ce qui doit être isolé : au moins une lettre latine ou grecque, ou un chiffre. */
const A_ISOLER = /[A-Za-z0-9À-ɏͰ-Ͽ]/;

export function texteMixte(texte: string): ReactNode {
  if (!ARABE.test(texte)) return texte;
  const morceaux: ReactNode[] = [];
  let fin = 0;
  for (const m of texte.matchAll(PASSAGE)) {
    const passage = m[0];
    const debut = m.index ?? 0;
    if (!A_ISOLER.test(passage)) continue;
    // la ponctuation et les espaces des bords restent à la phrase arabe : « R: » garde ses deux-points du bon côté
    const avant = passage.match(/^[\s.,:;!?)\]»]*/)?.[0].length ?? 0;
    const apres = passage.slice(avant).match(/[\s.,:;!?(\[«]*$/)?.[0].length ?? 0;
    const coeur = passage.slice(avant, passage.length - apres);
    if (!coeur) continue;
    if (debut + avant > fin) morceaux.push(texte.slice(fin, debut + avant));
    morceaux.push(<bdi key={debut} dir="ltr">{coeur}</bdi>);
    fin = debut + avant + coeur.length;
  }
  if (!morceaux.length) return texte;
  if (fin < texte.length) morceaux.push(texte.slice(fin));
  return morceaux;
}
