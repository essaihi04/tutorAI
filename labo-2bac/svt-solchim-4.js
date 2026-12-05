
/* ------------------------------------------------------------ rendu, caméra, souris */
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
  const ctl = new THREE.OrbitControls(cam, R.domElement); Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, minDistance: 0.15, maxDistance: 2.8, maxPolarAngle: Math.PI * 0.48, enablePan: true, screenSpacePanning: true, panSpeed: 0.5, rotateSpeed: 0.6 }); ctl.target.set(0, BENCH + 0.15, -0.15);
  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x6f6b66, 0.55));
  const sun = new THREE.DirectionalLight(0xfff3e4, 1.25); sun.position.set(1.8, 4.4, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.2, bottom: -1.2, near: 1, far: 9 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.012; sun.shadow.radius = 4; sun.target.position.set(0, BENCH, -0.2); scene.add(sun, sun.target);
  const back = new THREE.DirectionalLight(0xdbe7ff, 0.35); back.position.set(0, 2.6, -3); scene.add(back);
  initMats(); buildRoom(scene); const g = new THREE.Group(); g.position.set(0, BENCH, 0); scene.add(g);
  Object.assign(L, { R, scene, cam, ctl, el, g, tw: null, ray: new THREE.Raycaster(), ptr: new THREE.Vector2() });
  buildBench(g); linColors(scene); g.updateMatrixWorld(true);
  const fit = () => { R.setSize(window.innerWidth, window.innerHeight, false); cam.aspect = window.innerWidth / window.innerHeight; cam.updateProjectionMatrix(); }; window.addEventListener("resize", fit); fit();
  let down = null; const pick = (ev) => { L.ptr.set((ev.clientX / window.innerWidth) * 2 - 1, -(ev.clientY / window.innerHeight) * 2 + 1); L.ray.setFromCamera(L.ptr, cam); for (const h of L.ray.intersectObjects(g.children, true)) { let o = h.object, vis = true; while (o) { if (o.visible === false) { vis = false; break; } o = o.parent; } if (!vis) continue; if (h.object.userData.tool) return h.object.userData.tool; } return null; };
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
// info-bulle contextuelle au survol d'un objet (désactivée si un menu ou une fenêtre est ouvert)
function showTip(name, x, y) {
  let t = $("#tip"); if (!t) { t = document.createElement("div"); t.id = "tip"; t.className = "tip"; document.body.append(t); }
  if (!name || !INFO[name] || !$("#menu").hidden || $("#overlay").hidden === false) { t.hidden = true; return; }
  if (t.dataset.n !== name) { t.dataset.n = name; t.innerHTML = INFO[name]; }
  t.hidden = false; const r = t.getBoundingClientRect(); t.style.left = clamp(x + 16, 8, window.innerWidth - r.width - 8) + "px"; t.style.top = clamp(y + 18, 8, window.innerHeight - r.height - 8) + "px";
}
function focusCam(c) { if (!c) return; const p1 = new THREE.Vector3(c.p[0], BENCH + c.p[1], c.p[2]), q1 = new THREE.Vector3(c.t[0], BENCH + c.t[1], c.t[2]); if (L.cam.position.distanceTo(p1) < 0.03 && L.ctl.target.distanceTo(q1) < 0.03) return; L.tw = { t0: performance.now(), p0: L.cam.position.clone(), p1, q0: L.ctl.target.clone(), q1 }; }
const WATER = new THREE.Color(0xdcecff), CLEAR = new THREE.Color(0xf1ead8), BROWN = new THREE.Color(0x4a2f1c), CLAYC = new THREE.Color(0xc9a982);
let condT = 0, cabKey = "";
function tick(dt) {
  /*maj-positions*/ L.g.updateMatrixWorld(); // positions à jour pour les filets, même sans nouvelle image
  /*flacon-penche*/ for (const n in TOOLS) { const o = TOOLS[n].obj, lq = o && o.userData && o.userData.lq; if (!lq) continue; const k = clamp((Math.abs(o.rotation.z) - 1.1) / 0.6, 0, 1); lq.position.y = 0.04 + 0.04 * k; lq.scale.y = 1 - 0.3 * k; } // liquide du flacon penché : côté goulot
  /*legende-tick*/ try { legendTick(); } catch (e) { console.error(e); }
  /*liquide-vif*/ if (window.__LIQS) { for (const m of window.__LIQS) m.emissive.copy(m.color).multiplyScalar(0.45); if (!window.__liqRO) { window.__liqRO = 1; L.scene.traverse((o) => { if (o.material && window.__LIQS.includes(o.material) && o.renderOrder < 3.5) o.renderOrder = 3.5; }); } }
  if ($("#overlay").hidden === false) return;
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt);
  /*camera-suivi*/ if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q[0] && ST.q[0].obj && !L.tw && !CAM_FIX.has(camFocus)) { const wp = new THREE.Vector3(); ST.q[0].obj.getWorldPosition(wp); wp.y -= 0.03; const d = wp.sub(L.ctl.target).multiplyScalar(Math.min(1, dt * 2)); L.ctl.target.add(d); L.cam.position.add(d); } if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); } // fin du geste : la caméra revient sur la vue de l'action en cours
  const dtm = (dt * (ST.fPour || ST.pouring != null ? 1 : ST.acc)) / 60; ST.simT += dtm; // temps de l'expérience accéléré, sauf pendant les versements
  // béchers de suspension : équilibre sol/eau, décantation, aspect
  ST.bk.forEach((b, i) => {
    const B = X.bk[i].userData, k = b.soil;
    if (k && b.w > 1) { if (!b.stirred) { b.eq = Math.min(1, b.eq + dtm / 30); b.susp = Math.max(b.susp, 0.12); } else b.susp = RESID[k] + (b.susp - RESID[k]) * Math.exp(-dtm / TDEC[k]); }
    const hs = k ? bkH(b.m / 1.3) * (1 - 0.8 * b.susp) : 0; setLiq(B.soil, 0.003, hs); if (k) setCol(B.soil.material, new THREE.Color(SOILS[k].col).multiplyScalar(b.w > 1 ? 0.72 : 1));
    setLiq(B.liq, 0.003 + hs, bkH(b.w)); if (b.w > 0.2) { setCol(B.liq.material, WATER.clone().lerp(new THREE.Color(k ? SOILS[k].col : 0xdcecff), k ? Math.min(0.92, 0.12 + b.susp) : 0)); B.liq.material.opacity = 0.3 + 0.62 * (k ? b.susp : 0); }
  });
  // pissette → bécher (eau distillée, versement maintenu)
  const wsh = TOOLS.wash.obj;
  if (typeof ST.pouring === "number") { const i = ST.pouring, b = ST.bk[i]; if (!ST.busy) { b.w = Math.min(50, b.w + 9 * dt); if (ST.addTo != null && b.w >= ST.addTo) { b.w = ST.addTo; stopPour(); } if (ST.pouring === i) { ST.sqT += dt; const sq = 1 - 0.07 * Math.min(1, ST.sqT * 4); wsh.scale.set(sq, 1, sq); const a = gpos(wsh, [-0.06, 0.18, 0]), n = gpos(wsh, [-0.075, 0.166, 0]).sub(a).normalize(); arcPour(X.arcW, a, new THREE.Vector3(JX[i] + 0.006, bkSurf(i), BZ), 0.0014, 0.4, n); } } }
  else if (ST.jet) { ST.jet.t -= dt; const a = gpos(wsh, [-0.06, 0.18, 0]), n = gpos(wsh, [-0.075, 0.166, 0]).sub(a).normalize(); wsh.scale.set(0.93, 1, 0.93); arcPour(X.arcW, a, ST.jet.to(), 0.0012, 0.35, n); if (ST.jet.t <= 0) { ST.jet = null; X.arcW.visible = false; wsh.scale.set(1, 1, 1); } }
  else { X.arcW.visible = false; if (ST.washT > 0) { ST.washT -= dt; if (ST.washT <= 0 && !ST.busy && wsh.position.distanceTo(TOOLS.wash.home) > 0.01) go(wsh, [{ to: [wsh.position.x, 0.2, wsh.position.z], rot: [0, 0, 0], dur: 0.4, up: 0 }, Object.assign(homeOf("wash"), { dur: 0.6, up: 0.04 })]); } }
  // pH-mètre : la valeur tend vers la valeur d'équilibre (stabilisation de quelques secondes)
  { const P = ST.pm, at = P.at; let tgt = NaN;
    if (at.startsWith("bk")) { const i = +at.slice(2); tgt = ST.bk[i].w > 8 ? meter(pHsusp(i) + P.carry) : NaN; } else if (at === "buf7") tgt = meter(7); else if (at === "buf4") tgt = meter(4.01); else if (at === "home") tgt = meter(6.4);
    P.tgt = tgt; if (isNaN(tgt)) { P.rd = NaN; X.lcdPH.set("----", "pH"); } else { P.rd = isNaN(P.rd) ? 7 : P.rd + (tgt - P.rd) * (1 - Math.exp(-(window.__fast ? 1 : dt) / 1.1)); if (P.calT != null) X.lcdPH.set("CAL", ""); else X.lcdPH.set(fmt(P.rd, 2).replace(",", "."), Math.abs(P.rd - tgt) < 0.03 ? "pH" : "~"); } }
  { const b = gpos(X.probe, [0, 0.088, 0]), key = b.x.toFixed(3) + b.y.toFixed(3) + b.z.toFixed(3); if (key !== cabKey) { cabKey = key; const a = X.pmJack, c = a.clone().add(b).multiplyScalar(0.5); c.y = Math.max(0.012, Math.min(a.y, b.y) - 0.12); if (X.cable.geometry) X.cable.geometry.dispose(); X.cable.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, c, b), 24, 0.0019, 6, false); } }
  // verres de montre : effervescence (bulles de CO₂)
  ST.wg.forEach((w, i) => { const U = X.wg[i].userData; if (w.fz > 0.02) { U.bub.visible = true; const n = Math.ceil(22 * Math.min(1, w.fz)); U.bub.children.forEach((b, k) => { const d = b.userData; d.t += dt * (1.2 + 2 * w.fz); if (d.t > 1) { d.t = 0; d.a = Math.random() * 6.28; d.r = Math.random() * 0.012; } b.visible = k < n; b.position.set(d.r * Math.cos(d.a), 0.0095 + d.t * 0.007, d.r * Math.sin(d.a)); b.scale.setScalar(1 - 0.5 * d.t); }); w.fz *= Math.exp(-dtm / (w.soil && effIdx(w.soil) === 2 ? 6 : 1.2)); } else U.bub.visible = false; });
  // gouttes du compte-gouttes
  if (ST.drip) { const D = ST.drip; D.t += window.__fast ? 1 : dt; const sy = typeof D.to === "function" ? D.to() : D.to, f = Math.min(1, D.t / 0.26); X.drop.visible = true; X.drop.position.set(D.from.x, lerp(D.from.y - 0.002, sy, f * f), D.from.z); if (D.t > 0.3) { D.onDrop(); D.k++; D.t = 0; if (D.k >= D.n) { ST.drip = null; X.drop.visible = false; } } }
  // versement d'un volume fixe (flacon ou bécher incliné)
  if (ST.fPour) { const P = ST.fPour, dv = Math.min(P.left, P.rate * (window.__fast ? 1 : dt)); P.left -= dv; P.onAdd(dv); setCol(X.arcF.material, new THREE.Color(P.color)); arcPour(X.arcF, P.from(), P.to(), 0.0022, 0.18); if (P.left <= 0.01) { ST.fPour = null; X.arcF.visible = false; } } else X.arcF.visible = false;
  // bécher de mélange
  { const B = X.mb.userData, v = ST.mb.h + ST.mb.a; setLiq(B.liq, 0.003, mbH(v)); if (v > 0.2) { setCol(B.liq.material, BROWN.clone().lerp(CLAYC, (ST.mb.a / v) * 0.55)); B.liq.material.opacity = 0.85; } }
  // tubes 1 et 2 : floculation par les ions Ca²⁺ (≈ 6 min)
  ST.tb.forEach((t, k) => { const U = X.T[k].userData; if (t.ca && t.v > 1) t.floc = Math.min(1, t.floc + (dtm * Math.min(1, t.ca / 8)) / 6);
    const h = tbH(t.v), y0 = 0.004, dep = t.v > 1 ? 0.004 * t.floc * (t.v / 12) : 0, col = BROWN.clone().lerp(CLAYC, (1 - t.hf) * 0.55);
    setLiq(U.dep, y0, dep); setLiq(U.lo, y0 + dep, (h - dep) * (1 - t.floc)); setLiq(U.hi, y0 + dep + (h - dep) * (1 - t.floc), (h - dep) * t.floc); setCol(U.lo.material, col); setCol(U.dep.material, col.clone().multiplyScalar(0.7));
    const fv = t.floc > 0.04 && t.floc < 0.98; U.fl.visible = fv; if (fv) U.fl.children.forEach((p, n) => { const s = p.userData.s; p.visible = n < 18 * Math.min(1, 4 * t.floc * (1 - t.floc) + 0.3); p.position.set(0.0045 * Math.cos(s * 40), y0 + dep + (1 - ((s + ST.simT * 0.5) % 1)) * (h - dep), 0.0045 * Math.sin(s * 40)); }); });
  // tube en U : électrophorèse
  { const u = ST.u, U = X.U; if (u.on && u.fill > 0.9) { u.m = clamp(u.m + (u.pol * dtm) / 8, -1, 1); u.tOn += dtm; }
    const ha = Math.max(0, (U.y1 - 0.03 - (U.y0 + U.a)) * u.fill), tL = clamp(0.5 + 0.5 * u.m, 0, 1), tR = clamp(0.5 - 0.5 * u.m, 0, 1);
    setLiq(X.uL, U.y0 + U.a, ha); setLiq(X.uR, U.y0 + U.a, ha); X.uB.visible = u.fill > 0.05;
    const uc = (t) => CLEAR.clone().lerp(BROWN, Math.min(1, t * 1.4)); setCol(X.uL.material, uc(tL)); X.uL.material.opacity = 0.18 + 0.8 * tL; setCol(X.uR.material, uc(tR)); X.uR.material.opacity = 0.18 + 0.8 * tR; setCol(X.uB.material, uc(0.5)); X.uB.material.opacity = 0.75;
    X.ubub.forEach((gr, s) => { gr.visible = u.on && u.fill > 0.9; if (gr.visible) gr.children.forEach((b) => { b.userData.t = (b.userData.t + dt * 0.8) % 1; b.position.y = U.y0 + U.a + ha - 0.045 + b.userData.t * 0.04; }); });
    const wk = String(u.pol); if (wk !== X.wireKey) { X.wireKey = wk; X.pol[0].position.x = U.x - u.pol * (U.a + 0.014); X.pol[1].position.x = U.x + u.pol * (U.a + 0.014); [0, 1].forEach((n) => { const plus = n === 0, left = (u.pol > 0) === plus, e = new THREE.Vector3(U.x + (left ? -U.a : U.a), U.y1 + 0.03, U.z), a = X.term[n], c = a.clone().add(e).multiplyScalar(0.5); c.y = Math.max(a.y, e.y) + 0.06; const m = X.wires[n]; if (m.geometry) m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, c, e), 30, 0.0018, 6, false); }); } }
  // entonnoirs à colorants : filtration, rétention du bleu de méthylène par la terre
  ST.pf.forEach((p, k) => { const U = X.PT[k].userData, dyeC = new THREE.Color(p.dye === "e" ? 0xf0508a : 0x2b55c9); let q = 0;
    if (p.left > 0.01) { const tau = p.soil ? 1.2 : 0.25, dv = Math.min(p.left, (p.left / tau) * dtm + 0.0005); q = dv / Math.max(1e-6, dtm); const frac = !p.soil ? 1 : p.dye === "b" ? 0.02 : 0.88; p.left -= dv; p.filt += dv; p.colSum += dv * frac; }
    X.Pliq[k].visible = p.left > 0.3; setCol(X.Pliq[k].material, dyeC); X.Psoil[k].material.color.setHex(p.dye && p.soil ? 0x1d140e : 0x4a3324);
    const it = p.filt > 0 ? p.colSum / p.filt : 0, fc = new THREE.Color(0xeef3f8).lerp(dyeC, it); setLiq(U.lo, 0.004, tbH(p.filt)); setCol(U.lo.material, fc); U.lo.material.opacity = 0.25 + 0.6 * it; U.hi.visible = false; U.dep.visible = false;
    const d = X.Pdrop[k]; if (q > 0.02 && p.left > 0.05) { p.ph = ((p.ph || 0) + dt * Math.min(6, 1 + q * 2)) % 1; d.visible = true; setCol(d.material, fc); d.position.y = lerp(0.163, 0.01 + 0.004 + tbH(p.filt), p.ph * p.ph); } else d.visible = false; });
  // vidage vers le bac, grains qui tombent
  if (ST.binPour) { const B = ST.binPour; B.t -= dt; arcPour(X.arcBin, B.from(), new THREE.Vector3(TOOLS.bin.obj.position.x, 0.02, TOOLS.bin.obj.position.z), 0.003, 0.15); if (B.t <= 0) { ST.binPour = null; X.arcBin.visible = false; } } else X.arcBin.visible = false;
  if (ST.fall) { const F = ST.fall; F.t += dt; X.fallP.visible = true; X.fallP.children.forEach((p, i) => { const tt = (F.t - (i * F.dur * 0.5) / F.n) / (F.dur * 0.6); p.visible = i < F.n && tt > 0 && tt < 1; if (p.visible) p.position.set(lerp(F.a.x, F.b.x + ((i % 3) - 1) * 0.006, tt), F.a.y - (F.a.y - F.b.y) * tt * tt, lerp(F.a.z, F.b.z + (((i * 5) % 3) - 1) * 0.006, tt)); }); if (F.t > F.dur * 1.2) { ST.fall = null; X.fallP.visible = false; } }
  condT -= dt; if (condT <= 0) { condT = 0.5; updConds(); }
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
  // repère du volume d'eau dans le bécher qu'on remplit
  let lv = $("#lvl"); if (!lv) { lv = document.createElement("div"); lv.id = "lvl"; lv.className = "chip lvl"; box.after(lv); }
  const i = typeof ST.pouring === "number" ? ST.pouring : null;
  if (i != null && !overlayUp) { const w = new THREE.Vector3(JX[i], BENCH + bkSurf(i), BZ).project(L.cam); lv.hidden = w.z > 1; lv.style.left = ((w.x + 1) / 2) * window.innerWidth + "px"; lv.style.top = ((1 - w.y) / 2) * window.innerHeight + "px"; lv.innerHTML = '<span class="k">eau</span> ' + Math.round(ST.bk[i].w) + " mL"; } else lv.hidden = true;
}
function openPanel() {
  const rows = [["Temps de l'expérience", tTxt(ST.simT) + " · accéléré ×" + ST.acc]];
  if (VZ("ph")) ST.bk.forEach((b, i) => rows.push(["Bécher " + LETN[i], b.soil ? fmt(b.m, 1) + " g de " + SOILS[b.soil].nl + " + " + Math.round(b.w) + " mL · " + (b.stirred ? "agité" : "non agité") + " · pH réel de la suspension " + fmt(pHsusp(i), 2) : "vide"]));
  if (VZ("ph")) rows.push(["pH-mètre", (ST.pm.cal >= 2 ? "étalonné" : "non étalonné") + " · sonde " + (ST.pm.rinsed ? "propre" : "non rincée")]);
  if (VZ("hcl")) ST.wg.forEach((w, i) => rows.push(["Verre de montre " + LETN[i], w.soil ? SOILS[w.soil].n + " · " + w.hcl + " gouttes HCl · calcaire " + SOILS[w.soil].ca + " %" : "vide"]));
  if (VZ("cah")) ST.tb.forEach((t, k) => rows.push(["Tube " + (k + 1), t.v > 0.5 ? fmt(t.v, 0) + " mL · CaCl₂ " + t.ca + " gouttes · floculation " + Math.round(t.floc * 100) + " %" : "vide"]));
  if (VZ("elec")) rows.push(["Tube en U", ST.u.fill > 0.5 ? "migration " + Math.round(Math.abs(ST.u.m) * 100) + " % vers l'électrode +" : "vide"]);
  if (VZ("dye")) ST.pf.forEach((p, k) => rows.push(["Entonnoir " + "AB"[k], (p.soil ? "terre" : "sans terre") + " · " + (p.dye ? (p.dye === "b" ? "bleu de méthylène" : "éosine") : "pas de colorant") + " · " + fmt(p.filt, 1) + " mL filtrés"]));
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) { $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); [...$("#toolHelp").children].forEach((d, k) => (d.hidden = !VAR.help.includes(k))); } $("#panel").hidden = false;
}

