/* ============================================================ SVT · TC · Facteurs édaphiques : rétention et perméabilité des sols
   Références (manuel marocain TC SVT BIOF « Les facteurs édaphiques et leurs relations avec les êtres vivants » ; corrigé talamidi.com) :
   100 g de sol sec, 100 mL d'eau versés : sable → 80 mL recueillis en 10 min (≈ 8 mL/min), 20 mL retenus ;
   argile → 10 mL recueillis en 35 min (≈ 0,28 mL/min), 90 mL retenus.
   Modèle : l'eau versée s'infiltre (réservoir W → S, constante τi), le sol garde jusqu'à sa capacité de rétention R,
   l'excès S − R s'égoutte (constante τd). Mélanges : R additif, τ moyenne géométrique (les fines bouchent les pores). */
const SOIL = {
  sable: { n: "sable", ret: 0.185, tau: 2.5, rho: 1.55, dry: 0xd6bd88, wet: 0x8a6c43 },
  argile: { n: "argile", ret: 0.885, tau: 9, rho: 1.25, dry: 0x9b5d3c, wet: 0x55291a },
};
const COT_RET = 1.5; // mL absorbés par le tampon de coton sec
const BK_MASS = 31.4; // g : bécher de pesée en polypropylène 250 mL
const STX = [0.05, 0.25, 0.45], STZ = -0.2, LET = ["A", "B", "C"];
const KCONE = 0.6957, Y_APEX = 0.0645; // entonnoir Ø 105 mm : rayon = KCONE·(y − y_apex) dans le cône (repère de l'entonnoir)
const FUN_Y = 0.23, FUN_CAP = 205; // pointe de la tige (dans le col de l'éprouvette) ; volume utile du cône (cm³)
const CYL_R = 0.0137, CYL_Y0 = 0.01; // éprouvette graduée 100 mL : rayon intérieur, fond intérieur
const cylH = (V) => (V * 1e-6) / (Math.PI * CYL_R * CYL_R);
const coneH = (V) => Math.cbrt((V * 1e-6) / ((Math.PI / 3) * KCONE * KCONE));
const WB_R = 0.0325, wbH = (V) => (V * 1e-6) / (Math.PI * WB_R * WB_R);
const de = (t) => (t === "sable" ? "de sable" : "d'argile"), du = (t) => (t === "sable" ? "du sable" : "de l'argile");
const clk = (min) => { const s = Math.max(0, Math.round(min * 60)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
const tTxt = (min) => { const s = Math.round(min * 60); return Math.floor(s / 60) + " min " + String(s % 60).padStart(2, "0") + " s"; };
const soilCol = (fc, wet) => { const d = new THREE.Color(SOIL.sable.dry).lerp(new THREE.Color(SOIL.argile.dry), fc), w = new THREE.Color(SOIL.sable.wet).lerp(new THREE.Color(SOIL.argile.wet), fc); return d.lerp(w, clamp(wet, 0, 1)); };
const setCol = (mat, c) => { mat.color.copy(c).convertSRGBToLinear(); };

function soilMat(hex) { if (!T3.soil) T3.soil = canvasTex(256, 256, (x, w, h) => { x.fillStyle = "#e6e6e6"; x.fillRect(0, 0, w, h); for (let i = 0; i < 3200; i++) { const v = (170 + Math.random() * 85) | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 1.5, 0, 7); x.fill(); } }, [3, 3]); return std(hex, 0.95, 0, { map: T3.soil }); }
// éprouvette graduée 100 mL (Ø 31 mm, pied hexagonal, bec) : graduations au mL, chiffres tous les 10 mL
function gradCyl(parent, x, z, liqColor) {
  const c = new THREE.Group(); c.position.set(x, 0, z); parent.add(c);
  const foot = cyl(0.03, 0.032, 0.008, M.glass, c, 0, 0.004, 0, 6); foot.castShadow = false;
  const tb = lathe([[0, 0.008], [0.0156, 0.008], [0.0156, 0.246], [0.0172, 0.252], [0.0162, 0.254], [0.0137, 0.25], [0.0137, CYL_Y0], [0, CYL_Y0]], M.glass, c, 0, 0, 0, 40); tb.castShadow = false; tb.renderOrder = 3;
  const spout = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.008, 12, 1, true, -1, 2), M.glass, c, -0.0165, 0.251, 0); spout.rotation.z = 0.6; spout.castShadow = false;
  const H = cylH(100) + 0.012, y0 = CYL_Y0, px = 1024 / H;
  const gr = mesh(new THREE.CylinderGeometry(0.0158, 0.0158, H, 32, 1, true, -0.75, 128 / px / 0.0158), new THREE.MeshStandardMaterial({ map: canvasTex(128, 1024, (k, w, h) => {
    k.clearRect(0, 0, w, h); k.fillStyle = "#121a24"; k.strokeStyle = "rgba(255,255,255,.9)"; k.lineWidth = 4; k.lineJoin = "round"; k.font = "bold 26px Arial"; k.textAlign = "left";
    for (let v = 1; v <= 100; v++) { const y = h - cylH(v) * px, L = v % 10 === 0 ? 46 : v % 5 === 0 ? 32 : 18; k.strokeRect(14, y - 1, L, 2); k.fillRect(14, y - 1, L, 2); if (v % 10 === 0) { k.strokeText(String(v), 66, y + 9); k.fillText(String(v), 66, y + 9); } }
  }), transparent: true, depthWrite: false, roughness: 0.5 }), c, 0, y0 + H / 2, 0); gr.castShadow = false; gr.renderOrder = 4;
  print(0.022, 0.012, c, 0, 0.226, 0.0158, [{ t: "100 mL", b: true, s: 0.5, c: "#121a24" }, { t: "± 1 mL · 20 °C", s: 0.32, c: "#121a24" }]);
  const lm = liquidMat(liqColor, 0.62); const liq = cyl(0.0135, 0.0135, 1, lm, c, 0, 0, 0, 32); liq.castShadow = false; liq.renderOrder = 2; liq.visible = false;
  c.userData.liq = liq; return c;
}
function buildBench(g) {
  M.rubber = std(0x15171a, 0.9); M.keyGrey = std(0x4b525b, 0.5); M.lcdBezel = std(0x111317, 0.35); M.brushed = std(0xcfd4d9, 0.32, 0.95);
  M.hdpe = new THREE.MeshPhysicalMaterial({ color: 0xf6f7f5, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  M.pp = new THREE.MeshPhysicalMaterial({ color: 0xf1f3f0, roughness: 0.3, transparent: true, opacity: 0.55, clearcoat: 0.5, depthWrite: false, side: THREE.DoubleSide });
  const boss = std(0x4a5058, 0.4, 0.5);
  // --- balance de précision (0,01 g)
  const bal = new THREE.Group(); bal.position.set(-0.4, 0, -0.15); g.add(bal); X.bal = bal;
  rbox(0.22, 0.05, 0.24, 0.007, std(0xe6e9ed, 0.42), bal, 0, 0.028, 0); feet(bal, 0.19, 0.21);
  rbox(0.22, 0.032, 0.065, 0.005, std(0x2f353c, 0.5), bal, 0, 0.066, 0.0875);
  cyl(0.066, 0.066, 0.003, std(0x2b3036, 0.6), bal, 0, 0.0545, -0.03, 48);
  const pan = cyl(0.06, 0.06, 0.004, M.brushed, bal, 0, 0.07, -0.03, 64); mesh(new THREE.TorusGeometry(0.06, 0.0018, 10, 64), M.brushed, pan, 0, 0.002, 0).rotation.x = Math.PI / 2;
  cyl(0.016, 0.02, 0.014, M.alu, bal, 0, 0.061, -0.03, 24);
  rbox(0.13, 0.026, 0.004, 0.0015, M.lcdBezel, bal, -0.03, 0.066, 0.1205);
  X.lcdB = lcd(0.12, 0.02, bal, -0.03, 0.066, 0.1228, "#1a2a1a", "#c7d6a8");
  const tare = key(bal, 0.03, 0.013, 0.078, 0.071, 0.121, "TARE", std(0x2b59aa, 0.45)); tool("tare", tare, [0, 0.006, 0.004]);
  print(0.12, 0.007, bal, -0.03, 0.0465, 0.1205, [{ t: "max 220 g · d = 0,01 g", s: 0.8, c: "#4a5058" }]);
  // --- bécher de pesée 250 mL en polypropylène, posé sur le plateau
  const wb = new THREE.Group(); wb.position.set(-0.4, 0.074, -0.18); g.add(wb); X.wb = wb;
  lathe([[0, 0], [0.032, 0], [0.034, 0.003], [0.035, 0.092], [0.0375, 0.095], [0.0368, 0.097], [0.0335, 0.094], [0.0325, 0.004], [0, 0.003]], M.pp, wb, 0, 0, 0, 48).castShadow = false;
  print(0.03, 0.012, wb, 0, 0.07, 0.0352, [{ t: "250 mL", b: true, s: 0.55, c: "#2b3640" }, { t: "PP", s: 0.4, c: "#2b3640" }]);
  X.wbLay = []; for (let i = 0; i < 4; i++) { const m = cyl(WB_R, WB_R, 1, soilMat(0xd6bd88), wb, 0, 0, 0, 40); m.visible = false; m.castShadow = false; X.wbLay.push(m); }
  tool("pese", wb, [0, 0.11, 0]);
  // --- bocaux de sol sec (sable, argile) à bouchon vissé
  const jar = (name, x, z, title, lines, band) => {
    const j = new THREE.Group(); j.position.set(x, 0, z); g.add(j);
    lathe([[0, 0], [0.042, 0], [0.045, 0.004], [0.045, 0.1], [0.04, 0.106], [0.037, 0.108], [0.037, 0.12], [0, 0.12]], M.glass, j, 0, 0, 0, 48).castShadow = false;
    const fill = cyl(0.0425, 0.0425, 0.082, soilMat(SOIL[name].dry), j, 0, 0.045, 0, 40); fill.castShadow = false;
    mesh(new THREE.CylinderGeometry(0.0452, 0.0452, 0.05, 48, 1, true, -1.25, 2.5), std(0xffffff, 0.6, 0, { map: labelTex(title, lines, band) }), j, 0, 0.05, 0).castShadow = false;
    j.userData.cap = knurlCap(j, 0.04, 0.022, std(name === "sable" ? 0xb5832a : 0x7a3b22, 0.45), 0, 0.131, 0, 30);
    tool(name, j, [0, 0.15, 0]); return j;
  };
  jar("sable", -0.66, -0.24, "Sable", ["sol sableux · sec, tamisé", "grains 0,05 – 2 mm"], "#b5832a");
  jar("argile", -0.66, -0.08, "Argile", ["sol argileux · sec, broyé", "particules < 2 µm"], "#7a3b22");
  // --- cuillère-spatule inox
  const sp = new THREE.Group(); sp.position.set(-0.54, 0.006, 0.07); g.add(sp);
  const bowl = mesh(new THREE.SphereGeometry(0.013, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.steel, sp, 0, 0.006, 0); bowl.scale.set(1.25, 0.55, 1); bowl.material.side = THREE.DoubleSide;
  rod([0.015, 0.006, 0], [0.18, 0.012, 0], 0.0028, M.steel, sp); rod([0.18, 0.012, 0], [0.205, 0.012, 0], 0.0045, std(0x1b1d21, 0.6), sp);
  X.spLoad = sph(0.011, soilMat(0xd6bd88), sp, 0, 0.006, 0); X.spLoad.scale.set(1.2, 0.45, 0.9); X.spLoad.visible = false;
  tool("spoon", sp, [0.08, 0.03, 0]);
  // --- sachet de coton hydrophile
  const cb = new THREE.Group(); cb.position.set(-0.22, 0, 0.07); g.add(cb);
  rbox(0.08, 0.04, 0.06, 0.008, std(0x7fb3e6, 0.7), cb, 0, 0.02, 0); print(0.07, 0.016, cb, 0, 0.022, 0.0305, [{ t: "COTON", b: true, s: 0.7, c: "#ffffff" }, { t: "hydrophile", s: 0.5, c: "#ffffff" }]);
  const fluffM = std(0xfbfbf8, 1.0); for (let i = 0; i < 7; i++) sph(0.011 + Math.random() * 0.005, fluffM, cb, (Math.random() - 0.5) * 0.05, 0.044, (Math.random() - 0.5) * 0.035).scale.y = 0.6;
  tool("coton", cb, [0, 0.06, 0]);
  X.cotBall = sph(0.0085, fluffM, g, -0.22, 0.05, 0.07); X.cotBall.visible = false;
  // --- trois dispositifs : potence, anneau, entonnoir garni, éprouvette graduée, minuteur
  X.F = []; X.C = []; X.soil = []; X.pond = []; X.cot = []; X.drop = []; X.strm = []; X.tlcd = [];
  for (let i = 0; i < 3; i++) {
    const x = STX[i];
    rbox(0.12, 0.012, 0.13, 0.004, M.standPaint, g, x, 0.006, STZ - 0.15); cyl(0.0065, 0.0065, 0.6, M.steel, g, x, 0.3, STZ - 0.17, 20);
    print(0.03, 0.03, g, x, 0.0125, STZ - 0.1, [{ t: LET[i], b: true, s: 1, c: "#ffffff" }]).rotation.x = -Math.PI / 2;
    rbox(0.026, 0.028, 0.028, 0.004, boss, g, x, 0.352, STZ - 0.17); box(0.004, 0.018, 0.006, std(0x1b1d21, 0.5), g, x + 0.019, 0.352, STZ - 0.17); cyl(0.003, 0.003, 0.014, M.steel, g, x + 0.011, 0.352, STZ - 0.17, 10).rotation.z = Math.PI / 2;
    rod([x, 0.352, STZ - 0.156], [x, 0.352, STZ - 0.044], 0.0035, M.steel, g); mesh(new THREE.TorusGeometry(0.041, 0.0026, 10, 48), M.steel, g, x, 0.352, STZ).rotation.x = Math.PI / 2;
    // entonnoir en verre Ø 105 mm, tige 70 mm
    const F = new THREE.Group(); F.position.set(x, FUN_Y, STZ); g.add(F); X.F.push(F);
    const fg = lathe([[0.0038, 0], [0.0038, 0.07], [0.0525, 0.14], [0.0534, 0.1436], [0.0506, 0.1428], [0.0028, 0.0712], [0.0028, 0]], M.glass, F, 0, 0, 0, 48); fg.castShadow = false; fg.renderOrder = 3;
    const cot = sph(0.0078, fluffM, F, 0, 0.074, 0); cot.scale.set(1, 0.85, 1); cot.visible = false; X.cot.push(cot);
    const soil = mesh(new THREE.CylinderGeometry(KCONE, 0.0, 1, 44, 1), soilMat(0xd6bd88), F, 0, 0, 0); soil.visible = false; soil.castShadow = false; soil.renderOrder = 1; X.soil.push(soil);
    // partie encore sèche du sol (même cône, même pointe) : le front d'humidité descend depuis la surface, la terre mouillée fonce par le haut
    const dry = mesh(new THREE.CylinderGeometry(KCONE * 1.002, 0.0, 1, 44, 1), soilMat(0xd6bd88), F, 0, 0, 0); dry.material.polygonOffset = true; dry.material.polygonOffsetFactor = -2; dry.material.polygonOffsetUnits = -2; dry.visible = false; dry.castShadow = false; dry.renderOrder = 1; (X.dry = X.dry || []).push(dry);
    const pond = mesh(new THREE.CylinderGeometry(KCONE * 0.985, 0.0, 1, 44, 1), liquidMat(0x9cc4e8, 0.55), F, 0, 0, 0); pond.visible = false; pond.castShadow = false; pond.renderOrder = 2; X.pond.push(pond);
    tool("fun" + i, F, [0, 0.16, 0]);
    // éprouvette réceptrice, goutte et filet
    const C = gradCyl(g, x, STZ, 0x9fc4ea); X.C.push(C); tool("cyl" + i, C, [0.03, 0.2, 0]);
    const d = sph(0.0022, liquidMat(0x9fc4ea, 0.85), g, x, FUN_Y, STZ); d.visible = false; d.castShadow = false; X.drop.push(d);
    const s = cyl(0.0012, 0.0012, 1, liquidMat(0x9fc4ea, 0.8), g, x, 0, STZ, 8); s.visible = false; s.castShadow = false; X.strm.push(s);
    // minuteur de paillasse
    const T = new THREE.Group(); T.position.set(x, 0, STZ + 0.1); T.rotation.x = -0.35; g.add(T);
    rbox(0.07, 0.036, 0.022, 0.006, std(0xf2f3f5, 0.4), T, 0, 0.022, 0); rbox(0.058, 0.016, 0.003, 0.002, M.lcdBezel, T, 0, 0.028, 0.0115);
    X.tlcd.push(lcd(0.052, 0.012, T, 0, 0.028, 0.0132, "#101a10", "#cfe0b0"));
    [["START", -0.02, 0x2a8a4a], ["STOP", 0, 0xc8302b], ["RAZ", 0.02, 0x4b525b]].forEach(([t, kx, col]) => key(T, 0.017, 0.007, kx, 0.012, 0.0115, t, std(col, 0.45)));
    tool("tim" + i, T, [0, 0.05, 0]);
  }
  // --- éprouvette de mesure (eau) et pissette d'eau distillée
  X.E0 = gradCyl(g, 0.66, -0.02, 0x9fc4ea); tool("e0", X.E0, [0.03, 0.2, 0]);
  const wsh = new THREE.Group(); wsh.position.set(0.78, 0, -0.12); g.add(wsh);
  const ldpeT = new THREE.MeshPhysicalMaterial({ color: 0xf2f4f0, roughness: 0.45, transparent: true, opacity: 0.72, clearcoat: 0.3, depthWrite: false }), wBlue = std(0x1f6fc4, 0.42);
  lathe([[0, 0], [0.027, 0], [0.031, 0.005], [0.031, 0.098], [0.029, 0.112], [0.017, 0.126], [0.0145, 0.138], [0, 0.138]], ldpeT, wsh, 0, 0, 0, 56).castShadow = false;
  cyl(0.0285, 0.0285, 0.095, liquidMat(0xd9ecff, 0.28), wsh, 0, 0.052, 0, 40).castShadow = false;
  knurlCap(wsh, 0.0165, 0.022, wBlue, 0, 0.149, 0, 24);
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.16, 0], [0, 0.19, 0], [-0.018, 0.202, 0], [-0.045, 0.194, 0], [-0.06, 0.18, 0]].map(V3)), 40, 0.0028, 12, false), wBlue, wsh).castShadow = false;
  wrapLabel(0.0315, 0.05, wsh, 0, 0.065, 0, [{ t: "EAU DISTILLÉE", b: true, s: 0.17 }, { t: "H₂O · laboratoire", s: 0.13 }], "#dfeefb");
  tool("wash", wsh, [0, 0.17, 0]);
  // --- bac à déchets (sols mouillés, eau)
  const bin = new THREE.Group(); bin.position.set(-0.78, 0, 0.12); g.add(bin);
  lathe([[0, 0], [0.062, 0], [0.065, 0.004], [0.07, 0.115], [0.074, 0.118], [0.074, 0.122], [0.068, 0.122], [0.068, 0.118], [0.063, 0.006], [0, 0.006]], std(0x7d8791, 0.6), bin, 0, 0, 0, 40).castShadow = false;
  mesh(new THREE.CylinderGeometry(0.0705, 0.067, 0.035, 40, 1, true, -1.2, 2.4), std(0xffffff, 0.6, 0, { map: canvasTex(512, 160, (x, w, h) => { x.fillStyle = "#f2b728"; x.fillRect(0, 0, w, h); x.fillStyle = "#111"; x.font = "bold 46px Arial"; x.textAlign = "center"; x.fillText("DÉCHETS", w / 2, 62); x.font = "bold 30px Arial"; x.fillText("sols mouillés · eau", w / 2, 110); x.fillRect(0, 140, w, 8); }) }), bin, 0, 0.075, 0).castShadow = false;
  tool("bin", bin, [0, 0.14, 0]);
  // --- grains et filets animés
  X.fallP = new THREE.Group(); g.add(X.fallP); X.fallM = soilMat(0xd6bd88); for (let i = 0; i < 16; i++) { const p = sph(0.0026, X.fallM, X.fallP, 0, 0, 0); p.castShadow = false; } X.fallP.visible = false;
  X.arcW = mesh(new THREE.BufferGeometry(), liquidMat(0xd9ecff, 0.85), g); X.arcE = mesh(new THREE.BufferGeometry(), liquidMat(0xd9ecff, 0.85), g); X.arcBin = mesh(new THREE.BufferGeometry(), liquidMat(0xb8a27a, 0.8), g);
  X.arcS = mesh(new THREE.BufferGeometry(), std(0xd6bd88, 0.95), g);
  for (const m of [X.arcW, X.arcE, X.arcBin, X.arcS]) { m.visible = false; m.castShadow = false; m.renderOrder = 3; }
  // --- cahier de TP
  const cah = rbox(0.21, 0.008, 0.29, 0.002, std(0x2f6b3a, 0.6), g, 0.15, 0.004, 0.17); cah.rotation.y = -0.1;
  print(0.19, 0.27, cah, 0, 0.0045, 0, [{ t: "TP · Rétention et perméabilité", b: true, s: 0.045, y: 0.1 }, { t: "Même masse de sol sec : 100 g", s: 0.036, y: 0.18 }, { t: "Même volume d'eau : 100 mL", s: 0.036, y: 0.25 }, { t: "Rétention : Vr = V versé − V recueilli", s: 0.034, y: 0.33 }, { t: "Perméabilité : P = V recueilli / (t2 − t1)", s: 0.034, y: 0.4 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  glassEdges(g);
}

/* ------------------------------------------------------------ état physique */
const ST = {};
const newSt = (i) => ({ i, cot: false, ms: 0, mc: 0, layered: false, Vin: 0, W: 0, S: 0, D: 0, spill: 0, lostDrip: 0, tPour: null, reads: [], tm: { run: false, t: 0, shown: "" }, ph: 0, t1: null, t1since: null, t2: null, ans: {}, ansKey: "", miss: { vr: 0, p: 0 } });
function stRet(s) { const m = s.ms + s.mc; return (m > 0 ? s.ms * SOIL.sable.ret + s.mc * SOIL.argile.ret : 0) * (s.cot || m === 0 ? 1 : 0.95) + (s.cot ? COT_RET : 0); }
function stTau(s) { const m = s.ms + s.mc; if (m <= 0) return s.cot ? 0.15 : 0.02; const fs = s.ms / m; return Math.exp(fs * Math.log(SOIL.sable.tau) + (1 - fs) * Math.log(SOIL.argile.tau)) * Math.sqrt(m / 100); }
const soilVol = (s) => s.ms / SOIL.sable.rho + s.mc / SOIL.argile.rho;
const wbMass = () => ST.wbL.reduce((a, l) => a + l.m, 0);
const wbFc = () => { const m = wbMass(); return m > 0 ? ST.wbL.filter((l) => l.t === "argile").reduce((a, l) => a + l.m, 0) / m : 0; };
const shown = () => (ST.onPan ? BK_MASS + wbMass() : 0) - ST.tare;
// simulation de référence (mêmes équations) pour le bilan : volume final recueilli et temps d'égouttage (95 %)
const SIMC = {};
function simulate(ms, mc, Vin, cot) {
  const key = ms.toFixed(1) + "|" + mc.toFixed(1) + "|" + Vin.toFixed(0) + "|" + cot; if (SIMC[key]) return SIMC[key];
  const s = Object.assign(newSt(0), { ms, mc, cot, Vin, W: Vin }); const R = stRet(s), tau = stTau(s), ti = 0.45 * tau, td = 0.55 * tau; let t = 0, dt = 0.01, t95 = null; const Df = Math.max(0, Vin - R);
  while (t < 240) { const qi = s.W / ti, qd = Math.max(0, s.S - R) / td; s.W -= qi * dt; s.S += (qi - qd) * dt; s.D += qd * dt; t += dt; if (t95 == null && s.D >= 0.98 * Df) t95 = t; /* fin pratique de l'égouttage : 98 % de l'eau de gravité recueillie */ if (t95 != null && t > t95 + 1) break; }
  return (SIMC[key] = { Df, t95: t95 || 0, R });
}
function resetState() { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; } // étapes libres
  if (X.wb) for (const k of ["sable", "argile"]) { const cap = TOOLS[k].obj.userData.cap, u = cap.userData; if (u.off) { u.par.attach(cap); cap.position.copy(u.p); cap.rotation.copy(u.r); u.off = false; } }
  Object.assign(ST, { q: [], busy: false, ev: [], flags: {}, attempts: 1, acc: ST.acc || 30, simT: 0, tare: 0, tared: false, onPan: true, wbL: [], wbMixed: true, e0: 0, pouring: false, addTo: null, washT: 0, sqT: 0, fall: null, wPour: null, sPour: null, binPour: null, sFlow: null, demo: false, cur: null, guide: ST.guide == null ? true : ST.guide, balTxt: "" });
  ST.st = [newSt(0), newSt(1), newSt(2)];
  if (!X.wb) return;
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); t.obj.scale.set(1, 1, 1); }
  X.spLoad.visible = false; X.cotBall.visible = false; X.fallP.visible = false; for (const m of [X.arcW, X.arcE, X.arcBin, X.arcS]) m.visible = false; if (L.ctl) L.ctl.enabled = true;
  for (let i = 0; i < 3; i++) { X.cot[i].visible = false; X.soil[i].visible = false; X.dry[i].visible = false; X.pond[i].visible = false; X.drop[i].visible = false; X.strm[i].visible = false; X.C[i].userData.liq.visible = false; X.tlcd[i].set("00:00", ""); }
  X.E0.userData.liq.visible = false; X.lcdB.set("0.00", "g");
  $("#events").innerHTML = ""; renderTable();
}

