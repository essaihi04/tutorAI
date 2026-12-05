/* ============================================================ SVT · TC · Facteurs édaphiques (2) : propriétés chimiques du sol
   Références (manuel marocain TC SVT BIOF ; talamidi.com cours 1 et corrigé ; académies Nancy-Metz et Normandie) :
   pH : 10 g de sol + 25 mL d'eau distillée (rapport 1/2,5, norme NF ISO 10390), agiter, laisser décanter, mesurer au papier pH
   (précision ±1) puis au pH-mètre étalonné (tampons pH 7,00 et 4,01), sonde rincée entre deux mesures.
   Valeurs typiques : sol de forêt humifère (lande, pinède) 4,5–5 ; sol sableux siliceux 5,5–6,5 ; sol argileux ≈ 7 ; sol calcaire 8–8,5.
   Calcaire : HCl dilué → effervescence (CaCO₃ + 2 H⁺ → Ca²⁺ + CO₂ + H₂O), d'autant plus vive que le sol est riche en calcaire.
   Complexe argilo-humique (CAH) : filtrats d'humus et d'argile mélangés = colloïdes dispersés (chargés −) ; + CaCl₂ (Ca²⁺) → floculation.
   Charge négative : électrophorèse (les colloïdes migrent vers l'électrode +) ; le sol retient le bleu de méthylène (colorant cationique)
   et laisse passer l'éosine (colorant anionique) : le CAH fixe les cations (Ca²⁺, Mg²⁺, K⁺, NH₄⁺…), réserve d'éléments nutritifs. */
const SOILS = {
  sable: { n: "Sable", nl: "sol sableux (siliceux)", pH: 6.1, ca: 0, col: 0xd6bd88, band: "#b5832a", lines: ["sol sableux siliceux · sec", "grains 0,05 – 2 mm"] },
  argile: { n: "Argile", nl: "sol argileux", pH: 7.1, ca: 2, col: 0x9b5d3c, band: "#7a3b22", lines: ["sol argileux · sec, broyé", "particules < 2 µm"] },
  calcaire: { n: "Calcaire", nl: "sol calcaire", pH: 8.3, ca: 35, col: 0xe2dccb, band: "#8a8f96", lines: ["sol calcaire · sec, tamisé", "riche en CaCO₃"] },
  acide: { n: "Sol de forêt", nl: "sol de forêt humifère (acide)", pH: 4.7, ca: 0, col: 0x3d2b1f, band: "#2f5d34", lines: ["sol humifère de pinède", "riche en matière organique"] },
};
const SK = ["sable", "argile", "calcaire", "acide"];
const JX = [-0.8, -0.7, -0.6, -0.5], JZ = -0.3, BZ = -0.17; // bocaux (fond) et béchers de suspension (devant chaque bocal)
const WX = VAR.wx || [-0.13, -0.05, 0.03, 0.11], WZ = VAR.wz != null ? VAR.wz : 0.06; // verres de montre (test au HCl) ; la manip du calcaire les place devant les bocaux
const BK_R = 0.0195, bkH = (V) => (V * 1e-6) / (Math.PI * BK_R * BK_R); // bécher 50 mL : rayon intérieur
const TB_R = 0.0072, tbH = (V) => (V * 1e-6) / (Math.PI * TB_R * TB_R); // tube à essais 16 × 160 mm
const MB_R = 0.0245, mbH = (V) => (V * 1e-6) / (Math.PI * MB_R * MB_R); // bécher de mélange 100 mL
const LETN = ["1", "2", "3", "4"];
const clk = (min) => { const s = Math.max(0, Math.round(min * 60)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
const tTxt = (min) => { const s = Math.round(min * 60); return Math.floor(s / 60) + " min " + String(s % 60).padStart(2, "0") + " s"; };
const setCol = (mat, c) => { mat.color.copy(c).convertSRGBToLinear(); };
// papier pH universel : teinte selon le pH (échelle de 1 à 14 imprimée sur la boîte)
const UNI = ["#e3222b", "#ee4d25", "#f47b2a", "#f8a71f", "#f2cf18", "#c3d51e", "#7dbd3d", "#3c9c48", "#1f8a74", "#2a70a8", "#2d4f9a", "#3b3a8f", "#4a2c7d", "#4b2160"];
const uniCol = (pH) => { const p = clamp(pH, 1, 14) - 1, i = Math.min(12, Math.floor(p)), f = p - i; return new THREE.Color(UNI[i]).lerp(new THREE.Color(UNI[i + 1]), f); };

function soilMat(hex) { if (!T3.soil) T3.soil = canvasTex(256, 256, (x, w, h) => { x.fillStyle = "#e6e6e6"; x.fillRect(0, 0, w, h); for (let i = 0; i < 3200; i++) { const v = (170 + Math.random() * 85) | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 1.5, 0, 7); x.fill(); } }, [3, 3]); return std(hex, 0.95, 0, { map: T3.soil }); }
// graduations blanches sur la face avant d'un récipient cylindrique (traits et chiffres aux volumes donnés)
function grads(parent, r, y0, hOf, vols, labels, H) {
  const px = 512 / H;
  const m = mesh(new THREE.CylinderGeometry(r, r, H, 32, 1, true, -0.55, 1.1), new THREE.MeshStandardMaterial({ map: canvasTex(128, 512, (k, w, h) => {
    k.clearRect(0, 0, w, h); k.fillStyle = "#ffffff"; k.strokeStyle = "rgba(20,30,40,.75)"; k.lineWidth = 3; k.font = "bold 24px Arial"; k.textAlign = "left";
    vols.forEach((v) => { const y = h - hOf(v) * px, big = labels.includes(v), L = big ? 44 : 26; k.strokeRect(20, y - 2, L, 4); k.fillRect(20, y - 2, L, 4); if (big) { k.strokeText(String(v), 70, y + 9); k.fillText(String(v), 70, y + 9); } });
  }), transparent: true, depthWrite: false, roughness: 0.5 }), parent, 0, y0 + H / 2, 0); m.castShadow = false; m.renderOrder = 4; return m;
}
// bécher forme basse (verre borosilicaté) avec bec, rebord, graduations, couche de sol et liquide
function beaker(parent, x, z, r, h, vols, labels, title) {
  const b = new THREE.Group(); b.position.set(x, 0, z); parent.add(b);
  const ro = r + 0.0016; lathe([[0, 0], [ro - 0.002, 0], [ro, 0.002], [ro, h - 0.002], [ro + 0.0012, h], [r, h - 0.0005], [r, 0.003], [0, 0.003]], M.glass, b, 0, 0, 0, 44).castShadow = false;
  mesh(new THREE.TorusGeometry(ro + 0.0004, 0.0011, 8, 44), M.glass, b, 0, h, 0).rotation.x = Math.PI / 2;
  const sp = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.006, 10, 1, true, -1, 2), M.glass, b, -ro, h - 0.001, 0); sp.rotation.z = 0.7; sp.castShadow = false;
  grads(b, ro + 0.0004, 0.003, (v) => (v * 1e-6) / (Math.PI * r * r), vols, labels, h - 0.012);
  if (title) print(0.03, 0.012, b, 0, h * 0.78, ro + 0.0008, [{ t: title, b: true, s: 0.6, c: "#eef4fa" }]);
  const soil = cyl(r - 0.0004, r - 0.0004, 1, soilMat(0xd6bd88), b, 0, 0, 0, 36); soil.visible = false; soil.castShadow = false; soil.renderOrder = 1;
  const liq = cyl(r - 0.0006, r - 0.0006, 1, liquidMat(0x9fc4ea, 0.6), b, 0, 0, 0, 36); liq.visible = false; liq.castShadow = false; liq.renderOrder = 2;
  b.userData = { soil, liq, r, h }; return b;
}
// flacon de réactif (verre, étiquette, bouchon strié) avec liquide visible
function flask(parent, x, z, title, lines, band, liqHex, capHex, op = 0.75) {
  const f = new THREE.Group(); f.position.set(x, 0, z); parent.add(f);
  lathe([[0, 0], [0.028, 0], [0.031, 0.004], [0.031, 0.088], [0.026, 0.1], [0.014, 0.108], [0.0125, 0.111], [0.0125, 0.124], [0, 0.124]], M.glass, f, 0, 0, 0, 44).castShadow = false;
  const lq = cyl(0.0295, 0.0295, 0.07, liquidMat(liqHex, op), f, 0, 0.04, 0, 36); lq.castShadow = false; lq.renderOrder = 2;
  mesh(new THREE.CylinderGeometry(0.0314, 0.0314, 0.045, 44, 1, true, -1.25, 2.5), std(0xffffff, 0.6, 0, { map: labelTex(title, lines, band) }), f, 0, 0.05, 0).castShadow = false;
  f.userData.cap = knurlCap(f, 0.0145, 0.018, std(capHex, 0.45), 0, 0.133, 0, 22); f.userData.lq = lq; return f;
}
// tube à essais Ø 16 mm, fond hémisphérique, liquide en deux couches (haut limpide / bas trouble) + dépôt
function testTube(parent, x, y, z, num) {
  const t = new THREE.Group(); t.position.set(x, y, z); parent.add(t);
  const pr = [[0, 0]]; for (let i = 1; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; pr.push([0.008 * Math.sin(a), 0.008 - 0.008 * Math.cos(a)]); } pr.push([0.008, 0.15], [0.0092, 0.1515], [0.0072, 0.151], [0.0072, 0.008], [0, 0.0012]);
  lathe(pr, M.glass, t, 0, 0, 0, 32).castShadow = false;
  const lo = cyl(TB_R - 0.0003, TB_R - 0.0003, 1, liquidMat(0x6b4a2a, 0.8), t, 0, 0, 0, 24), hi = cyl(TB_R - 0.0003, TB_R - 0.0003, 1, liquidMat(0xf1ead8, 0.3), t, 0, 0, 0, 24), dep = cyl(TB_R - 0.0005, TB_R - 0.0005, 1, soilMat(0x4a3324), t, 0, 0, 0, 24);
  for (const m of [lo, hi, dep]) { m.visible = false; m.castShadow = false; m.renderOrder = 2; }
  if (num) print(0.012, 0.012, t, 0, 0.125, 0.0085, [{ t: num, b: true, s: 0.8, c: "#ffffff" }], "#22446e");
  const fl = new THREE.Group(); t.add(fl); const flm = soilMat(0x4a3324); for (let i = 0; i < 18; i++) { const p = sph(0.0011 + Math.random() * 0.0008, flm, fl, 0, 0, 0); p.castShadow = false; p.userData.s = Math.random(); } fl.visible = false;
  t.userData = { lo, hi, dep, fl }; return t;
}
// flacon compte-gouttes (verre ambré, pipette + tétine dans le bouchon), étiquette libre
function dropBottle(parent, x, z, color, name, sub) {
  const d = dropper(parent, x, z, color, name, "", 0xeef3f8), lab = d.children.find((c) => c.geometry && c.geometry.type === "CylinderGeometry" && c.geometry.parameters.openEnded);
  if (lab) lab.material.map = canvasTex(512, 200, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = color; c.fillRect(0, 0, w, 36); c.fillStyle = "#111"; c.font = "bold 50px Arial"; c.textAlign = "center"; c.fillText(name, w / 2, 100); c.font = "30px Arial"; c.fillText(sub, w / 2, 150); });
  return d;
}
function setLiq(m, y0, h) { if (h < 0.0004) { m.visible = false; return; } m.visible = true; m.scale.y = h; m.position.y = y0 + h / 2; }

