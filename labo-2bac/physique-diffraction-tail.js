/* ============================================================ Physique · 2ᵉ Bac PC BIOF · Propagation d'une onde lumineuse :
   diffraction de la lumière d'un laser par des fentes et par un fil (TP officiel « diffraction des ondes lumineuses »).
   Cours phys_ch3_ondes_lumineuses ; cadre de référence, chapitre « Propagation d'une onde lumineuse » : OL1, OL2, OL3, OL4, OL5.
   Dispositif : laser (λ affichée 650 nm) sur un banc d'optique gradué, support à fentes calibrées (diapositive : ouverture
   libre, a = 50, 70, 100, 150 µm, fil de diamètre inconnu), écran à distance D réglable, règle graduée en mm collée sur l'écran.
   Relations du cadre : θ = λ / a ; tan θ = L / (2D) ≈ θ (θ petit, en rad) ; d'où L = 2·λ·D / a et, pour un fil, d = 2·λ·D / L.
   Exploitation : θ = L / (2D) pour chaque fente, courbe θ = f(1/a) (droite passant par l'origine, pente k = λ), puis
   diamètre du fil inconnu d = 2·λ·D / L.
   Unités pratiques : L (mm) = 2 · λ (nm) · D (m) / a (µm), car nm · m / µm = 10⁻³ m = mm.
   Constantes (sources) :
   - diode laser rouge de TP : 650 nm nominal, tolérance typique ± 5 à ± 10 nm (fiches techniques des modules laser 650 nm de
     classe 2, P < 1 mW) ; ici λ réelle tirée à ± 1 % de la valeur affichée (aléa demandé).
   - classe 2 (norme IEC 60825-1) : ne jamais regarder le faisceau ni son reflet ; le réflexe palpébral ne protège pas toujours.
   - diapositives de fentes calibrées des fournisseurs scolaires : largeurs de 40 à 150 µm ; fil fin ou cheveu : 50 à 120 µm
     (diamètre d'un cheveu humain ≈ 50 à 100 µm) → fil inconnu tiré entre 60 et 110 µm.
   - fente tournée d'un angle α autour de la verticale : largeur utile vue par le faisceau ≈ a · cos α (tache plus large) ;
     écran tourné d'un angle β : la tache s'étale sur l'écran d'un facteur 1 / cos β.
   La figure de l'écran est dessinée depuis l'état (canvas) : tache centrale de largeur L entre les deux premières
   extinctions, taches secondaires deux fois moins larges. */
const LAM0 = 650; // longueur d'onde affichée sur le laser (nm)
const XR0 = -0.84, RLEN = 1.62, RZ = -0.1, XF = -0.57, BY = 0.17; // zéro du banc (x), longueur du banc, axe optique (z), position de la fente, hauteur du faisceau
const DMIN = 0.4, DMAX = 1.25; // distance fente → écran possible (m)
const SCW = 0.3, SCH = 0.2, CPX = 4, CW = 1200, CH = 800; // écran 30 cm × 20 cm, canvas à 4 px/mm
const SLITS = [{ id: "free", t: "libre" }, { id: "a50", a: 50 }, { id: "a70", a: 70 }, { id: "a100", a: 100 }, { id: "a150", a: 150 }, { id: "fil", t: "fil ?", fil: true }];
const SZ = (i) => (i - 2.5) * 0.036; // position de chaque élément sur la diapositive (z local)
const TILT = 0.42; // ≈ 24° : support ou écran mal orienté au départ
const mm1 = (x) => Math.round(x * 1000) / 1000; // lecture au mm (m)
const half = (x) => Math.round(x * 2) / 2; // lecture de la règle au demi-millimètre

// ------------------------------------------------------------ matériel
function buildBench(g) {
  M.rubber = std(0x15171a, 0.9); M.keyGrey = std(0x4b525b, 0.5); M.lcdBezel = std(0x111317, 0.35);
  // --- banc d'optique gradué (profilé aluminium), zéro à gauche, graduations en mm, chiffres tous les 5 cm
  const rail = new THREE.Group(); rail.position.set(XR0 + RLEN / 2, 0, RZ); g.add(rail); X.rail = rail;
  rbox(RLEN, 0.028, 0.07, 0.004, M.alu, rail, 0, 0.014, 0);
  for (const sx of [-1, 1]) rbox(0.05, 0.012, 0.11, 0.003, M.standPaint, rail, sx * (RLEN / 2 - 0.04), 0.006, 0);
  const st = canvasTex(8192, 128, (c, w, h) => {
    c.fillStyle = "#f4f2ea"; c.fillRect(0, 0, w, h); c.fillStyle = "#1b1f24"; c.textAlign = "center"; const px = (mm) => (mm / (RLEN * 1000)) * w;
    for (let mm = 0; mm <= RLEN * 1000; mm++) { const big = mm % 10 === 0, mid = mm % 5 === 0; c.fillRect(px(mm) - (big ? 1.4 : 0.7), 0, big ? 2.8 : 1.4, big ? 48 : mid ? 34 : 22); if (mm % 50 === 0 && mm > 0 && mm < RLEN * 1000 - 20) { c.font = "bold 50px Arial"; c.fillText(String(mm / 10), px(mm), 104); } }
    c.font = "bold 34px Arial"; c.textAlign = "left"; c.fillText("cm", px(8), 104);
  });
  const sp = mesh(new THREE.PlaneGeometry(RLEN, 0.022), std(0xffffff, 0.55, 0, { map: st }), rail, 0, 0.014, 0.0352); sp.castShadow = false;
  tool("rail", rail, [0.25, 0.05, 0.04]);
  const rider = (parent, idx) => { rbox(0.05, 0.02, 0.09, 0.004, M.dark, parent, 0, 0.038, 0); box(0.0012, 0.0004, 0.012, std(0xd23a2a, 0.4), parent, 0, 0.014 + 0.012, 0.047); if (idx) box(0.0016, 0.024, 0.0008, std(0xd23a2a, 0.4), parent, 0, 0.016, 0.0365); };
  // --- laser (diode 650 nm, classe 2) sur son cavalier
  const lz = new THREE.Group(); lz.position.set(-0.76, 0, RZ); g.add(lz); X.laser = lz; rider(lz, true);
  cyl(0.006, 0.006, BY - 0.05, M.steel, lz, 0, 0.048 + (BY - 0.07) / 2, 0, 16);
  rbox(0.17, 0.046, 0.046, 0.008, std(0x24364f, 0.4, 0.3), lz, 0, BY, 0);
  cyl(0.011, 0.012, 0.018, std(0xb08d3a, 0.3, 0.9), lz, 0.093, BY, 0, 24).rotation.z = Math.PI / 2;
  cyl(0.0035, 0.0035, 0.002, std(0x2a0000, 0.2), lz, 0.1025, BY, 0, 16).rotation.z = Math.PI / 2;
  print(0.12, 0.026, lz, -0.012, BY + 0.005, 0.0232, [{ t: "LASER · λ = " + LAM0 + " nm", b: true, s: 0.44, c: "#ffffff", y: 0.36 }, { t: "classe 2 · P < 1 mW", s: 0.3, c: "#cfe0f5", y: 0.8 }], "#24364f");
  const wn = print(0.03, 0.026, lz, 0.063, BY + 0.005, 0.0232, [{ t: "⚠", b: true, s: 0.7, c: "#111" }], "#f6c90e");
  wn.material.transparent = false;
  print(0.15, 0.011, lz, 0, BY - 0.015, 0.0232, [{ t: "Ne jamais regarder le faisceau", b: true, s: 0.7, c: "#ffd84a" }], "#24364f");
  X.lzKey = key(lz, 0.022, 0.012, -0.05, BY + 0.0235, 0, "ON", std(0xc42f29, 0.45)); X.lzKey.rotation.x = -Math.PI / 2; X.lzKeyY = X.lzKey.position.y;
  X.lzLed = sph(0.003, std(0x3a1010, 0.4, 0, { emissive: 0x000000 }), lz, -0.02, BY + 0.024, 0);
  tool("laser", lz, [0, BY + 0.07, 0]);
  // --- support à fentes : cavalier, tige, deux glissières, diapositive mobile (ouverture libre, 4 fentes, fil inconnu)
  const sg = new THREE.Group(); sg.position.set(XF, 0, RZ); g.add(sg); X.slitG = sg; rider(sg, true);
  cyl(0.006, 0.006, BY - 0.085, M.steel, sg, 0, 0.048 + (BY - 0.095) / 2, 0, 16);
  for (const dy of [-0.033, 0.033]) rbox(0.016, 0.008, 0.27, 0.002, M.black, sg, 0, BY + dy, 0);
  const sl = new THREE.Group(); sl.position.set(0, BY, -SZ(0)); sg.add(sl); X.slide = sl;
  rbox(0.004, 0.058, 0.232, 0.0015, std(0x2b2f35, 0.6), sl, 0, 0, 0);
  const glow = new THREE.MeshBasicMaterial({ color: 0xf2f6ff });
  SLITS.forEach((s, i) => {
    const z = SZ(i);
    if (s.fil) { box(0.0005, 0.032, 0.014, std(0xdfe6ee, 0.4), sl, 0.0021, 0.002, z); cyl(0.00045, 0.00045, 0.032, M.black, sl, 0.0026, 0.002, z, 8); }
    else if (!s.a) box(0.0005, 0.032, 0.014, std(0xdfe6ee, 0.4), sl, 0.0021, 0.002, z);
    else { box(0.0005, 0.032, 0.014, M.black, sl, 0.0021, 0.002, z); const w = 0.0004 + s.a * 0.000006; box(0.0006, 0.03, w, glow, sl, 0.0024, 0.002, z); }
    const lb = print(0.03, 0.009, sl, 0.0026, -0.021, z, [{ t: s.a ? s.a + " µm" : s.t, b: true, s: 0.8, c: "#f4f4ef" }]); lb.rotation.y = Math.PI / 2;
  });
  const sp2 = print(0.2, 0.012, sg, 0.0081, BY - 0.033, 0, [{ t: "FENTES CALIBRÉES · a en µm", b: true, s: 0.75, c: "#e8eef5" }]); sp2.rotation.y = Math.PI / 2;
  tool("slit", sg, [0, BY + 0.07, 0]);
  // --- écran blanc gradué (règle en mm) sur son cavalier ; face tournée vers le laser
  const sc = new THREE.Group(); sc.position.set(XF + 1, 0, RZ); g.add(sc); X.scrG = sc; rider(sc, true);
  cyl(0.006, 0.006, BY - SCH / 2 - 0.044, M.steel, sc, 0, 0.048 + (BY - SCH / 2 - 0.048) / 2, 0, 16);
  rbox(0.01, SCH + 0.014, SCW + 0.014, 0.003, std(0x8b939b, 0.5), sc, 0.002, BY, 0);
  const cv = document.createElement("canvas"); cv.width = CW; cv.height = CH; const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8;
  X.scr = { cv, ctx: cv.getContext("2d"), tex, key: "" };
  X.scrMesh = mesh(new THREE.PlaneGeometry(SCW, SCH), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), sc, -0.0035, BY, 0); X.scrMesh.rotation.y = -Math.PI / 2; X.scrMesh.castShadow = false;
  tool("screen", sc, [0, BY + SCH / 2 + 0.04, 0]);
  const rh = mesh(new THREE.PlaneGeometry(SCW, 0.022), new THREE.MeshBasicMaterial({ visible: false }), sc, -0.005, BY - 0.029, 0); rh.rotation.y = -Math.PI / 2; X.rulerHit = rh;
  tool("ruler", rh, [0.115, -0.022, 0]); X.ruler = rh;
  // --- faisceau : du laser à la fente (fin), puis éventail diffracté jusqu'à l'écran
  const bm = new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false });
  X.beam1 = cyl(0.0011, 0.0011, 1, bm, g, 0, BY, RZ, 8); X.beam1.rotation.z = Math.PI / 2; X.beam1.castShadow = false; X.beam1.raycast = () => {};
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(18), 3));
  // halo du faisceau dans l'air (poussières) et points lumineux là où il frappe : visibles sans éblouir (réalisme, déc. 2026)
  X.beamHalo = cyl(0.0045, 0.0045, 1, new THREE.MeshBasicMaterial({ color: 0xff3a22, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), g, 0, BY, RZ, 12); X.beamHalo.rotation.z = Math.PI / 2; X.beamHalo.castShadow = false; X.beamHalo.raycast = () => {}; X.beamHalo.renderOrder = 4;
  { const gc = document.createElement("canvas"); gc.width = gc.height = 64; const x = gc.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,235,225,1)"); gr.addColorStop(0.18, "rgba(255,60,35,.9)"); gr.addColorStop(0.5, "rgba(255,30,20,.25)"); gr.addColorStop(1, "rgba(255,20,10,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const gm = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    X.glows = [[-0.76 + 0.104, 0.016], [XF - 0.001, 0.014]].map(([x0, sz]) => { const sp = new THREE.Sprite(gm); sp.position.set(x0, BY, RZ); sp.scale.set(sz, sz, 1); sp.renderOrder = 5; sp.raycast = () => {}; g.add(sp); return sp; }); }
  X.fan = mesh(fg, new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }), g); X.fan.castShadow = false; X.fan.receiveShadow = false; X.fan.raycast = () => {}; X.fan.renderOrder = 4;
  // --- cahier de TP
  const cah = rbox(0.21, 0.008, 0.27, 0.002, std(0x2a4f8a, 0.6), g, -0.25, 0.004, 0.14); cah.rotation.y = 0.06;
  print(0.19, 0.25, cah, 0, 0.0045, 0, [{ t: "TP · Diffraction de la lumière", b: true, s: 0.045, y: 0.07 }, { t: "θ = λ / a", s: 0.045, y: 0.17 }, { t: "tan θ = L / (2D) ≈ θ", s: 0.04, y: 0.26 }, { t: "L = 2·λ·D / a", s: 0.042, y: 0.35 }, { t: "Courbe θ = f(1/a) : pente k = λ", s: 0.032, y: 0.46 }, { t: "Fil : d = 2·λ·D / L", s: 0.04, y: 0.56 }, { t: "1 µm = 10⁻⁶ m · 1 nm = 10⁻⁹ m", s: 0.03, y: 0.68 }, { t: "Laser : ne jamais regarder le faisceau", b: true, s: 0.03, y: 0.8, c: "#a3221d" }], "#f6f3ea", "#223").rotation.x = -Math.PI / 2;
  // --- lunettes de protection posées
  const gl = new THREE.Group(); gl.position.set(0.25, 0, 0.14); gl.rotation.y = -0.3; g.add(gl);
  for (const dx of [-0.03, 0.03]) { const l = mesh(new THREE.TorusGeometry(0.022, 0.003, 8, 24), std(0x2a2d31, 0.5), gl, dx, 0.022, 0); l.rotation.x = 0.2; const v = mesh(new THREE.CircleGeometry(0.021, 24), std(0xff8a3a, 0.1, 0, { transparent: true, opacity: 0.45 }), gl, dx, 0.022, 0); v.rotation.x = 0.2; v.castShadow = false; }
  rod([-0.052, 0.022, 0], [-0.06, 0.006, -0.1], 0.0025, std(0x2a2d31, 0.5), gl); rod([0.052, 0.022, 0], [0.06, 0.006, -0.1], 0.0025, std(0x2a2d31, 0.5), gl);
}

