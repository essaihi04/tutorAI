/**
 * La partie « Labo » (décembre 2026), à côté de Cours et Exercices : les manipulations du labo virtuel 3D, filtrées par
 * matière (physique, chimie, SVT) et par niveau. Le catalogue `/labo/manips.json` est écrit par scripts/publier_labo.py
 * à partir du menu des manips (labo-2bac/labs-nav.html) ; chaque carte ouvre la manip (/labo/<page>.html), servie
 * telle quelle par nginx, dans un nouvel onglet pour garder l'application ouverte.
 */
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { FlaskConical, PlayCircle, Volume2 } from 'lucide-react';
import MoalimShell from '../components/MoalimShell';
import StudentNavigation from '../components/StudentNavigation';
import MobileBottomNav from '../components/MobileBottomNav';

type Matiere = 'physique' | 'chimie' | 'svt';
type Niveau = '2bac' | '1bac' | 'tc';
interface Manip { fichier: string; titre: string; groupe: string; matiere: Matiere; niveau: Niveau; demo: boolean; voix: boolean; audio: number }

const MATIERES: { cle: Matiere; nom: string; icone: string; accent: string; teinte: string }[] = [
  { cle: 'physique', nom: 'Physique', icone: '⚡', accent: '#fbbf24', teinte: 'from-amber-500/25 to-orange-500/10' },
  { cle: 'chimie', nom: 'Chimie', icone: '⚗', accent: '#a78bfa', teinte: 'from-violet-500/25 to-indigo-500/10' },
  { cle: 'svt', nom: 'SVT', icone: '🧬', accent: '#34d399', teinte: 'from-emerald-500/25 to-teal-500/10' },
];
const NIVEAUX: { cle: Niveau; nom: string }[] = [
  { cle: '2bac', nom: '2ᵉ Bac PC' }, { cle: '1bac', nom: '1ʳᵉ Bac' }, { cle: 'tc', nom: 'Tronc commun' },
];
const CLE_FILTRES = 'moalim:labo:filtres';

