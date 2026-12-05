/* ============================================================ 2ᵉ Bac PC BIOF · Chimie · Suivi temporel d'une transformation, vitesse de réaction
   TP du cadre de référence (CDR-PC-2015, annexe 2) : « Suivi temporel par mesure de conductance ».
   Réaction étudiée (classique du national) : hydrolyse du 2-chloro-2-méthylpropane (noté RCl) dans un mélange eau-acétone
       (CH₃)₃C–Cl + 2 H₂O → (CH₃)₃C–OH + H₃O⁺ + Cl⁻      transformation lente et totale (x_f = x_max)
   Au départ il n'y a aucun ion ; seuls H₃O⁺ et Cl⁻ formés conduisent : σ = (λ(H₃O⁺) + λ(Cl⁻))·x/V, d'où
       σ(t) = σ_f·x(t)/x_max      et      x(t) = x_max·σ(t)/σ_f      (cours : x = x_max·(σ₀ − σ)/(σ₀ − σ_f) avec σ₀ = 0).
   Constantes (sources) :
   - RCl : M = 92,57 g/mol ; ρ = 0,842 g/mL à 20 °C (CRC Handbook of Chemistry and Physics, « Physical constants of organic
     compounds » ; fiche Sigma-Aldrich 2-chloro-2-methylpropane, CAS 507-20-0). V₀ = 1,00 mL → n₀ = ρ·V₀/M = 9,10 mmol = x_max.
   - Conductivités molaires ioniques à 25 °C dans l'eau : λ(H₃O⁺) = 34,98 mS·m²/mol, λ(Cl⁻) = 7,63 mS·m²/mol (CRC Handbook,
     « Equivalent conductivity of electrolytes / ions »). Dans le mélange eau-acétone (≈ 30 % d'acétone) et à ≈ 0,18 mol/L, les ions
     sont moins mobiles (viscosité, interactions) : λ_eff ≈ 0,55·λ (ordre de grandeur retenu) → σ_f ≈ 42 mS/cm pour 1,00 mL dans 51 mL.
   - Cinétique d'ordre 1 (mécanisme SN1, hors programme : seul x(t) est exploité) : x = x_max·(1 − e^(−k·t)), t₁/₂ = ln 2 / k.
     Grunwald & Winstein, JACS 70 (1948) 846 : log k((CH₃)₃CCl, 80 % éthanol, 25 °C) = −5,03 ; valeurs Y des mélanges eau-acétone
     (Fainberg & Winstein, JACS 78 (1956) 2770) → pour ≈ 30 % d'acétone en volume, k(25 °C) ≈ 2,3·10⁻³ s⁻¹, soit t₁/₂ ≈ 5 min,
     ordre de grandeur des sujets du national (t₁/₂ de quelques minutes).
   - Température (modèle interne, jamais affiché, la loi n'est pas au programme) : k(T) = k(25 °C)·exp(−Eₐ/R·(1/T − 1/298,15)),
     Eₐ ≈ 95 kJ/mol (ΔH‡ ≈ 23 kcal/mol, Winstein & Fainberg, JACS 79 (1957) 5937) → k(40 °C) ≈ 6·k(25 °C) (t₁/₂ ≈ 0,8 min) ;
     k(21 °C) ≈ 0,6·k(25 °C) (t₁/₂ ≈ 8 min). Le programme retient seulement : la température est un facteur cinétique.
   - Étalon : KCl 0,100 mol/L, σ = 12,88 mS/cm à 25 °C (solution étalon usuelle, OIML R 56).
   - Conductimètre à compensation automatique de température (ATC, valeurs ramenées à 25 °C) : σ affichée ne dépend pas de T.
   Simplifications signalées dans les explications : temps de l'expérience accéléré (⏩, jamais pendant un geste) ; le RCl est peu
   soluble : sans agitation, ses gouttes se dissolvent lentement (≈ 3 min) et la réaction paraît plus lente. */
