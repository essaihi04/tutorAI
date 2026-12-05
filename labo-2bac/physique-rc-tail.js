/* ============================================================ Physique · 2ᵉ Bac PC BIOF · Dipôle RC : charge d'un condensateur
   TP officiel du cadre de référence (annexe 2) « Charge d'un condensateur », chapitre Dipôle RC (cours phys_ch6_dipole_RC).
   Montage : générateur de tension continue E, interrupteur K à deux positions (1 : charge, 2 : décharge), conducteur ohmique R
   (boîte de résistances à décades), condensateur C (électrochimique, polarisé) ; la voie Y1 d'un oscilloscope numérique à
   mémoire visualise u_C(t) aux bornes du condensateur, masse de l'oscilloscope au point commun B (borne − du générateur).
   Formules (cadre de référence 2BAC PC, capacités RC5 à RC8, écrites comme dans le cadre) :
     RC·du_C/dt + u_C = E ; u_C(t) = E(1 − e^(−t/τ)) ; τ = R·C ; u_C(τ) = 0,63·E (charge), 0,37·E (décharge) ;
     tangente à l'origine : elle coupe l'asymptote u_C = E à t = τ ; régime permanent pratiquement atteint après ≈ 5τ.
   Constantes et tolérances (catalogues de matériel de lycée) : boîte de résistances à décades ± 1 % ; condensateurs
   électrochimiques 63 V, tolérance ± 20 % (la valeur réelle est tirée ici dans ± 8 % et reste cachée : τ mesuré ≠ R·C) ;
   oscilloscope : écran de 10 × 8 divisions, déclenchement au basculement de K (repère à 1 division du bord gauche),
   masse à 1 division du bas, curseurs lus au 1/25 de division ; données mémorisées écrêtées à la sensibilité de l'acquisition.
   Aléa pédagogique : chaque condensateur de la boîte garde une charge résiduelle (1,5 à 3,5 V) d'une utilisation précédente.
   Simplification signalée : le balayage est ralenti (9 divisions en ≈ 3 s) pour que la courbe se trace sous les yeux ;
   le temps du circuit (ms) est celui affiché par la base de temps. Condensateur électrochimique à l'envers : il se détériore
   et chauffe ; modèle simplifié : la courbe plafonne vers 0,7·E (signalé dans les explications). */
const RS = [1000, 2200, 4700, 10000]; // Ω, boîte de résistances
const CAPS = [{ n: "C1", c: 1e-6, t: "1 µF", r: 0.0068, h: 0.017 }, { n: "C22", c: 2.2e-6, t: "2,2 µF", r: 0.0074, h: 0.019 }, { n: "C47", c: 4.7e-6, t: "4,7 µF", r: 0.008, h: 0.021 }];
const ES = [4, 6, 8, 12]; // V
const VDIV = [0.5, 1, 2, 5]; // V/div
const TDIV = [0.0005, 0.001, 0.002, 0.005, 0.01, 0.02, 0.05]; // s/div
const NDX = 10, NDY = 8, TRIG = 1, GND = 1, SWEEP = 3; // écran ; déclenchement à 1 division ; masse à 1 division du bas ; balayage ralenti (s)
const GEN = { x: -0.6, z: -0.16 }, RB = { x: -0.3, z: -0.17 }, BD = { x: 0.02, z: 0.0 }, BT = 0.014, OSC = { x: 0.47, z: -0.17 }, TRAY = { x: -0.3, z: 0.13 };
const bp = (lx, lz, y = BT) => [BD.x + lx, y, BD.z + lz]; // point sur la plaque de montage (repère de la paillasse)
const SOCK = bp(0.09, 0.005), PA = bp(0.09, -0.045), PB = bp(0.09, 0.055);
const RT = [[RB.x + 0.045, 0.07, RB.z + 0.04], [RB.x + 0.08, 0.07, RB.z + 0.04]]; // bornes de la boîte de résistances
const SW = 0.17, SH = 0.139, CVW = 880, CVH = 720, GX = 40, GY = 16, DV = 80; // écran de l'oscilloscope (m) et sa texture (px)
const capOf = (n) => CAPS.find((c) => c.n === n);
const fR = (R) => (R >= 1000 ? ((R / 1000) % 1 ? fmt(R / 1000, 1) : String(R / 1000)) + " kΩ" : R + " Ω");
const fVd = (v) => (v < 1 ? "0,5" : String(v)) + " V/div";
const fTd = (t) => (t < 0.001 ? fmt(t * 1000, 1) : String(Math.round(t * 1000))) + " ms/div";
const r2 = (x) => Math.round(x * 100) / 100;
const numIn = (txt) => { const v = String(txt).replace(/\s/g, "").replace(",", "."); return /^[-+]?\d*\.?\d+$/.test(v) ? parseFloat(v) : NaN; };
const setCol = (mat, c) => { mat.color.copy(c instanceof THREE.Color ? c : new THREE.Color(c)).convertSRGBToLinear(); };

function post(parent, x, y, z, col, flat = true) { // borne de connexion (douille 4 mm)
  const p = new THREE.Group(); p.position.set(x, y, z); parent.add(p); if (!flat) p.rotation.x = Math.PI / 2;
  cyl(0.0058, 0.0062, 0.006, std(col, 0.4), p, 0, 0.003, 0, 20); cyl(0.0045, 0.0045, 0.006, std(col, 0.35), p, 0, 0.009, 0, 20);
  cyl(0.0019, 0.0019, 0.0125, M.chrome || std(0xdddddd, 0.2, 1), p, 0, 0.007, 0, 10); return p;
}
function tubeAlong(m, pts, r) { if (m.geometry) m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 8, false); }
function capTex(t) {
  return canvasTex(512, 256, (x, w, h) => {
    x.fillStyle = "#1f4f9e"; x.fillRect(0, 0, w, h); x.fillStyle = "#e9eef5"; x.fillRect(w * 0.02, 0, w * 0.12, h);
    x.fillStyle = "#1f4f9e"; x.font = "bold 52px Arial"; x.textAlign = "center"; for (let k = 0; k < 3; k++) x.fillText("−", w * 0.08, 62 + k * 70);
    x.save(); x.translate(w * 0.82, h / 2); x.fillStyle = "#fff"; x.font = "bold 64px Arial"; x.fillText(t, 0, -8); x.font = "bold 38px Arial"; x.fillText("63 V", 0, 48); x.restore();
    x.save(); x.translate(w * 0.34, h / 2); x.fillStyle = "#fff"; x.font = "bold 50px Arial"; x.fillText(t, 0, 0); x.restore();
  });
}
function capMesh(C) { // condensateur électrochimique radial : bande blanche « − » du côté +z quand rotation.y = 0
  const k = new THREE.Group(); g0.add(k);
  for (const s of [-1, 1]) cyl(0.0006, 0.0006, 0.008, M.chrome || std(0xdddddd, 0.2, 1), k, 0, 0.004, s * 0.0025, 8);
  const body = cyl(C.r, C.r, C.h, std(0xffffff, 0.45, 0, { map: capTex(C.t) }), k, 0, 0.007 + C.h / 2, 0, 40); body.rotation.y = 0;
  cyl(C.r * 0.97, C.r * 0.97, 0.0008, std(0xc9ced4, 0.25, 0.9), k, 0, 0.007 + C.h + 0.0004, 0, 32);
  box(C.r * 1.2, 0.0004, 0.0008, std(0x8a9099, 0.4, 0.6), k, 0, 0.0079 + C.h, 0); box(0.0008, 0.0004, C.r * 1.2, std(0x8a9099, 0.4, 0.6), k, 0, 0.0079 + C.h, 0);
  const hit = cyl(C.r * 1.9, C.r * 1.9, C.h + 0.02, new THREE.MeshBasicMaterial({ visible: false }), k, 0, 0.012, 0, 12); hit.castShadow = false;
  return k;
}
const pr = (w, h, par, x, y, z, lines, ...r) => print(w, h, par, x, y, z, lines.map((l) => Object.assign({}, l, { s: Math.min(l.s || 0.42, (0.92 * w) / (0.6 * Math.max(1, l.t.length) * h)) })), ...r); // texte ramené à la largeur de la plaque
function keyF(parent, w, h, x, y, z, label, mat) { const k = rbox(w, h, 0.006, 0.0015, mat, parent, x, y, z); pr(w * 0.9, h * 0.6, k, 0, 0, 0.0032, [{ t: label, b: true, s: 0.95, c: "#f1f1ee" }]); return k; }
let g0 = null; // groupe de la paillasse (pour les objets mobiles)

