
/* ------------------------------------------------------------ solution mère → bécher S0 (versement maintenu) */
function startStock() {
  const F0 = ST.sFlow; if (F0) { if (!F0.back) { F0.on = true; F0.idle = 0; L.ctl.enabled = false; } else busyToast(); return; }
  if (isBusy()) return busyToast();
  if (ST.probe.at === "s0") return toast("Ressors d'abord l'électrode du bécher S0.");
  if (ST.B[0].V >= 90) return toast("Le bécher S0 est plein.");
  const b = X.stock, th = -1.95, P = pose(SOLS[0].x - 0.006, BK_H + 0.035, BKZ, th, 0.19); L.ctl.enabled = false;
  ST.sFlow = { on: true, ready: false, back: false, idle: 0, k: 0, short: 0, V0: ST.B[0].V };
  showProduct(b, { p: [SOLS[0].x + 0.15, 0.29, BKZ + 0.4], t: [SOLS[0].x - 0.035, 0.085, BKZ] }, b, null, 0.55, 0); /*realisme : vue de trois-quarts droite, la pissette ne cache plus le filet*/
  capOff(b.userData.cap, [STOCKP.x + 0.07, 0.011, STOCKP.z + 0.06]);
  go(b, [{ to: [STOCKP.x, 0.3, BKZ - 0.02], dur: 0.8, up: 0.02 }, { to: P, rot: [0, 0, th], dur: 0.8, up: 0, at: () => { if (ST.sFlow) ST.sFlow.ready = true; X.stockNeck.visible = true; } }]);
}
function stopStock() { const F = ST.sFlow; if (!F || !F.on) return; F.on = false; F.idle = 1.4; L.ctl.enabled = true; if (!F.ready) { F.short = 0.45; toast("Garde le bouton appuyé : la solution coule tant que tu maintiens.", ""); } }
async function autoStock(target = VSOL) { if (ST.B[0].V >= target - 1) return; startStock(); await waitC(() => !ST.sFlow || ST.B[0].V >= target - 1.2 || !ST.sFlow.on); stopStock(); await waitC(() => !isBusy()); }

/* ------------------------------------------------------------ pipette jaugée 10 mL (prélèvement maintenu) */
const pipOver = (p, y = 0.25) => [p.x, y, p.z];
function pipUp() { const P = X.pip; if (ST.pip.at === "flask") go(P, [{ to: pipOver(STOCKP), dur: 0.6, up: 0 }]); ST.pip.at = "air"; }
function startPip() {
  const F0 = ST.pFill; if (F0) { if (!F0.back) { F0.on = true; F0.idle = 0; L.ctl.enabled = false; } else busyToast(); return; }
  if (isBusy()) return busyToast(); if (ST.pip.V >= 11.4) return toast("La pipette est pleine : ajuste au trait.");
  const P = X.pip, sk = X.stock; L.ctl.enabled = false; ST.pFill = { on: true, ready: false, idle: 0, k: 0, short: 0 };
  if (ST.pip.at === "flask") { ST.pFill.ready = true; return; }
  showProduct(sk, { p: [STOCKP.x + 0.06, 0.4, STOCKP.z + 0.42], t: [STOCKP.x, 0.16, STOCKP.z] }, P, null, 0.5, 0.9);
  capOff(sk.userData.cap, [STOCKP.x + 0.07, 0.011, STOCKP.z + 0.06]);
  const st = ST.pip.at === "home" ? [{ to: [PIP_HOME[0], 0.12, PIP_HOME[2]], rot: [0, 0, 0], dur: 0.8, up: 0 }] : [];
  go(P, [...st, { to: pipOver(STOCKP), rot: [0, 0, 0], dur: 0.9, up: 0.03 }, { to: [STOCKP.x, 0.014, STOCKP.z], dur: 0.7, up: 0, at: () => { ST.pip.at = "flask"; if (ST.pFill) ST.pFill.ready = true; } }]);
}
function stopPip() { const F = ST.pFill; if (!F || !F.on) return; F.on = false; F.idle = 0.6; L.ctl.enabled = true; if (!F.ready) { F.short = 0.4; toast("Garde le bouton appuyé : le liquide monte tant que tu maintiens.", ""); } }
async function autoPip() { if (ST.pip.V < 9.98) { startPip(); await waitC(() => !ST.pFill || ST.pip.V >= 10.15 || !ST.pFill.on); stopPip(); await waitC(() => !isBusy()); } if (ST.pip.V > 10.02) { doAdjust(); await waitC(() => !isBusy()); } }
function doAdjust() {
  if (isBusy()) return busyToast(); if (ST.pip.V <= 10.02) return toast("Le ménisque est déjà au trait ou en dessous.");
  const P = X.pip; look("bin"); pipUp(); if (X.stock.userData.cap.userData.off) capOn(X.stock.userData.cap);
  go(P, [{ to: [BINP.x, 0.17, BINP.z], dur: 1.3, up: 0.05, at: () => { ST.dropT = { t: 0, n: 3, tip: P }; } }, { to: [BINP.x, 0.17, BINP.z], dur: 1.6, up: 0, at: () => { ST.pip.V = VPIP + (Math.random() - 0.5) * 0.03; log("good", "Pipette ajustée au trait de jauge : V₀ = " + fmt(ST.pip.V, 2) + " mL (l'excès au bac, jamais dans le flacon).", "pip"); } },
    { to: [BINP.x - 0.2, 0.25, BINP.z - 0.1], dur: 0.8, up: 0.03, at: () => look("prep") }]);
}
function pipHome(atEnd) { const P = X.pip; go(P, [{ to: () => [P.position.x, 0.3, P.position.z], rot: [0, 0, 0], dur: 0.5, up: 0 }, { to: [PIP_HOME[0], 0.12, PIP_HOME[2]], dur: 1.0, up: 0.03 }, { to: PIP_HOME, rot: PIP_ROT, dur: 0.8, up: 0, at: () => { ST.pip.at = "home"; if (atEnd) atEnd(); } }]); }
function doPipToFio(k) {
  if (isBusy()) return busyToast(); if (ST.pip.V < 0.01) return toast("La pipette est vide : prélève d'abord la solution mère.");
  const Fx = FIO[k], P = X.pip, wasIn = ST.pip.at === "flask", cap = X[k].userData.cap; look("prep"); pipUp();
  if (X.stock.userData.cap.userData.off) capOn(X.stock.userData.cap);
  if (!cap.userData.off) capOff(cap, [Fx.x + 0.045, 0.009, Fx.z + 0.05]);
  const rn = Fx.prof[Fx.prof.length - 1][1], tip = [Fx.x + rn - 0.0024, Fx.top + FIO_Y0 - 0.022, Fx.z];
  go(P, [{ to: [tip[0], tip[1] + 0.09, tip[2]], rot: [0, 0, 0], dur: wasIn ? 1.1 : 0.9, up: 0.03 }, { to: tip, rot: [0, 0, -0.03], dur: 0.7, up: 0, at: () => { ST.pDrain = { rate: 4, to: k, V0: ST.pip.V }; ST.pip.lu = r2(ST.pip.V); } }]);
}
function doPipBin() {
  if (isBusy()) return busyToast(); if (ST.pip.V < 0.01) return toast("La pipette est vide.");
  const P = X.pip; look("bin"); pipUp(); if (X.stock.userData.cap.userData.off) capOn(X.stock.userData.cap);
  go(P, [{ to: [BINP.x, 0.17, BINP.z], dur: 1.3, up: 0.05, at: () => { ST.pDrain = { rate: 2.5, to: "bin" }; } }]);
}