/* ------------------------------------------------------------ état physique */
const ST = {};
const cur = () => SLITS[ST.sel];
const widthOf = (s) => (s.fil ? ST.dFil : s.a); // µm
const aEff = () => { const s = cur(); return s.a || s.fil ? widthOf(s) * Math.cos(ST.al) : 0; }; // largeur utile (fente tournée)
const Lperp = () => (aEff() ? (2 * ST.lamR * ST.D) / aEff() : 0); // mm, largeur de la tache dans un plan perpendiculaire au faisceau
const Ls = () => Lperp() / Math.cos(ST.be); // mm, largeur de la tache centrale sur l'écran (étalée si l'écran est tourné)
const Lideal = (w, D) => (2 * ST.lamR * D) / w; // mm, ce qu'on mesurerait avec un montage parfait
function resetState() { /*fini-reset*/ ST.fini = false;
  if (typeof STEP !== "undefined" && STEP) { STEP.skip.clear(); STEP.focus = null; }
  const lamR = Math.round(LAM0 * (1 + (Math.random() * 2 - 1) * 0.01) * 10) / 10, dFil = Math.round(60 + Math.random() * 50), D = mm1(0.62 + Math.random() * 0.16), sup = Math.random() < 0.5;
  Object.assign(ST, { q: [], busy: false, ev: [], flags: {}, attempts: (ST.attempts || 0) + 1, demo: false, cur: null, guide: ST.guide == null ? true : ST.guide,
    lamR, dFil, laser: false, sel: 0, al: sup ? TILT : 0, be: sup ? 0 : TILT, D, Dread: null, mk: null, rows: {}, ansLam: null, ansD: null, eye: 0, unitErr: 0, halfCalc: 0,
    missT: 0, missL: 0, missD: 0, noSlit: 0, tblShown: false, camNext: null, perpSeen: false });
  ST.alT = ST.al; ST.beT = ST.be; ST.DT = ST.D;
  if (!X.slide) return;
  X.slide.position.set(0, BY, -SZ(0)); X.scr.key = ""; place(); drawScreen();
  if (L.ctl) L.ctl.enabled = true;
  $("#events").innerHTML = ""; renderTable();
}
function place() {
  X.slitG.rotation.y = ST.al; X.scrG.position.x = XF + ST.D; X.scrG.rotation.y = ST.be;
  const on = ST.laser; X.beam1.visible = on; X.fan.visible = on; X.beamHalo.visible = on; X.glows.forEach((o) => (o.visible = on));
  if (on) {
    const x0 = -0.76 + 0.102, x1 = XF; X.beam1.scale.y = x1 - x0; X.beam1.position.x = (x0 + x1) / 2; X.beamHalo.scale.y = x1 - x0; X.beamHalo.position.x = (x0 + x1) / 2;
    const free = !aEff(), w = free ? 0.0022 : Math.min(0.29, Lperp() / 1000), xs = XF + ST.D - 0.004, p = X.fan.geometry.attributes.position, a = p.array;
    const v = [[XF + 0.003, BY + 0.0011, RZ], [xs, BY + 0.0011, RZ - w / 2], [xs, BY + 0.0011, RZ + w / 2], [XF + 0.003, BY - 0.0011, RZ], [xs, BY - 0.0011, RZ + w / 2], [xs, BY - 0.0011, RZ - w / 2]];
    let ch = false; v.flat().forEach((x, i) => { if (a[i] !== x) { a[i] = x; ch = true; } }); if (ch) { p.needsUpdate = true; X.fan.geometry.computeBoundingSphere(); }
    X.fan.material.opacity = free ? 0.6 : 0.14;
  }
}

