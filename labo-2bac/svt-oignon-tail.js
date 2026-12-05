/* ============================================================ Turgescence et plasmolyse : épiderme d'écaille d'oignon violet
   1ʳᵉ Bac Sciences expérimentales · SVT · « Mécanismes d'absorption de l'eau et des sels minéraux chez les plantes vertes »
   (diapo du cours : TP « échanges d'eau entre les cellules et leur milieu de vie »).
     • Prélever deux fragments de l'épiderme d'une écaille d'oignon violet (cellules à vacuole colorée par les anthocyanes).
     • Placer chaque fragment 3 min dans un verre de montre : l'un contient NaCl à 2 g/L, l'autre NaCl à 50 g/L.
     • Monter chaque fragment entre lame et lamelle dans une goutte de la solution correspondante.
     • Observer au microscope optique au faible puis au moyen et au fort grossissement (G = objectif × oculaire).
   Résultats : 2 g/L (milieu hypotonique par rapport au suc vacuolaire) → l'eau entre, la vacuole occupe toute la cellule : turgescence.
               50 g/L (milieu hypertonique) → l'eau sort de la vacuole, elle rétrécit, la membrane cytoplasmique se décolle
               de la paroi (membrane squelettique) : plasmolyse. L'eau va du milieu hypotonique vers le milieu hypertonique : osmose.
   Modèle (temps accéléré, signalé dans WHY) : suc vacuolaire de l'oignon ≈ isotonique à NaCl 7 g/L (≈ 0,24 osmol/L).
     Degré de plasmolyse p (0 = turgescente, 1 = plasmolyse nette) → cible pc = ((c − 7) / 18)^0,8 bornée à [0, 1],
     constante de temps 0,7 min pour la sortie d'eau, 1,8 min pour le retour (déplasmolyse). Chaque cellule a son propre seuil
     (les cellules ne se plasmolysent pas toutes en même temps, comme sur une vraie préparation).
   Microscope : objectifs ×4, ×10, ×40 (parfocaux), oculaires ×10 (indice de champ 18 mm) et ×15 (12 mm) : G de ×40 à ×600 ;
     profondeur de champ ≈ 60 µm (×4), 15 µm (×10), 3 µm (×40) ; distance de travail du ×40 ≈ 0,4 mm : la vis macrométrique
     avec le ×40 écrase la lamelle. */
const CC_ISO = 7; // g/L de NaCl : isotonique au suc vacuolaire (modèle)
const MIC = [0.24, 0, -0.17]; // microscope (axe optique au-dessus de la platine)
const MAX_Z = 14500, ZF = { 4: 12000, 10: 12012, 40: 12005 }, DOF = { 4: 60, 10: 15, 40: 3 }, OBJS = [4, 10, 40];
const STAGE_Y0 = 0.1363; // dessus de la platine à z = 0 (repère du microscope) ; z en µm
const WG = { A: [-0.2, 0, 0.05], B: [-0.085, 0, 0.05] }; // verres de montre
const SL = [[-0.005, 0, 0.175], [0.085, 0, 0.175]]; // lames 1 et 2
const clk = (min) => { const s = Math.max(0, Math.round(min * 60)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
const setCol = (mat, hex) => { mat.color.set(hex).convertSRGBToLinear(); };
const g1 = (x) => fmt(x, 1);
const LIQS = [];
const tiltOff = (p, th) => [p[0] * Math.cos(th) - p[1] * Math.sin(th), p[0] * Math.sin(th) + p[1] * Math.cos(th)];
const WG_A = 4.02, wgH = (V) => Math.sqrt((2 * WG_A * V * 1e-6) / Math.PI); // verre de montre ≈ paraboloïde y = a r² (fond intérieur)
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 1000003) / 1000003; }; }

/* fragment d'épiderme : contour déchiré (forme commune à la 3D et à la vue au microscope) */
function fragOutline(seed, n = 48) {
  const R = rng(seed * 7 + 3), a = 2500 + R() * 500, b = 1600 + R() * 400, f1 = R() * 6.28, f2 = R() * 6.28, rot = (R() - 0.5) * 0.5, pts = [];
  for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2, k = 1 + 0.09 * Math.sin(3 * t + f1) + 0.05 * Math.sin(7 * t + f2) + (R() - 0.5) * 0.06; const x = Math.cos(t) * a * k, y = Math.sin(t) * b * k; pts.push([x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)]); }
  return pts;
}
function filmGeo(seed, thick) { const o = fragOutline(seed, 40), sc = thick ? 2.2e-6 : 2.1e-6, sh = new THREE.Shape(); o.forEach((p, i) => (i ? sh.lineTo(p[0] * sc, -p[1] * sc) : sh.moveTo(p[0] * sc, -p[1] * sc))); return thick ? new THREE.ExtrudeGeometry(sh, { depth: 0.0022, bevelEnabled: false }) : new THREE.ShapeGeometry(sh); }

