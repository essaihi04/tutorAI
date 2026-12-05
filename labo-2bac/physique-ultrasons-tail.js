/* ============================================================ Physique · 2ᵉ Bac PC BIOF · Ondes : célérité des ultrasons dans l'air
   TP du cadre de référence (annexe 2) « Mesure de la célérité d'une onde mécanique » + ondes progressives périodiques
   (cours phys_ch1_waves_course_v1 et phys_ch2_ondes_periodiques ; capacités OMP4, OMP6, OPP3, OPP4, OPP7, OPP8).
   Dispositif : émetteur ultrasonore E alimenté par son générateur (N ≈ 40 kHz), deux récepteurs R₁ (fixe) et R₂ (mobile sur
   une règle graduée), oscilloscope bicourbe : voie 1 → R₁, voie 2 → R₂, sensibilité horizontale réglable (µs/div).
   A. Méthode des coïncidences (longueur d'onde) : R₁ fixe, on éloigne R₂ ; les deux courbes reviennent en phase chaque fois
      que R₂ a reculé d'une longueur d'onde. On compte k coïncidences sur une distance d : λ = d / k, puis v = λ · N.
   B. Méthode des salves (retard) : le générateur émet des salves ; le front de la salve reçue par R₂ arrive avec un retard τ
      sur celle de R₁ (distance d = R₁R₂) : τ = d / v, donc v = d / τ.
   Constantes (sources) :
   - célérité du son dans l'air sec : v = 331,3 + 0,606·θ (m/s, θ en °C), ≈ 343 m/s à 20 °C (CRC Handbook of Chemistry and
     Physics, « Speed of sound in dry air ») ; le cadre de référence donne « son dans l'air ≈ 340 m/s ».
   - transducteurs piézoélectriques 40 kHz (type MA40S4S / MA40S4R, Murata : fréquence nominale 40,0 ± 1,0 kHz, faisceau
     étroit d'environ ± 40° à − 6 dB → un récepteur tourné de 30° ne reçoit qu'un signal faible).
   - λ = v / N ≈ 343 / 40 000 ≈ 8,6 mm : dix longueurs d'onde ≈ 86 mm, lisibles au mm près sur la règle.
   Aléa pédagogique : température du labo (17 à 27 °C), fréquence affichée par le générateur (39,6 à 40,6 kHz), position de
   départ de R₂ (pas en phase), orientation de départ de R₂ (tourné), bruit de lecture des curseurs.
   Amplitude reçue ∝ 1 / distance à l'émetteur × facteur d'orientation ; écran dessiné depuis l'état (canvas). */
const RX0 = -0.5, RZ = 0.04, RL = 0.72; // zéro de la règle = face de l'émetteur (x dans le repère de la paillasse), axe de la règle, longueur
const RY = 0.062; // hauteur de l'axe des transducteurs
const OSC = { x: -0.06, z: -0.3 }, GEN = { x: -0.62, z: -0.27 }, THM = { x: 0.24, z: -0.3 }, CNT = { x: 0.24, z: 0.14 };
const SENS = [5, 10, 20, 50, 100, 1000]; // sensibilités horizontales (µs/div)
const SW = 640, SH = 512, DIV = 64; // écran de l'oscilloscope : 10 × 8 divisions
const PH_OK = 0.1; // courbes jugées en phase si le décalage est inférieur à 0,1 λ (≈ 0,9 mm)
const vSon = (th) => 331.3 + 0.606 * th;
const mmR = (x) => Math.round(x * 1000); // lecture de la règle au mm près (x en m)
const sensTxt = (s) => (s >= 1000 ? fmt(s / 1000, 0) + " ms/div" : fmt(s, 0) + " µs/div");
function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

// transducteur ultrasonore sur son support : boîtier alu, grille avant, bague de couleur, câble à l'arrière
function utrans(parent, x, z, ry, ring, lab, sub) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  rbox(0.05, 0.008, 0.046, 0.003, M.standPaint, g, 0, 0.004, 0); feet(g, 0.036, 0.032, -0.003, 0.004);
  cyl(0.0032, 0.0032, 0.05, M.steel, g, -0.006, 0.033, 0, 16);
  rbox(0.014, 0.01, 0.016, 0.002, M.dark, g, -0.006, RY - 0.012, 0);
  const h = new THREE.Group(); h.position.set(0, RY, 0); g.add(h);
  cyl(0.0088, 0.0088, 0.014, M.alu, h, 0, 0, 0, 36).rotation.z = Math.PI / 2;
  const gr = mesh(new THREE.CircleGeometry(0.0079, 36), std(0xffffff, 0.7, 0, { map: T3.grille }), h, 0.0072, 0, 0); gr.rotation.y = Math.PI / 2; gr.castShadow = false;
  const rg = mesh(new THREE.TorusGeometry(0.0087, 0.0013, 8, 36), std(ring, 0.4), h, 0.0062, 0, 0); rg.rotation.y = Math.PI / 2;
  cyl(0.0078, 0.0078, 0.008, M.black, h, -0.011, 0, 0, 24).rotation.z = Math.PI / 2;
  for (const dz of [-0.003, 0.003]) cyl(0.0007, 0.0007, 0.006, M.chrome, h, -0.017, 0, dz, 8).rotation.z = Math.PI / 2;
  const lb = print(0.044, 0.019, g, 0.002, 0.0084, ry ? -0.0125 : 0.0125, [{ t: lab, b: true, s: 0.55, c: "#1d2836" }, { t: sub, s: 0.3, c: "#3a4250" }], "#f4f4ef"); lb.rotation.set(-Math.PI / 2, 0, ry ? Math.PI : 0);
  g.userData.head = h; return g;
}

