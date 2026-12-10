import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, FlaskConical } from 'lucide-react';
import { cablageDuLabo, manipDeLaDiapo, type LienLabo } from '../../services/laboCablage';
import { inscrireVoix, surFinDeVoix, taireTout } from './voixUnique';

/** sans voix sur la diapositive (ou voix en pause) : le bouton sort quand même, après ce délai */
const ATTENTE_SANS_VOIX_MS = 45_000;

/**
 * La manip du labo, annoncée dans le cours (10/12/2026).
 *
 * L'utilisateur : « pas dans tout le cours : quand on termine l'explication, on dit à l'élève qu'il y a une
 * manipulation au labo, qu'il peut la voir avec ce bouton ; afficher le bouton dans une seule diapositive ».
 * Chaque manip a UNE diapositive (services/laboCablage, `diapo`). Quand la voix de cette diapositive est finie, le
 * tuteur annonce la manip (piste `audio`, si elle est posée) et le bouton apparaît. Un geste : la manip s'ouvre
 * par-dessus le cours, en plein écran ; « Retour au cours » la referme, l'élève retrouve la même diapositive.
 * Le lecteur du cours complet et celui de la révision sont le même : cela vaut pour les deux.
 */
export default function ManipDuLabo({ cours, diapo }: { cours: string; diapo: string }) {
  const [liens, setLiens] = useState<LienLabo[]>([]);
  const [annoncee, setAnnoncee] = useState<string | null>(null);   // l'id du lien dont le bouton est sorti
  const [ouverte, setOuverte] = useState<LienLabo | null>(null);
  const voix = useRef<HTMLAudioElement | null>(null);
  useEffect(() => { let vivant = true; void cablageDuLabo().then(l => { if (vivant) setLiens(l); }); return () => { vivant = false; }; }, []);

  const lien = manipDeLaDiapo(liens, cours, diapo);
  const taire = () => { voix.current?.pause(); voix.current = null; };

  // la fin de l'explication : la première voix qui se termine sur cette diapositive
  useEffect(() => {
    setAnnoncee(null);
    if (!lien) return;
    let fait = false;
    const annoncer = (dire: boolean) => {
      if (fait) return;
      fait = true;
      setAnnoncee(lien.id);
      if (dire && lien.audio) {
        const a = new Audio(lien.audio);
        inscrireVoix(a);
        voix.current = a;
        void a.play().catch(() => undefined);
      }
    };
    const detacher = surFinDeVoix(() => annoncer(true));
    const secours = window.setTimeout(() => annoncer(false), ATTENTE_SANS_VOIX_MS);
    return () => { fait = true; detacher(); window.clearTimeout(secours); taire(); };
  }, [lien?.id]);

  const fermer = () => setOuverte(null);
  useEffect(() => {
    if (!ouverte) return;
    // la page de la manip a son propre bouton de sortie : elle prévient par un message
    const surMessage = (e: MessageEvent) => { if (e.origin === location.origin && e.data && e.data.labo === 'fermer') fermer(); };
    addEventListener('message', surMessage);
    return () => removeEventListener('message', surMessage);
  }, [ouverte]);

  const ouvrir = (l: LienLabo) => { taireTout(); taire(); setOuverte(l); };   // une seule voix : celle de la manip

  return (
    <>
      {lien && annoncee === lien.id && !ouverte && (
        <button type="button" onClick={() => ouvrir(lien)} data-manip-labo={lien.id} title={lien.ecrit || lien.titre}
          className="absolute left-2 top-2 z-[105] inline-flex animate-[pulse_1.6s_ease-in-out_3] items-center gap-2 rounded-full border border-emerald-300/60 bg-[#0f2219]/95 px-3.5 py-2 text-[15px] font-semibold text-emerald-100 shadow-lg shadow-black/40 backdrop-blur-sm transition hover:bg-emerald-500/25 court:left-1 court:top-1 court:px-2.5 court:py-1 court:text-[13px]">
          <FlaskConical className="h-4 w-4 shrink-0" aria-hidden />
          <span>Voir la manip au labo</span>
        </button>
      )}
      {ouverte && (
        <div className="fixed inset-0 z-[300] bg-[#0b111a]" role="dialog" aria-label={ouverte.titre}>
          <iframe key={ouverte.manip} src={`/labo/${ouverte.manip}`} title={ouverte.titre}
            allow="microphone; autoplay; fullscreen" className="h-full w-full border-0" />
          <button type="button" onClick={fermer}
            className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-900/90 px-3.5 py-2 text-[15px] font-semibold text-white shadow-lg backdrop-blur hover:bg-slate-800 court:bottom-2 court:left-2 court:py-1.5 court:text-[13px]">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Retour au cours
          </button>
        </div>
      )}
    </>
  );
}