/* ------------------------------------------------------------ matériel */
function buildBench(g) {
  Object.assign(M.glass, { opacity: 0.17, roughness: 0.02, color: new THREE.Color(0xe6f4ff), envMapIntensity: 1.4, clearcoat: 1, clearcoatRoughness: 0.02 });
  M.rubber = std(0x15171a, 0.9); M.keyGrey = std(0x4b525b, 0.5); M.hdpe = new THREE.MeshPhysicalMaterial({ color: 0xf6f7f5, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  M.lcdBezel = std(0x111317, 0.35); M.pp = new THREE.MeshPhysicalMaterial({ color: 0x8e98a3, roughness: 0.55, clearcoat: 0.2 });
  M.enamel = new THREE.MeshPhysicalMaterial({ color: 0xf1efe8, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.18 }); M.mDark = std(0x2b2f35, 0.42, 0.35); M.knurl = std(0x1d2024, 0.7);
  M.slide = new THREE.MeshPhysicalMaterial({ color: 0xd8f0ea, roughness: 0.04, transparent: true, opacity: 0.38, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false, side: THREE.DoubleSide });
  const noShadow = (m, ro) => { m.castShadow = false; if (ro) m.renderOrder = ro; return m; };
  const liq = (hex, op) => { const m = new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.25, reflectivity: 0.1, envMapIntensity: 0.3, transparent: true, opacity: op, clearcoat: 0, depthWrite: false }); LIQS.push(m); return m; };
  X.noShadow = noShadow; X.liq = liq;
  X.filmM = new THREE.MeshPhysicalMaterial({ color: 0x8a2560, roughness: 0.45, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false, clearcoat: 0.4 });
  X.thickM = std(0xe8cfd8, 0.6, 0, { side: THREE.DoubleSide });

  // --- planche, demi-oignon violet coupé, écaille détachée
  const bd = new THREE.Group(); bd.position.set(-0.47, 0, 0.03); g.add(bd); X.board = bd;
  rbox(0.24, 0.012, 0.17, 0.004, std(0xf3f1ea, 0.55), bd, 0, 0.006, 0);
  const on = new THREE.Group(); on.position.set(-0.05, 0.012, -0.02); bd.add(on); X.onion = on;
  const OP = [[0.001, 0], [0.018, 0.002], [0.036, 0.011], [0.047, 0.028], [0.047, 0.047], [0.039, 0.064], [0.025, 0.078], [0.011, 0.09], [0.004, 0.102], [0.001, 0.106]];
  const layer = (s, mat, dz) => { const p = OP.map((q) => new THREE.Vector2(q[0] * s, q[1] * (0.55 + 0.45 * s))); const m = mesh(new THREE.LatheGeometry(p, 40, Math.PI / 2, Math.PI), mat, on, 0, 0, dz); m.material.side = THREE.DoubleSide; return m; };
  layer(1.02, std(0x7e2c46, 0.75), 0); // peau sèche
  const face = (s, hex, dz) => { const sh = new THREE.Shape(); OP.forEach((q, i) => (i ? sh.lineTo(q[0] * s, q[1] * (0.55 + 0.45 * s)) : sh.moveTo(q[0] * s, q[1] * (0.55 + 0.45 * s)))); for (let i = OP.length - 1; i >= 0; i--) sh.lineTo(-OP[i][0] * s, OP[i][1] * (0.55 + 0.45 * s)); const m = mesh(new THREE.ShapeGeometry(sh), std(hex, 0.6), on, 0, 0, dz); m.castShadow = false; return m; };
  [1.0, 0.82, 0.64, 0.47, 0.31, 0.16].forEach((s, i) => { face(s, 0x9a2f63, 0.0004 + i * 0.0004); face(s - 0.035, i === 5 ? 0xf1e6ea : 0xf6eef0, 0.0006 + i * 0.0004); });
  const ec = new THREE.Group(); ec.position.set(0.055, 0.012, 0.035); ec.rotation.y = 0.35; bd.add(ec); X.ecaille = ec;
  const r = 0.034, th0 = Math.PI / 2 - 0.62;
  const ecTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = "#7c2150"; x.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const u = Math.random() * w; x.strokeStyle = `rgba(${Math.random() < 0.5 ? "170,70,120" : "95,20,60"},${0.25 + Math.random() * 0.35})`; x.lineWidth = 0.6 + Math.random() * 1.6; x.beginPath(); x.moveTo(u, 0); x.bezierCurveTo(u + (Math.random() - 0.5) * 10, h / 3, u + (Math.random() - 0.5) * 10, (2 * h) / 3, u + (Math.random() - 0.5) * 8, h); x.stroke(); } }); // nervures de l'écaille
  const outS = mesh(new THREE.CylinderGeometry(r, r, 0.07, 24, 1, true, th0, 1.24), std(0xffffff, 0.45, 0, { side: THREE.DoubleSide, map: ecTex }), ec, 0, 0, 0); outS.rotation.z = Math.PI / 2;
  const inS = mesh(new THREE.CylinderGeometry(r - 0.004, r - 0.004, 0.07, 24, 1, true, th0, 1.24), std(0xf4ecef, 0.6, 0, { side: THREE.DoubleSide }), ec, 0, 0, 0); inS.rotation.z = Math.PI / 2;
  [-0.035, 0.035].forEach((x) => { const sh = new THREE.Shape(); for (let i = 0; i <= 12; i++) { const a = th0 + (1.24 * i) / 12; sh[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r); } for (let i = 12; i >= 0; i--) { const a = th0 + (1.24 * i) / 12; sh.lineTo(Math.sin(a) * (r - 0.004), Math.cos(a) * (r - 0.004)); } const m = mesh(new THREE.ShapeGeometry(sh), std(0xf2e4ea, 0.6, 0, { side: THREE.DoubleSide }), ec, x, 0, 0); m.rotation.y = Math.PI / 2; m.rotation.z = Math.PI / 2; m.rotation.x = 0; });
  ec.children.forEach((m) => (m.position.y -= r * Math.cos(0.62) - 0.0005));
  ec.position.y = 0.012 - (r - 0.004) * 0 + 0.0;
  X.ecTop = () => gpos(X.ecaille, [0, r - r * Math.cos(0.62) + 0.0015, 0]);
  X.ecMarks = new THREE.Group(); ec.add(X.ecMarks); X.cutM = std(0x2a0c1c, 0.7); X.peelM = std(0x7c2150, 0.4, 0, { side: THREE.DoubleSide }); X.bareM = std(0xf6ecef, 0.45, 0, { side: THREE.DoubleSide }); // incisions, épiderme qui se décolle, chair mise à nu
  tool("oignon", bd, [-0.0, 0.11, 0]);

  // --- scalpel et pince fine
  const sc = new THREE.Group(); sc.position.set(-0.33, 0.0025, 0.16); g.add(sc); X.scalpel = sc;
  rbox(0.085, 0.004, 0.009, 0.0015, M.steel, sc, -0.0, 0, 0);
  const bsh = new THREE.Shape(); bsh.moveTo(0.04, -0.004); bsh.lineTo(0.067, -0.0005); bsh.lineTo(0.062, 0.0035); bsh.lineTo(0.04, 0.0035); const bl = mesh(new THREE.ShapeGeometry(bsh), std(0xe9edf1, 0.15, 1, { side: THREE.DoubleSide }), sc, 0, 0, 0); bl.rotation.x = -Math.PI / 2;
  tool("scalpel", sc, [0, 0.03, 0]); const scz = box(0.12, 0.02, 0.03, new THREE.MeshBasicMaterial({ visible: false }), sc, 0.01, 0, 0); scz.userData.tool = "scalpel";
  const pi = new THREE.Group(); pi.position.set(-0.32, 0.003, 0.205); g.add(pi); X.pince = pi;
  for (const s of [-1, 1]) { const arm = rbox(0.11, 0.0022, 0.0045, 0.001, M.steel, pi, 0, 0, s * 0.0034); arm.rotation.y = s * 0.045; }
  rbox(0.012, 0.004, 0.012, 0.002, M.steel, pi, -0.054, 0, 0);
  tool("pince", pi, [0, 0.03, 0]); const piz = box(0.12, 0.02, 0.03, new THREE.MeshBasicMaterial({ visible: false }), pi, 0, 0, 0); piz.userData.tool = "pince";

  // --- flacons de NaCl 2 g/L et 50 g/L
  const bottle = (x, z, capHex, tex, name, rr = 0.03) => {
    const b = new THREE.Group(); b.position.set(x, 0, z); g.add(b);
    noShadow(lathe([[0, 0], [rr - 0.003, 0], [rr, 0.004], [rr, 0.1], [rr - 0.004, 0.11], [0.016, 0.122], [0.0155, 0.134], [0, 0.134]], M.glass, b, 0, 0, 0, 48));
    const lm = liq(0xdcecf6, 0.45); b.userData.liq = noShadow(cyl(rr - 0.003, rr - 0.003, 0.085, lm, b, 0, 0.047, 0, 32), 2);
    b.userData.cap = knurlCap(b, 0.0175, 0.018, std(capHex, 0.45), 0, 0.143, 0, 24);
    noShadow(mesh(new THREE.CylinderGeometry(rr + 0.0005, rr + 0.0005, 0.058, 48, 1, true, -1.3, 2.6), std(0xffffff, 0.6, 0, { map: tex }), b, 0, 0.055, 0));
    tool(name, b, [0, 0.16, 0]); return b;
  };
  X.b2 = bottle(-0.235, -0.12, 0x2b6fc0, labelTex("NaCl 2 g/L", ["chlorure de sodium (Na⁺ + Cl⁻)", "C = 2 g/L"], "#2b6fc0"), "nacl2");
  X.b50 = bottle(-0.115, -0.15, 0xb2342a, labelTex("NaCl 50 g/L", ["chlorure de sodium (Na⁺ + Cl⁻)", "C = 50 g/L"], "#b2342a"), "nacl50");
  X.arcPour = noShadow(mesh(new THREE.BufferGeometry(), liq(0xd6e9f7, 0.8), g), 3); X.arcPour.visible = false;

  // --- verres de montre A et B (cartons devant)
  for (const k of ["A", "B"]) {
    const w = new THREE.Group(); w.position.set(...WG[k]); g.add(w); X["wg" + k] = w;
    const out = [[0, 0], [0.015, 0.0006], [0.028, 0.003], [0.037, 0.007], [0.04, 0.0092]], inn = out.map((p) => [p[0], p[1] + 0.0012]).reverse();
    noShadow(lathe([...out, [0.0405, 0.0102], ...inn], M.glass, w, 0, 0, 0, 56), 3);
    const lm = liq(0xd9ebf7, 0.5); X["wgLiq" + k] = noShadow(mesh(new THREE.BufferGeometry(), lm, w), 3.5); X["wgLiq" + k].visible = false;
    const card = print(0.075, 0.03, g, WG[k][0], 0.0008, WG[k][2] + 0.062, [{ t: "Verre " + k, b: true, s: 0.42, y: 0.32 }, { t: k === "A" ? "NaCl 2 g/L" : "NaCl 50 g/L", s: 0.36, y: 0.74, c: k === "A" ? "#1f5fae" : "#a32b22" }], "#fffdf6", "#1b2430"); card.rotation.x = -Math.PI / 2;
    tool("wg" + k, w, [0, 0.03, 0]); const z = cyl(0.042, 0.042, 0.02, new THREE.MeshBasicMaterial({ visible: false }), w, 0, 0.008, 0, 16); z.userData.tool = "wg" + k;
  }

  // --- pipettes compte-gouttes (une par verre) dans leur portoir
  const rk = new THREE.Group(); rk.position.set(0.03, 0, -0.05); g.add(rk);
  rbox(0.06, 0.03, 0.03, 0.004, std(0xdfe3e8, 0.45), rk, 0, 0.015, 0); for (const s of [-1, 1]) cyl(0.0045, 0.0045, 0.002, M.black, rk, s * 0.015, 0.0305, 0, 16);
  print(0.05, 0.012, rk, 0, 0.016, 0.0152, [{ t: "PIPETTES COMPTE-GOUTTES", b: true, s: 0.5, c: "#33404d" }]);
  const pip = (k, x, col) => {
    const p = new THREE.Group(); p.position.set(x, 0.008, -0.05); g.add(p); X["pip" + k] = p;
    noShadow(cyl(0.0013, 0.0028, 0.085, M.plasticW || std(0xf4f6f8, 0.3), p, 0, 0.0425, 0, 14), 3);
    const bulb = sph(1, std(0xf7f8f6, 0.35, 0, { transparent: true, opacity: 0.92 }), p, 0, 0.1, 0); bulb.scale.set(0.0062, 0.013, 0.0062); p.userData.bulb = bulb;
    cyl(0.0031, 0.0031, 0.006, std(col, 0.45), p, 0, 0.083, 0, 16); // bague de couleur
    const ll = noShadow(cyl(0.0011, 0.0011, 1, liq(0xd6e9f7, 0.85), p, 0, 0, 0, 8), 3.5); ll.visible = false; p.userData.liq = ll;
    print(0.012, 0.006, p, 0, 0.083, 0.0034, [{ t: k, b: true, s: 0.9, c: "#ffffff" }]);
    tool("pip" + k, p, [0, 0.12, 0]); const z = cyl(0.008, 0.008, 0.12, new THREE.MeshBasicMaterial({ visible: false }), p, 0, 0.06, 0, 8); z.userData.tool = "pip" + k;
  };
  pip("A", 0.015, 0x2b6fc0); pip("B", 0.045, 0xb2342a);
  X.drop = noShadow(sph(0.0016, liq(0xd6e9f7, 0.85), g, 0, 0, 0), 3.5); X.drop.visible = false;

  // --- lames porte-objet (bord dépoli numéroté) et boîte de lamelles
  for (let i = 0; i < 2; i++) {
    const s = new THREE.Group(); s.position.set(SL[i][0], 0.00055, SL[i][2]); g.add(s); X["lame" + i] = s;
    noShadow(rbox(0.076, 0.0011, 0.026, 0.0004, M.slide, s, 0, 0, 0), 3);
    const fr = print(0.019, 0.024, s, 0.027, 0.0006, 0, [{ t: String(i + 1), b: true, s: 0.5, c: "#33404d" }], "#eef0ee", "#222"); fr.rotation.x = -Math.PI / 2; fr.rotation.z = Math.PI / 2;
    const dr = noShadow(sph(1, liq(0xd6e9f7, 0.6), s, -0.004, 0.0006, 0), 3.5); dr.scale.set(0.0001, 0.0001, 0.0001); dr.visible = false; s.userData.drop = dr;
    const lp = new THREE.Group(); lp.position.set(-0.004 - 0.011, 0.0008, 0); s.add(lp); lp.visible = false; s.userData.lamP = lp; // charnière de la lamelle (côté gauche)
    s.userData.bub = Array.from({ length: 5 }, () => { const b = noShadow(sph(1, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false }), s, 0, 0.0008, 0), 5); b.visible = false; b.noRay = true; return b; }); // bulles d'air chassées par la lamelle
    noShadow(box(0.022, 0.00022, 0.022, M.slide, lp, 0.011, 0, 0), 4);
    tool("lame" + (i + 1), s, [0, 0.02, 0]); const z = box(0.08, 0.012, 0.03, new THREE.MeshBasicMaterial({ visible: false }), s, 0, 0.004, 0); z.userData.tool = "lame" + (i + 1);
  }
  const lb = new THREE.Group(); lb.position.set(0.16, 0, 0.2); g.add(lb);
  rbox(0.034, 0.008, 0.034, 0.002, std(0x3c4a5a, 0.5), lb, 0, 0.004, 0); for (let i = 0; i < 6; i++) noShadow(box(0.022, 0.00025, 0.022, M.slide, lb, 0, 0.0085 + i * 0.0004, 0), 3);
  noShadow(rbox(0.034, 0.006, 0.034, 0.002, std(0xe8eef2, 0.1, 0, { transparent: true, opacity: 0.3, depthWrite: false }), lb, 0, 0.0115, 0), 3);
  const lbl = print(0.03, 0.01, lb, 0, 0.0146, 0.008, [{ t: "Lamelles 22 × 22", b: true, s: 0.55, c: "#1b2430" }], "#ffffff"); lbl.rotation.x = -Math.PI / 2;
  tool("lamelles", lb, [0, 0.03, 0]); X.lamBox = lb;

  // --- microscope optique monoculaire (émail blanc, revolver à 3 objectifs, platine à valets, vis macro/micrométriques)
  const mc = new THREE.Group(); mc.position.set(...MIC); g.add(mc); X.mic = mc;
  rbox(0.15, 0.032, 0.2, 0.012, M.enamel, mc, 0, 0.016, -0.005); feet(mc, 0.12, 0.17);
  rbox(0.11, 0.004, 0.13, 0.003, M.mDark, mc, 0, 0.0335, 0.0);
  cyl(0.02, 0.022, 0.006, M.mDark, mc, 0, 0.035, 0.025, 32); X.lampM = std(0xfff7e0, 0.2, 0, { emissive: 0xfff2c8, emissiveIntensity: 0.02 }); cyl(0.013, 0.013, 0.0025, X.lampM, mc, 0, 0.0385, 0.025, 28); // lampe
  rbox(0.042, 0.2, 0.036, 0.01, M.enamel, mc, 0, 0.13, -0.08); // potence
  { const arm = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.2, -0.085], [0, 0.245, -0.075], [0, 0.262, -0.04], [0, 0.258, -0.01]].map(V3)), 24, 0.017, 16, false), M.enamel, mc); arm.castShadow = true; }
  rbox(0.05, 0.034, 0.075, 0.01, M.enamel, mc, 0, 0.245, -0.02); // tête
  const tube = cyl(0.0105, 0.0105, 0.07, M.mDark, mc, 0, 0.285, 0.008, 24); tube.rotation.x = 0.62;
  const ocG = new THREE.Group(); ocG.position.set(0, 0.315, 0.03); ocG.rotation.x = 0.62; mc.add(ocG); X.ocG = ocG;
  cyl(0.0112, 0.0112, 0.022, M.black, ocG, 0, 0.0, 0, 24); cyl(0.0125, 0.0118, 0.012, M.rubber, ocG, 0, 0.016, 0, 24); X.ocLbl = print(0.018, 0.007, ocG, 0, -0.002, 0.0114, [{ t: "10×", b: true, s: 0.8, c: "#ffffff" }]);
  print(0.06, 0.01, mc, 0, 0.245, 0.0181, [{ t: "BIOSCOPE 40×–600×", b: true, s: 0.62, c: "#2b3440" }]);
  // revolver : l'objectif actif est à l'avant, sur l'axe optique (x = 0, z = 0.025)
  const rv = new THREE.Group(); rv.position.set(0, 0.214, 0.003); mc.add(rv); X.rev = rv;
  cyl(0.03, 0.026, 0.012, M.chrome, rv, 0, 0, 0, 40); cyl(0.024, 0.03, 0.006, M.mDark, rv, 0, 0.008, 0, 40);
  const objCol = { 4: 0xd0302a, 10: 0xe4c022, 40: 0x2b7fd6 }, objLen = { 4: 0.03, 10: 0.036, 40: 0.044 };
  X.objs = {}; OBJS.forEach((o, i) => { const a = (i * 2 * Math.PI) / 3, og = new THREE.Group(); og.position.set(Math.sin(a) * 0.022, -0.006, Math.cos(a) * 0.022); rv.add(og); X.objs[o] = og; og.userData.a = a;
    const Lh = objLen[o]; cyl(0.0085, 0.0095, Lh * 0.7, M.chrome, og, 0, -Lh * 0.35, 0, 24); cyl(0.0096, 0.0096, 0.0035, std(objCol[o], 0.35), og, 0, -Lh * 0.25, 0, 24); cyl(o === 40 ? 0.0045 : 0.0065, 0.0075, Lh * 0.3, M.chrome, og, 0, -Lh * 0.85, 0, 24); cyl(0.0022, 0.0022, 0.0006, std(0x223344, 0.05, 0.5), og, 0, -Lh - 0.0003, 0, 16);
    const lb2 = print(0.012, 0.0045, og, 0, -Lh * 0.48, 0.0089, [{ t: o + "×", b: true, s: 0.9, c: "#222222" }]); lb2.userData.o = o; });
  // platine mobile (monte / descend avec les vis), valets, condenseur et diaphragme
  const stg = new THREE.Group(); stg.position.set(0, STAGE_Y0 - 0.0045, 0.025); mc.add(stg); X.stage = stg;
  rbox(0.12, 0.009, 0.11, 0.004, M.mDark, stg, 0, 0, -0.005); cyl(0.009, 0.009, 0.0092, M.black, stg, 0, 0, 0, 24);
  rbox(0.03, 0.03, 0.03, 0.005, M.mDark, stg, 0, -0.016, -0.075);
  X.clips = []; for (const s of [-1, 1]) { const c = new THREE.Group(); c.position.set(s * 0.03, 0.0052, -0.03); stg.add(c); cyl(0.003, 0.003, 0.004, M.chrome, c, 0, 0.001, 0, 12); const rd = rod([0, 0.0025, 0], [0, 0.0016, 0.034], 0.0011, M.chrome, c); rd.castShadow = false; X.clips.push(c); }
  cyl(0.016, 0.014, 0.022, M.mDark, mc, 0, 0.11, 0.025, 28); cyl(0.012, 0.012, 0.002, std(0xcfe2f2, 0.05, 0.3), mc, 0, 0.1215, 0.025, 24); X.diaphLever = rod([0.016, 0.104, 0.025], [0.03, 0.104, 0.04], 0.0012, M.chrome, mc);
  // vis : macrométrique (grande) et micrométrique (petite), des deux côtés
  X.knobM_macro = std(0x1d2024, 0.7, 0, { emissive: 0x000000 }); X.knobM_micro = std(0x2a2e33, 0.6, 0, { emissive: 0x000000 }); X.knobs = []; for (const s of [-1, 1]) { const k1 = cyl(0.019, 0.019, 0.012, X.knobM_macro, mc, s * 0.028, 0.105, -0.075, 36); k1.rotation.z = Math.PI / 2; const k2 = cyl(0.011, 0.011, 0.012, X.knobM_micro, mc, s * 0.04, 0.105, -0.075, 30); k2.rotation.z = Math.PI / 2; X.knobs.push(k1, k2); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; box(0.012, 0.0016, 0.0016, M.rubber, k1, 0, Math.cos(a) * 0.019, Math.sin(a) * 0.019).rotation.x = a; } }
  rbox(0.004, 0.012, 0.02, 0.0015, M.mDark, mc, 0.0755, 0.017, 0.05); X.dimmer = cyl(0.008, 0.008, 0.006, M.knurl, mc, 0.077, 0.017, 0.02, 24); X.dimmer.rotation.z = Math.PI / 2;
  tool("micro", mc, [0, 0.34, 0.03]);

  // --- minuteur (temps passé par chaque fragment dans son verre)
  const tm = new THREE.Group(); tm.position.set(0.36, 0, 0.17); tm.rotation.y = -0.25; g.add(tm); X.timer = tm;
  rbox(0.07, 0.045, 0.024, 0.006, std(0xf2f2ee, 0.4), tm, 0, 0.0225, 0); rbox(0.06, 0.03, 0.002, 0.002, M.lcdBezel, tm, 0, 0.026, 0.012);
  X.lcdA = lcd(0.052, 0.012, tm, 0, 0.033, 0.0132, "#bfe8ff", "#0a1420"); X.lcdB = lcd(0.052, 0.012, tm, 0, 0.019, 0.0132, "#ffc9c0", "#140a0a"); X.lcdA.set("A --:--"); X.lcdB.set("B --:--");
  print(0.06, 0.006, tm, 0, 0.0055, 0.0122, [{ t: "MINUTEUR · temps dans le verre", b: true, s: 0.75, c: "#33404d" }]);
  tool("minuteur", tm, [0, 0.06, 0]);

  // --- bac à déchets et fiche du TP
  const bin = new THREE.Group(); bin.position.set(-0.62, 0, -0.36); g.add(bin);
  noShadow(lathe([[0, 0], [0.04, 0], [0.042, 0.003], [0.046, 0.088], [0.049, 0.09], [0.049, 0.094], [0.044, 0.094], [0.044, 0.09], [0.04, 0.004], [0, 0.004]], M.pp, bin, 0, 0, 0, 40));
  noShadow(mesh(new THREE.CylinderGeometry(0.0465, 0.044, 0.03, 40, 1, true, -1.2, 2.4), std(0xffffff, 0.6, 0, { map: canvasTex(512, 160, (x, w, h) => { x.fillStyle = "#f2b728"; x.fillRect(0, 0, w, h); x.fillStyle = "#111"; x.font = "bold 44px Arial"; x.textAlign = "center"; x.fillText("DÉCHETS", w / 2, 62); x.font = "bold 30px Arial"; x.fillText("verre, végétaux", w / 2, 108); x.fillRect(0, 140, w, 8); }) }), bin, 0, 0.06, 0));
  tool("bin", bin, [0, 0.105, 0]);
  const cah = rbox(0.17, 0.008, 0.23, 0.002, std(0x2b4f7a, 0.6), g, 0.6, 0.004, 0.1); cah.rotation.y = -0.1;
  print(0.155, 0.215, cah, 0, 0.0045, 0, [{ t: "TP · Échanges d'eau", b: true, s: 0.05, y: 0.08 }, { t: "épiderme d'oignon violet", s: 0.038, y: 0.16 }, { t: "1) un fragment 3 min dans", s: 0.036, y: 0.25 }, { t: "   NaCl 2 g/L, l'autre 50 g/L", s: 0.036, y: 0.31 }, { t: "2) lame + goutte de la même", s: 0.036, y: 0.4 }, { t: "   solution + lamelle", s: 0.036, y: 0.46 }, { t: "3) microscope : ×4 puis ×10", s: 0.036, y: 0.55 }, { t: "   puis ×40 (vis micrométrique)", s: 0.036, y: 0.61 }, { t: "G = objectif × oculaire", b: true, s: 0.038, y: 0.71 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  glassEdges(g);
}

/* ------------------------------------------------------------ état */
const ST = {};
const MV = { open: false, obj: 4, oc: 10, z: 2000, light: 0.75, diaph: 0.7, pan: [0, 0], hold: null, dirty: true, last: 0, drag: null };
function resetState(keepAttempt) { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; }
  const att = keepAttempt ? ST.attempts + 1 : 1;
  if (ST.frags) for (const f of ST.frags) if (f.mesh && f.mesh.parent) f.mesh.parent.remove(f.mesh);
  Object.assign(ST, {
    q: [], busy: false, guide: ST.guide === undefined ? true : ST.guide, attempts: att, ev: keepAttempt ? ST.ev : [], flags: {}, simT: 0, acc: ST.acc || 10,
    gl: { A: { v: 0, c: 0, frag: null, pours: [] }, B: { v: 0, c: 0, frag: null, pours: [] } }, frags: [], seed: 1 + Math.floor(Math.random() * 9e5),
    sl: [0, 1].map((i) => ({ drop: 0, c: 0, srcG: null, frag: null, lam: 0, bubbles: [], on: false, broken: false, wet: false, dz: (Math.random() - 0.5) * 60, seen: {}, cracks: null })),
    lamp: false, obs: [null, null], pourArc: null, fall: null, squeeze: null, ans: {}, ansK: {}, miss: 0, tblShown: false, cur: null, peels: 0,
  });
  Object.assign(MV, { open: false, obj: 4, oc: 10, z: 2000, light: 0.75, diaph: 0.7, pan: [0, 0], hold: null, dirty: true });
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; if (t.obj.parent !== L.g && (k === "lame1" || k === "lame2")) L.g.attach(t.obj); t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); t.obj.scale.set(1, 1, 1); }
  for (const c of [X.b2.userData.cap, X.b50.userData.cap]) { const u = c.userData; if (u.off && u.par) { u.par.attach(c); c.position.copy(u.p); c.rotation.copy(u.r); u.off = false; } }
  for (let i = 0; i < 2; i++) { const s = X["lame" + i]; s.userData.drop.visible = false; s.userData.drop.userData.tgt = null; (s.userData.bub || []).forEach((b) => (b.visible = false)); s.userData.lamP.visible = false; s.userData.lamP.rotation.set(0, 0, 0); }
  X.wgLiqA.visible = X.wgLiqB.visible = false; X.arcPour.visible = false; X.drop.visible = false; X.ecMarks.clear(); X.pipA.userData.liq.visible = X.pipB.userData.liq.visible = false;
  X.lampM.emissiveIntensity = 0.02; X.lcdA.set("A --:--"); X.lcdB.set("B --:--"); setObj3d(4); stage3d(); ocular3d();
  if (!keepAttempt) $("#events").innerHTML = ""; $("#btnEval").hidden = true; const sp = $("#btnSpeed"); if (sp) sp.textContent = "⏩ ×" + ST.acc;
  closeView(true); if (typeof renderTable === "function") renderTable();
}
const fragOn = (si) => (ST.sl[si].frag != null ? ST.frags[ST.sl[si].frag] : null);
const onStage = () => ST.sl.findIndex((s) => s.on);
/* concentration qui baigne un fragment ; null = à l'air (pas de goutte) */
function bathOf(f) { if (f.at === "A" || f.at === "B") { const G = ST.gl[f.at]; return G.v > 0.2 ? G.c : null; } if (f.at === 0 || f.at === 1) { const s = ST.sl[f.at]; return s.drop > 0 ? s.c : null; } return f.lastC; }
const pTarget = (c) => (c == null ? 0.75 : clamp(Math.pow(Math.max(0, c - CC_ISO) / 18, 0.8), 0, 1));
const stateWord = (p) => (p < 0.3 ? "turg" : p > 0.6 ? "plasm" : "mid");