/* ------------------------------------------------------------ explications */
const WHY = {
  laser: `<p>Le <b>laser</b> donne une lumière <b>monochromatique</b> (une seule radiation, λ ≈ ${LAM0} nm, rouge) en un faisceau très fin et peu divergent : c'est la source idéale pour observer la diffraction. λ est écrite sur le boîtier.</p>`,
  eye: `<p><b>Danger</b> : on ne regarde <b>jamais</b> un faisceau laser, ni directement ni par réflexion (miroir, montre, verre). Même un laser de classe 2 (moins de 1 mW) concentre sa puissance sur un point minuscule de la rétine : lésion possible. On observe seulement la figure sur l'écran.</p>`,
  perp: `<p>La fente (ou le fil) et l'écran doivent être <b>perpendiculaires au faisceau</b>. Fente tournée d'un angle α : le faisceau ne voit plus qu'une largeur a · cos α, la tache s'élargit. Écran tourné d'un angle β : la tache s'étale sur l'écran (facteur 1 / cos β). Dans les deux cas, L mesurée est trop grande. On vérifie en regardant le banc de dessus.</p>`,
  perpBad: `<p>Mesure faite avec la fente ou l'écran non perpendiculaire au faisceau : L mesurée est plus grande que la vraie largeur 2·λ·D / a, donc θ et λ sont trop grands (ou d trop petit pour le fil).</p>`,
  D: `<p><b>D</b> est la distance entre la <b>fente</b> (ou le fil) et l'<b>écran</b>. Plus D est grande, plus la tache est large (L = 2·λ·D / a) : avec D ≈ 1 m ou plus, une erreur de lecture de 0,5 mm sur L pèse peu.</p><p class="eq">L = 2·λ·D / a</p>`,
  Dread: `<p>On lit la position de la fente et celle de l'écran sur le banc gradué (index rouges des cavaliers) : <b>D = position de l'écran − position de la fente</b>, au mm près.</p>`,
  Dlaser: `<p>D se mesure <b>à partir de la fente</b>, pas à partir du laser ni du zéro du banc : c'est la fente qui diffracte la lumière. Avec D trop grande, θ = L / (2D) est trop petit, donc λ trop petite.</p>`,
  Dstale: `<p>L'écran a bougé après la mesure de D : la valeur de D notée ne correspond plus à la distance réelle fente → écran. On remesure D à chaque déplacement de l'écran.</p>`,
  Dsmall: `<p>Avec un écran trop proche (D < 0,8 m), la tache centrale est petite : 0,5 mm d'erreur de lecture sur L devient une grosse erreur relative. On éloigne l'écran.</p>`,
  slit: `<p>On place une <b>fente</b> de largeur a connue dans le faisceau. La lumière ne se propage plus en ligne droite : elle s'étale perpendiculairement à la fente (fente verticale → figure horizontale). C'est la <b>diffraction</b>, preuve de l'aspect ondulatoire de la lumière. Plus a est petite, plus la tache centrale est large.</p><p class="eq">θ = λ / a</p>`,
  free: `<p>Sans fente (ouverture libre, bien plus large que λ), il n'y a pas de diffraction visible : on voit seulement le point du faisceau. La diffraction est nette quand a est petite (de l'ordre de quelques dizaines de λ ou moins).</p>`,
  fil: `<p>Un <b>fil</b> fin de diamètre d donne la même figure qu'une fente de largeur a = d : tache centrale et taches secondaires. On mesure L et on en déduit d avec λ connue.</p><p class="eq">d = 2·λ·D / L</p>`,
  mark: `<p><b>Largeur L</b> de la tache centrale : distance entre les <b>deux premières extinctions</b> (milieu des zones sombres) de part et d'autre du centre. On place un repère sur chaque bord à l'aide de la règle de l'écran ; la lecture se fait au demi-millimètre.</p>`,
  halfL: `<p>Tu as mesuré du <b>centre au bord</b> de la tache : c'est L / 2, pas L. Avec L / 2 à la place de L, θ = L / (2D) est deux fois trop petit.</p><p class="eq">tan θ = (L/2) / D = L / (2D)</p>`,
  second: `<p>La tache mesurée est une <b>tache secondaire</b> : elle est deux fois moins large et moins lumineuse que la tache centrale. L se mesure sur la tache <b>centrale</b>, la plus large et la plus brillante.</p>`,
  wide: `<p>Les repères englobent plus que la tache centrale (taches secondaires comprises) : L mesurée est trop grande.</p>`,
  impr: `<p>Les repères ne sont pas au milieu des extinctions : la largeur lue s'écarte de la vraie largeur L de plus de 6 %.</p>`,
  theta: `<p>L'<b>écart angulaire</b> θ est l'angle entre le milieu de la tache centrale et sa première extinction, vu depuis la fente. Sur la figure, côté opposé L/2, côté adjacent D ; θ est petit, donc tan θ ≈ θ (en rad).</p><p class="eq">θ = L / (2D)</p><p>L en mm et D en m donnent θ en 10⁻³ rad.</p>`,
  graph: `<p>On trace θ en fonction de 1/a : on obtient une <b>droite passant par l'origine</b>, θ = k · (1/a). Comme θ = λ / a, la pente k est la longueur d'onde λ.</p><p class="eq">θ = λ·(1/a) ; k = λ</p><p>θ en 10⁻³ rad et 1/a en 10⁴ m⁻¹ : k en 10⁻⁷ m, soit ×100 pour l'avoir en nm.</p>`,
  dfil: `<p>Pour le fil, θ = λ / d et θ = L / (2D), donc :</p><p class="eq">d = 2·λ·D / L</p><p>Avec λ en nm, D en m et L en mm, d sort directement en µm.</p>`,
  units: `<p><b>Unités</b> : tout en mètre avant de calculer. 1 mm = 10⁻³ m, 1 µm = 10⁻⁶ m, 1 nm = 10⁻⁹ m. Un résultat faux d'un facteur 10, 100 ou 1000 vient d'une conversion oubliée.</p>`,
  factor2: `<p>Facteur 2 oublié ou en trop : la tache centrale a une largeur L, mais l'angle θ correspond à la <b>demi-largeur</b> L/2 vue à la distance D. D'où θ = L / (2D) et L = 2·λ·D / a.</p>`,
  bilan: `<p>La lumière est diffractée par une fente ou un fil : c'est une onde. L'écart angulaire θ = λ / a est d'autant plus grand que a est petite ; avec tan θ ≈ θ = L / (2D), la mesure de L donne λ (pente de θ = f(1/a)) ou le diamètre d'un fil (d = 2·λ·D / L).</p>`,
};
const TOOL_HELP = [
  ["Laser", "Diode laser 650 nm, classe 2 : lumière monochromatique, faisceau fin. Ne jamais regarder le faisceau."],
  ["Support à fentes", "Diapositive de fentes calibrées (50, 70, 100, 150 µm), ouverture libre et fil de diamètre inconnu ; on fait glisser l'élément voulu dans le faisceau. Le support doit être perpendiculaire au faisceau."],
  ["Écran", "Écran blanc perpendiculaire au faisceau, déplaçable sur le banc ; la figure de diffraction s'y forme."],
  ["Règle de l'écran", "Graduée en mm ; on repère les deux premières extinctions de part et d'autre de la tache centrale, lecture au demi-millimètre."],
  ["Banc d'optique", "Profilé gradué en mm ; les index rouges des cavaliers donnent les positions de la fente et de l'écran : D = écart des deux positions."],
];
function log(kind, txt, why) { const w = why ? WHY[why] : ""; ST.ev.push({ kind, txt }); const d = document.createElement("div"); d.className = "ev " + kind; d.innerHTML = `<span class="t">${String(ST.ev.length).padStart(2, "0")}</span>${txt}${w ? '<button type="button">Pourquoi ?</button><div class="why">' + w + "</div>" : ""}`; if (w) d.querySelector("button").onclick = () => d.classList.toggle("open"); $("#events").prepend(d); }
function once(flag, kind, txt, why) { if (ST.flags[flag]) return; ST.flags[flag] = true; log(kind, txt, why); }
function toast(msg, kind = "") { const t = $("#toast"); t.textContent = msg; t.className = "show " + kind; clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 3400); }

/* ------------------------------------------------------------ caméra */
const XS = () => XF + ST.D;
const CAMS = { wide: () => { const s = $("#exao").hidden ? 0 : 0.12; return { p: [-0.06 + s, 0.95, 1.8], t: [-0.06 + s, 0.08, -0.12] }; }, laser: { p: [-0.62, 0.32, 0.34], t: [-0.72, 0.15, RZ] }, slit: { p: [XF + 0.2, 0.25, RZ + 0.2], t: [XF, BY, RZ] },
  top: () => { const m = XF + ST.D / 2 - (window.innerWidth < 900 ? 0.17 : 0.06), h = 0.62 + 0.8 * ST.D; return { p: [m, h, RZ + 0.16 + 0.12 * ST.D], t: [m, 0.08, RZ] }; },
  rail: () => ({ p: [XS() + 0.03, 0.14, RZ + 0.25], t: [XS() - 0.05, 0.02, RZ + 0.035] }), railF: { p: [XF + 0.03, 0.14, RZ + 0.25], t: [XF - 0.03, 0.02, RZ + 0.035] } };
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


