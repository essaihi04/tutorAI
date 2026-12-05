/* ============================================================ SVT · TC · Facteurs édaphiques : les trois formes d'eau du sol
   Protocole (manuel TC SVT BIOF, doc « Les différentes formes de l'eau dans le sol ») : deux pots percés garnis d'une toile,
   300 g de sol séché à l'étuve (105 °C) chacun, sable (A) et argile (B), un plant de haricot repiqué dans chaque pot.
   m₀ : pot + plant + sol sec. On arrose (200 mL) : l'eau de gravité traverse le sol et tombe dans l'éprouvette (V_g).
   Fin de l'égouttage = capacité au champ : il reste l'eau capillaire et l'eau hygroscopique → m₁ ; m₁ − m₀ = eau retenue.
   La plante puise l'eau capillaire jusqu'au flétrissement : il ne reste que l'eau hygroscopique → m₂ ; m₂ − m₀ ; m₁ − m₂.
   Teneurs massiques typiques (g d'eau / g de sol sec ; FAO Irrigation & Drainage 56, Saxton & Rawls 2006) :
   sable : capacité au champ ≈ 0,12 · point de flétrissement ≈ 0,03 · saturation ≈ 0,26 ;
   argile : capacité au champ ≈ 0,40 · point de flétrissement ≈ 0,24 · saturation ≈ 0,50.
   Comme le document du manuel, l'eau qui reste au point de flétrissement est assimilée à l'eau hygroscopique.
   Argile séchée à l'air (non étuvée) : elle garde ≈ 6 % d'eau, une partie de son eau hygroscopique.
   Modèle d'égouttage : l'eau posée en surface s'infiltre (constante τi), le sol se remplit jusqu'à saturation, l'excès au-dessus
   de la capacité au champ s'égoutte (constante τd). Évapotranspiration : ≈ 12 g/jour par le plant tant qu'il reste de l'eau
   capillaire, ≈ 1,5 g/jour par la surface du sol. */
const SOIL = {
  sable: { fc: 0.12, wp: 0.03, sat: 0.26, tau: 2.5, rho: 1.55, dry: 0xd6bd88, wet: 0x8a6c43 },
  argile: { fc: 0.4, wp: 0.24, sat: 0.5, tau: 9, rho: 1.25, dry: 0x9b5d3c, wet: 0x55291a },
};
const AIRDRY_W = 0.06; // g d'eau par g d'argile sèche, dans l'argile séchée à l'air
const M_SOL = 300, V_EAU = 200, ET_MAX = 12, EV_MAX = 1.5; // g de sol, mL d'eau, g/jour
const POT_M = [78.4, 79.1], PLANT_M = [6.6, 6.3]; // pots percés + toile ; plants de haricot avec leur motte
const STX = [0.02, 0.3], STZ = -0.2, LET = ["A", "B"], WANT = ["sable", "argile"];
const FUN_Y = 0.23, POT_Y = 0.352, BAL_P = [-0.4, 0.074, -0.18];
const POT_IN = 0.006, POT_H = 0.084, PR0 = 0.0385, PR1 = 0.0495; // intérieur du pot : fond, hauteur, rayons bas et haut
const rAt = (h) => PR0 + ((PR1 - PR0) * h) / POT_H - 0.0004;
const potV = (h) => ((Math.PI * h) / 3) * (PR0 * PR0 + PR0 * (PR0 + ((PR1 - PR0) * h) / POT_H) + (PR0 + ((PR1 - PR0) * h) / POT_H) ** 2) * 1e6; // cm³
const POT_CAP = potV(POT_H);
function potH(V) { if (V <= 0) return 0; let a = 0, b = POT_H * 1.4; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (potV(m) < V) a = m; else b = m; } return (a + b) / 2; }
const CYL_R = 0.0185, CYL_Y0 = 0.01, CYL_CAP = 250; // éprouvettes graduées 250 mL
const cylH = (V) => (V * 1e-6) / (Math.PI * CYL_R * CYL_R);
const clk = (min) => { const s = Math.max(0, Math.round(min * 60)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
const tTxt = (min) => { const s = Math.round(min * 60); return Math.floor(s / 60) + " min " + String(s % 60).padStart(2, "0") + " s"; };
const soilCol = (fc, wet) => { const d = new THREE.Color(SOIL.sable.dry).lerp(new THREE.Color(SOIL.argile.dry), fc), w = new THREE.Color(SOIL.sable.wet).lerp(new THREE.Color(SOIL.argile.wet), fc); return d.lerp(w, clamp(wet, 0, 1)); };
const setCol = (mat, c) => { mat.color.copy(c).convertSRGBToLinear(); };
const g1 = (x) => fmt(x, 1);
const r1 = (x) => Math.round(x * 10) / 10;
const JAR = { sable: { t: "sable", n: "sable séché à l'étuve" }, argile: { t: "argile", n: "argile séchée à l'étuve" }, argair: { t: "argile", n: "argile séchée à l'air" } };

function soilMat(hex) { if (!T3.soil) T3.soil = canvasTex(256, 256, (x, w, h) => { x.fillStyle = "#e6e6e6"; x.fillRect(0, 0, w, h); for (let i = 0; i < 3200; i++) { const v = (170 + Math.random() * 85) | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 1.5, 0, 7); x.fill(); } }, [3, 3]); return std(hex, 0.95, 0, { map: T3.soil }); }
// éprouvette graduée 250 mL (Ø 41 mm, pied hexagonal, bec) : traits tous les 2 mL, chiffres tous les 50 mL
function gradCyl(parent, x, z, liqColor) {
  const c = new THREE.Group(); c.position.set(x, 0, z); parent.add(c); const ro = CYL_R + 0.0019;
  cyl(0.036, 0.038, 0.009, M.glass, c, 0, 0.0045, 0, 6).castShadow = false;
  const tb = lathe([[0, 0.009], [ro, 0.009], [ro, 0.252], [ro + 0.0016, 0.258], [ro + 0.0006, 0.26], [CYL_R, 0.256], [CYL_R, CYL_Y0], [0, CYL_Y0]], M.glass, c, 0, 0, 0, 40); tb.castShadow = false; tb.renderOrder = 3;
  const spout = mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.008, 12, 1, true, -1, 2), M.glass, c, -(ro + 0.001), 0.257, 0); spout.rotation.z = 0.6; spout.castShadow = false;
  const H = cylH(CYL_CAP) + 0.012, px = 1024 / H;
  const gr = mesh(new THREE.CylinderGeometry(ro + 0.0002, ro + 0.0002, H, 32, 1, true, -0.75, 128 / px / ro), new THREE.MeshStandardMaterial({ map: canvasTex(128, 1024, (k, w, h) => {
    k.clearRect(0, 0, w, h); k.fillStyle = "#121a24"; k.strokeStyle = "rgba(255,255,255,.9)"; k.lineWidth = 4; k.lineJoin = "round"; k.font = "bold 24px Arial"; k.textAlign = "left";
    for (let v = 2; v <= CYL_CAP; v += 2) { const y = h - cylH(v) * px, L = v % 50 === 0 ? 46 : v % 10 === 0 ? 30 : 16; k.strokeRect(14, y - 1, L, 2); k.fillRect(14, y - 1, L, 2); if (v % 50 === 0) { k.strokeText(String(v), 66, y + 8); k.fillText(String(v), 66, y + 8); } }
  }), transparent: true, depthWrite: false, roughness: 0.5 }), c, 0, CYL_Y0 + H / 2, 0); gr.castShadow = false; gr.renderOrder = 4;
  print(0.05, 0.016, c, ro + 0.0006, 0.2, 0, [{ t: "250 mL", b: true, s: 0.5, c: "#121a24" }, { t: "± 2 mL · 20 °C", s: 0.32, c: "#121a24" }]).rotation.y = Math.PI / 2;
  const liq = cyl(CYL_R - 0.0002, CYL_R - 0.0002, 1, liquidMat(liqColor, 0.62), c, 0, 0, 0, 32); liq.castShadow = false; liq.renderOrder = 2; liq.visible = false;
  c.userData.liq = liq; return c;
}
// feuille de haricot (limbe ovale pointu), à plat dans le plan horizontal, orientée vers +x
function leafGeo() { if (T3.leafG) return T3.leafG; const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.22, 0.42, 0.82, 0.38, 1, 0); s.bezierCurveTo(0.82, -0.38, 0.22, -0.42, 0, 0); const g = new THREE.ShapeGeometry(s, 10); g.rotateX(-Math.PI / 2); return (T3.leafG = g); }
function buildPlant(g, k, x, z) {
  const pl = new THREE.Group(); pl.position.set(x, 0.012, z); g.add(pl);
  const stemM = std(0x6f9a3c, 0.6), leafM = std(0x4f9a3a, 0.62, 0, { side: THREE.DoubleSide });
  cyl(0.0105, 0.0085, 0.02, soilMat(0x4a3424), pl, 0, 0.01, 0, 20).castShadow = false;
  rod([0, 0.018, 0], [0, 0.07, 0], 0.0021, stemM, pl);
  const up = new THREE.Group(); up.position.set(0, 0.07, 0); pl.add(up); rod([0, 0, 0], [0, 0.05, 0], 0.0018, stemM, up);
  const lv = [], leaf = (y, ang, size, tilt) => { const pv = new THREE.Group(); pv.position.set(0, y, 0); pv.rotation.y = ang; up.add(pv); const d = new THREE.Group(); pv.add(d); rod([0, 0, 0], [0.016, 0.006, 0], 0.0011, stemM, d); const b = mesh(leafGeo(), leafM, d, 0.016, 0.006, 0); b.scale.setScalar(size); b.rotation.z = tilt; lv.push({ d, size }); };
  leaf(0, 0, 0.036, 0.2); leaf(0, Math.PI, 0.036, 0.2); leaf(0.05, 0.6, 0.022, 0.3); leaf(0.05, 2.7, 0.022, 0.3); leaf(0.05, 4.8, 0.022, 0.3);
  return { grp: pl, up, lv, leafM, k };
}
function buildBench(g) {
  M.rubber = std(0x15171a, 0.9); M.keyGrey = std(0x4b525b, 0.5); M.lcdBezel = std(0x111317, 0.35); M.brushed = std(0xcfd4d9, 0.32, 0.95);
  M.potPP = std(0x2e6b45, 0.5); const boss = std(0x4a5058, 0.4, 0.5);
  // --- balance de précision (0,1 g, portée 3 100 g)
  const bal = new THREE.Group(); bal.position.set(-0.4, 0, -0.15); g.add(bal); X.bal = bal;
  rbox(0.22, 0.05, 0.24, 0.007, std(0xe6e9ed, 0.42), bal, 0, 0.028, 0); feet(bal, 0.19, 0.21);
  rbox(0.22, 0.032, 0.065, 0.005, std(0x2f353c, 0.5), bal, 0, 0.066, 0.0875);
  cyl(0.07, 0.07, 0.003, std(0x2b3036, 0.6), bal, 0, 0.0545, -0.03, 48);
  const pan = cyl(0.066, 0.066, 0.004, M.brushed, bal, 0, 0.07, -0.03, 64); mesh(new THREE.TorusGeometry(0.066, 0.0018, 10, 64), M.brushed, pan, 0, 0.002, 0).rotation.x = Math.PI / 2;
  cyl(0.016, 0.02, 0.014, M.alu, bal, 0, 0.061, -0.03, 24);
  rbox(0.13, 0.026, 0.004, 0.0015, M.lcdBezel, bal, -0.03, 0.066, 0.1205);
  X.lcdB = lcd(0.12, 0.02, bal, -0.03, 0.066, 0.1228, "#1a2a1a", "#c7d6a8");
  const tare = key(bal, 0.03, 0.013, 0.078, 0.071, 0.121, "TARE", std(0x2b59aa, 0.45)); tool("tare", tare, [0, 0.006, 0.004]);
  print(0.12, 0.007, bal, -0.03, 0.0465, 0.1205, [{ t: "max 3100 g · d = 0,1 g", s: 0.8, c: "#4a5058" }]);
  // --- bocaux de sol à bouchon vissé : sable et argile séchés à l'étuve, argile seulement séchée à l'air
  const jar = (name, x, z, title, lines, band, col) => {
    const j = new THREE.Group(); j.position.set(x, 0, z); g.add(j);
    lathe([[0, 0], [0.042, 0], [0.045, 0.004], [0.045, 0.1], [0.04, 0.106], [0.037, 0.108], [0.037, 0.12], [0, 0.12]], M.glass, j, 0, 0, 0, 48).castShadow = false;
    cyl(0.0425, 0.0425, 0.082, soilMat(col), j, 0, 0.045, 0, 40).castShadow = false;
    mesh(new THREE.CylinderGeometry(0.0452, 0.0452, 0.05, 48, 1, true, -1.25, 2.5), std(0xffffff, 0.6, 0, { map: labelTex(title, lines, band) }), j, 0, 0.05, 0).castShadow = false;
    j.userData.cap = knurlCap(j, 0.04, 0.022, std(band === "#6b7280" ? 0x5b6270 : name === "sable" ? 0xb5832a : 0x7a3b22, 0.45), 0, 0.131, 0, 30);
    tool(name, j, [0, 0.15, 0]); return j;
  };
  jar("sable", -0.68, -0.3, "Sable", ["séché à l'étuve 105 °C", "grains 0,05 – 2 mm"], "#b5832a", SOIL.sable.dry);
  jar("argile", -0.68, -0.16, "Argile", ["séchée à l'étuve 105 °C", "particules < 2 µm"], "#7a3b22", SOIL.argile.dry);
  jar("argair", -0.68, -0.02, "Argile", ["séchée à l'air libre", "(non étuvée)"], "#6b7280", 0x8f583a);
  // --- cuillère-spatule inox
  const sp = new THREE.Group(); sp.position.set(-0.55, 0.006, 0.12); g.add(sp);
  const bowl = mesh(new THREE.SphereGeometry(0.013, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.steel, sp, 0, 0.006, 0); bowl.scale.set(1.25, 0.55, 1); bowl.material.side = THREE.DoubleSide;
  rod([0.015, 0.006, 0], [0.18, 0.012, 0], 0.0028, M.steel, sp); rod([0.18, 0.012, 0], [0.205, 0.012, 0], 0.0045, std(0x1b1d21, 0.6), sp);
  X.spLoad = sph(0.011, soilMat(0xd6bd88), sp, 0, 0.006, 0); X.spLoad.scale.set(1.2, 0.45, 0.9); X.spLoad.visible = false;
  tool("spoon", sp, [0.08, 0.03, 0]);
  // --- plateau de semis : deux plants de haricot dans leur motte
  const tr = new THREE.Group(); tr.position.set(-0.24, 0, 0.1); g.add(tr);
  rbox(0.14, 0.028, 0.07, 0.004, std(0x1d2024, 0.7), tr, 0, 0.014, 0);
  [-0.05, -0.017, 0.017, 0.05].forEach((dx) => cyl(0.013, 0.013, 0.002, soilMat(0x4a3424), tr, dx, 0.0285, 0, 20).castShadow = false);
  print(0.1, 0.012, tr, 0, 0.015, 0.0352, [{ t: "plants de haricot · 12 jours", b: true, s: 0.55, c: "#e8ece6" }]);
  X.plant = [buildPlant(g, 0, -0.257, 0.1), buildPlant(g, 1, -0.223, 0.1)];
  X.plant.forEach((p, k) => tool("seed" + k, p.grp, [0, 0.14, 0]));
  // --- deux postes : potence, anneau, entonnoir, pot percé (toile au fond), éprouvette 250 mL, minuteur
  X.pot = []; X.soil = []; X.pond = []; X.C = []; X.drop = []; X.strm = []; X.tlcd = []; X.fun = [];
  for (let i = 0; i < 2; i++) {
    const x = STX[i];
    rbox(0.12, 0.012, 0.13, 0.004, M.standPaint, g, x, 0.006, STZ - 0.15); cyl(0.0065, 0.0065, 0.62, M.steel, g, x, 0.31, STZ - 0.17, 20);
    print(0.03, 0.03, g, x, 0.0125, STZ - 0.1, [{ t: LET[i], b: true, s: 1, c: "#ffffff" }]).rotation.x = -Math.PI / 2;
    rbox(0.026, 0.028, 0.028, 0.004, boss, g, x, 0.352, STZ - 0.17); box(0.004, 0.018, 0.006, std(0x1b1d21, 0.5), g, x + 0.019, 0.352, STZ - 0.17);
    rod([x, 0.352, STZ - 0.156], [x, 0.352, STZ - 0.044], 0.0035, M.steel, g); mesh(new THREE.TorusGeometry(0.043, 0.0026, 10, 48), M.steel, g, x, 0.352, STZ).rotation.x = Math.PI / 2;
    const F = new THREE.Group(); F.position.set(x, FUN_Y, STZ); g.add(F); X.fun.push(F);
    const fg = lathe([[0.0038, 0], [0.0038, 0.07], [0.0525, 0.14], [0.0534, 0.1436], [0.0506, 0.1428], [0.0028, 0.0712], [0.0028, 0]], M.glass, F, 0, 0, 0, 48); fg.castShadow = false; fg.renderOrder = 3;
    // pot en plastique percé, toile fine au fond (retient le sol, laisse passer l'eau)
    const P = new THREE.Group(); P.position.set(x, POT_Y, STZ); g.add(P); X.pot.push(P);
    lathe([[0, 0], [0.04, 0], [0.042, 0.004], [0.053, 0.088], [0.056, 0.09], [0.056, 0.094], [0.051, 0.094], [0.0495, 0.09], [PR0, POT_IN], [0, POT_IN]], M.potPP, P, 0, 0, 0, 48);
    cyl(PR0 - 0.0004, PR0 - 0.0004, 0.0012, std(0xe9e4d6, 0.9), P, 0, POT_IN + 0.0007, 0, 40).castShadow = false;
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; cyl(0.0035, 0.0035, 0.0009, std(0x0d1013, 0.9), P, Math.cos(a) * 0.022, -0.0004, Math.sin(a) * 0.022, 12).castShadow = false; }
    const lab = print(0.024, 0.024, P, 0, 0.05, 0.0505, [{ t: LET[i], b: true, s: 0.9, c: "#ffffff" }]); lab.rotation.x = -0.13;
    const soil = cyl(1, 1, 1, soilMat(0xd6bd88), P, 0, 0, 0, 40); soil.visible = false; soil.castShadow = false; X.soil.push(soil);
    const pond = cyl(1, 1, 1, liquidMat(0x9cc4e8, 0.55), P, 0, 0, 0, 40); pond.visible = false; pond.castShadow = false; pond.renderOrder = 2; X.pond.push(pond);
    tool("pot" + i, P, [0, 0.16, 0]); F.traverse((o) => (o.userData.tool = "pot" + i));
    const C = gradCyl(g, x, STZ, 0xcfe3fa); X.C.push(C); tool("cyl" + i, C, [0.03, 0.2, 0]);
    const d = sph(0.0022, liquidMat(0xcfe3fa, 0.85), g, x, FUN_Y, STZ); d.visible = false; d.castShadow = false; X.drop.push(d);
    const s = cyl(0.0013, 0.0013, 1, liquidMat(0xcfe3fa, 0.8), g, x, 0, STZ, 8); s.visible = false; s.castShadow = false; X.strm.push(s);
    const T = new THREE.Group(); T.position.set(x, 0, STZ + 0.1); T.rotation.x = -0.35; g.add(T);
    rbox(0.07, 0.036, 0.022, 0.006, std(0xf2f3f5, 0.4), T, 0, 0.022, 0); rbox(0.058, 0.016, 0.003, 0.002, M.lcdBezel, T, 0, 0.028, 0.0115);
    X.tlcd.push(lcd(0.052, 0.012, T, 0, 0.028, 0.0132, "#101a10", "#cfe0b0"));
    [["START", -0.02, 0x2a8a4a], ["STOP", 0, 0xc8302b], ["RAZ", 0.02, 0x4b525b]].forEach(([t, kx, col]) => key(T, 0.017, 0.007, kx, 0.012, 0.0115, t, std(col, 0.45)));
    tool("tim" + i, T, [0, 0.05, 0]);
  }
  // --- éprouvette de mesure 250 mL et pissette d'eau
  X.E0 = gradCyl(g, 0.62, -0.02, 0xcfe3fa); tool("e0", X.E0, [0.03, 0.2, 0]);
  const wsh = new THREE.Group(); wsh.position.set(0.76, 0, -0.12); g.add(wsh);
  const ldpeT = new THREE.MeshPhysicalMaterial({ color: 0xf2f4f0, roughness: 0.45, transparent: true, opacity: 0.72, clearcoat: 0.3, depthWrite: false }), wBlue = std(0x1f6fc4, 0.42);
  lathe([[0, 0], [0.034, 0], [0.038, 0.006], [0.038, 0.12], [0.035, 0.136], [0.019, 0.152], [0.0155, 0.164], [0, 0.164]], ldpeT, wsh, 0, 0, 0, 56).castShadow = false;
  cyl(0.035, 0.035, 0.115, liquidMat(0xd9ecff, 0.28), wsh, 0, 0.062, 0, 40).castShadow = false;
  knurlCap(wsh, 0.0175, 0.022, wBlue, 0, 0.175, 0, 24);
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.186, 0], [0, 0.216, 0], [-0.018, 0.228, 0], [-0.045, 0.22, 0], [-0.06, 0.206, 0]].map(V3)), 40, 0.003, 12, false), wBlue, wsh).castShadow = false;
  wrapLabel(0.0385, 0.055, wsh, 0, 0.075, 0, [{ t: "EAU", b: true, s: 0.2 }, { t: "arrosage · 500 mL", s: 0.13 }], "#dfeefb");
  tool("wash", wsh, [0, 0.2, 0]);
  // --- calendrier de paillasse (jour, heure) : passer au lendemain, temps accéléré
  const cal = new THREE.Group(); cal.position.set(0.47, 0, 0.13); cal.rotation.x = -0.3; g.add(cal);
  rbox(0.11, 0.05, 0.03, 0.007, std(0xf2f3f5, 0.4), cal, 0, 0.03, 0); rbox(0.094, 0.026, 0.003, 0.002, M.lcdBezel, cal, 0, 0.036, 0.0155);
  X.calLcd = lcd(0.088, 0.02, cal, 0, 0.036, 0.0172, "#0e1622", "#9fd0ff");
  key(cal, 0.05, 0.008, 0, 0.014, 0.0155, "☀ +1 JOUR", std(0xe0a12a, 0.45), "#1a1400");
  tool("cal", cal, [0, 0.07, 0]);
  // --- bac à déchets
  const bin = new THREE.Group(); bin.position.set(-0.8, 0, 0.16); g.add(bin);
  lathe([[0, 0], [0.062, 0], [0.065, 0.004], [0.07, 0.115], [0.074, 0.118], [0.074, 0.122], [0.068, 0.122], [0.068, 0.118], [0.063, 0.006], [0, 0.006]], std(0x7d8791, 0.6), bin, 0, 0, 0, 40).castShadow = false;
  mesh(new THREE.CylinderGeometry(0.0705, 0.067, 0.035, 40, 1, true, -1.2, 2.4), std(0xffffff, 0.6, 0, { map: canvasTex(512, 160, (x, w, h) => { x.fillStyle = "#f2b728"; x.fillRect(0, 0, w, h); x.fillStyle = "#111"; x.font = "bold 46px Arial"; x.textAlign = "center"; x.fillText("DÉCHETS", w / 2, 62); x.font = "bold 30px Arial"; x.fillText("sols, plants, eau", w / 2, 110); x.fillRect(0, 140, w, 8); }) }), bin, 0, 0.075, 0).castShadow = false;
  tool("bin", bin, [0, 0.14, 0]);
  // --- grains et filets animés
  X.fallP = new THREE.Group(); g.add(X.fallP); X.fallM = soilMat(0xd6bd88); for (let i = 0; i < 16; i++) { const p = sph(0.0026, X.fallM, X.fallP, 0, 0, 0); p.castShadow = false; } X.fallP.visible = false;
  X.arcW = mesh(new THREE.BufferGeometry(), liquidMat(0xd9ecff, 0.85), g); X.arcE = mesh(new THREE.BufferGeometry(), liquidMat(0xd9ecff, 0.85), g); X.arcBin = mesh(new THREE.BufferGeometry(), liquidMat(0xb8a27a, 0.8), g);
  X.arcS = mesh(new THREE.BufferGeometry(), std(0xd6bd88, 0.95), g);
  for (const m of [X.arcW, X.arcE, X.arcBin, X.arcS]) { m.visible = false; m.castShadow = false; m.renderOrder = 3; }
  // --- cahier de TP
  const cah = rbox(0.21, 0.008, 0.29, 0.002, std(0x2f6b3a, 0.6), g, 0.16, 0.004, 0.2); cah.rotation.y = -0.1;
  print(0.19, 0.27, cah, 0, 0.0045, 0, [{ t: "TP · Les trois formes d'eau du sol", b: true, s: 0.042, y: 0.08 }, { t: "300 g de sol séché à l'étuve · 200 mL d'eau", s: 0.033, y: 0.16 }, { t: "m₀ : pot + plant + sol sec", s: 0.034, y: 0.24 }, { t: "m₁ : fin de l'égouttage", s: 0.034, y: 0.31 }, { t: "m₂ : plante fanée", s: 0.034, y: 0.38 }, { t: "gravité = V_g · retenue = m₁ − m₀", s: 0.032, y: 0.47 }, { t: "hygroscopique = m₂ − m₀", s: 0.032, y: 0.54 }, { t: "capillaire = m₁ − m₂", s: 0.032, y: 0.61 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  glassEdges(g);
}

/* ------------------------------------------------------------ état physique */
const ST = {};
const newSt = (i) => ({ i, ms: 0, mc: 0, airW: 0, S: 0, W: 0, D: 0, Vin: 0, Spour: 0, spill: 0, lostDrip: 0, tPour: null, plant: null, turg: 1, onBal: false, lift: false, tm: { run: false, t: 0, shown: "" }, ph: 0, fallT: 0, t1: null, t1since: null, t2: null, reads: [], w: [], ans: {}, ansKey: "", miss: { ret: 0, hyg: 0, cap: 0 }, qd: 0, zk: "" });
const fcOf = (s) => s.ms * SOIL.sable.fc + s.mc * SOIL.argile.fc, wpOf = (s) => s.ms * SOIL.sable.wp + s.mc * SOIL.argile.wp, satOf = (s) => s.ms * SOIL.sable.sat + s.mc * SOIL.argile.sat;
function tauOf(ms, mc) { const m = ms + mc; if (m <= 0) return 0.05; const fs = ms / m; return Math.exp(fs * Math.log(SOIL.sable.tau) + (1 - fs) * Math.log(SOIL.argile.tau)) * Math.sqrt(m / 100); }
const soilVol = (s) => s.ms / SOIL.sable.rho + s.mc / SOIL.argile.rho;
const soilIn = (s) => s.ms + s.mc + s.airW; // masse de sol versée (telle que pesée)
const potMass = (i) => { const s = ST.st[i]; return POT_M[i] + (s.plant != null ? PLANT_M[s.plant] : 0) + s.ms + s.mc + s.S + s.W; };
const shown = () => (ST.onBal != null ? potMass(ST.onBal) : 0) - ST.tare;
const dayNo = () => Math.floor((ST.simT + 480) / 1440); // l'expérience commence le jour 0 à 8 h 00
const hhmm = () => { const m = Math.floor(ST.simT + 480) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
// une étape d'égouttage : infiltration de l'eau de surface, saturation, écoulement de l'eau au-dessus de la capacité au champ
function drainStep(s, fc, sat, ti, td, h) { const qi = s.W / ti; s.W -= qi * h; s.S += qi * h; if (s.S > sat) { s.W += s.S - sat; s.S = sat; } const qd = Math.max(0, s.S - fc) / td; s.S -= qd * h; return qd; }
// simulation de référence (mêmes équations) : volume final recueilli et fin pratique de l'égouttage (98 %)
const SIMC = {};
function simulate(ms, mc, S0, Vin) {
  const key = [ms, mc, S0, Vin].map((v) => v.toFixed(1)).join("|"); if (SIMC[key]) return SIMC[key];
  const s = { ms, mc, S: S0, W: Vin }, fc = fcOf(s), sat = satOf(s), tau = tauOf(ms, mc), ti = 0.45 * tau, td = 0.55 * tau, Df = Math.max(0, S0 + Vin - fc);
  let t = 0, D = 0, t98 = null; const dt = 0.01;
  while (t < 3000) { D += drainStep(s, fc, sat, ti, td, dt) * dt; t += dt; if (t98 == null && D >= 0.98 * Df) { t98 = t; break; } }
  return (SIMC[key] = { Df, t98: t98 || 0, fc, wp: ms * SOIL.sable.wp + mc * SOIL.argile.wp });
}
function resetState() { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; } // étapes libres
  if (X.bal) for (const k of ["sable", "argile", "argair"]) { const cap = TOOLS[k].obj.userData.cap, u = cap.userData; if (u.off) { u.par.attach(cap); cap.position.copy(u.p); cap.rotation.copy(u.r); u.off = false; } }
  if (X.plant) X.plant.forEach((p) => { L.g.attach(p.grp); p.grp.visible = true; });
  Object.assign(ST, { q: [], busy: false, ev: [], flags: {}, attempts: 1, acc: ST.acc || 30, simT: 0, dayRun: null, tare: 0, tared: false, tarePot: null, onBal: null, e0: 0, pouring: false, addTo: null, washT: 0, sqT: 0, fall: null, wPour: null, binPour: null, sFlow: null, demo: false, cur: null, guide: ST.guide == null ? true : ST.guide, balTxt: "", calTxt: "", plantIn: [null, null], mol: [false, false], zoomOn: ST.zoomOn == null ? true : ST.zoomOn });
  ST.st = [newSt(0), newSt(1)];
  if (!X.bal) return;
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); t.obj.scale.set(1, 1, 1); }
  X.spLoad.visible = false; X.fallP.visible = false; for (const m of [X.arcW, X.arcE, X.arcBin, X.arcS]) m.visible = false; if (L.ctl) L.ctl.enabled = true;
  X.plant.forEach((p) => setTurgor(p, 1));
  for (let i = 0; i < 2; i++) { X.soil[i].visible = false; X.pond[i].visible = false; X.drop[i].visible = false; X.strm[i].visible = false; X.C[i].userData.liq.visible = false; X.tlcd[i].set("00:00", ""); }
  X.E0.userData.liq.visible = false; X.lcdB.set("0.0", "g");
  $("#events").innerHTML = ""; renderTable();
}

