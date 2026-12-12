/**
 * Le tableau au choix de l'élève (12/12/2026) : « sombre » = tableau vert à carreaux, craies ; « clair » = papier à
 * carreaux, encre. Le choix est gardé sur l'appareil et s'applique à tous les tableaux (cours, salle du tuteur,
 * rappels) : `data-tableau` est posé sur <html>, et `index.css` fait suivre toutes les couleurs.
 */
import { useSyncExternalStore } from 'react';

export type ModeTableau = 'sombre' | 'clair';
const CLE = 'moalim.tableau';
const abonnes = new Set<() => void>();

export function modeTableau(): ModeTableau {
  try { return localStorage.getItem(CLE) === 'clair' ? 'clair' : 'sombre'; } catch { return 'sombre'; }
}

/** Les figures animées vivent dans des iframes : on leur dit le mode pour qu'elles rétablissent leurs photos. */
function prevenirLesFigures(mode: ModeTableau, cible?: Window | null) {
  const message = { type: 'moalim_tableau', mode };
  if (cible) { try { cible.postMessage(message, '*'); } catch { /* figure fermée */ } return; }
  document.querySelectorAll('iframe').forEach(f => { try { f.contentWindow?.postMessage(message, '*'); } catch { /* idem */ } });
}

let ecoute = false;
export function appliquerTableau(mode: ModeTableau = modeTableau()) {
  document.documentElement.dataset.tableau = mode;
  prevenirLesFigures(mode);
  if (!ecoute) {
    ecoute = true;
    // une figure qui vient de s'ouvrir demande le mode en cours
    window.addEventListener('message', e => {
      if ((e.data as { type?: string } | null)?.type === 'moalim_tableau_demande') prevenirLesFigures(modeTableau(), e.source as Window | null);
    });
  }
}

export function choisirTableau(mode: ModeTableau) {
  try { localStorage.setItem(CLE, mode); } catch { /* stockage refusé : le choix vaut pour cette page */ }
  appliquerTableau(mode);
  abonnes.forEach(f => f());
}

export function useModeTableau(): ModeTableau {
  return useSyncExternalStore(
    f => { abonnes.add(f); return () => { abonnes.delete(f); }; },
    () => (document.documentElement.dataset.tableau === 'clair' ? 'clair' : 'sombre'),
    () => 'sombre',
  );
}
