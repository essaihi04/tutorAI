import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { ScientificControlCommand } from './scientific/types';
import './AIAvatar.css';
import { PROFESSOR_FOCUS, PROFESSOR_REACH_MS, PROFESSOR_POINT_HOLD_MS } from '../../services/professorFocus';
import { boardExplaining } from '../../services/boardExplaining';
import { PROFESSOR_EMOTIONS, type ProfessorEmotionKind, type ProfessorGestureKind } from '../../services/professorEmotion';
import type { ProfessorMotion, ProfessorRig } from './Professor3D';
const Professor3D = lazy(() => import('./Professor3D'));

/** Commande du tuteur pour un laboratoire HTML (iframe) : le professeur appuie, puis le message part. */
export interface LabControlCommand {
  sequence: number;
  command: string;
  /** Message `simulation_control` à transmettre à l'iframe une fois le bouton appuyé. */
  message: Record<string, unknown>;
}

interface AIAvatarProps {
  isSpeaking: boolean;
  isProcessing: boolean;
  processingStage?: string;
  /** L'élève parle au micro ou tape sa réponse : le professeur l'écoute. */
  isListening?: boolean;
  control?: ScientificControlCommand | null;
  labControl?: LabControlCommand | null;
  /** Émotion à exprimer (salut, bravo, affection…) : geste du personnage et émoticônes qui s'envolent de lui. */
  emotion?: { kind: ProfessorEmotionKind; key: number } | null;
  /**
   * Mode concentration : ni barre (poignée, réduire, statut) sous lui, ni étiquette « ☞ Moalim » sur ce qu'il montre,
   * et il reste dans sa colonne à droite de l'écran (que la page laisse libre, `COLONNE_TUTEUR`) : il monte ou descend
   * à hauteur de ce qu'il montre et le relie du doigt et de la baguette, sans jamais se poser sur l'écriture.
   */
  discret?: boolean;
  /** Ne quitte jamais sa colonne, même pour écrire (salle du mode libre). */
  colonneStricte?: boolean;
  /** Question d'observation : l'élève maintient le micro de réponse, le professeur garde la main à l'oreille. */
  mainOreille?: boolean;
}
type Spark = { id: number; emoji: string; x: number; y: number; dx: number; delay: number; size: number };
const WIDTH_BASE = 180;
const HEIGHT_BASE = 320;
/**
 * Téléphone en paysage (16 novembre 2026 : « penser à la position du tuteur dans ce mode ») : la hauteur manque,
 * le tuteur rétrécit avec elle (180 × 320 px prenaient presque tout l'écran) et sa colonne aussi.
 */
export const echelleTuteur = () => (typeof window !== 'undefined' && window.innerHeight < 520 && window.innerWidth > window.innerHeight
  ? Math.max(0.5, Math.min(1, window.innerHeight / 600)) : portraitEtroit() ? 0.55 : 1);
/**
 * Téléphone tenu droit (06/12/2026, capture d'élève : la feuille du national réduite à une bande de 168 px, la colonne du
 * tuteur prenant le reste) : dans le cours, le tuteur rétrécit et se tient en bas à droite, la figure prend la largeur.
 */
export const portraitEtroit = () => typeof window !== 'undefined' && window.innerWidth < 640 && window.innerHeight > window.innerWidth;
/** Bas de la scène du cours (au-dessus de la barre des boutons). */
const basScene = () => document.querySelector('[data-scene-cours] > main')?.getBoundingClientRect().bottom ?? window.innerHeight - 100;
const largeur = () => WIDTH_BASE * echelleTuteur();
const hauteur = () => HEIGHT_BASE * echelleTuteur();
/** Le haut de la scène du cours : en mode concentration, il ne monte jamais sur la barre au-dessus du lecteur. */
const hautScene = () => document.querySelector('[data-scene-cours]')?.getBoundingClientRect().top ?? 0;
/** Mesures par défaut, remplacées par celles du modèle dès qu'il est chargé (onRig). */
const DEFAULT_RIG: ProfessorRig = { shoulderRight: { x: 61, y: 105 }, shoulderLeft: { x: 119, y: 105 }, reach: 112 };
/** Les mesures du modèle (faites dans sa boîte de 180 × 260 px), à l'échelle où il est affiché. */
const rigAffiche = (r: ProfessorRig, k = echelleTuteur()): ProfessorRig => k === 1 ? r : {
  shoulderRight: { x: r.shoulderRight.x * k, y: r.shoulderRight.y * k },
  shoulderLeft: { x: r.shoulderLeft.x * k, y: r.shoulderLeft.y * k }, reach: r.reach * k };
