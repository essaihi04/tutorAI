/**
 * (15/12/2026, « il y a des blocages de certains cours, audio et animation ») Un son coupé par un réseau faible ne
 * repartait jamais, et l'animation, qui suit la voix, restait figée avec lui. On surveille le lecteur : s'il doit jouer
 * mais n'avance plus et ne télécharge plus rien, il est rechargé et reprend à la même seconde.
 */
const IMMOBILE_MS = 8000, MAX_ESSAIS = 6;

export function surveillerSon(audio: HTMLAudioElement): () => void {
  let essais = 0, dernier = -1, bouge = performance.now(), vivant = true, attente = 0;
  const recharger = () => {
    if (!vivant || essais >= MAX_ESSAIS) return;
    essais += 1; bouge = performance.now();
    const t = audio.currentTime, jouait = !audio.paused;
    const replacer = () => { if (vivant && t > 0.3) audio.currentTime = Math.max(0, t - 0.3); };
    audio.addEventListener('loadedmetadata', replacer, { once: true });
    audio.load();                                   // remet `paused` à vrai : on relance seulement s'il jouait
    if (jouait) void audio.play().catch(() => { /* refusé ou coupé : le bouton lecture reste là */ });
  };
  const progres = () => { bouge = performance.now(); };
  const erreur = () => { window.clearTimeout(attente); attente = window.setTimeout(recharger, 1500 * (essais + 1)); };
  const enLigne = () => { if (audio.error || !audio.paused) { essais = 0; if (audio.error) recharger(); } };
  const minuteur = window.setInterval(() => {
    const maintenant = performance.now();
    if (audio.paused || audio.ended) { bouge = maintenant; return; }
    if (audio.currentTime !== dernier) { if (dernier >= 0 && !audio.error) essais = 0; dernier = audio.currentTime; bouge = maintenant; return; }
    if (!audio.error && maintenant - bouge > IMMOBILE_MS) recharger();
  }, 1000);
  audio.addEventListener('progress', progres);
  audio.addEventListener('error', erreur);
  window.addEventListener('online', enLigne);
  return () => {
    vivant = false; window.clearInterval(minuteur); window.clearTimeout(attente);
    audio.removeEventListener('progress', progres); audio.removeEventListener('error', erreur); window.removeEventListener('online', enLigne);
  };
}