/* ------------------------------------------------------------ fioles : compléter au trait (pissette maintenue), homogénéiser, verser */
function startFill(k) {
  const F0 = ST.wFill; if (F0) { if (F0.k === k && !F0.back) { F0.on = true; F0.idle = 0; L.ctl.enabled = false; } else busyToast(); return; }
  if (isBusy()) return busyToast(); if (fioV(k) >= FIO[k].Vmax - 0.3) return toast("La fiole est pleine jusqu'en haut du col.");
  const w = X.wash, Fx = FIO[k], cap = X[k].userData.cap, topY = Fx.top + FIO_Y0, wp = [Fx.x, topY + 0.016 - 0.133, Fx.z + 0.137]; L.ctl.enabled = false;
  ST.wFill = { k, on: true, ready: false, back: false, idle: 0, k2: 0, short: 0, V0: fioV(k) }; look(k);
  if (!cap.userData.off) capOff(cap, [Fx.x + 0.045, 0.009, Fx.z + 0.05]);
  go(w, [{ to: [WBP.x, 0.22, WBP.z], dur: 0.6, up: 0 }, { to: [wp[0], wp[1] + 0.07, wp[2]], rot: [0, -Math.PI / 2, 0], dur: 1.0, up: 0.02 }, { to: wp, rot: [0, -Math.PI / 2, 0.45], dur: 0.6, up: 0, at: () => { if (ST.wFill) ST.wFill.ready = true; } }]);
}
function stopFill() { const F = ST.wFill; if (!F || !F.on) return; F.on = false; F.idle = 1.2; L.ctl.enabled = true; if (!F.ready) { F.short = 0.35; toast("Garde le bouton appuyé : l'eau coule tant que tu maintiens.", ""); } }
async function autoFill(k) { const Fx = FIO[k]; if (fioV(k) >= Fx.Vn - 0.02) return; startFill(k); await waitC(() => !ST.wFill || fioV(k) >= Fx.Vn - 0.012 || !ST.wFill.on); stopFill(); await waitC(() => !isBusy()); }
function doHomog(k) {
  if (isBusy()) return busyToast(); if (fioV(k) < 0.5) return toast("La fiole est vide.");
  const f = X[k], Fx = FIO[k], cap = f.userData.cap; look("prep"); if (cap.userData.off) capOn(cap);
  const up = [Fx.x, 0.27, Fx.z + 0.1], st = [{ to: up, dur: 0.8, up: 0 }];
  for (let n = 0; n < 3; n++) st.push({ to: up, rot: [Math.PI, 0, 0], dur: 0.55, up: 0 }, { to: up, rot: [0, 0, 0], dur: 0.55, up: 0 });
  st.push(Object.assign(homeOf(k), { dur: 0.8, up: 0, at: () => { ST.F[k].homog = true; log("good", "Fiole de " + Fx.Vn + " mL bouchée et retournée plusieurs fois : solution homogène.", "homog"); } }));
  go(f, st);
}
function doFioPour(k) {
  if (isBusy()) return busyToast(); const Fx = FIO[k], i = Fx.i, s = SOLS[i], V = fioV(k);
  if (V < 1) return toast("La fiole est vide : prépare d'abord la solution.");
  if (ST.probe.at === s.id) return toast("Ressors d'abord l'électrode du bécher " + s.n + ".");
  if (ST.B[i].V > 80) return toast("Le bécher " + s.n + " est plein : vide-le d'abord.");
  const f = X[k], cap = f.userData.cap, th = -2.0, len = Fx.top + FIO_Y0, P = pose(s.x - 0.012, BK_H + 0.03, BKZ, th, len); look("bk");
  if (!cap.userData.off) capOff(cap, [Fx.x + 0.045, 0.009, Fx.z + 0.05]);
  go(f, [{ to: [Fx.x, 0.2, Fx.z + 0.02], dur: 0.6, up: 0 }, { to: [P[0], P[1] + 0.03, P[2]], rot: [0, 0, -0.7], dur: 1.0, up: 0.03 }, { to: P, rot: [0, 0, th], dur: 0.6, up: 0, at: () => { ST.fPour = { k, i, left: Math.min(V, VSOL), rate: 14, V0: V }; } }]);
}
function fioBack(k) { const f = X[k]; go(f, [{ to: () => f.position.toArray(), rot: [0, 0, -0.5], dur: 0.5, up: 0 }, Object.assign(homeOf(k), { dur: 1.0, up: 0.04, at: () => capOn(f.userData.cap) })]); }
function doFioBin(k) {
  if (isBusy()) return busyToast(); if (fioV(k) < 0.05) return toast("La fiole est vide.");
  const f = X[k], Fx = FIO[k], cap = f.userData.cap, th = -2.1, len = Fx.top + FIO_Y0, P = pose(BINP.x - 0.01, 0.17, BINP.z, th, len); look("bin");
  if (!cap.userData.off) capOff(cap, [Fx.x + 0.045, 0.009, Fx.z + 0.05]);
  go(f, [{ to: [Fx.x, 0.2, Fx.z + 0.02], dur: 0.5, up: 0 }, { to: P, rot: [0, 0, -0.6], dur: 1.4, up: 0.04 }, { to: P, rot: [0, 0, th], dur: 0.5, up: 0, at: () => { ST.fPour = { k, i: -1, left: fioV(k), rate: 25, V0: fioV(k) }; } }]);
}

/* ------------------------------------------------------------ béchers */
function doBkBin(i) {
  if (isBusy()) return busyToast(); const s = SOLS[i], B = ST.B[i]; if (ST.probe.at === s.id) return toast("Ressors d'abord l'électrode du bécher.");
  if (B.V < 0.05) return toast("Le bécher est vide.");
  const b = X.bks[i], th = 2.0, P = pose(BINP.x + 0.03, 0.2, BINP.z, th, BK_H); look("bin");
  go(b, [{ to: [s.x, 0.2, BKZ], dur: 0.6, up: 0 }, { to: P, rot: [0, 0, 0.5], dur: 1.3, up: 0.03 }, { to: P, rot: [0, 0, th], dur: 0.5, up: 0, at: () => { ST.bkPour = { i, t: 1.6 }; } },
    { to: P, rot: [0, 0, th], dur: 1.7, up: 0, at: () => { ST.B[i] = { V: 0, C: 0, b: 0, dC: 0, dirty: null, inh: false, src: null }; log("info", "Bécher " + s.n + " vidé au bac et rincé. Essai nº " + ST.attempts + ".", "bin"); } },
    { to: P, rot: [0, 0, 0.4], dur: 0.5, up: 0 }, Object.assign(homeOf(s.id), { dur: 1.2, up: 0.04 })]);
}

/* ------------------------------------------------------------ électrode : déplacements, rinçage, contamination */
const PROBE_AT = { home: () => PROBE_HOME, tp4: () => [TPP.tp4.x + 0.004, 0.137, TPP.tp4.z], tp7: () => [TPP.tp7.x + 0.004, 0.137, TPP.tp7.z], rinse: () => [BINP.x, 0.25, BINP.z] };
SOLS.forEach((s) => (PROBE_AT[s.id] = () => [s.x + 0.008, 0.138, BKZ]));
const PLACE = { home: "sur sa potence", tp4: "dans le tampon pH 4,00", tp7: "dans le tampon pH 7,00", s0: "dans S0", s1: "dans S1", s2: "dans S2", air: "en mouvement" };
const WETN = { eau: "eau distillée", tp4: "tampon pH 4,00", tp7: "tampon pH 7,00", s0: "solution S0", s1: "solution S1", s2: "solution S2" };
function moveProbe(where, atEnd) {
  const c = X.probe, to = PROBE_AT[where](), from = c.position; ST.probe.at = "air";
  go(c, [{ to: [from.x, 0.34, from.z], dur: 0.6, up: 0 }, { to: [to[0], 0.34, to[2]], dur: 0.9, up: 0.02 }, { to, dur: 0.6, up: 0, at: () => { ST.probe.at = where === "rinse" ? "air" : where; if (atEnd) atEnd(); } }]);
}
function contaminate(i, from) {
  const B = ST.B[i], f = VSOL / Math.max(B.V, 10);
  if (from === "tp4") B.b += B4 * f; else if (from === "tp7") B.b += B7 * f; else { const j = SI(from); if (j >= 0) B.dC += 1e-3 * ST.B[j].C * f; }
  if (!B.dirty) B.dirty = from;
  log("bad", "Électrode plongée dans " + SOLS[i].n + " sans rinçage : des gouttes de " + WETN[from] + " passent dans le bécher.", "dirty");
}
function arriveProbe(where) {
  const prev = ST.probe.wet, i = SI(where); ST.noise = (Math.random() - 0.5) * 0.012;
  if (i >= 0 && ST.B[i].V > 0.5 && prev !== "eau" && prev !== where) contaminate(i, prev);
  if (i < 0 || ST.B[i].V > 0.5) ST.probe.wet = where;
  if (isNaN(ST.rd)) ST.rd = 6.3;
}
function doProbeTo(where) {
  if (isBusy()) return busyToast(); if (ST.probe.at === where) return toast("L'électrode y est déjà.");
  const i = SI(where);
  look(where === "tp4" || where === "tp7" ? "tp" : i >= 0 ? "bk" : "tp");
  moveProbe(where, () => {
    if (where === "home") { log("info", "Électrode rangée sur sa potence.", "probe"); return; }
    arriveProbe(where);
    if (i >= 0 && ST.B[i].V < 0.5) log("warn", "Électrode dans un bécher vide : rien à mesurer.", "dry");
    else if (i >= 0 && ST.B[i].V < VIMM) log("warn", "Électrode mal immergée : trop peu de solution dans le bécher " + SOLS[i].n + ".", "dry");
    else log("good", "Électrode plongée " + PLACE[where] + ".", where[0] === "t" ? "cal" : "probe");
    setTimeout(() => look("scr"), 450);
  });
}
function doRinse() {
  if (isBusy()) return busyToast();
  const w = X.wash, wp = [BINP.x + 0.085, 0.07, BINP.z + 0.01]; look("bin");
  moveProbe("rinse");
  go(w, [{ to: [wp[0], 0.2, wp[2]], dur: 1.0, up: 0.03 }, { to: wp, rot: [0, 0, 0.45], dur: 0.6, up: 0, at: () => { ST.rinse = { t: 1.8 }; } }, { to: wp, rot: [0, 0, 0.45], dur: 1.9, up: 0, at: () => { ST.probe.wet = "eau"; ST.rd = 6.3; log("good", "Électrode rincée à l'eau distillée au-dessus du bac.", "rinse"); } },
    { to: [wp[0], 0.2, wp[2]], rot: [0, 0, 0], dur: 0.5, up: 0 }, Object.assign(homeOf("wash"), { dur: 0.9, up: 0.03 })]);
  moveProbe("home");
}

