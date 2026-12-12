import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { frequentsDe, libelleDe, ongletsDe, paveDe, texteDe, touchesDe, touchesQuestion, type MatiereClavier, type NomOnglet, type Touche } from './clavierTouches';
import { agirDansLeChamp, insererAuCurseur, type ActionClavier } from './clavierChamp';
import { estTactile } from './clavierVue';

/**
 * Le clavier scientifique (user rule, 10 novembre 2026 ; refait le 11 décembre 2026, élève testeur n° 2 : « les élèves
 * ne trouvent pas souvent les éléments qui aident à répondre »).
 *  - une rangée fixe : les huit signes les plus écrits de la matière, visibles quel que soit l'onglet ;
 *  - « ★ » d'abord : les touches de CETTE question (pistes préparées, sans celles qui donnent la réponse) et la famille
 *    de symboles du chapitre (cadre de référence PC) ;
 *  - puis un seul rang d'onglets courts, ordonnés selon la matière : chaque touche est à un geste (deux s'il faut
 *    changer d'onglet), plus de sections cachées dans les onglets ;
 *  - appui long : les variantes d'une touche (λ → λ₀, λ₁…) ; gabarits : la fraction, la racine, ln(), les crochets
 *    posent leur forme et le curseur dedans ;
 *  - ◀ ▶ ⌫ : déplacer le curseur et effacer sans le clavier du téléphone.
 *  - (11/12/2026, user) le pavé des chiffres À CÔTÉ des touches (bouton « 0-9 » pour le ranger) ; un petit ÉCRAN en haut
 *    du clavier montre en direct ce que l'élève écrit, curseur compris : la réponse reste visible quel que soit l'écran ;
 *    sur téléphone, le clavier ouvert remplace celui du téléphone (« abc » y revient pour écrire des lettres).
 * Les touches et leurs sources : `clavierTouches.ts`. Touches de 44 px (36 px sur téléphone en paysage), texte ≥ 15 px.
 */

/** L'écran du clavier : la ligne que l'élève écrit, avec le curseur, toujours visible (comme l'écran d'une calculatrice). */
export function EcranSaisie({ lire, valeur }: {
  /** le champ où l'élève écrit (lu hors du rendu : son curseur) */
  lire: () => Champ | null; valeur: string }) {
  const [place, setPlace] = useState<number | null>(null);
  const boite = useRef<HTMLDivElement>(null);
  const trait = useRef<HTMLSpanElement>(null);
  const lireRef = useRef(lire);
  useEffect(() => { lireRef.current = lire; });
  // le curseur bouge sans que le texte change (◀ ▶, un toucher dans le champ)
  useEffect(() => {
    const suivre = () => setPlace(lireRef.current()?.selectionStart ?? null);
    suivre();
    document.addEventListener('selectionchange', suivre);
    document.addEventListener('keyup', suivre);
    document.addEventListener('pointerup', suivre);
    return () => { document.removeEventListener('selectionchange', suivre); document.removeEventListener('keyup', suivre); document.removeEventListener('pointerup', suivre); };
  }, []);
  // après une frappe ou une touche, le curseur est posé à l'image suivante
  useEffect(() => {
    const image = requestAnimationFrame(() => requestAnimationFrame(() => setPlace(lireRef.current()?.selectionStart ?? null)));
    return () => cancelAnimationFrame(image);
  }, [valeur]);
  const c = Math.min(valeur.length, place ?? valeur.length);
  // la ligne du curseur seulement
  const debut = valeur.lastIndexOf('\n', c - 1) + 1;
  const finLigne = valeur.indexOf('\n', c);
  const avant = valeur.slice(debut, c), apres = valeur.slice(c, finLigne < 0 ? valeur.length : finLigne);
  // le curseur reste dans l'écran : la ligne défile seule
  useLayoutEffect(() => {
    const b = boite.current, t = trait.current;
    if (b && t) b.scrollLeft = Math.max(0, t.offsetLeft - b.clientWidth + 28);
  });
  return (
    <div ref={boite} data-ecran-saisie aria-label="Ce que tu écris" dir="ltr"
      className="relative h-[38px] min-w-0 flex-1 overflow-hidden whitespace-pre rounded-lg border border-cyan-200/40 bg-black/50 px-2 text-[17px] leading-[36px] text-white court:h-[36px] court:leading-[34px]">
      {!valeur && <span className="text-[15px] text-white/45">Ta réponse s’écrit ici</span>}
      <span>{avant}</span><span ref={trait} aria-hidden className="inline-block h-[22px] w-[2px] translate-y-[4px] bg-amber-300" /><span className="text-white/80">{apres}</span>
    </div>
  );
}

