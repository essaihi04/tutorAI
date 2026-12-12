import { fetchEleve } from '../../services/api';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ChangeEvent } from 'react';
import ClavierScientifique, { BoutonSymboles } from './ClavierScientifique';
import { matiereDuClavier, miseEnForme, miseEnFormeTout, saisieDirecte } from './clavierTouches';
import { modeDeSaisie, montrerLeChamp, reprendreLeCurseur } from './clavierVue';
import { clavier, useChampClavier, useClavier, type CleSuggestions } from './clavierFlottantEtat';
import { BoutonTelephone, useChampTelephone } from './photoTelephone';
import { microAutorise } from '../../services/premium';
import BadgePremium from './BadgePremium';

/**
 * Une réponse libre se donne écrite, parlée ou photographiée (user rule, 10 novembre 2026).
 *  - 🎙️ parlée : appuyer pour parler, relâcher (MoulSot, `/course-player/transcrire`) ;
 *  - 📷 photographiée : la feuille de l'élève, prise de vue ou fichier, lue par l'OCR (`/course-player/ocr-reponse` :
 *    Mistral OCR puis DeepSeek, avec le contexte de la diapositive pour les symboles, unités et notations) ;
 *  - ⌨ Symboles : le clavier scientifique, qui insère au curseur.
 * Dans tous les cas le texte arrive DANS LE CHAMP et l'élève le corrige à la main avant d'envoyer : rien ne part seul.
 */

/** Ce que l'OCR doit savoir pour bien lire : la diapositive, la question, le cours. */
export type ContexteOcr = { deck_id?: string; title?: string; lead?: string; enonce?: string; matiere?: string; chapitre?: string };

