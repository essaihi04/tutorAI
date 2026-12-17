import * as THREE from 'three';

/**
 * La « marionnette » du professeur Moalim : elle fait bouger le modèle `moalim-prof-3d.glb`.
 *
 * - Bras : chaque pose donne la direction du bras, de l'avant-bras, de la main et du pouce ; des ressorts amortis
 *   emmènent les membres d'une pose à l'autre, sans saut.
 * - Yeux : deux surfaces posées sur le visage, dont l'iris, les reflets et les paupières sont dessinés dans le shader.
 * - Bouche : une vraie ouverture dans la peau (lèvres, dents, langue) qui suit la voix ; la mâchoire, les joues et la
 *   moustache accompagnent grâce aux formes du modèle (jawOpen, moustacheUp, smile…).
 */
type Triple = readonly [number, number, number];
/** x vers l'extérieur du corps, y vers le haut, z vers l'élève ; `curl` = index, autres doigts, pouce (radians). */
export interface ArmPose { up: Triple; fore: Triple; hand: Triple; thumb: Triple; curl: Triple }
export const ARM = {
  rest: { up: [.62, -.78, .08], fore: [.5, -.84, .22], hand: [.4, -.88, .28], thumb: [-.1, .2, 1], curl: [.25, .3, .1] },
  open: { up: [.75, -.62, .28], fore: [.5, .18, .85], hand: [.55, .25, .8], thumb: [.9, .35, -.5], curl: [.05, .12, -.1] },
  openLow: { up: [.72, -.68, .2], fore: [.5, -.2, .85], hand: [.5, -.05, .85], thumb: [.85, .5, -.3], curl: [.15, .25, 0] },
  wave: { up: [.93, .02, .3], fore: [.45, .87, .25], hand: [.3, .95, .15], thumb: [-.95, .3, .05], curl: [-.35, -.3, -.25] },
  index: { up: [.86, -.3, .5], fore: [.5, .75, .5], hand: [.2, .97, .2], thumb: [-.9, .1, -.3], curl: [-.5, 1.35, .7] },
  chin: { up: [.5, -.35, .8], fore: [-.55, .55, .62], hand: [-.6, .75, .25], thumb: [-.2, .4, .9], curl: [.2, 1.1, .2] },
  hip: { up: [.85, -.5, -.1], fore: [-.3, -.85, .42], hand: [-.55, -.75, .35], thumb: [.1, -.2, .95], curl: [.5, .7, .2] },
  cheer: { up: [.93, .2, .25], fore: [.35, .93, .1], hand: [.2, .97, .1], thumb: [-.9, .1, .3], curl: [-.35, -.3, -.25] },
  heart: { up: [.55, -.6, .6], fore: [-.62, .32, .72], hand: [-.85, .3, .42], thumb: [.1, .95, .2], curl: [.1, .15, 0] },
  ear: { up: [.95, .12, .2], fore: [.12, .98, -.05], hand: [-.12, .97, -.15], thumb: [-.2, .2, .95], curl: [.25, .3, 0] },
} satisfies Record<string, ArmPose>;

export interface PuppetFace { smile?: number; browLeft?: number; browRight?: number; frown?: number; sad?: number; squint?: number; mouth?: number }
export interface PuppetPose {
  left: ArmPose; right: ArmPose;
  /** Tête : tourner, pencher en avant, incliner (radians). */
  head: Triple;
  /** Buste : pencher en avant, tourner, incliner. */
  body: Triple;
  face: PuppetFace;
  /** Regard : −1…1, x vers la droite de l'écran, y vers le haut. */
  gaze: readonly [number, number];
  /** Corps soulevé (saut, rire), en mètres du modèle. */
  hop: number;
  /** Main qui salue ou qui écrit : oscillation latérale de la main. */
  swing: { side: 'Left' | 'Right'; amount: number; speed: number } | null;
  /** Vol : jambes qui traînent (0…1). */
  fly: number;
}
export interface MouthShape { open: number; wide: number; hiss: number }
const SILENT: MouthShape = { open: 0, wide: 0, hiss: 0 };
const { clamp, lerp } = THREE.MathUtils;