/* ------------------------------------------------------------ explications */
const WHY = {
  cot: `<p>Le tampon de coton au fond de l'entonnoir retient les particules de sol et laisse passer l'eau. Sans lui, le sol (surtout l'argile très fine) passe dans l'éprouvette : le filtrat est trouble et une partie du sol est perdue.</p><p>Le coton sec absorbe lui-même ≈ 1,5 mL d'eau : c'est une petite erreur systématique, la même pour tous les dispositifs.</p>`,
  noCot: `<p>Sans coton, les fines particules partent avec l'eau : le filtrat est trouble (boueux) et le sol perd une partie de sa masse, donc de sa capacité de rétention. La comparaison entre sols n'est plus rigoureuse.</p>`,
  tare: `<p>On pose le bécher de pesée vide sur le plateau et on appuie sur TARE : l'afficheur revient à 0,00 g. Ensuite, il n'affiche que la masse de sol ajoutée.</p>`,
  noTare: `<p>Sans tare, l'afficheur indique la masse du bécher de pesée (31,40 g) plus celle du sol : en visant « 100 g » affichés, on ne met que ≈ 69 g de sol.</p>`,
  weigh: `<p>Pour comparer des sols, on fixe tout sauf le sol : <b>même masse de sol sec (100 g)</b> et <b>même volume d'eau (100 mL)</b>. Pour une grande quantité, on verse directement du bocal en surveillant la balance et on s'arrête un peu avant (≈ 95 g) ; on ajuste ensuite à la petite cuillère et à la pincée.</p>`,
  mix: `<p>Pour tester un sol intermédiaire, on pèse dans le même bécher une masse précise de sable puis d'argile (par exemple 50,0 g + 50,0 g), puis on <b>mélange à la spatule</b>. Sans mélange, les deux couches se superposent dans l'entonnoir : l'eau doit traverser la couche d'argile, qui freine l'écoulement.</p>`,
  soilPour: `<p>Le sol est versé sur le coton. On ne tasse pas : chaque dispositif doit être préparé de la même façon.</p>`,
  water: `<p>On mesure 100 mL d'eau à l'éprouvette graduée (lecture au bas du ménisque, l'œil à hauteur du trait). Un volume différent fausse la comparaison et le calcul de la rétention.</p>`,
  timer: `<p>Le minuteur se déclenche <b>au moment où l'on verse l'eau</b> : c'est le t = 0 de la mesure. Un minuteur démarré trop tôt ou trop tard fausse le temps, donc la perméabilité.</p><p>Ici, le temps est <b>accéléré</b> (×30 par défaut, réglable en haut) : les minuteurs affichent le temps réel de l'expérience.</p>`,
  t1: `<p><b>t₁</b> : instant où la <b>première goutte</b> tombe dans l'éprouvette (lu sur le minuteur, noté automatiquement dans le tableau). Sur l'argile, il faut d'abord que le sol se gorge d'eau : t₁ est beaucoup plus grand que sur le sable.</p>`,
  t2: `<p><b>t₂</b> : instant de la <b>dernière goutte</b>. C'est à toi de le repérer : observe l'éprouvette ; quand les gouttes deviennent très espacées et cessent, arrête le minuteur. Sa valeur s'inscrit dans le tableau.</p><p class="eq">Durée de l'écoulement : t₂ − t₁</p><p>Arrêter trop tôt donne une durée trop courte (perméabilité trop grande) ; attendre trop longtemps après la fin donne une durée trop longue.</p>`,
  calc: `<p>Les mesures s'inscrivent seules dans le tableau ; <b>les calculs sont à toi</b>. Clique dans une case, écris ta valeur au clavier (2 chiffres après la virgule) puis appuie sur Entrée.</p><p class="eq">Volume de rétention : V_r = V versé − V_g (mL)</p><p class="eq">Perméabilité : P = V_g / (t₂ − t₁) (mL/min)</p><p>Un résultat juste reste écrit en vert ; un résultat faux est refusé : recalcule.</p>`,
  pour: `<p>L'eau s'infiltre d'abord dans le sol (elle peut stagner en surface sur l'argile), mouille les grains, puis l'excès s'écoule par gravité vers l'éprouvette.</p>`,
  drain: `<p>L'eau qui traverse le sol (eau de gravité) est recueillie dans l'éprouvette. Quand les gouttes deviennent très espacées, l'égouttage est terminé : on lit alors le volume recueilli.</p>`,
  read: `<p>On lit le volume recueilli V_g au bas du ménisque, une fois l'égouttage terminé.</p><p class="eq">Rétention : V_r = V versé − V_g</p><p class="eq">Perméabilité : P = V_g / (t₂ − t₁) (en mL/min)</p>`,
  early: `<p>Lecture faite alors que l'eau coule encore : V_g est trop petit, la rétention calculée (V versé − V_g) est trop grande. Il faut attendre la fin de l'égouttage.</p>`,
  clay: `<p>Dans l'argile, les particules sont très fines (< 2 µm) : les pores sont minuscules, l'eau est fortement retenue à la surface des feuillets et circule très lentement. Les premières gouttes n'arrivent qu'après plusieurs minutes.</p>`,
  sand: `<p>Dans le sable, les grains sont gros (0,05 – 2 mm) : les pores sont larges, l'eau passe vite et peu d'eau reste accrochée aux grains.</p>`,
  overflow: `<p>Le volume de sol plus l'eau dépasse la contenance de l'entonnoir : l'eau déborde et est perdue. Le volume réellement versé sur le sol est inconnu.</p>`,
  waterFirst: `<p>De l'eau versée sur un entonnoir sans sol traverse seulement le coton : ce n'est pas une mesure du sol. Vide l'entonnoir et recommence dans l'ordre : coton, sol, eau.</p>`,
  cylAway: `<p>L'éprouvette a été retirée pendant l'égouttage : les gouttes tombent à côté et ne sont pas comptées.</p>`,
  compare: `<p>Le sol sableux est très perméable mais retient peu d'eau : les plantes y manquent vite d'eau. Le sol argileux retient beaucoup d'eau mais la laisse passer très lentement : il est mal aéré et devient asphyxiant quand il est gorgé d'eau. Un sol équilibré (sable + argile + humus) offre à la fois eau retenue et aération : c'est le plus favorable aux êtres vivants du sol et aux plantes.</p>`,
  bin: `<p>Les sols mouillés et l'eau usée vont au bac à déchets. On ne remet jamais un sol dans son bocal.</p>`,
};
const TOOL_HELP = [
  ["Balance (0,01 g)", "Poser le bécher de pesée vide, TARE, puis ajouter le sol à la cuillère jusqu'à la masse voulue."],
  ["Bécher de pesée 250 mL", "Reçoit le sol pesé (un seul sol, ou sable + argile en quantités précises, puis mélanger). Se verse dans l'entonnoir choisi."],
  ["Bocaux de sable et d'argile", "Sols secs. Grande quantité : « Verser au bocal » en maintenant le bouton (≈ 10 g/s), on relâche un peu avant la masse visée. Le bouchon se dévisse au premier prélèvement ; le revisser ensuite."],
  ["Cuillère-spatule", "Pour ajuster après le versement au bocal : grande cuillère ≈ 20 g, petite ≈ 5 g, pincée ≈ 1 g : quantités approximatives, on lit toujours la balance."],
  ["Coton hydrophile", "Un tampon au fond de chaque entonnoir pour retenir le sol."],
  ["Dispositifs A, B, C", "Potence, anneau, entonnoir Ø 105 mm garni de coton, éprouvette graduée 100 mL pour recueillir l'eau qui traverse le sol."],
  ["Minuteurs", "Un par dispositif : démarre au contact de l'eau ; t₁ (première goutte) est noté seul ; arrête-le à la dernière goutte pour noter t₂."],
  ["Éprouvette de mesure 100 mL", "Se remplit à la pissette (maintenir, +10 mL, +1 mL) ; se verse sur le sol d'un dispositif."],
  ["Pissette", "Eau distillée pour remplir l'éprouvette de mesure."],
  ["Bac à déchets", "Vider un entonnoir (sol mouillé + coton), une éprouvette, le bécher de pesée."],
];
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${clk(ST.simT)}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3200); }

