/* ============================================================ Physique · 2ᵉ Bac PC BIOF · Dipôle RL : tension aux bornes d'une bobine
   TP du cadre de référence (annexe 2), chapitre Dipôle RL (cours phys_ch7_dipole_RL ; capacités RL1 à RL7 du cadre).
   Montage : générateur de tension continue E, interrupteur K, bobine (inductance L, résistance r) et conducteur ohmique R
   (boîte de résistances) en série ; une diode, montée en parallèle sur le dipôle RL (bloquée pendant l'établissement),
   laisse passer le courant de la bobine à l'ouverture de K. La voie Y1 d'un oscilloscope numérique à mémoire visualise
   u_R(t) = R·i(t) aux bornes du conducteur ohmique (image de i), masse de l'oscilloscope au point commun B.
   Formules (cadre de référence 2BAC PC, écrites comme dans le cadre) :
     u_b = L·di/dt + r·i ; u_R = R·i ; u_R + u_b = E ; L·di/dt + (R + r)·i = E ; i(t) = I₀(1 − e^(−t/τ)) ; I₀ = E/(R + r) ;
     τ = L/(R + r) ; i(τ) = 0,63·I₀ (établissement), 0,37·I₀ (rupture : L·di/dt + (R + r)·i = 0, i(t) = I₀·e^(−t/τ)) ;
     régime permanent : la bobine se comporte comme une résistance r (u_b = r·I₀).
   Constantes et tolérances : bobine de lycée 1000 spires, L = 40 mH sans noyau, 200 mH avec noyau de fer, r ≈ 10 Ω
   (valeurs du cadre : « r de la bobine : 5 ou 10 Ω dans les nationaux », « L de 2 mH à 1 H ; τ de 2 µs à 10 ms ») ;
   boîte de résistances à décades ± 1 % ; ohmmètre au 0,1 Ω ; oscilloscope : écran 10 × 8 divisions, déclenchement au
   basculement de K (repère à 1 division du bord gauche), masse à 1 division du bas, curseurs au 1/25 de division en tension et au 1/50 en temps,
   données mémorisées écrêtées à la sensibilité de l'acquisition. Diode supposée idéale (tension seuil nulle, comme au
   national 2025 R).
   Aléa pédagogique : L réelle tirée dans ± 5 % de la valeur marquée (avec et sans noyau), r réelle tirée entre 8,6 et
   11,8 Ω (mesurée à l'ohmmètre, l'étiquette ne donne que « r ≈ 10 Ω ») : τ lu ≠ L/(R + r) de quelques pour cent.
   Simplifications signalées : le balayage est ralenti (9 divisions en ≈ 3 s) pour voir la courbe se tracer, le temps
   affiché est celui de la base de temps ; rupture sans diode : i s'annule en ≈ 2 µs (étincelle entre les contacts). */