const WHY = {
  oignon: `<p>Les cellules de l'<b>épiderme de l'écaille d'oignon violet</b> ont une <b>vacuole colorée</b> (pigments violets, les anthocyanes) : on voit sa taille sans colorant. L'épiderme est une seule couche de cellules : on le <b>pèle</b> avec la pince après une petite incision au scalpel.</p>`,
  thick: `<p>Un morceau d'écaille entier est <b>trop épais</b> : plusieurs couches de cellules se superposent, la lumière passe mal et l'image est sombre et floue. On ne prélève que l'<b>épiderme</b>, une pellicule fine et transparente.</p>`,
  verre: `<p>Chaque fragment baigne <b>3 min</b> dans un <b>verre de montre</b> : le verre A contient NaCl à 2 g/L, le verre B NaCl à 50 g/L. Les échanges d'eau entre les cellules et la solution ont le temps de se faire. Ici le temps est <b>accéléré</b> (⏩ en haut).</p>`,
  mixup: `<p>Le verre ne contient pas la solution prévue sur son carton : le fragment baigne dans une autre concentration, l'observation ne correspond plus au protocole.</p>`,
  wait: `<p>Il faut laisser le temps à l'eau de traverser les membranes : <b>3 min</b> dans la solution. Observé trop tôt, le fragment de 50 g/L n'est que partiellement plasmolysé.</p>`,
  drop: `<p>Le fragment est monté dans une <b>goutte de la même solution</b> que celle du verre : il continue à baigner dans le même milieu. Une goutte de l'autre solution changerait le milieu, et l'état des cellules changerait sous le microscope.</p>`,
  noDrop: `<p>Sans goutte, le fragment est à l'air : il se dessèche, de grosses <b>bulles d'air</b> se forment sous la lamelle et gênent l'observation.</p>`,
  wrongDrop: `<p>Goutte d'une autre solution que celle du verre : le milieu change. Un fragment plasmolysé (50 g/L) monté dans 2 g/L reprend de l'eau : c'est la <b>déplasmolyse</b>.</p>`,
  lamelle: `<p>On pose la <b>lamelle</b> inclinée à 45° : un bord touche la goutte, puis on la laisse descendre doucement. Le liquide chasse l'air : <b>pas de bulles</b>. La lamelle aplatit le fragment et protège l'objectif.</p>`,
  lamFlat: `<p>Lamelle lâchée à plat : de l'air reste piégé, des <b>bulles d'air</b> (cercles à bord noir épais) apparaissent dans le champ du microscope.</p>`,
  stage: `<p>La lame se place sur la <b>platine</b>, la préparation au-dessus du trou, tenue par les <b>valets</b>.</p>`,
  lamp: `<p>La lampe éclaire la préparation par-dessous ; le <b>diaphragme</b> règle le contraste (plus fermé : image plus contrastée mais plus sombre).</p>`,
  low: `<p>On commence toujours par le <b>plus faible grossissement</b> (objectif ×4) : le champ est large, on trouve facilement la préparation et on fait la mise au point avec la <b>vis macrométrique</b>.</p>`,
  micro: `<p>Aux grossissements plus forts, on règle la netteté avec la <b>vis micrométrique</b> seulement. Les objectifs sont <b>parfocaux</b> : en passant de ×10 à ×40, l'image reste presque nette.</p>`,
  crash: `<p>Avec l'objectif ×40, la distance entre l'objectif et la lamelle n'est que de 0,4 mm : la <b>vis macrométrique</b> fait monter la platine trop vite et l'objectif <b>écrase la lamelle</b>. Avec le ×40, on ne touche qu'à la vis micrométrique.</p>`,
  wet: `<p>Sans lamelle, l'objectif ×40 plonge dans la goutte : la lentille est mouillée, l'image devient laiteuse. Il faut une lamelle, et nettoyer l'objectif avec du papier optique.</p>`,
  G: `<p>Le <b>grossissement</b> du microscope est le produit des grossissements de l'objectif et de l'oculaire.</p><p class="eq">G = G(objectif) × G(oculaire)</p><p>Exemple : objectif ×40 et oculaire ×15 → G = ×600.</p>`,
  turg: `<p>Dans NaCl à 2 g/L, le milieu extérieur est <b>hypotonique</b> (moins concentré) par rapport au suc vacuolaire : l'eau <b>entre</b> dans la vacuole, qui occupe toute la cellule et presse la membrane squelettique. La cellule est <b>turgescente</b>.</p>`,
  plasm: `<p>Dans NaCl à 50 g/L, le milieu est <b>hypertonique</b> (plus concentré) : l'eau <b>sort</b> de la vacuole, qui rétrécit ; la membrane cytoplasmique se <b>décolle</b> de la paroi. La cellule est <b>plasmolysée</b>.</p>`,
  osmose: `<p>L'eau traverse la membrane du milieu <b>hypotonique</b> vers le milieu <b>hypertonique</b> : c'est l'<b>osmose</b>. La paroi (membrane squelettique) laisse passer l'eau et la solution ; la membrane cytoplasmique est semi-perméable.</p>`,
  qs: `<p>Réponds d'après ce que tu as vraiment observé au microscope.</p>`,
  bilan: `<p>Le bilan compare ce que tu as fait au protocole et ce que montrent tes préparations.</p>`,
  dust: `<p>Des taches qui restent immobiles quand on déplace la lame sont des poussières sur l'<b>oculaire</b>, pas dans la préparation.</p>`,
};
const TOOL_HELP = [
  ["Oignon violet", "Clique pour prélever un fragment d'épiderme (incision au scalpel, la pince pèle une pellicule violette)."],
  ["Flacons NaCl 2 g/L et 50 g/L", "Versent ≈ 4 mL de solution dans un verre de montre."],
  ["Verres de montre A et B", "A : NaCl 2 g/L · B : NaCl 50 g/L. Chaque fragment y reste 3 min (minuteur)."],
  ["Pipettes compte-gouttes A et B", "Prennent une goutte dans leur verre et la déposent au centre d'une lame."],
  ["Pince fine", "Pèle l'épiderme et transporte le fragment du verre à la lame."],
  ["Lames et lamelles", "Goutte, fragment bien étalé, lamelle posée inclinée à 45° pour chasser l'air."],
  ["Microscope", "Lame sur la platine sous les valets, lampe, objectif ×4 et vis macrométrique ; puis ×10 et ×40 avec la vis micrométrique. G = objectif × oculaire."],
  ["Minuteur", "Affiche le temps passé par chaque fragment dans son verre (3 min conseillées)."],
  ["Bac à déchets", "Tout vider pour recommencer un essai."],
];
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${clk(ST.simT)}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3200); }

const CAMS = {
  wide: { p: [0.0, 0.66, 0.92], t: [-0.02, 0.1, -0.04] }, oignon: { p: [-0.36, 0.3, 0.38], t: [-0.47, 0.03, 0.04] },
  verres: { p: [-0.12, 0.27, 0.36], t: [-0.14, 0.01, 0.05] }, flac: { p: [-0.08, 0.3, 0.32], t: [-0.17, 0.07, -0.08] },
  lames: { p: [0.05, 0.22, 0.38], t: [0.04, 0.0, 0.17] }, lame0: { p: [-0.005, 0.1, 0.27], t: [-0.005, 0.0, 0.175] }, lame1: { p: [0.085, 0.1, 0.27], t: [0.085, 0.0, 0.175] },
  micro: { p: [0.5, 0.45, 0.32], t: [0.22, 0.17, -0.15] }, mview: { p: [0.5, 0.38, 0.38], t: [0.235, 0.165, -0.17] }, stage: { p: [0.33, 0.25, 0.04], t: [0.24, 0.14, -0.145] },
  timer: { p: [0.38, 0.19, 0.38], t: [0.35, 0.03, 0.17] }, ecaille: () => { const c = gpos(X.ecaille, [ST.ecX || 0, 0.006, 0]); return { p: [c.x + 0.05, c.y + 0.1, c.z + 0.13], t: [c.x, c.y, c.z] }; }, bin: { p: [-0.42, 0.4, 0.2], t: [-0.6, 0.06, -0.34] },
};
let camFocus = null, camBusy = false;
const look = (k) => { camFocus = k; const c = CAMS[k]; focusCam(typeof c === "function" ? c() : c); };
/*legende*/ /* légende d'une vue d'observation : chaque objet ou résultat est nommé (étiquette + trait de rappel), sans donner la réponse attendue dans le tableau */
const RESVIEW = {};
const LEGS = {};
/*leg-btn*/ /* bouton « Masquer / Afficher la légende » : visible dès qu'une légende existe pour la vue (ici aussi dans l'oculaire) ; le choix est gardé d'une manip à l'autre */
function legBtn(avail) {
  let b = document.getElementById("legBtn");
  if (!b) {
    window.__legOff = true; try { window.__legOff = localStorage.getItem("labLegOn") !== "1"; } catch (e) {} // légende masquée jusqu'à ce que l'élève la demande (demande de l'enseignant)
    const st = document.createElement("style"); st.textContent = '#legBtn{position:fixed;left:50%;top:100px;transform:translateX(-50%);z-index:9;font:700 13px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;border:1px solid #c9d2dc;background:#fff;color:#1d2836;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}#legBtn:hover{background:#eef3f8}#legBtn.off{top:62px}#legBtn[hidden]{display:none}body.mvon #legBtn{left:auto;right:24px;top:70px;transform:none}@media (max-width:640px){#legBtn,#legBtn.off{top:auto;bottom:86px}}'; document.head.appendChild(st);
    b = document.createElement("button"); b.id = "legBtn"; b.type = "button"; document.body.appendChild(b);
    b.onclick = (e) => { e.stopPropagation(); window.__legOff = !window.__legOff; try { localStorage.setItem("labLegOn", window.__legOff ? "0" : "1"); } catch (er) {} legBtn(true); MV.dirty = true; };
  }
  if (b.hidden !== !avail) b.hidden = !avail;
  const t = window.__legOff ? "🏷 Afficher la légende" : "🏷 Masquer la légende"; if (b.textContent !== t) { b.textContent = t; b.classList.toggle("off", !!window.__legOff); }
}
function legendTick() {
  let el = document.getElementById("labLeg");
  if (!el) {
    el = document.createElement("div"); el.id = "labLeg"; el.innerHTML = '<svg></svg><div class="ttl">Légende</div><div class="tags"></div>'; document.body.appendChild(el);
    const st = document.createElement("style"); st.textContent = '#labLeg{position:fixed;inset:0;pointer-events:none;z-index:4}#labLeg[hidden]{display:none}#labLeg svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#labLeg .tag,#mvLeg .tag{position:absolute;transform:translateY(-50%);background:rgba(255,255,255,.96);color:#18202b;font:700 13px/1.25 "Atkinson Hyperlegible",Arial,sans-serif;padding:5px 9px;border-radius:7px;border-left:5px solid var(--c);box-shadow:0 2px 10px rgba(0,0,0,.28);max-width:min(280px,38vw)}#labLeg .tag small,#mvLeg .tag small{display:block;font-weight:400;font-size:12px;color:#3c4652}#labLeg .tag.L,#mvLeg .tag.L{transform:translate(-100%,-50%);border-left:0;border-right:5px solid var(--c);text-align:right}#labLeg .ttl{position:absolute;left:50%;top:62px;transform:translateX(-50%);background:#1d2836;color:#fff;font:700 14px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;box-shadow:0 2px 10px rgba(0,0,0,.3)}@media (max-width:640px){#labLeg .tag,#mvLeg .tag{font-size:11px;padding:3px 6px}#labLeg .tag small,#mvLeg .tag small{font-size:10px}}';
    document.head.appendChild(st);
  }
  const Wv = MV.open && window.innerWidth >= 760 ? $("#mv").getBoundingClientRect().left : window.innerWidth, X0 = MV.open && window.innerWidth >= 1100 ? 290 : 0; // dans l'oculaire : seules les pièces de la mise au point sont nommées sur le microscope, à gauche du panneau
  if (MV.open && window.innerWidth < 760) { el.hidden = true; legBtn(mvLegAvail()); return; }
  const list = ((MV.open ? LEGS.mview : LEGS[camFocus]) || []).filter((i) => (!i.on || i.on()) && (!i.fin || ST.fini)), ov = document.getElementById("overlay");
  const can = list.length > 0 && !L.tw && !ST.q.length && !(ov && ov.hidden === false); legBtn(can || mvLegAvail()); const show = can && !window.__legOff;
  el.hidden = !show; if (!show) return; el.querySelector(".ttl").textContent = list.some((i) => i.fin) ? "Résultat de l'expérience" : "Légende"; el.querySelector(".ttl").hidden = MV.open;
  const W = window.innerWidth, H = window.innerHeight, P = (a) => { const v = L.g.localToWorld(new THREE.Vector3(a[0], a[1], a[2])).project(L.cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H, v.z]; };
  const val = (v) => (typeof v === "function" ? v() : v), it = list.map((i) => { const a = P(i.at()); return { ...i, t: val(i.t), m: val(i.m), a, s: a[0] < (X0 + Wv) / 2 ? "L" : "R" }; }).filter((i) => i.a[2] < 1 && i.a[0] < Wv);
  for (const side of ["L", "R"]) { const g = it.filter((i) => i.s === side).sort((a, b) => a.a[1] - b.a[1]); g.forEach((i, k) => { i.x = side === "L" ? Math.min(...g.map((j) => j.a[0])) - 60 : Math.max(...g.map((j) => j.a[0])) + 60; i.y = i.a[1]; if (k && i.y - g[k - 1].y < 46) i.y = g[k - 1].y + 46; }); }
  const tags = el.querySelector(".tags"); tags.innerHTML = it.map((i) => `<div class="tag ${i.s}" style="--c:${i.c || "#5d6670"};left:${i.x}px;top:${i.y}px">${i.t}${i.m ? "<small>" + i.m + "</small>" : ""}</div>`).join("");
  [...tags.children].forEach((t, k) => { const i = it[k], w = t.offsetWidth; if (i.s === "L" && i.x - w < 8) i.x = w + 8; if (i.s === "R" && i.x + w > Wv - 8) i.x = Wv - 8 - w; if (i.s === "L" && i.x - w < X0 + 8) i.x = X0 + 8 + w; t.style.left = i.x + "px"; });
  el.querySelector("svg").innerHTML = it.map((i) => `<line x1="${i.a[0]}" y1="${i.a[1]}" x2="${i.x}" y2="${i.y}" stroke="${i.c || "#5d6670"}" stroke-width="2"/><circle cx="${i.a[0]}" cy="${i.a[1]}" r="4" fill="none" stroke="${i.c || "#5d6670"}" stroke-width="2"/>`).join("");
}
/*camera-produit*/ /* produit utilisé : la caméra montre d'abord son étiquette (nom lisible), puis le geste en entier */
const CAM_FIX = new Set(["@lbl", "@pour", "@obs", "ecaille"]);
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
function lookAt(key, cam) { CAMS[key] = cam; look(key); }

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
function cadrages() {}
function focusTool(name) {
  /*resultat*/ if (ST.fini && RESVIEW[name] && !ST.demo) { STEP.quiet = performance.now() + 4000; look(RESVIEW[name]); return; }
  if (!name || ST.demo || !TOOLS[name]) return;
  STEP.quiet = performance.now() + 1500; const s = allSteps().slice(0, -1).find((g) => g.on === name && g.cam && CAMS[g.cam]); if (s) { look(s.cam); return; }
  CAMS.__obj = frameOf(TOOLS[name].obj); look("__obj");
}

