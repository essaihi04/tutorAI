/**
 * L'accueil de l'élève : une seule page, trois colonnes, sans défilement sur ordinateur (10/12/2026, l'utilisateur :
 * « mettre le tout dans une seule page sans défilement, en colonnes », avec un calendrier des cours et des cartes).
 *
 *   Maintenant  |        Le calendrier du mois        |  Mes cours
 *   ------------+-------------------------------------+------------------
 *   prochaine   | chaque soir de cours, sa matière ;  | cartes avec leur
 *   étape,      | vacances, devoirs surveillés ; le   | progression, les
 *   rappels,    | réglage à la place de la grille     | derniers d'abord
 *   où j'en suis|                                     |
 *
 * Tout vient du profil unique (services/profilEleve.ts) et du planning (services/planning_eleve.py côté serveur).
 * Il n'y a plus de page « Mes progrès » (/progress renvoie ici) ni de portes vers les modes : elles sont dans le menu.
 * Téléphone : en portrait les colonnes s'empilent (maintenant, calendrier, cours) et la page défile ; en paysage,
 * « maintenant » et le calendrier sont côte à côte.
 */
import { useCallback, useEffect, useState } from 'react';
import { getExamCountdown } from '../services/api';
import { lireProfil, type Profil } from '../services/profilEleve';
import { useAuthStore } from '../stores/authStore';
import MoalimShell from '../components/MoalimShell';
import StudentNavigation from '../components/StudentNavigation';
import MobileBottomNav from '../components/MobileBottomNav';
import BanniereRappels from '../components/course/memoire/BanniereRappels';
import ProchaineEtape from '../components/suivi/ProchaineEtape';
import ResumeSuivi from '../components/suivi/ResumeSuivi';
import CalendrierDuSoir from '../components/suivi/CalendrierDuSoir';
import MesCours from '../components/suivi/MesCours';

export default function Dashboard() {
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
      {/* ordinateur : la page tient dans l'écran (4rem = la barre du haut), chaque colonne défile seule si besoin */}
      <main data-suivi="accueil"
        className="mx-auto grid max-w-7xl gap-3 px-3 pb-24 pt-3 sm:px-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:pb-3 lg:h-[calc(100vh-4rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)_minmax(0,1fr)] lg:overflow-hidden">
        <section data-suivi="maintenant" className="flex min-h-0 flex-col gap-3 lg:overflow-y-auto">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h1 className="text-xl font-black tracking-tight text-white">{salut}{prenom ? `, ${prenom}` : ''}</h1>
            {jours > 0 && <p className="text-[15px] text-white/60">Bac dans <span className="font-black text-white">{jours} j</span></p>}
          </div>

          {profil === undefined ? (
            <div className="h-40 animate-pulse rounded-2xl bg-white/[0.04]" />
          ) : profil ? (
            <ProchaineEtape profil={profil} colonne sansRappel onChange={charger} />
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
              <h2 className="text-lg font-black text-white">Ton suivi ne répond pas pour le moment</h2>
              <p className="mt-1 text-[15px] text-white/60">Tu peux travailler normalement : tes réponses sont gardées.</p>
              <button type="button" onClick={charger} className="mt-2 text-[15px] font-bold text-cyan-300 hover:text-cyan-200">Réessayer</button>
            </div>
          )}

          {/* Les rappels espacés dus pour CET élève (badge, bannière à son heure) : un geste ouvre le rappel. */}
          <BanniereRappels />

          {resume && !resume.nouveau && (
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-3">
              <h2 className="mb-2 text-lg font-black text-white">Où j’en suis</h2>
              <ResumeSuivi resume={resume} colonne />
            </div>
          )}
        </section>

        {profil ? <CalendrierDuSoir onChange={charger} /> : <div className="hidden sm:block" />}

        <div className="flex min-h-0 flex-col sm:col-span-2 lg:col-span-1">
          {profil && <MesCours profil={profil} />}
        </div>
      </main>
      <MobileBottomNav active="today" />
    </MoalimShell>
  );
}
