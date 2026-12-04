import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CourseDeck } from '../types';
import LignesCahier, { CHARTE } from '../memoire/LignesCahier';
import FiguresCahier from '../FigureCahier';
import { Formule } from '../Formule';
import { partiesDuResume, type FicheRevision, type Parcours, type PartieResume } from './fiches';

/**
 * Le résumé de fin, à compléter (4 décembre 2026, décision de l'utilisateur : aucune écriture pendant le cours ; à la
 * fin, un résumé bien structuré, schématisé, organisé, que l'élève complète).
 *
 * - Le résumé, ce sont les lignes du cahier du cours, mises en page avec la charte (`LignesCahier`) et leurs dessins
 *   (`FiguresCahier`), séance par séance ; la révision n'en garde que les blocs de ses diapositives.
 * - Les trous : l'extrait marqué dans la fiche (`trous`) ; l'élève touche un trou, puis un mot de la banque de la partie.
 *   Rien à écrire. Un mauvais mot : le trou tremble et reste vide, il est compté raté.
 * - Les trous ratés au moins une fois restent en orange une fois remplis (l'élève voit ce qu'il doit revoir) ; le PDF
 *   (impression) est propre : aucune couleur de réussite ou d'échec.
 * - Gardé dans le navigateur (`resume:<cours>:<parcours>`) ; chaque trou, au premier essai, part au suivi des acquis
 *   (type « resume ») comme les autres réponses du cours.
 */
interface Etat { remplis: Record<string, true>; rates: Record<string, number> }

interface Trou { cle: string; mot: string; partie: number; slideId: string; ligne: string }

const cleTrou = (bloc: string, i: number) => `${bloc}#${i}`;