/* ------------------------------------------------------------ guide : prochaine étape conseillée, calculée depuis l'état */
const fragIn = (k) => (ST.gl[k].frag != null ? ST.frags[ST.gl[k].frag] : null);
const slideReady = (i) => { const s = ST.sl[i]; return s.frag != null && s.lam > 0; };
function suggestAll() {
  const G = ST.gl, S = ST.sl, gS = { A: 0, B: 1 }, n = { A: "2 g/L", B: "50 g/L" };
  for (const k of ["A", "B"]) {
    const used = ST.frags.some((f) => f.from === k && f.at !== k);
    if (G[k].v < 1 && !used) __step({ on: k === "A" ? "nacl2" : "nacl50", k: "Verre " + k, t: "Verse la solution de NaCl à " + n[k] + " dans le verre de montre " + k + ".", why: "verre", cam: "verres" });
    if (G[k].frag == null && !used) __step({ on: "oignon", k: "Fragment " + k, t: "Prélève un fragment de l'épiderme de l'écaille violette et place-le dans le verre " + k + ".", why: "oignon", cam: "oignon" });
  }
  const fa = fragIn("A"), fb = fragIn("B"), wt = [fa, fb].filter((f) => f && f.tG < 3);
  if (wt.length) __step({ on: "minuteur", k: "3 minutes", t: "Laisse les fragments 3 min dans leur solution (temps accéléré, ⏩ en haut).", why: "wait", cam: "timer", v: (fa ? "A " + clk(fa.tG) : "") + (fa && fb ? " · " : "") + (fb ? "B " + clk(fb.tG) : "") });
  for (const k of ["A", "B"]) {
    const i = gS[k], s = S[i], f = fragIn(k);
    if (s.frag != null) continue; if (!f && !ST.frags.some((x) => x.from === k)) continue;
    if (!s.drop) __step({ on: "lame" + (i + 1), k: "Lame " + (i + 1), t: "Dépose une goutte de la solution du verre " + k + " au centre de la lame " + (i + 1) + " (pipette " + k + ").", why: "drop", cam: "lames" });
    if (f) __step({ on: "lame" + (i + 1), k: "Lame " + (i + 1), t: "Place le fragment du verre " + k + " sur la goutte, bien étalé (pince fine).", why: "drop", cam: "lames" });
  }
  for (let i = 0; i < 2; i++) { const s = S[i]; if (s.frag != null && !s.lam) __step({ on: "lame" + (i + 1), k: "Lamelle", t: "Pose la lamelle sur la lame " + (i + 1) + " : inclinée à 45°, on la laisse descendre doucement.", why: "lamelle", cam: "lame" + i }); }
  const st = onStage();
  for (const i of st === 1 ? [1, 0] : [0, 1]) {
    const s = S[i]; if (!slideReady(i)) continue; const o = ST.obs[i];
    if (o && o.G >= 400) continue;
    if (st !== i) { __step({ on: st >= 0 ? "lame" + (st + 1) : "lame" + (i + 1), k: st >= 0 ? "Changer de lame" : "Platine", t: st >= 0 ? "Retire la lame " + (st + 1) + " de la platine, puis place la lame " + (i + 1) + "." : "Place la lame " + (i + 1) + " sur la platine du microscope, sous les valets.", why: "stage", cam: "stage" }); break; }
    if (!ST.lamp) __step({ on: "micro", k: "Lampe", t: "Allume la lampe du microscope.", why: "lamp", cam: "micro" });
    if (!MV.open) __step({ on: "micro", k: "Oculaire", t: "Regarde dans l'oculaire du microscope.", why: "low", cam: "micro" });
    const sharp = focusQ() < 1.6;
    if (!s.seen[4] && !s.seen[10]) __step({ on: "micro", k: "Objectif ×4", t: MV.obj !== 4 ? "Mets l'objectif ×4 (faible grossissement) en tournant le revolver." : "Fais la mise au point avec la vis macrométrique : monte la platine jusqu'à voir les cellules nettes.", why: "low", cam: "micro" });
    else if (!s.seen[10] && !s.seen[40]) __step({ on: "micro", k: "Objectif ×10", t: MV.obj !== 10 ? "Passe à l'objectif ×10 (moyen grossissement)." : "Affine la netteté avec la vis micrométrique.", why: "micro", cam: "micro" });
    else __step({ on: "micro", k: "Objectif ×40", t: MV.obj !== 40 ? "Passe à l'objectif ×40 (fort grossissement) ; l'oculaire ×15 donne G = ×600." : sharp ? "Observe une cellule : vacuole, membranes, noyau. Note ce que tu vois dans « Mesures »." : "Avec le ×40, uniquement la vis micrométrique (ou la molette de la souris sur l'image).", why: MV.obj === 40 && !sharp ? "crash" : "micro", cam: "micro" });
    break;
  }
  const rows = [0, 1].filter((i) => ST.obs[i]);
  if (rows.some((i) => ST.ans["g" + i] == null || ST.ans["e" + i] == null || ST.ans["m" + i] == null)) __step({ on: "micro", k: "Mesures", t: "Ouvre « Mesures » : calcule G, puis note l'état des cellules de chaque préparation.", why: "G", cam: null });
  if (Object.keys(QS).some((k) => ST.ans[k] == null)) __step({ on: "micro", k: "Questions", t: "Dans « Mesures », réponds aux questions sur les échanges d'eau.", why: "osmose", cam: null });
  __step({ on: "micro", k: "Bilan", t: "Clique sur Évaluer pour voir le bilan de tes deux préparations.", why: "bilan", cam: "wide" });
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !ST.obs.some(Boolean);
  const key = g.on + g.t.slice(0, 24); if (key === lastKey) return; lastKey = key;
  el.querySelector(".n").textContent = "Guide"; el.querySelector(".k").textContent = g.k; el.querySelector(".t").textContent = g.t; el.querySelector(".h").textContent = g.h || "";
  const camHeld = CAM_FIX.has(camFocus) && (isBusy() || ST.camNext);
  if (g.cam && ST.guide && !ST.demo && !camHeld && !MV.open) look(g.cam);
}