/** Ressort amorti à plusieurs valeurs : départ et arrivée en douceur, très léger dépassement. */
class Spring {
  value: number[]; goal: number[]; private speed: number[];
  private stiffness: number; private damping: number;
  constructor(start: readonly number[], stiffness: number, damping: number) {
    this.value = [...start]; this.goal = [...start]; this.speed = start.map(() => 0);
    this.stiffness = stiffness; this.damping = damping;
  }
  step(delta: number) {
    const count = Math.max(1, Math.ceil(delta / .008)), h = delta / count, drag = 2 * this.damping * Math.sqrt(this.stiffness);
    for (let s = 0; s < count; s++) for (let i = 0; i < this.value.length; i++) {
      this.speed[i] += (this.stiffness * (this.goal[i] - this.value[i]) - drag * this.speed[i]) * h;
      this.value[i] += this.speed[i] * h;
    }
    return this.value;
  }
}

interface EyeFit { c: [number, number]; r: number[]; q: number[] }
interface FaceFit { R: EyeFit; L: EyeFit; mouth: number[] }
/** Surface du visage ajustée par un polynôme du second degré : z = f(x, y). */
const surface = (q: number[], x: number, y: number) => q[0] + q[1] * x + q[2] * y + q[3] * x * x + q[4] * x * y + q[5] * y * y;

const EYE_PARS = /* glsl */`
varying float vRim; varying vec2 vEye; uniform vec2 uGaze; uniform vec2 uLid; uniform float uSide; uniform float uSlant; uniform vec3 uSkin; float skinMask = 0.;
`;
const EYE_COLOR = /* glsl */`
float aa = fwidth(vEye.x) + .0006; vec2 p = vEye - uGaze; float d = length(p * vec2(1., .94));
vec3 col = vec3(.93, .925, .91) * (1. - .17 * smoothstep(.02, .1, abs(vEye.y)));
float ang = atan(p.y, p.x), fibre = .5 + .5 * sin(ang * 46.) * sin(ang * 17. + 1.);
vec3 iris = mix(vec3(.21, .085, .04), vec3(.085, .032, .018), smoothstep(.033, .06, d)) * (.82 + .3 * fibre);
iris *= 1. + 1.1 * smoothstep(.02, -.05, p.y) * smoothstep(.028, .05, d);
iris = mix(iris, vec3(.012, .008, .007), smoothstep(.052, .0595, d));
col = mix(col, iris, 1. - smoothstep(.0595 - aa, .0595 + aa, d));
col = mix(col, vec3(.004), 1. - smoothstep(.031 - aa, .031 + aa, d));
col = mix(col, vec3(1.6), 1. - smoothstep(.0105 - aa, .0105 + aa, length(p - vec2(-.02, .026))));
col += vec3(.35) * (1. - smoothstep(.002, .008, length(p - vec2(.02, -.024))));
float top = mix(.112, -.052, uLid.x) - 2.6 * vEye.x * vEye.x * (1. - uLid.x * 1.25) - uSlant * vEye.x * uSide * .5;
float bottom = mix(-.112, -.052, uLid.y) + 2.6 * vEye.x * vEye.x * (1. - uLid.y * .3);
float upper = smoothstep(top - aa, top + aa, vEye.y), lower = 1. - smoothstep(bottom - aa, bottom + aa, vEye.y);
col *= 1. - .45 * smoothstep(top - .03, top, vEye.y);
skinMask = max(upper, lower);
col = mix(col, mix(uSkin * .97, uSkin * (1. - .22 * smoothstep(top + .03, top, vEye.y)), upper), skinMask);
col = mix(col, vec3(.16, .06, .04), (1. - smoothstep(.0028, .0055, abs(vEye.y - top))) * step(.03, uLid.x) * .85);
col = mix(col, vec3(.3, .12, .07), smoothstep(.955, .985, vRim) * .75 * (1. - skinMask * .7));
diffuseColor.rgb = col;
`;

const RING = 48, RADIAL = 8, TUBE = 7;

