import { useMemo, useRef, useState, type RefObject } from 'react';
import { frequentsDe, inserer, libelleDe, ongletsDe, texteDe, touchesDe, touchesQuestion, type MatiereClavier, type NomOnglet, type Touche } from './clavierTouches';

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
 * Les touches et leurs sources : `clavierTouches.ts`. Touches de 44 px (36 px sur téléphone en paysage), texte ≥ 15 px.
 */

export { matiereDuClavier, ongletsDe, type MatiereClavier, type Touche } from './clavierTouches';

type Champ = HTMLInputElement | HTMLTextAreaElement;

/** Insère au curseur du champ (ou autour de la sélection, pour un gabarit) et y replace le curseur, après le rendu. */
export function insererAuCurseur(champ: Champ | null, valeur: string, texte: string, poser: (v: string) => void) {
  const debut = champ?.selectionStart ?? valeur.length;
  const fin = champ?.selectionEnd ?? debut;
  const r = inserer(valeur, debut, fin, texte);
  poser(r.valeur);
  placerCurseur(champ, r.curseur);
}

function placerCurseur(champ: Champ | null, curseur: number) {
  requestAnimationFrame(() => {
    if (!champ) return;
    champ.focus({ preventScroll: true });
    try { champ.setSelectionRange(curseur, curseur); } catch { /* champ sans sélection */ }
  });
}

export type ActionClavier = 'gauche' | 'droite' | 'effacer';

/** ◀ ▶ ⌫ dans le champ : le curseur bouge d'un caractère, ou le caractère avant lui (la sélection) s'efface. */
export function agirDansLeChamp(champ: Champ | null, valeur: string, a: ActionClavier, poser: (v: string) => void) {
  if (!champ) return;
  const d = champ.selectionStart ?? valeur.length, f = champ.selectionEnd ?? d;
  if (a === 'effacer') {
    if (d !== f) { poser(valeur.slice(0, d) + valeur.slice(f)); placerCurseur(champ, d); return; }
    if (d === 0) return;
    // une flèche de vecteur (⃗) ou une barre (̄) part avec sa lettre
    const k = /[\u0300-\u036f\u20d0-\u20ff]/.test(valeur[d - 1]) && d > 1 ? 2 : 1;
    poser(valeur.slice(0, d - k) + valeur.slice(d)); placerCurseur(champ, d - k); return;
  }
  placerCurseur(champ, Math.max(0, Math.min(valeur.length, (a === 'gauche' ? Math.min(d, f) - 1 : Math.max(d, f) + 1))));
}

