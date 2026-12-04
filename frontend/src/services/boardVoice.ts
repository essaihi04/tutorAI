import { observeAvatarMedia } from './avatarAudio';
/**
 * Voix du tableau en direct — NOTRE modèle vocal, jamais celui du navigateur.
 *
 * La synthèse du navigateur (Web Speech API) ne sait pas dire la darija : elle
 * lit l'arabe avec une voix MSA robotique, ou échoue. Le tableau demande donc
 * chaque ligne à notre serveur (modèle Academy en tête) et joue le WAV reçu.
 *
 * Deux propriétés importantes pour le rendu « prof en direct » :
 *  • `speak()` expose la progression réelle de la lecture (0 → 1), ce qui
 *    permet d'écrire le texte exactement au rythme de la voix ;
 *  • `prefetch()` prépare la ligne suivante pendant que la courante est lue —
 *    sans quoi le tableau s'arrêterait entre chaque ligne, le temps que le GPU
 *    génère l'audio.
 */

import { audioUnlock } from './audioUnlock';
import { voiceFloor } from './voiceFloor';

export interface BoardSpeakHandle {
  /** Résolue à la fin de la lecture. `true` si la voix a réellement parlé. */
  done: Promise<boolean>;
  /** Interrompt la lecture immédiatement. */
  stop: () => void;
  /** Met en pause / reprend, en suivant l'état de lecture du tableau. */
  pause: () => void;
  resume: () => void;
}

type Lang = 'fr' | 'ar' | 'mixed';

const CACHE_MAX = 40;
/** Au-delà, on considère que le serveur ne répondra pas. */
const REQUETE_MAX_MS = 25_000;
/** Marge accordée à la lecture d'un WAV avant de la déclarer bloquée. */
const LECTURE_MARGE_MS = 8_000;
// Débit natif : les audios de cours portent déjà leur rythme (lent sur
// l'essentiel, plus vif sur les transitions, pauses avant les points clés),
// fixé à la génération. Ralentir encore ici l'étirerait au-delà de ce qui a
// été validé à l'écoute. `preservesPitch` garde la hauteur si l'on y touche.
const TTS_PLAYBACK_RATE = 1.0;

class BoardVoiceService {
  /** Fragments déjà synthétisés (clé = langue + texte) → URL d'objet. */
  private cache = new Map<string, string>();
  /** Requêtes en vol, pour ne jamais demander deux fois le même fragment. */
  private inflight = new Map<string, Promise<string | null>>();
  private current: HTMLAudioElement | null = null;
  /**
   * Arrêt propre de la réplique en cours.
   *
   * `current` ne suffisait pas : couper l'élément <audio> laissait la promesse
   * `done` de son appelant en suspens jusqu'au chien de garde (8 s). Et comme
   * `speak()` n'arrêtait pas la réplique précédente, deux tableaux — le cours
   * en diapositives et le tableau en direct — pouvaient parler ENSEMBLE, la
   * seconde écrasant simplement `current`.
   */
  private arretCourant: (() => void) | null = null;
  /**
   * Voix serveur indisponible jusqu'à cet instant (timestamp ms).
   *
   * Sans ce garde-fou, un serveur TTS non configuré (503) était re-sollicité
   * à CHAQUE ligne et à chaque préchargement : le cours partait en cascade
   * d'erreurs réseau, et l'écriture attendait un aller-retour à chaque fois.
   * On échoue vite pendant une minute, puis on retente — le tableau écrit
   * simplement en silence entre-temps.
   */
  private unavailableUntil = 0;
  /**
   * File d'attente : une seule requête TTS à la fois.
   *
   * Deux raisons. D'abord le GPU du serveur ne traite qu'un job à la fois —
   * paralléliser ne gagne rien. Ensuite et surtout, sans sérialisation la
   * lecture et les préchargements partaient ENSEMBLE : tous passaient le test
   * de disponibilité avant que la première réponse n'arme la temporisation,
   * et un serveur muet se prenait trois 503 au lieu d'un seul.
   */
  private queue: Promise<unknown> = Promise.resolve();

  private key(text: string, lang: Lang) {
    return `${lang}|${text}`;
  }

  /** Récupère l'audio du serveur (ou du cache). `null` si indisponible. */
  private fetchAudio(text: string, lang: Lang): Promise<string | null> {
    const k = this.key(text, lang);
    const cached = this.cache.get(k);
    if (cached) return Promise.resolve(cached);

    const pending = this.inflight.get(k);
    if (pending) return pending;

    // Serveur muet il y a moins d'une minute : on n'insiste pas.
    if (Date.now() < this.unavailableUntil) return Promise.resolve(null);

    const req = (async (): Promise<string | null> => {
      // Attend son tour, puis RE-vérifie : la requête précédente a pu
      // constater entre-temps que le serveur est muet.
      await this.queue.catch(() => {});
      if (Date.now() < this.unavailableUntil) return null;
      const fresh = this.cache.get(k);
      if (fresh) return fresh;
      try {
        // ⏱️ Délai maximal. Les requêtes sont SÉRIALISÉES (cf. `queue`) : une
        // seule qui ne revient jamais — GPU bloqué, tunnel Colab coupé en
        // pleine réponse — et TOUTES les lignes suivantes attendent derrière
        // elle. Le tableau se fige alors sans erreur ni message, ce qui est
        // exactement le « blocage » signalé en séance. `fetch` n'a aucun
        // délai par défaut : il faut le poser.
        const minuteur = new AbortController();
        const couperCourt = window.setTimeout(() => minuteur.abort(), REQUETE_MAX_MS);
        let resp: Response;
        try {
          resp = await fetch('/api/v1/tts/speak', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
            body: JSON.stringify({ text, language: lang }),
            signal: minuteur.signal,
          });
        } finally {
          clearTimeout(couperCourt);
        }
        if (!resp.ok) {
          // 503 = aucun moteur disponible côté serveur (TTS_DISABLED, tunnel
          // Colab éteint…). Inutile de retenter à chaque ligne du cours.
          if (resp.status === 503 || resp.status >= 500) {
            this.unavailableUntil = Date.now() + 60_000;
            console.warn(
              `[BoardVoice] Voix serveur indisponible (HTTP ${resp.status}) — ` +
              `le tableau écrit sans voix pendant 60 s. ` +
              `Vérifie ACADEMY_TTS_URL et TTS_DISABLED côté backend.`,
            );
          } else {
            console.warn(`[BoardVoice] TTS refusé (HTTP ${resp.status})`);
          }
          return null;
        }
        const blob = await resp.blob();
        const url = URL.createObjectURL(blob);
        // Cache borné : on libère les plus anciens objets pour ne pas fuir.
        if (this.cache.size >= CACHE_MAX) {
          const oldest = this.cache.keys().next().value;
          if (oldest) {
            const old = this.cache.get(oldest);
            if (old) URL.revokeObjectURL(old);
            this.cache.delete(oldest);
          }
        }
        this.cache.set(k, url);
        this.unavailableUntil = 0;   // la voix est revenue
        return url;
      } catch (err) {
        // Réseau coupé / backend éteint : même logique de temporisation.
        this.unavailableUntil = Date.now() + 60_000;
        console.warn('[BoardVoice] Échec de la requête TTS:', err);
        return null;
      } finally {
        this.inflight.delete(k);
      }
    })();

    this.inflight.set(k, req);
    // La requête suivante attendra celle-ci (chaîne jamais rompue par un rejet).
    this.queue = req.catch(() => {});
    return req;
  }

  /** Prépare un fragment à l'avance (sans le jouer). */
  prefetch(text: string, lang: Lang) {
    const clean = (text || '').trim();
    if (!clean) return;
    void this.fetchAudio(clean, lang);
  }

  /**
   * Dit un fragment avec notre voix.
   *
   * `onProgress` reçoit l'avancement réel de la lecture (0 → 1) : c'est lui
   * qui pilote l'écriture manuscrite, donc le texte se forme exactement au
   * rythme de la parole du professeur.
   *
   * `urlPrete` : un enregistrement DÉJÀ produit, à jouer tel quel. Les cours
   * rédigés ont leur voix générée puis vérifiée et publiée à l'avance ; la
   * resynthétiser au moment de la lecture serait à la fois plus lent et moins
   * fidèle — ce n'est pas la voix que l'auteur a validée. Le texte reste
   * transmis : il sert de clé de cache et de repli si le fichier ne vient pas.
   */
  speak(
    text: string,
    lang: Lang,
    onProgress?: (ratio: number) => void,
    onStart?: () => void,
    urlPrete?: string | null,
  ): BoardSpeakHandle {
    const clean = (text || '').trim();
    let audio: HTMLAudioElement | null = null;
    let stopped = false;
    let wantPaused = false;
    /** Rendue par `voiceFloor` dès que cette réplique se fait entendre. */
    let rendreLaParole: (() => void) | null = null;

    const done = (async (): Promise<boolean> => {
      if (!clean && !urlPrete) return false;
      if (this.muet) return false;
      const url = urlPrete || await this.fetchAudio(clean, lang);
      if (stopped || !url || this.muet) return false;

      // Une seule voix de tableau à la fois : la réplique précédente est
      // coupée ET sa promesse résolue, sinon son appelant attendrait le chien
      // de garde pendant que celle-ci parle déjà.
      this.stop();

      audio = new Audio(url);
      observeAvatarMedia(audio);
      audio.playbackRate = TTS_PLAYBACK_RATE;
      audio.defaultPlaybackRate = TTS_PLAYBACK_RATE;
      audio.preservesPitch = true;
      this.current = audio;

      return await new Promise<boolean>((resolve) => {
        const el = audio as HTMLAudioElement;
        let finished = false;
        // Déclaré AVANT `settle`, qui l'annule : une const assignée plus bas
        // serait dans sa zone morte si l'audio échouait tout de suite.
        let chienDeGarde = 0;
        const settle = (spoke: boolean) => {
          if (finished) return;
          finished = true;
          clearInterval(timer);
          clearInterval(chienDeGarde);
          try { el.pause(); } catch { /* ignore */ }
          if (this.current === el) this.current = null;
          if (this.arretCourant === arret) this.arretCourant = null;
          // Le tableau rend la parole : le chat peut de nouveau se faire
          // entendre au tour suivant.
          rendreLaParole?.();
          rendreLaParole = null;
          onProgress?.(1);
          resolve(spoke);
        };
        const arret = () => settle(false);
        this.arretCourant = arret;

        // Progression réelle de la lecture, 20 fois par seconde.
        const timer = window.setInterval(() => {
          if (!el.duration || !isFinite(el.duration)) return;
          onProgress?.(Math.min(0.99, el.currentTime / el.duration));
        }, 50);

        el.onended = () => settle(true);
        el.onerror = () => settle(false);

        // 🐕 Chien de garde. `done` n'est résolue QUE par 'ended' ou 'error' :
        // un WAV qui cale — flux tronqué, onglet suspendu au mauvais moment,
        // média jamais démarré — ne déclenche ni l'un ni l'autre, et le
        // tableau attend cette promesse pour toujours. On surveille la
        // progression réelle : tant qu'elle avance, on laisse faire ; dès
        // qu'elle est figée au-delà de la marge, on rend la main et le cours
        // continue en silence plutôt que de s'arrêter là.
        let dernierePosition = -1;
        let fige = 0;
        chienDeGarde = window.setInterval(() => {
          if (finished) return;
          if (wantPaused) { fige = 0; return; }   // la pause n'est pas un gel
          if (el.currentTime !== dernierePosition) {
            dernierePosition = el.currentTime;
            fige = 0;
            return;
          }
          fige += 500;
          if (fige >= LECTURE_MARGE_MS) {
            console.warn('[BoardVoice] Lecture figée — on passe à la suite');
            settle(false);
          }
        }, 500);

        const lancer = () =>
          el.play().then(() => {
            // Un son sort vraiment : c'est MAINTENANT que le tableau prend la
            // parole. Le faire plus tôt (à la demande de synthèse) aurait
            // fait taire le chat même quand la voix serveur ne répond pas.
            rendreLaParole = rendreLaParole || voiceFloor.acquire();
            onStart?.();
            // Le tableau a pu demander la pause avant le début effectif.
            if (wantPaused) el.pause();
          });

        lancer().catch(async (err) => {
          // Autoplay refusé (pas d'interaction utilisateur récente). Plutôt
          // que d'écrire en silence tout le reste du cours, on attend le
          // déblocage — il vient du premier clic n'importe où dans
          // l'application — et on réessaie une fois.
          if (err?.name !== 'NotAllowedError') {
            console.warn('[BoardVoice] Lecture refusée par le navigateur:', err);
            settle(false);
            return;
          }
          const debloque = await audioUnlock.attendreDeblocage(5000);
          if (stopped || finished) return;
          if (!debloque) {
            console.warn('[BoardVoice] Son toujours bloqué — écriture silencieuse');
            settle(false);
            return;
          }
          lancer().catch((err2) => {
            console.warn('[BoardVoice] Relance refusée:', err2);
            settle(false);
          });
        });
      });
    })();

    return {
      done,
      stop: () => {
        stopped = true;
        if (audio) {
          try {
            audio.pause();
            audio.currentTime = 0;
          } catch { /* ignore */ }
          audio.onended?.(new Event('ended'));
        }
      },
      pause: () => {
        wantPaused = true;
        try { audio?.pause(); } catch { /* ignore */ }
        // Un tableau en pause n'émet plus aucun son : il rend la parole.
        // La garder revenait à écarter la voix du chat pendant tout l'arrêt
        // — c'est-à-dire exactement pendant que le professeur répond.
        rendreLaParole?.();
        rendreLaParole = null;
      },
      resume: () => {
        wantPaused = false;
        try {
          const lecture = audio?.play();
          if (lecture) {
            void lecture.then(() => {
              rendreLaParole = rendreLaParole || voiceFloor.acquire();
            }).catch(() => { /* le chien de garde reprend la main */ });
          }
        } catch { /* ignore */ }
      },
    };
  }

  /**
   * (04/12/2026) L'élève a pris la parole (micro) : le tableau finit de s'écrire en silence, aucune réplique
   * ne repart jusqu'au tour suivant (`reprendre`).
   */
  private muet = false;
  taire() { this.muet = true; this.stop(); }
  reprendre() { this.muet = false; }

  /** Coupe la voix en cours (changement de cours, fermeture du tableau…). */
  stop() {
    const arret = this.arretCourant;
    this.arretCourant = null;
    if (this.current) {
      try {
        this.current.pause();
        this.current.currentTime = 0;
      } catch { /* ignore */ }
      this.current = null;
    }
    // Résout la promesse de l'appelant (`done` → false) et rend la parole :
    // sans cela son script restait suspendu jusqu'au chien de garde.
    arret?.();
  }
}

export const boardVoice = new BoardVoiceService();
