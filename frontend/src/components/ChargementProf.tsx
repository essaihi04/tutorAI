import { useEffect, useState } from 'react';
import '../chargement-prof.css';

/**
 * L'écran de chargement de la plateforme : le prof Moalim écrit au tableau (repère, courbe, triangle) pendant que
 * la page arrive. Les styles sont dans `src/chargement-prof.css`, liée aussi dans `index.html`, pour que le tout premier
 * affichage (avant le JavaScript) et ce composant montrent exactement la même scène.
 */
const PHRASES = ['Le prof prépare le tableau…', 'Il choisit sa craie…', 'Il trace la première figure…', 'C’est presque prêt…'];

export default function ChargementProf({ message, bloc = false }: { message?: string; bloc?: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (message) return;
    const t = window.setInterval(() => setI(n => (n + 1) % PHRASES.length), 2400);
    return () => window.clearInterval(t);
  }, [message]);
  return (
    <div className={`cp${bloc ? ' cp--bloc' : ''}`} role="status" aria-live="polite">
      <div className="cp__scene">
        <div className="cp__tableau" aria-hidden="true">
          <svg viewBox="0 0 200 120">
            <path className="cp__craie cp__craie--axes" d="M22 98 H182 M34 108 V16" />
            <path className="cp__craie cp__craie--courbe" d="M34 70 C52 20 70 20 88 62 S124 104 142 62 S166 30 178 44" />
            <path className="cp__craie cp__craie--tri" d="M120 30 L160 30 L160 8 Z" />
            <text className="cp__mot" x="46" y="30">f(x)</text>
          </svg>
        </div>
        <img className="cp__prof" src="/media/avatar/moalim-professeur.png" alt="" />
      </div>
      <div className="cp__sol" aria-hidden="true" />
      <p className="cp__texte">{message || PHRASES[i]}</p>
      <div className="cp__points" aria-hidden="true"><i /><i /><i /></div>
    </div>
  );
}
