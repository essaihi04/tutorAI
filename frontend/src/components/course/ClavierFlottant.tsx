import { fetchEleve } from '../../services/api';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Touches, TouchesAction } from './ClavierScientifique';
import { estTactile, montrerLeChamp } from './clavierVue';
import { agirDansLeChamp, insererAuCurseur, type ActionClavier } from './clavierChamp';
import { changer, clavier, etatClavier, HAUTEUR_TELEPHONE_VH, useClavier, type CleSuggestions } from './clavierFlottantEtat';
import type { MatiereClavier } from './clavierTouches';

/**
 * Le clavier scientifique flottant du lecteur de cours (12 novembre 2026).
 *  - Il s'ouvre SEUL quand une question à réponse libre (ou le « retrouver » d'un bloc) s'ouvre, avec les touches de la
 *    MATIÈRE du cours (physique-chimie, SVT ou maths) ; le bouton « ⌨ Clavier » de la barre du bas l'ouvre et le ferme.
 *  - Il flotte à DROITE de l'écran, à gauche de la colonne du tuteur 3D, sans couvrir le champ de réponse (le tableau des
 *    questions lui laisse sa place) ; il écrit dans le dernier champ touché ; × , Échap ou un glissé vers la droite le ferme.
 *  - En haut, des suggestions propres à CET exercice : symboles, grandeurs, morceaux de relation, unités — des justes et
 *    des pièges plausibles mêlés, jamais la formule complète ni la réponse. Préparées dans le cours (`question.clavier`),
 *    sinon demandées au serveur (`/course-player/clavier-suggestions`, Claude Haiku, filtrées), gardées dans le navigateur.
 *    (11/12/2026) Elles vont dans l'onglet « ★ », avec la famille de symboles du chapitre (`clavierTouches.ts`) ; la
 *    piste qui écrirait une relation entière n'y entre pas. ◀ ▶ ⌫ en haut du panneau.
 *    À côté des touches, le pavé des chiffres ; l'écriture se voit dans le champ du sujet, gardé visible ; sur téléphone,
 *    « abc » range ce clavier et rend celui du téléphone (les deux ne sont jamais ouverts ensemble).
 *
 * Un seul état pour tout le lecteur (diapositives, blocs, rappels) : un petit magasin, lu avec `useSyncExternalStore`.
 */

// ── Suggestions : préparées dans le cours, sinon le serveur ; gardées dans le navigateur ──
type Sugg = { aides: string[]; pieges: string[] };
const enCours = new Map<string, Promise<Sugg>>();

function cleLocale(s: CleSuggestions) {
  return `clavier-sugg:v1:${s.deck_id || ''}:${s.slide_id || ''}:${s.cle || ''}:${s.slide_id && s.cle ? '' : (s.enonce || '').slice(0, 80)}`;
}

async function chercherSuggestions(s: CleSuggestions, matiere: MatiereClavier): Promise<Sugg> {
  if (s.clavier && ((s.clavier.aides?.length ?? 0) + (s.clavier.pieges?.length ?? 0)) > 0) return { aides: s.clavier.aides || [], pieges: s.clavier.pieges || [] };
  const cle = cleLocale(s);
  try { const x = localStorage.getItem(cle); if (x) return JSON.parse(x) as Sugg; } catch { /* sans mémoire locale */ }
  if (!enCours.has(cle)) {
    enCours.set(cle, (async () => {
      const r = await fetchEleve('/api/v1/course-player/clavier-suggestions', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deck_id: s.deck_id, slide_id: s.slide_id, cle: s.cle, enonce: (s.enonce || '').slice(0, 800), matiere }),
      });
      if (!r.ok) throw new Error(String(r.status));
      const d = await r.json() as Partial<Sugg> & { source?: string };
      const out = { aides: d.aides || [], pieges: d.pieges || [] };
      if (out.aides.length + out.pieges.length > 0) { try { localStorage.setItem(cle, JSON.stringify(out)); } catch { /* sans mémoire locale */ } }
      return out;
    })().finally(() => window.setTimeout(() => enCours.delete(cle), 1000)));
  }
  return enCours.get(cle)!;
}

