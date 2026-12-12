import { useEffect, useState } from 'react';
import api from '../../services/api';

/**
 * (11/12/2026, l’utilisateur) Entrée dans le mode libre : la voix du prof tourne sur une carte louée qui dort quand
 * personne ne parle (relais moalim-relais-voix, réveil ~1 min). On la réveille ici ; si elle est déjà prête, rien ne
 * s’affiche. Sinon un écran d’attente reste jusqu’à ce que la voix soit prête, pour que le premier mot du prof soit
 * dit avec sa vraie voix. L’élève peut passer (« Commencer sans attendre ») : le site garde alors ses voix de secours.
 */
const ATTENDU_S = 60;     // réveil mesuré : 50 à 70 s
const ABANDON_S = 240;    // au-delà, le backend tient la carte pour en panne et prend le secours

type Etat = 'verif' | 'reveil' | 'fini';

export default function ReveilDuProf() {
  const [etat, setEtat] = useState<Etat>('verif');
  const [secondes, setSecondes] = useState(0);

  useEffect(() => {
    let fini = false;
    const debut = Date.now();
    let minuteur: ReturnType<typeof setTimeout> | undefined;
    const demander = async () => {
      if (fini) return;
      let reponse = '';
      try {
        const r = await api.post('/tts-kaggle/reveil?seance=1');
        reponse = String(r.data?.etat || '');
      } catch { /* hors ligne ou session expirée : on n’attend pas */ }
      if (fini) return;
      const ecoule = (Date.now() - debut) / 1000;
      // prête : pas d’écran. « eteint » après le premier appel, ou erreur : pas de voix directe, on n’attend pas.
      // (12/12/2026) l'entrée ne réveille plus la carte (réveil au 1er son de l'IA) : « eteint » = pas d'attente.
      if (reponse === 'pret' || reponse === '' || reponse === 'eteint' || ecoule > ABANDON_S) {
        fini = true;
        setEtat('fini');
        return;
      }
      // carte déjà réveillée mais pas encore revue par le site : « pret » arrive en ~1 s ; l’écran n’apparaît qu’après 3 s
      if (ecoule > 3) setEtat('reveil');
      minuteur = setTimeout(demander, ecoule < 3 ? 700 : 2000);
    };
    void demander();
    const compteur = setInterval(() => setSecondes(Math.round((Date.now() - debut) / 1000)), 500);
    return () => { fini = true; clearTimeout(minuteur); clearInterval(compteur); };
  }, []);

  if (etat !== 'reveil') return null;
  const part = Math.min(0.95, secondes / ATTENDU_S);
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#12241c]/95 p-6 text-white">
      <div className="w-full max-w-md text-center">
        <div className="text-5xl mb-4" aria-hidden>👨‍🏫</div>
        <h2 className="text-2xl font-semibold mb-2">Le professeur arrive…</h2>
        <p className="text-white/70 text-base mb-6">Sa voix se prépare, environ une minute.</p>
        <div className="h-3 w-full rounded-full bg-white/10 overflow-hidden mb-2">
          <div className="h-full rounded-full bg-emerald-400 transition-[width] duration-500" style={{ width: `${part * 100}%` }} />
        </div>
        <div className="text-white/50 text-sm mb-6">{secondes} s</div>
        <button type="button" onClick={() => setEtat('fini')}
          className="rounded-xl border border-white/20 px-4 py-2 text-base text-white/80 hover:bg-white/10">
          Commencer sans attendre
        </button>
      </div>
    </div>
  );
}