/* ------------------------------------------------------------ pH-mètre : étalonnage, lecture notée */
function doCal() {
  if (isBusy()) return busyToast(); const a = ST.probe.at;
  if (a !== "tp4" && a !== "tp7") { ST.calBad++; log("warn", "CAL refusé : l'électrode n'est pas dans une solution tampon.", "calBad"); return toast("CAL : plonge d'abord l'électrode dans une solution tampon (pH 7,00 puis pH 4,00).", "bad"); }
  look("scr"); const k = X.calKey;
  go(k, [{ to: () => k.position.clone().add(new THREE.Vector3(0, 0, -0.003)).toArray(), dur: 0.2, up: 0 }, { to: () => k.position.clone().add(new THREE.Vector3(0, 0, 0.003)).toArray(), dur: 0.2, up: 0 }, { to: () => k.position.toArray(), dur: 1.0, up: 0, at: () => {
    if (a === "tp7") ST.cal7 = true; else ST.cal4 = true; ST.noise = 0; ST.rd = ST.tg = a === "tp7" ? 7 : 4;
    log("good", "Étalonnage sur le tampon pH " + (a === "tp7" ? "7,00" : "4,00") + " (CAL : " + calState() + ").", "cal"); toast("Étalonné sur pH " + (a === "tp7" ? "7,00" : "4,00"), "good"); } }]);
}
function noteRow() {
  if (isBusy()) return busyToast(); const i = SI(ST.probe.at);
  if (i < 0) return toast("Plonge d'abord l'électrode dans un bécher S0, S1 ou S2.", "bad");
  if (!probeImm()) return toast("Électrode mal immergée : l'affichage n'est pas valable.", "bad");
  const B = ST.B[i], ok = Math.abs(ST.rd - ST.tg) < 0.012;
  ST.rows[i] = { pH: r2(ST.rd), ok, tg: ST.tg, calE: calErr(pHtrue(i)), cal: calState(), dirty: B.dirty, ph: pHtrue(i), pure: pHpure(i), Cr: B.C, inh: B.inh, src: B.src };
  for (const k of ["h" + i, "t" + i, "q" + i].concat(i === 0 ? ["xf"] : [])) delete ST.ans[k]; ST.sel = {};
  look("scr"); log(ok ? "info" : "bad", "pH de " + SOLS[i].n + " noté : " + fmt(ST.rows[i].pH, 2) + "." + (ok ? "" : " L'affichage changeait encore."), ok ? "stab" : "early");
  toast("pH(" + SOLS[i].n + ") = " + fmt(ST.rows[i].pH, 2), ok ? "good" : "bad"); showTable(); renderTable();
}

/* ------------------------------------------------------------ menus (items { ic, t, run } ; versement maintenu : hold + start/stop, run = geste complet) */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o));
  const pipHold = () => I("⬆", "Prélever la solution mère à la pipette (maintenir)", () => autoPip(), { hold: true, start: startPip, stop: stopPip, on: () => !!(ST.pFill && ST.pFill.on), s: "V = " + fmt(ST.pip.V, 2) + " mL" });
  if (name === "stock") { I("⏬", "Verser dans le bécher S0 (maintenir)", () => autoStock(), { hold: true, start: startStock, stop: stopStock, on: () => !!(ST.sFlow && ST.sFlow.on), s: "S0 : ≈ " + Math.round(ST.B[0].V) + " mL" }); if (ST.pip.V < 11.4) pipHold(); }
  if (name === "pip") {
    if (ST.pip.V < 11.4) pipHold();
    if (ST.pip.V > 10.02) I("🎯", "Ajuster au trait de jauge (excès au bac)", doAdjust);
    if (ST.pip.V > 0.01) { I("⤵", "Verser dans la fiole jaugée 50 mL", () => doPipToFio("f50"), { s: "V = " + fmt(ST.pip.V, 2) + " mL" }); I("⤵", "Verser dans la fiole jaugée 100 mL", () => doPipToFio("f100")); I("🗑", "Vider la pipette au bac", doPipBin, { d: true }); }
  }
  if (name === "f50" || name === "f100") {
    const Fx = FIO[name], V = fioV(name), s = SOLS[Fx.i];
    I("💧", "Compléter au trait avec la pissette (maintenir)", () => autoFill(name), { hold: true, start: () => startFill(name), stop: stopFill, on: () => !!(ST.wFill && ST.wFill.on), s: V > 0 ? "ménisque : " + fmt(meniscus(name), 1) + " mm du trait" : "fiole vide" });
    if (V > 0.5) { I("🔄", "Boucher et homogénéiser (retourner)", () => doHomog(name)); I("⤵", "Verser ≈ 50 mL dans le bécher " + s.n, () => doFioPour(name)); }
    I("👁", "Observer le trait de jauge", () => look(name));
    if (V > 0.05) I("🗑", "Vider la fiole au bac (recommencer)", () => doFioBin(name), { d: true });
  }
  if (name === "wash") { I("🚿", "Rincer l'électrode (au-dessus du bac)", doRinse); for (const k of ["f50", "f100"]) I("💧", "Compléter la fiole " + FIO[k].Vn + " mL au trait (maintenir)", () => autoFill(k), { hold: true, start: () => startFill(k), stop: stopFill, on: () => !!(ST.wFill && ST.wFill.on) }); }
  const si = SI(name);
  if (si >= 0) {
    const B = ST.B[si], s = SOLS[si];
    if (B.V > 0.5) { if (ST.probe.at !== s.id) I("⬇", "Plonger l'électrode dans " + s.n, () => doProbeTo(s.id), { s: "≈ " + Math.round(B.V) + " mL" }); I("👁", "Observer les béchers", () => look("bk")); I("🗑", "Vider le bécher au bac", () => doBkBin(si), { d: true }); }
    else if (si === 0) I("⏬", "Remplir au flacon de solution mère (maintenir)", () => autoStock(), { hold: true, start: startStock, stop: stopStock, on: () => !!(ST.sFlow && ST.sFlow.on) });
    else I("ℹ", "Prépare d'abord " + s.n + " dans la fiole de " + (si === 1 ? 50 : 100) + " mL", () => { look("prep"); toast(s.n + " se prépare par dilution dans la fiole jaugée de " + (si === 1 ? 50 : 100) + " mL."); });
  }
  if (name === "tp4" || name === "tp7") I("⬇", "Plonger l'électrode dans le tampon pH " + (name === "tp7" ? "7,00" : "4,00"), () => doProbeTo(name));
  if (name === "probe") {
    for (const w of ["tp7", "tp4", "s2", "s1", "s0"]) if (ST.probe.at !== w && (w[0] === "t" || ST.B[SI(w)].V > 0.5)) I(w[0] === "t" ? "🧪" : "⬇", "Plonger " + PLACE[w], () => doProbeTo(w));
    I("🚿", "Rincer à l'eau distillée (pissette)", doRinse, { s: "mouillée de : " + WETN[ST.probe.wet] });
    if (ST.probe.at !== "home") I("⬆", "Ranger sur la potence", () => doProbeTo("home"));
  }
  if (name === "phm") {
    I("⚙", "Étalonner (CAL)", doCal, { s: "électrode " + (PLACE[ST.probe.at] || "") + " · CAL : " + calState() });
    I("👁", "Lire l'afficheur", () => look("scr"));
    if (SI(ST.probe.at) >= 0) I("📝", "Noter le pH de " + SOLS[SI(ST.probe.at)].n, noteRow, { s: phV() });
    I("📋", "Voir le tableau des mesures", () => { showTable(); $("#exao").hidden = false; });
  }
  if (name === "bin") I("🗑", "Solutions aqueuses : excès de pipette, béchers, rinçage", () => toast("Clique sur la pipette, une fiole ou un bécher pour les vider ici."));
  return items;
}
const NAMES = { stock: "Solution mère S0", pip: "Pipette jaugée 10 mL", f50: "Fiole jaugée 50 mL", f100: "Fiole jaugée 100 mL", wash: "Pissette d'eau distillée", s0: "Bécher S0", s1: "Bécher S1", s2: "Bécher S2", tp7: "Tampon pH 7,00", tp4: "Tampon pH 4,00", probe: "Électrode de pH", phm: "pH-mètre", bin: "Déchets" };
const INFO = {
  stock: "<b>Solution mère S0</b> d'acide éthanoïque, C₀ = 1,00·10⁻² mol/L. CH₃COOH cède un proton H⁺ à l'eau : il se forme des ions <b>H₃O⁺</b> (1 charge +) et <b>CH₃COO⁻</b> (1 charge −).",
  pip: "<b>Pipette jaugée 10 mL</b> avec sa poire : prélève V₀ = 10,0 mL de solution mère pour une dilution.",
  f50: "<b>Fiole jaugée 50 mL</b> : 10,0 mL de S0 complétés au trait avec de l'eau distillée donnent S1.",
  f100: "<b>Fiole jaugée 100 mL</b> : 10,0 mL de S0 complétés au trait avec de l'eau distillée donnent S2.",
  wash: "<b>Pissette d'eau distillée</b> : compléter les fioles au trait, rincer l'électrode.",
  s0: "<b>Bécher S0</b> : solution mère, pour la mesure du pH.", s1: "<b>Bécher S1</b> : solution diluée de la fiole de 50 mL.", s2: "<b>Bécher S2</b> : solution diluée de la fiole de 100 mL.",
  tp7: "<b>Solution tampon pH 7,00</b> : son pH reste fixe ; sert au premier point d'étalonnage.", tp4: "<b>Solution tampon pH 4,00</b> : second point d'étalonnage, proche du pH des solutions étudiées.",
  probe: "<b>Électrode de pH combinée</b> : bulbe de verre sensible aux ions H₃O⁺ ; à rincer entre deux solutions et à immerger entièrement.",
  phm: "<b>pH-mètre</b> : affiche le pH (25 °C) ; CAL étalonne avec un tampon ; on note le pH quand l'affichage est stable.",
  bin: "<b>Bidon de récupération</b> : solutions aqueuses.",
};
const HELP_KEY = { stock: 0, pip: 1, f50: 2, f100: 3, wash: 4, s0: 5, s1: 5, s2: 5, tp7: 6, tp4: 6, probe: 7, phm: 8, bin: 9 };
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
    if (it.hold) { const st = it.start, sp = it.stop, on = it.on || (() => false); b.addEventListener("pointerdown", (e) => { e.preventDefault(); stepFollow(name); st(); }); const stop = () => { if (on()) { sp(); closeMenu(); } }; b.addEventListener("pointerup", stop); b.addEventListener("pointerleave", stop); b.addEventListener("pointercancel", stop); }
    else b.onclick = () => { closeMenu(); stepFollow(name); it.run(); };
    m.append(b);
  }
  m.hidden = false; const r = m.getBoundingClientRect(); m.style.left = clamp(x + 12, 8, window.innerWidth - r.width - 8) + "px"; m.style.top = clamp(y - 20, 8, window.innerHeight - r.height - 8) + "px";
}
function onClick(name, x, y) { /*resultat-clic*/ if (name && ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && camFocus !== RESVIEW[name]) { focusTool(name); return; } /* expérience finie : 1er clic = résultat légendé, 2e clic = menu */ if (!name) return; focusTool(name); openMenu(name, x || window.innerWidth / 2, y || window.innerHeight / 2); }

