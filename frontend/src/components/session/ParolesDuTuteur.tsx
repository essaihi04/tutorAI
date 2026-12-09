import { useEffect, useRef, useState } from 'react';

/**
 * (09/12/2026, l'utilisateur) « Ajoute en haut du tuteur, par défaut, les phrases qu'il dit ; et ce que l'élève dit
 * au micro, transcrit par MoulSot. » Dans la salle du mode libre, la discussion est dans un tiroir fermé : l'élève
 * entendait le professeur sans pouvoir le lire, et ne voyait pas ce que le micro avait compris de sa phrase.
 *
 * Le panneau tient en haut de la colonne du tuteur (`--colonne-tuteur`), au-dessus de lui : la phrase de l'élève
 * (🎙 si elle vient du micro), puis ce que le professeur dit, qui défile pendant qu'il l'écrit. Affiché par défaut ;
 * l'élève peut le replier, son choix est gardé.
 */
interface Props {
  /** Ce que le professeur dit (dernière réponse, ou le salut d'ouverture). */
  texte: string;
  /** La dernière phrase de l'élève ('' avant qu'il ait parlé). */
  question: string;
  /** La phrase vient du micro : c'est la transcription de MoulSot. */
  parVoix: boolean;
  /** Le professeur prépare sa réponse. */
  enCours: boolean;
}

const CLE = 'libreParolesVisibles';

export default function ParolesDuTuteur({ texte, question, parVoix, enCours }: Props) {
  const [visible, setVisible] = useState(() => {
    try { return localStorage.getItem(CLE) !== '0'; } catch { return true; }
  });
  const fin = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try { localStorage.setItem(CLE, visible ? '1' : '0'); } catch { /* stockage refusé : le choix vaut pour la page */ }
  }, [visible]);
  // le texte s'écrit pendant que le professeur parle : la dernière phrase reste sous les yeux
  useEffect(() => {
    const boite = fin.current?.parentElement;
    if (boite) boite.scrollTop = boite.scrollHeight;
  }, [texte, visible]);

  if (!texte.trim() && !question.trim() && !enCours) return null;

  if (!visible) {
    return (
      <button
        type="button"
        onClick={() => setVisible(true)}
        data-paroles-tuteur="replie"
        className="absolute z-[78] top-2 right-1 h-8 px-3 rounded-full text-[15px] court:text-[13px] text-white/85 bg-[#0f2219]/92 border border-white/20 hover:bg-white/10 shadow-lg shadow-black/40 transition"
        title="Afficher ce que le professeur dit"
        aria-expanded={false}
      >
        💬 Texte
      </button>
    );
  }

  return (
    <section
      data-paroles-tuteur="ouvert"
      aria-label="Ce que le professeur dit"
      className="absolute z-[78] top-2 right-1 w-[calc(var(--colonne-tuteur)-6px)] max-h-[40%] court:max-h-[90px] flex flex-col rounded-xl bg-[#0f2219]/92 border border-white/20 shadow-lg shadow-black/40 backdrop-blur-sm overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="shrink-0 flex items-center justify-between gap-1 px-2 h-6 court:h-5 text-[11px] text-white/55 hover:text-white bg-white/5 border-b border-white/10 transition"
        title="Replier le texte"
        aria-expanded
      >
        <span>Le prof dit</span><span aria-hidden>▾</span>
      </button>
      <div className="min-h-0 overflow-y-auto scrollbar-thin px-2 py-1.5 space-y-1.5 text-[15px] court:text-[13px] leading-snug">
        {question.trim() && (
          <p
            dir="auto"
            className="text-emerald-200/90 border-b border-white/10 pb-1.5 line-clamp-4"
            title={parVoix ? 'Ce que le micro a compris (MoulSot)' : 'Ce que tu as écrit'}
            data-paroles-eleve={parVoix ? 'voix' : 'ecrit'}
          >
            <span aria-hidden>{parVoix ? '🎙 ' : '✍️ '}</span>{question.trim()}
          </p>
        )}
        {texte.trim() ? (
          <p dir="auto" className="text-white/95 whitespace-pre-wrap" data-paroles-prof>{texte.trim()}</p>
        ) : enCours ? (
          <p className="text-white/50" aria-live="polite">…</p>
        ) : null}
        <div ref={fin} />
      </div>
    </section>
  );
}
