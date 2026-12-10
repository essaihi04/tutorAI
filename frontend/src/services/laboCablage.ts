import api from './api';

/**
 * Le câblage du labo (10/12/2026) : chaque manip reliée au cours et aux compétences qu'elle travaille
 * (backend/data/labo_cablage.json, GET /course-player/labo-cablage). Lu une fois par visite.
 */
export interface LienLabo {
  id: string;
  /** la page de la manip : /labo/<manip> */
  manip: string;
  titre: string;
  /** l'identifiant du cours (stable_id) et son titre */
  cours: string;
  cours_titre: string;
  competences: string[];
  /** la seule diapositive du cours où le bouton sort : celle où l'explication se termine */
  diapo: string;
  /** ce que la manip fait faire, en une phrase ; `audio` : la même idée dite par le tuteur, si la voix est posée */
  ecrit: string;
  audio: string | null;
}

let attente: Promise<LienLabo[]> | null = null;

export function cablageDuLabo(): Promise<LienLabo[]> {
  attente ??= api.get<{ liens: LienLabo[] }>('/course-player/labo-cablage')
    .then(r => r.data?.liens || [])
    .catch(() => { attente = null; return []; });
  return attente;
}

/** La manip de cette diapositive : celle dont l'explication se termine ici. */
export const manipDeLaDiapo = (liens: LienLabo[], cours: string, diapo: string) =>
  liens.find(l => l.cours === cours && l.diapo === diapo) || null;
