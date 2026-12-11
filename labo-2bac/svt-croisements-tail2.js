/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o)), T = tgtFl(), tn = T ? " → flacon " + (T.i + 1) : "";
  const srcMenu = (src) => { I("♀", "Prélever 5 femelles vierges" + tn, () => pick(src, "F", true), { s: "isolées à l'émergence" }); I("♀", "Prélever 5 femelles déjà fécondées" + tn, () => pick(src, "F", false), { d: true, s: "prises au hasard" }); I("♂", "Prélever 5 mâles" + tn, () => pick(src, "M", true)); };
  if (STOCK[name]) { srcMenu(name); I("👁", "Lire l'étiquette de la lignée", () => { CAMS["@lbl"] = camLabel(X.stock[name], 0, 0.35); look("@lbl"); }); }
  const m = /^f(\d)$/.exec(name);
  if (m) { const i = +m[1], fl = ST.fl[i];
    if (fl.t0 == null) { if (!fl.fem && !fl.mal) crossOptions().forEach((c) => I("⚥", "Croiser ici : " + c.t, () => pickPair(c.f, c.m, i), { s: c.s }));
      if (!(T && T.i === i) && (fl.fem || fl.mal)) I("🎯", "Utiliser ce flacon pour le prochain croisement", () => chooseTarget(i)); if (fl.fem || fl.mal) I("🗑", "Vider le flacon", () => emptyFlask(i)); if (!items.length) I("ℹ", "Flacon prêt : prélève des mouches dans une lignée, elles iront ici", () => { look("stocks"); toast("Clique sur une lignée pure pour prélever 5 femelles ou 5 mâles : ils iront dans le flacon " + (i + 1) + ".", ""); }); }
    else { if (fl.parents) I("⬇", "Retirer les parents (morgue)", () => removeParents(i), { s: "J+" + Math.floor(rel(fl)) });
      if (sum(adults(fl))) { I("💤", "Endormir, trier et compter (par phénotype)", () => countAll(i, false), { s: "éther → loupe → pinceau → compteur" }); I("💤", "Endormir, trier et compter (phénotype et sexe)", () => countAll(i, true)); I("⚠", "Verser les adultes sur la plaque sans les endormir", () => pourAwake(i), { d: true }); }
      if (em(fl) >= 0.3) srcMenu("@" + i);
      if (fl.count) I("📋", "Voir ses résultats dans le tableau", () => { $("#exao").hidden = false; ST.tblShown = true; renderTable(); });
      I("🗑", "Vider le flacon (milieu nutritif neuf)", () => emptyFlask(i), { d: true }); }
  }
  if (name === "ether") I("💧", "Imbiber d'éther le coton de l'éthériseur", chargeEther, { s: ST.eth.charge > 0 ? "encore " + ST.eth.charge + " usages" : "coton sec" });
  if (name === "eth") { if (ST.eth.sample) { I("⬇", ST.eth.asleep ? "Verser les mouches endormies sur la plaque de tri" : "Verser les mouches sur la plaque (elles ne dorment pas !)", pourPlate, { d: !ST.eth.asleep }); I("🗑", "Mettre ces mouches à la morgue", ethToMorgue); } I("💧", "Imbiber le coton d'éther", chargeEther, { s: ST.eth.charge > 0 ? "encore " + ST.eth.charge + " usages" : "coton sec" }); }
  const P = ST.plate;
  if ((name === "loupe" || name === "plate" || name === "brush") && P && !P.counted) { I("🖌", "Trier au pinceau par phénotype", () => sortPlate(false)); I("🖌", "Trier au pinceau par phénotype et par sexe", () => sortPlate(true)); }
  if ((name === "counter" || name === "loupe" || name === "plate") && P && P.sorted && !P.counted) I("🔢", "Compter les tas avec le compteur", countPlate);
  if ((name === "morgue" || name === "plate" || name === "loupe") && P) I("🗑", "Mettre les mouches de la plaque à la morgue", toMorgue, { d: !P.counted });
  if ((name === "loupe" || name === "plate") && P) I("🔍", "Regarder la plaque à la loupe", () => look("loupe"));
  if (name === "morgue" && !P && ST.eth.sample) I("🗑", "Mettre les mouches de l'éthériseur à la morgue", ethToMorgue);
  if (!items.length && ["loupe", "plate", "brush", "counter", "morgue"].includes(name)) I("ℹ", "À quoi sert cet objet ?", () => { look("loupe"); toast((INFO[name] || "").replace(/<[^>]+>/g, ""), ""); });
  if (name === "cal") { const pd = parDay(), ed = emDay();
    if (pd != null || ST.fl.some((f) => f.t0 != null && f.parents && rel(f) >= 7)) I("⏩", "Avancer à J+7 et retirer les parents", calParents, { s: pd != null && pd > ST.dayT ? "→ jour " + Math.ceil(pd) : "maintenant" });
    if (ed != null) I("⏩", "Avancer jusqu'à l'émergence (J+13)", calEmerge, { s: "→ jour " + Math.ceil(ed) });
    [1, 7].forEach((n) => I("📅", "Avancer de " + n + " jour" + (n > 1 ? "s" : ""), () => advance(n), { s: "→ jour " + (Math.round(ST.dayT) + n) })); }
  return items;
}
function crossOptions() { // croisements du protocole dont les mouches sont disponibles (lignées pures, ou F1 déjà comptée)
  const o = []; for (const p of [...PLANS.A, ...PLANS.B, ...PLANS.C]) { const [r, fs, ms] = p; if (flOfRole(r)) continue; if ((!STOCK[fs] && !readyRole(fs)) || (!STOCK[ms] && !readyRole(ms))) continue; const f = srcFor(fs), m = srcFor(ms); o.push({ f, m, t: "♀ " + srcLabel(f) + " × ♂ " + srcLabel(m), s: ROLE_T[r] }); }
  return o;
}
const NAMES = { sv: "Lignée sauvage", vg: "Lignée vg", vgeb: "Lignée vg eb", w: "Lignée w", ether: "Flacon d'éther", eth: "Éthériseur", loupe: "Loupe binoculaire", plate: "Plaque de tri", brush: "Pinceau", counter: "Compteur", morgue: "Morgue", cal: "Calendrier" };
for (let i = 0; i < NFL; i++) NAMES["f" + i] = "Flacon " + (i + 1);
const INFO = {
  sv: "<b>Lignée sauvage</b> (lignée pure) : ailes longues [vg+], corps gris [eb+], yeux rouges [w+]. Allèles + homozygotes.",
  vg: "<b>Lignée vg</b> (lignée pure) : ailes vestigiales [vg] (gène vg du chromosome II, allèle récessif vg homozygote).",
  vgeb: "<b>Lignée vg eb</b> (lignée pure) : ailes vestigiales [vg] et corps ebony, noir [eb] (deux gènes de deux chromosomes différents).",
  w: "<b>Lignée w</b> (lignée pure) : yeux blancs [w] ; gène porté par le chromosome X (femelles Xw/Xw, mâles Xw/Y).",
  ether: "<b>Éther</b> : anesthésique des drosophiles ; quelques gouttes sur le coton de l'éthériseur. Très inflammable : aucune flamme.",
  eth: "<b>Éthériseur</b> : bocal à coton imbibé d'éther et entonnoir ; les mouches y tombent et s'endorment en ≈ 30 s.",
  loupe: "<b>Loupe binoculaire</b> : on y observe les mouches endormies (ailes, corps, yeux, sexe) pour les trier et les compter.",
  plate: "<b>Plaque de tri</b> : plaque blanche sous la loupe, où l'on verse les mouches endormies pour les séparer en tas.",
  brush: "<b>Pinceau</b> : déplace les mouches endormies sans les abîmer (tri en tas, transfert dans un flacon).",
  counter: "<b>Compteur à main</b> : un clic par mouche ; donne l'effectif de chaque tas.",
  morgue: "<b>Morgue</b> : flacon d'huile où l'on met les mouches comptées ; elles ne retournent jamais en élevage.",
  cal: "<b>Calendrier</b> : salle à 25 °C, temps accéléré. Cycle de développement ≈ 10 jours ; on retire les parents à J+7, on compte à J+13.",
};
for (let i = 0; i < NFL; i++) INFO["f" + i] = "<b>Flacon d'élevage " + (i + 1) + "</b> : milieu nutritif et bouchon de mousse ; on y croise 5 ♀ et 5 ♂, puis on y élève leurs descendants.";
const HELP_KEY = { sv: 0, vg: 0, vgeb: 0, w: 0, ether: 2, eth: 2, loupe: 3, plate: 3, brush: 4, counter: 4, morgue: 5, cal: 6 };
for (let i = 0; i < NFL; i++) HELP_KEY["f" + i] = 1;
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
    const b = document.createElement("button"); b.type = "button"; b.className = "mi" + (it.d ? " danger" : ""); b.innerHTML = `<span class="ic">${it.ic}</span><span>${it.t}</span>${it.s ? "<small>" + it.s + "</small>" : ""}`;
    b.onclick = () => { closeMenu(); stepFollow(name); it.run(); }; m.append(b);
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
  /*maj-positions*/ L.g.updateMatrixWorld();
  /*legende-tick*/ try { legendTick(); } catch (e) { console.error(e); }
  /*liquide-vif*/ if (window.__LIQS) { for (const m of window.__LIQS) m.emissive.copy(m.color).multiplyScalar(0.45); }
  if ($("#overlay").hidden === false) return;
  ST.clk += dt;
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt); chainTick();
  if (!ST.q.length && !ST.chain.length) for (const P of FS.pools) if (P.hold) { P.hold = false; P.key = ""; } // geste fini : chaque contenant retrouve le nombre de mouches de l'état
  if (X.streamOn) { const a = localToBench(X.etherB, 0, 0.1, 0); streamFrom([a.x, a.y - 0.002, a.z], [a.x, 0.0125, a.z]); } else if (X.stream.visible) streamFrom(null);
  /*camera-suivi*/ if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); }
  if (ST.day < ST.dayT) ST.day = Math.min(ST.dayT, ST.day + dt * 4 * (window.__fast ? 50 : 1)); // calendrier : 4 jours par seconde (temps accéléré)
  const E = ST.eth; if (E.sample && !E.asleep && !E.dry && ST.clk >= E.tS) { E.asleep = true; log("info", "Les mouches sont immobiles sur le coton : elles dorment.", "ether"); }
  tickFx(dt); updVials(); updCal(); updEth(); updPlate(); updMorg(); drawLoupe();
  viewShift(); updGuide();
}
function updVials() {
  ST.fl.forEach((fl, i) => { const V = X.fl[i], R = rel(fl), a = fl.t0 == null ? 0 : sum(adults(fl)), nA = fl.t0 == null ? (fl.fem ? 5 : 0) + (fl.mal ? 5 : 0) : Math.min(34, (fl.parents ? 10 : 0) + Math.round(Math.max(0, a - (fl.parents ? 10 : 0)) * 0.1));
    const nL = fl.kids && R >= 1 && R < 10 ? Math.round((fl.earlyOut != null ? 6 : 14) * Math.min(1, R / 3)) : 0, nP = fl.kids && R >= 5 ? Math.round((fl.earlyOut != null ? 5 : 13) * CL((R - 5) / 3, 0, 1)) : 0;
    vialPts(V, 0, nL, nP, 101 + i * 17 + Math.floor(Math.max(0, R)) * 3);
    const dist = fl.t0 == null ? Object.assign({}, fl.fem ? scaleD(fl.fem.d, 5) : {}, fl.mal ? scaleD(fl.mal.d, 5) : {}) : adults(fl), P = V.userData.pool, nD = fl.t0 == null ? nA : Math.min(44, (fl.parents ? 10 : 0) + Math.round(Math.max(0, a - (fl.parents ? 10 : 0)) * 0.15)); // descendants : une mouche dessinée pour ≈ 7
    const pk = nD + "|" + Object.keys(dist).map((k) => k + Math.round(dist[k])).join(); if (P && !P.hold && P.key !== pk) { P.key = pk; P.dist = dist; syncPool(P, dist, nD); }
    const lines = [{ t: "Flacon " + (i + 1), b: true, s: 40, y: 64 }], cr = fl.fem || fl.mal ? crossTxt(fl) : "vide";
    lines.push({ t: cr, b: true, s: 30, y: 112, c: fl.fem || fl.mal ? "#1d2836" : "#777" }); if (fl.t0 != null) lines.push({ t: "début : jour " + Math.floor(fl.t0) + (fl.parents ? "" : " · parents retirés"), s: 26, y: 160, c: "#555" }); else if (fl.fem || fl.mal) lines.push({ t: "en préparation", s: 26, y: 160, c: "#a05a00" });
    const k = JSON.stringify(lines); if (V.userData.lbl !== k) { V.userData.lbl = k; V.userData.tex.redraw(lines, fl.t0 != null ? "#1f7a4d" : fl.fem || fl.mal ? "#c98a12" : "#5d6670"); } });
}
function updCal() {
  const d = Math.floor(ST.day + 1e-6), P = X.calPage; if (P.k !== String(d)) { P.k = String(d); const c = P.c.getContext("2d"); c.fillStyle = "#fbfaf6"; c.fillRect(0, 0, 512, 420); c.fillStyle = "#c8302b"; c.fillRect(0, 0, 512, 80);
    c.fillStyle = "#fff"; c.font = "bold 44px Arial"; c.textAlign = "center"; c.fillText("SALLE À 25 °C", 256, 56); c.fillStyle = "#1d2836"; c.font = "bold 74px Arial"; c.fillText("Jour", 256, 170); c.font = "bold 150px Arial"; c.fillText(String(d), 256, 320);
    c.font = "28px Arial"; c.fillStyle = "#666"; c.fillText("temps accéléré", 256, 392); P.t.needsUpdate = true; X.calFlip = 1; }
  if (X.calFlip > 0) { X.calFlip = Math.max(0, X.calFlip - 0.08); X.calMesh.rotation.x = -0.25 - Math.sin(X.calFlip * Math.PI) * 0.9; }
}
const scaleD = (d, n) => { const o = {}; for (const k in d || {}) o[k] = d[k] * n; return o; };
function updStocks() { STOCKS.forEach((n) => { const P = X.stock[n].userData.pool; if (P.hold || P.key) return; P.key = "s"; P.dist = { [stockKey(n, "F")]: 1, [stockKey(n, "M")]: 1 }; syncPool(P, P.dist, 20); }); }
function updEth() { // mouches de l'éthériseur : elles s'agitent sur le coton, puis s'endorment couchées (sur le flanc ou sur le dos)
  const E = ST.eth, P = X.ethPool; updStocks();
  if (E.sample && !P.hold && !ST.q.length) { const n = Math.min(36, Math.ceil(sum(E.sample) / 7)), k = n + "|" + Object.keys(E.sample).join(); if (P.key !== k) { P.key = k; syncPool(P, E.sample, n); } }
  for (const f of P.list) { if (f.born == null) f.born = ST.clk; const sleepy = E.sample ? E.asleep : P.pickSleep && E.charge > 0 && ST.clk - f.born > 0.6;
    if (f.mode === "walk" && sleepy && Math.random() < 0.2) { f.mode = "sleep"; FS.dirty = true; } }
}
function plateLayout(P) { // positions des mouches sur la plaque (repère de la plaque) : en vrac, puis en tas par phénotype
  const R = rngS(P.seed), out = [], tot = sum(P.sample), sc = Math.min(1, 90 / Math.max(1, tot));
  if (!P.sorted) { for (const k in P.sample) for (let j = 0; j < Math.max(1, Math.round(P.sample[k] * sc)); j++) out.push({ k, x: (R() - 0.5) * 0.058, z: (R() - 0.5) * 0.046, a: R() * 6.283 }); return out; }
  const cls = plateClasses(P), n = cls.length, cols = Math.min(4, n), rows = Math.ceil(n / cols);
  cls.forEach((c, j) => { const cx = -0.0255 + ((j % cols) + 0.5) * (0.051 / cols), cz = -0.018 + (Math.floor(j / cols) + 0.5) * (0.036 / rows), m = Math.max(1, Math.round(c.n * sc)), r = 0.0035 + 0.0011 * Math.sqrt(m);
    const key = Object.keys(P.sample).find((k) => clsKey(k, ST.fl[P.fl].genes, P.sorted === "ps") === c.c); for (let q = 0; q < m; q++) { const a = R() * 6.283, d = Math.sqrt(R()) * r; out.push({ k: key, x: cx + Math.cos(a) * d, z: cz + Math.sin(a) * d, a: R() * 6.283, g: j }); } });
  return out;
}
function updPlate() { // mouches couchées sur la plaque : en vrac, puis poussées en tas par le pinceau (elles glissent vers leur tas)
  const P = ST.plate, so = P ? P.sorted || X.sortVis : null, k = P ? P.seed + "|" + so + "|" + P.counted : ""; if (X.plateKey === k) return; X.plateKey = k; const PP = X.platePool;
  if (!P) { PP.list.length = 0; FS.dirty = true; return; }
  const lay = plateLayout(so === P.sorted ? P : Object.assign({}, P, { sorted: so })); P.lay = lay; const stk = {};
  PP.list.forEach((f) => (stk[f.cls.slice(0, 3)] = stk[f.cls.slice(0, 3)] || []).push(f));
  PP.list = lay.map((l) => { const c = flyCls(l.k), s = stk[c.slice(0, 3)], f = s && s.length ? s.pop() : { k: l.k, cls: c, x: l.x, z: l.z, h: l.a, roll: (l.a > 3.14 ? 1 : -1) * (1.2 + (l.a % 0.4)), pitch: 0, fy: 0.0046, surf: "food", mode: "sleep" }; f.tx = l.x; f.tz = l.z; return f; });
  FS.dirty = true;
}
function updMorg() { const P = X.morgPool, n = Math.min(45, Math.ceil(ST.morgN / 10)); if (P.list.length < n && !ST.q.length) { while (P.list.length < n) addFly(P, P.list.length ? P.list[P.list.length - 1].k : "F111111"); } }

