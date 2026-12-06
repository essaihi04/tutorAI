/**
 * Bilan exercices + compétences (06/12/2026) : le tableau de bord et la partie Exercices lisent la même source.
 *  - `/api/v1/course-player/profil` : compétences acquises, et `a_faire` dont les actions « exercice » portent
 *    l'exercice de la banque à ouvrir sur la compétence à reprendre (services/banque_exercices.py) ;
 *  - `/api/v1/exercices/progression` : exercices faits, réussis, note sur 20.
 * Un exercice fait au mode libre arrive ici comme un exercice fait dans la partie Exercices (mêmes résultats).
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

type ActionExercice = {
  type: string; cours: string; titre_cours: string; competence: string; label: string; statut?: string;
  exercice?: { id: string; titre: string; niveau: string; statut: string };
};
type Profil = { global: { competences_acquises: number; competences_total: number; pourcent_acquis: number }; a_faire: ActionExercice[] };
type Progression = { global: { note20: number | null; exercices_faits: number; exercices_reussis: number; exercices_total: number } };

const jeton = () => { try { return localStorage.getItem('token') || ''; } catch { return ''; } };
async function lire<T>(url: string): Promise<T | null> {
  try {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${jeton()}` } });
    return r.ok ? (await r.json()) as T : null;
  } catch { return null; }
}

const NIVEAU: Record<string, string> = { facile: 'Facile', moyen: 'Moyen', difficile: 'Supérieur' };

/** `compact` : seulement les exercices conseillés (en tête de la partie Exercices). */
export default function BilanExercices({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate();
  const [profil, setProfil] = useState<Profil | null>(null);
  const [prog, setProg] = useState<Progression | null>(null);
  useEffect(() => {
    let fini = false;
    void Promise.all([lire<Profil>('/api/v1/course-player/profil'), lire<Progression>('/api/v1/exercices/progression')])
      .then(([p, g]) => { if (!fini) { setProfil(p); setProg(g); } });
    return () => { fini = true; };
  }, []);

  const conseilles = (profil?.a_faire || []).filter(a => a.type === 'exercice' && a.exercice)
    .filter((a, i, t) => t.findIndex(b => b.exercice!.id === a.exercice!.id) === i).slice(0, 3);
  const g = profil?.global;
  const e = prog?.global;
  if (compact && !conseilles.length) return null;
  if (!compact && !g && !e) return null;

  return (
    <section className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4 sm:p-5">
      {!compact && (
        <div className="mb-4 grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-2xl font-black text-emerald-300">{g ? `${g.competences_acquises}/${g.competences_total}` : '—'}</p>
            <p className="text-xs text-white/50">compétences acquises{g?.competences_total ? ` (${g.pourcent_acquis} %)` : ''}</p>
          </div>
          <div>
            <p className="text-2xl font-black text-cyan-300">{e ? `${e.exercices_faits}/${e.exercices_total}` : '—'}</p>
            <p className="text-xs text-white/50">exercices faits{e ? ` · ${e.exercices_reussis} réussis` : ''}</p>
          </div>
          <div>
            <p className="text-2xl font-black text-amber-300">{e?.note20 != null ? `${String(e.note20).replace('.', ',')}/20` : '—'}</p>
            <p className="text-xs text-white/50">note cours + exercices</p>
          </div>
        </div>
      )}
      {conseilles.length > 0 && (
        <>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-white/40">Exercices conseillés pour toi</p>
          <div className="grid gap-2 md:grid-cols-3">
            {conseilles.map(a => (
              <button key={a.exercice!.id} onClick={() => navigate(`/exercices/${a.exercice!.id}`)}
                className="rounded-xl border border-white/10 bg-white/[0.05] p-3 text-left transition hover:border-cyan-300/40 hover:bg-white/[0.08]">
                <span className="block text-sm font-bold text-white">{a.exercice!.titre}</span>
                <span className="mt-1 block text-xs text-white/50">
                  {NIVEAU[a.exercice!.niveau] || a.exercice!.niveau} · {a.titre_cours}
                </span>
                <span className="mt-1 block text-xs text-amber-200/80">
                  {a.statut === 'non_acquis' ? 'À reprendre' : 'À consolider'} : {a.label}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
      {!compact && (
        <button onClick={() => navigate('/exercices')} className="mt-3 text-xs font-bold text-cyan-300 hover:text-cyan-200">
          Tous les exercices →
        </button>
      )}
    </section>
  );
}
