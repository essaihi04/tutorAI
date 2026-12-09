/**
 * « Mon cours du soir » (09/12/2026) : le rendez-vous de l'élève, comme un cours de soutien à heure fixe.
 * Le serveur décide de tout (services/planning_eleve.py) : la matière de chaque soir, le cours — celui que sa classe
 * fait, une lacune, un cours déjà passé en classe, ou de l'avance. Ici : la semaine d'un coup d'œil, et le réglage.
 *
 * Le réglage se fait de deux façons : à la main (jours, heure, durée, « où en est ma classe »), ou en le disant avec
 * ses mots à l'IA (« j'ai un contrôle de maths jeudi », « pas le lundi ») — elle ne change que des réglages vérifiés.
 */
import { useCallback, useEffect, useState } from 'react';
import { CalendarClock, Settings2, Sparkles } from 'lucide-react';
import api from '../../services/api';

type Controle = { matiere: string; date: string; cours: string[] };
type Seance = { date: string; jour: string; genre: string; nom_matiere?: string; titre?: string; detail?: string; heure?: number; minutes?: number };
type Matiere = {
  cle: string; nom: string; part: number; reglage: number; retard: number;
  classe: { cours: string; titre: string; rang: number; dit_par_l_eleve: boolean };
  cours: { id: string; titre: string; en_ligne: boolean; fait: boolean }[];
};
type Planning = {
  reglages: { jours: number[]; heure: number; minutes: number; coupe: boolean; regle: boolean; source: string | null; controles: Controle[] };
  controle_en_vue: (Controle & { reste: number; nom_matiere: string }) | null;
  aujourd_hui_date: string;
  controles_prevus?: (Controle & { nom: string; nom_matiere: string; titres: string[] })[];
  vacances?: { nom: string; debut: string; fin: string; en_cours: boolean } | null;
  matieres: Matiere[];
  aujourd_hui: Seance | null;
  fait_aujourd_hui: boolean;
  semaine: Seance[];
  notification: { texte: string } | null;
  examen: { jours: number };
  explication?: string;
};

const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const GENRES: Record<string, string> = { classe: 'Comme en classe', rattrapage: 'À revoir', lacune: 'À reprendre', avance: 'En avance', revision: 'Révision', controle: 'Contrôle' };
/** dans la bande de la semaine, une case est étroite */
const COURT: Record<string, string> = { 'physique-chimie': 'PC' };
const CHAMP = 'rounded-lg border border-white/15 bg-black/30 px-2 py-1.5 text-[15px] text-white';

