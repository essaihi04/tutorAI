/* ============================================================ La loi de l'osmose : l'osmomètre
   1ʳᵉ Bac Sciences expérimentales · SVT · « Mécanismes d'absorption de l'eau et des sels minéraux chez les plantes vertes ».
   Diaporama de l'enseignant, diapos 14-15 : un tube en entonnoir fermé par une membrane semi-perméable contient une solution de
   sulfate de cuivre (bleue) ; il plonge dans un bécher d'eau distillée. Le niveau monte de h0 à h1 : l'eau passe du milieu
   hypotonique (eau distillée) vers le milieu hypertonique (solution) à travers la membrane : c'est la loi de l'osmose.
   Diapos 16-17 : pression osmotique Po = n·R·T·C/M (atm ; R = 0,082 ; T = θ + 273 ; n = nombre d'ions). Diapos 21-22 : la
   cellophane laisse passer l'eau ET le sulfate de cuivre (diffusion) : le niveau monte un peu puis redescend, l'eau du bécher bleuit.
   Données : CuSO₄ 80 g/L, M = 159,5 g/mol, n = 2 ions (Cu²⁺ + SO₄²⁻) → 0,50 mol/L, ≈ 1,0 osmol/L ; Po = 2 × 0,082 × 293 × 80 / 159,5
   ≈ 24,10 atm à 20 °C. Solution de saccharose du bécher (erreur possible) : 513 g/L = 1,5 mol/L, 1,5 osmol/L : plus concentrée.
   Modèle (temps de l'expérience accéléré, signalé dans WHY ; calibré par un script avant le code) :
     dh/dt = A·σ·(C_tube − C_bécher)·(1 − e^(−t/3)) − B·(h − h_eau)   (mm/min, C en osmol/L)
     membrane semi-perméable : A = 0,75, σ = 1, B = 0 → h1 − h0 ≈ 43 mm en 60 min (≈ 5, 12, 20, 28, 35, 43 mm toutes les 10 min) ;
     cellophane : A = 3, σ = 0,6, B = 0,01 ; le sulfate de cuivre sort : dn/dt = −0,045·(C_tube − C_bécher)·0,037 L → +10 mm puis redescente ;
     fuite (membrane percée : τ = 3 min ; mal ligaturée : τ = 7 min) : le niveau retombe vers celui de l'eau du bécher, la solution bleue sort.
   Le tube : rayon intérieur 2 mm (12,57 mm² : 1 mL = 80 mm de tube) ; entonnoir ≈ 45 mL ; règle graduée en mm, 0 à la base du tube. */
