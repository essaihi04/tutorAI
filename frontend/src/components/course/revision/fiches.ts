import type { CourseDeck } from '../types';
import { seancesDe, type BlocCours, type SeanceCours } from '../memoire/api';

/**
 * Cours complet et cours révision (4 décembre 2026, décision de l'utilisateur : « une plateforme de renforcement, deux
 * types de cours, complet et révision, l'essentiel de l'essentiel ; l'écriture à la fin, sous forme de résumé bien
 * structuré et schématisé »).
 *
 * La révision est TIRÉE du complet : la fiche du cours (`backend/data/courses/revision/<id>.json`, vérifiée par
 * `scripts/revision/verifier_fiches.py`) marque les diapositives essentielles et, pour le résumé de fin, le mot-clé de
 * chaque ligne du cahier qui devient un trou. Elle vit à côté du cours, pas dedans : les copies d'attente qui
 * remplaceront les cours servis la gardent. Un cours sans fiche reste comme avant (un seul parcours, cahier par bloc).
 */
export interface FicheRevision {
  deck: string;
  /** les diapositives de la révision, dans l'ordre du cours */
  essentiels: string[];
  /** ligne exacte du cahier → l'extrait de cette ligne caché dans le résumé (un trou au plus par ligne) */
  trous: Record<string, string>;
  /** mot caché → ses confusions classiques, ajoutées comme pièges dans la banque de mots (facultatif) */
  pieges?: Record<string, string[]>;
}

export type Parcours = 'complet' | 'revision';

const FICHES = import.meta.glob('../../../../../backend/data/courses/revision/*.json', { import: 'default' }) as
  Record<string, () => Promise<FicheRevision>>;

/** La fiche du cours (par son id ou son stable_id), ou null si le cours n'en a pas. */
export async function ficheDe(deck: Pick<CourseDeck, 'id'> & { stable_id?: string }): Promise<FicheRevision | null> {
  for (const id of [deck.stable_id, deck.id]) {
    const charger = id && Object.entries(FICHES).find(([chemin]) => chemin.endsWith(`/${id}.json`))?.[1];
    if (charger) {
      try { return await charger(); } catch { return null; }
    }
  }
  return null;
}

/** Le cours tel que la révision le donne : seulement les diapositives essentielles (activités vides retirées). */
export function deckDuParcours(deck: CourseDeck, fiche: FicheRevision | null, parcours: Parcours): CourseDeck {
  if (!fiche || parcours === 'complet') return deck;
  const garder = new Set(fiche.essentiels);
  // les blocs gardent leurs seules diapositives essentielles : la fin d'un bloc (son QCM) tombe sur la dernière gardée
  const seances = seancesDe(deck)
    .map(s => ({ ...s, blocs: s.blocs.map(b => ({ ...b, slide_ids: b.slide_ids.filter(id => garder.has(id)) })).filter(b => b.slide_ids.length > 0) }))
    .filter(s => s.blocs.length > 0);
  return {
    ...deck,
    activities: deck.activities
      .map(a => ({ ...a, slides: (a.slides || []).filter(s => garder.has(s.id)) }))
      .filter(a => a.slides.length > 0),
    ...(seances.length ? { seances } : {}),
  } as CourseDeck;
}

/** Une partie du résumé : une séance du cours, ses lignes de cahier (blocs gardés) et ses dessins. */
export interface PartieResume {
  id: string;
  titre: string;
  blocs: BlocCours[];
}

/** Les parties du résumé : toutes les séances (complet) ; pour la révision, les blocs qui gardent une diapo essentielle. */
export function partiesDuResume(deck: CourseDeck, fiche: FicheRevision | null, parcours: Parcours): PartieResume[] {
  const garder = new Set(fiche?.essentiels || []);
  return seancesDe(deck)
    .map((s: SeanceCours, i) => ({
      id: s.id,
      titre: s.titre || `Partie ${i + 1}`,
      blocs: s.blocs.filter(b => (b.cahier || []).length > 0
        && (parcours === 'complet' || !fiche || b.slide_ids.some(id => garder.has(id)))),
    }))
    .filter(p => p.blocs.length > 0);
}

export function nombreDeDiapos(deck: CourseDeck): number {
  return deck.activities.reduce((n, a) => n + (a.slides || []).length, 0);
}
