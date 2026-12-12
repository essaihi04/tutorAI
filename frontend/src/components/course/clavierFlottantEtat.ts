import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import type { MatiereClavier } from './clavierTouches';

/**
 * L'état du clavier flottant (un petit magasin lu avec `useSyncExternalStore`), ses crochets et ses mesures.
 * (Sorti de `ClavierFlottant.tsx`, qui n'exporte plus que le composant.)
 */

type Champ = HTMLInputElement | HTMLTextAreaElement;

/** Où sont les suggestions de cette question (`slide_id` : la diapositive, le bloc ou la compétence). */
export interface CleSuggestions {
  deck_id?: string; slide_id?: string; cle?: string; enonce?: string;
  /** les suggestions préparées dans le cours, si elle en a */
  clavier?: { aides?: string[]; pieges?: string[] };
}

interface ChampActif {
  id: number;
  ref: RefObject<Champ | null>;
  lire: () => string;
  poser: (v: string) => void;
  suggestions?: CleSuggestions;
}

export interface Etat { ouvert: boolean; champ: ChampActif | null; matiere: MatiereClavier; hotes: number;
  /** le cours ou le chapitre du cadre : la famille de symboles de « ★ » */
  chapitre: string }

let etat: Etat = { ouvert: false, champ: null, matiere: '', hotes: 0, chapitre: '' };
const abonnes = new Set<() => void>();
export const changer = (e: Partial<Etat>) => { etat = { ...etat, ...e }; abonnes.forEach(f => f()); };
const champs = new Map<number, ChampActif>();

// Le texte du champ actif, pour l'écran du clavier : un magasin à part (une frappe ne redessine pas tout le lecteur).
let texteActif = '';
const abonnesTexte = new Set<() => void>();
const poserTexte = (t: string) => { if (t !== texteActif) { texteActif = t; abonnesTexte.forEach(f => f()); } };
/** Ce que l'élève a écrit dans le champ actif (suivi à chaque frappe). */
export function useTexteClavier(): string {
  return useSyncExternalStore(cb => { abonnesTexte.add(cb); return () => { abonnesTexte.delete(cb); }; }, () => texteActif, () => texteActif);
}
let compteur = 0;

export const clavier = {
  ouvrir: () => changer({ ouvert: true }),
  fermer: () => changer({ ouvert: false }),
  basculer: () => changer({ ouvert: !etat.ouvert }),
  matiere: (m: MatiereClavier, chapitre = '') => { if (m !== etat.matiere || chapitre !== etat.chapitre) changer({ matiere: m, chapitre }); },
  /** Un clavier flottant est-il monté (le lecteur de cours) ? Sinon les champs gardent leur clavier en dessous. */
  present: () => etat.hotes > 0,
};

export function useClavier(): Etat {
  return useSyncExternalStore(cb => { abonnes.add(cb); return () => { abonnes.delete(cb); }; }, () => etat, () => etat);
}

/**
 * Un champ où l'élève écrit se déclare au clavier : il devient le champ actif à son ouverture (et à chaque fois qu'il
 * est touché) ; `auto` : le clavier s'ouvre seul (question à réponse libre, « retrouver »). Rend `toucher`, à poser sur
 * `onFocus`.
 */
export function useChampClavier(ref: RefObject<Champ | null>, valeur: string, poser: (v: string) => void,
  { auto = false, actif = true, suggestions }: { auto?: boolean; actif?: boolean; suggestions?: CleSuggestions } = {}) {
  const id = useRef(0);
  if (!id.current) id.current = ++compteur;
  const v = useRef(valeur); v.current = valeur;
  const p = useRef(poser); p.current = poser;
  const cleSugg = suggestions ? `${suggestions.deck_id}|${suggestions.slide_id}|${suggestions.cle}|${suggestions.enonce}` : '';
  const sugg = useRef(suggestions); sugg.current = suggestions;
  const declarer = useCallback(() => {
    const c: ChampActif = { id: id.current, ref, lire: () => v.current, poser: x => p.current(x), suggestions: sugg.current };
    champs.set(c.id, c);
    if (etat.champ?.id !== c.id || etat.champ.suggestions !== c.suggestions) changer({ champ: c });
    poserTexte(v.current);
  }, [ref]);
  useEffect(() => { if (etat.champ?.id === id.current) poserTexte(valeur); }, [valeur]);
  useEffect(() => {
    if (!actif) return;
    declarer();
    if (auto) clavier.ouvrir();
    const moi = id.current;
    return () => {
      champs.delete(moi);
      if (etat.champ?.id === moi) {
        // le champ précédent encore à l'écran redevient actif ; plus aucun : le clavier se ferme
        const reste = [...champs.values()].pop() || null;
        changer({ champ: reste, ouvert: reste ? etat.ouvert : false });
      }
    };
  }, [actif, auto, declarer, cleSugg]);
  return declarer;
}

/** L'état courant, hors rendu (dans un gestionnaire d'événement). */
export const etatClavier = (): Etat => etat;

/** Sur téléphone, le clavier se pose en bas, sur toute la largeur, sur cette hauteur (vh) : le tableau remonte d'autant.
 *  (11/12/2026 : 50, avec le pavé des chiffres ; le clavier du téléphone ne s'ouvre plus en même temps.) */
export const HAUTEUR_TELEPHONE_VH = 50;
/** La hauteur que le clavier ouvert prend en bas sur téléphone (px), 0 ailleurs. */
export function hauteurClavierTelephone(ouvert: boolean): number {
  if (!ouvert || typeof window === 'undefined' || window.innerWidth >= 640) return 0;
  return Math.round(window.innerHeight * HAUTEUR_TELEPHONE_VH / 100);
}

/** La place que le clavier ouvert prend à droite (px) : le tableau des questions se resserre d'autant. */
export function largeurClavier(ouvert: boolean): number {
  if (!ouvert || typeof window === 'undefined' || window.innerWidth < 640) return 0;
  const court = window.matchMedia('(max-height: 520px) and (orientation: landscape)').matches;
  return (court ? Math.min(372, window.innerWidth * 0.515) : Math.min(440, window.innerWidth * 0.38)) + 16;
}

/** Téléphone en paysage (la hauteur manque) : même règle que la variante `court:` de Tailwind. */
export function useEcranCourt(): boolean {
  const requete = '(max-height: 520px) and (orientation: landscape)';
  const [court, setCourt] = useState(() => typeof window !== 'undefined' && window.matchMedia(requete).matches);
  useEffect(() => {
    const mq = window.matchMedia(requete);
    const suivre = () => setCourt(mq.matches);
    mq.addEventListener('change', suivre);
    return () => mq.removeEventListener('change', suivre);
  }, []);
  return court;
}