/* ------------------------------------------------------------ rendu, caméra, souris */
const L = {};
/* ------------------------------------------------------------ rendu à la demande (performance)
   L'image n'est redessinée que si quelque chose a changé à l'écran : caméra, taille de la fenêtre, position ou visibilité
   d'un objet, couleur, opacité ou texture d'un matériau (afficheurs, liquides), géométrie modifiée (filets).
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
  const cam = new THREE.PerspectiveCamera(40, 1.6, 0.02, 40); cam.position.set(0.0, BENCH + 0.9, 1.7);
  const ctl = new THREE.OrbitControls(cam, R.domElement); Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, minDistance: 0.12, maxDistance: 2.8, maxPolarAngle: Math.PI * 0.48, enablePan: true, screenSpacePanning: true, panSpeed: 0.5, rotateSpeed: 0.6 }); ctl.target.set(0, BENCH + 0.15, -0.15);
  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x6f6b66, 0.55));
  const sun = new THREE.DirectionalLight(0xfff3e4, 1.25); sun.position.set(1.8, 4.4, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.2, bottom: -1.2, near: 1, far: 9 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.012; sun.shadow.radius = 4; sun.target.position.set(0, BENCH, -0.2); scene.add(sun, sun.target);
  const back = new THREE.DirectionalLight(0xdbe7ff, 0.35); back.position.set(0, 2.6, -3); scene.add(back);
  initMats(); buildRoom(scene); const g = new THREE.Group(); g.position.set(0, BENCH, 0); scene.add(g); buildBench(g); linColors(scene); g.updateMatrixWorld(true);
  Object.assign(L, { R, scene, cam, ctl, el, g, tw: null, ray: new THREE.Raycaster(), ptr: new THREE.Vector2() });
  const fit = () => { R.setSize(window.innerWidth, window.innerHeight, false); cam.aspect = window.innerWidth / window.innerHeight; cam.updateProjectionMatrix(); }; window.addEventListener("resize", fit); fit();
  let down = null; const pick = (ev) => { L.ptr.set((ev.clientX / window.innerWidth) * 2 - 1, -(ev.clientY / window.innerHeight) * 2 + 1); L.ray.setFromCamera(L.ptr, cam); for (const h of L.ray.intersectObjects(g.children, true)) { let o = h.object, vis = true; while (o) { if (o.visible === false) { vis = false; break; } o = o.parent; } if (!vis) continue; if (h.object.userData.tool) return h.object.userData.tool; } return null; };
  L.pick = pick;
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

/* ------------------------------------------------------------ boucle : versements, électrode, afficheurs */
const pipH = (V) => (V <= 1 ? 0.003 + 0.077 * V : V <= 9 ? 0.08 + (0.06 * (V - 1)) / 8 : Math.min(0.25, 0.14 + 0.025 * (V - 9)));
function addToBk(i, dV, C, inh) { const B = ST.B[i]; B.C = B.V + dV > 0 ? (B.C * B.V + C * dV) / (B.V + dV) : C; B.V += dV; if (inh) B.inh = true; }
function tick(dt) {
  /*maj-positions*/ L.g.updateMatrixWorld(); // positions à jour pour les filets, même sans nouvelle image
  /*legende-tick*/ try { legendTick(); } catch (e) { console.error(e); }
  /*liquide-vif*/ if (window.__LIQS) { for (const m of window.__LIQS) m.emissive.copy(m.color).multiplyScalar(0.45); if (!window.__liqRO) { window.__liqRO = 1; L.scene.traverse((o) => { if (o.material && window.__LIQS.includes(o.material) && o.renderOrder < 3.5) o.renderOrder = 3.5; }); } }
  if ($("#overlay").hidden === false) return;
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt);
  /*camera-suivi*/ if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q[0] && ST.q[0].obj && !L.tw && !CAM_FIX.has(camFocus)) { const wp = new THREE.Vector3(); ST.q[0].obj.getWorldPosition(wp); wp.y -= 0.03; const d = wp.sub(L.ctl.target).multiplyScalar(Math.min(1, dt * 3)); L.ctl.target.add(d); L.cam.position.add(d); } if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); } // fin du geste : la caméra revient sur la vue de l'action en cours
  const fast = window.__fast ? 20 : 1; let arcOn = false;
  // versement maintenu : solution mère → bécher S0
  if (ST.sFlow) { const F = ST.sFlow, b = X.stock, pour = F.ready && (F.on || F.short > 0);
    if (!F.on && F.short > 0) F.short -= dt;
    if (pour) { F.k = Math.min(1, F.k + dt * 2.2); const room = 92 - ST.B[0].V; if (room <= 0) { F.on = false; F.short = 0; F.idle = 0.6; L.ctl.enabled = true; toast("Le bécher S0 est plein."); } else { const dv = Math.min(room, 20 * fast * F.k * dt * (0.9 + Math.random() * 0.2)); addToBk(0, dv, C0); ST.stockOut = (ST.stockOut || 0) + dv; } /*moins-effort : ≈ 2,5 s pour 50 mL ; realisme : le flacon baisse*/
      arcPour(X.arc, gpos(b, [0, 0.19, 0]), bkSurf(0, -0.004), 0.0022 + 0.0014 * F.k, 0.12); arcOn = true; }
    else F.k = 0;
    if (!F.on && !(F.short > 0) && F.ready && !F.back) { F.idle -= dt; if (F.idle <= 0 && !ST.q.length) { F.back = true; X.stockNeck.visible = false; if (ST.B[0].V - F.V0 > 0.3) log(ST.B[0].V >= VIMM ? "good" : "warn", "Solution mère versée dans le bécher S0 : ≈ " + Math.round(ST.B[0].V) + " mL." + (ST.B[0].V < VIMM ? " Trop peu pour immerger l'électrode." : ""), ST.B[0].V >= VIMM ? "pourS0" : "dry");
      go(b, [{ to: () => [STOCKP.x, 0.3, BKZ - 0.02], rot: [0, 0, 0], dur: 0.7, up: 0 }, Object.assign(homeOf("stock"), { dur: 0.9, up: 0.03, at: () => { ST.sFlow = null; capOn(b.userData.cap); } })]); } }
    if (!F.on && !F.ready && !ST.q.length) { F.ready = true; F.idle = 0; }
  }
  // versement maintenu : la pipette prélève la solution mère
  if (ST.pFill) { const F = ST.pFill, pour = F.ready && (F.on || F.short > 0);
    if (!F.on && F.short > 0) F.short -= dt;
    if (pour) { F.k = Math.min(1, F.k + dt * 3); { const v0 = ST.pip.V; ST.pip.V = Math.min(11.5, ST.pip.V + 6 * fast * F.k * dt * (0.92 + Math.random() * 0.16)); ST.stockOut = (ST.stockOut || 0) + ST.pip.V - v0; } /*moins-effort : ≈ 2 s pour remplir la pipette*/ if (ST.pip.V >= 11.5) { F.on = false; F.short = 0; L.ctl.enabled = true; } }
    if (!F.on && !(F.short > 0) && F.ready) { F.idle -= dt; if (F.idle <= 0) { ST.pFill = null; log("info", "Pipette : " + fmt(ST.pip.V, 2) + " mL de solution mère prélevés.", "pip"); } }
    if (!F.on && !F.ready && !ST.q.length) F.ready = true;
  }
  // pipette qui se vide (pointe contre la paroi du col de la fiole, ou au bac)
  if (ST.pDrain) { const P = ST.pDrain, dV = Math.min(ST.pip.V, P.rate * dt * fast); ST.pip.V -= dV;
    if (P.to !== "bin") { ST.F[P.to].Va += dV; ST.F[P.to].homog = false; }
    arcPour(X.arc, gpos(X.pip, [0, 0.001, 0]), P.to === "bin" ? new THREE.Vector3(BINP.x, 0.06, BINP.z) : fioSurf(P.to), 0.0011, 0.05); arcOn = true;
    if (ST.pip.V <= 1e-5) { ST.pip.V = 0; ST.pDrain = null;
      if (P.to !== "bin") { const F = ST.F[P.to], bad = Math.abs(P.V0 - VPIP) > 0.03; F.adds.push(P.V0); log(bad ? "warn" : "good", fmt(P.V0, 2) + " mL de solution mère versés dans la fiole de " + FIO[P.to].Vn + " mL" + (F.adds.length > 1 ? " (prélèvement nº " + F.adds.length + " dans cette fiole)" : "") + ".", bad || F.adds.length > 1 ? "pipVol" : "dil"); }
      else log("info", "Pipette vidée au bac.", "bin");
      pipHome(); } }
  // pissette : compléter une fiole au trait
  if (ST.wFill) { const F = ST.wFill, k = F.k, Fx = FIO[k], pour = F.ready && (F.on || F.short > 0);
    if (!F.on && F.short > 0) F.short -= dt;
    if (pour) { F.k2 = Math.min(1, F.k2 + dt * 3); const V = fioV(k), room = Fx.Vmax - V; if (room <= 0) { F.on = false; F.short = 0; L.ctl.enabled = true; toast("La fiole est pleine jusqu'en haut du col."); }
      else { const rate = V < Fx.Vn - 6 ? 30 * fast : V < Fx.Vn - 0.8 ? 6 * fast : 0.2; /*moins-effort : gros du remplissage rapide, puis goutte à goutte près du trait*/ ST.F[k].Vw += Math.min(room, rate * F.k2 * dt * (0.85 + Math.random() * 0.3)); ST.F[k].homog = false; }
      arcPour(X.arcW, gpos(X.wash, [-0.062, 0.178, 0]), fioSurf(k), fioV(k) < Fx.Vn - 0.8 ? 0.0016 : 0.0009, 0.25); }
    else { X.arcW.visible = false; F.k2 = 0; }
    if (!F.on && !(F.short > 0) && F.ready && !F.back) { F.idle -= dt; if (F.idle <= 0 && !ST.q.length) { F.back = true; X.arcW.visible = false; const mm = meniscus(k), ok = Math.abs(fioV(k) - Fx.Vn) <= Fx.tol;
      if (fioV(k) - F.V0 > 0.005) log(ok ? "good" : mm > 0 ? "bad" : "info", "Fiole de " + Fx.Vn + " mL : ménisque " + (ok ? "sur le trait de jauge" : Math.abs(mm) < 0.05 ? "sur le trait" : fmt(Math.abs(mm), 1) + " mm " + (mm > 0 ? "au-dessus du trait" : "sous le trait")) + ".", ok ? "trait" : mm > 0 ? "traitBad" : "trait");
      const w = X.wash; go(w, [{ to: () => [w.position.x, w.position.y + 0.07, w.position.z], rot: [0, -Math.PI / 2, 0], dur: 0.5, up: 0 }, Object.assign(homeOf("wash"), { dur: 1.0, up: 0.03, at: () => { ST.wFill = null; } })]); } }
    if (!F.on && !F.ready && !ST.q.length) { F.ready = true; F.idle = 0; }
  }
  // fiole qui se vide dans son bécher (ou au bac)
  if (ST.fPour) { const P = ST.fPour, k = P.k, F = ST.F[k], V = fioV(k), dV = Math.min(P.left, V, P.rate * dt * fast);
    if (P.i >= 0 && !P.src) P.src = ST.B[P.i].src = { Va: F.Va, V: V, homog: F.homog, adds: F.adds.slice() };
    if (P.i >= 0) addToBk(P.i, dV, fioC(k) * (F.homog ? 1 : 0.82), !F.homog);
    if (V > 0) { const r = (V - dV) / V; F.Va *= r; F.Vw *= r; } P.left -= dV;
    arcPour(X.arc, gpos(X[k], [0, FIO[k].top + FIO_Y0, 0]), P.i >= 0 ? bkSurf(P.i, -0.012) : new THREE.Vector3(BINP.x, 0.06, BINP.z), 0.0028, 0.1); arcOn = true;
    if (P.left <= 1e-4 || fioV(k) <= 1e-4) { ST.fPour = null;
      if (P.i >= 0) { const s = SOLS[P.i]; log(F.homog ? "good" : "bad", "Solution de la fiole de " + FIO[k].Vn + " mL versée dans le bécher " + s.n + " : ≈ " + Math.round(ST.B[P.i].V) + " mL." + (F.homog ? "" : " La fiole n'avait pas été homogénéisée."), F.homog ? "pourBk" : "noHomog"); }
      else { Object.assign(F, { Va: 0, Vw: 0, homog: false, adds: [] }); log("info", "Fiole de " + FIO[k].Vn + " mL vidée au bac et rincée.", "bin"); }
      fioBack(k); } }
  // bécher vidé au bac
  if (ST.bkPour) { const P = ST.bkPour; P.t -= dt; const b = X.bks[P.i]; if (P.t > 0) { arcPour(X.arc, gpos(b, [-BK_RI - 0.002, BK_H, 0]), new THREE.Vector3(BINP.x, 0.06, BINP.z), 0.0035, 0.1); arcOn = true; } else ST.bkPour = null; }
  if (!arcOn) X.arc.visible = false;
  // jet de la pissette sur l'électrode ; gouttes de la pipette au bac
  if (ST.rinse) { ST.rinse.t -= dt; arcPour(X.arcW, gpos(X.wash, [-0.062, 0.178, 0]), gpos(X.probe, [0, -0.105, 0]), 0.0013, 0.35); if (ST.rinse.t <= 0) { ST.rinse = null; X.arcW.visible = false; } }
  else if (!ST.wFill) X.arcW.visible = false;
  if (ST.dropT) { const D = ST.dropT; D.t += dt; const ph = D.t / 0.45, i = Math.floor(ph), f = ph - i; if (i < D.n) { const a = gpos(X.pip, [0, 0.001, 0]); X.drop.visible = true; X.drop.position.set(a.x, lerp(a.y, 0.06, Math.min(1, f * 1.4)), a.z); } else { X.drop.visible = false; ST.dropT = null; } }
  // électrode : l'affichage tend vers le pH de la solution (temps de réponse), « Err » si mal immergée
  if (inLiquid()) {
    if (!probeImm()) { X.lcdPH.set("Err", ""); ST.tg = NaN; }
    else { const a = ST.probe.at, p = liqPH(a), tau = a[0] === "t" ? 1.2 : a === "s0" ? 1.6 : a === "s1" ? 2.0 : 2.4; ST.tg = p + calErr(p) + ST.noise; if (isNaN(ST.rd)) ST.rd = 6.3; ST.rd += (ST.tg - ST.rd) * (1 - Math.exp(-dt / tau)); X.lcdPH.set(fmt(ST.rd, 2), "pH"); }
  } else { X.lcdPH.set("----", "pH"); ST.tg = NaN; }
  X.lcdCal.set("CAL : " + calState(), "25,0 °C");
  // aspect : liquides des béchers, fioles, pipette, câble
  SOLS.forEach((s, i) => { const b = X.bks[i], lq = b.userData.liq, V = ST.B[i].V, tl = Math.abs(b.rotation.z);
    if (tl < 0.4) { lq.visible = V > 0.05; lq.rotation.set(0, 0, 0); lq.scale.set(1, Math.max(1e-4, hBk(V)), 1); lq.position.set(0, 0.004 + hBk(V) / 2, 0); }
    else { const f = ST.bkPour && ST.bkPour.i === i ? Math.max(0, ST.bkPour.t / 1.6) : V > 0.05 ? 1 : 0, hh = 0.012 * f; lq.visible = f > 0.02; lq.rotation.set(0, 0, -b.rotation.z); lq.scale.set(0.4, Math.max(1e-4, hh), 0.6); lq.position.set(-BK_RI + 0.009, BK_H - 0.012, 0); } });
  for (const k in FIO) { const f = X[k], lq = X[k + "Liq"], fl = X[k + "Flq"], V = fioV(k), tilt = Math.abs(f.rotation.z) > 0.4;
    if (!tilt) { fl.visible = false; lq.visible = V > 0.03; if (lq.visible && Math.abs(lq.userData.V - V) > 0.004) { lq.userData.V = V; if (lq.geometry) lq.geometry.dispose(); lq.geometry = fioLiqGeo(k, V); } }
    else { lq.visible = false; const fr = Math.min(1, V / FIO[k].Vn), hh = 0.004 + 0.03 * fr; fl.visible = V > 0.03; fl.rotation.set(0, 0, -f.rotation.z); fl.scale.set(0.5 + 0.9 * fr, hh, 0.5 + 0.9 * fr); fl.position.set(0.006, FIO[k].prof[3][0] + 0.012, 0); } }
  /*realisme*/ { const sl = X.stockLiq, h = Math.max(0.03, 0.12 - (ST.stockOut || 0) * 0.000215); sl.scale.y = h / 0.12; sl.position.y = 0.005 + h / 2; } // le flacon de S0 baisse quand on y prélève (≈ 0,2 mm par mL)
  { const h = pipH(ST.pip.V); X.pipLiq.visible = ST.pip.V > 0.002; for (const c of X.pipPieces) { const [y0, y1] = c.userData.y, top = Math.min(y1, h); c.visible = top > y0 + 1e-4; if (c.visible) { c.scale.set(1, top - y0, 1); c.position.set(0, (y0 + top) / 2, 0); } } }
  { const c = X.probe.position, key = c.x.toFixed(4) + c.y.toFixed(4) + c.z.toFixed(4); if (key !== X.cableKey) { X.cableKey = key; const a = gpos(X.probe, [0, 0.094, 0]), z = gpos(X.phm, [0, 0.03, -0.066]), m1 = a.clone().lerp(z, 0.3), m2 = z.clone().add(new THREE.Vector3(0.02, 0.07, -0.06)); m1.y = Math.max(a.y + 0.04, 0.12); if (X.cable.geometry) X.cable.geometry.dispose(); X.cable.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m1, m2, z]), 40, 0.0018, 8, false); } }
  updGuide();
}
function placeLabels(now) {
  const box = $("#labels"), g = ST.cur, overlayUp = $("#overlay").hidden === false, showMain = g && ST.guide && !ST.demo && !overlayUp;
  const proj = (v) => { v.project(L.cam); return v.z > 1 ? null : [((v.x + 1) / 2) * window.innerWidth, ((1 - v.y) / 2) * window.innerHeight]; };
  if (!showMain) box.innerHTML = "";
  else {
    if (!box.firstChild) box.innerHTML = '<div class="ring"></div><div class="chip"><span class="k"></span> <span class="v"></span></div>';
    const [ring, chip] = box.children, t = TOOLS[g.on], v = t ? t.anchor.clone() : null; if (t) t.obj.localToWorld(v); const p = v ? proj(v) : null;
    if (!p) ring.style.display = chip.style.display = "none";
    else { ring.style.display = chip.style.display = ""; ring.style.left = chip.style.left = p[0] + "px"; ring.style.top = chip.style.top = p[1] + "px"; chip.querySelector(".k").textContent = g.k; chip.querySelector(".v").textContent = g.v ? "· " + g.v : ""; }
  }
  // repère du niveau lu : pipette, ménisque d'une fiole, volume du bécher S0
  let lv = $("#lvl"); if (!lv) { lv = document.createElement("div"); lv.id = "lvl"; lv.className = "chip lvl"; box.after(lv); }
  let p = null, txt = "";
  const fk = ST.wFill ? ST.wFill.k : FIO[camFocus] ? camFocus : null;
  if (!overlayUp && fk && Math.abs(X[fk].rotation.z) < 0.3 && Math.abs(X[fk].rotation.x) < 0.3) { const mm = meniscus(fk), ok = Math.abs(fioV(fk) - FIO[fk].Vn) <= FIO[fk].tol; p = proj(X[fk].localToWorld(new THREE.Vector3(FIO[fk].prof[FIO[fk].prof.length - 1][1] + 0.004, Math.min(fioH(fk, fioV(fk)), FIO[fk].top), 0)));
    txt = '<span class="k">Ménisque</span> ' + (fioV(fk) < 0.03 ? "fiole vide" : ok ? "sur le trait" : fmt(Math.abs(mm), 1) + " mm " + (mm > 0 ? "au-dessus du trait !" : "sous le trait")); }
  if (!overlayUp && (ST.pFill || (ST.pip.V > 0 && ST.pip.at !== "home" && !ST.pDrain))) { p = proj(X.pip.localToWorld(new THREE.Vector3(0.008, pipH(ST.pip.V), 0))); txt = '<span class="k">Pipette</span> ' + fmt(ST.pip.V, 2) + " mL" + (Math.abs(ST.pip.V - VPIP) <= 0.02 ? " · au trait" : ST.pip.V > VPIP ? " · au-dessus du trait" : ""); }
  if (!overlayUp && ST.sFlow) { p = proj(X.bks[0].localToWorld(new THREE.Vector3(BK_RI + 0.004, 0.004 + hBk(ST.B[0].V), 0))); txt = '<span class="k">Bécher S0</span> ≈ ' + Math.round(ST.B[0].V) + " mL"; }
  if (p) { lv.hidden = false; lv.style.left = p[0] + "px"; lv.style.top = p[1] + "px"; lv.innerHTML = txt; } else lv.hidden = true;
}
function openPanel() {
  const rows = [["Étalonnage du pH-mètre", ST.cal7 && ST.cal4 ? "tampons 7,00 et 4,00" : ST.cal7 ? "tampon 7,00 seulement" : ST.cal4 ? "tampon 4,00 seulement" : "non étalonné"], ["Électrode", PLACE[ST.probe.at] + " · mouillée de " + WETN[ST.probe.wet]],
    ["Pipette", fmt(ST.pip.V, 2) + " mL"], ...["f50", "f100"].map((k) => ["Fiole " + FIO[k].Vn + " mL", fioV(k) > 0.01 ? fmt(ST.F[k].Va, 2) + " mL de S0 + " + fmt(ST.F[k].Vw, 2) + " mL d'eau" + (ST.F[k].homog ? " · homogène" : "") : "vide"]),
    ...SOLS.map((s, i) => ["Bécher " + s.n, ST.B[i].V > 0.05 ? "≈ " + Math.round(ST.B[i].V) + " mL · C réelle = " + e3(ST.B[i].C, 3) + "·10⁻³ mol/L" + (ST.B[i].dirty ? " · pollué (" + WETN[ST.B[i].dirty] + ")" : "") : "vide"]), ["Essai nº", String(ST.attempts)]];
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}

