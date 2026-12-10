import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '../stores/authStore';

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ──────────────────────────────────────────────────────────────
// Auto-refresh on 401 token_expired, then retry the original
// request ONCE. Multiple concurrent 401s share a single refresh.
// ──────────────────────────────────────────────────────────────
type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<string> | null = null;

async function performRefresh(): Promise<string> {
  const refreshToken = localStorage.getItem('refresh_token');
  if (!refreshToken) throw new Error('no_refresh_token');

  // Use a bare axios instance to avoid recursive interceptor loops
  const res = await axios.post('/api/v1/auth/refresh', { refresh_token: refreshToken });
  const { access_token, refresh_token: newRefresh } = res.data;

  if (!access_token) throw new Error('refresh_failed');
  localStorage.setItem('token', access_token);
  if (newRefresh) localStorage.setItem('refresh_token', newRefresh);
  // Le store gardait l'ancien jeton : la session WebSocket repartait ensuite
  // avec un jeton perime et le backend la fermait comme « expiree ».
  useAuthStore.getState().setTokens(access_token, newRefresh ?? null);
  return access_token;
}

/** Un seul rafraichissement en vol, partage par tous les appelants. */
export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

/** Secondes restantes avant expiration d'un JWT (0 si illisible ou expire). */
function secondsBeforeExpiry(token: string): number {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (!payload?.exp) return Number.POSITIVE_INFINITY;
    return payload.exp - Math.floor(Date.now() / 1000);
  } catch {
    return Number.POSITIVE_INFINITY;
  }
}

/**
 * Jeton d'acces garanti valide encore `marginSeconds`.
 *
 * Le WebSocket ne peut pas rejouer une requete apres un 401 : il porte son
 * jeton dans l'URL. Il doit donc partir avec un jeton frais, sinon le backend
 * ferme la session avec le code 4001 et l'eleve est renvoye vers /login.
 */
export async function getFreshAccessToken(marginSeconds = 120): Promise<string> {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('no_token');
  if (secondsBeforeExpiry(token) > marginSeconds) return token;
  if (!localStorage.getItem('refresh_token')) return token;
  return refreshAccessToken();
}

/**
 * `fetch` pour l'élève connecté, avec un jeton valide (10 décembre 2026).
 *
 * Le lecteur de cours, les exercices et la voix appelaient `fetch` avec le jeton lu tel quel : au bout d'une heure il
 * était périmé, et les réponses, le suivi des acquis et la voix échouaient en silence jusqu'au rechargement de la page.
 * Ici le jeton est renouvelé avant l'appel s'il arrive à sa fin, et un refus 401 est rejoué une fois avec un jeton neuf.
 *
 * Sans compte (pages publiques qui partagent le lecteur), l'appel part tel quel : jamais de renvoi vers la connexion.
 */
export async function fetchEleve(url: string, init: RequestInit = {}): Promise<Response> {
  const appeler = (jeton: string) => {
    const entetes = new Headers(init.headers);
    if (jeton) entetes.set('Authorization', `Bearer ${jeton}`);
    return fetch(url, { ...init, headers: entetes });
  };
  let jeton = '';
  let renouvelable = false;
  try {
    jeton = localStorage.getItem('token') || '';
    renouvelable = Boolean(localStorage.getItem('refresh_token'));
  } catch { /* stockage fermé : appel sans compte */ }
  if (!jeton) return appeler('');
  try { jeton = await getFreshAccessToken(); } catch { /* on tente avec le jeton qu'on a */ }
  const reponse = await appeler(jeton);
  if (reponse.status !== 401 || !renouvelable) return reponse;
  try {
    return await appeler(await refreshAccessToken());
  } catch {
    return reponse;
  }
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError<any>) => {
    const original = error.config as RetriableConfig | undefined;
    const status = error.response?.status;
    const detail = (error.response?.data as any)?.detail;

    const isExpired =
      status === 401 &&
      typeof detail === 'string' &&
      (detail === 'token_expired' || detail.toLowerCase().includes('expired'));

    if (!isExpired || !original || original._retry) {
      // Refresh itself failed → wipe session and force re-login
      if (status === 401 && detail === 'refresh_token_invalid') {
        useAuthStore.getState().logout();
        if (window.location.pathname !== '/login') {
          window.location.assign('/login');
        }
      }
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      const newToken = await refreshAccessToken();
      original.headers = original.headers ?? {};
      (original.headers as any).Authorization = `Bearer ${newToken}`;
      return api.request(original);
    } catch (refreshErr) {
      // Refresh failed → session dead
      useAuthStore.getState().logout();
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
      return Promise.reject(refreshErr);
    }
  }
);