function buildBench(g) {
  g0 = g; M.rubber = std(0x15171a, 0.9); M.keyGrey = std(0x4b525b, 0.5); M.lcdBezel = std(0x111317, 0.35); if (!M.chrome) M.chrome = std(0xe4e7ea, 0.18, 1);
  // --- générateur de tension continue (E réglable, afficheur rouge)
  const G = new THREE.Group(); G.position.set(GEN.x, 0, GEN.z); g.add(G); X.gen = G;
  rbox(0.22, 0.12, 0.17, 0.01, std(0xd4d8dd, 0.45), G, 0, 0.066, 0); feet(G, 0.18, 0.13);
  rbox(0.21, 0.11, 0.004, 0.003, std(0x2c5f9e, 0.5), G, 0, 0.066, 0.086);
  rbox(0.088, 0.036, 0.004, 0.003, M.lcdBezel, G, -0.045, 0.09, 0.088); X.genLcd = lcd(0.08, 0.028, G, -0.045, 0.09, 0.0905, "#ff5a3c", "#1a0806"); X.genLcd.set("", "");
  pr(0.09, 0.012, G, -0.045, 0.117, 0.0885, [{ t: "TENSION E (V)", b: true, s: 0.7, c: "#e8eef6" }]);
  X.kE = knobDial(G, 0.06, 0.09, 0.089, 0.016, M.black); pr(0.06, 0.012, G, 0.06, 0.117, 0.0885, [{ t: "RÉGLAGE E", b: true, s: 0.7, c: "#e8eef6" }]);
  keyF(G, 0.042, 0.016, -0.065, 0.04, 0.089, "MARCHE", std(0x2a8a4a, 0.45)); X.genLed = sph(0.003, std(0x331111, 0.4, 0, { emissive: 0x000000 }), G, -0.03, 0.04, 0.089);
  post(G, 0.03, 0.035, 0.088, 0xd8262b, false); post(G, 0.075, 0.035, 0.088, 0x1a1a1c, false);
  pr(0.014, 0.014, G, 0.03, 0.058, 0.0885, [{ t: "+", b: true, s: 0.9, c: "#ffffff" }]); pr(0.014, 0.014, G, 0.075, 0.058, 0.0885, [{ t: "−", b: true, s: 0.9, c: "#ffffff" }]);
  pr(0.2, 0.012, G, 0, 0.008, 0.0885, [{ t: "GÉNÉRATEUR DE TENSION CONTINUE 0 – 15 V", b: true, s: 0.62, c: "#e8eef6" }]);
  tool("gen", G, [0, 0.16, 0]);
  // --- boîte de résistances à décades (conducteur ohmique R)
  const B = new THREE.Group(); B.position.set(RB.x, 0, RB.z); g.add(B); X.rbox = B;
  rbox(0.2, 0.07, 0.12, 0.006, std(0x3a3f46, 0.5), B, 0, 0.035, 0); feet(B, 0.16, 0.09);
  const P = new THREE.Group(); P.position.set(0, 0.0712, 0); P.rotation.x = -Math.PI / 2; B.add(P);
  box(0.19, 0.11, 0.0012, std(0x1d2126, 0.45), P, 0, 0, 0);
  X.kR = [1000, 100, 10, 1].map((d, k) => { const x = -0.066 + k * 0.044; pr(0.04, 0.01, P, x, 0.04, 0.0008, [{ t: "× " + d + " Ω", b: true, s: 0.75, c: "#e8e2c8" }]); return knobDial(P, x, 0.012, 0.0006, 0.013, std(0x1a1a1c, 0.5)); });
  rbox(0.08, 0.02, 0.002, 0.002, std(0xe9e4cf, 0.6), P, -0.035, -0.03, 0.001); X.rLcd = lcd(0.076, 0.017, P, -0.035, -0.03, 0.0022, "#1b1f24", "#e9e4cf");
  pr(0.17, 0.03, B, 0, 0.036, 0.0605, [{ t: "BOÎTE DE RÉSISTANCES À DÉCADES", b: true, s: 0.4, c: "#e8e2c8" }, { t: "conducteur ohmique R · ± 1 %", s: 0.34, c: "#b9b39c" }]);
  RT.forEach((p, k) => post(g, p[0], p[1], p[2], k ? 0x1a1a1c : 0xd8262b));
  tool("rbox", B, [0, 0.11, 0]);
  // --- plaque de montage : schéma imprimé, bornes, interrupteur K, support du condensateur
  const Bd = new THREE.Group(); Bd.position.set(BD.x, 0, BD.z); g.add(Bd); X.board = Bd;
  rbox(0.3, BT, 0.2, 0.004, std(0xf3f2ec, 0.6), Bd, 0, BT / 2, 0);
  const sch = mesh(new THREE.PlaneGeometry(0.296, 0.196), std(0xffffff, 0.7, 0, { map: canvasTex(1184, 784, drawSchematic) }), Bd, 0, BT + 0.0006, 0); sch.rotation.x = -Math.PI / 2; sch.castShadow = false;
  [[-0.125, -0.06, 0xd8262b], [-0.125, 0.065, 0x1a1a1c], [-0.02, -0.075, 0x8a9099], [0.05, -0.075, 0x8a9099], [0.09, -0.045, 0xd8262b], [0.09, 0.055, 0x1a1a1c]].forEach((q) => post(Bd, q[0], BT, q[1], q[2]));
  rbox(0.022, 0.006, 0.03, 0.002, std(0x1b1d20, 0.5), Bd, 0.09, BT + 0.003, 0.005);
  const K = new THREE.Group(); K.position.set(-0.06, BT, 0.01); Bd.add(K);
  rbox(0.05, 0.014, 0.03, 0.003, std(0x1b1d20, 0.5), K, 0, 0.007, 0); for (const sx of [-1, 0, 1]) cyl(0.0022, 0.0022, 0.003, M.chrome, K, sx * 0.018, 0.0155, -0.009, 10);
  const lev = new THREE.Group(); lev.position.set(0, 0.014, 0.004); K.add(lev); X.lever = lev;
  cyl(0.0055, 0.0055, 0.006, M.chrome, lev, 0, 0.002, 0, 16).rotation.z = Math.PI / 2; rod([0, 0, 0], [0, 0.03, 0], 0.0018, M.chrome, lev); sph(0.0048, std(0xd8262b, 0.4), lev, 0, 0.032, 0);
  box(0.07, 0.05, 0.045, new THREE.MeshBasicMaterial({ visible: false }), K, 0, 0.025, 0).castShadow = false;
  tool("board", Bd, [0, 0.07, 0]); tool("K", K, [0, 0.06, 0]);
  // fils de connexion (courbés) : générateur → plaque, plaque → boîte de résistances
  const wr = std(0xd8262b, 0.5), wb = std(0x1a1a1c, 0.5), wy = std(0xe0b020, 0.5);
  wire([GEN.x + 0.03, 0.035, GEN.z + 0.1], [BD.x - 0.125, BT + 0.012, BD.z - 0.06], wr, g, 0.02, 0.0022);
  wire([GEN.x + 0.075, 0.035, GEN.z + 0.1], [BD.x - 0.125, BT + 0.012, BD.z + 0.065], wb, g, 0.02, 0.0022);
  wire([BD.x - 0.02, BT + 0.012, BD.z - 0.075], RT[0].map((v, i) => (i === 1 ? v + 0.012 : v)), wy, g, -0.03, 0.0022);
  wire([BD.x + 0.05, BT + 0.012, BD.z - 0.075], RT[1].map((v, i) => (i === 1 ? v + 0.012 : v)), wy, g, -0.05, 0.0022);
  // --- boîte de condensateurs (trois valeurs)
  const T = new THREE.Group(); T.position.set(TRAY.x, 0, TRAY.z); g.add(T);
  rbox(0.17, 0.012, 0.075, 0.004, std(0xe9e4d6, 0.6), T, 0, 0.006, 0);
  pr(0.16, 0.017, T, 0, 0.0122, 0.0275, [{ t: "CONDENSATEURS ÉLECTROCHIMIQUES", b: true, s: 0.42, c: "#1d2836" }, { t: "polarisés : bande blanche = borne −", s: 0.36, c: "#8a2a1a" }]).rotation.x = -Math.PI / 2;
  X.caps = {}; CAPS.forEach((C, k) => { const m = capMesh(C); m.position.set(TRAY.x - 0.05 + k * 0.05, 0.006, TRAY.z - 0.008); X.caps[C.n] = m; tool(C.n, m, [0, 0.05, 0]); m.userData.home = m.position.clone();
    pr(0.04, 0.011, T, -0.05 + k * 0.05, 0.0122, 0.0105, [{ t: C.t, b: true, s: 0.9, c: "#1d2836" }]).rotation.x = -Math.PI / 2; });
  // --- oscilloscope numérique à mémoire
  const O = new THREE.Group(); O.position.set(OSC.x, 0, OSC.z); g.add(O); X.osc = O;
  rbox(0.34, 0.18, 0.26, 0.012, std(0xd9dde2, 0.45), O, 0, 0.098, 0); feet(O, 0.28, 0.2);
  rbox(0.33, 0.17, 0.006, 0.004, std(0x262b31, 0.5), O, 0, 0.098, 0.13);
  rbox(0.186, 0.152, 0.006, 0.004, M.lcdBezel, O, -0.06, 0.104, 0.1335);
  const cv = document.createElement("canvas"); cv.width = CVW; cv.height = CVH; const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8;
  const scr = mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), O, -0.06, 0.104, 0.1368); scr.castShadow = false; scr.receiveShadow = false;
  X.lcdC = scr; X.scr = { cv, ctx: cv.getContext("2d"), tex, key: "" };
  pr(0.17, 0.011, O, -0.06, 0.019, 0.1334, [{ t: "OSCILLOSCOPE NUMÉRIQUE À MÉMOIRE · 2 VOIES", b: true, s: 0.72, c: "#cfd6de" }]);
  pr(0.05, 0.011, O, 0.078, 0.166, 0.1334, [{ t: "CH1 VOLTS/DIV", b: true, s: 0.66, c: "#ffd23f" }]); X.kV = knobDial(O, 0.078, 0.138, 0.134, 0.015, std(0xc9a020, 0.4));
  pr(0.05, 0.011, O, 0.138, 0.166, 0.1334, [{ t: "TIME/DIV", b: true, s: 0.66, c: "#e8eef6" }]); X.kT = knobDial(O, 0.138, 0.138, 0.134, 0.015, M.black);
  X.oVd = pr(0.05, 0.01, O, 0.078, 0.112, 0.1334, [{ t: "", s: 0.8 }]); X.oTd = pr(0.05, 0.01, O, 0.138, 0.112, 0.1334, [{ t: "", s: 0.8 }]);
  keyF(O, 0.034, 0.013, 0.138, 0.078, 0.134, "CURSEURS", M.keyGrey); keyF(O, 0.034, 0.013, 0.138, 0.058, 0.134, "RUN/STOP", std(0x2a8a4a, 0.45));
  const bnc = cyl(0.0065, 0.0065, 0.012, M.chrome, O, 0.078, 0.062, 0.139, 20); bnc.rotation.x = Math.PI / 2; cyl(0.0035, 0.0035, 0.004, std(0x111111, 0.5), O, 0.078, 0.062, 0.146, 12).rotation.x = Math.PI / 2;
  pr(0.03, 0.01, O, 0.078, 0.08, 0.1334, [{ t: "CH1 · Y1", b: true, s: 0.75, c: "#ffd23f" }]); pr(0.03, 0.01, O, 0.078, 0.044, 0.1334, [{ t: "masse ⏚", b: true, s: 0.75, c: "#cfd6de" }]);
  tool("osc", O, [0, 0.22, 0]); tool("scr", scr, [0, 0.085, 0]); tool("vdiv", X.kV, [0, 0, 0.02]); tool("tdiv", X.kT, [0, 0, 0.02]);
  // --- câble de la voie Y1 : BNC → pince rouge (Y1) et pince noire (masse)
  const clip = (col) => { const c = new THREE.Group(); g.add(c); box(0.0034, 0.013, 0.0065, M.chrome, c, 0, 0.0065, 0); cyl(0.0048, 0.0042, 0.03, std(col, 0.5), c, 0, 0.028, 0, 16); cyl(0.003, 0.0048, 0.008, std(col, 0.5), c, 0, 0.047, 0, 12);
    box(0.02, 0.06, 0.02, new THREE.MeshBasicMaterial({ visible: false }), c, 0, 0.028, 0).castShadow = false; return c; };
  X.clipR = clip(0xd8262b); X.clipB = clip(0x1a1a1c); X.clipHome = [[0.27, 0.0048, 0.11], [0.32, 0.0048, 0.12]];
  X.cab = [std(0x16181b, 0.6), std(0xd8262b, 0.5), std(0x1a1a1c, 0.5)].map((m) => { const c = mesh(new THREE.BufferGeometry(), m, g); c.castShadow = false; c.userData.tool = "probe"; return c; });
  tool("probe", X.clipR, [0, 0.07, 0]); X.clipB.traverse((o) => (o.userData.tool = "probe"));
  // --- cahier de TP
  const cah = rbox(0.21, 0.008, 0.27, 0.002, std(0x2c5f9e, 0.6), g, 0.62, 0.004, 0.17); cah.rotation.y = -0.08;
  pr(0.19, 0.25, cah, 0, 0.0045, 0, [{ t: "TP · Charge d'un condensateur", b: true, s: 0.045, y: 0.07 }, { t: "dipôle RC · échelon de tension E", s: 0.034, y: 0.14 }, { t: "RC·du_C/dt + u_C = E", b: true, s: 0.038, y: 0.24 }, { t: "u_C(t) = E(1 − e^(−t/τ))", b: true, s: 0.038, y: 0.32 }, { t: "τ = R·C (en s : R en Ω, C en F)", s: 0.034, y: 0.41 }, { t: "u_C(τ) = 0,63·E", s: 0.034, y: 0.49 }, { t: "tangente à l'origine → t = τ sur u_C = E", s: 0.032, y: 0.57 }, { t: "régime permanent après ≈ 5τ", s: 0.032, y: 0.65 }, { t: "1 µF = 10⁻⁶ F · 1 kΩ = 10³ Ω", s: 0.032, y: 0.74 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  glassEdges(g);
}
function drawSchematic(x, w, h) {
  const P = (lx, lz) => [((lx + 0.148) / 0.296) * w, ((lz + 0.098) / 0.196) * h];
  x.fillStyle = "#f3f2ec"; x.fillRect(0, 0, w, h); x.strokeStyle = "#c9c5b8"; x.lineWidth = 2; for (let i = 0; i < w; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j < h; j += 40) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
  const path = (pts, col = "#2b3a4a") => { x.strokeStyle = col; x.lineWidth = 10; x.lineJoin = "round"; x.beginPath(); pts.forEach((p, i) => { const q = P(p[0], p[1]); if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.stroke(); };
  path([[-0.125, -0.06], [-0.1, -0.06], [-0.1, 0.001], [-0.078, 0.001]], "#c0392b"); // E+ → K1
  path([[-0.06, -0.006], [-0.06, -0.075], [-0.02, -0.075]]); // commun de K → vers R
  path([[-0.042, 0.001], [-0.03, 0.001], [-0.03, 0.065]]); // K2 → masse
  path([[0.05, -0.075], [0.09, -0.075], [0.09, -0.01]], "#c0392b"); // R → A → borne + du condensateur
  path([[-0.125, 0.065], [0.09, 0.065], [0.09, 0.02]], "#1d2836"); // masse commune → B → borne −
  const T = (t, lx, lz, s = 34, c = "#1d2836") => { const q = P(lx, lz); x.fillStyle = c; x.font = `bold ${s}px Arial`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, q[0], q[1]); };
  T("E (+)", -0.125, -0.038, 32, "#c0392b"); T("masse (−)", -0.118, 0.088, 30); T("K", -0.06, 0.045, 44); T("1", -0.084, 0.03, 40, "#c0392b"); T("2", -0.036, 0.03, 40);
  T("vers R", -0.02, -0.056, 30); T("R", 0.015, -0.088, 36, "#7a5a10"); T("A", 0.112, -0.045, 40, "#c0392b"); T("B", 0.112, 0.055, 40); T("C", 0.124, 0.005, 40, "#1f4f9e"); T("+", 0.106, -0.014, 40, "#c0392b"); T("−", 0.106, 0.024, 46);
  x.fillStyle = "#6b7280"; x.font = "26px Arial"; x.textAlign = "left"; x.fillText("1 : charge · 2 : décharge", P(-0.145, 0.0)[0], P(0, -0.04)[1]);
}

/* ------------------------------------------------------------ état physique */
const ST = {};
const capIn = () => (ST.capIn ? capOf(ST.capIn) : null);
const realR = () => ST.Rv * ST.dR, realC = () => (ST.capIn ? capOf(ST.capIn).c * ST.dC[ST.capIn] : 0);
const tauR = () => realR() * realC(); // constante de temps réelle (s)
const tauN = () => (ST.capIn ? ST.Rv * capOf(ST.capIn).c : 0); // R·C nominal (s)
const Ea = () => (ST.gen.on ? ST.gen.E : 0);
const segAt = (t) => { const S = ST.segs; for (let i = S.length - 1; i >= 0; i--) if (S[i].ts <= t) return S[i]; return S[0]; };
const uOf = (s, t) => (s.tau === Infinity ? s.us : s.tau <= 0 ? s.uf : s.uf + (s.us - s.uf) * Math.exp(-(t - s.ts) / s.tau));
const uNow = () => uOf(ST.segs[ST.segs.length - 1], ST.tc);
function vProbe(t, probe) { const s = segAt(t), u = uOf(s, t); if (probe === "C") return u; if (probe === "R") return s.K === 1 ? s.Ea - u : s.K === 2 ? -u : 0; return 0; }
function newSeg(u0) { // nouvel état du circuit (K, E, R, C changés) : u_C est continue
  const u = u0 != null ? u0 : uNow(), E = Ea(), cap = ST.capIn, tau = cap ? Math.max(tauR(), 2e-6) : 0;
  let uf = u, ta = Infinity;
  if (!cap) { uf = ST.K === 1 ? E : 0; ta = 0; }
  else if (ST.K === 1) { uf = ST.capRev ? 0.7 * E : E; ta = ST.capRev ? 0.6 * tau : tau; }
  else if (ST.K === 2) { uf = 0; ta = tau; }
  ST.segs.push({ ts: ST.tc, us: cap ? u : uf, uf, tau: ta, K: ST.K, Ea: E }); if (ST.segs.length > 60) ST.segs.splice(0, ST.segs.length - 60);
}
function resetState() { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; }
  Object.assign(ST, { q: [], busy: false, ev: [], flags: {}, attempts: (ST.attempts || 0) + 1, demo: false, cur: null, guide: ST.guide == null ? true : ST.guide, clk: 0,
    gen: { on: false, E: 6 }, Rv: 0, capIn: null, capRev: false, capU: {}, K: 0, probe: null, vi: 0, ti: 0, touchV: false, touchT: false,
    tc: 0, segs: [], acq: null, acqN: 0, curs: null, read: null, readD: null, chargeN: 0,
    ans: { a: null, b: null, c: null, d: null }, miss: { a: 0, b: 0, c: 0, d: 0 }, unitErr: 0, tblShown: false, camNext: null,
    dR: 1 + (Math.random() - 0.5) * 0.02, dC: {} });
  CAPS.forEach((C) => { ST.dC[C.n] = 1 + (Math.random() - 0.5) * 0.16; ST.capU[C.n] = 1.5 + Math.random() * 2; });
  ST.segs.push({ ts: 0, us: 0, uf: 0, tau: 0, K: 0, Ea: 0 });
  if (!X.gen) return;
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); }
  X.lever.rotation.set(0, 0, 0); X.clipB.position.set(...X.clipHome[1]); X.clipB.rotation.set(0, 0, Math.PI / 2); X.clipR.position.set(...X.clipHome[0]); X.clipR.rotation.set(0, 0, Math.PI / 2); X.cabKey = "";
  if (L.ctl) L.ctl.enabled = true; X.scr.key = "";
  $("#events").innerHTML = ""; renderTable();
}

