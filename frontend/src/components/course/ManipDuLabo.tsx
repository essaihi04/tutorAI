import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, FlaskConical } from 'lucide-react';
import { cablageDuLabo, manipDeLaDiapo, type LienLabo } from '../../services/laboCablage';
import { inscrireVoix, surFinDeVoix, suspendreLesVoix } from './voixUnique';
import EvaluationDeLaManip, { envoyerALaManip, useMessagesDuLabo, type EvaluationLabo } from './EvaluationDeLaManip';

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
 *
 * 11/12/2026 (demandes de l'utilisateur) : la manip ne se ferme JAMAIS toute seule — seulement par « Retour au cours »
 * (ou le menu « Toutes les manips » de la manip). Ce composant reste monté pendant les écrans de fin de bloc (`masquer`
 * cache seulement le bouton) et prévient le cours (`onOuverte`) pour qu'il suspende ce qui s'ouvre seul (inactivité,
 * saturation) : avant, l'inactivité du cours — qui n'entend pas les gestes faits DANS la manip (iframe) — ouvrait la
 * fin de séance au bout de 5 min, ce qui démontait la manip pendant que son tuteur parlait encore. Le cours se tait tant
 * qu'elle est ouverte ; la manip finie, son évaluation est posée ici avec le composant des questions du cours.
 */
export default function ManipDuLabo({ cours, diapo, masquer = false, onOuverte }: {
  cours: string; diapo: string;
  /** un écran du cours (fin de bloc…) couvre la diapositive : le bouton ne sort pas ; une manip ouverte reste ouverte */
  masquer?: boolean;
  onOuverte?: (ouverte: boolean) => void;
}) {
  const [liens, setLiens] = useState<LienLabo[]>([]);
  const [annoncee, setAnnoncee] = useState<string | null>(null);   // l'id du lien dont le bouton est sorti
  const [ouverte, setOuverte] = useState<LienLabo | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationLabo | null>(null);
  const voix = useRef<HTMLAudioElement | null>(null);
  const cadre = useRef<HTMLIFrameElement | null>(null);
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

  const fermer = () => { setEvaluation(null); setOuverte(null); };
  // la page de la manip a son propre bouton de sortie (menu « Toutes les manips ») et envoie son évaluation
  useMessagesDuLabo(!!ouverte, cadre, { onFermer: fermer, onEvaluation: setEvaluation });

  const surOuverte = useRef(onOuverte);
  surOuverte.current = onOuverte;
  useEffect(() => {
    if (!ouverte) return;
    surOuverte.current?.(true);
    const liberer = suspendreLesVoix();   // une seule voix : celle de la manip (puis celle de son évaluation)
    return () => { liberer(); surOuverte.current?.(false); };
  }, [ouverte]);

  const ouvrir = (l: LienLabo) => { taire(); setEvaluation(null); setOuverte(l); };

  return (
    <>
      {lien && annoncee === lien.id && !ouverte && !masquer && (
        <button type="button" onClick={() => ouvrir(lien)} data-manip-labo={lien.id} title={lien.ecrit || lien.titre}
          className="absolute left-2 top-2 z-[105] inline-flex animate-[pulse_1.6s_ease-in-out_3] items-center gap-2 rounded-full border border-emerald-300/60 bg-[#0f2219]/95 px-3.5 py-2 text-[15px] font-semibold text-emerald-100 shadow-lg shadow-black/40 backdrop-blur-sm transition hover:bg-emerald-500/25 court:left-1 court:top-1 court:px-2.5 court:py-1 court:text-[13px]">
          <FlaskConical className="h-4 w-4 shrink-0" aria-hidden />
          <span>Voir la manip au labo</span>
        </button>
      )}
      {ouverte && (
        <div className="fixed inset-0 z-[300] bg-[#0b111a]" role="dialog" aria-label={ouverte.titre} data-manip-ouverte={ouverte.manip}>
          <iframe ref={cadre} key={ouverte.manip} src={`/labo/${ouverte.manip}`} title={ouverte.titre}
            allow="microphone; autoplay; fullscreen" className="h-full w-full border-0" />
          <button type="button" onClick={fermer} data-retour-cours
            className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-900/90 px-3.5 py-2 text-[15px] font-semibold text-white shadow-lg backdrop-blur hover:bg-slate-800 court:bottom-2 court:left-2 court:py-1.5 court:text-[13px]">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Retour au cours
          </button>
          {evaluation && (
            <div className="absolute inset-0 z-20 flex items-stretch justify-center bg-[#07101f]/92 p-2 backdrop-blur-sm sm:p-3 court:p-1">
              <div className="h-full w-full max-w-6xl">
                <EvaluationDeLaManip evaluation={evaluation} onRevenir={() => setEvaluation(null)}
                  onRefaireDemo={() => { setEvaluation(null); envoyerALaManip(cadre.current, { faire: 'demo' }); }}
                  libelleSortie="Retour au cours" onSortir={fermer} />
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