/* ------------------------------------------------------------ tableau des résultats dans le labo
   mesures écrites automatiquement (pH-mètre, conditions) ; l'élève écrit le pH lu sur le papier et choisit ses observations ;
   juste → figé en vert « ✓ Bravo ! » ; faux → refusé (case vidée, message rouge) */
const OPT = { nat: NAT, eff: EFF, tb: ["trouble : colloïdes dispersés", "limpide + flocons au fond : floculation"], u: ["vers l'électrode + (anode)", "vers l'électrode − (cathode)", "aucune migration"], pf: ["incolore", "coloré"] };
function expected(key) {
  const k = key.replace(/\d$/, ""), i = +key.slice(-1);
  if (k === "pp") { const b = ST.bk[i]; return b.strip == null ? { no: "Dépose d'abord une goutte sur une bandelette de papier pH." } : { v: Math.round(b.strip), tol: 1 }; }
  if (k === "nat") { const b = ST.bk[i], m = b.pm != null ? b.pm : b.strip != null ? Math.round(b.strip) : null; return m == null ? { no: "Mesure d'abord le pH du bécher " + LETN[i] + "." } : { c: nature(m) }; }
  if (k === "eff") { const w = ST.wg[i]; return !w.soil || !w.hcl ? { no: "Dépose une pincée de sol et quelques gouttes de HCl sur le verre de montre " + LETN[i] + "." } : { c: effIdx(w.soil) }; }
  if (k === "tb") { const t = ST.tb[i]; if (t.v < 1) return { no: "Le tube " + (i + 1) + " est vide." }; return t.floc > 0.75 ? { c: 1 } : t.floc < 0.08 ? { c: 0 } : { no: "La transformation est en cours : observe encore un peu." }; }
  if (key === "u") { const u = ST.u; if (u.fill < 0.9) return { no: "Remplis d'abord le tube en U." }; if (Math.abs(u.m) > 0.35) return { c: 0 }; return { no: u.on ? "La migration commence : observe encore un peu." : "Allume d'abord le générateur." }; }
  if (k === "pf") { const p = ST.pf[i]; if (!p.dye || p.filt < 2) return { no: "Attends que le filtrat " + "AB"[i] + " s'écoule dans le tube." }; return { c: p.colSum / p.filt < 0.2 ? 0 : 1 }; }
  return { no: "?" };
}
function answer(key, val, el) {
  const e = expected(key), kind = key.replace(/\d$/, ""); ST.zone = { pp: "ph", nat: "ph", eff: "hcl", tb: "cah", u: "elec", pf: "dye" }[kind] || ST.zone; if (e.no) { toast(e.no, "bad"); return false; }
  let ok, shown;
  if (kind === "pp") { const v = parseFloat(String(val).replace(",", ".")); if (isNaN(v)) { toast("Écris un nombre entier entre 1 et 14.", "bad"); return false; } ok = Math.abs(v - e.v) <= e.tol && Math.abs(v - Math.round(v)) < 0.01; shown = String(Math.round(v)); }
  else { ok = +val === e.c; shown = OPT[kind][+val]; }
  if (ok) { ST.ans[key] = shown; log("good", "Tableau : « " + shown + " » juste. Bravo !", kind === "nat" ? "nature" : kind === "eff" ? "hcl" : kind === "tb" ? "floc" : kind === "u" ? "electro" : kind === "pf" ? "dye" : "paper"); toast("Bravo ! « " + shown + " »", "good"); renderTable(); return true; }
  ST.miss[key] = (ST.miss[key] || 0) + 1; log("warn", "Tableau : « " + (kind === "pp" ? val : OPT[kind][+val]) + " » refusé. Observe à nouveau.", null);
  toast("Réponse fausse, refusée : " + (kind === "pp" ? "compare encore la bandelette à l'échelle." : kind === "nat" ? "acide < 6,5 · neutre 6,5 – 7,5 · basique > 7,5." : "observe à nouveau."), "bad");
  if (el) { const td = el.closest("td"); td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé"; if (el.tagName === "INPUT") el.value = ""; else el.value = ""; }
  return false;
}
function cellIn(key, ph) { if (ST.ans[key] != null) return `<td class="ok">${ST.ans[key]}<small>✓ Bravo !</small></td>`; return `<td class="in"><input type="text" inputmode="numeric" autocomplete="off" data-k="${key}" placeholder="${ph}"><button type="button" data-k="${key}" title="Valider">✓</button></td>`; }
function cellSel(key, opts) { if (ST.ans[key] != null) return `<td class="ok">${ST.ans[key]}<small>✓ Bravo !</small></td>`; return `<td class="in"><select data-k="${key}"><option value="">choisir…</option>${opts.map((o, n) => `<option value="${n}">${o}</option>`).join("")}</select></td>`; }
const cond = (key) => {
  const i = +key.slice(-1);
  if (key.startsWith("pm")) { const b = ST.bk[i]; return b.pm != null ? `<b>${fmt(b.pm, 2)}</b>` : "—"; }
  if (key.startsWith("tb")) { const t = ST.tb[i]; return t.v < 0.5 ? "vide" : fmt(t.v, 0) + " mL de mélange · " + (t.ca ? "CaCl₂ : " + t.ca + " gouttes · " + clk(ST.simT - t.tCa) : "sans CaCl₂"); }
  if (key === "u") { const u = ST.u; return u.fill < 0.5 ? "vide" : "générateur " + (u.on ? "ON" : "OFF") + " · borne + à " + (u.pol > 0 ? "gauche" : "droite") + (u.tOn > 0 ? " · " + clk(u.tOn) : ""); }
  if (key.startsWith("pf")) { const p = ST.pf[i]; return (p.soil ? "terre" : "sans terre") + " · " + (p.dye ? (p.dye === "b" ? "bleu de méthylène" : "éosine") : "pas de colorant") + " · " + fmt(p.filt, 1) + " mL filtrés"; }
  return "";
};
function renderTable() {
  const box = $("#tbl"); if (!box || !ST.bk) return;
  const a = document.activeElement, keep = a && a.tagName === "INPUT" && box.contains(a) ? { k: a.dataset.k, v: a.value } : null;
  const c1 = [...(VZ("ph") ? [["pp", '<th class="c">pH papier<br>(à écrire)</th>'], ["pm", "<th>pH-mètre<br>(noté seul)</th>"], ["nat", '<th class="c">Nature du sol</th>']] : []), ...(VZ("hcl") ? [["eff", '<th class="c">Effervescence<br>au HCl</th>']] : [])];
  const cell1 = (c, i) => (c === "pp" ? cellIn("pp" + i, "pH lu…") : c === "pm" ? `<td class="au" data-c="pm${i}">${cond("pm" + i)}</td>` : c === "nat" ? cellSel("nat" + i, NAT) : cellSel("eff" + i, EFF));
  const r1 = c1.length ? SK.map((k, i) => `<tr><td><b>${LETN[i]}</b></td><td class="so">${SOILS[k].n}</td>${c1.map(([c]) => cell1(c, i)).join("")}</tr>`).join("") : "";
  const rows2 = [...(VZ("cah") ? [["tb0", "Tube 1 (témoin)", OPT.tb], ["tb1", "Tube 2", OPT.tb]] : []), ...(VZ("elec") ? [["u", "Tube en U (électrophorèse)", OPT.u]] : []), ...(VZ("dye") ? [["pf0", "Filtrat de l'entonnoir A", OPT.pf], ["pf1", "Filtrat de l'entonnoir B", OPT.pf]] : [])];
  const r2 = rows2.map(([k, t, o]) => `<tr><td><b>${t}</b></td><td class="au so" data-c="${k}">${cond(k)}</td>${cellSel(k, o)}</tr>`).join("");
  box.innerHTML = (r1 ? `<table class="mt st"><tr><th>${VZ("ph") ? "Bécher" : "Verre de montre"}</th><th>Sol</th>${c1.map((c) => c[1]).join("")}</tr>${r1}</table>` : "") + (r2 ? `<table class="mt st"><tr><th>${VAR.t2}</th><th>Conditions (notées seules)</th><th class="c">Observation</th></tr>${r2}</table>` : "");
  box.querySelectorAll("input").forEach((inp) => inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter" && inp.value.trim()) answer(inp.dataset.k, inp.value, inp); }));
  box.querySelectorAll("td.in button").forEach((b) => (b.onclick = () => { const inp = b.previousElementSibling; if (inp.value.trim()) answer(inp.dataset.k, inp.value, inp); }));
  box.querySelectorAll("select").forEach((s) => (s.onchange = () => { if (s.value !== "") answer(s.dataset.k, s.value, s); }));
  if (keep) { const inp = box.querySelector(`input[data-k="${keep.k}"]`); if (inp) { inp.value = keep.v; inp.focus(); } }
}
function updConds() { const box = $("#tbl"); if (!box || $("#exao").hidden) return; box.querySelectorAll("[data-c]").forEach((td) => { const h = cond(td.dataset.c); if (td.innerHTML !== h) td.innerHTML = h; }); }
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }

/* ------------------------------------------------------------ bilan */
function evaluate() { /*fini*/ ST.fini = true; setTimeout(() => toast("Expérience finie : clique sur un objet pour voir son résultat avec sa légende.", "good"), 1200);
  const pts = [], rows = [];
  if (VZ("ph")) ST.bk.forEach((b, i) => { if (!b.soil) return; const k = b.soil, S = SOILS[k], L_ = "Bécher " + LETN[i], t = pHsoil(k);
    if (Math.abs(b.w - 25) > 2) pts.push(L_ + " : " + Math.round(b.w) + " mL d'eau au lieu de 25 mL — rapport sol/eau différent, suspension " + (b.w > 25 ? "diluée (pH rapproché de 7)." : "trop concentrée."));
    if (!b.stirred) pts.push(L_ + " : suspension jamais agitée — l'eau n'a pas pris le pH du sol.");
    if (b.stripDirty) pts.push(L_ + " : papier pH lu sur une suspension encore trouble.");
    if (b.pmInfo) { if (!b.pmInfo.cal) pts.push(L_ + " : pH-mètre non étalonné au moment de la mesure."); if (b.pmInfo.carry) pts.push(L_ + " : sonde non rincée avant la mesure (contamination)."); if (!b.pmInfo.stable) pts.push(L_ + " : pH noté avant la stabilisation de l'affichage."); }
    rows.push(`<tr><td><b>${LETN[i]}</b></td><td>${S.n}</td><td>${b.strip != null ? Math.round(b.strip) : "—"} / ${ST.ans["pp" + i] || "—"}</td><td>${b.pm != null ? fmt(b.pm, 2) : "—"}</td><td><b>${fmt(t, 1)}</b> · ${NAT[nature(t)]}</td></tr>`); });
  if (VZ("hcl")) ST.wg.forEach((w, i) => { if (!w.soil && !w.hcl) return; const L_ = "Verre de montre " + LETN[i];
    if (!w.soil) pts.push(L_ + " : HCl versé sans sol, rien à observer.");
    else if (!w.hcl) pts.push(L_ + " : sol déposé mais pas de HCl, l'effervescence ne peut pas apparaître.");
    rows.push(`<tr><td><b>${LETN[i]}</b></td><td>${w.soil ? SOILS[w.soil].n : "—"}</td><td>${w.hcl} goutte(s)</td><td>${ST.ans["eff" + i] || "—"}</td><td>${w.soil ? EFF[effIdx(w.soil)] + " (CaCO₃ ≈ " + SOILS[w.soil].ca + " %)" : "—"}</td></tr>`); });
  const obs = (key, t, real) => rows.push(`<tr><td><b>${t}</b></td><td>${cond(key)}</td><td>${ST.ans[key] || "—"}</td><td>${real}</td></tr>`);
  if (VZ("cah")) { if (ST.flags.noTemoin) pts.push("CaCl₂ ajouté dans les deux tubes : plus de témoin."); ST.tb.forEach((t, k) => obs("tb" + k, "Tube " + (k + 1), t.v < 0.5 ? "vide" : t.floc > 0.75 ? "floculation (limpide + flocons)" : t.ca ? "floculation en cours" : "trouble : colloïdes dispersés")); }
  if (VZ("elec")) obs("u", "Tube en U", ST.u.fill < 0.5 ? "vide" : Math.abs(ST.u.m) > 0.35 ? "migration vers l'électrode +" : "pas encore de migration visible");
  if (VZ("dye")) ST.pf.forEach((p, k) => obs("pf" + k, "Filtrat " + "AB"[k], p.filt < 2 ? "pas encore de filtrat" : p.colSum / p.filt < 0.2 ? "incolore : colorant retenu par la terre" : "coloré : colorant passé"));
  const keys = [...(VZ("ph") ? [...SK.map((k, i) => ["pp" + i, "pH papier " + LETN[i]]), ...SK.map((k, i) => ["nat" + i, "nature " + LETN[i]])] : []), ...(VZ("hcl") ? SK.map((k, i) => ["eff" + i, "effervescence " + LETN[i]]) : []), ...(VZ("cah") ? [["tb0", "tube 1"], ["tb1", "tube 2"]] : []), ...(VZ("elec") ? [["u", "électrophorèse"]] : []), ...(VZ("dye") ? [["pf0", "filtrat A"], ["pf1", "filtrat B"]] : [])];
  const todo = keys.filter(([k]) => ST.ans[k] == null).map((x) => x[1]), miss = keys.reduce((a, [k]) => a + (ST.miss[k] || 0), 0), nOk = keys.filter(([k]) => ST.ans[k] != null).length;
  const head = VZ("ph") ? "<th></th><th>Sol</th><th>Papier pH (teinte / écrit)</th><th>pH-mètre</th><th>pH réel · nature</th>" : VZ("hcl") ? "<th></th><th>Sol</th><th>HCl</th><th>Ta réponse</th><th>Réel</th>" : "<th></th><th>Conditions</th><th>Ta réponse</th><th>Réel</th>";
  const o = $("#overlay"); o.hidden = false;
  o.innerHTML = `<div class="card" style="max-width:920px"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · ${VAR.bilanTitle}</p><h1>${pts.length ? "Mesures à revoir" : "Manipulations correctes"}</h1>
  <table class="mt"><tr>${head}</tr>${rows.join("") || '<tr><td colspan="5">Aucune mesure pour l\'instant.</td></tr>'}</table>
  <p><b>Tableau :</b> ${nOk} réponse(s) juste(s)${miss ? ", " + miss + " refusée(s) avant la bonne réponse" : ""}.${todo.length ? " Non fait : " + todo.join(", ") + "." : " Tableau complet. Bravo !"}</p>
  ${pts.length ? "<p><b>Ce qui a influencé les mesures :</b></p><ul>" + [...new Set(pts)].map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation relevée.</p>"}
  ${VAR.why.map((w) => WHY[w] || "").join("")}
  <div class="row"><button class="btn" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="again" type="button">Tout remettre en ordre</button></div></div>`;
  $("#look").onclick = () => { o.hidden = true; }; $("#again").onclick = () => { o.hidden = true; resetState(); setGuide(ST.guide); };
}

/* ------------------------------------------------------------ démonstration automatique */
const demoTick = () => new Promise((r) => setTimeout(r, 100)).then(async () => { while (ST.demo && ST.demoPaused) await new Promise((r) => setTimeout(r, 100)); if (!ST.demo) throw DEMO_STOP; });
async function demoWait(s) { const t0 = performance.now(); while (ST.demo && ((performance.now() - t0) * demoMul() < s * 1000 || ST.busy || ST.q.length || ST.fPour || ST.drip)) { await demoTick(); if (ST.demoSkip) { ST.demoSkip = false; break; } } if (!ST.demo) throw DEMO_STOP; }
async function idle() { while (ST.demo && (ST.busy || ST.q.length || ST.fPour || ST.drip || ST.pouring != null)) await demoTick(); }
async function waitUntil(fn) { const a0 = ST.acc; ST.acc = 120; $("#btnSpeed").textContent = "⏩ ×120"; while (ST.demo && !fn()) await demoTick(); ST.acc = a0; $("#btnSpeed").textContent = "⏩ ×" + a0; }
async function fillTo(i, v) { while (ST.demo && ST.bk[i].w < v - 0.5) { addWater(i, Math.max(1, Math.floor(v - ST.bk[i].w))); await idle(); } }
async function demoAns(key, val) {
  $("#exao").hidden = false; ST.tblShown = true; renderTable(); const q = () => $(`#tbl [data-k="${key}"]`); let el = q(); if (!el) return;
  if (el.tagName === "INPUT") { el.focus(); for (const ch of String(val)) { el = q(); if (!el || !ST.demo) return; el.value += ch; await demoWait(0.15); } await demoWait(0.4); el = q(); if (el) answer(key, el.value, el); }
  else { el.value = String(val); await demoWait(0.6); answer(key, String(val), el); }
  await demoWait(1.2); $("#exao").hidden = true;
}
async function prepBk(i) { scoopTo(i, "bk"); await idle(); await fillTo(i, 25); doStir(i); await idle(); }
const DEMO = [
  { z: "ph", k: "Suspensions", t: "On met 10 g de sol calcaire (bécher 3) et 10 g de sol de forêt (bécher 4), on ajoute 25 mL d'eau distillée à la pissette et on agite à la baguette.", why: "water", cam: "ph", run: async () => { await prepBk(2); await prepBk(3); }, wait: 1 },
  { z: "ph", k: "Décantation", t: "On laisse décanter : les particules se déposent, le surnageant s'éclaircit. Temps accéléré ×120.", why: "decant", cam: "ph", run: () => waitUntil(() => ST.bk[2].susp < 0.4 && ST.bk[3].susp < 0.42), wait: 0.5 },
  { z: "ph", k: "Papier pH", t: "Avec la baguette, une goutte de chaque surnageant sur une bandelette de papier pH universel.", why: "paper", cam: "paper", run: async () => { doPaper(2); await idle(); doPaper(3); await idle(); }, wait: 1 },
  { z: "ph", k: "Lecture", t: "On approche chaque bandelette de l'échelle de teintes, on compare les couleurs et on écrit le pH dans le tableau : basique pour le sol calcaire, acide pour le sol de forêt.", why: "paper", cam: "chart", run: async () => { doCompare(2); await idle(); await demoWait(1.5); await demoAns("pp2", Math.round(ST.bk[2].strip)); doCompare(3); await idle(); await demoWait(1.5); await demoAns("pp3", Math.round(ST.bk[3].strip)); }, wait: 1 },
  { z: "ph", k: "Étalonnage", t: "On étalonne le pH-mètre : tampon pH 7,00, rinçage, tampon pH 4,01, rinçage.", why: "cal", cam: "pm", run: doCal, wait: 1 },
  { z: "ph", k: "pH-mètre", t: "La sonde plonge dans le bécher 3 ; on attend la stabilisation puis on note : le pH s'inscrit dans le tableau.", why: "probe", cam: "bk2", run: async () => { doProbe(2); await idle(); await demoWait(2); await waitUntil(() => Math.abs(ST.pm.rd - ST.pm.tgt) < 0.02); await demoWait(0.6); doReadPM(); }, wait: 1.5 },
  { z: "ph", k: "Rinçage", t: "On rince la sonde avant de mesurer le bécher 4.", why: "rinse", cam: "pm", run: async () => { doRinse(); await idle(); doProbe(3); await idle(); await demoWait(2); await waitUntil(() => Math.abs(ST.pm.rd - ST.pm.tgt) < 0.02); await demoWait(0.6); doReadPM(); }, wait: 1.5 },
  { z: "ph", k: "Nature", t: "pH > 7,5 : sol basique ; pH < 6,5 : sol acide.", why: "nature", cam: "ph", run: async () => { await demoAns("nat2", nature(ST.bk[2].pm)); await demoAns("nat3", nature(ST.bk[3].pm)); }, wait: 1 },
  { z: "hcl", k: "Pincées", t: "Une pincée de chaque sol sur son verre de montre (1 sable, 2 argile, 3 calcaire, 4 sol de forêt).", why: "hcl", cam: "hcl", run: async () => { for (let i = 0; i < 4; i++) { scoopTo(i, "wg"); await idle(); } }, wait: 1 },
  { z: "hcl", k: "Test au HCl", t: "Trois gouttes de HCl dilué sur chaque sol : vive effervescence sur le sol calcaire (CaCO₃ + 2 H⁺ → Ca²⁺ + CO₂ + H₂O), peu ou pas de bulles sur les autres.", why: "hcl", cam: "hcl", run: async () => { for (let i = 0; i < 4; i++) { doHcl(i); await idle(); } for (let i = 0; i < 4; i++) await demoAns("eff" + i, effIdx(SK[i])); }, wait: 1 },
  { z: "cah", k: "Mélange", t: "On mélange le filtrat d'humus et le filtrat d'argile, puis on répartit dans deux tubes.", why: "mix", cam: "cah", run: async () => { doFiltrate("h"); await idle(); doFiltrate("a"); await idle(); doSplit(); await idle(); }, wait: 1 },
  { z: "cah", k: "CaCl₂", t: "On ajoute du CaCl₂ dans le tube 2 seulement ; le tube 1 est le témoin.", why: "cacl", cam: "cah", run: async () => { doCa(1); await idle(); }, wait: 0.5 },
  { z: "cah", k: "Floculation", t: "Les ions Ca²⁺ relient les colloïdes : des flocons se forment et tombent, le liquide du tube 2 devient limpide. Le tube 1 reste trouble.", why: "floc", cam: "cah", run: async () => { await waitUntil(() => ST.tb[1].floc > 0.8); await demoAns("tb0", 0); await demoAns("tb1", 1); }, wait: 1 },
  { z: "elec", k: "Électrophorèse", t: "Tube en U rempli de suspension, générateur allumé : les colloïdes migrent vers l'électrode + ; ils sont chargés négativement.", why: "electro", cam: "uz", run: async () => { doFillU(); await idle(); doGen(); await waitUntil(() => Math.abs(ST.u.m) > 0.6); await demoAns("u", 0); }, wait: 1 },
  { z: "dye", k: "Colorants", t: "Bleu de méthylène (cation) et éosine (anion) filtrés sur de la terre : le bleu est retenu, l'éosine passe.", why: "dye", cam: "dye", run: async () => { doTerre(0); await idle(); doTerre(1); await idle(); doDye(0, "b"); await idle(); doDye(1, "e"); await idle(); await waitUntil(() => ST.pf[0].filt > 3 && ST.pf[1].filt > 3); await demoAns("pf0", 0); await demoAns("pf1", 1); }, wait: 1 },
  { k: "Bilan", t: VAR.demoEnd, why: VAR.why[0], cam: "wide", run: evaluate, wait: 0.5 },
].filter((s) => !s.z || VZ(s.z));
/* ------------------------------------------------------------ démonstration pilotable (demande de l'enseignant, nov. 2026)
   « Vitesse » : ×1, ×2 ou ×4 (gestes, temps de l'expérience et pauses de la démo). « Étape suivante » : l'étape en cours se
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
    look(s.cam); await demoWait(1.4); if (!ST.demo) break;
    await s.run(); if (!ST.demo) break; await idle(); await demoWait(s.wait);
  } } catch (e) { if (e !== DEMO_STOP) console.error(e); } // démo arrêtée : l'étape en cours s'interrompt
  if (ST.demo) { ST.demo = false; setGuide(ST.guide); }
}
function stopDemo() { ST.demo = false; ST.demoPaused = false; stopPour(); setGuide(ST.guide); ST.demoFF = false; toast("Démo arrêtée : continue toi-même, la paillasse est dans l'état où la démo l'a laissée.", ""); }
$("#btnDemo").onclick = () => { if (ST.demo) stopDemo(); else runDemo(); };
$("#startDemo").onclick = runDemo;
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; if (ST.demoPaused) { ST.pausedAcc = ST.acc; ST.acc = 0; stopPour(); } else if (ST.pausedAcc) ST.acc = ST.pausedAcc; $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; if (ST.pausedAcc) ST.acc = ST.pausedAcc; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dQuit").onclick = stopDemo;
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); log("info", "Entrée au labo. Objectif : " + VAR.goal, VAR.why[0]); };
$("#reset").onclick = () => { resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => evaluate(); $("#btnTable").onclick = openTable;
$("#btnSpeed").onclick = () => { const v = [10, 30, 120], i = (v.indexOf(ST.acc) + 1) % v.length; ST.acc = v[i]; $("#btnSpeed").textContent = "⏩ ×" + ST.acc; toast("Temps de l'expérience accéléré ×" + ST.acc + " (décantation, floculation, électrophorèse, filtration).", ""); };
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); resetState(); stepButtons(); cadrages(); demoButtons();
/*legendes-sol*/ // légendes des vues d'observation : on nomme les objets et ce qu'ils contiennent, jamais le résultat à noter dans le tableau
LEGS.tb0 = LEGS.tb1 = [
  { at: () => [TBX[0], 0.06, TBZ], t: "Tube 1 : témoin", m: "suspension argilo-humique seule", c: "#2f6fb0" },
  { at: () => [TBX[1], 0.06, TBZ], t: "Tube 2", m: () => ST.tb[1].ca ? "suspension + CaCl₂ (ions Ca²⁺)" : "suspension (sans CaCl₂ pour l'instant)", c: "#b23b2a" },
];
LEGS.uz = [
  { at: () => [X.U.x - ST.u.pol * X.U.a, 0.215, X.U.z], t: "Électrode + (anode)", m: "reliée à la borne + du générateur", c: "#d22a24", on: () => ST.u.fill > 0.5 },
  { at: () => [X.U.x + ST.u.pol * X.U.a, 0.215, X.U.z], t: "Électrode − (cathode)", m: "reliée à la borne − du générateur", c: "#222222", on: () => ST.u.fill > 0.5 },
  { at: () => [X.U.x, X.U.y0 + 0.01, X.U.z], t: "Suspension argilo-humique", m: "colloïdes d'argile et d'humus", c: "#6b4a2a", on: () => ST.u.fill > 0.5 },
];
[0, 1].forEach((k) => { LEGS["pt" + k] = [
  { at: () => [PFX[k], 0.24, PFZ], t: () => "Entonnoir " + "AB"[k] + " : " + (ST.pf[k].soil ? "terre de jardin" : "papier-filtre sans terre (témoin)"), m: () => ST.pf[k].dye === "b" ? "+ bleu de méthylène (colorant cationique)" : ST.pf[k].dye ? "+ éosine (colorant anionique)" : "pas encore de colorant", c: "#8a6a48" },
  { at: () => [PFX[k], 0.05, PFZ], t: () => "Tube " + "AB"[k] + " : filtrat", m: "ce qui a traversé l'entonnoir", c: "#2b55c9", on: () => ST.pf[k].dye },
]; });
SK.forEach((key, i) => { LEGS["wg" + i] = [{ at: () => [WX[i], 0.012, WZ], t: () => "Verre de montre " + LETN[i], m: () => (ST.wg[i].soil ? SOILS[ST.wg[i].soil].n : "sans sol") + (ST.wg[i].hcl ? " + HCl dilué" : ""), c: "#5d6670" }]; });
/*resultats-sol*/ // expérience finie : le résultat de chaque essai s'ajoute à sa légende, et un clic sur l'objet mène à sa vue
const resTxt = (key, opts) => { const e = expected(key); return e.no ? "pas encore observable" : opts[e.c]; };
LEGS.tb0.push({ fin: true, at: () => [TBX[0], 0.03, TBZ], t: "Résultat tube 1", m: () => resTxt("tb0", OPT.tb), c: "#1f7a4d" });
LEGS.tb1.push({ fin: true, at: () => [TBX[1], 0.03, TBZ], t: "Résultat tube 2", m: () => resTxt("tb1", OPT.tb) + " : les ions Ca²⁺ relient les colloïdes chargés −", c: "#1f7a4d" });
LEGS.uz.push({ fin: true, at: () => [X.U.x - ST.u.pol * X.U.a, X.U.y0 + 0.07, X.U.z], t: "Résultat", m: () => (Math.abs(ST.u.m) > 0.35 ? "le complexe argilo-humique migre vers l'électrode + : il est chargé négativement" : "pas encore de migration nette"), c: "#1f7a4d" });
[0, 1].forEach((k) => LEGS["pt" + k].push({ fin: true, at: () => [PFX[k], 0.02, PFZ], t: "Résultat filtrat " + "AB"[k], m: () => { const e = expected("pf" + k); if (e.no) return "pas encore de filtrat"; return OPT.pf[e.c] + (e.c === 0 ? " : le colorant est retenu" : " : le colorant traverse"); }, c: "#1f7a4d" }));
SK.forEach((key, i) => { LEGS["wg" + i].push({ fin: true, at: () => [WX[i], 0.02, WZ], t: "Effervescence", m: () => resTxt("eff" + i, EFF) + (ST.wg[i].soil && expected("eff" + i).c > 0 ? " : CO₂ dégagé, le sol contient du calcaire" : ""), c: "#1f7a4d" });
  LEGS["bk" + i] = [{ at: () => [JX[i], 0.05, BZ], t: () => "Bécher " + LETN[i] + " : " + (ST.bk[i].soil ? SOILS[ST.bk[i].soil].nl || SOILS[ST.bk[i].soil].n : "vide"), m: "suspension de sol dans l'eau distillée", c: "#5d6670", on: () => ST.bk[i].soil },
    { fin: true, at: () => [JX[i], 0.08, BZ], t: "pH mesuré", m: () => { const b = ST.bk[i], v = b.pm != null ? b.pm : b.strip != null ? Math.round(b.strip) : null; return v == null ? "non mesuré" : "pH = " + fmt(v, b.pm != null ? 2 : 0) + " : sol " + NAT[nature(v)]; }, c: "#1f7a4d", on: () => ST.bk[i].soil }]; });
Object.assign(RESVIEW, { tb0: "tb0", tb1: "tb1", cacl: "tb1", mb: "tb0", utube: "uz", gen: "uz", fS: "uz", pf0: "pt0", pt0: "pt0", pf1: "pt1", pt1: "pt1", fB: "pt0", fE: "pt1", terre: "pt0" });
SK.forEach((key, i) => { RESVIEW["wg" + i] = "wg" + i; RESVIEW["bk" + i] = "bk" + i; RESVIEW["jar" + i] = "bk" + i; });
LEGS.chart = [{ at: () => [CHART_SPOT[0] + 0.03, CHART_SPOT[1] + 0.02, CHART_SPOT[2]], t: "Échelle de teintes du papier pH", m: "compare la couleur de la bandelette", c: "#3c9c48" }];
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, onClick, doCompare, INFO, ST, evaluate, TOOLS, X, suggest, L, look, menuFor, answer, renderTable, scoopTo, addWater, startPour, stopPour, doStir, doPaper, doCal, doRinse, doProbe, doReadPM, doHcl, doFiltrate, doSplit, doCa, doFillU, doGen, doSwap, doTerre, doDye, pHsusp, expected };
/* pas de mains gantées (demande de l'enseignant, nov. 2026) */
