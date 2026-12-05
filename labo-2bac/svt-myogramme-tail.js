/* ============================================================ SVT · 2ᵉ Bac PC BIOF · Myogramme du muscle gastrocnémien (ExAO)
   Cours « Rôle du muscle strié squelettique dans la conversion de l'énergie » (svt_ch2_role_muscle_strie_squelettique),
   cadre de référence SVT, sous-domaine 1.2 : « le myogramme : la secousse musculaire, le tétanos parfait et le tétanos
   imparfait » ; capacités MSS1 (secousse : latence, contraction, relâchement, amplitude) et MSS2 (seuil, recrutement,
   fusion incomplète / complète, tétanos imparfait / parfait, fatigue).
   Montage ExAO : muscle gastrocnémien de grenouille isolé (préparation fournie), os fixé dans la pince de la potence, tendon
   relié par un fil au capteur de force ; deux électrodes excitatrices reliées au stimulateur (intensité en V, excitation
   unique, deux excitations séparées de Δt, excitations répétées de fréquence f) ; l'interface ExAO reçoit la force et le
   signal d'excitation ; le logiciel trace le myogramme F = f(t).
   Valeurs de référence (cadre de référence 2BAC PC, valeurs_reference ; cours, diapo ms_s5_mesures) : secousse ≈ 0,1 s,
   latence ≈ 0,01 s, contraction ≈ 0,04 s, relâchement ≈ 0,05 s (plus long que la contraction).
   Ordres de grandeur (TP ExAO de lycée, capteurs de force ± 10 N) : secousse maximale d'un gastrocnémien de grenouille
   ≈ 0,3 à 0,5 N ; tétanos parfait ≈ 2 à 3 fois l'amplitude de la secousse ; seuil d'excitation de l'ordre du volt avec des
   électrodes posées sur le muscle.
   Modèle (calibré par un script Python avant écriture) : chaque excitation efficace donne une secousse de forme
   sin² (contraction, durée tc) puis cos² (relâchement, durée tr) après la latence ; une excitation qui tombe pendant la latence
   de la précédente est sans effet (une seule secousse) ; l'effet d'une excitation s'ajoute à celui de la précédente
   (sommation : poids 1 + 0,5 × activité restante) ; la force est saturée (F = A·S(u), S(u) = (1 − e^(−u/2,5)) / (1 − e^(−0,4))).
   Résultat : Δt = 5 ms → une seule secousse ; 20 ms → fusion complète ; 60 ms → fusion incomplète ; 150 ms → secousses isolées ;
   5–10 Hz → secousses isolées ; 15–25 Hz → tétanos imparfait ; 30 Hz → selon la préparation ; 40–50 Hz → tétanos parfait.
   Recrutement : sous le seuil, aucune réponse ; au seuil, peu de fibres répondent ; l'amplitude croît jusqu'à l'intensité
   maximale (toutes les fibres) puis reste constante.
   Fatigue (accélérée, signalée) : chaque excitation consomme une réserve R (0,008 par excitation, 5 fois plus si le muscle
   n'est pas humidifié) ; amplitude ∝ R^0,8, relâchement × (1 + 1,5·(1 − R)) ; récupération lente au repos.
   Aléa pédagogique : seuil 0,5 à 0,9 V, intensité maximale seuil + 1,0 à 1,5 V, amplitude maximale 0,35 à 0,45 N,
   durées des phases ± 15 %.
   Simplification signalée : le tracé est ralenti pour qu'on le voie se dessiner ; les instants affichés sont les vrais. */
const IMAX = 5, WINS = [0.2, 0.5, 1.5, 40], DTS = [5, 20, 60, 150], FREQS = [5, 10, 15, 20, 30, 40, 50];
const TS = 0.02, TRAIN0 = 0.1, TRAINL = 1.0, FAT0 = 0.5, FATF = 2, FATN = 78, SATK = 2.5, GAIN = 0.5; // instants (s), fréquence et nombre d'excitations de la série de fatigue
const SWEEPR = (w) => (w <= 0.2 ? 2.5 : w <= 0.5 ? 3 : w <= 1.5 ? 4 : 10); // durée réelle du tracé (s) : ralenti
const MODES = { unique: "excitation unique", double: "deux excitations", train: "excitations répétées", fatigue: "série prolongée (fatigue)" };
const PX = -0.07, PZ = -0.17, MX = 0.03, MZ = -0.1, MB = 0.148, ML = 0.072, TEND = 0.016, HOOK = 0.3; // potence, axe du muscle, bas du ventre, longueur, tendon, crochet du capteur
const EX = MX + 0.17, IFX = 0.09, IFZ = -0.34; // tige du support des électrodes, interface ExAO
const r2 = (x) => Math.round(x * 100) / 100;
const numIn = (txt) => { const v = String(txt).replace(/\s/g, "").replace(",", "."); return /^[-+]?\d*\.?\d+$/.test(v) ? parseFloat(v) : NaN; };
const setCol = (mat, c) => { mat.color.copy(c instanceof THREE.Color ? c : new THREE.Color(c)).convertSRGBToLinear(); };
const fV = (v) => fmt(v, 1) + " V";
const fW = (w) => (w % 1 ? fmt(w, 1) : String(w)) + " s";
const fN = (F) => fmt(F, 2) + " N";
const pr = (w, h, par, x, y, z, lines, ...r) => print(w, h, par, x, y, z, lines.map((l) => Object.assign({}, l, { s: Math.min(l.s || 0.42, (0.92 * w) / (0.6 * Math.max(1, l.t.length) * h)) })), ...r);
function keyF(parent, w, h, x, y, z, label, mat) { const k = rbox(w, h, 0.006, 0.0015, mat, parent, x, y, z); pr(w * 0.9, h * 0.6, k, 0, 0, 0.0032, [{ t: label, b: true, s: 0.95, c: "#f1f1ee" }]); return k; }
function post(parent, x, y, z, col) { const p = new THREE.Group(); p.position.set(x, y, z); parent.add(p); p.rotation.x = Math.PI / 2; cyl(0.0058, 0.0062, 0.006, std(col, 0.4), p, 0, 0.003, 0, 20); cyl(0.0045, 0.0045, 0.006, std(col, 0.35), p, 0, 0.009, 0, 20); return p; }
function tubeAlong(m, pts, r) { if (m.geometry) m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 8, false); }
function noix(parent, x, y, z) { const n = new THREE.Group(); n.position.set(x, y, z); parent.add(n); rbox(0.026, 0.026, 0.026, 0.003, std(0x8f969e, 0.4, 0.6), n, 0, 0, 0); const v = cyl(0.0035, 0.0035, 0.016, M.black, n, 0, 0, 0.019, 12); v.rotation.x = Math.PI / 2; cyl(0.008, 0.008, 0.004, M.black, n, 0, 0, 0.027, 16).rotation.x = Math.PI / 2; return n; }
let g0 = null;