/* ------------------------------------------------------------ explications */
const WHY = {
  pot: `<p>Le pot est en plastique, percé au fond et garni d'une <b>toile fine</b> : la toile retient le sol et laisse passer l'eau. Un pot en terre cuite absorberait lui-même de l'eau et fausserait les pesées.</p><p>Le pot est posé dans un entonnoir au-dessus d'une éprouvette graduée qui recueille l'eau qui traverse le sol.</p>`,
  tare: `<p>Pot vide sur le plateau → TARE : l'afficheur revient à 0,0 g et n'indique plus que la masse de sol ajoutée. Pour peser ensuite le <b>pot entier</b> (m₀, m₁, m₂), on remet la balance à zéro <b>à vide</b> (TARE sans rien sur le plateau).</p>`,
  noTare: `<p>Sans tare, l'afficheur compte aussi le pot (≈ 79 g) : en visant « 300 g » affichés, on ne verse que ≈ 220 g de sol.</p>`,
  tareW: `<p>La balance était tarée avec un objet : la masse lue n'est pas la masse totale du pot. Ce n'est pas grave si <b>toutes</b> les pesées d'un même pot sont faites avec la même tare (les différences m₁ − m₀ restent justes), mais si la tare change entre deux pesées, les différences sont fausses. Le plus sûr : TARE à vide (0,0 g) avant chaque pesée du pot entier.</p>`,
  weigh: `<p>On compare deux sols : on fixe tout le reste. <b>Même masse de sol sec (300 g)</b>, même plant, <b>même volume d'eau (200 mL)</b>. On verse au bocal en maintenant le bouton jusqu'à ≈ 295 g puis on ajuste à la cuillère en lisant la balance.</p>`,
  dry: `<p>Le sol doit être <b>séché à l'étuve à 105 °C</b> : à cette température, même l'eau hygroscopique s'en va. m₀ est alors la masse d'un sol qui ne contient plus aucune eau : c'est la référence de tous les calculs.</p>`,
  airdry: `<p>Un sol « sec à l'air » paraît sec mais garde une pellicule d'eau collée aux grains : une partie de son <b>eau hygroscopique</b> (≈ 6 % de la masse pour l'argile). Pesé ainsi, m₀ contient déjà cette eau : m₂ − m₀ sous-estime l'eau hygroscopique. Il faut un sol séché à l'étuve à 105 °C.</p>`,
  plant: `<p>Le plant de haricot est repiqué <b>avant</b> la pesée m₀ : sa masse (≈ 6 g) est ainsi comprise dans m₀, m₁ et m₂ et s'élimine dans les différences. On néglige la petite perte d'eau de ses tissus quand il fane.</p>`,
  m0plant: `<p>m₀ a été pesé sans le plant. Les pesées suivantes contiennent sa masse (≈ 6 g) : m₁ − m₀ et m₂ − m₀ sont trop grandes de la masse du plant.</p>`,
  m0: `<p><b>m₀</b> = pot + toile + plant + sol sec. Aucune eau dans le sol : c'est la référence.</p>`,
  water: `<p>On mesure <b>200 mL</b> d'eau à l'éprouvette (lecture au bas du ménisque). On verse <b>plus</b> d'eau que le sol ne peut en retenir : il se sature, et l'excès s'écoule. C'est cet excès qu'on recueille.</p>`,
  timer: `<p>Le minuteur démarre au contact de l'eau (t = 0). Le temps est <b>accéléré</b> (×30 par défaut, réglable en haut) : les minuteurs affichent le temps réel de l'expérience.</p>`,
  t1: `<p><b>t₁</b> : la <b>première goutte</b> tombe dans l'éprouvette (noté automatiquement). Dans le sable, l'eau trouve vite de gros pores et descend presque aussitôt ; dans l'argile, elle doit d'abord remplir et mouiller d'innombrables pores minuscules : la première goutte arrive après plusieurs minutes.</p>`,
  gravity: `<p><b>Eau de gravité</b> : elle circule librement vers le bas, sous l'effet de son poids, dans les pores de plus de 8 µm. Son poids P est plus grand que la force F qui la retient aux grains (<b>P &gt; F</b>). Elle traverse le sol et s'écoule : c'est elle qu'on recueille dans l'éprouvette (V_g).</p>`,
  t2: `<p><b>t₂</b> : la dernière goutte. À toi de juger : quand les gouttes deviennent très espacées puis cessent, arrête le minuteur. L'égouttage est fini : le sol est à sa <b>capacité au champ</b>.</p>`,
  read: `<p>On lit V_g au bas du ménisque, à la fin de l'égouttage. 1 mL d'eau a une masse de 1 g : <b>V_g en mL = masse d'eau de gravité en g</b>.</p><p class="eq">Contrôle : m₁ − m₀ ≈ V versé − V_g</p>`,
  early: `<p>Lecture ou pesée faite alors que l'eau s'écoule encore : V_g est trop petit et m₁ trop grand (de l'eau de gravité est encore dans le sol). Il faut attendre la fin de l'égouttage.</p>`,
  capacity: `<p><b>Capacité au champ</b> (capacité de rétention) : quand l'égouttage est fini, le sol garde l'<b>eau capillaire</b> (pores fins de 0,2 à 8 µm, F &gt; P) et l'<b>eau hygroscopique</b> (pellicule autour des grains). Pesée : m₁.</p><p class="eq">eau retenue = m₁ − m₀</p>`,
  m1: `<p><b>m₁</b> = pot + plant + sol + eau retenue, pesé à la fin de l'égouttage.</p><p class="eq">eau retenue = m₁ − m₀ = eau capillaire + eau hygroscopique</p>`,
  day: `<p>Le temps passe en <b>accéléré</b> (une journée en ≈ 2 s). Le plant transpire (≈ 12 g d'eau par jour) et la surface du sol évapore un peu d'eau. On pèse chaque pot chaque jour et on observe les feuilles.</p>`,
  capillary: `<p><b>Eau capillaire</b> : retenue dans les pores fins (0,2 – 8 µm) par une force F plus grande que son poids (<b>F &gt; P</b>) : elle ne s'écoule pas. Mais les poils absorbants l'aspirent avec une force plus grande encore : c'est l'<b>eau utilisable</b> par les plantes.</p>`,
  wilt: `<p><b>Point de flétrissement</b> : la plante a utilisé toute l'eau capillaire. Il ne reste que l'<b>eau hygroscopique</b>, une fine pellicule fixée énergiquement aux particules (<b>F ≫ P</b>) : les racines ne peuvent plus l'arracher, la plante fane alors que le sol contient encore de l'eau. C'est le moment de peser m₂ ; c'est à toi d'en juger en regardant les feuilles.</p>`,
  m2: `<p><b>m₂</b> = pot + plant + sol + eau hygroscopique, pesé quand la plante est fanée.</p><p class="eq">eau hygroscopique = m₂ − m₀</p><p class="eq">eau capillaire (utilisable) = m₁ − m₂</p>`,
  m2early: `<p>m₂ pesé alors que la plante n'était pas encore fanée : il restait de l'eau capillaire. m₂ − m₀ est trop grand (eau hygroscopique surestimée) et m₁ − m₂ trop petit.</p>`,
  m2late: `<p>m₂ pesé longtemps après le flétrissement : la surface du sol a continué à sécher un peu. m₂ − m₀ est légèrement trop petit.</p>`,
  calc: `<p>Les masses s'écrivent seules dans le tableau ; <b>les calculs sont à toi</b>. Clique dans une case, écris ta valeur (1 chiffre après la virgule, comme la balance) puis Entrée.</p><p class="eq">eau retenue = m₁ − m₀</p><p class="eq">eau hygroscopique = m₂ − m₀</p><p class="eq">eau capillaire = m₁ − m₂</p>`,
  zoom: `<p>Le <b>zoom microscopique</b> montre ce qui se passe entre les grains, calculé à partir de l'état réel du pot : grains (beige ou brun), air (blanc), eau hygroscopique (bleu foncé, pellicule collée aux grains), eau capillaire (bleu, dans les pores fins et aux contacts), eau de gravité (bleu clair, dans les gros pores). La jauge à droite situe la teneur en eau entre le point de flétrissement (PF), la capacité au champ (CC) et la saturation. Clique sur une bulle pour descendre au <b>niveau moléculaire</b>.</p>`,
  mol: `<p>Au niveau moléculaire : la surface des particules (surtout des argiles) porte des <b>charges négatives</b>. Les molécules d'eau sont polaires : leurs atomes d'hydrogène (δ+) sont attirés par ces charges. Les premières couches de molécules sont ainsi fixées très énergiquement : c'est l'<b>eau hygroscopique</b>, que ni la gravité ni les racines ne peuvent arracher.</p>`,
  overflow: `<p>Le sol et l'eau dépassent le volume du pot : l'eau déborde et est perdue. Le volume réellement versé sur le sol n'est plus connu.</p>`,
  lost: `<p>Le pot a quitté son entonnoir pendant l'égouttage : les gouttes sont tombées à côté, elles ne sont pas dans l'éprouvette (V_g trop petit).</p>`,
  compare: `<p>Le sable ne retient que peu d'eau, mais presque toute est utilisable : sa plante fane la première. L'argile retient beaucoup plus d'eau, mais une grande partie est de l'eau hygroscopique, inutilisable : <b>sa plante fane alors que le pot contient encore beaucoup d'eau</b>. Un sol équilibré (sable + limon + argile + humus) offre la plus grande réserve d'eau utilisable.</p>`,
  bin: `<p>Les sols mouillés, les plants et l'eau usée vont au bac à déchets. On ne remet jamais un sol dans son bocal.</p>`,
};
const TOOL_HELP = [
  ["Balance (0,1 g, 3 100 g)", "Pot vide sur le plateau → TARE → verser 300 g de sol. Pour peser le pot entier (m₀, m₁, m₂, suivi) : TARE à vide (0,0 g), puis menu du pot « Peser »."],
  ["Bocaux de sol", "Sable et argile séchés à l'étuve (105 °C) ; une argile seulement séchée à l'air. Grande quantité : « Verser » en maintenant (≈ 25 g/s), puis ajuster à la cuillère."],
  ["Cuillère-spatule", "Ajuster la masse : grande ≈ 20 g, petite ≈ 5 g, pincée ≈ 1 g ; retirer une pincée vers les déchets."],
  ["Plateau de semis", "Deux plants de haricot dans leur motte : un par pot, repiqué avant la pesée m₀."],
  ["Postes A et B", "Potence, entonnoir, pot percé garni d'une toile, éprouvette 250 mL qui recueille l'eau de gravité."],
  ["Minuteurs", "Démarrent au contact de l'eau ; t₁ (première goutte) est noté seul ; arrête-les à la dernière goutte (t₂)."],
  ["Éprouvette de mesure 250 mL", "Se remplit à la pissette (maintenir, +10 mL, +1 mL) ; se verse sur un pot."],
  ["Pissette d'eau", "Remplit l'éprouvette de mesure."],
  ["Calendrier", "Fait passer le temps : +1 jour ou +6 h (accéléré). Indique le jour et l'heure de l'expérience."],
  ["Zoom microscopique", "Une bulle par pot : grains, air et les trois formes d'eau, d'après l'état réel. Clic : niveau moléculaire. Bouton 🔍 en haut : afficher / masquer."],
  ["Bac à déchets", "Vider un pot (sol, plant), une éprouvette."],
];
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">J${dayNo()} ${hhmm()}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3200); }

