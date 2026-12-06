import { useEffect, useState } from 'react';

/**
 * Plein écran « diaporama » du lecteur de cours (17 novembre 2026) : c'est le lecteur lui-même qui prend l'écran,
 * pas la page. La barre du site, la colonne de la séance et la barre du navigateur disparaissent ; le tableau, les
 * simulations, le cahier et le tuteur (son portail suit `document.fullscreenElement`) gardent toute la place.
 * Sur téléphone en paysage, c'est aussi ce qui cache la barre d'adresse.
 *
 * Sans l'API (iPhone) ou si le navigateur la refuse, le lecteur couvre au moins toute la page (`data-plein-page`,
 * `fixed inset-0 z-[100]` dans index.css) : la barre du site et la colonne de la séance disparaissent quand même.
 */
const EVENEMENT = 'moalim-plein-ecran';
const lecteur = () => document.querySelector<HTMLElement>('[data-lecteur-cours]');

const enPage = () => !!lecteur()?.hasAttribute('data-plein-page');
const estPlein = () => typeof document !== 'undefined' && (!!document.fullscreenElement || enPage());

function poserPage(oui: boolean) {
  const el = lecteur();
  if (!el) return;
  if (oui) el.setAttribute('data-plein-page', '');
  else el.removeAttribute('data-plein-page');
  window.dispatchEvent(new Event(EVENEMENT));
  window.dispatchEvent(new Event('resize'));   // les simulations et le tuteur se recalent sur la nouvelle taille
}

export function entrerPleinEcran(): Promise<boolean> {
  if (estPlein()) return Promise.resolve(!!document.fullscreenElement);
  const el = lecteur();
  if (el && document.fullscreenEnabled && el.requestFullscreen)
    return el.requestFullscreen({ navigationUI: 'hide' }).then(() => true, () => { poserPage(true); return false; });
  poserPage(true);
  return Promise.resolve(false);
}

export function quitterPleinEcran() {
  try { (screen.orientation as ScreenOrientation & { unlock?: () => void })?.unlock?.(); } catch { /* sans verrou */ }
  if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => {});
  if (enPage()) poserPage(false);
}

/** Un téléphone (écran tactile, petit côté < 600 px), quelle que soit la façon dont il est tenu. */
export const estTelephone = () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
  && Math.min(window.screen.width, window.screen.height) < 600;

/**
 * Le cours commence sur un téléphone (06/12/2026, l'utilisateur : « tourner automatiquement le téléphone une fois le
 * cours commencé ») : plein écran, puis l'écran se verrouille en paysage (Android ; l'iPhone ne le permet pas, il
 * garde l'indication « tourne le téléphone »). Appelé sur le geste de l'élève (obligatoire pour le plein écran).
 */
export function demarrerSurTelephone() {
  garderEcranAllume();
  if (!estTelephone()) return;
  void entrerPleinEcran().then(plein => {
    if (!plein) return;
    const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    void o?.lock?.('landscape').catch(() => { /* refusé : l'élève tourne lui-même */ });
  });
}

/**
 * L'écran reste allumé pendant le cours et la séance libre (06/12/2026, l'utilisateur : « quand on ne touche pas
 * l'écran, il s'éteint tout seul ») : verrou d'écran du navigateur (Android, iPhone récent), repris au retour sur la page
 * (le navigateur le rend dès qu'on la quitte). `relacherEcran()` à la fin.
 */
type Verrou = { release: () => Promise<void> };
let verrou: Verrou | null = null, voulu = false;
async function prendreVerrou() {
  const wl = (navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<Verrou> } }).wakeLock;
  if (!wl || verrou || document.visibilityState !== 'visible') return;
  try { verrou = await wl.request('screen'); (verrou as unknown as EventTarget).addEventListener?.('release', () => { verrou = null; }); }
  catch { verrou = null; }
}
const auRetour = () => { if (voulu && document.visibilityState === 'visible') void prendreVerrou(); };
export function garderEcranAllume() {
  if (typeof document === 'undefined') return;
  if (!voulu) document.addEventListener('visibilitychange', auRetour);
  voulu = true;
  void prendreVerrou();
}
export function relacherEcran() {
  voulu = false;
  document.removeEventListener('visibilitychange', auRetour);
  const v = verrou; verrou = null;
  void v?.release().catch(() => {});
}

export function basculerPleinEcran() {
  if (estPlein()) quitterPleinEcran();
  else entrerPleinEcran();
}

export function usePleinEcran() {
  const [plein, setPlein] = useState(estPlein);
  useEffect(() => {
    const suivre = () => setPlein(estPlein());
    // Échap sort aussi du plein écran de secours, comme du vrai
    const echap = (e: KeyboardEvent) => { if (e.key === 'Escape' && enPage() && !document.fullscreenElement) poserPage(false); };
    document.addEventListener('fullscreenchange', suivre);
    window.addEventListener(EVENEMENT, suivre);
    window.addEventListener('keydown', echap);
    return () => {
      document.removeEventListener('fullscreenchange', suivre);
      window.removeEventListener(EVENEMENT, suivre);
      window.removeEventListener('keydown', echap);
    };
  }, []);
  return plein;
}