/* ------------------------------------------------------------ file de gestes */
function go(obj, steps) { for (const s of steps) ST.q.push(Object.assign({ obj, dur: 0.5, up: 0.05 }, s)); }
function runQueue(dt) {
  const a = ST.q[0]; if (!a) { ST.busy = false; return; } ST.busy = true;
  if (a.t === undefined) { if (a.pre) a.pre(); a.t = 0; a.p0 = a.obj.position.clone(); a.r0 = a.obj.rotation.clone(); const to = typeof a.to === "function" ? a.to() : a.to, rot = typeof a.rot === "function" ? a.rot() : a.rot; a.p1 = to ? V3(to) : a.p0.clone(); a.r1 = rot ? new THREE.Euler(rot[0], rot[1], rot[2]) : a.r0.clone(); }
  a.t += window.__fast ? 9 : dt; const k = Math.min(1, a.t / a.dur), e = k * k * (3 - 2 * k);
  a.obj.position.lerpVectors(a.p0, a.p1, e); a.obj.position.y += a.up * Math.sin(Math.PI * e); a.obj.rotation.set(lerp(a.r0.x, a.r1.x, e), lerp(a.r0.y, a.r1.y, e), lerp(a.r0.z, a.r1.z, e));
  if (a.tick) a.tick(k);
  if (k >= 1) { ST.q.shift(); if (a.at) a.at(); }
}
const homeOf = (n) => { const t = TOOLS[n]; return { to: [t.home.x, t.home.y, t.home.z], rot: [t.homeRot.x, t.homeRot.y, t.homeRot.z] }; };
const isBusy = () => ST.busy || ST.q.length > 0;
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
function arcPour(m, a, b, r = 0.0016, k = 0.3) {
  const c = new THREE.Vector3(a.x + (b.x - a.x) * k, a.y, a.z + (b.z - a.z) * k);
  if (m.geometry) m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, c, b), 20, r, 8, false); m.visible = true;
}
const pose = (tx, ty, th, len) => [tx + len * Math.sin(th), ty - len * Math.cos(th)];
/* outil tenu incliné de th (rotation z) : origine pour que son point local p arrive en T */
const toolAt = (T, p, th) => { const o = tiltOff(p, th); return [T.x - o[0], T.y - o[1], T.z]; };

/* ------------------------------------------------------------ actions : solutions et verres de montre */
const wgSurf = (k) => { const G = ST.gl[k]; return gpos(X["wg" + k], [0, 0.0012 + (G.v > 0.05 ? wgH(G.v) : 0) + 0.0003, 0]); };
function pourGlass(k, sol) {
  if (isBusy()) return busyToast(); const G = ST.gl[k]; if (G.v >= 7) return toast("Le verre de montre " + k + " est assez rempli.");
  const j = sol === 2 ? X.b2 : X.b50, t = wgSurf(k); showProduct(j, camPour(t, 0.8));
  capOff(j.userData.cap, [j.position.x + 0.05, 0.009, j.position.z + 0.045]);
  const th = -1.72, o = pose(t.x - 0.016, t.y + 0.045, th, 0.136);
  go(j, [{ to: [o[0] - 0.02, o[1] + 0.06, t.z], dur: 0.8, up: 0.06 }, { to: [o[0], o[1], t.z], rot: [0, 0, th], dur: 0.6, up: 0, at: () => { ST.pourArc = { sol, k, t: 1.2 }; } },
    { to: [o[0], o[1], t.z], dur: 1.3, up: 0, at: () => { const dv = 4; G.c = (G.c * G.v + sol * dv) / (G.v + dv); G.v += dv; G.pours.push(sol); log("good", "≈ 4 mL de NaCl à " + sol + " g/L versés dans le verre de montre " + k + ".", "verre"); if ((k === "A") !== (sol === 2)) once("mix" + k, "warn", "Le carton du verre " + k + " indique NaCl " + (k === "A" ? "2" : "50") + " g/L, mais tu y as versé NaCl " + sol + " g/L.", "mixup"); } },
    Object.assign(homeOf(sol === 2 ? "nacl2" : "nacl50"), { dur: 0.9, up: 0.06 })]);
  capOn(j.userData.cap);
}
function emptyGlass(k) {
  if (isBusy()) return busyToast(); const G = ST.gl[k]; if (G.v < 0.1 && G.frag == null) return toast("Le verre " + k + " est vide.");
  const w = X["wg" + k], h = homeOf("wg" + k);
  go(w, [{ to: [-0.56, 0.13, -0.34], dur: 1.0, up: 0.08 }, { to: [-0.58, 0.12, -0.34], rot: [0, 0, 1.4], dur: 0.6, up: 0, at: () => { if (G.frag != null) { const f = ST.frags[G.frag]; f.at = "bin"; if (f.mesh.parent) f.mesh.parent.remove(f.mesh); G.frag = null; } G.v = 0; G.c = 0; G.pours = []; log("info", "Verre " + k + " vidé dans les déchets.", null); } }, Object.assign(h, { dur: 1.0, up: 0.08 })]);
}

/* ------------------------------------------------------------ actions : prélèvement de l'épiderme */
function newFilm(f) { const m = new THREE.Mesh(filmGeo(f.seed, f.thick), f.thick ? X.thickM : X.filmM); m.castShadow = false; m.renderOrder = 4; f.mesh = m; return m; }
const toolAtR = (T, p, rot) => { const o = new THREE.Vector3(p[0], p[1], 0).applyEuler(new THREE.Euler(rot[0], rot[1], rot[2])); return [T.x - o.x, T.y - o.y, T.z - o.z]; }; // outil tourné (rotation complète) : origine pour que son point local p arrive en T
/* prélèvement réaliste de l'épiderme : le scalpel trace un petit carré (incisions visibles) sur la face violette de l'écaille,
   la pince saisit un bord, et l'épiderme se décolle progressivement (front de décollement qui avance), en laissant apparaître
   la chair blanche de l'écaille ; la pellicule violette, fine et transparente, pend ensuite au bout de la pince */
