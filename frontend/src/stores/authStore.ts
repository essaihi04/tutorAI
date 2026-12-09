import { create } from 'zustand';
import { useLearningContextStore } from './learningContextStore';
import { useSessionStore } from './sessionStore';
import { useCoachingStore } from './coachingStore';
import { effacerDonneesEleve, prendrePossession } from './donneesEleve';
import { taireTout } from '../components/course/voixUnique';

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  student: {
    id: string;
    username: string;
    email: string;
    full_name: string;
    preferred_language: string;
  } | null;
  isAuthenticated: boolean;
  login: (token: string, student: AuthState['student'], refreshToken?: string | null) => void;
  setTokens: (token: string, refreshToken?: string | null) => void;
  setStudent: (student: AuthState['student']) => void;
  /**
   * Ferme la séance : jeton ôté, mémoire de l'application remise à zéro, toutes les voix coupées.
   * `effacer` (le bouton « Déconnexion ») ôte aussi de l'appareil ce que l'élève y a laissé ; sans lui (séance
   * expirée), ses données restent pour son retour et seront effacées si un autre élève se connecte.
   */
  logout: (options?: { effacer?: boolean }) => void;
}

/** Plus un son après la déconnexion : pistes du cours, voix du tuteur, voix du tableau, synthèse du navigateur. */
function couperToutesLesVoix() {
  try { taireTout(); } catch { /* aucun lecteur inscrit */ }
  // chargé à la demande : la page d'accueil lit ce store et n'a pas à embarquer la voix du tableau
  void import('../services/boardVoice').then(m => m.boardVoice.stop()).catch(() => { /* le tableau ne parlait pas */ });
  try { window.speechSynthesis?.cancel(); } catch { /* navigateur sans synthèse */ }
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('token'),
  refreshToken: localStorage.getItem('refresh_token'),
  student: JSON.parse(localStorage.getItem('student') || 'null'),
  isAuthenticated: !!localStorage.getItem('token'),
  login: (token, student, refreshToken) => {
    useLearningContextStore.getState().reset();
    useSessionStore.getState().clearSession();
    useCoachingStore.getState().clearCoachingData();
    prendrePossession(student?.id);   // un autre élève que le précédent : ses données sont effacées d'abord
    localStorage.setItem('token', token);
    if (refreshToken) localStorage.setItem('refresh_token', refreshToken);
    localStorage.setItem('student', JSON.stringify(student));
    set({ token, refreshToken: refreshToken ?? null, student, isAuthenticated: true });
  },
  setTokens: (token, refreshToken) => {
    localStorage.setItem('token', token);
    if (refreshToken) localStorage.setItem('refresh_token', refreshToken);
    set({ token, refreshToken: refreshToken ?? null });
  },
  setStudent: (student) => {
    if (student?.id !== useLearningContextStore.getState().context?.student_id) {
      useLearningContextStore.getState().reset();
    }
    prendrePossession(student?.id);
    if (student) localStorage.setItem('student', JSON.stringify(student));
    set({ student });
  },
  logout: (options) => {
    couperToutesLesVoix();
    useLearningContextStore.getState().reset();
    useSessionStore.getState().clearSession();
    useCoachingStore.getState().clearCoachingData();
    if (options?.effacer) effacerDonneesEleve();
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('student');
    set({ token: null, refreshToken: null, student: null, isAuthenticated: false });
  },
}));

// Un appareil déjà connecté avant cette mise à jour : ses données sont celles de l'élève présent.
prendrePossession(useAuthStore.getState().isAuthenticated ? useAuthStore.getState().student?.id : null);
