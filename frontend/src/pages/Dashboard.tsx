/**
 * L'accueil de l'élève (refait le 09/12/2026 : « rendre le système plus simple », « ce que l'élève doit voir »).
 *
 * Trois choses, dans l'ordre, et rien d'autre :
 *   1. ce qu'il fait maintenant — UNE prochaine étape, tirée de son profil (services/profilEleve.ts) ;
 *   2. où il en est — notions sues, à consolider, à revoir, en mots ; ce qu'il lui reste à reprendre ; ses cours ;
 *   3. les quatre portes : cours, exercices, examens du national, tuteur.
 * Il n'y a plus de page « Mes progrès » : elle montrait la même chose (fondue ici, /progress renvoie à l'accueil).
 * Avant : quatre moteurs de « quoi faire » (ancien plan d'étude, diagnostic, profil, mode libre), deux moyennes
 * différentes sur le même écran et un « Parcours % » que le mode cours ne faisait jamais bouger.
 */
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { BookOpen, ChevronRight, FileCheck2, MessageCircle, PencilLine } from 'lucide-react';
import { getExamCountdown } from '../services/api';
import { lireProfil, type Profil } from '../services/profilEleve';
import { useAuthStore } from '../stores/authStore';
import MoalimShell from '../components/MoalimShell';
import StudentNavigation from '../components/StudentNavigation';
import MobileBottomNav from '../components/MobileBottomNav';
import BanniereRappels from '../components/course/memoire/BanniereRappels';
import ProchaineEtape from '../components/suivi/ProchaineEtape';
import ResumeSuivi from '../components/suivi/ResumeSuivi';
import DetailSuivi from '../components/suivi/DetailSuivi';
import CoursDuSoir from '../components/suivi/CoursDuSoir';

const PORTES: Array<{ icon: LucideIcon; titre: string; detail: string; path: string; couleur: string }> = [
  { icon: BookOpen, titre: 'Mes cours', detail: 'Le cours au tableau, pas à pas.', path: '/courses', couleur: 'from-indigo-500 to-violet-500' },
  { icon: PencilLine, titre: 'Exercices', detail: 'Guidés, corrigés tout de suite.', path: '/exercices', couleur: 'from-emerald-500 to-teal-500' },
  { icon: FileCheck2, titre: 'Examens du national', detail: 'Les vrais sujets du bac.', path: '/exam', couleur: 'from-amber-500 to-orange-500' },
  { icon: MessageCircle, titre: 'Mon tuteur', detail: 'Pose ta question, il t’explique.', path: '/tutor', couleur: 'from-cyan-500 to-sky-500' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const student = useAuthStore((state) => state.student);
  const [profil, setProfil] = useState<Profil | null | undefined>(undefined);
  const [jours, setJours] = useState(0);

  const charger = useCallback(() => { lireProfil().then(setProfil).catch(() => setProfil(null)); }, []);
  useEffect(() => {
    charger();
    getExamCountdown().then((r) => setJours(Number(r?.data?.days_remaining || 0))).catch(() => null);
  }, [charger]);

  const prenom = (student?.full_name || '').trim().split(/\s+/)[0];
  const heure = new Date().getHours();
  const salut = heure < 12 ? 'Bonjour' : heure < 18 ? 'Bon après-midi' : 'Bonsoir';
  const resume = profil?.resume;

  return (
    <MoalimShell>
      <StudentNavigation active="today" />
      <main className="mx-auto max-w-5xl space-y-6 px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-10 [@media(max-height:480px)]:space-y-3 [@media(max-height:480px)]:pt-2">
        <section className="flex flex-wrap items-end justify-between gap-3">
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl [@media(max-height:480px)]:text-lg">{salut}{prenom ? `, ${prenom}` : ''}</h1>
          {jours > 0 && (
            <p className="rounded-full border border-white/10 bg-white/[0.05] px-4 py-1.5 text-[15px] font-semibold text-white/70 [@media(max-height:480px)]:py-0.5">
              Le bac est dans <span className="font-black text-white">{jours} jours</span>
            </p>
          )}
        </section>

        {/* Les rappels espacés dus pour CET élève (badge, bannière à son heure) : un geste ouvre le rappel. */}
        <BanniereRappels />

        {profil === undefined ? (
          <div className="h-40 animate-pulse rounded-[28px] bg-white/[0.04]" />
        ) : profil ? (
          <ProchaineEtape profil={profil} sansRappel onChange={charger} />
        ) : (
          <section className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6">
            <h2 className="text-xl font-black text-white">Ton suivi ne répond pas pour le moment</h2>
            <p className="mt-1 text-[15px] text-white/60">Tu peux travailler normalement : tes réponses sont gardées.</p>
            <button type="button" onClick={charger} className="mt-3 text-[15px] font-bold text-cyan-300 hover:text-cyan-200">Réessayer</button>
          </section>
        )}

        {profil && <CoursDuSoir onChange={charger} />}

        {profil && resume && !resume.nouveau && (
          <>
            <section className="rounded-3xl border border-white/[0.07] bg-white/[0.035] p-4 sm:p-5">
              <h2 className="mb-3 text-lg font-black text-white">Où j’en suis</h2>
              <ResumeSuivi resume={resume} />
            </section>
            <DetailSuivi profil={profil} />
          </>
        )}

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PORTES.map((porte) => {
            const Icone = porte.icon;
            return (
              <button key={porte.path} type="button" onClick={() => navigate(porte.path)}
                className="group flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4 text-left transition hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/[0.06]">
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${porte.couleur} shadow-lg`}>
                  <Icone className="h-5 w-5 text-white" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-bold text-white">{porte.titre}</span>
                  <span className="mt-0.5 block text-[15px] leading-5 text-white/50">{porte.detail}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-white/25 transition group-hover:translate-x-0.5 group-hover:text-white/60" />
              </button>
            );
          })}
        </section>
      </main>
      <MobileBottomNav active="today" />
    </MoalimShell>
  );
}