/* ------------------------------------------------------------ caméra, guide */
const CAMS = { wide: { p: [0.0, 0.78, 1.1], t: [0.0, 0.22, -0.15] }, bal: { p: [-0.42, 0.42, 0.38], t: [-0.52, 0.08, -0.15] }, balP: { p: [-0.36, 0.4, 0.36], t: [-0.47, 0.13, -0.16] }, e0: { p: [0.58, 0.42, 0.42], t: [0.68, 0.14, -0.05] }, bin: { p: [-0.6, 0.45, 0.58], t: [-0.76, 0.1, 0.12] }, stations: { p: [0.25, 0.6, 0.65], t: [0.25, 0.25, -0.2] } };
STX.forEach((x, i) => { CAMS["st" + i] = { p: [x + 0.14, 0.52, 0.28], t: [x, 0.28, -0.2] }; CAMS["cyl" + i] = { p: [x + 0.04, 0.2, 0.06], t: [x, 0.14, -0.2] }; CAMS["tim" + i] = { p: [x + 0.08, 0.3, 0.2], t: [x, 0.06, -0.1] }; });
let camFocus = null, camBusy = false; // dernière vue voulue (action ou guide), rétablie à la fin de chaque geste
const look = (k) => { camFocus = k; const c = CAMS[k]; focusCam(typeof c === "function" ? c() : c); };
/*legende*/ /* légende d'une vue d'observation : chaque objet ou résultat est nommé (étiquette + trait de rappel), sans donner la réponse attendue dans le tableau */
const RESVIEW = {}; // expérience finie (bilan vu) : clic sur un objet → vue de son résultat, légendée (RESVIEW[outil] = clé de vue)
const LEGS = {}; // LEGS[clé de vue] = [{ at: () => [x, y, z] (repère de la paillasse), t: "nom", m: "précision", c: "#couleur", on: () => vrai si affichée }]
/*leg-btn*/ /* bouton « Masquer / Afficher la légende » (demande de l'enseignant, nov. 2026) : visible dès qu'une légende existe pour la vue ; le choix est gardé d'une manip à l'autre */
function legBtn(avail) {
  let b = document.getElementById("legBtn");
  if (!b) {
    try { window.__legOff = localStorage.getItem("labLegOff") === "1"; } catch (e) {}
    const st = document.createElement("style"); st.textContent = '#legBtn{position:fixed;left:50%;top:100px;transform:translateX(-50%);z-index:6;font:700 13px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;border:1px solid #c9d2dc;background:#fff;color:#1d2836;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}#legBtn:hover{background:#eef3f8}#legBtn.off{top:62px}#legBtn[hidden]{display:none}@media (max-width:640px){#legBtn,#legBtn.off{top:auto;bottom:86px}}'; document.head.appendChild(st);
    b = document.createElement("button"); b.id = "legBtn"; b.type = "button"; document.body.appendChild(b);
    b.onclick = (e) => { e.stopPropagation(); window.__legOff = !window.__legOff; try { localStorage.setItem("labLegOff", window.__legOff ? "1" : "0"); } catch (er) {} legBtn(true); };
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
function lastRead(s) { return s.reads.length ? s.reads[s.reads.length - 1] : null; }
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
function suggestAll() {
  const [A, B] = ST.st, m = wbMass(), sh = shown(), V = (s) => ({ v: LET[s.i] + " : " + Math.round(s.D) + " mL · " + clk(s.tm.t) });
  for (const s of [A, B]) if (!s.cot && s.ms + s.mc === 0) { __step({ on: "coton", k: "Coton", t: "Place un tampon de coton au fond de l'entonnoir " + LET[s.i] + " (clique sur le sachet de coton).", why: "cot", cam: "st" + s.i }); }
  const target = A.ms + A.mc === 0 ? ["sable", A] : B.ms + B.mc === 0 ? ["argile", B] : null;
  if (target) {
    const [soil, s] = target, other = soil === "sable" ? "argile" : "sable", hasOther = ST.wbL.some((l) => l.t === other);
    if (hasOther) { __step({ on: "pese", k: "Bécher de pesée", t: "Le bécher contient " + du(other) + " : vide-le aux déchets avant de peser " + du(soil) + ".", why: "weigh", cam: "bal" }); }
    if (!ST.tared || Math.abs(sh - m) > 0.005) { __step({ on: "tare", k: "Balance", t: "Bécher de pesée vide sur le plateau : appuie sur TARE.", why: "tare", cam: "bal", v: fmt(sh) + " g" }); }
    if (m < 99.5) { __step({ on: soil, k: soil === "sable" ? "Sable" : "Argile", t: m < 90 ? "Verse " + du(soil) + " au bocal en maintenant le bouton jusqu'à ≈ 95 g (clique sur le bocal), puis ajuste à la cuillère." : "Ajuste à la petite cuillère ou à la pincée jusqu'à 100,0 g.", why: "weigh", cam: "bal", v: fmt(sh) + " g" }); }
    if (m > 100.5) { __step({ on: "pese", k: "Bécher de pesée", t: "Trop de sol : retire une pincée.", why: "weigh", cam: "bal", v: fmt(sh) + " g" }); }
    { __step({ on: "pese", k: "Bécher de pesée", t: "Verse les 100 g " + de(soil) + " dans l'entonnoir " + LET[s.i] + ".", why: "soilPour", cam: "stations", v: fmt(sh) + " g" }); }
  }
  for (const s of [A, B]) if (s.Vin === 0) {
    if (ST.e0 < 99.5 || ST.e0 > 100.5) { __step({ on: ST.e0 > 100.5 ? "e0" : "wash", k: "Eau", t: ST.e0 > 100.5 ? "Trop d'eau dans l'éprouvette de mesure : vide-la et recommence." : "Remplis l'éprouvette de mesure jusqu'à 100 mL à la pissette (maintenir, puis +1 mL).", why: "water", cam: "e0", v: Math.round(ST.e0) + " mL" }); }
    { __step({ on: "e0", k: "Eau", t: "Verse les 100 mL sur le sol de l'entonnoir " + LET[s.i] + " : le minuteur " + LET[s.i] + " démarre au contact de l'eau.", why: "timer", cam: "st" + s.i, v: Math.round(ST.e0) + " mL" }); }
  }
  for (const s of [A, B]) {
    const L_ = LET[s.i];
    if (s.t1 == null) { __step({ on: "cyl" + s.i, k: "Première goutte " + L_, t: "Attends la première goutte dans l'éprouvette " + L_ + " : t₁ s'inscrit tout seul dans le tableau.", why: s.mc > s.ms ? "clay" : "t1", cam: "cyl" + s.i, ...V(s) }); }
    if (s.t2 == null) { __step({ on: "tim" + s.i, k: "Dernière goutte " + L_, t: "t₁ = " + fmt(s.t1, 2) + " min. Observe les gouttes dans " + L_ + " : quand la dernière tombe (gouttes très espacées puis plus rien), arrête le minuteur " + L_ + " pour noter t₂.", why: "t2", cam: "cyl" + s.i, ...V(s) }); }
    if (!lastRead(s)) { __step({ on: "cyl" + s.i, k: "Éprouvette " + L_, t: "Lis le volume recueilli V_g dans l'éprouvette " + L_ + " (clique dessus).", why: "read", cam: "cyl" + s.i, ...V(s) }); }
  }
  for (const s of [A, B]) if (!s.ans.vr || !s.ans.p) { __step({ on: "cyl" + s.i, k: "Calculs " + LET[s.i], t: "Dans le tableau Mesures, clique dans les cases de la ligne " + LET[s.i] + " et calcule V_r et P (2 chiffres après la virgule, puis Entrée).", why: "calc", cam: "cyl" + s.i }); }
  { __step({ on: "pese", k: "Comparer", t: "Clique sur Évaluer. Puis teste un mélange : pèse par ex. 50,0 g de sable + 50,0 g d'argile, mélange et verse dans l'entonnoir C.", why: "compare", cam: "stations" }); }
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !ST.st.some((s) => s.reads.length);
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
const busyToast = () => { toast("Attends la fin du geste."); return true; };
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
// grains qui tombent d'un point a vers un point b (cuillère → bécher, bécher → entonnoir, entonnoir → bac)
function fall(a, b, col, n = 10, dur = 0.55) { ST.fall = { t: 0, a, b, n, dur }; setCol(X.fallM, col); }

/* ------------------------------------------------------------ actions */
function doTare() { look("bal"); ST.tare = ST.onPan ? BK_MASS + wbMass() : 0; ST.tared = true; if (wbMass() > 0.005) log("warn", "TARE appuyée avec " + fmt(wbMass()) + " g de sol dans le bécher : cette masse ne sera plus affichée.", "tare"); else log("good", "Balance tarée avec le bécher de pesée vide : 0,00 g.", "tare"); toast("Balance tarée.", "good"); }
function scoop(type, amt, label) {
  if (ST.busy) return busyToast(); if (!ST.onPan) return toast("Le bécher de pesée n'est pas sur la balance.");
  const j = TOOLS[type].obj, sp = TOOLS.spoon.obj, jx = j.position.x, jz = j.position.z, b = X.wb.position, dm = +(amt * (1 + (Math.random() - 0.5) * (amt > 2 ? 0.14 : 0.3))).toFixed(2);
  if (!ST.tared) once("noTare", "warn", "Pesée sans tare : l'afficheur inclut les 31,40 g du bécher de pesée.", "noTare");
  if (!j.userData.cap.userData.off) showProduct(j, CAMS.bal, sp); else look("bal");
  capOff(j.userData.cap, [jx + 0.085, 0.011, jz + 0.03]);
  go(sp, [
    { to: [jx, 0.2, jz], rot: [0, 0, 1.1], dur: 0.6, up: 0.06 },
    { to: [jx, 0.09, jz], dur: 0.35, up: 0, at: () => { X.spLoad.visible = true; setCol(X.spLoad.material, new THREE.Color(SOIL[type].dry)); { const k = Math.min(1.2, 0.5 + amt / 25); X.spLoad.scale.set(1.2 * k, 0.45 * k, 0.9 * k); } } },
    { to: [jx, 0.2, jz], dur: 0.35, up: 0 },
    { to: [b.x, 0.215, b.z], dur: 0.6, up: 0.03 },
    { to: [b.x, 0.215, b.z], rot: [0, 0, 2.5], dur: 0.35, up: 0, at: () => { X.spLoad.visible = false; fall(gpos(sp), new THREE.Vector3(b.x, 0.08 + wbH(soilVolWb()), b.z), new THREE.Color(SOIL[type].dry), amt > 2 ? 10 : 4, 0.4); addWb(type, dm); } },
    { to: [b.x, 0.215, b.z], rot: [0, 0, 1.1], dur: 0.3, up: 0 },
    Object.assign(homeOf("spoon"), { dur: 0.6, up: 0.05, at: () => log("info", label + " " + de(type) + " : +" + fmt(dm) + " g (réel). Balance : " + fmt(shown()) + " g.", "weigh") }),
  ]);
}
// grande quantité : le bocal se dévisse, s'incline au-dessus du bécher de pesée et verse tant qu'on maintient le bouton
function startSoilPour(type) {
  const F0 = ST.sFlow; if (F0) { if (F0.type === type && !F0.back) { F0.on = true; F0.idle = 0; L.ctl.enabled = false; } else busyToast(); return; }
  if (ST.busy) return busyToast(); if (!ST.onPan) return toast("Le bécher de pesée n'est pas sur la balance.");
  if (!ST.tared) once("noTare", "warn", "Pesée sans tare : l'afficheur inclut les 31,40 g du bécher de pesée.", "noTare");
  const j = TOOLS[type].obj, b = X.wb.position; L.ctl.enabled = false; showProduct(j, null, null, null, 0.55, 0);
  ST.sFlow = { type, on: true, ready: false, back: false, idle: 0, k: 0, gT: 0, m0: wbMass() };
  capOff(j.userData.cap, [j.position.x + 0.085, 0.011, j.position.z + 0.03]);
  go(j, [{ to: [b.x - 0.115, 0.3, b.z], dur: 0.7, up: 0.05 }, { to: [b.x - 0.115, 0.284, b.z], rot: [0, 0, -1.9], dur: 0.6, up: 0, at: () => { if (ST.sFlow) ST.sFlow.ready = true; look("balP"); } }]);
}
function stopSoilPour() { const F = ST.sFlow; if (!F || !F.on) return; F.on = false; F.idle = 1.4; L.ctl.enabled = true; if (wbMass() - F.m0 > 0.01) { log("info", "Versé au bocal " + de(F.type) + " : +" + fmt(wbMass() - F.m0) + " g (réel). Balance : " + fmt(shown()) + " g.", "weigh"); F.m0 = wbMass(); } }
const soilVolWb = () => ST.wbL.reduce((a, l) => a + l.m / SOIL[l.t].rho, 0);
function addWb(t, m) { const last = ST.wbL[ST.wbL.length - 1]; if (last && last.t === t) last.m += m; else ST.wbL.push({ t, m }); if (ST.wbL.length > 1) ST.wbMixed = false; }
function doPinchOut() {
  if (ST.busy) return busyToast(); const m = wbMass(); if (m <= 0) return toast("Le bécher de pesée est vide.");
  look("bal"); const sp = TOOLS.spoon.obj, b = X.wb.position, dm = Math.min(m, +(0.6 + Math.random() * 0.8).toFixed(2)), bin = TOOLS.bin.obj.position;
  go(sp, [
    { to: [b.x, 0.12, b.z], rot: [0, 0, 1.1], dur: 0.6, up: 0.06, at: () => { let r = dm; for (let i = ST.wbL.length - 1; i >= 0 && r > 0; i--) { const d = Math.min(r, ST.wbL[i].m); ST.wbL[i].m -= d; r -= d; } ST.wbL = ST.wbL.filter((l) => l.m > 0.001); X.spLoad.visible = true; X.spLoad.scale.set(0.6, 0.22, 0.45); setCol(X.spLoad.material, soilCol(wbFc(), 0)); } },
    { to: [bin.x, 0.24, bin.z], dur: 0.8, up: 0.05 },
    { to: [bin.x, 0.24, bin.z], rot: [0, 0, 2.5], dur: 0.3, up: 0, at: () => { X.spLoad.visible = false; fall(gpos(sp), new THREE.Vector3(bin.x, 0.02, bin.z), soilCol(wbFc(), 0), 4, 0.4); } },
    Object.assign(homeOf("spoon"), { dur: 0.7, up: 0.05, at: () => log("info", "Pincée retirée vers les déchets : −" + fmt(dm) + " g. Balance : " + fmt(shown()) + " g.", "weigh") }),
  ]);
}
function doMix() {
  if (ST.busy) return busyToast(); look("bal"); const sp = TOOLS.spoon.obj, b = X.wb.position;
  go(sp, [{ to: [b.x, 0.13, b.z], rot: [0, 0, 1.2], dur: 0.6, up: 0.06 }, { to: [b.x, 0.12, b.z], rot: [0, 6.3, 1.2], dur: 1.0, up: 0, at: () => { ST.wbMixed = true; } }, Object.assign(homeOf("spoon"), { dur: 0.6, up: 0.05, at: () => log("good", "Sable et argile mélangés à la spatule : sol homogène.", "mix") })]);
}
function doCotton(i) {
  if (ST.busy) return busyToast(); const s = ST.st[i]; if (s.cot) return toast("Il y a déjà du coton dans l'entonnoir " + LET[i] + "."); if (s.ms + s.mc > 0 || s.Vin > 0) return toast("L'entonnoir " + LET[i] + " n'est pas vide : vide-le d'abord.");
  look("st" + i); const cb = X.cotBall, x = STX[i];
  go(cb, [{ pre: () => { cb.visible = true; cb.position.set(-0.22, 0.05, 0.07); }, to: [x, 0.42, STZ], dur: 1.0, up: 0.08 }, { to: [x, FUN_Y + 0.074, STZ], dur: 0.5, up: 0, at: () => { cb.visible = false; cb.position.set(-0.22, 0.05, 0.07); s.cot = true; X.cot[i].visible = true; log("good", "Tampon de coton placé au fond de l'entonnoir " + LET[i] + ".", "cot"); } }]);
}
function doPourSoil(i) {
  if (ST.busy) return busyToast(); const s = ST.st[i], m = wbMass(); if (m <= 0) return toast("Le bécher de pesée est vide.");
  if (s.Vin > 0) return toast("L'entonnoir " + LET[i] + " contient déjà un sol mouillé : vide-le d'abord.");
  look("st" + i); const wb = X.wb, x = STX[i], ms = ST.wbL.filter((l) => l.t === "sable").reduce((a, l) => a + l.m, 0), mc = m - ms, mixed = ST.wbMixed || ms === 0 || mc === 0, seen = shown();
  if (!s.cot) once("noCot" + i, "warn", "Sol versé dans l'entonnoir " + LET[i] + " sans tampon de coton.", "noCot");
  go(wb, [
    { pre: () => { ST.onPan = false; }, to: [X.wb.position.x, 0.2, X.wb.position.z], dur: 0.5, up: 0 },
    { to: [x + 0.06, 0.42, STZ], dur: 1.0, up: 0.05 },
    { to: [x + 0.06, 0.42, STZ], rot: [0, 0, 1.6], dur: 0.5, up: 0, at: () => { ST.sPour = { i, t: 0, dur: 0.9, ms, mc }; fall(gpos(wb, [-0.034, 0.095, 0]), new THREE.Vector3(x, FUN_Y + 0.11, STZ), soilCol(mc / m, 0), 14, 0.8); } },
    { to: [x + 0.06, 0.42, STZ], dur: 1.0, up: 0, at: () => { ST.wbL = []; ST.wbMixed = true; s.layered = s.layered || !mixed; } },
    { to: [x + 0.06, 0.42, STZ], rot: [0, 0, 0], dur: 0.4, up: 0 },
    { to: [-0.4, 0.2, -0.18], dur: 1.0, up: 0.05 },
    { to: [-0.4, 0.074, -0.18], dur: 0.4, up: 0, at: () => { ST.onPan = true; const near = Math.abs(ms + mc - 100) <= 0.5; log(near ? "good" : "warn", "Sol versé dans l'entonnoir " + LET[i] + " : " + fmt(ms) + " g de sable + " + fmt(mc) + " g d'argile (balance lue : " + fmt(seen) + " g)" + (mixed ? "" : ", en deux couches non mélangées") + ".", mixed ? "soilPour" : "mix"); } },
  ]);
}
function startPour() {
  if (ST.busy && !ST.pouring) return; if (ST.e0 >= 160) return toast("L'éprouvette de mesure est pleine.");
  ST.pouring = true; ST.washT = 2; L.ctl.enabled = false;
  const w = TOOLS.wash.obj; if (w.position.distanceTo(TOOLS.wash.home) < 0.01) showProduct(w, CAMS.e0, w, 0, 0.55, 0); else look("e0"); if (w.position.distanceTo(TOOLS.wash.home) < 0.01) go(w, [{ to: [0.79, 0.15, -0.02], rot: [0, 0, 0.45], dur: 0.6, up: 0.06 }]);
}
function stopPour() { if (!ST.pouring) return; ST.pouring = false; ST.addTo = null; ST.sqT = 0; X.arcW.visible = false; TOOLS.wash.obj.scale.set(1, 1, 1); L.ctl.enabled = true; log("info", "Éprouvette de mesure : " + Math.round(ST.e0) + " mL d'eau.", "water"); }
function addWater(v) { startPour(); if (ST.pouring) ST.addTo = Math.min(160, ST.e0 + v); }
function doPourWater(i) {
  if (ST.busy) return busyToast(); if (ST.e0 < 0.5) return toast("L'éprouvette de mesure est vide."); const s = ST.st[i];
  look("st" + i); const E = X.E0, x = STX[i], V = ST.e0; CAMS["@pour"] = { p: [x + 0.2, 0.5, 0.2], t: [x + 0.1, 0.33, -0.2] }; look("@pour"); // vue fixe : on voit le filet d'eau du bec jusqu'au sol
  if (!s.tm.run && s.tm.t > 0) once("noTimer" + i, "warn", "Minuteur " + LET[i] + " arrêté mais pas remis à zéro : il ne sera pas relancé au versement.", "timer");
  if (s.ms + s.mc === 0) once("waterFirst" + i, "warn", "Eau versée sur l'entonnoir " + LET[i] + " sans sol.", "waterFirst");
  go(E, [
    { to: [x + 0.262, 0.5, STZ + 0.02], dur: 1.1, up: 0.06 },
    { to: [x + 0.262, 0.5, STZ + 0.02], rot: [0, 0, 1.9], dur: 0.6, up: 0, at: () => { ST.wPour = { i, left: V, rate: V / 1.6 }; if (s.tPour == null) s.tPour = ST.simT; if (!s.tm.run && s.tm.t === 0) { s.tm.run = true; log("info", "Minuteur " + LET[i] + " démarré au contact de l'eau.", "timer"); } } },
    { to: [x + 0.262, 0.5, STZ + 0.02], dur: 1.7, up: 0 },
    { to: [x + 0.262, 0.5, STZ + 0.02], rot: [0, 0, 0], dur: 0.5, up: 0 },
    Object.assign(homeOf("e0"), { dur: 1.0, up: 0.06, at: () => log(Math.abs(V - 100) <= 1 ? "good" : "warn", Math.round(V) + " mL d'eau versés sur le sol de l'entonnoir " + LET[i] + " (minuteur : " + clk(s.tm.t) + ").", Math.abs(V - 100) <= 1 ? "pour" : "water") }),
  ]);
}
function doTimer(i, act) {
  const s = ST.st[i], t = s.tm; look("tim" + i);
  if (act === "start") { t.run = true; log("info", "Minuteur " + LET[i] + " démarré.", "timer"); }
  else if (act === "stop") { t.run = false; if (s.Vin > 0) { s.t2 = t.t; log("info", "Minuteur " + LET[i] + " arrêté : t₂ (dernière goutte) = " + fmt(t.t, 2) + " min (" + clk(t.t) + "), noté dans le tableau.", "t2"); toast("t₂ (" + LET[i] + ") = " + fmt(t.t, 2) + " min", "good"); showTable(); } else log("info", "Minuteur " + LET[i] + " arrêté à " + clk(t.t) + ".", "timer"); }
  else { t.t = 0; s.t2 = null; log("info", "Minuteur " + LET[i] + " remis à zéro.", "timer"); }
  renderTable();
}
function doRead(i) {
  const s = ST.st[i]; look("cyl" + i); const V = Math.round(s.D), started = s.tm.t > 0, f = simulate(s.ms, s.mc, s.Vin, s.cot), early = s.D < 0.95 * f.Df - 0.5;
  s.reads.push({ V, t: started ? s.tm.t : null, D: s.D, since: s.tPour == null ? null : ST.simT - s.tPour });
  log(early ? "warn" : "good", "Éprouvette " + LET[i] + " : V_g = " + V + " mL, noté dans le tableau." + (early ? " L'eau coule encore." : ""), early ? "early" : "read");
  toast(LET[i] + " : V_g = " + V + " mL (noté dans le tableau)", early ? "bad" : "good"); showTable(); renderTable();
}
function emptyStation(i) {
  if (ST.busy) return busyToast(); const s = ST.st[i]; if (!s.cot && s.ms + s.mc + s.Vin === 0) return toast("L'entonnoir " + LET[i] + " est déjà vide.");
  look("bin"); const F = X.F[i], x = STX[i], bin = TOOLS.bin.obj.position, wet = s.W + s.S > 1;
  go(F, [
    { to: [x, FUN_Y + 0.12, STZ], dur: 0.5, up: 0 },
    { to: [bin.x + 0.06, 0.27, bin.z], dur: 1.1, up: 0.05 },
    { to: [bin.x + 0.06, 0.27, bin.z], rot: [0, 0, 2.6], dur: 0.6, up: 0, at: () => { const m = s.ms + s.mc; if (m > 0) fall(gpos(F, [0, 0.12, 0]), new THREE.Vector3(bin.x, 0.02, bin.z), soilCol(m ? s.mc / m : 0, wet ? 1 : 0), 12, 0.6); if (s.W > 1) ST.binPour = { t: 0.9, from: () => gpos(F, [0, 0.13, 0]) }; } },
    { to: [bin.x + 0.06, 0.27, bin.z], dur: 0.9, up: 0, at: () => { Object.assign(s, { cot: false, ms: 0, mc: 0, layered: false, Vin: 0, W: 0, S: 0, spill: 0, tPour: null, reads: [], t1: null, t1since: null, t2: null, ans: {}, ansKey: "", miss: { vr: 0, p: 0 } }); s.tm.run = false; s.tm.t = 0; X.cot[i].visible = false; ST.attempts++; renderTable(); } },
    { to: [bin.x + 0.06, 0.27, bin.z], rot: [0, 0, 0], dur: 0.4, up: 0 },
    { to: [x, FUN_Y + 0.12, STZ], dur: 1.1, up: 0.05 },
    Object.assign(homeOf("fun" + i), { dur: 0.5, up: 0, at: () => log("info", "Entonnoir " + LET[i] + " vidé aux déchets (sol, eau et coton), minuteur remis à zéro. Essai nº " + ST.attempts + ".", "bin") }),
  ]);
}
function emptyCyl(i) {
  if (ST.busy) return busyToast(); const s = ST.st[i]; if (s.D < 0.5) return toast("L'éprouvette " + LET[i] + " est vide.");
  look("bin"); const C = X.C[i], x = STX[i];
  go(C, [
    { pre: () => { s.cylAway = true; }, to: [x, 0, STZ + 0.13], dur: 0.6, up: 0 },
    { to: [-0.56, 0.32, 0.12], dur: 1.2, up: 0.06 },
    { to: [-0.56, 0.32, 0.12], rot: [0, 0, 2.0], dur: 0.6, up: 0, at: () => { ST.binPour = { t: 1.0, from: () => gpos(C, [-0.0165, 0.25, 0]), cyl: i }; } },
    { to: [-0.56, 0.32, 0.12], dur: 1.1, up: 0, at: () => { s.D = 0; } },
    { to: [-0.56, 0.32, 0.12], rot: [0, 0, 0], dur: 0.5, up: 0 },
    { to: [x, 0, STZ + 0.13], dur: 1.2, up: 0.06 },
    Object.assign(homeOf("cyl" + i), { dur: 0.6, up: 0, at: () => { s.cylAway = false; log("info", "Éprouvette " + LET[i] + " vidée.", "bin"); } }),
  ]);
}
function emptyE0() {
  if (ST.busy) return busyToast(); if (ST.e0 < 0.5) return toast("L'éprouvette de mesure est vide."); look("bin"); const E = X.E0;
  go(E, [{ to: [-0.56, 0.32, 0.12], dur: 1.4, up: 0.08 }, { to: [-0.56, 0.32, 0.12], rot: [0, 0, 2.0], dur: 0.6, up: 0, at: () => { ST.binPour = { t: 1.0, from: () => gpos(E, [-0.0165, 0.25, 0]), e0: true }; } }, { to: [-0.56, 0.32, 0.12], dur: 1.1, up: 0, at: () => { ST.e0 = 0; } }, { to: [-0.56, 0.32, 0.12], rot: [0, 0, 0], dur: 0.5, up: 0 }, Object.assign(homeOf("e0"), { dur: 1.3, up: 0.08, at: () => log("info", "Éprouvette de mesure vidée.", "water") })]);
}
function emptyWb() {
  if (ST.busy) return busyToast(); if (wbMass() <= 0) return toast("Le bécher de pesée est vide."); look("bin"); const wb = X.wb, bin = TOOLS.bin.obj.position;
  go(wb, [{ pre: () => { ST.onPan = false; }, to: [-0.4, 0.2, -0.18], dur: 0.5, up: 0 }, { to: [bin.x + 0.09, 0.26, bin.z], dur: 1.0, up: 0.05 }, { to: [bin.x + 0.09, 0.26, bin.z], rot: [0, 0, 1.9], dur: 0.5, up: 0, at: () => { fall(gpos(wb, [-0.034, 0.095, 0]), new THREE.Vector3(bin.x, 0.02, bin.z), soilCol(wbFc(), 0), 12, 0.6); ST.wbL = []; ST.wbMixed = true; } }, { to: [bin.x + 0.09, 0.26, bin.z], rot: [0, 0, 0], dur: 0.6, up: 0 }, { to: [-0.4, 0.2, -0.18], dur: 1.0, up: 0.05 }, { to: [-0.4, 0.074, -0.18], dur: 0.4, up: 0, at: () => { ST.onPan = true; log("info", "Bécher de pesée vidé aux déchets.", "bin"); } }]);
}
function doLid(type) { if (ST.busy) return busyToast(); capOn(TOOLS[type].obj.userData.cap); log("good", "Bocal " + de(type) + " refermé.", "bin"); }

/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o)), m = wbMass();
  const holdSoil = (type) => I("⏬", "Verser " + du(type) + " au bocal → bécher de pesée", null, { hold: true, start: () => startSoilPour(type), stop: stopSoilPour, on: () => !!(ST.sFlow && ST.sFlow.on), s: "maintenir · ≈ 10 g/s" });
  const soilMenu = (type) => { holdSoil(type); I("🥄", "Grande cuillère ≈ 20 g → bécher de pesée", () => scoop(type, 20, "Grande cuillère")); I("🥄", "Petite cuillère ≈ 5 g", () => scoop(type, 5, "Petite cuillère")); I("🤏", "Pincée ≈ 1 g", () => scoop(type, 1, "Pincée")); };
  if (name === "sable" || name === "argile") { soilMenu(name); if (TOOLS[name].obj.userData.cap.userData.off) I("🔒", "Revisser le bouchon", () => doLid(name)); }
  if (name === "spoon") { soilMenu("sable"); holdSoil("argile"); I("🥄", "Grande cuillère d'argile ≈ 20 g", () => scoop("argile", 20, "Grande cuillère")); I("🥄", "Petite cuillère d'argile ≈ 5 g", () => scoop("argile", 5, "Petite cuillère")); I("🤏", "Pincée d'argile ≈ 1 g", () => scoop("argile", 1, "Pincée")); }
  if (name === "tare") I("⏺", "Tarer la balance", doTare, { s: "met l'afficheur à zéro" });
  if (name === "pese") { if (m > 0) { if (!ST.wbMixed) I("🌀", "Mélanger à la spatule", doMix, { s: "sable + argile" }); I("🤏", "Retirer une pincée → déchets", doPinchOut); ST.st.forEach((s, i) => { if (s.Vin === 0) I("⬇", "Verser dans l'entonnoir " + LET[i], () => doPourSoil(i), { s: s.cot ? fmt(m) + " g" : "sans coton !" , d: !s.cot }); }); I("🗑", "Vider aux déchets", emptyWb, { d: true }); } else { I("⏺", "Tarer la balance", doTare); I("🥄", "Prélever du sable", () => scoop("sable", 20, "Grande cuillère")); I("🥄", "Prélever de l'argile", () => scoop("argile", 20, "Grande cuillère")); } }
  if (name === "coton") ST.st.forEach((s, i) => { if (!s.cot) I("☁", "Placer un tampon dans l'entonnoir " + LET[i], () => doCotton(i)); });
  if (/^fun\d$/.test(name)) { const i = +name[3], s = ST.st[i]; if (!s.cot && s.ms + s.mc === 0 && s.Vin === 0) I("☁", "Placer un tampon de coton", () => doCotton(i)); if (m > 0 && s.Vin === 0) I("⬇", "Verser le sol du bécher de pesée (" + fmt(m) + " g)", () => doPourSoil(i)); if (ST.e0 > 0.5) I("💧", "Verser l'eau de l'éprouvette (" + Math.round(ST.e0) + " mL)", () => doPourWater(i)); if (s.cot || s.ms + s.mc + s.Vin > 0) I("🗑", "Vider l'entonnoir aux déchets", () => emptyStation(i), { d: true }); }
  if (/^cyl\d$/.test(name)) { const i = +name[3], s = ST.st[i]; if (s.tm.run && s.Vin > 0) I("⏹", "Dernière goutte : arrêter le minuteur " + LET[i], () => doTimer(i, "stop"), { s: "note t₂" }); I("👁", "Lire le volume recueilli", () => doRead(i), { s: "V_g" }); if (s.D > 0.5) I("🗑", "Vider l'éprouvette", () => emptyCyl(i), { d: true }); }
  if (/^tim\d$/.test(name)) { const i = +name[3], t = ST.st[i].tm; I(t.run ? "⏹" : "▶", t.run ? (ST.st[i].Vin > 0 ? "STOP : dernière goutte (t₂)" : "STOP (arrêter)") : "START (démarrer)", () => doTimer(i, t.run ? "stop" : "start")); if (t.t > 0 && !t.run) I("↺", "RAZ (remettre à zéro)", () => doTimer(i, "raz")); }
  if (name === "wash" || name === "e0") { I("💧", "Remplir l'éprouvette de mesure", null, { hold: true, s: "maintenir" }); I("💧", "+10 mL", () => addWater(10)); I("💧", "+1 mL", () => addWater(1)); if (name === "e0" && ST.e0 > 0.5) { ST.st.forEach((s, i) => I("⬇", "Verser sur le sol " + LET[i], () => doPourWater(i), { s: s.ms + s.mc > 0 ? fmt(s.ms + s.mc, 1) + " g de sol" : "pas de sol" })); I("🗑", "Vider l'éprouvette", emptyE0, { d: true }); } }
  if (name === "bin") I("🗑", "Les sols et l'eau usés vont ici", () => toast("Clique sur un entonnoir, une éprouvette ou le bécher de pesée pour le vider."));
  return items;
}
const NAMES = { sable: "Bocal de sable", argile: "Bocal d'argile", spoon: "Cuillère-spatule", tare: "Balance", pese: "Bécher de pesée", coton: "Coton hydrophile", wash: "Pissette", e0: "Éprouvette de mesure", bin: "Déchets" };
const INFO = {
  sable: "<b>Sol sableux</b> : gros grains (0,05 – 2 mm), pores larges : l'eau passe vite (forte perméabilité) et peu d'eau reste retenue.",
  argile: "<b>Sol argileux</b> : particules très fines (< 2 µm), pores minuscules : l'eau est fortement retenue et circule très lentement.",
  spoon: "<b>Cuillère-spatule</b> : ajuste la masse après le versement au bocal (grande ≈ 20 g, petite ≈ 5 g, pincée ≈ 1 g) ; sert aussi à mélanger sable et argile.",
  tare: "<b>Balance (0,01 g)</b> : TARE avec le bécher de pesée vide, puis pèse <b>100 g</b> de sol sec : même masse pour comparer les sols.",
  pese: "<b>Bécher de pesée</b> : reçoit les 100 g de sol (ou un mélange sable + argile), puis se verse dans l'entonnoir choisi.",
  coton: "<b>Coton hydrophile</b> : un tampon au fond de l'entonnoir retient les particules de sol et laisse passer l'eau.",
  wash: "<b>Pissette d'eau distillée</b> : remplit l'éprouvette de mesure jusqu'à 100 mL.",
  e0: "<b>Éprouvette de mesure 100 mL</b> : mesure l'eau à verser sur le sol ; même volume (100 mL) pour chaque sol, lecture au bas du ménisque.",
  bin: "<b>Bac à déchets</b> : sols mouillés, coton et eau usée ; on ne remet jamais un sol dans son bocal.",
};
["A", "B", "C"].forEach((L3, i) => {
  INFO["fun" + i] = "<b>Entonnoir " + L3 + "</b> : coton + sol ; l'eau versée traverse le sol et l'excès (eau de gravité) s'écoule dans l'éprouvette.";
  INFO["cyl" + i] = "<b>Éprouvette " + L3 + "</b> : recueille l'eau qui a traversé le sol. V_g sert au calcul de la rétention : V_r = V versé − V_g.";
  INFO["tim" + i] = "<b>Minuteur " + L3 + "</b> : démarre quand on verse l'eau ; t₁ (première goutte) est noté seul, arrête-le à la dernière goutte (t₂). P = V_g / (t₂ − t₁).";
});

