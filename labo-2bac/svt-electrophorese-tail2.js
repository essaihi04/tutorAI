/* ------------------------------------------------------------ dessus du gel (dessiné d'après l'état : puits, bandes, coloration) */
function mix(a, b, k) { return a.map((v, i) => Math.round(v + (b[i] - v) * k)); }
function drawGel() {
  const S = X.gtex, B = [0, 1, 2, 3].map(bandsOf);
  const key = [ST.stain.toFixed(2), ST.rinse.toFixed(2), B.map((l) => l.map((b) => b.d.toFixed(1) + b.a.toFixed(2)).join(",")).join("|"), ST.wells.map((w) => (w.s || "") + w.v + w.extra.join("") + w.spillIn.join("")).join("|"), ST.mig !== 0 ? 1 : 0, ST.drip ? ST.drip.i + ":" + (ST.drip.t / ST.drip.dur).toFixed(2) : ""].join("/");
  if (key === S.key) return; S.key = key;
  const c = S.ctx, W = 800, H = 700, px = (mm) => mm * 10, s = clamp(ST.stain, 0, 1), rn = clamp(ST.rinse, 0, 1);
  const bg = mix([223, 233, 238], [240, 160, 178], s * (1 - rn) * 0.85);
  c.fillStyle = `rgb(${bg})`; c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(255,255,255,.18)"; for (let i = 0; i < 40; i++) c.fillRect(Math.random() * W, Math.random() * H, 2, 2);
  c.font = "bold 34px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "rgba(60,70,80,.55)";
  LANES.forEach((z, i) => c.fillText(String(i + 1), px(2.4), px(z)));
  const dr = ST.drip && !ST.drip.done ? ST.drip : null, dk = dr ? clamp(dr.t / dr.dur, 0, 1) : 0;
  ST.wells.forEach((w, i) => { // puits (l'échantillon s'y dépose peu à peu, puis le quitte au début de la migration)
    const z = px(LANES[i]); c.fillStyle = "rgba(70,80,90,.75)"; c.fillRect(px(WELL) - 6, z - px(4), 12, px(8));
    const d0 = B[i].length ? Math.min(...B[i].map((b) => Math.abs(b.d))) : 0, left = ST.mig === 0 ? 1 : clamp(1 - d0 / 3.5, 0, 1); // l'échantillon sort du puits pendant les premiers millimètres
    if (w.s && left > 0) { c.fillStyle = `rgba(140,25,20,${(w.washed ? 0.35 : 0.9) * left})`; c.fillRect(px(WELL) - 5, z - px(3.6), 10, px(7.2)); }
    if (dr && dr.i === i && !w.s) { const h = px(7.2) * (0.25 + 0.75 * dk); c.fillStyle = `rgba(140,25,20,${0.35 + 0.55 * dk})`; c.fillRect(px(WELL) - 5, z - h / 2, 10, h); } // la goutte coule au fond du puits et l'emplit
  });
  B.forEach((lane, i) => lane.forEach((b) => { // traînée pâle entre le puits et la bande pendant que les hémoglobines avancent
    if (b.lost || ST.mig <= 0 || b.d < 1) return; const x0 = px(WELL), x1 = px(WELL + b.d), z = px(LANES[i]), g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, "rgba(140,30,25,0)"); g.addColorStop(1, `rgba(140,30,25,${0.1 * clamp(b.a, 0, 1) * (1 - rn)})`); c.fillStyle = g; c.fillRect(x0, z - px(3), x1 - x0, px(6));
  }));
  B.forEach((lane, i) => lane.forEach((b) => {
    if (b.lost || ST.mig === 0) return; const x = px(WELL + b.d), z = px(LANES[i]), wd = px(b.wd), a = clamp(b.a, 0, 1.3);
    const col = mix([128, 26, 20], [200, 14, 40], s), al = clamp((0.72 + 0.26 * s) * a, 0, 0.98); // l'hémoglobine est rouge : on voit les bandes avancer avant même la coloration
    const gr = c.createLinearGradient(x - wd, 0, x + wd, 0); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(0.32, `rgba(${col},${al})`); gr.addColorStop(0.68, `rgba(${col},${al})`); gr.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = gr; c.beginPath(); c.ellipse(x, z, wd, px(3.7), 0, 0, 7); c.fill();
  }));
  S.tex.needsUpdate = true;
}
function rebuildCables() {
  const k = [X.plugR, X.plugB].map((c) => c.position.toArray().map((v) => v.toFixed(4)).join(",")).join("|"); if (k === X.cabKey) return; X.cabKey = k;
  [[X.plugR, 0.035], [X.plugB, 0.075]].forEach(([p, dx], i) => { const a = gpos(X.gen, [dx, 0.04, 0.1]), e = gpos(p, [0, 0, 0.03]);
    tubeAlong(X.cab[i], [a, new THREE.Vector3(a.x, 0.02, a.z + 0.05), new THREE.Vector3((a.x + e.x) / 2, 0.005, Math.max(a.z, e.z) + 0.07), new THREE.Vector3(e.x, Math.max(0.005, e.y), e.z + 0.03), e], 0.0021); });
}