export class ProfessorPuppet {
  readonly bones: Record<string, THREE.Bone> = {};
  readonly root: THREE.Object3D;
  private body!: THREE.SkinnedMesh;
  private fit: FaceFit;
  private bindPosition: Record<string, THREE.Vector3> = {};
  private bindWorld: Record<string, THREE.Vector3> = {};
  private eyes: { gaze: { value: THREE.Vector2 }; lid: { value: THREE.Vector2 }; slant: { value: number } }[] = [];
  private cut = { shape: { value: new THREE.Vector4() }, smile: { value: 0 } };
  private hole!: THREE.Mesh; private lips!: THREE.Mesh; private teeth!: THREE.Mesh; private tongue!: THREE.Mesh;
  private arms = { Left: this.arm(), Right: this.arm() };
  private headSpring = new Spring([0, 0, 0], 45, .8);
  private bodySpring = new Spring([0, 0, 0, 0, 0], 40, .85);
  private faceSpring = new Spring([0, 0, 0, 0, 0, 0], 70, .9);
  private gazeSpring = new Spring([0, 0], 420, 1);
  private mouthSpring = new Spring([.06, 0, 0], 900, .85);
  private moustacheSpring = new Spring([0, 0], 260, .62);
  private nextBlink = 1.6; private blinkAt = -9; private blinks = 0;
  private qA = new THREE.Quaternion(); private qBody = new THREE.Quaternion();

  constructor(root: THREE.Object3D) {
    this.root = root;
    root.traverse(object => {
      if (object instanceof THREE.Bone) this.bones[object.name] = object;
      if (object instanceof THREE.SkinnedMesh) this.body = object;
    });
    this.fit = this.body?.userData.face as FaceFit;
    if (!this.body || !this.fit || !this.bones.Head || !this.bones.LeftArm) throw new Error('Modèle du professeur incomplet');
    root.updateMatrixWorld(true);
    for (const [name, bone] of Object.entries(this.bones)) {
      this.bindPosition[name] = bone.position.clone();
      this.bindWorld[name] = bone.getWorldPosition(new THREE.Vector3());
    }
    this.body.frustumCulled = false;
    this.openSkin();
    this.buildEyes();
    this.buildMouth();
  }

  private arm() {
    const r = ARM.rest;
    return { segments: new Spring([...r.up, ...r.fore], 60, .82), hand: new Spring([...r.hand, ...r.thumb], 48, .72), curl: new Spring(r.curl, 90, .9) };
  }

  /** La peau s'ouvre à l'endroit de la bouche : les pixels de peau situés dans son contour ne sont pas dessinés. */
  private openSkin() {
    const material = this.body.material as THREE.MeshStandardMaterial;
    material.onBeforeCompile = shader => {
      shader.uniforms.uMouth = this.cut.shape; shader.uniforms.uMouthSmile = this.cut.smile;
      shader.vertexShader = 'varying vec3 vHead;\n' + shader.vertexShader.replace('#include <skinning_vertex>', 'vHead = transformed;\n#include <skinning_vertex>');
      shader.fragmentShader = 'varying vec3 vHead; uniform vec4 uMouth; uniform float uMouthSmile;\n' + shader.fragmentShader.replace('#include <map_fragment>', /* glsl */`#include <map_fragment>
        if (uMouth.x > 0. && vHead.z > .2 && vHead.y < 0.) {
          float my = vHead.y - uMouth.y - uMouthSmile * .022 * (vHead.x / .08) * (vHead.x / .08);
          vec2 e = vec2(abs(vHead.x) / uMouth.x, abs(my) / (my > 0. ? uMouth.z : uMouth.w));
          if (pow(e.x, 2.15) + pow(e.y, 2.3) < 1. && diffuseColor.r - diffuseColor.b > .12) discard;
        }`);
    };
  }

