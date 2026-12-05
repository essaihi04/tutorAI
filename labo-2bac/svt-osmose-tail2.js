/* ------------------------------------------------------------ rendu, caméra, souris (suite de svt-osmose-tail.js) */
const L = {};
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
  const cam = new THREE.PerspectiveCamera(40, 1.6, 0.02, 40); cam.position.set(0.1, BENCH + 0.7, 1.3);
  const ctl = new THREE.OrbitControls(cam, R.domElement); Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, minDistance: 0.06, maxDistance: 2.6, maxPolarAngle: Math.PI * 0.48, enablePan: true, screenSpacePanning: true, panSpeed: 0.5, rotateSpeed: 0.6 }); ctl.target.set(0, BENCH + 0.15, 0);
  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x6f6b66, 0.55));
  const sun = new THREE.DirectionalLight(0xfff3e4, 1.25); sun.position.set(1.8, 4.4, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.2, bottom: -1.2, near: 1, far: 9 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.012; sun.shadow.radius = 4; sun.target.position.set(0, BENCH, -0.2); scene.add(sun, sun.target);
  const back = new THREE.DirectionalLight(0xdbe7ff, 0.35); back.position.set(0, 2.6, -3); scene.add(back);
  initMats(); buildRoom(scene); const g = new THREE.Group(); g.position.set(0, BENCH, 0); scene.add(g); Object.assign(L, { g }); buildBench(g); linColors(scene); g.updateMatrixWorld(true);
  Object.assign(L, { R, scene, cam, ctl, el, g, tw: null, ray: new THREE.Raycaster(), ptr: new THREE.Vector2() });
  const fit = () => { R.setSize(window.innerWidth, window.innerHeight, false); cam.aspect = window.innerWidth / window.innerHeight; cam.updateProjectionMatrix(); }; window.addEventListener("resize", fit); fit();
  let down = null; const pick = (ev) => { L.ptr.set((ev.clientX / window.innerWidth) * 2 - 1, -(ev.clientY / window.innerHeight) * 2 + 1); L.ray.setFromCamera(L.ptr, cam); for (const h of L.ray.intersectObjects(g.children, true)) { let o = h.object, vis = true; while (o) { if (o.visible === false) { vis = false; break; } o = o.parent; } if (!vis) continue; if (h.object.userData.tool) return h.object.userData.tool; } return null; };
  L.pick = pick;
  R.domElement.addEventListener("pointerdown", (ev) => { closeMenu(); showTip(null); down = { x: ev.clientX, y: ev.clientY, t: performance.now() }; });
  R.domElement.addEventListener("pointermove", (ev) => { if (down) return; const n = pick(ev); el.classList.toggle("hot", !!n); showTip(n, ev.clientX, ev.clientY); });
  R.domElement.addEventListener("pointerleave", () => showTip(null));
  const up = (ev) => { if (!down) return; const short = Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 8 && performance.now() - down.t < 400; if (short) onClick(pick(ev), ev.clientX, ev.clientY); down = null; };
  R.domElement.addEventListener("pointerup", up); R.domElement.addEventListener("pointercancel", () => { down = null; });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeMenu(); $("#exao").hidden = true; } });
  R.domElement.addEventListener("dblclick", () => { if (ST.cur && ST.cur.cam) look(ST.cur.cam); });
  let pend = false; const raf = (f) => { if (pend) return; pend = true; requestAnimationFrame((t) => { pend = false; f(t); }); };
  let prev = performance.now(); const loop = (now) => { raf(loop); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; tick(dt * demoMul()); ctl.update(); if (aRedessiner(R, scene, cam)) R.render(scene, cam); placeLabels(); }; raf(loop); setInterval(() => { if (performance.now() - prev > 250) loop(performance.now()); }, 120);
}
function focusCam(c) { if (!c) return; const p1 = new THREE.Vector3(c.p[0], BENCH + c.p[1], c.p[2]), q1 = new THREE.Vector3(c.t[0], BENCH + c.t[1], c.t[2]); if (L.cam.position.distanceTo(p1) < 0.03 && L.ctl.target.distanceTo(q1) < 0.03) return; L.tw = { t0: performance.now(), p0: L.cam.position.clone(), p1, q0: L.ctl.target.clone(), q1 }; }