function buildBench(g) {
  g0 = g; M.rubber = std(0x15171a, 0.9); M.keyGrey = std(0x4b525b, 0.5); M.lcdBezel = std(0x111317, 0.35); if (!M.chrome) M.chrome = std(0xe4e7ea, 0.18, 1);
  M.tendon = std(0xeee6d6, 0.45); M.bone = std(0xe8dcc0, 0.6);
  T3.muscle = canvasTex(256, 512, (x, w, h) => {
    x.fillStyle = "#a63a33"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { x.strokeStyle = `hsla(${2 + Math.random() * 10},${50 + Math.random() * 25}%,${28 + Math.random() * 22}%,.55)`; x.lineWidth = 1 + Math.random() * 3; const px = Math.random() * w; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + 6, h * 0.3, px - 6, h * 0.7, px + 3, h); x.stroke(); }
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(240,228,212,.85)"); gr.addColorStop(0.1, "rgba(240,228,212,0)"); gr.addColorStop(0.9, "rgba(240,228,212,0)"); gr.addColorStop(1, "rgba(240,228,212,.8)"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  });
  M.muscle = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: T3.muscle, bumpMap: T3.muscle, bumpScale: 0.0006, roughness: 0.45, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  // --- potence du myographe : socle, tige, pince fémorale (os fixé), capteur de force en haut
  const S = new THREE.Group(); g.add(S); X.stand = S;
  rbox(0.24, 0.016, 0.16, 0.004, std(0x2f3a45, 0.45, 0.2), S, PX + 0.07, 0.008, PZ + 0.04); feet(S, 0.2, 0.12);
  cyl(0.0065, 0.0065, 0.46, M.steel || std(0xd9dde2, 0.22, 1), S, PX, 0.24, PZ, 18);
  noix(S, PX, 0.135, PZ); rod([PX, 0.135, PZ], [MX - 0.012, 0.135, MZ], 0.0045, M.steel, S);
  const jaw = new THREE.Group(); jaw.position.set(MX, 0.135, MZ); S.add(jaw);
  rbox(0.02, 0.008, 0.026, 0.002, std(0x8f969e, 0.4, 0.6), jaw, -0.012, 0.007, 0); rbox(0.02, 0.008, 0.026, 0.002, std(0x8f969e, 0.4, 0.6), jaw, -0.012, -0.007, 0);
  rbox(0.012, 0.005, 0.024, 0.002, std(0xc0392b, 0.7), jaw, -0.006, 0.0035, 0); rbox(0.012, 0.005, 0.024, 0.002, std(0xc0392b, 0.7), jaw, -0.006, -0.0035, 0);
  const bone = cyl(0.0042, 0.0048, 0.034, M.bone, S, MX, 0.135, MZ, 16); bone.rotation.x = Math.PI / 2; sph(0.0058, M.bone, S, MX, 0.135, MZ + 0.017); // os (fragment de fémur) tenu dans la pince
  noix(S, PX, HOOK + 0.016, PZ);
  const B = new THREE.Group(); B.position.set(PX + 0.012, HOOK + 0.016, PZ); S.add(B); X.beam = B; // capteur de force (poutre à jauge de contrainte)
  const dir = new THREE.Vector3(MX - PX - 0.012, 0, MZ - PZ); const len = dir.length(); B.rotation.y = -Math.atan2(dir.z, dir.x);
  rbox(len + 0.012, 0.014, 0.016, 0.003, std(0xb9c0c8, 0.32, 0.85), B, len / 2, 0, 0); rbox(0.03, 0.016, 0.018, 0.003, std(0x2156a8, 0.45), B, len * 0.45, 0, 0);
  pr(0.028, 0.008, B, len * 0.45, 0, 0.0092, [{ t: "± 10 N", b: true, s: 0.8, c: "#ffffff" }]);
  cyl(0.0012, 0.0012, 0.012, M.chrome, B, len, -0.013, 0, 8); const hk = new THREE.Mesh(new THREE.TorusGeometry(0.0035, 0.0009, 8, 20, Math.PI * 1.5), M.chrome); hk.position.set(len, -0.021, 0); hk.rotation.z = Math.PI / 4; B.add(hk);
  X.beamLen = len; tool("sensor", B, [len * 0.5, 0.04, 0]);
  // --- muscle gastrocnémien (ventre fusiforme, tendon d'Achille en haut, attache osseuse en bas)
  const Mu = new THREE.Group(); Mu.position.set(MX, MB, MZ); g.add(Mu); X.mus = Mu;
  const prof = []; for (let i = 0; i <= 30; i++) { const s = i / 30, r = 0.0035 + 0.0105 * Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.02)), 0.75) * (1 - 0.32 * s); prof.push(new THREE.Vector2(Math.max(0.0026, r), s * ML)); }
  X.belly = mesh(new THREE.LatheGeometry(prof, 40), M.muscle, Mu, 0, 0, 0);
  cyl(0.003, 0.004, 0.014, M.tendon, Mu, 0, -0.006, 0, 12);
  X.tendon = new THREE.Group(); Mu.add(X.tendon); const td = cyl(0.0024, 0.0018, TEND, M.tendon, X.tendon, 0, TEND / 2, 0, 12); td.scale.z = 0.6; X.tendon.position.y = ML;
  const hitM = cyl(0.02, 0.02, ML + 0.03, new THREE.MeshBasicMaterial({ visible: false }), Mu, 0, ML / 2, 0, 12); hitM.castShadow = false;
  tool("muscle", Mu, [0, ML + 0.03, 0]);
  X.thread = cyl(0.0006, 0.0006, 1, std(0xf5f2ea, 0.6), g, MX, 0, MZ, 6); X.thread.castShadow = false;
  // --- cristallisoir sous la préparation (le liquide de Ringer qui s'égoutte)
  const D = new THREE.Group(); D.position.set(MX, 0, MZ); g.add(D);
  lathe([[0, 0], [0.048, 0], [0.05, 0.003], [0.05, 0.032], [0.052, 0.034], [0.047, 0.034], [0.047, 0.004], [0, 0.004]], M.glass, D, 0, 0, 0, 48).castShadow = false;
  X.dishLiq = cyl(0.046, 0.046, 1, liquidMat(0x9fc4ea, 0.6), D, 0, 0.0045, 0, 40); X.dishLiq.castShadow = false; X.dishLiq.renderOrder = 3.5;
  // --- électrodes excitatrices sur leur support (micromanipulateur) : la tige glisse vers le muscle
  const E = new THREE.Group(); g.add(E);
  rbox(0.08, 0.012, 0.08, 0.003, std(0x2f3a45, 0.45, 0.2), E, EX + 0.01, 0.006, MZ); cyl(0.005, 0.005, 0.27, M.steel, E, EX, 0.14, MZ, 16);
  const arm = new THREE.Group(); arm.position.set(EX, 0.183, MZ); g.add(arm); X.elecArm = arm; noix(arm, 0, 0, 0);
  const er = new THREE.Group(); arm.add(er); X.elecRod = er; // origine = pointes des électrodes
  const ins = cyl(0.0045, 0.0045, 0.17, std(0x1b1d20, 0.4), er, 0.095, 0, 0, 14); ins.rotation.z = Math.PI / 2;
  rbox(0.018, 0.016, 0.014, 0.003, std(0xf2f2ee, 0.5), er, 0.012, 0, 0);
  for (const s of [-1, 1]) { const w = cyl(0.0006, 0.0006, 0.014, M.chrome, er, -0.004, s * 0.004, 0, 8); w.rotation.z = Math.PI / 2; sph(0.0011, M.chrome, er, -0.011, s * 0.004, 0); }
  const hitE = box(0.05, 0.03, 0.03, new THREE.MeshBasicMaterial({ visible: false }), er, 0.02, 0, 0); hitE.castShadow = false;
  X.spark = new THREE.Group(); X.spark.position.set(-0.011, 0, 0); er.add(X.spark); X.spark.visible = false; // étincelle d'excitation aux pointes des électrodes
  for (const s of [-1, 1]) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(64, 64, (x) => { const g2 = x.createRadialGradient(32, 32, 1, 32, 32, 30); g2.addColorStop(0, "rgba(255,255,255,1)"); g2.addColorStop(0.3, "rgba(150,210,255,.9)"); g2.addColorStop(1, "rgba(80,140,255,0)"); x.fillStyle = g2; x.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.set(0.007, 0.007, 1); sp.position.set(0, s * 0.004, 0); sp.renderOrder = 6; sp.raycast = () => {}; X.spark.add(sp); }
  X.elecHome = MX + 0.075 - EX; er.position.x = X.elecHome;
  tool("elec", arm, [-0.06, 0.03, 0]);
  X.cabE = [std(0xd8262b, 0.5), std(0x1a1a1c, 0.5)].map((m) => { const c = mesh(new THREE.BufferGeometry(), m, g); c.castShadow = false; c.userData.tool = "elec"; return c; });
  // --- stimulateur électrique
  const St = new THREE.Group(); St.position.set(-0.4, 0, -0.12); St.rotation.y = 0.28; g.add(St); X.stim = St;
  rbox(0.25, 0.12, 0.17, 0.01, std(0xd4d8dd, 0.45), St, 0, 0.066, 0); feet(St, 0.21, 0.13);
  rbox(0.24, 0.11, 0.004, 0.003, std(0x3a2f5e, 0.5), St, 0, 0.066, 0.086);
  rbox(0.1, 0.034, 0.004, 0.003, M.lcdBezel, St, -0.058, 0.092, 0.088); X.lcdI = lcd(0.092, 0.026, St, -0.058, 0.092, 0.0905, "#ffb347", "#170d02");
  rbox(0.1, 0.022, 0.004, 0.003, M.lcdBezel, St, -0.058, 0.06, 0.088); X.lcdM = lcd(0.092, 0.016, St, -0.058, 0.06, 0.0905, "#8ef58b", "#07110a");
  pr(0.1, 0.01, St, -0.058, 0.115, 0.0885, [{ t: "INTENSITÉ · MODE", b: true, s: 0.7, c: "#e8eef6" }]);
  X.kI = knobDial(St, 0.03, 0.092, 0.089, 0.014, M.black); pr(0.04, 0.01, St, 0.03, 0.117, 0.0885, [{ t: "INTENSITÉ", b: true, s: 0.7, c: "#e8eef6" }]);
  X.kF = knobDial(St, 0.085, 0.092, 0.089, 0.014, M.black); pr(0.05, 0.01, St, 0.085, 0.117, 0.0885, [{ t: "Δt · FRÉQUENCE", b: true, s: 0.7, c: "#e8eef6" }]);
  X.kMode = keyF(St, 0.04, 0.014, 0.03, 0.055, 0.089, "MODE", M.keyGrey);
  X.kExc = keyF(St, 0.044, 0.018, 0.085, 0.055, 0.089, "EXCITER", std(0xc0392b, 0.45));
  keyF(St, 0.036, 0.013, -0.09, 0.03, 0.089, "MARCHE", std(0x2a8a4a, 0.45)); X.stLed = sph(0.0032, std(0x331111, 0.4, 0, { emissive: 0x000000 }), St, -0.064, 0.03, 0.089);
  X.excLed = sph(0.0034, std(0x331111, 0.4, 0, { emissive: 0x000000 }), St, 0.115, 0.055, 0.089);
  post(St, 0.03, 0.026, 0.088, 0xd8262b); post(St, 0.06, 0.026, 0.088, 0x1a1a1c); post(St, 0.1, 0.026, 0.088, 0xe0b020);
  pr(0.05, 0.008, St, 0.045, 0.012, 0.0885, [{ t: "SORTIE", b: true, s: 0.8, c: "#e8eef6" }]); pr(0.03, 0.008, St, 0.1, 0.012, 0.0885, [{ t: "SYNCHRO", b: true, s: 0.8, c: "#e8eef6" }]);
  pr(0.2, 0.012, St, 0, 0.128, 0.04, [{ t: "STIMULATEUR ÉLECTRIQUE", b: true, s: 0.7, c: "#1d2836" }]).rotation.x = -Math.PI / 2;
  tool("stim", St, [0, 0.16, 0]); tool("int", X.kI, [0, 0, 0.02]); tool("freq", X.kF, [0, 0, 0.02]); tool("mode", X.kMode, [0, 0.012, 0.01]); tool("exc", X.kExc, [0, 0.014, 0.01]);
  // --- interface ExAO et ordinateur portable
  const If = new THREE.Group(); If.position.set(IFX, 0, IFZ); g.add(If); X.iface = If;
  rbox(0.16, 0.045, 0.1, 0.006, std(0x2b59aa, 0.42), If, 0, 0.0225, 0); feet(If, 0.13, 0.08);
  [["FORCE", -0.045], ["EXC.", -0.01], ["EA2", 0.025]].forEach(([t, x]) => { cyl(0.0055, 0.0055, 0.006, M.black, If, x, 0.03, 0.051, 16).rotation.x = Math.PI / 2; pr(0.03, 0.006, If, x, 0.016, 0.0505, [{ t, b: true, s: 0.9 }]); });
  X.ifLed = sph(0.003, std(0x002200, 0.3, 0, { emissive: 0x000000 }), If, 0.065, 0.034, 0.05);
  pr(0.1, 0.01, If, -0.01, 0.0455, 0.0, [{ t: "INTERFACE ExAO", b: true, s: 0.8 }]).rotation.x = -Math.PI / 2;
  tool("iface", If, [0, 0.07, 0]);
  const lp = new THREE.Group(); lp.position.set(0.47, 0, -0.1); lp.rotation.y = -0.5; g.add(lp); X.lap = lp;
  const lapt = std(0x9aa1a9, 0.35, 0.7); rbox(0.34, 0.014, 0.23, 0.004, lapt, lp, 0, 0.007, 0); feet(lp, 0.3, 0.19, 0, 0.004);
  mesh(new THREE.PlaneGeometry(0.3, 0.15), std(0xffffff, 0.6, 0, { map: canvasTex(512, 256, (x, w, h) => { x.fillStyle = "#2b2f35"; x.fillRect(0, 0, w, h); x.fillStyle = "#14171b"; for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) x.fillRect(16 + i * 34, 14 + j * 30, 30, 26); x.fillRect(150, 170, 210, 60); }) }), lp, 0, 0.0145, -0.02).rotation.x = -Math.PI / 2;
  const lid = new THREE.Group(); lid.position.set(0, 0.014, -0.112); lid.rotation.x = -0.26; lp.add(lid);
  rbox(0.34, 0.22, 0.008, 0.004, lapt, lid, 0, 0.11, 0);
  const cv = document.createElement("canvas"); cv.width = 1000; cv.height = 640; const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8;
  const scr = mesh(new THREE.PlaneGeometry(0.32, 0.2048), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), lid, 0, 0.111, 0.0045); scr.castShadow = false; scr.receiveShadow = false;
  X.lcdC = scr; X.scr = { cv, ctx: cv.getContext("2d"), tex, key: "" }; X.scrW = 0.32; X.scrH = 0.2048;
  tool("pc", lp, [0, 0.27, -0.1]); tool("scr", scr, [0, 0.11, 0]);
  // câbles fixes : capteur → interface, synchro du stimulateur → interface, interface → ordinateur
  const wb = std(0x1a1a1c, 0.5), wy = std(0xe0b020, 0.5);
  wire([PX + 0.03, HOOK + 0.016, PZ - 0.01], [IFX - 0.045, 0.03, IFZ + 0.056], wb, g, 0.12, 0.0018);
  { St.updateMatrixWorld(true); const v = St.localToWorld(new THREE.Vector3(0.1, 0.026, 0.1)); g.worldToLocal(v); wire([v.x, v.y, v.z], [IFX - 0.01, 0.03, IFZ + 0.056], wy, g, 0.03, 0.0018); }
  wire([IFX + 0.08, 0.02, IFZ], [0.38, 0.012, -0.18], wb, g, 0.0, 0.0018);
  // --- pissette de liquide de Ringer
  const W = new THREE.Group(); W.position.set(-0.13, 0, 0.1); g.add(W); X.wash = W;
  X.washBody = lathe([[0, 0], [0.027, 0], [0.029, 0.004], [0.029, 0.1], [0.024, 0.112], [0.012, 0.118], [0, 0.118]], new THREE.MeshPhysicalMaterial({ color: 0xf4f6f8, roughness: 0.35, transparent: true, opacity: 0.72, clearcoat: 0.6 }), W, 0, 0, 0, 40);
  X.washLiq = cyl(0.026, 0.026, 0.07, liquidMat(0x9fc4ea, 0.7), W, 0, 0.039, 0, 32); X.washLiq.castShadow = false; X.washLiq.renderOrder = 3.5;
  knurlCap(W, 0.013, 0.014, std(0x2a7fd4, 0.4), 0, 0.125, 0, 20);
  const tb = std(0x2a7fd4, 0.4); rod([0, 0.13, 0], [0, 0.152, 0], 0.0022, tb, W); rod([0, 0.152, 0], [0.032, 0.158, 0], 0.0022, tb, W); rod([0.032, 0.158, 0], [0.046, 0.152, 0], 0.0016, tb, W);
  mesh(new THREE.CylinderGeometry(0.0292, 0.0292, 0.05, 40, 1, true, -1.25, 2.5), std(0xffffff, 0.6, 0, { map: labelTex("Ringer", ["liquide physiologique pour", "amphibiens · NaCl 6,5 g/L", "KCl · CaCl₂ · NaHCO₃"], "#1e7a4f") }), W, 0, 0.055, 0).castShadow = false;
  X.washTip = [0.047, 0.151, 0];
  tool("ringer", W, [0, 0.19, 0]);
  X.jet = mesh(new THREE.BufferGeometry(), liquidMat(0x6fa8e0, 0.9), g); X.jet.visible = false; X.jet.castShadow = false; X.jet.renderOrder = 3.6;
  // --- cahier de TP
  const cah = rbox(0.21, 0.008, 0.27, 0.002, std(0x2a6b45, 0.6), g, -0.5, 0.004, 0.16); cah.rotation.y = 0.1;
  pr(0.19, 0.25, cah, 0, 0.0045, 0, [{ t: "TP ExAO · Myogramme", b: true, s: 0.05, y: 0.07 }, { t: "muscle gastrocnémien de grenouille", s: 0.036, y: 0.14 }, { t: "secousse : latence, contraction, relâchement", s: 0.034, y: 0.23 }, { t: "durée d'une phase = t fin − t début", b: true, s: 0.036, y: 0.31 }, { t: "seuil : plus petite intensité efficace", s: 0.034, y: 0.39 }, { t: "recrutement des fibres → amplitude max.", s: 0.034, y: 0.47 }, { t: "fusion incomplète / complète (sommation)", s: 0.034, y: 0.55 }, { t: "tétanos imparfait · tétanos parfait", s: 0.034, y: 0.63 }, { t: "fatigue : amplitude ↓, relâchement ↑", s: 0.034, y: 0.71 }, { t: "humidifier au liquide de Ringer", s: 0.034, y: 0.8 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  glassEdges(g);
}

/* ------------------------------------------------------------ état physique */
const ST = {};
const shape = (t, lat, tc, tr) => { t -= lat; if (t <= 0 || t >= tc + tr) return 0; if (t < tc) { const s = Math.sin((Math.PI / 2) * (t / tc)); return s * s; } const c = Math.cos((Math.PI / 2) * ((t - tc) / tr)); return c * c; };
const Sat = (u) => (1 - Math.exp(-u / SATK)) / (1 - Math.exp(-1 / SATK));
const fracOf = (I) => (I + 1e-9 < ST.Is ? 0 : 0.08 + 0.92 * clamp((I - ST.Is) / (ST.Im - ST.Is), 0, 1)); // part des fibres qui répondent
const ampR = (R) => Math.pow(Math.max(0.02, R), 0.8), trR = (R) => ST.tr * (1 + 1.5 * (1 - R));
const wetOK = () => ST.wet >= 0.5;
function Fof(A, t) { // force (N) de l'acquisition A à l'instant t (s) de la fenêtre
  if (!A.A0) return 0; let u = 0, a = 1;
  for (const e of A.exc) { if (e.t > t) break; u += e.w * shape(t - e.t, A.lat, A.tc, e.tr); a = e.a; }
  return A.A0 * a * Sat(u);
}
function resetState() { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; }
  const Is = 0.5 + 0.1 * Math.floor(Math.random() * 5);
  Object.assign(ST, { q: [], busy: false, ev: [], flags: {}, attempts: (ST.attempts || 0) + 1, demo: false, cur: null, guide: ST.guide == null ? true : ST.guide, clk: 0,
    Is, Im: r2(Is + 1.0 + 0.1 * Math.floor(Math.random() * 6)), Amax: 0.35 + Math.random() * 0.1, lat: 0.0095 + Math.random() * 0.003, tc: 0.036 + Math.random() * 0.01, tr: 0.046 + Math.random() * 0.012,
    wet: 0.2, R: 1, lastExc: -99, on: false, I: 0.3, mode: "unique", dt: 60, f: 10, win: 0.2, elec: null,
    acq: null, acqN: 0, singles: {}, doubles: {}, trains: {}, fat: null, read: {}, ans: {}, miss: {}, refus: 0, sel: {}, tblShown: false, camNext: null, jetT: 0, dishV: 0.004 });
  if (!X.mus) return;
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); }
  X.elecRod.position.x = X.elecHome; X.elecArm.position.y = 0.183; X.cabKey = ""; X.scr.key = ""; X.jet.visible = false;
  if (L.ctl) L.ctl.enabled = true;
  $("#events").innerHTML = ""; renderTable();
}

/* ------------------------------------------------------------ explications */
const WHY = {
  montage: `<p>Le <b>myographe ExAO</b> : le muscle gastrocnémien de grenouille est fixé par l'os dans la pince ; son tendon est relié par un fil au <b>capteur de force</b>. Les <b>électrodes excitatrices</b>, reliées au stimulateur, apportent l'excitation électrique. L'interface reçoit la force et le signal d'excitation ; le logiciel trace le <b>myogramme</b> F = f(t).</p><p>Le muscle a deux propriétés : l'<b>excitabilité</b> (il répond à une excitation) et la <b>contractilité</b> (il se contracte).</p>`,
  ringer: `<p>Le muscle isolé doit rester <b>humide</b> : on l'arrose régulièrement de <b>liquide de Ringer</b> (liquide physiologique de même composition ionique que le milieu intérieur de la grenouille). Un muscle qui se dessèche se fatigue très vite : l'amplitude baisse et le relâchement s'allonge.</p>`,
  dry: `<p><b>Muscle non humidifié</b> : ses fibres se dessèchent et s'épuisent très vite (<b>fatigue précoce</b>) : l'amplitude des réponses diminue d'un essai à l'autre et le relâchement s'allonge. Les mesures ne sont plus celles d'un muscle en bon état. On l'arrose de liquide de Ringer avant et pendant les essais. (Dessèchement accéléré ici, signalé.)</p>`,
  elec: `<p>Les <b>électrodes excitatrices</b> se posent <b>au contact du muscle</b> (sur le ventre musculaire) : le courant y excite les fibres. Elles sont reliées aux bornes de sortie du stimulateur.</p>`,
  elecTendon: `<p><b>Électrodes sur le tendon</b> : le tendon n'est pas excitable (il ne contient pas de fibres musculaires). L'excitation n'atteint pas les fibres : <b>aucune réponse</b>, quelle que soit l'intensité. On replace les électrodes sur le ventre du muscle.</p>`,
  noElec: `<p>Électrodes écartées du muscle : l'excitation n'arrive pas aux fibres, le myogramme reste plat.</p>`,
  stim: `<p>Le <b>stimulateur</b> délivre des excitations électriques brèves dont on règle l'<b>intensité</b> (en volts) ; mode <b>excitation unique</b>, <b>deux excitations</b> séparées d'un intervalle Δt, ou <b>excitations répétées</b> de fréquence f. Sa sortie « synchro » marque chaque excitation sur l'enregistrement (signal d'excitation S).</p>`,
  stimOff: `<p>Stimulateur éteint : aucune excitation n'est délivrée, le myogramme reste plat.</p>`,
  win: `<p><b>Durée d'acquisition</b> (base de temps du logiciel) : elle doit être adaptée au phénomène. Une secousse dure ≈ 0,1 s : on la lit sur <b>0,2 s</b> (elle occupe la moitié de l'écran). Deux excitations : 0,5 s. Excitations répétées (1 s) : 1,5 s. Série de fatigue : 40 s.</p>`,
  baseT: `<p><b>Mauvaise base de temps</b> : sur une fenêtre trop longue, la secousse n'est qu'un pic étroit ; chaque point de l'écran représente plusieurs millisecondes et les instants lus sont grossiers : les durées des phases sont fausses. Sur une fenêtre trop courte, la fin du phénomène sort de l'écran. On lit les phases d'une secousse sur 0,2 s.</p>`,
  seuil: `<p>On augmente l'intensité petit à petit (0,1 V par 0,1 V). Sous le seuil, les excitations sont <b>inefficaces</b> (infraliminaires) : aucune réponse. Le <b>seuil d'excitation</b> est la plus petite intensité qui provoque une réponse du muscle ; au seuil et au-dessus, les excitations sont <b>efficaces</b> (supraliminaires).</p>`,
  subSeuil: `<p>Intensité <b>inférieure au seuil</b> : l'excitation est inefficace (infraliminaire), le muscle ne répond pas. Avec deux excitations ou des excitations répétées, on n'observe donc ni fusion ni tétanos : il faut d'abord une intensité efficace, de préférence maximale.</p>`,
  recrut: `<p>Au-dessus du seuil, l'amplitude augmente avec l'intensité : de plus en plus de fibres musculaires répondent, c'est le <b>recrutement</b>. Quand toutes les fibres répondent, l'amplitude est <b>maximale</b> ; au-delà, elle ne change plus.</p>`,
  secousse: `<p>Une excitation efficace isolée donne une <b>secousse musculaire</b> : après un <b>temps de latence</b> (entre l'excitation et le début de la réponse), la courbe monte (<b>phase de contraction</b>, le muscle raccourcit), puis redescend (<b>phase de relâchement</b>, plus longue). La hauteur du sommet est l'<b>amplitude</b>.</p>`,
  cursor: `<p>On lit les instants sur l'axe du temps : début de la contraction (t₁), sommet (t₂), fin du relâchement (t₃) ; l'excitation est marquée sur le signal S (tS = 20 ms). La durée d'une phase est l'instant de fin moins l'instant de début.</p><p class="eq">latence = t₁ − tS · contraction = t₂ − t₁ · relâchement = t₃ − t₂</p>`,
  notSingle: `<p>Les phases se lisent sur une <b>secousse isolée</b> (excitation unique) : avec deux excitations ou des excitations répétées, les secousses se superposent.</p>`,
  submax: `<p>Secousse lue avec une intensité <b>inférieure à l'intensité maximale</b> : toutes les fibres ne sont pas recrutées, l'amplitude lue est trop faible. On lit l'amplitude de la secousse à une intensité qui donne la réponse maximale.</p>`,
  double: `<p><b>Deux excitations</b> de même intensité, séparées de Δt. Si la seconde tombe après la fin de la première secousse : deux <b>secousses isolées</b>. Pendant le relâchement : <b>fusion incomplète</b> (deux sommets, le second plus haut). Pendant la contraction : <b>fusion complète</b> (un seul sommet, plus haut). Pendant la latence : une seule secousse. L'effet de la seconde s'ajoute à celui de la première : c'est la <b>sommation</b>.</p>`,
  train: `<p><b>Excitations répétées</b> pendant 1 s. Chaque excitation tombe pendant le relâchement de la précédente : <b>tétanos imparfait</b> (plateau dentelé). Plus serrées, chacune pendant la contraction de la précédente : <b>tétanos parfait</b> (plateau lisse), la contraction la plus forte du muscle. Seule la fréquence change.</p>`,
  lowF: `<p><b>Fréquence trop basse</b> pour un tétanos parfait : chaque excitation arrive pendant le relâchement de la précédente (plateau dentelé, tétanos imparfait) ou après la fin de la secousse (secousses isolées). On augmente la fréquence jusqu'à obtenir un plateau lisse.</p>`,
  ratio: `<p>On compare la force du tétanos parfait à celle de la secousse : la sommation donne une contraction plusieurs fois plus forte.</p><p class="eq">rapport = F(tétanos parfait) ÷ F(secousse)</p>`,
  fatigue: `<p><b>Fatigue musculaire</b> : après une longue série de secousses, l'<b>amplitude diminue</b> et la <b>durée du relâchement augmente</b>, jusqu'à l'arrêt (courbe de fatigue). Cause : accumulation d'acide lactique, baisse du pH et faible rendement de la fermentation lactique (2 ATP par glucose). (Série accélérée ici, signalée.)</p><p class="eq">baisse (%) = (F₁ − Fₙ) ÷ F₁ × 100</p>`,
  fatigued: `<p>Muscle <b>déjà fatigué</b> au moment de la mesure : l'amplitude est diminuée et le relâchement allongé. On laisse le muscle se reposer (et on l'humidifie) avant de mesurer.</p>`,
  busyAcq: `<p>Une acquisition est en cours : on attend la fin du tracé avant d'exciter à nouveau.</p>`,
  bilan: `<p>Le myogramme du muscle strié squelettique : une excitation efficace isolée donne une <b>secousse</b> (latence ≈ 0,01 s, contraction ≈ 0,04 s, relâchement ≈ 0,05 s, plus long) ; au-dessus du <b>seuil</b>, l'amplitude croît par <b>recrutement</b> des fibres jusqu'à un maximum ; des excitations rapprochées se <b>somment</b> (fusion incomplète, fusion complète, tétanos imparfait puis parfait quand la fréquence augmente) ; une longue série provoque la <b>fatigue</b>. L'énergie de la contraction vient de l'hydrolyse de l'ATP.</p>`,
};
const TOOL_HELP = [
  ["Préparation : muscle gastrocnémien", "Muscle de grenouille isolé, fixé par l'os dans la pince ; tendon relié au capteur de force par un fil. À humidifier au liquide de Ringer."],
  ["Électrodes excitatrices", "Deux fils d'argent sur un support réglable : au contact du muscle (ventre musculaire). Sur le tendon : aucune réponse."],
  ["Stimulateur électrique", "Intensité réglable par 0,1 V ou 0,5 V ; mode excitation unique, deux excitations (Δt = 5, 20, 60, 150 ms), excitations répétées (5 à 50 Hz, pendant 1 s), série prolongée (fatigue). Bouton EXCITER."],
  ["Capteur de force", "Poutre à jauge de contrainte (± 10 N) : convertit la force exercée par le muscle sur le fil en signal électrique."],
  ["Interface et ordinateur ExAO", "Enregistrent la force et le signal d'excitation ; durée d'acquisition 0,2 s, 0,5 s, 1,5 s ou 40 s ; curseurs pour lire les instants t₁, t₂, t₃ et l'amplitude."],
  ["Pissette de liquide de Ringer", "Liquide physiologique : garde le muscle humide et vivant."],
];
const clkTxt = () => { const s = Math.floor(ST.clk); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${clkTxt()}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3400); }