// Auth

export const loginStudent = (data: { email: string; password: string }) =>
  api.post('/auth/login', data);

export const getMe = () => api.get('/auth/me');
export const getLearningContext = () => api.get('/auth/learning-context');

// Content
export const getSubjects = () => api.get('/content/subjects');
export const getChapters = (subjectId: string) =>
  api.get(`/content/subjects/${subjectId}/chapters`);
export const getLessons = (chapterId: string) =>
  api.get(`/content/chapters/${chapterId}/lessons`);
export const getExercises = (lessonId: string) =>
  api.get(`/content/lessons/${lessonId}/exercises`);

// Published course player
export const getCourseDeck = (lessonId: string) =>
  api.get(`/course-player/lessons/${lessonId}`);
export interface CourseCatalogCourse {
  stable_id: string;
  deck_id: string;
  title: string;
  summary: string;
  cover_image?: string;
  cover_alt: string;
  essential_topics: string[];
  chapter_id: string;
  chapter_title: string;
  lesson_id: string;
  lesson_title: string;
  activity_count: number;
  slide_count: number;
  estimated_minutes: number;
  progress_status: 'not_started' | 'in_progress' | 'completed';
  progress_percent: number;
  tutor_request: string;
}
export interface CourseCatalogSubject {
  id: string;
  name_fr: string;
  name_ar?: string;
  icon?: string | null;
  color?: string | null;
  catalog_key: string;
  course_count: number;
  courses: CourseCatalogCourse[];
}
export interface CourseCatalog {
  subjects: CourseCatalogSubject[];
  total_courses: number;
}
export const getCourseCatalog = () =>
  api.get<CourseCatalog>('/course-player/catalog');
/** Statut d'une compétence (suivi des acquis). */
export type StatutCompetence = 'acquis' | 'partiel' | 'non_acquis' | 'non_evalue';
/** Ce que l'élève a fait d'un cours : lectures, temps, diapositives vues et compétences (GET /course-player/tableau-de-bord). */
export interface TableauCours {
  stats: {
    ouvertures: number;
    terminaisons: number;
    minutes: number;
    premiere: string | null;
    derniere: string | null;
    jours: { jour: string; minutes: number }[];
  } | null;
  competences: {
    total: number;
    acquis: number;
    partiel: number;
    non_acquis: number;
    non_evalue: number;
    liste: { id: string; label: string; statut: StatutCompetence; score: number | null; reprendre_avec: string[] }[];
  };
  diapos: number;
  vu_pourcent: number;
}
export const getTableauDeBord = () =>
  api.get<{ cours: Record<string, TableauCours> }>('/course-player/tableau-de-bord');
/** Une question proposée à l'accueil du mode libre, tirée des lacunes de l'élève (GET /course-player/accueil-libre). */
export interface SuggestionAccueil {
  source: 'suite' | 'rappel' | 'examen' | 'exercice' | 'cours' | 'autre';
  label: string;
  prompt: string;
}
/** Une séance libre passée, gardée dans la mémoire de l'élève (08/12/2026) : un clic y revient. */
export interface SeanceLibrePassee { jour: string; label: string; notions: string[]; prompt: string }
export const getAccueilLibre = () =>
  api.get<{ suggestions: SuggestionAccueil[]; seances?: SeanceLibrePassee[] }>('/course-player/accueil-libre');
export interface CourseIntentResolution {
  matched: boolean;
  reason: string;
  chapter_id?: string;
  lesson_id?: string;
  lesson_title?: string;
  chapter_title?: string;
  subject_name?: string;
  deck_id?: string;
  deck_title?: string;
  requested_course?: string;
}
export const resolveCourseIntent = (text: string) =>
  api.post<CourseIntentResolution>('/course-player/resolve', { text });
