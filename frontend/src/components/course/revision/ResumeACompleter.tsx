import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CourseDeck } from '../types';
import type { BlocCours } from '../memoire/api';
import LignesCahier, { CHARTE } from '../memoire/LignesCahier';
import FiguresCahier from '../FigureCahier';
import { Formule } from '../Formule';
import { partiesDuResume, type FicheRevision, type Parcours, type PartieResume } from './fiches';

/**
 * Le résumé de fin, à compléter (4 décembre 2026, décision de l'utilisateur : aucune écriture pendant le cours ; à la
 * fin, un résumé bien structuré, schématisé, organisé, que l'élève complète).
 *
 * - Le résumé, ce sont les lignes du cahier du cours, mises en page avec la charte (`LignesCahier`) et leurs dessins
 *   (`FiguresCahier`) ; la révision n'en garde que les blocs de ses diapositives.
 * - Page par page (4 décembre 2026, demande de l'utilisateur : « le résumé par page, ne pas tout montrer ; une fois
 *   complétée, passer à l'autre page ; à la fin, toute la leçon sous forme de cartes ») : une page par bloc du cours ;
 *   la page complétée passe seule à la suivante ; la dernière page montre toute la leçon en schéma relié (leçon → séances → blocs →
 *   mots-clés ; un bloc touché rouvre sa page). Le PDF garde tout, schéma compris.
 * - Les trous : l'extrait marqué dans la fiche (`trous`) ; l'élève touche un trou, puis un mot de la banque de la page
 *   (les mots passent à la ligne, jamais de défilement de côté). Rien à écrire. Un mauvais mot : le trou tremble et
 *   reste vide, il est compté raté.
 * - Les trous ratés au moins une fois restent en orange une fois remplis (l'élève voit ce qu'il doit revoir) ; le PDF
 *   (impression) est propre : aucune couleur de réussite ou d'échec.
 * - Gardé dans le navigateur (`resume:<cours>:<parcours>`, page ouverte comprise) ; chaque trou, au premier essai,
 *   part au suivi des acquis (type « resume ») comme les autres réponses du cours.
 */
interface Etat { remplis: Record<string, true>; rates: Record<string, number>; page?: number }

interface Trou { cle: string; mot: string; page: number; slideId: string; ligne: string }

/** Une page du résumé : un bloc du cours, avec le titre de sa séance. */
interface PageResume { bloc: BlocCours; seance: string; numSeance: number }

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

/** Le titre d'une séance sans « Séance 2 — » ni « Activité 1 : » : le schéma garde l'idée. */
function titreCourt(t: string): string {
  const c = t.replace(/^\s*S[ée]ance\s*\d+\s*[—–-]\s*/i, '').replace(/^\s*Activit[ée]\s*\d+\s*(\(suite\))?\s*:\s*/i, '').trim() || t;
  return c.charAt(0).toUpperCase() + c.slice(1);
}
const COULEUR_SEANCE = [CHARTE.sousTitre, CHARTE.definition, CHARTE.formule, CHARTE.methode, CHARTE.conclusion, CHARTE.attention];

