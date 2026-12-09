/**
 * Banc d'essai (dev seulement, /dev/suivi) : ce que chaque type d'élève VOIT de son suivi — 09/12/2026.
 *
 * Le VRAI écran d'accueil (qui porte tout le suivi) avec un serveur simulé : le profil de chaque scénario a été calculé par
 * le vrai code du serveur (`backend/scripts/scenarios_suivi.py sortie.json` → `suivi_scenarios.json`). On choisit un
 * élève en haut ; rien n'est écrit nulle part.
 *
 * Régénérer après un changement des règles du suivi :
 *   cd backend && python scripts/scenarios_suivi.py ../frontend/src/dev/suivi_scenarios.json
 */
import { useState } from 'react';
import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import api from '../services/api';
import Dashboard from '../pages/Dashboard';
import ProchaineEtape from '../components/suivi/ProchaineEtape';
import type { Profil } from '../services/profilEleve';
import scenarios from './suivi_scenarios.json';

type Scenario = { qui: string; defaut: string; profil: Profil | null; planning: Record<string, unknown> | null };
const SCENARIOS = scenarios as unknown as Record<string, Scenario>;
const NOMS = Object.keys(SCENARIOS);

let courant = NOMS[0];

const reponse = (config: InternalAxiosRequestConfig, data: unknown): AxiosResponse =>
  ({ data, status: 200, statusText: 'OK', headers: {}, config });

const serveurSimule: AxiosAdapter = async (config) => {
  const url = config.url || '';
  if (url.includes('/course-player/profil')) return reponse(config, SCENARIOS[courant].profil);
  // le planning du scénario ; un réglage renvoie le même (rien n'est écrit), l'IA ajoute sa phrase
  if (url.includes('/course-player/planning/ia')) return reponse(config, { ...SCENARIOS[courant].planning, explication: 'Banc d’essai : ici Moalim dirait ce qu’il a changé.' });
  if (url.includes('/course-player/planning')) return reponse(config, SCENARIOS[courant].planning);
  if (url.includes('/exam-countdown')) return reponse(config, { days_remaining: 174 });
  if (url.includes('/exam/my-stats')) return reponse(config, { total_questions_answered: courant === 'exercices_rates' ? 4 : 0 });
  if (url.includes('/course-player/catalog')) return reponse(config, { subjects: [], total_courses: 0 });
  return reponse(config, {});
};
api.defaults.adapter = serveurSimule;

// les rappels de l'accueil passent par fetch : aucun rappel dans la bannière, le banc montre la prochaine étape
const fetchOriginal = window.fetch.bind(window);
window.fetch = async (entree: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof entree === 'string' ? entree : entree instanceof URL ? entree.href : entree.url;
  if (url.includes('/api/')) {
    return new Response(JSON.stringify(url.includes('/memoire/accueil')
      ? { badge: 0, dus: {}, notification: null, heure: 18, heure_habituelle: null, preferences: { heure: null, coupees: false }, ignorees: 0 }
      : {}), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  return fetchOriginal(entree, init);
};

export default function SuiviAudit() {
  const [nom, setNom] = useState(new URLSearchParams(window.location.search).get('eleve') || NOMS[0]);
  const [ecran, setEcran] = useState(new URLSearchParams(window.location.search).get('ecran') || 'accueil');
  courant = SCENARIOS[nom] ? nom : NOMS[0];
  const s = SCENARIOS[courant];

  return (
    <div>
      <div data-suivi="banc" className="sticky top-0 z-[60] flex flex-wrap items-center gap-2 border-b border-amber-300/30 bg-[#1b1503] px-3 py-2 text-[15px] text-amber-100">
        <strong>Élève :</strong>
        <select value={courant} onChange={(e) => setNom(e.target.value)} className="rounded bg-black/40 px-2 py-1">
          {NOMS.map((n) => <option key={n} value={n}>{n}{SCENARIOS[n].defaut ? ' ⚠' : ''}</option>)}
        </select>
        {['accueil', 'fin'].map((e) => (
          <button key={e} type="button" onClick={() => setEcran(e)}
            className={`rounded px-3 py-1 font-bold ${ecran === e ? 'bg-amber-300 text-black' : 'bg-white/10'}`}>
            {e === 'accueil' ? 'Accueil' : 'Fin d’activité'}
          </button>
        ))}
        <span className="min-w-0 flex-1 truncate text-amber-100/70">{s.qui}</span>
        {s.defaut && <span className="rounded bg-rose-500/30 px-2 py-0.5">Défaut : {s.defaut}</span>}
      </div>
      {/* la clé remonte l'écran : il relit le profil de l'élève choisi */}
      {ecran === 'accueil' && <Dashboard key={courant} />}
      {ecran === 'fin' && (
        <div key={courant} className="mx-auto max-w-lg space-y-3 bg-[#0d1c29] p-6">
          <p className="text-[15px] text-white/70">La ligne affichée à la fin d’un cours, d’une séance, d’un exercice, d’un examen :</p>
          <ProchaineEtape compact titre="Et maintenant" />
        </div>
      )}
    </div>
  );
}