export const saveCourseProgress = (data: {
  deck_id: string;
  lesson_id: string;
  activity_id?: string;
  slide_id?: string;
  audio_position_ms?: number;
  slide_state?: Record<string, unknown>;
  completed_slide_ids?: string[];
  status?: 'not_started' | 'in_progress' | 'completed';
}) => api.post('/course-player/progress', data);
export const saveSlideAttempt = (data: {
  deck_id: string;
  lesson_id: string;
  slide_id: string;
  answer?: unknown;
  outcome?: 'answered' | 'skipped_timeout' | 'skipped_manual' | 'interrupted';
  response_time_ms?: number;
  confidence?: number;
}) => api.post('/course-player/attempts', data);

// Sessions
export const startSession = (lessonId: string, isReview = false) =>
  api.post('/sessions/start', { lesson_id: lessonId, is_review: isReview });
export const endSession = (sessionId: string) =>
  api.post('/sessions/end', { session_id: sessionId });

// Coaching Mode
export const startDiagnostic = (subjectId: string, variationSeed?: string) =>
  api.post('/coaching/start-diagnostic', { subject_id: subjectId, variation_seed: variationSeed });
export const startDiagnosticSession = (subjectId: string, numQuestions: number = 10) =>
  api.post('/coaching/start-diagnostic-session', { subject_id: subjectId, num_questions: numQuestions });
export const nextDiagnosticQuestion = (sessionId: string) =>
  api.post('/coaching/next-diagnostic-question', { session_id: sessionId });
export const submitDiagnostic = (subjectId: string, questions: any[], answers: Record<string, string>) =>
  api.post('/coaching/submit-diagnostic', { subject_id: subjectId, questions, answers });
export const generatePlan = (diagnosticScores: Record<string, number>) =>
  api.post('/coaching/generate-plan', { diagnostic_scores: diagnosticScores });
export const getStudyPlan = () => api.get('/coaching/plan');

// Réveil anticipé de la voix du prof (GPU Kaggle, ~2 min 20 à froid) : lancé
// dès que l'élève est sur le site, pour que la voix soit prête quand il ouvre
// une séance. Au plus une fois toutes les 2 min ; un échec est sans effet.
let dernierReveilVoix = 0;
export const reveillerVoix = () => {
  const maintenant = Date.now();
  // le délai tient aussi quand la page est rechargée (sinon : un réveil à chaque page ouverte)
  try { dernierReveilVoix = Math.max(dernierReveilVoix, Number(sessionStorage.getItem('reveilVoix') || 0)); } catch { /* stockage refusé */ }
  if (maintenant - dernierReveilVoix < 120_000 || !localStorage.getItem('token')) return;
  dernierReveilVoix = maintenant;
  try { sessionStorage.setItem('reveilVoix', String(maintenant)); } catch { /* stockage refusé */ }
  api.post('/tts-kaggle/reveil').catch(() => undefined);
};
export const getTodaySchedule = () => api.get('/coaching/today');
export const getAllSessions = () => api.get('/coaching/all-sessions');
export const regeneratePlan = () => api.post('/coaching/regenerate-plan');
export const completeSession = (sessionId: string) =>
  api.post('/coaching/complete-session', { session_id: sessionId });
export const getProgress = () => api.get('/coaching/progress');
export const getExamCountdown = () => api.get('/coaching/exam-countdown');

// BAC Diagnostic (public — no auth required)
export const getBacDiagnosticQuestions = () => api.get('/coaching/bac-diagnostic/questions');
export const submitBacDiagnostic = (sessionId: string, answers: Record<string, string>) =>
  api.post('/coaching/bac-diagnostic/submit', { session_id: sessionId, answers });

// Lesson Progress (Session Memory)
export const getLessonProgress = (lessonId: string) =>
  api.get(`/coaching/lesson-progress/${lessonId}`);
export const getAllLessonProgress = () => api.get('/coaching/all-lesson-progress');
export const markObjectiveCompleted = (lessonId: string, objectiveIndex: number, objectiveText: string, keyPoints?: string[]) =>
  api.post('/coaching/mark-objective', { lesson_id: lessonId, objective_index: objectiveIndex, objective_text: objectiveText, key_points: keyPoints });
export const saveSessionSummary = (lessonId: string, summary: string) =>
  api.post('/coaching/save-session-summary', { lesson_id: lessonId, summary });

// Libre Mode
export const startLibreSession = (title?: string) =>
  api.post('/libre/start', { title });