const EC_R = 0.034, EC_SH = 0.034 * Math.cos(0.62) - 0.0005, EC_H = 0.006, EC_L = 2 * EC_H;
const ecY = (z) => Math.sqrt(EC_R * EC_R - z * z) - EC_SH; // hauteur de la face violette (repère de l'écaille)
const ecPt = (x, z, lift = 0.0003) => [x, ecY(z) + lift, z];
function gridMesh(mat, nu = 14, nv = 6) { // nappe (nu × nv sommets) dont on recalcule les sommets : pellicule qui se décolle, chair mise à nu
  const g = new THREE.BufferGeometry(), pos = new Float32Array(nu * nv * 3), idx = [];
  for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv - 1; j++) { const a = i * nv + j, b = a + nv; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, mat); m.castShadow = false; m.frustumCulled = false;
  m.set = (fn) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const p = fn(i / (nu - 1), j / (nv - 1)); pos.set(p, (i * nv + j) * 3); } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); };
  return m;
}
function cutLine(a, b) { // incision du scalpel : trait sombre qui s'allonge sur la surface courbe
  const m = new THREE.Mesh(new THREE.BufferGeometry(), X.cutM); m.castShadow = false; X.ecMarks.add(m);
  m.set = (k) => { if (k <= 0.01) { m.visible = false; return; } m.visible = true; const n = Math.max(2, Math.ceil(k * 12)), P = []; for (let i = 0; i <= n; i++) { const t = (k * i) / n; P.push(V3(ecPt(lerp(a[0], b[0], t), lerp(a[1], b[1], t), 0.00012))); } if (m.geometry) m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), n * 2, 0.00042, 5, false); };
  m.set(0); return m;
}
function prelever(k, thick = false) {
  if (isBusy()) return busyToast(); const G = ST.gl[k];
  if (G.frag != null) return toast("Le verre " + k + " contient déjà un fragment.");
  const sc = X.scalpel, pi = X.pince, x0 = 0.024 - (ST.peels % 4) * 0.016, xa = x0 + EC_H, xb = x0 - EC_H; ST.ecX = x0;
  const f = { id: ST.frags.length, seed: ST.seed + ST.frags.length * 101, thick, at: "pince", from: k, p: 0, tG: 0, lastC: null, ox: (Math.random() - 0.5) * 900, oy: (Math.random() - 0.5) * 700 }; ST.frags.push(f); newFilm(f); ST.peels++;
  look("ecaille");
  // 1) quatre incisions au scalpel : le carré d'épiderme à prélever (1,2 cm de côté)
  const thS = -0.9, tipS = [0.066, -0.0005], W = (p) => { const v = gpos(X.ecaille, p); return v; };
  const corners = [[xa, -EC_H], [xa, EC_H], [xb, EC_H], [xb, -EC_H]], lines = corners.map((c, i) => cutLine(c, corners[(i + 1) % 4]));
  const rS = [0, 0.35, thS], scAt = (x, z, up = 0) => toolAtR(W(ecPt(x, z, 0.0004 + up)), tipS, rS);
  const steps = [{ to: () => scAt(xa, -EC_H, 0.03), rot: rS, dur: 0.8, up: 0.05 }, { to: () => scAt(xa, -EC_H), dur: 0.35, up: 0 }];
  corners.forEach((c, i) => { const d = corners[(i + 1) % 4]; steps.push({ to: null, dur: 0.55, up: 0, tick: (kk) => { lines[i].set(kk); const p = scAt(lerp(c[0], d[0], kk), lerp(c[1], d[1], kk)); sc.position.set(p[0], p[1], p[2]); } }); });
  steps.push({ to: () => scAt(xb, -EC_H, 0.02), dur: 0.3, up: 0, at: () => log("info", "Quatre incisions au scalpel délimitent un carré d'épiderme sur la face violette de l'écaille.", "oignon") }, Object.assign(homeOf("scalpel"), { dur: 0.8, up: 0.05 }));
  go(sc, steps);
  // 2) la pince saisit le bord et pèle l'épiderme
  const film = f.mesh, peel = gridMesh(thick ? X.thickM : X.peelM), bare = gridMesh(X.bareM, 10, 6); X.ecMarks.add(bare); X.ecMarks.add(peel);
  const TH = thick ? 0.0022 : 0.00035, ang = 2.25; // épaisseur (morceau épais : plusieurs couches de cellules) ; angle du pelage
  const R = rng(f.seed + 3), wob = Array.from({ length: 14 }, () => (R() - 0.5) * 0.0006);
  let front = 0; const endPt = () => { const a = ang - 0.25; return [xa - front - front * Math.cos(a), ecY(0) + 0.0003 + front * Math.sin(a), 0]; };
  const setPeel = () => {
    peel.set((u, v) => { const x = xa - u * EC_L, z = (v - 0.5) * 2 * EC_H * (1 - 0.06 * Math.sin(u * 9)), du = u * EC_L; if (du >= front) { const p = ecPt(x, z, 0.0003 + (thick ? TH * 0.5 : 0)); return p; } const d = front - du, xf = xa - front, a = ang - 0.25 * (d / Math.max(front, 1e-4)); return [xf - d * Math.cos(a), ecY(z) + 0.0003 + d * Math.sin(a) + wob[Math.round(u * 13)], z * (1 - 0.15 * (d / EC_L))]; });
    bare.visible = front > 0.0004; if (bare.visible) bare.set((u, v) => ecPt(xa - u * front, (v - 0.5) * 2 * EC_H, 0.00012));
  };
  setPeel();
  const thP = -0.6, tipP = [0.055, 0], rP = [0, 0.35, thP], piAt = (p, up = 0) => toolAtR(W([p[0], p[1] + up, p[2]]), tipP, rP);
  go(pi, [
    { to: () => piAt(ecPt(xa + 0.001, 0), 0.03), rot: rP, dur: 0.8, up: 0.05 },
    { to: () => piAt(ecPt(xa, 0), 0.0006), dur: 0.45, up: 0 },
    { to: null, dur: thick ? 1.6 : 2.4, up: 0, tick: (kk) => { front = EC_L * (kk * kk * (3 - 2 * kk)); setPeel(); const e = endPt(); const p = piAt(e, 0.0004); pi.position.set(p[0], p[1], p[2]); },
      at: () => { log("good", thick ? "Un morceau épais d'écaille est arraché (plusieurs couches de cellules, blanc et opaque)." : "L'épiderme se décolle : une pellicule violette, fine et transparente. Dessous, la chair de l'écaille est blanche.", thick ? "thick" : "oignon"); if (thick) once("thick", "warn", "Fragment trop épais : il ne laissera pas passer la lumière.", "thick"); } },
    { to: () => { const p = pi.position; return [p.x, p.y + 0.02, p.z]; }, dur: 0.5, up: 0, pre: () => { pi.attach(peel); f.peelMesh = peel; } }, // la pellicule pelée reste pendue au bout de la pince
    { to: () => { const s = wgSurf(k); return toolAt({ x: s.x - 0.003, y: s.y + 0.03, z: s.z }, tipP, thP); }, dur: 1.0, up: 0.05, pre: () => look("verres") },
    { to: () => { const s = wgSurf(k); return toolAt({ x: s.x - 0.003, y: s.y + 0.006, z: s.z }, tipP, thP); }, dur: 0.5, up: 0, at: () => placeFilmGlass(f, k) },
    Object.assign(homeOf("pince"), { dur: 0.9, up: 0.06 }),
  ]);
}
function placeFilmGlass(f, k) {
  if (f.peelMesh) { if (f.peelMesh.parent) f.peelMesh.parent.remove(f.peelMesh); f.peelMesh = null; } // posée à plat, la pellicule s'étale à la surface du liquide
  const G = ST.gl[k], w = X["wg" + k], m = f.mesh; w.add(m); m.scale.setScalar(1); m.rotation.set(-Math.PI / 2, 0, Math.random() * 6.28); m.position.set(0, 0.0012 + (G.v > 0.05 ? wgH(G.v) : 0) + 0.0004, 0);
  f.at = k; f.tG = 0; G.frag = f.id; ST.flags.anyFrag = true;
  if (G.v < 0.5) once("dryGlass" + k, "warn", "Le verre " + k + " est vide : le fragment se dessèche à l'air.", "noDrop");
  log("info", "Fragment placé dans le verre " + k + " : le minuteur " + k + " démarre.", "verre"); look("timer");
}
/* fragment du verre vers une lame (pince) */
function fragToSlide(k, i) {
  if (isBusy()) return busyToast(); const G = ST.gl[k], s = ST.sl[i]; if (G.frag == null) return toast("Pas de fragment dans le verre " + k + ".");
  if (s.frag != null) return toast("La lame " + (i + 1) + " porte déjà un fragment."); if (s.on) return toast("Retire d'abord la lame de la platine.");
  const f = ST.frags[G.frag], pi = X.pince, thP = -0.55, tipP = [0.055, 0], film = f.mesh; look("verres");
  const sl = X["lame" + i], top = () => gpos(sl, [-0.004, 0.0012, 0]);
  go(pi, [
    { to: () => { const p = wgSurf(k); return toolAt({ x: p.x - 0.003, y: p.y + 0.03, z: p.z }, tipP, thP); }, rot: [0, 0.2, thP], dur: 0.8, up: 0.05 },
    { to: () => { const p = wgSurf(k); return toolAt({ x: p.x - 0.003, y: p.y + 0.002, z: p.z }, tipP, thP); }, dur: 0.45, up: 0, at: () => { pi.attach(film); G.frag = null; f.at = "pince"; f.lastC = G.v > 0.2 ? G.c : null; } },
    { to: () => { const p = top(); return toolAt({ x: p.x - 0.003, y: p.y + 0.03, z: p.z }, tipP, thP); }, dur: 1.0, up: 0.05, pre: () => look("lame" + i) },
    { to: () => { const p = top(); return toolAt({ x: p.x - 0.003, y: p.y + 0.004, z: p.z }, tipP, thP); }, dur: 0.5, up: 0, at: () => { sl.add(film); film.position.set(-0.004, 0.0008 + (s.drop ? 0.0004 : 0), 0); film.rotation.set(-Math.PI / 2, 0, Math.random() * 6.28); film.scale.setScalar(1); f.at = i; s.frag = f.id; f.tSlide = 0;
      log("good", "Fragment du verre " + k + " (" + clk(f.tG) + " dans la solution) étalé sur la lame " + (i + 1) + ".", "drop");
      if (f.tG < 2.5) once("early" + i, "warn", "Le fragment n'est resté que " + clk(f.tG) + " dans le verre " + k + " (3 min conseillées).", "wait");
      if (!s.drop) once("noDrop" + i, "warn", "Pas de goutte sur la lame " + (i + 1) + " : le fragment est à l'air.", "noDrop");
      else if (s.srcG && s.srcG !== k) once("wrongDrop" + i, "warn", "La goutte de la lame " + (i + 1) + " vient du verre " + s.srcG + ", le fragment du verre " + k + ".", "wrongDrop"); } },
    Object.assign(homeOf("pince"), { dur: 0.9, up: 0.06 }),
  ]);
}