const RHO = 0.842, MRCL = 92.57, LAM = (34.98 + 7.63) * 0.55, K25 = 2.3e-3, EA = 95000, RG = 8.314, SIG_STD = 12.88, V0 = 1.0, VMIX = 50;
const DATES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20]; // dates des mesures (min, au chronomètre)
const CALC = [2, 4, 8]; // lignes où l'élève calcule x/x_max
const AG = { x: 0, z: -0.12 }, PLATE = 0.08, BKP = { x: 0, y: 0.084, z: -0.135 }, BK_RI = 0.0245, BK_H = 0.072;
const EP = { x: -0.19, z: -0.07 }, EP_RI = 0.0105, EP_H = 0.2, MIXP = { x: -0.36, z: -0.3 }, RCP = { x: -0.45, z: -0.1 };
const PIP_HOME = [-0.27, 0.008, 0.0], PIP_ROT = [0, 0, Math.PI / 2], PIP_S = 0.16; // pipette graduée 1 mL : 0,16 m de tige par mL
const CMP = { x: 0.4, z: -0.3 }, STDP = { x: 0.27, z: -0.12 }, WBP = { x: 0.45, z: -0.02 }, BINP = { x: 0.6, z: 0.07 }, CHP = { x: 0.24, z: 0.13 };
const CELL_HOME = [0.17, 0.2, -0.3];
const setCol = (mat, c) => { mat.color.copy(c instanceof THREE.Color ? c : new THREE.Color(c)).convertSRGBToLinear(); };
const r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100;
const mmss = (s) => { s = Math.max(0, Math.floor(s + 1e-6)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
const hBk = (V) => (V * 1e-6) / (Math.PI * BK_RI * BK_RI); // hauteur du liquide dans le bécher (m)
const hEp = (V) => (V * 1e-6) / (Math.PI * EP_RI * EP_RI);
// pose d'un récipient incliné (rotation z = th) dont la bouche (à len au-dessus de l'origine) arrive au point visé
const pose = (tx, ty, tz, th, len) => [tx + len * Math.sin(th), ty - len * Math.cos(th), tz];

// étiquette de réactif avec pictogramme SGH02 (flamme : inflammable)
function flameLabelTex(title, lines, band) {
  return canvasTex(768, 384, (x, w, h) => {
    x.fillStyle = "#fbfbf8"; x.fillRect(0, 0, w, h); x.fillStyle = band; x.fillRect(0, 0, w, 54); x.fillRect(0, h - 22, w, 22);
    x.fillStyle = "#fff"; x.font = "bold 27px Arial"; x.textAlign = "left"; x.fillText("LABOCHEM · réactif pour analyses", 22, 37);
    x.fillStyle = "#111"; x.font = "bold " + (title.length > 18 ? 46 : 58) + "px Arial"; x.fillText(title, 24, 120);
    x.font = "28px Arial"; x.fillStyle = "#333"; lines.forEach((l, i) => x.fillText(l, 24, 170 + i * 38));
    const cx = w - 105, cy = 215, s = 70; x.save(); x.translate(cx, cy); x.rotate(Math.PI / 4); x.fillStyle = "#d81e1e"; x.fillRect(-s, -s, 2 * s, 2 * s); x.fillStyle = "#fff"; x.fillRect(-s + 9, -s + 9, 2 * s - 18, 2 * s - 18); x.restore();
    x.fillStyle = "#111"; x.beginPath(); x.moveTo(cx - 26, cy + 30); x.bezierCurveTo(cx - 40, cy, cx - 12, cy - 18, cx - 6, cy - 52); x.bezierCurveTo(cx + 14, cy - 26, cx + 6, cy - 14, cx + 18, cy - 30); x.bezierCurveTo(cx + 40, cy - 2, cx + 30, cy + 22, cx + 24, cy + 30); x.closePath(); x.fill();
    x.fillRect(cx - 36, cy + 36, 72, 9); x.font = "bold 19px Arial"; x.textAlign = "center"; x.fillText("INFLAMMABLE", cx, cy + 108);
  });
}
// graduations (traits sombres à contour blanc, côté avant) : marks = [{ y (m, depuis le bas de la zone), long, txt }]
function gradTex(H, marks, w = 256) {
  const hp = 1024; return canvasTex(w, hp, (x) => {
    x.clearRect(0, 0, w, hp); x.lineCap = "round";
    for (const m of marks) { const py = hp - (m.y / H) * hp, L = m.long ? w * 0.5 : w * 0.28; for (const [c, lw] of [["rgba(255,255,255,.9)", 7], ["#18202b", 3]]) { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(w * 0.08, py); x.lineTo(w * 0.08 + L, py); x.stroke(); }
      if (m.txt) { x.font = "bold 40px Arial"; x.textAlign = "left"; x.textBaseline = "middle"; x.lineWidth = 6; x.strokeStyle = "rgba(255,255,255,.9)"; x.strokeText(m.txt, w * 0.62, py); x.fillStyle = "#18202b"; x.fillText(m.txt, w * 0.62, py); } }
  });
}

function buildBench(g) {
  M.rubber = std(0x15171a, 0.9); M.keyGrey = std(0x4b525b, 0.5); M.lcdBezel = std(0x111317, 0.35); M.brushed = std(0xcfd4d9, 0.32, 0.95); M.ceramic = std(0xd9dde2, 0.5);
  M.epoxyBlack = new THREE.MeshPhysicalMaterial({ color: 0x1b1d21, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15 }); M.platinum = std(0xd8d6cf, 0.25, 1);
  const water = 0x9fc4ea;
  // --- agitateur magnétique chauffant + cristallisoir (bain-marie thermostaté) + bécher 100 mL
  const ag = new THREE.Group(); ag.position.set(AG.x, 0, AG.z); g.add(ag); X.ag = ag;
  rbox(0.2, 0.07, 0.24, 0.009, std(0xeceef0, 0.4), ag, 0, 0.038, 0); feet(ag, 0.17, 0.21);
  rbox(0.184, 0.05, 0.002, 0.004, std(0x2f6aa8, 0.45), ag, 0, 0.037, 0.1205);
  rbox(0.17, 0.007, 0.17, 0.002, M.ceramic, ag, 0, 0.0765, -0.015);
  knobDial(ag, -0.062, 0.034, 0.1222, 0.011); knobDial(ag, 0.062, 0.034, 0.1222, 0.011);
  X.agLed = sph(0.0028, std(0x330000, 0.3, 0, { emissive: 0x22cc55, emissiveIntensity: 0.05 }), ag, -0.062, 0.054, 0.1222);
  X.heatLed = sph(0.0028, std(0x330000, 0.3, 0, { emissive: 0xff5522, emissiveIntensity: 0.05 }), ag, 0.062, 0.054, 0.1222);
  rbox(0.056, 0.024, 0.003, 0.002, M.lcdBezel, ag, 0, 0.04, 0.1222); X.lcdT = lcd(0.05, 0.019, ag, 0, 0.04, 0.124, "#ffb36b", "#160b03"); X.lcdT.set("--.-", "°C");
  print(0.06, 0.007, ag, 0, 0.0585, 0.1236, [{ t: "BAIN °C", b: true, s: 0.85, c: "#ffffff" }]);
  print(0.13, 0.008, ag, 0, 0.0072, 0.1212, [{ t: "AGITATEUR CHAUFFANT · thermostat", b: true, s: 0.72, c: "#4a5058" }]);
  // cristallisoir en verre et son eau (anneau autour du bécher)
  const bath = new THREE.Group(); bath.position.set(0, PLATE, BKP.z - AG.z); ag.add(bath); X.bath = bath;
  const bg = lathe([[0, 0], [0.068, 0], [0.071, 0.003], [0.071, 0.055], [0.0735, 0.057], [0.068, 0.057], [0.068, 0.004], [0, 0.004]], M.glass, bath, 0, 0, 0, 56); bg.castShadow = false; bg.renderOrder = 3;
  X.bathW = lathe([[0.0272, 0], [0.0675, 0], [0.0675, 0.034], [0.0272, 0.034]], liquidMat(0xc4e2ee, 0.32), bath, 0, 0.004, 0, 56); X.bathW.castShadow = false; X.bathW.renderOrder = 3.5;
  // sonde de température du bain (Pt100), reliée au thermostat
  rod([0.05, 0.012, 0.03], [0.05, 0.13, 0.03], 0.0028, M.steel, bath); cyl(0.005, 0.005, 0.03, M.black, bath, 0.05, 0.14, 0.03, 16);
  X.tCable = wire([0.05, PLATE + 0.155, BKP.z + 0.03], [0.08, 0.04, AG.z - 0.12], M.wireB, g, 0.0, 0.0016);
  tool("agit", ag, [0, 0.16, 0.08]);
  // bécher 100 mL (forme basse, Ø 50 mm) avec barreau aimanté
  const bk = new THREE.Group(); bk.position.set(BKP.x, BKP.y, BKP.z); g.add(bk); X.bk = bk;
  const gb = lathe([[0, 0], [BK_RI + 0.0015, 0], [BK_RI + 0.0015, BK_H], [BK_RI + 0.0035, BK_H + 0.003], [BK_RI + 0.0012, BK_H + 0.003], [BK_RI, BK_H - 0.002], [BK_RI, 0.004], [0, 0.004]], M.glass, bk, 0, 0, 0, 48); gb.castShadow = false; gb.renderOrder = 3;
  mesh(new THREE.TorusGeometry(BK_RI + 0.0016, 0.0011, 8, 40), M.glass, bk, 0, BK_H + 0.002, 0).rotation.x = Math.PI / 2;
  const bm = []; for (let v = 10; v <= 80; v += 10) bm.push({ y: hBk(v), long: v % 20 === 0, txt: v % 20 === 0 ? String(v) : "" });
  const gr = mesh(new THREE.CylinderGeometry(BK_RI + 0.0017, BK_RI + 0.0017, 0.064, 32, 1, true, -0.55, 1.1), new THREE.MeshStandardMaterial({ map: gradTex(0.064, bm), transparent: true, depthWrite: false, roughness: 0.4 }), bk, 0, 0.004 + 0.032, 0); gr.castShadow = false; gr.renderOrder = 4; gr.rotation.y = 0.9;
  print(0.026, 0.013, bk, -0.012, 0.055, BK_RI + 0.0025, [{ t: "100 mL", b: true, s: 0.5, c: "#1d2836" }, { t: "≈ ± 5 %", s: 0.32, c: "#1d2836" }], "#f4f4ef").rotation.y = -0.45;
  X.bkLiq = cyl(BK_RI - 0.0003, BK_RI - 0.0003, 1, liquidMat(0x7fb0e6, 0.72), bk, 0, 0, 0, 40); X.bkLiq.castShadow = false; X.bkLiq.renderOrder = 3.5; X.bkLiq.visible = false;
  X.bkDrops = new THREE.Group(); bk.add(X.bkDrops); for (let i = 0; i < 7; i++) { const d = sph(0.0028, liquidMat(0xf3eecb, 0.9), X.bkDrops, Math.cos(i * 2.4) * 0.012, 0, Math.sin(i * 2.4) * 0.012); d.scale.y = 0.55; d.castShadow = false; } X.bkDrops.visible = false;
  X.bar = cyl(0.0035, 0.0035, 0.02, M.ptfe, bk, 0, 0.0075, 0, 14); X.bar.rotation.z = Math.PI / 2;
  /*realisme*/ // agitation visible (creux du vortex + stries qui tournent) et ondes là où tombe le liquide
  X.vortex = mesh(new THREE.ConeGeometry(0.011, 0.01, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x5d86b4, roughness: 0.1, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }), bk, 0, 0.03, 0); X.vortex.rotation.x = Math.PI; X.vortex.visible = false; X.vortex.castShadow = false; X.vortex.renderOrder = 5;
  X.streaks = mesh(new THREE.CircleGeometry(BK_RI - 0.001, 40), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.translate(w / 2, h / 2); x.lineCap = "round"; for (let i = 0; i < 9; i++) { x.rotate((Math.PI * 2) / 9 + 0.3); x.strokeStyle = i % 2 ? "rgba(255,255,255,.85)" : "rgba(30,70,120,.55)"; x.lineWidth = 4 + (i % 3) * 2; x.beginPath(); x.arc(0, 0, 30 + i * 10, 0, 1.3); x.stroke(); } }), transparent: true, opacity: 0.8, depthWrite: false }), bk, 0, 0.03, 0); X.streaks.rotation.x = -Math.PI / 2; X.streaks.visible = false; X.streaks.renderOrder = 5;
  X.ripples = [0, 1, 2].map(() => { const r = mesh(new THREE.TorusGeometry(1, 0.08, 6, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), bk, 0, 0.03, 0); r.rotation.x = Math.PI / 2; r.visible = false; r.renderOrder = 5; r.userData.t = 9; return r; });
  tool("bk", bk, [0, 0.1, 0]);
  // --- flacon du mélange eau-acétone (préparé au labo), bouchon vissé
  const mx = new THREE.Group(); mx.position.set(MIXP.x, 0, MIXP.z); g.add(mx); X.mix = mx;
  lathe([[0, 0], [0.038, 0], [0.041, 0.005], [0.041, 0.14], [0.034, 0.158], [0.016, 0.172], [0.0145, 0.174], [0.0145, 0.19], [0, 0.19]], M.glass, mx, 0, 0, 0, 48).castShadow = false;
  X.mixLiq = cyl(0.0385, 0.0385, 0.12, liquidMat(water, 0.6), mx, 0, 0.065, 0, 40); X.mixLiq.castShadow = false;
  X.mixNeck = cyl(0.013, 0.02, 0.04, X.mixLiq.material, mx, 0, 0.168, 0, 24); X.mixNeck.castShadow = false; X.mixNeck.visible = false;
  mesh(new THREE.CylinderGeometry(0.0415, 0.0415, 0.075, 48, 1, true, -1.3, 2.6), std(0xffffff, 0.6, 0, { map: flameLabelTex("Mélange eau-acétone", ["eau 70 % · acétone 30 % (en volume)", "préparé au labo · 25 °C", "acétone : tenir loin des flammes"], "#2a6fb0") }), mx, 0, 0.075, 0).castShadow = false;
  mx.userData.cap = knurlCap(mx, 0.0175, 0.022, std(0x1e4f9c, 0.45), 0, 0.2, 0, 26);
  tool("mix", mx, [0, 0.24, 0]);
  // --- éprouvette graduée 50 mL (pied hexagonal, bec)
  const ep = new THREE.Group(); ep.position.set(EP.x, 0, EP.z); g.add(ep); X.ep = ep;
  cyl(0.026, 0.028, 0.008, new THREE.MeshPhysicalMaterial({ color: 0x2b6fb3, roughness: 0.4 }), ep, 0, 0.004, 0, 6);
  const eg = lathe([[0, 0.008], [EP_RI + 0.0016, 0.008], [EP_RI + 0.0016, EP_H], [EP_RI + 0.0032, EP_H + 0.003], [EP_RI + 0.001, EP_H + 0.003], [EP_RI, EP_H - 0.002], [EP_RI, 0.011], [0, 0.011]], M.glass, ep, 0, 0, 0, 36); eg.castShadow = false; eg.renderOrder = 3;
  const em = []; for (let v = 2; v <= 50; v += 2) em.push({ y: hEp(v), long: v % 10 === 0, txt: v % 10 === 0 ? String(v) : "" });
  const eh = hEp(52); const egr = mesh(new THREE.CylinderGeometry(EP_RI + 0.0017, EP_RI + 0.0017, eh, 24, 1, true, -0.7, 1.4), new THREE.MeshStandardMaterial({ map: gradTex(eh, em, 200), transparent: true, depthWrite: false, roughness: 0.4 }), ep, 0, 0.011 + eh / 2, 0); egr.castShadow = false; egr.renderOrder = 4;
  print(0.022, 0.01, ep, 0, 0.185, EP_RI + 0.002, [{ t: "50 mL", b: true, s: 0.6, c: "#1d2836" }]);
  X.epLiq = cyl(EP_RI - 0.0003, EP_RI - 0.0003, 1, liquidMat(water, 0.62), ep, 0, 0, 0, 24); X.epLiq.castShadow = false; X.epLiq.renderOrder = 3.5; X.epLiq.visible = false;
  tool("ep", ep, [0, 0.23, 0]);
  // --- flacon de 2-chloro-2-méthylpropane (100 mL), bouchon vissé
  const rc = new THREE.Group(); rc.position.set(RCP.x, 0, RCP.z); g.add(rc); X.rcl = rc;
  lathe([[0, 0], [0.025, 0], [0.027, 0.004], [0.027, 0.07], [0.02, 0.082], [0.0105, 0.088], [0.0105, 0.1], [0, 0.1]], M.glass, rc, 0, 0, 0, 40).castShadow = false;
  X.rcLiq = cyl(0.0255, 0.0255, 0.05, liquidMat(0xf3f0d8, 0.6), rc, 0, 0.03, 0, 32); X.rcLiq.castShadow = false;
  mesh(new THREE.CylinderGeometry(0.0275, 0.0275, 0.05, 40, 1, true, -1.35, 2.7), std(0xffffff, 0.6, 0, { map: flameLabelTex("2-chloro-2-méthylpropane", ["(CH₃)₃C–Cl · M = 92,57 g/mol", "ρ = 0,842 g/mL · CAS 507-20-0", "peu soluble dans l'eau"], "#a3361e") }), rc, 0, 0.037, 0).castShadow = false;
  rc.userData.cap = knurlCap(rc, 0.0125, 0.02, std(0x2a2e33, 0.45), 0, 0.11, 0, 22);
  tool("rcl", rc, [0, 0.14, 0]);
  // --- pipette graduée 1 mL (0,01 mL) et sa poire, posée sur deux supports
  for (const dx of [0.04, 0.22]) rbox(0.016, 0.01, 0.024, 0.003, std(0x3a3f46, 0.5), g, PIP_HOME[0] - dx, 0.005, PIP_HOME[2]);
  const pp = new THREE.Group(); pp.position.set(...PIP_HOME); pp.rotation.set(...PIP_ROT); g.add(pp); X.pip = pp; // origine : la pointe
  const pglass = new THREE.MeshPhysicalMaterial({ color: 0xdcecf8, roughness: 0.1, transparent: true, opacity: 0.5, clearcoat: 1, depthWrite: false }); cyl(0.0032, 0.0009, 0.03, pglass, pp, 0, 0.015, 0, 12).castShadow = false; const pt = cyl(0.0032, 0.0032, 0.27, pglass, pp, 0, 0.165, 0, 14); pt.castShadow = false; pt.renderOrder = 3;
  const pm = []; for (let k = 0; k <= 100; k += 2) pm.push({ y: 0.02 + (k / 100) * PIP_S, long: k % 10 === 0, txt: k % 20 === 0 ? (k / 100).toFixed(1).replace(".", ",") : "" });
  const pg = mesh(new THREE.CylinderGeometry(0.0034, 0.0034, 0.21, 12, 1, true, -0.9, 1.8), new THREE.MeshStandardMaterial({ map: gradTex(0.21, pm, 160), transparent: true, depthWrite: false, roughness: 0.4 }), pp, 0, 0.105 + 0.03, 0); pg.castShadow = false; pg.renderOrder = 4;
  X.pipLiq = cyl(0.0021, 0.0021, 1, liquidMat(0xf3f0d8, 0.85), pp, 0, 0, 0, 10); X.pipLiq.castShadow = false; X.pipLiq.renderOrder = 3.5; X.pipLiq.visible = false;
  const bulb = lathe([[0, 0], [0.006, 0], [0.012, 0.012], [0.014, 0.026], [0.011, 0.04], [0.006, 0.05], [0, 0.052]], std(0xc8261e, 0.55), pp, 0, 0.3, 0, 24);
  for (const [y, a] of [[0.012, 0], [0.04, 0], [0.026, Math.PI / 2]]) { const v = sph(0.0035, M.steel, bulb, Math.cos(a) * 0.012, y, Math.sin(a) * 0.012); v.scale.set(0.6, 1, 1); }
  tool("pip", pp, [0, 0.36, 0]);
  // --- conductimètre de paillasse (comme la manip témoin NaOH) : σ en mS/cm et température de la solution (ATC)
  const cm = new THREE.Group(); cm.position.set(CMP.x, 0, CMP.z); cm.rotation.y = -0.35; g.add(cm); X.cm = cm;
  rbox(0.17, 0.05, 0.13, 0.007, std(0x2b3036, 0.45), cm, 0, 0.026, 0); feet(cm, 0.14, 0.1);
  const face = new THREE.Group(); face.position.set(0, 0.051, 0.0); face.rotation.x = -Math.PI / 2 + 0.22; cm.add(face);
  rbox(0.155, 0.11, 0.004, 0.003, M.black, face, 0, 0, 0);
  rbox(0.12, 0.05, 0.003, 0.002, M.lcdBezel, face, 0, 0.024, 0.0025); X.lcdC = lcd(0.11, 0.03, face, 0, 0.03, 0.0045, "#8ef58b", "#07110a"); X.lcdC.set("----", "mS/cm");
  X.lcdCT = lcd(0.11, 0.013, face, 0, 0.0085, 0.0045, "#8ef58b", "#07110a"); X.lcdCT.set("T --.-", "°C");
  print(0.12, 0.009, face, 0, -0.0085, 0.0025, [{ t: "CONDUCTIMÈTRE · ATC 25 °C", b: true, s: 0.75 }]);
  [["ON", -0.045], ["CAL", -0.015], ["MODE", 0.015], ["HOLD", 0.045]].forEach(([t, x]) => { const k = key(face, 0.024, 0.012, x, -0.033, 0.003, t, t === "CAL" ? std(0x2b59aa, 0.45) : M.keyGrey); if (t === "CAL") X.calKey = k; });
  print(0.06, 0.008, cm, 0.04, 0.012, 0.0655, [{ t: "LABOTEK C-310", b: true, s: 0.9, c: "#9aa3ad" }]);
  tool("cm", cm, [0, 0.12, 0]);
  // potence et pince de la cellule
  const sd = new THREE.Group(); sd.position.set(CELL_HOME[0] + 0.05, 0, CELL_HOME[2]); g.add(sd);
  rbox(0.1, 0.014, 0.075, 0.004, M.standPaint, sd, 0.02, 0.007, 0); cyl(0.0055, 0.0055, 0.3, M.steel, sd, 0, 0.157, 0, 24);
  const boss = rbox(0.022, 0.024, 0.022, 0.003, M.alu, sd, 0, 0.245, 0); cyl(0.003, 0.003, 0.012, M.steel, boss, 0.014, 0, 0, 12).rotation.z = Math.PI / 2; sph(0.0045, M.black, boss, 0.021, 0, 0);
  cyl(0.004, 0.004, 0.04, M.steel, sd, -0.025, 0.245, 0, 16).rotation.z = Math.PI / 2;
  for (const z of [-0.0095, 0.0095]) box(0.012, 0.012, 0.004, std(0xc0392b, 0.6), sd, -0.05, 0.245, z);
  // cellule de conductimétrie : corps époxy, cloche de verre, deux anneaux de platine
  const ce = new THREE.Group(); ce.position.set(...CELL_HOME); g.add(ce); X.cell = ce;
  cyl(0.0065, 0.0065, 0.17, M.epoxyBlack, ce, 0, 0, 0, 24); cyl(0.0072, 0.0072, 0.012, M.rubber, ce, 0, 0.045, 0, 24);
  const cl = cyl(0.0072, 0.0072, 0.033, M.glass, ce, 0, -0.1015, 0, 20); cl.castShadow = false;
  for (const y of [-0.103, -0.111]) cyl(0.0048, 0.0048, 0.003, M.platinum, ce, 0, y, 0, 20);
  cyl(0.0034, 0.0034, 0.03, M.epoxyBlack, ce, 0, -0.103, 0, 12);
  X.cable = mesh(new THREE.BufferGeometry(), M.wireB, g); X.cable.castShadow = false; X.cableKey = "";
  tool("cell", ce, [0, 0.07, 0]);
  // solution étalon de KCl (bécher 50 mL étiqueté)
  const st = new THREE.Group(); st.position.set(STDP.x, 0, STDP.z); g.add(st); X.std = st;
  const sg = lathe([[0, 0], [0.0215, 0], [0.0215, 0.062], [0.0235, 0.065], [0.0205, 0.065], [0.0198, 0.06], [0.0198, 0.003], [0, 0.003]], M.glass, st, 0, 0, 0, 40); sg.castShadow = false; sg.renderOrder = 3;
  const sl = cyl(0.0195, 0.0195, 0.03, liquidMat(0xc9dcf5, 0.6), st, 0, 0.018, 0, 32); sl.castShadow = false; sl.renderOrder = 3.5;
  wrapLabel(0.0218, 0.026, st, 0, 0.045, 0, [{ t: "ÉTALON KCl", b: true, s: 0.24, c: "#1d2836" }, { t: "0,100 mol/L", s: 0.2, c: "#1d2836" }, { t: "12,88 mS/cm · 25 °C", s: 0.17, c: "#1d2836" }], "#f4f4ef");
  tool("std", st, [0, 0.09, 0]);
  // pissette d'eau distillée
  const wb = new THREE.Group(); wb.position.set(WBP.x, 0, WBP.z); g.add(wb); X.wash = wb;
  const ldpeT = new THREE.MeshPhysicalMaterial({ color: 0xf2f4f0, roughness: 0.45, transparent: true, opacity: 0.72, clearcoat: 0.3, depthWrite: false }), wBlue = std(0x1f6fc4, 0.42);
  X.washBody = lathe([[0, 0], [0.027, 0], [0.031, 0.005], [0.031, 0.098], [0.029, 0.112], [0.017, 0.126], [0.0145, 0.138], [0, 0.138]], ldpeT, wb, 0, 0, 0, 48); X.washBody.castShadow = false;
  cyl(0.0285, 0.0285, 0.09, liquidMat(water, 0.6), wb, 0, 0.05, 0, 36).castShadow = false;
  knurlCap(wb, 0.0165, 0.022, wBlue, 0, 0.149, 0, 24);
  const tp = new THREE.CatmullRomCurve3([[0, 0.16, 0], [0, 0.19, 0], [-0.018, 0.202, 0], [-0.045, 0.194, 0], [-0.06, 0.18, 0]].map(V3)); mesh(new THREE.TubeGeometry(tp, 30, 0.0028, 10, false), wBlue, wb).castShadow = false;
  wrapLabel(0.0315, 0.05, wb, 0, 0.065, 0, [{ t: "EAU DISTILLÉE", b: true, s: 0.17 }, { t: "H₂O · rinçage", s: 0.13 }], "#dfeefb");
  tool("wash", wb, [0, 0.22, 0]);
  // chronomètre
  const ch = new THREE.Group(); ch.position.set(CHP.x, 0, CHP.z); ch.rotation.x = -0.25; g.add(ch); X.chr = ch;
  rbox(0.085, 0.1, 0.024, 0.012, std(0xf2f3f5, 0.4), ch, 0, 0.05, 0); feet(ch, 0.06, 0.012);
  rbox(0.07, 0.03, 0.003, 0.003, M.lcdBezel, ch, 0, 0.062, 0.0122); X.lcdCh = lcd(0.064, 0.024, ch, 0, 0.062, 0.0138, "#101a10", "#c7d6a8"); X.lcdCh.set("00:00", "");
  X.chStart = key(ch, 0.032, 0.012, -0.019, 0.028, 0.012, "START/STOP", std(0x2a8a4a, 0.45)); key(ch, 0.026, 0.012, 0.022, 0.028, 0.012, "RESET");
  print(0.07, 0.01, ch, 0, 0.087, 0.0122, [{ t: "CHRONOMÈTRE", b: true, s: 0.75, c: "#3a4250" }]);
  tool("chr", ch, [0, 0.13, 0]);
  // bac à déchets (solvants organiques halogénés)
  const bin = new THREE.Group(); bin.position.set(BINP.x, 0, BINP.z); g.add(bin); X.bin = bin;
  lathe([[0, 0], [0.05, 0], [0.052, 0.004], [0.056, 0.105], [0.06, 0.108], [0.06, 0.112], [0.054, 0.112], [0.054, 0.108], [0.051, 0.006], [0, 0.006]], std(0x7d8791, 0.6), bin, 0, 0, 0, 40).castShadow = false;
  mesh(new THREE.CylinderGeometry(0.0575, 0.054, 0.034, 40, 1, true, -1.2, 2.4), std(0xffffff, 0.6, 0, { map: canvasTex(512, 160, (x, w, h) => { x.fillStyle = "#f2b728"; x.fillRect(0, 0, w, h); x.fillStyle = "#111"; x.font = "bold 44px Arial"; x.textAlign = "center"; x.fillText("DÉCHETS", w / 2, 58); x.font = "bold 27px Arial"; x.fillText("solvants organiques halogénés", w / 2, 106); x.fillRect(0, 140, w, 8); }) }), bin, 0, 0.07, 0).castShadow = false;
  tool("bin", bin, [0, 0.14, 0]);
  // filets, jets et gouttes animés
  X.arc = mesh(new THREE.BufferGeometry(), liquidMat(water, 0.85), g); X.arcW = mesh(new THREE.BufferGeometry(), liquidMat(water, 0.85), g);
  for (const m of [X.arc, X.arcW]) { m.visible = false; m.castShadow = false; m.renderOrder = 3.6; }
  X.drop = sph(0.0018, liquidMat(0xf3f0d8, 0.9), g, 0, 0, 0); X.drop.visible = false; X.drop.castShadow = false;
  // cahier de TP, lunettes
  const nb = rbox(0.21, 0.008, 0.27, 0.002, std(0x2c4a7a, 0.6), g, -0.52, 0.004, 0.21); nb.rotation.y = 0.1;
  print(0.19, 0.25, nb, 0, 0.0045, 0, [{ t: "TP · Suivi temporel par conductimétrie", b: true, s: 0.042, y: 0.07 }, { t: "RCl + 2 H₂O → ROH + H₃O⁺ + Cl⁻", s: 0.038, y: 0.15 }, { t: "50 mL eau-acétone + 1,00 mL RCl · 25 °C", s: 0.034, y: 0.23 }, { t: "n₀ = ρ·V₀/M ; x_max = n₀", s: 0.036, y: 0.32 }, { t: "σ = σ_f · x / x_max", s: 0.038, y: 0.4 }, { t: "x(t₁/₂) = x_f / 2 ⇔ σ = σ_f / 2", s: 0.036, y: 0.48 }, { t: "v = (1/V)·dx/dt (tangente)", s: 0.036, y: 0.56 }, { t: "lunettes · loin des flammes", s: 0.032, y: 0.66 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  const gog = new THREE.Group(); gog.position.set(-0.72, 0.012, 0.12); gog.rotation.y = 0.6; g.add(gog);
  for (const x of [-0.03, 0.03]) { const lens = mesh(new THREE.SphereGeometry(0.026, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.glass, gog, x, 0, 0); lens.scale.set(1, 0.5, 0.9); lens.castShadow = false; mesh(new THREE.TorusGeometry(0.026, 0.003, 8, 32), std(0x2a2e33, 0.5), gog, x, 0, 0).rotation.x = Math.PI / 2; }
  box(0.012, 0.005, 0.004, std(0x2a2e33, 0.5), gog, 0, 0.004, 0);
  glassEdges(g);
}

/* ------------------------------------------------------------ état physique */
const ST = {};
const kOf = (T) => K25 * ST.kf * Math.exp((-EA / RG) * (1 / (T + 273.15) - 1 / 298.15)); // modèle interne (voir l'en-tête)
const n0 = () => (RHO * ST.Vrcl) / MRCL; // mol de RCl réellement versé
const xRatio = () => { const n = n0(); return n > 0 ? ST.x / n : 0; };
const chrT = () => (ST.chr.t0 == null ? 0 : ST.chr.on ? ST.simT - ST.chr.t0 : ST.chr.stop - ST.chr.t0);
const vTot = () => ST.Vbk + ST.Vrcl;
const imm = () => (ST.cellAt === "bk" ? clamp((hBk(vTot()) - 0.008) / 0.012, 0, 1) : ST.cellAt === "std" ? 1 : 0);
const sigTrue = () => (vTot() > 0 ? (LAM * (ST.x / (vTot() * 1e-6))) / 100 : 0) + (ST.Vbk > 0 ? ST.contam : 0); // mS/cm
const sigFTh = () => (vTot() > 0 ? (LAM * (n0() / (vTot() * 1e-6))) / 100 + ST.contam : 0);
const rowOf = (d) => ST.rows[DATES.indexOf(d)];
const tShow = (s) => "t = " + mmss(s);
function resetState() { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; }
  if (X.mix) for (const o of [X.mix, X.rcl]) { const cap = o.userData.cap, u = cap.userData; if (u.off) { u.par.attach(cap); cap.position.copy(u.p); cap.rotation.copy(u.r); u.off = false; } }
  const Tamb = 19.5 + Math.random() * 3;
  Object.assign(ST, { q: [], busy: false, ev: [], flags: {}, attempts: (ST.attempts || 0) + 1, demo: false, cur: null, guide: ST.guide == null ? true : ST.guide,
    simT: 0, acc: ST.acc || 1, Tamb, Tb: Tamb, Tset: null, Tm: Tamb, stir: false, barA: 0,
    Vep: 0, Vbk: 0, Vrcl: 0, vLu: null, nUnd: 0, nR: 0, x: 0, kf: 0.97 + Math.random() * 0.06, contam: 0, mixT: 0,
    cellAt: "home", dirty: false, cal: false, calF: (Math.random() < 0.5 ? 0.87 : 1.13) * (0.99 + Math.random() * 0.02), sig: 0,
    chr: { on: false, t0: null, stop: 0 }, tAdd: null, lag: null, Tadd: null, rows: DATES.map(() => null), sigF: null, sigFx: null, sigFtrue: null,
    run: { calOk: null, noStir: 0, Tmin: 99, Tmax: -99, bathAtAdd: null, dirtyIn: false, imm: 1 },
    pip: { V: 0, at: "home" }, mFlow: null, pFill: null, pDrain: null, epPour: null, bkPour: null, rinse: null, dropT: null,
    ans: {}, miss: {}, ansV: null, ansT40: null, tblShown: false, camNext: null });
  if (!X.mix) return;
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); t.obj.scale.set(1, 1, 1); }
  X.pip.position.set(...PIP_HOME); X.pip.rotation.set(...PIP_ROT);
  for (const m of [X.arc, X.arcW, X.drop, X.pipLiq, X.bkLiq, X.epLiq, X.bkDrops, X.mixNeck]) m.visible = false;
  X.mixLiq.visible = true; X.lcdC.set("----", "mS/cm"); X.lcdCT.set("T --.-", "°C"); X.lcdCh.set("00:00", ""); X.agLed.material.emissiveIntensity = 0.05; X.heatLed.material.emissiveIntensity = 0.05;
  if (L.ctl) L.ctl.enabled = true;
  $("#events").innerHTML = ""; renderTable();
}