/* ------------------------------------------------------------ caméra, guide */
const CAMS = { wide: { p: [0.0, 0.85, 1.15], t: [0.0, 0.25, -0.15] }, bal: { p: [-0.42, 0.46, 0.42], t: [-0.5, 0.1, -0.16] }, balP: { p: [-0.34, 0.46, 0.4], t: [-0.47, 0.15, -0.17] }, e0: { p: [0.54, 0.45, 0.44], t: [0.64, 0.15, -0.05] }, bin: { p: [-0.6, 0.48, 0.62], t: [-0.78, 0.1, 0.14] }, stations: { p: [0.16, 0.74, 0.78], t: [0.16, 0.33, -0.2] }, plants: { p: [0.16, 0.66, 0.52], t: [0.16, 0.47, -0.2] }, tray: { p: [-0.18, 0.36, 0.48], t: [-0.24, 0.08, 0.1] }, cal: { p: [0.45, 0.36, 0.5], t: [0.47, 0.05, 0.12] } };
STX.forEach((x, i) => { CAMS["st" + i] = { p: [x + 0.16, 0.66, 0.34], t: [x, 0.4, -0.2] }; CAMS["cyl" + i] = { p: [x + 0.06, 0.24, 0.12], t: [x, 0.16, -0.2] }; CAMS["tim" + i] = { p: [x + 0.08, 0.3, 0.2], t: [x, 0.06, -0.1] }; });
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
const lastW = (s, ph) => { for (let k = s.w.length - 1; k >= 0; k--) if (s.w[k].phase === ph) return s.w[k]; return null; };
const freeSeed = () => [0, 1].find((k) => ST.plantIn[k] == null);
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
  const P = ST.st, sh = shown(), bi = ST.onBal, balV = { v: g1(sh) + " g" };
  // 1) remplir chaque pot de 300 g de sol séché à l'étuve, sur la balance tarée avec le pot vide
  for (const s of P) {
    const i = s.i, L_ = LET[i], fill = soilIn(s), ok = Math.abs(fill - M_SOL) <= 0.5;
    if (s.Vin > 0 || (ok && !s.onBal) || (s.w.length && !s.onBal)) continue;
    if (!s.onBal) { if (bi != null) { __step({ on: "pot" + bi, k: "Pot " + LET[bi], t: "Remets le pot " + LET[bi] + " sur son support (entonnoir " + LET[bi] + ") pour libérer la balance.", why: "pot", cam: "bal" }); } { __step({ on: "pot" + i, k: "Pot " + L_, t: fill > 0 ? "Pose le pot " + L_ + " sur la balance pour ajuster sa masse de sol à 300,0 g." : "Pose le pot " + L_ + " vide sur la balance (clique sur le pot).", why: "pot", cam: "st" + i }); } }
    if (fill < 0.05 && ST.tarePot !== i) { __step({ on: "tare", k: "Balance", t: "Pot " + L_ + " vide sur le plateau : appuie sur TARE.", why: "tare", cam: "bal", ...balV }); }
    if (fill >= 0.05 && !s.tareOk) { __step({ on: "pot" + i, k: "Balance non tarée", t: "La balance n'a pas été tarée avec le pot " + L_ + " vide : l'afficheur compte aussi le pot. Vide le pot aux déchets et recommence.", why: "noTare", cam: "bal", ...balV }); }
    if (fill < M_SOL - 0.5) { __step({ on: WANT[i], k: WANT[i] === "sable" ? "Sable" : "Argile", t: fill < M_SOL - 12 ? "Verse " + (WANT[i] === "sable" ? "le sable séché" : "l'argile séchée") + " à l'étuve en maintenant le bouton jusqu'à ≈ 295 g (clique sur le bocal), puis ajuste à la cuillère." : "Ajuste à la petite cuillère ou à la pincée jusqu'à 300,0 g.", why: "weigh", cam: "bal", ...balV }); }
    if (fill > M_SOL + 0.5) { __step({ on: "pot" + i, k: "Trop de sol", t: "Retire une pincée (menu du pot) pour revenir à 300,0 g.", why: "weigh", cam: "bal", ...balV }); }
    { __step({ on: "pot" + i, k: "Pot " + L_, t: "300,0 g de sol : remets le pot " + L_ + " sur son support.", why: "pot", cam: "bal", ...balV }); }
  }
  // 2) repiquer un plant dans chaque pot rempli
  for (const s of P) if (soilIn(s) > 50 && s.plant == null && s.Vin === 0 && !s.w.length) { const k = freeSeed(); if (k != null) { __step({ on: "seed" + k, k: "Plant " + LET[s.i], t: "Repique un plant de haricot dans le pot " + LET[s.i] + " (clique sur un plant du plateau).", why: "plant", cam: "tray" }); } }
  // 3) m₀ : peser chaque pot entier, balance tarée à vide
  for (const s of P) if (soilIn(s) > 50 && !lastW(s, "m0") && s.Vin === 0) {
    if (bi != null && bi !== s.i) { __step({ on: "pot" + bi, k: "Pot " + LET[bi], t: "Remets le pot " + LET[bi] + " sur son support.", why: "pot", cam: "bal" }); }
    if (Math.abs(ST.tare) > 0.05 && bi == null) { __step({ on: "tare", k: "Balance", t: "Balance vide : appuie sur TARE pour revenir à 0,0 g avant de peser le pot entier.", why: "tare", cam: "bal", ...balV }); }
    { __step({ on: "pot" + s.i, k: "m₀ " + LET[s.i], t: "Pèse le pot " + LET[s.i] + " entier : pot + plant + sol sec (menu du pot → Peser). La masse m₀ s'inscrit dans le tableau.", why: "m0", cam: "st" + s.i }); }
  }
  // 4) arroser : 200 mL sur chaque pot (le minuteur démarre au contact de l'eau)
  for (const s of P) if (s.Vin === 0 && soilIn(s) > 50) {
    if (bi != null) { __step({ on: "pot" + bi, k: "Pot " + LET[bi], t: "Remets le pot " + LET[bi] + " sur son support avant d'arroser.", why: "pot", cam: "bal" }); }
    if (ST.e0 < V_EAU - 1 || ST.e0 > V_EAU + 1) { __step({ on: ST.e0 > V_EAU + 1 ? "e0" : "wash", k: "Eau", t: ST.e0 > V_EAU + 1 ? "Trop d'eau dans l'éprouvette de mesure : vide-la et recommence." : "Remplis l'éprouvette de mesure jusqu'à 200 mL à la pissette (maintenir, puis +10 et +1 mL).", why: "water", cam: "e0", v: Math.round(ST.e0) + " mL" }); }
    { __step({ on: "e0", k: "Arrosage " + LET[s.i], t: "Verse les 200 mL sur le pot " + LET[s.i] + " : le minuteur " + LET[s.i] + " démarre au contact de l'eau. Regarde le zoom : l'eau chasse l'air des pores.", why: "timer", cam: "st" + s.i, v: Math.round(ST.e0) + " mL" }); }
  }
  // 5) égouttage : première goutte (t₁), dernière goutte (t₂), lecture de V_g
  for (const s of P) {
    const L_ = LET[s.i], V = { v: L_ + " : " + Math.round(s.D) + " mL · " + clk(s.tm.t) };
    if (s.t1 == null) { __step({ on: "cyl" + s.i, k: "Première goutte " + L_, t: "Observe le dessous du pot " + L_ + " : où va la première goutte ? t₁ s'inscrit seul dans le tableau.", why: s.mc > s.ms ? "t1" : "gravity", cam: "cyl" + s.i, ...V }); }
    if (s.t2 == null) { __step({ on: "tim" + s.i, k: "Dernière goutte " + L_, t: "L'eau de gravité s'écoule. Quand les gouttes du pot " + L_ + " cessent, arrête le minuteur " + L_ + " (t₂).", why: "gravity", cam: "cyl" + s.i, ...V }); }
    if (!lastRead(s)) { __step({ on: "cyl" + s.i, k: "Éprouvette " + L_, t: "Lis le volume d'eau de gravité V_g dans l'éprouvette " + L_ + " (clique dessus).", why: "read", cam: "cyl" + s.i, ...V }); }
  }
  // 6) m₁ : peser chaque pot égoutté (capacité au champ)
  for (const s of P) if (!lastW(s, "m1") && ST.simT - s.tPour < 720) {
    if (bi != null && bi !== s.i) { __step({ on: "pot" + bi, k: "Pot " + LET[bi], t: "Remets le pot " + LET[bi] + " sur son support.", why: "pot", cam: "bal" }); }
    if (Math.abs(ST.tare) > 0.05 && bi == null) { __step({ on: "tare", k: "Balance", t: "Balance vide : TARE (0,0 g) avant de peser le pot entier.", why: "tare", cam: "bal", ...balV }); }
    { __step({ on: "pot" + s.i, k: "m₁ " + LET[s.i], t: "Égouttage fini : pèse le pot " + LET[s.i] + " (m₁). Le sol est à sa capacité au champ.", why: "capacity", cam: "st" + s.i }); }
  }
  for (const s of P) if (lastW(s, "m1") && lastW(s, "m0") && s.ans.ret == null) { __step({ on: "pot" + s.i, k: "Calcul " + LET[s.i], t: "Dans le tableau Mesures, calcule l'eau retenue par le pot " + LET[s.i] + " : m₁ − m₀ (1 chiffre après la virgule, puis Entrée).", why: "m1", cam: "stations" }); }
  // 7) les jours passent : peser chaque jour, observer les feuilles, peser m₂ quand la plante est fanée
  const open = P.filter((s) => s.plant != null && !lastW(s, "m2"));
  if (open.length) {
    if (bi != null) { __step({ on: "pot" + bi, k: "Pot " + LET[bi], t: "Remets le pot " + LET[bi] + " sur son support.", why: "pot", cam: "bal" }); }
    const today = dayNo(), s = open.find((q) => dayNo() > 0 && !q.w.some((w) => w.day === today && w.phase !== "m0"));
    if (s && Math.abs(ST.tare) > 0.05) { __step({ on: "tare", k: "Balance", t: "Balance vide : TARE (0,0 g) avant de peser.", why: "tare", cam: "bal", ...balV }); }
    if (s) { __step({ on: "pot" + s.i, k: "Jour " + today, t: "Pèse le pot " + LET[s.i] + " (suivi du jour " + today + ") et observe ses feuilles. Plante fanée ? Menu du pot : « Plante fanée : peser m₂ ».", why: "capillary", cam: "plants" }); }
    { __step({ on: "cal", k: "Jour suivant", t: "Fais passer une journée (calendrier). Chaque jour : pèse les pots et observe les feuilles ; quand une plante est fanée, pèse son pot avec « Plante fanée : peser m₂ ».", why: "day", cam: "plants" }); }
  }
  for (const s of P) if (lastW(s, "m2") && (s.ans.hyg == null || s.ans.cap == null)) { __step({ on: "pot" + s.i, k: "Calculs " + LET[s.i], t: "Dans le tableau, calcule pour le pot " + LET[s.i] + " l'eau hygroscopique m₂ − m₀ et l'eau capillaire m₁ − m₂.", why: "m2", cam: "stations" }); }
  { __step({ on: "pot0", k: "Comparer", t: "Clique sur Évaluer : compare les trois formes d'eau dans le sable et dans l'argile.", why: "compare", cam: "stations" }); }
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !ST.st.some((s) => s.w.length);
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
const busyToast = () => { toast(ST.dayRun ? "Attends la fin de la journée." : "Attends la fin du geste."); return true; };
const isBusy = () => ST.busy || ST.q.length > 0 || !!ST.dayRun || !!ST.wPour;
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
function fall(a, b, col, n = 10, dur = 0.55) { ST.fall = { t: 0, a, b, n, dur }; setCol(X.fallM, col); }
// surface du sol dans le pot (repère de la paillasse) et tronc de cône du sol ou de l'eau dans le pot
const soilTop = (i) => gpos(X.pot[i], [0, POT_IN + potH(soilVol(ST.st[i])), 0]);
function setFrustum(m, h0, h1) { const k = Math.round(h0 * 5000) + "|" + Math.round(h1 * 5000); if (m.userData.k === k) return; m.userData.k = k; if (m.geometry) m.geometry.dispose(); const a = Math.max(0.0004, h1 - h0); m.geometry = new THREE.CylinderGeometry(rAt(h1), rAt(h0), a, 40); m.position.set(0, POT_IN + h0 + a / 2, 0); }