type Champ = HTMLInputElement | HTMLTextAreaElement;

/** ◀ ▶ ⌫ : trois touches pour le haut du clavier. */
export function TouchesAction({ onAction, desactive = false, onLettres }: { onAction: (a: ActionClavier) => void; desactive?: boolean;
  /** sur téléphone : « abc » range ce clavier et rend celui du téléphone, pour écrire des lettres */
  onLettres?: () => void }) {
  const forme = 'min-h-[40px] min-w-[40px] rounded-lg bg-white/10 text-[17px] hover:bg-white/20 active:bg-amber-200/30 disabled:opacity-40 court:min-h-[36px] court:min-w-[36px]';
  return (
    <div className="flex items-center gap-1" onMouseDown={e => e.preventDefault()}>
      <button type="button" disabled={desactive} onClick={() => onAction('gauche')} aria-label="Curseur à gauche" className={forme} style={{ touchAction: 'manipulation' }}>◀</button>
      <button type="button" disabled={desactive} onClick={() => onAction('droite')} aria-label="Curseur à droite" className={forme} style={{ touchAction: 'manipulation' }}>▶</button>
      <button type="button" disabled={desactive} onClick={() => onAction('effacer')} aria-label="Effacer" className={forme} style={{ touchAction: 'manipulation' }}>⌫</button>
      {onLettres && <button type="button" onClick={onLettres} data-lettres aria-label="Écrire des lettres avec le clavier du téléphone" title="Écrire des lettres : le clavier du téléphone"
        className="min-h-[40px] rounded-lg border border-amber-200/60 px-2 text-[15px] font-semibold text-amber-100 hover:bg-white/15 court:min-h-[36px]" style={{ touchAction: 'manipulation' }}>abc</button>}
    </div>
  );
}

/** Le bouton « ⌨ Symboles » : ouvre et referme le clavier. */
export function BoutonSymboles({ ouvert, onClick, petit = false }: { ouvert: boolean; onClick: () => void; petit?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={ouvert} aria-label="Clavier de symboles scientifiques"
      // garder le curseur dans le champ : le bouton ne prend pas le focus
      onMouseDown={e => e.preventDefault()}
      className={`shrink-0 rounded-full ${petit ? 'px-3 py-1 text-xs' : 'px-4 py-2 text-sm'} ${ouvert ? 'bg-amber-200 text-black' : 'bg-white/10 hover:bg-white/20'}`}
      style={{ fontFamily: 'system-ui, sans-serif' }}>
      ⌨ Symboles
    </button>
  );
}

/** Un exposant ou un indice seul (², ₀, ⁻) est petit : la touche le montre posé sur un « x » bien lisible, en grand et
 *  en jaune (11/12/2026 : le « x » gris sur fond sombre ne se lisait pas). */
const PETITS = /^[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣ₀₁₂₃₄₅₆₇₈₉₊₋ₙₘₐₜₚₑₓₛₒ]+$/;
function Etiquette({ l }: { l: string }) {
  if (!PETITS.test(l)) return <>{l}</>;
  return <span className="whitespace-nowrap"><span aria-hidden className="text-[17px] text-white/90">x</span><span className="text-[22px] font-bold text-amber-200">{l}</span></span>;
}

