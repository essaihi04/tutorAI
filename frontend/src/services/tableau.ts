/**
 * Le tableau au choix de l'élève (12/12/2026) : « sombre » = tableau vert à carreaux, craies ; « clair » = papier à
 * carreaux, encre. Le choix est gardé sur l'appareil et s'applique à tous les tableaux (cours, salle du tuteur,
 * rappels) : `data-tableau` est posé sur <html>, et `index.css` fait suivre toutes les couleurs.
 */
import { useSyncExternalStore } from 'react';
import { garderLesEmojis } from './emojisDuTableau';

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

/**
 * Les deux filtres du tableau clair (règle : docs/THEME.md). #encre change chaque couleur de craie en son encre ;
 * #encre-retour fait le chemin inverse pour les photos (recopié dans public/media/simulations/professor-locate.js :
 * on change les deux ensemble). Posés ici, et pas dans index.html, pour que toutes les pages qui montrent un tableau
 * les aient : le site, et les pages publiées à part (lien libre /cours-ondes/, tronc commun…).
 */
const FILTRES = '<filter id="encre" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix in="SourceGraphic" type="matrix" values="0.2126 0.7152 0.0722 0.0000 0.0000 0.2126 0.7152 0.0722 0.0000 0.0000 0.2126 0.7152 0.0722 0.0000 0.0000 0.0000 0.0000 0.0000 1.0000 0.0000" result="y"/><feComponentTransfer in="y" result="f"><feFuncR type="table" tableValues="0 0.02 0.18 0.55 0.8 0.88 0.92 0.95 0.97 0.99 1"/><feFuncG type="table" tableValues="0 0.02 0.18 0.55 0.8 0.88 0.92 0.95 0.97 0.99 1"/><feFuncB type="table" tableValues="0 0.02 0.18 0.55 0.8 0.88 0.92 0.95 0.97 0.99 1"/></feComponentTransfer><feColorMatrix in="f" type="matrix" values="-0.9137 0.0000 0.0000 0.0000 0.9922 -0.8510 0.0000 0.0000 0.0000 0.9804 -0.7059 0.0000 0.0000 0.0000 0.9451 0.0000 0.0000 0.0000 1.0000 0.0000" result="base"/><feColorMatrix in="SourceGraphic" type="matrix" values="0.3018 -0.2742 -0.0277 0.0000 0.5000 -0.0815 0.1092 -0.0277 0.0000 0.5000 -0.0815 -0.2742 0.3557 0.0000 0.5000 0.0000 0.0000 0.0000 1.0000 0.0000" result="c"/><feComposite in="base" in2="c" operator="arithmetic" k1="0" k2="1" k3="3" k4="-1.5"/></filter>'
  + '<filter id="encre-retour" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix in="SourceGraphic" type="matrix" values="0.2126 0.7152 0.0722 0.0000 0.0000 0.2126 0.7152 0.0722 0.0000 0.0000 0.2126 0.7152 0.0722 0.0000 0.0000 0.0000 0.0000 0.0000 1.0000 0.0000" result="yo"/><feComponentTransfer in="yo" result="y"><feFuncR type="table" tableValues="1.0000 1.0000 1.0000 1.0000 1.0000 0.7758 0.6285 0.5299 0.4692 0.4235 0.3929 0.3782 0.3636 0.3489 0.3343 0.3197 0.3050 0.2935 0.2836 0.2737 0.2638 0.2539 0.2440 0.2342 0.2243 0.2144 0.2045 0.1875 0.1646 0.1417 0.1189 0.0679 0.0000"/><feFuncG type="table" tableValues="1.0000 1.0000 1.0000 1.0000 1.0000 0.7758 0.6285 0.5299 0.4692 0.4235 0.3929 0.3782 0.3636 0.3489 0.3343 0.3197 0.3050 0.2935 0.2836 0.2737 0.2638 0.2539 0.2440 0.2342 0.2243 0.2144 0.2045 0.1875 0.1646 0.1417 0.1189 0.0679 0.0000"/><feFuncB type="table" tableValues="1.0000 1.0000 1.0000 1.0000 1.0000 0.7758 0.6285 0.5299 0.4692 0.4235 0.3929 0.3782 0.3636 0.3489 0.3343 0.3197 0.3050 0.2935 0.2836 0.2737 0.2638 0.2539 0.2440 0.2342 0.2243 0.2144 0.2045 0.1875 0.1646 0.1417 0.1189 0.0679 0.0000"/></feComponentTransfer><feColorMatrix in="SourceGraphic" type="matrix" values="0.3862 -0.3827 -0.0386 0.0000 0.5285 -0.1059 0.1436 -0.0360 0.0000 0.4983 -0.0879 -0.2956 0.4702 0.0000 0.4327 0.0000 0.0000 0.0000 1.0000 0.0000" result="d"/><feComposite in="y" in2="d" operator="arithmetic" k1="0" k2="1" k3="1.7391" k4="-0.8696"/></filter>';
function poserLesFiltres() {
  if (document.getElementById('encre')) return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
  svg.style.position = 'absolute';
  svg.innerHTML = '<defs>' + FILTRES + '</defs>';
  (document.body || document.documentElement).appendChild(svg);
}

let ecoute = false;
export function appliquerTableau(mode: ModeTableau = modeTableau()) {
  poserLesFiltres();
  if (mode === 'clair') garderLesEmojis();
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

// Toute page qui charge ce module (le bouton du tableau suffit) applique le choix gardé, sans avoir à y penser.
if (typeof document !== 'undefined') appliquerTableau();