/* ------------------------------------------------------------ vue dans la loupe binoculaire (dessinée d'après les mouches de la plaque) */
function drawFly(c, x, y, Lf, a, k) {
  const p = phen(k), F = k[0] === "F", body = p.eb ? "#b08c5c" : "#2a2420", dark = p.eb ? "#5a3f22" : "#0c0a09"; c.save(); c.translate(x, y); c.rotate(a); const s = F ? 1 : 0.84; c.scale(s, s);
  c.strokeStyle = "#3a2c20"; c.lineWidth = Math.max(1, Lf * 0.025); for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(0, -Lf * 0.04 + j * Lf * 0.07); c.lineTo(sx * Lf * 0.3, -Lf * 0.14 + j * Lf * 0.16); c.stroke(); }
  c.save(); c.beginPath(); c.ellipse(0, Lf * 0.3, Lf * (F ? 0.17 : 0.14), Lf * (F ? 0.3 : 0.23), 0, 0, 7); c.fillStyle = body; c.fill(); c.clip();
  c.fillStyle = dark; for (let j = 0; j < (F ? 5 : 3); j++) c.fillRect(-Lf * 0.2, Lf * (0.14 + j * 0.085), Lf * 0.4, Lf * 0.03); if (!F) c.fillRect(-Lf * 0.2, Lf * 0.38, Lf * 0.4, Lf * 0.2); c.restore();
  c.fillStyle = body; c.beginPath(); c.ellipse(0, 0, Lf * 0.16, Lf * 0.17, 0, 0, 7); c.fill();
  c.fillStyle = "rgba(214,228,238,.55)"; c.strokeStyle = "rgba(70,84,96,.75)"; c.lineWidth = 1;
  if (p.vg) for (const sx of [-1, 1]) { c.save(); c.rotate(-sx * 0.3); c.beginPath(); c.ellipse(0, Lf * 0.48, Lf * 0.15, Lf * 0.5, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
  else for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * Lf * 0.06, Lf * 0.06); c.quadraticCurveTo(sx * Lf * 0.26, Lf * 0.12, sx * Lf * 0.13, Lf * 0.24); c.quadraticCurveTo(sx * Lf * 0.17, Lf * 0.15, sx * Lf * 0.06, Lf * 0.06); c.fill(); c.stroke(); }
  c.fillStyle = body; c.beginPath(); c.ellipse(0, -Lf * 0.22, Lf * 0.13, Lf * 0.1, 0, 0, 7); c.fill();
  c.fillStyle = p.w ? "#c9221b" : "#f3f1ea"; c.strokeStyle = "#5a2a22"; c.lineWidth = 1; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * Lf * 0.1, -Lf * 0.23, Lf * 0.07, Lf * 0.088, 0, 0, 7); c.fill(); c.stroke(); }
  c.restore();
}
function drawLoupe(force) {
  let el = $("#loupeV"); const P = ST.plate, show = P && camFocus === "loupe" && $("#overlay").hidden !== false && !(window.innerWidth < 900 && !$("#exao").hidden) && !ST.q.length;
  if (!el) { el = document.createElement("div"); el.id = "loupeV"; el.innerHTML = '<div class="bh">Loupe binoculaire ×10 · plaque de tri</div><canvas width="420" height="420"></canvas><div class="bd"></div>'; document.body.append(el); el.hidden = true; }
  if (el.hidden !== !show) el.hidden = !show; if (!show) return;
  const key = P.seed + "|" + P.sorted + "|" + P.counted + "|" + (P.lay ? P.lay.length : 0); if (!force && el.dataset.k === key) return; el.dataset.k = key;
  const c = el.querySelector("canvas").getContext("2d"), W = 420, lay = P.lay || plateLayout(P), sel = [];
  const g = c.createRadialGradient(W / 2, W / 2, W * 0.1, W / 2, W / 2, W * 0.5); g.addColorStop(0, "#fbfaf4"); g.addColorStop(0.86, "#ecebe2"); g.addColorStop(1, "#5a5a55"); c.fillStyle = "#0b0d10"; c.fillRect(0, 0, W, W); c.save(); c.beginPath(); c.arc(W / 2, W / 2, W * 0.49, 0, 7); c.fillStyle = g; c.fill(); c.clip();
  const G = ST.fl[P.fl].genes, cls = P.sorted ? plateClasses(P) : null, maxF = 46;
  if (!P.sorted) { const step = Math.max(1, Math.ceil(lay.length / maxF)); lay.forEach((f, j) => { if (j % step === 0) sel.push(f); }); sel.forEach((f) => drawFly(c, W / 2 + (f.x / 0.06) * W * 0.85, W / 2 + (f.z / 0.06) * W * 0.85, 30, f.a, f.k)); }
  else { const n = cls.length, cols = Math.min(n, n > 4 ? 4 : n), rows = Math.ceil(n / cols), cw = (W * 0.78) / cols, ch = (W * 0.7) / rows;
    cls.forEach((cl, j) => { const cx = W * 0.11 + ((j % cols) + 0.5) * cw, cy = W * 0.17 + (Math.floor(j / cols) + 0.5) * ch, list = lay.filter((f) => f.g === j), m = Math.min(list.length, Math.max(2, Math.round(maxF / n)));
      const R = rngS(P.seed + j); for (let q = 0; q < m; q++) { const a = R() * 6.283, d = Math.sqrt(R()) * Math.min(cw, ch) * 0.3; drawFly(c, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, n > 4 ? 22 : 28, R() * 6.283, list[q].k); }
      c.fillStyle = "rgba(29,40,54,.82)"; const t = "tas " + (j + 1) + (P.counted ? " : " + cl.n : ""); c.font = "bold " + (n > 4 ? 15 : 17) + "px Arial"; const tw = c.measureText(t).width + 12; c.fillRect(cx - tw / 2, cy + ch * 0.36, tw, 22); c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText(t, cx, cy + ch * 0.36 + 16); }); }
  c.restore(); c.strokeStyle = "#222"; c.lineWidth = 6; c.beginPath(); c.arc(W / 2, W / 2, W * 0.49, 0, 7); c.stroke();
  el.querySelector(".bd").textContent = !P.sorted ? sum(P.sample) + " mouches" + (P.awake ? " (les autres se sont envolées)" : " endormies") + " : trie-les au pinceau." : P.counted ? cls.length + " tas comptés · N = " + sum(P.sample) + " (voir le tableau)" : cls.length + " tas" + (P.sorted === "ps" ? " (phénotype et sexe)" : " (phénotype)") + " : compte-les.";
}
function openPanel() {
  const rows = [["Jour", String(Math.floor(ST.day)) + " (salle à 25 °C, temps accéléré)"], ["Éthériseur", ST.eth.charge > 0 ? "coton imbibé (" + ST.eth.charge + " usages)" : "coton sec"], ["Dans l'éthériseur", ST.eth.sample ? sum(ST.eth.sample) + " mouches" + (ST.eth.asleep ? " endormies" : " éveillées") : "—"], ["Plaque de tri", ST.plate ? sum(ST.plate.sample) + " mouches" + (ST.plate.counted ? " (comptées)" : ST.plate.sorted ? " (triées)" : "") : "vide"]];
  ST.fl.forEach((fl) => { if (fl.fem || fl.mal) rows.push(["Flacon " + (fl.i + 1), crossTxt(fl) + (fl.t0 != null ? " · J+" + Math.floor(rel(fl)) + (fl.parents ? " · parents présents" : "") + " · adultes : " + sum(adults(fl)) : " · en préparation") + (fl.count ? " · compté (N = " + fl.count.N + ")" : "")]); });
  rows.push(["Morgue", ST.morgN + " mouches"], ["Essai nº", String(ST.attempts)]);
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}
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

/* ------------------------------------------------------------ tableau : effectifs (compteur), proportions et interprétation (élève), échiquier */
const INTERP = [["dom", "F1 homogène : le phénotype qui s'exprime est dominant"], ["m31", "3/4 – 1/4 : F1 × F1, un couple d'allèles (monohybridisme)"], ["m11", "1/2 – 1/2 : croisement-test d'un hybride F1"],
  ["d9331", "9/16 – 3/16 – 3/16 – 1/16 : deux gènes indépendants (F1 × F1)"], ["d1111", "1/4 – 1/4 – 1/4 – 1/4 : croisement-test, deux gènes indépendants"], ["lies", "2 phénotypes parentaux majoritaires et 2 recombinés minoritaires : deux gènes liés (croisement-test)"], ["x", "Répartition différente chez les ♀ et chez les ♂ : gène porté par le chromosome X"], ["bad", "Répartition éloignée de tous ces cas : erreur de manipulation"]];
const INT_T = Object.fromEntries(INTERP);
const r2 = (x) => Math.round(x * 100) / 100;
const numIn = (txt) => { const v = String(txt).replace(/\s/g, "").replace(",", "."); return /^[-+]?\d*\.?\d+$/.test(v) ? parseFloat(v) : NaN; };
function theoCls(fl, sx) { if (!fl.nom) return null; const o = {}; for (const k in fl.nom) { const c = clsKey(k, fl.genes, sx); o[c] = (o[c] || 0) + fl.nom[k]; } return o; }
function nominalInterp(fl, sx) {
  const T = theoCls(fl, sx); if (!T || !fl.genes.length) return "bad";
  if (sx) { const by = { F: {}, M: {} }; for (const c in T) by[c.slice(-1)][c.slice(0, -1)] = T[c]; const nF = sum(by.F), nM = sum(by.M), ks = new Set([...Object.keys(by.F), ...Object.keys(by.M)]);
    if ([...ks].some((k) => Math.abs((by.F[k] || 0) / nF - (by.M[k] || 0) / nM) > 0.01)) return "x"; }
  const v = Object.values(theoCls(fl, false)).filter((p) => p > 1e-9).sort((a, b) => b - a), near = (a, b) => Math.abs(a - b) < 0.01;
  if (v.length === 1) return "dom"; if (v.length === 2) return near(v[0], 0.75) ? "m31" : near(v[0], 0.5) ? "m11" : "bad"; if (v.length === 4) return near(v[0], 0.5625) ? "d9331" : near(v[0], 0.25) ? "d1111" : "bad"; return "bad";
}
function obsDev(fl) { const C = fl.count, T = theoCls(fl, C.sx); if (!T) return 1; const o = {}; C.cls.forEach((c) => (o[c.c] = c.n / C.N)); return Math.max(...[...new Set([...Object.keys(T), ...Object.keys(o)])].map((k) => Math.abs((T[k] || 0) - (o[k] || 0)))); }
function expectedInterp(fl) { const C = fl.count, nom = nominalInterp(fl, C.sx), dev = obsDev(fl), ok = new Set(); if (dev <= 0.1) ok.add(nom); else ok.add("bad"); if (C.N < 60) { ok.add(nom); ok.add("bad"); } return ok; }
const echOK = (fl) => !!(fl.nomF && fl.nomM && fl.genes.length);
function gamGroups(k, G) { const o = {}; const g = gametes(k); for (const r in g) { const n = gamName(r, G); if (!o[n]) o[n] = { n, p: 0, r }; o[n].p += g[r]; } return Object.values(o); }
const frac = (p) => { for (const d of [1, 2, 4, 8, 16]) { const n = p * d; if (Math.abs(n - Math.round(n)) < 1e-6) return Math.round(n) + "/" + d; } return fmt(p, 3); };
function checkProp(i, j, txt) {
  const fl = ST.fl[i], C = fl.count, c = C.cls[j], w = r2(c.n / C.N), v = numIn(txt);
  if (isNaN(v)) { toast("Écris un nombre, par exemple 0,74.", "bad"); return false; }
  if (Math.abs(v - w) <= 0.011) { fl.ans.p[j] = w; const rest = C.cls.map((x, jj) => jj).filter((jj) => fl.ans.p[jj] == null); if (rest.length === 1) fl.ans.p[rest[0]] = r2(C.cls[rest[0]].n / C.N); /* la dernière proportion se complète seule (moins de saisies) */ log("good", "Flacon " + (i + 1) + " : proportion " + clsName(c.c, fl.genes) + " = " + c.n + " ÷ " + C.N + " = " + fmt(w, 2) + ". Bravo !", "proportion"); toast("✓ Bravo ! " + fmt(w, 2), "good"); renderTable(); return true; }
  ST.miss.p++; fl.missP = (fl.missP || 0) + 1; log("warn", "Proportion refusée (flacon " + (i + 1) + ", " + clsName(c.c, fl.genes) + ") : " + String(txt).trim() + ".", "proportion");
  toast(v > 1 ? "Refusé : une proportion est comprise entre 0 et 1 (effectif ÷ effectif total)." : "✗ Faux, refusé : effectif ÷ effectif total, 2 chiffres après la virgule.", "bad"); return false;
}
function checkInterp(i, v) {
  const fl = ST.fl[i]; if (!fl.count || !v) return;
  if (v === "x" && !fl.count.sx) { ST.miss.i++; fl.missI = (fl.missI || 0) + 1; log("warn", "Interprétation refusée (flacon " + (i + 1) + ") : les sexes n'ont pas été séparés au tri.", "sexes"); toast("Refusé : tu n'as pas trié les sexes, rien ne permet de comparer les ♀ et les ♂.", "bad"); renderTable(); return; }
  if (expectedInterp(fl).has(v)) { fl.ans.i = v; log("good", "Flacon " + (i + 1) + " : " + INT_T[v] + ".", v === "x" ? "lieX" : v === "bad" ? "interp" : v[0] === "d" ? "dihybride" : v === "m31" ? "F2" : v === "m11" ? "testcross" : "F1"); toast("✓ Bravo ! Interprétation juste.", "good"); }
  else { ST.miss.i++; fl.missI = (fl.missI || 0) + 1; log("warn", "Interprétation refusée (flacon " + (i + 1) + ") : « " + INT_T[v] + " ».", "interp"); toast("Refusé : compare tes proportions aux proportions théoriques (et au sexe des mouches).", "bad"); }
  renderTable();
}
function checkEch(i) {
  const fl = ST.fl[i], box = $("#tbl"), get = (s) => [...box.querySelectorAll(`select[data-ech="${s}"][data-f="${i}"]`)].map((x) => x.value), G = fl.genes;
  const okSet = (vals, k) => { const want = gamGroups(k, G).map((g) => g.n).sort(), got = vals.slice().sort(); return got.length === want.length && got.every((v, j) => v === want[j]); };
  const f = get("F"), m = get("M"); if (f.concat(m).some((v) => !v)) return toast("Choisis tous les gamètes avant de valider.", "bad");
  if (okSet(f, fl.nomF) && okSet(m, fl.nomM)) { fl.ans.e = true; log("good", "Échiquier du flacon " + (i + 1) + " complété : gamètes ♀ " + f.join(", ") + " ; gamètes ♂ " + m.join(", ") + ".", G.length > 1 ? "dihybride" : "echiquier"); toast("✓ Bravo ! Gamètes justes : l'échiquier se remplit.", "good"); }
  else { ST.miss.e++; fl.missE = (fl.missE || 0) + 1; log("warn", "Échiquier refusé (flacon " + (i + 1) + ") : revois les gamètes de chaque parent.", "echiquier"); toast("Refusé : chaque gamète reçoit un seul allèle de chaque gène (et X ou Y chez le mâle).", "bad"); }
  renderTable();
}
function echHTML(fl) {
  const G = fl.genes, gf = gamGroups(fl.nomF, G), gm = gamGroups(fl.nomM, G);
  if (!fl.ans.e) { const opts = gamOptions(G), sel = (s, n) => Array.from({ length: n }, (_, j) => `<select data-ech="${s}" data-f="${fl.i}" data-j="${j}"><option value="">?</option>${opts.map((o) => `<option>${o}</option>`).join("")}</select>`).join(" ");
    return `<div class="ech"><b>Échiquier (facultatif)</b> <small>choisis les gamètes de chaque parent (un seul allèle de chaque gène par gamète)</small><div>♀ ${clsName(clsKey(fl.nomF, G, false), G)} : ${sel("F", gf.length)}</div><div>♂ ${clsName(clsKey(fl.nomM, G, false), G)} : ${sel("M", gm.length)}</div><button type="button" class="sb" data-echok="${fl.i}">Valider les gamètes</button></div>`; }
  const sx = G.includes("w"), T = theoCls(fl, sx) || {};
  return `<div class="ech"><b>Échiquier</b><table class="eg"><tr><th>♀ \\ ♂</th>${gm.map((g) => `<th>${g.n}<small>${frac(g.p)}</small></th>`).join("")}</tr>${gf.map((a) => `<tr><th>${a.n}<small>${frac(a.p)}</small></th>${gm.map((b) => { const k = child(a.r, b.r); return `<td>${genoName(k, G)}<small>${clsName(clsKey(k, G, sx), G)}</small></td>`; }).join("")}</tr>`).join("")}</table>
    <small>Proportions théoriques : ${Object.keys(T).sort(clsSort(G)).map((c) => clsName(c, G) + " " + frac(T[c])).join(" · ")}</small></div>`;
}
function renderTable() {
  const box = $("#tbl"); if (!box || !ST.fl) return;
  const a = document.activeElement, keep = a && a.tagName === "INPUT" && box.contains(a) ? { f: a.dataset.f, j: a.dataset.j, v: a.value } : null, sc = box.parentElement ? box.parentElement.scrollTop : 0;
  const done = ST.fl.filter((f) => f.count);
  if (!done.length) { box.innerHTML = '<p style="color:var(--muted);font-size:13px;margin:6px 2px">Aucun comptage pour l\'instant : endors les adultes d\'un flacon, verse-les sur la plaque de tri, trie-les au pinceau et compte-les.</p>'; return; }
  box.innerHTML = done.map((fl) => { const C = fl.count, G = fl.genes, r = role(fl);
    const rows = C.cls.map((c, j) => { const pc = C.cls.length === 1 ? `<td class="au">1,00</td>` : fl.ans.p[j] != null ? `<td class="ok">${fmt(fl.ans.p[j], 2)}<small>✓ Bravo !</small></td>` : `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-f="${fl.i}" data-j="${j}" placeholder="effectif ÷ N"><button type="button" data-f="${fl.i}" data-j="${j}" title="Valider">✓</button></td>`;
      return `<tr><td><b>${clsName(c.c, G)}</b><small>${clsDesc(c.c, G) || "un seul phénotype"}</small></td><td class="au">${c.n}</td>${pc}</tr>`; }).join("");
    const it = fl.ans.i ? `<b style="color:var(--good)">${INT_T[fl.ans.i]} ✓</b>` : `<select data-int="${fl.i}"><option value="">choisis…</option>${INTERP.map((x) => `<option value="${x[0]}">${x[1]}</option>`).join("")}</select>`;
    return `<div class="fb"><div class="fh"><b>Flacon ${fl.i + 1}</b> · ${crossTxt(fl)}<small>${r && ROLE_T[r] ? ROLE_T[r] + " · " : ""}N = ${C.N}${C.sx ? " · trié par sexe" : ""}</small></div>
      <table class="mt st"><tr><th>Phénotype</th><th>Effectif</th><th class="c">Proportion</th></tr>${rows}<tr><td><b>Total</b></td><td class="au">${C.N}</td><td class="au">1,00</td></tr></table>
      <p class="cq">Interprétation : ${it}</p>${echOK(fl) ? echHTML(fl) : ""}</div>`; }).join("");
  box.querySelectorAll("select[data-int]").forEach((s) => (s.onchange = () => s.value && checkInterp(+s.dataset.int, s.value)));
  box.querySelectorAll("button[data-echok]").forEach((b) => (b.onclick = () => checkEch(+b.dataset.echok)));
  box.querySelectorAll("td.in input").forEach((i) => i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") submit(i); }));
  box.querySelectorAll("td.in button").forEach((b) => (b.onclick = () => submit(b.previousElementSibling)));
  if (keep) { const i = box.querySelector(`input[data-f="${keep.f}"][data-j="${keep.j}"]`); if (i) { i.value = keep.v; i.focus(); } }
  if (box.parentElement) box.parentElement.scrollTop = sc;
}
function submit(inp) { if (!inp.value.trim()) return; if (!checkProp(+inp.dataset.f, +inp.dataset.j, inp.value)) { inp.value = ""; const td = inp.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; inp.focus(); } }
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }

/* ------------------------------------------------------------ bilan */
const sameD = (a, b) => { if (!a || !b) return false; const ks = new Set([...Object.keys(a), ...Object.keys(b)]); return [...ks].every((k) => Math.abs((a[k] || 0) - (b[k] || 0)) < 1e-6); };
function evaluate() { /*fini*/
  const done = ST.fl.filter((f) => f.count); if (!done.length) { toast("Compte d'abord les descendants d'un croisement (endormir, trier, compter).", "bad"); return; }
  ST.fini = true; setTimeout(() => toast("Expérience finie : clique sur un flacon ou sur la loupe pour voir le résultat légendé.", "good"), 1200);
  const pts = [], calc = [], todo = [];
  ST.fl.filter((f) => f.t0 != null).forEach((fl) => { const C = fl.count, n = "Flacon " + (fl.i + 1) + " (" + crossTxt(fl) + ")";
    if (fl.fem && !fl.fem.virgin && fl.fem.mates && !sameD(fl.fem.mates, fl.mal.d)) pts.push(n + " : femelles déjà fécondées dans leur flacon d'origine ; environ 20 % des descendants ont pour père un mâle de leur lignée, la répartition est faussée.");
    if ((fl.fem && fl.fem.late) || (fl.mal && fl.mal.late)) pts.push(n + " : mouches prélevées dans un flacon où deux générations étaient mélangées (parents encore présents ou descendants nés après J+20).");
    if (fl.earlyOut != null) pts.push(n + " : parents retirés à J+" + Math.floor(fl.earlyOut) + ", avant la fin de la ponte : peu de descendants.");
    if (!C) return;
    if (C.awake) pts.push(n + " : mouches versées sur la plaque sans être endormies ; " + C.escaped + " se sont envolées, il restait surtout des ailes vestigiales (échantillon faible et biaisé).");
    if (C.parents) pts.push(n + " : parents non retirés du flacon, comptés avec leurs descendants (générations mélangées).");
    if (C.late) pts.push(n + " : compté à J+" + Math.floor(C.rel) + ", après J+20 : la génération suivante émergeait déjà (générations mélangées).");
    if (C.N < NMIN) pts.push(n + " : effectif trop faible (N = " + C.N + (C.early ? ", compté avant la fin de l'émergence" : "") + ") : les proportions dépendent trop du hasard.");
    if (fl.genes.includes("w") && !C.sx) pts.push(n + " : le gène w est porté par le chromosome X, mais les sexes n'ont pas été séparés au tri : impossible de montrer l'hérédité liée au sexe.");
    if (C.cls.length > 1) { const k = C.cls.filter((c, j) => fl.ans.p[j] == null).length; if (k) calc.push("Flacon " + (fl.i + 1) + " : " + k + " proportion(s) à calculer."); }
    if (fl.missP) calc.push("Flacon " + (fl.i + 1) + " : " + fl.missP + " proportion(s) refusée(s) avant la bonne.");
    if (!fl.ans.i) calc.push("Flacon " + (fl.i + 1) + " : interprétation à choisir."); else if (fl.missI) calc.push("Flacon " + (fl.i + 1) + " : " + fl.missI + " interprétation(s) refusée(s).");
    if (fl.missE) calc.push("Flacon " + (fl.i + 1) + " : " + fl.missE + " échiquier(s) refusé(s)."); });
  const c1 = flOfRole("C1"), c2 = flOfRole("C2"), k1 = !!(c1 && c1.count), k2 = !!(c2 && c2.count);
  if (k1 !== k2) pts.push("Gène w : un seul des deux croisements réciproques (♀ sauvage × ♂ w, ♀ w × ♂ sauvage) a été compté ; sans les comparer, on ne peut pas conclure à l'hérédité liée au sexe.");
  const has = (r) => { const f = flOfRole(r); return f && f.count; };
  if (!has("A2") || !has("A3")) todo.push("Monohybridisme : " + [!has("A1") && "croisement P", !has("A2") && "F2 (F1 × F1)", !has("A3") && "croisement-test"].filter(Boolean).join(", ") + ".");
  if (!has("B2") || !has("B3")) todo.push("Dihybridisme (lignée vg eb × sauvage) : " + [!has("B1") && "croisement P", !has("B2") && "F2", !has("B3") && "croisement-test"].filter(Boolean).join(", ") + ".");
  if (!k1 || !k2) todo.push("Hérédité liée au sexe (lignée w) : les deux croisements réciproques, triés par sexe.");
  const ok = !pts.length, o = $("#overlay"); o.hidden = false;
  const tr = done.map((fl) => { const C = fl.count, G = fl.genes, T = theoCls(fl, C.sx); return `<tr><td>${fl.i + 1}</td><td>${crossTxt(fl)}<small>${ROLE_T[role(fl)] || ""}</small></td><td>${C.N}</td><td>${C.cls.map((c) => clsName(c.c, G) + " " + fmt(c.n / C.N, 2)).join("<br>")}</td><td>${T ? Object.keys(T).sort(clsSort(G)).map((c) => clsName(c, G) + " " + fmt(T[c], 2)).join("<br>") : "—"}</td><td>${fl.ans.i ? INT_T[fl.ans.i] + " ✓" : "—"}</td></tr>`; }).join("");
  o.innerHTML = `<div class="card" style="max-width:900px"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · croisements de drosophiles</p><h1>${ok ? "Manipulations correctes : les lois statistiques se vérifient" : "Manipulations à revoir"}</h1>
  <table class="mt"><tr><th>Fl.</th><th>Croisement</th><th>N</th><th>Proportions observées</th><th>Proportions théoriques</th><th>Interprétation</th></tr>${tr}</table>
  <p style="font-size:13.5px;color:var(--muted)">Les effectifs sont tirés au sort : les proportions observées s'écartent un peu des proportions théoriques, d'autant moins que l'effectif est grand.</p>
  ${calc.length ? "<p><b>Tableau :</b></p><ul>" + calc.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p><b>Tableau :</b> proportions, interprétations et échiquiers justes. Bravo !</p>"}
  ${WHY.bilan}
  ${pts.length ? "<p><b>Ce qui a faussé les résultats :</b></p><ul>" + [...new Set(pts)].map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation : femelles vierges, mouches endormies avant le tri, parents retirés vers J+7, comptage après l'émergence complète et avant J+20, effectifs suffisants" + (k1 && k2 ? ", sexes triés et croisements réciproques comparés" : "") + ".</p>"}
  ${todo.length ? "<p><b>À faire ensuite (si tu veux aller plus loin) :</b></p><ul>" + todo.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : ""}
  <div class="row"><button class="btn" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="again" type="button">Tout remettre en ordre</button></div></div>`;
  $("#look").onclick = () => { o.hidden = true; }; $("#again").onclick = () => { o.hidden = true; resetState(); setGuide(ST.guide); };
}