export default function ResumeACompleter({ deck, fiche, parcours, onFermer }: {
  deck: CourseDeck; fiche: FicheRevision; parcours: Parcours; onFermer: () => void;
}) {
  const deckId = deck.stable_id || deck.id;
  const cleStock = `resume:${deckId}:${parcours}`;
  const parties = useMemo<PartieResume[]>(() => partiesDuResume(deck, fiche, parcours), [deck, fiche, parcours]);
  const pages = useMemo<PageResume[]>(
    () => parties.flatMap((p, pi) => p.blocs.map(bloc => ({ bloc, seance: p.titre, numSeance: pi }))), [parties]);
  const PAGE_CARTES = pages.length;
  const trous = useMemo(() => {
    const out: Trou[] = [];
    pages.forEach(({ bloc: b }, pg) => (b.cahier || []).forEach((c, i) => {
      const mot = fiche.trous[c.texte];
      if (mot && c.texte.includes(mot)) out.push({ cle: cleTrou(b.id, i), mot, page: pg, slideId: b.slide_ids[b.slide_ids.length - 1], ligne: c.texte });
    }));
    return out;
  }, [pages, fiche]);
  const parCle = useMemo(() => new Map(trous.map(t => [t.cle, t])), [trous]);

  const [etat, setEtat] = useState<Etat>(() => {
    try { return { remplis: {}, rates: {}, ...JSON.parse(localStorage.getItem(cleStock) || '{}') }; } catch { return { remplis: {}, rates: {} }; }
  });
  useEffect(() => { try { localStorage.setItem(cleStock, JSON.stringify(etat)); } catch { /* stockage plein */ } }, [etat, cleStock]);

  const page = Math.min(Math.max(0, etat.page ?? 0), PAGE_CARTES);
  const surCartes = page === PAGE_CARTES;
  const allerA = useCallback((n: number) => {
    setEtat(e => ({ ...e, page: n }));
    document.querySelector('[data-resume-a-completer] [data-defile]')?.scrollTo({ top: 0 });
  }, []);
  const trousDeLaPage = useMemo(() => trous.filter(t => t.page === page), [trous, page]);
  const pageFinie = (pg: number) => trous.every(t => t.page !== pg || etat.remplis[t.cle]);

  const [choisi, setChoisi] = useState<string | null>(null);
  // le trou choisi est toujours un trou vide de la page ouverte
  useEffect(() => {
    if (choisi && parCle.get(choisi)?.page === page && !etat.remplis[choisi]) return;
    const premier = trousDeLaPage.find(t => !etat.remplis[t.cle])?.cle ?? null;
    if (premier !== choisi) setChoisi(premier);
  }, [choisi, page, trousDeLaPage, etat.remplis, parCle]);
  useEffect(() => {
    if (!choisi) return;
    document.querySelector(`[data-resume-a-completer] [data-trou="${CSS.escape(choisi)}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [choisi]);
  const [tremble, setTremble] = useState<string | null>(null);
  const [bravo, setBravo] = useState(false);
  const noteAuPremierEssai = useRef<Set<string>>(new Set());

  const trouChoisi = choisi ? parCle.get(choisi) : undefined;
  // La banque de la page : ses mots cachés, plus des pièges (4 décembre 2026, « la banque est trop facile » : avec
  // autant de mots que de trous, le dernier se remplit par élimination). D'abord les confusions classiques de la fiche
  // (`pieges`), puis d'autres mots cachés du cours, de même nature (formule ↔ formule, mot ↔ mot) ; la moitié du nombre
  // de mots, au moins 2, au plus 5.
  const banque = useMemo(() => {
    const mots = [...new Set(trousDeLaPage.map(t => t.mot))];
    if (!mots.length) return [];
    const graine = `${deckId}:${pages[page]?.bloc.id}`;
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
  }, [trousDeLaPage, page, deckId, pages, fiche]);
  // un mot de la page déjà tout placé s'éteint ; un piège reste toujours là
  const restants = (mot: string) => !trousDeLaPage.some(t => t.mot === mot) || trousDeLaPage.some(t => t.mot === mot && !etat.remplis[t.cle]);

  const minuterie = useRef<number>();
  useEffect(() => () => window.clearTimeout(minuterie.current), []);
  const poser = (mot: string) => {
    const t = trouChoisi;
    if (!t || etat.remplis[t.cle]) return;
    const juste = mot === t.mot;
    if (!noteAuPremierEssai.current.has(t.cle) && !etat.rates[t.cle]) {
      noteAuPremierEssai.current.add(t.cle);
      noterTrou(deckId, t, juste, mot);
    }
    if (juste) {
      const remplis = { ...etat.remplis, [t.cle]: true as const };
      setEtat(e => ({ ...e, remplis }));
      const suivant = trousDeLaPage.find(x => !remplis[x.cle]);
      setChoisi(suivant?.cle ?? null);
      // la page est complète : un instant pour la voir remplie, puis la page suivante (ou les cartes)
      if (!suivant) {
        setBravo(true);
        window.clearTimeout(minuterie.current);
        minuterie.current = window.setTimeout(() => { setBravo(false); allerA(Math.min(page + 1, PAGE_CARTES)); }, 1300);
      }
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
  const rendreLigne = (bloc: string) => (t: string, i: number): ReactNode => {
    const tr = parCle.get(cleTrou(bloc, i));
    const k = tr ? t.indexOf(tr.mot) : -1;
    if (!tr || k < 0) return <Formule t={t} />;
    const rempli = !!etat.remplis[tr.cle];
    const rate = !!etat.rates[tr.cle];
    const actif = choisi === tr.cle;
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

  const unePage = ({ bloc: b, seance }: PageResume, pg: number) => (
    <section key={b.id} data-page={pg} className={`${pg === page ? '' : 'hidden'} print:mb-6 print:block`}>
      <div className="mb-1 text-center text-xs text-white/50">{seance}</div>
      {b.titre && (
        <h2 className="mb-3 text-center text-lg font-semibold md:text-xl court:mb-1.5 court:text-base" style={{ color: CHARTE.sousTitre }}>{b.titre}</h2>
      )}
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="min-w-0 flex-1 [&>div]:!text-[17px] md:[&>div]:!text-xl">
          <LignesCahier textes={(b.cahier || []).map(c => c.texte)} rendre={rendreLigne(b.id)} />
        </div>
        {(b.cahier_figures || []).length > 0 && (
          <FiguresCahier figures={b.cahier_figures} className="shrink-0 md:w-[38%]" />
        )}
      </div>
    </section>
  );

  // La dernière page : toute la leçon en un schéma relié (4 décembre 2026, demande de l'utilisateur : « comme un
  // schéma avec des liaisons simplifiées », pas des cartes en grille). La leçon → ses séances → leurs blocs → les
  // mots-clés ; un mot pas encore trouvé reste caché ; un bloc touché rouvre sa page.
  const seances = parties.map((p, si) => ({ titre: titreCourt(p.titre), si, pages: pages.map((x, pg) => ({ ...x, pg })).filter(x => x.numSeance === si) }));
  const cartes = (
    <section data-page="schema" className={`${surCartes ? '' : 'hidden'} print:block print:break-before-page`}>
      <style>{`
        .mm-l { position: relative; padding-left: 26px; display: flex; flex-direction: column; justify-content: center; }
        .mm-l::before { content: ''; position: absolute; left: 0; top: 50%; width: 13px; border-top: 2px solid var(--c); }
        .mm-l > li { position: relative; padding: 4px 0; display: flex; align-items: center; }
        .mm-l > li::before { content: ''; position: absolute; left: -13px; top: 50%; width: 13px; border-top: 2px solid var(--c); }
        .mm-l > li::after { content: ''; position: absolute; left: -13px; top: 0; bottom: 0; border-left: 2px solid var(--c); }
        .mm-l > li:first-child::after { top: 50%; }
        .mm-l > li:last-child::after { bottom: 50%; }
        .mm-l > li:only-child::after { display: none; }
        @media print { .mm-l, .mm-l > li { --c: #555 !important; } }
        .mm-cadre { container-type: inline-size; }
        .mm-tronc { display: flex; align-items: center; }
        @container (max-width: 600px) {
          .mm-tronc { flex-direction: column; align-items: stretch; }
          .mm-racine { width: auto !important; margin: 0 auto 2px; padding: 6px 10px !important; }
          .mm-tronc > .mm-l { padding-left: 14px; }
          .mm-tronc > .mm-l::before { display: none; }
          .mm-tronc > .mm-l > li:first-child::after { top: 0; }
          .mm-seance { width: 84px !important; font-size: 11px !important; }
          .mm-bloc-li { flex-wrap: wrap; }
          .mm-bloc { width: auto !important; flex: 1 1 100%; }
          .mm-tiret { display: none; }
          .mm-mots { flex-basis: 100%; margin-top: 3px; }
        }
      `}</style>
      <h2 className="mb-1 text-center text-lg font-semibold md:text-xl court:text-base" style={{ color: CHARTE.titre }}>🧠 Toute la leçon en schéma</h2>
      <p className="pas-imprime mb-2 text-center text-xs text-white/55 court:mb-1">
        {fini
          ? (rates ? `Résumé complet. ${rates} mot${rates > 1 ? 's' : ''} en orange : les points à revoir.` : 'Résumé complet, tout juste du premier coup 🎉')
          : 'Touche une partie pour ouvrir sa page.'}
      </p>
      <div className="mm-cadre pb-2">
      <div className="mm-tronc" style={{ ['--c' as string]: '#f5f1dc55' }}>
        <div className="mm-racine w-[120px] shrink-0 rounded-2xl border-2 px-2 py-3 text-center text-[14px] font-bold leading-tight court:w-[96px] court:text-[12px]"
          style={{ borderColor: CHARTE.titre, color: CHARTE.titre, background: '#fde68a14' }}>{deck.title}</div>
        <ul className="mm-l min-w-0 flex-1">
          {seances.map(({ titre, si, pages: ps }) => {
            const c = COULEUR_SEANCE[si % COULEUR_SEANCE.length];
            return (
              <li key={si} style={{ ['--c' as string]: c }}>
                <div className="mm-seance w-[130px] shrink-0 rounded-xl border-2 px-2 py-1.5 text-center text-[13px] font-semibold leading-tight court:w-[100px] court:text-[11px]"
                  style={{ borderColor: c, color: c, background: `${c}14` }}>{titre}</div>
                <ul className="mm-l min-w-0 flex-1">
                  {ps.map(({ bloc: b, pg }) => {
                    const mots = trous.filter(t => t.page === pg);
                    return (
                      <li key={b.id} className="mm-bloc-li">
                        <button type="button" onClick={() => allerA(pg)} data-carte={pg}
                          className="mm-bloc w-[170px] shrink-0 rounded-lg border bg-white/[0.04] px-2 py-1 text-left text-[13px] leading-tight text-white/90 transition hover:bg-white/[0.1] court:w-[130px] court:text-[11px]"
                          style={{ borderColor: `${c}88` }}>
                          <span className="mr-1 tabular-nums text-white/45">{pg + 1}.</span>{b.titre || `Page ${pg + 1}`}
                          {mots.length > 0 && <span className="pas-imprime ml-1 text-[10px]">{pageFinie(pg) ? '✅' : ''}</span>}
                        </button>
                        {mots.length > 0 && (
                          <>
                            <span className="mm-tiret mx-1 h-0 w-3 shrink-0 border-t-2 border-dashed" style={{ borderColor: `${c}88` }} />
                            <div className="mm-mots flex min-w-0 flex-1 flex-wrap gap-1">
                              {mots.map(t => (
                                <span key={t.cle} className="rounded-full px-2 py-0.5 text-[12.5px] leading-tight court:px-1.5 court:text-[11px]"
                                  style={etat.remplis[t.cle]
                                    ? { background: etat.rates[t.cle] ? '#fdba7422' : '#86efac1c', color: etat.rates[t.cle] ? '#fdba74' : '#86efac' }
                                    : { background: '#ffffff10', color: '#ffffff60' }}>
                                  {etat.remplis[t.cle] ? <Formule t={t.mot} /> : '• • •'}
                                </span>
                              ))}
                            </div>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      </div>
      </div>
    </section>
  );

  const banqueVisible = !surCartes && trousDeLaPage.length > 0 && !pageFinie(page);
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
      <header className="pas-imprime flex shrink-0 items-center gap-2 border-b border-white/10 px-3 py-1.5 court:py-1">
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold" style={{ color: CHARTE.titre }}>
            ✍️ Résumé à compléter {parcours === 'revision' ? '— révision' : ''}
          </div>
          <div className="truncate text-xs text-white/60 court:hidden">{deck.title}</div>
        </div>
        <span className="whitespace-nowrap text-xs tabular-nums text-white/70">{faits}/{trous.length} trous{rates ? ` · ${rates} à revoir` : ''}</span>
        <button onClick={() => window.print()} className="rounded-full bg-white/10 px-3 py-1.5 text-xs hover:bg-white/20" title="Télécharger en PDF (imprimer)">🖨 PDF</button>
        <button onClick={onFermer} className="rounded-full bg-white/10 px-3 py-1.5 text-xs hover:bg-white/20" aria-label="Fermer le résumé">✕</button>
      </header>
      <h1 className="hidden print:block print:px-6 print:pt-4 print:text-xl print:font-bold">{deck.title} — résumé</h1>

      <div data-defile className="relative min-h-0 flex-1 overflow-y-auto px-3 py-3 print:overflow-visible md:px-6 court:py-2">
        <div className="mx-auto max-w-4xl">
          {pages.map(unePage)}
          {cartes}
        </div>
        {bravo && (
          <div className="pas-imprime pointer-events-none sticky bottom-2 mx-auto mt-3 w-fit rounded-full bg-emerald-500/90 px-4 py-1.5 text-sm font-semibold text-white shadow-lg">
            ✓ Page complète — {page + 1 < PAGE_CARTES ? 'page suivante…' : 'le schéma de la leçon…'}
          </div>
        )}
      </div>

      <footer className="pas-imprime shrink-0 border-t border-white/10 bg-black/30 px-2 py-1.5 court:py-1">
        {banqueVisible && (
          <>
            <div className="mb-1 text-center text-[11px] text-white/55 court:hidden">
              {trouChoisi ? 'Touche le mot qui va dans le trou jaune.' : 'Touche un trou.'}
            </div>
            {/* les mots passent à la ligne : jamais de défilement de côté (demande de l'utilisateur, 04/12) */}
            <div data-banque className="mb-1.5 flex flex-wrap justify-center gap-1.5 court:mb-1 court:gap-1">
              {banque.map(m => (
                <button key={m} onClick={() => poser(m)} disabled={!restants(m)}
                  className="rounded-full border border-amber-200/40 bg-amber-100/10 px-3 py-1 text-[15px] text-amber-50 hover:bg-amber-100/20 disabled:opacity-30 court:py-0.5 court:text-[13px]">
                  <Formule t={m} />
                </button>
              ))}
            </div>
          </>
        )}
        <nav className="flex items-center gap-2">
          <button onClick={() => allerA(page - 1)} disabled={page === 0}
            className="rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/20 disabled:opacity-30">← Précédente</button>
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-1">
            {pages.map((_, pg) => (
              <button key={pg} onClick={() => allerA(pg)} aria-label={`Page ${pg + 1}`}
                className={`h-2 rounded-full transition-all ${pg === page ? 'w-5 bg-amber-200' : pageFinie(pg) ? 'w-2 bg-emerald-400/70' : 'w-2 bg-white/25'}`} />
            ))}
            <button onClick={() => allerA(PAGE_CARTES)} aria-label="Toute la leçon en schéma"
              className={`ml-1 text-xs ${surCartes ? 'opacity-100' : 'opacity-50'}`}>🧠</button>
          </div>
          <span className="hidden whitespace-nowrap text-xs tabular-nums text-white/55 sm:inline">
            {surCartes ? 'Schéma' : `Page ${page + 1}/${PAGE_CARTES}`}
          </span>
          <button onClick={() => allerA(page + 1)} disabled={surCartes}
            className="rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/20 disabled:opacity-30">
            {page + 1 === PAGE_CARTES ? 'Le schéma →' : 'Suivante →'}
          </button>
        </nav>
      </footer>
    </div>
  );
}
