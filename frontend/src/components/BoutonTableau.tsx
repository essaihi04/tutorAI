import { choisirTableau, useModeTableau } from '../services/tableau';

/** Le bouton qui change de tableau : vert à carreaux (sombre) ou papier à carreaux (clair). Le choix vaut partout. */
export default function BoutonTableau({ className = '' }: { className?: string }) {
  const mode = useModeTableau();
  const suivant = mode === 'clair' ? 'sombre' : 'clair';
  const titre = mode === 'clair' ? 'Passer au tableau vert' : 'Passer au cahier clair';
  return (
    <button type="button" data-bouton-tableau onClick={() => choisirTableau(suivant)} title={titre} aria-label={titre}
      className={`relative after:absolute after:-inset-1.5 after:content-[''] w-9 h-9 court:w-7 court:h-7 shrink-0 rounded-full flex items-center justify-center border border-white/15 bg-white/5 text-base text-white hover:bg-white/15 transition ${className}`}>
      <span aria-hidden="true">{mode === 'clair' ? '🌙' : '☀️'}</span>
    </button>
  );
}