/* ------------------------------------------------------------ déplacements des pots */
const toBalSteps = (i) => { const s = ST.st[i], x = STX[i]; return [{ pre: () => { s.lift = true; }, to: [x, 0.52, STZ], dur: 0.6, up: 0 }, { to: [BAL_P[0], 0.32, BAL_P[2]], dur: 1.1, up: 0.05 }, { to: BAL_P, dur: 0.5, up: 0, at: () => { s.onBal = true; s.lift = false; ST.onBal = i; } }]; };
const toSupSteps = (i, then) => { const s = ST.st[i], x = STX[i]; return [{ pre: () => { s.onBal = false; ST.onBal = null; s.lift = true; }, to: [BAL_P[0], 0.32, BAL_P[2]], dur: 0.5, up: 0 }, { to: [x, 0.52, STZ], dur: 1.1, up: 0.05 }, Object.assign(homeOf("pot" + i), { dur: 0.6, up: 0, at: () => { s.lift = false; if (then) then(); } })]; };
function potToBal(i) {
  if (isBusy()) return busyToast(); const s = ST.st[i]; if (s.onBal) return;
  if (ST.onBal != null) return toast("Le pot " + LET[ST.onBal] + " est déjà sur la balance : remets-le d'abord sur son support.");
  look("bal"); if (s.qd > 0.02) once("lift" + i, "warn", "Pot " + LET[i] + " retiré de son entonnoir pendant l'égouttage : les gouttes tombent à côté.", "lost");
  go(X.pot[i], toBalSteps(i));
}
function potToSup(i) { if (isBusy()) return busyToast(); const s = ST.st[i]; if (!s.onBal) return; look("st" + i); go(X.pot[i], toSupSteps(i, () => log("info", "Pot " + LET[i] + " remis sur son support (entonnoir " + LET[i] + ").", "pot"))); }
// pesée du pot entier : il va sur la balance, on lit l'afficheur, il revient sur son support
function doWeigh(i, phase) {
  if (isBusy()) return busyToast(); const s = ST.st[i];
  if (!s.onBal && ST.onBal != null) return toast("Le pot " + LET[ST.onBal] + " est sur la balance : remets-le d'abord sur son support.");
  look("bal"); const wasOn = s.onBal, P = X.pot[i];
  if (!wasOn) { if (s.qd > 0.02) once("lift" + i, "warn", "Pot " + LET[i] + " retiré de son entonnoir pendant l'égouttage : les gouttes tombent à côté.", "lost"); go(P, toBalSteps(i)); }
  go(P, [{ to: BAL_P, dur: 1.0, up: 0, at: () => record(i, phase) }]);
  if (!wasOn) go(P, toSupSteps(i));
}
function record(i, forced) {
  const s = ST.st[i], m = r1(shown()), phase = forced || (s.Vin === 0 ? "m0" : ST.simT - s.tPour < 720 ? "m1" : "suivi"), fc = fcOf(s);
  s.w.push({ m, tare: r1(ST.tare), phase, day: dayNo(), plant: s.plant != null, S: s.S, W: s.W, drain: Math.max(0, s.S - fc) + s.W, turg: s.turg, t: ST.simT });
  const nm = { m0: "m₀", m1: "m₁", m2: "m₂", suivi: "suivi jour " + dayNo() }[phase];
  if (Math.abs(ST.tare) > 0.05) once("tareW" + i, "warn", "Pot " + LET[i] + " pesé sur une balance tarée (" + g1(ST.tare) + " g déduits) : la masse lue n'est pas la masse du pot entier.", "tareW");
  if (phase === "m0" && s.plant == null) once("m0plant" + i, "warn", "m₀ (" + LET[i] + ") pesé sans plant.", "m0plant");
  const early = phase === "m1" && Math.max(0, s.S - fc) + s.W > 1;
  log(early ? "warn" : "good", "Pot " + LET[i] + " pesé : " + nm + " = " + g1(m) + " g, noté dans le tableau." + (early ? " L'eau s'écoule encore." : ""), early ? "early" : phase === "m2" ? "m2" : phase === "m1" ? "m1" : phase === "m0" ? "m0" : "capillary");
  toast(LET[i] + " : " + nm + " = " + g1(m) + " g", early ? "bad" : "good"); showTable(); renderTable();
}

/* ------------------------------------------------------------ actions */
function doTare() { look("bal"); ST.tare = ST.onBal != null ? potMass(ST.onBal) : 0; ST.tared = true; ST.tarePot = ST.onBal != null && soilIn(ST.st[ST.onBal]) < 0.05 && ST.st[ST.onBal].plant == null ? ST.onBal : null; if (ST.onBal != null && soilIn(ST.st[ST.onBal]) > 0.05) log("warn", "TARE appuyée avec du sol dans le pot " + LET[ST.onBal] + " : cette masse ne sera plus affichée.", "tare"); else log("good", ST.onBal != null ? "Balance tarée avec le pot " + LET[ST.onBal] + " vide : 0,0 g." : "Balance tarée à vide : 0,0 g.", "tare"); toast("Balance tarée.", "good"); }
function addSoil(i, type, m) { const s = ST.st[i]; if (soilIn(s) < 0.005) s.tareOk = ST.tarePot === i; if (type === "sable") s.ms += m; else if (type === "argile") s.mc += m; else { const d = m / (1 + AIRDRY_W); s.mc += d; s.S += m - d; s.airW += m - d; } if (type === "argair") once("air" + i, "warn", "Argile séchée à l'air versée dans le pot " + LET[i] + " : elle contient déjà de l'eau.", "airdry"); if (!s.tareOk) once("noTare" + i, "warn", "Sol versé dans le pot " + LET[i] + " sans avoir taré la balance avec le pot vide : l'afficheur compte aussi le pot.", "noTare"); }
function scoop(type, amt, label) {
  if (isBusy()) return busyToast(); const i = ST.onBal; if (i == null) return toast("Pose d'abord un pot vide sur la balance.");
  look("bal"); const j = TOOLS[type].obj, sp = TOOLS.spoon.obj, jx = j.position.x, jz = j.position.z, b = BAL_P, dm = +(amt * (1 + (Math.random() - 0.5) * (amt > 2 ? 0.14 : 0.3))).toFixed(1);
  capOff(j.userData.cap, [jx + 0.085, 0.011, jz + 0.03]);
  go(sp, [
    { to: [jx, 0.2, jz], rot: [0, 0, 1.1], dur: 0.6, up: 0.06 },
    { to: [jx, 0.09, jz], dur: 0.35, up: 0, at: () => { X.spLoad.visible = true; setCol(X.spLoad.material, new THREE.Color(type === "sable" ? SOIL.sable.dry : SOIL.argile.dry)); const k = Math.min(1.2, 0.5 + amt / 25); X.spLoad.scale.set(1.2 * k, 0.45 * k, 0.9 * k); } },
    { to: [jx, 0.2, jz], dur: 0.35, up: 0 },
    { to: [b[0], 0.23, b[2]], dur: 0.6, up: 0.03 },
    { to: [b[0], 0.23, b[2]], rot: [0, 0, 2.5], dur: 0.35, up: 0, at: () => { X.spLoad.visible = false; fall(gpos(sp), soilTop(i), new THREE.Color(type === "sable" ? SOIL.sable.dry : SOIL.argile.dry), amt > 2 ? 10 : 4, 0.4); addSoil(i, type, dm); } },
    { to: [b[0], 0.23, b[2]], rot: [0, 0, 1.1], dur: 0.3, up: 0 },
    Object.assign(homeOf("spoon"), { dur: 0.6, up: 0.05, at: () => log("info", label + " (" + JAR[type].n + ") : +" + g1(dm) + " g dans le pot " + LET[i] + ". Balance : " + g1(shown()) + " g.", "weigh") }),
  ]);
}
// grande quantité : le bocal se dévisse, s'incline au-dessus du pot posé sur la balance et verse tant qu'on maintient le bouton
function startSoilPour(type) {
  const F0 = ST.sFlow; if (F0) { if (F0.type === type && !F0.back) { F0.on = true; F0.idle = 0; L.ctl.enabled = false; } else busyToast(); return; }
  if (isBusy()) return busyToast(); const i = ST.onBal; if (i == null) return toast("Pose d'abord un pot vide sur la balance.");
  if (ST.st[i].Vin > 0) return toast("Ce pot a déjà été arrosé : vide-le avant d'y remettre du sol.");
  look("bal"); const j = TOOLS[type].obj, b = BAL_P; L.ctl.enabled = false;
  ST.sFlow = { type, i, on: true, ready: false, back: false, idle: 0, k: 0, gT: 0, m0: soilIn(ST.st[i]) };
  capOff(j.userData.cap, [j.position.x + 0.085, 0.011, j.position.z + 0.03]);
  go(j, [{ to: [b[0] - 0.125, 0.33, b[2]], dur: 0.7, up: 0.05 }, { to: [b[0] - 0.125, 0.31, b[2]], rot: [0, 0, -1.9], dur: 0.6, up: 0, at: () => { if (ST.sFlow) ST.sFlow.ready = true; look("balP"); } }]);
}
function stopSoilPour() { const F = ST.sFlow; if (!F || !F.on) return; F.on = false; F.idle = 1.4; L.ctl.enabled = true; const m = soilIn(ST.st[F.i]); if (m - F.m0 > 0.05) { log("info", "Versé au bocal (" + JAR[F.type].n + ") : +" + g1(m - F.m0) + " g dans le pot " + LET[F.i] + ". Balance : " + g1(shown()) + " g.", "weigh"); F.m0 = m; } }
function doPinchOut() {
  if (isBusy()) return busyToast(); const i = ST.onBal; if (i == null) return toast("Le pot doit être sur la balance."); const s = ST.st[i], m = s.ms + s.mc + s.S; if (m <= 0.05) return toast("Le pot est vide.");
  look("bal"); const sp = TOOLS.spoon.obj, b = BAL_P, dm = Math.min(m, +(0.6 + Math.random() * 0.8).toFixed(1)), bin = TOOLS.bin.obj.position;
  go(sp, [
    { to: [b[0], 0.2, b[2]], rot: [0, 0, 1.1], dur: 0.6, up: 0.06, at: () => { const f = dm / m; s.ms -= s.ms * f; s.mc -= s.mc * f; s.S -= s.S * f; s.airW -= s.airW * f; X.spLoad.visible = true; X.spLoad.scale.set(0.6, 0.22, 0.45); setCol(X.spLoad.material, soilCol(s.mc / Math.max(0.01, s.ms + s.mc), 0)); } },
    { to: [bin.x, 0.24, bin.z], dur: 0.8, up: 0.05 },
    { to: [bin.x, 0.24, bin.z], rot: [0, 0, 2.5], dur: 0.3, up: 0, at: () => { X.spLoad.visible = false; fall(gpos(sp), new THREE.Vector3(bin.x, 0.02, bin.z), soilCol(s.mc / Math.max(0.01, s.ms + s.mc), 0), 4, 0.4); } },
    Object.assign(homeOf("spoon"), { dur: 0.7, up: 0.05, at: () => log("info", "Pincée retirée du pot " + LET[i] + " : −" + g1(dm) + " g. Balance : " + g1(shown()) + " g.", "weigh") }),
  ]);
}
function doPlant(k, i) {
  if (isBusy()) return busyToast(); const s = ST.st[i]; if (s.plant != null) return toast("Le pot " + LET[i] + " a déjà son plant."); if (soilIn(s) < 50) return toast("Mets d'abord le sol dans le pot " + LET[i] + ".");
  const p = X.plant[k], P = X.pot[i]; look(s.onBal ? "bal" : "st" + i); ST.plantIn[k] = i;
  go(p.grp, [
    { to: [p.grp.position.x, 0.25, p.grp.position.z], dur: 0.5, up: 0 },
    { to: () => { const t = soilTop(i); return [t.x, t.y + 0.22, t.z]; }, dur: 1.1, up: 0.05 },
    { to: () => { const t = soilTop(i); return [t.x, t.y - 0.014, t.z]; }, dur: 0.6, up: 0, at: () => { P.attach(p.grp); s.plant = k; s.turg = 1; if (s.w.some((w) => w.phase === "m0")) once("m0plant" + i, "warn", "Plant repiqué après la pesée m₀ du pot " + LET[i] + ".", "m0plant"); log("good", "Plant de haricot repiqué dans le pot " + LET[i] + " (≈ " + g1(PLANT_M[k]) + " g avec sa motte).", "plant"); } },
  ]);
}
function startPour() {
  if (isBusy() && !ST.pouring) return; if (ST.e0 >= CYL_CAP) return toast("L'éprouvette de mesure est pleine.");
  look("e0"); ST.pouring = true; ST.washT = 2; L.ctl.enabled = false;
  const w = TOOLS.wash.obj; if (w.position.distanceTo(TOOLS.wash.home) < 0.01) go(w, [{ to: [0.77, 0.17, -0.02], rot: [0, 0, 0.45], dur: 0.6, up: 0.06 }]);
}
function stopPour() { if (!ST.pouring) return; ST.pouring = false; ST.addTo = null; ST.sqT = 0; X.arcW.visible = false; TOOLS.wash.obj.scale.set(1, 1, 1); L.ctl.enabled = true; log("info", "Éprouvette de mesure : " + Math.round(ST.e0) + " mL d'eau.", "water"); }
function addWater(v) { startPour(); if (ST.pouring) ST.addTo = Math.min(CYL_CAP, ST.e0 + v); }
function doPourWater(i) {
  if (isBusy()) return busyToast(); if (ST.e0 < 0.5) return toast("L'éprouvette de mesure est vide."); const s = ST.st[i];
  if (soilIn(s) < 1) return toast("Le pot " + LET[i] + " est vide : mets d'abord le sol.");
  look(s.onBal ? "bal" : "st" + i); const E = X.E0, V = ST.e0, p = X.pot[i].position, at = [p.x + 0.262, p.y + 0.31, p.z + 0.02]; if (!s.onBal) { CAMS["@pour"] = { p: [p.x + 0.2, p.y + 0.3, p.z + 0.42], t: [p.x + 0.1, p.y + 0.14, p.z] }; look("@pour"); } // vue fixe : filet d'eau du bec de l'éprouvette jusqu'au sol du pot
  if (!s.tm.run && s.tm.t > 0) once("noTimer" + i, "warn", "Minuteur " + LET[i] + " arrêté mais pas remis à zéro : il ne sera pas relancé.", "timer");
  go(E, [
    { to: at, dur: 1.1, up: 0.06 },
    { to: at, rot: [0, 0, 1.9], dur: 0.6, up: 0, at: () => { ST.wPour = { i, left: V, rate: V / 2.4 }; if (s.tPour == null) { s.tPour = ST.simT; s.Spour = s.S; } if (!s.tm.run && s.tm.t === 0) { s.tm.run = true; log("info", "Minuteur " + LET[i] + " démarré au contact de l'eau.", "timer"); } } },
    { to: at, dur: 2.5, up: 0 },
    { to: at, rot: [0, 0, 0], dur: 0.5, up: 0 },
    Object.assign(homeOf("e0"), { dur: 1.0, up: 0.06, at: () => log(Math.abs(V - V_EAU) <= 1 ? "good" : "warn", Math.round(V) + " mL d'eau versés sur le pot " + LET[i] + ".", Math.abs(V - V_EAU) <= 1 ? "gravity" : "water") }),
  ]);
}
function doTimer(i, act) {
  const s = ST.st[i], t = s.tm; look("tim" + i);
  if (act === "start") { t.run = true; log("info", "Minuteur " + LET[i] + " démarré.", "timer"); }
  else if (act === "stop") { t.run = false; if (s.Vin > 0) { s.t2 = t.t; log("info", "Minuteur " + LET[i] + " arrêté : t₂ (dernière goutte) = " + fmt(t.t, 2) + " min, noté dans le tableau.", "t2"); toast("t₂ (" + LET[i] + ") = " + fmt(t.t, 2) + " min", "good"); showTable(); } else log("info", "Minuteur " + LET[i] + " arrêté à " + clk(t.t) + ".", "timer"); }
  else { t.t = 0; s.t2 = null; log("info", "Minuteur " + LET[i] + " remis à zéro.", "timer"); }
  renderTable();
}
function doRead(i) {
  const s = ST.st[i]; look("cyl" + i); const V = Math.round(s.D), f = simulate(s.ms, s.mc, s.Spour, s.Vin), early = s.D < 0.95 * f.Df - 0.5;
  s.reads.push({ V, D: s.D });
  log(early ? "warn" : "good", "Éprouvette " + LET[i] + " : V_g = " + V + " mL d'eau de gravité, noté dans le tableau." + (early ? " L'eau coule encore." : ""), early ? "early" : "read");
  toast(LET[i] + " : V_g = " + V + " mL (eau de gravité)", early ? "bad" : "good"); showTable(); renderTable();
}
function doDay(min) {
  if (isBusy()) return busyToast(); if (ST.onBal != null) return toast("Remets d'abord le pot " + LET[ST.onBal] + " sur son support.");
  if (!ST.st.some((s) => s.plant != null)) toast("Aucun plant repiqué : seule la surface du sol évapore de l'eau.");
  look(ST.st.some((s) => s.plant != null) ? "plants" : "cal"); ST.dayRun = { left: min };
  log("info", "Le temps passe : +" + (min >= 1440 ? "1 jour" : Math.round(min / 60) + " h") + " (accéléré).", "day");
}
function emptyPot(i) {
  if (isBusy()) return busyToast(); const s = ST.st[i]; if (soilIn(s) + s.Vin < 0.05 && s.plant == null) return toast("Le pot " + LET[i] + " est déjà vide.");
  look("bin"); const P = X.pot[i], bin = TOOLS.bin.obj.position, wasOn = s.onBal, k = s.plant;
  if (wasOn) { s.onBal = false; ST.onBal = null; }
  go(P, [
    { pre: () => { s.lift = true; }, to: [P.position.x, 0.52, P.position.z], dur: 0.5, up: 0 },
    { to: [bin.x + 0.07, 0.3, bin.z], dur: 1.1, up: 0.05 },
    { to: [bin.x + 0.07, 0.3, bin.z], rot: [0, 0, 2.5], dur: 0.6, up: 0, at: () => { const m = s.ms + s.mc; if (m > 0) fall(gpos(P, [0, 0.08, 0]), new THREE.Vector3(bin.x, 0.02, bin.z), soilCol(m ? s.mc / m : 0, s.S / Math.max(1, satOf(s))), 12, 0.6); if (s.W > 1) ST.binPour = { t: 0.9, from: () => gpos(P, [0, 0.09, 0]) }; if (k != null) { const p = X.plant[k]; L.g.attach(p.grp); p.grp.visible = false; } } },
    { to: [bin.x + 0.07, 0.3, bin.z], dur: 0.9, up: 0, at: () => { Object.assign(s, newSt(i), { tm: s.tm, onBal: false, lift: true }); s.tm.run = false; s.tm.t = 0; if (k != null) { const p = X.plant[k], t = TOOLS["seed" + k]; p.grp.position.copy(t.home); p.grp.rotation.copy(t.homeRot); p.grp.visible = true; setTurgor(p, 1); ST.plantIn[k] = null; } ST.attempts++; renderTable(); } },
    { to: [bin.x + 0.07, 0.3, bin.z], rot: [0, 0, 0], dur: 0.4, up: 0 },
    { to: [STX[i], 0.52, STZ], dur: 1.2, up: 0.05 },
    Object.assign(homeOf("pot" + i), { dur: 0.6, up: 0, at: () => { s.lift = false; log("info", "Pot " + LET[i] + " vidé aux déchets (sol, eau" + (k != null ? ", plant" : "") + "), minuteur remis à zéro. Un nouveau plant attend sur le plateau. Essai nº " + ST.attempts + ".", "bin"); } }),
  ]);
}
function emptyCyl(i) {
  if (isBusy()) return busyToast(); const s = ST.st[i]; if (s.D < 0.5) return toast("L'éprouvette " + LET[i] + " est vide.");
  look("bin"); const C = X.C[i], x = STX[i];
  go(C, [
    { pre: () => { s.cylAway = true; }, to: [x, 0, STZ + 0.13], dur: 0.6, up: 0 },
    { to: [-0.56, 0.32, 0.16], dur: 1.2, up: 0.06 },
    { to: [-0.56, 0.32, 0.16], rot: [0, 0, 2.0], dur: 0.6, up: 0, at: () => { ST.binPour = { t: 1.0, from: () => gpos(C, [-(CYL_R + 0.003), 0.257, 0]), cyl: i }; } },
    { to: [-0.56, 0.32, 0.16], dur: 1.2, up: 0, at: () => { s.D = 0; } },
    { to: [-0.56, 0.32, 0.16], rot: [0, 0, 0], dur: 0.5, up: 0 },
    { to: [x, 0, STZ + 0.13], dur: 1.2, up: 0.06 },
    Object.assign(homeOf("cyl" + i), { dur: 0.6, up: 0, at: () => { s.cylAway = false; log("info", "Éprouvette " + LET[i] + " vidée.", "bin"); } }),
  ]);
}
function emptyE0() {
  if (isBusy()) return busyToast(); if (ST.e0 < 0.5) return toast("L'éprouvette de mesure est vide."); look("bin"); const E = X.E0;
  go(E, [{ to: [-0.56, 0.32, 0.16], dur: 1.4, up: 0.08 }, { to: [-0.56, 0.32, 0.16], rot: [0, 0, 2.0], dur: 0.6, up: 0, at: () => { ST.binPour = { t: 1.0, from: () => gpos(E, [-(CYL_R + 0.003), 0.257, 0]), e0: true }; } }, { to: [-0.56, 0.32, 0.16], dur: 1.1, up: 0, at: () => { ST.e0 = 0; } }, { to: [-0.56, 0.32, 0.16], rot: [0, 0, 0], dur: 0.5, up: 0 }, Object.assign(homeOf("e0"), { dur: 1.3, up: 0.08, at: () => log("info", "Éprouvette de mesure vidée.", "water") })]);
}
function doLid(type) { if (isBusy()) return busyToast(); capOn(TOOLS[type].obj.userData.cap); log("good", "Bocal refermé (" + JAR[type].n + ").", "bin"); }

