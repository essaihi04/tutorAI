/* ============================================================ Observation de la méiose : anthères d'un jeune bouton floral de lis
   2ᵉ Bac PC BIOF · SVT · « Transmission de l'information génétique au cours de la reproduction sexuée : méiose et fécondation »
   (cadre de référence 2.3.1.a : décrire et reconnaître les phases de la méiose ; réaliser des schémas des phases de la méiose ;
   rôle de la méiose et de la fécondation dans le maintien du caryotype et le brassage).
     • Choisir un jeune bouton floral de lis, l'ouvrir au scalpel, prélever une anthère à la pince fine et la poser sur une lame.
     • Déposer deux gouttes de carmin acétique, écraser l'anthère à l'aiguille lancéolée pour libérer les cellules mères des grains de pollen.
     • Laisser colorer ≈ 5 min (le carmin acétique fixe les cellules et colore les chromosomes en rouge), poser la lamelle à 45°.
     • Observer au microscope : ×4 puis ×10 (vis macrométrique puis micrométrique), puis ×40 à la vis micrométrique seulement.
   Résultats : méiose I (division réductionnelle : prophase I à homologues appariés, métaphase I à bivalents sur la plaque équatoriale,
     anaphase I : séparation des chromosomes homologues, télophase I : deux cellules à n chromosomes), méiose II (division
     équationnelle : prophase II, métaphase II, anaphase II : séparation des chromatides, télophase II), puis tétrades de 4 microspores.
   Constantes (sources) :
     • Lilium (lis, L. longiflorum, L. candidum) : 2n = 24, n = 12 (Stewart 1947, Am. J. Bot. 34 ; caryotype classique du lis).
     • Cellules mères du pollen de lis ≈ 50–60 µm, grain de pollen mûr ≈ 90–100 µm de long (Erickson 1948, Am. J. Bot. 35).
     • Méiose dans les anthères des boutons d'environ 1 à 2 cm (protocoles de TP, valeur indicative variable selon la variété) ;
       plus petits : cellules mères en interphase / début de prophase I ; boutons âgés (≥ 2,5 cm) : microspores et grains de pollen.
     • Carmin acétique (carmin 1 % dans l'acide acétique à 45 %) : coloration nette après ≈ 5 min à froid (modèle : k = 1 − e^(−t/1,7 min)).
   Microscope : objectifs ×4, ×10, ×40 (parfocaux), oculaires ×10 (indice de champ 18 mm) et ×15 (12 mm) : G de ×40 à ×600 ;
     profondeur de champ ≈ 60 µm (×4), 15 µm (×10), 3 µm (×40) ; distance de travail du ×40 ≈ 0,4 mm. */
const MIC = [0.24, 0, -0.17]; // microscope (axe optique au-dessus de la platine)
const MAX_Z = 14500, ZF = { 4: 12000, 10: 12012, 40: 12005 }, DOF = { 4: 60, 10: 15, 40: 3 }, OBJS = [4, 10, 40];
const STAGE_Y0 = 0.1363; // dessus de la platine à z = 0 (repère du microscope) ; z en µm
const SL0 = [0.04, 0, 0.175]; // lame porte-objet
const PD = [-0.42, 0, 0.03]; // boîte de Petri des boutons floraux
const N2 = 24, N1 = 12; // lis : 2n = 24 ; n = 12
const STAIN_TAU = 1.7, STAIN_OK = 0.75, STAIN_MIN = 5; // carmin acétique : constante de temps, seuil de lecture, durée conseillée (min)
const PH = { int: "interphase", P1: "prophase I", M1: "métaphase I", A1: "anaphase I", T1: "télophase I", P2: "prophase II", M2: "métaphase II", A2: "anaphase II", T2: "télophase II", TET: "tétrade (4 microspores)", POL: "grain de pollen" };
const PH_ROWS = ["P1", "M1", "A1", "T1", "P2", "M2", "A2", "T2", "TET"];
const PH_REQ = ["P1", "M1", "A1", "T1", "M2", "A2", "TET"];
const PH_N = { P1: 24, M1: 24, A1: 12, T1: 12, P2: 12, M2: 12, A2: 12, T2: 12, TET: 12 }; // chromosomes par cellule (par pôle en anaphase)
const PH_G = { P1: 0, M1: 0, A1: 1, T1: 1, P2: 1, M2: 1, A2: 1, T2: 1, TET: 1 }; // 0 : 2n · 1 : n
const GARN = ["2n (diploïde)", "n (haploïde)"];
const clk = (min) => { const s = Math.max(0, Math.round(min * 60)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
const LIQS = [];
const tiltOff = (p, th) => [p[0] * Math.cos(th) - p[1] * Math.sin(th), p[0] * Math.sin(th) + p[1] * Math.cos(th)];
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 1000003) / 1000003; }; }
const BUD_Z = [-0.024, 0, 0.024]; // places des trois boutons dans la boîte

