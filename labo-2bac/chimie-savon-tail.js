/* ============================================================ Synthèse d'un savon (saponification) par chauffage à reflux
   2ᵉ Bac PC BIOF · Chimie · « Synthèse des espèces chimiques » (méthodes de contrôle de l'évolution des systèmes chimiques).
   Protocole du TP (fiches de TP « synthèse d'un savon », Terminale S / 2ᵉ Bac) :
     ≈ 10 g d'huile d'olive (assimilée à l'oléine) + 20 mL de soude à 10 mol/L + 20 mL d'éthanol + 2 à 3 grains de pierre ponce,
     chauffage à reflux ≈ 30 min (eau du réfrigérant : entrée en bas), refroidissement, relargage dans ≈ 100 mL de solution saturée
     de chlorure de sodium, filtration sur Büchner, lavage à l'eau glacée, séchage à l'étuve, pesée, rendement.
   Équation : (C₁₇H₃₃COO)₃C₃H₅ + 3 (Na⁺ + HO⁻) → C₃H₅(OH)₃ + 3 (Na⁺ + C₁₇H₃₃COO⁻)
   M(oléine) = 884 g/mol ; M(oléate de sodium C₁₇H₃₃COONa) = 304 g/mol ; ρ(huile) = 0,92 g/mL ; ρ(éthanol) = 0,79 g/mL.
   Modèle cinétique (accéléré, signalé dans WHY) : dx/dt = k(T)·f·(1 − x/x_max), k = 0,12 min⁻¹ à l'ébullition (≈ 82 °C),
   ×e^((T−82)/14) ; f = 1 avec éthanol (solvant commun), 0,12 sans (deux phases). 30 min de reflux → x ≈ 0,97.
   Rendements de TP observés : 70 à 85 %. */
const M_OLE = 884, M_SAV = 304, C_OH = 10, RHO_OIL = 0.92;
const M_BALLON = 112.4, M_VM = 31.86; // ballon 250 mL + valet de liège ; verre de montre Ø 90 mm
const P_VALET = [-0.27, 0.008, -0.03], P_BAL = [-0.44, 0.077, -0.21], P_HEAT = [0.02, 0.05, -0.22];
const RF_UP = [0.02, 0.42, -0.22], RF_ON = [0.02, 0.17, -0.22]; // réfrigérant : relevé dans sa pince, ou ajusté sur le ballon
const BR = 0.0395, BY0 = 0.0016; // rayon intérieur du ballon, fond intérieur
const capV = (h) => (Math.PI * h * h * (3 * BR - h)) / 3 * 1e6; // mL d'une calotte de hauteur h
function capH(V) { if (V <= 0) return 0; let a = 0, b = 2 * BR; for (let k = 0; k < 32; k++) { const m = (a + b) / 2; if (capV(m) < V) a = m; else b = m; } return (a + b) / 2; }
const EP_R = 0.0085, EP_Y0 = 0.012, epH = (V) => (V * 1e-6) / (Math.PI * EP_R * EP_R); // éprouvette graduée 25 mL
const BK_R = 0.0335, bkH = (V) => (V * 1e-6) / (Math.PI * BK_R * BK_R); // bécher 250 mL forme basse
const clk = (min) => { const s = Math.max(0, Math.round(min * 60)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
const setCol = (mat, hex) => { mat.color.set(hex).convertSRGBToLinear(); };
const mixHex = (a, b, k) => { const A = new THREE.Color(a), B = new THREE.Color(b); return "#" + A.lerp(B, clamp(k, 0, 1)).getHexString(); };
const g2 = (x) => fmt(x, 2), g1 = (x) => fmt(x, 1);
const LIQS = []; // matériaux de liquide : leur émissif suit leur couleur
const COL = { oil: "#e0a800", aq: "#9fc4ea", eth: "#f1f4f6", mixA: "#e6c13a", mixB: "#c47c18", soap: "#f2e8c9", cloudy: "#ece4c4", saltW: "#e6eef4", ponce: 0x8b8d89 };

/* liquide dans le ballon : tranche de sphère entre les hauteurs h0 et h1 (comptées depuis le fond intérieur) */
function sphBand(h0, h1) {
  const xr = (h) => Math.sqrt(Math.max(0, h * (2 * BR - h))) * 0.985, pts = [[0, BY0 + h0]], n = 14;
  for (let i = 0; i <= n; i++) { const h = h0 + ((h1 - h0) * i) / n; pts.push([xr(h), BY0 + h]); }
  pts.push([0, BY0 + h1]); return new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), 40);
}
function setBand(m, h0, h1) { const k = Math.round(h0 * 4000) + "|" + Math.round(h1 * 4000); if (m.userData.k === k) return; m.userData.k = k; if (m.geometry) m.geometry.dispose(); m.geometry = sphBand(h0, Math.max(h0 + 0.0003, h1)); m.visible = h1 - h0 > 0.0004; }

function flameLabelTex(title, lines, band) {
  return canvasTex(768, 384, (x, w, h) => {
    x.fillStyle = "#fbfbf8"; x.fillRect(0, 0, w, h); x.fillStyle = band; x.fillRect(0, 0, w, 54); x.fillRect(0, h - 26, w, 26);
    x.fillStyle = "#fff"; x.font = "bold 28px Arial"; x.fillText("LABOCHEM · réactif pour analyses", 24, 38);
    x.fillStyle = "#111"; x.font = "bold 70px Arial"; x.fillText(title, 28, 140); x.font = "30px Arial"; x.fillStyle = "#333"; lines.forEach((l, i) => x.fillText(l, 28, 192 + i * 40));
    const cx = w - 120, cy = 200, s = 85; x.save(); x.translate(cx, cy); x.rotate(Math.PI / 4); x.fillStyle = "#d81e1e"; x.fillRect(-s, -s, 2 * s, 2 * s); x.fillStyle = "#fff"; x.fillRect(-s + 10, -s + 10, 2 * s - 20, 2 * s - 20); x.restore();
    x.fillStyle = "#111"; x.beginPath(); x.moveTo(cx, cy - 62); x.bezierCurveTo(cx + 40, cy - 20, cx + 44, cy + 22, cx, cy + 40); x.bezierCurveTo(cx - 44, cy + 22, cx - 30, cy - 18, cx - 10, cy - 30); x.bezierCurveTo(cx - 8, cy - 10, cx + 4, cy - 30, cx, cy - 62); x.fill(); x.fillRect(cx - 50, cy + 46, 100, 10);
  });
}
function gradTex(w, h, lines) { return canvasTex(w, h, (x) => { x.clearRect(0, 0, w, h); x.fillStyle = "#ffffff"; x.strokeStyle = "rgba(16,24,34,.85)"; x.lineJoin = "round"; lines(x, w, h); }); }