const TR = 0.002, TA = Math.PI * TR * TR * 1e6; // rayon intérieur du tube (m) ; mL par mètre de tube
const mm2mL = TA / 1000; // mL par mm de tube (0,01257)
const FY = 0.045, STEM = 0.3, TOP = FY + STEM; // repère de l'osmomètre : origine = bouche de l'entonnoir (membrane) ; base du tube ; haut du tube
const FPR = [[0.0275, 0], [0.0275, 0.004], [0.0021, FY]]; // profil intérieur de l'entonnoir (rayon, hauteur)
const BK = [0, 0, 0.02], BKR2 = 0.045, BK_Y0 = 0.004, bkH = (V) => (V * 1e-6) / (Math.PI * BKR2 * BKR2); // bécher 700 mL forme basse
const Y_HI = 0.19, Y_LO = 0.016, Y_FOND = 0.0055; // bouche de l'entonnoir : relevé, membrane à 1 cm du fond, posé au fond
const ROD = [BK[0], BK[2] - 0.17]; // tige de la potence (x, z)
const C0 = 1.0, C_SAC = 1.5; // osmol/L : solution de sulfate de cuivre ; solution de saccharose
const PO = { n: 2, R: 0.082, th: 20, C: 80, M: 159.5 }; const PO_REF = +((PO.n * PO.R * (PO.th + 273) * PO.C) / PO.M).toFixed(2);
const clk = (min) => { const s = Math.max(0, Math.round(min * 60)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
const setCol = (mat, hex) => { mat.color.set(hex).convertSRGBToLinear(); };
const mixHex = (a, b, k) => { const A = new THREE.Color(a), B = new THREE.Color(b); return "#" + A.lerp(B, clamp(k, 0, 1)).getHexString(); };
const g1 = (x) => fmt(x, 1), g2 = (x) => fmt(x, 2);
const LIQS = [];
const COL = { cu: "#1565c0", cuL: "#1f6fd2", w: "#b9d6f0", sac: "#cfe0ee" };
function fr(y) { if (y <= FPR[0][1]) return FPR[0][0]; for (let i = 1; i < FPR.length; i++) if (y <= FPR[i][1]) { const a = FPR[i - 1], b = FPR[i], k = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * k; } return TR; }
const FV = (() => { const n = 300, ys = [], vs = []; let v = 0; for (let i = 0; i <= n; i++) { const y = (FY * i) / n; if (i) { const r = fr((y + ys[i - 1]) / 2); v += Math.PI * r * r * (y - ys[i - 1]) * 1e6; } ys.push(y); vs.push(v); } return { ys, vs }; })();
const VBULB = FV.vs[FV.vs.length - 1]; // volume de l'entonnoir (mL)
function bulbY(V) { const { ys, vs } = FV; if (V <= 0) return 0; if (V >= VBULB) return FY; let a = 0, b = vs.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (vs[m] < V) a = m; else b = m; } return ys[a] + ((ys[b] - ys[a]) * (V - vs[a])) / (vs[b] - vs[a]); }
const lvl = (V) => (V <= VBULB ? (bulbY(V) - FY) * 1000 : (V - VBULB) / mm2mL); // niveau lu sur la règle (mm), négatif dans l'entonnoir
function bulbBand(m, y1) { const k = Math.round(y1 * 5000); if (m.userData.k === k) { m.visible = y1 > 0.0008; return; } m.userData.k = k; if (m.geometry) m.geometry.dispose(); const y0 = 0.0009, yb = Math.max(y0 + 0.0003, y1), pts = [new THREE.Vector2(0, y0)]; for (let i = 0; i <= 10; i++) { const y = y0 + ((yb - y0) * i) / 10; pts.push(new THREE.Vector2(fr(y) * 0.96, y)); } pts.push(new THREE.Vector2(0, yb)); m.geometry = new THREE.LatheGeometry(pts, 36); m.visible = y1 > 0.0008; }
function gradTex(w, h, lines) { return canvasTex(w, h, (x) => { x.clearRect(0, 0, w, h); x.fillStyle = "#ffffff"; x.strokeStyle = "rgba(16,24,34,.85)"; x.lineJoin = "round"; lines(x, w, h); }); }

/* ------------------------------------------------------------ matériel */
function buildBench(g) {
  Object.assign(M.glass, { opacity: 0.17, roughness: 0.02, color: new THREE.Color(0xe6f4ff), envMapIntensity: 1.4, clearcoat: 1, clearcoatRoughness: 0.02 });
  M.rubber = std(0x15171a, 0.9); M.keyGrey = std(0x4b525b, 0.5); M.lcdBezel = std(0x111317, 0.35); M.pp = new THREE.MeshPhysicalMaterial({ color: 0x8e98a3, roughness: 0.55, clearcoat: 0.2 });
  M.hdpe = new THREE.MeshPhysicalMaterial({ color: 0xf6f7f5, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const noShadow = (m, ro) => { m.castShadow = false; if (ro) m.renderOrder = ro; return m; };
  const liq = (hex, op) => { const m = new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.6, reflectivity: 0.05, envMapIntensity: 0.15, transparent: true, opacity: op, clearcoat: 0, depthWrite: false }); LIQS.push(m); return m; };
  const boss = std(0x4a5058, 0.4, 0.5), rub = std(0xc0392b, 0.7), knobM = std(0x1b1d21, 0.5);

  // --- potence : socle, tige ; la noix et la pince suivent l'osmomètre le long de la tige
  const sd = new THREE.Group(); sd.position.set(ROD[0], 0, ROD[1]); g.add(sd);
  rbox(0.2, 0.016, 0.13, 0.005, M.standPaint, sd, 0, 0.008, -0.03); cyl(0.0065, 0.0065, 0.62, M.steel, sd, 0, 0.31, 0, 24);

  // --- bécher 700 mL forme basse (le cristallisoir du protocole)
  const b = new THREE.Group(); b.position.set(BK[0], 0, BK[2]); g.add(b); X.bk = b;
  noShadow(lathe([[0, 0], [BKR2, 0], [BKR2 + 0.0018, 0.003], [BKR2 + 0.0018, 0.106], [BKR2 + 0.0052, 0.11], [BKR2 + 0.0042, 0.112], [BKR2 + 0.0004, 0.109], [BKR2 + 0.0004, BK_Y0], [0, BK_Y0]], M.glass, b, 0, 0, 0, 64), 3);
  noShadow(mesh(new THREE.TorusGeometry(BKR2 + 0.0035, 0.0012, 8, 48), std(0xcfe0ee, 0.1, 0, { transparent: true, opacity: 0.9 }), b, 0, 0.111, 0), 4).rotation.x = Math.PI / 2;
  const sp = noShadow(mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.014, 20, 1, true, -0.9, 1.8), M.glass, b, 0, 0.107, -(BKR2 + 0.003)), 3); sp.rotation.x = -0.9; sp.rotation.y = Math.PI;
  { const G0 = 0.006, GH = 0.1, gs = 1024 / GH;
    noShadow(mesh(new THREE.CylinderGeometry(BKR2 + 0.0021, BKR2 + 0.0021, GH, 48, 1, true, -0.62, 0.7), new THREE.MeshStandardMaterial({ map: gradTex(256, 1024, (c, w, h) => { c.lineWidth = 6; c.font = "bold 40px Arial"; for (let v = 100; v <= 600; v += 50) { const y = h - (BK_Y0 + bkH(v) - G0) * gs, big = v % 100 === 0; c.strokeRect(20, y - 2, big ? 80 : 46, 4); c.fillRect(20, y - 2, big ? 80 : 46, 4); if (big) { c.strokeText(String(v), 112, y + 14); c.fillText(String(v), 112, y + 14); } } c.font = "bold 34px Arial"; c.strokeText("mL", 120, 60); c.fillText("mL", 120, 60); }), transparent: true, depthWrite: false, roughness: 0.4 }), b, 0, G0 + GH / 2, 0), 4);
    noShadow(mesh(new THREE.CylinderGeometry(BKR2 + 0.0021, BKR2 + 0.0021, 0.03, 40, 1, true, 1.3, 0.75), new THREE.MeshStandardMaterial({ map: canvasTex(256, 200, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,.94)"; c.fillRect(8, 8, w - 16, h - 16); c.fillStyle = "#1b2633"; c.textAlign = "center"; c.font = "bold 46px Arial"; c.fillText("700 mL", w / 2, 84); c.font = "30px Arial"; c.fillText("≈ ± 5 %", w / 2, 140); }), transparent: true, depthWrite: false, roughness: 0.5 }), b, 0, 0.026, 0), 4); }
  X.bkM = liq(0xb9d6f0, 0.55); X.bkLiq = noShadow(cyl(BKR2 - 0.0006, BKR2 - 0.0006, 1, X.bkM, b, 0, 0, 0, 48), 3.5); X.bkLiq.visible = false;
  X.bkRing = noShadow(mesh(new THREE.TorusGeometry(BKR2 - 0.0008, 0.0009, 6, 48), std(0x6f8fb0, 0.4, 0, { transparent: true, opacity: 0.8 }), b, 0, 0, 0), 3.6); X.bkRing.rotation.x = Math.PI / 2; X.bkRing.visible = false;
  X.bkTilt = noShadow(sph(1, X.bkM, b, 0, 0, 0), 3.5); X.bkTilt.visible = false;
  tool("becher", b, [0.03, 0.13, 0.03]);

  // --- l'osmomètre : tube en entonnoir (colonne), règle graduée, membrane, pince ; origine = bouche de l'entonnoir
  const o = new THREE.Group(); o.position.set(BK[0], Y_HI, BK[2]); g.add(o); X.osm = o;
  noShadow(lathe([[0.0275 + 0.0013, -0.0005], [0.0275 + 0.0013, 0.004], [TR + 0.0015, FY + 0.001], [TR + 0.0015, TOP], [TR + 0.0003, TOP + 0.001], [TR, TOP], [TR, FY], [0.0275, 0.004], [0.0275, -0.0005]], M.glass, o, 0, 0, 0, 48), 3);
  noShadow(mesh(new THREE.TorusGeometry(0.0289, 0.0011, 8, 48), std(0xcfe0ee, 0.1, 0, { transparent: true, opacity: 0.9 }), o, 0, 0, 0), 4).rotation.x = Math.PI / 2; // rebord de la bouche
  // règle en mm derrière le tube (0 à la base du tube), lisible de face
  const RL = 0.29, rs = 2048 / RL;
  const rt = canvasTex(160, 2048, (c, w, h) => { c.fillStyle = "#fbfaf4"; c.fillRect(0, 0, w, h); c.fillStyle = "#1b2633"; for (let v = 0; v <= 285; v++) { const y = h - (v / 1000) * rs - 3; const L2 = v % 10 === 0 ? 46 : v % 5 === 0 ? 32 : 18; c.fillRect(0, y - 1.2, L2, 2.4); if (v % 10 === 0) { c.font = "bold 30px Arial"; c.textAlign = "left"; c.fillText(String(v), 54, y + 10); } } c.font = "bold 26px Arial"; c.save(); c.translate(130, 300); c.rotate(-Math.PI / 2); c.fillText("mm", 0, 0); c.restore(); });
  rbox(0.026, RL + 0.006, 0.003, 0.001, std(0xe8e4d8, 0.6), o, 0.009, FY + RL / 2, -0.0058);
  const rf = noShadow(mesh(new THREE.PlaneGeometry(0.024, RL), new THREE.MeshStandardMaterial({ map: rt, roughness: 0.7 }), o, 0.009, FY + RL / 2 - 0.003 / RL * 0, -0.0042)); rf.position.y = FY + RL / 2 - 0.0005;
  X.memG = new THREE.Group(); o.add(X.memG); X.memG.visible = false; // membrane tendue sur la bouche + fil de ligature
  X.memM = new THREE.MeshPhysicalMaterial({ color: 0xe9dcc0, roughness: 0.5, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, clearcoat: 0.4 });
  X.memDisc = noShadow(mesh(new THREE.CircleGeometry(0.0293, 40), X.memM, X.memG, 0, -0.0009, 0), 3.2); X.memDisc.rotation.x = Math.PI / 2;
  X.memSkirt = noShadow(mesh(new THREE.CylinderGeometry(0.0262, 0.0301, 0.015, 40, 1, true), X.memM, X.memG, 0, 0.0065, 0), 3.2); // bords de la membrane rabattus sur le verre, au-dessus du fil
  X.thread = mesh(new THREE.TorusGeometry(0.0292, 0.0011, 8, 48), std(0xb2342a, 0.6), X.memG, 0, 0.0052, 0); X.thread.rotation.x = Math.PI / 2;
  X.hole = noShadow(mesh(new THREE.CircleGeometry(0.004, 16), std(0x202428, 0.8, 0, { transparent: true, opacity: 0.75 }), X.memG, 0.008, -0.0012, 0.004), 3.3); X.hole.rotation.x = Math.PI / 2; X.hole.visible = false;
  // solution dans l'entonnoir et dans le tube
  X.cuM = liq(0x1565c0, 0.86); X.bulbLiq = noShadow(mesh(new THREE.BufferGeometry(), X.cuM, o), 3.7); X.bulbLiq.visible = false;
  X.stemLiq = noShadow(cyl(TR * 0.94, TR * 0.94, 1, X.cuM, o, 0, 0, 0, 14), 3.7); X.stemLiq.visible = false;
  X.men = noShadow(mesh(new THREE.TorusGeometry(TR * 0.95, 0.00045, 6, 16), std(0x0b2f66, 0.4), o, 0, 0, 0), 3.8); X.men.rotation.x = Math.PI / 2; X.men.visible = false;
  // repères h0 et h1 (feutre) : anneau autour du tube et petit trait sur la règle
  const mark = (hex) => { const m = new THREE.Group(); o.add(m); mesh(new THREE.TorusGeometry(TR + 0.0018, 0.0007, 6, 20), std(hex, 0.5), m, 0, 0, 0).rotation.x = Math.PI / 2; box(0.012, 0.0012, 0.0008, std(hex, 0.5), m, 0.008, 0, -0.0035); m.visible = false; return m; };
  X.m0 = mark(0xd02a2a); X.m1 = mark(0x1f8a3a);
  // flèches « sens de l'eau » (montrées avec le résultat, après le bilan)
  X.arrows = new THREE.Group(); o.add(X.arrows); X.arrows.visible = false; const arM = std(0xffffff, 0.4, 0, { emissive: 0xbfe2ff, emissiveIntensity: 0.6 }); // flèches claires : lisibles sur la solution bleue
  for (const dx of [-0.016, 0, 0.016]) { const a = new THREE.Group(); a.position.set(dx, 0.001, 0.008); X.arrows.add(a); noShadow(cyl(0.0017, 0.0017, 0.018, arM, a, 0, 0, 0, 12), 4); noShadow(mesh(new THREE.ConeGeometry(0.0042, 0.008, 16), arM, a, 0, 0.013, 0), 4); } // traversent la membrane
  // panache de solution bleue qui sort (fuite, cellophane)
  X.plumeM = new THREE.MeshBasicMaterial({ color: 0x2d74c9, transparent: true, opacity: 0.3, depthWrite: false }); X.plume = new THREE.Group(); o.add(X.plume);
  for (let i = 0; i < 12; i++) { const s = sph(0.004, X.plumeM, X.plume, 0, 0, 0); s.castShadow = false; s.renderOrder = 3.9; s.userData.ph = i / 12; s.userData.a = Math.random() * 6.28; } X.plume.visible = false;
  X.dripM = liq(0x1565c0, 0.85); X.drip = noShadow(cyl(0.0014, 0.0011, 1, X.dripM, g, 0, 0, 0, 10), 3.9); X.drip.visible = false;
  // pince à trois doigts gainés de rouge + noix qui glisse sur la tige
  const yc = TOP - 0.012, ac = new THREE.Group(); o.add(ac);
  rod([0, yc, -0.012], [0, yc, ROD[1] - BK[2] + 0.014], 0.0042, M.steel, ac); rbox(0.028, 0.03, 0.03, 0.004, boss, ac, 0, yc, ROD[1] - BK[2]);
  cyl(0.0035, 0.0035, 0.016, M.steel, ac, 0.02, yc, ROD[1] - BK[2], 12).rotation.z = Math.PI / 2; box(0.004, 0.02, 0.006, knobM, ac, 0.029, yc, ROD[1] - BK[2]);
  rbox(0.02, 0.016, 0.014, 0.004, boss, ac, 0, yc, -0.018); for (const s of [-1, 1]) { rod([s * 0.006, yc, -0.012], [s * (TR + 0.0055), yc, -0.002], 0.0016, boss, ac); cyl(0.0026, 0.0026, 0.016, rub, ac, s * (TR + 0.0042), yc, 0, 12); }
  X.tf = noShadow(lathe([[0.0024, 0], [0.0024, 0.012], [0.016, 0.032], [0.0172, 0.033], [0.0035, 0.012], [0.0035, 0]], M.glass, g, 0, 0, 0, 32), 3); X.tf.visible = false; // petit entonnoir posé en haut du tube pendant le remplissage
  tool("osm", o, [0.03, TOP + 0.03, 0]); const oz = cyl(0.03, 0.03, TOP, new THREE.MeshBasicMaterial({ visible: false }), o, 0, TOP / 2, 0, 10); oz.userData.tool = "osm";

  // --- flacons : sulfate de cuivre (verre), eau distillée 1 L, saccharose
  const bottle = (x, z, bodyMat, capHex, liqHex, liqOp, tex, name, rr = 0.033, s = 1) => {
    const bt = new THREE.Group(); bt.position.set(x, 0, z); g.add(bt); bt.userData.s = s;
    noShadow(lathe([[0, 0], [rr - 0.003, 0], [rr, 0.004], [rr, 0.1 * s], [rr - 0.004, 0.11 * s], [0.016, 0.122 * s], [0.0155, 0.122 * s + 0.012], [0, 0.122 * s + 0.012]], bodyMat, bt, 0, 0, 0, 48));
    const lm = liq(liqHex, Math.max(liqOp, 0.5)); bt.userData.liqM = lm; bt.userData.liq = noShadow(cyl(rr - 0.003, rr - 0.003, 0.085 * s, lm, bt, 0, 0.004 + 0.0425 * s, 0, 32), 3.5);
    const nk = new THREE.Group(); bt.add(nk); noShadow(cyl(0.0145, rr - 0.004, 0.012 * s, lm, nk, 0, 0.106 * s, 0, 32), 3.5); noShadow(cyl(0.0135, 0.0135, 0.022, lm, nk, 0, 0.122 * s, 0, 24), 3.5); nk.visible = false; bt.userData.neck = nk;
    bt.userData.cap = knurlCap(bt, 0.0175, 0.018, std(capHex, 0.45), 0, 0.122 * s + 0.021, 0, 24);
    noShadow(mesh(new THREE.CylinderGeometry(rr + 0.0005, rr + 0.0005, 0.058 * s, 48, 1, true, -1.3, 2.6), std(0xffffff, 0.6, 0, { map: tex }), bt, 0, 0.055 * s, 0));
    tool(name, bt, [0, 0.122 * s + 0.045, 0]); return bt;
  };
  X.cuB = bottle(-0.2, -0.06, M.glass, 0x1d3f8a, 0x1565c0, 0.85, labelTex("Sulfate de cuivre", ["(Cu²⁺ + SO₄²⁻) · 80 g/L", "M(CuSO₄) = 159,5 g/mol"], "#1d4f9c", 768, 384, true), "cuso4", 0.031);
  X.wB = bottle(0.22, 0.03, M.hdpe, 0x2b6fc0, 0xb9d6f0, 0.55, labelTex("Eau distillée", ["H₂O · 1 L", "milieu sans soluté"], "#2b6fc0"), "eauD", 0.042, 1.45);
  X.sB = bottle(0.33, -0.1, M.glass, 0x8a5a14, 0xcfe0ee, 0.55, labelTex("Saccharose", ["C₁₂H₂₂O₁₁ · 513 g/L", "1,5 mol/L"], "#8a5a14"), "sacch", 0.036, 1.2);
  X.arcPour = noShadow(mesh(new THREE.BufferGeometry(), liq(0x1565c0, 0.85), g), 3.9); X.arcPour.visible = false; X.arcPourM = X.arcPour.material;

  // --- membranes dans leurs boîtes de Petri
  const petri = (x, z, name, title, sub, hex, op) => {
    const p = new THREE.Group(); p.position.set(x, 0, z); g.add(p);
    noShadow(lathe([[0, 0], [0.044, 0], [0.045, 0.002], [0.045, 0.012], [0.0435, 0.012], [0.0435, 0.002], [0, 0.002]], M.glass, p, 0, 0, 0, 48), 3);
    const sh = new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.5, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false, clearcoat: 0.5 });
    const sq = noShadow(mesh(new THREE.PlaneGeometry(0.058, 0.058), sh, p, 0, 0.0035, 0), 3.2); sq.rotation.x = -Math.PI / 2; sq.rotation.z = 0.3; p.userData.sheet = sq;
    noShadow(print(0.085, 0.024, p, 0, 0.0005, 0.064, [{ t: title, b: true, s: 0.42, y: 0.32, c: "#1b2633" }, { t: sub, s: 0.32, y: 0.75, c: "#3c4652" }], "#fbfbf8")).rotation.x = -Math.PI / 2;
    tool(name, p, [0, 0.04, 0]); return p;
  };
  X.pSemi = petri(-0.31, 0.08, "memSP", "Membrane semi-perméable", "laisse passer l'eau", 0xe9dcc0, 0.82);
  X.pCel = petri(-0.19, 0.1, "memCel", "Cellophane", "perméable", 0xf2f6fa, 0.45);
  // feutre, chronomètre, bac à déchets, cahier
  const fe = new THREE.Group(); fe.position.set(0.1, 0.007, 0.15); fe.rotation.set(0, 0.5, Math.PI / 2); g.add(fe); X.feutre = fe;
  cyl(0.0062, 0.0062, 0.1, std(0xf4f4f0, 0.4), fe, 0, 0, 0, 20); cyl(0.0066, 0.0066, 0.035, std(0xd02a2a, 0.45), fe, 0, 0.062, 0, 20); cyl(0.0025, 0.001, 0.008, std(0x7a1010, 0.6), fe, 0, -0.054, 0, 12);
  print(0.05, 0.008, fe, 0, 0.005, 0.0063, [{ t: "MARQUEUR", b: true, s: 0.8, c: "#b2342a" }]).rotation.z = Math.PI / 2;
  tool("feutre", fe, [0.0, 0.0, 0.0]); const fz = cyl(0.02, 0.02, 0.12, new THREE.MeshBasicMaterial({ visible: false }), fe, 0, 0, 0, 8); fz.userData.tool = "feutre";
  const ch = new THREE.Group(); ch.position.set(0.19, 0, 0.15); ch.rotation.y = -0.25; g.add(ch); X.chrono = ch;
  rbox(0.07, 0.024, 0.05, 0.008, std(0xf1c40f, 0.45), ch, 0, 0.012, 0); feet(ch, 0.05, 0.035);
  const face = new THREE.Group(); face.position.set(0, 0.025, 0); face.rotation.x = -Math.PI / 2 + 0.25; ch.add(face);
  rbox(0.054, 0.024, 0.003, 0.002, M.lcdBezel, face, 0, 0.004, 0.0005); X.lcdC = lcd(0.05, 0.02, face, 0, 0.004, 0.0022, "#101820", "#c9d6c0"); X.lcdC.set("00:00", "");
  print(0.05, 0.006, face, 0, -0.013, 0.001, [{ t: "CHRONOMÈTRE", b: true, s: 0.85, c: "#2b2b2b" }]);
  tool("chrono", ch, [0, 0.05, 0]);
  const bin = new THREE.Group(); bin.position.set(-0.5, 0, -0.3); g.add(bin);
  noShadow(lathe([[0, 0], [0.04, 0], [0.042, 0.003], [0.046, 0.088], [0.049, 0.09], [0.049, 0.094], [0.044, 0.094], [0.044, 0.09], [0.04, 0.004], [0, 0.004]], M.pp, bin, 0, 0, 0, 40));
  noShadow(mesh(new THREE.CylinderGeometry(0.0465, 0.044, 0.03, 40, 1, true, -1.2, 2.4), std(0xffffff, 0.6, 0, { map: canvasTex(512, 160, (x, w, h) => { x.fillStyle = "#f2b728"; x.fillRect(0, 0, w, h); x.fillStyle = "#111"; x.font = "bold 44px Arial"; x.textAlign = "center"; x.fillText("DÉCHETS", w / 2, 62); x.font = "bold 30px Arial"; x.fillText("sels de cuivre", w / 2, 108); x.fillRect(0, 140, w, 8); }) }), bin, 0, 0.06, 0));
  tool("bin", bin, [0, 0.105, 0]);
  const cah = rbox(0.17, 0.008, 0.23, 0.002, std(0x2b7a4f, 0.6), g, 0.52, 0.004, 0.03); cah.rotation.y = -0.12;
  print(0.155, 0.215, cah, 0, 0.0045, 0, [{ t: "TP · L'osmose", b: true, s: 0.05, y: 0.08 }, { t: "osmomètre : tube en entonnoir", s: 0.036, y: 0.16 }, { t: "+ membrane semi-perméable", s: 0.036, y: 0.22 }, { t: "solution de CuSO₄ dans le tube", s: 0.034, y: 0.3 }, { t: "eau distillée dans le bécher", s: 0.034, y: 0.36 }, { t: "repérer h0, relever h", s: 0.036, y: 0.44 }, { t: "toutes les 10 min", s: 0.036, y: 0.5 }, { t: "Po = n·R·T·C/M", s: 0.04, y: 0.6 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  glassEdges(g);
}

/* ------------------------------------------------------------ état */
const ST = {};
function resetState(keepAttempt) { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; }
  const att = keepAttempt ? ST.attempts + 1 : 1;
  Object.assign(ST, {
    q: [], busy: false, guide: ST.guide === undefined ? true : ST.guide, attempts: att, ev: keepAttempt ? ST.ev : [], flags: {}, simT: 0, acc: ST.acc || 30,
    mem: null, tied: false, pierced: false, oPos: "hi", VS: 0, nT: 0, VSmax: 0, Vw: 0, Vs: 0, nB: 0, flow: null, pourArc: null,
    plunge: null, h0: null, h0T: null, h1: null, h1T: null, chrono: null, wIn: 0, camH: null, reads: {}, hMax: -99, hMin: 999, outVol: 0, leakSeen: false, blueSeen: false,
    ans: {}, ansK: {}, miss: 0, tblShown: false, cur: null,
  });
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); t.obj.scale.set(1, 1, 1); }
  for (const c of [X.cuB.userData.cap, X.wB.userData.cap, X.sB.userData.cap]) { const u = c.userData; if (u.off && u.par) { u.par.attach(c); c.position.copy(u.p); c.rotation.copy(u.r); u.off = false; } }
  X.memG.visible = false; X.hole.visible = false; X.thread.visible = true; X.pSemi.userData.sheet.visible = true; X.pCel.userData.sheet.visible = true; X.m0.visible = X.m1.visible = false; X.arrows.visible = false;
  X.tf.visible = false; X.arcPour.visible = false; X.plume.visible = false; X.drip.visible = false; X.lcdC.set("00:00", "");
  if (!keepAttempt) $("#events").innerHTML = ""; $("#btnEval").hidden = true; const sp = $("#btnSpeed"); if (sp) sp.textContent = "⏩ ×" + ST.acc;
  if (typeof renderTable === "function") renderTable();
}
/* état physique dérivé */
const hNow = () => lvl(ST.VS); // niveau lu sur la règle (mm)
const mouthY = () => X.osm.position.y;
const bkV = () => ST.Vw + ST.Vs;
const immFrac = () => { const s = BK_Y0 + bkH(bkV()), m = mouthY(); return clamp((s - m) / FY, 0, 1); };
const bkSurf = () => BK_Y0 + bkH(bkV() + (bkV() > 1 ? 46 * immFrac() : 0)); // l'entonnoir plongé déplace ≈ 46 mL
const immersed = () => bkV() > 1 && bkSurf() > mouthY() + 0.002;
const hWater = () => (bkSurf() - mouthY() - FY) * 1000; // niveau de l'eau du bécher, lu sur la règle (mm)
const cT = () => (ST.VS > 0.05 ? ST.nT / (ST.VS / 1000) : 0); // osmol/L dans l'osmomètre
const cuB = () => (bkV() > 1 ? ST.nB / (bkV() / 1000) : 0); // sulfate de cuivre passé dans le bécher (osmol/L)
const cB = () => (bkV() > 1 ? (C_SAC * ST.Vs) / bkV() + cuB() : 0);
const leakTau = () => (!ST.mem ? 0.4 : ST.pierced ? 3 : !ST.tied ? 7 : 0); // min ; 0 = pas de fuite
const chronoOn = () => ST.chrono != null;

const WHY = {
  osm: `<p>L'<b>osmomètre</b> est un tube en entonnoir : la partie évasée est fermée par une membrane, le tube étroit (la colonne) permet de voir de très petites variations de volume. 1 mL de plus dans le tube = 8 cm de montée.</p>`,
  mem: `<p>La <b>membrane semi-perméable</b> laisse passer l'<b>eau</b> mais pas les substances dissoutes (les solutés, ici les ions Cu²⁺ et SO₄²⁻). On la tend sur la partie évasée et on la <b>ligature</b> avec un fil serré : sinon la solution fuit par les bords.</p>`,
  tie: `<p>Membrane mal ligaturée : la solution sort par les bords. Le niveau dans le tube <b>baisse</b> et l'eau du bécher se colore en bleu. Ce n'est plus de l'osmose, c'est une fuite.</p>`,
  noMem: `<p>Sans membrane, l'entonnoir est ouvert en bas : la solution coule directement dans le bécher.</p>`,
  pierce: `<p>L'entonnoir posé au fond du bécher écrase la membrane, qui se <b>déchire</b>. La solution sort par le trou : le niveau baisse au lieu de monter. On garde la membrane à 1 cm du fond (la pince tient le tube).</p>`,
  cu: `<p>La solution de <b>sulfate de cuivre</b> (Cu²⁺ + SO₄²⁻) est bleue : on voit bien son niveau dans le tube. On remplit par le haut du tube jusqu'à quelques centimètres au-dessus de l'entonnoir.</p>`,
  over: `<p>Tube trop rempli : la solution déborde par le haut. Il faut laisser de la place pour que le niveau puisse monter.</p>`,
  eau: `<p>Le bécher (le cristallisoir) contient de l'<b>eau distillée</b> : pas de solutés. La membrane doit être entièrement dans l'eau.</p>`,
  sac: `<p>La solution de <b>saccharose</b> à 1,5 mol/L est <b>plus concentrée</b> en solutés que la solution du tube (≈ 1 osmol/L). Le bécher devient le milieu hypertonique : l'eau sort du tube, le niveau <b>baisse</b>.</p>`,
  plunge: `<p>On descend l'osmomètre dans le bécher : la membrane est dans l'eau, à environ 1 cm du fond. La pince tient le tube vertical.</p>`,
  dry: `<p>La membrane n'est pas dans l'eau : il n'y a rien de l'autre côté de la membrane, l'eau ne peut pas passer. Le niveau ne bouge pas.</p>`,
  h0: `<p>On repère au feutre le niveau de départ <b>h0</b>, juste après avoir plongé l'osmomètre, et on démarre le chronomètre au même moment. Repéré trop tard, h0 est déjà monté : la montée mesurée est trop faible.</p>`,
  h0early: `<p>h0 repéré avant de plonger : le chronomètre tourne alors qu'il ne se passe rien, la vitesse de montée calculée est fausse.</p>`,
  time: `<p>Le niveau monte lentement (≈ 0,7 mm/min). Le temps de l'expérience est <b>accéléré</b> (bouton ⏩ en haut) : 1 h dure environ 2 min. Les hauteurs s'écrivent dans le tableau toutes les 10 min.</p>`,
  h1: `<p>Au bout d'une heure, on repère le nouveau niveau <b>h1</b>. La montée h1 − h0 mesure le volume d'eau entré dans l'osmomètre.</p>`,
  osmose: `<p>L'eau passe du milieu <b>hypotonique</b> (moins concentré en solutés : l'eau distillée) vers le milieu <b>hypertonique</b> (plus concentré : la solution de sulfate de cuivre), à travers la membrane semi-perméable : c'est la <b>loi de l'osmose</b>. L'eau qui entre fait monter le niveau dans le tube.</p>`,
  cello: `<p>La <b>cellophane</b> est <b>perméable</b> : elle laisse passer l'eau ET le sulfate de cuivre. L'eau entre d'abord (le niveau monte un peu), mais le sulfate de cuivre sort et se répartit dans le bécher (<b>diffusion</b>) : la différence de concentration disparaît, le niveau redescend et l'eau du bécher bleuit.</p>`,
  diffusion: `<p>La <b>diffusion</b> : les solutés se déplacent du milieu le plus concentré vers le moins concentré, jusqu'à ce que les concentrations soient égales des deux côtés.</p>`,
  po: `<p>La <b>pression osmotique</b> d'une solution (formule de van 't Hoff) :</p><p class="eq">Po = n · R · T · C / M</p><p>Po en atm (1 atm = 10⁵ Pa) ; n : nombre d'ions libérés par le soluté (CuSO₄ → Cu²⁺ + SO₄²⁻ : n = 2) ; R = 0,082 ; T = θ + 273 (en K) ; C : concentration massique (g/L) ; M : masse molaire (g/mol).</p>`,
  v: `<p class="eq">v = (h1 − h0) / Δt</p><p>en mm/min, avec Δt = 60 min.</p>`,
  qs: `<p>Réponds dans le tableau : chaque réponse s'appuie sur ce que tu as vu.</p>`,
  bilan: `<p>Le bilan compare ce que tu as mesuré à ce qui s'est réellement passé dans l'osmomètre.</p>`,
  bin: `<p>Le sulfate de cuivre est toxique pour les organismes aquatiques : il va au bidon de récupération, jamais à l'évier.</p>`,
};
const TOOL_HELP = [
  ["Osmomètre (tube en entonnoir)", "Se descend dans le bécher (membrane à 1 cm du fond) ou se remonte. Règle graduée en mm derrière le tube, 0 à la base du tube."],
  ["Membrane semi-perméable", "Laisse passer l'eau seulement. Tendue sur la partie évasée et ligaturée au fil, avant le remplissage."],
  ["Cellophane", "Membrane perméable : laisse passer l'eau et le sulfate de cuivre (diffusion)."],
  ["Sulfate de cuivre 80 g/L", "Solution bleue versée par le haut du tube (maintenir) jusqu'à quelques cm au-dessus de l'entonnoir."],
  ["Eau distillée", "≈ 450 mL dans le bécher (maintenir) : la membrane doit être dans l'eau."],
  ["Saccharose 1,5 mol/L", "Solution plus concentrée que celle du tube : à la place de l'eau, le niveau baisse."],
  ["Bécher 700 mL", "Le cristallisoir du protocole ; graduations tous les 50 mL."],
  ["Marqueur", "Repère h0 (démarre le chronomètre), puis h1 au bout d'une heure."],
  ["Chronomètre", "Temps de l'expérience (accéléré par ⏩)."],
  ["Bac à déchets", "Tout vider pour recommencer un essai."],
];
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${clk(ST.chrono || 0)}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3200); }

