/* ============================================================ Synthèse de l'acétate de linalyle par chauffage à reflux
   Tronc commun · Chimie · « Synthèse des espèces chimiques » (leçon qui suit l'extraction de l'huile essentielle de lavande).
   L'acétate de linalyle C₁₂H₂₀O₂, constituant principal de l'huile essentielle de lavande, se synthétise au laboratoire :
     Étape 1 : 10 mL d'anhydride acétique C₄H₆O₃ + 5 mL de linalol C₁₀H₁₈O dans un ballon, pierre ponce, chauffage à reflux
               (réfrigérant à boules, eau froide) ≈ 30 min : le reflux accélère la réaction sans perte de matière.
               C₁₀H₁₈O + C₄H₆O₃ → C₁₂H₂₀O₂ + C₂H₄O₂ (acide acétique).
     Étape 2 : mélange refroidi + eau distillée (l'anhydride restant devient de l'acide acétique, qui passe dans la phase aqueuse),
               décantation ; on ajoute à la phase organique une solution d'hydrogénocarbonate de sodium (Na⁺ + HCO₃⁻) qui
               neutralise l'acide acétique en acétate de sodium (effervescence : CO₂), nouvelle décantation, puis filtration.
   Données : linalol M = 154 g/mol, ρ = 0,87 ; anhydride acétique M = 102, ρ = 1,08 ; acétate de linalyle M = 196, ρ = 0,895
   (moins dense que l'eau, insoluble : phase du haut) ; acide acétique M = 60, ρ = 1,05, très soluble dans l'eau.
   Modèle (temps accéléré, signalé dans WHY) : vitesse = k·n(linalol), k = 0,11 min⁻¹ à l'ébullition (≈ 130 °C), ×e^((T−130)/14) :
   30 min de reflux → ≈ 96 % du linalol transformé. Dans l'ampoule : l'agitation hydrolyse 85 % de l'anhydride restant
   (1 anhydride + eau → 2 acide acétique) ; l'acide se partage 94 % dans l'eau / 6 % dans la phase organique ; NaHCO₃ (1 mol/L)
   neutralise l'acide de la phase aqueuse (CH₃COOH + HCO₃⁻ → CH₃COO⁻ + CO₂ + H₂O). */
const TB = 130; // température d'ébullition douce du mélange (°C)
const VM = { l: 154 / 0.87, a: 102 / 1.08, e: 196 / 0.895, ac: 60 / 1.05, salt: 55 }; // mL par mol
const P_VALET = [-0.27, 0.008, -0.03], P_HEAT = [0.02, 0.05, -0.22];
const RF_UP = [0.02, 0.42, -0.22], RF_ON = [0.02, 0.17, -0.22]; // réfrigérant : relevé dans sa pince, ou ajusté sur le ballon
const AMP = [0.3, 0.22, -0.05], AYC = 0.22; // ampoule à décanter : centre du corps (pivot pour l'agiter) ; repère interne compté depuis la paillasse
const FUN = [0.48, 0, 0.1]; // flacon de récupération + entonnoir à papier filtre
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
const COL = { mix: "#ead47e", mixB: "#d9b53a", aq: "#78aee8", org: "#e2b93a", lin: "#efe2b0", anh: "#c9d8e6", hc: "#8fd3a8", ponce: 0x8b8d89 };

/* liquide dans le ballon : tranche de sphère entre les hauteurs h0 et h1 (comptées depuis le fond intérieur) */
function sphBand(h0, h1) {
  const xr = (h) => Math.sqrt(Math.max(0, h * (2 * BR - h))) * 0.985, pts = [[0, BY0 + h0]], n = 14;
  for (let i = 0; i <= n; i++) { const h = h0 + ((h1 - h0) * i) / n; pts.push([xr(h), BY0 + h]); }
  pts.push([0, BY0 + h1]); return new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), 40);
}
function setBand(m, h0, h1) { const k = Math.round(h0 * 4000) + "|" + Math.round(h1 * 4000); if (m.userData.k === k) return; m.userData.k = k; if (m.geometry) m.geometry.dispose(); m.geometry = sphBand(h0, Math.max(h0 + 0.0003, h1)); m.visible = h1 - h0 > 0.0004; }

function gradTex(w, h, lines) { return canvasTex(w, h, (x) => { x.clearRect(0, 0, w, h); x.fillStyle = "#ffffff"; x.strokeStyle = "rgba(16,24,34,.85)"; x.lineJoin = "round"; lines(x, w, h); }); }