const RS = [10, 22, 47, 100, 220]; // Ω, boîte de résistances
const LNOM = { false: 0.04, true: 0.2 }; // H, inductance marquée sans / avec noyau de fer
const ES = [4, 6, 8, 12]; // V
const VDIV = [0.5, 1, 2, 5]; // V/div
const TDIV = [0.0001, 0.0002, 0.0005, 0.001, 0.002, 0.005]; // s/div
const NDX = 10, NDY = 8, TRIG = 1, GND = 1, SWEEP = 3; // écran ; déclenchement à 1 division ; masse à 1 division du bas ; balayage ralenti (s)
const GEN = { x: -0.6, z: -0.16 }, RB = { x: 0.06, z: -0.25 }, BD = { x: 0.02, z: 0.0 }, BT = 0.014, OSC = { x: 0.47, z: -0.17 }, BOB = { x: -0.33, z: -0.15 }, TRAY = { x: -0.25, z: 0.13 }, OHM = { x: -0.46, z: 0.15 };
const BAX = 0.037; // hauteur de l'axe de la bobine
const bp = (lx, lz, y = BT) => [BD.x + lx, y, BD.z + lz]; // point sur la plaque de montage (repère de la paillasse)
const PST = { Ep: [-0.125, -0.06], Em: [-0.125, 0.065], P: [-0.02, -0.06], Bo: [0.03, -0.08], A: [0.09, -0.045], Ra: [0.135, -0.08], Rb: [0.135, -0.02], B: [0.09, 0.065], D1: [-0.02, 0.025], D2: [0.05, 0.025] };
const PP = (k) => bp(PST[k][0], PST[k][1]);
const KPOS = [-0.075, -0.06]; // interrupteur K sur la plaque
const RT = [[RB.x + 0.045, 0.07, RB.z + 0.04], [RB.x + 0.08, 0.07, RB.z + 0.04]]; // bornes de la boîte de résistances
const BTM = [[BOB.x - 0.02, 0.079, BOB.z], [BOB.x + 0.02, 0.079, BOB.z]]; // bornes de la bobine
const SW = 0.17, SH = 0.139, CVW = 880, CVH = 720, GX = 40, GY = 16, DV = 80; // écran de l'oscilloscope (m) et sa texture (px)
const fR = (R) => R + " Ω";
const fL = (L) => (L < 1 ? Math.round(L * 1000) + " mH" : fmt(L, 2) + " H");
const fVd = (v) => (v < 1 ? "0,5" : String(v)) + " V/div";
const fTd = (t) => (t < 0.001 ? fmt(t * 1000, 1) : String(Math.round(t * 1000))) + " ms/div";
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
function bobLabelTex() { // étiquette enroulée sur le bobinage : dessin tourné (u = tour de la bobine, v = son axe)
  return canvasTex(420, 512, (x, w, h) => {
    x.save(); x.translate(0, h); x.rotate(-Math.PI / 2); // repère de l'étiquette : largeur h (le long de l'axe), hauteur w
    const LW = h, LH = w; x.fillStyle = "#f4f1e6"; x.fillRect(0, 0, LW, LH); x.fillStyle = "#1f4f9e"; x.fillRect(0, 0, LW, 62);
    x.fillStyle = "#fff"; x.font = "bold 40px Arial"; x.textAlign = "center"; x.fillText("BOBINE 1000 spires", LW / 2, 45);
    x.fillStyle = "#1d2836"; x.font = "bold 50px Arial"; x.fillText("L = 40 mH", LW / 2, 125); x.font = "bold 30px Arial"; x.fillText("(sans noyau)", LW / 2, 160);
    x.font = "bold 46px Arial"; x.fillStyle = "#8a2a1a"; x.fillText("L = 200 mH", LW / 2, 215); x.font = "bold 30px Arial"; x.fillText("(avec noyau de fer)", LW / 2, 250);
    x.fillStyle = "#1d2836"; x.font = "bold 46px Arial"; x.fillText("r ≈ 10 Ω", LW / 2, 305);
    x.restore();
  });
}
function clipMk(col, tip) { // pince crocodile (oscilloscope) ou pointe de touche (ohmmètre)
  const c = new THREE.Group(); g0.add(c);
  if (tip) { cyl(0.0011, 0.0011, 0.014, M.chrome, c, 0, 0.007, 0, 8); cyl(0.0045, 0.0035, 0.05, std(col, 0.5), c, 0, 0.039, 0, 16); cyl(0.0058, 0.0058, 0.004, std(col, 0.5), c, 0, 0.016, 0, 16); }
  else { box(0.0034, 0.013, 0.0065, M.chrome, c, 0, 0.0065, 0); cyl(0.0048, 0.0042, 0.03, std(col, 0.5), c, 0, 0.028, 0, 16); cyl(0.003, 0.0048, 0.008, std(col, 0.5), c, 0, 0.047, 0, 12); }
  box(0.02, 0.06, 0.02, new THREE.MeshBasicMaterial({ visible: false }), c, 0, 0.03, 0).castShadow = false; return c;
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
  // --- boîte de résistances à décades (conducteur ohmique R), derrière la plaque
  const B = new THREE.Group(); B.position.set(RB.x, 0, RB.z); g.add(B); X.rbox = B;
  rbox(0.2, 0.07, 0.12, 0.006, std(0x3a3f46, 0.5), B, 0, 0.035, 0); feet(B, 0.16, 0.09);
  const P = new THREE.Group(); P.position.set(0, 0.0712, 0); P.rotation.x = -Math.PI / 2; B.add(P);
  box(0.19, 0.11, 0.0012, std(0x1d2126, 0.45), P, 0, 0, 0);
  X.kR = [1000, 100, 10, 1].map((d, k) => { const x = -0.066 + k * 0.044; pr(0.04, 0.01, P, x, 0.04, 0.0008, [{ t: "× " + d + " Ω", b: true, s: 0.75, c: "#e8e2c8" }]); return knobDial(P, x, 0.012, 0.0006, 0.013, std(0x1a1a1c, 0.5)); });
  rbox(0.08, 0.02, 0.002, 0.002, std(0xe9e4cf, 0.6), P, -0.035, -0.03, 0.001); X.rLcd = lcd(0.076, 0.017, P, -0.035, -0.03, 0.0022, "#1b1f24", "#e9e4cf");
  pr(0.17, 0.03, B, 0, 0.036, 0.0605, [{ t: "BOÎTE DE RÉSISTANCES À DÉCADES", b: true, s: 0.4, c: "#e8e2c8" }, { t: "conducteur ohmique R · ± 1 %", s: 0.34, c: "#b9b39c" }]);
  RT.forEach((p, k) => post(g, p[0], p[1], p[2], k ? 0x1a1a1c : 0xd8262b));
  tool("rbox", B, [0, 0.11, 0]);
  // --- bobine 1000 spires (axe horizontal), noyau de fer amovible
  const Bo = new THREE.Group(); Bo.position.set(BOB.x, 0, BOB.z); g.add(Bo); X.bob = Bo;
  const flange = std(0x2b2f35, 0.5);
  for (const s of [-1, 1]) { rbox(0.006, 0.072, 0.072, 0.004, flange, Bo, s * 0.037, BAX, 0); box(0.0008, 0.023, 0.023, std(0x050506, 0.9), Bo, s * 0.0404, BAX, 0).castShadow = false; }
  const cu = canvasTex(256, 1024, (x, w, h) => { for (let j = 0; j < h; j += 6) { x.fillStyle = (j / 6) % 2 ? "#b8692f" : "#d58a45"; x.fillRect(0, j, w, 6); } x.fillStyle = "rgba(255,230,190,.25)"; x.fillRect(0, 0, w * 0.18, h); });
  cyl(0.0262, 0.0262, 0.068, std(0xffffff, 0.35, 0.6, { map: cu }), Bo, 0, BAX, 0, 40).rotation.z = Math.PI / 2;
  const lb = mesh(new THREE.CylinderGeometry(0.0268, 0.0268, 0.056, 32, 1, true, -1.05, 2.1), std(0xffffff, 0.6, 0, { map: bobLabelTex() }), Bo, 0, BAX, 0); lb.rotation.z = -Math.PI / 2; lb.castShadow = false;
  rbox(0.08, 0.006, 0.03, 0.002, flange, Bo, 0, BAX + 0.039, 0);
  BTM.forEach((p, k) => post(Bo, p[0] - BOB.x, p[1], 0, k ? 0x1a1a1c : 0xd8262b));
  pr(0.05, 0.008, Bo, 0, BAX + 0.039, 0.0152, [{ t: "BOBINE 1000 SPIRES", b: true, s: 0.8, c: "#e8eef6" }]);
  box(0.09, 0.09, 0.08, new THREE.MeshBasicMaterial({ visible: false }), Bo, 0, BAX + 0.005, 0).castShadow = false;
  tool("bob", Bo, [0, 0.13, 0]);
  // --- plateau : diode sur support et noyau de fer
  const T = new THREE.Group(); T.position.set(TRAY.x, 0, TRAY.z); g.add(T);
  rbox(0.22, 0.012, 0.1, 0.004, std(0xe9e4d6, 0.6), T, 0, 0.006, 0);
  pr(0.2, 0.014, T, 0, 0.0122, 0.041, [{ t: "DIODE SUR SUPPORT · NOYAU DE FER", b: true, s: 0.5, c: "#1d2836" }]).rotation.x = -Math.PI / 2;
  const core = new THREE.Group(); g.add(core); X.core = core;
  const lam = canvasTex(512, 64, (x, w, h) => { x.fillStyle = "#858c94"; x.fillRect(0, 0, w, h); for (let j = 0; j < h; j += 8) { x.fillStyle = "#5c636b"; x.fillRect(0, j, w, 1.5); } });
  box(0.12, 0.019, 0.019, std(0xffffff, 0.4, 0.75, { map: lam }), core, 0, 0, 0); box(0.124, 0.03, 0.03, new THREE.MeshBasicMaterial({ visible: false }), core, 0, 0, 0).castShadow = false;
  core.position.set(TRAY.x + 0.04, 0.012 + 0.0096, TRAY.z - 0.008); tool("core", core, [0, 0.05, 0]);
  const D = new THREE.Group(); g.add(D); X.diode = D;
  rbox(0.085, 0.006, 0.024, 0.003, std(0xe8e8e2, 0.5), D, 0, 0.003, 0);
  for (const s of [-1, 1]) { cyl(0.0018, 0.0018, 0.006, M.chrome, D, s * 0.035, -0.002, 0, 8); rod([s * 0.03, 0.006, 0], [s * 0.03, 0.012, 0], 0.0006, M.chrome, D); rod([s * 0.03, 0.012, 0], [s * 0.005, 0.012, 0], 0.0006, M.chrome, D); }
  cyl(0.0032, 0.0032, 0.011, std(0x141414, 0.45), D, 0, 0.012, 0, 20).rotation.z = Math.PI / 2; cyl(0.0034, 0.0034, 0.002, std(0xd9d9d9, 0.4), D, -0.0038, 0.012, 0, 20).rotation.z = Math.PI / 2;
  pr(0.05, 0.007, D, 0, 0.0062, 0.0075, [{ t: "|◀  diode", b: true, s: 0.85, c: "#1d2836" }]).rotation.x = -Math.PI / 2;
  box(0.09, 0.03, 0.03, new THREE.MeshBasicMaterial({ visible: false }), D, 0, 0.01, 0).castShadow = false;
  D.position.set(TRAY.x - 0.07, 0.012 + 0.004, TRAY.z); D.rotation.y = Math.PI / 2; tool("diode", D, [0, 0.05, 0]);
  // --- multimètre (ohmmètre) et ses pointes de touche
  const OM = new THREE.Group(); OM.position.set(OHM.x, 0, OHM.z); g.add(OM); X.ohm = OM;
  const Tg = new THREE.Group(); Tg.position.set(0, 0.034, 0); Tg.rotation.x = -1.18; OM.add(Tg); X.ohmT = Tg;
  rbox(0.088, 0.165, 0.034, 0.01, std(0xf0c419, 0.55), Tg, 0, 0, 0); rbox(0.074, 0.15, 0.004, 0.004, std(0x2a2e33, 0.5), Tg, 0, 0, 0.016);
  rbox(0.066, 0.032, 0.003, 0.003, M.lcdBezel, Tg, 0, 0.045, 0.0185); X.ohmLcd = lcd(0.06, 0.026, Tg, 0, 0.045, 0.0202, "#16191c", "#b9c7b3"); X.ohmLcd.set("OL", "Ω");
  X.kO = knobDial(Tg, 0, -0.008, 0.0185, 0.017, M.black); pr(0.07, 0.01, Tg, 0, 0.018, 0.0185, [{ t: "Ω  ·  V  ·  A", b: true, s: 0.8, c: "#e8eef6" }]);
  post(Tg, -0.02, -0.058, 0.017, 0x1a1a1c, false); post(Tg, 0.02, -0.058, 0.017, 0xd8262b, false);
  pr(0.07, 0.009, Tg, 0, -0.072, 0.0185, [{ t: "COM          VΩ", b: true, s: 0.8, c: "#e8eef6" }]); pr(0.07, 0.01, Tg, 0, 0.07, 0.0185, [{ t: "MULTIMÈTRE", b: true, s: 0.8, c: "#ffd23f" }]);
  X.oPr = [clipMk(0xd8262b, true), clipMk(0x1a1a1c, true)]; X.oPrHome = [[OHM.x + 0.06, 0.0046, OHM.z + 0.09], [OHM.x + 0.06, 0.0046, OHM.z + 0.12]];
  X.oCab = [std(0xd8262b, 0.5), std(0x1a1a1c, 0.5)].map((m) => { const c = mesh(new THREE.BufferGeometry(), m, g); c.castShadow = false; c.userData.tool = "ohm"; return c; });
  tool("ohm", OM, [0, 0.12, 0]); X.oPr.forEach((p) => p.traverse((o) => (o.userData.tool = "ohm")));
  // --- plaque de montage : schéma imprimé, bornes, interrupteur K, emplacement de la diode
  const Bd = new THREE.Group(); Bd.position.set(BD.x, 0, BD.z); g.add(Bd); X.board = Bd;
  rbox(0.3, BT, 0.2, 0.004, std(0xf3f2ec, 0.6), Bd, 0, BT / 2, 0);
  const sch = mesh(new THREE.PlaneGeometry(0.296, 0.196), std(0xffffff, 0.7, 0, { map: canvasTex(1184, 784, drawSchematic) }), Bd, 0, BT + 0.0006, 0); sch.rotation.x = -Math.PI / 2; sch.castShadow = false;
  const pc = { Ep: 0xd8262b, Em: 0x1a1a1c, P: 0xe0b020, Bo: 0x8a9099, A: 0xd8262b, Ra: 0x8a9099, Rb: 0x8a9099, B: 0x1a1a1c, D1: 0x8a9099, D2: 0x8a9099 };
  for (const k in PST) post(Bd, PST[k][0], BT, PST[k][1], pc[k]);
  const K = new THREE.Group(); K.position.set(KPOS[0], BT, KPOS[1]); Bd.add(K);
  rbox(0.058, 0.006, 0.02, 0.002, std(0x1b1d20, 0.5), K, 0, 0.003, 0); for (const sx of [-1, 1]) box(0.006, 0.012, 0.012, M.chrome, K, sx * 0.02, 0.011, 0);
  const lev = new THREE.Group(); lev.position.set(-0.02, 0.017, 0); K.add(lev); X.lever = lev;
  box(0.042, 0.0025, 0.006, M.chrome, lev, 0.021, 0, 0); cyl(0.0035, 0.0035, 0.014, std(0xd8262b, 0.4), lev, 0.043, 0.007, 0, 16);
  X.spark = sph(0.007, new THREE.MeshBasicMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.95 }), K, 0.02, 0.02, 0); X.spark.visible = false; X.spark.castShadow = false;
  box(0.07, 0.05, 0.04, new THREE.MeshBasicMaterial({ visible: false }), K, 0, 0.02, 0).castShadow = false;
  tool("board", Bd, [0, 0.07, 0]); tool("K", K, [0, 0.06, 0]);
  // fils de connexion (courbés) : générateur → plaque, bobine → plaque, plaque → boîte de résistances
  const wr = std(0xd8262b, 0.5), wb = std(0x1a1a1c, 0.5), wy = std(0xe0b020, 0.5), up = (p, d = 0.012) => [p[0], p[1] + d, p[2]];
  wire([GEN.x + 0.03, 0.035, GEN.z + 0.1], up(PP("Ep")), wr, g, 0.02, 0.0022);
  wire([GEN.x + 0.075, 0.035, GEN.z + 0.1], up(PP("Em")), wb, g, 0.02, 0.0022);
  wire(up(BTM[0], 0.013), up(PP("P")), wy, g, -0.04, 0.0022);
  wire(up(BTM[1], 0.013), up(PP("Bo")), wy, g, -0.05, 0.0022);
  wire(up(PP("Ra")), up(RT[0]), wy, g, -0.02, 0.0022);
  wire(up(PP("Rb")), up(RT[1]), wy, g, -0.03, 0.0022);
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
  X.clipR = clipMk(0xd8262b); X.clipB = clipMk(0x1a1a1c); X.clipHome = [[0.27, 0.0048, 0.11], [0.32, 0.0048, 0.12]];
  X.cab = [std(0x16181b, 0.6), std(0xd8262b, 0.5), std(0x1a1a1c, 0.5)].map((m) => { const c = mesh(new THREE.BufferGeometry(), m, g); c.castShadow = false; c.userData.tool = "probe"; return c; });
  tool("probe", X.clipR, [0, 0.07, 0]); X.clipB.traverse((o) => (o.userData.tool = "probe"));
  // --- cahier de TP
  const cah = rbox(0.21, 0.008, 0.27, 0.002, std(0x2c5f9e, 0.6), g, 0.62, 0.004, 0.17); cah.rotation.y = -0.08;
  pr(0.19, 0.25, cah, 0, 0.0045, 0, [{ t: "TP · Dipôle RL", b: true, s: 0.045, y: 0.07 }, { t: "établissement et rupture du courant", s: 0.034, y: 0.14 }, { t: "u_b = L·di/dt + r·i", b: true, s: 0.038, y: 0.23 }, { t: "L·di/dt + (R + r)·i = E", b: true, s: 0.036, y: 0.31 }, { t: "i(t) = I₀(1 − e^(−t/τ))", b: true, s: 0.038, y: 0.39 }, { t: "I₀ = E/(R + r) · u_R = R·i", s: 0.034, y: 0.47 }, { t: "τ = L/(R + r) (L en H, R et r en Ω)", s: 0.032, y: 0.55 }, { t: "i(τ) = 0,63·I₀ · rupture : 0,37·I₀", s: 0.032, y: 0.63 }, { t: "1 mH = 10⁻³ H", s: 0.032, y: 0.71 }, { t: "diode en parallèle : pas d'étincelle", s: 0.03, y: 0.79 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  glassEdges(g);
}
function drawSchematic(x, w, h) {
  const P = (lx, lz) => [((lx + 0.148) / 0.296) * w, ((lz + 0.098) / 0.196) * h];
  x.fillStyle = "#f3f2ec"; x.fillRect(0, 0, w, h); x.strokeStyle = "#c9c5b8"; x.lineWidth = 2; for (let i = 0; i < w; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (let j = 0; j < h; j += 40) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
  const path = (pts, col = "#2b3a4a", dash) => { x.strokeStyle = col; x.lineWidth = 10; x.lineJoin = "round"; x.setLineDash(dash || []); x.beginPath(); pts.forEach((p, i) => { const q = P(p[0], p[1]); if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); x.stroke(); x.setLineDash([]); };
  path([[-0.125, -0.06], [-0.095, -0.06]], "#c0392b"); // E+ → K
  path([[-0.055, -0.06], [-0.02, -0.06]], "#c0392b"); // K → P
  path([[-0.02, -0.06], [-0.02, 0.025]]); // P → diode
  path([[0.05, 0.025], [0.05, 0.065]]); // diode → masse
  path([[0.03, -0.08], [0.03, -0.045], [0.09, -0.045], [0.112, -0.045], [0.112, -0.08], [0.135, -0.08]]); // bobine → A → vers R
  path([[0.135, -0.02], [0.135, 0.065], [-0.125, 0.065]], "#1d2836"); // R → B → masse commune
  path([[-0.012, 0.025], [0.042, 0.025]], "#9aa3ad", [16, 12]); // emplacement de la diode
  const T = (t, lx, lz, s = 34, c = "#1d2836", al = "center") => { const q = P(lx, lz); x.fillStyle = c; x.font = `bold ${s}px Arial`; x.textAlign = al; x.textBaseline = "middle"; x.fillText(t, q[0], q[1]); };
  T("E (+)", -0.125, -0.038, 32, "#c0392b"); T("masse (−)", -0.118, 0.088, 30); T("K", -0.075, -0.083, 44); T("P", -0.036, -0.074, 40, "#a07a10");
  T("vers la bobine (L, r)", 0.008, -0.093, 26, "#a07a10"); T("A", 0.07, -0.03, 40, "#c0392b"); T("vers R", 0.115, -0.093, 26, "#7a5a10"); T("B", 0.09, 0.085, 40);
  T("diode", 0.015, 0.045, 28, "#5d6670"); T("|◀", 0.015, 0.008, 34, "#5d6670");
  x.fillStyle = "#6b7280"; x.font = "24px Arial"; x.textAlign = "left"; x.fillText("diode en parallèle sur le dipôle RL", P(-0.145, 0)[0], P(0, -0.012)[1]);
}

/* ------------------------------------------------------------ état physique */
const ST = {};
const Lreal = (core = ST.core) => LNOM[core] * ST.dL[core];
const tauR = () => Lreal() / (ST.Rv + ST.rReal); // constante de temps réelle (s)
const Ea = () => (ST.gen.on ? ST.gen.E : 0);
const segAt = (t) => { const S = ST.segs; for (let i = S.length - 1; i >= 0; i--) if (S[i].ts <= t) return S[i]; return S[0]; };
const iOf = (s, t) => (s.tau <= 0 ? s.iF : s.iF + (s.i0 - s.iF) * Math.exp(-(t - s.ts) / s.tau));
const iNow = () => iOf(ST.segs[ST.segs.length - 1], ST.tc);
function vProbe(t, probe) { // u_R = R·i ; u_b = L·di/dt + r·i (di/dt = (iF − i)/τ dans chaque segment)
  const s = segAt(t), i = iOf(s, t);
  if (probe === "R") return s.R * i;
  if (probe === "L") return (s.tau > 0 ? (s.L * (s.iF - i)) / s.tau : 0) + s.r * i;
  return 0;
}
function newSeg() { // nouvel état du circuit (K, E, R, L changés) : i est continue dans la bobine
  const i = iNow(), L = Lreal(), Rt = ST.Rv + ST.rReal, E = Ea();
  let iF = 0, tau = L / Rt, spark = false;
  if (ST.K === 1) iF = E / Rt;
  else if (!ST.diode) { spark = Math.abs(i) > 1e-3; tau = Math.abs(i) > 1e-4 ? 2e-6 : L / Rt; } // sans diode : le courant est coupé brutalement
  ST.segs.push({ ts: ST.tc, i0: i, iF, tau, R: ST.Rv, r: ST.rReal, L, K: ST.K, Ea: E, spark }); if (ST.segs.length > 60) ST.segs.splice(0, ST.segs.length - 60);
}
function resetState() { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; }
  Object.assign(ST, { q: [], busy: false, ev: [], flags: {}, attempts: (ST.attempts || 0) + 1, demo: false, cur: null, guide: ST.guide == null ? true : ST.guide, clk: 0,
    gen: { on: false, E: 6 }, Rv: 0, core: false, diode: false, K: 0, probe: null, vi: 0, ti: 0, touchV: false, touchT: false, rMeas: null, ohmOn: false, ohmLive: 0,
    tc: 0, segs: [], acq: null, acqN: 0, curs: null, read: null, readD: null, readX: null, etabN: 0, ruptN: 0, sparkN: 0, sparkT: 0, hist: [],
    ans: { a: null, b: null, c: null, d: null, e: null, fL: null, fR: null }, miss: { a: 0, b: 0, c: 0, d: 0, e: 0, f: 0 }, unitErr: 0, rForgot: 0, tblShown: false, camNext: null,
    rReal: 8.6 + Math.random() * 3.2, dL: { false: 1 + (Math.random() - 0.5) * 0.1, true: 1 + (Math.random() - 0.5) * 0.1 } });
  ST.segs.push({ ts: 0, i0: 0, iF: 0, tau: 0, R: 0, r: ST.rReal, L: Lreal(), K: 0, Ea: 0, spark: false });
  if (!X.gen) return;
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); }
  X.lever.rotation.set(0, 0, 0.9); X.spark.visible = false;
  X.clipB.position.set(...X.clipHome[1]); X.clipB.rotation.set(0, 0, Math.PI / 2); X.clipR.position.set(...X.clipHome[0]); X.clipR.rotation.set(0, 0, Math.PI / 2); X.cabKey = "";
  X.oPr.forEach((p, k) => { p.position.set(...X.oPrHome[k]); p.rotation.set(0, 0, Math.PI / 2); }); X.oCabKey = "";
  if (L.ctl) L.ctl.enabled = true; X.scr.key = "";
  $("#events").innerHTML = ""; renderTable();
}

/* ------------------------------------------------------------ explications */
const WHY = {
  circuit: `<p>Le <b>dipôle RL</b> : une bobine (inductance L, résistance r) en série avec un conducteur ohmique R. Quand on ferme K, il reçoit un <b>échelon de tension</b> E ; la bobine <b>retarde l'établissement du courant</b>. L'oscilloscope visualise u_R(t) = R·i(t), l'image de i(t).</p><p class="eq">L·di/dt + (R + r)·i = E</p>`,
  gen: `<p>Le <b>générateur de tension continue</b> impose la tension E. On le règle avant de fermer K (par exemple 6 V) ; sa borne − est reliée à la masse commune B du montage.</p>`,
  rbox: `<p>La <b>boîte de résistances à décades</b> est le conducteur ohmique R (10 Ω à 220 Ω). La tension à ses bornes u_R = R·i a la même forme que i : c'est elle qu'on visualise. Avec R = 0, u_R reste nulle et on ne voit rien.</p><p class="eq">u_R = R·i</p>`,
  bob: `<p>La <b>bobine</b> : un long fil de cuivre enroulé (1000 spires). Deux grandeurs : l'<b>inductance L</b> en henry (H) et la <b>résistance r</b> du fil en ohm. En convention récepteur : u_b = L·di/dt + r·i. En régime permanent (i constante), elle se comporte comme une résistance r.</p><p class="eq">u_b = L·di/dt + r·i</p>`,
  core: `<p>Le <b>noyau de fer</b> enfoncé dans la bobine <b>augmente son inductance</b> (ici de 40 mH à 200 mH, valeurs marquées). La résistance r du fil ne change pas. On ne modifie le montage que K ouvert.</p>`,
  ohm: `<p>L'<b>ohmmètre</b> mesure la résistance r du fil de la bobine, <b>K ouvert</b> (circuit hors tension). L'étiquette ne donne que « r ≈ 10 Ω » : la mesure donne la vraie valeur, utile pour I₀ = E/(R + r) et τ = L/(R + r).</p>`,
  ohmLive: `<p><b>Ohmmètre dans un circuit sous tension</b> : la mesure est fausse (l'ohmmètre envoie lui-même un petit courant) et l'appareil peut être endommagé. On ouvre K, puis on mesure r.</p>`,
  diode: `<p>La <b>diode</b> est montée <b>en parallèle sur le dipôle RL</b>, dans le sens bloquant : pendant l'établissement elle ne laisse rien passer et ne change rien. À l'ouverture de K, elle donne un chemin au courant de la bobine : i diminue progressivement au lieu de s'annuler brutalement.</p>`,
  noDiode: `<p><b>Ouverture de K sans diode</b> : la bobine s'oppose à l'arrêt brusque du courant ; une <b>surtension</b> apparaît à ses bornes et une <b>étincelle</b> jaillit entre les contacts de K (danger : contacts abîmés, appareils exposés à une tension très grande). Sur l'écran, u_R tombe presque verticalement à zéro : on ne peut pas étudier la rupture. On place la diode avant d'ouvrir K.</p>`,
  probe: `<p>La <b>voie Y1</b> se branche aux bornes du <b>conducteur ohmique R</b> : pince rouge en A, pince noire (masse de l'oscilloscope) en B, le point commun relié à la borne − du générateur. L'écran montre u_R(t) = R·i(t) : <b>la même forme que i(t)</b>.</p>`,
  probeL: `<p>Voie Y1 aux bornes de la <b>bobine</b> : l'écran montre u_b(t), qui <b>décroît</b> de E vers r·I₀ pendant l'établissement, et non l'image de i ; de plus la masse de l'oscilloscope n'est plus au point commun B. Pour voir i, on visualise u_R : pinces en A et B.</p>`,
  vdiv: `<p><b>Sensibilité verticale</b> (V/div) : la masse est à 1 division du bas, il reste 7 divisions au-dessus. Le palier de u_R vaut R·I₀ = R·E/(R + r) : on choisit la plus petite sensibilité pour laquelle il tient dans l'écran. Trop petite : la trace sort de l'écran (écrêtée), le palier lu est faux. Trop grande : la courbe est tassée en bas, lecture imprécise.</p>`,
  tdiv: `<p><b>Base de temps</b> (ms/div) : on estime τ = L/(R + r) ; l'établissement est pratiquement fini après <b>≈ 5τ</b>. Ces 5τ doivent tenir dans les 9 divisions qui suivent le déclenchement, sans que τ fasse moins d'une demi-division. Base trop rapide : le palier n'est pas atteint, on le lit trop bas et τ est faux. Trop lente : la montée est tassée contre le bord.</p>`,
  etab: `<p>K fermé : <b>établissement du courant</b>. i ne peut pas sauter : il part de 0 et tend vers I₀ (régime permanent). L'oscilloscope déclenche à la fermeture de K et mémorise u_R(t) (balayage ralenti ici pour voir la courbe se tracer).</p><p class="eq">i(t) = I₀(1 − e^(−t/τ))</p>`,
  i0: `<p>En régime permanent, di/dt = 0 : u_b = r·I₀ et u_R = R·I₀. L'additivité des tensions donne R·I₀ + r·I₀ = E. <b>L n'apparaît pas</b> dans I₀ : la bobine retarde le courant, elle ne change pas sa valeur finale.</p><p class="eq">I₀ = E/(R + r)</p><p>Exemple : 6 V ÷ (100 + 10,0) Ω = 0,0545 A = 54,55 mA.</p>`,
  read063: `<p>À t = τ : i(τ) = I₀(1 − e^(−1)) ≈ <b>0,63·I₀</b>, donc u_R(τ) ≈ 0,63·R·I₀ (63 % du palier). On place le curseur horizontal à ce niveau, puis le curseur vertical à l'intersection avec la courbe : l'écart de temps depuis le déclenchement est τ.</p><p class="eq">u_R(τ) = 0,63·R·I₀</p>`,
  tangent: `<p><b>Méthode de la tangente à l'origine</b> : la tangente à la courbe u_R(t) en t = 0 coupe l'asymptote horizontale (le palier R·I₀) à l'instant t = τ.</p>`,
  half: `<p>Le niveau <b>50 %</b> du palier n'est pas atteint à t = τ mais à t = τ·ln 2 ≈ 0,69·τ : τ lu est trop petit d'environ 30 %. C'est 63 % à l'établissement (37 % à la rupture).</p>`,
  tauCalc: `<p>On calcule la constante de temps avec <b>L en henry</b> (40 mH = 40 × 10⁻³ H = 0,04 H) et <b>R + r en ohm</b> : τ est alors en seconde, que l'on convertit en milliseconde (× 1000).</p><p class="eq">τ = L/(R + r)</p><p>Exemple : 0,04 H ÷ 110 Ω = 3,64 × 10⁻⁴ s = 0,36 ms.</p>`,
  unitL: `<p>Calcul refusé : l'inductance doit être convertie en henry. 1 mH = 10⁻³ H ; avec L laissée en mH puis le résultat « converti » en ms, on trouve une valeur mille fois trop grande.</p>`,
  rForgot: `<p><b>r oubliée</b> : le courant traverse R <b>et</b> le fil de la bobine. La résistance totale est R + r : I₀ = E/(R + r) et τ = L/(R + r). Avec R seule, I₀ et τ sont trop grands (et le palier de u_R n'est pas E).</p>`,
  ecart: `<p>On compare τ lu sur l'écran à τ calculé par l'<b>écart relatif</b> :</p><p class="eq">écart (%) = |τ_lu − τ_calc| ÷ τ_calc × 100</p><p>La valeur marquée de L a une tolérance (± 5 % ici) : un écart de quelques pour cent est normal.</p>`,
  conclusion: `<p>Si l'écart relatif est faible (moins de 10 %), la mesure confirme que la constante de temps du dipôle RL est <b>τ = L/(R + r)</b>.</p>`,
  infl: `<p><b>Influence de L et de R</b> (τ = L/(R + r)) : plus L est grande (noyau de fer), plus l'établissement est lent ; le palier ne change pas car I₀ = E/(R + r) ne dépend pas de L. Plus R est grande, plus τ est petit (établissement plus rapide).</p>`,
  rupt: `<p><b>Rupture du courant</b> (K ouvert, diode en place) : le courant de la bobine passe par la diode ; i décroît de I₀ vers 0, sans discontinuité. À t = τ, i = 0,37·I₀.</p><p class="eq">L·di/dt + (R + r)·i = 0 ; i(t) = I₀·e^(−t/τ)</p>`,
  genOff: `<p>Générateur éteint : à la fermeture de K le dipôle ne reçoit aucun échelon de tension, aucun courant ne s'établit.</p>`,
  R0: `<p>R = 0 Ω : seule la petite résistance r limite le courant (I₀ = E/r ≈ 0,6 A, la bobine chauffe) et u_R = R·i reste nulle : rien à voir sur l'écran. On affiche une résistance de l'ordre de 100 Ω.</p>`,
  open: `<p>On modifie le montage (diode, noyau de fer, ohmmètre) <b>K ouvert</b>, hors tension.</p>`,
  bilan: `<p>La bobine <b>retarde l'établissement du courant</b> : i(t) = I₀(1 − e^(−t/τ)) avec <b>τ = L/(R + r)</b> et I₀ = E/(R + r). À t = τ, i = 0,63·I₀ ; après ≈ 5τ, le régime permanent est atteint. À la rupture, une diode en parallèle évite la surtension et i décroît : i(τ) = 0,37·I₀.</p>`,
};
const TOOL_HELP = [
  ["Générateur de tension continue", "Marche / arrêt et réglage de E (4, 6, 8 ou 12 V). Borne + vers K, borne − à la masse commune B."],
  ["Boîte de résistances", "Conducteur ohmique R réglable : 10, 22, 47, 100 ou 220 Ω (± 1 %). u_R = R·i est l'image de i."],
  ["Bobine et noyau de fer", "Bobine 1000 spires : L = 40 mH sans noyau, 200 mH avec le noyau de fer ; r ≈ 10 Ω (à mesurer à l'ohmmètre). Le noyau s'enfonce K ouvert."],
  ["Diode sur support", "Se place en parallèle sur le dipôle RL (sens bloquant) : à l'ouverture de K, elle laisse passer le courant de la bobine et évite la surtension."],
  ["Multimètre (ohmmètre)", "Mesure r aux bornes de la bobine, K ouvert. La valeur s'écrit dans le tableau."],
  ["Interrupteur K", "Fermé : établissement du courant ; ouvert : rupture. Chaque basculement déclenche une acquisition de l'oscilloscope."],
  ["Câble de la voie Y1", "Pince rouge : signal ; pince noire : masse. Aux bornes de R (A et B) pour visualiser u_R = R·i."],
  ["Oscilloscope à mémoire", "Sensibilité verticale (V/div), base de temps (ms/div), curseurs (63 % du palier, 50 %, tangente à l'origine, 37 % à la rupture)."],
];
const clkTxt = () => { const s = Math.floor(ST.clk); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${clkTxt()}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3400); }