/* ------------------------------------------------------------ matériel */
function buildBench(g) {
  Object.assign(M.glass, { opacity: 0.17, roughness: 0.02, color: new THREE.Color(0xe6f4ff), envMapIntensity: 1.4, clearcoat: 1, clearcoatRoughness: 0.02 });
  M.rubber = std(0x15171a, 0.9); M.keyGrey = std(0x4b525b, 0.5);
  M.lcdBezel = std(0x111317, 0.35); M.pp = new THREE.MeshPhysicalMaterial({ color: 0x8e98a3, roughness: 0.55, clearcoat: 0.2 });
  M.enamel = new THREE.MeshPhysicalMaterial({ color: 0xf1efe8, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.18 }); M.mDark = std(0x2b2f35, 0.42, 0.35); M.knurl = std(0x1d2024, 0.7);
  M.slide = new THREE.MeshPhysicalMaterial({ color: 0xd8f0ea, roughness: 0.04, transparent: true, opacity: 0.38, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false, side: THREE.DoubleSide });
  M.amber = new THREE.MeshPhysicalMaterial({ color: 0x8a4a12, roughness: 0.08, transparent: true, opacity: 0.55, clearcoat: 1, clearcoatRoughness: 0.05, depthWrite: false });
  const noShadow = (m, ro) => { m.castShadow = false; if (ro) m.renderOrder = ro; return m; };
  const liq = (hex, op) => { const m = new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.6, reflectivity: 0.05, envMapIntensity: 0.15, transparent: true, opacity: op, clearcoat: 0, depthWrite: false }); LIQS.push(m); return m; };
  X.noShadow = noShadow; X.liq = liq;

  // --- planche, boîte de Petri (papier filtre humide) avec trois boutons floraux de lis, cartons 1-2-3, règle
  const bd = new THREE.Group(); bd.position.set(PD[0], 0, PD[2]); g.add(bd); X.board = bd;
  rbox(0.2, 0.012, 0.19, 0.004, std(0xf3f1ea, 0.55), bd, 0, 0.006, 0);
  const pd = new THREE.Group(); pd.position.set(-0.01, 0.012, -0.01); bd.add(pd); X.petri = pd;
  noShadow(lathe([[0, 0], [0.046, 0], [0.0465, 0.0012], [0.0468, 0.012], [0.0452, 0.012], [0.045, 0.0016], [0, 0.0016]], M.glass, pd, 0, 0, 0, 56), 3);
  noShadow(cyl(0.0445, 0.0445, 0.0006, std(0xf4f2ec, 0.9), pd, 0, 0.0019, 0, 48)); // papier filtre humide
  X.buds = []; X.budMat = [std(0x6f9a3a, 0.55), std(0x86a948, 0.5), std(0xb4c27a, 0.5)]; X.budMat.forEach((m) => { m.color.convertSRGBToLinear(); m.userData.lin = true; }); // couleurs converties ici : ces matériaux ne sont posés sur un maillage qu'après linColors
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Group(); b.position.set(0, 0.0022, BUD_Z[i]); pd.add(b); X.buds.push(b);
    const inner = new THREE.Group(); inner.rotation.z = -Math.PI / 2; b.add(inner); b.userData.inner = inner; // bouton couché : l'axe du bouton suit +x
    b.userData.cut = noShadow(box(1, 0.00035, 0.0006, std(0x3c2a16, 0.8), inner, 0, 0, 0)); b.userData.cut.visible = false;
    tool("bouton" + (i + 1), b, [0, 0.02, 0]); const z = box(0.04, 0.012, 0.018, new THREE.MeshBasicMaterial({ visible: false }), b, 0, 0.004, 0); z.userData.tool = "bouton" + (i + 1);
  }
  for (let i = 0; i < 3; i++) { const c = print(0.016, 0.014, bd, 0.06, 0.0125, -0.01 + BUD_Z[i], [{ t: String(i + 1), b: true, s: 0.8, c: "#1b2430" }], "#fffdf6", "#1b2430"); c.rotation.x = -Math.PI / 2; }
  const ru = rbox(0.12, 0.0018, 0.022, 0.0008, std(0xf5f5f2, 0.4), bd, -0.01, 0.0129, 0.065);
  const ruT = print(0.118, 0.02, bd, -0.01, 0.0140, 0.065, [], "#f7f7f3", "#111"); ruT.rotation.x = -Math.PI / 2;
  { const c = ruT.material.map.image, x = c.getContext("2d"), w = c.width, h = c.height; x.fillStyle = "#f7f7f3"; x.fillRect(0, 0, w, h); x.strokeStyle = "#111"; x.fillStyle = "#111"; x.font = `700 ${Math.round(h * 0.26)}px Arial`; x.textAlign = "center"; for (let mm = 0; mm <= 110; mm++) { const px = 8 + (mm / 110) * (w - 16), L = mm % 10 === 0 ? 0.42 : mm % 5 === 0 ? 0.3 : 0.18; x.lineWidth = mm % 10 === 0 ? 2 : 1; x.beginPath(); x.moveTo(px, 0); x.lineTo(px, h * L); x.stroke(); if (mm % 10 === 0 && mm < 110) x.fillText(String(mm / 10), px, h * 0.72); } x.font = `700 ${Math.round(h * 0.2)}px Arial`; x.fillText("cm", w - 30, h * 0.9); ruT.material.map.needsUpdate = true; }
  X.ruler = ru;
  tool("boite", pd, [0, 0.035, 0]);

  // --- scalpel, pince fine, aiguille lancéolée
  const sc = new THREE.Group(); sc.position.set(-0.27, 0.0025, 0.16); g.add(sc); X.scalpel = sc;
  rbox(0.085, 0.004, 0.009, 0.0015, M.steel, sc, -0.0, 0, 0);
  const bsh = new THREE.Shape(); bsh.moveTo(0.04, -0.004); bsh.lineTo(0.067, -0.0005); bsh.lineTo(0.062, 0.0035); bsh.lineTo(0.04, 0.0035); const bl = mesh(new THREE.ShapeGeometry(bsh), std(0xe9edf1, 0.15, 1, { side: THREE.DoubleSide }), sc, 0, 0, 0); bl.rotation.x = -Math.PI / 2;
  tool("scalpel", sc, [0, 0.03, 0]); const scz = box(0.12, 0.02, 0.03, new THREE.MeshBasicMaterial({ visible: false }), sc, 0.01, 0, 0); scz.userData.tool = "scalpel";
  const pi = new THREE.Group(); pi.position.set(-0.26, 0.003, 0.205); g.add(pi); X.pince = pi;
  for (const s of [-1, 1]) { const arm = rbox(0.11, 0.0022, 0.0045, 0.001, M.steel, pi, 0, 0, s * 0.0034); arm.rotation.y = s * 0.045; }
  rbox(0.012, 0.004, 0.012, 0.002, M.steel, pi, -0.054, 0, 0);
  tool("pince", pi, [0, 0.03, 0]); const piz = box(0.12, 0.02, 0.03, new THREE.MeshBasicMaterial({ visible: false }), pi, 0, 0, 0); piz.userData.tool = "pince";
  const ai = new THREE.Group(); ai.position.set(-0.13, 0.0045, 0.235); g.add(ai); X.aiguille = ai; // manche en bois, tige inox, pointe aplatie en fer de lance
  const han = cyl(0.0042, 0.0038, 0.075, std(0xb07a44, 0.6), ai, -0.03, 0, 0, 20); han.rotation.z = Math.PI / 2;
  const nd = cyl(0.0007, 0.0007, 0.035, M.steel, ai, 0.024, 0, 0, 10); nd.rotation.z = Math.PI / 2;
  const sp = new THREE.Shape(); sp.moveTo(0, -0.0016); sp.lineTo(0.008, 0); sp.lineTo(0, 0.0016); sp.lineTo(-0.002, 0); sp.closePath(); const spm = mesh(new THREE.ShapeGeometry(sp), std(0xdfe4e8, 0.18, 1, { side: THREE.DoubleSide }), ai, 0.041, 0, 0); spm.rotation.x = -Math.PI / 2;
  tool("aiguille", ai, [0, 0.03, 0]); const aiz = box(0.12, 0.02, 0.03, new THREE.MeshBasicMaterial({ visible: false }), ai, 0, 0, 0); aiz.userData.tool = "aiguille";

  // --- flacon compte-gouttes de carmin acétique (verre ambré, pipette compte-gouttes : bouchon strié + tétine + tige)
  const fl = new THREE.Group(); fl.position.set(-0.11, 0, -0.07); g.add(fl); X.carmin = fl;
  noShadow(lathe([[0, 0], [0.019, 0], [0.021, 0.003], [0.021, 0.058], [0.017, 0.066], [0.0085, 0.072], [0.0085, 0.08], [0, 0.08]], M.amber, fl, 0, 0, 0, 40), 3);
  const lqm = liq(0x8a0f2a, 0.85); fl.userData.liq = noShadow(cyl(0.0185, 0.0185, 0.045, lqm, fl, 0, 0.0255, 0, 28), 3.5);
  noShadow(mesh(new THREE.CylinderGeometry(0.0213, 0.0213, 0.04, 40, 1, true, -1.25, 2.5), std(0xffffff, 0.6, 0, { map: labelTex("Carmin acétique", ["carmin 1 % · acide acétique 45 %", "colore les chromosomes"], "#9c1a2a", 768, 384, true) }), fl, 0, 0.03, 0));
  const dp = new THREE.Group(); dp.position.set(0, 0.08, 0); fl.add(dp); X.dropper = dp;
  knurlCap(dp, 0.0105, 0.012, std(0x1b1d20, 0.6), 0, 0.006, 0, 18);
  const teat = lathe([[0, 0], [0.0065, 0], [0.0072, 0.006], [0.0068, 0.016], [0.004, 0.022], [0, 0.023]], std(0x111214, 0.7), dp, 0, 0.012, 0, 24); dp.userData.teat = teat;
  noShadow(cyl(0.0022, 0.0012, 0.06, M.glass, dp, 0, -0.03, 0, 12), 3);
  const dl = noShadow(cyl(0.0009, 0.0006, 0.03, liq(0x8a0f2a, 0.9), dp, 0, -0.045, 0, 10), 3.5); dp.userData.liq = dl;
  tool("carmin", fl, [0, 0.13, 0]);
  X.drop = noShadow(sph(0.0016, liq(0x8a0f2a, 0.9), g, 0, 0, 0), 3.5); X.drop.visible = false;

  // --- lame porte-objet (bord dépoli) et boîte de lamelles
  { const s = new THREE.Group(); s.position.set(SL0[0], 0.00055, SL0[2]); g.add(s); X.lame = s;
    noShadow(rbox(0.076, 0.0011, 0.026, 0.0004, M.slide, s, 0, 0, 0), 3);
    const fr = print(0.019, 0.024, s, 0.027, 0.0006, 0, [{ t: "lis", b: true, s: 0.42, c: "#33404d" }], "#eef0ee", "#222"); fr.rotation.x = -Math.PI / 2;
    const dr = noShadow(sph(1, liq(0x8a0f2a, 0.5), s, -0.004, 0.0006, 0), 3.5); dr.scale.set(0.0001, 0.0001, 0.0001); dr.visible = false; s.userData.drop = dr;
    const an = new THREE.Group(); an.position.set(-0.004, 0.0011, 0); s.add(an); an.visible = false; s.userData.anth = an; // anthère entière
    X.anthM = std(0xe8c23a, 0.55); X.anthE = sph(1, X.anthM, an, 0, 0, 0); X.anthE.scale.set(0.0022, 0.0007, 0.0009); X.anthE.castShadow = false;
    const deb = new THREE.Group(); deb.position.set(-0.004, 0.0009, 0); s.add(deb); deb.visible = false; s.userData.deb = deb; X.debM = std(0xe8c23a, 0.6); // anthère écrasée : débris et cellules libérées
    const R = rng(77); for (let i = 0; i < 18; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 0.0042, d = noShadow(cyl(0.0003 + R() * 0.0007, 0.0003 + R() * 0.0007, 0.00016, X.debM, deb, Math.cos(a) * r, 0, Math.sin(a) * r * 0.8, 10)); d.renderOrder = 4; }
    const lp = new THREE.Group(); lp.position.set(-0.004 - 0.011, 0.0008, 0); s.add(lp); lp.visible = false; s.userData.lamP = lp; // charnière de la lamelle (côté gauche)
    noShadow(box(0.022, 0.00022, 0.022, M.slide, lp, 0.011, 0, 0), 4);
    tool("lame", s, [0, 0.02, 0]); const z = box(0.08, 0.012, 0.03, new THREE.MeshBasicMaterial({ visible: false }), s, 0, 0.004, 0); z.userData.tool = "lame"; }
  const lb = new THREE.Group(); lb.position.set(0.15, 0, 0.2); g.add(lb);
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
  const rv = new THREE.Group(); rv.position.set(0, 0.214, 0.003); mc.add(rv); X.rev = rv;
  cyl(0.03, 0.026, 0.012, M.chrome, rv, 0, 0, 0, 40); cyl(0.024, 0.03, 0.006, M.mDark, rv, 0, 0.008, 0, 40);
  const objCol = { 4: 0xd0302a, 10: 0xe4c022, 40: 0x2b7fd6 }, objLen = { 4: 0.03, 10: 0.036, 40: 0.044 };
  X.objs = {}; OBJS.forEach((o, i) => { const a = (i * 2 * Math.PI) / 3, og = new THREE.Group(); og.position.set(Math.sin(a) * 0.022, -0.006, Math.cos(a) * 0.022); rv.add(og); X.objs[o] = og; og.userData.a = a;
    const Lh = objLen[o]; cyl(0.0085, 0.0095, Lh * 0.7, M.chrome, og, 0, -Lh * 0.35, 0, 24); cyl(0.0096, 0.0096, 0.0035, std(objCol[o], 0.35), og, 0, -Lh * 0.25, 0, 24); cyl(o === 40 ? 0.0045 : 0.0065, 0.0075, Lh * 0.3, M.chrome, og, 0, -Lh * 0.85, 0, 24); cyl(0.0022, 0.0022, 0.0006, std(0x223344, 0.05, 0.5), og, 0, -Lh - 0.0003, 0, 16);
    const lb2 = print(0.012, 0.0045, og, 0, -Lh * 0.48, 0.0089, [{ t: o + "×", b: true, s: 0.9, c: "#222222" }]); lb2.userData.o = o; });
  const stg = new THREE.Group(); stg.position.set(0, STAGE_Y0 - 0.0045, 0.025); mc.add(stg); X.stage = stg;
  rbox(0.12, 0.009, 0.11, 0.004, M.mDark, stg, 0, 0, -0.005); cyl(0.009, 0.009, 0.0092, M.black, stg, 0, 0, 0, 24);
  rbox(0.03, 0.03, 0.03, 0.005, M.mDark, stg, 0, -0.016, -0.075);
  X.clips = []; for (const s of [-1, 1]) { const c = new THREE.Group(); c.position.set(s * 0.03, 0.0052, -0.03); stg.add(c); cyl(0.003, 0.003, 0.004, M.chrome, c, 0, 0.001, 0, 12); const rd = rod([0, 0.0025, 0], [0, 0.0016, 0.034], 0.0011, M.chrome, c); rd.castShadow = false; X.clips.push(c); }
  cyl(0.016, 0.014, 0.022, M.mDark, mc, 0, 0.11, 0.025, 28); cyl(0.012, 0.012, 0.002, std(0xcfe2f2, 0.05, 0.3), mc, 0, 0.1215, 0.025, 24); X.diaphLever = rod([0.016, 0.104, 0.025], [0.03, 0.104, 0.04], 0.0012, M.chrome, mc);
  X.knobM_macro = std(0x1d2024, 0.7, 0, { emissive: 0x000000 }); X.knobM_micro = std(0x2a2e33, 0.6, 0, { emissive: 0x000000 }); X.knobs = []; for (const s of [-1, 1]) { const k1 = cyl(0.019, 0.019, 0.012, X.knobM_macro, mc, s * 0.028, 0.105, -0.075, 36); k1.rotation.z = Math.PI / 2; const k2 = cyl(0.011, 0.011, 0.012, X.knobM_micro, mc, s * 0.04, 0.105, -0.075, 30); k2.rotation.z = Math.PI / 2; X.knobs.push(k1, k2); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; box(0.012, 0.0016, 0.0016, M.rubber, k1, 0, Math.cos(a) * 0.019, Math.sin(a) * 0.019).rotation.x = a; } }
  rbox(0.004, 0.012, 0.02, 0.0015, M.mDark, mc, 0.0755, 0.017, 0.05); X.dimmer = cyl(0.008, 0.008, 0.006, M.knurl, mc, 0.077, 0.017, 0.02, 24); X.dimmer.rotation.z = Math.PI / 2;
  tool("micro", mc, [0, 0.34, 0.03]);

  // --- minuteur (durée de la coloration au carmin acétique)
  const tm = new THREE.Group(); tm.position.set(0.36, 0, 0.17); tm.rotation.y = -0.25; g.add(tm); X.timer = tm;
  rbox(0.07, 0.045, 0.024, 0.006, std(0xf2f2ee, 0.4), tm, 0, 0.0225, 0); rbox(0.06, 0.03, 0.002, 0.002, M.lcdBezel, tm, 0, 0.026, 0.012);
  X.lcdA = lcd(0.052, 0.012, tm, 0, 0.033, 0.0132, "#ffc9c0", "#140a0a"); X.lcdB = lcd(0.052, 0.012, tm, 0, 0.019, 0.0132, "#bfe8ff", "#0a1420"); X.lcdA.set("COL --:--"); X.lcdB.set("conseil 05:00");
  print(0.06, 0.006, tm, 0, 0.0055, 0.0122, [{ t: "MINUTEUR · coloration au carmin", b: true, s: 0.75, c: "#33404d" }]);
  tool("minuteur", tm, [0, 0.06, 0]);

  // --- bac à déchets et fiche du TP
  const bin = new THREE.Group(); bin.position.set(-0.62, 0, -0.36); g.add(bin);
  noShadow(lathe([[0, 0], [0.04, 0], [0.042, 0.003], [0.046, 0.088], [0.049, 0.09], [0.049, 0.094], [0.044, 0.094], [0.044, 0.09], [0.04, 0.004], [0, 0.004]], M.pp, bin, 0, 0, 0, 40));
  noShadow(mesh(new THREE.CylinderGeometry(0.0465, 0.044, 0.03, 40, 1, true, -1.2, 2.4), std(0xffffff, 0.6, 0, { map: canvasTex(512, 160, (x, w, h) => { x.fillStyle = "#f2b728"; x.fillRect(0, 0, w, h); x.fillStyle = "#111"; x.font = "bold 44px Arial"; x.textAlign = "center"; x.fillText("DÉCHETS", w / 2, 62); x.font = "bold 30px Arial"; x.fillText("verre, végétaux", w / 2, 108); x.fillRect(0, 140, w, 8); }) }), bin, 0, 0.06, 0));
  tool("bin", bin, [0, 0.105, 0]);
  const cah = rbox(0.17, 0.008, 0.23, 0.002, std(0x2b4f7a, 0.6), g, 0.6, 0.004, 0.1); cah.rotation.y = -0.1;
  print(0.155, 0.215, cah, 0, 0.0045, 0, [{ t: "TP · La méiose", b: true, s: 0.05, y: 0.08 }, { t: "anthère de jeune bouton de lis", s: 0.036, y: 0.16 }, { t: "1) anthère sur la lame", s: 0.036, y: 0.25 }, { t: "2) carmin acétique, écraser", s: 0.036, y: 0.31 }, { t: "3) colorer ≈ 5 min, lamelle", s: 0.036, y: 0.37 }, { t: "4) ×4 → ×10 → ×40", s: 0.036, y: 0.46 }, { t: "méiose I : réductionnelle", s: 0.036, y: 0.55 }, { t: "méiose II : équationnelle", s: 0.036, y: 0.61 }, { t: "2n = 24 → n = 12", b: true, s: 0.04, y: 0.71 }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  glassEdges(g);
}
/* forme d'un bouton (couché, l'axe suit +x après rotation) selon sa longueur en mm */
function budGeo(len) {
  const L = len / 1000, Rm = L * (len > 25 ? 0.2 : 0.24), P = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16, r = Rm * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.8) * (t < 0.1 ? 0.6 + 4 * t : 1); P.push(new THREE.Vector2(Math.max(r, i === 0 || i === 16 ? 0 : 0.0003), t * L - L / 2)); }
  return { g: new THREE.LatheGeometry(P, 24), L, Rm };
}
function buds3d() {
  ST.buds.forEach((b, i) => {
    const grp = X.buds[i], inner = grp.userData.inner; if (inner.userData.m) { inner.remove(inner.userData.m); inner.userData.m.geometry.dispose(); }
    const { g, L, Rm } = budGeo(b.len), m = mesh(g, X.budMat[b.stage === "young" ? 0 : b.stage === "meio" ? 1 : 2], inner, 0, 0, 0); inner.userData.m = m; m.userData.tool = "bouton" + (i + 1);
    const ped = cyl(Rm * 0.25, Rm * 0.3, L * 0.25, X.budMat[0], m, 0, -L / 2 - L * 0.11, 0, 10); ped.userData.tool = m.userData.tool;
    grp.position.y = 0.0022 + Rm; grp.userData.L = L; grp.userData.Rm = Rm;
    const c = grp.userData.cut; c.scale.set(1, 1, 1); c.geometry.dispose(); c.geometry = new THREE.BoxGeometry(0.0006, L * 0.7, 0.0004); c.position.set(-Rm * 0.98, 0, 0); c.visible = b.cut > 0;
  });
}

