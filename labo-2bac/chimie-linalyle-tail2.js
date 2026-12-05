/* ------------------------------------------------------------ rendu, caméra, souris (suite de chimie-savon-tail.js) */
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
  const cam = new THREE.PerspectiveCamera(40, 1.6, 0.02, 40); cam.position.set(0.1, BENCH + 0.9, 1.6);
  const ctl = new THREE.OrbitControls(cam, R.domElement); Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, minDistance: 0.08, maxDistance: 2.6, maxPolarAngle: Math.PI * 0.48, enablePan: true, screenSpacePanning: true, panSpeed: 0.5, rotateSpeed: 0.6 }); ctl.target.set(0, BENCH + 0.15, -0.15);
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
const mouth = (b) => gpos(b, [0, 0.136, 0]);
const surfB = () => gpos(X.ballon, [0, BY0 + Math.max(0.003, capH(Vball() * (1 - ST.loss))), 0]); // le filet va jusqu'à la surface du liquide dans le ballon
function arcEnds(P) {
  if ((P.k === "l" || P.k === "a") && P.to === "ep") return [mouth(EPB(P.k)), gpos(X.ep, [0, 0.19, 0]), P.k === "l" ? COL.lin : COL.anh, 0.0016];
  if (P.to === "ballon") return [gpos(X.ep, [0.008, 0.212, 0]), surfB(), COL.mix, 0.0018];
  if (P.k === "mix") return [gpos(X.ballon, [0, 0.139, 0]), P.to === "bin" ? new THREE.Vector3(-0.62, 0.09, -0.38) : ampSurf(), ST.flags.mixCol || COL.mix, 0.0026];
  if (P.k === "w") return [gpos(X.bkW, [0.036, 0.097, 0]), ampSurf(), COL.aq, 0.0026];
  if (P.k === "hc") return [mouth(X.hcB), ampSurf(), COL.hc, 0.0022];
  if (P.k === "org") return [gpos(X.ampIn, [0, 0.287, 0]), gpos(X.ffun, [0, 0.045, 0]), COL.org, 0.0022];
  return null;
}
function tick(dt) {
  /*maj-positions*/ L.g.updateMatrixWorld(); // positions à jour pour les filets, même sans nouvelle image
  /*legende-tick*/ try { legendTick(); } catch (e) { console.error(e); }
  /*liquide-vif*/ if (window.__LIQS) { for (const m of window.__LIQS) m.emissive.copy(m.color).multiplyScalar(0.45); if (!window.__liqRO) { window.__liqRO = 1; L.scene.traverse((o) => { if (o.material && window.__LIQS.includes(o.material) && o.renderOrder < 3.5) o.renderOrder = 3.5; }); } }
  if ($("#overlay").hidden === false) return;
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt);
  if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q[0] && ST.q[0].obj && !L.tw && !CAM_FIX.has(camFocus)) { const wp = new THREE.Vector3(); ST.q[0].obj.getWorldPosition(wp); wp.y -= 0.03; const d = wp.sub(L.ctl.target).multiplyScalar(Math.min(1, dt * 3)); L.ctl.target.add(d); L.cam.position.add(d); } if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); }
  for (const m of LIQS) m.emissive.copy(m.color).multiplyScalar(0.45);
  L.g.updateMatrixWorld(); // positions à jour pour les filets (même si l'image n'a pas été redessinée)
  X.arcPour.visible = false;
  const E = ST.epFlow;
  if (E && E.ready && E.on && E.short != null && (E.short -= dt) <= 0) { E.short = null; stopEp(); }
  if (E) { if (E.ready && E.on) { const tot = ST.ep.l + ST.ep.a; if (tot >= 25) { E.on = false; E.idle = 1.4; L.ctl.enabled = true; toast("Éprouvette pleine (25 mL).", "bad"); } else { ST.ep[E.kind] = Math.min(25 - (tot - ST.ep[E.kind]), ST.ep[E.kind] + 3 * (0.9 + Math.random() * 0.2) * dt); arcPour(X.arcPour, mouth(EPB(E.kind)), gpos(X.ep, [0, 0.19, 0]), 0.0017, 0.25); setCol(X.arcPourM, E.kind === "l" ? COL.lin : COL.anh); X.arcPourM.opacity = 0.88; } } else if (!E.on && !E.back) { E.idle -= dt; if (E.idle <= 0 && !ST.q.length) epBack(); } }
  if (ST.pourArc) { const P = ST.pourArc; P.t -= dt; const e = arcEnds(P); if (e && P.t > 0) { arcPour(X.arcPour, e[0], e[1], e[3], 0.2); setCol(X.arcPourM, e[2]); X.arcPourM.opacity = 0.85; } else ST.pourArc = null; }
  for (const bt of [X.linB, X.anhB]) { const u = bt.userData; if (!u.liq) continue; const k = clamp((Math.abs(bt.rotation.z) - 1.15) / 0.5, 0, 1); u.liq.scale.y = 1 - 0.25 * k; u.liq.position.y = lerp(0.047, 0.1 - (0.085 * 0.75) / 2, k); u.neck.visible = k > 0.35; }
  if (ST.fall) { const f = ST.fall; f.t += dt; X.fall.visible = true; X.fall.children.forEach((s, i) => { const k = clamp((f.t - i * 0.12) / f.dur, 0, 1); s.visible = k > 0 && k < 1; s.position.lerpVectors(f.a, f.b, k); s.position.y = lerp(f.a.y, f.b.y, k * k); }); if (f.t > f.dur + 0.4) { ST.fall = null; X.fall.visible = false; } }
  // --- temps de l'expérience (accéléré) : chauffage, réaction, refroidissement, décantation
  const A = ST.amp, pouring = !!(ST.epFlow || ST.drain), dtm = pouring ? dt / 60 : (dt * ST.acc) / 60;
  const inHeat = ST.bPos === "heat", full = Vball() > 1 && !ST.poured;
  if (ST.heat || ST.T > 20.5 || A.emul > 0 || ST.ccm.inTank) ST.simT += ST.ccm.inTank && !ST.heat && ST.T <= 20.5 && !A.emul ? (dt * ST.acc) / 120 : dtm;
  if (ST.ccm.inTank) { const C = ST.ccm; C.t += (dt * ST.acc) / 120; if (C.t > 9) C.over = C.t - 9; C.redraw = (C.redraw || 0) + dt; if (C.redraw > 0.25) { C.redraw = 0; drawPlate(); } } // l'élution suit le temps accéléré
  if (ST.heat) { ST.heatMin += dtm; X.mantleM.emissiveIntensity = Math.min(0.55, X.mantleM.emissiveIntensity + dt * 0.3); } else X.mantleM.emissiveIntensity = Math.max(0, X.mantleM.emissiveIntensity - dt * 0.2);
  if (ST.heat && inHeat && full) { ST.T += (TB + 35 - ST.T) * (1 - Math.exp(-dtm / 4)); ST.T = Math.min(ST.T, TB); } else { const tau = inHeat ? 7 : 5; ST.T += (20 - ST.T) * (1 - Math.exp(-dtm / tau)); }
  ST.maxT = Math.max(ST.maxT, ST.T); const boil = full && ST.T >= TB - 0.6;
  if (boil && ST.heat) ST.reflux += dtm;
  if (full && ST.nl > 0 && ST.na > 0) { const k = 0.11 * Math.exp((ST.T - TB) / 14), r = Math.min(ST.nl, ST.na, k * ST.nl * dtm); ST.nl -= r; ST.na -= r; ST.ne += r; ST.nac += r; }
  // vapeurs qui s'échappent (pas de réfrigérant, pas d'eau, eau à l'envers)
  let esc = 0; if (boil) { esc = ST.refr !== "on" ? 1.6 : !ST.water || !ST.hose ? 1.1 : ST.hose === "haut" ? 0.45 : 0; if (esc > 0) { const dn = Math.min(ST.na, (esc * dtm) / VM.a); ST.na -= dn; ST.lostV += dn * VM.a; const f = ST.refr !== "on" ? "noRefr" : !ST.water || !ST.hose ? "noWater" : "hoseHaut"; once(f, "warn", "Des vapeurs piquantes s'échappent par le haut : on perd de l'anhydride acétique.", f); } }
  if (boil && !ST.ponce) { ST.nextBump -= dtm; if (ST.nextBump <= 0) { ST.bumps++; ST.loss = Math.min(0.18, ST.loss + 0.025); ST.nextBump = 2 + Math.random() * 3; ST.bumpT = 0.7; once("bump", "warn", "Soubresaut ! Une grosse bulle projette du mélange dans le réfrigérant.", "bump"); } }
  if (ST.heat || ST.heatMin > 0) X.lcdH.set(clk(ST.heatMin), "min");
  // --- ballon : un seul liquide (linalol et anhydride se mélangent), qui jaunit un peu en réagissant
  const tilt = Math.abs(X.ballon.rotation.z) > 0.25, V = full ? Vball() * (1 - ST.loss) : 0, tb = TB;
  if (V > 0.05 && !tilt) {
    const h1 = capH(V); setBand(X.liqAq, 0, h1); X.liqOil.visible = false; const col = mixHex(COL.mix, COL.mixB, conv()); setCol(X.liqAq.material, col); X.liqAq.material.opacity = 0.82; ST.flags.mixCol = col;
    const nb = boil ? (ST.ponce ? 1 : 0.15) : ST.T > tb - 8 ? 0.2 : 0; X.bubs.visible = nb > 0;
    if (nb > 0) X.bubs.children.forEach((b, i) => { b.visible = i < X.bubs.children.length * nb; b.userData.ph = (b.userData.ph + dt * (1.2 + (i % 3) * 0.3)) % 1; const hh = 0.004 + b.userData.ph * Math.max(0.004, h1 - 0.006), rr = Math.min(b.userData.r, Math.sqrt(Math.max(0, hh * (2 * BR - hh))) * 0.7); b.position.set(Math.cos(b.userData.a) * rr, BY0 + hh, Math.sin(b.userData.a) * rr); });
  } else { X.liqAq.visible = false; X.liqOil.visible = false; X.bubs.visible = false; }
  { const P = ST.pourArc, fr = P && P.k === "mix" ? clamp(P.t / 1.6, 0, 1) : 1, on = tilt && V > 0.5 && fr > 0.03; X.liqTilt.visible = on; if (on) { X.tiltG.rotation.z = -X.ballon.rotation.z; setBand(X.liqTilt, 0, capH(V * fr)); setCol(X.liqTilt.material, ST.flags.mixCol || COL.mix); } }
  if (ST.bumpT > 0) { ST.bumpT -= dt; X.bigBub.visible = !tilt && V > 1; const k = 1 - ST.bumpT / 0.7; X.bigBub.scale.setScalar(0.4 + 0.8 * Math.sin(Math.PI * k)); X.bigBub.position.y = BY0 + 0.01 + k * capH(V); } else X.bigBub.visible = false;
  // --- réfrigérant : eau dans le manchon, vapeurs, gouttes qui retombent
  const wantFill = ST.hose ? (ST.water ? (ST.hose === "bas" ? 1 : 0.28) : ST.hose === "bas" ? (ST.jFill || 0) : 0) : 0; ST.jFill = lerp(ST.jFill || 0, wantFill, 1 - Math.exp(-dt * 1.5));
  X.jacket.visible = ST.refr === "on" && ST.jFill > 0.01; if (X.jacket.visible) { const h = 0.205 * ST.jFill; X.jacket.scale.y = h; X.jacket.position.y = 0.052 + h / 2; }
  const coolEff = ST.refr === "on" && ST.water && ST.hose === "bas" ? 1 : ST.refr === "on" && ST.water && ST.hose === "haut" ? 0.4 : 0;
  const ringY = coolEff > 0.9 ? 0.09 : coolEff > 0 ? 0.2 : 0.3; X.vapIn.visible = boil && ST.refr === "on"; if (X.vapIn.visible) { X.vapM.opacity = 0.18; X.vapIn.scale.y = ringY; X.vapIn.position.y = ringY / 2; }
  X.drops.visible = boil && ST.refr === "on" && coolEff > 0; if (X.drops.visible) X.drops.children.forEach((d) => { d.userData.ph = (d.userData.ph + dt * 0.8) % 1; d.position.set(0.0035 * Math.sin(d.userData.ph * 20), ringY * (1 - d.userData.ph), 0); });
  X.vapOut.visible = esc > 0 && boil; if (X.vapOut.visible) { const top = ST.refr === "on" ? gpos(X.refr, [0, 0.3, 0]) : neckTop(); X.vapOut.children.forEach((s) => { s.userData.ph = (s.userData.ph + dt * 0.35) % 1; const k = s.userData.ph; s.position.set(top.x + Math.sin(k * 7 + s.id) * 0.012, top.y + k * 0.16, top.z); s.scale.setScalar(0.5 + k * 1.6); }); X.vapOutM.opacity = 0.22; }
  // --- eau du robinet : vers l'évier, directement ou après le réfrigérant
  if (ST.water) { const a = ST.hose && ST.refr === "on" ? new THREE.Vector3(0.39, 0.06, -0.4) : new THREE.Vector3(0.28, 0.168, -0.4), y1 = 0.03; X.sinkStream.visible = true; X.sinkStream.scale.y = a.y - y1; X.sinkStream.position.set(a.x, (a.y + y1) / 2, a.z); } else X.sinkStream.visible = false;
  setCol(M.hose, ST.water && ST.hose ? "#8fb3c9" : "#c98d55");
  // --- éprouvette
  { const v = ST.ep.l + ST.ep.a, a = Math.abs(X.ep.rotation.z), down = a > 1.6, P = ST.pourArc, fr = down ? (P && P.to === "ballon" ? clamp(P.t / 1.4, 0, 1) : P ? 1 : 0) : 1; X.epLiq.visible = v > 0.05 && fr > 0.02; X.epMen.visible = X.epLiq.visible && a < 0.3; if (X.epLiq.visible) { const h = epH(v) * fr; X.epLiq.scale.y = h; X.epLiq.position.y = down ? 0.206 - h / 2 : EP_Y0 + h / 2; X.epMen.position.y = EP_Y0 + h; } ST.epLevel = EP_Y0 + epH(v); }
  // --- bécher d'eau distillée (penché : le liquide se rassemble contre le bec)
  { const b = X.bkW, l = b.userData.liq, t = Math.abs(b.rotation.z) > 0.3, P = ST.pourArc, fr = P && P.k === "w" ? clamp(P.t / 1.6, 0, 1) : 1, v = ST.bkW; l.visible = v > 0.5 && !t; if (l.visible) { const h = bkH(v); l.scale.y = h; l.position.y = 0.004 + h / 2; } const tl = b.userData.tiltLiq; tl.visible = t && v > 0.5 && fr > 0.05; if (tl.visible) { const k = Math.sqrt(fr) * 1.25; tl.scale.set(0.01 * k, 0.026 * k, 0.024 * k); } }
  // --- bécher sous l'ampoule
  { const b = X.bkAq, l = b.userData.liq, v = ST.bkAq.v; l.visible = v > 0.3; if (l.visible) { const h = bkH(v); l.scale.y = h; l.position.y = 0.004 + h / 2; setCol(b.userData.liqM, ST.bkAq.org > 0.5 ? mixHex(COL.aq, COL.org, 0.35) : COL.aq); b.userData.liqM.opacity = 0.62; } }
  // --- ampoule à décanter : émulsion après l'agitation, puis deux phases ; effervescence au contact de l'hydrogénocarbonate
  {
    const inv = Math.abs(X.amp.rotation.z) > 0.3, vo = orgV(), va = aqV(), tot = vo + va;
    if (!inv && A.emul > 0) { A.emul = Math.max(0, A.emul - dtm / 1.2); if (A.emul === 0 && vo > 0.3 && va > 0.3 && !A.seen) { A.seen = true; log("info", "Décantation : deux phases bien séparées, avec une limite nette.", "decant"); renderTable(); } }
    if (A.w > 0.1 && !inv) ampMix(Math.min(1, (A.emul > 0 ? 0.5 : 0.03) * dtm));
    if (!A.stop) A.gas *= Math.exp(-dtm * 4); if (A.fizz > 0) A.fizz = Math.max(0, A.fizz - dt * 0.2);
    if (tot > 0.05 && !inv) {
      const yA = ampH(va), yT = ampH(tot); X.ampBlob.visible = false;
      if (A.emul > 0.05 && va > 0.05 && vo > 0.05) { ampBand(X.ampAq, AY0, yT); setCol(X.ampAq.material, mixHex(COL.aq, COL.org, clamp(vo / tot + 0.2, 0.25, 0.8))); X.ampAq.material.opacity = 0.82; X.ampOrg.visible = false; }
      else { ampBand(X.ampAq, AY0, yA); setCol(X.ampAq.material, va > 0.05 ? COL.aq : COL.org); X.ampAq.material.opacity = 0.78; if (va < 0.05) X.ampAq.visible = false; ampBand(X.ampOrg, yA, yT); if (vo < 0.05) X.ampOrg.visible = false; }
      X.ampStem.visible = va > 0.05 || vo > 0.05; if (va <= 0.05) setCol(X.ampAq.material, COL.org);
      X.ampBubs.visible = A.fizz > 0.05 && va > 0.3; if (X.ampBubs.visible) X.ampBubs.children.forEach((b, i) => { const u = b.userData; b.visible = i < 14 * Math.min(1, A.fizz * 1.5); u.ph = (u.ph + dt * (0.7 + (i % 3) * 0.3)) % 1; const y = AY0 + 0.004 + u.ph * Math.max(0.002, yT - AY0 - 0.006), r = rIn(y) * 0.7 * u.r; b.position.set(Math.cos(u.a) * r, y, Math.sin(u.a) * r); });
    } else { X.ampAq.visible = X.ampOrg.visible = X.ampStem.visible = X.ampBubs.visible = false; X.ampBlob.visible = inv && tot > 0.05; if (X.ampBlob.visible) { setCol(X.ampBlob.material, A.emul > 0.05 || ST.ampAt === "hand" && A.shakes ? mixHex(COL.aq, COL.org, 0.45) : va > 0.3 ? COL.aq : COL.org); const s = Math.cbrt(Math.max(tot, 1) / 60), P = ST.pourArc, fr = P && P.k === "org" ? clamp(P.t / 1.8, 0.1, 1) : 1; X.ampBlob.scale.set(0.021 * s * fr, 0.024 * s * fr, 0.021 * s * fr); } }
  }
  // --- robinet ouvert : la phase du bas coule dans le bécher
  { const D = ST.drain; let flow = false;
    if (D && D.ready && D.on) { const rate = A.stop ? 0.12 : 4, dv = rate * dt; if (orgV() + aqV() < 0.02) stopDrain(); else { if (D.auto && A.emul < 0.05 && aqV() <= dv) { drainV(aqV()); stopDrain(); } else drainV(dv); flow = true; } }
    X.ampTip.visible = flow; if (flow) { const top = 0.135, bot = 0.004 + bkH(Math.max(ST.bkAq.v, 2)); X.ampTip.scale.set(A.stop ? 0.4 : 1, top - bot, A.stop ? 0.4 : 1); X.ampTip.position.y = (top + bot) / 2; setCol(X.ampTipM, A.emul > 0.15 ? mixHex(COL.aq, COL.org, 0.45) : aqV() > 0.05 ? COL.aq : COL.org); } }
  // --- dégazage : bouffée de vapeur au robinet
  if (ST.puffT > 0) { ST.puffT -= dt; X.puff.visible = true; const p = gpos(X.ampIn, [0, 0.1, 0]); X.puff.children.forEach((s) => { s.userData.ph = (s.userData.ph + dt * 1.2) % 1; const k = s.userData.ph; s.position.set(p.x + k * 0.03, p.y + k * 0.05, p.z); s.scale.setScalar(0.4 + k * 1.4); }); X.puffM.opacity = 0.35 * Math.min(1, ST.puffT * 2); } else X.puff.visible = false;
  // --- filtration : l'entonnoir se vide dans le flacon
  if (ST.funV > 0.001) { const dv = Math.min(ST.funV, 1.2 * dt); ST.funV -= dv; ST.vialV += dv; if (ST.funV <= 0.001) { ST.funV = 0; log("good", "Filtration terminée : " + g1(ST.vialV) + " mL de produit dans le flacon.", "filt"); renderTable(); showTable(); } }
  { const v = ST.funV, hv = (ST.vialV * 1e-6) / (Math.PI * 0.0118 * 0.0118); X.funLiq.visible = v > 0.05; if (X.funLiq.visible) { const h = Math.cbrt((3 * v * 1e-6) / (Math.PI * 0.5625)), r = 0.75 * h; X.funLiq.scale.set(r, h, r); X.funLiq.position.y = 0.031 + h / 2; }
    X.funDrip.visible = v > 0.02; if (X.funDrip.visible) { const ys = 0.003 + hv; X.funDrip.scale.y = 0.058 - ys; X.funDrip.position.set(FUN[0], (0.058 + ys) / 2, FUN[2]); }
    X.vialLiq.visible = ST.vialV > 0.05; if (X.vialLiq.visible) { X.vialLiq.scale.y = hv; X.vialLiq.position.y = 0.003 + hv / 2; setCol(X.vialM, ST.prod.w > 0.5 ? "#e9dfb6" : COL.org); } }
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
  const vep = ST.ep.l + ST.ep.a; if (ST.guide && !overlayUp && vep > 0.05 && Math.abs(X.ep.rotation.z) < 0.3) { const w = gpos(X.ep, [0, 0, 0]); const p = new THREE.Vector3(w.x + 0.012, BENCH + ST.epLevel, w.z).project(L.cam); if (p.z < 1) { lv.hidden = false; lv.style.left = ((p.x + 1) / 2) * window.innerWidth + "px"; lv.style.top = ((1 - p.y) / 2) * window.innerHeight + "px"; lv.innerHTML = '<span class="k">éprouvette</span> ' + g1(vep) + " mL"; } else lv.hidden = true; } else lv.hidden = true;
}
function openPanel() {
  const A = ST.amp, rows = [["Linalol / anhydride versés", g1(ST.Vlin) + " mL / " + g1(ST.Vanh) + " mL"], ["Pierre ponce", ST.ponce ? "oui" : "non"], ["Réfrigérant · eau", (ST.refr === "on" ? "ajusté" : "relevé") + " · " + (ST.hose ? "entrée en " + ST.hose : "non branché") + (ST.water ? ", eau ouverte" : ", eau fermée")], ["Température du mélange", Math.round(ST.T) + " °C"], ["Durée de reflux", Math.floor(ST.reflux) + " min"], ["Linalol transformé", Math.round((ST.poured ? ST.xPour : conv()) * 100) + " %"], ["Vapeurs perdues", g1(ST.lostV) + " mL"], ["Ampoule : phase organique / phase aqueuse", g1(orgV()) + " mL / " + g1(aqV()) + " mL"], ["Ampoule bouchée", A.stop ? "oui" : "non"], ["Agitations · lavages · NaHCO₃", A.shakes + " · " + A.washes + " · " + A.hcAdds], ["Bécher sous l'ampoule", g1(ST.bkAq.v) + " mL (dont " + g1(ST.bkAq.org) + " mL de produit perdu)"], ["Produit dans le flacon", g1(ST.vialV) + " mL"], ["Essai nº", String(ST.attempts)]];
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}
function evaluate() { /*fini*/
  if (!ST.poured) { toast("Fais d'abord la synthèse : le reflux, puis le passage dans l'ampoule à décanter.", "bad"); return; }
  ST.fini = true; setTimeout(() => toast("Expérience finie : clique sur un objet pour voir son résultat avec sa légende.", "good"), 1200);
  const P = ST.prod, vE = P.ne * VM.e, vL = P.nl * VM.l, vAc = P.ac * VM.ac + P.na * VM.a, vW = P.w, vT = prodV() + ST.funV * 0, pur = vT > 0.05 ? vE / vT : 0, A = ST.amp, pts = [];
  if (ST.Vlin < 4 || ST.Vanh < 8) pts.push("Quantités de départ éloignées du protocole : " + g1(ST.Vlin) + " mL de linalol et " + g1(ST.Vanh) + " mL d'anhydride (attendu 5 mL et 10 mL).");
  if (ST.flags.noRefr || ST.flags.noWater || ST.flags.hoseHaut) pts.push("Reflux mal réglé (" + (ST.flags.noRefr ? "sans réfrigérant" : ST.flags.noWater ? "sans eau" : "eau branchée à l'envers") + ") : " + g1(ST.lostV) + " mL de réactif partis en vapeurs irritantes.");
  if (ST.bumps) pts.push("Pas de pierre ponce : " + ST.bumps + " soubresaut(s), " + Math.round(ST.loss * 100) + " % du mélange perdu.");
  if (ST.xPour < 0.9) pts.push("Reflux trop court (" + Math.floor(ST.reflux) + " min) : seulement " + Math.round(ST.xPour * 100) + " % du linalol a réagi.");
  if (ST.flags.hotPour) pts.push("Mélange versé chaud dans l'ampoule : vapeurs irritantes.");
  if (!A.washes) pts.push("Pas de lavage à l'eau distillée : l'anhydride acétique restant n'a pas été transformé, il reste dans le produit.");
  if (!A.hcAdds) pts.push("Pas d'hydrogénocarbonate de sodium : l'acide acétique resté dans la phase organique n'a pas été neutralisé.");
  if (ST.flags.hcOnWash) pts.push("Hydrogénocarbonate versé sur l'eau acide du premier lavage : il a été consommé par cette eau.");
  if (A.washes && !A.shakes) pts.push("L'ampoule n'a jamais été agitée : les liquides se sont peu échangés.");
  if (ST.flags.pop) pts.push("Agitation sans dégazer : le bouchon a sauté, du liquide a été projeté.");
  else if (ST.flags.noDegas) pts.push("Agitation sans dégazer : la pression montait dans l'ampoule (risque de projection).");
  if (ST.flags.drainEmul) pts.push("Robinet ouvert avant la fin de la décantation : mélange des deux phases perdu.");
  if (ST.lostOrg > 0.3) pts.push(g1(ST.lostOrg) + " mL de phase organique partis dans le bécher (robinet fermé trop tard).");
  if (ST.flags.aqLeft) pts.push("Phase aqueuse mal évacuée : " + g1(vW) + " mL d'eau dans le produit, qui est trouble.");
  if (!ST.collected) pts.push("La phase organique n'a pas été recueillie par filtration.");
  { const C = ST.ccm; if (C.rev && C.hf != null) pts.push("CCM : " + (C.s && C.s.e > 0.05 ? "une tache de P à la hauteur de A (Rf ≈ " + fmt(C.hE / C.hf, 2) + ") : le produit est bien de l'acétate de linalyle" : "aucune tache de P à la hauteur de A : le produit n'est pas de l'acétate de linalyle") + (ccmLinP() ? " ; une 2ᵉ tache à la hauteur de L : il reste du linalol." : " ; pas de tache de linalol.")); else if (ST.collected) pts.push("Produit non identifié par CCM."); if (ST.flags.ccmTop) pts.push("CCM sortie trop tard : front non repérable, Rf faussé."); }
  if (ST.miss) pts.push(ST.miss + " réponse(s) refusée(s) dans le tableau.");
  const nAns = Object.keys(QS).filter((k) => ST.ans[k] != null).length, ok = ST.collected && pur >= 0.88 && vE >= 4;
  const odor = vAc > 0.4 ? "vinaigre piquant (acide acétique)" : vL > 0.6 ? "lavande florale (linalol restant)" : "lavande douce et fruitée";
  const o = $("#overlay"); o.hidden = false;
  o.innerHTML = `<div class="card"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · essai nº ${ST.attempts}</p><h1>${ok ? "Synthèse réussie" : !ST.collected ? "Synthèse à terminer" : "Produit à améliorer"}</h1>
  <div class="res"><span>Linalol / anhydride acétique</span><b>${g1(ST.Vlin)} mL / ${g1(ST.Vanh)} mL</b><span>Durée du reflux</span><b>${Math.floor(ST.reflux)} min</b><span>Linalol transformé</span><b>${Math.round(ST.xPour * 100)} %</b><span>Produit recueilli</span><b>${g1(vT)} mL</b><span>dont acétate de linalyle</span><b>${g1(vE)} mL (${Math.round(pur * 100)} %)</b><span>Linalol qui n'a pas réagi</span><b>${g1(vL)} mL</b><span>Acide acétique et anhydride</span><b>${g1(vAc)} mL</b><span>Eau</span><b>${g1(vW)} mL</b><span>Odeur</span><b>${odor}</b><span>Identification par CCM</span><b>${ST.ccm.rev && ST.ccm.hf != null ? (ST.ccm.s && ST.ccm.s.e > 0.05 ? "tache de P = tache de A" : "pas d'ester") : "non faite"}</b><span>Questions justes</span><b>${nAns} / ${Object.keys(QS).length}</b></div>
  <p>${ok ? "Le produit est surtout de l'acétate de linalyle : le reflux a fait réagir presque tout le linalol, l'eau puis l'hydrogénocarbonate ont éliminé l'anhydride et l'acide acétique, et la décantation a séparé la phase organique." : "Les points ci-dessous expliquent ce qui reste dans ton produit."}</p>
  ${pts.length ? "<p><b>Ce qui a influencé le résultat :</b></p><ul>" + pts.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation relevée.</p>"}
  <div class="row"><button class="btn" id="again" type="button">Vider et recommencer</button><button class="btn ghost" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="seeLog" type="button">Voir le carnet</button></div></div>`;
  $("#again").onclick = () => { o.hidden = true; if (ST.refr === "on") { ST.refr = "up"; X.refr.position.set(...RF_UP); X.hoseG.clear(); ST.hose = null; } emptyAll(); }; $("#look").onclick = () => { o.hidden = true; }; $("#seeLog").onclick = () => { o.hidden = true; openPanel(); };
}

/* ------------------------------------------------------------ démonstration : les mêmes gestes que l'élève, cadrés et expliqués */
const until = async (cond) => { while (!cond()) await demoTick(); };
const fast = async (cond) => { const a = ST.acc; ST.acc = 120; await until(cond); ST.acc = a; };
async function demoDrain() { while (ST.demo && (aqV() > 0.1 || ST.drain)) { if (!ST.drain && !ST.q.length) startDrain(); await demoTick(); } }
const DEMO = [
  { k: "Montage", t: "Le ballon va dans le chauffe-ballon, sous le réfrigérant ; la pince tient son col.", why: "ballon", cam: "mont", run: () => moveBallon("heat"), wait: 1 },
  { k: "Linalol", t: "On mesure 5 mL de linalol à l'éprouvette graduée.", why: "lin", cam: "ep", run: async () => { startEp("l"); await until(() => ST.ep.l >= 4.9); stopEp(); }, wait: 1 },
  { k: "Linalol", t: "On le verse dans le ballon par l'entonnoir.", why: "lin", cam: "ball", run: epToBallon, wait: 1 },
  { k: "Anhydride acétique", t: "On mesure 10 mL d'anhydride acétique (en excès). Gants et lunettes : il est corrosif.", why: "anh", cam: "ep", run: async () => { startEp("a"); await until(() => ST.ep.a >= 9.85); stopEp(); }, wait: 1 },
  { k: "Anhydride acétique", t: "On le verse dans le ballon : les deux liquides se mélangent.", why: "anh", cam: "ball", run: epToBallon, wait: 1 },
  { k: "Pierre ponce", t: "Deux ou trois grains de pierre ponce pour une ébullition douce et régulière.", why: "ponce", cam: "ball", run: addPonce, wait: 1 },
  { k: "Réfrigérant", t: "On descend le réfrigérant à boules et on l'ajuste sur le col. Le haut reste ouvert.", why: "refr", cam: "mont", run: refrDown, wait: 1 },
  { k: "Eau", t: "Eau froide : entrée en bas, sortie en haut, pour remplir tout le manchon.", why: "hose", cam: "cond", run: () => plugHose("bas"), wait: 1.5 },
  { k: "Robinet", t: "On ouvre l'eau avant de chauffer.", why: "hose", cam: "cond", run: () => setWater(true), wait: 1.5 },
  { k: "Chauffage", t: "On allume le chauffe-ballon : le mélange arrive à l'ébullition.", why: "heat", cam: "ball", run: async () => { setHeat(true); await until(() => ST.T >= TB - 0.6); }, wait: 1 },
  { k: "Reflux", t: "Chauffage à reflux : les vapeurs se condensent dans le réfrigérant et retombent dans le ballon. On chauffe 30 min (temps accéléré) : la réaction va plus vite, sans perte de matière.", why: "refr", cam: "cond", run: () => fast(() => ST.reflux >= 30), wait: 1 },
  { k: "Arrêt", t: "On arrête le chauffage ; l'eau continue de couler pendant le refroidissement.", why: "stop", cam: "ball", run: async () => { setHeat(false); await fast(() => coolOK()); }, wait: 1 },
  { k: "Démontage", t: "Le ballon est tiède : on ferme l'eau et on remonte le réfrigérant.", why: "cool", cam: "mont", run: async () => { setWater(false); await demoWait(0.8); refrUp(); }, wait: 1 },
  { k: "Ampoule", t: "On enlève le bouchon de l'ampoule à décanter ; son robinet est fermé.", why: "amp", cam: "amp", run: ampStopper, wait: 0.8 },
  { k: "Ampoule", t: "On y verse le mélange refroidi : un seul liquide, limpide.", why: "amp", cam: "ampPour", run: pourBallon, wait: 1 },
  { k: "Eau distillée", t: "On ajoute l'eau distillée : l'anhydride restant devient de l'acide acétique, soluble dans l'eau.", why: "eau", cam: "ampPour", run: pourWater, wait: 1 },
  { k: "Agitation", t: "On bouche l'ampoule, on la retourne et on l'agite, en ouvrant le robinet vers le haut pour dégazer.", why: "degas", cam: "amp", run: async () => { ampStopper(); await demoWait(0.3); while (ST.q.length) await demoTick(); shakeAmp(true); }, wait: 1 },
  { k: "Décantation", t: "Au repos, l'émulsion se sépare en deux phases. L'acétate de linalyle, moins dense que l'eau, est en haut.", why: "decant", cam: "amp", run: async () => { ampStopper(); await fast(() => ST.amp.emul <= 0); }, wait: 2 },
  { k: "Phase aqueuse", t: "On ouvre le robinet : la phase du bas (eau + acide acétique) coule dans le bécher. On ferme à la limite des deux phases.", why: "drain", cam: "ampLow", run: demoDrain, wait: 1 },
  { k: "NaHCO₃", t: "On ajoute la solution d'hydrogénocarbonate de sodium : effervescence, l'acide acétique restant est neutralisé.", why: "hc", cam: "ampPour", run: pourHC, wait: 1.5 },
  { k: "Agitation", t: "On bouche, on agite en dégazant souvent : le CO₂ dégagé fait monter la pression.", why: "degas", cam: "amp", run: async () => { ampStopper(); await demoWait(0.3); while (ST.q.length) await demoTick(); shakeAmp(true); }, wait: 1 },
  { k: "Décantation", t: "On enlève le bouchon et on laisse décanter de nouveau.", why: "decant", cam: "amp", run: async () => { ampStopper(); await fast(() => ST.amp.emul <= 0); }, wait: 1.5 },
  { k: "Phase aqueuse", t: "On fait couler la phase du bas (eau + acétate de sodium) dans le bécher.", why: "drain", cam: "ampLow", run: demoDrain, wait: 1 },
  { k: "Filtration", t: "On verse la phase organique par le haut de l'ampoule, à travers le papier filtre, dans un flacon propre.", why: "filt", cam: "filt", run: async () => { collectOrg(); while (ST.q.length) await demoTick(); await until(() => ST.funV <= 0); }, wait: 1.5 },
  { k: "CCM", t: "Identification du produit par CCM : on dépose L (linalol), A (acétate de linalyle du commerce) et P (notre produit) sur la ligne de dépôt.", why: "ccm", cam: "plate", run: ccmDeposit, wait: 1 },
  { k: "Élution", t: "La plaque est placée dans la cuve fermée : l'éluant monte et entraîne chaque espèce à sa hauteur. On la sort avant que le front atteigne le haut.", why: "ccm", cam: "tank", run: async () => { ccmElute(); await until(() => ST.ccm.inTank); const a = ST.acc; ST.acc = 60; await until(() => ccmD() >= 5.2); ST.acc = a; ccmOut(); }, wait: 1 },
  { k: "Révélation", t: "Vapeurs de diiode : taches brunes. La tache de P est à la même hauteur que celle de A : le produit est de l'acétate de linalyle. La légende nomme chaque tache.", why: "ccmRev", cam: "plate", run: ccmReveal, wait: 6 },
  { k: "Questions", t: "Dans le tableau : le Rf du produit, le rôle du reflux, la place de la phase organique, le gaz dégagé, le rôle de l'hydrogénocarbonate et la CCM.", why: "qs", cam: "plate", run: () => { for (const k in QS) ST.ans[k] = qOk(QS[k]); const d = rowData(); if (d.rf != null) ST.ans.rf = d.rf; renderTable(); showTable(); }, wait: 3 },
  { k: "Bilan", t: "Fin de la démonstration : à toi de refaire la synthèse, avec ou sans erreurs.", why: null, cam: "wide", run: evaluate, wait: 0.5 },
];
const demoTick = () => new Promise((r) => setTimeout(r, 100)).then(async () => { while (ST.demo && ST.demoPaused) await new Promise((r) => setTimeout(r, 100)); if (!ST.demo) throw DEMO_STOP; });
async function demoWait(s) { const t0 = performance.now(); while (ST.demo && ((performance.now() - t0) * demoMul() < s * 1000 || ST.busy || ST.q.length)) { await demoTick(); if (ST.demoSkip) { ST.demoSkip = false; break; } } if (!ST.demo) throw DEMO_STOP; }
const DEMO_STOP = {};
function demoMul() { return ST.demo ? (ST.demoFF ? 12 : ST.demoSpeed || 1) : 1; }
function demoButtons() {
  const b = $("#dSpeed"); if (!b || b.dataset.on) return; b.dataset.on = "1"; b.textContent = "Vitesse ×" + (ST.demoSpeed || 1);
  b.onclick = () => { const v = [1, 2, 4], k = (v.indexOf(ST.demoSpeed || 1) + 1) % v.length; ST.demoSpeed = v[k]; b.textContent = "Vitesse ×" + ST.demoSpeed; toast("Démonstration ×" + ST.demoSpeed + ".", ""); };
}
function stopFlows() { if (ST.epFlow && ST.epFlow.on) stopEp(); if (ST.drain && ST.drain.on) stopDrain(); }
async function runDemo() {
  if (ST.refr === "on") { X.hoseG.clear(); X.refr.position.set(...RF_UP); }
  resetState(); $("#overlay").hidden = true; $("#panel").hidden = true; closeMenu(); ST.demo = true; ST.demoPaused = false; const d = $("#demo"); setGuide(true);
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
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; if (ST.demoPaused) { ST.demoHeld = ST.epFlow && ST.epFlow.on ? "ep" : null; stopFlows(); } else if (ST.demoHeld === "ep" && ST.epFlow) { startEp(ST.epFlow.kind); ST.demoHeld = null; } $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dQuit").onclick = stopDemo;
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); log("info", "Entrée au labo. Objectif : synthétiser l'acétate de linalyle (odeur de lavande) à partir du linalol et de l'anhydride acétique.", "anh"); };
$("#reset").onclick = () => { if (isBusy()) return busyToast(); ST.q = []; X.hoseG.clear(); resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); };
$("#btnTable").onclick = openTable;
$("#btnSpeed").onclick = () => { const v = [10, 30, 60, 120], k = (v.indexOf(ST.acc) + 1) % v.length; ST.acc = v[k]; toast("Temps de l'expérience accéléré ×" + ST.acc + " (chauffage, refroidissement, décantation).", ""); };
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); resetState(); stepButtons(); cadrages(); demoButtons();
/*legendes-linalyle*/ /* légendes des vues d'observation ; « fin » : résultat montré après le bilan */
{
  const P = (o, a) => () => gpos(o, a).toArray(), A = () => ST.amp, ring = () => ST.ampAt === "ring";
  const mid = (lo) => () => { const va = aqV(), y0 = lo ? AY0 : ampH(va), y1 = lo ? ampH(va) : ampH(va + orgV()), y = (y0 + y1) / 2; return gpos(X.ampIn, [rIn(y) * 0.6, y, 0]).toArray(); };
  const ampLeg = [
    { at: mid(false), t: () => (ST.fini ? "phase organique" : "phase du haut"), m: () => (ST.fini ? "acétate de linalyle (d ≈ 0,90, ne se mélange pas à l'eau)" : g1(orgV()) + " mL"), c: "#c99a1a", on: () => orgV() > 0.2 && aqV() > 0.2 && A().emul < 0.05 && ring() },
    { at: mid(true), t: () => (ST.fini ? "phase aqueuse" : "phase du bas"), m: () => (ST.fini ? "eau + acide acétique, ions acétate" : g1(aqV()) + " mL"), c: "#3f6fa3", on: () => aqV() > 0.2 && A().emul < 0.05 && ring() },
    { at: () => { const y = ampH((aqV() + orgV()) / 2); return gpos(X.ampIn, [rIn(y) * 0.6, y, 0]).toArray(); }, t: "émulsion", m: "les deux liquides se séparent au repos", c: "#8a7a3a", on: () => A().emul >= 0.05 && orgV() + aqV() > 0.5 && ring() },
    { at: P(X.ampIn, [0.026, 0.135, 0]), t: "robinet", m: "ouvert pour faire couler la phase du bas", c: "#5d6670", on: ring },
    { at: P(X.ampStop, [0, 0.014, 0]), t: "bouchon", m: "enlevé pour verser et pour faire couler", c: "#5d6670", on: () => A().stop && ring() },
    { at: P(X.bkAq, [0.03, 0.03, 0]), t: "bécher", m: () => (ST.fini ? "phases aqueuses à jeter (" + g1(ST.bkAq.v) + " mL)" : "reçoit la phase du bas"), c: "#3f6fa3", on: () => ST.bkAq.v > 0.3 },
  ];
  LEGS.amp = ampLeg; LEGS.ampLow = ampLeg;
  const refLeg = [
    { at: P(X.refr, [0.018, 0.2, 0]), t: "réfrigérant à boules", m: "les vapeurs s'y condensent et retombent", c: "#3f6fa3", on: () => ST.refr === "on" },
    { at: () => gpos(X.refr, [0.036, ST.hose === "bas" ? 0.065 : 0.247, 0]).toArray(), t: "entrée de l'eau froide", m: () => (ST.hose === "bas" ? "en bas" : "en haut : à l'envers !"), c: "#2b6fc0", on: () => !!ST.hose && ST.refr === "on" },
    { at: () => gpos(X.refr, [0.036, ST.hose === "bas" ? 0.247 : 0.065, 0]).toArray(), t: "sortie de l'eau", c: "#7a8899", on: () => !!ST.hose && ST.refr === "on" },
    { at: P(X.ballon, [0, 0.03, 0]), t: "ballon", m: () => (Vball() > 0.5 ? "linalol + anhydride acétique" : "vide"), c: "#c99a1a", on: () => ST.bPos === "heat" },
    { at: P(X.heater, [0, 0.03, 0.085]), t: "chauffe-ballon", m: () => (ST.heat ? "allumé · reflux " + Math.floor(ST.reflux) + " min" : "éteint"), c: "#b52a22" },
  ];
  LEGS.mont = refLeg; LEGS.cond = refLeg; LEGS.ball = refLeg;
  LEGS.filt = [
    { at: P(X.ffun, [0.022, 0.06, 0]), t: "entonnoir + papier filtre", m: "filtre la phase organique", c: "#5d6670" },
    { at: () => gpos(X.vial, [0.01, 0.003 + Math.max(0.004, (ST.vialV * 1e-6) / (Math.PI * 0.0118 * 0.0118)) / 2, 0]).toArray(), t: () => (ST.fini ? "acétate de linalyle obtenu" : "flacon de récupération"), m: () => (ST.fini ? g1(ST.vialV) + " mL · odeur de lavande" : ST.vialV > 0.05 ? g1(ST.vialV) + " mL" : "vide"), c: "#c99a1a" },
  ];
  const pt = (k, cm) => () => { const pw = X.plateC.width, ph = X.plateC.height, px = pw * COLS[k], py = ph - (1 + cm) * PX; return gpos(X.plate, [(px / pw - 0.5) * 0.0296, 0.0375 + (0.5 - py / ph) * 0.0746, 0.0006]).toArray(); };
  const C = () => ST.ccm, el = () => C().hf != null, rv = () => C().rev && C().hf != null;
  LEGS.plate = [
    { at: () => pt(0, C().hL)(), t: "L : linalol", m: "référence : le réactif", c: "#6a3d9a", on: rv },
    { at: () => pt(1, C().hE)(), t: "A : acétate de linalyle", m: "référence : produit du commerce", c: "#7a4a1e", on: rv },
    { at: () => pt(2, C().hE)(), t: () => (ST.fini ? "P : acétate de linalyle" : "P : tache de ton produit"), m: () => (ST.fini ? "même hauteur que A : même espèce chimique" : "compare sa hauteur à celles de L et de A"), c: "#c99a1a", on: () => rv() && C().s && C().s.e > 0.05 },
    { at: () => pt(2, C().hL)(), t: () => (ST.fini ? "P : linalol restant" : "P : 2ᵉ tache"), m: () => (ST.fini ? "même hauteur que L : du réactif n'a pas réagi" : "compare sa hauteur à celles de L et de A"), c: "#b2342a", on: () => rv() && ccmLinP() },
    { at: () => { const v = pt(0, 0)(); return v; }, t: "ligne de dépôt", m: "tracée au crayon à 1 cm du bas", c: "#5d6670", on: () => C().dep > 0 && !C().inTank },
    { at: () => pt(2, C().hf)(), t: "front de l'éluant", m: "marqué à la sortie de la cuve", c: "#3f6fa3", on: el },
  ];
  CAM_FIX.add("plate"); CAM_FIX.add("tank");
  Object.assign(RESVIEW, { ampoule: "amp", bkAq: "amp", vial: "filt", ffun: "filt", refr: "mont", chauffe: "mont", ballon: "mont", plaque: "plate", cuve: "plate", iode: "plate", capil: "plate" });
}
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, placeLabels, camKey: () => camFocus, onClick, ST, evaluate, TOOLS, X, suggest, L, look, menuFor, moveBallon, startEp, stopEp, epAdd, epToBallon, addPonce, refrDown, refrUp, plugHose, setWater, setHeat, pourBallon, pourWater, pourHC, ampStopper, shakeAmp, startDrain, stopDrain, collectOrg, smell, emptyAll, ccmDeposit, ccmElute, ccmOut, ccmReveal, ccmD, drawPlate, checkRf, rowData, checkQ, renderTable, runDemo, stopDemo, tick, runQueue, orgV, aqV, prodV, capH, CAMS, QS };
/* pas de mains gantées (demande de l'enseignant, nov. 2026) */
