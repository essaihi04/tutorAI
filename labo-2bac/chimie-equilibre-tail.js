/* ============================================================ 2ᵉ Bac PC BIOF · Chimie · Transformations dans les deux sens · État d'équilibre
   TP du cadre de référence : « avancement final d'une réaction acide-base » et « détermination de la constante d'équilibre ».
   Réaction étudiée : l'acide éthanoïque avec l'eau, transformation limitée (τ < 1) :
       CH₃COOH(aq) + H₂O(l) ⇌ CH₃COO⁻(aq) + H₃O⁺(aq)
   Pour un volume V de solution de concentration C (tableau d'avancement) :
       x_max = C·V ; x_f = [H₃O⁺]éq·V avec [H₃O⁺]éq = 10^(−pH) ; τ = x_f/x_max = [H₃O⁺]éq/C
       Qr,éq = [CH₃COO⁻]éq·[H₃O⁺]éq/[CH₃COOH]éq = [H₃O⁺]éq²/(C − [H₃O⁺]éq) = K (constante d'équilibre, ne dépend que de T)
   Solutions : S0 = solution mère C₀ = 1,00·10⁻² mol/L ; S1 = 10,0 mL de S0 dans une fiole jaugée de 50,0 mL (C₀/5) ;
               S2 = 10,0 mL de S0 dans une fiole jaugée de 100,0 mL (C₀/10). Dilution : C = C₀·V₀/V_f.
   Constantes (sources) :
   - K(CH₃COOH/CH₃COO⁻, 25 °C) = 1,75·10⁻⁵ (pKa = 4,756) : Harned & Ehlers, JACS 54 (1932) 1350 (Ka = 1,754·10⁻⁵ à 25 °C) ;
     CRC Handbook of Chemistry and Physics, « Dissociation constants of organic acids in aqueous solution » (pKa = 4,756).
     Valeurs attendues (concentrations, sans coefficients d'activité, comme au programme) : pH(S0) = 3,39, τ = 4,1 % ;
     pH(S1) = 3,75, τ = 8,9 % ; pH(S2) = 3,91, τ = 12,4 % ; K = 1,75·10⁻⁵ pour les trois.
   - Tampons d'étalonnage du commerce : pH 4,00 (rouge, hydrogénophtalate) et pH 7,00 (vert, phosphates) à 25 °C
     (NIST SRM 185 / 186 : 4,005 et 6,865 ; tampons techniques à 4,00 et 7,00 ± 0,02).
   - Électrode de verre combinée : pente réelle 92 à 97 % de la pente théorique (59,16 mV/pH à 25 °C) et décalage du zéro de
     ± 0,1 à 0,25 unité pH tant que l'appareil n'est pas étalonné (notices Hanna / Mettler-Toledo « pH electrode slope »).
     Temps de réponse : quelques secondes dans un tampon, plus long (20 à 60 s) dans une solution diluée peu conductrice ;
     ici raccourci (constante de temps ≈ 1 à 2,5 s, signalé dans les explications).
   - Fioles jaugées classe A : 50 mL ± 0,06 mL ; 100 mL ± 0,10 mL. Pipette jaugée 10 mL classe A : ± 0,02 mL (ISO 1042 / ISO 648).
   - Électrode non rincée : il reste ≈ 0,05 mL de la solution précédente sur le verre (ordre de grandeur des notices) ; un tampon
     apporte une base (≈ 1,5·10⁻⁵ mol/L pour le tampon 4, ≈ 2,5·10⁻⁵ mol/L pour le tampon 7 dans 50 mL), une solution plus
     concentrée apporte de l'acide (1/1000 de sa concentration). Bruit de mesure de l'appareil : ± 0,006 unité pH (lecture au centième).
   Température : salle et solutions à 25 °C (pH-mètre à compensation automatique). */
const KA = 1.75e-5, C0 = 1.0e-2, VPIP = 10, VSOL = 50, B4 = 1.5e-5, B7 = 2.5e-5, VIMM = 34;
const BK_RI = 0.0245, BK_H = 0.072, BKZ = -0.12;
const SOLS = [{ id: "s0", n: "S0", Cn: 1.0e-2, f: null, x: -0.02 }, { id: "s1", n: "S1", Cn: 2.0e-3, f: "f50", x: 0.075 }, { id: "s2", n: "S2", Cn: 1.0e-3, f: "f100", x: 0.17 }];
const FIO = {
  f50: { x: -0.25, z: -0.28, Vn: 50, tol: 0.06, i: 1, cap: 0x1e5fb0, prof: [[0, 0.0158], [0.008, 0.0184], [0.022, 0.0191], [0.036, 0.0161], [0.048, 0.009], [0.056, 0.0058], [0.15, 0.0058]] },
  f100: { x: -0.4, z: -0.29, Vn: 100, tol: 0.1, i: 2, cap: 0xd9a21a, prof: [[0, 0.0203], [0.01, 0.0233], [0.028, 0.024], [0.046, 0.0203], [0.06, 0.0113], [0.068, 0.0068], [0.19, 0.0068]] },
};
const STOCKP = { x: -0.56, z: -0.24 }, PIP_HOME = [-0.17, 0.009, 0.035], PIP_ROT = [0, 0, Math.PI / 2];
const WBP = { x: -0.14, z: 0.15 }, TPP = { tp7: { x: 0.27, z: 0.03 }, tp4: { x: 0.35, z: 0.03 } }, PHMP = { x: 0.46, z: -0.3 }, BINP = { x: 0.6, z: 0.09 };
const PROBE_HOME = [0.25, 0.17, -0.32];
const setCol = (mat, c) => { mat.color.copy(c instanceof THREE.Color ? c : new THREE.Color(c)).convertSRGBToLinear(); };
const r2 = (x) => Math.round(x * 100) / 100;
const hBk = (V) => (V * 1e-6) / (Math.PI * BK_RI * BK_RI); // hauteur du liquide dans un bécher 100 mL (m)
const R_TP = 0.0198, hTp = (V) => (V * 1e-6) / (Math.PI * R_TP * R_TP);
const pose = (tx, ty, tz, th, len) => [tx + len * Math.sin(th), ty - len * Math.cos(th), tz]; // bouche (à len de l'origine) au point visé
const SI = (id) => SOLS.findIndex((s) => s.id === id);
const e3 = (x, d = 2) => fmt(x * 1e3, d); // en 10⁻³
// fiole jaugée : rayon intérieur r(y) linéaire par morceaux, table du volume (mL) en fonction de la hauteur, trait de jauge au volume nominal
const FIO_Y0 = 0.0016; // épaisseur du fond
function fioR(F, y) { const p = F.prof; if (y <= 0) return p[0][1]; for (let j = 0; j < p.length - 1; j++) if (y <= p[j + 1][0]) return p[j][1] + ((p[j + 1][1] - p[j][1]) * (y - p[j][0])) / (p[j + 1][0] - p[j][0]); return p[p.length - 1][1]; }
for (const k in FIO) { const F = FIO[k], top = F.prof[F.prof.length - 1][0], n = Math.round(top / 0.0002); F.tH = [0]; F.tV = [0];
  for (let i = 1; i <= n; i++) { const y = i * 0.0002, r = fioR(F, y - 0.0001); F.tH.push(y); F.tV.push(F.tV[i - 1] + Math.PI * r * r * 0.0002 * 1e6); }
  F.top = top; F.Vmax = F.tV[n - 8]; F.markY = FIO_Y0 + fioHraw(F, F.Vn); }
