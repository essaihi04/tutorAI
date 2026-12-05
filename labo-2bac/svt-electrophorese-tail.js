/* ============================================================ SVT · 2ᵉ Bac PC BIOF · Expression de l'information génétique
   Électrophorèse de l'hémoglobine : personne saine (HbA//HbA), personne malade (HbS//HbS), personne porteuse des deux allèles
   (HbA//HbS) et un échantillon inconnu X. Cours svt_ch4_relation_gene_proteine (relation gène – protéine – caractère,
   drépanocytose, mutation par substitution) ; capacités RGP2, RGP9 et RGP10 du cadre de référence. Le cadre tolère
   l'électrophorèse de l'hémoglobine comme document à lire (drépanocytose) : on reste au niveau du document du national
   (déposer, faire migrer, colorer, mesurer, comparer), sans théorie détaillée de la technique.
   Principe : dans un tampon de pH ≈ 8,6, les hémoglobines portent une charge globale négative et migrent vers l'anode (+).
   HbS ne diffère de HbA que par le 6ᵉ acide aminé de la chaîne β : l'acide glutamique (Glu, radical porteur d'une charge −)
   est remplacé par la valine (Val, sans charge) ; brin non transcrit GAG → GTG, codon de l'ARNm GAG → GUG (substitution,
   mutation faux-sens). HbS porte moins de charges négatives : elle migre moins loin que HbA.
   Constantes (électrophorèse de l'hémoglobine en milieu alcalin : notices Helena Laboratories « Titan III Hemoglobin
   Electrophoresis » et Sebia « Hydragel Hemoglobin(e) », tampon Tris-borate-EDTA pH 8,4 – 8,6) :
     ordre de migration depuis le dépôt (côté cathode) vers l'anode : HbS puis HbA (HbA va le plus loin) ;
     rapport d(HbS)/d(HbA) ≈ 0,65 – 0,75 ; ici 150 V pendant 30 min donnent d(HbA) ≈ 24 mm et d(HbS) ≈ 17 mm
     (gel de 80 mm, ligne des puits à 6 mm du bord) ; vitesse proportionnelle à la tension appliquée ;
     porteur des deux allèles : deux bandes, HbA ≈ 60 % et HbS ≈ 40 % de l'hémoglobine ;
     dépôt de 1 à 3 µL par puits, puits de 5 µL au plus ; courant ≈ 40 – 60 mA sous 150 V ;
     coloration des protéines au rouge Ponceau S ≈ 5 min, puis rinçage à l'eau (fond décoloré, bandes rouges).
   Simplifications signalées : temps de migration et de coloration accélérés ×60 (1 s = 1 min de l'expérience).
   Aléa pédagogique : vitesse de migration du gel ± 4 %, position de chaque bande ± 0,4 mm, rapport HbS/HbA tiré entre 0,68
   et 0,72, lecture à la règle au demi-millimètre, génotype de l'échantillon X tiré au hasard à chaque essai. */
const GEN = { x: -0.55, z: -0.17 }, CV = { x: -0.19, z: -0.06 }, TB = { x: 0.07, z: -0.22 }, GH = { x: 0.07, z: 0.11 },
  RK = { x: 0.27, z: 0.1 }, PIPH = { x: 0.43, z: 0.04 }, CONE = { x: 0.43, z: 0.16 }, BIN = { x: 0.55, z: 0.15 },
  PO = { x: 0.27, z: -0.22 }, BAC = { x: 0.47, z: -0.17 }, PIS = { x: 0.63, z: -0.19 }, PL = { x: -0.46, z: 0.12 };
const CW = 0.26, CD = 0.13, CH = 0.06, CF = 0.006, CIW = 0.244, CID = 0.114; // cuve : longueur, largeur, hauteur, fond ; intérieur
const GL = 0.08, GWD = 0.07, GT = 0.006, WELL = 6, LANES = [14, 28, 42, 56], GELMM = 80; // gel 80 × 70 × 6 mm, puits à 6 mm du bord
const VMIN = 250, VMAX = 400, VGEL = 200, VDRY = 120, VFULL = 470; // mL de tampon dans la cuve
const hBuf = (V) => CF + (V * 1e-6) / (CIW * CID); // hauteur du tampon (m)
const MU_A = 24 / (150 * 30); // mm par (V·min) : 150 V pendant 30 min → 24 mm
const ACC = 60, UOK = [100, 150], VOLS = [2, 10], WCAP = 5, TBH = 0.19, POH = 0.15, PIP_T = 0.05;
const SAMP = { A: { n: "1", t: "personne saine", g: "HbA//HbA" }, S: { n: "2", t: "personne malade", g: "HbS//HbS" }, AS: { n: "3", t: "personne porteuse des deux allèles", g: "HbA//HbS" }, X: { n: "4", t: "échantillon inconnu X", g: "?" } };
const SK = ["A", "S", "AS", "X"], GENO = { AA: "HbA//HbA", SS: "HbS//HbS", AS: "HbA//HbS" };
const lx = (mm) => -GL / 2 + mm / 1000, lz = (mm) => -GWD / 2 + mm / 1000; // repère du gel (mm depuis le bord côté puits / le bord arrière)
const r2 = (x) => Math.round(x * 100) / 100;
const numIn = (txt) => { const v = String(txt).replace(/\s/g, "").replace(",", "."); return /^[-+]?\d*\.?\d+$/.test(v) ? parseFloat(v) : NaN; };
const pose = (tx, ty, tz, th, len) => [tx + len * Math.sin(th), ty - len * Math.cos(th), tz];
const fmm = (v) => fmt(v, 1).replace(/,0$/, "") + " mm";
const clkM = (m) => String(Math.floor(m)).padStart(2, "0") + " min " + String(Math.floor((m % 1) * 60)).padStart(2, "0") + " s";

function post(parent, x, y, z, col, flat = true) { // borne de connexion (douille 4 mm)
  const p = new THREE.Group(); p.position.set(x, y, z); parent.add(p); if (!flat) p.rotation.x = Math.PI / 2;
  cyl(0.0058, 0.0062, 0.006, std(col, 0.4), p, 0, 0.003, 0, 20); cyl(0.0045, 0.0045, 0.006, std(col, 0.35), p, 0, 0.009, 0, 20);
  cyl(0.0019, 0.0019, 0.0125, M.chrome, p, 0, 0.007, 0, 10); return p;
}
function tubeAlong(m, pts, r) { if (m.geometry) m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, r, 8, false); }
const pr = (w, h, par, x, y, z, lines, ...r) => print(w, h, par, x, y, z, lines.map((l) => Object.assign({}, l, { s: Math.min(l.s || 0.42, (0.92 * w) / (0.6 * Math.max(1, l.t.length) * h)) })), ...r);
function keyF(parent, w, h, x, y, z, label, mat) { const k = rbox(w, h, 0.006, 0.0015, mat, parent, x, y, z); pr(w * 0.9, h * 0.6, k, 0, 0, 0.0032, [{ t: label, b: true, s: 0.95, c: "#f1f1ee" }]); return k; }
function rulerTex() { // règle graduée en mm (0 à 150), chiffres tous les cm
  return canvasTex(2048, 300, (x, w, h) => {
    x.fillStyle = "#f6f3e6"; x.fillRect(0, 0, w, h); x.fillStyle = "#1b1f24"; const px = (mm) => 48 + (mm / 160) * (w - 96) * (160 / 150) * 0.94;
    for (let mm = 0; mm <= 150; mm++) { const X0 = px(mm), L = mm % 10 === 0 ? 120 : mm % 5 === 0 ? 85 : 55; x.fillRect(X0 - 1.5, 0, 3, L); if (mm % 10 === 0) { x.font = "bold 54px Arial"; x.textAlign = "center"; x.fillText(String(mm / 10), X0, 190); } }
    x.font = "bold 40px Arial"; x.textAlign = "left"; x.fillText("cm", px(150) - 30, 270);
  });
}
const RULER_MM = (mm) => (48 + (mm / 160) * (2048 - 96) * (160 / 150) * 0.94) / 2048; // abscisse (0 – 1) du trait mm sur la texture
const RL = 0.001 / (RULER_MM(1) - RULER_MM(0)); // longueur de la règle pour que 1 mm de graduation = 1 mm
let g0 = null;

