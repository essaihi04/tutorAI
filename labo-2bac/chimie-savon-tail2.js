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
const dtCCM = (dt) => (dt * ST.acc) / 60 / 2; // l'élution suit le temps accéléré (deux fois moins vite que le chauffage)
const mouth = (b) => gpos(b, [0, 0.136, 0]);
const surfB = () => gpos(X.ballon, [0, BY0 + Math.max(0.003, capH(Vball() * (1 - ST.loss))), 0]); // le filet va jusqu'à la surface du liquide dans le ballon
function arcEnds(P) {
  const bk = (w) => (w === "sale" ? X.bkSale : X.bkDist), surf = (w) => { const R = ST.relg[w]; return gpos(bk(w), [0.004, 0.004 + bkH(Math.max(R.V + R.liq, 5)), 0]); };
  if (P.k === "oil") return [mouth(X.oilB), surfB(), COL.oil, 0.0018];
  if ((P.k === "s" || P.k === "e") && P.to === "ep") return [mouth(P.k === "s" ? X.sodB : X.ethB), gpos(X.ep, [0, 0.19, 0]), COL.aq, 0.0016];
  if (P.to === "ballon") return [gpos(X.ep, [0.008, 0.212, 0]), surfB(), COL.aq, 0.0018];
  if (P.k === "mix") return [gpos(X.ballon, [0, 0.139, 0]), P.to === "bin" ? new THREE.Vector3(-0.62, 0.09, -0.38) : surf(P.to), ST.flags.mixCol || COL.mixA, 0.0028];
  if (P.k === "cloudy") return [gpos(bk(P.from || "sale"), [0.036, 0.097, 0]), new THREE.Vector3(0.35, 0.2, 0.03), COL.cloudy, 0.003];
  return null;
}
function tick(dt) {
  if ($("#overlay").hidden === false) return;
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt);
  if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q[0] && ST.q[0].obj && !L.tw && !CAM_FIX.has(camFocus)) { const wp = new THREE.Vector3(); ST.q[0].obj.getWorldPosition(wp); wp.y -= 0.03; const d = wp.sub(L.ctl.target).multiplyScalar(Math.min(1, dt * 3)); L.ctl.target.add(d); L.cam.position.add(d); } if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); }
  for (const m of LIQS) m.emissive.copy(m.color).multiplyScalar(0.45);
  L.g.updateMatrixWorld(); // positions à jour pour les filets (même si l'image n'a pas été redessinée)
  // --- versement d'huile maintenu
  const F = ST.oFlow; X.arcPour.visible = false;
  if (F && F.ready && F.on && F.short != null && (F.short -= dt) <= 0) { F.short = null; stopOil(); }
  if (F) { if (F.ready && F.on) { const r = 2.0 * (0.85 + Math.random() * 0.3); ST.mOil += r * dt; arcPour(X.arcPour, mouth(X.oilB), surfB(), 0.0022, 0.12); setCol(X.arcPourM, COL.oil); X.arcPourM.opacity = 0.85; } else if (!F.on && !F.back) { F.idle -= dt; if (F.idle <= 0 && !ST.q.length) oilBack(); } }
  const E = ST.epFlow;
  if (E && E.ready && E.on && E.short != null && (E.short -= dt) <= 0) { E.short = null; stopEp(); }
  if (E) { if (E.ready && E.on) { const tot = ST.ep.s + ST.ep.e; if (tot >= 25) { E.on = false; E.idle = 1.4; L.ctl.enabled = true; toast("Éprouvette pleine (25 mL).", "bad"); } else { ST.ep[E.kind] = Math.min(25 - (tot - ST.ep[E.kind]), ST.ep[E.kind] + 4 * (0.9 + Math.random() * 0.2) * dt); arcPour(X.arcPour, mouth(E.kind === "s" ? X.sodB : X.ethB), gpos(X.ep, [0, 0.19, 0]), 0.0017, 0.25); setCol(X.arcPourM, COL.aq); X.arcPourM.opacity = 0.88; } } else if (!E.on && !E.back) { E.idle -= dt; if (E.idle <= 0 && !ST.q.length) epBack(); } }
  if (ST.pourArc) { const P = ST.pourArc; P.t -= dt; const e = arcEnds(P); if (e && P.t > 0) { arcPour(X.arcPour, e[0], e[1], e[3], 0.2); setCol(X.arcPourM, e[2]); X.arcPourM.opacity = 0.82; } else ST.pourArc = null; }
  // --- liquide des flacons renversés : il glisse vers l'épaule et remplit le goulot
  for (const bt of [X.oilB, X.ethB]) { const u = bt.userData; if (!u.liq) continue; const k = clamp((Math.abs(bt.rotation.z) - 1.15) / 0.5, 0, 1); u.liq.scale.y = 1 - 0.25 * k; u.liq.position.y = lerp(0.047, 0.1 - (0.085 * 0.75) / 2, k); u.neck.visible = k > 0.35; }
  // --- grains de pierre ponce qui tombent
  if (ST.fall) { const f = ST.fall; f.t += dt; X.fall.visible = true; X.fall.children.forEach((s, i) => { const k = clamp((f.t - i * 0.12) / f.dur, 0, 1); s.visible = k > 0 && k < 1; s.position.lerpVectors(f.a, f.b, k); s.position.y = lerp(f.a.y, f.b.y, k * k); }); if (f.t > f.dur + 0.4) { ST.fall = null; X.fall.visible = false; } }
  // --- pissette d'eau glacée au-dessus du Büchner
  { const wb = TOOLS.pis.obj; if (ST.wPour > 0) { ST.wPour -= dt; const a = gpos(wb, [-0.06, 0.18, 0]), n = gpos(wb, [-0.075, 0.166, 0]).sub(a).normalize(); arcPour(X.arcW, a, new THREE.Vector3(0.355, 0.175, 0.03), 0.0013, 0.45, n); const sq = 1 - 0.07 * Math.min(1, ST.wPour * 3, (1.4 - ST.wPour) * 6); wb.scale.set(sq, 1, sq); if (ST.wPour <= 0) { X.arcW.visible = false; wb.scale.set(1, 1, 1); } } else X.arcW.visible = false; }
  // --- temps de l'expérience (accéléré) : chauffage, réaction, refroidissement
  const pouring = !!(ST.oFlow || ST.epFlow), dtm = pouring ? dt / 60 : (dt * ST.acc) / 60;
  const inHeat = ST.bPos === "heat", full = Vball() > 1 && !ST.poured, tb = Tb();
  if (ST.heat || ST.T > 20.5 || ST.ccm.inTank) ST.simT += ST.ccm.inTank && !ST.heat && ST.T <= 20.5 ? dtCCM(dt) : dtm;
  if (ST.heat) { ST.heatMin += dtm; X.mantleM.emissiveIntensity = Math.min(0.55, X.mantleM.emissiveIntensity + dt * 0.3); } else X.mantleM.emissiveIntensity = Math.max(0, X.mantleM.emissiveIntensity - dt * 0.2);
  if (ST.heat && inHeat && full) { ST.T += (tb + 35 - ST.T) * (1 - Math.exp(-dtm / 4)); ST.T = Math.min(ST.T, tb); } else { const tau = inHeat ? 7 : 5; ST.T += (20 - ST.T) * (1 - Math.exp(-dtm / tau)); }
  ST.maxT = Math.max(ST.maxT, ST.T); const boil = full && ST.T >= tb - 0.6;
  if (boil && ST.heat) ST.reflux += dtm;
  if (full && ST.mOil > 0) { ST.mix = clamp(ST.mix + dtm * (ST.Ve > 2 ? (ST.T > 45 ? 0.45 : 0.04) : 0.004), 0, 1); if (ST.Vs > 0) { const k = 0.12 * Math.exp((ST.T - 82) / 14) * (ST.Ve > 2 ? 1 : 0.12) * (0.3 + 0.7 * ST.mix), xm = xMax(); if (ST.x < xm) ST.x = Math.min(xm, ST.x + k * (xm - ST.x) * dtm); } }
  // vapeurs d'éthanol qui s'échappent (pas de réfrigérant, pas d'eau, eau à l'envers)
  let esc = 0; if (boil && ST.Ve > 0) { esc = ST.refr !== "on" ? 1.6 : !ST.water || !ST.hose ? 1.1 : ST.hose === "haut" ? 0.45 : 0; if (esc > 0) { const dv = Math.min(ST.Ve, esc * dtm); ST.Ve -= dv; ST.ethLost += dv; once(ST.refr !== "on" ? "noRefr" : !ST.water || !ST.hose ? "noWater" : "hoseHaut", "warn", "Des vapeurs d'éthanol s'échappent : le solvant se perd (inflammable !).", ST.refr !== "on" ? "noRefr" : !ST.water || !ST.hose ? "noWater" : "hoseHaut"); } }
  // soubresauts sans pierre ponce
  if (boil && !ST.ponce) { ST.nextBump -= dtm; if (ST.nextBump <= 0) { ST.bumps++; ST.loss = Math.min(0.18, ST.loss + 0.025); ST.nextBump = 2 + Math.random() * 3; ST.bumpT = 0.7; once("bump", "warn", "Soubresaut ! Une grosse bulle projette du mélange dans le réfrigérant.", "bump"); } }
  if (ST.heat || ST.heatMin > 0) X.lcdH.set(clk(ST.heatMin), "min");
  // --- ballon : deux couches (huile jaune sur la soude) puis mélange homogène qui fonce en se saponifiant
  const tilt = Math.abs(X.ballon.rotation.z) > 0.25, V = full ? Vball() * (1 - ST.loss) : 0;
  if (V > 0.05 && !tilt) {
    const vOil = Math.min(V, (ST.mOil / RHO_OIL) * (1 - ST.x) * (1 - ST.mix)), h1 = capH(V), h0 = capH(V - vOil);
    setBand(X.liqAq, 0, h0); setBand(X.liqOil, h0, h1); if (vOil < 0.05) X.liqOil.visible = false; if (V - vOil < 0.05) X.liqAq.visible = false;
    const hom = ST.mOil > 0 && ST.Vs + ST.Ve > 0 ? ST.mix : 0, base = ST.Vs + ST.Ve > 0 ? mixHex(COL.aq, COL.mixA, hom) : COL.oil, col = mixHex(base, COL.mixB, ST.x * hom * 0.85);
    setCol(X.liqAq.material, col); X.liqAq.material.opacity = 0.62 + 0.3 * hom; ST.flags.mixCol = col;
    const nb = boil ? (ST.ponce ? 1 : 0.15) : ST.T > tb - 8 ? 0.2 : 0; X.bubs.visible = nb > 0;
    if (nb > 0) X.bubs.children.forEach((b, i) => { b.visible = i < X.bubs.children.length * nb; b.userData.ph = (b.userData.ph + dt * (1.2 + (i % 3) * 0.3)) % 1; const hh = 0.004 + b.userData.ph * Math.max(0.004, h1 - 0.006), rr = Math.min(b.userData.r, Math.sqrt(Math.max(0, hh * (2 * BR - hh))) * 0.7); b.position.set(Math.cos(b.userData.a) * rr, BY0 + hh, Math.sin(b.userData.a) * rr); });
  } else { X.liqAq.visible = false; X.liqOil.visible = false; X.bubs.visible = false; }
  { const P = ST.pourArc, fr = P && P.k === "mix" ? clamp(P.t / 1.6, 0, 1) : 1, on = tilt && V > 0.5 && fr > 0.03; X.liqTilt.visible = on; if (on) { X.tiltG.rotation.z = -X.ballon.rotation.z; setBand(X.liqTilt, 0, capH(V * fr)); setCol(X.liqTilt.material, ST.flags.mixCol || COL.mixA); } }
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
  { const v = ST.ep.s + ST.ep.e, a = Math.abs(X.ep.rotation.z), down = a > 1.6, P = ST.pourArc, fr = down ? (P && P.to === "ballon" ? clamp(P.t / 1.4, 0, 1) : P ? 1 : 0) : 1; X.epLiq.visible = v > 0.05 && fr > 0.02; X.epMen.visible = X.epLiq.visible && a < 0.3; if (X.epLiq.visible) { const h = epH(v) * fr; X.epLiq.scale.y = h; X.epLiq.position.y = down ? 0.206 - h / 2 : EP_Y0 + h / 2; X.epMen.position.y = EP_Y0 + h; } ST.epLevel = EP_Y0 + epH(v); }
  // --- béchers de relargage : grumeaux de savon qui flottent, mousse dans l'eau distillée
  for (const w of ["sale", "dist"]) {
    const b = w === "sale" ? X.bkSale : X.bkDist, R = ST.relg[w], v = R.V + R.liq, t = Math.abs(b.rotation.z) > 0.3, l = b.userData.liq; l.visible = v > 0.5 && !t;
    { const P = ST.pourArc, fr = P && P.k === "cloudy" && P.from === w ? clamp(P.t / 1.6, 0, 1) : 1, tl = b.userData.tiltLiq; tl.visible = t && v > 0.5 && fr > 0.05; if (tl.visible) { const k = Math.sqrt(fr) * Math.min(1.3, 0.6 + v / 150); tl.scale.set(0.008 * k, 0.024 * k, 0.021 * k); } }
    if (l.visible) { const h = bkH(v); l.scale.y = h; l.position.y = 0.004 + h / 2; if (R.liq > 0) { setCol(b.userData.liqM, w === "sale" ? COL.cloudy : "#efe9d0"); b.userData.liqM.opacity = w === "sale" ? 0.62 : 0.72; } const nf = Math.min(26, Math.round((R.soap + R.oil) * 2.6)); b.userData.flakes.children.forEach((f, i) => { f.visible = i < nf; f.position.y = 0.004 + h - 0.002; f.material.color.set(R.oil > 1 ? "#ead67a" : COL.soap).convertSRGBToLinear(); }); b.userData.foam.visible = w === "dist" && R.liq > 0; b.userData.foam.children.forEach((f) => (f.position.y = 0.004 + h + 0.002)); }
    else { b.userData.flakes.children.forEach((f) => (f.visible = false)); b.userData.foam.visible = false; }
  }
  // --- Büchner : liquide qui passe, savon sur le filtre, filtrat dans la fiole
  if (ST.buchFill > 0) { ST.buchFill -= dt * 0.35; X.buchLiq.visible = ST.buchFill > 0.02; X.buchLiq.scale.y = 0.03 * ST.buchFill; X.buchLiq.position.y = 0.171 + X.buchLiq.scale.y / 2; } else X.buchLiq.visible = false;
  if (ST.cake) { const c = ST.cake, h = 0.002 + 0.0009 * (c.soap + c.oil); X.cake.visible = true; X.cake.scale.y = h; X.cake.position.y = 0.171 + h / 2; X.cakeM.color.set(c.oil > 1 ? "#ecdc93" : "#efe4c2").convertSRGBToLinear(); } else X.cake.visible = false;
  X.filt.visible = ST.filtV > 1; if (X.filt.visible) { const h = Math.min(0.045, (ST.filtV * 1e-6) / (Math.PI * 0.041 * 0.041)); X.filt.scale.y = h; X.filt.position.y = 0.004 + h / 2; }
  // --- verre de montre : savon humide (grisé, translucide) puis sec (blanc crème)
  if (ST.vm && vmContent() > 0.01) { const v = ST.vm, wet = clamp(v.water / Math.max(0.5, v.soap), 0, 1); X.vmSoap.visible = true; X.vmSoap.scale.setScalar(clamp(0.45 + (v.soap + v.oil) / 12, 0.45, 1.25)); X.vmSoapM.color.set(mixHex(v.oil > 1 ? "#efe0a0" : "#f3ead0", "#d9d2bc", wet)).convertSRGBToLinear(); } else X.vmSoap.visible = false;
  // --- CCM : l'éluant monte dans la cuve (temps accéléré)
  if (ST.ccm.inTank) { const C = ST.ccm; C.t += dtCCM(dt); if (C.t > 9) C.over = C.t - 9; C.redraw = (C.redraw || 0) + dt; if (C.redraw > 0.25) { C.redraw = 0; drawPlate(); } }
  if (ST.drying > 0) { ST.drying -= dt; X.lcdE.set(String(58 + Math.round(Math.random() * 3)), "°C"); }
  // --- balance
  X.lcdB.set(g2(shown()), "g");
  const sp = $("#btnSpeed"); if (sp && sp.dataset.v !== String(ST.acc)) { sp.dataset.v = String(ST.acc); sp.textContent = "⏩ ×" + ST.acc; }
  updGuide();
}
/* légende de la plaque de CCM révélée : chaque tache et chaque trait est nommé (vue rapprochée de la plaque) */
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
function ccmLegend() {
  let el = $("#ccmLeg");
  if (!el) {
    el = document.createElement("div"); el.id = "ccmLeg"; el.innerHTML = '<svg></svg><div class="ttl">Légende de la plaque</div><div class="tags"></div>'; document.body.appendChild(el);
    const st = document.createElement("style"); st.textContent = '#ccmLeg{position:fixed;inset:0;pointer-events:none;z-index:4}#ccmLeg[hidden]{display:none}#ccmLeg svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#ccmLeg .tag{position:absolute;transform:translateY(-50%);background:rgba(255,255,255,.96);color:#18202b;font:700 13px/1.25 "Atkinson Hyperlegible",Arial,sans-serif;padding:5px 9px;border-radius:7px;border-left:5px solid var(--c);box-shadow:0 2px 10px rgba(0,0,0,.28);max-width:min(300px,40vw)}#ccmLeg .tag small{display:block;font-weight:400;font-size:12px;color:#3c4652}#ccmLeg .tag.L{transform:translate(-100%,-50%);border-left:0;border-right:5px solid var(--c);text-align:right}#ccmLeg .ttl{position:absolute;left:50%;top:62px;transform:translateX(-50%);background:#1d2836;color:#fff;font:700 14px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;box-shadow:0 2px 10px rgba(0,0,0,.3)}@media (max-width:640px){#ccmLeg .tag{font-size:11px;padding:3px 6px}#ccmLeg .tag small{font-size:10px}}';
    document.head.appendChild(st);
  }
  const C = ST.ccm, can = !!(C && C.rev && camFocus === "plate" && !L.tw && !ST.q.some((a) => a.obj === X.plate) && $("#overlay").hidden !== false && !ST.demoHideLeg); legBtn(can); const show = can && !window.__legOff;
  el.hidden = !show; if (!show) return;
  const W = window.innerWidth, H = window.innerHeight, pw = X.plateC.width, ph = X.plateC.height, Y = (cm) => ph - cm * PX;
  const pt = (px, py) => { const v = new THREE.Vector3((px / pw - 0.5) * 0.0296, 0.0375 + (0.5 - py / ph) * 0.0746, 0.0006); X.plate.localToWorld(v); v.project(L.cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]; };
  const d = C.hf != null ? C.hf : 0, oilH = d > 0 ? ccmOilH(d, C.over || 0) : 0, it = [];
  it.push({ s: "L", px: pw * 0.3, py: Y(1 + oilH), c: "#7a4a1e", t: "H : huile d'olive", m: d > 0 ? "référence (oléine) : peu polaire, elle migre avec l'éluant" : "référence (oléine) : plaque non éluée, restée au dépôt" });
  it.push({ s: "R", px: pw * 0.7, py: Y(1.05), c: "#7a4a1e", t: "S : savon (oléate de sodium)", m: "ionique : il reste sur la ligne de dépôt" });
  if (C.f > 0.03 && d > 0) it.push({ s: "R", px: pw * 0.7, py: Y(1 + oilH), c: "#b2342a", t: "S : huile non transformée", m: "même hauteur que H : le savon est impur" });
  it.push({ s: "L", px: pw * 0.1, py: Y(1), c: "#5d6670", t: "ligne de dépôt", m: "tracée au crayon à 1 cm du bas" });
  if (d > 0) it.push({ s: "R", px: pw * 0.9, py: Y(1 + d), c: "#3f6fa3", t: "front de l'éluant", m: "marqué à la sortie de la cuve" });
  for (const side of ["L", "R"]) { const g = it.filter((i) => i.s === side).map((i) => { i.at = pt(i.px, i.py); const a = pt(0, i.py), b = pt(pw, i.py); i.x = side === "L" ? Math.min(a[0], b[0]) - 26 : Math.max(a[0], b[0]) + 26; i.y = i.at[1]; return i; }).sort((a, b) => a.y - b.y); for (let k = 1; k < g.length; k++) if (g[k].y - g[k - 1].y < 46) g[k].y = g[k - 1].y + 46; }
  el.querySelector("svg").innerHTML = it.map((i) => `<line x1="${i.at[0]}" y1="${i.at[1]}" x2="${i.x}" y2="${i.y}" stroke="${i.c}" stroke-width="2"/><circle cx="${i.at[0]}" cy="${i.at[1]}" r="4" fill="none" stroke="${i.c}" stroke-width="2"/>`).join("");
  const tags = el.querySelector(".tags"); tags.innerHTML = it.map((i) => `<div class="tag ${i.s}" style="--c:${i.c};left:${i.x}px;top:${i.y}px">${i.t}<small>${i.m}</small></div>`).join("");
  // une étiquette qui sortirait de l'écran est ramenée à l'intérieur (le trait de rappel la suit)
  [...tags.children].forEach((t, k) => { const i = it[k], w = t.offsetWidth; if (i.s === "L" && i.x - w < 8) i.x = w + 8; if (i.s === "R" && i.x + w > W - 8) i.x = W - 8 - w; t.style.left = i.x + "px"; });
  el.querySelector("svg").innerHTML = it.map((i) => `<line x1="${i.at[0]}" y1="${i.at[1]}" x2="${i.x}" y2="${i.y}" stroke="${i.c}" stroke-width="2"/><circle cx="${i.at[0]}" cy="${i.at[1]}" r="4" fill="none" stroke="${i.c}" stroke-width="2"/>`).join("");
}
function placeLabels() {
  ccmLegend();
  const box = $("#labels"), g = ST.cur, overlayUp = $("#overlay").hidden === false, showMain = g && ST.guide && !ST.demo && !overlayUp;
  if (!showMain) box.innerHTML = "";
  else {
    if (!box.firstChild) box.innerHTML = '<div class="ring"></div><div class="chip"><span class="k"></span> <span class="v"></span></div>';
    const [ring, chip] = box.children, t = TOOLS[g.on], v = t ? t.anchor.clone() : null; if (t) { t.obj.localToWorld(v); v.project(L.cam); }
    if (!t || v.z > 1) ring.style.display = chip.style.display = "none";
    else { const x = ((v.x + 1) / 2) * window.innerWidth, y = ((1 - v.y) / 2) * window.innerHeight; ring.style.display = chip.style.display = ""; ring.style.left = chip.style.left = x + "px"; ring.style.top = chip.style.top = y + "px"; chip.querySelector(".k").textContent = g.k; chip.querySelector(".v").textContent = g.v ? "· " + g.v : ""; }
  }
  // repère du niveau dans l'éprouvette (bas du ménisque)
  let lv = $("#lvl"); if (!lv) { lv = document.createElement("div"); lv.id = "lvl"; lv.className = "chip lvl"; box.after(lv); }
  const vep = ST.ep.s + ST.ep.e; if (ST.guide && !overlayUp && vep > 0.05 && Math.abs(X.ep.rotation.z) < 0.3) { const w = gpos(X.ep, [0, 0, 0]); const p = new THREE.Vector3(w.x + 0.012, BENCH + ST.epLevel, w.z).project(L.cam); if (p.z < 1) { lv.hidden = false; lv.style.left = ((p.x + 1) / 2) * window.innerWidth + "px"; lv.style.top = ((1 - p.y) / 2) * window.innerHeight + "px"; lv.innerHTML = '<span class="k">éprouvette</span> ' + g1(vep) + " mL"; } else lv.hidden = true; } else lv.hidden = true;
}
function openPanel() {
  const pct = (x) => Math.round(x * 100) + " %";
  const rows = [["Huile dans le ballon (réelle)", ST.poured ? "versée (" + g2(ST.mOilUsed || 0) + " g)" : g2(ST.mOil) + " g"], ["Masse d'huile lue", ST.mOilRead == null ? "—" : g2(ST.mOilRead) + " g"], ["Soude / éthanol dans le ballon", g1(ST.Vs) + " mL / " + g1(ST.Ve) + " mL"], ["Pierre ponce", ST.ponce ? "oui" : "non"], ["Réfrigérant · eau", (ST.refr === "on" ? "ajusté" : "relevé") + " · " + (ST.hose ? "entrée en " + ST.hose : "non branché") + (ST.water ? ", eau ouverte" : ", eau fermée")], ["Température du mélange", Math.round(ST.T) + " °C"], ["Durée de reflux", Math.floor(ST.reflux) + " min"], ["Huile saponifiée (avancement)", pct(ST.poured ? ST.flags.pouredX || 0 : ST.x)], ["Éthanol perdu en vapeur", g1(ST.ethLost) + " mL"], ["Pertes par soubresauts", pct(ST.loss)], ["Relargage", ST.poured ? (ST.poured === "sale" ? "eau salée saturée" : "eau distillée") : "—"], ["Savon sur le verre de montre", ST.vm ? g2(ST.vm.soap) + " g de savon + " + g2(ST.vm.water) + " g d'eau + " + g2(ST.vm.imp + ST.vm.oil) + " g d'impuretés" : "—"], ["Masse de savon lue", ST.mSoapRead == null ? "—" : g2(ST.mSoapRead) + " g"], ["Essai nº", String(ST.attempts)]];
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}
function evaluate() { /*fini*/ ST.fini = true; setTimeout(() => toast("Expérience finie : clique sur un objet pour voir son résultat avec sa légende.", "good"), 1200);
  if (!ST.poured && ST.mSoapRead == null) { toast("Fais d'abord la synthèse jusqu'au relargage.", "bad"); return; }
  const mo = ST.mOilUsed || ST.mOil, mmaxR = soapMax(mo), real = ST.vm ? ST.vm.soap : 0, rReal = mmaxR > 0 ? real / mmaxR : 0;
  const mh = ST.mOilRead, ms = ST.mSoapRead, rMe = mh && ms != null ? ms / soapMax(mh) : null, pts = [];
  if (ST.flags.noTare) pts.push("Huile pesée sans tare du ballon : la masse lue compte le ballon, n(oléine) est faux.");
  if (ST.flags.noEth) pts.push("Pas d'éthanol : huile et soude en deux couches, réaction lente.");
  if (ST.flags.lowSoude) pts.push("Soude insuffisante : n(HO⁻) < 3·n(oléine), toute l'huile ne peut pas réagir.");
  if (ST.flags.short || (ST.flags.pouredX || 0) < 0.9) pts.push("Chauffage à reflux trop court (" + Math.floor(ST.reflux) + " min) : " + Math.round((1 - (ST.flags.pouredX || 0)) * 100) + " % de l'huile n'a pas réagi.");
  if (ST.flags.noRefr || ST.flags.noWater || ST.flags.hoseHaut) pts.push("Reflux mal réglé (" + (ST.flags.noRefr ? "sans réfrigérant" : ST.flags.noWater ? "sans eau" : "eau branchée à l'envers") + ") : " + g1(ST.ethLost) + " mL d'éthanol perdus en vapeur, danger d'inflammation.");
  if (ST.bumps) pts.push("Pas de pierre ponce : " + ST.bumps + " soubresaut(s), " + Math.round(ST.loss * 100) + " % du mélange perdu.");
  if (ST.flags.hotPour) pts.push("Mélange versé chaud : projections possibles, un peu de savon reste dissous.");
  if (ST.flags.openHot) pts.push("Réfrigérant retiré à chaud : vapeurs d'éthanol libérées.");
  if (ST.poured === "dist") pts.push("Relargage dans l'eau distillée : le savon reste dissous, presque rien n'est récupéré.");
  if (ST.mSoapRead != null && ST.washes === 0) pts.push("Savon non lavé : soude, sel et glycérol comptés dans la masse (et savon caustique).");
  if (ST.flags.wet) pts.push("Savon pesé humide : l'eau est comptée comme du savon.");
  if (ST.flags.noTareVm) pts.push("Verre de montre non taré : la masse lue compte aussi le verre (≈ 31,9 g).");
  if (ST.vm && ST.vm.oil > 0.5) pts.push("Le savon contient " + g1(ST.vm.oil) + " g d'huile qui n'a pas réagi (savon gras) : sa masse est trompeuse.");
  const C = ST.ccm; if (C.rev && C.hf != null) pts.push("CCM : colonne S " + (C.f > 0.03 ? "avec une tache à la hauteur de l'huile (Rf ≈ " + fmt(C.hH / C.hf, 2) + ") : le savon contient de l'huile non saponifiée." : "avec une seule tache sur la ligne de dépôt : pas d'huile résiduelle détectée.")); else if (ST.vm) pts.push("Pureté du savon non contrôlée par CCM.");
  if (ST.flags.ccmTop) pts.push("CCM sortie trop tard : front non repérable, Rf faussé.");
  if (ST.miss) pts.push(ST.miss + " calcul(s) refusé(s) dans le tableau.");
  const ok = rMe != null && Math.abs(rMe - rReal) < 0.05 && rReal > 0.65;
  const o = $("#overlay"); o.hidden = false;
  o.innerHTML = `<div class="card"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · essai nº ${ST.attempts}</p><h1>${ok ? "Synthèse réussie" : rMe == null ? "Synthèse à terminer" : "Rendement à revoir"}</h1>
  <div class="res"><span>Masse d'huile lue</span><b>${mh == null ? "—" : g2(mh) + " g"}</b><span>Masse de savon lue</span><b>${ms == null ? "—" : g2(ms) + " g"}</b><span>Ton rendement r = m / m_max</span><b>${rMe == null ? "—" : fmt(rMe * 100, 1) + " %"}</b><span>Huile réellement utilisée</span><b>${g2(mo)} g → m_max = ${g2(mmaxR)} g</b><span>Savon pur réellement obtenu</span><b>${g2(real)} g</b><span>Rendement réel</span><b>${fmt(rReal * 100, 1)} %</b><span>Huile saponifiée</span><b>${Math.round((ST.flags.pouredX || ST.x) * 100)} %</b></div>
  <p>${ok ? "Ton rendement correspond au savon réellement obtenu. Il reste inférieur à 100 % : un peu de savon reste dissous dans l'eau salée, et il y a des pertes au transfert et au lavage." : "L'écart vient des points ci-dessous."}</p>
  ${pts.length ? "<p><b>Ce qui a influencé le résultat :</b></p><ul>" + pts.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation relevée.</p>"}
  <div class="row"><button class="btn" id="again" type="button">Vider et recommencer</button><button class="btn ghost" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="seeLog" type="button">Voir le carnet</button></div></div>`;
  $("#again").onclick = () => { o.hidden = true; if (ST.refr === "on") { ST.refr = "up"; X.refr.position.set(...RF_UP); X.hoseG.clear(); ST.hose = null; } emptyAll(); }; $("#look").onclick = () => { o.hidden = true; }; $("#seeLog").onclick = () => { o.hidden = true; openPanel(); };
}