/* ampoule à décanter 125 mL (poire) : profil intérieur (rayon, hauteur depuis la paillasse quand elle est sur son anneau) */
const AP = [[0.0025, 0.16], [0.0085, 0.1775], [0.0155, 0.195], [0.0217, 0.2105], [0.026, 0.2245], [0.028, 0.2357], [0.0273, 0.2441], [0.0238, 0.2525], [0.0168, 0.2588], [0.0084, 0.263], [0.0077, 0.284]];
const AY0 = 0.16, AYT = 0.263;
function rIn(y) { if (y <= AP[0][1]) return AP[0][0]; for (let i = 1; i < AP.length; i++) if (y <= AP[i][1]) { const a = AP[i - 1], b = AP[i], k = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * k; } return AP[AP.length - 1][0]; }
const AV = (() => { const n = 400, ys = [], vs = []; let v = 0; for (let i = 0; i <= n; i++) { const y = AY0 + ((AYT - AY0) * i) / n; if (i) { const y0 = ys[i - 1], r = rIn((y + y0) / 2); v += Math.PI * r * r * (y - y0) * 1e6; } ys.push(y); vs.push(v); } return { ys, vs }; })();
function ampH(V) { const { ys, vs } = AV; if (V <= 0) return AY0; if (V >= vs[vs.length - 1]) return AYT; let a = 0, b = vs.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (vs[m] < V) a = m; else b = m; } const k = (V - vs[a]) / (vs[b] - vs[a]); return ys[a] + (ys[b] - ys[a]) * k; }
function ampBand(m, y0, y1) {
  const k = Math.round(y0 * 4000) + "|" + Math.round(y1 * 4000); if (m.userData.k === k) { m.visible = y1 - y0 > 0.0005; return; } m.userData.k = k; if (m.geometry) m.geometry.dispose();
  const ya = y0, yb = Math.max(y0 + 0.0003, y1), pts = [new THREE.Vector2(0, ya)]; for (let i = 0; i <= 12; i++) { const y = ya + ((yb - ya) * i) / 12; pts.push(new THREE.Vector2(rIn(y) * 0.95, y)); } pts.push(new THREE.Vector2(0, yb));
  m.geometry = new THREE.LatheGeometry(pts, 36); m.visible = y1 - y0 > 0.0005;
}
const tiltOff = (p, th) => [p[0] * Math.cos(th) - p[1] * Math.sin(th), p[0] * Math.sin(th) + p[1] * Math.cos(th)]; // point local (x, y) d'un objet tourné de th autour de z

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

  // --- flacons : linalol, anhydride acétique ; pierre ponce
  const bottle = (x, z, bodyMat, capHex, liqHex, liqOp, tex, name, rr = 0.033) => {
    const b = new THREE.Group(); b.position.set(x, 0, z); g.add(b);
    noShadow(lathe([[0, 0], [rr - 0.003, 0], [rr, 0.004], [rr, 0.1], [rr - 0.004, 0.11], [0.016, 0.122], [0.0155, 0.134], [0, 0.134]], bodyMat, b, 0, 0, 0, 48));
    if (liqHex != null) { const lm = liq(liqHex, Math.max(liqOp, 0.45)); b.userData.liq = noShadow(cyl(rr - 0.003, rr - 0.003, 0.085, lm, b, 0, 0.047, 0, 32), 2); const nk = new THREE.Group(); b.add(nk); noShadow(cyl(0.0145, rr - 0.004, 0.012, lm, nk, 0, 0.106, 0, 32), 2); noShadow(cyl(0.0135, 0.0135, 0.022, lm, nk, 0, 0.123, 0, 24), 2); nk.visible = false; b.userData.neck = nk; }
    b.userData.cap = knurlCap(b, 0.0175, 0.018, std(capHex, 0.45), 0, 0.143, 0, 24);
    noShadow(mesh(new THREE.CylinderGeometry(rr + 0.0005, rr + 0.0005, 0.058, 48, 1, true, -1.3, 2.6), std(0xffffff, 0.6, 0, { map: tex }), b, 0, 0.055, 0));
    tool(name, b, [0, 0.16, 0]); return b;
  };
  X.anhB = bottle(-0.58, 0.04, M.glass, 0x9c1e1e, 0xc9d8e6, 0.5, labelTex("Anhydride acétique", ["C₄H₆O₃ · ρ = 1,08 g/mL", "corrosif : gants, lunettes"], "#9c1e1e", 768, 384, true), "anhydride", 0.031);
  X.linB = bottle(-0.47, 0.12, M.glass, 0x6a3d9a, 0xefe2b0, 0.6, labelTex("Linalol", ["C₁₀H₁₈O · ρ = 0,87 g/mL", "odeur de lavande"], "#6a3d9a"), "linalol", 0.031);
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

  // --- béchers : eau distillée (lavage) et phase aqueuse (sous l'ampoule)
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
  X.bkW = beaker(0.13, 0.1, "eauD", ["Eau distillée", "50 mL", "lavage"], 0x9fc4ea);
  X.bkAq = beaker(AMP[0], AMP[2], "bkAq", ["Bécher", "phase aqueuse", "(rejet)"], 0x9fc4ea); X.bkAq.userData.liq.visible = false;
  X.hcB = bottle(0.21, 0.17, M.hdpe, 0x2f8f5a, null, 0, labelTex("NaHCO₃", ["(Na⁺ + HCO₃⁻) ≈ 1 mol/L", "hydrogénocarbonate de sodium"], "#2f8f5a"), "nahco3");

  // --- ampoule à décanter 125 mL sur son support à anneau
  const st2 = new THREE.Group(); st2.position.set(AMP[0], 0, AMP[2] - 0.11); g.add(st2);
  rbox(0.16, 0.014, 0.12, 0.005, M.standPaint, st2, 0, 0.007, 0.02); cyl(0.0065, 0.0065, 0.46, M.steel, st2, 0, 0.23, 0, 24);
  rbox(0.026, 0.026, 0.026, 0.004, std(0x4a5058, 0.4, 0.5), st2, 0, 0.2, 0); rod([0, 0.2, 0.012], [0, 0.2, 0.09], 0.0035, M.steel, st2);
  mesh(new THREE.TorusGeometry(0.0205, 0.0022, 10, 40), M.steel, st2, 0, 0.2, 0.11).rotation.x = Math.PI / 2; // anneau
  const am = new THREE.Group(); am.position.set(AMP[0], AYC, AMP[2]); g.add(am); X.amp = am; const ai = new THREE.Group(); ai.position.y = -AYC; am.add(ai); X.ampIn = ai;
  const outer = AP.map((p) => [p[0] + 0.0013, p[1]]); outer[outer.length - 1] = [0.009, 0.284];
  noShadow(lathe([[0.0034, 0.095], [0.0034, 0.155], ...outer, [0.0098, 0.286], [0.0077, 0.286], ...AP.slice().reverse(), [0.0018, 0.155], [0.0018, 0.095]], M.glass, ai, 0, 0, 0, 48), 3);
  noShadow(cyl(0.0094, 0.0094, 0.016, M.frost, ai, 0, 0.276, 0, 28, true), 4); // rodage du col
  const bar = noShadow(cyl(0.0058, 0.0058, 0.034, M.glass, ai, 0, 0.135, 0, 18), 3); bar.rotation.z = Math.PI / 2; // boisseau du robinet
  X.ampKey = new THREE.Group(); X.ampKey.position.set(0, 0.135, 0); ai.add(X.ampKey);
  const ptfe = std(0xf4f4f0, 0.35); cyl(0.0046, 0.0046, 0.04, ptfe, X.ampKey, 0, 0, 0, 16).rotation.z = Math.PI / 2;
  rbox(0.006, 0.004, 0.026, 0.0015, std(0x1f6fc4, 0.45), X.ampKey, 0.023, 0, 0); // clé : en travers du tube = fermé ; d'un quart de tour, dans l'axe = ouvert
  X.ampStop = new THREE.Group(); X.ampStop.position.set(0, 0.287, 0); ai.add(X.ampStop);
  cyl(0.0085, 0.0078, 0.016, ptfe, X.ampStop, 0, 0.004, 0, 24); cyl(0.0125, 0.0125, 0.006, ptfe, X.ampStop, 0, 0.014, 0, 24);
  X.ampAq = noShadow(mesh(new THREE.BufferGeometry(), liq(0x78aee8, 0.78), ai), 2); X.ampOrg = noShadow(mesh(new THREE.BufferGeometry(), liq(0xe2b93a, 0.9), ai), 2);
  X.ampAq.renderOrder = 3.5; X.ampOrg.renderOrder = 3.6; X.ampAq.visible = X.ampOrg.visible = false;
  X.ampStem = noShadow(cyl(0.0017, 0.0017, 0.024, X.ampAq.material, ai, 0, 0.148, 0, 10), 3.5); X.ampStem.visible = false;
  X.ampTipM = liq(0x78aee8, 0.9); X.ampTip = noShadow(cyl(0.0019, 0.0019, 1, X.ampTipM, ai, 0, 0, 0, 10), 3.5); X.ampTip.visible = false;
  X.ampBlob = noShadow(sph(1, liq(0xc9d6b4, 0.92), ai, 0, 0.245, 0), 3.5); X.ampBlob.scale.set(0.021, 0.024, 0.021); X.ampBlob.visible = false;
  X.ampBubs = new THREE.Group(); ai.add(X.ampBubs); for (let i = 0; i < 14; i++) { const b = sph(0.0011 + Math.random() * 0.0011, X.bubM, X.ampBubs, 0, 0, 0); b.castShadow = false; b.userData.ph = Math.random(); b.userData.a = Math.random() * 6.28; b.userData.r = Math.random(); } X.ampBubs.visible = false;
  X.puff = new THREE.Group(); g.add(X.puff); const pfM = new THREE.MeshBasicMaterial({ color: 0xf4f7fa, transparent: true, opacity: 0.35, depthWrite: false }); X.puffM = pfM; for (let i = 0; i < 6; i++) { const s = sph(0.006, pfM, X.puff, 0, 0, 0); s.castShadow = false; s.userData.ph = i / 6; } X.puff.visible = false;
  tool("ampoule", am, [0, 0.07, 0]);

  // --- flacon de récupération sous un entonnoir garni de papier filtre
  const vi = new THREE.Group(); vi.position.set(FUN[0], 0, FUN[2]); g.add(vi); X.vial = vi;
  noShadow(lathe([[0, 0], [0.0125, 0], [0.0135, 0.003], [0.0135, 0.062], [0.0105, 0.07], [0.0105, 0.078], [0.0095, 0.078], [0.0095, 0.07], [0.0122, 0.062], [0.0122, 0.003], [0, 0.003]], M.glass, vi, 0, 0, 0, 40), 3);
  noShadow(mesh(new THREE.CylinderGeometry(0.0138, 0.0138, 0.022, 40, 1, true, -1.1, 2.2), std(0xffffff, 0.6, 0, { map: canvasTex(400, 200, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#6a3d9a"; c.fillRect(0, 0, w, 30); c.fillStyle = "#111"; c.textAlign = "center"; c.font = "bold 46px Arial"; c.fillText("Produit", w / 2, 100); c.font = "28px Arial"; c.fillText("phase organique filtrée", w / 2, 150); }) }), vi, 0, 0.047, 0)); // étiquette au-dessus du niveau du produit
  X.vialM = liq(0xe8c85a, 0.85); X.vialLiq = noShadow(cyl(0.0118, 0.0118, 1, X.vialM, vi, 0, 0, 0, 30), 3.5); X.vialLiq.visible = false;
  tool("vial", vi, [0, 0.09, 0]);
  const ff = new THREE.Group(); ff.position.set(FUN[0], 0.058, FUN[2]); g.add(ff); X.ffun = ff;
  noShadow(lathe([[0.0035, 0], [0.0035, 0.03], [0.034, 0.072], [0.036, 0.074], [0.033, 0.074], [0.0022, 0.031], [0.0022, 0]], M.glass, ff, 0, 0, 0, 40), 3);
  const paper = mesh(new THREE.ConeGeometry(0.03, 0.04, 32, 1, true), std(0xfbfbf7, 0.9, 0, { side: THREE.DoubleSide }), ff, 0, 0.051, 0); paper.rotation.x = Math.PI; paper.castShadow = false;
  X.funLiq = noShadow(mesh(new THREE.ConeGeometry(1, 1, 30), liq(0xe8c85a, 0.8), ff, 0, 0, 0), 3.5); X.funLiq.rotation.x = Math.PI; X.funLiq.visible = false;
  X.funDrip = noShadow(cyl(0.0012, 0.0012, 1, X.funLiq.material, g, 0, 0, 0, 8), 3.5); X.funDrip.visible = false;
  tool("ffun", ff, [0, 0.085, 0]);
  const bin = new THREE.Group(); bin.position.set(-0.62, 0, -0.38); g.add(bin);
  noShadow(lathe([[0, 0], [0.04, 0], [0.042, 0.003], [0.046, 0.088], [0.049, 0.09], [0.049, 0.094], [0.044, 0.094], [0.044, 0.09], [0.04, 0.004], [0, 0.004]], M.pp, bin, 0, 0, 0, 40));
  noShadow(mesh(new THREE.CylinderGeometry(0.0465, 0.044, 0.03, 40, 1, true, -1.2, 2.4), std(0xffffff, 0.6, 0, { map: canvasTex(512, 160, (x, w, h) => { x.fillStyle = "#f2b728"; x.fillRect(0, 0, w, h); x.fillStyle = "#111"; x.font = "bold 44px Arial"; x.textAlign = "center"; x.fillText("DÉCHETS", w / 2, 62); x.font = "bold 30px Arial"; x.fillText("acides + organiques", w / 2, 108); x.fillRect(0, 140, w, 8); }) }), bin, 0, 0.06, 0));
  tool("bin", bin, [0, 0.105, 0]);
  const cah = rbox(0.17, 0.008, 0.23, 0.002, std(0x2b4f7a, 0.6), g, 0.66, 0.004, 0.12); cah.rotation.y = -0.1;
  print(0.155, 0.215, cah, 0, 0.0045, 0, [{ t: "TP · Acétate de linalyle", b: true, s: 0.05, y: 0.08 }, { t: "linalol + anhydride acétique", s: 0.038, y: 0.16 }, { t: "→ acétate de linalyle + acide acétique", s: 0.034, y: 0.22 }, { t: "C₁₀H₁₈O + C₄H₆O₃ → C₁₂H₂₀O₂ + C₂H₄O₂", s: 0.033, y: 0.29 }, { t: "1) reflux ≈ 30 min", s: 0.038, y: 0.37 }, { t: "2) eau, décantation, NaHCO₃,", s: 0.036, y: 0.44 }, { t: "   décantation, filtration", s: 0.036, y: 0.5 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  // --- identification du produit par CCM : plaque de silice, cuve d'élution (cyclohexane / acétate d'éthyle), cuve à diiode, capillaire
  const tk = new THREE.Group(); tk.position.set(-0.07, 0, 0.1); g.add(tk); X.tank = tk;
  noShadow(lathe([[0, 0], [0.031, 0], [0.032, 0.003], [0.032, 0.1], [0.0335, 0.102], [0.0305, 0.1], [0.0305, 0.003], [0, 0.003]], M.glass, tk, 0, 0, 0, 48), 3);
  noShadow(cyl(0.0302, 0.0302, 0.005, liq(0xf4f6f8, 0.45), tk, 0, 0.0055, 0, 36), 2); // éluant : 0,5 cm, sous la ligne de dépôt
  X.tankLid = noShadow(cyl(0.036, 0.036, 0.003, M.glass, tk, 0, 0.1035, 0, 40), 3);
  noShadow(mesh(new THREE.CylinderGeometry(0.0322, 0.0322, 0.024, 40, 1, true, -2.4, 1.75), std(0xffffff, 0.6, 0, { map: canvasTex(512, 200, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#3b6ea8"; c.fillRect(0, 0, w, 34); c.fillStyle = "#111"; c.textAlign = "center"; c.font = "bold 44px Arial"; c.fillText("Cuve d'élution", w / 2, 92); c.font = "30px Arial"; c.font = "26px Arial"; c.fillText("éluant : cyclohexane / acétate d'éthyle", w / 2, 146); }) }), tk, 0, 0.07, 0));
  tool("cuve", tk, [0, 0.12, 0]);
  const ij = new THREE.Group(); ij.position.set(-0.03, 0, -0.03); g.add(ij); X.iodJ = ij;
  noShadow(lathe([[0, 0], [0.025, 0], [0.026, 0.004], [0.026, 0.075], [0.0275, 0.077], [0.0245, 0.075], [0.0245, 0.004], [0, 0.004]], M.glass, ij, 0, 0, 0, 40), 3);
  const iM = std(0x2b2236, 0.3, 0.6); for (let i = 0; i < 12; i++) { const s = box(0.004, 0.0015, 0.003, iM, ij, (Math.random() - 0.5) * 0.03, 0.005, (Math.random() - 0.5) * 0.03); s.rotation.y = Math.random() * 3; }
  noShadow(cyl(0.0242, 0.0242, 0.066, new THREE.MeshBasicMaterial({ color: 0x9a6a3a, transparent: true, opacity: 0.16, depthWrite: false }), ij, 0, 0.04, 0, 30), 2); // vapeurs de diiode
  X.iodLid = noShadow(cyl(0.03, 0.03, 0.003, M.glass, ij, 0, 0.0785, 0, 36), 3);
  noShadow(mesh(new THREE.CylinderGeometry(0.0262, 0.0262, 0.02, 40, 1, true, -2.6, 1.9), std(0xffffff, 0.6, 0, { map: canvasTex(512, 180, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "#6b3f1f"; c.fillRect(0, 0, w, 30); c.fillStyle = "#111"; c.textAlign = "center"; c.font = "bold 44px Arial"; c.fillText("Cuve à diiode I₂", w / 2, 92); c.font = "28px Arial"; c.fillText("révélation", w / 2, 140); }) }), ij, 0, 0.045, 0));
  tool("iode", ij, [0, 0.095, 0]);
  X.plateC = document.createElement("canvas"); X.plateC.width = 128; X.plateC.height = 320; X.plateT = new THREE.CanvasTexture(X.plateC); X.plateT.encoding = THREE.sRGBEncoding; X.plateT.anisotropy = 8;
  const pl = new THREE.Group(); pl.position.set(0.02, 0.0025, 0.13); pl.rotation.set(-Math.PI / 2, 0, 0); g.add(pl); X.plate = pl;
  box(0.03, 0.075, 0.0012, std(0xd8dde2, 0.4, 0.4), pl, 0, 0.0375, -0.0004); const face = new THREE.Mesh(new THREE.PlaneGeometry(0.0296, 0.0746), new THREE.MeshStandardMaterial({ map: X.plateT, roughness: 0.9 })); face.position.set(0, 0.0375, 0.0003); pl.add(face);
  const fb = face.clone(); fb.rotation.y = Math.PI; fb.position.z = -0.0011; fb.material = std(0xf4f5f2, 0.9); pl.add(fb);
  tool("plaque", pl, [0, 0.05, 0.01]);
  const cp = new THREE.Group(); cp.position.set(0.005, 0, 0.19); g.add(cp); X.capil = cp;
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
    bPos: "valet", n0: 0, nl: 0, na: 0, ne: 0, nac: 0, Vlin: 0, Vanh: 0, ponce: 0, ep: { l: 0, a: 0 }, epFlow: null,
    refr: "up", hose: null, water: false, heat: false, T: 20, reflux: 0, heatMin: 0, bumps: 0, loss: 0, lostV: 0, nextBump: 3, bumpT: 0, maxT: 20, xPour: 0,
    poured: false, amp: { ne: 0, nl: 0, na: 0, acO: 0, acA: 0, salt: 0, hc: 0, w: 0, emul: 0, stop: true, gas: 0, fizz: 0, washes: 0, hcAdds: 0, shakes: 0, needShake: false, seen: false, fizzSeen: false, drains: 0 }, ampAt: "ring",
    bkW: 50, Vw: 0, Vhc: 0, bkAq: { v: 0, org: 0 }, lostOrg: 0, drain: null, funV: 0, vialV: 0, prod: { ne: 0, nl: 0, na: 0, ac: 0, w: 0 }, collected: false,
    pourArc: null, fall: null, puffT: 0, ans: {}, ansK: {}, miss: 0, tblShown: false, cur: null,
    ccm: { dep: 0, s: null, t: 0, inTank: false, over: 0, hf: null, hE: null, hL: null, rev: false },
  });
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); t.obj.scale.set(1, 1, 1); }
  for (const c of [X.anhB.userData.cap, X.linB.userData.cap, X.ponceJ.userData.cap, X.hcB.userData.cap, X.ampStop]) { const u = c.userData; if (u.off && u.par) { u.par.attach(c); c.position.copy(u.p); c.rotation.copy(u.r); u.off = false; } }
  X.funnel.visible = false; X.fall.visible = false; X.arcPour.visible = false; X.sinkStream.visible = false; X.flowIn.visible = false; X.bigBub.visible = false; X.puff.visible = false;
  X.ponceIn.children.forEach((p) => (p.visible = false)); X.ampTip.visible = false; X.funLiq.visible = false; X.funDrip.visible = false; X.vialLiq.visible = false; X.ampKey.rotation.set(0, 0, 0); X.tankLid.position.set(0, 0.1035, 0); X.iodLid.position.set(0, 0.0785, 0); drawPlate();
  X.valet.visible = true; X.bValet.visible = false; X.neckClamp.visible = false;
  X.hoseG.clear(); X.heatLed.material.emissiveIntensity = 0.05; X.mantleM.emissiveIntensity = 0; X.lcdH.set("--:--", ""); X.faucetH.rotation.set(0, 0, 0);
  if (!keepAttempt) $("#events").innerHTML = ""; $("#btnEval").hidden = true; const sp = $("#btnSpeed"); if (sp) sp.textContent = "⏩ ×" + ST.acc;
  if (typeof renderTable === "function") renderTable();
}
/* chimie : quantités (mol) et volumes (mL) */
const Vball = () => ST.nl * VM.l + ST.na * VM.a + ST.ne * VM.e + ST.nac * VM.ac;
const conv = () => (ST.n0 > 0 ? ST.ne / ST.n0 : 0);
const coolOK = () => ST.T < 45;
const orgV = () => { const A = ST.amp; return A.ne * VM.e + A.nl * VM.l + A.na * VM.a + A.acO * VM.ac; };
const aqV = () => { const A = ST.amp; return A.w + A.acA * VM.ac + A.salt * VM.salt; };
const prodV = () => { const P = ST.prod; return P.ne * VM.e + P.nl * VM.l + P.na * VM.a + P.ac * VM.ac + P.w; };
/* ampoule : eau ↔ phase organique (k = 1 : une agitation complète ; petit k : simple contact pendant le repos) */
function ampMix(k) {
  const A = ST.amp; if (A.w <= 0.1 || k <= 0) return;
  const h = A.na * 0.85 * k; A.na -= h; // anhydride + eau → 2 acide acétique
  const tot = A.acO + A.acA + 2 * h; A.acO += (tot * 0.06 - A.acO) * k; A.acA = tot - A.acO; // l'acide passe surtout dans l'eau
  neutralize(k);
}
function neutralize(k) { const A = ST.amp; if (A.hc <= 1e-6) return; let r = Math.min(A.hc, A.acA * Math.min(1, k * 3)); A.hc -= r; A.acA -= r; A.salt += r; const r2 = Math.min(A.hc, A.acO * Math.min(1, k)); A.hc -= r2; A.acO -= r2; A.salt += r2; r += r2; if (r <= 0) return; /* à la limite des deux phases, l'acide de la phase organique réagit aussi */ A.gas += r * 1000; if (r > 2e-6) { A.fizz = Math.min(1, A.fizz + r * 300); if (!A.fizzSeen) { A.fizzSeen = true; log("info", "Effervescence dans l'ampoule : des bulles de gaz se forment au contact de l'hydrogénocarbonate.", "hc"); renderTable(); } } }

const WHY = {
  ballon: `<p>Le ballon à fond rond se chauffe uniformément dans le chauffe-ballon et supporte l'ébullition. Il est tenu par le col sous le réfrigérant.</p>`,
  lin: `<p>Le <b>linalol</b> C₁₀H₁₈O est un alcool présent dans la lavande. On en mesure 5 mL à l'éprouvette graduée.</p>`,
  anh: `<p>L'<b>anhydride acétique</b> C₄H₆O₃ réagit avec le linalol. On en met 10 mL : il est <b>en excès</b>, pour que presque tout le linalol réagisse. Il est corrosif et ses vapeurs piquent : gants et lunettes.</p><p class="eq">C₁₀H₁₈O + C₄H₆O₃ → C₁₂H₂₀O₂ + C₂H₄O₂</p>`,
  reagents: `<p>La réaction a besoin des deux réactifs : le linalol et l'anhydride acétique.</p>`,
  ep: `<p>L'éprouvette graduée mesure un volume à ±0,5 mL. On lit le bas du ménisque, l'œil à sa hauteur.</p>`,
  ponce: `<p>Les grains de <b>pierre ponce</b> sont poreux : ils font naître de petites bulles régulières et évitent les <b>soubresauts</b> (grosses bulles brutales).</p>`,
  bump: `<p><b>Soubresaut</b> : sans pierre ponce, le liquide surchauffe puis bout d'un coup. Du mélange est projeté hors du ballon : perte de matière et danger.</p>`,
  refr: `<p>Le <b>réfrigérant à boules</b> condense les vapeurs, qui retombent goutte à goutte dans le ballon : c'est le <b>chauffage à reflux</b>. On chauffe à l'ébullition pour <b>accélérer la réaction</b>, <b>sans perdre</b> de réactif ni de produit. Le haut reste ouvert.</p>`,
  hose: `<p>L'eau froide entre par le <b>bas</b> du réfrigérant et sort par le <b>haut</b> : le manchon se remplit entièrement et refroidit bien.</p>`,
  hoseHaut: `<p>Eau branchée à l'envers (entrée en haut) : le manchon ne se remplit pas, le réfrigérant refroidit mal et des vapeurs s'échappent.</p>`,
  noWater: `<p>Sans eau dans le réfrigérant, les vapeurs ne sont pas condensées : elles s'échappent par le haut. On perd du réactif, et les vapeurs d'anhydride acétique sont irritantes.</p>`,
  noRefr: `<p>Chauffer à l'ébullition sans réfrigérant : les vapeurs partent dans la salle. C'est justement ce que le reflux évite.</p>`,
  heat: `<p>Le chauffe-ballon porte le mélange à l'ébullition (≈ 130 °C). La <b>température</b> accélère la réaction. Ici le temps est <b>accéléré</b> (bouton ⏩ en haut).</p>`,
  heatEmpty: `<p>On allume le chauffe-ballon seulement quand le ballon rempli est en place.</p>`,
  reflux: `<p>Pendant le reflux, les vapeurs montent dans le réfrigérant, se condensent et retombent. Il faut ≈ 30 min pour que presque tout le linalol réagisse.</p>`,
  short: `<p>Chauffage trop court : une partie du linalol n'a pas réagi. Le produit contient moins d'acétate de linalyle.</p>`,
  stop: `<p>On arrête le chauffage et on <b>laisse l'eau circuler</b> pendant le refroidissement.</p>`,
  cool: `<p>On attend que le ballon soit tiède (&lt; 45 °C) avant de démonter et de verser : sinon des vapeurs irritantes s'échappent.</p>`,
  openHot: `<p>Réfrigérant retiré à chaud : vapeurs piquantes d'anhydride et d'acide acétique dans la salle.</p>`,
  hotPour: `<p>Mélange versé encore chaud dans l'ampoule : vapeurs irritantes, et l'eau ajoutée ensuite réagit vivement avec l'anhydride chaud.</p>`,
  amp: `<p>L'<b>ampoule à décanter</b> sépare deux liquides qui ne se mélangent pas. Elle est posée dans un anneau ; son <b>robinet</b> reste fermé quand on la remplit, et on verse par le haut, sans le bouchon.</p>`,
  eau: `<p>On ajoute de l'<b>eau distillée</b> : l'anhydride acétique restant réagit avec l'eau et devient de l'<b>acide acétique</b>, très soluble dans l'eau. L'acétate de linalyle, lui, ne se dissout pas dans l'eau.</p><p class="eq">C₄H₆O₃ + H₂O → 2 C₂H₄O₂</p>`,
  shake: `<p>On <b>bouche</b> l'ampoule, on la retourne et on l'agite : les deux liquides sont en contact sur une grande surface, l'acide acétique passe dans l'eau.</p>`,
  degas: `<p>En agitant, la pression monte dans l'ampoule (vapeurs, CO₂). On la <b>dégaze</b> : ampoule retournée, robinet vers le haut, on ouvre le robinet un instant.</p>`,
  pop: `<p>Agitation sans dégazer : la pression pousse le bouchon, qui saute. Du liquide est projeté : perte de produit, et danger pour les yeux.</p>`,
  decant: `<p><b>Décantation</b> : au repos, les deux liquides se séparent. Le plus dense est en bas. L'acétate de linalyle (d ≈ 0,90) est moins dense que l'eau : la <b>phase organique</b> est en <b>haut</b>, la <b>phase aqueuse</b> en bas.</p>`,
  stopper: `<p>Pour faire couler par le robinet, on <b>enlève le bouchon</b> : l'air doit entrer par le haut pour remplacer le liquide qui sort. Bouché, presque rien ne coule.</p>`,
  drain: `<p>On ouvre le robinet pour faire couler la <b>phase du bas</b> dans le bécher, et on le ferme quand la limite entre les deux phases arrive au robinet. Trop tard, le produit part avec l'eau.</p>`,
  hc: `<p>La solution d'<b>hydrogénocarbonate de sodium</b> (Na⁺ + HCO₃⁻) <b>neutralise</b> l'acide acétique resté dans le mélange : il devient de l'acétate de sodium, soluble dans l'eau. Il se dégage du <b>dioxyde de carbone</b> CO₂ (effervescence).</p><p class="eq">CH₃COOH + HCO₃⁻ → CH₃COO⁻ + CO₂ + H₂O</p>`,
  hcWash: `<p>Si l'eau acide du premier lavage est encore dans l'ampoule, l'hydrogénocarbonate est consommé par cette eau : il en reste moins pour l'acide de la phase organique. On fait d'abord couler la phase aqueuse.</p>`,
  filt: `<p>On recueille la <b>phase organique</b> (le produit) par le haut de l'ampoule, à travers un entonnoir garni de <b>papier filtre</b>, dans un flacon propre.</p>`,
  aqLeft: `<p>Phase aqueuse pas entièrement évacuée : de l'eau passe avec le produit, qui devient trouble.</p>`,
  qs: `<p>Réponds dans le tableau : chaque réponse s'appuie sur ce que tu as vu pendant la manipulation.</p>`,
  bilan: `<p>Le bilan compare ce qui est réellement dans ton flacon : acétate de linalyle, linalol qui n'a pas réagi, acide et anhydride restants, eau.</p>`,
  odor: `<p>L'acétate de linalyle a une odeur douce de lavande. Une odeur de vinaigre signale de l'acide acétique (ou de l'anhydride) qui n'a pas été éliminé.</p>`,
  ccm: `<p>La <b>chromatographie sur couche mince</b> (CCM) sert à <b>identifier</b> une espèce chimique. On dépose le produit P à côté de références : L (linalol, le réactif) et A (acétate de linalyle du commerce). L'éluant monte et entraîne chaque espèce à sa propre hauteur.</p>`,
  ccmRev: `<p>Les taches sont incolores : les vapeurs de <b>diiode</b> les colorent en brun. Si la tache de P est à la <b>même hauteur</b> que celle de A, le produit est de l'acétate de linalyle. Une tache de P à la hauteur de L signale du linalol qui n'a pas réagi.</p>`,
  ccmTop: `<p>Si le front de l'éluant atteint le haut de la plaque, on ne connaît plus la distance parcourue par l'éluant : le Rf est faux. On sort la plaque quand le front est à ≈ 1 cm du haut et on le marque aussitôt au crayon.</p>`,
  ccmLow: `<p>Plaque sortie trop tôt : l'éluant a peu monté, les taches sont proches et le Rf est imprécis.</p>`,
  ccmEarly: `<p>Révéler avant l'élution ne sépare rien : toutes les taches restent sur la ligne de dépôt.</p>`,
  rf: `<p class="eq">Rf = h(tache) / h(front de l'éluant)</p><p>Les deux hauteurs se mesurent depuis la ligne de dépôt. Deux taches qui ont le même Rf (dans le même éluant) correspondent à la même espèce chimique.</p>`,
  bin: `<p>Les mélanges acides et organiques vont au bidon de récupération, jamais à l'évier.</p>`,
};
const TOOL_HELP = [
  ["Linalol", "C₁₀H₁₈O, alcool de la lavande. Mesurer 5 mL à l'éprouvette (maintenir), puis verser dans le ballon."],
  ["Anhydride acétique", "C₄H₆O₃, corrosif. Mesurer 10 mL à l'éprouvette (excès), puis verser dans le ballon."],
  ["Éprouvette graduée 25 mL", "Remplir en maintenant, lire le bas du ménisque, verser dans le ballon."],
  ["Ballon 250 mL", "Dans le chauffe-ballon, sous le réfrigérant. Après refroidissement, son contenu va dans l'ampoule à décanter."],
  ["Pierre ponce", "2 à 3 grains avant de chauffer : ébullition régulière, pas de soubresaut."],
  ["Réfrigérant à boules", "Se descend sur le ballon ; eau : entrée en bas, sortie en haut ; haut toujours ouvert."],
  ["Robinet d'eau", "Fait circuler l'eau froide dans le réfrigérant pendant le chauffage et le refroidissement."],
  ["Chauffe-ballon", "Porte le mélange à l'ébullition ; l'afficheur indique la durée de chauffage."],
  ["Ampoule à décanter", "Bouchon enlevé pour verser et pour faire couler ; bouchée pour agiter (en dégazant) ; robinet ouvert en maintenant pour faire couler la phase du bas."],
  ["Eau distillée", "Lavage : transforme l'anhydride restant en acide acétique, qui part dans l'eau."],
  ["Hydrogénocarbonate de sodium", "Neutralise l'acide acétique restant (effervescence de CO₂)."],
  ["Bécher (phase aqueuse)", "Reçoit les phases aqueuses qu'on fait couler : on les jette au bidon."],
  ["Entonnoir et flacon", "Filtration de la phase organique : le produit se recueille dans le flacon."],
  ["Bac à déchets", "Tout vider pour recommencer un essai."],
  ["CCM : plaque, capillaire, cuves", "Dépôts L (linalol), A (acétate de linalyle du commerce), P (produit) sur la ligne à 1 cm ; élution dans la cuve fermée ; sortir avant que le front atteigne le haut et le marquer ; révéler au diiode ; Rf = h(tache) / h(front)."],
];
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${clk(ST.simT)}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3200); }

const CAMS = {
  wide: { p: [0.04, 0.78, 1.1], t: [0.04, 0.2, -0.12] }, fl: { p: [-0.3, 0.38, 0.6], t: [-0.42, 0.08, 0.08] },
  ep: { p: [-0.06, 0.32, 0.45], t: [-0.19, 0.11, 0.1] }, mont: { p: [0.36, 0.52, 0.42], t: [0.02, 0.26, -0.22] }, ball: { p: [0.16, 0.26, 0.12], t: [0.02, 0.12, -0.22] },
  cond: { p: [0.36, 0.58, 0.26], t: [0.08, 0.34, -0.26] }, amp: { p: [0.44, 0.36, 0.3], t: [0.3, 0.2, -0.05] }, ampLow: { p: [0.42, 0.22, 0.22], t: [0.3, 0.14, -0.05] },
  ampPour: { p: [0.42, 0.42, 0.38], t: [0.27, 0.27, -0.05] }, filt: { p: [0.6, 0.3, 0.42], t: [0.46, 0.1, 0.1] }, ccm: { p: [0.0, 0.3, 0.44], t: [-0.03, 0.05, 0.08] },
  tank: () => { const t = X.tank.position; return { p: [t.x, 0.085, t.z + 0.15], t: [t.x, 0.043, t.z] }; }, plate: () => { const c = gpos(X.plate, [0, 0.0375, 0]); const f = innerWidth / innerHeight < 1.4 ? 1.7 : 1.4; return { p: [c.x, c.y + 0.088 * f, c.z + 0.036 * f], t: [c.x, c.y, c.z - 0.002] }; }, bin: { p: [-0.42, 0.4, 0.2], t: [-0.6, 0.06, -0.34] },
};
let camFocus = null, camBusy = false;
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
  const mounted = ST.refr === "on", inHeat = ST.bPos === "heat", started = ST.heatMin > 0, A = ST.amp;
  if (!ST.poured) {
    if (!inHeat && !started) __step({ on: "ballon", k: "Ballon", t: "Place le ballon dans le chauffe-ballon, sous le réfrigérant.", why: "ballon", cam: "mont" });
    if (ST.Vlin < 4.8 && !mounted && !started) {
      if (ST.ep.l + ST.Vlin < 4.8 || ST.ep.a > 0.3) __step({ on: "linalol", k: "Linalol", t: "Mesure 5 mL de linalol dans l'éprouvette (maintiens le bouton), lis le bas du ménisque.", why: "lin", cam: "ep", v: g1(ST.ep.l + ST.ep.a) + " mL" });
      __step({ on: "ep", k: "Éprouvette", t: "Verse le linalol dans le ballon (par l'entonnoir).", why: "lin", cam: "mont" });
    }
    if (ST.Vanh < 9.6 && !mounted && !started) {
      if (ST.ep.a + ST.Vanh < 9.6 || ST.ep.l > 0.3) __step({ on: "anhydride", k: "Anhydride acétique", t: "Mesure 10 mL d'anhydride acétique dans l'éprouvette (maintiens).", why: "anh", cam: "ep", v: g1(ST.ep.l + ST.ep.a) + " mL" });
      __step({ on: "ep", k: "Éprouvette", t: "Verse l'anhydride acétique dans le ballon.", why: "anh", cam: "mont" });
    }
    if (!ST.ponce && !mounted && !started) __step({ on: "ponce", k: "Pierre ponce", t: "Ajoute 2 à 3 grains de pierre ponce dans le ballon.", why: "ponce", cam: "ball" });
    if (ST.reflux < 30 && !ST.flags.cooling) {
      if (!mounted) __step({ on: "refr", k: "Réfrigérant", t: "Descends le réfrigérant à boules et ajuste-le sur le col du ballon.", why: "refr", cam: "mont" });
      if (!ST.hose) __step({ on: "refr", k: "Eau", t: "Branche les tuyaux d'eau : entrée en bas, sortie en haut.", why: "hose", cam: "cond" });
      if (!ST.water) __step({ on: "eau", k: "Robinet", t: "Ouvre le robinet : l'eau froide doit circuler dans le réfrigérant.", why: "hose", cam: "cond" });
      if (!ST.heat) __step({ on: "chauffe", k: "Chauffe-ballon", t: "Allume le chauffe-ballon : on porte le mélange à ébullition douce.", why: "heat", cam: "mont" });
      __step({ on: "chauffe", k: "Reflux", t: ST.T < TB - 1 ? "Le mélange chauffe… attends l'ébullition (bulles, gouttes qui retombent du réfrigérant)." : "Ébullition douce et reflux : laisse chauffer 30 min (temps accéléré, ⏩ en haut).", why: "reflux", cam: "ball", v: "reflux " + Math.floor(ST.reflux) + " min · " + Math.round(ST.T) + " °C" });
    }
    if (ST.heat) __step({ on: "chauffe", k: "Chauffe-ballon", t: "30 min de reflux : éteins le chauffage (l'eau continue de couler).", why: "stop", cam: "mont", v: "reflux " + Math.floor(ST.reflux) + " min" });
    if (!coolOK()) __step({ on: "chauffe", k: "Refroidir", t: "Laisse refroidir le ballon sous le réfrigérant, eau ouverte, jusqu'à moins de 45 °C.", why: "cool", cam: "ball", v: Math.round(ST.T) + " °C" });
    if (ST.water) __step({ on: "eau", k: "Robinet", t: "Ballon tiède : ferme l'eau.", why: "cool", cam: "cond" });
    if (mounted) __step({ on: "refr", k: "Réfrigérant", t: "Remonte le réfrigérant pour libérer le ballon.", why: "cool", cam: "mont" });
    if (A.stop) __step({ on: "ampoule", k: "Bouchon", t: "Enlève le bouchon de l'ampoule à décanter (son robinet est fermé).", why: "amp", cam: "amp" });
    __step({ on: "ballon", k: "Ampoule", t: "Verse le contenu refroidi du ballon dans l'ampoule à décanter.", why: "amp", cam: "ampPour" });
  }
  if (!ST.collected) {
    if (!A.washes && !A.hcAdds) { if (A.stop) __step({ on: "ampoule", k: "Bouchon", t: "Enlève le bouchon pour verser l'eau.", why: "amp", cam: "amp" }); __step({ on: "eauD", k: "Eau distillée", t: "Ajoute l'eau distillée dans l'ampoule : l'anhydride restant devient de l'acide acétique, qui passe dans l'eau.", why: "eau", cam: "ampPour" }); }
    if (A.needShake) { if (!A.stop) __step({ on: "ampoule", k: "Bouchon", t: "Bouche l'ampoule avant de l'agiter.", why: "shake", cam: "amp" }); __step({ on: "ampoule", k: "Agiter", t: "Agite l'ampoule retournée, en la dégazant par le robinet.", why: "degas", cam: "amp" }); }
    if (aqV() > 0.3) {
      if (A.emul > 0.05) __step({ on: "ampoule", k: "Décantation", t: "Laisse reposer l'ampoule sur son anneau : les deux phases se séparent.", why: "decant", cam: "amp" });
      if (A.stop) __step({ on: "ampoule", k: "Bouchon", t: "Enlève le bouchon : sinon l'air ne rentre pas et rien ne coule par le robinet.", why: "stopper", cam: "amp" });
      __step({ on: "ampoule", k: "Robinet", t: "Ouvre le robinet (maintiens) pour faire couler la phase du bas dans le bécher ; relâche quand la limite des deux phases arrive au robinet.", why: "drain", cam: "ampLow", v: g1(aqV()) + " mL en bas" });
    }
    if (!A.hcAdds) __step({ on: "nahco3", k: "NaHCO₃", t: "Ajoute la solution d'hydrogénocarbonate de sodium dans l'ampoule, pour neutraliser l'acide acétique restant.", why: "hc", cam: "ampPour" });
    if (A.stop) __step({ on: "ampoule", k: "Bouchon", t: "Enlève le bouchon pour verser la phase organique.", why: "filt", cam: "amp" });
    __step({ on: "ampoule", k: "Filtration", t: "Verse la phase organique par le haut de l'ampoule dans l'entonnoir garni de papier filtre.", why: "filt", cam: "filt" });
  }
  if (ST.funV > 0.05) __step({ on: "ffun", k: "Filtration", t: "Le produit traverse le papier filtre et coule dans le flacon.", why: "filt", cam: "filt", v: g1(ST.vialV) + " mL" });
  if (ST.vialV > 0.2 && ST.funV <= 0.05) {
    const C = ST.ccm;
    if (!C.dep) __step({ on: "plaque", k: "CCM", t: "Identifie ton produit par CCM : dépose L (linalol), A (acétate de linalyle du commerce) et P (ton produit) sur la ligne de dépôt.", why: "ccm", cam: "plate" });
    if (C.hf == null && !C.inTank) __step({ on: "cuve", k: "Élution", t: "Place la plaque dans la cuve d'élution fermée.", why: "ccm", cam: "ccm" });
    if (C.inTank) __step({ on: "cuve", k: "Élution", t: "L'éluant monte : sors la plaque avant qu'il atteigne le haut, et marque le front.", why: "ccmTop", cam: "tank", v: "front " + g1(ccmD()) + " cm" });
    if (!C.rev) __step({ on: "iode", k: "Révélation", t: "Révèle la plaque aux vapeurs de diiode, puis compare les taches.", why: "ccmRev", cam: "ccm" });
    if (C.rev && ST.ans.rf == null) __step({ on: "plaque", k: "Rf", t: "Ouvre « Mesures » : calcule Rf = h / h_f pour la tache de ton produit, et compare avec A.", why: "rf", cam: "plate" });
  }
  if (Object.keys(QS).some((k) => ST.ans[k] == null)) __step({ on: "vial", k: "Questions", t: "Ouvre « Mesures » et réponds aux questions sur ce que tu as observé.", why: "qs", cam: null });
  __step({ on: "vial", k: "Bilan", t: "Clique sur Évaluer pour voir ce que contient vraiment ton flacon.", why: "bilan", cam: "filt" });
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !ST.poured;
  const key = g.on + g.t.slice(0, 24); if (key === lastKey) return; lastKey = key;
  el.querySelector(".n").textContent = "Guide"; el.querySelector(".k").textContent = g.k; el.querySelector(".t").textContent = g.t; el.querySelector(".h").textContent = g.h || "";
  const camHeld = (CAM_FIX.has(camFocus) && (isBusy() || ST.camNext)) || (camFocus === "plate" && ST.ccm.rev);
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
const isBusy = () => ST.busy || ST.q.length > 0 || !!ST.epFlow || !!ST.drain;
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

/* ------------------------------------------------------------ actions : ballon, éprouvette */
const posOf = (k) => (k === "heat" ? P_HEAT : P_VALET);
function moveBallon(to) {
  if (isBusy()) return busyToast(); if (ST.bPos === to) return; if (!ballonFree()) return toast("Le réfrigérant est fixé sur le ballon : remonte-le d'abord.");
  if (ST.bPos === "heat" && !coolOK()) once("hotMove", "warn", "Ballon chaud sorti du chauffe-ballon (" + Math.round(ST.T) + " °C) : attention aux brûlures.", "cool");
  const from = ST.bPos, b = X.ballon, p1 = posOf(to), lift = 0.2; look(to === "heat" ? "mont" : "fl");
  go(b, [
    { pre: () => { ST.bPos = "move"; X.neckClamp.visible = false; }, to: () => [b.position.x, lift, b.position.z + (from === "heat" ? 0.16 : 0)], dur: 0.7, up: 0 },
    { to: [p1[0], lift, p1[2] + (to === "heat" ? 0.16 : 0)], dur: 1.0, up: 0.03 },
    { to: [p1[0], lift, p1[2]], dur: to === "heat" ? 0.6 : 0.01, up: 0 },
    { to: p1, dur: 0.7, up: 0, at: () => { ST.bPos = to; X.neckClamp.visible = to === "heat"; log("info", to === "heat" ? "Ballon placé dans le chauffe-ballon et pincé par le col." : "Ballon reposé sur son valet de liège.", "ballon"); } },
  ]);
}
const EPB = (k) => (k === "l" ? X.linB : X.anhB), EPN = (k) => (k === "l" ? "linalol" : "anhydride");
/* linalol et anhydride : remplissage maintenu de l'éprouvette (≈ 3 mL/s), puis versement dans le ballon */
function startEp(kind) {
  const F0 = ST.epFlow; if (F0) { if (F0.kind === kind && !F0.back) { F0.on = true; F0.short = null; F0.idle = 0; L.ctl.enabled = false; } else busyToast(); return; }
  if (isBusy()) return busyToast(); if (ST.ep.l + ST.ep.a >= 25) return toast("L'éprouvette est pleine (25 mL) : verse-la d'abord.");
  const j = EPB(kind), e = X.ep.position; L.ctl.enabled = false; showProduct(j, camPour(gpos(X.ep, [0, 0.212, 0]), 1.3), null, null, 0.55, 0); toast("Le flacon s'ouvre et se penche : garde le bouton appuyé pour remplir l'éprouvette.");
  ST.epFlow = { kind, on: true, ready: false, back: false, idle: 0, v0: ST.ep[kind] };
  capOff(j.userData.cap, [j.position.x + 0.055, 0.009, j.position.z + 0.045]);
  const o = pose(e.x - 0.003, 0.25, -1.85, 0.136);
  go(j, [{ to: [o[0] - 0.02, o[1] + 0.06, e.z], dur: 0.8, up: 0.06 }, { to: [o[0], o[1], e.z], rot: [0, 0, -1.85], dur: 0.6, up: 0, at: () => { if (ST.epFlow) ST.epFlow.ready = true; } }]);
}
function stopEp() { const F = ST.epFlow; if (!F || !F.on) return; if (!F.ready) { F.short = 1.0; return; } F.on = false; F.idle = 1.4; L.ctl.enabled = true; const v = ST.ep[F.kind] - F.v0; if (v > 0.05) { log("info", "Éprouvette : " + g1(ST.ep.l + ST.ep.a) + " mL (" + (F.kind === "l" ? "linalol" : "anhydride acétique") + ").", "ep"); F.v0 = ST.ep[F.kind]; } }
function epBack() { const F = ST.epFlow, j = EPB(F.kind); F.back = true; go(j, [Object.assign(homeOf(EPN(F.kind)), { dur: 0.9, up: 0.06, at: () => { ST.epFlow = null; } })]); capOn(j.userData.cap); }
function epAdd(kind, v) {
  if (isBusy()) return busyToast(); const j = EPB(kind), e = X.ep.position; showProduct(j, camPour(gpos(X.ep, [0, 0.212, 0]), 1.3));
  capOff(j.userData.cap, [j.position.x + 0.055, 0.009, j.position.z + 0.045]);
  const o = pose(e.x - 0.003, 0.25, -1.75, 0.136);
  go(j, [{ to: [o[0] - 0.02, o[1] + 0.06, e.z], dur: 0.8, up: 0.06 }, { to: [o[0], o[1], e.z], rot: [0, 0, -1.75], dur: 0.5, up: 0, at: () => { ST.pourArc = { k: kind, t: 0.45, to: "ep" }; } }, { to: [o[0], o[1], e.z], dur: 0.5, up: 0, at: () => { ST.ep[kind] = Math.min(25, ST.ep[kind] + v); log("info", "Éprouvette : " + g1(ST.ep.l + ST.ep.a) + " mL.", "ep"); } }, Object.assign(homeOf(EPN(kind)), { dur: 0.9, up: 0.06 })]);
  capOn(j.userData.cap);
}
function epToBallon() {
  if (isBusy()) return busyToast(); const v = ST.ep.l + ST.ep.a; if (v < 0.2) return toast("L'éprouvette est vide.");
  if (!ballonFree()) return toast("Le réfrigérant est fixé : on verse avant de monter le réfrigérant."); if (ST.heatMin > 0) return toast("Le mélange a déjà été chauffé.");
  const e = X.ep, nt = neckTop(), EPO = pose(nt.x - 0.004, nt.y + 0.05, -2.0, 0.212); lookPour(nt);
  go(e, [
    { pre: () => { X.funnel.position.set(nt.x, nt.y - 0.022, nt.z); X.funnel.visible = true; }, to: [EPO[0] - 0.02, EPO[1] + 0.05, nt.z], dur: 0.9, up: 0.08 },
    { to: [EPO[0], EPO[1], nt.z], rot: [0, 0, -2.0], dur: 0.6, up: 0, at: () => { ST.pourArc = { k: ST.ep.l >= ST.ep.a ? "l" : "a", t: 1.4, to: "ballon" }; } },
    { to: [EPO[0], EPO[1], nt.z], dur: 1.5, up: 0, at: () => { const l = ST.ep.l, a = ST.ep.a; ST.nl += (l * 0.87) / 154; ST.n0 += (l * 0.87) / 154; ST.na += (a * 1.08) / 102; ST.Vlin += l; ST.Vanh += a; ST.ep = { l: 0, a: 0 }; log("good", "Versé dans le ballon : " + (l > 0.1 ? g1(l) + " mL de linalol" : "") + (l > 0.1 && a > 0.1 ? " + " : "") + (a > 0.1 ? g1(a) + " mL d'anhydride acétique" : "") + ".", l > a ? "lin" : "anh"); } },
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
  if (isBusy()) return busyToast(); look("mont"); if (ST.T > 55) once("openHot", "warn", "Réfrigérant retiré à " + Math.round(ST.T) + " °C : vapeurs piquantes d'anhydride et d'acide acétique libérées.", "openHot");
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
  if (on) { if (ST.bPos !== "heat" || Vball() < 1) once("heatEmpty", "warn", "Chauffe-ballon allumé sans ballon rempli.", "heatEmpty"); else { if (ST.refr !== "on") once("noRefr0", "warn", "Chauffage lancé sans réfrigérant.", "noRefr"); else if (!ST.water) once("noWater0", "warn", "Chauffage lancé sans eau dans le réfrigérant.", "noWater"); if (!ST.ponce) once("noPonce", "warn", "Chauffage sans pierre ponce.", "bump"); if (ST.nl <= 0 || ST.na <= 0) once("oneReag", "warn", "Il manque un des deux réactifs dans le ballon.", "reagents"); } log("info", "Chauffe-ballon allumé.", "heat"); }
  else { ST.flags.cooling = ST.reflux > 0.5 || ST.flags.cooling; if (ST.reflux < 20 && ST.heatMin > 0.5) once("short", "warn", "Chauffage arrêté après " + Math.floor(ST.reflux) + " min de reflux seulement.", "short"); log("info", "Chauffe-ballon éteint après " + Math.floor(ST.reflux) + " min de reflux. Refroidissement.", "stop"); }
}
/* ------------------------------------------------------------ actions : ampoule à décanter */
const ampTop = () => gpos(X.ampIn, [0, 0.31, 0]); // bouche de l'entonnoir posé sur le col
const ampSurf = () => gpos(X.ampIn, [0, ampH(orgV() + aqV()) + 0.002, 0]);
const ampRing = () => ST.ampAt === "ring";
function funnelOn() { const t = gpos(X.ampIn, [0, 0.286, 0]); X.funnel.position.set(t.x, t.y - 0.012, t.z); X.funnel.visible = true; }
function ampReady(verb) { if (isBusy()) { busyToast(); return false; } if (!ampRing()) { toast("L'ampoule n'est pas sur son anneau."); return false; } if (ST.amp.stop) { toast("Enlève d'abord le bouchon de l'ampoule pour " + verb + "."); return false; } return true; }
function pourBallon() {
  if (!ballonFree()) return toast("Remonte d'abord le réfrigérant."); if (Vball() < 1) return toast("Le ballon est vide."); if (ST.poured) return toast("Le contenu du ballon a déjà été versé.");
  if (!ampReady("y verser le mélange")) return;
  const b = X.ballon, from = ST.bPos, t = ampTop(), o = pose(t.x - 0.006, t.y + 0.035, -2.1, 0.139); look("ampPour");
  if (!coolOK()) once("hotPour", "warn", "Mélange versé à " + Math.round(ST.T) + " °C, sans attendre le refroidissement.", "hotPour");
  if (ST.heatMin < 0.5) once("noHeat", "warn", "Mélange versé sans avoir été chauffé : la réaction a à peine commencé.", "short");
  go(b, [
    { pre: () => { ST.bPos = "move"; X.neckClamp.visible = false; }, to: () => [b.position.x, 0.42, b.position.z + (from === "heat" ? 0.16 : 0)], dur: 0.9, up: 0 },
    { to: [o[0] - 0.02, 0.44, t.z], dur: 1.0, up: 0.03, at: funnelOn },
    { to: [o[0], o[1], t.z], rot: [0, 0, -2.1], dur: 0.8, up: 0, at: () => { ST.pourArc = { k: "mix", t: 1.6, to: "amp" }; } },
    { to: [o[0], o[1], t.z], dur: 1.8, up: 0, at: transferToAmp },
    { to: [o[0] - 0.02, 0.44, t.z], rot: [0, 0, 0], dur: 0.6, up: 0, at: () => { X.funnel.visible = false; } },
    { to: [P_VALET[0], 0.22, P_VALET[2]], dur: 1.0, up: 0.04 },
    { to: P_VALET, dur: 0.6, up: 0, at: () => { ST.bPos = "valet"; look("amp"); } },
  ]);
}
function transferToAmp() {
  const A = ST.amp, f = 1 - ST.loss; A.ne += ST.ne * f; A.nl += ST.nl * f; A.na += ST.na * f; A.acO += ST.nac * f; ST.xPour = conv(); ST.poured = true; ST.flags.pouredT = ST.T;
  ST.nl = ST.na = ST.ne = ST.nac = 0;
  log("good", "Mélange versé dans l'ampoule à décanter (" + g1(orgV()) + " mL) : un seul liquide, limpide, jaune pâle.", "amp");
}
function pourWater() {
  if (ST.bkW < 1) return toast("Le bécher d'eau distillée est vide."); if (!ampReady("verser l'eau")) return;
  const bk = X.bkW, t = ampTop(), th = -1.9, rim = tiltOff([0.036, 0.097], th), o = [t.x + 0.004 - rim[0], t.y + 0.03 - rim[1]];
  showProduct(bk, CAMS.ampPour, bk);
  go(bk, [
    { pre: funnelOn, to: [o[0] - 0.03, o[1] + 0.06, t.z], dur: 1.0, up: 0.06 },
    { to: [o[0], o[1], t.z], rot: [0, 0, th], dur: 0.7, up: 0, at: () => { ST.pourArc = { k: "w", t: 1.6, to: "amp" }; } },
    { to: [o[0], o[1], t.z], dur: 1.8, up: 0, at: () => { const A = ST.amp, v = ST.bkW; ST.bkW = 0; A.w += v; ST.Vw += v; A.washes++; A.needShake = true; if (!A.seen && orgV() > 0.2) A.seen = false; log("good", "Eau distillée versée dans l'ampoule (" + g1(v) + " mL) : deux liquides qui ne se mélangent pas.", "eau"); if (!ST.poured) once("waterFirst", "warn", "Eau versée avant le mélange réactionnel : l'ordre importe peu, mais pense à verser le contenu du ballon.", "amp"); } },
    Object.assign(homeOf("eauD"), { dur: 1.0, up: 0.06, at: () => { X.funnel.visible = false; } }),
  ]);
}
function pourHC() {
  if (!ampReady("verser la solution")) return; const A = ST.amp; if (A.hcAdds >= 3) return toast("Il y a déjà assez d'hydrogénocarbonate.");
  const j = X.hcB, t = ampTop(); showProduct(j, CAMS.ampPour, j);
  capOff(j.userData.cap, [j.position.x + 0.055, 0.009, j.position.z + 0.045]);
  const o = pose(t.x - 0.002, t.y + 0.03, -1.85, 0.136);
  go(j, [
    { pre: funnelOn, to: [o[0] - 0.02, o[1] + 0.06, t.z], dur: 0.9, up: 0.06 },
    { to: [o[0], o[1], t.z], rot: [0, 0, -1.85], dur: 0.6, up: 0, at: () => { ST.pourArc = { k: "hc", t: 1.6, to: "amp" }; } },
    { to: [o[0], o[1], t.z], dur: 1.8, up: 0, at: () => { if (A.acA > 0.02) once("hcOnWash", "warn", "NaHCO₃ versé alors que l'eau acide du lavage est encore dans l'ampoule : il est consommé par cette eau.", "hcWash"); A.w += 20; A.hc += 0.02; ST.Vhc += 20; A.hcAdds++; A.needShake = true; log("good", "20 mL de solution d'hydrogénocarbonate de sodium versés dans l'ampoule.", "hc"); neutralize(0.3); } },
    Object.assign(homeOf("nahco3"), { dur: 0.9, up: 0.06, at: () => { X.funnel.visible = false; } }),
  ]);
  capOn(j.userData.cap);
}
function ampStopper() {
  if (isBusy()) return busyToast(); if (!ampRing()) return; const A = ST.amp, c = X.ampStop; look("amp");
  if (A.stop) { capOff(c, [AMP[0] + 0.07, 0.009, AMP[2] + 0.09]); A.stop = false; log("info", "Bouchon de l'ampoule enlevé.", "stopper"); }
  else { capOn(c); A.stop = true; log("info", "Ampoule bouchée.", "shake"); }
}
function puff() { ST.puffT = 0.9; ST.amp.gas = 0; }
function shakeAmp(degas) {
  if (isBusy()) return busyToast(); const A = ST.amp; if (!ampRing()) return; if (orgV() + aqV() < 0.5) return toast("L'ampoule est vide.");
  if (!A.stop) return toast("Bouche d'abord l'ampoule : sinon le liquide sort quand on la retourne.");
  const a = X.amp, x = AMP[0], z = AMP[2], hy = 0.36, fz = z + 0.17; CAMS.shake = { p: [x + 0.05, 0.48, z + 0.62], t: [x, 0.33, fz] }; look("shake");
  const steps = [
    { pre: () => { ST.ampAt = "hand"; }, to: [x, hy, z], dur: 0.7, up: 0 },
    { to: [x, hy, fz], dur: 0.6, up: 0 },
    { to: [x, hy, fz], rot: [0, 0, 2.3], dur: 0.7, up: 0, at: degas ? () => { puff(); log("info", "Ampoule retournée, robinet vers le haut : on l'ouvre un instant pour dégazer.", "degas"); } : null },
  ];
  for (let i = 0; i < 8; i++) steps.push({ to: [x + (i % 2 ? -0.022 : 0.022), hy + (i % 2 ? 0.008 : -0.008), fz], rot: [0, 0, 2.3 + (i % 2 ? 0.14 : -0.14)], dur: 0.15, up: 0, at: i === 3 && degas ? puff : null });
  steps.push({ to: [x, hy, fz], rot: [0, 0, 2.3], dur: 0.2, up: 0, at: () => shakeDone(degas) });
  steps.push({ to: [x, hy, fz], rot: [0, 0, 0], dur: 0.7, up: 0 }, { to: [x, hy, z], dur: 0.6, up: 0 }, { to: [AMP[0], AMP[1], z], dur: 0.7, up: 0, at: () => { ST.ampAt = "ring"; look("amp"); } });
  go(a, steps);
}
function shakeDone(degas) {
  const A = ST.amp; ampMix(1); A.emul = 1; A.shakes++; A.needShake = false;
  if (degas) { puff(); log("good", "Ampoule agitée et dégazée (agitation nº " + A.shakes + ") : les deux liquides se mélangent en émulsion.", "degas"); }
  else if (A.gas > 3) { ST.flags.pop = true; const k = 0.85; A.ne *= k; A.nl *= k; A.na *= k; A.acO *= k; A.w *= 0.9; A.acA *= 0.9; A.salt *= 0.9; A.gas = 0; ST.puffT = 1.2; log("bad", "Le bouchon saute sous la pression du gaz : du liquide est projeté hors de l'ampoule !", "pop"); toast("Le bouchon a sauté : il fallait dégazer !", "bad"); }
  else { ST.flags.noDegas = true; log("warn", "Ampoule agitée sans dégazer : la pression monte à l'intérieur.", "degas"); }
}
/* robinet : on maintient pour faire couler la phase du bas (≈ 4 mL/s) */
function startDrain() {
  const D0 = ST.drain; if (D0) { if (!D0.back) { D0.on = true; L.ctl.enabled = false; } return; }
  if (isBusy()) return busyToast(); if (!ampRing()) return; if (orgV() + aqV() < 0.1) return toast("L'ampoule est vide.");
  look("ampLow"); L.ctl.enabled = false; ST.drain = { on: true, ready: false, back: false, v0: ST.bkAq.v, auto: !!ST.demo };
  if (ST.amp.stop) once("stopDrain", "warn", "Robinet ouvert avec le bouchon en place : l'air ne peut pas entrer, le liquide ne coule presque pas.", "stopper");
  go(X.ampKey, [{ rot: [Math.PI / 2, 0, 0], dur: 0.35, up: 0, at: () => { const D = ST.drain; if (!D) return; D.ready = true; if (D.stopAsked) stopDrain(); } }]);
}
function stopDrain() {
  const D = ST.drain; if (!D || D.back) return; if (!D.ready) { D.stopAsked = true; return; } D.on = false; D.back = true; L.ctl.enabled = true;
  const v = ST.bkAq.v - D.v0; if (v > 0.05) { ST.amp.drains++; log("info", "Robinet fermé : " + g1(v) + " mL coulés dans le bécher. Restent " + g1(aqV()) + " mL en bas et " + g1(orgV()) + " mL de phase organique.", "drain"); }
  go(X.ampKey, [{ rot: [0, 0, 0], dur: 0.3, up: 0, at: () => { ST.drain = null; } }]);
}
function takeAq(v) { const A = ST.amp, va = aqV(); if (va <= 0 || v <= 0) return 0; const k = Math.min(1, v / va); A.w *= 1 - k; A.acA *= 1 - k; A.salt *= 1 - k; A.hc *= 1 - k; ST.bkAq.v += va * k; return va * k; }
function takeOrg(v) { const A = ST.amp, vo = orgV(); if (vo <= 0 || v <= 0) return 0; const k = Math.min(1, v / vo); A.ne *= 1 - k; A.nl *= 1 - k; A.na *= 1 - k; A.acO *= 1 - k; ST.bkAq.v += vo * k; ST.bkAq.org += vo * k; ST.lostOrg += vo * k; return vo * k; }
function drainV(dv) {
  const A = ST.amp;
  if (A.emul > 0.15) { const vo = orgV(), va = aqV(), t = vo + va; if (t <= 0) return; takeOrg((dv * vo) / t); takeAq((dv * va) / t); once("drainEmul", "warn", "Robinet ouvert avant la fin de la décantation : un mélange des deux phases coule, on perd du produit.", "decant"); return; }
  const a = takeAq(Math.min(dv, aqV())); if (dv - a > 1e-6) { takeOrg(dv - a); if (ST.lostOrg > 0.3) once("overDrain", "warn", "Robinet fermé trop tard : de la phase organique (le produit) est partie dans le bécher.", "drain"); }
}
/* filtration : on verse la phase du haut par le col dans l'entonnoir garni de papier filtre */
function collectOrg() {
  const A = ST.amp; if (orgV() < 0.2) return toast("Il n'y a pas de phase organique à recueillir."); if (!ampReady("verser la phase du haut par le col")) return;
  if (A.emul > 0.15) once("collectEmul", "warn", "Phase organique versée avant la fin de la décantation.", "decant");
  const f = gpos(X.ffun, [0, 0.074, 0]), th = -2.0, nk = tiltOff([0, 0.287 - AYC], th), o = [f.x + 0.004 - nk[0], f.y + 0.03 - nk[1]]; look("filt");
  go(X.amp, [
    { pre: () => { ST.ampAt = "hand"; }, to: [AMP[0], 0.4, AMP[2]], dur: 0.8, up: 0 },
    { to: [o[0] - 0.02, 0.42, f.z], dur: 1.0, up: 0.03 },
    { to: [o[0], o[1], f.z], rot: [0, 0, th], dur: 0.7, up: 0, at: () => { ST.pourArc = { k: "org", t: 1.8, to: "fun" }; } },
    { to: [o[0], o[1], f.z], dur: 1.9, up: 0, at: transferOrg },
    { to: [o[0] - 0.02, 0.42, f.z], rot: [0, 0, 0], dur: 0.6, up: 0 },
    { to: [AMP[0], 0.4, AMP[2]], dur: 1.0, up: 0.03 },
    { to: AMP, dur: 0.7, up: 0, at: () => { ST.ampAt = "ring"; } },
  ]);
}
function transferOrg() {
  const A = ST.amp, P = ST.prod, vo = orgV(); P.ne += A.ne; P.nl += A.nl; P.na += A.na; P.ac += A.acO; A.ne = A.nl = A.na = A.acO = 0;
  let vw = 0; const va = aqV(); if (va > 0.8) { vw = Math.min(va, 0.3 * va + 0.5); const k = vw / va; A.w *= 1 - k; A.acA *= 1 - k; A.salt *= 1 - k; A.hc *= 1 - k; P.w += vw; once("aqLeft", "warn", "De la phase aqueuse restait dans l'ampoule : " + g1(vw) + " mL d'eau passent avec le produit.", "aqLeft"); }
  ST.funV += vo + vw; ST.collected = true; log("good", "Phase organique versée dans l'entonnoir (" + g1(vo) + " mL) : elle traverse le papier filtre et coule dans le flacon.", "filt");
}
function smell() { const P = ST.prod, ac = (P.ac + P.na) * VM.ac, lin = P.nl * VM.l; if (prodV() < 0.1) return toast("Le flacon est vide."); const t = ac > 0.4 ? "Odeur piquante de vinaigre : il reste de l'acide acétique." : lin > 0.6 ? "Odeur florale de lavande, un peu « verte » : il reste du linalol." : "Odeur douce et fruitée de lavande : c'est l'acétate de linalyle."; toast(t, ac > 0.4 ? "bad" : "good"); log("info", "On sent le produit (en rabattant les vapeurs avec la main) : " + t.toLowerCase(), "odor"); }
function emptyAll() {
  if (isBusy()) return busyToast(); if (ST.refr === "on") return toast("Remonte d'abord le réfrigérant."); look("bin");
  const had = Vball() > 0.5 && !ST.poured, b = X.ballon, from = ST.bPos, BO = pose(-0.615, 0.13, -2.1, 0.139), steps = [];
  if (had) steps.push({ pre: () => { ST.bPos = "move"; X.neckClamp.visible = false; }, to: () => [b.position.x, 0.24, b.position.z + (from === "heat" ? 0.16 : 0)], dur: 0.7, up: 0 }, { to: [BO[0] - 0.02, 0.24, -0.38], dur: 1.0, up: 0.04 }, { to: [BO[0], BO[1], -0.38], rot: [0, 0, -2.1], dur: 0.6, up: 0, at: () => { ST.pourArc = { k: "mix", t: 1.2, to: "bin" }; } }, { to: [BO[0], BO[1], -0.38], dur: 1.3, up: 0 }, { to: [BO[0] - 0.02, 0.24, -0.38], rot: [0, 0, 0], dur: 0.5, up: 0 });
  go(b, steps.concat([Object.assign(homeOf("ballon"), { dur: 1.0, up: 0.04, at: () => { resetState(true); log("info", "Tout est vidé dans le bidon de récupération et la verrerie rincée. Nouvel essai nº " + ST.attempts + ".", "bin"); toast("Nouvel essai.", ""); } })]));
}

/* ------------------------------------------------------------ CCM : identification du produit
   Plaque de silice 3 × 7,5 cm, ligne de dépôt à 1 cm ; trois dépôts : L = linalol (réactif), A = acétate de linalyle du commerce,
   P = produit synthétisé. Éluant cyclohexane / acétate d'éthyle ; révélation aux vapeurs de diiode (I₂ se fixe sur les doubles
   liaisons C=C : taches brunes). L'ester, moins polaire que l'alcool, monte plus haut : Rf(acétate de linalyle) ≈ 0,72,
   Rf(linalol) ≈ 0,38 (valeurs du modèle). Une tache de P à la hauteur de A identifie le produit ; une tache à la hauteur de L
   = linalol qui n'a pas réagi. Front : d = 6,0·√(t/9) cm (montée capillaire, temps accéléré). */
const RF_E = 0.72, RF_L = 0.38, CCM_MAX = 6.0, PX = 320 / 7.5, COLS = [0.2, 0.5, 0.8];
const ccmD = () => CCM_MAX * Math.min(1, Math.sqrt(ST.ccm.t / 9));
const ccmH = (rf, d, over) => Math.min(CCM_MAX, rf * d + over * 0.45);
function ccmSample() { const v = prodV(); if (v < 0.05) return null; const P = ST.prod; return { e: (P.ne * VM.e) / v, l: (P.nl * VM.l) / v }; }
const ccmLinP = () => { const C = ST.ccm; return !!(C.s && C.s.l > 0.04); }; // tache de linalol dans la colonne P
function drawPlate() {
  const c = X.plateC, x = c.getContext("2d"), w = c.width, h = c.height, C = ST.ccm || {}, Y = (cm) => h - cm * PX;
  x.fillStyle = "#f6f6f1"; x.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * 0.035})`; x.fillRect(Math.random() * w, Math.random() * h, 1.2, 1.2); }
  const d = C.inTank || C.hf != null ? (C.inTank ? ccmD() : C.hf) : 0;
  if (d > 0) { x.fillStyle = C.inTank ? "rgba(120,150,185,.34)" : "rgba(170,180,190,.1)"; x.fillRect(0, Y(1 + d), w, h - Y(1 + d)); if (C.inTank) { x.fillStyle = "rgba(90,120,160,.55)"; x.fillRect(0, Y(1 + d) - 1, w, 3); } }
  x.strokeStyle = "#8a8f95"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(6, Y(1)); x.lineTo(w - 6, Y(1)); x.stroke(); x.fillStyle = "#6d7278"; x.font = "bold 20px Arial"; x.textAlign = "center"; ["L", "A", "P"].forEach((t, i) => x.fillText(t, w * COLS[i], Y(0.35)));
  if (C.hf != null && !C.inTank) { x.setLineDash([6, 4]); x.beginPath(); x.moveTo(4, Y(1 + C.hf)); x.lineTo(w - 4, Y(1 + C.hf)); x.stroke(); x.setLineDash([]); x.font = "16px Arial"; x.fillText("front", w / 2, Y(1 + C.hf) - 6); }
  if (!C.dep) { X.plateT.needsUpdate = true; return; }
  const ov = C.over || 0, hE = d > 0 ? ccmH(RF_E, d, ov) : 0, hL = d > 0 ? ccmH(RF_L, d, ov) : 0, brown = C.rev;
  const spot = (cx, cm, a) => { x.fillStyle = brown ? `rgba(122,74,30,${a})` : `rgba(200,175,80,${a * 0.32})`; x.beginPath(); x.ellipse(cx, Y(1 + cm), 10, d > 0 ? 9 : 6, 0, 0, 7); x.fill(); if (brown) { x.fillStyle = `rgba(90,52,18,${a * 0.6})`; x.beginPath(); x.ellipse(cx, Y(1 + cm), 5.5, 4.5, 0, 0, 7); x.fill(); } };
  if (C.dep >= 1) spot(w * COLS[0], hL, 0.85);
  if (C.dep >= 2) spot(w * COLS[1], hE, 0.85);
  if (C.dep >= 3 && C.s) { if (C.s.e > 0.05) spot(w * COLS[2], hE, Math.min(0.85, 0.2 + C.s.e * 0.7)); if (ccmLinP()) spot(w * COLS[2], hL, Math.min(0.85, 0.15 + C.s.l * 3)); }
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
  if (isBusy()) return busyToast(); const s = ccmSample(); if (!s || ST.vialV < 0.2) return toast("Il faut d'abord le produit filtré dans le flacon pour l'identifier par CCM.");
  if (ST.ccm.dep) return toast("Les dépôts sont déjà faits sur cette plaque."); const P = X.plate.position, cp = X.capil; look("plate");
  const at = (k) => [P.x + (COLS[k] - 0.5) * 0.026, 0.005, P.z + 0.006];
  go(cp, [{ to: [at(0)[0], 0.06, P.z + 0.03], rot: [0, 0, 0.12], dur: 0.8, up: 0.05 }, { to: at(0), dur: 0.4, up: 0, at: () => { ST.ccm.dep = 1; drawPlate(); } },
    { to: [at(1)[0], 0.05, P.z + 0.03], dur: 0.5, up: 0.02 }, { to: at(1), dur: 0.4, up: 0, at: () => { ST.ccm.dep = 2; drawPlate(); } },
    { to: [at(2)[0], 0.05, P.z + 0.03], dur: 0.5, up: 0.02 }, { to: at(2), dur: 0.4, up: 0, at: () => { ST.ccm.dep = 3; ST.ccm.s = s; drawPlate(); log("good", "Trois dépôts sur la ligne de dépôt (au crayon, à 1 cm du bas) : L = linalol, A = acétate de linalyle du commerce, P = ton produit.", "ccm"); } },
    Object.assign(homeOf("capil"), { dur: 0.8, up: 0.05 })]);
}
function ccmElute() {
  if (isBusy()) return busyToast(); const C = ST.ccm; if (!C.dep) return toast("Fais d'abord les dépôts L, A et P sur la plaque."); if (C.inTank) return; if (C.hf != null) return toast("Cette plaque a déjà été éluée."); showProduct(X.tank, CAMS.tank(), X.plate, -1.0, 0.7);
  if (C.rev) once("revEarly", "warn", "Plaque révélée avant l'élution : les taches sont restées sur la ligne de dépôt.", "ccmEarly");
  plateTo("tank", () => { C.inTank = true; C.t = 0; C.over = 0; log("info", "Plaque placée dans la cuve fermée : l'éluant monte par capillarité.", "ccm"); });
}
function ccmOut() {
  if (isBusy()) return busyToast(); const C = ST.ccm; if (!C.inTank) return; look("tank");
  plateTo("out", () => { C.inTank = false; C.hf = Math.round(ccmD() * 10) / 10; if (C.over > 0.05) once("ccmTop", "warn", "Plaque sortie trop tard : le front de l'éluant a atteint le haut de la plaque, il n'est plus repérable.", "ccmTop"); else if (C.hf < 3) once("ccmLow", "warn", "Plaque sortie tôt : les taches sont peu séparées.", "ccmLow"); log("info", "Plaque sortie, front de l'éluant marqué au crayon : h_f = " + g1(C.hf) + " cm.", "ccm"); drawPlate(); renderTable(); });
}
function ccmReveal() {
  if (isBusy()) return busyToast(); const C = ST.ccm; if (!C.dep) return toast("La plaque est vierge."); if (C.inTank) return toast("La plaque est encore dans la cuve d'élution."); if (C.rev) return toast("La plaque est déjà révélée."); showProduct(X.iodJ, null, null, -1.25);
  plateTo("iode", () => { C.rev = true; if (C.hf != null) { C.hE = Math.round(ccmH(RF_E, C.hf, C.over) * 10) / 10; C.hL = Math.round(ccmH(RF_L, C.hf, C.over) * 10) / 10; } drawPlate(); log("good", "Révélation aux vapeurs de diiode : taches brunes." + (C.hf != null ? " Tache de A à h = " + g1(C.hE) + " cm, tache de L à h = " + g1(C.hL) + " cm." : ""), "ccmRev"); renderTable(); showTable(); });
}

/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o)), A = ST.amp;
  if (name === "ballon") {
    if (ST.bPos !== "heat" && ballonFree() && !ST.poured) I("🔥", "Placer dans le chauffe-ballon", () => moveBallon("heat"));
    if (ST.bPos !== "valet" && ballonFree() && ST.bPos !== "move") I("⭘", "Reposer sur le valet", () => moveBallon("valet"));
    if (Vball() > 1 && ballonFree() && !ST.poured) I("⬇", "Verser dans l'ampoule à décanter", pourBallon, { s: coolOK() ? "" : Math.round(ST.T) + " °C !" });
    if (!ballonFree()) I("ℹ", "Le réfrigérant est fixé sur le ballon", () => toast("Remonte le réfrigérant pour sortir le ballon."));
  }
  if (name === "linalol" || name === "anhydride") { const k = name === "linalol" ? "l" : "a"; I("⏬", "Remplir l'éprouvette", null, { hold: true, start: () => startEp(k), stop: stopEp, on: () => !!(ST.epFlow && ST.epFlow.on), s: "maintenir · ≈ 3 mL/s" }); I("💧", "+1 mL dans l'éprouvette", () => epAdd(k, 1)); }
  if (name === "ep") { if (ST.ep.l + ST.ep.a > 0.2) I("⬇", "Verser dans le ballon (" + g1(ST.ep.l + ST.ep.a) + " mL)", epToBallon); else I("ℹ", "Éprouvette vide : clique sur le linalol ou l'anhydride", () => toast("Remplis l'éprouvette depuis un des deux flacons.")); }
  if (name === "ponce") I("🪨", "Ajouter 2 à 3 grains dans le ballon", addPonce);
  if (name === "refr") {
    if (ST.refr === "up") I("⬇", "Descendre et ajuster sur le ballon", refrDown);
    else { if (!ST.hose) { I("💧", "Brancher l'eau : entrée en bas, sortie en haut", () => plugHose("bas")); I("💧", "Brancher l'eau : entrée en haut, sortie en bas", () => plugHose("haut"), { d: true }); } I("⬆", "Remonter le réfrigérant", refrUp, { d: ST.T > 55, s: ST.T > 55 ? "chaud !" : "" }); }
  }
  if (name === "eau") I(ST.water ? "⏹" : "🚰", ST.water ? "Fermer l'eau" : "Ouvrir l'eau", () => setWater(!ST.water));
  if (name === "chauffe") I(ST.heat ? "⏹" : "🔥", ST.heat ? "Éteindre le chauffage" : "Allumer le chauffage", () => setHeat(!ST.heat));
  if (name === "ampoule" && ampRing()) {
    const tot = orgV() + aqV();
    if (!ST.poured && Vball() > 1 && ballonFree()) I("⬇", "Y verser le contenu du ballon", pourBallon);
    I(A.stop ? "⭕" : "🔘", A.stop ? "Enlever le bouchon" : "Remettre le bouchon", ampStopper);
    if (tot > 0.5) { I("🔄", "Agiter en dégazant", () => shakeAmp(true)); I("🔄", "Agiter sans dégazer", () => shakeAmp(false), { d: true }); }
    if (tot > 0.1) I("🚰", "Ouvrir le robinet (phase du bas)", null, { hold: true, start: startDrain, stop: stopDrain, on: () => !!(ST.drain && ST.drain.on), s: "maintenir · " + g1(aqV()) + " mL en bas" });
    if (orgV() > 0.2) I("🧻", "Verser la phase du haut dans l'entonnoir (filtration)", collectOrg);
  }
  if (name === "eauD") { if (ST.bkW > 1) I("⬇", "Verser l'eau distillée dans l'ampoule (50 mL)", pourWater); else I("ℹ", "Bécher vide", () => toast("L'eau distillée a déjà été versée.")); }
  if (name === "nahco3") I("⬇", "Verser 20 mL dans l'ampoule", pourHC);
  if (name === "bkAq") I("ℹ", "Phase aqueuse : " + g1(ST.bkAq.v) + " mL (à jeter)", () => toast(ST.bkAq.org > 0.3 ? "Attention : ce bécher contient aussi " + g1(ST.bkAq.org) + " mL de phase organique perdue." : "Ce bécher reçoit la phase du bas : eau, acide acétique, acétate de sodium."));
  if (name === "vial" || name === "ffun") { if (prodV() > 0.1) I("👃", "Sentir le produit", smell); else I("ℹ", "Flacon vide", () => toast("Le produit filtré coulera ici.")); }
  if (name === "plaque") { const C = ST.ccm; if (!C.dep) I("✏", "Déposer L, A et P au capillaire", ccmDeposit); else if (C.inTank) I("⬆", "Sortir la plaque et marquer le front", ccmOut, { s: "front " + g1(ccmD()) + " cm" }); else { if (C.hf == null) I("⬇", "Placer dans la cuve d'élution", ccmElute); if (!C.rev) I("🟤", "Révéler aux vapeurs de diiode", ccmReveal, { d: C.hf == null }); if (C.rev || C.hf != null) I("👁", "Regarder la plaque", () => look("plate")); } }
  if (name === "capil") I("✏", "Déposer L, A et P sur la plaque", ccmDeposit);
  if (name === "cuve") { if (ST.ccm.inTank) I("⬆", "Sortir la plaque et marquer le front", ccmOut, { s: "front " + g1(ccmD()) + " cm" }); else if (ST.ccm.dep && ST.ccm.hf == null) I("⬇", "Y placer la plaque", ccmElute); else I("ℹ", "Cuve d'élution", () => toast(ST.ccm.dep ? "La plaque a déjà été éluée." : "Fais d'abord les dépôts sur la plaque.")); }
  if (name === "iode") { if (ST.ccm.dep && !ST.ccm.inTank && !ST.ccm.rev) I("🟤", "Révéler la plaque", ccmReveal); else I("ℹ", "Cuve à diiode", () => toast("Elle révèle les taches de la plaque après l'élution.")); }
  if (name === "bin") I("🗑", "Tout vider et recommencer (nouvel essai)", emptyAll, { d: true });
  return items;
}
const NAMES = { ballon: "Ballon 250 mL", linalol: "Linalol", anhydride: "Anhydride acétique", ep: "Éprouvette 25 mL", ponce: "Pierre ponce", refr: "Réfrigérant à boules", eau: "Robinet d'eau", chauffe: "Chauffe-ballon", ampoule: "Ampoule à décanter", eauD: "Eau distillée", nahco3: "Hydrogénocarbonate de sodium", bkAq: "Bécher (phase aqueuse)", vial: "Flacon (produit)", ffun: "Entonnoir + papier filtre", bin: "Déchets", plaque: "Plaque de CCM", capil: "Capillaire", cuve: "Cuve d'élution", iode: "Cuve à diiode" };
const INFO = {
  ballon: "<b>Ballon à fond rond 250 mL</b> : contient le mélange linalol + anhydride acétique ; il se chauffe dans le chauffe-ballon, sous le réfrigérant.",
  linalol: "<b>Linalol C₁₀H₁₈O</b> : alcool de la lavande, réactif. On en prend 5 mL.",
  anhydride: "<b>Anhydride acétique C₄H₆O₃</b> : réagit avec le linalol ; mis en excès (10 mL). Corrosif, vapeurs piquantes : gants, lunettes.",
  ep: "<b>Éprouvette graduée 25 mL</b> : mesure 5 mL de linalol puis 10 mL d'anhydride acétique.",
  ponce: "<b>Pierre ponce</b> : 2 à 3 grains poreux pour une ébullition régulière, sans soubresaut.",
  refr: "<b>Réfrigérant à boules</b> : condense les vapeurs qui retombent dans le ballon (reflux) ; eau froide entrée en bas, sortie en haut ; haut ouvert.",
  eau: "<b>Robinet d'eau froide</b> : alimente le réfrigérant pendant le chauffage et le refroidissement.",
  chauffe: "<b>Chauffe-ballon</b> : porte le mélange à l'ébullition ; la température accélère la réaction. Afficheur : durée de chauffage.",
  ampoule: "<b>Ampoule à décanter</b> : sépare deux liquides qui ne se mélangent pas. Bouchée pour agiter, débouchée pour faire couler la phase du bas par le robinet.",
  eauD: "<b>Eau distillée</b> : transforme l'anhydride restant en acide acétique, qui se dissout dans l'eau.",
  nahco3: "<b>Hydrogénocarbonate de sodium (Na⁺ + HCO₃⁻)</b> : l'ion HCO₃⁻ réagit avec l'acide acétique restant.",
  bkAq: "<b>Bécher</b> : reçoit la phase du bas qu'on fait couler par le robinet.",
  vial: "<b>Flacon de récupération</b> : reçoit le produit filtré, l'acétate de linalyle.",
  ffun: "<b>Entonnoir + papier filtre</b> : filtre la phase organique versée par le haut de l'ampoule.",
  plaque: "<b>Plaque de CCM</b> (gel de silice) : identifie le produit. L = linalol, A = acétate de linalyle du commerce, P = ton produit. Une tache de P à la même hauteur que A : même espèce chimique.",
  capil: "<b>Capillaire</b> : dépose une très petite goutte de chaque échantillon sur la ligne de dépôt, tracée au crayon à 1 cm du bas.",
  cuve: "<b>Cuve d'élution</b> : un peu d'éluant (cyclohexane / acétate d'éthyle), sous la ligne de dépôt ; cuve fermée. L'éluant monte et entraîne les espèces, plus ou moins loin.",
  iode: "<b>Cuve à diiode I₂</b> : les vapeurs de diiode colorent en brun les taches, invisibles sinon.",
  bin: "<b>Bidon de récupération</b> : mélanges acides et organiques ; jamais à l'évier.",
};
function showTip(name, x, y) {
  let t = $("#tip"); if (!t) { t = document.createElement("div"); t.id = "tip"; t.className = "tip"; document.body.append(t); }
  if (!name || !INFO[name] || !$("#menu").hidden || $("#overlay").hidden === false) { t.hidden = true; return; }
  if (t.dataset.n !== name) { t.dataset.n = name; t.innerHTML = INFO[name]; }
  t.hidden = false; const r = t.getBoundingClientRect(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  t.style.left = lim(x + 16, 8, window.innerWidth - r.width - 8) + "px"; t.style.top = lim(y + 18, 8, window.innerHeight - r.height - 8) + "px";
}
const HELP_KEY = { linalol: 0, anhydride: 1, ep: 2, ballon: 3, ponce: 4, refr: 5, eau: 6, chauffe: 7, ampoule: 8, eauD: 9, nahco3: 10, bkAq: 11, ffun: 12, vial: 12, bin: 13, plaque: 14, capil: 14, cuve: 14, iode: 14 };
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

/* ------------------------------------------------------------ tableau : volumes notés seuls, questions d'observation */
const QS = {
  q1: { t: "Rôle du chauffage à reflux", o: ["accélérer la réaction sans perdre de matière", "refroidir le mélange réactionnel", "séparer les deux liquides"], ok: 0, need: () => ST.reflux >= 1, why: "refr" },
  q2: { t: "Où est la phase organique dans l'ampoule ?", o: ["en haut : elle est moins dense que l'eau", "en bas : elle est plus dense que l'eau"], ok: 0, need: () => ST.amp.seen, why: "decant" },
  q3: { t: "Gaz dégagé avec l'hydrogénocarbonate", o: ["dihydrogène H₂", "dioxyde de carbone CO₂", "dioxygène O₂"], ok: 1, need: () => ST.amp.fizzSeen, why: "hc" },
  q4: { t: "Rôle de l'hydrogénocarbonate de sodium", o: ["dissoudre l'acétate de linalyle", "neutraliser l'acide acétique (→ acétate de sodium)", "accélérer la réaction"], ok: 1, need: () => ST.amp.fizzSeen, why: "hc" },
  q5: { t: "CCM : ton produit est-il de l'acétate de linalyle ?", o: ["oui : une tache de P est à la même hauteur que A", "non : aucune tache de P à la hauteur de A"], ok: () => (ST.ccm.s && ST.ccm.s.e > 0.05 ? 0 : 1), need: () => ST.ccm.rev && ST.ccm.hf != null, why: "ccmRev" },
  q6: { t: "CCM : ton produit est-il pur ?", o: ["oui : une seule tache en P", "non : une 2ᵉ tache en P, à la hauteur de L (linalol restant)"], ok: () => (ccmLinP() ? 1 : 0), need: () => ST.ccm.rev && ST.ccm.hf != null, why: "ccmRev" },
};
function rowData() { return { lin: ST.Vlin > 0 ? g1(ST.Vlin) : null, anh: ST.Vanh > 0 ? g1(ST.Vanh) : null, reflux: ST.heatMin > 0 ? String(Math.floor(ST.reflux)) : null, w: ST.Vw > 0 ? g1(ST.Vw) : null, hc: ST.Vhc > 0 ? g1(ST.Vhc) : null, prod: ST.vialV > 0.05 ? g1(ST.vialV) : null, ...ccmRow() }; }
function ccmRow() { const C = ST.ccm, ok = C.rev && C.hf != null, hP = ok && C.s && C.s.e > 0.05 ? C.hE : null, rf = hP != null ? +(hP / C.hf).toFixed(2) : null, kk = [C.hf, hP].join("|"); if (ST.ansK.rf !== kk) { ST.ansK.rf = kk; delete ST.ans.rf; } return { hf: ok ? C.hf : null, hA: ok ? C.hE : null, hP, rf }; }
function checkRf(txt) {
  const d = rowData(), v = parseFloat(String(txt).replace(/\s/g, "").replace(",", "."));
  if (d.rf == null) { toast("Il manque une mesure : révèle la plaque après l'élution.", "bad"); return false; }
  if (isNaN(v)) { toast("Écris un nombre, par exemple 0,72.", "bad"); return false; }
  if (Math.abs(v - d.rf) <= 0.021) { ST.ans.rf = d.rf; log("good", "Calcul juste : Rf(P) = " + fmt(d.rf, 2) + ", le même que celui de A. Bravo !", "rf"); toast("Bravo ! Rf = " + fmt(d.rf, 2), "good"); renderTable(); return true; }
  ST.miss++; log("warn", "Calcul refusé : Rf ≠ " + String(txt).trim() + ".", "rf"); toast("Résultat faux, refusé : recalcule Rf = h / h_f.", "bad"); return false;
}
const qOk = (q) => (typeof q.ok === "function" ? q.ok() : q.ok);
function checkQ(k, i) {
  const q = QS[k]; if (!q.need()) { toast("Fais d'abord l'expérience qui permet de répondre.", "bad"); return false; }
  if (i === qOk(q)) { ST.ans[k] = i; log("good", "Réponse juste : " + q.t + " → " + q.o[i] + ".", q.why); toast("Bravo ! " + q.o[i], "good"); renderTable(); return true; }
  ST.miss++; log("warn", "Réponse refusée : " + q.t + ".", q.why); toast("Ce n'est pas ce que montre l'expérience : regarde de nouveau.", "bad"); renderTable(); return false;
}
function renderTable() {
  const box = $("#tbl"); if (!box || !ST.ans) return; const d = rowData(), v = (x, u) => (x == null ? '<td class="na">—</td>' : `<td class="au">${x} ${u}</td>`);
  const qrow = (k) => { const q = QS[k]; const cell = ST.ans[k] != null ? `<td class="ok">${q.o[ST.ans[k]]}<small>✓ Bravo !</small></td>` : !q.need() ? '<td class="na" title="Pas encore observé">— (à observer)</td>' : `<td class="in"><select data-q="${k}" aria-label="${q.t}"><option value="">choisis…</option>${q.o.map((o, i) => `<option value="${i}">${o}</option>`).join("")}</select></td>`; return `<tr><td><b>${q.t}</b></td>${cell}</tr>`; };
  box.innerHTML = `<table class="mt st"><tr><th>linalol<br>(mL)</th><th>anhydride<br>acétique (mL)</th><th>reflux<br>(min)</th><th>eau<br>distillée (mL)</th><th>NaHCO₃<br>(mL)</th><th>produit<br>filtré (mL)</th></tr><tr>${v(d.lin, "mL")}${v(d.anh, "mL")}${v(d.reflux, "min")}${v(d.w, "mL")}${v(d.hc, "mL")}${v(d.prod, "mL")}</tr></table>` +
    `<table class="mt st"><tr><th>CCM · front<br>h_f (cm)</th><th>tache de A<br>h (cm)</th><th>tache de P<br>h (cm)</th><th class="c">Rf(P)<br>h / h_f</th></tr><tr>${v(d.hf == null ? null : g1(d.hf), "cm")}${v(d.hA == null ? null : g1(d.hA), "cm")}${v(d.hP == null ? null : g1(d.hP), "cm")}${ST.ans.rf != null ? `<td class="ok">${fmt(ST.ans.rf, 2)}<small>✓ Bravo !</small></td>` : d.rf == null ? '<td class="na">—</td>' : '<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-f="rf" placeholder="h / h_f" aria-label="Rf du produit"><button type="button" title="Valider">✓</button></td>'}</tr></table>` +
    `<table class="mt st"><tr><th>Question</th><th>Ta réponse</th></tr>${Object.keys(QS).map(qrow).join("")}</table>`;
  const inp = box.querySelector('input[data-f="rf"]'); if (inp) { const go1 = () => { if (!inp.value.trim()) return; if (!checkRf(inp.value)) { inp.value = ""; const td = inp.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; inp.focus(); } }; inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") go1(); }); inp.nextElementSibling.onclick = go1; }
  box.querySelectorAll("select[data-q]").forEach((s) => (s.onchange = () => { if (s.value !== "") checkQ(s.dataset.q, +s.value); }));
}
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }
