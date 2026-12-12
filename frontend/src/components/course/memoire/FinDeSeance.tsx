import { useEffect, useRef } from 'react';
import { CRAIE } from './QuestionMemoire';
import { noter, type SeanceCours } from './api';

/**
 * La fin d'une séance (3 blocs, 25–30 min) ou la pause demandée par la saturation : une phrase chaleureuse, ce qui
 * vient ensuite, et la pause. L'élève reprendra là où il s'est arrêté (`progression().reprise` côté serveur).
 * Note `seance_fin` (durée, complète ou non) une seule fois.
 */
export default function FinDeSeance({ coursId, seance, seances, debutMs, raison = 'fin', onPause, onContinuer }: {
  coursId: string; seance: number; seances: SeanceCours[]; debutMs?: number; raison?: 'fin' | 'saturation';
  onPause: () => void; onContinuer?: () => void;
}) {
  const note = useRef(false);
  const s = seances[seance];
  const suivante = seances[seance + 1];
  const dureeMin = debutMs ? Math.max(1, Math.round((Date.now() - debutMs) / 60000)) : null;
  useEffect(() => {
    if (note.current || !s) return;
    note.current = true;
    void noter({ evenement: 'seance_fin', cours_id: coursId, seance_id: s.id, seance_index: seance, complete: raison === 'fin',
      duree_s: debutMs ? Math.round((Date.now() - debutMs) / 1000) : undefined, cause: raison === 'saturation' ? 'saturation' : undefined });
  }, [coursId, s, seance, raison, debutMs]);

  const pause = () => { void noter({ evenement: 'pause', cours_id: coursId, seance_id: s?.id, seance_index: seance, action: raison }); onPause(); };

  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center gap-5 rounded-2xl border border-indigo-400/25 bg-gradient-to-br from-[#15153d] via-[#0e0e2a] to-[#070718] shadow-2xl shadow-indigo-950/50 p-6 text-center text-white">
      <p className="text-4xl">{raison === 'fin' ? '🌿' : '☕'}</p>
      <p className="max-w-xl text-3xl leading-snug" style={{ fontFamily: CRAIE, color: '#e0e7ff' }}>
        {raison === 'fin'
          ? `Séance ${seance + 1} terminée${dureeMin ? ` en ${dureeMin} min` : ''} : beau travail, ce que tu as écrit et retrouvé va rester.`
          : 'On s’arrête là pour l’instant : ton cerveau a besoin de ranger ce qu’il a appris.'}
      </p>
      <div className="max-w-md rounded-xl bg-white/[0.05] border border-white/10 px-4 py-3 text-sm text-white/95" style={{ fontFamily: 'system-ui, sans-serif' }}>
        {suivante || raison === 'saturation' ? (
          <>
            <p className="font-semibold uppercase tracking-wide text-indigo-300">Ensuite</p>
            <p className="mt-1 font-semibold text-white">
              {raison === 'saturation' ? `La suite de la séance ${seance + 1}${s?.titre ? ` — ${s.titre}` : ''}` : `Séance ${seance + 2}/${seances.length}${suivante?.titre ? ` — ${suivante.titre}` : ''}`}
            </p>
            <p className="mt-1 text-white/85">Tu reprendras exactement ici. Tes rappels t’attendent sur l’accueil.</p>
          </>
        ) : <p className="text-white">C’était la dernière séance du chapitre. Les rappels des prochains jours, sur l’accueil, garderont tout ça en mémoire.</p>}
      </div>
      <button type="button" autoFocus onClick={pause}
        className="rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-8 py-3 text-base font-bold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-400 hover:to-cyan-400" style={{ fontFamily: 'system-ui, sans-serif' }}>
        ☕ Faire la pause
      </button>
      {onContinuer && suivante && raison === 'fin' && (
        <button type="button" onClick={onContinuer} className="text-xs text-white/85 underline underline-offset-4 hover:text-white" style={{ fontFamily: 'system-ui, sans-serif' }}>
          Je continue quand même
        </button>
      )}
    </div>
  );
}
