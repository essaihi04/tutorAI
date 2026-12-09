/**
 * « Ta prochaine étape » (09/12/2026) : LA chose à faire maintenant, la même sur l'accueil, dans « Mes progrès » et à
 * la fin de chaque activité (cours, séance libre, exercice, examen). Elle vient du profil unique de l'élève
 * (`services/profilEleve.ts`) : un rappel dû, une notion à reprendre par un exercice, un cours à continuer, une
 * notion à apprendre — ou « commence ton premier cours » pour un nouvel élève.
 *
 *   <ProchaineEtape colonne />                  la carte de la colonne « Maintenant » de l'accueil
 *   <ProchaineEtape />                          le grand bloc
 *   <ProchaineEtape compact pasCetExercice=… /> la ligne de fin d'activité
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, CalendarClock, PencilLine, Play, RotateCcw, Sparkles } from 'lucide-react';
import RappelDebutSeance from '../course/memoire/RappelDebutSeance';
import { choisirEtape, lireProfil, ouvrirEtape, type Etape, type Profil } from '../../services/profilEleve';

const ICONES = { rappel: RotateCcw, exercice: PencilLine, cours: BookOpen, element: BookOpen, debut: Play, libre: Sparkles, seance: CalendarClock } as const;

export default function ProchaineEtape({
  profil: donne, compact = false, colonne = false, sansRappel = false, pasCetExercice, pasCeCours, titre = 'Ta prochaine étape', onChange,
}: {
  /** le profil déjà lu par l'écran ; sinon il est lu ici */
  profil?: Profil | null;
  compact?: boolean;
  /** dans la colonne « Maintenant » de l'accueil : la carte debout, titre, phrase, bouton sur toute la largeur */
  colonne?: boolean;
  sansRappel?: boolean;
  pasCetExercice?: string;
  pasCeCours?: string;
  titre?: string;
  /** les rappels viennent d'être faits : l'écran relit le profil */
  onChange?: () => void;
}) {
  const navigate = useNavigate();
  const [lu, setLu] = useState<Profil | null>(null);
  const [rappel, setRappel] = useState<string | null>(null);
  const [ouverture, setOuverture] = useState(false);

  const charger = () => { lireProfil().then(setLu).catch(() => setLu(null)); };
  useEffect(() => { if (donne === undefined) charger(); }, [donne]);

  const profil = donne === undefined ? lu : donne;
  if (!profil) return null;
  const etape: Etape = choisirEtape(profil, { sansRappel, pasCetExercice, pasCeCours });
  const Icone = ICONES[etape.type] || Sparkles;

  const ouvrir = async () => {
    if (ouverture) return;
    setOuverture(true);
    const r = await ouvrirEtape(navigate, etape);
    if (r === 'rappel') setRappel(etape.matiere || null);
    setOuverture(false);
  };
  const rappelsFinis = () => { setRappel(null); if (donne === undefined) charger(); onChange?.(); };

  const fenetre = rappel && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm sm:p-6">
      <div className="relative mt-8 h-[min(85vh,720px)] w-full max-w-2xl">
        <button type="button" onClick={rappelsFinis} aria-label="Fermer"
          className="absolute -top-9 right-0 z-10 rounded-full px-3 py-1 text-[15px] text-white/60 hover:text-white">Plus tard ✕</button>
        <RappelDebutSeance matiere={rappel} libelleFin="Fini ✓" onFini={rappelsFinis} />
      </div>
    </div>
  );

  if (compact) {
    return (
      <>
        <button type="button" onClick={ouvrir} data-suivi="prochaine-etape"
          className="group flex w-full items-center gap-3 rounded-2xl border border-cyan-300/25 bg-cyan-400/10 px-4 py-3 text-left transition hover:border-cyan-200/50 hover:bg-cyan-400/15">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-300 text-slate-950"><Icone className="h-5 w-5" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-bold uppercase tracking-wide text-cyan-200/80">{titre}</span>
            <span className="block truncate text-[15px] font-bold text-white">{etape.titre}</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-cyan-200 transition group-hover:translate-x-1" />
        </button>
        {fenetre}
      </>
    );
  }

  if (colonne) {
    return (
      <>
        <section data-suivi="prochaine-etape" className="rounded-2xl border border-indigo-400/25 bg-gradient-to-br from-indigo-600/30 via-violet-600/20 to-cyan-500/10 p-3">
          <p className="flex items-center gap-1.5 text-[13px] font-bold text-cyan-200"><Icone className="h-4 w-4" /> {titre}</p>
          <h2 className="mt-1.5 text-xl font-black leading-6 text-white [@media(max-height:480px)]:mt-1 [@media(max-height:480px)]:line-clamp-2 [@media(max-height:480px)]:text-base [@media(max-height:480px)]:leading-5">{etape.titre}</h2>
          <p className="mt-1.5 text-[15px] leading-5 text-white/65 [@media(max-height:480px)]:hidden">{etape.detail}</p>
          <button type="button" onClick={ouvrir} disabled={ouverture}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[15px] font-black text-indigo-950 transition hover:bg-cyan-50 disabled:opacity-70 [@media(max-height:480px)]:mt-2 [@media(max-height:480px)]:py-2">
            <Play className="h-4 w-4 fill-current" /> {etape.bouton}
          </button>
        </section>
        {fenetre}
      </>
    );
  }

  return (
    <>
      <section data-suivi="prochaine-etape"
        className="relative overflow-hidden rounded-[28px] border border-indigo-400/20 bg-gradient-to-br from-indigo-600/30 via-violet-600/20 to-cyan-500/10 p-5 shadow-2xl shadow-indigo-950/30 sm:p-7 [@media(max-height:480px)]:rounded-2xl [@media(max-height:480px)]:p-3">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="relative grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center [@media(max-height:480px)]:grid-cols-[1fr_auto] [@media(max-height:480px)]:items-center [@media(max-height:480px)]:gap-3">
          <div className="min-w-0">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-3 py-1 text-[13px] font-bold text-cyan-200 [@media(max-height:480px)]:mb-1 [@media(max-height:480px)]:py-0.5">
              <Icone className="h-4 w-4" /> {titre}
            </div>
            <h2 className="text-2xl font-black leading-tight text-white sm:text-3xl [@media(max-height:480px)]:text-lg">{etape.titre}</h2>
            <p className="mt-2 text-[15px] leading-6 text-white/65 [@media(max-height:480px)]:mt-0.5 [@media(max-height:480px)]:line-clamp-1 [@media(max-height:480px)]:leading-5">{etape.detail}</p>
          </div>
          <button type="button" onClick={ouvrir} disabled={ouverture}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-6 py-4 text-base font-black text-indigo-950 shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:bg-cyan-50 disabled:opacity-70 lg:w-auto [@media(max-height:480px)]:w-auto [@media(max-height:480px)]:px-4 [@media(max-height:480px)]:py-3">
            <Play className="h-4 w-4 fill-current" /> {etape.bouton}
          </button>
        </div>
      </section>
      {fenetre}
    </>
  );
}
