import { useState } from 'react';

/**
 * Le plan de la matière, au tableau, quand l'élève change de matière (07/12/2026).
 *
 * L'utilisateur : « il doit mettre le plan du cours et savoir quelle lacune lui donner ; tout le plan sur le tableau,
 * cliquable ; une fois cliqué, il commence par le sujet cliqué ». Le serveur (services/plan_matiere.py) envoie les cours
 * dans l'ordre du programme, l'état de chaque compétence chez l'élève, où il en est et la lacune conseillée.
 * Deux vues pour tenir dans l'écran sans défilement : les cours, puis les notions du cours choisi.
 */
export type CompetencePlan = { id: string; label: string; statut: 'non_acquis' | 'partiel' | 'non_evalue' | 'acquis'; national?: number };
/** Ce que le national a demandé du cours (data/carte_national.json) : sessions où il est tombé, sur combien. */
export type NationalCours = { sessions: number; sur: number; exercices: number; derniere: string };
export type CoursPlan = { deck_id: string; titre: string; vu_pourcent: number; commence: boolean; partie?: string; competences: CompetencePlan[]; national?: NationalCours };
export type ExamenMatiere = { duree: string; coefficient: number; parties: string[] };
export type PlanDeMatiere = {
  nom: string;
  matiere: string;
  ou: { deck_id: string; titre: string; vu_pourcent: number } | null;
  conseil: { deck_id: string; titre_cours: string; competence: string; label: string; statut: string; raison: string } | null;
  examen?: ExamenMatiere | null;
  cours: CoursPlan[];
};

const craie = { fontFamily: "'Patrick Hand', 'Caveat', cursive" } as const;
// charte : résultats verts, pièges roses, titres jaunes
const COULEUR: Record<CompetencePlan['statut'], string> = {
  non_acquis: 'border-rose-300/70 text-rose-100 bg-rose-500/15',
  partiel: 'border-amber-300/70 text-amber-100 bg-amber-500/15',
  non_evalue: 'border-white/25 text-white/85 bg-white/[0.04]',
  acquis: 'border-emerald-300/60 text-emerald-100 bg-emerald-500/15',
};
const POINT: Record<CompetencePlan['statut'], string> = {
  non_acquis: 'bg-rose-400', partiel: 'bg-amber-300', non_evalue: 'bg-white/30', acquis: 'bg-emerald-400',
};
const MOT: Record<CompetencePlan['statut'], string> = {
  non_acquis: 'à reprendre', partiel: 'à consolider', non_evalue: 'pas encore vu', acquis: 'acquis',
};

function frequence(n?: NationalCours) {
  if (!n || !n.sur) return null;
  const part = n.sessions / n.sur;
  const ton = part >= 0.6 ? 'text-emerald-200 border-emerald-300/50' : part >= 0.3 ? 'text-amber-100 border-amber-200/40' : 'text-white/55 border-white/20';
  return { texte: `${n.sessions}/${n.sur}`, ton };
}

