/* ============================================================ Observation de la mitose : extrémités de racines d'oignon
   2ᵉ Bac PC BIOF · SVT · « Notion de l'information génétique » (cadre de référence NIG3, NIG4 : reconnaître, décrire et
   schématiser les phases de la mitose ; calculer la durée d'une phase à partir des données d'un document).
   Protocole classique (manuels marocains de 2ᵉ Bac, « Lison, Histochimie », fiches TP académiques) :
     • couper l'extrémité (≈ 1 cm) de racines d'oignon germé : la zone qui se divise, le méristème, est à 1–2 mm du bout ;
     • fixer dans l'alcool–acide acétique (3 : 1, liquide de Carnoy simplifié) : les cellules meurent figées dans leur phase ;
     • hydrolyser dans HCl 1 mol/L à 60 °C (bain-marie), 5 à 8 min : les parois se ramollissent, les cellules se dissocient ;
     • colorer à l'orcéine acétique (2 %) 10 à 15 min : les chromosomes et les noyaux se colorent en rouge violacé ;
     • monter dans une goutte d'orcéine, lamelle, écraser en tapotant la lamelle (cellules étalées en une seule couche) ;
     • observer au faible grossissement (trouver le méristème), puis au fort grossissement ; classer et compter les cellules.
   Valeurs du modèle (sources : Van't Hof 1968, Allium cepa à 23 °C ; Tableau du manuel) : 2n = 16 chez l'oignon ;
     indice mitotique du méristème ≈ 10 à 15 % ; parmi les cellules en mitose, prophase ≈ 50 %, métaphase ≈ 15 %,
     anaphase ≈ 10 %, télophase ≈ 25 % ; durée du cycle donnée au document : 20 h (exemple du cours : cycle de 20 h).
     Cellules du méristème ≈ 30 µm, cellules de la zone d'élongation 50 à 150 µm de long.
   Temps accéléré (⏩, signalé dans WHY) : fixation conseillée 10 min (en vrai plusieurs heures), hydrolyse 6 min,
     coloration 10 min. Hydrolyse h = 1 − exp(−t / 2,5 min) à 60 °C ; coloration c = 1 − exp(−t / 4 min).
   L'indice mitotique n'est pas une notion à réciter (cadre : « donné par le document ») : il est défini dans la page.
   Microscope repris de la manip « Turgescence et plasmolyse » (objectifs ×4, ×10, ×40 parfocaux, oculaires ×10 / ×15). */
const MIC = [0.24, 0, -0.17];
const MAX_Z = 14500, ZF = { 4: 12000, 10: 12012, 40: 12005 }, DOF = { 4: 60, 10: 15, 40: 3 }, OBJS = [4, 10, 40];
const STAGE_Y0 = 0.1363;
const T_FIX = 10, T_HCL = 6, T_ORC = 10, CYCLE_H = 20; // min conseillées ; durée du cycle (donnée, h)
const OB = [-0.5, 0, -0.06], PF = [-0.37, 0, 0.05], BM = [-0.17, 0, -0.15], OV = [-0.035, 0, 0.065], OF = [0.06, 0, -0.07], LM = [0.05, 0, 0.18];
const PH = ["I", "P", "M", "A", "T"], PHN = { I: "interphase", P: "prophase", M: "métaphase", A: "anaphase", T: "télophase" };
const PHC = { I: "#6b7480", P: "#2f6fd0", M: "#1f9a5a", A: "#d9822b", T: "#8a3fc0" };
const clk = (min) => { const s = Math.max(0, Math.round(min * 60)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
const LIQS = [];
const tiltOff = (p, th) => [p[0] * Math.cos(th) - p[1] * Math.sin(th), p[0] * Math.sin(th) + p[1] * Math.cos(th)];
const WG_A = 4.02, wgH = (V) => Math.sqrt((2 * WG_A * V * 1e-6) / Math.PI);
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 1000003) / 1000003; }; }
const r2 = (v) => Math.round(v * 100) / 100;

