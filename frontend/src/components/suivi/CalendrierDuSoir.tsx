/**
 * Le calendrier des cours du soir (10/12/2026, l'utilisateur : « créer un calendrier pour les cours une fois réglés »).
 * La colonne centrale de l'accueil : le mois en grille, chaque soir de cours avec sa matière (une couleur par matière),
 * les vacances grisées, les devoirs surveillés marqués, la semaine d'un contrôle entièrement sur sa matière.
 * Un jour touché montre son cours dessous. La roue ouvre le réglage, à la place de la grille.
 *
 * Le serveur décide de tout (services/planning_eleve.py). Le réglage se fait à la main ou en le disant à l'IA
 * (« j'ai un contrôle de maths jeudi », « pas le lundi ») : elle ne change que des réglages vérifiés.
 */
import { useCallback, useEffect, useState, useRef } from 'react';
import { CalendarClock, Check, ChevronLeft, ChevronRight, PenLine, Settings2, Sparkles, X } from 'lucide-react';
import api from '../../services/api';

type Controle = { matiere: string; date: string; cours: string[] };
type SeanceJour = { matiere: string; nom_matiere: string; genre: string; heure: number; minutes: number; debut?: string; fin?: string; titre?: string; detail?: string };
type CoursPrepa = { id: string; titre: string; facultatif: boolean; besoin_minutes: number; prevu_minutes: number; a_revoir?: number; a_consolider?: number; fini?: boolean };
type Preparation = { matiere: string; nom_matiere: string; date: string; soirs: number; seances: number; besoin_minutes: number; prevu_minutes: number; manque_minutes: number; cours: CoursPrepa[] };
type Proposition = { type: 'manque' | 'seances_max' | 'heure' | 'jours_en_plus'; texte: string; valeur?: number; dates?: string[] };
type Jour = {
  date: string; numero: number; dans_le_mois: boolean; aujourd_hui: boolean; passe: boolean; travaille: boolean; vacances: string | null;
  examen?: boolean; apres_le_bac?: boolean;
  controles: { matiere: string; nom_matiere: string; genre: 'note' | 'prevu'; nom: string }[]; seance: SeanceJour | null; seances: SeanceJour[];
};
type Matiere = {
  cle: string; nom: string; part: number;
  classe: { cours: string; titre: string };
  cours: { id: string; titre: string; fait: boolean }[];
};
type Planning = {
  mois: { nom: string; jours: Jour[]; precedent: string; suivant: string };
  reglages: { jours: number[]; heure: number; minutes: number; coupe: boolean; regle: boolean; controles: Controle[]; seances_max: number; jours_en_plus: string[] };
  preparation?: Preparation[];
  propositions?: Proposition[];
  matieres: Matiere[];
  controle_en_vue: (Controle & { reste: number; nom_matiere: string }) | null;
  controles_prevus?: (Controle & { nom: string; nom_matiere: string; titres: string[] })[];
  aujourd_hui_date: string;
  /** le bandeau en haut du calendrier : contrôles notés par l'élève + prochain devoir surveillé de chaque matière */
  prochains_controles?: { matiere: string; nom_matiere: string; nom: string; date: string; note: boolean; jours: number }[];
  examen: { jours: number };
  explication?: string;
};

const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const GENRES: Record<string, string> = { classe: 'comme en classe', rattrapage: 'à revoir', lacune: 'à reprendre', avance: 'en avance', revision: 'révision', controle: 'révision du contrôle' };
/** dans une case du calendrier, le nom doit être court */
const COURT: Record<string, string> = { 'physique-chimie': 'PC', maths: 'Maths', SVT: 'SVT' };
/** une couleur par matière ; une matière ajoutée plus tard prend la suivante */
const COULEURS: Record<string, string> = {
  mathematiques: 'bg-violet-400/25 text-violet-100', 'physique-chimie': 'bg-teal-400/25 text-teal-100', svt: 'bg-orange-400/25 text-orange-100',
};
const AUTRES = ['bg-sky-400/25 text-sky-100', 'bg-pink-400/25 text-pink-100', 'bg-lime-400/25 text-lime-100'];
const CHAMP = 'rounded-lg border border-white/15 bg-black/30 px-2 py-1.5 text-[15px] text-white';
const enDate = (iso: string) => iso.split('-').reverse().slice(0, 2).join('/');
const enDuree = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${String(min % 60).padStart(2, '0')}` : ''}`);
/** les séances d'un jour, regroupées par matière : « Maths ×2 » */
const parMatiere = (seances: SeanceJour[]) => seances.reduce<{ matiere: string; nom: string; n: number }[]>((acc, x) => {
  const deja = acc.find((a) => a.matiere === x.matiere);
  if (deja) deja.n += 1; else acc.push({ matiere: x.matiere, nom: x.nom_matiere, n: 1 });
  return acc;
}, []);