async function poster<T>(chemin: string, corps: unknown): Promise<T> {
  const r = await fetchEleve(`/api/v1${chemin}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
  if (!r.ok) {
    const detail = await r.json().then((d: { detail?: unknown }) => (typeof d?.detail === 'string' ? d.detail : '')).catch(() => '');
    throw new Error(detail || `${r.status}`);
  }
  return r.json() as Promise<T>;
}

/** La photo d'un téléphone pèse plusieurs Mo : réduite (2000 px au plus, JPEG) avant l'envoi. */
async function photoEnBase64(f: File): Promise<{ b64: string; mime: string }> {
  const brut = await new Promise<string>((ok, ko) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result)); fr.onerror = ko; fr.readAsDataURL(f); });
  try {
    const img = await new Promise<HTMLImageElement>((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = brut; });
    const k = Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight));
    if (k >= 1 && brut.length < 3_000_000) return { b64: brut, mime: f.type || 'image/jpeg' };
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return { b64: c.toDataURL('image/jpeg', 0.85), mime: 'image/jpeg' };
  } catch { return { b64: brut, mime: f.type || 'image/jpeg' }; }
}

/** La feuille photographiée, lue : le texte revient pour le champ (jamais envoyé tel quel). */
async function lireLaPhoto(f: File, contexte: ContexteOcr): Promise<string> {
  const { b64, mime } = await photoEnBase64(f);
  const { texte } = await poster<{ texte: string }>('/course-player/ocr-reponse', { image_b64: b64, image_mime: mime, ...contexte });
  return (texte || '').trim();
}

/** « 📷 Photo » : appareil photo direct ; « 📁 » : image déjà prise ; le texte lu est ajouté au champ. */
export function BoutonPhoto({ contexte, onTexte, onErreur, disabled, petit = false, relais = true }: {
  contexte: ContexteOcr; onTexte: (t: string) => void; onErreur?: (m: string | undefined) => void; disabled?: boolean; petit?: boolean;
  /** liens libres : le texte rendu depuis le téléphone arrive ici (faux quand le champ qui l'entoure s'en charge) */
  relais?: boolean;
}) {
  const [lecture, setLecture] = useState(false);
  const lire = async (charger: () => Promise<string>) => {
    setLecture(true); onErreur?.(undefined);
    try {
      const t = await charger();
      if (t) onTexte(t); else onErreur?.('Rien de lisible sur la photo : reprends-la de plus près, ou écris ta réponse.');
    } catch (err) {
      const m = (err as Error).message;
      onErreur?.(/^\d+$/.test(m) ? 'La photo n’a pas pu être lue : écris ta réponse, ou réessaie.' : m);
    } finally { setLecture(false); }
  };
  // liens libres (24/11/2026) : la réponse écrite ou photographiée sur le téléphone de l'élève est ajoutée au champ
  useChampTelephone({ enonce: contexte.enonce || contexte.title || '', texte: '', ajouter: onTexte }, relais && !disabled);
  const choisi = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (f) void lire(() => lireLaPhoto(f, contexte));
  };
  const forme = `shrink-0 cursor-pointer rounded-full ${petit ? 'px-3 py-1 text-xs' : 'px-4 py-2 text-sm'} ${disabled ? 'pointer-events-none opacity-40' : ''}`;
  return (<>
    {/* 27/11/2026 (user) : « 📷 Photo » ouvre l'appareil photo DIRECTEMENT (capture) ; une image déjà prise passe par « 📁 » (pas 🖼️ : c’est le bouton « joindre une image » de la question au tuteur).
        Sur ordinateur, `capture` est ignoré : les deux ouvrent le choix de fichier. */}
    <label className={`${forme} ${lecture ? 'bg-sky-500/40 animate-pulse' : 'bg-white/10 hover:bg-white/20'}`}
      style={{ fontFamily: 'system-ui, sans-serif' }} title="Photographie ta feuille : le texte lu s'écrit dans le champ, tu le corriges avant d'envoyer">
      {lecture ? '📷 Lecture…' : '📷 Photo'}
      <input type="file" accept="image/*" capture="environment" className="hidden" disabled={disabled || lecture} onChange={choisi} />
    </label>
    <label className={`${forme} bg-white/10 hover:bg-white/20 ${lecture ? 'pointer-events-none opacity-40' : ''}`}
      style={{ fontFamily: 'system-ui, sans-serif' }} title="Choisir une photo déjà prise (galerie, fichier)">
      📁
      <input type="file" accept="image/*" className="hidden" disabled={disabled || lecture} onChange={choisi} />
    </label>
    <BoutonTelephone petit={petit} disabled={disabled || lecture} />
  </>);
}

/** Le micro tenu comme un talkie-walkie : appuyer = il écoute, relâcher = il transcrit dans le champ. */
export function BoutonMicro({ onTexte, onErreur, disabled, petit = false }: {
  onTexte: (t: string) => void; onErreur?: (m: string | undefined) => void; disabled?: boolean; petit?: boolean;
}) {
  const [etat, setEtat] = useState<'repos' | 'ecoute' | 'transcrit'>('repos');
  const rec = useRef<MediaRecorder | null>(null);
  const appui = useRef(false);
  const debut = useRef(0);
  const morceaux = useRef<Blob[]>([]);
  const arreter = useCallback(() => { appui.current = false; if (rec.current?.state === 'recording') rec.current.stop(); }, []);
  const demarrer = useCallback(async () => {
    if (appui.current || rec.current?.state === 'recording') return;
    appui.current = true; onErreur?.(undefined);
    try {
      const flux = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!appui.current) { flux.getTracks().forEach(t => t.stop()); onErreur?.('Garde le bouton appuyé pendant que tu parles, puis relâche.'); return; }
      const r = new MediaRecorder(flux);
      morceaux.current = [];
      r.ondataavailable = e => { if (e.data.size) morceaux.current.push(e.data); };
      r.onstop = async () => {
        flux.getTracks().forEach(t => t.stop());
        if (performance.now() - debut.current < 500) { setEtat('repos'); onErreur?.('Garde le bouton appuyé pendant que tu parles, puis relâche.'); return; }
        setEtat('transcrit');
        const blob = new Blob(morceaux.current, { type: r.mimeType || 'audio/webm' });
        const b64 = await new Promise<string>(ok => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result)); fr.readAsDataURL(blob); });
        try {
          const { texte } = await poster<{ texte: string }>('/course-player/transcrire', { audio_b64: b64 });
          if (texte?.trim()) onTexte(texte.trim());
        } catch (err) {
          const m = (err as Error).message;
          onErreur?.(/^\d+$/.test(m) ? 'La transcription n’a pas abouti : écris ta réponse.' : m);
        } finally { setEtat('repos'); }
      };
      r.start(); rec.current = r; debut.current = performance.now(); setEtat('ecoute');
      window.setTimeout(arreter, 60_000);
    } catch {
      appui.current = false;
      onErreur?.('Le micro n’est pas disponible : écris ta réponse, ou photographie ta feuille.');
    }
  }, [arreter, onErreur, onTexte]);
  if (!microAutorise()) return <BadgePremium quoi="🎙️ Micro" petit={petit} />;   // lien public (11/12/2026)
  return (
    <button type="button" disabled={disabled || etat === 'transcrit'}
      onPointerDown={e => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); void demarrer(); }}
      onPointerUp={arreter} onPointerCancel={arreter} onLostPointerCapture={arreter}
      onKeyDown={e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); void demarrer(); } }}
      onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); arreter(); } }}
      onContextMenu={e => e.preventDefault()}
      style={{ touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', fontFamily: 'system-ui, sans-serif' }}
      className={`shrink-0 rounded-full ${petit ? 'px-3 py-1 text-xs' : 'px-4 py-2 text-sm'} disabled:opacity-40 ${etat === 'ecoute' ? 'bg-rose-500/50 ring-2 ring-rose-300 animate-pulse' : etat === 'transcrit' ? 'bg-sky-500/40 animate-pulse' : 'bg-white/10 hover:bg-white/20'}`}>
      {etat === 'ecoute' ? '● Relâche pour finir' : etat === 'transcrit' ? '✍️ Transcription…' : '🎙️ Maintiens pour parler'}
    </button>
  );
}

/**
 * Le champ d'une réponse libre (question sans options, réponse directe d'une simulation) : écrit, parlé, photographié,
 * avec le clavier scientifique. « Répondre » n'envoie que ce que l'élève a relu.
 */
export default function ChampReponse({ onEnvoyer, disabled, contexte, placeholder = 'Ta réponse…', libelle = 'Répondre', clavierAuto = false, suggestions, actif = true, lignes, papier = false }: {
  onEnvoyer: (texte: string) => void; disabled?: boolean; contexte: ContexteOcr; placeholder?: string; libelle?: string;
  /** le clavier flottant s'ouvre seul quand ce champ apparaît (question à réponse libre, « retrouver ») — 12 novembre 2026 */
  clavierAuto?: boolean;
  /** où chercher les suggestions du clavier pour cette question */
  suggestions?: CleSuggestions;
  /** le champ est celui qu'on voit (carrousel) : lui seul se déclare au clavier flottant */
  actif?: boolean;
  /** (22 novembre 2026, partie Exercices) un grand champ de rédaction : ce nombre de lignes, texte plus gros, étirable ;
   *  Entrée passe à la ligne, le bouton envoie */
  lignes?: number;
  /** (22 novembre 2026) la feuille de réponses de l'examen : champ ligné, écriture noire, boutons sombres */
  papier?: boolean;
}) {
  const [texte, setTexte] = useState('');
  const [clavierDessous, setClavier] = useState(false);
  const flottant = useClavier();
  // Dans le lecteur de cours, le clavier flotte à droite ; ailleurs il reste sous le champ, comme avant.
  const avecFlottant = flottant.hotes > 0;
  const [aVerifier, setAVerifier] = useState(false);
  const [erreur, setErreur] = useState<string | undefined>();
  const champ = useRef<HTMLTextAreaElement>(null);
  const toucher = useChampClavier(champ, texte, setTexte, { auto: clavierAuto && !disabled, actif: avecFlottant && actif && !disabled, suggestions });
  // (11/12/2026) la matière et le chapitre : ceux du clavier flottant, sinon ceux de la question (clavier sous le champ)
  const chapitre = avecFlottant ? flottant.chapitre : contexte.chapitre || contexte.deck_id || '';
  const matiere = avecFlottant ? flottant.matiere : matiereDuClavier(chapitre, contexte.matiere || '');
  const auto = saisieDirecte(matiere);
  // sur téléphone, notre clavier ouvert remplace celui de l'appareil : le champ et ce qu'on écrit restent visibles
  const mode = modeDeSaisie(avecFlottant ? flottant.ouvert && actif : clavierDessous);
  useEffect(() => { reprendreLeCurseur(champ.current); }, [mode]);
  const curseurVoulu = useRef<number | null>(null);
  /** chimie et SVT : H3O+ devient H₃O⁺ dès qu'on tape l'espace (ou « , ; = → ») qui suit la formule ;
   *  maths et physique : x^2 → x², u_n → uₙ, <= → ≤, +inf → +∞, sqrt → √, lambda → λ */
  const taperTexte = (v: string, curseur: number | null) => {
    if (!auto || curseur === null || v.length !== texte.length + 1) { setTexte(v); return; }
    const r = miseEnForme(v, curseur, matiere);
    if (r.valeur !== v) curseurVoulu.current = r.curseur;
    setTexte(r.valeur);
  };
  // le curseur reste où l'élève écrit, AVANT la frappe suivante (une frappe rapide ne doit pas arriver ailleurs)
  useLayoutEffect(() => {
    const c = curseurVoulu.current;
    if (c === null) return;
    curseurVoulu.current = null;
    try { champ.current?.setSelectionRange(c, c); } catch { /* champ sans sélection */ }
  }, [texte]);
  const ajouter = useCallback((t: string) => {
    setTexte(x => [x.trim(), t].filter(Boolean).join(x.trim() ? '\n' : ''));
    setAVerifier(true);
    requestAnimationFrame(() => champ.current?.focus());
  }, []);
  const envoyer = () => {
    const t = (auto ? miseEnFormeTout(texte, matiere) : texte).trim();
    if (t && !disabled) { if (t !== texte.trim()) setTexte(t); setClavier(false); if (avecFlottant) clavier.fermer(); onEnvoyer(t); }
  };
  // liens libres (24/11/2026) : le téléphone relié écrit dans ce champ en direct, et peut rendre la réponse
  useChampTelephone({ enonce: contexte.enonce || contexte.title || '', texte,
    remplacer: t => { setTexte(t); setAVerifier(!!t.trim()); },
    rendre: t => { const x = t.trim(); if (x && !disabled) { setTexte(x); onEnvoyer(x); } } }, actif && !disabled);
  return (
    <div className="mt-2" style={{ fontFamily: 'system-ui, sans-serif' }}>
      <div className="flex gap-2">
        <textarea ref={champ} value={texte} onChange={e => taperTexte(e.target.value, e.target.selectionStart)} onFocus={() => { toucher(); const c = champ.current; window.setTimeout(() => montrerLeChamp(c), 250); }} inputMode={mode} disabled={disabled} placeholder={placeholder} rows={lignes ?? 2} dir="auto"
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !lignes) { e.preventDefault(); envoyer(); } }}
          className={papier
            ? 'min-w-0 flex-1 resize-y border-0 bg-transparent px-1 text-[21px] text-black outline-none placeholder:text-slate-400'
            : `min-w-0 flex-1 rounded-lg border border-white/20 bg-black/30 px-3 py-2 outline-none focus:border-cyan-300 ${lignes ? 'resize-y text-xl leading-relaxed' : 'resize-none text-base'}`}
          style={papier ? { fontFamily: "'Patrick Hand', 'Caveat', cursive", lineHeight: '36px', backgroundImage: 'repeating-linear-gradient(transparent 0 35px, #9bb3d6 35px 36px)', backgroundAttachment: 'local', paddingTop: 0 } : undefined} />
        <button type="button" onClick={envoyer} disabled={disabled || !texte.trim()}
          className={papier ? 'self-end rounded-md border-2 border-black bg-black px-4 py-2 text-sm font-semibold text-white disabled:opacity-30' : 'self-stretch rounded-lg bg-cyan-500/30 px-4 py-2 text-sm disabled:opacity-40'}>{libelle}</button>
      </div>
      {!disabled && (
        <div className={`mt-2 flex flex-wrap items-center gap-2 ${papier ? '[&_button]:!bg-slate-800 [&_button]:!text-white [&_label]:!bg-slate-800 [&_label]:!text-white' : ''}`}>
          <BoutonMicro petit onTexte={ajouter} onErreur={setErreur} />
          <BoutonPhoto petit relais={false} contexte={contexte} onTexte={ajouter} onErreur={setErreur} />
          {avecFlottant
            ? <BoutonSymboles petit ouvert={flottant.ouvert} onClick={() => { toucher(); clavier.basculer(); }} />
            : <BoutonSymboles petit ouvert={clavierDessous} onClick={() => setClavier(c => !c)} />}
          {texte.trim() && <button type="button" onClick={() => { setTexte(''); setAVerifier(false); }} className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70 hover:bg-rose-500/30">✕ Effacer</button>}
        </div>
      )}
      {clavierDessous && !avecFlottant && !disabled && <ClavierScientifique cible={champ} valeur={texte} onChange={setTexte} onFermer={() => setClavier(false)}
        matiere={matiere} chapitre={chapitre} question={contexte.enonce} pistes={[...(suggestions?.clavier?.aides || []), ...(suggestions?.clavier?.pieges || [])].sort()} />}
      {aVerifier && !disabled && <p className={`mt-1 text-xs ${papier ? 'text-sky-800' : 'text-sky-200/80'}`}>Relis ce qui a été lu ou entendu ; corrige si besoin, puis {libelle}.</p>}
      {erreur && <p className={`mt-1 text-xs ${papier ? 'text-rose-700' : 'text-rose-200'}`}>{erreur}</p>}
    </div>
  );
}