/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o));
  if (name === "gen") { I("⏻", ST.gen.on ? "Éteindre le générateur" : "Allumer le générateur", () => doGen(!ST.gen.on), { s: ST.gen.on ? "U = " + ST.gen.U + " V · " + clkM(ST.runT) : "U = " + ST.gen.U + " V" }); UOK.forEach((U) => { if (U !== ST.gen.U) I("🎚", "Régler la tension sur " + U + " V", () => setU(U)); }); }
  if (name === "cuve") {
    I("👁", "Regarder le gel de près", () => look(ST.gelAt === "tank" ? "gelv" : "cuve"));
    if (ST.gelAt === "tank" && !anyDep()) I("⬆", "Ressortir le gel de la cuve", gelHome);
    if (ST.gelAt === "home") { I("⬇", "Placer le gel, puits côté borne noire (−)", () => placeGel(false)); I("⬇", "Placer le gel, puits côté borne rouge (+)", () => placeGel(true), { d: true }); }
  }
  if (name === "tampon") I("⏬", "Verser le tampon dans la cuve (maintenir)", () => autoBuf(300), { hold: true, start: startBuf, stop: stopBuf, on: () => !!(ST.bFlow && ST.bFlow.on), s: "≈ 30 mL/s · cuve : " + Math.round(ST.vBuf) + " mL (MIN 250, MAX 400)" });
  if (name === "lid") I(ST.lid ? "⬆" : "⬇", ST.lid ? "Enlever le couvercle" : "Poser le couvercle sur la cuve", () => doLid(!ST.lid));
  if (name === "fils") {
    if (ST.leads !== "ok") I("🔌", "Brancher : rouge sur la borne rouge (+), noir sur la borne noire (−)", () => doLeads("ok"));
    if (ST.leads !== "rev") I("🔀", "Brancher les fils croisés (rouge sur la borne noire)", () => doLeads("rev"), { d: true });
    if (ST.leads) I("✖", "Débrancher les fils", () => doLeads(null));
  }
  if (name === "gel") {
    if (ST.gelAt === "home") { I("⬇", "Placer le gel dans la cuve, puits côté borne noire (−, cathode)", () => placeGel(false)); I("⬇", "Placer le gel dans la cuve, puits côté borne rouge (+, anode)", () => placeGel(true), { d: true }); }
    if (ST.gelAt === "tank") {
      I("👁", "Regarder le gel de près", () => look("gelv"));
      if (ST.runT > 0 || anyDep()) { I("🎨", "Sortir le gel et le plonger dans le colorant", gelToBac); I("⬜", "Sortir le gel et le poser sur la plaque (sans colorer)", gelToPlate, { d: true }); }
      else I("⬆", "Ressortir le gel de la cuve", gelHome);
    }
    if (ST.gelAt === "bac") I("⬜", "Sortir le gel du colorant et le poser sur la plaque blanche", gelToPlate, { s: "coloration : " + Math.round(ST.stain * 100) + " %", d: ST.stain < 0.8 });
    if (ST.gelAt === "plate") I("👁", "Regarder le gel de près", () => look("plaque"));
  }
  if (name === "pip" || name === "cones" || name === "poub") {
    if (name === "pip") VOLS.forEach((v) => { if (v !== ST.pip.vol) I("🎚", "Régler la micropipette sur " + v + " µL", () => setVol(v), { d: v > WCAP }); });
    if (!ST.pip.tip && name !== "poub") I("📌", "Mettre un cône neuf", newTip);
    if (ST.pip.tip && name !== "cones") I("🗑", "Jeter le cône à la poubelle à cônes", ejectTip, { s: ST.pip.tip === "new" ? "cône neuf" : "a servi pour l'échantillon " + SAMP[ST.pip.tip].n });
  }
  if ((name === "pip" || name[0] === "t" && SAMP[name.slice(1)]) && ST.wells.some((w) => !w.s)) I("💧", "Déposer les 4 échantillons (2 µL, un cône neuf pour chacun)", depositAll, { s: "1 sain · 2 malade · 3 porteur · 4 X" });
  const tk = name[0] === "t" && SAMP[name.slice(1)] ? name.slice(1) : null;
  if (tk) ST.wells.forEach((w, i) => I("💧", "Déposer " + ST.pip.vol + " µL dans le puits " + (i + 1), () => deposit(tk, i), { d: !!w.s || ST.pip.vol > WCAP || (ST.pip.tip && !tipFor(tk)), s: w.s ? "contient déjà l'échantillon " + SAMP[w.s].n : !ST.pip.tip ? "il faut un cône neuf" : !tipFor(tk) ? "cône de l'échantillon " + SAMP[ST.pip.tip].n : "puits vide" }));
  if (name === "ponceau") I("⤵", "Verser le rouge Ponceau dans le bac (60 mL)", pourPonceau);
  if (name === "bac") {
    if (ST.vBac < 20) I("⤵", "Verser le rouge Ponceau dans le bac (60 mL)", pourPonceau);
    if (ST.gelAt === "tank" && ST.vBac >= 20) I("🎨", "Plonger le gel dans le colorant", gelToBac);
    if (ST.gelAt === "bac") I("⬜", "Sortir le gel et le poser sur la plaque blanche", gelToPlate, { s: "coloration : " + Math.round(ST.stain * 100) + " %" });
    I("👁", "Regarder le bac", () => look("bac"));
  }
  if (name === "pissette") I("💦", "Rincer le gel à l'eau distillée", doRinse);
  if (name === "plaque") { I("👁", "Regarder le gel sur la plaque", () => look("plaque")); if (ST.gelAt === "bac") I("⬜", "Poser le gel sur la plaque blanche", gelToPlate); I("📋", "Voir le tableau des mesures", () => { showTable(); $("#exao").hidden = false; }); }
  if (name === "regle") { I("📏", "Mesurer chaque bande depuis la ligne des puits", () => measure("puits")); I("📏", "Mesurer chaque bande depuis le bord du gel", () => measure("bord"), { d: true }); }
  return items;
}
const NAMES = { gen: "Générateur de courant continu", cuve: "Cuve d'électrophorèse", lid: "Couvercle de la cuve", fils: "Fils de connexion", tampon: "Tampon pH 8,6", gel: "Gel d'agarose", pip: "Micropipette", cones: "Boîte de cônes", poub: "Poubelle à cônes",
  tA: "Échantillon 1 : personne saine", tS: "Échantillon 2 : personne malade", tAS: "Échantillon 3 : personne porteuse", tX: "Échantillon 4 : inconnu X", ponceau: "Rouge Ponceau S", bac: "Bac de coloration", pissette: "Pissette d'eau distillée", plaque: "Plaque de lecture", regle: "Règle graduée" };