const clampPosition = (x: number, y: number) => ({
  x: Math.max(-40, Math.min(x, window.innerWidth - largeur() + 40)),
  y: Math.max(hautScene(), Math.min(y, window.innerHeight - hauteur())),
});
/** En vol vers une cible, il peut descendre plus bas : ses jambes peuvent sortir de l'écran. */
const clampFlight = (x: number, y: number) => ({
  x: Math.max(-60, Math.min(x, window.innerWidth - largeur() + 60)),
  y: Math.max(hautScene() - 20 * echelleTuteur(), Math.min(y, window.innerHeight - 150 * echelleTuteur())),
});
/** Écran bas, salle du mode libre : distance entre ses pieds et le bas de l'écran (ses boutons). */
const PIED_SALLE_BASSE = 10;
/** Délai sans cible avant qu'il ne retourne à sa place. */
const RETURN_HOME_MS = 1600;
type Point = { x: number; y: number };
type Focus = { rect: DOMRect; writing: boolean };

/**
 * Place la boîte pour que la main du professeur atteigne `point`. Avec `avoid` (le panneau de simulation
 * ou la scène montrée), il se tient à côté du panneau, jamais dessus : la baguette fait la liaison.
 */
/** Largeur (px) laissée libre à droite de l'écran pour le professeur en mode concentration. */
export const COLONNE_TUTEUR = 200;
/** La colonne du tuteur à la taille de l'écran (plus étroite sur téléphone en paysage). */
export const colonneTuteur = () => Math.round(COLONNE_TUTEUR * echelleTuteur());
/** La même, suivie quand l'écran tourne ou change de taille. */
export function useColonneTuteur() {
  const [colonne, setColonne] = useState(colonneTuteur);
  useEffect(() => {
    const suivre = () => setColonne(colonneTuteur());
    window.addEventListener('resize', suivre);
    return () => window.removeEventListener('resize', suivre);
  }, []);
  return colonne;
}
/**
 * La place du tuteur dans le cours : une colonne à droite (`colonne`), ou, téléphone tenu droit, une bande en bas
 * (`bande`, hauteur en px) et pas de colonne.
 */
export function usePlaceTuteurCours() {
  const lire = () => portraitEtroit() ? { colonne: 0, bande: Math.round(HEIGHT_BASE * echelleTuteur() * 0.8) } : { colonne: colonneTuteur(), bande: 0 };
  const [place, setPlace] = useState(lire);
  useEffect(() => {
    const suivre = () => setPlace(p => { const n = lire(); return n.colonne === p.colonne && n.bande === p.bande ? p : n; });
    window.addEventListener('resize', suivre);
    return () => window.removeEventListener('resize', suivre);
  }, []);
  return place;
}

