/**
 * La route du bac (09/12/2026, l'utilisateur : « une petite icône 3D avec le nom de l'élève, garçon ou fille, qui
 * marche vers sa destination, le bac 2027, calculée par sa performance, sa continuité sur le programme des deux
 * semestres, les horaires mis dans la plateforme, les exercices faits ; distance parcourue et restante en % » ;
 * puis : « un affichage cohérent, simple, pas trop chargé » et « le carton du diplôme du bac en PNG à l'arrivée »).
 *
 * En haut de la colonne « Maintenant » de l'accueil, à la place du salut et de « Où j'en suis » : une route en
 * perspective, l'élève qui y marche jusqu'à sa distance, le diplôme du bac 2027 au bout. Deux nombres seulement
 * (parcouru, reste). Un toucher ouvre le détail : ce qui fait avancer (cours vus, notions comprises, exercices,
 * régularité), la classe, les semestres, et les notions sues / à consolider / à revoir.
 *
 * Le serveur calcule tout (GET /course-player/route-bac, formule dans services/route_bac.py) : rien n'est recalculé ici.
 */
import { useCallback, useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import api from '../../services/api';
import type { ResumeProfil } from '../../services/profilEleve';
import ResumeSuivi from './ResumeSuivi';
import { silhouetteDuPrenom, type Silhouette } from '../../services/silhouettePrenom';

type Route = {
  parcouru: number; restant: number; classe: number; ecart_classe: number;
  regularite: { jours_travailles: number; jours_prevus: number; taux: number };
  composantes: { vu: number; compris: number; exercices: number };
  semestres: { nom: string; fin_sur_la_route: number; avance: number }[];
  examen: { date: string; jours: number };
  par_semaine: number;
  horaires_choisis: boolean;
  silhouette: Silhouette | null;
};

const DIPLOME = '/media/images/accueil/diplome-bac-2027.png';
const pct = (n: number) => `${Math.round(n)} %`;

/** L'élève en personnage de bande dessinée : grosse tête, grands yeux brillants, contour noir, joues roses, baskets ;
 * cartable au dos. Jambes et bras se balancent quand il marche (index.css, `.route-marche`). */
export function Marcheur({ silhouette, marche }: { silhouette: Silhouette; marche: boolean }) {
  const fille = silhouette === 'fille';
  const [clair, fonce] = fille ? ['#ff8fc7', '#e0408f'] : ['#5cc8ff', '#2563eb'];
  const trait = { stroke: '#1b1530', strokeWidth: 1.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const cheveux = fille ? '#4a2511' : '#2b1708';
  return (
    <svg viewBox="0 0 48 72" className={`route-marcheur h-full w-auto overflow-visible drop-shadow-[0_0_1px_rgba(255,255,255,0.55)] ${marche ? 'route-marche' : ''}`} aria-hidden>
      <ellipse cx="24" cy="69.5" rx="13" ry="2.4" fill="#000" opacity="0.35" />
      <g className="route-corps">
        {/* jambe, basket et bras de derrière (plus sombres) */}
        <g className="route-jambe-b">
          <rect x="20.5" y="46" width="6" height="16" rx="3" fill="#1f2a44" {...trait} />
          <path d="M19 61.5 h8.5 q4.5 0 4.5 3.6 v1.4 h-13 z" fill="#c2410c" {...trait} />
          <path d="M19 66.5 h13" stroke="#fff" strokeWidth="1.6" />
        </g>
        <g className="route-bras-b">
          <rect x="19" y="33" width="5.5" height="13" rx="2.75" fill={fonce} {...trait} />
          <circle cx="21.8" cy="46.5" r="2.7" fill="#e8a877" {...trait} />
        </g>
        {/* cartable */}
        <rect x="6.5" y="30.5" width="11.5" height="17" rx="4.5" fill="#ffc83d" {...trait} />
        <path d="M7 36 h10.5" {...trait} fill="none" />
        <rect x="9" y="39" width="6.5" height="5.5" rx="1.8" fill="#ff9f1c" {...trait} />
        {/* tronc : t-shirt, ou robe qui s'évase */}
        <path d={fille ? 'M14 32.5 Q24 27.5 33 32.5 L37.5 51 Q24 55 10.5 51 Z' : 'M14 32.5 Q24 27.5 33 32.5 L34 48.5 Q24 51.5 14 48.5 Z'}
          fill={clair} {...trait} />
        <path d="M21 30.6 L24.5 35 L28 30.6" fill="#fff" {...trait} />
        {fille && <path d="M12 47.5 Q24 51 36.5 47.5" stroke="#fff" strokeWidth="1.4" fill="none" opacity="0.8" />}
        {!fille && <rect x="15" y="45.5" width="18" height="4.5" rx="1.5" fill="#1f2a44" {...trait} />}
        <path d="M17 31.5 Q19 39 18.5 47" stroke="#a16207" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        {/* cheveux de derrière : la queue de cheval de la fille, avec son nœud */}
        {fille && (
          <>
            <path d="M12 14 Q2 18 6 31 Q9 27 12.5 24 Z" fill={cheveux} {...trait} />
            <path d="M10.5 12.5 l-4 -3.5 l0.5 6 z M10.5 12.5 l-1 -5 l4.5 2.5 z" fill="#ff4fa3" {...trait} />
          </>
        )}
        {/* tête */}
        <circle cx="24" cy="18" r="12.5" fill="#ffd1a6" {...trait} />
        <circle cx="14.6" cy="19.5" r="2.6" fill="#f7b98a" {...trait} />
        {fille ? (
          <path d="M11.5 18 Q10 5.5 24 5 Q36.5 5 37 14.5 Q31 10.5 25 11.5 Q19 12 16.5 18.5 Q14 16 11.5 18 Z" fill={cheveux} {...trait} />
        ) : (
          <path d="M11.8 17.5 Q9.5 9 15 6.5 L15.5 3 L19 5.5 L21.5 1.8 L24.5 5 L28.5 2.5 L29.5 6.2 L34 5.5 Q37.5 9.5 36.5 13.5 Q30 10.5 24 11.8 Q18 13 16.2 18.5 Q14 15.8 11.8 17.5 Z"
            fill={cheveux} {...trait} />
        )}
        {/* yeux de BD : blanc, pupille, reflet ; sourcils */}
        <ellipse cx="26.5" cy="18.3" rx="3.4" ry="4.1" fill="#fff" {...trait} strokeWidth="1" />
        <ellipse cx="33.1" cy="18.3" rx="2.7" ry="3.7" fill="#fff" {...trait} strokeWidth="1" />
        <circle cx="27.6" cy="19.2" r="1.9" fill="#1b1530" />
        <circle cx="33.9" cy="19.2" r="1.6" fill="#1b1530" />
        <circle cx="28.3" cy="18.2" r="0.75" fill="#fff" />
        <circle cx="34.5" cy="18.3" r="0.6" fill="#fff" />
        <path d="M23.5 12.8 Q26.5 11.3 29.3 12.8 M31.3 13 Q33.5 11.8 35.5 13.2" {...trait} fill="none" />
        {fille && <path d="M23.2 15.5 l-1.4 -1.2 M24.2 14.7 l-0.9 -1.5 M31 15.4 l-0.7 -1.4" {...trait} strokeWidth="1" />}
        <path d="M37 20.5 Q38.6 21.8 37 23" {...trait} fill="none" />
        <ellipse cx="22.5" cy="23.8" rx="2.2" ry="1.3" fill="#ff7a9c" opacity="0.65" />
        {/* grand sourire ouvert */}
        <path d="M26.5 24.6 Q30.3 29.6 34.2 24.4 Q30.3 26.1 26.5 24.6 Z" fill="#8b1d2c" {...trait} strokeWidth="1.1" />
        <path d="M28.6 26.9 Q30.3 28.2 32.1 26.8" stroke="#ff6b81" strokeWidth="1.1" fill="none" />
        {/* jambe, basket et bras de devant */}
        <g className="route-jambe-a">
          <rect x="22" y="46" width="6" height="16" rx="3" fill="#2d3a5c" {...trait} />
          <path d="M20.5 61.5 h8.5 q4.5 0 4.5 3.6 v1.4 h-13 z" fill="#ef4444" {...trait} />
          <path d="M20.5 66.5 h13" stroke="#fff" strokeWidth="1.6" />
          <path d="M25 62.8 l2 1.6" stroke="#fff" strokeWidth="1" />
        </g>
        <g className="route-bras-a">
          <rect x="22.5" y="33" width="5.8" height="13.5" rx="2.9" fill={clair} {...trait} />
          <circle cx="25.4" cy="47" r="2.9" fill="#ffd1a6" {...trait} />
        </g>
      </g>
    </svg>
  );
}

/** Le poteau d'arrivée : un piquet rayé rouge et blanc, son drapeau à damier qui flotte. */
export function PoteauArrivee() {
  const trait = { stroke: '#1b1530', strokeWidth: 1.3, strokeLinejoin: 'round' as const };
  const cases = [];
  for (let l = 0; l < 3; l++) for (let c = 0; c < 4; c++) if ((l + c) % 2 === 0) cases.push(<rect key={`${l}-${c}`} x={6 + c * 5} y={3 + l * 4.3} width="5" height="4.3" fill="#111827" />);
  return (
    <svg viewBox="0 0 30 76" className="h-full w-auto overflow-visible" aria-hidden>
      <defs>
        <pattern id="piquet-rayures" width="4" height="8" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill="#ef4444" /><rect y="4" width="4" height="4" fill="#fff" />
        </pattern>
      </defs>
      <ellipse cx="4.5" cy="73" rx="5" ry="1.8" fill="#000" opacity="0.35" />
      <rect x="2.5" y="2" width="4" height="71" rx="1.5" fill="url(#piquet-rayures)" {...trait} />
      <circle cx="4.5" cy="2.2" r="2.6" fill="#fbbf24" {...trait} />
      <g className="route-drapeau">
        <path d="M6 3 h20 v13 h-20 z" fill="#fff" />
        {cases}
        <path d="M6 3 h20 v13 h-20 z" fill="none" {...trait} />
      </g>
    </svg>
  );
}

export default function RouteBac({ prenom, salut, resume }: { prenom: string; salut: string; resume?: ResumeProfil }) {
  const [route, setRoute] = useState<Route | null>(null);
  const [ouvert, setOuvert] = useState(false);
  const [arrive, setArrive] = useState(false);   // l'élève part de 0 et marche jusqu'à sa distance…
  const [enMarche, setEnMarche] = useState(false); // …puis s'arrête

  useEffect(() => {
    api.get<Route>('/course-player/route-bac').then((r) => setRoute(r.data)).catch(() => setRoute(null));
  }, []);
  useEffect(() => {
    if (!route) return;
    setArrive(false);
    setEnMarche(route.parcouru > 0);
    const t = window.setTimeout(() => setArrive(true), 50);
    const u = window.setTimeout(() => setEnMarche(false), 1900);
    return () => { window.clearTimeout(t); window.clearTimeout(u); };
  }, [route?.parcouru]); // eslint-disable-line react-hooks/exhaustive-deps

  const choisir = useCallback((s: Silhouette) => {
    setRoute((r) => (r ? { ...r, silhouette: s } : r));
    api.post('/course-player/route-bac/silhouette', { silhouette: s }).catch(() => null);
  }, []);

  const entete = (
    <div className="flex items-baseline justify-between gap-x-3">
      <h1 className="text-xl font-black tracking-tight text-white">{salut}{prenom ? `, ${prenom}` : ''}</h1>
      {route && route.examen.jours > 0 && <p className="text-[15px] text-white/60">Bac dans <span className="font-black text-white">{route.examen.jours} j</span></p>}
    </div>
  );
  if (!route) {
    return <div data-suivi="route-bac" className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-3">{entete}</div>;
  }

  // sur la route, l'élève va de 0 à 100 % ; on garde de la place pour le diplôme au bout
  const pos = (x: number) => `calc(${Math.max(0, Math.min(100, x))} * (100% - 4.5rem) / 100)`;
  const s1 = route.semestres.find((s) => s.nom === 'Semestre 1');
  // le choix enregistré (inscription, ou l'élève ici) ; sinon le prénom ; sinon on le lui demande
  const devinee = silhouetteDuPrenom(prenom);
  const silhouette: Silhouette = route.silhouette || devinee || 'garcon';
  const ecart = route.ecart_classe;

  return (
    <div data-suivi="route-bac" className="rounded-2xl border border-white/[0.07] bg-gradient-to-b from-white/[0.05] to-white/[0.02] p-3">
      {entete}

      <button type="button" onClick={() => setOuvert((o) => !o)} aria-expanded={ouvert}
        className="mt-2 block w-full text-left [@media(max-height:480px)]:mt-0" title="Comment c'est calculé">
        {/* la route en perspective, le diplôme au bout */}
        <div className="relative h-[6.5rem] [@media(max-height:480px)]:h-[3.9rem]">
          <div className="absolute inset-x-0 bottom-0 h-7 [perspective:220px]">
            <div className="route-sol absolute inset-0 origin-bottom rounded-md [transform:rotateX(52deg)]">
              <div className="absolute inset-0 rounded-md bg-gradient-to-b from-slate-600 to-slate-800 shadow-[inset_0_2px_0_rgba(255,255,255,.12)]" />
              <div className="absolute inset-y-0 left-0 rounded-l-md bg-gradient-to-r from-emerald-500/50 to-emerald-400/70 transition-[width] duration-[1800ms] ease-out"
                style={{ width: arrive ? pos(route.parcouru) : 0 }} />
              <div className={`route-ligne absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 ${enMarche ? 'route-ligne-anim' : ''}`} />
            </div>
          </div>
          {/* fin du semestre 1 */}
          {s1 && s1.fin_sur_la_route < 100 && (
            <div className="absolute bottom-0 flex flex-col items-center" style={{ left: pos(s1.fin_sur_la_route) }}>
              <span className="mb-0.5 -translate-x-1/2 whitespace-nowrap text-[11px] font-bold text-white/45">S1 | S2</span>
              <span className="h-7 w-px -translate-x-1/2 bg-white/30" />
            </div>
          )}
          {/* la classe : une silhouette fantôme */}
          {route.classe > 0 && (
            <div className="absolute bottom-1.5 h-12 -translate-x-1/2 opacity-25 [@media(max-height:480px)]:h-7" style={{ left: pos(route.classe) }} title={`Ta classe : ${pct(route.classe)}`}>
              <Marcheur silhouette={silhouette} marche={false} />
            </div>
          )}
          {/* l'élève, son prénom au-dessus */}
          <div className="absolute bottom-1.5 flex -translate-x-1/2 flex-col items-center transition-[left] duration-[1800ms] ease-out"
            style={{ left: arrive ? pos(route.parcouru) : 0 }}>
            <span className="mb-0.5 max-w-[7rem] truncate rounded-full bg-black/40 px-1.5 text-[12px] [@media(max-height:480px)]:mb-0 font-bold leading-4 text-white">{prenom || 'Moi'}</span>
            <div className="h-16 [@media(max-height:480px)]:h-9"><Marcheur silhouette={silhouette} marche={enMarche} /></div>
          </div>
          {/* la ligne d'arrivée à damier, et le poteau planté au bout de la route */}
          <div className="absolute bottom-0 h-7 w-2.5 -translate-x-1/2 [perspective:220px]" style={{ left: pos(100) }}>
            <div className="route-damier absolute inset-0 origin-bottom [transform:rotateX(52deg)]" />
          </div>
          <div className="absolute bottom-0.5 h-[5.2rem] [@media(max-height:480px)]:h-[3.6rem]" style={{ left: `calc(${pos(100)} - 3px)` }}>
            <PoteauArrivee />
          </div>
          {/* l'arrivée */}
          <img src={DIPLOME} alt="Diplôme du baccalauréat 2027" draggable={false}
            className="absolute bottom-0 right-0 w-[4.5rem] [@media(max-height:480px)]:w-12 drop-shadow-[0_4px_8px_rgba(250,204,21,.25)]" />
        </div>

        <div className="mt-1.5 flex items-end justify-between gap-2 [@media(max-height:480px)]:mt-0.5">
          <p className="text-[15px] text-white/70">
            <span className="text-2xl font-black tabular-nums text-emerald-300 [@media(max-height:480px)]:text-xl">{pct(route.parcouru)}</span> parcourus
          </p>
          <p className="flex items-center gap-1 text-[15px] text-white/60">
            reste <span className="font-black tabular-nums text-white">{pct(route.restant)}</span>
            <ChevronDown className={`h-4 w-4 transition-transform ${ouvert ? 'rotate-180' : ''}`} />
          </p>
        </div>
      </button>

      {!route.silhouette && !devinee && (
        <div className="mt-2 flex items-center gap-2 text-[15px] text-white/60">
          <span>Toi sur la route :</span>
          {(['garcon', 'fille'] as Silhouette[]).map((s) => (
            <button key={s} type="button" onClick={() => choisir(s)}
              className="flex h-9 items-center gap-1 rounded-full border border-white/15 bg-white/[0.05] pl-1 pr-3 font-bold text-white hover:bg-white/10">
              <span className="h-7"><Marcheur silhouette={s} marche={false} /></span>{s === 'garcon' ? 'Masculin' : 'Féminin'}
            </button>
          ))}
        </div>
      )}

      {ouvert && (
        <div className="mt-3 space-y-3 border-t border-white/10 pt-3 text-[15px] text-white/70">
          <div className="grid grid-cols-2 gap-2">
            {[
              { mot: 'Cours vus', n: route.composantes.vu },
              { mot: 'Compris', n: route.composantes.compris },
              { mot: 'Exercices', n: route.composantes.exercices },
              { mot: 'Régularité', n: route.regularite.taux },
            ].map((c) => (
              <div key={c.mot} className="rounded-xl bg-white/[0.04] px-2.5 py-1.5">
                <div className="flex justify-between gap-1 whitespace-nowrap"><span>{c.mot}</span><span className="font-black tabular-nums text-white">{pct(c.n)}</span></div>
                <div className="mt-1 h-1.5 rounded-full bg-white/10"><div className="h-full rounded-full bg-emerald-400" style={{ width: `${Math.min(100, c.n)}%` }} /></div>
              </div>
            ))}
          </div>
          <p>
            {route.classe > 0 && (ecart >= 0
              ? <>Tu es <b className="text-emerald-300">en avance de {pct(ecart)}</b> sur ta classe ({pct(route.classe)}). </>
              : <>Ta classe est à {pct(route.classe)} : <b className="text-amber-300">{pct(-ecart)} à rattraper</b>. </>)}
            Pour arriver au bac : environ <b className="text-white">{route.par_semaine.toLocaleString('fr-FR')} % par semaine</b>.
          </p>
          <p className="text-white/55">
            Régularité : {route.regularite.jours_travailles} soir{route.regularite.jours_travailles > 1 ? 's' : ''} de travail sur {route.regularite.jours_prevus} prévu{route.regularite.jours_prevus > 1 ? 's' : ''} ces 4 semaines
            {route.horaires_choisis ? ' (tes horaires du cours du soir).' : ' (choisis tes horaires dans le calendrier).'}
          </p>
          {resume && !resume.nouveau && <ResumeSuivi resume={resume} colonne />}
          <p className="text-[13px] leading-snug text-white/40">
            La route, c'est tout le programme de l'année (semestres 1 et 2), chaque matière selon son coefficient. Un cours compte pour ¼ vu,
            ½ compris (tes réponses), ¼ exercices réussis ; ta régularité vaut jusqu'à 15 % du chemin.
          </p>
          {(route.silhouette || devinee) && (
            <p className="text-[13px] text-white/40">
              Ta silhouette :{' '}
              <button type="button" className="font-bold text-cyan-300" onClick={() => choisir(silhouette === 'fille' ? 'garcon' : 'fille')}>
                passer en {silhouette === 'fille' ? 'masculin' : 'féminin'}
              </button>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