/** Aides et pièges mêlés, toujours dans le même ordre pour une question (rien ne bouge d'une ouverture à l'autre). */
function meler(s: Sugg, graine: string): string[] {
  let h = 2166136261;
  for (const ch of graine) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const tous = [...new Set([...s.aides, ...s.pieges].map(x => String(x).trim()).filter(Boolean))].slice(0, 10);
  return tous.map((x, i) => ({ x, k: (Math.imul(h + i * 2654435761, 2246822519) >>> 0) })).sort((a, b) => a.k - b.k).map(o => o.x);
}

/** Les pistes de la question (préparées, sinon du serveur), mêlées toujours dans le même ordre ; [] en attendant. */
function usePistes(s: CleSuggestions | undefined, matiere: MatiereClavier): string[] {
  const [recu, setRecu] = useState<{ cle: string; liste: string[] }>({ cle: '', liste: [] });
  const cle = s ? cleLocale(s) : '';
  useEffect(() => {
    let vivant = true;
    if (s) chercherSuggestions(s, matiere).then(x => { if (vivant) setRecu({ cle, liste: meler(x, cle) }); }).catch(() => { /* le chapitre suffit */ });
    return () => { vivant = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une demande par question
  }, [cle, matiere]);
  // les pistes d'une autre question ne restent jamais affichées
  return recu.cle === cle ? recu.liste : [];
}

/**
 * Le panneau du clavier, à droite. `droite` : la place laissée à la colonne du tuteur 3D (px) ; sur téléphone il se pose
 * en bas, sur toute la largeur. Monté une fois par le lecteur de cours.
 */
export default function ClavierFlottant({ droite = 0, bas = 76 }: { droite?: number; bas?: number }) {
  const e = useClavier();
  useEffect(() => { changer({ hotes: etatClavier().hotes + 1 }); return () => changer({ hotes: Math.max(0, etatClavier().hotes - 1), ouvert: false }); }, []);
  useEffect(() => {
    if (!e.ouvert) return;
    const echap = (ev: KeyboardEvent) => { if (ev.key === 'Escape') clavier.fermer(); };
    window.addEventListener('keydown', echap);
    return () => window.removeEventListener('keydown', echap);
  }, [e.ouvert]);
  // le clavier vient de s'ouvrir (ou un autre champ est pris) : le champ où l'on écrit reste visible, au-dessus de lui
  const idChamp = e.champ?.id;
  useEffect(() => {
    if (!e.ouvert) return;
    const minuteur = window.setTimeout(() => montrerLeChamp(etatClavier().champ?.ref.current || null), 320);
    return () => window.clearTimeout(minuteur);
  }, [e.ouvert, idChamp]);
  const glisse = useRef<{ x: number; y: number } | null>(null);
  const [decale, setDecale] = useState(0);
  const taper = useCallback((t: string) => {
    const c = etatClavier().champ;
    if (!c) return;
    insererAuCurseur(c.ref.current, c.lire(), t, c.poser);
  }, []);
  const agir = useCallback((a: ActionClavier) => {
    const c = etatClavier().champ;
    if (c) agirDansLeChamp(c.ref.current, c.lire(), a, c.poser);
  }, []);
  const pistes = usePistes(e.champ?.suggestions, e.matiere);
  /** « abc » : notre clavier se range, celui du téléphone revient dans le même champ */
  const lettres = useCallback(() => {
    const c = etatClavier().champ?.ref.current;
    clavier.fermer();
    if (c) { c.blur(); window.setTimeout(() => c.focus(), 60); }
  }, []);
  const etroit = typeof window !== 'undefined' && window.innerWidth < 640;
  const court = typeof window !== 'undefined' && window.matchMedia('(max-height: 520px) and (orientation: landscape)').matches;
  // juste au-dessus de la barre du bas du lecteur (elle tient sur une ou deux lignes) : jamais sur ses boutons
  const [basBarre, setBasBarre] = useState(bas);
  useEffect(() => {
    if (!e.ouvert) return;
    const pied = document.querySelector<HTMLElement>('[data-pied-cours]');
    const mesurer = () => setBasBarre(!pied || bas < 40 ? bas
      : Math.max(bas, Math.round(window.innerHeight - pied.getBoundingClientRect().top + 8)));
    const image = requestAnimationFrame(mesurer);
    if (!pied || bas < 40) return () => cancelAnimationFrame(image);
    const ro = new ResizeObserver(mesurer); ro.observe(pied);
    window.addEventListener('resize', mesurer);
    return () => { cancelAnimationFrame(image); ro.disconnect(); window.removeEventListener('resize', mesurer); };
  }, [e.ouvert, bas]);
  const style = useMemo(() => (etroit
    ? { left: 0, right: 0, bottom: 0, height: `${HAUTEUR_TELEPHONE_VH}vh` }
    // téléphone en paysage : la hauteur manque, il monte jusqu'en haut de l'écran pour montrer ses touches
    : { right: droite + 12, bottom: basBarre, width: largeurPanneau(court), maxHeight: `calc(100% - ${basBarre + (court ? 6 : 64)}px)` }), [etroit, court, droite, basBarre]);
  if (!e.ouvert) return null;
  return (
    <aside role="dialog" aria-label="Clavier scientifique"
      className="question-apparait fixed z-[130] flex flex-col overflow-hidden rounded-2xl border border-amber-200/30 bg-[#0b1912]/97 text-white shadow-2xl backdrop-blur"
      style={{ ...style, transform: decale ? `translateX(${decale}px)` : undefined, opacity: decale ? Math.max(0.3, 1 - decale / 200) : 1,
        fontFamily: 'system-ui, "Segoe UI Symbol", "Cambria Math", sans-serif' }}
      // un appui sur le clavier ne fait jamais perdre le curseur du champ
      onMouseDown={ev => ev.preventDefault()}>
      <div className="flex shrink-0 cursor-grab items-center gap-2 border-b border-white/10 px-3 py-1.5 select-none court:py-0"
        style={{ touchAction: 'pan-y' }}
        // un glissé vers la droite le range
        onPointerDown={ev => { glisse.current = { x: ev.clientX, y: ev.clientY }; ev.currentTarget.setPointerCapture?.(ev.pointerId); }}
        onPointerMove={ev => { const g = glisse.current; if (g) setDecale(Math.max(0, ev.clientX - g.x)); }}
        onPointerUp={ev => { const g = glisse.current; glisse.current = null; setDecale(0); if (g && ev.clientX - g.x > 70) clavier.fermer(); }}
        onPointerCancel={() => { glisse.current = null; setDecale(0); }}>
        <span className="min-w-0 flex-1 truncate text-[15px] text-amber-100 court:hidden">⌨ Clavier</span>
        <div onPointerDown={ev => ev.stopPropagation()}><TouchesAction onAction={agir} desactive={!e.champ} onLettres={estTactile() ? lettres : undefined} /></div>
        <button type="button" onClick={clavier.fermer} onPointerDown={ev => ev.stopPropagation()} aria-label="Fermer le clavier"
          className="min-h-[36px] min-w-[36px] shrink-0 rounded-lg text-xl text-white/60 hover:bg-white/10">×</button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2 court:p-1.5">
        {!e.champ && <p className="mb-2 text-[15px] text-white/55 court:hidden">Touche un champ de réponse : le clavier y écrira.</p>}
        <Touches matiere={e.matiere} chapitre={e.chapitre} pistes={pistes} question={e.champ ? `${e.champ.id}|${e.champ.suggestions?.slide_id || ''}` : ''} enonce={e.champ?.suggestions?.enonce || ''} onTaper={taper} desactive={!e.champ} maxQuestion={court ? 12 : 24} />
      </div>
    </aside>
  );
}

/** La largeur du panneau à droite : les touches et, à côté, le pavé des chiffres ; sur téléphone en paysage la moitié de l'écran. */
function largeurPanneau(court: boolean) { return court ? 'min(372px, 51.5vw)' : 'min(440px, 38vw)'; }