/* ------------------------------------------------------------ explications */
const WHY = {
  circuit: `<p>Le <b>dipôle RC</b> : un conducteur ohmique R en série avec un condensateur C. L'interrupteur K à deux positions relie le dipôle au générateur (position 1 : <b>charge</b>, échelon de tension montant) ou le court-circuite (position 2 : <b>décharge</b>). L'oscilloscope visualise u_C(t) aux bornes du condensateur.</p><p class="eq">RC·du_C/dt + u_C = E</p>`,
  gen: `<p>Le <b>générateur de tension continue</b> impose la tension E entre ses bornes. En position 1, le dipôle RC reçoit un <b>échelon de tension</b> de 0 à E. On règle E avant de charger (par exemple 6 V) ; la borne − est reliée à la masse commune du montage.</p>`,
  rbox: `<p>La <b>boîte de résistances à décades</b> joue le rôle du conducteur ohmique : on affiche R (1 kΩ, 2,2 kΩ, 4,7 kΩ ou 10 kΩ). Avec R = 0, le condensateur se charge presque instantanément sous un courant très intense : on ne peut rien mesurer.</p>`,
  cap: `<p>Le <b>condensateur électrochimique</b> est <b>polarisé</b> : sa borne − (bande blanche) doit être reliée au point de plus bas potentiel, ici la masse B ; sa borne + au point A. Sa capacité est écrite sur le boîtier (1 µF = 10⁻⁶ F) ; la valeur réelle peut s'écarter de ± 20 %.</p>`,
  polar: `<p><b>Condensateur électrochimique branché à l'envers</b> : il se détériore et chauffe (danger : il peut gonfler et éclater). La courbe de charge est déformée et n'atteint pas E (modèle simplifié ici). On ouvre le circuit et on le retourne : borne − côté masse.</p>`,
  probe: `<p>La <b>voie Y1</b> se branche aux bornes du condensateur : pince rouge (signal) en A, pince noire (masse de l'oscilloscope) en B, le <b>point commun</b> relié à la borne − du générateur. L'écran montre alors u_C(t).</p>`,
  probeR: `<p>Voie Y1 aux bornes du conducteur ohmique : l'écran montre <b>u_R(t) = E·e^(−t/τ)</b>, qui <b>décroît</b> pendant la charge, et non u_C(t) ; de plus la masse de l'oscilloscope n'est plus au point commun du montage. Pour la charge, on visualise u_C : pinces en A et B.</p>`,
  vdiv: `<p><b>Sensibilité verticale</b> (V/div) : la masse est à 1 division du bas, il reste 7 divisions au-dessus. On choisit la plus petite sensibilité pour laquelle E tient dans l'écran : la courbe est grande et se lit bien. Trop petite : la trace sort de l'écran (écrêtée). Trop grande : E n'occupe qu'une ou deux divisions, lecture imprécise.</p>`,
  tdiv: `<p><b>Base de temps</b> (ms/div) : on estime τ = R·C ; la charge est pratiquement finie après <b>≈ 5τ</b>. Ces 5τ doivent tenir dans les 9 divisions qui suivent le déclenchement, sans que τ fasse moins d'une demi-division. Base trop rapide : courbe incomplète, régime permanent invisible. Trop lente (τ plus petit qu'une demi-division) : la montée est tassée contre le bord, τ se lit mal.</p>`,
  discharge: `<p>Avant de charger, on <b>décharge</b> le condensateur : K en position 2, il se vide dans R jusqu'à u_C = 0 (la trace revient à la masse). Un condensateur sorti de sa boîte garde souvent une charge d'une utilisation précédente. Sinon la courbe ne part pas de zéro et la condition initiale u_C(0) = 0 est fausse.</p>`,
  noDis: `<p><b>Condensateur non déchargé au départ</b> : u_C(0) ≠ 0, la courbe ne part pas de la masse. Le niveau 0,63·E est atteint trop tôt : τ lu est trop petit. Il faut d'abord basculer K en position 2 et attendre que la trace revienne à zéro.</p>`,
  charge: `<p>K en position 1 : le condensateur se <b>charge</b> à travers R. L'oscilloscope numérique déclenche au basculement et mémorise la courbe (balayage ralenti ici pour la voir se tracer). u_C est <b>continue</b> : elle part de 0 et tend vers E (régime permanent : i = 0, u_C = E).</p><p class="eq">u_C(t) = E(1 − e^(−t/τ))</p>`,
  read063: `<p>À t = τ : u_C(τ) = E(1 − e^(−1)) ≈ <b>0,63·E</b>. On place le curseur horizontal au niveau 0,63·E, puis le curseur vertical à l'intersection avec la courbe : l'écart de temps depuis le déclenchement est τ.</p><p class="eq">u_C(τ) = 0,63·E</p>`,
  tangent: `<p><b>Méthode de la tangente à l'origine</b> : la tangente à la courbe u_C(t) en t = 0 coupe l'asymptote horizontale u_C = E à l'instant t = τ.</p>`,
  half: `<p>Le niveau <b>E/2</b> n'est pas atteint à t = τ mais à t = τ·ln 2 ≈ 0,69·τ : τ lu est trop petit d'environ 30 %. C'est 0,63·E en charge (et 0,37·E en décharge).</p>`,
  tauCalc: `<p>On calcule la constante de temps avec les valeurs choisies, <b>R en ohm et C en farad</b> (4,7 µF = 4,7 × 10⁻⁶ F) : τ est alors en seconde, que l'on convertit en milliseconde (× 1000).</p><p class="eq">τ = R·C</p><p>Exemple : 1000 Ω × 4,7 × 10⁻⁶ F = 4,7 × 10⁻³ s = 4,70 ms.</p>`,
  unitC: `<p>Calcul refusé : la capacité doit être convertie en farad. 1 µF = 10⁻⁶ F ; sinon on trouve un résultat un million de fois trop grand.</p>`,
  ecart: `<p>On compare τ lu sur l'écran à τ calculé par l'<b>écart relatif</b> :</p><p class="eq">écart (%) = |τ_lu − τ_calc| ÷ τ_calc × 100</p><p>Les composants ont une tolérance (± 20 % pour un condensateur électrochimique) : un écart de quelques pour cent est normal.</p>`,
  conclusion: `<p>Si l'écart relatif est faible (moins de 10 %), la mesure confirme que la constante de temps du dipôle RC est <b>τ = R·C</b>. Plus R ou C est grand, plus la charge est lente.</p>`,
  dech: `<p><b>Option : la décharge</b>. K en position 2 : u_C(t) = E·e^(−t/τ) décroît de E vers 0 ; à t = τ elle vaut 0,37·E. On retrouve la même constante de temps.</p><p class="eq">u_C(t) = E·e^(−t/τ)</p>`,
  genOff: `<p>Générateur éteint : en position 1 le dipôle ne reçoit aucun échelon de tension, le condensateur ne se charge pas (ou se décharge à travers le générateur).</p>`,
  noCap: `<p>Aucun condensateur dans le support : il n'y a pas de dipôle RC, rien à charger.</p>`,
  R0: `<p>R = 0 Ω : le condensateur se charge en un temps quasi nul sous un courant très intense (risque pour le générateur et le condensateur) ; τ ne se mesure pas. On affiche une résistance de l'ordre du kilo-ohm.</p>`,
  open: `<p>On modifie le montage <b>circuit ouvert</b> : K au milieu, aucune position.</p>`,
  bilan: `<p>La constante de temps <b>τ = R·C</b> caractérise la durée de la charge : à t = τ, u_C = 0,63·E ; à t ≈ 5τ, la charge est pratiquement terminée (régime permanent). Elle se détermine graphiquement par le niveau 0,63·E ou par la tangente à l'origine.</p>`,
};
const TOOL_HELP = [
  ["Générateur de tension continue", "Marche / arrêt et réglage de E (4, 6, 8 ou 12 V). Borne + vers K (position 1), borne − à la masse commune."],
  ["Boîte de résistances", "Conducteur ohmique R réglable : 1 kΩ, 2,2 kΩ, 4,7 kΩ, 10 kΩ (± 1 %)."],
  ["Condensateurs", "Électrochimiques, polarisés (bande blanche = borne −). Clic : le placer dans le montage, le retourner, le remettre dans sa boîte."],
  ["Interrupteur K", "Position 1 : charge ; position 2 : décharge ; milieu : circuit ouvert. Chaque basculement déclenche une acquisition de l'oscilloscope."],
  ["Câble de la voie Y1", "Pince rouge : signal ; pince noire : masse. Aux bornes du condensateur (A et B) pour visualiser u_C."],
  ["Oscilloscope à mémoire", "Sensibilité verticale (V/div), base de temps (ms/div), curseurs (0,63·E, E/2, tangente à l'origine, 0,37·E en décharge)."],
];
const clkTxt = () => { const s = Math.floor(ST.clk); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${clkTxt()}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3400); }

/* ------------------------------------------------------------ caméra, guide */
const CAMS = { wide: { p: [-0.02, 0.62, 0.95], t: [-0.02, 0.08, -0.06] }, gen: { p: [-0.56, 0.3, 0.36], t: [-0.58, 0.07, -0.1] }, rbox: { p: [-0.29, 0.34, 0.2], t: [-0.3, 0.06, -0.16] },
  board: { p: [0.02, 0.36, 0.33], t: [0.03, 0.02, 0.0] }, caps: { p: [-0.18, 0.3, 0.42], t: [-0.15, 0.02, 0.07] }, osc: { p: [0.44, 0.3, 0.46], t: [0.46, 0.1, -0.06] }, scr: { p: [0.41, 0.2, 0.2], t: [0.41, 0.1, -0.03] } };
let camFocus = null, camBusy = false; // dernière vue voulue (action ou guide), rétablie à la fin de chaque geste
const look = (k) => { camFocus = k; const c = CAMS[k]; focusCam(typeof c === "function" ? c() : c); };
/*legende*/ /* légende d'une vue d'observation : chaque objet ou résultat est nommé (étiquette + trait de rappel), sans donner la réponse attendue dans le tableau */
const RESVIEW = {}; // expérience finie (bilan vu) : clic sur un objet → vue de son résultat, légendée (RESVIEW[outil] = clé de vue)
const LEGS = {}; // LEGS[clé de vue] = [{ at: () => [x, y, z] (repère de la paillasse), t: "nom", m: "précision", c: "#couleur", on: () => vrai si affichée }]
/*leg-btn*/ /* bouton « Masquer / Afficher la légende » (demande de l'enseignant, nov. 2026) : visible dès qu'une légende existe pour la vue ; légende masquée par défaut, le choix est gardé d'une manip à l'autre */
function legBtn(avail) {
  let b = document.getElementById("legBtn");
  if (!b) {
    window.__legOff = true; try { window.__legOff = localStorage.getItem("labLegOn") !== "1"; } catch (e) {} // légende masquée jusqu'à ce que l'élève la demande (demande de l'enseignant)
    const st = document.createElement("style"); st.textContent = '#legBtn{position:fixed;left:50%;top:100px;transform:translateX(-50%);z-index:6;font:700 13px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;border:1px solid #c9d2dc;background:#fff;color:#1d2836;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}#legBtn:hover{background:#eef3f8}#legBtn.off{top:62px}#legBtn[hidden]{display:none}@media (max-width:640px),(max-height:440px){#legBtn,#legBtn.off{top:auto;bottom:10px;left:14px;transform:none;font-size:12px;padding:5px 10px}}'; document.head.appendChild(st);
    b = document.createElement("button"); b.id = "legBtn"; b.type = "button"; document.body.appendChild(b);
    b.onclick = (e) => { e.stopPropagation(); window.__legOff = !window.__legOff; try { localStorage.setItem("labLegOn", window.__legOff ? "0" : "1"); } catch (er) {} legBtn(true); };
  }
  if (b.hidden !== !avail) b.hidden = !avail;
  const t = window.__legOff ? "🏷 Afficher la légende" : "🏷 Masquer la légende"; if (b.textContent !== t) { b.textContent = t; b.classList.toggle("off", !!window.__legOff); }
}
function legendTick() {
  let el = document.getElementById("labLeg");
  if (!el) {
    el = document.createElement("div"); el.id = "labLeg"; el.innerHTML = '<svg></svg><div class="ttl">Légende</div><div class="tags"></div>'; document.body.appendChild(el);
    const st = document.createElement("style"); st.textContent = '#labLeg{position:fixed;inset:0;pointer-events:none;z-index:4}#labLeg[hidden]{display:none}#labLeg svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#labLeg .tag{position:absolute;transform:translateY(-50%);background:rgba(255,255,255,.96);color:#18202b;font:700 13px/1.25 "Atkinson Hyperlegible",Arial,sans-serif;padding:5px 9px;border-radius:7px;border-left:5px solid var(--c);box-shadow:0 2px 10px rgba(0,0,0,.28);max-width:min(280px,38vw)}#labLeg .tag small{display:block;font-weight:400;font-size:12px;color:#3c4652}#labLeg .tag.L{transform:translate(-100%,-50%);border-left:0;border-right:5px solid var(--c);text-align:right}#labLeg .ttl{position:absolute;left:50%;top:62px;transform:translateX(-50%);background:#1d2836;color:#fff;font:700 14px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;box-shadow:0 2px 10px rgba(0,0,0,.3)}@media (max-width:640px),(max-height:440px){#labLeg .tag{font-size:11px;padding:3px 6px}#labLeg .tag small{font-size:10px}}';
    document.head.appendChild(st);
  }
  const list = (LEGS[camFocus] || []).filter((i) => (!i.on || i.on()) && (!i.fin || ST.fini)), ov = document.getElementById("overlay"); // fin : résultat, montré seulement quand l'expérience est finie
  const can = list.length > 0 && !L.tw && !ST.q.length && !(ov && ov.hidden === false); legBtn(can); const show = can && !window.__legOff;
  el.hidden = !show; if (!show) return; el.querySelector(".ttl").textContent = list.some((i) => i.fin) ? "Résultat de l'expérience" : "Légende";
  const W = window.innerWidth, H = window.innerHeight, P = (a) => { const v = L.g.localToWorld(new THREE.Vector3(a[0], a[1], a[2])).project(L.cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H, v.z]; };
  const val = (v) => (typeof v === "function" ? v() : v), it = list.map((i) => { const a = P(i.at()); return { ...i, t: val(i.t), m: val(i.m), a, s: a[0] < W / 2 ? "L" : "R" }; }).filter((i) => i.a[2] < 1);
  for (const side of ["L", "R"]) { const g = it.filter((i) => i.s === side).sort((a, b) => a.a[1] - b.a[1]); g.forEach((i, k) => { i.x = side === "L" ? Math.min(...g.map((j) => j.a[0])) - 60 : Math.max(...g.map((j) => j.a[0])) + 60; i.y = i.a[1]; if (k && i.y - g[k - 1].y < 46) i.y = g[k - 1].y + 46; }); }
  const tags = el.querySelector(".tags"); tags.innerHTML = it.map((i) => `<div class="tag ${i.s}" style="--c:${i.c || "#5d6670"};left:${i.x}px;top:${i.y}px">${i.t}${i.m ? "<small>" + i.m + "</small>" : ""}</div>`).join("");
  const box = (id) => { const e = document.getElementById(id); return e && !e.hidden && e.offsetWidth ? e.getBoundingClientRect() : null; }, gb = box("instr") || box("demo"), tb = box("exao"); // les étiquettes restent hors du guide et du tableau
  [...tags.children].forEach((t, k) => { const i = it[k], w = t.offsetWidth, lb = gb && i.y < gb.bottom + 20 ? gb.right + 6 : 8, rb = tb && i.y < tb.bottom + 20 ? tb.left - 6 : W - 8; if (i.s === "L" && i.x - w < lb) i.x = w + lb; if (i.s === "R" && i.x + w > rb) i.x = rb - w; t.style.left = i.x + "px"; });
  el.querySelector("svg").innerHTML = it.map((i) => `<line x1="${i.a[0]}" y1="${i.a[1]}" x2="${i.x}" y2="${i.y}" stroke="${i.c || "#5d6670"}" stroke-width="2"/><circle cx="${i.a[0]}" cy="${i.a[1]}" r="4" fill="none" stroke="${i.c || "#5d6670"}" stroke-width="2"/>`).join("");
}
/*camera-produit*/ /* produit utilisé : la caméra montre d'abord son étiquette (nom lisible), puis le geste en entier */
const CAM_FIX = new Set(["@lbl", "@pour", "@obs"]); // vues fixes : la caméra ne suit pas l'objet qui bouge
function camLabel(obj, side = null, up = 0.55) { // side null : on essaie plusieurs côtés et on garde le premier d'où l'étiquette n'est pas cachée
  const b = new THREE.Box3().setFromObject(obj), c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3()); L.g.worldToLocal(c);
  const d = Math.max(sz.y, sz.x) * 1.5 + 0.11; c.y -= sz.y * 0.1;
  const at = (s) => ({ p: [c.x + Math.sin(s) * d * 0.9, c.y + d * up, c.z + Math.cos(s) * d * 0.9], t: [c.x, c.y, c.z] });
  if (side != null) return at(side);
  const mine = new Set(); obj.traverse((o) => mine.add(o)); const rc = new THREE.Raycaster(), W = (a) => L.g.localToWorld(new THREE.Vector3(a[0], a[1], a[2]));
  for (const s of [0, 0.55, -0.55, 0.95, -0.95, 1.35, -1.35]) {
    const k = at(s), p = W(k.p), t = W(k.t), dir = t.clone().sub(p), dist = dir.length(); rc.set(p, dir.normalize()); rc.far = dist - 0.01;
    const hit = rc.intersectObjects(L.g.children, true).find((h) => { const o = h.object, m = o.material; if (mine.has(o) || !o.visible || !m || m.visible === false) return false; let q = o; while (q) { if (!q.visible) return false; q = q.parent; } return !(m.transparent && m.opacity < 0.5); });
    if (!hit) return k;
  }
  return at(0);
}
const camPour = (N, k = 1) => ({ p: [N.x - 0.01, N.y + 0.12 - 0.07 * (k - 1), N.z + 0.44 * k], t: [N.x - 0.045, N.y - 0.03 - 0.07 * (k - 1), N.z] });
function showProduct(obj, after, trigger, side, up, wait = 0.9) { CAMS["@lbl"] = camLabel(obj, side, up); look("@lbl"); if (wait > 0) ST.q.push({ obj: new THREE.Object3D(), to: [0, 0, 0], dur: wait, up: 0 }); ST.camNext = after ? { obj: trigger || obj, cam: after } : null; }
function lookAt(key, cam) { CAMS[key] = cam; look(key); }
const isBusy = () => ST.busy || ST.q.length > 0;
const busyToast = () => { toast("Attends la fin du geste."); return true; };
/* ------------------------------------------------------------ étapes libres (demande de l'enseignant, nov. 2026)
   L'élève peut passer une étape ou changer l'ordre. Le guide d'origine (suggestAll) est parcouru dans l'ordre conseillé :
   la première étape qui n'est pas passée est proposée, les étapes passées sont franchies. « Passer l'étape » retire du
   guide tout ce geste ; « Rétablir » le fait revenir. Quand l'élève agit sur l'objet d'une étape plus loin, le guide le
   suit : il propose les étapes de cet objet tant qu'il en reste, puis revient à l'ordre conseillé sans déplacer la caméra.
   La dernière étape (bilan, Évaluer) ne se passe pas. */