function buildBench(g) {
  g0 = g; M.rubber = std(0x15171a, 0.9); M.keyGrey = std(0x4b525b, 0.5); M.lcdBezel = std(0x111317, 0.35);
  const acryl = new THREE.MeshPhysicalMaterial({ color: 0xeaf4fb, roughness: 0.05, transparent: true, opacity: 0.24, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  // --- générateur de courant continu (tension réglable 0 – 300 V, affichage U, I et durée)
  const G = new THREE.Group(); G.position.set(GEN.x, 0, GEN.z); g.add(G); X.gen = G;
  rbox(0.22, 0.13, 0.17, 0.01, std(0xd4d8dd, 0.45), G, 0, 0.071, 0); feet(G, 0.18, 0.13);
  rbox(0.21, 0.12, 0.004, 0.003, std(0x2c3e5e, 0.5), G, 0, 0.071, 0.086);
  rbox(0.066, 0.03, 0.004, 0.003, M.lcdBezel, G, -0.068, 0.104, 0.088); X.uLcd = lcd(0.06, 0.024, G, -0.068, 0.104, 0.0905, "#ff5a3c", "#1a0806");
  rbox(0.066, 0.03, 0.004, 0.003, M.lcdBezel, G, 0.004, 0.104, 0.088); X.iLcd = lcd(0.06, 0.024, G, 0.004, 0.104, 0.0905, "#ffd23f", "#1a1406");
  rbox(0.07, 0.022, 0.004, 0.003, M.lcdBezel, G, -0.03, 0.068, 0.088); X.tLcd = lcd(0.064, 0.017, G, -0.03, 0.068, 0.0905, "#8ef58b", "#07110a");
  pr(0.06, 0.01, G, -0.068, 0.125, 0.0885, [{ t: "TENSION (V)", b: true, s: 0.7, c: "#e8eef6" }]); pr(0.06, 0.01, G, 0.004, 0.125, 0.0885, [{ t: "COURANT (mA)", b: true, s: 0.7, c: "#e8eef6" }]);
  pr(0.07, 0.009, G, -0.03, 0.084, 0.0885, [{ t: "DURÉE", b: true, s: 0.7, c: "#e8eef6" }]);
  X.kU = knobDial(G, 0.07, 0.104, 0.089, 0.015, M.black); pr(0.05, 0.01, G, 0.07, 0.125, 0.0885, [{ t: "RÉGLAGE U", b: true, s: 0.7, c: "#e8eef6" }]);
  keyF(G, 0.04, 0.016, -0.075, 0.036, 0.089, "MARCHE", std(0x2a8a4a, 0.45)); X.genLed = sph(0.003, std(0x331111, 0.4, 0, { emissive: 0x000000 }), G, -0.045, 0.036, 0.089);
  post(G, 0.035, 0.04, 0.088, 0xd8262b, false); post(G, 0.075, 0.04, 0.088, 0x1a1a1c, false);
  pr(0.014, 0.014, G, 0.035, 0.062, 0.0885, [{ t: "+", b: true, s: 0.9, c: "#ffffff" }]); pr(0.014, 0.014, G, 0.075, 0.062, 0.0885, [{ t: "−", b: true, s: 0.9, c: "#ffffff" }]);
  pr(0.2, 0.011, G, 0, 0.012, 0.0885, [{ t: "GÉNÉRATEUR DE COURANT CONTINU 0 – 300 V · HAUTE TENSION", b: true, s: 0.62, c: "#ffd2c8" }]);
  tool("gen", G, [0, 0.17, 0]);
  // --- cuve d'électrophorèse horizontale (acrylique), électrodes de platine aux deux bouts, bornes en façade
  const C = new THREE.Group(); C.position.set(CV.x, 0, CV.z); g.add(C); X.cuve = C;
  const floor = rbox(CW, CF, CD, 0.002, std(0x5d6b78, 0.4), C, 0, CF / 2, 0); floor.castShadow = false;
  for (const [w, d, x, z] of [[CW, 0.004, 0, CD / 2 - 0.002], [CW, 0.004, 0, -CD / 2 + 0.002], [0.004, CD, CW / 2 - 0.002, 0], [0.004, CD, -CW / 2 + 0.002, 0]]) { const m = box(w, CH, d, acryl, C, x, CH / 2, z); m.castShadow = false; m.renderOrder = 3; }
  for (const s of [-1, 1]) { // électrode (fil de platine) et son support
    rod([s * 0.113, 0.009, -0.05], [s * 0.113, 0.009, 0.05], 0.0007, std(0xd9dde2, 0.2, 1), C);
    box(0.004, 0.05, 0.004, std(s < 0 ? 0x1a1a1c : 0xb3201d, 0.5), C, s * 0.113, 0.034, -0.052).castShadow = false;
    post(C, s * 0.112, CH - 0.02, CD / 2 + 0.001, s < 0 ? 0x1a1a1c : 0xd8262b, false);
    pr(0.03, 0.012, C, s * 0.112, CH - 0.006, CD / 2 + 0.0015, [{ t: s < 0 ? "− cathode" : "+ anode", b: true, s: 0.8, c: s < 0 ? "#1d2836" : "#b3201d" }], "#f2f2ee");
  }
  const mk = (V, t) => { const y = hBuf(V); box(0.03, 0.0012, 0.0006, std(0x1d2836, 0.6), C, 0.06, y, CD / 2 + 0.0004).castShadow = false; pr(0.022, 0.008, C, 0.09, y, CD / 2 + 0.0006, [{ t, b: true, s: 0.9, c: "#1d2836" }]); };
  mk(VMIN, "MIN"); mk(VMAX, "MAX");
  pr(0.11, 0.01, C, -0.02, 0.0075, CD / 2 + 0.0006, [{ t: "CUVE D'ÉLECTROPHORÈSE HORIZONTALE", b: true, s: 0.8, c: "#1d2836" }]);
  X.buf = box(CIW - 0.002, 1, CID - 0.002, liquidMat(0x7fb2e6, 0.4), C, 0, 0, 0); X.buf.castShadow = false; X.buf.renderOrder = 3.5; X.buf.visible = false;
  // bulles : deux fois plus à la cathode (dihydrogène) qu'à l'anode (dioxygène), électrolyse de l'eau du tampon
  const bm = std(0xffffff, 0.15, 0, { transparent: true, opacity: 0.9, emissive: 0x9ab4c8 });
  X.bub = []; for (let i = 0; i < 48; i++) { const s = i < 32 ? -1 : 1, x0 = s * (0.111 + Math.random() * 0.004), b = sph(0.0013, bm, C, x0, 0.01, -0.048 + Math.random() * 0.096); b.castShadow = false; b.visible = false; b.renderOrder = 3.6; b.userData.ph = Math.random(); b.userData.x0 = x0; X.bub.push(b); }
  tool("cuve", C, [0, 0.1, 0]);
  // couvercle transparent (sécurité : on ne touche pas le tampon sous tension)
  const Ld = new THREE.Group(); Ld.position.set(CV.x + 0.02, 0.003, CV.z - 0.27); g.add(Ld); X.lid = Ld;
  const lidM = acryl.clone(); lidM.opacity = 0.1; lidM.clearcoat = 0.3; // couvercle bien transparent : on suit la migration à travers
  const lt = rbox(CW + 0.008, 0.004, CD + 0.008, 0.002, lidM, Ld, 0, 0, 0); lt.castShadow = false; lt.renderOrder = 3;
  for (const s of [-1, 1]) rbox(0.03, 0.008, 0.012, 0.003, std(0x3a3f46, 0.5), Ld, s * 0.07, 0.006, 0);
  pr(0.07, 0.008, Ld, 0.075, 0.0025, 0.058, [{ t: "DANGER · HAUTE TENSION", b: true, s: 0.8, c: "#c8302b" }]).rotation.x = -Math.PI / 2;
  tool("lid", Ld, [0, 0.05, 0]);
  // fils de sortie du générateur (fiches bananes), câbles recalculés d'après la position des fiches
  const plug = (col) => { const p = new THREE.Group(); g.add(p); cyl(0.0042, 0.0042, 0.026, std(col, 0.45), p, 0, 0, 0.013, 14).rotation.x = Math.PI / 2; cyl(0.0015, 0.0015, 0.012, M.chrome, p, 0, 0, -0.005, 8).rotation.x = Math.PI / 2;
    box(0.03, 0.03, 0.05, new THREE.MeshBasicMaterial({ visible: false }), p, 0, 0, 0.012).castShadow = false; return p; };
  X.plugR = plug(0xd8262b); X.plugB = plug(0x1a1a1c); X.cab = [std(0xd8262b, 0.5), std(0x1a1a1c, 0.5)].map((m) => { const c = mesh(new THREE.BufferGeometry(), m, g); c.castShadow = false; c.userData.tool = "fils"; return c; });
  tool("fils", X.plugR, [0, 0.04, 0]); X.plugB.traverse((o) => (o.userData.tool = "fils"));
  // --- flacon de tampon (500 mL)
  const tb = new THREE.Group(); tb.position.set(TB.x, 0, TB.z); g.add(tb); X.tb = tb;
  lathe([[0, 0], [0.038, 0], [0.041, 0.005], [0.041, 0.14], [0.034, 0.158], [0.016, 0.172], [0.0145, 0.174], [0.0145, TBH], [0, TBH]], M.glass, tb, 0, 0, 0, 48).castShadow = false;
  X.tbLiq = cyl(0.0385, 0.0385, 1, liquidMat(0x9fc4ea, 0.62), tb, 0, 0, 0, 40); X.tbLiq.castShadow = false;
  X.tbNeck = cyl(0.013, 0.02, 0.04, X.tbLiq.material, tb, 0, 0.168, 0, 24); X.tbNeck.castShadow = false; X.tbNeck.visible = false;
  mesh(new THREE.CylinderGeometry(0.0415, 0.0415, 0.08, 48, 1, true, -1.3, 2.6), std(0xffffff, 0.6, 0, { map: labelTex("Tampon pH 8,6", ["Tris – borate – EDTA", "pour électrophorèse · 500 mL", "pH = 8,6 à 25 °C"], "#2a6fb0") }), tb, 0, 0.08, 0).castShadow = false;
  tb.userData.cap = knurlCap(tb, 0.0175, 0.022, std(0x1e4f9c, 0.45), 0, TBH + 0.01, 0, 26);
  tool("tampon", tb, [0, 0.25, 0]);
  // --- gel d'agarose (80 × 70 mm) sur son plateau, 4 puits ; dessus dessiné d'après l'état (bandes, coloration)
  rbox(0.1, 0.006, 0.09, 0.003, std(0x23272c, 0.5), g, GH.x, 0.003, GH.z).castShadow = false;
  const gel = new THREE.Group(); gel.position.set(GH.x, 0.006, GH.z); g.add(gel); X.gel = gel;
  const gb = box(GL, GT, GWD, new THREE.MeshPhysicalMaterial({ color: 0xdfe9ee, roughness: 0.35, transparent: true, opacity: 0.8, clearcoat: 0.6 }), gel, 0, GT / 2, 0); gb.castShadow = false;
  const gcv = document.createElement("canvas"); gcv.width = 800; gcv.height = 700; const gtx = new THREE.CanvasTexture(gcv); gtx.encoding = THREE.sRGBEncoding; gtx.anisotropy = 8;
  const gtop = mesh(new THREE.PlaneGeometry(GL, GWD), new THREE.MeshStandardMaterial({ map: gtx, roughness: 0.45 }), gel, 0, GT + 0.0003, 0); gtop.rotation.x = -Math.PI / 2; gtop.castShadow = false; gtop.renderOrder = 4;
  X.gtex = { cv: gcv, ctx: gcv.getContext("2d"), tex: gtx, key: "" };
  box(GL + 0.01, 0.03, GWD + 0.01, new THREE.MeshBasicMaterial({ visible: false }), gel, 0, 0.012, 0).castShadow = false;
  tool("gel", gel, [0, 0.05, 0]);
  // --- portoir et microtubes des quatre échantillons d'hémoglobine (hémolysats)
  rbox(0.13, 0.026, 0.045, 0.004, std(0x2f6fb3, 0.5), g, RK.x, 0.013, RK.z);
  pr(0.125, 0.011, g, RK.x, 0.013, RK.z + 0.0232, [{ t: "HÉMOGLOBINE : 1 sain · 2 malade · 3 porteur · 4 X", b: true, s: 0.7, c: "#ffffff" }]);
  X.tubes = {}; SK.forEach((k, i) => {
    const t = new THREE.Group(); t.position.set(RK.x - 0.045 + i * 0.03, 0.006, RK.z); g.add(t); X.tubes[k] = t;
    lathe([[0, 0], [0.0015, 0], [0.0055, 0.016], [0.0055, 0.038], [0.0062, 0.039], [0, 0.039]], new THREE.MeshPhysicalMaterial({ color: 0xf3f6f8, roughness: 0.3, transparent: true, opacity: 0.55, depthWrite: false }), t, 0, 0, 0, 24).castShadow = false;
    lathe([[0, 0.003], [0.0016, 0.003], [0.0047, 0.016], [0.0047, 0.022], [0, 0.022]], liquidMat(0x8e1b16, 0.92), t, 0, 0, 0, 20).castShadow = false;
    const cp = new THREE.Group(); cp.position.set(0, 0.039, -0.006); t.add(cp); t.userData.cap = cp;
    cyl(0.0064, 0.0064, 0.003, std(k === "X" ? 0xf0b429 : 0xe9edf0, 0.5), cp, 0, 0.0015, 0.006, 20); box(0.003, 0.0015, 0.006, std(0xe9edf0, 0.5), cp, 0, 0.0008, 0.002);
    const lb = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#fffdf6"; c.fillRect(0, 0, w, h); c.fillStyle = k === "X" ? "#b7791f" : "#1d2836"; c.font = "bold 150px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(SAMP[k].n, w / 2, h / 2 - 22); c.font = "bold 46px Arial"; c.fillText(k === "X" ? "X ?" : SAMP[k].g, w / 2, h - 34); });
    mesh(new THREE.CylinderGeometry(0.0057, 0.0057, 0.014, 24, 1, true, -1.2, 2.4), std(0xffffff, 0.6, 0, { map: lb }), t, 0, 0.028, 0).castShadow = false;
    box(0.022, 0.06, 0.03, new THREE.MeshBasicMaterial({ visible: false }), t, 0, 0.03, 0).castShadow = false;
    tool("t" + k, t, [0, 0.07, 0]);
  });
  // --- micropipette réglable (2 – 20 µL), son support, la boîte de cônes et la poubelle à cônes
  rbox(0.05, 0.008, 0.04, 0.003, std(0x3a3f46, 0.5), g, PIPH.x, 0.004, PIPH.z); rod([PIPH.x + 0.018, 0.008, PIPH.z - 0.012], [PIPH.x + 0.018, 0.17, PIPH.z - 0.012], 0.0035, M.steel, g);
  box(0.03, 0.008, 0.01, std(0x3a3f46, 0.5), g, PIPH.x + 0.006, 0.165, PIPH.z - 0.012);
  const P = new THREE.Group(); P.position.set(PIPH.x, 0.03, PIPH.z); g.add(P); X.pip = P; // origine : la pointe du cône
  X.cone = cyl(0.0035, 0.0005, PIP_T, new THREE.MeshPhysicalMaterial({ color: 0xf5f2d8, roughness: 0.3, transparent: true, opacity: 0.6, depthWrite: false }), P, 0, PIP_T / 2, 0, 16); X.cone.castShadow = false; X.cone.visible = false;
  X.tipLiq = cyl(0.0012, 0.0004, 0.008, liquidMat(0x8e1b16, 0.95), P, 0, 0.004, 0, 10); X.tipLiq.castShadow = false; X.tipLiq.visible = false;
  cyl(0.0035, 0.0022, 0.022, M.steel, P, 0, PIP_T + 0.011, 0, 16); cyl(0.0085, 0.0045, 0.03, std(0xe9edf0, 0.4), P, 0, PIP_T + 0.037, 0, 24);
  cyl(0.0095, 0.0085, 0.08, std(0xe9edf0, 0.4), P, 0, PIP_T + 0.092, 0, 24); cyl(0.0098, 0.0098, 0.022, std(0x2f6fb3, 0.45), P, 0, PIP_T + 0.12, 0, 24);
  rbox(0.013, 0.02, 0.004, 0.0015, M.lcdBezel, P, 0, PIP_T + 0.085, 0.0092); X.vLcd = lcd(0.011, 0.016, P, 0, PIP_T + 0.085, 0.0113, "#1b1f24", "#e9e4cf");
  cyl(0.004, 0.004, 0.02, std(0x2f6fb3, 0.45), P, 0, PIP_T + 0.141, 0, 16); cyl(0.0075, 0.0075, 0.006, std(0x2f6fb3, 0.45), P, 0, PIP_T + 0.153, 0, 20);
  box(0.03, 0.2, 0.03, new THREE.MeshBasicMaterial({ visible: false }), P, 0, 0.1, 0).castShadow = false;
  tool("pip", P, [0, 0.23, 0]);
  const cb = new THREE.Group(); cb.position.set(CONE.x, 0, CONE.z); g.add(cb);
  rbox(0.07, 0.035, 0.05, 0.004, std(0x2f6fb3, 0.4, 0, { transparent: true, opacity: 0.85 }), cb, 0, 0.0175, 0); rbox(0.068, 0.003, 0.048, 0.001, std(0xe9edf0, 0.5), cb, 0, 0.034, 0);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) cyl(0.0028, 0.0028, 0.006, std(0xf3e9a0, 0.45), cb, -0.028 + i * 0.008, 0.037, -0.016 + j * 0.008, 10).castShadow = false;
  pr(0.06, 0.01, cb, 0, 0.018, 0.0256, [{ t: "CÔNES 2 – 20 µL", b: true, s: 0.8, c: "#ffffff" }]);
  tool("cones", cb, [0, 0.07, 0]);
  const bn = new THREE.Group(); bn.position.set(BIN.x, 0, BIN.z); g.add(bn);
  lathe([[0, 0], [0.024, 0], [0.027, 0.06], [0.0255, 0.06], [0.0225, 0.003], [0, 0.003]], std(0xd8a21a, 0.5), bn, 0, 0, 0, 32); pr(0.03, 0.01, bn, 0, 0.035, 0.0262, [{ t: "CÔNES USAGÉS", b: true, s: 0.8, c: "#1d2836" }]);
  tool("poub", bn, [0, 0.09, 0]);
  // --- flacon de rouge Ponceau S (colorant des protéines), bac de coloration, pissette d'eau distillée
  const po = new THREE.Group(); po.position.set(PO.x, 0, PO.z); g.add(po); X.po = po;
  lathe([[0, 0], [0.03, 0], [0.032, 0.004], [0.032, 0.105], [0.026, 0.12], [0.012, 0.13], [0.0115, 0.132], [0.0115, POH], [0, POH]], M.glass, po, 0, 0, 0, 40).castShadow = false;
  X.poLiq = cyl(0.0305, 0.0305, 1, liquidMat(0xc8102e, 0.9), po, 0, 0, 0, 32); X.poLiq.castShadow = false;
  X.poNeck = cyl(0.01, 0.016, 0.03, X.poLiq.material, po, 0, 0.13, 0, 20); X.poNeck.castShadow = false; X.poNeck.visible = false;
  mesh(new THREE.CylinderGeometry(0.0325, 0.0325, 0.06, 40, 1, true, -1.3, 2.6), std(0xffffff, 0.6, 0, { map: labelTex("Rouge Ponceau S", ["colorant des protéines · 250 mL", "0,1 % dans l'acide acétique 5 %", "irritant : gants, lunettes"], "#b3201d", 768, 384, true) }), po, 0, 0.058, 0).castShadow = false;
  po.userData.cap = knurlCap(po, 0.014, 0.02, std(0x2a2e33, 0.45), 0, POH + 0.009, 0, 22);
  tool("ponceau", po, [0, 0.2, 0]);
  const bac = new THREE.Group(); bac.position.set(BAC.x, 0, BAC.z); g.add(bac); X.bac = bac;
  const bw = 0.13, bd = 0.1;
  rbox(bw, 0.004, bd, 0.002, std(0xf4f6f8, 0.4), bac, 0, 0.002, 0);
  for (const [w, d, x, z] of [[bw, 0.004, 0, bd / 2 - 0.002], [bw, 0.004, 0, -bd / 2 + 0.002], [0.004, bd, bw / 2 - 0.002, 0], [0.004, bd, -bw / 2 + 0.002, 0]]) box(w, 0.03, d, std(0xf4f6f8, 0.4), bac, x, 0.015, z);
  X.bacLiq = box(bw - 0.008, 1, bd - 0.008, liquidMat(0xc8102e, 0.7), bac, 0, 0, 0); X.bacLiq.castShadow = false; X.bacLiq.renderOrder = 3.5; X.bacLiq.visible = false;
  pr(0.1, 0.012, bac, 0, 0.018, bd / 2 + 0.0005, [{ t: "BAC DE COLORATION", b: true, s: 0.8, c: "#1d2836" }]);
  tool("bac", bac, [0, 0.07, 0]);
  const ps = new THREE.Group(); ps.position.set(PIS.x, 0, PIS.z); g.add(ps); X.pis = ps;
  X.pisBody = lathe([[0, 0], [0.032, 0], [0.034, 0.006], [0.034, 0.12], [0.026, 0.14], [0.012, 0.15], [0, 0.15]], new THREE.MeshPhysicalMaterial({ color: 0xf2f5f7, roughness: 0.35, transparent: true, opacity: 0.6, clearcoat: 0.5, depthWrite: false }), ps, 0, 0, 0, 36); X.pisBody.castShadow = false;
  cyl(0.031, 0.031, 0.08, liquidMat(0x9fc4ea, 0.6), ps, 0, 0.045, 0, 28).castShadow = false;
  cyl(0.014, 0.014, 0.018, std(0x2f6fb3, 0.45), ps, 0, 0.158, 0, 24);
  X.pisTube = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3([0, 0.166, 0]), V3([0, 0.19, 0]), V3([0.012, 0.205, 0]), V3([0.04, 0.2, 0])]), 20, 0.0022, 8, false), std(0x2f6fb3, 0.45), ps); X.pisTube.castShadow = false;
  wrapLabel(0.0345, 0.04, ps, 0, 0.07, 0, [{ t: "EAU DISTILLÉE", b: true, s: 0.32, c: "#1d2836" }], "#e9f1fb").castShadow = false;
  tool("pissette", ps, [0, 0.24, 0]);
  // --- plaque blanche de lecture et règle graduée
  const pl = rbox(0.16, 0.008, 0.11, 0.003, std(0xffffff, 0.5), g, PL.x, 0.004, PL.z); X.plaque = pl;
  pr(0.1, 0.01, g, PL.x, 0.0085, PL.z - 0.048, [{ t: "PLAQUE DE LECTURE", b: true, s: 0.8, c: "#7b8794" }]).rotation.x = -Math.PI / 2;
  tool("plaque", pl, [0, 0.04, 0]);
  const rg = new THREE.Group(); rg.position.set(PL.x - 0.02, 0.0015, PL.z + 0.085); g.add(rg); X.regle = rg;
  const rgm = box(RL, 0.002, 0.024, std(0xffffff, 0.55, 0, { map: rulerTex() }), rg, 0, 0, 0); rgm.castShadow = false;
  box(0.18, 0.02, 0.04, new THREE.MeshBasicMaterial({ visible: false }), rg, 0, 0.005, 0).castShadow = false;
  tool("regle", rg, [0, 0.04, 0]);
  // filets de liquide (un par versement)
  const arc = (c, op) => { const m = mesh(new THREE.BufferGeometry(), liquidMat(c, op), g); m.castShadow = false; m.renderOrder = 3.6; m.visible = false; return m; };
  X.arcB = arc(0x9fc4ea, 0.75); X.arcP = arc(0xc8102e, 0.9); X.arcW = arc(0x9fc4ea, 0.8); X.arcS = arc(0x8e1b16, 0.95); X.dropS = sph(0.0011, liquidMat(0x8e1b16, 0.95), g, 0, 0, 0); X.dropS.visible = false; X.dropS.castShadow = false; X.dropS.renderOrder = 5;
  // --- cahier de TP
  const cah = rbox(0.2, 0.008, 0.26, 0.002, std(0x2c5f9e, 0.6), g, 0.68, 0.004, 0.06); cah.rotation.y = -0.1;
  pr(0.18, 0.24, cah, 0, 0.0045, 0, [{ t: "TP · Électrophorèse de l'hémoglobine", b: true, s: 0.04, y: 0.07 }, { t: "tampon pH 8,6 : Hb chargées −", s: 0.034, y: 0.15 }, { t: "elles migrent vers l'anode (+)", s: 0.034, y: 0.21 }, { t: "dépôt côté cathode (−)", b: true, s: 0.036, y: 0.29 }, { t: "chaîne β, acide aminé 6 :", s: 0.034, y: 0.38 }, { t: "HbA : Glu (charge −)", s: 0.034, y: 0.44 }, { t: "HbS : Val (sans charge)", s: 0.034, y: 0.5 }, { t: "GAG → GTG (brin non transcrit)", s: 0.032, y: 0.58 }, { t: "codon GAG → GUG : faux-sens", s: 0.032, y: 0.64 }, { t: "distance mesurée depuis les puits", b: true, s: 0.032, y: 0.73 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  glassEdges(g);
}

/* ------------------------------------------------------------ état physique */
const ST = {};
const sField = () => (ST.leads === "rev" ? -1 : 1) * (ST.gelRev ? -1 : 1); // +1 : les puits sont du côté de la cathode (−)
function current() { // intensité (mA) : le courant passe par le tampon dès que les électrodes trempent
  if (!ST.gen.on || !ST.leads || ST.vBuf < VDRY) return 0;
  return (ST.gen.U / 2500) * 1000 * clamp((hBuf(ST.vBuf) - CF) / (hBuf(300) - CF), 0, 1.6);
}
const migF = () => (ST.vBuf < VGEL ? 0.2 : ST.vBuf > VMAX ? 0.75 : 1); // gel mal recouvert ou tampon trop épais au-dessus
function compOf(k) { // composition en hémoglobines d'un échantillon (fractions)
  if (k === "A") return [{ t: "A", a: 1 }]; if (k === "S") return [{ t: "S", a: 1 }]; if (k === "AS") return [{ t: "A", a: 0.6 }, { t: "S", a: 0.4 }];
  return compOf(ST.Xg === "AA" ? "A" : ST.Xg === "SS" ? "S" : "AS");
}
function laneComp(i) { // ce qu'il y a réellement dans la piste i (dépôt, cône contaminé, débordement des puits voisins, lavage)
  const w = ST.wells[i], out = []; if (!w.s && !w.spillIn.length) return out;
  const add = (k, f) => compOf(k).forEach((c) => { const e = out.find((o) => o.t === c.t); if (e) e.a += c.a * f; else out.push({ t: c.t, a: c.a * f }); });
  const wash = w.washed ? 0.3 : 1;
  if (w.s) { add(w.s, Math.min(1.3, w.v / 2) * wash); w.extra.forEach((k) => add(k, 0.22 * wash)); }
  w.spillIn.forEach((k) => add(k, 0.3 * wash));
  return out;
}
function bandsOf(i) { // bandes de la piste i : position (mm depuis la ligne des puits, vers l'anode si le montage est juste), largeur, quantité
  const w = ST.wells[i]; return laneComp(i).map((c) => {
    const mu = c.t === "A" ? MU_A : MU_A * ST.rS, d = ST.kRun * mu * ST.mig + (ST.mig !== 0 ? ST.jit[i][c.t] : 0);
    const lost = d < -WELL + 0.4 || d > GELMM - WELL - 0.4;
    return { t: c.t, a: c.a, d, lost, wd: 1.5 + 0.03 * Math.abs(d) + (w.v > WCAP ? 1.6 : 0) + (w.washed ? 2 : 0) + (w.spillIn.length && !w.s ? 1 : 0) };
  });
}
function resetState() { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; }
  Object.assign(ST, { q: [], busy: false, ev: [], flags: {}, attempts: (ST.attempts || 0) + 1, demo: false, cur: null, guide: ST.guide == null ? true : ST.guide, clk: 0,
    gen: { on: false, U: 150 }, leads: null, lid: false, vBuf: 0, vTb: 500, vPo: 250, vBac: 0, gelAt: "home", gelRev: false,
    wells: [0, 1, 2, 3].map(() => ({ s: null, v: 0, n: 0, extra: [], spillIn: [], washed: false, dry: false })),
    pip: { vol: 2, tip: null, load: null, at: "home" }, bFlow: null, pFlow: null, rFlow: null, drip: null,
    runT: 0, runI: 0, noCurT: 0, mig: 0, migMax: 0, lidOffRun: false, lowRun: false, highRun: false, stain: 0, rinse: 0, stainAtPlate: null, meas: null,
    ans: { r: null, g: null, c: null }, miss: { r: 0, g: 0, c: 0 }, tblShown: false, camNext: null,
    kRun: 1 + (Math.random() - 0.5) * 0.08, rS: 0.68 + Math.random() * 0.04, Xg: ["AA", "SS", "AS"][Math.floor(Math.random() * 3)],
    jit: [0, 1, 2, 3].map(() => ({ A: (Math.random() - 0.5) * 0.8, S: (Math.random() - 0.5) * 0.8 })) });
  if (!X.gen) return;
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); }
  for (const o of [X.tb, X.po]) { const cp = o.userData.cap, u = cp.userData; if (u.off) { u.par.attach(cp); cp.position.copy(u.p); cp.rotation.copy(u.r); u.off = false; } }
  SK.forEach((k) => X.tubes[k].userData.cap.rotation.set(0, 0, 0));
  X.plugR.position.set(CV.x + 0.02, 0.0045, CV.z + 0.13); X.plugR.rotation.set(0, 0.3, 0); X.plugB.position.set(CV.x - 0.03, 0.0045, CV.z + 0.135); X.plugB.rotation.set(0, -0.2, 0); X.cabKey = "";
  for (const m of [X.arcB, X.arcP, X.arcW, X.arcS, X.dropS, X.tbNeck, X.poNeck, X.cone, X.tipLiq]) m.visible = false;
  if (L.ctl) L.ctl.enabled = true; X.gtex.key = "";
  $("#events").innerHTML = ""; renderTable();
}

/* ------------------------------------------------------------ explications */
const WHY = {
  principe: `<p>L'<b>électrophorèse</b> sépare des molécules chargées dans un champ électrique. Dans un tampon de <b>pH ≈ 8,6</b>, les hémoglobines portent une charge globale <b>négative</b> : elles migrent de la cathode (−) vers l'<b>anode (+)</b>. Plus une molécule porte de charges négatives, plus elle va loin pendant le même temps.</p><p class="eq">dépôt côté cathode (−) → migration vers l'anode (+)</p>`,
  tampon: `<p>Le <b>tampon de pH 8,6</b> conduit le courant et fixe le pH, donc la charge des hémoglobines. Il doit <b>recouvrir le gel</b> de quelques millimètres (entre les traits MIN et MAX) et faire tremper les deux électrodes.</p>`,
  noBuf: `<p><b>Pas de tampon (ou trop peu)</b> : les électrodes ne trempent pas, le courant ne passe pas (0 mA) et <b>rien ne migre</b>. Un gel qui n'est pas recouvert conduit mal, chauffe et se dessèche : la migration est très lente.</p>`,
  highBuf: `<p><b>Tampon au-dessus du trait MAX</b> : la couche de tampon au-dessus du gel laisse passer une grande partie du courant, qui ne traverse plus le gel ; la migration est plus lente et la cuve chauffe.</p>`,
  wash: `<p><b>Tampon versé après les dépôts</b> : le flot de tampon chasse les échantillons hors des puits ; il en reste peu, les bandes sont pâles et étalées. On remplit la cuve <b>avant</b> de déposer, puis on dépose sous le tampon.</p>`,
  gel: `<p>Le <b>gel</b> est posé dans la cuve, <b>puits du côté de la cathode (borne noire, −)</b> : les hémoglobines, chargées négativement, partent des puits et traversent tout le gel vers l'anode (+).</p>`,
  gelRev: `<p><b>Puits du côté de l'anode (+)</b> : les hémoglobines, attirées par l'anode toute proche, sortent du gel en quelques minutes et se perdent dans le tampon. Rien ne traverse le gel : il n'y a <b>aucune bande à lire</b>.</p>`,
  leads: `<p>On relie les <b>bornes de même couleur</b> : fil rouge de la borne + du générateur à la borne rouge (+, anode) de la cuve, fil noir de la borne − à la borne noire (−, cathode), du côté des puits.</p>`,
  leadsRev: `<p><b>Fils croisés</b> : la borne côté puits devient l'anode. Les hémoglobines quittent les puits par le bord le plus proche et sortent du gel : rien ne migre à travers le gel vers l'autre électrode, il n'y a aucune bande à lire.</p>`,
  pip: `<p>La <b>micropipette</b> prélève un petit volume réglé (2 µL). Le puits ne contient que 5 µL environ : on règle le volume avant de prélever et on <b>change de cône</b> pour chaque échantillon.</p>`,
  cone: `<p>Un <b>cône neuf</b> pour chaque échantillon : un cône déjà utilisé garde un peu de l'échantillon précédent, qui serait déposé dans le puits suivant (contamination).</p>`,
  depot: `<p>On dépose l'échantillon <b>au fond du puits</b>, pointe du cône juste au-dessus, sans percer le gel. Chaque puits reçoit un seul échantillon ; on note dans quel puits va chaque échantillon (1 : sain, 2 : malade, 3 : porteur des deux allèles, 4 : X).</p>`,
  over: `<p><b>Puits débordé</b> : 10 µL dans un puits de 5 µL. L'excès coule sur le gel et dans les puits voisins : les bandes sont larges et une piste voisine reçoit un peu de cet échantillon. On règle la micropipette sur 2 µL.</p>`,
  contam: `<p><b>Cône non changé</b> : le cône garde une trace de l'échantillon précédent. Une bande en trop, faible, apparaît dans la piste : on peut croire que l'échantillon contient les deux hémoglobines.</p>`,
  dbl: `<p><b>Deux dépôts dans le même puits</b> : le puits déborde et la piste mélange deux échantillons ; on ne peut plus l'attribuer à une seule personne.</p>`,
  lid: `<p>Le <b>couvercle</b> se pose avant d'allumer le générateur et ne s'enlève qu'après l'avoir éteint : la tension est élevée (plus de 100 V) et le tampon conduit le courant.</p>`,
  secu: `<p><b>Sécurité</b> : on ne touche jamais la cuve, le gel ou le tampon générateur allumé (100 à 150 V). On éteint, puis on ouvre.</p>`,
  gen: `<p>Le <b>générateur de courant continu</b> impose une tension (150 V) entre les électrodes. L'ampèremètre indique alors 40 à 60 mA : le courant passe dans le tampon et le gel, les hémoglobines migrent. Des bulles de gaz apparaissent sur les électrodes.</p>`,
  noCur: `<p><b>0 mA</b> : aucun courant ne traverse la cuve. Il manque le tampon, ou un fil n'est pas branché. Sans courant, rien ne migre.</p>`,
  migration: `<p>Pendant la migration, les hémoglobines (rouges) quittent les puits et avancent vers l'anode. Après <b>≈ 30 min sous 150 V</b> (temps accéléré ici), HbA et HbS sont assez séparées pour être mesurées. La distance parcourue est proportionnelle à la tension et à la durée.</p>`,
  court: `<p><b>Migration trop courte</b> : les bandes ont peu avancé ; HbA et HbS ne sont séparées que de quelques millimètres (elles peuvent se confondre dans la piste 3). On ne distingue plus sûrement une seule bande de deux.</p>`,
  long: `<p><b>Migration trop longue</b> : les hémoglobines les plus rapides atteignent le bout du gel et passent dans le tampon : la bande de HbA disparaît, la comparaison est impossible.</p>`,
  ponceau: `<p>Le <b>rouge Ponceau S</b> colore les protéines : les hémoglobines, déjà rouges mais pâles dans le gel, deviennent des bandes rouges nettes. Le gel reste ≈ 5 min dans le colorant (temps accéléré).</p>`,
  stainShort: `<p><b>Coloration trop courte</b> : le colorant n'a pas eu le temps de pénétrer ; les bandes sont pâles et leurs bords mal définis, la mesure est imprécise.</p>`,
  rincage: `<p>Le <b>rinçage</b> à l'eau distillée enlève le colorant qui n'est pas fixé aux protéines : le fond du gel redevient clair et seules les bandes restent rouges.</p>`,
  noRinse: `<p><b>Gel non rincé</b> : le fond reste rose, le contour des bandes se voit mal ; la distance mesurée est moins précise.</p>`,
  mesure: `<p>On mesure la <b>distance de migration</b> de chaque bande <b>depuis la ligne des puits</b> (point de départ) jusqu'au milieu de la bande, au demi-millimètre.</p><p class="eq">d = distance (puits → milieu de la bande)</p>`,
  bord: `<p><b>Distance mesurée depuis le bord du gel</b> : on ajoute à chaque mesure les 6 mm qui séparent le bord de la ligne des puits. Les distances sont toutes trop grandes et le rapport d(HbS) ÷ d(HbA) est faussé.</p>`,
  rapport: `<p>On compare les deux hémoglobines par le rapport des distances parcourues pendant le même temps :</p><p class="eq">rapport = d(HbS) ÷ d(HbA)</p><p>Il est inférieur à 1 : HbS migre moins loin que HbA.</p>`,
  genotype: `<p>On compare la piste de l'échantillon X aux pistes témoins : une seule bande au niveau de HbA → personne saine (HbA//HbA) ; une seule bande au niveau de HbS → personne malade (HbS//HbS) ; deux bandes, au niveau de HbA et de HbS → personne porteuse des deux allèles (HbA//HbS).</p>`,
  charge: `<p>HbS ne diffère de HbA que par <b>un acide aminé</b>, le 6ᵉ de la chaîne β : la <b>valine</b> (sans charge) remplace l'<b>acide glutamique</b> (chargé négativement). Brin non transcrit du gène : GAG → GTG ; codon de l'ARNm : <b>GAG → GUG</b> (substitution, mutation faux-sens). HbS porte donc moins de charges négatives : elle migre <b>moins loin</b> vers l'anode.</p><p class="eq">allèle muté → HbS (Val en 6) → moins de charges − → migration plus courte</p>`,
  bilan: `<p>L'électrophorèse montre au niveau moléculaire la différence entre HbA et HbS : un seul acide aminé change (Glu → Val en position 6 de la chaîne β), la charge de la protéine change, sa migration aussi. C'est le <b>phénotype moléculaire</b> de la drépanocytose : allèle muté → protéine modifiée → caractère (relation gène – protéine – caractère).</p>`,
};
const TOOL_HELP = [
  ["Générateur de courant continu", "Marche / arrêt, tension 100 ou 150 V. Affiche la tension (V), le courant (mA) et la durée de la migration (temps accéléré ×60)."],
  ["Cuve d'électrophorèse", "Électrodes de platine aux deux bouts : borne noire (−, cathode) à gauche, borne rouge (+, anode) à droite. Traits MIN et MAX pour le tampon."],
  ["Gel et tampon", "Gel de 80 mm, 4 puits à 6 mm du bord. Tampon pH 8,6 (Tris – borate – EDTA) qui doit recouvrir le gel."],
  ["Micropipette et cônes", "Volume réglable (2 ou 10 µL), un cône neuf par échantillon, cône usagé à la poubelle."],
  ["Échantillons", "Hémoglobine de 1 : personne saine (HbA//HbA), 2 : malade (HbS//HbS), 3 : porteuse des deux allèles (HbA//HbS), 4 : X inconnu."],
  ["Coloration et lecture", "Rouge Ponceau S dans le bac (≈ 5 min), rinçage à la pissette, plaque blanche, règle graduée en mm (mesure depuis la ligne des puits)."],
];
const clkTxt = () => { const s = Math.floor(ST.clk); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${clkTxt()}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3400); }

