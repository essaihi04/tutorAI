/**
 * « Mes cours » en cartes (10/12/2026, l'utilisateur : « afficher les cours sous forme de cartes avec leur progression,
 * en priorité les derniers consultés, et masquer les autres à la demande »).
 * La colonne de droite de l'accueil : chaque carte porte la barre en trois couleurs (su, à consolider, à revoir), ce qui
 * est vu, et la dernière visite. Les notions à reprendre se lisent sur la carte du cours ; la toucher ouvre l'exercice
 * de la banque qui les travaille, sinon le cours.
 * `enBloc` (09/12/2026, accueil en blocs) : toute la largeur, tous les cours en grille, dans une zone qui défile
 * verticalement (plus de « Voir les autres »).
 * Chaque carte porte la miniature du cours (09/12/2026, l'utilisateur : « ajouter la photo miniature pour chaque cours
 * comme des cartes ») : public/media/images/course-covers/<id du cours>.webp, celle du catalogue ; si elle manque,
 * un fond aux couleurs de la matière.
 */
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Atom, BookOpen, Dna, PencilLine, Sigma } from 'lucide-react';
import { ouvrirCours, type CoursProfil, type Profil } from '../../services/profilEleve';

/** tant de cartes d'abord ; le reste se déplie */
const D_ABORD = 3;

/** la matière d'un cours d'après son identifiant (phys_…, chem_… : PC ; math_… ; svt_…) */
function matiere(cle: string): { nom: string; fond: string; puce: string; Icone: typeof Atom } {
  if (cle.startsWith('math')) return { nom: 'Maths', fond: 'from-indigo-500/45 to-violet-900/60', puce: 'bg-indigo-500/85', Icone: Sigma };
  if (cle.startsWith('svt')) return { nom: 'SVT', fond: 'from-orange-500/40 to-amber-900/60', puce: 'bg-orange-600/85', Icone: Dna };
  return { nom: 'PC', fond: 'from-teal-500/40 to-cyan-900/60', puce: 'bg-teal-600/85', Icone: Atom };
}

function depuis(iso?: string | null): string {
  if (!iso) return '';
  const jours = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (Number.isNaN(jours)) return '';
  return jours <= 0 ? 'aujourd’hui' : jours === 1 ? 'hier' : jours < 30 ? `il y a ${jours} j` : `il y a ${Math.floor(jours / 30)} mois`;
}

export default function MesCours({ profil, enBloc = false }: { profil: Profil; enBloc?: boolean }) {
  const navigate = useNavigate();
  const [tout, setTout] = useState(false);

  const cours = useMemo(() => Object.entries(profil.cours)
    .sort((x, y) => String(y[1].derniere || '').localeCompare(String(x[1].derniere || ''))), [profil]);
  /** l'exercice de la banque qui travaille une notion à reprendre de ce cours */
  const exercices = useMemo(() => {
    const m = new Map<string, string>();
    profil.a_faire.forEach((a) => { if (a.type === 'exercice' && a.exercice && a.cours && !m.has(a.cours)) m.set(a.cours, a.exercice.id); });
    return m;
  }, [profil]);

  const visibles = tout || enBloc ? cours : cours.slice(0, D_ABORD);
  const reste = enBloc ? 0 : cours.length - D_ABORD;

  return (
    <section data-suivi="cours" className="flex min-h-0 flex-col rounded-3xl border border-white/[0.07] bg-white/[0.035] p-3 sm:p-4">
      <h2 className="flex items-center gap-2 text-lg font-black text-white"><BookOpen className="h-5 w-5 text-cyan-300" /> Mes cours</h2>
      {cours.length === 0 ? (
        <p className="mt-2 text-[15px] leading-6 text-white/60">Tes cours apparaîtront ici dès que tu en auras commencé un.</p>
      ) : (
        <div data-suivi="cours-defilement" className={enBloc
          ? 'mt-3 grid max-h-[34rem] auto-rows-min gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3 [@media(max-height:480px)]:max-h-[15rem]'
          : 'mt-3 min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5'}>
          {visibles.map(([cle, c]) => (
            <Carte key={cle} cle={cle} c={c} exercice={exercices.get(cle)}
              onOuvrir={() => void ouvrirCours(navigate, cle, c.titre)}
              onExercice={(id) => navigate(`/exercices/${encodeURIComponent(id)}`)} />
          ))}
        </div>
      )}
      <div className="mt-2 flex flex-wrap gap-2">
        {reste > 0 && (
          <button type="button" onClick={() => setTout((x) => !x)} aria-expanded={tout}
            className="flex-1 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-[15px] font-bold text-white/80 hover:bg-white/10">
            {tout ? 'Montrer moins' : `Voir les ${reste} autre${reste > 1 ? 's' : ''}`}
          </button>
        )}
        <button type="button" onClick={() => navigate('/courses')}
          className="flex-1 sm:flex-none rounded-xl border border-white/10 px-3 py-2 text-[15px] font-bold text-cyan-300 hover:bg-white/10">Tous les cours</button>
      </div>
    </section>
  );
}