const INFO = {
  gen: "<b>Générateur de courant continu</b> : impose 100 ou 150 V entre les électrodes ; l'ampèremètre montre si le courant passe.",
  cuve: "<b>Cuve d'électrophorèse</b> : borne noire = cathode (−), borne rouge = anode (+). Les hémoglobines, chargées négativement à pH 8,6, vont vers l'anode.",
  lid: "<b>Couvercle</b> : se pose avant la mise sous tension (sécurité).", fils: "<b>Fils</b> du générateur : rouge = borne +, noir = borne −.",
  tampon: "<b>Tampon pH 8,6</b> : conduit le courant et donne aux hémoglobines une charge négative.",
  gel: "<b>Gel d'agarose</b> : 4 puits alignés à 6 mm d'un bord ; les protéines y migrent sous l'effet du champ électrique.",
  pip: "<b>Micropipette</b> : prélève un petit volume réglé (en µL) ; un cône neuf par échantillon.", cones: "<b>Cônes</b> à usage unique pour la micropipette.", poub: "<b>Poubelle à cônes</b> usagés.",
  tA: "<b>Hémoglobine d'une personne saine</b> (allèles HbA//HbA).", tS: "<b>Hémoglobine d'une personne malade</b> de drépanocytose (HbS//HbS).", tAS: "<b>Hémoglobine d'une personne porteuse</b> des deux allèles (HbA//HbS).", tX: "<b>Échantillon inconnu X</b> : son génotype est à trouver.",
  ponceau: "<b>Rouge Ponceau S</b> : colorant des protéines, rend les bandes d'hémoglobine bien visibles.", bac: "<b>Bac de coloration</b> : on y plonge le gel dans le colorant.",
  pissette: "<b>Eau distillée</b> : rince le colorant non fixé.", plaque: "<b>Plaque blanche</b> : fond clair pour lire et mesurer les bandes.", regle: "<b>Règle graduée en mm</b> : distance de chaque bande depuis la ligne des puits.",
};
const HELP_KEY = { gen: 0, cuve: 1, lid: 1, fils: 1, tampon: 2, gel: 2, pip: 3, cones: 3, poub: 3, tA: 4, tS: 4, tAS: 4, tX: 4, ponceau: 5, bac: 5, pissette: 5, plaque: 5, regle: 5 };
const resolveName = (n) => n;
function showTip(name, x, y) {
  let t = $("#tip"); if (!t) { t = document.createElement("div"); t.id = "tip"; t.className = "tip"; document.body.append(t); }
  if (!name || !INFO[name] || !$("#menu").hidden || $("#overlay").hidden === false) { t.hidden = true; return; }
  if (t.dataset.n !== name) { t.dataset.n = name; t.innerHTML = INFO[name]; }
  t.hidden = false; const r = t.getBoundingClientRect(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  t.style.left = lim(x + 16, 8, window.innerWidth - r.width - 8) + "px"; t.style.top = lim(y + 18, 8, window.innerHeight - r.height - 8) + "px";
}
function closeMenu() { $("#menu").hidden = true; }
function openMenu(name, x, y) {
  name = resolveName(name); const items = menuFor(name); if (!items.length) return;
  if (items.length === 1 && !items[0].hold) { closeMenu(); stepFollow(name); items[0].run(); return; }
  const m = $("#menu"); m.innerHTML = `<div class="mh"><span>${NAMES[name] || name}</span><button type="button" class="mq">? aide</button></div>${INFO[name] ? `<div class="minfo">${INFO[name]}</div>` : ""}`;
  m.querySelector(".mq").onclick = () => { closeMenu(); openPanel(); const d = $("#toolHelp").children[HELP_KEY[name]]; if (d) { d.open = true; d.scrollIntoView({ block: "center" }); } };
  for (const it of items) {
    const b = document.createElement("button"); b.type = "button"; b.className = "mi" + (it.hold ? " hold" : "") + (it.d ? " danger" : ""); b.innerHTML = `<span class="ic">${it.ic}</span><span>${it.t}</span>${it.s ? "<small>" + it.s + "</small>" : ""}`;
    if (it.hold) { const st = it.start, sp = it.stop, on = it.on; b.addEventListener("pointerdown", (e) => { e.preventDefault(); stepFollow(name); st(); }); const stop = () => { if (on()) { sp(); closeMenu(); } }; b.addEventListener("pointerup", stop); b.addEventListener("pointerleave", stop); b.addEventListener("pointercancel", stop); }
    else b.onclick = () => { closeMenu(); stepFollow(name); it.run(); };
    m.append(b);
  }
  m.style.maxHeight = window.innerHeight - 16 + "px"; m.style.overflowY = "auto";
  m.hidden = false; const r = m.getBoundingClientRect(); m.style.left = clamp(x + 12, 8, window.innerWidth - r.width - 8) + "px"; m.style.top = clamp(y - 20, 8, window.innerHeight - r.height - 8) + "px";
}
function onClick(name, x, y) { /*resultat-clic*/ if (name && ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && camFocus !== RESVIEW[name]) { focusTool(name); return; } /* expérience finie : 1er clic = résultat légendé, 2e clic = menu */ if (!name) return; focusTool(name); openMenu(name, x || window.innerWidth / 2, y || window.innerHeight / 2); }
/* ------------------------------------------------------------ rendu, caméra, souris */
const L = {};
/* ------------------------------------------------------------ rendu à la demande (performance)
   L'image n'est redessinée que si quelque chose a changé à l'écran : caméra, taille de la fenêtre, position ou visibilité
   d'un objet, couleur, opacité ou texture d'un matériau (afficheurs, écran de l'oscilloscope), géométrie modifiée (câbles).
   L'ombre portée n'est recalculée que si un objet qui projette une ombre a bougé ou changé de visibilité.
   Paillasse immobile : le processeur graphique ne travaille plus ; une image de sécurité part toutes les 1,5 s. */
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
  const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: !!window.__shots });
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; el.append(R.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xd9dee4); const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(envScene(), 0.04).texture; pm.dispose();
  const cam = new THREE.PerspectiveCamera(40, 1.6, 0.02, 40); cam.position.set(0.0, BENCH + 0.75, 1.4);
  const ctl = new THREE.OrbitControls(cam, R.domElement); Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, minDistance: 0.12, maxDistance: 2.8, maxPolarAngle: Math.PI * 0.48, enablePan: true, screenSpacePanning: true, panSpeed: 0.5, rotateSpeed: 0.6 }); ctl.target.set(0, BENCH + 0.1, -0.1);
  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x6f6b66, 0.55));
  const sun = new THREE.DirectionalLight(0xfff3e4, 1.25); sun.position.set(1.8, 4.4, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.2, bottom: -1.2, near: 1, far: 9 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.012; sun.shadow.radius = 4; sun.target.position.set(0, BENCH, -0.2); scene.add(sun, sun.target);
  const back = new THREE.DirectionalLight(0xdbe7ff, 0.35); back.position.set(0, 2.6, -3); scene.add(back);
  initMats(); buildRoom(scene); const g = new THREE.Group(); g.position.set(0, BENCH, 0); scene.add(g); buildBench(g); linColors(scene); g.updateMatrixWorld(true);
  Object.assign(L, { R, scene, cam, ctl, el, g, tw: null, ray: new THREE.Raycaster(), ptr: new THREE.Vector2() });
  const fit = () => { R.setSize(window.innerWidth, window.innerHeight, false); cam.aspect = window.innerWidth / window.innerHeight; cam.updateProjectionMatrix(); L.vsK = ""; }; window.addEventListener("resize", fit); fit();
  let down = null; const pick = (ev) => { L.ptr.set((ev.clientX / window.innerWidth) * 2 - 1, -(ev.clientY / window.innerHeight) * 2 + 1); L.ray.setFromCamera(L.ptr, cam); for (const h of L.ray.intersectObjects(g.children, true)) { let o = h.object, vis = true; while (o) { if (o.visible === false) { vis = false; break; } o = o.parent; } if (!vis) continue; if (h.object.userData.tool) return h.object.userData.tool; } return null; };
  L.pick = pick;
  R.domElement.addEventListener("pointerdown", (ev) => { closeMenu(); showTip(null); down = { x: ev.clientX, y: ev.clientY, t: performance.now() }; });
  R.domElement.addEventListener("pointermove", (ev) => { if (down) return; const n = resolveName(pick(ev)); el.classList.toggle("hot", !!n); showTip(n, ev.clientX, ev.clientY); });
  R.domElement.addEventListener("pointerleave", () => showTip(null));
  const up = (ev) => { if (!down) return; const short = Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 8 && performance.now() - down.t < 400; if (short) onClick(pick(ev), ev.clientX, ev.clientY); down = null; };
  R.domElement.addEventListener("pointerup", up); R.domElement.addEventListener("pointercancel", () => { down = null; });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeMenu(); $("#exao").hidden = true; } });
  R.domElement.addEventListener("dblclick", () => { if (ST.cur && ST.cur.cam) look(ST.cur.cam); });
  let pend = false; const raf = (f) => { if (pend) return; pend = true; requestAnimationFrame((t) => { pend = false; f(t); }); };
  let prev = performance.now(); const loop = (now) => { raf(loop); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; tick(dt * demoMul()); ctl.update(); if (aRedessiner(R, scene, cam)) R.render(scene, cam); placeLabels(now); }; raf(loop); setInterval(() => { if (performance.now() - prev > 250) loop(performance.now()); }, 120);
}
function focusCam(c) { if (!c) return; const p1 = new THREE.Vector3(c.p[0], BENCH + c.p[1], c.p[2]), q1 = new THREE.Vector3(c.t[0], BENCH + c.t[1], c.t[2]); if (L.cam.position.distanceTo(p1) < 0.01 && L.ctl.target.distanceTo(q1) < 0.01) return; L.tw = { t0: performance.now(), p0: L.cam.position.clone(), p1, q0: L.ctl.target.clone(), q1 }; }


