/**
 * Voir ce qu'on écrit (11 décembre 2026, user : « au moment de la saisie par le clavier, le champ de la réponse doit être
 * visible et l'élève voit ce qu'il écrit, sur téléphone et sur ordinateur, dans les deux sens »).
 */
type Champ = HTMLInputElement | HTMLTextAreaElement;

/** Un écran tactile (téléphone, tablette) : là, notre clavier ouvert remplace celui de l'appareil. */
export const estTactile = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

/** Le champ où l'on écrit revient à l'écran s'il est sorti par le haut ou par le bas, ou s'il est sous le clavier flottant
 *  posé en bas (téléphone debout) : c'est son premier parent qui défile, sinon la page. */
export function montrerLeChamp(champ: Champ | null) {
  if (!champ || typeof window === 'undefined') return;
  const r = champ.getBoundingClientRect();
  let bas = window.innerHeight;
  const panneau = document.querySelector<HTMLElement>('aside[aria-label="Clavier scientifique"]');
  if (panneau) { const p = panneau.getBoundingClientRect(); if (p.width > window.innerWidth * 0.8) bas = Math.min(bas, p.top); }
  // le bas du champ (là où l'on écrit) se cale juste au-dessus du clavier ; sorti par le haut, il redescend
  let delta = 0;
  if (r.bottom > bas - 8) delta = r.bottom - (bas - 8);
  else if (r.top < 8) delta = Math.max(r.top - 8, r.bottom - (bas - 8));
  if (Math.abs(delta) < 2) return;
  let e: HTMLElement | null = champ.parentElement;
  while (e) {
    const o = getComputedStyle(e).overflowY;
    if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 4) { e.scrollTop += delta; return; }
    e = e.parentElement;
  }
  window.scrollBy(0, delta);
}

/** Notre clavier ouvert sur un écran tactile : le champ ne fait plus monter le clavier du téléphone (`inputMode="none"`),
 *  qui couvrirait la moitié de l'écran ET notre clavier. « abc » referme le nôtre et rend celui du téléphone. */
export const modeDeSaisie = (clavierOuvert: boolean): 'none' | undefined => (clavierOuvert && estTactile() ? 'none' : undefined);

/** Quand le mode de saisie change alors que le champ a le curseur, le téléphone ne suit qu'après une nouvelle prise de
 *  curseur : on la refait. */
export function reprendreLeCurseur(champ: Champ | null) {
  if (!champ || document.activeElement !== champ) return;
  champ.blur();
  window.setTimeout(() => champ.focus({ preventScroll: true }), 60);
}