function Miniature({ cle, titre }: { cle: string; titre: string }) {
  const [manque, setManque] = useState(false);
  const m = matiere(cle);
  return (
    <span className={`relative block aspect-[16/7] overflow-hidden bg-gradient-to-br ${m.fond}`}>
      {manque ? (
        <m.Icone className="absolute inset-0 m-auto h-9 w-9 text-white/45" aria-hidden />
      ) : (
        <img src={`/media/images/course-covers/${encodeURIComponent(cle)}.webp`} alt={titre} loading="lazy"
          onError={() => setManque(true)} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
      )}
      <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/55 to-transparent" aria-hidden />
      <span className={`absolute left-2 top-2 rounded-full px-2 py-0.5 text-[12px] font-black text-white ${m.puce}`}>{m.nom}</span>
    </span>
  );
}

function Carte({ cle, c, exercice, onOuvrir, onExercice }: { cle: string; c: CoursProfil; exercice?: string; onOuvrir: () => void; onExercice: (id: string) => void }) {
  const k = c.competences;
  const part = (n: number) => `${k.total ? (n * 100) / k.total : 0}%`;
  const aReprendre = k.partiel + k.non_acquis;
  const quand = depuis(c.derniere);
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-black/20 transition-colors hover:border-white/20">
      <button type="button" onClick={onOuvrir} className="relative block w-full text-left">
        <Miniature cle={cle} titre={c.titre} />
        {quand && <span className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[12px] font-bold text-white/85 backdrop-blur-sm">{quand}</span>}
      </button>
      <div className="flex flex-1 flex-col p-2.5 pt-2">
      <button type="button" onClick={onOuvrir} className="block w-full text-left">
        <span className="block min-w-0 text-[15px] font-bold leading-5 text-white">{c.titre}</span>
        <span className="mt-2 flex h-2 overflow-hidden rounded-full bg-white/[0.08]" aria-hidden>
          <span className="bg-emerald-400" style={{ width: part(k.acquis) }} />
          <span className="bg-amber-400" style={{ width: part(k.partiel) }} />
          <span className="bg-rose-400" style={{ width: part(k.non_acquis) }} />
        </span>
        <span className="mt-1.5 block text-[15px] leading-5 text-white/55">
          {c.vu_pourcent >= 100 ? 'Vu en entier' : `${c.vu_pourcent} % vu`} · {k.acquis} sue{k.acquis > 1 ? 's' : ''} sur {k.total}
        </span>
      </button>
      {aReprendre > 0 && (
        <button type="button" onClick={() => (exercice ? onExercice(exercice) : onOuvrir())}
          className="mt-1.5 flex w-full items-center gap-1.5 rounded-lg bg-amber-400/10 px-2 py-1 text-left text-[15px] font-bold text-amber-100 hover:bg-amber-400/20">
          <PencilLine className="h-4 w-4 shrink-0" />
          {aReprendre} notion{aReprendre > 1 ? 's' : ''} à reprendre{exercice ? ' : exercice' : ''}
        </button>
      )}
      </div>
    </article>
  );
}
