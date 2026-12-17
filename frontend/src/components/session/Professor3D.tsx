import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { sampleAvatarAudio } from '../../services/avatarAudio';
import { MouthShaper } from '../../services/mouthShape';
import { ARM, ProfessorPuppet, type ArmPose, type PuppetPose } from '../../services/professorPuppet';
import type { ProfessorGestureKind } from '../../services/professorEmotion';

/**
 * Professeur Moalim : cheveux blancs en pointes, grande moustache, lunettes rondes, veste rouge.
 *
 * - Le modèle (`moalim-prof-3d.glb`) est animé par `ProfessorPuppet` : bras à ressorts, yeux et bouche vivants.
 * - La bouche suit la voix (`MouthShaper`) : ouverture par syllabe, large sur « i », ronde sur « ou », dents sur « s ».
 * - En parlant, les bras expliquent : mains ouvertes, index levé pour un point clé, main sur le cœur.
 * - Quand l'élève parle ou écrit, il écoute : tête penchée, buste en avant, hochements, main derrière l'oreille.
 * - Pour montrer un élément, le bras se tend réellement vers lui et l'index se déplie ; la position du bout de
 *   l'index sert d'origine à la ligne de pointage.
 */
export type ProfessorMood = 'idle' | 'speaking' | 'thinking' | 'listening';
/** Vitesse du vol à l'écran (px/s), partagée par l'enveloppe sans re-rendu. */
export interface ProfessorMotion { vx: number; vy: number; }
/** Mesures du personnage dans la boîte de 180 × 260 px : épaules et longueur du bras tendu. */
export interface ProfessorRig { shoulderRight: { x: number; y: number }; shoulderLeft: { x: number; y: number }; reach: number; }
interface Props {
  mood: ProfessorMood;
  pointing: boolean;
  /** Côté de l'écran où se trouve la cible, par rapport au professeur. */
  pointingSide: 'left' | 'right';
  /** Point visé, en pixels de la fenêtre. */
  target: { x: number; y: number } | null;
  /** La main tient la plume du tableau : petit mouvement d'écriture. */
  writing?: boolean;
  motion?: { current: ProfessorMotion };
  onHandPosition: (point: { x: number; y: number }) => void;
  onRig?: (rig: ProfessorRig) => void;
  /** Geste d'émotion à jouer (coucou, bras levés, mains sur le cœur, hochement) ; `key` relance le geste. */
  gesture?: { kind: ProfessorGestureKind; key: number } | null;
  /** L'élève répond au micro (question d'observation) : la main reste derrière l'oreille tant qu'il parle. */
  holdEar?: boolean;
  onError: () => void;
}
/** Durée de chaque geste d'émotion, en secondes. */
const GESTURE_LENGTH: Record<ProfessorGestureKind, number> = { wave: 2.4, cheer: 1.8, heart: 2.2, nod: 1.2, laugh: 1.8, startle: 1.4, shake: 1.7 };
const smooth = (a: number, b: number, x: number) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/**
 * Version du modèle : les 10 premiers caractères de son SHA-256. L'adresse change avec le fichier, donc un
 * navigateur ne garde jamais un ancien professeur en cache (le serveur n'envoie pas de consigne de cache).
 * Après chaque `tools/prof3d/rig.py`, mettre à jour cette valeur (le test le vérifie).
 */
export const PROFESSOR_MODEL_VERSION = 'fa39a8b4b5';
export const PROFESSOR_MODEL_URL = `/media/avatar/moalim-prof-3d.glb?v=${PROFESSOR_MODEL_VERSION}`;
const VIEW_WIDTH = 180, VIEW_HEIGHT = 260;
/** Le canevas déborde de la boîte de chaque côté : un bras tendu n'est jamais coupé. */
const CANVAS_MARGIN = 120, CANVAS_WIDTH = VIEW_WIDTH + 2 * CANVAS_MARGIN;
const CAMERA_FOV = 30;
/** Marge autour du personnage dans le cadre. */
const FRAME_MARGIN = 1.12;
/** Gestes d'explication, un toutes les 2,6 s environ : [bras de gauche, bras de droite, tête qui tourne]. */
const EXPLAIN: readonly (readonly [ArmPose, ArmPose, number])[] = [
  [ARM.openLow, ARM.rest, .06], [ARM.open, ARM.openLow, -.05], [ARM.hip, ARM.index, -.08], [ARM.openLow, ARM.heart, .04],
  [ARM.rest, ARM.open, -.08], [ARM.index, ARM.hip, .07], [ARM.open, ARM.open, 0],
];
const EXPLAIN_WINDOW = 2.6;

export default function Professor3D({ mood, pointing, pointingSide, target, writing = false, motion, onHandPosition, onRig, gesture, holdEar = false, onError }: Props) {
  const gestureRef = useRef(gesture);
  useEffect(() => { gestureRef.current = gesture; }, [gesture]);
  const holdEarRef = useRef(holdEar);
  useEffect(() => { holdEarRef.current = holdEar; }, [holdEar]);
  const host = useRef<HTMLDivElement>(null);
  const moodRef = useRef(mood), pointRef = useRef(pointing), sideRef = useRef(pointingSide), targetRef = useRef(target), writingRef = useRef(writing);
  const motionRef = useRef(motion);
  const onRigRef = useRef(onRig);
  useEffect(() => { onRigRef.current = onRig; }, [onRig]);
  useEffect(() => { writingRef.current = writing; }, [writing]);
  useEffect(() => { motionRef.current = motion; }, [motion]);
  useEffect(() => { moodRef.current = mood; }, [mood]);
  useEffect(() => { pointRef.current = pointing; }, [pointing]);
  useEffect(() => { sideRef.current = pointingSide; }, [pointingSide]);
  useEffect(() => { targetRef.current = target; }, [target]);

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, stencil: true }); }
    catch { onError(); return; }
    renderer.setSize(CANVAS_WIDTH, VIEW_HEIGHT);
    Object.assign(renderer.domElement.style, { position: 'absolute', left: `-${CANVAS_MARGIN}px`, top: '0', pointerEvents: 'none' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = .95;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, CANVAS_WIDTH / VIEW_HEIGHT, 0.01, 50);
    camera.position.set(0, 1, 3); camera.lookAt(0, 1, 0);
    // Lumière chaude d'un côté, froide de l'autre, et un liseré derrière : le rendu d'un film d'animation.
    scene.add(new THREE.HemisphereLight(0xfff6ea, 0xa39a94, 2.9));
    const key = new THREE.DirectionalLight(0xffe9cf, 2.3); key.position.set(-1.7, 2.3, 2.7); scene.add(key);
    const fill = new THREE.DirectionalLight(0xd5e3ff, 0.8); fill.position.set(2.2, 0.8, 2); scene.add(fill);
    const rim = new THREE.DirectionalLight(0xfff3df, 1.8); rim.position.set(1.4, 2.2, -2.6); scene.add(rim);

    let disposed = false, frame = 0;
    let puppet: ProfessorPuppet | null = null;
    /** Dernier instant de parole : une pause entre deux phrases n'arrête pas les gestes. */
    let lastSpoke = -10;
    /** Cible lissée du pointage, gardée pendant que le bras redescend. */
    let aimGoal: { x: number; y: number } | null = null;
    const clock = new THREE.Clock();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let talk = 0, listen = 0, aim = 0, lean = 0, rise = 0, scribe = 0;
    /** Début de l'écoute en cours (la main va derrière l'oreille un instant). */
    let listenStart = -10;
    const mouthShaper = new MouthShaper();
    let aimSide: 'Left' | 'Right' = 'Right';
    let gesturePlayed = 0, gestureStart = -10, gestureKind: ProfessorGestureKind | null = null;
    /** Regard (−1…1, x vers la droite de l'écran, y vers le bas) et coups d'œil de temps en temps. */
    let gazeGoalX = 0, gazeGoalY = 0, glanceX = 0, glanceY = 0, glanceEnd = 0, nextGlance = 2;
    /** Dernière position de la souris : il la suit des yeux pendant quelques secondes après chaque mouvement. */
    let mouse: { x: number; y: number; at: number } | null = null;
    const MOUSE_FOLLOW_S = 8;
    const onPointerMove = (event: PointerEvent) => { mouse = { x: event.clientX, y: event.clientY, at: clock.elapsedTime }; };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vD = new THREE.Vector3();
    const plane = new THREE.Plane(), ray = new THREE.Ray();

    const bone = (name: string): THREE.Bone | undefined => puppet?.bones[name];

    /** Recentre le personnage (pieds au sol, axe vertical au centre) et cadre la caméra sur lui. */
    function frameModel(root: THREE.Object3D) {
      // Le personnage au repos, en mètres du modèle : pieds à −0,952, pointe des cheveux à 0,948.
      const size = { x: 1.2, y: 1.9, z: 0.9 };
      root.position.set(0, 0.952, 0);
      root.updateMatrixWorld(true);
      const half = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2));
      const distance = Math.max(size.y * FRAME_MARGIN / 2 / half, size.x * FRAME_MARGIN / 2 / (half * VIEW_WIDTH / VIEW_HEIGHT)) + size.z / 2;
      camera.position.set(0, size.y / 2, distance);
      camera.lookAt(0, size.y / 2, 0);
      camera.updateMatrixWorld(true);
      // Mesures transmises à l'enveloppe : position des épaules et portée du bras, en px de la boîte.
      const pxPerMetre = VIEW_HEIGHT / (2 * (distance - size.z / 2) * half);
      const toBox = (b: THREE.Bone | undefined) => {
        if (!b) return { x: VIEW_WIDTH / 2, y: VIEW_HEIGHT / 3 };
        const p = b.getWorldPosition(new THREE.Vector3()).project(camera);
        return { x: (p.x + 1) / 2 * CANVAS_WIDTH - CANVAS_MARGIN, y: (1 - p.y) / 2 * VIEW_HEIGHT };
      };
      const length = (...names: string[]) => names.slice(1).reduce((sum, name, i) => {
        const a = bone(names[i]), b = bone(name);
        return a && b ? sum + a.getWorldPosition(new THREE.Vector3()).distanceTo(b.getWorldPosition(new THREE.Vector3())) : sum;
      }, 0);
      const arm = length('RightArm', 'RightForeArm', 'RightHand', 'RightHandIndex1', 'RightHandIndex3') * 1.1;
      onRigRef.current?.({ shoulderRight: toBox(bone('RightArm')), shoulderLeft: toBox(bone('LeftArm')), reach: Math.max(40, arm * pxPerMetre) });
    }

    function screenToWorld(point: { x: number; y: number }, anchor: THREE.Vector3, out: THREE.Vector3) {
      const bounds = renderer.domElement.getBoundingClientRect();
      const ndcX = THREE.MathUtils.clamp(((point.x - bounds.left) / bounds.width) * 2 - 1, -4, 4);
      const ndcY = THREE.MathUtils.clamp(-(((point.y - bounds.top) / bounds.height) * 2 - 1), -4, 4);
      vD.set(ndcX, ndcY, 0.5).unproject(camera);
      ray.origin.copy(camera.position); ray.direction.copy(vD.sub(camera.position).normalize());
      camera.getWorldDirection(vD);
      plane.setFromNormalAndCoplanarPoint(vD, anchor);
      return ray.intersectPlane(plane, out);
    }

    new GLTFLoader().load(PROFESSOR_MODEL_URL, gltf => {
      if (disposed) return;
      try { puppet = new ProfessorPuppet(gltf.scene); } catch { onError(); return; }
      scene.add(puppet.root);
      frameModel(puppet.root);
      container.dataset.ready = 'true';
    }, undefined, () => { if (!disposed) onError(); });

    function render() {
      if (disposed) return;
      frame = requestAnimationFrame(render);
      const delta = Math.min(clock.getDelta(), 0.1);
      const time = clock.elapsedTime;
      const ease = (k: number) => 1 - Math.exp(-delta * k);
      const { rms, latency, bands } = sampleAvatarAudio();
      // La voix est analysée même avant l'arrivée du modèle : la bouche est juste dès la première image.
      const mouth = mouthShaper.push(rms, bands, delta, time, latency);
      if (!puppet) return;
      // Gestes d'émotion : `key` relance le geste ; les ressorts des bras adoucissent l'entrée et la sortie.
      const wantedGesture = gestureRef.current;
      if (wantedGesture && wantedGesture.key !== gesturePlayed) { gesturePlayed = wantedGesture.key; gestureKind = wantedGesture.kind; gestureStart = time; }
      const gestureAge = time - gestureStart, gestureLength = gestureKind ? GESTURE_LENGTH[gestureKind] : 0;
      const env = gestureKind && gestureAge < gestureLength ? smooth(0, 0.35, gestureAge) * smooth(0, 0.45, gestureLength - gestureAge) : 0;
      const speaking = moodRef.current === 'speaking', thinking = moodRef.current === 'thinking', listening = moodRef.current === 'listening';
      if (speaking) lastSpoke = time;
      const explaining = time - lastSpoke < 0.8;
      talk += ((explaining ? 1 : 0) - talk) * ease(3);
      if (listening && listen < 0.05) listenStart = time;
      listen += ((listening ? 1 : 0) - listen) * ease(3);
      const pointingNow = pointRef.current && !!targetRef.current;
      if (pointingNow && aim < 0.05) aimSide = sideRef.current === 'right' ? 'Left' : 'Right';   // il lui fait face : sa gauche est à droite de l'écran
      aim += ((pointingNow ? 1 : 0) - aim) * ease(5);
      const flight = motionRef.current?.current;
      // Seul un vrai vol penche le corps et fait traîner les jambes : en suivant la plume au tableau, il glisse
      // lentement, et sans ce seuil ses jambes se pliaient et se dépliaient sans arrêt.
      const vx = flight?.vx ?? 0, speedPx = Math.hypot(vx, flight?.vy ?? 0), flying = THREE.MathUtils.clamp((speedPx - 180) / 500, 0, 1);
      lean += (THREE.MathUtils.clamp(vx / 700, -1, 1) * flying - lean) * ease(4);
      rise += (flying - rise) * ease(4);
      scribe += ((writingRef.current ? 1 : 0) - scribe) * ease(6);
      const calm = reducedMotion.matches, life = calm ? 0.25 : 1;

      const pose: { -readonly [K in keyof PuppetPose]: PuppetPose[K] } = {
        left: ARM.rest, right: ARM.rest, head: [0, 0, 0], body: [0, 0, 0], face: {}, gaze: [0, 0], hop: 0, swing: null, fly: rise,
      };
      let head: [number, number, number] = [0, 0, 0], body: [number, number, number] = [0, 0, 0];
      // Le bras qui pointe ou écrit n'est jamais emprunté par un autre geste.
      const free = (side: 'Left' | 'Right') => !(pointingNow && side === aimSide);
      const set = (side: 'Left' | 'Right', arm: ArmPose) => { if (side === 'Left') pose.left = arm; else pose.right = arm; };
      if (explaining && !calm) {
        const [right, left, yaw] = EXPLAIN[Math.floor(time / EXPLAIN_WINDOW) % EXPLAIN.length];
        // Pendant qu'il montre ou qu'il écrit, l'autre bras reste discret.
        if (pointingNow) { pose.left = ARM.openLow; pose.right = ARM.openLow; } else { pose.left = left; pose.right = right; }
        head = [yaw, 0, -yaw * .5];
        pose.face = { browLeft: left === ARM.index ? .7 : .15, browRight: right === ARM.index ? .7 : .15, smile: .35 };
      } else if (thinking) {
        if (free('Right')) pose.right = ARM.chin;
        if (free('Left')) pose.left = ARM.hip;
        head = [.1, -.03, -.1]; pose.face = { browLeft: .9, browRight: .2, frown: .3 };
      }
      if (listening) {
        // Écoute : tête penchée vers l'élève, buste en avant, hochements réguliers ; au début la main va derrière l'oreille.
        const earSide: 'Left' | 'Right' = pointingNow && aimSide === 'Left' ? 'Right' : 'Left';
        const age = time - listenStart, nod = (time + 0.4) % 2.6;
        if (holdEarRef.current || age < 2.6) set(earSide, ARM.ear);
        head = [0, .03 + .1 * (nod < 0.8 ? Math.sin(Math.PI * nod / 0.8) ** 2 : 0), earSide === 'Left' ? -.13 : .13];
        body = [.08, 0, 0]; pose.face = { browLeft: .5, browRight: .5, smile: .4 };
      }
      if (env > 0.02 && gestureKind) {
        const side: 'Left' | 'Right' = free('Left') ? 'Left' : 'Right';
        if (gestureKind === 'wave') {
          set(side, ARM.wave); pose.swing = { side, amount: .5 * env * life, speed: 10.5 };
          head = [0, 0, side === 'Left' ? .07 : -.07]; pose.face = { smile: 1, browLeft: .6, browRight: .6 };
        } else if (gestureKind === 'cheer') {
          for (const each of ['Left', 'Right'] as const) if (free(each)) set(each, ARM.cheer);
          pose.hop = env * 0.06 * life * Math.max(0, Math.sin(time * 9)); pose.face = { smile: 1, browLeft: .8, browRight: .8, mouth: .7 * env, squint: .5 };
        } else if (gestureKind === 'heart') {
          for (const each of ['Left', 'Right'] as const) if (free(each)) set(each, ARM.heart);
          head = [0, .04, .13]; pose.face = { smile: 1, sad: .3, squint: .4 };
        } else if (gestureKind === 'nod') {
          head = [0, env * .2 * Math.max(0, Math.sin(time * 7)), 0]; pose.face = { smile: .7 };
        } else if (gestureKind === 'shake') {
          head = [env * .24 * Math.sin(time * 8), 0, 0]; set(side, ARM.index); pose.swing = { side, amount: .35 * env * life, speed: 8 };
          pose.face = { frown: .6 };
        } else if (gestureKind === 'laugh') {
          const shake = Math.abs(Math.sin(time * 11));
          pose.hop = env * 0.025 * shake * life; head = [0, -env * (.08 - .05 * shake), .07 * Math.sin(time * 5.5)];
          if (free('Right')) pose.right = ARM.heart;
          pose.face = { smile: 1, squint: 1, browLeft: .5, browRight: .5, mouth: env * (.4 + .5 * shake) };   // il rit même sans voix
        } else if (gestureKind === 'startle') {
          for (const each of ['Left', 'Right'] as const) if (free(each)) set(each, ARM.open);
          head = [0, -.06, 0]; body = [-.08, 0, 0]; pose.hop = env * 0.05 * life * smooth(0, 0.2, gestureAge) * (1 - smooth(0.3, 0.7, gestureAge));
          pose.face = { browLeft: 1, browRight: 1, mouth: .45 * env };
        }
      }
      // Pointage réel : le bras se tend vers la cible, index déplié. La cible glisse vers le nouvel élément au lieu
      // d'y sauter, et reste en place pendant que le bras redescend.
      const wanted = targetRef.current;
      if (wanted) aimGoal = aimGoal && aim > 0.01
        ? { x: aimGoal.x + (wanted.x - aimGoal.x) * ease(9), y: aimGoal.y + (wanted.y - aimGoal.y) * ease(9) }
        : { ...wanted };
      if (pointingNow && aimGoal) {
        const shoulder = bone(`${aimSide}Arm`);
        if (shoulder && screenToWorld(aimGoal, shoulder.getWorldPosition(vA).clone(), vB)) {
          vB.z += 0.35;                                                                          // un peu vers l'élève, pas dans le dos
          set(aimSide, puppet.aimAt(aimSide, vB, scribe));
          if (scribe > 0.1) pose.swing = { side: aimSide, amount: .1 * scribe * life, speed: 11 };  // petites boucles de la plume
          const toward = aimSide === 'Right' ? -1 : 1;
          head = [toward * .26, 0, head[2]]; body = [body[0], toward * .12, 0];
        }
      }
      // Vol : le corps penche dans le sens du déplacement, les jambes traînent derrière.
      body = [body[0] + rise * .12, body[1], body[2] - lean * .3];

      // Regard : vers l'élément montré, en l'air quand il réfléchit, sinon vers l'élève avec un coup d'œil de côté de
      // temps en temps ; un grand changement de direction s'accompagne d'un clignement.
      let goalX = 0, goalY = 0;
      // Direction du regard (−1…1) vers un point de l'écran, depuis la position de la tête à l'écran.
      const lookAtScreen = (px: number, py: number, range: number) => {
        const headBone = bone('Head');
        if (!headBone) return;
        headBone.getWorldPosition(vA).project(camera);
        const bounds = renderer.domElement.getBoundingClientRect();
        const hx = bounds.left + (vA.x + 1) * bounds.width / 2, hy = bounds.top + (1 - vA.y) * bounds.height / 2;
        goalX = THREE.MathUtils.clamp((px - hx) / range, -1, 1);
        goalY = THREE.MathUtils.clamp((py - hy) / range, -1, 1);
      };
      const mouseRecent = mouse && time - mouse.at < MOUSE_FOLLOW_S;
      if (aim > 0.3 && aimGoal) lookAtScreen(aimGoal.x, aimGoal.y, 250);
      else if (mouseRecent) lookAtScreen(mouse!.x, mouse!.y, 300);                       // il suit la souris des yeux
      else if (listen > 0.5) { goalX = 0; goalY = 0.05; }                                 // il regarde l'élève qui parle
      else if (thinking) { goalX = 0.5; goalY = -0.85; }
      else {
        if (time > nextGlance) {
          glanceX = Math.sin(time * 7.9) * 0.7; glanceY = Math.sin(time * 5.3) * 0.3;
          glanceEnd = time + 0.5 + Math.abs(Math.sin(time * 3.3)) * 1.2;
          nextGlance = glanceEnd + 2.5 + Math.abs(Math.sin(time * 2.1)) * 4;
        }
        if (time < glanceEnd) { goalX = glanceX; goalY = glanceY; }
      }
      if (Math.abs(goalX - gazeGoalX) + Math.abs(goalY - gazeGoalY) > 0.6) puppet.blink(time);
      gazeGoalX = goalX; gazeGoalY = goalY;
      pose.gaze = [goalX, -goalY];
      pose.head = [head[0] + goalX * .12, head[1] + goalY * .06, head[2]];                       // la tête accompagne un peu le regard
      pose.body = body;
      puppet.update(time, delta, pose, mouth, talk, life);
      container!.dataset.mouth = mouth.open.toFixed(2);
      container!.dataset.aim = aim.toFixed(2);
      container!.dataset.gaze = `${goalX.toFixed(2)} ${goalY.toFixed(2)}`;
      renderer.render(scene, camera);

      if (pointRef.current) {
        const tip = bone(`${aimSide}HandIndex3`), mid = bone(`${aimSide}HandIndex2`);
        if (tip && mid) {
          tip.getWorldPosition(vA); mid.getWorldPosition(vB);
          vA.add(vA.clone().sub(vB).multiplyScalar(0.9)).project(camera);                    // prolongé jusqu'au bout du doigt
          const bounds = renderer.domElement.getBoundingClientRect();
          onHandPosition({ x: bounds.left + (vA.x + 1) * bounds.width / 2, y: bounds.top + (1 - vA.y) * bounds.height / 2 });
        }
      }
    }
    render();
    const lost = (event: Event) => { event.preventDefault(); onError(); };
    renderer.domElement.addEventListener('webglcontextlost', lost);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointerMove);
      puppet?.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onError, onHandPosition]);
  return <div ref={host} className="moalim-avatar__3d" role="img" aria-label="Professeur Moalim animé" />;
}
