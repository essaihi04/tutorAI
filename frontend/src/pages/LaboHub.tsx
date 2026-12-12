/**
 * La partie « Labo » (décembre 2026), à côté de Cours et Exercices : les manipulations du labo virtuel 3D, filtrées par
 * matière (physique, chimie, SVT), pour le 2ᵉ Bac PC BIOF. Le catalogue `/labo/manips.json` est écrit par scripts/publier_labo.py
 * à partir du menu des manips (labo-2bac/labs-nav.html), réduit au 2ᵉ Bac PC BIOF ; chaque carte ouvre la manip
 * (/labo/<page>.html, servie telle quelle par nginx) en plein écran DANS l'application, sans nouvel onglet ni changement
 * d'adresse (demande de l'enseignant, déc. 2026). « Retour », le bouton précédent du navigateur ou « 🏠 Toutes les manips »
 * du menu de la manip (message `{ labo: "fermer" }`) ramènent à la liste.
 */
import { cablageDuLabo, type LienLabo } from '../services/laboCablage';
import ChargementProf from '../components/ChargementProf';
import { lireProfil, type Profil } from '../services/profilEleve';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowLeft, FlaskConical, PlayCircle, Volume2 } from 'lucide-react';
import MoalimShell from '../components/MoalimShell';
import StudentNavigation from '../components/StudentNavigation';
import MobileBottomNav from '../components/MobileBottomNav';
import EvaluationDeLaManip, { envoyerALaManip, useMessagesDuLabo, type EvaluationLabo } from '../components/course/EvaluationDeLaManip';

type Matiere = 'physique' | 'chimie' | 'svt';
interface Manip { fichier: string; titre: string; groupe: string; matiere: Matiere; niveau: string; demo: boolean; voix: boolean; audio: number }

const MATIERES: { cle: Matiere; nom: string; icone: string; accent: string; teinte: string }[] = [
  { cle: 'physique', nom: 'Physique', icone: '⚡', accent: '#fbbf24', teinte: 'from-amber-500/25 to-orange-500/10' },
  { cle: 'chimie', nom: 'Chimie', icone: '⚗', accent: '#fb923c', teinte: 'from-orange-500/25 to-rose-500/10' },
  { cle: 'svt', nom: 'SVT', icone: '🧬', accent: '#34d399', teinte: 'from-emerald-500/25 to-teal-500/10' },
];
const CLE_FILTRES = 'moalim:labo:filtres';

export default function LaboHub() {
  const init = (() => { try { return JSON.parse(localStorage.getItem(CLE_FILTRES) || '{}'); } catch { return {}; } })();
  const [manips, setManips] = useState<Manip[] | null>(null);
  const [erreur, setErreur] = useState(false);
  const [matiere, setMatiere] = useState<Matiere | 'toutes'>(init.matiere || 'toutes');
  const [cherche, setCherche] = useState('');
  const [ouverte, setOuverte] = useState<Manip | null>(null);
  const historique = useRef(false);
  const [liens, setLiens] = useState<LienLabo[]>([]);
  useEffect(() => { void cablageDuLabo().then(setLiens); }, []);
  const [profil, setProfil] = useState<Profil | null>(null);
  useEffect(() => { lireProfil().then(setProfil).catch(() => undefined); }, []);

  useEffect(() => {
    fetch('/labo/manips.json').then(r => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(d => setManips((d.manips || []).filter((m: Manip) => m.niveau === '2bac'))).catch(() => { setErreur(true); setManips([]); });
  }, []);
  useEffect(() => { try { localStorage.setItem(CLE_FILTRES, JSON.stringify({ matiere })); } catch { /* stockage refusé */ } }, [matiere]);

  // Manip ouverte dans la page : une entrée d'historique à la même adresse, pour que « précédent » referme la manip.
  const ouvrir = (m: Manip) => { history.pushState({ laboManip: m.fichier }, '', location.href); historique.current = true; setOuverte(m); };
  const fermer = () => { if (historique.current) history.back(); else setOuverte(null); };
  useEffect(() => {
    const surRetour = () => { historique.current = false; setOuverte(null); setEvaluation(null); };
    addEventListener('popstate', surRetour);
    return () => removeEventListener('popstate', surRetour);
  }, []);
  // la manip envoie son évaluation une fois finie (comme dans les cours), ou demande à revenir à la liste
  const [evaluation, setEvaluation] = useState<EvaluationLabo | null>(null);
  const cadre = useRef<HTMLIFrameElement | null>(null);
  useMessagesDuLabo(!!ouverte, cadre, { onFermer: () => fermer(), onEvaluation: setEvaluation });
  useEffect(() => { if (!ouverte) return; const o = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = o; }; }, [ouverte]);

  /** le ou les cours que cette manip sert (câblage du labo) */
  const coursDe = (fichier: string) => [...new Set(liens.filter(l => l.manip === fichier && l.cours_titre).map(l => l.cours_titre))].join(' · ');
  /** la notion que l'élève doit reprendre et que cette manip travaille (profil unique de l'élève), ou '' */
  const aRevoir = (fichier: string) => {
    for (const l of liens.filter(x => x.manip === fichier)) {
      const n = (profil?.cours?.[l.cours]?.lacunes || []).find(x => l.competences.includes(x.id));
      if (n) return n.label;
    }
    return '';
  };
  const liste = useMemo(() => {
    const q = cherche.trim().toLowerCase();
    const l = (manips || []).filter(m => (matiere === 'toutes' || m.matiere === matiere) && (!q || m.titre.toLowerCase().includes(q)));
    // les manips des notions à reprendre d'abord (tri stable : l'ordre du catalogue est gardé pour le reste)
    return [...l].sort((a, b) => Number(!!aRevoir(b.fichier)) - Number(!!aRevoir(a.fichier)));
  }, [manips, matiere, cherche, liens, profil]);
  const compte = (c: Matiere) => (manips || []).filter(m => m.matiere === c).length;
  const puce = (actif: boolean) => `inline-flex min-h-11 items-center rounded-full border px-4 text-sm transition sm:min-h-9 sm:px-3 sm:text-xs ${actif ? 'border-amber-200 bg-amber-200 text-slate-900' : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/10'}`;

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
              <span className="text-xs text-white/60">{manips ? `${compte(m.cle)} manip${compte(m.cle) > 1 ? 's' : ''}` : ''}</span>
            </button>))}
        </section>

        <section className="labo-carte mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3" style={{ animationDelay: '90ms' }} aria-label="Filtres">
          <button onClick={() => setMatiere('toutes')} className={puce(matiere === 'toutes')}>Toutes les matières</button>
          {MATIERES.map(m => <button key={m.cle} onClick={() => setMatiere(m.cle)}
            className={matiere === m.cle ? 'inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold text-slate-900 transition sm:min-h-9 sm:px-3 sm:text-xs' : puce(false)}
            style={matiere === m.cle ? { background: m.accent, borderColor: m.accent } : undefined}>{m.icone} {m.nom}</button>)}
          <input value={cherche} onChange={e => setCherche(e.target.value)} placeholder="🔍 Chercher une manip…"
            className="ml-auto min-w-[180px] flex-1 min-h-11 rounded-full border border-white/15 bg-black/30 px-4 py-1.5 text-sm text-white outline-none placeholder:text-white/60 sm:min-h-9 focus:border-amber-200/60 sm:flex-none" />
        </section>

        {manips === null ? <ChargementProf bloc message="Le prof prépare la paillasse…" /> : (<>
          <p className="mt-4 text-xs text-white/50">{liste.length} manip{liste.length > 1 ? 's' : ''}</p>
          <div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {liste.map((m, i) => {
              const mt = MATIERES.find(x => x.cle === m.matiere)!;
              const style: CSSProperties = { animationDelay: `${Math.min(i, 11) * 45}ms`, borderColor: `${mt.accent}40` };
              return (
                <a key={m.fichier} href={`/labo/${m.fichier}`} onClick={e => { if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); ouvrir(m); } }}
                  className="labo-carte group flex flex-col gap-3 rounded-2xl border bg-white/[0.04] p-4 transition hover:-translate-y-0.5 hover:bg-white/[0.07]" style={style}>
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <span className="rounded-full px-2 py-0.5 text-slate-900" style={{ background: mt.accent }}>{mt.icone} {mt.nom}</span>
                    <span className="text-white/50">2ᵉ Bac PC BIOF</span>
                  </div>
                  <p className="flex-1 text-sm font-semibold leading-snug text-white group-hover:text-amber-100">{m.titre}</p>
                  {coursDe(m.fichier) && <p className="text-xs text-emerald-200/85">📘 Cours : {coursDe(m.fichier)}</p>}
                  {aRevoir(m.fichier) && <p className="line-clamp-2 rounded-lg bg-rose-400/15 px-2 py-1 text-xs font-semibold text-rose-100" title={aRevoir(m.fichier)}>À revoir pour toi : {aRevoir(m.fichier)}</p>}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-white/60">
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
      {ouverte && (
        <div className="fixed inset-0 z-[100] bg-[#0b111a]" role="dialog" aria-label={ouverte.titre}>
          <iframe ref={cadre} key={ouverte.fichier} src={`/labo/${ouverte.fichier}`} title={ouverte.titre}
            allow="microphone; autoplay; fullscreen" className="h-full w-full border-0" />
          <button onClick={fermer} title="Revenir à la liste des manips"
            className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1 rounded-full border border-white/20 bg-slate-900/85 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur hover:bg-slate-800">
            <ArrowLeft className="h-3.5 w-3.5" /> Manips
          </button>
          {evaluation && (
            <div className="absolute inset-0 z-20 flex items-stretch justify-center bg-[#070718]/92 p-2 backdrop-blur-sm sm:p-3">
              <div className="h-full w-full max-w-6xl">
                <EvaluationDeLaManip evaluation={evaluation} onRevenir={() => setEvaluation(null)}
                  onRefaireDemo={() => { setEvaluation(null); envoyerALaManip(cadre.current, { faire: 'demo' }); }}
                  libelleSortie="Toutes les manips" onSortir={() => { setEvaluation(null); fermer(); }} />
              </div>
            </div>
          )}
        </div>)}
    </MoalimShell>
  );
}