/* ------------------------------------------------------------ état */
const ST = {};
const MV = { open: false, obj: 4, oc: 10, z: 2000, light: 0.75, diaph: 0.7, pan: [0, 0], hold: null, dirty: true, last: 0, drag: null };
function resetState(keepAttempt) { /*fini-reset*/ ST.fini = false;
  if (STEP) { STEP.skip.clear(); STEP.focus = null; }
  const att = keepAttempt ? ST.attempts + 1 : 1;
  // aléa : longueurs des boutons et place de chacun dans la boîte ; avancement de la méiose dans le bon bouton (part de méiose I / méiose II)
  const kinds = [{ stage: "young", len: 6.5 + Math.random() * 2.5 }, { stage: "meio", len: 12.5 + Math.random() * 5.5 }, { stage: "old", len: 27 + Math.random() * 7 }];
  for (let i = 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  Object.assign(ST, {
    q: [], busy: false, guide: ST.guide === undefined ? true : ST.guide, attempts: att, ev: keepAttempt ? ST.ev : [], flags: {}, simT: 0, acc: ST.acc || 10,
    seed: 1 + Math.floor(Math.random() * 9e5), buds: kinds.map((k) => ({ len: Math.round(k.len * 2) / 2, stage: k.stage, bias: Math.random(), cut: 0 })),
    sl: { anth: null, carm: 0, stainT: 0, lam: 0, on: false, bubbles: [], broken: false, wet: false, dz: (Math.random() - 0.5) * 60, seen: {}, cracks: null, field: null },
    lamp: false, fall: null, found: {}, ans: {}, miss: 0, tblShown: false, cur: null, used: [], picks: 0,
  });
  Object.assign(MV, { open: false, obj: 4, oc: 10, z: 2000, light: 0.75, diaph: 0.7, pan: [0, 0], hold: null, dirty: true });
  for (const k in TOOLS) { const t = TOOLS[k]; if (!t || !t.home) continue; if (k === "lame" && t.obj.parent !== L.g) L.g.attach(t.obj); if (/^bouton/.test(k)) continue; t.obj.position.copy(t.home); t.obj.rotation.copy(t.homeRot); t.obj.scale.set(1, 1, 1); }
  { const u = X.dropper.userData; if (X.dropper.parent !== X.carmin) X.carmin.add(X.dropper); X.dropper.position.set(0, 0.08, 0); X.dropper.rotation.set(0, 0, 0); u.teat.scale.set(1, 1, 1); }
  if (X.pinceAnth && X.pinceAnth.parent) X.pinceAnth.parent.remove(X.pinceAnth);
  const s = X.lame.userData; s.drop.userData.tgt = null; s.drop.userData.lamK = null; (s.bub || []).forEach((b) => (b.visible = false)); s.anth.scale.setScalar(1); s.deb.scale.set(1, 1, 1); s.drop.visible = false; s.lamP.visible = false; s.lamP.rotation.set(0, 0, 0); s.anth.visible = false; s.deb.visible = false;
  X.drop.visible = false; X.anthM.color.set(0xe8c23a).convertSRGBToLinear(); X.debM.color.set(0xe8c23a).convertSRGBToLinear();
  buds3d();
  X.lampM.emissiveIntensity = 0.02; X.lcdA.set("COL --:--"); setObj3d(4); stage3d(); ocular3d(); clips3d(false);
  if (!keepAttempt) $("#events").innerHTML = ""; $("#btnEval").hidden = true; const sp = $("#btnSpeed"); if (sp) sp.textContent = "⏩ ×" + ST.acc;
  closeView(true); if (typeof renderTable === "function") renderTable();
}
const SLD = () => ST.sl;
const budOf = () => (ST.sl.anth ? ST.buds[ST.sl.anth.bud] : null);
/* intensité de la coloration des chromosomes (0 à 1) : carmin présent, anthère écrasée ; écrasée à sec : cellules déformées, mal colorées */
function stainK() { const s = ST.sl; if (!s.carm || !s.anth) return 0; return (1 - Math.exp(-s.stainT / STAIN_TAU)) * (s.anth.dry ? 0.55 : 1); }

const WHY = {
  bouton: `<p>La <b>méiose</b> a lieu dans les <b>anthères</b> des <b>jeunes boutons floraux</b> : les cellules mères des grains de pollen (2n) s'y divisent. Chez le lis, on la trouve dans des boutons d'environ <b>1 à 2 cm</b> (valeur indicative). On ouvre le bouton au scalpel et on prélève une anthère à la pince fine.</p>`,
  old: `<p>Bouton <b>trop âgé</b> : la méiose est terminée depuis longtemps, les anthères ne contiennent plus que des <b>grains de pollen</b>. Aucune cellule en division : il faut prélever une anthère d'un bouton plus jeune.</p>`,
  young: `<p>Bouton <b>trop jeune</b> : les cellules mères des grains de pollen sont encore en <b>interphase</b> ou au tout début de la <b>prophase I</b>. Les autres phases de la méiose n'ont pas encore commencé.</p>`,
  carmin: `<p>Le <b>carmin acétique</b> fixe les cellules (acide acétique) et colore les <b>chromosomes</b> en rouge. On en dépose deux gouttes sur l'anthère. Produit acide : gants et lunettes.</p>`,
  ecraser: `<p>On <b>écrase</b> l'anthère dans le carmin avec l'aiguille lancéolée : sa paroi s'ouvre et les <b>cellules mères des grains de pollen</b> sont libérées et s'étalent dans la goutte. On écarte les débris de la paroi.</p>`,
  noCrush: `<p>Anthère <b>non écrasée</b> : les cellules restent enfermées dans l'anthère, une masse épaisse et opaque. Au microscope on ne voit qu'une tache sombre, presque aucune cellule n'est lisible.</p>`,
  dry: `<p>Anthère écrasée <b>à sec</b>, avant le carmin : les cellules se dessèchent et se déforment ; le carmin ajouté ensuite les colore mal.</p>`,
  stain: `<p>Le carmin met quelques minutes à colorer les chromosomes : on attend <b>≈ 5 min</b> (temps accéléré ici, ⏩ en haut). Le minuteur compte la durée de la coloration.</p>`,
  pale: `<p>Coloration <b>trop courte</b> : les chromosomes sont encore pâles, presque invisibles. On ne peut pas reconnaître les phases ; il faut laisser le carmin agir plus longtemps.</p>`,
  noStain: `<p>Sans carmin acétique, les chromosomes sont incolores : on voit le contour des cellules mais pas les chromosomes.</p>`,
  lamelle: `<p>On pose la <b>lamelle</b> inclinée à 45° : un bord touche la goutte, puis on la laisse descendre doucement. Le liquide chasse l'air : <b>pas de bulles</b>. La lamelle étale les cellules et protège l'objectif.</p>`,
  lamFlat: `<p>Lamelle lâchée à plat : de l'air reste piégé, des <b>bulles d'air</b> (cercles à bord noir épais) cachent une partie des cellules.</p>`,
  stage: `<p>La lame se place sur la <b>platine</b>, la préparation au-dessus du trou, tenue par les <b>valets</b>.</p>`,
  lamp: `<p>La lampe éclaire la préparation par-dessous ; le <b>diaphragme</b> règle le contraste.</p>`,
  low: `<p>On commence toujours par le <b>plus faible grossissement</b> (objectif ×4) : le champ est large, on trouve la préparation et on fait la mise au point avec la <b>vis macrométrique</b>. Observer directement au ×40 fait perdre la préparation et risque d'écraser la lamelle.</p>`,
  micro: `<p>Aux grossissements plus forts, on règle la netteté avec la <b>vis micrométrique</b> seulement. Les objectifs sont <b>parfocaux</b> : en passant de ×10 à ×40, l'image reste presque nette.</p>`,
  crash: `<p>Avec l'objectif ×40, la distance entre l'objectif et la lamelle n'est que de 0,4 mm : la <b>vis macrométrique</b> fait monter la platine trop vite et l'objectif <b>écrase la lamelle</b>. Avec le ×40, on ne touche qu'à la vis micrométrique.</p>`,
  wet: `<p>Sans lamelle, l'objectif ×40 plonge dans la goutte de carmin : la lentille est souillée, l'image devient laiteuse.</p>`,
  phases: `<p>Pour reconnaître une phase, on regarde : les chromosomes sont-ils <b>appariés</b> (bivalents) ou isolés ? Sont-ils sur l'<b>équateur</b> ou en route vers les <b>pôles</b> ? La cellule est-elle seule, en <b>dyade</b> (2 cellules) ou en <b>tétrade</b> (4 cellules) ?</p>`,
  meioI: `<p><b>Méiose I (division réductionnelle)</b> : prophase I, les chromosomes homologues s'apparient (bivalents, chiasmas) ; métaphase I, les <b>bivalents</b> se placent sur la plaque équatoriale ; anaphase I, les <b>chromosomes homologues</b> se séparent (chacun garde ses 2 chromatides) ; télophase I, deux cellules à <b>n</b> chromosomes.</p><p class="eq">2n = 24 → 2 cellules à n = 12</p>`,
  meioII: `<p><b>Méiose II (division équationnelle)</b> : dans chacune des deux cellules, les 12 chromosomes à 2 chromatides se placent sur l'équateur (métaphase II), puis les <b>chromatides</b> se séparent (anaphase II) : on obtient une <b>tétrade</b> de 4 cellules à n = 12 chromosomes, les microspores, qui donnent les grains de pollen.</p>`,
  confM: `<p><b>Métaphase I ou métaphase II ?</b> En métaphase I, une seule cellule, les chromosomes sont <b>appariés en bivalents</b> : une plaque équatoriale <b>double</b> et épaisse (24 chromosomes). En métaphase II, deux cellules côte à côte (dyade), chacune avec une plaque <b>simple</b> de 12 chromosomes.</p>`,
  confA: `<p><b>Anaphase I ou anaphase II ?</b> En anaphase I, une seule cellule : deux lots de 12 chromosomes <b>à deux chromatides</b> (en V épais) migrent vers les pôles. En anaphase II, deux cellules : quatre lots de 12 chromatides fines.</p>`,
  mitose: `<p><b>Méiose et mitose</b> : la mitose garde le nombre de chromosomes (2n → 2n) et ne forme jamais de bivalents. La méiose comporte deux divisions successives, l'appariement des homologues en prophase I et une <b>réduction chromatique</b> (2n → n) à l'anaphase I.</p>`,
  count: `<p><b>Réduction chromatique</b> : jusqu'à la métaphase I, la cellule a <b>2n = 24</b> chromosomes (12 bivalents). L'anaphase I sépare les chromosomes homologues : chaque cellule n'a plus que <b>n = 12</b> chromosomes.</p>`,
  brassage: `<p><b>Brassage intrachromosomique</b> : en prophase I, les chromatides des homologues appariés échangent des segments (crossing-over, chiasmas). <b>Brassage interchromosomique</b> : en anaphase I, chaque paire d'homologues se sépare au hasard, indépendamment des autres paires. Les cellules formées sont génétiquement différentes.</p>`,
  caryo: `<p>La méiose divise par deux le nombre de chromosomes (gamètes à <b>n</b>), la fécondation réunit deux gamètes : <b>n + n = 2n</b>. Ainsi le <b>caryotype</b> de l'espèce reste constant de génération en génération. La séparation au hasard des homologues à l'anaphase I réalise le <b>brassage interchromosomique</b> ; les crossing-over de la prophase I, le brassage intrachromosomique.</p>`,
  qs: `<p>Réponds d'après ce que tu as vraiment observé au microscope.</p>`,
  bilan: `<p>Le bilan compare ce que tu as fait au protocole et ce que montre ta préparation.</p>`,
};
const TOOL_HELP = [
  ["Boutons floraux de lis", "Trois boutons de tailles différentes (règle à côté). Clique pour prélever une anthère : le scalpel ouvre le bouton, la pince fine pose l'anthère sur la lame."],
  ["Carmin acétique", "Flacon compte-gouttes : deux gouttes sur l'anthère. Colore les chromosomes en rouge en ≈ 5 min."],
  ["Aiguille lancéolée", "Écrase l'anthère dans le carmin pour libérer les cellules mères des grains de pollen."],
  ["Scalpel et pince fine", "Ouvrent le bouton et prélèvent une anthère."],
  ["Lame et lamelles", "Anthère, carmin, écrasement, coloration, puis lamelle posée inclinée à 45° pour chasser l'air."],
  ["Microscope", "Lame sur la platine, lampe, objectif ×4 et vis macrométrique ; puis ×10 et ×40 avec la vis micrométrique. Dans l'oculaire, clique sur une cellule pour nommer sa phase."],
  ["Minuteur", "Affiche la durée de la coloration au carmin acétique (≈ 5 min conseillées)."],
  ["Bac à déchets", "Tout vider pour recommencer un essai (nouveaux boutons)."],
];
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${clk(ST.simT)}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3200); }