/* ------------------------------------------------------------ explications */
const WHY = {
  reaction: `<p>On suit l'<b>hydrolyse du 2-chloro-2-méthylpropane</b> (noté RCl), transformation <b>lente et totale</b> :</p><p class="eq">(CH₃)₃C–Cl + 2 H₂O → (CH₃)₃C–OH + H₃O⁺ + Cl⁻</p><p>Au départ, le mélange eau-acétone ne contient pratiquement pas d'ions. Au cours du temps, il se forme des ions H₃O⁺ et Cl⁻ : la solution conduit de mieux en mieux. Mesurer σ au cours du temps permet donc de suivre l'avancement x.</p>`,
  cal: `<p>Avant les mesures, on <b>étalonne</b> le conductimètre : la cellule plonge dans une <b>solution étalon</b> de conductivité connue (KCl 0,100 mol/L : 12,88 mS/cm à 25 °C) et la touche CAL règle l'appareil sur cette valeur. Rappel : G = k·σ ; l'étalonnage détermine la constante de cellule k, l'appareil affiche alors directement σ.</p>`,
  noCal: `<p>Conductimètre <b>non étalonné</b> : la constante de cellule enregistrée ne correspond pas à la cellule, toutes les valeurs de σ sont fausses du même facteur (ici ≈ 13 %). Le rapport σ/σ_f, donc x/x_max et t₁/₂, reste juste ; mais σ_f n'est pas la valeur attendue et ne peut pas être comparé à (λ(H₃O⁺) + λ(Cl⁻))·x_max/V.</p>`,
  rinse: `<p>Après l'étalon, on <b>rince la cellule à l'eau distillée</b> (au-dessus du bac) : sinon elle apporte des ions K⁺ et Cl⁻ de l'étalon dans le mélange, et σ ne part plus de zéro.</p>`,
  dirty: `<p>Cellule <b>non rincée</b> : elle a apporté quelques gouttes d'étalon (ions K⁺ et Cl⁻) dans le bécher. σ ne part pas de 0 (σ₀ ≈ 0,3 mS/cm) : la relation x = x_max·σ/σ_f (qui suppose σ₀ = 0) donne des x trop grands au début ; il faudrait x = x_max·(σ − σ₀)/(σ_f − σ₀).</p>`,
  mix: `<p>On mesure <b>50,0 mL</b> du mélange eau-acétone (70 % d'eau, 30 % d'acétone en volume) à l'<b>éprouvette graduée</b> : grand volume, on verse en maintenant le bouton, lecture au bas du ménisque. L'acétone dissout le RCl, peu soluble dans l'eau seule. Acétone et RCl sont <b>inflammables</b> : aucune flamme sur la paillasse.</p>`,
  volMix: `<p>Le volume du mélange n'est pas 50 mL : x_max ne change pas (il ne dépend que du RCl), mais σ_f = (λ(H₃O⁺) + λ(Cl⁻))·x_max/V change, et la cellule peut être mal immergée si le volume est trop petit.</p>`,
  bath: `<p>La <b>température est un facteur cinétique</b> : plus elle est élevée, plus la transformation est rapide. Pour une étude à 25 °C, le bécher est dans un <b>bain-marie thermostaté</b> réglé à 25 °C, et on attend que le mélange soit à cette température (lue sur le conductimètre, sonde de température dans la cellule) avant d'ajouter le RCl.</p>`,
  noBath: `<p><b>Température non contrôlée</b> : le mélange est à la température de la salle (quelques degrés de moins que 25 °C, et elle varie). La transformation est plus lente qu'à 25 °C : le t₁/₂ mesuré n'est pas celui de l'étude à 25 °C, et deux groupes ne trouvent pas la même valeur.</p>`,
  notEq: `<p>RCl ajouté avant que le mélange ait atteint la température du bain : la température a changé pendant la transformation, donc sa vitesse aussi (facteur cinétique). La courbe ne correspond à aucune température précise.</p>`,
  stir: `<p>L'<b>agitation</b> (barreau aimanté) rend le mélange homogène : les gouttes de RCl se dissolvent aussitôt, la température est la même partout, et la cellule mesure la conductivité de toute la solution.</p>`,
  noStir: `<p><b>Pas d'agitation</b> : le RCl, peu soluble, reste en gouttes qui se dissolvent lentement ; la solution n'est pas homogène. La transformation paraît plus lente (t₁/₂ trop grand) et la courbe démarre mal.</p>`,
  cell: `<p>La <b>cellule</b> doit être <b>entièrement immergée</b> (les deux anneaux de platine sous la surface) et ne pas toucher le barreau aimanté. Le conductimètre affiche alors σ et la température de la solution.</p>`,
  dry: `<p>Cellule hors du liquide ou mal immergée : la surface utile des électrodes est réduite, σ affichée est trop faible (ou nulle dans l'air). Les mesures prises ainsi sont fausses.</p>`,
  pip: `<p>On prélève <b>V₀ = 1,00 mL</b> de 2-chloro-2-méthylpropane à la <b>pipette graduée</b> munie de sa poire (jamais à la bouche), puis on ajuste au trait. Quantité de matière introduite :</p><p class="eq">n₀ = ρ·V₀ / M = 0,842 × 1,00 / 92,57 = 9,10·10⁻³ mol</p><p>L'eau est en large excès : RCl est le réactif limitant, x_max = n₀. On ne remet jamais l'excès dans le flacon.</p>`,
  volRcl: `<p>Volume de RCl différent de 1,00 mL : n₀ et x_max ne sont plus ceux du protocole (n₀ = ρ·V₀/M), σ_f change dans la même proportion. Les x calculés avec x_max = 9,10 mmol sont faux.</p>`,
  add: `<p>On verse le RCl dans le bécher (pointe contre la paroi) et on <b>déclenche le chronomètre au même instant</b> : c'est la date t = 0 de la transformation.</p>`,
  late: `<p>Chronomètre <b>déclenché en retard</b> : toutes les dates notées sont trop petites du même retard. La courbe σ(t) est décalée : t₁/₂ lu est trop petit et σ à « t = 0 » n'est pas nul.</p>`,
  early: `<p>Chronomètre déclenché <b>avant</b> l'ajout du RCl : les dates sont trop grandes, t₁/₂ lu est trop grand.</p>`,
  acc: `<p>Le temps de l'expérience est <b>accéléré</b> (⏩ ×10, ×30 ou ×60 ; jamais pendant un geste). Le chronomètre affiche le temps réel de l'expérience ; les mesures (t, σ) s'écrivent seules dans le tableau aux dates prévues.</p>`,
  rows: `<p>Le tableau reçoit σ toutes les minutes au début (la transformation est rapide), puis plus espacé. Avec σ_f, on calcule pour chaque date :</p><p class="eq">x / x_max = σ / σ_f</p>`,
  sigF: `<p><b>σ_f</b> (valeur finale) se lit quand la transformation est terminée : σ ne varie plus (≈ 7 à 8 fois t₁/₂, soit ≈ 40 min à 25 °C). C'est la conductivité quand x = x_f = x_max.</p>`,
  sigFearly: `<p>σ_f lu <b>trop tôt</b> : la transformation n'était pas finie, σ_f est trop petit. Les rapports σ/σ_f sont trop grands, x(t) aussi, et t₁/₂ (σ = σ_f/2) est trop petit.</p>`,
  xmax: `<p>x_max = n₀ = ρ·V₀/M (en mmol, 2 chiffres après la virgule). Puis l'avancement à une date :</p><p class="eq">x = x_max · σ / σ_f</p>`,
  t12: `<p><b>Temps de demi-réaction t₁/₂</b> : durée au bout de laquelle l'avancement atteint la moitié de sa valeur finale, x(t₁/₂) = x_f/2. Ici σ est proportionnelle à x : t₁/₂ est la date où <b>σ = σ_f/2</b> (lecture sur la courbe ou entre deux lignes du tableau).</p>`,
  speed: `<p><b>Vitesse volumique de réaction</b> :</p><p class="eq">v = (1/V)·dx/dt</p><p>dx/dt est le coefficient directeur de la <b>tangente</b> à la courbe x(t) à la date t. La courbe monte de moins en moins vite : la tangente est de moins en moins pentue, la vitesse <b>diminue</b> au cours du temps car le réactif s'épuise (facteur cinétique : concentration des réactifs). Elle s'annule à la fin.</p>`,
  temp: `<p>La température est un facteur cinétique : à 40 °C la même transformation est beaucoup plus rapide, t₁/₂ est plus petit (ici ≈ 6 fois). x_f ne change pas : la transformation reste totale, on atteint plus vite le même état final.</p>`,
  bin: `<p>RCl, acétone et mélange réactionnel sont des <b>solvants organiques halogénés</b> : ils vont au bidon de récupération, jamais à l'évier.</p>`,
  eval: `<p>Le bilan compare tes mesures à ce qui s'est réellement passé dans le bécher (température, quantité de RCl, agitation, chronomètre, étalonnage) et relève ce qui explique les écarts.</p>`,
};
const TOOL_HELP = [
  ["Flacon eau-acétone", "Mélange préparé (70 % d'eau, 30 % d'acétone). Verser dans l'éprouvette en maintenant le bouton."],
  ["Éprouvette graduée 50 mL", "Mesure 50,0 mL de mélange (bas du ménisque), puis on la verse dans le bécher."],
  ["2-chloro-2-méthylpropane", "Réactif limitant (RCl), inflammable ; prélevé à la pipette graduée."],
  ["Pipette graduée 1 mL + poire", "Prélever en maintenant le bouton, ajuster au trait de 1,00 mL (excès au bac), verser pointe contre la paroi."],
  ["Bécher 100 mL + barreau", "Contient le mélange réactionnel, dans le bain-marie, sur l'agitateur."],
  ["Agitateur chauffant / bain-marie", "Agitation marche/arrêt ; thermostat du bain à 25 °C ou 40 °C (facultatif mais conseillé)."],
  ["Conductimètre", "Affiche σ (mS/cm) et la température de la solution. CAL : étalonnage avec la cellule dans l'étalon. Noter σ_f en fin de transformation."],
  ["Cellule de conductimétrie", "Étalon, rinçage à la pissette, puis immersion complète dans le bécher."],
  ["Solution étalon KCl", "0,100 mol/L : 12,88 mS/cm à 25 °C."],
  ["Pissette", "Eau distillée : rinçage de la cellule."],
  ["Chronomètre", "Déclenché à l'instant où le RCl est versé ; les mesures s'écrivent aux dates prévues. ⏩ accélère le temps."],
  ["Bac à déchets", "Solvants organiques halogénés : mélange, excès de RCl."],
];
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${ST.chr.t0 != null ? mmss(chrT()) : "--:--"}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3400); }