/* ------------------------------------------------------------ démonstration : les mêmes gestes que l'élève, cadrés et expliqués */
const until = async (cond) => { while (!cond()) await demoTick(); };
const DEMO = [
  { k: "Balance", t: "On pose le ballon vide, sur son valet, sur le plateau de la balance.", why: "ballon", cam: "bal", run: () => moveBallon("bal"), wait: 1 },
  { k: "Tare", t: "TARE : l'afficheur revient à 0,00 g ; seule l'huile sera pesée.", why: "tare", cam: "bal", run: doTare, wait: 1.2 },
  { k: "Huile d'olive", t: "On verse environ 10 g d'huile d'olive : c'est le réactif limitant, on lit sa masse exacte.", why: "oil", cam: "bal", run: async () => { startOil(); await until(() => ST.mOil >= 9.6); stopOil(); }, wait: 1.2 },
  { k: "Montage", t: "Le ballon va dans le chauffe-ballon, sous le réfrigérant, et la pince tient son col.", why: "ballon", cam: "mont", run: () => moveBallon("heat"), wait: 1 },
  { k: "Soude", t: "On mesure 20 mL de soude à 10 mol/L à l'éprouvette : les ions HO⁻ sont en excès.", why: "soude", cam: "ep", run: async () => { startEp("s"); await until(() => ST.ep.s >= 19.8); stopEp(); }, wait: 1 },
  { k: "Soude", t: "On la verse dans le ballon par l'entonnoir.", why: "soude", cam: "ball", run: epToBallon, wait: 1 },
  { k: "Éthanol", t: "On mesure 20 mL d'éthanol : solvant commun de l'huile et de la soude.", why: "eth", cam: "ep", run: async () => { startEp("e"); await until(() => ST.ep.e >= 19.8); stopEp(); }, wait: 1 },
  { k: "Éthanol", t: "On le verse dans le ballon : l'huile jaune flotte encore sur la phase aqueuse.", why: "eth", cam: "ball", run: epToBallon, wait: 1.5 },
  { k: "Pierre ponce", t: "Deux ou trois grains de pierre ponce pour une ébullition douce et régulière.", why: "ponce", cam: "ball", run: addPonce, wait: 1 },
  { k: "Réfrigérant", t: "On descend le réfrigérant à boules et on l'ajuste sur le col. Le haut reste ouvert.", why: "refr", cam: "mont", run: refrDown, wait: 1 },
  { k: "Eau", t: "Eau froide : entrée en bas, sortie en haut, pour remplir tout le manchon.", why: "hose", cam: "cond", run: () => plugHose("bas"), wait: 1.5 },
  { k: "Robinet", t: "On ouvre l'eau avant de chauffer.", why: "hose", cam: "cond", run: () => setWater(true), wait: 1.5 },
  { k: "Chauffage", t: "On allume le chauffe-ballon : le mélange devient homogène puis bout doucement.", why: "heat", cam: "ball", run: async () => { setHeat(true); await until(() => ST.T >= Tb() - 0.6); }, wait: 1 },
  { k: "Reflux", t: "Reflux : les vapeurs se condensent dans le réfrigérant et retombent. On chauffe 30 min (temps accéléré).", why: "reflux", cam: "cond", run: async () => { const a = ST.acc; ST.acc = 120; await until(() => ST.reflux >= 30); ST.acc = a; }, wait: 1 },
  { k: "Arrêt", t: "On arrête le chauffage ; l'eau continue de couler pendant le refroidissement.", why: "stop", cam: "ball", run: async () => { setHeat(false); const a = ST.acc; ST.acc = 120; await until(() => coolOK()); ST.acc = a; }, wait: 1 },
  { k: "Démontage", t: "Le ballon est tiède : on ferme l'eau et on remonte le réfrigérant.", why: "cool", cam: "mont", run: async () => { setWater(false); await demoWait(0.8); refrUp(); }, wait: 1 },
  { k: "Relargage", t: "On verse le mélange dans l'eau salée saturée : le savon, peu soluble dans l'eau salée, précipite en grumeaux crème.", why: "relg", cam: "relg", run: () => pourBallon("sale"), wait: 2.5 },
  { k: "Filtration", t: "Filtration sous vide sur Büchner : le savon reste sur le papier filtre.", why: "buch", cam: "buch", run: () => filterBeaker("sale"), wait: 1.5 },
  { k: "Lavage", t: "On lave le savon avec un peu d'eau glacée pour enlever la soude, le sel et le glycérol.", why: "wash", cam: "buch", run: washCake, wait: 1 },
  { k: "Tare", t: "Le verre de montre vide est posé sur la balance et taré.", why: "tare", cam: "bal", run: async () => { vmToBal(); await until(() => !ST.q.length); doTare(); }, wait: 1 },
  { k: "Spatule", t: "On récupère le savon du filtre sur le verre de montre.", why: "vm", cam: "buch", run: scrape, wait: 1 },
  { k: "Étuve", t: "On le sèche à l'étuve à 60 °C, puis on le pèse sec (balance tarée).", why: "dry", cam: "etu", run: dry, wait: 2 },
  { k: "CCM", t: "Contrôle de pureté par CCM : on dépose l'huile (H) et le savon (S) sur la ligne de dépôt.", why: "ccm", cam: "ccm", run: ccmDeposit, wait: 1 },
  { k: "Élution", t: "La plaque est placée dans la cuve fermée : l'éluant monte et entraîne l'huile, peu polaire.", why: "ccm", cam: "tank", run: async () => { ccmElute(); await until(() => ST.ccm.inTank); const a = ST.acc; ST.acc = 60; await until(() => ccmD() >= 5.2); ST.acc = a; ccmOut(); }, wait: 1 },
  { k: "Révélation", t: "Vapeurs de diiode : taches brunes. Le savon reste au dépôt ; l'huile H monte (Rf ≈ 0,6). Pas de tache d'huile en S : savon pur. La légende nomme chaque tache.", why: "ccmRev", cam: "plate", run: ccmReveal, wait: 6 },
  { k: "Rendement", t: "n(oléine) = m/884, m_max = 3·n·304, r = m(savon)/m_max : à toi de le calculer dans le tableau.", why: "yield", cam: "bal", run: () => { showTable(); }, wait: 3 },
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
function stopFlows() { if (ST.oFlow && ST.oFlow.on) stopOil(); if (ST.epFlow && ST.epFlow.on) stopEp(); }
async function runDemo() {
  if (ST.refr === "on") { X.hoseG.clear(); X.refr.position.set(...RF_UP); }
  resetState(); $("#overlay").hidden = true; $("#panel").hidden = true; closeMenu(); ST.demo = true; ST.demoPaused = false; const d = $("#demo"); setGuide(true);
  try { for (let i = 0; i < DEMO.length && ST.demo; i++) {
    ST.demoFF = false;
    const s = DEMO[i]; d.querySelector(".n").textContent = "Démo " + (i + 1) + "/" + DEMO.length; d.querySelector(".k").textContent = s.k; d.querySelector(".t").textContent = s.t; d.querySelector(".w").innerHTML = s.why ? WHY[s.why] : ""; d.querySelector(".bar i").style.width = ((i + 1) / DEMO.length) * 100 + "%";
    look(s.cam); await demoWait(1.4); if (!ST.demo) break;
    while (ST.demo && isBusy()) await demoTick(); if (!ST.demo) break; // un flacon qui revient encore à sa place : on attend, sinon le geste suivant serait refusé
    await s.run(); if (!ST.demo) break; while (ST.demo && (ST.q.length || ST.busy)) await demoTick(); await demoWait(s.wait);
  } } catch (e) { if (e !== DEMO_STOP) console.error(e); }
  if (ST.demo) { ST.demo = false; setGuide(ST.guide); }
}
function stopDemo() { ST.demo = false; ST.demoPaused = false; stopFlows(); setGuide(ST.guide); ST.demoFF = false; toast("Démo arrêtée : continue toi-même, la paillasse est dans l'état où la démo l'a laissée.", ""); }
$("#btnDemo").onclick = () => { if (ST.demo) stopDemo(); else runDemo(); };
$("#startDemo").onclick = runDemo;
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; if (ST.demoPaused) { ST.demoHeld = !!((ST.oFlow && ST.oFlow.on) || (ST.epFlow && ST.epFlow.on)); stopFlows(); } else if (ST.demoHeld) { if (ST.oFlow) startOil(); else if (ST.epFlow) startEp(ST.epFlow.kind); ST.demoHeld = false; } $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dQuit").onclick = stopDemo;
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); log("info", "Entrée au labo. Objectif : synthétiser un savon par saponification de l'huile d'olive à reflux, puis calculer le rendement.", "yield"); };
$("#reset").onclick = () => { if (isBusy()) return busyToast(); ST.q = []; X.hoseG.clear(); resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); };
$("#btnTable").onclick = openTable;
$("#btnSpeed").onclick = () => { const v = [10, 30, 60, 120], k = (v.indexOf(ST.acc) + 1) % v.length; ST.acc = v[k]; toast("Temps de l'expérience accéléré ×" + ST.acc + " (chauffage, refroidissement).", ""); };
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); resetState(); stepButtons(); cadrages(); demoButtons();
/*resultat-savon*/ const RESVIEW = { plaque: "plate", cuve: "plate", iode: "plate", capil: "plate" }; // expérience finie : clic → plaque de CCM légendée
window.__lab = { placeLabels, ccmLegend, camKey: () => camFocus, onClick, ST, evaluate, TOOLS, X, suggest, L, look, menuFor, moveBallon, doTare, startOil, stopOil, oilDrops, startEp, stopEp, epAdd, epToBallon, addPonce, refrDown, refrUp, plugHose, setWater, setHeat, pourBallon, filterBeaker, washCake, vmToBal, vmHome, scrape, dry, emptyAll, rowData, checkAnswer, renderTable, runDemo, stopDemo, tick, runQueue, shown, soapNow, xMax, capH, CAMS, ccmDeposit, ccmElute, ccmOut, ccmReveal, ccmD, drawPlate, checkSpots };
/* pas de mains gantées dans cette manip (demande de l'enseignant, nov. 2026) */
