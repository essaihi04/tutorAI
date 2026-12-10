import { useCallback, useEffect, useState } from 'react';
import RappelDebutSeance from './RappelDebutSeance';
import { changerPreferences, lireAccueil, noter, type Accueil } from './api';

/**
 * Les rappels sur l'écran d'accueil de l'élève (skill `suivi-des-acquis`, section 8) : seulement quand quelque chose
 * est dû pour CET élève. Le badge est toujours là s'il y a du dû ; la bannière (« 3 rappels de physique-chimie
 * t'attendent (3 min) ») vient à son heure habituelle, une fois par jour au plus, et se fait discrète après plusieurs
 * ignorées (décidé par le serveur, `memoire_longue.accueil`). Un geste ouvre le rappel ; un geste change l'heure ou
 * coupe les notifications. `?rappel=<matière>` dans l'adresse ouvre directement le rappel (lien d'une notification).
 */
const HEURES = [7, 12, 14, 17, 18, 19, 20, 21, 22];

export default function BanniereRappels() {
  const [a, setA] = useState<Accueil | null>(null);
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [reglage, setReglage] = useState(false);
  const [liste, setListe] = useState(false);

  const charger = useCallback(() => { lireAccueil().then(setA).catch(() => setA(null)); }, []);
  useEffect(() => {
    charger();
    const m = new URLSearchParams(window.location.search).get('rappel');
    if (m) { setOuvert(m); void noter({ evenement: 'notification', action: 'ouverte', matiere: m }); }
  }, [charger]);

  const ouvrir = (matiere: string) => { setOuvert(matiere); void noter({ evenement: 'notification', action: 'ouverte', matiere }); };
  const regler = async (p: { heure: number | null; coupees: boolean }) => {
    setReglage(false);
    setA(x => (x ? { ...x, preferences: p, heure: p.heure ?? x.heure, notification: p.coupees ? null : x.notification } : x));
    await changerPreferences(p).catch(() => null);
    charger();
  };


  const minutes = (n: number) => Math.max(1, Math.ceil(n * 0.7));
  const groupes = a ? Object.keys(a.dus).sort((x, y) => a.dus[y] - a.dus[x]).map(m => ({
    matiere: m, lignes: (a.liste || []).filter(l => l.matiere === m),
  })).filter(g => g.lignes.length) : [];
  const retard = (j: number) => (j <= 0 ? 'pour aujourd’hui' : j === 1 ? 'depuis hier' : `depuis ${j} jours`);

  return (
    <>
      {/* Une seule entrée (10/12/2026) : le nombre de rappels d'aujourd'hui ; un clic déroule la liste, notion par notion. */}
      {a && a.badge > 0 && (
        <div data-rappels="entree" className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setListe(true)} aria-haspopup="dialog"
            className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-3.5 py-2 text-[15px] font-bold text-amber-100 hover:bg-amber-300/20 court:py-1.5 court:text-[13px]">
            🔁 {a.badge} rappel{a.badge > 1 ? 's' : ''} aujourd’hui · {minutes(a.badge)} min <span aria-hidden className="text-amber-200/70">▾</span>
          </button>
          <button type="button" onClick={() => setReglage(r => !r)} title="Changer l’heure ou couper les rappels" className="text-[13px] text-white/45 hover:text-white/80">
            {a.preferences.coupees ? '🔕 coupés' : `⏰ ${a.heure} h`}
          </button>
          {reglage && <Reglage a={a} onChoix={regler} />}
        </div>
      )}

      {liste && a && !ouvert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm sm:p-6" role="dialog" aria-label="Mes rappels d’aujourd’hui"
          onClick={e => { if (e.target === e.currentTarget) setListe(false); }}>
          <div data-rappels="liste" className="flex max-h-[min(88vh,720px)] w-full max-w-2xl flex-col rounded-2xl border border-white/15 bg-[#14201a] text-white court:max-h-[96vh]">
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3 court:py-2">
              <div className="mr-auto min-w-0">
                <h2 className="text-lg font-black court:text-base">🔁 Mes rappels d’aujourd’hui</h2>
                <p className="text-[13px] text-white/55 court:hidden">Une question par notion, sans le cours. Ce que tu retrouves aujourd’hui, tu le gardes pour le bac.</p>
              </div>
              <button type="button" onClick={() => setListe(false)} aria-label="Fermer" className="rounded-full px-3 py-1 text-[15px] text-white/60 hover:text-white">Plus tard ✕</button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 court:py-2">
              {groupes.map(g => (
                <section key={g.matiere} className="mb-4 last:mb-0">
                  <div className="sticky top-0 z-10 -mx-1 mb-1.5 flex items-center gap-2 bg-[#14201a] px-1 py-1.5">
                    <h3 className="mr-auto text-[15px] font-bold text-amber-100">{g.lignes[0].nom_matiere} · {g.lignes.length} rappel{g.lignes.length > 1 ? 's' : ''}</h3>
                    <button type="button" onClick={() => ouvrir(g.matiere)}
                      className="rounded-full bg-amber-300 px-4 py-1.5 text-[15px] font-black text-slate-950 hover:bg-amber-200 court:text-[13px]">
                      Commencer · {minutes(g.lignes.length)} min
                    </button>
                  </div>
                  <ul className="flex flex-col gap-1.5">
                    {g.lignes.map(l => (
                      <li key={`${l.cours_id}:${l.competence_id}`} className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">
                        <p className="text-[15px] font-semibold leading-snug text-white">{l.competence}</p>
                        <p className="mt-0.5 text-[13px] text-white/55">{l.cours_titre} · <span className={l.jours_de_retard > 3 ? 'text-rose-200/90' : ''}>à revoir {retard(l.jours_de_retard)}</span></p>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              {(a.en_attente || 0) > 0 && (
                <p className="mt-3 text-[13px] text-white/50">{a.en_attente} autre{a.en_attente! > 1 ? 's' : ''} notion{a.en_attente! > 1 ? 's' : ''} reviendr{a.en_attente! > 1 ? 'ont' : 'a'} les jours suivants : 5 par matière et par jour au plus.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {ouvert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm sm:p-6">
          <div className="relative mt-8 h-[min(85vh,720px)] w-full max-w-2xl">
            <button type="button" onClick={() => { setOuvert(null); charger(); }} aria-label="Fermer"
              className="absolute -top-9 right-0 z-10 rounded-full px-3 py-1 text-[15px] text-white/60 hover:text-white">Plus tard ✕</button>
            <RappelDebutSeance matiere={ouvert} libelleFin="Fini ✓" onFini={() => { setOuvert(null); charger(); }} />
          </div>
        </div>
      )}
    </>
  );
}

function Reglage({ a, onChoix }: { a: Accueil; onChoix: (p: { heure: number | null; coupees: boolean }) => void }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs" style={{ fontFamily: 'system-ui, sans-serif' }}>
      <span className="mr-1 text-white/45">Me le rappeler à</span>
      {HEURES.map(h => (
        <button key={h} type="button" onClick={() => onChoix({ heure: h, coupees: false })}
          className={`rounded-full px-2.5 py-1 ${a.heure === h && !a.preferences.coupees ? 'bg-amber-300 text-slate-950' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}>{h} h</button>
      ))}
      {a.heure_habituelle !== null && a.preferences.heure !== null && (
        <button type="button" onClick={() => onChoix({ heure: null, coupees: false })} className="rounded-full bg-white/10 px-2.5 py-1 text-white/70 hover:bg-white/20">
          mon heure habituelle ({a.heure_habituelle} h)
        </button>
      )}
      {a.preferences.coupees
        ? <button type="button" onClick={() => onChoix({ heure: a.preferences.heure, coupees: false })} className="rounded-full bg-white/10 px-2.5 py-1 text-white/70 hover:bg-white/20">🔔 Réactiver</button>
        : <button type="button" onClick={() => onChoix({ heure: a.preferences.heure, coupees: true })} className="rounded-full bg-white/10 px-2.5 py-1 text-white/70 hover:bg-white/20">🔕 Couper</button>}
    </div>
  );
}