/* ------------------------------------------------------------ simulation : chaque image */
const mouth = (b) => gpos(b, [0, bLen(b), 0]);
const surfOsm = () => (ST.VS > VBULB ? gpos(X.osm, [0, FY + hNow() / 1000, 0]) : gpos(X.osm, [0, Math.max(0.002, bulbY(ST.VS)), 0]));
function pourEnds(kind) { if (kind === "cu") return [mouth(X.cuB), surfOsm(), COL.cu, 0.0014]; const b = X.bk.position; return [mouth(BOT[kind]()), new THREE.Vector3(b.x + 0.036, bkV() > 1 ? bkSurf() : BK_Y0, b.z + 0.012), kind === "w" ? COL.w : COL.sac, 0.0034]; }
function tick(dt) {
  /*maj-positions*/ L.g.updateMatrixWorld();
  /*legende-tick*/ try { legendTick(); } catch (e) { console.error(e); }
  /*liquide-vif*/ if (window.__LIQS) { for (const m of window.__LIQS) m.emissive.copy(m.color).multiplyScalar(0.45); }
  if ($("#overlay").hidden === false) return;
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt);
  if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q[0] && ST.q[0].obj && !L.tw && !CAM_FIX.has(camFocus) && camFocus !== "ruler") { const wp = new THREE.Vector3(); ST.q[0].obj.getWorldPosition(wp); wp.y -= 0.03; const d = wp.sub(L.ctl.target).multiplyScalar(Math.min(1, dt * 3)); L.ctl.target.add(d); L.cam.position.add(d); } if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); }
  for (const m of LIQS) m.emissive.copy(m.color).multiplyScalar(0.45);
  L.g.updateMatrixWorld();
  X.arcPour.visible = false;
  // --- versements maintenus
  const F = ST.flow;
  if (F && F.ready && F.on && F.short != null && (F.short -= dt) <= 0) { F.short = null; stopPour(); }
  if (F) {
    if (F.ready && F.on) {
      let dv = 0;
      if (F.kind === "cu") { dv = (ST.VS < VBULB || !ST.mem ? 8 : 0.45) * (0.9 + Math.random() * 0.2) * dt; if (F.auto != null) { dv = Math.min(dv, F.auto); F.auto -= dv; } addToOsm(dv); if (F.auto != null && F.auto <= 1e-6) { F.auto = null; stopPour(); } }
      else { if (bkV() >= 650) { F.on = false; F.idle = 1.4; L.ctl.enabled = true; toast("Le bécher est presque plein.", "bad"); pourLog(F); } else { dv = 40 * (0.9 + Math.random() * 0.2) * dt; if (F.kind === "w") ST.Vw += dv; else ST.Vs += dv; } }
      const e = pourEnds(F.kind); arcPour(X.arcPour, e[0], e[1], e[3], 0.2); setCol(X.arcPourM, e[2]); X.arcPourM.opacity = F.kind === "cu" ? 0.88 : 0.6;
    } else if (!F.on && !F.back) { F.idle -= dt; if (F.idle <= 0 && !ST.q.length) pourBack(); }
  }
  for (const k of ["cu", "w", "s"]) { const bt = BOT[k](), u = bt.userData, s = u.s || 1, kk = clamp((Math.abs(bt.rotation.z) - 1.15) / 0.5, 0, 1); u.liq.scale.y = 1 - 0.25 * kk; u.liq.position.y = lerp(0.004 + 0.0425 * s, 0.1 * s - (0.085 * s * 0.75) / 2, kk); u.neck.visible = kk > 0.35; }
  // --- temps de l'expérience : réel avant le repère h0, accéléré ensuite (sauf pendant un versement)
  const dtm = chronoOn() && !F ? (dt * ST.acc) / 60 : dt / 60; ST.simT += dtm;
  const imm = immersed() && ST.oPos !== "move", h = hNow(), tau = leakTau();
  let dh = 0;
  if (ST.VS > 1 && imm) {
    if (ST.mem) { // osmose à travers la membrane
      const cel = ST.mem === "cel", A = cel ? 3 : 0.75, sg = cel ? 0.6 : 1, B = cel ? 0.01 : 0, r = 1 - Math.exp(-(ST.simT - (ST.plunge ? ST.plunge.t : 0)) / 3);
      dh += (A * sg * (cT() - cB()) * r - B * (h - hWater())) * dtm;
      if (cel) { const dn = Math.max(-ST.nB, 0.045 * (cT() - cuB()) * 0.037 * dtm); ST.nT -= dn; ST.nB += dn; }
    }
    if (tau > 0) { if (h > hWater()) dh -= ((h - hWater()) / tau) * dtm; const dn = (ST.nT * dtm) / (ST.mem ? 12 : 1.5); ST.nT -= dn; ST.nB += dn; ST.outVol += Math.max(0, -dh) * mm2mL; if (!ST.leakSeen && chronoOn()) { ST.leakSeen = true; } }
    const dV = Math.max(-ST.VS + 0.5, dh * mm2mL); ST.VS += dV; if (ST.h0 != null && ST.h1 == null) ST.wIn = (ST.wIn || 0) + (tau > 0 ? 0 : dV);
  } else if (ST.VS > 0.01 && tau > 0 && ST.oPos !== "move") { // fuite à l'air libre : la solution goutte dans le bécher
    const rate = !ST.mem ? 6 : ST.pierced ? 0.05 : 0.012, dv = Math.min(ST.VS, rate * dt), c = cT(); ST.VS -= dv; ST.nT = Math.max(0, ST.nT - dv * 0.001 * c); ST.nB += dv * 0.001 * c; ST.Vw += dv; ST.outVol += dv;
    if (dv > 0 && ST.mem) once("drip", "warn", "La solution goutte sous la membrane : " + (ST.pierced ? "elle est déchirée." : "elle n'est pas ligaturée."), ST.pierced ? "pierce" : "tie");
  }
  if (ST.outVol > 0.3 && imm && ST.VS > 1) once("leak", "bad", "Une traînée bleue sort sous la membrane et le niveau baisse : la solution fuit.", ST.pierced ? "pierce" : !ST.mem ? "noMem" : "tie");
  if (cuB() > 0.004 && bkV() > 1) { if (!ST.flags.blue) { ST.flags.blue = true; log("info", "L'eau du bécher commence à se colorer en bleu.", ST.mem === "cel" ? "cello" : "tie"); } }
  if (chronoOn() && !imm && ST.VS > 1) once("dryRun", "warn", "Le chronomètre tourne mais la membrane n'est pas dans le liquide du bécher.", "dry");
  // --- chronomètre et hauteurs notées toutes les 10 min
  if (chronoOn()) {
    ST.chrono += dtm; X.lcdC.set(clk(ST.chrono), "");
    for (const t of TS) if (ST.chrono >= t && ST.reads[t] == null) { ST.reads[t] = Math.round(hNow()); if (t === 20) ST.flags.cBhi = cB() > cT(); log("info", "t = " + t + " min : h = " + ST.reads[t] + " mm (noté dans le tableau).", t === 60 ? "h1" : "time"); renderTable(); showTable(); if (t === 60) toast("Une heure : repère h1 au marqueur.", "good"); }
    if (camFocus === "ruler" && !L.tw && !ST.q.length && Math.abs(hNow() - (ST.camH ?? hNow())) > 6) { ST.camH = hNow(); look("ruler"); }
  }
  ST.hMax = Math.max(ST.hMax, h); ST.hMin = Math.min(ST.hMin, h);
  // --- osmomètre : solution dans l'entonnoir et dans le tube
  { const V = ST.VS, show = V > 0.05; const col = mixHex(COL.w, COL.cu, clamp((cT() / C0) * 1.15, 0, 1)); setCol(X.cuM, col);
    bulbBand(X.bulbLiq, show ? bulbY(Math.min(V, VBULB)) : 0); if (!show) X.bulbLiq.visible = false;
    const hh = V > VBULB ? (V - VBULB) / mm2mL / 1000 : 0; X.stemLiq.visible = hh > 0.0005; if (X.stemLiq.visible) { X.stemLiq.scale.y = hh; X.stemLiq.position.y = FY + hh / 2; }
    X.men.visible = X.stemLiq.visible; X.men.position.y = FY + hh; X.cuM.opacity = 0.86; }
  // --- bécher : niveau (avec l'entonnoir plongé), couleur qui bleuit si le sulfate de cuivre sort
  { const V = bkV(), y = bkSurf(); X.bkLiq.visible = V > 1; X.bkRing.visible = V > 1; if (V > 1) { const hh = y - BK_Y0; X.bkLiq.scale.y = hh; X.bkLiq.position.y = BK_Y0 + hh / 2; X.bkRing.position.y = y; const kb = clamp(cuB() / 0.05, 0, 1); setCol(X.bkM, mixHex(COL.w, COL.cuL, Math.sqrt(kb))); X.bkM.opacity = 0.55 + 0.3 * kb; } }
  // --- panache bleu sous la membrane (fuite ou cellophane), gouttes à l'air libre
  { const on = imm && ST.VS > 1 && (tau > 0 || ST.mem === "cel") && cT() > 0.05; X.plume.visible = on;
    if (on) { const k = tau > 0 ? 1 : 0.5; X.plumeM.opacity = 0.32 * k; X.plume.children.forEach((s) => { const u = s.userData; u.ph = (u.ph + dt * 0.35) % 1; const r = 0.006 + u.ph * 0.02; s.position.set(Math.cos(u.a) * r, -0.002 - u.ph * Math.max(0.004, mouthY() - BK_Y0 - 0.004), Math.sin(u.a) * r); s.scale.setScalar(0.5 + u.ph * 1.4); }); }
    const dr = !imm && ST.VS > 0.01 && tau > 0 && ST.oPos !== "move"; X.drip.visible = dr; if (dr) { const m = gpos(X.osm, [0.004, -0.001, 0]), y1 = bkV() > 1 ? bkSurf() : BK_Y0; X.drip.scale.set(!ST.mem ? 2 : 0.8, m.y - y1, !ST.mem ? 2 : 0.8); X.drip.position.set(m.x, (m.y + y1) / 2, m.z); setCol(X.dripM, COL.cu); } }
  X.arrows.visible = ST.fini && imm && ST.mem && !ST.pierced && ST.tied; if (X.arrows.visible) X.arrows.rotation.z = (rose() ?? 1) >= 0 ? 0 : Math.PI;
  const sp = $("#btnSpeed"); if (sp && sp.dataset.v !== String(ST.acc)) { sp.dataset.v = String(ST.acc); sp.textContent = "⏩ ×" + ST.acc; }
  updGuide();
}
function placeLabels() {
  const box = $("#labels"), g = ST.cur, overlayUp = $("#overlay").hidden === false, showMain = g && ST.guide && !ST.demo && !overlayUp;
  if (!showMain) box.innerHTML = "";
  else {
    if (!box.firstChild) box.innerHTML = '<div class="ring"></div><div class="chip"><span class="k"></span> <span class="v"></span></div>';
    const [ring, chip] = box.children, t = TOOLS[g.on], v = t ? t.anchor.clone() : null; if (t) { t.obj.localToWorld(v); v.project(L.cam); }
    if (!t || v.z > 1) ring.style.display = chip.style.display = "none";
    else { const x = ((v.x + 1) / 2) * window.innerWidth, y = ((1 - v.y) / 2) * window.innerHeight; ring.style.display = chip.style.display = ""; ring.style.left = chip.style.left = x + "px"; ring.style.top = chip.style.top = y + "px"; chip.querySelector(".k").textContent = g.k; chip.querySelector(".v").textContent = g.v ? "· " + g.v : ""; }
  }
  let lv = $("#lvl"); if (!lv) { lv = document.createElement("div"); lv.id = "lvl"; lv.className = "chip lvl"; box.after(lv); }
  if (ST.guide && !overlayUp && ST.VS > VBULB + 0.05 && (camFocus === "ruler" || camFocus === "mont" || camFocus === "top")) { const p0 = gpos(X.osm, [-0.004, FY + hNow() / 1000, 0]); const p = L.g.localToWorld(p0).project(L.cam); if (p.z < 1) { lv.hidden = false; lv.style.left = ((p.x + 1) / 2) * window.innerWidth - 120 + "px"; lv.style.top = ((1 - p.y) / 2) * window.innerHeight + "px"; lv.innerHTML = '<span class="k">niveau</span> ' + Math.round(hNow()) + " mm"; } else lv.hidden = true; } else lv.hidden = true;
}
function openPanel() {
  const rows = [["Membrane", ST.mem ? (ST.mem === "semi" ? "semi-perméable" : "cellophane (perméable)") + (ST.tied ? ", ligaturée" : ", non ligaturée") + (ST.pierced ? ", déchirée" : "") : "aucune"], ["Solution dans l'osmomètre", g1(ST.VS) + " mL"], ["Niveau sur la règle", Math.round(hNow()) + " mm"], ["Bécher", Math.round(ST.Vw) + " mL d'eau distillée" + (ST.Vs > 1 ? " + " + Math.round(ST.Vs) + " mL de saccharose" : "")], ["Osmomètre", ST.oPos === "hi" ? "relevé" : ST.oPos === "fond" ? "posé au fond" : "plongé, membrane à 1 cm du fond"], ["Concentration dans le tube / dans le bécher", fmt(cT(), 2) + " / " + fmt(cB(), 2) + " osmol/L"], ["Sulfate de cuivre sorti dans le bécher", Math.round((ST.nB / Math.max(1e-6, ST.nB + ST.nT)) * 100) + " %"], ["h0 · h1", (ST.h0 ?? "—") + " mm · " + (ST.h1 ?? "—") + " mm"], ["Chronomètre", chronoOn() ? clk(ST.chrono) : "arrêté"], ["Essai nº", String(ST.attempts)]];
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}
function evaluate() { /*fini*/
  if (ST.h0 == null) { toast("Fais d'abord l'expérience : plonge l'osmomètre et repère h0.", "bad"); return; }
  ST.fini = true; setTimeout(() => toast("Expérience finie : clique sur un objet pour voir son résultat avec sa légende.", "good"), 1200);
  const pts = [], R = ST.reads, dh = rose(), wIn = ST.wIn || 0;
  if (!ST.mem) pts.push("Pas de membrane : la solution est sortie par le bas de l'entonnoir.");
  else if (ST.mem === "cel") pts.push("Cellophane à la place de la membrane semi-perméable : elle laisse passer le sulfate de cuivre, qui est sorti (diffusion). Le niveau est monté un peu (jusqu'à " + Math.round(ST.hMax) + " mm) puis il est redescendu, et l'eau du bécher a bleui.");
  if (ST.mem && !ST.tied) pts.push("Membrane non ligaturée : la solution a fui par les bords, le niveau a baissé.");
  if (ST.pierced) pts.push("Entonnoir posé au fond du bécher : la membrane s'est déchirée, la solution a fui par le trou.");
  if (ST.Vs > 1) pts.push("Le bécher contenait de la solution de saccharose (" + fmt(cB(), 2) + " osmol/L) : il était plus concentré que la solution du tube (" + fmt(cT(), 2) + " osmol/L). L'eau est sortie du tube : le niveau a baissé.");
  if (ST.Vw + ST.Vs < 1) pts.push("Bécher vide : la membrane n'était dans aucun liquide.");
  else if (ST.flags.dryRun) pts.push("La membrane n'était pas dans le liquide du bécher pendant la mesure : rien ne pouvait passer.");
  if (ST.flags.h0early) pts.push("h0 repéré avant que la membrane soit dans l'eau : le chronomètre a tourné pour rien.");
  if (ST.flags.h0late) pts.push("h0 repéré tard : le niveau avait déjà monté, la montée mesurée est trop faible.");
  if (ST.flags.overflow) pts.push("Tube trop rempli : la solution a débordé par le haut.");
  if (ST.h1 == null) pts.push("h1 n'a pas été repéré au marqueur.");
  else if (ST.flags.h1early) pts.push("h1 repéré avant une heure (" + Math.floor(ST.h1T) + " min).");
  if (R[60] == null) pts.push("L'expérience n'a pas duré une heure : il manque des hauteurs dans le tableau.");
  if (ST.miss) pts.push(ST.miss + " réponse(s) refusée(s) dans le tableau.");
  const nAns = Object.keys(QS).filter((k) => ST.ans[k] != null).length + calcKeys().filter((k) => ST.ans[k] != null).length, nTot = Object.keys(QS).length + calcKeys().length;
  const ok = ST.mem === "semi" && ST.tied && !ST.pierced && ST.Vs < 1 && !ST.flags.h0early && !ST.flags.h0late && R[60] != null && dh != null && dh > 30;
  const o = $("#overlay"); o.hidden = false;
  o.innerHTML = `<div class="card"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · essai nº ${ST.attempts}</p><h1>${ok ? "L'osmose est mise en évidence" : R[60] == null ? "Expérience à terminer" : "Résultat faussé"}</h1>
  <div class="res"><span>Membrane</span><b>${ST.mem ? (ST.mem === "semi" ? "semi-perméable" : "cellophane") + (ST.tied ? ", ligaturée" : ", non ligaturée") + (ST.pierced ? ", déchirée" : "") : "aucune"}</b><span>Liquide du bécher</span><b>${ST.Vs > 1 ? "saccharose 1,5 mol/L" : ST.Vw > 1 ? "eau distillée" : "aucun"}</b><span>h0 → h1 (repérés)</span><b>${ST.h0} mm → ${ST.h1 ?? "—"} mm</b><span>Montée en une heure (tableau)</span><b>${dh == null ? "—" : (dh > 0 ? "+" : "") + dh + " mm"}</b><span>Volume correspondant</span><b>${dh == null ? "—" : fmt(dh * mm2mL, 2) + " mL"}</b><span>Eau réellement entrée par osmose</span><b>${fmt(wIn, 2)} mL</b><span>Solution sortie par une fuite</span><b>${fmt(ST.outVol, 2)} mL</b><span>Sulfate de cuivre passé dans le bécher</span><b>${Math.round((ST.nB / Math.max(1e-6, ST.nB + ST.nT)) * 100)} %</b><span>Réponses justes</span><b>${nAns} / ${nTot}</b></div>
  <p>${ok ? "L'eau distillée (milieu hypotonique) est passée dans la solution de sulfate de cuivre (milieu hypertonique) à travers la membrane semi-perméable : le niveau est monté de h0 à h1. C'est la loi de l'osmose." : "Les points ci-dessous expliquent ce qui a faussé l'expérience."}</p>
  ${pts.length ? "<p><b>Ce qui a influencé le résultat :</b></p><ul>" + pts.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation relevée.</p>"}
  <div class="row"><button class="btn" id="again" type="button">Vider et recommencer</button><button class="btn ghost" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="seeLog" type="button">Voir le carnet</button></div></div>`;
  $("#again").onclick = () => { o.hidden = true; emptyAll(); }; $("#look").onclick = () => { o.hidden = true; look("mont"); }; $("#seeLog").onclick = () => { o.hidden = true; openPanel(); };
}