function fioHraw(F, V) { const t = F.tV; if (V <= 0) return 0; for (let i = 1; i < t.length; i++) if (t[i] >= V) return F.tH[i - 1] + ((V - t[i - 1]) / (t[i] - t[i - 1])) * 0.0002; return F.top; }
const fioH = (k, V) => FIO_Y0 + fioHraw(FIO[k], V);

// graduations (traits sombres à contour blanc, côté avant) : marks = [{ y (m, depuis le bas de la zone), long, txt }]
function gradTex(H, marks, w = 256) {
  const hp = 1024; return canvasTex(w, hp, (x) => {
    x.clearRect(0, 0, w, hp); x.lineCap = "round";
    for (const m of marks) { const py = hp - (m.y / H) * hp, L = m.long ? w * 0.5 : w * 0.28; for (const [c, lw] of [["rgba(255,255,255,.9)", 7], ["#18202b", 3]]) { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(w * 0.08, py); x.lineTo(w * 0.08 + L, py); x.stroke(); }
      if (m.txt) { x.font = "bold 40px Arial"; x.textAlign = "left"; x.textBaseline = "middle"; x.lineWidth = 6; x.strokeStyle = "rgba(255,255,255,.9)"; x.strokeText(m.txt, w * 0.62, py); x.fillStyle = "#18202b"; x.fillText(m.txt, w * 0.62, py); } }
  });
}
// liquide d'une fiole : profil intérieur coupé à la hauteur h
function fioLiqGeo(k, V) {
  const F = FIO[k], h = fioHraw(F, V), pts = [new THREE.Vector2(0, FIO_Y0)];
  for (const [y, r] of F.prof) { if (y >= h) break; pts.push(new THREE.Vector2(Math.max(0.0005, r - 0.0003), FIO_Y0 + y)); }
  pts.push(new THREE.Vector2(Math.max(0.0005, fioR(F, h) - 0.0003), FIO_Y0 + h), new THREE.Vector2(0, FIO_Y0 + h));
  return new THREE.LatheGeometry(pts, 40);
}

function buildBench(g) {
  M.rubber = std(0x15171a, 0.9); M.keyGrey = std(0x4b525b, 0.5); M.lcdBezel = std(0x111317, 0.35);
  M.epoxyBlack = new THREE.MeshPhysicalMaterial({ color: 0x1b1d21, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  const water = 0x9fc4ea;
  // --- flacon de solution mère d'acide éthanoïque, bouchon vissé
  const sk = new THREE.Group(); sk.position.set(STOCKP.x, 0, STOCKP.z); g.add(sk); X.stock = sk;
  lathe([[0, 0], [0.038, 0], [0.041, 0.005], [0.041, 0.14], [0.034, 0.158], [0.016, 0.172], [0.0145, 0.174], [0.0145, 0.19], [0, 0.19]], M.glass, sk, 0, 0, 0, 48).castShadow = false;
  X.stockLiq = cyl(0.0385, 0.0385, 0.12, liquidMat(water, 0.6), sk, 0, 0.065, 0, 40); X.stockLiq.castShadow = false;
  X.stockNeck = cyl(0.013, 0.02, 0.04, X.stockLiq.material, sk, 0, 0.168, 0, 24); X.stockNeck.castShadow = false; X.stockNeck.visible = false;
  mesh(new THREE.CylinderGeometry(0.0415, 0.0415, 0.075, 48, 1, true, -1.3, 2.6), std(0xffffff, 0.6, 0, { map: labelTex("Acide éthanoïque", ["CH₃COOH(aq) · solution mère S0", "C₀ = 1,00·10⁻² mol/L · 25 °C", "M(CH₃COOH) = 60,05 g/mol"], "#2a6fb0") }), sk, 0, 0.075, 0).castShadow = false;
  sk.userData.cap = knurlCap(sk, 0.0175, 0.022, std(0x2a6fb0, 0.45), 0, 0.2, 0, 26);
  tool("stock", sk, [0, 0.24, 0]);
  // --- pipette jaugée 10 mL (origine : la pointe) et sa poire, posée sur deux supports
  for (const dx of [0.04, 0.24]) rbox(0.016, 0.012, 0.024, 0.003, std(0x3a3f46, 0.5), g, PIP_HOME[0] - dx, 0.006, PIP_HOME[2]);
  const pp = new THREE.Group(); pp.position.set(...PIP_HOME); pp.rotation.set(...PIP_ROT); g.add(pp); X.pip = pp;
  lathe([[0, 0], [0.0009, 0], [0.0022, 0.02], [0.0022, 0.08], [0.007, 0.1], [0.007, 0.14], [0.0022, 0.16], [0.0022, 0.25], [0, 0.25]], M.glass, pp, 0, 0, 0, 24).castShadow = false;
  cyl(0.0024, 0.0024, 0.0008, std(0x1b1d21, 0.5), pp, 0, 0.165, 0, 16); cyl(0.0026, 0.0026, 0.006, std(0xd0212a, 0.5), pp, 0, 0.232, 0, 16); // trait de jauge, anneau rouge 10 mL
  print(0.03, 0.007, pp, 0, 0.12, 0.0074, [{ t: "10 mL · classe A", b: true, s: 0.9, c: "#1e4f9c" }], null, "#1e4f9c");
  X.pipLiq = new THREE.Group(); pp.add(X.pipLiq); X.pipLiq.visible = false; const plm = liquidMat(water, 0.85);
  X.pipPieces = [[0.003, 0.08, 0.0017], [0.08, 0.14, 0.0064], [0.14, 0.25, 0.0017]].map(([y0, y1, r]) => { const c = cyl(r, r, 1, plm, X.pipLiq, 0, 0, 0, 14); c.castShadow = false; c.userData.y = [y0, y1]; return c; });
  lathe([[0, 0], [0.0052, 0], [0.0052, 0.008], [0.0095, 0.013], [0.0155, 0.024], [0.0162, 0.034], [0.013, 0.044], [0.0075, 0.05], [0.005, 0.056], [0.005, 0.062], [0, 0.062]], std(0xc8261e, 0.55), pp, 0, 0.25, 0, 32);
  cyl(0.009, 0.009, 0.31, new THREE.MeshBasicMaterial({ visible: false }), pp, 0, 0.155, 0, 10).castShadow = false; // zone de clic élargie
  tool("pip", pp, [0, 0.3, 0]);
  // --- fioles jaugées 50 mL et 100 mL (trait de jauge annulaire, bouchon)
  for (const k in FIO) {
    const F = FIO[k], fg = new THREE.Group(); fg.position.set(F.x, 0, F.z); g.add(fg); X[k] = fg;
    const out = [[0, 0], ...F.prof.map(([y, r]) => [r + 0.0013, y + FIO_Y0]), [F.prof[F.prof.length - 1][1] + 0.0028, F.top + FIO_Y0 + 0.003], [F.prof[F.prof.length - 1][1], F.top + FIO_Y0 + 0.003], ...F.prof.slice().reverse().map(([y, r]) => [r, y + FIO_Y0]), [0, FIO_Y0]];
    const gl = lathe(out, M.glass, fg, 0, 0, 0, 48); gl.castShadow = false; gl.renderOrder = 3;
    const rn = F.prof[F.prof.length - 1][1]; mesh(new THREE.TorusGeometry(rn + 0.0014, 0.00045, 6, 40), std(0x111418, 0.5), fg, 0, F.markY, 0).rotation.x = Math.PI / 2;
    print(0.03, 0.017, fg, 0, 0.02, fioR(F, 0.019) + 0.0018, [{ t: F.Vn + " mL", b: true, s: 0.45, c: "#1d2836" }, { t: "± " + fmt(F.tol, 2) + " mL · 20 °C", s: 0.24, c: "#1d2836" }, { t: "classe A", s: 0.22, c: "#1d2836" }], "#f4f4ef");
    X[k + "Liq"] = mesh(new THREE.BufferGeometry(), liquidMat(water, 0.62), fg); X[k + "Liq"].castShadow = false; X[k + "Liq"].renderOrder = 3.5; X[k + "Liq"].visible = false; X[k + "Liq"].userData.V = -1;
    X[k + "Flq"] = cyl(0.009, 0.009, 1, X[k + "Liq"].material, fg, 0, 0, 0, 20); X[k + "Flq"].visible = false; X[k + "Flq"].castShadow = false;
    fg.userData.cap = knurlCap(fg, rn + 0.0022, 0.016, std(F.cap, 0.45), 0, F.top + FIO_Y0 + 0.006, 0, 18);
    const hz = cyl(0.024, 0.024, F.top + 0.02, new THREE.MeshBasicMaterial({ visible: false }), fg, 0, (F.top + 0.02) / 2, 0, 12); hz.castShadow = false; // zone de clic élargie (col fin)
    tool(k, fg, [0, F.top + 0.05, 0]);
  }
  // --- trois béchers 100 mL forme basse : S0, S1, S2
  X.bks = SOLS.map((s, i) => {
    const bk = new THREE.Group(); bk.position.set(s.x, 0, BKZ); g.add(bk);
    const gb = lathe([[0, 0], [BK_RI + 0.0015, 0], [BK_RI + 0.0015, BK_H], [BK_RI + 0.0035, BK_H + 0.003], [BK_RI + 0.0012, BK_H + 0.003], [BK_RI, BK_H - 0.002], [BK_RI, 0.004], [0, 0.004]], M.glass, bk, 0, 0, 0, 48); gb.castShadow = false; gb.renderOrder = 3;
    mesh(new THREE.TorusGeometry(BK_RI + 0.0016, 0.0011, 8, 40), M.glass, bk, 0, BK_H + 0.002, 0).rotation.x = Math.PI / 2;
    const bm = []; for (let v = 10; v <= 80; v += 10) bm.push({ y: hBk(v), long: v % 20 === 0, txt: v % 20 === 0 ? String(v) : "" });
    const gr = mesh(new THREE.CylinderGeometry(BK_RI + 0.0017, BK_RI + 0.0017, 0.064, 32, 1, true, -0.55, 1.1), new THREE.MeshStandardMaterial({ map: gradTex(0.064, bm), transparent: true, depthWrite: false, roughness: 0.4 }), bk, 0, 0.004 + 0.032, 0); gr.castShadow = false; gr.renderOrder = 4; gr.rotation.y = 0.9;
    print(0.026, 0.02, bk, -0.012, 0.052, BK_RI + 0.0025, [{ t: s.n, b: true, s: 0.62, c: "#1d2836" }, { t: "100 mL", s: 0.26, c: "#1d2836" }], "#f4f4ef").rotation.y = -0.45;
    const lq = cyl(BK_RI - 0.0003, BK_RI - 0.0003, 1, liquidMat(water, 0.66), bk, 0, 0, 0, 40); lq.castShadow = false; lq.renderOrder = 3.5; lq.visible = false; bk.userData.liq = lq;
    tool(s.id, bk, [0, 0.1, 0]); return bk;
  });
  // --- solutions tampons pH 7,00 (vert) et pH 4,00 (rouge), béchers 50 mL étiquetés
  for (const [k, col, t] of [["tp7", 0x3aa655, "7,00"], ["tp4", 0xd9443a, "4,00"]]) {
    const P = TPP[k], st = new THREE.Group(); st.position.set(P.x, 0, P.z); g.add(st); X[k] = st;
    const sg = lathe([[0, 0], [R_TP + 0.0017, 0], [R_TP + 0.0017, 0.062], [R_TP + 0.0037, 0.065], [R_TP + 0.0007, 0.065], [R_TP, 0.06], [R_TP, 0.003], [0, 0.003]], M.glass, st, 0, 0, 0, 40); sg.castShadow = false; sg.renderOrder = 3;
    const sl = cyl(R_TP - 0.0003, R_TP - 0.0003, hTp(30), liquidMat(col, 0.72), st, 0, 0.003 + hTp(30) / 2, 0, 32); sl.castShadow = false; sl.renderOrder = 3.5;
    wrapLabel(R_TP + 0.002, 0.024, st, 0, 0.047, 0, [{ t: "TAMPON", b: true, s: 0.22, c: "#1d2836" }, { t: "pH " + t, b: true, s: 0.26, c: "#1d2836" }, { t: "25 °C", s: 0.18, c: "#1d2836" }], k === "tp7" ? "#dff3e3" : "#fbe0dc");
    tool(k, st, [0, 0.09, 0]);
  }
  // --- pH-mètre (afficheur pH + ligne d'état de l'étalonnage)
  const pm = new THREE.Group(); pm.position.set(PHMP.x, 0, PHMP.z); pm.rotation.y = -0.3; g.add(pm); X.phm = pm;
  rbox(0.17, 0.05, 0.13, 0.007, std(0x2b3036, 0.45), pm, 0, 0.026, 0); feet(pm, 0.14, 0.1);
  const face = new THREE.Group(); face.position.set(0, 0.051, 0); face.rotation.x = -Math.PI / 2 + 0.22; pm.add(face);
  rbox(0.155, 0.11, 0.004, 0.003, M.black, face, 0, 0, 0); rbox(0.12, 0.052, 0.003, 0.002, M.lcdBezel, face, 0, 0.022, 0.0025);
  X.lcdPH = lcd(0.11, 0.03, face, 0, 0.028, 0.0045, "#8ef58b", "#07110a"); X.lcdPH.set("----", "pH");
  X.lcdCal = lcd(0.11, 0.013, face, 0, 0.0065, 0.0045, "#8ef58b", "#07110a"); X.lcdCal.set("CAL : —", "25,0 °C");
  print(0.12, 0.009, face, 0, -0.0095, 0.0025, [{ t: "pH-MÈTRE · ATC · 25 °C", b: true, s: 0.75 }]);
  [["ON", -0.045], ["CAL", -0.015], ["pH/mV", 0.015], ["HOLD", 0.045]].forEach(([t, x]) => { const k = key(face, 0.024, 0.012, x, -0.033, 0.003, t, t === "CAL" ? std(0x2b59aa, 0.45) : M.keyGrey); if (t === "CAL") X.calKey = k; });
  print(0.06, 0.008, pm, 0.04, 0.012, 0.0655, [{ t: "LABOTEK P-210", b: true, s: 0.9, c: "#9aa3ad" }]);
  tool("phm", pm, [0, 0.12, 0]);
  // potence et pince de l'électrode
  const sd = new THREE.Group(); sd.position.set(PROBE_HOME[0] + 0.05, 0, PROBE_HOME[2]); g.add(sd);
  rbox(0.1, 0.014, 0.075, 0.004, M.standPaint, sd, 0.02, 0.007, 0); cyl(0.0055, 0.0055, 0.3, M.steel, sd, 0, 0.157, 0, 24);
  const boss = rbox(0.022, 0.024, 0.022, 0.003, M.alu, sd, 0, 0.225, 0); cyl(0.003, 0.003, 0.012, M.steel, boss, 0.014, 0, 0, 12).rotation.z = Math.PI / 2; sph(0.0045, M.black, boss, 0.021, 0, 0);
  cyl(0.004, 0.004, 0.04, M.steel, sd, -0.025, 0.225, 0, 16).rotation.z = Math.PI / 2;
  for (const z of [-0.0095, 0.0095]) box(0.012, 0.012, 0.004, std(0xc0392b, 0.6), sd, -0.05, 0.225, z);
  // électrode de pH combinée : corps époxy, tige et bulbe de verre
  const pr = new THREE.Group(); pr.position.set(...PROBE_HOME); g.add(pr); X.probe = pr;
  cyl(0.0065, 0.0065, 0.17, M.epoxyBlack, pr, 0, 0, 0, 24); cyl(0.0072, 0.0072, 0.012, M.rubber, pr, 0, 0.088, 0, 24);
  cyl(0.0058, 0.0058, 0.035, M.glass, pr, 0, -0.1, 0, 20).castShadow = false; sph(0.006, M.glass, pr, 0, -0.118, 0).castShadow = false;
  cyl(0.0022, 0.0022, 0.022, std(0xd8d6cf, 0.3, 1), pr, 0, -0.1, 0, 10);
  print(0.008, 0.05, pr, 0, 0.02, 0.0066, [{ t: "pH", b: true, s: 0.16 }]);
  X.cable = mesh(new THREE.BufferGeometry(), M.wireB, g); X.cable.castShadow = false; X.cableKey = "";
  cyl(0.013, 0.013, 0.2, new THREE.MeshBasicMaterial({ visible: false }), pr, 0, -0.01, 0, 10).castShadow = false; // zone de clic élargie
  tool("probe", pr, [0, 0.11, 0]);
  // pissette d'eau distillée
  const wb = new THREE.Group(); wb.position.set(WBP.x, 0, WBP.z); g.add(wb); X.wash = wb;
  const ldpeT = new THREE.MeshPhysicalMaterial({ color: 0xf2f4f0, roughness: 0.45, transparent: true, opacity: 0.72, clearcoat: 0.3, depthWrite: false }), wBlue = std(0x1f6fc4, 0.42);
  lathe([[0, 0], [0.027, 0], [0.031, 0.005], [0.031, 0.098], [0.029, 0.112], [0.017, 0.126], [0.0145, 0.138], [0, 0.138]], ldpeT, wb, 0, 0, 0, 48).castShadow = false;
  cyl(0.0285, 0.0285, 0.09, liquidMat(water, 0.6), wb, 0, 0.05, 0, 36).castShadow = false;
  knurlCap(wb, 0.0165, 0.022, wBlue, 0, 0.149, 0, 24);
  const tp = new THREE.CatmullRomCurve3([[0, 0.16, 0], [0, 0.19, 0], [-0.018, 0.202, 0], [-0.045, 0.194, 0], [-0.06, 0.18, 0]].map(V3)); mesh(new THREE.TubeGeometry(tp, 30, 0.0028, 10, false), wBlue, wb).castShadow = false;
  wrapLabel(0.0315, 0.05, wb, 0, 0.065, 0, [{ t: "EAU DISTILLÉE", b: true, s: 0.17 }, { t: "H₂O · rinçage", s: 0.13 }], "#dfeefb");
  tool("wash", wb, [0, 0.22, 0]);
  // bac à déchets (solutions aqueuses)
  const bin = new THREE.Group(); bin.position.set(BINP.x, 0, BINP.z); g.add(bin); X.bin = bin;
  lathe([[0, 0], [0.05, 0], [0.052, 0.004], [0.056, 0.105], [0.06, 0.108], [0.06, 0.112], [0.054, 0.112], [0.054, 0.108], [0.051, 0.006], [0, 0.006]], std(0x7d8791, 0.6), bin, 0, 0, 0, 40).castShadow = false;
  mesh(new THREE.CylinderGeometry(0.0575, 0.054, 0.034, 40, 1, true, -1.2, 2.4), std(0xffffff, 0.6, 0, { map: canvasTex(512, 160, (x, w, h) => { x.fillStyle = "#f2b728"; x.fillRect(0, 0, w, h); x.fillStyle = "#111"; x.font = "bold 44px Arial"; x.textAlign = "center"; x.fillText("DÉCHETS", w / 2, 58); x.font = "bold 30px Arial"; x.fillText("solutions aqueuses", w / 2, 106); x.fillRect(0, 140, w, 8); }) }), bin, 0, 0.07, 0).castShadow = false;
  tool("bin", bin, [0, 0.14, 0]);
  // filets, jets et gouttes animés
  X.arc = mesh(new THREE.BufferGeometry(), liquidMat(water, 0.85), g); X.arcW = mesh(new THREE.BufferGeometry(), liquidMat(water, 0.85), g);
  for (const m of [X.arc, X.arcW]) { m.visible = false; m.castShadow = false; m.renderOrder = 3.6; }
  X.drop = sph(0.0018, liquidMat(water, 0.9), g, 0, 0, 0); X.drop.visible = false; X.drop.castShadow = false;
  // cahier de TP, lunettes
  const nb = rbox(0.21, 0.008, 0.27, 0.002, std(0x2c4a7a, 0.6), g, -0.64, 0.004, 0.13); nb.rotation.y = 0.1;
  print(0.19, 0.25, nb, 0, 0.0045, 0, [{ t: "TP · Avancement final · constante K", b: true, s: 0.04, y: 0.07 }, { t: "CH₃COOH + H₂O ⇌ CH₃COO⁻ + H₃O⁺", s: 0.037, y: 0.15 }, { t: "dilution : C = C₀·V₀ / V_f", s: 0.036, y: 0.23 }, { t: "[H₃O⁺]éq = 10^(−pH)", s: 0.038, y: 0.31 }, { t: "x_max = C·V ; x_f = [H₃O⁺]éq·V", s: 0.034, y: 0.39 }, { t: "τ = x_f / x_max", s: 0.038, y: 0.47 }, { t: "Qr,éq = [CH₃COO⁻]éq·[H₃O⁺]éq / [CH₃COOH]éq", s: 0.028, y: 0.55 }, { t: "étalonner · rincer l'électrode", s: 0.032, y: 0.65 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  const gog = new THREE.Group(); gog.position.set(0.44, 0.012, 0.24); gog.rotation.y = -0.5; g.add(gog);
  for (const x of [-0.03, 0.03]) { const lens = mesh(new THREE.SphereGeometry(0.026, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M.glass, gog, x, 0, 0); lens.scale.set(1, 0.5, 0.9); lens.castShadow = false; mesh(new THREE.TorusGeometry(0.026, 0.003, 8, 32), std(0x2a2e33, 0.5), gog, x, 0, 0).rotation.x = Math.PI / 2; }
  box(0.012, 0.005, 0.004, std(0x2a2e33, 0.5), gog, 0, 0.004, 0);
  glassEdges(g);
}

/* ------------------------------------------------------------ état physique */
const ST = {};
const fioV = (k) => ST.F[k].Va + ST.F[k].Vw;
const fioC = (k) => { const v = fioV(k); return v > 0 ? (C0 * ST.F[k].Va) / v : 0; }; // concentration réelle dans la fiole
const meniscus = (k) => (fioH(k, fioV(k)) - FIO[k].markY) * 1000; // mm (négatif : sous le trait)
function pHof(C, b) { if (C <= 0) return 7; const s = KA + b, h = (-s + Math.sqrt(s * s + 4 * KA * Math.max(1e-12, C - b))) / 2; return -Math.log10(Math.max(1e-12, h)); }
const pHtrue = (i) => { const B = ST.B[i]; return B.V > 0 ? pHof(B.C + B.dC, B.b) : null; };
const pHpure = (i) => { const B = ST.B[i]; return B.V > 0 ? pHof(B.C, 0) : null; };
const liqPH = (at) => (at === "tp4" ? 4.0 : at === "tp7" ? 7.0 : SI(at) >= 0 ? pHtrue(SI(at)) : null);
const calState = () => (ST.cal7 && ST.cal4 ? "7·4" : ST.cal7 ? "7" : ST.cal4 ? "4" : "—");
const calErr = (p) => (ST.cal7 && ST.cal4 ? 0 : ST.cal7 ? (ST.sr - 1) * (p - 7) : ST.cal4 ? (ST.sr - 1) * (p - 4) : ST.off + (ST.sr - 1) * (p - 7));
const probeImm = () => { const a = ST.probe.at; if (a === "tp4" || a === "tp7") return true; const i = SI(a); return i >= 0 && ST.B[i].V >= VIMM; };
const inLiquid = () => { const a = ST.probe.at; return a === "tp4" || a === "tp7" || (SI(a) >= 0 && ST.B[SI(a)].V > 0.5); };
const stableNow = () => inLiquid() && probeImm() && !isNaN(ST.rd) && Math.abs(ST.rd - ST.tg) < 0.0025;
function resetState() { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; }
  if (X.stock) for (const o of [X.stock, X.f50, X.f100]) { const cap = o.userData.cap, u = cap.userData; if (u.off) { u.par.attach(cap); cap.position.copy(u.p); cap.rotation.copy(u.r); u.off = false; } }
  const sgn = Math.random() < 0.5 ? -1 : 1;
  Object.assign(ST, { q: [], stockOut: 0, busy: false, ev: [], flags: {}, attempts: (ST.attempts || 0) + 1, demo: false, cur: null, guide: ST.guide == null ? true : ST.guide,
    pip: { V: 0, at: "home", lu: null }, F: { f50: { Va: 0, Vw: 0, homog: false, adds: [] }, f100: { Va: 0, Vw: 0, homog: false, adds: [] } },
    B: SOLS.map(() => ({ V: 0, C: 0, b: 0, dC: 0, dirty: null, inh: false, fill: null })),
    probe: { at: "home", wet: "eau" }, rd: NaN, tg: NaN, noise: 0, cal7: false, cal4: false, off: sgn * (0.12 + Math.random() * 0.12), sr: 0.93 + Math.random() * 0.04,
    rows: SOLS.map(() => null), ans: {}, miss: {}, sel: {}, err: { xfxm: 0, qri: 0, pct: 0 }, calBad: 0,
    sFlow: null, pFill: null, pDrain: null, wFill: null, fPour: null, bkPour: null, rinse: null, dropT: null, homog: null,
    tblShown: false, camNext: null });
  if (!X.stock) return;
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); t.obj.scale.set(1, 1, 1); }
  X.pip.position.set(...PIP_HOME); X.pip.rotation.set(...PIP_ROT);
  for (const m of [X.arc, X.arcW, X.drop, X.pipLiq, X.stockNeck, X.f50Liq, X.f100Liq, X.f50Flq, X.f100Flq]) m.visible = false;
  X.f50Liq.userData.V = X.f100Liq.userData.V = -1;
  X.lcdPH.set("----", "pH"); X.lcdCal.set("CAL : —", "25,0 °C");
  if (L.ctl) L.ctl.enabled = true;
  $("#events").innerHTML = ""; renderTable();
}

/* ------------------------------------------------------------ explications */
const WHY = {
  reaction: `<p>L'acide éthanoïque réagit avec l'eau. La transformation est <b>limitée</b> : elle se fait dans les deux sens et s'arrête dans un <b>état d'équilibre</b>.</p><p class="eq">CH₃COOH(aq) + H₂O(l) ⇌ CH₃COO⁻(aq) + H₃O⁺(aq)</p><p>On mesure le pH de solutions de concentrations C différentes pour trouver l'avancement final x_f, le taux d'avancement final τ et le quotient de réaction à l'équilibre Qr,éq.</p>`,
  cal: `<p>Avant toute mesure, on <b>étalonne</b> le pH-mètre avec deux <b>solutions tampons</b> de pH connu : d'abord le tampon <b>pH 7,00</b> (réglage du zéro), puis le tampon <b>pH 4,00</b> (réglage de la pente), dans la zone de pH des solutions d'acide éthanoïque. La touche CAL règle l'appareil sur la valeur du tampon ; l'électrode est rincée entre les deux.</p>`,
  noCal: `<p>pH-mètre <b>non étalonné</b> : l'électrode a un décalage du zéro et une pente un peu plus faible que la valeur théorique ; tous les pH lus sont faux (ici de plusieurs dixièmes d'unité). Comme [H₃O⁺]éq = 10^(−pH), une erreur de 0,1 sur le pH fait déjà 26 % d'erreur sur [H₃O⁺]éq, et plus encore sur Qr,éq.</p>`,
  cal1: `<p>Étalonnage avec <b>un seul tampon</b> : le zéro (ou un point) est réglé, mais pas la pente. Les pH lus loin de ce tampon restent faux. Il faut les deux tampons pH 7,00 et pH 4,00.</p>`,
  calBad: `<p>La touche CAL ne marche que si l'électrode est dans une <b>solution tampon</b> : l'appareil reconnaît pH 4,00 et pH 7,00. Dans une solution d'acide éthanoïque, il refuse l'étalonnage.</p>`,
  rinse: `<p>Entre deux solutions, on <b>rince l'électrode à l'eau distillée</b> (pissette, au-dessus du bac) : sinon les gouttes de la solution précédente restées sur le verre passent dans la suivante et modifient son pH. On mesure aussi de la solution la plus diluée à la plus concentrée.</p>`,
  dirty: `<p>Électrode <b>non rincée</b> : les gouttes de la solution précédente (tampon ou solution plus concentrée) sont passées dans le bécher. Un tampon apporte une base qui consomme une partie des ions H₃O⁺ : le pH mesuré est trop grand, [H₃O⁺]éq, τ et Qr,éq trop petits. L'erreur est la plus forte pour la solution la plus diluée.</p>`,
  pip: `<p>On prélève <b>V₀ = 10,0 mL</b> de solution mère à la <b>pipette jaugée</b> munie de sa poire (jamais à la bouche), puis on ajuste le bas du ménisque au <b>trait de jauge</b> (l'excès va au bac, jamais dans le flacon).</p>`,
  pipVol: `<p>Volume prélevé différent de 10,0 mL (pipette non ajustée au trait, ou deux prélèvements) : la quantité d'acide dans la fiole n'est pas C₀·V₀, la concentration réelle de la solution diluée n'est pas celle que tu calcules. τ et Qr,éq calculés avec la concentration prévue sont faux.</p>`,
  dil: `<p><b>Dilution</b> : la quantité de matière d'acide se conserve, n = C₀·V₀ = C·V_f, donc</p><p class="eq">C = C₀·V₀ / V_f</p><p>10,0 mL de S0 dans une fiole de 50,0 mL donnent S1 (C₀/5) ; dans une fiole de 100,0 mL, S2 (C₀/10).</p>`,
  trait: `<p>On complète la fiole avec de l'eau distillée (pissette) jusqu'au <b>trait de jauge</b> : le bas du ménisque doit être sur le trait, l'œil à sa hauteur. À l'approche du trait, on ajoute l'eau goutte à goutte.</p>`,
  traitBad: `<p>Fiole <b>mal remplie</b> : le ménisque n'est pas sur le trait de jauge. Au-dessus du trait, le volume est trop grand et la solution trop diluée ; en dessous, elle est trop concentrée. La concentration réelle n'est plus C₀·V₀/V_f.</p>`,
  homog: `<p>On bouche la fiole et on la retourne plusieurs fois pour <b>homogénéiser</b> : l'eau ajoutée en dernier reste sinon au-dessus, et la solution versée dans le bécher n'a pas la concentration prévue.</p>`,
  noHomog: `<p>Fiole <b>non homogénéisée</b> : l'eau ajoutée en dernier est restée dans le haut de la fiole ; la partie versée dans le bécher est plus diluée que prévu, son pH est trop grand.</p>`,
  pourS0: `<p>On verse environ 50 mL de solution mère S0 dans le bécher S0 : la sonde doit être bien immergée (au moins 35 mL). Le volume exact n'intervient pas dans τ = x_f/x_max, ni dans Qr,éq.</p>`,
  pourBk: `<p>On verse la solution de la fiole dans son bécher (S1 ou S2), environ 50 mL, pour pouvoir y plonger l'électrode.</p>`,
  probe: `<p>L'électrode de pH combinée doit être <b>bien immergée</b> (bulbe de verre et jonction sous la surface). Le pH-mètre affiche alors le pH de la solution.</p>`,
  dry: `<p>Électrode hors du liquide ou mal immergée : l'appareil affiche « Err » ; aucune mesure n'est possible. Il faut au moins ≈ 35 mL de solution dans le bécher.</p>`,
  stab: `<p>On lit le pH quand l'affichage est <b>stable</b> (il ne change plus au centième). Le temps de réponse est plus long dans une solution diluée ; ici il est raccourci (quelques secondes au lieu de quelques dizaines).</p>`,
  early: `<p>pH lu <b>avant la stabilisation</b> de l'affichage : la valeur notée est encore influencée par la solution précédente (tampon ou eau de rinçage), elle est fausse ; [H₃O⁺]éq, τ et Qr,éq aussi.</p>`,
  h: `<p>Par définition du pH (solutions diluées) :</p><p class="eq">[H₃O⁺]éq = 10^(−pH)</p><p>Dans le tableau, [H₃O⁺]éq est écrit en 10⁻⁴ mol/L.</p>`,
  xf: `<p>Tableau d'avancement pour un volume V = 50,0 mL de solution : l'acide est le réactif limitant (l'eau est le solvant).</p><p class="eq">x_max = C·V &nbsp;;&nbsp; x_f = n(H₃O⁺)éq = [H₃O⁺]éq·V</p><p>Ne pas confondre : x_max est l'avancement si la transformation était totale ; x_f est l'avancement réellement atteint à l'équilibre.</p>`,
  xfxm: `<p>Confusion entre <b>x_f</b> et <b>x_max</b> : x_max = C·V se calcule avec la concentration apportée ; x_f = [H₃O⁺]éq·V se calcule avec la mesure du pH. Et τ = x_f/x_max (le plus petit sur le plus grand, τ ≤ 1).</p>`,
  tau: `<p><b>Taux d'avancement final</b> :</p><p class="eq">τ = x_f / x_max = [H₃O⁺]éq / C</p><p>τ &lt; 1 : la transformation est <b>limitée</b>. Dans le tableau, τ est écrit en %.</p>`,
  qr: `<p>À l'équilibre, [CH₃COO⁻]éq = [H₃O⁺]éq et [CH₃COOH]éq = C − [H₃O⁺]éq (tableau d'avancement), donc</p><p class="eq">Qr,éq = [CH₃COO⁻]éq·[H₃O⁺]éq / [CH₃COOH]éq = [H₃O⁺]éq² / (C − [H₃O⁺]éq)</p><p>L'eau, solvant, n'apparaît pas. Qr,éq est sans unité ; dans le tableau il est écrit en 10⁻⁵.</p>`,
  qri: `<p>Qr calculé avec les <b>concentrations initiales</b> : à l'équilibre, la concentration de l'acide n'est plus C mais C − [H₃O⁺]éq. Et Qr,i (état initial, sans ions) vaut 0 : ce n'est pas la constante d'équilibre.</p>`,
  K: `<p>Pour les trois solutions, Qr,éq prend la <b>même valeur K</b> (aux erreurs de mesure près) : c'est la <b>constante d'équilibre</b>, qui ne dépend que de la température, pas de l'état initial. En revanche τ dépend de l'état initial : il <b>augmente quand on dilue</b> (C diminue).</p>`,
  bin: `<p>Les solutions d'acide éthanoïque diluées vont dans le bidon des solutions aqueuses ; on rince la verrerie à l'eau distillée.</p>`,
  eval: `<p>Le bilan compare tes mesures à ce qui s'est réellement passé : étalonnage, rinçage de l'électrode, dilutions, stabilité des lectures, et relève ce qui explique les écarts.</p>`,
};
const TOOL_HELP = [
  ["Solution mère S0", "Acide éthanoïque C₀ = 1,00·10⁻² mol/L : prélèvement à la pipette, ou versement direct dans le bécher S0 (maintenir)."],
  ["Pipette jaugée 10 mL + poire", "Prélever en maintenant le bouton, ajuster au trait (excès au bac), verser dans une fiole, pointe contre la paroi du col."],
  ["Fiole jaugée 50 mL", "10,0 mL de S0 + eau distillée jusqu'au trait → S1 (C₀/5). Boucher, retourner, puis verser dans le bécher S1."],
  ["Fiole jaugée 100 mL", "10,0 mL de S0 + eau distillée jusqu'au trait → S2 (C₀/10). Boucher, retourner, puis verser dans le bécher S2."],
  ["Pissette", "Eau distillée : compléter une fiole au trait (maintenir), rincer l'électrode au-dessus du bac."],
  ["Béchers S0, S1, S2", "≈ 50 mL de chaque solution, pour y plonger l'électrode."],
  ["Tampons pH 7,00 et pH 4,00", "Étalonnage du pH-mètre : tampon 7 d'abord, puis tampon 4 ; rinçage entre les deux."],
  ["Électrode de pH combinée", "À rincer entre deux solutions et à immerger entièrement ; elle se range sur sa potence."],
  ["pH-mètre", "CAL : étalonnage (électrode dans un tampon). Lire le pH quand l'affichage est stable, puis « Noter le pH »."],
  ["Bac à déchets", "Solutions aqueuses : excès de pipette, béchers vidés, eau de rinçage."],
];
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${ST.ev.length}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3400); }

/* ------------------------------------------------------------ caméra, guide */
const CAMS = { wide: { p: [-0.03, 0.78, 1.05], t: [-0.03, 0.1, -0.1] }, prep: { p: [-0.36, 0.46, 0.44], t: [-0.38, 0.1, -0.15] }, bk: { p: [0.075, 0.34, 0.24], t: [0.075, 0.035, -0.12] },
  tp: { p: [0.3, 0.4, 0.42], t: [0.3, 0.05, -0.05] }, bin: { p: [0.52, 0.42, 0.5], t: [0.56, 0.12, 0.0] }, s0: { p: [-0.25, 0.4, 0.32], t: [-0.25, 0.08, -0.15] } };
for (const k in FIO) { const F = FIO[k], sd = k === "f50" ? 1 : -1; CAMS[k] = { p: [F.x + 0.19 * sd, F.markY + 0.05, F.z + 0.15], t: [F.x, F.markY - 0.012, F.z] }; } // trait de jauge vu de côté (la pissette arrive par l'avant)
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
const isBusy = () => ST.busy || ST.q.length > 0 || !!ST.sFlow || !!ST.pFill || !!ST.pDrain || !!ST.wFill || !!ST.fPour || !!ST.bkPour || !!ST.rinse || !!ST.homog;
const busyToast = () => { toast("Attends la fin du geste."); return true; };
/* ------------------------------------------------------------ étapes libres (demande de l'enseignant, nov. 2026)
   L'élève peut passer une étape ou changer l'ordre. Le guide d'origine (suggestAll) est parcouru dans l'ordre conseillé :
   la première étape qui n'est pas passée est proposée, les étapes passées sont franchies. « Passer l'étape » retire du
   guide tout ce geste ; « Rétablir » le fait revenir. Quand l'élève agit sur l'objet d'une étape plus loin, le guide le suit :
   il propose les étapes de cet objet tant qu'il en reste, puis revient à l'ordre conseillé sans déplacer la caméra. La dernière
   étape (bilan, Évaluer) ne se passe pas. */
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
const ORDER = [2, 1, 0]; // mesures : de la solution la plus diluée à la plus concentrée
const rowsDone = () => ST.rows.every((r) => r);
const phV = () => (inLiquid() ? (probeImm() && !isNaN(ST.rd) ? "pH " + fmt(ST.rd, 2) : "Err") : "");
function suggestAll() {
  const P = ST.probe, rinseStep = (to) => { if (P.wet !== "eau" && P.wet !== to) __step({ on: "wash", k: "Rinçage", t: "Rince l'électrode à l'eau distillée (pissette), au-dessus du bac.", why: "rinse", cam: "bin" }); };
  // 1) étalonnage : tampon pH 7,00 puis tampon pH 4,00
  for (const [ok, b, nm] of [[ST.cal7, "tp7", "7,00"], [ST.cal4, "tp4", "4,00"]]) {
    if (ok) continue;
    if (P.at !== b) { rinseStep(b); __step({ on: "probe", k: "Étalonnage pH " + nm[0], t: "Plonge l'électrode dans la solution tampon pH " + nm + ".", why: "cal", cam: "tp" }); }
    __step({ on: "phm", k: "Étalonnage pH " + nm[0], t: "Électrode dans le tampon pH " + nm + " : appuie sur CAL.", why: "cal", cam: "scr", v: phV() });
    break;
  }
  // 2) dilutions : S1 (fiole 50 mL) et S2 (fiole 100 mL)
  for (const k of ["f50", "f100"]) {
    const F = ST.F[k], Fx = FIO[k], i = Fx.i, B = ST.B[i], V = fioV(k), nm = Fx.Vn + " mL";
    if (B.V >= VIMM) continue;
    if (F.Va < VPIP - 0.05 && V < Fx.Vn - 1) {
      if (ST.pip.V < 9.98) __step({ on: "pip", k: "Prélèvement", t: "Prélève 10,0 mL de solution mère S0 à la pipette jaugée : clique sur la pipette et maintiens le bouton.", why: "pip", cam: "prep", v: ST.pip.V > 0 ? "V = " + fmt(ST.pip.V, 2) + " mL" : "" });
      else if (ST.pip.V > 10.02) __step({ on: "pip", k: "Ajustage", t: "Trop de liquide : ajuste le ménisque au trait de jauge (l'excès va au bac).", why: "pip", cam: "prep", v: "V = " + fmt(ST.pip.V, 2) + " mL" });
      else __step({ on: "pip", k: "Fiole " + nm, t: "Verse les 10,0 mL dans la fiole jaugée de " + nm + ", pointe contre la paroi du col.", why: "dil", cam: "prep" });
    } else if (V < Fx.Vn - Fx.tol) __step({ on: k, k: "Trait de jauge", t: "Complète la fiole de " + nm + " avec de l'eau distillée (pissette) jusqu'au trait de jauge : clique sur la fiole et maintiens le bouton.", why: "trait", cam: k, v: "ménisque " + fmt(meniscus(k), 1) + " mm" });
    else if (!F.homog) __step({ on: k, k: "Homogénéiser", t: "Bouche la fiole de " + nm + " et retourne-la plusieurs fois.", why: "homog", cam: "prep" });
    else __step({ on: k, k: "Bécher " + SOLS[i].n, t: "Verse environ 50 mL de la fiole de " + nm + " dans le bécher " + SOLS[i].n + ".", why: "pourBk", cam: "bk" });
  }
  // 3) S0 : solution mère versée directement
  if (ST.B[0].V < VIMM) __step({ on: "stock", k: "Bécher S0", t: "Verse environ 50 mL de solution mère dans le bécher S0 : clique sur le flacon et maintiens le bouton.", why: "pourS0", cam: "s0", v: ST.B[0].V > 0 ? "≈ " + Math.round(ST.B[0].V) + " mL" : "" });
  // 4) mesures du pH, de S2 à S0, électrode rincée entre deux solutions
  for (const i of ORDER) {
    if (ST.rows[i] || ST.B[i].V < VIMM) continue; const s = SOLS[i];
    if (P.at !== s.id) { rinseStep(s.id); __step({ on: s.id, k: "pH de " + s.n, t: "Plonge l'électrode dans le bécher " + s.n + " (clic sur le bécher).", why: "probe", cam: "bk" }); }
    __step({ on: "phm", k: "pH de " + s.n, t: "Attends que l'affichage ne bouge plus, puis note le pH (clic sur le pH-mètre).", why: "stab", cam: "scr", v: phV() });
    break;
  }
  // 5) exploitation dans le tableau
  if (ST.rows.some(Boolean)) {
    for (const k of ["c1", "c2"]) if (ST.ans[k] == null) { __step({ on: "phm", k: "Dilution", t: "Dans le tableau, calcule la concentration " + (k === "c1" ? "C₁ de S1" : "C₂ de S2") + " : C = C₀·V₀/V_f.", why: "dil", cam: "bk" }); break; }
    for (let i = 0; i < 3; i++) { if (!ST.rows[i]) continue;
      if (ST.ans["h" + i] == null) __step({ on: "phm", k: "[H₃O⁺]éq", t: "Calcule [H₃O⁺]éq = 10^(−pH) pour " + SOLS[i].n + " (en 10⁻⁴ mol/L).", why: "h", cam: "bk" });
      if (i === 0 && ST.ans.xm == null) __step({ on: "phm", k: "x_max", t: "Pour V = 50,0 mL de S0 : calcule x_max = C·V (en 10⁻⁵ mol).", why: "xf", cam: "bk" });
      if (i === 0 && ST.ans.xf == null) __step({ on: "phm", k: "x_f", t: "Pour V = 50,0 mL de S0 : calcule x_f = [H₃O⁺]éq·V (en 10⁻⁵ mol).", why: "xf", cam: "bk" });
      if (ST.ans["t" + i] == null) __step({ on: "phm", k: "τ", t: "Calcule le taux d'avancement final τ = x_f/x_max = [H₃O⁺]éq/C pour " + SOLS[i].n + " (en %).", why: "tau", cam: "bk" });
      if (ST.ans["q" + i] == null) __step({ on: "phm", k: "Qr,éq", t: "Calcule Qr,éq = [H₃O⁺]éq²/(C − [H₃O⁺]éq) pour " + SOLS[i].n + " (en 10⁻⁵).", why: "qr", cam: "bk" });
    }
    if (rowsDone() && SOLS.every((s, i) => ST.ans["q" + i] != null)) for (const [k, t] of [["tot", "La transformation est-elle totale ou limitée ? Choisis dans le tableau."], ["dil", "Quand C diminue, comment varie τ ? Choisis dans le tableau."], ["K", "Qr,éq dépend-il de l'état initial ? Choisis dans le tableau."]]) if (!ST.sel[k]) { __step({ on: "phm", k: "Conclusion", t, why: "K", cam: "bk" }); break; }
  }
  { __step({ on: "phm", k: "Bilan", t: "Clique sur Évaluer pour le bilan de ta manipulation.", why: "eval", cam: "wide" }); }
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !ST.rows.some(Boolean);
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
const bkSurf = (i, dx = 0) => new THREE.Vector3(SOLS[i].x + dx, 0.004 + hBk(ST.B[i].V), BKZ);
const fioSurf = (k) => new THREE.Vector3(FIO[k].x, fioH(k, fioV(k)), FIO[k].z);
async function waitC(cond) { while (!cond()) { if (ST.demo) await demoTick(); else await new Promise((r) => setTimeout(r, 50)); } }