// info-bulle contextuelle au survol d'un objet : à quoi il sert dans CETTE manip (désactivée si un menu ou une fenêtre est ouvert)
function showTip(name, x, y) {
  let t = $("#tip"); if (!t) { t = document.createElement("div"); t.id = "tip"; t.className = "tip"; document.body.append(t); }
  if (!name || !INFO[name] || !$("#menu").hidden || $("#overlay").hidden === false) { t.hidden = true; return; }
  if (t.dataset.n !== name) { t.dataset.n = name; t.innerHTML = INFO[name]; }
  t.hidden = false; const r = t.getBoundingClientRect(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  t.style.left = lim(x + 16, 8, window.innerWidth - r.width - 8) + "px"; t.style.top = lim(y + 18, 8, window.innerHeight - r.height - 8) + "px";
}
const HELP_KEY = { tare: 0, pese: 1, sable: 2, argile: 2, spoon: 3, coton: 4, wash: 8, e0: 7, bin: 9 };
LET.forEach((l, i) => { NAMES["fun" + i] = "Entonnoir " + l; NAMES["cyl" + i] = "Éprouvette " + l; NAMES["tim" + i] = "Minuteur " + l; HELP_KEY["fun" + i] = 5; HELP_KEY["cyl" + i] = 5; HELP_KEY["tim" + i] = 6; });
function closeMenu() { $("#menu").hidden = true; }
function openMenu(name, x, y) {
  const items = menuFor(name); if (!items.length) return;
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
  R.domElement.addEventListener("pointermove", (ev) => { if (down) return; const n = pick(ev); el.classList.toggle("hot", !!n); showTip(n, ev.clientX, ev.clientY); });
  R.domElement.addEventListener("pointerleave", () => showTip(null));
  const up = (ev) => { if (!down) return; const short = Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 8 && performance.now() - down.t < 400; if (short) onClick(pick(ev), ev.clientX, ev.clientY); down = null; };
  R.domElement.addEventListener("pointerup", up); R.domElement.addEventListener("pointercancel", () => { down = null; });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeMenu(); $("#exao").hidden = true; } });
  R.domElement.addEventListener("dblclick", () => { if (ST.cur && ST.cur.cam) focusCam(CAMS[ST.cur.cam]); });
  let pend = false; const raf = (f) => { if (pend) return; pend = true; requestAnimationFrame((t) => { pend = false; f(t); }); };
  let prev = performance.now(); const loop = (now) => { raf(loop); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; tick(dt * demoMul()); ctl.update(); if (aRedessiner(R, scene, cam)) R.render(scene, cam); placeLabels(); }; raf(loop); setInterval(() => { if (performance.now() - prev > 250) loop(performance.now()); }, 120);
}
function focusCam(c) { if (!c) return; const p1 = new THREE.Vector3(c.p[0], BENCH + c.p[1], c.p[2]), q1 = new THREE.Vector3(c.t[0], BENCH + c.t[1], c.t[2]); if (L.cam.position.distanceTo(p1) < 0.03 && L.ctl.target.distanceTo(q1) < 0.03) return; L.tw = { t0: performance.now(), p0: L.cam.position.clone(), p1, q0: L.ctl.target.clone(), q1 }; }