const CAMS = {
  wide: { p: [0.0, 0.66, 0.92], t: [-0.02, 0.1, -0.04] }, boutons: { p: [-0.39, 0.17, 0.2], t: [-0.43, 0.012, 0.02] },
  flac: { p: [-0.06, 0.26, 0.36], t: [-0.06, 0.03, 0.06] }, outils: { p: [-0.18, 0.25, 0.42], t: [-0.2, 0.0, 0.18] },
  lame: { p: [0.04, 0.1, 0.27], t: [0.04, 0.0, 0.175] }, crush: { p: [0.03, 0.06, 0.235], t: [0.036, 0.0, 0.175] }, // crush : plus près, pour voir l'anthère s'ouvrir sous l'aiguille
  micro: { p: [0.5, 0.45, 0.32], t: [0.22, 0.17, -0.15] }, mview: { p: [0.5, 0.38, 0.38], t: [0.235, 0.165, -0.17] }, stage: { p: [0.33, 0.25, 0.04], t: [0.24, 0.14, -0.145] },
  timer: { p: [0.38, 0.19, 0.38], t: [0.35, 0.03, 0.17] }, bin: { p: [-0.42, 0.4, 0.2], t: [-0.6, 0.06, -0.34] },
};
let camFocus = null, camBusy = false;
const look = (k) => { camFocus = k; const c = CAMS[k]; focusCam(typeof c === "function" ? c() : c); };
/*legende*/ /* légende d'une vue d'observation : chaque objet est nommé (étiquette + trait de rappel), sans donner la réponse attendue dans le tableau */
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
  const Wv = MV.open && window.innerWidth >= 760 ? $("#mv").getBoundingClientRect().left : window.innerWidth, X0 = MV.open && window.innerWidth >= 1100 ? 290 : 0;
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
const CAM_FIX = new Set(["@lbl", "@pour", "@obs", "boutons", "lame", "crush"]);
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
  if (/^bouton/.test(name)) { look("boutons"); return; }
  CAMS.__obj = frameOf(TOOLS[name].obj); look("__obj");
}