var STEP = { list: null, first: false, found: null, skip: new Set(), focus: null };
const STEP_STOP = {}, stepKey = (g) => g.k + "|" + g.on, skipKey = (g) => g.why || g.k, stepSkipped = (g) => STEP.skip.has(skipKey(g));
function __step(g) {
  if (!g) return;
  if (STEP.first) { if (!stepSkipped(g)) { STEP.found = g; throw STEP_STOP; } return; }
  if (STEP.list && !STEP.list.some((h) => stepKey(h) === stepKey(g))) STEP.list.push(g);
}
function allSteps() { STEP.list = []; try { suggestAll(); } catch (e) { console.error(e); } const l = STEP.list; STEP.list = null; return l; }
function firstStep() { STEP.first = true; STEP.found = null; try { suggestAll(); } catch (e) { if (e !== STEP_STOP) console.error(e); } STEP.first = false; return STEP.found; }
function suggest() {
  const all = allSteps(), last = all[all.length - 1]; let g = firstStep() || last;
  if (STEP.focus) { const f = all.slice(0, -1).find((s) => s.on === STEP.focus && !stepSkipped(s)); if (f) g = f; else { STEP.focus = null; if (g) g = Object.assign({}, g, { cam: null }); } }
  const u = $("#btnUnskip"); if (u) { u.hidden = !STEP.skip.size; u.textContent = "↺ Rétablir les étapes passées (" + STEP.skip.size + ")"; }
  const sk = $("#btnSkip"); if (sk) sk.hidden = !g || !last || stepKey(g) === stepKey(last);
  if (g && STEP.quiet > performance.now()) g = Object.assign({}, g, { cam: null }); // juste après un clic, la caméra reste sur l'objet cliqué
  return g || { on: null, k: "Libre", t: "Manipule librement, puis clique sur Évaluer.", why: "" };
}
function stepFollow(name) {
  if (!name || ST.demo) return; const g = firstStep(); if (g && g.on === name) { STEP.focus = null; return; }
  STEP.focus = allSteps().slice(0, -1).some((s) => s.on === name && !stepSkipped(s)) ? name : null;
}
function stepButtons() {
  const sk = $("#btnSkip"), u = $("#btnUnskip"); if (!sk || sk.dataset.on) return; sk.dataset.on = "1";
  sk.onclick = () => { const g = ST.cur; if (!g || !g.on) return; STEP.skip.add(skipKey(g)); if (STEP.focus === g.on) STEP.focus = null; log("info", "Étape passée : « " + g.k + " ». Le guide ne la propose plus (« Rétablir » la fait revenir).", typeof WHY !== "undefined" && WHY[g.why] ? g.why : undefined); toast("Étape passée : " + g.k + ". Tu restes libre de la faire quand tu veux.", ""); };
  u.onclick = () => { STEP.skip.clear(); STEP.focus = null; toast("Le guide reprend toutes les étapes.", ""); };
}
/* ------------------------------------------------------------ cadrages automatiques (demande de l'enseignant, nov. 2026)
   Clic sur un instrument : la caméra cadre l'expérience où il sert (la vue de l'étape du guide qui l'utilise, sinon l'objet
   lui-même, vu de la même direction). Mesure lancée : la caméra se place face à l'écran de l'appareil (CAMS.scr). */
function frameOf(obj, k = 2.6) {
  const b = new THREE.Box3(), bb = new THREE.Box3(); obj.updateWorldMatrix(true, true);
  obj.traverseVisible((o) => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.union(bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); });
  if (b.isEmpty()) { obj.getWorldPosition(b.min); b.max.copy(b.min); }
  const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), d = clamp(Math.max(s.x, s.y, s.z) * k, 0.22, 0.8);
  const dir = L.cam.position.clone().sub(L.ctl.target); dir.y = Math.max(dir.y, 0.5 * Math.hypot(dir.x, dir.z)); dir.normalize();
  const p = c.clone().addScaledVector(dir, d); return { p: [p.x, p.y - BENCH, p.z], t: [c.x, c.y - BENCH, c.z] };
}
function frameScreen(m, d = 0.36) {
  m.updateWorldMatrix(true, false); const c = m.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).transformDirection(m.matrixWorld);
  const p = c.clone().addScaledVector(n.multiplyScalar(0.9).add(new THREE.Vector3(0, 0.42, 0)).normalize(), d); return { p: [p.x, p.y - BENCH, p.z], t: [c.x, c.y - BENCH, c.z] };
}
function cadrages() { const m = X.lcdC || X.lcdPH; if (m) CAMS.scr = () => frameScreen(m, scrDist()); }
const scrDist = () => { const a = window.innerWidth / window.innerHeight; return a < 1.2 ? 0.5 : 0.37; };
function focusTool(name) {
  /*resultat*/ if (ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && !ST.demo) { STEP.quiet = performance.now() + 4000; look(RESVIEW[name]); return; } // expérience finie : résultat légendé
  if (typeof resolveName === "function") name = resolveName(name);
  if (!name || ST.demo || !TOOLS[name]) return;
  STEP.quiet = performance.now() + 1500; const s = allSteps().slice(0, -1).find((g) => g.on === name && g.cam && CAMS[g.cam]); if (s) { look(s.cam); return; }
  CAMS.__obj = frameOf(TOOLS[name].obj); look("__obj");
}
const acqDone = (kind) => !!(ST.acq && ST.acq.kind === kind && ST.acq.done);
function suggestAll() {
  const E = ST.gen.E, cap = capIn();
  if (!ST.gen.on) __step({ on: "gen", k: "Générateur", t: "Allume le générateur de tension continue et règle la tension E (par exemple 6 V).", why: "gen", cam: "gen" });
  if (!ST.Rv) __step({ on: "rbox", k: "Conducteur ohmique", t: "Choisis la résistance R sur la boîte de résistances (par exemple 1 kΩ).", why: "rbox", cam: "rbox", v: "R = 0 Ω" });
  if (!cap) __step({ on: "C47", k: "Condensateur", t: "Place un condensateur dans le support de la plaque (par exemple 4,7 µF), borne − (bande blanche) du côté de la masse B.", why: "cap", cam: "caps" });
  else if (ST.capRev) __step({ on: ST.capIn, k: "Polarité", t: "Le condensateur électrochimique est à l'envers : K au milieu, puis retourne-le (borne − côté B).", why: "polar", cam: "board" });
  if (ST.probe !== "C") __step({ on: "probe", k: "Branchement", t: "Branche la voie Y1 aux bornes du condensateur : pince rouge en A, pince noire (masse) en B, le point commun.", why: "probe", cam: "board" });
  if (!ST.touchV) __step({ on: "vdiv", k: "Sensibilité verticale", t: "Règle la sensibilité verticale : E doit tenir dans l'écran (7 divisions au-dessus de la masse) et occuper le plus de divisions possible.", why: "vdiv", cam: "osc", v: fVd(VDIV[ST.vi]) });
  if (!ST.touchT) __step({ on: "tdiv", k: "Base de temps", t: "Règle la base de temps : estime τ = R·C ; la charge (≈ 5τ) doit tenir dans les 9 divisions après le déclenchement.", why: "tdiv", cam: "osc", v: fTd(TDIV[ST.ti]) });
  if (!ST.read) {
    const A = ST.acq, charging = A && A.kind === "charge";
    if (charging && !A.done) __step({ on: "scr", k: "Charge", t: "La charge a commencé : regarde la courbe u_C(t) se tracer sur l'écran.", why: "charge", cam: "scr" });
    else if (!acqDone("charge") || ST.chargeN === 0) {
      const u = Math.abs(uNow());
      if (ST.K !== 2 || u > 0.02 * E || !(A && A.done)) __step({ on: "K", k: "Décharge d'abord", t: ST.K === 2 ? "Attends que la trace revienne à zéro : le condensateur se vide dans R." : "Décharge d'abord le condensateur : bascule K en position 2 et attends que la trace revienne à zéro.", why: "discharge", cam: ST.K === 2 ? "scr" : "board" });
      else __step({ on: "K", k: "Charge", t: "Condensateur déchargé : bascule K en position 1 pour charger.", why: "charge", cam: "board" });
    }
  }
  if (acqDone("charge") || ST.read) {
    if (ST.ans.a == null) __step({ on: "scr", k: "Niveau 0,63·E", t: "Dans le tableau Mesures, calcule u_C(τ) = 0,63 × E (2 chiffres après la virgule).", why: "read063", cam: "scr", v: "E = " + E + " V" });
    if (!ST.read) __step({ on: "scr", k: "Lire τ", t: "Clique sur l'écran : place le curseur au niveau 0,63·E (ou trace la tangente à l'origine) et lis τ.", why: "read063", cam: "scr" });
  }
  if (ST.read) {
    if (ST.ans.b == null) __step({ on: "rbox", k: "τ = R·C", t: "Dans le tableau, calcule τ = R·C en millisecondes (R en ohm, C en farad).", why: "tauCalc", cam: "scr" });
    else if (ST.ans.c == null) __step({ on: "scr", k: "Écart relatif", t: "Calcule l'écart relatif entre τ lu et τ calculé, en %.", why: "ecart", cam: "scr" });
    else if (ST.ans.d == null) __step({ on: "scr", k: "Conclusion", t: "Choisis ta conclusion dans le tableau : la mesure confirme-t-elle τ = R·C ?", why: "conclusion", cam: "scr" });
  }
  { __step({ on: "osc", k: "Bilan", t: "Clique sur Évaluer pour le bilan. Option : bascule K en position 2 pour observer la décharge.", why: "bilan", cam: "wide" }); }
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !ST.chargeN;
  const key = g.on + g.t; if (key === lastKey) return; lastKey = key;
  el.querySelector(".n").textContent = "Guide"; el.querySelector(".k").textContent = g.k; el.querySelector(".t").textContent = g.t; el.querySelector(".h").textContent = g.h || "";
  /*guide-tient*/ if (g.cam && ST.guide && !ST.demo && !(CAM_FIX.has(camFocus) && (ST.busy || ST.q.length || ST.camNext || ST.pouring || ST.legend))) look(g.cam);
}

/* ------------------------------------------------------------ file de gestes */
function go(obj, steps) { for (const s of steps) ST.q.push(Object.assign({ obj, dur: 0.5, up: 0.05 }, s)); }
function runQueue(dt) {
  const a = ST.q[0]; if (!a) { ST.busy = false; return; } ST.busy = true;
  if (a.t === undefined) { if (a.pre) a.pre(); a.t = 0; a.p0 = a.obj.position.clone(); a.r0 = a.obj.rotation.clone(); const to = typeof a.to === "function" ? a.to() : a.to, rot = typeof a.rot === "function" ? a.rot() : a.rot; a.p1 = to ? V3(to) : a.p0.clone(); a.r1 = rot ? new THREE.Euler(rot[0], rot[1], rot[2]) : a.r0.clone(); }
  a.t += window.__fast ? 9 : dt; const k = Math.min(1, a.t / a.dur), e = k * k * (3 - 2 * k);
  a.obj.position.lerpVectors(a.p0, a.p1, e); a.obj.position.y += a.up * Math.sin(Math.PI * e); a.obj.rotation.set(lerp(a.r0.x, a.r1.x, e), lerp(a.r0.y, a.r1.y, e), lerp(a.r0.z, a.r1.z, e));
  if (k >= 1) { ST.q.shift(); if (a.at) a.at(); }
}
const later = (f, dur = 0.05) => ST.q.push({ obj: new THREE.Object3D(), to: [0, 0, 0], dur, up: 0, at: f });
function gpos(obj, local = [0, 0, 0]) { const v = obj.localToWorld(V3(local)); return L.g.worldToLocal(v); }