const TITRES: Record<NomOnglet, string> = {
  '★': 'Pour cette question : les symboles du chapitre et des pistes (il y a des pièges)', '123': 'Exposants (x²), indices (x₁), puissances de 10, fractions',
  Grec: 'Lettres grecques', Unités: 'Unités', Chimie: 'Espèces, flèches, états, grandeurs de la chimie', Maths: 'Ensembles, limites, fonctions, complexes',
  SVT: 'Molécules, ions, génétique', Rédiger: 'Mots pour rédiger',
};

/** Les onglets et les touches (sans cadre) : le clavier sous un champ, le clavier flottant, la copie de l'exercice. */
/** Ce que montre chaque onglet (« 123 » porte les exposants et les indices : il les montre). */
const NOM_ONGLET: Partial<Record<NomOnglet, string>> = { '123': 'x² x₁' };
const CLE_PAVE = 'clavier-pave';

export function Touches({ matiere = '', chapitre = '', pistes = [], question = '', enonce = '', onTaper, desactive = false, maxQuestion = 24 }: {
  matiere?: MatiereClavier;
  /** le cours ou le chapitre du cadre (« phys_ch13_acides_bases », « acides_bases ») : la famille de « ★ » */
  chapitre?: string;
  /** les pistes préparées pour la question (justes et pièges) */
  pistes?: string[];
  /** change à chaque question : le clavier revient sur « ★ » */
  question?: string;
  /** l'énoncé de la question : en SVT, ses mots deviennent des touches pour construire la phrase */
  enonce?: string;
  onTaper: (texte: string) => void; desactive?: boolean;
  /** combien de touches dans « ★ » (moins sur téléphone en paysage : tout tient sans défiler) */
  maxQuestion?: number;
}) {
  const onglets = useMemo(() => ongletsDe(matiere), [matiere]);
  // l'onglet choisi vaut pour CETTE question : une autre question rouvre « ★ »
  const cleQuestion = `${question}|${matiere}`;
  const [choix, setChoix] = useState<{ cle: string; onglet: NomOnglet }>({ cle: cleQuestion, onglet: '★' });
  const onglet = choix.cle === cleQuestion ? choix.onglet : '★';
  const setOnglet = (o: NomOnglet) => setChoix({ cle: cleQuestion, onglet: o });
  const actuel = onglets.includes(onglet) ? onglet : onglets[0];
  const touches = useMemo<Touche[]>(() => (actuel === '★' ? touchesQuestion(pistes, chapitre, matiere, enonce).slice(0, matiere === 'svt' ? Math.max(maxQuestion, 20) : maxQuestion) : touchesDe(actuel, matiere)),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- les pistes changent avec la question
    [actuel, matiere, chapitre, pistes.join('\u0002'), maxQuestion, enonce]);
  // appui long : les variantes d'une touche
  const [variantesDe, setVariantes] = useState<{ de: string; v: string[]; onglet: string } | null>(null);
  const variantes = variantesDe && variantesDe.onglet === `${cleQuestion}|${actuel}` ? variantesDe : null;
  const minuteur = useRef<number | undefined>(undefined);
  const long = useRef(false);
  const taper = (t: string) => { setVariantes(null); onTaper(t); };
  const frequents = useMemo(() => frequentsDe(matiere), [matiere]);
  // le pavé des chiffres, à côté des touches : ouvert d'office (en SVT on écrit surtout des mots : rangé d'office)
  const [paveChoisi, setPave] = useState<boolean | null>(() => { try { const x = localStorage.getItem(CLE_PAVE); return x === null ? null : x === '1'; } catch { return null; } });
  const paveOuvert = paveChoisi ?? matiere !== 'svt';
  const basculerPave = () => { const v = !paveOuvert; setPave(v); try { localStorage.setItem(CLE_PAVE, v ? '1' : '0'); } catch { /* sans mémoire locale */ } };
  const pave = useMemo(() => paveDe(matiere), [matiere]);
  /** une touche de la grille ou du pavé : appui long = ses variantes */
  const bouton = (t: Touche, i: number, rang: string, classe: string, style?: CSSProperties) => {
    const l = libelleDe(t).trim() || libelleDe(t), x = texteDe(t), v = typeof t === 'string' ? undefined : t.v;
    const titre = typeof t === 'string' ? x.trim() : t.titre || x.split('▮').join('…').trim();
    return (
      <button key={`${l}-${i}`} type="button" disabled={desactive} data-touche data-insere={x} data-rang={rang}
        onPointerDown={() => { long.current = false; if (v) minuteur.current = window.setTimeout(() => { long.current = true; setVariantes({ de: l, v, onglet: `${cleQuestion}|${actuel}` }); }, 450); }}
        onPointerUp={() => window.clearTimeout(minuteur.current)} onPointerLeave={() => window.clearTimeout(minuteur.current)}
        onPointerCancel={() => window.clearTimeout(minuteur.current)} onContextMenu={e => { if (v) e.preventDefault(); }}
        onClick={() => { if (long.current) { long.current = false; return; } taper(x); }} title={v ? `${titre} (appui long : ${v.map(y => (y === '\n' ? '↵' : y.split('▮').join('…').trim())).join(' ')})` : titre}
        className={classe} style={{ touchAction: 'manipulation', ...style }}>
        <Etiquette l={l} />
        {v && <span aria-hidden className="absolute right-0.5 top-0 text-[10px] leading-none text-amber-200/70">⋯</span>}
      </button>
    );
  };
  return (
    <>
      <div className="mb-1.5 flex gap-1 overflow-hidden border-b border-white/10 pb-1.5" aria-label="Les plus utilisés">
        {frequents.map(t => {
          const l = libelleDe(t).trim(), x = texteDe(t);
          return (
            <button key={l} type="button" disabled={desactive} onClick={() => taper(x)} onMouseDown={e => e.preventDefault()} data-touche data-insere={x} data-rang="fixe"
              title={x.split('▮').join('…').trim()} style={{ touchAction: 'manipulation' }}
              className="min-h-[40px] min-w-[36px] flex-1 rounded-lg border border-cyan-200/25 bg-cyan-200/[0.08] text-[17px] leading-none hover:bg-white/15 active:bg-amber-200/30 disabled:opacity-40 court:min-h-[36px]"><Etiquette l={l} /></button>
          );
        })}
      </div>
      <div className="mb-1.5 flex flex-wrap items-center gap-1" role="tablist">
        {onglets.map(o => (
          <button key={o} type="button" onClick={() => setOnglet(o)} onMouseDown={e => e.preventDefault()} role="tab" aria-selected={actuel === o} data-onglet={o}
            title={TITRES[o]} style={{ touchAction: 'manipulation' }}
            className={`min-h-[40px] min-w-[40px] rounded-lg px-2 text-[15px] court:min-h-[36px] ${actuel === o ? 'bg-amber-200 font-semibold text-black' : 'bg-white/10 hover:bg-white/20'}`}>{NOM_ONGLET[o] || o}</button>
        ))}
        <button type="button" onClick={basculerPave} onMouseDown={e => e.preventDefault()} aria-pressed={paveOuvert} data-pave-bouton title="Les chiffres à côté des touches" style={{ touchAction: 'manipulation' }}
          className={`ml-auto min-h-[40px] rounded-lg border px-2 text-[15px] court:min-h-[36px] ${paveOuvert ? 'border-cyan-200/60 bg-cyan-200/20 text-cyan-50' : 'border-white/20 bg-white/10 hover:bg-white/20'}`}>0-9</button>
      </div>
      {actuel === '★' && <p className="mb-1 text-[15px] leading-tight text-amber-100/75 court:hidden">Pour cette question — attention, il y a des pièges</p>}
      {variantes && (
        <div className="mb-1.5 flex flex-wrap items-center gap-1 rounded-lg border border-amber-200/40 bg-amber-200/10 p-1">
          {variantes.v.map(v => (
            <button key={v} type="button" onClick={() => taper(v)} data-touche data-insere={v} data-rang="variante" style={{ touchAction: 'manipulation' }}
              className="min-h-[40px] min-w-[40px] rounded-lg bg-white/10 px-2 text-[17px] hover:bg-white/20 court:min-h-[36px] court:text-[15px]">{v === '\n' ? '↵ ligne' : v.split('▮').join('…').trim() || '␣'}</button>
          ))}
          <button type="button" onClick={() => setVariantes(null)} aria-label="Fermer les variantes" className="ml-auto min-h-[36px] min-w-[36px] rounded-lg text-white/60 hover:bg-white/10">×</button>
        </div>
      )}
      <div className="flex items-start gap-2">
        <div className="grid min-w-0 flex-1 gap-1" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(42px, 1fr))' }}>
          {touches.map((t, i) => {
            const l = libelleDe(t).trim();
            return bouton(t, i, actuel === '★' ? 'question' : '',
              `relative min-h-[44px] rounded-lg border px-1 leading-none hover:bg-white/15 active:bg-amber-200/30 disabled:opacity-40 court:min-h-[36px] ${actuel === '★' ? 'border-amber-200/30 bg-amber-200/[0.07] text-amber-50' : 'border-white/10 bg-white/[0.06]'}`,
              { gridColumn: l.length > 9 ? 'span 3' : l.length > 3 ? 'span 2' : undefined, fontSize: l.length > 3 ? 15 : 17 });
          })}
        </div>
        {paveOuvert && (
          <div className="sticky top-0 grid w-[172px] shrink-0 grid-cols-4 gap-1 rounded-lg border border-cyan-200/25 bg-cyan-200/[0.05] p-1 court:w-[160px]" data-pave aria-label="Chiffres">
            {pave.map((t, i) => bouton(t, i, 'pave',
              'relative min-h-[42px] rounded-lg border border-white/15 bg-white/[0.10] px-1 text-[18px] font-semibold leading-none hover:bg-white/20 active:bg-amber-200/30 disabled:opacity-40 court:min-h-[36px]',
              libelleDe(t) === 'espace' ? { gridColumn: 'span 2', fontSize: 15, fontWeight: 400 } : undefined))}
          </div>
        )}
      </div>
    </>
  );
}