/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o)), bi = ST.onBal;
  const holdSoil = (type) => I("⏬", "Verser (" + JAR[type].n + ") dans le pot sur la balance", null, { hold: true, start: () => startSoilPour(type), stop: stopSoilPour, on: () => !!(ST.sFlow && ST.sFlow.on), s: "maintenir · ≈ 25 g/s" });
  const soilMenu = (type) => { holdSoil(type); I("🥄", "Grande cuillère ≈ 20 g", () => scoop(type, 20, "Grande cuillère")); I("🥄", "Petite cuillère ≈ 5 g", () => scoop(type, 5, "Petite cuillère")); I("🤏", "Pincée ≈ 1 g", () => scoop(type, 1, "Pincée")); };
  if (JAR[name]) { if (bi == null) { I("⚖", "Pose d'abord un pot vide sur la balance", () => toast("Clique sur un pot : « Poser sur la balance ».")); } else soilMenu(name); if (TOOLS[name].obj.userData.cap.userData.off) I("🔒", "Revisser le bouchon", () => doLid(name)); }
  if (name === "spoon") { if (bi == null) I("⚖", "Pose d'abord un pot sur la balance", () => toast("Clique sur un pot : « Poser sur la balance »."));
    else { for (const t of ["sable", "argile"]) { I("🥄", "Grande cuillère (" + JAR[t].n + ")", () => scoop(t, 20, "Grande cuillère")); I("🥄", "Petite cuillère (" + JAR[t].t + ")", () => scoop(t, 5, "Petite cuillère")); I("🤏", "Pincée (" + JAR[t].t + ")", () => scoop(t, 1, "Pincée")); } I("🤏", "Retirer une pincée → déchets", doPinchOut); } }
  if (name === "tare") I("⏺", "Tarer la balance", doTare, { s: "met l'afficheur à zéro" });
  if (/^pot\d$/.test(name)) { const i = +name[3], s = ST.st[i], has = soilIn(s) > 0.05;
    if (s.onBal) { I("↩", "Remettre sur son support (entonnoir " + LET[i] + ")", () => potToSup(i)); if (has) { I("📝", "Noter la masse affichée", () => record(i), { s: g1(shown()) + " g" }); if (s.plant != null && s.Vin > 0) I("🥀", "Plante fanée : noter m₂", () => record(i, "m2")); I("🤏", "Retirer une pincée → déchets", doPinchOut); } }
    else {
      if (has) I("⚖", s.Vin === 0 ? "Peser le pot entier (m₀)" : ST.simT - s.tPour < 720 ? "Peser le pot égoutté (m₁)" : "Peser le pot (suivi du jour " + dayNo() + ")", () => doWeigh(i));
      if (s.plant != null && s.Vin > 0) I("🥀", "Plante fanée : peser m₂", () => doWeigh(i, "m2"), { s: "à toi d'en juger" });
      if (!has || s.Vin === 0) I("⚖", has ? "Poser sur la balance (ajuster le sol)" : "Poser le pot vide sur la balance", () => potToBal(i));
      if (has && s.plant == null && freeSeed() != null) I("🌱", "Repiquer un plant de haricot", () => doPlant(freeSeed(), i));
      if (ST.e0 > 0.5 && has) I("💧", "Arroser avec l'éprouvette (" + Math.round(ST.e0) + " mL)", () => doPourWater(i));
    }
    I("🔍", ST.mol[i] ? "Zoom : revenir aux grains" : "Zoom : niveau moléculaire", () => { ST.mol[i] = !ST.mol[i]; ST.zoomOn = true; });
    if (has || s.plant != null) I("🗑", "Vider le pot aux déchets", () => emptyPot(i), { d: true }); }
  if (/^seed\d$/.test(name)) { const k = +name[4]; ST.st.forEach((s, i) => { if (s.plant == null && soilIn(s) > 50) I("🌱", "Repiquer dans le pot " + LET[i], () => doPlant(k, i)); }); if (!items.length) I("🌱", "Mets d'abord le sol dans un pot", () => toast("Un plant se repique dans un pot déjà rempli de sol.")); }
  if (/^cyl\d$/.test(name)) { const i = +name[3], s = ST.st[i]; if (s.tm.run && s.Vin > 0) I("⏹", "Dernière goutte : arrêter le minuteur " + LET[i], () => doTimer(i, "stop"), { s: "note t₂" }); I("👁", "Lire le volume recueilli", () => doRead(i), { s: "V_g" }); if (s.D > 0.5) I("🗑", "Vider l'éprouvette", () => emptyCyl(i), { d: true }); }
  if (/^tim\d$/.test(name)) { const i = +name[3], t = ST.st[i].tm; I(t.run ? "⏹" : "▶", t.run ? (ST.st[i].Vin > 0 ? "STOP : dernière goutte (t₂)" : "STOP (arrêter)") : "START (démarrer)", () => doTimer(i, t.run ? "stop" : "start")); if (t.t > 0 && !t.run) I("↺", "RAZ (remettre à zéro)", () => doTimer(i, "raz")); }
  if (name === "wash" || name === "e0") { I("💧", "Remplir l'éprouvette de mesure", null, { hold: true, s: "maintenir" }); I("💧", "+10 mL", () => addWater(10)); I("💧", "+1 mL", () => addWater(1)); if (name === "e0" && ST.e0 > 0.5) { ST.st.forEach((s, i) => I("⬇", "Arroser le pot " + LET[i], () => doPourWater(i), { s: soilIn(s) > 1 ? g1(soilIn(s)) + " g de sol" : "pot vide" })); I("🗑", "Vider l'éprouvette", emptyE0, { d: true }); } }
  if (name === "cal") { I("☀", "Laisser passer 1 jour", () => doDay(1440), { s: "accéléré" }); I("🕕", "Laisser passer 6 h", () => doDay(360)); }
  if (name === "bin") I("🗑", "Les sols, plants et eau usés vont ici", () => toast("Clique sur un pot ou une éprouvette pour le vider."));
  return items;
}
const NAMES = { sable: "Sable séché à l'étuve", argile: "Argile séchée à l'étuve", argair: "Argile séchée à l'air", spoon: "Cuillère-spatule", tare: "Balance", wash: "Pissette", e0: "Éprouvette de mesure", cal: "Calendrier", bin: "Déchets", seed0: "Plant de haricot", seed1: "Plant de haricot" };
const INFO = {
  sable: "<b>Sable séché à l'étuve (105 °C)</b> : gros grains (0,05 – 2 mm), gros pores ; plus aucune eau, même hygroscopique. Pot A.",
  argile: "<b>Argile séchée à l'étuve (105 °C)</b> : particules très fines (< 2 µm), chargées négativement, pores minuscules ; plus aucune eau. Pot B.",
  argair: "<b>Argile séchée à l'air</b> : paraît sèche mais garde ≈ 6 % d'eau collée aux particules (eau hygroscopique). Piège : m₀ ne serait pas la masse du sol sec.",
  spoon: "<b>Cuillère-spatule</b> : ajuste la masse de sol après le versement (grande ≈ 20 g, petite ≈ 5 g, pincée ≈ 1 g).",
  tare: "<b>Balance (0,1 g)</b> : TARE avec le pot vide pour peser 300 g de sol ; TARE à vide avant de peser le pot entier (m₀, m₁, m₂).",
  wash: "<b>Pissette d'eau</b> : remplit l'éprouvette de mesure jusqu'à 200 mL.",
  e0: "<b>Éprouvette de mesure 250 mL</b> : 200 mL d'eau pour chaque pot, lecture au bas du ménisque.",
  cal: "<b>Calendrier</b> : fait passer le temps (+1 jour, +6 h, accéléré) pour que la plante consomme l'eau du sol.",
  bin: "<b>Bac à déchets</b> : sols mouillés, plants, eau usée ; on ne remet jamais un sol dans son bocal.",
  seed0: "<b>Plant de haricot</b> (≈ 6 g avec sa motte) : il puise l'eau capillaire par ses poils absorbants ; il fane quand il ne reste que l'eau hygroscopique.",
};
INFO.seed1 = INFO.seed0;
["A", "B"].forEach((L3, i) => {
  NAMES["pot" + i] = "Pot " + L3; NAMES["cyl" + i] = "Éprouvette " + L3; NAMES["tim" + i] = "Minuteur " + L3;
  INFO["pot" + i] = "<b>Pot " + L3 + " (" + (i ? "argile" : "sable") + ")</b> : pot percé, toile au fond ; on le pèse sec (m₀), égoutté (m₁) puis quand la plante est fanée (m₂).";
  INFO["cyl" + i] = "<b>Éprouvette " + L3 + "</b> : recueille l'<b>eau de gravité</b> qui traverse le sol : V_g (1 mL = 1 g).";
  INFO["tim" + i] = "<b>Minuteur " + L3 + "</b> : démarre à l'arrosage ; t₁ (première goutte) est noté seul ; arrête-le à la dernière goutte (t₂).";
});
function showTip(name, x, y) {
  let t = $("#tip"); if (!t) { t = document.createElement("div"); t.id = "tip"; t.className = "tip"; document.body.append(t); }
  if (!name || !INFO[name] || !$("#menu").hidden || $("#overlay").hidden === false) { t.hidden = true; return; }
  if (t.dataset.n !== name) { t.dataset.n = name; t.innerHTML = INFO[name]; }
  t.hidden = false; const r = t.getBoundingClientRect(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  t.style.left = lim(x + 16, 8, window.innerWidth - r.width - 8) + "px"; t.style.top = lim(y + 18, 8, window.innerHeight - r.height - 8) + "px";
}
const HELP_KEY = { tare: 0, sable: 1, argile: 1, argair: 1, spoon: 2, seed0: 3, seed1: 3, pot0: 4, pot1: 4, cyl0: 4, cyl1: 4, tim0: 5, tim1: 5, e0: 6, wash: 7, cal: 8, bin: 10 };
// un plant repiqué fait partie de son pot : un clic dessus ouvre le menu du pot
const resolveName = (n) => { if (n && /^seed\d$/.test(n) && ST.plantIn[+n[4]] != null) return "pot" + ST.plantIn[+n[4]]; return n; };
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

/* ------------------------------------------------------------ zoom microscopique : une bulle par pot, d'après l'état réel
   Grains tirés une fois (sable : une dizaine de gros grains ; argile : ~150 fines particules) ; pour chaque point, distances
   au grain le plus proche (d1) et au deuxième (d2). Pellicule hygroscopique : d1 < épaisseur ; eau capillaire : d1 + d2 petit
   (pores fins et contacts entre grains) ; eau de gravité : gros pores, remplis par le haut à l'arrosage, vidés par le haut
   à l'égouttage. */
const ZN = 128;
function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const ZP = {};
function zPattern(clay) {
  const k = clay ? "c" : "s"; if (ZP[k]) return ZP[k];
  const r = rng(clay ? 7 : 3), G = [];
  if (!clay) for (let n = 0; n < 2000 && G.length < 12; n++) { const g = { x: r() * 1.1 - 0.05, y: r() * 1.1 - 0.05, r: 0.13 + r() * 0.06 }; if (G.every((h) => Math.hypot(h.x - g.x, h.y - g.y) > (h.r + g.r) * 0.95)) G.push(g); }
  else for (let n = 0; n < 9000 && G.length < 160; n++) { const g = { x: r() * 1.04 - 0.02, y: r() * 1.04 - 0.02, r: 0.026 + r() * 0.018 }; if (G.every((h) => Math.hypot(h.x - g.x, h.y - g.y) > (h.r + g.r) * 0.92)) G.push(g); }
  const d1 = new Float32Array(ZN * ZN), d2 = new Float32Array(ZN * ZN), big = [];
  for (let y = 0; y < ZN; y++) for (let x = 0; x < ZN; x++) { const px = (x + 0.5) / ZN, py = (y + 0.5) / ZN; let a = 9, b = 9; for (const g of G) { const d = Math.hypot(px - g.x, py - g.y) - g.r; if (d < a) { b = a; a = d; } else if (d < b) b = d; } d1[y * ZN + x] = a; d2[y * ZN + x] = b; if (a > (clay ? 0.03 : 0.06) && Math.hypot(px - 0.5, py - 0.5) < 0.42) big.push([px, py]); }
  const rb = rng(11), pick = []; for (let n = 0; n < 9 && big.length; n++) pick.push(big[(rb() * big.length) | 0]);
  return (ZP[k] = { G, d1, d2, big: pick, clay });
}
function zState(s) {
  const wp = wpOf(s), fc = fcOf(s), sat = satOf(s), S = s.S;
  return { film: wp > 0 ? clamp(S / wp, 0, 1) : 0, cap: fc > wp ? clamp((Math.min(S, fc) - wp) / (fc - wp), 0, 1) : 0, grav: sat > fc ? clamp((S - fc) / (sat - fc), 0, 1) : 0, front: s.W > 0.5 ? clamp(S / Math.max(1, sat), 0.04, 1) : -1 };
}
function zImage(Z, st, cv) {
  const x = cv.getContext("2d"), im = x.createImageData(ZN, ZN), D = im.data, hf = 0.006 + 0.012 * st.film, hc = 2 * hf + (Z.clay ? 0.04 : 0.065) * st.cap;
  for (let k = 0; k < ZN * ZN; k++) {
    const a = Z.d1[k], b = Z.d2[k], yy = Math.floor(k / ZN) / ZN; let c;
    if (a < 0) { const e = clamp(-a / 0.025, 0, 1); c = Z.clay ? [128 + 44 * e, 72 + 32 * e, 50 + 24 * e] : [186 + 38 * e, 148 + 44 * e, 90 + 40 * e]; }
    else if (st.film > 0.02 && a < hf) c = [28, 84, 196];
    else if (st.cap > 0.01 && a + b < hc) c = [72, 142, 232];
    else if (st.front >= 0 ? yy < st.front : st.grav > 0.01 && yy > 1 - st.grav) c = [156, 206, 250];
    else c = [247, 244, 236];
    D[k * 4] = c[0]; D[k * 4 + 1] = c[1]; D[k * 4 + 2] = c[2]; D[k * 4 + 3] = 255;
  }
  x.putImageData(im, 0, 0);
}
function zCaption(s) {
  const m = s.ms + s.mc; if (m < 1) return ["vide", "Pot vide", "Verse le sol pour voir les grains."];
  const wp = wpOf(s), fc = fcOf(s), S = s.S;
  if (s.W > 0.5) return ["grav", "Arrosage : saturation", "L'eau entre par le haut et chasse l'air des pores."];
  if (S > fc + 0.8 && s.qd > 0.02) return ["grav", "Eau de gravité", "Elle descend dans les gros pores (> 8 µm) et sort par le fond : P > F."];
  if (S > fc + 0.8) return ["grav", "Sol gorgé d'eau", "L'eau de gravité occupe encore les gros pores."];
  if (S >= fc - 1) return ["cap", "Capacité au champ", "Égouttage fini : il reste l'eau capillaire (pores fins, F > P) et l'eau hygroscopique."];
  if (S > wp + 0.6) return ["cap", s.plant != null ? "La plante puise l'eau capillaire" : "Le sol sèche", s.plant != null ? "Les poils absorbants aspirent l'eau des pores fins : c'est l'eau utilisable." : "L'eau capillaire s'évapore par la surface."];
  if (S > 0.2) return ["hyg", s.Vin > 0 ? "Point de flétrissement" : "Sol séché à l'air", s.Vin > 0 ? "Il ne reste que l'eau hygroscopique, collée aux grains (F ≫ P) : inutilisable." : "Il paraît sec mais garde une pellicule d'eau hygroscopique !"];
  return ["sec", "Sol séché à l'étuve", "Plus aucune eau : seulement des grains et de l'air."];
}
function drawZoom(i, now) {
  const s = ST.st[i], cv = $("#zc" + i); if (!cv) return; const ctx = cv.getContext("2d"), dpr = cv.width / 250;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, 250, 210);
  const m = s.ms + s.mc, Z = zPattern(m > 0 && s.mc / m > 0.5), st = zState(s), key = (Z.clay ? "c" : "s") + [st.film, st.cap, st.grav, st.front].map((v) => v.toFixed(2)).join("|") + (m > 0);
  if (!s.zImg) { s.zImg = document.createElement("canvas"); s.zImg.width = s.zImg.height = ZN; }
  if (key !== s.zk) { s.zk = key; if (m > 0) zImage(Z, st, s.zImg); }
  const cx = 104, cy = 105, R = 98, t = now / 1000;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = "#f7f4ec"; ctx.fillRect(0, 0, 210, 210);
  if (ST.mol[i]) drawMol(ctx, s, st, t, cx, cy, R);
  else if (m > 0) {
    ctx.imageSmoothingEnabled = true; ctx.drawImage(s.zImg, cx - R, cy - R, 2 * R, 2 * R);
    // gouttes d'eau de gravité qui descendent pendant l'égouttage
    if (s.qd > 0.02 && st.grav > 0.01) { ctx.fillStyle = "rgba(30,90,200,.85)"; Z.big.forEach((p, k) => { const f = (t * 0.35 + k * 0.17) % 1, X0 = cx - R + p[0] * 2 * R, Y0 = cy - R + p[1] * 2 * R + (f - 0.5) * 34; ctx.globalAlpha = Math.sin(f * Math.PI); ctx.beginPath(); ctx.moveTo(X0, Y0 + 7); ctx.quadraticCurveTo(X0 + 4, Y0 + 1, X0, Y0 - 4); ctx.quadraticCurveTo(X0 - 4, Y0 + 1, X0, Y0 + 7); ctx.fill(); }); ctx.globalAlpha = 1; }
    // poil absorbant du plant
    if (s.plant != null) {
      ctx.lineCap = "round"; ctx.strokeStyle = "#a88d5c"; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(cx + R + 4, cy - 40); ctx.quadraticCurveTo(cx + 40, cy - 20, cx + 8, cy + 6); ctx.stroke();
      ctx.strokeStyle = "#f3e7c9"; ctx.lineWidth = 8; ctx.stroke();
      const pull = st.cap > 0.02 && s.turg > 0.05 && s.Vin > 0;
      if (pull) { ctx.fillStyle = "#1f5fc8"; for (let k = 0; k < 4; k++) { const f = (t * 0.6 + k * 0.25) % 1, a = k * 1.4 + 0.6, X0 = cx + 8 + Math.cos(a) * 34 * (1 - f), Y0 = cy + 6 + Math.sin(a) * 34 * (1 - f); ctx.globalAlpha = 0.25 + 0.75 * Math.sin(f * Math.PI); ctx.beginPath(); ctx.arc(X0, Y0, 3, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
      ctx.fillStyle = "#3b2f1d"; ctx.font = "700 10px Atkinson Hyperlegible, Arial"; ctx.fillText("poil absorbant", cx - 4, cy - 46);
    }
  }
  ctx.restore();
  ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  // forces sur une goutte (comme la colonne « nature des forces » du document)
  const cap = zCaption(s), mode = cap[0];
  if (!ST.mol[i] && (mode === "grav" || mode === "cap" || mode === "hyg")) {
    const fx = 18, fy = 26, F = mode === "grav" ? 8 : mode === "cap" ? 20 : 28; ctx.fillStyle = "rgba(10,15,24,.72)"; ctx.beginPath(); ctx.arc(fx, fy + 4, 19, 0, 7); ctx.fill();
    ctx.fillStyle = "#6fb3ff"; ctx.beginPath(); ctx.arc(fx, fy + 4, 4.5, 0, 7); ctx.fill();
    const arrow = (y1, y2, col, lab) => { ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx + (lab === "P" ? 6 : -6), y1); ctx.lineTo(fx + (lab === "P" ? 6 : -6), y2); ctx.stroke(); const d = Math.sign(y2 - y1); ctx.beginPath(); ctx.moveTo(fx + (lab === "P" ? 6 : -6), y2); ctx.lineTo(fx + (lab === "P" ? 3 : -9), y2 - 4 * d); ctx.lineTo(fx + (lab === "P" ? 9 : -3), y2 - 4 * d); ctx.fill(); ctx.font = "700 9px Arial"; ctx.fillText(lab, fx + (lab === "P" ? 10 : -16), (y1 + y2) / 2 + 3); };
    arrow(fy + 6, fy + 18, "#ff9b8a", "P"); arrow(fy + 2, Math.max(6, fy + 2 - F), "#ffd36b", "F");
  }
  // jauge : saturation, capacité au champ (CC), point de flétrissement (PF)
  const sat = satOf(s), fc = fcOf(s), wp = wpOf(s), gx = 230, gy0 = 196, gy1 = 16, hy = (v) => gy0 - (gy0 - gy1) * clamp(v / Math.max(1, sat), 0, 1);
  ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(gx, gy1, 12, gy0 - gy1);
  if (m > 0) {
    const segs = [[0, wp, "#1c54c4"], [wp, fc, "#488ee8"], [fc, sat, "#9ccef9"]]; segs.forEach(([a, b, c]) => { const top = Math.min(b, s.S); if (top > a) { ctx.fillStyle = c; ctx.fillRect(gx, hy(top), 12, hy(a) - hy(top)); } });
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1; ctx.font = "700 9px Arial"; ctx.fillStyle = "#cfd6e0";
    [[sat, "sat."], [fc, "CC"], [wp, "PF"]].forEach(([v, l]) => { const y = hy(v); ctx.beginPath(); ctx.moveTo(gx - 2, y); ctx.lineTo(gx + 14, y); ctx.stroke(); ctx.textAlign = "right"; ctx.fillText(l, gx - 4, y + 3); ctx.textAlign = "left"; });
  }
  ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.strokeRect(gx + 0.5, gy1 + 0.5, 11, gy0 - gy1 - 1);
  // légende et état
  const box = $("#zb" + i); if (box) { const bt = box.querySelector(".bt"), bd = box.querySelector(".bd"); const key2 = cap.join("|") + ST.mol[i]; if (box.dataset.k !== key2) { if (box.dataset.k && box.dataset.k.split("|")[1] !== cap[1]) { box.classList.remove("flash"); void box.offsetWidth; box.classList.add("flash"); } box.dataset.k = key2; bt.className = "bt " + cap[0]; bt.textContent = ST.mol[i] ? "Niveau moléculaire" : cap[1]; bd.textContent = ST.mol[i] ? (st.film > 0.02 ? "Les molécules d'eau (H tourné vers les charges −) collent en couches à la surface des particules : eau hygroscopique." : "Sol sec : aucune molécule d'eau sur la surface des particules.") : cap[2]; } }
}
function drawMol(ctx, s, st, t, cx, cy, R) {
  const clay = s.mc >= s.ms, y0 = cy + 46;
  ctx.fillStyle = clay ? "#9b6a4e" : "#d9b77a"; ctx.fillRect(cx - R, y0, 2 * R, R);
  ctx.fillStyle = clay ? "#7a4a33" : "#b8945a"; ctx.fillRect(cx - R, y0, 2 * R, 3);
  ctx.fillStyle = "#fff"; ctx.font = "700 13px Arial"; for (let x = cx - R + 12; x < cx + R; x += 20) ctx.fillText("−", x, y0 + 16);
  const pill = (txt, x, y) => { ctx.font = "700 9.5px Arial"; const w = ctx.measureText(txt).width + 10; ctx.fillStyle = "rgba(10,15,24,.78)"; ctx.beginPath(); ctx.rect(x - w / 2, y - 9, w, 13); ctx.fill(); ctx.fillStyle = "#f4f7fb"; ctx.textAlign = "center"; ctx.fillText(txt, x, y + 1); ctx.textAlign = "left"; };
  const mol = (x, y, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = "#f2f4f7"; ctx.strokeStyle = "#7d8a99"; ctx.lineWidth = 0.8; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.arc(s2 * 5.4, 4.2, 3.2, 0, 7); ctx.fill(); ctx.stroke(); } ctx.fillStyle = "#d8372b"; ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, 7); ctx.fill(); ctx.restore(); };
  const layers = st.film > 0.02 ? 1 + Math.round(2 * st.film) : 0;
  for (let L2 = 0; L2 < layers; L2++) for (let x = cx - R + 10 + (L2 % 2) * 9; x < cx + R - 6; x += 18) mol(x + Math.sin(t * 3 + x) * 0.5, y0 - 8 - L2 * 14, Math.sin(x * 0.7) * 0.12);
  const free = Math.round(22 * st.cap + 26 * st.grav); const r = rng(5);
  for (let k = 0; k < free; k++) { const bx = cx - R + 22 + r() * (2 * R - 44), by = cy - 58 + r() * 34, ph = r() * 6; mol(bx + Math.sin(t * 1.3 + ph) * 6, by + Math.cos(t * 1.1 + ph) * 5, t * (0.6 + r()) + ph); }
  pill(clay ? "particule d'argile (charges −)" : "grain de sable (charges −)", cx, y0 + 22);
  if (layers) pill("eau hygroscopique fixée (F ≫ P)", cx, y0 - 8 - (layers - 1) * 14 - 16);
  if (free) pill(st.grav > 0.01 ? "eau libre (gravité)" : "eau libre (capillaire)", cx, cy - 74);
}
function buildZoom() {
  const z = document.createElement("div"); z.id = "zoom"; z.hidden = true;
  z.innerHTML = [0, 1].map((i) => `<div class="bub" id="zb${i}" title="Clique : niveau moléculaire"><div class="bh"><span>Zoom · pot ${LET[i]}</span><i>${i ? "argile" : "sable"}</i></div><canvas id="zc${i}" width="${Math.round(250 * Math.min(2, window.devicePixelRatio || 1))}" height="${Math.round(210 * Math.min(2, window.devicePixelRatio || 1))}"></canvas><div class="bt"></div><div class="bd"></div></div>`).join("");
  document.body.append(z);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.id = "zlines"; svg.innerHTML = '<line id="zl0"/><line id="zl1"/>'; document.body.append(svg);
  [0, 1].forEach((i) => { $("#zb" + i).onclick = () => { ST.mol[i] = !ST.mol[i]; if (ST.mol[i]) once("mol", "info", "Zoom au niveau moléculaire.", "mol"); }; });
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
// turgescence du plant : 1 = feuilles étalées, 0 = fané (feuilles pendantes, tige courbée, jaunissement)
function setTurgor(p, tg) { const dr = 1 - clamp(tg, 0, 1); if (p.dr === dr) return; p.dr = dr; p.up.rotation.z = dr * 0.55; p.lv.forEach((l) => { l.d.rotation.z = 0.12 - dr * 1.35; }); setCol(p.leafM, new THREE.Color(0x4f9a3a).lerp(new THREE.Color(0x9a9a45), dr * 0.7)); }

function tick(dt) {
  /*maj-positions*/ L.g.updateMatrixWorld(); // positions à jour pour les filets, même sans nouvelle image
  /*legende-tick*/ try { legendTick(); } catch (e) { console.error(e); }
  /*liquide-vif*/ if (window.__LIQS) { for (const m of window.__LIQS) m.emissive.copy(m.color).multiplyScalar(0.45); if (!window.__liqRO) { window.__liqRO = 1; L.scene.traverse((o) => { if (o.material && window.__LIQS.includes(o.material) && o.renderOrder < 3.5) o.renderOrder = 3.5; }); } }
  if ($("#overlay").hidden === false) return;
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt);
  /*camera-suivi*/ if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q[0] && ST.q[0].obj && !L.tw && !CAM_FIX.has(camFocus)) { const wp = new THREE.Vector3(); ST.q[0].obj.getWorldPosition(wp); wp.y -= 0.03; const d = wp.sub(L.ctl.target).multiplyScalar(Math.min(1, dt * 3)); L.ctl.target.add(d); L.cam.position.add(d); } if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); } // fin du geste : la caméra revient sur la vue de l'action en cours
  // temps de l'expérience : accéléré (minutes) ; une journée passe en ≈ 2,4 s ; pendant qu'on verse l'eau, le temps n'est pas accéléré
  let dtm = (dt * (ST.wPour ? 1 : ST.acc)) / 60;
  if (ST.dayRun) { dtm = Math.min(ST.dayRun.left, (1440 * dt) / 2.4); ST.dayRun.left -= dtm; if (ST.dayRun.left <= 1e-6) { ST.dayRun = null; toast("Jour " + dayNo() + " · " + hhmm() + " : pèse les pots et observe les feuilles.", ""); } }
  ST.simT += dtm;
  ST.st.forEach((s, i) => { if (s.tm.run) s.tm.t += dtm; const txt = clk(Math.min(s.tm.t, 5999.98)); if (txt !== s.tm.shown) { s.tm.shown = txt; X.tlcd[i].set(txt, ""); } });
  { const txt = "J" + dayNo() + " " + hhmm(); if (txt !== ST.calTxt) { ST.calTxt = txt; X.calLcd.set(txt, ""); } }
  // arrosage d'un pot avec l'éprouvette de mesure
  if (ST.wPour) { const P = ST.wPour, s = ST.st[P.i], dv = Math.min(P.left, window.__fast ? P.left : P.rate * dt); P.left -= dv; ST.e0 = Math.max(0, ST.e0 - dv); s.Vin += dv; s.W += dv; const tp = gpos(X.pot[P.i], [0, POT_IN + potH(soilVol(s) + s.W) + 0.004, 0]); arcPour(X.arcE, gpos(X.E0, [-(CYL_R + 0.003), 0.258, 0]), tp, 0.0048, 0.2); if (P.left <= 0.01) { ST.wPour = null; X.arcE.visible = false; } } else X.arcE.visible = false;
  // infiltration, égouttage, évapotranspiration, aspect de chaque pot
  ST.st.forEach((s, i) => {
    const fc = fcOf(s), wp = wpOf(s), sat = satOf(s), tau = tauOf(s.ms, s.mc), ti = 0.45 * tau, td = 0.55 * tau, onSup = !s.onBal && !s.lift;
    const n = Math.max(1, Math.ceil(dtm / Math.min(0.02, ti / 4))), h = dtm / n; let qd = 0, dD = 0;
    if (s.ms + s.mc > 0.5) for (let k = 0; k < n; k++) { qd = drainStep(s, fc, sat, ti, td, h); dD += qd * h; }
    else if (s.W > 0) { dD = s.W; s.W = 0; }
    if (onSup && !s.cylAway) s.D += dD; else s.lostDrip += dD;
    s.qd = dD / Math.max(1e-9, dtm);
    // évapotranspiration (g/jour) : le plant puise l'eau capillaire, la surface évapore un peu
    if (s.ms + s.mc > 0.5) {
      const fP = s.plant != null && fc > wp ? clamp((s.S - wp) / (0.08 * (fc - wp)), 0, 1) : 0, fE = fc > 0 ? clamp(s.S / fc, 0, 1) * (s.S > 0.35 * wp ? 1 : 0.15) : 0;
      let loss = ((ET_MAX * fP + EV_MAX * fE) * dtm) / 1440; if (s.W > 0) { const e = Math.min(s.W, loss); s.W -= e; loss -= e; } s.S = Math.max(0, s.S - loss);
    }
    if (s.plant != null) { const tg = fc > wp ? clamp((s.S - wp) / (0.25 * (fc - wp)), 0, 1) : 1; s.turg += clamp(tg - s.turg, -dtm / 720, dtm / 720); setTurgor(X.plant[s.plant], s.turg); }
    const vs = soilVol(s); if (vs + s.W > POT_CAP) { const ex = vs + s.W - POT_CAP; s.W -= ex; s.spill += ex; once("over" + i, "bad", "Le pot " + LET[i] + " déborde : " + Math.round(s.spill) + " mL perdus.", "overflow"); }
    if (s.D > CYL_CAP) { s.spill += s.D - CYL_CAP; s.D = CYL_CAP; }
    if (s.t1 == null && s.Vin > 0 && s.D >= 0.05) { const since = s.tPour == null ? 0 : ST.simT - s.tPour; s.t1 = s.tm.run || s.tm.t > 0 ? s.tm.t : since; s.t1since = since; s.dropChip = 4; log("info", "Première goutte du pot " + LET[i] + " dans l'éprouvette : t₁ = " + fmt(s.t1, 2) + " min, noté dans le tableau. C'est l'eau de gravité.", "gravity"); toast("Pot " + LET[i] + " : première goutte (t₁ = " + fmt(s.t1, 2) + " min)", "good"); showTable(); renderTable(); if (ST.guide && !ST.demo) look("cyl" + i); }
    if (s.dropChip > 0) s.dropChip -= dt;
    // aspect : sol (couleur selon argile et humidité), eau en surface, gouttes ou filet, eau recueillie
    const m = s.ms + s.mc, soil = X.soil[i], pond = X.pond[i], hs = potH(vs);
    if (m > 0.3) { soil.visible = true; setFrustum(soil, 0, hs); setCol(soil.material, soilCol(s.mc / m, sat > 0 ? s.S / sat : 0)); } else soil.visible = false;
    if (s.W > 0.3) { pond.visible = true; setFrustum(pond, hs, potH(vs + s.W)); setCol(pond.material, new THREE.Color(0x9cc4e8).lerp(soilCol(m ? s.mc / m : 0, 1), m > 0 ? 0.3 : 0)); } else pond.visible = false;
    if (s.plant != null) { const p = X.plant[s.plant].grp; if (p.parent === X.pot[i]) p.position.set(0, POT_IN + hs - 0.014, 0); }
    const tipY = FUN_Y, liqY = CYL_Y0 + cylH(s.D), cl = X.C[i].userData.liq, tgtY = s.cylAway ? 0.012 : liqY, x = STX[i];
    const dps = onSup ? (s.qd * (ST.dayRun ? 600 : ST.acc)) / 60 / 0.05 : 0; // gouttes par seconde à l'écran (goutte ≈ 0,05 mL)
    if (dps > 7) { X.drop[i].visible = false; const st = X.strm[i]; st.visible = true; st.scale.y = Math.max(0.001, tipY - tgtY); st.position.set(x, (tipY + tgtY) / 2, STZ); }
    else { X.strm[i].visible = false; const dr = X.drop[i]; if (s.fallT > 0) { s.fallT -= dt; const f = 1 - s.fallT / 0.25; dr.visible = true; dr.scale.setScalar(1); dr.position.set(x, lerp(tipY - 0.002, tgtY, f * f), STZ); } else if (dps > 0.004) { s.ph += dt * dps; dr.visible = true; dr.scale.setScalar(0.35 + 0.65 * Math.min(1, s.ph)); dr.position.set(x, tipY - 0.002, STZ); if (s.ph >= 1) { s.ph -= 1; s.fallT = 0.25; } } else dr.visible = false; }
    if (s.D > 0.2) { const hh = cylH(s.D); cl.visible = true; cl.scale.y = hh; cl.position.y = CYL_Y0 + hh / 2; } else cl.visible = false;
  });
  // pissette → éprouvette de mesure (jet), éprouvette de mesure
  const wsh = TOOLS.wash.obj;
  if (ST.pouring) { if (!ST.busy) { ST.e0 = Math.min(CYL_CAP, ST.e0 + 25 * dt); if (ST.addTo != null && ST.e0 >= ST.addTo) { ST.e0 = ST.addTo; stopPour(); } if (ST.pouring) { ST.sqT += dt; const sq = 1 - 0.07 * Math.min(1, ST.sqT * 4); wsh.scale.set(sq, 1, sq); const a = gpos(wsh, [-0.06, 0.206, 0]), nn = gpos(wsh, [-0.075, 0.192, 0]).sub(a).normalize(); arcPour(X.arcW, a, new THREE.Vector3(0.62, CYL_Y0 + cylH(ST.e0), -0.02), 0.0016, 0.4, nn); } } }
  else if (ST.washT > 0) { ST.washT -= dt; if (ST.washT <= 0 && !ST.busy) go(wsh, [Object.assign(homeOf("wash"), { dur: 0.6, up: 0.06 })]); }
  { const cl = X.E0.userData.liq; if (ST.e0 > 0.2) { const hh = cylH(ST.e0); cl.visible = true; cl.scale.y = hh; cl.position.y = CYL_Y0 + hh / 2; } else cl.visible = false; }
  // vidage vers le bac
  if (ST.binPour) { const B = ST.binPour; B.t -= dt; arcPour(X.arcBin, B.from(), new THREE.Vector3(TOOLS.bin.obj.position.x, 0.02, TOOLS.bin.obj.position.z), 0.003, 0.15); if (B.cyl != null) ST.st[B.cyl].D = Math.max(0, ST.st[B.cyl].D - 200 * dt); if (B.e0) ST.e0 = Math.max(0, ST.e0 - 250 * dt); if (B.t <= 0) { ST.binPour = null; X.arcBin.visible = false; } } else X.arcBin.visible = false;
  // versement maintenu depuis un bocal de sol, dans le pot posé sur la balance
  if (ST.sFlow) { const F = ST.sFlow, j = TOOLS[F.type].obj, b = BAL_P, s = ST.st[F.i];
    if (F.on && F.ready && s.onBal) { F.k = Math.min(1, F.k + dt * 2.5); const dm = 25 * F.k * dt * (0.85 + Math.random() * 0.3); addSoil(F.i, F.type, dm);
      const top = soilTop(F.i); setCol(X.arcS.material, new THREE.Color(F.type === "sable" ? SOIL.sable.dry : SOIL.argile.dry)); arcPour(X.arcS, gpos(j, [0.037, 0.12, 0]), new THREE.Vector3(b[0] + 0.006, top.y + 0.002, b[2]), 0.0026 + 0.002 * F.k, 0.15);
      F.gT -= dt; if (F.gT <= 0 && !ST.fall) { F.gT = 0.35; fall(gpos(j, [0.037, 0.12, 0]), top, new THREE.Color(F.type === "sable" ? SOIL.sable.dry : SOIL.argile.dry), 6, 0.35); } }
    else { X.arcS.visible = false; F.k = 0; }
    if (!F.on && F.ready && !F.back) { F.idle -= dt; if (F.idle <= 0 && !ST.q.length) { F.back = true; go(j, [{ to: [b[0] - 0.125, 0.33, b[2]], rot: [0, 0, 0], dur: 0.5, up: 0 }, Object.assign(homeOf(F.type), { dur: 0.8, up: 0.05, at: () => { ST.sFlow = null; } })]); } }
    if (!F.on && !F.ready && !ST.q.length) { F.ready = true; F.idle = 0; }
  } else X.arcS.visible = false;
  // grains qui tombent
  if (ST.fall) { const F = ST.fall; F.t += dt; X.fallP.visible = true; X.fallP.children.forEach((p, i) => { const tt = (F.t - (i * F.dur * 0.5) / F.n) / (F.dur * 0.6); p.visible = i < F.n && tt > 0 && tt < 1; if (p.visible) p.position.set(lerp(F.a.x, F.b.x + ((i % 3) - 1) * 0.008, tt) + Math.sin(i * 7) * 0.003, F.a.y - (F.a.y - F.b.y) * tt * tt, lerp(F.a.z, F.b.z + (((i * 5) % 3) - 1) * 0.008, tt)); }); if (F.t > F.dur * 1.2) { ST.fall = null; X.fallP.visible = false; } }
  { const txt = g1(shown()); if (txt !== ST.balTxt) { ST.balTxt = txt; X.lcdB.set(txt.replace(",", "."), "g"); } }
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
  // repère de niveau dans l'éprouvette de mesure (aide à mesurer 200 mL), puis repère « première goutte »
  let lv = $("#lvl"); if (!lv) { lv = document.createElement("div"); lv.id = "lvl"; lv.className = "chip lvl"; box.after(lv); }
  const drip = ST.st.find((s) => s.dropChip > 0);
  if (drip && !overlayUp) { const p = proj(new THREE.Vector3(STX[drip.i], BENCH + FUN_Y - 0.01, STZ)); if (p) { lv.hidden = false; lv.style.left = p[0] + "px"; lv.style.top = p[1] + "px"; lv.innerHTML = '<span class="k">1ʳᵉ goutte ' + LET[drip.i] + "</span> → éprouvette : eau de gravité"; } else lv.hidden = true; }
  else if (ST.guide && !overlayUp && ST.e0 > 0.5 && X.E0.position.distanceTo(TOOLS.e0.home) < 0.01) { const p = proj(new THREE.Vector3(0.62, BENCH + CYL_Y0 + cylH(ST.e0), -0.02)); if (p) { lv.hidden = false; lv.style.left = p[0] + "px"; lv.style.top = p[1] + "px"; lv.innerHTML = '<span class="k">eau</span> ' + Math.round(ST.e0) + " mL"; } else lv.hidden = true; } else lv.hidden = true;
  // bulles de zoom et traits vers la surface du sol de chaque pot
  const z = $("#zoom"), any = ST.st.some((s) => s.ms + s.mc > 0.5 || s.airW > 0), on = ST.zoomOn && any && !overlayUp;
  if (z) { z.hidden = !on; document.body.classList.toggle("zon", on); $("#btnZoom").classList.toggle("on", ST.zoomOn); }
  for (let i = 0; i < 2; i++) {
    const ln = $("#zl" + i); if (!ln) continue; const s = ST.st[i], b = $("#zb" + i), show = on && s.ms + s.mc > 0.5;
    if (b) b.style.visibility = s.ms + s.mc > 0.5 ? "" : "hidden";
    if (show) { drawZoom(i, now || performance.now()); const v = X.pot[i].localToWorld(new THREE.Vector3(0, POT_IN + potH(soilVol(s)) * 0.6, 0.03)), p = proj(v), r = b.getBoundingClientRect(); if (p) { ln.setAttribute("x1", r.left + r.width / 2); ln.setAttribute("y1", r.top); ln.setAttribute("x2", p[0]); ln.setAttribute("y2", p[1]); ln.style.display = ""; } else ln.style.display = "none"; }
    else ln.style.display = "none";
  }
}
function compo(s) { const m = soilIn(s); if (m < 0.05) return "aucun sol"; const parts = []; if (s.ms > 0.05) parts.push(g1(s.ms) + " g sable"); if (s.mc > 0.05) parts.push(g1(s.mc + s.airW) + " g argile" + (s.airW > 0.05 ? " (séchée à l'air)" : "")); return parts.join(" + "); }
function openPanel() {
  const rows = [["Balance", g1(shown()) + " g" + (ST.onBal != null ? " (pot " + LET[ST.onBal] + " dessus)" : "") + (Math.abs(ST.tare) > 0.05 ? " · tare " + g1(ST.tare) + " g" : "")], ["Éprouvette de mesure", Math.round(ST.e0) + " mL d'eau"], ["Temps de l'expérience", "jour " + dayNo() + ", " + hhmm() + " · minutes accélérées ×" + ST.acc]];
  ST.st.forEach((s, i) => { const L_ = LET[i]; rows.push(["Pot " + L_, compo(s) + (s.plant != null ? " · plant" : " · sans plant")]); if (soilIn(s) > 0.5) rows.push([L_ + " · eau dans le sol / en surface", g1(s.S) + " g / " + g1(s.W) + " mL"], [L_ + " · seuils réels : PF / CC / sat.", g1(wpOf(s)) + " / " + g1(fcOf(s)) + " / " + g1(satOf(s)) + " g"]); if (s.Vin > 0) rows.push([L_ + " · eau versée / recueillie", Math.round(s.Vin) + " mL / " + g1(s.D) + " mL"]); if (s.plant != null) rows.push([L_ + " · état du plant", s.turg > 0.8 ? "turgescent" : s.turg > 0.35 ? "commence à faner" : "fané"]); rows.push(["Minuteur " + L_, clk(s.tm.t) + (s.tm.run ? " (en marche)" : "")]); });
  rows.push(["Essai nº", String(ST.attempts)]);
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}
/* tableau des mesures : les masses (m₀, m₁, suivi, m₂), V versé, t₁, t₂ et V_g s'écrivent seuls ; les trois calculs sont
   saisis par l'élève et vérifiés au dixième de gramme, à partir des valeurs affichées dans le tableau */
