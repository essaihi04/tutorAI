import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CourseDeck } from '../types';
import CycleBloc, { ETAPES_FIN_DE_BLOC, type EtapeBloc } from './CycleBloc';
import FinDeSeance from './FinDeSeance';
import RappelDebutSeance from './RappelDebutSeance';
import { lireDebutSeance, noter, placeDansLesSeances, reactionsDe, seancesDe, type BlocCours, type QuestionMemoire, type RappelsDuJour } from './api';
import { DetecteurSaturation, useInactivite, type CauseSaturation } from './saturation';
import { direTexte, jouerReaction, taire } from './voix';
import { enteteDuCahier } from '../cahier';

/**
 * La mémoire longue dans le lecteur (11 novembre 2026), au niveau du COURS (`CoursePlayer`) :
 *
 * - au début (`actif` devient vrai) : la séance (noté `seance_debut`) ; les rappels de la MÊME matière ne sont plus
 *   imposés (4 décembre 2026, demande de l'utilisateur) : un bouton 🔁 s'allume dans la barre du cours
 *   (`boutonRappels`), l'élève l'ouvre quand il veut et peut fermer (×) sans répondre ; les questions sans réponse
 *   restent dues (le bouton reste allumé, et le serveur les reproposera) ;
 *   si l'élève s'était arrêté au milieu de la fin d'un bloc (cahier écrit, pas encore retrouvé…), il y reprend ;
 * - `blocAFermer` : la diapositive affichée termine un bloc pas encore bouclé → « Suite → » de `CourseFocusStage`
 *   appelle `fermerBloc()` au lieu de changer de diapositive : cahier → retrouver → exercice, puis `onAvancer` ;
 *   après le dernier bloc d'une séance : la fin de séance et la pause ;
 * - `signalerReponse` (chaque réponse jugée du cours, prédictions exclues) et une longue inactivité : à saturation,
 *   plus de nouvelle idée — le cahier et l'exercice du bloc tout de suite, puis la pause (noté, cause et action).
 * Un cours sans `seances` : `blocAFermer` toujours faux, `ecran` toujours nul ; rien ne change.
 */
type Ecran =
  | { genre: 'rappel'; rappels: RappelsDuJour }
  | { genre: 'cycle'; seance: number; bloc: number; etape: EtapeBloc; puis: 'suite' | 'pause' }
  | { genre: 'fin'; seance: number; raison: 'fin' | 'saturation' };

/** 06/12/2026 : les rappels (exercices des compétences déjà vues) se font sur l'accueil seulement, jamais dans le cours. */
const RAPPELS_DANS_LE_COURS = false;

/** Sans geste ni réponse pendant 5 minutes alors que le cours attend : l'élève décroche. */
const INACTIVITE_MS = 5 * 60_000;

export function useMemoireDuCours({ deck, deckId, slideId, actif, onAvancer, onQuitter, finDeBloc = true, enPause = false }: {
  deck: CourseDeck | null | undefined; deckId: string; slideId: string | undefined; actif: boolean;
  /**
   * (11/12/2026) Une manip du labo est ouverte par-dessus le cours : l'élève travaille DANS la manip (iframe), ses gestes
   * n'arrivent pas à cette page. Sans cette pause, l'inactivité (5 min) ouvrait la fin de séance, qui démontait la manip
   * pendant que son tuteur parlait encore. Rien ne s'ouvre tout seul tant que la manip est ouverte.
   */
  enPause?: boolean;
  /**
   * (4 décembre 2026, plateforme de renforcement) faux : aucune écriture pendant le cours. La fin d'un bloc n'a plus de
   * cahier : seulement l'exercice du bloc quand il se fait sans écrire (QCM, vrai/faux), pour alterner explication et
   * exercice ; le résumé à compléter vient à la fin du cours (`revision/ResumeACompleter`). Le rappel du début de
   * séance reste, et la saturation propose directement la pause.
   */
  finDeBloc?: boolean;
  /** passer à la diapositive suivante (après la fin d'un bloc) */
  onAvancer: () => void;
  /** la pause : `avancer` vrai si la séance est finie (la reprise se fera à la diapositive suivante) */
  onQuitter: (avancer: boolean) => void;
}) {
  const seances = useMemo(() => seancesDe(deck), [deck]);
  const avecSeances = seances.length > 0;
  const [ecran, setEcran] = useState<Ecran | null>(null);
  /** les rappels du jour pas encore faits : le bouton 🔁 allumé dans la barre du cours */
  const [rappelsDispo, setRappelsDispo] = useState<RappelsDuJour | null>(null);
  const [, rafraichir] = useState(0);
  const reprise = useRef<Ecran | null>(null);
  const debutMs = useRef<number>(Date.now());
  const blocsFaits = useRef<Set<string>>(new Set());
  const demarre = useRef(false);
  const detecteur = useRef(new DetecteurSaturation());
  const avancer = useRef(onAvancer); avancer.current = onAvancer;
  const quitter = useRef(onQuitter); quitter.current = onQuitter;
  const place = useMemo(() => (slideId && avecSeances ? placeDansLesSeances(seances, slideId) : null), [seances, slideId, avecSeances]);
  /** Un rappel sauté fermait un bloc (`fermerBlocDe`) : son cahier bouclé, le cours avance quelle que soit la diapositive affichée. */
  const avancerApresCycle = useRef(false);

  const commencerSeance = useCallback((seance: number) => {
    debutMs.current = Date.now();
    detecteur.current.remettreAZero();
    void noter({ evenement: 'seance_debut', cours_id: deckId, seance_id: seances[seance]?.id, seance_index: seance });
  }, [deckId, seances]);

  // Le cours est mis en pause (retour à l'écran d'accueil du cours) : la prochaine reprise est une nouvelle séance.
  useEffect(() => { if (!actif) { demarre.current = false; setEcran(null); taire(); } }, [actif]);

  // Au début : rappel de la même matière, puis la séance (ou la reprise de la fin d'un bloc).
  useEffect(() => {
    if (!avecSeances || !actif || demarre.current) return;
    demarre.current = true;
    commencerSeance(place?.seance ?? 0);
    lireDebutSeance(deckId).then(d => {
      // un bloc est fait quand toutes les étapes jouées le sont (le cahier seul depuis le 13 novembre 2026)
      for (const [id, b] of Object.entries(d.progression?.blocs || {})) if (ETAPES_FIN_DE_BLOC.every(e => (b as Record<string, unknown>)[e])) blocsFaits.current.add(id);
      const r = d.progression?.reprise;
      reprise.current = r && r.etape !== 'cahier' && ETAPES_FIN_DE_BLOC.includes(r.etape) ? { genre: 'cycle', seance: r.seance, bloc: r.bloc, etape: r.etape, puis: 'suite' } : null;
      setRappelsDispo(d.rappels.questions.length ? d.rappels : null);
      if (reprise.current) setEcran(reprise.current);
      else rafraichir(x => x + 1);
    }).catch(() => { /* sans serveur, le cours continue comme avant */ });
  }, [avecSeances, actif, deckId, place?.seance, commencerSeance]);

  const finDuCycle = useCallback((e: Extract<Ecran, { genre: 'cycle' }>) => {
    blocsFaits.current.add(seances[e.seance]?.blocs[e.bloc]?.id || '');
    const force = avancerApresCycle.current;
    avancerApresCycle.current = false;
    detecteur.current.remettreAZero();
    taire();
    if (e.puis === 'pause') { setEcran({ genre: 'fin', seance: e.seance, raison: 'saturation' }); return; }
    if (e.bloc >= (seances[e.seance]?.blocs.length || 0) - 1) { setEcran({ genre: 'fin', seance: e.seance, raison: 'fin' }); return; }
    setEcran(null);
    // le cycle repris au début de la séance n'est pas forcément celui de la diapositive affichée : on avance seulement
    // si la diapositive affichée est bien la dernière du bloc bouclé (ou si un rappel sauté fermait ce bloc)
    if (force || (place && place.seance === e.seance && place.bloc === e.bloc)) avancer.current();
  }, [seances, place]);

  // 06/12/2026 (demande de l'utilisateur) : plus d'exercice de bloc dans le cours, complet ou révision ; sans cahier
  // de bloc, la fin d'un bloc ne joue plus rien. Les exercices reviennent seulement en rappels, sur l'accueil.
  const blocAFermer = !!(avecSeances && finDeBloc && place?.derniereDuBloc && !blocsFaits.current.has(place.blocCours.id));
  const fermerBloc = useCallback(() => {
    if (!place) { avancer.current(); return; }
    setEcran({ genre: 'cycle', seance: place.seance, bloc: place.bloc, etape: 'cahier', puis: 'suite' });
  }, [place, finDeBloc]);

  /**
   * Un rappel SAUTÉ (`concentration.rappel`, 18 novembre 2026) est la dernière diapositive d'un bloc pas encore bouclé :
   * le cahier de ce bloc vient quand même (ses lignes valent pour tous), puis le cours avance. Vrai si le cycle s'ouvre.
   */
  const fermerBlocDe = useCallback((idDiapo: string): boolean => {
    if (!avecSeances || !finDeBloc) return false;
    const p = placeDansLesSeances(seances, idDiapo);
    if (!p?.derniereDuBloc || blocsFaits.current.has(p.blocCours.id)) return false;
    avancerApresCycle.current = true;
    setEcran({ genre: 'cycle', seance: p.seance, bloc: p.bloc, etape: 'cahier', puis: 'suite' });
    return true;
  }, [avecSeances, seances, finDeBloc]);

  const saturer = useCallback((cause: CauseSaturation) => {
    if (!avecSeances || !place || ecran || enPause) return;
    const fait = !finDeBloc || blocsFaits.current.has(place.blocCours.id);
    void noter({ evenement: 'saturation', cours_id: deckId, seance_id: place.seanceCours.id, bloc_id: place.blocCours.id,
      bloc_index: place.bloc, seance_index: place.seance, cause, action: fait ? 'pause' : 'cahier' });
    setEcran(fait ? { genre: 'fin', seance: place.seance, raison: 'saturation' }
      : { genre: 'cycle', seance: place.seance, bloc: place.bloc, etape: 'cahier', puis: 'pause' });
  }, [avecSeances, place, ecran, deckId, finDeBloc, enPause]);

  const signalerReponse = useCallback((r: { correct: boolean | null; dureeMs?: number; lectureMs?: number }) => {
    const cause = detecteur.current.reponse(r);
    if (cause) saturer(cause);
  }, [saturer]);
  useInactivite(avecSeances && actif && !ecran && !enPause, () => saturer('inactivite'), INACTIVITE_MS);

  const reactions = useCallback((q: QuestionMemoire, j?: number) => reactionsDe(deck, q, j), [deck]);

  let rendu: ReactNode = null;
  if (ecran?.genre === 'rappel') {
    rendu = <RappelDebutSeance rappels={ecran.rappels} onDire={direTexte} onJouer={jouerReaction} libelleFin="Revenir au cours →"
      onFini={() => { taire(); setRappelsDispo(null); setEcran(null); }}
      onFermer={reste => { taire(); setRappelsDispo(reste.questions.length ? reste : null); setEcran(null); }} />;
  } else if (ecran?.genre === 'cycle') {
    const s = seances[ecran.seance];
    const b: BlocCours | undefined = s?.blocs[ecran.bloc];
    if (b) {
      const e = ecran;
      rendu = <CycleBloc key={`${s.id}:${b.id}`} bloc={b} etapeInitiale={e.etape} titreCours={deck?.title} onDire={direTexte} onJouer={jouerReaction} reactions={reactions}
        entetes={id => enteteDuCahier(deck, id)}
        place={{ coursId: deckId, seanceId: s.id, seance: e.seance, nbSeances: seances.length, bloc: e.bloc, nbBlocs: s.blocs.length }}
        // les blocs d'avant dans le cours : « ◀ Bloc précédent » relit leur cahier (20 novembre 2026)
        precedents={seances.flatMap((se, i) => se.blocs.map((bl, j) => ({ bloc: bl, seance: i, index: j })))
          .filter(p => (p.seance < e.seance || (p.seance === e.seance && p.index < e.bloc)) && (p.bloc.cahier || []).length > 0)}
        onFini={() => finDuCycle(e)}
        // × (20 novembre 2026) : l'élève revient à la diapositive, rien n'est marqué fait ; « ✍️ Au cahier → » rouvrira
        // ce cahier. Avant, × bouclait le bloc et faisait avancer le cours : c'était une façon de sauter le cahier.
        onFermer={() => { avancerApresCycle.current = false; taire(); setEcran(null); }} />;
    }
  } else if (ecran?.genre === 'fin') {
    const e = ecran;
    rendu = <FinDeSeance coursId={deckId} seance={e.seance} seances={seances} debutMs={debutMs.current} raison={e.raison}
      onPause={() => { setEcran(null); quitter.current(e.raison === 'fin'); }}
      onContinuer={() => { setEcran(null); commencerSeance(e.seance + 1); avancer.current(); }} />;
  }

  // le bouton qui s'allume : les rappels du jour. 06/12/2026 : plus dans le cours (demande de l'utilisateur), les
  // rappels sont seulement sur l'accueil (`BanniereRappels`) ; `boutonRappels` reste nul tant que rien ne l'ouvre ici.
  const boutonRappels: ReactNode = rappelsDispo && !ecran && RAPPELS_DANS_LE_COURS ? (
    <button type="button" data-bouton-rappels onClick={() => setEcran({ genre: 'rappel', rappels: rappelsDispo })}
      title={`${rappelsDispo.questions.length} question${rappelsDispo.questions.length > 1 ? 's' : ''} de rappel (${rappelsDispo.nom_matiere}) : quand tu veux`}
      className="relative h-9 shrink-0 whitespace-nowrap rounded-full bg-amber-300/90 px-3 text-xs font-bold text-slate-950 shadow-[0_0_14px_rgba(252,211,77,0.65)] hover:bg-amber-200">
      <span className="absolute inset-0 animate-ping rounded-full bg-amber-300/40" aria-hidden />
      <span className="relative">🔁 {rappelsDispo.questions.length}<span className="court:hidden"> rappel{rappelsDispo.questions.length > 1 ? 's' : ''}</span></span>
    </button>
  ) : null;

  return { avecSeances, place, nbSeances: seances.length, ecran: rendu, blocAFermer, fermerBloc, fermerBlocDe, signalerReponse, boutonRappels };
}