/* ------------------------------------------------------------ matériel */
/* bain-marie chaud : une vingtaine de volutes de buée (sprite doux, mélange additif) au-dessus de l'eau et quelques microbulles dans l'eau */
function hotWater(par, yTop, rIn) {
  const sprite = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const mk = (n, size, op) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ size, map: sprite, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, sizeAttenuation: true })); p.frustumCulled = false; p.renderOrder = 6; p.raycast = () => {}; p.noRay = true; par.add(p); return p; };
  const st = mk(22, 0.05, 0.5), bu = mk(14, 0.0032, 0.9), S = Array.from({ length: 22 }, (_, i) => ({ a: Math.random() * 6.28, r: Math.random() * rIn * 0.8, t: i / 22 })), B = Array.from({ length: 14 }, () => ({ a: Math.random() * 6.28, t: Math.random() }));
  return { tick(dt) { const P = st.geometry.attributes.position, C = st.geometry.attributes.color;
      S.forEach((s, i) => { s.t += dt / 3.2; if (s.t > 1) { s.t -= 1; s.a = Math.random() * 6.28; s.r = Math.random() * rIn * 0.8; } const h = s.t * 0.07, sw = 0.006 * Math.sin(s.t * 6 + i);
        P.setXYZ(i, Math.cos(s.a) * s.r * (1 + s.t) + sw, yTop + 0.004 + h, Math.sin(s.a) * s.r * (1 + s.t)); const f = Math.sin(Math.PI * s.t) * 0.13; C.setXYZ(i, f, f, f); });
      P.needsUpdate = C.needsUpdate = true;
      const Q = bu.geometry.attributes.position, D = bu.geometry.attributes.color;
      B.forEach((b, i) => { b.t += dt / 2.4; if (b.t > 1) { b.t -= 1; b.a = Math.random() * 6.28; } Q.setXYZ(i, Math.cos(b.a) * rIn * 0.97, yTop - 0.044 + b.t * 0.042, Math.sin(b.a) * rIn * 0.97); const f = b.t < 0.95 ? 0.7 : 0; D.setXYZ(i, f, f, f); });
      Q.needsUpdate = D.needsUpdate = true; } };
}
function buildBench(g) {
  Object.assign(M.glass, { opacity: 0.17, roughness: 0.02, color: new THREE.Color(0xe6f4ff), envMapIntensity: 1.4, clearcoat: 1, clearcoatRoughness: 0.02 });
  M.rubber = std(0x15171a, 0.9); M.lcdBezel = std(0x111317, 0.35); M.pp = new THREE.MeshPhysicalMaterial({ color: 0x8e98a3, roughness: 0.55, clearcoat: 0.2 });
  M.enamel = new THREE.MeshPhysicalMaterial({ color: 0xf1efe8, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.18 }); M.mDark = std(0x2b2f35, 0.42, 0.35); M.knurl = std(0x1d2024, 0.7);
  M.slide = new THREE.MeshPhysicalMaterial({ color: 0xd8f0ea, roughness: 0.04, transparent: true, opacity: 0.38, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false, side: THREE.DoubleSide });
  const noShadow = (m, ro) => { m.castShadow = false; if (ro) m.renderOrder = ro; return m; };
  const liq = (hex, op) => { const m = new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.6, reflectivity: 0.05, envMapIntensity: 0.15, transparent: true, opacity: op, clearcoat: 0, depthWrite: false }); LIQS.push(m); return m; };
  const hit = (geo, parent, name, x = 0, y = 0, z = 0) => { const m = mesh(geo, new THREE.MeshBasicMaterial({ visible: false }), parent, x, y, z); m.userData.tool = name; m.castShadow = false; return m; };
  X.noShadow = noShadow; X.liq = liq;

  // --- oignon germé sur un bécher d'eau : racines blanches dans l'eau
  const ob = new THREE.Group(); ob.position.set(...OB); g.add(ob); X.obk = ob;
  noShadow(lathe([[0, 0], [0.034, 0], [0.036, 0.003], [0.036, 0.085], [0.0385, 0.088], [0.0385, 0.09], [0.035, 0.09], [0.034, 0.086], [0.033, 0.004], [0, 0.004]], M.glass, ob, 0, 0, 0, 48), 3);
  noShadow(cyl(0.0328, 0.0328, 0.064, liq(0x9fc4ea, 0.55), ob, 0, 0.037, 0, 40), 3.5);
  const on = new THREE.Group(); on.position.set(OB[0], 0.08, OB[2]); g.add(on); X.onion = on;
  const BP = [[0.0, -0.002], [0.012, -0.001], [0.024, 0.008], [0.031, 0.022], [0.03, 0.036], [0.022, 0.05], [0.011, 0.062], [0.005, 0.072], [0.0035, 0.08]];
  const skin = canvasTex(256, 256, (x, w, h) => { x.fillStyle = "#b9874a"; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const u = Math.random() * w; x.strokeStyle = `rgba(${Math.random() < 0.5 ? "120,76,34" : "214,170,110"},${0.3 + Math.random() * 0.4})`; x.lineWidth = 0.8 + Math.random() * 2; x.beginPath(); x.moveTo(u, 0); x.bezierCurveTo(u + 8, h / 3, u - 8, (2 * h) / 3, u + 4, h); x.stroke(); } });
  lathe(BP, std(0xffffff, 0.7, 0, { map: skin }), on, 0, 0, 0, 40);
  for (let i = 0; i < 3; i++) { const lf = cyl(0.0008, 0.0035, 0.06, std(0x5f9a3a, 0.6), on, 0, 0, 0, 10); const a = (i * 2.1) + 0.3; lf.position.set(Math.cos(a) * 0.002, 0.105, Math.sin(a) * 0.002); lf.rotation.set(Math.sin(a) * 0.25, 0, Math.cos(a) * 0.25); } // feuilles qui sortent du bulbe
  X.rootM = std(0xf3efe4, 0.55); X.roots = [];
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 1.4, L = 0.058 + ((i * 37) % 7) * 0.0012; X.roots.push({ a, L, cut: 0, mesh: null }); }
  X.rootGeo = (r) => { const len = r.L - r.cut, P = []; for (let k = 0; k <= 8; k++) { const s = (k / 8) * len, rr = 0.007 + s * 0.22; P.push(new THREE.Vector3(Math.cos(r.a) * rr, -0.001 - s, Math.sin(r.a) * rr)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 16, 0.0009, 6, false); };
  X.rootEnd = (r, back = 0) => { const s = r.L - r.cut - back, rr = 0.007 + s * 0.22; return [Math.cos(r.a) * rr, -0.001 - s, Math.sin(r.a) * rr]; };
  for (const r of X.roots) { r.mesh = mesh(X.rootGeo(r), X.rootM, on); r.mesh.castShadow = false; }
  tool("oignon", on, [0, 0.13, 0]); hit(new THREE.CylinderGeometry(0.04, 0.04, 0.17, 12), on, "oignon", 0, 0.02, 0);
  { const c = print(0.07, 0.022, g, OB[0], 0.0008, OB[2] + 0.06, [{ t: "Oignon germé", b: true, s: 0.42, y: 0.34 }, { t: "racines de 5 cm", s: 0.34, y: 0.74 }], "#fffdf6", "#1b2430"); c.rotation.x = -Math.PI / 2; }

  // --- ciseaux fins et pince fine
  const sc = new THREE.Group(); sc.position.set(-0.4, 0.003, 0.17); g.add(sc); X.ciseaux = sc;
  X.blA = new THREE.Group(); X.blB = new THREE.Group(); sc.add(X.blA, X.blB);
  for (const [b, s] of [[X.blA, 1], [X.blB, -1]]) { rbox(0.05, 0.0018, 0.005, 0.0008, M.steel, b, 0.025, s * 0.0007, 0); const ring = mesh(new THREE.TorusGeometry(0.0075, 0.0018, 8, 20), std(0x2b2f35, 0.5), b, -0.012, s * 0.0007, s * 0.008); ring.rotation.x = Math.PI / 2; rbox(0.016, 0.0018, 0.0035, 0.0008, std(0x2b2f35, 0.5), b, -0.002, s * 0.0007, s * 0.004); }
  cyl(0.0022, 0.0022, 0.004, M.chrome, sc, 0, 0, 0, 12);
  tool("ciseaux", sc, [0, 0.03, 0]); hit(new THREE.BoxGeometry(0.08, 0.02, 0.035), sc, "ciseaux", 0.01, 0, 0);
  const pi = new THREE.Group(); pi.position.set(-0.27, 0.003, 0.205); g.add(pi); X.pince = pi;
  for (const s of [-1, 1]) { const arm = rbox(0.11, 0.0022, 0.0045, 0.001, M.steel, pi, 0, 0, s * 0.0034); arm.rotation.y = s * 0.045; }
  rbox(0.012, 0.004, 0.012, 0.002, M.steel, pi, -0.054, 0, 0);
  tool("pince", pi, [0, 0.03, 0]); hit(new THREE.BoxGeometry(0.12, 0.02, 0.03), pi, "pince");

  // --- pilulier de fixateur (alcool–acide acétique 3 : 1), bouchon à visser
  const pf = new THREE.Group(); pf.position.set(...PF); g.add(pf); X.fix = pf;
  noShadow(lathe([[0, 0], [0.012, 0], [0.013, 0.002], [0.013, 0.046], [0.0115, 0.05], [0.0115, 0.056], [0, 0.056]], M.glass, pf, 0, 0, 0, 36), 3);
  noShadow(cyl(0.0118, 0.0118, 0.032, liq(0x9fc4ea, 0.6), pf, 0, 0.018, 0, 28), 3.5);
  noShadow(mesh(new THREE.CylinderGeometry(0.0133, 0.0133, 0.026, 36, 1, true, -1.2, 2.4), std(0xffffff, 0.6, 0, { map: labelTex("Fixateur", ["éthanol + acide acétique (3 : 1)", "fixe les cellules"], "#4f6275") }), pf, 0, 0.022, 0));
  pf.userData.cap = knurlCap(pf, 0.0125, 0.012, std(0xf2f2ee, 0.45), 0, 0.062, 0, 20);
  tool("fix", pf, [0, 0.085, 0]); hit(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 12), pf, "fix", 0, 0.035, 0);

  // --- bain-marie à 60 °C (plaque chauffante + bécher d'eau) et tube à essai d'HCl 1 mol/L
  const bm = new THREE.Group(); bm.position.set(...BM); g.add(bm); X.bain = bm;
  rbox(0.15, 0.045, 0.16, 0.008, std(0xe9ecef, 0.45), bm, 0, 0.0225, 0); feet(bm, 0.12, 0.13);
  cyl(0.06, 0.06, 0.004, std(0xd9dcdf, 0.3, 0.1), bm, 0, 0.046, 0, 40);
  rbox(0.11, 0.03, 0.003, 0.003, std(0x2e5c9a, 0.5), bm, 0, 0.024, 0.081); X.bainLcd = lcd(0.05, 0.016, bm, -0.02, 0.026, 0.0828, "#ffb38a", "#1a0a05"); X.bainLcd.set("60", "°C");
  { const k = cyl(0.008, 0.008, 0.008, M.knurl, bm, 0.035, 0.024, 0.084, 20); k.rotation.x = Math.PI / 2; }
  print(0.1, 0.008, bm, 0, 0.0055, 0.0812, [{ t: "BAIN-MARIE · plaque chauffante", b: true, s: 0.7, c: "#ffffff" }]);
  const BK = [[0, 0], [0.036, 0], [0.038, 0.003], [0.038, 0.072], [0.04, 0.075], [0.04, 0.077], [0.037, 0.077], [0.036, 0.073], [0.035, 0.004], [0, 0.004]];
  noShadow(lathe(BK, M.glass, bm, 0, 0.048, 0, 48), 3);
  noShadow(cyl(0.0345, 0.0345, 0.048, liq(0x9fc4ea, 0.45), bm, 0, 0.048 + 0.028, 0, 40), 3.5);
  const tb = new THREE.Group(); tb.position.set(0, 0.054, 0); bm.add(tb); X.tube = tb;
  noShadow(lathe([[0, 0.004], [0.004, 0.0005], [0.0072, 0.004], [0.0075, 0.012], [0.0075, 0.112], [0.0085, 0.114], [0.0085, 0.115], [0.007, 0.115], [0.0068, 0.112], [0.0068, 0.012], [0.0065, 0.006], [0, 0.005]], M.glass, tb, 0, 0, 0, 28), 3);
  noShadow(cyl(0.0066, 0.0066, 0.034, liq(0xcfe0f2, 0.7), tb, 0, 0.022, 0, 20), 3.5);
  noShadow(mesh(new THREE.CylinderGeometry(0.0078, 0.0078, 0.03, 28, 1, true, -1.3, 2.6), std(0xffffff, 0.6, 0, { map: labelTex("HCl 1 mol/L", ["acide chlorhydrique", "corrosif : gants, lunettes"], "#b2342a", 768, 384, true) }), tb, 0, 0.088, 0));
  rod([0.0075, 0.1, 0], [0.04, 0.1, 0], 0.0012, M.steel, tb); rbox(0.006, 0.012, 0.006, 0.001, std(0xd8b077, 0.6), tb, 0.04, 0.095, 0); // pince en bois sur le bord du bécher
  tool("hcl", tb, [0, 0.135, 0]); hit(new THREE.CylinderGeometry(0.014, 0.014, 0.13, 10), tb, "hcl", 0, 0.06, 0);
  X.steam = hotWater(bm, 0.1, 0.033); // eau à 60 °C : buée qui monte et petites bulles contre la paroi (Points, peu coûteux)
  tool("bain", bm, [0.04, 0.06, 0.05]); hit(new THREE.BoxGeometry(0.15, 0.05, 0.16), bm, "bain", 0, 0.0225, 0);

  // --- verre de montre d'orcéine acétique (carton devant)
  const ov = new THREE.Group(); ov.position.set(...OV); g.add(ov); X.orc = ov;
  { const out = [[0, 0], [0.015, 0.0006], [0.028, 0.003], [0.037, 0.007], [0.04, 0.0092]], inn = out.map((p) => [p[0], p[1] + 0.0012]).reverse(); noShadow(lathe([...out, [0.0405, 0.0102], ...inn], M.glass, ov, 0, 0, 0, 56), 3);
    const h = wgH(4), r = Math.sqrt(h / WG_A), pts = []; for (let i = 0; i <= 10; i++) { const rr = (r * i) / 10; pts.push(new THREE.Vector2(rr * 0.985, 0.0012 + WG_A * rr * rr)); } pts.push(new THREE.Vector2(0, 0.0012 + h)); noShadow(mesh(new THREE.LatheGeometry(pts, 40), liq(0x7a1838, 0.86), ov), 3.5); X.orcSurf = 0.0012 + h; }
  { const c = print(0.08, 0.03, g, OV[0], 0.0008, OV[2] + 0.062, [{ t: "Orcéine acétique", b: true, s: 0.38, y: 0.34 }, { t: "colorant des chromosomes", s: 0.3, y: 0.74, c: "#7a1838" }], "#fffdf6", "#1b2430"); c.rotation.x = -Math.PI / 2; }
  tool("orc", ov, [0, 0.03, 0]); hit(new THREE.CylinderGeometry(0.042, 0.042, 0.02, 16), ov, "orc", 0, 0.008, 0);

  // --- flacon d'orcéine acétique (verre ambré) avec sa pipette compte-gouttes
  const of = new THREE.Group(); of.position.set(...OF); g.add(of); X.orcfl = of;
  noShadow(lathe([[0, 0], [0.016, 0], [0.018, 0.003], [0.018, 0.056], [0.014, 0.062], [0.0085, 0.066], [0.0085, 0.072], [0, 0.072]], new THREE.MeshPhysicalMaterial({ color: 0x7a3a0c, roughness: 0.08, transparent: true, opacity: 0.85, clearcoat: 1, clearcoatRoughness: 0.05 }), of, 0, 0, 0, 36), 3);
  noShadow(mesh(new THREE.CylinderGeometry(0.0183, 0.0183, 0.034, 36, 1, true, -1.3, 2.6), std(0xffffff, 0.6, 0, { map: labelTex("Orcéine acétique", ["colorant des chromosomes", "orcéine 2 % · acide acétique"], "#7a1838") }), of, 0, 0.032, 0));
  const dp = new THREE.Group(); of.add(dp); X.dp = dp;
  knurlCap(dp, 0.0098, 0.012, M.black, 0, 0.078, 0, 20); X.teat = lathe([[0, 0], [0.0052, 0], [0.006, 0.004], [0.0074, 0.012], [0.0077, 0.02], [0.0064, 0.027], [0.003, 0.031], [0, 0.032]], std(0x1c1c1e, 0.75), dp, 0, 0.083, 0, 24);
  noShadow(cyl(0.0026, 0.0013, 0.066, M.glass, dp, 0, 0.04, 0, 12), 3); X.dpLiq = noShadow(cyl(0.0017, 0.0011, 0.022, liq(0x7a1838, 0.9), dp, 0, 0.018, 0, 10), 3.5);
  tool("orcfl", of, [0, 0.13, 0]); hit(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 10), of, "orcfl", 0, 0.055, 0);
  X.drop = noShadow(sph(0.0017, liq(0x7a1838, 0.9), g, 0, 0, 0), 3.5); X.drop.visible = false;

  // --- extrémités de racines coupées (3) : elles passent d'un récipient à l'autre ; couleur selon l'état
  X.tipM = std(0xf3efe4, 0.5); X.tipEndM = std(0xf3efe4, 0.45);
  const tips = new THREE.Group(); g.add(tips); X.tips = tips; tips.visible = false;
  for (let i = 0; i < 3; i++) { const t = new THREE.Group(); t.position.set(0, 0, (i - 1) * 0.0035); t.rotation.y = (i - 1) * 0.5; tips.add(t); const c = cyl(0.0009, 0.0009, 0.0095, X.tipM, t, 0, 0, 0, 10); c.rotation.z = Math.PI / 2; c.castShadow = false; const e = sph(0.00095, X.tipEndM, t, 0.0048, 0, 0); e.castShadow = false; }

  // --- lame porte-objet, lamelles, crayon (écrasement)
  const s = new THREE.Group(); s.position.set(LM[0], 0.00055, LM[2]); g.add(s); X.lame = s;
  noShadow(rbox(0.076, 0.0011, 0.026, 0.0004, M.slide, s, 0, 0, 0), 3);
  { const fr = print(0.019, 0.024, s, 0.027, 0.0006, 0, [{ t: "M", b: true, s: 0.5, c: "#33404d" }], "#eef0ee", "#222"); fr.rotation.x = -Math.PI / 2; fr.rotation.z = Math.PI / 2; }
  { const dr = noShadow(sph(1, liq(0x7a1838, 0.75), s, -0.004, 0.0006, 0), 3.5); dr.scale.set(0.0001, 0.0001, 0.0001); dr.visible = false; s.userData.drop = dr; }
  { const st = new THREE.Group(); st.position.set(-0.004, 0.0009, 0); s.add(st); st.visible = false; X.slTipM = std(0xf3efe4, 0.5); const c = cyl(0.0009, 0.0009, 0.0095, X.slTipM, st, 0, 0, 0, 10); c.rotation.z = Math.PI / 2; c.castShadow = false; s.userData.tip = st;
    X.sqM = new THREE.MeshStandardMaterial({ color: 0x8e2560, roughness: 0.6, transparent: true, opacity: 0.85, depthWrite: false }); /* cellules étalées par l'écrasement : tache rouge violacé, plus foncée que la goutte */ const sq = noShadow(mesh(new THREE.CircleGeometry(1, 28), X.sqM, s, -0.004, 0.00095, 0), 4.5); sq.rotation.x = -Math.PI / 2; sq.visible = false; s.userData.sq = sq; }
  { const lp = new THREE.Group(); lp.position.set(-0.015, 0.0008, 0); s.add(lp); lp.visible = false; s.userData.lamP = lp; noShadow(box(0.022, 0.00022, 0.022, M.slide, lp, 0.011, 0, 0), 4);
    X.crackM = new THREE.LineBasicMaterial({ color: 0x20262c }); const cr = new THREE.Group(); lp.add(cr); cr.visible = false; s.userData.cracks = cr; const R0 = rng(77); for (let k = 0; k < 4; k++) { const pts = []; let x = 0.011 + (R0() - 0.5) * 0.004, z = (R0() - 0.5) * 0.004; const a = R0() * 6.28; for (let j = 0; j < 6; j++) { pts.push(new THREE.Vector3(x, 0.00016, z)); x += Math.cos(a + (R0() - 0.5)) * 0.0022; z += Math.sin(a + (R0() - 0.5)) * 0.0022; } cr.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), X.crackM)); } }
  tool("lame", s, [0, 0.02, 0]); hit(new THREE.BoxGeometry(0.08, 0.012, 0.03), s, "lame", 0, 0.004, 0);
  const lb = new THREE.Group(); lb.position.set(0.17, 0, 0.215); g.add(lb);
  rbox(0.034, 0.008, 0.034, 0.002, std(0x3c4a5a, 0.5), lb, 0, 0.004, 0); for (let i = 0; i < 6; i++) noShadow(box(0.022, 0.00025, 0.022, M.slide, lb, 0, 0.0085 + i * 0.0004, 0), 3);
  noShadow(rbox(0.034, 0.006, 0.034, 0.002, std(0xe8eef2, 0.1, 0, { transparent: true, opacity: 0.3, depthWrite: false }), lb, 0, 0.0115, 0), 3);
  { const l = print(0.03, 0.01, lb, 0, 0.0146, 0.008, [{ t: "Lamelles 22 × 22", b: true, s: 0.55, c: "#1b2430" }], "#ffffff"); l.rotation.x = -Math.PI / 2; }
  tool("lamelles", lb, [0, 0.03, 0]);
  const cr = new THREE.Group(); cr.position.set(0.15, 0.0042, 0.12); cr.rotation.z = Math.PI / 2; g.add(cr); X.crayon = cr; // crayon couché, gomme vers la droite
  cyl(0.0042, 0.0042, 0.13, std(0xf2c230, 0.5), cr, 0, 0.01, 0, 6); cyl(0.0042, 0.0006, 0.018, std(0xe8c9a0, 0.7), cr, 0, 0.084, 0, 12); cyl(0.0007, 0.0001, 0.004, std(0x222222, 0.4), cr, 0, 0.094, 0, 8);
  cyl(0.0045, 0.0045, 0.008, M.chrome, cr, 0, -0.058, 0, 16); cyl(0.0043, 0.0043, 0.009, std(0xe88a9a, 0.8), cr, 0, -0.0665, 0, 16);
  tool("crayon", cr, [0, 0, 0.0]); TOOLS.crayon.anchor.set(-0.02, 0, 0); hit(new THREE.CylinderGeometry(0.012, 0.012, 0.15, 8), cr, "crayon");

  // --- microscope optique (repris de la manip plasmolyse)
  const mc = new THREE.Group(); mc.position.set(...MIC); g.add(mc); X.mic = mc;
  rbox(0.15, 0.032, 0.2, 0.012, M.enamel, mc, 0, 0.016, -0.005); feet(mc, 0.12, 0.17);
  rbox(0.11, 0.004, 0.13, 0.003, M.mDark, mc, 0, 0.0335, 0.0);
  cyl(0.02, 0.022, 0.006, M.mDark, mc, 0, 0.035, 0.025, 32); X.lampM = std(0xfff7e0, 0.2, 0, { emissive: 0xfff2c8, emissiveIntensity: 0.02 }); cyl(0.013, 0.013, 0.0025, X.lampM, mc, 0, 0.0385, 0.025, 28);
  rbox(0.042, 0.2, 0.036, 0.01, M.enamel, mc, 0, 0.13, -0.08);
  { const arm = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.2, -0.085], [0, 0.245, -0.075], [0, 0.262, -0.04], [0, 0.258, -0.01]].map(V3)), 24, 0.017, 16, false), M.enamel, mc); arm.castShadow = true; }
  rbox(0.05, 0.034, 0.075, 0.01, M.enamel, mc, 0, 0.245, -0.02);
  { const tube = cyl(0.0105, 0.0105, 0.07, M.mDark, mc, 0, 0.285, 0.008, 24); tube.rotation.x = 0.62; }
  const ocG = new THREE.Group(); ocG.position.set(0, 0.315, 0.03); ocG.rotation.x = 0.62; mc.add(ocG); X.ocG = ocG;
  cyl(0.0112, 0.0112, 0.022, M.black, ocG, 0, 0.0, 0, 24); cyl(0.0125, 0.0118, 0.012, M.rubber, ocG, 0, 0.016, 0, 24); X.ocLbl = print(0.018, 0.007, ocG, 0, -0.002, 0.0114, [{ t: "10×", b: true, s: 0.8, c: "#ffffff" }]);
  print(0.06, 0.01, mc, 0, 0.245, 0.0181, [{ t: "BIOSCOPE 40×–600×", b: true, s: 0.62, c: "#2b3440" }]);
  const rv = new THREE.Group(); rv.position.set(0, 0.214, 0.003); mc.add(rv); X.rev = rv;
  cyl(0.03, 0.026, 0.012, M.chrome, rv, 0, 0, 0, 40); cyl(0.024, 0.03, 0.006, M.mDark, rv, 0, 0.008, 0, 40);
  const objCol = { 4: 0xd0302a, 10: 0xe4c022, 40: 0x2b7fd6 }, objLen = { 4: 0.03, 10: 0.036, 40: 0.044 };
  X.objs = {}; OBJS.forEach((o, i) => { const a = (i * 2 * Math.PI) / 3, og = new THREE.Group(); og.position.set(Math.sin(a) * 0.022, -0.006, Math.cos(a) * 0.022); rv.add(og); X.objs[o] = og; og.userData.a = a;
    const Lh = objLen[o]; cyl(0.0085, 0.0095, Lh * 0.7, M.chrome, og, 0, -Lh * 0.35, 0, 24); cyl(0.0096, 0.0096, 0.0035, std(objCol[o], 0.35), og, 0, -Lh * 0.25, 0, 24); cyl(o === 40 ? 0.0045 : 0.0065, 0.0075, Lh * 0.3, M.chrome, og, 0, -Lh * 0.85, 0, 24); cyl(0.0022, 0.0022, 0.0006, std(0x223344, 0.05, 0.5), og, 0, -Lh - 0.0003, 0, 16);
    print(0.012, 0.0045, og, 0, -Lh * 0.48, 0.0089, [{ t: o + "×", b: true, s: 0.9, c: "#222222" }]); });
  const stg = new THREE.Group(); stg.position.set(0, STAGE_Y0 - 0.0045, 0.025); mc.add(stg); X.stage = stg;
  rbox(0.12, 0.009, 0.11, 0.004, M.mDark, stg, 0, 0, -0.005); cyl(0.009, 0.009, 0.0092, M.black, stg, 0, 0, 0, 24);
  rbox(0.03, 0.03, 0.03, 0.005, M.mDark, stg, 0, -0.016, -0.075);
  X.clips = []; for (const s2 of [-1, 1]) { const c = new THREE.Group(); c.position.set(s2 * 0.03, 0.0052, -0.03); stg.add(c); cyl(0.003, 0.003, 0.004, M.chrome, c, 0, 0.001, 0, 12); const rd = rod([0, 0.0025, 0], [0, 0.0016, 0.034], 0.0011, M.chrome, c); rd.castShadow = false; X.clips.push(c); }
  cyl(0.016, 0.014, 0.022, M.mDark, mc, 0, 0.11, 0.025, 28); cyl(0.012, 0.012, 0.002, std(0xcfe2f2, 0.05, 0.3), mc, 0, 0.1215, 0.025, 24); X.diaphLever = rod([0.016, 0.104, 0.025], [0.03, 0.104, 0.04], 0.0012, M.chrome, mc);
  X.knobM_macro = std(0x1d2024, 0.7, 0, { emissive: 0x000000 }); X.knobM_micro = std(0x2a2e33, 0.6, 0, { emissive: 0x000000 }); X.knobs = []; for (const s2 of [-1, 1]) { const k1 = cyl(0.019, 0.019, 0.012, X.knobM_macro, mc, s2 * 0.028, 0.105, -0.075, 36); k1.rotation.z = Math.PI / 2; const k2 = cyl(0.011, 0.011, 0.012, X.knobM_micro, mc, s2 * 0.04, 0.105, -0.075, 30); k2.rotation.z = Math.PI / 2; X.knobs.push(k1, k2); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; box(0.012, 0.0016, 0.0016, M.rubber, k1, 0, Math.cos(a) * 0.019, Math.sin(a) * 0.019).rotation.x = a; } }
  rbox(0.004, 0.012, 0.02, 0.0015, M.mDark, mc, 0.0755, 0.017, 0.05); X.dimmer = cyl(0.008, 0.008, 0.006, M.knurl, mc, 0.077, 0.017, 0.02, 24); X.dimmer.rotation.z = Math.PI / 2;
  tool("micro", mc, [0, 0.34, 0.03]);

  // --- minuteur : temps de la racine dans chaque bain
  const tm = new THREE.Group(); tm.position.set(0.38, 0, 0.17); tm.rotation.y = -0.25; g.add(tm); X.timer = tm;
  rbox(0.07, 0.058, 0.024, 0.006, std(0xf2f2ee, 0.4), tm, 0, 0.029, 0); rbox(0.062, 0.044, 0.002, 0.002, M.lcdBezel, tm, 0, 0.034, 0.012);
  X.lcdF = lcd(0.056, 0.0115, tm, 0, 0.048, 0.0132, "#d8e4ef", "#0a1018"); X.lcdH = lcd(0.056, 0.0115, tm, 0, 0.0345, 0.0132, "#ffc9a8", "#140a06"); X.lcdO = lcd(0.056, 0.0115, tm, 0, 0.021, 0.0132, "#f3b6d0", "#14060c");
  X.lcdF.set("FIX --:--"); X.lcdH.set("HCl --:--"); X.lcdO.set("ORC --:--");
  print(0.062, 0.006, tm, 0, 0.0065, 0.0122, [{ t: "MINUTEUR · temps dans chaque bain", b: true, s: 0.72, c: "#33404d" }]);
  tool("minuteur", tm, [0, 0.07, 0]);

  // --- bac à déchets et fiche du TP
  const bin = new THREE.Group(); bin.position.set(-0.62, 0, -0.36); g.add(bin);
  noShadow(lathe([[0, 0], [0.04, 0], [0.042, 0.003], [0.046, 0.088], [0.049, 0.09], [0.049, 0.094], [0.044, 0.094], [0.044, 0.09], [0.04, 0.004], [0, 0.004]], M.pp, bin, 0, 0, 0, 40));
  noShadow(mesh(new THREE.CylinderGeometry(0.0465, 0.044, 0.03, 40, 1, true, -1.2, 2.4), std(0xffffff, 0.6, 0, { map: canvasTex(512, 160, (x, w, h) => { x.fillStyle = "#f2b728"; x.fillRect(0, 0, w, h); x.fillStyle = "#111"; x.font = "bold 44px Arial"; x.textAlign = "center"; x.fillText("DÉCHETS", w / 2, 62); x.font = "bold 30px Arial"; x.fillText("verre, végétaux", w / 2, 108); x.fillRect(0, 140, w, 8); }) }), bin, 0, 0.06, 0));
  tool("bin", bin, [0, 0.105, 0]);
  const cah = rbox(0.17, 0.008, 0.23, 0.002, std(0x2b4f7a, 0.6), g, 0.6, 0.004, 0.1); cah.rotation.y = -0.1;
  print(0.155, 0.215, cah, 0, 0.0045, 0, [{ t: "TP · La mitose", b: true, s: 0.05, y: 0.08 }, { t: "extrémités de racines d'oignon", s: 0.036, y: 0.16 }, { t: "1) fixer (alcool acétique)", s: 0.036, y: 0.25 }, { t: "2) HCl 1 mol/L à 60 °C", s: 0.036, y: 0.31 }, { t: "3) orcéine acétique", s: 0.036, y: 0.37 }, { t: "4) lamelle, écraser", s: 0.036, y: 0.43 }, { t: "5) ×4 : trouver le méristème", s: 0.036, y: 0.51 }, { t: "   ×40 : classer, compter", s: 0.036, y: 0.57 }, { t: "IM = cellules en mitose", b: true, s: 0.036, y: 0.67 }, { t: "÷ cellules comptées", b: true, s: 0.036, y: 0.73 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  glassEdges(g);
}

/* ------------------------------------------------------------ état */
const ST = {};
const MV = { open: false, obj: 4, oc: 10, z: 2000, light: 0.75, diaph: 0.7, pan: [0, 0], hold: null, dirty: true, last: 0, drag: null };
function resetState(keepAttempt) { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; }
  const att = keepAttempt ? ST.attempts + 1 : 1, R = rng(Math.floor(Math.random() * 9e6) + 7);
  const f = [0.44 + R() * 0.12, 0.12 + R() * 0.07, 0.08 + R() * 0.05, 0.2 + R() * 0.08], fs = f.reduce((a, b) => a + b, 0); // aléa : proportions des phases et indice mitotique de cet oignon
  Object.assign(ST, {
    q: [], busy: false, guide: ST.guide === undefined ? true : ST.guide, attempts: att, ev: keepAttempt ? ST.ev : [], flags: {}, simT: 0, acc: ST.acc || 30,
    par: { im: 0.1 + R() * 0.045, f: { P: f[0] / fs, M: f[1] / fs, A: f[2] / fs, T: f[3] / fs } }, seed: 1 + Math.floor(R() * 9e5),
    lot: null, cuts: 0, sl: { drop: 0, tip: null, lam: 0, squash: 0, on: false, broken: false, wet: false, dz: (R() - 0.5) * 60, seen: {}, bubbles: [] },
    prep: null, cls: new Map(), cnt: new Map(), fields: 0, lamp: false, fall: null, tipFall: null, ans: {}, ansK: "", miss: 0, tblShown: false, tblPend: false, cur: null,
  });
  Object.assign(MV, { open: false, obj: 4, oc: 10, z: 2000, light: 0.75, diaph: 0.7, pan: [0, 0], hold: null, goal: null, dirty: true });
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; if (t.obj.parent !== L.g && k === "lame") L.g.attach(t.obj); t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); t.obj.scale.set(1, 1, 1); }
  for (const c of [X.fix.userData.cap]) { const u = c.userData; if (u.off && u.par) { u.par.attach(c); c.position.copy(u.p); c.rotation.copy(u.r); u.off = false; } }
  for (const r of X.roots) { r.cut = 0; r.mesh.geometry.dispose(); r.mesh.geometry = X.rootGeo(r); }
  if (X.tips.parent !== L.g) L.g.attach(X.tips); X.tips.visible = false; X.tips.children.forEach((t) => (t.visible = true));
  const u = X.lame.userData; u.drop.userData.tgt = null; u.drop.userData.lamK = null; (u.bub || []).forEach((b) => (b.visible = false)); u.drop.visible = false; u.tip.visible = false; u.tip.scale.set(1, 1, 1); u.sq.visible = false; u.lamP.visible = false; u.lamP.rotation.set(0, 0, 0); u.cracks.visible = false;
  X.drop.visible = false; if (X.oneTip) X.oneTip.visible = false; X.dp.position.set(0, 0, 0); X.dp.rotation.set(0, 0, 0); X.blA.rotation.y = X.blB.rotation.y = 0;
  X.lampM.emissiveIntensity = 0.02; setObj3d(4); stage3d(); ocular3d(); clips3d(false);
  if (!keepAttempt) $("#events").innerHTML = ""; $("#btnEval").hidden = true; const sp = $("#btnSpeed"); if (sp) sp.textContent = "⏩ ×" + ST.acc;
  closeView(true); if (typeof renderTable === "function") renderTable();
}
const lotIn = (where) => ST.lot && ST.lot.at === where && ST.lot.n > 0;
const hOf = (t) => 1 - Math.exp(-t / 2.5), cOf = (t) => 1 - Math.exp(-t / 4);