function reachPosition(point: Point, writing: boolean, rigModele: ProfessorRig, avoid?: DOMRect | null, colonne = false, colonneStricte = false) {
  const { shoulderRight: right, shoulderLeft: left, reach } = rigAffiche(rigModele);
  const WIDTH = largeur();
  // Téléphone tenu droit, dans le cours : il reste en bas à droite ; la baguette relie sa main à ce qu'il montre.
  if (colonne && !colonneStricte && portraitEtroit()) return clampFlight(window.innerWidth - WIDTH - 2, basScene() - hauteur());
  // Téléphone en paysage : il reste dans sa colonne, même pour écrire ou montrer une réponse (16 novembre 2026 : « il
  // masque l'écriture… et les questions QCM ») ; la baguette relie sa main à ce qu'il montre.
  // (09/12/2026) salle du mode libre : ses phrases sont écrites en haut de sa colonne, il reste posé au-dessus de ses boutons
  if (echelleTuteur() < 1 && colonneStricte) return clampFlight(window.innerWidth - WIDTH - 8, window.innerHeight - hauteur() - PIED_SALLE_BASSE);
  if (echelleTuteur() < 1) return clampFlight(window.innerWidth - WIDTH - 8, point.y - right.y + reach * 0.16);
  // Salle du mode libre (04/12/2026) : il ne quitte jamais sa colonne, même pour écrire ; la baguette va à la ligne.
  if (colonneStricte) {
    // ses boutons (micro, discussion, plein écran) sont au pied de la colonne : il s'arrête au-dessus
    const pied = window.innerHeight - hauteur() - (echelleTuteur() < 1 ? 100 : 60);
    // (10/12/2026, l'utilisateur : « parfois le tuteur masque l'écriture ») ses phrases sont écrites en haut de sa colonne
    // (ParolesDuTuteur) : pour montrer une ligne du haut du tableau il montait dessus. Il s'arrête sous ce texte.
    const paroles = document.querySelector('[data-paroles-tuteur]')?.getBoundingClientRect();
    const sousLeTexte = paroles ? paroles.bottom + 4 : -Infinity;
    return clampFlight(window.innerWidth - WIDTH - 8, Math.min(Math.max(point.y - right.y + reach * 0.16, sousLeTexte), pied));
  }
  if (colonne && !writing) return clampFlight(window.innerWidth - WIDTH - 8, point.y - right.y + reach * 0.16);
  if (avoid && !writing) {
    const y = point.y - right.y + reach * 0.16;
    if (avoid.right + 12 + WIDTH <= window.innerWidth) return clampFlight(avoid.right + 12, y);      // à droite du panneau
    if (avoid.left - 12 - WIDTH >= 0) return clampFlight(avoid.left - 12 - WIDTH, y);               // à gauche
  }
  if (writing) {
    // Écriture : il flotte juste sous la ligne, tête comprise (le haut du personnage est à ~16 px du
    // haut de la boîte), sa main droite levée vers le trait ; une baguette relie la main à la plume.
    return clampFlight(point.x - right.x + reach * 0.75, point.y + 4);
  }
  // Pointage : bras droit si la place existe à droite de la cible, sinon bras gauche depuis la gauche.
  const fromRight = point.x + reach - right.x + WIDTH < window.innerWidth + 40;
  return fromRight
    ? clampFlight(point.x + reach * 0.92 - right.x, point.y - right.y + reach * 0.16)
    : clampFlight(point.x - reach * 0.92 - left.x, point.y - left.y + reach * 0.16);
}

/** Commandes où le professeur montre un élément de la simulation (même liste que le kit shared/tableau). */
const POINTAGE_SIMULATION = ['highlight', 'point', 'montrer', 'show'];

/**
 * Sa place de repos par défaut, à la taille d'écran DU MOMENT : en bas de sa colonne à droite. Calculée une seule
 * fois à l'ouverture, elle restait au milieu de l'écran quand la fenêtre grandissait ensuite (plein écran, téléphone
 * tourné en paysage) et il revenait se poser sur l'écriture après chaque explication (17 novembre 2026).
 */
/**
 * (09/12/2026) Salle du mode libre sur un écran bas (téléphone en paysage) : ses phrases sont écrites en haut de sa
 * colonne (ParolesDuTuteur) ; il se pose juste au-dessus de ses boutons, pour ne pas se tenir sous le texte.
 */
const reposParDefaut = (discret: boolean, salle = false) => discret && portraitEtroit()
  ? clampPosition(window.innerWidth - largeur() - 2, basScene() - hauteur())
  : clampPosition(window.innerWidth - largeur() - (discret ? 8 : 20),
    window.innerHeight - hauteur() - (salle && echelleTuteur() < 1 ? PIED_SALLE_BASSE : 100));