/* ------------------------------------------------------------ actions : goutte, lamelle, platine */
function dropOn(k, i) {
  if (isBusy()) return busyToast(); const G = ST.gl[k], s = ST.sl[i]; if (G.v < 0.3) return toast("Le verre " + k + " est vide : verse d'abord la solution.");
  if (s.lam) return toast("La lamelle est déjà posée."); if (s.on) return toast("Retire d'abord la lame de la platine.");
  const p = X["pip" + k], sl = X["lame" + i], h = homeOf("pip" + k); look("verres");
  const sq = (on) => ({ to: null, dur: 0.35, up: 0, tick: (kk) => { const v = on ? 1 - 0.35 * Math.sin(Math.PI * kk) : 1; p.userData.bulb.scale.set(0.0062 * (2 - v), 0.013 * v, 0.0062 * (2 - v)); } });
  go(p, [
    { to: () => { const t = wgSurf(k); return [t.x + 0.012, t.y + 0.03, t.z]; }, dur: 0.8, up: 0.08 },
    { to: () => { const t = wgSurf(k); return [t.x + 0.012, t.y - 0.0008, t.z]; }, dur: 0.4, up: 0 },
    Object.assign(sq(true), { at: () => { const l = p.userData.liq; l.visible = true; l.scale.y = 0.012; l.position.y = 0.006; } }),
    { to: () => { const t = gpos(sl, [-0.004, 0.0006, 0]); return [t.x, t.y + 0.012, t.z]; }, dur: 1.0, up: 0.06, pre: () => look("lame" + i) },
    Object.assign(sq(true), { at: () => { const a = gpos(p, [0, 0, 0]), b = gpos(sl, [-0.004, 0.0008, 0]); ST.fall = { t: 0, a, b, dur: 0.35 }; p.userData.liq.visible = false; } }),
    { to: null, dur: 0.45, up: 0, at: () => { s.c = s.drop ? (s.c * s.drop + G.c) / (s.drop + 1) : G.c; if (s.srcG && s.srcG !== k) s.srcG = "AB"; else s.srcG = k; s.drop++; drop3d(i); log("good", "Une goutte de la solution du verre " + k + " (NaCl " + fmt(G.c, 0) + " g/L) au centre de la lame " + (i + 1) + ".", "drop"); const f = fragOn(i); if (f && f.from !== k) once("wrongDrop" + i, "warn", "Goutte du verre " + k + " sur le fragment du verre " + f.from + " : le milieu change.", "wrongDrop"); } },
    Object.assign(h, { dur: 0.9, up: 0.08 }),
  ]);
}
function dropShape(i, lam) { const s = ST.sl[i], r = Math.min(0.0075, 0.0042 * Math.cbrt(Math.max(1, s.drop))); return lam ? [0.0105, 0.0003, 0.0105, 0.00062] : [r, r * 0.32, r, 0.00055]; }
function drop3d(i, now) { const s = ST.sl[i], d = X["lame" + i].userData.drop; d.visible = s.drop > 0; if (!d.visible) { d.userData.tgt = null; return; } const t = dropShape(i, s.lam); d.userData.tgt = t; if (now || d.scale.x < 0.0006) { const k = now ? 1 : 0.35; d.scale.set(t[0] * k, t[1] * k * 1.6, t[2] * k); d.position.y = t[3]; } }
/* goutte qui s'étale (tick) : la forme suit sa cible en ≈ 0,4 s au lieu d'apparaître d'un coup */
function dropTick(dt) { for (let i = 0; i < 2; i++) { const d = X["lame" + i].userData.drop, t = d.userData.tgt; if (!d.visible || !t || ST.sl[i].lamK != null) continue; const k = 1 - Math.exp(-dt * 9); d.scale.set(lerp(d.scale.x, t[0], k), lerp(d.scale.y, t[1], k), lerp(d.scale.z, t[2], k)); d.position.y = lerp(d.position.y, t[3], k); d.position.x = lerp(d.position.x, -0.004, k); } }
function lamelle(i, flat) {
  if (isBusy()) return busyToast(); const s = ST.sl[i]; if (s.lam) return toast("La lamelle est déjà posée."); if (s.on) return toast("Retire d'abord la lame de la platine.");
  const sl = X["lame" + i], lp = sl.userData.lamP; look("lame" + i);
  const R = rng(ST.seed + 77 + i * 13 + ST.attempts * 5), bub = (n, r0, r1, spread) => { for (let k = 0; k < n; k++) s.bubbles.push({ x: (R() - 0.5) * spread, y: (R() - 0.5) * spread * 0.7, r: r0 + R() * (r1 - r0) }); };
  lp.visible = true; lp.position.set(-0.015, 0.0008 + 0.04, 0); lp.rotation.set(0, 0, flat ? 0 : 0.8);
  const dr = sl.userData.drop, bubs = sl.userData.bub, B0 = bubs.map((b, k) => [-0.012 + 0.004 * k + R() * 0.002, (R() - 0.5) * 0.016, 0.0005 + R() * 0.0005]);
  /* pendant la descente, le liquide avance sous la lamelle (de la charnière vers le bord libre) et chasse les bulles d'air */
  const spread = (kk) => { if (!s.drop) return; const a = dropShape(i, 0), b = dropShape(i, 1), e = kk * kk * (3 - 2 * kk); s.lamK = e; dr.scale.set(lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)); dr.position.y = lerp(a[3], b[3], e); dr.position.x = -0.004 + 0.0015 * Math.sin(Math.PI * e);
    const front = -0.015 + 0.022 * e;
    bubs.forEach((bb, k) => { const p = B0[k], x = Math.max(p[0], front + 0.002 + k * 0.0006); bb.visible = !flat && e > 0.05 && x < 0.0072; bb.position.set(x, 0.00085, p[1]); bb.scale.setScalar(p[2] * (1 - 0.5 * e)); }); };
  go(lp, [{ to: [-0.015, flat ? 0.012 : 0.0014, 0], rot: [0, 0, flat ? 0 : 0.8], dur: 0.7, up: 0 }, flat ? { to: [-0.015, 0.0009, 0], rot: [0, 0, 0], dur: 0.12, up: 0, tick: spread } : { to: [-0.015, 0.0009, 0], rot: [0, 0, 0], dur: 1.6, up: 0, tick: spread }]);
  ST.q.push({ obj: new THREE.Object3D(), to: [0, 0, 0], dur: 0.05, up: 0, at: () => {
    s.lam = flat ? 2 : 1; s.lamK = null; sl.userData.bub.forEach((b) => (b.visible = false)); drop3d(i, true); const f = fragOn(i);
    if (!s.drop) bub(9, 250, 900, 5200); else if (flat) bub(4 + Math.floor(R() * 3), 90, 520, 3600); else if (R() < 0.35) bub(1, 40, 110, 3000);
    if (f) f.mesh.position.y = 0.00066;
    log(flat ? "warn" : "good", flat ? "Lamelle lâchée à plat sur la lame " + (i + 1) + " : de l'air reste piégé." : "Lamelle posée inclinée puis descendue doucement sur la lame " + (i + 1) + " : le liquide chasse l'air.", flat ? "lamFlat" : "lamelle");
    if (!f) once("lamNoFrag" + i, "warn", "Lamelle posée sans fragment sur la lame " + (i + 1) + ".", "lamelle");
  } });
}
const stageTop = () => gpos(X.stage, [0, 0.0045, 0]);
function slideToStage(i) {
  if (isBusy()) return busyToast(); const s = ST.sl[i], cur = onStage(); if (cur === i) return; if (cur >= 0) return toast("Retire d'abord la lame " + (cur + 1) + " de la platine.");
  const sl = X["lame" + i]; look("stage"); if (MV.obj === 40 && MV.z > ZF[40] - 1500) once("highStage", "warn", "Platine haute avec l'objectif ×40 : on baisse la platine et on revient au ×4 avant de changer de lame.", "low");
  go(sl, [{ to: () => { const t = stageTop(); return [t.x - 0.004, t.y + 0.04, t.z + 0.02]; }, dur: 1.1, up: 0.06 }, { to: () => { const t = stageTop(); return [t.x + 0.004, t.y + 0.00056, t.z]; }, dur: 0.6, up: 0, at: () => { X.stage.attach(sl); s.on = true; MV.pan = [0, 0]; MV.dirty = true; clips3d(true); log("info", "Lame " + (i + 1) + " sur la platine, tenue par les valets.", "stage"); } }]);
}
function slideBack(i) {
  if (isBusy()) return busyToast(); const s = ST.sl[i]; if (!s.on) return; const sl = X["lame" + i]; if (MV.open) closeView();
  go(sl, [{ pre: () => { L.g.attach(sl); s.on = false; clips3d(false); MV.dirty = true; }, to: () => [sl.position.x, sl.position.y + 0.03, sl.position.z + 0.03], dur: 0.6, up: 0 }, Object.assign(homeOf("lame" + (i + 1)), { dur: 1.0, up: 0.04 })]);
}
function trashSlide(i) {
  if (isBusy()) return busyToast(); const s = ST.sl[i]; if (s.on) return toast("Retire d'abord la lame de la platine."); const sl = X["lame" + i];
  go(sl, [{ to: [-0.6, 0.12, -0.36], dur: 1.1, up: 0.08 }, { to: [-0.6, 0.1, -0.36], rot: [0, 0, 1.2], dur: 0.4, up: 0, at: () => { const f = fragOn(i); if (f) { f.at = "bin"; if (f.mesh.parent) f.mesh.parent.remove(f.mesh); } Object.assign(s, { drop: 0, c: 0, srcG: null, frag: null, lam: 0, bubbles: [], broken: false, wet: false, seen: {}, cracks: null }); ST.obs[i] = null; ["e", "m", "g"].forEach((p) => delete ST.ans[p + i]); sl.userData.lamP.visible = false; s.lamK = null; drop3d(i); log("info", "Préparation " + (i + 1) + " jetée ; une lame propre la remplace.", null); renderTable(); } }, Object.assign(homeOf("lame" + (i + 1)), { dur: 1.0, up: 0.06 })]);
}
function setLamp(on) { ST.lamp = on; X.lampM.emissiveIntensity = on ? 0.9 * (0.4 + 0.6 * MV.light) : 0.02; MV.dirty = true; log("info", on ? "Lampe du microscope allumée." : "Lampe éteinte.", "lamp"); }

/* ------------------------------------------------------------ microscope : 3D (revolver, platine, valets, oculaire) */
function setObj3d(o) { const a = X.objs[o].userData.a; X.rev.rotation.y = -a; }
function stage3d() { X.stage.position.y = STAGE_Y0 - 0.0045 + MV.z * 1e-6; X.knobs.forEach((k, i) => (k.rotation.x = MV.z * (i % 2 ? 0.12 : 0.0012))); }
function clips3d(on) { X.clips.forEach((c, i) => (c.rotation.y = on ? 0 : (i ? -0.5 : 0.5))); }
function ocular3d() { if (X.ocLbl && X.ocLbl.material.map) { const c = X.ocLbl.material.map.image, x = c.getContext("2d"); x.clearRect(0, 0, c.width, c.height); x.fillStyle = "#fff"; x.font = `700 ${Math.round(c.height * 0.8)}px Arial`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(MV.oc + "×", c.width / 2, c.height / 2); X.ocLbl.material.map.needsUpdate = true; } }
function setObj(o) {
  if (MV.obj === o) return; const prev = MV.obj; MV.obj = o; MV.dirty = true; ST.q.push({ obj: X.rev, to: null, rot: [0, -X.objs[o].userData.a, 0], dur: 0.6, up: 0 });
  log("info", "Revolver tourné : objectif ×" + o + " (G = ×" + o * MV.oc + ").", o > prev ? "micro" : "low");
  const st = onStage(); if (o === 40 && st >= 0 && MV.z > zf() + 380) crash(st);
}
function setOc(c) { if (MV.oc === c) return; MV.oc = c; MV.dirty = true; ocular3d(); log("info", "Oculaire ×" + c + " : G = ×" + MV.obj * c + ".", "G"); }
const zf = () => { const st = onStage(); return ZF[MV.obj] + (st >= 0 ? ST.sl[st].dz + (ST.sl[st].lam ? 0 : -160) : 0); };
const focusQ = () => (onStage() < 0 ? 99 : Math.abs(MV.z - zf()) / DOF[MV.obj]); // écart à la mise au point, en profondeurs de champ
function crash(i) {
  const s = ST.sl[i]; MV.hold = null;
  if (s.lam && !s.broken) { s.broken = true; const R = rng(ST.seed + 999); s.cracks = []; for (let k = 0; k < 3; k++) { const pts = [], a = R() * 6.28; let x = (R() - 0.5) * 300, y = (R() - 0.5) * 300; for (let j = 0; j < 9; j++) { pts.push([x, y]); x += Math.cos(a + (R() - 0.5) * 0.9) * 260; y += Math.sin(a + (R() - 0.5) * 0.9) * 260; } s.cracks.push(pts); } log("bad", "Crac ! L'objectif ×40 a touché la lamelle : elle est fêlée (vis macrométrique au fort grossissement).", "crash"); toast("L'objectif a écrasé la lamelle !", "bad"); ST.flags.crash = true; }
  else if (!s.lam && !s.wet) { s.wet = true; log("bad", "Sans lamelle, l'objectif ×40 plonge dans la goutte : lentille mouillée, image laiteuse.", "wet"); toast("L'objectif est mouillé !", "bad"); ST.flags.wet = true; }
  MV.z = zf() + 380; stage3d(); MV.dirty = true;
}