export default function PlanMatiere({ plan, onChoisir, onFermer, disabled }: {
  plan: PlanDeMatiere;
  onChoisir: (deckId: string, competence: CompetencePlan, titreCours: string) => void;
  onFermer: () => void;
  disabled?: boolean;
}) {
  const [ouvert, setOuvert] = useState<string | null>(null);
  const cours = plan.cours.find(c => c.deck_id === ouvert) || null;
  const conseil = plan.conseil;
  // beaucoup de notions (jusqu'à 10) : lignes serrées, pour tout voir sans défilement à 724 × 350
  const serre = (cours?.competences.length || 0) > 7;
  // « Commencer ce cours » : la première notion à reprendre, sinon la première pas encore vue, sinon la première
  const commencer = (c: CoursPlan) => {
    const k = c.competences.find(x => x.statut === 'non_acquis') || c.competences.find(x => x.statut === 'partiel')
      || c.competences.find(x => x.statut === 'non_evalue') || c.competences[0];
    if (k) onChoisir(c.deck_id, k, c.titre);
  };
  const choisirConseil = () => {
    if (!conseil) return;
    const c = plan.cours.find(x => x.deck_id === conseil.deck_id);
    const comp = c?.competences.find(x => x.id === conseil.competence);
    if (c && comp) onChoisir(c.deck_id, comp, c.titre);
  };
  return (
    <div className="w-full h-full flex flex-col text-white rounded-2xl border border-amber-100/25 bg-[#0f2219]/97 shadow-2xl shadow-black/50 px-3 py-2 court:py-1.5 animate-[fadeSlideIn_0.3s_ease-out]"
      role="dialog" aria-label={`Le plan de ${plan.nom}`}>
      <div className="flex items-center gap-2 mb-1.5 court:mb-1 shrink-0">
        {cours ? (
          <button onClick={() => setOuvert(null)} className="text-[15px] text-amber-200/90 hover:text-amber-100" style={craie}>← Tous les cours</button>
        ) : (
          <span className="text-[17px] court:text-[15px] text-amber-200" style={craie}>📚 Le plan de {plan.nom}</span>
        )}
        {cours && <span className="flex-1 min-w-0 truncate text-[16px] court:text-[15px] text-amber-100" style={craie}>{cours.titre}</span>}
        <span className="ml-auto hidden sm:flex items-center gap-2 text-[12px] text-white/60">
          {(['non_acquis', 'partiel', 'acquis'] as const).map(s => (
            <span key={s} className="flex items-center gap-1"><span className={`w-2 h-2 rounded-full ${POINT[s]}`} />{MOT[s]}</span>
          ))}
        </span>
        <button onClick={onFermer} className="shrink-0 text-white/50 hover:text-white text-sm px-1.5" aria-label="Fermer le plan">✕</button>
      </div>

      {!cours && plan.examen && (
        <div className="shrink-0 mb-1 court:mb-0.5 flex items-center gap-x-2 gap-y-0 flex-wrap text-[15px] court:text-[15px] text-white/80" style={craie}>
          <span className="text-amber-200">🎓 Au national :</span>
          <span>{plan.examen.duree} · coef. {plan.examen.coefficient}</span>
          {plan.examen.parties.map(x => <span key={x} className="text-white/65">· {x}</span>)}
        </div>
      )}

      {!cours && conseil && (
        <button disabled={disabled} onClick={choisirConseil}
          className="shrink-0 mb-1.5 court:mb-1 w-full text-left rounded-xl border border-amber-200/70 bg-amber-300/15 hover:bg-amber-300/25 px-3 py-1.5 court:py-1 disabled:opacity-40 transition"
          style={craie}>
          <span className="text-amber-200">⭐ Par ici : </span>
          <span className="text-[16px] court:text-[15px]">{conseil.label}</span>
          <span className="text-white/60 text-[13px]"> — {conseil.raison}, {conseil.titre_cours}</span>
        </button>
      )}

      {!cours && (
        <div className={`flex-1 min-h-0 grid grid-cols-1 ${plan.cours.length > 6 ? 'sm:grid-cols-2' : ''} auto-rows-min gap-1 content-start overflow-hidden`}>
          {plan.cours.map(c => {
            const ici = plan.ou?.deck_id === c.deck_id;
            return (
              <button key={c.deck_id} onClick={() => setOuvert(c.deck_id)}
                className={`flex items-center gap-2 min-h-[26px] court:min-h-[23px] rounded-lg px-2 py-0.5 text-left border transition hover:bg-white/10 ${ici ? 'border-cyan-300/70 bg-cyan-400/10' : 'border-white/10 bg-white/[0.03]'}`}>
                <span className="flex-1 min-w-0 truncate text-[15px] court:text-[15px]" style={craie} title={c.titre}>
                  {ici && <span className="text-cyan-200">📍 </span>}{c.titre}
                </span>
                {c.commence && (
                  // l'état des notions, seulement pour un cours commencé : sinon la place va au titre
                  <span className="shrink-0 flex gap-0.5" aria-hidden>
                    {c.competences.map(k => <span key={k.id} className={`w-1.5 h-1.5 rounded-full ${POINT[k.statut]}`} />)}
                  </span>
                )}
                {c.vu_pourcent > 0 && <span className="shrink-0 text-[11px] text-white/50">{c.vu_pourcent}%</span>}
                {(() => { const f = frequence(c.national); return f && (
                  <span className={`shrink-0 rounded-md border px-1 text-[12px] leading-[18px] ${f.ton}`} title={`Tombé dans ${f.texte} sessions du national`}>📝 {f.texte}</span>
                ); })()}
              </button>
            );
          })}
        </div>
      )}

      {cours && (
        <div className="shrink-0 mb-1 court:mb-0.5 flex items-center gap-2 flex-wrap">
          {cours.national && cours.national.sur > 0 && (
            <span className="text-[15px] text-white/80" style={craie}>
              🎓 {cours.national.sessions > 0
                ? <>Tombé dans <b className="text-emerald-200">{cours.national.sessions} sessions sur {cours.national.sur}</b>{cours.national.exercices > 0 ? ` · ${cours.national.exercices} exercices` : ''}{cours.national.derniere ? ` · dernier : ${cours.national.derniere}` : ''}</>
                : <>Pas encore tombé au national depuis 2016</>}
            </span>
          )}
          <button disabled={disabled} onClick={() => commencer(cours)}
            className="ml-auto shrink-0 rounded-xl border border-emerald-300/70 bg-emerald-400/15 hover:bg-emerald-400/25 px-3 py-0.5 text-[15px] text-emerald-100 disabled:opacity-40 transition" style={craie}>
            ▶ Commencer ce cours
          </button>
        </div>
      )}

      {cours && (
        <div className={`flex-1 min-h-0 grid grid-cols-1 auto-rows-min ${serre ? 'gap-0.5' : 'gap-1'} content-start overflow-hidden`}>
          {cours.competences.map(k => {
            const conseille = conseil?.deck_id === cours.deck_id && conseil.competence === k.id;
            return (
              <button key={k.id} disabled={disabled} onClick={() => onChoisir(cours.deck_id, k, cours.titre)}
                className={`flex items-center gap-2 rounded-xl border px-2.5 ${serre ? 'py-0 leading-[20px]' : 'py-1 court:py-0.5'} text-left disabled:opacity-40 transition hover:brightness-125 ${COULEUR[k.statut]} ${conseille ? 'ring-2 ring-amber-200/80' : ''}`}
                title={MOT[k.statut]}>
                <span className={`shrink-0 w-2 h-2 rounded-full ${POINT[k.statut]}`} />
                <span className="flex-1 min-w-0 truncate text-[15px] court:text-[15px]" style={craie}>{conseille ? '⭐ ' : ''}{k.label}</span>
                {!!k.national && <span className="shrink-0 text-[12px] text-white/60" title={`${k.national} questions au national`}>📝 ×{k.national}</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