const levelPt = () => { const o = X.osm.position; return [o.x, o.y + FY + Math.max(0, hNow()) / 1000, o.z]; };
const CAMS = {
  wide: { p: [0.02, 0.62, 0.95], t: [0.02, 0.18, 0] }, mont: () => { const y = mouthY(); return { p: [0.2, y + 0.26, 0.6], t: [0, y + 0.16, BK[2]] }; },
  mem: () => { const y = mouthY(); return { p: [0.03, y + 0.03, BK[2] + 0.2], t: [0, y + 0.002, BK[2]] }; },
  bk: { p: [0.12, 0.2, 0.34], t: [0, 0.06, BK[2]] }, top: () => { const y = mouthY() + TOP; return { p: [-0.08, y + 0.06, BK[2] + 0.36], t: [-0.03, y - 0.03, BK[2]] }; },
  ruler: () => { const p = levelPt(); return { p: [p[0] + 0.035, p[1] + 0.012, p[2] + 0.17], t: [p[0] + 0.006, p[1], p[2]] }; },
  bench: { p: [-0.1, 0.32, 0.55], t: [-0.15, 0.04, 0.05] }, bin: { p: [-0.32, 0.36, 0.22], t: [-0.48, 0.06, -0.28] },
};
let camFocus = null, camBusy = false;
const look = (k) => { camFocus = k; const c = CAMS[k]; focusCam(typeof c === "function" ? c() : c); };
/*legende*/ /* légende d'une vue d'observation : chaque objet est nommé (étiquette + trait de rappel), sans donner la réponse attendue dans le tableau */
const RESVIEW = {}; // expérience finie (bilan vu) : clic sur un objet → vue de son résultat, légendée
const LEGS = {}; // LEGS[clé de vue] = [{ at: () => [x, y, z], t, m, c, on, fin }]
/*leg-btn*/ /* bouton « Masquer / Afficher la légende » (demande de l'enseignant, nov. 2026) : visible dès qu'une légende existe pour la vue ; le choix est gardé d'une manip à l'autre */
function legBtn(avail) {
  let b = document.getElementById("legBtn");
  if (!b) {
    window.__legOff = true; try { window.__legOff = localStorage.getItem("labLegOn") !== "1"; } catch (e) {} // légende masquée jusqu'à ce que l'élève la demande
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
  const list = (LEGS[camFocus] || []).filter((i) => (!i.on || i.on()) && (!i.fin || ST.fini)), ov = document.getElementById("overlay");
  const can = list.length > 0 && !L.tw && !ST.q.length && !(ov && ov.hidden === false); legBtn(can); const show = can && !window.__legOff;
  el.hidden = !show || !window.innerWidth || !window.innerHeight; if (el.hidden) return; el.querySelector(".ttl").textContent = list.some((i) => i.fin) ? "Résultat de l'expérience" : "Légende";
  const W = window.innerWidth, H = window.innerHeight, P = (a) => { const v = L.g.localToWorld(new THREE.Vector3(a[0], a[1], a[2])).project(L.cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H, v.z]; };
  const val = (v) => (typeof v === "function" ? v() : v), it = list.map((i) => { const a = P(i.at()); return { ...i, t: val(i.t), m: val(i.m), a, s: i.side || (a[0] < W / 2 ? "L" : "R") }; }).filter((i) => i.a[2] < 1 && isFinite(i.a[0]) && isFinite(i.a[1]));
  for (const side of ["L", "R"]) { const g = it.filter((i) => i.s === side).sort((a, b) => a.a[1] - b.a[1]); g.forEach((i, k) => { i.x = side === "L" ? Math.min(...g.map((j) => j.a[0])) - 60 : Math.max(...g.map((j) => j.a[0])) + 60; i.y = i.a[1]; if (k && i.y - g[k - 1].y < 46) i.y = g[k - 1].y + 46; }); }
  const tags = el.querySelector(".tags"); tags.innerHTML = it.map((i) => `<div class="tag ${i.s}" style="--c:${i.c || "#5d6670"};left:${i.x}px;top:${i.y}px">${i.t}${i.m ? "<small>" + i.m + "</small>" : ""}</div>`).join("");
  [...tags.children].forEach((t, k) => { const i = it[k], w = t.offsetWidth; if (i.s === "L" && i.x - w < 8) i.x = w + 8; if (i.s === "R" && i.x + w > W - 8) i.x = W - 8 - w; t.style.left = i.x + "px"; });
  el.querySelector("svg").innerHTML = it.map((i) => `<line x1="${i.a[0]}" y1="${i.a[1]}" x2="${i.x}" y2="${i.y}" stroke="${i.c || "#5d6670"}" stroke-width="2"/><circle cx="${i.a[0]}" cy="${i.a[1]}" r="4" fill="none" stroke="${i.c || "#5d6670"}" stroke-width="2"/>`).join("");
}
/*camera-produit*/ /* produit utilisé : la caméra montre d'abord son étiquette (nom lisible), puis le geste en entier (flacon + récipient) */
const CAM_FIX = new Set(["@lbl", "@pour", "@obs"]);
function camLabel(obj, side = null, up = 0.55) {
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

/* ------------------------------------------------------------ étapes libres (passer, rétablir, suivre l'élève) */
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
  if (g && STEP.quiet > performance.now()) g = Object.assign({}, g, { cam: null });
  return g || { on: null, k: "Libre", t: "Manipule librement, puis clique sur Évaluer.", why: "" };
}
function stepFollow(name) {
  if (!name || ST.demo) return; const g = firstStep(); if (g && g.on === name) { STEP.focus = null; return; }
  STEP.focus = allSteps().slice(0, -1).some((s) => s.on === name && !stepSkipped(s)) ? name : null;
}
function stepButtons() {
  const sk = $("#btnSkip"), u = $("#btnUnskip"); if (!sk || sk.dataset.on) return; sk.dataset.on = "1";
  sk.onclick = () => { const g = ST.cur; if (!g || !g.on) return; STEP.skip.add(skipKey(g)); if (STEP.focus === g.on) STEP.focus = null; log("info", "Étape passée : « " + g.k + " ». Le guide ne la propose plus (« Rétablir » la fait revenir).", WHY[g.why] ? g.why : undefined); toast("Étape passée : " + g.k + ". Tu restes libre de la faire quand tu veux.", ""); };
  u.onclick = () => { STEP.skip.clear(); STEP.focus = null; toast("Le guide reprend toutes les étapes.", ""); };
}
function frameOf(obj, k = 2.6) {
  const b = new THREE.Box3(), bb = new THREE.Box3(); obj.updateWorldMatrix(true, true);
  obj.traverseVisible((o) => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.union(bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); });
  if (b.isEmpty()) { obj.getWorldPosition(b.min); b.max.copy(b.min); }
  const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), d = clamp(Math.max(s.x, s.y, s.z) * k, 0.22, 0.8);
  const dir = L.cam.position.clone().sub(L.ctl.target); dir.y = Math.max(dir.y, 0.5 * Math.hypot(dir.x, dir.z)); dir.normalize();
  const p = c.clone().addScaledVector(dir, d); return { p: [p.x, p.y - BENCH, p.z], t: [c.x, c.y - BENCH, c.z] };
}
function frameScreen(m, d = 0.3) {
  m.updateWorldMatrix(true, false); const c = m.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).transformDirection(m.matrixWorld);
  const p = c.clone().addScaledVector(n.multiplyScalar(0.9).add(new THREE.Vector3(0, 0.42, 0)).normalize(), d); return { p: [p.x, p.y - BENCH, p.z], t: [c.x, c.y - BENCH, c.z] };
}
function cadrages() { const m = X.lcdC; if (m) CAMS.scr = frameScreen(m, 0.2); }
function focusTool(name) {
  /*resultat*/ if (ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && !ST.demo) { STEP.quiet = performance.now() + 4000; look(RESVIEW[name]); return; }
  if (!name || ST.demo || !TOOLS[name]) return;
  STEP.quiet = performance.now() + 1500; const s = allSteps().slice(0, -1).find((g) => g.on === name && g.cam && CAMS[g.cam]); if (s) { look(s.cam); return; }
  CAMS.__obj = frameOf(TOOLS[name].obj); look("__obj");
}

/* ------------------------------------------------------------ guide : prochaine étape conseillée, calculée depuis l'état */
function suggestAll() {
  const h = hNow(), lo = ST.oPos !== "hi";
  if (!ST.mem && !lo) __step({ on: "memSP", k: "Membrane", t: "Tends la membrane semi-perméable sur la partie évasée de l'entonnoir et ligature-la avec le fil.", why: "mem", cam: "mem" });
  if (ST.VS < VBULB + 0.3) __step({ on: "cuso4", k: "Sulfate de cuivre", t: "Remplis l'osmomètre de solution de sulfate de cuivre par le haut du tube (maintiens le bouton), jusqu'à 4 à 8 cm au-dessus de l'entonnoir.", why: "cu", cam: "top", v: ST.VS < VBULB ? g1(ST.VS) + " mL" : "h = " + Math.round(h) + " mm" });
  if (bkV() < 380) __step({ on: "eauD", k: "Eau distillée", t: "Verse environ 450 mL d'eau distillée dans le bécher (maintiens le bouton).", why: "eau", cam: "bk", v: Math.round(bkV()) + " mL" });
  if (!lo) __step({ on: "osm", k: "Plonger", t: "Descends l'osmomètre dans le bécher : la membrane dans l'eau, à 1 cm du fond.", why: "plunge", cam: "mont" });
  if (ST.h0 == null) __step({ on: "feutre", k: "Repère h0", t: "Repère tout de suite le niveau de départ h0 au marqueur : le chronomètre démarre.", why: "h0", cam: "ruler", v: "h = " + Math.round(h) + " mm" });
  if (chronoOn() && ST.chrono < 60) __step({ on: "chrono", k: "Attendre", t: "Laisse le temps agir (accéléré, ⏩ en haut) et observe le niveau sur la règle. Les hauteurs s'écrivent seules dans le tableau toutes les 10 min.", why: "time", cam: "ruler", v: clk(ST.chrono) + " · h = " + Math.round(h) + " mm" });
  if (chronoOn() && ST.h1 == null) __step({ on: "feutre", k: "Repère h1", t: "Une heure est passée : repère le nouveau niveau h1 au marqueur.", why: "h1", cam: "ruler", v: "h = " + Math.round(h) + " mm" });
  const need = Object.keys(QS).some((k) => ST.ans[k] == null) || calcKeys().some((k) => ST.ans[k] == null);
  if (ST.h1 != null && need) __step({ on: "chrono", k: "Tableau", t: "Ouvre « Mesures » : calcule h − h0, la vitesse de montée et la pression osmotique, puis réponds aux questions.", why: "qs", cam: null });
  __step({ on: "osm", k: "Bilan", t: "Clique sur Évaluer pour comparer tes mesures à ce qui s'est passé dans l'osmomètre.", why: "bilan", cam: "mont" });
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = ST.h0 == null;
  const key = g.on + g.t.slice(0, 24); if (key === lastKey) return; lastKey = key;
  el.querySelector(".n").textContent = "Guide"; el.querySelector(".k").textContent = g.k; el.querySelector(".t").textContent = g.t; el.querySelector(".h").textContent = g.h || "";
  const camHeld = CAM_FIX.has(camFocus) && (isBusy() || ST.camNext);
  if (g.cam && ST.guide && !ST.demo && !camHeld) look(g.cam);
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
const isBusy = () => ST.busy || ST.q.length > 0 || !!ST.flow;
const busyToast = () => { toast("Attends la fin du geste."); return true; };
function gpos(obj, local = [0, 0, 0]) { const v = obj.localToWorld(V3(local)); return L.g.worldToLocal(v); }
function capOff(cap, spot) {
  const u = cap.userData; if (u.off) return; u.off = true;
  go(cap, [
    { pre: () => { u.par = cap.parent; u.p = cap.position.clone(); u.r = cap.rotation.clone(); L.g.attach(cap); }, to: () => cap.position.clone().add(new THREE.Vector3(0, 0.022, 0)).toArray(), rot: () => [cap.rotation.x, cap.rotation.y - 4 * Math.PI, cap.rotation.z], dur: 0.7, up: 0 },
    { to: spot, rot: () => [Math.PI, cap.rotation.y, 0], dur: 0.55, up: 0.05 },
  ]);
}
function capOn(cap) {
  const u = cap.userData; if (!u.off) return;
  const target = (dy) => () => { const v = u.par.localToWorld(u.p.clone()); L.g.worldToLocal(v); v.y += dy; return v.toArray(); };
  go(cap, [
    { to: target(0.022), rot: () => [0, cap.rotation.y, 0], dur: 0.55, up: 0.05 },
    { to: target(0), rot: () => [0, cap.rotation.y + 4 * Math.PI, 0], dur: 0.7, up: 0, at: () => { u.par.attach(cap); cap.position.copy(u.p); cap.rotation.copy(u.r); u.off = false; } },
  ]);
}
function arcPour(m, a, b, r = 0.0016, k = 0.3, dir = null) {
  const c = dir ? a.clone().add(dir.clone().multiplyScalar(a.distanceTo(b) * k)) : new THREE.Vector3(a.x + (b.x - a.x) * k, a.y, a.z + (b.z - a.z) * k);
  if (m.geometry) m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, c, b), 20, r, 8, false); m.visible = true;
}
const pose = (tx, ty, th, len) => [tx + len * Math.sin(th), ty - len * Math.cos(th)]; // origine d'un récipient incliné de th (rotation z) dont le goulot (0, len) doit être en (tx, ty)

