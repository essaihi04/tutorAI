import { useState } from 'react';

/**
 * Le suivi du plan du cours dans le mode libre (08/12/2026).
 *
 * L'utilisateur : « une continuité de cours : il doit avoir un plan en tête pour le finir » et « le suivi du plan comme
 * le cours ». Le serveur (services/plan_du_cours.py) envoie, à chaque notion, le plan du cours : notions faites, en
 * cours, à venir. Une pastille discrète en haut à gauche du tableau (rien ne cache la simulation) ; un clic déplie la
 * liste des notions.
 */
export type NotionPlan = { id: string; label: string; etat: 'faite' | 'en_cours' | 'a_venir' };
export type PlanDuCours = { deck_id: string; cours_titre: string; notions: NotionPlan[]; faites: number; total: number };

const POINT: Record<NotionPlan['etat'], string> = {
  faite: 'bg-emerald-400',
  en_cours: 'bg-amber-300 ring-2 ring-amber-200/60',
  a_venir: 'bg-white/25',
};

export default function PlanDuCoursLibre({ plan }: { plan: PlanDuCours }) {
  const [ouvert, setOuvert] = useState(false);
  const rang = plan.notions.findIndex(n => n.etat === 'en_cours');
  return (
    <div className="absolute z-[70] left-2 top-2 court:top-1 max-w-[min(420px,60%)]" style={{ fontFamily: "'Patrick Hand', cursive" }}>
      <button
        onClick={() => setOuvert(o => !o)}
        title={plan.notions.map((n, i) => `${i + 1}. ${n.label}`).join('\n')}
        className="flex items-center gap-2 h-7 court:h-6 px-2.5 rounded-full bg-[#0f2219]/85 border border-white/15 text-[13px] court:text-xs text-amber-100/90 hover:bg-white/10 transition max-w-full"
      >
        <span className="truncate">📘 {plan.cours_titre}</span>
        <span className="flex items-center gap-1 shrink-0">
          {plan.notions.map(n => <span key={n.id} className={`w-2 h-2 rounded-full ${POINT[n.etat]}`} />)}
        </span>
        <span className="shrink-0 text-white/60">{rang >= 0 ? `${rang + 1}/${plan.total}` : `${plan.faites}/${plan.total}`}</span>
      </button>
      {ouvert && (
        <ol className="mt-1 p-2 court:p-1.5 rounded-xl bg-[#0f2219]/95 border border-white/15 space-y-1 court:space-y-0.5 text-[15px] court:text-[13px] leading-tight">
          {plan.notions.map((n, i) => (
            <li key={n.id} className={`flex items-start gap-2 ${n.etat === 'en_cours' ? 'text-amber-200' : n.etat === 'faite' ? 'text-emerald-200/90' : 'text-white/70'}`}>
              <span className={`mt-1.5 w-2 h-2 shrink-0 rounded-full ${POINT[n.etat]}`} />
              <span>{i + 1}. {n.label}{n.etat === 'faite' ? ' ✓' : ''}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