export default function CalendrierDuSoir({ onChange }: { onChange?: () => void }) {
  const [p, setP] = useState<Planning | null>(null);
  const [mois, setMois] = useState('');
  const [choisi, setChoisi] = useState('');
  const [reglage, setReglage] = useState(false);
  const [demande, setDemande] = useState('');
  const [attente, setAttente] = useState(false);
  const [mot, setMot] = useState('');
  const [ctl, setCtl] = useState<{ matiere: string; date: string; cours: string[] }>({ matiere: '', date: '', cours: [] });

  const charger = useCallback((m: string) => {
    api.get<Planning>('/course-player/planning', { params: m ? { mois: m } : {} }).then((r) => setP(r.data)).catch(() => setP(null));
  }, []);
  useEffect(() => { charger(mois); }, [charger, mois]);

  // un réglage à la fois (10/12/2026) : deux appuis rapides partaient du même planning, le second écrasait le premier
  const reglageEnCours = useRef(false);
  const regler = async (changement: Record<string, unknown>) => {
    if (reglageEnCours.current) return;
    reglageEnCours.current = true;
    setMot('Un instant…');
    try {
      await api.post('/course-player/planning', changement);
      setMot(''); charger(mois); onChange?.();
    } catch { setMot('Le réglage n’a pas été gardé. Réessaie.'); }
    finally { reglageEnCours.current = false; }
  };
  const demander = async () => {
    const texte = demande.trim();
    if (texte.length < 2) { setMot('Écris d’abord ce que tu veux changer.'); return; }
    setAttente(true); setMot('');
    try {
      const r = await api.post<Planning>('/course-player/planning/ia', { demande: texte });
      setMot(r.data.explication || 'C’est réglé.'); setDemande(''); charger(mois); onChange?.();
    } catch { setMot('Moalim n’a pas pu régler pour le moment. Tu peux régler à la main.'); }
    setAttente(false);
  };

  if (!p || !p.reglages || !p.matieres || !p.mois) return null;
  const r = p.reglages;
  const couleur = (cle: string) => COULEURS[cle] || AUTRES[Math.max(0, p.matieres.findIndex((m) => m.cle === cle)) % AUTRES.length];
  const court = (nom: string) => COURT[nom] || nom;
  const jour = p.mois.jours.find((j) => j.date === choisi) || p.mois.jours.find((j) => j.aujourd_hui) || null;
  const matiereCtl = p.matieres.find((m) => m.cle === (ctl.matiere || p.matieres[0]?.cle));
  const nomMatiere = (cle: string) => p.matieres.find((m) => m.cle === cle)?.nom || cle;
  const noterControle = () => {
    if (!matiereCtl || !ctl.date) { setMot('Choisis la matière et la date du contrôle.'); return; }
    if (ctl.date < p.aujourd_hui_date) { setMot('La date du contrôle est déjà passée.'); return; }
    void regler({ controles: [...r.controles, { matiere: matiereCtl.cle, date: ctl.date, cours: ctl.cours }] });
    setCtl({ matiere: '', date: '', cours: [] });
  };
  /** « J'ai un contrôle » depuis le calendrier : le réglage s'ouvre avec la date du jour touché */
  const preparerUnControle = () => { setCtl((c) => ({ ...c, date: jour && !jour.passe ? jour.date : '' })); setReglage(true); };
  const prevu = !p.controle_en_vue ? (p.controles_prevus || [])[0] : undefined;

  return (
    <section data-suivi="calendrier" className="flex min-h-0 flex-col rounded-3xl border border-white/[0.07] bg-white/[0.035] p-3 sm:p-4 lg:overflow-y-auto">
      <header className="flex items-center gap-2">
        <CalendarClock className="h-5 w-5 shrink-0 text-cyan-300" />
        {reglage ? <h2 className="flex-1 text-lg font-black text-white">Mon horaire</h2> : (
          <>
            <button type="button" aria-label="Mois précédent" onClick={() => { setChoisi(''); setMois(p.mois.precedent); }} className="rounded-lg p-1 text-white/60 hover:bg-white/10 hover:text-white"><ChevronLeft className="h-5 w-5" /></button>
            <h2 className="flex-1 text-center text-lg font-black text-white">{p.mois.nom}</h2>
            <button type="button" aria-label="Mois suivant" onClick={() => { setChoisi(''); setMois(p.mois.suivant); }} className="rounded-lg p-1 text-white/60 hover:bg-white/10 hover:text-white"><ChevronRight className="h-5 w-5" /></button>
          </>
        )}
        <button type="button" onClick={() => { setReglage((x) => !x); setMot(''); }}
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[15px] font-bold text-white/80 hover:bg-white/10">
          {reglage ? <><X className="h-4 w-4" /> Fermer</> : <><Settings2 className="h-4 w-4" /> <span className={r.regle ? 'hidden min-[420px]:inline sm:hidden lg:inline' : ''}>{r.regle ? `${r.heure} h · ${r.minutes} min` : 'Choisir mon horaire'}</span>{r.regle && <span className="sr-only">Mon horaire</span>}</>}
        </button>
      </header>

      {/* Les prochains contrôles, en haut du calendrier (09/12/2026, l'utilisateur) : un geste ouvre le mois et le jour */}
      {!reglage && (p.prochains_controles || []).length > 0 && (
        <div data-suivi="prochains-controles" className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="flex shrink-0 items-center gap-1 text-[13px] font-black uppercase tracking-wide text-rose-200/80">
            <PenLine className="h-4 w-4" /> Contrôles
          </span>
          {(p.prochains_controles || []).map((c) => {
            const d = new Date(`${c.date}T12:00:00`);
            const quand = d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
            return (
              <button key={`${c.matiere}-${c.date}`} type="button"
                onClick={() => { setMois(c.date.slice(0, 7)); setChoisi(c.date); }}
                title={`${c.nom} de ${c.nom_matiere}${c.note ? ' (noté par toi, ta semaine le prépare)' : ''}`}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-left text-[14px] leading-4 hover:bg-rose-400/20
                  ${c.jours <= 7 ? 'border-rose-300/60 bg-rose-400/20' : 'border-rose-300/25 bg-rose-400/[0.08]'}`}>
                <span className="font-black text-white">{court(c.nom_matiere)}</span>
                <span className="text-rose-100/85">{c.nom.replace(/\s*\(.*\)$/, '')}</span>
                <span className="font-bold text-white/80">· {quand}</span>
                <span className={`rounded-full px-1.5 py-0.5 text-[12px] font-black ${c.jours <= 7 ? 'bg-rose-300 text-slate-950' : 'bg-white/10 text-white/75'}`}>
                  {c.jours === 0 ? 'aujourd’hui' : c.jours === 1 ? 'demain' : `J-${c.jours}`}
                </span>
                {c.note && <Check className="h-4 w-4 text-emerald-300" aria-label="noté, ta semaine le prépare" />}
              </button>
            );
          })}
        </div>
      )}

      {!reglage && (
        <>
          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[13px] font-bold text-white/45">
            {JOURS.map((j) => <span key={j}>{j}</span>)}
          </div>
          <div data-suivi="grille" className="mt-1 grid min-h-0 flex-1 grid-cols-7 gap-1" style={{ gridAutoRows: 'minmax(2.9rem, 1fr)' }}>
            {p.mois.jours.map((j) => {
              const note = j.controles.find((c) => c.genre === 'note');
              const devoir = note || j.controles[0];
              return (
                <button key={j.date} type="button" onClick={() => setChoisi(j.date)} aria-pressed={jour?.date === j.date}
                  aria-label={`${j.numero}${(j.seances || []).length ? `, ${parMatiere(j.seances).map((x) => `${x.nom}${x.n > 1 ? ` ${x.n} séances` : ''}`).join(', ')}` : ''}${j.passe && j.travaille ? ', fait' : ''}${devoir ? `, ${devoir.nom} de ${devoir.nom_matiere}` : ''}${j.vacances ? ', vacances' : ''}`}
                  className={`flex min-w-0 flex-col items-stretch rounded-lg border px-0.5 py-0.5 text-center transition
                    ${j.aujourd_hui ? 'border-cyan-300' : jour?.date === j.date ? 'border-white/40' : devoir ? 'border-rose-300/50' : 'border-transparent'}
                    ${j.examen ? 'bg-amber-400/25 border-amber-300/60' : devoir ? 'bg-rose-400/15' : j.vacances ? 'bg-white/[0.06]' : ''} ${j.apres_le_bac ? 'opacity-40' : ''} ${j.dans_le_mois ? '' : 'opacity-30'} ${j.passe && j.dans_le_mois ? 'opacity-70' : ''} hover:border-white/30`}>
                  <span className={`text-[13px] font-bold leading-4 ${j.aujourd_hui ? 'text-cyan-200' : 'text-white/70'}`}>{j.numero}</span>
                  {parMatiere(j.seances || []).slice(0, 2).map((x) => (
                    <span key={x.matiere} className={`mt-0.5 truncate rounded px-0.5 text-[13px] font-bold leading-4 ${couleur(x.matiere)}`}>
                      <span className="hidden min-[420px]:inline">{court(x.nom)}{x.n > 1 ? ` ×${x.n}` : ''}</span>
                      <span className="min-[420px]:hidden" aria-hidden>{x.n > 1 ? `•${x.n}` : '•'}</span>
                    </span>
                  ))}
                  {j.passe && j.travaille && <span className="mt-0.5 truncate rounded bg-emerald-400/20 px-0.5 text-[13px] font-bold leading-4 text-emerald-100"><span className="hidden min-[420px]:inline">Fait</span><span className="min-[420px]:hidden" aria-hidden>✓</span></span>}
                  {j.examen && <span className="truncate text-[13px] font-black leading-4 text-amber-200"><span className="hidden min-[420px]:inline">Bac</span><span className="min-[420px]:hidden" aria-hidden>★</span></span>}
                  {devoir && <span className="truncate text-[13px] font-bold leading-4 text-rose-200"><span className="hidden min-[420px]:inline">{j.controles.length > 1 ? `${j.controles.length} contrôles` : note ? 'Contrôle' : `Devoir ${court(devoir.nom_matiere)}`}</span><span className="min-[420px]:hidden" aria-hidden>!</span></span>}
                </button>
              );
            })}
          </div>

          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-white/55">
            {p.matieres.map((m) => <span key={m.cle} className={`rounded px-1.5 font-bold ${couleur(m.cle)}`}>{court(m.nom)}</span>)}
            <span className="rounded bg-emerald-400/20 px-1.5 text-emerald-100">Fait</span>
            <span className="rounded bg-white/[0.08] px-1.5">Vacances</span>
            <span className="rounded bg-rose-400/20 px-1.5 text-rose-100">Devoir surveillé</span>
            <span className="rounded bg-amber-400/25 px-1.5 text-amber-100">Bac</span>
          </p>

          <div data-suivi="jour" className="mt-2 flex flex-wrap items-center gap-2 border-t border-white/10 pt-2 text-[15px] leading-5 text-white/75">
            <p className="min-w-0 flex-1">
              {!r.regle ? 'Choisis tes soirs et ton heure : chaque soir aura son cours, celui que ta classe fait.' : jour ? (
                <>
                  <span className="font-bold text-white">{jour.aujourd_hui ? 'Ce soir' : `Le ${enDate(jour.date)}`}</span>{' : '}
                  {(jour.seances || []).length > 1 ? `${jour.seances.length} séances.`
                    : jour.seance ? <>{jour.seance.titre || `${jour.seance.nom_matiere}, ${GENRES[jour.seance.genre] || ''}`}, {jour.seance.debut || `${jour.seance.heure} h`}, {enDuree(jour.seance.minutes)}.</>
                    : jour.passe ? (jour.travaille ? 'tu as travaillé ce jour-là.' : 'pas de travail ce jour-là.') : 'pas de cours.'}
                  {jour.controles.map((c) => <span key={c.matiere + c.genre} className="text-rose-200"> {c.genre === 'note' ? 'Contrôle' : `${c.nom} prévu`} de {c.nom_matiere}.</span>)}
                  {jour.vacances && <span className="text-white/50"> Vacances : un bon moment pour rattraper.</span>}
                  {jour.examen && <span className="font-bold text-amber-200"> Examen national du baccalauréat : bonne chance !</span>}
                  {jour.apres_le_bac && <span className="text-white/50"> Après le bac : plus de cours du soir.</span>}
                </>
              ) : 'Touche un jour pour voir son cours.'}
            </p>
            {r.regle && prevu && (
              <button type="button" data-suivi="controle-prevu" onClick={() => void regler({ controles: [...r.controles, { matiere: prevu.matiere, date: prevu.date, cours: prevu.cours }] })}
                className="shrink-0 rounded-lg bg-rose-300 px-3 py-1.5 font-black text-slate-950 hover:bg-rose-200">Préparer le devoir de {court(prevu.nom_matiere)}</button>
            )}
            {r.regle && <button type="button" onClick={preparerUnControle} className="shrink-0 rounded-lg border border-white/15 px-3 py-1.5 font-bold text-white/80 hover:bg-white/10">J’ai un contrôle</button>}
          </div>
          {jour && (jour.seances || []).length > 1 && (
            <ol data-suivi="seances-du-jour" className="mt-1 space-y-0.5 text-[15px] leading-5 text-white/75">
              {jour.seances.map((x, k) => (
                <li key={k} className="flex gap-2">
                  <span className="shrink-0 font-bold text-white">{x.debut}–{x.fin}</span>
                  <span className={`shrink-0 rounded px-1 text-[13px] font-bold ${couleur(x.matiere)}`}>{court(x.nom_matiere)}</span>
                  <span className="min-w-0 truncate">{x.titre || GENRES[x.genre] || ''}</span>
                </li>
              ))}
            </ol>
          )}
          {r.regle && (p.preparation || []).length > 0 && (
            <div data-suivi="preparation" className="mt-2 space-y-1 border-t border-white/10 pt-2 text-[15px] leading-5 text-white/75">
              {(p.preparation || []).map((b) => (
                <p key={b.matiere + b.date} title={b.cours.filter((c) => !c.facultatif).map((c) => `${c.titre} : ${enDuree(c.prevu_minutes)} sur ${enDuree(c.besoin_minutes)}`).join(' · ')}>
                  <span className="font-bold text-rose-200">Contrôle de {court(b.nom_matiere)} le {enDate(b.date)}</span>
                  {' : '}{b.seances} séance{b.seances > 1 ? 's' : ''} sur {b.soirs} soir{b.soirs > 1 ? 's' : ''}, {enDuree(b.prevu_minutes)}
                  {b.manque_minutes > 0 && <span className="text-amber-200"> (il manque {enDuree(b.manque_minutes)})</span>}
                  {(() => {
                    const fort = b.cours.filter((c) => !c.facultatif).sort((x, y) => y.besoin_minutes - x.besoin_minutes)[0];
                    return fort && fort.besoin_minutes > Math.min(...b.cours.filter((c) => !c.facultatif).map((c) => c.besoin_minutes))
                      ? <span className="text-white/50"> · plus de temps pour « {fort.titre} »</span> : null;
                  })()}
                </p>
              ))}
              {(p.propositions || []).filter((x) => x.type !== 'manque').length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(p.propositions || []).filter((x) => x.type !== 'manque').map((x) => (
                    <button key={x.type} type="button" data-suivi="proposition"
                      onClick={() => void regler(x.type === 'seances_max' ? { seances_max: x.valeur }
                        : x.type === 'heure' ? { heure: x.valeur }
                          : { jours_en_plus: [...(r.jours_en_plus || []), ...(x.dates || [])] })}
                      className="rounded-lg bg-amber-300 px-3 py-1 text-[15px] font-black text-slate-950 hover:bg-amber-200">{x.texte}</button>
                  ))}
                </div>
              )}
            </div>
          )}
          {mot && <p className="mt-1 text-[15px] text-amber-100">{mot}</p>}
        </>
      )}

      {reglage && (
        <div data-suivi="reglage" className="mt-3 min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
          <div>
            <p className="mb-2 text-[15px] font-bold text-white/80">Dis-le à Moalim</p>
            <div className="flex flex-wrap gap-2">
              <input value={demande} onChange={(e) => { setDemande(e.target.value); setMot(''); }} onKeyDown={(e) => { if (e.key === 'Enter') void demander(); }}
                placeholder="J’ai un contrôle de maths jeudi" maxLength={500}
                className={`${CHAMP} min-w-0 flex-1`} aria-label="Ce que tu veux changer dans ton planning" />
              <button type="button" onClick={() => void demander()} disabled={attente}
                className="flex items-center gap-1.5 rounded-lg bg-cyan-300 px-4 py-1.5 text-[15px] font-black text-slate-950 hover:bg-cyan-200 disabled:opacity-60">
                <Sparkles className="h-4 w-4" /> {attente ? 'Un instant…' : 'Régler'}
              </button>
            </div>
            {mot && <p data-suivi="mot" className="mt-2 text-[15px] text-amber-100">{mot}</p>}
          </div>

          <div>
            <p className="mb-2 text-[15px] font-bold text-white/80">Mes soirs</p>
            <div className="flex flex-wrap gap-1.5">
              {JOURS.map((j, i) => {
                const actif = r.jours.includes(i);
                return (
                  <button key={j} type="button" aria-pressed={actif}
                    onClick={() => { const jours = actif ? r.jours.filter((x) => x !== i) : [...r.jours, i]; if (jours.length) void regler({ jours }); }}
                    className={`rounded-lg px-3 py-1.5 text-[15px] font-bold ${actif ? 'bg-cyan-300 text-slate-950' : 'bg-white/[0.07] text-white/60 hover:bg-white/15'}`}>{j}</button>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[15px] text-white/75">
              <label className="flex items-center gap-2">À
                <select value={r.heure} onChange={(e) => void regler({ heure: Number(e.target.value) })} className={CHAMP}>
                  {Array.from({ length: 17 }, (_, k) => k + 7).map((h) => <option key={h} value={h}>{h} h</option>)}
                </select>
              </label>
              <label className="flex items-center gap-2">pendant
                <select value={r.minutes} onChange={(e) => void regler({ minutes: Number(e.target.value) })} className={CHAMP}>
                  {[20, 30, 45, 60, 90].map((m) => <option key={m} value={m}>{m} min</option>)}
                </select>
              </label>
              {!r.regle && <button type="button" onClick={() => void regler({ jours: r.jours, heure: r.heure, minutes: r.minutes })}
                className="rounded-lg bg-white px-4 py-1.5 font-black text-indigo-950 hover:bg-cyan-50">Valider cet horaire</button>}
              {r.regle && <button type="button" onClick={() => void regler({ coupe: !r.coupe })} className="text-white/55 underline hover:text-white">
                {r.coupe ? 'Remettre le rappel' : 'Couper le rappel'}</button>}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[15px] font-bold text-white/80">Avant un contrôle, jusqu’à</p>
            <div className="flex flex-wrap items-center gap-1.5 text-[15px] text-white/75">
              {[1, 2, 3, 4].map((n) => (
                <button key={n} type="button" aria-pressed={r.seances_max === n} onClick={() => void regler({ seances_max: n })}
                  className={`rounded-lg px-3 py-1.5 font-bold ${r.seances_max === n ? 'bg-cyan-300 text-slate-950' : 'bg-white/[0.07] text-white/60 hover:bg-white/15'}`}>{n}</button>
              ))}
              <span>séance{r.seances_max > 1 ? 's' : ''} par soir. Une séance peut durer jusqu’à 1 h 30 si le volume manque.</span>
            </div>
            {(r.jours_en_plus || []).length > 0 && (
              <p className="mt-2 flex flex-wrap items-center gap-2 text-[15px] text-white/75">
                Soirs en plus : {r.jours_en_plus.map(enDate).join(', ')}
                <button type="button" onClick={() => void regler({ jours_en_plus: [] })} className="text-white/55 underline hover:text-white">Retirer</button>
              </p>
            )}
          </div>

          <div>
            <p className="mb-2 text-[15px] font-bold text-white/80">J’ai un contrôle</p>
            {r.controles.map((c, i) => (
              <p key={`${c.matiere}${c.date}`} className="mb-1.5 flex flex-wrap items-center gap-2 text-[15px] text-white/75">
                <span className="font-bold capitalize text-white">{nomMatiere(c.matiere)}</span> le {c.date.split('-').reverse().join('/')}
                <span className="text-white/45">· {c.cours.length ? `${c.cours.length} cours` : 'les derniers cours de la classe'}</span>
                <button type="button" onClick={() => void regler({ controles: r.controles.filter((_, k) => k !== i) })} className="text-white/55 underline hover:text-white">Retirer</button>
              </p>
            ))}
            <div className="flex flex-wrap items-center gap-2 text-[15px] text-white/75">
              <select value={matiereCtl?.cle || ''} onChange={(e) => setCtl({ matiere: e.target.value, date: ctl.date, cours: [] })} className={CHAMP} aria-label="Matière du contrôle">
                {p.matieres.map((m) => <option key={m.cle} value={m.cle}>{m.nom}</option>)}
              </select>
              <input type="date" value={ctl.date} min={p.aujourd_hui_date} onChange={(e) => { setCtl({ ...ctl, date: e.target.value }); setMot(''); }} className={CHAMP} aria-label="Date du contrôle" />
              <button type="button" onClick={noterControle} className="rounded-lg bg-rose-300 px-4 py-1.5 font-black text-slate-950 hover:bg-rose-200">Préparer ce contrôle</button>
            </div>
            {matiereCtl && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {matiereCtl.cours.map((c) => {
                  const pris = ctl.cours.includes(c.id);
                  return (
                    <button key={c.id} type="button" aria-pressed={pris}
                      onClick={() => setCtl({ ...ctl, matiere: matiereCtl.cle, cours: pris ? ctl.cours.filter((x) => x !== c.id) : [...ctl.cours, c.id] })}
                      className={`rounded-lg px-2.5 py-1 text-[15px] ${pris ? 'bg-rose-300 font-bold text-slate-950' : 'bg-white/[0.07] text-white/65 hover:bg-white/15'}`}>{c.titre}</button>
                  );
                })}
              </div>
            )}
            <p className="mt-2 text-[15px] text-white/45">Touche les cours du contrôle. Sans choix : les derniers cours faits en classe.</p>
          </div>

          <div>
            <p className="mb-2 text-[15px] font-bold text-white/80">Où en est ma classe</p>
            <div className="space-y-2">
              {p.matieres.map((m) => (
                <label key={m.cle} className="flex flex-wrap items-center gap-2 text-[15px] text-white/75">
                  <span className="w-36 shrink-0 font-bold capitalize text-white">{m.nom} <span className="font-normal text-white/45">· {m.part} %</span></span>
                  <select value={m.classe.cours} onChange={(e) => void regler({ classe: { [m.cle]: e.target.value } })} className={`${CHAMP} min-w-0 flex-1`}>
                    {m.cours.map((c) => <option key={c.id} value={c.id}>{c.titre}{c.fait ? ' ✓' : ''}</option>)}
                  </select>
                </label>
              ))}
            </div>
            <p className="mt-2 text-[15px] text-white/45">Le pourcentage est la part des séances de chaque matière. Bac dans {p.examen.jours} jours.</p>
          </div>
        </div>
      )}
    </section>
  );
}
