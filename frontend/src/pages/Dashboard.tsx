/**
 * L'accueil de l'élève, en trois blocs l'un sous l'autre ; la page défile verticalement (09/12/2026, l'utilisateur :
 * « les afficher par bloc : premièrement le parcours, en dessous le calendrier, et enfin mes cours avec défilement
 * vertical » — avant : trois colonnes sans défilement).
 *
 *   1. Mon parcours : la route du bac (l'élève qui marche vers le diplôme), les rappels dessous | la prochaine étape
 *   2. Le calendrier du mois : les soirs de cours, les vacances, les devoirs, le bac ; le réglage
 *   3. Mes cours : les cartes avec leur progression, les derniers d'abord, dans une zone qui défile
 *
 * Tout vient du profil unique (services/profilEleve.ts) et du planning (services/planning_eleve.py côté serveur).
 * Il n'y a plus de page « Mes progrès » (/progress renvoie ici) ni de portes vers les modes : elles sont dans le menu.
 * Téléphone : tout s'empile dans le même ordre.
 */
import { useCallback, useEffect, useState } from 'react';
import { lireProfil, type Profil } from '../services/profilEleve';
import { useAuthStore } from '../stores/authStore';
import MoalimShell from '../components/MoalimShell';
import StudentNavigation from '../components/StudentNavigation';
import MobileBottomNav from '../components/MobileBottomNav';
import BanniereRappels from '../components/course/memoire/BanniereRappels';
import ProchaineEtape from '../components/suivi/ProchaineEtape';
import RouteBac from '../components/suivi/RouteBac';
import CalendrierDuSoir from '../components/suivi/CalendrierDuSoir';
import MesCours from '../components/suivi/MesCours';

export default function Dashboard() {
  const student = useAuthStore((state) => state.student);
  const [profil, setProfil] = useState<Profil | null | undefined>(undefined);

  const charger = useCallback(() => { lireProfil().then(setProfil).catch(() => setProfil(null)); }, []);
  useEffect(() => {
    charger();
  }, [charger]);

  const prenom = (student?.full_name || '').trim().split(/\s+/)[0];
  const heure = new Date().getHours();
  const salut = heure < 12 ? 'Bonjour' : heure < 18 ? 'Bon après-midi' : 'Bonsoir';
  const resume = profil?.resume;

  return (
    <MoalimShell>
      <StudentNavigation active="today" />
      <main data-suivi="accueil" className="mx-auto flex max-w-5xl flex-col gap-4 px-3 pb-24 court:pb-14 pt-3 court:pt-2 sm:px-5 md:pb-6">
        {/* 1. Mon parcours : la route du bac (« Où j'en suis » est dans son détail), et à côté ce qu'il faut faire */}
        <section data-suivi="maintenant" className="grid items-start gap-3 md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] [@media(max-height:480px)]:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          {/* à gauche : la route, et juste dessous les rappels dus (ils occupent l'espace laissé sous la route) */}
          <div className="flex min-w-0 flex-col gap-3">
            <RouteBac prenom={prenom} salut={salut} resume={resume} />
            {/* Les rappels espacés dus pour CET élève (badge, bannière à son heure) : un geste ouvre le rappel. */}
            <BanniereRappels />
          </div>
          <div className="flex min-w-0 flex-col gap-3">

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

          </div>
        </section>

        {/* 2. Le calendrier du mois */}
        {profil && <CalendrierDuSoir onChange={charger} />}

        {/* 3. Mes cours, dans une zone qui défile verticalement */}
        {profil && <MesCours profil={profil} enBloc />}
      </main>
      <MobileBottomNav active="today" />
    </MoalimShell>
  );
}