/* ------------------------------------------------------------ guide : prochaine étape conseillée, calculée depuis l'état */
function suggestAll() {
  const s = ST.sl, k = stainK();
  if (!s.anth) __step({ on: "boite", k: "Bouton floral", t: "Choisis un jeune bouton floral de lis (la méiose se fait dans les anthères des boutons d'environ 1 à 2 cm) et prélèves-en une anthère.", why: "bouton", cam: "boutons" });
  if (s.anth && !s.carm) __step({ on: "carmin", k: "Carmin acétique", t: "Dépose deux gouttes de carmin acétique sur l'anthère.", why: "carmin", cam: "lame" });
  if (s.anth && !s.anth.crushed && !s.lam) __step({ on: "aiguille", k: "Écraser", t: "Écrase l'anthère dans le carmin avec l'aiguille lancéolée pour libérer les cellules.", why: "ecraser", cam: "lame" });
  if (s.anth && s.carm && s.anth.crushed && s.stainT < STAIN_MIN) __step({ on: "minuteur", k: "Coloration", t: "Laisse le carmin colorer les chromosomes ≈ 5 min (temps accéléré, ⏩ en haut).", why: "stain", cam: "timer", v: clk(s.stainT) });
  if ((s.anth || s.carm) && !s.lam) __step({ on: "lame", k: "Lamelle", t: "Pose la lamelle : inclinée à 45°, on la laisse descendre doucement.", why: "lamelle", cam: "lame" });
  if (s.anth && !s.on) __step({ on: "lame", k: "Platine", t: "Place la lame sur la platine du microscope, sous les valets.", why: "stage", cam: "stage" });
  if (s.anth && s.on) {
    if (!ST.lamp) __step({ on: "micro", k: "Lampe", t: "Allume la lampe du microscope.", why: "lamp", cam: "micro" });
    if (!MV.open) __step({ on: "micro", k: "Oculaire", t: "Regarde dans l'oculaire du microscope.", why: "low", cam: "micro" });
    const sharp = focusQ() < 1.6;
    if (!s.seen[4] && !s.seen[10] && !s.seen[40]) __step({ on: "micro", k: "Objectif ×4", t: MV.obj !== 4 ? "Mets l'objectif ×4 (faible grossissement) en tournant le revolver." : "Fais la mise au point avec la vis macrométrique : monte la platine jusqu'à voir les cellules nettes.", why: "low", cam: "micro" });
    else if (!s.seen[40] || MV.obj !== 40 || !sharp) __step({ on: "micro", k: "Objectif ×40", t: MV.obj !== 40 ? "Passe à l'objectif ×40 (fort grossissement) pour reconnaître les phases." : "Avec le ×40, uniquement la vis micrométrique (ou la molette de la souris sur l'image).", why: MV.obj === 40 && !sharp ? "crash" : "micro", cam: "micro" });
    const miss = PH_REQ.filter((p) => ST.found[p] == null), bud = budOf();
    if (miss.length) __step({ on: "micro", k: "Phases", t: (bud && bud.stage !== "meio" && (s.seen[10] || s.seen[40]) ? "Pas de cellules en méiose dans cette anthère ? Le bouton n'est peut-être pas au bon stade : jette la préparation et prélève une anthère d'un autre bouton. " : "") + "Dans l'oculaire, clique sur une cellule et dis en quelle phase elle est. Encore à trouver : " + miss.map((p) => PH[p]).join(", ") + ".", why: "phases", cam: "micro", v: PH_REQ.length - miss.length + " / " + PH_REQ.length });
  }
  const rows = PH_REQ.filter((p) => ST.found[p] != null);
  if (rows.some((p) => ST.ans["g" + p] == null)) __step({ on: "micro", k: "Mesures", t: "Ouvre « Mesures » : pour chaque phase reconnue, choisis 2n ou n.", why: "count", cam: null });
  if (Object.keys(QS).some((q) => ST.ans[q] == null)) __step({ on: "micro", k: "Questions", t: "Dans « Mesures », réponds aux questions sur la réduction chromatique, les brassages et le caryotype.", why: "caryo", cam: null });
  __step({ on: "micro", k: "Bilan", t: "Clique sur Évaluer pour voir le bilan de ta préparation.", why: "bilan", cam: "wide" });
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !ST.sl.seen[10] && !ST.sl.seen[40];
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
const toolAtR = (T, p, rot) => { const o = new THREE.Vector3(p[0], p[1], 0).applyEuler(new THREE.Euler(rot[0], rot[1], rot[2])); return [T.x - o.x, T.y - o.y, T.z - o.z]; }; // outil tourné : origine pour que son point local p arrive en T

/* ------------------------------------------------------------ actions : prélèvement d'une anthère */
const slideTop = (dy = 0) => gpos(X.lame, [-0.004, 0.0011 + dy, 0]);
function prelever(bi) {
  if (isBusy()) return busyToast(); const s = ST.sl, b = ST.buds[bi];
  if (s.anth) return toast("La lame porte déjà une anthère : jette d'abord la préparation (menu de la lame).");
  if (s.on) return toast("Retire d'abord la lame de la platine.");
  if (b.cut >= 6) return toast("Ce bouton n'a plus d'anthère (6 étamines).");
  const grp = X.buds[bi], Lb = grp.userData.L, Rm = grp.userData.Rm; ST.zoneBud = bi;
  look("boutons");
  // 1) le scalpel fend le bouton sur sa longueur (trait sombre qui s'allonge)
  const sc = X.scalpel, rS = [0, 0.35, -0.9], tipS = [0.066, -0.0005], P = (x) => gpos(grp, [x, Rm * 0.95 + 0.0003, 0]);
  const scAt = (x, up = 0) => { const p = P(x); return toolAtR({ x: p.x, y: p.y + up, z: p.z }, tipS, rS); };
  go(sc, [
    { to: () => scAt(-Lb * 0.35, 0.03), rot: rS, dur: 0.8, up: 0.05 }, { to: () => scAt(-Lb * 0.35), dur: 0.35, up: 0 },
    { to: null, dur: 1.0, up: 0, tick: (kk) => { const p = scAt(lerp(-Lb * 0.35, Lb * 0.35, kk)); sc.position.set(p[0], p[1], p[2]); const c = grp.userData.cut; c.visible = true; c.scale.y = Math.max(0.02, kk); c.position.y = lerp(-Lb * 0.35, 0, kk); },
      at: () => { b.cut++; log("info", "Bouton " + (bi + 1) + " (≈ " + fmt(b.len, 1) + " mm) fendu au scalpel : on voit les étamines et leurs anthères jaunes.", "bouton"); } },
    { to: () => scAt(Lb * 0.35, 0.025), dur: 0.3, up: 0 }, Object.assign(homeOf("scalpel"), { dur: 0.8, up: 0.05 }),
  ]);
  // 2) la pince fine saisit une anthère et la pose au centre de la lame
  const pi = X.pince, thP = -0.6, tipP = [0.055, 0], rP = [0, 0.35, thP], piAt = (T, up = 0) => toolAtR({ x: T.x, y: T.y + up, z: T.z }, tipP, rP);
  const aL = clamp(b.len * 0.3, 2.4, 9) / 1000;
  go(pi, [
    { to: () => piAt(P(0), 0.03), rot: rP, dur: 0.8, up: 0.05 }, { to: () => piAt(P(0), 0.0004), dur: 0.45, up: 0 },
    { to: () => piAt(P(0), 0.012), dur: 0.6, up: 0, pre: () => { const a = new THREE.Group(), am = std(b.stage === "old" ? 0xd9a52a : 0xe8c23a, 0.55); am.color.convertSRGBToLinear(); const e = sph(1, am, a, 0, 0, 0); e.scale.set(aL / 2, aL / 6, aL / 5); e.castShadow = false; pi.add(a); a.position.set(tipP[0], tipP[1] - 0.0008, 0); X.pinceAnth = a; } },
    { to: () => piAt(slideTop(), 0.03), dur: 1.1, up: 0.05, pre: () => look("lame") },
    { to: () => piAt(slideTop(), 0.0012), dur: 0.5, up: 0, at: () => { if (X.pinceAnth) { pi.remove(X.pinceAnth); X.pinceAnth = null; } placeAnth(bi, aL); } },
    Object.assign(homeOf("pince"), { dur: 0.9, up: 0.06 }),
  ]);
}
function placeAnth(bi, aL) {
  const s = ST.sl, b = ST.buds[bi], u = X.lame.userData; s.anth = { bud: bi, crushed: false, dry: false, len: b.len }; s.field = null; ST.used.push(bi);
  u.anth.visible = true; X.anthE.scale.set(aL / 2, aL / 6, aL / 5); X.anthM.color.set(b.stage === "old" ? 0xd9a52a : 0xe8c23a).convertSRGBToLinear(); s.anth.aL = aL; drop3d();
  log("good", "Une anthère du bouton " + (bi + 1) + " est posée au centre de la lame.", "bouton");
  if (b.stage === "old") once("pickOld", "info", "Anthère grande et jaune d'or : le bouton est déjà bien développé.", null);
}

/* ------------------------------------------------------------ actions : carmin acétique (pipette compte-gouttes), écrasement */
function dropCarmin() {
  if (isBusy()) return busyToast(); const s = ST.sl; if (s.lam) return toast("La lamelle est déjà posée."); if (s.on) return toast("Retire d'abord la lame de la platine.");
  if (s.carm >= 4) return toast("Il y a assez de carmin sur la lame.");
  const fl = X.carmin, dp = X.dropper, u = dp.userData;
  showProduct(fl, CAMS.lame, dp, 0, 0.45);
  const above = (dy) => () => { const t = slideTop(); return [t.x, t.y + 0.062 + dy, t.z]; }; // la tige du compte-gouttes descend jusqu'à 2 cm de la lame
  const sq = (n) => ({ to: null, dur: 0.5, up: 0, tick: (kk) => { const v = 1 - 0.32 * Math.sin(Math.PI * kk); u.teat.scale.set(1 + (1 - v) * 0.6, v, 1 + (1 - v) * 0.6); }, at: () => { const a = gpos(dp, [0, -0.06, 0]), b = slideTop(0.0004); ST.fall = { t: 0, a, b, dur: 0.3 }; s.carm++; drop3d(); if (n === 1) { log("good", "Deux gouttes de carmin acétique sur la lame" + (s.anth ? ", sur l'anthère." : " (pas encore d'anthère).") , "carmin"); if (s.anth && s.anth.crushed) once("lateCarm", "info", "Le carmin arrive sur une anthère déjà écrasée à sec.", "dry"); } } });
  go(dp, [
    { pre: () => { L.g.attach(dp); }, to: () => { const p = dp.position; return [p.x, p.y + 0.06, p.z]; }, rot: () => [0, dp.rotation.y - 2 * Math.PI, 0], dur: 0.9, up: 0 }, // dévissé, sort du flacon
    { to: above(0.02), dur: 1.0, up: 0.04 }, { to: above(0), dur: 0.4, up: 0 },
    sq(0), sq(1),
    { to: above(0.03), dur: 0.4, up: 0 },
    { to: () => { const p = gpos(fl, [0, 0.14, 0]); return [p.x, p.y, p.z]; }, rot: [0, 0, 0], dur: 1.0, up: 0.04 },
    { to: () => { const p = gpos(fl, [0, 0.08, 0]); return [p.x, p.y, p.z]; }, rot: [0, 2 * Math.PI, 0], dur: 0.8, up: 0, at: () => { fl.attach(dp); dp.position.set(0, 0.08, 0); dp.rotation.set(0, 0, 0); } }, // revissé
  ]);
}
function drop3d(now) { const s = ST.sl, u = X.lame.userData; if (s.anth) u.anth.position.y = 0.0006 + (s.carm && !s.lam ? 0.0012 : 0.0002) + (s.anth.aL || 0.004) / 7; u.deb.position.y = s.lam ? 0.0007 : s.carm ? 0.0016 : 0.0009; const d = u.drop, r = Math.min(0.0085, 0.0045 * Math.cbrt(Math.max(1, s.carm / 2))); d.visible = s.carm > 0; if (!d.visible) { d.userData.tgt = null; return; } dropTgt(d, s.lam ? [0.0105, 0.0003, 0.0105, 0.00062] : [r, r * 0.3, r, 0.00055], now); }
/* réalisme : la goutte s'étale (≈ 0,4 s) au lieu d'apparaître d'un coup ; sous la lamelle qui descend, le liquide avance et chasse des bulles d'air */
function dropTgt(d, t, now) { d.userData.tgt = t; if (now || d.scale.x < 0.0006) { const k = now ? 1 : 0.35; d.scale.set(t[0] * k, t[1] * k * 1.6, t[2] * k); d.position.y = t[3]; } }
function dropTick(dt) { const d = X.lame.userData.drop, t = d.userData.tgt; if (!d.visible || !t || d.userData.lamK != null) return; const k = 1 - Math.exp(-dt * 9); d.scale.set(lerp(d.scale.x, t[0], k), lerp(d.scale.y, t[1], k), lerp(d.scale.z, t[2], k)); d.position.y = lerp(d.position.y, t[3], k); }
function lamSpread(flat, seed) { const u = X.lame.userData, dr = u.drop, R = rng(seed), bubs = u.bub || (u.bub = Array.from({ length: 5 }, () => { const b = X.noShadow(sph(1, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.55, depthWrite: false }), X.lame, 0, 0.0008, 0), 5); b.visible = false; b.noRay = true; return b; }));
  const a0 = dr.scale.clone(), y0 = dr.position.y, B0 = bubs.map((b, k) => [-0.012 + 0.004 * k + R() * 0.002, (R() - 0.5) * 0.016, 0.0005 + R() * 0.0005]);
  return (kk) => { if (!dr.visible) return; const e = kk * kk * (3 - 2 * kk); dr.userData.lamK = e; dr.scale.set(lerp(a0.x, 0.0105, e), lerp(a0.y, 0.0003, e), lerp(a0.z, 0.0105, e)); dr.position.y = lerp(y0, 0.00062, e);
    const front = -0.015 + 0.022 * e; bubs.forEach((bb, k) => { const p = B0[k], x = Math.max(p[0], front + 0.002 + k * 0.0006); bb.visible = !flat && e > 0.05 && x < 0.0072; bb.position.set(x, 0.00085, p[1]); bb.scale.setScalar(p[2] * (1 - 0.5 * e)); }); }; }