/* ------------------------------------------------------------ caméra, guide */
const CAMS = { wide: { p: [0.0, 0.72, 1.06], t: [0.0, 0.05, -0.05] }, gen: { p: [-0.62, 0.28, 0.3], t: [-0.6, 0.07, -0.12] }, rbox: { p: [0.07, 0.36, 0.16], t: [0.07, 0.05, -0.22] },
  board: { p: [0.02, 0.36, 0.33], t: [0.03, 0.02, 0.0] }, bob: { p: [-0.27, 0.3, 0.3], t: [-0.29, 0.04, -0.05] }, ohm: { p: [-0.34, 0.4, 0.55], t: [-0.39, 0.04, 0.0] },
  osc: { p: [0.44, 0.3, 0.46], t: [0.46, 0.1, -0.06] }, scr: { p: [0.41, 0.2, 0.2], t: [0.41, 0.1, -0.03] } };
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
const locked = () => ST.ans.e != null; // mesure principale conclue : les essais suivants servent à observer l'influence de L et de R
function suggestAll() {
  const E = ST.gen.E;
  if (!ST.gen.on) __step({ on: "gen", k: "Générateur", t: "Allume le générateur de tension continue et règle la tension E (par exemple 6 V).", why: "gen", cam: "gen" });
  if (!ST.Rv) __step({ on: "rbox", k: "Conducteur ohmique", t: "Choisis la résistance R sur la boîte de résistances (par exemple 47 Ω).", why: "rbox", cam: "rbox", v: "R = 0 Ω" });
  if (ST.rMeas == null) __step({ on: "ohm", k: "Résistance de la bobine", t: "K ouvert, mesure la résistance r de la bobine à l'ohmmètre (l'étiquette ne donne que r ≈ 10 Ω).", why: "ohm", cam: "ohm" });
  if (!ST.diode) __step({ on: "diode", k: "Diode", t: "K ouvert, place la diode sur son emplacement : en parallèle sur le dipôle RL, pour la rupture du courant.", why: "diode", cam: "board" });
  if (ST.probe !== "R") __step({ on: "probe", k: "Branchement", t: "Branche la voie Y1 aux bornes du conducteur ohmique : pince rouge en A, pince noire (masse) en B. u_R = R·i est l'image de i.", why: "probe", cam: "board" });
  if (!ST.touchV) __step({ on: "vdiv", k: "Sensibilité verticale", t: "Règle la sensibilité verticale : le palier de u_R (R·I₀, un peu moins que E) doit tenir dans l'écran et être grand.", why: "vdiv", cam: "osc", v: fVd(VDIV[ST.vi]) });
  if (!ST.touchT) __step({ on: "tdiv", k: "Base de temps", t: "Règle la base de temps : estime τ = L/(R + r) ; l'établissement (≈ 5τ) doit tenir dans les 9 divisions après le déclenchement.", why: "tdiv", cam: "osc", v: fTd(TDIV[ST.ti]) });
  if (!ST.read) {
    const A = ST.acq;
    if (A && A.kind === "etab" && !A.done) __step({ on: "scr", k: "Établissement", t: "Le courant s'établit : regarde la courbe u_R(t) se tracer sur l'écran.", why: "etab", cam: "scr" });
    else if (!acqDone("etab")) __step({ on: "K", k: ST.K === 1 ? "Ouvre puis ferme K" : "Ferme K", t: ST.K === 1 ? "K est déjà fermé : ouvre-le, puis ferme-le pour déclencher une nouvelle acquisition." : "Ferme K : le dipôle RL reçoit l'échelon de tension E, l'oscilloscope enregistre u_R(t).", why: "etab", cam: "board" });
  }
  if (acqDone("etab") || ST.read) {
    if (ST.ans.a == null) __step({ on: "scr", k: "Intensité I₀", t: "Dans le tableau Mesures, calcule l'intensité du régime permanent I₀ = E/(R + r), en mA.", why: "i0", cam: "scr", v: "E = " + E + " V" });
    else if (ST.ans.b == null) __step({ on: "scr", k: "Niveau 63 %", t: "Calcule le niveau u_R(τ) = 0,63·R·I₀ (en V) : c'est là que se place le curseur.", why: "read063", cam: "scr" });
    if (!ST.read) __step({ on: "scr", k: "Lire la constante de temps", t: "Clique sur l'écran : place le curseur à 63 % du palier (ou trace la tangente à l'origine) et lis τ.", why: "read063", cam: "scr" });
  }
  if (ST.read) {
    if (ST.ans.c == null) __step({ on: "bob", k: "Calcul de la constante de temps", t: "Dans le tableau, calcule τ = L/(R + r) en millisecondes (L en henry).", why: "tauCalc", cam: "scr" });
    else if (ST.ans.d == null) __step({ on: "scr", k: "Écart relatif", t: "Calcule l'écart relatif entre τ lu et τ calculé, en %.", why: "ecart", cam: "scr" });
    else if (ST.ans.e == null) __step({ on: "scr", k: "Conclusion", t: "Choisis ta conclusion dans le tableau : la mesure confirme-t-elle τ = L/(R + r) ?", why: "conclusion", cam: "scr" });
  }
  if (locked()) {
    if (!ST.ruptN) __step({ on: "K", k: "Rupture", t: ST.diode ? "Ouvre K : la diode laisse passer le courant de la bobine ; regarde u_R(t) décroître." : "Sans diode, ouvrir K fait jaillir une étincelle : éteins d'abord le générateur, ouvre K, place la diode, rallume, ferme K puis ouvre K.", why: "rupt", cam: "board" });
    else if (ST.ans.fL == null && ST.ans.fR == null) __step({ on: "core", k: "Influence de L ou de R", t: "K ouvert, enfonce le noyau de fer (L plus grande) ou change R ; adapte la base de temps, ferme K et compare τ. Réponds dans le tableau.", why: "infl", cam: "bob" });
  }
  { __step({ on: "osc", k: "Bilan", t: "Clique sur Évaluer pour le bilan. Tu peux encore observer l'influence de L et de R.", why: "bilan", cam: "wide" }); }
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !ST.etabN;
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

/* ------------------------------------------------------------ actions : générateur, résistance, bobine, diode, ohmmètre, sonde, interrupteur */
function circuitChanged(what) { // E, R ou L changés : la mesure et les calculs qui en dépendent ne valent plus (sauf mesure principale déjà conclue)
  if (locked()) { once("explore", "info", "Montage modifié après ta conclusion : la mesure principale reste dans le tableau ; tu observes maintenant l'influence de L ou de R.", "infl"); renderTable(); return; }
  const had = ST.read || ST.ans.a != null || ST.ans.c != null;
  if (what === "E") { ST.ans.a = ST.ans.b = null; }
  if (what === "R") { ST.ans.a = ST.ans.b = ST.ans.c = null; }
  if (what === "L") { ST.ans.c = null; }
  ST.read = null; ST.curs = null; ST.ans.d = ST.ans.e = null;
  if (had) log("info", "Montage modifié (" + what + ") : la lecture de τ et les calculs qui en dépendent sont à refaire.", "circuit");
  renderTable();
}
function doGen(on) {
  if (isBusy()) return busyToast(); look("gen");
  later(() => { ST.gen.on = on; newSeg(); log(on ? "good" : "info", on ? "Générateur allumé : E = " + ST.gen.E + " V." : "Générateur éteint" + (ST.K === 1 ? " : le courant de la bobine s'annule progressivement à travers le générateur." : "."), "gen"); circuitChanged("E"); }, 0.35);
}
function setE(E) {
  if (isBusy()) return busyToast(); look("gen");
  later(() => { ST.gen.E = E; newSeg(); log("info", "Tension du générateur réglée : E = " + E + " V.", "gen"); circuitChanged("E"); }, 0.6);
}
function setR(R) {
  if (isBusy()) return busyToast(); look("rbox");
  later(() => { ST.Rv = R; newSeg(); log("good", "Boîte de résistances réglée : R = " + fR(R) + ".", "rbox"); circuitChanged("R"); }, 0.7);
}
const needOpen = () => { if (ST.K === 0) return false; toast("Ouvre d'abord K : on modifie le montage hors tension.", "bad"); once("openWarn", "warn", "On ne modifie pas le montage sous tension : K ouvert d'abord.", "open"); return true; };
function toggleCore() {
  if (isBusy()) return busyToast(); if (needOpen()) return;
  const m = X.core, inn = !ST.core, ax = [BOB.x, BAX, BOB.z], side = [BOB.x + 0.135, BAX, BOB.z], h = TOOLS.core.home; look("bob");
  if (inn) go(m, [{ to: [h.x, 0.1, h.z], dur: 0.5, up: 0 }, { to: [side[0], 0.1, side[2]], dur: 0.8, up: 0.02 }, { to: side, dur: 0.45, up: 0 }, { to: ax, dur: 0.9, up: 0, at: () => { ST.core = true; newSeg(); log("good", "Noyau de fer enfoncé dans la bobine : L marquée = 200 mH.", "core"); circuitChanged("L"); } }]);
  else go(m, [{ to: side, dur: 0.9, up: 0, pre: () => { ST.core = false; newSeg(); log("info", "Noyau de fer retiré : L marquée = 40 mH.", "core"); circuitChanged("L"); } }, { to: [side[0], 0.1, side[2]], dur: 0.4, up: 0 }, { to: [h.x, 0.1, h.z], dur: 0.8, up: 0.02 }, { to: h.toArray(), dur: 0.45, up: 0 }]);
}
function placeDiode(on) {
  if (isBusy()) return busyToast(); if (needOpen()) return; if (!!ST.diode === on) return;
  const m = X.diode, h = TOOLS.diode.home, s = bp((PST.D1[0] + PST.D2[0]) / 2, PST.D1[1], BT + 0.0125);
  if (on) { showProduct(m, CAMS.board, m, 0, 0.5, 0.6);
    go(m, [{ to: [h.x, 0.08, h.z], dur: 0.45, up: 0 }, { to: [s[0], 0.08, s[2]], rot: [0, 0, 0], dur: 0.9, up: 0.02 }, { to: s, dur: 0.45, up: 0, at: () => { ST.diode = true; newSeg(); log("good", "Diode placée en parallèle sur le dipôle RL, sens bloquant (bande grise côté P).", "diode"); } }]); }
  else { look("board"); go(m, [{ to: [s[0], 0.08, s[2]], dur: 0.45, up: 0, pre: () => { ST.diode = false; newSeg(); } }, { to: [h.x, 0.08, h.z], rot: [0, Math.PI / 2, 0], dur: 0.9, up: 0.02 }, { to: h.toArray(), dur: 0.4, up: 0, at: () => log("info", "Diode retirée du montage.", "diode") }]); }
}
function doOhm() {
  if (isBusy()) return busyToast(); look("ohm");
  if (ST.K === 1) { ST.ohmLive++; toast("Ouvre K : on ne mesure jamais une résistance dans un circuit sous tension.", "bad"); log("bad", "Ohmmètre branché sur un circuit sous tension (K fermé) : mesure refusée.", "ohmLive"); return; }
  const tg = BTM.map((p) => [p[0], p[1] + 0.0135, p[2] + 0.004]);
  X.oPr.forEach((p, k) => go(p, [{ to: tg[k], rot: [0, 0, 0], dur: 0.9, up: 0.07 }]));
  later(() => { ST.ohmOn = true; ST.rMeas = Math.round(ST.rReal * 10) / 10; log("good", "Ohmmètre aux bornes de la bobine (K ouvert) : r = " + fmt(ST.rMeas, 1) + " Ω (inscrit dans le tableau).", "ohm"); showTable(); renderTable(); }, 0.2);
  later(() => {}, 1.6);
  X.oPr.forEach((p, k) => go(p, [{ to: X.oPrHome[k], rot: [0, 0, Math.PI / 2], dur: 0.8, up: 0.06, pre: () => { ST.ohmOn = false; } }]));
}
function probeTo(where) {
  if (isBusy()) return busyToast(); if (ST.probe === where) return;
  const hb = (p, dx = 0) => [p[0] + dx, p[1] + 0.013, p[2]], tgt = where === "R" ? [hb(PP("A")), hb(PP("B"))] : where === "L" ? [hb(PP("P")), hb(PP("A"), 0.004)] : X.clipHome;
  look("board");
  [X.clipR, X.clipB].forEach((c, k) => go(c, [{ to: tgt[k], rot: where ? [0, 0, 0] : [0, 0, Math.PI / 2], dur: 0.9, up: 0.06, pre: () => { if (!k) ST.probe = null; } }]));
  later(() => { ST.probe = where; if (where === "R") log("good", "Voie Y1 aux bornes du conducteur ohmique : pince rouge en A, masse en B (point commun). L'écran montre u_R = R·i.", "probe"); else if (where === "L") log("warn", "Voie Y1 aux bornes de la bobine (rouge en P, noire en A).", "probeL"); else log("info", "Câble de la voie Y1 débranché.", "probe"); });
}
function setV(i) { ST.vi = i; ST.touchV = true; look("osc"); log("info", "Sensibilité verticale : " + fVd(VDIV[i]) + ".", "vdiv"); }
function setT(i) { ST.ti = i; ST.touchT = true; look("osc"); log("info", "Base de temps : " + fTd(TDIV[i]) + " (écran : " + fmt(10 * TDIV[i] * 1000, 0) + " ms).", "tdiv"); }
function doK(pos) {
  if (isBusy()) return busyToast(); if (ST.K === pos) return;
  look("board");
  go(X.lever, [{ rot: [0, 0, pos === 1 ? 0 : 0.9], dur: 0.35, up: 0, at: () => {
    const i0 = iNow(); ST.K = pos; newSeg(); const E = Ea(), sg = ST.segs[ST.segs.length - 1];
    ST.acq = { id: ++ST.acqN, kind: pos === 1 ? "etab" : "rupt", t0: ST.tc, win: 9 * TDIV[ST.ti], probe: ST.probe, Ea: E, vi: ST.vi, ti: ST.ti, R: ST.Rv, core: ST.core, Lnom: LNOM[ST.core], diode: ST.diode, tau: tauR(), i0, iF: sg.iF, spark: sg.spark, done: false };
    ST.curs = null; look("scr");
    if (pos === 1) {
      if (!locked()) { ST.read = null; ST.ans.d = ST.ans.e = null; renderTable(); }
      if (!ST.gen.on) log("bad", "K fermé mais le générateur est éteint : pas d'échelon de tension.", "genOff");
      if (!ST.Rv) log("bad", "R = 0 Ω : seul r limite le courant, et u_R = R·i reste nulle.", "R0");
      if (!ST.probe) log("warn", "Aucune voie branchée : l'écran ne montre que la ligne de masse.", "probe");
      if (ST.probe === "L") log("warn", "La voie Y1 est aux bornes de la bobine : l'écran montre u_b(t), pas l'image de i.", "probeL");
      log("info", "K fermé : établissement du courant (acquisition déclenchée).", "etab");
    } else if (Math.abs(i0) > 1e-3) {
      if (ST.diode) log("good", "K ouvert : la diode laisse passer le courant de la bobine, i diminue progressivement (rupture, acquisition déclenchée).", "rupt");
      else { ST.sparkN++; ST.sparkT = 0.45; toast("Étincelle entre les contacts de K : surtension aux bornes de la bobine !", "bad"); log("bad", "K ouvert sans diode alors que le courant passait : surtension, étincelle entre les contacts.", "noDiode"); }
    } else log("info", "K ouvert : aucun courant ne passait.", "open");
  } }]);
}
/* ------------------------------------------------------------ lecture sur l'écran : curseurs, tangente */
const clipV = (A, v) => clamp(v, -GND * VDIV[A.vi], (NDY - GND) * VDIV[A.vi]); // données écrêtées à la sensibilité de l'acquisition
const vAcq = (A, t) => clipV(A, vProbe(A.t0 + t, A.probe));
function doCursor(m) {
  const A = ST.acq; if (!A) return toast("Fais d'abord une acquisition : ferme K.", "bad");
  if (!A.done) return toast("Attends la fin de l'acquisition : la courbe n'est pas encore entière.", "bad");
  const vd = VDIV[ST.vi], td = TDIV[ST.ti], q = (v) => Math.round(v / (vd / 25)) * (vd / 25); look("scr");
  if (A.kind === "rupt" && m !== "c037") return toast("Cette acquisition est une rupture : niveau 37 % de la valeur de départ.", "bad");
  if (A.kind === "etab" && m === "c037") return toast("Cette acquisition est un établissement : niveau 63 % du palier.", "bad");
  const v0 = vAcq(A, 0), pal = A.kind === "etab" ? vAcq(A, A.win) : clipV(A, vProbe(A.t0 - 1e-9, A.probe));
  if (Math.abs(pal) < 2 * (vd / 25)) return toast("La trace reste sur la ligne de masse : rien à lire (générateur, R, branchement ?).", "bad");
  let t = null, y = null; const N = 3000;
  if (A.kind === "etab" && pal < v0 - vd / 10) return toast("La trace descend vers son palier : ce n'est pas l'image de i (qui part de 0). Vérifie où est branchée la voie Y1.", "bad");
  if (m === "tan") {
    const d = A.win / N, s = (vAcq(A, d) - v0) / d; if (s <= 0) return toast("La courbe ne monte pas : pas de tangente utilisable.", "bad");
    y = q(pal); t = (y - v0) / s;
  } else {
    y = q((m === "c063" ? 0.63 : m === "c05" ? 0.5 : 0.37) * pal);
    const upw = A.kind === "etab"; let prev = v0;
    if (upw ? prev >= y : prev <= y) t = 0;
    else for (let i = 1; i <= N; i++) { const tt = (A.win * i) / N, v = vAcq(A, tt); if (upw ? v >= y : v <= y) { t = tt - ((v - y) / (v - prev)) * (A.win / N); break; } prev = v; }
    if (t == null) return toast("La trace n'atteint pas ce niveau dans l'écran : revois la base de temps, la sensibilité ou le branchement.", "bad");
  }
  t = Math.max(0, Math.round(t / (td / 50)) * (td / 50));
  ST.curs = { m, y, t, id: A.id, pal: q(pal) }; const ms = r2(t * 1000);
  const tr = A.tau, R = { v: ms, m, id: A.id, probe: A.probe, win: A.win, tau: tr, vi: A.vi, ti: A.ti, Ea: A.Ea, R: A.R, core: A.core, Lnom: A.Lnom, pal: r2(q(pal)),
    sat: (NDY - GND) * VDIV[A.vi] < A.R * A.iF * 0.999, small: A.R * A.iF < 2 * VDIV[A.vi] };
  const lab = { c063: "curseur à 63 % du palier (" + fmt(y, 2) + " V)", c05: "curseur à 50 % du palier (" + fmt(y, 2) + " V)", c037: "curseur à 37 % de la valeur de départ (" + fmt(y, 2) + " V)", tan: "tangente à l'origine coupant le palier (" + fmt(y, 2) + " V)" }[m];
  if (A.kind === "rupt") { ST.readD = R; log("info", "Rupture : " + lab + " → t = " + fmt(ms, 2) + " ms.", "rupt"); }
  else if (locked()) { ST.readX = R; log("info", "Lecture (observation, " + (A.core ? "avec" : "sans") + " noyau, R = " + fR(A.R) + ") : " + lab + " → t = " + fmt(ms, 2) + " ms.", "infl"); }
  else { ST.read = R; ST.ans.d = ST.ans.e = null; log("info", "Lecture : palier " + fmt(R.pal, 2) + " V ; " + lab + " → t = " + fmt(ms, 2) + " ms (inscrit dans le tableau).", m === "tan" ? "tangent" : m === "c05" ? "half" : "read063"); }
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
    const n = 500, tEnd = Math.min(el, (NDX - TRIG) * td * 1.02); c.lineTo(px(0), py(vAcq(A, 0))); for (let i = 1; i <= n; i++) { const t = (tEnd * i * i) / (n * n); c.lineTo(px(t), py(vAcq(A, t))); }
    c.stroke(); c.shadowBlur = 0;
    if (!A.done) { c.fillStyle = "#ffe14d"; c.beginPath(); c.arc(px(tEnd), py(vAcq(A, tEnd)), 7, 0, 7); c.fill(); }
  }
  if (ST.curs && A && ST.curs.id === A.id) {
    const K = ST.curs; c.setLineDash([14, 10]); c.lineWidth = 3;
    if (K.m === "tan") { const v0 = vAcq(A, 0); c.strokeStyle = "#ff6bd6"; c.beginPath(); c.moveTo(px(0), py(v0)); c.lineTo(px(K.t * 1.6), py(v0 + (K.y - v0) * 1.6)); c.stroke(); }
    c.strokeStyle = "#5ee0ff"; c.beginPath(); c.moveTo(GX, py(K.y)); c.lineTo(GX + NDX * DV, py(K.y)); c.stroke();
    c.beginPath(); c.moveTo(px(K.t), GY); c.lineTo(px(K.t), GY + NDY * DV); c.stroke(); c.setLineDash([]);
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
  const k = [X.clipR, X.clipB].map((c) => c.position.toArray().concat(c.rotation.z).map((v) => v.toFixed(4)).join(",")).join("|");
  if (k !== X.cabKey) { X.cabKey = k;
    const bnc = gpos(X.osc, [0.078, 0.062, 0.15]), sp = new THREE.Vector3(0.36, 0.006, 0.07), top = (c) => gpos(c, [0, 0.052, 0]);
    tubeAlong(X.cab[0], [bnc, new THREE.Vector3(bnc.x, 0.03, bnc.z + 0.07), new THREE.Vector3((bnc.x + sp.x) / 2, 0.006, (bnc.z + sp.z) / 2 + 0.04), sp], 0.0028);
    [X.clipR, X.clipB].forEach((c, i) => { const t = top(c), up = c.rotation.z < 0.5; tubeAlong(X.cab[i + 1], [sp, new THREE.Vector3((sp.x + t.x) / 2, Math.max(0.006, (t.y + 0.006) / 2 + (up ? 0.05 : 0)), (sp.z + t.z) / 2 + 0.02), up ? new THREE.Vector3(t.x, t.y + 0.025, t.z) : t, t], 0.0018); }); }
  const k2 = X.oPr.map((c) => c.position.toArray().concat(c.rotation.z).map((v) => v.toFixed(4)).join(",")).join("|");
  if (k2 !== X.oCabKey) { X.oCabKey = k2;
    X.oPr.forEach((c, i) => { const s = gpos(X.ohmT, [i ? -0.02 : 0.02, -0.058, 0.03]), t = gpos(c, [0, 0.064, 0]), up = c.rotation.z < 0.5;
      tubeAlong(X.oCab[i], [s, new THREE.Vector3(s.x + 0.01, Math.max(0.006, s.y - 0.02), s.z + 0.04), new THREE.Vector3((s.x + t.x) / 2, up ? 0.12 : 0.006, (s.z + t.z) / 2 + 0.02), up ? new THREE.Vector3(t.x, t.y + 0.03, t.z) : t, t], 0.0016); }); }
}

/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o));
  if (name === "gen") { I("⏻", ST.gen.on ? "Éteindre le générateur" : "Allumer le générateur", () => doGen(!ST.gen.on), { s: ST.gen.on ? "E = " + ST.gen.E + " V" : "" }); ES.forEach((E) => { if (E !== ST.gen.E) I("🎚", "Régler E = " + E + " V", () => setE(E)); }); }
  if (name === "rbox") RS.forEach((R) => { if (R !== ST.Rv) I("Ω", "Afficher R = " + fR(R), () => setR(R)); });
  if (name === "bob" || name === "ohm") I("Ω", "Mesurer r de la bobine à l'ohmmètre (K ouvert)", doOhm, { d: ST.K === 1, s: ST.rMeas != null ? "dernière mesure : " + fmt(ST.rMeas, 1) + " Ω" : "" });
  if (name === "bob" || name === "core") I("🧲", ST.core ? "Retirer le noyau de fer" : "Enfoncer le noyau de fer dans la bobine", toggleCore, { s: ST.core ? "L = 200 mH" : "L = 40 mH → 200 mH" });
  if (name === "diode") I(ST.diode ? "📦" : "⬆", ST.diode ? "Retirer la diode du montage" : "Placer la diode en parallèle sur le dipôle RL", () => placeDiode(!ST.diode), { d: ST.diode });
  if (name === "K" || name === "board") {
    if (ST.K !== 1) I("⏚", "Fermer K : établissement du courant", () => doK(1));
    else I("○", "Ouvrir K : rupture du courant", () => doK(0), { d: !ST.diode, s: ST.diode ? "la diode est en place" : "sans diode : étincelle !" });
  }
  if (name === "board") I("|◀", ST.diode ? "Retirer la diode" : "Placer la diode", () => placeDiode(!ST.diode));
  if (name === "probe" || name === "board" || name === "bob") {
    if (ST.probe !== "R" && name !== "bob") I("🔴", "Voie Y1 aux bornes du conducteur ohmique R (rouge en A, masse en B)", () => probeTo("R"));
    if (ST.probe !== "L") I("〰", "Voie Y1 aux bornes de la bobine (rouge en P, noire en A)", () => probeTo("L"), { d: true });
    if (ST.probe && name !== "bob") I("✖", "Débrancher les pinces", () => probeTo(null));
  }
  if (name === "osc") { I("⇕", "Régler la sensibilité verticale…", () => openMenu("vdiv", window.innerWidth / 2, window.innerHeight / 3), { s: fVd(VDIV[ST.vi]) }); I("↔", "Régler la base de temps…", () => openMenu("tdiv", window.innerWidth / 2, window.innerHeight / 3), { s: fTd(TDIV[ST.ti]) }); }
  if (name === "vdiv") VDIV.forEach((v, i) => { if (i !== ST.vi) I("⇕", "Sensibilité verticale " + fVd(v), () => setV(i)); });
  if (name === "tdiv") TDIV.forEach((t, i) => { if (i !== ST.ti) I("↔", "Base de temps " + fTd(t), () => setT(i), { s: "écran : " + fmt(10 * t * 1000, 0) + " ms" }); });
  if (name === "scr" || name === "osc") {
    const A = ST.acq;
    I("👁", "Regarder l'écran de près", () => look("scr"));
    if (A && A.kind === "etab") { I("📏", "Curseur à 63 % du palier → lire τ", () => doCursor("c063")); I("📏", "Curseur à 50 % du palier", () => doCursor("c05")); I("📐", "Tangente à l'origine et palier → lire τ", () => doCursor("tan")); }
    if (A && A.kind === "rupt") I("📏", "Curseur à 37 % de la valeur de départ (rupture) → lire τ", () => doCursor("c037"));
    if (ST.curs) I("✖", "Effacer les curseurs", () => { ST.curs = null; });
    I("📋", "Voir le tableau des mesures", () => { showTable(); $("#exao").hidden = false; });
  }
  return items;
}
const NAMES = { gen: "Générateur de tension continue", rbox: "Boîte de résistances", bob: "Bobine (L, r)", core: "Noyau de fer", diode: "Diode sur support", ohm: "Multimètre (ohmmètre)", K: "Interrupteur K", board: "Plaque de montage", probe: "Câble de la voie Y1", osc: "Oscilloscope", scr: "Écran de l'oscilloscope", vdiv: "Sensibilité verticale (VOLTS/DIV)", tdiv: "Base de temps (TIME/DIV)" };
const INFO = {
  gen: "<b>Générateur de tension continue</b> : impose la tension E (échelon de tension à la fermeture de K). Borne + vers K, borne − à la masse commune B.",
  rbox: "<b>Boîte de résistances</b> : le conducteur ohmique R du dipôle RL (10 Ω à 220 Ω). u_R = R·i est l'image de i.",
  bob: "<b>Bobine 1000 spires</b> : inductance L (en henry) et résistance r du fil. Elle retarde l'établissement et la disparition du courant.",
  core: "<b>Noyau de fer</b> : enfoncé dans la bobine, il augmente son inductance L (40 mH → 200 mH). r ne change pas.",
  diode: "<b>Diode</b> : en parallèle sur le dipôle RL, sens bloquant ; à l'ouverture de K elle laisse passer le courant de la bobine (pas de surtension).",
  ohm: "<b>Multimètre en ohmmètre</b> : mesure la résistance r du fil de la bobine, circuit ouvert.",
  K: "<b>Interrupteur K</b> : fermé = établissement du courant ; ouvert = rupture du courant.",
  board: "<b>Plaque de montage</b> : générateur, K, bobine et R en série ; A et B aux bornes de R, B = masse commune ; emplacement de la diode entre P et la masse.",
  probe: "<b>Câble de la voie Y1</b> : pince rouge = signal, pince noire = masse de l'oscilloscope (au point commun B).",
  osc: "<b>Oscilloscope numérique à mémoire</b> : affiche la tension de la voie Y1 en fonction du temps ; il déclenche au basculement de K et garde la courbe.",
  scr: "<b>Écran</b> : 10 divisions en temps, 8 en tension ; masse repérée par « 1 ▸ », déclenchement par le triangle orange. Curseurs pour lire τ.",
  vdiv: "<b>VOLTS/DIV</b> : nombre de volts par division verticale.", tdiv: "<b>TIME/DIV</b> : durée représentée par une division horizontale.",
};
const HELP_KEY = { gen: 0, rbox: 1, bob: 2, core: 2, diode: 3, ohm: 4, K: 5, board: 5, probe: 6, osc: 7, scr: 7, vdiv: 7, tdiv: 7 };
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
  if (A && !A.done && ST.tc - A.t0 >= A.win) {
    A.done = true;
    if (A.kind === "etab") { ST.etabN++; showTable(); if (A.probe === "R" && A.Ea > 0 && A.R > 0) ST.hist.push({ core: A.core, R: A.R, E: A.Ea, tau: A.tau }); }
    else if (A.diode && Math.abs(A.i0) > 1e-3) ST.ruptN++;
    log("info", (A.kind === "etab" ? "Établissement" : "Rupture") + " enregistré" + (A.kind === "etab" ? "" : "e") + " : la courbe reste en mémoire sur l'écran.", A.kind === "etab" ? "etab" : A.spark ? "noDiode" : "rupt");
  }
  if (ST.sparkT > 0) { ST.sparkT -= dt; X.spark.visible = ST.sparkT > 0; const s = 0.6 + Math.random() * 0.9; X.spark.scale.set(s, s * (0.8 + Math.random() * 0.6), s); } else if (X.spark.visible) X.spark.visible = false;
  drawScreen();
  // afficheurs et boutons qui suivent l'état
  X.genLcd.set(ST.gen.on ? fmt(ST.gen.E, 1) : "", ST.gen.on ? "V" : ""); X.genLed.material.emissive.setHex(ST.gen.on ? 0x22ff55 : 0x000000);
  X.rLcd.set(String(ST.Rv), "Ω"); X.ohmLcd.set(ST.ohmOn && ST.rMeas != null ? fmt(ST.rMeas, 1) : "OL", "Ω");
  const ease = (o, a) => { o.rotation.y += (a - o.rotation.y) * Math.min(1, dt * (window.__fast ? 99 : 8)); };
  ease(X.kE, -(ES.indexOf(ST.gen.E) - 1.5) * 0.7); const dg = String(ST.Rv).padStart(4, "0").slice(-4); X.kR.forEach((k, i) => ease(k, -(+dg[i] - 4.5) * 0.45));
  ease(X.kV, -(ST.vi - 1.5) * 0.7); ease(X.kT, -(ST.ti - 2.5) * 0.5);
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
  const A = ST.acq;
  const rows = [["Générateur", ST.gen.on ? "allumé, E = " + ST.gen.E + " V" : "éteint (réglage " + ST.gen.E + " V)"], ["Conducteur ohmique", "R = " + fR(ST.Rv) + (ST.Rv ? " (± 1 %)" : " : à régler")],
    ["Bobine", (ST.core ? "avec noyau de fer, L marquée = 200 mH" : "sans noyau, L marquée = 40 mH") + " · r " + (ST.rMeas != null ? "= " + fmt(ST.rMeas, 1) + " Ω (ohmmètre)" : "≈ 10 Ω (à mesurer)")],
    ["Diode", ST.diode ? "en parallèle sur le dipôle RL" : "pas en place"], ["Interrupteur K", ST.K ? "fermé" : "ouvert"], ["Intensité i (en ce moment)", fmt(iNow() * 1000, 2) + " mA"],
    ["Voie Y1", ST.probe === "R" ? "aux bornes du conducteur ohmique (A, B)" : ST.probe === "L" ? "aux bornes de la bobine (P, A)" : "débranchée"],
    ["Oscilloscope", fVd(VDIV[ST.vi]) + " · " + fTd(TDIV[ST.ti])], ["Dernière acquisition", A ? (A.kind === "etab" ? "établissement" : "rupture") + (A.done ? " (en mémoire)" : " (en cours)") : "aucune"], ["τ lu sur l'écran", ST.read ? fmt(ST.read.v, 2) + " ms" : "—"], ["Essai nº", String(ST.attempts)]];
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}