/* ------------------------------------------------------------ caméra, guide */
const CAMS = { wide: { p: [-0.02, 0.6, 0.92], t: [-0.02, 0.06, -0.05] }, gen: { p: [-0.53, 0.28, 0.33], t: [-0.55, 0.08, -0.1] },
  cuve: { p: [CV.x + 0.01, 0.3, CV.z + 0.3], t: [CV.x, 0.02, CV.z] }, gelv: { p: [CV.x, 0.25, CV.z + 0.17], t: [CV.x, 0.0, CV.z - 0.01] },
  depot: { p: [CV.x - 0.02, 0.2, CV.z + 0.16], t: [CV.x - 0.03, 0.01, CV.z] }, rack: { p: [RK.x + 0.06, 0.26, RK.z + 0.33], t: [RK.x + 0.08, 0.04, RK.z - 0.02] },
  bac: { p: [BAC.x + 0.1, 0.33, BAC.z + 0.22], t: [BAC.x - 0.03, 0.02, BAC.z] }, plaque: { p: [PL.x + 0.035, 0.25, PL.z + 0.075], t: [PL.x + 0.035, 0.004, PL.z + 0.008] },
  gelh: { p: [GH.x, 0.24, GH.z + 0.25], t: [GH.x - 0.05, 0.01, GH.z - 0.04] } };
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
const isBusy = () => ST.busy || ST.q.length > 0 || !!ST.bFlow || !!ST.pFlow || !!ST.rFlow || !!ST.drip;
const busyToast = () => { toast("Attends la fin du geste."); return true; };
const anyDep = () => ST.wells.some((w) => w.s);
const tipFor = (k) => ST.pip.tip === "new" || ST.pip.tip === k;
function suggestAll() {
  const deps = anyDep(), gelT = ST.gelAt === "tank", run = ST.runT > 0;
  if (!run) {
    if (ST.vBuf < VMIN && !deps) __step({ on: "tampon", k: "Tampon", t: "Verse le tampon pH 8,6 dans la cuve jusqu'au trait MIN (maintiens le bouton) : il doit recouvrir le gel.", why: "tampon", cam: "cuve", v: Math.round(ST.vBuf) + " mL" });
    if (ST.gelAt === "home") __step({ on: "gel", k: "Gel", t: "Place le gel dans la cuve, puits du côté de la borne noire (−, cathode).", why: "gel", cam: "cuve" });
    if (gelT && ST.gelRev && !deps) __step({ on: "gel", k: "Gel", t: "Regarde où sont les puits par rapport aux bornes avant de déposer.", why: "gel", cam: "depot" });
    if ((gelT || ST.gelAt === "home") && ST.wells.some((w) => !w.s)) { // les quatre dépôts en un seul geste (simplification demandée par l'enseignant)
      if (ST.lid) __step({ on: "lid", k: "Couvercle", t: "Enlève le couvercle pour déposer les échantillons.", why: "lid", cam: "cuve" });
      __step({ on: "pip", k: "Dépôts", t: "Clique sur la micropipette : « Déposer les 4 échantillons » (2 µL, un cône neuf pour chacun, puits 1 à 4).", why: "depot", cam: "rack" });
    }
    if (!ST.lid) __step({ on: "lid", k: "Couvercle", t: "Pose le couvercle sur la cuve avant de mettre sous tension.", why: "lid", cam: "cuve" });
    if (ST.leads !== "ok") __step({ on: "fils", k: "Branchement", t: "Branche les fils : rouge de la borne + du générateur à la borne rouge (+) de la cuve, noir à la borne noire (−).", why: "leads", cam: "cuve" });
  }
  if (ST.gen.on) __step({ on: "gen", k: "Migration", t: "Laisse migrer environ 30 minutes (temps accéléré), puis éteins le générateur.", why: "migration", cam: "gelv", v: clkM(ST.runT) });
  else if (!run) __step({ on: "gen", k: "Migration", t: "Allume le générateur sous 150 V : les hémoglobines migrent vers l'anode (+).", why: "gen", cam: "gen", v: ST.gen.U + " V" });
  if (run && !ST.gen.on) {
    if (ST.gelAt === "tank" || (ST.gelAt === "bac" && ST.stain < 0.98)) {
      if (ST.vBac < 20) __step({ on: "ponceau", k: "Coloration", t: "Verse le rouge Ponceau dans le bac de coloration.", why: "ponceau", cam: "bac" });
      if (ST.gelAt === "tank") { if (ST.lid) __step({ on: "lid", k: "Couvercle", t: "Générateur éteint : enlève le couvercle.", why: "lid", cam: "cuve" }); __step({ on: "gel", k: "Coloration", t: "Sors le gel de la cuve et plonge-le dans le colorant.", why: "ponceau", cam: "bac" }); }
      else __step({ on: "bac", k: "Coloration", t: "Laisse le gel environ 5 minutes dans le colorant (temps accéléré).", why: "ponceau", cam: "bac", v: Math.round(ST.stain * 100) + " %" });
    }
    if (ST.gelAt === "bac" && ST.stain >= 0.98) __step({ on: "gel", k: "Rinçage", t: "Sors le gel du colorant et pose-le sur la plaque blanche.", why: "rincage", cam: "plaque" });
    if (ST.gelAt === "plate" && ST.rinse < 0.95) __step({ on: "pissette", k: "Rinçage", t: "Rince le gel à l'eau distillée : le fond se décolore, les bandes restent rouges.", why: "rincage", cam: "plaque" });
    if (ST.gelAt === "plate" && !ST.meas) __step({ on: "regle", k: "Mesure", t: "Mesure à la règle la distance de chaque bande depuis la ligne des puits.", why: "mesure", cam: "plaque" });
    if (ST.meas) {
      if (ST.ans.r == null) __step({ on: "plaque", k: "Exploitation", t: "Dans le tableau, calcule le rapport d(HbS) ÷ d(HbA) (pistes 2 et 1, 2 chiffres après la virgule).", why: "rapport", cam: "plaque" });
      else if (ST.ans.g == null) __step({ on: "plaque", k: "Exploitation", t: "Compare la piste 4 aux témoins et choisis le génotype de X dans le tableau.", why: "genotype", cam: "plaque" });
      else if (ST.ans.c == null) __step({ on: "plaque", k: "Exploitation", t: "Explique dans le tableau pourquoi HbS migre moins loin que HbA.", why: "charge", cam: "plaque" });
    }
  }
  { __step({ on: "plaque", k: "Bilan", t: "Clique sur Évaluer pour le bilan de ton électrophorèse.", why: "bilan", cam: "wide" }); }
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !ST.runT;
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
const homeOf = (n) => { const t = TOOLS[n]; return { to: [t.home.x, t.home.y, t.home.z], rot: [t.homeRot.x, t.homeRot.y, t.homeRot.z] }; };
function capOff(cap, spot) {
  const u = cap.userData; if (u.off) return; u.off = true;
  go(cap, [
    { pre: () => { u.par = cap.parent; u.p = cap.position.clone(); u.r = cap.rotation.clone(); L.g.attach(cap); }, to: () => cap.position.clone().add(new THREE.Vector3(0, 0.026, 0)).toArray(), rot: () => [cap.rotation.x, cap.rotation.y - 4 * Math.PI, cap.rotation.z], dur: 0.7, up: 0 },
    { to: spot, rot: () => [Math.PI, cap.rotation.y, 0], dur: 0.55, up: 0.05 },
  ]);
}
function capOn(cap) {
  const u = cap.userData; if (!u.off) return;
  const target = (dy) => () => { const v = u.par.localToWorld(u.p.clone()); L.g.worldToLocal(v); v.y += dy; return v.toArray(); };
  go(cap, [
    { to: target(0.026), rot: () => [0, cap.rotation.y, 0], dur: 0.55, up: 0.05 },
    { to: target(0), rot: () => [0, cap.rotation.y + 4 * Math.PI, 0], dur: 0.7, up: 0, at: () => { u.par.attach(cap); cap.position.copy(u.p); cap.rotation.copy(u.r); u.off = false; } },
  ]);
}
function arcPour(m, a, b, r = 0.0016, k = 0.3, dir = null) {
  const c = dir ? a.clone().add(dir.clone().multiplyScalar(a.distanceTo(b) * k)) : new THREE.Vector3(a.x + (b.x - a.x) * k, a.y, a.z + (b.z - a.z) * k);
  if (m.geometry) m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, c, b), 20, r, 8, false); m.visible = true;
}
async function waitC(cond) { while (!cond()) { if (ST.demo) await demoTick(); else await new Promise((r) => setTimeout(r, 50)); } }
const hot = () => { if (!ST.gen.on) return false; toast("Éteins d'abord le générateur : on ne touche jamais une cuve sous tension.", "bad"); once("hot", "warn", "Geste refusé : la cuve est sous tension (générateur allumé).", "secu"); return true; };
const wellPos = (i) => gpos(X.gel, [lx(WELL), GT, lz(LANES[i])]);