/* ------------------------------------------------------------ actions : générateur, résistance, condensateur, sonde, interrupteur */
function circuitChanged(what) { // R, C ou E changés : la mesure et les calculs qui en dépendent ne valent plus
  if (what !== "E") { if (ST.read || ST.ans.b != null) log("info", "Montage modifié (" + what + ") : la lecture de τ et les calculs sont à refaire.", "circuit"); ST.read = null; ST.readD = null; ST.curs = null; ST.ans.b = ST.ans.c = ST.ans.d = null; }
  else { ST.ans.a = null; if (ST.read) { ST.read = null; ST.curs = null; ST.ans.c = ST.ans.d = null; } }
  renderTable();
}
function doGen(on) {
  if (isBusy()) return busyToast(); look("gen");
  later(() => { ST.gen.on = on; newSeg(); log(on ? "good" : "info", on ? "Générateur allumé : E = " + ST.gen.E + " V." : "Générateur éteint.", "gen"); circuitChanged("E"); }, 0.35);
}
function setE(E) {
  if (isBusy()) return busyToast(); look("gen");
  later(() => { ST.gen.E = E; newSeg(); log("info", "Tension du générateur réglée : E = " + E + " V.", "gen"); circuitChanged("E"); }, 0.6);
}
function setR(R) {
  if (isBusy()) return busyToast(); look("rbox");
  later(() => { ST.Rv = R; newSeg(); log("good", "Boîte de résistances réglée : R = " + fR(R) + ".", "rbox"); circuitChanged("R"); }, 0.7);
}
function placeCap(n) {
  if (isBusy()) return busyToast();
  if (ST.K !== 0) return toast("Mets d'abord K au milieu (circuit ouvert) avant de modifier le montage.", "bad"), log("warn", "On ne modifie pas le montage sous tension : K au milieu d'abord.", "open");
  if (ST.capIn === n) return;
  if (ST.capIn) removeCap(true);
  const m = X.caps[n], s = SOCK;
  showProduct(m, CAMS.board, m, 0, 0.35);
  go(m, [{ to: [m.position.x, 0.09, m.position.z], dur: 0.5, up: 0 }, { to: [s[0], 0.09, s[2]], dur: 0.9, up: 0.02 }, { to: [s[0], BT + 0.006, s[2]], rot: [0, 0, 0], dur: 0.45, up: 0, at: () => {
    ST.capIn = n; ST.capRev = false; newSeg(ST.capU[n]); log("good", "Condensateur " + capOf(n).t + " placé dans le support, borne − (bande blanche) côté B.", "cap"); circuitChanged("C"); } }]);
}
function removeCap(silent) {
  const n = ST.capIn; if (!n) return; const m = X.caps[n], h = m.userData.home;
  go(m, [{ to: [m.position.x, 0.09, m.position.z], rot: [0, 0, 0], dur: 0.45, up: 0, pre: () => { ST.capU[n] = uNow(); ST.capIn = null; ST.capRev = false; newSeg(); } }, { to: [h.x, 0.09, h.z], dur: 0.9, up: 0.02 }, { to: h.toArray(), dur: 0.4, up: 0, at: () => { if (!silent) { log("info", "Condensateur remis dans sa boîte.", "cap"); circuitChanged("C"); } } }]);
}
function flipCap() {
  if (isBusy()) return busyToast(); if (!ST.capIn) return;
  if (ST.K !== 0) return toast("Mets d'abord K au milieu (circuit ouvert) avant de modifier le montage.", "bad");
  const m = X.caps[ST.capIn], s = SOCK, rev = !ST.capRev; look("board");
  go(m, [{ to: [s[0], 0.06, s[2]], dur: 0.4, up: 0, pre: () => { const u = uNow(); ST.capU[ST.capIn] = -u; } }, { to: [s[0], 0.06, s[2]], rot: [0, rev ? Math.PI : 0, 0], dur: 0.6, up: 0 }, { to: [s[0], BT + 0.006, s[2]], dur: 0.4, up: 0, at: () => {
    ST.capRev = rev; newSeg(-uNow()); if (rev) log("bad", "Condensateur électrochimique retourné : borne − du côté A, à l'envers !", "polar"); else log("good", "Condensateur remis dans le bon sens : borne − côté B.", "cap"); circuitChanged("C"); } }]);
}
function probeTo(where) {
  if (isBusy()) return busyToast(); if (ST.probe === where) return;
  const hb = (p) => [p[0], p[1] + 0.013, p[2]], tgt = where === "C" ? [hb(PA), hb(PB)] : where === "R" ? [hb(RT[0]), hb(RT[1])] : X.clipHome;
  look(where === "R" ? "rbox" : "board");
  [X.clipR, X.clipB].forEach((c, k) => go(c, [{ to: tgt[k], rot: where ? [0, 0, 0] : [0, 0, Math.PI / 2], dur: 0.9, up: 0.06, pre: () => { if (!k) ST.probe = null; } }]));
  later(() => { ST.probe = where; if (where === "C") log("good", "Voie Y1 aux bornes du condensateur : pince rouge en A, masse en B (point commun).", "probe"); else if (where === "R") log("warn", "Voie Y1 aux bornes du conducteur ohmique (boîte de résistances).", "probeR"); else log("info", "Câble de la voie Y1 débranché.", "probe"); });
}
function setV(i) { ST.vi = i; ST.touchV = true; look("osc"); log("info", "Sensibilité verticale : " + fVd(VDIV[i]) + ".", "vdiv"); }
function setT(i) { ST.ti = i; ST.touchT = true; look("osc"); log("info", "Base de temps : " + fTd(TDIV[i]) + " (écran : " + fmt(10 * TDIV[i] * 1000, 0) + " ms).", "tdiv"); }
function doK(pos) {
  if (isBusy()) return busyToast(); if (ST.K === pos) return;
  look("board");
  go(X.lever, [{ rot: [0, 0, pos === 1 ? 0.6 : pos === 2 ? -0.6 : 0], dur: 0.35, up: 0, at: () => {
    ST.K = pos; newSeg(); const E = Ea(), u0 = uNow();
    if (pos === 0) { log("info", "K au milieu : circuit ouvert.", "open"); return; }
    ST.acq = { id: ++ST.acqN, kind: pos === 1 ? "charge" : "decharge", t0: ST.tc, win: 9 * TDIV[ST.ti], probe: ST.probe, Ea: E, u0, vi: ST.vi, ti: ST.ti, cap: ST.capIn, rev: ST.capRev, R: ST.Rv, tau: tauR(), done: false };
    ST.curs = null; look("scr");
    if (pos === 1) {
      ST.read = null; ST.ans.c = ST.ans.d = null; renderTable();
      if (!ST.gen.on) log("bad", "K en position 1 mais le générateur est éteint : pas d'échelon de tension.", "genOff");
      if (!ST.capIn) log("bad", "K en position 1 sans condensateur dans le support.", "noCap");
      if (ST.capIn && !ST.Rv) log("bad", "R = 0 Ω : charge quasi instantanée sous un courant très intense.", "R0");
      if (ST.capRev) log("bad", "Charge d'un condensateur électrochimique branché à l'envers : il chauffe !", "polar");
      if (!ST.probe) log("warn", "Aucune voie branchée : l'écran ne montre que la ligne de masse.", "probe");
      log(ST.capIn && Math.abs(u0) > 0.05 * Math.max(E, 1) ? "warn" : "info", "K en position 1 : charge (acquisition déclenchée). u_C au départ : " + fmt(u0, 2) + " V.", Math.abs(u0) > 0.05 * Math.max(E, 1) ? "noDis" : "charge");
    } else log("info", "K en position 2 : décharge du condensateur dans R (acquisition déclenchée).", "discharge");
  } }]);
}
/* ------------------------------------------------------------ lecture sur l'écran : curseurs, tangente */
const clipV = (A, v) => clamp(v, -GND * VDIV[A.vi], (NDY - GND) * VDIV[A.vi]); // données écrêtées à la sensibilité de l'acquisition
const vAcq = (A, t) => clipV(A, vProbe(A.t0 + t, A.probe));
function doCursor(m) {
  const A = ST.acq; if (!A) return toast("Fais d'abord une acquisition : bascule K.", "bad");
  if (!A.done) return toast("Attends la fin de l'acquisition : la courbe n'est pas encore entière.", "bad");
  const E = A.Ea, vd = VDIV[ST.vi], td = TDIV[ST.ti]; look("scr");
  if (E <= 0) return toast("E = 0 V : le générateur était éteint pendant cette acquisition.", "bad");
  if (A.kind === "decharge" && m !== "c037") return toast("Cette acquisition est une décharge : niveau 0,37·E.", "bad");
  if (A.kind === "charge" && m === "c037") return toast("Cette acquisition est une charge : niveau 0,63·E.", "bad");
  let t = null, y = null; const N = 3000;
  if (m === "tan") {
    const d = A.win / N, v0 = vAcq(A, 0), s = (vAcq(A, d) - v0) / d; if (s <= 0) return toast("La courbe ne monte pas : pas de tangente utilisable.", "bad");
    t = (E - v0) / s; y = E;
  } else {
    y = Math.round(((m === "c063" ? 0.63 : m === "c05" ? 0.5 : 0.37) * E) / (vd / 25)) * (vd / 25);
    const up = A.kind === "charge"; let prev = vAcq(A, 0);
    if (up ? prev >= y : prev <= y) t = 0;
    else for (let i = 1; i <= N; i++) { const tt = (A.win * i) / N, v = vAcq(A, tt); if (up ? v >= y : v <= y) { t = tt - ((v - y) / (v - prev)) * (A.win / N); break; } prev = v; }
    if (t == null) return toast("La trace n'atteint pas ce niveau dans l'écran : revois la base de temps, la sensibilité ou le branchement.", "bad");
  }
  t = Math.max(0, Math.round(t / (td / 25)) * (td / 25));
  ST.curs = { m, y, t, id: A.id }; const ms = r2(t * 1000);
  const R = { v: ms, m, id: A.id, probe: A.probe, u0r: Math.abs(A.u0) / E, win: A.win, tau: A.tau, vi: A.vi, ti: A.ti, Ea: E, rev: A.rev, R: A.R, cap: A.cap,
    sat: ((NDY - GND) * VDIV[A.vi] < Math.max(E, Math.abs(A.u0)) * 0.999), small: E < 2 * VDIV[A.vi] };
  const lab = { c063: "curseur au niveau 0,63·E = " + fmt(y, 2) + " V", c05: "curseur au niveau E/2 = " + fmt(y, 2) + " V", c037: "curseur au niveau 0,37·E = " + fmt(y, 2) + " V", tan: "tangente à l'origine coupant u = " + fmt(E, 0) + " V" }[m];
  if (A.kind === "decharge") { ST.readD = R; log("info", "Décharge : " + lab + " → t = " + fmt(ms, 2) + " ms.", "dech"); }
  else { ST.read = R; ST.ans.c = ST.ans.d = null; log("info", "Lecture : " + lab + " → t = " + fmt(ms, 2) + " ms (inscrit dans le tableau).", m === "tan" ? "tangent" : "read063"); }
  showTable(); renderTable();
}

/* ------------------------------------------------------------ écran de l'oscilloscope (dessiné d'après l'état) */
function drawScreen() {
  const S = X.scr, A = ST.acq, vd = VDIV[ST.vi], td = TDIV[ST.ti], el = A ? Math.min(ST.tc - A.t0, A.win) : 0;
  const key = [A ? A.id : 0, A ? Math.round((el / A.win) * 300) : 0, ST.vi, ST.ti, ST.curs ? ST.curs.m + ST.curs.t : "", A && A.done ? 1 : 0].join("|");
  if (key === S.key) return; S.key = key;
  const c = S.ctx, X0 = GX + TRIG * DV, Y0 = GY + (NDY - GND) * DV, px = (t) => X0 + (t / td) * DV, py = (v) => Y0 - (v / vd) * DV;
  c.fillStyle = "#07120e"; c.fillRect(0, 0, CVW, CVH);
  c.strokeStyle = "rgba(130,190,165,.38)"; c.lineWidth = 2;
  for (let i = 0; i <= NDX; i++) { c.beginPath(); c.moveTo(GX + i * DV, GY); c.lineTo(GX + i * DV, GY + NDY * DV); c.stroke(); }
  for (let j = 0; j <= NDY; j++) { c.beginPath(); c.moveTo(GX, GY + j * DV); c.lineTo(GX + NDX * DV, GY + j * DV); c.stroke(); }
  c.strokeStyle = "rgba(170,220,195,.6)"; for (let i = 0; i <= NDX * 5; i++) { const x = GX + (i * DV) / 5; c.beginPath(); c.moveTo(x, GY + 4 * DV - 7); c.lineTo(x, GY + 4 * DV + 7); c.stroke(); } for (let j = 0; j <= NDY * 5; j++) { const y = GY + (j * DV) / 5; c.beginPath(); c.moveTo(GX + 5 * DV - 7, y); c.lineTo(GX + 5 * DV + 7, y); c.stroke(); }
  c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(GX - 2, Y0 - 13); c.lineTo(GX + 18, Y0); c.lineTo(GX - 2, Y0 + 13); c.fill(); c.font = "bold 22px Arial"; c.fillText("1", GX - 30, Y0 + 8);
  c.fillStyle = "#ff9f43"; c.beginPath(); c.moveTo(X0 - 12, GY - 2); c.lineTo(X0 + 12, GY - 2); c.lineTo(X0, GY + 16); c.fill();
  c.save(); c.beginPath(); c.rect(GX, GY, NDX * DV, NDY * DV); c.clip();
  if (A) {
    const pre = clipV(A, vProbe(A.t0 - 1e-9, A.probe)), tmin = -TRIG * td;
    c.strokeStyle = "#ffe14d"; c.lineWidth = 5; c.lineJoin = "round"; c.shadowColor = "rgba(255,225,77,.6)"; c.shadowBlur = 10; c.beginPath(); c.moveTo(px(tmin), py(pre)); c.lineTo(px(0), py(pre));
    const n = 500, tEnd = Math.min(el, (NDX - TRIG) * td * 1.02); for (let i = 0; i <= n; i++) { const t = (tEnd * i) / n; c.lineTo(px(t), py(vAcq(A, t))); }
    c.stroke(); c.shadowBlur = 0;
    if (!A.done) { c.fillStyle = "#ffe14d"; c.beginPath(); c.arc(px(tEnd), py(vAcq(A, tEnd)), 7, 0, 7); c.fill(); }
  }
  if (ST.curs && A && ST.curs.id === A.id) {
    const K = ST.curs; c.setLineDash([14, 10]); c.lineWidth = 3;
    if (K.m === "tan") { const v0 = vAcq(A, 0); c.strokeStyle = "#ff6bd6"; c.beginPath(); c.moveTo(px(0), py(v0)); c.lineTo(px(K.t * 1.6), py(v0 + (K.y - v0) * 1.6)); c.stroke(); c.strokeStyle = "#5ee0ff"; c.beginPath(); c.moveTo(GX, py(K.y)); c.lineTo(GX + NDX * DV, py(K.y)); c.stroke(); }
    else { c.strokeStyle = "#5ee0ff"; c.beginPath(); c.moveTo(GX, py(K.y)); c.lineTo(GX + NDX * DV, py(K.y)); c.stroke(); }
    c.strokeStyle = "#5ee0ff"; c.beginPath(); c.moveTo(px(K.t), GY); c.lineTo(px(K.t), GY + NDY * DV); c.stroke(); c.setLineDash([]);
    const bx = GX + NDX * DV - 350, by = GY + NDY * DV - 190; c.fillStyle = "rgba(7,18,14,.85)"; c.fillRect(bx, by, 340, 80); c.fillStyle = "#5ee0ff"; c.font = "bold 30px 'JetBrains Mono', Consolas, monospace"; c.textAlign = "left";
    c.fillText("Y  : " + fmt(K.y, 2) + " V", bx + 12, by + 33); c.fillText("Δt : " + fmt(K.t * 1000, 2) + " ms", bx + 12, by + 69);
  }
  c.restore();
  c.fillStyle = "#0d1a15"; c.fillRect(0, GY + NDY * DV + 4, CVW, CVH); c.font = "bold 30px 'JetBrains Mono', Consolas, monospace"; c.textAlign = "left";
  c.fillStyle = "#ffe14d"; c.fillText("CH1 " + fVd(vd) + " DC", GX, CVH - 18); c.fillStyle = "#e8eef6"; c.textAlign = "center"; c.fillText(fTd(td), CVW / 2 + 40, CVH - 18);
  c.textAlign = "right"; c.fillStyle = A ? (A.done ? "#5fd39a" : "#ff9f43") : "#aab4c3"; c.fillText(A ? (A.done ? "MÉMOIRE" : "ACQUISITION…") : "ATTENTE", CVW - 20, CVH - 18);
  S.tex.needsUpdate = true;
}
function rebuildCables() {
  const k = [X.clipR, X.clipB].map((c) => c.position.toArray().concat(c.rotation.z).map((v) => v.toFixed(4)).join(",")).join("|"); if (k === X.cabKey) return; X.cabKey = k;
  const bnc = gpos(X.osc, [0.078, 0.062, 0.15]), sp = new THREE.Vector3(0.36, 0.006, 0.07), top = (c) => gpos(c, [0, 0.052, 0]);
  tubeAlong(X.cab[0], [bnc, new THREE.Vector3(bnc.x, 0.03, bnc.z + 0.07), new THREE.Vector3((bnc.x + sp.x) / 2, 0.006, (bnc.z + sp.z) / 2 + 0.04), sp], 0.0028);
  [X.clipR, X.clipB].forEach((c, i) => { const t = top(c), up = c.rotation.z < 0.5; tubeAlong(X.cab[i + 1], [sp, new THREE.Vector3((sp.x + t.x) / 2, Math.max(0.006, (t.y + 0.006) / 2 + (up ? 0.05 : 0)), (sp.z + t.z) / 2 + 0.02), up ? new THREE.Vector3(t.x, t.y + 0.025, t.z) : t, t], 0.0018); });
}

/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o));
  if (name === "gen") { I("⏻", ST.gen.on ? "Éteindre le générateur" : "Allumer le générateur", () => doGen(!ST.gen.on), { s: ST.gen.on ? "E = " + ST.gen.E + " V" : "" }); ES.forEach((E) => { if (E !== ST.gen.E) I("🎚", "Régler E = " + E + " V", () => setE(E)); }); }
  if (name === "rbox") RS.forEach((R) => { if (R !== ST.Rv) I("Ω", "Afficher R = " + fR(R), () => setR(R)); });
  const C = capOf(name);
  if (C) {
    if (ST.capIn !== name) I("⬆", "Placer le condensateur " + C.t + " dans le support (borne − côté B)", () => placeCap(name));
    else { I("🔄", "Retourner le condensateur (inverser + et −)", flipCap, { d: !ST.capRev, s: ST.capRev ? "il est à l'envers" : "électrochimique : polarisé" }); I("📦", "Remettre le condensateur dans sa boîte", () => { if (isBusy()) return busyToast(); if (ST.K !== 0) return toast("Mets d'abord K au milieu (circuit ouvert).", "bad"); look("caps"); removeCap(false); }); }
  }
  if (name === "K" || name === "board") {
    if (ST.K !== 1) I("1", "K en position 1 : charge", () => doK(1));
    if (ST.K !== 2) I("2", "K en position 2 : décharge", () => doK(2));
    if (ST.K !== 0) I("○", "K au milieu : circuit ouvert", () => doK(0));
  }
  if (name === "probe" || name === "board") {
    if (ST.probe !== "C") I("🔴", "Voie Y1 aux bornes du condensateur (rouge en A, masse en B)", () => probeTo("C"));
    if (ST.probe !== "R") I("〰", "Voie Y1 aux bornes du conducteur ohmique", () => probeTo("R"), { d: true });
    if (ST.probe) I("✖", "Débrancher les pinces", () => probeTo(null));
  }
  if (name === "osc") { I("⇕", "Régler la sensibilité verticale…", () => openMenu("vdiv", window.innerWidth / 2, window.innerHeight / 3), { s: fVd(VDIV[ST.vi]) }); I("↔", "Régler la base de temps…", () => openMenu("tdiv", window.innerWidth / 2, window.innerHeight / 3), { s: fTd(TDIV[ST.ti]) }); }
  if (name === "vdiv") VDIV.forEach((v, i) => { if (i !== ST.vi) I("⇕", "Sensibilité verticale " + fVd(v), () => setV(i)); });
  if (name === "tdiv") TDIV.forEach((t, i) => { if (i !== ST.ti) I("↔", "Base de temps " + fTd(t), () => setT(i), { s: "écran : " + fmt(10 * t * 1000, 0) + " ms" }); });
  if (name === "scr" || name === "osc") {
    const A = ST.acq;
    I("👁", "Regarder l'écran de près", () => look("scr"));
    if (A && A.kind === "charge") { I("📏", "Curseur au niveau 0,63 × E → lire τ", () => doCursor("c063")); I("📏", "Curseur au niveau E / 2", () => doCursor("c05")); I("📐", "Tangente à l'origine et asymptote u = E → lire τ", () => doCursor("tan")); }
    if (A && A.kind === "decharge") I("📏", "Curseur au niveau 0,37 × E (décharge) → lire τ", () => doCursor("c037"));
    if (ST.curs) I("✖", "Effacer les curseurs", () => { ST.curs = null; });
    I("📋", "Voir le tableau des mesures", () => { showTable(); $("#exao").hidden = false; });
  }
  return items;
}
const NAMES = { gen: "Générateur de tension continue", rbox: "Boîte de résistances", C1: "Condensateur 1 µF", C22: "Condensateur 2,2 µF", C47: "Condensateur 4,7 µF", K: "Interrupteur K", board: "Plaque de montage", probe: "Câble de la voie Y1", osc: "Oscilloscope", scr: "Écran de l'oscilloscope", vdiv: "Sensibilité verticale (VOLTS/DIV)", tdiv: "Base de temps (TIME/DIV)" };
const INFO = {
  gen: "<b>Générateur de tension continue</b> : impose la tension E (échelon de tension en position 1). Borne + vers K, borne − à la masse commune.",
  rbox: "<b>Boîte de résistances</b> : le conducteur ohmique R du dipôle RC (1 kΩ à 10 kΩ, ± 1 %).",
  C1: "<b>Condensateur électrochimique 1 µF</b> (= 10⁻⁶ F), polarisé : bande blanche = borne −.", C22: "<b>Condensateur électrochimique 2,2 µF</b> (= 2,2 × 10⁻⁶ F), polarisé : bande blanche = borne −.", C47: "<b>Condensateur électrochimique 4,7 µF</b> (= 4,7 × 10⁻⁶ F), polarisé : bande blanche = borne −.",
  K: "<b>Interrupteur K à deux positions</b> : 1 = charge (relié au générateur), 2 = décharge (dipôle RC court-circuité), milieu = ouvert.",
  board: "<b>Plaque de montage</b> : générateur, K, R (boîte de résistances) et C en série ; bornes A et B aux bornes du condensateur, B = masse commune.",
  probe: "<b>Câble de la voie Y1</b> : pince rouge = signal, pince noire = masse de l'oscilloscope (au point commun B).",
  osc: "<b>Oscilloscope numérique à mémoire</b> : affiche la tension de la voie Y1 en fonction du temps ; il déclenche au basculement de K et garde la courbe.",
  scr: "<b>Écran</b> : 10 divisions en temps, 8 en tension ; masse repérée par « 1 ▸ », déclenchement par le triangle orange. Curseurs pour lire τ.",
  vdiv: "<b>VOLTS/DIV</b> : nombre de volts par division verticale.", tdiv: "<b>TIME/DIV</b> : durée représentée par une division horizontale.",
};
const HELP_KEY = { gen: 0, rbox: 1, C1: 2, C22: 2, C47: 2, K: 3, board: 3, probe: 4, osc: 5, scr: 5, vdiv: 5, tdiv: 5 };
const resolveName = (n) => n;
function showTip(name, x, y) {
  let t = $("#tip"); if (!t) { t = document.createElement("div"); t.id = "tip"; t.className = "tip"; document.body.append(t); }
  if (!name || !INFO[name] || !$("#menu").hidden || $("#overlay").hidden === false) { t.hidden = true; return; }
  if (t.dataset.n !== name) { t.dataset.n = name; t.innerHTML = INFO[name]; }
  t.hidden = false; const r = t.getBoundingClientRect(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  t.style.left = lim(x + 16, 8, window.innerWidth - r.width - 8) + "px"; t.style.top = lim(y + 18, 8, window.innerHeight - r.height - 8) + "px";
}
function closeMenu() { $("#menu").hidden = true; }
function openMenu(name, x, y) {
  name = resolveName(name); const items = menuFor(name); if (!items.length) return;
  if (items.length === 1 && !items[0].hold) { closeMenu(); stepFollow(name); items[0].run(); return; }
  const m = $("#menu"); m.innerHTML = `<div class="mh"><span>${NAMES[name] || name}</span><button type="button" class="mq">? aide</button></div>${INFO[name] ? `<div class="minfo">${INFO[name]}</div>` : ""}`;
  m.querySelector(".mq").onclick = () => { closeMenu(); openPanel(); const d = $("#toolHelp").children[HELP_KEY[name]]; if (d) { d.open = true; d.scrollIntoView({ block: "center" }); } };
  for (const it of items) {
    const b = document.createElement("button"); b.type = "button"; b.className = "mi" + (it.d ? " danger" : ""); b.innerHTML = `<span class="ic">${it.ic}</span><span>${it.t}</span>${it.s ? "<small>" + it.s + "</small>" : ""}`;
    b.onclick = () => { closeMenu(); stepFollow(name); it.run(); }; m.append(b);
  }
  m.style.maxHeight = window.innerHeight - 16 + "px"; m.style.overflowY = "auto";
  m.hidden = false; const r = m.getBoundingClientRect(); m.style.left = clamp(x + 12, 8, window.innerWidth - r.width - 8) + "px"; m.style.top = clamp(y - 20, 8, window.innerHeight - r.height - 8) + "px";
}
function onClick(name, x, y) { /*resultat-clic*/ if (name && ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && camFocus !== RESVIEW[name]) { focusTool(name); return; } /* expérience finie : 1er clic = résultat légendé, 2e clic = menu */ if (!name) return; focusTool(name); openMenu(name, x || window.innerWidth / 2, y || window.innerHeight / 2); }

/* ------------------------------------------------------------ rendu, caméra, souris */
const L = {};
/* ------------------------------------------------------------ rendu à la demande (performance)
   L'image n'est redessinée que si quelque chose a changé à l'écran : caméra, taille de la fenêtre, position ou visibilité
   d'un objet, couleur, opacité ou texture d'un matériau (afficheurs, écran de l'oscilloscope), géométrie modifiée (câbles).
   L'ombre portée n'est recalculée que si un objet qui projette une ombre a bougé ou changé de visibilité.
   Paillasse immobile : le processeur graphique ne travaille plus ; une image de sécurité part toutes les 1,5 s. */
const RD = { a: new Float64Array(8192), s: new Float64Array(4096), n: 0, ns: 0, np: -1, nsp: -1, ch: false, chS: false, last: 0 };
function rdW(x) { if (RD.n >= RD.a.length) { const b = new Float64Array(RD.a.length * 2); b.set(RD.a); RD.a = b; } if (RD.a[RD.n] !== x) { RD.a[RD.n] = x; RD.ch = true; } RD.n++; }
function rdS(x) { if (RD.ns >= RD.s.length) { const b = new Float64Array(RD.s.length * 2); b.set(RD.s); RD.s = b; } if (RD.s[RD.ns] !== x) { RD.s[RD.ns] = x; RD.chS = true; } RD.ns++; }
function rdTex(t) { if (!t) return; rdW(t.id); rdW(t.version); rdW(t.offset.x); rdW(t.offset.y); rdW(t.rotation); }
function rdMat(m) { if (!m) return; rdW(m.id); rdW(m.version); rdW(m.opacity); rdW(m.visible ? 1 : 0); if (m.color) { rdW(m.color.r); rdW(m.color.g); rdW(m.color.b); } if (m.emissive) { rdW(m.emissive.r); rdW(m.emissive.g); rdW(m.emissive.b); rdW(m.emissiveIntensity); } rdTex(m.map); rdTex(m.emissiveMap); rdTex(m.alphaMap); }
function aRedessiner(R, scene, cam) {
  RD.n = 0; RD.ns = 0; RD.ch = false; RD.chS = false;
  scene.updateMatrixWorld(); cam.updateMatrixWorld();
  const c = cam.matrixWorld.elements, pj = cam.projectionMatrix.elements; for (let i = 0; i < 16; i++) { rdW(c[i]); rdW(pj[i]); }
  rdW(R.domElement.width); rdW(R.domElement.height);
  scene.traverseVisible((o) => {
    rdW(o.id); const e = o.matrixWorld.elements; for (let i = 0; i < 16; i++) rdW(e[i]);
    if (o.isLight) { rdW(o.intensity); return; }
    if (!o.material) return;
    const g = o.geometry, p = g && g.attributes && g.attributes.position;
    if (g) { rdW(g.id); if (p) { rdW(p.version); rdW(p.count); } if (g.index) rdW(g.index.version); rdW(g.drawRange.start); rdW(g.drawRange.count); }
    if (Array.isArray(o.material)) o.material.forEach(rdMat); else rdMat(o.material);
    if (o.castShadow) { rdS(o.id); for (let i = 0; i < 16; i++) rdS(e[i]); if (p) rdS(p.version); }
  });
  if (RD.n !== RD.np) RD.ch = true; if (RD.ns !== RD.nsp) RD.chS = true; RD.np = RD.n; RD.nsp = RD.ns;
  if (RD.chS) R.shadowMap.needsUpdate = true;
  const now = performance.now(); if (RD.ch || now - RD.last > 1500) { RD.last = now; return true; } return false;
}
function init3d() {
  const el = $("#scene3d");
  const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: !!window.__shots });
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; el.append(R.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xd9dee4); const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(envScene(), 0.04).texture; pm.dispose();
  const cam = new THREE.PerspectiveCamera(40, 1.6, 0.02, 40); cam.position.set(0.0, BENCH + 0.75, 1.4);
  const ctl = new THREE.OrbitControls(cam, R.domElement); Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, minDistance: 0.12, maxDistance: 2.8, maxPolarAngle: Math.PI * 0.48, enablePan: true, screenSpacePanning: true, panSpeed: 0.5, rotateSpeed: 0.6 }); ctl.target.set(0, BENCH + 0.1, -0.1);
  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x6f6b66, 0.55));
  const sun = new THREE.DirectionalLight(0xfff3e4, 1.25); sun.position.set(1.8, 4.4, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.2, bottom: -1.2, near: 1, far: 9 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.012; sun.shadow.radius = 4; sun.target.position.set(0, BENCH, -0.2); scene.add(sun, sun.target);
  const back = new THREE.DirectionalLight(0xdbe7ff, 0.35); back.position.set(0, 2.6, -3); scene.add(back);
  initMats(); buildRoom(scene); const g = new THREE.Group(); g.position.set(0, BENCH, 0); scene.add(g); buildBench(g); linColors(scene); g.updateMatrixWorld(true);
  Object.assign(L, { R, scene, cam, ctl, el, g, tw: null, ray: new THREE.Raycaster(), ptr: new THREE.Vector2() });
  const fit = () => { R.setSize(window.innerWidth, window.innerHeight, false); cam.aspect = window.innerWidth / window.innerHeight; cam.updateProjectionMatrix(); L.vsK = ""; }; window.addEventListener("resize", fit); fit();
  let down = null; const pick = (ev) => { L.ptr.set((ev.clientX / window.innerWidth) * 2 - 1, -(ev.clientY / window.innerHeight) * 2 + 1); L.ray.setFromCamera(L.ptr, cam); for (const h of L.ray.intersectObjects(g.children, true)) { let o = h.object, vis = true; while (o) { if (o.visible === false) { vis = false; break; } o = o.parent; } if (!vis) continue; if (h.object.userData.tool) return h.object.userData.tool; } return null; };
  L.pick = pick;
  R.domElement.addEventListener("pointerdown", (ev) => { closeMenu(); showTip(null); down = { x: ev.clientX, y: ev.clientY, t: performance.now() }; });
  R.domElement.addEventListener("pointermove", (ev) => { if (down) return; const n = resolveName(pick(ev)); el.classList.toggle("hot", !!n); showTip(n, ev.clientX, ev.clientY); });
  R.domElement.addEventListener("pointerleave", () => showTip(null));
  const up = (ev) => { if (!down) return; const short = Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 8 && performance.now() - down.t < 400; if (short) onClick(pick(ev), ev.clientX, ev.clientY); down = null; };
  R.domElement.addEventListener("pointerup", up); R.domElement.addEventListener("pointercancel", () => { down = null; });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeMenu(); $("#exao").hidden = true; } });
  R.domElement.addEventListener("dblclick", () => { if (ST.cur && ST.cur.cam) look(ST.cur.cam); });
  let pend = false; const raf = (f) => { if (pend) return; pend = true; requestAnimationFrame((t) => { pend = false; f(t); }); };
  let prev = performance.now(); const loop = (now) => { raf(loop); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; tick(dt * demoMul()); ctl.update(); if (aRedessiner(R, scene, cam)) R.render(scene, cam); placeLabels(now); }; raf(loop); setInterval(() => { if (performance.now() - prev > 250) loop(performance.now()); }, 120);
}
function focusCam(c) { if (!c) return; const p1 = new THREE.Vector3(c.p[0], BENCH + c.p[1], c.p[2]), q1 = new THREE.Vector3(c.t[0], BENCH + c.t[1], c.t[2]); if (L.cam.position.distanceTo(p1) < 0.01 && L.ctl.target.distanceTo(q1) < 0.01) return; L.tw = { t0: performance.now(), p0: L.cam.position.clone(), p1, q0: L.ctl.target.clone(), q1 }; }

function tick(dt) {
  /*maj-positions*/ L.g.updateMatrixWorld(); // positions à jour pour les câbles, même sans nouvelle image
  /*legende-tick*/ try { legendTick(); } catch (e) { console.error(e); }
  /*liquide-vif*/ if (window.__LIQS) { for (const m of window.__LIQS) m.emissive.copy(m.color).multiplyScalar(0.45); }
  if ($("#overlay").hidden === false) return;
  ST.clk += dt;
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt);
  /*camera-suivi*/ if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); } // fin du geste : la caméra revient sur la vue de l'action en cours
  // temps du circuit : balayage ralenti (9 divisions en ≈ 3 s), le temps affiché est celui de la base de temps
  const A = ST.acq, rate = (A && !A.done ? A.win : 9 * TDIV[ST.ti]) / SWEEP; ST.tc += dt * rate * (window.__fast ? 20 : 1);
  if (A && !A.done && ST.tc - A.t0 >= A.win) { A.done = true; if (A.kind === "charge") { ST.chargeN++; showTable(); } log("info", (A.kind === "charge" ? "Charge" : "Décharge") + " enregistrée : la courbe reste en mémoire sur l'écran.", A.kind === "charge" ? "charge" : "dech"); }
  drawScreen();
  // afficheurs et boutons qui suivent l'état
  X.genLcd.set(ST.gen.on ? fmt(ST.gen.E, 1) : "", ST.gen.on ? "V" : ""); X.genLed.material.emissive.setHex(ST.gen.on ? 0x22ff55 : 0x000000);
  X.rLcd.set(ST.Rv ? String(ST.Rv) : "0", "Ω");
  const ease = (o, a) => { o.rotation.y += (a - o.rotation.y) * Math.min(1, dt * (window.__fast ? 99 : 8)); };
  ease(X.kE, -(ES.indexOf(ST.gen.E) - 1.5) * 0.7); const dg = String(ST.Rv).padStart(4, "0").slice(-4); X.kR.forEach((k, i) => ease(k, -(+dg[i] - 4.5) * 0.45));
  ease(X.kV, -(ST.vi - 1.5) * 0.7); ease(X.kT, -(ST.ti - 3) * 0.5);
  const ot = fVd(VDIV[ST.vi]) + "|" + fTd(TDIV[ST.ti]); if (X.oKey !== ot) { X.oKey = ot; [X.oVd, X.oTd].forEach((m, i) => { const cv = m.material.map.image, c = cv.getContext("2d"); c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = i ? "#e8eef6" : "#ffd23f"; c.font = "bold " + Math.round(cv.height * 0.7) + "px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ot.split("|")[i], cv.width / 2, cv.height / 2); m.material.map.needsUpdate = true; }); }
  rebuildCables();
  viewShift();
  updGuide();
}
function viewShift() { // le guide (ou la démo) couvre la gauche de l'écran : la vue est décalée pour centrer la paillasse dans la partie libre
  const e = !$("#instr").hidden ? $("#instr") : !$("#demo").hidden ? $("#demo") : null, W = window.innerWidth, H = window.innerHeight;
  const r = e && e.offsetWidth && e.offsetWidth < W * 0.6 ? e.getBoundingClientRect() : null, dx = r ? Math.round(r.right / 2) : 0, k = dx + "|" + W + "|" + H;
  if (k === L.vsK) return; L.vsK = k; if (dx) L.cam.setViewOffset(W, H, -dx, 0, W, H); else L.cam.clearViewOffset();
}
function placeLabels() {
  const box = $("#labels"), g = ST.cur, overlayUp = $("#overlay").hidden === false, showMain = g && ST.guide && !ST.demo && !overlayUp;
  const proj = (v) => { v.project(L.cam); return v.z > 1 ? null : [((v.x + 1) / 2) * window.innerWidth, ((1 - v.y) / 2) * window.innerHeight]; };
  if (!showMain) { box.innerHTML = ""; return; }
  if (!box.firstChild) box.innerHTML = '<div class="ring"></div><div class="chip"><span class="k"></span> <span class="v"></span></div>';
  const [ring, chip] = box.children, t = TOOLS[g.on], v = t ? t.anchor.clone() : null; if (t) t.obj.localToWorld(v); const p = v ? proj(v) : null;
  if (!p) ring.style.display = chip.style.display = "none";
  else { ring.style.display = chip.style.display = ""; ring.style.left = chip.style.left = p[0] + "px"; ring.style.top = chip.style.top = p[1] + "px"; chip.querySelector(".k").textContent = g.k; chip.querySelector(".v").textContent = g.v ? "· " + g.v : ""; }
}
function openPanel() {
  const C = capIn(), A = ST.acq;
  const rows = [["Générateur", ST.gen.on ? "allumé, E = " + ST.gen.E + " V" : "éteint (réglage " + ST.gen.E + " V)"], ["Conducteur ohmique", "R = " + fR(ST.Rv) + (ST.Rv ? " (± 1 %)" : " : à régler")], ["Condensateur", C ? C.t + (ST.capRev ? " — À L'ENVERS" : ", borne − côté B") : "aucun dans le support"],
    ["Interrupteur K", ["milieu (ouvert)", "position 1 (charge)", "position 2 (décharge)"][ST.K]], ["Tension u_C (en ce moment)", ST.capIn ? fmt(uNow(), 2) + " V" : "—"], ["Voie Y1", ST.probe === "C" ? "aux bornes du condensateur (A, B)" : ST.probe === "R" ? "aux bornes du conducteur ohmique" : "débranchée"],
    ["Oscilloscope", fVd(VDIV[ST.vi]) + " · " + fTd(TDIV[ST.ti])], ["Dernière acquisition", A ? (A.kind === "charge" ? "charge" : "décharge") + (A.done ? " (en mémoire)" : " (en cours)") : "aucune"], ["τ lu sur l'écran", ST.read ? fmt(ST.read.v, 2) + " ms" : "—"], ["Essai nº", String(ST.attempts)]];
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}

/* ------------------------------------------------------------ tableau des mesures : réglages et lecture (automatiques), calculs de l'élève */
const want = {
  a: () => (ST.gen.on ? r2(0.63 * ST.gen.E) : null),
  b: () => (ST.Rv && ST.capIn ? r2(ST.Rv * capOf(ST.capIn).c * 1000) : null),
  c: () => (ST.read && ST.ans.b != null ? r2((Math.abs(ST.read.v - ST.ans.b) / ST.ans.b) * 100) : null),
};
const LAB = { a: "u_C(τ) = 0,63 × E", b: "τ = R·C", c: "écart relatif" };
function checkAns(k, txt) {
  const w = want[k](), v = numIn(txt);
  if (w == null) { toast(k === "a" ? "Allume d'abord le générateur (E)." : k === "b" ? "Choisis d'abord R et le condensateur." : "Il faut τ lu sur l'écran et τ calculé.", "bad"); return false; }
  if (isNaN(v)) { toast("Écris un nombre, par exemple 3,78.", "bad"); return false; }
  if (Math.abs(v - w) <= 0.011) {
    ST.ans[k] = w; if (k === "b") { ST.ans.c = ST.ans.d = null; } if (k === "c") ST.ans.d = null;
    log("good", LAB[k] + " = " + fmt(w, 2) + (k === "a" ? " V" : k === "b" ? " ms" : " %") + ". Bravo !", k === "a" ? "read063" : k === "b" ? "tauCalc" : "ecart"); toast("✓ Bravo ! " + LAB[k] + " = " + fmt(w, 2), "good"); renderTable(); return true;
  }
  if (k === "b") { const C = capOf(ST.capIn), rc = ST.Rv * C.c, cu = ST.Rv * C.c * 1e6;
    if (Math.abs(v - cu) <= cu * 0.01 + 0.011 || Math.abs(v - cu * 1000) <= cu * 10) { ST.unitErr++; ST.miss.b++; log("warn", "τ = R·C refusé : " + String(txt).trim() + " (C laissée en µF).", "unitC"); toast("Refusé : convertis C en farad (" + C.t + " = " + C.t.replace(" µF", "") + " × 10⁻⁶ F).", "bad"); return false; }
    if (Math.abs(v - rc) <= rc * 0.01) { ST.miss.b++; toast("Refusé : c'est la valeur en seconde ; le tableau demande des millisecondes (× 1000).", "bad"); return false; } }
  ST.miss[k]++; log("warn", LAB[k] + " refusé : " + String(txt).trim() + ".", k === "a" ? "read063" : k === "b" ? "tauCalc" : "ecart"); toast("✗ Faux, refusé : recalcule (2 chiffres après la virgule).", "bad"); return false;
}
function checkD(v) {
  if (ST.ans.c == null) { toast("Calcule d'abord l'écart relatif.", "bad"); renderTable(); return; }
  const w = ST.ans.c < 10 ? "oui" : "non";
  if (v === w) { ST.ans.d = v; log("good", "Conclusion : " + (v === "oui" ? "la mesure confirme τ = R·C (écart de " + fmt(ST.ans.c, 2) + " %)." : "la mesure ne confirme pas τ = R·C : écart trop grand, cherche l'erreur de manipulation."), "conclusion"); toast("✓ Bravo ! Conclusion juste.", "good"); }
  else { ST.miss.d++; log("warn", "Conclusion refusée : compare l'écart relatif à 10 %.", "conclusion"); toast("Refusé : regarde ton écart relatif (moins de 10 % ?).", "bad"); }
  renderTable();
}
function renderTable() {
  const box = $("#tbl"); if (!box || !ST.ans) return;
  const a = document.activeElement, keep = a && a.tagName === "INPUT" && box.contains(a) ? { k: a.dataset.k, v: a.value } : null;
  const C = capIn(), rd = ST.read;
  const auto = (v, s) => `<td class="au">${v}${s ? "<small>" + s + "</small>" : ""}</td>`;
  const inp = (k, ph, unit) => ST.ans[k] != null ? `<td class="ok">${fmt(ST.ans[k], 2)} ${unit}<small>✓ Bravo !</small></td>` : want[k]() == null ? '<td class="na">—</td>' : `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-k="${k}" placeholder="${ph}"><button type="button" data-k="${k}" title="Valider">✓</button> ${unit}</td>`;
  const meth = rd ? { c063: "curseur à 0,63·E", c05: "curseur à E/2", tan: "tangente à l'origine" }[rd.m] : "";
  const d = ST.ans.d ? `<b style="color:var(--good)">${ST.ans.d === "oui" ? "oui, τ mesuré ≈ R·C" : "non, écart trop grand"} ✓</b>` : `<select data-d="1"${ST.ans.c == null ? " disabled" : ""}><option value="">choisis…</option><option value="oui">oui, τ mesuré ≈ R·C (écart &lt; 10 %)</option><option value="non">non, écart trop grand</option></select>`;
  box.innerHTML = `<table class="mt st"><tr><th>E (V)</th><th>R</th><th>C</th><th>Réglages de l'écran</th><th class="c">τ lu sur l'écran</th></tr>
  <tr>${auto(ST.gen.on ? fmt(ST.gen.E, 1) : "—", ST.gen.on ? "" : "générateur éteint")}${auto(ST.Rv ? fR(ST.Rv) : "—")}${auto(C ? C.t : "—", ST.capRev ? "à l'envers !" : "")}${auto(fVd(VDIV[ST.vi]), fTd(TDIV[ST.ti]))}${rd ? auto(fmt(rd.v, 2) + " ms", meth) : '<td class="na">—<small>curseurs de l\'écran</small></td>'}</tr></table>
  <table class="mt st"><tr><th>Calcul</th><th class="c">Ton résultat</th></tr>
  <tr><td><b>u_C(τ) = 0,63 × E</b></td>${inp("a", "0,63 × E", "V")}</tr>
  <tr><td><b>τ = R·C</b><small>R en Ω, C en F, résultat en ms</small></td>${inp("b", "R × C", "ms")}</tr>
  <tr><td><b>Écart relatif</b><small>|τ lu − τ calculé| ÷ τ calculé × 100</small></td>${inp("c", "écart", "%")}</tr>
  ${ST.readD ? `<tr><td>Option décharge : τ lu à 0,37·E</td>${auto(fmt(ST.readD.v, 2) + " ms")}</tr>` : ""}</table>
  <p class="cq" style="margin:4px 2px 2px;font-size:13.5px">Conclusion : la mesure confirme-t-elle τ = R·C ? ${d}</p>`;
  const sd = box.querySelector("select[data-d]"); if (sd) sd.onchange = () => sd.value && checkD(sd.value);
  box.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") submit(i); }));
  box.querySelectorAll("td.in button").forEach((b) => (b.onclick = () => submit(b.previousElementSibling)));
  if (keep) { const i = box.querySelector(`input[data-k="${keep.k}"]`); if (i) { i.value = keep.v; i.focus(); } }
}
function submit(inp) { const k = inp.dataset.k; if (!inp.value.trim()) return; if (!checkAns(k, inp.value)) { inp.value = ""; const td = inp.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; inp.focus(); } }
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }

/* ------------------------------------------------------------ bilan */
function evaluate() { /*fini*/
  if (!ST.chargeN) { toast("Fais d'abord une charge complète (K en position 1).", "bad"); return; }
  ST.fini = true; setTimeout(() => toast("Expérience finie : clique sur l'oscilloscope ou la plaque pour voir le résultat légendé.", "good"), 1200);
  const pts = [], calc = [], rd = ST.read, A = ST.acq;
  if (rd) {
    const C = capOf(rd.cap), tr = rd.tau * 1000, tn = rd.R * (C ? C.c : 0) * 1000, td = TDIV[rd.ti] * 1000;
    if (!rd.probe) pts.push("Aucune voie de l'oscilloscope n'était branchée pendant la charge : la lecture ne correspond à aucune courbe.");
    if (rd.probe === "R") pts.push("La voie Y1 était aux bornes du conducteur ohmique : l'écran montrait u_R(t), qui décroît, et non u_C(t) ; la masse n'était plus au point commun. Lecture fausse.");
    if (rd.u0r > 0.05) pts.push("Le condensateur n'avait pas été déchargé : u_C valait " + fmt(rd.u0r * rd.Ea, 2) + " V au départ au lieu de 0. Le niveau 0,63·E est atteint trop tôt" + (rd.m === "tan" ? " (la tangente, elle, reste juste)." : " : τ lu trop petit."));
    if (rd.rev) pts.push("Condensateur électrochimique branché à l'envers : il chauffe, la courbe plafonne vers 0,7·E au lieu de E.");
    if (!rd.R) pts.push("R = 0 Ω : charge quasi instantanée, τ ne peut pas se mesurer.");
    if (rd.m === "c05") pts.push("Lecture au niveau E/2 au lieu de 0,63·E : on lit τ·ln 2 ≈ 0,69·τ (≈ 30 % trop petit).");
    if (rd.tau > 0 && rd.win < 5 * rd.tau) pts.push("Base de temps trop rapide (" + fTd(TDIV[rd.ti]) + ") : seulement " + fmt(rd.win / rd.tau, 1) + "·τ après le déclenchement, la courbe est incomplète et le régime permanent n'apparaît pas (il faut ≈ 5τ).");
    if (rd.tau > 0 && rd.tau < 0.5 * TDIV[rd.ti]) pts.push("Base de temps trop lente (" + fTd(TDIV[rd.ti]) + ") : τ occupe moins d'une demi-division, la lecture est imprécise.");
    if (rd.sat) pts.push("Sensibilité verticale trop petite (" + fVd(VDIV[rd.vi]) + ") : la trace sort de l'écran, E n'est pas visible (courbe écrêtée).");
    if (rd.small) pts.push("Sensibilité verticale trop grande (" + fVd(VDIV[rd.vi]) + ") : E n'occupe que " + fmt(rd.Ea / VDIV[rd.vi], 1) + " division(s), lecture imprécise.");
    if (tr > 0 && Math.abs(rd.v - tr) / tr > 0.06 && !pts.length) pts.push("τ lu (" + fmt(rd.v, 2) + " ms) s'écarte de la valeur réelle du montage (" + fmt(tr, 2) + " ms).");
    ST.bil = { tr, tn, td };
  } else { pts.push("τ n'a pas été lu sur l'écran (curseur à 0,63·E ou tangente à l'origine)."); if (A && A.kind === "charge" && Math.abs(A.u0) > 0.05 * Math.max(A.Ea, 1)) pts.push("Le condensateur n'avait pas été déchargé avant la charge (u_C = " + fmt(A.u0, 2) + " V au départ)."); }
  if (ST.unitErr) pts.push("τ = R·C calculé avec C en µF sans conversion (" + ST.unitErr + " fois) : 1 µF = 10⁻⁶ F.");
  ["a", "b", "c"].forEach((k) => { if (ST.ans[k] == null) calc.push("À calculer : " + LAB[k] + "."); else if (ST.miss[k]) calc.push(LAB[k] + " : " + ST.miss[k] + " résultat(s) refusé(s) avant le bon."); });
  if (!ST.ans.d) calc.push("Conclusion à choisir dans le tableau."); else if (ST.miss.d) calc.push(ST.miss.d + " conclusion(s) refusée(s).");
  const ok = !pts.length, o = $("#overlay"), B = ST.bil || {}; o.hidden = false;
  const C = capIn();
  o.innerHTML = `<div class="card" style="max-width:880px"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · charge d'un condensateur (dipôle RC)</p><h1>${ok ? "Manipulations correctes : τ = R·C vérifiée" : "Manipulations à revoir"}</h1>
  <table class="mt"><tr><th>E</th><th>R</th><th>C</th><th>τ lu sur l'écran</th><th>τ = R·C (valeurs écrites)</th><th>τ réel du montage</th><th>Écart relatif</th></tr>
  <tr><td>${rd ? fmt(rd.Ea, 1) + " V" : "—"}</td><td>${rd ? fR(rd.R) : fR(ST.Rv)}</td><td>${rd && capOf(rd.cap) ? capOf(rd.cap).t : C ? C.t : "—"}</td><td>${rd ? fmt(rd.v, 2) + " ms" : "—"}</td><td>${ST.ans.b != null ? fmt(ST.ans.b, 2) + " ms ✓" : B.tn ? "à calculer" : "—"}</td><td>${B.tr ? fmt(B.tr, 2) + " ms" : "—"}</td><td>${ST.ans.c != null ? fmt(ST.ans.c, 2) + " % ✓" : "—"}</td></tr></table>
  <p style="font-size:13.5px;color:var(--muted)">La valeur réelle de C s'écarte de la valeur écrite (tolérance des condensateurs électrochimiques) : τ lu et R·C diffèrent de quelques pour cent même quand tout est juste.</p>
  ${calc.length ? "<p><b>Tableau :</b></p><ul>" + calc.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p><b>Tableau :</b> calculs et conclusion justes. Bravo !</p>"}
  ${WHY.bilan}
  ${pts.length ? "<p><b>Ce qui a faussé la mesure :</b></p><ul>" + [...new Set(pts)].map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation : condensateur déchargé avant la charge, bien orienté, voie Y1 à ses bornes avec la masse au point commun, sensibilités adaptées (courbe entière et grande), lecture à 0,63·E ou par la tangente.</p>"}
  <div class="row"><button class="btn" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="again" type="button">Tout remettre en ordre</button></div></div>`;
  $("#look").onclick = () => { o.hidden = true; }; $("#again").onclick = () => { o.hidden = true; resetState(); setGuide(ST.guide); };
}

/* ------------------------------------------------------------ démonstration automatique */
async function demoType(k, val) { $("#exao").hidden = false; ST.tblShown = true; renderTable(); const q = () => $(`#tbl input[data-k="${k}"]`); if (!q()) return; q().focus(); for (const ch of fmt(val, 2)) { const el = q(); if (!el || !ST.demo) return; el.value += ch; await demoWait(0.1); } await demoWait(0.4); if (q()) submit(q()); await demoWait(0.6); }
async function untilD(cond) { while (ST.demo && !cond()) await demoTick(); if (!ST.demo) throw DEMO_STOP; }
const DEMO = [
  { k: "Générateur", t: "On allume le générateur de tension continue et on règle E = 6 V.", why: "gen", cam: "gen", run: async () => { if (!ST.gen.on) doGen(true); await untilD(() => !isBusy()); if (ST.gen.E !== 6) setE(6); }, wait: 1 },
  { k: "Conducteur ohmique", t: "On affiche R = 1 kΩ sur la boîte de résistances.", why: "rbox", cam: "rbox", run: () => setR(1000), wait: 1 },
  { k: "Condensateur", t: "On lit l'étiquette du condensateur 4,7 µF puis on le place dans le support, borne − (bande blanche) du côté de la masse B.", why: "cap", cam: "caps", run: () => placeCap("C47"), wait: 1 },
  { k: "Voie Y1", t: "On branche la voie Y1 aux bornes du condensateur : pince rouge en A, pince noire (masse) en B, le point commun.", why: "probe", cam: "board", run: () => probeTo("C"), wait: 1 },
  { k: "Réglages de l'écran", t: "τ = R·C ≈ 4,7 ms, la charge dure ≈ 5τ ≈ 24 ms : base de temps 5 ms/div. E = 6 V : sensibilité 1 V/div.", why: "tdiv", cam: "osc", run: async () => { setV(1); await demoWait(0.8); setT(3); }, wait: 1.2 },
  { k: "Décharge d'abord", t: "Le condensateur a gardé une charge : on bascule K en position 2 et on attend que la trace revienne à zéro.", why: "discharge", cam: "scr", run: async () => { doK(2); await untilD(() => ST.acq && ST.acq.kind === "decharge" && ST.acq.done && Math.abs(uNow()) < 0.01 * ST.gen.E); }, wait: 1 },
  { k: "Charge", t: "K en position 1 : la courbe u_C(t) se trace, elle part de 0 et tend vers E = 6 V.", why: "charge", cam: "scr", run: async () => { doK(1); await untilD(() => acqDone("charge")); }, wait: 1.5 },
  { k: "Niveau 0,63·E", t: "Dans le tableau : u_C(τ) = 0,63 × 6 = 3,78 V.", why: "read063", cam: "scr", run: () => demoType("a", want.a()), wait: 0.8 },
  { k: "Lire τ", t: "On place le curseur au niveau 0,63·E : le curseur vertical à l'intersection donne τ.", why: "read063", cam: "scr", run: () => doCursor("c063"), wait: 2 },
  { k: "τ = R·C", t: "On calcule τ = R·C = 1000 × 4,7 × 10⁻⁶ = 4,7 × 10⁻³ s = 4,70 ms.", why: "tauCalc", cam: "scr", run: () => demoType("b", want.b()), wait: 0.8 },
  { k: "Comparer", t: "Écart relatif entre τ lu et τ calculé, puis conclusion : la mesure confirme τ = R·C.", why: "ecart", cam: "scr", run: async () => { await demoType("c", want.c()); renderTable(); await demoWait(0.5); checkD(ST.ans.c < 10 ? "oui" : "non"); }, wait: 1.5 },
  { k: "Bilan", t: "À t = τ, u_C = 0,63·E ; après ≈ 5τ le condensateur est chargé : τ = R·C.", why: "bilan", cam: "wide", run: evaluate, wait: 0.5 },
];
const demoTick = () => new Promise((r) => setTimeout(r, 100)).then(async () => { while (ST.demo && ST.demoPaused) await new Promise((r) => setTimeout(r, 100)); if (!ST.demo) throw DEMO_STOP; });
async function demoWait(s) { const t0 = performance.now(); while (ST.demo && ((performance.now() - t0) * demoMul() < s * 1000 || isBusy())) { await demoTick(); if (ST.demoSkip) { ST.demoSkip = false; break; } } if (!ST.demo) throw DEMO_STOP; }
/* ------------------------------------------------------------ démonstration pilotable (demande de l'enseignant, nov. 2026)
   « Vitesse » : ×1, ×2 ou ×4 (gestes, balayage de l'écran et pauses de la démo). « Étape suivante » : l'étape en cours se
   termine en accéléré (×12) pour que la paillasse reste cohérente, puis la démo reprend normalement. « Continuer moi-même » :
   la démo s'arrête, la paillasse reste dans l'état où elle est et le guide reprend pour la suite. */
const DEMO_STOP = {}; // levé par les attentes de la démo quand l'élève l'arrête
function demoMul() { return ST.demo ? (ST.demoFF ? 12 : ST.demoSpeed || 1) : 1; }
function demoButtons() {
  const b = $("#dSpeed"); if (!b || b.dataset.on) return; b.dataset.on = "1"; b.textContent = "Vitesse ×" + (ST.demoSpeed || 1);
  b.onclick = () => { const v = [1, 2, 4], k = (v.indexOf(ST.demoSpeed || 1) + 1) % v.length; ST.demoSpeed = v[k]; b.textContent = "Vitesse ×" + ST.demoSpeed; toast("Démonstration ×" + ST.demoSpeed + ".", ""); };
}
async function runDemo() {
  resetState(); $("#overlay").hidden = true; $("#panel").hidden = true; closeMenu(); ST.demo = true; ST.demoPaused = false; const d = $("#demo"); setGuide(true);
  try { for (let i = 0; i < DEMO.length && ST.demo; i++) {
    ST.demoFF = false;
    const s = DEMO[i]; d.querySelector(".n").textContent = "Démo " + (i + 1) + "/" + DEMO.length; d.querySelector(".k").textContent = s.k; d.querySelector(".t").textContent = s.t; d.querySelector(".w").innerHTML = s.why ? WHY[s.why] : ""; d.querySelector(".bar i").style.width = ((i + 1) / DEMO.length) * 100 + "%";
    if (!/demoType|demoSel/.test(String(s.run))) $("#exao").hidden = true; // le tableau ne cache plus l'écran de l'oscilloscope pendant les gestes ; il revient pour les calculs
    look(s.cam); await demoWait(1.6); if (!ST.demo) break;
    await s.run(); if (!ST.demo) break; while (ST.demo && isBusy()) await demoTick(); await demoWait(s.wait);
  } } catch (e) { if (e !== DEMO_STOP) console.error(e); } // démo arrêtée : l'étape en cours s'interrompt
  if (ST.demo) { ST.demo = false; setGuide(ST.guide); }
}
function stopDemo() { ST.demo = false; ST.demoPaused = false; setGuide(ST.guide); ST.demoFF = false; toast("Démo arrêtée : continue toi-même, la paillasse est dans l'état où la démo l'a laissée.", ""); }
$("#btnDemo").onclick = () => { if (ST.demo) stopDemo(); else runDemo(); };
$("#startDemo").onclick = runDemo;
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dQuit").onclick = stopDemo;
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); look("wide"); log("info", "Entrée au labo. Objectif : visualiser la charge d'un condensateur et mesurer la constante de temps τ du dipôle RC.", "circuit"); };
$("#reset").onclick = () => { resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); }; $("#btnTable").onclick = openTable;
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); resetState(); stepButtons(); cadrages(); demoButtons();
/*legendes-rc*/ // légendes : on nomme le matériel, les bornes, la trace et les repères de l'écran ; le résultat seulement après le bilan
{ const sp = (xp, yp) => gpos(X.lcdC, [(xp / CVW - 0.5) * SW, (0.5 - yp / CVH) * SH, 0.001]).toArray();
  const Y0 = GY + (NDY - GND) * DV, X0 = GX + TRIG * DV;
  LEGS.scr = [{ at: () => sp(GX + 6 * DV, GY + 2.2 * DV), t: "Trace de la voie Y1", m: () => (ST.acq && ST.acq.probe === "C" ? "tension aux bornes du condensateur" : ST.acq && ST.acq.probe === "R" ? "tension aux bornes du conducteur ohmique" : "voie non branchée"), c: "#c9a020", on: () => !!ST.acq },
    { at: () => sp(GX + 8, Y0), t: "Niveau zéro (masse)", m: "repère « 1 ▸ »", c: "#7a8a40" },
    { at: () => sp(X0, GY + 10), t: "Déclenchement", m: "instant du basculement de K (t = 0)", c: "#ff9f43" },
    { at: () => sp(GX + 1.5 * DV, CVH - 30), t: "Réglages", m: "sensibilité verticale · base de temps", c: "#5d6670" },
    { at: () => sp(GX + 10, GY + 0.5 * DV), t: "Curseurs", m: "niveau Y et instant Δt depuis le déclenchement", c: "#2aa8c8", on: () => !!ST.curs },
    { fin: true, at: () => sp(GX + 4 * DV, GY + 4 * DV), t: "Résultat", m: () => (ST.read ? "τ lu = " + fmt(ST.read.v, 2) + " ms · R·C = " + (ST.bil && ST.bil.tn ? fmt(ST.bil.tn, 2) : "—") + " ms" : "τ non lu"), c: "#1f7a4d" }];
  LEGS.board = [{ at: () => gpos(X.lever, [0, 0.032, 0]).toArray(), t: "Interrupteur K", m: "1 : charge · 2 : décharge", c: "#d8262b" },
    { at: () => [SOCK[0], SOCK[1] + 0.02, SOCK[2]], t: () => "Condensateur " + (capIn() ? capIn().t : ""), m: "électrochimique : bande blanche = borne −", c: "#1f4f9e", on: () => !!ST.capIn },
    { at: () => [PA[0], PA[1] + 0.014, PA[2]], t: "Borne A", m: "borne + du condensateur", c: "#d8262b" },
    { at: () => [PB[0], PB[1] + 0.014, PB[2]], t: "Borne B", m: "masse commune (borne − du générateur)", c: "#1d2836" },
    { at: () => bp(0.015, -0.075, BT + 0.01), t: "Vers le conducteur ohmique", m: "boîte de résistances", c: "#7a5a10" },
    { fin: true, at: () => [SOCK[0] - 0.03, SOCK[1] + 0.03, SOCK[2]], t: "Résultat", m: () => (ST.read ? "chargé sous E = " + fmt(ST.read.Ea, 0) + " V · τ lu = " + fmt(ST.read.v, 2) + " ms" : "charge à refaire"), c: "#1f7a4d" }];
  LEGS.gen = [{ at: () => gpos(X.gen, [-0.045, 0.09, 0.09]).toArray(), t: "Affichage de E", c: "#d8262b" }, { at: () => gpos(X.gen, [0.03, 0.035, 0.1]).toArray(), t: "Borne +", m: "vers K (position 1)", c: "#d8262b" }, { at: () => gpos(X.gen, [0.075, 0.035, 0.1]).toArray(), t: "Borne −", m: "masse commune", c: "#1d2836" }];
  LEGS.osc = [{ at: () => gpos(X.osc, [0.078, 0.138, 0.14]).toArray(), t: "Sensibilité verticale", m: "VOLTS/DIV", c: "#c9a020" }, { at: () => gpos(X.osc, [0.138, 0.138, 0.14]).toArray(), t: "Base de temps", m: "TIME/DIV", c: "#5d6670" }, { at: () => gpos(X.osc, [0.078, 0.062, 0.145]).toArray(), t: "Entrée de la voie Y1", m: "câble BNC", c: "#c9a020" }];
  RESVIEW.osc = RESVIEW.scr = RESVIEW.vdiv = RESVIEW.tdiv = "scr"; RESVIEW.board = RESVIEW.K = RESVIEW.probe = RESVIEW.C1 = RESVIEW.C22 = RESVIEW.C47 = RESVIEW.rbox = RESVIEW.gen = "board";
}
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, onClick, ST, evaluate, TOOLS, X, suggest, L, look, menuFor, doGen, setE, setR, placeCap, removeCap, flipCap, probeTo, setV, setT, doK, doCursor, checkAns, checkD, want, renderTable, runDemo, stopDemo, uNow, tauR, tauN, drawScreen, runQueue };
/* pas de mains gantées (demande de l'enseignant, nov. 2026) */