const isBusy = () => ST.busy || ST.q.length > 0 || Math.abs(ST.alT - ST.al) > 1e-4 || Math.abs(ST.beT - ST.be) > 1e-4 || Math.abs(ST.DT - ST.D) > 1e-6;
const busyToast = () => { toast("Attends la fin du geste."); return true; };
const ORDER = ["a50", "a70", "a100"], ORDN = ["Première fente", "Deuxième fente", "Troisième fente"]; // fentes conseillées pour la courbe (la fente de 150 µm reste possible)
const nT = () => Object.values(ST.rows).filter((r) => !r.fil && r.ansT != null).length;
function suggestAll() {
  if (!ST.laser) __step({ on: "laser", k: "Laser", t: "Allume le laser (lis d'abord λ sur son étiquette). Ne regarde jamais le faisceau.", why: "laser", cam: "laser" });
  if (ST.al > 0.02 || ST.be > 0.02) __step({ on: ST.al > 0.02 ? "slit" : "screen", k: "Perpendiculaires", t: "Regarde le banc de dessus : la fente et l'écran doivent être perpendiculaires au faisceau. Redresse ce qui est tourné.", why: "perp", cam: "top" });
  if (ST.D < 0.9 && !Object.keys(ST.rows).length) __step({ on: "screen", k: "Distance D", t: "Éloigne l'écran à environ 1 m de la fente : la tache sera plus large et la lecture plus précise.", why: "D", cam: "wide", v: "D ≈ " + fmt(ST.D, 2) + " m" });
  if (!ST.Dread || Math.abs(ST.Dread.Dt - ST.D) > 5e-4) __step({ on: "rail", k: "Mesure de D", t: "Mesure D sur le banc gradué : de la fente jusqu'à l'écran.", why: "Dread", cam: "rail" });
  for (const id of ORDER) {
    if (ST.rows[id]) continue; const i = SLITS.findIndex((s) => s.id === id), s = SLITS[i];
    if (ST.sel !== i) __step({ on: "slit", k: ORDN[ORDER.indexOf(id)], v: "a = " + s.a + " µm", t: "Fais glisser la fente de largeur a = " + s.a + " µm dans le faisceau.", why: "slit", cam: "slit" });
    __step({ on: "ruler", k: "Largeur L", t: "Mesure la largeur L de la tache centrale : clique sur l'écran au milieu de l'extinction à gauche, puis à droite.", why: "mark", cam: "scrZ", v: "a = " + s.a + " µm" });
  }
  for (const r of Object.values(ST.rows)) if (!r.fil && r.ansT == null) __step({ on: "ruler", k: "θ = L / (2D)", t: "Dans le tableau, calcule θ = L / (2D) pour chaque fente (en 10⁻³ rad, 2 chiffres après la virgule).", why: "theta", cam: "scr" });
  if (nT() >= 3 && ST.ansLam == null) __step({ on: "screen", k: "λ = pente", t: "Le tableau trace θ en fonction de 1/a : une droite par l'origine. Lis sa pente k = λ et écris λ en nm.", why: "graph", cam: "scr" });
  if (!ST.rows.fil) {
    const i = SLITS.length - 1; if (ST.sel !== i) __step({ on: "slit", k: "Fil inconnu", t: "Remplace la fente par le fil de diamètre inconnu d.", why: "fil", cam: "slit" });
    __step({ on: "ruler", k: "Largeur L (fil)", t: "Mesure la largeur L de la tache centrale donnée par le fil (deux repères sur l'écran).", why: "mark", cam: "scrZ" });
  }
  if (ST.rows.fil && ST.ansD == null) __step({ on: "ruler", k: "d = 2λD / L", t: "Dans le tableau, calcule le diamètre du fil d = 2·λ·D / L (en µm).", why: "dfil", cam: "scr" });
  { __step({ on: "laser", k: "Bilan", t: "Clique sur Évaluer : compare ta valeur de λ à celle du laser et vérifie le diamètre du fil.", why: "bilan", cam: "wide" }); }
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !Object.keys(ST.rows).length;
  const key = g.on + g.t; if (key === lastKey) return; lastKey = key;
  el.querySelector(".n").textContent = "Guide"; el.querySelector(".k").textContent = g.k; el.querySelector(".t").textContent = g.t; el.querySelector(".h").textContent = g.h || "";
  /*guide-tient*/ if (g.cam && ST.guide && !ST.demo && !ST.mk && !(CAM_FIX.has(camFocus) && (ST.busy || ST.q.length || ST.camNext || ST.pouring || ST.legend))) look(g.cam);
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
function gpos(obj, local = [0, 0, 0]) { const v = obj.localToWorld(V3(local)); return L.g.worldToLocal(v); }

/* ------------------------------------------------------------ actions */
function doLaser(on) {
  if (!on) { ST.laser = false; look("wide"); log("info", "Laser éteint.", "laser"); return; }
  if (isBusy()) return busyToast();
  showProduct(X.laser, null, null, 0, 0.35, 1.1); // l'étiquette d'abord : λ = 650 nm, classe 2
  ST.q.push({ obj: new THREE.Object3D(), to: [0, 0, 0], dur: 0.05, up: 0, at: () => { ST.laser = true; look("wide"); log("good", "Laser allumé : λ = " + LAM0 + " nm (valeur affichée). Le faisceau traverse le support et arrive sur l'écran.", "laser"); renderTable(); } });
}
function doEye() {
  ST.eye++; look("laser");
  log("bad", "Tu as regardé dans le faisceau du laser : geste dangereux pour la rétine, même en classe 2.", "eye");
  toast("DANGER : on ne regarde jamais un faisceau laser. On regarde seulement l'écran.", "bad");
}
function setSlit(i) {
  if (isBusy()) return busyToast(); if (i === ST.sel) return;
  look("slit"); closeMark();
  go(X.slide, [{ to: [0, BY, -SZ(i)], dur: 0.7, up: 0, at: () => {
    ST.sel = i; const s = SLITS[i];
    log("info", s.a ? "Fente de largeur a = " + s.a + " µm dans le faisceau." : s.fil ? "Fil de diamètre inconnu d dans le faisceau." : "Ouverture libre (sans fente) dans le faisceau.", s.a ? "slit" : s.fil ? "fil" : "free");
    if (ST.laser) setTimeout(() => { if (!ST.demo || camFocus === "slit") look("scr"); }, 700);
  } }]);
}
function straighten(which) {
  if (isBusy()) return busyToast();
  if (which === "slit") { if (ST.al < 0.01) return toast("Le support est déjà perpendiculaire au faisceau."); ST.alT = 0; } else { if (ST.be < 0.01) return toast("L'écran est déjà perpendiculaire au faisceau."); ST.beT = 0; }
  look("top"); ST.perpSeen = true;
  log("good", (which === "slit" ? "Support à fentes" : "Écran") + " redressé : perpendiculaire au faisceau.", "perp");
}
function tiltIt(which) {
  if (isBusy()) return busyToast(); if (which === "slit") ST.alT = TILT; else ST.beT = TILT; look("top");
  log("warn", (which === "slit" ? "Support à fentes" : "Écran") + " tourné d'environ " + fmt((TILT * 180) / Math.PI, 0) + "° : il n'est plus perpendiculaire au faisceau.", "perp");
}
function moveScreen(dm) {
  if (isBusy()) return busyToast(); const t = mm1(clamp(ST.DT + dm, DMIN, DMAX)); if (t === ST.DT) return toast(dm > 0 ? "L'écran est au bout du banc." : "On ne peut pas approcher davantage l'écran.");
  ST.DT = t; closeMark(); if (camFocus !== "wide" && camFocus !== "rail") look("wide");
  log("info", "Écran déplacé de " + (dm > 0 ? "+" : "−") + fmt(Math.abs(dm) * 100, 0) + " cm.", "D");
  if (ST.Dread) once("dmove" + ST.attempts, "info", "L'écran a bougé : la distance D notée n'est plus la bonne, remesure D.", "Dstale");
}
function readD(kind) {
  if (isBusy()) return busyToast();
  const val = kind === "slit" ? mm1(ST.D) : mm1(XF + ST.D - XR0);
  ST.Dread = { val, kind, Dt: ST.D }; look(kind === "slit" ? "rail" : "rail");
  if (kind === "slit") log("good", "Banc gradué : fente à " + fmt((XF - XR0) * 100, 1) + " cm, écran à " + fmt((XF + ST.D - XR0) * 100, 1) + " cm → D = " + fmt(val, 3) + " m (noté).", "Dread");
  else log("info", "D noté = position de l'écran sur le banc depuis le zéro (côté laser) : " + fmt(val, 3) + " m.", "Dread");
  toast("D = " + fmt(val, 3) + " m", ""); renderTable();
}
// mesure de L : deux repères posés sur l'écran (clic au milieu de chaque extinction) ; lecture au demi-millimètre sur la règle
function startMark() {
  if (!ST.laser) return toast("Allume d'abord le laser : il n'y a pas de figure sur l'écran.", "bad");
  if (isBusy()) return busyToast();
  if (!ST.Dread) return toast("Mesure d'abord D (fente → écran) sur le banc : il faut D pour exploiter L.", "bad");
  ST.mk = { pts: [] }; X.scr.key = ""; look("scrZ"); closeMenu();
  toast("Clique sur l'écran au milieu de l'extinction à gauche de la tache centrale, puis à droite.", "");
  once("mk", "info", "Mesure de L : un repère sur chaque bord de la tache centrale (premières extinctions).", "mark");
}
function closeMark() { if (ST.mk) { ST.mk = null; X.scr.key = ""; } }
function screenU(hit) { const v = X.scrMesh.worldToLocal(hit.point.clone()); return (v.x / SCW) * 300; } // mm depuis le centre de l'écran
function markAt(u) {
  if (!ST.mk) return; const pos = half(clamp(u + 150, 0, 300)); ST.mk.pts.push(pos); X.scr.key = "";
  if (ST.mk.pts.length < 2) { toast("Repère 1 : " + fmt(pos, 1) + " mm. Place le second repère de l'autre côté.", ""); return; }
  const [p1, p2] = ST.mk.pts; ST.mk.done = true; recordL(p1 - 150, p2 - 150, Math.abs(p2 - p1)); setTimeout(() => { if (ST.mk && ST.mk.done) { ST.mk = null; X.scr.key = ""; } }, 2200);
}
function classify(u1, u2, Lm, Lt) {
  const lo = Math.min(u1, u2), hi = Math.max(u1, u2), c = (lo + hi) / 2, r = Lm / Lt;
  if (Math.abs(Lm - Lt) <= Math.max(0.06 * Lt, 0.6) && Math.abs(c) < 0.15 * Lt) return "ok";
  if (r > 0.38 && r < 0.62 && Math.min(Math.abs(lo), Math.abs(hi)) < 0.15 * Lt) return "half";
  if (r > 0.38 && r < 0.62 && (lo > 0.35 * Lt || hi < -0.35 * Lt)) return "second";
  if (r > 1.25) return "wide";
  return "impr";
}
function recordL(u1, u2, Lm) {
  const s = cur(); if (!s.a && !s.fil) { ST.noSlit++; log("warn", "Sans fente, il n'y a pas de figure de diffraction à mesurer : seulement le point du faisceau.", "free"); toast("Pas de fente dans le faisceau : pas de tache de diffraction à mesurer.", "bad"); return; }
  const Lt = Ls(), kind = classify(u1, u2, Lm, Lt), D = ST.Dread;
  ST.rows[s.id] = { id: s.id, a: s.a || null, fil: !!s.fil, w: widthOf(s), D: D.val, Dk: D.kind, stale: Math.abs(D.Dt - ST.D) > 5e-4, Dt: ST.D, L: Lm, Lt, Li: Lideal(widthOf(s), ST.D), kind, al: ST.al, be: ST.be, ansT: null };
  if (s.fil) ST.ansD = null; else ST.ansLam = null;
  log(kind === "ok" ? "good" : "info", "Repères à " + fmt(Math.min(u1, u2) + 150, 1) + " mm et " + fmt(Math.max(u1, u2) + 150, 1) + " mm : L = " + fmt(Lm, 1) + " mm pour " + (s.fil ? "le fil" : "a = " + s.a + " µm") + " (noté dans le tableau).", "mark");
  toast("L = " + fmt(Lm, 1) + " mm", ""); showTable(); renderTable();
}

/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o));
  if (name === "laser") {
    if (!ST.laser) I("⏻", "Allumer le laser", () => doLaser(true)); else { I("👁", "Regarder la figure sur l'écran", () => look("scr")); I("⏻", "Éteindre le laser", () => doLaser(false)); }
    I("⚠", "Regarder dans le faisceau pour vérifier qu'il marche", doEye, { d: true });
  }
  if (name === "slit") {
    SLITS.forEach((s, i) => { if (i !== ST.sel) I(s.a ? "▮" : s.fil ? "│" : "○", s.a ? "Placer la fente a = " + s.a + " µm" : s.fil ? "Placer le fil de diamètre inconnu" : "Placer l'ouverture libre (sans fente)", () => setSlit(i)); });
    if (ST.al > 0.01 || ST.alT > 0.01) I("⟂", "Redresser le support (perpendiculaire au faisceau)", () => straighten("slit")); else I("↻", "Tourner le support d'environ 24°", () => tiltIt("slit"), { d: true });
    I("👁", "Regarder le banc de dessus", () => look("top"));
  }
  if (name === "screen") {
    I("⇢", "Éloigner l'écran de 10 cm", () => moveScreen(0.1), { keep: true, s: "D ≈ " + fmt(ST.DT, 2) + " m" }); I("⇠", "Rapprocher l'écran de 10 cm", () => moveScreen(-0.1), { keep: true });
    I("›", "Éloigner l'écran de 1 cm", () => moveScreen(0.01), { keep: true }); I("‹", "Rapprocher l'écran de 1 cm", () => moveScreen(-0.01), { keep: true });
    if (ST.be > 0.01 || ST.beT > 0.01) I("⟂", "Redresser l'écran (perpendiculaire au faisceau)", () => straighten("screen")); else I("↻", "Tourner l'écran d'environ 24°", () => tiltIt("screen"), { d: true });
    I("👁", "Regarder la figure", () => look("scr")); if (ST.laser) I("📏", "Mesurer la largeur L (règle de l'écran)", startMark);
  }
  if (name === "ruler") {
    I("📏", "Mesurer la largeur L : un repère sur chaque bord de la tache centrale", startMark);
    if (ST.mk && ST.mk.pts.length) I("✕", "Effacer les repères", () => { ST.mk.pts = []; X.scr.key = ""; }, { keep: true });
    I("📋", "Tableau des mesures", () => { showTable(); $("#exao").hidden = false; });
  }
  if (name === "rail") {
    I("📏", "Mesurer D : de la fente jusqu'à l'écran", () => readD("slit")); I("📏", "Mesurer D : du zéro du banc (côté laser) jusqu'à l'écran", () => readD("zero"));
    I("👁", "Lire les graduations (index de l'écran)", () => { look("rail"); toast("Écran : index à " + fmt((XF + ST.D - XR0) * 100, 1) + " cm · fente : " + fmt((XF - XR0) * 100, 1) + " cm", ""); });
  }
  return items;
}
const NAMES = { laser: "Laser", slit: "Support à fentes", screen: "Écran", ruler: "Règle de l'écran", rail: "Banc d'optique gradué" };
const INFO = {
  laser: "<b>Laser</b> : lumière monochromatique, λ affichée " + LAM0 + " nm. Classe 2 : ne jamais regarder le faisceau.",
  slit: "<b>Support à fentes</b> : fentes calibrées (a = 50, 70, 100, 150 µm) et un fil de diamètre d inconnu. Doit être perpendiculaire au faisceau.",
  screen: "<b>Écran</b> : reçoit la figure de diffraction ; on règle sa distance D à la fente. Doit être perpendiculaire au faisceau.",
  ruler: "<b>Règle de l'écran</b> en mm : on repère les deux premières extinctions autour de la tache centrale (largeur L).",
  rail: "<b>Banc d'optique gradué</b> : D = position de l'écran − position de la fente (index rouges des cavaliers).",
};
const HELP_KEY = { laser: 0, slit: 1, screen: 2, ruler: 3, rail: 4 };
const resolveName = (n) => n;
function showTip(name, x, y) {
  let t = $("#tip"); if (!t) { t = document.createElement("div"); t.id = "tip"; t.className = "tip"; document.body.append(t); }
  if (!name || !INFO[name] || !$("#menu").hidden || $("#overlay").hidden === false || ST.mk) { t.hidden = true; return; }
  if (t.dataset.n !== name) { t.dataset.n = name; t.innerHTML = INFO[name]; }
  t.hidden = false; const r = t.getBoundingClientRect(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  t.style.left = lim(x + 16, 8, window.innerWidth - r.width - 8) + "px"; t.style.top = lim(y + 18, 8, window.innerHeight - r.height - 8) + "px";
}
function closeMenu() { $("#menu").hidden = true; }
// menu de l'écran : il reste ouvert (on déplace l'écran plusieurs fois), en bas à gauche pour ne pas cacher la figure
function openMenu(name, x, y) {
  name = resolveName(name); const items = menuFor(name); if (!items.length) return;
  if (items.length === 1 && !items[0].hold) { closeMenu(); stepFollow(name); items[0].run(); return; }
  const m = $("#menu"), refresh = () => { if (!m.hidden && m.dataset.n === name) openMenu(name, x, y); };
  m.dataset.n = name; m.innerHTML = `<div class="mh"><span>${NAMES[name] || name}</span><button type="button" class="mq">? aide</button></div>${INFO[name] ? `<div class="minfo">${INFO[name]}</div>` : ""}`;
  m.querySelector(".mq").onclick = () => { closeMenu(); openPanel(); const d = $("#toolHelp").children[HELP_KEY[name]]; if (d) { d.open = true; d.scrollIntoView({ block: "center" }); } };
  for (const it of items) {
    const b = document.createElement("button"); b.type = "button"; b.className = "mi" + (it.hold ? " hold" : "") + (it.d ? " danger" : ""); b.innerHTML = `<span class="ic">${it.ic}</span><span>${it.t}</span>${it.s ? "<small>" + it.s + "</small>" : ""}`;
    if (it.hold) { b.addEventListener("pointerdown", (e) => { e.preventDefault(); stepFollow(name); it.start(); }); const stop = () => { if (it.on()) { it.stop(); if (!it.keep) closeMenu(); } }; b.addEventListener("pointerup", stop); b.addEventListener("pointerleave", stop); b.addEventListener("pointercancel", stop); }
    else b.onclick = () => { if (!it.keep) closeMenu(); stepFollow(name); it.run(); if (it.keep) setTimeout(refresh, 0); };
    m.append(b);
  }
  m.hidden = false; const r = m.getBoundingClientRect(), dock = name === "screen";
  m.style.left = (dock ? 14 : clamp(x + 12, 8, window.innerWidth - r.width - 8)) + "px"; m.style.top = (dock ? Math.max(8, window.innerHeight - r.height - 14) : clamp(y - 20, 8, window.innerHeight - r.height - 8)) + "px";
}
function onClick(name, x, y) {
  if (ST.mk && !ST.mk.done && (name === "screen" || name === "ruler")) { const h = L.ray.intersectObject(X.scrMesh, false)[0]; if (h) { markAt(screenU(h)); return; } }
  /*resultat-clic*/ if (name && ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && camFocus !== RESVIEW[name]) { focusTool(name); return; } /* expérience finie : 1er clic = résultat légendé, 2e clic = menu */
  if (!name) return; if (ST.mk && !ST.mk.done) closeMark(); focusTool(name); openMenu(name, x || window.innerWidth / 2, y || window.innerHeight / 2);
}

/* ------------------------------------------------------------ écran : figure de diffraction dessinée depuis l'état
   Fente verticale → figure horizontale. Intensité relative I(u) = (sin s / s)² avec s = 2π·u / L (extinctions en u = ± L/2,
   ± L, …) ; tache centrale de largeur L, taches secondaires de largeur L/2, bien moins lumineuses. La luminosité affichée
   sature au centre (comme sur un vrai écran) ; les extinctions restent nettes. Règle graduée en mm sous la figure. */
function drawScreen() {
  const S = X.scr; if (!S) return; const free = !aEff(), Lw = Ls(), mk = ST.mk ? ST.mk.pts.join(",") + (ST.mk.done ? "d" : "") : "";
  const key = [ST.laser, ST.sel, Lw.toFixed(3), free, mk].join("|"); if (key === S.key) return; S.key = key;
  const c = S.ctx, cy = CH / 2; c.fillStyle = "#ecebe5"; c.fillRect(0, 0, CW, CH);
  c.strokeStyle = "rgba(60,70,80,.12)"; c.lineWidth = 1; c.beginPath(); for (let mm = 0; mm <= 300; mm += 10) { c.moveTo(mm * CPX + 0.5, 0); c.lineTo(mm * CPX + 0.5, CH); } c.stroke();
  if (ST.laser) {
    const y0 = Math.round(cy - 70), y1 = Math.round(cy + 70), img = c.getImageData(0, y0, CW, y1 - y0), d = img.data, sig = 4 * CPX;
    for (let px = 0; px < CW; px++) {
      const u = px / CPX - 150; let I;
      if (free) I = Math.exp(-((u / 1.3) ** 2)); else { const s = (2 * Math.PI * u) / Lw; I = Math.abs(s) < 1e-6 ? 1 : (Math.sin(s) / s) ** 2; }
      for (let py = y0; py < y1; py++) {
        const dy = (py - cy) / sig, v = free ? Math.exp(-(((py - cy) / (1.3 * CPX)) ** 2)) : Math.exp(-((dy * dy) ** 4)), b = Math.min(1, Math.pow(I * v * 3, 0.5)); if (b < 0.01) continue;
        const k = ((py - y0) * CW + px) * 4, wh = (Math.max(0, I * v * 2.2 - 1) / 1.2) * 0.45; // cœur saturé, légèrement plus clair
        d[k] = d[k] * (1 - b) + 255 * b; d[k + 1] = d[k + 1] * (1 - b) + (30 + 200 * Math.min(0.45, wh)) * b; d[k + 2] = d[k + 2] * (1 - b) + (24 + 190 * Math.min(0.45, wh)) * b;
      }
    }
    c.putImageData(img, 0, y0);
  }
  // règle graduée (mm), zéro à gauche
  const ry = cy + 70; c.fillStyle = "#fbfaf4"; c.fillRect(0, ry, CW, 92); c.fillStyle = "#1b1f24"; c.textAlign = "center";
  for (let mm = 0; mm <= 300; mm++) { const x = mm * CPX, big = mm % 10 === 0, mid = mm % 5 === 0; c.fillRect(x - (big ? 1.2 : 0.6), ry, big ? 2.4 : 1.2, big ? 34 : mid ? 24 : 14); if (big && mm > 0 && mm < 300) { c.font = "bold 22px Arial"; c.fillText(String(mm / 10), x, ry + 60); } }
  c.font = "bold 18px Arial"; c.textAlign = "left"; c.fillText("cm", 6, ry + 84); c.textAlign = "right"; c.fillStyle = "#5b6470"; c.fillText("règle graduée en mm", CW - 8, ry + 84);
  // repères de mesure
  if (ST.mk) ST.mk.pts.forEach((p, i) => { const x = p * CPX; c.strokeStyle = "#1d4ed8"; c.lineWidth = 3; c.setLineDash([10, 6]); c.beginPath(); c.moveTo(x, cy - 90); c.lineTo(x, ry + 36); c.stroke(); c.setLineDash([]); c.fillStyle = "#1d4ed8"; c.font = "bold 24px Arial"; c.textAlign = "center"; c.fillText(String(i + 1), x, cy - 100); c.fillText(fmt(p, 1), x, ry - 8); });
  if (ST.mk && ST.mk.pts.length === 2) { const [a, b] = ST.mk.pts.map((p) => p * CPX); c.strokeStyle = "#1d4ed8"; c.lineWidth = 2; c.beginPath(); c.moveTo(a, cy - 76); c.lineTo(b, cy - 76); c.stroke(); c.fillStyle = "rgba(255,255,255,.9)"; const t = "L = " + fmt(Math.abs(ST.mk.pts[1] - ST.mk.pts[0]), 1) + " mm"; c.font = "bold 30px Arial"; c.textAlign = "center"; const w = c.measureText(t).width + 18; c.fillRect((a + b) / 2 - w / 2, cy - 150, w, 40); c.fillStyle = "#1d4ed8"; c.fillText(t, (a + b) / 2, cy - 120); }
  c.fillStyle = "#5b6470"; c.font = "bold 20px Arial"; c.textAlign = "left"; c.fillText("ÉCRAN", 10, CH - 14);
  S.tex.needsUpdate = true;
}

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


function tick(dt) {
  dt = Math.max(0, dt || 0); // l'image de secours peut arriver avant l'image normale : jamais de pas négatif
  /*maj-positions*/ L.g.updateMatrixWorld(); // positions à jour, même sans nouvelle image
  /*legende-tick*/ try { legendTick(); } catch (e) { console.error(e); }
  /*liquide-vif*/ if (window.__LIQS) { for (const m of window.__LIQS) m.emissive.copy(m.color).multiplyScalar(0.45); if (!window.__liqRO) { window.__liqRO = 1; L.scene.traverse((o) => { if (o.material && window.__LIQS.includes(o.material) && o.renderOrder < 3.5) o.renderOrder = 3.5; }); } }
  if ($("#overlay").hidden === false) return;
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt);
  /*camera-suivi*/ if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q[0] && ST.q[0].obj && ST.q[0].obj.parent && !L.tw && !CAM_FIX.has(camFocus)) { const wp = new THREE.Vector3(); ST.q[0].obj.getWorldPosition(wp); wp.y -= 0.03; const d = wp.sub(L.ctl.target).multiplyScalar(Math.min(1, dt * 3)); L.ctl.target.add(d); L.cam.position.add(d); } if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); }
  // l'écran glisse sur le banc (0,3 m/s), le support et l'écran tournent vers leur consigne
  const f = window.__fast ? 50 : 1, moving = Math.abs(ST.DT - ST.D) > 1e-6;
  ST.D += clamp(ST.DT - ST.D, -0.3 * dt * f, 0.3 * dt * f); if (Math.abs(ST.DT - ST.D) < 2e-6) ST.D = ST.DT;
  ST.al += clamp(ST.alT - ST.al, -0.6 * dt * f, 0.6 * dt * f); if (Math.abs(ST.alT - ST.al) < 2e-4) ST.al = ST.alT;
  ST.be += clamp(ST.beT - ST.be, -0.6 * dt * f, 0.6 * dt * f); if (Math.abs(ST.beT - ST.be) < 2e-4) ST.be = ST.beT;
  place(); if (camFocus === "scr" || camFocus === "scrZ") X.fan.visible = false; // vue de face : l'éventail cacherait la figure
  if (moving && (camFocus === "rail" || camFocus === "top")) { const c = CAMS[camFocus](); L.cam.position.set(c.p[0], BENCH + c.p[1], c.p[2]); L.ctl.target.set(c.t[0], BENCH + c.t[1], c.t[2]); L.tw = null; }
  X.lzKey.position.y += ((ST.laser ? X.lzKeyY - 0.0035 : X.lzKeyY) - X.lzKey.position.y) * Math.min(1, dt * 14); // la touche ON s'enfonce
  { const on = ST.laser ? 0xff2a1a : 0x000000; if (X.lzLed.userData.on !== on) { X.lzLed.userData.on = on; X.lzLed.material.emissive.setHex(on); X.lzLed.material.color.setHex(on ? on : 0x3a1010); } }
  drawScreen();
  updGuide();
}
function placeLabels(now) {
  const box = $("#labels"), g = ST.cur, overlayUp = $("#overlay").hidden === false, showMain = g && ST.guide && !ST.demo && !overlayUp && !ST.mk;
  const proj = (v) => { v.project(L.cam); return v.z > 1 ? null : [((v.x + 1) / 2) * window.innerWidth, ((1 - v.y) / 2) * window.innerHeight]; };
  if (!showMain) box.innerHTML = "";
  else {
    if (!box.firstChild) box.innerHTML = '<div class="ring"></div><div class="chip"><span class="k"></span> <span class="v"></span></div>';
    const [ring, chip] = box.children, t = TOOLS[g.on], v = t ? t.anchor.clone() : null; if (t) t.obj.localToWorld(v); const p = v ? proj(v) : null;
    if (!p) ring.style.display = chip.style.display = "none";
    else { ring.style.display = chip.style.display = ""; ring.style.left = chip.style.left = p[0] + "px"; ring.style.top = chip.style.top = p[1] + "px"; chip.querySelector(".k").textContent = g.k; chip.querySelector(".v").textContent = g.v ? "· " + g.v : ""; }
  }
  // mesure de L en cours : les repères posés restent lisibles
  let cc = $("#cntChip"); if (!cc) { cc = document.createElement("div"); cc.id = "cntChip"; document.body.append(cc); }
  const sh = !!ST.mk && !overlayUp; cc.hidden = !sh;
  if (sh) { const p = ST.mk.pts, t = p.length === 2 ? "L = " + fmt(Math.abs(p[1] - p[0]), 1) + " mm (noté)" : "Mesure de L · repère " + (p.length + 1) + "/2 : clique au milieu d'une extinction" + (p.length ? " (repère 1 : " + fmt(p[0], 1) + " mm)" : ""); if (cc.textContent !== t) cc.textContent = t; }
}
function openPanel() {
  const s = cur(), deg = (r) => fmt((r * 180) / Math.PI, 0) + "°";
  const rows = [["Laser", ST.laser ? "allumé · λ affichée " + LAM0 + " nm" : "éteint"], ["Élément dans le faisceau", s.a ? "fente a = " + s.a + " µm" : s.fil ? "fil de diamètre inconnu" : "ouverture libre"],
    ["Support à fentes", ST.al > 0.01 ? "tourné de " + deg(ST.al) : "perpendiculaire au faisceau"], ["Écran", (ST.be > 0.01 ? "tourné de " + deg(ST.be) : "perpendiculaire au faisceau") + " · index à " + fmt((XF + ST.D - XR0) * 100, 1) + " cm sur le banc"],
    ["Fente sur le banc", "index à " + fmt((XF - XR0) * 100, 1) + " cm"], ["D noté", ST.Dread ? fmt(ST.Dread.val, 3) + " m" + (ST.Dread.kind === "zero" ? " (depuis le zéro du banc)" : "") : "—"],
    ["Mesures de L", Object.values(ST.rows).map((r) => (r.fil ? "fil" : r.a + " µm") + " : " + fmt(r.L, 1) + " mm").join(" · ") || "—"], ["Essai nº", String(ST.attempts)]];
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}