/* ------------------------------------------------------------ file de gestes */
function go(obj, steps) { for (const s of steps) ST.q.push(Object.assign({ obj, dur: 0.5, up: 0.05 }, s)); }
function runQueue(dt) {
  const a = ST.q[0]; if (!a) { ST.busy = false; return; } ST.busy = true;
  if (a.t === undefined) { if (a.pre) a.pre(); a.t = 0; a.p0 = a.obj.position.clone(); a.r0 = a.obj.rotation.clone(); const to = typeof a.to === "function" ? a.to() : a.to, rot = typeof a.rot === "function" ? a.rot() : a.rot; a.p1 = to ? V3(to) : a.p0.clone(); a.r1 = rot ? new THREE.Euler(rot[0], rot[1], rot[2]) : a.r0.clone(); }
  a.t += window.__fast ? 9 : dt; const k = Math.min(1, a.t / a.dur), e = k * k * (3 - 2 * k);
  a.obj.position.lerpVectors(a.p0, a.p1, e); a.obj.position.y += a.up * Math.sin(Math.PI * e); a.obj.rotation.set(lerp(a.r0.x, a.r1.x, e), lerp(a.r0.y, a.r1.y, e), lerp(a.r0.z, a.r1.z, e));
  if (a.on) a.on(e);
  if (k >= 1) { ST.q.shift(); if (a.at) a.at(); }
}
const later = (f, dur = 0.05) => ST.q.push({ obj: new THREE.Object3D(), to: [0, 0, 0], dur, up: 0, at: f });
function gpos(obj, local = [0, 0, 0]) { const v = obj.localToWorld(V3(local)); return L.g.worldToLocal(v); }
const acqRun = () => !!(ST.acq && !ST.acq.done);

/* ------------------------------------------------------------ actions : humidifier, électrodes, stimulateur, ExAO */
function doWet() {
  if (isBusy()) return busyToast(); if (acqRun()) return toast("Attends la fin de l'acquisition.", "bad");
  const W = X.wash, h = W.userData.home || (W.userData.home = W.position.clone()), spot = [MX - 0.2, 0.168, MZ + 0.012];
  showProduct(W, { p: [MX - 0.08, 0.3, MZ + 0.46], t: [MX - 0.07, 0.18, MZ] }, W, 0, 0.35);
  go(W, [{ to: [h.x, 0.06, h.z], dur: 0.45, up: 0 }, { to: spot, dur: 0.9, up: 0.04 }, { to: spot, rot: [0, 0, -1.0], dur: 0.45, up: 0 },
    { to: spot, rot: [0, 0, -1.0], dur: 1.6, up: 0, pre: () => { ST.jetT = 1; }, on: (e) => { const s = 1 - 0.1 * Math.sin(Math.PI * Math.min(1, e * 1.3)); X.washBody.scale.set(s, 1, s); X.washLiq.scale.set(s, 1, s); }, at: () => {
      ST.jetT = 0; X.washBody.scale.set(1, 1, 1); X.washLiq.scale.set(1, 1, 1); const was = ST.wet; ST.wet = 1; ST.dishV = Math.min(0.012, ST.dishV + 0.0012);
      log("good", was < 0.5 ? "Muscle humidifié au liquide de Ringer (il commençait à se dessécher)." : "Muscle humidifié au liquide de Ringer.", "ringer"); } },
    { to: spot, rot: [0, 0, 0], dur: 0.4, up: 0 }, { to: h.toArray(), rot: [0, 0, 0], dur: 0.9, up: 0.04 }]);
}
function placeElec(where) {
  if (isBusy()) return busyToast(); if (acqRun()) return toast("Attends la fin de l'acquisition.", "bad"); if (ST.elec === where) return;
  const tipX = where === "muscle" ? MX + 0.0128 - EX : where === "tendon" ? MX + 0.0045 - EX : X.elecHome, y = where === "tendon" ? MB + ML + 0.009 : where === "muscle" ? MB + 0.034 : 0.183;
  lookAt("@prep", CAMS.prep);
  go(X.elecRod, [{ to: () => [X.elecHome, 0, 0], dur: ST.elec ? 0.6 : 0.05, up: 0, pre: () => { ST.elec = null; } }]);
  go(X.elecArm, [{ to: [EX, y, MZ], dur: 0.6, up: 0 }]);
  go(X.elecRod, [{ to: [tipX, 0, 0], dur: where ? 0.8 : 0.05, up: 0, at: () => {
    ST.elec = where;
    if (where === "muscle") log("good", "Électrodes excitatrices au contact du muscle (ventre musculaire).", "elec");
    else if (where === "tendon") { ST.flags.tendon = true; log("warn", "Électrodes posées sur le tendon d'Achille.", "elecTendon"); }
    else log("info", "Électrodes écartées du muscle.", "noElec"); } }]);
}
function stimOn(on) { if (isBusy()) return busyToast(); look("stim"); later(() => { ST.on = on; log(on ? "good" : "info", on ? "Stimulateur allumé." : "Stimulateur éteint.", on ? "stim" : "stimOff"); }, 0.35); }
function setI(v) { if (acqRun()) return toast("Attends la fin de l'acquisition.", "bad"); ST.I = clamp(r2(v), 0, IMAX); look("stim"); log("info", "Intensité réglée : " + fV(ST.I) + ".", "seuil"); }
function setMode(m) { if (acqRun()) return toast("Attends la fin de l'acquisition.", "bad"); ST.mode = m; look("stim"); log("info", "Mode du stimulateur : " + MODES[m] + ".", m === "double" ? "double" : m === "train" ? "train" : m === "fatigue" ? "fatigue" : "secousse"); }
function setDt(d) { if (acqRun()) return toast("Attends la fin de l'acquisition.", "bad"); ST.dt = d; look("stim"); log("info", "Intervalle entre les deux excitations : Δt = " + d + " ms.", "double"); }
function setF(f) { if (acqRun()) return toast("Attends la fin de l'acquisition.", "bad"); ST.f = f; look("stim"); log("info", "Fréquence des excitations répétées : " + f + " Hz (intervalle " + fmt(1000 / f, 0) + " ms).", "train"); }
function setWin(w) { if (acqRun()) return toast("Attends la fin de l'acquisition.", "bad"); ST.win = w; look("scr"); log("info", "Durée d'acquisition du logiciel : " + fW(w) + ".", "win"); }
function excTimes(mode) {
  if (mode === "unique") return [TS];
  if (mode === "double") return [TS, TS + ST.dt / 1000];
  if (mode === "train") { const n = Math.round(ST.f * TRAINL), a = []; for (let k = 0; k < n; k++) a.push(TRAIN0 + k / ST.f); return a; }
  const a = []; for (let k = 0; k < FATN; k++) a.push(FAT0 + k / FATF); return a;
}
function excite() {
  if (isBusy()) return busyToast(); if (acqRun()) { toast("Acquisition en cours : attends la fin du tracé.", "bad"); return; }
  look("scr"); $("#exao").hidden = true;          // la courbe et le muscle en même temps : le tableau se range (bouton Mesures pour le rouvrir)
  go(X.kExc, [{ to: () => { const p = X.kExc.position; return [p.x, p.y, p.z - 0.003]; }, dur: 0.12, up: 0 }, { to: () => { const p = X.kExc.position; return [p.x, p.y, p.z + 0.003]; }, dur: 0.12, up: 0, at: startAcq }]);
}
function startAcq() {
  const mode = ST.mode, ts = excTimes(mode), live = ST.on && ST.elec === "muscle", fr = live ? fracOf(ST.I) : 0;
  const A = { id: ++ST.acqN, mode, I: ST.I, dt: ST.dt, f: ST.f, win: ST.win, c0: ST.clk, sweep: SWEEPR(ST.win), lat: ST.lat, tc: ST.tc, wet: ST.wet, wetOK: wetOK(), elec: ST.elec, on: ST.on, R0: ST.R, frac: fr, A0: ST.Amax * fr, exc: [], done: false };
  const cost = 0.008 * (wetOK() ? 1 : 5); let R = ST.R;
  for (const t of ts) {
    if (A.exc.length && t - A.exc[A.exc.length - 1].t < A.lat) continue; // pendant la latence : sans effet
    let u = 0; for (const e of A.exc) u += e.w * shape(t + A.lat - e.t, A.lat, A.tc, e.tr);
    const Rk = mode === "fatigue" ? R : ST.R; A.exc.push({ t, w: 1 + GAIN * Math.min(1, u), a: ampR(Rk), tr: trR(Rk) });
    if (fr > 0) R = Math.max(0.02, R - cost);
  }
  if (fr > 0) { ST.R = R; ST.lastExc = ST.clk + A.sweep; }
  A.excAll = ts; ST.acq = A;
  if (!ST.on) log("bad", "Bouton EXCITER mais le stimulateur est éteint : rien ne se passe.", "stimOff");
  else if (!ST.elec) log("bad", "Excitation délivrée, mais les électrodes ne touchent pas le muscle : tracé plat.", "noElec");
  else if (ST.elec === "tendon") log("bad", "Excitation sur le tendon : aucune réponse du muscle.", "elecTendon");
  else if (!fr) { log("info", "Excitation de " + fV(ST.I) + " (" + MODES[mode] + ") : aucune réponse.", "subSeuil"); if (mode !== "unique") ST.flags.subTrain = true; }
  else log("info", "Excitation de " + fV(ST.I) + " (" + MODES[mode] + (mode === "double" ? ", Δt = " + ST.dt + " ms" : mode === "train" ? ", " + ST.f + " Hz" : "") + ") : acquisition sur " + fW(ST.win) + ".", mode === "unique" ? "secousse" : mode === "double" ? "double" : mode === "train" ? "train" : "fatigue");
  if (live && !wetOK()) { ST.flags.dry = true; log("warn", "Le muscle n'a pas été humidifié : il se dessèche et se fatigue vite.", "dry"); }
  ST.tblShown = true; renderTable();               // le tableau se remplit sans recouvrir la courbe
}
function acqDone(A) { // fin du tracé : observations classées d'après la courbe réelle, mesures automatiques du logiciel
  A.done = true; const N = 4000, end = A.mode === "fatigue" ? 41 : A.mode === "train" ? TRAIN0 + TRAINL + 0.3 : 0.5; let mx = 0;
  const sm = (a, b, n = N) => { let hi = 0, lo = 1e9; for (let i = 0; i <= n; i++) { const v = Fof(A, a + ((b - a) * i) / n); hi = Math.max(hi, v); lo = Math.min(lo, v); } return [hi, lo]; };
  if (A.mode !== "fatigue") { mx = sm(0, end)[0]; } A.Fmax = mx;
  const lastE = A.excAll[A.excAll.length - 1], fullT = (A.mode === "fatigue" ? lastE : A.exc[A.exc.length - 1].t) + A.lat + A.tc + trR(A.R0) * 1.3 + (A.mode === "fatigue" ? 0.3 : 0);
  A.full = fullT <= A.win + 1e-6; // le phénomène entier tient dans la fenêtre
  if (A.mode === "unique") {
    const k = String(r2(A.I)); ST.singles[k] = { I: A.I, F: r2(mx), id: A.id, ok: A.on && A.elec === "muscle" };
  } else if (A.mode === "double") {
    let kind = "none";
    if (mx > 0.005) {
      if (A.exc.length < 2) kind = "seule";
      else { const pk = []; let p = 0, c = 0; for (let i = 0; i <= N; i++) { const n = Fof(A, (0.5 * i) / N); if (i > 1 && c > p && c >= n && c > 0.03 * mx) pk.push(c); p = c; c = n; }
        kind = Fof(A, A.exc[1].t + A.lat) < 0.02 * mx ? "isolees" : pk.length >= 2 ? "incomplete" : "complete"; } }
    ST.doubles[A.dt] = { dt: A.dt, kind, full: A.full, F: r2(mx), id: A.id, ans: null };
  } else if (A.mode === "train") {
    let kind = "none";
    if (mx > 0.005) { const [hi, lo] = sm(TRAIN0 + TRAINL * 0.65, TRAIN0 + TRAINL - 0.002, 1500); kind = lo < 0.05 * hi ? "isolees" : (hi - lo) / hi < 0.025 ? "parfait" : "imparfait"; }
    ST.trains[A.f] = { f: A.f, kind, full: A.full, F: r2(mx), id: A.id, ans: null };
    if (A.full && kind !== "parfait" && kind !== "none") ST.flags.lowFtry = true;
  } else {
    const pk = (e) => A.A0 * e.a; const F1 = A.exc.length ? r2(pk(A.exc[0])) : 0, Fn = A.exc.length ? r2(pk(A.exc[A.exc.length - 1])) : 0;
    ST.fat = { F1, Fn, full: A.full, ok: F1 > 0.005, id: A.id, ans: null, trn: trR(ST.R), tr1: A.exc.length ? A.exc[0].tr : 0 };
    ST.ans.e = null; ST.miss.e = ST.miss.e || 0;
  }
  if (!A.full && A.A0 > 0) { ST.flags.short = true; log("warn", "Durée d'acquisition trop courte (" + fW(A.win) + ") : la fin du phénomène sort de l'écran.", "baseT"); }
  log("info", "Acquisition enregistrée : le myogramme reste affiché.", A.mode === "unique" ? "secousse" : A.mode === "double" ? "double" : A.mode === "train" ? "train" : "fatigue");
  renderTable();
}
/* ------------------------------------------------------------ lecture des instants (curseurs du logiciel) */
function doCursor(m) {
  const A = ST.acq; if (!A) return toast("Fais d'abord une acquisition : bouton EXCITER du stimulateur.", "bad");
  if (!A.done) return toast("Attends la fin de l'acquisition.", "bad");
  if (A.mode !== "unique") { log("warn", "Curseur refusé : ce tracé n'est pas une secousse isolée.", "notSingle"); return toast("Les phases se lisent sur une secousse isolée (mode excitation unique).", "bad"); }
  if (!A.A0) return toast("Pas de secousse sur ce tracé : le muscle n'a pas répondu.", "bad");
  look("scr");
  const tr = A.exc[0].tr, tt = { t1: TS + A.lat, t2: TS + A.lat + A.tc, t3: TS + A.lat + A.tc + tr }[m], res = A.win / 250;
  if (tt > A.win) return toast("Cet instant sort de l'écran : augmente la durée d'acquisition.", "bad");
  const ts = Math.round(tt / res) * res, v = r2(ts * 1000);
  for (const k of ["t1", "t2", "t3"]) if (ST.read[k] && ST.read[k].id !== A.id) { delete ST.read[k]; }
  ST.read[m] = { v, id: A.id, win: A.win, I: A.I, frac: A.frac, wetOK: A.wetOK, R0: A.R0, F: m === "t2" ? r2(Fof(A, ts)) : null, true: tt * 1000 };
  ["a", "b", "c", "d"].forEach((k) => { if (k === "d" && m !== "t2") return; ST.ans[k] = null; });
  log("info", "Curseur " + { t1: "début de la contraction", t2: "sommet de la secousse", t3: "fin du relâchement" }[m] + " : " + { t1: "t₁", t2: "t₂", t3: "t₃" }[m] + " = " + fmt(v, 2) + " ms" + (m === "t2" ? " · F = " + fN(ST.read.t2.F) : "") + " (inscrit dans le tableau).", A.win > 0.2 ? "baseT" : "cursor");
  if (A.win > 0.2) ST.flags.coarse = true;
  ST.cursM = m; showTable(); renderTable();
}