const WHY = {
  racine: `<p>Une racine grandit par son <b>extrémité</b> : à 1 ou 2 mm du bout, sous la coiffe, une zone de petites cellules serrées se divise sans arrêt, le <b>méristème</b>. Plus haut, les cellules ne se divisent plus : elles s'allongent (<b>zone d'élongation</b>). On coupe donc l'extrémité des racines, sur environ 1 cm.</p>`,
  elong: `<p>Un segment coupé à 2 ou 3 cm du bout ne contient que des cellules de la <b>zone d'élongation</b> : de grandes cellules allongées qui ne se divisent plus. Au microscope, aucune mitose : on ne peut ni classer ni compter les phases.</p>`,
  fix: `<p>La <b>fixation</b> (alcool + acide acétique, 3 : 1) tue les cellules très vite et les fige dans la phase où elles étaient : on obtient une « photographie » de la population de cellules. Ici le temps est <b>accéléré</b> : 10 min conseillées (en vrai, plusieurs heures).</p>`,
  hcl: `<p>L'<b>hydrolyse</b> dans HCl à 1 mol/L, au bain-marie à <b>60 °C</b>, ramollit les parois et décolle les cellules les unes des autres : elles se <b>dissocieront</b> à l'écrasement. 6 min conseillées (temps accéléré).</p><p>HCl est corrosif : gants et lunettes.</p>`,
  noHcl: `<p>Sans hydrolyse, les cellules restent soudées par leurs parois : l'écrasement ne les sépare pas. Au microscope, elles sont <b>superposées</b> en plusieurs couches, l'image est sombre et floue : on ne peut pas reconnaître les phases.</p>`,
  orc: `<p>L'<b>orcéine acétique</b> colore la chromatine et les chromosomes en <b>rouge violacé</b> : on voit le noyau des cellules en interphase et les chromosomes des cellules en division. 10 min conseillées (temps accéléré).</p>`,
  short: `<p><b>Coloration trop courte</b> : les chromosomes et les noyaux restent pâles, presque incolores. On distingue mal les phases, surtout la prophase (fins filaments) et la télophase.</p>`,
  drop: `<p>L'extrémité de racine est montée dans une <b>goutte d'orcéine</b> au centre de la lame : elle reste humide et continue à se colorer. Sans goutte, elle sèche et de l'air reste sous la lamelle.</p>`,
  lamelle: `<p>On pose la <b>lamelle</b> inclinée, un bord dans la goutte, puis on la laisse descendre : pas de bulles d'air. Elle protège l'objectif et transmet la pression de l'écrasement.</p>`,
  squash: `<p><b>Écrasement</b> : on tapote la lamelle avec la gomme d'un crayon, sans la faire glisser. Les cellules dissociées s'étalent en <b>une seule couche</b> : chaque cellule se voit nettement, avec ses chromosomes.</p>`,
  squashHard: `<p>Écrasement <b>trop fort</b> : la lamelle se fêle et beaucoup de cellules <b>éclatent</b> ; leurs chromosomes se dispersent hors de la cellule et on ne peut plus reconnaître leur phase.</p>`,
  noSquash: `<p>Sans écrasement, l'extrémité de racine reste épaisse : les cellules sont <b>superposées</b>, l'image est sombre et floue. Il faut tapoter la lamelle pour étaler les cellules.</p>`,
  stage: `<p>La lame se place sur la <b>platine</b>, la préparation au-dessus du trou, tenue par les <b>valets</b>.</p>`,
  lamp: `<p>La lampe éclaire la préparation par-dessous ; le <b>diaphragme</b> règle le contraste.</p>`,
  low: `<p>On commence toujours au <b>faible grossissement</b> (objectif ×4) avec la vis macrométrique : le champ est large, on voit toute l'extrémité de la racine et on y repère le méristème, juste derrière la coiffe.</p>`,
  micro: `<p>Aux grossissements plus forts, on règle la netteté avec la <b>vis micrométrique</b> seulement (objectifs parfocaux). Au ×40 on distingue les chromosomes.</p>`,
  crash: `<p>Avec l'objectif ×40, la distance entre l'objectif et la lamelle n'est que de 0,4 mm : la <b>vis macrométrique</b> fait monter la platine trop vite et l'objectif <b>écrase la lamelle</b>. Avec le ×40, uniquement la vis micrométrique.</p>`,
  wet: `<p>Sans lamelle, l'objectif ×40 plonge dans la goutte : lentille mouillée, image laiteuse.</p>`,
  field: `<p>On compte dans le <b>méristème</b> : petites cellules à peu près carrées, à gros noyau, juste derrière la coiffe. Dans la <b>zone d'élongation</b>, les cellules sont allongées et ne se divisent plus : un comptage là donne un indice mitotique presque nul.</p>`,
  phases: `<p><b>Interphase</b> : noyau rond coloré, nucléole, pas de chromosomes visibles. <b>Prophase</b> : chromosomes en fins filaments dans le noyau. <b>Métaphase</b> : chromosomes très condensés alignés sur la plaque équatoriale. <b>Anaphase</b> : deux lots de chromatides (en V) qui migrent vers les pôles opposés. <b>Télophase</b> : deux amas de chromosomes aux pôles qui se décondensent, nouvelle paroi au milieu (cellule végétale).</p>`,
  AT: `<p><b>Anaphase ou télophase ?</b> En anaphase, les chromatides séparées sont encore en chemin vers les pôles, en forme de V, avec un espace clair au milieu. En télophase, les deux lots sont arrivés aux pôles, serrés en deux amas qui se décondensent, et une <b>nouvelle paroi</b> se forme entre eux.</p>`,
  count: `<p>Dans le <b>cadre de comptage</b> de l'oculaire, on classe chaque cellule en division, puis « Compter le cadre » compte les autres comme cellules en interphase. On compte plusieurs champs du méristème, au moins <b>100 cellules</b>, pour que les pourcentages aient un sens.</p>`,
  IM: `<p>L'<b>indice mitotique</b> (défini par le document) est la proportion de cellules en mitose parmi les cellules comptées :</p><p class="eq">IM = (P + M + A + T) / N × 100</p><p>N = nombre total de cellules comptées.</p>`,
  duree: `<p>Plus une phase dure longtemps, plus on trouve de cellules dans cette phase au moment de la fixation. D'où :</p><p class="eq">durée d'une phase = (% de cellules dans la phase)/100 × durée du cycle</p><p>Ici la durée du cycle est donnée : 20 h.</p>`,
  pct: `<p>Pourcentage de cellules dans une phase = effectif de la phase / nombre total de cellules comptées × 100.</p>`,
  G: `<p class="eq">G = G(objectif) × G(oculaire)</p>`,
  bilan: `<p>Le bilan compare ce que tu as compté à ce que montrent vraiment les cellules comptées, et relève les gestes qui ont gêné l'observation.</p>`,
};
const TOOL_HELP = [
  ["Oignon germé", "Ses racines poussent dans l'eau. On coupe l'extrémité de 3 racines (≈ 1 cm), qui tombent dans le fixateur."],
  ["Ciseaux fins", "Coupent l'extrémité des racines."],
  ["Fixateur", "Alcool + acide acétique (3 : 1) : fige les cellules dans leur phase. 10 min conseillées (temps accéléré)."],
  ["Tube d'HCl au bain-marie", "HCl 1 mol/L à 60 °C : hydrolyse, les cellules se dissocient. 6 min conseillées."],
  ["Orcéine acétique", "Verre de montre : colore les chromosomes en rouge violacé (10 min). Flacon : une goutte sur la lame."],
  ["Pince fine", "Transporte les racines d'un bain à l'autre, puis une extrémité sur la lame."],
  ["Lame, lamelle, crayon", "Goutte d'orcéine, extrémité de racine, lamelle inclinée, puis écraser en tapotant avec la gomme du crayon."],
  ["Microscope", "×4 et vis macrométrique pour trouver le méristème ; ×40 et vis micrométrique pour classer les cellules du cadre de comptage."],
  ["Minuteur", "Temps des racines dans le fixateur, l'HCl et l'orcéine."],
  ["Bac à déchets", "Tout vider pour recommencer un essai."],
];
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${clk(ST.simT)}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3200); }