/* ------------------------------------------------------------ matériel */
function buildBench(g) {
  Object.assign(M.glass, { opacity: 0.17, roughness: 0.02, color: new THREE.Color(0xe6f4ff), envMapIntensity: 1.4, clearcoat: 1, clearcoatRoughness: 0.02 });
  M.rubber = std(0x15171a, 0.9); M.keyGrey = std(0x4b525b, 0.5); M.ceramic = std(0xd9dde2, 0.5); M.porc = std(0xf5f4ef, 0.35);
  M.hdpe = new THREE.MeshPhysicalMaterial({ color: 0xf6f7f5, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  M.lcdBezel = std(0x111317, 0.35); M.brushed = std(0xcfd4d9, 0.32, 0.95); M.pp = new THREE.MeshPhysicalMaterial({ color: 0x8e98a3, roughness: 0.55, clearcoat: 0.2 });
  M.frost = std(0xeef2f5, 0.75, 0, { transparent: true, opacity: 0.55, depthWrite: false }); M.cork = std(0xb98a5c, 0.85); M.hose = std(0xc98d55, 0.55, 0, { transparent: true, opacity: 0.92 });
  const noShadow = (m, ro) => { m.castShadow = false; if (ro) m.renderOrder = ro; return m; };
  // liquides mats et colorés : peu de reflets du ciel (sinon la surface paraît blanche), un peu de lumière propre (voir mise à jour dans tick)
  const liq = (hex, op) => { const m = new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.6, reflectivity: 0.05, envMapIntensity: 0.15, transparent: true, opacity: op, clearcoat: 0, depthWrite: false }); LIQS.push(m); return m; };

  // --- balance de précision (0,01 g)
  const bal = new THREE.Group(); bal.position.set(-0.44, 0, -0.18); g.add(bal); X.bal = bal;
  rbox(0.22, 0.05, 0.24, 0.007, std(0xe6e9ed, 0.42), bal, 0, 0.028, 0); feet(bal, 0.19, 0.21);
  rbox(0.22, 0.032, 0.065, 0.005, std(0x2f353c, 0.5), bal, 0, 0.066, 0.0875);
  cyl(0.066, 0.066, 0.003, std(0x2b3036, 0.6), bal, 0, 0.0545, -0.03, 48);
  const pan = cyl(0.06, 0.06, 0.004, M.brushed, bal, 0, 0.07, -0.03, 64); mesh(new THREE.TorusGeometry(0.06, 0.0018, 10, 64), M.brushed, pan, 0, 0.002, 0).rotation.x = Math.PI / 2;
  cyl(0.016, 0.02, 0.014, M.alu, bal, 0, 0.061, -0.03, 24);
  rbox(0.13, 0.026, 0.004, 0.0015, M.lcdBezel, bal, -0.03, 0.066, 0.1205);
  X.lcdB = lcd(0.12, 0.02, bal, -0.03, 0.066, 0.1228, "#1a2a1a", "#c7d6a8"); X.lcdC = X.lcdB;
  const tare = key(bal, 0.03, 0.013, 0.078, 0.071, 0.121, "TARE", std(0x2b59aa, 0.45)); tool("tare", tare, [0, 0.006, 0.004]);
  key(bal, 0.03, 0.013, 0.078, 0.055, 0.121, "ON/OFF"); key(bal, 0.03, 0.013, 0.045, 0.055, 0.121, "CAL");
  print(0.09, 0.008, bal, -0.055, 0.0505, 0.1206, [{ t: "max 220 g · d = 0,01 g", s: 0.8, c: "#4a5058" }]);
  print(0.05, 0.009, bal, 0.07, 0.0505, 0.1206, [{ t: "PRECISA 220", b: true, s: 0.85, c: "#2b59aa" }]);
  const balZone = cyl(0.08, 0.08, 0.05, new THREE.MeshBasicMaterial({ visible: false }), bal, 0, 0.05, -0.02, 12); balZone.userData.tool = "tare";

  // --- valet de liège (le ballon rond y repose) et ballon à fond rond 250 mL
  X.valet = mesh(new THREE.TorusGeometry(0.03, 0.0085, 10, 32), M.cork, g, P_VALET[0], 0.0085, P_VALET[2]); X.valet.rotation.x = Math.PI / 2;
  const bl = new THREE.Group(); bl.position.set(P_VALET[0], P_VALET[1], P_VALET[2]); g.add(bl); X.ballon = bl;
  const R0 = 0.041, prof = [[0, 0]]; for (let i = 1; i <= 16; i++) { const a = -Math.PI / 2 + (i / 16) * (Math.PI / 2 + 1.27); prof.push([R0 * Math.cos(a), R0 + R0 * Math.sin(a)]); }
  prof.push([0.0122, 0.112], [0.0134, 0.116], [0.0134, 0.136], [0.0145, 0.138]);
  noShadow(lathe(prof, M.glass, bl, 0, 0, 0, 56), 3);
  noShadow(cyl(0.0137, 0.0137, 0.02, M.frost, bl, 0, 0.126, 0, 32, true), 4); // rodage (verre dépoli)
  noShadow(mesh(new THREE.TorusGeometry(0.014, 0.0012, 8, 32), std(0xcfe0ee, 0.1, 0, { transparent: true, opacity: 0.95 }), bl, 0, 0.138, 0), 4).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.0412, 0.0412, 0.024, 40, 1, true, -2.2, 1.1), new THREE.MeshStandardMaterial({ map: canvasTex(256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = "rgba(255,255,255,.92)"; x.fillRect(20, 14, 216, 100); x.fillStyle = "#1b2633"; x.textAlign = "center"; x.font = "bold 42px Arial"; x.fillText("250 mL", w / 2, 62); x.font = "24px Arial"; x.fillText("NS 29/32 · DURAN", w / 2, 98); }), transparent: true, depthWrite: false, roughness: 0.5 }), bl, 0, 0.045, 0).renderOrder = 4;
  X.bValet = mesh(new THREE.TorusGeometry(0.03, 0.0085, 10, 32), M.cork, bl, 0, 0.0005, 0); X.bValet.rotation.x = Math.PI / 2; X.bValet.visible = false;
  X.liqAq = noShadow(mesh(new THREE.BufferGeometry(), liq(0xe9eff4, 0.42), bl), 2); X.liqOil = noShadow(mesh(new THREE.BufferGeometry(), liq(0xe0a800, 0.96), bl), 2); X.liqAq.visible = X.liqOil.visible = false; X.liqOil.renderOrder = 2.6;
  X.liqAq.renderOrder = 3.5; X.liqOil.renderOrder = 3.6; X.liqTiltRO = 3.5; // dessinés après le verre du ballon (sinon le verre les blanchit)
  X.tiltG = new THREE.Group(); X.tiltG.position.y = BY0 + BR; bl.add(X.tiltG); X.liqTilt = noShadow(mesh(new THREE.BufferGeometry(), liq(0xe6c13a, 0.85), X.tiltG), 2); X.liqTilt.position.y = -(BY0 + BR); X.liqTilt.visible = false; X.liqTilt.renderOrder = 3.5;
  X.ponceIn = new THREE.Group(); bl.add(X.ponceIn); const pM = std(COL.ponce, 0.95);
  for (let i = 0; i < 4; i++) { const p = sph(0.0034, pM, X.ponceIn, (i - 1.5) * 0.007, BY0 + 0.003, (i % 2 ? 1 : -1) * 0.004); p.scale.set(1, 0.75, 0.9); p.visible = false; }
  X.bubM = std(0xffffff, 0.1, 0, { transparent: true, opacity: 0.6, depthWrite: false }); X.bubs = new THREE.Group(); bl.add(X.bubs);
  for (let i = 0; i < 16; i++) { const b = sph(0.0016 + Math.random() * 0.0014, X.bubM, X.bubs, 0, 0, 0); b.castShadow = false; b.userData.ph = Math.random(); b.userData.a = Math.random() * 6.28; b.userData.r = Math.random() * 0.02; }
  X.bubs.visible = false;
  X.bigBub = sph(0.012, X.bubM, bl, 0, 0.03, 0); X.bigBub.visible = false; X.bigBub.castShadow = false;
  X.funnel = noShadow(lathe([[0.004, 0], [0.004, 0.022], [0.028, 0.05], [0.03, 0.05], [0.0055, 0.022], [0.0055, 0]], M.glass, g, 0, 0, 0, 32), 3); X.funnel.visible = false;
  tool("ballon", bl, [0, 0.16, 0]);

  // --- support : potence, chauffe-ballon, pince du col
  const sd = new THREE.Group(); sd.position.set(0.02, 0, -0.38); g.add(sd);
  rbox(0.2, 0.016, 0.13, 0.005, M.standPaint, sd, 0, 0.008, 0); cyl(0.0065, 0.0065, 0.86, M.steel, sd, 0, 0.43, -0.02, 24);
  const boss = std(0x4a5058, 0.4, 0.5), rub = std(0xc0392b, 0.7), knobM = std(0x1b1d21, 0.5);
  const clamp3 = (parent, y, len, r) => { // noix + pince à trois doigts gainés de rouge, ouverte sur l'axe du montage
    rbox(0.028, 0.03, 0.03, 0.004, boss, parent, 0, y, 0); cyl(0.0035, 0.0035, 0.016, M.steel, parent, 0.02, y, 0, 12).rotation.z = Math.PI / 2; box(0.004, 0.02, 0.006, knobM, parent, 0.029, y, 0);
    rod([0, y, 0.012], [0, y, len - 0.02], 0.0045, M.steel, parent); rbox(0.022, 0.018, 0.016, 0.004, boss, parent, 0, y, len - 0.018);
    for (const a of [-1, 1]) { rod([a * 0.006, y, len - 0.012], [a * (r + 0.004), y, len], 0.0018, boss, parent); cyl(0.0028, 0.0028, 0.016, rub, parent, a * (r + 0.0028), y, len, 12); }
  };
  X.neckClamp = new THREE.Group(); X.neckClamp.position.set(0.02, 0, -0.4); g.add(X.neckClamp); clamp3(X.neckClamp, 0.172, 0.18, 0.0137); X.neckClamp.visible = false;
  const ch = new THREE.Group(); ch.position.set(P_HEAT[0], 0, P_HEAT[2]); g.add(ch); X.heater = ch;
  rbox(0.17, 0.05, 0.17, 0.008, std(0x39424c, 0.45), ch, 0, 0.026, 0); feet(ch, 0.14, 0.14);
  lathe([[0.064, 0.048], [0.074, 0.052], [0.076, 0.061], [0.071, 0.066], [0.034, 0.0655]], std(0x5a6672, 0.4, 0.3), ch, 0, 0, 0, 48);
  X.mantleM = std(0x7b7f80, 0.95, 0, { emissive: 0xff5a1a, emissiveIntensity: 0 }); // tissu de fibre de verre chauffant
  const bowl = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2 - 0.66); bowl.push([0.0425 * Math.cos(a) + 0.0005, 0.0915 + 0.0425 * Math.sin(a)]); } bowl.push([0.035, 0.0655]);
  mesh(new THREE.LatheGeometry(bowl.map((p) => new THREE.Vector2(p[0], p[1])), 40), X.mantleM, ch).material.side = THREE.DoubleSide;
  rbox(0.15, 0.036, 0.004, 0.003, std(0x2f6aa8, 0.45), ch, 0, 0.028, 0.0865);
  const heatKnob = knobDial(ch, -0.035, 0.028, 0.0895, 0.011); X.heatLed = sph(0.0028, std(0x330000, 0.3, 0, { emissive: 0xff3b1f, emissiveIntensity: 0.05 }), ch, 0.005, 0.04, 0.089);
  rbox(0.06, 0.02, 0.003, 0.0015, M.lcdBezel, ch, 0.04, 0.03, 0.0885); X.lcdH = lcd(0.054, 0.016, ch, 0.04, 0.03, 0.0905, "#ffb35a", "#1a0f05"); X.lcdH.set("--:--", "");
  print(0.12, 0.007, ch, 0, 0.0072, 0.0868, [{ t: "CHAUFFE-BALLON 250 mL · 300 W", b: true, s: 0.72, c: "#e8eef6" }]); print(0.04, 0.006, ch, -0.035, 0.045, 0.0885, [{ t: "PUISSANCE", b: true, s: 0.8, c: "#ffffff" }]);
  tool("chauffe", ch, [0.0, 0.03, 0.09]); heatKnob.userData.tool = "chauffe";
  X.valetHome = X.valet;

  // --- réfrigérant à boules (Allihn) dans sa pince, tuyaux d'eau
  const rf = new THREE.Group(); rf.position.set(RF_UP[0], RF_UP[1], RF_UP[2]); g.add(rf); X.refr = rf;
  noShadow(cyl(0.0118, 0.0105, 0.03, M.frost, rf, 0, 0.015, 0, 28, true), 4); // rodage mâle
  const inner = [[0.0095, 0.03], [0.0062, 0.04]]; for (let b = 0; b < 5; b++) { const y0 = 0.05 + b * 0.044; inner.push([0.0062, y0], [0.0105, y0 + 0.012], [0.0112, y0 + 0.022], [0.0105, y0 + 0.032], [0.0062, y0 + 0.044]); } inner.push([0.0062, 0.29], [0.0072, 0.3]);
  noShadow(lathe(inner, M.glass, rf, 0, 0, 0, 36), 3);
  noShadow(lathe([[0.0095, 0.038], [0.0175, 0.05], [0.0175, 0.262], [0.0095, 0.274]], M.glass, rf, 0, 0, 0, 40), 3); // manchon d'eau
  for (const yy of [0.065, 0.247]) { const ol = noShadow(cyl(0.0042, 0.0042, 0.024, M.glass, rf, 0.028, yy, 0, 14, true), 3); ol.rotation.z = Math.PI / 2; noShadow(mesh(new THREE.TorusGeometry(0.0045, 0.0011, 6, 16), M.glass, rf, 0.036, yy, 0), 3).rotation.y = Math.PI / 2; }
  X.jacketM = liq(0x6fb0f0, 0.5); X.jacket = noShadow(cyl(0.0168, 0.0168, 1, X.jacketM, rf, 0, 0, 0, 32), 2); X.jacket.visible = false;
  X.vapM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }); X.vapIn = noShadow(cyl(0.0058, 0.0058, 1, X.vapM, rf, 0, 0, 0, 14), 2); X.vapIn.visible = false;
  X.drops = new THREE.Group(); rf.add(X.drops); const dM = liq(0xeaf2f8, 0.85); for (let i = 0; i < 7; i++) { const d = sph(0.0016, dM, X.drops, 0, 0, 0); d.castShadow = false; d.userData.ph = i / 7; } X.drops.visible = false;
  const rfClamp = new THREE.Group(); rfClamp.position.set(0, 0, -0.18); rf.add(rfClamp); clamp3(rfClamp, 0.16, 0.18, 0.0178); // pince du réfrigérant : sa noix glisse sur la tige de la potence
  tool("refr", rf, [0.03, 0.3, 0]); const rz = cyl(0.026, 0.026, 0.3, new THREE.MeshBasicMaterial({ visible: false }), rf, 0.006, 0.15, 0, 10); rz.userData.tool = "refr";
  X.vapOut = new THREE.Group(); g.add(X.vapOut); const vpM = new THREE.MeshBasicMaterial({ color: 0xf4f7fa, transparent: true, opacity: 0.25, depthWrite: false }); for (let i = 0; i < 6; i++) { const s = sph(0.01, vpM, X.vapOut, 0, 0, 0); s.castShadow = false; s.userData.ph = i / 6; } X.vapOut.visible = false; X.vapOutM = vpM;

  // --- évier, robinet col de cygne (eau du réfrigérant) et trompe à eau
  const sk = new THREE.Group(); sk.position.set(0.33, 0, -0.42); g.add(sk);
  rbox(0.26, 0.05, 0.2, 0.01, std(0xc9ced4, 0.3, 0.8), sk, 0, 0.025, 0); rbox(0.22, 0.04, 0.16, 0.012, std(0x8d959d, 0.25, 0.9), sk, 0, 0.032, 0); cyl(0.012, 0.012, 0.002, M.black, sk, 0.05, 0.053, 0.02, 20);
  cyl(0.009, 0.011, 0.11, M.chrome, sk, -0.05, 0.1, -0.08, 20); mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.05, 0.15, -0.08], [-0.05, 0.22, -0.06], [-0.05, 0.22, -0.01], [-0.05, 0.19, 0.02]].map(V3)), 30, 0.0065, 12, false), M.chrome, sk);
  cyl(0.0048, 0.0042, 0.02, M.chrome, sk, -0.05, 0.18, 0.02, 14);
  X.faucetH = new THREE.Group(); X.faucetH.position.set(-0.05, 0.165, -0.08); sk.add(X.faucetH); rbox(0.05, 0.008, 0.012, 0.003, std(0x2b59aa, 0.4), X.faucetH, 0.022, 0, 0); cyl(0.008, 0.008, 0.014, M.chrome, X.faucetH, 0, -0.004, 0, 16);
  tool("eau", X.faucetH, [0.02, 0.02, 0]); const fz = cyl(0.035, 0.035, 0.08, new THREE.MeshBasicMaterial({ visible: false }), sk, -0.05, 0.16, -0.06, 10); fz.userData.tool = "eau";
  cyl(0.009, 0.006, 0.04, M.chrome, sk, 0.06, 0.13, -0.08, 14); cyl(0.004, 0.004, 0.06, M.chrome, sk, 0.06, 0.1, -0.08, 10); // trompe à eau (deuxième robinet)
  X.sinkStream = noShadow(cyl(0.003, 0.002, 1, liq(0xd9ecff, 0.75), g, 0, 0, 0, 10), 3); X.sinkStream.visible = false;
  X.hoseG = new THREE.Group(); g.add(X.hoseG);
  X.flowM = liq(0x9fd0ff, 0.0); X.flowIn = noShadow(mesh(new THREE.BufferGeometry(), X.flowM, g), 3); X.flowIn.visible = false;

  // --- flacons : huile d'olive, soude 10 mol/L, éthanol ; pierre ponce
  const bottle = (x, z, bodyMat, capHex, liqHex, liqOp, tex, name, rr = 0.033) => {
    const b = new THREE.Group(); b.position.set(x, 0, z); g.add(b);
    noShadow(lathe([[0, 0], [rr - 0.003, 0], [rr, 0.004], [rr, 0.1], [rr - 0.004, 0.11], [0.016, 0.122], [0.0155, 0.134], [0, 0.134]], bodyMat, b, 0, 0, 0, 48));
    if (liqHex != null) { const lm = liq(liqHex, Math.max(liqOp, 0.45)); b.userData.liq = noShadow(cyl(rr - 0.003, rr - 0.003, 0.085, lm, b, 0, 0.047, 0, 32), 2); const nk = new THREE.Group(); b.add(nk); noShadow(cyl(0.0145, rr - 0.004, 0.012, lm, nk, 0, 0.106, 0, 32), 2); noShadow(cyl(0.0135, 0.0135, 0.022, lm, nk, 0, 0.123, 0, 24), 2); nk.visible = false; b.userData.neck = nk; }
    b.userData.cap = knurlCap(b, 0.0175, 0.018, std(capHex, 0.45), 0, 0.143, 0, 24);
    noShadow(mesh(new THREE.CylinderGeometry(rr + 0.0005, rr + 0.0005, 0.058, 48, 1, true, -1.3, 2.6), std(0xffffff, 0.6, 0, { map: tex }), b, 0, 0.055, 0));
    tool(name, b, [0, 0.16, 0]); return b;
  };
  X.oilB = bottle(-0.58, 0.04, M.glass, 0x2f5d2a, 0xe0a800, 0.9, labelTex("Huile d'olive", ["≈ oléine (C₁₇H₃₃COO)₃C₃H₅", "M = 884 g/mol · ρ = 0,92 g/mL"], "#5b7a1e"), "huile", 0.031);
  X.sodB = bottle(-0.47, 0.12, M.hdpe, 0x1e4f9c, null, 0, labelTex("NaOH", ["soude C = 10 mol/L", "corrosive : gants, lunettes"], "#1e4f9c", 768, 384, true), "soude");
  X.ethB = bottle(-0.35, 0.16, M.glass, 0xb52a22, 0xf3f6f8, 0.3, flameLabelTex("Éthanol", ["C₂H₅OH 95 % · solvant", "inflammable : pas de flamme"], "#b52a22"), "ethanol", 0.031);
  const pj = new THREE.Group(); pj.position.set(-0.13, 0, -0.06); g.add(pj); X.ponceJ = pj;
  noShadow(lathe([[0, 0], [0.022, 0], [0.024, 0.004], [0.024, 0.05], [0.02, 0.056], [0.02, 0.064], [0, 0.064]], M.glass, pj, 0, 0, 0, 40));
  for (let i = 0; i < 22; i++) { const s = sph(0.0034, pM, pj, (Math.random() - 0.5) * 0.03, 0.006 + Math.random() * 0.012, (Math.random() - 0.5) * 0.03); s.scale.set(1, 0.7, 0.9); s.castShadow = false; }
  pj.userData.cap = knurlCap(pj, 0.0215, 0.012, std(0xf2f2ee, 0.45), 0, 0.069, 0, 24);
  noShadow(mesh(new THREE.CylinderGeometry(0.0245, 0.0245, 0.026, 40, 1, true, -1.2, 2.4), std(0xffffff, 0.6, 0, { map: canvasTex(512, 220, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#6b6f72"; c.fillRect(0, 0, w, 40); c.fillStyle = "#111"; c.font = "bold 54px Arial"; c.textAlign = "center"; c.fillText("Pierre ponce", w / 2, 112); c.font = "32px Arial"; c.fillText("régulateur d'ébullition", w / 2, 170); }) }), pj, 0, 0.03, 0));
  tool("ponce", pj, [0, 0.085, 0]);
  X.fallM = std(COL.ponce, 0.95); X.fall = new THREE.Group(); g.add(X.fall); for (let i = 0; i < 3; i++) { const s = sph(0.0032, X.fallM, X.fall, 0, 0, 0); s.castShadow = false; } X.fall.visible = false;
  X.arcPour = noShadow(mesh(new THREE.BufferGeometry(), liq(0xbfa52c, 0.85), g), 3); X.arcPour.visible = false; X.arcPourM = X.arcPour.material;

  // --- éprouvette graduée 25 mL (pied hexagonal bleu)
  const ep = new THREE.Group(); ep.position.set(-0.19, 0, 0.12); g.add(ep); X.ep = ep;
  cyl(0.026, 0.028, 0.009, std(0x2b6fc0, 0.45), ep, 0, 0.0045, 0, 6);
  noShadow(lathe([[0.0092, 0.008], [0.0098, 0.009], [0.0098, 0.205], [0.0118, 0.21], [0.0108, 0.212], [0.0088, 0.207], [0.0088, 0.012]], M.glass, ep, 0, 0, 0, 32), 3);
  const EPH = 0.19, eS = 1024 / EPH;
  noShadow(mesh(new THREE.CylinderGeometry(0.0101, 0.0101, EPH, 24, 1, true, -0.5, 1.6), new THREE.MeshStandardMaterial({ map: gradTex(128, 1024, (x, w, h) => { x.font = "bold 20px Arial"; x.lineWidth = 4; for (let v = 0; v <= 25; v += 0.5) { const y = h - (EP_Y0 + epH(v) - 0.01) * eS, big = v % 5 === 0, mid = v % 1 === 0; const L = big ? 46 : mid ? 30 : 18; x.strokeRect(20, y - 1, L, 2); x.fillRect(20, y - 1, L, 2); if (big && v) { x.strokeText(String(v), 72, y + 7); x.fillText(String(v), 72, y + 7); } } x.font = "bold 18px Arial"; x.strokeText("25 mL", 20, 30); x.fillText("25 mL", 20, 30); }), transparent: true, depthWrite: false, roughness: 0.5 }), ep, 0, 0.01 + EPH / 2, 0), 4);
  X.epLiqM = liq(0x9fc4ea, 0.8); X.epLiq = noShadow(cyl(0.0084, 0.0084, 1, X.epLiqM, ep, 0, 0, 0, 20), 2); X.epLiq.visible = false;
  X.epMen = noShadow(mesh(new THREE.TorusGeometry(0.0082, 0.0011, 6, 20), std(0x5d7ea3, 0.4), ep, 0, 0, 0), 3); X.epMen.rotation.x = Math.PI / 2; X.epMen.visible = false;
  tool("ep", ep, [0, 0.22, 0]);

  // --- béchers de relargage (250 mL) : eau salée saturée et eau distillée
  const beaker = (x, z, name, label, liqHex, V0) => {
    const b = new THREE.Group(); b.position.set(x, 0, z); g.add(b);
    noShadow(lathe([[0, 0], [0.0335, 0], [0.035, 0.003], [0.035, 0.092], [0.0385, 0.096], [0.0375, 0.098], [0.0338, 0.095], [0.0338, 0.004], [0, 0.004]], M.glass, b, 0, 0, 0, 56), 3);
    const sp = noShadow(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.014, 20, 1, true, -0.9, 1.8), M.glass, b, 0, 0.093, -0.037), 3); sp.rotation.x = -0.9; sp.rotation.y = Math.PI;
    const G0 = 0.006, GH = 0.075, gs = 512 / GH;
    noShadow(mesh(new THREE.CylinderGeometry(0.0353, 0.0353, GH, 40, 1, true, -0.15, 0.62), new THREE.MeshStandardMaterial({ map: gradTex(256, 512, (c, w, h) => { c.lineWidth = 5; c.font = "bold 32px Arial"; for (let v = 50; v <= 250; v += 50) { const y = h - (0.004 + bkH(v) - G0) * gs; c.strokeRect(30, y - 2, 70, 4); c.fillRect(30, y - 2, 70, 4); c.strokeText(String(v), 110, y + 11); c.fillText(String(v), 110, y + 11); } }), transparent: true, depthWrite: false, roughness: 0.4 }), b, 0, G0 + GH / 2, 0), 4);
    noShadow(mesh(new THREE.CylinderGeometry(0.0353, 0.0353, 0.026, 32, 1, true, -1.3, 0.95), new THREE.MeshStandardMaterial({ map: canvasTex(256, 200, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,.94)"; c.fillRect(8, 8, w - 16, h - 16); c.fillStyle = "#1b2633"; c.textAlign = "center"; c.font = "bold 40px Arial"; c.fillText(label[0], w / 2, 78); c.font = "28px Arial"; c.fillText(label[1], w / 2, 128); c.fillText(label[2] || "", w / 2, 168); }), transparent: true, depthWrite: false, roughness: 0.5 }), b, 0, 0.04, 0), 4);
    const m = liq(liqHex, 0.42), l = noShadow(cyl(0.0332, 0.0332, 1, m, b, 0, 0, 0, 40), 2); l.scale.y = bkH(100); l.position.y = 0.004 + bkH(100) / 2; b.userData.liq = l; b.userData.liqM = m;
    const fl = new THREE.Group(); b.add(fl); const fM = std(0xf2e8c9, 0.8); for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, r = Math.random() * 0.026; const s = sph(0.004 + Math.random() * 0.003, fM, fl, Math.cos(a) * r, 0, Math.sin(a) * r); s.scale.set(1.3, 0.45, 1); s.rotation.y = a; s.castShadow = false; s.visible = false; } b.userData.flakes = fl;
    const foam = new THREE.Group(); b.add(foam); const foM = std(0xffffff, 0.5, 0, { transparent: true, opacity: 0.85 }); for (let i = 0; i < 18; i++) { const a = Math.random() * 6.28, r = Math.random() * 0.028; const s = sph(0.0035 + Math.random() * 0.003, foM, foam, Math.cos(a) * r, 0, Math.sin(a) * r); s.castShadow = false; } foam.visible = false; b.userData.foam = foam;
    const tl = noShadow(sph(1, m, b, 0.025, 0.078, 0), 2); tl.scale.set(0.008, 0.022, 0.02); tl.visible = false; b.userData.tiltLiq = tl;
    tool(name, b, [0, 0.12, 0]); return b;
  };
  X.bkSale = beaker(0.15, 0.04, "sale", ["NaCl saturée", "eau salée · 100 mL", "relargage"], 0xe6eef4);
  X.bkDist = beaker(0.09, 0.15, "dist", ["Eau distillée", "100 mL", ""], 0xedf4fa);

  // --- filtration sous vide : fiole à vide + entonnoir Büchner en porcelaine
  const bu = new THREE.Group(); bu.position.set(0.35, 0, 0.03); g.add(bu); X.buch = bu;
  noShadow(lathe([[0, 0], [0.045, 0], [0.047, 0.004], [0.04, 0.05], [0.016, 0.11], [0.015, 0.14], [0.017, 0.143], [0.0145, 0.143], [0.0135, 0.11], [0.038, 0.05], [0.044, 0.004], [0, 0.004]], M.glass, bu, 0, 0, 0, 48), 3);
  const arm = noShadow(cyl(0.0045, 0.0045, 0.03, M.glass, bu, 0.022, 0.125, 0, 14, true), 3); arm.rotation.z = Math.PI / 2 - 0.25;
  X.filtM = liq(0xece4c4, 0.55); X.filt = noShadow(cyl(0.039, 0.043, 1, X.filtM, bu, 0, 0, 0, 36), 2); X.filt.visible = false;
  lathe([[0.012, 0.13], [0.0185, 0.13], [0.021, 0.152], [0.0135, 0.152]], M.rubber, bu, 0, 0, 0, 32); // cône en caoutchouc
  lathe([[0.0045, 0.13], [0.006, 0.13], [0.006, 0.158], [0.04, 0.162], [0.042, 0.215], [0.044, 0.218], [0.0395, 0.218], [0.0375, 0.168], [0, 0.168]], M.porc, bu, 0, 0, 0, 48);
  cyl(0.036, 0.036, 0.0012, std(0xffffff, 0.8), bu, 0, 0.1695, 0, 40); // papier filtre
  X.cakeM = std(0xf2e8c9, 0.85); X.cake = cyl(0.034, 0.035, 1, X.cakeM, bu, 0, 0, 0, 36); X.cake.visible = false;
  X.buchLiqM = liq(0xece4c4, 0.6); X.buchLiq = noShadow(cyl(0.036, 0.036, 1, X.buchLiqM, bu, 0, 0, 0, 36), 2); X.buchLiq.visible = false;
  wire([0.385, 0.126, 0.03], [0.39, 0.1, -0.5], M.hose, g, 0.06, 0.004);
  tool("buch", bu, [0, 0.24, 0]);

  // --- pissette d'eau glacée, verre de montre, spatule, étuve, bac à déchets, cahier
  const wb = new THREE.Group(); wb.position.set(0.47, 0, 0.13); g.add(wb);
  const ldpeT = new THREE.MeshPhysicalMaterial({ color: 0xf2f4f0, roughness: 0.45, transparent: true, opacity: 0.72, clearcoat: 0.3, depthWrite: false }), wBlue = std(0x1f6fc4, 0.42);
  noShadow(lathe([[0, 0], [0.027, 0], [0.031, 0.005], [0.031, 0.098], [0.029, 0.112], [0.017, 0.126], [0.0145, 0.138], [0, 0.138]], ldpeT, wb, 0, 0, 0, 56)); noShadow(cyl(0.0285, 0.0285, 0.095, liq(0xd9ecff, 0.28), wb, 0, 0.052, 0, 40)); knurlCap(wb, 0.0165, 0.022, wBlue, 0, 0.149, 0, 24);
  noShadow(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.16, 0], [0, 0.19, 0], [-0.018, 0.202, 0], [-0.045, 0.194, 0], [-0.06, 0.18, 0]].map(V3)), 40, 0.0028, 12, false), wBlue, wb));
  wrapLabel(0.0315, 0.05, wb, 0, 0.065, 0, [{ t: "EAU GLACÉE", b: true, s: 0.17 }, { t: "lavage du savon", s: 0.13 }], "#dfeefb");
  tool("pis", wb, [0, 0.17, 0]);
  X.arcW = noShadow(mesh(new THREE.BufferGeometry(), liq(0xd9ecff, 0.85), g), 3); X.arcW.visible = false;
  const vm = new THREE.Group(); vm.position.set(0.44, 0.0, -0.06); g.add(vm); X.vm = vm;
  const vmp = []; for (let i = 0; i <= 10; i++) { const r = 0.045 * i / 10; vmp.push([r, 0.002 + (r * r) / (2 * 0.12)]); } noShadow(lathe(vmp, M.glass, vm, 0, 0, 0, 48), 3); noShadow(mesh(new THREE.TorusGeometry(0.045, 0.0011, 6, 48), std(0xcfe0ee, 0.1, 0, { transparent: true, opacity: 0.9 }), vm, 0, 0.0105, 0), 3).rotation.x = Math.PI / 2;
  X.vmSoap = new THREE.Group(); vm.add(X.vmSoap); X.vmSoapM = std(0xf2e8c9, 0.85); for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28, r = Math.random() * 0.018; const s = sph(0.006 + Math.random() * 0.004, X.vmSoapM, X.vmSoap, Math.cos(a) * r, 0.006, Math.sin(a) * r); s.scale.set(1.2, 0.55, 1); } X.vmSoap.visible = false;
  tool("vm", vm, [0, 0.03, 0]);
  const spt = new THREE.Group(); spt.position.set(0.25, 0.005, 0.16); spt.rotation.y = 0.4; g.add(spt); X.spat = spt;
  cyl(0.003, 0.003, 0.11, M.steel, spt, 0, 0, 0, 16).rotation.z = Math.PI / 2; const bladeS = box(0.04, 0.0012, 0.013, M.chrome, spt, 0.07, 0, 0);
  X.spatSoap = sph(0.007, X.vmSoapM, spt, 0.072, 0.003, 0); X.spatSoap.scale.set(1.3, 0.45, 0.8); X.spatSoap.visible = false; bladeS.castShadow = true;
  tool("spat", spt, [0.03, 0.02, 0]);
  const et = new THREE.Group(); et.position.set(0.56, 0, -0.2); et.rotation.y = -0.35; g.add(et); X.etuve = et;
  rbox(0.2, 0.17, 0.18, 0.01, std(0xe9ecef, 0.4), et, 0, 0.088, 0); feet(et, 0.17, 0.15);
  rbox(0.15, 0.11, 0.004, 0.006, M.dark, et, -0.012, 0.09, 0.091); noShadow(box(0.12, 0.08, 0.002, M.glass, et, -0.012, 0.092, 0.094), 3);
  for (const yy of [0.072, 0.105]) box(0.11, 0.002, 0.14, M.steel, et, -0.012, yy, 0.01);
  rbox(0.03, 0.12, 0.004, 0.004, M.lcdBezel, et, 0.08, 0.09, 0.091); X.lcdE = lcd(0.024, 0.014, et, 0.08, 0.12, 0.0935, "#ff6b5a", "#140505"); X.lcdE.set("60", "°C");
  print(0.12, 0.009, et, -0.012, 0.155, 0.0905, [{ t: "ÉTUVE 60 °C", b: true, s: 0.9, c: "#2b3036" }]);
  tool("etuve", et, [0, 0.19, 0]);
  const bin = new THREE.Group(); bin.position.set(-0.62, 0, -0.38); g.add(bin);
  noShadow(lathe([[0, 0], [0.04, 0], [0.042, 0.003], [0.046, 0.088], [0.049, 0.09], [0.049, 0.094], [0.044, 0.094], [0.044, 0.09], [0.04, 0.004], [0, 0.004]], M.pp, bin, 0, 0, 0, 40));
  noShadow(mesh(new THREE.CylinderGeometry(0.0465, 0.044, 0.03, 40, 1, true, -1.2, 2.4), std(0xffffff, 0.6, 0, { map: canvasTex(512, 160, (x, w, h) => { x.fillStyle = "#f2b728"; x.fillRect(0, 0, w, h); x.fillStyle = "#111"; x.font = "bold 44px Arial"; x.textAlign = "center"; x.fillText("DÉCHETS", w / 2, 62); x.font = "bold 30px Arial"; x.fillText("basiques + organiques", w / 2, 108); x.fillRect(0, 140, w, 8); }) }), bin, 0, 0.06, 0));
  tool("bin", bin, [0, 0.105, 0]);
  const cah = rbox(0.17, 0.008, 0.23, 0.002, std(0x7a2a3a, 0.6), g, 0.64, 0.004, 0.06); cah.rotation.y = -0.1;
  print(0.155, 0.215, cah, 0, 0.0045, 0, [{ t: "TP · Synthèse d'un savon", b: true, s: 0.05, y: 0.08 }, { t: "oléine + 3 HO⁻ → glycérol + 3 oléate", s: 0.038, y: 0.17 }, { t: "n = m / M   (M = 884 g/mol)", s: 0.038, y: 0.25 }, { t: "m_max = 3·n·M(savon) (304 g/mol)", s: 0.036, y: 0.33 }, { t: "r = m(savon) / m_max", s: 0.038, y: 0.41 }, { t: "CCM : Rf = h(tache) / h(front)", s: 0.038, y: 0.49 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;

  // --- contrôle du produit par CCM : plaque de silice, cuve d'élution (dichlorométhane), cuve à diiode, capillaire
  const tk = new THREE.Group(); tk.position.set(-0.07, 0, 0.1); g.add(tk); X.tank = tk;
  noShadow(lathe([[0, 0], [0.031, 0], [0.032, 0.003], [0.032, 0.1], [0.0335, 0.102], [0.0305, 0.1], [0.0305, 0.003], [0, 0.003]], M.glass, tk, 0, 0, 0, 48), 3);
  noShadow(cyl(0.0302, 0.0302, 0.005, liq(0xf4f6f8, 0.45), tk, 0, 0.0055, 0, 36), 2); // éluant : 0,5 cm, sous la ligne de dépôt
  X.tankLid = noShadow(cyl(0.036, 0.036, 0.003, M.glass, tk, 0, 0.1035, 0, 40), 3);
  noShadow(mesh(new THREE.CylinderGeometry(0.0322, 0.0322, 0.024, 40, 1, true, -2.4, 1.75), std(0xffffff, 0.6, 0, { map: canvasTex(512, 200, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#3b6ea8"; c.fillRect(0, 0, w, 34); c.fillStyle = "#111"; c.textAlign = "center"; c.font = "bold 44px Arial"; c.fillText("Cuve d'élution", w / 2, 92); c.font = "30px Arial"; c.fillText("éluant : dichlorométhane", w / 2, 146); }) }), tk, 0, 0.07, 0));
  tool("cuve", tk, [0, 0.12, 0]);
  const ij = new THREE.Group(); ij.position.set(-0.03, 0, -0.03); g.add(ij); X.iodJ = ij;
  noShadow(lathe([[0, 0], [0.025, 0], [0.026, 0.004], [0.026, 0.075], [0.0275, 0.077], [0.0245, 0.075], [0.0245, 0.004], [0, 0.004]], M.glass, ij, 0, 0, 0, 40), 3);
  const iM = std(0x2b2236, 0.3, 0.6); for (let i = 0; i < 12; i++) { const s = box(0.004, 0.0015, 0.003, iM, ij, (Math.random() - 0.5) * 0.03, 0.005, (Math.random() - 0.5) * 0.03); s.rotation.y = Math.random() * 3; }
  noShadow(cyl(0.0242, 0.0242, 0.066, new THREE.MeshBasicMaterial({ color: 0x9a6a3a, transparent: true, opacity: 0.16, depthWrite: false }), ij, 0, 0.04, 0, 30), 2); // vapeurs de diiode
  X.iodLid = noShadow(cyl(0.03, 0.03, 0.003, M.glass, ij, 0, 0.0785, 0, 36), 3);
  noShadow(mesh(new THREE.CylinderGeometry(0.0262, 0.0262, 0.02, 40, 1, true, -2.6, 1.9), std(0xffffff, 0.6, 0, { map: canvasTex(512, 180, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#6b3f1f"; c.fillRect(0, 0, w, 30); c.fillStyle = "#111"; c.textAlign = "center"; c.font = "bold 44px Arial"; c.fillText("Cuve à diiode I₂", w / 2, 92); c.font = "28px Arial"; c.fillText("révélation", w / 2, 140); }) }), ij, 0, 0.045, 0));
  tool("iode", ij, [0, 0.095, 0]);
  X.plateC = document.createElement("canvas"); X.plateC.width = 128; X.plateC.height = 320; X.plateT = new THREE.CanvasTexture(X.plateC); X.plateT.encoding = THREE.sRGBEncoding; X.plateT.anisotropy = 8;
  const pl = new THREE.Group(); pl.position.set(0.0, 0.0025, 0.12); pl.rotation.set(-Math.PI / 2, 0, 0.15); g.add(pl); X.plate = pl;
  box(0.03, 0.075, 0.0012, std(0xd8dde2, 0.4, 0.4), pl, 0, 0.0375, -0.0004); const face = new THREE.Mesh(new THREE.PlaneGeometry(0.0296, 0.0746), new THREE.MeshStandardMaterial({ map: X.plateT, roughness: 0.9 })); face.position.set(0, 0.0375, 0.0003); pl.add(face);
  const fb = face.clone(); fb.rotation.y = Math.PI; fb.position.z = -0.0011; fb.material = std(0xf4f5f2, 0.9); pl.add(fb);
  tool("plaque", pl, [0, 0.05, 0.01]);
  const cp = new THREE.Group(); cp.position.set(-0.015, 0, 0.175); g.add(cp); X.capil = cp;
  noShadow(cyl(0.008, 0.008, 0.03, M.glass, cp, 0, 0.015, 0, 20, true), 3); const ct = noShadow(cyl(0.0008, 0.0008, 0.075, M.glass, cp, 0.002, 0.045, 0, 8), 3); ct.rotation.z = 0.08; X.capTip = ct;
  tool("capil", cp, [0, 0.09, 0]); const cz = cyl(0.014, 0.014, 0.09, new THREE.MeshBasicMaterial({ visible: false }), cp, 0, 0.045, 0, 10); cz.userData.tool = "capil";
  glassEdges(g);
}

/* ------------------------------------------------------------ état */
const ST = {};
function resetState(keepAttempt) { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; }
  const att = keepAttempt ? ST.attempts + 1 : 1;
  Object.assign(ST, {
    q: [], busy: false, guide: ST.guide === undefined ? true : ST.guide, attempts: att, ev: keepAttempt ? ST.ev : [], flags: {}, simT: 0, acc: ST.acc || 30,
    tare: 0, tareWith: null, mOilUsed: 0, onBal: null, bPos: "valet", mOil: 0, mOilRead: null, oilTare: false, Vs: 0, Ve: 0, ponce: 0, ep: { s: 0, e: 0 }, epFlow: null, oFlow: null,
    refr: "up", hose: null, water: false, heat: false, T: 20, x: 0, mix: 0, reflux: 0, heatMin: 0, bumps: 0, loss: 0, ethLost: 0, nextBump: 3, bumpT: 0, maxT: 20,
    poured: null, relg: { sale: { V: 100, soap: 0, oil: 0, imp: 0, liq: 0 }, dist: { V: 100, soap: 0, oil: 0, imp: 0, liq: 0 } }, cake: null, washes: 0, filtV: 0, vm: null, vmAt: "home", vmTare: false,
    dryMin: 0, mSoapRead: null, ccm: { dep: 0, f: 0, t: 0, inTank: false, over: 0, hf: null, hH: null, rev: false }, readWater: 0, wPour: 0, binPour: 0, pourArc: null, fall: null, ans: {}, ansK: {}, miss: 0, tblShown: false, cur: null,
  });
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); t.obj.scale.set(1, 1, 1); }
  for (const b of [X.oilB, X.sodB, X.ethB, X.ponceJ]) { const c = b.userData.cap, u = c.userData; if (u.off && u.par) { u.par.attach(c); c.position.copy(u.p); c.rotation.copy(u.r); u.off = false; } }
  X.funnel.visible = false; X.fall.visible = false; X.arcPour.visible = false; X.arcW.visible = false; X.sinkStream.visible = false; X.flowIn.visible = false; X.bigBub.visible = false;
  X.ponceIn.children.forEach((p) => (p.visible = false)); X.cake.visible = false; X.buchLiq.visible = false; X.filt.visible = false; X.vmSoap.visible = false; X.spatSoap.visible = false;
  for (const b of [X.bkSale, X.bkDist]) { b.userData.flakes.children.forEach((f) => (f.visible = false)); b.userData.foam.visible = false; setCol(b.userData.liqM, b === X.bkSale ? COL.saltW : "#edf4fa"); b.userData.liqM.opacity = 0.42; }
  X.tankLid.position.set(0, 0.1035, 0); X.iodLid.position.set(0, 0.0785, 0); drawPlate();
  X.hoseG.clear(); X.heatLed.material.emissiveIntensity = 0.05; X.mantleM.emissiveIntensity = 0; X.lcdH.set("--:--", ""); X.lcdB.set("0,00", "g"); X.faucetH.rotation.set(0, 0, 0);
  if (!keepAttempt) $("#events").innerHTML = ""; $("#btnEval").hidden = true; const sp = $("#btnSpeed"); if (sp) sp.textContent = "⏩ ×" + ST.acc;
  if (typeof renderTable === "function") renderTable();
}
/* chimie : quantités, avancement */
const nOil = () => ST.mOil / M_OLE, nOH = () => (ST.Vs / 1000) * C_OH;
const xMax = () => (nOil() > 0 ? Math.min(1, nOH() / (3 * nOil())) : 0);
const soapMax = (m) => (3 * m * M_SAV) / M_OLE; // masse maximale de savon pour m g d'huile
const soapNow = () => ST.x * soapMax(ST.mOil) * (1 - ST.loss);
const Tb = () => (ST.Ve > 2 ? 82 : 103);
const Vball = () => ST.mOil / RHO_OIL + ST.Vs + ST.Ve;
const ballMass = () => M_BALLON + ST.mOil + ST.Vs * 1.33 + ST.Ve * 0.79 + ST.ponce * 0.05;
const vmContent = () => (ST.vm ? ST.vm.soap + ST.vm.oil + ST.vm.imp + ST.vm.water : 0);
const massOn = (k) => (k === "ballon" ? ballMass() : k === "vm" ? M_VM + vmContent() : 0);
const shown = () => massOn(ST.onBal) - ST.tare;
const coolOK = () => ST.T < 45;

const WHY = {
  tare: `<p>On pose le récipient <b>vide</b> sur le plateau et on appuie sur TARE : l'afficheur revient à 0,00 g. Ce qu'on ajoute ensuite est pesé seul. TARE avec du produit dedans ferait « disparaître » cette masse.</p>`,
  noTare: `<p>Sans tare, l'afficheur indique la masse du ballon et de son valet (≈ 112 g) <b>en plus</b> de l'huile. La masse lue n'est pas celle de l'huile : la quantité n = m/M serait fausse.</p>`,
  oil: `<p>L'huile d'olive est surtout formée d'<b>oléine</b>, le triester du glycérol et de l'acide oléique : (C₁₇H₃₃COO)₃C₃H₅, M = 884 g/mol. C'est le <b>réactif limitant</b> : on la pèse précisément.</p><p class="eq">n(oléine) = m / M ≈ 10 / 884 ≈ 1,13·10⁻² mol</p>`,
  ballon: `<p>Le ballon à fond rond se chauffe uniformément dans le chauffe-ballon et supporte l'ébullition. Il repose sur un valet de liège quand il n'est pas dans le montage.</p>`,
  soude: `<p>La soude apporte les ions <b>HO⁻</b> qui coupent les trois liaisons ester : c'est une <b>hydrolyse basique</b> (saponification). 20 mL à 10 mol/L = 0,20 mol de HO⁻, bien plus que 3 × 0,0113 = 0,034 mol : la soude est en excès, toute l'huile peut réagir.</p><p class="eq">(C₁₇H₃₃COO)₃C₃H₅ + 3 HO⁻ → C₃H₅(OH)₃ + 3 C₁₇H₃₃COO⁻</p>`,
  lowSoude: `<p>Trop peu de soude : n(HO⁻) &lt; 3·n(oléine). La soude devient le réactif limitant et une partie de l'huile ne peut pas réagir, même après un long chauffage.</p>`,
  eth: `<p>L'huile et la soude aqueuse ne se mélangent pas : la réaction ne se fait qu'à leur surface de contact, très lentement. L'<b>éthanol</b> dissout les deux : c'est un <b>solvant commun</b>, le mélange devient homogène et la réaction est beaucoup plus rapide.</p>`,
  noEth: `<p>Sans éthanol, l'huile reste en couche au-dessus de la soude : deux phases, peu de contact, la saponification avance environ 8 fois moins vite. Après 30 min, une bonne partie de l'huile n'a pas réagi.</p>`,
  ep: `<p>L'éprouvette graduée mesure un volume à ±0,5 mL : c'est suffisant pour un réactif en excès (soude) ou un solvant (éthanol). On lit le bas du ménisque, l'œil à sa hauteur.</p>`,
  ponce: `<p>Les grains de <b>pierre ponce</b> sont poreux : l'air qu'ils contiennent fait naître de petites bulles régulières. Ils <b>régulent l'ébullition</b> et évitent les soubresauts (grosses bulles brutales qui projettent le liquide).</p>`,
  bump: `<p><b>Soubresaut</b> : sans pierre ponce, le liquide surchauffe puis bout d'un coup. Une grosse bulle projette du mélange dans le réfrigérant et hors du ballon : perte de matière, et danger (soude chaude).</p>`,
  refr: `<p>Le <b>réfrigérant à boules</b> condense les vapeurs (éthanol, eau) qui retombent goutte à goutte dans le ballon : c'est le <b>chauffage à reflux</b>. On chauffe à l'ébullition, donc plus vite, <b>sans perdre</b> de réactif ni de solvant. Le haut du réfrigérant reste <b>ouvert</b> (jamais de bouchon : surpression).</p>`,
  hose: `<p>L'eau froide entre par le <b>bas</b> du réfrigérant et sort par le <b>haut</b> : le manchon se remplit entièrement, sans bulle d'air, et l'eau la plus froide rencontre les vapeurs les plus refroidies (contre-courant).</p>`,
  hoseHaut: `<p>Eau branchée à l'envers (entrée en haut) : elle coule le long de la paroi et ressort par le bas sans remplir le manchon. Le réfrigérant refroidit mal : une partie des vapeurs d'éthanol s'échappe par le haut.</p>`,
  noWater: `<p>Chauffage sans eau dans le réfrigérant : les vapeurs ne sont pas condensées et s'échappent par le haut. On perd l'éthanol (le mélange se sépare de nouveau) et les vapeurs d'éthanol sont <b>inflammables</b>.</p>`,
  noRefr: `<p>Ballon chauffé à l'ébullition sans réfrigérant : solvant et vapeurs partent dans la salle. C'est tout l'intérêt du montage à reflux d'éviter cette perte.</p>`,
  heat: `<p>Le chauffe-ballon porte le mélange à l'ébullition (≈ 82 °C avec l'éthanol). La température est un <b>facteur cinétique</b> : à 82 °C la saponification est environ 80 fois plus rapide qu'à 20 °C. Ici le temps est <b>accéléré</b> (bouton ⏩ en haut).</p>`,
  heatEmpty: `<p>Chauffe-ballon allumé sans ballon (ou ballon vide) : le tissu chauffant monte en température à vide. On l'allume seulement quand le ballon est en place, avec son contenu.</p>`,
  reflux: `<p>Pendant le reflux, l'anneau de condensation reste dans le bas du réfrigérant et des gouttes retombent dans le ballon. Il faut ≈ 30 min pour que presque toute l'huile ait réagi (la réaction est lente même à chaud).</p>`,
  short: `<p>Chauffage trop court : la transformation n'est pas terminée, il reste de l'huile qui n'a pas réagi. Le savon obtenu est gras et le rendement baisse.</p>`,
  stop: `<p>On arrête le chauffage et on <b>laisse l'eau circuler</b> pendant le refroidissement : les vapeurs continuent de se condenser.</p>`,
  cool: `<p>On attend que le ballon soit tiède (&lt; 45 °C) avant de démonter : sinon les vapeurs chaudes d'éthanol s'échappent et le mélange basique chaud peut éclabousser.</p>`,
  openHot: `<p>Réfrigérant retiré alors que le mélange est encore chaud : vapeurs d'éthanol (inflammables) dans la salle et perte de solvant.</p>`,
  hotPour: `<p>Mélange versé encore chaud : projections de soude chaude possibles et une partie du savon reste dissoute dans l'eau tiède.</p>`,
  relg: `<p><b>Relargage</b> : le savon est assez soluble dans l'eau mais <b>très peu dans l'eau salée</b>. Les ions Na⁺ et Cl⁻ s'entourent de molécules d'eau, qui ne sont plus disponibles pour dissoudre le savon : il précipite en grumeaux blanc crème qui flottent. Le glycérol et l'excès de soude restent dans l'eau.</p>`,
  dist: `<p>Dans l'eau distillée, le savon (carboxylate de sodium) <b>reste dissous</b> : on voit de la mousse, mais presque pas de précipité. C'est pour cela qu'on relargue dans une solution <b>saturée</b> de chlorure de sodium.</p>`,
  buch: `<p>La filtration <b>sous vide</b> (Büchner + fiole à vide + trompe à eau) est rapide et essore bien le solide. Le filtrat contient l'eau salée, le glycérol et l'excès de soude.</p>`,
  wash: `<p>On lave le savon sur le filtre avec un peu d'<b>eau glacée</b> : elle entraîne la soude, le sel et le glycérol, sans dissoudre beaucoup de savon (froid = moins soluble). Non lavé, le savon reste <b>caustique</b> et sa masse est faussée.</p>`,
  noWash: `<p>Savon non lavé : il contient encore de la soude, du sel et du glycérol. Sa masse est trop grande (rendement surestimé) et il est irritant pour la peau.</p>`,
  vm: `<p>On récupère le savon avec la spatule sur un verre de montre, taré au préalable, pour le sécher puis le peser.</p>`,
  dry: `<p>L'étuve à 60 °C évapore l'eau qui imbibe le savon (≈ 1 h, ici accéléré). On pèse le <b>savon sec</b> : l'eau fausserait la masse.</p>`,
  wet: `<p>Savon pesé humide : l'eau qu'il contient est comptée comme du savon. Le rendement calculé est trop grand, parfois plus de 100 %.</p>`,
  weigh: `<p>La masse lue (verre de montre taré) est celle du savon obtenu.</p>`,
  yield: `<p class="eq">n(oléine) = m(huile) / 884 ; m_max = 3·n(oléine)·304 ; r = m(savon) / m_max</p><p>Le rendement est inférieur à 100 % : transformation pas tout à fait terminée, savon resté dissous dans l'eau, pertes au transfert et au lavage.</p>`,
  calc: `<p>Reprends la formule : n = m/M en mmol (×1000), m_max = 3·n·304 en g, r = m/m_max en %. Arrondis comme demandé.</p>`,
  ccm: `<p>La <b>chromatographie sur couche mince</b> contrôle la pureté du produit synthétisé. Sur la silice (phase fixe, polaire), l'éluant (phase mobile) entraîne d'autant plus loin une espèce qu'elle est peu polaire. On compare le produit (S) à une référence (H : l'huile de départ).</p><p class="eq">Rf = h(tache) / h(front de l'éluant)</p>`,
  ccmRev: `<p>L'oléine et l'oléate sont incolores : on les <b>révèle</b> aux vapeurs de diiode, qui se fixent sur les doubles liaisons C=C (taches brunes). Le savon (ionique) reste sur la ligne de dépôt (Rf ≈ 0). Si la colonne S montre aussi une tache à la hauteur de l'huile, le savon contient de l'<b>huile non saponifiée</b> : la réaction n'était pas terminée.</p>`,
  ccmTop: `<p>Le front de l'éluant a atteint le haut de la plaque : on ne connaît plus la distance parcourue par l'éluant, et les taches ont continué de monter. Le Rf calculé est faux. On sort la plaque quand le front est à ≈ 1 cm du haut et on le marque aussitôt au crayon.</p>`,
  ccmLow: `<p>Plaque sortie trop tôt : l'éluant a peu monté, les taches sont proches et le Rf est imprécis.</p>`,
  ccmEarly: `<p>Révéler avant l'élution ne sépare rien : toutes les taches restent sur la ligne de dépôt.</p>`,
  ccmSpots: `<p>Lis la colonne S : une seule tache sur la ligne de dépôt = savon pur ; une deuxième tache à la hauteur de l'huile H = savon contenant de l'huile non saponifiée.</p>`,
  bin: `<p>Les mélanges basiques et organiques vont au bidon de récupération, jamais à l'évier. On rince la verrerie avant un nouvel essai.</p>`,
};
const TOOL_HELP = [
  ["Balance de précision (0,01 g)", "TARE avec le récipient vide sur le plateau, puis verser. Sert à peser l'huile (dans le ballon) et le savon sec (sur le verre de montre)."],
  ["Huile d'olive", "≈ oléine, M = 884 g/mol. Verser en maintenant jusqu'à ≈ 10 g, puis ajuster goutte à goutte."],
  ["Soude 10 mol/L", "Corrosive. Mesurer 20 mL à l'éprouvette, verser dans le ballon par l'entonnoir."],
  ["Éthanol", "Solvant commun de l'huile et de la soude. 20 mL à l'éprouvette. Inflammable : jamais de flamme, toujours sous reflux."],
  ["Éprouvette graduée 25 mL", "Remplir en maintenant, lire le bas du ménisque, verser dans le ballon."],
  ["Ballon 250 mL", "Sur son valet, sur la balance ou dans le chauffe-ballon. Contient le mélange réactionnel."],
  ["Pierre ponce", "2 à 3 grains avant de chauffer : ébullition régulière, pas de soubresaut."],
  ["Réfrigérant à boules", "Se descend sur le ballon ; eau : entrée en bas, sortie en haut ; haut toujours ouvert."],
  ["Robinet d'eau", "Fait circuler l'eau froide dans le réfrigérant pendant tout le chauffage et le refroidissement."],
  ["Chauffe-ballon", "Porte le mélange à l'ébullition ; l'afficheur indique la durée de chauffage. Éteindre puis laisser refroidir."],
  ["Bécher d'eau salée saturée", "Relargage : on y verse le mélange refroidi, le savon précipite."],
  ["Bécher d'eau distillée", "Pour comparer : le savon y reste dissous (mousse)."],
  ["Büchner et fiole à vide", "Filtration sous vide du savon ; le filtrat garde glycérol, sel et soude."],
  ["Pissette d'eau glacée", "Laver le savon sur le filtre."],
  ["Verre de montre, spatule, étuve", "Récupérer, sécher à 60 °C, puis peser le savon sec."],
  ["Bac à déchets", "Tout vider pour recommencer un essai."],
  ["CCM : plaque, capillaire, cuves", "Dépôts H (huile) et S (savon) sur la ligne à 1 cm ; élution dans la cuve fermée ; sortir avant que le front atteigne le haut et le marquer ; révéler au diiode ; Rf = h(tache) / h(front)."],
];
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${clk(ST.simT)}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3200); }

const CAMS = {
  wide: { p: [0.0, 0.78, 1.08], t: [0.0, 0.2, -0.14] }, bal: { p: [-0.3, 0.36, 0.28], t: [-0.44, 0.1, -0.18] }, fl: { p: [-0.3, 0.38, 0.6], t: [-0.42, 0.08, 0.08] },
  ep: { p: [-0.06, 0.32, 0.45], t: [-0.19, 0.11, 0.1] }, mont: { p: [0.36, 0.52, 0.42], t: [0.02, 0.26, -0.22] }, ball: { p: [0.16, 0.26, 0.12], t: [0.02, 0.12, -0.22] },
  cond: { p: [0.36, 0.58, 0.26], t: [0.08, 0.34, -0.26] }, relg: { p: [0.24, 0.36, 0.5], t: [0.12, 0.07, 0.06] }, buch: { p: [0.47, 0.5, 0.27], t: [0.35, 0.17, 0.03] },
  vm: { p: [0.6, 0.34, 0.36], t: [0.46, 0.06, -0.08] }, ccm: { p: [-0.02, 0.3, 0.42], t: [-0.04, 0.05, 0.06] }, tank: () => { const t = X.tank.position; return { p: [t.x, 0.085, t.z + 0.15], t: [t.x, 0.043, t.z] }; }, plate: () => { const c = gpos(X.plate, [0, 0.0375, 0]); const f = innerWidth / innerHeight < 1.4 ? 1.7 : 1.4; return { p: [c.x, c.y + 0.088 * f, c.z + 0.036 * f], t: [c.x, c.y, c.z - 0.002] }; }, // écran étroit : plus de recul pour laisser la place à la légende etu: { p: [0.62, 0.38, 0.34], t: [0.54, 0.1, -0.18] }, bin: { p: [-0.42, 0.4, 0.2], t: [-0.6, 0.06, -0.34] },
};
let camFocus = null, camBusy = false;
const look = (k) => { camFocus = k; const c = CAMS[k]; focusCam(typeof c === "function" ? c() : c); };
/* produit utilisé : la caméra montre d'abord son étiquette (nom lisible), puis le versement en entier (flacon + récipient) */
const CAM_FIX = new Set(["@lbl", "@pour", "plate", "tank"]); // vues fixes : la caméra ne suit pas l'objet qui bouge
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
const camPour = (N, k = 1) => ({ p: [N.x - 0.01, N.y + 0.12 - 0.07 * (k - 1), N.z + 0.44 * k], t: [N.x - 0.045, N.y - 0.03 - 0.07 * (k - 1), N.z] }); // k > 1 : recule pour voir aussi le bas (éprouvette)
function showProduct(obj, after, trigger, side, up, wait = 0.9) { CAMS["@lbl"] = camLabel(obj, side, up); look("@lbl"); if (wait > 0) ST.q.push({ obj: new THREE.Object3D(), to: [0, 0, 0], dur: wait, up: 0 }); ST.camNext = after ? { obj: trigger || obj, cam: after } : null; }
function lookPour(N) { CAMS["@pour"] = camPour(N); look("@pour"); }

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
function cadrages() { const m = X.lcdC || X.lcdPH; if (m) CAMS.scr = frameScreen(m); }
function focusTool(name) {
  /*resultat*/ if (ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && !ST.demo) { STEP.quiet = performance.now() + 4000; look(RESVIEW[name]); return; } // expérience finie : résultat légendé
  if (!name || ST.demo || !TOOLS[name]) return;
  STEP.quiet = performance.now() + 1500; const s = allSteps().slice(0, -1).find((g) => g.on === name && g.cam && CAMS[g.cam]); if (s) { look(s.cam); return; }
  CAMS.__obj = frameOf(TOOLS[name].obj); look("__obj");
}

/* ------------------------------------------------------------ guide : prochaine étape conseillée, calculée depuis l'état */
function suggestAll() {
  const mounted = ST.refr === "on", inHeat = ST.bPos === "heat", startedHeat = ST.heatMin > 0;
  if (!ST.poured) {
    if (ST.mOil < 9.5 && !startedHeat) {
      if (ST.onBal !== "ballon") __step({ on: "ballon", k: "Ballon", t: "Pose le ballon vide (sur son valet) sur la balance.", why: "ballon", cam: "bal" });
      if (ST.tareWith !== "ballon" && ST.mOil < 0.05) __step({ on: "tare", k: "Balance", t: "Appuie sur TARE : l'afficheur doit indiquer 0,00 g avec le ballon vide.", why: "tare", cam: "bal", v: g2(shown()) + " g" });
      __step({ on: "huile", k: "Huile d'olive", t: "Verse environ 10 g d'huile d'olive dans le ballon (maintiens le bouton), puis ajuste goutte à goutte.", why: "oil", cam: "bal", v: g2(shown()) + " g" });
    }
    if (!inHeat && !startedHeat) __step({ on: "ballon", k: "Ballon", t: "Place le ballon dans le chauffe-ballon, sous le réfrigérant.", why: "ballon", cam: "mont" });
    if (ST.Vs < 19 && !mounted && !startedHeat) {
      if (ST.ep.s + ST.Vs < 19.5 || ST.ep.e > 0.5) __step({ on: "soude", k: "Soude", t: "Mesure 20 mL de soude à 10 mol/L dans l'éprouvette (maintiens), lis le bas du ménisque.", why: "soude", cam: "ep", v: g1(ST.ep.s + ST.ep.e) + " mL" });
      __step({ on: "ep", k: "Éprouvette", t: "Verse l'éprouvette de soude dans le ballon (par l'entonnoir).", why: "soude", cam: "mont" });
    }
    if (ST.Ve < 19 && !mounted && !startedHeat) {
      if (ST.ep.e + ST.Ve < 19.5 || ST.ep.s > 0.5) __step({ on: "ethanol", k: "Éthanol", t: "Mesure 20 mL d'éthanol dans l'éprouvette (maintiens).", why: "eth", cam: "ep", v: g1(ST.ep.s + ST.ep.e) + " mL" });
      __step({ on: "ep", k: "Éprouvette", t: "Verse l'éthanol dans le ballon : il sert de solvant commun à l'huile et à la soude.", why: "eth", cam: "mont" });
    }
    if (!ST.ponce && !mounted && !startedHeat) __step({ on: "ponce", k: "Pierre ponce", t: "Ajoute 2 à 3 grains de pierre ponce dans le ballon.", why: "ponce", cam: "ball" });
    if (ST.reflux < 30 && !ST.flags.cooling) {
      if (!mounted) __step({ on: "refr", k: "Réfrigérant", t: "Descends le réfrigérant à boules et ajuste-le sur le col du ballon.", why: "refr", cam: "mont" });
      if (!ST.hose) __step({ on: "refr", k: "Eau", t: "Branche les tuyaux d'eau : entrée en bas, sortie en haut.", why: "hose", cam: "cond" });
      if (!ST.water) __step({ on: "eau", k: "Robinet", t: "Ouvre le robinet : l'eau froide doit circuler dans le réfrigérant.", why: "hose", cam: "cond" });
      if (!ST.heat) __step({ on: "chauffe", k: "Chauffe-ballon", t: "Allume le chauffe-ballon : on porte le mélange à ébullition douce.", why: "heat", cam: "mont" });
      __step({ on: "chauffe", k: "Reflux", t: ST.T < Tb() - 1 ? "Le mélange chauffe… attends l'ébullition (bulles, gouttes qui retombent du réfrigérant)." : "Ébullition douce et reflux : laisse chauffer 30 min (temps accéléré, ⏩ en haut).", why: "reflux", cam: "ball", v: "reflux " + Math.floor(ST.reflux) + " min · " + Math.round(ST.T) + " °C" });
    }
    if (ST.heat) __step({ on: "chauffe", k: "Chauffe-ballon", t: "30 min de reflux : éteins le chauffage (l'eau continue de couler).", why: "stop", cam: "mont", v: "reflux " + Math.floor(ST.reflux) + " min" });
    if (!coolOK()) __step({ on: "chauffe", k: "Refroidir", t: "Laisse refroidir le ballon sous le réfrigérant, eau ouverte, jusqu'à moins de 45 °C.", why: "cool", cam: "ball", v: Math.round(ST.T) + " °C" });
    if (ST.water) __step({ on: "eau", k: "Robinet", t: "Ballon tiède : ferme l'eau.", why: "cool", cam: "cond" });
    if (mounted) __step({ on: "refr", k: "Réfrigérant", t: "Remonte le réfrigérant pour libérer le ballon.", why: "cool", cam: "mont" });
    __step({ on: "sale", k: "Relargage", t: "Verse le contenu du ballon dans le bécher d'eau salée saturée et observe.", why: "relg", cam: "relg" });
  }
  if (!ST.cake && !ST.vm) __step({ on: ST.poured === "dist" ? "dist" : "sale", k: "Filtration", t: "Filtre le mélange sur le Büchner (filtration sous vide).", why: "buch", cam: "buch" });
  if (ST.cake && !ST.washes) __step({ on: "pis", k: "Lavage", t: "Lave le savon sur le filtre avec un peu d'eau glacée.", why: "wash", cam: "buch" });
  if (!ST.vm || vmContent() < 0.01) {
    if (!ST.vmTare) {
      if (ST.onBal !== "vm") __step({ on: "vm", k: "Verre de montre", t: "Pose le verre de montre vide sur la balance.", why: "tare", cam: "bal" });
      __step({ on: "tare", k: "Balance", t: "Appuie sur TARE avec le verre de montre vide.", why: "tare", cam: "bal", v: g2(shown()) + " g" });
    }
    __step({ on: "vm", k: "Spatule", t: "Récupère le savon du filtre sur le verre de montre (spatule).", why: "vm", cam: "buch" });
  }
  if (ST.vm && ST.vm.water > 0.05 * ST.vm.soap) __step({ on: "vm", k: "Étuve", t: "Sèche le savon à l'étuve à 60 °C (≈ 1 h, accéléré).", why: "dry", cam: "etu" });
  if (ST.mSoapRead == null) __step({ on: "vm", k: "Pesée", t: "Pèse le savon sec sur la balance tarée.", why: "weigh", cam: "bal", v: ST.onBal === "vm" ? g2(shown()) + " g" : "" });
  if (ST.cake || ST.vm) {
    const C = ST.ccm;
    if (!C.dep) __step({ on: "plaque", k: "CCM", t: "Contrôle le savon par CCM : dépose H (huile d'olive) et S (savon) sur la ligne de dépôt.", why: "ccm", cam: "plate" });
    if (C.hf == null && !C.inTank) __step({ on: "cuve", k: "Élution", t: "Place la plaque dans la cuve d'élution fermée.", why: "ccm", cam: "ccm" });
    if (C.inTank) __step({ on: "cuve", k: "Élution", t: "L'éluant monte : sors la plaque avant qu'il atteigne le haut, et marque le front.", why: "ccmTop", cam: "tank", v: "front " + g1(ccmD()) + " cm" });
    if (!C.rev) __step({ on: "iode", k: "Révélation", t: "Révèle la plaque aux vapeurs de diiode.", why: "ccmRev", cam: "ccm" });
  }
  const d = rowData(); if (["n", "mm", "r", "rf", "sp"].some((f) => ST.ans[f] == null)) __step({ on: "tare", k: "Calculs", t: "Ouvre « Mesures » et calcule n(huile), m_max puis le rendement r.", why: "yield", cam: null, v: d.r != null ? "" : "" });
  __step({ on: "vm", k: "Bilan", t: "Clique sur Évaluer pour comparer ton rendement au savon réellement obtenu.", why: "yield", cam: "vm" });
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !(ST.mSoapRead != null || ST.poured);
  const key = g.on + g.t.slice(0, 24); if (key === lastKey) return; lastKey = key;
  el.querySelector(".n").textContent = "Guide"; el.querySelector(".k").textContent = g.k; el.querySelector(".t").textContent = g.t; el.querySelector(".h").textContent = g.h || "";
  const camHeld = (CAM_FIX.has(camFocus) && (isBusy() || ST.camNext)) || (camFocus === "plate" && ST.ccm.rev); // vue produit en cours, ou plaque légendée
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
const isBusy = () => ST.busy || ST.q.length > 0 || !!ST.oFlow || !!ST.epFlow || ST.wPour > 0;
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
const neckTop = () => gpos(X.ballon, [0, 0.14, 0]);
const pose = (tx, ty, th, len) => [tx + len * Math.sin(th), ty - len * Math.cos(th)]; // origine d'un récipient incliné de th (rotation z) dont le goulot (0, len) doit être en (tx, ty)
const ballonFree = () => ST.refr !== "on";

/* ------------------------------------------------------------ actions : ballon */
const posOf = (k) => (k === "bal" ? P_BAL : k === "heat" ? P_HEAT : P_VALET);
function moveBallon(to) {
  if (isBusy()) return busyToast(); if (ST.bPos === to) return; if (!ballonFree()) return toast("Le réfrigérant est fixé sur le ballon : remonte-le d'abord.");
  if (to === "bal" && ST.onBal && ST.onBal !== "ballon") return toast("Le plateau de la balance est occupé (verre de montre).");
  if (ST.bPos === "heat" && !coolOK()) { once("hotMove", "warn", "Ballon chaud sorti du chauffe-ballon (" + Math.round(ST.T) + " °C) : attention aux brûlures.", "cool"); }
  const from = ST.bPos, b = X.ballon, p1 = posOf(to), lift = 0.2;
  look(to === "heat" ? "mont" : to === "bal" ? "bal" : "fl");
  go(b, [
    { pre: () => { ST.bPos = "move"; if (from === "bal") ST.onBal = null; X.neckClamp.visible = false; X.bValet.visible = from === "bal" || from === "valet"; if (from === "valet") X.valet.visible = false; }, to: () => [b.position.x, lift, b.position.z + (from === "heat" ? 0.16 : 0)], dur: 0.7, up: 0 },
    { to: [p1[0], lift, p1[2] + (to === "heat" ? 0.16 : 0)], dur: 1.0, up: 0.03, at: () => { X.bValet.visible = to === "bal"; X.valet.visible = to !== "bal"; } },
    { to: [p1[0], lift, p1[2]], dur: to === "heat" ? 0.6 : 0.01, up: 0 },
    { to: p1, dur: 0.7, up: 0, at: () => { ST.bPos = to; if (to === "bal") ST.onBal = "ballon"; X.neckClamp.visible = to === "heat"; log("info", to === "bal" ? "Ballon posé (avec son valet) sur la balance : " + g2(shown()) + " g affichés." : to === "heat" ? "Ballon placé dans le chauffe-ballon et pincé par le col." : "Ballon reposé sur son valet de liège.", to === "bal" ? "tare" : "ballon"); } },
  ]);
}
function doTare() {
  look("bal"); ST.tare = massOn(ST.onBal); ST.tareWith = ST.onBal;
  if (ST.onBal === "ballon") { if (ST.mOil > 0.02) log("warn", "TARE appuyée avec " + g2(ST.mOil) + " g d'huile déjà dans le ballon : cette huile ne sera plus affichée.", "tare"); else { ST.oilTare = true; log("good", "Balance tarée avec le ballon vide : 0,00 g.", "tare"); } }
  else if (ST.onBal === "vm") { if (vmContent() > 0.01) log("warn", "TARE appuyée avec du savon sur le verre de montre.", "tare"); else { ST.vmTare = true; log("good", "Balance tarée avec le verre de montre vide : 0,00 g.", "tare"); } }
  else log("info", "Balance tarée à vide : 0,00 g.", "tare");
  toast("Balance tarée.", "good");
}
/* huile : versement maintenu (≈ 2 g/s, huile visqueuse) au-dessus du ballon */
function startOil() {
  const F0 = ST.oFlow; if (F0) { if (!F0.back) { F0.on = true; F0.short = null; F0.idle = 0; L.ctl.enabled = false; } else busyToast(); return; }
  if (isBusy()) return busyToast(); if (!ballonFree()) return toast("Le réfrigérant bouche le col : verse l'huile avant de monter le réfrigérant.");
  if (ST.heatMin > 0) return toast("Le mélange a déjà été chauffé : vide le ballon pour un nouvel essai.");
  const j = X.oilB, nt = neckTop(); L.ctl.enabled = false; showProduct(j, camPour(nt), null, null, 0.55, 0); toast("Le flacon s'ouvre et se penche : garde le bouton appuyé, l'huile coule dans le ballon.");
  ST.oFlow = { on: true, ready: false, back: false, idle: 0, m0: ST.mOil };
  capOff(j.userData.cap, [j.position.x + 0.06, 0.009, j.position.z + 0.04]);
  const o = pose(nt.x - 0.004, nt.y + 0.035, -1.95, 0.136);
  go(j, [{ to: [o[0] - 0.02, o[1] + 0.06, nt.z], dur: 0.8, up: 0.06 }, { to: [o[0], o[1], nt.z], rot: [0, 0, -1.95], dur: 0.6, up: 0, at: () => { if (ST.oFlow) ST.oFlow.ready = true; } }]);
}
function stopOil() { const F = ST.oFlow; if (!F || !F.on) return; if (!F.ready) { F.short = 1.2; return; } F.on = false; F.idle = 1.4; L.ctl.enabled = true; if (ST.mOil - F.m0 > 0.01) { log("info", "Huile d'olive versée : +" + g2(ST.mOil - F.m0) + " g dans le ballon" + (ST.onBal === "ballon" ? ". Balance : " + g2(shown()) + " g." : " (ballon hors de la balance : masse non lue)."), "oil"); F.m0 = ST.mOil; noteOil(); } }
function oilBack() { const F = ST.oFlow, j = X.oilB; F.back = true; go(j, [Object.assign(homeOf("huile"), { dur: 0.9, up: 0.06, at: () => { ST.oFlow = null; } })]); capOn(j.userData.cap); }
function oilDrops() {
  if (isBusy()) return busyToast(); if (!ballonFree()) return toast("Le réfrigérant bouche le col."); if (ST.heatMin > 0) return toast("Le mélange a déjà été chauffé.");
  const j = X.oilB, nt = neckTop(), m = 0.18 + Math.random() * 0.14; showProduct(j, camPour(nt));
  capOff(j.userData.cap, [j.position.x + 0.06, 0.009, j.position.z + 0.04]);
  const o = pose(nt.x - 0.004, nt.y + 0.035, -1.85, 0.136);
  go(j, [{ to: [o[0] - 0.02, o[1] + 0.06, nt.z], dur: 0.8, up: 0.06 }, { to: [o[0], o[1], nt.z], rot: [0, 0, -1.85], dur: 0.6, up: 0, at: () => { ST.pourArc = { k: "oil", t: 0.5 }; } }, { to: [o[0], o[1], nt.z], dur: 0.6, up: 0, at: () => { ST.mOil += m; log("info", "Quelques gouttes d'huile : +" + g2(m) + " g" + (ST.onBal === "ballon" ? " (balance : " + g2(shown()) + " g)." : "."), "oil"); noteOil(); } }, Object.assign(homeOf("huile"), { dur: 0.9, up: 0.06 })]);
  capOn(j.userData.cap);
}
function noteOil() { if (ST.onBal === "ballon") { ST.mOilRead = +shown().toFixed(2); if (ST.tareWith !== "ballon" || !ST.oilTare) once("noTare", "warn", "Huile pesée sans avoir taré la balance avec le ballon vide : l'afficheur compte aussi le ballon.", "noTare"); renderTable(); } }
/* soude et éthanol : remplissage maintenu de l'éprouvette (≈ 4 mL/s), puis versement dans le ballon */
function startEp(kind) {
  const F0 = ST.epFlow; if (F0) { if (F0.kind === kind && !F0.back) { F0.on = true; F0.short = null; F0.idle = 0; L.ctl.enabled = false; } else busyToast(); return; }
  if (isBusy()) return busyToast(); if (ST.ep.s + ST.ep.e >= 25) return toast("L'éprouvette est pleine (25 mL) : verse-la d'abord.");
  const j = kind === "s" ? X.sodB : X.ethB, e = X.ep.position; L.ctl.enabled = false; showProduct(j, camPour(gpos(X.ep, [0, 0.212, 0]), 1.3), null, null, 0.55, 0); toast("Le flacon s'ouvre et se penche : garde le bouton appuyé pour remplir l'éprouvette.");
  ST.epFlow = { kind, on: true, ready: false, back: false, idle: 0, v0: ST.ep[kind] };
  capOff(j.userData.cap, [j.position.x + 0.055, 0.009, j.position.z + 0.045]);
  const o = pose(e.x - 0.003, 0.25, -1.85, 0.136);
  go(j, [{ to: [o[0] - 0.02, o[1] + 0.06, e.z], dur: 0.8, up: 0.06 }, { to: [o[0], o[1], e.z], rot: [0, 0, -1.85], dur: 0.6, up: 0, at: () => { if (ST.epFlow) ST.epFlow.ready = true; } }]);
}
function stopEp() { const F = ST.epFlow; if (!F || !F.on) return; if (!F.ready) { F.short = 1.2; return; } F.on = false; F.idle = 1.4; L.ctl.enabled = true; const v = ST.ep[F.kind] - F.v0; if (v > 0.05) { log("info", "Éprouvette : " + g1(ST.ep.s + ST.ep.e) + " mL (" + (F.kind === "s" ? "soude" : "éthanol") + ").", "ep"); F.v0 = ST.ep[F.kind]; } }
function epBack() { const F = ST.epFlow, j = F.kind === "s" ? X.sodB : X.ethB; F.back = true; go(j, [Object.assign(homeOf(F.kind === "s" ? "soude" : "ethanol"), { dur: 0.9, up: 0.06, at: () => { ST.epFlow = null; } })]); capOn(j.userData.cap); }
function epAdd(kind, v) { // ajustement : +1 mL au compte-gouttes de flacon
  if (isBusy()) return busyToast(); const j = kind === "s" ? X.sodB : X.ethB, e = X.ep.position; showProduct(j, camPour(gpos(X.ep, [0, 0.212, 0]), 1.3));
  capOff(j.userData.cap, [j.position.x + 0.055, 0.009, j.position.z + 0.045]);
  const o = pose(e.x - 0.003, 0.25, -1.75, 0.136);
  go(j, [{ to: [o[0] - 0.02, o[1] + 0.06, e.z], dur: 0.8, up: 0.06 }, { to: [o[0], o[1], e.z], rot: [0, 0, -1.75], dur: 0.5, up: 0, at: () => { ST.pourArc = { k: kind, t: 0.45, to: "ep" }; } }, { to: [o[0], o[1], e.z], dur: 0.5, up: 0, at: () => { ST.ep[kind] = Math.min(25, ST.ep[kind] + v); log("info", "Éprouvette : " + g1(ST.ep.s + ST.ep.e) + " mL.", "ep"); } }, Object.assign(homeOf(kind === "s" ? "soude" : "ethanol"), { dur: 0.9, up: 0.06 })]);
  capOn(j.userData.cap);
}
function epToBallon() {
  if (isBusy()) return busyToast(); const v = ST.ep.s + ST.ep.e; if (v < 0.2) return toast("L'éprouvette est vide.");
  if (!ballonFree()) return toast("Le réfrigérant est fixé : on verse avant de monter le réfrigérant."); if (ST.heatMin > 0) return toast("Le mélange a déjà été chauffé.");
  const e = X.ep, nt = neckTop(), EPO = pose(nt.x - 0.004, nt.y + 0.05, -2.0, 0.212); lookPour(nt);
  go(e, [
    { pre: () => { X.funnel.position.set(nt.x, nt.y - 0.022, nt.z); X.funnel.visible = true; }, to: [EPO[0] - 0.02, EPO[1] + 0.05, nt.z], dur: 0.9, up: 0.08 },
    { to: [EPO[0], EPO[1], nt.z], rot: [0, 0, -2.0], dur: 0.6, up: 0, at: () => { ST.pourArc = { k: ST.ep.s >= ST.ep.e ? "s" : "e", t: 1.4, to: "ballon" }; } },
    { to: [EPO[0], EPO[1], nt.z], dur: 1.5, up: 0, at: () => { const s = ST.ep.s, et = ST.ep.e; ST.Vs += s; ST.Ve += et; ST.ep = { s: 0, e: 0 }; log("good", "Versé dans le ballon : " + (s > 0.1 ? g1(s) + " mL de soude" : "") + (s > 0.1 && et > 0.1 ? " + " : "") + (et > 0.1 ? g1(et) + " mL d'éthanol" : "") + ".", s > et ? "soude" : "eth"); if (ST.Vs > 0 && nOH() < 3 * nOil()) once("lowSoude", "warn", "Soude insuffisante pour toute l'huile : n(HO⁻) < 3·n(oléine).", "lowSoude"); } },
    Object.assign(homeOf("ep"), { dur: 0.9, up: 0.08, at: () => { X.funnel.visible = false; } }),
  ]);
}
function addPonce() {
  if (isBusy()) return busyToast(); if (!ballonFree()) return toast("Le réfrigérant est fixé : on met la pierre ponce avant de monter le réfrigérant.");
  if (ST.T > 60) { once("ponceHot", "warn", "Pierre ponce ajoutée dans un liquide déjà très chaud : risque d'ébullition brutale.", "bump"); }
  const j = X.ponceJ, nt = neckTop(); showProduct(j, camPour(nt));
  capOff(j.userData.cap, [j.position.x + 0.05, 0.008, j.position.z + 0.04]);
  const o = pose(nt.x, nt.y + 0.03, -1.6, 0.068);
  go(j, [{ to: [o[0] - 0.02, o[1] + 0.05, nt.z], dur: 0.8, up: 0.06 }, { to: [o[0], o[1], nt.z], rot: [0, 0, -1.6], dur: 0.5, up: 0, at: () => { const a = gpos(j, [0.0, 0.06, 0]); ST.fall = { t: 0, a, b: gpos(X.ballon, [0, BY0 + 0.004, 0]), n: 3, dur: 0.7 }; } },
    { to: [o[0], o[1], nt.z], dur: 0.8, up: 0, at: () => { ST.ponce += 3; X.ponceIn.children.forEach((p, i) => (p.visible = i < Math.min(4, ST.ponce))); log("good", "2 à 3 grains de pierre ponce dans le ballon.", "ponce"); } }, Object.assign(homeOf("ponce"), { dur: 0.8, up: 0.06 })]);
  capOn(j.userData.cap);
}
/* réfrigérant, eau, chauffage */
function refrDown() {
  if (isBusy()) return busyToast(); if (ST.bPos !== "heat") return toast("Place d'abord le ballon dans le chauffe-ballon.");
  look("mont"); go(X.refr, [{ to: RF_ON, dur: 1.4, up: 0, at: () => { ST.refr = "on"; log("good", "Réfrigérant à boules ajusté sur le col du ballon (haut ouvert).", "refr"); } }]);
}
function refrUp() {
  if (isBusy()) return busyToast(); look("mont"); if (ST.T > 55) once("openHot", "warn", "Réfrigérant retiré à " + Math.round(ST.T) + " °C : vapeurs d'éthanol libérées.", "openHot");
  if (ST.water && ST.hose) { once("upWater", "warn", "Réfrigérant retiré avec l'eau ouverte : on ferme l'eau avant de débrancher.", "cool"); }
  go(X.refr, [{ pre: () => { X.hoseG.clear(); ST.hose = null; }, to: RF_UP, dur: 1.4, up: 0, at: () => { ST.refr = "up"; log("info", "Réfrigérant remonté, tuyaux débranchés.", "refr"); } }]);
}
function hoseWorld(y) { return gpos(X.refr, [0.04, y, 0]); }
function plugHose(way) {
  if (isBusy()) return busyToast(); if (ST.refr !== "on") return toast("Ajuste d'abord le réfrigérant sur le ballon."); look("cond");
  ST.hose = way; X.hoseG.clear(); const lo = hoseWorld(0.065), hi = hoseWorld(0.247), tap = new THREE.Vector3(0.28, 0.18, -0.4), sink = new THREE.Vector3(0.39, 0.05, -0.4);
  const inP = way === "bas" ? lo : hi, outP = way === "bas" ? hi : lo;
  X.hoseIn = wire(tap.toArray(), inP.toArray(), M.hose, X.hoseG, 0.12, 0.0042); X.hoseOut = wire(outP.toArray(), sink.toArray(), M.hose, X.hoseG, 0.1, 0.0042);
  for (const h of X.hoseG.children) h.material = M.hose;
  if (way === "bas") log("good", "Tuyaux branchés : eau froide entrée en bas, sortie en haut.", "hose"); else log("warn", "Tuyaux branchés à l'envers : entrée en haut, sortie en bas.", "hoseHaut");
}
function setWater(on) {
  look("cond"); ST.water = on; go(X.faucetH, [{ rot: [0, on ? -1.4 : 0, 0], dur: 0.45, up: 0 }]);
  if (on) log(ST.hose ? "good" : "info", ST.hose ? "Robinet ouvert : l'eau circule dans le réfrigérant." : "Robinet ouvert, mais aucun tuyau branché : l'eau part à l'évier.", "hose");
  else log("info", "Robinet fermé.", ST.heat ? "noWater" : "cool");
  if (!on && ST.heat) once("waterOffHot", "warn", "Eau coupée pendant le chauffage : les vapeurs ne sont plus condensées.", "noWater");
}
function setHeat(on) {
  look(on ? "mont" : "ball"); ST.heat = on; X.heatLed.material.emissiveIntensity = on ? 2.2 : 0.05;
  if (on) { if (ST.bPos !== "heat" || Vball() < 1) once("heatEmpty", "warn", "Chauffe-ballon allumé sans ballon rempli.", "heatEmpty"); else { if (ST.refr !== "on") once("noRefr0", "warn", "Chauffage lancé sans réfrigérant.", "noRefr"); else if (!ST.water) once("noWater0", "warn", "Chauffage lancé sans eau dans le réfrigérant.", "noWater"); if (!ST.ponce) once("noPonce", "warn", "Chauffage sans pierre ponce.", "bump"); if (ST.Ve < 2) once("noEth", "warn", "Mélange sans éthanol : huile et soude restent en deux couches.", "noEth"); } log("info", "Chauffe-ballon allumé (puissance 6).", "heat"); }
  else { ST.flags.cooling = ST.reflux > 0.5 || ST.flags.cooling; if (ST.reflux < 20 && ST.heatMin > 0.5) once("short", "warn", "Chauffage arrêté après " + Math.floor(ST.reflux) + " min de reflux seulement.", "short"); log("info", "Chauffe-ballon éteint après " + Math.floor(ST.reflux) + " min de reflux. Refroidissement.", "stop"); }
}
/* relargage, filtration, lavage, séchage, pesée */
function pourBallon(where) {
  if (isBusy()) return busyToast(); if (!ballonFree()) return toast("Remonte d'abord le réfrigérant.");
  if (Vball() < 1) return toast("Le ballon est vide."); if (ST.poured) return toast("Le contenu du ballon a déjà été versé.");
  const bk = where === "sale" ? X.bkSale : X.bkDist, b = X.ballon, p = bk.position, from = ST.bPos, o = pose(p.x - 0.012, 0.135, -2.1, 0.139); const bm = gpos(bk, [0, 0.098, 0]); showProduct(bk, { p: [bm.x + 0.13, bm.y + 0.12, bm.z + 0.4], t: [bm.x - 0.03, bm.y - 0.01, bm.z] }, b, -0.45, 1.0);
  if (!coolOK()) once("hotPour", "warn", "Mélange versé à " + Math.round(ST.T) + " °C, sans attendre le refroidissement.", "hotPour");
  if (ST.heatMin < 0.5) once("noHeat", "warn", "Mélange versé sans avoir été chauffé : la saponification a à peine commencé.", "short");
  go(b, [
    { pre: () => { ST.bPos = "move"; if (from === "bal") ST.onBal = null; X.neckClamp.visible = false; if (from === "valet") X.valet.visible = true; X.bValet.visible = false; }, to: () => [b.position.x, 0.24, b.position.z + (from === "heat" ? 0.16 : 0)], dur: 0.8, up: 0 },
    { to: [o[0] - 0.02, 0.24, p.z], dur: 1.0, up: 0.04 },
    { to: [o[0], o[1], p.z], rot: [0, 0, -2.1], dur: 0.8, up: 0, at: () => { ST.pourArc = { k: "mix", t: 1.6, to: where }; } },
    { to: [o[0], o[1], p.z], dur: 1.8, up: 0, at: () => relargage(where) },
    { to: [o[0] - 0.02, 0.24, p.z], rot: [0, 0, 0], dur: 0.6, up: 0 },
    { to: [P_VALET[0], 0.2, P_VALET[2]], dur: 1.0, up: 0.04 },
    { to: P_VALET, dur: 0.6, up: 0, at: () => { ST.bPos = "valet"; X.valet.visible = true; } },
  ]);
}
function relargage(where) {
  const lossHot = coolOK() ? 0 : 0.04, R = ST.relg[where], soap = soapNow() * (1 - lossHot), oil = ST.mOil * (1 - ST.x) * (1 - ST.loss);
  const prec = where === "sale" ? 0.93 * (coolOK() ? 1 : 0.9) : 0.18;
  R.soap = soap * prec; R.dis = soap * (1 - prec); R.oil = oil; R.liq = Vball(); R.imp = 1; ST.poured = where; ST.mOilUsed = ST.mOil; ST.Vs = 0; ST.Ve = 0; ST.mOil = 0; ST.flags.pouredX = ST.x;
  if (where === "sale") log(soap > 1 ? "good" : "warn", soap > 1 ? "Relargage : des grumeaux blanc crème de savon apparaissent et flottent sur l'eau salée." : "Presque rien ne précipite : il y a très peu de savon formé.", "relg");
  else log("warn", "Mélange versé dans l'eau distillée : mousse, liquide trouble, presque pas de précipité.", "dist");
  if (oil > 0.8) log("warn", "Une couche huileuse jaune flotte aussi : de l'huile n'a pas réagi.", "short");
}
function filterBeaker(where) {
  if (isBusy()) return busyToast(); const R = ST.relg[where]; if (!(R.soap > 0.01 || R.oil > 0.01)) return toast("Il n'y a rien à filtrer dans ce bécher."); if (ST.cake || ST.vm) return toast("Le filtre contient déjà le savon de cet essai.");
  const bk = where === "sale" ? X.bkSale : X.bkDist, bu = X.buch.position; lookPour(new THREE.Vector3(0.35, 0.2, 0.03));
  go(bk, [
    { to: [bu.x - 0.11, 0.33, bu.z], dur: 1.0, up: 0.06 },
    { to: [bu.x - 0.09, 0.305, bu.z], rot: [0, 0, -1.9], dur: 0.7, up: 0, at: () => { ST.pourArc = { k: "cloudy", t: 1.6, to: "buch", from: where }; ST.buchFill = 1; } },
    { to: [bu.x - 0.09, 0.305, bu.z], dur: 1.8, up: 0, at: () => { ST.cake = { soap: R.soap * 0.97, oil: R.oil * 0.9, imp: 0.12 * R.soap + 0.02, water: 0.9 * R.soap + 0.4 }; ST.filtV = R.V + R.liq; ST.cakeFrom = where; R.soap = 0; R.oil = 0; R.V = 0; R.liq = 0; R.imp = 0; log("good", "Filtration sous vide (trompe à eau ouverte) : le savon reste sur le papier filtre, le filtrat passe dans la fiole.", "buch"); } },
    Object.assign(homeOf(where), { dur: 1.0, up: 0.06, at: () => look("buch") }),
  ]);
}
function washCake() {
  if (isBusy()) return busyToast(); if (!ST.cake) return toast("Il n'y a pas de savon sur le filtre."); const wb = TOOLS.pis.obj, bu = X.buch.position; showProduct(wb, CAMS.buch);
  go(wb, [{ to: [bu.x + 0.1, 0.2, bu.z + 0.02], rot: [0, 0, 0.45], dur: 0.8, up: 0.08, at: () => { ST.wPour = 1.4; } }, { to: [bu.x + 0.1, 0.2, bu.z + 0.02], dur: 1.5, up: 0, at: () => { const c = ST.cake; ST.washes++; c.imp *= 0.12; c.soap *= 0.97; c.water += 0.1 * c.soap; ST.filtV += 15; log("good", "Savon lavé à l'eau glacée (lavage nº " + ST.washes + ").", "wash"); if (ST.washes > 2) once("washMany", "warn", "Beaucoup de lavages : un peu de savon se dissout à chaque fois.", "wash"); } }, Object.assign(homeOf("pis"), { dur: 0.7, up: 0.08 })]);
}
function vmToBal() {
  if (isBusy()) return busyToast(); if (ST.onBal && ST.onBal !== "vm") return toast("Le plateau est occupé par le ballon : remets-le sur son valet."); if (ST.onBal === "vm") return;
  look("bal"); go(X.vm, [{ to: [P_BAL[0], 0.15, P_BAL[2]], dur: 1.1, up: 0.05 }, { to: [P_BAL[0], 0.0745, P_BAL[2]], dur: 0.5, up: 0, at: () => { ST.onBal = "vm"; ST.vmAt = "bal"; log("info", "Verre de montre sur la balance : " + g2(shown()) + " g affichés.", vmContent() > 0.01 ? "weigh" : "tare"); if (vmContent() > 0.01) recordSoap(); } }]);
}
function vmHome() { if (isBusy()) return busyToast(); look("vm"); go(X.vm, [{ pre: () => { if (ST.onBal === "vm") ST.onBal = null; }, to: [P_BAL[0], 0.15, P_BAL[2]], dur: 0.5, up: 0 }, Object.assign(homeOf("vm"), { dur: 1.1, up: 0.05, at: () => { ST.vmAt = "home"; } })]); }
function recordSoap() {
  const m = +shown().toFixed(2); ST.mSoapRead = m; ST.readWater = ST.vm.water; ST.readTare = ST.vmTare; look("scr");
  if (ST.vm.water > 0.1 * ST.vm.soap) once("wet", "warn", "Savon pesé humide (non séché).", "wet"); if (!ST.vmTare) once("noTareVm", "warn", "Verre de montre non taré : la masse lue compte aussi le verre (≈ 31,9 g).", "noTare");
  log("info", "Masse lue : " + g2(m) + " g.", "weigh"); renderTable(); showTable();
}
function scrape() {
  if (isBusy()) return busyToast(); if (!ST.cake) return toast("Il n'y a pas de savon sur le filtre."); const sp = X.spat, bu = X.buch.position, v = X.vm.position; look("buch");
  go(sp, [{ to: [bu.x - 0.06, 0.2, bu.z], rot: [0, 0, -0.5], dur: 0.9, up: 0.06 }, { to: [bu.x - 0.07, 0.19, bu.z], rot: [0, 0.6, -0.45], dur: 0.8, up: 0, at: () => { X.spatSoap.visible = true; } },
    { to: [v.x - 0.07, v.y + 0.04, v.z], rot: [0, 0, -0.2], dur: 1.0, up: 0.08 }, { to: [v.x - 0.07, v.y + 0.025, v.z], dur: 0.5, up: 0, at: () => { X.spatSoap.visible = false; const c = ST.cake; ST.vm = { soap: c.soap * 0.97, oil: c.oil, imp: c.imp, water: c.water * 0.95 }; ST.cake = null; log("good", "Savon récupéré à la spatule sur le verre de montre" + (ST.onBal === "vm" ? " (balance : " + g2(shown()) + " g, humide)." : "."), "vm"); } },
    Object.assign(homeOf("spat"), { dur: 0.9, up: 0.06 })]);
}
function dry() {
  if (isBusy()) return busyToast(); if (!ST.vm) return; const et = X.etuve.position, back = ST.onBal === "vm" ? "bal" : "home"; look("etu");
  go(X.vm, [{ pre: () => { if (ST.onBal === "vm") ST.onBal = null; }, to: [et.x - 0.02, 0.14, et.z + 0.2], dur: 1.1, up: 0.06 }, { to: [et.x - 0.02, 0.0735, et.z + 0.03], dur: 0.8, up: 0, at: () => { ST.drying = 2.2; } },
    { to: [et.x - 0.02, 0.0735, et.z + 0.03], dur: 2.4, up: 0, at: () => { ST.vm.water *= Math.exp(-60 / 15); ST.dryMin += 60; ST.simT += 60; log("good", "Savon séché 1 h à l'étuve à 60 °C (temps accéléré).", "dry"); } },
    { to: [et.x - 0.02, 0.14, et.z + 0.2], dur: 0.8, up: 0 }, back === "bal" ? { to: [P_BAL[0], 0.0745, P_BAL[2]], dur: 1.2, up: 0.06, at: () => { ST.onBal = "vm"; recordSoap(); } } : Object.assign(homeOf("vm"), { dur: 1.1, up: 0.05 })]);
}
function emptyAll() {
  if (isBusy()) return busyToast(); if (ST.refr === "on") return toast("Remonte d'abord le réfrigérant."); look("bin");
  const had = Vball() > 0.5, b = X.ballon, from = ST.bPos, BO = pose(-0.615, 0.13, -2.1, 0.139);
  const steps = [];
  if (had) steps.push({ pre: () => { ST.bPos = "move"; if (from === "bal") ST.onBal = null; X.neckClamp.visible = false; X.valet.visible = true; X.bValet.visible = false; }, to: () => [b.position.x, 0.24, b.position.z + (from === "heat" ? 0.16 : 0)], dur: 0.7, up: 0 }, { to: [BO[0] - 0.02, 0.24, -0.38], dur: 1.0, up: 0.04 }, { to: [BO[0], BO[1], -0.38], rot: [0, 0, -2.1], dur: 0.6, up: 0, at: () => { ST.pourArc = { k: "mix", t: 1.2, to: "bin" }; } }, { to: [BO[0], BO[1], -0.38], dur: 1.3, up: 0 }, { to: [BO[0] - 0.02, 0.24, -0.38], rot: [0, 0, 0], dur: 0.5, up: 0 });
  go(b, steps.concat([Object.assign(homeOf("ballon"), { dur: 1.0, up: 0.04, at: () => { resetState(true); log("info", "Tout est vidé dans le bidon de récupération et la verrerie rincée. Nouvel essai nº " + ST.attempts + ".", "bin"); toast("Nouvel essai.", ""); } })]));
}

/* ------------------------------------------------------------ CCM : contrôle de la pureté du savon
   Plaque de silice 3 × 7,5 cm, ligne de dépôt à 1 cm ; éluant dichlorométhane (0,5 cm dans la cuve) ; révélation aux vapeurs
   de diiode (I₂ se fixe sur les doubles liaisons C=C des chaînes oléiques : taches brunes). L'oléine (peu polaire) migre
   (Rf ≈ 0,62 dans ce modèle) ; le savon (carboxylate, ionique) reste au dépôt (Rf ≈ 0). Une tache à la hauteur de l'huile
   dans la colonne S = huile non saponifiée. Front : d = 6,0·√(t/9) cm (montée capillaire, temps accéléré). */
const RF_OIL = 0.62, CCM_MAX = 6.0, PX = 320 / 7.5;
const ccmD = () => CCM_MAX * Math.min(1, Math.sqrt(ST.ccm.t / 9));
const ccmOilH = (d, over) => Math.min(CCM_MAX, RF_OIL * d + over * 0.45);
function ccmSample() { const s = ST.vm && vmContent() > 0.01 ? ST.vm : ST.cake; return s ? s.oil / Math.max(0.01, s.soap + s.oil) : null; }
function drawPlate() {
  const c = X.plateC, x = c.getContext("2d"), w = c.width, h = c.height, C = ST.ccm || {}, Y = (cm) => h - cm * PX;
  x.fillStyle = "#f6f6f1"; x.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * 0.035})`; x.fillRect(Math.random() * w, Math.random() * h, 1.2, 1.2); }
  const d = C.inTank || C.hf != null ? (C.inTank ? ccmD() : C.hf) : 0;
  if (d > 0) { x.fillStyle = C.inTank ? "rgba(120,150,185,.34)" : "rgba(170,180,190,.1)"; x.fillRect(0, Y(1 + d), w, h - Y(1 + d)); if (C.inTank) { x.fillStyle = "rgba(90,120,160,.55)"; x.fillRect(0, Y(1 + d) - 1, w, 3); } }
  x.strokeStyle = "#8a8f95"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(8, Y(1)); x.lineTo(w - 8, Y(1)); x.stroke(); x.fillStyle = "#6d7278"; x.font = "bold 22px Arial"; x.textAlign = "center"; x.fillText("H", w * 0.3, Y(0.35)); x.fillText("S", w * 0.7, Y(0.35));
  if (C.hf != null && !C.inTank) { x.setLineDash([6, 4]); x.beginPath(); x.moveTo(6, Y(1 + C.hf)); x.lineTo(w - 6, Y(1 + C.hf)); x.stroke(); x.setLineDash([]); x.font = "16px Arial"; x.fillText("front", w / 2, Y(1 + C.hf) - 6); }
  if (!C.dep) { X.plateT.needsUpdate = true; return; }
  const oilH = d > 0 ? ccmOilH(d, C.over || 0) : 0, brown = C.rev, spot = (cx, cm, rx, ry, a) => { x.fillStyle = brown ? `rgba(122,74,30,${a})` : `rgba(200,175,80,${a * 0.32})`; x.beginPath(); x.ellipse(cx, Y(1 + cm), rx, ry, 0, 0, 7); x.fill(); if (brown) { x.fillStyle = `rgba(90,52,18,${a * 0.6})`; x.beginPath(); x.ellipse(cx, Y(1 + cm), rx * 0.55, ry * 0.55, 0, 0, 7); x.fill(); } };
  spot(w * 0.3, oilH, 14, d > 0 ? 11 : 7, 0.85);
  spot(w * 0.7, 0.05, 14, 9, 0.9);
  if (C.f > 0.03) spot(w * 0.7, oilH, 13, d > 0 ? 10 : 6, Math.min(0.85, 0.15 + C.f * 3));
  X.plateT.needsUpdate = true;
}
function plateTo(dest, then) {
  const P = X.plate, tk = X.tank.position, ij = X.iodJ.position, home = homeOf("plaque");
  const into = (p, y0) => [{ to: [p.x, 0.16, p.z + 0.06], rot: [0, 0, 0], dur: 0.9, up: 0.05 }, { to: [p.x, 0.16, p.z], rot: [-0.1, 0, 0], dur: 0.5, up: 0 }, { to: [p.x, y0, p.z], dur: 0.6, up: 0 }];
  if (dest === "tank") { go(X.tankLid, [{ to: [0.05, 0.1035, 0.01], dur: 0.45, up: 0.012 }]); go(P, into(tk, 0.004).concat([{ to: [tk.x, 0.004, tk.z], dur: 0.05, up: 0, at: then }])); go(X.tankLid, [{ to: [0, 0.1035, 0], dur: 0.45, up: 0.012 }]); }
  else if (dest === "out") { go(X.tankLid, [{ to: [0.05, 0.1035, 0.01], dur: 0.45, up: 0.012 }]); go(P, [{ pre: then, to: [tk.x, 0.16, tk.z], dur: 0.6, up: 0 }, { to: [tk.x, 0.16, tk.z + 0.06], dur: 0.5, up: 0 }, Object.assign(home, { dur: 0.9, up: 0.04, at: () => look("plate") })]); go(X.tankLid, [{ to: [0, 0.1035, 0], dur: 0.45, up: 0.012 }]); }
  else if (dest === "iode") { go(X.iodLid, [{ to: [0.045, 0.0785, 0.01], dur: 0.45, up: 0.012 }]); go(P, [{ to: [ij.x, 0.17, ij.z + 0.06], rot: [0, 0, 0], dur: 0.9, up: 0.05 }, { to: [ij.x, 0.17, ij.z], rot: [-0.08, 0, 0], dur: 0.5, up: 0 }, { to: [ij.x, 0.006, ij.z], dur: 0.6, up: 0 }, { to: [ij.x, 0.006, ij.z], dur: 1.6, up: 0, at: then }, { to: [ij.x, 0.17, ij.z], dur: 0.6, up: 0 }, Object.assign(homeOf("plaque"), { dur: 0.9, up: 0.04, at: () => look("plate") })]); go(X.iodLid, [{ to: [0, 0.0785, 0], dur: 0.45, up: 0.012 }]); }
}
function ccmDeposit() {
  if (isBusy()) return busyToast(); const f = ccmSample(); if (f == null) return toast("Il faut d'abord du savon (sur le filtre ou le verre de montre) pour le contrôler par CCM.");
  if (ST.ccm.dep) return toast("Les dépôts sont déjà faits sur cette plaque."); const P = X.plate.position, cp = X.capil; look("plate");
  go(cp, [{ to: [P.x - 0.007, 0.06, P.z + 0.03], rot: [0, 0, 0.12], dur: 0.8, up: 0.05 }, { to: [P.x - 0.007, 0.005, P.z + 0.006], dur: 0.4, up: 0, at: () => { ST.ccm.dep = 1; drawPlate(); } }, { to: [P.x + 0.006, 0.05, P.z + 0.03], dur: 0.5, up: 0.02 }, { to: [P.x + 0.006, 0.005, P.z + 0.006], dur: 0.4, up: 0, at: () => { ST.ccm.dep = 2; ST.ccm.f = f; drawPlate(); log("good", "Dépôts sur la ligne de dépôt (au crayon, à 1 cm du bas) : H = huile d'olive (référence), S = savon obtenu dissous dans l'éthanol.", "ccm"); } }, Object.assign(homeOf("capil"), { dur: 0.8, up: 0.05 })]);
}
function ccmElute() {
  if (isBusy()) return busyToast(); const C = ST.ccm; if (!C.dep) return toast("Fais d'abord les dépôts H et S sur la plaque."); if (C.inTank) return; if (C.hf != null) return toast("Cette plaque a déjà été éluée."); showProduct(X.tank, CAMS.tank(), X.plate, -1.0, 0.7);
  if (C.rev) once("revEarly", "warn", "Plaque révélée avant l'élution : les taches sont restées sur la ligne de dépôt.", "ccmEarly");
  plateTo("tank", () => { C.inTank = true; C.t = 0; C.over = 0; log("info", "Plaque placée dans la cuve fermée : l'éluant monte par capillarité.", "ccm"); });
}
function ccmOut() {
  if (isBusy()) return busyToast(); const C = ST.ccm; if (!C.inTank) return; look("tank");
  plateTo("out", () => { C.inTank = false; C.hf = Math.round(ccmD() * 10) / 10; if (C.over > 0.05) once("ccmTop", "warn", "Plaque sortie trop tard : le front de l'éluant a atteint le haut de la plaque, il n'est plus repérable.", "ccmTop"); else if (C.hf < 3) once("ccmLow", "warn", "Plaque sortie tôt : les taches sont peu séparées.", "ccmLow"); log("info", "Plaque sortie, front de l'éluant marqué au crayon : h_f = " + g1(C.hf) + " cm.", "ccm"); drawPlate(); renderTable(); });
}
function ccmReveal() {
  if (isBusy()) return busyToast(); const C = ST.ccm; if (!C.dep) return toast("La plaque est vierge."); if (C.inTank) return toast("La plaque est encore dans la cuve d'élution."); if (C.rev) return toast("La plaque est déjà révélée."); showProduct(X.iodJ, null, null, -1.25);
  plateTo("iode", () => { C.rev = true; if (C.hf != null) C.hH = Math.round(ccmOilH(C.hf, C.over) * 10) / 10; drawPlate(); log("good", "Révélation aux vapeurs de diiode : taches brunes. " + (C.hf != null ? "Tache de l'huile à h = " + g1(C.hH) + " cm." : ""), "ccmRev"); renderTable(); showTable(); });
}

/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o));
  if (name === "ballon") {
    if (ST.bPos !== "bal" && !ST.poured && ballonFree()) I("⚖", "Poser sur la balance", () => moveBallon("bal"));
    if (ST.bPos !== "heat" && ballonFree() && !ST.poured) I("🔥", "Placer dans le chauffe-ballon", () => moveBallon("heat"));
    if (ST.bPos !== "valet" && ballonFree() && ST.bPos !== "move") I("⭘", "Reposer sur le valet", () => moveBallon("valet"));
    if (Vball() > 1 && ballonFree() && !ST.poured) { I("⬇", "Verser dans l'eau salée (relargage)", () => pourBallon("sale"), { s: coolOK() ? "" : Math.round(ST.T) + " °C !" }); I("⬇", "Verser dans l'eau distillée", () => pourBallon("dist"), { d: true }); }
    if (!ballonFree()) I("ℹ", "Le réfrigérant est fixé sur le ballon", () => toast("Remonte le réfrigérant pour sortir le ballon."));
  }
  if (name === "tare") { I("0", "Tarer (TARE)", doTare); if (ST.onBal === "ballon" && ballonFree()) I("⭘", "Reprendre le ballon (valet)", () => moveBallon("valet")); if (ST.onBal === "vm") I("↩", "Reprendre le verre de montre", vmHome); }
  if (name === "huile") { I("⏬", "Verser l'huile dans le ballon", null, { hold: true, start: startOil, stop: stopOil, on: () => !!(ST.oFlow && ST.oFlow.on), s: "maintenir · ≈ 2 g/s" }); I("💧", "Quelques gouttes (≈ 0,2 g)", oilDrops); }
  if (name === "soude" || name === "ethanol") { const k = name === "soude" ? "s" : "e"; I("⏬", "Remplir l'éprouvette", null, { hold: true, start: () => startEp(k), stop: stopEp, on: () => !!(ST.epFlow && ST.epFlow.on), s: "maintenir · ≈ 4 mL/s" }); I("💧", "+1 mL dans l'éprouvette", () => epAdd(k, 1)); }
  if (name === "ep") { if (ST.ep.s + ST.ep.e > 0.2) I("⬇", "Verser dans le ballon (" + g1(ST.ep.s + ST.ep.e) + " mL)", epToBallon); else I("ℹ", "Éprouvette vide : clique sur la soude ou l'éthanol", () => toast("Remplis l'éprouvette depuis le flacon de soude ou d'éthanol.")); }
  if (name === "ponce") I("🪨", "Ajouter 2 à 3 grains dans le ballon", addPonce);
  if (name === "refr") {
    if (ST.refr === "up") I("⬇", "Descendre et ajuster sur le ballon", refrDown);
    else { if (!ST.hose) { I("💧", "Brancher l'eau : entrée en bas, sortie en haut", () => plugHose("bas")); I("💧", "Brancher l'eau : entrée en haut, sortie en bas", () => plugHose("haut"), { d: true }); } I("⬆", "Remonter le réfrigérant", refrUp, { d: ST.T > 55, s: ST.T > 55 ? "chaud !" : "" }); }
  }
  if (name === "eau") I(ST.water ? "⏹" : "🚰", ST.water ? "Fermer l'eau" : "Ouvrir l'eau", () => setWater(!ST.water));
  if (name === "chauffe") { I(ST.heat ? "⏹" : "🔥", ST.heat ? "Éteindre le chauffage" : "Allumer le chauffage", () => setHeat(!ST.heat)); }
  if (name === "sale" || name === "dist") { const R = ST.relg[name]; if (!ST.poured && Vball() > 1 && ballonFree()) I("⬇", "Y verser le contenu du ballon", () => pourBallon(name), { d: name === "dist" }); if (R.soap + R.oil > 0.01) I("🧻", "Filtrer sur le Büchner", () => filterBeaker(name)); if (!items.length) I("ℹ", name === "sale" ? "Solution saturée de NaCl : attend le mélange refroidi" : "Eau distillée", () => toast(name === "sale" ? "Verse ici le mélange refroidi du ballon." : "Eau distillée : le savon y resterait dissous.")); }
  if (name === "buch") { const w = ["sale", "dist"].find((k) => ST.relg[k].soap + ST.relg[k].oil > 0.01); if (w && !ST.cake && !ST.vm) I("🧻", "Filtrer le bécher (" + (w === "sale" ? "eau salée" : "eau distillée") + ")", () => filterBeaker(w)); if (ST.cake) { I("💧", "Laver à l'eau glacée", washCake); I("🥄", "Récupérer le savon (spatule)", scrape); } if (!items.length) I("ℹ", "Le filtre est vide", () => toast("Rien à filtrer pour l'instant.")); }
  if (name === "pis") { if (ST.cake) I("💧", "Laver le savon sur le filtre", washCake); else I("ℹ", "Rien à laver", () => toast("Il n'y a pas de savon sur le filtre.")); }
  if (name === "spat") { if (ST.cake) I("🥄", "Récupérer le savon sur le verre de montre", scrape); else I("ℹ", "Rien à récupérer", () => toast("Il n'y a pas de savon sur le filtre.")); }
  if (name === "vm") {
    if (ST.onBal !== "vm") I("⚖", vmContent() > 0.01 ? "Peser sur la balance" : "Poser vide sur la balance", vmToBal); else I("↩", "Reprendre le verre de montre", vmHome);
    if (ST.cake) I("🥄", "Récupérer le savon du filtre (spatule)", scrape);
    if (ST.vm && vmContent() > 0.01) I("♨", "Sécher à l'étuve (60 °C, ≈ 1 h)", dry);
  }
  if (name === "etuve") { if (ST.vm && vmContent() > 0.01) I("♨", "Sécher le savon (≈ 1 h)", dry); else I("ℹ", "Étuve à 60 °C", () => toast("Elle servira à sécher le savon sur le verre de montre.")); }
  if (name === "plaque") { const C = ST.ccm; if (!C.dep) I("✏", "Déposer H (huile) et S (savon) au capillaire", ccmDeposit); else if (C.inTank) I("⬆", "Sortir la plaque et marquer le front", ccmOut, { s: "front " + g1(ccmD()) + " cm" }); else { if (C.hf == null) I("⬇", "Placer dans la cuve d'élution", ccmElute); if (!C.rev) I("🟤", "Révéler aux vapeurs de diiode", ccmReveal, { d: C.hf == null }); if (C.rev || C.hf != null) I("👁", "Regarder la plaque", () => look("plate")); } }
  if (name === "capil") I("✏", "Déposer H et S sur la plaque", ccmDeposit);
  if (name === "cuve") { if (ST.ccm.inTank) I("⬆", "Sortir la plaque et marquer le front", ccmOut, { s: "front " + g1(ccmD()) + " cm" }); else if (ST.ccm.dep && ST.ccm.hf == null) I("⬇", "Y placer la plaque", ccmElute); else I("ℹ", "Cuve d'élution (dichlorométhane)", () => toast(ST.ccm.dep ? "La plaque a déjà été éluée." : "Fais d'abord les dépôts sur la plaque.")); }
  if (name === "iode") { if (ST.ccm.dep && !ST.ccm.inTank && !ST.ccm.rev) I("🟤", "Révéler la plaque", ccmReveal); else I("ℹ", "Cuve à diiode", () => toast("Elle révèle les taches de la plaque après l'élution.")); }
  if (name === "bin") I("🗑", "Tout vider et recommencer (nouvel essai)", emptyAll, { d: true });
  return items;
}
const NAMES = { ballon: "Ballon 250 mL", tare: "Balance", huile: "Huile d'olive", soude: "Soude 10 mol/L", ethanol: "Éthanol", ep: "Éprouvette 25 mL", ponce: "Pierre ponce", refr: "Réfrigérant à boules", eau: "Robinet d'eau", chauffe: "Chauffe-ballon", sale: "Eau salée saturée", dist: "Eau distillée", buch: "Büchner", pis: "Pissette d'eau glacée", vm: "Verre de montre", spat: "Spatule", etuve: "Étuve", bin: "Déchets", plaque: "Plaque de CCM", capil: "Capillaire", cuve: "Cuve d'élution", iode: "Cuve à diiode" };
const INFO = {
  ballon: "<b>Ballon à fond rond 250 mL</b> : contient le mélange réactionnel huile + soude + éthanol ; il se chauffe dans le chauffe-ballon, sous le réfrigérant.",
  tare: "<b>Balance (0,01 g)</b> : pèse l'huile (≈ 10 g, réactif limitant) puis le savon sec. TARE avec le récipient vide.",
  huile: "<b>Huile d'olive ≈ oléine</b> (C₁₇H₃₃COO)₃C₃H₅, M = 884 g/mol : un triester du glycérol. Ses 3 groupes ester sont coupés par HO⁻ : 1 oléine donne 3 ions oléate (le savon).",
  soude: "<b>Soude 10 mol/L</b> (Na⁺ + HO⁻) : l'ion <b>HO⁻</b> (1 charge −) attaque les groupes ester ; Na⁺ reste l'ion associé du savon. Mise en excès. Corrosive : gants, lunettes.",
  ethanol: "<b>Éthanol C₂H₅OH</b> : solvant commun qui dissout l'huile et la soude ; le mélange devient homogène et la réaction plus rapide. Inflammable.",
  ep: "<b>Éprouvette graduée 25 mL</b> : mesure 20 mL de soude puis 20 mL d'éthanol (précision suffisante : réactif en excès et solvant).",
  ponce: "<b>Pierre ponce</b> : 2 à 3 grains poreux pour une ébullition régulière, sans soubresaut.",
  refr: "<b>Réfrigérant à boules</b> : condense les vapeurs qui retombent dans le ballon (reflux) ; eau froide entrée en bas, sortie en haut ; haut ouvert.",
  eau: "<b>Robinet d'eau froide</b> : alimente le réfrigérant pendant tout le chauffage et le refroidissement.",
  chauffe: "<b>Chauffe-ballon</b> : chauffe le ballon jusqu'à l'ébullition (≈ 82 °C) ; la température accélère la saponification. Afficheur : durée de chauffage.",
  sale: "<b>Solution saturée de NaCl</b> (Na⁺ + Cl⁻) : les ions captent l'eau, le savon (carboxylate de sodium) y est très peu soluble et précipite : c'est le relargage.",
  dist: "<b>Eau distillée</b> : le savon y reste dissous (mousse) ; elle ne permet pas de le récupérer.",
  buch: "<b>Büchner + fiole à vide</b> : filtration rapide sous vide, le savon reste sur le papier filtre ; filtrat : eau salée, glycérol, excès de soude.",
  pis: "<b>Eau glacée</b> : lave le savon (élimine soude, sel et glycérol) sans le dissoudre.",
  vm: "<b>Verre de montre</b> : reçoit le savon, à tarer vide, puis sécher à l'étuve et peser.",
  spat: "<b>Spatule</b> : détache le savon du papier filtre.",
  etuve: "<b>Étuve à 60 °C</b> : sèche le savon pour le peser sans eau.",
  plaque: "<b>Plaque de CCM</b> (gel de silice, polaire) : contrôle de pureté. H = huile (référence), S = savon obtenu. L'oléine, peu polaire, migre ; le savon, ionique (C₁₇H₃₃COO⁻ Na⁺), reste au dépôt.",
  capil: "<b>Capillaire</b> : dépose une très petite goutte de chaque échantillon sur la ligne de dépôt, tracée au crayon à 1 cm du bas.",
  cuve: "<b>Cuve d'élution</b> : 0,5 cm d'éluant (dichlorométhane), sous la ligne de dépôt ; cuve fermée, saturée de vapeur. L'éluant monte et entraîne les espèces peu polaires.",
  iode: "<b>Cuve à diiode I₂</b> : les vapeurs de diiode se fixent sur les doubles liaisons C=C des chaînes oléiques : les taches incolores deviennent brunes.",
  bin: "<b>Bidon de récupération</b> : mélanges basiques et organiques ; jamais à l'évier.",
};
function showTip(name, x, y) {
  let t = $("#tip"); if (!t) { t = document.createElement("div"); t.id = "tip"; t.className = "tip"; document.body.append(t); }
  if (!name || !INFO[name] || !$("#menu").hidden || $("#overlay").hidden === false) { t.hidden = true; return; }
  if (t.dataset.n !== name) { t.dataset.n = name; t.innerHTML = INFO[name]; }
  t.hidden = false; const r = t.getBoundingClientRect(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  t.style.left = lim(x + 16, 8, window.innerWidth - r.width - 8) + "px"; t.style.top = lim(y + 18, 8, window.innerHeight - r.height - 8) + "px";
}
const HELP_KEY = { tare: 0, huile: 1, soude: 2, ethanol: 3, ep: 4, ballon: 5, ponce: 6, refr: 7, eau: 8, chauffe: 9, sale: 10, dist: 11, buch: 12, pis: 13, vm: 14, spat: 14, etuve: 14, bin: 15, plaque: 16, capil: 16, cuve: 16, iode: 16 };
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
function onClick(name, x, y) { /*resultat-clic*/ if (name && ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && camFocus !== RESVIEW[name]) { focusTool(name); return; } /* expérience finie : 1er clic = résultat légendé, 2e clic = menu */ if (!name) return; focusTool(name); openMenu(name, x || window.innerWidth / 2, y || window.innerHeight / 2); }

/* ------------------------------------------------------------ tableau des mesures : mesures notées seules, calculs par l'élève */
function rowData() {
  const mh = ST.mOilRead, ms = ST.mSoapRead, n = mh != null ? +((mh / M_OLE) * 1000).toFixed(2) : null, mm = n != null ? +((3 * n * M_SAV) / 1000).toFixed(2) : null, r = mm && ms != null ? +((ms / mm) * 100).toFixed(1) : null;
  const C = ST.ccm, hf = C.hf, hH = C.hH, rf = hf && hH != null ? +(hH / hf).toFixed(2) : null, sp = C.rev ? (C.f > 0.03 ? "2" : "1") : null;
  const deps = { n: [mh], mm: [mh], r: [mh, ms], rf: [hf, hH], sp: [C.rev, C.f > 0.03] };
  for (const k in deps) { const kk = deps[k].join("|"); if (ST.ansK[k] !== kk) { ST.ansK[k] = kk; delete ST.ans[k]; } }
  return { mh, ms, reflux: ST.heatMin > 0 ? Math.floor(ST.reflux) : null, n, mm, r, hf, hH, rf, sp };
}
const numIn = (txt) => { const v = String(txt).replace(/\s|g|%|mmol/gi, "").replace(",", "."); return /^[-+]?\d*\.?\d+$/.test(v) ? parseFloat(v) : NaN; };
const FN = { n: ["n(oléine)", "m / 884 (mmol)", 0.06, 2], mm: ["m_max(savon)", "3·n·304 (g)", 0.06, 2], r: ["rendement r", "m / m_max (%)", 0.6, 1], rf: ["Rf(huile)", "h / h_f", 0.021, 2] };
const SPT = { 1: "une seule, sur la ligne de dépôt (savon pur)", 2: "deux : dépôt + tache de l'huile (huile non saponifiée)" };
function checkSpots(v) {
  const d = rowData(); if (d.sp == null) { toast("Révèle d'abord la plaque au diiode.", "bad"); return false; }
  if (v === d.sp) { ST.ans.sp = v; log("good", "Lecture juste de la CCM : colonne S, " + SPT[v] + ".", "ccmRev"); toast("Bravo ! " + SPT[v], "good"); renderTable(); return true; }
  ST.miss++; log("warn", "Lecture de la CCM refusée : regarde de nouveau la colonne S.", "ccmSpots"); toast("Ce n'est pas ce que montre la plaque : regarde la colonne S.", "bad"); renderTable(); return false;
}
function checkAnswer(f, txt) {
  const d = rowData(), want = d[f], v = numIn(txt), F = FN[f];
  if (want == null) { toast("Il manque une mesure pour calculer " + F[0] + ".", "bad"); return false; }
  if (isNaN(v)) { toast("Écris un nombre, par exemple 11,31.", "bad"); return false; }
  if (Math.abs(v - want) <= F[2]) { ST.ans[f] = want; log("good", "Calcul juste : " + F[0] + " = " + fmt(want, F[3]) + ". Bravo !", "yield"); toast("Bravo ! " + F[0] + " = " + fmt(want, F[3]), "good"); renderTable(); return true; }
  ST.miss++; log("warn", "Calcul refusé : " + F[0] + " ≠ " + String(txt).trim() + ".", "calc"); toast("Résultat faux, refusé : recalcule " + F[0] + ".", "bad"); return false;
}
function renderTable() {
  const box = $("#tbl"); if (!box || !ST.ans) return; const d = rowData();
  const a = document.activeElement, keep = a && a.tagName === "INPUT" && box.contains(a) ? { f: a.dataset.f, v: a.value } : null;
  const cell = (f, u) => { if (ST.ans[f] != null) return `<td class="ok">${fmt(ST.ans[f], FN[f][3])} ${u}<small>✓ Bravo !</small></td>`; if (d[f] == null) return `<td class="na" title="Mesure manquante">—</td>`; return `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-f="${f}" placeholder="${FN[f][1]}" aria-label="${FN[f][0]}"><button type="button" data-f="${f}" title="Valider">✓</button></td>`; };
  const v = (x, u) => (x == null ? '<td class="na">—</td>' : `<td class="au">${x} ${u}</td>`);
  const spCell = ST.ans.sp != null ? `<td class="ok">${ST.ans.sp === "2" ? "2 taches" : "1 tache"}<small>✓ Bravo !</small></td>` : d.sp == null ? '<td class="na" title="Plaque non révélée">—</td>' : `<td class="in"><select data-sp="1" aria-label="Taches de la colonne S"><option value="">choisis…</option><option value="1">${SPT[1]}</option><option value="2">${SPT[2]}</option></select></td>`;
  const ccmT = `<table class="mt st"><tr><th>CCM · front<br>h_f (cm)</th><th>tache H<br>h (cm)</th><th class="c">Rf(huile)<br>h / h_f</th><th class="c">colonne S<br>(savon)</th></tr><tr>${v(d.hf == null ? null : g1(d.hf), "cm")}${v(d.hH == null ? null : g1(d.hH), "cm")}${cell("rf", "")}${spCell}</tr></table>`;
  box.innerHTML = `<table class="mt st"><tr><th>m(huile)<br>pesée</th><th>reflux<br>(min)</th><th>m(savon sec)<br>pesée</th><th class="c">n(oléine)<br>m / 884</th><th class="c">m_max(savon)<br>3·n·304</th><th class="c">rendement<br>r = m / m_max</th></tr><tr>${v(d.mh == null ? null : g2(d.mh), "g")}${v(d.reflux, "min")}${v(d.ms == null ? null : g2(d.ms), "g")}${cell("n", "mmol")}${cell("mm", "g")}${cell("r", "%")}</tr></table>` + ccmT;
  const sel = box.querySelector("select[data-sp]"); if (sel) sel.onchange = () => { if (sel.value) checkSpots(sel.value); };
  box.querySelectorAll("input").forEach((inp) => inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") submit(inp); }));
  box.querySelectorAll("td.in button").forEach((b) => (b.onclick = () => submit(b.previousElementSibling)));
  if (keep) { const inp = box.querySelector(`input[data-f="${keep.f}"]`); if (inp) { inp.value = keep.v; inp.focus(); } }
}
function submit(inp) { const f = inp.dataset.f; if (!inp.value.trim()) return; if (!checkAnswer(f, inp.value)) { inp.value = ""; const td = inp.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; inp.focus(); } }
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }
