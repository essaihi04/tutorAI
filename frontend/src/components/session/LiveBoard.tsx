import { useEffect, useRef, useState, useCallback, memo } from 'react';
import { focusProfessor } from '../../services/professorFocus';
import { boardExplaining } from '../../services/boardExplaining';
import { voixEnCours } from '../../services/voixEnCours';
import { choisirCible } from '../../services/cibleDuDoigt';
import 'katex/dist/katex.min.css';
import {
  renderMixedContent, renderDisplayMath, containsArabic,
  renderBoardLine, TYPES_EN_BLOC, type BoardLine,
} from './boardLines';
import SVGSchemaViewer from './schemas/SVGSchemaViewer';
import { getSchemaById } from './schemas';
import { speechService } from '../../services/speechService';
import { boardVoice, type BoardSpeakHandle } from '../../services/boardVoice';
import { voiceFloor } from '../../services/voiceFloor';
import { toSpokenText, estimateSpeechMs } from '../../utils/mathSpeech';
import { useSessionStore } from '../../stores/sessionStore';
import RoughShape from './scientific/RoughShape';
import SansDefilement from '../course/SansDefilement';
import ScientificVisual from './scientific/ScientificVisual';
import { SessionMediaDisplay } from './MediaViewer';
import {
  poserLesTextes, empreinte,
  type EmpreinteElement, type PoseTexte,
} from './boardTextLayout';
import type { ScientificControlCommand, ScientificSimulationUpdate, ScientificVisualSpec } from './scientific/types';

/**
 * LiveBoard — "Mode Prof en Direct"
 *
 * Rejoue un script pédagogique comme un vrai professeur au tableau :
 * il ÉCRIT progressivement (révélation manuscrite), DESSINE à côté
 * (tracé animé sur une zone SVG), EFFACE des zones, fait des PAUSES
 * et commente (narration — futur point d'accroche audio/TTS).
 *
 * Script = { title, steps: LiveStep[] } reçu via le message WebSocket
 * `whiteboard_live` (action <ui> "show_live" côté LLM).
 */

// ── Types ──────────────────────────────────────────────────────────

interface LiveLine {
  type?: string; // title | subtitle | text | math | step | box | note | tip | warning | separator
  content: string;
  color?: string;
  /** Zone du schéma que la ligne résume (id d'annotation) : la ligne et la zone désignent la même chose. */
  cible?: string;
  /**
   * Les champs des lignes EN BLOC — en-tetes et cellules d'un tableau, choix
   * d'un QCM, noeuds d'une carte mentale. Le tableau en direct ne les lit pas
   * lui-meme : il passe la ligne entiere au rendu commun.
   */
  [autre: string]: unknown;
}

/**
 * La langue de ce qui est ÉCRIT au tableau — toujours le français.
 *
 * Ce n'est pas un choix de rendu, c'est un fait : `_send_board_or_live` côté
 * serveur rejette toute ligne en arabe avant de l'envoyer, parce que l'élève
 * recopie le tableau et compose le BAC en français. Ce qui est écrit en
 * français doit donc être LU en français — « R en ohms », « C en farads »,
 * « tau égale R fois C ». La langue de la séance ne vaut que pour ce que le
 * professeur DIT autour : l'explication, la question, la narration.
 */
const LANGUE_DU_TABLEAU = 'fr' as const;

/**
 * Deux titres disent-ils la même chose ?
 *
 * Le titre du script et celui écrit à la craie viennent souvent de la même
 * source, mais pas toujours à l'identique : le LLM préfixe volontiers la ligne
 * d'un émoji (« 🎯 Structure de la mitochondrie ») là où l'en-tête reçoit le
 * texte nu. Comparer les chaînes brutes laisserait passer ce doublon-là, qui
 * est justement le plus fréquent.
 */
function memeTitre(a: unknown, b: unknown): boolean {
  const plier = (v: unknown) =>
    String(v ?? '')
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      // Émojis, puces et ponctuation de décoration : ils ornent le titre, ils
      // ne le distinguent pas.
      .replace(/[^\p{Letter}\p{Number}]+/gu, ' ')
      .trim()
      .toLowerCase();
  const ga = plier(a);
  return !!ga && ga === plier(b);
}

interface DrawPoint { x: number; y: number }