function tick(dt) {
  /*maj-positions*/ L.g.updateMatrixWorld(); // positions à jour pour les filets, même sans nouvelle image
  /*legende-tick*/ try { legendTick(); } catch (e) { console.error(e); }
  /*liquide-vif*/ if (window.__LIQS) { for (const m of window.__LIQS) m.emissive.copy(m.color).multiplyScalar(0.45); if (!window.__liqRO) { window.__liqRO = 1; L.scene.traverse((o) => { if (o.material && window.__LIQS.includes(o.material) && o.renderOrder < 3.5) o.renderOrder = 3.5; }); } }
  if ($("#overlay").hidden === false) return;
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt);
  /*camera-suivi*/ if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q[0] && ST.q[0].obj && !L.tw && !CAM_FIX.has(camFocus)) { const wp = new THREE.Vector3(); ST.q[0].obj.getWorldPosition(wp); wp.y -= 0.03; const d = wp.sub(L.ctl.target).multiplyScalar(Math.min(1, dt * 3)); L.ctl.target.add(d); L.cam.position.add(d); } if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); } // fin du geste : la caméra revient sur la vue de l'action en cours
  // temps de l'expérience (accéléré) et minuteurs
  const dtm = (dt * (ST.wPour ? 1 : ST.acc)) / 60; ST.simT += dtm; // pendant qu'on verse l'eau, le temps n'est pas accéléré (verser 100 mL prend quelques secondes)
  ST.st.forEach((s, i) => { if (s.tm.run) s.tm.t += dtm; const txt = clk(s.tm.t); if (txt !== s.tm.shown) { s.tm.shown = txt; X.tlcd[i].set(txt, ""); } });
  // versement de l'eau de l'éprouvette de mesure sur un sol
  if (ST.wPour) { const P = ST.wPour, s = ST.st[P.i], dv = Math.min(P.left, P.rate * dt); P.left -= dv; ST.e0 = Math.max(0, ST.e0 - dv); s.Vin += dv; s.W += dv; arcPour(X.arcE, gpos(X.E0, [-0.0165, 0.252, 0]), new THREE.Vector3(STX[P.i], FUN_Y + 0.07 + coneH(soilVol(s) + s.W + 1), STZ), 0.0048, 0.2); if (P.left <= 0.01) { ST.wPour = null; X.arcE.visible = false; } } else X.arcE.visible = false;
  // versement du sol pesé dans un entonnoir
  if (ST.sPour) { const P = ST.sPour, s = ST.st[P.i], k = Math.min(dt / P.dur, 1 - P.t); P.t += k; s.ms += P.ms * k; s.mc += P.mc * k; if (P.t >= 0.999) ST.sPour = null; }
  // infiltration et égouttage dans chaque dispositif (pas de temps fin pour la stabilité)
  ST.st.forEach((s, i) => {
    const R = stRet(s), tau = stTau(s), ti = 0.45 * tau, td = 0.55 * tau, n = Math.max(1, Math.ceil(dtm / Math.min(0.02, ti / 4))), h = dtm / n; let qd = 0;
    for (let k = 0; k < n; k++) { const qi = s.W / ti; qd = Math.max(0, s.S - R) / td; s.W -= qi * h; s.S += (qi - qd) * h; const dD = qd * h; if (s.cylAway) s.lostDrip += dD; else s.D += dD; }
    if (s.cylAway && qd > 0.05) once("cylAway" + i, "warn", "Éprouvette " + LET[i] + " retirée pendant l'égouttage : des gouttes sont perdues.", "cylAway");
    const vs = soilVol(s); if (vs + s.W > FUN_CAP) { const ex = vs + s.W - FUN_CAP; s.W -= ex; s.spill += ex; once("over" + i, "bad", "L'entonnoir " + LET[i] + " déborde : " + Math.round(s.spill) + " mL perdus.", "overflow"); }
    if (s.D > 150) { s.spill += s.D - 150; s.D = 150; }
    s.qd = qd;
    if (s.t1 == null && s.Vin > 0 && s.D >= 0.05) { const since = s.tPour == null ? 0 : ST.simT - s.tPour; s.t1 = s.tm.run || s.tm.t > 0 ? s.tm.t : since; s.t1since = since; log("info", "Première goutte dans l'éprouvette " + LET[i] + " : t₁ = " + fmt(s.t1, 2) + " min (" + clk(s.t1) + "), noté dans le tableau.", "t1"); toast("t₁ (" + LET[i] + ") = " + fmt(s.t1, 2) + " min : première goutte", "good"); showTable(); renderTable(); }
    // aspect : sol (couleur selon argile et humidité), eau stagnante, coton, gouttes ou filet, liquide recueilli
    const m = s.ms + s.mc, F = X.F[i], soil = X.soil[i], pond = X.pond[i];
    const dry = X.dry[i]; if (m > 0.05) { const hs = coneH(vs), wf = R > 0 ? Math.min(s.S, R) / R : 0, hd = hs * (1 - wf); soil.visible = true; soil.scale.setScalar(hs); soil.position.y = Y_APEX + hs / 2; setCol(soil.material, soilCol(s.mc / m, wf > 0.002 ? 0.75 + 0.25 * wf : 0)); dry.visible = hd > 0.002; if (dry.visible) { dry.scale.setScalar(hd); dry.position.y = Y_APEX + hd / 2; setCol(dry.material, soilCol(s.mc / m, 0)); } } else { soil.visible = false; dry.visible = false; }
    if (s.W > 0.3) { const hw = coneH(vs + s.W); pond.visible = true; pond.scale.setScalar(hw); pond.position.y = Y_APEX + hw / 2; const turb = !s.cot && m > 0 ? 0.6 : 0; setCol(pond.material, new THREE.Color(0x9cc4e8).lerp(soilCol(m ? s.mc / m : 0, 1), m > 0 ? 0.35 + turb * 0.4 : 0)); } else pond.visible = false;
    const tip = gpos(F, [0, 0, 0]), liqY = CYL_Y0 + cylH(s.D), C = X.C[i], cl = C.userData.liq, tgtY = s.cylAway ? 0.012 : liqY;
    const dps = (qd * ST.acc) / 60 / 0.05; // gouttes par seconde (goutte ≈ 0,05 mL)
    if (dps > 7) { X.drop[i].visible = false; const st = X.strm[i]; st.visible = true; st.scale.y = Math.max(0.001, tip.y - tgtY); st.position.set(tip.x, (tip.y + tgtY) / 2, tip.z); }
    else { X.strm[i].visible = false; const dr = X.drop[i]; if (s.fallT > 0) { s.fallT -= dt; const f = 1 - s.fallT / 0.25; dr.visible = true; dr.scale.setScalar(1); dr.position.set(tip.x, lerp(tip.y - 0.002, tgtY, f * f), tip.z); } else if (dps > 0.004) { s.ph += dt * dps; dr.visible = true; dr.scale.setScalar(0.35 + 0.65 * Math.min(1, s.ph)); dr.position.set(tip.x, tip.y - 0.002, tip.z); if (s.ph >= 1) { s.ph -= 1; s.fallT = 0.25; } } else dr.visible = false; }
    if (s.D > 0.2) { const hh = cylH(s.D); cl.visible = true; cl.scale.y = hh; cl.position.y = Math.abs(C.rotation.z) > 1.5 ? 0.245 - hh / 2 : CYL_Y0 + hh / 2; const tc = !s.cot && m > 0 ? 0.55 : 0; setCol(cl.material, new THREE.Color(0x9fc4ea).lerp(soilCol(m ? s.mc / m : 0, 1), tc)); cl.material.opacity = 0.62 + tc * 0.3; } else cl.visible = false;
  });
  // pissette → éprouvette de mesure (jet), éprouvette de mesure
  const wsh = TOOLS.wash.obj;
  if (ST.pouring) { if (!ST.busy) { ST.e0 = Math.min(160, ST.e0 + 14 * dt); if (ST.addTo != null && ST.e0 >= ST.addTo) { ST.e0 = ST.addTo; stopPour(); } if (ST.pouring) { ST.sqT += dt; const sq = 1 - 0.07 * Math.min(1, ST.sqT * 4); wsh.scale.set(sq, 1, sq); const a = gpos(wsh, [-0.06, 0.18, 0]), n = gpos(wsh, [-0.075, 0.166, 0]).sub(a).normalize(); arcPour(X.arcW, a, new THREE.Vector3(0.66, CYL_Y0 + cylH(ST.e0), -0.02), 0.0014, 0.4, n); } } }
  else if (ST.washT > 0) { ST.washT -= dt; if (ST.washT <= 0 && !ST.busy) go(wsh, [Object.assign(homeOf("wash"), { dur: 0.6, up: 0.06 })]); }
  { const cl = X.E0.userData.liq; if (ST.e0 > 0.2) { const hh = cylH(ST.e0); cl.visible = true; cl.scale.y = hh; cl.position.y = Math.abs(X.E0.rotation.z) > 1.5 ? 0.245 - hh / 2 : CYL_Y0 + hh / 2; } else cl.visible = false; } // renversée : côté bec
  // vidage vers le bac
  if (ST.binPour) { const B = ST.binPour; B.t -= dt; arcPour(X.arcBin, B.from(), new THREE.Vector3(TOOLS.bin.obj.position.x, 0.02, TOOLS.bin.obj.position.z), 0.003, 0.15); if (B.cyl != null) ST.st[B.cyl].D = Math.max(0, ST.st[B.cyl].D - 120 * dt); if (B.e0) ST.e0 = Math.max(0, ST.e0 - 160 * dt); if (B.t <= 0) { ST.binPour = null; X.arcBin.visible = false; } } else X.arcBin.visible = false;
  // versement maintenu depuis un bocal de sol
  if (ST.sFlow) { const F = ST.sFlow, j = TOOLS[F.type].obj, b = X.wb.position;
    if (F.on && F.ready && ST.onPan) { F.k = Math.min(1, F.k + dt * 2.5); const dm = 10 * F.k * dt * (0.85 + Math.random() * 0.3); addWb(F.type, dm);
      setCol(X.arcS.material, new THREE.Color(SOIL[F.type].dry)); arcPour(X.arcS, gpos(j, [0.037, 0.12, 0]), new THREE.Vector3(b.x + 0.006, 0.077 + wbH(soilVolWb()), b.z), 0.0022 + 0.0018 * F.k, 0.15);
      F.gT -= dt; if (F.gT <= 0 && !ST.fall) { F.gT = 0.35; fall(gpos(j, [0.037, 0.12, 0]), new THREE.Vector3(b.x, 0.08 + wbH(soilVolWb()), b.z), new THREE.Color(SOIL[F.type].dry), 6, 0.35); } }
    else { X.arcS.visible = false; F.k = 0; }
    if (!F.on && F.ready && !F.back) { F.idle -= dt; if (F.idle <= 0 && !ST.q.length) { F.back = true; go(j, [{ to: [b.x - 0.115, 0.3, b.z], rot: [0, 0, 0], dur: 0.5, up: 0 }, Object.assign(homeOf(F.type), { dur: 0.8, up: 0.05, at: () => { ST.sFlow = null; } })]); } }
    if (!F.on && !F.ready && !ST.q.length) { F.ready = true; F.idle = 0; }
  } else X.arcS.visible = false;
  // grains qui tombent
  if (ST.fall) { const F = ST.fall; F.t += dt; X.fallP.visible = true; X.fallP.children.forEach((p, i) => { const tt = (F.t - (i * F.dur * 0.5) / F.n) / (F.dur * 0.6); p.visible = i < F.n && tt > 0 && tt < 1; if (p.visible) p.position.set(lerp(F.a.x, F.b.x + ((i % 3) - 1) * 0.008, tt) + Math.sin(i * 7) * 0.003, F.a.y - (F.a.y - F.b.y) * tt * tt, lerp(F.a.z, F.b.z + (((i * 5) % 3) - 1) * 0.008, tt)); }); if (F.t > F.dur * 1.2) { ST.fall = null; X.fallP.visible = false; } }
  // bécher de pesée : couches de sol (ou mélange homogène), balance
  { let y = 0.003; const lay = ST.wbMixed && ST.wbL.length > 1 ? [{ t: "mix", m: wbMass() }] : ST.wbL; X.wbLay.forEach((c, i) => { const l = lay[i]; if (!l || l.m <= 0.01) { c.visible = false; return; } const v = l.t === "mix" ? soilVolWb() : l.m / SOIL[l.t].rho, hh = wbH(v); c.visible = true; c.scale.y = hh; c.position.y = y + hh / 2; y += hh; setCol(c.material, l.t === "mix" ? soilCol(wbFc(), 0) : new THREE.Color(SOIL[l.t].dry)); }); }
  { const txt = fmt(shown()); if (txt !== ST.balTxt) { ST.balTxt = txt; X.lcdB.set(txt.replace(",", "."), "g"); } }
  updGuide();
}
function placeLabels() {
  const box = $("#labels"), g = ST.cur, overlayUp = $("#overlay").hidden === false, showMain = g && ST.guide && !ST.demo && !overlayUp;
  if (!showMain) box.innerHTML = "";
  else {
    if (!box.firstChild) box.innerHTML = '<div class="ring"></div><div class="chip"><span class="k"></span> <span class="v"></span></div>';
    const [ring, chip] = box.children, t = TOOLS[g.on], v = t ? t.anchor.clone() : null; if (t) { t.obj.localToWorld(v); v.project(L.cam); }
    if (!t || v.z > 1) ring.style.display = chip.style.display = "none";
    else { const x = ((v.x + 1) / 2) * window.innerWidth, y = ((1 - v.y) / 2) * window.innerHeight; ring.style.display = chip.style.display = ""; ring.style.left = chip.style.left = x + "px"; ring.style.top = chip.style.top = y + "px"; chip.querySelector(".k").textContent = g.k; chip.querySelector(".v").textContent = g.v ? "· " + g.v : ""; }
  }
  // repère du niveau dans l'éprouvette de mesure (aide à mesurer 100 mL)
  let lv = $("#lvl"); if (!lv) { lv = document.createElement("div"); lv.id = "lvl"; lv.className = "chip lvl"; box.after(lv); }
  if (ST.guide && !overlayUp && ST.e0 > 0.5 && X.E0.position.distanceTo(TOOLS.e0.home) < 0.01) { const w = new THREE.Vector3(0.66, BENCH + CYL_Y0 + cylH(ST.e0), -0.02).project(L.cam); if (w.z < 1) { lv.hidden = false; lv.style.left = ((w.x + 1) / 2) * window.innerWidth + "px"; lv.style.top = ((1 - w.y) / 2) * window.innerHeight + "px"; lv.innerHTML = '<span class="k">eau</span> ' + Math.round(ST.e0) + " mL"; } else lv.hidden = true; } else lv.hidden = true;
}
function compo(s) { const m = s.ms + s.mc; if (m < 0.05) return "aucun sol"; if (s.mc < 0.05) return fmt(s.ms, 1) + " g de sable"; if (s.ms < 0.05) return fmt(s.mc, 1) + " g d'argile"; return fmt(s.ms, 1) + " g sable + " + fmt(s.mc, 1) + " g argile" + (s.layered ? " (en couches)" : ""); }
function openPanel() {
  const rows = [["Bécher de pesée", fmt(wbMass()) + " g de sol (balance : " + fmt(shown()) + " g)"], ["Éprouvette de mesure", Math.round(ST.e0) + " mL d'eau"], ["Temps de l'expérience", tTxt(ST.simT) + " · accéléré ×" + ST.acc]];
  ST.st.forEach((s, i) => { rows.push(["Entonnoir " + LET[i], (s.cot ? "coton + " : "sans coton · ") + compo(s)]); if (s.Vin > 0) rows.push([LET[i] + " · eau versée / recueillie", Math.round(s.Vin) + " mL / " + fmt(s.D, 1) + " mL"], [LET[i] + " · eau dans le sol / en surface", fmt(s.S, 1) + " mL / " + fmt(s.W, 1) + " mL"], [LET[i] + " · capacité de rétention réelle", fmt(stRet(s), 1) + " mL"]); rows.push(["Minuteur " + LET[i], clk(s.tm.t) + (s.tm.run ? " (en marche)" : "")]); });
  rows.push(["Essai nº", String(ST.attempts)]);
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}
/* tableau des mesures dans le labo : les mesures s'écrivent seules (V versé, t₁, t₂, V_g), les calculs (V_r, P) sont saisis par l'élève
   au clavier et vérifiés à 2 chiffres après la virgule, à partir des valeurs affichées dans le tableau */