  private buildEyes() {
    const origin = this.bindWorld.Head;
    for (const side of ['R', 'L'] as const) {
      const eye = this.fit[side], around = eye.r.length, rings = 12;
      const position: number[] = [], normal: number[] = [], local: number[] = [], rim: number[] = [], index: number[] = [];
      for (let r = 0; r <= rings; r++) for (let i = 0; i < around; i++) {
        const a = i * Math.PI * 2 / around, edge = r / rings, radius = eye.r[i] * 1.012 * edge, x = radius * Math.cos(a), y = radius * Math.sin(a), q = eye.q;
        position.push(eye.c[0] + x - origin.x, eye.c[1] + y - origin.y, surface(q, x, y) + .003 * (1 - edge ** 6) + .004 - origin.z);
        const n = new THREE.Vector3(-(q[1] + 2 * q[3] * x + q[4] * y), -(q[2] + q[4] * x + 2 * q[5] * y), 1).normalize();
        normal.push(n.x, n.y, n.z); local.push(x, y); rim.push(edge);
      }
      for (let r = 0; r < rings; r++) for (let i = 0; i < around; i++) {
        const a = r * around + i, b = r * around + (i + 1) % around;
        index.push(a, a + around, b, b, a + around, b + around);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
      geometry.setAttribute('aEye', new THREE.Float32BufferAttribute(local, 2));
      geometry.setAttribute('aRim', new THREE.Float32BufferAttribute(rim, 1));
      geometry.setIndex(index);
      const uniforms = { uGaze: { value: new THREE.Vector2() }, uLid: { value: new THREE.Vector2() }, uSlant: { value: 0 }, uSide: { value: side === 'R' ? -1 : 1 }, uSkin: { value: new THREE.Color(0xeaa981) } };
      const material = new THREE.MeshStandardMaterial({ roughness: .22, side: THREE.DoubleSide });
      material.onBeforeCompile = shader => {
        Object.assign(shader.uniforms, uniforms);
        shader.vertexShader = 'attribute vec2 aEye; attribute float aRim; varying float vRim; varying vec2 vEye;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvEye = aEye; vRim = aRim;');
        shader.fragmentShader = EYE_PARS + shader.fragmentShader.replace('#include <map_fragment>', EYE_COLOR).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.2, .75, skinMask);');
      };
      const mesh = new THREE.Mesh(geometry, material);
      mesh.receiveShadow = true;
      this.bones.Head.add(mesh);
      this.eyes.push({ gaze: uniforms.uGaze, lid: uniforms.uLid, slant: uniforms.uSlant });
    }
  }

  /** Le fond marque un pochoir (stencil) ; les dents et la langue ne se dessinent que dedans, avec leur vraie profondeur. */
  private buildMouth() {
    const head = this.bones.Head;
    const geometry = new THREE.BufferGeometry(), index: number[] = [];
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array((RADIAL + 1) * RING * 3), 3));
    const local = new Float32Array((RADIAL + 1) * RING * 2);
    for (let r = 0; r <= RADIAL; r++) for (let i = 0; i < RING; i++) {
      const a = i * Math.PI * 2 / RING; local[(r * RING + i) * 2] = r / RADIAL * Math.cos(a); local[(r * RING + i) * 2 + 1] = r / RADIAL * Math.sin(a);
    }
    geometry.setAttribute('aMouth', new THREE.BufferAttribute(local, 2));
    for (let r = 0; r < RADIAL; r++) for (let i = 0; i < RING; i++) {
      const a = r * RING + i, b = r * RING + (i + 1) % RING; index.push(a, a + RING, b, b, a + RING, b + RING);
    }
    geometry.setIndex(index);
    this.hole = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
      side: THREE.DoubleSide, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp,
      vertexShader: 'attribute vec2 aMouth; varying vec2 v; void main() { v = aMouth; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 v; void main() {
        vec3 c = mix(vec3(.07, .008, .012), vec3(.24, .03, .035), smoothstep(.45, 1., length(v))) * (.55 + .45 * smoothstep(1., -.6, v.y));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
    }));
    const inside = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, depthTest: false, depthWrite: false };
    this.tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshStandardMaterial({ color: 0xd0545a, roughness: .45, ...inside }));
    const arch = new THREE.CapsuleGeometry(.034, .085, 6, 20).rotateZ(Math.PI / 2);
    this.teeth = new THREE.Mesh(arch, new THREE.MeshStandardMaterial({ color: 0xf6f1e6, roughness: .3, ...inside }));
    const tube = new THREE.BufferGeometry(), faces: number[] = [];
    tube.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RING * TUBE * 3), 3));
    tube.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(RING * TUBE * 3), 3));
    for (let i = 0; i < RING; i++) for (let k = 0; k < TUBE; k++) {
      const a = i * TUBE + k, b = ((i + 1) % RING) * TUBE + k, c = i * TUBE + (k + 1) % TUBE, d = ((i + 1) % RING) * TUBE + (k + 1) % TUBE;
      faces.push(a, b, c, b, d, c);
    }
    tube.setIndex(faces);
    this.lips = new THREE.Mesh(tube, new THREE.MeshStandardMaterial({ color: 0xcf7a62, roughness: .5, side: THREE.DoubleSide }));
    [this.lips, this.hole, this.tongue, this.teeth].forEach((mesh, i) => { mesh.renderOrder = i + 1; mesh.frustumCulled = false; mesh.visible = false; head.add(mesh); });
  }

  /** halfWidth = demi-largeur, open = ouverture 0…1, smile = coins relevés. */
  private shapeMouth(halfWidth: number, open: number, smile: number) {
    const visible = open > .03, { shape, smile: cutSmile } = this.cut, q = this.fit.mouth, origin = this.bindWorld.Head;
    for (const mesh of [this.lips, this.hole, this.tongue, this.teeth]) mesh.visible = visible;
    const centre = -.086 - .012 * open, up = .004 + .03 * open, down = .006 + .098 * open;
    shape.value.set(visible ? halfWidth * .99 : 0, centre, up, down); cutSmile.value = smile;
    if (!visible) return;
    const position = this.hole.geometry.attributes.position as THREE.BufferAttribute;
    const rimX = new Float32Array(RING), rimY = new Float32Array(RING), rimZ = new Float32Array(RING);
    for (let i = 0; i < RING; i++) {
      const a = i * Math.PI * 2 / RING, c = Math.cos(a), s = Math.sin(a);
      const ex = halfWidth * Math.sign(c) * Math.abs(c) ** .9, ey = (s > 0 ? up : down) * Math.sign(s) * Math.abs(s) ** .85;
      for (let r = 0; r <= RADIAL; r++) {
        const x = ex * r / RADIAL, y = centre + ey * r / RADIAL + smile * .022 * (x / .08) ** 2;
        const z = surface(q, x, clamp(y + .15 + .03 * open, -.1, .1));
        position.setXYZ(r * RING + i, x - origin.x, y - origin.y, z + .007 - origin.z);
        if (r === RADIAL) { rimX[i] = x; rimY[i] = y; rimZ[i] = z; }
      }
    }
    position.needsUpdate = true;
    const tube = this.lips.geometry.attributes.position as THREE.BufferAttribute, normal = this.lips.geometry.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < RING; i++) {
      const before = (i + RING - 1) % RING, after = (i + 1) % RING, tx = rimX[after] - rimX[before], ty = rimY[after] - rimY[before], length = Math.hypot(tx, ty) || 1;
      const nx = ty / length, ny = -tx / length, radius = (.0055 + .0055 * Math.min(1, open * 3)) * (.86 - .2 * Math.sin(i * Math.PI * 2 / RING));
      for (let k = 0; k < TUBE; k++) {
        const f = k * Math.PI * 2 / TUBE, c = Math.cos(f), s = Math.sin(f);
        tube.setXYZ(i * TUBE + k, rimX[i] + nx * radius * c - origin.x, rimY[i] + ny * radius * c - origin.y, rimZ[i] + .012 + radius * s - origin.z);
        normal.setXYZ(i * TUBE + k, nx * c, ny * c, s);
      }
    }
    tube.needsUpdate = normal.needsUpdate = true;
    const front = surface(q, 0, .04);
    this.teeth.position.set(-origin.x, centre + up - .006 - origin.y, front - .035 - origin.z); this.teeth.scale.set(Math.min(1, halfWidth / .075), .8, .6);
    this.tongue.position.set(-origin.x, centre - down - .004 + .012 * open - origin.y, front - .05 - origin.z); this.tongue.scale.set(halfWidth * .72, .016 + .026 * open, .05);
  }

  private setWorld(bone: THREE.Bone, world: THREE.Quaternion) {
    bone.quaternion.copy(bone.parent!.getWorldQuaternion(this.qA).invert().multiply(world));
    bone.updateMatrixWorld(true);
  }
  private static basis(along: THREE.Vector3, thumb: THREE.Vector3) {
    const y = thumb.clone().cross(along).normalize(), z = along.clone().cross(y);
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(along, y, z));
  }

  blink(time: number) { if (time - this.blinkAt > .6) this.blinkAt = time; }

  /** `talk` = 0…1 (il explique), `life` = amplitude des petits mouvements (réduite si l'élève préfère moins d'animations). */
  update(time: number, delta: number, pose: PuppetPose, mouth: MouthShape = SILENT, talk = 0, life = 1) {
    const b = this.bones, beat = this.moustacheSpring.value[0];
    for (const name in b) { b[name].quaternion.identity(); b[name].position.copy(this.bindPosition[name]); }
    // Corps : respiration, balancement, et les penchés demandés.
    const breath = Math.sin(time * 1.9) * life, sway = Math.sin(time * .8) * life;
    this.bodySpring.goal = [...pose.body, pose.hop, pose.fly];
    const [lean, turn, tilt, hop, fly] = this.bodySpring.step(delta);
    b.Hips.position.y += .004 * breath + hop; b.Hips.position.x += .006 * sway;
    b.Hips.rotation.set(0, turn * .4, .012 * sway + tilt * .4);
    b.Spine1.rotation.set(lean * .5 + .012 * breath, turn * .4, tilt * .4 - .01 * sway);
    b.Spine2.rotation.set(lean * .5, turn * .4, tilt * .3); b.Spine2.position.y += .003 * breath;
    const t = talk * life;
    this.headSpring.goal = [pose.head[0] + .05 * Math.sin(time * 1.3) * t, pose.head[1] + (.04 * Math.sin(time * 2.1 + 1) - .05 * beat) * t, pose.head[2] + .045 * Math.sin(time * 1.05 + 2) * t];
    const [yaw, pitch, roll] = this.headSpring.step(delta);
    b.Neck.rotation.set(pitch * .35, yaw * .35, roll * .35, 'YXZ'); b.Head.rotation.set(pitch * .65, yaw * .65, roll * .65, 'YXZ');
    for (const side of ['Left', 'Right'] as const) {
      const bend = clamp(-(b.Hips.position.y - this.bindPosition.Hips.y) * 5, -.2, .5) * (1 - fly) + .3 * fly;
      b[`${side}UpLeg`].rotation.x = -bend * (1 - fly) + .15 * fly; b[`${side}Leg`].rotation.x = bend * 2; b[`${side}Foot`].rotation.x = -bend * (1 - fly) + .3 * fly;
    }
    this.root.updateMatrixWorld(true);
    b.Spine2.getWorldQuaternion(this.qBody);
    for (const side of ['Left', 'Right'] as const) this.moveArm(side, time, delta, side === 'Left' ? pose.left : pose.right, pose.swing?.side === side ? pose.swing : null, t, beat);

    // Visage
    const f = pose.face;
    this.faceSpring.goal = [Math.max(f.smile ?? 0, .25 * (1 - (f.sad ?? 0))), f.browLeft ?? 0, f.browRight ?? 0, f.frown ?? 0, f.sad ?? 0, f.squint ?? 0];
    const [smile, browLeft, browRight, frown, sad, squint] = this.faceSpring.step(delta);
    this.moustacheSpring.goal = [Math.max(mouth.open, f.mouth ?? 0), mouth.wide];
    const [lift, spread] = this.moustacheSpring.step(delta);
    this.mouthSpring.goal = [.07 + .02 * mouth.wide + .012 * smile - .01 * mouth.hiss, Math.max(mouth.open, f.mouth ?? 0), smile];
    const [width, opening, corners] = this.mouthSpring.step(delta), open = clamp(opening, 0, 1.1);
    this.shapeMouth(clamp(width * (.75 + .25 * Math.min(1, open * 4)), .02, .115), open, corners);
    const accent = .35 * Math.max(0, lift - .45) * talk;
    this.morph('jawOpen', open * .95); this.morph('moustacheUp', .07 + lift * .48 + .1 * smile); this.morph('moustacheTilt', .09 * Math.sin(time * 3.1) * lift);
    this.morph('smile', smile * .8 + Math.max(0, spread) * .25 * talk);
    this.morph('browUpLeft', browLeft + accent); this.morph('browUpRight', browRight + accent); this.morph('browFrown', frown); this.morph('browSad', sad);

    // Regard et paupières
    if (time > this.nextBlink) { this.blinkAt = time; this.blinks++; this.nextBlink = time + (this.blinks % 4 === 2 ? .32 : 2.2 + 1.9 * Math.abs(Math.sin(this.blinks * 2.4))); }
    const age = time - this.blinkAt, closing = age < .07 ? age / .07 : age < .11 ? 1 : age < .24 ? 1 - (age - .11) / .13 : 0, shut = closing * closing * (3 - 2 * closing);
    const jump = Math.floor(time * 1.1);
    this.gazeSpring.goal = [clamp(pose.gaze[0] + .1 * life * Math.sin(jump * 12.9) - yaw * .5, -1, 1), clamp(pose.gaze[1] + .06 * life * Math.sin(jump * 7.7), -1, 1)];
    const [gx, gy] = this.gazeSpring.step(delta), half = squint * .3 + smile * .06;
    this.eyes.forEach((eye, i) => {
      eye.gaze.value.set((i === 0 ? .016 : -.016) + gx * .042, -.012 + gy * .028);
      eye.lid.value.set(Math.max(shut, .1 + half - .07 * Math.max(0, gy) - .06 * Math.max(browLeft, browRight)), Math.max(shut, .05 + half * 1.1 + smile * .2));
      eye.slant.value = sad * .25 - frown * .3;
    });
    this.root.updateMatrixWorld(true);
  }

  private moveArm(side: 'Left' | 'Right', time: number, delta: number, pose: ArmPose, swing: PuppetPose['swing'], talk: number, beat: number) {
    const g = side === 'Left' ? 1 : -1, arm = this.arms[side], b = this.bones, k = side === 'Left' ? 0 : 1.7, w = .09 * talk + .02, resting = pose === ARM.rest;
    const wave = swing ? swing.amount * Math.sin(time * swing.speed) : 0;
    arm.segments.goal = [pose.up[0], pose.up[1] + w * .5 * Math.sin(time * 2.3 + k), pose.up[2],
      pose.fore[0] + w * Math.sin(time * 1.9 + k) + wave * .35, pose.fore[1] + w * 1.5 * Math.sin(time * 2.9 + k) + (resting ? 0 : .12 * beat * talk), pose.fore[2]];
    arm.hand.goal = [pose.hand[0] + wave + w * Math.sin(time * 2.6 + k), pose.hand[1], pose.hand[2], ...pose.thumb];
    arm.curl.goal = [...pose.curl];
    const s = arm.segments.step(delta), h = arm.hand.step(delta), c = arm.curl.step(delta);
    const direction = (v: number[], i: number) => new THREE.Vector3(v[i] * g, v[i + 1], v[i + 2]).normalize().applyQuaternion(this.qBody);
    const bind = (from: string, to: string) => this.bindWorld[side + to].clone().sub(this.bindWorld[side + from]).normalize();
    const restArm = bind('Arm', 'ForeArm'), restFore = bind('ForeArm', 'Hand'), restHand = bind('Hand', 'HandMiddle2');
    const front = new THREE.Vector3(0, 0, 1), thumb = direction(h, 3);
    const twist = (rest: THREE.Vector3, along: THREE.Vector3) => ProfessorPuppet.basis(along, thumb).multiply(ProfessorPuppet.basis(rest, front).invert());
    const shoulder = b[`${side}Shoulder`]; shoulder.rotation.z = g * clamp((s[1] + .6) * .18, 0, .25); shoulder.updateMatrixWorld(true);
    const fore = direction(s, 3);
    this.setWorld(b[`${side}Arm`], new THREE.Quaternion().setFromUnitVectors(restArm, direction(s, 0)));
    this.setWorld(b[`${side}ForeArm`], new THREE.Quaternion().setFromUnitVectors(restFore, fore).slerp(twist(restFore, fore), .6));
    this.setWorld(b[`${side}Hand`], twist(restHand, direction(h, 0)));
    for (const [finger, curl] of [['Index', c[0]], ['Middle', c[1]], ['Pinky', c[1] * 1.05 + .05]] as const)
      for (const i of [1, 2, 3]) b[`${side}Hand${finger}${i}`].rotation.z = -g * curl * (i === 1 ? .8 : 1);
    b[`${side}HandThumb1`].rotation.set(-c[2] * .5, 0, -g * c[2] * .5); b[`${side}HandThumb2`].rotation.z = -g * c[2] * .5;
  }

  private morph(name: string, value: number) { this.body.morphTargetInfluences![this.body.morphTargetDictionary![name]] = value; }

  /** Pose d'un bras tendu vers un point du monde, index déplié. */
  aimAt(side: 'Left' | 'Right', point: THREE.Vector3, writing: number): ArmPose {
    const g = side === 'Left' ? 1 : -1, d = point.clone().sub(this.bones[`${side}Arm`].getWorldPosition(new THREE.Vector3())).normalize();
    const v = d.applyQuaternion(this.qBody.clone().invert()), x = v.x * g;
    // L'épaule reste un peu écartée du corps : le bras ne traverse ni la moustache ni la veste.
    return { up: [Math.max(x, .25), v.y * .85, v.z + .12], fore: [x, v.y, v.z], hand: [x, v.y, v.z], thumb: [v.y > .7 ? -.95 : -.1, .95, .25], curl: [lerp(-.5, .45, writing), lerp(1.35, 1.1, writing), .6] };
  }

  dispose() {
    this.root.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        for (const value of Object.values(material)) if (value instanceof THREE.Texture) value.dispose();
        material.dispose();
      }
    });
  }
}