interface LiveDrawElement {
  id?: string;
  type: 'line' | 'arrow' | 'rect' | 'circle' | 'text' | 'path'
    // Les cinq formes de SVT, tracées à la craie (cf. `FormeBiologique`).
    | 'mitochondria' | 'cell' | 'nucleus' | 'dna' | 'membrane';
  points?: DrawPoint[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  radius?: number;
  text?: string;
  label?: string;
  color?: string;
  strokeWidth?: number;
  fontSize?: number;
}

export interface LiveStep {
  action: 'write' | 'draw' | 'erase' | 'pause' | 'narrate' | 'ask' | 'zoom' | 'figure' | 'bloc';
  line?: LiveLine;          // write
  elements?: LiveDrawElement[]; // draw
  /**
   * `figure` : une figure d'un moteur scientifique posée dans la zone de
   * dessin, sur fond transparent — elle se pose SUR le tableau, elle ne le
   * recouvre pas d'un rectangle noir.
   *
   * C'est ce qui manquait au tableau en direct : il savait tracer des traits
   * à la craie, mais pas montrer une courbe graduée, un réseau, ni une
   * simulation qui bouge. Ces choses partaient donc vers le tableau statique,
   * qui les affiche d'un bloc — figure finie, sans un mot autour. Ici la
   * figure arrive pendant que le professeur en parle.
   */
  scientific?: ScientificVisualSpec;
  /**
   * `figure` : identifiant d'un schéma de la BIBLIOTHÈQUE — un SVG déjà
   * dessiné, légendé et animé. Il se pose dans la zone de dessin comme une
   * figure de moteur : le professeur l'affiche, en parle, puis l'efface.
   */
  schema_id?: string;
  /**
   * `figure` : une planche déjà photographiée ou dessinée — le professeur
   * l'épingle au tableau. Le tableau ne savait afficher que ce qu'un moteur
   * sait tracer ; les cours rédigés, eux, portent aussi des images.
   */
  image?: { url: string; alt?: string; caption?: string };
  /**
   * `figure` : une simulation servie en page autonome (iframe). Les moteurs
   * scientifiques couvrent les figures que l'on calcule ; celles-ci sont des
   * laboratoires entiers, écrits à part et déjà en ligne.
   */
  simulation?: { url: string; caption?: string };
  /** `figure` + `schema_id` : les parties que le professeur montre du doigt. */
  highlights?: string[];
  /**
   * `bloc` : une ligne que le tableau n'écrit pas craie par craie — un
   * tableau à double entrée, une courbe, une carte mentale, un QCM. Elle se
   * pose telle quelle, dans la zone qui lui convient.
   */
  // (le bloc voyage dans `line`, comme pour un `write`)
  zone?: 'text' | 'draw' | 'all'; // erase
  duration?: number;        // pause (ms)
  text?: string;            // narrate | ask (question posée)
  /** Phrase à prononcer pendant un `write` (sinon la ligne est transcrite),
   *  un `draw` (le prof commente son croquis) ou un `zoom`. */
  say?: string;
  /** ask : boutons de réponse proposés (la bonne + distracteurs). */
  options?: string[];
  /**
   * Enregistrement déjà produit pour ce qui se dit ici.
   *
   * Le tableau synthétise sa voix à la volée, ligne par ligne — c'est ce
   * qu'il faut quand le professeur improvise. Un cours rédigé, lui, a sa voix
   * générée, écoutée et publiée à l'avance : c'est celle-là qu'il faut jouer,
   * pas une resynthèse. Absent, le tableau retombe sur sa propre voix.
   */
  audio_url?: string;
  /**
   * `narrate` + `audio_url` : la parole DÉMARRE et le tableau continue
   * aussitôt — il écrit les lignes suivantes, en silence, pendant qu'elle se
   * dit. Un professeur parle en écrivant ; il n'écrit pas tout avant d'ouvrir
   * la bouche. Le script ne se termine qu'à la fin de la parole.
   */
  background?: boolean;
  /** zoom : point visé (coordonnées croquis 0-500 × 0-400) + échelle.
   *  scale 1 = retour au tableau entier. */
  x?: number;
  y?: number;
  scale?: number;
  target?: 'draw' | 'text';
}

export interface LiveScript {
  title?: string;
  steps: LiveStep[];
}

interface LiveBoardProps {
  script: LiveScript;
  isVisible: boolean;
  onClose?: () => void;
  /** Envoie une question de l'élève au professeur (chat ou voix) pendant le cours. */
  onStudentMessage?: (text: string) => void;
  /** Dernière réponse texte du professeur — affichée dans la bulle de réponse du plein écran. */
  assistantReply?: string | null;
  /** Le professeur réfléchit (requête LLM en cours). */
  busy?: boolean;
  /** false = tableau muet (la narration est portée par l'audio du chat). */
  voiceEnabled?: boolean;
  /**
   * Le tableau passe en plein écran : la page doit replier sa barre latérale.
   *
   * Le plein écran se pose en `fixed inset-0 z-[100]` : il recouvre la barre
   * de discussion ET son bouton, qui vivent en z-40. Sans ce signal, la barre
   * resterait « ouverte » dans l'état de la page tout en étant invisible et
   * inatteignable — l'élève cherchant à cliquer un bouton qui n'est plus là.
   * (Le repli automatique existant est réservé au mobile.)
   */
  onFocusChange?: (focus: boolean) => void;
  /**
   * Ouvrir directement en plein écran.
   *
   * Le tableau d'une séance libre est un appoint : il s'installe dans la page
   * et l'élève l'agrandit s'il veut. Un cours rédigé, lui, EST la séance —
   * il prend l'écran dès la première diapositive. Le choix de l'élève reste
   * maître ensuite : ce n'est qu'une valeur de départ, jamais réimposée.
   */
  startFocused?: boolean;
  /**
   * Afficher la bulle qui recopie ce que le professeur PRONONCE.
   *
   * Elle est la seule trace de la narration dans une séance libre. Un cours
   * rédigé, lui, verse déjà cette parole dans le chat : la bulle y répétait
   * un paragraphe entier en travers du bas du tableau.
   */
  showNarration?: boolean;
  /**
   * Commandes appartenant à l'APPELANT, posées dans le coin élève.
   *
   * Un cours rédigé enchaîne des diapositives ; le tableau n'en sait rien et
   * n'a pas à le savoir. Ses boutons à lui (« Suivant », « Recommencer »)
   * vivaient donc dans une seconde barre, en haut — deux barres pour un seul
   * cours. Ils descendent ici, dans la barre qui reste.
   */
  deckControls?: React.ReactNode;
  /**
   * true tant que la voix du chat parle.
   *
   * C'est LE signal de synchronisation : le tableau n'écrit que pendant que
   * le professeur parle. Sans lui, le script démarrait dès sa réception et
   * finissait de s'écrire bien avant que le premier son n'arrive — la
   * synthèse prend plusieurs secondes.
   */
  audioActive?: boolean;
  /** Commande LLM adressée à une scène scientifique déjà posée. */
  scientificControl?: ScientificControlCommand | null;
  /** Remonte l'état compact d'une simulation de catalogue vers le LLM. */
  onSimulationUpdate?: (update: ScientificSimulationUpdate) => void;
  /**
   * Le script vient d'être écrit en entier.
   *
   * C'est le signal qu'attend une simulation mise en attente : le tuteur
   * annonce, écrit, PUIS lance. Sans lui, le média s'affichait à l'instant où
   * il arrivait et effaçait le tableau au milieu de la première phrase.
   */
  onScriptEnd?: () => void;
  /**
   * Le tableau tient TOUT ENTIER dans l'écran (mode libre, 04/12/2026 : « corrige le défilement vertical ») : la
   * colonne d'écriture est mise à l'échelle comme les diapositives du cours (SansDefilement), au lieu de défiler.
   */
  sansDefilement?: boolean;
}

// ── Palette craie (tableau sombre) ─────────────────────────────────

const CHALK: Record<string, string> = {
  red: '#f87171', blue: '#60a5fa', green: '#4ade80', orange: '#fb923c',
  purple: '#c084fc', cyan: '#22d3ee', pink: '#f472b6', yellow: '#facc15',
  white: '#e2e8f0', black: '#e2e8f0',
};
const chalk = (c?: string) => (c ? (CHALK[c] || c) : '#e2e8f0');

// ── Rendu texte + LaTeX ────────────────────────────────────────────
// Le moteur de rendu est celui de MathBoard, éprouvé en production :
// il ré-encapsule le LaTeX nu (`\mathcal{D}_f` sans délimiteurs $),
// distingue une vraie formule d'une phrase française entre $…$, et gère
// les commandes que le LLM émet sans `$`. Une copie locale simplifiée
// avait fait s'afficher `mathcalD_f` et `neq` en toutes lettres.
const renderMixed = renderMixedContent;

// ── Durées (ms) ────────────────────────────────────────────────────

const clampMs = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const writeDuration = (content: string) => clampMs((content || '').length * 55, 600, 6500);
const narrateDuration = (text: string) => clampMs((text || '').length * 45, 1500, 6000);
const DRAW_ELEMENT_STAGGER = 500;
const DRAW_ELEMENT_MS = 800;
const ERASE_MS = 700;

// ── Entrées d'affichage internes ───────────────────────────────────

interface WrittenEntry {
  key: number;
  line: LiveLine;
  revealMs: number;
  /** true = la révélation suit la voix, pas une durée fixe. */
  voiceDriven?: boolean;
  stepNumber?: number;
}
interface DrawnEntry {
  key: number;
  el: LiveDrawElement;
  delayMs: number;
  drawMs: number;
  /** Où son mot a trouvé sa place, une fois le tableau relu (cf. `boardTextLayout`). */
  place: { pose: PoseTexte; texte: string } | null;
  /** Ce qu'il occupe désormais, pour le prochain élément qui viendra s'écrire. */
  empreinte: EmpreinteElement;
}

/**
 * Le tableau se RELIT avant de s'écrire.
 *
 * Un professeur ne pose pas son mot à l'aveugle : il regarde ce qui est déjà
 * tracé, et décale. Les éléments d'une même salve arrivent d'un bloc, et les
 * salves s'ajoutent à ce qui reste du croquis précédent — donc les deux se
 * lisent ici, `deja` puis `elements`.
 */
function poserLaSalve(
  deja: DrawnEntry[],
  elements: LiveDrawElement[],
  cle: (i: number) => number,
  delai: (i: number) => number,
  duree: number,
): DrawnEntry[] {
  const places = poserLesTextes(deja.map(e => e.empreinte), elements);
  return elements.map((el, i) => ({
    key: cle(i),
    el,
    delayMs: delai(i),
    drawMs: duree,
    place: places[i],
    empreinte: empreinte(el, places[i]),
  }));
}

function LiveBoardInner({ script, isVisible, onClose, onStudentMessage, assistantReply, busy, voiceEnabled = true, audioActive = false, onFocusChange, scientificControl, onSimulationUpdate, onScriptEnd, sansDefilement = false, startFocused = false, showNarration = true, deckControls }: LiveBoardProps) {
  const [written, setWritten] = useState<WrittenEntry[]>([]);
  const [drawn, setDrawn] = useState<DrawnEntry[]>([]);
  /**
   * Ce qui occupe la zone de dessin, s'il y a quelque chose.
   *
   * Trois choses peuvent s'y poser, et c'est ce qui fait de ce tableau le
   * SEUL de la séance : une figure de moteur (courbe, réseau, simulation qui
   * bouge), un schéma de la BIBLIOTHÈQUE (déjà dessiné et légendé), ou un
   * bloc qui ne s'écrit pas craie par craie (courbe simple, carte mentale,
   * diagramme).
   *
   * Une seule à la fois, et elle remplace la précédente : deux figures
   * superposées ne se lisent pas, et la question de l'élève porte toujours
   * sur la dernière. Le croquis à la craie, lui, continue de s'accumuler —
   * un professeur ajoute des traits à son dessin, il ne le refait pas.
   */
  type OccupantDuDessin =
    | { kind: 'scientific'; spec: ScientificVisualSpec }
    | { kind: 'schema'; id: string; highlights?: string[] }
    | { kind: 'image'; url: string; alt?: string; caption?: string }
    | { kind: 'simulation'; url: string; caption?: string }
    | { kind: 'bloc'; line: BoardLine };
  const [figure, setFigure] = useState<OccupantDuDessin | null>(null);
  const [narration, setNarration] = useState<string | null>(null);
  const [erasingZone, setErasingZone] = useState<'text' | 'draw' | 'all' | null>(null);
  const [playing, setPlaying] = useState(true);
  const [finished, setFinished] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [stepIndex, setStepIndex] = useState(0);

  // Le professeur parle pendant qu'il écrit : la révélation de la ligne en
  // cours est pilotée par la progression réelle de la voix (word boundaries),
  // pas par une durée devinée.
  const [soundOn, setSoundOn] = useState(true);
  const [voiceReveal, setVoiceReveal] = useState(1);
  // Clé de la ligne écrite que la voix pilote EN CE MOMENT. Sans elle, un
  // narrate/ask qui remet voiceReveal à 0 faisait disparaître puis réapparaître
  // la dernière ligne écrite (c'est elle qui suivait voiceReveal par défaut).
  const [voiceKey, setVoiceKey] = useState<number | null>(null);
  /** Ce que le tableau DIT en expliquant (le `say` d'une ligne, une narration) : le doigt va sur ce qu'il nomme. */
  const [phraseTableau, setPhraseTableau] = useState<string | null>(null);

  // ── Question du professeur (step `ask`) : le tableau attend l'élève ──
  const [pendingAsk, setPendingAsk] = useState<{ text: string; options: string[] } | null>(null);
  const [askAnswer, setAskAnswer] = useState<string | null>(null);

  // ── Loupe du tableau : zoom sur un endroit précis + déplacement ──
  const [zoom, setZoom] = useState(1);
  const [pan, setPanState] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  // ── Mode plein écran « cours magistral » ──
  // Le tableau reste dans la séance par défaut : le chat et son champ de
  // réponse demeurent accessibles. Le plein écran est un choix explicite de
  // l'élève via le bouton dédié.
  // L'élève peut « lever la main » : le cours se met en pause et il pose sa
  // question au clavier ou à la voix, comme dans une vraie salle de classe.
  const [focus, setFocus] = useState(startFocused);
  useEffect(() => { onFocusChange?.(focus); }, [focus, onFocusChange]);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [askOpen, setAskOpen] = useState(false);
  const [questionText, setQuestionText] = useState('');
  const [listening, setListening] = useState(false);
  const [awaitingReply, setAwaitingReply] = useState(false);
  const language = useSessionStore((s) => s.language);

  const runIdRef = useRef(0);
  const playingRef = useRef(true);
  const speedRef = useRef(1);
  const keyRef = useRef(0);
  const textZoneRef = useRef<HTMLDivElement>(null);
  const stepCounterRef = useRef(0);
  const soundOnRef = useRef(true);
  // Horloge d'écriture de la ligne en cours (id de setInterval).
  const revealClockRef = useRef<number | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef(1);
  const panRef = useRef({ x: 0, y: 0 });
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const pinchRef = useRef<{ dist: number; zoom: number } | null>(null);
  const panDragRef = useRef<{ startX: number; startY: number; panX: number; panY: number } | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const replyBaselineRef = useRef<string | null>(null);
  const questionFieldRef = useRef<HTMLInputElement>(null);
  // Résout la promesse sur laquelle le script attend la réponse de l'élève.
  const askResolveRef = useRef<(() => void) | null>(null);
  // Lecture audio en cours (notre voix) + langue de la session, lues depuis
  // le moteur de lecture sans le faire dépendre du cycle de rendu React.
  const voiceHandleRef = useRef<BoardSpeakHandle | null>(null);
  /** Parole enregistrée qui se dit PENDANT l'écriture (narrate `background`) :
   *  tant qu'elle court, le tableau écrit sans prendre la parole lui-même. */
  const paroleDeFondRef = useRef<Promise<void> | null>(null);
  const langRef = useRef<'fr' | 'ar' | 'mixed'>('fr');
  const drawZoneRef = useRef<HTMLDivElement>(null);
  // Script en cours, avec ou sans voix : le professeur explique avec ses mains.
  useEffect(() => {
    if (!script || !playing || finished || awaitingReply) return;
    return boardExplaining.begin();
  }, [script, playing, finished, awaitingReply]);
  // Zoom piloté par le prof — via ref car défini après play() dans le fichier.
  const zoomToPointRef = useRef<(x: number, y: number, s: number) => void>(() => {});
  // État de la voix du chat, vu depuis la boucle de lecture (voir plus bas).
  const audioActiveRef = useRef(false);
  const audioStartedRef = useRef(false);
  const audioEndedRef = useRef(false);
  /** Instant au-delà duquel on démarre même sans voix (ms, horloge perf). */
  const startDeadlineRef = useRef(0);

  playingRef.current = playing;
  speedRef.current = speed;

  // ── Synchronisation écriture ↔ parole ──────────────────────────────
  //
  // Le tableau avance UNIQUEMENT pendant que la voix du chat parle. Trois
  // garde-fous, chacun pour une panne réelle :
  //
  //  • `audioStartedRef` — avant le premier son, on patiente. Sinon le script
  //    s'écrivait en entier pendant les ~10 s de synthèse, et l'élève voyait
  //    tout le tableau puis entendait le cours par-dessus un tableau fini.
  //  • `audioEndedRef` — une fois la voix terminée, on déroule librement le
  //    reste : le texte du chat est plus court que le script, et geler le
  //    tableau à mi-chemin serait pire que de le finir sans voix.
  //  • `startDeadlineRef` — si aucun son n'arrive (TTS coupé, tunnel mort,
  //    autoplay refusé), on démarre quand même après ce délai. Un tableau
  //    silencieux vaut mieux qu'un tableau figé.
  audioActiveRef.current = audioActive;
  if (audioActive && !audioStartedRef.current) audioStartedRef.current = true;
  if (!audioActive && audioStartedRef.current) audioEndedRef.current = true;
  // `voiceEnabled=false` : le script est trop maigre pour porter le cours,
  // c'est l'audio du chat qui narre — le tableau doit rester muet, sinon
  // deux voix se superposeraient.
  soundOnRef.current = soundOn && voiceEnabled;
  langRef.current = language;

  // La voix vient du serveur : elle est toujours disponible, quel que soit le
  // navigateur (plus de dépendance à la synthèse Web Speech). Le bouton est
  // masqué quand c'est le chat qui porte la narration : le tableau n'a alors
  // aucune voix à couper.
  const canSpeak = voiceEnabled;

  // La zone de dessin s'ouvre pour un croquis à la craie COMME pour une
  // figure de moteur : les deux y vivent, et une figure sans zone où se poser
  // ne s'afficherait nulle part.
  const hasDrawSteps = Array.isArray(script?.steps) && script.steps.some(
    s => (s?.action === 'draw' && Array.isArray(s.elements) && s.elements.length > 0)
      // ⚠️ Les QUATRE formes de figure comptent. La liste n'en connaissait que
      // deux : une planche ou une simulation arrivait sans zone où se poser, et
      // ne s'affichait donc nulle part — ni erreur, ni cadre vide, rien.
      || (s?.action === 'figure' && (!!s.scientific || !!s.schema_id || !!s.image?.url || !!s.simulation?.url))
      || (s?.action === 'bloc' && ['graph', 'diagram', 'mindmap'].includes(String(s.line?.type || '')))
  );
  // Une figure seule (la banque du mode libre) : rien à écrire, la figure prend tout le tableau au lieu de laisser
  // une colonne d'écriture vide (« Le professeur prend sa craie… ») sur 40 % de la largeur.
  const figureSeule = sansDefilement && hasDrawSteps && Array.isArray(script?.steps)
    && !script.steps.some(s => s?.action === 'write' || s?.action === 'ask'
      || (s?.action === 'bloc' && !['graph', 'diagram', 'mindmap'].includes(String(s.line?.type || ''))));

  // ── Le titre ne s'affiche pas deux fois ──
  //
  // Il vivait à deux endroits : la pastille de l'en-tête, et la première
  // ligne écrite à la craie. Les trois convertisseurs de `AIWhiteboard` les
  // remplissaient avec le MÊME texte — pour un schéma de la bibliothèque,
  // caractère pour caractère. L'élève lisait donc son titre en haut, puis le
  // voyait s'écrire juste en dessous.
  //
  // C'est la craie qui gagne : elle est plus grande, elle s'écrit devant lui,
  // et c'est ce qu'un professeur souligne au tableau. L'en-tête s'efface
  // quand la ligne existe.
  const titreDejaEcrit = !!script?.title && Array.isArray(script?.steps) && script.steps.some(
    s => s?.action === 'write'
      && ['title', 'subtitle'].includes(String(s.line?.type || ''))
      && memeTitre(s.line?.content, script.title)
  );

  /**
   * Texte réellement prononcé pour un step — `say` s'il existe, sinon la
   * ligne écrite (transcrite) ou la narration.
   *
   * Chaque fragment part avec SA langue. Ce qui est ÉCRIT au tableau est en
   * français — le backend rejette les lignes en arabe avant l'envoi — donc il
   * se lit en français : « R en ohms », pas « R فـ أوم ». L'explication, elle,
   * garde la langue de la séance. Sans cette distinction, une ligne courte et
   * pleine de symboles (« τ = R × C ») pouvait basculer côté darija et les
   * unités sortaient en arabe.
   */
  const spokenTextOf = useCallback((step: LiveStep): { texte: string; langue: 'fr' | 'ar' | 'mixed' }[] => {
    if (!step) return [];
    const fragments: { texte: string; langue: 'fr' | 'ar' | 'mixed' }[] = [];
    if (step.action === 'write' && typeof step.line?.content === 'string') {
      // La ligne d'abord — c'est elle qu'on lit en l'écrivant — puis son
      // explication. Les deux passent par le TTS : les deux se préchargent.
      fragments.push({ texte: step.line.content, langue: LANGUE_DU_TABLEAU });
    } else if ((step.action === 'narrate' || step.action === 'ask') && typeof step.text === 'string') {
      fragments.push({ texte: step.text, langue: langRef.current });
    }
    if (typeof step.say === 'string' && step.say.trim()) {
      fragments.push({ texte: step.say.trim(), langue: langRef.current });
    }
    return fragments.filter(f => f.texte && f.texte.trim());
  }, []);

  /**
   * Prépare l'audio des prochaines répliques pendant que la courante est lue.
   *
   * Le GPU génère à peu près une seconde d'audio par seconde de calcul : sans
   * ce préchargement, le tableau s'arrêterait à chaque ligne le temps de la
   * synthèse. On garde une petite avance (2 répliques) pour ne pas saturer la
   * file d'un coup — le serveur traite un job à la fois.
   */
  const prefetchFrom = useCallback((steps: LiveStep[], fromIndex: number) => {
    // Tableau muet (son coupé, ou narration portée par le chat) : ne pas
    // faire générer un audio qui ne sera jamais joué.
    if (!soundOnRef.current) return;
    // La parole enregistrée couvre ce qui s'écrit : rien d'autre ne sera dit.
    if (paroleDeFondRef.current) return;
    let queued = 0;
    for (let j = fromIndex; j < steps.length && queued < 2; j++) {
      for (const fragment of spokenTextOf(steps[j])) {
        const t = toSpokenText(fragment.texte);
        if (!t) continue;
        boardVoice.prefetch(t, fragment.langue);
        queued += 1;
        if (queued >= 2) break;
      }
    }
  }, [spokenTextOf]);

  // Gardée en ref : `play` est mémoïsé, et rattacher la callback à ses
  // dépendances relancerait le script à chaque rendu du parent.
  const onScriptEndRef = useRef(onScriptEnd);
  onScriptEndRef.current = onScriptEnd;

  /**
   * Le tableau a-t-il le droit d'avancer maintenant ?
   *
   * Il suit la voix du chat : il n'écrit que pendant qu'elle parle. Les trois
   * échappatoires évitent qu'un défaut de voix ne fige le cours (voir la note
   * sur les refs de synchronisation).
   */
  const mayAdvance = useCallback((): boolean => {
    // Le tableau PARLE : il ne peut pas écrire par-dessus la voix du chat,
    // sinon deux professeurs parlent en même temps. Il attend son tour, puis
    // déroule à son propre rythme — celui de sa propre voix.
    //
    // Le délai est le garde-fou du garde-fou : si le drapeau « ça parle »
    // restait coincé à true (audio jamais terminé côté chat), le tableau
    // n'écrirait plus jamais une ligne. Mieux vaut deux voix un instant
    // qu'un cours gelé.
    if (voiceEnabled) {
      return !audioActiveRef.current || performance.now() >= startDeadlineRef.current;
    }
    if (audioActiveRef.current) return true;   // ça parle → on écrit
    if (audioEndedRef.current) return true;    // ça a parlé et c'est fini → on termine
    return performance.now() >= startDeadlineRef.current;  // la voix n'est jamais venue
  }, [voiceEnabled]);

  /**
   * Attend que le chat ait fini de parler avant que le tableau ne commence.
   *
   * `wait()` ne suffit pas : il ne garde que les temporisations, pas le
   * premier `speakAndReveal`. Sans ce sas, le tableau prenait la parole sur
   * la phrase d'introduction du chat — les deux voix ensemble, inaudibles.
   */
  /**
   * Le tableau garde la parole du PREMIER son jusqu'à la fin du script.
   *
   * Sans cette prise continue, la voix du chat — qui arrive plusieurs secondes
   * après le script — se glissait dans le premier silence entre deux lignes :
   * l'élève entendait alors la même leçon dite deux fois, autrement.
   */
  const paroleRef = useRef<null | (() => void)>(null);
  const prendreLaParole = useCallback(() => {
    if (!paroleRef.current) paroleRef.current = voiceFloor.acquire();
  }, []);
  const rendreLaParole = useCallback(() => {
    paroleRef.current?.();
    paroleRef.current = null;
  }, []);

  // ── Le doigt se pose sur ce que la voix dit À CET INSTANT (05/12/2026) ──
  //
  // Il visait toujours la dernière ligne écrite. Or dans la salle du mode libre, le tableau d'un schéma s'écrit
  // EN SILENCE pendant que la voix du chat explique autre chose : le doigt restait sur « Cycle de Krebs » pendant
  // que le prof parlait de la mitochondrie. La phrase dite (celle du tableau quand il explique lui-même, sinon le
  // morceau que la voix du chat joue, publié par la page) choisit la cible : un mot du schéma, une zone du schéma,
  // ou la ligne de craie qu'elle nomme (services/cibleDuDoigt.js). Rien de nommé : il écrit (la plume), sans
  // garder le doigt sur une ligne dont on ne parle pas. Les positions viennent de getBoundingClientRect, relu à
  // chaque image par le tuteur : elles suivent le zoom, le déplacement et le redimensionnement du tableau.
  const [phraseChat, setPhraseChat] = useState<string | null>(voixEnCours.texte);
  useEffect(() => voixEnCours.subscribe(setPhraseChat), []);
  const chercherCible = useCallback((phrase: string): Element | null => {
    const visible = (el: Element | null | undefined): el is Element => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      if (!(r.width > 0 && r.height > 0)) return false;
      // 07/12/2026 (prod, glycolyse) : une étiquette encore transparente (« acide pyruvique » avant la coupure,
      // « glucose » après) a une boîte : le doigt montrait un endroit vide. L'opacité animée compte, parents compris.
      for (let n: Element | null = el; n && n !== drawZoneRef.current && n !== textZoneRef.current; n = n.parentElement) {
        if (parseFloat(getComputedStyle(n).opacity || '1') < 0.2) return false;
      }
      return true;
    };
    const elements = new Map<string, Element>();
    const candidats: { id: string; texte: string; priorite: number }[] = [];
    textZoneRef.current?.querySelectorAll<HTMLElement>('[data-ligne-craie]').forEach((enveloppe, i) => {
      // 08/12/2026 (banc, ADN) : le titre nomme TOUT le cours (« L'ADN : nucléotides, brins antiparallèles… règle de
      // Chargaff ») ; il gagnait contre la ligne précise du schéma (« Chargaff : A = T et C = G »). Jamais visé.
      if (enveloppe.dataset.type === 'title') return;
      const ligne = enveloppe.querySelector('.live-line');
      if (!visible(ligne)) return;
      elements.set(`l${i}`, ligne);
      candidats.push({ id: `l${i}`, texte: ligne.textContent || '', priorite: 1 });
    });
    const zone = drawZoneRef.current;
    if (zone) {
      const schema = figure?.kind === 'schema' ? getSchemaById(figure.id) : undefined;
      zone.querySelectorAll('[data-ann-id]').forEach(groupe => {
        const id = groupe.getAttribute('data-ann-id') || '';
        const annotation = schema?.annotations.find(a => a.id === id);
        const forme = groupe.querySelector('rect') || groupe;
        if (!annotation || !visible(forme)) return;
        elements.set(`z${id}`, forme);
        candidats.push({ id: `z${id}`, texte: `${annotation.label} ${annotation.cle || ''}`, priorite: 2 });
      });
      zone.querySelectorAll('svg text').forEach((mot, i) => {
        const texte = (mot.textContent || '').trim();
        if (!texte || texte.length > 40 || !visible(mot)) return;
        elements.set(`t${i}`, mot);
        candidats.push({ id: `t${i}`, texte, priorite: 3 });
      });
    }
    const choisi = choisirCible(phrase, candidats);
    return choisi ? elements.get(choisi) || null : null;
  }, [figure]);
  useEffect(() => {
    if (erasingZone || (!playing && !finished)) { focusProfessor(null); return; }
    // Le tableau a la parole : seule SA phrase compte ; sinon c'est le morceau que la voix du chat joue.
    const tableauParle = !!paroleRef.current && !finished;
    const phrase = phraseTableau || (tableauParle ? null : phraseChat);
    // 07/12/2026 (banc, glycolyse) : la phrase arrive pendant que la figure se dessine (calques en fondu) : rien
    // de visible à montrer à cet instant, et le doigt ne cherchait plus avant l'étape suivante (3 s de retard sur
    // « le glucose »). Tant que la phrase dure sans cible, il recherche toutes les 300 ms.
    let relance = 0;
    const frame = requestAnimationFrame(() => {
      if (phrase) {
        const cible = chercherCible(phrase);
        if (cible) { focusProfessor(cible); return; }
        let essais = 0;
        relance = window.setInterval(() => {
          const trouvee = chercherCible(phrase);
          if (trouvee) focusProfessor(trouvee);
          if (trouvee || ++essais > 20) window.clearInterval(relance);
        }, 300);
      }
      if (finished) { focusProfessor(null); return; }
      const action = script?.steps?.[stepIndex]?.action;
      const drawing = action === 'draw' || action === 'figure' || (action === 'zoom' && script?.steps?.[stepIndex]?.target !== 'text');
      const lines = textZoneRef.current?.querySelectorAll<HTMLElement>('.live-line');
      const derniere = lines?.[lines.length - 1] || null;
      if (!tableauParle && (phrase || !voiceEnabled)) {
        // Le tableau écrit en silence pendant qu'une autre voix parle : il tient la craie le temps d'écrire, puis
        // rend la main ; il ne montre ni la figure entière ni la ligne finie, dont la voix ne parle pas.
        focusProfessor(drawing ? null : derniere, { ecritureSeule: true });
        return;
      }
      focusProfessor(drawing ? drawZoneRef.current : derniere);
    });
    return () => { cancelAnimationFrame(frame); window.clearInterval(relance); focusProfessor(null); };
  }, [written, drawn, figure, stepIndex, playing, finished, erasingZone, script, phraseChat, phraseTableau, voiceEnabled, chercherCible]);

  const attendreLeSilence = useCallback(async (runId: number): Promise<boolean> => {
    if (!voiceEnabled) return true;
    const limite = performance.now() + 20000;   // le chat n'est jamais venu
    while (audioActiveRef.current && performance.now() < limite) {
      await new Promise(r => setTimeout(r, 80));
      if (runId !== runIdRef.current) return false;
    }
    return runId === runIdRef.current;
  }, [voiceEnabled]);

  // Attente "consciente" : respecte pause + vitesse + annulation + la voix
  const wait = useCallback(async (ms: number, runId: number): Promise<boolean> => {
    let remaining = ms;
    while (remaining > 0) {
      await new Promise(r => setTimeout(r, 50));
      if (runId !== runIdRef.current) return false;
      if (playingRef.current && mayAdvance()) remaining -= 50 * speedRef.current;
    }
    return runId === runIdRef.current;
  }, [mayAdvance]);

  /**
   * Dit une ligne avec NOTRE voix (modèle serveur) en pilotant sa révélation.
   *
   * ⚠️ La synthèse du navigateur n'est plus utilisée : elle ne sait pas dire
   * la darija (elle la lit avec une voix MSA robotique, quand elle ne refuse
   * pas), alors que notre modèle est entraîné exactement pour ça. Le tableau
   * demande donc chaque fragment au serveur et joue le WAV reçu.
   *
   * L'écriture est portée par une horloge (durée estimée), RECALÉE en continu
   * sur la position réelle de lecture de l'audio. L'horloge reste nécessaire :
   * elle couvre le temps de génération avant le premier son, et prend le
   * relais si la voix échoue — sans elle, la ligne resterait figée.
   *
   * Retourne true si la parole a porté l'animation, false s'il faut retomber
   * sur l'animation minutée (son coupé, serveur indisponible, ligne muette).
   */
  const speakAndReveal = useCallback(async (
    raw: string,
    runId: number,
    langue: 'fr' | 'ar' | 'mixed' = langRef.current,
    urlPrete?: string | null,
  ): Promise<boolean> => {
    if (!soundOnRef.current) return false;
    const spoken = toSpokenText(raw);
    if (!spoken) return false;

    const rate = speedRef.current;
    // Durée présumée de la phrase ; recalibrée sur l'audio dès qu'il démarre.
    let estimatedMs = Math.max(600, estimateSpeechMs(spoken, rate));
    let elapsed = 0;
    let revealNow = 0;
    let done = false;
    let last = performance.now();

    setVoiceReveal(0);

    // Horloge d'écriture : avance en continu, se fige quand l'élève met en
    // pause, et ne dépasse jamais 99 % avant la fin réelle de la parole.
    // ⚠️ setInterval, PAS requestAnimationFrame : rAF s'arrête net dès que
    // l'onglet passe en arrière-plan ou que le navigateur suspend le rendu —
    // l'écriture restait alors gelée, puis tout apparaissait d'un coup.
    //
    // ⚠️ L'horloge est gardée EN LOCAL autant que dans la ref partagée. La ref
    // ne désigne qu'une seule horloge à la fois : quand un script est annulé
    // pendant qu'il parle, son `speakAndReveal` continue de tourner en fond et
    // finit APRÈS que le script suivant a démarré. Il arrêtait alors l'horloge
    // du NOUVEAU script, dont l'écriture ne repartait plus jamais — le tableau
    // restait figé sur sa première ligne, « Explication terminée » affiché, et
    // la figure qui suivait n'arrivait pas. Chacun n'arrête que la sienne.
    const horloge = window.setInterval(() => {
      if (done || runId !== runIdRef.current) return;
      const now = performance.now();
      const dt = now - last;
      last = now;
      if (playingRef.current) elapsed += dt;
      const pct = Math.min(0.99, elapsed / estimatedMs);
      if (pct > revealNow) {
        revealNow = pct;
        setVoiceReveal(pct);
      }
    }, 50);
    revealClockRef.current = horloge;

    const handle = boardVoice.speak(spoken, langue, (ratio) => {
      // ratio >= 1 est le signal de FIN : s'y recaler ferait sauter la ligne
      // à 99 % d'un coup — la rampe de rattrapage s'en charge en douceur.
      if (runId !== runIdRef.current || ratio <= 0 || ratio >= 1) return;
      // Position RÉELLE de lecture : on réaligne l'horloge dessus, sans
      // jamais revenir en arrière.
      const observed = ratio * estimatedMs;
      if (observed > elapsed) elapsed = observed;
      else estimatedMs = Math.max(600, elapsed / Math.max(ratio, 0.01));
    }, prendreLaParole, urlPrete);
    voiceHandleRef.current = handle;
    // L'élève a pu mettre en pause pendant la génération de l'audio.
    if (!playingRef.current) handle.pause();

    const voiceSpoke = await handle.done;
    if (voiceHandleRef.current === handle) voiceHandleRef.current = null;

    // Voix indisponible (serveur muet, lecture refusée) : on laisse l'horloge
    // finir d'écrire lettre après lettre, plutôt que de figer la ligne.
    //
    // La sortie ne dépend PAS que de l'horloge. `elapsed` n'avance que si
    // l'horloge tourne encore ; si elle s'arrête pour une raison quelconque,
    // la condition ne peut plus devenir fausse et la boucle tourne sans fin.
    // Un second compteur, tenu ici même, donne une porte de sortie : au pire
    // la ligne s'affiche d'un coup, ce qui reste infiniment préférable à un
    // tableau qui ne repart jamais.
    if (!voiceSpoke && runId === runIdRef.current) {
      // Le temps compté ici est celui de la LECTURE, pas celui de la montre :
      // un élève qui met en pause doit pouvoir s'arrêter aussi longtemps qu'il
      // veut sans que la ligne se termine toute seule.
      let attendu = 0;
      let dernier = performance.now();
      while (elapsed < estimatedMs && attendu < estimatedMs + 2000) {
        await new Promise(r => setTimeout(r, 60));
        if (runId !== runIdRef.current) break;
        const maintenant = performance.now();
        if (playingRef.current) attendu += maintenant - dernier;
        dernier = maintenant;
      }
    }

    done = true;
    clearInterval(horloge);
    if (revealClockRef.current === horloge) {
      revealClockRef.current = null;
    }
    if (runId !== runIdRef.current) return true;

    // Rattrapage en douceur : la voix et l'estimation ne finissent jamais
    // exactement ensemble. Le reste de la ligne s'écrit en une courte rampe
    // (respectant la pause) au lieu d'apparaître brusquement.
    if (revealNow < 0.97) {
      const rampMs = Math.min(800, 150 + (1 - revealNow) * 700);
      const startPct = revealNow;
      let k = 0;
      let prev = performance.now();
      while (k < 1) {
        await new Promise(r => setTimeout(r, 40));
        if (runId !== runIdRef.current) return true;
        const now = performance.now();
        if (playingRef.current) k = Math.min(1, k + (now - prev) / rampMs);
        prev = now;
        setVoiceReveal(startPct + (1 - startPct) * k);
      }
    }
    setVoiceReveal(1);
    return true;
  }, [prendreLaParole]);

  /**
   * Dit une phrase SANS rien écrire — le professeur explique ce qui est déjà
   * au tableau. Retourne false si le script a été annulé entre-temps.
   */
  const dire = useCallback(async (raw: string, runId: number): Promise<boolean> => {
    if (!soundOnRef.current) return runId === runIdRef.current;
    const spoken = toSpokenText(raw);
    if (!spoken) return runId === runIdRef.current;
    const handle = boardVoice.speak(spoken, langRef.current, undefined, prendreLaParole);
    voiceHandleRef.current = handle;
    if (!playingRef.current) handle.pause();
    await handle.done;
    if (voiceHandleRef.current === handle) voiceHandleRef.current = null;
    return runId === runIdRef.current;
  }, [prendreLaParole]);

  // Moteur de lecture séquentielle du script
  const play = useCallback(async (steps: LiveStep[], runId: number) => {
    // Un cours rédigé arrive avec sa narration déjà enregistrée (voix du
    // professeur, vérifiée et publiée). C'est elle qui porte le contenu : le
    // tableau prend la parole tout de suite, sans attendre que le chat ait
    // fini d'annoncer — l'élève attendait sinon toute l'ouverture du chat avant
    // d'entendre le professeur, et les deux voix se chevauchaient.
    const narrationEnregistree = steps.some(
      step => step && step.action === 'narrate' && !!step.audio_url,
    );
    if (narrationEnregistree) {
      prendreLaParole();
    } else if (!(await attendreLeSilence(runId))) {
      // Le chat annonce, le tableau enchaîne. Jamais les deux ensemble.
      return;
    }
    paroleDeFondRef.current = null;
    // Une parole de fond doit être finie avant que le tableau ne reprenne la
    // parole lui-même : `boardVoice.speak` coupe la réplique en cours.
    const attendreLaParoleDeFond = async (): Promise<boolean> => {
      if (paroleDeFondRef.current) await paroleDeFondRef.current;
      return runId === runIdRef.current;
    };
    for (let i = 0; i < steps.length; i++) {
      if (runId !== runIdRef.current) return;
      const step = steps[i];
      if (!step || typeof step !== 'object') continue;
      setStepIndex(i);
      // Le professeur prépare déjà ce qu'il dira ensuite.
      prefetchFrom(steps, i + 1);

      switch (step.action) {
        case 'write': {
          const line = step.line;
          if (!line || typeof line.content !== 'string') break;
          const isStep = (line.type || '') === 'step';
          if (isStep) stepCounterRef.current += 1;

          // DEUX temps, comme un prof devant sa caméra : il LIT la ligne en
          // l'écrivant, puis il l'EXPLIQUE, la ligne entière sous les yeux
          // de l'élève.
          //
          // Avant, `say` REMPLAÇAIT la lecture : ce qui était écrit au
          // tableau n'était jamais prononcé, et l'élève devait deviner tout
          // seul le lien entre la ligne française et l'explication en darija.
          const explication = typeof step.say === 'string' ? step.say.trim() : '';
          const willSpeak = soundOnRef.current && !paroleDeFondRef.current && !!toSpokenText(line.content);

          const entry: WrittenEntry = {
            key: ++keyRef.current,
            line,
            // En mode voix la durée n'est pas connue à l'avance : la
            // révélation est pilotée par speakAndReveal.
            revealMs: willSpeak ? 0 : writeDuration(line.content) / speedRef.current,
            voiceDriven: willSpeak,
            stepNumber: isStep ? stepCounterRef.current : undefined,
          };
          setWritten(prev => [...prev, entry]);

          if (willSpeak) {
            // Temps 1 — il lit ce qu'il écrit. C'est CETTE ligne (et aucune
            // autre) que la voix révèle, lettre après lettre.
            setVoiceKey(entry.key);
            // En FRANÇAIS : c'est la langue de ce qui est écrit. Les unités
            // (« ohms », « farads », « secondes ») et les relations se disent
            // donc telles que l'élève les lira le jour du BAC.
            const spoke = await speakAndReveal(line.content, runId, LANGUE_DU_TABLEAU);
            if (runId !== runIdRef.current) return;
            setVoiceKey(null);
            if (!spoke) {
              // La voix a échoué au dernier moment : on laisse le temps de lire.
              if (!(await wait(estimateSpeechMs(toSpokenText(line.content)), runId))) return;
            }
            // Temps 2 — il explique. Rien ne s'écrit pendant ce temps-là :
            // l'élève regarde la ligne finie et écoute ce qu'elle veut dire.
            if (explication) {
              // Il explique la ligne : le doigt va sur ce que l'explication nomme (le schéma, sinon la ligne).
              setPhraseTableau(explication);
              const suite = await dire(explication, runId);
              setPhraseTableau(null);
              if (!suite) return;
            }
            if (!(await wait(250, runId))) return;
          } else {
            if (!(await wait(entry.revealMs * speedRef.current + 300, runId))) return;
          }
          break;
        }
        case 'draw': {
          const els = Array.isArray(step.elements) ? step.elements.filter(e => e && e.type) : [];
          if (els.length === 0) break;
          const spd = speedRef.current;
          const cles = els.map(() => ++keyRef.current);
          // La place de chaque mot dépend de ce qui est DÉJÀ au tableau : elle
          // se calcule donc à partir de `prev`, pas d'une salve isolée.
          setDrawn(prev => [
            ...prev,
            ...poserLaSalve(
              prev, els,
              i => cles[i],
              j => (j * DRAW_ELEMENT_STAGGER) / spd,
              DRAW_ELEMENT_MS / spd,
            ),
          ]);
          const drawTotal = els.length * DRAW_ELEMENT_STAGGER + DRAW_ELEMENT_MS;
          // Le prof commente son croquis pendant qu'il le trace (`say` sur le
          // step draw) : la voix et le tracé courent en parallèle, et on
          // attend la fin du plus long des deux avant de continuer.
          const toSayDraw = typeof step.say === 'string' ? step.say.trim() : '';
          const spokenDraw = toSayDraw && soundOnRef.current ? toSpokenText(toSayDraw) : '';
          if (spokenDraw) {
            if (!(await attendreLaParoleDeFond())) return;
            const handle = boardVoice.speak(spokenDraw, langRef.current, undefined, prendreLaParole);
            voiceHandleRef.current = handle;
            if (!playingRef.current) handle.pause();
            const [, waited] = await Promise.all([handle.done, wait(drawTotal, runId)]);
            if (voiceHandleRef.current === handle) voiceHandleRef.current = null;
            if (!waited || runId !== runIdRef.current) return;
          } else {
            if (!(await wait(drawTotal, runId))) return;
          }
          break;
        }
        case 'bloc': {
          const bloc = step.line as BoardLine | undefined;
          if (!bloc || !bloc.type) break;
          // Une courbe, un diagramme, une carte mentale sont des FIGURES :
          // elles vont à droite. Un tableau, un QCM, une illustration sont du
          // contenu à lire et à répondre : ils rejoignent la colonne de
          // gauche, à leur tour, comme une ligne écrite de plus.
          if (bloc.type === 'graph' || bloc.type === 'diagram' || bloc.type === 'mindmap') {
            setFigure({ kind: 'bloc', line: bloc });
          } else {
            setWritten(prev => [...prev, { key: ++keyRef.current, line: bloc as any, revealMs: 0 }]);
          }
          const ditBloc = typeof step.say === 'string' ? step.say.trim() : '';
          if (ditBloc && soundOnRef.current && !paroleDeFondRef.current) {
            const handle = boardVoice.speak(toSpokenText(ditBloc), langRef.current, undefined, prendreLaParole);
            voiceHandleRef.current = handle;
            if (!playingRef.current) handle.pause();
            const [, waited] = await Promise.all([handle.done, wait(900, runId)]);
            if (voiceHandleRef.current === handle) voiceHandleRef.current = null;
            if (!waited || runId !== runIdRef.current) return;
          } else if (!(await wait(1800, runId))) {
            return;
          }
          break;
        }
        case 'figure': {
          if (step.schema_id) {
            setFigure({ kind: 'schema', id: step.schema_id, highlights: step.highlights });
          } else if (step.scientific) {
            setFigure({ kind: 'scientific', spec: step.scientific });
          } else if (step.image?.url) {
            setFigure({ kind: 'image', url: step.image.url, alt: step.image.alt, caption: step.image.caption });
          } else if (step.simulation?.url) {
            setFigure({ kind: 'simulation', url: step.simulation.url, caption: step.simulation.caption });
          } else {
            break;
          }
          // Le professeur commente ce qu'il vient de poser. Sans commentaire,
          // on laisse le temps de la regarder : une figure qui apparaît et
          // disparaît aussitôt n'apprend rien. Une simulation, elle, tourne
          // toute seule — on lui laisse le double.
          const dit = typeof step.say === 'string' ? step.say.trim() : '';
          const animee = step.scientific?.engine === 'matter'
            || step.scientific?.engine === 'preset'
            || step.scientific?.engine === 'three'
            || !!step.simulation?.url;
          if (dit && soundOnRef.current) {
            if (!(await attendreLaParoleDeFond())) return;
            setPhraseTableau(dit);
            const handle = boardVoice.speak(toSpokenText(dit), langRef.current, undefined, prendreLaParole);
            voiceHandleRef.current = handle;
            if (!playingRef.current) handle.pause();
            const [, waited] = await Promise.all([
              handle.done,
              wait(animee ? 3500 : 1200, runId),
            ]);
            setPhraseTableau(null);
            if (voiceHandleRef.current === handle) voiceHandleRef.current = null;
            if (!waited || runId !== runIdRef.current) return;
          } else if (!(await wait(
            // Le professeur parle déjà : il pose la figure et enchaîne sur l'écrit.
            paroleDeFondRef.current ? 700 : animee ? 4500 : 2200,
            runId,
          ))) {
            return;
          }
          break;
        }
        case 'erase': {
          const zone = step.zone === 'text' || step.zone === 'draw' ? step.zone : 'all';
          setErasingZone(zone);
          if (!(await wait(ERASE_MS, runId))) return;
          if (runId !== runIdRef.current) return;
          if (zone === 'text' || zone === 'all') { setWritten([]); stepCounterRef.current = 0; }
          if (zone === 'draw' || zone === 'all') { setDrawn([]); setFigure(null); }
          setErasingZone(null);
          if (!(await wait(250, runId))) return;
          break;
        }
        case 'pause': {
          const d = typeof step.duration === 'number' ? clampMs(step.duration, 200, 8000) : 900;
          if (!(await wait(d, runId))) return;
          break;
        }
        case 'narrate': {
          if (typeof step.text === 'string' && step.text.trim()) {
            const text = step.text.trim();
            setNarration(text);
            if (step.background && step.audio_url) {
              if (!(await attendreLaParoleDeFond())) return;
              if (soundOnRef.current) {
                const handle = boardVoice.speak(
                  toSpokenText(text) || text, langRef.current, undefined, prendreLaParole, step.audio_url,
                );
                voiceHandleRef.current = handle;
                if (!playingRef.current) handle.pause();
                const enCours: Promise<void> = handle.done.then(() => {
                  if (voiceHandleRef.current === handle) voiceHandleRef.current = null;
                  if (paroleDeFondRef.current === enCours) paroleDeFondRef.current = null;
                });
                paroleDeFondRef.current = enCours;
              }
              break;
            }
            if (soundOnRef.current) setPhraseTableau(text);
            const spoke = await speakAndReveal(text, runId, langRef.current, step.audio_url);
            setPhraseTableau(null);
            if (runId !== runIdRef.current) return;
            // Son coupé ou voix indisponible : on laisse le temps de lire.
            if (!spoke && !(await wait(narrateDuration(text), runId))) return;
          }
          break;
        }
        case 'ask': {
          // Le professeur pose une question et S'ARRÊTE : le cours ne reprend
          // que quand l'élève répond (bouton), demande à continuer, ou pose sa
          // propre question — comme dans une vraie classe.
          const text = typeof step.text === 'string' ? step.text.trim() : '';
          if (!text) break;
          const options = Array.isArray(step.options)
            ? step.options.filter((o): o is string => typeof o === 'string' && !!o.trim()).map(o => o.trim()).slice(0, 4)
            : [];
          if (!(await attendreLaParoleDeFond())) return;
          setPendingAsk({ text, options });
          setAskAnswer(null);
          const toAsk = typeof step.say === 'string' && step.say.trim() ? step.say.trim() : text;
          await speakAndReveal(toAsk, runId);
          if (runId !== runIdRef.current) return;
          await new Promise<void>(resolve => { askResolveRef.current = resolve; });
          if (runId !== runIdRef.current) return;
          setPendingAsk(null);
          setAskAnswer(null);
          break;
        }
        case 'zoom': {
          // Le professeur zoome lui-même sur une partie du tableau pour
          // concentrer l'attention (scale 1 = retour au tableau entier).
          const rawScale = typeof step.scale === 'number' ? step.scale : 2;
          const scale = Math.max(1, Math.min(4, rawScale));
          const vp = viewportRef.current;
          if (vp) {
            if (scale <= 1.01) {
              zoomToPointRef.current(0, 0, 1);
            } else {
              const vr = vp.getBoundingClientRect();
              let sx = vr.width / 2, sy = vr.height / 2;
              const target = step.target === 'text' ? 'text' : 'draw';
              if (target === 'draw' && drawZoneRef.current) {
                // Coordonnées croquis (0-500 × 0-400, viewBox `meet` centré)
                // → pixels écran relatifs au viewport.
                const zr = drawZoneRef.current.getBoundingClientRect();
                const s = Math.min(zr.width / 500, zr.height / 400) || 1;
                const px = Math.max(0, Math.min(500, step.x ?? 250));
                const py = Math.max(0, Math.min(400, step.y ?? 200));
                sx = zr.left - vr.left + (zr.width - 500 * s) / 2 + px * s;
                sy = zr.top - vr.top + (zr.height - 400 * s) / 2 + py * s;
              } else if (target === 'text' && textZoneRef.current) {
                // Vise la dernière ligne écrite.
                const lines = textZoneRef.current.querySelectorAll('.live-line');
                const lastLine = lines[lines.length - 1] as HTMLElement | undefined;
                if (lastLine) {
                  const lr = lastLine.getBoundingClientRect();
                  sx = lr.left - vr.left + Math.min(lr.width, 240) / 2;
                  sy = lr.top - vr.top + lr.height / 2;
                }
              }
              // Écran → coordonnées non transformées du contenu.
              const cx = (sx - panRef.current.x) / zoomRef.current;
              const cy = (sy - panRef.current.y) / zoomRef.current;
              zoomToPointRef.current(cx, cy, scale);
            }
          }
          const zsay = typeof step.say === 'string' ? step.say.trim() : '';
          if (zsay) {
            if (!(await attendreLaParoleDeFond())) return;
            const spoke = await speakAndReveal(zsay, runId);
            if (runId !== runIdRef.current) return;
            if (!spoke && !(await wait(narrateDuration(zsay), runId))) return;
          } else {
            if (!(await wait(900, runId))) return;
          }
          break;
        }
        default:
          break;
      }
    }
    // Le tableau est écrit ; le professeur finit sa phrase avant de rendre la main.
    if (!(await attendreLaParoleDeFond())) return;
    // Script terminé : le chat peut de nouveau se faire entendre.
    rendreLaParole();
    if (runId === runIdRef.current) {
      setFinished(true);
      onScriptEndRef.current?.();
    }
  }, [wait, speakAndReveal, prefetchFrom, prendreLaParole, rendreLaParole, attendreLeSilence]);

  // (Re)démarrage quand un nouveau script arrive
  useEffect(() => {
    const runId = ++runIdRef.current;
    setWritten([]);
    setDrawn([]);
    setFigure(null);
    setNarration(null);
    setErasingZone(null);
    setFinished(false);
    setStepIndex(0);
    setPlaying(true);
    setVoiceReveal(1);
    stepCounterRef.current = 0;
    // Nouveau cours : on conserve le choix d'affichage de l'élève. Forcer le
    // plein écran à chaque réponse recouvrait le chat juste au moment où il
    // devait répondre.
    setAskOpen(false);
    setQuestionText('');
    setAwaitingReply(false);
    setVoiceKey(null);
    setPendingAsk(null);
    setAskAnswer(null);
    askResolveRef.current?.();
    askResolveRef.current = null;

    // Nouveau tour : on réarme la synchronisation sur la voix. Le script
    // patiente jusqu'au premier son — sauf si aucun ne vient dans les 15 s,
    // auquel cas il se déroule en silence plutôt que de rester figé. Ce délai
    // couvre largement la synthèse (≈ 1 s de calcul par seconde d'audio).
    audioStartedRef.current = false;
    audioEndedRef.current = false;
    startDeadlineRef.current = performance.now() + 15000;

    // Le tableau prend la parole : on coupe la voix du chat pour ce tour,
    // sinon deux voix se superposent (le backend lit déjà la réponse).
    voiceHandleRef.current?.stop();
    voiceHandleRef.current = null;
    boardVoice.stop();

    if (script && Array.isArray(script.steps) && script.steps.length > 0) {
      // La voix vient du serveur : plus besoin d'attendre la liste des voix
      // du navigateur, le cours démarre immédiatement. On lance en revanche
      // la génération des premières répliques pour que le professeur n'ait
      // pas à marquer un temps d'arrêt entre chaque ligne.
      prefetchFrom(script.steps, 0);
      play(script.steps, runId);
    }
    return () => {
      runIdRef.current += 1;
      voiceHandleRef.current?.stop();
      voiceHandleRef.current = null;
      boardVoice.stop();
      rendreLaParole();
      if (revealClockRef.current !== null) {
        clearInterval(revealClockRef.current);
        revealClockRef.current = null;
      }
      // Ne jamais laisser le moteur suspendu sur une question sans réponse.
      askResolveRef.current?.();
      askResolveRef.current = null;
    };
  }, [script, play, prefetchFrom]);

  // Pause / reprise : la voix du professeur suit l'état de lecture.
  useEffect(() => {
    const h = voiceHandleRef.current;
    if (!h) return;
    if (playing) {
      // Reprise après une question : le tableau reprend la parole qu'il avait rendue.
      prendreLaParole();
      h.resume();
    } else h.pause();
  }, [playing, prendreLaParole]);

  // Couper le son doit faire taire la ligne en cours immédiatement.
  useEffect(() => {
    if (!soundOn) {
      voiceHandleRef.current?.stop();
      voiceHandleRef.current = null;
      boardVoice.stop();
      // Son coupé : le tableau n'a plus la parole, le chat la reprend.
      rendreLaParole();
    }
  }, [soundOn, rendreLaParole]);

  // Auto-scroll de la zone d'écriture
  useEffect(() => {
    const zone = textZoneRef.current;
    if (zone) zone.scrollTo({ top: zone.scrollHeight, behavior: 'smooth' });
  }, [written.length]);

  // ⏭ Aller à la fin : état final calculé d'un coup
  const skipToEnd = useCallback(() => {
    runIdRef.current += 1;
    voiceHandleRef.current?.stop();
    voiceHandleRef.current = null;
    boardVoice.stop();
    rendreLaParole();
    if (revealClockRef.current !== null) {
      clearInterval(revealClockRef.current);
      revealClockRef.current = null;
    }
    askResolveRef.current?.();
    askResolveRef.current = null;
    setPendingAsk(null);
    setAskAnswer(null);
    setVoiceKey(null);
    setVoiceReveal(1);
    const finalWritten: WrittenEntry[] = [];
    const finalDrawn: DrawnEntry[] = [];
    let finalFigure: OccupantDuDessin | null = null;
    let lastNarration: string | null = null;
    let stepNo = 0;
    (script?.steps || []).forEach(step => {
      if (!step) return;
      if (step.action === 'write' && step.line?.content !== undefined) {
        const isStep = (step.line.type || '') === 'step';
        if (isStep) stepNo += 1;
        finalWritten.push({ key: ++keyRef.current, line: step.line, revealMs: 0, stepNumber: isStep ? stepNo : undefined });
      } else if (step.action === 'draw' && Array.isArray(step.elements)) {
        const els = step.elements.filter(el => el && el.type);
        // Même relecture qu'en direct : sauter à la fin ne doit pas empiler les
        // mots les uns sur les autres.
        finalDrawn.push(...poserLaSalve(finalDrawn, els, () => ++keyRef.current, () => 0, 0));
      } else if (step.action === 'figure' && (step.scientific || step.schema_id || step.image?.url || step.simulation?.url)) {
        finalFigure = step.schema_id
          ? { kind: 'schema', id: step.schema_id, highlights: step.highlights }
          : step.scientific
          ? { kind: 'scientific', spec: step.scientific }
          : step.image?.url
          ? { kind: 'image', url: step.image.url, alt: step.image.alt, caption: step.image.caption }
          : { kind: 'simulation', url: step.simulation!.url, caption: step.simulation!.caption };
      } else if (step.action === 'bloc' && step.line?.type) {
        const t = step.line.type;
        if (t === 'graph' || t === 'diagram' || t === 'mindmap') {
          finalFigure = { kind: 'bloc', line: step.line as BoardLine };
        } else {
          finalWritten.push({ key: ++keyRef.current, line: step.line!, revealMs: 0 });
        }
      } else if (step.action === 'erase') {
        const zone = step.zone === 'text' || step.zone === 'draw' ? step.zone : 'all';
        if (zone === 'text' || zone === 'all') { finalWritten.length = 0; stepNo = 0; }
        if (zone === 'draw' || zone === 'all') { finalDrawn.length = 0; finalFigure = null; }
      } else if (step.action === 'narrate' && step.text) {
        lastNarration = step.text;
      }
    });
    setWritten(finalWritten);
    setDrawn(finalDrawn);
    setFigure(finalFigure);
    setNarration(lastNarration);
    setErasingZone(null);
    setFinished(true);
    onScriptEndRef.current?.();
    setStepIndex(Math.max(0, (script?.steps?.length || 1) - 1));
  }, [script]);

  // ↻ Rejouer
  const replay = useCallback(() => {
    const runId = ++runIdRef.current;
    voiceHandleRef.current?.stop();
    voiceHandleRef.current = null;
    boardVoice.stop();
    if (revealClockRef.current !== null) {
      clearInterval(revealClockRef.current);
      revealClockRef.current = null;
    }
    askResolveRef.current?.();
    askResolveRef.current = null;
    setPendingAsk(null);
    setAskAnswer(null);
    setVoiceKey(null);
    setWritten([]);
    setDrawn([]);
    setFigure(null);
    setNarration(null);
    setErasingZone(null);
    setFinished(false);
    setStepIndex(0);
    setPlaying(true);
    setVoiceReveal(1);
    stepCounterRef.current = 0;
    if (script?.steps?.length) play(script.steps, runId);
  }, [script, play]);

  // ── Loupe : zoomer/dézoomer sur un point donné ────────────────────
  // Le point visé (curseur, double-clic, milieu du pincement) reste fixe à
  // l'écran pendant le changement d'échelle, comme une loupe posée sur le
  // tableau. Le déplacement est borné : on ne sort jamais du tableau.

  const clampPan = useCallback((x: number, y: number, z: number) => {
    const el = viewportRef.current;
    if (!el || z <= 1) return { x: 0, y: 0 };
    const minX = el.clientWidth * (1 - z);
    const minY = el.clientHeight * (1 - z);
    return { x: Math.min(0, Math.max(minX, x)), y: Math.min(0, Math.max(minY, y)) };
  }, []);

  const applyZoom = useCallback((next: number, cx: number, cy: number) => {
    const z = zoomRef.current;
    const nz = Math.min(4, Math.max(1, next));
    const ratio = nz / z;
    const p = panRef.current;
    const cl = clampPan(cx - (cx - p.x) * ratio, cy - (cy - p.y) * ratio, nz);
    zoomRef.current = nz;
    panRef.current = cl;
    setZoom(nz);
    setPanState(cl);
  }, [clampPan]);

  const zoomBy = useCallback((factor: number) => {
    const el = viewportRef.current;
    if (!el) return;
    applyZoom(zoomRef.current * factor, el.clientWidth / 2, el.clientHeight / 2);
  }, [applyZoom]);

  const resetZoom = useCallback(() => applyZoom(1, 0, 0), [applyZoom]);

  // Zoom du PROFESSEUR : centre le point visé (coordonnées non transformées
  // du contenu) au milieu du viewport — c'est le geste « regardez ici ».
  const zoomToPoint = useCallback((contentX: number, contentY: number, scale: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const nz = Math.min(4, Math.max(1, scale));
    const cl = clampPan(el.clientWidth / 2 - contentX * nz, el.clientHeight / 2 - contentY * nz, nz);
    zoomRef.current = nz;
    panRef.current = cl;
    setZoom(nz);
    setPanState(cl);
  }, [clampPan]);
  useEffect(() => { zoomToPointRef.current = zoomToPoint; }, [zoomToPoint]);

  // Réponse de l'élève à la question du professeur (step `ask`).
  const answerAsk = useCallback((option?: string) => {
    if (option) {
      setAskAnswer(option);
      // Laisse l'élève voir son choix, puis le cours reprend : la suite du
      // script donne la correction.
      window.setTimeout(() => {
        askResolveRef.current?.();
        askResolveRef.current = null;
      }, 500);
    } else {
      askResolveRef.current?.();
      askResolveRef.current = null;
    }
  }, []);

  // Ctrl+molette (= pincement sur pavé tactile) : zoom centré sur le curseur.
  // Molette simple quand on est déjà zoomé : déplacement du tableau.
  // Listener natif obligatoire : React attache `wheel` en mode passif,
  // ce qui rend preventDefault() inopérant et ferait zoomer toute la page.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && zoomRef.current === 1) return; // laisse défiler le texte
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      if (e.ctrlKey) {
        applyZoom(zoomRef.current * Math.exp(-e.deltaY * 0.0015), e.clientX - rect.left, e.clientY - rect.top);
      } else {
        const cl = clampPan(panRef.current.x - e.deltaX, panRef.current.y - e.deltaY, zoomRef.current);
        panRef.current = cl;
        setPanState(cl);
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [applyZoom, clampPan]);

  // Un doigt (zoomé) = déplacer le tableau ; deux doigts = pincer pour zoomer.
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    const el = viewportRef.current;
    if (!el) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    // setPointerCapture peut lever (pointeur déjà relâché) : ne jamais laisser
    // cette exception empêcher le démarrage du geste.
    const capture = () => { try { el.setPointerCapture?.(e.pointerId); } catch { /* ignore */ } };
    if (pointersRef.current.size === 2) {
      const [a, b] = [...pointersRef.current.values()];
      pinchRef.current = { dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), zoom: zoomRef.current };
      panDragRef.current = null;
      capture();
    } else if (zoomRef.current > 1) {
      panDragRef.current = { startX: e.clientX, startY: e.clientY, panX: panRef.current.x, panY: panRef.current.y };
      setDragging(true);
      capture();
      e.preventDefault();
    }
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const el = viewportRef.current;
    if (!el) return;
    if (pinchRef.current && pointersRef.current.size >= 2) {
      const [a, b] = [...pointersRef.current.values()];
      const dist = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
      const rect = el.getBoundingClientRect();
      applyZoom(
        pinchRef.current.zoom * (dist / pinchRef.current.dist),
        (a.x + b.x) / 2 - rect.left,
        (a.y + b.y) / 2 - rect.top,
      );
    } else if (panDragRef.current) {
      const d = panDragRef.current;
      const cl = clampPan(d.panX + (e.clientX - d.startX), d.panY + (e.clientY - d.startY), zoomRef.current);
      panRef.current = cl;
      setPanState(cl);
    }
  }, [applyZoom, clampPan]);

  const onPointerEnd = useCallback((e: React.PointerEvent) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current = null;
    if (pointersRef.current.size === 0) {
      panDragRef.current = null;
      setDragging(false);
    }
  }, []);

  // Double-clic : zoomer sur CET endroit ; re-double-clic : revenir au tableau entier.
  const onDoubleClick = useCallback((e: React.MouseEvent) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = e.clientX - rect.left, cy = e.clientY - rect.top;
    if (zoomRef.current > 1.01) applyZoom(1, cx, cy);
    else applyZoom(2.2, cx, cy);
  }, [applyZoom]);

  // ── Interface minimale : les commandes s'effacent pendant que le
  // professeur parle, et réapparaissent au moindre geste de l'élève.
  const pokeControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => setControlsVisible(false), 3500);
  }, []);

  useEffect(() => {
    // Hors plein écran, en pause, pendant une question ou à la fin du cours,
    // les commandes restent visibles : on ne masque que pendant l'explication.
    if (!focus || !playing || askOpen || finished) {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      setControlsVisible(true);
      return;
    }
    pokeControls();
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [focus, playing, askOpen, finished, pokeControls]);

  // Raccourcis d'élève : Espace = pause/reprendre, Échap = fermer la question
  // puis quitter le plein écran. (Espace est ignoré pendant la saisie.)
  useEffect(() => {
    if (!focus) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      if (e.key === 'Escape') {
        e.preventDefault();
        if (askOpen) setAskOpen(false);
        else setFocus(false);
      } else if ((e.key === ' ' || e.code === 'Space') && !typing) {
        e.preventDefault();
        setPlaying(p => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focus, askOpen]);

  // ── Lever la main : le cours se met en pause, l'élève pose sa question ──

  const submitQuestion = useCallback((raw: string) => {
    const text = raw.trim();
    if (!text || !onStudentMessage) return;
    // Mémorise la réponse actuelle : seule une NOUVELLE réponse du professeur
    // sera affichée dans la bulle (pas celle d'un tour précédent).
    replyBaselineRef.current = typeof assistantReply === 'string' ? assistantReply : null;
    setAwaitingReply(true);
    setQuestionText('');
    // Le cours est en pause et l'élève attend la réponse du professeur : le
    // tableau rend la parole, sinon la voix de cette réponse (portée par le
    // chat) était jetée à l'arrivée et la réponse restait muette. La ligne en
    // cours reste EN PAUSE (surtout pas arrêtée : le script la croirait finie
    // et filerait jusqu'à la fin du cours) ; la parole est reprise à la reprise.
    setPlaying(false);
    rendreLaParole();
    onStudentMessage(text);
  }, [onStudentMessage, assistantReply, rendreLaParole]);

  const openAsk = useCallback(() => {
    setPlaying(false); // le professeur s'interrompt et écoute
    setAskOpen(true);
    setTimeout(() => questionFieldRef.current?.focus(), 80);
  }, []);

  const closeAsk = useCallback(() => {
    if (listening) {
      try { speechService.stopListening(); } catch { /* noop */ }
    }
    setListening(false);
    setAskOpen(false);
  }, [listening]);

  const toggleVoiceQuestion = useCallback(() => {
    if (listening) {
      try { speechService.stopListening(); } catch { /* noop */ }
      setListening(false);
      return;
    }
    if (!speechService.isRecognitionSupported()) return;
    voiceHandleRef.current?.stop();
    voiceHandleRef.current = null;
    boardVoice.stop(); // couper la voix du prof avant d'ouvrir le micro
    setPlaying(false);
    setListening(true);
    speechService.listen({
      lang: language,
      continuous: false,
      interimResults: true,
      onResult: (text: string, isFinal: boolean) => {
        const t = (text || '').trim();
        if (isFinal) {
          if (t) submitQuestion(t);
        } else if (t) {
          setQuestionText(t);
        }
      },
      onEnd: () => setListening(false),
      onError: () => setListening(false),
    }).catch(() => setListening(false));
  }, [listening, language, submitQuestion]);

  // Réponse du professeur à afficher : uniquement une réponse arrivée APRÈS
  // l'envoi de la question de l'élève.
  const profReply =
    awaitingReply
    && typeof assistantReply === 'string'
    && assistantReply.trim()
    && assistantReply !== replyBaselineRef.current
      ? assistantReply
      : null;

  // NB : pas d'éponge côté élève — seul le professeur efface le tableau,
  // via les steps `erase` de son script (comme dans une vraie salle de classe).

  if (!isVisible || !script || !Array.isArray(script.steps) || script.steps.length === 0) return null;

  const totalSteps = script.steps.length;
  const eraseText = erasingZone === 'text' || erasingZone === 'all';
  const eraseDraw = erasingZone === 'draw' || erasingZone === 'all';

  return (
    <div
      className={
        focus
          ? 'fixed inset-0 z-[100] flex flex-col overflow-hidden'
          : 'w-full h-full flex flex-col rounded-2xl overflow-hidden shadow-lg relative'
      }
      data-tableau-surface
      style={{ background: '#12241c' }}
      onMouseMove={focus ? pokeControls : undefined}
      onPointerDown={focus ? pokeControls : undefined}
    >
      {/* Fil de progression du cours (plein écran) : toujours visible, jamais intrusif */}
      {focus && (
        <div className="absolute top-0 left-0 right-0 z-40 h-0.5 bg-white/10">
          <div
            className="h-full transition-all duration-500"
            style={{
              background: 'rgba(52,211,153,0.85)',
              width: `${finished ? 100 : Math.round((Math.min(stepIndex + 1, totalSteps) / totalSteps) * 100)}%`,
            }}
          />
        </div>
      )}
      <style>{`
        @keyframes liveReveal { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
        @keyframes liveFadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
        @keyframes liveEraseWipe { from { opacity: 1; filter: blur(0); } to { opacity: 0; filter: blur(6px); } }
        @keyframes liveStroke { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
        @keyframes livePenPulse { 0%,100% { opacity: 1; } 50% { opacity: 0.25; } }
        /* La main parcourt la ligne en mode minuté (sans voix). */
        @keyframes livePenTravel { from { left: 0%; } to { left: 100%; } }
        @keyframes livePenWiggle { 0%,100% { transform: translate(-30%, 0) rotate(-8deg); } 50% { transform: translate(-30%, -1.5px) rotate(-2deg); } }
        .live-paused * { animation-play-state: paused !important; }

        /* ── Main du professeur ──
           Placée sur le bord exact de la zone révélée, elle avance donc le
           long du texte à mesure qu'il s'écrit, au lieu d'attendre à la fin
           de la ligne. Le léger tremblement imite le geste de la main. */
        .live-pen.live-pen-suit { animation: livePenSuit 0.45s ease-in-out infinite; }
        @keyframes livePenSuit { 0%,100% { translate: 0 0; rotate: 0deg; } 50% { translate: 0 -1.5px; rotate: 6deg; } }
        .live-pen {
          position: absolute;
          bottom: -0.2em;
          font-size: 0.95em;
          line-height: 1;
          pointer-events: none;
          white-space: nowrap;
          transform: translate(-30%, 0) rotate(-8deg);
          transform-origin: 20% 80%;
          filter: drop-shadow(0 1px 2px rgba(0,0,0,0.45));
          animation: livePenWiggle 0.45s ease-in-out infinite;
          will-change: left, transform;
        }
        .live-write { position: relative; }

        /* ── Intégrité des lignes ──
           Une information ne doit JAMAIS être coupée en deux lignes : une
           formule reste d'un seul tenant, et si la colonne est trop étroite
           la ligne défile horizontalement au lieu de se briser au milieu.
           Le texte courant, lui, continue de passer à la ligne aux espaces. */
        .live-line { overflow-x: auto; overflow-y: hidden; overscroll-behavior-x: contain; }
        .live-line .katex { white-space: nowrap; }
        .live-line .katex-display { margin: 0.25em 0; overflow-x: auto; overflow-y: hidden; }
        /* Un libellé court suivi d'une formule reste solidaire. */
        .live-line .katex + .katex { margin-left: 0.25em; }
        .live-line::-webkit-scrollbar { height: 4px; }
        .live-line::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.18); border-radius: 2px; }
        .live-line::-webkit-scrollbar-track { background: transparent; }
      `}</style>

      {/* ── Barre d'outils ──
           En plein écran elle reste accessible : quitter/fermer doit répondre
           au premier clic, sans clic préalable servant seulement à la révéler. */}
      <div
        className={`${
          focus
            ? 'absolute top-0 left-0 right-0 z-30'
            : 'shrink-0'
        } flex items-center justify-between px-3 py-1.5`}
        style={{
          background: focus ? 'rgba(13,27,21,0.92)' : '#0d1b15',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          backdropFilter: focus ? 'blur(6px)' : undefined,
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="w-2 h-2 rounded-full bg-red-400" />
            <div className="w-2 h-2 rounded-full bg-yellow-400" />
            <div className="w-2 h-2 rounded-full bg-green-400" />
          </div>
          <span className="text-white/70 text-xs font-medium shrink-0">👨‍🏫 Cours en direct</span>
          {script.title && !titreDejaEcrit && (
            <span className="text-emerald-300/90 text-xs truncate">— {script.title}</span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {!finished && (
            <span className="text-[11px] text-cyan-300/90 hidden sm:flex items-center gap-1.5 mr-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-pulse" />
              {Math.min(stepIndex + 1, totalSteps)}/{totalSteps}
            </span>
          )}
          {/* Loupe : dézoomer / niveau (clic = 100 %) / zoomer.
              Masquée en plein écran (moins de boutons) : les gestes suffisent
              — double-clic, Ctrl+molette, pincement. */}
          <div className={`${focus ? 'hidden' : 'hidden sm:flex'} items-center gap-0.5 mr-0.5`}>
            <button
              onClick={() => zoomBy(1 / 1.35)}
              className="text-white/70 hover:text-white text-xs px-1.5 py-0.5 rounded hover:bg-white/10 transition-colors disabled:opacity-30"
              disabled={zoom <= 1.01}
              title="Dézoomer"
            >
              −
            </button>
            <button
              onClick={resetZoom}
              className="text-white/70 hover:text-white text-[11px] px-1 py-0.5 rounded hover:bg-white/10 transition-colors tabular-nums"
              title="Revenir au tableau entier (100 %)"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              onClick={() => zoomBy(1.35)}
              className="text-white/70 hover:text-white text-xs px-1.5 py-0.5 rounded hover:bg-white/10 transition-colors disabled:opacity-30"
              disabled={zoom >= 3.99}
              title="Zoomer (ou : double-clic / Ctrl+molette sur un endroit du tableau)"
            >
              ＋
            </button>
          </div>
          {canSpeak && (
            <button
              onClick={() => setSoundOn(s => !s)}
              className="text-white/70 hover:text-white text-xs px-1.5 py-0.5 rounded hover:bg-white/10 transition-colors"
              title={soundOn ? 'Couper la voix du professeur' : 'Activer la voix du professeur'}
            >
              {soundOn ? '🔊' : '🔇'}
            </button>
          )}
          <button
            onClick={() => setPlaying(p => !p)}
            disabled={finished}
            className="text-white/70 hover:text-white text-xs px-2 py-0.5 rounded hover:bg-white/10 transition-colors disabled:opacity-30"
            title={playing ? 'Pause' : 'Reprendre'}
          >
            {playing ? '⏸' : '▶'}
          </button>
          <button
            onClick={() => setSpeed(s => (s >= 2 ? 1 : s + 0.5))}
            className="text-white/70 hover:text-white text-[11px] px-1.5 py-0.5 rounded hover:bg-white/10 transition-colors"
            title="Vitesse de lecture"
          >
            ×{speed}
          </button>
          {!finished ? (
            <button onClick={skipToEnd} className="text-white/70 hover:text-white text-xs px-2 py-0.5 rounded hover:bg-white/10 transition-colors" title="Tout afficher">
              ⏭
            </button>
          ) : (
            <button onClick={replay} className="text-white/70 hover:text-white text-xs px-2 py-0.5 rounded hover:bg-white/10 transition-colors" title="Rejouer l'explication">
              ↻
            </button>
          )}
          <button
            onClick={() => setFocus(f => !f)}
            className="text-white/70 hover:text-white text-xs px-1.5 py-0.5 rounded hover:bg-white/10 transition-colors"
            title={focus ? 'Quitter le plein écran (Échap)' : 'Plein écran'}
          >
            {focus ? '⤡' : '⤢'}
          </button>
          {onClose && (
            <button onClick={onClose} className="text-white/40 hover:text-white/80 text-xs px-2 py-0.5 rounded hover:bg-white/10 transition-colors">
              ✕
            </button>
          )}
        </div>
      </div>

      {/* ── Corps : écriture à gauche, dessin à droite ──
           Enveloppé dans une « loupe » : Ctrl+molette ou double-clic zoome
           sur l'endroit visé, un doigt/la souris déplace le tableau zoomé,
           deux doigts pincent pour zoomer. */}
      <div
        ref={viewportRef}
        className="moalim-board-viewport flex-1 min-h-0 relative overflow-hidden"
        style={{
          touchAction: zoom > 1 ? 'none' : 'pan-y',
          cursor: zoom > 1 ? (dragging ? 'grabbing' : 'grab') : undefined,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onDoubleClick={onDoubleClick}
      >
      <div
        className={`moalim-board-content w-full h-full flex flex-col md:flex-row ${sansDefilement ? 'moalim-board-content--colonne court:flex-row md:pr-[var(--colonne-tuteur,0px)] court:pr-[var(--colonne-tuteur,0px)]' : ''} ${playing ? '' : 'live-paused'}`}
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
          transition: dragging ? 'none' : 'transform 140ms ease-out',
          willChange: 'transform',
        }}
      >
        {/* Zone d'écriture */}
        {/* La colonne d'écriture garde une LARGEUR DE LECTURE.
            Sans figure à côté, elle prenait toute la largeur du tableau : des
            lignes de cent caractères en écriture manuscrite, que l'œil ne
            suit plus, et plus un centimètre où poser un croquis. Un professeur
            n'écrit pas d'un bord à l'autre — il garde la moitié droite libre.
            La borne ne s'applique que là : dès qu'une figure occupe la droite,
            la colonne est déjà cadrée par elle. */}
        <div
          ref={textZoneRef}
          onClickCapture={event => {
            const element = (event.target as HTMLElement).closest<HTMLElement>('tbody tr, .live-line');
            if (element && event.currentTarget.contains(element)) focusProfessor(element);
          }}
          className={`${figureSeule ? 'hidden' : 'flex-1'} min-w-0 ${sansDefilement ? 'overflow-hidden flex flex-col' : 'overflow-y-auto'} px-5 ${focus ? 'pt-10 pb-16' : 'py-4'} ${hasDrawSteps || sansDefilement ? '' : 'md:max-w-4xl md:mx-auto md:w-full'}`}
          style={eraseText ? { animation: `liveEraseWipe ${ERASE_MS}ms ease-in forwards` } : undefined}
        >
          <EnveloppeSansDefilement actif={sansDefilement}>
          {written.map((entry, i) => (
            // `display: contents` : l'enveloppe ne change rien à la mise en page ; elle dit au doigt quelles lignes
            // sont de la craie (et quelle zone du schéma chacune résume).
            <div key={entry.key} style={{ display: 'contents' }} data-ligne-craie="" data-type={entry.line.type} data-cible={typeof entry.line.cible === 'string' ? entry.line.cible : undefined}>
            <LiveWrittenLine
              entry={entry}
              isActive={!finished && i === written.length - 1 && erasingZone === null}
              // Seule la ligne que la voix est EN TRAIN de dire se dévoile à
              // son rythme (voiceKey) ; les autres sont entièrement écrites —
              // une narration ne doit pas ré-animer la dernière ligne.
              voicePct={
                entry.voiceDriven && entry.key === voiceKey && !finished
                  ? voiceReveal
                  : undefined
              }
            />
            </div>
          ))}
          {written.length === 0 && drawn.length === 0 && !finished && (
            <div className="text-white/30 text-sm italic mt-6 text-center" style={{ fontFamily: "'Patrick Hand', cursive" }}>
              Le professeur prend sa craie…
            </div>
          )}
          </EnveloppeSansDefilement>
        </div>

        {/* Zone de dessin (croquis) */}
        {hasDrawSteps && (
          <div
            ref={drawZoneRef}
            className={`shrink-0 ${figure?.kind === 'scientific' && figure.spec.engine === 'preset' && figure.spec.presetId === 'svt_ch1_schema_bilan_annote' ? 'md:w-[70%] h-[72%]' : figureSeule ? 'flex-1 w-full h-full' : sansDefilement ? 'md:w-[64%] h-[58%] court:w-[64%] court:h-auto court:border-t-0 court:border-l' : 'md:w-[42%] h-[45%]'} md:h-auto min-h-0 border-t md:border-t-0 md:border-l`}
            style={{
              borderColor: 'rgba(255,255,255,0.1)',
              background: 'rgba(0,0,0,0.15)',
              ...(eraseDraw ? { animation: `liveEraseWipe ${ERASE_MS}ms ease-in forwards` } : {}),
            }}
          >
            {/* Le croquis à la craie et la figure d'un moteur partagent la
                zone. Superposés et non exclusifs : le professeur peut poser
                une courbe puis l'annoter d'une flèche à main levée. La figure
                est au-dessus, le croquis reste cliquable au travers grâce au
                `pointer-events` de chacun. */}
            <div className="relative w-full h-full">
              <svg
                viewBox="0 0 500 400"
                className="absolute inset-0 w-full h-full"
                preserveAspectRatio="xMidYMid meet"
              >
                {drawn.map(entry => (
                  <LiveDrawnElement key={entry.key} entry={entry} />
                ))}
              </svg>
              {figure && (
                <div
                  className="absolute inset-0 overflow-auto live-figure"
                  style={{ animation: 'liveFadeIn 0.45s ease-out both' }}
                >
                  {figure.kind === 'scientific' && (
                    <ScientificVisual spec={figure.spec} transparent control={scientificControl} onSimulationUpdate={onSimulationUpdate} />
                  )}
                  {figure.kind === 'bloc' && renderBoardLine(figure.line)}
                  {figure.kind === 'image' && (
                    <figure className="h-full w-full flex flex-col p-2">
                      <img
                        src={figure.url}
                        alt={figure.alt || ''}
                        decoding="async"
                        className="flex-1 min-h-0 w-full object-contain rounded-lg"
                      />
                      {figure.caption && (
                        <figcaption className="shrink-0 pt-1.5 text-center text-[11px] text-white/55">
                          {figure.caption}
                        </figcaption>
                      )}
                    </figure>
                  )}
                  {figure.kind === 'simulation' && (
                    <SessionMediaDisplay
                      media={{ type: 'simulation', url: figure.url, caption: figure.caption }}
                      isVisible
                      onSimulationUpdate={onSimulationUpdate}
                    />
                  )}
                  {figure.kind === 'schema' && (() => {
                    const schema = getSchemaById(figure.id);
                    return schema
                      ? <SVGSchemaViewer schema={schema} autoAnimate handDrawn activeHighlights={figure.highlights || []} className="h-full w-full" />
                      : (
                        <p className="p-4 text-sm text-amber-300/80">
                          Schéma introuvable : {figure.id}
                        </p>
                      );
                  })()}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Badge de zoom : rappel discret + retour au tableau entier en un clic */}
      {zoom > 1.01 && (
        <button
          onClick={resetZoom}
          className={`absolute ${focus ? 'top-10' : 'bottom-2'} left-2 z-20 text-[11px] px-2 py-1 rounded-md hover:bg-white/10 transition-colors`}
          style={{ background: 'rgba(13,27,21,0.85)', color: '#a7f3d0', border: '1px solid rgba(255,255,255,0.15)' }}
          title="Revenir au tableau entier"
        >
          🔍 {Math.round(zoom * 100)} % — tableau entier
        </button>
      )}
      </div>

      {/* ── Pause façon lecteur : grand bouton central pour reprendre ── */}
      {focus && !playing && !askOpen && !pendingAsk && !finished && (
        <button
          onClick={() => setPlaying(true)}
          className="absolute inset-0 m-auto z-20 w-20 h-20 rounded-full text-3xl text-white flex items-center justify-center hover:scale-105 transition-transform"
          style={{ background: 'rgba(16,185,129,0.25)', border: '2px solid rgba(52,211,153,0.6)', backdropFilter: 'blur(4px)' }}
          title="Reprendre le cours (Espace)"
        >
          ▶
        </button>
      )}

      {/* ── Coin élève : pause + lever la main + question du prof + réponse ──
           (affiché aussi hors plein écran quand le professeur pose une question) */}
      {(focus || pendingAsk || deckControls) && (
        // Salle du mode libre (04/12/2026) : la question prend sa place SOUS le tableau, qui se réduit pour la laisser ;
        // posée par-dessus, elle cachait les lignes que l'élève devait lire pour répondre.
        <div className={sansDefilement && !focus
          ? 'relative shrink-0 z-40 flex flex-col items-center gap-2 px-3 pb-2 pt-1 pointer-events-none md:pr-[var(--colonne-tuteur,0px)] court:pr-[var(--colonne-tuteur,0px)]'
          : 'absolute bottom-0 left-0 right-0 z-40 flex flex-col items-center gap-2 px-3 pb-3 pointer-events-none'}>
          {/* Réponse du professeur à la question posée */}
          {askOpen && profReply && (
            <div
              className="pointer-events-auto w-full max-w-2xl max-h-44 overflow-y-auto rounded-xl px-4 py-3 text-[14px] leading-relaxed"
              style={{ background: 'rgba(13,27,21,0.95)', border: '1px solid rgba(52,211,153,0.3)', color: '#d1fae5' }}
              dir={containsArabic(profReply) ? 'rtl' : 'ltr'}
            >
              <div className="text-[11px] mb-1" style={{ color: '#34d399' }}>👨‍🏫 Réponse du professeur</div>
              <div className="katex-dark" dangerouslySetInnerHTML={{ __html: renderMixed(profReply) }} />
            </div>
          )}

          {askOpen ? (
            /* Main levée : le cours attend, l'élève écrit ou parle */
            <div
              className="pointer-events-auto w-full max-w-2xl rounded-2xl px-3 py-2.5"
              style={{ background: 'rgba(13,27,21,0.95)', border: '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)' }}
            >
              <div className="flex items-center gap-2">
                <input
                  ref={questionFieldRef}
                  value={questionText}
                  onChange={e => setQuestionText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') submitQuestion(questionText); }}
                  placeholder={listening ? '🎙️ Je t’écoute… parle maintenant' : 'Pose ta question au professeur…'}
                  className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-white/35 outline-none focus:border-emerald-400/50 transition-colors"
                  disabled={busy}
                />
                {speechService.isRecognitionSupported() && (
                  <button
                    onClick={toggleVoiceQuestion}
                    disabled={busy}
                    className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm transition-all ${
                      listening ? 'bg-red-500/80 animate-pulse' : 'bg-white/10 hover:bg-white/20'
                    }`}
                    title={listening ? 'Arrêter le micro' : 'Poser la question à la voix'}
                  >
                    🎙️
                  </button>
                )}
                <button
                  onClick={() => submitQuestion(questionText)}
                  disabled={busy || !questionText.trim()}
                  className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm bg-emerald-600 hover:bg-emerald-500 text-white transition-colors disabled:opacity-30"
                  title="Envoyer la question"
                >
                  ➤
                </button>
                <button
                  onClick={closeAsk}
                  className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                  title="Fermer (Échap) — le cours reste en pause"
                >
                  ✕
                </button>
              </div>
              <div className="mt-1.5 text-[11px] text-center" style={{ color: busy ? '#67e8f9' : 'rgba(255,255,255,0.4)' }}>
                {busy
                  ? '👨‍🏫 Le professeur réfléchit à ta question…'
                  : '⏸ Le cours est en pause — pose ta question, le professeur t’écoute'}
              </div>
            </div>
          ) : pendingAsk ? (
            /* ❓ Le professeur pose une question et ATTEND la réponse */
            <div
              className="pointer-events-auto w-full max-w-2xl rounded-2xl px-4 py-3"
              style={{ background: 'rgba(13,27,21,0.96)', border: '1px solid rgba(250,204,21,0.35)', backdropFilter: 'blur(8px)' }}
            >
              <div className="flex items-start gap-2 mb-2">
                <span className="text-base leading-none mt-0.5">❓</span>
                <p
                  className="text-[14px] leading-snug"
                  dir={containsArabic(pendingAsk.text) ? 'rtl' : 'ltr'}
                  style={{ color: '#fef3c7', fontFamily: "'Patrick Hand', cursive" }}
                >
                  {pendingAsk.text}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {pendingAsk.options.map(opt => (
                  <button
                    key={opt}
                    onClick={() => answerAsk(opt)}
                    disabled={askAnswer !== null}
                    className="text-xs px-3 py-1.5 rounded-full transition-colors"
                    style={
                      askAnswer === opt
                        ? { background: 'rgba(52,211,153,0.3)', border: '1px solid rgba(52,211,153,0.6)', color: '#d1fae5' }
                        : { background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.85)' }
                    }
                  >
                    {opt}
                  </button>
                ))}
                {onStudentMessage && (
                  <button
                    onClick={openAsk}
                    className="text-xs px-3 py-1.5 rounded-full transition-colors"
                    style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(52,211,153,0.3)', color: '#a7f3d0' }}
                    title="Répondre librement ou poser une autre question"
                  >
                    ✋ Autre réponse
                  </button>
                )}
                <button
                  onClick={() => answerAsk()}
                  className="text-xs px-3 py-1.5 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors ml-auto"
                >
                  Continuer ➜
                </button>
              </div>
              <div className="mt-1.5 text-[10px] text-center text-white/35">
                Le professeur attend ta réponse pour continuer le cours
              </div>
            </div>
          ) : finished && focus ? (
            /* Fin du cours : bilan et suites possibles */
            <div
              className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl px-4 py-2.5"
              style={{ background: 'rgba(13,27,21,0.95)', border: '1px solid rgba(255,255,255,0.15)' }}
            >
              <span className="text-sm" style={{ color: '#6ee7b7' }}>✔ Explication terminée</span>
              <button onClick={replay} className="text-white/80 hover:text-white text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 transition-colors">
                ↻ Revoir
              </button>
              {onStudentMessage && (
                <button onClick={openAsk} className="text-xs px-3 py-1.5 rounded-full transition-colors" style={{ background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(52,211,153,0.35)', color: '#a7f3d0' }}>
                  ✋ Une question ?
                </button>
              )}
              <button onClick={() => setFocus(false)} className="text-white/60 hover:text-white text-xs px-3 py-1.5 rounded-full hover:bg-white/10 transition-colors">
                Quitter le plein écran
              </button>
              {deckControls}
            </div>
          ) : focus ? (
            /* Pendant le cours : deux commandes seulement, auto-masquées */
            <div
              className={`flex items-center gap-2 transition-opacity duration-300 ${
                controlsVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
              }`}
            >
              <button
                onClick={() => setPlaying(p => !p)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white text-base hover:scale-105 transition-transform"
                style={{ background: 'rgba(13,27,21,0.9)', border: '1px solid rgba(255,255,255,0.18)' }}
                title={playing ? 'Pause (Espace)' : 'Reprendre (Espace)'}
              >
                {playing ? '⏸' : '▶'}
              </button>
              {onStudentMessage && (
                <button
                  onClick={openAsk}
                  className="h-10 px-4 rounded-full text-sm flex items-center gap-2 hover:scale-[1.03] transition-transform"
                  style={{ background: 'rgba(13,27,21,0.9)', border: '1px solid rgba(52,211,153,0.35)', color: '#a7f3d0' }}
                  title="Le cours se met en pause pendant ta question"
                >
                  ✋ Poser une question
                </button>
              )}
              {deckControls}
            </div>
          ) : deckControls ? (
            /* Hors plein écran, la barre du bas n'existe que pour elles. */
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
              {deckControls}
            </div>
          ) : null}
        </div>
      )}

      {/* ── Narration du professeur (futur audio) ── */}
      {narration && showNarration && (
        <div
          className="shrink-0 flex items-start gap-2 px-4 py-2.5"
          style={{
            background: 'rgba(34,211,238,0.07)',
            borderTop: '1px solid rgba(34,211,238,0.2)',
            animation: 'liveFadeIn 0.3s ease-out both',
            // En plein écran le coin élève (pause / question) occupe le bas :
            // la bulle de narration remonte pour rester lisible.
            marginBottom: focus ? '3.25rem' : undefined,
          }}
        >
          <span className="text-lg leading-none mt-0.5">💬</span>
          <p
            className="text-[13px] leading-snug"
            dir={containsArabic(narration) ? 'rtl' : 'ltr'}
            style={{ color: '#a5f3fc', fontFamily: "'Patrick Hand', cursive" }}
          >
            {narration}
          </p>
        </div>
      )}
    </div>
  );
}

// ── Ligne écrite avec révélation manuscrite ────────────────────────

/** Une ligne VISUELLE d'un bloc de texte (après retour à la ligne automatique), en px dans le bloc. */
interface RangeeEcrite { haut: number; bas: number; gauche: number; droite: number }

/** Les lignes visuelles d'un élément : les rectangles du texte regroupés par hauteur. */
function mesurerRangees(el: HTMLElement): RangeeEcrite[] {
  const boite = el.getBoundingClientRect();
  const r = document.createRange();
  r.selectNodeContents(el);
  const rangees: RangeeEcrite[] = [];
  for (const rect of Array.from(r.getClientRects())) {
    if (rect.width < 1 || rect.height < 1) continue;
    const haut = rect.top - boite.top, bas = rect.bottom - boite.top;
    const g = rect.left - boite.left, d = rect.right - boite.left;
    // même ligne visuelle : les rectangles se recouvrent verticalement de plus de moitié
    const meme = rangees.find(x => Math.min(x.bas, bas) - Math.max(x.haut, haut) > 0.5 * Math.min(x.bas - x.haut, bas - haut));
    if (meme) {
      meme.haut = Math.min(meme.haut, haut); meme.bas = Math.max(meme.bas, bas);
      meme.gauche = Math.min(meme.gauche, g); meme.droite = Math.max(meme.droite, d);
    } else {
      rangees.push({ haut, bas, gauche: g, droite: d });
    }
  }
  rangees.sort((x, y) => x.haut - y.haut);
  // les lignes se touchent : pas de trou entre elles (descendantes, exposants)
  for (let i = 1; i < rangees.length; i++) {
    const milieu = (rangees[i - 1].bas + rangees[i].haut) / 2;
    if (rangees[i].haut > rangees[i - 1].bas) { rangees[i - 1].bas = milieu; rangees[i].haut = milieu; }
  }
  return rangees;
}

/**
 * Où en est l'écriture : la ligne visuelle courante et l'abscisse de la main.
 * La progression est répartie sur les lignes au prorata de leur longueur, pour une vitesse d'écriture constante.
 */
function positionEcriture(rangees: RangeeEcrite[], pct: number): { ligne: number; x: number } {
  const total = rangees.reduce((t, r) => t + (r.droite - r.gauche), 0);
  let reste = Math.max(0, Math.min(1, pct)) * total;
  for (let i = 0; i < rangees.length; i++) {
    const largeur = rangees[i].droite - rangees[i].gauche;
    if (reste <= largeur || i === rangees.length - 1) return { ligne: i, x: rangees[i].gauche + Math.min(reste, largeur) };
    reste -= largeur;
  }
  return { ligne: 0, x: 0 };
}

/**
 * Texte qui s'écrit, avec la main du professeur au bout du trait.
 *
 * 05/12/2026 (l'utilisateur) : « l'écriture ne se fait pas mot par mot, elle s'écrit par phrases même si la phrase a
 * plusieurs lignes ». Le texte était dévoilé par UN balayage `clip-path` de gauche à droite sur tout le bloc : une
 * phrase repliée sur trois lignes se découvrait sur les trois lignes à la fois, colonne par colonne. Désormais le
 * texte s'écrit ligne VISUELLE après ligne visuelle, dans l'ordre de lecture : les lignes finies restent, la ligne
 * courante se découvre de gauche à droite (un polygone en escalier), et la main suit le trait d'une ligne à l'autre.
 * Les lignes visuelles sont mesurées sur le rendu réel (retours à la ligne, KaTeX), et remesurées si la largeur change.
 */
function WritingSpan({ html, style, pct, revealMs, showPen }: {
  html: string;
  style: React.CSSProperties;
  /** 0→1 quand l'écriture suit la voix ; undefined en mode minuté. */
  pct?: number;
  revealMs: number;
  showPen: boolean;
}) {
  const voiceMode = pct !== undefined;
  const ref = useRef<HTMLSpanElement>(null);
  const [rangees, setRangees] = useState<RangeeEcrite[]>([]);
  const [taille, setTaille] = useState({ w: 0, h: 0 });
  // Mode minuté : une horloge à nous (setInterval : rAF s'arrête quand l'onglet passe en arrière-plan).
  const [minute, setMinute] = useState(revealMs > 0 ? 0 : 1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mesurer = () => {
      setRangees(mesurerRangees(el));
      setTaille({ w: el.offsetWidth, h: el.offsetHeight });
    };
    mesurer();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(mesurer) : null;
    ro?.observe(el);
    // les polices de craie arrivent parfois après le premier rendu
    const t = window.setTimeout(mesurer, 300);
    return () => { ro?.disconnect(); window.clearTimeout(t); };
  }, [html]);

  useEffect(() => {
    if (voiceMode || revealMs <= 0) { setMinute(1); return; }
    setMinute(0);
    const debut = performance.now();
    const h = window.setInterval(() => {
      const p = Math.min(1, (performance.now() - debut) / revealMs);
      setMinute(p);
      if (p >= 1) window.clearInterval(h);
    }, 40);
    return () => window.clearInterval(h);
  }, [voiceMode, revealMs, html]);

  // Léger surplomb en mode voix : le trait est écrit juste avant d'être prononcé.
  const avance = voiceMode ? Math.min(1, (pct as number) + 0.06) : minute;
  const fini = avance >= 1;

  let clip: React.CSSProperties = {};
  let penStyle: React.CSSProperties = { display: 'none' };
  if (!fini) {
    if (rangees.length === 0) {
      // pas encore mesuré : rien de visible plutôt qu'un bloc entier qui clignote
      clip = { clipPath: 'inset(0 100% 0 0)' };
    } else {
      const { ligne, x } = positionEcriture(rangees, avance);
      const r = rangees[ligne];
      const W = Math.max(taille.w, ...rangees.map(z => z.droite)) + 2;
      // escalier : tout ce qui est au-dessus de la ligne courante, puis la ligne courante jusqu'à la main
      clip = { clipPath: `polygon(0px 0px, ${W}px 0px, ${W}px ${r.haut}px, ${x}px ${r.haut}px, ${x}px ${r.bas}px, 0px ${r.bas}px)` };
      penStyle = { left: `${x}px`, top: `${r.bas}px`, bottom: 'auto', transform: 'translate(-30%, -85%) rotate(-8deg)' };
    }
  }

  return (
    <span className="live-write" style={{ display: 'inline-block', maxWidth: '100%', position: 'relative' }}>
      <span
        ref={ref}
        className="katex-dark"
        style={{ ...style, ...clip, display: 'inline-block', maxWidth: '100%' }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {showPen && !fini && rangees.length > 0 && <span className="live-pen live-pen-suit" style={penStyle} aria-hidden="true">✍️</span>}
    </span>
  );
}

function LiveWrittenLine({ entry, isActive, voicePct }: {
  entry: WrittenEntry;
  isActive: boolean;
  /** 0→1 : avancement de la voix sur cette ligne (mode synchronisé). */
  voicePct?: number;
}) {
  const { line, revealMs, stepNumber } = entry;
  const type = (line.type || 'text').toLowerCase();
  const color = chalk(line.color);
  const rtl = containsArabic(line.content);

  // Ce qui ne s'écrit pas craie par craie se pose d'un bloc : un tableau à
  // double entrée, un QCM, une illustration. Le rendu est celui du tableau
  // structuré — un seul endroit pour un seul rendu — et il apparaît en
  // fondu, à son tour dans le déroulé, comme une ligne écrite de plus.
  if (TYPES_EN_BLOC.has(type)) {
    return (
      <div className="my-2 live-line live-bloc" style={{ animation: 'liveFadeIn 0.5s ease-out both' }}>
        {renderBoardLine(line as BoardLine)}
      </div>
    );
  }

  if (type === 'separator') {
    return <hr className="my-3 border-white/15" style={{ animation: 'liveFadeIn 0.4s ease-out both' }} />;
  }

  const html = type === 'math' ? renderDisplayMath(line.content) : renderMixed(line.content);
  const showPen = isActive && (revealMs > 0 || voicePct !== undefined);
  const base: React.CSSProperties = { fontFamily: "'Patrick Hand', 'Caveat', cursive", color };

  const writing = (extra: React.CSSProperties) => (
    <WritingSpan
      html={html}
      style={{ ...base, ...extra }}
      pct={voicePct}
      revealMs={revealMs}
      showPen={showPen}
    />
  );

  switch (type) {
    case 'title':
      return (
        <div data-encre="titre" className="mb-3 live-line" dir={rtl ? 'rtl' : 'ltr'}>
          {writing({
            color: chalk(line.color || 'yellow'), fontSize: 24, fontWeight: 700,
            borderBottom: `2px solid ${chalk(line.color || 'yellow')}55`, paddingBottom: 2,
          })}
        </div>
      );
    case 'subtitle':
      return (
        <div data-encre="sous-titre" className="mt-3 mb-2 live-line" dir={rtl ? 'rtl' : 'ltr'}>
          {writing({ color: chalk(line.color || 'cyan'), fontSize: 19, fontWeight: 600 })}
        </div>
      );
    case 'math':
      // renderDisplayMath route une formule pure vers KaTeX display, et une
      // ligne mixte (« Terme général : $u_n = …$ ») vers le rendu mixte —
      // sans quoi KaTeX échoue et réaffiche toute la phrase en rouge.
      return (
        <div data-encre="formule" className="my-2 live-line" style={{ textAlign: 'center' }}>
          {writing({ fontFamily: undefined, fontSize: 17, color: chalk(line.color || 'white') })}
        </div>
      );
    case 'step':
      return (
        <div data-encre="texte" className="my-1.5 flex items-start gap-2 live-line" dir={rtl ? 'rtl' : 'ltr'}>
          <span className="shrink-0 w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center mt-0.5"
            style={{ background: `${chalk(line.color || 'blue')}33`, color: chalk(line.color || 'blue'), animation: 'liveFadeIn 0.3s ease-out both' }}>
            {stepNumber || '•'}
          </span>
          {writing({ fontSize: 16 })}
        </div>
      );
    case 'box':
      return (
        <div data-encre="cadre-definition" className="my-2 px-3 py-2 rounded-lg live-line" dir={rtl ? 'rtl' : 'ltr'}
          style={{ border: `1.5px solid ${chalk(line.color || 'green')}88`, background: `${chalk(line.color || 'green')}11`, animation: 'liveFadeIn 0.3s ease-out both' }}>
          {writing({ fontSize: 16, color: chalk(line.color || 'green') })}
        </div>
      );
    case 'note':
    case 'tip':
    case 'warning': {
      const icon = type === 'warning' ? '⚠️' : type === 'tip' ? '💡' : '📝';
      const c = chalk(line.color || (type === 'warning' ? 'orange' : type === 'tip' ? 'yellow' : 'cyan'));
      return (
        <div data-encre={type === 'warning' ? 'attention' : 'remarque'} className="my-1.5 flex items-start gap-1.5 live-line" dir={rtl ? 'rtl' : 'ltr'}>
          <span className="text-sm mt-0.5 shrink-0" style={{ animation: 'liveFadeIn 0.3s ease-out both' }}>{icon}</span>
          {writing({ fontSize: 14.5, color: c })}
        </div>
      );
    }
    default:
      return (
        <div data-encre="texte" className="my-1 live-line" dir={rtl ? 'rtl' : 'ltr'}>
          {writing({ fontSize: 16 })}
        </div>
      );
  }
}

// ── Élément dessiné avec animation de tracé SVG ────────────────────

/**
 * Le mot d'un élément, à la place que le tableau lui a trouvée.
 *
 * Où il VOUDRAIT aller — dans sa forme s'il y tient, au-dessus de son trait,
 * au milieu de sa flèche — est décidé par `souhaitDuTexte`. Ce qu'il en reste
 * après relecture du tableau — décalé d'une ligne parce que la place était
 * prise, rentré dans le cadre parce qu'il en sortait — est décidé par
 * `poserLesTextes`, AVANT le rendu. Ici, on écrit, c'est tout.
 */
function TexteDeLElement({ entry, color, style }: {
  entry: DrawnEntry;
  color: string;
  style: React.CSSProperties;
}) {
  const place = entry.place;
  if (!place) return null;
  return (
    <text
      x={place.pose.x}
      y={place.pose.y}
      fill={color}
      fontSize={place.pose.fontSize}
      textAnchor={place.pose.ancre}
      style={style}
    >
      {place.texte}
    </text>
  );
}

function LiveDrawnElement({ entry }: { entry: DrawnEntry }) {
  const { el, delayMs, drawMs } = entry;
  const color = chalk(el.color || 'white');
  const sw = el.strokeWidth || 2.5;
  const strokeAnim: React.CSSProperties = drawMs > 0
    ? { strokeDasharray: 100, strokeDashoffset: 100, animation: `liveStroke ${drawMs}ms ease-out ${delayMs}ms forwards` }
    : {};
  const fadeAnim: React.CSSProperties = drawMs > 0
    ? { opacity: 0, animation: `liveFadeIn 0.35s ease-out ${delayMs + drawMs * 0.6}ms forwards` }
    : {};
  const labelStyle: React.CSSProperties = {
    fontFamily: "'Patrick Hand', 'Caveat', cursive",
    ...fadeAnim,
  };

  switch (el.type) {
    case 'line':
    case 'path': {
      const pts = el.points || [];
      if (pts.length < 2) return null;
      return (
        <g>
          <RoughShape kind="linearPath" points={pts} stroke={color} strokeWidth={sw} seed={entry.key + 1} style={strokeAnim} />
          <TexteDeLElement entry={entry} color={color} style={labelStyle} />
        </g>
      );
    }
    case 'arrow': {
      const pts = el.points || [];
      if (pts.length < 2) return null;
      const from = pts[0], to = pts[pts.length - 1];
      const angle = Math.atan2(to.y - from.y, to.x - from.x);
      const hl = 12;
      const h1 = { x: to.x - hl * Math.cos(angle - Math.PI / 6), y: to.y - hl * Math.sin(angle - Math.PI / 6) };
      const h2 = { x: to.x - hl * Math.cos(angle + Math.PI / 6), y: to.y - hl * Math.sin(angle + Math.PI / 6) };
      return (
        <g>
          <RoughShape kind="line" points={[from, to]} stroke={color} strokeWidth={sw} seed={entry.key + 1} style={strokeAnim} />
          <RoughShape kind="polygon" points={[to, h1, h2]} stroke={color} strokeWidth={1} fill={color} seed={entry.key + 101} style={fadeAnim} />
          <TexteDeLElement entry={entry} color={color} style={labelStyle} />
        </g>
      );
    }
    case 'rect': {
      const x = el.x || 0, y = el.y || 0, w = el.width || 100, h = el.height || 60;
      return (
        <g>
          <RoughShape kind="rectangle" x={x} y={y} width={w} height={h} stroke={color} strokeWidth={sw} seed={entry.key + 1} style={strokeAnim} />
          <TexteDeLElement entry={entry} color={color} style={labelStyle} />
        </g>
      );
    }
    case 'circle': {
      const cx = el.x || 0, cy = el.y || 0, r = el.radius || 35;
      return (
        <g>
          <RoughShape kind="circle" x={cx} y={cy} radius={r} stroke={color} strokeWidth={sw} seed={entry.key + 1} style={strokeAnim} />
          <TexteDeLElement entry={entry} color={color} style={labelStyle} />
        </g>
      );
    }
    case 'text':
      return <TexteDeLElement entry={entry} color={color} style={labelStyle} />;

    // ── Les cinq formes de SVT ───────────────────────────────────
    //
    // Elles vivaient sur un canvas à part, dessinées en dégradés radiaux et
    // en ombres portées — une imitation de photo. Sur une ardoise, ce rendu
    // détonnait : le reste du tableau est à la craie.
    //
    // Elles sont donc RE-dessinées, pas transposées. Un professeur qui trace
    // une mitochondrie au tableau ne fait pas un dégradé : il pose une
    // ellipse, une seconde à l'intérieur, et quatre crêtes. Ce qui compte au
    // BAC — la double membrane, les crêtes, l'appariement des brins — est
    // gardé ; le vernis ne l'est pas.
    case 'mitochondria':
    case 'cell':
    case 'nucleus':
    case 'dna':
    case 'membrane':
      return (
        <FormeBiologique
          el={el} color={color} sw={sw} seed={entry.key} anim={strokeAnim}
          nom={<TexteDeLElement entry={entry} color={color} style={labelStyle} />}
        />
      );

    default:
      return null;
  }
}

/** Une ondulation régulière, telle qu'on trace une crête ou un brin d'ADN. */
function onde(
  x: number, y: number, longueur: number, amplitude: number,
  arches: number, dephasage = 0, vertical = false,
): DrawPoint[] {
  const points: DrawPoint[] = [];
  const pas = Math.max(6, Math.round(longueur / 24));
  for (let t = 0; t <= longueur; t += pas) {
    const ecart = Math.sin((t / longueur) * Math.PI * arches + dephasage) * amplitude;
    points.push(vertical ? { x: x + ecart, y: y + t } : { x: x + t, y: y + ecart });
  }
  return points;
}

/**
 * Ferme et lisse un contour à partir de points de contrôle. Une mitochondrie
 * ne possède pas des « vagues » posées dans sa matrice : les crêtes sont les
 * replis d'une seule membrane interne continue.
 */
function courbeFermee(points: DrawPoint[], subdivisions = 4): DrawPoint[] {
  const result: DrawPoint[] = [];
  const n = points.length;
  for (let i = 0; i < n; i += 1) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    for (let j = 0; j < subdivisions; j += 1) {
      const t = j / subdivisions;
      const t2 = t * t;
      const t3 = t2 * t;
      result.push({
        x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  return [...result, result[0]];
}

function contourMembraneInterneMitochondrie(x: number, y: number, w: number, h: number): DrawPoint[] {
  const controles = [
    [0.12, 0.55], [0.13, 0.34], [0.24, 0.20], [0.38, 0.16],
    [0.46, 0.17], [0.48, 0.25], [0.42, 0.36], [0.39, 0.45],
    [0.44, 0.51], [0.51, 0.43], [0.56, 0.27], [0.64, 0.22],
    [0.71, 0.28], [0.69, 0.40], [0.64, 0.50], [0.69, 0.57],
    [0.77, 0.46], [0.84, 0.47], [0.89, 0.57], [0.87, 0.69],
    [0.80, 0.78], [0.70, 0.83], [0.63, 0.82], [0.60, 0.74],
    [0.62, 0.62], [0.57, 0.57], [0.51, 0.66], [0.48, 0.78],
    [0.41, 0.83], [0.34, 0.78], [0.36, 0.66], [0.31, 0.59],
    [0.25, 0.66], [0.22, 0.76], [0.16, 0.70],
  ].map(([px, py]) => ({ x: x + px * w, y: y + py * h }));
  return courbeFermee(controles);
}

function FormeBiologique({ el, color, sw, seed, anim, nom }: {
  el: LiveDrawElement;
  color: string;
  sw: number;
  seed: number;
  anim: React.CSSProperties;
  /** Le nom de la forme, déjà placé par le tableau (cf. `TexteDeLElement`). */
  nom: React.ReactNode;
}) {
  const x = el.x || 0;
  const y = el.y || 0;
  const traits: React.ReactNode[] = [];

  const trait = (noeud: React.ReactNode) => traits.push(
    <g key={traits.length}>{noeud}</g>
  );

  switch (el.type) {
    case 'mitochondria': {
      const w = el.width || 120;
      const h = el.height || 60;
      const cx = x + w / 2;
      const cy = y + h / 2;
      // La membrane externe est lisse. La membrane interne, elle, reste un
      // contour fermé unique et se replie vers la matrice pour former les
      // crêtes — conformément au croquis BAC de référence.
      trait(<RoughShape kind="ellipse" x={cx} y={cy} width={w} height={h} stroke={color} strokeWidth={sw} seed={seed + 1} style={anim} />);
      trait(<RoughShape kind="linearPath" points={contourMembraneInterneMitochondrie(x, y, w, h)} stroke={chalk('green')} strokeWidth={Math.max(1.4, sw - 0.7)} seed={seed + 2} style={anim} />);
      break;
    }
    case 'cell': {
      const r = el.radius || 80;
      trait(<RoughShape kind="circle" x={x} y={y} radius={r} stroke={color} strokeWidth={sw} seed={seed + 1} style={anim} />);
      trait(<RoughShape kind="circle" x={x} y={y} radius={r - 6} stroke={chalk('cyan')} strokeWidth={Math.max(1.2, sw - 1.3)} seed={seed + 2} style={anim} />);
      break;
    }
    case 'nucleus': {
      const r = el.radius || 40;
      trait(<RoughShape kind="circle" x={x} y={y} radius={r} stroke={color} strokeWidth={sw} seed={seed + 1} style={anim} />);
      trait(<RoughShape kind="circle" x={x} y={y} radius={r - 4} stroke={chalk('purple')} strokeWidth={Math.max(1.2, sw - 1.3)} seed={seed + 2} style={anim} />);
      // La chromatine : des filaments, pas un remplissage. C'est ce qui fait
      // reconnaître un noyau en interphase.
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        trait(<RoughShape
          kind="line"
          points={[
            { x: x + Math.cos(a) * r * 0.25, y: y + Math.sin(a) * r * 0.25 },
            { x: x + Math.cos(a + 0.5) * r * 0.7, y: y + Math.sin(a + 0.5) * r * 0.7 },
          ]}
          stroke={chalk('purple')} strokeWidth={1.3} seed={seed + 10 + i} style={anim}
        />);
      }
      trait(<RoughShape kind="circle" x={x + r * 0.18} y={y - r * 0.12} radius={r * 0.2} stroke={chalk('pink')} strokeWidth={1.6} seed={seed + 30} style={anim} />);
      break;
    }
    case 'dna': {
      const h = el.height || 100;
      const w = el.width || 40;
      const cx = x + w / 2;
      // Deux brins en OPPOSITION de phase : c'est l'antiparallélisme, et
      // deux brins en phase dessineraient une échelle, pas une hélice.
      trait(<RoughShape kind="linearPath" points={onde(cx, y, h, w / 2, 4, 0, true)} stroke={chalk('blue')} strokeWidth={sw} seed={seed + 1} style={anim} />);
      trait(<RoughShape kind="linearPath" points={onde(cx, y, h, w / 2, 4, Math.PI, true)} stroke={chalk('red')} strokeWidth={sw} seed={seed + 2} style={anim} />);
      for (let t = 0; t <= h; t += Math.max(10, Math.round(h / 8))) {
        const e1 = Math.sin((t / h) * Math.PI * 4) * (w / 2);
        const e2 = Math.sin((t / h) * Math.PI * 4 + Math.PI) * (w / 2);
        trait(<RoughShape kind="line" points={[{ x: cx + e1, y: y + t }, { x: cx + e2, y: y + t }]} stroke={chalk('white')} strokeWidth={1.2} seed={seed + 20 + t} style={anim} />);
      }
      break;
    }
    case 'membrane': {
      const w = el.width || 150;
      const h = el.height || 30;
      const pas = 14;
      // Têtes hydrophiles vers l'extérieur, queues hydrophobes face à face :
      // l'orientation EST la leçon de la bicouche.
      for (let i = 0; i <= w; i += pas) {
        trait(<RoughShape kind="circle" x={x + i} y={y} radius={4} stroke={chalk('orange')} strokeWidth={1.4} seed={seed + i} style={anim} />);
        trait(<RoughShape kind="line" points={[{ x: x + i, y: y + 5 }, { x: x + i, y: y + h / 2 - 1 }]} stroke={chalk('cyan')} strokeWidth={1.2} seed={seed + 100 + i} style={anim} />);
        trait(<RoughShape kind="line" points={[{ x: x + i, y: y + h / 2 + 1 }, { x: x + i, y: y + h - 5 }]} stroke={chalk('cyan')} strokeWidth={1.2} seed={seed + 200 + i} style={anim} />);
        trait(<RoughShape kind="circle" x={x + i} y={y + h} radius={4} stroke={chalk('orange')} strokeWidth={1.4} seed={seed + 300 + i} style={anim} />);
      }
      break;
    }
  }

  return (
    <g>
      {traits}
      {nom}
    </g>
  );
}

const LiveBoard = memo(LiveBoardInner);
export default LiveBoard;


/** La colonne d'écriture, mise à l'échelle de la place (sans défilement) quand le tableau le demande. */
function EnveloppeSansDefilement({ actif, children }: { actif: boolean; children: React.ReactNode }) {
  if (!actif) return <>{children}</>;
  return <SansDefilement agrandirMax={1.8} zoomMin={0.5}>{children}</SansDefilement>;
}
