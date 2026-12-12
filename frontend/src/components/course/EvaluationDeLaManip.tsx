import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import QuestionMemoire, { CRAIE, type ResultatQuestion } from './memoire/QuestionMemoire';
import type { QuestionMemoire as Q, ReponsesPreparees } from './memoire/api';
import type { ReactionPreparee } from './types';
import { jouerReaction, taire } from './memoire/voix';

/**
 * L'évaluation d'une manip du labo, comme dans les cours (11/12/2026, demande de l'utilisateur : « une fois la manip finie,
 * montrer une évaluation comme dans les cours, même composant, même présentation »).
 *
 * La manip (iframe /labo/<page>.html, kit labo-2bac/labo-voix-tuteur.js) est finie : son tuteur le dit, puis envoie ses
 * questions (`{ labo: 'evaluation', … }`, fiche de la manip). La page qui l'a ouverte (cours : ManipDuLabo, partie Labo :
 * LaboHub) les pose avec `QuestionMemoire`, le composant des questions du cours : énoncé lu à l'ouverture (piste préparée),
 * 8 s pour réfléchir, deux essais, réaction dite (piste préparée), explication, puis le bilan. Rien ne se ferme seul :
 * « Revenir à la manip » ou « Refaire la démonstration » rendent la manip, le bouton de la page rend le cours.
 */
export interface QuestionLabo {
  q: string; choix: string[]; bonne: number; explication?: string;
  enonce_dit?: string; enonce_audio?: string; explication_dit?: string; explication_audio?: string;
}
export interface EvaluationLabo {
  manip: string; titre: string; questions: QuestionLabo[];
  /** réaction d'un premier essai faux (« réfléchis encore ») */
  essai?: ReactionPreparee;
  /** bilan dit : `bon` (≥ 75 %), `moyen` (≥ 50 %), `faible` */
  bilan?: Partial<Record<'bon' | 'moyen' | 'faible', ReactionPreparee>>;
}

/** Les messages de la manip ouverte dans `cadre` : fermeture demandée (menu « Toutes les manips ») et évaluation. */
export function useMessagesDuLabo(actif: boolean, cadre: RefObject<HTMLIFrameElement | null>, { onFermer, onEvaluation }: {
  onFermer: () => void; onEvaluation: (e: EvaluationLabo) => void;
}) {
  const rappels = useRef({ onFermer, onEvaluation });
  rappels.current = { onFermer, onEvaluation };
  useEffect(() => {
    if (!actif) return;
    const surMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || !e.data || (cadre.current && e.source !== cadre.current.contentWindow)) return;
      if (e.data.labo === 'fermer') rappels.current.onFermer();
      if (e.data.labo === 'evaluation' && Array.isArray(e.data.questions) && e.data.questions.length) rappels.current.onEvaluation(e.data as EvaluationLabo);
    };
    addEventListener('message', surMessage);
    return () => removeEventListener('message', surMessage);
  }, [actif, cadre]);
}

/** Dire à la manip de faire quelque chose (après l'évaluation : rejouer la démo, montrer l'essentiel). */
export function envoyerALaManip(cadre: HTMLIFrameElement | null, message: Record<string, unknown>) {
  try { cadre?.contentWindow?.postMessage({ labo: 'parent', ...message }, location.origin); } catch { /* manip déjà fermée */ }
}

const reaction = (parole?: string, ecrit?: string, audio?: string): ReactionPreparee => ({ parole: parole || '', ecrit: ecrit || '', audio: audio || undefined });

function questionDuCours(e: EvaluationLabo, x: QuestionLabo, i: number): Q {
  const essai = e.essai || reaction('', 'Pas tout à fait. Réfléchis encore, tu as un deuxième essai.');
  const reponses: ReponsesPreparees = {};
  x.choix.forEach((_, j) => {
    reponses[String(j)] = j === x.bonne
      ? { juste: reaction(x.explication_dit, 'Juste !', x.explication_audio) }
      : { '1': essai, '2': reaction(x.explication_dit, 'Voici la bonne réponse.', x.explication_audio) };
  });
  return { id: `${e.manip}:${i}`, type: 'qcm', prompt: x.q, options: x.choix, correct: x.bonne, explanation: x.explication,
    enonce_dit: x.enonce_dit, enonce_audio: x.enonce_audio, reponses };
}