// découpage en manips (une expérience par manip, nov. 2026) : chaque objet de la paillasse est rattaché au poste où il
// sert ; les objets des postes absents de cette manip (VAR.zones) sont retirés de la scène (ils restent en mémoire, inertes)
let ZMARK = 0; const ZOBJ = new Map(), VZ = (z) => VAR.zones.includes(z);
function zmark(g, zones) { for (const o of g.children.slice(ZMARK)) if (!ZOBJ.has(o)) ZOBJ.set(o, zones); ZMARK = g.children.length; }
function buildBench(g) {
  M.rubber = std(0x15171a, 0.9); M.keyGrey = std(0x4b525b, 0.5); M.lcdBezel = std(0x111317, 0.35); M.epoxyBlack = std(0x1c1e22, 0.4); M.wireR = std(0xc62a24, 0.5);
  const boss = std(0x4a5058, 0.4, 0.5), fluffM = std(0xfbfbf8, 1.0);
  // --- quatre bocaux de sols secs, chacun avec son bécher de suspension devant
  X.jar = {}; X.bk = [];
  SK.forEach((k, i) => {
    const S = SOILS[k], j = new THREE.Group(); j.position.set(JX[i], 0, JZ); g.add(j);
    lathe([[0, 0], [0.038, 0], [0.041, 0.004], [0.041, 0.095], [0.036, 0.101], [0.033, 0.103], [0.033, 0.114], [0, 0.114]], M.glass, j, 0, 0, 0, 44).castShadow = false;
    cyl(0.0385, 0.0385, 0.078, soilMat(S.col), j, 0, 0.043, 0, 36).castShadow = false;
    mesh(new THREE.CylinderGeometry(0.0412, 0.0412, 0.046, 44, 1, true, -0.95, 1.9), std(0xffffff, 0.6, 0, { map: labelTex(S.n, S.lines, S.band) }), j, 0, 0.05, 0).castShadow = false;
    j.userData.cap = knurlCap(j, 0.036, 0.02, std(new THREE.Color(S.band).getHex(), 0.45), 0, 0.124, 0, 28);
    tool("jar" + i, j, [0, 0.14, 0]); X.jar[k] = j;
    const b = beaker(g, JX[i], BZ, BK_R, 0.06, [10, 20, 25, 30, 40, 50], [10, 20, 30, 40, 50]);
    { const pl = print(0.022, 0.022, g, JX[i], 0.0012, BZ + 0.045, [{ t: LETN[i], b: true, s: 0.9, c: "#ffffff" }], "#22446e"); pl.rotation.x = -Math.PI / 2; ZOBJ.set(b, "ph"); ZOBJ.set(pl, "ph"); }
    tool("bk" + i, b, [0, 0.08, 0]); X.bk.push(b);
  });
  zmark(g, "ph hcl");
  // --- cuillère-mesure (≈ 10 g) et baguette de verre
  const sp = new THREE.Group(); sp.position.set(VAR.spoonAt ? VAR.spoonAt[0] : -0.71, 0.006, VAR.spoonAt ? VAR.spoonAt[1] : -0.075); g.add(sp);
  const bowl = mesh(new THREE.SphereGeometry(0.014, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.steel, sp, 0, 0.007, 0); bowl.scale.set(1.2, 0.7, 1); bowl.material.side = THREE.DoubleSide;
  rod([0.015, 0.006, 0], [0.17, 0.012, 0], 0.0028, M.steel, sp); rod([0.17, 0.012, 0], [0.2, 0.012, 0], 0.0045, std(0x1b1d21, 0.6), sp);
  print(0.05, 0.01, sp, 0.09, 0.0156, 0, [{ t: "10 g", b: true, s: 0.8, c: "#1b1d21" }]).rotation.x = -Math.PI / 2;
  X.spLoad = sph(0.012, soilMat(0xd6bd88), sp, 0, 0.007, 0); X.spLoad.scale.set(1.15, 0.5, 0.95); X.spLoad.visible = false; tool("spoon", sp, [0.08, 0.03, 0]); zmark(g, "ph hcl dye"); // la cuillère sert aussi à garnir les entonnoirs de terre
  const rd = new THREE.Group(); rd.position.set(-0.62, 0.004, -0.035); g.add(rd); rod([-0.1, 0, 0], [0.1, 0, 0], 0.0028, M.glass, rd).castShadow = false; sph(0.0034, M.glass, rd, 0.1, 0, 0).castShadow = false; sph(0.0034, M.glass, rd, -0.1, 0, 0).castShadow = false;
  tool("rod", rd, [0, 0.03, 0]); X.rod = rd;
  // --- papier pH : plaque blanche à 4 emplacements, distributeur de bandelettes, échelle de teintes
  const tile = rbox(0.36, 0.008, 0.07, 0.003, std(0xf7f7f4, 0.3), g, -0.65, 0.004, 0.05); tile.castShadow = false;
  X.strip = []; for (let i = 0; i < 4; i++) { print(0.016, 0.012, g, JX[i], 0.0085, 0.078, [{ t: LETN[i], b: true, s: 0.8, c: "#22446e" }]).rotation.x = -Math.PI / 2; const s = box(0.008, 0.0012, 0.05, std(0xf0c64a, 0.7), g, JX[i], 0.009, 0.045); s.visible = false; s.castShadow = false; X.strip.push(s); tool("strip" + i, s, [0, 0.02, 0]); }
  tool("tile", tile, [0, 0.03, 0]);
  const dis = new THREE.Group(); dis.position.set(-0.43, 0, 0.065); g.add(dis); rbox(0.06, 0.03, 0.045, 0.004, std(0xf2b728, 0.5), dis, 0, 0.015, 0);
  print(0.055, 0.02, dis, 0, 0.018, 0.0228, [{ t: "pH 1–14", b: true, s: 0.6, c: "#1b1b1b" }, { t: "papier universel", s: 0.38, c: "#1b1b1b" }]);
  box(0.012, 0.0015, 0.03, std(0xf0c64a, 0.7), dis, 0, 0.031, 0.01); tool("paper", dis, [0, 0.05, 0]); X.dis = dis;
  const ch = new THREE.Group(); ch.position.set(-0.43, 0, -0.005); ch.rotation.x = -0.35; g.add(ch); rbox(0.075, 0.1, 0.004, 0.002, std(0xffffff, 0.5), ch, 0, 0.05, 0);
  print(0.07, 0.095, ch, 0, 0.05, 0.0025, [], null).material.map = canvasTex(256, 340, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#111"; c.font = "bold 22px Arial"; c.textAlign = "center"; c.fillText("Échelle de teintes", w / 2, 26); for (let i = 0; i < 14; i++) { const cx = 20 + (i % 7) * 32, cy = 50 + Math.floor(i / 7) * 140; c.fillStyle = UNI[i]; c.fillRect(cx, cy, 26, 90); c.fillStyle = "#111"; c.font = "bold 20px Arial"; c.fillText(String(i + 1), cx + 13, cy + 116); } });
  tool("chart", ch, [0, 0.11, 0]);
  // --- pH-mètre, sonde sur potence, bécher de rinçage, tampons
  const pm = new THREE.Group(); pm.position.set(-0.27, 0, -0.29); pm.rotation.y = -0.15; g.add(pm);
  rbox(0.17, 0.05, 0.13, 0.007, std(0x2b3036, 0.45), pm, 0, 0.026, 0); feet(pm, 0.14, 0.1);
  const face = new THREE.Group(); face.position.set(0, 0.051, 0); face.rotation.x = -Math.PI / 2 + 0.22; pm.add(face);
  rbox(0.155, 0.11, 0.004, 0.003, M.black, face, 0, 0, 0); rbox(0.12, 0.05, 0.003, 0.002, M.lcdBezel, face, 0, 0.022, 0.0025);
  X.lcdPH = lcd(0.11, 0.042, face, 0, 0.022, 0.0045, "#8ef58b", "#07110a"); X.lcdPH.set("----", "pH");
  print(0.1, 0.01, face, 0, -0.01, 0.0025, [{ t: "pH-MÈTRE · 25 °C · ATC", b: true, s: 0.75 }]); [["ON", -0.045], ["CAL", -0.015], ["pH/mV", 0.015], ["HOLD", 0.045]].forEach(([t, x]) => key(face, 0.024, 0.012, x, -0.032, 0.003, t));
  tool("phm", pm, [0, 0.07, 0]); X.pmJack = new THREE.Vector3(-0.27 + 0.06, 0.04, -0.29 + 0.065);
  const ps = new THREE.Group(); ps.position.set(-0.36, 0, -0.14); g.add(ps);
  rbox(0.08, 0.012, 0.07, 0.004, M.standPaint, ps, 0, 0.006, 0); cyl(0.005, 0.005, 0.26, M.steel, ps, -0.025, 0.13, 0, 16); rbox(0.02, 0.02, 0.02, 0.003, boss, ps, -0.025, 0.215, 0); box(0.05, 0.01, 0.01, M.alu, ps, 0.005, 0.215, 0);
  X.rinse = beaker(g, -0.33, -0.14, 0.0245, 0.07, [25, 50, 75], [50]); setLiq(X.rinse.userData.liq, 0.003, mbH(35)); setCol(X.rinse.userData.liq.material, new THREE.Color(0xdcecff));
  print(0.03, 0.01, X.rinse, 0, 0.055, 0.027, [{ t: "rinçage", b: true, s: 0.7, c: "#ffffff" }]);
  const pr = new THREE.Group(); pr.position.set(-0.33, 0.15, -0.14); g.add(pr);
  cyl(0.0065, 0.0065, 0.17, M.epoxyBlack, pr, 0, 0, 0, 24); cyl(0.0072, 0.0072, 0.012, M.rubber, pr, 0, 0.088, 0, 24); cyl(0.0058, 0.0058, 0.035, M.glass, pr, 0, -0.1, 0, 20).castShadow = false; sph(0.006, M.glass, pr, 0, -0.118, 0).castShadow = false;
  print(0.012, 0.05, pr, 0, 0.03, 0.0067, [{ t: "pH", b: true, s: 0.3, c: "#ffffff" }]);
  tool("probe", pr, [0, 0.1, 0]); X.probe = pr; X.cable = mesh(new THREE.BufferGeometry(), M.wireB, g); X.cable.castShadow = false;
  X.buf = [["7,00", 0x58b35a, -0.24], ["4,01", 0xe0574a, -0.185]].map(([t, c, x]) => { const b = beaker(g, x, -0.13, BK_R, 0.06, [25, 50], [50]); setLiq(b.userData.liq, 0.003, bkH(30)); setCol(b.userData.liq.material, new THREE.Color(c)); b.userData.liq.material.opacity = 0.55; print(0.034, 0.016, b, 0, 0.045, 0.0215, [{ t: "Tampon", s: 0.4, c: "#111" }, { t: "pH " + t, b: true, s: 0.5, c: "#111" }], "#ffffff"); return b; });
  tool("buf7", X.buf[0], [0, 0.08, 0]); tool("buf4", X.buf[1], [0, 0.08, 0]);
  // --- pissette d'eau distillée
  const wsh = new THREE.Group(); wsh.position.set(-0.42, 0, -0.27); g.add(wsh);
  const ldpeT = new THREE.MeshPhysicalMaterial({ color: 0xf2f4f0, roughness: 0.45, transparent: true, opacity: 0.72, clearcoat: 0.3, depthWrite: false }), wBlue = std(0x1f6fc4, 0.42);
  lathe([[0, 0], [0.027, 0], [0.031, 0.005], [0.031, 0.098], [0.029, 0.112], [0.017, 0.126], [0.0145, 0.138], [0, 0.138]], ldpeT, wsh, 0, 0, 0, 56).castShadow = false;
  cyl(0.0285, 0.0285, 0.095, liquidMat(0xd9ecff, 0.28), wsh, 0, 0.052, 0, 40).castShadow = false; knurlCap(wsh, 0.0165, 0.022, wBlue, 0, 0.149, 0, 24);
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.16, 0], [0, 0.19, 0], [-0.018, 0.202, 0], [-0.045, 0.194, 0], [-0.06, 0.18, 0]].map(V3)), 40, 0.0028, 12, false), wBlue, wsh).castShadow = false;
  wrapLabel(0.0315, 0.05, wsh, 0, 0.065, 0, [{ t: "EAU DISTILLÉE", b: true, s: 0.17 }, { t: "H₂O · laboratoire", s: 0.13 }], "#dfeefb"); tool("wash", wsh, [0, 0.17, 0]);
  zmark(g, "ph");
  // --- test au HCl : 4 verres de montre et flacon compte-gouttes d'acide chlorhydrique dilué
  X.wg = []; X.bub = [];
  for (let i = 0; i < 4; i++) {
    const w = new THREE.Group(); w.position.set(WX[i], 0, WZ); g.add(w);
    lathe([[0, 0.002], [0.012, 0.0022], [0.024, 0.005], [0.033, 0.0105], [0.0345, 0.0115], [0.033, 0.0118], [0.024, 0.0068], [0.012, 0.0036], [0, 0.0034]], M.glass, w, 0, 0, 0, 40).castShadow = false;
    const pile = sph(0.012, soilMat(0xd6bd88), w, 0, 0.004, 0); pile.scale.set(1.25, 0.45, 1.25); pile.visible = false; pile.castShadow = false;
    const wet = cyl(0.016, 0.016, 0.0012, liquidMat(0xeef3f8, 0.55), w, 0, 0.0085, 0, 28); wet.visible = false; wet.castShadow = false;
    const bub = new THREE.Group(); w.add(bub); const bm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1, depthWrite: false });
    for (let k = 0; k < 22; k++) { const b = sph(0.0011 + Math.random() * 0.0012, bm, bub, 0, 0, 0); b.castShadow = false; b.userData = { a: Math.random() * 6.28, r: Math.random() * 0.012, t: Math.random() }; } bub.visible = false;
    print(0.016, 0.016, g, WX[i], 0.0012, WZ + 0.05, [{ t: LETN[i], b: true, s: 0.9, c: "#ffffff" }], "#7a2a2a").rotation.x = -Math.PI / 2;
    w.userData = { pile, wet, bub }; tool("wg" + i, w, [0, 0.04, 0]); X.wg.push(w);
  }
  X.hcl = dropBottle(g, VAR.hclAt ? VAR.hclAt[0] : 0.2, VAR.hclAt ? VAR.hclAt[1] : 0.05, "#c8302b", "HCl dilué", "1 mol/L · corrosif"); tool("hcl", X.hcl, [0, 0.12, 0]);
  zmark(g, "hcl");
  // --- complexe argilo-humique : filtrats d'humus et d'argile, bécher de mélange, 2 tubes, CaCl₂
  X.fH = flask(g, -0.01, -0.3, "Filtrat d'humus", ["colloïdes humiques", "liquide brun"], "#5a3a22", 0x4a2f1c, 0x5a3a22, 0.85); tool("fH", X.fH, [0, 0.15, 0]);
  X.fA = flask(g, 0.07, -0.3, "Filtrat d'argile", ["colloïdes argileux", "liquide opalescent"], "#a0643c", 0xc9a982, 0xa0643c, 0.7); tool("fA", X.fA, [0, 0.15, 0]);
  X.mb = beaker(g, 0.03, -0.17, MB_R, 0.07, [25, 50, 75, 100], [50, 100], "Mélange"); tool("mb", X.mb, [0, 0.09, 0]);
  const rack = new THREE.Group(); rack.position.set(0.18, 0, -0.2); g.add(rack); const rw = std(0x2f6fb0, 0.5);
  rbox(0.1, 0.008, 0.05, 0.003, rw, rack, 0, 0.004, 0); rbox(0.1, 0.006, 0.05, 0.003, rw, rack, 0, 0.07, 0); for (const sx of [-0.046, 0.046]) box(0.006, 0.07, 0.04, rw, rack, sx, 0.037, 0);
  X.T = [testTube(g, 0.155, 0.01, -0.2, "1"), testTube(g, 0.205, 0.01, -0.2, "2")]; tool("tb0", X.T[0], [0, 0.17, 0]); tool("tb1", X.T[1], [0, 0.17, 0]);
  X.cacl = dropBottle(g, 0.25, -0.285, "#3b6db3", "CaCl₂", "0,5 mol/L · ions Ca²⁺"); tool("cacl", X.cacl, [0, 0.12, 0]);
  zmark(g, "cah");
  // --- électrophorèse : tube en U sur potence, électrodes de graphite, générateur 12 V, suspension argilo-humique
  const ux = 0.42, uz = -0.22, ua = 0.03, uy0 = 0.08, uy1 = 0.24; X.U = { x: ux, z: uz, a: ua, y0: uy0, y1: uy1 };
  rbox(0.1, 0.012, 0.08, 0.004, M.standPaint, g, ux, 0.006, uz - 0.08); cyl(0.0055, 0.0055, 0.36, M.steel, g, ux, 0.18, uz - 0.1, 16);
  rbox(0.024, 0.024, 0.024, 0.003, boss, g, ux, 0.2, uz - 0.1); rod([ux, 0.2, uz - 0.088], [ux, 0.2, uz - 0.012], 0.003, M.steel, g); box(0.075, 0.012, 0.012, std(0x1b1d21, 0.6), g, ux, 0.2, uz);
  const upath = [[ux - ua, uy1, uz], [ux - ua, uy0 + ua, uz]]; for (let i = 1; i < 12; i++) { const a = Math.PI + (i / 12) * Math.PI; upath.push([ux + ua * Math.cos(a), uy0 + ua + ua * Math.sin(a), uz]); } upath.push([ux + ua, uy0 + ua, uz], [ux + ua, uy1, uz]);
  const ug = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(upath.map(V3)), 80, 0.0085, 20, false), M.glass, g); ug.castShadow = false; ug.renderOrder = 3;
  X.uL = cyl(0.0074, 0.0074, 1, liquidMat(0x6b4a2a, 0.8), g, ux - ua, 0, uz, 20); X.uR = cyl(0.0074, 0.0074, 1, liquidMat(0x6b4a2a, 0.8), g, ux + ua, 0, uz, 20);
  const bpath = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; bpath.push([ux + ua * Math.cos(a), uy0 + ua + ua * Math.sin(a), uz]); }
  X.uB = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bpath.map(V3)), 40, 0.0074, 16, false), liquidMat(0x6b4a2a, 0.8), g);
  for (const m of [X.uL, X.uR, X.uB]) { m.visible = false; m.castShadow = false; m.renderOrder = 2; }
  X.elec = [-1, 1].map((s) => cyl(0.0025, 0.0025, 0.1, std(0x24262a, 0.6), g, ux + s * ua, uy1 - 0.02, uz, 12));
  X.ubub = [-1, 1].map((s) => { const gr = new THREE.Group(); g.add(gr); const bm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1, depthWrite: false }); for (let k = 0; k < 8; k++) { const b = sph(0.0008, bm, gr, ux + s * ua + (Math.random() - 0.5) * 0.004, 0, uz); b.userData.t = Math.random(); b.castShadow = false; } gr.visible = false; return gr; });
  tool("utube", ug, [ux, 0.27, uz]); X.ug = ug;
  X.pol = [["+", "#d22a24"], ["−", "#111111"]].map(([t, c]) => print(0.016, 0.016, g, ux, 0.215, uz + 0.0065, [{ t, b: true, s: 0.95, c: "#ffffff" }], c));
  const gen = new THREE.Group(); gen.position.set(0.58, 0, -0.27); gen.rotation.y = -0.25; g.add(gen);
  rbox(0.16, 0.085, 0.11, 0.007, std(0xd9dde2, 0.45), gen, 0, 0.043, 0); feet(gen, 0.13, 0.08); rbox(0.15, 0.07, 0.004, 0.003, M.black, gen, 0, 0.045, 0.056);
  rbox(0.07, 0.026, 0.003, 0.002, M.lcdBezel, gen, -0.03, 0.06, 0.0585); X.lcdG = lcd(0.064, 0.02, gen, -0.03, 0.06, 0.0602, "#ffb347", "#160d02"); X.lcdG.set("0.0", "V");
  print(0.12, 0.01, gen, 0, 0.083, 0.0585, [{ t: "GÉNÉRATEUR 0 – 12 V", b: true, s: 0.8 }]); knobDial(gen, 0.045, 0.062, 0.059, 0.01);
  X.genKey = key(gen, 0.026, 0.014, 0.045, 0.028, 0.0585, "ON", std(0x2a8a4a, 0.45));
  X.term = [[-0.04, M.red, "+"], [-0.012, M.black, "−"]].map(([x, mt, t]) => { cyl(0.006, 0.006, 0.012, mt, gen, x, 0.026, 0.062, 16).rotation.x = Math.PI / 2; print(0.012, 0.01, gen, x, 0.013, 0.0585, [{ t, b: true, s: 0.9 }]); g.updateMatrixWorld(true); return g.worldToLocal(gen.localToWorld(new THREE.Vector3(x, 0.026, 0.068))); });
  X.wires = [mesh(new THREE.BufferGeometry(), M.wireR, g), mesh(new THREE.BufferGeometry(), M.wireB, g)];
  tool("gen", gen, [0, 0.12, 0]);
  X.fS = flask(g, 0.31, -0.31, "Suspension CAH", ["argile + humus", "colloïdes dispersés"], "#6b4a2a", 0x6b4a2a, 0x6b4a2a, 0.85); tool("fS", X.fS, [0, 0.15, 0]);
  zmark(g, "elec");
  // --- fixation des cations : 2 entonnoirs garnis de papier-filtre au-dessus de 2 tubes, terre de jardin, bleu de méthylène, éosine
  X.P = []; X.PT = []; X.Psoil = []; X.Pliq = []; X.Pdrop = [];
  const prk = std(0x8a6a48, 0.6); rbox(0.2, 0.01, 0.07, 0.003, prk, g, 0.73, 0.005, -0.22); for (const sx of [-0.095, 0.095]) box(0.01, 0.2, 0.05, prk, g, 0.73 + sx, 0.1, -0.22); rbox(0.2, 0.008, 0.06, 0.003, prk, g, 0.73, 0.2, -0.22); rbox(0.2, 0.006, 0.05, 0.003, prk, g, 0.73, 0.07, -0.22);
  [0.68, 0.78].forEach((x, k) => {
    const T = testTube(g, x, 0.01, -0.22, ["A", "B"][k]); X.PT.push(T);
    const F = new THREE.Group(); F.position.set(x, 0.165, -0.22); g.add(F); X.P.push(F);
    lathe([[0.0035, 0], [0.0035, 0.05], [0.036, 0.09], [0.0368, 0.0925], [0.0348, 0.0918], [0.0026, 0.0512], [0.0026, 0], [0.0035, 0]], M.glass, F, 0, 0, 0, 40).castShadow = false;
    const pap = mesh(new THREE.CylinderGeometry(0.032, 0.004, 0.036, 28, 1, true), std(0xf6f6f2, 0.9, 0, { side: THREE.DoubleSide }), F, 0, 0.072, 0); pap.castShadow = false;
    const so = mesh(new THREE.CylinderGeometry(0.02, 0.006, 0.016, 28), soilMat(0x4a3324), F, 0, 0.064, 0); so.visible = false; so.castShadow = false; X.Psoil.push(so);
    const lq = mesh(new THREE.CylinderGeometry(0.026, 0.02, 0.012, 28), liquidMat(0x2b55c9, 0.85), F, 0, 0.078, 0); lq.visible = false; lq.castShadow = false; X.Pliq.push(lq);
    const d = sph(0.0018, liquidMat(0xeef3f8, 0.85), g, x, 0.16, -0.22); d.visible = false; d.castShadow = false; X.Pdrop.push(d);
    print(0.07, 0.008, g, x, 0.2, -0.189, [{ t: "Entonnoir " + ["A", "B"][k], b: true, s: 0.8, c: "#2a1d10" }]);
    tool("pf" + k, F, [0, 0.12, 0]); tool("pt" + k, T, [0, 0.17, 0]);
  });
  X.fB = flask(g, 0.64, -0.05, "Bleu de méthylène", ["colorant cationique (+)", "solution diluée"], "#2b55c9", 0x2b55c9, 0x2b55c9, 0.85); tool("fB", X.fB, [0, 0.15, 0]);
  X.fE = flask(g, 0.72, -0.05, "Éosine", ["colorant anionique (−)", "solution diluée"], "#e04a7a", 0xf0508a, 0xe04a7a, 0.8); tool("fE", X.fE, [0, 0.15, 0]);
  const tj = new THREE.Group(); tj.position.set(0.82, 0, -0.06); g.add(tj);
  lathe([[0, 0], [0.038, 0], [0.041, 0.004], [0.041, 0.095], [0.036, 0.101], [0.033, 0.103], [0.033, 0.114], [0, 0.114]], M.glass, tj, 0, 0, 0, 44).castShadow = false;
  cyl(0.0385, 0.0385, 0.078, soilMat(0x4a3324), tj, 0, 0.043, 0, 36).castShadow = false;
  mesh(new THREE.CylinderGeometry(0.0412, 0.0412, 0.046, 44, 1, true, -0.95, 1.9), std(0xffffff, 0.6, 0, { map: labelTex("Terre", ["de jardin : argile + humus", "riche en CAH"], "#4a3324") }), tj, 0, 0.05, 0).castShadow = false;
  tj.userData.cap = knurlCap(tj, 0.036, 0.02, std(0x4a3324, 0.45), 0, 0.124, 0, 28); tool("terre", tj, [0, 0.14, 0]); X.terre = tj;
  zmark(g, "dye");
  // --- bac à déchets, cahier
  const bin = new THREE.Group(); bin.position.set(VAR.bin[0], 0, VAR.bin[1]); g.add(bin);
  lathe([[0, 0], [0.062, 0], [0.065, 0.004], [0.07, 0.115], [0.074, 0.118], [0.074, 0.122], [0.068, 0.122], [0.068, 0.118], [0.063, 0.006], [0, 0.006]], std(0x7d8791, 0.6), bin, 0, 0, 0, 40).castShadow = false;
  mesh(new THREE.CylinderGeometry(0.0705, 0.067, 0.035, 40, 1, true, -1.2, 2.4), std(0xffffff, 0.6, 0, { map: canvasTex(512, 160, (x, w, h) => { x.fillStyle = "#f2b728"; x.fillRect(0, 0, w, h); x.fillStyle = "#111"; x.font = "bold 46px Arial"; x.textAlign = "center"; x.fillText("DÉCHETS", w / 2, 62); x.font = "bold 30px Arial"; x.fillText("sols · solutions", w / 2, 110); x.fillRect(0, 140, w, 8); }) }), bin, 0, 0.075, 0).castShadow = false;
  tool("bin", bin, [0, 0.14, 0]);
  const cah = rbox(0.21, 0.008, 0.29, 0.002, std(0x2f6b3a, 0.6), g, VAR.cahier[0], 0.004, VAR.cahier[1]); cah.rotation.y = -0.1;
  print(0.19, 0.27, cah, 0, 0.0045, 0, VAR.cahierLines, "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  // --- grains, gouttes et filets animés
  X.fallP = new THREE.Group(); g.add(X.fallP); X.fallM = soilMat(0xd6bd88); for (let i = 0; i < 14; i++) { const p = sph(0.0024, X.fallM, X.fallP, 0, 0, 0); p.castShadow = false; } X.fallP.visible = false;
  X.arcW = mesh(new THREE.BufferGeometry(), liquidMat(0x9fc4ea, 0.9), g); X.arcF = mesh(new THREE.BufferGeometry(), liquidMat(0x6b4a2a, 0.85), g); X.arcBin = mesh(new THREE.BufferGeometry(), liquidMat(0xb8a27a, 0.8), g);
  for (const m of [X.arcW, X.arcF, X.arcBin]) { m.visible = false; m.castShadow = false; m.renderOrder = 3; }
  X.drop = sph(0.0019, liquidMat(0xeef3f8, 0.85), g, 0, 0, 0); X.drop.visible = false; X.drop.castShadow = false;
  zmark(g, "all"); for (const [o, z] of ZOBJ) if (z !== "all" && !z.split(" ").some(VZ)) g.remove(o);
  glassEdges(g);
}