/* ------------------------------------------------------------ tableau : mesures notées seules, calculs par l'élève (2 chiffres après la virgule) */
const r2 = (x) => Math.round(x * 100) / 100;
const numIn = (txt) => { const v = String(txt).replace(/\s/g, "").replace(",", "."); return /^[-+]?\d*\.?\d+$/.test(v) ? parseFloat(v) : NaN; };
const pow10 = (v, w) => { if (!(v > 0) || !(w > 0)) return 0; const e = Math.log10(v / w), k = Math.round(e); return k && Math.abs(e - k) < 0.02 ? k : 0; }; // écart d'un facteur 10ᵏ : unités non converties
const slitRows = () => ["a50", "a70", "a100", "a150"].map((id) => ST.rows[id]).filter(Boolean);
const invA = (a) => r2(100 / a); // 1/a en 10⁴ m⁻¹ (a en µm)
function slope() { const p = slitRows().filter((r) => r.ansT != null); if (p.length < 3) return null; let sxy = 0, sxx = 0; for (const r of p) { const x = invA(r.a); sxy += x * r.ansT; sxx += x * x; } return sxy / sxx; } // pente de θ = f(1/a), droite par l'origine
function want(k) {
  if (k.startsWith("T:")) { const r = ST.rows[k.slice(2)]; return r ? [r2(r.L / (2 * r.D))] : null; }
  if (k === "lam") { const s = slope(); return s == null ? null : [r2(s * 100)]; }
  if (k === "D") { const r = ST.rows.fil; if (!r) return null; return [ST.ansLam, LAM0].filter((x) => x != null).map((lam) => r2((2 * lam * r.D) / r.L)); }
}
const tolOf = (k, w) => (k === "lam" ? 0.02 * w : k === "D" ? Math.max(0.011, 0.005 * w) : 0.011);
function checkAns(k, txt) {
  const w = want(k), v = numIn(txt), lab = k === "lam" ? "λ" : k === "D" ? "d" : "θ";
  if (!w) { toast("Il manque une mesure.", "bad"); return false; }
  if (isNaN(v)) { toast("Écris un nombre, par exemple " + fmt(w[0], 2) + ".", "bad"); return false; }
  const hit = w.find((x) => Math.abs(v - x) <= tolOf(k, x));
  const why = k === "lam" ? "graph" : k === "D" ? "dfil" : "theta";
  if (hit != null) {
    const val = r2(v);
    if (k === "lam") { ST.ansLam = val; log("good", "Pente de θ = f(1/a) : k = λ = " + fmt(val, 2) + " nm. Bravo !", why); }
    else if (k === "D") { ST.ansD = val; const r = ST.rows.fil, lamU = ST.ansLam != null && Math.abs(hit - r2((2 * ST.ansLam * r.D) / r.L)) < 1e-9 ? ST.ansLam : LAM0; log("good", "d = 2·λ·D / L = 2 × " + fmt(lamU, 2) + " nm × " + fmt(r.D, 3) + " m / " + fmt(r.L, 1) + " mm = " + fmt(val, 2) + " µm. Bravo !", why); }
    else { const r = ST.rows[k.slice(2)]; r.ansT = val; ST.ansLam = null; log("good", "θ = L / (2D) = " + fmt(r.L, 1) + " mm / (2 × " + fmt(r.D, 3) + " m) = " + fmt(val, 2) + " × 10⁻³ rad (a = " + r.a + " µm). Bravo !", why); }
    toast("Bravo ! " + lab + " = " + fmt(val, 2) + (k === "lam" ? " nm" : k === "D" ? " µm" : " × 10⁻³ rad"), "good"); renderTable(); return true;
  }
  const r = v / w[0];
  if (Math.abs(r - 2) < 0.04 || Math.abs(r - 0.5) < 0.01) { ST.halfCalc++; log("warn", lab + " refusé : " + String(txt).trim() + " (facteur 2 : L et L/2 confondus).", "factor2"); toast("Facteur 2 : θ correspond à la demi-largeur L/2 vue à la distance D.", "bad"); return false; }
  if (pow10(v, w[0])) { ST.unitErr++; log("warn", lab + " refusé : " + String(txt).trim() + " (écart d'un facteur 10" + ["⁻⁹", "⁻⁸", "⁻⁷", "⁻⁶", "⁻⁵", "⁻⁴", "⁻³", "⁻²", "⁻¹", "", "", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"][clamp(pow10(v, w[0]), -9, 9) + 9] + " : unités non converties).", "units"); toast(k === "lam" ? "Unités : écris λ en nm (pente en 10⁻⁷ m × 100)." : k === "D" ? "Unités : écris d en µm." : "Unités : θ en 10⁻³ rad (L en mm, D en m).", "bad"); return false; }
  if (k === "lam") ST.missL++; else if (k === "D") ST.missD++; else ST.missT++;
  log("warn", lab + " refusé : " + String(txt).trim() + ". Recalcule.", why); toast(k === "lam" ? "Valeur refusée : relis la pente sur la droite (à 2 % près)." : "Résultat faux, refusé : recalcule (2 chiffres après la virgule).", "bad"); return false;
}
function drawGraph() {
  const cv = $("#dgr"); if (!cv) return; const c = cv.getContext("2d"), W = cv.width, H = cv.height, p = slitRows().filter((r) => r.ansT != null), k = slope();
  const ox = 46, oy = H - 30, xm = 2.2, ym = Math.max(10, Math.ceil((Math.max(0, ...p.map((r) => r.ansT)) * 1.15) / 5) * 5), X0 = (x) => ox + (x / xm) * (W - ox - 12), Y0 = (y) => oy - (y / ym) * (oy - 10);
  c.fillStyle = "#f7f9fb"; c.fillRect(0, 0, W, H); c.strokeStyle = "#d5dde6"; c.lineWidth = 1; c.font = "12px Arial"; c.fillStyle = "#3c4652"; c.textAlign = "center";
  for (let x = 0; x <= xm + 1e-9; x += 0.2) { c.beginPath(); c.moveTo(X0(x), oy); c.lineTo(X0(x), 10); c.stroke(); if (Math.round(x * 10) % 4 === 0) c.fillText(fmt(x, 1), X0(x), oy + 14); }
  const sy = ym <= 20 ? 2 : 5; c.textAlign = "right"; for (let y = 0; y <= ym + 1e-9; y += sy / 2) { c.beginPath(); c.moveTo(ox, Y0(y)); c.lineTo(W - 12, Y0(y)); c.stroke(); if (Math.abs(y / sy - Math.round(y / sy)) < 1e-6) c.fillText(fmt(y, 0), ox - 4, Y0(y) + 4); }
  c.strokeStyle = "#1d2836"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(ox, 8); c.lineTo(ox, oy); c.lineTo(W - 8, oy); c.stroke();
  c.fillStyle = "#1d2836"; c.font = "bold 12px Arial"; c.textAlign = "left"; c.fillText("θ (10⁻³ rad)", ox + 4, 18); c.textAlign = "right"; c.fillText("1/a (10⁴ m⁻¹)", W - 12, oy - 6);
  if (k != null) { c.strokeStyle = "#1f7a4d"; c.lineWidth = 2; c.beginPath(); c.moveTo(X0(0), Y0(0)); const xe = Math.min(xm, (ym / k) * 0.98); c.lineTo(X0(xe), Y0(k * xe)); c.stroke(); }
  for (const r of p) { c.fillStyle = "#c0392b"; c.beginPath(); c.arc(X0(invA(r.a)), Y0(r.ansT), 4.5, 0, 7); c.fill(); }
  if (!p.length) { c.fillStyle = "#5b6470"; c.font = "12px Arial"; c.textAlign = "center"; c.fillText("Les points (1/a ; θ) apparaissent quand θ est calculé.", (ox + W) / 2, H / 2); }
}
function renderTable() {
  const box = $("#tbl"); if (!box || ST.lamR == null) return;
  const a = document.activeElement, keep = a && a.tagName === "INPUT" && box.contains(a) ? { k: a.dataset.k, v: a.value } : null;
  const au = (t, s) => `<td class="au">${t}${s ? "<small>" + s + "</small>" : ""}</td>`, na = '<td class="na">—</td>';
  const cell = (k, ans, ph, u) => (ans != null ? `<td class="ok">${fmt(ans, 2)} ${u}<small>✓ Bravo !</small></td>` : !want(k) ? na : `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-k="${k}" placeholder="${ph}"><button type="button" data-k="${k}" title="Valider">✓</button></td>`);
  const rows = slitRows(), F = ST.rows.fil;
  box.innerHTML = `<table class="mt st dt"><tr><th>a (µm)</th><th>1/a (10⁴ m⁻¹)</th><th>D (m)</th><th>L (mm)</th><th class="c">θ = L/(2D) (10⁻³ rad)</th></tr>
  ${rows.length ? rows.map((r) => `<tr>${au(String(r.a))}${au(fmt(invA(r.a), 2))}${au(fmt(r.D, 3))}${au(fmt(r.L, 1))}${cell("T:" + r.id, r.ansT, "θ", "")}</tr>`).join("") : `<tr><td colspan="5" class="na">Place une fente, puis mesure L sur l'écran.</td></tr>`}</table>
  <canvas id="dgr" width="380" height="170"></canvas>
  <table class="mt st"><tr><td class="c">λ = pente k de θ = f(1/a)</td>${cell("lam", ST.ansLam, "en nm", "nm")}</tr>
  <tr><th colspan="2">Fil de diamètre inconnu d</th></tr>
  <tr><td>D (m) · L (mm)</td>${F ? au(fmt(F.D, 3) + " m · " + fmt(F.L, 1) + " mm") : na}</tr>
  <tr><td class="c">d = 2·λ·D / L</td>${cell("D", ST.ansD, "en µm", "µm")}</tr></table>`;
  box.querySelectorAll("input").forEach((inp) => inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") submit(inp); }));
  box.querySelectorAll("td.in button").forEach((b) => (b.onclick = () => submit(b.previousElementSibling)));
  if (keep) { const inp = box.querySelector(`input[data-k="${keep.k}"]`); if (inp) { inp.value = keep.v; inp.focus(); } }
  drawGraph();
}
function submit(inp) { const k = inp.dataset.k; if (!inp.value.trim()) return; if (!checkAns(k, inp.value)) { inp.value = ""; const td = inp.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; inp.focus(); } }
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }

/* ------------------------------------------------------------ bilan */
function evaluate() {
  if (!Object.keys(ST.rows).length) { toast("Fais d'abord au moins une mesure de L.", "bad"); return; }
  /*fini*/ ST.fini = true; setTimeout(() => toast("Expérience finie : clique sur l'écran ou sur le support pour voir leur résultat légendé.", "good"), 1200);
  closeMark();
  const pts = [], calc = [], deg = (r) => fmt((r * 180) / Math.PI, 0) + "°";
  const grp = {}, add = (key, nm, txt) => { (grp[key] = grp[key] || { txt, n: [] }).n.push(nm); }; // une même erreur sur plusieurs mesures : une seule ligne
  for (const r of Object.values(ST.rows)) {
    const nm = r.fil ? "le fil" : "la fente de " + r.a + " µm";
    if (r.al > 0.02) add("al", nm, (ns) => "Fente non perpendiculaire au faisceau (support tourné de " + deg(r.al) + ") pour " + ns + " : largeur utile a·cos α, tache plus large d'environ " + fmt((1 / Math.cos(r.al) - 1) * 100, 0) + " %.");
    if (r.be > 0.02) add("be", nm, (ns) => "Écran tourné de " + deg(r.be) + " pour " + ns + " : tache étalée sur l'écran, L trop grande d'environ " + fmt((1 / Math.cos(r.be) - 1) * 100, 0) + " %.");
    if (r.Dk === "zero") add("Dz", nm, (ns) => "D mesuré depuis le zéro du banc (côté laser) pour " + ns + " : D noté " + fmt(r.D, 3) + " m au lieu de " + fmt(r.Dt, 3) + " m (fente → écran), θ et λ trop petits.");
    else if (r.stale) add("Dst", nm, (ns) => "L'écran a bougé après la mesure de D pour " + ns + " : D noté " + fmt(r.D, 3) + " m, D réel " + fmt(r.Dt, 3) + " m.");
    if (r.Dt < 0.8) add("Ds", nm, (ns) => "Écran à " + fmt(r.Dt, 2) + " m seulement pour " + ns + " : taches petites, 0,5 mm de lecture pèse lourd sur L (éloigner l'écran à 1 m ou plus).");
    if (r.kind === "half") pts.push("Avec " + nm + ", tu as mesuré du centre au bord de la tache (L/2 = " + fmt(r.L, 1) + " mm) au lieu de la largeur L ≈ " + fmt(r.Lt, 1) + " mm.");
    if (r.kind === "second") pts.push("Avec " + nm + ", tu as mesuré une tache secondaire (" + fmt(r.L, 1) + " mm) : la tache centrale mesure ≈ " + fmt(r.Lt, 1) + " mm.");
    if (r.kind === "wide") pts.push("Avec " + nm + ", tes repères englobent des taches secondaires : " + fmt(r.L, 1) + " mm au lieu de ≈ " + fmt(r.Lt, 1) + " mm.");
    if (r.kind === "impr") pts.push("Avec " + nm + ", repères mal placés : L = " + fmt(r.L, 1) + " mm au lieu de ≈ " + fmt(r.Lt, 1) + " mm (milieu des premières extinctions).");
  }
  pts.unshift(...Object.values(grp).map((g) => g.txt(g.n.join(", "))));
  if (ST.eye) pts.push("Sécurité : tu as regardé dans le faisceau du laser (" + ST.eye + " fois). On ne regarde jamais un laser, seulement l'écran.");
  if (ST.unitErr) pts.push(ST.unitErr + " résultat(s) refusé(s) pour des unités non converties (µm, mm, nm, m).");
  if (ST.halfCalc) pts.push(ST.halfCalc + " résultat(s) refusé(s) pour un facteur 2 : L et L/2 confondus (θ = L / (2D)).");
  if (ST.noSlit) calc.push("Mesure tentée sans fente (" + ST.noSlit + " fois) : pas de diffraction avec une ouverture large.");
  const nS = slitRows().length;
  if (nS < 3) calc.push("Seulement " + nS + " fente(s) mesurée(s) : il en faut au moins 3 pour tracer θ = f(1/a).");
  slitRows().forEach((r) => { if (r.ansT == null) calc.push("θ à calculer pour a = " + r.a + " µm."); });
  if (ST.ansLam != null) { if (Math.abs(ST.ansLam / ST.lamR - 1) > 0.05) pts.push("λ trouvée = " + fmt(ST.ansLam, 0) + " nm, loin de la longueur d'onde du laser (" + fmt(ST.lamR, 0) + " nm, écart " + fmt(Math.abs(ST.ansLam / ST.lamR - 1) * 100, 0) + " %)."); }
  else if (nS >= 3) calc.push("λ (pente de θ = f(1/a)) à déterminer.");
  if (!ST.rows.fil) calc.push("Diamètre du fil inconnu non mesuré.");
  else if (ST.ansD == null) calc.push("d = 2·λ·D / L à calculer.");
  else if (Math.abs(ST.ansD / ST.dFil - 1) > 0.08) pts.push("Diamètre du fil trouvé d = " + fmt(ST.ansD, 0) + " µm, au lieu de " + ST.dFil + " µm (écart " + fmt(Math.abs(ST.ansD / ST.dFil - 1) * 100, 0) + " %).");
  if (ST.missT + ST.missL + ST.missD) calc.push(ST.missT + ST.missL + ST.missD + " calcul(s) refusé(s) avant le bon.");
  const ok = !pts.length, o = $("#overlay"); o.hidden = false;
  const row = (a, b) => `<tr><td>${a}</td><td><b>${b}</b></td></tr>`;
  o.innerHTML = `<div class="card" style="max-width:860px"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · diffraction de la lumière</p><h1>${ok ? "Manipulations correctes : λ et d mesurés" : "Manipulations à revoir"}</h1>
  <table class="mt"><tr><th>Grandeur</th><th>Ta mesure · valeur réelle</th></tr>${slitRows().map((r) => row("a = " + r.a + " µm · D = " + fmt(r.D, 3) + " m", "L = " + fmt(r.L, 1) + " mm · θ = " + (r.ansT != null ? fmt(r.ansT, 2) : "?") + " × 10⁻³ rad (λ/a = " + fmt(ST.lamR / r.a, 2) + ")")).join("")}
  ${row("λ (pente de θ = f(1/a))", (ST.ansLam != null ? fmt(ST.ansLam, 2) + " nm" : "à déterminer") + " · laser : " + fmt(ST.lamR, 1) + " nm (affichée " + LAM0 + " nm)")}
  ${ST.rows.fil ? row("Fil : L = " + fmt(ST.rows.fil.L, 1) + " mm · D = " + fmt(ST.rows.fil.D, 3) + " m", "d = " + (ST.ansD != null ? fmt(ST.ansD, 2) + " µm" : "à calculer") + " · réel : " + ST.dFil + " µm") : ""}</table>
  ${calc.length ? "<p><b>Tableau :</b></p><ul>" + calc.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p><b>Tableau :</b> toutes les valeurs calculées sont justes. Bravo !</p>"}
  ${WHY.bilan}
  ${pts.length ? "<p><b>Ce qui a influencé les résultats :</b></p><ul>" + [...new Set(pts)].map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation relevée : laser jamais regardé, fente et écran perpendiculaires au faisceau, D mesurée de la fente à l'écran, largeur L prise entre les deux premières extinctions de la tache centrale, unités converties.</p>"}
  <div class="row"><button class="btn" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="again" type="button">Tout remettre en ordre</button></div></div>`;
  $("#look").onclick = () => { o.hidden = true; }; $("#again").onclick = () => { o.hidden = true; resetState(); setGuide(ST.guide); };
}

/* ------------------------------------------------------------ démonstration automatique (mêmes gestes que l'élève, attentes sur l'état réel) */
async function settle() { while (ST.demo && isBusy()) await demoTick(); }
async function demoPerp() { await settle(); if (ST.al > 0.01) { straighten("slit"); await settle(); await demoWait(0.6); } if (ST.be > 0.01) { straighten("screen"); await settle(); } }
async function demoFar() { for (let i = 0; i < 8 && ST.demo && ST.DT < 1.095; i++) { moveScreen(0.1); await settle(); await demoWait(0.3); } }
async function demoMeasure() { await settle(); startMark(); await demoWait(1); const h = Ls() / 2; markAt(-h); await demoWait(0.8); markAt(h); await demoWait(0.6); }
async function demoSlit(id) { const i = SLITS.findIndex((s) => s.id === id); setSlit(i); await settle(); await demoWait(1); await demoMeasure(); }
async function demoType(k, val) { $("#exao").hidden = false; ST.tblShown = true; renderTable(); const q = () => $(`#tbl input[data-k="${k}"]`); if (!q()) return; q().focus(); for (const ch of fmt(val, 2)) { const el = q(); if (!el || !ST.demo) return; el.value += ch; await demoWait(0.08); } await demoWait(0.4); if (q()) submit(q()); }
async function demoThetas() { for (const r of slitRows()) { if (r.ansT == null) await demoType("T:" + r.id, want("T:" + r.id)[0]); await demoWait(0.3); } }
const DEMO = [
  { k: "Laser", t: "On lit l'étiquette du laser (λ = 650 nm, classe 2), puis on l'allume. On ne regarde jamais le faisceau : seulement l'écran.", why: "laser", cam: "laser", run: () => doLaser(true), wait: 1 },
  { k: "Perpendiculaires", t: "Vu de dessus, on redresse ce qui est tourné : la fente et l'écran doivent être perpendiculaires au faisceau.", why: "perp", cam: "top", run: demoPerp, wait: 1 },
  { k: "Distance D", t: "On éloigne l'écran à un peu plus d'un mètre de la fente : la tache centrale sera plus large, donc mieux mesurée.", why: "D", cam: "wide", run: demoFar, wait: 1 },
  { k: "Mesure de D", t: "Sur le banc gradué, D = position de l'écran − position de la fente, au millimètre près.", why: "Dread", cam: "rail", run: () => readD("slit"), wait: 1.4 },
  { k: "Première fente", t: "On fait glisser la fente de largeur a = 50 µm dans le faisceau : la lumière s'étale sur l'écran, c'est la diffraction.", why: "slit", cam: "slit", run: () => setSlit(1), wait: 1.6 },
  { k: "Largeur L", t: "Sur l'écran, on place un repère au milieu de chaque première extinction : L est la largeur de la tache centrale.", why: "mark", cam: "scrZ", run: demoMeasure, wait: 1.2 },
  { k: "Deuxième fente", t: "Fente de 70 µm : la tache centrale est moins large. On mesure L de la même façon.", why: "slit", cam: "scrZ", run: () => demoSlit("a70"), wait: 1 },
  { k: "Troisième fente", t: "Fente de 100 µm : la tache se resserre encore. Plus a est petite, plus la diffraction est marquée.", why: "slit", cam: "scrZ", run: () => demoSlit("a100"), wait: 1 },
  { k: "θ = L / (2D)", t: "Dans le tableau, on calcule l'écart angulaire θ = L / (2D) pour chaque fente : L en mm et D en m donnent des 10⁻³ rad.", why: "theta", cam: "scr", run: demoThetas, wait: 1 },
  { k: "λ = pente", t: "Les points (1/a ; θ) sont alignés sur une droite passant par l'origine : sa pente k est la longueur d'onde λ.", why: "graph", cam: "scr", run: () => demoType("lam", want("lam")[0]), wait: 1.2 },
  { k: "Fil inconnu", t: "On remplace la fente par le fil de diamètre inconnu : même figure de diffraction. On mesure L.", why: "fil", cam: "scrZ", run: () => demoSlit("fil"), wait: 1 },
  { k: "d = 2λD / L", t: "On en déduit le diamètre du fil d = 2·λ·D / L : λ en nm, D en m et L en mm donnent d en µm.", why: "dfil", cam: "scr", run: () => demoType("D", want("D")[0]), wait: 1 },
  { k: "Bilan", t: "Bilan : la lumière est diffractée, c'est une onde ; θ = λ / a permet de mesurer λ ou le diamètre d'un fil.", why: "bilan", cam: "wide", run: evaluate, wait: 0.5 },
];
const demoTick = () => new Promise((r) => setTimeout(r, 100)).then(async () => { while (ST.demo && ST.demoPaused) await new Promise((r) => setTimeout(r, 100)); if (!ST.demo) throw DEMO_STOP; });
async function demoWait(s) { const t0 = performance.now(); while (ST.demo && ((performance.now() - t0) * demoMul() < s * 1000 || isBusy())) { await demoTick(); if (ST.demoSkip) { ST.demoSkip = false; break; } } if (!ST.demo) throw DEMO_STOP; }
/* ------------------------------------------------------------ démonstration pilotable (demande de l'enseignant, nov. 2026)
   « Vitesse » : ×1, ×2 ou ×4 (gestes et pauses de la démo). « Étape suivante » : l'étape en cours se termine en accéléré (×12)
   pour que la paillasse reste cohérente, puis la démo reprend normalement. « Continuer moi-même » : la démo s'arrête, la
   paillasse reste dans l'état où elle est et le guide reprend pour la suite. */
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
function stopDemo() { ST.demo = false; ST.demoPaused = false; setGuide(ST.guide); ST.demoFF = false; toast("Démo arrêtée : continue toi-même, la paillasse est dans l'état où la démo l'a laissée.", ""); }
$("#btnDemo").onclick = () => { if (ST.demo) stopDemo(); else runDemo(); };
$("#startDemo").onclick = runDemo;
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dQuit").onclick = stopDemo;
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); look("wide"); log("info", "Entrée au labo. Objectif : mesurer la longueur d'onde du laser par diffraction (θ = λ / a), puis le diamètre d'un fil.", "laser"); };
$("#reset").onclick = () => { resetState(); $("#panel").hidden = true; closeMenu(); toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); }; $("#btnTable").onclick = openTable;
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
window.addEventListener("keydown", (e) => { if (e.key === "Escape" && ST.mk) { closeMark(); toast("Mesure de L annulée."); } });
init3d(); resetState(); stepButtons(); cadrages(); demoButtons();
// vues de l'écran : face à la figure ; plus près pour poser les repères (encore plus près sur un écran bas, téléphone en paysage)
CAMS.scr = () => { const tb = !$("#exao").hidden, f = frameScreen(X.scrMesh, tb ? 0.58 : 0.44), s = tb ? 0.05 : 0; return { p: [f.p[0], f.p[1], f.p[2] + s], t: [f.t[0], f.t[1], f.t[2] + s] }; };
CAMS.scrZ = () => { const lo = window.innerHeight < 520, f = frameScreen(X.scrMesh, lo ? 0.2 : 0.3), s = !$("#exao").hidden ? (lo ? 0.012 : 0.03) : 0; return { p: [f.p[0], f.p[1], f.p[2] + s], t: [f.t[0], f.t[1], f.t[2] + s] }; };
/*legendes-diffraction*/ // légendes : on nomme le matériel et la figure ; les valeurs trouvées seulement après le bilan
{ const sp = (u, dy = 0) => () => gpos(X.scrMesh, [u / 1000, dy, 0.001]).toArray(), lzP = () => gpos(X.laser, [0, BY + 0.03, 0]).toArray(), slP = () => gpos(X.slitG, [0, BY + 0.04, 0]).toArray(), scP = () => gpos(X.scrG, [0, BY + SCH / 2, 0]).toArray();
  const elt = () => { const s = cur(); return s.a ? "fente a = " + s.a + " µm" : s.fil ? "fil de diamètre inconnu" : "ouverture libre"; };
  const resLam = () => (ST.ansLam != null ? "λ trouvée = " + fmt(ST.ansLam, 0) + " nm · laser : " + fmt(ST.lamR, 0) + " nm" : "λ non déterminée");
  LEGS.wide = [{ at: lzP, t: "Laser", m: "λ affichée " + LAM0 + " nm", c: "#d23a2a" }, { at: slP, t: "Support à fentes", m: elt, c: "#5d6670" }, { at: scP, t: "Écran", m: "à la distance D de la fente", c: "#1a6fc0" },
    { at: () => [XR0 + 0.35, 0.03, RZ + 0.04], t: "Banc d'optique gradué", m: "en mm", c: "#5d6670" }, { fin: true, at: () => gpos(X.scrG, [0, BY, 0]).toArray(), t: "Résultat", m: resLam, c: "#1f7a4d" }];
  LEGS.top = [{ at: slP, t: "Support à fentes", m: "fente ⟂ faisceau ?", c: "#5d6670" }, { at: scP, t: "Écran", m: "écran ⟂ faisceau ?", c: "#1a6fc0" }, { at: () => [XF + ST.D / 2, BY, RZ], t: "Faisceau diffracté", m: "s'élargit après la fente", c: "#d23a2a", on: () => ST.laser }];
  LEGS.slit = [{ at: () => gpos(X.slitG, [0.003, BY, 0]).toArray(), t: "Élément dans le faisceau", m: elt, c: "#d23a2a" }, { at: () => gpos(X.slitG, [0.003, BY - 0.033, 0.09]).toArray(), t: "Diapositive de fentes calibrées", m: "a en µm · fil de diamètre d", c: "#5d6670" },
    { fin: true, at: () => gpos(X.slitG, [0.003, BY + 0.03, 0]).toArray(), t: "Résultat", m: () => (ST.ansD != null ? "fil : d = " + fmt(ST.ansD, 0) + " µm (réel " + ST.dFil + " µm)" : resLam()), c: "#1f7a4d" }];
  const scrL = [{ at: sp(0), t: "Tache centrale", m: "la plus large et la plus lumineuse", c: "#d23a2a", on: () => ST.laser && !!aEff() }, { at: () => sp(0.75 * Ls())(), t: "Tache secondaire", m: "deux fois moins large", c: "#c07a10", on: () => ST.laser && !!aEff() && Ls() < 120 },
    { at: () => sp(-0.5 * Ls())(), t: "Extinctions", m: "zones sombres entre les taches", c: "#5d6670", on: () => ST.laser && !!aEff() && Ls() < 120 }, { at: sp(-60, -0.029), t: "Règle de l'écran", m: "graduée en mm", c: "#5d6670" },
    { fin: true, at: sp(0, 0.012), t: "Résultat", m: () => { const r = ST.rows[cur().id]; return r ? "L = " + fmt(r.L, 1) + " mm (attendu ≈ " + fmt(r.Li, 1) + " mm)" : resLam(); }, c: "#1f7a4d" }];
  LEGS.scr = scrL; LEGS.scrZ = scrL;
  LEGS.rail = [{ at: () => gpos(X.scrG, [0, 0.016, 0.037]).toArray(), t: "Index de l'écran", m: "position lue au mm", c: "#d23a2a" }, { fin: true, at: () => gpos(X.scrG, [0, 0.05, 0]).toArray(), t: "Distance D", m: () => (ST.Dread ? "D noté = " + fmt(ST.Dread.val, 3) + " m · fente → écran = " + fmt(ST.D, 3) + " m" : "—"), c: "#1f7a4d" }];
  LEGS.laser = [{ at: () => gpos(X.laser, [-0.012, BY, 0.024]).toArray(), t: "Étiquette du laser", m: "λ et classe de sécurité", c: "#d23a2a" }];
  RESVIEW.screen = RESVIEW.ruler = "scr"; RESVIEW.slit = "slit"; RESVIEW.laser = "wide"; RESVIEW.rail = "rail";
}
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, onClick, ST, evaluate, TOOLS, X, suggest, L, look, menuFor, openMenu, focusTool, closeMenu, resetState, NAMES, INFO, DEMO, doLaser, doEye, setSlit, straighten, tiltIt, moveScreen, readD, startMark, markAt, Ls, Lperp, checkAns, want, renderTable, runDemo, stopDemo, drawScreen, runQueue, slope };
/* pas de mains gantées (demande de l'enseignant, nov. 2026) */