function lamDone() { const u = X.lame.userData; u.drop.userData.lamK = null; (u.bub || []).forEach((b) => (b.visible = false)); }

function crush() {
  if (isBusy()) return busyToast(); const s = ST.sl; if (!s.anth) return toast("Pas d'anthère sur la lame."); if (s.anth.crushed) return toast("L'anthère est déjà écrasée."); if (s.lam) return toast("La lamelle est posée : on écrase l'anthère avant.");
  if (s.on) return toast("Retire d'abord la lame de la platine.");
  const ai = X.aiguille, rA = [0, 0.4, -0.5], tip = [0.048, 0], at = (up) => () => { const t = slideTop(); return toolAtR({ x: t.x, y: t.y + up, z: t.z }, tip, rA); };
  look("crush");
  go(ai, [{ to: at(0.03), rot: rA, dur: 0.9, up: 0.05 }, { to: at(0.002), dur: 0.4, up: 0 },
    { to: null, dur: 1.8, up: 0, tick: (kk) => { const t = slideTop(), d = 0.0025 * Math.abs(Math.sin(kk * Math.PI * 6)), j = 0.0018 * Math.sin(kk * 17); const p = toolAtR({ x: t.x + j, y: t.y + d, z: t.z + j * 0.6 }, tip, rA); ai.position.set(p[0], p[1], p[2]); X.anthE.scale.y = Math.max(0.00012, X.anthE.scale.y * (1 - 0.02)); const u = X.lame.userData, e = clamp((kk - 0.25) / 0.75, 0, 1); if (e > 0) { u.deb.visible = true; const sc = lerp(0.2, 1, e * e * (3 - 2 * e)); u.deb.scale.set(sc, 1, sc); u.anth.scale.setScalar(1 - 0.7 * e); } },
      at: () => { s.anth.crushed = true; s.anth.dry = !s.carm; s.field = null; const u = X.lame.userData; u.anth.visible = false; u.anth.scale.setScalar(1); u.deb.visible = true; u.deb.scale.set(1, 1, 1); MV.dirty = true; drop3d();
        log(s.carm ? "good" : "warn", s.carm ? "Anthère écrasée dans le carmin : sa paroi s'ouvre, les cellules mères des grains de pollen s'étalent dans la goutte." : "Anthère écrasée à sec, sans carmin : les cellules se dessèchent.", s.carm ? "ecraser" : "dry"); if (!s.carm) ST.flags.dry = true; } },
    Object.assign(homeOf("aiguille"), { dur: 0.9, up: 0.05 })]);
}