/* ------------------------------------------------------------ tableau : pH notés, calculs de l'élève */
const numIn = (txt) => { const v = String(txt).replace(/\s/g, "").replace(",", "."); return /^[-+]?\d*\.?\d+$/.test(v) ? parseFloat(v) : NaN; };
const hOf = (i) => (ST.rows[i] ? Math.pow(10, -ST.rows[i].pH) : null); // mol/L
const hR = (h) => r2(h * 1e4) * 1e-4;
function want(k) {
  if (k === "c1") return 2.0; if (k === "c2") return 1.0;
  if (k === "xm") return C0 * VSOL * 1e-3 * 1e5;
  if (k === "xf") { const h = hOf(0); return h == null ? null : [h * VSOL * 1e-3 * 1e5, hR(h) * VSOL * 1e-3 * 1e5]; }
  const t = k[0], i = +k.slice(1), h = hOf(i); if (h == null) return null; const C = SOLS[i].Cn, hr = hR(h);
  if (t === "h") return h * 1e4;
  if (t === "t") return [(100 * h) / C, (100 * hr) / C];
  if (t === "q") return [((h * h) / (C - h)) * 1e5, ((hr * hr) / (C - hr)) * 1e5];
  return null;
}
const near = (v, w) => (Array.isArray(w) ? w : [w]).some((q) => Math.abs(v - q) <= 0.011);
const LBL = (k) => ({ c1: "C₁ (S1)", c2: "C₂ (S2)", xm: "x_max (S0)", xf: "x_f (S0)" }[k] || { h: "[H₃O⁺]éq", t: "τ", q: "Qr,éq" }[k[0]] + " de " + SOLS[+k.slice(1)].n);
const WHYK = (k) => ({ c: "dil", x: "xf", h: "h", t: "tau", q: "qr" }[k[0]]);
function check(k, txt) {
  const w = want(k), v = numIn(txt);
  if (w == null) { toast("Il manque la mesure du pH de cette solution.", "bad"); return false; }
  if (isNaN(v)) { toast("Écris un nombre, par exemple 4,07.", "bad"); return false; }
  const nm = LBL(k);
  if (near(v, w)) { ST.ans[k] = v; log("good", nm + " = " + fmt(v, 2) + ". Bravo !", WHYK(k)); toast("Bravo ! " + nm + " = " + fmt(v, 2), "good"); renderTable(); return true; }
  ST.miss[k] = (ST.miss[k] || 0) + 1; let msg = "Résultat faux, refusé : recalcule (2 chiffres après la virgule).", why = WHYK(k);
  const i = +k.slice(1), h = k[0] === "x" ? hOf(0) : hOf(i), C = k[0] === "x" ? C0 : SOLS[i] && SOLS[i].Cn;
  if ((k === "xf" && near(v, want("xm"))) || (k === "xm" && h != null && near(v, want("xf"))) || (k[0] === "t" && h != null && near(v, (C / h) * 100 / 100) && v > 1.5)) { ST.err.xfxm++; msg = "Refusé : tu confonds x_f et x_max (x_max = C·V, x_f = [H₃O⁺]éq·V, τ = x_f/x_max ≤ 1)."; why = "xfxm"; }
  else if (k[0] === "t" && h != null && near(v, [h / C, hR(h) / C])) { ST.err.pct++; msg = "Refusé : τ est demandé en % (multiplie par 100)."; }
  else if (k[0] === "q" && h != null && (near(v, [((h * h) / C) * 1e5, ((hR(h) * hR(h)) / C) * 1e5]) || Math.abs(v) < 0.005)) { ST.err.qri++; msg = "Refusé : à l'équilibre, [CH₃COOH]éq = C − [H₃O⁺]éq, pas C (et Qr,i = 0 n'est pas Qr,éq)."; why = "qri"; }
  log("warn", nm + " refusé : " + String(txt).trim() + ".", why); toast(msg, "bad"); return false;
}
const SELS = { tot: { q: "La transformation est :", o: [["lim", "limitée (τ < 1)"], ["tot", "totale (τ = 1)"]], good: "lim" }, dil: { q: "Quand C diminue (dilution), τ :", o: [["dim", "diminue"], ["cst", "ne change pas"], ["aug", "augmente"]], good: "aug" }, K: { q: "Qr,éq dépend-il de C (état initial) ?", o: [["oui", "oui, il varie avec C"], ["non", "non : même valeur K à 25 °C"]], good: "non" } };
function checkSel(k, v) {
  const S = SELS[k], lab = S.o.find((o) => o[0] === v)[1];
  if (v === S.good) { ST.sel[k] = v; log("good", S.q + " " + lab + ". Bravo !", k === "tot" ? "tau" : "K"); toast("Bravo !", "good"); }
  else { ST.miss["s" + k] = (ST.miss["s" + k] || 0) + 1; log("warn", "Réponse refusée : « " + lab + " ».", k === "tot" ? "tau" : "K"); toast(k === "tot" ? "Refusé : compare tes valeurs de τ à 100 %." : k === "dil" ? "Refusé : compare τ pour S0, S1 et S2." : "Refusé : compare les trois valeurs de Qr,éq.", "bad"); }
  renderTable();
}
function renderTable() {
  const box = $("#tbl"); if (!box || !ST.rows) return;
  const a = document.activeElement, keep = a && a.tagName === "INPUT" && box.contains(a) ? { k: a.dataset.k, v: a.value } : null;
  const inp = (k, ph) => ST.ans[k] != null ? `<td class="ok">${fmt(ST.ans[k], 2)}<small>✓ Bravo !</small></td>` : want(k) == null ? '<td class="na">—</td>' : `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-k="${k}" placeholder="${ph}"><button type="button" data-k="${k}" title="Valider">✓</button></td>`;
  const rows = SOLS.map((s, i) => { const r = ST.rows[i];
    return `<tr><td class="au"><b>${s.n}</b></td>${i === 0 ? '<td class="au">10,0</td>' : inp("c" + i, "C₀·V₀/V_f")}<td class="au">${r ? fmt(r.pH, 2) : "…"}</td>${inp("h" + i, "10^(−pH)")}${inp("t" + i, "%")}${inp("q" + i, "10⁻⁵")}</tr>`; }).join("");
  const sel = (k) => { const S = SELS[k], cur = ST.sel[k]; return `<p class="cq">${S.q} ${cur ? `<b style="color:var(--good)">${S.o.find((o) => o[0] === cur)[1]} ✓</b>` : `<select data-s="${k}"><option value="">choisis…</option>${S.o.map((o) => `<option value="${o[0]}">${o[1]}</option>`).join("")}</select>`}</p>`; };
  const allQ = SOLS.every((s, i) => ST.ans["q" + i] != null);
  box.innerHTML = `<table class="mt st eq"><tr><th>Sol.</th><th class="c">C<br>(10⁻³ mol/L)</th><th>pH</th><th class="c">[H₃O⁺]éq<br>(10⁻⁴ mol/L)</th><th class="c">τ<br>(%)</th><th class="c">Qr,éq<br>(10⁻⁵)</th></tr>${rows}</table>
  <table class="mt st eq2"><tr><td colspan="2"><b>S0, pour V = 50,0 mL</b> (tableau d'avancement)</td></tr><tr><td class="c">x_max = C·V (10⁻⁵ mol)</td>${inp("xm", "10⁻⁵ mol")}</tr><tr><td class="c">x_f = [H₃O⁺]éq·V (10⁻⁵ mol)</td>${inp("xf", "10⁻⁵ mol")}</tr></table>
  ${allQ ? sel("tot") + sel("dil") + sel("K") : '<p class="cq" style="opacity:.75">Conclusions : après les trois Qr,éq.</p>'}`;
  box.querySelectorAll("select[data-s]").forEach((s) => (s.onchange = () => s.value && checkSel(s.dataset.s, s.value)));
  box.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") submit(i); }));
  box.querySelectorAll("td.in button").forEach((b) => (b.onclick = () => submit(b.previousElementSibling)));
  if (keep) { const i = box.querySelector(`input[data-k="${keep.k}"]`); if (i) { i.value = keep.v; i.focus(); } }
}
function submit(i) { const k = i.dataset.k; if (!i.value.trim()) return; if (!check(k, i.value)) { i.value = ""; const td = i.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; i.focus(); } }
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }

/* ------------------------------------------------------------ bilan */
function evaluate() { /*fini*/
  if (!ST.rows.some(Boolean)) { toast("Mesure d'abord le pH d'au moins une solution.", "bad"); return; }
  ST.fini = true; setTimeout(() => toast("Expérience finie : clique sur un bécher ou sur le pH-mètre pour voir le résultat légendé.", "good"), 1200);
  const pts = [], calc = [];
  ST.rows.forEach((r, i) => { if (!r) return; const n = SOLS[i].n;
    if (r.cal === "—") pts.push(n + " : pH-mètre non étalonné, le pH lu est faux de " + fmt(Math.abs(r.calE), 2) + " unité (pH réel " + fmt(r.ph, 2) + ").");
    else if (r.cal !== "7·4" && Math.abs(r.calE) >= 0.005) pts.push(n + " : étalonnage avec le seul tampon " + r.cal + ",00, la pente n'est pas réglée : pH faux de " + fmt(Math.abs(r.calE), 2) + ".");
    else if (r.cal !== "7·4") pts.push(n + " : étalonnage avec un seul tampon (" + r.cal + ",00) ; ici l'erreur reste faible car ce tampon est proche du pH mesuré, mais il faut les deux.");
    if (r.dirty) pts.push(n + " : électrode non rincée (gouttes de " + WETN[r.dirty] + ") : pH réel de la solution " + fmt(r.ph, 2) + " au lieu de " + fmt(r.pure, 2) + ".");
    if (!r.ok) pts.push(n + " : pH noté (" + fmt(r.pH, 2) + ") avant la stabilisation de l'affichage, qui allait vers " + fmt(r.tg, 2) + ".");
    if (r.inh) pts.push(n + " : fiole non homogénéisée, la solution versée était plus diluée que prévu.");
    if (r.src && i > 0) { const Fx = FIO[SOLS[i].f]; if (r.src.adds.length !== 1 || Math.abs(r.src.Va - VPIP) > 0.03) pts.push(n + " : " + fmt(r.src.Va, 2) + " mL de solution mère dans la fiole au lieu de 10,00 mL" + (r.src.adds.length > 1 ? " (" + r.src.adds.length + " prélèvements)" : "") + "."); if (Math.abs(r.src.V - Fx.Vn) > Fx.tol) pts.push(n + " : fiole remplie à " + fmt(r.src.V, 2) + " mL au lieu de " + Fx.Vn + " mL (ménisque " + (r.src.V > Fx.Vn ? "au-dessus" : "en dessous") + " du trait)."); }
    if (Math.abs(r.Cr / SOLS[i].Cn - 1) > 0.01) pts.push(n + " : concentration réelle " + e3(r.Cr, 3) + "·10⁻³ mol/L au lieu de " + e3(SOLS[i].Cn, 2) + "·10⁻³ mol/L : τ et Qr,éq calculés avec la concentration prévue sont faux."); });
  if (ST.calBad) pts.push("CAL appuyé " + ST.calBad + " fois hors d'une solution tampon (refusé par l'appareil).");
  SOLS.forEach((s, i) => { if (!ST.rows[i]) calc.push("pH de " + s.n + " non mesuré."); });
  for (const k of ["c1", "c2", "xm", "xf", "h0", "h1", "h2", "t0", "t1", "t2", "q0", "q1", "q2"]) if (ST.ans[k] == null && want(k) != null) calc.push(LBL(k) + " à calculer.");
  for (const k in SELS) if (!ST.sel[k]) calc.push("Conclusion à choisir : « " + SELS[k].q + " »");
  if (ST.err.xfxm) calc.push("Confusion x_f / x_max (" + ST.err.xfxm + " fois) : x_max = C·V, x_f = [H₃O⁺]éq·V.");
  if (ST.err.qri) calc.push("Qr calculé avec les concentrations initiales (" + ST.err.qri + " fois) : [CH₃COOH]éq = C − [H₃O⁺]éq.");
  const nm = Object.values(ST.miss).reduce((a, b) => a + b, 0); if (nm) calc.push(nm + " réponse(s) refusée(s) avant la bonne.");
  const ok = !pts.length, o = $("#overlay"); o.hidden = false;
  const tr = SOLS.map((s, i) => { const r = ST.rows[i]; if (!r) return `<tr><td>${s.n}</td><td>${e3(s.Cn, 2)}</td><td colspan="4">non mesuré</td></tr>`; const h = hOf(i), C = s.Cn;
    return `<tr><td>${s.n}</td><td>${e3(s.Cn, 2)} (réelle ${e3(r.Cr, 3)})</td><td>${fmt(r.pH, 2)} (réel ${fmt(r.pure, 2)})</td><td>${fmt((100 * h) / C, 1)} % (réel ${fmt(100 * Math.pow(10, -pHof(r.Cr, 0)) / r.Cr, 1)} %)</td><td>${fmt(((h * h) / (C - h)) * 1e5, 2)}</td></tr>`; }).join("");
  o.innerHTML = `<div class="card" style="max-width:920px"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · avancement final et constante d'équilibre</p><h1>${ok ? "Manipulations correctes" : "Manipulations à revoir"}</h1>
  <table class="mt"><tr><th>Solution</th><th>C (10⁻³ mol/L)</th><th>pH noté</th><th>τ = [H₃O⁺]éq/C</th><th>Qr,éq (10⁻⁵) de tes mesures</th></tr>${tr}</table>
  <p>Valeur de référence à 25 °C : K = 1,75·10⁻⁵ pour les trois solutions ; τ réel ≈ 4,1 % (S0), 8,9 % (S1), 12,4 % (S2).</p>
  ${calc.length ? "<p><b>Tableau :</b></p><ul>" + calc.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p><b>Tableau :</b> calculs et conclusions justes. Bravo !</p>"}
  ${pts.length ? "<p><b>Ce qui a influencé les résultats :</b></p><ul>" + [...new Set(pts)].map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation relevée : pH-mètre étalonné avec les deux tampons, électrode rincée entre les solutions, dilutions faites à la pipette jaugée et au trait de jauge, fioles homogénéisées, pH lus après stabilisation.</p>"}
  ${WHY.tau}${WHY.qr}${WHY.K}
  <div class="row"><button class="btn" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="seeLog" type="button">Voir le carnet</button><button class="btn ghost" id="again" type="button">Tout remettre en ordre</button></div></div>`;
  $("#look").onclick = () => { o.hidden = true; }; $("#seeLog").onclick = () => { o.hidden = true; openPanel(); }; $("#again").onclick = () => { o.hidden = true; resetState(); setGuide(ST.guide); };
}

