import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import MoalimShell, { MoalimLogo } from '../components/MoalimShell';

/**
 * L'adresse demandée n'existe pas (10 décembre 2026).
 *
 * Avant, toute adresse inconnue renvoyait à la page d'accueil sans un mot : un élève connecté qui suivait un vieux
 * lien se retrouvait sur la vitrine, comme déconnecté, sans savoir pourquoi. Ici on le lui dit, et on lui rend
 * le chemin de ses cours (ou de la connexion s'il n'a pas de séance ouverte).
 */
export default function Introuvable() {
  const connecte = useAuthStore((s) => s.isAuthenticated);
  const { pathname } = useLocation();
  return (
    <MoalimShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <Link to="/"><MoalimLogo /></Link>
      </div>
      <div className="flex min-h-[calc(100dvh-80px)] items-center justify-center px-4 py-10">
        <div className="w-full max-w-md text-center">
          <p className="text-2xl text-white" dir="rtl" lang="ar">هاد الصفحة ما كايناش</p>
          <h1 className="mt-2 text-3xl font-black sm:text-4xl">Page <span className="gradient-text">introuvable</span></h1>
          <p className="mt-3 text-base text-white/65">
            L'adresse <span className="break-all font-mono text-white/85">{pathname.slice(0, 80)}</span> n'existe pas ou a changé.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link to={connecte ? '/dashboard' : '/login'}
              className="inline-flex min-h-11 items-center rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-6 py-2 text-base font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-400 hover:to-cyan-400">
              {connecte ? 'Retour à mes cours' : 'Me connecter'}
            </Link>
            <Link to="/" className="inline-flex min-h-11 items-center rounded-full border border-white/25 px-6 py-2 text-base text-white/90 transition hover:bg-white/10">
              Page d'accueil
            </Link>
          </div>
        </div>
      </div>
    </MoalimShell>
  );
}