/* ------------------------------------------------------------ actions : lamelle, platine */
function lamelle(flat) {
  if (isBusy()) return busyToast(); const s = ST.sl; if (s.lam) return toast("La lamelle est déjà posée."); if (s.on) return toast("Retire d'abord la lame de la platine.");
  const lp = X.lame.userData.lamP; look("lame");
  const R = rng(ST.seed + 77 + ST.attempts * 5), bub = (n, r0, r1, spread) => { for (let k = 0; k < n; k++) s.bubbles.push({ x: (R() - 0.5) * spread, y: (R() - 0.5) * spread * 0.7, r: r0 + R() * (r1 - r0) }); };
  lp.visible = true; lp.position.set(-0.015, 0.0008 + 0.04, 0); lp.rotation.set(0, 0, flat ? 0 : 0.8);
  let spread = null; const sp = (kk) => { if (!spread) spread = lamSpread(flat, ST.seed + 91 + ST.attempts); spread(kk); };
  go(lp, [{ to: [-0.015, flat ? 0.012 : 0.0014, 0], rot: [0, 0, flat ? 0 : 0.8], dur: 0.7, up: 0 }, flat ? { to: [-0.015, 0.0009, 0], rot: [0, 0, 0], dur: 0.12, up: 0, tick: sp } : { to: [-0.015, 0.0009, 0], rot: [0, 0, 0], dur: 1.6, up: 0, tick: sp }]);
  ST.q.push({ obj: new THREE.Object3D(), to: [0, 0, 0], dur: 0.05, up: 0, at: () => {
    s.lam = flat ? 2 : 1; lamDone(); drop3d(true);
    if (!s.carm) bub(9, 120, 420, 2600); else if (flat) bub(5 + Math.floor(R() * 3), 60, 260, 1800); else if (R() < 0.35) bub(1, 30, 70, 1500);
    log(flat ? "warn" : "good", flat ? "Lamelle lâchée à plat : de l'air reste piégé." : "Lamelle posée inclinée puis descendue doucement : le liquide chasse l'air.", flat ? "lamFlat" : "lamelle");
    if (s.anth && !s.anth.crushed) once("lamNoCrush", "warn", "Lamelle posée sur une anthère entière, non écrasée.", "noCrush");
    if (s.anth && s.carm && s.anth.crushed && s.stainT < 2) once("lamEarly", "info", "Lamelle posée tôt : la coloration continue sous la lamelle, laisse-lui le temps.", "stain");
  } });
}
const stageTop = () => gpos(X.stage, [0, 0.0045, 0]);
function slideToStage() {
  if (isBusy()) return busyToast(); const s = ST.sl; if (s.on) return;
  const sl = X.lame; look("stage"); if (MV.obj === 40 && MV.z > ZF[40] - 1500) once("highStage", "warn", "Platine haute avec l'objectif ×40 : on baisse la platine et on revient au ×4 avant de placer une lame.", "low");
  go(sl, [{ to: () => { const t = stageTop(); return [t.x - 0.004, t.y + 0.04, t.z + 0.02]; }, dur: 1.1, up: 0.06 }, { to: () => { const t = stageTop(); return [t.x + 0.004, t.y + 0.00056, t.z]; }, dur: 0.6, up: 0, at: () => { X.stage.attach(sl); s.on = true; MV.pan = [0, 0]; MV.dirty = true; clips3d(true); log("info", "Lame sur la platine, tenue par les valets.", "stage"); if (!s.lam) once("noLam", "warn", "Lame placée sans lamelle.", "wet"); } }]);
}
function slideBack() {
  if (isBusy()) return busyToast(); const s = ST.sl; if (!s.on) return; const sl = X.lame; if (MV.open) closeView();
  go(sl, [{ pre: () => { L.g.attach(sl); s.on = false; clips3d(false); MV.dirty = true; }, to: () => [sl.position.x, sl.position.y + 0.03, sl.position.z + 0.03], dur: 0.6, up: 0 }, Object.assign(homeOf("lame"), { dur: 1.0, up: 0.04 })]);
}
function trashSlide() {
  if (isBusy()) return busyToast(); const s = ST.sl; if (s.on) return toast("Retire d'abord la lame de la platine."); const sl = X.lame;
  go(sl, [{ to: [-0.6, 0.12, -0.36], dur: 1.1, up: 0.08 }, { to: [-0.6, 0.1, -0.36], rot: [0, 0, 1.2], dur: 0.4, up: 0, at: () => {
    Object.assign(s, { anth: null, carm: 0, stainT: 0, lam: 0, bubbles: [], broken: false, wet: false, seen: {}, cracks: null, field: null, dz: (Math.random() - 0.5) * 60 });
    const u = sl.userData; lamDone(); u.lamP.visible = false; u.anth.visible = false; u.deb.visible = false; X.debM.color.set(0xe8c23a).convertSRGBToLinear(); drop3d();
    ST.found = {}; for (const k of Object.keys(ST.ans)) if (!QS[k]) delete ST.ans[k]; log("info", "Préparation jetée ; une lame propre la remplace.", null); renderTable(); } }, Object.assign(homeOf("lame"), { dur: 1.0, up: 0.06 })]);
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
  if (o === 40 && ST.sl.on && MV.z > zf() + 380) crash();
}
function setOc(c) { if (MV.oc === c) return; MV.oc = c; MV.dirty = true; ocular3d(); log("info", "Oculaire ×" + c + " : G = ×" + MV.obj * c + ".", "micro"); }
const zf = () => ZF[MV.obj] + (ST.sl.on ? ST.sl.dz + (ST.sl.lam ? 0 : -160) : 0);
const focusQ = () => (!ST.sl.on ? 99 : Math.abs(MV.z - zf()) / DOF[MV.obj]); // écart à la mise au point, en profondeurs de champ
function crash() {
  const s = ST.sl; MV.hold = null;
  if (s.lam && !s.broken) { s.broken = true; const R = rng(ST.seed + 999); s.cracks = []; for (let k = 0; k < 3; k++) { const pts = [], a = R() * 6.28; let x = (R() - 0.5) * 300, y = (R() - 0.5) * 300; for (let j = 0; j < 9; j++) { pts.push([x, y]); x += Math.cos(a + (R() - 0.5) * 0.9) * 200; y += Math.sin(a + (R() - 0.5) * 0.9) * 200; } s.cracks.push(pts); } log("bad", "Crac ! L'objectif ×40 a touché la lamelle : elle est fêlée (vis macrométrique au fort grossissement).", "crash"); toast("L'objectif a écrasé la lamelle !", "bad"); ST.flags.crash = true; }
  else if (!s.lam && !s.wet) { s.wet = true; log("bad", "Sans lamelle, l'objectif ×40 plonge dans la goutte de carmin : lentille souillée, image laiteuse.", "wet"); toast("L'objectif est souillé !", "bad"); ST.flags.wet = true; }
  MV.z = zf() + 380; stage3d(); MV.dirty = true;
}