function buildBench(g) {
  M.rubber = std(0x15171a, 0.9); M.keyGrey = std(0x4b525b, 0.5); M.lcdBezel = std(0x111317, 0.35);
  T3.grille = canvasTex(128, 128, (x, w, h) => { x.fillStyle = "#3a3f45"; x.fillRect(0, 0, w, h); x.fillStyle = "#101214"; for (let i = 4; i < w; i += 9) for (let j = 4; j < h; j += 9) { x.beginPath(); x.arc(i + ((j / 9) % 2) * 4, j, 2.6, 0, 7); x.fill(); } });
  // --- règle graduée (banc) : mm, chiffres tous les cm ; zéro sous la face de l'émetteur
  const rt = canvasTex(4096, 256, (c, w, h) => {
    c.fillStyle = "#f6f4ec"; c.fillRect(0, 0, w, h); c.fillStyle = "#1b1f24"; c.textAlign = "center";
    const px = (mm) => ((mm + 10) / (RL * 1000)) * w; // 10 mm de marge avant le zéro
    for (let mm = 0; mm <= RL * 1000 - 20; mm++) { const big = mm % 10 === 0, mid = mm % 5 === 0, x0 = px(mm); c.fillRect(x0 - (big ? 1.6 : 1), 0, big ? 3.2 : 2, big ? 92 : mid ? 66 : 42); if (big) { c.font = "bold 36px Arial"; c.fillText(String(mm / 10), x0, 150); } }
    c.font = "bold 34px Arial"; c.fillStyle = "#5b6470"; c.fillText("cm", px(5), 222); c.fillText("règle graduée en mm · zéro sous la face de l'émetteur E", w / 2, 222);
  });
  const rul = new THREE.Group(); rul.position.set(RX0 - 0.01 + RL / 2, 0, RZ); g.add(rul);
  rbox(RL, 0.006, 0.05, 0.002, std(0xd8dde2, 0.35, 0.6), rul, 0, 0.003, 0);
  const rp = mesh(new THREE.PlaneGeometry(RL - 0.004, 0.044), std(0xffffff, 0.55, 0, { map: rt }), rul, 0, 0.0062, 0); rp.rotation.x = -Math.PI / 2; rp.castShadow = false;
  tool("ruler", rul, [0.2, 0.02, 0]); X.ruler = rul;
  // --- émetteur E, récepteurs R₁ (fixe, à côté de la règle) et R₂ (mobile, posé sur la règle)
  X.E = utrans(g, RX0 - 0.008, RZ - 0.05, 0, 0xd23a2a, "E", "émetteur"); tool("E", X.E, [0, 0.11, 0]);
  X.R1 = utrans(g, RX0 + 0.2, RZ + 0.05, Math.PI, 0xf2c21b, "R₁", "voie 1"); tool("r1", X.R1, [0, 0.11, 0]);
  X.R2 = utrans(g, RX0 + 0.204, RZ - 0.05, Math.PI, 0x2cc4e8, "R₂", "voie 2"); tool("r2", X.R2, [0, 0.11, 0]);
  // R₂ glisse derrière la règle, sur l'axe de l'émetteur ; son index rouge avance au-dessus des graduations (lecture au mm)
  box(0.012, 0.002, 0.016, std(0xe8ecf0, 0.3, 0, { transparent: true, opacity: 0.55 }), X.R2, 0, 0.0074, -0.031).castShadow = false; box(0.0009, 0.0006, 0.016, std(0xd23a2a, 0.4), X.R2, 0, 0.0086, -0.031);
  // --- générateur (GBF ultrasons) : afficheur de fréquence, modes continu / salves, sortie BNC
  const gn = new THREE.Group(); gn.position.set(GEN.x, 0, GEN.z); g.add(gn); X.gen = gn;
  rbox(0.24, 0.1, 0.19, 0.008, std(0xe3e6ea, 0.42), gn, 0, 0.05, 0); feet(gn, 0.2, 0.15);
  rbox(0.228, 0.088, 0.004, 0.004, std(0x22303f, 0.45), gn, 0, 0.052, 0.095);
  rbox(0.1, 0.03, 0.004, 0.002, M.lcdBezel, gn, -0.045, 0.07, 0.0975); X.genLcd = lcd(0.094, 0.024, gn, -0.045, 0.07, 0.0998, "#ffb347", "#1a0f05"); X.genLcd.set("----", "");
  print(0.11, 0.012, gn, -0.045, 0.045, 0.0975, [{ t: "GÉNÉRATEUR ULTRASONS", b: true, s: 0.55, c: "#e8eef5" }]);
  key(gn, 0.03, 0.014, 0.03, 0.074, 0.098, "CONT.", std(0x2a8a4a, 0.45)); key(gn, 0.03, 0.014, 0.066, 0.074, 0.098, "SALVES", std(0x2a5fd6, 0.45));
  X.genLed = sph(0.003, std(0x3a1010, 0.4, 0, { emissive: 0x000000 }), gn, 0.096, 0.074, 0.098);
  key(gn, 0.03, 0.013, 0.03, 0.04, 0.098, "ON", std(0xc42f29, 0.45));
  cyl(0.006, 0.006, 0.01, M.chrome, gn, 0.08, 0.035, 0.1, 16).rotation.x = Math.PI / 2; print(0.03, 0.008, gn, 0.08, 0.022, 0.0975, [{ t: "SORTIE E", b: true, s: 0.6, c: "#e8eef5" }]);
  tool("gen", gn, [0, 0.14, 0]);
  // --- oscilloscope bicourbe : écran 10 × 8 divisions dessiné depuis l'état, boutons, entrées CH1 / CH2
  const os = new THREE.Group(); os.position.set(OSC.x, 0, OSC.z); g.add(os); X.osc = os;
  rbox(0.36, 0.2, 0.26, 0.012, std(0x5c6670, 0.45), os, 0, 0.1, 0); feet(os, 0.3, 0.2);
  rbox(0.35, 0.19, 0.006, 0.006, std(0xd9dde2, 0.4), os, 0, 0.1, 0.13);
  rbox(0.2, 0.162, 0.006, 0.004, M.lcdBezel, os, -0.065, 0.11, 0.133);
  const cv = document.createElement("canvas"); cv.width = SW; cv.height = SH; const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8;
  X.scr = { cv, ctx: cv.getContext("2d"), tex, key: "" };
  X.lcdC = mesh(new THREE.PlaneGeometry(0.185, 0.148), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), os, -0.065, 0.11, 0.1365); X.lcdC.castShadow = false;
  print(0.16, 0.012, os, 0.11, 0.185, 0.1335, [{ t: "OSCILLOSCOPE BICOURBE", b: true, s: 0.8, c: "#1d2836" }]);
  print(0.06, 0.01, os, 0.08, 0.162, 0.1335, [{ t: "TIME / DIV", b: true, s: 0.8, c: "#1d2836" }]); X.tdKnob = knobDial(os, 0.08, 0.135, 0.134, 0.016);
  print(0.06, 0.01, os, 0.14, 0.162, 0.1335, [{ t: "VOLTS / DIV", b: true, s: 0.8, c: "#1d2836" }]); knobDial(os, 0.14, 0.135, 0.134, 0.012); knobDial(os, 0.14, 0.09, 0.134, 0.012);
  for (const [cx, col, t] of [[0.08, 0xf2c21b, "CH1 · R₁"], [0.14, 0x2cc4e8, "CH2 · R₂"]]) { cyl(0.0065, 0.0065, 0.012, M.chrome, os, cx, 0.04, 0.138, 16).rotation.x = Math.PI / 2; mesh(new THREE.TorusGeometry(0.009, 0.0015, 8, 24), std(col, 0.4), os, cx, 0.04, 0.134); print(0.05, 0.01, os, cx, 0.02, 0.1335, [{ t, b: true, s: 0.8, c: "#1d2836" }]); }
  key(os, 0.04, 0.012, 0.11, 0.07, 0.135, "CURSEURS", std(0x2a5fd6, 0.45));
  tool("osc", os, [0, 0.24, 0]);
  // --- câbles : générateur → E, R₁ → CH1, R₂ → CH2 (ce dernier suit R₂)
  X.cabM = std(0x16181b, 0.55);
  wire([GEN.x + 0.08, 0.035, GEN.z + 0.105], [RX0 - 0.03, 0.06, RZ - 0.05], X.cabM, g, 0.05);
  { const A = [RX0 + 0.222, 0.062, RZ + 0.05], B = [RX0 + 0.13, 0.003, RZ + 0.04], C = [RX0 + 0.115, 0.009, RZ - 0.035]; // câble de R₁ : il passe la règle vers 11 cm, loin de la zone de lecture de R₂
    wire(A, B, X.cabM, g, 0.02); rod(B, C, 0.0021, X.cabM, g); wire(C, [OSC.x + 0.08, 0.04, OSC.z + 0.145], X.cabM, g, 0.03); }
  X.cab2 = null; cableR2(0.204);
  // --- thermomètre du labo (air)
  const th = new THREE.Group(); th.position.set(THM.x, 0, THM.z); g.add(th);
  rbox(0.07, 0.11, 0.025, 0.008, std(0xf2f3f5, 0.4), th, 0, 0.055, 0); feet(th, 0.05, 0.012);
  rbox(0.058, 0.028, 0.003, 0.002, M.lcdBezel, th, 0, 0.075, 0.0125); X.thLcd = lcd(0.052, 0.022, th, 0, 0.075, 0.0142, "#cfe0b0", "#101a10");
  print(0.06, 0.012, th, 0, 0.046, 0.0128, [{ t: "THERMOMÈTRE (air)", b: true, s: 0.5, c: "#1d2836" }]);
  rod([0.03, 0.09, 0], [0.05, 0.16, 0], 0.002, M.steel, th);
  tool("thermo", th, [0, 0.14, 0]);
  // --- compteur de coïncidences (compteur à main posé)
  const cn = new THREE.Group(); cn.position.set(CNT.x, 0, CNT.z); cn.rotation.x = -0.25; g.add(cn); X.cnt = cn;
  rbox(0.09, 0.045, 0.06, 0.01, std(0x2b3036, 0.45), cn, 0, 0.0225, 0); rbox(0.06, 0.022, 0.003, 0.002, M.lcdBezel, cn, -0.01, 0.026, 0.0305);
  X.cntLcd = lcd(0.054, 0.018, cn, -0.01, 0.026, 0.0322, "#9fd0ff", "#0e1622"); X.cntLcd.set("0", "");
  cyl(0.009, 0.009, 0.012, std(0xd23a2a, 0.4), cn, 0.03, 0.05, 0, 20); print(0.07, 0.01, cn, -0.005, 0.009, 0.0305, [{ t: "COMPTEUR", b: true, s: 0.6, c: "#e8eef5" }]);
  tool("cnt", cn, [0, 0.08, 0]);
  // --- cahier de TP
  const cah = rbox(0.21, 0.008, 0.27, 0.002, std(0x2a4f8a, 0.6), g, 0.5, 0.004, 0.17); cah.rotation.y = -0.08;
  print(0.19, 0.25, cah, 0, 0.0045, 0, [{ t: "TP · Célérité des ultrasons", b: true, s: 0.045, y: 0.07 }, { t: "A. Coïncidences (R₁ fixe, R₂ mobile)", b: true, s: 0.034, y: 0.16 }, { t: "λ = d / k", s: 0.04, y: 0.23 }, { t: "v = λ · N", s: 0.04, y: 0.3 }, { t: "B. Salves : retard τ", b: true, s: 0.034, y: 0.42 }, { t: "τ = d / v   →   v = d / τ", s: 0.038, y: 0.49 }, { t: "T = nombre de divisions × S_H", s: 0.032, y: 0.6 }, { t: "N = 1 / T", s: 0.036, y: 0.67 }, { t: "1 kHz = 10³ Hz · 1 µs = 10⁻⁶ s", s: 0.03, y: 0.78 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
}
function cableR2(x2) {
  if (X.cab2) { X.cab2.parent.remove(X.cab2); X.cab2.geometry.dispose(); }
  X.cab2 = wire([RX0 + x2 + 0.024, 0.062, RZ - 0.05], [OSC.x + 0.14, 0.04, OSC.z + 0.145], X.cabM, L.g || X.osc.parent, 0.06); X.cab2.castShadow = false;
}

/* ------------------------------------------------------------ état physique */
const ST = {};
const lam = () => ST.v / ST.N; // longueur d'onde en mm (v en m/s, N en kHz)
const alF = () => Math.max(0.12, Math.cos(Math.min(1.4, Math.abs(ST.al) * 2.2)) ** 2); // facteur d'orientation de R₂ (faisceau étroit)
const amp = (x, f = 1) => clamp((1.25 * 0.2) / Math.max(0.05, x), 0, 2.6) * f; // amplitude reçue (divisions) à x m de l'émetteur
const phErr = () => { const q = ((ST.x2 - ST.x1) * 1000) / lam(); return q - Math.round(q); }; // décalage en fraction de λ
const inPhase = () => Math.abs(phErr()) <= PH_OK;
const tauTrue = () => ((ST.x2 - ST.x1) * 1e6) / ST.v; // µs
const readable = () => ST.sens <= 50; // sinusoïdes lisibles (au plus 2 périodes par division)
function resetState() { /*fini-reset*/ ST.fini = false;
  if (typeof STEP !== "undefined" && STEP) { STEP.skip.clear(); STEP.focus = null; }
  const th = Math.round((17 + Math.random() * 10) * 10) / 10, N = Math.round((39.6 + Math.random() * 1.0) * 10) / 10, x1 = 0.2;
  Object.assign(ST, { q: [], busy: false, ev: [], flags: {}, attempts: (ST.attempts || 0) + 1, demo: false, cur: null, guide: ST.guide == null ? true : ST.guide,
    th, N, v: vSon(th), gen: false, mode: "cont", sens: 1000, x1, x2: x1 + (2.6 + Math.random() * 2.6) / 1000, x2T: 0, al: 0.55, alT: 0.55, x1T: x1, mv: null,
    cnt: 0, x0: null, x0t: null, ph0: null, counts: [], r1Moved: 0, r1Ever: 0, dRead: null, ansL: null, ansV: null, missL: 0, missV: 0, unitErr: 0, confT: 0,
    tau: null, ansB: null, missB: 0, tauFail: 0, sensTried: new Set(), tblShown: false, camNext: null, thRead: false });
  ST.x2T = ST.x2;
  if (!X.R2) return;
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); }
  placeR(); X.genLcd.set("----", ""); X.thLcd.set(fmt(ST.th, 1), "°C"); X.cntLcd.set("0", ""); X.scr.key = ""; drawScreen();
  if (L.ctl) L.ctl.enabled = true;
  $("#events").innerHTML = ""; renderTable();
}
function placeR() { X.R1.position.x = RX0 + ST.x1; X.R2.position.x = RX0 + ST.x2; X.R2.rotation.y = Math.PI + ST.al; if (X.R2.userData.cx !== ST.x2) { X.R2.userData.cx = ST.x2; cableR2(ST.x2); } }

/* ------------------------------------------------------------ explications */
const WHY = {
  gen: `<p>Le <b>générateur</b> fait vibrer l'émetteur E à sa fréquence propre N ≈ 40 kHz : au-delà de 20 kHz, ce sont des <b>ultrasons</b>, onde mécanique longitudinale qui se propage dans l'air. La fréquence N s'affiche sur le générateur ; elle sert dans v = λ · N.</p><p class="eq">N = 1 / T</p>`,
  sens: `<p>La <b>sensibilité horizontale</b> S_H (base de temps) fixe la durée d'une division. La période vaut T = 1 / N ≈ 25 µs : avec 10 µs/div on voit environ 4 périodes sur 10 divisions. Avec 1 ms/div, 400 périodes s'entassent sur l'écran : les sinusoïdes deviennent une bande illisible.</p><p class="eq">T = nombre de divisions × S_H</p>`,
  sensBad: `<p>Sensibilité trop grande (≥ 100 µs/div) : les sinusoïdes sont trop serrées, on ne voit pas quand les deux courbes sont en phase. Les coïncidences comptées ainsi sont au hasard.</p>`,
  align: `<p>Le faisceau d'ultrasons est <b>étroit</b> : un récepteur tourné de quelques dizaines de degrés reçoit très peu. On oriente R₂ <b>face à l'émetteur</b>, sur le même axe que R₁ : la courbe 2 devient assez grande pour comparer les deux signaux.</p>`,
  misal: `<p>R₂ n'était pas orienté face à l'émetteur : la courbe 2 était très faible, la comparaison des phases peu sûre.</p>`,
  phase0: `<p><b>Départ</b> : R₁ et R₂ sont côte à côte ; on déplace un peu R₂ jusqu'à ce que les deux courbes soient <b>en phase</b> (crêtes alignées), puis on met le compteur à zéro et on lit la position de R₂ sur la règle. Toute la mesure part de cet état.</p>`,
  startOff: `<p>Compteur mis à zéro alors que les courbes n'étaient pas en phase : la position de départ n'est pas un multiple de λ, la distance d est fausse d'une fraction de longueur d'onde.</p>`,
  count: `<p>On éloigne <b>R₂ seul</b>, lentement. La voie 2 glisse par rapport à la voie 1 ; chaque fois que les deux courbes reviennent <b>en phase</b>, R₂ s'est éloigné d'une longueur d'onde de plus (deux points distants de k·λ vibrent en phase). On compte ces coïncidences.</p><p class="eq">d = k · λ</p>`,
  countOff: `<p>Coïncidence comptée alors que les courbes n'étaient pas en phase (crêtes décalées) : le compte ou la distance relevée ne correspondent plus à un nombre entier de longueurs d'onde.</p>`,
  skip: `<p>Coïncidences mal comptées (une oubliée ou une comptée deux fois) : la distance d ne couvre pas k longueurs d'onde, λ = d / k est faux d'environ λ / k par erreur.</p>`,
  readD: `<p>On lit la position de R₂ (index rouge) sur la règle quand les courbes sont en phase pour la k-ième fois ; d = position finale − position de départ. Une erreur de lecture de 1 mm pèse 1 / d : sur 10 λ ≈ 86 mm, c'est environ 1 %.</p>`,
  oneLambda: `<p>Mesurer d pour une seule longueur d'onde (≈ 8,6 mm) : 1 mm d'erreur de lecture donne plus de 10 % d'erreur sur λ. On mesure la distance de <b>5 ou 10 coïncidences</b> et on divise par k.</p>`,
  moveR1: `<p>R₁ est la <b>référence</b> : il reste fixe. Déplacer R₁ change la phase de la voie 1 ; les coïncidences comptées ensuite ne correspondent plus au déplacement de R₂ seul.</p>`,
  lambda: `<p>La <b>longueur d'onde</b> λ est la distance parcourue par l'onde pendant une période (périodicité spatiale). Sur d, R₂ a reculé de k longueurs d'onde :</p><p class="eq">λ = d / k</p><p>λ en mm, 2 chiffres après la virgule.</p>`,
  celerite: `<p>La <b>célérité</b> v se déduit de la longueur d'onde et de la fréquence. Avec λ en mm et N en kHz : mm × kHz = 10⁻³ m × 10³ Hz = m/s.</p><p class="eq">v = λ · N</p>`,
  units: `<p><b>Unités</b> : 1 kHz = 10³ Hz, 1 mm = 10⁻³ m, 1 µs = 10⁻⁶ s. λ (mm) × N (kHz) donne directement des m/s ; d (mm) ÷ τ (µs) donne des mm/µs, c'est-à-dire 10³ m/s.</p>`,
  temp: `<p>La célérité du son dans l'air dépend du milieu, pas de la source : elle augmente avec la température (≈ 331 m/s à 0 °C, ≈ 343 m/s à 20 °C). On relève θ pour comparer à la valeur attendue.</p><p class="eq">v ≈ 331,3 + 0,606 · θ (m/s, θ en °C)</p>`,
  burst: `<p>En mode <b>salves</b>, l'émetteur envoie de courts trains d'ultrasons. Le début (front) de la salve arrive d'abord en R₁, puis en R₂ avec un <b>retard</b> τ : l'onde a parcouru d = R₁R₂ en plus.</p><p class="eq">τ = d / v</p>`,
  tauSens: `<p>Pour mesurer τ, les fronts des <b>deux</b> salves doivent être sur l'écran : 10 divisions × S_H doivent dépasser le retard (≈ 250 µs pour 9 cm). Avec 1 ms/div on les voit, mais une division vaut 1 000 µs : la lecture est très imprécise.</p>`,
  tau: `<p>Les curseurs se placent sur le début de chaque salve ; l'oscilloscope affiche leur écart Δt = τ. On en déduit la célérité :</p><p class="eq">v = d / τ</p><p>d en mm et τ en µs donnent des mm/µs = 10³ m/s.</p>`,
  confT: `<p>La <b>période</b> T (≈ 25 µs, durée d'une oscillation) n'est pas le <b>retard</b> τ (temps mis par l'onde pour aller de R₁ à R₂). v = d / τ, pas d / T.</p>`,
  bilan: `<p>Deux méthodes, même dispositif : v = λ · N (coïncidences) et v = d / τ (salves). Les deux valeurs sont proches de la célérité du son dans l'air (≈ 340 m/s), qui dépend du milieu et de sa température, pas de la fréquence de la source.</p>`,
};
const TOOL_HELP = [
  ["Générateur ultrasons", "Alimente l'émetteur E : mode continu (sinusoïde) ou salves ; affiche la fréquence N en kHz."],
  ["Émetteur E", "Transducteur piézoélectrique : il vibre à N ≈ 40 kHz et émet des ultrasons dans l'axe."],
  ["Récepteurs R₁ et R₂", "R₁ fixe (voie 1), R₂ mobile sur la règle (voie 2). Ils convertissent la vibration de l'air en tension."],
  ["Oscilloscope bicourbe", "Voie 1 : R₁ ; voie 2 : R₂. Sensibilité horizontale réglable (µs/div). Curseurs : mesure d'un écart de temps."],
  ["Règle graduée", "Graduée en mm, zéro sous la face de l'émetteur ; l'index rouge de R₂ donne sa position."],
  ["Compteur", "Compte les coïncidences (courbes en phase) ; remise à zéro au départ."],
  ["Thermomètre", "Température de l'air du labo : la célérité en dépend."],
];
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${String(ST.ev.length).padStart(2, "0")}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3400); }

