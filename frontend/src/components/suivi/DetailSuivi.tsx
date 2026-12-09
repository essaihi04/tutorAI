/**
 * Le détail du suivi sur l'accueil (09/12/2026) : ce qu'il reste à reprendre, puis les cours commencés.
 * Tout vient du profil unique (services/profilEleve.ts) : cours, mode libre, exercices, questions du national câblées.
 * (La page « Mes progrès » montrait la même chose que l'accueil : elle a été fondue ici, à la demande de l'utilisateur.)
 */
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, PencilLine } from 'lucide-react';
import { dureeEnMots, ouvrirCours, type CoursProfil, type Profil } from '../../services/profilEleve';

type AReprendre = { cours: string; titreCours: string; id: string; label: string; statut: 'non_acquis' | 'partiel' | 'non_evalue'; exercice?: string };

export default function DetailSuivi({ profil }: { profil: Profil }) {
  const navigate = useNavigate();
  const r = profil.resume;

  /** Les notions à reprendre, les plus urgentes d'abord, avec l'exercice de la banque qui les travaille. */
  const aReprendre = useMemo<AReprendre[]>(() => {
    const exercice = new Map<string, string>();
    profil.a_faire.forEach((a) => { if (a.type === 'exercice' && a.exercice) exercice.set(`${a.cours}/${a.competence}`, a.exercice.id); });
    return Object.entries(profil.cours)
      .flatMap(([cours, c]) => c.lacunes.map((l) => ({
        cours, titreCours: c.titre, id: l.id, label: l.label, statut: l.statut, exercice: exercice.get(`${cours}/${l.id}`),
      })))
      .sort((x, y) => Number(y.statut === 'non_acquis') - Number(x.statut === 'non_acquis'));
  }, [profil]);

  const cours = useMemo(() => Object.entries(profil.cours)
    .sort((x, y) => String(y[1].derniere || '').localeCompare(String(x[1].derniere || ''))), [profil]);

  const reprendre = (n: AReprendre) => {
    if (n.exercice) navigate(`/exercices/${encodeURIComponent(n.exercice)}`);
    else navigate('/tutor', { state: { courseRequest: `Je n'ai pas bien compris : ${n.label} (${n.titreCours}). Explique-moi autrement.` } });
  };

  return (
    <>
      {aReprendre.length > 0 && (
        <section data-suivi="a-reprendre" className="rounded-3xl border border-white/[0.07] bg-white/[0.035] p-4 sm:p-5">
          <h2 className="text-lg font-black text-white">Ce qu’il me reste à reprendre</h2>
          <ul className="mt-3 space-y-2">
            {aReprendre.slice(0, 6).map((n) => (
              <li key={`${n.cours}/${n.id}`}>
                <button type="button" onClick={() => reprendre(n)}
                  className="group flex w-full items-center gap-3 rounded-2xl border border-white/[0.06] bg-black/10 px-3 py-3 text-left transition hover:border-cyan-300/30 hover:bg-white/[0.05]">
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[13px] font-black ${n.statut === 'non_acquis' ? 'bg-rose-500/15 text-rose-200' : 'bg-amber-500/15 text-amber-200'}`}>
                    {n.statut === 'non_acquis' ? 'À revoir' : 'À consolider'}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-bold leading-5 text-white">{n.label}</span>
                    <span className="block truncate text-[15px] text-white/45">{n.titreCours}</span>
                  </span>
                  <span className="hidden shrink-0 items-center gap-1 text-[15px] font-bold text-cyan-300 sm:flex">
                    {n.exercice ? <><PencilLine className="h-4 w-4" /> Exercice</> : 'Avec mon tuteur'}
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {cours.length > 0 && (
        <section data-suivi="cours" className="rounded-3xl border border-white/[0.07] bg-white/[0.035] p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-black text-white">Mes cours</h2>
            <p className="text-[15px] text-white/55">
              {r.cours_commences} commencé{r.cours_commences > 1 ? 's' : ''} sur {r.cours_du_programme}
              {r.minutes > 0 && <> · {dureeEnMots(r.minutes)} de cours</>}
              {r.exercices_faits > 0 && <> · {r.exercices_faits} exercice{r.exercices_faits > 1 ? 's' : ''} fait{r.exercices_faits > 1 ? 's' : ''}</>}
            </p>
          </div>
          <div className="mt-3 space-y-3">
            {cours.map(([cle, c]) => <LigneCours key={cle} c={c} onOuvrir={() => void ouvrirCours(navigate, cle, c.titre)} />)}
          </div>
          <button type="button" onClick={() => navigate('/courses')} className="mt-4 flex items-center gap-1 text-[15px] font-bold text-cyan-300 hover:text-cyan-200">
            <BookOpen className="h-4 w-4" /> Tous les cours du programme <ArrowRight className="h-4 w-4" />
          </button>
        </section>
      )}
    </>
  );
}

/** Un cours commencé : ce qui est vu, et ses notions en trois couleurs (sues, à consolider, à revoir ; gris : pas encore vues). */
function LigneCours({ c, onOuvrir }: { c: CoursProfil; onOuvrir: () => void }) {
  const k = c.competences;
  const part = (n: number) => `${k.total ? (n * 100) / k.total : 0}%`;
  return (
    <button type="button" onClick={onOuvrir}
      className="group block w-full rounded-2xl border border-white/[0.06] bg-black/10 px-3 py-3 text-left transition hover:border-indigo-300/30 hover:bg-white/[0.05]">
      <span className="flex items-center justify-between gap-3">
        <span className="min-w-0 truncate text-[15px] font-bold text-white">{c.titre}</span>
        <span className="shrink-0 text-[15px] font-semibold text-white/60">{c.vu_pourcent >= 100 ? 'vu en entier' : `${c.vu_pourcent} % vu`}</span>
      </span>
      <span className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-white/[0.08]" aria-hidden>
        <span className="bg-emerald-400" style={{ width: part(k.acquis) }} />
        <span className="bg-amber-400" style={{ width: part(k.partiel) }} />
        <span className="bg-rose-400" style={{ width: part(k.non_acquis) }} />
      </span>
      <span className="mt-1.5 block text-[15px] text-white/55">
        {k.acquis} notion{k.acquis > 1 ? 's' : ''} sue{k.acquis > 1 ? 's' : ''} sur {k.total}
        {k.partiel > 0 && <> · {k.partiel} à consolider</>}
        {k.non_acquis > 0 && <> · {k.non_acquis} à revoir</>}
      </span>
    </button>
  );
}