/* ------------------------------------------------------------ démonstration automatique : monohybridisme (P, F1, F2, croisement-test, échiquier) */
async function untilD(cond) { while (ST.demo && !cond()) await demoTick(); if (!ST.demo) throw DEMO_STOP; }
const idle = () => untilD(() => !isBusy());
async function dayTo(d) { if (ST.dayT < d) advance(d - Math.round(ST.dayT)); await untilD(() => ST.day >= ST.dayT && !isBusy()); }
async function demoTable(i) {
  const fl = ST.fl[i]; if (!fl || !fl.count) return; $("#exao").hidden = false; ST.tblShown = true; renderTable();
  for (let j = 0; j < fl.count.cls.length && fl.count.cls.length > 1; j++) { const q = () => $(`#tbl input[data-f="${i}"][data-j="${j}"]`); if (!q()) continue; q().focus(); for (const ch of fmt(fl.count.cls[j].n / fl.count.N, 2)) { const el = q(); if (!el || !ST.demo) return; el.value += ch; await demoWait(0.08); } await demoWait(0.3); if (q()) submit(q()); await demoWait(0.4); }
  if (!fl.ans.i) { const s = $(`#tbl select[data-int="${i}"]`), v = [...expectedInterp(fl)][0]; if (s) { s.value = v; await demoWait(0.5); checkInterp(i, v); await demoWait(0.6); } }
}
async function demoEch(i) { // l'échiquier de la F2 : les gamètes de chaque parent choisis dans les listes, puis validés
  const fl = ST.fl[i]; if (!fl || !fl.count || !echOK(fl) || fl.ans.e) return; $("#exao").hidden = false; ST.tblShown = true; renderTable();
  for (const [sx, k] of [["F", fl.nomF], ["M", fl.nomM]]) { const want = gamGroups(k, fl.genes).map((g) => g.n); const sels = [...$("#tbl").querySelectorAll(`select[data-ech="${sx}"][data-f="${i}"]`)]; for (let j = 0; j < sels.length; j++) { sels[j].value = want[j]; await demoWait(0.4); } }
  await demoWait(0.4); checkEch(i); await demoWait(0.8);
}
const DEMO = [
  { k: "Croisement P", t: "Flacon 1 : femelles de la lignée pure vg (ailes vestigiales) × mâles de la lignée pure sauvage (ailes longues).", why: "lignee", cam: "stocks", run: () => pickPair("vg", "sv", 0), wait: 0.8 },
  { k: "F1", t: "On retire les parents ; quand la F1 est née, on l'endort, on la trie sous la loupe et on compte chaque phénotype.", why: "tri", cam: "cal", run: async () => { calParents(); await idle(); calEmerge(); await idle(); countAll(0, false); }, wait: 1 },
  { k: "Dominance", t: "Toute la F1 a des ailes longues : la F1 est homogène, l'allèle vg+ est dominant et vg est récessif.", why: "F1", cam: "loupe", run: () => demoTable(0), wait: 1 },
  { k: "F1 × F1 et croisement-test", t: "Flacon 2 : F1 × F1. Flacon 3 : F1 × lignée vg (récessive) : c'est le croisement-test.", why: "testcross", cam: "crosses", run: async () => { $("#exao").hidden = true; pickPair("@0", "@0", 1); await idle(); pickPair("@0", "vg", 2); }, wait: 0.8 },
  { k: "F2 et croisement-test", t: "On compte les flacons 2 et 3 : environ 3/4 d'ailes longues et 1/4 d'ailes vestigiales en F2, environ 1/2 – 1/2 pour le croisement-test.", why: "F2", cam: "cal", run: async () => { calParents(); await idle(); calEmerge(); await idle(); countAll(1, false); await idle(); countAll(2, false); }, wait: 1.2 },
  { k: "Proportions et échiquier", t: "Proportion = effectif ÷ effectif total, puis l'interprétation. Échiquier de la F2 : chaque parent F1 donne les gamètes vg+ et vg, à 1/2 chacun.", why: "echiquier", cam: "loupe", run: async () => { await demoTable(1); await demoTable(2); await demoEch(1); }, wait: 1.5 },
  { k: "Bilan", t: "F1 homogène, F2 3/4 – 1/4, croisement-test 1/2 – 1/2 : un couple d'allèles, vg+ dominant sur vg.", why: "bilan", cam: "wide", run: () => { $("#exao").hidden = true; evaluate(); }, wait: 0.5 },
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
function stopDemo() { ST.demo = false; ST.demoPaused = false; setGuide(ST.guide); ST.demoFF = false; toast("Démo arrêtée : continue toi-même, la paillasse est dans l'état où la démo l'a laissée.", ""); }
$("#btnDemo").onclick = () => { if (ST.demo) stopDemo(); else runDemo(); };
$("#startDemo").onclick = runDemo;
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dQuit").onclick = stopDemo;
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); look("wide"); log("info", "Entrée au labo. Objectif : croiser des lignées pures de drosophiles, compter les descendants et retrouver les lois statistiques de la transmission des caractères.", "lignee"); };
$("#reset").onclick = () => { resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); }; $("#btnTable").onclick = openTable;
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); initFx(); resetState(); stepButtons(); cadrages(); demoButtons();
/*legendes-croisements*/ // légendes : on nomme les lignées, les flacons, le matériel de tri ; la répartition des descendants seulement après le bilan
{ const top = (V, h = VH + 0.03) => () => va(gpos(V, [0, h, 0]));
  const resTxt = (fl) => { const C = fl.count; return C ? C.cls.map((c) => clsName(c.c, fl.genes) + " " + fmt(c.n / C.N, 2)).join(" · ") + (fl.ans.i ? " → " + INT_T[fl.ans.i].split(" : ")[0] : "") : "pas compté"; };
  LEGS.stocks = STOCKS.map((n) => ({ at: top(X.stock[n], 0.11), t: STOCK[n].t, m: STOCK[n].s + " · " + STOCK[n].d, c: STOCK[n].col }));
  LEGS.crosses = X.fl.map((V, i) => ({ at: top(V, 0.11), t: "Flacon " + (i + 1), m: () => crossTxt(ST.fl[i]) + (ST.fl[i].t0 != null ? " · J+" + Math.floor(rel(ST.fl[i])) : ""), c: "#1f7a4d", on: () => !!(ST.fl[i].fem || ST.fl[i].mal) && !ST.fini }))
    .concat(X.fl.map((V, i) => ({ fin: true, at: top(V, 0.11), t: () => "Flacon " + (i + 1) + " : " + crossTxt(ST.fl[i]), m: () => resTxt(ST.fl[i]), c: "#1f7a4d", on: () => !!ST.fl[i].count })));
  LEGS.eth = [{ at: () => va(gpos(X.funnel, [0, 0.05, 0])), t: "Entonnoir", m: "les mouches y tombent", c: "#5d6670" }, { at: () => va(gpos(X.eth, [0, 0.012, 0.02])), t: "Coton", m: () => (ST.eth.charge > 0 ? "imbibé d'éther" : "sec"), c: "#2a5aa8" },
    { at: () => va(gpos(X.etherB, [0, 0.11, 0])), t: "Flacon d'éther", m: "très inflammable", c: "#c8302b" }, { at: () => va(gpos(X.eth, [0, 0.03, 0])), t: "Mouches", m: () => (ST.eth.asleep ? "endormies" : "éveillées"), c: "#7a5a10", on: () => !!ST.eth.sample }];
  LEGS.loupe = [{ at: () => va(gpos(X.loupe, [0, 0.135, 0.045])), t: "Objectif de la loupe", m: "grossissement ×10", c: "#5d6670" }, { at: () => va(gpos(X.plate, [0.03, 0.006, 0.02])), t: "Plaque de tri", m: () => (ST.plate ? sum(ST.plate.sample) + " mouches" : "vide"), c: "#1d2836" },
    { at: () => va(gpos(X.brush, [0, 0.15, 0])), t: "Pinceau", m: "trier sans abîmer", c: "#b3462e" }, { at: () => va(gpos(X.counter, [0, 0.04, 0])), t: "Compteur", c: "#8a9099" }, { at: () => va(gpos(X.morgue, [0, 0.09, 0])), t: "Morgue", m: "mouches comptées", c: "#c9a020" },
    { fin: true, at: () => va(gpos(X.plate, [-0.02, 0.006, -0.01])), t: "Résultat", m: () => ST.fl.filter((f) => f.count).map((f) => "fl. " + (f.i + 1) + " : " + resTxt(f)).slice(-3).join(" | ") || "aucun comptage", c: "#1f7a4d" }];
  LEGS.cal = [{ at: () => va(gpos(X.cal, [0, 0.1, 0])), t: "Calendrier", m: () => "jour " + Math.floor(ST.day) + " · temps accéléré", c: "#c8302b" }];
  STOCKS.forEach((n) => (RESVIEW[n] = "stocks")); X.fl.forEach((V, i) => (RESVIEW["f" + i] = "crosses")); ["loupe", "plate", "brush", "counter", "morgue", "eth", "ether"].forEach((n) => (RESVIEW[n] = "loupe"));
}
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, onClick, ST, evaluate, TOOLS, X, suggest, L, look, menuFor, openMenu, focusTool, closeMenu, resetState, NAMES, INFO, DEMO, runDemo, stopDemo,
  pick, pickPair, countAll, calParents, calEmerge, removeParents, etherize, pourPlate, pourAwake, sortPlate, countPlate, toMorgue, chargeEther, advance, emptyFlask, chooseTarget, checkProp, checkInterp, checkEch, expectedInterp, renderTable, role, adults, crossD, gametes, theoCls };
/* pas de mains (demande de l'enseignant, nov. 2026) */