/* ------------------------------------------------------------ tampon : versement maintenu dans la cuve */
const BUF_AT = () => new THREE.Vector3(CV.x + 0.088, 0.1, CV.z + 0.01);
function startBuf() {
  const F0 = ST.bFlow; if (F0) { if (!F0.back) { F0.on = true; F0.idle = 0; L.ctl.enabled = false; } else busyToast(); return; }
  if (isBusy()) return busyToast(); if (hot()) return;
  if (ST.lid) return toast("Enlève d'abord le couvercle de la cuve.", "bad");
  if (ST.vTb < 5) return toast("Le flacon de tampon est vide.");
  if (ST.vBuf >= VFULL - 2) return toast("La cuve est pleine.");
  const b = X.tb, th = 1.95, A = BUF_AT(), P = pose(A.x, A.y, A.z, th, TBH); L.ctl.enabled = false;
  ST.bFlow = { on: true, ready: false, back: false, idle: 0, k: 0, short: 0, V0: ST.vBuf };
  showProduct(b, camPour(new THREE.Vector3(CV.x + 0.06, 0.04, CV.z), 1.25), b, null, 0.55, 0);
  capOff(b.userData.cap, [TB.x + 0.065, 0.011, TB.z + 0.06]);
  go(b, [{ to: [TB.x, 0.3, TB.z + 0.04], dur: 0.8, up: 0.02 }, { to: P, rot: [0, 0, th], dur: 0.8, up: 0, at: () => { if (ST.bFlow) ST.bFlow.ready = true; X.tbNeck.visible = true; } }]);
}
function stopBuf() { const F = ST.bFlow; if (!F || !F.on) return; F.on = false; F.idle = 1.4; L.ctl.enabled = true; if (!F.ready) { F.short = 0.45; toast("Garde le bouton appuyé : le tampon coule tant que tu maintiens.", ""); } }
async function autoBuf(target = 300) { if (ST.vBuf >= target - 10) return; startBuf(); await waitC(() => !ST.bFlow || ST.vBuf >= target - 9 || !ST.bFlow.on); stopBuf(); await waitC(() => !isBusy()); }
function bufAdded(V0) { // fin du versement : conséquences
  const V = ST.vBuf; log(V < VMIN ? "warn" : V > VMAX ? "warn" : "good", "Tampon pH 8,6 versé dans la cuve : " + Math.round(V) + " mL" + (V < VMIN ? " (sous le trait MIN)." : V > VMAX ? " (au-dessus du trait MAX)." : " (entre MIN et MAX)."), V < VMIN ? "noBuf" : V > VMAX ? "highBuf" : "tampon");
}