function tick(dt) {
  /*maj-positions*/ L.g.updateMatrixWorld(); // positions à jour pour les câbles et les filets, même sans nouvelle image
  /*legende-tick*/ try { legendTick(); } catch (e) { console.error(e); }
  /*liquide-vif*/ if (window.__LIQS) { for (const m of window.__LIQS) m.emissive.copy(m.color).multiplyScalar(0.45); }
  if ($("#overlay").hidden === false) return;
  ST.clk += dt;
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt * (ST.quick ? 2.2 : 1)); // dépôts enchaînés d'un clic : gestes plus rapides
  /*camera-suivi*/ if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); } // fin du geste : la caméra revient sur la vue de l'action en cours
  const fast = window.__fast ? 20 : 1;
  // versement maintenu du tampon dans la cuve
  if (ST.bFlow) { const F = ST.bFlow, b = X.tb, pour = F.ready && (F.on || F.short > 0);
    if (!F.on && F.short > 0) F.short -= dt;
    if (pour) { F.k = Math.min(1, F.k + dt * 2.2); const room = VFULL - ST.vBuf;
      if (room <= 0 || ST.vTb <= 0) { F.on = false; F.short = 0; F.idle = 0.6; L.ctl.enabled = true; toast(room <= 0 ? "La cuve est pleine : le tampon arrive au bord." : "Le flacon de tampon est vide."); }
      else { const dv = Math.min(room, ST.vTb, 30 * fast * F.k * dt * (0.9 + Math.random() * 0.2)); ST.vBuf += dv; ST.vTb -= dv;
        if (ST.gelAt === "tank" && ST.vBuf >= VGEL) ST.wells.forEach((w, i) => { if (w.s && w.dry && !w.washed) { w.washed = true; once("wash" + i, "bad", "Le tampon arrive sur le gel après le dépôt : l'échantillon du puits " + (i + 1) + " est chassé hors du puits.", "wash"); } }); }
      const A = gpos(b, [0, TBH, 0]); arcPour(X.arcB, A, new THREE.Vector3(A.x - 0.008, hBuf(ST.vBuf), A.z), 0.0024 + 0.0018 * F.k, 0.12); }
    else { X.arcB.visible = false; F.k = 0; }
    if (!F.on && !(F.short > 0) && F.ready && !F.back) { F.idle -= dt; if (F.idle <= 0 && !ST.q.length) { F.back = true; X.arcB.visible = false; X.tbNeck.visible = false; if (ST.vBuf - F.V0 > 1) bufAdded(F.V0);
      go(b, [{ to: () => [TB.x, 0.3, TB.z + 0.04], rot: [0, 0, 0], dur: 0.7, up: 0 }, Object.assign(homeOf("tampon"), { dur: 0.9, up: 0.03, at: () => { ST.bFlow = null; capOn(b.userData.cap); } })]); } }
    if (!F.on && !F.ready && !ST.q.length) { F.ready = true; F.idle = 0; }
  }
  // rouge Ponceau versé dans le bac (60 mL, arrêt automatique)
  if (ST.pFlow) { const F = ST.pFlow, b = X.po;
    if (F.ready && !F.back) { F.k = Math.min(1, F.k + dt * 2.5); const dv = Math.min(60 - F.V, 22 * fast * F.k * dt); F.V += dv; ST.vBac += dv; ST.vPo -= dv;
      const A = gpos(b, [0, POH, 0]); arcPour(X.arcP, A, new THREE.Vector3(A.x + 0.008, 0.004 + ST.vBac * 1e-6 / 0.0112, A.z), 0.0022 + 0.0012 * F.k, 0.12);
      if (F.V >= 59.99) { F.back = true; X.arcP.visible = false; X.poNeck.visible = false; log("good", "Rouge Ponceau versé dans le bac de coloration (60 mL).", "ponceau");
        go(b, [{ to: () => [PO.x, 0.26, PO.z + 0.03], rot: [0, 0, 0], dur: 0.7, up: 0 }, Object.assign(homeOf("ponceau"), { dur: 0.9, up: 0.03, at: () => { ST.pFlow = null; capOn(b.userData.cap); } })]); } }
  }
  // dépôt : le contenu du cône descend dans le puits
  if (ST.drip) { const D = ST.drip; D.t += dt * fast * (ST.quick ? 2 : 1); const k = Math.min(1, D.t / D.dur), A = gpos(X.pip, [0, 0.0005, 0]);
    X.tipLiq.scale.y = Math.max(0.05, (1 - k) * (ST.pip.load && ST.pip.load.v > WCAP ? 2.2 : 1)); arcPour(X.arcS, A, new THREE.Vector3(A.x, A.y - 0.0045, A.z), 0.0009 * (1 - 0.5 * k), 0.5);
    const f = (D.t * 2.2) % 1, dp = X.dropS; dp.visible = k < 0.95; dp.position.set(A.x, A.y - 0.0005 - f * 0.004, A.z); dp.scale.setScalar(0.6 + 0.4 * (1 - f)); // gouttes rouges qui tombent au fond du puits
    if (k >= 1) { ST.drip = null; X.arcS.visible = false; dp.visible = false; applyDeposit(D.i); pipHome(); } }
  // rinçage à la pissette
  if (ST.rFlow) { const R = ST.rFlow; R.t += dt * fast; ST.rinse = Math.min(1, ST.rinse + (dt * fast) / 2.2);
    arcPour(X.arcW, gpos(X.pis, [0.04, 0.2, 0]), gpos(X.gel, [lx(30 + 20 * Math.sin(R.t * 3)), GT, lz(35)]), 0.0014, 0.25, new THREE.Vector3(0, 0.6, 0));
    if (R.t >= R.dur) { ST.rFlow = null; X.arcW.visible = false; log("good", "Gel rincé à l'eau distillée : fond décoloré, bandes rouges.", "rincage"); const ps = X.pis; go(ps, [{ to: [PIS.x, 0.2, PIS.z], rot: [0, 0, 0], dur: 1.2, up: 0.03 }, Object.assign(homeOf("pissette"), { dur: 0.6, up: 0 })]); } }
  // migration (temps accéléré ×60 quand le générateur est allumé)
  const I = current(), dMin = (dt * ACC * fast) / 60;
  if (ST.gen.on) {
    ST.runT += dMin; if (I > 0) ST.runI += dMin; else { ST.noCurT += dMin; if (ST.noCurT > 1) once("noCur", "bad", "L'ampèremètre indique 0 mA : aucun courant ne passe" + (ST.vBuf < VDRY ? " (pas assez de tampon)." : !ST.leads ? " (fils débranchés)." : "."), ST.vBuf < VDRY ? "noBuf" : "noCur"); }
    if (I > 0 && ST.gelAt === "tank") { ST.mig += sField() * ST.gen.U * migF() * dMin; if (ST.vBuf < VGEL) ST.lowRun = true; if (ST.vBuf > VMAX) ST.highRun = true; }
    if (!ST.lid) ST.lidOffRun = true;
    if (ST.mig < 0) once("back", "bad", "Les hémoglobines partent des puits vers le bord le plus proche du gel : elles vont sortir du gel.", ST.leads === "rev" ? "leadsRev" : "gelRev");
    if (ST.mig > 0 && bandsOf(0).concat(bandsOf(1), bandsOf(2), bandsOf(3)).some((b) => b.d > GELMM - WELL - 0.4)) once("long", "bad", "Une bande atteint le bout du gel et passe dans le tampon.", "long");
  }
  if (ST.gelAt === "bac") ST.stain = Math.min(1, ST.stain + dMin_s(dt, fast) / 5);
  drawGel();
  // bulles de gaz sur les électrodes quand le courant passe
  const bOn = I > 0, hb = hBuf(ST.vBuf) - 0.002; X.bub.forEach((b, i) => { b.visible = bOn && hb > 0.012; if (!b.visible) return; const u = b.userData; u.ph = (u.ph + dt * fast * (0.6 + (i % 5) * 0.12)) % 1; b.position.y = 0.0095 + u.ph * (hb - 0.0095); b.position.x = u.x0 + Math.sin(u.ph * 9 + i) * 0.0008; b.scale.setScalar(0.7 + 0.6 * u.ph); });
  // niveaux, afficheurs, boutons
  X.buf.visible = ST.vBuf > 1; if (X.buf.visible) { const h = hBuf(ST.vBuf) - CF; X.buf.scale.y = h; X.buf.position.y = CF + h / 2; }
  X.tbLiq.scale.y = Math.max(0.002, (ST.vTb / 500) * 0.13); X.tbLiq.position.y = 0.006 + X.tbLiq.scale.y / 2;
  X.poLiq.scale.y = Math.max(0.002, (ST.vPo / 250) * 0.095); X.poLiq.position.y = 0.006 + X.poLiq.scale.y / 2;
  X.bacLiq.visible = ST.vBac > 1; if (X.bacLiq.visible) { const h = (ST.vBac * 1e-6) / 0.0112; X.bacLiq.scale.y = h; X.bacLiq.position.y = 0.004 + h / 2; }
  X.uLcd.set(ST.gen.on ? String(ST.gen.U) : "", ST.gen.on ? "V" : ""); X.iLcd.set(ST.gen.on ? fmt(I, 0) : "", ST.gen.on ? "mA" : ""); X.tLcd.set(ST.runT > 0 ? String(Math.floor(ST.runT)).padStart(2, "0") + ":" + String(Math.floor((ST.runT % 1) * 60)).padStart(2, "0") : "00:00", "min");
  X.genLed.material.emissive.setHex(ST.gen.on ? 0x22ff55 : 0x000000); X.vLcd.set(String(ST.pip.vol), "µL");
  X.kU.rotation.y += (-(UOK.indexOf(ST.gen.U) - 0.5) * 0.9 - X.kU.rotation.y) * Math.min(1, dt * 8);
  rebuildCables();
  viewShift();
  updGuide();
}
const dMin_s = (dt, fast) => (dt * ACC * fast) / 60;
function viewShift() { // le guide (ou la démo) couvre la gauche de l'écran : la vue est décalée pour centrer la paillasse dans la partie libre
  const e = !$("#instr").hidden ? $("#instr") : !$("#demo").hidden ? $("#demo") : null, W = window.innerWidth, H = window.innerHeight;
  const r = e && e.offsetWidth && e.offsetWidth < W * 0.6 ? e.getBoundingClientRect() : null, dx = r ? Math.round(r.right / 2) : 0, k = dx + "|" + W + "|" + H;
  if (k === L.vsK) return; L.vsK = k; if (dx) L.cam.setViewOffset(W, H, -dx, 0, W, H); else L.cam.clearViewOffset();
}
function placeLabels() {
  const box = $("#labels"), g = ST.cur, overlayUp = $("#overlay").hidden === false, showMain = g && ST.guide && !ST.demo && !overlayUp;
  const proj = (v) => { v.project(L.cam); return v.z > 1 ? null : [((v.x + 1) / 2) * window.innerWidth, ((1 - v.y) / 2) * window.innerHeight]; };
  if (!showMain) { box.innerHTML = ""; return; }
  if (!box.firstChild) box.innerHTML = '<div class="ring"></div><div class="chip"><span class="k"></span> <span class="v"></span></div>';
  const [ring, chip] = box.children, t = TOOLS[g.on], v = t ? t.anchor.clone() : null; if (t) t.obj.localToWorld(v); const p = v ? proj(v) : null;
  if (!p) ring.style.display = chip.style.display = "none";
  else { ring.style.display = chip.style.display = ""; ring.style.left = chip.style.left = p[0] + "px"; ring.style.top = chip.style.top = p[1] + "px"; chip.querySelector(".k").textContent = g.k; chip.querySelector(".v").textContent = g.v ? "· " + g.v : ""; }
}
function openPanel() {
  const I = current(), rows = [["Tampon dans la cuve", Math.round(ST.vBuf) + " mL (MIN 250, MAX 400)"], ["Gel", { home: "sur son plateau", tank: "dans la cuve, puits côté " + (ST.gelRev ? "borne rouge (+)" : "borne noire (−)"), bac: "dans le colorant (" + Math.round(ST.stain * 100) + " %)", plate: "sur la plaque blanche" }[ST.gelAt]],
    ["Puits", ST.wells.map((w, i) => (i + 1) + " : " + (w.s ? SAMP[w.s].n + (w.extra.length ? "+" : "") + " (" + w.v + " µL)" : "vide")).join(" · ")], ["Micropipette", ST.pip.vol + " µL · " + (ST.pip.tip ? (ST.pip.tip === "new" ? "cône neuf" : "cône de l'échantillon " + SAMP[ST.pip.tip].n) : "sans cône")],
    ["Couvercle", ST.lid ? "posé" : "enlevé"], ["Fils", ST.leads === "ok" ? "rouge sur +, noir sur −" : ST.leads === "rev" ? "croisés" : "débranchés"], ["Générateur", ST.gen.on ? "allumé, " + ST.gen.U + " V, " + fmt(I, 0) + " mA" : "éteint (" + ST.gen.U + " V)"],
    ["Durée de migration", clkM(ST.runT)], ["Rinçage", ST.rinse > 0.9 ? "fait" : "non"], ["Essai nº", String(ST.attempts)]];
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}