function rowData(s) {
  const w0 = lastW(s, "m0"), w1 = lastW(s, "m1"), w2 = lastW(s, "m2"), m0 = w0 ? w0.m : null, m1 = w1 ? w1.m : null, m2 = w2 ? w2.m : null, rd = lastRead(s);
  const ret = m0 != null && m1 != null ? r1(m1 - m0) : null, hyg = m0 != null && m2 != null ? r1(m2 - m0) : null, cap = m1 != null && m2 != null ? r1(m1 - m2) : null;
  const deps = { ret: [m0, m1], hyg: [m0, m2], cap: [m1, m2] }; // une pesée qui change n'efface que les calculs qui en dépendent
  if (!s.ansK) s.ansK = {}; for (const k in deps) { const kk = deps[k].join("|"); if (s.ansK[k] !== kk) { s.ansK[k] = kk; delete s.ans[k]; } }
  return { m0, m1, m2, w2, Vin: s.Vin > 0 ? Math.round(s.Vin) : null, Vg: rd ? rd.V : null, t1: s.t1, t2: s.t2, ret, hyg, cap, suivi: s.w.filter((w) => w.phase === "suivi") };
}
const numIn = (txt) => { const v = String(txt).replace(/\s|g/gi, "").replace(",", "."); return /^[-+]?\d*\.?\d+$/.test(v) ? parseFloat(v) : NaN; };
const FN = { ret: ["eau retenue", "m₁ − m₀"], hyg: ["eau hygroscopique", "m₂ − m₀"], cap: ["eau capillaire", "m₁ − m₂"] };
function checkAnswer(i, f, txt) {
  const s = ST.st[i], d = rowData(s), want = d[f], v = numIn(txt), nm = FN[f][0] + " (" + LET[i] + ")";
  if (want == null) { toast("Il manque une pesée pour calculer " + FN[f][1] + " (pot " + LET[i] + ").", "bad"); return false; }
  if (isNaN(v)) { toast("Écris un nombre, par exemple 36,4.", "bad"); return false; }
  if (Math.abs(v - want) <= 0.051) { s.ans[f] = want; log("good", "Calcul juste : " + nm + " = " + FN[f][1] + " = " + g1(want) + " g. Bravo !", f === "ret" ? "m1" : f === "hyg" ? "wilt" : "capillary"); toast("Bravo ! " + nm + " = " + g1(want) + " g", "good"); renderTable(); return true; }
  s.miss[f]++; log("warn", "Calcul refusé : " + nm + " ≠ " + String(txt).trim() + ". Recalcule " + FN[f][1] + ".", "calc");
  toast("Résultat faux, refusé : recalcule " + FN[f][1] + " (1 chiffre après la virgule).", "bad"); return false;
}
function renderTable() {
  const box = $("#tbl"); if (!box || !ST.st) return;
  const a = document.activeElement, keep = a && a.tagName === "INPUT" && box.contains(a) ? { i: a.dataset.i, f: a.dataset.f, v: a.value } : null;
  const cell = (s, d, f) => {
    if (s.ans[f] != null) return `<td class="ok">${g1(s.ans[f])} g<small>✓ Bravo !</small></td>`;
    if (d[f] == null) return `<td class="na" title="Pesées incomplètes">—</td>`;
    return `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-i="${s.i}" data-f="${f}" placeholder="${FN[f][1]}" aria-label="${FN[f][0]} ${LET[s.i]}"><button type="button" data-i="${s.i}" data-f="${f}" title="Valider">✓</button></td>`;
  };
  const v = (x, u) => (x == null ? '<td class="na">—</td>' : `<td class="au">${x}${u ? " " + u : ""}</td>`);
  const rows = ST.st.map((s) => { const d = rowData(s), su = d.suivi.slice(-4).map((w) => "J" + w.day + " : " + g1(w.m)).join("<br>");
    return `<tr><td><b>${LET[s.i]}</b></td><td class="so">${compo(s)}${s.plant != null ? " · plant" : ""}</td>${v(d.m0 == null ? null : g1(d.m0), "g")}<td class="au">${d.Vin == null ? "—" : d.Vin + " mL"}<small>V_g : ${d.Vg == null ? "—" : d.Vg + " mL"}</small></td><td class="au">${d.t1 == null ? "—" : fmt(d.t1, 2)}<small>t₂ : ${d.t2 == null ? "—" : fmt(d.t2, 2)}</small></td>${v(d.m1 == null ? null : g1(d.m1), "g")}<td class="au su">${su || "—"}</td>${d.m2 == null ? v(null) : `<td class="au">${g1(d.m2)} g<small>jour ${d.w2.day}</small></td>`}${cell(s, d, "ret")}${cell(s, d, "hyg")}${cell(s, d, "cap")}</tr>`; }).join("");
  box.innerHTML = `<table class="mt st"><tr><th></th><th>Sol</th><th>m₀ sec<br>(g)</th><th>V versé<br>V_g gravité</th><th>t₁ 1ʳᵉ goutte<br>t₂ (min)</th><th>m₁ égoutté<br>(g)</th><th>Suivi<br>(g)</th><th>m₂ fanée<br>(g)</th><th class="c">eau retenue<br>m₁ − m₀</th><th class="c">hygroscopique<br>m₂ − m₀</th><th class="c">capillaire<br>m₁ − m₂</th></tr>${rows}</table>`;
  box.querySelectorAll("input").forEach((inp) => { inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") submit(inp); }); });
  box.querySelectorAll("td.in button").forEach((b) => (b.onclick = () => submit(b.previousElementSibling)));
  if (keep) { const inp = box.querySelector(`input[data-i="${keep.i}"][data-f="${keep.f}"]`); if (inp) { inp.value = keep.v; inp.focus(); } }
}
function submit(inp) { const i = +inp.dataset.i, f = inp.dataset.f; if (!inp.value.trim()) return; if (!checkAnswer(i, f, inp.value)) { inp.value = ""; const td = inp.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; inp.focus(); } }
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }
// barres du bilan : eau de gravité, capillaire, hygroscopique d'un pot, à l'échelle (g)
function bars(s, d) {
  const gv = d.Vg || 0, cp = d.cap != null ? Math.max(0, d.cap) : null, hy = d.hyg != null ? Math.max(0, d.hyg) : null, sc = (x) => (x / 220) * 100;
  if (cp == null || hy == null) return "";
  return `<div class="wbar"><span class="wl">${LET[s.i]} · ${s.mc > s.ms ? "argile" : "sable"}</span><div class="wt"><i class="h" style="width:${sc(hy)}%" title="hygroscopique">${hy >= 8 ? g1(hy) : ""}</i><i class="c" style="width:${sc(cp)}%" title="capillaire">${cp >= 8 ? g1(cp) : ""}</i><i class="g" style="width:${sc(gv)}%" title="gravité">${gv >= 8 ? gv : ""}</i></div></div>`;
}
function evaluate() { /*fini*/ ST.fini = true; setTimeout(() => toast("Expérience finie : clique sur un objet pour voir son résultat avec sa légende.", "good"), 1200);
  const done = ST.st.filter((s) => s.w.length); if (!done.length) { toast("Pèse d'abord au moins un pot.", "bad"); return; }
  const pts = [], calc = [];
  done.forEach((s) => { const d = rowData(s), L_ = LET[s.i], m = soilIn(s), w0 = lastW(s, "m0"), w1 = lastW(s, "m1"), w2 = lastW(s, "m2"), f = s.Vin > 0 ? simulate(s.ms, s.mc, s.Spour, s.Vin) : null, rd = lastRead(s);
    if (m > 0 && Math.abs(m - M_SOL) > 1) pts.push(L_ + " : " + g1(m) + " g de sol au lieu de 300 g — la comparaison n'est plus à masse égale.");
    if (s.airW > 0.05) pts.push(L_ + " : argile séchée à l'air — le sol contenait déjà " + g1(s.airW) + " g d'eau hygroscopique au moment de m₀ ; m₂ − m₀ est trop petit d'autant.");
    if (s.Vin > 0 && Math.abs(s.Vin - V_EAU) > 2) pts.push(L_ + " : " + Math.round(s.Vin) + " mL d'eau versés au lieu de 200 mL.");
    if (w0 && !w0.plant && s.plant != null) pts.push(L_ + " : m₀ pesé sans le plant — les différences m₁ − m₀ et m₂ − m₀ comptent en plus sa masse (≈ " + g1(PLANT_M[s.plant]) + " g).");
    const tares = [w0, w1, w2].filter(Boolean).map((w) => w.tare); if (tares.length > 1 && Math.max(...tares) - Math.min(...tares) > 0.05) pts.push(L_ + " : la tare de la balance a changé entre les pesées (" + tares.map(g1).join(" / ") + " g) — les différences de masse sont faussées.");
    if (w1 && w1.drain > 1) pts.push(L_ + " : m₁ pesé pendant l'égouttage (" + g1(w1.drain) + " g d'eau de gravité encore dans le pot) — l'eau retenue est surestimée.");
    if (rd && f && rd.D < 0.95 * f.Df - 0.5) pts.push(L_ + " : V_g lu pendant l'écoulement (" + rd.V + " mL lus, " + g1(f.Df) + " mL à la fin).");
    if (s.lostDrip > 0.5) pts.push(L_ + " : " + g1(s.lostDrip) + " mL d'eau de gravité tombés hors de l'éprouvette (pot déplacé pendant l'égouttage).");
    if (s.spill > 1) pts.push(L_ + " : débordement, " + Math.round(s.spill) + " mL perdus.");
    if (w2 && w2.turg > 0.4) pts.push(L_ + " : m₂ pesé avant le flétrissement (la plante était encore turgescente) — il restait " + g1(Math.max(0, w2.S - wpOf(s))) + " g d'eau capillaire : l'eau hygroscopique est surestimée.");
    else if (w2 && w2.S < wpOf(s) - 2) pts.push(L_ + " : m₂ pesé longtemps après le flétrissement — la surface a continué à sécher (" + g1(wpOf(s) - w2.S) + " g en moins).");
    if (s.t1 != null && s.t1since != null && Math.abs(s.t1 - s.t1since) > 0.25) pts.push(L_ + " : le minuteur n'a pas été démarré à l'arrosage : t₁ et t₂ sont décalés.");
    for (const k of ["ret", "hyg", "cap"]) if (d[k] != null && s.ans[k] == null) calc.push(L_ + " : " + FN[k][0] + " (" + FN[k][1] + ") à calculer dans le tableau.");
    const miss = s.miss.ret + s.miss.hyg + s.miss.cap; if (miss) calc.push(L_ + " : " + miss + " calcul(s) refusé(s) avant la bonne réponse.");
  });
  const A = ST.st[0], B = ST.st[1], dA = rowData(A), dB = rowData(B), ok = !pts.length, o = $("#overlay"); o.hidden = false;
  const real = (s) => { const fc = fcOf(s), wp = wpOf(s); return `${g1(fc)} g retenus (capacité au champ) · ${g1(wp)} g hygroscopiques · ${g1(fc - wp)} g capillaires`; };
  const rowsT = ST.st.filter((s) => s.w.length).map((s) => { const d = rowData(s), c = (k) => (s.ans[k] != null ? g1(s.ans[k]) + " g ✓" : d[k] != null ? "à calculer" : "—"); return `<tr><td><b>${LET[s.i]}</b></td><td>${compo(s)}</td><td>${d.Vg == null ? "—" : d.Vg + " mL"}</td><td>${c("ret")}</td><td>${c("hyg")}</td><td>${c("cap")}</td><td>${real(s)}</td></tr>`; }).join("");
  const cmp = dA.hyg != null && dB.hyg != null && dA.cap != null && dB.cap != null ? `<p><b>Comparaison :</b> au moment où sa plante a fané, le pot de sable ne contenait plus que ${g1(dA.hyg)} g d'eau, le pot d'argile encore <b>${g1(dB.hyg)} g</b>. L'argile a retenu ${g1(dB.ret || 0)} g d'eau contre ${g1(dA.ret || 0)} g pour le sable, mais seulement ${g1(dB.cap)} g étaient utilisables par la plante (${g1(dA.cap)} g pour le sable).</p>` : "";
  o.innerHTML = `<div class="card" style="max-width:920px"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · les trois formes d'eau du sol</p><h1>${ok ? "Mesures comparables et justes" : "Mesures à revoir"}</h1>
  <table class="mt"><tr><th></th><th>Sol</th><th>Gravité V_g</th><th>Retenue m₁ − m₀</th><th>Hygroscopique m₂ − m₀</th><th>Capillaire m₁ − m₂</th><th>Valeurs réelles du modèle</th></tr>${rowsT}</table>
  <div class="wbars">${bars(A, dA)}${bars(B, dB)}<div class="wleg"><span><i class="h"></i>hygroscopique (inutilisable)</span><span><i class="c"></i>capillaire (utilisable)</span><span><i class="g"></i>gravité (s'écoule)</span></div></div>
  ${cmp}
  ${calc.length ? "<p><b>Calculs :</b></p><ul>" + calc.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p><b>Calculs :</b> tous justes. Bravo !</p>"}
  ${WHY.compare}
  ${pts.length ? "<p><b>Ce qui a influencé les résultats :</b></p><ul>" + [...new Set(pts)].map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation relevée : sols séchés à l'étuve, même masse, même volume d'eau, pesées au bon moment avec la même tare.</p>"}
  <div class="row"><button class="btn" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="again" type="button">Tout remettre en ordre</button></div></div>`;
  $("#look").onclick = () => { o.hidden = true; }; $("#again").onclick = () => { o.hidden = true; resetState(); setGuide(ST.guide); };
}
/* ------------------------------------------------------------ démonstration automatique */
async function fillPot(i, type) {
  if (!ST.st[i].onBal) { potToBal(i); await demoWait(0.3); }
  doTare(); await demoWait(0.8);
  const s = ST.st[i], m = () => soilIn(s);
  if (ST.demo && M_SOL - m() > 30) { startSoilPour(type); while (ST.demo && m() < M_SOL - 8) { await demoTick(); const F = ST.sFlow; if (!ST.demo) break; if (F ? !F.on && !F.back : !isBusy()) startSoilPour(type); } stopSoilPour(); while (ST.demo && ST.sFlow) await demoTick(); }
  while (ST.demo && m() < M_SOL - 0.5) { const left = M_SOL - m(); scoop(type, left > 24 ? 20 : left > 6 ? 5 : 1, left > 24 ? "Grande cuillère" : left > 6 ? "Petite cuillère" : "Pincée"); await demoWait(0.2); }
  while (ST.demo && m() > M_SOL + 0.5) { doPinchOut(); await demoWait(0.2); }
  potToSup(i); await demoWait(0.2);
}
async function fillTo(v) { if (ST.e0 > v + 0.5) { emptyE0(); await demoWait(0.3); } while (ST.demo && ST.e0 < v - 0.5) { addWater(Math.max(1, Math.min(v - ST.e0 > 30 ? 200 : 10, Math.floor(v - ST.e0)))); while (ST.demo && ST.pouring) await demoTick(); await demoWait(0.2); } }
async function tareEmpty() { if (Math.abs(ST.tare) > 0.05) { doTare(); await demoWait(0.6); } }
async function waitDrain(i) { const s = ST.st[i], a0 = ST.acc; ST.acc = 120; $("#btnSpeed").textContent = "⏩ ×120"; const f = () => simulate(s.ms, s.mc, s.Spour, s.Vin); while (ST.demo && (s.tPour == null || ST.simT - s.tPour < f().t98 * 1.4 + 1)) await demoTick(); ST.acc = a0; $("#btnSpeed").textContent = "⏩ ×" + a0; }
async function waitFirstDrop(i) { const s = ST.st[i]; while (ST.demo && s.t1 == null) await demoTick(); await demoWait(1.5); }
async function daysUntilWilt(i) {
  const s = ST.st[i];
  while (ST.demo && s.turg > 0.15) { doDay(1440); while (ST.demo && ST.dayRun) await demoTick(); await demoWait(0.6); await tareEmpty(); for (const q of ST.st) if (q.plant != null && !lastW(q, "m2") && q.turg > 0.15) { doWeigh(q.i); await demoWait(0.3); } }
  if (!ST.demo) return; await tareEmpty(); doWeigh(i, "m2");
}
const DEMO = [
  { k: "Pot A", t: "On pose le pot A vide sur la balance et on tare : l'afficheur revient à 0,0 g.", why: "tare", cam: "bal", run: async () => { potToBal(0); await demoWait(0.3); doTare(); }, wait: 1 },
  { k: "Sable", t: "On verse 300 g de sable séché à l'étuve (bocal maintenu jusqu'à ≈ 292 g, puis cuillère et pincée), et le pot revient sur son entonnoir.", why: "dry", cam: "bal", run: () => fillPot(0, "sable"), wait: 1 },
  { k: "Argile", t: "Même chose pour le pot B avec 300 g d'argile séchée à l'étuve : même masse de sol sec.", why: "weigh", cam: "bal", run: () => fillPot(1, "argile"), wait: 1 },
  { k: "Plants", t: "On repique un plant de haricot dans chaque pot, avant la première pesée.", why: "plant", cam: "tray", run: async () => { doPlant(0, 0); await demoWait(0.3); doPlant(1, 1); }, wait: 1 },
  { k: "m₀", t: "Balance tarée à vide, on pèse chaque pot entier : pot + plant + sol sec = m₀ (noté dans le tableau). Le zoom montre des grains et de l'air : aucune eau.", why: "m0", cam: "bal", run: async () => { await tareEmpty(); doWeigh(0); await demoWait(0.3); doWeigh(1); }, wait: 1.5 },
  { k: "Eau", t: "On mesure 200 mL d'eau à l'éprouvette (lecture au bas du ménisque).", why: "water", cam: "e0", run: () => fillTo(V_EAU), wait: 0.8 },
  { k: "Arrosage A", t: "On arrose le sable : le minuteur A démarre. Dans le zoom, l'eau entre par le haut et chasse l'air.", why: "timer", cam: "st0", run: () => doPourWater(0), wait: 0.5 },
  { k: "Première goutte A", t: "Où va la première goutte ? Elle traverse le sable presque aussitôt et tombe dans l'éprouvette : c'est de l'eau de gravité (P > F). t₁ s'inscrit seul.", why: "gravity", cam: "cyl0", run: () => waitFirstDrop(0), wait: 0.5 },
  { k: "Eau", t: "On mesure à nouveau 200 mL d'eau pour l'argile.", why: "water", cam: "e0", run: () => fillTo(V_EAU), wait: 0.8 },
  { k: "Arrosage B", t: "On arrose l'argile : l'eau stagne en surface et s'infiltre lentement.", why: "t1", cam: "st1", run: () => doPourWater(1), wait: 0.5 },
  { k: "Égouttage A", t: "Dans le sable, l'eau de gravité s'écoule vite. Temps accéléré ×120.", why: "gravity", cam: "cyl0", run: () => waitDrain(0), wait: 0.5 },
  { k: "Dernière goutte A", t: "Plus aucune goutte : on arrête le minuteur A (t₂) et on lit V_g. Le sable est à sa capacité au champ.", why: "t2", cam: "cyl0", run: async () => { doTimer(0, "stop"); await demoWait(0.8); doRead(0); }, wait: 1.5 },
  { k: "Première goutte B", t: "Dans l'argile, il faut d'abord remplir d'innombrables pores minuscules : la première goutte arrive après plusieurs minutes.", why: "t1", cam: "cyl1", run: async () => { const a0 = ST.acc; ST.acc = 120; await waitFirstDrop(1); ST.acc = a0; }, wait: 0.5 },
  { k: "Égouttage B", t: "L'argile laisse passer l'eau goutte à goutte, longtemps.", why: "gravity", cam: "cyl1", run: () => waitDrain(1), wait: 0.5 },
  { k: "Dernière goutte B", t: "On arrête le minuteur B et on lit V_g : bien moins d'eau de gravité que pour le sable.", why: "read", cam: "cyl1", run: async () => { doTimer(1, "stop"); await demoWait(0.8); doRead(1); }, wait: 1.5 },
  { k: "m₁", t: "On pèse chaque pot égoutté : m₁. Le zoom montre l'eau capillaire dans les pores fins et la pellicule hygroscopique.", why: "capacity", cam: "bal", run: async () => { await tareEmpty(); doWeigh(0); await demoWait(0.3); doWeigh(1); }, wait: 1.5 },
  { k: "Eau retenue", t: "L'élève calcule l'eau retenue m₁ − m₀ pour chaque pot.", why: "m1", cam: "stations", run: async () => { await demoCalc(0, ["ret"]); await demoCalc(1, ["ret"]); }, wait: 1 },
  { k: "Les jours passent", t: "Chaque jour, on pèse les pots et on regarde les feuilles. Le plant du sable fane le premier : il ne reste que l'eau hygroscopique. On pèse m₂.", why: "wilt", cam: "plants", run: () => daysUntilWilt(0), wait: 1.5 },
  { k: "Argile", t: "Le plant de l'argile tient plus longtemps, puis fane à son tour… alors que le pot contient encore beaucoup d'eau. On pèse m₂.", why: "wilt", cam: "plants", run: () => daysUntilWilt(1), wait: 1.5 },
  { k: "Calculs", t: "Eau hygroscopique = m₂ − m₀ ; eau capillaire (utilisable) = m₁ − m₂.", why: "m2", cam: "stations", run: async () => { await demoCalc(0, ["hyg", "cap"]); await demoCalc(1, ["hyg", "cap"]); }, wait: 1 },
  { k: "Bilan", t: "L'argile retient plus d'eau, mais une grande partie est inutilisable pour la plante.", why: "compare", cam: "stations", run: evaluate, wait: 0.5 },
];
async function demoCalc(i, fs) {
  $("#exao").hidden = false; ST.tblShown = true;
  for (const f of fs) { renderTable(); const d = rowData(ST.st[i]), q = () => $(`#tbl input[data-i="${i}"][data-f="${f}"]`); if (!q() || d[f] == null) continue; q().focus(); for (const ch of g1(d[f])) { const el = q(); if (!el || !ST.demo) return; el.value += ch; await demoWait(0.1); } await demoWait(0.4); if (q()) submit(q()); await demoWait(0.8); }
}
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
function stopDemo() { ST.demo = false; ST.demoPaused = false; stopPour(); stopSoilPour(); setGuide(ST.guide); ST.demoFF = false; toast("Démo arrêtée : continue toi-même, la paillasse est dans l'état où la démo l'a laissée.", ""); }
buildZoom();
$("#btnDemo").onclick = () => { if (ST.demo) stopDemo(); else runDemo(); };
$("#startDemo").onclick = runDemo;
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; if (ST.demoPaused) { ST.pausedAcc = ST.acc; ST.acc = 0; if (ST.pouring) stopPour(); stopSoilPour(); } else if (ST.pausedAcc) ST.acc = ST.pausedAcc; $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; if (ST.pausedAcc) ST.acc = ST.pausedAcc; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dQuit").onclick = stopDemo;
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); log("info", "Entrée au labo. Objectif : séparer l'eau de gravité, l'eau capillaire et l'eau hygroscopique d'un sol sableux et d'un sol argileux.", "zoom"); };
$("#reset").onclick = () => { resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); }; $("#btnTable").onclick = openTable;
$("#btnZoom").onclick = () => { ST.zoomOn = !ST.zoomOn; if (ST.zoomOn) once("zoomH", "info", "Zoom microscopique affiché.", "zoom"); };
$("#btnSpeed").onclick = () => { const v = [10, 30, 120], i = (v.indexOf(ST.acc) + 1) % v.length; ST.acc = v[i]; $("#btnSpeed").textContent = "⏩ ×" + ST.acc; toast("Minutes de l'expérience accélérées ×" + ST.acc + " (les minuteurs affichent le temps réel de l'expérience).", ""); };
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); resetState(); stepButtons(); cadrages(); demoButtons();
/*legendes-eau*/ // légendes : on nomme chaque pot ; les résultats (eau de gravité recueillie, état de la plante) n'apparaissent qu'une fois l'expérience finie
STX.forEach((x, i) => {
  const solTxt = () => { const s = ST.st[i]; return s.ms + s.mc > 0 ? fmt(s.ms, 1) + " g de sable + " + fmt(s.mc, 1) + " g d'argile" : "vide"; };
  LEGS["st" + i] = [{ at: () => [x, POT_Y + 0.05, STZ], t: "Pot " + LET[i], m: solTxt, c: "#8a6a48" }, { at: () => [x, 0.12, STZ], t: "Éprouvette " + LET[i], m: "eau de gravité qui s'écoule du pot", c: "#2a70a8" }];
  LEGS["cyl" + i] = [
    { at: () => [x, CYL_Y0 + cylH(Math.max(ST.st[i].D, 1)), STZ], t: "Éprouvette " + LET[i] + " : eau de gravité", m: () => "pot : " + solTxt(), c: "#2a70a8" },
    { fin: true, at: () => [x, 0.03, STZ], t: "Résultat " + LET[i], m: () => { const s = ST.st[i]; return s.Vin > 0 ? "versé " + Math.round(s.Vin) + " mL, eau de gravité recueillie " + Math.round(s.D) + " mL" : "pas d'eau versée"; }, c: "#1f7a4d" },
  ];
  RESVIEW["pot" + i] = RESVIEW["cyl" + i] = RESVIEW["tim" + i] = "cyl" + i;
});
LEGS.plants = STX.map((x, i) => ({ at: () => [x, POT_Y + 0.12, STZ], t: "Plante du pot " + LET[i], m: () => ST.fini ? (ST.st[i].turg < 0.6 ? "flétrie : le sol ne lui cède plus d'eau" : "turgescente : elle trouve de l'eau dans le sol") : "observe ses feuilles", c: "#3c9c48", on: () => ST.st[i].plant }));
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, onClick, ST, evaluate, startSoilPour, stopSoilPour, demoCalc, rowData, renderTable, TOOLS, X, suggest, L, look, menuFor, startPour, stopPour, simulate, doRead, doPourWater, scoop, doTare, doTimer, addWater, emptyPot, emptyCyl, potToBal, potToSup, doWeigh, record, doPlant, doDay, doPinchOut, addSoil, shown, potMass, soilIn, fcOf, wpOf, satOf, drawZoom, zCaption, checkAnswer, submit, runDemo, stopDemo, tick, runQueue };
/* pas de mains gantées (demande de l'enseignant, nov. 2026) */