/* ------------------------------------------------------------ démonstration automatique */
async function demoUntil(cond) { while (ST.demo && !cond()) await demoTick(); if (!ST.demo) throw DEMO_STOP; }
const idle = () => demoUntil(() => !isBusy());
async function demoType(k, val) { $("#exao").hidden = false; ST.tblShown = true; renderTable(); const q = () => $(`#tbl input[data-k="${k}"]`); if (!q()) return; q().focus(); for (const ch of val) { const el = q(); if (!el || !ST.demo) return; el.value += ch; await demoWait(0.06); } await demoWait(0.25); if (q()) submit(q()); await demoWait(0.35); }
const w0 = (k) => { const w = want(k); return fmt(Array.isArray(w) ? w[0] : w, 2); };
async function demoCalc() {
  for (const k of ["c1", "c2", "h0", "xm", "xf", "t0", "q0", "h1", "t1", "q1", "h2", "t2", "q2"]) await demoType(k, w0(k));
  renderTable(); await demoWait(0.4); checkSel("tot", "lim"); await demoWait(0.5); checkSel("dil", "aug"); await demoWait(0.5); checkSel("K", "non"); await demoWait(0.6);
}
async function demoMeasure(i) { const s = SOLS[i]; doRinse(); await idle(); doProbeTo(s.id); await idle(); look("scr"); await demoUntil(stableNow); await demoWait(0.4); noteRow(); }
const DEMO = [
  { k: "Étalonnage pH 7", t: "L'électrode plonge dans la solution tampon pH 7,00 ; quand l'affichage est stable, la touche CAL règle le pH-mètre sur 7,00.", why: "cal", cam: "tp", run: async () => { doProbeTo("tp7"); await idle(); await demoUntil(stableNow); doCal(); }, wait: 0.8 },
  { k: "Étalonnage pH 4", t: "On rince l'électrode à l'eau distillée, puis on étalonne sur le tampon pH 4,00 : le pH-mètre est étalonné en deux points.", why: "cal", cam: "tp", run: async () => { doRinse(); await idle(); doProbeTo("tp4"); await idle(); await demoUntil(stableNow); doCal(); }, wait: 0.8 },
  { k: "Prélèvement", t: "On prélève 10,0 mL de solution mère S0 à la pipette jaugée munie de sa poire, puis on ajuste au trait de jauge.", why: "pip", cam: "prep", run: autoPip, wait: 0.5 },
  { k: "Fiole 50 mL", t: "On verse les 10,0 mL dans la fiole jaugée de 50,0 mL, pointe contre la paroi du col.", why: "dil", cam: "prep", run: () => doPipToFio("f50"), wait: 0.5 },
  { k: "Trait de jauge", t: "On complète avec de l'eau distillée jusqu'au trait de jauge, goutte à goutte à la fin : on obtient S1, C₁ = C₀/5.", why: "trait", cam: "f50", run: () => autoFill("f50"), wait: 0.8 },
  { k: "Bécher S1", t: "On bouche la fiole, on la retourne plusieurs fois pour homogénéiser, puis on verse environ 50 mL dans le bécher S1.", why: "homog", cam: "prep", run: async () => { doHomog("f50"); await idle(); doFioPour("f50"); }, wait: 0.5 },
  { k: "Fiole 100 mL", t: "Même dilution dans la fiole de 100,0 mL : 10,0 mL de S0 prélevés à la pipette, ajustés au trait, versés dans la fiole.", why: "dil", cam: "prep", run: async () => { await autoPip(); doPipToFio("f100"); }, wait: 0.5 },
  { k: "Bécher S2", t: "Eau distillée jusqu'au trait, fiole retournée, puis environ 50 mL dans le bécher S2 : C₂ = C₀/10.", why: "trait", cam: "f100", run: async () => { await autoFill("f100"); doHomog("f100"); await idle(); doFioPour("f100"); }, wait: 0.5 },
  { k: "Bécher S0", t: "On verse environ 50 mL de solution mère dans le bécher S0.", why: "pourS0", cam: "s0", run: () => autoStock(VSOL), wait: 0.5 },
  { k: "pH de S2", t: "On commence par la solution la plus diluée : électrode rincée, plongée dans S2 ; on note le pH quand l'affichage est stable.", why: "stab", cam: "bk", run: () => demoMeasure(2), wait: 0.6 },
  { k: "pH de S1", t: "Électrode rincée, plongée dans S1 : le pH est plus petit que celui de S2.", why: "rinse", cam: "bk", run: () => demoMeasure(1), wait: 0.6 },
  { k: "pH de S0", t: "Électrode rincée, plongée dans S0, la solution la plus concentrée : pH le plus petit.", why: "rinse", cam: "bk", run: () => demoMeasure(0), wait: 0.6 },
  { k: "Calculs", t: "[H₃O⁺]éq = 10^(−pH), x_max = C·V, x_f = [H₃O⁺]éq·V, τ = x_f/x_max, Qr,éq = [H₃O⁺]éq²/(C − [H₃O⁺]éq) : τ augmente quand on dilue, Qr,éq reste le même.", why: "qr", cam: "bk", run: demoCalc, wait: 1 },
  { k: "Bilan", t: "Bilan : τ < 1, la transformation est limitée ; τ dépend de C mais K ≈ 1,7·10⁻⁵ ne dépend pas de l'état initial à 25 °C.", why: "K", cam: "wide", run: evaluate, wait: 0.5 },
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
function stopFlows() { stopStock(); stopPip(); stopFill(); }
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
function stopDemo() { ST.demo = false; ST.demoPaused = false; stopFlows(); setGuide(ST.guide); ST.demoFF = false; toast("Démo arrêtée : continue toi-même, la paillasse est dans l'état où la démo l'a laissée.", ""); }
$("#btnDemo").onclick = () => { if (ST.demo) stopDemo(); else runDemo(); };
$("#startDemo").onclick = runDemo;
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; if (ST.demoPaused) stopFlows(); $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dQuit").onclick = stopDemo;
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); look("wide"); log("info", "Entrée au labo. Objectif : mesurer le pH de trois solutions d'acide éthanoïque, en déduire τ et Qr,éq.", "reaction"); };
$("#reset").onclick = () => { resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); }; $("#btnTable").onclick = openTable;
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); resetState(); stepButtons(); cadrages(); demoButtons();
{ const f = [Math.sin(-0.3), Math.cos(-0.3)]; CAMS.scr = { p: [PHMP.x + f[0] * 0.3 - 0.04, 0.33, PHMP.z + f[1] * 0.3], t: [PHMP.x - 0.02, 0.05, PHMP.z] }; } // vue face à l'afficheur du pH-mètre
/*legendes-equilibre*/ // légendes : on nomme le matériel et son contenu ; les résultats (τ, Qr,éq) seulement après le bilan
{ LEGS.bk = SOLS.map((s, i) => ({ at: () => [s.x - 0.008, 0.004 + hBk(ST.B[i].V) * 0.5, BKZ + BK_RI], t: "Bécher " + s.n, m: () => (i === 0 ? "solution mère" : "fiole de " + (i === 1 ? 50 : 100) + " mL") + " · ≈ " + Math.round(ST.B[i].V) + " mL", c: ["#1e4f9c", "#2a7d4f", "#8a5a14"][i], on: () => ST.B[i].V > 0.5 }))
    .concat([{ at: () => gpos(X.probe, [0, -0.07, 0]).toArray(), t: "Électrode de pH", m: () => (probeImm() ? "bulbe immergé" : "mal immergée"), c: "#1d2836", on: () => SI(ST.probe.at) >= 0 }])
    .concat(SOLS.map((s, i) => ({ fin: true, at: () => [s.x, 0.09, BKZ], t: s.n + " : τ ≈ " + "", m: () => { const h = hOf(i); return h ? "τ = " + fmt((100 * h) / s.Cn, 1) + " % · Qr,éq = " + fmt(((h * h) / (s.Cn - h)) * 1e5, 2) + "·10⁻⁵" : "non mesuré"; }, c: "#1f7a4d", on: () => !!ST.rows[i] })));
  LEGS.bk.filter((l) => l.fin).forEach((l, i) => (l.t = "Résultat " + SOLS[i].n));
  LEGS.prep = [{ at: () => [STOCKP.x, 0.12, STOCKP.z], t: "Solution mère S0", m: "C₀ = 1,00·10⁻² mol/L", c: "#2a6fb0" }, { at: () => [FIO.f50.x, FIO.f50.markY, FIO.f50.z], t: "Fiole jaugée 50 mL", m: "trait de jauge", c: "#2a7d4f" }, { at: () => [FIO.f100.x, FIO.f100.markY, FIO.f100.z], t: "Fiole jaugée 100 mL", m: "trait de jauge", c: "#8a5a14" }, { at: () => gpos(X.pip, [0, 0.11, 0]).toArray(), t: "Pipette jaugée 10 mL", m: () => fmt(ST.pip.V, 2) + " mL", c: "#c0392b" }];
  for (const k in FIO) LEGS[k] = [{ at: () => [FIO[k].x, FIO[k].markY, FIO[k].z], t: "Trait de jauge", m: FIO[k].Vn + " mL à 20 °C", c: "#1d2836" }, { at: () => [FIO[k].x, 0.02, FIO[k].z], t: "Fiole jaugée " + FIO[k].Vn + " mL", m: () => (fioV(k) > 0.03 ? "solution diluée" : "vide"), c: "#2a6fb0" }];
  LEGS.tp = [{ at: () => [TPP.tp7.x, 0.03, TPP.tp7.z], t: "Tampon pH 7,00", m: "1ᵉʳ point d'étalonnage", c: "#2a7d4f" }, { at: () => [TPP.tp4.x, 0.03, TPP.tp4.z], t: "Tampon pH 4,00", m: "2ᵉ point d'étalonnage", c: "#c0392b" }, { at: () => gpos(X.probe, [0, -0.07, 0]).toArray(), t: "Électrode de pH combinée", m: () => "mouillée de " + WETN[ST.probe.wet], c: "#1d2836" }];
  LEGS.scr = [{ at: () => gpos(X.lcdPH).toArray(), t: "pH affiché", m: "attendre qu'il soit stable", c: "#1f7a4d" }, { at: () => gpos(X.lcdCal).toArray(), t: "État de l'étalonnage", m: () => "CAL : " + calState(), c: "#2b59aa" },
    { fin: true, at: () => gpos(X.calKey).toArray(), t: "Constante d'équilibre", m: () => { const v = SOLS.map((s, i) => { const h = hOf(i); return h ? fmt(((h * h) / (s.Cn - h)) * 1e5, 2) : null; }).filter(Boolean); return "Qr,éq = " + v.join(" ; ") + " (10⁻⁵) → K ≈ 1,75·10⁻⁵"; }, c: "#1f7a4d" }];
  RESVIEW.s0 = RESVIEW.s1 = RESVIEW.s2 = RESVIEW.probe = "bk"; RESVIEW.phm = "scr";
}
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, onClick, openMenu, focusTool, closeMenu, resetState, ST, evaluate, TOOLS, X, suggest, L, look, menuFor, NAMES, INFO, DEMO, FIO, SOLS,
  startStock, stopStock, autoStock, startPip, stopPip, autoPip, doAdjust, doPipToFio, doPipBin, startFill, stopFill, autoFill, doHomog, doFioPour, doFioBin, doBkBin, doProbeTo, doRinse, doCal, noteRow, check, checkSel, want, renderTable, runDemo, stopDemo, stableNow, pHtrue, fioV, meniscus, runQueue, isBusy };
/* pas de mains gantées (demande de l'enseignant, nov. 2026) */