export const endLibreSession = (conversationId: string, totalMessages?: number) =>
  api.post(`/libre/end/${conversationId}`, totalMessages === undefined ? {} : { total_messages: totalMessages });
/**
 * Même fin de séance, mais qui part encore quand l'onglet se ferme (audit du 07/12/2026) : `keepalive` laisse la
 * requête finir après la page, ce qu'axios ne sait pas faire.
 */
export const endLibreSessionKeepalive = (conversationId: string, totalMessages?: number) => {
  const token = localStorage.getItem('token');
  try {
    void fetch(`/api/v1/libre/end/${conversationId}`, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(totalMessages === undefined ? {} : { total_messages: totalMessages }),
    }).catch(() => {});
  } catch { /* la page se ferme : rien à faire de plus */ }
};

// Exam Mode
export const listExams = (subject?: string, year?: number) =>
  api.get('/exam/list', { params: { subject, year } });
export const getExamStats = () => api.get('/exam/stats');
export const listExtractedExams = (subject?: string, year?: number) =>
  api.get('/exam/extracted/list', { params: { subject, year } });
export const getExamDetail = (examId: string) =>
  api.get(`/exam/detail/${examId}`);
export const getExamQuestion = (examId: string, questionIndex: number) =>
  api.get(`/exam/question/${examId}/${questionIndex}`);
export const evaluateExamAnswer = (
  examId: string,
  questionIndex: number,
  studentAnswer: string,
  studentImage?: string | null,
  attemptId?: string | null,
) =>
  api.post('/exam/evaluate', {
    exam_id: examId,
    question_index: questionIndex,
    student_answer: studentAnswer,
    ...(studentImage ? { student_image: studentImage } : {}),
    ...(attemptId ? { attempt_id: attemptId } : {}),
  });
export const extractTextFromImage = (imageBase64: string, questionContent?: string, subject?: string) =>
  api.post('/exam/extract-text', { image_base64: imageBase64, question_content: questionContent || '', subject: subject || '' });
export const submitExam = (
  examId: string,
  answers: Record<string, string>,
  mode: string,
  durationSeconds: number,
  attemptId?: string | null,
) =>
  api.post('/exam/submit', {
    exam_id: examId,
    answers,
    mode,
    duration_seconds: durationSeconds,
    ...(attemptId ? { attempt_id: attemptId } : {}),
  });
export const startExam = (examId: string, mode: 'practice' | 'real') =>
  api.post('/exam/start', { exam_id: examId, mode });
export const saveExamProgress = (
  attemptId: string,
  data: { answers?: Record<string, string>; current_question_index?: number; duration_seconds?: number },
) => api.post('/exam/save-progress', { attempt_id: attemptId, ...data });
export const getExamHistory = (limit = 20) =>
  api.get('/exam/history', { params: { limit } });
export const getMyExamStats = () => api.get('/exam/my-stats');

// Admin Dashboard
const adminApi = axios.create({
  baseURL: '/api/v1/admin',
  headers: { 'Content-Type': 'application/json' },
});

adminApi.interceptors.request.use((config) => {
  const adminToken = localStorage.getItem('admin_token');
  if (adminToken) {
    config.headers.Authorization = `Bearer ${adminToken}`;
  }
  return config;
});