export default function LaboHub() {
  const init = (() => { try { return JSON.parse(localStorage.getItem(CLE_FILTRES) || '{}'); } catch { return {}; } })();
  const [manips, setManips] = useState<Manip[] | null>(null);
  const [erreur, setErreur] = useState(false);
  const [matiere, setMatiere] = useState<Matiere | 'toutes'>(init.matiere || 'toutes');
  const [niveau, setNiveau] = useState<Niveau | ''>(init.niveau ?? '2bac');
  const [cherche, setCherche] = useState('');

  useEffect(() => {
    fetch('/labo/manips.json').then(r => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(d => setManips(d.manips || [])).catch(() => { setErreur(true); setManips([]); });
  }, []);
  useEffect(() => { try { localStorage.setItem(CLE_FILTRES, JSON.stringify({ matiere, niveau })); } catch { /* stockage refusé */ } }, [matiere, niveau]);

  const liste = useMemo(() => {
    const q = cherche.trim().toLowerCase();
    return (manips || []).filter(m => (matiere === 'toutes' || m.matiere === matiere) && (!niveau || m.niveau === niveau) && (!q || m.titre.toLowerCase().includes(q)));
  }, [manips, matiere, niveau, cherche]);
  const compte = (c: Matiere) => (manips || []).filter(m => m.matiere === c && (!niveau || m.niveau === niveau)).length;
  const puce = (actif: boolean) => `rounded-full border px-3 py-1 text-xs transition ${actif ? 'border-amber-200 bg-amber-200 text-slate-900' : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/10'}`;

  return (
    <MoalimShell>
      <StudentNavigation active="labo" />
      <style>{`@keyframes laboMonte{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}.labo-carte{animation:laboMonte .45s ease-out both}`}</style>
      <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
        <header>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-white"><FlaskConical className="h-6 w-6 text-amber-200" /> Labo virtuel 3D</h1>
          <p className="mt-1 max-w-2xl text-sm text-white/60">Les manipulations du programme sur une paillasse en 3D : tu pèses, tu verses, tu mesures comme au lycée,
            tu peux te tromper et recommencer. Chaque manip a une démonstration pas à pas, avec le professeur et sa voix.</p>
        </header>

        <section className="labo-carte mt-5 grid grid-cols-3 gap-2 sm:max-w-xl" style={{ animationDelay: '40ms' }}>
          {MATIERES.map(m => (
            <button key={m.cle} onClick={() => setMatiere(matiere === m.cle ? 'toutes' : m.cle)}
              className={`flex flex-col items-center gap-1 rounded-2xl border bg-gradient-to-br p-3 text-center transition hover:-translate-y-0.5 ${m.teinte} ${matiere === m.cle ? 'border-amber-200/70' : 'border-white/10'}`}>
              <span className="text-2xl" aria-hidden>{m.icone}</span>
              <span className="text-xs font-semibold text-white">{m.nom}</span>
              <span className="text-[11px] text-white/60">{manips ? `${compte(m.cle)} manip${compte(m.cle) > 1 ? 's' : ''}` : ''}</span>
            </button>))}
        </section>

        <section className="labo-carte mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3" style={{ animationDelay: '90ms' }} aria-label="Filtres">
          <button onClick={() => setMatiere('toutes')} className={puce(matiere === 'toutes')}>Toutes les matières</button>
          {MATIERES.map(m => <button key={m.cle} onClick={() => setMatiere(m.cle)}
            className={matiere === m.cle ? 'rounded-full border px-3 py-1 text-xs font-semibold text-slate-900 transition' : puce(false)}
            style={matiere === m.cle ? { background: m.accent, borderColor: m.accent } : undefined}>{m.icone} {m.nom}</button>)}
          <span className="mx-1 h-4 w-px bg-white/15" />
          {NIVEAUX.map(n => <button key={n.cle} onClick={() => setNiveau(niveau === n.cle ? '' : n.cle)} className={puce(niveau === n.cle)}>{n.nom}</button>)}
          <button onClick={() => setNiveau('')} className={puce(!niveau)}>Tous niveaux</button>
          <input value={cherche} onChange={e => setCherche(e.target.value)} placeholder="🔍 Chercher une manip…"
            className="ml-auto min-w-[180px] flex-1 rounded-full border border-white/15 bg-black/30 px-3 py-1.5 text-sm text-white outline-none placeholder:text-white/40 focus:border-amber-200/60 sm:flex-none" />
        </section>

        {manips === null ? <p className="mt-8 text-white/60">Chargement…</p> : (<>
          <p className="mt-4 text-xs text-white/50">{liste.length} manip{liste.length > 1 ? 's' : ''}</p>
          <div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {liste.map((m, i) => {
              const mt = MATIERES.find(x => x.cle === m.matiere)!;
              const style: CSSProperties = { animationDelay: `${Math.min(i, 11) * 45}ms`, borderColor: `${mt.accent}40` };
              return (
                <a key={m.fichier} href={`/labo/${m.fichier}`} target="_blank" rel="noopener"
                  className="labo-carte group flex flex-col gap-3 rounded-2xl border bg-white/[0.04] p-4 transition hover:-translate-y-0.5 hover:bg-white/[0.07]" style={style}>
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <span className="rounded-full px-2 py-0.5 text-slate-900" style={{ background: mt.accent }}>{mt.icone} {mt.nom}</span>
                    <span className="text-white/50">{NIVEAUX.find(n => n.cle === m.niveau)?.nom}</span>
                  </div>
                  <p className="flex-1 text-sm font-semibold leading-snug text-white group-hover:text-amber-100">{m.titre}</p>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/60">
                    {m.demo && <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5"><PlayCircle className="h-3.5 w-3.5" /> Démonstration</span>}
                    {m.voix && <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5"><Volume2 className="h-3.5 w-3.5" /> {m.audio ? 'Voix du prof' : 'Sous-titres du prof'}</span>}
                    <span className="ml-auto text-amber-200/80">Ouvrir ›</span>
                  </div>
                </a>);
            })}
          </div>
          {liste.length === 0 && <p className="mt-6 text-sm text-white/60">{erreur ? 'Le catalogue du labo est introuvable.' : 'Aucune manip avec ces filtres.'}</p>}
          <p className="mt-6 text-xs text-white/45">Conseil : ouvre les manips sur ordinateur ou sur téléphone en paysage.</p>
        </>)}
      </main>
      <MobileBottomNav active="labo" />
    </MoalimShell>
  );
}