/* ------------------------------------------------------------ caméra, guide */
const CAMS = { wide: { p: [-0.02, 0.72, 1.0], t: [0.0, 0.12, -0.1] }, prep: { p: [-0.3, 0.42, 0.42], t: [-0.32, 0.1, -0.13] }, bk: { p: [0.03, 0.3, 0.3], t: [0.01, 0.12, -0.13] },
  ag: { p: [0.0, 0.22, 0.3], t: [0.0, 0.07, -0.04] }, cm: { p: [0.27, 0.42, 0.4], t: [0.27, 0.14, -0.19] }, chr: { p: [0.18, 0.27, 0.44], t: [0.18, 0.06, 0.06] }, bin: { p: [0.5, 0.42, 0.5], t: [0.54, 0.12, 0.0] } };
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
const isBusy = () => ST.busy || ST.q.length > 0 || !!ST.mFlow || !!ST.pFill || !!ST.epPour || !!ST.bkPour || !!ST.pDrain || !!ST.rinse;
const busyToast = () => { toast("Attends la fin du geste."); return true; };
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
const tAim = () => (ST.Tset == null ? 25 : ST.Tset);
const rowsDone = () => ST.rows.every((r) => r);
function suggestAll() {
  const Tv = { v: ST.cellAt === "bk" && ST.Vbk > 0 ? "T = " + fmt(ST.Tm, 1) + " °C" : "" };
  // 1) conductimètre étalonné, cellule rincée
  if (!ST.cal) {
    if (ST.cellAt !== "std") __step({ on: "cell", k: "Étalonnage", t: "Plonge la cellule dans la solution étalon de KCl (0,100 mol/L).", why: "cal", cam: "cm" });
    __step({ on: "cm", k: "Étalonnage", t: "Cellule dans l'étalon : étalonne le conductimètre (touche CAL) sur 12,88 mS/cm.", why: "cal", cam: "cm" });
  }
  if (ST.cal && ST.dirty && ST.cellAt !== "bk") __step({ on: "wash", k: "Rinçage", t: "Rince la cellule à l'eau distillée (pissette), au-dessus du bac.", why: "rinse", cam: "bin" });
  // 2) 50 mL de mélange eau-acétone dans le bécher
  if (ST.Vbk < 1 && ST.Vep < 49.5) __step({ on: "mix", k: "Mélange", t: "Verse 50,0 mL de mélange eau-acétone dans l'éprouvette : clique sur le flacon et maintiens le bouton.", why: "mix", cam: "prep", v: ST.Vep > 0 ? "V = " + fmt(ST.Vep, 1) + " mL" : "" });
  if (ST.Vbk < 1 && ST.Vep >= 49.5) __step({ on: "ep", k: "Bécher", t: "Verse le contenu de l'éprouvette dans le bécher.", why: "mix", cam: "bk", v: "V = " + fmt(ST.Vep, 1) + " mL" });
  // 3) bain-marie à 25 °C, agitation, cellule, température stable
  if (ST.Vrcl === 0) {
    if (ST.Tset == null) __step({ on: "agit", k: "Bain-marie", t: "Règle le bain-marie thermostaté à 25 °C (clic sur l'agitateur).", why: "bath", cam: "ag" });
    if (!ST.stir) __step({ on: "agit", k: "Agitation", t: "Mets l'agitation en marche.", why: "stir", cam: "bk" });
    if (ST.cellAt !== "bk") __step({ on: "cell", k: "Cellule", t: "Plonge la cellule dans le bécher (anneaux sous la surface).", why: "cell", cam: "bk" });
    if (ST.Vbk > 0 && ST.cellAt === "bk" && Math.abs(ST.Tm - tAim()) > 0.25) __step({ on: "cm", k: "Température", t: "Attends que le mélange soit à " + tAim() + ",0 °C (lu sur le conductimètre). ⏩ en haut accélère l'attente.", why: "bath", cam: "scr", ...Tv });
    // 4) 1,00 mL de RCl à la pipette
    if (ST.pip.V < 0.995) __step({ on: "pip", k: "Prélèvement", t: "Prélève 1,00 mL de 2-chloro-2-méthylpropane : clique sur la pipette et maintiens le bouton.", why: "pip", cam: "prep", v: ST.pip.V > 0 ? "V = " + fmt(ST.pip.V, 2) + " mL" : "" });
    if (ST.pip.V > 1.005) __step({ on: "pip", k: "Ajustage", t: "Trop de liquide : ajuste au trait de 1,00 mL (l'excès va au bac).", why: "pip", cam: "prep", v: "V = " + fmt(ST.pip.V, 2) + " mL" });
    __step({ on: "pip", k: "t = 0", t: "Verse le RCl dans le bécher, puis déclenche aussitôt le chronomètre.", why: "add", cam: "bk", v: "V = " + fmt(ST.pip.V, 2) + " mL" });
  }
  if (ST.chr.t0 == null) __step({ on: "chr", k: "Chronomètre", t: "Déclenche le chronomètre maintenant : t = 0 au moment du versement.", why: "add", cam: "chr" });
  // 5) mesures automatiques, σ_f
  if (ST.chr.t0 != null && !rowsDone()) __step({ on: "cm", k: "Mesures", t: "σ s'écrit seule dans le tableau aux dates prévues (jusqu'à 20 min). ⏩ accélère le temps.", why: "acc", cam: "scr", v: mmss(chrT()) + " · " + fmt(ST.sig, 1) });
  if (ST.chr.t0 != null && ST.sigF == null) __step({ on: "cm", k: "σ finale", t: "Attends la fin de la transformation (σ ne bouge plus, ≈ 40 min) puis note σ_f (clic sur le conductimètre).", why: "sigF", cam: "scr", v: mmss(chrT()) + " · " + fmt(ST.sig, 1) });
  // 6) exploitation dans le tableau
  if (ST.sigF != null) {
    for (const d of CALC) if (ST.ans["r" + d] == null && rowOf(d)) { __step({ on: "cm", k: "x / x_max", t: "Dans le tableau, calcule x/x_max = σ/σ_f à t = " + d + " min (2 chiffres après la virgule).", why: "rows", cam: "bk" }); break; }
    if (ST.ans.xm == null) __step({ on: "cm", k: "x_max", t: "Calcule x_max = n₀ = ρ·V₀/M en mmol (2 chiffres après la virgule).", why: "xmax", cam: "bk" });
    else if (ST.ans.x4 == null && rowOf(4)) __step({ on: "cm", k: "x(4 min)", t: "Calcule x à t = 4 min : x = x_max·σ/σ_f (en mmol).", why: "xmax", cam: "bk" });
    if (ST.ans.th == null) __step({ on: "cm", k: "t₁/₂", t: "Détermine t₁/₂ : la date où σ = σ_f/2 (courbe ou tableau).", why: "t12", cam: "bk" });
    if (!ST.ansV) __step({ on: "cm", k: "Vitesse", t: "Comment évolue la vitesse volumique v = (1/V)·dx/dt ? Choisis dans le tableau.", why: "speed", cam: "bk" });
    if (!ST.ansT40) __step({ on: "cm", k: "Température", t: "À 40 °C, t₁/₂ serait-il plus petit ou plus grand ? Choisis dans le tableau.", why: "temp", cam: "bk" });
  }
  { __step({ on: "cm", k: "Bilan", t: "Clique sur Évaluer pour le bilan de ta manipulation.", why: "eval", cam: "wide" }); }
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !(ST.rows.filter(Boolean).length >= 3);
  const key = g.on + g.t; if (key === lastKey) return; lastKey = key;
  el.querySelector(".n").textContent = "Guide"; el.querySelector(".k").textContent = g.k; el.querySelector(".t").textContent = g.t; el.querySelector(".h").textContent = g.h || "";
  /*guide-tient*/ if (g.cam && ST.guide && !ST.demo && !(CAM_FIX.has(camFocus) && (ST.busy || ST.q.length || ST.camNext || ST.pouring || ST.legend))) look(g.cam);
}

/* ------------------------------------------------------------ file de gestes et briques de versement */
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
const fallTo = (o, local) => gpos(o, local);
const bkSurf = (dx = 0) => new THREE.Vector3(BKP.x + dx, BKP.y + 0.004 + hBk(vTot()), BKP.z);
const tick0 = () => ST.q.push({ obj: new THREE.Object3D(), to: [0, 0, 0], dur: 0.05, up: 0 });
async function waitC(cond) { while (!cond()) { if (ST.demo) await demoTick(); else await new Promise((r) => setTimeout(r, 50)); } }

/* ------------------------------------------------------------ mélange eau-acétone → éprouvette (versement maintenu) */
function startMix() {
  const F0 = ST.mFlow; if (F0) { if (!F0.back) { F0.on = true; F0.idle = 0; L.ctl.enabled = false; } else busyToast(); return; }
  if (isBusy()) return busyToast();
  if (ST.Vep >= 54.5) return toast("L'éprouvette est pleine.");
  const b = X.mix, th = -1.95, P = pose(EP.x - 0.004, EP_H + 0.03, EP.z, th, 0.19); L.ctl.enabled = false;
  ST.mFlow = { on: true, ready: false, back: false, idle: 0, k: 0, short: 0, V0: ST.Vep };
  showProduct(b, camPour(new THREE.Vector3(EP.x, EP_H * 0.7, EP.z), 1.2), b, null, 0.55, 0);
  capOff(b.userData.cap, [MIXP.x + 0.07, 0.011, MIXP.z + 0.05]);
  go(b, [{ to: [MIXP.x, 0.3, EP.z - 0.02], dur: 0.8, up: 0.02 }, { to: P, rot: [0, 0, th], dur: 0.7, up: 0, at: () => { if (ST.mFlow) ST.mFlow.ready = true; X.mixNeck.visible = true; } }]);
}
function stopMix() { const F = ST.mFlow; if (!F || !F.on) return; F.on = false; F.idle = 1.4; L.ctl.enabled = true; if (!F.ready) { F.short = 0.45; toast("Garde le bouton appuyé : le mélange coule tant que tu maintiens.", ""); } }
async function autoMix(target = VMIX) { if (ST.Vep >= target - 0.3) return; startMix(); await waitC(() => !ST.mFlow || ST.Vep >= target - 0.35 || !ST.mFlow.on); stopMix(); await waitC(() => !isBusy()); }
function doEpToBk() {
  if (isBusy()) return busyToast(); if (ST.Vep < 0.5) return toast("L'éprouvette est vide : mesure d'abord le mélange.");
  if (ST.cellAt === "bk") return toast("Ressors d'abord la cellule du bécher.");
  if (ST.Vbk + ST.Vep > 95) return toast("Le bécher déborderait : vide-le d'abord.");
  const e = X.ep, th = -2.0, P = pose(BKP.x - 0.013, BKP.y + 0.098, BKP.z, th, EP_H); look("bk");
  go(e, [{ to: [EP.x, 0.12, EP.z], dur: 0.5, up: 0 }, { to: [P[0], P[1], P[2]], rot: [0, 0, -0.6], dur: 0.9, up: 0.03 }, { to: P, rot: [0, 0, th], dur: 0.6, up: 0, at: () => { ST.epPour = { V0: ST.Vep, rate: Math.max(12, ST.Vep / 2.2) }; } }]);
}
function epReturn() { const e = X.ep; go(e, [{ to: () => e.position.toArray(), rot: [0, 0, -0.5], dur: 0.5, up: 0 }, Object.assign(homeOf("ep"), { dur: 0.9, up: 0.04 })]); }
function doEpBin() {
  if (isBusy()) return busyToast(); if (ST.Vep < 0.2) return toast("L'éprouvette est vide.");
  const e = X.ep, th = -2.1, P = pose(BINP.x - 0.01, 0.17, BINP.z, th, EP_H); look("bin");
  go(e, [{ to: [EP.x, 0.12, EP.z], dur: 0.4, up: 0 }, { to: P, rot: [0, 0, -0.6], dur: 1.2, up: 0.03 }, { to: P, rot: [0, 0, th], dur: 0.5, up: 0, at: () => { ST.epPour = { V0: ST.Vep, rate: Math.max(15, ST.Vep / 1.5), bin: true }; } }]);
}

/* ------------------------------------------------------------ pipette graduée 1 mL (versement maintenu pour prélever) */
const pipOver = (p) => [p.x, 0.13, p.z];
function pipUp() { const P = X.pip; if (ST.pip.at === "flask") go(P, [{ to: pipOver(RCP), dur: 0.5, up: 0 }]); ST.pip.at = "air"; }
function startPip() {
  const F0 = ST.pFill; if (F0) { if (!F0.back) { F0.on = true; F0.idle = 0; L.ctl.enabled = false; } else busyToast(); return; }
  if (isBusy()) return busyToast(); if (ST.pip.V >= 1.14) return toast("La pipette est pleine : ajuste au trait.");
  const P = X.pip, rc = X.rcl; L.ctl.enabled = false; ST.pFill = { on: true, ready: false, idle: 0, k: 0, short: 0 };
  if (ST.pip.at === "flask") { ST.pFill.ready = true; return; }
  showProduct(rc, { p: [RCP.x - 0.17, 0.25, RCP.z + 0.24], t: [RCP.x, 0.11, RCP.z] }, P, null, 0.5, 0.9); /*realisme*/ // vue de côté : la pipette et son liquide qui monte se détachent sur le fond, pas devant le flacon d'eau-acétone
  capOff(rc.userData.cap, [RCP.x + 0.055, 0.011, RCP.z + 0.04]);
  const st = ST.pip.at === "home" ? [{ to: [PIP_HOME[0], 0.12, PIP_HOME[2]], rot: [0, 0, 0], dur: 0.8, up: 0 }] : [];
  go(P, [...st, { to: pipOver(RCP), rot: [0, 0, 0], dur: 0.8, up: 0.03 }, { to: [RCP.x, 0.012, RCP.z], dur: 0.6, up: 0, at: () => { ST.pip.at = "flask"; if (ST.pFill) ST.pFill.ready = true; } }]);
}
function stopPip() { const F = ST.pFill; if (!F || !F.on) return; F.on = false; F.idle = 0.6; L.ctl.enabled = true; if (!F.ready) { F.short = 0.4; toast("Garde le bouton appuyé : le liquide monte tant que tu maintiens.", ""); } }
async function autoPip() { if (ST.pip.V < 0.995) { startPip(); await waitC(() => !ST.pFill || ST.pip.V >= 0.995 || !ST.pFill.on); stopPip(); await waitC(() => !isBusy()); } if (ST.pip.V > 1.005) { doAdjust(); await waitC(() => !isBusy()); } }
function doAdjust() {
  if (isBusy()) return busyToast(); if (ST.pip.V <= 1.005) return toast("Le niveau est déjà au trait ou en dessous.");
  const P = X.pip; look("bin"); pipUp();
  go(P, [{ to: [BINP.x, 0.16, BINP.z], dur: 1.2, up: 0.04, at: () => { ST.dropT = { t: 0, n: 3, tip: P }; } }, { to: [BINP.x, 0.16, BINP.z], dur: 1.6, up: 0, at: () => { ST.pip.V = 1 + (Math.random() - 0.5) * 0.006; log("good", "Pipette ajustée au trait : V₀ = " + fmt(ST.pip.V, 2) + " mL (l'excès au bac, jamais dans le flacon).", "pip"); } },
    { to: pipOver(RCP), dur: 1.2, up: 0.04, at: () => look("prep") }]);
}
function pipHome(atEnd) { const P = X.pip; go(P, [{ to: () => [P.position.x, 0.2, P.position.z], rot: [0, 0, 0], dur: 0.5, up: 0 }, { to: [PIP_HOME[0], 0.12, PIP_HOME[2]], dur: 1.0, up: 0.03 }, { to: PIP_HOME, rot: PIP_ROT, dur: 0.8, up: 0, at: () => { ST.pip.at = "home"; if (atEnd) atEnd(); } }]); }
function doPipToBk() {
  if (isBusy()) return busyToast(); if (ST.pip.V < 0.01) return toast("La pipette est vide : prélève d'abord le RCl.");
  const P = X.pip, rc = X.rcl, wasIn = ST.pip.at === "flask"; lookAt("@obs", { p: [BKP.x + 0.1, 0.33, BKP.z + 0.25], t: [BKP.x - 0.01, BKP.y + 0.03, BKP.z] }); pipUp(); /*realisme*/
  if (rc.userData.cap.userData.off) capOn(rc.userData.cap);
  const tip = [BKP.x - 0.0195, BKP.y + 0.042, BKP.z + 0.004];
  go(P, [{ to: [tip[0], 0.3, tip[2]], rot: [0, 0, 0], dur: wasIn ? 1.1 : 0.9, up: 0.03 }, { to: tip, rot: [0, 0, -0.12], dur: 0.7, up: 0, at: () => { ST.pDrain = { rate: 0.38, to: "bk" }; ST.vLu = r2(ST.pip.V); } }]);
}
function doPipBin() {
  if (isBusy()) return busyToast(); if (ST.pip.V < 0.01) return toast("La pipette est vide.");
  const P = X.pip, rc = X.rcl; look("bin"); pipUp(); if (rc.userData.cap.userData.off) capOn(rc.userData.cap);
  go(P, [{ to: [BINP.x, 0.16, BINP.z], dur: 1.2, up: 0.04, at: () => { ST.pDrain = { rate: 0.6, to: "bin" }; } }]);
}