/* ------------------------------------------------------------ caméra */
const CAMS = { wide: { p: [-0.2, 0.6, 1.12], t: [-0.22, 0.1, -0.14] }, bench: { p: [-0.26, 0.42, 0.62], t: [-0.22, 0.06, -0.08] }, gen: { p: [-0.6, 0.27, 0.36], t: [-0.6, 0.06, -0.2] },
  rail: () => ({ p: [RX0 + ST.x2 + 0.01, 0.2, RZ + 0.2], t: [RX0 + ST.x2, 0.012, RZ - 0.02] }), thermo: { p: [THM.x - 0.08, 0.3, 0.2], t: [THM.x - 0.04, 0.07, THM.z] }, cnt: { p: [CNT.x, 0.25, 0.42], t: [CNT.x, 0.03, CNT.z] },
  emit: { p: [RX0 + 0.1, 0.2, 0.32], t: [RX0 + 0.1, 0.05, RZ] },
  count: { p: [-0.21, 0.34, 0.48], t: [-0.18, 0.07, -0.06] } }; // écran ET règle : on voit R₂ glisser pendant que les courbes défilent
let camFocus = null, camBusy = false; // dernière vue voulue (action ou guide), rétablie à la fin de chaque geste
const look = (k) => { camFocus = k; const c = CAMS[k]; focusCam(typeof c === "function" ? c() : c); };
/*legende*/ /* légende d'une vue d'observation : chaque objet ou résultat est nommé (étiquette + trait de rappel), sans donner la réponse attendue dans le tableau */
const RESVIEW = {}; // expérience finie (bilan vu) : clic sur un objet → vue de son résultat, légendée (RESVIEW[outil] = clé de vue)
const LEGS = {}; // LEGS[clé de vue] = [{ at: () => [x, y, z] (repère de la paillasse), t: "nom", m: "précision", c: "#couleur", on: () => vrai si affichée }]
/*leg-btn*/ /* bouton « Masquer / Afficher la légende » (demande de l'enseignant, nov. 2026) : visible dès qu'une légende existe pour la vue ; le choix est gardé d'une manip à l'autre */
function legBtn(avail) {
  let b = document.getElementById("legBtn");
  if (!b) {
    window.__legOff = true; try { window.__legOff = localStorage.getItem("labLegOn") !== "1"; } catch (e) {} // légende masquée jusqu'à ce que l'élève la demande (demande de l'enseignant)
    const st = document.createElement("style"); st.textContent = '#legBtn{position:fixed;left:50%;top:100px;transform:translateX(-50%);z-index:6;font:700 13px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;border:1px solid #c9d2dc;background:#fff;color:#1d2836;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}#legBtn:hover{background:#eef3f8}#legBtn.off{top:62px}#legBtn[hidden]{display:none}@media (max-width:640px){#legBtn,#legBtn.off{top:auto;bottom:86px}}'; document.head.appendChild(st);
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
    const st = document.createElement("style"); st.textContent = '#labLeg{position:fixed;inset:0;pointer-events:none;z-index:4}#labLeg[hidden]{display:none}#labLeg svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#labLeg .tag{position:absolute;transform:translateY(-50%);background:rgba(255,255,255,.96);color:#18202b;font:700 13px/1.25 "Atkinson Hyperlegible",Arial,sans-serif;padding:5px 9px;border-radius:7px;border-left:5px solid var(--c);box-shadow:0 2px 10px rgba(0,0,0,.28);max-width:min(280px,38vw)}#labLeg .tag small{display:block;font-weight:400;font-size:12px;color:#3c4652}#labLeg .tag.L{transform:translate(-100%,-50%);border-left:0;border-right:5px solid var(--c);text-align:right}#labLeg .ttl{position:absolute;left:50%;top:62px;transform:translateX(-50%);background:#1d2836;color:#fff;font:700 14px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;box-shadow:0 2px 10px rgba(0,0,0,.3)}@media (max-width:640px){#labLeg .tag{font-size:11px;padding:3px 6px}#labLeg .tag small{font-size:10px}}';
    document.head.appendChild(st);
  }
  const list = (LEGS[camFocus] || []).filter((i) => (!i.on || i.on()) && (!i.fin || ST.fini)), ov = document.getElementById("overlay"); // fin : résultat, montré seulement quand l'expérience est finie
  const can = list.length > 0 && !L.tw && !ST.q.length && !(ov && ov.hidden === false); legBtn(can); const show = can && !window.__legOff;
  el.hidden = !show; if (!show) return; el.querySelector(".ttl").textContent = list.some((i) => i.fin) ? "Résultat de l'expérience" : "Légende";
  const W = window.innerWidth, H = window.innerHeight, P = (a) => { const v = L.g.localToWorld(new THREE.Vector3(a[0], a[1], a[2])).project(L.cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H, v.z]; };
  const val = (v) => (typeof v === "function" ? v() : v), it = list.map((i) => { const a = P(i.at()); return { ...i, t: val(i.t), m: val(i.m), a, s: a[0] < W / 2 ? "L" : "R" }; }).filter((i) => i.a[2] < 1);
  for (const side of ["L", "R"]) { const g = it.filter((i) => i.s === side).sort((a, b) => a.a[1] - b.a[1]); g.forEach((i, k) => { i.x = side === "L" ? Math.min(...g.map((j) => j.a[0])) - 60 : Math.max(...g.map((j) => j.a[0])) + 60; i.y = i.a[1]; if (k && i.y - g[k - 1].y < 46) i.y = g[k - 1].y + 46; }); }
  const tags = el.querySelector(".tags"); tags.innerHTML = it.map((i) => `<div class="tag ${i.s}" style="--c:${i.c || "#5d6670"};left:${i.x}px;top:${i.y}px">${i.t}${i.m ? "<small>" + i.m + "</small>" : ""}</div>`).join("");
  [...tags.children].forEach((t, k) => { const i = it[k], w = t.offsetWidth; if (i.s === "L" && i.x - w < 8) i.x = w + 8; if (i.s === "R" && i.x + w > W - 8) i.x = W - 8 - w; t.style.left = i.x + "px"; });
  el.querySelector("svg").innerHTML = it.map((i) => `<line x1="${i.a[0]}" y1="${i.a[1]}" x2="${i.x}" y2="${i.y}" stroke="${i.c || "#5d6670"}" stroke-width="2"/><circle cx="${i.a[0]}" cy="${i.a[1]}" r="4" fill="none" stroke="${i.c || "#5d6670"}" stroke-width="2"/>`).join("");
}
/*camera-produit*/ /* produit utilisé : la caméra montre d'abord son étiquette (nom lisible), puis le geste en entier (flacon + récipient) */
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
const camPour = (N, k = 1) => ({ p: [N.x - 0.01, N.y + 0.12 - 0.07 * (k - 1), N.z + 0.44 * k], t: [N.x - 0.045, N.y - 0.03 - 0.07 * (k - 1), N.z] }); // N : point d'arrivée du liquide (bouche du récipient)
function showProduct(obj, after, trigger, side, up, wait = 0.9) { CAMS["@lbl"] = camLabel(obj, side, up); look("@lbl"); if (wait > 0) ST.q.push({ obj: new THREE.Object3D(), to: [0, 0, 0], dur: wait, up: 0 }); ST.camNext = after ? { obj: trigger || obj, cam: after } : null; }
function lookAt(key, cam) { CAMS[key] = cam; look(key); }
/* ------------------------------------------------------------ étapes libres (demande de l'enseignant, nov. 2026)
   L'élève peut passer une étape ou changer l'ordre. Le guide d'origine (suggestAll) est parcouru dans l'ordre conseillé :
   la première étape qui n'est pas passée est proposée, les étapes passées sont franchies. « Passer l'étape » retire du
   guide tout ce geste (ex. papier pH : la goutte et la lecture, pour tous les béchers) ; « Rétablir » le fait revenir.
   Quand l'élève agit sur l'objet d'une étape plus loin (ex. le pH-mètre avant le papier pH), le guide le suit : il propose
   les étapes de cet objet tant qu'il en reste, puis revient à l'ordre conseillé sans déplacer la caméra. La dernière étape
   (bilan, Évaluer) ne se passe pas. */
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
function cadrages() { const m = X.lcdC || X.lcdPH; if (m) CAMS.scr = frameScreen(m); }
function focusTool(name) {
  /*resultat*/ if (ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && !ST.demo) { STEP.quiet = performance.now() + 4000; look(RESVIEW[name]); return; } // expérience finie : résultat légendé
  if (typeof resolveName === "function") name = resolveName(name);
  if (!name || ST.demo || !TOOLS[name]) return;
  STEP.quiet = performance.now() + 1500; const s = allSteps().slice(0, -1).find((g) => g.on === name && g.cam && CAMS[g.cam]); if (s) { look(s.cam); return; }
  CAMS.__obj = frameOf(TOOLS[name].obj); look("__obj");
}