/* ------------------------------------------------------------ actions : membrane, remplissage, bécher, plonger, repères */
function mountMem(kind, tie) {
  if (isBusy()) return busyToast(); if (ST.mem) return toast("Une membrane est déjà tendue sur l'entonnoir."); if (ST.oPos !== "hi") return toast("Remonte d'abord l'osmomètre hors du bécher.");
  if (ST.VS > 0.5) return toast("L'osmomètre contient déjà du liquide : vide-le d'abord (bac à déchets).");
  const p = kind === "semi" ? X.pSemi : X.pCel, sh = p.userData.sheet, m = gpos(X.osm, [0, 0, 0]); look("mem");
  const fly = new THREE.Group(); L.g.add(fly); fly.position.copy(gpos(p, [0, 0.004, 0]));
  const s2 = new THREE.Mesh(sh.geometry, sh.material); s2.rotation.x = -Math.PI / 2; s2.renderOrder = 3.2; fly.add(s2);
  go(fly, [
    { pre: () => { sh.visible = false; }, to: [m.x, m.y - 0.05, m.z + 0.06], dur: 1.0, up: 0.06 },
    { to: [m.x, m.y - 0.012, m.z], dur: 0.6, up: 0 },
    { to: [m.x, m.y - 0.001, m.z], dur: 0.4, up: 0, at: () => {
      L.g.remove(fly); ST.mem = kind; ST.tied = tie; X.memG.visible = true; X.thread.visible = tie;
      X.memM.color.set(kind === "semi" ? 0xe9dcc0 : 0xf2f6fa).convertSRGBToLinear(); X.memM.opacity = kind === "semi" ? 0.8 : 0.45;
      if (kind === "cel") log("warn", "Cellophane tendue sur l'entonnoir" + (tie ? " et ligaturée." : ", sans ligature.") + " Elle est perméable.", "cello");
      else if (tie) log("good", "Membrane semi-perméable tendue sur la partie évasée et ligaturée au fil.", "mem");
      if (!tie) log("warn", "Membrane posée sans ligature : rien ne la serre contre le verre.", "tie");
    } },
  ]);
}
/* versement maintenu : sulfate de cuivre par le haut du tube, eau distillée ou saccharose dans le bécher */
const BOT = { cu: () => X.cuB, w: () => X.wB, s: () => X.sB }, BNAME = { cu: "cuso4", w: "eauD", s: "sacch" };
const bLen = (b) => 0.122 * (b.userData.s || 1) + 0.012;
const tubeTop = () => gpos(X.osm, [0, TOP, 0]);
function pourTarget(kind) { if (kind === "cu") { const t = tubeTop(); return [t.x - 0.004, t.y + 0.04, t.z, -1.95]; } const b = X.bk.position; return [b.x + 0.039, 0.128, b.z + 0.012, 1.85]; }
function startPour(kind) {
  const F0 = ST.flow; if (F0) { if (F0.kind === kind && !F0.back) { F0.on = true; F0.short = null; F0.idle = 0; L.ctl.enabled = false; } else busyToast(); return; }
  if (isBusy()) return busyToast();
  if (kind !== "cu" && bkV() > 640) return toast("Le bécher est plein.");
  const j = BOT[kind](), tg = pourTarget(kind), len = bLen(j); L.ctl.enabled = false;
  const N = kind === "cu" ? tubeTop() : new THREE.Vector3(X.bk.position.x, 0.11, X.bk.position.z);
  showProduct(j, camPour(N, kind === "cu" ? 1.1 : 1.35), null, null, 0.55, 0); toast("Le flacon s'ouvre et se penche : garde le bouton appuyé pour verser.");
  ST.flow = { kind, on: true, ready: false, back: false, idle: 0, v0: kind === "cu" ? ST.VS : bkV() };
  if (kind === "cu") { const t = tubeTop(); X.tf.position.set(t.x, t.y - 0.008, t.z); X.tf.visible = true; }
  capOff(j.userData.cap, [j.position.x + 0.055, 0.009, j.position.z + 0.05]);
  const o = pose(tg[0], tg[1], tg[3], len), sgn = Math.sign(tg[3]);
  go(j, [{ to: [o[0] + sgn * 0.03, Math.max(o[1], 0.02) + 0.08, tg[2]], dur: 0.9, up: 0.06 }, { to: [o[0], o[1], tg[2]], rot: [0, 0, tg[3]], dur: 0.6, up: 0, at: () => { if (ST.flow) ST.flow.ready = true; } }]);
}
function stopPour() { const F = ST.flow; if (!F || !F.on) return; if (!F.ready) { F.short = 1.0; return; } F.on = false; F.idle = 1.4; L.ctl.enabled = true; pourLog(F); }
function pourLog(F) {
  if (F.kind === "cu") { const v = ST.VS - F.v0; if (v > 0.05 || ST.outVol > 0) { if (ST.VS > VBULB) log("info", "Sulfate de cuivre dans l'osmomètre : le niveau est à " + Math.round(hNow()) + " mm sur la règle.", "cu"); else if (ST.VS > 0.2) log("info", "Sulfate de cuivre : " + g1(ST.VS) + " mL dans l'entonnoir, le tube n'est pas encore atteint.", "cu"); F.v0 = ST.VS; } }
  else { const v = bkV() - F.v0; if (v > 1) { log("info", (F.kind === "w" ? "Eau distillée" : "Solution de saccharose") + " versée : le bécher contient " + Math.round(bkV()) + " mL.", F.kind === "w" ? "eau" : "sac"); F.v0 = bkV(); } }
}
function pourBack() { const F = ST.flow, j = BOT[F.kind](); F.back = true; go(j, [Object.assign(homeOf(BNAME[F.kind]), { dur: 0.9, up: 0.06, at: () => { ST.flow = null; X.tf.visible = false; } })]); capOn(j.userData.cap); }
/* ajout de quelques gouttes (même geste, arrêté seul) */
function pourDrops() { if (isBusy()) return busyToast(); startPour("cu"); ST.flow.auto = 0.25; }
/* entrée de liquide dans l'osmomètre (par le haut du tube) */
function addToOsm(dv) {
  ST.VS += dv; ST.nT += dv * 0.001 * C0;
  if (!ST.mem) { once("noMem", "bad", "Pas de membrane : la solution coule par le bas de l'entonnoir, dans le bécher !", "noMem"); }
  const hm = 288; if (lvl(ST.VS) > hm) { const ex = ST.VS - (VBULB + hm * mm2mL); ST.VS -= ex; ST.nT -= ex * 0.001 * cT(); ST.flags.overflow = true; once("over", "warn", "Le tube déborde par le haut : il est trop rempli.", "over"); }
  ST.VSmax = Math.max(ST.VSmax, ST.VS);
}
function moveOsm(to) {
  if (isBusy()) return busyToast(); if (ST.oPos === to) return;
  const y = to === "hi" ? Y_HI : to === "fond" ? Y_FOND : Y_LO, o = X.osm; look("mont");
  if (to !== "hi" && !ST.mem) once("noMemPl", "warn", "Osmomètre plongé sans membrane.", "noMem");
  go(o, [{ pre: () => { ST.oPos = "move"; }, to: [o.position.x, y, o.position.z], dur: 1.6, up: 0, at: () => {
    ST.oPos = to;
    if (to === "fond") { if (ST.mem && !ST.pierced) { ST.pierced = true; X.hole.visible = true; log("bad", "L'entonnoir touche le fond du bécher : la membrane est écrasée et se déchire !", "pierce"); toast("La membrane s'est déchirée au fond du bécher.", "bad"); } }
    if (to === "hi") { log("info", "Osmomètre remonté hors du bécher.", "osm"); ST.plunge = null; }
    else { ST.plunge = { t: ST.simT, h: hNow() }; if (ST.h0 != null && !ST.flags.h0early) { ST.flags.h0early = true; log("warn", "h0 avait été repéré avant de plonger l'osmomètre.", "h0early"); } log(immersed() ? "good" : "warn", immersed() ? "Osmomètre descendu : la membrane est dans " + (ST.Vs > 1 ? "la solution du bécher" : "l'eau distillée") + (to === "fond" ? ", posée au fond." : ", à 1 cm du fond.") : "Osmomètre descendu, mais la membrane n'est pas dans le liquide du bécher.", immersed() ? "plunge" : "dry"); }
  } }]);
}
function markH(which) {
  if (isBusy()) return busyToast(); const f = X.feutre, h = hNow();
  if (ST.VS <= VBULB) return toast("Le liquide n'est pas encore dans le tube : rien à repérer sur la règle.");
  if (which === 1 && ST.h0 == null) return toast("Repère d'abord h0.");
  const p = () => gpos(X.osm, [0.016, FY + Math.max(0, hNow()) / 1000, 0.012]).toArray(); look("ruler");
  go(f, [{ to: () => { const q = p(); return [q[0] + 0.06, q[1] + 0.04, q[2] + 0.05]; }, rot: [0, 0.3, 0.9], dur: 0.9, up: 0.06 }, { to: p, rot: [0, 0.4, 1.15], dur: 0.45, up: 0 },
    { to: () => { const q = p(); return [q[0] - 0.012, q[1], q[2]]; }, dur: 0.35, up: 0, at: () => doMark(which) }, Object.assign(homeOf("feutre"), { dur: 0.9, up: 0.05 })]);
}
function doMark(which) {
  const h = Math.round(hNow()), y = FY + Math.max(0, hNow()) / 1000;
  if (which === 0) {
    ST.h0 = h; ST.h0T = ST.simT; ST.chrono = 0; ST.reads = { 0: h }; X.m0.position.y = y; X.m0.visible = true; X.m1.visible = false; ST.h1 = null;
    if (ST.oPos === "hi" || !immersed()) { ST.flags.h0early = true; log("warn", "h0 repéré (" + h + " mm) alors que la membrane n'est pas dans l'eau du bécher.", "h0early"); }
    else if (ST.plunge && Math.abs(hNow() - ST.plunge.h) > 1.5) { ST.flags.h0late = true; log("warn", "h0 repéré tard : le niveau avait déjà bougé de " + Math.round(hNow() - ST.plunge.h) + " mm depuis que l'osmomètre est plongé.", "h0"); }
    else log("good", "h0 repéré au marqueur : " + h + " mm. Le chronomètre démarre.", "h0");
    showTable(); renderTable();
  } else {
    ST.h1 = h; ST.h1T = ST.chrono; X.m1.position.y = y; X.m1.visible = true;
    if (ST.chrono < 55) { ST.flags.h1early = true; log("warn", "h1 repéré au bout de " + Math.floor(ST.chrono) + " min seulement (au lieu d'une heure) : " + h + " mm.", "h1"); }
    else log("good", "h1 repéré au marqueur au bout de " + Math.floor(ST.chrono) + " min : " + h + " mm.", "h1");
    renderTable();
  }
}
function emptyAll() {
  if (isBusy()) return busyToast(); look("bin");
  const o = X.osm, steps = [];
  if (ST.oPos !== "hi") steps.push({ pre: () => { ST.oPos = "move"; }, to: [o.position.x, Y_HI, o.position.z], dur: 1.2, up: 0 });
  go(o, steps.concat([{ to: [o.position.x, Y_HI, o.position.z], dur: 0.2, up: 0, at: () => { resetState(true); X.osm.position.set(BK[0], Y_HI, BK[2]); log("info", "Bécher et osmomètre vidés dans le bidon de récupération, membrane jetée. Nouvel essai nº " + ST.attempts + ".", "bin"); toast("Nouvel essai.", ""); } }]));
}

