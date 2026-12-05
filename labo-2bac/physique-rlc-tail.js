/* ============================================================ Physique · 2ᵉ Bac PC BIOF · Oscillations libres d'un circuit RLC série
   TP officiel du cadre de référence (CDR-PC-2015, annexe 2) « Oscillations libres dans un circuit RLC série », cours
   phys_ch8_circuit_RLC. Capacités du cadre visées : RLC1, RLC2, RLC4, RLC5 (et RLC8 en option).
   Montage : générateur de tension continue E ; interrupteur K à deux positions. Position 1 : le condensateur C se charge
   sous E (résistance de protection R₀ = 100 Ω soudée sur la plaque). Position 2 : le condensateur chargé se décharge dans
   la bobine (L, r) en série avec le conducteur ohmique R (boîte de résistances). La voie Y1 d'un oscilloscope numérique à
   mémoire visualise u_C(t), masse de l'oscilloscope au point commun B.
   Formules (cadre de référence 2BAC PC, écrites comme dans le cadre) :
     LC·d²u_C/dt² + (R + r)·C·du_C/dt + u_C = 0 ; circuit LC idéal : d²u_C/dt² + u_C/(LC) = 0 ;
     u_C(t) = U_m·cos(2πt/T₀ + φ) ; T₀ = 2π√(LC) (L en henry, C en farad) ; T ≈ T₀ pour un faible amortissement (admis) ;
     régimes : périodique (R + r = 0), pseudo-périodique, apériodique ; entretien : u_G = k·i, k = R + r → période T₀.
   Hors cadre (fiche circuit_RLC, décision du 15 nov. 2026) : régime critique, résistance critique, décrément : ni écrits ni dits.
   Modèle : solution exacte de l'équation différentielle par morceaux (u_C et i continus au basculement ; i = 0 dans la bobine
   quand K quitte la position 2). Le cas limite entre les deux régimes est simplement compté « apériodique ».
   Constantes (catalogues de matériel de lycée) : boîte de résistances à décades ± 1 % ; bobines 100 mH (r ≈ 10 Ω) et
   400 mH (r ≈ 30 Ω), condensateurs non polarisés (film polyester) 1 µF, 2,2 µF, 4,7 µF. Aléa pédagogique : L et C réelles
   tirées dans ± 5 % de la valeur écrite, r de la bobine tirée dans ± 15 % ; les valeurs réelles restent cachées.
   Oscilloscope : 10 × 8 divisions, masse au milieu de l'écran (u_C change de signe), déclenchement au basculement de K
   (repère à 1 division du bord gauche) ; curseurs au 1/25 de division ; repérer à l'œil le sommet d'une courbe arrondie
   donne une erreur de ± 0,12 division (± 0,4 division si la trace est écrêtée) : mesurer sur plusieurs pseudo-périodes
   divise l'erreur relative sur T. Simplification signalée : le balayage est ralenti (9 divisions en ≈ 3,5 s) pour que la
   courbe se trace sous les yeux ; le temps affiché (ms) est celui du circuit. Générateur d'entretien (option) : sortie
   saturée à ± 13 V (amplificateur alimenté en ± 15 V). */
const RS = [0, 10, 20, 50, 100, 200, 500, 1000, 2000]; // Ω, boîte de résistances
const CAPS = [{ n: "C1", c: 1e-6, t: "1 µF" }, { n: "C22", c: 2.2e-6, t: "2,2 µF" }, { n: "C47", c: 4.7e-6, t: "4,7 µF" }];
const BOBS = [{ n: "B1", L: 0.1, t: "100 mH", r0: 10, sp: "500 spires" }, { n: "B4", L: 0.4, t: "400 mH", r0: 30, sp: "1000 spires" }];
const ES = [4, 6, 8, 12]; // V
const VDIV = [0.5, 1, 2, 5]; // V/div
const TDIV = [0.0005, 0.001, 0.002, 0.005, 0.01]; // s/div
const NDX = 10, NDY = 8, TRIG = 1, GND = 4, SWEEP = 3.5, R0 = 100, USAT = 13; // écran ; masse au milieu ; balayage ralenti (s) ; protection (Ω) ; saturation (V)
const GEN = { x: -0.6, z: -0.16 }, RB = { x: -0.3, z: -0.17 }, BD = { x: 0.02, z: 0.0 }, BT = 0.014, OSC = { x: 0.47, z: -0.17 }, TRAY = { x: -0.3, z: 0.13 }, ENT = { x: 0.17, z: -0.205 };
const BOBH = { B1: [0.1, 0.0, 0.2], B4: [0.19, 0.0, 0.2] }; // place des bobines sur la paillasse
const bp = (lx, lz, y = BT) => [BD.x + lx, y, BD.z + lz]; // point sur la plaque de montage (repère de la paillasse)
const SOCK = bp(0.11, 0.005), PA = bp(0.11, -0.05), PB = bp(0.11, 0.06), BSOCK = bp(0.014, 0.05);
const RT = [[RB.x + 0.045, 0.07, RB.z + 0.04], [RB.x + 0.08, 0.07, RB.z + 0.04]]; // bornes de la boîte de résistances
const SW = 0.17, SH = 0.139, CVW = 880, CVH = 720, GX = 40, GY = 16, DV = 80; // écran de l'oscilloscope (m) et sa texture (px)
const capOf = (n) => CAPS.find((c) => c.n === n), bobOf = (n) => BOBS.find((b) => b.n === n);
const fR = (R) => (R >= 1000 ? ((R / 1000) % 1 ? fmt(R / 1000, 1) : String(R / 1000)) + " kΩ" : R + " Ω");
const fVd = (v) => (v < 1 ? "0,5" : String(v)) + " V/div";
const fTd = (t) => (t < 0.001 ? fmt(t * 1000, 1) : String(Math.round(t * 1000))) + " ms/div";
const fHalf = (n) => (n % 1 ? fmt(n, 1) : String(n));
const r2 = (x) => Math.round(x * 100) / 100;
const numIn = (txt) => { const v = String(txt).replace(/\s/g, "").replace(",", "."); return /^[-+]?\d*\.?\d+$/.test(v) ? parseFloat(v) : NaN; };
function post(parent, x, y, z, col, flat = true) { // borne de connexion (douille 4 mm)
  const p = new THREE.Group(); p.position.set(x, y, z); parent.add(p); if (!flat) p.rotation.x = Math.PI / 2;
  cyl(0.0058, 0.0062, 0.006, std(col, 0.4), p, 0, 0.003, 0, 20); cyl(0.0045, 0.0045, 0.006, std(col, 0.35), p, 0, 0.009, 0, 20);
  cyl(0.0019, 0.0019, 0.0125, M.chrome || std(0xdddddd, 0.2, 1), p, 0, 0.007, 0, 10); return p;
}
function tubeAlong(m, pts, r) { if (m.geometry) m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 8, false); }
const pr = (w, h, par, x, y, z, lines, ...r) => print(w, h, par, x, y, z, lines.map((l) => Object.assign({}, l, { s: Math.min(l.s || 0.42, (0.92 * w) / (0.6 * Math.max(1, l.t.length) * h)) })), ...r); // texte ramené à la largeur de la plaque
function keyF(parent, w, h, x, y, z, label, mat) { const k = rbox(w, h, 0.006, 0.0015, mat, parent, x, y, z); pr(w * 0.9, h * 0.6, k, 0, 0, 0.0032, [{ t: label, b: true, s: 0.95, c: "#f1f1ee" }]); return k; }
let g0 = null; // groupe de la paillasse (pour les objets mobiles)
function capMesh(C) { // condensateur non polarisé (film polyester), boîtier jaune : u_C change de signe, un électrochimique ne convient pas
  const k = new THREE.Group(); g0.add(k);
  for (const s of [-1, 1]) cyl(0.0006, 0.0006, 0.008, M.chrome, k, s * 0.008, 0.004, 0, 8);
  rbox(0.028, 0.022, 0.013, 0.003, std(0xe2b21c, 0.45), k, 0, 0.007 + 0.011, 0);
  pr(0.026, 0.014, k, 0, 0.019, 0.0067, [{ t: C.t, b: true, s: 0.5, c: "#1d2836" }, { t: "100 V ~ · MKT", s: 0.3, c: "#3b3320" }]);
  const hit = box(0.04, 0.04, 0.03, new THREE.MeshBasicMaterial({ visible: false }), k, 0, 0.02, 0); hit.castShadow = false;
  return k;
}
function bobMesh(B) { // bobine sur carcasse plastique : deux joues, enroulement de cuivre, deux bornes sur le dessus, plaque signalétique
  const k = new THREE.Group(); g0.add(k); const jo = std(0x2b2f35, 0.5);
  cyl(0.036, 0.036, 0.006, jo, k, 0, 0.003, 0, 40); cyl(0.036, 0.036, 0.006, jo, k, 0, 0.065, 0, 40); cyl(0.012, 0.012, 0.07, jo, k, 0, 0.035, 0, 20);
  const tex = canvasTex(512, 128, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9c5420"); gr.addColorStop(0.5, "#d98c4a"); gr.addColorStop(1, "#8a4618"); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.strokeStyle = "rgba(60,25,5,.55)"; x.lineWidth = 1.5; for (let i = 0; i < w; i += 4) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 3, h); x.stroke(); } });
  cyl(0.031, 0.031, 0.056, std(0xffffff, 0.32, 0.75, { map: tex }), k, 0, 0.035, 0, 48);
  post(k, -0.022, 0.068, 0, 0xd8262b); post(k, 0.022, 0.068, 0, 0x1a1a1c);
  const pl = rbox(0.046, 0.026, 0.002, 0.002, std(0xf3f2ec, 0.6), k, 0, 0.035, 0.0322);
  pr(0.044, 0.024, pl, 0, 0, 0.0012, [{ t: "L = " + B.t, b: true, s: 0.34, c: "#1d2836" }, { t: "r ≈ " + B.r0 + " Ω · " + B.sp, s: 0.22, c: "#4a5360" }]);
  const hit = cyl(0.045, 0.045, 0.09, new THREE.MeshBasicMaterial({ visible: false }), k, 0, 0.045, 0, 12); hit.castShadow = false;
  return k;
}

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
  // --- plaque de montage : schéma imprimé, bornes, interrupteur K, supports du condensateur et de la bobine
  const Bd = new THREE.Group(); Bd.position.set(BD.x, 0, BD.z); g.add(Bd); X.board = Bd;
  rbox(0.3, BT, 0.2, 0.004, std(0xf3f2ec, 0.6), Bd, 0, BT / 2, 0);
  const sch = mesh(new THREE.PlaneGeometry(0.296, 0.196), std(0xffffff, 0.7, 0, { map: canvasTex(1184, 784, drawSchematic) }), Bd, 0, BT + 0.0006, 0); sch.rotation.x = -Math.PI / 2; sch.castShadow = false;
  [[-0.125, -0.06, 0xd8262b], [-0.125, 0.065, 0x1a1a1c], [-0.02, -0.075, 0x8a9099], [0.05, -0.075, 0x8a9099], [0.11, -0.05, 0xd8262b], [0.11, 0.06, 0x1a1a1c], [0.05, -0.035, 0x8a9099], [0.05, 0.012, 0x8a9099]].forEach((q) => post(Bd, q[0], BT, q[1], q[2]));
  rbox(0.034, 0.006, 0.022, 0.002, std(0x1b1d20, 0.5), Bd, 0.11, BT + 0.003, 0.005);
  cyl(0.04, 0.04, 0.003, std(0x1b1d20, 0.5), Bd, 0.014, BT + 0.0015, 0.05, 40);
  const K = new THREE.Group(); K.position.set(-0.06, BT, 0.01); Bd.add(K);
  rbox(0.05, 0.014, 0.03, 0.003, std(0x1b1d20, 0.5), K, 0, 0.007, 0); for (const sx of [-1, 0, 1]) cyl(0.0022, 0.0022, 0.003, M.chrome, K, sx * 0.018, 0.0155, -0.009, 10);
  const lev = new THREE.Group(); lev.position.set(0, 0.014, 0.004); K.add(lev); X.lever = lev;
  cyl(0.0055, 0.0055, 0.006, M.chrome, lev, 0, 0.002, 0, 16).rotation.z = Math.PI / 2; rod([0, 0, 0], [0, 0.03, 0], 0.0018, M.chrome, lev); sph(0.0048, std(0xd8262b, 0.4), lev, 0, 0.032, 0);
  box(0.07, 0.05, 0.045, new THREE.MeshBasicMaterial({ visible: false }), K, 0, 0.025, 0).castShadow = false;
  tool("board", Bd, [0, 0.07, 0]); tool("K", K, [0, 0.06, 0]);
  // fils de connexion (courbés) : générateur → plaque, plaque → boîte de résistances, plaque → générateur d'entretien
  const wr = std(0xd8262b, 0.5), wb = std(0x1a1a1c, 0.5), wy = std(0xe0b020, 0.5), wg = std(0x2e8b57, 0.5);
  wire([GEN.x + 0.03, 0.035, GEN.z + 0.1], [BD.x - 0.125, BT + 0.012, BD.z - 0.06], wr, g, 0.02, 0.0022);
  wire([GEN.x + 0.075, 0.035, GEN.z + 0.1], [BD.x - 0.125, BT + 0.012, BD.z + 0.065], wb, g, 0.02, 0.0022);
  wire([BD.x - 0.02, BT + 0.012, BD.z - 0.075], RT[0].map((v, i) => (i === 1 ? v + 0.012 : v)), wy, g, -0.03, 0.0022);
  wire([BD.x + 0.05, BT + 0.012, BD.z - 0.075], RT[1].map((v, i) => (i === 1 ? v + 0.012 : v)), wy, g, -0.05, 0.0022);
  // --- générateur d'entretien (option) : délivre u_G = k·i ; k réglable ; en service ou court-circuité
  const N = new THREE.Group(); N.position.set(ENT.x, 0, ENT.z); g.add(N); X.ent = N;
  rbox(0.13, 0.06, 0.09, 0.006, std(0x2f6b4f, 0.5), N, 0, 0.033, 0); feet(N, 0.1, 0.06);
  rbox(0.124, 0.054, 0.003, 0.003, std(0x1d2126, 0.5), N, 0, 0.033, 0.0455);
  rbox(0.05, 0.02, 0.003, 0.002, M.lcdBezel, N, -0.03, 0.044, 0.047); X.entLcd = lcd(0.046, 0.016, N, -0.03, 0.044, 0.0487, "#8ef58b", "#07110a"); X.entLcd.set("0", "Ω");
  X.kK = knobDial(N, 0.035, 0.044, 0.047, 0.011, M.black); X.entLed = sph(0.0028, std(0x113311, 0.4, 0, { emissive: 0x000000 }), N, -0.052, 0.018, 0.047);
  pr(0.11, 0.009, N, 0, 0.0115, 0.0472, [{ t: "GÉNÉRATEUR D'ENTRETIEN · u_G = k·i", b: true, s: 0.62, c: "#e8eef6" }]);
  pr(0.05, 0.008, N, -0.03, 0.058, 0.0472, [{ t: "k (Ω)", b: true, s: 0.7, c: "#e8eef6" }]); pr(0.03, 0.008, N, -0.03, 0.024, 0.0472, [{ t: "EN SERVICE", b: true, s: 0.55, c: "#cfe8da" }]);
  wire([ENT.x - 0.04, 0.02, ENT.z + 0.045], [BD.x + 0.05, BT + 0.012, BD.z - 0.035], wg, g, -0.03, 0.002);
  wire([ENT.x - 0.02, 0.02, ENT.z + 0.045], [BD.x + 0.05, BT + 0.012, BD.z + 0.012], wg, g, -0.04, 0.002);
  tool("ent", N, [0, 0.09, 0]);
  // --- boîte de condensateurs (trois valeurs, non polarisés)
  const T = new THREE.Group(); T.position.set(TRAY.x, 0, TRAY.z); g.add(T);
  rbox(0.17, 0.012, 0.075, 0.004, std(0xe9e4d6, 0.6), T, 0, 0.006, 0);
  pr(0.16, 0.017, T, 0, 0.0122, 0.0275, [{ t: "CONDENSATEURS NON POLARISÉS", b: true, s: 0.42, c: "#1d2836" }, { t: "film polyester · u_C peut changer de signe", s: 0.34, c: "#4a5360" }]).rotation.x = -Math.PI / 2;
  X.caps = {}; CAPS.forEach((C, k) => { const m = capMesh(C); m.position.set(TRAY.x - 0.05 + k * 0.05, 0.006, TRAY.z - 0.008); X.caps[C.n] = m; tool(C.n, m, [0, 0.05, 0]); m.userData.home = m.position.clone();
    pr(0.04, 0.011, T, -0.05 + k * 0.05, 0.0122, 0.0105, [{ t: C.t, b: true, s: 0.9, c: "#1d2836" }]).rotation.x = -Math.PI / 2; });
  // --- bobines (L, r)
  X.bobs = {}; BOBS.forEach((Bo) => { const m = bobMesh(Bo); m.position.set(...BOBH[Bo.n]); X.bobs[Bo.n] = m; tool(Bo.n, m, [0, 0.1, 0]); m.userData.home = m.position.clone(); });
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
  X.clipR = clip(0xd8262b); X.clipB = clip(0x1a1a1c); X.clipHome = [[0.28, 0.0048, 0.12], [0.33, 0.0048, 0.13]];
  X.cab = [std(0x16181b, 0.6), std(0xd8262b, 0.5), std(0x1a1a1c, 0.5)].map((m) => { const c = mesh(new THREE.BufferGeometry(), m, g); c.castShadow = false; c.userData.tool = "probe"; return c; });
  tool("probe", X.clipR, [0, 0.07, 0]); X.clipB.traverse((o) => (o.userData.tool = "probe"));
  // --- cahier de TP
  const cah = rbox(0.21, 0.008, 0.27, 0.002, std(0x2c5f9e, 0.6), g, 0.64, 0.004, 0.19); cah.rotation.y = -0.08;
  pr(0.19, 0.25, cah, 0, 0.0045, 0, [{ t: "TP · Oscillations libres RLC série", b: true, s: 0.042, y: 0.07 }, { t: "décharge de C dans la bobine (L, r) et R", s: 0.032, y: 0.14 }, { t: "LC·d²u_C/dt² + (R + r)·C·du_C/dt + u_C = 0", b: true, s: 0.03, y: 0.23 }, { t: "T₀ = 2π√(LC)", b: true, s: 0.042, y: 0.32 }, { t: "L en H, C en F, T₀ en s", s: 0.032, y: 0.39 }, { t: "faible amortissement : T ≈ T₀", s: 0.032, y: 0.47 }, { t: "régimes : pseudo-périodique, apériodique", s: 0.03, y: 0.55 }, { t: "mesurer T sur plusieurs pseudo-périodes", s: 0.03, y: 0.63 }, { t: "entretien : u_G = k·i ; k = R + r", s: 0.03, y: 0.71 }, { t: "1 mH = 10⁻³ H · 1 µF = 10⁻⁶ F", s: 0.032, y: 0.8 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  glassEdges(g);
}
function drawSchematic(x, w, h) {
  const P = (lx, lz) => [((lx + 0.148) / 0.296) * w, ((lz + 0.098) / 0.196) * h];
  x.fillStyle = "#f3f2ec"; x.fillRect(0, 0, w, h); x.strokeStyle = "#c9c5b8"; x.lineWidth = 2; for (let i = 0; i < w; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j < h; j += 40) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
  const path = (pts, col = "#2b3a4a") => { x.strokeStyle = col; x.lineWidth = 10; x.lineJoin = "round"; x.beginPath(); pts.forEach((p, i) => { const q = P(p[0], p[1]); if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.stroke(); };
  path([[-0.125, -0.06], [-0.1, -0.06], [-0.1, 0.001], [-0.078, 0.001]], "#c0392b"); // E+ → R₀ → K1
  path([[-0.06, -0.006], [-0.06, -0.092], [0.135, -0.092], [0.135, -0.05], [0.11, -0.05]], "#c0392b"); // commun de K → A (borne du condensateur)
  path([[-0.042, 0.001], [-0.02, 0.001], [-0.02, -0.075]]); // K2 → R
  path([[0.05, -0.075], [0.05, -0.035]]); path([[0.05, 0.012], [0.05, 0.05], [0.014, 0.05]]); // R → G → bobine
  path([[0.014, 0.05], [-0.04, 0.05], [-0.04, 0.085], [-0.125, 0.085], [-0.125, 0.065]], "#1d2836"); // bobine → masse
  path([[-0.04, 0.085], [0.135, 0.085], [0.135, 0.06], [0.11, 0.06]], "#1d2836"); // masse commune → B
  x.fillStyle = "#f3f2ec"; x.strokeStyle = "#2e8b57"; x.lineWidth = 6; const g1 = P(0.035, -0.03), g2 = P(0.065, 0.007); x.fillRect(g1[0], g1[1], g2[0] - g1[0], g2[1] - g1[1]); x.strokeRect(g1[0], g1[1], g2[0] - g1[0], g2[1] - g1[1]);
  const r1 = P(-0.112, -0.068), r2p = P(-0.088, -0.052); x.fillRect(r1[0], r1[1], r2p[0] - r1[0], r2p[1] - r1[1]); x.strokeStyle = "#7a5a10"; x.strokeRect(r1[0], r1[1], r2p[0] - r1[0], r2p[1] - r1[1]);
  const T = (t, lx, lz, s = 34, c = "#1d2836") => { const q = P(lx, lz); x.fillStyle = c; x.font = `bold ${s}px Arial`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, q[0], q[1]); };
  T("E (+)", -0.125, -0.038, 32, "#c0392b"); T("R₀", -0.1, -0.078, 30, "#7a5a10"); T("masse (−)", -0.1, 0.072, 28); T("K", -0.06, 0.045, 44); T("1", -0.084, 0.03, 40, "#c0392b"); T("2", -0.036, 0.03, 40);
  T("vers R", -0.003, -0.058, 28); T("R", 0.015, -0.088, 34, "#7a5a10"); T("G", 0.05, -0.012, 34, "#2e8b57"); T("entretien", 0.085, -0.012, 24, "#2e8b57");
  T("bobine (L, r)", 0.014, 0.094, 26, "#7a4a10"); T("A", 0.112, -0.07, 40, "#c0392b"); T("B", 0.112, 0.08, 40); T("C", 0.138, 0.005, 40, "#1f4f9e");
}

/* ------------------------------------------------------------ état physique */
const ST = {};
const capIn = () => (ST.capIn ? capOf(ST.capIn) : null), bobIn = () => (ST.bobIn ? bobOf(ST.bobIn) : null);
const realC = () => (ST.capIn ? capOf(ST.capIn).c * ST.dC[ST.capIn] : 0), realL = () => (ST.bobIn ? bobOf(ST.bobIn).L * ST.dL[ST.bobIn] : 0), realr = () => (ST.bobIn ? ST.rB[ST.bobIn] : 0);
const Rtot = () => ST.Rv * ST.dR + realr() - (ST.ent.on ? ST.ent.k : 0); // résistance totale du circuit de décharge (le générateur d'entretien retranche k)
const Ea = () => (ST.gen.on ? ST.gen.E : 0);
const segAt = (t) => { const S = ST.segs; for (let i = S.length - 1; i >= 0; i--) if (S[i].ts <= t) return S[i]; return S[0]; };
function solve(s, t) { // [u_C, i] à l'instant t dans le morceau s (solution exacte)
  const d = Math.max(0, t - s.ts);
  if (s.m === "h") return [s.u0, 0];
  if (s.m === "c") { const e = Math.exp(-d / s.tau); return [s.E + (s.u0 - s.E) * e, (-s.C * (s.u0 - s.E) / s.tau) * e]; }
  const a = s.Rt / (2 * s.L), w0 = 1 / Math.sqrt(s.L * s.C), v0 = s.i0 / s.C, u0 = s.u0; let u, du; // LC·u'' + Rt·C·u' + u = 0
  if (a * a < w0 * w0 * (1 - 1e-9)) { const w = Math.sqrt(w0 * w0 - a * a), A = u0, B = (v0 + a * u0) / w, e = Math.exp(-a * d), c = Math.cos(w * d), sn = Math.sin(w * d); u = e * (A * c + B * sn); du = e * ((-a * A + w * B) * c + (-a * B - w * A) * sn); }
  else if (a * a > w0 * w0 * (1 + 1e-9)) { const q = Math.sqrt(a * a - w0 * w0), s1 = -a + q, s2 = -a - q, c1 = (v0 - s2 * u0) / (s1 - s2), c2 = u0 - c1, e1 = Math.exp(s1 * d), e2 = Math.exp(s2 * d); u = c1 * e1 + c2 * e2; du = s1 * c1 * e1 + s2 * c2 * e2; }
  else { const e = Math.exp(-a * d), B = v0 + a * u0; u = (u0 + B * d) * e; du = (B - a * (u0 + B * d)) * e; }
  if (s.Rt < 0 && Math.abs(u) > USAT) u = Math.sign(u) * USAT; // générateur d'entretien saturé (amplitude limitée)
  return [u, s.C * du];
}
const uAt = (t) => solve(segAt(t), t)[0];
const uNow = () => solve(ST.segs[ST.segs.length - 1], ST.tc)[0];
const vProbe = (t, probe) => (probe === "C" ? uAt(t) : 0);
function newSeg(u0) { // nouvel état du circuit (K, E, R, L, C, k changés) : u_C est continue, i aussi tant que la bobine reste dans le circuit
  const last = ST.segs[ST.segs.length - 1], st = solve(last, ST.tc), u = u0 != null ? u0 : st[0], C = realC(); let s;
  if (!ST.capIn) s = { m: "h", u0: 0 };
  else if (ST.K === 1) s = { m: "c", u0: u, E: Ea(), tau: R0 * C, C };
  else if (ST.K === 2 && ST.bobIn) s = { m: "o", u0: u, i0: last.m === "o" && u0 == null ? st[1] : 0, L: realL(), C, Rt: Rtot() };
  else s = { m: "h", u0: u };
  s.ts = ST.tc; s.K = ST.K; ST.segs.push(s); if (ST.segs.length > 60) ST.segs.splice(0, ST.segs.length - 60);
}
function regOf(A) { // régime réellement observé pendant une décharge : "pseudo", "aper", "per", "amp" (amplitude qui croît), "aucun"
  if (!A || A.kind !== "decharge") return null;
  if (!A.cap || !A.bob || !A.probe || Math.abs(A.u0) < 0.05 * Math.max(A.Ea, 1)) return "aucun";
  const a = A.Rt / (2 * A.L), w0 = 1 / Math.sqrt(A.L * A.C);
  if (a >= w0) return "aper";
  if (a * A.win < -0.1) return "amp";
  if (Math.abs(a) * A.win < 0.1) return "per";
  return "pseudo";
}
const Tpseudo = (A) => { const a = A.Rt / (2 * A.L), w0 = 1 / Math.sqrt(A.L * A.C); return a < w0 ? (2 * Math.PI) / Math.sqrt(w0 * w0 - a * a) : null; };
const REGN = { pseudo: "pseudo-périodique", aper: "apériodique", per: "périodique", amp: "amplitude qui augmente", aucun: "pas d'oscillation" };
function resetState() { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; }
  Object.assign(ST, { q: [], busy: false, ev: [], flags: {}, attempts: (ST.attempts || 0) + 1, demo: false, cur: null, guide: ST.guide == null ? true : ST.guide, clk: 0,
    gen: { on: false, E: 6 }, Rv: 0, capIn: null, bobIn: null, capU: {}, K: 0, probe: null, vi: 0, ti: 0, touchV: false, touchT: false, ent: { on: false, k: 0 },
    tc: 0, segs: [], acq: null, acqN: 0, curs: null, read: null, chargeN: 0, dechN: 0, obs: [], hist: { noCharge: 0, Kmid: 0, Rbig: 0, noBob: 0, single: 0 },
    ans: { n: null, T: null, T0: null, ec: null, d: null, reg: {}, inR: null, inLC: null }, miss: { n: 0, T: 0, T0: 0, ec: 0, d: 0, reg: 0, inR: 0, inLC: 0 }, unitErr: 0, halfErr: 0, tblShown: false, camNext: null,
    dR: 1 + (Math.random() - 0.5) * 0.02, dC: {}, dL: {}, rB: {} });
  CAPS.forEach((C) => { ST.dC[C.n] = 1 + (Math.random() - 0.5) * 0.1; ST.capU[C.n] = 0; });
  BOBS.forEach((B) => { ST.dL[B.n] = 1 + (Math.random() - 0.5) * 0.1; ST.rB[B.n] = Math.round(B.r0 * (0.85 + Math.random() * 0.3) * 10) / 10; });
  ST.segs.push({ ts: 0, m: "h", u0: 0, K: 0 });
  if (!X.gen) return;
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); }
  X.lever.rotation.set(0, 0, 0); X.clipB.position.set(...X.clipHome[1]); X.clipB.rotation.set(0, 0, Math.PI / 2); X.clipR.position.set(...X.clipHome[0]); X.clipR.rotation.set(0, 0, Math.PI / 2); X.cabKey = "";
  if (L.ctl) L.ctl.enabled = true; X.scr.key = "";
  $("#events").innerHTML = ""; renderTable();
}

/* ------------------------------------------------------------ explications */
const WHY = {
  circuit: `<p>Le condensateur est d'abord <b>chargé</b> sous la tension E (K en position 1). En position 2, il se <b>décharge</b> dans la bobine (L, r) en série avec le conducteur ohmique R : l'énergie passe du condensateur à la bobine et revient, u_C change de signe. Ce sont des <b>oscillations électriques libres</b>, amorties par la résistance totale R + r.</p><p class="eq">LC·d²u_C/dt² + (R + r)·C·du_C/dt + u_C = 0</p>`,
  gen: `<p>Le <b>générateur de tension continue</b> sert seulement à charger le condensateur (K en position 1), à travers la résistance de protection R₀ soudée sur la plaque. En position 2, il n'est plus dans le circuit : les oscillations sont <b>libres</b>.</p>`,
  rbox: `<p>La <b>boîte de résistances</b> est le conducteur ohmique R du circuit de décharge. La résistance totale est R + r (r : résistance de la bobine). Plus elle est grande, plus les oscillations s'amortissent vite ; au-delà d'une certaine valeur, il n'y a plus d'oscillation : régime <b>apériodique</b>.</p>`,
  bob: `<p>La <b>bobine</b> est caractérisée par son inductance L (écrite sur la plaque, en millihenry : 1 mH = 10⁻³ H) et sa résistance interne r. Dans la bobine l'intensité i est continue : juste après le basculement en position 2, i = 0.</p><p class="eq">u_b = L·di/dt + r·i</p>`,
  cap: `<p>Le <b>condensateur</b> est non polarisé (film polyester) : pendant les oscillations u_C devient négative, un condensateur électrochimique serait abîmé. Sa capacité est écrite sur le boîtier (1 µF = 10⁻⁶ F) ; la valeur réelle peut s'écarter de quelques pour cent.</p>`,
  probe: `<p>La <b>voie Y1</b> se branche aux bornes du condensateur : pince rouge (signal) en A, pince noire (masse de l'oscilloscope) en B, le <b>point commun</b> relié à la borne − du générateur. L'écran montre u_C(t).</p>`,
  vdiv: `<p><b>Sensibilité verticale</b> (V/div) : la masse est au milieu de l'écran, car u_C prend des valeurs positives et négatives entre + E et − E ; il reste 4 divisions de chaque côté. On choisit la plus petite sensibilité pour laquelle E tient dans ces 4 divisions. Trop petite : les sommets sont coupés (trace écrêtée), on les repère mal. Trop grande : la courbe est minuscule.</p>`,
  tdiv: `<p><b>Base de temps</b> (ms/div) : on estime T₀ = 2π√(LC) ; l'écran (9 divisions après le déclenchement) doit montrer <b>plusieurs pseudo-périodes</b> (au moins 3 ou 4), chacune occupant plus d'une division. Trop rapide : moins de deux oscillations, impossible de mesurer sur plusieurs. Trop lente : les oscillations sont tassées, chaque pseudo-période fait moins d'une division.</p>`,
  charge: `<p>K en position 1 : le condensateur se <b>charge</b> sous la tension E (à travers R₀, la charge est très rapide). On attend que u_C = E avant de basculer : c'est la condition initiale u_C(0) = E.</p>`,
  decharge: `<p>K en position 2 : le condensateur chargé se décharge dans la bobine et R. L'oscilloscope déclenche au basculement et mémorise la courbe (balayage ralenti ici). À t = 0, i = 0 (continuité dans la bobine) : u_C part de E avec une tangente horizontale, puis <b>oscille</b> en changeant de signe, avec une amplitude qui diminue.</p>`,
  noCharge: `<p><b>Condensateur non chargé</b> : en position 2, il n'a aucune énergie à échanger avec la bobine, la trace reste sur la masse, il n'y a pas d'oscillation. Il faut d'abord K en position 1 (générateur allumé) et attendre u_C = E.</p>`,
  Kmid: `<p><b>K au milieu</b> : le circuit est ouvert. Le condensateur garde sa charge, la trace reste horizontale : il n'y a ni charge ni décharge. Pour observer les oscillations, K doit être basculé franchement en position 2.</p>`,
  noBob: `<p>Pas de bobine dans son support : en position 2, le circuit de décharge est ouvert, le condensateur garde sa charge. Il faut placer la bobine (L, r).</p>`,
  curs: `<p>On mesure T entre deux sommets de même sens : le curseur A est sur le premier maximum (t = 0, au déclenchement), le curseur B sur un maximum situé <b>n pseudo-périodes</b> plus loin. Alors T = Δt ÷ n. Mesurer sur plusieurs pseudo-périodes divise l'erreur de lecture par n.</p><p class="eq">T = Δt ÷ n</p>`,
  half: `<p>Entre un maximum et le minimum qui suit, il n'y a qu'une <b>demi-pseudo-période</b> (T/2). Une pseudo-période sépare deux maximums consécutifs (ou deux minimums consécutifs) : deux extrémums successifs font T/2.</p>`,
  single: `<p>Mesure sur <b>une seule pseudo-période</b> (ou moins) : l'erreur commise en repérant un sommet arrondi (environ 0,1 division) pèse sur une seule période. Sur n pseudo-périodes, la même erreur est divisée par n : on mesure Δt sur plusieurs pseudo-périodes.</p>`,
  Tcalc: `<p>La pseudo-période est T = Δt ÷ n, avec Δt lu entre les curseurs et n le nombre de pseudo-périodes comptées entre eux.</p>`,
  T0calc: `<p>On calcule la période propre avec les valeurs écrites, <b>L en henry et C en farad</b> (100 mH = 0,1 H ; 2,2 µF = 2,2 × 10⁻⁶ F) : T₀ est alors en seconde, que l'on convertit en milliseconde (× 1000).</p><p class="eq">T₀ = 2π√(LC)</p><p>Exemple : 2π√(0,1 × 2,2 × 10⁻⁶) = 2,95 × 10⁻³ s = 2,95 ms (avec π² = 10 : 2,97 ms, accepté aussi).</p>`,
  unitLC: `<p>Calcul refusé : L et C doivent être en unités SI, L en henry (1 mH = 10⁻³ H) et C en farad (1 µF = 10⁻⁶ F). Sinon le résultat est faux d'un facteur 30, 1000 ou plus.</p>`,
  ecart: `<p>On compare T mesurée à T₀ calculée par l'<b>écart relatif</b> :</p><p class="eq">écart (%) = |T − T₀| ÷ T₀ × 100</p><p>Les composants ont une tolérance (± 5 %) et l'amortissement allonge très peu T : un écart de quelques pour cent est normal.</p>`,
  conclusion: `<p>Pour un faible amortissement, la pseudo-période T est <b>voisine</b> de la période propre T₀ = 2π√(LC) (admis). Un écart relatif faible (moins de 10 %) le confirme.</p><p class="eq">T ≈ T₀</p>`,
  reg: `<p>Les régimes se reconnaissent sur l'oscillogramme : <b>pseudo-périodique</b> (u_C oscille autour de 0 avec une amplitude qui diminue), <b>apériodique</b> (u_C revient vers 0 sans osciller, résistance totale grande), <b>périodique</b> (amplitude constante : R + r = 0, ou résistance compensée par l'entretien).</p>`,
  Rbig: `<p><b>R trop grande</b> : la résistance totale R + r dissipe l'énergie par effet Joule avant que le condensateur ait pu se recharger en sens inverse : u_C revient vers zéro <b>sans osciller</b> (régime apériodique). On ne peut pas mesurer de pseudo-période : on diminue R.</p>`,
  inR: `<p>Quand R augmente, l'<b>amortissement augmente</b> : l'amplitude diminue plus vite d'une oscillation à l'autre, puis il n'y a plus d'oscillation (régime apériodique). La pseudo-période change très peu tant que l'amortissement est faible.</p>`,
  inLC: `<p>T₀ = 2π√(LC) : quand L ou C augmente, la période augmente (multiplier L par 4 double T₀). La tension de charge E n'a pas d'influence sur la période.</p>`,
  ent: `<p><b>Option : entretien des oscillations</b>. Le générateur d'entretien délivre une tension proportionnelle à l'intensité, u_G = k·i (son fonctionnement interne est admis). L'équation devient :</p><p class="eq">L·d²q/dt² + (R + r − k)·dq/dt + q/C = 0</p><p>Pour k = R + r, l'énergie dissipée par effet Joule est compensée : les oscillations sont <b>sinusoïdales</b>, d'amplitude constante, de période T₀. Si k est plus grand, l'amplitude augmente jusqu'à la saturation du générateur.</p>`,
  genOff: `<p>Générateur éteint : en position 1 le condensateur ne se charge pas (il se décharge à travers le générateur). Il n'aura pas d'énergie à échanger avec la bobine.</p>`,
  noCap: `<p>Aucun condensateur dans le support : il n'y a rien à charger ni à décharger.</p>`,
  open: `<p>On modifie le montage <b>circuit ouvert</b> : K au milieu, aucune position.</p>`,
  bilan: `<p>La décharge d'un condensateur dans une bobine donne des <b>oscillations électriques libres</b>, amorties par la résistance totale R + r. Pour un faible amortissement, la pseudo-période T est voisine de la période propre <b>T₀ = 2π√(LC)</b> ; elle augmente avec L et C. Si la résistance totale est grande, le régime est apériodique.</p>`,
};
const TOOL_HELP = [
  ["Générateur de tension continue", "Marche / arrêt et réglage de E (4, 6, 8 ou 12 V). Il charge le condensateur quand K est en position 1."],
  ["Boîte de résistances", "Conducteur ohmique R du circuit de décharge : de 0 à 2 kΩ (± 1 %). Résistance totale du circuit : R + r."],
  ["Condensateurs", "Non polarisés (film polyester) : 1 µF, 2,2 µF, 4,7 µF. Clic : le placer dans le support, le remettre dans sa boîte (K au milieu)."],
  ["Bobines", "L = 100 mH (r ≈ 10 Ω) et L = 400 mH (r ≈ 30 Ω). Clic : la placer sur son support, la ranger (K au milieu)."],
  ["Interrupteur K", "Position 1 : charge du condensateur ; position 2 : décharge dans la bobine et R ; milieu : circuit ouvert. Chaque basculement déclenche une acquisition."],
  ["Câble de la voie Y1", "Pince rouge : signal ; pince noire : masse. Aux bornes du condensateur (A et B) pour visualiser u_C."],
  ["Oscilloscope à mémoire", "Sensibilité verticale (V/div), base de temps (ms/div), curseurs : A au déclenchement (premier maximum), B déplacé d'un extrémum à l'autre ; Δt affiché."],
  ["Générateur d'entretien (option)", "Délivre u_G = k·i. En service, il compense la résistance totale si k = R + r : oscillations sinusoïdales de période T₀."],
];
const clkTxt = () => { const s = Math.floor(ST.clk); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${clkTxt()}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3400); }


/* ------------------------------------------------------------ caméra, guide */
const CAMS = { wide: { p: [-0.02, 0.62, 0.95], t: [-0.02, 0.08, -0.06] }, gen: { p: [-0.56, 0.3, 0.36], t: [-0.58, 0.07, -0.1] }, rbox: { p: [-0.29, 0.34, 0.2], t: [-0.3, 0.06, -0.16] },
  board: { p: [0.04, 0.36, 0.34], t: [0.05, 0.02, 0.0] }, caps: { p: [-0.2, 0.3, 0.42], t: [-0.16, 0.02, 0.07] }, bobs: { p: [0.14, 0.32, 0.58], t: [0.13, 0.03, 0.14] },
  osc: { p: [0.44, 0.3, 0.46], t: [0.46, 0.1, -0.06] }, scr: { p: [0.41, 0.2, 0.2], t: [0.41, 0.1, -0.03] }, ent: { p: [0.16, 0.26, 0.16], t: [0.16, 0.04, -0.17] } };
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
const scrDist = () => { const f = freeBox(), a = (f.r - f.l) / window.innerHeight; return clamp(0.27 / (0.728 * a), 0.3, 0.75); }; // l'écran de l'oscilloscope (≈ 0,2 m avec sa marge) tient dans la partie libre
function focusTool(name) {
  /*resultat*/ if (ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && !ST.demo) { STEP.quiet = performance.now() + 4000; look(RESVIEW[name]); return; } // expérience finie : résultat légendé
  if (typeof resolveName === "function") name = resolveName(name);
  if (!name || ST.demo || !TOOLS[name]) return;
  STEP.quiet = performance.now() + 1500; const s = allSteps().slice(0, -1).find((g) => g.on === name && g.cam && CAMS[g.cam]); if (s) { look(s.cam); return; }
  CAMS.__obj = frameOf(TOOLS[name].obj); look("__obj");
}
const acqDone = (kind) => !!(ST.acq && ST.acq.kind === kind && ST.acq.done);
const charged = () => !!(ST.capIn && ST.gen.on && Math.abs(uNow() - ST.gen.E) < 0.05 * ST.gen.E);
const lastObs = () => ST.obs[ST.obs.length - 1] || null;
const obsR = () => new Set(ST.obs.filter((o) => o.reg !== "aucun").map((o) => o.R)).size >= 2;
const obsLC = () => new Set(ST.obs.filter((o) => o.reg === "pseudo" || o.reg === "per").map((o) => o.LC.toPrecision(3))).size >= 2;
function suggestAll() {
  const E = ST.gen.E, A = ST.acq, lo = lastObs();
  if (!ST.gen.on) __step({ on: "gen", k: "Générateur", t: "Allume le générateur de tension continue et règle la tension de charge E (par exemple 6 V).", why: "gen", cam: "gen" });
  if (!ST.bobIn) __step({ on: "B1", k: "Bobine", t: "Place une bobine sur son support de la plaque (par exemple L = 100 mH).", why: "bob", cam: "bobs" });
  if (!ST.capIn) __step({ on: "C22", k: "Condensateur", t: "Place un condensateur dans son support (par exemple 2,2 µF).", why: "cap", cam: "caps" });
  if (ST.probe !== "C") __step({ on: "probe", k: "Voie Y1", t: "Branche la voie Y1 aux bornes du condensateur : pince rouge en A, pince noire (masse) en B, le point commun.", why: "probe", cam: "board" });
  if (!ST.touchV) __step({ on: "vdiv", k: "Sensibilité verticale", t: "Règle la sensibilité verticale : u_C varie entre + E et − E, qui doivent tenir dans les 4 divisions de chaque côté de la masse.", why: "vdiv", cam: "osc", v: fVd(VDIV[ST.vi]) });
  if (!ST.touchT) __step({ on: "tdiv", k: "Base de temps", t: "Règle la base de temps : estime T₀ = 2π√(LC) ; l'écran doit montrer plusieurs pseudo-périodes.", why: "tdiv", cam: "osc", v: fTd(TDIV[ST.ti]) });
  if (!ST.read) {
    const osc = lo && (lo.reg === "pseudo" || lo.reg === "per");
    if (A && !A.done) __step({ on: "scr", k: A.kind === "charge" ? "Charge" : "Décharge", t: A.kind === "charge" ? "La charge a commencé : regarde u_C monter jusqu'à E." : "Regarde la courbe u_C(t) se tracer sur l'écran.", why: A.kind === "charge" ? "charge" : "decharge", cam: "scr" });
    else if (osc && acqDone("decharge")) __step({ on: "scr", k: "Curseurs", t: "Clique sur l'écran : déplace le curseur B d'extrémum en extrémum jusqu'à un maximum situé plusieurs pseudo-périodes plus loin, puis note Δt.", why: "curs", cam: "scr" });
    else if (lo && lo.reg === "aper" && acqDone("decharge")) __step({ on: "rbox", k: "Pas d'oscillation", t: "u_C revient vers zéro sans osciller : la résistance R est trop grande. Diminue R, recharge puis décharge.", why: "Rbig", cam: "rbox", v: "R = " + fR(ST.Rv) });
    else if (!charged()) __step({ on: "K", k: "Charge", t: ST.K === 1 ? "Attends que u_C atteigne E." : "Charge le condensateur : bascule K en position 1.", why: "charge", cam: ST.K === 1 ? "scr" : "board" });
    else __step({ on: "K", k: "Décharge", t: "Condensateur chargé : bascule K en position 2, il se décharge dans la bobine et R.", why: "decharge", cam: "board" });
  }
  if (ST.read) {
    if (ST.ans.n == null) __step({ on: "scr", k: "Compter n", t: "Dans le tableau Mesures, choisis le nombre n de pseudo-périodes entre les curseurs.", why: "curs", cam: "scr" });
    else if (ST.ans.T == null) __step({ on: "scr", k: "T = Δt ÷ n", t: "Calcule la pseudo-période T = Δt ÷ n en millisecondes (2 chiffres après la virgule).", why: "Tcalc", cam: "scr" });
    if (ST.ans.T0 == null) __step({ on: "B1", k: "T₀ = 2π√(LC)", t: "Calcule la période propre T₀ = 2π√(LC) en millisecondes (L en henry, C en farad).", why: "T0calc", cam: "scr" });
    else if (ST.ans.T != null && ST.ans.ec == null) __step({ on: "scr", k: "Écart relatif", t: "Calcule l'écart relatif entre T et T₀, en %.", why: "ecart", cam: "scr" });
    else if (ST.ans.ec != null && ST.ans.d == null) __step({ on: "scr", k: "Conclusion", t: "Choisis ta conclusion dans le tableau : T est-elle voisine de T₀ ?", why: "conclusion", cam: "scr" });
  }
  if (ST.read && ST.ans.d) {
    if (!obsR()) __step({ on: "rbox", k: "Effet de R", t: "Augmente R (par exemple 1 kΩ), recharge (K en 1) puis décharge (K en 2) : compare l'amortissement.", why: "inR", cam: "rbox", v: "R = " + fR(ST.Rv) });
    else if (lo && acqDone("decharge") && ST.ans.reg[lo.id] == null && lo.reg !== "aucun" && lo.reg !== "amp") __step({ on: "scr", k: "Régime", t: "Dans le tableau, choisis le régime de la dernière décharge.", why: "reg", cam: "scr" });
    else if (ST.ans.inR == null) __step({ on: "scr", k: "Amortissement", t: "Dans le tableau : quand R augmente, que devient l'amortissement ?", why: "inR", cam: "scr" });
  }
  { __step({ on: "osc", k: "Bilan", t: "Clique sur Évaluer pour le bilan. Options : change L ou C pour voir l'effet sur T ; essaie le générateur d'entretien u_G = k·i.", why: "bilan", cam: "wide" }); }
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !ST.dechN;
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

/* ------------------------------------------------------------ actions : générateur, résistance, condensateur, bobine, sonde, interrupteur, entretien */
const openCircuit = () => { if (ST.K === 0) return false; toast("Mets d'abord K au milieu (circuit ouvert) avant de modifier le montage.", "bad"); log("warn", "On ne modifie pas le montage sous tension : K au milieu d'abord.", "open"); return true; };
function doGen(on) {
  if (isBusy()) return busyToast(); look("gen");
  later(() => { ST.gen.on = on; newSeg(); log(on ? "good" : "info", on ? "Générateur allumé : E = " + ST.gen.E + " V." : "Générateur éteint.", "gen"); }, 0.35);
}
function setE(E) {
  if (isBusy()) return busyToast(); look("gen");
  later(() => { ST.gen.E = E; newSeg(); log("info", "Tension de charge réglée : E = " + E + " V.", "gen"); }, 0.6);
}
function setR(R) {
  if (isBusy()) return busyToast(); look("rbox");
  later(() => { ST.Rv = R; newSeg(); log("good", "Boîte de résistances réglée : R = " + fR(R) + ".", "rbox"); }, 0.7);
}
function placeCap(n) {
  if (isBusy()) return busyToast(); if (openCircuit()) return; if (ST.capIn === n) return;
  if (ST.capIn) removeCap(true);
  const m = X.caps[n], s = SOCK;
  showProduct(m, CAMS.board, m, 0, 0.35);
  go(m, [{ to: [m.position.x, 0.09, m.position.z], dur: 0.5, up: 0 }, { to: [s[0], 0.09, s[2]], dur: 0.9, up: 0.02 }, { to: [s[0], BT + 0.006, s[2]], rot: [0, 0, 0], dur: 0.45, up: 0, at: () => {
    ST.capIn = n; newSeg(ST.capU[n]); log("good", "Condensateur " + capOf(n).t + " (non polarisé) placé dans son support, entre A et B.", "cap"); } }]);
}
function removeCap(silent) {
  const n = ST.capIn; if (!n) return; const m = X.caps[n], h = m.userData.home;
  go(m, [{ to: [m.position.x, 0.09, m.position.z], rot: [0, 0, 0], dur: 0.45, up: 0, pre: () => { ST.capU[n] = uNow(); ST.capIn = null; newSeg(); } }, { to: [h.x, 0.09, h.z], dur: 0.9, up: 0.02 }, { to: h.toArray(), dur: 0.4, up: 0, at: () => { if (!silent) log("info", "Condensateur remis dans sa boîte.", "cap"); } }]);
}
function placeBob(n) {
  if (isBusy()) return busyToast(); if (openCircuit()) return; if (ST.bobIn === n) return;
  if (ST.bobIn) removeBob(true);
  const m = X.bobs[n], s = BSOCK;
  showProduct(m, CAMS.board, m, 0, 0.35);
  go(m, [{ to: [m.position.x, 0.13, m.position.z], dur: 0.5, up: 0 }, { to: [s[0], 0.13, s[2]], dur: 0.9, up: 0.02 }, { to: [s[0], BT + 0.003, s[2]], dur: 0.45, up: 0, at: () => {
    ST.bobIn = n; newSeg(); log("good", "Bobine L = " + bobOf(n).t + " (r ≈ " + bobOf(n).r0 + " Ω) placée sur son support, en série avec R.", "bob"); } }]);
}
function removeBob(silent) {
  const n = ST.bobIn; if (!n) return; const m = X.bobs[n], h = m.userData.home;
  go(m, [{ to: [m.position.x, 0.13, m.position.z], dur: 0.45, up: 0, pre: () => { ST.bobIn = null; newSeg(); } }, { to: [h.x, 0.13, h.z], dur: 0.9, up: 0.02 }, { to: h.toArray(), dur: 0.4, up: 0, at: () => { if (!silent) log("info", "Bobine rangée.", "bob"); } }]);
}
function probeTo(where) {
  if (isBusy()) return busyToast(); if (ST.probe === where) return;
  const hb = (p) => [p[0], p[1] + 0.013, p[2]], tgt = where === "C" ? [hb(PA), hb(PB)] : X.clipHome;
  look("board");
  [X.clipR, X.clipB].forEach((c, k) => go(c, [{ to: tgt[k], rot: where ? [0, 0, 0] : [0, 0, Math.PI / 2], dur: 0.9, up: 0.06, pre: () => { if (!k) ST.probe = null; } }]));
  later(() => { ST.probe = where; if (where === "C") log("good", "Voie Y1 aux bornes du condensateur : pince rouge en A, masse en B (point commun).", "probe"); else log("info", "Câble de la voie Y1 débranché.", "probe"); });
}
function setV(i) { ST.vi = i; ST.touchV = true; look("osc"); log("info", "Sensibilité verticale : " + fVd(VDIV[i]) + " (± " + fmt(4 * VDIV[i], 0) + " V à l'écran).", "vdiv"); }
function setT(i) { ST.ti = i; ST.touchT = true; ST.curs = null; look("osc"); log("info", "Base de temps : " + fTd(TDIV[i]) + " (écran : " + fmt(10 * TDIV[i] * 1000, 0) + " ms).", "tdiv"); }
function entOn(on) { ST.ent.on = on; newSeg(); look("ent"); log(on ? "info" : "info", on ? "Générateur d'entretien en service : u_G = k·i avec k = " + ST.ent.k + " Ω." : "Générateur d'entretien hors service (court-circuité).", "ent"); }
function entK(d) { ST.ent.k = clamp(ST.ent.k + d, 0, 80); newSeg(); look("ent"); once("entK", "info", "Réglage de k : pour des oscillations sinusoïdales (amplitude constante), il faut k = R + r.", "ent"); }
function doK(pos) {
  if (isBusy()) return busyToast(); if (ST.K === pos) return;
  look("board");
  go(X.lever, [{ rot: [0, 0, pos === 1 ? 0.6 : pos === 2 ? -0.6 : 0], dur: 0.35, up: 0, at: () => {
    const pa = ST.acq; if (pa && !pa.done && pa.kind === "decharge" && ST.K === 2) { ST.hist.Kmid++; log("warn", "K a quitté la position 2 pendant l'acquisition : les oscillations sont interrompues.", "Kmid"); }
    ST.K = pos; newSeg(); const E = Ea(), u0 = uNow();
    if (pos === 0) { if (ST.capIn && Math.abs(u0) > 0.5 * Math.max(E, 1) && !ST.dechN) once("kmid", "warn", "K au milieu : le condensateur garde sa charge, il ne se décharge pas (il faut la position 2).", "Kmid"); else log("info", "K au milieu : circuit ouvert.", "open"); return; }
    ST.acq = { id: ++ST.acqN, kind: pos === 1 ? "charge" : "decharge", t0: ST.tc, win: 9 * TDIV[ST.ti], probe: ST.probe, Ea: ST.gen.E, u0, vi: ST.vi, ti: ST.ti, cap: ST.capIn, bob: ST.bobIn, R: ST.Rv, L: realL(), C: realC(), Rt: Rtot(), ent: Object.assign({}, ST.ent), done: false };
    ST.curs = null; look("scr");
    if (!ST.probe) log("warn", "Aucune voie branchée : l'écran ne montre que la ligne de masse.", "probe");
    if (pos === 1) {
      if (!ST.gen.on) log("bad", "K en position 1 mais le générateur est éteint : le condensateur ne se charge pas.", "genOff");
      if (!ST.capIn) log("bad", "K en position 1 sans condensateur dans le support.", "noCap");
      log("info", "K en position 1 : charge du condensateur (acquisition déclenchée).", "charge");
    } else {
      if (!ST.capIn) log("bad", "K en position 2 sans condensateur dans le support.", "noCap");
      else if (!ST.bobIn) { ST.hist.noBob++; log("bad", "K en position 2 sans bobine : le circuit de décharge est ouvert.", "noBob"); }
      else if (Math.abs(u0) < 0.05 * Math.max(ST.gen.E, 1)) { ST.hist.noCharge++; log("bad", "K en position 2 mais le condensateur n'est pas chargé (u_C = " + fmt(u0, 2) + " V) : aucune oscillation.", "noCharge"); }
      else log("info", "K en position 2 : décharge du condensateur (u_C = " + fmt(u0, 2) + " V) dans la bobine et R (acquisition déclenchée).", "decharge");
    }
  } }]);
}
/* ------------------------------------------------------------ lecture sur l'écran : curseurs */
const clipV = (A, v) => clamp(v, -GND * VDIV[A.vi], (NDY - GND) * VDIV[A.vi]); // données mémorisées écrêtées à la sensibilité de l'acquisition
const vRaw = (A, t) => vProbe(A.t0 + t, A.probe), vAcq = (A, t) => clipV(A, vRaw(A, t));
const satOf = (A) => (NDY - GND) * VDIV[A.vi] < Math.abs(A.u0) * 0.999;
function extrema(A) { // instants des extrémums de la trace après t = 0 (sommets visibles : plus de 0,1 division)
  if (A._ex) return A._ex; const N = 6000, h = A.win / N, out = [], vd = VDIV[A.vi]; let pd = 0;
  for (let i = 1; i <= N; i++) { const t = i * h, d = vRaw(A, t) - vRaw(A, t - h); if (pd && d * pd < 0) { if (Math.abs(vRaw(A, t - h)) > 0.1 * vd) out.push(t - h); else break; } if (d) pd = d; }
  if (A.done) A._ex = out; return out;
}
function curStep(dir) {
  const A = ST.acq; look("scr");
  if (!A) return toast("Fais d'abord une acquisition : charge puis bascule K en position 2.", "bad");
  if (!A.done) return toast("Attends la fin de l'acquisition : la courbe n'est pas encore entière.", "bad");
  if (A.kind !== "decharge") return toast("Cette acquisition est une charge : il n'y a pas d'oscillation à mesurer. Bascule K en position 2.", "bad");
  const ex = extrema(A);
  if (!ex.length) {
    const r = regOf(A);
    if (r === "aper") { ST.hist.Rbig++; log("warn", "Aucun sommet après t = 0 : u_C revient vers zéro sans osciller (R = " + fR(A.R) + ").", "Rbig"); return toast("Pas d'oscillation : u_C revient vers zéro sans changer de signe. Diminue R.", "bad"); }
    return toast(r === "aucun" ? "La trace reste plate : pas d'oscillation (condensateur chargé ? bobine en place ? voie branchée ?)." : "Aucun sommet visible dans l'écran : revois la base de temps.", "bad");
  }
  const k0 = ST.curs && ST.curs.id === A.id ? ST.curs.k : 0, k = k0 + dir;
  if (k < 1) return; if (k > ex.length) return toast("Plus de sommet visible dans l'écran.", "bad");
  const td = TDIV[ST.ti], err = (Math.random() - 0.5) * 2 * (satOf(A) ? 0.4 : 0.12) * td; // repérage à l'œil d'un sommet arrondi
  const t = Math.max(td / 25, Math.round((ex[k - 1] + err) / (td / 25)) * (td / 25));
  ST.curs = { id: A.id, k, t, y: vAcq(A, ex[k - 1]) };
}
function noteDt() {
  const A = ST.acq, K = ST.curs; if (!A || !K || K.id !== A.id) return toast("Place d'abord le curseur B sur un sommet.", "bad");
  const Tp = Tpseudo(A), rd = { v: r2(K.t * 1000), k: K.k, id: A.id, bob: A.bob, cap: A.cap, R: A.R, Ea: A.Ea, u0: A.u0, vi: ST.vi, ti: ST.ti, win: A.win, Ttrue: Tp ? Tp * 1000 : null, ent: A.ent, reg: regOf(A),
    sat: satOf(A), small: Math.abs(A.u0) < 1.5 * VDIV[A.vi] };
  const pv = ST.read, sameLC = pv && pv.bob === rd.bob && pv.cap === rd.cap;
  ST.read = rd; ST.ans.n = ST.ans.T = ST.ans.ec = ST.ans.d = null; if (!sameLC) ST.ans.T0 = null;
  if (K.k < 4) ST.hist.single++;
  log("info", "Δt = " + fmt(rd.v, 2) + " ms entre le curseur A (t = 0) et le curseur B (inscrit dans le tableau).", "curs");
  showTable(); renderTable();
}

/* ------------------------------------------------------------ écran de l'oscilloscope (dessiné d'après l'état) */
function drawScreen() {
  const S = X.scr, A = ST.acq, vd = VDIV[ST.vi], td = TDIV[ST.ti], el = A ? Math.min(ST.tc - A.t0, A.win) : 0;
  const key = [A ? A.id : 0, A ? Math.round((el / A.win) * 300) : 0, ST.vi, ST.ti, ST.curs ? ST.curs.k + "/" + ST.curs.t : "", A && A.done ? 1 : 0, A ? "" : uNow().toFixed(2) + ST.probe].join("|");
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
  c.strokeStyle = "#ffe14d"; c.lineWidth = 5; c.lineJoin = "round"; c.shadowColor = "rgba(255,225,77,.6)"; c.shadowBlur = 10; c.beginPath();
  if (A) {
    const pre = clipV(A, vProbe(A.t0 - 1e-9, A.probe)), tmin = -TRIG * td; c.moveTo(px(tmin), py(pre)); c.lineTo(px(0), py(pre));
    const n = 900, tEnd = Math.min(el, (NDX - TRIG) * td * 1.02); for (let i = 0; i <= n; i++) { const t = (tEnd * i) / n; c.lineTo(px(t), py(vAcq(A, t))); }
    c.stroke(); c.shadowBlur = 0;
    if (!A.done) { c.fillStyle = "#ffe14d"; c.beginPath(); c.arc(px(tEnd), py(vAcq(A, tEnd)), 7, 0, 7); c.fill(); }
  } else { const v = clamp(ST.probe === "C" ? uNow() : 0, -GND * vd, (NDY - GND) * vd); c.moveTo(GX, py(v)); c.lineTo(GX + NDX * DV, py(v)); c.stroke(); c.shadowBlur = 0; }
  if (ST.curs && A && ST.curs.id === A.id) {
    const K = ST.curs; c.setLineDash([14, 10]); c.lineWidth = 3; c.strokeStyle = "#5ee0ff";
    c.beginPath(); c.moveTo(px(0), GY); c.lineTo(px(0), GY + NDY * DV); c.stroke(); c.beginPath(); c.moveTo(px(K.t), GY); c.lineTo(px(K.t), GY + NDY * DV); c.stroke(); c.setLineDash([]);
    c.fillStyle = "#5ee0ff"; c.font = "bold 26px Arial"; c.textAlign = "left"; c.fillText("A", px(0) + 6, GY + 30); c.fillText("B", px(K.t) + 6, GY + 30);
    const bx = GX + NDX * DV - 330, by = GY + NDY * DV - 70; c.fillStyle = "rgba(7,18,14,.85)"; c.fillRect(bx, by, 320, 56); c.fillStyle = "#5ee0ff"; c.font = "bold 30px 'JetBrains Mono', Consolas, monospace";
    c.fillText("Δt : " + fmt(K.t * 1000, 2) + " ms", bx + 12, by + 39);
  }
  c.restore();
  c.fillStyle = "#0d1a15"; c.fillRect(0, GY + NDY * DV + 4, CVW, CVH); c.font = "bold 30px 'JetBrains Mono', Consolas, monospace"; c.textAlign = "left";
  c.fillStyle = "#ffe14d"; c.fillText("CH1 " + fVd(vd) + " DC", GX, CVH - 18); c.fillStyle = "#e8eef6"; c.textAlign = "center"; c.fillText(fTd(td), CVW / 2 + 40, CVH - 18);
  c.textAlign = "right"; c.fillStyle = A ? (A.done ? "#5fd39a" : "#ff9f43") : "#aab4c3"; c.fillText(A ? (A.done ? "MÉMOIRE" : "ACQUISITION…") : "DIRECT", CVW - 20, CVH - 18);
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
  if (name === "rbox") RS.forEach((R) => { if (R !== ST.Rv) I("Ω", "Afficher R = " + fR(R), () => setR(R), { d: R >= 1000 && !ST.read }); });
  const C = capOf(name);
  if (C) {
    if (ST.capIn !== name) I("⬆", "Placer le condensateur " + C.t + " dans le support", () => placeCap(name));
    else I("📦", "Remettre le condensateur dans sa boîte", () => { if (isBusy()) return busyToast(); if (openCircuit()) return; look("caps"); removeCap(false); });
  }
  const Bo = bobOf(name);
  if (Bo) {
    if (ST.bobIn !== name) I("⬆", "Placer la bobine " + Bo.t + " sur son support", () => placeBob(name));
    else I("📦", "Ranger la bobine", () => { if (isBusy()) return busyToast(); if (openCircuit()) return; look("bobs"); removeBob(false); });
  }
  if (name === "K" || name === "board") {
    if (ST.K !== 1) I("1", "K en position 1 : charge du condensateur", () => doK(1));
    if (ST.K !== 2) I("2", "K en position 2 : décharge dans la bobine et R", () => doK(2));
    if (ST.K !== 0) I("○", "K au milieu : circuit ouvert", () => doK(0));
  }
  if (name === "probe" || name === "board") {
    if (ST.probe !== "C") I("🔴", "Voie Y1 aux bornes du condensateur (rouge en A, masse en B)", () => probeTo("C"));
    if (ST.probe) I("✖", "Débrancher les pinces", () => probeTo(null));
  }
  if (name === "ent") {
    I("⏻", ST.ent.on ? "Mettre hors service (court-circuité)" : "Mettre en service (u_G = k·i)", () => entOn(!ST.ent.on), { s: ST.ent.on ? "en service" : "hors service" });
    [[1, "+ 1"], [-1, "− 1"], [10, "+ 10"], [-10, "− 10"]].forEach(([d, t]) => { const v = ST.ent.k + d; if (v >= 0 && v <= 80) I("🎚", "k " + t + " Ω", () => entK(d), { keep: true, s: "k = " + ST.ent.k + " Ω" }); });
  }
  if (name === "osc") { I("⇕", "Régler la sensibilité verticale…", () => openMenu("vdiv", window.innerWidth / 2, window.innerHeight / 3), { s: fVd(VDIV[ST.vi]) }); I("↔", "Régler la base de temps…", () => openMenu("tdiv", window.innerWidth / 2, window.innerHeight / 3), { s: fTd(TDIV[ST.ti]) }); }
  if (name === "vdiv") VDIV.forEach((v, i) => { if (i !== ST.vi) I("⇕", "Sensibilité verticale " + fVd(v), () => setV(i), { s: "± " + fmt(4 * v, 0) + " V à l'écran" }); });
  if (name === "tdiv") TDIV.forEach((t, i) => { if (i !== ST.ti) I("↔", "Base de temps " + fTd(t), () => setT(i), { s: "écran : " + fmt(10 * t * 1000, 0) + " ms" }); });
  if (name === "scr" || name === "osc") {
    const A = ST.acq, cu = ST.curs && A && ST.curs.id === A.id;
    I("👁", "Regarder l'écran de près", () => look("scr"));
    if (A && A.kind === "decharge" && A.done) {
      I("▸", "Curseur B sur le sommet suivant", () => curStep(1), { keep: true, s: cu ? "Δt = " + fmt(ST.curs.t * 1000, 2) + " ms" : "le curseur A est au déclenchement" });
      if (cu && ST.curs.k > 1) I("◂", "Curseur B sur le sommet précédent", () => curStep(-1), { keep: true });
      if (cu) I("📝", "Noter Δt dans le tableau", noteDt, { s: "Δt = " + fmt(ST.curs.t * 1000, 2) + " ms" });
    }
    if (ST.curs) I("✖", "Effacer les curseurs", () => { ST.curs = null; });
    I("📋", "Voir le tableau des mesures", () => { showTable(); $("#exao").hidden = false; });
  }
  return items;
}
const NAMES = { gen: "Générateur de tension continue", rbox: "Boîte de résistances", C1: "Condensateur 1 µF", C22: "Condensateur 2,2 µF", C47: "Condensateur 4,7 µF", B1: "Bobine 100 mH", B4: "Bobine 400 mH", K: "Interrupteur K", board: "Plaque de montage", probe: "Câble de la voie Y1", osc: "Oscilloscope", scr: "Écran de l'oscilloscope", vdiv: "Sensibilité verticale (VOLTS/DIV)", tdiv: "Base de temps (TIME/DIV)", ent: "Générateur d'entretien" };
const INFO = {
  gen: "<b>Générateur de tension continue</b> : charge le condensateur sous la tension E quand K est en position 1.",
  rbox: "<b>Boîte de résistances</b> : le conducteur ohmique R du circuit de décharge (0 à 2 kΩ, ± 1 %). Résistance totale : R + r.",
  C1: "<b>Condensateur 1 µF</b> (= 10⁻⁶ F), non polarisé : u_C peut devenir négative.", C22: "<b>Condensateur 2,2 µF</b> (= 2,2 × 10⁻⁶ F), non polarisé : u_C peut devenir négative.", C47: "<b>Condensateur 4,7 µF</b> (= 4,7 × 10⁻⁶ F), non polarisé : u_C peut devenir négative.",
  B1: "<b>Bobine L = 100 mH</b> (= 0,1 H), résistance interne r ≈ 10 Ω.", B4: "<b>Bobine L = 400 mH</b> (= 0,4 H), résistance interne r ≈ 30 Ω.",
  K: "<b>Interrupteur K à deux positions</b> : 1 = charge du condensateur sous E, 2 = décharge dans la bobine et R, milieu = ouvert.",
  board: "<b>Plaque de montage</b> : condensateur entre A et B (B = masse commune) ; en position 2, il se décharge dans R et la bobine (L, r).",
  probe: "<b>Câble de la voie Y1</b> : pince rouge = signal, pince noire = masse de l'oscilloscope (au point commun B).",
  osc: "<b>Oscilloscope numérique à mémoire</b> : affiche u_C en fonction du temps ; il déclenche au basculement de K et garde la courbe.",
  scr: "<b>Écran</b> : 10 divisions en temps, 8 en tension ; masse au milieu (repère « 1 ▸ »), déclenchement par le triangle orange. Curseurs pour mesurer Δt.",
  vdiv: "<b>VOLTS/DIV</b> : nombre de volts par division verticale.", tdiv: "<b>TIME/DIV</b> : durée représentée par une division horizontale.",
  ent: "<b>Générateur d'entretien</b> (option) : délivre u_G = k·i et compense l'énergie dissipée par effet Joule si k = R + r.",
};
const HELP_KEY = { gen: 0, rbox: 1, C1: 2, C22: 2, C47: 2, B1: 3, B4: 3, K: 4, board: 4, probe: 5, osc: 6, scr: 6, vdiv: 6, tdiv: 6, ent: 7 };
const resolveName = (n) => n;
function showTip(name, x, y) {
  let t = $("#tip"); if (!t) { t = document.createElement("div"); t.id = "tip"; t.className = "tip"; document.body.append(t); }
  if (!name || !INFO[name] || !$("#menu").hidden || $("#overlay").hidden === false) { t.hidden = true; return; }
  if (t.dataset.n !== name) { t.dataset.n = name; t.innerHTML = INFO[name]; }
  t.hidden = false; const r = t.getBoundingClientRect(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  t.style.left = lim(x + 16, 8, window.innerWidth - r.width - 8) + "px"; t.style.top = lim(y + 18, 8, window.innerHeight - r.height - 8) + "px";
}
function closeMenu() { $("#menu").hidden = true; }
function openMenu(name, x, y, again) {
  name = resolveName(name); const items = menuFor(name); if (!items.length) return;
  if (!again && items.length === 1 && !items[0].hold) { closeMenu(); stepFollow(name); items[0].run(); return; }
  const m = $("#menu"); m.innerHTML = `<div class="mh"><span>${NAMES[name] || name}</span><button type="button" class="mq">? aide</button></div>${INFO[name] ? `<div class="minfo">${INFO[name]}</div>` : ""}`;
  m.querySelector(".mq").onclick = () => { closeMenu(); openPanel(); const d = $("#toolHelp").children[HELP_KEY[name]]; if (d) { d.open = true; d.scrollIntoView({ block: "center" }); } };
  for (const it of items) {
    const b = document.createElement("button"); b.type = "button"; b.className = "mi" + (it.d ? " danger" : ""); b.innerHTML = `<span class="ic">${it.ic}</span><span>${it.t}</span>${it.s ? "<small>" + it.s + "</small>" : ""}`;
    b.onclick = () => { closeMenu(); stepFollow(name); it.run(); if (it.keep) openMenu(name, x, y, true); }; m.append(b); // réglage par pas : le menu reste ouvert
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
  // temps du circuit : balayage ralenti (9 divisions en ≈ 3,5 s), le temps affiché est celui de la base de temps
  const A = ST.acq, rate = (A && !A.done ? A.win : 9 * TDIV[ST.ti]) / SWEEP; ST.tc += dt * rate * (window.__fast ? 20 : 1);
  if (A && !A.done && ST.tc - A.t0 >= A.win) {
    A.done = true;
    if (A.kind === "charge") ST.chargeN++;
    else { ST.dechN++; const b = bobOf(A.bob), c = capOf(A.cap); ST.obs.push({ id: A.id, R: A.R, LC: b && c ? b.L * c.c : 0, reg: regOf(A), k: A.ent.on ? A.ent.k : null }); if (ST.dechN === 1) showTable(); }
    log("info", (A.kind === "charge" ? "Charge" : "Décharge") + " enregistrée : la courbe reste en mémoire sur l'écran.", A.kind === "charge" ? "charge" : "decharge");
  }
  drawScreen();
  // afficheurs et boutons qui suivent l'état
  X.genLcd.set(ST.gen.on ? fmt(ST.gen.E, 1) : "", ST.gen.on ? "V" : ""); X.genLed.material.emissive.setHex(ST.gen.on ? 0x22ff55 : 0x000000);
  X.rLcd.set(String(ST.Rv), "Ω"); X.entLcd.set(String(ST.ent.k), "Ω"); X.entLed.material.emissive.setHex(ST.ent.on ? 0x22ff55 : 0x000000);
  const ease = (o, a) => { o.rotation.y += (a - o.rotation.y) * Math.min(1, dt * (window.__fast ? 99 : 8)); };
  ease(X.kE, -(ES.indexOf(ST.gen.E) - 1.5) * 0.7); const dg = String(ST.Rv).padStart(4, "0").slice(-4); X.kR.forEach((k, i) => ease(k, -(+dg[i] - 4.5) * 0.45));
  ease(X.kV, -(ST.vi - 1.5) * 0.7); ease(X.kT, -(ST.ti - 2) * 0.5); ease(X.kK, -(ST.ent.k / 80 - 0.5) * 4);
  const ot = fVd(VDIV[ST.vi]) + "|" + fTd(TDIV[ST.ti]); if (X.oKey !== ot) { X.oKey = ot; [X.oVd, X.oTd].forEach((m, i) => { const cv = m.material.map.image, c = cv.getContext("2d"); c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = i ? "#e8eef6" : "#ffd23f"; c.font = "bold " + Math.round(cv.height * 0.7) + "px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ot.split("|")[i], cv.width / 2, cv.height / 2); m.material.map.needsUpdate = true; }); }
  rebuildCables();
  viewShift();
  updGuide();
}
function freeBox() { // partie de l'écran laissée libre par le guide (ou la démo) à gauche et le tableau des mesures à droite
  const W = window.innerWidth, vis = (id) => { const e = $("#" + id); return e && !e.hidden && e.offsetWidth ? e.getBoundingClientRect() : null; };
  const g = vis("instr") || vis("demo"), t = vis("exao"), l = g && g.width < W * 0.6 ? g.right : 0; let r = t && t.left > W * 0.35 ? t.left : W;
  if (r - l < W * 0.2) r = W; // écran étroit : le tableau passe par-dessus
  return { l, r, W };
}
function viewShift() { // la vue est décalée pour centrer la paillasse dans la partie libre (entre le guide et le tableau)
  const f = freeBox(), H = window.innerHeight, dx = Math.round((f.l + f.r) / 2 - f.W / 2), k = dx + "|" + f.W + "|" + H + "|" + Math.round(f.r - f.l);
  if (k === L.vsK) return; L.vsK = k; if (dx) L.cam.setViewOffset(f.W, H, -dx, 0, f.W, H); else L.cam.clearViewOffset();
  if (camFocus === "scr" && !L.tw) look("scr");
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
  const C = capIn(), Bo = bobIn(), A = ST.acq;
  const rows = [["Générateur", ST.gen.on ? "allumé, E = " + ST.gen.E + " V" : "éteint (réglage " + ST.gen.E + " V)"], ["Bobine", Bo ? "L = " + Bo.t + " (r ≈ " + Bo.r0 + " Ω)" : "aucune sur le support"], ["Condensateur", C ? C.t + " (non polarisé)" : "aucun dans le support"],
    ["Conducteur ohmique", "R = " + fR(ST.Rv)], ["Interrupteur K", ["milieu (ouvert)", "position 1 (charge)", "position 2 (décharge dans L et R)"][ST.K]], ["Tension u_C (en ce moment)", ST.capIn ? fmt(uNow(), 2) + " V" : "—"],
    ["Voie Y1", ST.probe === "C" ? "aux bornes du condensateur (A, B)" : "débranchée"], ["Oscilloscope", fVd(VDIV[ST.vi]) + " · " + fTd(TDIV[ST.ti])], ["Générateur d'entretien", ST.ent.on ? "en service, k = " + ST.ent.k + " Ω" : "hors service (k = " + ST.ent.k + " Ω)"],
    ["Dernière acquisition", A ? (A.kind === "charge" ? "charge" : "décharge") + (A.done ? " (en mémoire)" : " (en cours)") : "aucune"], ["Δt noté", ST.read ? fmt(ST.read.v, 2) + " ms" : "—"], ["Essai nº", String(ST.attempts)]];
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}

/* ------------------------------------------------------------ tableau des mesures : réglages et Δt (automatiques), comptage, calculs et observations de l'élève */
const LCof = () => { const b = ST.read ? bobOf(ST.read.bob) : bobIn(), c = ST.read ? capOf(ST.read.cap) : capIn(); return b && c ? { L: b.L, C: c.c, b, c } : null; };
const want = {
  T: () => (ST.read && ST.ans.n != null ? r2(ST.read.v / ST.ans.n) : null),
  T0: () => { const q = LCof(); return q ? r2(2 * Math.PI * Math.sqrt(q.L * q.C) * 1000) : null; },
  ec: () => (ST.ans.T != null && ST.ans.T0 != null ? r2((Math.abs(ST.ans.T - ST.ans.T0) / ST.ans.T0) * 100) : null),
};
const T0pi10 = () => { const q = LCof(); return q ? r2(Math.sqrt(40 * q.L * q.C) * 1000) : null; }; // avec π² = 10 (accepté, comme au national)
const LAB = { T: "T = Δt ÷ n", T0: "T₀ = 2π√(LC)", ec: "écart relatif" }, UNIT = { T: " ms", T0: " ms", ec: " %" };
function checkAns(k, txt) {
  const w = want[k](), v = numIn(txt);
  if (w == null) { toast(k === "T" ? "Note d'abord Δt (curseurs) et choisis n." : k === "T0" ? "Place d'abord la bobine et le condensateur." : "Il faut T et T₀.", "bad"); return false; }
  if (isNaN(v)) { toast("Écris un nombre, par exemple 2,95.", "bad"); return false; }
  const okv = k === "T0" ? [w, T0pi10()] : [w], hit = okv.find((x) => Math.abs(v - x) <= 0.011);
  if (hit != null) {
    ST.ans[k] = hit; if (k !== "ec") { ST.ans.ec = null; ST.ans.d = null; } if (k === "ec") ST.ans.d = null;
    log("good", LAB[k] + " = " + fmt(hit, 2) + UNIT[k] + ". Bravo !", k === "T" ? "Tcalc" : k === "T0" ? "T0calc" : "ecart"); toast("✓ Bravo ! " + LAB[k] + " = " + fmt(hit, 2) + UNIT[k], "good"); renderTable(); return true;
  }
  if (k === "T0") { const q = LCof();
    for (const [lk, ck] of [[1000, 1], [1, 1e6], [1000, 1e6]]) for (const o of [1, 1000]) { const x = 2 * Math.PI * Math.sqrt(q.L * lk * q.C * ck) * o; if (Math.abs(v - x) <= x * 0.01 + 0.011) { ST.unitErr++; ST.miss.T0++; log("warn", "T₀ refusée : " + String(txt).trim() + " (" + (lk > 1 && ck > 1 ? "L en mH et C en µF" : lk > 1 ? "L laissée en mH" : "C laissée en µF") + ").", "unitLC"); toast("Refusé : convertis L en henry (" + q.b.t + " = " + fmt(q.L, 1) + " H) et C en farad (" + q.c.t.replace(" µF", "") + " × 10⁻⁶ F).", "bad"); return false; } }
    const s = 2 * Math.PI * Math.sqrt(q.L * q.C); if (Math.abs(v - s) <= s * 0.01) { ST.miss.T0++; toast("Refusé : c'est la valeur en seconde ; le tableau demande des millisecondes (× 1000).", "bad"); return false; } }
  ST.miss[k]++; log("warn", LAB[k] + " refusé : " + String(txt).trim() + ".", k === "T" ? "Tcalc" : k === "T0" ? "T0calc" : "ecart"); toast("✗ Faux, refusé : recalcule (2 chiffres après la virgule).", "bad"); return false;
}
function checkSel(k, v) {
  const lo = lastObs();
  if (k === "n") {
    if (!ST.read) return toast("Note d'abord Δt avec les curseurs.", "bad");
    const w = ST.read.k / 2, x = parseFloat(v);
    if (x === w) { ST.ans.n = w; ST.ans.T = ST.ans.ec = ST.ans.d = null; log("good", "Entre les curseurs : n = " + fHalf(w) + " pseudo-période(s).", "curs"); toast("✓ Bravo ! n = " + fHalf(w), "good"); }
    else if (x === ST.read.k || x === w * 2) { ST.halfErr++; ST.miss.n++; log("warn", "Comptage refusé : n = " + fHalf(x) + ". Deux sommets successifs (un maximum et le minimum qui suit) ne sont séparés que d'une demi-pseudo-période.", "half"); toast("Refusé : un maximum et le minimum suivant sont séparés de T/2, pas de T. Recompte.", "bad"); }
    else { ST.miss.n++; log("warn", "Comptage refusé : n = " + fHalf(x) + ".", "curs"); toast("Refusé : recompte les pseudo-périodes entre A et B (d'un maximum au maximum suivant).", "bad"); }
  } else if (k === "d") {
    if (ST.ans.ec == null) return toast("Calcule d'abord l'écart relatif.", "bad");
    const w = ST.ans.ec < 10 ? "oui" : "non";
    if (v === w) { ST.ans.d = v; log("good", "Conclusion : " + (v === "oui" ? "T est voisine de T₀ (écart de " + fmt(ST.ans.ec, 2) + " %)." : "écart trop grand : cherche l'erreur de manipulation ou de lecture."), "conclusion"); toast("✓ Bravo ! Conclusion juste.", "good"); }
    else { ST.miss.d++; log("warn", "Conclusion refusée : compare l'écart relatif à 10 %.", "conclusion"); toast("Refusé : regarde ton écart relatif (moins de 10 % ?).", "bad"); }
  } else if (k === "reg") {
    if (!lo || !acqDone("decharge")) return toast("Fais d'abord une décharge complète.", "bad");
    if (lo.reg === "aucun" || lo.reg === "amp") { toast(lo.reg === "aucun" ? "Cette décharge ne montre aucune oscillation : condensateur non chargé ou circuit ouvert." : "Ici l'amplitude augmente : k est plus grand que R + r. Ce n'est aucun des trois régimes.", "bad"); renderTable(); return; }
    if (v === lo.reg) { ST.ans.reg[lo.id] = v; log("good", "Décharge avec R = " + fR(lo.R) + " : régime " + REGN[v] + ".", "reg"); toast("✓ Bravo ! Régime " + REGN[v] + ".", "good"); }
    else { ST.miss.reg++; log("warn", "Régime refusé (" + REGN[v] + ") : regarde si u_C change de signe et si l'amplitude diminue.", "reg"); toast("Refusé : regarde l'écran (u_C change-t-elle de signe ? l'amplitude diminue-t-elle ?).", "bad"); }
  } else if (k === "inR") {
    if (!obsR()) return toast("Fais d'abord deux décharges avec des valeurs de R différentes.", "bad");
    if (v === "aug") { ST.ans.inR = v; log("good", "Quand R augmente, l'amortissement augmente (jusqu'au régime apériodique).", "inR"); toast("✓ Bravo !", "good"); }
    else { ST.miss.inR++; log("warn", "Observation refusée : compare les deux courbes.", "inR"); toast("Refusé : compare les deux décharges.", "bad"); }
  } else if (k === "inLC") {
    if (!obsLC()) return toast("Fais d'abord deux décharges oscillantes avec des L ou des C différentes.", "bad");
    if (v === "aug") { ST.ans.inLC = v; log("good", "Quand L ou C augmente, la période augmente : T₀ = 2π√(LC).", "inLC"); toast("✓ Bravo !", "good"); }
    else { ST.miss.inLC++; log("warn", "Observation refusée : compare les pseudo-périodes des deux décharges.", "inLC"); toast("Refusé : compare les pseudo-périodes.", "bad"); }
  }
  renderTable();
}
function renderTable() {
  const box = $("#tbl"); if (!box || !ST.ans) return;
  const a = document.activeElement, keep = a && a.tagName === "INPUT" && box.contains(a) ? { k: a.dataset.k, v: a.value } : null;
  const rd = ST.read, b = rd ? bobOf(rd.bob) : bobIn(), c = rd ? capOf(rd.cap) : capIn(), lo = lastObs();
  const auto = (v, s) => `<td class="au">${v}${s ? "<small>" + s + "</small>" : ""}</td>`;
  const inp = (k, ph, unit) => ST.ans[k] != null ? `<td class="ok">${fmt(ST.ans[k], 2)} ${unit}<small>✓ Bravo !</small></td>` : want[k]() == null ? '<td class="na">—</td>' : `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-k="${k}" placeholder="${ph}"><button type="button" data-k="${k}" title="Valider">✓</button> ${unit}</td>`;
  const sel = (k, opts, on, okTxt) => okTxt ? `<b style="color:var(--good)">${okTxt} ✓</b>` : `<select data-s="${k}"${on ? "" : " disabled"}><option value="">choisis…</option>${opts.map((o) => `<option value="${o[0]}">${o[1]}</option>`).join("")}</select>`;
  const nOpts = []; for (let i = 1; i <= 16; i++) nOpts.push([String(i / 2), fHalf(i / 2)]);
  const regDone = ST.obs.filter((o) => ST.ans.reg[o.id]).map((o) => "R = " + fR(o.R) + " : " + REGN[ST.ans.reg[o.id]]).join(" · ");
  const regOn = lo && acqDone("decharge") && ST.ans.reg[lo.id] == null;
  box.innerHTML = `<table class="mt st"><tr><th>E (V)</th><th>Bobine L</th><th>C</th><th>R</th><th>Écran</th><th class="c">Δt (curseurs)</th></tr>
  <tr>${auto(ST.gen.on || rd ? fmt(rd ? rd.Ea : ST.gen.E, 1) : "—")}${auto(b ? b.t : "—")}${auto(c ? c.t : "—")}${auto(fR(rd ? rd.R : ST.Rv))}${auto(fVd(VDIV[rd ? rd.vi : ST.vi]), fTd(TDIV[rd ? rd.ti : ST.ti]))}${rd ? auto(fmt(rd.v, 2) + " ms", "de A (t = 0) à B") : '<td class="na">—<small>curseurs de l\'écran</small></td>'}</tr></table>
  <table class="mt st"><tr><th>Calcul</th><th class="c">Ton résultat</th></tr>
  <tr><td><b>n</b><small>pseudo-périodes entre A et B</small></td><td class="cq">${sel("n", nOpts, !!rd, ST.ans.n != null ? "n = " + fHalf(ST.ans.n) : "")}</td></tr>
  <tr><td><b>T = Δt ÷ n</b></td>${inp("T", "Δt ÷ n", "ms")}</tr>
  <tr><td><b>T₀ = 2π√(LC)</b><small>L en H, C en F, résultat en ms</small></td>${inp("T0", "2π√(LC)", "ms")}</tr>
  <tr><td><b>Écart relatif</b><small>|T − T₀| ÷ T₀ × 100</small></td>${inp("ec", "écart", "%")}</tr></table>
  <p class="cq" style="margin:4px 2px 2px;font-size:13px">Conclusion : T est-elle voisine de T₀ ? ${sel("d", [["oui", "oui, T ≈ T₀ (écart &lt; 10 %)"], ["non", "non, écart trop grand"]], ST.ans.ec != null, ST.ans.d ? (ST.ans.d === "oui" ? "oui, T ≈ T₀" : "non, écart trop grand") : "")}</p>
  <table class="mt st"><tr><th>Observation</th><th class="c">Ta réponse</th></tr>
  <tr><td><b>Régime de la dernière décharge</b><small>${lo ? "R = " + fR(lo.R) : "aucune décharge"}${regDone ? " · " + regDone : ""}</small></td><td class="cq">${sel("reg", [["pseudo", "pseudo-périodique"], ["aper", "apériodique"], ["per", "périodique"]], regOn, lo && ST.ans.reg[lo.id] ? REGN[ST.ans.reg[lo.id]] : "")}</td></tr>
  <tr><td><b>Quand R augmente, l'amortissement…</b></td><td class="cq">${sel("inR", [["aug", "augmente"], ["dim", "diminue"], ["nul", "ne change pas"]], obsR(), ST.ans.inR ? "augmente" : "")}</td></tr>
  <tr><td><b>Quand L ou C augmente, T…</b><small>option</small></td><td class="cq">${sel("inLC", [["aug", "augmente"], ["dim", "diminue"], ["nul", "ne change pas"]], obsLC(), ST.ans.inLC ? "augmente" : "")}</td></tr></table>`;
  box.querySelectorAll("select[data-s]").forEach((s) => (s.onchange = () => s.value && checkSel(s.dataset.s, s.value)));
  box.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") submit(i); }));
  box.querySelectorAll("td.in button").forEach((bt) => (bt.onclick = () => submit(bt.previousElementSibling)));
  if (keep) { const i = box.querySelector(`input[data-k="${keep.k}"]`); if (i) { i.value = keep.v; i.focus(); } }
}
function submit(inp) { const k = inp.dataset.k; if (!inp.value.trim()) return; if (!checkAns(k, inp.value)) { inp.value = ""; const td = inp.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; inp.focus(); } }
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }

/* ------------------------------------------------------------ bilan */
function evaluate() { /*fini*/
  if (!ST.dechN) { toast("Fais d'abord une décharge complète (charge en position 1, puis K en position 2).", "bad"); return; }
  ST.fini = true; setTimeout(() => toast("Expérience finie : clique sur l'oscilloscope ou la plaque pour voir le résultat légendé.", "good"), 1200);
  const pts = [], route = [], calc = [], more = [], rd = ST.read, H = ST.hist;
  if (rd) {
    const td = TDIV[rd.ti] * 1000, Tt = rd.Ttrue;
    if (rd.k < 4) pts.push("Δt mesuré sur " + (rd.k < 2 ? "une demi-pseudo-période" : rd.k < 3 ? "une seule pseudo-période" : "une pseudo-période et demie") + " : l'erreur de repérage d'un sommet (≈ 0,1 division) pèse sur peu d'oscillations. Mesure Δt sur plusieurs pseudo-périodes (3 ou 4).");
    if (rd.sat) pts.push("Sensibilité verticale trop petite (" + fVd(VDIV[rd.vi]) + ") : u_C atteint " + fmt(Math.abs(rd.u0), 1) + " V, les sommets sortent de l'écran (trace écrêtée) et se repèrent mal.");
    if (rd.small) pts.push("Sensibilité verticale trop grande (" + fVd(VDIV[rd.vi]) + ") : la courbe n'occupe qu'une division, les sommets se repèrent mal.");
    if (Tt && rd.win * 1000 < 2.2 * Tt) pts.push("Base de temps trop rapide (" + fTd(TDIV[rd.ti]) + ") : à peine " + fmt((rd.win * 1000) / Tt, 1) + " pseudo-période(s) à l'écran, impossible de mesurer sur plusieurs.");
    if (Tt && Tt < td) pts.push("Base de temps trop lente (" + fTd(TDIV[rd.ti]) + ") : chaque pseudo-période occupe moins d'une division, les sommets sont tassés.");
    if (ST.ans.T != null && Tt && Math.abs(ST.ans.T - Tt) / Tt > 0.05 && !pts.length) pts.push("T calculée (" + fmt(ST.ans.T, 2) + " ms) s'écarte de la pseudo-période réelle du montage (" + fmt(Tt, 2) + " ms) : lecture des curseurs imprécise.");
    if (rd.ent.on) more.push("La mesure a été faite avec le générateur d'entretien en service (k = " + rd.ent.k + " Ω) : " + (rd.reg === "per" ? "oscillations d'amplitude constante, de période T₀." : "l'amplitude n'était pas constante (k ≠ R + r)."));
  } else {
    pts.push("La pseudo-période n'a pas été mesurée : curseur B sur un sommet plusieurs pseudo-périodes plus loin, puis « Noter Δt ».");
    if (!ST.obs.some((o) => o.reg === "pseudo" || o.reg === "per")) pts.push("Aucune décharge n'a montré d'oscillation exploitable.");
  }
  if (H.noCharge) (rd ? route : pts).push("K basculé en position 2 avec un condensateur non chargé (" + H.noCharge + " fois) : pas d'énergie à échanger, aucune oscillation. Il faut d'abord K en position 1.");
  if (H.noBob) (rd ? route : pts).push("K en position 2 sans bobine (" + H.noBob + " fois) : circuit de décharge ouvert.");
  if (H.Rbig) (rd ? route : pts).push("Mesure tentée sur une décharge sans oscillation (R trop grande, régime apériodique) : il faut diminuer R pour mesurer T.");
  if (H.Kmid || ST.flags.kmid) (rd ? route : pts).push("K mal basculé : laissé au milieu ou ramené en cours d'acquisition, le condensateur ne se décharge pas dans la bobine (il faut la position 2 jusqu'à la fin de l'acquisition).");
  if (ST.unitErr) calc.push("T₀ calculée sans convertir les unités (" + ST.unitErr + " fois) : L en henry (1 mH = 10⁻³ H), C en farad (1 µF = 10⁻⁶ F).");
  if (ST.halfErr) calc.push("Confusion entre T et T/2 (" + ST.halfErr + " fois) : un maximum et le minimum suivant ne sont séparés que d'une demi-pseudo-période.");
  [["n", "n (pseudo-périodes entre les curseurs)"], ["T", LAB.T], ["T0", LAB.T0], ["ec", LAB.ec]].forEach(([k, t]) => { if (ST.ans[k] == null) calc.push("À faire : " + t + "."); else if (ST.miss[k] && !(k === "n" && ST.halfErr === ST.miss.n) && !(k === "T0" && ST.unitErr === ST.miss.T0)) calc.push(t + " : " + ST.miss[k] + " résultat(s) refusé(s) avant le bon."); });
  if (!ST.ans.d) calc.push("Conclusion à choisir dans le tableau."); else if (ST.miss.d) calc.push(ST.miss.d + " conclusion(s) refusée(s).");
  if (!ST.ans.inR) more.push("Effet de R : fais deux décharges avec des R différentes (par exemple 0 Ω et 1 kΩ) et compare l'amortissement.");
  if (!ST.ans.inLC) more.push("Effet de L et de C : change la bobine ou le condensateur et compare les pseudo-périodes (T₀ = 2π√(LC)).");
  if (ST.miss.reg) calc.push("Régime : " + ST.miss.reg + " réponse(s) refusée(s).");
  const ok = !pts.length, o = $("#overlay"); o.hidden = false;
  const b = rd ? bobOf(rd.bob) : bobIn(), c = rd ? capOf(rd.cap) : capIn();
  o.innerHTML = `<div class="card" style="max-width:900px"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · oscillations libres d'un circuit RLC série</p><h1>${ok ? "Manipulations correctes : T ≈ T₀ = 2π√(LC)" : "Manipulations à revoir"}</h1>
  <table class="mt"><tr><th>L</th><th>C</th><th>R</th><th>Δt</th><th>n</th><th>T mesurée</th><th>T₀ = 2π√(LC) (valeurs écrites)</th><th>T réelle du montage</th><th>Écart relatif</th></tr>
  <tr><td>${b ? b.t : "—"}</td><td>${c ? c.t : "—"}</td><td>${fR(rd ? rd.R : ST.Rv)}</td><td>${rd ? fmt(rd.v, 2) + " ms" : "—"}</td><td>${ST.ans.n != null ? fHalf(ST.ans.n) : "—"}</td><td>${ST.ans.T != null ? fmt(ST.ans.T, 2) + " ms ✓" : "—"}</td><td>${ST.ans.T0 != null ? fmt(ST.ans.T0, 2) + " ms ✓" : "à calculer"}</td><td>${rd && rd.Ttrue ? fmt(rd.Ttrue, 2) + " ms" : "—"}</td><td>${ST.ans.ec != null ? fmt(ST.ans.ec, 2) + " % ✓" : "—"}</td></tr></table>
  <p style="font-size:13.5px;color:var(--muted)">Les valeurs réelles de L et de C s'écartent un peu des valeurs écrites (tolérance ± 5 %) et l'amortissement allonge très peu T : T et T₀ diffèrent de quelques pour cent même quand tout est juste.</p>
  ${calc.length ? "<p><b>Tableau :</b></p><ul>" + calc.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p><b>Tableau :</b> comptage, calculs et conclusion justes. Bravo !</p>"}
  ${WHY.bilan}
  ${pts.length ? "<p><b>Ce qui a faussé la mesure :</b></p><ul>" + [...new Set(pts)].map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur sur la mesure : condensateur chargé avant la décharge, voie Y1 à ses bornes, sensibilités adaptées (plusieurs oscillations entières à l'écran), Δt mesuré sur plusieurs pseudo-périodes.</p>"}
  ${route.length ? "<p><b>Erreurs corrigées en cours de route :</b></p><ul>" + route.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : ""}
  ${more.length ? "<p><b>Pour aller plus loin :</b></p><ul>" + more.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : ""}
  <div class="row"><button class="btn" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="again" type="button">Tout remettre en ordre</button></div></div>`;
  $("#look").onclick = () => { o.hidden = true; }; $("#again").onclick = () => { o.hidden = true; resetState(); setGuide(ST.guide); };
}

/* ------------------------------------------------------------ démonstration automatique */
async function demoType(k, val) { $("#exao").hidden = false; ST.tblShown = true; renderTable(); const q = () => $(`#tbl input[data-k="${k}"]`); if (!q()) return; q().focus(); for (const ch of fmt(val, 2)) { const el = q(); if (!el || !ST.demo) return; el.value += ch; await demoWait(0.1); } await demoWait(0.4); if (q()) submit(q()); await demoWait(0.6); }
async function demoSel(k, v) { $("#exao").hidden = false; ST.tblShown = true; renderTable(); const s = $(`#tbl select[data-s="${k}"]`); if (!s) return; s.focus(); await demoWait(0.5); s.value = String(v); s.dispatchEvent(new Event("change")); await demoWait(0.6); }
async function untilD(cond) { while (ST.demo && !cond()) await demoTick(); if (!ST.demo) throw DEMO_STOP; }
const DEMO = [
  { k: "Générateur", t: "On allume le générateur de tension continue : E = 6 V servira à charger le condensateur.", why: "gen", cam: "gen", run: async () => { if (!ST.gen.on) doGen(true); await untilD(() => !isBusy()); if (ST.gen.E !== 6) setE(6); }, wait: 1 },
  { k: "Bobine", t: "On lit la plaque de la bobine (L = 100 mH, r ≈ 10 Ω) et on la pose sur son support, en série avec R.", why: "bob", cam: "bobs", run: () => placeBob("B1"), wait: 1 },
  { k: "Condensateur", t: "On lit le boîtier du condensateur non polarisé 2,2 µF et on le place entre A et B.", why: "cap", cam: "caps", run: () => placeCap("C22"), wait: 1 },
  { k: "Voie Y1", t: "On branche la voie Y1 aux bornes du condensateur : pince rouge en A, pince noire (masse) en B.", why: "probe", cam: "board", run: () => probeTo("C"), wait: 1 },
  { k: "Réglages de l'écran", t: "u_C ira de + 6 V à − 6 V : 2 V/div. T₀ = 2π√(LC) ≈ 3 ms : 2 ms/div montre six oscillations.", why: "tdiv", cam: "osc", run: async () => { setV(2); await demoWait(0.8); setT(2); }, wait: 1.2 },
  { k: "Charge", t: "K en position 1 : le condensateur se charge, u_C monte jusqu'à E = 6 V.", why: "charge", cam: "scr", run: async () => { doK(1); await untilD(() => acqDone("charge") && charged()); }, wait: 1 },
  { k: "Décharge", t: "K en position 2 : le condensateur se décharge dans la bobine et R. u_C oscille en changeant de signe, son amplitude diminue.", why: "decharge", cam: "scr", run: async () => { doK(2); await untilD(() => acqDone("decharge")); }, wait: 1.5 },
  { k: "Curseurs", t: "Curseur A au premier maximum (t = 0), curseur B déplacé de sommet en sommet jusqu'au 4ᵉ maximum suivant : Δt couvre 4 pseudo-périodes.", why: "curs", cam: "scr", run: async () => { for (let i = 0; i < 8; i++) { curStep(1); await demoWait(0.35); } noteDt(); }, wait: 1.5 },
  { k: "T = Δt ÷ n", t: "Entre A et B on compte n = 4 pseudo-périodes (8 sommets) : T = Δt ÷ 4.", why: "Tcalc", cam: "scr", run: async () => { await demoSel("n", 4); await demoType("T", want.T()); }, wait: 0.8 },
  { k: "T₀ = 2π√(LC)", t: "T₀ = 2π√(0,1 × 2,2 × 10⁻⁶) = 2,95 × 10⁻³ s = 2,95 ms (L en henry, C en farad).", why: "T0calc", cam: "scr", run: () => demoType("T0", want.T0()), wait: 0.8 },
  { k: "Comparer", t: "Écart relatif entre T et T₀ : quelques pour cent. Conclusion : T est voisine de T₀.", why: "ecart", cam: "scr", run: async () => { await demoType("ec", want.ec()); await demoSel("d", ST.ans.ec < 10 ? "oui" : "non"); }, wait: 1.5 },
  { k: "Effet de R", t: "On affiche R = 1 kΩ sur la boîte de résistances, puis on recharge le condensateur (K en position 1).", why: "inR", cam: "rbox", run: async () => { setR(1000); await untilD(() => !isBusy()); doK(1); await untilD(() => acqDone("charge") && charged()); }, wait: 1 },
  { k: "Régime apériodique", t: "K en position 2 : avec R = 1 kΩ, u_C revient vers zéro sans osciller. L'amortissement augmente avec R.", why: "Rbig", cam: "scr", run: async () => { doK(2); await untilD(() => acqDone("decharge")); await demoWait(1); await demoSel("reg", "aper"); await demoSel("inR", "aug"); }, wait: 1 },
  { k: "Bilan", t: "Pseudo-période T ≈ T₀ = 2π√(LC) ; plus R est grande, plus les oscillations s'amortissent, jusqu'au régime apériodique.", why: "bilan", cam: "wide", run: evaluate, wait: 0.5 },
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
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); look("wide"); log("info", "Entrée au labo. Objectif : observer les oscillations libres d'un circuit RLC série, mesurer la pseudo-période T et la comparer à T₀ = 2π√(LC).", "circuit"); };
$("#reset").onclick = () => { resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); }; $("#btnTable").onclick = openTable;
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); resetState(); stepButtons(); cadrages(); demoButtons();
/*legendes-rlc*/ // légendes : on nomme le matériel, les bornes, la trace et les repères de l'écran ; le résultat (régime, T) seulement après le bilan
{ const sp = (xp, yp) => gpos(X.lcdC, [(xp / CVW - 0.5) * SW, (0.5 - yp / CVH) * SH, 0.001]).toArray();
  const Y0 = GY + (NDY - GND) * DV, X0 = GX + TRIG * DV;
  LEGS.scr = [{ at: () => sp(GX + 6.5 * DV, GY + 1.2 * DV), t: "Trace de la voie Y1", m: () => (ST.acq && ST.acq.probe === "C" ? "tension u_C aux bornes du condensateur" : "voie non branchée"), c: "#c9a020", on: () => !!ST.acq },
    { at: () => sp(GX + 8, Y0), t: "Niveau zéro (masse)", m: "repère « 1 ▸ », au milieu de l'écran", c: "#7a8a40" },
    { at: () => sp(X0, GY + 10), t: "Déclenchement", m: "instant du basculement de K (t = 0)", c: "#ff9f43" },
    { at: () => sp(GX + 1.5 * DV, CVH - 30), t: "Réglages", m: "sensibilité verticale · base de temps", c: "#5d6670" },
    { at: () => sp(GX + 9 * DV, GY + NDY * DV - 40), t: "Curseurs A et B", m: "Δt entre le déclenchement et le sommet choisi", c: "#2aa8c8", on: () => !!ST.curs },
    { fin: true, at: () => sp(GX + 4 * DV, GY + 2 * DV), t: "Résultat", m: () => (ST.read ? "mesure notée : T = " + (ST.ans.T != null ? fmt(ST.ans.T, 2) : fmt(ST.read.v / (ST.read.k / 2), 2)) + " ms · T₀ = " + (want.T0() != null ? fmt(want.T0(), 2) : "—") + " ms · régime " + REGN[ST.read.reg] : "T non mesurée"), c: "#1f7a4d" }];
  LEGS.board = [{ at: () => gpos(X.lever, [0, 0.032, 0]).toArray(), t: "Interrupteur K", m: "1 : charge · 2 : décharge dans L et R", c: "#d8262b" },
    { at: () => [SOCK[0], SOCK[1] + 0.03, SOCK[2]], t: () => "Condensateur " + (capIn() ? capIn().t : ""), m: "non polarisé", c: "#1f4f9e", on: () => !!ST.capIn },
    { at: () => [BSOCK[0], BSOCK[1] + 0.08, BSOCK[2]], t: () => "Bobine " + (bobIn() ? bobIn().t : ""), m: "inductance L, résistance r", c: "#a0601e", on: () => !!ST.bobIn },
    { at: () => [PA[0], PA[1] + 0.014, PA[2]], t: "Borne A", m: "pince rouge (signal)", c: "#d8262b" },
    { at: () => [PB[0], PB[1] + 0.014, PB[2]], t: "Borne B", m: "masse commune (borne − du générateur)", c: "#1d2836" },
    { at: () => bp(0.015, -0.075, BT + 0.01), t: "Vers le conducteur ohmique", m: "boîte de résistances R", c: "#7a5a10", on: () => window.innerHeight > 440 },
    { at: () => bp(0.05, -0.012, BT + 0.012), t: "Générateur d'entretien", m: () => (ST.ent.on ? "en service" : "court-circuité"), c: "#2e8b57", on: () => window.innerHeight > 440 },
    { fin: true, at: () => [SOCK[0] - 0.03, SOCK[1] + 0.04, SOCK[2]], t: "Résultat", m: () => (ST.read ? "décharge dans L = " + (bobOf(ST.read.bob) || {}).t + " · Δt = " + fmt(ST.read.v, 2) + " ms sur " + fHalf(ST.read.k / 2) + " pseudo-période(s)" : "mesure à refaire"), c: "#1f7a4d" }];
  LEGS.gen = [{ at: () => gpos(X.gen, [-0.045, 0.09, 0.09]).toArray(), t: "Affichage de E", m: "tension de charge", c: "#d8262b" }, { at: () => gpos(X.gen, [0.03, 0.035, 0.1]).toArray(), t: "Borne +", m: "vers K (position 1)", c: "#d8262b" }, { at: () => gpos(X.gen, [0.075, 0.035, 0.1]).toArray(), t: "Borne −", m: "masse commune", c: "#1d2836" }];
  LEGS.osc = [{ at: () => gpos(X.osc, [0.078, 0.138, 0.14]).toArray(), t: "Sensibilité verticale", m: "VOLTS/DIV", c: "#c9a020" }, { at: () => gpos(X.osc, [0.138, 0.138, 0.14]).toArray(), t: "Base de temps", m: "TIME/DIV", c: "#5d6670" }, { at: () => gpos(X.osc, [0.078, 0.062, 0.145]).toArray(), t: "Entrée de la voie Y1", m: "câble BNC", c: "#c9a020" }];
  LEGS.bobs = BOBS.map((Bo) => ({ at: () => gpos(X.bobs[Bo.n], [0, 0.075, 0]).toArray(), t: "Bobine " + Bo.t, m: "r ≈ " + Bo.r0 + " Ω", c: "#a0601e" })).concat(CAPS.map((C) => ({ at: () => gpos(X.caps[C.n], [0, 0.03, 0]).toArray(), t: "Condensateur " + C.t, m: "non polarisé", c: "#1f4f9e", on: () => ST.capIn !== C.n })));
  LEGS.ent = [{ at: () => gpos(X.ent, [-0.03, 0.044, 0.05]).toArray(), t: "Valeur de k", m: "en ohm (u_G = k·i)", c: "#2e8b57" }, { at: () => gpos(X.ent, [0.035, 0.044, 0.05]).toArray(), t: "Réglage de k", c: "#5d6670" }, { at: () => gpos(X.ent, [-0.052, 0.018, 0.05]).toArray(), t: "Voyant « en service »", c: "#2e8b57" }];
  RESVIEW.osc = RESVIEW.scr = RESVIEW.vdiv = RESVIEW.tdiv = "scr"; RESVIEW.board = RESVIEW.K = RESVIEW.probe = RESVIEW.C1 = RESVIEW.C22 = RESVIEW.C47 = RESVIEW.B1 = RESVIEW.B4 = RESVIEW.rbox = RESVIEW.gen = RESVIEW.ent = "board";
}
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, onClick, openMenu, focusTool, closeMenu, resetState, ST, evaluate, TOOLS, X, suggest, L, look, menuFor, NAMES, INFO, DEMO, doGen, setE, setR, placeCap, removeCap, placeBob, removeBob, probeTo, setV, setT, doK, curStep, noteDt, entOn, entK, checkAns, checkSel, want, renderTable, runDemo, stopDemo, uNow, regOf, Tpseudo, extrema, drawScreen, runQueue };
/* pas de mains gantées (demande de l'enseignant, nov. 2026) */