const CAMS = {
  wide: { p: [0.0, 0.66, 0.92], t: [-0.06, 0.1, -0.04] }, oignon: { p: [-0.33, 0.3, 0.36], t: [-0.44, 0.07, 0.0] },
  bain: { p: [-0.09, 0.3, 0.2], t: [-0.17, 0.1, -0.13] }, orc: { p: [0.07, 0.27, 0.36], t: [-0.0, 0.03, 0.02] },
  lame: { p: [0.05, 0.11, 0.29], t: [0.05, 0.0, 0.18] }, lames: { p: [0.1, 0.22, 0.4], t: [0.08, 0.0, 0.17] },
  micro: { p: [0.5, 0.45, 0.32], t: [0.22, 0.17, -0.15] }, mview: { p: [0.5, 0.38, 0.38], t: [0.235, 0.165, -0.17] }, stage: { p: [0.33, 0.25, 0.04], t: [0.24, 0.14, -0.145] },
  timer: { p: [0.4, 0.19, 0.38], t: [0.37, 0.035, 0.17] }, bin: { p: [-0.42, 0.4, 0.2], t: [-0.6, 0.06, -0.34] },
};
let camFocus = null, camBusy = false;
const look = (k) => { camFocus = k; const c = CAMS[k]; focusCam(typeof c === "function" ? c() : c); };
/*legende*/ /* légende d'une vue d'observation : chaque objet est nommé (étiquette + trait de rappel), sans donner la réponse attendue dans le tableau */
const RESVIEW = {};
const LEGS = {};
/*leg-btn*/ /* bouton « Masquer / Afficher la légende » : visible dès qu'une légende existe pour la vue (aussi dans l'oculaire) ; légende masquée par défaut */
function legBtn(avail) {
  let b = document.getElementById("legBtn");
  if (!b) {
    window.__legOff = true; try { window.__legOff = localStorage.getItem("labLegOn") !== "1"; } catch (e) {}
    const st = document.createElement("style"); st.textContent = '#legBtn{position:fixed;left:50%;top:100px;transform:translateX(-50%);z-index:9;font:700 13px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;border:1px solid #c9d2dc;background:#fff;color:#1d2836;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}#legBtn:hover{background:#eef3f8}#legBtn.off{top:62px}#legBtn[hidden]{display:none}body.mvon #legBtn{left:auto;right:300px;top:70px;transform:none}@media (max-width:640px){#legBtn,#legBtn.off{top:auto;bottom:86px}}@media (max-height:440px){#legBtn,#legBtn.off{top:auto;bottom:10px;left:14px;right:auto;transform:none;font-size:11.5px;padding:4px 10px}body.mvon #legBtn{left:272px;right:auto;top:auto;bottom:10px}}'; document.head.appendChild(st);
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
    const st = document.createElement("style"); st.textContent = '#labLeg{position:fixed;inset:0;pointer-events:none;z-index:4}#labLeg[hidden]{display:none}#labLeg svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#labLeg .tag,#mvLeg .tag{position:absolute;transform:translateY(-50%);background:rgba(255,255,255,.96);color:#18202b;font:700 13px/1.25 "Atkinson Hyperlegible",Arial,sans-serif;padding:5px 9px;border-radius:7px;border-left:5px solid var(--c);box-shadow:0 2px 10px rgba(0,0,0,.28);max-width:min(280px,38vw)}#labLeg .tag small,#mvLeg .tag small{display:block;font-weight:400;font-size:12px;color:#3c4652}#labLeg .tag.L,#mvLeg .tag.L{transform:translate(-100%,-50%);border-left:0;border-right:5px solid var(--c);text-align:right}#labLeg .ttl{position:absolute;left:50%;top:62px;transform:translateX(-50%);background:#1d2836;color:#fff;font:700 14px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;box-shadow:0 2px 10px rgba(0,0,0,.3)}@media (max-width:640px),(max-height:440px){#labLeg .tag,#mvLeg .tag{font-size:11px;padding:3px 6px}#labLeg .tag small,#mvLeg .tag small{font-size:10px}}';
    document.head.appendChild(st);
  }
  const Wv = MV.open && window.innerWidth >= 760 ? $("#mv").getBoundingClientRect().left : window.innerWidth, X0 = MV.open && window.innerWidth >= 1100 ? 290 : 0;
  if (MV.open && window.innerWidth < 1000) { el.hidden = true; legBtn(mvLegAvail()); return; }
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
  obj.traverseVisible((o) => { if (!o.isMesh || !o.geometry || (o.material && o.material.visible === false)) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.union(bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); });
  if (b.isEmpty()) { obj.getWorldPosition(b.min); b.max.copy(b.min); }
  const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), d = clamp(Math.max(s.x, s.y, s.z) * k, 0.22, 0.8);
  const dir = L.cam.position.clone().sub(L.ctl.target); dir.y = Math.max(dir.y, 0.5 * Math.hypot(dir.x, dir.z)); dir.normalize();
  const p = c.clone().addScaledVector(dir, d); return { p: [p.x, p.y - BENCH, p.z], t: [c.x, c.y - BENCH, c.z] };
}
function focusTool(name) {
  /*resultat*/ if (ST.fini && RESVIEW[name] && !ST.demo) { STEP.quiet = performance.now() + 4000; look(RESVIEW[name]); return; }
  if (!name || ST.demo || !TOOLS[name]) return;
  STEP.quiet = performance.now() + 1500; const s = allSteps().slice(0, -1).find((g) => g.on === name && g.cam && CAMS[g.cam]); if (s) { look(s.cam); return; }
  CAMS.__obj = frameOf(TOOLS[name].obj); look("__obj");
}