const isBusy = () => ST.busy || ST.q.length > 0 || !!(ST.mv && ST.mv.on) || Math.abs(ST.x2T - ST.x2) > 1e-6 || Math.abs(ST.alT - ST.al) > 1e-4 || Math.abs(ST.x1T - ST.x1) > 1e-6;
const busyToast = () => { toast("Attends la fin du geste."); return true; };
function suggestAll() {
  const A = !ST.dRead;
  if (!ST.thRead) __step({ on: "thermo", k: "Température", t: "Relève la température de l'air du labo : la célérité du son en dépend.", why: "temp", cam: "thermo" });
  if (!ST.gen) __step({ on: "gen", k: "Générateur", t: "Allume le générateur en mode continu : l'émetteur E émet des ultrasons. Note la fréquence N affichée.", why: "gen", cam: "gen" });
  if (A && ST.mode !== "cont") __step({ on: "gen", k: "Mode continu", t: "Pour la méthode des coïncidences, repasse le générateur en mode continu (sinusoïde).", why: "gen", cam: "gen" });
  if (A && !ST.sensTried.size) __step({ on: "osc", k: "Sensibilité", t: "Règle la sensibilité horizontale de l'oscilloscope pour voir quelques périodes de chaque sinusoïde (T ≈ 25 µs).", why: "sens", cam: "scr", v: sensTxt(ST.sens) });
  if (A && Math.abs(ST.al) > 0.05) __step({ on: "r2", k: "Orientation", t: "La courbe de la voie 2 est faible : oriente R₂ face à l'émetteur, sur le même axe que R₁.", why: "align", cam: "bench" });
  if (A && ST.x0 == null) __step({ on: "r2", k: "Départ", t: "Déplace R₂ par petits pas (± 0,5 mm) jusqu'à ce que les deux courbes soient en phase, puis mets le compteur à zéro.", why: "phase0", cam: "scr" });
  if (A && ST.x0 != null) {
    if (ST.cnt < 10) __step({ on: "r2", k: "Coïncidences", t: "Éloigne R₂ lentement (R₁ ne bouge pas). Chaque fois que les courbes reviennent en phase, compte +1. Va jusqu'à 10 coïncidences.", why: "count", cam: "scr", v: "compteur : " + ST.cnt });
    __step({ on: "ruler", k: "Distance d", t: "Courbes en phase pour la dernière fois comptée : relève la position de R₂ sur la règle (d = position − départ).", why: "readD", cam: "rail", v: "k = " + ST.cnt });
  }
  if (ST.dRead && ST.ansL == null) __step({ on: "ruler", k: "Longueur d'onde", t: "Dans le tableau (A), calcule λ = d / k en mm (2 chiffres après la virgule, puis Entrée).", why: "lambda", cam: "bench" });
  if (ST.ansL != null && ST.ansV == null) __step({ on: "gen", k: "Célérité (A)", t: "Dans le tableau (A), calcule v = λ · N en m/s (λ en mm et N en kHz donnent des m/s).", why: "celerite", cam: "bench" });
  if (!ST.tau) {
    if (ST.mode !== "burst") __step({ on: "gen", k: "Salves", t: "Méthode B : passe le générateur en mode salves.", why: "burst", cam: "gen" });
    __step({ on: "osc", k: "Retard τ", t: "Choisis une sensibilité où l'on voit le début des deux salves, puis mesure le retard τ avec les curseurs.", why: "tauSens", cam: "scr", v: sensTxt(ST.sens) });
  }
  if (ST.tau && ST.ansB == null) __step({ on: "osc", k: "Célérité (B)", t: "Dans le tableau (B), calcule v = d / τ en m/s (attention : mm/µs = 10³ m/s).", why: "tau", cam: "bench" });
  { __step({ on: "osc", k: "Bilan", t: "Clique sur Évaluer : compare les deux valeurs de v à la célérité attendue à la température du labo.", why: "bilan", cam: "wide" }); }
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !(ST.dRead || ST.tau);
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
const homeOf = (n) => { const t = TOOLS[n]; return { to: [t.home.x, t.home.y, t.home.z], rot: [t.homeRot.x, t.homeRot.y, t.homeRot.z] }; };
function gpos(obj, local = [0, 0, 0]) { const v = obj.localToWorld(V3(local)); return L.g.worldToLocal(v); }

/* ------------------------------------------------------------ actions */
const XMIN = 0.15, XMAX = 0.64;
function doThermo() { look("thermo"); ST.thRead = true; log("info", "Thermomètre : θ = " + fmt(ST.th, 1) + " °C (air du labo).", "temp"); toast("θ = " + fmt(ST.th, 1) + " °C", ""); renderTable(); }
function doGen(mode) {
  look("gen");
  if (mode === "off") { ST.gen = false; X.genLcd.set("----", ""); log("info", "Générateur éteint : plus d'ultrasons.", "gen"); return; }
  const was = ST.gen; ST.gen = true; ST.mode = mode; X.genLcd.set(fmt(ST.N, 1), "kHz");
  log("good", (was ? "Générateur passé en mode " : "Générateur allumé en mode ") + (mode === "cont" ? "continu" : "salves") + " : N = " + fmt(ST.N, 1) + " kHz.", mode === "cont" ? "gen" : "burst");
  if (mode === "burst" && ST.tau) { ST.tau.show = false; }
  renderTable(); setTimeout(() => { if (!ST.demo || camFocus === "gen") look("scr"); }, 900);
}
function setSens(s) {
  ST.sens = s; ST.sensTried.add(s); X.tdKnob.rotation.z = -SENS.indexOf(s) * 0.5; look("scr");
  log(s >= 100 && ST.mode === "cont" ? "warn" : "info", "Sensibilité horizontale : " + sensTxt(s) + " (10 divisions = " + (s * 10 >= 1000 ? fmt(s / 100, 0) + " ms" : fmt(s * 10, 0) + " µs") + ").", s >= 100 && ST.mode === "cont" ? "sensBad" : "sens");
}
function doAlign() { if (Math.abs(ST.al) < 0.02) return toast("R₂ est déjà face à l'émetteur."); look("bench"); ST.alT = 0; setTimeout(() => log("good", "R₂ orienté face à l'émetteur : la courbe de la voie 2 grandit.", "align"), 50); }
function startMove(dir) {
  if (ST.mv) { ST.mv.on = true; ST.mv.dir = dir; return; }
  if (ST.busy || ST.q.length) return busyToast();
  ST.mv = { dir, on: true, x: ST.x2 }; if (camFocus !== "scr" && camFocus !== "count") look("scr"); L.ctl.enabled = false;
}
function stopMove() { const m = ST.mv; if (!m) return; ST.mv = null; L.ctl.enabled = true; if (ST.x0 != null && !ST.dRead) once("cntH", "info", "Chaque fois que les courbes reviennent en phase, compte +1 (menu de R₂ ou compteur).", "count"); }
function stepR2(dmm) { if (ST.mv) return; ST.x2T = clamp(ST.x2T + dmm / 1000, XMIN, XMAX); if (camFocus !== "scr" && camFocus !== "count") look("scr"); }
function moveR1(dcm) {
  if (isBusy()) return busyToast(); ST.x1T = clamp((ST.x1T == null ? ST.x1 : ST.x1T) + dcm / 100, 0.12, 0.3); ST.r1Ever++;
  if (ST.x0 != null && !ST.dRead) ST.r1Moved++;
  look("bench"); log("warn", "R₁ déplacé de " + (dcm > 0 ? "+" : "") + fmt(dcm, 0) + " cm (R₁ à " + fmt(ST.x1T * 100, 0) + " cm de l'émetteur).", "moveR1");
}
function noSignal() { if (!ST.gen) { toast("Le générateur est éteint : pas de signal sur l'oscilloscope.", "bad"); return true; } return false; }
function doZero() {
  if (noSignal()) return; if (ST.mode !== "cont") return toast("Coïncidences : passe le générateur en mode continu.", "bad");
  if (isBusy()) return busyToast();
  Object.assign(ST, { cnt: 0, x0: mmR(ST.x2), x0t: ST.x2, ph0: phErr(), s0: ST.sens, al0: alF(), counts: [], dRead: null, ansL: null, ansV: null, r1Moved: 0 });
  X.cntLcd.set("0", ""); log("info", "Compteur à zéro. Départ : index de R₂ à " + ST.x0 + " mm sur la règle.", "phase0"); toast("Départ : R₂ à " + ST.x0 + " mm · compteur 0", ""); renderTable();
}
function doCount() {
  if (noSignal()) return; if (ST.mode !== "cont") return toast("En mode salves, les courbes ne sont pas des sinusoïdes continues : passe en mode continu.", "bad");
  if (ST.x0 == null) return toast("Mets d'abord le compteur à zéro au départ (courbes en phase).", "bad");
  if (isBusy()) return busyToast();
  ST.cnt++; ST.counts.push({ pe: phErr(), sens: ST.sens, al: alF(), x2: ST.x2 }); X.cntLcd.set(String(ST.cnt), "");
  log("info", "Coïncidence nº " + ST.cnt + " comptée.", "count"); if (ST.dRead) { ST.dRead = null; ST.ansL = ST.ansV = null; renderTable(); }
}
function doRead() {
  if (ST.x0 == null || !ST.cnt) return toast("Il faut un départ (compteur à zéro) et au moins une coïncidence comptée.", "bad");
  if (isBusy()) return busyToast();
  const x = mmR(ST.x2), kTrue = Math.round(((ST.x2 - ST.x0t) * 1000) / lam());
  ST.dRead = { k: ST.cnt, d: x - ST.x0, x, pe: phErr(), kTrue, off: ST.counts.filter((c) => Math.abs(c.pe) > PH_OK).length, sensBad: ST.counts.some((c) => c.sens >= 100) || ST.s0 >= 100, mis: ST.counts.some((c) => c.al < 0.6) || ST.al0 < 0.6, r1: ST.r1Moved, ph0: ST.ph0 };
  ST.ansL = ST.ansV = null; look("rail"); showTable();
  log("good", "Index de R₂ à " + x + " mm : d = " + x + " − " + ST.x0 + " = " + ST.dRead.d + " mm pour k = " + ST.cnt + " coïncidences (noté dans le tableau).", ST.cnt < 5 ? "oneLambda" : "readD");
  if (ST.cnt < 5) once("oneL", "warn", "d mesuré pour " + ST.cnt + " longueur(s) d'onde seulement.", "oneLambda");
  renderTable();
}
function doTau() {
  if (noSignal()) return; if (ST.mode !== "burst") return toast("Le retard se mesure en mode salves (générateur).", "bad");
  if (isBusy()) return busyToast();
  const t = tauTrue(), S = ST.sens; look("scr");
  if (t + S > 10 * S) { ST.tauFail++; log("warn", "Curseurs : le début de la salve de R₂ n'est pas sur l'écran avec " + sensTxt(S) + ".", "tauSens"); return toast("Le début de la salve de R₂ est hors de l'écran : change la sensibilité horizontale.", "bad"); }
  if (amp(ST.x2, alF()) < 0.15) return toast("Signal de R₂ trop faible : oriente R₂ vers l'émetteur.", "bad");
  const res = Math.max(1, S / 10), tm = Math.max(res, Math.round((t + (Math.random() - 0.5) * 0.8 * res) / res) * res);
  ST.tau = { d: mmR(ST.x2) - mmR(ST.x1), tau: Math.round(tm), S, al: alF(), show: true, x1: ST.x1, x2: ST.x2 }; ST.ansB = null;
  log(S >= 500 ? "warn" : "good", "Curseurs sur les fronts des deux salves : τ = Δt = " + ST.tau.tau + " µs (" + sensTxt(S) + ") ; d = R₁R₂ = " + ST.tau.d + " mm (règle).", S >= 500 ? "tauSens" : "tau");
  showTable(); renderTable(); X.scr.key = "";
}

/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o));
  if (name === "gen") {
    if (!ST.gen) { I("▶", "Allumer en mode continu (sinusoïde)", () => doGen("cont")); I("▦", "Allumer en mode salves", () => doGen("burst")); }
    else { if (ST.mode === "cont") I("▦", "Passer en mode salves", () => doGen("burst")); else I("〜", "Passer en mode continu", () => doGen("cont")); I("⏻", "Éteindre le générateur", () => doGen("off"), { d: true }); }
  }
  if (name === "osc") {
    SENS.forEach((s) => { if (s !== ST.sens) I("⏱", "Sensibilité horizontale " + sensTxt(s), () => setSens(s)); });
    if (ST.gen && ST.mode === "burst") I("📏", "Mesurer le retard τ (curseurs)", doTau);
    I("👁", "Regarder l'écran", () => look("scr"), { s: sensTxt(ST.sens) }); I("📋", "Tableau des mesures", () => { showTable(); $("#exao").hidden = false; });
  }
  if (name === "r2") {
    I("⏩", "Éloigner R₂ de l'émetteur", () => stepR2(2), { hold: true, keep: true, start: () => startMove(1), stop: stopMove, on: () => !!(ST.mv && ST.mv.on), s: "maintenir" });
    I("⏪", "Rapprocher R₂", () => stepR2(-2), { hold: true, keep: true, start: () => startMove(-1), stop: stopMove, on: () => !!(ST.mv && ST.mv.on), s: "maintenir" });
    I("›", "Pousser R₂ de 0,5 mm", () => stepR2(0.5), { keep: true }); I("‹", "Reculer R₂ de 0,5 mm", () => stepR2(-0.5), { keep: true });
    if (Math.abs(ST.al) > 0.05 || Math.abs(ST.alT - ST.al) > 0.01) I("↻", "Orienter R₂ face à l'émetteur", doAlign);
    I("✓", "Courbes en phase : compter +1", doCount, { keep: true, s: "compteur " + ST.cnt });
    I("0", "Mettre le compteur à zéro (départ)", doZero, { keep: true });
    if (ST.x0 != null && ST.cnt) I("📏", "Relever la distance d sur la règle", doRead);
  }
  if (name === "r1") { I("👁", "Regarder R₁ (récepteur fixe, voie 1)", () => look("bench")); I("⇠", "Rapprocher R₁ de 1 cm", () => moveR1(-1), { d: true }); I("⇢", "Éloigner R₁ de 1 cm", () => moveR1(1), { d: true }); }
  if (name === "E") I("👁", "Regarder l'émetteur et les récepteurs", () => look("emit"));
  if (name === "ruler") { if (ST.x0 != null && ST.cnt) I("📏", "Relever la distance d (position de R₂)", doRead); I("👁", "Lire la position de R₂", () => { look("rail"); toast("Index de R₂ : " + mmR(ST.x2) + " mm · R₁ à " + mmR(ST.x1) + " mm", ""); }); }
  if (name === "thermo") I("🌡", "Lire la température de l'air", doThermo);
  if (name === "cnt") { I("✓", "Courbes en phase : compter +1", doCount, { keep: true, s: "compteur " + ST.cnt }); I("0", "Remettre à zéro (départ)", doZero, { keep: true }); }
  return items;
}
const NAMES = { gen: "Générateur ultrasons", osc: "Oscilloscope bicourbe", r1: "Récepteur R₁ (fixe)", r2: "Récepteur R₂ (mobile)", E: "Émetteur E", ruler: "Règle graduée", thermo: "Thermomètre", cnt: "Compteur" };
const INFO = {
  gen: "<b>Générateur</b> : fait vibrer l'émetteur à N ≈ 40 kHz (affichée en kHz) ; mode continu ou salves.",
  osc: "<b>Oscilloscope bicourbe</b> : voie 1 = R₁ (jaune), voie 2 = R₂ (bleu). Sensibilité horizontale en µs/div ; curseurs pour mesurer un retard.",
  r1: "<b>Récepteur R₁</b> : fixe, il sert de référence (voie 1). Ne pas le déplacer pendant la mesure.",
  r2: "<b>Récepteur R₂</b> : mobile sur la règle (voie 2). On l'éloigne et on compte les retours en phase.",
  E: "<b>Émetteur E</b> : transducteur piézoélectrique, onde ultrasonore longitudinale dans l'air.",
  ruler: "<b>Règle graduée</b> en mm, zéro sous la face de l'émetteur ; l'index rouge donne la position de R₂.",
  thermo: "<b>Thermomètre</b> : température de l'air ; la célérité du son en dépend.",
  cnt: "<b>Compteur</b> de coïncidences : +1 à chaque retour en phase ; zéro au départ.",
};
const HELP_KEY = { gen: 0, E: 1, r1: 2, r2: 2, osc: 3, ruler: 4, cnt: 5, thermo: 6 };
const resolveName = (n) => n;
function showTip(name, x, y) {
  let t = $("#tip"); if (!t) { t = document.createElement("div"); t.id = "tip"; t.className = "tip"; document.body.append(t); }
  if (!name || !INFO[name] || !$("#menu").hidden || $("#overlay").hidden === false) { t.hidden = true; return; }
  if (t.dataset.n !== name) { t.dataset.n = name; t.innerHTML = INFO[name]; }
  t.hidden = false; const r = t.getBoundingClientRect(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  t.style.left = lim(x + 16, 8, window.innerWidth - r.width - 8) + "px"; t.style.top = lim(y + 18, 8, window.innerHeight - r.height - 8) + "px";
}
function closeMenu() { $("#menu").hidden = true; }
// menu de R₂ et du compteur : il reste ouvert (on déplace, on regarde l'écran, on compte), en bas à gauche pour ne pas cacher l'écran
function openMenu(name, x, y) {
  name = resolveName(name); const items = menuFor(name); if (!items.length) return;
  if (items.length === 1 && !items[0].hold) { closeMenu(); stepFollow(name); items[0].run(); return; }
  const m = $("#menu"), refresh = () => { if (!m.hidden && m.dataset.n === name) openMenu(name, x, y); };
  m.dataset.n = name; m.innerHTML = `<div class="mh"><span>${NAMES[name] || name}</span><button type="button" class="mq">? aide</button></div>${INFO[name] ? `<div class="minfo">${INFO[name]}</div>` : ""}`;
  m.querySelector(".mq").onclick = () => { closeMenu(); openPanel(); const d = $("#toolHelp").children[HELP_KEY[name]]; if (d) { d.open = true; d.scrollIntoView({ block: "center" }); } };
  for (const it of items) {
    const b = document.createElement("button"); b.type = "button"; b.className = "mi" + (it.hold ? " hold" : "") + (it.d ? " danger" : ""); b.innerHTML = `<span class="ic">${it.ic}</span><span>${it.t}</span>${it.s ? "<small>" + it.s + "</small>" : ""}`;
    if (it.hold) { b.addEventListener("pointerdown", (e) => { e.preventDefault(); stepFollow(name); it.start(); }); const stop = () => { if (it.on()) { it.stop(); if (!it.keep) closeMenu(); } }; b.addEventListener("pointerup", stop); b.addEventListener("pointerleave", stop); b.addEventListener("pointercancel", stop); }
    else b.onclick = () => { if (!it.keep) closeMenu(); stepFollow(name); it.run(); if (it.keep) setTimeout(refresh, 0); };
    m.append(b);
  }
  m.hidden = false; const r = m.getBoundingClientRect(), dock = name === "r2" || name === "cnt";
  m.style.left = (dock ? 14 : clamp(x + 12, 8, window.innerWidth - r.width - 8)) + "px"; m.style.top = (dock ? Math.max(8, window.innerHeight - r.height - 14) : clamp(y - 20, 8, window.innerHeight - r.height - 8)) + "px";
}
function onClick(name, x, y) { /*resultat-clic*/ if (name && ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && camFocus !== RESVIEW[name]) { focusTool(name); return; } /* expérience finie : 1er clic = résultat légendé, 2e clic = menu */ if (!name) return; focusTool(name); openMenu(name, x || window.innerWidth / 2, y || window.innerHeight / 2); }

/* ------------------------------------------------------------ écran de l'oscilloscope : dessiné depuis l'état
   Voie 1 (R₁, jaune) centrée à + 2 div, voie 2 (R₂, bleu) à − 2 div. Mode continu : déclenchement sur la voie 1, la voie 2
   est décalée de 2π·(x₂ − x₁)/λ. Mode salves : salves de 8 périodes toutes les 2 ms, déclenchement sur le front de la salve
   reçue par R₁ (1 div après le bord gauche) ; celle de R₂ arrive τ = (x₂ − x₁)/v plus tard. Chaque colonne de pixels prend le
   minimum et le maximum du signal sur sa durée : à 1 ms/div les sinusoïdes deviennent une bande (illisible), comme au vrai. */
function envB(t, T) { const tt = ((t % 2000) + 2000) % 2000, Tb = 8 * T; return tt < Tb ? 1 - Math.exp(-tt / (1.6 * T)) : Math.exp(-(tt - Tb) / (1.4 * T)); }
function sig(ch, t) { // t en µs depuis le déclenchement ; valeur en divisions
  if (!ST.gen) return 0;
  const T = 1000 / ST.N, a = ch === 1 ? amp(ST.x1) : amp(ST.x2, alF()), d = ch === 1 ? 0 : tauTrue();
  if (ST.mode === "cont") return a * Math.sin((2 * Math.PI * (t - d)) / T);
  const tb = t - d; return a * envB(tb, T) * Math.sin((2 * Math.PI * tb) / T);
}
const NZ = (() => { const r = rng(17), a = new Float32Array(SW * 2); for (let i = 0; i < a.length; i++) a[i] = r() - 0.5; return a; })();
function drawScreen() {
  const S = X.scr; if (!S) return; const tc = ST.tau && ST.tau.show && ST.mode === "burst" && ST.tau.S === ST.sens && Math.abs(ST.tau.x2 - ST.x2) < 1e-4 && Math.abs(ST.tau.x1 - ST.x1) < 1e-4;
  const key = [ST.gen, ST.mode, ST.sens, (ST.x2 * 1e5).toFixed(0), (ST.x1 * 1e5).toFixed(0), ST.al.toFixed(3), tc, ST.N].join("|"); if (key === S.key) return; S.key = key;
  const c = S.ctx; c.fillStyle = "#0b1712"; c.fillRect(0, 0, SW, SH);
  c.strokeStyle = "rgba(200,230,215,.2)"; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= 10; i++) { c.moveTo(i * DIV + 0.5, 0); c.lineTo(i * DIV + 0.5, SH); } for (let j = 0; j <= 8; j++) { c.moveTo(0, j * DIV + 0.5); c.lineTo(SW, j * DIV + 0.5); } c.stroke();
  c.strokeStyle = "rgba(200,230,215,.45)"; c.beginPath(); for (let i = 0; i <= 50; i++) { c.moveTo(i * DIV / 5 + 0.5, SH / 2 - 5); c.lineTo(i * DIV / 5 + 0.5, SH / 2 + 5); } for (let j = 0; j <= 40; j++) { c.moveTo(SW / 2 - 5, j * DIV / 5 + 0.5); c.lineTo(SW / 2 + 5, j * DIV / 5 + 0.5); } c.stroke();
  const t0 = ST.mode === "burst" ? -ST.sens : 0; // salves : le déclenchement est à 1 division du bord gauche
  for (const [ch, col, y0] of [[1, "#ffd84a", SH / 2 - 2 * DIV], [2, "#5fd8ff", SH / 2 + 2 * DIV]]) {
    c.strokeStyle = col; c.lineWidth = 2.6; c.lineJoin = "round"; c.beginPath();
    for (let px = 0; px < SW; px++) {
      let mn = 1e9, mx = -1e9; for (let k = 0; k < 10; k++) { const t = t0 + ((px + k / 10) / DIV) * ST.sens, v = sig(ch, t); if (v < mn) mn = v; if (v > mx) mx = v; }
      const nz = NZ[px + (ch - 1) * SW] * 0.05; const ya = y0 - (mx + nz) * DIV, yb = y0 - (mn + nz) * DIV;
      if (!px) c.moveTo(px, ya); c.lineTo(px, ya); c.lineTo(px, yb);
    }
    c.stroke(); c.fillStyle = col; c.font = "bold 20px Arial"; c.fillText(ch + "▸", 4, y0 + 7);
  }
  if (ST.mode === "burst" && ST.gen) { c.fillStyle = "#ffd84a"; c.beginPath(); c.moveTo(DIV - 7, 0); c.lineTo(DIV + 7, 0); c.lineTo(DIV, 11); c.fill(); }
  if (tc) { const xa = DIV, xb = DIV + (ST.tau.tau / ST.sens) * DIV; c.strokeStyle = "#ff8a6a"; c.lineWidth = 2; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(xa, 0); c.lineTo(xa, SH); c.moveTo(xb, 0); c.lineTo(xb, SH); c.stroke(); c.setLineDash([]);
    c.fillStyle = "rgba(10,20,16,.85)"; c.fillRect(SW - 236, 8, 228, 36); c.fillStyle = "#ff9a7a"; c.font = "bold 22px Arial"; c.fillText("Δt = " + ST.tau.tau + " µs", SW - 226, 34); }
  c.fillStyle = "rgba(10,20,16,.85)"; c.fillRect(0, SH - 34, SW, 34); c.font = "bold 19px Arial";
  c.fillStyle = "#ffd84a"; c.fillText("CH1 R₁ 0,5 V", 8, SH - 11); c.fillStyle = "#5fd8ff"; c.fillText("CH2 R₂ 0,5 V", 150, SH - 11);
  c.fillStyle = "#e8f0ec"; c.fillText("H : " + sensTxt(ST.sens), 300, SH - 11); c.fillText(!ST.gen ? "pas de signal" : ST.mode === "cont" ? "continu" : "salves", 500, SH - 11);
  S.tex.needsUpdate = true;
}

/* ------------------------------------------------------------ rendu, caméra, souris */
const L = {};
/* ------------------------------------------------------------ rendu à la demande (performance)
   L'image n'est redessinée que si quelque chose a changé à l'écran : caméra, taille de la fenêtre, position ou visibilité
   d'un objet, couleur, opacité ou texture d'un matériau (afficheurs, liquides, indicateurs), géométrie modifiée (filets).
   L'ombre portée n'est recalculée que si un objet qui projette une ombre a bougé ou changé de visibilité.
   Paillasse immobile : le processeur graphique ne travaille plus ; une image de sécurité part toutes les 1,5 s.
   Pour une capture en test, appeler R.render(scene, cam) directement reste possible. */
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
  const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; el.append(R.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xd9dee4); const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(envScene(), 0.04).texture; pm.dispose();
  const cam = new THREE.PerspectiveCamera(40, 1.6, 0.02, 40); cam.position.set(0.0, BENCH + 0.9, 1.7);
  const ctl = new THREE.OrbitControls(cam, R.domElement); Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, minDistance: 0.2, maxDistance: 2.8, maxPolarAngle: Math.PI * 0.48, enablePan: true, screenSpacePanning: true, panSpeed: 0.5, rotateSpeed: 0.6 }); ctl.target.set(0, BENCH + 0.15, -0.15);
  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x6f6b66, 0.55));
  const sun = new THREE.DirectionalLight(0xfff3e4, 1.25); sun.position.set(1.8, 4.4, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.2, bottom: -1.2, near: 1, far: 9 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.012; sun.shadow.radius = 4; sun.target.position.set(0, BENCH, -0.2); scene.add(sun, sun.target);
  const back = new THREE.DirectionalLight(0xdbe7ff, 0.35); back.position.set(0, 2.6, -3); scene.add(back);
  initMats(); buildRoom(scene); const g = new THREE.Group(); g.position.set(0, BENCH, 0); scene.add(g); buildBench(g); linColors(scene); g.updateMatrixWorld(true);
  Object.assign(L, { R, scene, cam, ctl, el, g, tw: null, ray: new THREE.Raycaster(), ptr: new THREE.Vector2() });
  const fit = () => { R.setSize(window.innerWidth, window.innerHeight, false); cam.aspect = window.innerWidth / window.innerHeight; cam.updateProjectionMatrix(); }; window.addEventListener("resize", fit); fit();
  let down = null; const pick = (ev) => { L.ptr.set((ev.clientX / window.innerWidth) * 2 - 1, -(ev.clientY / window.innerHeight) * 2 + 1); L.ray.setFromCamera(L.ptr, cam); for (const h of L.ray.intersectObjects(g.children, true)) { let o = h.object, vis = true; while (o) { if (o.visible === false) { vis = false; break; } o = o.parent; } if (!vis) continue; if (h.object.userData.tool) return h.object.userData.tool; } return null; };
  R.domElement.addEventListener("pointerdown", (ev) => { closeMenu(); showTip(null); down = { x: ev.clientX, y: ev.clientY, t: performance.now() }; });
  R.domElement.addEventListener("pointermove", (ev) => { if (down) return; const n = resolveName(pick(ev)); el.classList.toggle("hot", !!n); showTip(n, ev.clientX, ev.clientY); });
  R.domElement.addEventListener("pointerleave", () => showTip(null));
  const up = (ev) => { if (!down) return; const short = Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 8 && performance.now() - down.t < 400; if (short) onClick(pick(ev), ev.clientX, ev.clientY); down = null; };
  R.domElement.addEventListener("pointerup", up); R.domElement.addEventListener("pointercancel", () => { down = null; });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeMenu(); $("#exao").hidden = true; } });
  R.domElement.addEventListener("dblclick", () => { if (ST.cur && ST.cur.cam) focusCam(CAMS[ST.cur.cam]); });
  let pend = false; const raf = (f) => { if (pend) return; pend = true; requestAnimationFrame((t) => { pend = false; f(t); }); };
  let prev = performance.now(); const loop = (now) => { raf(loop); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; tick(dt * demoMul()); ctl.update(); if (aRedessiner(R, scene, cam)) R.render(scene, cam); placeLabels(now); }; raf(loop); setInterval(() => { if (performance.now() - prev > 250) loop(performance.now()); }, 120);
}
function focusCam(c) { if (!c) return; const p1 = new THREE.Vector3(c.p[0], BENCH + c.p[1], c.p[2]), q1 = new THREE.Vector3(c.t[0], BENCH + c.t[1], c.t[2]); if (L.cam.position.distanceTo(p1) < 0.03 && L.ctl.target.distanceTo(q1) < 0.03) return; L.tw = { t0: performance.now(), p0: L.cam.position.clone(), p1, q0: L.ctl.target.clone(), q1 }; }

function tick(dt) {
  dt = Math.max(0, dt || 0); // l'image de secours peut arriver avant l'image normale : jamais de pas négatif
  /*maj-positions*/ L.g.updateMatrixWorld(); // positions à jour, même sans nouvelle image
  /*legende-tick*/ try { legendTick(); } catch (e) { console.error(e); }
  /*liquide-vif*/ if (window.__LIQS) { for (const m of window.__LIQS) m.emissive.copy(m.color).multiplyScalar(0.45); if (!window.__liqRO) { window.__liqRO = 1; L.scene.traverse((o) => { if (o.material && window.__LIQS.includes(o.material) && o.renderOrder < 3.5) o.renderOrder = 3.5; }); } }
  if ($("#overlay").hidden === false) return;
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt);
  /*camera-suivi*/ if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q[0] && ST.q[0].obj && !L.tw && !CAM_FIX.has(camFocus)) { const wp = new THREE.Vector3(); ST.q[0].obj.getWorldPosition(wp); wp.y -= 0.03; const d = wp.sub(L.ctl.target).multiplyScalar(Math.min(1, dt * 3)); L.ctl.target.add(d); L.cam.position.add(d); } if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); }
  // R₂ glisse sur la règle (bouton maintenu : 6 mm/s ; pas de 0,5 mm), R₁ et l'orientation de R₂ suivent leur consigne
  const f = window.__fast ? 50 : 1;
  if (ST.mv && ST.mv.on) { const n = clamp(ST.x2T + ST.mv.dir * 0.006 * dt * f, XMIN, XMAX); if (n !== ST.x2T && (n >= XMAX || n <= XMIN)) { ST.mv.on = false; toast(ST.mv.dir > 0 ? "R₂ est au bout de la règle." : "R₂ touche presque R₁ : on ne peut pas aller plus près."); } ST.x2T = n; }
  ST.x2 += clamp(ST.x2T - ST.x2, -0.02 * dt * f, 0.02 * dt * f); if (Math.abs(ST.x2T - ST.x2) < 2e-6) ST.x2 = ST.x2T;
  ST.x1 += clamp(ST.x1T - ST.x1, -0.03 * dt * f, 0.03 * dt * f); if (Math.abs(ST.x1T - ST.x1) < 2e-6) ST.x1 = ST.x1T;
  ST.al += clamp(ST.alT - ST.al, -0.6 * dt * f, 0.6 * dt * f); if (Math.abs(ST.alT - ST.al) < 2e-4) ST.al = ST.alT;
  placeR();
  { const on = ST.gen ? (ST.mode === "cont" ? 0x2fd36a : 0x3a7bff) : 0x000000; if (X.genLed.userData.on !== on) { X.genLed.userData.on = on; X.genLed.material.emissive.setHex(on); X.genLed.material.color.setHex(on ? on : 0x3a1010); } }
  drawScreen();
  updGuide();
}
function placeLabels(now) {
  const box = $("#labels"), g = ST.cur, overlayUp = $("#overlay").hidden === false, showMain = g && ST.guide && !ST.demo && !overlayUp;
  const proj = (v) => { v.project(L.cam); return v.z > 1 ? null : [((v.x + 1) / 2) * window.innerWidth, ((1 - v.y) / 2) * window.innerHeight]; };
  if (!showMain) box.innerHTML = "";
  else {
    if (!box.firstChild) box.innerHTML = '<div class="ring"></div><div class="chip"><span class="k"></span> <span class="v"></span></div>';
    const [ring, chip] = box.children, t = TOOLS[g.on], v = t ? t.anchor.clone() : null; if (t) t.obj.localToWorld(v); const p = v ? proj(v) : null;
    if (!p) ring.style.display = chip.style.display = "none";
    else { ring.style.display = chip.style.display = ""; ring.style.left = chip.style.left = p[0] + "px"; ring.style.top = chip.style.top = p[1] + "px"; chip.querySelector(".k").textContent = g.k; chip.querySelector(".v").textContent = g.v ? "· " + g.v : ""; }
  }
  // compteur de coïncidences toujours lisible pendant la méthode A (le compteur 3D sort du cadre quand on regarde l'écran)
  let cc = $("#cntChip"); if (!cc) { cc = document.createElement("div"); cc.id = "cntChip"; document.body.append(cc); }
  const sh = ST.x0 != null && !overlayUp && !ST.fini; cc.hidden = !sh; if (sh) { const t = "Compteur : " + ST.cnt + (ST.cnt > 1 ? " coïncidences" : " coïncidence") + " · départ " + ST.x0 + " mm"; if (cc.textContent !== t) cc.textContent = t; }
}
function openPanel() {
  const rows = [["Température de l'air", fmt(ST.th, 1) + " °C → v attendue ≈ " + fmt(ST.v, 0) + " m/s"], ["Générateur", ST.gen ? (ST.mode === "cont" ? "continu" : "salves") + " · N = " + fmt(ST.N, 1) + " kHz" : "éteint"], ["Sensibilité horizontale", sensTxt(ST.sens)],
    ["R₁ (fixe)", mmR(ST.x1) + " mm de l'émetteur"], ["R₂ (mobile)", mmR(ST.x2) + " mm" + (Math.abs(ST.al) > 0.05 ? " · tourné de " + fmt((ST.al * 180) / Math.PI, 0) + "°" : " · face à E")], ["Décalage voie 2 / voie 1", fmt(Math.abs(phErr()), 2) + " λ" + (inPhase() ? " (en phase)" : "")],
    ["Compteur · départ", ST.cnt + (ST.x0 != null ? " · " + ST.x0 + " mm" : " · pas de départ")], ["Distance d relevée", ST.dRead ? ST.dRead.d + " mm (k = " + ST.dRead.k + ")" : "—"], ["Retard τ", ST.tau ? ST.tau.tau + " µs (d = " + ST.tau.d + " mm)" : "—"], ["Essai nº", String(ST.attempts)]];
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}

/* ------------------------------------------------------------ tableau : mesures notées seules, calculs par l'élève (2 chiffres après la virgule) */
const r2 = (x) => Math.round(x * 100) / 100;
const numIn = (txt) => { const v = String(txt).replace(/\s/g, "").replace(",", "."); return /^[-+]?\d*\.?\d+$/.test(v) ? parseFloat(v) : NaN; };
const pow10 = (v, w) => { if (!(v > 0) || !(w > 0)) return 0; const e = Math.log10(v / w), k = Math.round(e); return k && Math.abs(e - k) < 0.012 ? k : 0; }; // écart d'un facteur 10ᵏ : unités non converties
function want(k) {
  if (k === "L") return ST.dRead ? [r2(ST.dRead.d / ST.dRead.k)] : null;
  if (k === "V") return ST.ansL != null ? [r2(ST.ansL * ST.N), r2((ST.dRead.d / ST.dRead.k) * ST.N)] : null;
  if (k === "B") return ST.tau ? [r2((ST.tau.d / ST.tau.tau) * 1000)] : null;
}
function checkAns(k, txt) {
  const w = want(k), v = numIn(txt), lab = { L: "λ", V: "v (méthode A)", B: "v (méthode B)" }[k];
  if (!w) { toast("Il manque une mesure.", "bad"); return false; }
  if (isNaN(v)) { toast("Écris un nombre, par exemple " + fmt(w[0], 2) + "…".slice(0, 0) + ".", "bad"); return false; }
  const hit = w.find((x) => Math.abs(v - x) <= 0.011);
  if (hit != null) {
    const val = r2(v); if (k === "L") ST.ansL = val; if (k === "V") ST.ansV = val; if (k === "B") ST.ansB = val;
    log("good", { L: "λ = d / k = " + ST.dRead.d + " ÷ " + ST.dRead.k + " = " + fmt(val, 2) + " mm.", V: "v = λ · N = " + fmt(ST.ansL, 2) + " mm × " + fmt(ST.N, 1) + " kHz = " + fmt(val, 2) + " m/s.", B: "v = d / τ = " + (ST.tau && ST.tau.d) + " mm ÷ " + (ST.tau && ST.tau.tau) + " µs = " + fmt(val, 2) + " m/s." }[k] + " Bravo !", { L: "lambda", V: "celerite", B: "tau" }[k]);
    toast("Bravo ! " + lab + " = " + fmt(val, 2) + (k === "L" ? " mm" : " m/s"), "good"); renderTable(); return true;
  }
  if (k === "B") { const T = 1000 / ST.N, vT = (ST.tau.d / T) * 1000; if (Math.abs(v / vT - 1) < 0.03 || pow10(v, vT)) { ST.confT++; log("warn", "v = d / T refusé : " + String(txt).trim() + ". La période T n'est pas le retard τ.", "confT"); toast("Tu as divisé par la période T (≈ " + fmt(T, 0) + " µs) : il faut le retard τ.", "bad"); return false; } }
  if (pow10(v, w[0])) { ST.unitErr++; log("warn", lab + " refusé : " + String(txt).trim() + " (écart d'un facteur 10" + ["⁻⁶", "⁻⁵", "⁻⁴", "⁻³", "⁻²", "⁻¹", "", "", "²", "³", "⁴", "⁵", "⁶"][clamp(pow10(v, w[0]), -6, 6) + 6] + " : unités non converties).", "units"); toast(k === "L" ? "Unités : λ s'écrit ici en mm (d est en mm)." : k === "V" ? "Unités : mm × kHz = m/s ; vérifie tes conversions." : "Unités : mm ÷ µs = 10³ m/s ; convertis.", "bad"); return false; }
  if (k === "L") ST.missL++; else if (k === "V") ST.missV++; else ST.missB++;
  log("warn", lab + " refusé : " + String(txt).trim() + ". Recalcule.", { L: "lambda", V: "celerite", B: "tau" }[k]); toast("Résultat faux, refusé : recalcule (2 chiffres après la virgule).", "bad"); return false;
}
function renderTable() {
  const box = $("#tbl"); if (!box || ST.N == null) return;
  const a = document.activeElement, keep = a && a.tagName === "INPUT" && box.contains(a) ? { k: a.dataset.k, v: a.value } : null;
  const au = (t, s) => `<td class="au">${t}${s ? "<small>" + s + "</small>" : ""}</td>`, na = '<td class="na">—</td>';
  const cell = (k, ans, ph, u) => (ans != null ? `<td class="ok">${fmt(ans, 2)} ${u}<small>✓ Bravo !</small></td>` : !want(k) ? na : `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-k="${k}" placeholder="${ph}"><button type="button" data-k="${k}" title="Valider">✓</button></td>`);
  const D = ST.dRead, B = ST.tau;
  box.innerHTML = `<table class="mt st"><tr><th colspan="2">A. Coïncidences · R₁ fixe, R₂ s'éloigne</th></tr>
  <tr><td>Fréquence N (générateur)</td>${ST.gen ? au(fmt(ST.N, 1) + " kHz") : na}</tr>
  <tr><td>Température θ de l'air</td>${ST.thRead ? au(fmt(ST.th, 1) + " °C") : na}</tr>
  <tr><td>Coïncidences comptées k</td>${D ? au(String(D.k)) : na}</tr>
  <tr><td>Distance d (règle)</td>${D ? au(D.d + " mm", D.x0s || "départ " + (D.x - D.d) + " → " + D.x + " mm") : na}</tr>
  <tr><td class="c">λ = d / k</td>${cell("L", ST.ansL, "en mm", "mm")}</tr>
  <tr><td class="c">v = λ · N</td>${cell("V", ST.ansV, "en m/s", "m/s")}</tr></table>
  <table class="mt st"><tr><th colspan="2">B. Salves · retard τ entre R₁ et R₂</th></tr>
  <tr><td>Distance d = R₁R₂ (règle)</td>${B ? au(B.d + " mm") : na}</tr>
  <tr><td>Retard τ (curseurs)</td>${B ? au(B.tau + " µs", sensTxt(B.S)) : na}</tr>
  <tr><td class="c">v = d / τ</td>${cell("B", ST.ansB, "en m/s", "m/s")}</tr></table>`;
  box.querySelectorAll("input").forEach((inp) => inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") submit(inp); }));
  box.querySelectorAll("td.in button").forEach((b) => (b.onclick = () => submit(b.previousElementSibling)));
  if (keep) { const inp = box.querySelector(`input[data-k="${keep.k}"]`); if (inp) { inp.value = keep.v; inp.focus(); } }
}
function submit(inp) { const k = inp.dataset.k; if (!inp.value.trim()) return; if (!checkAns(k, inp.value)) { inp.value = ""; const td = inp.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; inp.focus(); } }
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); if (camFocus === "scr") look("scr"); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); if (camFocus === "scr") look("scr"); }

/* ------------------------------------------------------------ bilan */
function evaluate() {
  if (!ST.dRead && !ST.tau) { toast("Fais d'abord une mesure (méthode A ou B).", "bad"); return; }
  /*fini*/ ST.fini = true; setTimeout(() => toast("Expérience finie : clique sur l'oscilloscope ou sur R₂ pour voir leur résultat légendé.", "good"), 1200);
  const pts = [], calc = [], D = ST.dRead, B = ST.tau, vr = ST.v, lt = lam();
  if (D) {
    if (Math.abs(D.ph0) > PH_OK) pts.push("Au départ (compteur à zéro), les courbes n'étaient pas en phase (décalage de " + fmt(Math.abs(D.ph0), 2) + " λ ≈ " + fmt(Math.abs(D.ph0) * lt, 1) + " mm) : d ne correspond pas à un nombre entier de longueurs d'onde.");
    if (D.off) pts.push(D.off + " coïncidence(s) comptée(s) alors que les courbes n'étaient pas en phase.");
    if (D.kTrue !== D.k) pts.push("Tu as compté k = " + D.k + " coïncidences, mais R₂ s'est éloigné de " + D.kTrue + " longueur(s) d'onde (d = " + D.d + " mm) : λ = d / k = " + fmt(D.d / D.k, 2) + " mm au lieu d'environ " + fmt(lt, 2) + " mm.");
    if (Math.abs(D.pe) > PH_OK) pts.push("La distance d a été relevée alors que les courbes n'étaient pas en phase (décalage de " + fmt(Math.abs(D.pe), 2) + " λ).");
    if (D.k < 5) pts.push("d mesuré pour " + D.k + " longueur(s) d'onde seulement : 1 mm d'erreur de lecture donne " + fmt(100 / Math.max(1, D.d), 0) + " % d'erreur sur λ. On mesure 5 ou 10 λ.");
    if (D.sensBad) pts.push("Coïncidences repérées avec une sensibilité horizontale de 100 µs/div ou plus : les sinusoïdes étaient trop serrées pour juger la phase.");
    if (D.mis) pts.push("R₂ n'était pas orienté face à l'émetteur pendant le comptage : courbe de la voie 2 très faible, phase difficile à juger.");
    if (D.r1) pts.push("R₁ a été déplacé pendant le comptage : la référence (voie 1) a changé, les coïncidences ne mesurent plus le seul déplacement de R₂.");
    const vA = ST.ansV != null ? ST.ansV : (D.d / D.k) * ST.N; if (Math.abs(vA / vr - 1) > 0.03) pts.push("Méthode A : v = " + fmt(vA, 0) + " m/s, loin de la célérité attendue à " + fmt(ST.th, 1) + " °C (≈ " + fmt(vr, 0) + " m/s).");
  } else calc.push("Méthode A (coïncidences) non faite.");
  if (ST.r1Ever && !(D && D.r1)) pts.push("R₁ a été déplacé (" + ST.r1Ever + " fois) : il doit rester fixe, c'est la référence.");
  if (ST.tauFail) pts.push(ST.tauFail + " essai(s) de mesure du retard avec une sensibilité qui ne montrait pas le début de la salve de R₂.");
  if (B) {
    if (B.S >= 500) pts.push("Retard τ mesuré avec " + sensTxt(B.S) + " : une division vaut " + fmt(B.S, 0) + " µs, la lecture de τ ≈ " + fmt(tauTrue(), 0) + " µs est très imprécise.");
    if (B.al < 0.6) pts.push("Retard mesuré avec R₂ mal orienté : signal faible.");
    const vB = B.tau > 0 ? (B.d / B.tau) * 1000 : 0; if (Math.abs(vB / vr - 1) > 0.04) pts.push("Méthode B : v = " + fmt(vB, 0) + " m/s, loin de la célérité attendue (≈ " + fmt(vr, 0) + " m/s).");
  } else calc.push("Méthode B (salves, retard τ) non faite.");
  if (!ST.thRead) calc.push("Température de l'air non relevée.");
  if (D && ST.ansL == null) calc.push("λ = d / k à calculer."); if (D && ST.ansV == null) calc.push("v = λ · N à calculer."); if (B && ST.ansB == null) calc.push("v = d / τ à calculer.");
  if (ST.missL + ST.missV + ST.missB) calc.push(ST.missL + ST.missV + ST.missB + " calcul(s) refusé(s) avant le bon.");
  if (ST.unitErr) pts.push(ST.unitErr + " résultat(s) refusé(s) pour des unités non converties (kHz, mm, µs).");
  if (ST.confT) pts.push("Confusion entre la période T et le retard τ (" + ST.confT + " fois) : v = d / τ, pas d / T.");
  const ok = !pts.length, o = $("#overlay"); o.hidden = false;
  const row = (a, b) => `<tr><td>${a}</td><td><b>${b}</b></td></tr>`;
  o.innerHTML = `<div class="card" style="max-width:860px"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · célérité des ultrasons dans l'air</p><h1>${ok ? "Manipulations correctes : célérité mesurée" : "Manipulations à revoir"}</h1>
  <table class="mt"><tr><th>Grandeur</th><th>Ta mesure</th></tr>${row("Fréquence N · température θ", fmt(ST.N, 1) + " kHz · " + fmt(ST.th, 1) + " °C")}${D ? row("A. k coïncidences sur d", D.k + " sur " + D.d + " mm") + row("A. λ = d / k", ST.ansL != null ? fmt(ST.ansL, 2) + " mm" : "à calculer") + row("A. v = λ · N", ST.ansV != null ? fmt(ST.ansV, 2) + " m/s" : "à calculer") : ""}${B ? row("B. d = R₁R₂ · τ", B.d + " mm · " + B.tau + " µs") + row("B. v = d / τ", ST.ansB != null ? fmt(ST.ansB, 2) + " m/s" : "à calculer") : ""}${row("Célérité attendue à " + fmt(ST.th, 1) + " °C", "≈ " + fmt(vr, 0) + " m/s (λ ≈ " + fmt(lt, 2) + " mm)")}</table>
  ${calc.length ? "<p><b>Tableau :</b></p><ul>" + calc.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p><b>Tableau :</b> toutes les valeurs calculées sont justes. Bravo !</p>"}
  ${WHY.bilan}
  ${pts.length ? "<p><b>Ce qui a influencé les résultats :</b></p><ul>" + [...new Set(pts)].map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation relevée : départ en phase, R₂ face à l'émetteur, sinusoïdes lisibles, R₁ immobile, coïncidences bien comptées sur plusieurs longueurs d'onde, fronts des deux salves sur l'écran, unités converties.</p>"}
  <div class="row"><button class="btn" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="again" type="button">Tout remettre en ordre</button></div></div>`;
  $("#look").onclick = () => { o.hidden = true; }; $("#again").onclick = () => { o.hidden = true; resetState(); setGuide(ST.guide); };
}