export default function AIAvatar({ isSpeaking, isProcessing, processingStage, isListening = false, control, labControl, emotion, discret = false, mainOreille = false, colonneStricte = false }: AIAvatarProps) {
  const initial = useMemo(() => reposParDefaut(discret, colonneStricte), []); // eslint-disable-line react-hooks/exhaustive-deps
  /** L'élève l'a déplacé lui-même (poignée ou flèches) : sa place est alors la sienne, seulement recalée à l'écran. */
  const placeChoisie = useRef(false);
  const repos = useCallback(() => {
    home.current = placeChoisie.current ? clampPosition(home.current.x, home.current.y) : reposParDefaut(discret, colonneStricte);
    return home.current;
  }, [discret, colonneStricte]);
  const [minimized, setMinimized] = useState(false);
  const [animationFailed, setAnimationFailed] = useState(false);
  const onAnimationError = useCallback(() => setAnimationFailed(true), []);
  const [focus, setFocus] = useState<Focus | null>(null);
  const focusRef = useRef<Focus | null>(null);
  focusRef.current = focus;
  const [press, setPress] = useState<{ key: number; x: number; y: number } | null>(null);
  const deliveredLab = useRef(0);
  const [gesture, setGesture] = useState<{ kind: ProfessorGestureKind; key: number } | null>(null);
  const [sparks, setSparks] = useState<Spark[]>([]);
  const sparkId = useRef(0);
  const [hand, setHand] = useState<Point | null>(null);
  const onHandPosition = useCallback((next: Point) => setHand(previous =>
    previous && Math.abs(previous.x - next.x) + Math.abs(previous.y - next.y) < 1 ? previous : next), []);
  const [portalRoot, setPortalRoot] = useState<Element>(document.fullscreenElement || document.body);
  const box = useRef<HTMLDivElement>(null);
  const goal = useRef<Point>(initial);            // là où il vole
  const home = useRef<Point>(initial);            // sa place de repos, choisie par l'élève
  const current = useRef<Point>({ ...initial });  // là où il est
  const motion = useRef<ProfessorMotion>({ vx: 0, vy: 0 });
  const rig = useRef<ProfessorRig>(DEFAULT_RIG);
  const onRig = useCallback((measured: ProfessorRig) => { rig.current = measured; }, []);
  const [side, setSide] = useState<'left' | 'right'>('left');
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  // Le tableau explique (avec ou sans voix) : il parle avec ses mains, comme quand sa voix joue.
  const [explaining, setExplaining] = useState(boardExplaining.active);
  useEffect(() => boardExplaining.subscribe(setExplaining), []);
  const listening = isListening || (isProcessing && processingStage === 'stt');
  const state = isSpeaking ? 'speaking' : listening ? 'listening' : explaining ? 'speaking' : isProcessing ? 'thinking' : 'idle';
  const status = isSpeaking ? 'Je parle…' : listening ? 'Je t’écoute…' : explaining ? 'J’explique…' : isProcessing
    ? processingStage === 'stt' ? 'Je t’écoute…' : processingStage === 'tts' ? 'Préparation audio…' : 'Je réfléchis…'
    : 'Prêt à t’aider';

  const fly = useCallback((next: Point, immediate = false) => {
    goal.current = next;
    if (immediate) { current.current = { ...next }; motion.current.vx = 0; motion.current.vy = 0; }
  }, []);
  const aimSide = useCallback((point: Point) => setSide(point.x > goal.current.x + largeur() / 2 ? 'right' : 'left'), []);

  // Émotion : le geste part, et les émoticônes jaillissent de sa tête, là où il se trouve à cet instant.
  const express = useCallback((kind: ProfessorEmotionKind, key: number) => {
    const spec = PROFESSOR_EMOTIONS[kind];
    if (spec.gesture) setGesture({ kind: spec.gesture, key });
    const origin = { x: current.current.x + largeur() / 2, y: current.current.y + 52 * echelleTuteur() };
    const batch: Spark[] = Array.from({ length: spec.count }, (_, i) => ({
      id: ++sparkId.current, emoji: spec.emojis[i % spec.emojis.length],
      x: origin.x + (Math.random() - 0.5) * 70, y: origin.y + (Math.random() - 0.5) * 30,
      dx: (Math.random() - 0.5) * 90, delay: i * 0.12, size: 18 + Math.random() * 14,
    }));
    setSparks(previous => [...previous, ...batch].slice(-40));                       // jamais plus de 40 à la fois
    window.setTimeout(() => setSparks(previous => previous.filter(spark => !batch.includes(spark))), 3400);
  }, []);
  useEffect(() => {
    if (!emotion) return;
    const timer = window.setTimeout(() => express(emotion.kind, emotion.key), 0);
    return () => window.clearTimeout(timer);
  }, [emotion, express]);

  // Vol : ressort amorti vers la cible, élévation et inclinaison dans le sens du vol, flottement à l'arrêt.
  useEffect(() => {
    let frame = 0, last = performance.now();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const element = box.current, p = current.current, g = goal.current, m = motion.current;
      if (reduced.matches) { p.x = g.x; p.y = g.y; m.vx = 0; m.vy = 0; }
      else {
        const k = 38, c = 2 * Math.sqrt(k);
        m.vx += ((g.x - p.x) * k - m.vx * c) * dt;
        m.vy += ((g.y - p.y) * k - m.vy * c) * dt;
        p.x += m.vx * dt; p.y += m.vy * dt;
      }
      if (element) {
        const speed = Math.hypot(m.vx, m.vy);
        const lift = Math.min(26, speed * 0.04);
        const hover = reduced.matches ? 0 : Math.sin(now / 600) * 3;
        const tilt = Math.max(-12, Math.min(12, m.vx * 0.012));
        // plus petit sur téléphone en paysage : mis à l'échelle depuis son coin haut gauche (sa place reste p)
        const k = echelleTuteur();
        element.style.transformOrigin = k === 1 ? '' : '0 0';
        element.style.transform = `translate(${p.x}px, ${p.y - lift + hover}px) rotate(${tilt}deg)${k === 1 ? '' : ` scale(${k})`}`;
        element.dataset.flying = speed > 60 ? 'true' : 'false';
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    // l'écran change (rotation, plein écran) : sans rien à montrer, il regagne sa place recalculée, sinon il reste dans l'écran
    const resize = () => { repos(); fly(focusRef.current ? clampFlight(goal.current.x, goal.current.y) : home.current); };
    window.addEventListener('resize', resize);
    document.addEventListener('fullscreenchange', resize);
    return () => { window.removeEventListener('resize', resize); document.removeEventListener('fullscreenchange', resize); };
  }, [fly, repos]);

  useEffect(() => {
    const update = () => setPortalRoot(document.fullscreenElement || document.body);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  // Tableau : il vole vers la ligne écrite et, tant que la plume ✍️ avance, il écrit lui-même.
  useEffect(() => {
    let element: Element | null = null;
    let frame = 0, deadline = 0;
    // (05/12/2026) « écriture seule » : il suit la plume, puis rend la main dès que la ligne est écrite.
    let ecritureSeule = false, plumeVue = false, debut = 0;
    const same = (a: DOMRect, b: DOMRect) => Math.abs(a.x - b.x) < .5 && Math.abs(a.y - b.y) < .5 && Math.abs(a.width - b.width) < .5 && Math.abs(a.height - b.height) < .5;
    const track = () => {
      if (!element?.isConnected) { setFocus(null); return; }
      const bounds = element.getBoundingClientRect();
      const now = performance.now();
      const visible = bounds.width > 0 && bounds.height > 0 && bounds.bottom > 0 && bounds.top < innerHeight;
      const penBounds = element.querySelector<HTMLElement>('.live-pen')?.getBoundingClientRect();
      const writing = !!penBounds && penBounds.width > 0;
      // Une ligne longue peut s'écrire plus de 6,5 s : tant que la plume avance, il la garde en main.
      if (writing) { deadline = Math.max(deadline, now + 2000); plumeVue = true; }
      if (ecritureSeule && !writing && (plumeVue || now > debut + 700)) { element = null; setFocus(null); return; }
      if (now > deadline) { element = null; setFocus(null); return; }
      const rect = writing ? new DOMRect(penBounds!.left - 2, penBounds!.top + penBounds!.height * 0.55, 4, 4) : bounds;
      if (visible) {
        const point = writing ? { x: rect.left, y: rect.top } : { x: Math.max(bounds.left + bounds.width / 2, bounds.right - 14), y: bounds.top + bounds.height / 2 };
        fly(reachPosition(point, writing, rig.current, null, discret, colonneStricte));
        aimSide(point);
      }
      setFocus(previous => !visible ? null : previous && previous.writing === writing && same(previous.rect, rect) ? previous : { rect, writing });
      frame = requestAnimationFrame(track);
    };
    const receive = (event: Event) => {
      cancelAnimationFrame(frame);
      // La ligne, la zone ou l'élément du schéma (un <text> ou un <rect> SVG est un Element, pas un HTMLElement).
      const detail = (event as CustomEvent<unknown>).detail as { element?: unknown; ecritureSeule?: boolean } | Element | null;
      const candidate = detail instanceof Element ? detail : detail?.element;
      element = candidate instanceof Element && candidate.isConnected ? candidate : null;
      ecritureSeule = !(detail instanceof Element) && !!detail?.ecritureSeule;
      plumeVue = false;
      if (!element) { setFocus(null); return; }
      debut = performance.now();
      deadline = debut + 6500;
      track();
    };
    window.addEventListener(PROFESSOR_FOCUS, receive);
    return () => { window.removeEventListener(PROFESSOR_FOCUS, receive); cancelAnimationFrame(frame); };
  }, [fly, aimSide, discret, colonneStricte]);

  // Simulation : il vole jusqu'au bouton de la commande, tend l'index et appuie quand elle part.
  useEffect(() => {
    if (!control) return;
    const scene = Array.from(document.querySelectorAll<HTMLElement>('[data-professor-target]'))
      .find(node => node.dataset.professorTarget === control.presetId && node.getBoundingClientRect().width > 0);
    if (!scene) return;
    const button = Array.from(scene.querySelectorAll<HTMLElement>('[data-professor-control]'))
      .find(node => (node.dataset.professorControl || '').split(/\s+/).includes(control.command) && node.getBoundingClientRect().width > 0);
    const element = button ?? scene;
    const update = () => {
      const bounds = element.getBoundingClientRect();
      setFocus({ rect: bounds, writing: false });
      const point = { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 };
      fly(reachPosition(point, false, rig.current, scene.getBoundingClientRect(), discret, colonneStricte));
      aimSide(point);
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    const pressTimer = window.setTimeout(() => {
      const bounds = element.getBoundingClientRect();
      setPress({ key: control.sequence, x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 });
    }, PROFESSOR_REACH_MS);
    const timer = window.setTimeout(() => { setFocus(null); setPress(null); }, PROFESSOR_REACH_MS + 2400);
    return () => {
      window.clearTimeout(timer); window.clearTimeout(pressTimer);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      setFocus(null);
    };
  }, [control, fly, aimSide, discret, colonneStricte]);

  // Laboratoire HTML dans une iframe : il vole jusqu'au bouton de la commande, que le laboratoire localise
  // lui-même (`simulation_locate` → `simulation_control_rect`, en px de l'iframe, remis à l'échelle de la
  // page), appuie, et la commande part alors vers l'iframe. Sans réponse, il vise l'iframe entière.
  // Pointage (`mode: 'point'`, commande highlight sur un repère dessiné) : il n'appuie pas, il entre dans la
  // simulation, montre le repère du doigt pendant qu'il l'explique, et la commande part tout de suite pour que
  // le laboratoire l'entoure à la craie en même temps.
  useEffect(() => {
    if (!labControl) return;
    const iframe = document.querySelector<HTMLIFrameElement>('iframe[title="Simulation"]');
    const deliver = () => {
      if (deliveredLab.current === labControl.sequence) return;
      deliveredLab.current = labControl.sequence;
      iframe?.contentWindow?.postMessage(labControl.message, '*');
    };
    if (!iframe?.contentWindow || minimized || animationFailed) { deliver(); return; }
    // Dans le cours (discret), la baguette ne va jamais vers les boutons de la simulation (Lancer, Pause, Observe…) :
    // ces commandes partent seules, et l'élève ne suit la baguette que vers les éléments de la simulation (17 novembre 2026).
    const pointage = POINTAGE_SIMULATION.includes(String(labControl.command));
    if (discret && !pointage) { deliver(); return; }
    let inner: { x: number; y: number; width: number; height: number } | null = null;
    const bounds = () => {
      const frame = iframe.getBoundingClientRect();
      const scale = iframe.clientWidth ? frame.width / iframe.clientWidth : 1;
      return inner
        ? new DOMRect(frame.left + inner.x * scale, frame.top + inner.y * scale, inner.width * scale, inner.height * scale)
        : frame;
    };
    const update = () => {
      // Un repère se montre lui-même, jamais le milieu de la simulation à sa place (17 novembre 2026 : la baguette tombait
      // sur un autre objet quand le repère n'était pas encore dessiné) : sans son rectangle, il ne bouge pas.
      if (pointage && !inner) return;
      const rect = bounds();
      // le repère est caché sous les questions (ou une bulle) : pas de cadre vide ni de baguette vers rien (16 novembre 2026)
      const dessus = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      if (dessus && dessus !== iframe && !dessus.closest('.moalim-target, .moalim-pointer')) { setFocus(null); return; }
      setFocus({ rect, writing: false });
      const point = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      fly(reachPosition(point, false, rig.current, iframe.getBoundingClientRect(), discret, colonneStricte));
      aimSide(point);
    };
    let pressTimer = 0, timer = 0;
    const onRect = (event: MessageEvent) => {
      const data = event.data as { type?: string; sequence?: number; mode?: string; rect?: { x: number; y: number; width: number; height: number } | null } | null;
      if (event.source !== iframe.contentWindow || data?.type !== 'simulation_control_rect' || data.sequence !== labControl.sequence) return;
      if (data.rect && data.rect.width > 0) { inner = data.rect; update(); }
      if (data.mode === 'point' && data.rect) {
        // Il montre du doigt, sans appuyer : la commande part maintenant et il garde le bras tendu le temps d'expliquer.
        window.clearTimeout(pressTimer); window.clearTimeout(timer);
        deliver();
        timer = window.setTimeout(() => setFocus(null), PROFESSOR_POINT_HOLD_MS);
      } else if (pointage) {
        // repère introuvable (même après l'attente du laboratoire) : la commande part, la baguette ne vise rien d'autre
        window.clearTimeout(pressTimer); deliver();
      }
    };
    window.addEventListener('message', onRect);
    iframe.contentWindow.postMessage({ type: 'simulation_locate', command: labControl.command, parameters: labControl.message.parameters ?? {}, sequence: labControl.sequence }, '*');
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    // Un pointage attend que le laboratoire ait dessiné le repère (il patiente jusqu'à ~3 s) ; il n'appuie jamais.
    pressTimer = window.setTimeout(() => {
      if (!pointage) {
        const rect = bounds();
        setPress({ key: -labControl.sequence, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }
      deliver();
    }, pointage ? 3600 : PROFESSOR_REACH_MS);
    timer = window.setTimeout(() => { setFocus(null); setPress(null); }, (pointage ? 3600 : PROFESSOR_REACH_MS) + 2400);
    return () => {
      window.clearTimeout(timer); window.clearTimeout(pressTimer);
      window.removeEventListener('message', onRect);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      deliver();                                   // une commande suivante ne doit jamais faire perdre celle-ci
      setFocus(null);
    };
  }, [labControl, minimized, animationFailed, fly, aimSide, discret, colonneStricte]);

  // Sans rien à montrer, il retourne à sa place (après un court délai, pour enchaîner deux lignes sans aller-retour).
  useEffect(() => {
    if (focus) return;
    // sa place est recalculée à l'écran du moment (la scène du cours n'existait pas encore quand elle a été choisie,
    // et la fenêtre a pu grandir ou tourner depuis) : il revient dans sa colonne, jamais sur l'écriture
    const timer = window.setTimeout(() => fly(repos()), RETURN_HOME_MS);
    return () => window.clearTimeout(timer);
  }, [focus, fly, repos]);

  const target = focus?.rect ?? null;
  const writing = !!focus?.writing;
  const aimPoint = useMemo(() => target ? { x: target.left + target.width / 2, y: target.top + target.height / 2 } : null, [target]);
  const end = target && hand ? { x: Math.max(target.left + 4, Math.min(hand.x, target.right - 4)), y: Math.max(target.top + 4, Math.min(hand.y, target.bottom - 4)) } : null;
  const active = !minimized && !animationFailed;

  return createPortal(
    <>
      {end && hand && active && <svg className={`moalim-pointer${writing ? ' moalim-pointer--chalk' : ''}`} aria-hidden="true">
        <line x1={hand.x} y1={hand.y} x2={end.x} y2={end.y} />
        <circle cx={end.x} cy={end.y} r="5" />
      </svg>}
      {target && !writing && <div className={`moalim-target${target.height < 60 ? ' moalim-target--small' : ''}`} aria-hidden="true" style={{ left: target.left, top: target.top, width: target.width, height: target.height }}>
        {!discret && <span>☞ Moalim</span>}
      </div>}
      {press && active && <span key={press.key} className="moalim-press" aria-hidden="true" style={{ left: press.x, top: press.y }} />}
      {sparks.length > 0 && <div className="moalim-sparks" aria-hidden="true">
        {sparks.map(spark => <span key={spark.id} style={{ left: spark.x, top: spark.y, fontSize: spark.size, animationDelay: `${spark.delay}s`, '--dx': `${spark.dx}px` } as CSSProperties}>{spark.emoji}</span>)}
      </div>}
      <div ref={box} className="moalim-avatar" data-state={state} data-minimized={minimized} data-writing={writing && active}
        style={{ transform: `translate(${initial.x}px, ${initial.y}px)` }}>
        {!minimized && (!animationFailed
          ? <Suspense fallback={<img className="moalim-avatar__image" src="/media/avatar/moalim-professeur.png" alt="Chargement de Moalim" />}>
              <Professor3D mood={state} pointing={!!target && !minimized} pointingSide={side} target={aimPoint} writing={writing}
                motion={motion} onHandPosition={onHandPosition} onRig={onRig} gesture={gesture} holdEar={mainOreille} onError={onAnimationError} />
            </Suspense>
          : <img className="moalim-avatar__image" src="/media/avatar/moalim-professeur.png" alt="Moalim, ton professeur virtuel" draggable={false} />)}
        {!discret && <div className="moalim-avatar__toolbar">
          <button type="button" className="moalim-avatar__handle" aria-label="Moalim : appuyer pour le saluer, glisser ou touches fléchées pour le déplacer"
            onPointerDown={event => {
              if (event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = { x: event.clientX, y: event.clientY, left: goal.current.x, top: goal.current.y };
            }}
            onPointerMove={event => {
              if (!drag.current) return;
              placeChoisie.current = true;
              home.current = clampPosition(drag.current.left + event.clientX - drag.current.x, drag.current.top + event.clientY - drag.current.y);
              fly(home.current, true);
            }}
            onPointerUp={event => {
              const start = drag.current; drag.current = null;
              // Un simple appui sur sa poignée, sans le déplacer : il salue l'élève.
              if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 4) express('greet', Date.now());
            }}
            onPointerCancel={() => { drag.current = null; }}
            onLostPointerCapture={() => { drag.current = null; }}
            onKeyDown={event => {
              const directions: Record<string, [number, number]> = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] };
              const delta = directions[event.key];
              if (!delta) return;
              event.preventDefault();
              placeChoisie.current = true;
              home.current = clampPosition(goal.current.x + delta[0], goal.current.y + delta[1]);
              fly(home.current);
            }}>⠿ Moalim</button>
          <button type="button" onClick={() => setMinimized(value => !value)} aria-label={minimized ? 'Afficher Moalim' : 'Réduire Moalim'}>{minimized ? '+' : '−'}</button>
        </div>}
        {!discret && <p className="moalim-avatar__status" role="status">{animationFailed ? 'Animation indisponible · portrait affiché' : status}</p>}
      </div>
    </>, portalRoot,
  );
}