/** Le clavier posé sous un champ (là où le clavier flottant du lecteur de cours n'existe pas). */
export default function ClavierScientifique({ cible, valeur, onChange, onFermer, matiere = '', chapitre = '', pistes, question }: {
  /** Le champ où l'élève écrit (le curseur y est lu, puis replacé après l'insertion). */
  cible: RefObject<Champ | null>;
  valeur: string;
  onChange: (v: string) => void;
  onFermer?: () => void;
  matiere?: MatiereClavier;
  chapitre?: string;
  pistes?: string[];
  question?: string;
}) {
  return (
    <div className="question-apparait mt-2 rounded-xl border border-amber-200/30 bg-[#0b1912] p-2 text-white" role="group" aria-label="Clavier scientifique"
      style={{ fontFamily: 'system-ui, "Segoe UI Symbol", "Cambria Math", sans-serif' }}
      // un appui sur le clavier ne doit jamais faire perdre le curseur du champ
      onMouseDown={e => e.preventDefault()}>
      <div className="mb-1 flex items-center justify-end gap-1">
        <EcranSaisie lire={() => cible.current} valeur={valeur} />
        <TouchesAction onAction={a => agirDansLeChamp(cible.current, valeur, a, onChange)} onLettres={estTactile() && onFermer ? () => { onFermer(); const c = cible.current; if (c) { c.blur(); window.setTimeout(() => c.focus(), 60); } } : undefined} />
        {onFermer && <button type="button" onClick={onFermer} aria-label="Fermer le clavier" className="ml-auto min-h-[36px] min-w-[36px] rounded-lg text-xl text-white/60 hover:bg-white/10">×</button>}
      </div>
      <div className="max-h-[38vh] overflow-y-auto pr-1">
        <Touches matiere={matiere} chapitre={chapitre} pistes={pistes} question={question} enonce={question} onTaper={t => insererAuCurseur(cible.current, valeur, t, onChange)} />
      </div>
    </div>
  );
}