/* ------------------------------------------------------------ démonstration automatique (mêmes gestes que l'élève, attentes sur l'état réel) */
const phaseX = (n) => ST.x1 + (n * lam()) / 1000; // position de R₂ en phase avec R₁ (n longueurs d'onde plus loin)
async function settle() { while (ST.demo && isBusy()) await demoTick(); }
async function demoGoto(xt) {
  await settle(); const dir = xt > ST.x2 ? 1 : -1;
  if (Math.abs(xt - ST.x2) > 0.0015) { startMove(dir); while (ST.demo && (dir > 0 ? ST.x2T < xt - 0.0008 : ST.x2T > xt + 0.0008)) { await demoTick(); if (ST.mv && !ST.mv.on) ST.mv.on = true; } stopMove(); await settle(); }
  for (let i = 0; i < 12 && ST.demo && Math.abs(xt - ST.x2) > 0.00026; i++) { stepR2(xt > ST.x2 ? 0.5 : -0.5); await settle(); await demoWait(0.15); }
}
async function demoStart() { const n = Math.round(((ST.x2 - ST.x1) * 1000) / lam()); await demoGoto(phaseX(n)); await demoWait(0.6); doZero(); }
async function demoCount(K = 10) { const n0 = Math.round(((ST.x0t - ST.x1) * 1000) / lam()); for (let k = ST.cnt + 1; k <= K && ST.demo; k++) { await demoGoto(phaseX(n0 + k)); await demoWait(0.3); doCount(); await demoWait(0.3); } }
async function demoType(k, val) { $("#exao").hidden = false; ST.tblShown = true; renderTable(); const q = () => $(`#tbl input[data-k="${k}"]`); if (!q()) return; q().focus(); for (const ch of fmt(val, 2)) { const el = q(); if (!el || !ST.demo) return; el.value += ch; await demoWait(0.1); } await demoWait(0.4); if (q()) submit(q()); }
const DEMO = [
  { k: "Température", t: "On relève la température de l'air du labo : la célérité du son en dépend.", why: "temp", cam: "thermo", run: doThermo, wait: 1 },
  { k: "Générateur", t: "On allume le générateur en mode continu : l'émetteur E vibre à N ≈ 40 kHz (ultrasons). On note N.", why: "gen", cam: "gen", run: () => doGen("cont"), wait: 1.2 },
  { k: "Sensibilité", t: "On règle la sensibilité horizontale sur 10 µs/div : quatre périodes de chaque sinusoïde sur l'écran.", why: "sens", cam: "scr", run: () => setSens(10), wait: 1.2 },
  { k: "Orientation", t: "La voie 2 est faible : on oriente R₂ face à l'émetteur, sur le même axe que R₁. Sa courbe grandit.", why: "align", cam: "bench", run: doAlign, wait: 1 },
  { k: "Départ", t: "On déplace R₂ par petits pas jusqu'à ce que les deux courbes soient en phase, puis on met le compteur à zéro.", why: "phase0", cam: "count", run: demoStart, wait: 1 },
  { k: "Coïncidences", t: "On éloigne R₂ lentement (R₁ reste fixe) : chaque retour en phase des deux courbes compte pour une longueur d'onde. On va jusqu'à 10.", why: "count", cam: "count", run: () => demoCount(10), wait: 1 },
  { k: "Distance d", t: "Dixième coïncidence : on lit la position de R₂ sur la règle ; d = position finale − position de départ.", why: "readD", cam: "rail", run: doRead, wait: 1.5 },
  { k: "λ = d / k", t: "Dans le tableau, on calcule la longueur d'onde λ = d / k, en mm.", why: "lambda", cam: "bench", run: () => demoType("L", want("L")[0]), wait: 1 },
  { k: "v = λ · N", t: "On calcule la célérité v = λ · N : mm × kHz donne directement des m/s.", why: "celerite", cam: "bench", run: () => demoType("V", want("V")[0]), wait: 1 },
  { k: "Salves", t: "Méthode B, même dispositif : le générateur passe en mode salves, de courts trains d'ultrasons.", why: "burst", cam: "gen", run: () => doGen("burst"), wait: 1 },
  { k: "Sensibilité salves", t: "On passe à 50 µs/div : le début des deux salves tient sur l'écran, la salve de R₂ arrive plus tard.", why: "tauSens", cam: "scr", run: () => setSens(50), wait: 1.2 },
  { k: "Retard τ", t: "Les curseurs se placent au début de chaque salve : l'écart Δt est le retard τ entre R₁ et R₂.", why: "tau", cam: "scr", run: doTau, wait: 1.5 },
  { k: "v = d / τ", t: "On calcule v = d / τ avec d = R₁R₂ : mm ÷ µs = 10³ m/s. Les deux méthodes donnent environ 340 m/s.", why: "units", cam: "bench", run: () => demoType("B", want("B")[0]), wait: 1 },
  { k: "Bilan", t: "Bilan : la célérité des ultrasons dans l'air est celle du son ; elle dépend du milieu et de sa température.", why: "bilan", cam: "wide", run: evaluate, wait: 0.5 },
];
const demoTick = () => new Promise((r) => setTimeout(r, 100)).then(async () => { while (ST.demo && ST.demoPaused) await new Promise((r) => setTimeout(r, 100)); if (!ST.demo) throw DEMO_STOP; });
async function demoWait(s) { const t0 = performance.now(); while (ST.demo && ((performance.now() - t0) * demoMul() < s * 1000 || isBusy())) { await demoTick(); if (ST.demoSkip) { ST.demoSkip = false; break; } } if (!ST.demo) throw DEMO_STOP; }
/* ------------------------------------------------------------ démonstration pilotable (demande de l'enseignant, nov. 2026)
   « Vitesse » : ×1, ×2 ou ×4 (gestes, temps de l'expérience et pauses de la démo). « Étape suivante » : l'étape en cours se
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
    look(s.cam); await demoWait(1.6); if (!ST.demo) break;
    await s.run(); if (!ST.demo) break; while (ST.demo && isBusy()) await demoTick(); await demoWait(s.wait);
  } } catch (e) { if (e !== DEMO_STOP) console.error(e); } // démo arrêtée : l'étape en cours s'interrompt
  if (ST.demo) { ST.demo = false; setGuide(ST.guide); }
}
function stopDemo() { ST.demo = false; ST.demoPaused = false; stopMove(); setGuide(ST.guide); ST.demoFF = false; toast("Démo arrêtée : continue toi-même, la paillasse est dans l'état où la démo l'a laissée.", ""); }
$("#btnDemo").onclick = () => { if (ST.demo) stopDemo(); else runDemo(); };
$("#startDemo").onclick = runDemo;
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; if (ST.demoPaused && ST.mv) ST.mv.on = false; $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dQuit").onclick = stopDemo;
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); look("wide"); log("info", "Entrée au labo. Objectif : mesurer la célérité des ultrasons dans l'air par deux méthodes (λ · N et d / τ).", "gen"); };
$("#reset").onclick = () => { resetState(); $("#panel").hidden = true; closeMenu(); toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); }; $("#btnTable").onclick = openTable;
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); resetState(); stepButtons(); cadrages(); demoButtons();
{ const near = frameScreen(X.lcdC, 0.44), far = frameScreen(X.lcdC, 0.62); CAMS.scr = () => { const tb = !$("#exao").hidden, c = tb ? far : near, s = tb ? 0.045 : -0.035; return { p: [c.p[0] + s, c.p[1], c.p[2]], t: [c.t[0] + s, c.t[1], c.t[2]] }; }; } // l'écran entre le guide (à gauche) et le tableau (à droite)
/*legendes-ultrasons*/ // légendes : on nomme les appareils et les voies ; les valeurs trouvées seulement après le bilan
{ const S0 = [OSC.x - 0.065, 0.11, OSC.z + 0.137], sx = (div) => S0[0] - 0.0925 + div * 0.0185, sy = (div) => S0[1] + div * 0.0185, hd = (o) => () => gpos(o.userData.head).toArray();
  const D = () => ST.dRead, B = () => ST.tau;
  LEGS.bench = [{ at: hd(X.E), t: "Émetteur E", m: () => (ST.gen ? "N = " + fmt(ST.N, 1) + " kHz" : "générateur éteint"), c: "#d23a2a" }, { at: hd(X.R1), t: "Récepteur R₁ (fixe)", m: "voie 1 · référence", c: "#c99a10" },
    { at: hd(X.R2), t: "Récepteur R₂ (mobile)", m: () => (Math.abs(ST.al) > 0.05 ? "voie 2 · tourné" : "voie 2 · face à E"), c: "#1a9cc0" }, { at: () => [RX0 + 0.45, 0.006, RZ + 0.02], t: "Règle graduée", m: "mm · zéro sous E", c: "#5d6670" },
    { fin: true, at: () => [RX0 + ST.x2, 0.006, RZ + 0.025], t: "Résultat (méthode A)", m: () => (D() ? "k = " + D().k + " sur d = " + D().d + " mm → λ = " + fmt(D().d / D().k, 2) + " mm" : "pas de mesure"), c: "#1f7a4d" }];
  LEGS.emit = LEGS.bench.slice(0, 3);
  LEGS.scr = [{ at: () => [sx(0.3), sy(2), S0[2]], t: "Voie 1 : R₁", m: "courbe jaune", c: "#c99a10", on: () => ST.gen }, { at: () => [sx(0.3), sy(-2), S0[2]], t: "Voie 2 : R₂", m: "courbe bleue", c: "#1a9cc0", on: () => ST.gen },
    { at: () => [sx(5.2), sy(-3.8), S0[2]], t: "Sensibilité horizontale", m: () => sensTxt(ST.sens) + " · 10 divisions", c: "#5d6670" },
    { fin: true, at: () => [sx(9.6), sy(0), S0[2]], t: "Résultat", m: () => (ST.ansV != null ? "A : v = " + fmt(ST.ansV, 0) + " m/s" : "") + (ST.ansB != null ? " · B : v = " + fmt(ST.ansB, 0) + " m/s" : "") + " · attendu ≈ " + fmt(ST.v, 0) + " m/s", c: "#1f7a4d" }];
  LEGS.rail = [{ at: () => [RX0 + ST.x2, 0.009, RZ - 0.016], t: "Index de R₂", m: () => "lecture au mm sur la règle", c: "#d23a2a" }, { fin: true, at: () => [RX0 + ST.x2 - 0.03, 0.007, RZ + 0.01], t: "Distance d", m: () => (D() ? D().d + " mm = " + D().k + " λ" : B() ? "R₁R₂ = " + B().d + " mm" : "—"), c: "#1f7a4d" }];
  LEGS.gen = [{ at: () => gpos(X.genLcd).toArray(), t: "Fréquence N", m: () => (ST.gen ? (ST.mode === "cont" ? "mode continu" : "mode salves") : "éteint"), c: "#c07a10" }];
  LEGS.thermo = [{ at: () => gpos(X.thLcd).toArray(), t: "Température de l'air", m: "θ en °C", c: "#5d6670" }];
  RESVIEW.osc = "scr"; RESVIEW.r2 = RESVIEW.ruler = RESVIEW.cnt = "rail"; RESVIEW.gen = "gen"; RESVIEW.E = RESVIEW.r1 = "bench"; RESVIEW.thermo = "thermo";
}
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, onClick, ST, evaluate, TOOLS, X, suggest, L, look, menuFor, openMenu, focusTool, NAMES, INFO, DEMO, doGen, setSens, doAlign, startMove, stopMove, stepR2, moveR1, doZero, doCount, doRead, doTau, doThermo, checkAns, want, renderTable, phErr, inPhase, lam, tauTrue, runDemo, stopDemo, drawScreen, runQueue };
/* pas de mains gantées (demande de l'enseignant, nov. 2026) */