// On 401, clear the admin token and notify the app to redirect to login
adminApi.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token');
      // Notify the AdminDashboard component to switch back to login screen
      window.dispatchEvent(new Event('admin:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export const adminLogin = (password: string) =>
  api.post('/admin/login', { password });
export const getAdminDashboard = () => adminApi.get('/dashboard');
export const getAdminUsers = () => adminApi.get('/users');
export const createAdminUser = (data: { email: string; password: string; full_name: string; username: string; promo_code?: string; is_admin?: boolean }) =>
  adminApi.post('/users', data);
export const updateAdminUser = (userId: string, data: Record<string, any>) =>
  adminApi.put(`/users/${userId}`, data);
export const deleteAdminUser = (userId: string) =>
  adminApi.delete(`/users/${userId}`);
export const bulkUserAction = (userIds: string[], action: 'delete' | 'activate' | 'deactivate') =>
  adminApi.post('/users/bulk-action', { user_ids: userIds, action });
export const resetUserPassword = (userId: string, newPassword: string) =>
  adminApi.post(`/users/${userId}/reset-password`, { new_password: newPassword });
export const getOnlineUsers = () => adminApi.get('/online');
export const getUsageSummary = (days?: number) =>
  adminApi.get('/usage/summary', { params: { days } });
export const getUsageByUser = (days?: number) =>
  adminApi.get('/usage/by-user', { params: { days } });
export const getRecentRequests = (limit?: number) =>
  adminApi.get('/usage/recent', { params: { limit } });
export const listPromoCodes = () => adminApi.get('/promo-codes');
export const createPromoCode = (data: { code: string; label?: string; is_active?: boolean }) =>
  adminApi.post('/promo-codes', data);
export const updatePromoCode = (id: string, data: { label?: string; is_active?: boolean }) =>
  adminApi.patch(`/promo-codes/${id}`, data);
export const deletePromoCode = (id: string) =>
  adminApi.delete(`/promo-codes/${id}`);

// ─── Versioned course editor ────────────────────────────────────────
export const listAdminCourses = () => adminApi.get('/courses');
export const getAdminCourseOptions = () => adminApi.get('/courses/options');
export const getAdminCourse = (courseRef: string) =>
  adminApi.get(`/courses/${encodeURIComponent(courseRef)}`);
export const createAdminCourse = (data: {
  lesson_id: string;
  stable_id: string;
  title: string;
  language?: string;
  estimated_minutes?: number;
}) => adminApi.post('/courses', data);
export const saveAdminCourse = (courseId: string, data: Record<string, unknown>) =>
  adminApi.put(`/courses/${courseId}`, data);
export const duplicateAdminCourse = (courseRef: string, lessonId?: string) =>
  adminApi.post(`/courses/${encodeURIComponent(courseRef)}/duplicate`, { lesson_id: lessonId || null });
export const publishAdminCourse = (courseId: string) =>
  adminApi.post(`/courses/${courseId}/publish`);
export const archiveAdminCourse = (courseId: string) =>
  adminApi.post(`/courses/${courseId}/archive`);
export const deleteAdminCourse = (courseId: string) =>
  adminApi.delete(`/courses/${courseId}`);
export const updateAdminCourseAudio = (audioId: string, status: string) =>
  adminApi.patch(`/courses/audio/${audioId}`, { status });
export const uploadAdminCourseMedia = (file: File) => {
  const form = new FormData();
  form.append('file', file);
  return adminApi.post('/courses/media', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

// ─── Unified visual library ───────────────────────────────────────
export type AdminVisualKind = 'schema' | 'preset' | 'scientific' | 'image' | 'video' | 'simulation';
export type AdminVisualStatus = 'draft' | 'validated' | 'published' | 'archived';

export interface AdminVisualLibraryItem {
  id: string;
  resource_id?: string;
  catalog_id?: string;
  kind: AdminVisualKind | string;
  title: string;
  description: string;
  subject: string;
  subject_key: string;
  chapter: string;
  lesson: string;
  lesson_id: string;
  section_title?: string;
  concepts: string[];
  source: 'core' | 'filesystem' | 'database' | 'admin' | 'admin_llm' | string;
  status: AdminVisualStatus;
  editable: boolean;
  deletable: boolean;
  file_path?: string | null;
  external_url?: string | null;
  trigger_text?: string | null;
  phase?: string;
  difficulty_tier?: string;
  version?: number;
  variants?: string[];
  quality?: { score: number; issues: string[]; acceptable: boolean } | null;
  preview: {
    kind: string;
    schema_id?: string;
    url?: string;
    poster_url?: string;
    inline_html?: boolean;
    available?: boolean;
    reason?: string;
    scientific?: Record<string, unknown>;
  };
}

export interface AdminVisualLesson {
  id: string;
  title: string;
  chapter_id: string;
  chapter_title: string;
  subject_id: string;
  subject_name: string;
}

export interface AdminVisualLibraryResponse {
  items: AdminVisualLibraryItem[];
  lessons: AdminVisualLesson[];
  stats: { total: number; editable: number; by_kind: Record<string, number> };
  database_available: boolean;
  database_error?: string | null;
}

export interface AdminVisualItemPayload {
  lesson_id: string;
  kind: 'image' | 'video' | 'simulation' | 'scientific';
  title: string;
  description?: string;
  section_title?: string;
  file_path?: string | null;
  external_url?: string | null;
  trigger_text?: string | null;
  phase?: string;
  difficulty_tier?: string;
  concepts?: string[];
  status?: AdminVisualStatus;
  scientific?: Record<string, unknown>;
  source?: string;
}

export const getAdminVisualLibrary = () =>
  adminApi.get<AdminVisualLibraryResponse>('/visual-library');
export const getAdminVisualPreviewContent = (resourceId: string) =>
  adminApi.get<{ html: string; mime_type: string; title: string }>(
    `/visual-library/items/${encodeURIComponent(resourceId)}/preview-content`,
  );
export const createAdminVisualItem = (data: AdminVisualItemPayload) =>
  adminApi.post<{ item: AdminVisualLibraryItem }>('/visual-library/items', data);
export const updateAdminVisualItem = (resourceId: string, data: Partial<AdminVisualItemPayload>) =>
  adminApi.put<{ item: AdminVisualLibraryItem }>(`/visual-library/items/${resourceId}`, data);
export const deleteAdminVisualItem = (resourceId: string) =>
  adminApi.delete<{ ok: boolean; file_retained: boolean }>(`/visual-library/items/${resourceId}`);
export const generateAdminVisual = (data: {
  prompt: string;
  subject?: string;
  lesson_id?: string;
  title?: string;
  engine?: 'auto' | 'roughsvg' | 'jsxgraph' | 'cytoscape' | 'matter' | 'three';
  mode?: 'create' | 'edit';
  current_spec?: Record<string, unknown>;
}) => adminApi.post<{
  title: string;
  description: string;
  scientific: Record<string, unknown>;
  quality: { score: number; issues: string[]; acceptable: boolean };
  existing_match?: { kind: 'schema'; id: string; title: string; score: number } | null;
}>('/visual-library/generate', data);
export const uploadAdminVisualMedia = (file: File, kind: 'image' | 'video', lessonId: string) => {
  const form = new FormData();
  form.append('file', file);
  return adminApi.post<{ file_path: string; storage_path: string }>('/visual-library/upload', form, {
    params: { lesson_id: lessonId, kind },
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

// ─── Registration requests (pre-inscriptions) ──────────────────────
export interface RegistrationRequestPayload {
  nom: string;
  prenom: string;
  phone: string;
  ville: string;
  email?: string;
  niveau?: string;
  promo_code?: string;
  message?: string;
  parent_phone?: string;
}

export const submitRegistrationRequest = (data: RegistrationRequestPayload) =>
  api.post('/registration-requests', data);

// ─── Avis des profs sur les cours du lien libre (10 novembre 2026) ──────
export interface AvisProf {
  visiteur: string; deck_id: string; slide_id: string; slide_titre: string; position: number;
  vote: 'bon' | 'mauvais' | null; commentaire: string; relecteur: string; date: string;
  statut: 'a_faire' | 'corrige' | 'ignore';
}
export const listAvisProfs = () => adminApi.get<{ avis: AvisProf[] }>('/avis-profs');
export const setStatutAvisProf = (a: Pick<AvisProf, 'visiteur' | 'deck_id' | 'slide_id'>, statut: AvisProf['statut']) =>
  adminApi.post('/avis-profs/statut', { visiteur: a.visiteur, deck_id: a.deck_id, slide_id: a.slide_id, statut });

// ─── Tronc Commun : fiches des élèves du lien libre et leur suivi (22 novembre 2026) ──────
export interface QuestionExamenTC { partie?: string; note?: number; sur?: number; verdict?: string; pertes?: string[]; enonce?: string; reponse?: string; date?: string }
export interface EleveTroncCommun {
  id: string; nom: string; classe: string; pere: string; telephone: string; date: string; derniere: string;
  /** compte de test (classe sans numéro, nom « test »), doublon d'une autre fiche, et la classe telle que l'élève l'a écrite */
  test?: boolean; doublon_de?: string | null; classe_ecrite?: string;
  temps: Record<string, number>;
  progression: Record<string, { vues: number; total: number }>;
  reponses_cours: { total: number; justes: number; fausses: number };
  examen_en_cours: { note: number; sur: number; faites: number; questions: Record<string, QuestionExamenTC>; debut?: string | null; tentative?: number };
  examens: { note: number; sur: number; date: string; debut?: string | null; questions: Record<string, QuestionExamenTC> }[];
  lacunes: string[];
}
export const listTroncCommun = () => adminApi.get<{ eleves: EleveTroncCommun[] }>('/tronc-commun');

// ─── Mode classe : les séances gardées, avec les photos des feuilles (24 novembre 2026) ──────
export interface ParticipantClasse { id: string; nom: string; prenom: string; classe: string; telephone: string }
export interface ReponseClasse { id: string; numero: number; question: string; eleve: string; texte: string; note: number | null; sur: number;
  verdict: string; pertes: string[]; bien: string[]; retour: string; photo: boolean; heure: number; ordre: number; lu?: string }
export interface SeanceClasse { uid: string; code: string; sujet: string; debut: string; fin: string | null; maj: string; posees: string[];
  participants: ParticipantClasse[]; reponses: ReponseClasse[] }
export const listClasses = () => adminApi.get<{ seances: SeanceClasse[] }>('/classes');
/** la photo d'une feuille (l'admin envoie son jeton : on la lit en blob) */
export const photoClasse = (uid: string, rid: string) => adminApi.get<Blob>(`/classes/${uid}/photo/${rid}`, { responseType: 'blob' });

// ─── 2ᵉ Bac PC : fiches des élèves du lien libre /2bacpcf et leur suivi (23 novembre 2026) ──────
export interface Examen2BacPCF { nom: string; note: number; sur_fait: number; sur: number; faites: number; fini: boolean; tentative?: number;
  debut?: string | null; date?: string | null; questions: Record<string, QuestionExamenTC> }
export interface Eleve2BacPCF {
  id: string; nom: string; classe: string; pere: string; telephone: string; date: string; derniere: string;
  test?: boolean; doublon_de?: string | null; classe_ecrite?: string;
  temps: Record<string, number>;
  progression: Record<string, { vues: number; total: number }>;
  reponses_cours: { total: number; justes: number; fausses: number };
  /** `examen_physique`, `examen_chimie` */
  examens: Record<string, Examen2BacPCF>;
  lacunes: string[];
}
export const list2BacPCF = () => adminApi.get<{ eleves: Eleve2BacPCF[] }>('/2bacpcf');
/** Tronc Commun physique-chimie : les élèves du lien libre /TCF (25 novembre 2026), même forme que /2bacpcf */
export const listTCF = () => adminApi.get<{ eleves: Eleve2BacPCF[] }>('/tcf');

/** Mémoire longue (11 novembre 2026) : rétention aux rappels espacés, par cours, compétence et élève. */
export interface TauxRetention { n: number; reussis: number; taux: number | null }
export interface Retention {
  par_cours: { cours_id: string; titre: string; matiere: string; rappels: TauxRetention; j7: TauxRetention; j30: TauxRetention }[];
  par_competence: { cle: string; cours_id: string; competence_id: string; label: string; rappels: TauxRetention; j7: TauxRetention; j30: TauxRetention }[];
  par_eleve: { eleve: string; public: boolean; competences_suivies: number; dus: number; rappels: TauxRetention; j7: TauxRetention; j30: TauxRetention;
    seances: number; duree_moyenne_min: number | null; cahiers: number; saturations: Record<string, number>; notifications: Record<string, number>; dernier_evenement: string }[];
  definition: string;
}
export const getRetention = () => adminApi.get<Retention>('/retention');

export const listRegistrationRequests = (status?: string) =>
  adminApi.get('/registration-requests', { params: status ? { status } : {} });

export const updateRegistrationRequest = (
  id: string,
  data: { status?: string; admin_notes?: string; parent_phone?: string }
) => adminApi.patch(`/registration-requests/${id}`, data);

// ─── Messages aux parents (bilan du dimanche, alerte d'absence) ─────
export interface SemaineEleve {
  du: string; au: string; jours: number; minutes: number;
  nouveaux: string[]; nouveaux_total: number; a_revoir: string[];
  dernier_jour: string | null; absence_jours: number | null; a_commence: boolean; alerte: boolean;
}
export type TypeMessageParent = 'bilan' | 'absence';
export type LangueMessage = 'fr' | 'ar';
export interface EleveParent {
  student_id: string; request_id: string | null; origine: 'demande' | 'manuel'; prenom: string; nom: string;
  phone: string; parent_phone: string; ancien: boolean;
  semaine: SemaineEleve;
  envois: Partial<Record<TypeMessageParent, string>>;
  messages: Record<TypeMessageParent, Record<LangueMessage, string>>;
}
export interface BilansParents { eleves: EleveParent[]; seuil_absence: number; sans_parent: number; a_alerter: number; anciens: number; debut_annee: string }
export const getBilansParents = () => adminApi.get<BilansParents>('/parents/bilans');
export const noterEnvoiParent = (studentId: string, type: TypeMessageParent) =>
  adminApi.post('/parents/envois', { student_id: studentId, type });
export const enregistrerNumeroParent = (studentId: string, numero: string) =>
  adminApi.put('/parents/numero', { student_id: studentId, parent_phone: numero });

/** Le paiement noté après l'appel ; montant 0 + moyen « offert » = accès offert. */
export const recordRegistrationPayment = (id: string, data: { amount: number; method: string }) =>
  adminApi.post(`/registration-requests/${id}/payment`, data);

export const deleteRegistrationRequest = (id: string) =>
  adminApi.delete(`/registration-requests/${id}`);

export const activateRegistration = (
  id: string,
  data: { password: string; account_type: 'test' | 'permanent'; username?: string; promo_code?: string }
) => adminApi.post(`/registration-requests/${id}/activate`, data);

// ─── Mock Exam (Examens Blancs) ───────────────────────────────────────
const mockExamAdminApi = axios.create({
  baseURL: '/api/v1/mock-exam',
  headers: { 'Content-Type': 'application/json' },
});
mockExamAdminApi.interceptors.request.use((config) => {
  const adminToken = localStorage.getItem('admin_token');
  if (adminToken) {
    config.headers.Authorization = `Bearer ${adminToken}`;
  }
  return config;
});

export const generateMockExam = (data: { subject?: string; target_domains?: string[] }) =>
  mockExamAdminApi.post('/generate', data);

export async function openMockExamPrintable(subject: string, examId: string, variant: 'sujet' | 'corrige') {
  const preview = window.open('', '_blank');
  if (!preview) return;
  preview.opener = null;
  try {
    const { data } = await mockExamAdminApi.get<string>(
      `/${encodeURIComponent(subject)}/${encodeURIComponent(examId)}/printable`,
      { params: { type: variant, autoprint: 1 }, responseType: 'text' },
    );
    // Keep root-relative image URLs working from a blob document.
    const html = data.replace('<head>', `<head><base href="${window.location.origin}/">`);
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    preview.location.href = url;
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch {
    preview.close();
    window.alert("Impossible d'ouvrir le document. Vérifiez votre connexion administrateur.");
  }
}

export const listMockExams = (subject?: string) =>
  mockExamAdminApi.get('/list', { params: subject ? { subject } : {} });

export const getMockExam = (subject: string, examId: string) =>
  api.get(`/mock-exam/${subject}/${examId}`);

export const getMockExamImagePrompts = (subject: string, examId: string) =>
  mockExamAdminApi.get(`/${subject}/${examId}/image-prompts`);

export const updateMockExamStatus = (subject: string, examId: string, status: string) =>
  mockExamAdminApi.patch(`/${subject}/${examId}/status`, { status });

export const uploadMockExamImage = (subject: string, examId: string, docId: string, file: File) => {
  const formData = new FormData();
  formData.append('doc_id', docId);
  formData.append('file', file);
  return mockExamAdminApi.post(`/${subject}/${examId}/upload-image`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const listMockExamImages = (subject: string, examId: string) =>
  mockExamAdminApi.get(`/${subject}/${examId}/images`);

export const deleteMockExamImage = (subject: string, examId: string, docId: string) =>
  mockExamAdminApi.delete(`/${subject}/${examId}/image/${docId}`);

export const listPublishedMockExams = (subject?: string) =>
  api.get('/mock-exam/published', { params: subject ? { subject } : {} });

// ─── Concours (Orientation Post-BAC) ──────────────────────────────────
export const getConcoursCatalog = () => api.get('/concours/catalog');

export type SimulateInput = {
  bac_type: 'sm' | 'se_pc' | 'se_svt' | 'se_agro' | 'tech' | 'pro' | 'eco' | 'lettres';
  regional: number;
  national_estimated: number;
  cc1?: number;
  cc2?: number;
};

export const simulateConcours = (data: SimulateInput) => api.post('/concours/simulate', data);

export default api;