/* ------------------------------------------------------------ gel */
function moveGel(to, rot, atEnd, look1) {
  const gl = X.gel, p0 = gl.position;
  go(gl, [{ to: [p0.x, 0.12, p0.z], dur: 0.5, up: 0 }, { to: [to[0], 0.12, to[2]], rot, dur: 1.0, up: 0.02 }, { to, rot, dur: 0.6, up: 0, at: atEnd }]);
  if (look1) look(look1);
}
function placeGel(rev) {
  if (isBusy()) return busyToast(); if (hot()) return;
  if (ST.gelAt !== "home") return;
  if (ST.lid) return toast("Enlève d'abord le couvercle de la cuve.", "bad");
  moveGel([CV.x, CF, CV.z], [0, rev ? Math.PI : 0, 0], () => { ST.gelAt = "tank"; ST.gelRev = rev; if (rev) log("warn", "Gel posé dans la cuve, puits du côté de la borne rouge (+, anode).", "gelRev"); else log("good", "Gel posé dans la cuve, puits du côté de la borne noire (−, cathode).", "gel"); }, "cuve");
}
function gelHome() {
  if (isBusy()) return busyToast(); if (hot()) return; if (ST.lid) return toast("Enlève d'abord le couvercle de la cuve.", "bad");
  moveGel([GH.x, 0.006, GH.z], [0, 0, 0], () => { ST.gelAt = "home"; ST.gelRev = false; log("info", "Gel ressorti de la cuve et reposé sur son plateau.", "gel"); }, "gelh");
}
function gelToBac() {
  if (isBusy()) return busyToast(); if (hot()) return;
  if (ST.lid) return toast("Enlève d'abord le couvercle de la cuve.", "bad");
  if (ST.vBac < 20) return toast("Verse d'abord le rouge Ponceau dans le bac de coloration.", "bad");
  moveGel([BAC.x, 0.004, BAC.z], () => [0, X.gel.rotation.y, 0], () => { ST.gelAt = "bac"; log("info", "Gel plongé dans le rouge Ponceau (coloration ≈ 5 min, temps accéléré).", "ponceau"); }, "bac");
}
function gelToPlate() {
  if (isBusy()) return busyToast(); if (hot()) return;
  if (ST.gelAt === "tank" && ST.lid) return toast("Enlève d'abord le couvercle de la cuve.", "bad");
  const from = ST.gelAt;
  moveGel([PL.x, 0.008, PL.z], () => [0, X.gel.rotation.y, 0], () => { ST.gelAt = "plate"; ST.stainAtPlate = ST.stain;
    if (from === "tank") log("warn", "Gel posé sur la plaque sans coloration : les bandes sont pâles.", "ponceau");
    else log(ST.stain < 0.8 ? "warn" : "good", "Gel sorti du colorant et posé sur la plaque blanche" + (ST.stain < 0.8 ? " : coloration incomplète." : "."), ST.stain < 0.8 ? "stainShort" : "ponceau"); }, "plaque");
}