const r2 = (x) => Math.round(x * 100) / 100;
function rowData(s) {
  const r = lastRead(s), Vin = s.Vin > 0 ? Math.round(s.Vin) : null, Vg = r ? r.V : null, t1 = s.t1 == null ? null : r2(s.t1), t2 = s.t2 == null ? null : r2(s.t2);
  const vr = Vin != null && Vg != null ? r2(Vin - Vg) : null, p = Vg != null && t1 != null && t2 != null && t2 - t1 > 0.004 ? r2(Vg / (t2 - t1)) : null;
  const key = [Vin, Vg, t1, t2].join("|"); if (key !== s.ansKey) { s.ansKey = key; s.ans = {}; }
  return { Vin, Vg, t1, t2, vr, p };
}
const numIn = (txt) => { const v = String(txt).replace(/\s|mL\/min|mL|min/gi, "").replace(",", "."); return /^[-+]?\d*\.?\d+$/.test(v) ? parseFloat(v) : NaN; };
function checkAnswer(i, f, txt) {
  const s = ST.st[i], d = rowData(s), want = d[f], v = numIn(txt), nm = f === "vr" ? "V_r" : "P";
  if (want == null) { toast("Mesure d'abord " + (f === "vr" ? "V_g" : "t₁, t₂ et V_g") + " pour le dispositif " + LET[i] + ".", "bad"); return false; }
  if (isNaN(v)) { toast("Écris un nombre, par exemple 20,00.", "bad"); return false; }
  if (Math.abs(v - want) <= 0.0101) { s.ans[f] = want; log("good", "Calcul juste : " + nm + " (" + LET[i] + ") = " + fmt(want, 2) + (f === "vr" ? " mL" : " mL/min") + ". Bravo !", "calc"); toast("Bravo ! " + nm + " (" + LET[i] + ") = " + fmt(want, 2), "good"); renderTable(); return true; }
  s.miss[f]++; log("warn", "Calcul refusé : " + nm + " (" + LET[i] + ") ≠ " + String(txt).trim() + ". Recalcule.", "calc");
  toast("Résultat faux, refusé : recalcule " + (f === "vr" ? "V_r = V versé − V_g" : "P = V_g / (t₂ − t₁)") + " (2 chiffres après la virgule).", "bad"); return false;
}
function renderTable() {
  const box = $("#tbl"); if (!box || !ST.st) return;
  const a = document.activeElement, keep = a && a.tagName === "INPUT" && box.contains(a) ? { i: a.dataset.i, f: a.dataset.f, v: a.value } : null;
  const cell = (s, d, f, unit) => {
    if (s.ans[f] != null) return `<td class="ok">${fmt(s.ans[f], 2)} ${unit}<small>✓ Bravo !</small></td>`;
    if (d[f] == null) return `<td class="na" title="Mesures incomplètes">—</td>`;
    return `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-i="${s.i}" data-f="${f}" placeholder="clique, écris…" aria-label="${f === "vr" ? "Volume de rétention" : "Perméabilité"} ${LET[s.i]}"><button type="button" data-i="${s.i}" data-f="${f}" title="Valider">✓</button></td>`;
  };
  const v = (x, u) => (x == null ? '<td class="na">—</td>' : `<td class="au">${x}${u ? " " + u : ""}</td>`);
  const rows = ST.st.map((s) => { const d = rowData(s);
    return `<tr><td><b>${LET[s.i]}</b></td><td class="so">${compo(s)}${s.cot || s.ms + s.mc === 0 ? "" : " · sans coton"}</td>${v(d.Vin, "mL")}${d.t1 == null ? v(null) : `<td class="au">${fmt(d.t1, 2)}<small>${clk(d.t1)}</small></td>`}${d.t2 == null ? v(null) : `<td class="au">${fmt(d.t2, 2)}<small>${clk(d.t2)}</small></td>`}${v(d.Vg, "mL")}${cell(s, d, "vr", "mL")}${cell(s, d, "p", "mL/min")}</tr>`; }).join("");
  box.innerHTML = `<table class="mt st"><tr><th></th><th>Sol</th><th>V versé</th><th>t₁ 1ʳᵉ goutte<br>(min)</th><th>t₂ dernière<br>goutte (min)</th><th>V_g recueilli</th><th class="c">V_r = V − V_g<br>(mL)</th><th class="c">P = V_g / (t₂ − t₁)<br>(mL/min)</th></tr>${rows}</table>`;
  box.querySelectorAll("input").forEach((inp) => { inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") submit(inp); }); });
  box.querySelectorAll("td.in button").forEach((b) => (b.onclick = () => submit(b.previousElementSibling)));
  if (keep) { const inp = box.querySelector(`input[data-i="${keep.i}"][data-f="${keep.f}"]`); if (inp) { inp.value = keep.v; inp.focus(); } }
}
function submit(inp) { const i = +inp.dataset.i, f = inp.dataset.f; if (!inp.value.trim()) return; if (!checkAnswer(i, f, inp.value)) { inp.value = ""; const td = inp.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; inp.focus(); } }
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }
// tableau statique du bilan (mesures, calculs de l'élève et valeurs réelles)
function tableHTML() {
  const rows = ST.st.filter((s) => s.Vin > 0).map((s) => { const d = rowData(s), f = simulate(s.ms, s.mc, s.Vin, s.cot), c = (x, u) => (x == null ? "—" : fmt(x, 2) + " " + u);
    return `<tr><td><b>${LET[s.i]}</b></td><td>${compo(s)}</td><td>${d.t1 == null ? "—" : fmt(d.t1, 2)} / ${d.t2 == null ? "—" : fmt(d.t2, 2)} min</td><td>${d.Vg == null ? "—" : d.Vg + " mL"}</td><td>${s.ans.vr != null ? c(s.ans.vr, "mL") + " ✓" : "à calculer"}</td><td>${s.ans.p != null ? c(s.ans.p, "mL/min") + " ✓" : "à calculer"}</td><td>fin de l'égouttage vers ${fmt(f.t95, 2)} min · ${fmt(f.Df, 0)} mL recueillis · ${fmt(f.R, 0)} mL retenus</td></tr>`; }).join("");
  return `<table class="mt"><tr><th></th><th>Sol</th><th>t₁ / t₂</th><th>V_g</th><th>V_r</th><th>P</th><th>Valeurs réelles</th></tr>${rows || '<tr><td colspan="7">Aucune mesure.</td></tr>'}</table>`;
}
function evaluate() { /*fini*/ ST.fini = true; setTimeout(() => toast("Expérience finie : clique sur un objet pour voir son résultat avec sa légende.", "good"), 1200);
  const done = ST.st.filter((s) => s.reads.length); if (!done.length) { toast("Lis d'abord au moins un volume recueilli.", "bad"); return; }
  const pts = [], calc = [];
  done.forEach((s) => { const r = lastRead(s), f = simulate(s.ms, s.mc, s.Vin, s.cot), m = s.ms + s.mc, L_ = LET[s.i];
    if (m > 0 && Math.abs(m - 100) > 1) pts.push(L_ + " : " + fmt(m, 1) + " g de sol au lieu de 100 g — la comparaison entre sols n'est plus à masse égale.");
    if (Math.abs(s.Vin - 100) > 1) pts.push(L_ + " : " + Math.round(s.Vin) + " mL d'eau versés au lieu de 100 mL.");
    if (!s.cot && m > 0) pts.push(L_ + " : pas de coton — filtrat trouble, une partie du sol est partie avec l'eau.");
    if (s.layered) pts.push(L_ + " : sable et argile versés en couches non mélangées : la couche d'argile freine tout l'écoulement.");
    if (r.D < 0.95 * f.Df - 0.5) pts.push(L_ + " : lecture faite pendant l'écoulement (" + r.V + " mL lus, " + fmt(f.Df, 0) + " mL à la fin) : la rétention calculée est trop grande.");
    if (s.t1 != null && s.t1since != null && Math.abs(s.t1 - s.t1since) > 0.25) pts.push(L_ + " : le minuteur n'a pas été démarré au moment du versement (écart " + tTxt(Math.abs(s.t1 - s.t1since)) + ") : t₁ et t₂ sont décalés.");
    if (s.t2 == null) pts.push(L_ + " : t₂ non noté (arrêter le minuteur à la dernière goutte) — impossible de calculer la perméabilité.");
    else if (s.t2 < 0.8 * f.t95) pts.push(L_ + " : t₂ = " + fmt(s.t2, 2) + " min noté trop tôt, l'eau coulait encore (dernière goutte vers " + fmt(f.t95, 2) + " min) : la durée t₂ − t₁ est trop courte.");
    else if (s.t2 > 1.5 * f.t95 + 2) pts.push(L_ + " : t₂ = " + fmt(s.t2, 2) + " min noté bien après la dernière goutte (vers " + fmt(f.t95, 2) + " min) : la durée est trop longue, la perméabilité sous-estimée.");
    if (s.ans.vr == null || s.ans.p == null) calc.push(L_ + " : " + [s.ans.vr == null ? "V_r" : "", s.ans.p == null ? "P" : ""].filter(Boolean).join(" et ") + " à calculer dans le tableau.");
    if (s.miss.vr + s.miss.p) calc.push(L_ + " : " + (s.miss.vr + s.miss.p) + " calcul(s) refusé(s) avant la bonne réponse.");
    if (s.spill > 1) pts.push(L_ + " : débordement, " + Math.round(s.spill) + " mL perdus.");
    if (s.lostDrip > 0.5) pts.push(L_ + " : éprouvette retirée pendant l'égouttage, " + fmt(s.lostDrip, 1) + " mL perdus.");
    if (ST.flags.noTare) pts.push("Pesée sans tare : les masses lues incluaient le bécher de pesée."); });
  const sand = done.find((s) => s.ms > 90 && s.mc < 1), clay = done.find((s) => s.mc > 90 && s.ms < 1), ok = !pts.length;
  const o = $("#overlay"); o.hidden = false;
  o.innerHTML = `<div class="card" style="max-width:900px"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · rétention et perméabilité</p><h1>${ok ? "Mesures comparables et justes" : "Mesures à revoir"}</h1>
  ${tableHTML()}
  ${calc.length ? "<p><b>Calculs :</b></p><ul>" + calc.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p><b>Calculs :</b> tous justes. Bravo !</p>"}
  ${sand && clay ? (() => { const a = simulate(sand.ms, sand.mc, sand.Vin, sand.cot), b = simulate(clay.ms, clay.mc, clay.Vin, clay.cot), Pa = a.Df / Math.max(0.1, a.t95), Pb = b.Df / Math.max(0.1, b.t95); return `<p><b>Comparaison :</b> jusqu'à la fin de l'égouttage, le sable laisse passer l'eau ≈ ${fmt(Pa / Math.max(0.01, Pb), 0)} fois plus vite que l'argile (${fmt(a.Df, 0)} mL en ${tTxt(a.t95)} contre ${fmt(b.Df, 0)} mL en ${tTxt(b.t95)}), mais l'argile retient ≈ ${fmt(b.R / Math.max(1, a.R), 1)} fois plus d'eau (${fmt(b.R, 0)} contre ${fmt(a.R, 0)} mL).</p>`; })() : ""}
  ${WHY.compare}
  ${pts.length ? "<p><b>Ce qui a influencé les résultats :</b></p><ul>" + [...new Set(pts)].map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation relevée : même masse de sol, même volume d'eau, lectures en fin d'égouttage.</p>"}
  <div class="row"><button class="btn" id="look" type="button">Continuer (tester un mélange)</button><button class="btn ghost" id="again" type="button">Tout remettre en ordre</button></div></div>`;
  $("#look").onclick = () => { o.hidden = true; }; $("#again").onclick = () => { o.hidden = true; resetState(); setGuide(ST.guide); };
}
/* ------------------------------------------------------------ démonstration automatique */
async function weighTo(type, target) {
  if (!ST.tared || Math.abs(shown() - wbMass()) > 0.005) { doTare(); await demoWait(0.8); }
  if (ST.demo && target - wbMass() > 12) { startSoilPour(type); while (ST.demo && wbMass() < target - 6) { await demoTick(); const F = ST.sFlow; if (!ST.demo) break; if (F ? !F.on && !F.back : !ST.busy) startSoilPour(type); } stopSoilPour(); while (ST.demo && ST.sFlow) await demoTick(); }
  while (ST.demo && wbMass() < target - 0.5) { const left = target - wbMass(); scoop(type, left > 24 ? 20 : left > 6 ? 5 : 1, left > 24 ? "Grande cuillère" : left > 6 ? "Petite cuillère" : "Pincée"); await demoWait(0.2); }
  while (ST.demo && wbMass() > target + 0.5) { doPinchOut(); await demoWait(0.2); }
}
async function fillTo(v) { if (ST.e0 > v + 0.5) { emptyE0(); await demoWait(0.3); } while (ST.demo && ST.e0 < v - 0.5) { addWater(Math.max(1, Math.min(10, Math.floor(v - ST.e0)))); while (ST.demo && ST.pouring) await demoTick(); await demoWait(0.2); } }
async function waitSim(i, minutes) { const s = ST.st[i], a0 = ST.acc; /* fin réelle de l'égouttage : le minuteur s'arrête peu après la dernière goutte (l'étape suivante attend encore ≈ 1,1 min simulée avant le geste) */ if (s.Vin > 0) minutes = Math.max(0.5, simulate(s.ms, s.mc, s.Vin, s.cot).t95 + 0.3 - 1.1); ST.acc = 120; $("#btnSpeed").textContent = "⏩ ×120"; while (ST.demo && (s.tPour == null || ST.simT - s.tPour < minutes)) await demoTick(); ST.acc = a0; $("#btnSpeed").textContent = "⏩ ×" + a0; }
const DEMO = [
  { k: "Coton", t: "On place un tampon de coton au fond des entonnoirs A et B : il retient le sol et laisse passer l'eau.", why: "cot", cam: "st0", run: async () => { doCotton(0); await demoWait(0.2); doCotton(1); }, wait: 1 },
  { k: "Balance", t: "Bécher de pesée vide sur le plateau : on tare, l'afficheur revient à 0,00 g.", why: "tare", cam: "bal", run: doTare, wait: 1.5 },
  { k: "Sable", t: "On pèse 100 g de sable sec : on verse directement du bocal en maintenant le bouton jusqu'à ≈ 94 g, puis on ajuste à la cuillère et à la pincée en lisant la balance.", why: "weigh", cam: "bal", run: () => weighTo("sable", 100), wait: 1 },
  { k: "Entonnoir A", t: "On verse les 100 g de sable sur le coton de l'entonnoir A, sans tasser.", why: "soilPour", cam: "st0", run: () => doPourSoil(0), wait: 1 },
  { k: "Argile", t: "On tare à nouveau puis on pèse 100 g d'argile sèche : même masse pour comparer.", why: "weigh", cam: "bal", run: () => weighTo("argile", 100), wait: 1 },
  { k: "Entonnoir B", t: "On verse les 100 g d'argile dans l'entonnoir B.", why: "soilPour", cam: "st1", run: () => doPourSoil(1), wait: 1 },
  { k: "Eau", t: "On mesure 100 mL d'eau à l'éprouvette graduée (lecture au bas du ménisque).", why: "water", cam: "e0", run: () => fillTo(100), wait: 1 },
  { k: "Sol A", t: "On verse les 100 mL sur le sable : le minuteur A démarre au contact de l'eau (t = 0).", why: "timer", cam: "st0", run: () => doPourWater(0), wait: 1 },
  { k: "Sable", t: "Dans le sable, l'eau traverse vite : la première goutte arrive presque aussitôt (t₁ s'inscrit seul dans le tableau), puis un filet et des gouttes de plus en plus espacées. Temps accéléré ×120.", why: "t1", cam: "cyl0", run: () => waitSim(0, 7.9), wait: 0.5 },
  { k: "Dernière goutte A", t: "Les gouttes sont très espacées puis cessent : on arrête le minuteur A. Sa valeur t₂ s'inscrit dans le tableau.", why: "t2", cam: "cyl0", run: () => doTimer(0, "stop"), wait: 1.5 },
  { k: "Lecture A", t: "On lit le volume recueilli au bas du ménisque : V_g ≈ 80 mL, noté dans le tableau.", why: "read", cam: "cyl0", run: () => doRead(0), wait: 1.5 },
  { k: "Calculs A", t: "L'élève calcule et écrit au clavier : V_r = 100 − 80 = 20,00 mL ; P = V_g / (t₂ − t₁). Juste → écrit en vert « Bravo ».", why: "calc", cam: "cyl0", run: () => demoCalc(0), wait: 1.5 },
  { k: "Eau", t: "On mesure à nouveau 100 mL d'eau pour l'argile.", why: "water", cam: "e0", run: () => fillTo(100), wait: 1 },
  { k: "Sol B", t: "On verse les 100 mL sur l'argile (minuteur B à t = 0) : l'eau stagne en surface et s'infiltre lentement.", why: "clay", cam: "st1", run: () => doPourWater(1), wait: 1 },
  { k: "Argile", t: "Dans l'argile, l'eau stagne et le sol se gorge d'abord : la première goutte (t₁) n'arrive qu'après plusieurs minutes, puis les gouttes restent rares.", why: "clay", cam: "cyl1", run: () => waitSim(1, 36), wait: 0.5 },
  { k: "Dernière goutte B", t: "Plus aucune goutte : on arrête le minuteur B (t₂).", why: "t2", cam: "cyl1", run: () => doTimer(1, "stop"), wait: 1.5 },
  { k: "Lecture B", t: "V_g ≈ 10 mL seulement : l'argile a retenu presque toute l'eau.", why: "read", cam: "cyl1", run: () => doRead(1), wait: 1.5 },
  { k: "Calculs B", t: "V_r = 100 − 10 = 90,00 mL ; P = V_g / (t₂ − t₁), bien plus petite que pour le sable.", why: "calc", cam: "cyl1", run: () => demoCalc(1), wait: 1.5 },
  { k: "Bilan", t: "Le sable est perméable mais retient peu d'eau ; l'argile retient beaucoup mais laisse mal passer l'eau. À toi : teste un mélange dans l'entonnoir C.", why: "compare", cam: "stations", run: evaluate, wait: 0.5 },
];
async function demoCalc(i) {
  $("#exao").hidden = false; ST.tblShown = true;
  for (const f of ["vr", "p"]) { renderTable(); const d = rowData(ST.st[i]), q = () => $(`#tbl input[data-i="${i}"][data-f="${f}"]`); if (!q() || d[f] == null) continue; q().focus(); for (const ch of fmt(d[f], 2)) { const el = q(); if (!el || !ST.demo) return; el.value += ch; await demoWait(0.12); } await demoWait(0.5); if (q()) submit(q()); await demoWait(1); }
}
const demoTick = () => new Promise((r) => setTimeout(r, 100)).then(async () => { while (ST.demo && ST.demoPaused) await new Promise((r) => setTimeout(r, 100)); if (!ST.demo) throw DEMO_STOP; });
async function demoWait(s) { const t0 = performance.now(); while (ST.demo && ((performance.now() - t0) * demoMul() < s * 1000 || ST.busy || ST.q.length)) { await demoTick(); if (ST.demoSkip) { ST.demoSkip = false; break; } } if (!ST.demo) throw DEMO_STOP; }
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
    await s.run(); if (!ST.demo) break; while (ST.demo && (ST.q.length || ST.busy)) await demoTick(); await demoWait(s.wait);
  } } catch (e) { if (e !== DEMO_STOP) console.error(e); } // démo arrêtée : l'étape en cours s'interrompt
  if (ST.demo) { ST.demo = false; setGuide(ST.guide); }
}
function stopDemo() { ST.demo = false; ST.demoPaused = false; stopPour(); stopSoilPour(); setGuide(ST.guide); ST.demoFF = false; toast("Démo arrêtée : continue toi-même, la paillasse est dans l'état où la démo l'a laissée.", ""); }
$("#btnDemo").onclick = () => { if (ST.demo) stopDemo(); else runDemo(); };
$("#startDemo").onclick = runDemo;
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; if (ST.demoPaused) { ST.pausedAcc = ST.acc; ST.acc = 0; if (ST.pouring) stopPour(); stopSoilPour(); } else if (ST.pausedAcc) ST.acc = ST.pausedAcc; $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; if (ST.pausedAcc) ST.acc = ST.pausedAcc; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dQuit").onclick = stopDemo;
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); log("info", "Entrée au labo. Objectif : comparer la rétention et la perméabilité d'un sol sableux et d'un sol argileux (puis de mélanges).", "weigh"); };
$("#reset").onclick = () => { resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); }; $("#btnTable").onclick = openTable;
$("#btnSpeed").onclick = () => { const v = [10, 30, 120], i = (v.indexOf(ST.acc) + 1) % v.length; ST.acc = v[i]; $("#btnSpeed").textContent = "⏩ ×" + ST.acc; toast("Temps de l'expérience accéléré ×" + ST.acc + " (les minuteurs affichent le temps réel de l'expérience).", ""); };
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); resetState(); stepButtons(); cadrages(); demoButtons();
/*legendes-retention*/ // légendes : on nomme chaque poste ; le résultat (volume recueilli, eau retenue) n'apparaît qu'une fois l'expérience finie
STX.forEach((x, i) => {
  const solTxt = () => { const s = ST.st[i]; return s.ms + s.mc > 0 ? fmt(s.ms, 1) + " g de sable + " + fmt(s.mc, 1) + " g d'argile" : "vide"; };
  LEGS["st" + i] = [
    { at: () => [x, FUN_Y + 0.09, STZ], t: "Entonnoir " + LET[i], m: () => solTxt() + (ST.st[i].cot ? " sur coton" : ""), c: "#8a6a48" },
    { at: () => [x, 0.12, STZ], t: "Éprouvette " + LET[i], m: "recueille l'eau qui traverse le sol", c: "#2a70a8" },
  ];
  LEGS["cyl" + i] = [
    { at: () => [x, CYL_Y0 + cylH(Math.max(ST.st[i].D, 1)), STZ], t: "Éprouvette " + LET[i] + " : eau de gravité", m: () => "sol : " + solTxt(), c: "#2a70a8" },
    { fin: true, at: () => [x, 0.03, STZ], t: "Résultat " + LET[i], m: () => { const s = ST.st[i]; return s.Vin > 0 ? "versé " + Math.round(s.Vin) + " mL, recueilli " + Math.round(s.D) + " mL : " + Math.round(s.Vin - s.D) + " mL retenus par le sol" : "pas d'eau versée"; }, c: "#1f7a4d" },
  ];
  RESVIEW["fun" + i] = RESVIEW["cyl" + i] = RESVIEW["tim" + i] = "cyl" + i;
});
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, onClick, ST, evaluate, startSoilPour, stopSoilPour, demoCalc, rowData, renderTable, TOOLS, X, suggest, L, look, menuFor, startPour, stopPour, simulate, doRead, doPourWater, doPourSoil, scoop, doCotton, doTare, doTimer, doMix, addWater, emptyStation, emptyCyl, wbMass, shown };
/* pas de mains gantées (demande de l'enseignant, nov. 2026) */