/* ------------------------------------------------------------ guide : prochaine étape conseillée, calculée depuis l'état */
function suggestAll() {
  const lot = ST.lot, S = ST.sl, n = ST.cnt.size;
  if (!S.tip && (!lot || lot.n <= 0 || lot.at === "bin")) __step({ on: "oignon", k: "Racines", t: "Coupe l'extrémité de trois racines (environ 1 cm) : elles tombent dans le pilulier de fixateur.", why: "racine", cam: "oignon" });
  if (lot && lot.n > 0 && !S.tip) {
    if (lot.at === "fix" && lot.tFix < T_FIX) __step({ on: "minuteur", k: "Fixation", t: "Laisse les racines " + T_FIX + " min dans le fixateur (temps accéléré, ⏩ en haut).", why: "fix", cam: "timer", v: "FIX " + clk(lot.tFix) });
    if (lot.at === "fix") __step({ on: "fix", k: "Hydrolyse", t: "Avec la pince, transfère les racines dans le tube d'HCl à 1 mol/L, au bain-marie à 60 °C.", why: "hcl", cam: "bain" });
    if (lot.at === "hcl" && lot.tH < T_HCL) __step({ on: "minuteur", k: "Hydrolyse", t: "Laisse les racines " + T_HCL + " min dans l'HCl à 60 °C.", why: "hcl", cam: "timer", v: "HCl " + clk(lot.tH) });
    if (lot.at === "hcl") __step({ on: "hcl", k: "Coloration", t: "Transfère les racines dans le verre de montre d'orcéine acétique.", why: "orc", cam: "orc" });
    if (lot.at === "orc" && lot.tO < T_ORC) __step({ on: "minuteur", k: "Coloration", t: "Laisse les racines " + T_ORC + " min dans l'orcéine acétique.", why: "orc", cam: "timer", v: "ORC " + clk(lot.tO) });
  }
  if (!S.tip && !S.drop && !S.on && lot && lot.n > 0 && lot.at !== "fix") __step({ on: "orcfl", k: "Goutte", t: "Dépose une goutte d'orcéine acétique au centre de la lame (flacon compte-gouttes).", why: "drop", cam: "lames" });
  if (!S.tip && lot && lot.at === "orc" && lot.n > 0) __step({ on: "orc", k: "Racine sur la lame", t: "Avec la pince, place une extrémité de racine colorée dans la goutte de la lame.", why: "drop", cam: "lame" });
  if (S.tip && !S.lam && !S.on) __step({ on: "lame", k: "Lamelle", t: "Pose la lamelle : inclinée, un bord dans la goutte, puis on la laisse descendre.", why: "lamelle", cam: "lame" });
  if (S.tip && S.lam && !S.squash && !S.on) __step({ on: "crayon", k: "Écrasement", t: "Écrase la préparation : tapote la lamelle avec la gomme du crayon, sans la faire glisser.", why: "squash", cam: "lame" });
  if (S.tip && S.lam) {
    if (!S.on) __step({ on: "lame", k: "Platine", t: "Place la lame sur la platine du microscope, sous les valets.", why: "stage", cam: "stage" });
    if (!ST.lamp) __step({ on: "micro", k: "Lampe", t: "Allume la lampe du microscope.", why: "lamp", cam: "micro" });
    if (!MV.open) __step({ on: "micro", k: "Oculaire", t: "Regarde dans l'oculaire du microscope.", why: "low", cam: "micro" });
    const sharp = focusQ() < 1.6, mer = zoneAt(MV.pan[0], MV.pan[1]) === "m";
    if (n < 100) {
      if (!S.seen[4] && !S.seen[10] && !S.seen[40]) __step({ on: "micro", k: "Objectif ×4", t: MV.obj !== 4 ? "Mets l'objectif ×4 (faible grossissement) en tournant le revolver." : "Mise au point à la vis macrométrique : monte la platine jusqu'à voir la racine nette.", why: "low", cam: "micro" });
      if (!mer && MV.obj < 40) __step({ on: "micro", k: "Méristème", t: "Fais glisser l'image : amène au centre la zone de petites cellules serrées, juste derrière l'extrémité arrondie de la racine.", why: "field", cam: "micro" });
      if (!S.seen[10] && !S.seen[40]) __step({ on: "micro", k: "Objectif ×10", t: MV.obj !== 10 ? "Passe à l'objectif ×10." : "Affine la netteté avec la vis micrométrique.", why: "micro", cam: "micro" });
      if (MV.obj !== 40 || !sharp) __step({ on: "micro", k: "Objectif ×40", t: MV.obj !== 40 ? "Passe à l'objectif ×40 (fort grossissement), oculaire ×10 : le cadre de comptage apparaît." : "Avec le ×40, uniquement la vis micrométrique (ou la molette de la souris sur l'image).", why: MV.obj === 40 ? "crash" : "micro", cam: "micro" });
      __step({ on: "micro", k: "Comptage", t: n ? "Déplace la lame vers un autre champ du méristème et compte encore : " + n + " cellules, il en faut au moins 100." : "Clique chaque cellule en division du cadre et choisis sa phase, puis « Compter le cadre ».", why: "count", cam: "micro", v: n ? n + " cellules" : "" });
    }
  }
  if (n && ["pI", "pP", "pM", "pA", "pT", "im", "dm"].some((k) => ST.ans[k] == null)) __step({ on: "micro", k: "Mesures", t: "Ouvre « Mesures » : calcule le pourcentage de chaque phase, l'indice mitotique et la durée de la mitose.", why: "IM", cam: null });
  if (n && Object.keys(QS).some((k) => ST.ans[k] == null)) __step({ on: "micro", k: "Questions", t: "Dans « Mesures », relie la durée des phases aux effectifs.", why: "duree", cam: null });
  __step({ on: "micro", k: "Bilan", t: "Clique sur Évaluer pour voir le bilan de ton comptage.", why: "bilan", cam: "wide" });
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !ST.cnt.size;
  const key = g.on + g.t.slice(0, 24); if (key === lastKey) return; lastKey = key;
  el.querySelector(".n").textContent = "Guide"; el.querySelector(".k").textContent = g.k; el.querySelector(".t").textContent = g.t; el.querySelector(".h").textContent = g.h || "";
  /*guide-tient*/ const camHeld = CAM_FIX.has(camFocus) && (isBusy() || ST.camNext);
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
    { pre: () => { u.par = cap.parent; u.p = cap.position.clone(); u.r = cap.rotation.clone(); L.g.attach(cap); }, to: () => cap.position.clone().add(new THREE.Vector3(0, 0.018, 0)).toArray(), rot: () => [cap.rotation.x, cap.rotation.y - 4 * Math.PI, cap.rotation.z], dur: 0.7, up: 0 },
    { to: spot, rot: () => [Math.PI, cap.rotation.y, 0], dur: 0.55, up: 0.05 },
  ]);
}
function capOn(cap) {
  const u = cap.userData; if (!u.off) return;
  const target = (dy) => () => { const v = u.par.localToWorld(u.p.clone()); L.g.worldToLocal(v); v.y += dy; return v.toArray(); };
  go(cap, [
    { to: target(0.018), rot: () => [0, cap.rotation.y, 0], dur: 0.55, up: 0.05 },
    { to: target(0), rot: () => [0, cap.rotation.y + 4 * Math.PI, 0], dur: 0.7, up: 0, at: () => { u.par.attach(cap); cap.position.copy(u.p); cap.rotation.copy(u.r); u.off = false; } },
  ]);
}
const toolAt = (T, p, th) => { const o = tiltOff(p, th); return [T.x - o[0], T.y - o[1], T.z]; };
const toolAtR = (T, p, rot) => { const o = new THREE.Vector3(p[0], p[1], 0).applyEuler(new THREE.Euler(rot[0], rot[1], rot[2])); return [T.x - o.x, T.y - o.y, T.z - o.z]; };
const up = (v, dy) => ({ x: v.x, y: v.y + dy, z: v.z });

