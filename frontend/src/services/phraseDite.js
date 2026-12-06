/**
 * La phrase que la voix dit À CET INSTANT pendant un flux PCM (06/12/2026).
 *
 * Retour de l'utilisateur (mode libre, « Méthode : trancher une affirmation au national ») : le doigt du tuteur était
 * sur « Repérer le lieu : matrice ou membrane interne ? » pendant que la voix expliquait une autre phrase. Le flux PCM
 * n'apporte pas son texte : la page DEVINAIT la phrase au rythme fixe de 14 caractères/s sur l'horloge murale, depuis
 * le premier bloc, sur toute la réponse. Elle dérivait :
 *   - les blancs (attente de la suite pendant que le LLM écrit, réserve épuisée) comptaient comme de la parole ;
 *   - le débit réel de la voix n'est pas 14 caractères/s ;
 *   - le texte de la discussion n'est pas exactement celui que la voix lit.
 *
 * Maintenant : chaque flux porte le texte qu'il prononce (le serveur l'envoie avec `audio_stream_start`) ; on compte
 * le son RÉELLEMENT joué, bloc par bloc ; dès qu'un flux est complet, sa durée exacte donne la proportion, et le
 * débit appris sert aux flux suivants.
 */

export const DEBIT_PAR_DEFAUT = 14;   // caractères par seconde de son (avant d'avoir mesuré la voix)

/** Les phrases d'un texte, coupées après . ! ? ؟ ؛ ou un saut de ligne. */
export function phrases(texte) {
  return String(texte || '').split(/(?<=[.!?؟؛\n])\s+/).map(p => p.trim()).filter(Boolean);
}

/** Nouveau suivi : une liste de flux { texte, blocs: [{ debut, duree }], termine }. */
export function nouveauSuivi() {
  return { flux: [], debit: DEBIT_PAR_DEFAUT };
}

export function ouvrirFlux(suivi, texte) {
  suivi.flux.push({ texte: String(texte || ''), blocs: [], termine: false });
}

/** `debut` sur l'horloge du contexte audio ; `duree` en secondes de son (avant la vitesse de lecture). */
export function ajouterBloc(suivi, debut, duree) {
  const f = suivi.flux[suivi.flux.length - 1];
  if (f) f.blocs.push({ debut, duree });
}

export function fermerFlux(suivi) {
  const f = suivi.flux[suivi.flux.length - 1];
  if (!f || f.termine) return;
  f.termine = true;
  const total = f.blocs.reduce((s, b) => s + b.duree, 0);
  // le débit de CETTE voix, appris sur un flux assez long pour être fiable
  if (total > 2 && f.texte.length > 30) suivi.debit = Math.min(30, Math.max(6, f.texte.length / total));
}

/**
 * La phrase dite à l'instant `maintenant` (horloge du contexte audio), ou null (silence, rien de connu).
 * `vitesse` : la vitesse de lecture des blocs (TTS_PLAYBACK_RATE).
 */
export function phraseAuTemps(suivi, maintenant, vitesse = 1) {
  for (let i = suivi.flux.length - 1; i >= 0; i -= 1) {
    const f = suivi.flux[i];
    if (!f.blocs.length || maintenant < f.blocs[0].debut) continue;     // ce flux n'a pas encore commencé
    let joue = 0;
    let total = 0;
    let enSon = false;
    for (const b of f.blocs) {
      const fin = b.debut + b.duree / vitesse;
      joue += Math.min(Math.max((maintenant - b.debut) * vitesse, 0), b.duree);
      total += b.duree;
      if (maintenant >= b.debut && maintenant < fin) enSon = true;
    }
    if (!enSon) return null;           // un blanc : la voix ne dit rien en ce moment
    const liste = phrases(f.texte);
    if (!liste.length) return null;
    const longueur = liste.reduce((s, p) => s + p.length, 0);
    const position = f.termine && total > 0 ? (joue / total) * longueur : joue * suivi.debit;
    let cumul = 0;
    for (const p of liste) {
      cumul += p.length;
      if (position < cumul) return p;
    }
    return liste[liste.length - 1];
  }
  return null;
}