export default function EvaluationDeLaManip({ evaluation, onRevenir, onRefaireDemo, libelleSortie, onSortir }: {
  evaluation: EvaluationLabo;
  /** fermer l'évaluation : la manip reste là, dans son état */
  onRevenir: () => void;
  onRefaireDemo: () => void;
  /** le bouton de la page (« Retour au cours ») : facultatif */
  libelleSortie?: string; onSortir?: () => void;
}) {
  const qs = useMemo(() => evaluation.questions.map((x, i) => questionDuCours(evaluation, x, i)), [evaluation]);
  const [i, setI] = useState(0);
  const [bilan, setBilan] = useState({ premier: 0, total: 0 });
  const termine = i >= qs.length;
  const r = qs[Math.min(i, qs.length - 1)];
  useEffect(() => () => taire(), []);

  const part = bilan.total ? bilan.premier / bilan.total : 0;
  const niveau: 'bon' | 'moyen' | 'faible' = part >= 0.75 ? 'bon' : part >= 0.5 ? 'moyen' : 'faible';
  useEffect(() => {
    if (!termine) return;
    try { localStorage.setItem(`labQuiz:${evaluation.manip}`, JSON.stringify({ bons: bilan.premier, total: bilan.total, date: Date.now() })); } catch { /* stockage refusé */ }
    const dit = evaluation.bilan?.[niveau];
    if (dit && (dit.audio || dit.parole)) { const id = window.setTimeout(() => jouerReaction(dit), 400); return () => window.clearTimeout(id); }
  }, [termine]); // eslint-disable-line react-hooks/exhaustive-deps

  const resultat = (res: ResultatQuestion) => setBilan(b => ({ premier: b.premier + (res.correct === true ? 1 : 0), total: b.total + 1 }));
  const texteBilan = niveau === 'bon' ? 'Bravo, tu as bien compris l’expérience.' : niveau === 'moyen'
    ? 'C’est presque ça : revois ce qu’il faut retenir.' : 'Revoyons-la ensemble : refais la démonstration, puis réessaie.';

  return (
    <div className="relative flex h-full min-h-0 flex-col gap-4 overflow-y-auto rounded-2xl border border-indigo-400/25 bg-gradient-to-br from-[#15153d] via-[#0e0e2a] to-[#070718] shadow-2xl shadow-indigo-950/50 p-5 text-white md:p-7 court:gap-2 court:p-3"
      data-evaluation-labo={evaluation.manip}>
      <button type="button" onClick={() => { taire(); onRevenir(); }} title="Revenir à la manip" aria-label="Revenir à la manip"
        className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-lg text-white/95 hover:bg-white/20 hover:text-white court:right-1.5 court:top-1.5 court:h-7 court:w-7 court:text-base">×</button>
      <div className="flex flex-wrap items-center gap-2 pr-10 text-xs text-white/85" style={{ fontFamily: 'system-ui, sans-serif' }}>
        <span className="rounded-full bg-emerald-300/15 px-2.5 py-1 text-emerald-100">🧪 Évaluation de la manip</span>
        <span className="rounded-full bg-white/10 px-2.5 py-1">{termine ? qs.length : i + 1}/{qs.length}</span>
        <span className="flex gap-0.5">{qs.map((_, k) => <span key={k} className={`h-1.5 w-4 rounded-full ${k < i ? 'bg-emerald-300/70' : k === i ? 'bg-cyan-300' : 'bg-white/20'}`} />)}</span>
      </div>
      {!termine && (
        <>
          <p className="text-sm text-white/85" style={{ fontFamily: 'system-ui, sans-serif' }}>{evaluation.titre}</p>
          <QuestionMemoire key={r.id} mode="evaluation" question={r} titre={evaluation.titre} reponses={r.reponses} onJouer={jouerReaction}
            onResultat={resultat} onSuite={() => setI(k => k + 1)} libelleSuite={i + 1 < qs.length ? 'Suite →' : 'Voir le bilan →'} />
        </>
      )}
      {termine && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <p className="text-3xl" style={{ fontFamily: CRAIE, color: '#e0e7ff' }}>
            {bilan.premier === bilan.total ? 'Tout juste du premier coup 👏' : `${bilan.premier} sur ${bilan.total} justes du premier coup`}
          </p>
          <p className="max-w-md text-sm text-white/85" style={{ fontFamily: 'system-ui, sans-serif' }}>{texteBilan}</p>
          <div className="flex flex-wrap items-center justify-center gap-2" style={{ fontFamily: 'system-ui, sans-serif' }}>
            {niveau !== 'bon' && (
              <button type="button" onClick={() => { taire(); onRefaireDemo(); }}
                className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold hover:bg-white/20">▶ Refaire la démonstration</button>
            )}
            <button type="button" onClick={() => { taire(); onRevenir(); }}
              className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold hover:bg-white/20">🧪 Revenir à la manip</button>
            {onSortir && (
              <button type="button" autoFocus onClick={() => { taire(); onSortir(); }}
                className="rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-7 py-3 text-base font-bold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-400 hover:to-cyan-400">{libelleSortie || 'Terminer'}</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