/* ------------------------------------------------------------ actions : couper les racines (fixateur) */
function cutTips(zone) {
  if (isBusy()) return busyToast();
  if (ST.lot && ST.lot.n > 0 && ST.lot.at !== "bin") return toast("Des racines coupées sont déjà en cours de préparation (" + ({ fix: "fixateur", hcl: "tube d'HCl", orc: "orcéine" }[ST.lot.at] || "") + ").");
  const free = X.roots.filter((r) => !r.cut).slice(0, 3); if (free.length < 3) return toast("Il ne reste plus assez de racines entières sur cet oignon : vide la paillasse pour un nouvel essai.");
  const back = zone === "tip" ? 0.01 : 0.025, on = X.onion, cap = X.fix.userData.cap;
  look("oignon"); showProduct(X.fix, null, null, 0.35, 0.6, 0.7);
  capOff(cap, [PF[0] + 0.035, 0.009, PF[2] + 0.035]);
  const cp = () => { const s = free.map((r) => X.rootEnd(r, back)); return [s.reduce((a, p) => a + p[0], 0) / 3, s.reduce((a, p) => a + p[1], 0) / 3, s.reduce((a, p) => a + p[2], 0) / 3]; };
  const liftTo = () => { const c = cp(); return [PF[0] - c[0] - 0.004, 0.056 + 0.026 - c[1] + back * 0.4, PF[2] - c[2]]; };
  go(on, [{ to: [OB[0], 0.16, OB[2]], dur: 0.8, up: 0 }, { to: liftTo, dur: 1.0, up: 0.02, pre: () => look("oignon") }]);
  const s = X.ciseaux, rot = [0, Math.PI / 2, 0], tip = [0.03, 0], CPw = () => { const c = cp(); return gpos(on, c); };
  const snip = (open) => ({ to: null, dur: 0.35, up: 0, tick: (k) => { const a = open ? 0.35 * k : 0.35 * (1 - k); X.blA.rotation.y = a; X.blB.rotation.y = -a; } });
  go(s, [{ to: () => toolAtR(up(CPw(), 0.0), tip, rot).map((v, i) => v + (i === 2 ? 0.06 : 0)), rot, dur: 0.9, up: 0.05 }, snip(true), { to: () => toolAtR(CPw(), tip, rot), dur: 0.45, up: 0 },
    Object.assign(snip(false), { at: () => {
      const c = CPw(); free.forEach((r) => { r.cut = back; r.mesh.geometry.dispose(); r.mesh.geometry = X.rootGeo(r); });
      X.tips.position.copy(c); X.tips.rotation.set(0, 0.3, Math.PI / 2 - 0.2); X.tips.visible = true; X.tips.children.forEach((t) => (t.visible = true));
      ST.tipFall = { t: 0, dur: 0.45, a: c.clone(), b: V3([PF[0], 0.012, PF[2]]), rot: [0, 0.3, 0] };
      ST.lot = { zone, at: "fix", tFix: 0, tH: 0, tO: 0, n: 3, noHcl: false }; ST.cuts++;
      log(zone === "tip" ? "good" : "warn", zone === "tip" ? "Extrémités de 3 racines coupées (≈ 1 cm) : elles tombent dans le fixateur." : "Trois segments coupés à 2–3 cm du bout des racines, loin de l'extrémité : ils tombent dans le fixateur.", zone === "tip" ? "racine" : "elong");
      if (zone !== "tip") ST.flags.elongCut = true;
    } }),
    { to: () => { const p = s.position; return [p.x, p.y, p.z + 0.06]; }, dur: 0.4, up: 0 }, Object.assign(homeOf("ciseaux"), { dur: 0.8, up: 0.05 })]);
  go(on, [{ to: [OB[0], 0.16, OB[2]], dur: 0.9, up: 0.02 }, Object.assign(homeOf("oignon"), { dur: 0.6, up: 0 })]);
  capOn(cap); ST.q.push({ obj: new THREE.Object3D(), to: [0, 0, 0], dur: 0.05, up: 0, at: () => look("timer") });
}

/* ------------------------------------------------------------ actions : la pince transporte les racines d'un bain à l'autre */
const PIN = [0.055, 0];
const fixPt = () => V3([PF[0], 0.016, PF[2]]), tubePt = () => gpos(X.tube, [0, 0.03, 0]), orcPt = () => gpos(X.orc, [0, X.orcSurf + 0.0004, 0]), slidePt = () => gpos(X.lame, [-0.004, 0.0013, 0]);
function carry(A, B, thA, thB, pick, drop, camA, camB, extra = {}) {
  const pi = X.pince;
  go(pi, [
    { to: () => toolAt(up(A(), extra.hiA || 0.05), PIN, thA), rot: [0, 0, thA], dur: 0.8, up: 0.05, pre: camA },
    { to: () => toolAt(A(), PIN, thA), dur: 0.5, up: 0, at: pick },
    { to: () => toolAt(up(A(), extra.hiA || 0.05), PIN, thA), dur: 0.5, up: 0 },
    { to: () => toolAt(up(B(), extra.hiB || 0.04), PIN, thB), rot: [0, 0, thB], dur: 1.0, up: 0.05, pre: camB },
    { to: () => toolAt(up(B(), extra.dB || 0.004), PIN, thB), dur: 0.5, up: 0, at: drop },
    { to: () => toolAt(up(B(), extra.hiB || 0.04), PIN, thB), dur: 0.4, up: 0 },
    Object.assign(homeOf("pince"), { dur: 0.9, up: 0.06 }),
  ]);
}
const grabTips = () => { const p = gpos(X.pince, [PIN[0], PIN[1], 0]); X.tips.position.copy(p); X.pince.attach(X.tips); };
const releaseTips = (b, rot) => { L.g.attach(X.tips); ST.tipFall = { t: 0, dur: 0.4, a: X.tips.position.clone(), b: typeof b === "function" ? b() : b, rot }; };
function toHcl() {
  if (isBusy()) return busyToast(); const lot = ST.lot; if (!lotIn("fix")) return toast("Pas de racines dans le fixateur.");
  const cap = X.fix.userData.cap; showProduct(X.tube, null, null, 0.2, 0.5, 0.8); capOff(cap, [PF[0] + 0.035, 0.009, PF[2] + 0.035]);
  carry(fixPt, tubePt, -1.2, -1.32, grabTips, () => { releaseTips(() => gpos(X.tube, [0, 0.012, 0]), [0, 0, Math.PI / 2 - 0.3]); lot.at = "hcl"; lot.tH = 0;
    log("good", "Racines dans HCl 1 mol/L au bain-marie à 60 °C (fixées " + clk(lot.tFix) + ") : l'hydrolyse commence.", "hcl");
    if (lot.tFix < T_FIX * 0.7) { ST.flags.shortFix = true; once("shortFix", "warn", "Fixation courte (" + clk(lot.tFix) + ") : les cellules sont moins bien figées.", "fix"); } }, () => look("oignon"), () => look("bain"), { hiB: 0.11, dB: 0.06 });
  capOn(cap);
}
function toOrc(from) {
  if (isBusy()) return busyToast(); const lot = ST.lot; if (!lotIn(from)) return toast("Pas de racines à transférer.");
  const cap = X.fix.userData.cap; showProduct(X.orcfl, null, null, 0.4, 0.5, 0.8);
  if (from === "fix") capOff(cap, [PF[0] + 0.035, 0.009, PF[2] + 0.035]);
  carry(from === "fix" ? fixPt : () => up(tubePt(), 0.0), orcPt, from === "fix" ? -1.2 : -1.32, -0.55, grabTips, () => { releaseTips(orcPt, [0, 0.4, 0]); lot.at = "orc"; lot.tO = 0;
    if (from === "fix") { lot.noHcl = true; ST.flags.noHcl = true; log("warn", "Racines passées du fixateur à l'orcéine, sans hydrolyse : les cellules restent soudées.", "noHcl"); }
    else { log("good", "Racines dans l'orcéine acétique (hydrolyse " + clk(lot.tH) + ") : la coloration commence.", "orc"); if (lot.tH < 3.5) { ST.flags.shortHcl = true; once("shortHcl", "warn", "Hydrolyse courte (" + clk(lot.tH) + ") : les cellules se dissocieront mal.", "noHcl"); } } },
  () => look(from === "fix" ? "oignon" : "bain"), () => look("orc"), from === "fix" ? {} : { hiA: 0.11 });
  if (from === "fix") capOn(cap);
}
function tipToSlide() {
  if (isBusy()) return busyToast(); const lot = ST.lot, S = ST.sl; if (!lotIn("orc")) return toast("Pas de racines dans l'orcéine.");
  if (S.tip) return toast("La lame porte déjà une extrémité de racine."); if (S.on) return toast("Retire d'abord la lame de la platine."); if (S.lam) return toast("La lamelle est déjà posée : jette la préparation pour en refaire une.");
  const one = X.tips.children.find((t) => t.visible);
  if (!X.oneTip) { X.oneTip = X.tips.children[0].clone(); X.oneTip.visible = false; X.pince.add(X.oneTip); X.oneTip.position.set(PIN[0], 0, 0); X.oneTip.rotation.set(0, 0, 0); }
  carry(orcPt, slidePt, -0.55, -0.5, () => { one.visible = false; X.oneTip.visible = true; }, () => { X.oneTip.visible = false;
    lot.n--; const u = X.lame.userData; u.tip.visible = true; u.tip.rotation.set(0, Math.random() * 6.28, 0);
    S.tip = { zone: lot.zone, h: lot.noHcl ? 0 : hOf(lot.tH), c: cOf(lot.tO), tFix: lot.tFix, tH: lot.tH, tO: lot.tO }; ST.prep = null;
    log("good", "Une extrémité de racine (" + clk(lot.tO) + " dans l'orcéine) est placée sur la lame.", "drop");
    if (S.tip.c < 0.7) { ST.flags.short = true; once("short", "warn", "Coloration courte (" + clk(lot.tO) + ") : la racine est encore pâle.", "short"); }
    if (!S.drop) once("noDrop", "warn", "Pas de goutte sur la lame : la racine va sécher.", "drop");
    if (lot.n <= 0) X.tips.visible = false;
  }, () => look("orc"), () => look("lame"), { hiB: 0.03 });
}

/* ------------------------------------------------------------ actions : goutte, lamelle, écrasement, platine */
function dropOn() {
  if (isBusy()) return busyToast(); const S = ST.sl; if (S.lam) return toast("La lamelle est déjà posée."); if (S.on) return toast("Retire d'abord la lame de la platine.");
  const dp = X.dp, of = X.orcfl, base = () => gpos(X.lame, [-0.004, 0.0008, 0]), local = (w) => of.worldToLocal(L.g.localToWorld(V3([w.x, w.y, w.z])));
  showProduct(of, CAMS.lames, dp, 0.5, 0.45, 0.6);
  const sq = (k) => { const v = 1 - 0.35 * Math.sin(Math.PI * k); X.teat.scale.set(2 - v, v, 2 - v); };
  go(dp, [{ to: [0, 0.03, 0], rot: [0, -3 * Math.PI, 0], dur: 0.8, up: 0 }, { to: [0, 0.1, 0], dur: 0.5, up: 0 },
    { to: () => { const b = base(); return local({ x: b.x, y: b.y + 0.035, z: b.z }).toArray(); }, dur: 1.0, up: 0.03 },
    { to: null, dur: 0.4, up: 0, tick: sq, at: () => { const a = gpos(dp, [0, 0.006, 0]), b = base(); ST.fall = { t: 0, a, b, dur: 0.3 }; } },
    { to: null, dur: 0.35, up: 0, at: () => { S.drop++; drop3d(); log("good", "Une goutte d'orcéine acétique au centre de la lame.", "drop"); } },
    { to: [0, 0.1, 0], dur: 1.0, up: 0.03 }, { to: [0, 0.03, 0], dur: 0.4, up: 0 }, { to: [0, 0, 0], rot: [0, 0, 0], dur: 0.7, up: 0 }]);
}
function drop3d(now) { const S = ST.sl, d = X.lame.userData.drop, r = Math.min(0.0075, 0.0042 * Math.cbrt(Math.max(1, S.drop))); d.visible = S.drop > 0; if (!d.visible) { d.userData.tgt = null; return; } dropTgt(d, S.lam ? [0.0105, 0.0003, 0.0105, 0.00062] : [r, r * 0.32, r, 0.00055], now); }
/* réalisme : la goutte s'étale (≈ 0,4 s) au lieu d'apparaître d'un coup ; sous la lamelle qui descend, le liquide avance et chasse des bulles d'air */
function dropTgt(d, t, now) { d.userData.tgt = t; if (now || d.scale.x < 0.0006) { const k = now ? 1 : 0.35; d.scale.set(t[0] * k, t[1] * k * 1.6, t[2] * k); d.position.y = t[3]; } }
function dropTick(dt) { const d = X.lame.userData.drop, t = d.userData.tgt; if (!d.visible || !t || d.userData.lamK != null) return; const k = 1 - Math.exp(-dt * 9); d.scale.set(lerp(d.scale.x, t[0], k), lerp(d.scale.y, t[1], k), lerp(d.scale.z, t[2], k)); d.position.y = lerp(d.position.y, t[3], k); }
function lamSpread(flat, seed) { const u = X.lame.userData, dr = u.drop, R = rng(seed), bubs = u.bub || (u.bub = Array.from({ length: 5 }, () => { const b = X.noShadow(sph(1, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false }), X.lame, 0, 0.0008, 0), 5); b.visible = false; b.noRay = true; return b; }));
  const a0 = dr.scale.clone(), y0 = dr.position.y, B0 = bubs.map((b, k) => [-0.012 + 0.004 * k + R() * 0.002, (R() - 0.5) * 0.016, 0.0005 + R() * 0.0005]);
  return (kk) => { if (!dr.visible) return; const e = kk * kk * (3 - 2 * kk); dr.userData.lamK = e; dr.scale.set(lerp(a0.x, 0.0105, e), lerp(a0.y, 0.0003, e), lerp(a0.z, 0.0105, e)); dr.position.y = lerp(y0, 0.00062, e);
    const front = -0.015 + 0.022 * e; bubs.forEach((bb, k) => { const p = B0[k], x = Math.max(p[0], front + 0.002 + k * 0.0006); bb.visible = !flat && e > 0.05 && x < 0.0072; bb.position.set(x, 0.00085, p[1]); bb.scale.setScalar(p[2] * (1 - 0.5 * e)); }); }; }
