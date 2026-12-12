import { observeAvatarMedia, observeAvatarSource } from '../services/avatarAudio';
import BoutonTableau from '../components/BoutonTableau';
import ChargementProf from '../components/ChargementProf';
import { choisirReaction, prechargerReactions } from '../services/reactionVoice';
import { useEffect, useRef, useState, useCallback, useMemo, lazy, Suspense } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useLearningContextStore } from '../stores/learningContextStore';
import { useSessionStore, type SessionLanguage } from '../stores/sessionStore';
import { wsService } from '../services/websocket';
// 06/12/2026 : l'exercice de la banque que le tuteur ouvre dans la séance (même page que la partie Exercices)
const ExercicePage = lazy(() => import('./ExercicePage'));
import {
  getLessons,
  getAllLessonProgress,
  getCourseDeck,
  resolveCourseIntent,
  startSession,
  endSession,
  getFreshAccessToken,
  getAccueilLibre,
  startLibreSession,
  endLibreSession,
  endLibreSessionKeepalive,
  type CourseIntentResolution,
  type SuggestionAccueil,
  type SeanceLibrePassee,
} from '../services/api';
import { speechService } from '../services/speechService';
import ProchaineEtape from '../components/suivi/ProchaineEtape';
import { voiceFloor } from '../services/voiceFloor';
import { voixEnCours } from '../services/voixEnCours';
import { etape as etapeCarte, type AttenteCarte } from '../services/carteAuBonMoment';
import { nouveauSuivi, ouvrirFlux, ajouterBloc, fermerFlux, phraseAuTemps, type SuiviPhrase } from '../services/phraseDite';
import { audioUnlock } from '../services/audioUnlock';
import VoiceInput from '../components/session/VoiceInput';
import AIAvatar, { type LabControlCommand, useColonneTuteur } from '../components/session/AIAvatar';
import { usePleinEcran, basculerPleinEcran, entrerPleinEcran, garderEcranAllume, relacherEcran } from '../components/course/pleinEcran';
import { PROFESSOR_REACH_MS, PROFESSOR_POINT_HOLD_MS, POINTING_COMMANDS } from '../services/professorFocus';
import { detectProfessorEmotion, emotionPourEvaluation, emotionPourReponse, PROFESSOR_EMOTIONS, REPONSE_ELEVE_EVENT, type ProfessorEmotionKind } from '../services/professorEmotion';
import ChatHistory from '../components/session/ChatHistory';
import ParolesDuTuteur from '../components/session/ParolesDuTuteur';
import { SessionMediaDisplay } from '../components/session/MediaViewer';
import AIWhiteboard from '../components/session/AIWhiteboard';
import ExamExercisePanel from '../components/session/ExamExercisePanel';
import type { ExamExercise } from '../components/session/ExamExercisePanel';
import QuickActions from '../components/session/QuickActions';
import FigureSure from '../components/session/FigureSure';
import type { QuickAction } from '../components/session/QuickActions';
import CoursePlayer from '../components/course/CoursePlayer';
import type { CourseDeck, CourseProgressSnapshot } from '../components/course/types';
import type { ScientificControlCommand, ScientificControlName, ScientificPresetId } from '../components/session/scientific/types';
import { estUnMode, modeDepuisRoute, type TutorMode } from '../services/sessionMode';
import { boardVoice } from '../services/boardVoice';
import ReponseAuTableau, { type CarteReponse } from '../components/session/ReponseAuTableau';
import PlanMatiere, { type PlanDeMatiere } from '../components/session/PlanMatiere';
import PlanDuCoursLibre, { type PlanDuCours } from '../components/session/PlanDuCoursLibre';
import ReveilDuProf from '../components/session/ReveilDuProf';

// On conserve la vitesse native d'Academy. Ralentir un WAV avec
// `playbackRate` change aussi sa hauteur et donne une voix artificielle ; les
// pauses doivent venir de la ponctuation et des frontières de phrases.
const TTS_PLAYBACK_RATE = 1.0;

const looksLikeCourseRequest = (text: string) => {
  const normalised = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return /\b(cours|cour|curs|lecon|chapitre|apprendre|etudier|reviser|revision|commencer|demarrer|lancer|suivre)\b/.test(normalised);
};

// Avance de lecture visée par le lecteur de flux PCM, en secondes (le tampon
// de gigue — voir le commentaire du lecteur, plus bas). Basse au départ pour
// que le prof réponde vite, relevée dès la première coupure constatée.
const AVANCE_MIN_S = 0.35;
const AVANCE_MAX_S = 2.5;

/* ------------------------------------------------------------------ */
/*  Raccourcis — adaptés au mode Coaching et au mode Libre/Explain     */
/* ------------------------------------------------------------------ */
const COACHING_QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'compris',
    icon: '✅',
    label: 'Je veux valider',
    prompt: "Je pense avoir compris. Pose-moi deux questions, dont une d'analyse ou d'interprétation, pour valider cet objectif.",
    mode: 'send',
    tooltip: 'Vérifier la maîtrise avant de progresser',
  },
  {
    id: 'bloque',
    icon: '❓',
    label: 'Je bloque',
    prompt: 'Je ne comprends pas. Peux-tu réexpliquer différemment avec un autre exemple plus simple ?',
    mode: 'send',
    tooltip: 'Demander une autre explication',
  },
  {
    id: 'quiz',
    icon: '🎯',
    label: 'Quiz',
    prompt: "Pose-moi un petit quiz de 3 questions pour vérifier que j'ai bien compris cette notion.",
    mode: 'send',
    tooltip: 'Vérifier ma compréhension',
  },
  {
    id: 'exo-bac',
    icon: '📝',
    label: 'Exo BAC',
    prompt: 'Donne-moi un exercice de type BAC marocain sur cette leçon, avec sa correction détaillée.',
    mode: 'send',
    tooltip: 'Exercice BAC avec correction',
  },
  {
    id: 'reexplique',
    icon: '🔁',
    label: 'Réexplique',
    prompt: 'Réexplique cette notion autrement, avec un exemple concret et un schéma si possible.',
    mode: 'send',
    tooltip: 'Réexplication alternative',
  },
  {
    id: 'schema',
    icon: '📊',
    label: 'Schéma',
    prompt: 'Fais-moi un schéma au tableau pour illustrer visuellement cette notion.',
    mode: 'send',
    tooltip: 'Schéma au tableau',
  },
  {
    id: 'resume',
    icon: '🎓',
    label: 'Résumer',
    prompt: 'Résume-moi cette leçon en points clés à retenir pour le BAC.',
    mode: 'send',
    tooltip: 'Résumé de la leçon',
  },
];

/** Réduit une photo (côté le plus long ≤ 1600 px) et la rend en JPEG base64 (data URL). */
function compresserPhoto(fichier: File, cote = 1600, qualite = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(fichier);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const k = Math.min(1, cote / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * k));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * k));
      const ctx = canvas.getContext('2d');
      if (!ctx) { reject(new Error('canvas')); return; }
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', qualite));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); };
    img.src = url;
  });
}

/** Le bilan envoyé par le serveur (backend/app/services/bilan_seance.py). */
interface BilanSeance {
  duree_min: number;
  notions: string[];
  justes: number;
  total: number;
  a_revoir: string[];
  rappels: { label: string; ok: boolean }[];
  photos: number;
  conseil: string;
}

const LIBRE_QUICK_ACTIONS: QuickAction[] = [
  // 06/12/2026 : l'élève dit s'il a compris ; le serveur reconnaît ces deux phrases EXACTES
  // (backend/app/services/retour_comprehension.py) et note la méthode de la dernière figure montrée.
  {
    id: 'compris',
    icon: '✅',
    label: "J'ai compris",
    prompt: "✅ J'ai compris",
    mode: 'send',
    tooltip: "J'ai compris : on vérifie d'une question puis on avance",
  },
  {
    id: 'pas-compris',
    icon: '❓',
    label: 'Pas compris',
    prompt: "❓ Je n'ai pas compris",
    mode: 'send',
    tooltip: 'Pas compris : le tuteur réexplique avec une autre méthode',
  },
  {
    id: 'cours',
    icon: '📚',
    label: 'Cours',
    prompt: 'Fais-moi un cours complet sur ',
    mode: 'inject',
    tooltip: 'Cours détaillé (complète le sujet)',
  },
  {
    id: 'exercice',
    icon: '📝',
    label: 'Exercice',
    prompt: 'Donne-moi un exercice de type BAC marocain sur le sujet en cours, avec correction détaillée.',
    mode: 'send',
    tooltip: 'Exercice BAC avec correction',
  },
  {
    id: 'corriger',
    icon: '✏️',
    label: 'Corriger',
    prompt: 'Corrige ma réponse :\n',
    mode: 'inject',
    tooltip: 'Faire corriger ta réponse',
  },
  {
    id: 'resume',
    icon: '🎯',
    label: 'Résumé',
    prompt: "Fais-moi un résumé en 3 points clés de ce qu'on vient de voir.",
    mode: 'send',
    tooltip: 'Résumer en 3 points',
  },
  {
    id: 'simple',
    icon: '🧠',
    label: 'Plus simple',
    prompt: 'Réexplique-moi ça plus simplement, comme à un débutant.',
    mode: 'send',
    tooltip: 'Réexpliquer plus simplement',
  },
  {
    id: 'detail',
    icon: '➕',
    label: 'Plus détaillé',
    prompt: 'Développe ta dernière réponse avec plus de détails et un exemple concret.',
    mode: 'send',
    tooltip: 'Plus de détails',
  },
  {
    id: 'schema',
    icon: '📊',
    label: 'Schéma',
    prompt: 'Fais-moi un schéma explicatif au tableau.',
    mode: 'send',
    tooltip: 'Schéma au tableau',
  },
];

interface LearningSessionProps {
  mode?: 'standard' | 'libre' | 'explain';
}

interface LessonSummary {
  id: string;
  title_fr: string;
  title_ar?: string;
  learning_objectives?: string[];
}

interface LessonProgressRow {
  lesson_id: string;
  status?: string;
}

/**
 * Convert any legacy / coaching / libre exercise payload into the unified
 * ExamExercise shape consumed by ExamExercisePanel. This guarantees that ALL
 * exercises — regardless of session mode — render with the same layout,
 * the same question navigation, and the same answer areas as the exam mode.
 */
function adaptExerciseToExamFormat(raw: any): ExamExercise {
  const statement =
    raw?.statement ||
    raw?.question ||
    raw?.description ||
    raw?.content ||
    raw?.prompt ||
    raw?.enonce ||
    '';

  const choices = Array.isArray(raw?.choices)
    ? raw.choices.map((c: any, i: number) => ({
        letter: typeof c === 'string' ? String.fromCharCode(65 + i) : (c.letter || c.key || String.fromCharCode(65 + i)),
        text: typeof c === 'string' ? c : (c.label || c.text || c.content || ''),
      }))
    : undefined;

  const questionType = choices && choices.length > 0 ? 'qcm' : (raw?.type || 'open');

  // Build a single-question exercise from the legacy fields. The hints, if
  // present, are appended to the correction so the student still sees them.
  const hintsText = Array.isArray(raw?.hints) && raw.hints.length > 0
    ? '\n\nIndices :\n' + raw.hints
        .map((h: any) => `• ${typeof h === 'string' ? h : (h.text || h.content || '')}`)
        .join('\n')
    : '';

  const solutionText =
    typeof raw?.solution === 'string'
      ? raw.solution
      : (raw?.solution?.text || raw?.solution?.content || raw?.correction || raw?.answer || '');

  const correction = (solutionText || '').toString() + hintsText;

  const question: any = {
    question_index: 1,
    content: statement,
    type: questionType,
    points: Number(raw?.points || raw?.point || 1) || 1,
    correction,
    choices,
    correct_answer: raw?.correct_answer ?? raw?.answer,
  };

  const title = raw?.title || raw?.name || raw?.topic || 'Exercice';

  return {
    exam_id: String(raw?.id || raw?.exercise_id || `local_${Date.now()}`),
    exam_label: title,
    subject: raw?.subject || 'Exercice',
    year: Number(raw?.year) || new Date().getFullYear(),
    session: raw?.session || '',
    exercise_name: title,
    exercise_context: raw?.context || raw?.exercise_context || '',
    topic: raw?.topic || '',
    questions: [question],
    total_points: Number(raw?.points || raw?.total_points || 1) || 1,
  };
}

export default function LearningSession({ mode = 'standard' }: LearningSessionProps) {
  const { chapterId, lessonId } = useParams<{ chapterId: string; lessonId?: string }>();

  // ── LE MODE D'OUVERTURE, ET LE MODE COURANT ──
  //
  // `mode` est la prop de route : elle décide COMMENT la session se connecte
  // (avec ou sans chapitre) et ne bouge plus ensuite — une connexion établie
  // ne se rejoue pas.
  //
  // `activeMode` est ce que l'élève fait MAINTENANT. C'est le serveur qui en
  // décide, via `mode_changed` : le tuteur bascule de cours à exercice sans
  // que personne ne change de page. C'est là toute la fusion — les trois
  // anciennes routes étaient déjà ce même composant, seule l'URL différait.
  const isLibreConnexion = mode === 'libre' || mode === 'explain';
  /** Toute séance ouverte se reconnecte seule après une coupure : libre, explication, et cours (10/12/2026). */
  const reconnexionPossible = isLibreConnexion || Boolean(chapterId);
  const [activeMode, setActiveMode] = useState<TutorMode>(() => modeDepuisRoute(mode));
  // Une parenthèse de prérequis : le tuteur a quitté le cours pour réexpliquer
  // une compétence des années antérieures, et il y reviendra. L'élève doit le
  // voir, sinon il croit que le cours a changé de sujet.
  const [parenthese, setParenthese] = useState<{ titre: string; niveau: string } | null>(null);
  const isLibre = activeMode === 'question' || activeMode === 'examen';
  /**
   * La salle du mode libre (04/12/2026, « même style plein écran que le mode cours ») : la scène occupe tout,
   * le tuteur 3D se tient dans sa colonne à droite (comme en concentration), le chat est un tiroir, et un bouton
   * met la salle en plein écran (le téléphone en paysage y entre au premier geste, comme le lecteur de cours).
   */
  const salleLibre = mode === 'libre';
  const colonneTuteur = useColonneTuteur();
  const salleEnPleinEcran = usePleinEcran();
  useEffect(() => {
    if (!salleLibre) return;
    const auPremierGeste = () => {
      // l'écran reste allumé pendant la séance (06/12/2026)
      garderEcranAllume();
      if (window.matchMedia('(max-height: 520px) and (orientation: landscape) and (pointer: coarse)').matches) void entrerPleinEcran();
    };
    window.addEventListener('pointerdown', auPremierGeste, { once: true });
    return () => { window.removeEventListener('pointerdown', auPremierGeste); relacherEcran(); };
  }, [salleLibre]);
  // Les questions de l'accueil, tirées des lacunes de l'élève : examen, exercice, cours, sinon générales (05/12/2026).
  const [suggestionsAccueil, setSuggestionsAccueil] = useState<SuggestionAccueil[]>([
    { source: 'autre', label: 'Explique-moi le tétanos', prompt: 'Explique-moi le tétanos' },
    { source: 'autre', label: 'شرح ليا la glycolyse', prompt: 'شرح ليا la glycolyse' },
    { source: 'autre', label: "C'est quoi une asymptote ?", prompt: "C'est quoi une asymptote ?" },
    { source: 'autre', label: 'Donne-moi un exercice du bac', prompt: 'Donne-moi un exercice du bac' },
  ]);
  // (08/12/2026) Les dernières séances libres, gardées dans la mémoire de l'élève : un clic y revient.
  const [seancesPassees, setSeancesPassees] = useState<SeanceLibrePassee[]>([]);
  useEffect(() => {
    if (!salleLibre) return;
    let vivant = true;
    getAccueilLibre()
      .then(r => {
        if (!vivant) return;
        if (r.data?.suggestions?.length) setSuggestionsAccueil(r.data.suggestions);
        if (r.data?.seances?.length) setSeancesPassees(r.data.seances);
      })
      .catch(() => { /* on garde les propositions générales */ });
    return () => { vivant = false; };
  }, [salleLibre]);

  const navigate = useNavigate();
  const location = useLocation();
  const { token, student } = useAuthStore();
  const learningContext = useLearningContextStore((state) => state.context);
  const allowedSubjectNames = learningContext?.subject_names || [];
  const subjectScopeLabel = allowedSubjectNames.length > 0
    ? allowedSubjectNames.join(', ')
    : 'tes matières';
  const {
    sessionId, setSessionId, setPhase,
    isProcessing, processingStage, setProcessing,
    isSpeaking, setSpeaking, addMessage, updateMessage, conversation,
    setLanguage, clearSession, language,
    isRecording, isStudentTyping,
  } = useSessionStore();

  const [connected, setConnected] = useState(false);
  const [lessonInfo, setLessonInfo] = useState<LessonSummary | null>(null);
  const [, setNextLesson] = useState<LessonSummary | null>(null);
  const [courseDeck, setCourseDeck] = useState<CourseDeck | null>(null);
  const [courseProgress, setCourseProgress] = useState<CourseProgressSnapshot | null>(null);
  const [currentMedia, setCurrentMedia] = useState<any>(null);
  const [showMedia, setShowMedia] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  // Mobile-first: chat collapsed by default on phones so the board/avatar fills
  // the screen. On tablet/desktop (>=768px) the side panel stays visible.
  const [showChat, setShowChat] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    // Mode libre (04/12/2026) : présenté comme un cours en concentration, la scène d'abord ; le chat est un tiroir.
    if (mode === 'libre') return false;
    return window.matchMedia('(min-width: 768px)').matches;
  });
  const showChatRef = useRef(showChat);
  const chatBeforeBoardFocusRef = useRef(showChat);
  const boardFocusRef = useRef(false);
  useEffect(() => { showChatRef.current = showChat; }, [showChat]);
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 767px)').matches;
  });
  // Counts AI messages that arrived while the chat drawer was hidden
  const [unreadCount, setUnreadCount] = useState(0);
  // Floating "last AI message" toast shown when chat is masked on mobile
  const [aiPreview, setAiPreview] = useState<{ id: string; text: string } | null>(null);
  const lastConversationLenRef = useRef(0);
  const aiPreviewTimerRef = useRef<number | null>(null);
  const [ttsErrorMessage, setTtsErrorMessage] = useState<string | null>(null);
  const [whiteboardData, setWhiteboardData] = useState<any[] | null>(null);
  const [whiteboardSchemaId, setWhiteboardSchemaId] = useState<string | null>(null);
  const [boardContent, setBoardContent] = useState<any | null>(null);
  const [liveScript, setLiveScript] = useState<any | null>(null);
  const [scientificControl, setScientificControl] = useState<ScientificControlCommand | null>(null);
  // Commandes du tuteur pour un laboratoire HTML : une à la fois, le professeur vole jusqu'au bouton et appuie.
  const [labControl, setLabControl] = useState<LabControlCommand | null>(null);
  const labQueue = useRef<Record<string, unknown>[]>([]);
  const labBusy = useRef(false);
  const labSequence = useRef(0);
  const dispatchLabControl = useCallback(() => {
    if (labBusy.current) return;
    const next = labQueue.current.shift();
    if (!next) return;
    labBusy.current = true;
    const command = String(next.command ?? '');
    setLabControl({ sequence: ++labSequence.current, command, message: next });
    // Un pointage (il explique un repère, le doigt dessus) dure le temps d'une phrase ; un appui est bref.
    const delai = POINTING_COMMANDS.has(command) ? Math.round(PROFESSOR_POINT_HOLD_MS * 0.7) : PROFESSOR_REACH_MS + 700;
    window.setTimeout(() => { labBusy.current = false; dispatchLabControl(); }, delai);
  }, []);

  // Émotions du professeur : déduites des mots du tuteur et de l'élève, une fois par message et par émotion,
  // et un salut à la connexion.
  const [professorEmotion, setProfessorEmotion] = useState<{ kind: ProfessorEmotionKind; key: number } | null>(null);
  const emotionsFired = useRef<Map<string, Set<string>>>(new Map());
  const lastGreetAt = useRef(0);
  const lastEmotionAt = useRef<{ kind: string; at: number }>({ kind: '', at: 0 });
  const expressEmotion = useCallback((kind: ProfessorEmotionKind) => {
    if (kind === 'greet') {
      if (Date.now() - lastGreetAt.current < 10000) return;
      lastGreetAt.current = Date.now();
    }
    // La même réaction peut arriver deux fois (les mots « Bravo » et la balise <eval>correct</eval>) : une seule suffit.
    if (lastEmotionAt.current.kind === kind && Date.now() - lastEmotionAt.current.at < 4000) return;
    lastEmotionAt.current = { kind, at: Date.now() };
    setProfessorEmotion({ kind, key: Date.now() });
  }, []);
  useEffect(() => {
    const last = conversation[conversation.length - 1];
    if (!last) return;
    const kind = detectProfessorEmotion(last.text, last.speaker === 'ai' ? 'ai' : 'student');
    if (!kind) return;
    const fired = emotionsFired.current.get(last.id) ?? new Set<string>();
    if (fired.has(kind)) return;
    fired.add(kind);
    emotionsFired.current.set(last.id, fired);
    expressEmotion(kind);
  }, [conversation, expressEmotion]);
  useEffect(() => { if (connected) expressEmotion('greet'); }, [connected, expressEmotion]);
  // L'élève répond à un exercice du tableau ou vérifie une mesure dans un laboratoire : bravo s'il a juste,
  // non de la tête puis encouragement sinon.
  useEffect(() => {
    const reagir = (event: Event) => {
      expressEmotion(emotionPourReponse(!!(event as CustomEvent<{ juste: boolean }>).detail?.juste));
    };
    window.addEventListener(REPONSE_ELEVE_EVENT, reagir);
    return () => window.removeEventListener(REPONSE_ELEVE_EVENT, reagir);
  }, [expressEmotion]);
  // Il réfléchit vraiment : un 🤔 après 1,5 s de traitement, pas pour une réponse immédiate.
  useEffect(() => {
    if (!isProcessing) return;
    const timer = window.setTimeout(() => expressEmotion('think'), 1500);
    return () => window.clearTimeout(timer);
  }, [isProcessing, expressEmotion]);
  // À qui appartient la voix : au chat, ou au tableau ?
  //
  // Elle a longtemps appartenu au chat SANS exception, et pour une bonne
  // raison : le tableau n'écrit que des titres et des formules, et lui donner
  // la parole revenait à faire réciter à l'élève un squelette de notes
  // pendant que le vrai cours, porté par le chat, partait à la poubelle.
  //
  // Cette raison tombe quand le script porte lui-même les explications —
  // c'est-à-dire quand ses `write` ont un `say`. Le tableau devient alors le
  // cours entier : il écrit une ligne, la LIT en français au moment où il
  // l'écrit, l'EXPLIQUE, et seulement après passe à la suivante. C'est le
  // rythme d'un prof en live, et il exige une seule voix.
  //
  // ── Ce qui est écrit est LU, avec ou sans `say` ──
  //
  // La condition a longtemps exigé un `say` : sans explication attachée, le
  // tableau restait muet. Elle laissait dehors TOUS les tableaux convertis
  // depuis un `show_board` — `_board_lines_to_live_steps` ne produit pas de
  // `say` — c'est-à-dire la moitié des tableaux de la séance. Résultat vu le
  // 20 août 2026 : la relation « τ = R × C », les unités « R en ohms, C en
  // farads » et la fonction « u_C(t) = E(1 − e^(−t/τ)) » s'écrivaient sans
  // qu'un mot ne soit prononcé, pendant que le chat parlait d'autre chose.
  //
  // Une ligne écrite au tableau est une ligne à lire : c'est le geste de base
  // du professeur. Le `say`, lui, reste ce qui l'EXPLIQUE en plus — quand le
  // script en porte un.
  //
  // La règle « une seule voix à la fois » ne bouge pas : le tableau attend que
  // la voix du chat se taise avant de commencer (cf. `attendreLeSilence`).
  const liveBoardVoice = useMemo(
    () => Array.isArray(liveScript?.steps) && liveScript.steps.some(
      (s: any) => s?.action === 'write' && typeof s?.line?.content === 'string'
        && s.line.content.trim().length > 0,
    ),
    [liveScript],
  );
  const [showWhiteboard, setShowWhiteboard] = useState(false);
  useEffect(() => {
    // Le serveur, la barre de la page et le bouton du tableau peuvent tous le
    // fermer. Si cela arrive en plein écran, le composant est démonté avant
    // de pouvoir émettre `focus=false` : on restaure donc le chat ici aussi.
    if (!showWhiteboard && boardFocusRef.current) {
      boardFocusRef.current = false;
      if (chatBeforeBoardFocusRef.current) setShowChat(true);
    }
  }, [showWhiteboard]);
  const [currentExercise, setCurrentExercise] = useState<any | null>(null);
  const [showExercise, setShowExercise] = useState(false);
  const [examExercises, setExamExercises] = useState<ExamExercise[]>([]);
  const [showExamPanel, setShowExamPanel] = useState(false);
  const [examQuery, setExamQuery] = useState<string>('');
  /**
   * Exercice du bac qui attend la fin de l'explication (mode libre, 04/12/2026) : le tuteur rappelle d'abord la notion
   * et la méthode, figure à l'appui ; l'exercice s'ouvre quand il a fini de parler (ou au clic de l'élève).
   */
  const [exerciceBanque, setExerciceBanque] = useState<{ id: string; titre: string } | null>(null);
  const [examEnAttente, setExamEnAttente] = useState<{ exercises: ExamExercise[]; query: string } | null>(null);
  const examVuParlerRef = useRef(false);
  /** Mode libre : la réponse a une partie suivante (balise <suite>) — bouton « Suite », comme dans le cours. */
  const [suiteTitre, setSuiteTitre] = useState<string | null>(null);
  
  // Seule la fin de leçon reste affichée : les objectifs et les phases ne
  // pilotent plus rien depuis que leurs deux bandeaux ont quitté le haut de
  // l'écran (cf. le commentaire au-dessus de « Lesson Completed Banner »).
  const [, setLessonCompleted] = useState(false);

  // Le titre suit le mode COURANT : c'est le seul repère qui dit à l'élève ce
  // qui se passe, maintenant qu'il ne change plus d'écran ni d'URL.
  const titreSession =
    parenthese ? `Parenthèse : ${parenthese.titre}`
    : activeMode === 'examen' ? 'Examen'
    : activeMode === 'exercice' ? 'Exercices'
    : activeMode === 'question' ? 'Tes questions'
    // un cours au tableau porte SON titre : la leçon de la base s'appelle encore « Laboratoire guidé — … »
    : (courseDeck?.title || lessonInfo?.title_fr || 'Cours');
  const sousTitreSession =
    parenthese ? `Rappel de ${parenthese.niveau} — on revient au cours juste après`
    : activeMode === 'examen' ? 'Conditions réelles — chrono et note sur 20'
    : activeMode === 'exercice' ? 'Cherche d’abord, le tuteur corrige ta méthode'
    : activeMode === 'question' ? `Pose tes questions sur ${allowedSubjectNames.length === 1 ? allowedSubjectNames[0] : 'tes matières'}`
    : (lessonInfo?.title_ar || subjectScopeLabel);

  // Quick-actions injection state
  const [injectedText, setInjectedText] = useState<string | undefined>(undefined);
  const [injectKey, setInjectKey] = useState(0);

  // Contextual quick-reply suggestions from the AI (aligned on its last question)
  const [contextSuggestions, setContextSuggestions] = useState<QuickAction[]>([]);
  // (07/12/2026) Mode libre : la question du tuteur ouvre sa réponse au tableau (QCM, vrai/faux, case à écrire).
  const [carteReponse, setCarteReponse] = useState<CarteReponse | null>(null);
  // (08/12/2026, l'utilisateur) La carte n'apparaît que quand le tuteur POSE la question (services/carteAuBonMoment.js) :
  // elle arrive avec la réponse écrite, et attend ici que la voix dise la question, ou qu'elle ait fini.
  const carteEnAttenteRef = useRef<{ carte: CarteReponse; attente: AttenteCarte } | null>(null);
  const minuterieCarteRef = useRef<number | null>(null);
  const oublierCarteEnAttente = () => {
    carteEnAttenteRef.current = null;
    if (minuterieCarteRef.current !== null) { window.clearInterval(minuterieCarteRef.current); minuterieCarteRef.current = null; }
  };
  const attendreLaQuestion = (carte: CarteReponse) => {
    oublierCarteEnAttente();
    carteEnAttenteRef.current = { carte, attente: { recueA: performance.now(), aParle: false, silenceDepuis: null,
      question: carte.question } };
    const verifier = () => {
      const enAttente = carteEnAttenteRef.current;
      if (!enAttente) { oublierCarteEnAttente(); return; }
      const r = etapeCarte(enAttente.attente, {
        maintenant: performance.now(),
        parle: useSessionStore.getState().isSpeaking || voiceFloor.tableauParle,
        phrase: voixEnCours.texte,
      });
      enAttente.attente = r.attente;
      if (r.montrer) {
        oublierCarteEnAttente();
        console.log(`[Réponse au tableau] carte ouverte : ${r.raison}`);
        setCarteReponse(enAttente.carte);
      }
    };
    minuterieCarteRef.current = window.setInterval(verifier, 250);
    verifier();
  };
  useEffect(() => () => oublierCarteEnAttente(), []);
  // (07/12/2026, l'utilisateur : « le bloc de question masque l'expérience, le déplacer en bas ») : la hauteur de la
  // carte, mesurée, est retirée en bas de la figure : la simulation se réduit au-dessus au lieu d'être couverte.
  const [hauteurCarte, setHauteurCarte] = useState(0);
  const observateurCarte = useRef<ResizeObserver | null>(null);
  const refCarte = useCallback((el: HTMLDivElement | null) => {
    observateurCarte.current?.disconnect();
    observateurCarte.current = null;
    if (!el) { setHauteurCarte(0); return; }
    // mesurée tout de suite (et à l'image suivante), puis suivie : l'observateur seul peut tarder à se déclencher
    setHauteurCarte(Math.ceil(el.getBoundingClientRect().height));
    requestAnimationFrame(() => setHauteurCarte(Math.ceil(el.getBoundingClientRect().height)));
    const ro = new ResizeObserver(() => setHauteurCarte(Math.ceil(el.getBoundingClientRect().height)));
    ro.observe(el);
    observateurCarte.current = ro;
  }, []);
  // (07/12/2026) Changement de matière : le plan de la matière au tableau, cliquable (services/plan_matiere.py).
  const [planMatiere, setPlanMatiere] = useState<PlanDeMatiere | null>(null);
  // (08/12/2026) Le plan du cours en cours dans le mode libre : notions faites, en cours, à venir.
  const [planCours, setPlanCours] = useState<PlanDuCours | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  /** Morceau de la file en cours de lecture — pour pouvoir le couper net. */
  const chunkAudioRef = useRef<HTMLAudioElement | null>(null);
  /** Le tableau a la parole : l'audio du chat est écarté pour ce tour. */
  const tableauParleRef = useRef(false);
  const audioUrlRef = useRef<string | null>(null);
  const handlersRegisteredRef = useRef(false);
  /*
   * Coupure du WebSocket (audit du 07/12/2026) : avant, l'écran repassait à « Connexion… » pour toujours, et un
   * message tapé pendant la coupure s'affichait comme envoyé puis se perdait. Désormais la page se reconnecte seule
   * (1 s, 2 s, 4 s… jusqu'à 6 essais, et dès que le réseau revient), reprend la séance sans nouveau salut, puis
   * envoie les messages gardés pendant la coupure.
   */
  const [reconnexion, setReconnexion] = useState<null | 'en_cours' | 'echec'>(null);
  const reconnexionEssaiRef = useRef(0);
  const reconnexionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnexionEnCoursRef = useRef(false);
  const fileHorsLigneRef = useRef<object[]>([]);
  const envoyerInitLibreRef = useRef<(langue: SessionLanguage, reprise: boolean) => boolean>(() => false);
  /** Le message d'ouverture du cours, gardé pour le renvoyer tel quel (avec la conversation) après une coupure. */
  const initCoursRef = useRef<Record<string, unknown> | null>(null);
  /*
   * Bug 2 de l'audit (07/12/2026) : la séance libre n'était jamais ouverte ni fermée côté serveur (`sessionId` n'existe
   * qu'en mode cours), et un seul appui sur ← la terminait. Elle a maintenant sa ligne `libre_conversations`, fermée
   * à la sortie (même onglet fermé), et quitter une séance commencée demande confirmation.
   */
  const conversationLibreIdRef = useRef<string | null>(null);
  const [confirmerFin, setConfirmerFin] = useState(false);
  /** Élève en danger (sécurité, 07/12/2026) : le message du serveur et les numéros d'urgence, en carte. */
  /** Le bilan de fin de séance libre (07/12/2026) : construit par le serveur à partir de ce qu'il a noté. */
  const [bilan, setBilan] = useState<BilanSeance | null>(null);
  const attenteBilanRef = useRef<((b: BilanSeance | null) => void) | null>(null);
  const [soutien, setSoutien] = useState<{ texte: string; ressources: { nom: string; numero: string }[] } | null>(null);
  const fermerSeanceLibre = (pageQuiSeFerme = false) => {
    const id = conversationLibreIdRef.current;
    if (!id) return;
    conversationLibreIdRef.current = null;
    const total = useSessionStore.getState().conversation.length;
    if (pageQuiSeFerme) endLibreSessionKeepalive(id, total);
    else void endLibreSession(id, total).catch(() => {});
  };
  const fermerSeanceLibreRef = useRef(fermerSeanceLibre);
  fermerSeanceLibreRef.current = fermerSeanceLibre;
  useEffect(() => {
    const auDepart = () => fermerSeanceLibreRef.current(true);
    window.addEventListener('pagehide', auDepart);
    return () => window.removeEventListener('pagehide', auDepart);
  }, []);
  useEffect(() => {
    if (!confirmerFin) return;
    const echap = (e: KeyboardEvent) => { if (e.key === 'Escape') setConfirmerFin(false); };
    window.addEventListener('keydown', echap);
    return () => window.removeEventListener('keydown', echap);
  }, [confirmerFin]);
  /** « Le prof réfléchit » depuis trop longtemps (bug 5 de l'audit) : on le dit, on rend la main. */
  const [reponseEnRetard, setReponseEnRetard] = useState(false);
  const showExamPanelRef = useRef(false);
  const courseIntentRoutingRef = useRef(false);
  const libraryCourseRequestRef = useRef(false);

  // Keep ref in sync so WS handlers always read current value
  useEffect(() => { showExamPanelRef.current = showExamPanel; }, [showExamPanel]);

  // ── Mobile viewport tracking ──────────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent | MediaQueryList) => setIsMobile(e.matches);
    onChange(mq);
    mq.addEventListener?.('change', onChange as any);
    return () => mq.removeEventListener?.('change', onChange as any);
  }, []);

  // Les parcours scénarisés sont narrés en darija par défaut. L'élève peut
  // toujours choisir FR ou عربي ensuite depuis l'en-tête de la session.
  useEffect(() => {
    if (!courseDeck) return;
    setLanguage('mixed');
    if (connected) {
      wsService.sendJson({ type: 'set_language', language: 'mixed' });
    }
  }, [connected, courseDeck, setLanguage]);

  // ── Auto-collapse chat on mobile when a content panel takes the stage ──
  useEffect(() => {
    if (!isMobile) return;
    const anyPanelOpen = showWhiteboard || showMedia || showExamPanel || showExercise;
    if (anyPanelOpen && showChat) {
      setShowChat(false);
    }
    // Don't auto-reopen — user keeps control via FAB / header toggle.
  }, [isMobile, showWhiteboard, showMedia, showExamPanel, showExercise]);
  // (intentionally excluding showChat from deps to avoid re-closing after manual reopen)

  // ── Track new AI messages: unread badge + floating preview toast ──
  useEffect(() => {
    const prevLen = lastConversationLenRef.current;
    const len = conversation.length;
    lastConversationLenRef.current = len;
    if (len <= prevLen) return;
    const last = conversation[len - 1];
    if (!last || last.speaker !== 'ai') return;
    if (showChat) return; // chat visible → user already sees it
    // New AI message while chat hidden
    setUnreadCount((c) => c + 1);
    const text = (last.text || '').trim();
    if (text) {
      setAiPreview({ id: last.id, text });
      if (aiPreviewTimerRef.current) window.clearTimeout(aiPreviewTimerRef.current);
      aiPreviewTimerRef.current = window.setTimeout(() => setAiPreview(null), 6000);
    }
  }, [conversation, showChat]);

  // Reset unread + preview when user opens chat
  useEffect(() => {
    if (showChat) {
      setUnreadCount(0);
      setAiPreview(null);
      if (aiPreviewTimerRef.current) {
        window.clearTimeout(aiPreviewTimerRef.current);
        aiPreviewTimerRef.current = null;
      }
    }
  }, [showChat]);

  const handleSimulationUpdate = useCallback((simulationState: any) => {
    console.log('[LearningSession] Simulation message received:', simulationState?.type, simulationState);
    if (!wsService.isConnected) {
      console.warn('[LearningSession] WebSocket not connected, cannot forward simulation message');
      return;
    }
    const originalType = simulationState?.type;
    const { type: _ignoredType, ...simulationPayload } = simulationState || {};
    if (originalType === 'simulation_manifest') {
      console.log('[LearningSession] Forwarding simulation_manifest to backend');
      wsService.sendJson({
        ...simulationPayload,
        type: 'simulation_manifest'
      });
    } else {
      wsService.sendJson({
        ...simulationPayload,
        type: 'simulation_update'
      });
    }
  }, []);

  useEffect(() => {
    // Check authentication first
    if (!token) {
      setError('Connecte-toi pour accéder à cette page.');
      setTimeout(() => navigate('/login'), 2000);
      return;
    }

    // Delay init so React StrictMode cleanup cancels the first mount's timer
    // before any WebSocket connection opens — ensures exactly ONE connection.
    const initTimer = setTimeout(() => {
      initSession();
    }, 80);

    return () => {
      clearTimeout(initTimer);
      speechService.stop();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
        audioUrlRef.current = null;
      }
      // Le morceau de voix en cours de lecture (10 décembre 2026) : il continuait après avoir quitté la page.
      if (chunkAudioRef.current) {
        try { chunkAudioRef.current.pause(); } catch { /* déjà arrêté */ }
        chunkAudioRef.current = null;
      }
      audioChunksRef.current = [];
      isPlayingChunksRef.current = false;
      expectedChunksRef.current = 0;
      totalChunksFinalRef.current = 0;
      relanceAudioRef.current = null;
      arreterFluxPcm();
      // Le contexte audio appartient à l'application, pas à cette page : le
      // fermer ici obligeait la session suivante à en recréer un, né
      // « suspended », et donc à redemander l'autorisation du son.
      streamingTextRef.current = '';
      streamingMsgIdRef.current = null;
      if (streamingRafRef.current) cancelAnimationFrame(streamingRafRef.current);
      streamingRafRef.current = null;
      handlersRegisteredRef.current = false;
      wsService.disconnect();
      // L'identifiant est lu maintenant : la variable de ce nettoyage date du montage (toujours vide), et la séance
      // n'était donc jamais close côté serveur.
      const seanceOuverte = useSessionStore.getState().sessionId;
      if (seanceOuverte) endSession(seanceOuverte).catch(() => {});
      fermerSeanceLibreRef.current(true);
      clearSession();
    };
  }, []);

  /**
   * L'ouverture d'une séance libre / explain. Avec `reprise` (reconnexion après une coupure, audit du 07/12/2026), le
   * serveur reprend la conversation qu'on lui renvoie, sans redire bonjour.
   */
  const envoyerInitLibre = (langue: SessionLanguage, reprise: boolean): boolean => {
    // For explain mode, read exam question context from sessionStorage
    const explainCtx = mode === 'explain' ? JSON.parse(sessionStorage.getItem('explain_context') || '{}') : {};
    const explainSubject = explainCtx.subject || 'Général';
    const explainHasAnswer = explainCtx.hasAnswer || false;

    return wsService.sendJson({
      type: 'init_session',
      mode: mode === 'explain' ? 'explain' : 'libre',
      subject: mode === 'explain' ? explainSubject : 'Mes matières',
      chapter_title: '',
      lesson_title: mode === 'explain' ? 'Explication Examen' : 'Mode Libre',
      objective: mode === 'explain'
        ? (explainHasAnswer
            ? "Expliquer en PROFONDEUR la réponse de cette question d'examen avec démonstration, cours associé, schémas et astuces BAC. UTILISE le tableau (whiteboard) pour illustrer."
            : "Aider l'élève à COMPRENDRE cette question d'examen SANS donner la réponse. Donne la méthode, les notions du cours utiles, et illustre avec des schémas au tableau.")
        : `Répondre uniquement aux questions de l'étudiant sur ses matières autorisées : ${subjectScopeLabel}`,
      scenario: mode === 'explain' ? JSON.stringify(explainCtx) : '',
      student_name: student?.full_name || 'l\'étudiant',
      proficiency: 'intermédiaire',
      language: langue,
      teaching_mode: 'Socratique',
      ...(reprise ? { reprise: true, historique: historiqueDeReprise() } : {}),
    });
  };

  /** Les 20 derniers échanges, renvoyés au serveur après une coupure. Les messages gardés pendant la coupure partent
   *  juste après, en `text_input` : pas deux fois. */
  const historiqueDeReprise = () => useSessionStore.getState().conversation
    .filter((m) => m.text?.trim() && !(m.speaker === 'student'
      && fileHorsLigneRef.current.some((f) => (f as { text?: string }).text === m.text)))
    .slice(-20)
    .map((m) => ({ role: m.speaker === 'student' ? 'user' : 'assistant', content: m.text }));

  /** Rouvre la séance après une coupure : le libre renvoie son ouverture, le cours la sienne, chacun avec l'historique. */
  const envoyerReprise = (langue: SessionLanguage): boolean => {
    if (isLibreConnexion) return envoyerInitLibre(langue, true);
    if (!initCoursRef.current) return false;
    return wsService.sendJson({ ...initCoursRef.current, language: langue, reprise: true, historique: historiqueDeReprise() });
  };
  envoyerInitLibreRef.current = (langue, reprise) => (reprise ? envoyerReprise(langue) : envoyerInitLibre(langue, false));

  /** Envoie ce que l'élève a dit pendant la coupure, dans l'ordre. */
  const viderFileHorsLigne = () => {
    while (fileHorsLigneRef.current.length) {
      if (!wsService.sendJson(fileHorsLigneRef.current[0])) return;
      fileHorsLigneRef.current.shift();
    }
  };

  // Les handlers WS sont posés UNE fois : ces fonctions ne lisent donc que des refs et des setters stables.
  const reconnecter = async () => {
    if (reconnexionEnCoursRef.current || wsService.isConnected) return;
    reconnexionEnCoursRef.current = true;
    setReconnexion('en_cours');
    try {
      await wsService.connect(await getFreshAccessToken(), 0);
      setConnected(true);
      envoyerInitLibreRef.current(useSessionStore.getState().language, true);
      viderFileHorsLigne();
      reconnexionEssaiRef.current = 0;
      setReconnexion(null);
    } catch (err) {
      console.warn('[WebSocket] Reconnexion échouée', err);
      reconnexionEnCoursRef.current = false;
      planifierReconnexion();
      return;
    }
    reconnexionEnCoursRef.current = false;
  };

  const planifierReconnexion = () => {
    if (!reconnexionPossible || reconnexionTimerRef.current || reconnexionEnCoursRef.current) return;
    reconnexionEssaiRef.current += 1;
    if (reconnexionEssaiRef.current > 6) {
      setReconnexion('echec');
      return;
    }
    setReconnexion('en_cours');
    const delai = Math.min(1000 * 2 ** (reconnexionEssaiRef.current - 1), 15000);
    reconnexionTimerRef.current = setTimeout(() => {
      reconnexionTimerRef.current = null;
      void reconnecter();
    }, delai);
  };

  /** Bouton « Reconnecter » et retour du réseau : on repart tout de suite, compteur remis à zéro. */
  const reconnecterMaintenant = () => {
    if (reconnexionTimerRef.current) clearTimeout(reconnexionTimerRef.current);
    reconnexionTimerRef.current = null;
    reconnexionEssaiRef.current = 0;
    void reconnecter();
  };
  const reconnecterMaintenantRef = useRef(reconnecterMaintenant);
  reconnecterMaintenantRef.current = reconnecterMaintenant;
  const planifierReconnexionRef = useRef(planifierReconnexion);
  planifierReconnexionRef.current = planifierReconnexion;

  // Le réseau revient, ou l'élève revient sur l'onglet : on n'attend pas le prochain essai.
  useEffect(() => {
    if (!reconnexionPossible) return;
    const relancer = () => {
      if (!wsService.isConnected && (reconnexionEssaiRef.current > 0 || reconnexionTimerRef.current)) {
        reconnecterMaintenantRef.current();
      }
    };
    const auRetourVisible = () => { if (document.visibilityState === 'visible') relancer(); };
    window.addEventListener('online', relancer);
    document.addEventListener('visibilitychange', auRetourVisible);
    return () => {
      window.removeEventListener('online', relancer);
      document.removeEventListener('visibilitychange', auRetourVisible);
      if (reconnexionTimerRef.current) clearTimeout(reconnexionTimerRef.current);
      reconnexionTimerRef.current = null;
    };
  }, [reconnexionPossible]);

  /*
   * Délai de garde sur « Le prof réfléchit » (audit du 07/12/2026) : si rien n'arrive, les suggestions, les cartes et
   * « Suite » restaient désactivées pour toujours. Au bout de 45 s sans nouvelle étape, on rend la main à l'élève et on
   * le lui dit ; une réponse qui arrive plus tard s'affiche normalement.
   */
  useEffect(() => {
    if (!isProcessing) return;
    setReponseEnRetard(false);
    const garde = setTimeout(() => {
      console.warn('[Session] Pas de réponse après 45 s : on rend la main à l\'élève');
      setProcessing(false);
      setReponseEnRetard(true);
      if (reconnexionPossible && !wsService.isConnected) reconnecterMaintenantRef.current();
    }, 45000);
    return () => clearTimeout(garde);
  }, [isProcessing, processingStage, reconnexionPossible, setProcessing]);

  /**
   * Le dernier échange de la séance libre (bug 7 de l'audit) : la dernière question de l'élève et la réponse qui la
   * suit. Rien tant que l'élève n'a pas parlé : le salut d'ouverture laisse l'accueil et ses suggestions.
   */
  const dernierEchange = useMemo(() => {
    let iQuestion = -1;
    for (let i = conversation.length - 1; i >= 0; i--) {
      if (conversation[i].speaker === 'student' && conversation[i].text?.trim()) { iQuestion = i; break; }
    }
    if (iQuestion < 0) return null;
    const reponses = conversation.slice(iQuestion + 1).filter((m) => m.speaker === 'ai' && m.text?.trim());
    return {
      question: conversation[iQuestion].text.trim(),
      reponse: reponses.map((m) => m.text.trim()).join('\n\n'),
    };
  }, [conversation]);

  // (09/12/2026, l'utilisateur) Les phrases du professeur en haut de sa colonne, et ce que le micro a compris de
  // l'élève (transcription MoulSot) : avant le premier mot de l'élève, le salut d'ouverture.
  const [derniereTranscription, setDerniereTranscription] = useState('');
  const parolesDuProf = useMemo(() => {
    if (dernierEchange) return dernierEchange.reponse;
    return [...conversation].reverse().find((m) => m.speaker === 'ai' && m.text?.trim())?.text ?? '';
  }, [conversation, dernierEchange]);

  // (07/12/2026, point 5) L'élève parle (écrit, micro, bouton, photo) : le bouton « Suite » de la réponse précédente
  // s'efface ; le serveur le renvoie (suite_disponible) si la nouvelle réponse a elle aussi une suite.
  useEffect(() => {
    const dernier = conversation[conversation.length - 1];
    if (dernier?.speaker === 'student') setSuiteTitre(null);
  }, [conversation.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // Le message « en retard » part dès que le prof répond enfin.
  useEffect(() => {
    if (reponseEnRetard) setReponseEnRetard(false);
  }, [conversation.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const initSession = async () => {
    // La connexion suit le mode d'OUVERTURE, pas le mode courant : basculer
    // en « question » au milieu d'un cours ne doit pas faire croire qu'on n'a
    // plus besoin du chapitre, ni relancer la session.
    if (!token || (!chapterId && !isLibreConnexion)) {
      setIsLoading(false);
      return;
    }

    // Darija par défaut. Un élève qui a explicitement choisi `fr` ou `ar` garde
    // son choix ; c'est seulement l'absence de préférence qui bascule sur
    // `mixed`, la langue d'enseignement et la seule que notre voix sait dire.
    // Mode libre (04/12/2026) : toujours en darija au départ, quel que soit le choix enregistré ; FR / عربي restent
    // dans l'en-tête pour la séance.
    const preferredLanguage = mode === 'libre' ? 'mixed' : ((student?.preferred_language as SessionLanguage) || 'mixed');
    setLanguage(preferredLanguage);

    setIsLoading(true);
    setError(null);

    try {
      if (isLibreConnexion) {
        // --- LIBRE / EXPLAIN MODE: no chapter/lesson, connect WS directly ---
        console.log(`[Session] ${mode} mode — setting up handlers then connecting`);
        setupWSHandlers();

        // Toujours partir avec un jeton frais : celui du store peut avoir
        // expire pendant que l'eleve lisait la page.
        await wsService.connect(await getFreshAccessToken());
        console.log(`[Session] WebSocket connected (${mode})`);
        setConnected(true);

        envoyerInitLibre(preferredLanguage, false);
        if (mode === 'libre' && !conversationLibreIdRef.current) {
          startLibreSession('Séance libre')
            .then((r) => { conversationLibreIdRef.current = r.data?.id ?? null; })
            .catch((err) => console.warn('[Libre] Séance non enregistrée', err));
        }
        console.log(`[Session] init_session sent (${mode})`);
        setIsLoading(false);
        return;
      }

      // --- STANDARD MODE: load chapter/lesson ---
      console.log('[Session] Loading lessons for chapter:', chapterId);
      const lessonsRes = await getLessons(chapterId!);
      console.log('[Session] Lessons response:', lessonsRes);
      const lessons: LessonSummary[] = Array.isArray(lessonsRes.data) ? lessonsRes.data : [];
      let lesson = lessonId ? lessons.find((item) => item.id === lessonId) : null;
      let isReview = false;

      if (!lesson && lessons.length > 0) {
        try {
          const progressRes = await getAllLessonProgress();
          const progressRows: LessonProgressRow[] = Array.isArray(progressRes.data)
            ? progressRes.data
            : (Array.isArray(progressRes.data?.progress) ? progressRes.data.progress : []);
          const progressByLesson = new Map(
            progressRows.map((row) => [row.lesson_id, row])
          );
          lesson = lessons.find((item) => progressByLesson.get(item.id)?.status !== 'completed');
          if (!lesson) {
            lesson = lessons[0];
            isReview = true;
          }
        } catch (progressError) {
          console.warn('[Session] Unable to load lesson progress; using first lesson', progressError);
          lesson = lessons[0];
        }
      }
      
      if (!lesson) {
        console.error('[Session] No lesson found in response:', lessonsRes.data);
        setError('Aucune leçon trouvée pour ce chapitre.');
        setTimeout(() => navigate('/dashboard'), 2000);
        return;
      }
      
      setLessonInfo(lesson);
      const selectedLessonIndex = lessons.findIndex((item) => item.id === lesson.id);
      setNextLesson(
        selectedLessonIndex >= 0 && selectedLessonIndex < lessons.length - 1
          ? lessons[selectedLessonIndex + 1]
          : null
      );

      // The authored deck is the default course surface. A 404 simply means
      // that this lesson still uses the legacy AI-led session.
      let loadedCourseDeck: CourseDeck | null = null;
      try {
        const courseRes = await getCourseDeck(lesson.id);
        loadedCourseDeck = courseRes.data?.deck || null;
        setCourseDeck(loadedCourseDeck);
        setCourseProgress(courseRes.data?.progress || null);
      } catch (courseError: any) {
        setCourseDeck(null);
        setCourseProgress(null);
        if (courseError?.response?.status !== 404) {
          console.warn('[Session] Unable to load authored course deck', courseError);
        }
      }

      // Create session in DB
      try {
        const sessionRes = await startSession(lesson.id, isReview);
        setSessionId(sessionRes.data.id);
      } catch (sessionErr: any) {
        if (sessionErr.response?.status === 401) {
          setError('Ta session a expiré. Reconnecte-toi.');
          setTimeout(() => {
            useAuthStore.getState().logout();
            navigate('/login');
          }, 2000);
          return;
        }
        throw sessionErr;
      }

      // Connect WebSocket
      console.log('[Session] Connecting WebSocket with token:', token?.substring(0, 20) + '...');
      await wsService.connect(await getFreshAccessToken());
      console.log('[Session] WebSocket connected');
      setConnected(true);

      // Set up WebSocket handlers
      setupWSHandlers();

      // Initialize AI session
      console.log('[Session] Sending init_session with lesson_id:', lesson.id);
      const initCours = {
        type: 'init_session',
        lesson_id: lesson.id,  // IMPORTANT: needed for loading resources
        subject: 'SVT',
        chapter_title: '',
        lesson_title: lesson.title_fr,
        objective: lesson.learning_objectives?.[0] || '',
        learning_objectives: lesson.learning_objectives || [],
        phase: 'activation',
        student_name: student?.full_name || 'l\'étudiant',
        language: preferredLanguage,
        teaching_mode: 'Socratique',
        course_player_enabled: Boolean(loadedCourseDeck),
      };
      initCoursRef.current = initCours;
      wsService.sendJson(initCours);
      console.log('[Session] init_session sent');

      setIsLoading(false);

    } catch (err: any) {
      console.error('Failed to init session:', err);
      setError(
        err.response?.status === 401
          ? 'Session expirée. Reconnexion nécessaire...'
          : (typeof navigator !== 'undefined' && navigator.onLine === false
            ? 'Pas de connexion Internet. La séance démarrera dès que le réseau revient.'
            : 'Le démarrage de la séance a échoué. Réessaie dans un instant.')
      );
      setIsLoading(false);
      
      if (err.response?.status === 401) {
        setTimeout(() => {
          useAuthStore.getState().logout();
          navigate('/login');
        }, 2000);
      }
    }
  };

  /** « Réessayer » sur l'écran d'erreur du démarrage : on repart d'une connexion neuve (les écouteurs restent). */
  const erreurDeConnexionCompte = Boolean(error && /expir|connecté/i.test(error));
  const reessayerInit = () => {
    wsService.disconnect();
    setConnected(false);
    void initSession();
  };
  // Hors ligne au démarrage : la page réessaie seule quand le réseau revient.
  useEffect(() => {
    if (!error || erreurDeConnexionCompte) return;
    const auRetour = () => reessayerInit();
    window.addEventListener('online', auRetour);
    return () => window.removeEventListener('online', auRetour);
  }, [error]); // eslint-disable-line react-hooks/exhaustive-deps

  const audioReceivedRef = useRef(false);
  const pendingMediaRef = useRef<any>(null);
  const lastAiTextRef = useRef<string>('');
  const audioChunksRef = useRef<Array<{index: number, audio: string, format: string, text?: string}>>([]);
  const isPlayingChunksRef = useRef(false);
  const expectedChunksRef = useRef<number>(0);
  /**
   * Nombre de morceaux RÉELLEMENT produits, connu seulement quand le serveur
   * ferme la file (`audio_chunks_end`). `expectedChunksRef`, lui, n'est qu'une
   * prévision : un segment dont la synthèse échoue ne sera jamais envoyé, et
   * l'attendre bloquait la voix pour tout le reste du tour.
   */
  const totalChunksFinalRef = useRef<number>(0);
  const streamingTextRef = useRef<string>('');
  const streamingMsgIdRef = useRef<string | null>(null);
  const streamingRafRef = useRef<number | null>(null);

  // ── Autorisation de jouer du son ──────────────────────────────
  //
  // Chrome refuse TOUT son tant que l'élève n'a pas touché la page. Or le
  // prof parle de lui-même dès l'ouverture de la session : sur un accès
  // direct ou un rechargement, aucun geste n'a encore eu lieu et la voix
  // était perdue en silence, sans que rien ne l'indique à l'écran.
  const audioDebloqueRef = useRef(false);
  const relanceAudioRef = useRef<(() => void) | null>(null);
  const [audioBloque, setAudioBloque] = useState(false);

  const appliquerDeblocage = () => {
    audioDebloqueRef.current = true;
    setAudioBloque(false);
    const relance = relanceAudioRef.current;
    relanceAudioRef.current = null;
    relance?.();
  };

  const debloquerAudio = () => {
    void audioUnlock.ensureRunning().then((ok) => {
      if (ok) appliquerDeblocage();
    });
  };

  // Le déblocage est géré pour TOUTE l'application par `audioUnlock`, installé
  // au démarrage : le clic de connexion ou celui sur la leçon suffit donc, et
  // le professeur parle dès l'ouverture sans rien demander à l'élève. Ici on
  // se contente d'en être averti pour relancer un morceau resté en attente.
  useEffect(() => {
    if (audioUnlock.pret) appliquerDeblocage();
    return audioUnlock.onUnlock(() => {
      if (audioUnlock.pret) appliquerDeblocage();
    });
  }, []);

  // ── Lecteur de flux PCM ───────────────────────────────────────
  //
  // Web Audio plutôt qu'un élément <audio> : on peut planifier un bloc à un
  // instant précis, donc coller les blocs bout à bout sans le petit silence
  // qu'imposait l'enchaînement d'éléments.
  //
  // C'EST ICI que se jouaient les coupures entendues au milieu des réponses.
  // Le premier bloc était planifié 60 ms plus tard seulement : le lecteur
  // n'avait donc aucune avance sur le serveur. Or le GPU synthétise à peine
  // plus vite que le temps réel et chaque bloc ne porte que ~170 ms de son —
  // au moindre hoquet (gigue WebSocket, GPU chargé, passage de l'ouverture à
  // la suite de la réponse) le bloc suivant arrivait APRÈS la fin du
  // précédent, et l'élève entendait un blanc. Pas une fois par phrase : à
  // chaque bloc, soit toutes les 170 ms.
  //
  // On garde donc une avance de lecture — un tampon de gigue. Le son part une
  // fraction de seconde plus tard, mais il ne se coupe plus. Et si un blanc
  // survient malgré tout, l'avance visée AUGMENTE : le lecteur s'adapte à la
  // machine et au réseau de l'élève au lieu de hacher toute la séance.
  const prochainDepartRef = useRef(0);
  const sourcesPcmRef = useRef<AudioBufferSourceNode[]>([]);
  const fluxSampleRateRef = useRef(24000);
  const fluxTermineRef = useRef(false);
  /** Fin (horloge audio) de la réaction immédiate en cours, 0 sinon. */
  const reactionFinRef = useRef(0);
  const premierBlocRef = useRef(true);

  // (09/12/2026, l'utilisateur : « afficher la barre de progression de l'audio pour arrêter et réécouter ce que je
  // veux ») La voix de la réponse en cours est gardée bloc par bloc : la barre peut la mettre en pause, revenir en
  // arrière, la rejouer d'où l'élève veut. « direct » : les blocs se jouent à l'arrivée ; « pause » et « rejeu » : les
  // blocs qui arrivent encore sont gardés sans être joués, et se joueront à la suite.
  const enregRef = useRef<{ morceaux: Float32Array[]; total: number; sr: number }>({ morceaux: [], total: 0, sr: 24000 });
  const lecteurModeRef = useRef<'direct' | 'pause' | 'rejeu'>('direct');
  const directDebutRef = useRef(0);                 // horloge audio du premier bloc joué en direct
  const rejeuRef = useRef<{ source: AudioBufferSourceNode | null; debut: number; offset: number; fin: number }>(
    { source: null, debut: 0, offset: 0, fin: 0 });
  const pausePosRef = useRef(0);
  const [lecteur, setLecteur] = useState({ pos: 0, duree: 0, joue: false });

  const avanceRef = useRef(AVANCE_MIN_S);

  /** Le contexte audio de l'application — partagé, jamais recréé ici. */
  const contexteAudio = (): AudioContext | null => audioUnlock.context();

  /**
   * Flux PCM (05/12/2026) : il n'apporte pas son texte. La phrase dite est ESTIMÉE sur l'horloge de lecture, au
   * prorata des caractères du texte de la réponse (≈ 14 caractères par seconde), pour que le doigt du tuteur suive
   * à peu près la voix ; les morceaux, eux, portent leur texte exact.
   */
  // 06/12/2026 : chaque flux porte son texte exact (serveur) et seul le son réellement joué compte ; la durée réelle
  // d'un flux complet recale la proportion, et le débit appris de la voix sert aux suivants (services/phraseDite.js).
  const suiviFluxRef = useRef<{ minuteur: number } | null>(null);
  const suiviPhraseRef = useRef<SuiviPhrase>(nouveauSuivi());
  const derniereReponseRef = useRef('');
  const arreterSuiviFlux = () => {
    if (suiviFluxRef.current) window.clearInterval(suiviFluxRef.current.minuteur);
    suiviFluxRef.current = null;
    const debit = suiviPhraseRef.current.debit;      // le débit appris de la voix survit au tour
    suiviPhraseRef.current = { ...nouveauSuivi(), debit };
  };
  const lancerSuiviFlux = (ctx: AudioContext, texte?: string) => {
    // le texte du flux ; à défaut (ancien serveur), la dernière réponse affichée
    ouvrirFlux(suiviPhraseRef.current, texte || derniereReponseRef.current);
    if (suiviFluxRef.current) return;   // le second flux d'un même tour garde le même minuteur
    const suivi = { minuteur: 0 };
    suivi.minuteur = window.setInterval(() => {
      voixEnCours.publier(phraseAuTemps(suiviPhraseRef.current, ctx.currentTime, TTS_PLAYBACK_RATE));
    }, 200);
    suiviFluxRef.current = suivi;
  };

  const demarrerFluxPcm = (sampleRate: number, texte?: string) => {
    const ctx = contexteAudio();
    if (!ctx) return;
    lancerSuiviFlux(ctx, texte);
    fluxSampleRateRef.current = sampleRate;
    fluxTermineRef.current = false;
    // Le prof parle en deux temps : l'ouverture pendant qu'il rédige, la
    // suite ensuite. Le second flux doit se COLLER au bout du premier — on ne
    // remet donc l'horloge à zéro que si plus rien n'est en attente, sinon
    // les deux moitiés de la phrase se joueraient l'une par-dessus l'autre.
    if (prochainDepartRef.current <= ctx.currentTime) {
      prochainDepartRef.current = 0;
      // Reprise à froid : le silence qui précède n'est pas une coupure, il ne
      // doit donc pas gonfler l'avance visée.
      premierBlocRef.current = true;
    } else if (reactionFinRef.current > ctx.currentTime) {
      // La réaction immédiate est encore en train de sonner : la réponse se
      // colle derrière elle, et son premier bloc reste un « premier bloc ».
      premierBlocRef.current = true;
    }
    setSpeaking(true);
    revealPendingMedia();

    // Même blocage d'autoplay que pour les éléments <audio> : le contexte
    // naît « suspended » tant que l'élève n'a pas touché la page. Les blocs
    // planifiés ne sont PAS perdus — l'horloge du contexte est gelée, donc
    // tout repart dans l'ordre au premier geste.
    //
    // La bannière ne s'affiche que si la reprise a RÉELLEMENT échoué. Elle
    // apparaissait à tort : on la déclenchait sur l'état « suspended » sans
    // attendre le résultat de resume(), alors que le clic de connexion avait
    // déjà tout autorisé (voir services/audioUnlock.ts).
    if (ctx.state !== 'running') {
      void audioUnlock.ensureRunning().then((ok) => {
        if (ok) {
          setAudioBloque(false);
          return;
        }
        setAudioBloque(true);
        relanceAudioRef.current = () => { void audioUnlock.ensureRunning(); };
      });
    }
  };

  const jouerBlocPcm = (pcmBase64: string) => {
    const ctx = contexteAudio();
    if (!ctx) return;

    const binaire = atob(pcmBase64);
    const octets = new Uint8Array(binaire.length);
    for (let i = 0; i < binaire.length; i += 1) octets[i] = binaire.charCodeAt(i);

    // PCM 16 bits signé little-endian → flottants [-1, 1] attendus par Web Audio.
    const echantillons = new Int16Array(octets.buffer, 0, Math.floor(octets.length / 2));
    if (echantillons.length === 0) return;
    const buffer = ctx.createBuffer(1, echantillons.length, fluxSampleRateRef.current);
    const canal = buffer.getChannelData(0);
    for (let i = 0; i < echantillons.length; i += 1) canal[i] = echantillons[i] / 32768;

    // le bloc est gardé pour la barre de lecture
    const enreg = enregRef.current;
    const premierDeLaReponse = enreg.total === 0;
    enreg.sr = fluxSampleRateRef.current;
    enreg.morceaux.push(canal.slice());
    enreg.total += canal.length;
    if (lecteurModeRef.current !== 'direct') return;      // en pause ou en réécoute : gardé, pas joué maintenant

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = TTS_PLAYBACK_RATE;
    source.connect(ctx.destination);
    observeAvatarSource(source);

    const maintenant = ctx.currentTime;
    let depart: number;
    if (prochainDepartRef.current > maintenant) {
      // Il reste du son en réserve : on colle le bloc au bout, sans trou.
      depart = prochainDepartRef.current;
    } else {
      // Réserve épuisée. Si ce n'est pas le premier bloc du flux, l'élève
      // vient d'entendre un blanc : on relève l'avance visée pour que ça ne
      // se reproduise pas au bloc suivant.
      if (!premierBlocRef.current) {
        // Croissance franche : viser juste au-dessus du manque d'un coup, pour
        // ne pas infliger à l'élève une deuxième pause quelques secondes plus
        // tard. L'avance survit au tour suivant — les réponses d'après partent
        // donc avec la bonne réserve et ne se coupent plus du tout.
        avanceRef.current = Math.min(AVANCE_MAX_S, avanceRef.current * 2.5 + 0.3);
        console.warn(
          `[Audio] Réserve épuisée — avance portée à ${avanceRef.current.toFixed(2)} s`,
        );
      }
      depart = maintenant + avanceRef.current;
    }
    premierBlocRef.current = false;
    if (premierDeLaReponse) directDebutRef.current = depart;
    ajouterBloc(suiviPhraseRef.current, depart, buffer.duration);
    source.start(depart);
    prochainDepartRef.current = depart + buffer.duration / TTS_PLAYBACK_RATE;

    sourcesPcmRef.current.push(source);
    source.onended = () => {
      source.disconnect();
      sourcesPcmRef.current = sourcesPcmRef.current.filter((s) => s !== source);
      // La fin de la voix, c'est le dernier bloc joué APRÈS que le serveur a
      // annoncé la fin — sinon un creux réseau ferait croire que le prof a
      // fini de parler alors qu'il lui reste une phrase.
      if (fluxTermineRef.current && sourcesPcmRef.current.length === 0) {
        setSpeaking(false);
      }
    };
  };

  /**
   * Le professeur réagit tout de suite au message de l'élève, avec une
   * courte phrase déjà enregistrée dans sa voix, pendant que la vraie réponse
   * se prépare. Planifiée sur la même horloge que le flux PCM : la réponse
   * s'enchaîne derrière, sans chevauchement. Rend le texte dit, ou null.
   */
  const direReaction = (texteEleve: string): string | null => {
    if (tableauParleRef.current) return null;      // le tableau a la parole
    const ctx = contexteAudio();
    if (!ctx || ctx.state !== 'running') return null;
    // Le professeur parle encore : une réaction derrière sa phrase tomberait
    // à contretemps.
    if (prochainDepartRef.current > ctx.currentTime + 0.1) return null;
    const reaction = choisirReaction(texteEleve);
    if (!reaction) return null;
    const source = ctx.createBufferSource();
    source.buffer = reaction.son;
    source.connect(ctx.destination);
    observeAvatarSource(source);                   // la moustache bouge avec elle
    const depart = Math.max(ctx.currentTime + 0.02, prochainDepartRef.current);
    source.start(depart);
    reactionFinRef.current = depart + reaction.son.duration;
    prochainDepartRef.current = reactionFinRef.current;
    if (sourcesPcmRef.current.length === 0) fluxTermineRef.current = true;  // aucun flux en cours
    sourcesPcmRef.current.push(source);
    setSpeaking(true);
    source.onended = () => {
      source.disconnect();
      sourcesPcmRef.current = sourcesPcmRef.current.filter((s) => s !== source);
      if (fluxTermineRef.current && sourcesPcmRef.current.length === 0) setSpeaking(false);
    };
    return reaction.texte;
  };

  // Les réactions sont chargées et décodées dès la connexion : au premier
  // message, elles sonnent sans le moindre délai.
  useEffect(() => {
    if (!connected) return;
    const ctx = contexteAudio();
    if (ctx) void prechargerReactions(ctx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected]);

  const terminerFluxPcm = () => {
    fermerFlux(suiviPhraseRef.current);
    fluxTermineRef.current = true;
    if (sourcesPcmRef.current.length === 0) setSpeaking(false);
  };

  const arreterFluxPcm = () => {
    sourcesPcmRef.current.forEach((s) => {
      try { s.onended = null; s.stop(); } catch { /* déjà terminée */ }
      s.disconnect();
    });
    sourcesPcmRef.current = [];
    prochainDepartRef.current = 0;
    fluxTermineRef.current = false;
    premierBlocRef.current = true;
  };

  /**
   * Fait taire la voix du CHAT (réponse lue par le serveur), sous toutes ses
   * formes : flux PCM, file de morceaux, élément <audio> d'une réponse d'un
   * seul tenant. Les morceaux encore en attente sont jetés — les rejouer
   * après le tableau redirait la même leçon une seconde fois.
   */
  /** (04/12/2026) Vrai entre le clic sur le micro et le tour suivant : la voix de ce tour n'est plus jouée. */
  const voixCoupeeRef = useRef(false);

  /** Vrai entre l'envoi d'un texte et le premier mot de la nouvelle réponse (la voix d'avant reste coupée). */
  const coupeParEnvoiRef = useRef(false);

  /** L'élève prend la parole : comme en cours particulier, le professeur se tait tout de suite. */
  const interrompreLeProf = () => {
    // (08/12/2026) Le serveur doit savoir si le prof parlait, et quelle phrase : si la prise n'était qu'une voix de la
    // pièce (parole_ignoree), il reprend la réponse à cette phrase au lieu de laisser un prof muet.
    const parlait = useSessionStore.getState().isSpeaking || voiceFloor.tableauParle;
    const phrase = voixEnCours.texte;
    voixCoupeeRef.current = true;
    couperVoixDuChat();
    boardVoice.taire();
    wsService.sendJson({ type: 'interrompre', parlait, phrase });
  };

  /** Durée gardée (s) et position de lecture (s) de la réponse en cours. */
  const lecteurDuree = () => enregRef.current.total / (enregRef.current.sr || 24000);
  const lecteurPosition = (): number => {
    const ctx = contexteAudio();
    const duree = lecteurDuree();
    if (!ctx || duree === 0) return 0;
    if (lecteurModeRef.current === 'pause') return Math.min(pausePosRef.current, duree);
    if (lecteurModeRef.current === 'rejeu') {
      const r = rejeuRef.current;
      return Math.min(duree, r.offset + Math.max(0, ctx.currentTime - r.debut) * TTS_PLAYBACK_RATE);
    }
    if (!directDebutRef.current) return 0;
    return Math.max(0, Math.min(duree, (ctx.currentTime - directDebutRef.current) * TTS_PLAYBACK_RATE));
  };

  const arreterRejeu = () => {
    const r = rejeuRef.current;
    if (r.source) {
      try { r.source.onended = null; r.source.stop(); } catch { /* déjà finie */ }
      try { r.source.disconnect(); } catch { /* noop */ }
      r.source = null;
    }
  };

  /** Nouvelle réponse : la barre repart de zéro. */
  const lecteurNouveau = () => {
    arreterRejeu();
    enregRef.current = { morceaux: [], total: 0, sr: fluxSampleRateRef.current };
    lecteurModeRef.current = 'direct';
    directDebutRef.current = 0;
    pausePosRef.current = 0;
    setLecteur({ pos: 0, duree: 0, joue: false });
  };

  /** Pause : le prof se tait ; ce qu'il lui restait à dire est gardé et se jouera à la reprise. */
  const lecteurPause = () => {
    pausePosRef.current = lecteurPosition();
    lecteurModeRef.current = 'pause';
    arreterRejeu();
    arreterFluxPcm();
    try { speechService.stop(); } catch { /* noop */ }
    setSpeaking(false);
    setLecteur({ pos: pausePosRef.current, duree: lecteurDuree(), joue: false });
  };

  /** Joue la réponse gardée à partir de `pos` secondes (reprise après pause, retour en arrière, réécoute). */
  const lecteurJouer = (pos: number) => {
    const ctx = contexteAudio();
    const enreg = enregRef.current;
    if (!ctx || enreg.total === 0) return;
    arreterRejeu();
    arreterFluxPcm();
    const debutEch = Math.max(0, Math.min(enreg.total - 1, Math.floor(pos * enreg.sr)));
    const longueur = enreg.total - debutEch;
    if (longueur < enreg.sr * 0.05) { lecteurPause(); return; }
    const buffer = ctx.createBuffer(1, longueur, enreg.sr);
    const canal = buffer.getChannelData(0);
    let lu = 0;                     // échantillons déjà parcourus
    let ecrit = 0;
    for (const m of enreg.morceaux) {
      const fin = lu + m.length;
      if (fin > debutEch) {
        const de = Math.max(0, debutEch - lu);
        canal.set(m.subarray(de), ecrit);
        ecrit += m.length - de;
      }
      lu = fin;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = TTS_PLAYBACK_RATE;
    source.connect(ctx.destination);
    observeAvatarSource(source);
    const debut = ctx.currentTime + 0.03;
    const finEch = enreg.total;
    rejeuRef.current = { source, debut, offset: debutEch / enreg.sr, fin: finEch / enreg.sr };
    lecteurModeRef.current = 'rejeu';
    voixCoupeeRef.current = false;
    setSpeaking(true);
    source.onended = () => {
      if (rejeuRef.current.source !== source) return;
      rejeuRef.current.source = null;
      // des blocs sont arrivés pendant la réécoute : on enchaîne sur eux
      if (enregRef.current.total > finEch + enregRef.current.sr * 0.05) { lecteurJouer(finEch / enregRef.current.sr); return; }
      pausePosRef.current = lecteurDuree();
      lecteurModeRef.current = 'pause';
      setSpeaking(false);
      setLecteur({ pos: lecteurDuree(), duree: lecteurDuree(), joue: false });
    };
    source.start(debut);
    setLecteur({ pos: debutEch / enreg.sr, duree: lecteurDuree(), joue: true });
  };

  // la barre suit la voix (5 fois par seconde, seulement quand il y a du son gardé)
  useEffect(() => {
    const id = window.setInterval(() => {
      const duree = lecteurDuree();
      if (duree === 0) return;
      const joue = lecteurModeRef.current === 'rejeu' ? !!rejeuRef.current.source
        : lecteurModeRef.current === 'direct' && useSessionStore.getState().isSpeaking;
      if (lecteurModeRef.current === 'direct' && !joue) {
        // le prof s'est tu (fin, ou l'élève a pris la parole) : la barre reste où elle était
        setLecteur(l => (Math.abs(l.duree - duree) < 0.05 && !l.joue ? l : { pos: Math.min(l.pos, duree), duree, joue: false }));
        return;
      }
      const pos = lecteurPosition();
      setLecteur(l => (Math.abs(l.pos - pos) < 0.05 && Math.abs(l.duree - duree) < 0.05 && l.joue === joue ? l : { pos, duree, joue }));
    }, 200);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Nouveau tour : la voix du prof peut reprendre. */
  const rendreLaVoix = () => {
    voixCoupeeRef.current = false;
    boardVoice.reprendre();
  };

  const couperVoixDuChat = () => {
    try { speechService.stop(); } catch { /* noop */ }
    arreterFluxPcm();
    if (chunkAudioRef.current) {
      try { chunkAudioRef.current.pause(); } catch { /* noop */ }
      chunkAudioRef.current = null;
    }
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch { /* noop */ }
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    audioChunksRef.current = [];
    isPlayingChunksRef.current = false;
    expectedChunksRef.current = 0;
    totalChunksFinalRef.current = 0;
    relanceAudioRef.current = null;
    setSpeaking(false);
  };

  // ── Une seule voix : celle du tableau ────────────────────────────
  //
  // Le tableau attendait le silence avant de commencer, mais la synthèse du
  // chat arrive plusieurs secondes après l'envoi du script : les deux voix
  // finissaient par se répondre, la même leçon dite deux fois autrement.
  // Dès que le tableau se fait entendre, le chat se tait et ses morceaux
  // sont écartés jusqu'à la fin de la lecture.
  useEffect(() => voiceFloor.subscribe((tableauParle) => {
    tableauParleRef.current = tableauParle;
    if (tableauParle) couperVoixDuChat();
  }), []);

  /** Le média différé attend la FIN du tableau, pas le premier son. */
  const attendLeTableauRef = useRef(false);
  const filetPendingRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const examEnAttenteRef = useRef(examEnAttente);
  examEnAttenteRef.current = examEnAttente;
  const ouvrirExamenEnAttente = () => {
    const attente = examEnAttenteRef.current;
    if (!attente) return;
    examEnAttenteRef.current = null;
    setExamEnAttente(null);
    {
      setShowWhiteboard(false);   // caché, pas effacé (voir exam_exercise)
      setShowMedia(false);
      setShowExercise(false);
      setCurrentExercise(null);
      pendingMediaRef.current = null;
      setExamExercises(attente.exercises);
      setExamQuery(attente.query);
      setShowExamPanel(true);
    }
  };

  // L'exercice en attente s'ouvre quand la voix de l'explication s'est tue (un temps de silence, pas un trou entre
  // deux morceaux) ; s'il n'y a pas eu de voix du tout, après quelques secondes ; jamais plus d'une minute d'attente.
  useEffect(() => {
    if (!examEnAttente) return;
    if (isSpeaking) { examVuParlerRef.current = true; return; }
    if (isProcessing) return;
    const t = setTimeout(ouvrirExamenEnAttente, examVuParlerRef.current ? 1500 : 8000);
    return () => clearTimeout(t);
  }, [examEnAttente, isSpeaking, isProcessing]); // eslint-disable-line react-hooks/exhaustive-deps

  // La voix s'est tue (fin, coupure par l'élève, tableau qui prend la parole) : plus de phrase en cours, le doigt
  // ne vise plus rien de ce qu'elle disait.
  useEffect(() => {
    if (isSpeaking) return;
    arreterSuiviFlux();
    voixEnCours.publier(null);
  }, [isSpeaking]); // eslint-disable-line react-hooks/exhaustive-deps
  // Le texte de la dernière réponse du professeur, pour estimer la phrase dite pendant un flux PCM.
  useEffect(() => {
    derniereReponseRef.current = [...conversation].reverse().find(m => m.speaker === 'ai')?.text ?? '';
  }, [conversation]);
  useEffect(() => {
    if (!examEnAttente) return;
    const t = setTimeout(ouvrirExamenEnAttente, 60000);
    return () => clearTimeout(t);
  }, [examEnAttente]); // eslint-disable-line react-hooks/exhaustive-deps

  const revealPendingMedia = (apresLeTableau = false) => {
    if (!pendingMediaRef.current) return;
    // Les appels branchés sur le démarrage de la voix ne doivent pas ouvrir
    // un média que le tuteur est justement en train d'annoncer au tableau.
    if (attendLeTableauRef.current && !apresLeTableau) return;
    if (filetPendingRef.current) {
      clearTimeout(filetPendingRef.current);
      filetPendingRef.current = null;
    }
    attendLeTableauRef.current = false;
    setShowWhiteboard(false);
    setCurrentMedia(pendingMediaRef.current);
    setShowMedia(true);
    pendingMediaRef.current = null;
  };

  const launchResolvedCourse = useCallback((
    resolution: CourseIntentResolution,
    requestedCourse?: string,
  ) => {
    if (
      courseIntentRoutingRef.current
      || !resolution.matched
      || !resolution.chapter_id
      || !resolution.lesson_id
    ) return false;

    courseIntentRoutingRef.current = true;
    speechService.stop();
    addMessage(
      'ai',
      `J'ouvre le parcours « ${resolution.deck_title || resolution.lesson_title || 'Cours'} ».`,
    );
    setIsLoading(true);
    navigate(
      `/session/${encodeURIComponent(resolution.chapter_id)}/${encodeURIComponent(resolution.lesson_id)}`,
      {
        state: {
          launchedFromTutor: true,
          requestedCourse,
          deckTitle: resolution.deck_title,
        },
      },
    );
    return true;
  }, [addMessage, navigate]);


  const setupWSHandlers = () => {
    if (handlersRegisteredRef.current) return;
    wsService.clearHandlers();
    handlersRegisteredRef.current = true;

    wsService.on('all', (data) => {
      console.log('[WebSocket] Received message:', data?.type, data);
    });

    wsService.on('error', (data) => {
      console.error('[WebSocket] Error message from backend:', data);
      setConnected(false);
      setProcessing(false);
    });

    wsService.on('disconnected', (info: any) => {
      console.warn('[WebSocket] Disconnected', info);
      setConnected(false);
      setProcessing(false);
      // Une réponse coupée en plein flux ne doit pas rester « en cours d'écriture » : la suivante s'y collerait.
      if (streamingRafRef.current) cancelAnimationFrame(streamingRafRef.current);
      streamingRafRef.current = null;
      streamingTextRef.current = '';
      streamingMsgIdRef.current = null;
      if (info?.code !== 4001) planifierReconnexionRef.current();
    });

    // Auth token expired (Supabase JWT) — backend closed with code 4001
    wsService.on('auth_expired', () => {
      console.warn('[WebSocket] Auth expired — redirecting to login');
      setError('Ta session a expiré. Reconnecte-toi.');
      setTimeout(() => {
        useAuthStore.getState().logout();
        navigate('/login');
      }, 1500);
    });

    // Sécurité de l'élève (07/12/2026) : un signal de danger ouvre une carte de soutien, au-dessus de tout.
    wsService.on('bilan_seance', (data) => {
      const b = (data?.vide ? null : data?.bilan) as BilanSeance | null;
      attenteBilanRef.current?.(b);
      attenteBilanRef.current = null;
    });

    wsService.on('soutien_eleve', (data) => {
      setSoutien({
        texte: String(data?.texte || ''),
        ressources: Array.isArray(data?.ressources) ? data.ressources : [],
      });
    });

    wsService.on('ai_response', (data) => {
      // Skip if streaming is active (avoid duplicate with ai_response_chunk)
      if (streamingMsgIdRef.current || streamingTextRef.current) return;
      lastAiTextRef.current = data.text;
      audioReceivedRef.current = false;
      setTtsErrorMessage(null);
      // Clean drawing commands from displayed text (including truncated ones)
      let displayText = data.text;
      displayText = displayText.replace(/DESSINER_SCHEMA:.*?(\n|$)/g, '');
      displayText = displayText.replace(/<draw>[\s\S]*?<\/draw>/g, '');
      displayText = displayText.replace(/<draw>[\s\S]*/g, '');  // truncated
      displayText = displayText.trim();
      addMessage('ai', displayText || data.text);
      setProcessing(false);
    });

    // Streaming: receive batched tokens for real-time display
    // Tags are already filtered by backend, so just append directly
    // Throttled with rAF to avoid re-rendering on every token
    wsService.on('ai_response_chunk', (data) => {
      if (coupeParEnvoiRef.current) {          // la nouvelle réponse commence : sa voix peut jouer
        coupeParEnvoiRef.current = false;
        rendreLaVoix();
      }
      setProcessing(false);
      setTtsErrorMessage(null);
      streamingTextRef.current += (data.token || '');
      if (streamingRafRef.current) return; // already scheduled
      streamingRafRef.current = requestAnimationFrame(() => {
        streamingRafRef.current = null;
        const text = streamingTextRef.current.trim();
        if (!text) return;
        if (streamingMsgIdRef.current) {
          updateMessage(streamingMsgIdRef.current, text);
        } else {
          streamingMsgIdRef.current = addMessage('ai', text);
        }
      });
    });

    // Streaming done: flush any pending rAF update and finalize
    wsService.on('ai_response_done', () => {
      // Cancel pending rAF and do final update
      if (streamingRafRef.current) {
        cancelAnimationFrame(streamingRafRef.current);
        streamingRafRef.current = null;
      }
      const finalText = streamingTextRef.current.trim();
      if (finalText && streamingMsgIdRef.current) {
        updateMessage(streamingMsgIdRef.current, finalText);
      } else if (finalText) {
        // Morceau unique suivi de la fin dans la même image (refus, repli, `_send_ai_response_text`) : le rAF annulé
        // juste au-dessus n'avait pas encore créé la bulle, et la réponse disparaissait (audit du 07/12/2026).
        addMessage('ai', finalText);
      }
      if (streamingTextRef.current) {
        lastAiTextRef.current = streamingTextRef.current;
        audioReceivedRef.current = false;
      }
      streamingTextRef.current = '';
      streamingMsgIdRef.current = null;
    });

    wsService.on('transcription', (data) => {
      lecteurNouveau();
      rendreLaVoix();
      addMessage('student', data.text);
      setDerniereTranscription(String(data.text || '').trim());
    });

    // Chemin vocal de repli : lorsque le navigateur ne possède pas sa propre
    // reconnaissance vocale, le backend résout le transcript avant le LLM.
    wsService.on('course_intent_resolved', (data) => {
      launchResolvedCourse(data as CourseIntentResolution, data.request_text);
    });

    wsService.on('audio_response', (data) => {
      console.log('[Handler] audio_response received');
      if (voixCoupeeRef.current) { setProcessing(false); return; }
      if (tableauParleRef.current) {
        console.log('[Audio] Tableau en cours de lecture — voix du chat écartée');
        setProcessing(false);
        return;
      }
      audioReceivedRef.current = true;
      setProcessing(false);
      setTtsErrorMessage(null);
      playAudio(data.audio, data.format);
    });

    wsService.on('audio_chunk', (data) => {
      if (voixCoupeeRef.current) { setProcessing(false); return; }
      if (tableauParleRef.current) {
        console.log('[Audio] Tableau en cours de lecture — morceau vocal du chat écarté');
        setProcessing(false);
        return;   // le tableau a la parole
      }
      audioReceivedRef.current = true;
      setProcessing(false);
      setTtsErrorMessage(null);

      console.log(`[Audio Chunk] Received chunk ${data.chunk_index + 1}/${data.total_chunks}`);
      
      // Nouveau tour : la file du tour précédent doit disparaître. Sans ça les
      // morceaux se mélangeaient — les indices repartent de zéro à chaque
      // réponse — et le lecteur rejouait un fragment de la réponse d'avant, ou
      // se croyait déjà au bout et se taisait.
      if (data.chunk_index === 0 && !isPlayingChunksRef.current) {
        audioChunksRef.current = [];
        totalChunksFinalRef.current = 0;
      }

      audioChunksRef.current.push({
        index: data.chunk_index,
        audio: data.audio,
        format: data.format,
        // le texte du morceau : quand il se joue, le doigt du tuteur va sur ce qu'il nomme (voixEnCours)
        text: typeof data.text === 'string' ? data.text : undefined,
      });
      audioChunksRef.current.sort((a, b) => a.index - b.index);
      expectedChunksRef.current = data.total_chunks;

      // Start playing as soon as chunk 0 is available
      if (!isPlayingChunksRef.current && audioChunksRef.current[0]?.index === 0) {
        playAudioChunks();
      }
    });

    // Le serveur a fini d'envoyer les morceaux et annonce combien il en a
    // réellement produits. C'est ce nombre qui dit au lecteur qu'il a tout
    // entendu : le `total_chunks` porté par chaque morceau n'est qu'une
    // prévision, jamais atteinte si un segment a échoué en cours de route.
    wsService.on('audio_chunks_end', (data) => {
      const total = typeof data?.total_chunks === 'number' ? data.total_chunks : 0;
      totalChunksFinalRef.current = total;
      if (total === 0 && !isPlayingChunksRef.current) {
        setSpeaking(false);
      }
    });

    // ── Flux PCM continu (chemin rapide) ──────────────────────────
    //
    // Le serveur n'attend plus d'avoir synthétisé un segment entier : il
    // pousse le PCM dès les premières syllabes. On planifie donc chaque bloc
    // bout à bout sur l'horloge du contexte audio, au lieu d'enchaîner des
    // éléments <audio> — le silence entre deux éléments était audible, et
    // c'est ce même enchaînement qui produisait les bugs d'index.
    wsService.on('audio_stream_start', (data) => {
      if (voixCoupeeRef.current) { setProcessing(false); return; }
      if (tableauParleRef.current) {
        console.log('[Audio] Tableau en cours de lecture — flux vocal du chat écarté');
        setProcessing(false);
        return;   // le tableau a la parole
      }
      audioReceivedRef.current = true;
      setProcessing(false);
      setTtsErrorMessage(null);
      demarrerFluxPcm(data.sample_rate || 24000, typeof data.texte === 'string' ? data.texte : undefined);
    });

    wsService.on('audio_stream_chunk', (data) => {
      if (voixCoupeeRef.current) return;     // l'élève a pris la parole
      if (tableauParleRef.current) return;   // le tableau a la parole
      if (data?.pcm) jouerBlocPcm(data.pcm);
    });

    wsService.on('audio_stream_end', () => {
      terminerFluxPcm();
    });

    wsService.on('tts_error', (data) => {
      setProcessing(false);
      const errorMsg = data?.message || 'Gemini TTS error';
      
      setTtsErrorMessage(`⚠️ Erreur audio: ${errorMsg}`);
      
      console.error('[TTS Error]', errorMsg);
      revealPendingMedia();
    });

    // ⚠️ Plus AUCUNE voix de navigateur : la synthèse Web Speech ne sait pas
    // dire la darija, et notre modèle serveur est entraîné exactement pour
    // ça. Le backend n'émet plus `use_browser_tts` — tout l'audio arrive en
    // `audio_chunk`, et le tableau en direct demande ses répliques à
    // /api/v1/tts/speak (voir services/boardVoice.ts).

    wsService.on('processing', (data) => {
      if (data.stage === 'tts') return;
      setProcessing(true, data.stage);
    });

    // (07/12/2026, prod) La phrase entendue ne s'adressait pas au prof (une voix de la pièce) : aucun tour ne part.
    wsService.on('parole_ignoree', (data) => {
      setProcessing(false);
      // la voix du prof peut reprendre : le serveur renvoie la fin de la réponse coupée par ce bruit
      rendreLaVoix();
      console.log(`[Micro] phrase écartée (${data?.raison || '?'}) : ${String(data?.text || '').slice(0, 80)}`);
    });

    wsService.on('phase_changed', (data) => {
      setPhase(data.phase);
    });

    // Le tuteur vient de décider de ce que l'élève fait maintenant — ou le
    // serveur confirme un clic de l'élève. Dans les deux cas c'est la SEULE
    // source du mode affiché : le serveur refuse les demandes invalides et ne
    // renvoie ce message que si la session a réellement changé d'état.
    //
    // Rien ne navigue. La phase de leçon revient inchangée dans le message,
    // et c'est exactement le point : l'élève part poser une question, revient,
    // et son cours l'attend là où il l'avait laissé.
    wsService.on('mode_changed', (data) => {
      if (!estUnMode(data?.mode)) return;
      setActiveMode(data.mode);
      if (typeof data.phase === 'string' && data.phase) setPhase(data.phase);
    });

    // Le tuteur a jugé la réponse de l'élève (<eval>, skill_professeur.py) : le professeur le montre
    // avant même que les mots n'arrivent — bras levés, non de la tête, hochement.
    wsService.on('professor_reaction', (data) => {
      const kind = typeof data?.kind === 'string' && data.kind in PROFESSOR_EMOTIONS
        ? data.kind as ProfessorEmotionKind
        : emotionPourEvaluation(String(data?.evaluation ?? ''));
      if (kind) expressEmotion(kind);
    });

    // Ouverture ou fermeture d'une parenthèse de prérequis (skill_professeur.py).
    // Le serveur n'envoie ce message que si la parenthèse a réellement changé d'état.
    wsService.on('parenthese', (data) => {
      if (data?.etat === 'ouverte' && typeof data.titre === 'string') {
        setParenthese({ titre: data.titre, niveau: String(data.niveau || 'années précédentes') });
      } else if (data?.etat === 'fermee') {
        setParenthese(null);
      }
    });

    // Handle session initialization with progress data
    wsService.on('session_initialized', (data) => {
      console.log('[Session] session_initialized received:', data);
      if (data.progress) {
        // Restore lesson completion status
        const isDone = data.progress.status === 'completed' ||
          (data.learning_objectives && Array.isArray(data.learning_objectives) &&
           data.learning_objectives.length > 0 &&
           (data.progress.objectives_completed || []).length >= data.learning_objectives.length);
        setLessonCompleted(!!isDone);
      }
    });

    // Contextual quick-reply buttons from the AI (aligned on its last question)
    wsService.on('quick_suggestions', (data) => {
      if (Array.isArray(data?.suggestions)) {
        setContextSuggestions(
          data.suggestions
            .filter((s: any) => s && s.label && s.prompt)
            .map((s: any, i: number) => ({
              id: s.id || `ctx_${i}`,
              icon: s.icon || '💬',
              label: String(s.label),
              prompt: String(s.prompt),
              mode: 'send' as const,
            }))
        );
      }
    });

    // Clear context suggestions as soon as the AI starts a new turn
    wsService.on('processing', (data) => {
      // (07/12/2026, prod) « stt » : une prise du micro ouvert, peut-être une voix de la pièce que le serveur
      // écartera (parole_ignoree) ; la carte de réponse et le plan ne partent qu'au vrai nouveau tour (« llm »).
      if (data?.stage === 'stt') return;
      setContextSuggestions([]);
      setCarteReponse(null);
      oublierCarteEnAttente();
      setPlanMatiere(null);
    });

    wsService.on('plan_du_cours', (data) => {
      if (Array.isArray(data?.notions) && data.notions.length) setPlanCours(data as PlanDuCours);
    });

    wsService.on('plan_matiere', (data) => {
      if (Array.isArray(data?.cours) && data.cours.length) setPlanMatiere(data as PlanDeMatiere);
    });

    // (07/12/2026) La question du tuteur ouvre sa réponse au tableau (services/reponse_tableau.py côté serveur).
    wsService.on('reponse_tableau', (data) => {
      const forme = data?.forme;
      // réponse libre : la barre (saisie, micro) suffit, aucune carte (07/12/2026, l'utilisateur)
      if (forme !== 'qcm' && forme !== 'vrai_faux') return;
      const choix = Array.isArray(data?.choix) ? data.choix.map((c: unknown) => String(c)).filter(Boolean) : undefined;
      if (forme === 'qcm' && (!choix || choix.length < 2)) return;
      attendreLaQuestion({ forme, question: data?.question ? String(data.question) : undefined, choix });
    });

    // `objective_completed`, `objective_changed` et `objective_evidence_updated`
    // n'alimentaient que les bandeaux de progression retirés du haut de
    // l'écran. Le serveur continue de les émettre — il suit la progression pour
    // son propre compte — mais la page n'a plus rien à en faire.

    // Handle full lesson completion — mark lesson as completed globally
    wsService.on('lesson_completed', (data) => {
      console.log('[Session] 🎉 lesson_completed:', data);
      setLessonCompleted(true);
    });

    wsService.on('show_media', (data) => {
      if (!data || !data.media) {
        console.error('[Display][ERROR] show_media received without a valid media payload:', data);
        return;
      }
      // `defer` : le tuteur vient d'écrire au tableau et n'a pas fini d'en
      // parler. Le média attend la fin du script au lieu de l'effacer en
      // pleine phrase — c'est « il annonce, il écrit, PUIS il lance ».
      if (data.defer) {
        console.log('[Display] Media mis en attente jusqu’a la fin du tableau', {
          mediaType: data.media?.type,
          title: data.media?.title || data.media?.name || data.media?.resource_name || 'unknown',
        });
        pendingMediaRef.current = data.media;
        attendLeTableauRef.current = true;
        // Filet : si le tableau ne se joue pas — script perdu, élève qui
        // ferme — le média finit quand même par arriver plutôt que de rester
        // introuvable.
        if (filetPendingRef.current) clearTimeout(filetPendingRef.current);
        filetPendingRef.current = setTimeout(() => revealPendingMedia(true), 45000);
        return;
      }
      console.log('[Display] Showing media, hiding whiteboard', {
        mediaType: data.media?.type,
        title: data.media?.title || data.media?.name || data.media?.resource_name || 'unknown',
      });
      pendingMediaRef.current = null;
      setShowWhiteboard(false);
      // (07/12/2026, jonglage des écrans) l'examen passe derrière (« Retour à l'examen ») : il est prioritaire à
      // l'affichage, et une figure ouverte pour aider sur une question restait cachée dessous.
      setShowExamPanel(false);
      setCurrentMedia(data.media);
      setShowMedia(true);
    });

    // (07/12/2026) « رجع التابلو », « reviens à l'image » : le serveur rouvre ce que la page a encore sous la main.
    wsService.on('montrer_tableau', () => {
      setShowMedia(false);
      setShowExamPanel(false);
      setShowWhiteboard(true);
    });
    wsService.on('montrer_figure', () => {
      setShowWhiteboard(false);
      setShowExamPanel(false);
      setShowMedia(true);
    });

    wsService.on('hide_media', (data) => {
      // `oublier` (nouvelle notion) : la figure d'avant ne reste pas derrière le bouton « Image » de l'en-tête
      if (data?.oublier) setCurrentMedia(null);
      // Un média EN ATTENTE n'est pas un média affiché : le `hide_media` qui
      // précède un nouveau tableau ne le vise pas. Le jeter ici faisait
      // disparaître pour de bon la simulation que le tuteur venait d'annoncer
      // — l'élève voyait le tableau se remplir et l'écran promis n'arrivait
      // jamais. Il attend désormais la fin du DERNIER script écrit.
      if (!attendLeTableauRef.current) {
        pendingMediaRef.current = null;
      }
      setShowMedia(false);
    });

    wsService.on('hide_whiteboard', () => {
      console.log('[Display] Hiding whiteboard');
      setShowWhiteboard(false);
    });

    wsService.on('clear_whiteboard', () => {
      console.log('[Display] Clearing/resetting whiteboard explicitly');
      if (!whiteboardData && !whiteboardSchemaId && !boardContent && !liveScript) {
        console.warn('[Display][WARN] clear_whiteboard received but there was no active whiteboard content to clear');
      }
      // Force clear all whiteboard data to trigger AIWhiteboard reset
      setWhiteboardData(null);
      setWhiteboardSchemaId(null);
      setBoardContent(null);
      setLiveScript(null);
      setScientificControl(null);
    });

    wsService.on('whiteboard_live', (data) => {
      if (!Array.isArray(data?.steps) || data.steps.length === 0) {
        console.error('[Display][ERROR] whiteboard_live received without valid steps:', data);
        return;
      }

      // Hide exam panel if active (but keep data so user can return)
      if (showExamPanelRef.current) {
        console.log('[Display] Switching from exam panel to live board (keeping exam data)');
        setShowExamPanel(false);
      }

      console.log('[Display] Live board script received:', data.title, data.steps.length, 'steps');

      // ⚠️ Un script live ne confisque JAMAIS la voix du chat.
      //
      // Avant, il la confisquait dès qu'il portait deux répliques : les
      // `audio_chunk` du tour étaient jetés et l'élève entendait le tableau
      // réciter ses lignes — des titres, des formules, des fragments de notes
      // — pendant que l'explication du chat, elle, ne sortait jamais.
      //
      // Le tableau s'écrit donc en silence, à son propre rythme, et c'est le
      // flux audio du chat qui parle. Une seule voix, celle qui a le contenu.

      pendingMediaRef.current = null;
      setWhiteboardData(null);
      setWhiteboardSchemaId(null);
      setBoardContent(null);
      setLiveScript({ title: data.title || '', steps: data.steps });
      setScientificControl(null);
      setShowWhiteboard(true);
      setShowMedia(false);
      setShowExercise(false);
    });

    wsService.on('whiteboard_draw', (data) => {
      if (!Array.isArray(data?.steps) || data.steps.length === 0) {
        console.error('[Display][ERROR] whiteboard_draw received without valid steps:', data);
        return;
      }

      const normalizedSteps = data.steps.map((step: any) => {
        if (typeof step === 'string') {
          try {
            return JSON.parse(step);
          } catch (e) {
            console.error('[Display][ERROR] Failed to parse step string:', step);
            return null;
          }
        }
        return step;
      }).filter((step: any) => step !== null);

      if (normalizedSteps.length === 0) {
        console.error('[Display][ERROR] No valid steps after normalization');
        return;
      }

      // Hide exam panel if active (but keep data so user can return)
      if (showExamPanelRef.current) {
        console.log('[Display] Switching from exam panel to whiteboard (keeping exam data)');
        setShowExamPanel(false);
        // Don't clear examExercises - user can return to exam
      }

      pendingMediaRef.current = null;
      setWhiteboardSchemaId(null);
      setBoardContent(null);
      setLiveScript(null);
      setScientificControl(null);
      // Force clear by setting null first, then new data after a tick
      // This ensures React detects the change and AIWhiteboard resets
      setWhiteboardData(null);
      setShowWhiteboard(true);
      setShowMedia(false);
      setShowExercise(false);
      setTimeout(() => {
        setWhiteboardData(normalizedSteps);
      }, 50);
    });

    wsService.on('whiteboard_schema', (data) => {
      if (!data?.schema_id) {
        console.error('[Display][ERROR] whiteboard_schema received without schema_id:', data);
        return;
      }

      // Hide exam panel if active (but keep data so user can return)
      if (showExamPanelRef.current) {
        console.log('[Display] Switching from exam panel to whiteboard schema (keeping exam data)');
        setShowExamPanel(false);
        // Don't clear examExercises - user can return to exam
      }

      console.log('[Display] Whiteboard schema received:', data.schema_id);
      pendingMediaRef.current = null;
      setWhiteboardData(null);
      setBoardContent(null);
      setLiveScript(null);
      setScientificControl(null);
      setWhiteboardSchemaId(data.schema_id);
      setShowWhiteboard(true);
      setShowMedia(false);
      setShowExercise(false);
    });

    wsService.on('whiteboard_board', (data) => {
      if (!data?.lines) {
        console.error('[Display][ERROR] whiteboard_board received without lines:', data);
        return;
      }

      // Hide exam panel if active (but keep data so user can return)
      if (showExamPanelRef.current) {
        console.log('[Display] Switching from exam panel to whiteboard board (keeping exam data)');
        setShowExamPanel(false);
        // Don't clear examExercises - user can return to exam
      }

      console.log('[Display] Whiteboard board received:', data.title, data.lines?.length, 'lines');
      pendingMediaRef.current = null;
      setWhiteboardData(null);
      setWhiteboardSchemaId(null);
      setLiveScript(null);
      setBoardContent(data);
      setScientificControl(null);
      setShowWhiteboard(true);
      setShowMedia(false);
      setShowExercise(false);
    });

    wsService.on('show_exercise', (data) => {
      // UNIFIED DISPLAY: convert any legacy/coaching/libre exercise payload
      // into the ExamExercise format so it renders inside the SAME
      // ExamExercisePanel used by exam mode (same layout, same navigation,
      // same answer areas).
      console.log('[Display] Showing exercise (unified panel):', data.exercise_id || data.exercise?.id, data.exercise);
      const raw = data.exercise || { id: data.exercise_id, ...data };
      const examExercise = adaptExerciseToExamFormat(raw);

      // Clear all other panels
      pendingMediaRef.current = null;
      setWhiteboardData(null);
      setWhiteboardSchemaId(null);
      setBoardContent(null);
      setLiveScript(null);
      setCurrentMedia(null);
      setShowMedia(false);
      setShowWhiteboard(false);
      setShowExercise(false);
      setCurrentExercise(null);

      // Route through the exam panel
      setExamExercises([examExercise]);
      setExamQuery(raw.title || raw.name || raw.topic || '');
      setShowExamPanel(true);
    });

    wsService.on('hide_exercise', () => {
      console.log('[Display] Hiding exercise (unified panel)');
      setShowExercise(false);
      setCurrentExercise(null);
      setShowExamPanel(false);
    });

    wsService.on('suite_disponible', (data) => {
      const titre = typeof data?.titre === 'string' ? data.titre.trim() : '';
      setSuiteTitre(titre || null);
    });

    // 06/12/2026 : le tuteur choisit un exercice de la banque (<exercice>ID</exercice>) ; il s'ouvre en grand dans
    // la séance. Les réponses partent dans les résultats des Exercices (marqué fait) et dans les acquis.
    wsService.on('ouvrir_exercice', (data) => {
      const e = data?.exercice;
      if (e?.id) setExerciceBanque({ id: String(e.id), titre: String(e.titre || '') });
    });
    wsService.on('exam_exercise', (data) => {
      console.log('[Display] Exam exercise received:', data?.exercises?.length, 'exercises for query:', data?.query);
      if (data?.exercises?.length > 0 && data?.apres_explication) {
        examVuParlerRef.current = false;
        setExamEnAttente({ exercises: data.exercises, query: data.query || '' });
        return;
      }
      if (data?.exercises?.length > 0) {
        setExamEnAttente(null);
        // (07/12/2026) Le tableau et la figure passent DERRIÈRE l'examen, sans être effacés : souvent sur la même
        // notion, l'élève y revient (« رجع التابلو », bouton « Tableau » de l'en-tête). Une nouvelle notion les efface
        // côté serveur (clear_whiteboard, hide_media « oublier »).
        setShowWhiteboard(false);
        setShowMedia(false);
        setShowExercise(false);
        setCurrentExercise(null);
        pendingMediaRef.current = null;
        // Set exam panel state
        setExamExercises(data.exercises);
        setExamQuery(data.query || '');
        setShowExamPanel(true);
      }
    });

    wsService.on('hide_exam_panel', () => {
      console.log('[Display] Hiding exam panel');
      setShowExamPanel(false);
    });

    // 05/12/2026 : l'élève est passé à une autre notion — l'examen d'avant est fermé pour de bon
    // (plus de « Retour à l'examen » vers un exercice déjà passé).
    wsService.on('fermer_examen', () => {
      console.log('[Display] Examen passé fermé');
      examEnAttenteRef.current = null;
      setExamEnAttente(null);
      setShowExamPanel(false);
      setExamExercises([]);
      setExamQuery('');
    });

    wsService.on('simulation_control', (data) => {
      console.log('[IA→Simulation] Commande de contrôle reçue:', data);
      // Le professeur la porte jusqu'à l'iframe : il vole au bouton, appuie, puis elle est relayée (AIAvatar).
      labQueue.current.push(data);
      dispatchLabControl();
    });

    wsService.on('scientific_control', (data) => {
      const allowedCommands: ScientificControlName[] = [
        'start', 'pause', 'reset', 'next', 'previous', 'set_variant', 'highlight',
      ];
      if (data?.presetId === 'svt_ch1_vesicules_atp_synthase') allowedCommands.push('set_parameters');
      if (!data?.presetId || !allowedCommands.includes(data.command)) {
        console.warn('[IA→Scène scientifique] Commande invalide ignorée:', data);
        return;
      }
      setScientificControl(previous => ({
        sequence: (previous?.sequence || 0) + 1,
        presetId: data.presetId as ScientificPresetId,
        command: data.command as ScientificControlName,
        parameters: typeof data.parameters === 'object' && data.parameters ? data.parameters : {},
      }));
    });
  };

  const playAudioChunks = () => {
    if (isPlayingChunksRef.current) return;
    if (audioChunksRef.current.length === 0) return;
    
    isPlayingChunksRef.current = true;
    let nextIndex = 0;

    const terminerFile = (raison: string) => {
      console.log(`[Audio] ${raison}`);
      isPlayingChunksRef.current = false;
      audioChunksRef.current = [];
      expectedChunksRef.current = 0;
      totalChunksFinalRef.current = 0;
      setSpeaking(false);
    };

    /** Tout est joué : le serveur a clos la file et on est arrivé au bout. */
    const fileEpuisee = () =>
      totalChunksFinalRef.current > 0 && nextIndex >= totalChunksFinalRef.current;

    const playNext = () => {
      const chunk = audioChunksRef.current.find(c => c.index === nextIndex);
      if (chunk) {
        const total = totalChunksFinalRef.current || expectedChunksRef.current;
        console.log(`[Audio] Playing chunk ${nextIndex + 1}/${total}`);
        playAudioChunk(chunk.audio, chunk.format, chunk.text, () => {
          nextIndex++;
          if (fileEpuisee()) {
            terminerFile('All chunks played');
          } else {
            playNext();
          }
        });
      } else {
        // ── Le morceau suivant n'est pas encore arrivé ──
        //
        // ⚠️ On attendait 3 s puis on ABANDONNAIT tout le reste de la voix.
        // C'était sans conséquence tant qu'une réponse tenait en un seul gros
        // morceau ; depuis que le texte est découpé en segments d'une dizaine
        // de secondes, ça coupait le cours au premier trou — et il y en a
        // forcément, le GPU générant ~1,1× plus lentement que le temps réel.
        //
        // Tant que le serveur a annoncé d'autres morceaux, on patiente. Le
        // plafond ne couvre que le cas où la connexion meurt en silence : un
        // segment de 220 caractères demande ~25 s, 90 s laissent une marge
        // large sans jamais figer la session indéfiniment.
        const ATTENTE_MAX_MS = 90_000;
        let waited = 0;
        const poll = setInterval(() => {
          waited += 200;
          const c = audioChunksRef.current.find(c => c.index === nextIndex);
          // Le serveur a clos la file et on est arrivé au bout : on s'arrête
          // TOUT DE SUITE, sans attendre les 90 s. C'est ce test qui évite de
          // rester suspendu sur un morceau que la synthèse n'a jamais produit.
          if (fileEpuisee()) {
            clearInterval(poll);
            terminerFile('Done');
            return;
          }
          const enAttendDautres = expectedChunksRef.current > 0
            && nextIndex < expectedChunksRef.current;
          if (c) {
            clearInterval(poll);
            playNext();
          } else if (waited > (enAttendDautres ? ATTENTE_MAX_MS : 3000)) {
            clearInterval(poll);
            terminerFile('Done (attente dépassée)');
          }
        }, 200);
      }
    };
    
    playNext();
  };

  const playAudioChunk = (base64Audio: string, mimeType: string, texte: string | undefined, onEnd: () => void) => {
    const byteCharacters = atob(base64Audio);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i += 1) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const audioBlob = new Blob([byteArray], { type: mimeType || 'audio/wav' });
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);
    observeAvatarMedia(audio);
    audio.playbackRate = TTS_PLAYBACK_RATE;
    audio.defaultPlaybackRate = TTS_PLAYBACK_RATE;
    
    audio.onplay = () => {
      setSpeaking(true);
      voixEnCours.publier(texte ?? null);
      revealPendingMedia();
    };
    
    // Un morceau peut se terminer de trois façons : fin de lecture, erreur du
    // média, refus de `play()`. Sans ce verrou, `onEnd` partait DEUX fois —
    // la promesse rejetée révoquait l'URL, l'élément levait alors une erreur
    // (ERR_FILE_NOT_FOUND sur le blob), et l'index sautait un morceau. La file
    // se vidait donc avant l'arrivée du segment suivant : la voix s'arrêtait
    // au premier morceau et le reste du cours ne se jouait jamais.
    chunkAudioRef.current = audio;
    let fini = false;
    const terminer = () => {
      if (fini) return;
      fini = true;
      if (chunkAudioRef.current === audio) chunkAudioRef.current = null;
      URL.revokeObjectURL(audioUrl);
      onEnd();
    };

    audio.onended = () => {
      console.log('[Audio Chunk] Audio ended event fired');
      terminer();
    };

    audio.onerror = (e) => {
      if (fini) return;
      console.error('[Audio Chunk] Audio error:', e);
      terminer();
    };

    audio.play().catch((err) => {
      if (fini) return;
      // Blocage d'autoplay : le morceau n'est PAS perdu. On le garde, on
      // affiche le bouton, et on le rejoue au premier geste de l'élève —
      // l'abandonner ici faisait démarrer le cours muet, définitivement.
      if (err?.name === 'NotAllowedError' && !audioDebloqueRef.current) {
        console.warn('[Audio Chunk] Son bloqué par le navigateur — en attente d\'un geste de l\'élève');
        setAudioBloque(true);
        relanceAudioRef.current = () => {
          audio.play().catch((e2) => {
            console.error('[Audio Chunk] Relance échouée:', e2);
            terminer();
          });
        };
        return;
      }
      console.error('[Audio Chunk] Play failed:', err);
      terminer();
    });
  };

  const playAudio = (base64Audio: string, mimeType = 'audio/wav') => {
    speechService.stop();
    // Un flux encore en cours doit se taire : deux voix simultanées, l'une
    // planifiée sur Web Audio et l'autre sur un élément <audio>, se
    // superposeraient sans jamais s'arrêter l'une l'autre.
    arreterFluxPcm();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setSpeaking(true);
    const byteCharacters = atob(base64Audio);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i += 1) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const audioBlob = new Blob([byteArray], { type: mimeType || 'audio/wav' });
    const audioUrl = URL.createObjectURL(audioBlob);
    audioUrlRef.current = audioUrl;
    const audio = new Audio(audioUrl);
    observeAvatarMedia(audio);
    audio.playbackRate = TTS_PLAYBACK_RATE;
    audio.defaultPlaybackRate = TTS_PLAYBACK_RATE;
    audioRef.current = audio;
    audio.onplay = () => {
      revealPendingMedia();
    };
    audio.onended = () => {
      if (audioRef.current === audio) audioRef.current = null;
      if (audioUrlRef.current === audioUrl) {
          URL.revokeObjectURL(audioUrl);
          audioUrlRef.current = null;
      }
      setSpeaking(false);
    };
    audio.onerror = () => {
      if (audioRef.current === audio) audioRef.current = null;
      if (audioUrlRef.current === audioUrl) {
        URL.revokeObjectURL(audioUrl);
        audioUrlRef.current = null;
      }
      setSpeaking(false);
    };
    audio.play().catch(() => {
      if (audioRef.current === audio) audioRef.current = null;
      if (audioUrlRef.current === audioUrl) {
        URL.revokeObjectURL(audioUrl);
        audioUrlRef.current = null;
      }
      setSpeaking(false);
    });
  };


  const handleCloseWhiteboard = useCallback(() => setShowWhiteboard(false), []);

  /**
   * Le tableau passe en plein écran : replier la barre de discussion.
   *
   * Le cadre plein écran se pose au-dessus de tout ; la barre latérale et
   * SON BOUTON se retrouvent dessous. Sans ce repli, elle resterait ouverte
   * dans l'état de la page tout en étant invisible — l'élève chercherait à
   * cliquer un bouton qui n'est plus atteignable. Le coin élève du tableau
   * prend le relais pour poser une question.
   *
   * Stable par `useCallback` : une identité qui change à chaque rendu
   * refermerait la barre en boucle, y compris hors plein écran.
   */
  const handleBoardFocusChange = useCallback((focus: boolean) => {
    boardFocusRef.current = focus;
    if (focus) {
      chatBeforeBoardFocusRef.current = showChatRef.current;
      setShowChat(false);
    } else if (chatBeforeBoardFocusRef.current) {
      // Le plein écran est une parenthèse : au retour, le champ de discussion
      // retrouve exactement l'état visible qu'il avait avant.
      setShowChat(true);
    }
  }, []);

  const handleSendText = async (text: string, competence?: string) => {
    if (!text.trim()) return;
    // (09/12/2026, l'utilisateur : « si je demande une chose, il doit arrêter de parler une fois le texte envoyé »)
    // Le prof se tait tout de suite ; les morceaux de son ancienne réponse encore en route ne sont pas joués ; la voix
    // revient avec la nouvelle réponse (premier mot reçu, voir ai_response_chunk).
    couperVoixDuChat();
    boardVoice.taire();
    lecteurNouveau();
    voixCoupeeRef.current = true;
    coupeParEnvoiRef.current = true;
    setContextSuggestions([]);
    setCarteReponse(null);
    oublierCarteEnAttente();
    setPlanMatiere(null);
    addMessage('student', text);

    // Depuis le tuteur libre, une demande explicite de cours ouvre le deck
    // scénarisé correspondant. Les questions ordinaires restent dans le chat.
    if (isLibreConnexion && !competence && looksLikeCourseRequest(text) && !courseIntentRoutingRef.current) {
      try {
        const resolution = (await resolveCourseIntent(text)).data;
        if (launchResolvedCourse(resolution, text)) return;
      } catch (intentError) {
        console.warn('[CoursePlayer] Unable to resolve natural-language course request', intentError);
      }
    }

    // Un cours scénarisé occupe déjà l'écran central : la réponse du tuteur
    // reste dans la colonne de gauche au lieu de remplacer la diapositive par
    // un tableau ou une image. Même porte que le mode libre, même chat.
    const reactionDite = direReaction(text);
    const message = {
      type: 'text_input',
      text,
      ...(reactionDite ? { reaction_dite: reactionDite } : {}),
      ...(competence ? { competence } : {}),
      ...(courseDeck && !isLibreConnexion ? { course_player_question: true } : {}),
    };
    // Socket fermée (coupure pas encore signalée) : le message est gardé et part dès la reconnexion, au lieu de
    // s'afficher comme envoyé puis de se perdre.
    if (!wsService.sendJson(message) && reconnexionPossible) {
      fileHorsLigneRef.current.push(message);
      setConnected(false);
      planifierReconnexionRef.current();
    }
  };

  // Depuis la bibliothèque, « Demander à Moalim » ouvre le tuteur puis lui
  // transmet la demande une seule fois. Le tuteur résout ensuite le cours avec
  // le même catalogue que les dossiers affichés à l'élève.
  useEffect(() => {
    const state = location.state as { courseRequest?: string } | null;
    const courseRequest = state?.courseRequest?.trim();
    if (
      !connected
      || isProcessing
      || !isLibreConnexion
      || !courseRequest
      || libraryCourseRequestRef.current
    ) return;

    libraryCourseRequestRef.current = true;
    navigate(location.pathname, { replace: true, state: null });
    void handleSendText(courseRequest);
  }, [connected, isLibreConnexion, isProcessing, location.pathname, location.state, navigate]);

  /**
   * 📷 La photo d'un exercice (mode libre, 07/12/2026) : réduite à 1600 px en JPEG avant l'envoi (une photo de
   * téléphone fait plusieurs Mo) ; le serveur la lit et le prof demande où l'élève bloque (services/photo_libre.py).
   */
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const envoyerPhoto = async (fichier: File) => {
    let image: string;
    try {
      image = await compresserPhoto(fichier);
    } catch {
      addMessage('ai', "Je n'arrive pas à ouvrir cette photo. Essaie une autre image (JPEG ou PNG).");
      return;
    }
    rendreLaVoix();
    setContextSuggestions([]);
    setCarteReponse(null);
    oublierCarteEnAttente();
    setPlanMatiere(null);
    const texte = '📷 Photo de mon exercice';
    addMessage('student', texte);
    const message = { type: 'text_input', text: '', student_image: image };
    if (!wsService.sendJson(message)) {
      fileHorsLigneRef.current.push(message);
      setConnected(false);
      planifierReconnexionRef.current();
    }
  };

  /** Quick-action: envoie directement le prompt. */
  const handleQuickSend = (text: string) => {
    if (!connected || isProcessing) return;
    void handleSendText(text);
  };

  /**
   * La parole du professeur pendant un cours scénarisé rejoint le chat.
   *
   * Le lecteur de cours narrait dans le vide : la colonne de gauche restait
   * vide toute la leçon. Elle est pourtant la seule trace consultable — celle
   * que le mode libre a toujours eue.
   */
  const handleCourseNarration = useCallback((text: string) => {
    addMessage('ai', text);
  }, [addMessage]);

  /**
   * L'élève lève la main pendant le cours, depuis le coin élève du tableau.
   *
   * Sa question rejoint le chat comme n'importe quelle autre — la colonne de
   * gauche reste la trace unique de la séance — et part au tuteur avec le
   * drapeau qui empêche la réponse de remplacer le cours par un tableau.
   */
  const handleCourseQuestion = useCallback((text: string) => {
    const propre = text.trim();
    if (!connected || !propre) return;
    setContextSuggestions([]);
    addMessage('student', propre);
    const reactionDite = direReaction(propre);
    wsService.sendJson({
      type: 'text_input',
      text: propre,
      course_player_question: true,
      ...(reactionDite ? { reaction_dite: reactionDite } : {}),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addMessage, connected]);

  /**
   * Le lecteur de cours passe en plein écran, ou en sort.
   *
   * Mêmes règles que le tableau en direct, mais avec ses propres témoins : le
   * tableau peut s'ouvrir et se refermer pendant un cours, et il restaurerait
   * alors une colonne de messages que le cours, lui, tient encore repliée.
   */
  const coursEnPleinEcranRef = useRef(false);
  const chatAvantLeCoursRef = useRef(true);
  const handleCourseFocusChange = useCallback((focus: boolean) => {
    if (focus === coursEnPleinEcranRef.current) return;
    coursEnPleinEcranRef.current = focus;
    if (focus) {
      chatAvantLeCoursRef.current = showChatRef.current;
      setShowChat(false);
    } else if (chatAvantLeCoursRef.current) {
      setShowChat(true);
    }
  }, []);

  /** Quick-action: injecte le prompt dans le champ texte du VoiceInput. */
  const handleQuickInject = (text: string) => {
    if (!connected) return;
    setInjectedText(text);
    setInjectKey((k) => k + 1);
  };

  const handleCloseExercise = () => {
    setShowExercise(false);
    setCurrentExercise(null);
    wsService.sendJson({ type: 'hide_exercise' });
  };

  /**
   * (07/12/2026, point 6) Changer de langue : l'écran ne change que si le serveur a bien reçu le choix. Avant, hors
   * connexion, le bouton passait sur « FR » alors que le prof continuait en darija.
   */
  const choisirLangue = (langue: SessionLanguage) => {
    if (langue === language) return;
    if (wsService.sendJson({ type: 'set_language', language: langue })) setLanguage(langue);
  };

  /** ← et « Terminer » : une séance libre déjà commencée demande d'abord confirmation (bug 2 de l'audit). */
  const handleEndSession = () => {
    if (mode === 'libre' && conversation.some((m) => m.speaker === 'student')) {
      setConfirmerFin(true);
      return;
    }
    void terminerSeance();
  };

  /** Demande le bilan au serveur (2,5 s au plus) ; null si hors ligne, rien d'appris, ou pas de réponse. */
  const demanderBilan = () => new Promise<BilanSeance | null>((resolve) => {
    if (!connected || !wsService.sendJson({ type: 'fin_seance' })) { resolve(null); return; }
    const minuterie = window.setTimeout(() => { attenteBilanRef.current = null; resolve(null); }, 2500);
    attenteBilanRef.current = (b) => { window.clearTimeout(minuterie); resolve(b); };
  });

  // (10/12/2026) « Terminer » ne part qu'une fois : pendant l'attente du bilan (2,5 s) rien ne bougeait à l'écran,
  // et un second appui terminait la séance deux fois.
  const finEnCours = useRef(false);
  const terminerSeance = async () => {
    if (finEnCours.current) return;
    finEnCours.current = true;
    try { await terminerUneFois(); } finally { finEnCours.current = false; }
  };
  const terminerUneFois = async () => {
    setConfirmerFin(false);
    speechService.stop();
    if (mode === 'libre' && !bilan && conversation.some((m) => m.speaker === 'student')) {
      const b = await demanderBilan();
      if (b) { setBilan(b); return; }   // l'élève lit son bilan ; « Retour » termine vraiment (quitterSeance)
    }
    await quitterSeance();
  };

  const sortieEnCours = useRef(false);
  const quitterSeance = async () => {
    if (sortieEnCours.current) return;
    sortieEnCours.current = true;
    setBilan(null);
    if (sessionId) {
      await endSession(sessionId).catch(() => {});
    }
    fermerSeanceLibre();
    wsService.disconnect();
    clearSession();
    if (mode === 'explain') {
      const returnPath = sessionStorage.getItem('explain_return_path') || '/exam';
      sessionStorage.removeItem('explain_return_path');
      sessionStorage.removeItem('explain_context');
      navigate(returnPath);
    } else {
      navigate('/dashboard');
    }
  };

  // Error screen
  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#080816]">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Oups !</h2>
          <p className="text-white/50 mb-6 text-sm">{error}</p>
          {/* (07/12/2026, point 3 de l'audit) Une coupure au démarrage n'obligeait qu'à repartir au tableau de bord. */}
          <div className="flex flex-wrap gap-3 justify-center">
            {!erreurDeConnexionCompte && (
              <button
                onClick={reessayerInit}
                autoFocus
                className="px-6 py-2.5 bg-amber-300 text-[#0f2219] rounded-xl hover:bg-amber-200 transition-all text-sm font-semibold"
              >
                Réessayer
              </button>
            )}
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-2.5 bg-white/10 text-white border border-white/10 rounded-xl hover:bg-white/15 transition-all text-sm font-medium"
            >
              Retour à l’accueil
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Chargement : le prof écrit au tableau (même écran que le reste de la plateforme)
  if (isLoading) return <ChargementProf message="Le prof arrive en classe…" />;

  // (10/12/2026) La pastille du plan du cours est posée en haut à gauche du tableau : le tableau et les figures
  // commencent en dessous. Avant, la première ligne écrite et le bouton du tableau passaient sous la pastille.
  const planAffiche = salleLibre && !!planCours && !planMatiere && !exerciceBanque && !(showExamPanel && examExercises.length > 0);
  const sousLePlan = planAffiche ? 'pt-10! court:pt-8!' : '';

  return (
    // Salle du mode libre (04/12/2026) : tout au vert du tableau, comme la scène du cours (#12241c), pas de fond bleu.
    <div data-tableau-surface={mode === 'libre' ? '' : undefined} className={`h-[100dvh] flex flex-col text-white overflow-hidden ${mode === 'libre' ? 'bg-[#12241c]' : 'bg-[#080816]'}`}>
      {/* (11/12/2026) entrée du mode libre : la carte de la voix se réveille ; écran d'attente seulement si elle dort */}
      {salleLibre && <ReveilDuProf />}
      {exerciceBanque && (
        <div className="fixed inset-0 z-[80]">
          <Suspense fallback={<div className="flex h-full items-center justify-center bg-[#d6d6d0] text-slate-700">Chargement de l’exercice…</div>}>
            <FigureSure nom="exercice de la banque" onFermer={() => setExerciceBanque(null)}>
            <ExercicePage id={exerciceBanque.id} onFermer={(faites, pasCharge) => {
              const titre = exerciceBanque.titre;
              setExerciceBanque(null);
              // le tuteur reprend : il reçoit le résultat de l'exercice au tour suivant (banque_exercices.resume_resultat)
              if (faites > 0) void handleSendText(`J'ai fini l'exercice « ${titre} ».`);
              // (07/12/2026, point 4 de l'audit) fermé sans réponse, ou pas chargé : le prof le sait et propose la suite,
              // au lieu d'attendre un résultat qui ne viendra pas.
              else if (pasCharge) void handleSendText(`L'exercice « ${titre} » ne s'est pas ouvert chez moi.`);
              else void handleSendText(`J'ai fermé l'exercice « ${titre} » sans le faire.`);
            }} />
            </FigureSure>
          </Suspense>
        </div>
      )}
      {/* Custom CSS for animations */}
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .scrollbar-thin::-webkit-scrollbar { width: 4px; }
        .scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
        .scrollbar-thin::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 999px; }
      `}</style>

      {/* Soutien à l'élève (sécurité, 07/12/2026) : calme, lisible, les numéros cliquables ; il la ferme quand il veut. */}
      {soutien && (
        <div className="fixed inset-0 z-[320] flex items-center justify-center bg-black/70 p-4">
          <div role="alertdialog" aria-modal="true" aria-labelledby="titre-soutien"
            className="w-full max-w-md rounded-2xl border border-sky-300/20 bg-[#0e1b24] p-5 shadow-2xl shadow-black/60">
            <p id="titre-soutien" className="text-lg font-semibold text-sky-100">💙 <span dir="rtl">راك ماشي بوحدك</span> · Tu n'es pas seul</p>
            <p className="mt-3 text-[15px] leading-relaxed text-white/85" dir="auto">{soutien.texte}</p>
            {soutien.ressources.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {soutien.ressources.map((r) => (
                  <a key={r.numero} href={`tel:${r.numero}`}
                    className="px-3 py-2 rounded-xl bg-sky-400/15 border border-sky-300/30 text-sky-100 text-sm hover:bg-sky-400/25 transition">
                    📞 {r.nom} : <span className="font-semibold">{r.numero}</span>
                  </a>
                ))}
              </div>
            )}
            <div className="mt-5 flex justify-end">
              <button type="button" autoFocus onClick={() => setSoutien(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#0e1b24] bg-sky-200 hover:bg-sky-100 transition">
                D'accord
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quitter une séance libre commencée (bug 2 de l'audit, 07/12/2026) : un seul appui ne la termine plus. */}
      {bilan && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="titre-bilan"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0d1c15] p-5 shadow-2xl shadow-black/60 text-white/85"
            style={{ fontFamily: "'Patrick Hand', cursive" }}>
            <p id="titre-bilan" className="text-xl text-amber-100 font-semibold text-center">
              <span dir="rtl">شنو درنا اليوم</span> · Bilan de la séance
            </p>
            <p className="mt-1 text-xs text-white/45 text-center">{bilan.duree_min > 0 ? `${bilan.duree_min} min` : "moins d'une minute"}</p>
            {bilan.notions.length > 0 && (
              <div className="mt-4">
                <p className="text-sm text-white/50">📚 On a vu</p>
                <ul className="mt-1 space-y-0.5 text-base">{bilan.notions.map((n) => <li key={n}>• {n}</li>)}</ul>
              </div>
            )}
            {bilan.total > 0 && (
              <p className="mt-3 text-base">✅ Réponses justes : <b className="text-emerald-300">{bilan.justes}/{bilan.total}</b></p>
            )}
            {bilan.rappels.length > 0 && (
              <p className="mt-2 text-base">🔁 Rappels : {bilan.rappels.map((r) => `${r.ok ? '✓' : '✗'} ${r.label}`).join(' · ')}</p>
            )}
            {bilan.photos > 0 && <p className="mt-2 text-base">📷 {bilan.photos} photo(s) d'exercice</p>}
            {bilan.a_revoir.length > 0 && (
              <div className="mt-3 rounded-xl border border-amber-300/25 bg-amber-300/5 p-3">
                <p className="text-sm text-amber-200/80">🔎 À revoir</p>
                <ul className="mt-1 text-base">{bilan.a_revoir.map((n) => <li key={n}>• {n}</li>)}</ul>
              </div>
            )}
            <p className="mt-4 text-base text-sky-100">💡 {bilan.conseil}</p>
            {/* 09/12/2026 : la suite, tirée du profil (les réponses de cette séance y sont déjà) */}
            <div className="mt-4"><ProchaineEtape compact titre="La prochaine fois" /></div>
            <div className="mt-5 flex justify-center">
              <button type="button" autoFocus onClick={() => { void quitterSeance(); }}
                className="px-5 py-2 rounded-xl text-sm font-semibold text-[#0f2219] bg-amber-300 hover:bg-amber-200 transition">
                Retour au tableau de bord
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmerFin && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60 p-4" onClick={() => setConfirmerFin(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="titre-fin-seance"
            className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0d1c15] p-5 shadow-2xl shadow-black/60 text-center"
            onClick={(e) => e.stopPropagation()}>
            <p id="titre-fin-seance" className="text-lg text-amber-100 font-semibold" dir="rtl">باغي تسالي الحصة دابا؟</p>
            <p className="mt-1 text-sm text-white/60">Terminer la séance ? Ce que tu as fait est déjà enregistré.</p>
            <div className="mt-5 flex gap-3 justify-center">
              <button type="button" autoFocus onClick={() => setConfirmerFin(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-[#0f2219] bg-amber-300 hover:bg-amber-200 transition">
                Continuer
              </button>
              <button type="button" onClick={() => { void terminerSeance(); }}
                className="px-4 py-2 rounded-xl text-sm text-red-300 border border-red-500/30 hover:bg-red-500/10 transition">
                Terminer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Son bloqué par le navigateur : un clic suffit, mais il faut le dire —
          sinon l'élève croit que le prof est muet. */}
      {audioBloque && (
        <div className="shrink-0 px-3 pt-2">
          <button
            type="button"
            onClick={debloquerAudio}
            className="w-full rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-400/40 px-4 py-3 flex items-center justify-center gap-3 shadow-lg shadow-amber-500/10 hover:from-amber-500/30 hover:to-orange-500/30 transition"
          >
            <span className="text-2xl">🔊</span>
            <span className="text-sm font-medium">
              Clique ici pour activer le son — ton navigateur l'a mis en pause
            </span>
          </button>
        </div>
      )}

      {/* Deux bandeaux de progression occupaient ici le haut de l'écran : les
          objectifs de la leçon, puis les cinq phases (« Question de départ »,
          « J'observe »…). Le mode libre n'en a jamais eu, et c'est autant de
          hauteur reprise par le cours lui-même. La progression reste lisible
          là où elle se joue : la barre du lecteur de cours, et le bandeau de
          fin de leçon juste en dessous. */}

      {/* Le bandeau « Leçon terminée ! » est retiré (20/11/2026, demande de l'utilisateur) : il prenait une rangée
          au-dessus du cours, même quand l'élève revenait sur une leçon déjà validée. La suite se fait par « Suite → »
          du lecteur de cours. */}

      {/* Header */}
      <header className={`shrink-0 backdrop-blur-xl border-b ${mode === 'libre' ? 'bg-[#0d1c15] border-white/10' : 'bg-[#0c0c1d]/80 border-white/5'}`}>
        {/* (07/12/2026, point 8) Une seule ligne, même sur un petit téléphone (320 px) : le titre s'efface sous 420 px,
            puis les boutons se resserrent ; avant, la barre passait sur deux lignes et mangeait le tableau. */}
        <div className="w-full px-1.5 min-[380px]:px-2 sm:px-3 py-1.5 flex items-center justify-between gap-1.5 min-[380px]:gap-2">
          {/* Left: Back + Title */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 shrink-0 min-[380px]:shrink">
            <button
              onClick={handleEndSession}
              className="relative after:absolute after:-inset-1.5 after:content-[''] w-9 h-9 court:w-7 court:h-7 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors border border-white/5"
              title="Quitter la session"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="min-w-0 flex-1 hidden min-[420px]:block">
              <h1 className="text-xs font-semibold text-white/90 leading-tight truncate">{titreSession}</h1>
              <p className="text-[10px] text-white/30 leading-tight truncate hidden sm:block">{sousTitreSession}</p>
            </div>
          </div>

          {/* Right: Language + Controls */}
          <div className="flex items-center gap-1 min-[380px]:gap-1.5 shrink-0 justify-end">
            {/* Explain mode: prominent return button */}
            {mode === 'explain' && (
              <button
                onClick={handleEndSession}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/90 hover:bg-amber-500 text-white text-[11px] font-semibold rounded-lg transition-all shadow-sm shadow-amber-500/20"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
                </svg>
                Retour à l'examen
              </button>
            )}
            {/* Language toggle */}
            <div className="flex bg-white/5 rounded-lg border border-white/5 p-0.5">
              <button
                onClick={() => choisirLangue('fr')}
                disabled={!connected}
                title={connected ? undefined : 'Hors connexion : la langue changera au retour du réseau'}
                className={`relative after:absolute after:-inset-y-2 after:inset-x-0 after:content-[''] px-1.5 min-[380px]:px-2 py-2 court:py-1 text-xs rounded-md transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                  language === 'fr'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-white/40 hover:text-white/60'
                }`}
              >
                FR
              </button>
              <button
                onClick={() => choisirLangue('ar')}
                disabled={!connected}
                title={connected ? undefined : 'Hors connexion : la langue changera au retour du réseau'}
                className={`relative after:absolute after:-inset-y-2 after:inset-x-0 after:content-[''] px-1.5 min-[380px]:px-2 py-2 court:py-1 text-xs rounded-md transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                  language === 'ar'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-white/40 hover:text-white/60'
                }`}
              >
                عربي
              </button>
              <button
                onClick={() => choisirLangue('mixed')}
                disabled={!connected}
                title={connected ? undefined : 'Hors connexion : la langue changera au retour du réseau'}
                className={`relative after:absolute after:-inset-y-2 after:inset-x-0 after:content-[''] px-1.5 min-[380px]:px-2 py-2 court:py-1 text-xs rounded-md transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                  language === 'mixed'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-white/40 hover:text-white/60'
                }`}
              >
                Darija
              </button>
            </div>

            {/* Display toggle buttons - whiteboard & media */}
            <div className="flex items-center gap-1 bg-white/5 rounded-lg p-0.5">
              {/* Whiteboard toggle */}
              {(whiteboardData || whiteboardSchemaId || boardContent || liveScript) && (
                <button
                  onClick={() => {
                    if (showWhiteboard) {
                      setShowWhiteboard(false);
                    } else {
                      setShowWhiteboard(true);
                      setShowMedia(false);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1 text-xs rounded-md transition-all ${
                    showWhiteboard 
                      ? 'bg-cyan-600/30 text-cyan-300 shadow-sm' 
                      : 'text-white/40 hover:text-white/60'
                  }`}
                  title="Tableau blanc"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                  </svg>
                  <span className="hidden sm:inline">Tableau</span>
                </button>
              )}
              {/* Media/Image toggle */}
              {currentMedia && (
                <button
                  onClick={() => {
                    if (showMedia) {
                      setShowMedia(false);
                    } else {
                      setShowMedia(true);
                      setShowWhiteboard(false);
                      setShowExamPanel(false);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1 text-xs rounded-md transition-all ${
                    showMedia 
                      ? 'bg-emerald-600/30 text-emerald-300 shadow-sm' 
                      : 'text-white/40 hover:text-white/60'
                  }`}
                  title="Ressource image"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
                  </svg>
                  <span className="hidden sm:inline">Image</span>
                </button>
              )}
              {/* Exam exercise panel toggle */}
              {examExercises.length > 0 && (
                <button
                  onClick={() => {
                    if (showExamPanel) {
                      setShowExamPanel(false);
                    } else {
                      setShowExamPanel(true);
                      setShowWhiteboard(false);
                      setShowMedia(false);
                      setShowExercise(false);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1 text-xs rounded-md transition-all ${
                    showExamPanel 
                      ? 'bg-amber-600/30 text-amber-300 shadow-sm' 
                      : 'text-white/40 hover:text-white/60'
                  }`}
                  title="Exercice d'examen"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342" />
                  </svg>
                  <span className="hidden sm:inline">Examen</span>
                </button>
              )}
            </div>

            <BoutonTableau />

            {/* Chat toggle */}
            <button
              onClick={() => setShowChat(!showChat)}
              className={`relative after:absolute after:-inset-1.5 after:content-[''] w-9 h-9 court:w-7 court:h-7 rounded-full flex items-center justify-center transition-all border ${
                showChat ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-400' : 'bg-white/5 border-white/5 text-white/40 hover:text-white/60'
              }`}
              title="Afficher/masquer le chat"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
              </svg>
              {!showChat && unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center shadow-lg shadow-rose-500/40 animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* End session */}
            <button
              onClick={handleEndSession}
              className="relative after:absolute after:-inset-y-2 after:inset-x-0 after:content-[''] px-2 min-[380px]:px-2.5 py-2 court:py-1 text-xs font-semibold text-red-300 hover:text-red-200 border border-red-500/20 hover:border-red-500/30 rounded-lg transition-all hover:bg-red-500/5"
            >
              Terminer
            </button>
          </div>
        </div>
      </header>

      {/* Coupure du réseau (audit du 07/12/2026) : on dit ce qui se passe, et on garde la main de l'élève. */}
      {reconnexion && !isLoading && (
        <div role="status" className="shrink-0 bg-amber-500/10 border-y border-amber-400/30 px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center gap-3 text-sm">
            <span className="text-lg">{reconnexion === 'echec' ? '📵' : '📶'}</span>
            <div className="flex-1 min-w-0">
              <p className="text-amber-200 font-medium" dir="rtl">
                {reconnexion === 'echec' ? 'ما قدرتش نتصل من جديد' : 'الكونيكسيون تقطعات… كنعاود نتصل'}
              </p>
              <p className="text-amber-200/70 text-xs">
                {reconnexion === 'echec'
                  ? 'Connexion perdue. Vérifie ton réseau puis clique sur « Reconnecter ».'
                  : 'Connexion perdue — reconnexion en cours…'}
                {fileHorsLigneRef.current.length > 0 && ' Ton message partira dès le retour de la connexion.'}
              </p>
            </div>
            {reconnexion === 'echec' && (
              <button
                type="button"
                onClick={reconnecterMaintenant}
                className="shrink-0 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 px-3 py-1.5 text-amber-100 text-xs font-semibold"
              >
                Reconnecter
              </button>
            )}
          </div>
        </div>
      )}

      {/* « Le prof réfléchit » sans fin (audit du 07/12/2026) : la main est rendue, on le dit. */}
      {reponseEnRetard && !reconnexion && (
        <div role="status" className="shrink-0 bg-sky-500/10 border-y border-sky-400/30 px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center gap-3 text-sm">
            <span className="text-lg">⏳</span>
            <div className="flex-1 min-w-0">
              <p className="text-sky-200 font-medium" dir="rtl">الأستاذ طوّل شوية… تقدر تسنى ولا تعاود تسول</p>
              <p className="text-sky-200/70 text-xs">Le professeur met plus de temps que d'habitude : tu peux attendre ou reposer ta question.</p>
            </div>
            <button
              type="button"
              onClick={() => setReponseEnRetard(false)}
              className="text-sky-300/70 hover:text-sky-200 text-xs px-2 py-1"
              aria-label="Fermer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* TTS Error Banner */}
      {ttsErrorMessage && (
        <div className="shrink-0 bg-red-500/10 border-y border-red-500/20 px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="flex-1 min-w-0">
              <p className="text-red-400 text-sm font-medium">Erreur audio TTS</p>
              <p className="text-red-300/70 text-xs truncate">{ttsErrorMessage}</p>
            </div>
            <button
              onClick={() => setTtsErrorMessage(null)}
              className="text-red-400/70 hover:text-red-400 text-xs px-2 py-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main content area */}
      <div
        data-tableau-surface={salleLibre ? '' : undefined}
        className={`flex-1 flex overflow-hidden relative min-h-0 ${salleLibre ? 'bg-[#12241c]' : ''}`}
        {...(salleLibre ? { 'data-lecteur-cours': '' } : {})}
      >
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-[120px]" />
          <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-cyan-600/3 rounded-full blur-[80px]" />
        </div>

        {showChat && (
          <>
            {/* Mobile backdrop */}
            <div
              className={salleLibre ? 'absolute inset-0 bg-black/50 z-[130]' : 'md:hidden fixed inset-0 bg-black/60 z-30'}
              onClick={() => setShowChat(false)}
            />
          <div className={salleLibre
            ? 'absolute inset-y-0 left-0 z-[140] w-[85vw] max-w-[340px] border-r border-white/10 bg-[#0a0a18]/97 backdrop-blur-sm flex flex-col min-w-0 shadow-2xl shadow-black/60'
            : 'fixed md:relative inset-y-0 left-0 z-40 w-[85vw] max-w-[320px] md:w-[280px] shrink-0 border-r border-white/5 bg-[#0a0a18]/95 md:bg-[#0a0a18]/80 backdrop-blur-sm flex flex-col min-w-0'}>
            <ChatHistory messages={conversation} isProcessing={isProcessing} />
            {contextSuggestions.length > 0 && (
              <QuickActions
                actions={contextSuggestions}
                onInject={handleQuickInject}
                onSend={(text) => { setContextSuggestions([]); handleQuickSend(text); }}
                disabled={!connected || isProcessing}
                theme="dark"
                title="💡 Réponses suggérées"
              />
            )}
            {/* Les raccourcis étaient masqués dès qu'un cours scénarisé était
                ouvert : l'élève n'avait plus rien pour relancer le tuteur. Le
                mode libre, lui, les garde en toutes circonstances. */}
            <QuickActions
              actions={isLibre ? LIBRE_QUICK_ACTIONS : COACHING_QUICK_ACTIONS}
              onInject={handleQuickInject}
              onSend={handleQuickSend}
              disabled={!connected || isProcessing}
              theme="dark"
              title={isLibre ? 'Raccourcis' : 'Raccourcis leçon'}
              collapsible
              defaultCollapsed={Boolean(courseDeck)}
            />

            {/* Salle du mode libre (bug 6 de l'audit, 07/12/2026) : la barre du bas reste montée, au-dessus du tiroir ;
                un second micro ici faisait démonter la sienne et raccrochait le mode conversation 📞. */}
            {salleLibre ? <div className="h-14 shrink-0" aria-hidden /> : (
              <VoiceInput
                onTextSend={handleSendText}
                disabled={!connected}
                injectedText={injectedText}
                injectKey={injectKey}
                onStartRecording={interrompreLeProf}
              />
            )}
          </div>
          </>
        )}

        <div
          className="flex-1 min-w-0 flex flex-col relative overflow-hidden"
          style={salleLibre ? {
            ['--colonne-tuteur' as string]: `${colonneTuteur}px`,
            ['--h-carte' as string]: `${carteReponse && hauteurCarte ? hauteurCarte + 6 : 0}px`,
          } : undefined}
        >
          {/* Salle du mode libre (04/12/2026) : les réponses suggérées EN HAUT, sur une seule ligne, au lieu du tiroir de
              discussion (fermé par défaut) ; elles n'occupent de la place que lorsqu'il y en a. Un clic envoie la réponse. */}
          {examEnAttente && (
            <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[75] animate-[fadeSlideIn_0.3s_ease-out]">
              <button onClick={ouvrirExamenEnAttente}
                className="px-4 py-1.5 rounded-full text-sm text-amber-100 bg-[#0f2219]/95 border border-amber-200/50 shadow-lg hover:bg-amber-200/15 transition"
                style={{ fontFamily: "'Patrick Hand', cursive" }}>
                📝 L'exercice du bac s'ouvre après l'explication — l'ouvrir maintenant
              </button>
            </div>
          )}
          {salleLibre && !showChat && contextSuggestions.length > 0 && !carteReponse && (
            <div className="shrink-0 px-2 pt-2 court:pt-1 flex items-center gap-1.5 overflow-x-auto scrollbar-thin animate-[fadeSlideIn_0.3s_ease-out]">
              <span className="shrink-0 text-[11px] text-amber-200/70 pr-1">💡 Réponds :</span>
              {contextSuggestions.map(sug => (
                <button
                  key={sug.id}
                  onClick={() => { setContextSuggestions([]); handleQuickSend(sug.prompt); }}
                  disabled={!connected || isProcessing}
                  title={sug.prompt}
                  className="shrink-0 max-w-[340px] court:max-w-[260px] truncate h-8 court:h-7 px-3 rounded-full text-xs text-white/90 bg-[#13283a]/90 border border-cyan-400/25 hover:bg-cyan-500/15 disabled:opacity-40 transition"
                >
                  {sug.icon} {sug.label}
                </button>
              ))}
            </div>
          )}
          {/* (07/12/2026) La réponse ouverte au tableau : en bas du tableau, à gauche de la colonne du tuteur, au-dessus
              de la barre (micro, saisie). Ce que l'élève choisit ou écrit part au tuteur comme une réponse dite. */}
          {planAffiche && (
            <PlanDuCoursLibre plan={planCours!} />
          )}
          {salleLibre && planMatiere && !exerciceBanque && !(showExamPanel && examExercises.length > 0) && (
            <div className="absolute z-[77] left-2 top-2 bottom-16 court:bottom-12 right-2 md:right-[calc(var(--colonne-tuteur)+8px)] court:right-[var(--colonne-tuteur)] flex">
              <FigureSure nom="plan de la matière" resetKey={planMatiere} onFermer={() => setPlanMatiere(null)}>
              <PlanMatiere
                plan={planMatiere}
                disabled={!connected || isProcessing}
                onChoisir={(deckId, comp, titreCours) => handleSendText(`نبداو : ${comp.label} (${titreCours})`, `${deckId}:${comp.id}`)}
                onFermer={() => setPlanMatiere(null)}
              />
              </FigureSure>
            </div>
          )}
          {salleLibre && carteReponse && !planMatiere && !exerciceBanque && !(showExamPanel && examExercises.length > 0) && (
            <div ref={refCarte} className="absolute z-[76] left-2 bottom-16 court:bottom-12 right-2 md:right-[calc(var(--colonne-tuteur)+8px)] court:right-[var(--colonne-tuteur)] max-h-[48%] flex">
              <FigureSure nom="réponse au tableau" resetKey={carteReponse} onFermer={() => setCarteReponse(null)}>
              <ReponseAuTableau
                carte={carteReponse}
                disabled={!connected || isProcessing}
                onRepondre={(texte) => { setCarteReponse(null); handleSendText(texte); }}
                onFermer={() => setCarteReponse(null)}
              />
              </FigureSure>
            </div>
          )}
          {salleLibre && !exerciceBanque && (
            <ParolesDuTuteur
              texte={parolesDuProf}
              question={dernierEchange?.question ?? ''}
              parVoix={Boolean(dernierEchange?.question) && dernierEchange?.question === derniereTranscription}
              enCours={isProcessing}
              eleveParle={isRecording}
            />
          )}
          {/* Un seul professeur, monté en permanence (il vole au-dessus de la page via un portail) : le monter
              dans chaque vue le détruisait et le recréait à chaque changement, d'où un clignotement. */}
          {/* Un cours refait en mode concentration a son propre professeur 3D (il pointe, pilote les simulations et
              réagit aux réponses) : celui de la page s'efface pendant ce cours, pour qu'il n'y en ait qu'un. */}
          {/* Salle du mode libre (04/12/2026) : le tuteur reste à côté de l'exercice du bac, dans sa colonne. */}
          {/* 06/12/2026 (l'utilisateur : « deux tuteurs superposés ») : l'exercice de la banque ouvert par-dessus la
              séance a son propre professeur (Explication animée) : celui de la séance s'efface pendant ce temps. */}
          {!exerciceBanque && !(showExamPanel && examExercises.length > 0 && !salleLibre) && !(courseDeck && !isLibreConnexion && courseDeck.mode === 'concentration') && (
            <FigureSure nom="professeur 3D" silencieux>
            <AIAvatar isSpeaking={isSpeaking} isProcessing={isProcessing} processingStage={processingStage} isListening={isRecording || isStudentTyping} control={scientificControl} labControl={labControl} emotion={professorEmotion} discret={salleLibre} colonneStricte={salleLibre} />
            </FigureSure>
          )}
          {showExamPanel && examExercises.length > 0 ? (
            <>
              {/* Exam panel - HIGHEST PRIORITY */}
              <div className={`flex-1 min-h-0 flex items-center justify-center p-0 md:p-2 animate-[fadeSlideIn_0.5s_ease-out] ${salleLibre ? 'md:pr-[calc(var(--colonne-tuteur)+8px)] court:pr-[var(--colonne-tuteur)] pb-[calc(4rem+var(--h-carte,0px))] court:pb-[calc(3rem+var(--h-carte,0px))]' : ''} ${sousLePlan}`}>
                <div className="w-full h-full rounded-none border-0 md:rounded-2xl md:border md:border-white/10 bg-gradient-to-br from-purple-900/20 to-blue-900/20 backdrop-blur-md overflow-hidden shadow-2xl shadow-black/40">
                  <FigureSure nom="exercice du bac" resetKey={examExercises} onFermer={() => setShowExamPanel(false)}>
                  <ExamExercisePanel
                    exercises={examExercises}
                    query={examQuery}
                    onClose={() => setShowExamPanel(false)}
                  />
                  </FigureSure>
                </div>
              </div>
            </>
          ) : showExercise && currentExercise ? (
            <>
              {/* Close button */}
              <div className="absolute top-2 left-2 z-20">
                <button
                  onClick={handleCloseExercise}
                  className="flex items-center gap-2 text-white/50 hover:text-white/90 text-xs px-2.5 py-1 rounded-xl bg-black/40 hover:bg-black/60 backdrop-blur-sm border border-white/10 transition-all"
                  title="Fermer l'exercice"
                >
                  <span>✕</span>
                  <span>Fermer l'exercice</span>
                </button>
              </div>

              <div className="flex-1 min-h-0 flex items-center justify-center p-3 animate-[fadeSlideIn_0.5s_ease-out]">
                <div className="w-full max-w-5xl h-full rounded-2xl border border-amber-400/15 bg-[#111827]/95 backdrop-blur-sm overflow-hidden shadow-2xl shadow-black/40 flex flex-col">
                  <div className="px-5 py-4 border-b border-white/5 bg-white/[0.03] flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-400/20">✏️</span>
                        <h2 className="text-lg font-semibold text-white">{currentExercise.title || currentExercise.name || 'Exercice'}</h2>
                      </div>
                      <p className="text-xs text-white/40">
                        {currentExercise.difficulty_level ? `Niveau ${currentExercise.difficulty_level}` : 'Exercice interactif'}
                        {currentExercise.id || currentExercise.exercise_id ? ` · ID ${currentExercise.id || currentExercise.exercise_id}` : ''}
                      </p>
                    </div>
                    <button
                      onClick={handleCloseExercise}
                      className="text-white/40 hover:text-white/90 text-sm px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
                    >
                      Fermer
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-5">
                    {(currentExercise.statement || currentExercise.question || currentExercise.description || currentExercise.content || currentExercise.prompt) && (
                      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                        <h3 className="text-sm font-medium text-amber-200 mb-2">Consigne</h3>
                        <p className="text-sm leading-7 text-white/85 whitespace-pre-wrap">
                          {currentExercise.statement || currentExercise.question || currentExercise.description || currentExercise.content || currentExercise.prompt}
                        </p>
                      </div>
                    )}

                    {Array.isArray(currentExercise.choices) && currentExercise.choices.length > 0 && (
                      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                        <h3 className="text-sm font-medium text-amber-200 mb-3">Choix possibles</h3>
                        <div className="grid gap-3">
                          {currentExercise.choices.map((choice: any, index: number) => {
                            const label = typeof choice === 'string' ? choice : (choice.label || choice.text || choice.content || JSON.stringify(choice));
                            return (
                              <div key={index} className="rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white/85">
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-amber-500/15 text-amber-300 text-xs mr-3">{index + 1}</span>
                                {label}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {(currentExercise.hints || currentExercise.steps || currentExercise.solution) && (
                      <div className="grid gap-4 md:grid-cols-2">
                        {Array.isArray(currentExercise.hints) && currentExercise.hints.length > 0 && (
                          <div className="rounded-2xl border border-cyan-400/15 bg-cyan-400/5 p-4">
                            <h3 className="text-sm font-medium text-cyan-200 mb-2">Indices</h3>
                            <ul className="space-y-2 text-sm text-white/80">
                              {currentExercise.hints.map((hint: any, index: number) => (
                                <li key={index} className="flex gap-2">
                                  <span className="text-cyan-300">•</span>
                                  <span>{typeof hint === 'string' ? hint : (hint.text || hint.content || JSON.stringify(hint))}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {currentExercise.solution && (
                          <div className="rounded-2xl border border-emerald-400/15 bg-emerald-400/5 p-4 md:col-span-1">
                            <h3 className="text-sm font-medium text-emerald-200 mb-2">Correction / réponse</h3>
                            <p className="text-sm leading-7 text-white/80 whitespace-pre-wrap">
                              {typeof currentExercise.solution === 'string'
                                ? currentExercise.solution
                                : (currentExercise.solution.text || currentExercise.solution.content || JSON.stringify(currentExercise.solution))}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : showWhiteboard && (whiteboardData || whiteboardSchemaId || boardContent || liveScript) ? (
            <>
              {/* Close button + Return to exam button (salle du mode libre : le ✕ de la barre du tableau suffit, ce
                  bouton tombait sur les réponses suggérées) */}
              {/* (07/12/2026) salle libre : en bas à gauche, au-dessus de la barre ; en haut, ils couvraient la barre du tableau */}
              <div className={`absolute ${salleLibre ? 'bottom-[4.25rem] left-3' : 'top-2 left-2'} z-20 flex items-center gap-2 ${salleLibre && examExercises.length === 0 ? 'hidden' : ''}`}>
                <button
                  onClick={() => setShowWhiteboard(false)}
                  className="flex items-center gap-2 text-white/50 hover:text-white/90 text-xs px-2.5 py-1 rounded-xl bg-black/40 hover:bg-black/60 backdrop-blur-sm border border-white/10 transition-all"
                  title="Fermer le tableau"
                >
                  <span>✕</span>
                  <span>Fermer le tableau</span>
                </button>
                {examExercises.length > 0 && (
                  <button
                    onClick={() => {
                      setShowWhiteboard(false);
                      setShowExamPanel(true);
                    }}
                    className="flex items-center gap-2 text-amber-300 hover:text-amber-200 text-xs px-2.5 py-1 rounded-xl bg-amber-600/20 hover:bg-amber-600/30 backdrop-blur-sm border border-amber-500/30 transition-all"
                    title="Retour à l'examen"
                  >
                    <span>📝</span>
                    <span>Retour à l'examen</span>
                  </button>
                )}
              </div>

              {/* Whiteboard fills the entire center zone */}
              <div className={`flex-1 min-h-0 flex items-center justify-center p-0 md:p-2 animate-[fadeSlideIn_0.5s_ease-out] ${salleLibre ? 'md:pr-[calc(var(--colonne-tuteur)+8px)] court:pr-[var(--colonne-tuteur)] pb-[calc(4rem+var(--h-carte,0px))] court:pb-[calc(3rem+var(--h-carte,0px))]' : ''} ${sousLePlan}`}>
                <div className="w-full h-full rounded-none border-0 md:rounded-2xl md:border md:border-white/10 overflow-hidden shadow-2xl shadow-black/40">
                  <FigureSure nom="tableau" resetKey={whiteboardData ?? boardContent ?? whiteboardSchemaId} onFermer={handleCloseWhiteboard}>
                  <AIWhiteboard
                    drawCommands={whiteboardData}
                    schemaId={whiteboardSchemaId}
                    boardContent={boardContent}
                    liveScript={liveScript}
                    isVisible={showWhiteboard}
                    onClose={handleCloseWhiteboard}
                    // Coin élève du mode plein écran : question au professeur
                    // (même pipeline que le chat), état « le prof réfléchit »,
                    // et dernière réponse texte pour la bulle de réponse.
                    onStudentMessage={handleQuickSend}
                    busy={isProcessing}
                    voiceEnabled={liveBoardVoice}
                    // Le tableau n'écrit que pendant que la voix parle : sans
                    // ce lien, le script se déroulait entièrement pendant la
                    // synthèse et l'audio arrivait sur un tableau déjà fini.
                    audioActive={isSpeaking}
                    onFocusChange={handleBoardFocusChange}
                    assistantReply={
                      [...conversation].reverse().find(m => m.speaker === 'ai')?.text ?? null
                    }
                    scientificControl={scientificControl}
                    onSimulationUpdate={handleSimulationUpdate}
                    onScriptEnd={() => revealPendingMedia(true)}
                    sansDefilement={salleLibre}
                  />
                  </FigureSure>
                </div>
              </div>
            </>
          ) : showMedia && currentMedia ? (
            <>
              {/* Close button */}
              <div className={`absolute ${salleLibre ? 'bottom-[4.25rem] left-3' : 'top-2 left-2'} z-20 flex items-center`}>
                <button
                  onClick={() => setShowMedia(false)}
                  className="flex items-center gap-2 text-white/50 hover:text-white/90 text-xs px-2.5 py-1 rounded-xl bg-black/40 hover:bg-black/60 backdrop-blur-sm border border-white/10 transition-all"
                  title="Fermer la présentation"
                >
                  <span>✕</span>
                  <span>Fermer</span>
                </button>
                {salleLibre && examExercises.length > 0 && (
                  /* 05/12/2026 : l'aide d'une question d'examen peut ouvrir une scène ; l'examen attend derrière. */
                  <button
                    onClick={() => { setShowMedia(false); setShowExamPanel(true); }}
                    className="ml-2 inline-flex items-center gap-2 text-amber-300 hover:text-amber-200 text-xs px-2.5 py-1 rounded-xl bg-amber-600/20 hover:bg-amber-600/30 backdrop-blur-sm border border-amber-500/30 transition-all"
                    title="Retour à l'examen"
                  >
                    <span>📝</span>
                    <span>Retour à l'examen</span>
                  </button>
                )}
              </div>

              {/* Media fills the entire center zone */}
              <div className={`flex-1 min-h-0 flex items-center justify-center p-2 animate-[fadeSlideIn_0.5s_ease-out] ${salleLibre ? 'md:pr-[calc(var(--colonne-tuteur)+8px)] court:pr-[var(--colonne-tuteur)] pb-[calc(4rem+var(--h-carte,0px))] court:pb-[calc(3rem+var(--h-carte,0px))]' : ''} ${sousLePlan}`}>
                <div className="w-full h-full rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md overflow-hidden shadow-2xl shadow-black/40">
                  <FigureSure nom="figure" resetKey={currentMedia} onFermer={() => setShowMedia(false)}>
                  <SessionMediaDisplay 
                    media={currentMedia} 
                    isVisible={showMedia}
                    onSimulationUpdate={handleSimulationUpdate}
                  />
                  </FigureSure>
                </div>
              </div>
            </>
          ) : courseDeck && !isLibreConnexion ? (
            <div className="flex-1 min-h-0 p-0 md:p-2 animate-[fadeSlideIn_0.4s_ease-out]">
              <div className="h-full w-full overflow-hidden rounded-none border-0 md:rounded-2xl md:border md:border-white/10 shadow-2xl shadow-black/40">
                <FigureSure nom="cours" resetKey={courseDeck.id}>
                <CoursePlayer
                  key={courseDeck.id}
                  deck={courseDeck}
                  progress={courseProgress}
                  language={language}
                  onNarration={handleCourseNarration}
                  onStudentQuestion={handleCourseQuestion}
                  assistantReply={
                    [...conversation].reverse().find(message => message.speaker === 'ai')?.text ?? null
                  }
                  onFocusChange={handleCourseFocusChange}
                  tutorBusy={isProcessing}
                  scientificControl={scientificControl}
                  externalAudioActive={isSpeaking}
                  onSimulationUpdate={handleSimulationUpdate}
                  onComplete={() => { setLessonCompleted(true); expressEmotion('celebrate'); }}
                  mode={courseDeck.mode === 'concentration' ? 'concentration' : 'tableau'}
                  tuteur3D={courseDeck.mode === 'concentration'}
                  onRestart={() => setLessonCompleted(false)}
                  suiteFinDeCours={<ProchaineEtape compact titre="Et maintenant" pasCeCours={courseDeck.stable_id || courseDeck.id} />}
                />
                </FigureSure>
              </div>
            </div>
          ) : (
            salleLibre ? (
              <div className={`flex-1 min-h-0 p-1.5 sm:p-2 court:p-1 pb-[calc(4rem+var(--h-carte,0px))] court:pb-[calc(3rem+var(--h-carte,0px))] md:pr-[calc(var(--colonne-tuteur)+8px)] court:pr-[var(--colonne-tuteur)] flex items-stretch animate-[fadeSlideIn_0.4s_ease-out] ${sousLePlan}`}>
                {dernierEchange ? (
                  /* Bug 7 de l'audit (07/12/2026) : après une réponse sans tableau, ou le tableau fermé, l'accueil
                     « Séance libre » revenait au milieu de la séance. On garde le dernier échange sous les yeux. */
                  <div className="w-full h-full flex flex-col items-center justify-center px-6 court:px-3 gap-3 court:gap-2 min-h-0" style={{ fontFamily: "'Patrick Hand', cursive" }}>
                    {dernierEchange.question && (
                      <div className="max-w-2xl w-full text-right text-emerald-100/70 text-base court:text-sm line-clamp-2" dir="auto">
                        <span className="text-xs text-white/40 mr-2">Ta question</span>{dernierEchange.question}
                      </div>
                    )}
                    {dernierEchange.reponse ? (
                      <div className="max-w-2xl w-full min-h-0 overflow-y-auto scrollbar-thin text-white/90 text-xl sm:text-2xl court:text-lg leading-relaxed whitespace-pre-wrap" dir="auto">
                        {dernierEchange.reponse}
                      </div>
                    ) : null}
                    <div className="flex flex-wrap justify-center gap-2 court:gap-1.5" style={{ fontFamily: 'inherit' }}>
                      {(whiteboardData || boardContent || liveScript) && (
                        <button type="button" onClick={() => setShowWhiteboard(true)}
                          className="px-4 py-2.5 min-h-11 court:min-h-0 court:px-3 court:py-1 rounded-full text-[15px] court:text-xs text-emerald-50 bg-white/5 border border-white/15 hover:bg-white/10 transition">
                          🧑‍🏫 Rouvrir le tableau
                        </button>
                      )}
                      {currentMedia && (
                        <button type="button" onClick={() => setShowMedia(true)}
                          className="px-4 py-2.5 min-h-11 court:min-h-0 court:px-3 court:py-1 rounded-full text-[15px] court:text-xs text-emerald-50 bg-white/5 border border-white/15 hover:bg-white/10 transition">
                          🖼️ Revoir la figure
                        </button>
                      )}
                      <button type="button" onClick={() => setShowChat(true)}
                        className="px-4 py-2.5 min-h-11 court:min-h-0 court:px-3 court:py-1 rounded-full text-[15px] court:text-xs text-emerald-50 bg-white/5 border border-white/15 hover:bg-white/10 transition">
                        💬 Toute la conversation
                      </button>
                    </div>
                    <div className="text-sm text-white/80">
                      {connected ? (isProcessing ? 'Le professeur prépare sa réponse…' : 'Le professeur t’écoute') : 'Connexion…'}
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center px-6 court:px-3 gap-4 court:gap-2" style={{ fontFamily: "'Patrick Hand', cursive" }}>
                    <div className="text-amber-200/90 text-3xl sm:text-4xl court:text-2xl">Séance libre</div>
                    <div className="text-white/75 text-lg sm:text-xl court:text-base max-w-xl">
                      Pose ta question au micro ou par écrit : une idée claire, une figure, puis une question pour vérifier.
                    </div>
                    <div className="flex flex-wrap justify-center gap-2 court:gap-1.5 mt-1" style={{ fontFamily: 'inherit' }}>
                      {suggestionsAccueil.map(s => (
                        <button key={s.label} onClick={() => handleQuickSend(s.prompt)} disabled={!connected || isProcessing}
                          title={s.prompt}
                          className="px-4 py-2.5 min-h-11 court:min-h-0 court:px-3 court:py-1 rounded-full text-[15px] court:text-xs text-emerald-50 bg-white/5 border border-white/15 hover:bg-white/10 disabled:opacity-40 transition inline-flex items-center gap-1.5">
                          {s.source !== 'autre' && (
                            <span className={`text-[11px] court:text-[10px] px-1.5 rounded-full ${
                              s.source === 'suite' ? 'bg-emerald-400/20 text-emerald-200'
                                : s.source === 'rappel' ? 'bg-violet-400/20 text-violet-200'
                                : s.source === 'examen' ? 'bg-rose-400/20 text-rose-200'
                                : s.source === 'exercice' ? 'bg-amber-400/20 text-amber-200'
                                  : 'bg-sky-400/20 text-sky-200'}`}>
                              {s.source === 'suite' ? '▶ Suite' : s.source === 'rappel' ? '🔁 Rappel' : s.source === 'examen' ? 'Examen' : s.source === 'exercice' ? 'Exercice' : 'Cours'}
                            </span>
                          )}
                          {s.label}
                        </button>
                      ))}
                    </div>
                    {seancesPassees.length > 0 && (
                      <div className="flex flex-wrap justify-center items-center gap-1.5 court:gap-1 text-sm court:text-xs" style={{ fontFamily: 'inherit' }}>
                        <span className="text-white/50">Tes dernières séances :</span>
                        {seancesPassees.map(se => (
                          <button key={`${se.jour}-${se.label}`} onClick={() => handleQuickSend(se.prompt)} disabled={!connected || isProcessing}
                            title={se.notions.join('\n')}
                            className="px-2.5 py-1 court:py-0.5 rounded-full text-white/80 bg-white/[0.04] border border-white/10 hover:bg-white/10 disabled:opacity-40 transition">
                            {new Date(se.jour + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} · {se.label}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="text-sm text-white/80">
                      {connected ? (isProcessing ? 'Le professeur prépare sa réponse…' : 'Le professeur t’écoute') : 'Connexion…'}
                    </div>
                  </div>
                )}
              </div>
            ) : (
            <>
              <div className="flex-1 flex flex-col items-center justify-center gap-3">
                {!connected && (
                  <div className="flex items-center gap-2 text-amber-400/60 text-xs animate-pulse">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    Connexion...
                  </div>
                )}
                {connected && !conversation.length && !isProcessing && (
                  <div className="flex items-center gap-2 text-emerald-400/60 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Connecté
                  </div>
                )}
              </div>
            </>
            )
          )}

          {/* Floating AI message preview toast at the TOP (when chat is hidden)
              — placed at top so it never blocks the QuickActions / VoiceInput at the bottom */}
          {!showChat && aiPreview && !salleLibre && (
            <button
              onClick={() => setShowChat(true)}
              className="absolute top-2 left-2 right-2 sm:left-1/2 sm:-translate-x-1/2 sm:max-w-md z-30 text-left px-3 py-2 rounded-2xl bg-[#0c0c1d]/95 backdrop-blur-xl border border-indigo-400/30 shadow-2xl shadow-indigo-500/20 animate-[fadeSlideIn_0.3s_ease-out] flex items-start gap-2"
              title="Ouvrir le chat"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shrink-0 shadow-md">
                <span className="text-white text-[10px] font-bold">IA</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-indigo-300 font-semibold mb-0.5">Nouveau message</p>
                <p className="text-[12px] text-white/80 leading-snug line-clamp-2">{aiPreview.text}</p>
              </div>
              <span className="text-white/40 text-xs shrink-0">→</span>
            </button>
          )}

          {/* Voice input when chat is hidden.
              Pas pendant un cours en mode concentration (20/11/2026) : le lecteur a déjà sa propre zone de réponse
              (« Maintiens pour répondre », bouton 🙋 pour poser une question) ; deux espaces de voix et de messages
              l'un sous l'autre volaient la hauteur du cours. Le chat (bouton 💬 de l'en-tête) garde la saisie. */}
          {(salleLibre || !showChat) && !(courseDeck && !isLibreConnexion && courseDeck.mode === 'concentration') && (
            salleLibre ? (
              /* Salle du mode libre (04/12/2026, « laisser seulement les boutons ») : plus de bande en bas, le tableau
                 prend toute la hauteur ; les boutons flottent au pied de la colonne du tuteur, sous lui, là où le
                 tableau ne met pas d'écriture. */
              /* 05/12/2026 (l'utilisateur) : les boutons à DROITE, en bas, sous le tuteur (dans sa colonne, que le
                 contenu laisse libre) ; au milieu, ils recouvraient la question de l'examen. Le champ de saisie
                 s'ouvre à leur gauche, dans la bande du bas, et « Suite » juste avant lui. */
              <div className={`absolute bottom-1.5 court:bottom-0.5 left-0 right-0 ${showChat ? 'z-[150]' : 'z-[70]'} flex justify-end pointer-events-none pl-2`}>
                <div className="pointer-events-auto min-w-0 max-w-full flex items-center justify-end gap-2">
                  {/* (07/12/2026, l'utilisateur) « J'ai compris » / « Pas compris » à côté du micro, dès que le prof a
                      répondu : avant, ils n'étaient que dans le tiroir de discussion. Les phrases envoyées sont celles que
                      le serveur reconnaît (services/retour_comprehension.py) : réexplication autrement, puis cycles. */}
                  {/* (09/12/2026, l'utilisateur) la barre de lecture de la voix : pause, reprise, retour où il veut ;
                      « Suite » au lieu d'écrire « ok ». */}
                  {lecteur.duree > 0.4 && !(showExamPanel && examExercises.length > 0) && (
                    <div className="shrink min-w-0 h-9 court:h-8 flex items-center gap-2 pl-1 pr-3 rounded-full bg-sky-900/45 border border-sky-300/35 shadow-lg shadow-black/30 backdrop-blur-sm"
                         role="group" aria-label="Lecture de l'explication">
                      <button
                        onClick={() => (lecteur.joue ? lecteurPause() : lecteurJouer(lecteur.pos >= lecteur.duree - 0.3 ? 0 : lecteur.pos))}
                        className="shrink-0 w-7 h-7 court:w-6 court:h-6 rounded-full grid place-items-center text-[#0f2219] bg-sky-200 hover:bg-white transition-colors"
                        title={lecteur.joue ? 'Pause' : 'Écouter'}
                        aria-label={lecteur.joue ? "Mettre l'explication en pause" : "Écouter l'explication"}
                      >
                        {lecteur.joue ? '⏸' : '▶'}
                      </button>
                      <input
                        type="range" min={0} max={Math.max(lecteur.duree, 0.1)} step={0.1} value={Math.min(lecteur.pos, lecteur.duree)}
                        onChange={(e) => lecteurJouer(Number(e.target.value))}
                        className="w-24 sm:w-40 lg:w-56 court:!w-20 min-w-0 accent-sky-300 cursor-pointer"
                        title="Glisse pour réécouter un passage"
                        aria-label="Position dans l'explication"
                      />
                      <span className="shrink-0 text-xs tabular-nums text-sky-100/90 court:hidden">
                        {`${Math.floor(lecteur.pos / 60)}:${String(Math.floor(lecteur.pos % 60)).padStart(2, '0')} / ${Math.floor(lecteur.duree / 60)}:${String(Math.floor(lecteur.duree % 60)).padStart(2, '0')}`}
                      </span>
                    </div>
                  )}
                  {dernierEchange?.reponse && !isProcessing && !(showExamPanel && examExercises.length > 0) && (
                    <div className="shrink-0 flex items-center gap-1.5 animate-[fadeSlideIn_0.3s_ease-out]" role="group" aria-label="As-tu compris ?">
                      <button
                        onClick={() => handleQuickSend('واخا، كمل')}
                        disabled={!connected}
                        className="h-9 court:h-8 px-3 rounded-full text-sm court:text-xs font-semibold text-[#0f2219] bg-amber-300 hover:bg-amber-200 disabled:opacity-40 shadow-lg shadow-black/30 transition-colors"
                        title="Suite : le professeur passe à la partie suivante du cours"
                        aria-label="Suite"
                      >
                        ▶<span className="hidden sm:inline"> Suite</span>
                      </button>
                      <button
                        onClick={() => handleQuickSend("✅ J'ai compris")}
                        disabled={!connected}
                        className="h-9 court:h-8 px-3 rounded-full text-sm court:text-xs font-semibold text-emerald-100 bg-emerald-600/30 border border-emerald-300/40 hover:bg-emerald-500/40 disabled:opacity-40 shadow-lg shadow-black/40 transition"
                        title="J'ai compris : on vérifie d'une question puis on avance"
                        aria-label="J'ai compris"
                      >
                        ✅<span className="hidden sm:inline"> J'ai compris</span>
                      </button>
                      <button
                        onClick={() => handleQuickSend("❓ Je n'ai pas compris")}
                        disabled={!connected}
                        className="h-9 court:h-8 px-3 rounded-full text-sm court:text-xs font-semibold text-amber-100 bg-amber-600/25 border border-amber-300/40 hover:bg-amber-500/35 disabled:opacity-40 shadow-lg shadow-black/40 transition"
                        title="Réexplique : le professeur reprend la même partie, autrement"
                        aria-label="Réexplique"
                      >
                        🔁<span className="hidden sm:inline"> Réexplique</span>
                      </button>
                    </div>
                  )}
                  {suiteTitre && !examEnAttente && !(showExamPanel && examExercises.length > 0) && (
                    <button
                      onClick={() => { const t = suiteTitre; setSuiteTitre(null); handleQuickSend(`Suite : ${t}`); }}
                      disabled={!connected || isProcessing}
                      className="shrink min-w-0 flex items-center gap-2 px-4 py-2 court:py-1.5 rounded-full text-sm court:text-xs font-semibold text-[#0f2219] bg-amber-300 hover:bg-amber-200 disabled:opacity-50 shadow-lg shadow-black/40 transition animate-[fadeSlideIn_0.3s_ease-out]"
                      title={`Partie suivante : ${suiteTitre}`}
                    >
                      <span className="max-w-[12rem] court:max-w-[8rem] truncate">Suite : {suiteTitre}</span>
                      <span aria-hidden>➜</span>
                    </button>
                  )}
                  <div className="min-w-0">
                  <VoiceInput
                    onTextSend={handleSendText}
                    disabled={!connected}
                    injectedText={injectedText}
                    injectKey={injectKey}
                    onStartRecording={interrompreLeProf}
                    transparent
                    compact
                    largeurBoutons="var(--colonne-tuteur)"
                    apres={<>
                      <input ref={photoInputRef} type="file" accept="image/*" className="hidden"
                        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void envoyerPhoto(f); }} />
                      <button onClick={() => photoInputRef.current?.click()} disabled={!connected || isProcessing}
                        className="h-11 w-11 court:h-9 court:w-9 rounded-full text-base text-white hover:text-white bg-black/35 border border-white/15 hover:bg-white/10 disabled:opacity-40 transition flex items-center justify-center"
                        title="Envoyer la photo de ton exercice (cahier ou énoncé)" aria-label="Photo de mon exercice">
                        📷
                      </button>
                      <button onClick={() => setShowChat(v => !v)} className="relative h-11 w-11 court:h-9 court:w-9 rounded-full text-base text-white hover:text-white bg-black/35 border border-white/15 hover:bg-white/10 transition flex items-center justify-center" title="Discussion : ce que le professeur a dit et écrit">
                        💬
                        {!showChat && unreadCount > 0 && (
                          <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        )}
                      </button>
                      <button onClick={basculerPleinEcran} className="h-11 w-11 court:h-9 court:w-9 rounded-full text-base text-white hover:text-white bg-black/35 border border-white/15 hover:bg-white/10 transition flex items-center justify-center" title={salleEnPleinEcran ? 'Quitter le plein écran' : 'Plein écran'}>
                        {salleEnPleinEcran ? '✕' : '⛶'}
                      </button>
                    </>}
                  />
                  </div>
                </div>
              </div>
            ) : (
            <div className={`shrink-0 w-full max-w-3xl mx-auto ${salleLibre ? 'px-2 sm:px-4 pb-1.5 court:pb-0 court:px-2 court:pr-[var(--colonne-tuteur)]' : 'px-3 sm:px-6 pb-3 sm:pb-4'}`}>
              {/* téléphone en paysage : la hauteur va au tableau, les raccourcis restent dans le tiroir de discussion */}
              {/* Salle du mode libre (04/12/2026) : pas de raccourcis, le tableau prend la hauteur et le micro est juste dessous
                  (les exemples cliquables sont sur le tableau d'accueil). */}
              <div className={salleLibre ? 'hidden' : ''}>
              <QuickActions
                actions={isLibre ? LIBRE_QUICK_ACTIONS : COACHING_QUICK_ACTIONS}
                onInject={handleQuickInject}
                onSend={handleQuickSend}
                disabled={!connected || isProcessing}
                theme="dark"
                title={isLibre ? 'Raccourcis' : 'Raccourcis leçon'}
                collapsible
                defaultCollapsed={salleLibre || showWhiteboard || showExercise || showMedia || showExamPanel || Boolean(courseDeck)}
              />
              </div>
              <div className={salleLibre ? 'flex items-center gap-2' : ''}>
                <div className={salleLibre ? 'flex-1 min-w-0' : ''}>
                  <VoiceInput
                    onTextSend={handleSendText}
                    disabled={!connected}
                    injectedText={injectedText}
                    injectKey={injectKey}
                    onStartRecording={interrompreLeProf}
                    transparent={salleLibre}
                  />
                </div>
                {/* Salle du mode libre : la discussion (tiroir) et le plein écran, à côté du micro — en haut, ils
                    tombaient sur la barre d'outils du tableau. */}
                {salleLibre && (
                  <div className="shrink-0 flex items-center gap-1.5">
                  <button
                    onClick={() => setShowChat(v => !v)}
                    className="relative h-8 px-3 rounded-full text-xs text-white/80 hover:text-white bg-[#0d1b2a]/90 border border-white/15 hover:bg-white/10 transition"
                    title="Ce que le professeur a dit et écrit"
                  >
                    💬<span className="hidden sm:inline"> Discussion</span>
                    {!showChat && unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={basculerPleinEcran}
                    className="h-8 px-3 rounded-full text-xs text-white/80 hover:text-white bg-[#0d1b2a]/90 border border-white/15 hover:bg-white/10 transition"
                    title={salleEnPleinEcran ? 'Quitter le plein écran' : 'Plein écran'}
                  >
                    {salleEnPleinEcran ? '✕' : '⛶'}<span className="hidden sm:inline">{salleEnPleinEcran ? ' Quitter' : ' Plein écran'}</span>
                  </button>
                  </div>
                )}
              </div>
            </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