/* ------------------------------------------------------------ couvercle, fils, générateur */
function doLid(on) {
  if (isBusy()) return busyToast(); if (!on && hot()) return; if (ST.lid === on) return;
  look("cuve"); const L1 = X.lid;
  go(L1, [{ to: [L1.position.x, 0.12, L1.position.z], dur: 0.5, up: 0 }, { to: on ? [CV.x, 0.12, CV.z] : [CV.x + 0.02, 0.12, CV.z - 0.27], dur: 0.8, up: 0 }, { to: on ? [CV.x, CH + 0.002, CV.z] : [CV.x + 0.02, 0.003, CV.z - 0.27], dur: 0.5, up: 0, at: () => { ST.lid = on; log("info", on ? "Couvercle posé sur la cuve." : "Couvercle enlevé.", "lid"); } }]);
}
const SOCK = (s) => [CV.x + s * 0.112, CH - 0.02, CV.z + CD / 2 + 0.017]; // devant la borne (s = −1 : noire, +1 : rouge)
function doLeads(m) {
  if (isBusy()) return busyToast(); if (ST.leads === m) return; if (ST.gen.on && m !== null) return hot();
  look("cuve"); const tR = m === "ok" ? SOCK(1) : m === "rev" ? SOCK(-1) : [CV.x + 0.02, 0.0045, CV.z + 0.13], tB = m === "ok" ? SOCK(-1) : m === "rev" ? SOCK(1) : [CV.x - 0.03, 0.0045, CV.z + 0.135];
  const rr = m ? [0, 0, 0] : [0, 0.3, 0], rb = m ? [0, 0, 0] : [0, -0.2, 0];
  go(X.plugR, [{ to: tR, rot: rr, dur: 0.9, up: 0.05, pre: () => { ST.leads = null; } }]); go(X.plugB, [{ to: tB, rot: rb, dur: 0.9, up: 0.05 }]);
  later(() => { ST.leads = m; if (m === "ok") log("good", "Fils branchés : rouge sur la borne rouge (+, anode), noir sur la borne noire (−, cathode).", "leads"); else if (m === "rev") log("warn", "Fils branchés croisés : rouge sur la borne noire, noir sur la borne rouge.", "leadsRev"); else log("info", "Fils débranchés.", "leads"); });
}
function doGen(on) {
  if (isBusy()) return busyToast(); look(on ? "gelv" : "gen");
  later(() => { ST.gen.on = on;
    if (on) { log("good", "Générateur allumé : U = " + ST.gen.U + " V.", "gen"); if (!ST.lid) { ST.lidOffRun = true; log("warn", "Générateur allumé sans couvercle sur la cuve : danger, haute tension.", "secu"); } if (!anyDep()) log("warn", "Aucun échantillon déposé : il n'y aura rien à séparer.", "depot"); }
    else log("info", "Générateur éteint après " + clkM(ST.runT) + " de migration.", ST.runT < 20 ? "court" : "migration");
  }, 0.35);
}
function setU(U) { if (isBusy()) return busyToast(); look("gen"); later(() => { ST.gen.U = U; log("info", "Tension réglée : U = " + U + " V.", "gen"); }, 0.5); }