function lamDone() { const u = X.lame.userData; u.drop.userData.lamK = null; (u.bub || []).forEach((b) => (b.visible = false)); }

function lamelle(flat) {
  if (isBusy()) return busyToast(); const S = ST.sl; if (S.lam) return toast("La lamelle est déjà posée."); if (S.on) return toast("Retire d'abord la lame de la platine.");
  const lp = X.lame.userData.lamP; look("lame");
  lp.visible = true; lp.position.set(-0.015, 0.0008 + 0.04, 0); lp.rotation.set(0, 0, flat ? 0 : 0.8);
  let spread = null; const sp = (kk) => { if (!spread) spread = lamSpread(flat, ST.seed + 91 + ST.attempts); spread(kk); };
  go(lp, [{ to: [-0.015, flat ? 0.012 : 0.0014, 0], rot: [0, 0, flat ? 0 : 0.8], dur: 0.7, up: 0 }, flat ? { to: [-0.015, 0.0009, 0], rot: [0, 0, 0], dur: 0.12, up: 0, tick: sp } : { to: [-0.015, 0.0009, 0], rot: [0, 0, 0], dur: 1.4, up: 0, tick: sp }]);
  ST.q.push({ obj: new THREE.Object3D(), to: [0, 0, 0], dur: 0.05, up: 0, at: () => {
    S.lam = flat ? 2 : 1; lamDone(); drop3d(true); const R = rng(ST.seed + 31); if (flat || !S.drop) for (let k = 0; k < (S.drop ? 4 : 9); k++) S.bubbles.push({ x: (R() - 0.5) * 3000, y: (R() - 0.5) * 1600, r: 60 + R() * 260 });
    log(flat ? "warn" : "good", flat ? "Lamelle lâchée à plat : de l'air reste piégé." : "Lamelle posée inclinée puis descendue doucement : pas de bulles.", "lamelle"); MV.dirty = true;
  } });
}
function squash(strong) {
  if (isBusy()) return busyToast(); const S = ST.sl; if (!S.lam) return toast("Pose d'abord la lamelle : on écrase à travers la lamelle."); if (S.on) return toast("Retire d'abord la lame de la platine.");
  const c = X.crayon, top = () => gpos(X.lame, [-0.004, 0.0012, 0]), n = strong ? 6 : 4, amp = strong ? 0.009 : 0.005; look("lame");
  go(c, [{ to: () => { const t = top(); return [t.x, t.y + 0.075 + 0.03, t.z]; }, rot: [0, 0, 0], dur: 1.0, up: 0.04 },
    { to: null, dur: n * 0.32, up: 0, tick: (k) => { const t = top(), ph = (k * n) % 1; c.position.set(t.x, t.y + 0.0755 + amp * Math.abs(Math.cos(Math.PI * ph)) * (1 - 0.15 * k), t.z); squashStep(Math.min(1, Math.floor(k * n + 0.5) / n), strong); } },
    { to: () => { const t = top(); return [t.x, t.y + 0.075 + 0.03, t.z]; }, dur: 0.4, up: 0, at: () => {
      const was = S.squash; S.squash = strong ? 2 : Math.max(1, S.squash); squash3d(); MV.dirty = true;
      if (strong) { S.broken = true; ST.flags.squashHard = true; log("bad", "Écrasement très fort : la lamelle se fêle, beaucoup de cellules éclatent.", "squashHard"); toast("La lamelle est fêlée !", "bad"); }
      else log("good", was ? "Nouvel écrasement léger : les cellules s'étalent encore un peu." : "Préparation écrasée en tapotant la lamelle : les cellules s'étalent en une seule couche.", "squash");
      if (S.tip && S.tip.h < 0.6) once("noDissoc", "warn", "La racine reste en un bloc sous la lamelle : les cellules ne se séparent pas (pas assez hydrolysées).", "noHcl");
    } },
    Object.assign(homeOf("crayon"), { dur: 0.9, up: 0.04 })]);
}
function squashStep(pg, strong) { const S = ST.sl, u = X.lame.userData; if (!S.tip) return; const k0 = S.squash ? 1 : 0, e = Math.max(k0, pg), sx = lerp(1, 0.8, e), sy = lerp(1, 0.25, e), sz = lerp(1, 3, e); u.tip.scale.set(sx, sy, sz);
  if (S.tip.h >= 0.6) { const r1 = strong ? 0.0065 : 0.0042, r0 = S.squash === 2 ? 0.0065 : S.squash ? 0.0042 : 0; const r = lerp(r0, Math.max(r0, r1), pg); u.sq.visible = r > 0.0003; u.sq.scale.set(r * 1.4, r, 1); } }
function squash3d() { const S = ST.sl, u = X.lame.userData, k = S.squash; u.tip.scale.set(k ? 0.8 : 1, k ? 0.25 : 1, k ? 3 : 1); u.sq.visible = !!(S.tip && k && S.tip.h >= 0.6); const r = k === 2 ? 0.0065 : 0.0042; u.sq.scale.set(r * 1.4, r, 1); u.cracks.visible = !!S.broken; }
const stageTop = () => gpos(X.stage, [0, 0.0045, 0]);
function slideToStage() {
  if (isBusy()) return busyToast(); const S = ST.sl; if (S.on) return; const sl = X.lame; look("stage");
  go(sl, [{ to: () => { const t = stageTop(); return [t.x - 0.004, t.y + 0.04, t.z + 0.02]; }, dur: 1.1, up: 0.06 }, { to: () => { const t = stageTop(); return [t.x + 0.004, t.y + 0.00056, t.z]; }, dur: 0.6, up: 0, at: () => { X.stage.attach(sl); S.on = true; if (!ST.prep) ST.prep = genPrep(); MV.pan = ST.prep.pan0.slice(); MV.dirty = true; clips3d(true); log("info", "Lame sur la platine, tenue par les valets.", "stage"); } }]);
}
function slideBack() {
  if (isBusy()) return busyToast(); const S = ST.sl; if (!S.on) return; const sl = X.lame; if (MV.open) closeView();
  go(sl, [{ pre: () => { L.g.attach(sl); S.on = false; clips3d(false); MV.dirty = true; }, to: () => [sl.position.x, sl.position.y + 0.03, sl.position.z + 0.03], dur: 0.6, up: 0 }, Object.assign(homeOf("lame"), { dur: 1.0, up: 0.04 })]);
}
function trashSlide() {
  if (isBusy()) return busyToast(); const S = ST.sl; if (S.on) return toast("Retire d'abord la lame de la platine."); const sl = X.lame;
  go(sl, [{ to: [-0.6, 0.12, -0.36], dur: 1.1, up: 0.08 }, { to: [-0.6, 0.1, -0.36], rot: [0, 0, 1.2], dur: 0.4, up: 0, at: () => {
    Object.assign(S, { drop: 0, tip: null, lam: 0, squash: 0, broken: false, wet: false, seen: {}, bubbles: [] }); ST.prep = null; ST.cls.clear();
    const u = sl.userData; lamDone(); u.drop.visible = u.tip.visible = u.sq.visible = u.lamP.visible = u.cracks.visible = false; u.tip.scale.set(1, 1, 1); u.lamP.rotation.set(0, 0, 0);
    log("info", "Préparation jetée ; une lame propre la remplace (le comptage déjà fait est gardé).", null); } }, Object.assign(homeOf("lame"), { dur: 1.0, up: 0.06 })]);
}
function setLamp(on) { ST.lamp = on; X.lampM.emissiveIntensity = on ? 0.9 * (0.4 + 0.6 * MV.light) : 0.02; MV.dirty = true; log("info", on ? "Lampe du microscope allumée." : "Lampe éteinte.", "lamp"); }

/* ------------------------------------------------------------ microscope : 3D */
function setObj3d(o) { const a = X.objs[o].userData.a; X.rev.rotation.y = -a; }
function stage3d() { X.stage.position.y = STAGE_Y0 - 0.0045 + MV.z * 1e-6; X.knobs.forEach((k, i) => (k.rotation.x = MV.z * (i % 2 ? 0.12 : 0.0012))); }
function clips3d(on) { X.clips.forEach((c, i) => (c.rotation.y = on ? 0 : (i ? -0.5 : 0.5))); }
function ocular3d() { if (X.ocLbl && X.ocLbl.material.map) { const c = X.ocLbl.material.map.image, x = c.getContext("2d"); x.clearRect(0, 0, c.width, c.height); x.fillStyle = "#fff"; x.font = `700 ${Math.round(c.height * 0.8)}px Arial`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(MV.oc + "×", c.width / 2, c.height / 2); X.ocLbl.material.map.needsUpdate = true; } }
function setObj(o) {
  if (MV.obj === o) return; const prev = MV.obj; MV.obj = o; MV.dirty = true; ST.q.push({ obj: X.rev, to: null, rot: [0, -X.objs[o].userData.a, 0], dur: 0.6, up: 0 });
  log("info", "Revolver tourné : objectif ×" + o + " (G = ×" + o * MV.oc + ").", o > prev ? "micro" : "low");
  if (o === 40 && ST.sl.on && MV.z > zf() + 380) crash();
}
function setOc(c) { if (MV.oc === c) return; MV.oc = c; MV.dirty = true; ocular3d(); log("info", "Oculaire ×" + c + " : G = ×" + MV.obj * c + ".", "G"); }
const zf = () => ZF[MV.obj] + (ST.sl.on ? ST.sl.dz + (ST.sl.lam ? 0 : -160) : 0);
const focusQ = () => (!ST.sl.on ? 99 : Math.abs(MV.z - zf()) / DOF[MV.obj]);
function crash() {
  const S = ST.sl; MV.hold = null;
  if (S.lam && !S.broken) { S.broken = true; squash3d(); log("bad", "Crac ! L'objectif ×40 a touché la lamelle : elle est fêlée (vis macrométrique au fort grossissement).", "crash"); toast("L'objectif a écrasé la lamelle !", "bad"); ST.flags.crash = true; }
  else if (!S.lam && !S.wet) { S.wet = true; log("bad", "Sans lamelle, l'objectif ×40 plonge dans la goutte : lentille mouillée, image laiteuse.", "wet"); toast("L'objectif est mouillé !", "bad"); ST.flags.wet = true; }
  MV.z = zf() + 380; stage3d(); MV.dirty = true;
}