/* ------------------------------------------------------------ tableau des mesures : réglages et lectures (automatiques), calculs de l'élève */
const want = {
  a: () => (ST.gen.on && ST.Rv && ST.rMeas != null ? r2((ST.gen.E / (ST.Rv + ST.rMeas)) * 1000) : null),
  b: () => (ST.gen.on && ST.Rv && ST.rMeas != null ? r2((0.63 * ST.Rv * ST.gen.E) / (ST.Rv + ST.rMeas)) : null),
  c: () => (ST.Rv && ST.rMeas != null ? r2((LNOM[ST.core] / (ST.Rv + ST.rMeas)) * 1000) : null),
  d: () => (ST.read && ST.ans.c != null ? r2((Math.abs(ST.read.v - ST.ans.c) / ST.ans.c) * 100) : null),
};
const LAB = { a: "I₀ = E/(R + r)", b: "u_R(τ) = 0,63·R·I₀", c: "τ = L/(R + r)", d: "écart relatif" };
const UNIT = { a: " mA", b: " V", c: " ms", d: " %" }, WK = { a: "i0", b: "read063", c: "tauCalc", d: "ecart" };
const near = (v, x, rel = 0.01) => Math.abs(v - x) <= Math.abs(x) * rel + 0.011;
function checkAns(k, txt) {
  const w = want[k](), v = numIn(txt);
  if (w == null) { toast(k === "d" ? "Il faut τ lu sur l'écran et τ calculé." : ST.rMeas == null ? "Mesure d'abord r à l'ohmmètre (K ouvert)." : k === "c" ? "Choisis d'abord R." : "Allume le générateur et choisis R.", "bad"); return false; }
  if (isNaN(v)) { toast("Écris un nombre, par exemple 54,35.", "bad"); return false; }
  if (Math.abs(v - w) <= 0.011) {
    ST.ans[k] = w; if (k === "c") ST.ans.d = ST.ans.e = null; if (k === "d") ST.ans.e = null;
    log("good", LAB[k] + " = " + fmt(w, 2) + UNIT[k] + ". Bravo !", WK[k]); toast("✓ Bravo ! " + LAB[k] + " = " + fmt(w, 2) + UNIT[k], "good"); renderTable(); return true;
  }
  const E = ST.gen.E, R = ST.Rv, r = ST.rMeas, Ln = LNOM[ST.core];
  const refuse = (msg, flag) => { ST.miss[k]++; if (flag) ST[flag]++; log("warn", LAB[k] + " refusé : " + String(txt).trim() + ".", flag === "rForgot" ? "rForgot" : flag === "unitErr" ? "unitL" : WK[k]); toast(msg, "bad"); return false; };
  if (k === "a") { if (near(v, (E / R) * 1000)) return refuse("Refusé : tu as oublié r. Le courant traverse R et la bobine : I₀ = E/(R + r).", "rForgot"); if (near(v, E / (R + r))) return refuse("Refusé : c'est la valeur en ampère ; le tableau demande des mA (× 1000)."); }
  if (k === "b") { if (near(v, 0.63 * E)) return refuse("Refusé : le palier de u_R n'est pas E (une partie de E reste aux bornes de la bobine, r·I₀) : prends 0,63 × R·I₀.", "rForgot"); if (near(v, (0.5 * R * E) / (R + r))) return refuse("Refusé : à t = τ, i vaut 63 % de I₀, pas 50 %."); }
  if (k === "c") { if (near(v, (Ln / R) * 1000)) return refuse("Refusé : tu as oublié r : τ = L/(R + r).", "rForgot"); if (near(v, (Ln / (R + r)) * 1e6)) return refuse("Refusé : convertis L en henry (" + fL(Ln) + " = " + fmt(Ln, 2) + " H) avant de convertir τ en ms.", "unitErr"); if (near(v, Ln / (R + r))) return refuse("Refusé : c'est la valeur en seconde ; le tableau demande des millisecondes (× 1000)."); }
  return refuse("✗ Faux, refusé : recalcule (2 chiffres après la virgule).");
}
function checkE(v) {
  if (ST.ans.d == null) { toast("Calcule d'abord l'écart relatif.", "bad"); renderTable(); return; }
  const w = ST.ans.d < 10 ? "oui" : "non";
  if (v === w) { ST.ans.e = v; log("good", "Conclusion : " + (v === "oui" ? "la mesure confirme τ = L/(R + r) (écart de " + fmt(ST.ans.d, 2) + " %)." : "la mesure ne confirme pas τ = L/(R + r) : écart trop grand, cherche l'erreur de manipulation."), "conclusion"); toast("✓ Bravo ! Conclusion juste.", "good"); }
  else { ST.miss.e++; log("warn", "Conclusion refusée : compare l'écart relatif à 10 %.", "conclusion"); toast("Refusé : regarde ton écart relatif (moins de 10 % ?).", "bad"); }
  renderTable();
}
const pairL = () => ST.hist.some((a) => ST.hist.some((b) => a.R === b.R && a.E === b.E && a.core !== b.core));
const pairR = () => ST.hist.some((a) => ST.hist.some((b) => a.core === b.core && a.E === b.E && a.R !== b.R));
function checkF(kind, v) { // influence observée : vérifiée contre deux établissements réellement enregistrés
  const ok = kind === "L" ? pairL() : pairR();
  if (!ok) { toast(kind === "L" ? "Observe d'abord : refais un établissement avec l'autre valeur de L (noyau de fer), même R et même E." : "Observe d'abord : refais un établissement avec une autre valeur de R, même bobine et même E.", ""); renderTable(); return; }
  const w = kind === "L" ? "aug" : "dim";
  if (v === w) { ST.ans["f" + kind] = v; log("good", kind === "L" ? "Influence de L : avec le noyau de fer (L plus grande), τ augmente ; le palier ne change pas." : "Influence de R : quand R augmente, τ diminue.", "infl"); toast("✓ Bravo ! Observation juste.", "good"); }
  else { ST.miss.f++; log("warn", "Influence de " + kind + " : réponse refusée, compare les deux courbes enregistrées.", "infl"); toast("Refusé : compare les deux courbes (τ lu à 63 % du palier).", "bad"); }
  renderTable();
}
function renderTable() {
  const box = $("#tbl"); if (!box || !ST.ans) return;
  const a = document.activeElement, keep = a && a.tagName === "INPUT" && box.contains(a) ? { k: a.dataset.k, v: a.value } : null;
  const rd = ST.read;
  const auto = (v, s) => `<td class="au">${v}${s ? "<small>" + s + "</small>" : ""}</td>`;
  const inp = (k, ph) => ST.ans[k] != null ? `<td class="ok">${fmt(ST.ans[k], 2)}${UNIT[k]}<small>✓ Bravo !</small></td>` : want[k]() == null ? '<td class="na">—</td>' : `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-k="${k}" placeholder="${ph}"><button type="button" data-k="${k}" title="Valider">✓</button>${UNIT[k]}</td>`;
  const meth = rd ? { c063: "curseur à 63 %", c05: "curseur à 50 %", tan: "tangente à l'origine" }[rd.m] : "";
  const sel = (id, opts, val, okTxt, dis) => val ? `<b style="color:var(--good)">${okTxt} ✓</b>` : `<select data-s="${id}"${dis ? " disabled" : ""}><option value="">choisis…</option>${opts.map((o) => `<option value="${o[0]}">${o[1]}</option>`).join("")}</select>`;
  box.innerHTML = `<table class="mt st"><tr><th>E (V)</th><th>R</th><th>r (ohmmètre)</th><th>L marquée</th></tr>
  <tr>${auto(ST.gen.on ? fmt(ST.gen.E, 1) : "—", ST.gen.on ? "" : "générateur éteint")}${auto(ST.Rv ? fR(ST.Rv) : "—")}${ST.rMeas != null ? auto(fmt(ST.rMeas, 1) + " Ω") : '<td class="na">—<small>à mesurer</small></td>'}${auto(fL(LNOM[ST.core]), ST.core ? "avec noyau" : "sans noyau")}</tr>
  <tr><th>Écran</th><th>Palier de u_R lu</th><th colspan="2">τ lu sur l'écran</th></tr>
  <tr>${auto(fVd(VDIV[ST.vi]), fTd(TDIV[ST.ti]))}${rd ? auto(fmt(rd.pal, 2) + " V") : '<td class="na">—</td>'}${rd ? `<td class="au" colspan="2">${fmt(rd.v, 2)} ms<small>${meth}</small></td>` : '<td class="na" colspan="2">—<small>curseurs de l\'écran</small></td>'}</tr></table>
  <table class="mt st"><tr><th>Calcul</th><th class="c">Ton résultat</th></tr>
  <tr><td><b>I₀ = E/(R + r)</b><small>intensité du régime permanent, en mA</small></td>${inp("a", "E ÷ (R + r)")}</tr>
  <tr><td><b>u_R(τ) = 0,63·R·I₀</b><small>niveau du curseur, en V</small></td>${inp("b", "0,63 × R × I₀")}</tr>
  <tr><td><b>τ = L/(R + r)</b><small>L en H, R et r en Ω, résultat en ms</small></td>${inp("c", "L ÷ (R + r)")}</tr>
  <tr><td><b>Écart relatif</b><small>|τ lu − τ calculé| ÷ τ calculé × 100</small></td>${inp("d", "écart")}</tr>
  ${ST.readD ? `<tr><td>Rupture : τ lu à 37 %</td>${auto(fmt(ST.readD.v, 2) + " ms")}</tr>` : ""}</table>
  <p class="cq" style="margin:4px 2px 2px;font-size:13.5px">Conclusion : la mesure confirme-t-elle τ = L/(R + r) ? ${sel("e", [["oui", "oui, τ mesuré ≈ L/(R + r) (écart &lt; 10 %)"], ["non", "non, écart trop grand"]], ST.ans.e, ST.ans.e === "oui" ? "oui, τ mesuré ≈ L/(R + r)" : "non, écart trop grand", ST.ans.d == null)}</p>
  <p class="cq" style="margin:4px 2px 2px;font-size:13.5px">Influence (au moins une) · L plus grande (noyau) : ${sel("fL", [["aug", "τ augmente, palier inchangé"], ["dim", "τ diminue"], ["eg", "τ ne change pas"]], ST.ans.fL, "τ augmente, palier inchangé", false)} · R plus grande : ${sel("fR", [["aug", "τ augmente"], ["dim", "τ diminue"], ["eg", "τ ne change pas"]], ST.ans.fR, "τ diminue", false)}</p>`;
  box.querySelectorAll("select[data-s]").forEach((s) => (s.onchange = () => { if (!s.value) return; const id = s.dataset.s; if (id === "e") checkE(s.value); else checkF(id.slice(1), s.value); }));
  box.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") submit(i); }));
  box.querySelectorAll("td.in button").forEach((b) => (b.onclick = () => submit(b.previousElementSibling)));
  if (keep) { const i = box.querySelector(`input[data-k="${keep.k}"]`); if (i) { i.value = keep.v; i.focus(); } }
}
function submit(inp) { const k = inp.dataset.k; if (!inp.value.trim()) return; if (!checkAns(k, inp.value)) { inp.value = ""; const td = inp.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; inp.focus(); } }
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }

/* ------------------------------------------------------------ bilan */
function evaluate() { /*fini*/
  if (!ST.etabN) { toast("Fais d'abord un établissement complet du courant (ferme K).", "bad"); return; }
  ST.fini = true; setTimeout(() => toast("Expérience finie : clique sur l'oscilloscope ou la plaque pour voir le résultat légendé.", "good"), 1200);
  const pts = [], calc = [], rd = ST.read, A = ST.acq;
  if (rd) {
    const tr = rd.tau * 1000, tn = (rd.Lnom / (rd.R + (ST.rMeas != null ? ST.rMeas : 10))) * 1000;
    if (!rd.probe) pts.push("Aucune voie de l'oscilloscope n'était branchée : la lecture ne correspond à aucune courbe.");
    if (rd.probe === "L") pts.push("La voie Y1 était aux bornes de la bobine : l'écran montrait u_b(t), et non u_R = R·i, l'image de i ; la masse n'était plus au point commun. Lecture fausse.");
    if (!rd.R) pts.push("R = 0 Ω : u_R = R·i reste nulle, τ ne peut pas se lire.");
    if (rd.m === "c05") pts.push("Lecture à 50 % du palier au lieu de 63 % : on lit τ·ln 2 ≈ 0,69·τ (≈ 30 % trop petit).");
    if (rd.tau > 0 && rd.win < 5 * rd.tau) pts.push("Base de temps trop rapide (" + fTd(TDIV[rd.ti]) + ") : seulement " + fmt(rd.win / rd.tau, 1) + "·τ après le déclenchement ; le palier n'est pas atteint, il est lu trop bas et τ est faux (il faut ≈ 5τ).");
    if (rd.tau > 0 && rd.tau < 0.5 * TDIV[rd.ti]) pts.push("Base de temps trop lente (" + fTd(TDIV[rd.ti]) + ") : τ occupe moins d'une demi-division, la lecture est imprécise.");
    if (rd.sat) pts.push("Sensibilité verticale trop petite (" + fVd(VDIV[rd.vi]) + ") : la trace sort de l'écran, le palier lu (" + fmt(rd.pal, 2) + " V) est celui du bord de l'écran (courbe écrêtée) : τ lu trop petit.");
    if (rd.small && !rd.sat) pts.push("Sensibilité verticale trop grande (" + fVd(VDIV[rd.vi]) + ") : le palier n'occupe que " + fmt((rd.pal || 0) / VDIV[rd.vi], 1) + " division(s), lecture imprécise.");
    if (tr > 0 && Math.abs(rd.v - tr) / tr > 0.06 && !pts.length) pts.push("τ lu (" + fmt(rd.v, 2) + " ms) s'écarte de la valeur réelle du montage (" + fmt(tr, 2) + " ms).");
    ST.bil = { tr, tn };
  } else {
    pts.push("τ n'a pas été lu sur l'écran (curseur à 63 % du palier ou tangente à l'origine).");
    const last = ST.acq && ST.acq.kind === "etab" ? ST.acq : null; if (last && last.probe === "L") pts.push("La voie Y1 était aux bornes de la bobine : u_b(t) décroît, ce n'est pas l'image de i ; il fallait brancher la voie aux bornes de R (A et B).");
  }
  if (ST.sparkN) pts.push("K ouvert sans diode alors que le courant passait (" + ST.sparkN + " fois) : surtension aux bornes de la bobine et étincelle entre les contacts. On place la diode en parallèle sur le dipôle RL avant d'ouvrir K.");
  if (ST.ohmLive) pts.push("Ohmmètre branché sur le circuit sous tension (K fermé) : on mesure r circuit ouvert.");
  if (ST.rForgot) pts.push("r oubliée dans un calcul (" + ST.rForgot + " fois) : le courant traverse R et le fil de la bobine, I₀ = E/(R + r) et τ = L/(R + r).");
  if (ST.unitErr) pts.push("τ calculé avec L laissée en mH (" + ST.unitErr + " fois) : 1 mH = 10⁻³ H.");
  ["a", "b", "c", "d"].forEach((k) => { if (ST.ans[k] == null) calc.push("À calculer : " + LAB[k] + "."); else if (ST.miss[k]) calc.push(LAB[k] + " : " + ST.miss[k] + " résultat(s) refusé(s) avant le bon."); });
  if (!ST.ans.e) calc.push("Conclusion à choisir dans le tableau."); else if (ST.miss.e) calc.push(ST.miss.e + " conclusion(s) refusée(s).");
  if (!ST.ans.fL && !ST.ans.fR) calc.push("Influence de L ou de R à observer (noyau de fer ou autre R, puis nouvel établissement)."); else if (ST.miss.f) calc.push("Influence : " + ST.miss.f + " réponse(s) refusée(s).");
  if (!ST.ruptN) calc.push("Rupture du courant non observée (ouvre K, diode en place).");
  const ok = !pts.length, o = $("#overlay"), B = ST.bil || {}; o.hidden = false;
  o.innerHTML = `<div class="card" style="max-width:880px"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · dipôle RL, établissement et rupture du courant</p><h1>${ok ? "Manipulations correctes : τ = L/(R + r) vérifiée" : "Manipulations à revoir"}</h1>
  <table class="mt"><tr><th>E</th><th>R</th><th>r</th><th>L marquée</th><th>τ lu sur l'écran</th><th>τ = L/(R + r)</th><th>τ réel du montage</th><th>Écart relatif</th></tr>
  <tr><td>${rd ? fmt(rd.Ea, 1) + " V" : "—"}</td><td>${rd ? fR(rd.R) : fR(ST.Rv)}</td><td>${ST.rMeas != null ? fmt(ST.rMeas, 1) + " Ω" : "non mesurée"}</td><td>${rd ? fL(rd.Lnom) : fL(LNOM[ST.core])}</td><td>${rd ? fmt(rd.v, 2) + " ms" : "—"}</td><td>${ST.ans.c != null ? fmt(ST.ans.c, 2) + " ms ✓" : B.tn ? "à calculer" : "—"}</td><td>${B.tr ? fmt(B.tr, 2) + " ms" : "—"}</td><td>${ST.ans.d != null ? fmt(ST.ans.d, 2) + " % ✓" : "—"}</td></tr></table>
  <p style="font-size:13.5px;color:var(--muted)">La valeur réelle de L s'écarte de la valeur marquée (tolérance ± 5 %) : τ lu et L/(R + r) diffèrent de quelques pour cent même quand tout est juste.</p>
  ${calc.length ? "<p><b>Tableau :</b></p><ul>" + calc.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p><b>Tableau :</b> calculs, conclusion et observations justes. Bravo !</p>"}
  ${WHY.bilan}
  ${pts.length ? "<p><b>Ce qui a faussé la mesure :</b></p><ul>" + [...new Set(pts)].map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation : r mesurée circuit ouvert, voie Y1 aux bornes de R avec la masse au point commun, sensibilités adaptées (courbe entière, palier atteint et grand), lecture à 63 % ou par la tangente, diode en place à la rupture.</p>"}
  <div class="row"><button class="btn" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="again" type="button">Tout remettre en ordre</button></div></div>`;
  $("#look").onclick = () => { o.hidden = true; }; $("#again").onclick = () => { o.hidden = true; resetState(); setGuide(ST.guide); };
}

/* ------------------------------------------------------------ démonstration automatique */
async function demoType(k, val) { $("#exao").hidden = false; ST.tblShown = true; renderTable(); const q = () => $(`#tbl input[data-k="${k}"]`); if (!q()) return; q().focus(); for (const ch of fmt(val, 2)) { const el = q(); if (!el || !ST.demo) return; el.value += ch; await demoWait(0.1); } await demoWait(0.4); if (q()) submit(q()); await demoWait(0.6); }
async function untilD(cond) { while (ST.demo && !cond()) await demoTick(); if (!ST.demo) throw DEMO_STOP; }
const DEMO = [
  { k: "Générateur", t: "On allume le générateur de tension continue : E = 6 V.", why: "gen", cam: "gen", run: async () => { if (!ST.gen.on) doGen(true); await untilD(() => !isBusy()); if (ST.gen.E !== 6) setE(6); }, wait: 1 },
  { k: "Conducteur ohmique", t: "On affiche R = 47 Ω sur la boîte de résistances.", why: "rbox", cam: "rbox", run: () => setR(47), wait: 1 },
  { k: "Résistance de la bobine", t: "K ouvert, l'ohmmètre mesure la résistance r du fil de la bobine.", why: "ohm", cam: "ohm", run: async () => { doOhm(); await untilD(() => ST.rMeas != null && !isBusy()); }, wait: 1 },
  { k: "Diode", t: "On place la diode en parallèle sur le dipôle RL, dans le sens bloquant : elle servira à la rupture du courant.", why: "diode", cam: "board", run: () => placeDiode(true), wait: 1 },
  { k: "Voie Y1", t: "On branche la voie Y1 aux bornes du conducteur ohmique : pince rouge en A, masse en B. u_R = R·i est l'image de i.", why: "probe", cam: "board", run: () => probeTo("R"), wait: 1 },
  { k: "Réglages de l'écran", t: "τ = L/(R + r) ≈ 0,04 ÷ 57 ≈ 0,7 ms ; 5τ ≈ 3,5 ms : base de temps 0,5 ms/div. Palier ≈ 4,9 V : 1 V/div.", why: "tdiv", cam: "osc", run: async () => { setV(1); await demoWait(0.8); setT(2); }, wait: 1.2 },
  { k: "Établissement", t: "On ferme K : u_R(t) part de 0 et monte vers son palier R·I₀ ; la bobine retarde l'établissement du courant.", why: "etab", cam: "scr", run: async () => { doK(1); await untilD(() => acqDone("etab")); }, wait: 1.5 },
  { k: "I₀ et niveau 63 %", t: "Dans le tableau : I₀ = E/(R + r), puis le niveau u_R(τ) = 0,63·R·I₀.", why: "i0", cam: "scr", run: async () => { await demoType("a", want.a()); await demoType("b", want.b()); }, wait: 0.8 },
  { k: "Lire la constante de temps", t: "On place le curseur à 63 % du palier : le curseur vertical à l'intersection donne τ.", why: "read063", cam: "scr", run: () => doCursor("c063"), wait: 2 },
  { k: "Calcul de la constante de temps", t: "On calcule τ = L/(R + r) avec L = 40 mH = 0,04 H : 0,04 ÷ (47 + r), converti en ms.", why: "tauCalc", cam: "scr", run: () => demoType("c", want.c()), wait: 0.8 },
  { k: "Comparer", t: "Écart relatif entre τ lu et τ calculé, puis conclusion : la mesure confirme τ = L/(R + r).", why: "ecart", cam: "scr", run: async () => { await demoType("d", want.d()); renderTable(); await demoWait(0.5); checkE(ST.ans.d < 10 ? "oui" : "non"); }, wait: 1.5 },
  { k: "Rupture", t: "On ouvre K : la diode laisse passer le courant de la bobine, u_R(t) décroît sans étincelle.", why: "rupt", cam: "scr", run: async () => { doK(0); await untilD(() => acqDone("rupt")); }, wait: 1.5 },
  { k: "Effet de L", t: "K ouvert, on enfonce le noyau de fer (L = 200 mH), base de temps 2 ms/div, on ferme K : τ est plus grand, le palier est le même.", why: "infl", cam: "bob", run: async () => { toggleCore(); await untilD(() => !isBusy()); setT(4); await demoWait(0.8); doK(1); await untilD(() => acqDone("etab")); await demoWait(1); checkF("L", "aug"); }, wait: 1.5 },
  { k: "Bilan", t: "τ = L/(R + r) ; à t = τ, i = 0,63·I₀ ; la diode protège le montage à la rupture.", why: "bilan", cam: "wide", run: evaluate, wait: 0.5 },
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
$("#reset").onclick = () => { resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); }; $("#btnTable").onclick = openTable;
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); look("wide"); log("info", "Entrée au labo. Objectif : visualiser l'établissement du courant dans un dipôle RL et mesurer sa constante de temps τ.", "circuit"); };
init3d(); resetState(); stepButtons(); cadrages(); demoButtons();
/*legendes-rl*/ // légendes : on nomme le matériel, les bornes, la trace et les repères de l'écran ; le résultat seulement après le bilan
{ const sp = (xp, yp) => gpos(X.lcdC, [(xp / CVW - 0.5) * SW, (0.5 - yp / CVH) * SH, 0.001]).toArray();
  const Y0 = GY + (NDY - GND) * DV, X0 = GX + TRIG * DV, up = (k, d = 0.014) => { const p = PP(k); return [p[0], p[1] + d, p[2]]; };
  LEGS.scr = [{ at: () => sp(GX + 6 * DV, GY + 2.2 * DV), t: "Trace de la voie Y1", m: () => (ST.acq && ST.acq.probe === "R" ? "tension aux bornes du conducteur ohmique" : ST.acq && ST.acq.probe === "L" ? "tension aux bornes de la bobine" : "voie non branchée"), c: "#c9a020", on: () => !!ST.acq },
    { at: () => sp(GX + 8, Y0), t: "Niveau zéro (masse)", m: "repère « 1 ▸ »", c: "#7a8a40" },
    { at: () => sp(X0, GY + 10), t: "Déclenchement", m: "instant du basculement de K (t = 0)", c: "#ff9f43" },
    { at: () => sp(GX + 1.5 * DV, CVH - 30), t: "Réglages", m: "sensibilité verticale · base de temps", c: "#5d6670" },
    { at: () => sp(GX + 10, GY + 0.5 * DV), t: "Curseurs", m: "niveau Y et instant Δt depuis le déclenchement", c: "#2aa8c8", on: () => !!ST.curs },
    { fin: true, at: () => sp(GX + 4 * DV, GY + 4 * DV), t: "Résultat", m: () => (ST.read ? "τ lu = " + fmt(ST.read.v, 2) + " ms · L/(R + r) = " + (ST.bil && ST.bil.tn ? fmt(ST.bil.tn, 2) : "—") + " ms" : "τ non lu"), c: "#1f7a4d" }];
  LEGS.board = [{ at: () => gpos(X.lever, [0.043, 0.014, 0]).toArray(), t: "Interrupteur K", m: () => (ST.K ? "fermé" : "ouvert"), c: "#d8262b" },
    { at: () => up("D1", 0.03).map((v, i) => (i === 0 ? v + 0.035 : v)), t: "Diode", m: "en parallèle sur le dipôle RL", c: "#5d6670", on: () => ST.diode },
    { at: () => up("P"), t: "Borne P", m: "vers la bobine", c: "#a07a10" },
    { at: () => up("A"), t: "Borne A", m: "entre la bobine et R", c: "#d8262b" },
    { at: () => up("B"), t: "Borne B", m: "masse commune (borne − du générateur)", c: "#1d2836" },
    { at: () => up("Ra"), t: "Vers le conducteur ohmique", m: "boîte de résistances", c: "#7a5a10" },
    { fin: true, at: () => up("A", 0.04), t: "Résultat", m: () => (ST.read ? "τ lu = " + fmt(ST.read.v, 2) + " ms · palier " + fmt(ST.read.pal, 2) + " V" : "établissement à refaire"), c: "#1f7a4d" }];
  LEGS.bob = [{ at: () => gpos(X.bob, [0, BAX + 0.03, 0.02]).toArray(), t: "Bobine", m: "inductance L, résistance r", c: "#b8692f" },
    { at: () => gpos(X.core, [0.05, 0.01, 0]).toArray(), t: "Noyau de fer", m: () => (ST.core ? "dans la bobine" : "sur le plateau"), c: "#5d6670" },
    { at: () => [BTM[0][0], BTM[0][1] + 0.013, BTM[0][2]], t: "Bornes de la bobine", c: "#d8262b" },
    { at: () => gpos(X.diode, [0, 0.012, 0]).toArray(), t: "Diode sur support", c: "#1d2836", on: () => !ST.diode }];
  LEGS.ohm = [{ at: () => gpos(X.ohmT, [0, 0.045, 0.02]).toArray(), t: "Afficheur de l'ohmmètre", m: "en ohm", c: "#c9a020" }, { at: () => gpos(X.ohmT, [0, -0.008, 0.02]).toArray(), t: "Sélecteur", m: "position Ω", c: "#5d6670" }, { at: () => gpos(X.bob, [0, BAX + 0.03, 0.02]).toArray(), t: "Bobine", c: "#b8692f" }];
  LEGS.gen = [{ at: () => gpos(X.gen, [-0.045, 0.09, 0.09]).toArray(), t: "Affichage de E", c: "#d8262b" }, { at: () => gpos(X.gen, [0.03, 0.035, 0.1]).toArray(), t: "Borne +", m: "vers K", c: "#d8262b" }, { at: () => gpos(X.gen, [0.075, 0.035, 0.1]).toArray(), t: "Borne −", m: "masse commune", c: "#1d2836" }];
  LEGS.osc = [{ at: () => gpos(X.osc, [0.078, 0.138, 0.14]).toArray(), t: "Sensibilité verticale", m: "VOLTS/DIV", c: "#c9a020" }, { at: () => gpos(X.osc, [0.138, 0.138, 0.14]).toArray(), t: "Base de temps", m: "TIME/DIV", c: "#5d6670" }, { at: () => gpos(X.osc, [0.078, 0.062, 0.145]).toArray(), t: "Entrée de la voie Y1", m: "câble BNC", c: "#c9a020" }];
  RESVIEW.osc = RESVIEW.scr = RESVIEW.vdiv = RESVIEW.tdiv = "scr"; RESVIEW.board = RESVIEW.K = RESVIEW.probe = RESVIEW.diode = RESVIEW.rbox = RESVIEW.gen = RESVIEW.bob = RESVIEW.core = RESVIEW.ohm = "board";
}
window.__labToast = toast;
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, onClick, ST, evaluate, TOOLS, X, suggest, L, look, menuFor, openMenu, closeMenu, focusTool, resetState, NAMES, INFO, DEMO, doGen, setE, setR, toggleCore, placeDiode, doOhm, probeTo, setV, setT, doK, doCursor, checkAns, checkE, checkF, want, renderTable, runDemo, stopDemo, iNow, tauR, drawScreen, runQueue };
/* pas de mains gantées (demande de l'enseignant, nov. 2026) */