/** ◀ ▶ ⌫ : trois touches pour le haut du clavier. */
export function TouchesAction({ onAction, desactive = false }: { onAction: (a: ActionClavier) => void; desactive?: boolean }) {
  const forme = 'min-h-[40px] min-w-[40px] rounded-lg bg-white/10 text-[17px] hover:bg-white/20 active:bg-amber-200/30 disabled:opacity-40 court:min-h-[36px] court:min-w-[36px]';
  return (
    <div className="flex items-center gap-1" onMouseDown={e => e.preventDefault()}>
      <button type="button" disabled={desactive} onClick={() => onAction('gauche')} aria-label="Curseur à gauche" className={forme} style={{ touchAction: 'manipulation' }}>◀</button>
      <button type="button" disabled={desactive} onClick={() => onAction('droite')} aria-label="Curseur à droite" className={forme} style={{ touchAction: 'manipulation' }}>▶</button>
      <button type="button" disabled={desactive} onClick={() => onAction('effacer')} aria-label="Effacer" className={forme} style={{ touchAction: 'manipulation' }}>⌫</button>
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

/** Un exposant ou un indice seul (², ₀, ⁻) est petit : la touche le montre posé sur un « x » pâle, pour qu'on le lise. */
const PETITS = /^[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣ₀₁₂₃₄₅₆₇₈₉₊₋ₙₘₐₜₚₑₓₛₒ]+$/;
function Etiquette({ l }: { l: string }) {
  if (!PETITS.test(l)) return <>{l}</>;
  return <><span aria-hidden className="text-white/35">x</span><span className="text-[19px]">{l}</span></>;
}

const TITRES: Record<NomOnglet, string> = {
  '★': 'Pour cette question : les symboles du chapitre et des pistes (il y a des pièges)', '123': 'Exposants, indices, puissances de 10, fractions',
  Grec: 'Lettres grecques', Unités: 'Unités', Chimie: 'Espèces, flèches, états, grandeurs de la chimie', Maths: 'Ensembles, limites, fonctions, complexes',
  SVT: 'Molécules, ions, génétique', Rédiger: 'Mots pour rédiger',
};

/** Les onglets et les touches (sans cadre) : le clavier sous un champ, le clavier flottant, la copie de l'exercice. */
export function Touches({ matiere = '', chapitre = '', pistes = [], question = '', onTaper, desactive = false, maxQuestion = 24 }: {
  matiere?: MatiereClavier;
  /** le cours ou le chapitre du cadre (« phys_ch13_acides_bases », « acides_bases ») : la famille de « ★ » */
  chapitre?: string;
  /** les pistes préparées pour la question (justes et pièges) */
  pistes?: string[];
  /** change à chaque question : le clavier revient sur « ★ » */
  question?: string;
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
  const touches = useMemo<Touche[]>(() => (actuel === '★' ? touchesQuestion(pistes, chapitre, matiere).slice(0, maxQuestion) : touchesDe(actuel, matiere)),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- les pistes changent avec la question
    [actuel, matiere, chapitre, pistes.join('\u0002'), maxQuestion]);
  // appui long : les variantes d'une touche
  const [variantesDe, setVariantes] = useState<{ de: string; v: string[]; onglet: string } | null>(null);
  const variantes = variantesDe && variantesDe.onglet === `${cleQuestion}|${actuel}` ? variantesDe : null;
  const minuteur = useRef<number | undefined>(undefined);
  const long = useRef(false);
  const taper = (t: string) => { setVariantes(null); onTaper(t); };
  const frequents = useMemo(() => frequentsDe(matiere), [matiere]);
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
            className={`min-h-[40px] min-w-[40px] rounded-lg px-2 text-[15px] court:min-h-[36px] ${actuel === o ? 'bg-amber-200 font-semibold text-black' : 'bg-white/10 hover:bg-white/20'}`}>{o}</button>
        ))}
      </div>
      {actuel === '★' && <p className="mb-1 text-[15px] leading-tight text-amber-100/75 court:hidden">Pour cette question — attention, il y a des pièges</p>}
      {variantes && (
        <div className="mb-1.5 flex flex-wrap items-center gap-1 rounded-lg border border-amber-200/40 bg-amber-200/10 p-1">
          {variantes.v.map(v => (
            <button key={v} type="button" onClick={() => taper(v)} data-touche data-insere={v} data-rang="variante" style={{ touchAction: 'manipulation' }}
              className="min-h-[40px] min-w-[40px] rounded-lg bg-white/10 px-2 text-[17px] hover:bg-white/20 court:min-h-[36px] court:text-[15px]">{v.split('▮').join('…').trim()}</button>
          ))}
          <button type="button" onClick={() => setVariantes(null)} aria-label="Fermer les variantes" className="ml-auto min-h-[36px] min-w-[36px] rounded-lg text-white/60 hover:bg-white/10">×</button>
        </div>
      )}
      <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(42px, 1fr))' }}>
        {touches.map((t, i) => {
          const l = libelleDe(t).trim(), x = texteDe(t), v = typeof t === 'string' ? undefined : t.v;
          const titre = typeof t === 'string' ? x.trim() : t.titre || x.split('▮').join('…').trim();
          return (
            <button key={`${l}-${i}`} type="button" disabled={desactive} data-touche data-insere={x} data-rang={actuel === '★' ? 'question' : ''}
              onPointerDown={() => { long.current = false; if (v) minuteur.current = window.setTimeout(() => { long.current = true; setVariantes({ de: l, v, onglet: `${cleQuestion}|${actuel}` }); }, 450); }}
              onPointerUp={() => window.clearTimeout(minuteur.current)} onPointerLeave={() => window.clearTimeout(minuteur.current)}
              onPointerCancel={() => window.clearTimeout(minuteur.current)} onContextMenu={e => { if (v) e.preventDefault(); }}
              onClick={() => { if (long.current) { long.current = false; return; } taper(x); }} title={v ? `${titre} (appui long : ${v.map(y => y.split('▮').join('…').trim()).join(' ')})` : titre}
              className={`relative min-h-[44px] rounded-lg border px-1 leading-none hover:bg-white/15 active:bg-amber-200/30 disabled:opacity-40 court:min-h-[36px] ${actuel === '★' ? 'border-amber-200/30 bg-amber-200/[0.07] text-amber-50' : 'border-white/10 bg-white/[0.06]'}`}
              style={{ touchAction: 'manipulation', gridColumn: l.length > 9 ? 'span 3' : l.length > 3 ? 'span 2' : undefined, fontSize: l.length > 3 ? 15 : 17 }}>
              <Etiquette l={l} />
              {v && <span aria-hidden className="absolute right-0.5 top-0 text-[10px] leading-none text-amber-200/70">⋯</span>}
            </button>
          );
        })}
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
        <TouchesAction onAction={a => agirDansLeChamp(cible.current, valeur, a, onChange)} />
        {onFermer && <button type="button" onClick={onFermer} aria-label="Fermer le clavier" className="ml-auto min-h-[36px] min-w-[36px] rounded-lg text-xl text-white/60 hover:bg-white/10">×</button>}
      </div>
      <div className="max-h-[38vh] overflow-y-auto pr-1">
        <Touches matiere={matiere} chapitre={chapitre} pistes={pistes} question={question} onTaper={t => insererAuCurseur(cible.current, valeur, t, onChange)} />
      </div>
    </div>
  );
}