/* ------------------------------------------------------------ agitateur, bain-marie thermostaté */
function doStir() { if (isBusy()) return busyToast(); ST.stir = !ST.stir; X.agLed.material.emissiveIntensity = ST.stir ? 1.6 : 0.05; look("bk"); log(ST.stir ? "good" : "warn", ST.stir ? "Agitation en marche : le barreau aimanté tourne." : "Agitation arrêtée.", ST.stir ? "stir" : "noStir"); }
function doBath(T) {
  if (isBusy()) return busyToast(); ST.Tset = T; X.heatLed.material.emissiveIntensity = T == null ? 0.05 : 1.4; look("ag");
  if (T == null) log("warn", "Thermostat arrêté : le bain revient à la température de la salle.", "noBath");
  else log(T === 25 ? "good" : "info", "Bain-marie thermostaté réglé à " + T + " °C." + (T === 40 ? " (essai à plus haute température)" : ""), T === 25 ? "bath" : "temp");
  if (ST.Vrcl > 0 && ST.chr.t0 != null && xRatio() < 0.9) once("bathMid", "warn", "Température changée pendant la transformation.", "notEq");
}

/* ------------------------------------------------------------ cellule, étalonnage, rinçage */
const CELL_AT = { home: () => CELL_HOME, std: () => [STDP.x, 0.128, STDP.z], bk: () => [BKP.x + 0.011, BKP.y + 0.125, BKP.z + 0.003], rinse: () => [BINP.x, 0.25, BINP.z] };
function moveCell(where, atEnd) {
  const c = X.cell, to = CELL_AT[where](), from = c.position;
  if (ST.cellAt === "std") ST.dirty = true;
  if (ST.cellAt !== "home") ST.cellAt = "air";
  go(c, [{ to: [from.x, 0.33, from.z], dur: 0.6, up: 0 }, { to: [to[0], 0.33, to[2]], dur: 0.9, up: 0.02 }, { to, dur: 0.6, up: 0, at: () => { ST.cellAt = where === "rinse" ? "air" : where; if (atEnd) atEnd(); } }]);
}
function doCellStd() {
  if (isBusy()) return busyToast(); if (ST.cellAt === "std") return toast("La cellule est déjà dans l'étalon.");
  look("cm"); moveCell("std", () => { setTimeout(() => look("scr"), 300); log("info", "Cellule dans la solution étalon de KCl (12,88 mS/cm à 25 °C).", "cal"); });
}
function doCellBk() {
  if (isBusy()) return busyToast(); if (ST.cellAt === "bk") return toast("La cellule est déjà dans le bécher.");
  look("bk"); moveCell("bk", () => {
    if (ST.dirty) { ST.contam = Math.max(ST.contam, 0.3); ST.run.dirtyIn = true; once("dirtyIn", "bad", "Cellule plongée sans rinçage : quelques gouttes d'étalon (K⁺, Cl⁻) passent dans le bécher.", "dirty"); }
    ST.dirty = false; if (ST.Vbk < 1) log("warn", "Cellule dans un bécher vide : rien à mesurer.", "dry"); else if (imm() < 0.99) log("warn", "Cellule mal immergée : trop peu de liquide dans le bécher.", "dry"); else log("good", "Cellule immergée dans le mélange : le conductimètre affiche σ et T.", "cell");
    setTimeout(() => look("scr"), 400);
  });
}
function doCellOut() { if (isBusy()) return busyToast(); if (ST.cellAt === "home") return toast("La cellule est sur son support."); if (ST.cellAt === "std") ST.dirty = true; look("cm"); moveCell("home", () => log("info", "Cellule ressortie, remise sur son support.", "cell")); }
function doCal() {
  if (isBusy()) return busyToast(); if (ST.cellAt !== "std") return toast("Pour étalonner, plonge d'abord la cellule dans la solution étalon (KCl).", "bad");
  look("scr"); const k = X.calKey; go(k, [{ to: () => k.position.clone().add(new THREE.Vector3(0, 0, -0.003)).toArray(), dur: 0.2, up: 0 }, { to: () => k.position.clone().add(new THREE.Vector3(0, 0, 0.003)).toArray(), dur: 0.2, up: 0, at: () => {
    ST.cal = true; ST.calF = 1; ST.dirty = true; log("good", "Conductimètre étalonné sur la solution étalon : σ = 12,88 mS/cm à 25 °C.", "cal"); toast("Étalonnage fait : 12,88 mS/cm", "good"); } }]);
}
function doRinse() {
  if (isBusy()) return busyToast(); if (ST.cellAt === "bk") return toast("Ressors d'abord la cellule du bécher.");
  const w = X.wash, wp = [BINP.x + 0.085, 0.07, BINP.z + 0.01]; look("bin");
  moveCell("rinse");
  go(w, [{ to: [wp[0], 0.2, wp[2]], dur: 1.0, up: 0.03 }, { to: wp, rot: [0, 0, 0.45], dur: 0.6, up: 0, at: () => { ST.rinse = { t: 1.8 }; } }, { to: wp, rot: [0, 0, 0.45], dur: 1.9, up: 0, at: () => { ST.dirty = false; log("good", "Cellule rincée à l'eau distillée au-dessus du bac.", "rinse"); } },
    { to: [wp[0], 0.2, wp[2]], rot: [0, 0, 0], dur: 0.5, up: 0 }, Object.assign(homeOf("wash"), { dur: 0.9, up: 0.03 })]);
  moveCell("home");
}

/* ------------------------------------------------------------ chronomètre, σ_f, temps accéléré, vider */
function doChr() {
  if (isBusy() && !ST.pDrain) return busyToast(); look("chr");
  const k = X.chStart; go(k, [{ to: () => k.position.clone().add(new THREE.Vector3(0, -0.002, 0)).toArray(), dur: 0.12, up: 0 }, { to: () => k.position.clone().add(new THREE.Vector3(0, 0.002, 0)).toArray(), dur: 0.12, up: 0 }]);
  if (ST.chr.t0 == null) { ST.chr = { on: true, t0: ST.simT, stop: 0 }; ST.lag = ST.tAdd != null ? ST.simT - ST.tAdd : null; ST.run.calOk = ST.cal;
    if (ST.tAdd == null) log("warn", "Chronomètre déclenché avant l'ajout du RCl.", "early"); else if (ST.lag > 10) log("bad", "Chronomètre déclenché " + fmt(ST.lag, 0) + " s après le versement du RCl.", "late"); else log("good", "Chronomètre déclenché au versement du RCl : t = 0.", "add");
    showTable(); return; }
  if (ST.chr.on) { ST.chr.on = false; ST.chr.stop = ST.simT; log("warn", "Chronomètre arrêté à " + mmss(chrT()) + " : plus aucune mesure ne s'écrit.", "acc"); return; }
  ST.chr.on = true; ST.chr.t0 += ST.simT - ST.chr.stop; log("info", "Chronomètre relancé.", "acc");
}
function doChrReset() { if (isBusy()) return busyToast(); ST.chr = { on: false, t0: null, stop: 0 }; ST.lag = null; ST.rows = DATES.map(() => null); ST.sigF = null; ST.ans = {}; ST.ansV = ST.ansT40 = null; X.lcdCh.set("00:00", ""); log("warn", "Chronomètre remis à zéro : les mesures du tableau sont effacées.", "acc"); renderTable(); }
function noteSigF() {
  if (isBusy()) return busyToast(); if (ST.cellAt !== "bk" || ST.Vbk < 1) return toast("Plonge d'abord la cellule dans le mélange réactionnel.", "bad");
  if (ST.Vrcl <= 0) return toast("Le RCl n'a pas encore été versé.", "bad");
  ST.sigF = r1(ST.sig); ST.sigFx = xRatio(); ST.ans = Object.fromEntries(Object.entries(ST.ans).filter(([k]) => k === "xm")); look("scr");
  const early = ST.sigFx < 0.99; log(early ? "bad" : "good", "σ_f noté : " + fmt(ST.sigF, 1) + " mS/cm à " + mmss(chrT()) + "." + (early ? " σ augmentait encore." : ""), early ? "sigFearly" : "sigF");
  toast("σ_f = " + fmt(ST.sigF, 1) + " mS/cm", early ? "bad" : "good"); showTable(); renderTable();
}
function setAcc(v) { ST.acc = v != null ? v : [1, 10, 30, 60][([1, 10, 30, 60].indexOf(ST.acc) + 1) % 4]; const b = $("#btnAcc"); if (b) { b.textContent = "⏩ ×" + ST.acc; b.classList.toggle("on", ST.acc > 1); } if (ST.acc > 1) once("accH", "info", "Temps accéléré ×" + ST.acc + " (jamais pendant un geste).", "acc"); }
function doBkBin() {
  if (isBusy()) return busyToast(); if (ST.cellAt === "bk") return toast("Ressors d'abord la cellule du bécher.");
  if (vTot() < 0.01) return toast("Le bécher est vide.");
  const b = X.bk, th = 2.0, P = pose(BINP.x + 0.03, 0.2, BINP.z, th, BK_H); look("bin");
  go(b, [{ to: [BKP.x, 0.22, BKP.z], dur: 0.6, up: 0 }, { to: P, rot: [0, 0, 0.5], dur: 1.2, up: 0.03 }, { to: P, rot: [0, 0, th], dur: 0.5, up: 0, at: () => { ST.bkPour = { t: 1.6, V0: vTot() }; } },
    { to: P, rot: [0, 0, th], dur: 1.7, up: 0, at: () => { emptyReaction(); log("info", "Mélange réactionnel versé dans le bidon des solvants halogénés ; bécher rincé. Essai nº " + ST.attempts + ".", "bin"); } },
    { to: P, rot: [0, 0, 0.4], dur: 0.5, up: 0 }, Object.assign(homeOf("bk"), { dur: 1.2, up: 0.04 })]);
}
function emptyReaction() {
  Object.assign(ST, { Vbk: 0, Vrcl: 0, vLu: null, nUnd: 0, nR: 0, x: 0, contam: 0, tAdd: null, lag: null, Tadd: null, rows: DATES.map(() => null), sigF: null, sigFx: null, chr: { on: false, t0: null, stop: 0 },
    run: { calOk: null, noStir: 0, Tmin: 99, Tmax: -99, bathAtAdd: null, dirtyIn: false, imm: 1 }, ans: {}, ansV: null, ansT40: null, attempts: ST.attempts + 1, bkPour: null });
  X.lcdCh.set("00:00", ""); renderTable();
}

/* ------------------------------------------------------------ menus (items { ic, t, run } ; versement maintenu : hold + start/stop, run = geste complet) */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o));
  if (name === "mix") I("⏬", "Verser dans l'éprouvette (maintenir)", () => autoMix(), { hold: true, start: startMix, stop: stopMix, on: () => !!(ST.mFlow && ST.mFlow.on), s: "≈ 9 mL/s · V = " + fmt(ST.Vep, 1) + " mL" });
  if (name === "ep") { if (ST.Vep > 0.2) { I("⤵", "Verser les " + fmt(ST.Vep, 1) + " mL dans le bécher", doEpToBk); I("🗑", "Vider l'éprouvette au bac", doEpBin, { d: true }); } else I("⏬", "Remplir l'éprouvette au flacon eau-acétone", () => autoMix(), { hold: true, start: startMix, stop: stopMix, on: () => !!(ST.mFlow && ST.mFlow.on) }); }
  if (name === "pip" || name === "rcl") {
    if (ST.pip.V < 1.14) I("⬆", "Prélever le 2-chloro-2-méthylpropane (maintenir)", () => autoPip(), { hold: true, start: startPip, stop: stopPip, on: () => !!(ST.pFill && ST.pFill.on), s: "V = " + fmt(ST.pip.V, 2) + " mL" });
    if (ST.pip.V > 1.005) I("🎯", "Ajuster au trait de 1,00 mL (excès au bac)", doAdjust);
    if (ST.pip.V > 0.01) { I("⤵", "Verser dans le bécher (pointe contre la paroi)", doPipToBk, { s: "V = " + fmt(ST.pip.V, 2) + " mL" }); I("🗑", "Vider la pipette au bac", doPipBin, { d: true }); }
  }
  if (name === "agit") {
    I(ST.stir ? "⏹" : "🌀", ST.stir ? "Arrêter l'agitation" : "Mettre l'agitation en marche", doStir);
    if (ST.Tset !== 25) I("🌡", "Bain-marie thermostaté à 25 °C", () => doBath(25), { s: "bain : " + fmt(ST.Tb, 1) + " °C" });
    if (ST.Tset !== 40) I("🔥", "Bain-marie à 40 °C (essai à chaud)", () => doBath(40));
    if (ST.Tset != null) I("❄", "Arrêter le chauffage du bain", () => doBath(null), { d: true });
  }
  if (name === "bk") { I("👁", "Observer le bécher", () => look("bk"), { s: ST.Vbk > 0 ? fmt(ST.Vbk, 1) + " mL de mélange" + (ST.Vrcl ? " + " + fmt(ST.Vrcl, 2) + " mL de RCl" : "") : "vide" }); if (vTot() > 0.01) I("🗑", "Vider le bécher au bac (recommencer)", doBkBin, { d: true }); }
  if (name === "cell") {
    if (ST.cellAt !== "std") I("🧪", "Plonger dans la solution étalon (KCl)", doCellStd);
    if (ST.cellAt !== "bk") { I("💧", "Rincer à l'eau distillée (pissette)", doRinse); I("⬇", "Plonger dans le bécher", doCellBk); }
    if (ST.cellAt !== "home") I("⬆", "Ressortir la cellule (support)", doCellOut);
  }
  if (name === "std") I("🧪", "Plonger la cellule dans l'étalon", doCellStd);
  if (name === "wash") I("💧", "Rincer la cellule à l'eau distillée", doRinse);
  if (name === "cm") {
    I("⚙", "Étalonner (CAL) sur l'étalon 12,88 mS/cm", doCal, { s: ST.cellAt === "std" ? "cellule dans l'étalon" : "cellule à mettre dans l'étalon" });
    I("👁", "Lire l'afficheur", () => look("scr"));
    if (ST.Vrcl > 0) I("🏁", "Noter σ_f (valeur finale)", noteSigF, { s: tShow(chrT()) });
    I("📋", "Voir le tableau des mesures", () => { showTable(); $("#exao").hidden = false; });
  }
  if (name === "chr") { I(ST.chr.t0 == null ? "▶" : ST.chr.on ? "⏸" : "▶", ST.chr.t0 == null ? "Démarrer le chronomètre (t = 0)" : ST.chr.on ? "Arrêter le chronomètre" : "Relancer le chronomètre", doChr); if (ST.chr.t0 != null) I("↺", "Remettre à zéro (efface les mesures)", doChrReset, { d: true }); I("⏩", "Accélérer le temps (×" + [1, 10, 30, 60][([1, 10, 30, 60].indexOf(ST.acc) + 1) % 4] + ")", () => setAcc()); }
  if (name === "bin") I("🗑", "Solvants halogénés : mélange, excès de RCl", () => toast("Clique sur le bécher, l'éprouvette ou la pipette pour les vider ici."));
  return items;
}
const NAMES = { mix: "Flacon eau-acétone", ep: "Éprouvette graduée 50 mL", rcl: "2-chloro-2-méthylpropane", pip: "Pipette graduée 1 mL", bk: "Bécher 100 mL", agit: "Agitateur chauffant · bain-marie", cell: "Cellule de conductimétrie", cm: "Conductimètre", std: "Solution étalon KCl", wash: "Pissette d'eau distillée", chr: "Chronomètre", bin: "Déchets" };
const INFO = {
  mix: "<b>Mélange eau-acétone</b> (70 % / 30 %) : l'eau est le réactif en excès ; l'acétone dissout le RCl. Inflammable.",
  ep: "<b>Éprouvette graduée 50 mL</b> : mesure 50,0 mL de mélange (lecture au bas du ménisque).",
  rcl: "<b>2-chloro-2-méthylpropane</b> (CH₃)₃C–Cl : réactif limitant ; son hydrolyse forme les ions <b>H₃O⁺</b> (1 charge +) et <b>Cl⁻</b> (1 charge −) qui rendent la solution conductrice. ρ = 0,842 g/mL, M = 92,57 g/mol. Inflammable.",
  pip: "<b>Pipette graduée 1 mL</b> (0,01 mL) avec sa poire : prélève V₀ = 1,00 mL de RCl.",
  bk: "<b>Bécher 100 mL</b> : mélange réactionnel, barreau aimanté, dans le bain-marie.",
  agit: "<b>Agitateur magnétique chauffant</b> : agitation et thermostat du bain-marie (25 °C ou 40 °C). La température est un facteur cinétique.",
  cell: "<b>Cellule de conductimétrie</b> : deux anneaux de platine à immerger entièrement ; une sonde de température y est intégrée.",
  cm: "<b>Conductimètre</b> : affiche la conductivité σ (mS/cm, ramenée à 25 °C) et la température de la solution. Étalonnage par CAL.",
  std: "<b>Solution étalon</b> KCl 0,100 mol/L : σ = 12,88 mS/cm à 25 °C, pour étalonner.",
  wash: "<b>Pissette d'eau distillée</b> : eau sans ions, pour rincer la cellule.",
  chr: "<b>Chronomètre</b> : t = 0 à l'instant où le RCl est versé. Les mesures (t, σ) s'écrivent seules dans le tableau.",
  bin: "<b>Bidon de récupération</b> : solvants organiques halogénés.",
};
const HELP_KEY = { mix: 0, ep: 1, rcl: 2, pip: 3, bk: 4, agit: 5, cm: 6, cell: 7, std: 8, wash: 9, chr: 10, bin: 11 };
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
    const b = document.createElement("button"); b.type = "button"; b.className = "mi" + (it.hold ? " hold" : "") + (it.d ? " danger" : ""); b.innerHTML = `<span class="ic">${it.ic}</span><span>${it.t}</span>${it.s ? "<small>" + it.s + "</small>" : ""}`;
    if (it.hold) { const st = it.start || startPour, sp = it.stop || stopPour, on = it.on || (() => ST.pouring); b.addEventListener("pointerdown", (e) => { e.preventDefault(); stepFollow(name); st(); }); const stop = () => { if (on()) { sp(); closeMenu(); } }; b.addEventListener("pointerup", stop); b.addEventListener("pointerleave", stop); b.addEventListener("pointercancel", stop); }
    else b.onclick = () => { closeMenu(); stepFollow(name); it.run(); };
    m.append(b);
  }
  m.hidden = false; const r = m.getBoundingClientRect(); m.style.left = clamp(x + 12, 8, window.innerWidth - r.width - 8) + "px"; m.style.top = clamp(y - 20, 8, window.innerHeight - r.height - 8) + "px";
}
function onClick(name, x, y) { /*resultat-clic*/ if (name && ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && camFocus !== RESVIEW[name]) { focusTool(name); return; } /* expérience finie : 1er clic = résultat légendé, 2e clic = menu */ if (!name) return; focusTool(name); openMenu(name, x || window.innerWidth / 2, y || window.innerHeight / 2); }
/* ------------------------------------------------------------ rendu, caméra, souris */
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


