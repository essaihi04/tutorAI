import type { CourseDeck, CourseProgressSnapshot } from '../types';
import { deckDuParcours, nombreDeDiapos, type FicheRevision, type Parcours } from './fiches';

/**
 * L'écran d'accueil d'un cours qui a sa révision (4 décembre 2026) : deux cours, « Cours complet » et « Révision »
 * (l'essentiel de l'essentiel). L'élève choisit ; rien n'est imposé. Le résumé à compléter de chacun s'ouvre aussi
 * directement (l'élève qui a vu la leçon en classe peut aller droit au résumé).
 */
function dejaCommence(deck: CourseDeck, parcours: Parcours, progress?: CourseProgressSnapshot | null): boolean {
  if (parcours === 'complet' && progress?.status !== 'completed' && progress?.current_slide_id) return true;
  try {
    const cle = parcours === 'revision' ? `course-player:${deck.id}:revision` : `course-player:${deck.id}`;
    return Number(JSON.parse(localStorage.getItem(cle) || '{}').index || 0) > 0;
  } catch { return false; }
}

export default function ChoixDuParcours({ deck, fiche, progress, onChoisir, onResume }: {
  deck: CourseDeck; fiche: FicheRevision; progress?: CourseProgressSnapshot | null;
  onChoisir: (p: Parcours) => void; onResume: (p: Parcours) => void;
}) {
  const total = nombreDeDiapos(deck);
  const essentiel = nombreDeDiapos(deckDuParcours(deck, fiche, 'revision'));
  const minutes = Number((deck as { estimated_minutes?: number }).estimated_minutes || 0);
  const minRevision = minutes ? Math.max(10, Math.round((minutes * essentiel) / Math.max(1, total) / 5) * 5) : 0;
  const cartes: { p: Parcours; icone: string; titre: string; texte: string; detail: string; couleur: string }[] = [
    { p: 'revision', icone: '⚡', titre: 'Révision', texte: "L'essentiel de l'essentiel pour le national.",
      detail: `${essentiel} diapos${minRevision ? ` · ~${minRevision} min` : ''}`, couleur: 'from-amber-400 to-orange-500' },
    { p: 'complet', icone: '📘', titre: 'Cours complet', texte: 'Tout le chapitre, expliqué pas à pas.',
      detail: `${total} diapos${minutes ? ` · ~${minutes} min` : ''}`, couleur: 'from-cyan-500 to-indigo-500' },
  ];
  return (
    <div data-choix-parcours className="grid h-full w-full place-items-center overflow-y-auto bg-[#070718] p-4 text-white court:p-2">
      <div className="w-full max-w-2xl text-center">
        <h2 className="text-2xl font-semibold court:text-base">{deck.title}</h2>
        <p className="mt-1 text-sm text-white/60 court:text-xs">
          Tu écoutes et tu regardes : rien à écrire pendant le cours. À la fin, tu complètes le résumé.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3 court:mt-2 court:gap-2">
          {cartes.map(c => (
            <div key={c.p} className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-4 text-left court:p-2.5">
              <div className="text-3xl court:text-xl">{c.icone}</div>
              <div className="mt-1 text-lg font-semibold court:text-[15px]">{c.titre}</div>
              <div className="mt-0.5 text-sm text-white/70 court:text-xs">{c.texte}</div>
              <div className="mt-1 text-xs text-white/45">{c.detail}</div>
              <button data-parcours={c.p} onClick={() => onChoisir(c.p)}
                className={`mt-3 rounded-xl bg-gradient-to-r ${c.couleur} px-4 py-2.5 text-sm font-semibold shadow-lg court:mt-2 court:py-1.5`}>
                {dejaCommence(deck, c.p, progress) ? 'Reprendre' : 'Commencer'}
              </button>
              <button onClick={() => onResume(c.p)} className="mt-2 text-xs text-white/60 underline underline-offset-4 hover:text-white court:mt-1">
                ✍️ Résumé à compléter
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
