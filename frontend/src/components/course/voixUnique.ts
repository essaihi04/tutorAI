/**
 * Une seule voix à la fois (règle utilisateur, 14 novembre 2026 — « j'ai cliqué sur la question, l'audio de
 * l'explication reste et s'ajoute à l'audio de la question ») : la voix entendue est toujours celle de l'écran qui
 * vient d'apparaître. Chaque lecteur audio du cours (piste de la diapo, voix du tuteur, voix du cycle de mémoire)
 * s'inscrit ici ; dès que l'un démarre, tous les autres se taisent, et chacun est prévenu (`coupe`) pour remettre
 * son état d'aplomb (la piste de la diapo se note « en pause » et reprendra quand l'écran se refermera).
 */
type Inscrit = { el: HTMLMediaElement; coupe?: () => void; n: number };
const inscrits = new Set<Inscrit>();
let compteur = 0;
/**
 * (11/12/2026) Un écran plein qui a son propre son (la manip du labo, dans une iframe) : les lecteurs inscrits AVANT
 * son ouverture (piste de la diapositive, voix du tuteur du cours) ne reprennent pas derrière lui. Ceux qui s'inscrivent
 * après (l'évaluation de la manip) parlent normalement. 0 : aucun écran de ce genre.
 */
let seuilSuspendu = 0;
export function suspendreLesVoix(): () => void {
  taireTout();
  const seuil = compteur + 1;
  seuilSuspendu = Math.max(seuilSuspendu, seuil);
  return () => { if (seuilSuspendu === seuil) seuilSuspendu = 0; };
}

/** Prévenu chaque fois qu'une voix inscrite arrive à sa fin (10/12/2026 : l'annonce de la manip du labo). */
const fins = new Set<() => void>();
export function surFinDeVoix(f: () => void): () => void { fins.add(f); return () => { fins.delete(f); }; }

/** Inscrit un lecteur ; rend la fonction qui le désinscrit. */
export function inscrireVoix(el: HTMLMediaElement, coupe?: () => void): () => void {
  const moi: Inscrit = { el, coupe, n: ++compteur };
  const surPlay = () => {
    if (seuilSuspendu && moi.n < seuilSuspendu) { el.pause(); coupe?.(); return; }
    for (const autre of inscrits) {
      if (autre === moi || autre.el.paused) continue;
      autre.el.pause();
      autre.coupe?.();
    }
  };
  const surFin = () => { for (const f of fins) f(); };
  el.addEventListener('play', surPlay);
  el.addEventListener('ended', surFin);
  inscrits.add(moi);
  return () => { el.removeEventListener('play', surPlay); el.removeEventListener('ended', surFin); inscrits.delete(moi); };
}

/** Fait taire tous les lecteurs inscrits (un écran se ferme, le cours s'arrête). */
export function taireTout(): void {
  for (const i of inscrits) if (!i.el.paused) { i.el.pause(); i.coupe?.(); }
}