/* ------------------------------------------------------------ démonstration : les mêmes gestes que l'élève, cadrés et expliqués */
const until = async (cond) => { while (!cond()) await demoTick(); };
const fast = async (cond) => { const a = ST.acc; ST.acc = 120; await until(cond); ST.acc = a; };
async function demoPour(kind, cond) { startPour(kind); await until(() => ST.flow && ST.flow.ready); await until(cond); stopPour(); await until(() => !ST.flow); }
const DEMO = [
  { k: "Membrane", t: "On tend la membrane semi-perméable sur la partie évasée de l'entonnoir et on la ligature avec un fil bien serré.", why: "mem", cam: "mem", run: () => mountMem("semi", true), wait: 1.5 },
  { k: "Sulfate de cuivre", t: "On remplit l'osmomètre par le haut du tube avec la solution bleue de sulfate de cuivre, jusqu'à quelques centimètres au-dessus de l'entonnoir.", why: "cu", cam: "top", run: () => demoPour("cu", () => hNow() >= 50), wait: 1 },
  { k: "Eau distillée", t: "On verse environ 450 mL d'eau distillée dans le bécher.", why: "eau", cam: "bk", run: () => demoPour("w", () => bkV() >= 445), wait: 1 },
  { k: "Plonger", t: "On descend l'osmomètre : la membrane plonge dans l'eau, à 1 cm du fond. La pince tient le tube vertical.", why: "plunge", cam: "mont", run: () => moveOsm("lo"), wait: 1 },
  { k: "Repère h0", t: "Tout de suite, on repère le niveau de départ h0 au marqueur, et le chronomètre démarre.", why: "h0", cam: "ruler", run: () => markH(0), wait: 1.5 },
  { k: "Une heure", t: "Le niveau monte lentement dans le tube (temps accéléré). Les hauteurs s'écrivent toutes les 10 minutes dans le tableau.", why: "time", cam: "ruler", run: () => fast(() => ST.chrono >= 60), wait: 1 },
  { k: "Repère h1", t: "Au bout d'une heure, on repère le nouveau niveau h1. Le niveau est monté : de l'eau est entrée dans l'osmomètre.", why: "h1", cam: "ruler", run: () => markH(1), wait: 2 },
  { k: "Tableau", t: "Dans le tableau : h − h0 à chaque relevé, la vitesse de montée, la pression osmotique de la solution, et les questions sur le sens de l'eau et la loi de l'osmose.", why: "osmose", cam: "mont", run: () => { const d = rowData(); for (const k of calcKeys()) if (d[k] != null) ST.ans[k] = d[k]; for (const k in QS) if (QS[k].need()) ST.ans[k] = qOk(QS[k]); renderTable(); showTable(); }, wait: 3 },
  { k: "Bilan", t: "Fin de la démonstration : à toi de refaire l'expérience, avec ou sans erreurs (cellophane, membrane non ligaturée, saccharose dans le bécher…).", why: null, cam: "mont", run: evaluate, wait: 0.5 },
];
const demoTick = () => new Promise((r) => setTimeout(r, 100)).then(async () => { while (ST.demo && ST.demoPaused) await new Promise((r) => setTimeout(r, 100)); if (!ST.demo) throw DEMO_STOP; });
async function demoWait(s) { const t0 = performance.now(); while (ST.demo && ((performance.now() - t0) * demoMul() < s * 1000 || ST.busy || ST.q.length)) { await demoTick(); if (ST.demoSkip) { ST.demoSkip = false; break; } } if (!ST.demo) throw DEMO_STOP; }
const DEMO_STOP = {};
function demoMul() { return ST.demo ? (ST.demoFF ? 12 : ST.demoSpeed || 1) : 1; }
function demoButtons() {
  const b = $("#dSpeed"); if (!b || b.dataset.on) return; b.dataset.on = "1"; b.textContent = "Vitesse ×" + (ST.demoSpeed || 1);
  b.onclick = () => { const v = [1, 2, 4], k = (v.indexOf(ST.demoSpeed || 1) + 1) % v.length; ST.demoSpeed = v[k]; b.textContent = "Vitesse ×" + ST.demoSpeed; toast("Démonstration ×" + ST.demoSpeed + ".", ""); };
}
function stopFlows() { if (ST.flow && ST.flow.on) stopPour(); }
async function runDemo() {
  X.osm.position.set(BK[0], Y_HI, BK[2]); resetState(); $("#overlay").hidden = true; $("#panel").hidden = true; closeMenu(); ST.demo = true; ST.demoPaused = false; const d = $("#demo"); setGuide(true);
  try { for (let i = 0; i < DEMO.length && ST.demo; i++) {
    ST.demoFF = false;
    const s = DEMO[i]; d.querySelector(".n").textContent = "Démo " + (i + 1) + "/" + DEMO.length; d.querySelector(".k").textContent = s.k; d.querySelector(".t").textContent = s.t; d.querySelector(".w").innerHTML = s.why ? WHY[s.why] : ""; d.querySelector(".bar i").style.width = ((i + 1) / DEMO.length) * 100 + "%";
    look(s.cam); await demoWait(1.4); if (!ST.demo) break;
    while (ST.demo && isBusy()) await demoTick(); if (!ST.demo) break;
    await s.run(); if (!ST.demo) break; while (ST.demo && (ST.q.length || ST.busy)) await demoTick(); await demoWait(s.wait);
  } } catch (e) { if (e !== DEMO_STOP) console.error(e); }
  if (ST.demo) { ST.demo = false; setGuide(ST.guide); }
}
function stopDemo() { ST.demo = false; ST.demoPaused = false; stopFlows(); setGuide(ST.guide); ST.demoFF = false; toast("Démo arrêtée : continue toi-même, la paillasse est dans l'état où la démo l'a laissée.", ""); }
$("#btnDemo").onclick = () => { if (ST.demo) stopDemo(); else runDemo(); };
$("#startDemo").onclick = runDemo;
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; if (ST.demoPaused) { ST.demoHeld = ST.flow && ST.flow.on ? ST.flow.kind : null; stopFlows(); } else if (ST.demoHeld && ST.flow) { startPour(ST.demoHeld); ST.demoHeld = null; } $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dQuit").onclick = stopDemo;
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); look("wide"); log("info", "Entrée au labo. Objectif : mettre en évidence le passage de l'eau à travers une membrane semi-perméable (l'osmose) avec un osmomètre.", "osmose"); };
$("#reset").onclick = () => { if (isBusy()) return busyToast(); ST.q = []; X.osm.position.set(BK[0], Y_HI, BK[2]); resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); };
$("#btnTable").onclick = openTable;
$("#btnSpeed").onclick = () => { const v = [10, 30, 60, 120], k = (v.indexOf(ST.acc) + 1) % v.length; ST.acc = v[k]; toast("Temps de l'expérience accéléré ×" + ST.acc + " (après le repère h0).", ""); };
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); resetState(); stepButtons(); cadrages(); demoButtons();
/*legendes-osmose*/ /* légendes des vues d'observation ; « fin » : résultat montré après le bilan */
{
  const P = (o, a) => () => gpos(o, a).toArray(), filled = () => ST.VS > 2, stem = () => ST.VS > VBULB + 0.05;
  const hyper = () => (cT() >= cB() ? "tube" : "bk");
  const tube = { at: P(X.osm, [0.0035, FY + 0.235, 0]), t: "tube (colonne)", m: "règle graduée en mm derrière le tube", c: "#5d6670" };
  const memL = { at: P(X.osm, [0.03, -0.0005, 0.004]), t: () => (ST.mem === "cel" ? "cellophane" : "membrane semi-perméable"), m: () => (ST.pierced ? "déchirée" : ST.tied ? "ligaturée au fil" : "non ligaturée"), c: "#a5813d", on: () => !!ST.mem };
  const solL = { at: () => gpos(X.osm, [-0.012, Math.max(0.006, bulbY(Math.min(ST.VS, VBULB)) * 0.45), 0.004]).toArray(), t: "solution de sulfate de cuivre", m: "dans l'osmomètre", c: "#1565c0", on: filled };
  const bkL = { at: () => gpos(X.bk, [-0.04, Math.max(0.01, (bkSurf() - BK_Y0) * 0.35), 0.01]).toArray(), t: () => (ST.Vs > 1 ? "solution de saccharose" : "eau distillée"), m: "dans le bécher", c: "#3f6fa3", on: () => bkV() > 1 };
  const h0L = { at: () => gpos(X.osm, [0.016, X.m0.position.y, -0.0035]).toArray(), t: "h0", m: () => "niveau de départ : " + ST.h0 + " mm", c: "#d02a2a", on: () => ST.h0 != null, side: "R" };
  const h1L = { at: () => gpos(X.osm, [0.016, X.m1.position.y, -0.0035]).toArray(), t: "h1", m: () => "au bout de " + Math.floor(ST.h1T) + " min : " + ST.h1 + " mm", c: "#1f8a3a", on: () => ST.h1 != null, side: "R" };
  const nowL = { at: () => gpos(X.osm, [-0.002, FY + hNow() / 1000, 0]).toArray(), t: "niveau de la solution", m: () => Math.round(hNow()) + " mm", c: "#1565c0", on: () => stem() && !ST.fini, side: "L" };
  const finT = { at: () => gpos(X.osm, [-0.01, 0.025, 0]).toArray(), t: () => (hyper() === "tube" ? "milieu hypertonique" : "milieu hypotonique"), m: () => "solution du tube : " + fmt(cT(), 2) + " osmol/L", c: "#1565c0", fin: true, on: filled, side: "L" };
  const finB = { at: () => gpos(X.bk, [0.04, 0.02, 0.01]).toArray(), t: () => (hyper() === "tube" ? "milieu hypotonique" : "milieu hypertonique"), m: () => "bécher : " + fmt(cB(), 2) + " osmol/L", c: "#3f6fa3", fin: true, on: () => bkV() > 1, side: "R" };
  const finW = { at: () => gpos(X.osm, [0.014, -0.012, 0.012]).toArray(), t: "sens de l'eau", m: () => ((rose() ?? 0) >= 0 ? "du bécher vers le tube : le niveau monte (osmose)" : "du tube vers le bécher : le niveau baisse"), c: "#1f7fd6", fin: true, on: () => immersed() && !!ST.mem && ST.tied && !ST.pierced, side: "R" };
  LEGS.mont = [tube, memL, solL, bkL, h0L, h1L, finT, finB, finW];
  LEGS.bk = [memL, solL, bkL, finT, finB, finW];
  LEGS.mem = [memL, { at: P(X.osm, [-0.03, 0.009, 0.004]), t: "fil de ligature", m: "serre la membrane contre le verre", c: "#b2342a", on: () => !!ST.mem && ST.tied }, solL];
  LEGS.ruler = [h0L, h1L, nowL, { at: P(X.osm, [0.02, FY + 0.01, -0.004]), t: "règle", m: "graduée en mm, 0 à la base du tube", c: "#5d6670", side: "R", on: () => ST.h0 == null }];
  LEGS.top = [{ at: () => tubeTop().toArray(), t: "haut du tube", m: "petit entonnoir pour verser", c: "#5d6670", on: () => X.tf.visible }, solL];
  Object.assign(RESVIEW, { osm: "mont", becher: "mont", cuso4: "mont", eauD: "mont", sacch: "mont", memSP: "mont", memCel: "mont", feutre: "ruler", chrono: "ruler" });
}
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, placeLabels, onClick, ST, evaluate, TOOLS, X, suggest, L, look, menuFor, mountMem, startPour, stopPour, pourDrops, moveOsm, markH, emptyAll, rowData, checkNum, checkQ, renderTable, runDemo, stopDemo, runQueue, hNow, cT, cB, cuB, immersed, bkV, VBULB, QS };
/* pas de mains (demande de l'enseignant, nov. 2026) */