/* ------------------------------------------------------------ simulation : température, dissolution, réaction, conductimètre, chronomètre */
function simulate(dtE) {
  const n = Math.max(1, Math.ceil(dtE / 1.5)), h = dtE / n;
  for (let s = 0; s < n; s++) {
    ST.simT += h;
    const Tt = ST.Tset != null ? ST.Tset : ST.Tamb + 0.5 * Math.sin(ST.simT / 900);
    ST.Tb += (Tt - ST.Tb) * (1 - Math.exp(-h / (ST.Tset != null ? 140 : 500)));
    if (ST.Vbk > 0) ST.Tm += (ST.Tb - ST.Tm) * (1 - Math.exp(-h / (ST.stir ? 50 : 140))); else ST.Tm = ST.Tamb;
    if (ST.tAdd == null && ST.Vrcl > 0 && ST.Vbk > 10) { ST.tAdd = ST.simT; ST.Tadd = ST.Tm; ST.run.bathAtAdd = ST.Tset; if (ST.chr.t0 != null) ST.lag = ST.chr.t0 - ST.tAdd; }
    if (ST.Vbk > 10 && (ST.nUnd > 0 || ST.nR > 0)) {
      const kd = ST.stir ? 0.3 : 0.006, dn = ST.nUnd * (1 - Math.exp(-kd * h)); ST.nUnd -= dn; ST.nR += dn;
      const dx = ST.nR * (1 - Math.exp(-kOf(ST.Tm) * h)); ST.nR -= dx; ST.x += dx;
      if (xRatio() < 0.9) { if (!ST.stir) ST.run.noStir += h; ST.run.Tmin = Math.min(ST.run.Tmin, ST.Tm); ST.run.Tmax = Math.max(ST.run.Tmax, ST.Tm); }
    }
    const target = ((ST.cellAt === "std" ? SIG_STD : sigTrue()) * ST.calF) * imm();
    ST.sig += (target - ST.sig) * (1 - Math.exp(-h / 2));
    if (ST.chr.on) { const tc = ST.simT - ST.chr.t0; let ch = false;
      DATES.forEach((d, i) => { if (ST.rows[i] || tc < d * 60) return; ch = true;
        if (ST.cellAt === "bk" && ST.Vbk > 0) { const im = imm(); ST.rows[i] = { s: r1(Math.max(0, ST.sig + (Math.random() - 0.5) * 0.08)), imm: im }; if (im < 0.99 && ST.Vrcl > 0) ST.run.imm = Math.min(ST.run.imm, im); }
        else { ST.rows[i] = { s: null, miss: true }; once("miss", "bad", "Mesure manquée à t = " + d + " min : la cellule n'était pas dans le bécher.", "dry"); } });
      if (ch) { showTable(); renderTable(); } }
  }
}
function tick(dt) {
  /*maj-positions*/ L.g.updateMatrixWorld(); // positions à jour pour les filets, même sans nouvelle image
  /*legende-tick*/ try { legendTick(); } catch (e) { console.error(e); }
  /*liquide-vif*/ if (window.__LIQS) { for (const m of window.__LIQS) m.emissive.copy(m.color).multiplyScalar(0.45); if (!window.__liqRO) { window.__liqRO = 1; L.scene.traverse((o) => { if (o.material && window.__LIQS.includes(o.material) && o.renderOrder < 3.5) o.renderOrder = 3.5; }); } }
  if ($("#overlay").hidden === false) return;
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt);
  /*camera-suivi*/ if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q[0] && ST.q[0].obj && !L.tw && !CAM_FIX.has(camFocus)) { const wp = new THREE.Vector3(); ST.q[0].obj.getWorldPosition(wp); wp.y -= 0.03; const d = wp.sub(L.ctl.target).multiplyScalar(Math.min(1, dt * 3)); L.ctl.target.add(d); L.cam.position.add(d); } if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); } // fin du geste : la caméra revient sur la vue de l'action en cours
  // temps de l'expérience : accéléré seulement quand aucun geste n'est en cours
  const gest = ST.q.length || ST.mFlow || ST.pFill || ST.epPour || ST.bkPour || ST.pDrain || ST.rinse;
  simulate(dt * (gest ? 1 : ST.acc));
  // versement maintenu : mélange eau-acétone → éprouvette
  if (ST.mFlow) { const F = ST.mFlow, b = X.mix, pour = F.ready && (F.on || F.short > 0);
    if (!F.on && F.short > 0) F.short -= dt;
    if (pour) { F.k = Math.min(1, F.k + dt * 2.2); const room = 55 - ST.Vep; if (room <= 0) { F.on = false; F.short = 0; F.idle = 0.6; L.ctl.enabled = true; toast("L'éprouvette est pleine."); } else ST.Vep += Math.min(room, (window.__fast ? 60 : 9) * F.k * dt * (0.9 + Math.random() * 0.2));
      arcPour(X.arc, gpos(b, [0, 0.19, 0]), new THREE.Vector3(EP.x, 0.011 + hEp(ST.Vep), EP.z), 0.0024 + 0.0016 * F.k, 0.12); }
    else { X.arc.visible = false; F.k = 0; }
    if (!F.on && !(F.short > 0) && F.ready && !F.back) { F.idle -= dt; if (F.idle <= 0 && !ST.q.length) { F.back = true; X.arc.visible = false; X.mixNeck.visible = false; if (ST.Vep - F.V0 > 0.05) log("info", "Mélange eau-acétone versé dans l'éprouvette : V = " + fmt(ST.Vep, 1) + " mL.", "mix");
      go(b, [{ to: () => [MIXP.x, 0.3, EP.z - 0.02], rot: [0, 0, 0], dur: 0.6, up: 0 }, Object.assign(homeOf("mix"), { dur: 0.9, up: 0.03, at: () => { ST.mFlow = null; capOn(b.userData.cap); } })]); } }
    if (!F.on && !F.ready && !ST.q.length) { F.ready = true; F.idle = 0; }
  }
  // versement maintenu : la pipette prélève le RCl
  if (ST.pFill) { const F = ST.pFill, pour = F.ready && (F.on || F.short > 0);
    if (!F.on && F.short > 0) F.short -= dt;
    if (pour) { F.k = Math.min(1, F.k + dt * 3); ST.pip.V = Math.min(1.15, ST.pip.V + (window.__fast ? 1 : 0.25) * F.k * dt * (0.92 + Math.random() * 0.16)); if (ST.pip.V >= 1.15) { F.on = false; F.short = 0; L.ctl.enabled = true; } }
    if (!F.on && !(F.short > 0) && F.ready) { F.idle -= dt; if (F.idle <= 0) { ST.pFill = null; log("info", "Pipette : " + fmt(ST.pip.V, 2) + " mL de RCl prélevés.", "pip"); } }
    if (!F.on && !F.ready && !ST.q.length) F.ready = true;
  }
  // éprouvette qui se vide dans le bécher (ou au bac)
  if (ST.epPour) { const P = ST.epPour, dV = Math.min(ST.Vep, P.rate * dt * (window.__fast ? 20 : 1)); ST.Vep -= dV;
    if (!P.bin) { ST.Tm = ST.Vbk > 0 ? (ST.Tm * ST.Vbk + ST.Tamb * dV) / (ST.Vbk + dV) : ST.Tamb; ST.Vbk += dV; }
    arcPour(X.arc, gpos(X.ep, [0, EP_H, 0]), P.bin ? new THREE.Vector3(BINP.x, 0.06, BINP.z) : bkSurf(-0.012), 0.0035, 0.1);
    if (ST.Vep <= 1e-4) { ST.Vep = 0; ST.epPour = null; X.arc.visible = false; if (P.bin) log("info", "Éprouvette vidée au bac.", "bin"); else { log(Math.abs(ST.Vbk - VMIX) > 2 ? "warn" : "good", "Mélange versé dans le bécher : " + fmt(ST.Vbk, 1) + " mL.", Math.abs(ST.Vbk - VMIX) > 2 ? "volMix" : "mix"); if (Math.abs(ST.Vbk - VMIX) > 2) once("volMix", "warn", "Volume de mélange différent de 50 mL.", "volMix"); } epReturn(); } }
  // bécher vidé au bac
  if (ST.bkPour) { const P = ST.bkPour; P.t -= dt; arcPour(X.arc, gpos(X.bk, [-BK_RI - 0.002, BK_H, 0]), new THREE.Vector3(BINP.x, 0.06, BINP.z), 0.0035, 0.1); if (P.t <= 0) { X.arc.visible = false; } }
  else if (!ST.mFlow && !ST.epPour && !ST.pDrain) X.arc.visible = false;
  // pipette qui se vide (pointe contre la paroi du bécher, ou au bac)
  if (ST.pDrain) { const P = ST.pDrain, dV = Math.min(ST.pip.V, P.rate * dt * (window.__fast ? 20 : 1)); ST.pip.V -= dV;
    if (P.to === "bk") { ST.Vrcl += dV; ST.nUnd += (RHO * dV) / MRCL; }
    const a = gpos(X.pip, [0, 0.001, 0]); arcPour(X.arc, a, P.to === "bk" ? bkSurf(-0.02) : new THREE.Vector3(BINP.x, 0.06, BINP.z), 0.0016, 0.05);
    if (ST.pip.V <= 1e-5) { ST.pip.V = 0; ST.pDrain = null; X.arc.visible = false;
      if (P.to === "bk") { const bad = Math.abs(ST.vLu - V0) > 0.02; log(bad ? "warn" : "good", "RCl versé dans le bécher : V₀ = " + fmt(ST.vLu, 2) + " mL, n₀ = ρ·V₀/M = " + fmt((RHO * ST.vLu) / MRCL * 1000, 2) + " mmol.", bad ? "volRcl" : "add"); if (ST.chr.t0 == null) toast("Déclenche le chronomètre maintenant !", "bad"); }
      else log("info", "Pipette vidée au bac.", "bin");
      pipHome(); } }
  // jet de la pissette sur la cellule ; gouttes de la pipette au bac
  if (ST.rinse) { ST.rinse.t -= dt; arcPour(X.arcW, gpos(X.wash, [-0.062, 0.178, 0]), gpos(X.cell, [0, -0.105, 0]), 0.0013, 0.35); if (ST.rinse.t <= 0) { ST.rinse = null; X.arcW.visible = false; } }
  if (ST.dropT) { const D = ST.dropT; D.t += dt; const ph = D.t / 0.45, i = Math.floor(ph), f = ph - i; if (i < D.n) { const a = gpos(X.pip, [0, 0.001, 0]); X.drop.visible = true; X.drop.position.set(a.x, lerp(a.y, 0.06, Math.min(1, f * 1.4)), a.z); } else { X.drop.visible = false; ST.dropT = null; } }
  // aspect : liquides, barreau, gouttes de RCl, afficheurs, câble
  { const V = vTot(), b = X.bk, lq = X.bkLiq, tl = Math.abs(b.rotation.z);
    if (tl < 0.4) { lq.visible = V > 0.05; lq.rotation.set(0, 0, 0); lq.scale.set(1, Math.max(1e-4, hBk(V)), 1); lq.position.set(0, 0.004 + hBk(V) / 2, 0); }
    else { const f = ST.bkPour ? Math.max(0, ST.bkPour.t / 1.6) : 1, hh = 0.012 * f; lq.visible = V > 0.05 && f > 0.02; lq.rotation.set(0, 0, -b.rotation.z); lq.scale.set(0.4, Math.max(1e-4, hh), 0.6); lq.position.set(-BK_RI + 0.009, BK_H - 0.012, 0); }
    if (ST.stir) X.bar.rotation.y += dt * 22;
    /*realisme*/ { const hS = tl < 0.4 && V > 0.05 ? 0.004 + hBk(V) : 0, on = ST.stir && V > 5 && hS > 0; X.vortex.visible = on; X.streaks.visible = on; if (on) { X.vortex.position.y = hS - 0.005; X.streaks.position.y = hS + 0.0004; X.streaks.rotation.z -= dt * 9; }
      if (hS > 0) { const imp = (ST.pDrain && ST.pDrain.to === "bk") || (ST.epPour && !ST.epPour.bin); ST.ripT = (ST.ripT || 0) - dt;
        if (imp && ST.ripT <= 0) { const r = X.ripples.find((q) => q.userData.t > 0.6) || X.ripples[0]; r.userData.t = 0; r.position.set(ST.pDrain ? -0.016 : -0.012, hS + 0.0006, 0); ST.ripT = 0.2; }
        for (const r of X.ripples) { const u = r.userData; u.t += dt; r.visible = u.t < 0.6; if (r.visible) { const sc = 0.002 + u.t * 0.026; r.scale.set(sc, sc, sc * 0.6); r.position.y = hS + 0.0006; r.material.opacity = 0.7 * (1 - u.t / 0.6); } } } else for (const r of X.ripples) r.visible = false; }
    const nn = n0(); X.bkDrops.visible = ST.Vbk > 1 && nn > 0 && ST.nUnd / nn > 0.06 && tl < 0.4; X.bkDrops.position.y = 0.004 + hBk(V) + 0.0008; X.bkDrops.rotation.y += dt * (ST.stir ? 6 : 0.2);
    const e = X.ep, et = Math.abs(e.rotation.z), lE = X.epLiq; lE.visible = ST.Vep > 0.05;
    if (et < 1) { const hh = hEp(ST.Vep); lE.scale.set(1, Math.max(1e-4, hh), 1); lE.position.set(0, 0.011 + hh / 2, 0); } else { const Lh = Math.min(EP_H - 0.03, hEp(ST.Vep)); lE.scale.set(1, Math.max(1e-4, Lh), 1); lE.position.set(0, EP_H - 0.004 - Lh / 2, 0); }
    const pl = X.pipLiq, ph = 0.046 + ST.pip.V * PIP_S; pl.visible = ST.pip.V > 0.002; pl.scale.set(1, ph, 1); pl.position.set(0, 0.004 + ph / 2, 0);
    X.lcdT.set(fmt(ST.Tb, 1), "°C");
    if (ST.cellAt === "bk" && ST.Vbk > 0 || ST.cellAt === "std") { X.lcdC.set(fmt(ST.sig, ST.sig < 10 ? 2 : 1), "mS/cm"); X.lcdCT.set("T " + fmt(ST.cellAt === "std" ? ST.Tamb : ST.Tm, 1), "°C"); } else { X.lcdC.set(ST.cellAt === "bk" ? "0,00" : "----", "mS/cm"); X.lcdCT.set("T --,-", "°C"); }
    X.lcdCh.set(mmss(chrT()), "");
    const c = X.cell.position, key = c.x.toFixed(4) + c.y.toFixed(4) + c.z.toFixed(4); if (key !== X.cableKey) { X.cableKey = key; const a = gpos(X.cell, [0, 0.085, 0]), z = gpos(X.cm, [0, 0.03, -0.066]), m1 = a.clone().lerp(z, 0.3), m2 = z.clone().add(new THREE.Vector3(0.02, 0.07, -0.06)); m1.y = Math.max(a.y + 0.04, 0.12); if (X.cable.geometry) X.cable.geometry.dispose(); X.cable.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m1, m2, z]), 40, 0.0018, 8, false); }
  }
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
  // repère du niveau lu pendant un versement (ménisque de l'éprouvette, de la pipette)
  let lv = $("#lvl"); if (!lv) { lv = document.createElement("div"); lv.id = "lvl"; lv.className = "chip lvl"; box.after(lv); }
  let p = null, txt = "";
  if (!overlayUp && (ST.mFlow || (ST.Vep > 0 && Math.abs(X.ep.rotation.z) < 0.3 && camFocus === "prep"))) { p = proj(X.ep.localToWorld(new THREE.Vector3(EP_RI + 0.004, 0.011 + hEp(ST.Vep), 0))); txt = '<span class="k">Éprouvette</span> ' + fmt(ST.Vep, 1) + " mL"; }
  if (!overlayUp && (ST.pFill || (ST.pip.V > 0 && ST.pip.at !== "home" && !ST.pDrain))) { p = proj(X.pip.localToWorld(new THREE.Vector3(0.005, 0.05 + ST.pip.V * PIP_S, 0))); txt = '<span class="k">Pipette</span> ' + fmt(ST.pip.V, 2) + " mL"; }
  if (p) { lv.hidden = false; lv.style.left = p[0] + "px"; lv.style.top = p[1] + "px"; lv.innerHTML = txt; } else lv.hidden = true;
}
function openPanel() {
  const rows = [["Temps de l'expérience (chronomètre)", ST.chr.t0 != null ? mmss(chrT()) : "non déclenché"], ["Mélange dans le bécher", fmt(ST.Vbk, 1) + " mL"], ["RCl versé", ST.Vrcl ? fmt(ST.Vrcl, 2) + " mL (n₀ = " + fmt(n0() * 1000, 2) + " mmol)" : "aucun"],
    ["Avancement réel x / x_max", ST.Vrcl ? Math.round(xRatio() * 100) + " %" : "—"], ["RCl encore en gouttes (non dissous)", ST.Vrcl ? Math.round((ST.nUnd / Math.max(1e-9, n0())) * 100) + " %" : "—"], ["Température du mélange / du bain", fmt(ST.Tm, 1) + " °C / " + fmt(ST.Tb, 1) + " °C" + (ST.Tset != null ? " (thermostat " + ST.Tset + " °C)" : " (sans thermostat)")],
    ["Agitation", ST.stir ? "en marche" : "arrêtée"], ["Conductimètre", ST.cal ? "étalonné" : "non étalonné"], ["Cellule", { home: "sur son support", std: "dans l'étalon", bk: "dans le bécher", air: "en mouvement" }[ST.cellAt] + (ST.dirty ? " · non rincée" : "")], ["Essai nº", String(ST.attempts)]];
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}