export default function CoursDuSoir({ onChange }: { onChange?: () => void }) {
  const [p, setP] = useState<Planning | null>(null);
  const [reglage, setReglage] = useState(false);
  const [demande, setDemande] = useState('');
  const [attente, setAttente] = useState(false);
  const [mot, setMot] = useState('');
  const [ctl, setCtl] = useState<{ matiere: string; date: string; cours: string[] }>({ matiere: '', date: '', cours: [] });

  const charger = useCallback(() => { api.get<Planning>('/course-player/planning').then((r) => setP(r.data)).catch(() => setP(null)); }, []);
  useEffect(() => { charger(); }, [charger]);

  const regler = async (changement: Record<string, unknown>) => {
    try {
      const r = await api.post<Planning>('/course-player/planning', changement);
      setP(r.data); setMot(''); onChange?.();
    } catch { setMot('Le réglage n’a pas été gardé. Réessaie.'); }
  };
  const demander = async () => {
    const texte = demande.trim();
    if (texte.length < 2) { setMot('Écris d’abord ce que tu veux changer.'); return; }
    setAttente(true); setMot('');
    try {
      const r = await api.post<Planning>('/course-player/planning/ia', { demande: texte });
      setP(r.data); setMot(r.data.explication || 'C’est réglé.'); setDemande(''); onChange?.();
    } catch { setMot('Moalim n’a pas pu régler pour le moment. Tu peux régler à la main.'); }
    setAttente(false);
  };

  if (!p || !p.reglages || !p.matieres) return null;
  const r = p.reglages;
  const matiereCtl = p.matieres.find((m) => m.cle === (ctl.matiere || p.matieres[0]?.cle));
  const noterControle = () => {
    if (!matiereCtl || !ctl.date) { setMot('Choisis la matière et la date du contrôle.'); return; }
    if (ctl.date < p.aujourd_hui_date) { setMot('La date du contrôle est déjà passée.'); return; }
    void regler({ controles: [...r.controles, { matiere: matiereCtl.cle, date: ctl.date, cours: ctl.cours }] });
    setCtl({ matiere: '', date: '', cours: [] });
  };
  const nomMatiere = (cle: string) => p.matieres.find((m) => m.cle === cle)?.nom || cle;

  return (
    <section data-suivi="cours-du-soir" className="rounded-3xl border border-white/[0.07] bg-white/[0.035] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-black text-white"><CalendarClock className="h-5 w-5 text-cyan-300" /> Mon cours du soir</h2>
        <button type="button" onClick={() => setReglage((x) => !x)}
          className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[15px] font-bold text-white/80 hover:bg-white/10">
          <Settings2 className="h-4 w-4" /> {r.regle ? `${r.heure} h · ${r.minutes} min` : 'Choisir mon horaire'}
        </button>
      </div>

      {!r.regle && !reglage && (
        <p className="mt-2 text-[15px] leading-6 text-white/60">
          Choisis tes soirs et ton heure : Moalim te prépare chaque fois le bon cours, celui que ta classe fait en ce moment.
        </p>
      )}

      {r.regle && (
        <>
          {p.controle_en_vue && (
            <p data-suivi="controle" className="mt-3 rounded-xl border border-rose-300/25 bg-rose-400/10 px-3 py-2 text-[15px] font-bold text-rose-100">
              Contrôle de {p.controle_en_vue.nom_matiere} {p.controle_en_vue.reste === 0 ? 'aujourd’hui' : p.controle_en_vue.reste === 1 ? 'demain' : `dans ${p.controle_en_vue.reste} jours`} :
              {' '}toutes tes séances le préparent, les autres cours reprennent après.
            </p>
          )}
          {!p.controle_en_vue && (p.controles_prevus || []).slice(0, 1).map((c) => (
            <div key={c.matiere + c.date} data-suivi="controle-prevu" className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-black/15 px-3 py-2 text-[15px] text-white/80">
              <span className="min-w-0 flex-1">
                <span className="font-bold text-white">{c.nom} de {c.nom_matiere}</span> prévu vers le {c.date.split('-').reverse().slice(0, 2).join('/')} : {c.titres.join(', ')}.
              </span>
              <button type="button" onClick={() => void regler({ controles: [...r.controles, { matiere: c.matiere, date: c.date, cours: c.cours }] })}
                className="shrink-0 rounded-lg bg-rose-300 px-3 py-1.5 font-black text-slate-950 hover:bg-rose-200">Le préparer</button>
            </div>
          ))}
          {p.vacances && <p className="mt-2 text-[15px] text-white/55">{p.vacances.en_cours ? 'Vacances en cours' : 'Vacances'} : {p.vacances.nom.toLowerCase()}, jusqu’au {p.vacances.fin.split('-').reverse().slice(0, 2).join('/')}. Un bon moment pour rattraper.</p>}
          {p.notification && <p data-suivi="notification" className="mt-3 rounded-xl border border-amber-300/25 bg-amber-300/10 px-3 py-2 text-[15px] font-bold text-amber-100">{p.notification.texte}</p>}
          <ol className="mt-3 grid grid-cols-7 gap-1.5">
            {p.semaine.map((s, i) => (
              <li key={s.date} title={s.titre || ''}
                className={`min-w-0 rounded-xl border px-1.5 py-2 text-center ${s.genre === 'repos' ? 'border-white/[0.05] bg-transparent' : i === 0 ? 'border-cyan-300/40 bg-cyan-400/10' : 'border-white/10 bg-black/15'}`}>
                <p className="text-[13px] font-bold text-white/60">{i === 0 ? 'Auj.' : s.jour.slice(0, 3)}</p>
                <p className={`mt-0.5 truncate text-[15px] font-black ${s.genre === 'repos' ? 'text-white/25' : 'text-white'}`}>{s.genre === 'repos' ? '—' : COURT[s.nom_matiere || ''] || s.nom_matiere}</p>
                {s.genre !== 'repos' && <p className="truncate text-[13px] text-cyan-200/80">{GENRES[s.genre] || ''}</p>}
              </li>
            ))}
          </ol>
          {p.aujourd_hui && (
            <p className="mt-3 text-[15px] leading-6 text-white/70">
              {p.fait_aujourd_hui ? 'Séance du jour commencée. ' : `Ce soir à ${r.heure} h : `}
              <span className="font-bold text-white">{p.aujourd_hui.titre}</span>
              {p.aujourd_hui.detail ? ` — ${p.aujourd_hui.detail}` : ''}
            </p>
          )}
        </>
      )}

      {reglage && (
        <div className="mt-4 space-y-4 border-t border-white/10 pt-4">
          <div>
            <p className="mb-2 text-[15px] font-bold text-white/80">Dis-le à Moalim</p>
            <div className="flex flex-wrap gap-2">
              <input value={demande} onChange={(e) => { setDemande(e.target.value); setMot(''); }} onKeyDown={(e) => { if (e.key === 'Enter') void demander(); }}
                placeholder="Ex. : j’ai un contrôle de maths jeudi, pas de cours le lundi…" maxLength={500}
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