/* ------------------------------------------------------------ micropipette : volume, cônes, dépôts */
function pipAt(where, atEnd) { // la micropipette sort de son support, va au-dessus d'un point, et peut y descendre
  const P = X.pip, st = ST.pip.at === "home" ? [{ to: [PIPH.x, 0.22, PIPH.z], dur: 0.6, up: 0 }] : [];
  ST.pip.at = "air"; go(P, [...st, { to: [where[0], 0.22, where[2]], dur: 0.9, up: 0.02 }]); if (atEnd) later(atEnd);
}
function pipHome(atEnd) { const P = X.pip; go(P, [{ to: () => [P.position.x, 0.22, P.position.z], dur: 0.4, up: 0 }, { to: [PIPH.x, 0.22, PIPH.z], dur: 0.9, up: 0.02 }, { to: [PIPH.x, 0.03, PIPH.z], dur: 0.6, up: 0, at: () => { ST.pip.at = "home"; if (atEnd) atEnd(); } }]); }
function setVol(v) { if (isBusy()) return busyToast(); if (ST.pip.load) return toast("La micropipette est chargée : dépose d'abord.", "bad"); look("rack"); later(() => { ST.pip.vol = v; log(v > WCAP ? "warn" : "info", "Micropipette réglée sur " + v + " µL.", v > WCAP ? "over" : "pip"); }, 0.6); }
function newTip() {
  if (isBusy()) return busyToast(); if (ST.pip.tip) return toast("Il y a déjà un cône sur la micropipette : jette-le d'abord à la poubelle.", "bad");
  look("rack"); const P = X.pip;
  pipAt([CONE.x, 0, CONE.z]); go(P, [{ to: [CONE.x, 0.042, CONE.z], dur: 0.6, up: 0, at: () => { X.cone.visible = true; ST.pip.tip = "new"; } }, { to: [CONE.x, 0.22, CONE.z], dur: 0.5, up: 0 }]);
  pipHome(() => log("good", "Cône neuf placé sur la micropipette.", "cone"));
}
function ejectTip() {
  if (isBusy()) return busyToast(); if (!ST.pip.tip) return toast("Il n'y a pas de cône sur la micropipette.");
  look("rack"); const P = X.pip;
  pipAt([BIN.x, 0, BIN.z]); go(P, [{ to: [BIN.x, 0.1, BIN.z], dur: 0.5, up: 0, at: () => { X.cone.visible = false; X.tipLiq.visible = false; ST.pip.tip = null; ST.pip.load = null; } }]);
  pipHome(() => log("info", "Cône usagé jeté à la poubelle à cônes.", "cone"));
}
function deposit(k, i) {
  if (isBusy()) return busyToast(); if (hot()) return;
  if (ST.gelAt !== "tank") return toast("Place d'abord le gel dans la cuve : les puits sont dans le gel.", "bad");
  if (ST.lid) return toast("Enlève d'abord le couvercle de la cuve.", "bad");
  if (!ST.pip.tip) return toast("Mets d'abord un cône neuf sur la micropipette.", "bad");
  const t = X.tubes[k], cp = t.userData.cap, P = X.pip, tp = t.position, wp = wellPos(i), vol = ST.pip.vol;
  const prev = ST.pip.tip !== "new" && ST.pip.tip !== k ? ST.pip.tip : null;
  showProduct(t, { p: [wp.x - 0.015, 0.125, wp.z + 0.105], t: [wp.x + 0.012, 0.004, wp.z - 0.004] }, P, 0, 0.4, 0.8); // gros plan sur le puits pendant le dépôt
  go(cp, [{ rot: [-2.3, 0, 0], dur: 0.35, up: 0 }]);
  pipAt([tp.x, 0, tp.z]);
  go(P, [{ to: [tp.x, 0.012, tp.z], dur: 0.6, up: 0, at: () => { ST.pip.load = { k, v: vol, prev }; ST.pip.tip = k; X.tipLiq.visible = true; X.tipLiq.scale.set(1, vol > WCAP ? 2.2 : 1, 1); } }, { to: [tp.x, 0.22, tp.z], dur: 0.5, up: 0 }]);
  go(cp, [{ rot: [0, 0, 0], dur: 0.3, up: 0 }]);
  go(P, [{ to: [wp.x, 0.17, wp.z], dur: 1.1, up: 0.02 }, { to: [wp.x, wp.y + 0.0025, wp.z], dur: 0.6, up: 0, at: () => { ST.drip = { t: 0, dur: vol > WCAP ? 1.3 : 0.8, i }; } }]);
}
function applyDeposit(i) { // le contenu du cône passe dans le puits i
  const ld = ST.pip.load; if (!ld) return; ST.pip.load = null; X.tipLiq.visible = false;
  const w = ST.wells[i], had = w.s; w.n++; w.v += ld.v; if (ST.vBuf < VGEL) w.dry = true;
  if (!had) w.s = ld.k; else if (had !== ld.k) w.extra.push(ld.k);
  if (ld.prev && !w.extra.includes(ld.prev) && ld.prev !== w.s) w.extra.push(ld.prev);
  const nm = "échantillon " + SAMP[ld.k].n + " (" + SAMP[ld.k].t + ")";
  if (had) log("bad", "Deuxième dépôt dans le puits " + (i + 1) + " : il contient déjà l'échantillon " + SAMP[had].n + ".", "dbl");
  else log(ld.prev || ld.v > WCAP ? "warn" : "good", ld.v + " µL de l'" + nm + " déposés dans le puits " + (i + 1) + (ld.prev ? ", avec le cône de l'échantillon " + SAMP[ld.prev].n + "." : "."), ld.prev ? "contam" : ld.v > WCAP ? "over" : "depot");
  if (w.v > WCAP) { [i - 1, i + 1].forEach((j) => { if (j >= 0 && j < 4 && !ST.wells[j].spillIn.includes(w.s)) ST.wells[j].spillIn.push(w.s); }); once("over" + i, "bad", "Le puits " + (i + 1) + " déborde (" + w.v + " µL pour 5 µL) : l'échantillon coule vers les puits voisins.", "over"); }
}

/* ------------------------------------------------------------ coloration : rouge Ponceau dans le bac (volume fixe, versé comme un vrai flacon) */
function pourPonceau() {
  if (isBusy()) return busyToast(); if (ST.vBac >= 20) return toast("Le bac contient déjà le colorant.");
  const b = X.po, th = -1.95, A = new THREE.Vector3(BAC.x - 0.035, 0.085, BAC.z), P = pose(A.x, A.y, A.z, th, POH);
  ST.pFlow = { ready: false, back: false, V: 0, k: 0 };
  showProduct(b, camPour(new THREE.Vector3(BAC.x - 0.03, 0.02, BAC.z), 1.1), b, null, 0.55, 0.8);
  capOff(b.userData.cap, [PO.x - 0.06, 0.01, PO.z + 0.06]);
  go(b, [{ to: [PO.x, 0.26, PO.z + 0.03], dur: 0.8, up: 0.02 }, { to: P, rot: [0, 0, th], dur: 0.9, up: 0, at: () => { if (ST.pFlow) ST.pFlow.ready = true; X.poNeck.visible = true; } }]);
}
function doRinse() {
  if (isBusy()) return busyToast(); if (ST.gelAt !== "plate") return toast("Pose d'abord le gel sur la plaque blanche.", "bad");
  const ps = X.pis; showProduct(ps, CAMS.plaque, ps, 0, 0.5, 0.6);
  go(ps, [{ to: [PIS.x, 0.2, PIS.z], dur: 0.6, up: 0 }, { to: [PL.x + 0.13, 0.11, PL.z - 0.02], rot: [0, Math.PI, -0.3], dur: 1.3, up: 0.03, at: () => { ST.rFlow = { t: 0, dur: 2.4 }; } }]);
}

/* ------------------------------------------------------------ mesure à la règle */
function measure(ref) {
  if (isBusy()) return busyToast(); if (ST.gelAt !== "plate") return toast("Pose d'abord le gel coloré sur la plaque blanche.", "bad");
  if (Math.max(ST.stain, 0) < 0.3) return toast("Les bandes sont trop pâles pour être mesurées : colore d'abord le gel au rouge Ponceau.", "bad");
  look("plaque"); const rg = X.regle, rev = ST.gelRev, x0 = gpos(X.gel, [lx(ref === "bord" ? 0 : WELL), 0, 0]).x, z = PL.z + GWD / 2 + 0.014;
  const u0 = RULER_MM(0) * RL - RL / 2; // abscisse du zéro sur la règle (repère de la règle)
  const rx = rev ? x0 + u0 : x0 - u0, rot = rev ? [0, Math.PI, 0] : [0, 0, 0];
  go(rg, [{ to: [rg.position.x, 0.03, rg.position.z], dur: 0.4, up: 0 }, { to: [rx, 0.03, z], rot, dur: 0.9, up: 0 }, { to: [rx, 0.0095, z], dur: 0.4, up: 0, at: () => {
    const noise = ST.rinse > 0.9 ? 0.25 : 0.9, off = ref === "bord" ? WELL : 0;
    const lanes = [0, 1, 2, 3].map((i) => { const vis = bandsOf(i).filter((b) => !b.lost && b.d > 0.6 && b.a >= 0.08).sort((a, b) => b.d - a.d), out = [];
      vis.forEach((b) => { const o = out.find((q) => Math.abs(q.d - b.d) < 1.6); if (o) { o.d = (o.d * o.a + b.d * b.a) / (o.a + b.a); o.a += b.a; o.ts.push(b.t); } else out.push({ d: b.d, a: b.a, ts: [b.t] }); });
      return out.map((b) => ({ v: Math.round((b.d + off + (Math.random() - 0.5) * 2 * noise) * 2) / 2, ts: b.ts, a: b.a })); });
    ST.meas = { ref, lanes, rinse: ST.rinse, stain: ST.stain }; ST.ans.r = ST.ans.g = ST.ans.c = null;
    log(ref === "bord" ? "warn" : "good", "Distances mesurées " + (ref === "bord" ? "depuis le bord du gel" : "depuis la ligne des puits") + " : " + lanes.map((l, i) => "piste " + (i + 1) + " : " + (l.length ? l.map((b) => fmm(b.v)).join(" et ") : "aucune bande")).join(" ; ") + ".", ref === "bord" ? "bord" : "mesure");
    showTable(); renderTable(); } }]);
}