/* ------------------------------------------------------------ tableau : mesures automatiques (t, σ), calculs de l'élève, courbe σ(t) */
const numIn = (txt) => { const v = String(txt).replace(/\s/g, "").replace(",", "."); return /^[-+]?\d*\.?\d+$/.test(v) ? parseFloat(v) : NaN; };
const xmWant = () => (ST.vLu != null ? r2(((RHO * ST.vLu) / MRCL) * 1000) : null);
function t12Want() { // date où σ = σ_f/2, par interpolation entre deux lignes du tableau
  if (ST.sigF == null) return null; const half = ST.sigF / 2; let prev = null;
  for (let i = 0; i < DATES.length; i++) { const r = ST.rows[i]; if (!r || r.s == null) continue; if (r.s >= half) { if (!prev) return DATES[i]; return prev.d + ((half - prev.s) / (r.s - prev.s)) * (DATES[i] - prev.d); } prev = { d: DATES[i], s: r.s }; }
  return null;
}
function want(k) {
  if (k[0] === "r") { const r = rowOf(+k.slice(1)); return r && r.s != null && ST.sigF ? r2(r.s / ST.sigF) : null; }
  if (k === "xm") return xmWant();
  if (k === "x4") { const r = rowOf(4), xm = xmWant(); return r && r.s != null && ST.sigF && xm != null ? [r2((xm * r.s) / ST.sigF), r2(xm * r2(r.s / ST.sigF))] : null; }
  if (k === "th") { const t = t12Want(); return t == null ? null : t; }
}
const LBL = { xm: "x_max", x4: "x à t = 4 min", th: "t₁/₂" };
function check(k, txt) {
  const w = want(k), v = numIn(txt);
  if (w == null) { toast(k === "xm" ? "Verse d'abord le RCl (V₀ lu sur la pipette)." : "Il manque une mesure (ou σ_f).", "bad"); return false; }
  if (isNaN(v)) { toast("Écris un nombre, par exemple 0,43.", "bad"); return false; }
  const ok = k === "th" ? Math.abs(v - w) <= 0.3 : (Array.isArray(w) ? w : [w]).some((q) => Math.abs(v - q) <= 0.011);
  const nm = k[0] === "r" ? "x/x_max à t = " + k.slice(1) + " min" : LBL[k];
  if (ok) { ST.ans[k] = v; log("good", nm + " = " + fmt(v, 2) + (k === "th" ? " min" : k[0] === "x" ? " mmol" : "") + ". Bravo !", k === "th" ? "t12" : k[0] === "x" ? "xmax" : "rows"); toast("Bravo ! " + nm + " = " + fmt(v, 2), "good"); renderTable(); return true; }
  ST.miss[k] = (ST.miss[k] || 0) + 1; log("warn", nm + " refusé : " + String(txt).trim() + ".", k === "th" ? "t12" : k[0] === "x" ? "xmax" : "rows"); toast(k === "th" ? "Ce n'est pas la date où σ = σ_f/2 : relis le tableau ou la courbe." : "Résultat faux, refusé : recalcule (2 chiffres après la virgule).", "bad"); return false;
}
function checkSel(k, v) {
  const good = k === "v" ? "diminue" : "petit", lab = { diminue: "diminue", constante: "reste constante", augmente: "augmente", petit: "plus petit", egal: "identique", grand: "plus grand" }[v];
  if (v === good) { if (k === "v") ST.ansV = v; else ST.ansT40 = v; log("good", (k === "v" ? "La vitesse volumique " : "À 40 °C, t₁/₂ serait ") + lab + ". Bravo !", k === "v" ? "speed" : "temp"); toast("Bravo !", "good"); }
  else { ST.miss[k] = (ST.miss[k] || 0) + 1; log("warn", "Réponse refusée : « " + lab + " ».", k === "v" ? "speed" : "temp"); toast(k === "v" ? "Refusé : regarde la pente de la courbe au début et à la fin." : "Refusé : la température est un facteur cinétique.", "bad"); }
  renderTable();
}
function renderTable() {
  const box = $("#tbl"); if (!box || !ST.rows) return;
  const a = document.activeElement, keep = a && a.tagName === "INPUT" && box.contains(a) ? { k: a.dataset.k, v: a.value } : null;
  const inp = (k, ph) => ST.ans[k] != null ? `<td class="ok">${fmt(ST.ans[k], 2)}<small>✓ Bravo !</small></td>` : want(k) == null ? '<td class="na">—</td>' : `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-k="${k}" placeholder="${ph}"><button type="button" data-k="${k}" title="Valider">✓</button></td>`;
  const rows = DATES.map((d, i) => { const r = ST.rows[i], s = r ? (r.s == null ? '<td class="na">manquée</td>' : `<td class="au">${fmt(r.s, 1)}${r.imm < 0.99 ? '<small style="color:var(--bad)">cellule mal immergée</small>' : ""}</td>`) : '<td class="na">…</td>';
    return `<tr><td class="au">${d}</td>${s}${CALC.includes(d) ? inp("r" + d, "σ ÷ σ_f") : '<td class="na"></td>'}</tr>`; }).join("");
  const sel = (k, opts, cur) => cur ? `<b style="color:var(--good)">${opts.find((o) => o[0] === cur)[1]} ✓</b>` : `<select data-s="${k}"><option value="">choisis…</option>${opts.map((o) => `<option value="${o[0]}">${o[1]}</option>`).join("")}</select>`;
  box.innerHTML = `<div class="tw"><table class="mt st"><tr><th>t (min)</th><th>σ (mS/cm)</th><th class="c">x / x_max<br>= σ / σ_f</th></tr>${rows}</table>
  <div class="tg"><canvas id="grC" width="420" height="210"></canvas>
  <table class="mt st"><tr><td>σ_f (fin de la transformation)</td><td class="au">${ST.sigF != null ? fmt(ST.sigF, 1) + " mS/cm" : "—"}</td></tr>
  <tr><td>V₀ de RCl (lu sur la pipette)</td><td class="au">${ST.vLu != null ? fmt(ST.vLu, 2) + " mL" : "—"}</td></tr>
  <tr><td class="c">x_max = n₀ = ρ·V₀/M (mmol)</td>${inp("xm", "mmol")}</tr>
  <tr><td class="c">x à t = 4 min (mmol)</td>${inp("x4", "mmol")}</tr>
  <tr><td class="c">t₁/₂ (min) : σ = σ_f / 2</td>${inp("th", "min")}</tr></table>
  <p class="cq">v = (1/V)·dx/dt au cours du temps : ${sel("v", [["diminue", "diminue"], ["constante", "reste constante"], ["augmente", "augmente"]], ST.ansV)}</p>
  <p class="cq">À 40 °C, t₁/₂ serait : ${sel("t40", [["petit", "plus petit"], ["egal", "identique"], ["grand", "plus grand"]], ST.ansT40)}</p></div></div>`;
  drawGraph();
  box.querySelectorAll("select[data-s]").forEach((s) => (s.onchange = () => s.value && checkSel(s.dataset.s, s.value)));
  box.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") submit(i); }));
  box.querySelectorAll("td.in button").forEach((b) => (b.onclick = () => submit(b.previousElementSibling)));
  if (keep) { const i = box.querySelector(`input[data-k="${keep.k}"]`); if (i) { i.value = keep.v; i.focus(); } }
}
function drawGraph() {
  const c = $("#grC"); if (!c) return; const x = c.getContext("2d"), W = c.width, H = c.height, l = 46, b = 30, r = 10, t = 12;
  x.fillStyle = "#eef2f7"; x.fillRect(0, 0, W, H);
  const pts = DATES.map((d, i) => [d, ST.rows[i] && ST.rows[i].s]).filter((p) => p[1] != null), sMax = Math.max(10, ST.sigF || 0, ...pts.map((p) => p[1])) * 1.1, tMax = 20;
  const X_ = (v) => l + (v / tMax) * (W - l - r), Y_ = (v) => H - b - (v / sMax) * (H - b - t);
  x.strokeStyle = "#c9d2dc"; x.lineWidth = 1; x.font = "12px Arial"; x.fillStyle = "#3a4250"; x.textAlign = "center";
  for (let v = 0; v <= tMax; v += 2) { x.beginPath(); x.moveTo(X_(v), t); x.lineTo(X_(v), H - b); x.stroke(); if (v % 4 === 0) x.fillText(String(v), X_(v), H - b + 14); }
  const st = sMax > 40 ? 10 : 5; x.textAlign = "right"; for (let v = 0; v <= sMax; v += st) { x.beginPath(); x.moveTo(l, Y_(v)); x.lineTo(W - r, Y_(v)); x.stroke(); x.fillText(String(v), l - 5, Y_(v) + 4); }
  x.strokeStyle = "#1d2836"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(l, t); x.lineTo(l, H - b); x.lineTo(W - r, H - b); x.stroke();
  x.fillStyle = "#1d2836"; x.textAlign = "left"; x.fillText("σ (mS/cm)", l + 4, t + 10); x.textAlign = "right"; x.fillText("t (min)", W - r, H - b - 5);
  if (ST.sigF != null) { x.setLineDash([5, 4]); x.strokeStyle = "#1f7a4d"; x.beginPath(); x.moveTo(l, Y_(ST.sigF)); x.lineTo(W - r, Y_(ST.sigF)); x.stroke(); x.setLineDash([]); x.fillStyle = "#1f7a4d"; x.textAlign = "left"; x.fillText("σ_f", l + 4, Y_(ST.sigF) - 4); }
  x.strokeStyle = "#2a5fd6"; x.lineWidth = 2; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(X_(p[0]), Y_(p[1])) : x.moveTo(X_(p[0]), Y_(p[1])))); x.stroke();
  x.fillStyle = "#2a5fd6"; pts.forEach((p) => { x.beginPath(); x.arc(X_(p[0]), Y_(p[1]), 3.5, 0, 7); x.fill(); });
}
function submit(i) { const k = i.dataset.k; if (!i.value.trim()) return; if (!check(k, i.value)) { i.value = ""; const td = i.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; i.focus(); } }
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }

/* ------------------------------------------------------------ bilan */
function evaluate() { /*fini*/
  if (!ST.rows.some(Boolean)) { toast("Fais d'abord les mesures : le chronomètre n'a rien enregistré.", "bad"); return; }
  ST.fini = true; setTimeout(() => toast("Expérience finie : clique sur le bécher ou le conductimètre pour voir le résultat légendé.", "good"), 1200);
  const pts = [], calc = [], R = ST.run, Tm = R.Tmax > -90 ? (R.Tmin + R.Tmax) / 2 : ST.Tm, th = t12Want(), thReal = Math.LN2 / kOf(Tm) / 60;
  if (R.calOk === false || (!ST.cal && ST.rows.some(Boolean))) pts.push("Conductimètre non étalonné : toutes les σ sont fausses de " + Math.round(Math.abs(ST.calF - 1) * 100) + " %. Le rapport σ/σ_f (donc x/x_max et t₁/₂) reste juste, mais σ_f ne peut pas être comparé à la valeur attendue.");
  if (R.dirtyIn) pts.push("Cellule plongée sans rinçage après l'étalon : des ions K⁺ et Cl⁻ ont été apportés, σ ne part pas de 0 (≈ 0,3 mS/cm) et x = x_max·σ/σ_f surestime l'avancement au début.");
  const miss = ST.rows.filter((r) => r && r.s == null).length; if (miss) pts.push(miss + " mesure(s) manquée(s) : la cellule n'était pas dans le bécher à ces dates.");
  if (R.imm < 0.99) pts.push("Cellule mal immergée (trop peu de liquide) : σ mesurées trop faibles de " + Math.round((1 - R.imm) * 100) + " %.");
  if (ST.Vbk > 0 && Math.abs(ST.Vbk - VMIX) > 2) pts.push("Volume de mélange : " + fmt(ST.Vbk, 1) + " mL au lieu de 50,0 mL (σ_f ∝ 1/V change).");
  if (ST.vLu != null && Math.abs(ST.vLu - V0) > 0.02) pts.push("Volume de RCl : " + fmt(ST.vLu, 2) + " mL au lieu de 1,00 mL : n₀ = x_max = " + fmt(xmWant(), 2) + " mmol au lieu de 9,10 mmol ; σ_f change dans la même proportion.");
  if (ST.lag != null && ST.lag > 10) pts.push("Chronomètre déclenché " + fmt(ST.lag, 0) + " s après le versement du RCl : toutes les dates sont trop petites, t₁/₂ lu trop petit d'environ " + fmt(ST.lag / 60, 1) + " min.");
  if (ST.lag != null && ST.lag < -10) pts.push("Chronomètre déclenché " + fmt(-ST.lag, 0) + " s avant le versement du RCl : dates trop grandes, t₁/₂ lu trop grand.");
  if (ST.chr.t0 != null && ST.tAdd == null) pts.push("Le chronomètre a tourné sans que la transformation ait commencé (RCl non versé dans le mélange).");
  if (R.noStir > 30) pts.push("Pas d'agitation pendant " + fmt(R.noStir / 60, 1) + " min de transformation : gouttes de RCl dissoutes lentement, solution non homogène, transformation ralentie (t₁/₂ trop grand).");
  if (R.bathAtAdd == null && ST.tAdd != null) pts.push("Température non contrôlée (sans bain thermostaté) : mélange à " + fmt(Tm, 1) + " °C au lieu de 25 °C ; la transformation est plus lente, t₁/₂ n'est pas celui de l'étude à 25 °C.");
  else if (ST.tAdd != null && Math.abs(ST.Tadd - R.bathAtAdd) > 0.5) pts.push("RCl ajouté alors que le mélange n'était qu'à " + fmt(ST.Tadd, 1) + " °C (bain à " + R.bathAtAdd + " °C) : la température a changé pendant la transformation, donc sa vitesse aussi.");
  if (R.Tmax - R.Tmin > 1 && R.bathAtAdd != null) pts.push("La température du mélange a varié de " + fmt(R.Tmin, 1) + " à " + fmt(R.Tmax, 1) + " °C pendant la transformation.");
  if (ST.sigF != null && ST.sigFx < 0.99) pts.push("σ_f noté trop tôt (transformation à " + Math.round(ST.sigFx * 100) + " %) : σ_f trop petit, les x/x_max et x trop grands, t₁/₂ trop petit.");
  for (const d of CALC) if (ST.ans["r" + d] == null) calc.push("x/x_max à calculer à t = " + d + " min.");
  if (ST.sigF == null) calc.push("σ_f n'a pas été noté (fin de la transformation).");
  for (const k of ["xm", "x4", "th"]) if (ST.ans[k] == null) calc.push(LBL[k] + " à déterminer.");
  if (!ST.ansV) calc.push("Évolution de la vitesse à choisir."); if (!ST.ansT40) calc.push("Effet de la température à choisir.");
  const nm = Object.values(ST.miss).reduce((a, b) => a + b, 0); if (nm) calc.push(nm + " réponse(s) refusée(s) avant la bonne.");
  const ok = !pts.length, o = $("#overlay"); o.hidden = false;
  o.innerHTML = `<div class="card" style="max-width:920px"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · suivi cinétique par conductimétrie</p><h1>${ok ? "Suivi cinétique correct" : "Manipulations à revoir"}</h1>
  <table class="mt"><tr><th>Grandeur</th><th>Ta mesure</th><th>Ce qui s'est passé dans le bécher</th></tr>
  <tr><td>Température pendant la transformation</td><td>${ST.cellAt === "bk" || R.Tmax > -90 ? fmt(Tm, 1) + " °C" : "—"}</td><td>${R.bathAtAdd != null ? "bain thermostaté à " + R.bathAtAdd + " °C" : "salle, sans thermostat"}</td></tr>
  <tr><td>σ_f (mS/cm)</td><td>${ST.sigF != null ? fmt(ST.sigF, 1) : "—"}</td><td>valeur finale attendue ≈ ${fmt(sigFTh() * ST.calF, 1)}${ST.calF !== 1 ? " (appareil non étalonné ; vraie valeur " + fmt(sigFTh(), 1) + ")" : ""}</td></tr>
  <tr><td>x_max = n₀ (mmol)</td><td>${ST.ans.xm != null ? fmt(ST.ans.xm, 2) : "—"}</td><td>${fmt(n0() * 1000, 2)} mmol de RCl versés (${fmt(ST.Vrcl, 2)} mL)</td></tr>
  <tr><td>t₁/₂ (min)</td><td>${ST.ans.th != null ? fmt(ST.ans.th, 2) : th != null ? "≈ " + fmt(th, 2) + " (tableau)" : "—"}</td><td>t₁/₂ ≈ ${fmt(thReal, 1)} min à ${fmt(Tm, 1)} °C pour une solution agitée ; à 25 °C : ${fmt(Math.LN2 / kOf(25) / 60, 1)} min, à 40 °C : ${fmt(Math.LN2 / kOf(40) / 60, 1)} min</td></tr></table>
  ${calc.length ? "<p><b>Tableau :</b></p><ul>" + calc.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p><b>Tableau :</b> calculs et réponses justes. Bravo !</p>"}
  ${pts.length ? "<p><b>Ce qui a influencé les résultats :</b></p><ul>" + [...new Set(pts)].map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation relevée : conductimètre étalonné, cellule rincée et bien immergée, 50,0 mL de mélange et 1,00 mL de RCl, bain à température constante, agitation, chronomètre déclenché au versement, σ_f lu en fin de transformation.</p>"}
  ${WHY.reaction}${WHY.t12}${WHY.speed}
  <div class="row"><button class="btn" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="seeLog" type="button">Voir le carnet</button><button class="btn ghost" id="again" type="button">Tout remettre en ordre</button></div></div>`;
  $("#look").onclick = () => { o.hidden = true; }; $("#seeLog").onclick = () => { o.hidden = true; openPanel(); }; $("#again").onclick = () => { o.hidden = true; resetState(); setGuide(ST.guide); };
}

/* ------------------------------------------------------------ démonstration automatique */
async function demoUntil(cond) { while (ST.demo && !cond()) await demoTick(); if (!ST.demo) throw DEMO_STOP; }
async function demoType(k, val) { $("#exao").hidden = false; ST.tblShown = true; renderTable(); const q = () => $(`#tbl input[data-k="${k}"]`); if (!q()) return; q().focus(); for (const ch of val) { const el = q(); if (!el || !ST.demo) return; el.value += ch; await demoWait(0.08); } await demoWait(0.3); if (q()) submit(q()); await demoWait(0.5); }
async function demoCalc() {
  for (const d of CALC) await demoType("r" + d, fmt(want("r" + d), 2));
  await demoType("xm", fmt(want("xm"), 2)); await demoType("x4", fmt(want("x4")[0], 2)); await demoType("th", fmt(want("th"), 1));
  renderTable(); await demoWait(0.4); checkSel("v", "diminue"); await demoWait(0.6); checkSel("t40", "petit"); await demoWait(0.6);
}
const DEMO = [
  { k: "Étalonnage", t: "La cellule plonge dans la solution étalon de KCl (12,88 mS/cm à 25 °C) ; la touche CAL étalonne le conductimètre.", why: "cal", cam: "cm", run: async () => { doCellStd(); await demoWait(0.3); doCal(); }, wait: 1 },
  { k: "Rinçage", t: "On rince la cellule à l'eau distillée au-dessus du bac, pour ne pas apporter d'ions de l'étalon dans le mélange.", why: "rinse", cam: "bin", run: doRinse, wait: 0.6 },
  { k: "Mélange", t: "On mesure 50,0 mL de mélange eau-acétone à l'éprouvette graduée, en maintenant le versement.", why: "mix", cam: "prep", run: () => autoMix(VMIX), wait: 0.6 },
  { k: "Bécher", t: "On verse le mélange dans le bécher, posé dans le bain-marie sur l'agitateur.", why: "mix", cam: "bk", run: doEpToBk, wait: 0.6 },
  { k: "Bain à 25 °C", t: "On règle le bain-marie thermostaté à 25 °C et on met l'agitation en marche : la température est un facteur cinétique.", why: "bath", cam: "ag", run: async () => { doBath(25); await demoWait(0.6); doStir(); }, wait: 0.6 },
  { k: "Cellule", t: "La cellule plonge dans le mélange ; on attend (temps accéléré) que sa température soit 25,0 °C.", why: "cell", cam: "bk", run: async () => { doCellBk(); await demoWait(0.5); setAcc(30); await demoUntil(() => Math.abs(ST.Tm - 25) < 0.15); setAcc(1); }, wait: 0.6 },
  { k: "1,00 mL de RCl", t: "On prélève 1,00 mL de 2-chloro-2-méthylpropane à la pipette graduée munie de sa poire : n₀ = ρ·V₀/M = 9,10 mmol.", why: "pip", cam: "prep", run: autoPip, wait: 0.6 },
  { k: "Versement", t: "On verse le RCl dans le bécher, pointe contre la paroi : la transformation commence.", why: "add", cam: "bk", run: doPipToBk, wait: 0 },
  { k: "t = 0", t: "On déclenche le chronomètre au moment du versement : c'est la date t = 0.", why: "add", cam: "chr", run: doChr, wait: 0.5 },
  { k: "Mesures", t: "Le temps est accéléré : σ augmente et s'écrit dans le tableau aux dates prévues, la courbe σ(t) se trace.", why: "acc", cam: "scr", run: async () => { setAcc(30); await demoUntil(rowsDone); }, wait: 0.5 },
  { k: "σ finale", t: "On attend la fin de la transformation (σ ne varie plus, ≈ 40 min) et on note σ_f.", why: "sigF", cam: "scr", run: async () => { setAcc(60); await demoUntil(() => xRatio() > 0.996); setAcc(1); noteSigF(); }, wait: 0.8 },
  { k: "Calculs", t: "x/x_max = σ/σ_f à quelques dates, x_max = n₀, x à 4 min, t₁/₂ où σ = σ_f/2 ; la vitesse diminue ; à 40 °C, t₁/₂ serait plus petit.", why: "t12", cam: "bk", run: demoCalc, wait: 1 },
  { k: "Bilan", t: "Bilan : x(t) monte de moins en moins vite jusqu'à x_max ; t₁/₂ ≈ 5 min à 25 °C.", why: "speed", cam: "wide", run: evaluate, wait: 0.5 },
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
function stopFlows() { stopMix(); stopPip(); }
async function runDemo() {
  resetState(); setAcc(1); $("#overlay").hidden = true; $("#panel").hidden = true; closeMenu(); ST.demo = true; ST.demoPaused = false; const d = $("#demo"); setGuide(true);
  try { for (let i = 0; i < DEMO.length && ST.demo; i++) {
    ST.demoFF = false;
    const s = DEMO[i]; d.querySelector(".n").textContent = "Démo " + (i + 1) + "/" + DEMO.length; d.querySelector(".k").textContent = s.k; d.querySelector(".t").textContent = s.t; d.querySelector(".w").innerHTML = s.why ? WHY[s.why] : ""; d.querySelector(".bar i").style.width = ((i + 1) / DEMO.length) * 100 + "%";
    look(s.cam); await demoWait(1.6); if (!ST.demo) break;
    await s.run(); if (!ST.demo) break; while (ST.demo && isBusy()) await demoTick(); await demoWait(s.wait);
  } } catch (e) { if (e !== DEMO_STOP) console.error(e); } // démo arrêtée : l'étape en cours s'interrompt
  if (ST.demo) { ST.demo = false; setGuide(ST.guide); }
}
function stopDemo() { ST.demo = false; ST.demoPaused = false; stopFlows(); setAcc(1); setGuide(ST.guide); ST.demoFF = false; toast("Démo arrêtée : continue toi-même, la paillasse est dans l'état où la démo l'a laissée.", ""); }
$("#btnDemo").onclick = () => { if (ST.demo) stopDemo(); else runDemo(); };
$("#startDemo").onclick = runDemo;
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; if (ST.demoPaused) stopFlows(); $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dQuit").onclick = stopDemo;
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); look("wide"); log("info", "Entrée au labo. Objectif : suivre l'hydrolyse du 2-chloro-2-méthylpropane par conductimétrie, puis déterminer x(t) et t₁/₂.", "reaction"); };
$("#reset").onclick = () => { resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); }; $("#btnTable").onclick = openTable;
$("#btnAcc").onclick = () => setAcc();
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); resetState(); stepButtons(); cadrages(); demoButtons();
{ const f = [Math.sin(-0.35), Math.cos(-0.35)]; CAMS.scr = { p: [CMP.x + f[0] * 0.3 - 0.04, 0.33, CMP.z + f[1] * 0.3], t: [CMP.x - 0.02, 0.05, CMP.z] }; } // vue face à l'afficheur du conductimètre
/*legendes-cinetique*/ // légendes : on nomme le matériel et son contenu ; le résultat (t₁/₂, σ_f) seulement après le bilan
{ LEGS.bk = [
    { at: () => [BKP.x - 0.01, BKP.y + 0.004 + hBk(vTot()) * 0.5, BKP.z + BK_RI], t: "Mélange réactionnel", m: () => (ST.Vrcl ? "eau-acétone + RCl" : ST.Vbk ? "eau-acétone, sans RCl" : "bécher vide"), c: "#2a6fb0", on: () => vTot() > 0.5 },
    { at: () => gpos(X.cell, [0, -0.06, 0]).toArray(), t: "Cellule de conductimétrie", m: () => (imm() >= 0.99 ? "anneaux immergés" : "anneaux hors du liquide"), c: "#1d2836", on: () => ST.cellAt === "bk" },
    { at: () => [BKP.x, BKP.y + 0.008, BKP.z + 0.01], t: "Barreau aimanté", m: () => (ST.stir ? "agitation en marche" : "à l'arrêt"), c: "#7a7f86" },
    { at: () => [BKP.x - 0.06, PLATE + 0.03, BKP.z + 0.03], t: "Bain-marie", m: () => fmt(ST.Tb, 1) + " °C" + (ST.Tset != null ? " (thermostat " + ST.Tset + " °C)" : " (sans thermostat)"), c: "#c2410c" },
    { fin: true, at: () => [BKP.x + 0.02, BKP.y + 0.06, BKP.z], t: "Résultat", m: () => { const th = t12Want(); return "x_f = x_max ; t₁/₂ ≈ " + (th != null ? fmt(th, 1) : "?") + " min (σ = σ_f/2)"; }, c: "#1f7a4d", on: () => ST.Vrcl > 0 } ];
  LEGS.prep = [{ at: () => [EP.x, 0.12, EP.z], t: "Éprouvette graduée 50 mL", m: () => fmt(ST.Vep, 1) + " mL", c: "#2a6fb0" }, { at: () => [RCP.x, 0.07, RCP.z], t: "2-chloro-2-méthylpropane", m: "réactif limitant", c: "#a3361e" }, { at: () => [MIXP.x, 0.12, MIXP.z], t: "Mélange eau-acétone", m: "70 % / 30 %", c: "#2a6fb0" }];
  LEGS.scr = [{ at: () => gpos(X.lcdC).toArray(), t: "Conductivité σ", m: "mS/cm, ramenée à 25 °C", c: "#1f7a4d" }, { at: () => gpos(X.lcdCT).toArray(), t: "Température de la solution", m: "sonde de la cellule", c: "#c2410c" },
    { fin: true, at: () => gpos(X.calKey).toArray(), t: "σ_f", m: () => (ST.sigF != null ? fmt(ST.sigF, 1) + " mS/cm en fin de transformation" : "non noté"), c: "#1f7a4d" }];
  RESVIEW.bk = RESVIEW.agit = RESVIEW.pip = RESVIEW.rcl = "bk"; RESVIEW.cm = RESVIEW.cell = RESVIEW.chr = "scr";
}
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, onClick, openMenu, focusTool, ST, evaluate, TOOLS, X, suggest, L, look, menuFor, NAMES, INFO, DEMO, startMix, stopMix, autoMix, doEpToBk, doEpBin, startPip, stopPip, autoPip, doAdjust, doPipToBk, doPipBin, doStir, doBath, doCellStd, doCellBk, doCellOut, doCal, doRinse, doChr, doChrReset, noteSigF, setAcc, doBkBin, check, checkSel, want, t12Want, renderTable, runDemo, stopDemo, xRatio, kOf, runQueue };
/* pas de mains gantées (demande de l'enseignant, nov. 2026) */