/* ------------------------------------------------------------ tableau des mesures : distances lues (automatiques), exploitation par l'élève */
const mainBand = (i) => { const l = ST.meas && ST.meas.lanes[i]; if (!l || !l.length) return null; return l.slice().sort((a, b) => b.a - a.a)[0]; };
const want = { r: () => { const a = mainBand(0), s = mainBand(1); return a && s && a.v > 0 ? r2(s.v / a.v) : null; } };
const OPT_G = [["AA", "une bande au niveau de HbA : HbA//HbA (personne saine)"], ["SS", "une bande au niveau de HbS : HbS//HbS (personne malade)"], ["AS", "deux bandes, HbA et HbS : HbA//HbS (porteuse des deux allèles)"]];
const OPT_C = [["moins", "à pH 8,6, HbS porte moins de charges négatives : Val (sans charge) remplace Glu (chargé −) en position 6 de la chaîne β"], ["grosse", "HbS est une protéine plus grosse que HbA, freinée par le gel"], ["plus", "HbS porte plus de charges négatives que HbA"]];
function checkAns(k, txt) {
  const w = want[k](), v = numIn(txt);
  if (w == null) { toast("Mesure d'abord les distances : il faut une bande dans la piste 1 et une dans la piste 2.", "bad"); return false; }
  if (isNaN(v)) { toast("Écris un nombre, par exemple 0,71.", "bad"); return false; }
  if (Math.abs(v - w) <= 0.011) { ST.ans.r = w; log("good", "Rapport d(HbS) ÷ d(HbA) = " + fmt(w, 2) + ". Bravo !", "rapport"); toast("✓ Bravo ! d(HbS) ÷ d(HbA) = " + fmt(w, 2), "good"); renderTable(); return true; }
  const a = mainBand(0), s = mainBand(1); if (a && s && Math.abs(v - r2(a.v / s.v)) <= 0.011) { ST.miss.r++; toast("Refusé : c'est d(HbA) ÷ d(HbS). Le tableau demande d(HbS) ÷ d(HbA).", "bad"); return false; }
  ST.miss.r++; log("warn", "Rapport refusé : " + String(txt).trim() + ".", "rapport"); toast("✗ Faux, refusé : recalcule (2 chiffres après la virgule).", "bad"); return false;
}
function checkSel(k, v) {
  if (!ST.meas) { toast("Mesure d'abord les distances des bandes.", "bad"); renderTable(); return; }
  if (k === "g") { if (v === ST.Xg) { ST.ans.g = v; log("good", "Échantillon X : " + GENO[v] + ".", "genotype"); toast("✓ Bravo ! X = " + GENO[v] + ".", "good"); }
    else { ST.miss.g++; log("warn", "Génotype de X refusé (" + GENO[v] + ").", "genotype"); toast("Refusé : compare la piste 4 aux pistes 1, 2 et 3 (nombre de bandes et distances).", "bad"); } }
  if (k === "c") { if (v === "moins") { ST.ans.c = v; log("good", "Explication juste : HbS porte moins de charges négatives (Glu → Val en position 6).", "charge"); toast("✓ Bravo ! Explication juste.", "good"); }
    else { ST.miss.c++; log("warn", "Explication refusée.", "charge"); toast("Refusé : HbS ne diffère de HbA que par un acide aminé. Lequel, et quelle charge ?", "bad"); } }
  renderTable();
}
function renderTable() {
  const box = $("#tbl"); if (!box || !ST.ans) return;
  const a = document.activeElement, keep = a && a.tagName === "INPUT" && box.contains(a) ? { k: a.dataset.k, v: a.value } : null;
  const ms = ST.meas, auto = (v, s) => `<td class="au">${v}${s ? "<small>" + s + "</small>" : ""}</td>`;
  const rows = SK.map((k, i) => { const l = ms ? ms.lanes[i] : null; return `<tr><td><b>${i + 1}</b></td><td>${SAMP[k].t}${k !== "X" ? "<small>" + SAMP[k].g + "</small>" : ""}</td>${ms ? auto(l.length ? l.map((b) => fmm(b.v)).join(" · ") : "aucune bande", l.length > 1 ? l.length + " bandes" : "") : '<td class="na">—<small>à la règle</small></td>'}</tr>`; }).join("");
  const inp = ST.ans.r != null ? `<td class="ok">${fmt(ST.ans.r, 2)}<small>✓ Bravo !</small></td>` : want.r() == null ? '<td class="na">—</td>' : `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-k="r" placeholder="d(HbS) ÷ d(HbA)"><button type="button" data-k="r" title="Valider">✓</button></td>`;
  const sel = (k, opts) => ST.ans[k] ? `<b style="color:var(--good)">${opts.find((o) => o[0] === ST.ans[k])[1]} ✓</b>` : `<select data-s="${k}"${!ms ? " disabled" : ""}><option value="">choisis…</option>${opts.map((o) => `<option value="${o[0]}">${o[1]}</option>`).join("")}</select>`;
  box.innerHTML = `<table class="mt st"><tr><th>Puits</th><th>Échantillon</th><th class="c">Distance(s) de migration</th></tr>${rows}</table>
  <p style="margin:2px 2px 4px;font-size:12.5px;color:var(--muted)">${ms ? "Mesuré " + (ms.ref === "bord" ? "depuis le bord du gel" : "depuis la ligne des puits") + " · migration " + clkM(ST.runT) + " sous " + ST.gen.U + " V" : "Les distances s'écrivent quand tu mesures à la règle."}</p>
  <table class="mt st"><tr><th>Exploitation</th><th class="c">Ton résultat</th></tr><tr><td><b>Rapport d(HbS) ÷ d(HbA)</b><small>bande de la piste 2 ÷ bande de la piste 1</small></td>${inp}</tr></table>
  <p class="cq" style="margin:4px 2px 2px;font-size:13.5px">L'échantillon X (piste 4) : ${sel("g", OPT_G)}</p>
  <p class="cq" style="margin:4px 2px 2px;font-size:13.5px">HbS migre moins loin que HbA car : ${sel("c", OPT_C)}</p>`;
  box.querySelectorAll("select[data-s]").forEach((s) => (s.onchange = () => s.value && checkSel(s.dataset.s, s.value)));
  box.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") submit(i); }));
  box.querySelectorAll("td.in button").forEach((b) => (b.onclick = () => submit(b.previousElementSibling)));
  if (keep) { const i = box.querySelector(`input[data-k="${keep.k}"]`); if (i) { i.value = keep.v; i.focus(); } }
}
function submit(inp) { const k = inp.dataset.k; if (!inp.value.trim()) return; if (!checkAns(k, inp.value)) { inp.value = ""; const td = inp.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; inp.focus(); } }
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }

/* ------------------------------------------------------------ bilan */
function evaluate() { /*fini*/
  if (!ST.runT) { toast("Fais d'abord migrer les échantillons (générateur allumé).", "bad"); return; }
  ST.fini = true; setTimeout(() => toast("Expérience finie : clique sur le gel ou la cuve pour voir le résultat légendé.", "good"), 1200);
  const pts = [], calc = [], W = ST.wells, B = [0, 1, 2, 3].map(bandsOf);
  const sep = B[2].length > 1 ? Math.abs(B[2][0].d - B[2][1].d) : ST.kRun * MU_A * (1 - ST.rS) * ST.mig;
  if (ST.runI < 1) pts.push("Le courant n'est jamais passé (0 mA) : " + (ST.vBuf < VDRY ? "pas assez de tampon dans la cuve, les électrodes ne trempaient pas." : !ST.leads ? "fils débranchés." : "circuit ouvert.") + " Rien n'a migré.");
  if (ST.mig < 0) pts.push((ST.gelRev && ST.leads === "rev" ? "" : ST.gelRev ? "Puits placés du côté de l'anode (+) : " : "Fils croisés (la borne côté puits était l'anode) : ") + "les hémoglobines ont quitté le gel par le bord le plus proche ; aucune bande n'a traversé le gel.");
  if (ST.lowRun) pts.push("Tampon sous le niveau du gel pendant la migration (" + Math.round(ST.vBuf) + " mL) : gel mal recouvert, migration très lente et irrégulière.");
  if (ST.highRun) pts.push("Tampon au-dessus du trait MAX : une partie du courant passait au-dessus du gel, migration ralentie.");
  W.forEach((w, i) => { if (w.washed) pts.push("Puits " + (i + 1) + " : tampon versé après le dépôt, l'échantillon a été chassé du puits (bande pâle et étalée)."); });
  W.forEach((w, i) => { if (w.n > 1) pts.push("Puits " + (i + 1) + " : deux dépôts dans le même puits."); else if (w.v > WCAP) pts.push("Puits " + (i + 1) + " : " + w.v + " µL déposés pour un puits de 5 µL ; il a débordé vers les puits voisins (bandes larges, piste voisine contaminée)."); });
  W.forEach((w, i) => { if (w.extra.length && w.n === 1) pts.push("Puits " + (i + 1) + " : cône non changé, une trace de l'échantillon " + w.extra.map((k) => SAMP[k].n).join(", ") + " a été déposée avec l'échantillon " + SAMP[w.s].n + "."); });
  SK.forEach((k) => { if (!W.some((w) => w.s === k)) pts.push("Échantillon " + SAMP[k].n + " (" + SAMP[k].t + ") jamais déposé : " + (k === "X" ? "on ne peut rien conclure sur X." : "il manque un témoin pour comparer X.")); });
  if (ST.mig > 0 && ST.runI >= 1 && sep < 5 && !ST.lowRun) pts.push("Migration trop courte (" + clkM(ST.runT) + " sous " + ST.gen.U + " V) : HbA et HbS séparées de " + fmt(Math.max(sep, 0), 1) + " mm seulement (il faut ≈ 30 min sous 150 V).");
  if (ST.flags.long) pts.push("Migration trop longue (" + clkM(ST.runT) + ") : HbA a atteint le bout du gel et en est sortie.");
  if (ST.lidOffRun) pts.push("Sécurité : le générateur a fonctionné sans couvercle sur la cuve (haute tension).");
  if (ST.meas) {
    if (ST.meas.stain < 0.8) pts.push("Coloration trop courte ou absente (" + Math.round(ST.meas.stain * 100) + " %) : bandes pâles, mesure imprécise.");
    if (ST.meas.rinse < 0.9) pts.push("Gel non rincé : fond rose, contour des bandes mal défini (mesure moins précise).");
    if (ST.meas.ref === "bord") pts.push("Distances mesurées depuis le bord du gel au lieu de la ligne des puits : chaque distance est trop grande de 6 mm, le rapport d(HbS) ÷ d(HbA) est faussé.");
  } else pts.push("Les distances de migration n'ont pas été mesurées à la règle.");
  if (ST.ans.r == null) calc.push("À calculer : le rapport d(HbS) ÷ d(HbA)."); else if (ST.miss.r) calc.push("Rapport : " + ST.miss.r + " résultat(s) refusé(s) avant le bon.");
  if (!ST.ans.g) calc.push("Génotype de X à choisir dans le tableau."); else if (ST.miss.g) calc.push("Génotype de X : " + ST.miss.g + " choix refusé(s).");
  if (!ST.ans.c) calc.push("Explication de la migration de HbS à choisir."); else if (ST.miss.c) calc.push("Explication : " + ST.miss.c + " choix refusé(s).");
  const ok = !pts.length, o = $("#overlay"), dA = ST.kRun * MU_A * ST.mig, dS = dA * ST.rS; o.hidden = false;
  const m = ST.meas, a = mainBand(0), s = mainBand(1);
  o.innerHTML = `<div class="card" style="max-width:880px"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · électrophorèse de l'hémoglobine</p><h1>${ok ? "Manipulations correctes : HbS migre moins loin que HbA" : "Manipulations à revoir"}</h1>
  <table class="mt"><tr><th>Migration</th><th>d(HbA) lue</th><th>d(HbS) lue</th><th>Rapport</th><th>Valeurs réelles du gel</th><th>Échantillon X</th></tr>
  <tr><td>${clkM(ST.runT)} · ${ST.gen.U} V</td><td>${a ? fmm(a.v) : "—"}</td><td>${s ? fmm(s.v) : "—"}</td><td>${ST.ans.r != null ? fmt(ST.ans.r, 2) + " ✓" : "—"}</td><td>${ST.mig > 0 ? "HbA " + fmm(dA) + " · HbS " + fmm(dS) : "—"}</td><td>${GENO[ST.Xg]}${ST.ans.g ? " ✓" : ""}</td></tr></table>
  <p style="font-size:13.5px;color:var(--muted)">Les distances lues diffèrent un peu des valeurs réelles (lecture au demi-millimètre, largeur des bandes) ; le rapport d(HbS) ÷ d(HbA) attendu est proche de ${fmt(ST.rS, 2)}.</p>
  ${calc.length ? "<p><b>Tableau :</b></p><ul>" + calc.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p><b>Tableau :</b> rapport, génotype de X et explication justes. Bravo !</p>"}
  ${WHY.bilan}${WHY.charge}
  ${pts.length ? "<p><b>Ce qui a faussé l'électrophorèse :</b></p><ul>" + [...new Set(pts)].map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation : tampon versé avant les dépôts, puits côté cathode, 2 µL par puits avec un cône neuf, couvercle et fils dans le bon sens, ≈ 30 min sous 150 V, coloration, rinçage et mesure depuis la ligne des puits.</p>"}
  <div class="row"><button class="btn" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="again" type="button">Tout remettre en ordre</button></div></div>`;
  $("#look").onclick = () => { o.hidden = true; }; $("#again").onclick = () => { o.hidden = true; resetState(); setGuide(ST.guide); };
}

/* ------------------------------------------------------------ démonstration automatique */
async function demoType(k, val) { $("#exao").hidden = false; ST.tblShown = true; renderTable(); const q = () => $(`#tbl input[data-k="${k}"]`); if (!q()) return; q().focus(); for (const ch of fmt(val, 2)) { const el = q(); if (!el || !ST.demo) return; el.value += ch; await demoWait(0.1); } await demoWait(0.4); if (q()) submit(q()); await demoWait(0.6); }
async function untilD(cond) { while (ST.demo && !cond()) await demoTick(); if (!ST.demo) throw DEMO_STOP; }
const idle = () => untilD(() => !isBusy());
/* dépôt des quatre échantillons en un seul geste (élève) : 2 µL, un cône neuf pour chacun, chaque échantillon dans son puits */
const waitIdle = () => new Promise((r) => { const f = () => (isBusy() ? setTimeout(f, 80) : r()); f(); });
async function depositAll() {
  if (isBusy()) return busyToast(); if (ST.gelAt !== "tank") return toast("Place d'abord le gel dans la cuve : les puits sont dans le gel.", "bad");
  if (ST.lid) return toast("Enlève d'abord le couvercle de la cuve.", "bad");
  ST.quick = true;
  try { for (let i = 0; i < 4; i++) { const k = SK[i]; if (ST.wells[i].s) continue;
    if (ST.pip.vol !== 2) { setVol(2); await waitIdle(); } if (ST.pip.tip && ST.pip.tip !== "new") { ejectTip(); await waitIdle(); } if (!ST.pip.tip) { newTip(); await waitIdle(); }
    deposit(k, i); await waitIdle(); if (!ST.wells[i].s) return; } } finally { ST.quick = false; }
}
async function demoDep(k, i) { if (ST.pip.vol !== 2) { setVol(2); await idle(); } if (ST.pip.tip && !tipFor(k)) { ejectTip(); await idle(); } if (!ST.pip.tip) { newTip(); await idle(); } deposit(k, i); await idle(); }
async function demoSel(k, v) { $("#exao").hidden = false; renderTable(); const s = $(`#tbl select[data-s="${k}"]`); if (s) { s.value = v; await demoWait(0.6); checkSel(k, v); } await demoWait(0.6); }
const DEMO = [
  { k: "Tampon", t: "On verse le tampon pH 8,6 dans la cuve jusqu'entre les traits MIN et MAX : il recouvre le gel et les électrodes.", why: "tampon", cam: "cuve", run: () => autoBuf(300), wait: 0.8 },
  { k: "Gel", t: "On pose le gel dans la cuve, les puits du côté de la borne noire (−, cathode).", why: "gel", cam: "cuve", run: () => placeGel(false), wait: 0.8 },
  { k: "Dépôts", t: "Micropipette réglée sur 2 µL, un cône neuf par échantillon : puits 1 personne saine, puits 2 personne malade, puits 3 porteuse des deux allèles, puits 4 échantillon X.", why: "depot", cam: "depot", run: async () => { for (let i = 0; i < 4; i++) await demoDep(SK[i], i); }, wait: 0.8 },
  { k: "Branchement", t: "On pose le couvercle, puis on branche le fil rouge sur la borne rouge (+) et le fil noir sur la borne noire (−).", why: "leads", cam: "cuve", run: async () => { doLid(true); await idle(); doLeads("ok"); }, wait: 1 },
  { k: "Migration", t: "Générateur allumé sous 150 V : environ 50 mA, des bulles sur les électrodes. Les hémoglobines avancent vers l'anode pendant 30 minutes.", why: "migration", cam: "gelv", run: async () => { if (ST.gen.U !== 150) { setU(150); await idle(); } doGen(true); await untilD(() => ST.runT >= 30); doGen(false); }, wait: 1 },
  { k: "Coloration", t: "Générateur éteint, couvercle enlevé : on verse le rouge Ponceau dans le bac et on y plonge le gel environ 5 minutes.", why: "ponceau", cam: "bac", run: async () => { doLid(false); await idle(); pourPonceau(); await idle(); gelToBac(); await idle(); await untilD(() => ST.stain >= 0.999); }, wait: 0.6 },
  { k: "Rinçage", t: "On pose le gel sur la plaque blanche et on le rince à l'eau distillée : le fond se décolore, les bandes restent rouges.", why: "rincage", cam: "plaque", run: async () => { gelToPlate(); await idle(); doRinse(); await idle(); }, wait: 0.8 },
  { k: "Mesure", t: "On mesure à la règle la distance de chaque bande depuis la ligne des puits ; les distances s'écrivent dans le tableau.", why: "mesure", cam: "plaque", run: () => measure("puits"), wait: 1.5 },
  { k: "Exploitation", t: "Rapport d(HbS) ÷ d(HbA), génotype de X par comparaison avec les témoins, et explication : Val remplace Glu, HbS porte moins de charges négatives.", why: "charge", cam: "plaque", run: async () => { await demoType("r", want.r()); await demoSel("g", ST.Xg); await demoSel("c", "moins"); }, wait: 1.2 },
  { k: "Bilan", t: "Un seul acide aminé change (Glu → Val en position 6 de la chaîne β) : la charge de l'hémoglobine change, sa migration aussi.", why: "bilan", cam: "wide", run: evaluate, wait: 0.5 },
];
const demoTick = () => new Promise((r) => setTimeout(r, 100)).then(async () => { while (ST.demo && ST.demoPaused) await new Promise((r) => setTimeout(r, 100)); if (!ST.demo) throw DEMO_STOP; });
async function demoWait(s) { const t0 = performance.now(); while (ST.demo && ((performance.now() - t0) * demoMul() < s * 1000 || isBusy())) { await demoTick(); if (ST.demoSkip) { ST.demoSkip = false; break; } } if (!ST.demo) throw DEMO_STOP; }
/* ------------------------------------------------------------ démonstration pilotable (demande de l'enseignant, nov. 2026)
   « Vitesse » : ×1, ×2 ou ×4 (gestes, balayage de l'écran et pauses de la démo). « Étape suivante » : l'étape en cours se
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
function stopDemo() { if (ST.bFlow) stopBuf(); ST.demo = false; ST.demoPaused = false; setGuide(ST.guide); ST.demoFF = false; toast("Démo arrêtée : continue toi-même, la paillasse est dans l'état où la démo l'a laissée.", ""); }
$("#btnDemo").onclick = () => { if (ST.demo) stopDemo(); else runDemo(); };
$("#startDemo").onclick = runDemo;
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; if (ST.demoPaused && ST.bFlow && ST.bFlow.on) { stopBuf(); ST.demoBuf = true; } else if (!ST.demoPaused && ST.demoBuf) { ST.demoBuf = false; startBuf(); } $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dQuit").onclick = stopDemo;
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); look("wide"); log("info", "Entrée au labo. Objectif : séparer par électrophorèse l'hémoglobine d'une personne saine, d'une personne malade et d'une personne porteuse des deux allèles, puis trouver le génotype de l'échantillon X.", "principe"); };
$("#reset").onclick = () => { if (ST.bFlow) stopBuf(); resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); }; $("#btnTable").onclick = openTable;
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); resetState(); stepButtons(); cadrages(); demoButtons();
/*legendes-electrophorese*/ // légendes : on nomme le matériel, les bornes, les puits et les pistes ; le génotype de X seulement après le bilan
{ const gp = (mm, zmm, dy = 0.001) => () => gpos(X.gel, [lx(mm), GT + dy, lz(zmm)]).toArray();
  const lanesLeg = (fin) => SK.map((k, i) => ({ at: gp(WELL + 1, LANES[i]), t: "Puits " + (i + 1), m: k === "X" ? "échantillon inconnu X" : SAMP[k].t + " (" + SAMP[k].g + ")", c: ["#1f7a4d", "#b3201d", "#c06a12", "#5b3fa0"][i] }));
  const res = { fin: true, at: gp(52, 66), t: "Résultat", m: () => "X = " + GENO[ST.Xg] + (ST.meas && mainBand(0) && mainBand(1) ? " · d(HbS) ÷ d(HbA) ≈ " + fmt(mainBand(1).v / mainBand(0).v, 2) : ""), c: "#1f7a4d" };
  LEGS.cuve = [{ at: () => gpos(X.cuve, [-0.112, CH - 0.02, CD / 2 + 0.01]).toArray(), t: "Borne noire : cathode (−)", c: "#1d2836" }, { at: () => gpos(X.cuve, [0.112, CH - 0.02, CD / 2 + 0.01]).toArray(), t: "Borne rouge : anode (+)", c: "#d8262b" },
    { at: () => gpos(X.cuve, [0.09, hBuf(ST.vBuf), -0.03]).toArray(), t: "Tampon pH 8,6", m: () => Math.round(ST.vBuf) + " mL", c: "#2a6fb0", on: () => ST.vBuf > 1 },
    { at: () => gpos(X.cuve, [-0.113, 0.01, -0.03]).toArray(), t: "Électrode de platine", c: "#7b8794" },
    { at: gp(WELL, LANES[0]), t: "Ligne des puits", m: "point de départ des échantillons", c: "#c06a12", on: () => ST.gelAt === "tank" },
    { fin: true, at: () => gpos(X.cuve, [0, 0.03, 0]).toArray(), t: "Résultat", m: () => (ST.mig > 0 ? "les hémoglobines ont migré vers l'anode (+)" : "aucune migration à travers le gel"), c: "#1f7a4d" }];
  LEGS.gelv = [...lanesLeg(), { at: gp(WELL, 4), t: "Ligne des puits", m: "point de départ des échantillons", c: "#c06a12" }];
  LEGS.depot = LEGS.gelv;
  LEGS.plaque = [...lanesLeg(), { at: () => gpos(X.regle, [0, 0.002, 0]).toArray(), t: "Règle graduée (mm)", c: "#7b8794" }, res];
  LEGS.gen = [{ at: () => gpos(X.gen, [-0.068, 0.104, 0.09]).toArray(), t: "Tension U", c: "#d8262b" }, { at: () => gpos(X.gen, [0.004, 0.104, 0.09]).toArray(), t: "Courant I", m: "0 mA : le courant ne passe pas", c: "#c9a020" }, { at: () => gpos(X.gen, [-0.03, 0.068, 0.09]).toArray(), t: "Durée de migration", m: "temps accéléré ×60", c: "#1f7a4d" }, { at: () => gpos(X.gen, [0.035, 0.04, 0.1]).toArray(), t: "Borne +", c: "#d8262b" }, { at: () => gpos(X.gen, [0.075, 0.04, 0.1]).toArray(), t: "Borne −", c: "#1d2836" }];
  LEGS.rack = SK.map((k, i) => ({ at: () => gpos(X.tubes[k], [0, 0.045, 0]).toArray(), t: "Tube " + SAMP[k].n, m: k === "X" ? "inconnu X" : SAMP[k].g, c: ["#1f7a4d", "#b3201d", "#c06a12", "#5b3fa0"][i] })).concat([{ at: () => gpos(X.pip, [0, 0.14, 0]).toArray(), t: "Micropipette", m: () => ST.pip.vol + " µL", c: "#2f6fb3" }]);
  LEGS.bac = [{ at: () => gpos(X.bac, [0, 0.03, 0]).toArray(), t: "Bac de coloration", m: () => (ST.vBac > 1 ? "rouge Ponceau S" : "vide"), c: "#c8102e" }, { at: () => gpos(X.gel, [0, GT, 0]).toArray(), t: "Gel", m: () => "coloration " + Math.round(ST.stain * 100) + " %", c: "#5d6670", on: () => ST.gelAt === "bac" }];
  RESVIEW.gel = RESVIEW.regle = RESVIEW.plaque = RESVIEW.tA = RESVIEW.tS = RESVIEW.tAS = RESVIEW.tX = RESVIEW.bac = RESVIEW.pissette = "plaque"; RESVIEW.cuve = RESVIEW.gen = RESVIEW.fils = RESVIEW.lid = RESVIEW.tampon = "cuve";
}
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, onClick, openMenu, focusTool, closeMenu, resetState, ST, evaluate, TOOLS, X, suggest, L, look, menuFor, NAMES, INFO, DEMO,
  startBuf, stopBuf, autoBuf, placeGel, gelHome, gelToBac, gelToPlate, doLid, doLeads, doGen, setU, setVol, newTip, ejectTip, deposit, depositAll, pourPonceau, doRinse, measure, checkAns, checkSel, want, bandsOf, current, renderTable, runDemo, stopDemo, runQueue, drawGel };
/* pas de mains gantées (demande de l'enseignant, nov. 2026) */
