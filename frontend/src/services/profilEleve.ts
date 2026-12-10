/**
 * Le profil unique de l'élève (GET /course-player/profil, services/profil_eleve.py) — 09/12/2026.
 *
 * UNE source pour tout ce que l'élève voit de son suivi : l'accueil, « Mes progrès » et la fin de chaque activité.
 * Le serveur dit déjà les choses en mots (`resume`, `etapes`) : aucun écran ne recalcule un chiffre de son côté.
 */
import type { NavigateFunction } from 'react-router-dom';
import api, { getCourseCatalog } from './api';

export type TypeEtape = 'rappel' | 'exercice' | 'cours' | 'element' | 'debut' | 'libre' | 'seance';

/** Une chose à faire, dite à l'élève : un titre, une phrase, un bouton, et de quoi l'ouvrir. */
export type Etape = {
  type: TypeEtape;
  titre: string;
  detail: string;
  bouton: string;
  cours?: string;
  titre_cours?: string;
  competence?: string;
  label?: string;
  statut?: 'non_acquis' | 'partiel';
  matiere?: string;
  nombre?: number;
  exercice?: string;
  diapo?: { id: string; titre: string; index: number };
  /** cours du soir : classe, lacune, rattrapage, avance, controle, revision */
  genre?: string;
};

export type NotionProfil = { id: string; label: string; statut: 'non_acquis' | 'partiel' | 'non_evalue' };

export type CoursProfil = {
  titre: string;
  vu_pourcent: number;
  diapos: number;
  minutes: number;
  seances: number;
  derniere?: string | null;
  competences: { total: number; acquis: number; partiel: number; non_acquis: number; non_evalue: number };
  lacunes: NotionProfil[];
  a_apprendre: NotionProfil[];
};

export type ResumeProfil = {
  nouveau: boolean;
  sues: number;
  a_consolider: number;
  a_revoir: number;
  pas_encore_vues: number;
  cours_commences: number;
  cours_finis: number;
  cours_du_programme: number;
  notions_du_programme: number;
  minutes: number;
  /** cours + exercices, sur 20 ; null tant qu'il n'y a pas assez de réponses pour qu'une note ait un sens */
  note20: number | null;
  exercices_faits: number;
  exercices_reussis: number;
  rappels_dus: number;
};

export type ActionProfil = {
  type: string;
  cours?: string;
  competence?: string;
  exercice?: { id: string; titre: string; niveau: string; statut: string };
};

export type Profil = {
  resume: ResumeProfil;
  cours: Record<string, CoursProfil>;
  a_faire: ActionProfil[];
  prochaine_etape: Etape;
  etapes: Etape[];
};

export const lireProfil = (): Promise<Profil> => api.get<Profil>('/course-player/profil').then((r) => r.data);

/** « 1 h 20 » ou « 35 min » */
export const dureeEnMots = (minutes: number): string =>
  minutes >= 60 ? `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}` : `${minutes} min`;

/** « 14,5 » */
export const noteEnMots = (note: number): string => String(Math.round(note * 10) / 10).replace('.', ',');

/** L'étape à montrer : la première qui n'est pas écartée (rappels déjà montrés ailleurs, activité qu'on vient de finir). */
export function choisirEtape(
  profil: Profil,
  filtre: { sansRappel?: boolean; pasCetExercice?: string; pasCeCours?: string } = {},
): Etape {
  const garde = (e: Etape) =>
    !(filtre.sansRappel && e.type === 'rappel')
    && !(filtre.pasCetExercice && e.exercice === filtre.pasCetExercice)
    && !(filtre.pasCeCours && e.type === 'cours' && e.cours === filtre.pasCeCours);
  return profil.etapes.find(garde)
    || (profil.resume.nouveau
      ? profil.prochaine_etape
      : { type: 'libre', titre: 'Tu es à jour', detail: 'Avance sur un nouveau cours, ou pose ta question à ton tuteur.', bouton: 'Choisir un cours' });
}

/** Ouvre le cours d'après son identifiant stable (le catalogue donne sa page). */
let catalogueGarde: { quand: number; attente: ReturnType<typeof getCourseCatalog> } | null = null;
let ouvertureEnCours = false;

/** Le catalogue, gardé 5 minutes : il ne sert ici qu'à trouver la page d'un cours (avant : relu à chaque clic). */
function catalogueDesCours() {
  if (!catalogueGarde || Date.now() - catalogueGarde.quand > 300_000) {
    const attente = getCourseCatalog();
    catalogueGarde = { quand: Date.now(), attente };
    attente.catch(() => { if (catalogueGarde?.attente === attente) catalogueGarde = null; });
  }
  return catalogueGarde.attente;
}

export async function ouvrirCours(navigate: NavigateFunction, cours: string, titre?: string): Promise<void> {
  if (ouvertureEnCours) return;      // un second appui pendant l'attente n'ouvre pas le cours deux fois
  ouvertureEnCours = true;
  try { await ouvrirCoursUneFois(navigate, cours, titre); } finally { ouvertureEnCours = false; }
}

async function ouvrirCoursUneFois(navigate: NavigateFunction, cours: string, titre?: string): Promise<void> {
  try {
    const catalogue = (await catalogueDesCours()).data;
    for (const matiere of catalogue.subjects) {
      const c = matiere.courses.find((x) => x.stable_id === cours || x.deck_id === cours);
      if (c) {
        navigate(`/session/${encodeURIComponent(c.chapter_id)}/${encodeURIComponent(c.lesson_id)}`,
          { state: { launchedFromLibrary: true, deckTitle: c.title || titre } });
        return;
      }
    }
  } catch { /* le catalogue ne répond pas : la bibliothèque s'ouvre */ }
  navigate('/courses');
}

/** Ouvre une étape. Renvoie « rappel » quand c'est à l'écran d'ouvrir la fenêtre des rappels. */
export async function ouvrirEtape(navigate: NavigateFunction, etape: Etape): Promise<'rappel' | 'ouvert'> {
  if (etape.type === 'rappel') return 'rappel';
  if (etape.type === 'seance') {
    if (etape.exercice) navigate(`/exercices/${encodeURIComponent(etape.exercice)}`);
    else if (etape.genre === 'revision') navigate('/exam');
    else if (etape.cours && etape.genre !== 'lacune') await ouvrirCours(navigate, etape.cours);
    else navigate('/tutor', { state: { courseRequest: etape.label ? `Je n'ai pas bien compris : ${etape.label}. Explique-moi autrement.` : `Je veux réviser : ${etape.titre.replace(/^Ton cours de \d+ h : /, '')}` } });
    return 'ouvert';
  }
  if (etape.type === 'exercice' && etape.exercice) {
    navigate(`/exercices/${encodeURIComponent(etape.exercice)}`);
  } else if (etape.type === 'exercice') {
    navigate('/tutor', {
      state: { courseRequest: `Je n'ai pas bien compris : ${etape.label} (${etape.titre_cours}). Explique-moi autrement.` },
    });
  } else if ((etape.type === 'cours' || etape.type === 'element') && etape.cours) {
    await ouvrirCours(navigate, etape.cours, etape.titre_cours);
  } else {
    navigate('/courses');
  }
  return 'ouvert';
}