function melanger<T>(xs: T[], graine: string): T[] {
  let h = 2166136261;
  for (const c of graine) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    const j = Math.abs(h) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function noterTrou(deckId: string, t: Trou, correct: boolean, reponse: string) {
  let jeton = '';
  try { jeton = localStorage.getItem('token') || ''; } catch { /* sans jeton */ }
  void fetch('/api/v1/course-player/acquis', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jeton}` },
    body: JSON.stringify({ deck_id: deckId, slide_id: t.slideId, cle: `resume:${t.cle}`, type: 'resume', correct, tentative: 1,
      enonce: t.ligne.slice(0, 500), reponse: reponse.slice(0, 500), methodes: {} }),
  }).catch(() => { /* le suivi ne doit jamais gêner l'élève */ });
}

export default function ResumeACompleter({ deck, fiche, parcours, onFermer }: {
  deck: CourseDeck; fiche: FicheRevision; parcours: Parcours; onFermer: () => void;
}) {
  const deckId = deck.stable_id || deck.id;
  const cleStock = `resume:${deckId}:${parcours}`;
  const parties = useMemo<PartieResume[]>(() => partiesDuResume(deck, fiche, parcours), [deck, fiche, parcours]);
  const trous = useMemo(() => {
    const out: Trou[] = [];
    parties.forEach((p, pi) => p.blocs.forEach(b => (b.cahier || []).forEach((c, i) => {
      const mot = fiche.trous[c.texte];
      if (mot && c.texte.includes(mot)) out.push({ cle: cleTrou(b.id, i), mot, partie: pi, slideId: b.slide_ids[b.slide_ids.length - 1], ligne: c.texte });
    })));
    return out;
  }, [parties, fiche]);
  const parCle = useMemo(() => new Map(trous.map(t => [t.cle, t])), [trous]);

  const [etat, setEtat] = useState<Etat>(() => {
    try { return { remplis: {}, rates: {}, ...JSON.parse(localStorage.getItem(cleStock) || '{}') }; } catch { return { remplis: {}, rates: {} }; }
  });
  useEffect(() => { try { localStorage.setItem(cleStock, JSON.stringify(etat)); } catch { /* stockage plein */ } }, [etat, cleStock]);

  const premierVide = useCallback((apres?: string) => {
    const k = apres ? trous.findIndex(t => t.cle === apres) : -1;
    return [...trous.slice(k + 1), ...trous.slice(0, k + 1)].find(t => !etat.remplis[t.cle])?.cle ?? null;
  }, [trous, etat.remplis]);
  const [choisi, setChoisi] = useState<string | null>(null);
  useEffect(() => { if (choisi === null) setChoisi(premierVide()); }, [choisi, premierVide]);
  // le trou choisi reste visible : la page défile jusqu'à lui (le suivant peut être dans la partie d'après)
  useEffect(() => {
    if (!choisi) return;
    document.querySelector(`[data-resume-a-completer] [data-trou="${CSS.escape(choisi)}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [choisi]);
  const [tremble, setTremble] = useState<string | null>(null);
  const noteAuPremierEssai = useRef<Set<string>>(new Set());

  const trouChoisi = choisi ? parCle.get(choisi) : undefined;
  const partieActive = trouChoisi?.partie ?? 0;
  // La banque de la partie : ses mots cachés, plus des pièges (4 décembre 2026, « la banque est trop facile » : avec
  // autant de mots que de trous, le dernier se remplit par élimination). D'abord les confusions classiques de la fiche
  // (`pieges`), puis d'autres mots cachés du cours, de même nature (formule ↔ formule, mot ↔ mot) ; la moitié du nombre
  // de mots, au moins 2, au plus 5.
  const banque = useMemo(() => {
    const graine = `${deckId}:${parties[partieActive]?.id}`;
    const mots = [...new Set(trous.filter(t => t.partie === partieActive).map(t => t.mot))];
    const voulu = Math.min(5, Math.max(2, Math.ceil(mots.length / 2)));
    const nature = (m: string) => (/[=+−×/·^→]|\d/.test(m) ? 'formule' : 'mot');
    const pris = new Set(mots);
    const pieges: string[] = [];
    const ajouter = (m: string) => { if (m && !pris.has(m) && pieges.length < voulu) { pris.add(m); pieges.push(m); } };
    melanger(mots, graine).forEach(m => (fiche.pieges?.[m] || []).slice(0, 1).forEach(ajouter));
    melanger(mots, graine).forEach(m => (fiche.pieges?.[m] || []).slice(1).forEach(ajouter));
    const natures = new Set(mots.map(nature));
    melanger([...new Set(Object.values(fiche.trous))].filter(m => natures.has(nature(m))), graine).forEach(ajouter);
    return melanger([...mots, ...pieges], graine);
  }, [trous, partieActive, deckId, parties, fiche]);
  // un mot de la partie déjà tout placé s'éteint ; un piège reste toujours là
  const restants = (mot: string) => !trous.some(t => t.partie === partieActive && t.mot === mot) || trous.some(t => t.partie === partieActive && t.mot === mot && !etat.remplis[t.cle]);

  const poser = (mot: string) => {
    const t = trouChoisi;
    if (!t || etat.remplis[t.cle]) return;
    const juste = mot === t.mot;
    if (!noteAuPremierEssai.current.has(t.cle) && !etat.remplis[t.cle] && !etat.rates[t.cle]) {
      noteAuPremierEssai.current.add(t.cle);
      noterTrou(deckId, t, juste, mot);
    }
    if (juste) {
      const remplis = { ...etat.remplis, [t.cle]: true as const };
      setEtat(e => ({ ...e, remplis }));
      const k = trous.findIndex(x => x.cle === t.cle);
      setChoisi([...trous.slice(k + 1), ...trous.slice(0, k + 1)].find(x => !remplis[x.cle])?.cle ?? null);
    } else {
      setEtat(e => ({ ...e, rates: { ...e.rates, [t.cle]: (e.rates[t.cle] || 0) + 1 } }));
      setTremble(t.cle);
      window.setTimeout(() => setTremble(null), 450);
    }
  };

  const faits = trous.filter(t => etat.remplis[t.cle]).length;
  const rates = trous.filter(t => etat.rates[t.cle]).length;
  const fini = trous.length > 0 && faits === trous.length;

  // une ligne du cahier, avec son trou s'il est dans ce morceau de texte
  const rendreLigne = (bloc: string, lignes: { texte: string }[]) => (t: string, i: number): ReactNode => {
    const tr = parCle.get(cleTrou(bloc, i));
    const k = tr ? t.indexOf(tr.mot) : -1;
    if (!tr || k < 0) return <Formule t={t} />;
    const rempli = !!etat.remplis[tr.cle];
    const rate = !!etat.rates[tr.cle];
    const actif = choisi === tr.cle;
    void lignes;
    return (
      <>
        {k > 0 && <Formule t={t.slice(0, k)} />}
        <button type="button" data-trou={tr.cle} onClick={() => !rempli && setChoisi(tr.cle)}
          className={`trou mx-0.5 inline-block min-w-[4.5em] rounded-md border-b-2 px-1.5 align-baseline transition-colors ${tremble === tr.cle ? 'trou-tremble' : ''}`}
          style={rempli
            ? { borderColor: 'transparent', color: rate ? '#fdba74' : '#86efac', background: rate ? '#fdba7418' : '#86efac14' }
            : { borderColor: actif ? '#fde68a' : '#f5f1dc88', background: actif ? '#fde68a26' : '#ffffff0d', minHeight: '1.3em' }}
          aria-label={rempli ? tr.mot : 'trou à compléter'}>
          {rempli ? <Formule t={tr.mot} /> : <span className="opacity-0">{tr.mot.slice(0, 12)}</span>}
        </button>
        {k + tr.mot.length < t.length && <Formule t={t.slice(k + tr.mot.length)} />}
      </>
    );
  };

  return (
    <div data-resume-a-completer className="absolute inset-0 z-[130] flex flex-col bg-[#0e2a1f] text-white print:static print:bg-white print:text-black">
      <style>{`
        .trou-tremble { animation: trouTremble .45s; }
        @keyframes trouTremble { 0%,100% { transform: translateX(0) } 25% { transform: translateX(-5px) } 75% { transform: translateX(5px) } }
        @media print {
          body * { visibility: hidden; }
          [data-resume-a-completer], [data-resume-a-completer] * { visibility: visible; }
          [data-resume-a-completer] { position: absolute; inset: 0; height: auto; overflow: visible; }
          [data-resume-a-completer] .pas-imprime { display: none !important; }
          [data-resume-a-completer] .trou { color: #000 !important; background: none !important; border-color: #000 !important; }
          [data-resume-a-completer] * { color: #111 !important; }
        }
      `}</style>
      <header className="pas-imprime flex shrink-0 items-center gap-2 border-b border-white/10 px-3 py-1.5">
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold" style={{ color: CHARTE.titre }}>
            ✍️ Résumé à compléter {parcours === 'revision' ? '— révision' : ''}
          </div>
          <div className="truncate text-xs text-white/60">{deck.title}</div>
        </div>
        <span className="whitespace-nowrap text-xs tabular-nums text-white/70">{faits}/{trous.length} trous{rates ? ` · ${rates} à revoir` : ''}</span>
        <button onClick={() => window.print()} className="rounded-full bg-white/10 px-3 py-1.5 text-xs hover:bg-white/20" title="Télécharger en PDF (imprimer)">🖨 PDF</button>
        <button onClick={onFermer} className="rounded-full bg-white/10 px-3 py-1.5 text-xs hover:bg-white/20" aria-label="Fermer le résumé">✕</button>
      </header>
      <h1 className="hidden print:block print:px-6 print:pt-4 print:text-xl print:font-bold">{deck.title} — résumé</h1>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3 print:overflow-visible md:px-6">
        <div className="mx-auto max-w-4xl space-y-6">
          {parties.map((p, pi) => (
            <section key={p.id} className={`rounded-2xl border p-3 md:p-4 print:border-black/20 ${pi === partieActive && !fini ? 'border-amber-200/40' : 'border-white/10'}`}>
              <h2 className="mb-2 text-center text-base font-semibold md:text-lg" style={{ color: CHARTE.sousTitre }}>{p.titre}</h2>
              <div className="space-y-4">
                {p.blocs.map(b => (
                  <div key={b.id} className="flex flex-col gap-3 md:flex-row">
                    <div className="min-w-0 flex-1 [&>div]:!text-[17px] md:[&>div]:!text-xl">
                      <LignesCahier textes={(b.cahier || []).map(c => c.texte)} rendre={rendreLigne(b.id, b.cahier || [])} />
                    </div>
                    {(b.cahier_figures || []).length > 0 && (
                      <FiguresCahier figures={b.cahier_figures} className="shrink-0 md:w-[38%]" />
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
          {fini && (
            <div className="pas-imprime rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-center">
              <div className="text-lg font-semibold text-emerald-100">Résumé complet 🎉</div>
              <p className="mt-1 text-sm text-white/70">
                {rates ? `${rates} trou${rates > 1 ? 's' : ''} en orange : ce sont les points à revoir.` : 'Tout juste du premier coup.'} Tu peux le garder en PDF.
              </p>
            </div>
          )}
        </div>
      </div>

      {!fini && trous.length > 0 && (
        <footer className="pas-imprime shrink-0 border-t border-white/10 bg-black/30 px-2 py-1.5">
          <div className="mb-1 text-[11px] text-white/55">
            {trouChoisi ? `Banque de mots — ${parties[partieActive]?.titre} : touche le mot qui va dans le trou jaune.` : 'Touche un trou.'}
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {banque.map(m => (
              <button key={m} onClick={() => poser(m)} disabled={!restants(m)}
                className="shrink-0 rounded-full border border-amber-200/40 bg-amber-100/10 px-3 py-1 text-[15px] text-amber-50 hover:bg-amber-100/20 disabled:opacity-30">
                <Formule t={m} />
              </button>
            ))}
          </div>
        </footer>
      )}
    </div>
  );
}
