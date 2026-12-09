/**
 * Où en est l'élève, en mots (09/12/2026) : notions sues, à consolider, à revoir — les mêmes nombres partout, tirés du
 * profil unique. Pas de pourcentage sans sens ni de « 0/20 » : la note ne s'affiche que lorsqu'elle veut dire quelque chose.
 */
import { noteEnMots, type ResumeProfil } from '../../services/profilEleve';

const pluriel = (n: number, un: string, plusieurs: string) => (n > 1 ? plusieurs : un);

/** `colonne` : dans la colonne « Maintenant » de l'accueil, deux par ligne et plus serré */
export default function ResumeSuivi({ resume, avecNote = true, colonne = false }: { resume: ResumeProfil; avecNote?: boolean; colonne?: boolean }) {
  const cartes = [
    { n: resume.sues, mot: pluriel(resume.sues, 'notion sue', 'notions sues'), couleur: 'text-emerald-300', fond: 'border-emerald-400/15 bg-emerald-500/[0.06]' },
    { n: resume.a_consolider, mot: 'à consolider', couleur: 'text-amber-300', fond: 'border-amber-400/15 bg-amber-500/[0.06]' },
    { n: resume.a_revoir, mot: 'à revoir', couleur: 'text-rose-300', fond: 'border-rose-400/15 bg-rose-500/[0.06]' },
  ];
  return (
    <div data-suivi="resume" className={`grid ${colonne ? 'grid-cols-2 gap-2 [&>div]:py-1.5 [&_p:first-child]:text-2xl' : `gap-3 ${avecNote ? 'grid-cols-2 sm:grid-cols-4 [@media(max-height:480px)]:grid-cols-4' : 'grid-cols-3'}`}`}>
      {cartes.map((c) => (
        <div key={c.mot} className={`rounded-2xl border px-3 py-3 text-center [@media(max-height:480px)]:py-1.5 ${c.fond}`}>
          <p className={`text-3xl font-black tabular-nums ${c.couleur}`}>{c.n}</p>
          <p className="mt-0.5 text-[15px] font-semibold text-white/70">{c.mot}</p>
        </div>
      ))}
      {avecNote && (
        <div className="rounded-2xl border border-cyan-400/15 bg-cyan-500/[0.06] px-3 py-3 text-center">
          <p className="text-3xl font-black tabular-nums text-cyan-300">
            {resume.note20 != null ? <>{noteEnMots(resume.note20)}<span className="text-lg text-cyan-300/60">/20</span></> : '—'}
          </p>
          <p className="mt-0.5 text-[15px] font-semibold text-white/70">{resume.note20 != null ? 'ma note' : 'pas encore de note'}</p>
        </div>
      )}
    </div>
  );
}