/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o)), hi = ST.oPos === "hi";
  if (name === "memSP" || name === "memCel") {
    const k = name === "memSP" ? "semi" : "cel";
    if (ST.mem) I("ℹ", "Une membrane est déjà en place", () => toast("Pour changer de membrane, vide tout au bac à déchets."));
    else { I("🧵", "Tendre sur l'entonnoir et ligaturer au fil", () => mountMem(k, true)); I("◻", "Tendre sans ligaturer", () => mountMem(k, false), { d: true }); }
  }
  if (name === "cuso4") { I("⏬", "Remplir l'osmomètre par le haut du tube", null, { hold: true, start: () => startPour("cu"), stop: stopPour, on: () => !!(ST.flow && ST.flow.on), s: "maintenir" }); if (ST.VS > VBULB * 0.9) I("💧", "Quelques gouttes de plus", pourDrops); }
  if (name === "eauD" || name === "sacch") { const k = name === "eauD" ? "w" : "s"; I("⏬", "Verser dans le bécher", null, { hold: true, start: () => startPour(k), stop: stopPour, on: () => !!(ST.flow && ST.flow.on), s: "maintenir · " + Math.round(bkV()) + " mL" }); }
  if (name === "osm") {
    if (hi) { I("⬇", "Descendre : membrane à 1 cm du fond", () => moveOsm("lo")); I("⬇", "Descendre jusqu'au fond du bécher", () => moveOsm("fond"), { d: true }); }
    else if (ST.oPos !== "move") I("⬆", "Remonter l'osmomètre", () => moveOsm("hi"), { d: chronoOn() && ST.h1 == null });
    if (ST.VS > VBULB) I("👁", "Lire le niveau sur la règle", () => look("ruler"), { s: Math.round(hNow()) + " mm" });
  }
  if (name === "feutre") {
    if (ST.h0 == null) I("✏", "Repérer h0 (démarre le chronomètre)", () => markH(0));
    else { if (ST.h1 == null) I("✏", "Repérer h1", () => markH(1), { s: clk(ST.chrono) }); else I("ℹ", "h0 et h1 sont repérés", () => { look("ruler"); toast("h0 = " + ST.h0 + " mm, h1 = " + ST.h1 + " mm : les calculs se font dans « Mesures »."); }); I("✏", "Repérer de nouveau h0 (le chronomètre repart)", () => markH(0), { d: true }); }
  }
  if (name === "chrono") { I("👁", "Regarder la règle", () => look("ruler"), { s: chronoOn() ? clk(ST.chrono) : "arrêté" }); I("⏱", "Voir le chronomètre", () => look("scr")); }
  if (name === "becher") I("ℹ", "Bécher : " + Math.round(bkV()) + " mL", () => { look("bk"); toast(bkV() < 1 ? "Le bécher est vide." : ST.Vs > 1 ? "Il contient de la solution de saccharose (" + Math.round(ST.Vs) + " mL)" + (ST.Vw > 1 ? " et de l'eau distillée." : ".") : "Il contient de l'eau distillée."); });
  if (name === "bin") I("🗑", "Tout vider et recommencer (nouvel essai)", emptyAll, { d: true });
  return items;
}
const NAMES = { osm: "Osmomètre", memSP: "Membrane semi-perméable", memCel: "Cellophane", cuso4: "Sulfate de cuivre", eauD: "Eau distillée", sacch: "Saccharose 1,5 mol/L", becher: "Bécher 700 mL", feutre: "Marqueur", chrono: "Chronomètre", bin: "Déchets" };
const INFO = {
  osm: "<b>Osmomètre</b> : tube en entonnoir ; la membrane ferme la partie évasée, la colonne étroite montre les variations de volume. Règle en mm derrière le tube.",
  memSP: "<b>Membrane semi-perméable</b> : laisse passer l'eau, pas les solutés (ions Cu²⁺ et SO₄²⁻).",
  memCel: "<b>Cellophane</b> : membrane perméable, laisse passer l'eau et le sulfate de cuivre.",
  cuso4: "<b>Sulfate de cuivre</b> (Cu²⁺ + SO₄²⁻), 80 g/L : solution bleue, ≈ 1 osmol/L. Elle va dans l'osmomètre.",
  eauD: "<b>Eau distillée</b> : eau sans soluté, pour le bécher.",
  sacch: "<b>Saccharose</b> 1,5 mol/L : solution plus concentrée en solutés que celle du tube.",
  becher: "<b>Bécher 700 mL</b> (le cristallisoir) : reçoit l'eau dans laquelle plonge l'osmomètre.",
  feutre: "<b>Marqueur</b> : repère le niveau h0 au départ (le chronomètre démarre) et h1 au bout d'une heure.",
  chrono: "<b>Chronomètre</b> : temps de l'expérience, accéléré par ⏩.",
  bin: "<b>Bidon de récupération</b> : sels de cuivre ; jamais à l'évier.",
};
function showTip(name, x, y) {
  let t = $("#tip"); if (!t) { t = document.createElement("div"); t.id = "tip"; t.className = "tip"; document.body.append(t); }
  if (!name || !INFO[name] || !$("#menu").hidden || $("#overlay").hidden === false) { t.hidden = true; return; }
  if (t.dataset.n !== name) { t.dataset.n = name; t.innerHTML = INFO[name]; }
  t.hidden = false; const r = t.getBoundingClientRect(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  t.style.left = lim(x + 16, 8, window.innerWidth - r.width - 8) + "px"; t.style.top = lim(y + 18, 8, window.innerHeight - r.height - 8) + "px";
}
const HELP_KEY = { osm: 0, memSP: 1, memCel: 2, cuso4: 3, eauD: 4, sacch: 5, becher: 6, feutre: 7, chrono: 8, bin: 9 };
function closeMenu() { $("#menu").hidden = true; }
function openMenu(name, x, y) {
  const items = menuFor(name); if (!items.length) return;
  if (items.length === 1 && !items[0].hold) { closeMenu(); stepFollow(name); items[0].run(); return; }
  const m = $("#menu"); m.innerHTML = `<div class="mh"><span>${NAMES[name] || name}</span><button type="button" class="mq">? aide</button></div>${INFO[name] ? `<div class="minfo">${INFO[name]}</div>` : ""}`;
  m.querySelector(".mq").onclick = () => { closeMenu(); openPanel(); const d = $("#toolHelp").children[HELP_KEY[name]]; if (d) { d.open = true; d.scrollIntoView({ block: "center" }); } };
  for (const it of items) {
    const b = document.createElement("button"); b.type = "button"; b.className = "mi" + (it.hold ? " hold" : "") + (it.d ? " danger" : ""); b.innerHTML = `<span class="ic">${it.ic}</span><span>${it.t}</span>${it.s ? "<small>" + it.s + "</small>" : ""}`;
    if (it.hold) { const on = it.on || (() => false); b.addEventListener("pointerdown", (e) => { e.preventDefault(); stepFollow(name); it.start(); }); const stop = () => { if (on()) { it.stop(); closeMenu(); } }; b.addEventListener("pointerup", stop); b.addEventListener("pointerleave", stop); b.addEventListener("pointercancel", stop); }
    else b.onclick = () => { closeMenu(); stepFollow(name); it.run(); };
    m.append(b);
  }
  m.hidden = false; const r = m.getBoundingClientRect(); m.style.left = clamp(x + 12, 8, window.innerWidth - r.width - 8) + "px"; m.style.top = clamp(y - 20, 8, window.innerHeight - r.height - 8) + "px";
}
function onClick(name, x, y) { /*resultat-clic*/ if (name && ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && camFocus !== RESVIEW[name]) { focusTool(name); return; } if (!name) return; focusTool(name); openMenu(name, x || window.innerWidth / 2, y || window.innerHeight / 2); }

/* ------------------------------------------------------------ tableau : hauteurs notées seules toutes les 10 min, calculs et questions laissés à l'élève */
const TS = [0, 10, 20, 30, 40, 50, 60];
const rose = () => (ST.reads[60] != null ? ST.reads[60] - ST.reads[0] : ST.h1 != null ? ST.h1 - ST.h0 : null); // montée observée sur l'heure
const QS = {
  q1: { t: "Le milieu hypertonique (le plus concentré en solutés)", o: ["la solution du tube (sulfate de cuivre)", "le liquide du bécher"], ok: () => (ST.flags.cBhi ? 1 : 0), need: () => ST.reads[20] != null, why: "osmose" },
  q2: { t: "Sens du passage de l'eau à travers la membrane", o: ["du bécher vers le tube", "du tube vers le bécher"], ok: () => ((ST.reads[20] ?? 0) - ST.reads[0] >= 0 ? 0 : 1), need: () => ST.reads[20] != null && Math.abs(ST.reads[20] - ST.reads[0]) >= 2, why: "osmose" },
  q3: { t: "La loi mise en évidence", o: ["l'eau passe du milieu hypotonique vers le milieu hypertonique : l'osmose", "l'eau passe du milieu hypertonique vers le milieu hypotonique", "le sulfate de cuivre passe dans le bécher : la diffusion"], ok: 0, need: () => ST.reads[30] != null, why: "osmose" },
  q4: { t: "Ce que laisse passer la membrane utilisée", o: ["l'eau seulement", "l'eau et le sulfate de cuivre", "ni l'eau ni le sulfate de cuivre"], ok: () => (ST.mem === "cel" || ST.flags.blue ? 1 : 0), need: () => ST.reads[30] != null && !!ST.mem, why: "mem" },
};
const calcKeys = () => ["d10", "d20", "d30", "d40", "d50", "d60", "v", "po"];
function rowData() {
  const r = ST.reads, d = {}; for (const t of TS) d["h" + t] = r[t] != null ? r[t] : null;
  for (const t of TS.slice(1)) { const v = r[t] != null && r[0] != null ? r[t] - r[0] : null; d["d" + t] = v; const kk = String(v); if (ST.ansK["d" + t] !== kk) { ST.ansK["d" + t] = kk; delete ST.ans["d" + t]; } }
  d.v = d.d60 != null ? +(d.d60 / 60).toFixed(2) : null; if (ST.ansK.v !== String(d.v)) { ST.ansK.v = String(d.v); delete ST.ans.v; }
  d.po = PO_REF; return d;
}
function checkNum(k, txt) {
  const d = rowData(), ref = d[k], v = parseFloat(String(txt).replace(/\s/g, "").replace(",", "."));
  if (ref == null) { toast("Il manque une mesure : attends la hauteur correspondante.", "bad"); return false; }
  if (isNaN(v)) { toast("Écris un nombre, par exemple 12 ou 0,72.", "bad"); return false; }
  const tol = k === "v" || k === "po" ? 0.011 : 0.01;
  if (Math.abs(v - ref) <= tol) { ST.ans[k] = ref; log("good", "Calcul juste : " + LBL[k] + " = " + (k === "v" || k === "po" ? fmt(ref, 2) : ref) + " " + UNIT[k] + ". Bravo !", k === "po" ? "po" : k === "v" ? "v" : "h1"); toast("Bravo !", "good"); renderTable(); return true; }
  ST.miss++; log("warn", "Calcul refusé : " + LBL[k] + " ≠ " + String(txt).trim() + ".", k === "po" ? "po" : k === "v" ? "v" : "h1"); toast("Résultat faux, refusé : recalcule.", "bad"); return false;
}
const LBL = { d10: "h − h0 à 10 min", d20: "h − h0 à 20 min", d30: "h − h0 à 30 min", d40: "h − h0 à 40 min", d50: "h − h0 à 50 min", d60: "h1 − h0", v: "vitesse de montée", po: "Po" }, UNIT = { d10: "mm", d20: "mm", d30: "mm", d40: "mm", d50: "mm", d60: "mm", v: "mm/min", po: "atm" };
const qOk = (q) => (typeof q.ok === "function" ? q.ok() : q.ok);
function checkQ(k, i) {
  const q = QS[k]; if (!q.need()) { toast("Fais d'abord l'expérience qui permet de répondre.", "bad"); return false; }
  if (i === qOk(q)) { ST.ans[k] = i; log("good", "Réponse juste : " + q.t + " → " + q.o[i] + ".", q.why); toast("Bravo ! " + q.o[i], "good"); renderTable(); return true; }
  ST.miss++; log("warn", "Réponse refusée : " + q.t + ".", q.why); toast("Ce n'est pas ce que montre l'expérience : regarde de nouveau.", "bad"); renderTable(); return false;
}
function renderTable() {
  const box = $("#tbl"); if (!box || !ST.ans) return; const d = rowData();
  const inp = (k, ph) => (ST.ans[k] != null ? `<td class="ok">${k === "v" || k === "po" ? fmt(ST.ans[k], 2) : ST.ans[k]}<small>✓ Bravo !</small></td>` : d[k] == null ? '<td class="na">—</td>' : `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-f="${k}" placeholder="${ph}" aria-label="${LBL[k]}"><button type="button" title="Valider">✓</button></td>`);
  const qrow = (k) => { const q = QS[k]; const cell = ST.ans[k] != null ? `<td class="ok">${q.o[ST.ans[k]]}<small>✓ Bravo !</small></td>` : !q.need() ? '<td class="na" title="Pas encore observé">— (à observer)</td>' : `<td class="in"><select data-q="${k}" aria-label="${q.t}"><option value="">choisis…</option>${q.o.map((o, i) => `<option value="${i}">${o}</option>`).join("")}</select></td>`; return `<tr><td><b>${q.t}</b></td>${cell}</tr>`; };
  box.innerHTML = `<table class="mt st"><tr><th>t (min)</th>${TS.map((t) => `<th>${t}</th>`).join("")}</tr><tr><th>h (mm)</th>${TS.map((t) => (d["h" + t] == null ? '<td class="na">—</td>' : `<td class="au">${d["h" + t]}</td>`)).join("")}</tr><tr><th class="c">h − h0<br>(mm)</th><td class="na">0</td>${TS.slice(1).map((t) => inp("d" + t, "?")).join("")}</tr></table>` +
    `<table class="mt st"><tr><th class="c">vitesse de montée<br>v = (h1 − h0) / 60 (mm/min)</th><th class="c">pression osmotique de la solution<br>Po = n·R·T·C/M (atm)</th></tr><tr>${inp("v", "mm/min")}${inp("po", "atm")}</tr><tr><td class="na" style="font-size:12px">h1 = h à 60 min</td><td class="na" style="font-size:12px">n = 2 · R = 0,082 · θ = 20 °C · C = 80 g/L · M = 159,5 g/mol</td></tr></table>` +
    `<table class="mt st"><tr><th>Question</th><th>Ta réponse</th></tr>${Object.keys(QS).map(qrow).join("")}</table>`;
  box.querySelectorAll("input[data-f]").forEach((inp2) => { const go1 = () => { if (!inp2.value.trim()) return; if (!checkNum(inp2.dataset.f, inp2.value)) { inp2.value = ""; const td = inp2.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; inp2.focus(); } }; inp2.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") go1(); }); inp2.nextElementSibling.onclick = go1; });
  box.querySelectorAll("select[data-q]").forEach((s) => (s.onchange = () => { if (s.value !== "") checkQ(s.dataset.q, +s.value); }));
}
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }
