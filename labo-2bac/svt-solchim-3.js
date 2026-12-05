
/* ------------------------------------------------------------ actions : sols, eau, agitation */
function scoopTo(i, dest) {
  if (ST.busy) return busyToast(); const k = SK[i], S = SOILS[k], j = X.jar[k], sp = TOOLS.spoon.obj;
  const tgt = dest === "bk" ? [JX[i], 0.13, BZ] : [WX[i], 0.08, WZ], big = dest === "bk";
  if (big && ST.bk[i].soil) return toast("Le bécher " + LETN[i] + " contient déjà du sol : vide-le d'abord.");
  if (!big && ST.wg[i].soil) return toast("Il y a déjà du sol sur le verre de montre " + LETN[i] + ".");
  ST.zone = big ? "ph" : "hcl"; if (!j.userData.cap.userData.off) showProduct(j, CAMS[big ? "ph" : "hcl"], sp); else look(big ? "ph" : "hcl"); capOff(j.userData.cap, [JX[i] + 0.012, 0.01, JZ + 0.06]);
  const dm = big ? +(10 + (Math.random() - 0.5) * 1.0).toFixed(1) : 0.5;
  go(sp, [
    { to: [JX[i], 0.2, JZ], rot: [0, 0, 1.1], dur: 0.6, up: 0.06 },
    { to: [JX[i], 0.08, JZ], dur: 0.35, up: 0, at: () => { X.spLoad.visible = true; setCol(X.spLoad.material, new THREE.Color(S.col)); X.spLoad.scale.setScalar(big ? 1 : 0.45); X.spLoad.scale.y *= 0.5; } },
    { to: [JX[i], 0.2, JZ], dur: 0.35, up: 0 },
    { to: [tgt[0] + 0.02, tgt[1] + 0.02, tgt[2]], dur: 0.7, up: 0.03 },
    { to: [tgt[0] + 0.02, tgt[1], tgt[2]], rot: [0, 0, 2.5], dur: 0.35, up: 0, at: () => { X.spLoad.visible = false; fall(gpos(sp), new THREE.Vector3(tgt[0], big ? 0.01 : 0.008, tgt[2]), new THREE.Color(S.col), big ? 10 : 4, 0.4); if (big) Object.assign(ST.bk[i], { soil: k, m: dm }); else { ST.wg[i].soil = k; setCol(X.wg[i].userData.pile.material, new THREE.Color(S.col)); X.wg[i].userData.pile.visible = true; } } },
    { to: [tgt[0] + 0.02, tgt[1], tgt[2]], rot: [0, 0, 1.1], dur: 0.3, up: 0 },
    Object.assign(homeOf("spoon"), { dur: 0.7, up: 0.05, at: () => log("info", big ? "Bécher " + LETN[i] + " : ≈ " + fmt(dm, 1) + " g de " + S.nl + "." : "Verre de montre " + LETN[i] + " : une pincée de " + S.nl + ".", big ? "soilIn" : "hcl") }),
  ]);
}
function doLid(i) { if (ST.busy) return busyToast(); capOn((i === "terre" ? X.terre : X.jar[SK[i]]).userData.cap); log("good", "Bocal refermé.", "bin"); }
const bkSurf = (i) => 0.003 + (ST.bk[i].soil ? bkH(ST.bk[i].m / 1.3) * (1 - 0.8 * ST.bk[i].susp) : 0) + bkH(ST.bk[i].w);
function startPour(i) {
  if (ST.busy && ST.pouring !== i) return; const b = ST.bk[i]; if (b.w >= 50) return toast("Le bécher " + LETN[i] + " est plein.");
  ST.pouring = i; ST.washT = 2; L.ctl.enabled = false;
  const w = TOOLS.wash.obj, P = [JX[i] + 0.12, 0.12, BZ + 0.02]; if (w.position.distanceTo(TOOLS.wash.home) < 0.01) showProduct(w, CAMS["bk" + i], w, null, 0.55, 0); else look("bk" + i); if (w.position.distanceTo(V3(P)) > 0.01) go(w, [{ to: [w.position.x, 0.2, w.position.z], dur: 0.4, up: 0 }, { to: P, rot: [0, 0, 0.45], dur: 0.6, up: 0.04 }]);
}
function stopPour() { if (ST.pouring == null) return; const i = ST.pouring; ST.pouring = null; ST.addTo = null; ST.sqT = 0; X.arcW.visible = false; TOOLS.wash.obj.scale.set(1, 1, 1); L.ctl.enabled = true; if (typeof i === "number") log(Math.abs(ST.bk[i].w - 25) <= 1.5 ? "good" : "warn", "Bécher " + LETN[i] + " : " + Math.round(ST.bk[i].w) + " mL d'eau distillée.", "water"); }
function addWater(i, v) { startPour(i); if (ST.pouring === i) ST.addTo = Math.min(50, ST.bk[i].w + v); }
function doStir(i) {
  if (ST.busy) return busyToast(); const b = ST.bk[i]; if (b.w < 5) return toast("Ajoute d'abord de l'eau dans le bécher " + LETN[i] + "."); look("bk" + i);
  const r = X.rod, x = JX[i], steps = [{ to: [r.position.x, 0.2, r.position.z], rot: [0, 0, Math.PI / 2], dur: 0.5, up: 0 }, { to: [x, 0.2, BZ], dur: 0.7, up: 0.02 }, { to: [x, 0.115, BZ], dur: 0.35, up: 0 }];
  for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 4; steps.push({ to: [x + 0.008 * Math.cos(a), 0.115, BZ + 0.008 * Math.sin(a)], rot: [0.12 * Math.sin(a), 0, Math.PI / 2 + 0.12 * Math.cos(a)], dur: 0.16, up: 0, at: k === 9 ? () => { b.stirred = true; b.eq = 1; b.susp = 1; b.tStir = ST.simT; } : null }); }
  steps.push({ to: [x, 0.2, BZ], rot: [0, 0, Math.PI / 2], dur: 0.4, up: 0 }, { to: [-0.62, 0.2, -0.035], dur: 0.7, up: 0.02 }, Object.assign(homeOf("rod"), { dur: 0.5, up: 0, at: () => log("good", "Bécher " + LETN[i] + " agité : le sol est en suspension, on laisse décanter.", "stir") }));
  go(r, steps);
}
function doPaper(i) {
  if (ST.busy) return busyToast(); const b = ST.bk[i]; if (b.w < 5) return toast("Le bécher " + LETN[i] + " ne contient pas encore de suspension."); look("paper");
  const s = X.strip[i], r = X.rod, x = JX[i];
  if (!b.stirred) once("noStir" + i, "warn", "Bécher " + LETN[i] + " non agité : l'eau n'a pas encore pris le pH du sol.", "stir");
  go(s, [{ pre: () => { s.visible = true; s.position.set(-0.43, 0.04, 0.065); setCol(s.material, new THREE.Color(0xf0c64a)); }, to: [x, 0.03, 0.045], dur: 0.7, up: 0.03 }, { to: [x, 0.009, 0.045], dur: 0.2, up: 0 }]);
  go(r, [
    { to: [r.position.x, 0.2, r.position.z], rot: [0, 0, Math.PI / 2], dur: 0.5, up: 0 }, { to: [x, 0.2, BZ], dur: 0.6, up: 0.02 }, { to: [x, 0.112, BZ], dur: 0.35, up: 0 }, { to: [x, 0.2, BZ], dur: 0.35, up: 0 },
    { to: [x, 0.16, 0.045], dur: 0.6, up: 0 }, { to: [x, 0.111, 0.045], dur: 0.3, up: 0, at: () => { const p = pHsusp(i); b.strip = p; b.stripDirty = b.susp > 0.45; const c = uniCol(p); if (b.stripDirty) c.lerp(new THREE.Color(SOILS[b.soil].col), 0.5); setCol(s.material, c); } },
    { to: [x, 0.2, 0.045], dur: 0.3, up: 0 }, { to: [-0.62, 0.2, -0.035], dur: 0.7, up: 0.02 },
    Object.assign(homeOf("rod"), { dur: 0.5, up: 0 }),
  ]);
  toChart(i, () => { log(b.stripDirty ? "warn" : "info", "Bandelette " + LETN[i] + " placée contre l'échelle de teintes : compare et écris le pH dans le tableau." + (b.stripDirty ? " Suspension encore trouble : teinte salie par le sol." : ""), b.stripDirty ? "paperDirty" : "paper"); showTable(); renderTable(); });
}
// la bandelette vient se placer debout contre l'échelle de teintes (même inclinaison), la caméra s'approche pour comparer
const CHART_SPOT = [-0.386, 0.047, -0.014], CHART_ROT = [-(Math.PI / 2 + 0.35), 0, 0];
function toChart(i, done) {
  const s = X.strip[i];
  go(s, [
    { pre: () => { const j = ST.atChart; if (j != null && j !== i) { X.strip[j].position.set(JX[j], 0.009, 0.045); X.strip[j].rotation.set(0, 0, 0); } ST.atChart = i; }, to: () => [s.position.x, 0.06, s.position.z], dur: 0.3, up: 0 },
    { to: [CHART_SPOT[0], 0.08, CHART_SPOT[2] + 0.03], rot: CHART_ROT, dur: 0.8, up: 0.02 },
    { to: CHART_SPOT, dur: 0.35, up: 0, at: () => { look("chart"); if (done) done(); } },
  ]);
}
function doCompare(i) { if (ST.busy) return busyToast(); if (ST.bk[i].strip == null) return toast("Cette bandelette n'a pas encore reçu de goutte."); if (ST.atChart === i) { look("chart"); showTable(); return; } toChart(i, () => showTable()); }

/* ------------------------------------------------------------ actions : pH-mètre */
const PROBE_HOME = [-0.33, 0.15, -0.14], AIR = 0.3;
const probeSpot = (at) => (at === "home" ? PROBE_HOME : at === "buf7" ? [-0.24, 0.14, -0.13] : at === "buf4" ? [-0.185, 0.14, -0.13] : at === "rinseAir" ? [-0.33, 0.235, -0.14] : [JX[+at.slice(2)], 0.14, BZ]);
function probeMove(at, extra = {}) { const p = X.probe, s = probeSpot(at); go(p, [{ to: () => [p.position.x, AIR, p.position.z], dur: 0.45, up: 0, pre: () => { ST.pm.at = "air"; } }, { to: [s[0], AIR, s[2]], dur: 0.7, up: 0 }, Object.assign({ to: s, dur: 0.45, up: 0 }, extra, { at: () => { ST.pm.at = at; ST.pm.rd = isNaN(ST.pm.rd) ? 7 : ST.pm.rd; if (extra.at) extra.at(); } })]); }
function rinseSteps() {
  const w = TOOLS.wash.obj; probeMove("rinseAir");
  go(w, [{ to: [w.position.x, 0.25, w.position.z], dur: 0.4, up: 0 }, { to: [-0.24, 0.24, -0.14], rot: [0, 0, 0.6], dur: 0.6, up: 0, at: () => { ST.jet = { t: 1.0, to: () => gpos(X.probe, [0, -0.11, 0]) }; } }, { to: [-0.24, 0.24, -0.14], dur: 1.0, up: 0, at: () => { ST.pm.rinsed = true; ST.pm.carry = 0; } }, { to: [-0.24, 0.25, -0.14], rot: [0, 0, 0], dur: 0.3, up: 0 }, Object.assign(homeOf("wash"), { dur: 0.7, up: 0.04 })]);
}
function doRinse() { if (ST.busy) return busyToast(); look("pm"); rinseSteps(); go(X.probe, [{ to: () => X.probe.position.toArray(), dur: 0.05, up: 0, at: () => log("good", "Sonde rincée à l'eau distillée.", "rinse") }]); }
function doCal() {
  if (ST.busy) return busyToast(); look("pm"); ST.pm.calT = 0;
  probeMove("buf7", { at: () => { ST.pm.prev = 7; ST.pm.calT = 7; } }); go(X.probe, [{ to: () => X.probe.position.toArray(), dur: 1.4, up: 0, at: () => { ST.pm.calT = null; X.lcdPH.set("CAL 7", ""); } }]);
  rinseSteps();
  probeMove("buf4", { at: () => { ST.pm.prev = 4.01; ST.pm.calT = 4.01; } }); go(X.probe, [{ to: () => X.probe.position.toArray(), dur: 1.4, up: 0, at: () => { ST.pm.calT = null; X.lcdPH.set("CAL 4", ""); } }]);
  rinseSteps(); probeMove("home", { at: () => { ST.pm.cal = 2; ST.pm.prev = 7; log("good", "pH-mètre étalonné (tampons pH 7,00 puis 4,01), sonde rincée.", "cal"); toast("pH-mètre étalonné.", "good"); } });
}
function doProbe(i) {
  if (ST.busy) return busyToast(); const b = ST.bk[i]; if (b.w < 10) return toast("Le bécher " + LETN[i] + " n'a pas assez de liquide pour la sonde."); look("bk" + i);
  const prevAt = ST.pm.at, rinsed = ST.pm.rinsed;
  probeMove("bk" + i, { at: () => { look("scr"); const p = pHsusp(i); ST.pm.carry = rinsed ? 0 : 0.2 * (ST.pm.prev - p); ST.pm.rinsed = false; if (!rinsed) once("noRinse" + i, "warn", "Sonde plongée dans le bécher " + LETN[i] + " sans rinçage : contamination par la solution précédente.", "noRinse"); if (ST.pm.cal < 2) once("noCal", "warn", "Mesure avec un pH-mètre non étalonné.", "noCal"); log("info", "Sonde dans le bécher " + LETN[i] + " : attends la stabilisation.", "probe"); } });
  if (prevAt.startsWith("bk")) ST.pm.prev = pHsusp(+prevAt.slice(2));
}
function doReadPM() {
  const at = ST.pm.at; if (!at.startsWith("bk")) return toast("Plonge d'abord la sonde dans un bécher."); look("scr");
  const i = +at.slice(2), b = ST.bk[i], v = Math.round(ST.pm.rd * 100) / 100, stable = Math.abs(ST.pm.rd - ST.pm.tgt) < 0.03;
  b.pm = v; b.pmInfo = { stable, cal: ST.pm.cal >= 2, carry: Math.abs(ST.pm.carry) > 0.04, susp: pHsusp(i) };
  log(stable ? "good" : "warn", "Bécher " + LETN[i] + " : pH = " + fmt(v, 2) + " (pH-mètre), noté dans le tableau." + (stable ? "" : " Valeur pas encore stable !"), stable ? "probe" : "unstable");
  toast("pH (" + LETN[i] + ") = " + fmt(v, 2), stable ? "good" : "bad"); showTable(); renderTable();
}
function doProbeHome() { if (ST.busy) return busyToast(); look("pm"); if (ST.pm.at.startsWith("bk")) ST.pm.prev = pHsusp(+ST.pm.at.slice(2)); probeMove("home"); }

/* ------------------------------------------------------------ actions : HCl */
function doHcl(i) {
  if (ST.busy) return busyToast(); const w = ST.wg[i]; look("wg" + i);
  dropTo(X.hcl, "hcl", [WX[i], 0.045, WZ], 3, 0.009, () => { w.hcl++; X.wg[i].userData.wet.visible = true; if (w.soil && w.hcl === 1) w.fz = [0, 0.3, 1][effIdx(w.soil)]; else if (w.soil && effIdx(w.soil)) w.fz = Math.max(w.fz, [0, 0.3, 1][effIdx(w.soil)] * 0.8); },
    () => { const e = w.soil ? effIdx(w.soil) : -1; log(e > 0 ? "good" : "info", "HCl sur le verre de montre " + LETN[i] + " : " + (e < 0 ? "pas de sol, rien à observer." : "observe bien les bulles.") , e > 0 ? "hcl" : "hclNone"); showTable(); renderTable(); });
}

/* ------------------------------------------------------------ actions : complexe argilo-humique */
const MB_X = 0.03, MB_Z = -0.17, TBX = [0.155, 0.205], TBZ = -0.2;
const mbSurf = () => 0.003 + mbH(ST.mb.h + ST.mb.a) + 0.002, tbSurf = (k) => 0.012 + tbH(ST.tb[k].v);
function doFiltrate(which) {
  if (ST.busy) return busyToast(); if (ST.mb.h + ST.mb.a > 75) return toast("Le bécher de mélange est presque plein."); look("cah");
  const fl = which === "h" ? X.fH : X.fA, nm = which === "h" ? "fH" : "fA", col = which === "h" ? 0x4a2f1c : 0xc9a982;
  pourFlask(fl, nm, [MB_X, mbSurf, MB_Z], 0.072, 20, col, (dv) => { ST.mb[which] += dv; }, () => log("info", "20 mL de filtrat " + (which === "h" ? "d'humus" : "d'argile") + " versés dans le bécher de mélange.", "mix"));
}
function doSplit() {
  if (ST.busy) return busyToast(); const tot = ST.mb.h + ST.mb.a; if (tot < 10) return toast("Le bécher de mélange est presque vide."); look("cah");
  const mb = X.mb, hf = ST.mb.h / tot, each = Math.min(12, tot / 2 - 0.5), steps = [{ to: [MB_X, 0.2, MB_Z], dur: 0.5, up: 0 }];
  [0, 1].forEach((k) => { if (ST.tb[k].v > 1) return; const ox = TBX[k] - 0.064, oy = 0.16 + 0.075;
    steps.push({ to: [ox, oy + 0.02, TBZ], dur: 0.7, up: 0.02 }, { to: [ox, oy, TBZ], rot: [0, 0, -1.9], dur: 0.5, up: 0, at: () => { ST.tb[k].hf = hf; ST.fPour = { from: () => gpos(mb, [MB_R + 0.0016, 0.07, 0]), to: () => new THREE.Vector3(TBX[k], tbSurf(k), TBZ), left: each, rate: each / 1.2, color: new THREE.Color(0x4a2f1c).lerp(new THREE.Color(0xc9a982), 1 - hf).getHex(), onAdd: (dv) => { ST.tb[k].v += dv; const s = ST.mb.h + ST.mb.a; ST.mb.h -= dv * ST.mb.h / s; ST.mb.a -= dv * ST.mb.a / s; } }; } }, { to: [ox, oy, TBZ], dur: 1.4, up: 0 }, { to: [ox, oy + 0.02, TBZ], rot: [0, 0, 0], dur: 0.4, up: 0 }); });
  steps.push({ to: [MB_X, 0.2, MB_Z], dur: 0.8, up: 0.02 }, Object.assign(homeOf("mb"), { dur: 0.4, up: 0, at: () => log("info", "Mélange réparti dans les tubes 1 et 2.", "split") }));
  if (steps.length < 4) return toast("Les deux tubes sont déjà remplis."); go(mb, steps);
}
function doCa(k) {
  if (ST.busy) return busyToast(); const t = ST.tb[k]; look("tb" + k);
  dropTo(X.cacl, "cacl", [TBX[k], 0.175, TBZ], 8, () => tbSurf(k), () => { t.ca++; if (t.tCa == null) t.tCa = ST.simT; }, () => { if (ST.tb[0].ca && ST.tb[1].ca) once("noTemoin", "warn", "CaCl₂ ajouté dans les deux tubes : plus de témoin.", "noTemoin"); log("info", "8 gouttes de CaCl₂ dans le tube " + (k + 1) + (t.v < 1 ? " (vide !)" : "") + ".", "cacl"); showTable(); renderTable(); });
}

/* ------------------------------------------------------------ actions : électrophorèse */
function doFillU() {
  if (ST.busy) return busyToast(); if (ST.u.fill >= 0.99) return toast("Le tube en U est déjà rempli."); look("elec"); const U = X.U;
  pourFlask(X.fS, "fS", [U.x - U.a, U.y1 + 0.005, U.z], U.y1 + 0.01, 15, 0x6b4a2a, (dv) => { ST.u.fill = Math.min(1, ST.u.fill + dv / 15); }, () => log("info", "Tube en U rempli de suspension argilo-humique (colloïdes dispersés, couleur uniforme).", "electro"));
}
function doGen() { const u = ST.u; look(!u.on && u.fill > 0.5 ? "uz" : "elec"); if (!u.on && u.fill < 0.5) toast("Le tube en U est vide : remplis-le d'abord.", "bad"); u.on = !u.on; X.lcdG.set(u.on ? "12.0" : "0.0", "V"); log("info", "Générateur " + (u.on ? "allumé : 12 V continu, électrode " + (u.pol > 0 ? "gauche" : "droite") + " reliée à la borne +." : "éteint."), "electro"); }
function doSwap() { ST.u.pol *= -1; look("elec"); log("info", "Fils inversés : l'électrode " + (ST.u.pol > 0 ? "gauche" : "droite") + " est maintenant reliée à la borne +.", "electro"); }

/* ------------------------------------------------------------ actions : colorants */
const PFX = [0.68, 0.78], PFZ = -0.22;
function doTerre(k) {
  if (ST.busy) return busyToast(); const p = ST.pf[k]; if (p.soil) return toast("L'entonnoir " + "AB"[k] + " contient déjà de la terre."); if (p.dye) return toast("Vide d'abord l'entonnoir " + "AB"[k] + ".");
  const sp = TOOLS.spoon.obj, j = X.terre; if (!j.userData.cap.userData.off) showProduct(j, CAMS.dye, sp); else look("dye"); capOff(j.userData.cap, [0.86, 0.01, -0.0]);
  go(sp, [
    { to: [0.82, 0.22, -0.06], rot: [0, 0, 1.1], dur: 1.2, up: 0.08 }, { to: [0.82, 0.08, -0.06], dur: 0.35, up: 0, at: () => { X.spLoad.visible = true; setCol(X.spLoad.material, new THREE.Color(0x4a3324)); X.spLoad.scale.set(1.15, 0.5, 0.95); } },
    { to: [0.82, 0.24, -0.06], dur: 0.35, up: 0 }, { to: [PFX[k] + 0.02, 0.32, PFZ], dur: 0.6, up: 0.02 },
    { to: [PFX[k] + 0.02, 0.3, PFZ], rot: [0, 0, 2.5], dur: 0.35, up: 0, at: () => { X.spLoad.visible = false; fall(gpos(sp), new THREE.Vector3(PFX[k], 0.23, PFZ), new THREE.Color(0x4a3324), 8, 0.35); p.soil = true; X.Psoil[k].visible = true; } },
    { to: [PFX[k] + 0.02, 0.3, PFZ], rot: [0, 0, 1.1], dur: 0.3, up: 0 },
    Object.assign(homeOf("spoon"), { dur: 1.2, up: 0.08, at: () => log("info", "Entonnoir " + "AB"[k] + " garni de papier-filtre et de terre de jardin.", "dye") }),
  ]);
}
function doDye(k, which) {
  if (ST.busy) return busyToast(); const p = ST.pf[k]; if (p.dye) return toast("L'entonnoir " + "AB"[k] + " a déjà reçu un colorant : vide-le d'abord."); look("dye");
  const fl = which === "b" ? X.fB : X.fE, nm = which === "b" ? "fB" : "fE", col = which === "b" ? 0x2b55c9 : 0xf0508a;
  if (!p.soil) once("noSoil" + k, "info", "Colorant versé sur l'entonnoir " + "AB"[k] + " sans terre : c'est un témoin.", "noSoil");
  pourFlask(fl, nm, [PFX[k], 0.245, PFZ], 0.2575, 10, col, (dv) => { p.left += dv; p.dye = which; if (p.tPour == null) p.tPour = ST.simT; }, () => log("info", "10 mL " + (which === "b" ? "de bleu de méthylène" : "d'éosine") + " versés sur l'entonnoir " + "AB"[k] + (p.soil ? " (terre)." : " (sans terre).") + " Observe le filtrat qui coule dans le tube.", "dye") || look("pt" + k), k === 0 ? -1 : 1);
}

/* ------------------------------------------------------------ vider */
function emptyBk(i) { if (ST.busy) return busyToast(); const b = ST.bk[i]; if (!b.soil && b.w < 0.5) return toast("Le bécher est vide."); if (ST.pm.at === "bk" + i) return toast("Retire d'abord la sonde du bécher."); toBin(X.bk[i], "bk" + i, [-BK_R, 0.06, 0], () => { Object.assign(b, newBk()); X.strip[i].visible = false; if (ST.atChart === i) ST.atChart = null; delete ST.ans["pp" + i]; delete ST.ans["nat" + i]; ST.attempts++; renderTable(); }, () => log("info", "Bécher " + LETN[i] + " vidé aux déchets.", "bin")); }
function emptyWg(i) { if (ST.busy) return busyToast(); const w = ST.wg[i]; if (!w.soil && !w.hcl) return toast("Le verre de montre est vide."); toBin(X.wg[i], "wg" + i, [0.03, 0.012, 0], () => { Object.assign(w, { soil: null, hcl: 0, fz: 0 }); X.wg[i].userData.pile.visible = false; X.wg[i].userData.wet.visible = false; delete ST.ans["eff" + i]; renderTable(); }, () => log("info", "Verre de montre " + LETN[i] + " vidé.", "bin"), 0.12); }
function emptyMb() { if (ST.busy) return busyToast(); if (ST.mb.h + ST.mb.a < 0.5) return toast("Le bécher de mélange est vide."); toBin(X.mb, "mb", [-MB_R, 0.07, 0], () => { ST.mb = { h: 0, a: 0 }; }, () => log("info", "Bécher de mélange vidé.", "bin")); }
function emptyTb(k) { if (ST.busy) return busyToast(); if (ST.tb[k].v < 0.5) return toast("Le tube est vide."); toBin(X.T[k], "tb" + k, [0, 0.15, 0], () => { ST.tb[k] = newTb(); delete ST.ans["tb" + k]; renderTable(); }, () => log("info", "Tube " + (k + 1) + " vidé.", "bin"), 0.25); }
function emptyU() { if (ST.busy) return busyToast(); Object.assign(ST.u, { fill: 0, on: false, m: 0, tOn: 0 }); X.lcdG.set("0.0", "V"); delete ST.ans.u; renderTable(); ST.binPour = { t: 0.8, from: () => new THREE.Vector3(X.U.x + X.U.a, X.U.y1, X.U.z) }; log("info", "Tube en U vidé et rincé.", "bin"); }
function emptyPf(k) { if (ST.busy) return busyToast(); toBin(X.PT[k], "pt" + k, [0, 0.15, 0], () => { ST.pf[k] = newPf(); X.Psoil[k].visible = false; X.Pliq[k].visible = false; delete ST.ans["pf" + k]; renderTable(); }, () => log("info", "Entonnoir et tube " + "AB"[k] + " vidés, papier-filtre changé.", "bin"), 0.25); }

/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o));
  const hold = (i) => I("💧", "Eau distillée → bécher " + LETN[i], null, { hold: true, start: () => startPour(i), stop: stopPour, on: () => ST.pouring === i, s: "maintenir" });
  if (/^jar\d$/.test(name)) { const i = +name[3]; if (VZ("ph")) I("🥄", "Cuillère-mesure ≈ 10 g → bécher " + LETN[i], () => scoopTo(i, "bk"), { s: ST.bk[i].soil ? "déjà rempli" : "pour le pH" }); if (VZ("hcl")) I("🤏", "Pincée → verre de montre " + LETN[i], () => scoopTo(i, "wg"), { s: "test au HCl" }); if (X.jar[SK[i]].userData.cap.userData.off) I("🔒", "Revisser le bouchon", () => doLid(i)); }
  if (name === "spoon") SK.forEach((k, i) => { if (VZ("ph") && !ST.bk[i].soil) I("🥄", "≈ 10 g de " + SOILS[k].n.toLowerCase() + " → bécher " + LETN[i], () => scoopTo(i, "bk")); if (VZ("hcl") && !ST.wg[i].soil) I("🤏", "Pincée de " + SOILS[k].n.toLowerCase() + " → verre de montre " + LETN[i], () => scoopTo(i, "wg")); });
  if (/^bk\d$/.test(name)) { const i = +name[2], b = ST.bk[i]; if (b.soil && b.w < 49) { hold(i); I("💧", "+5 mL", () => addWater(i, 5)); I("💧", "+1 mL", () => addWater(i, 1)); } if (b.w > 5) { I("🥢", "Agiter avec la baguette", () => doStir(i)); I("🟨", "Goutte sur papier pH", () => doPaper(i)); I("🌡", "Plonger la sonde du pH-mètre", () => doProbe(i)); } if (!b.soil && b.w < 1) I("🥄", "Mettre 10 g de " + SOILS[SK[i]].nl, () => scoopTo(i, "bk")); if (b.soil || b.w > 0.5) I("🗑", "Vider aux déchets", () => emptyBk(i), { d: true }); }
  if (name === "wash") { ST.bk.forEach((b, i) => { if (b.soil && b.w < 49) hold(i); }); I("🚿", "Rincer la sonde du pH-mètre", doRinse); }
  if (name === "rod") ST.bk.forEach((b, i) => { if (b.w > 5) I("🥢", "Agiter le bécher " + LETN[i], () => doStir(i), { s: b.stirred ? "déjà agité" : "" }); });
  if (name === "paper" || name === "tile") ST.bk.forEach((b, i) => { if (b.w > 5) I("🟨", "Bandelette ← goutte du bécher " + LETN[i], () => doPaper(i), { s: b.strip != null ? "refaire" : b.susp > 0.45 ? "encore trouble" : "" }); });
  if (name === "chart" || name === "tile") ST.bk.forEach((b, i) => { if (b.strip != null) I("🔍", "Approcher la bandelette " + LETN[i] + " de l'échelle", () => doCompare(i), { s: ST.atChart === i ? "déjà contre l'échelle" : "" }); });
  if (/^strip\d$/.test(name)) I("🔍", "Comparer à l'échelle de teintes", () => doCompare(+name[5]));
  if (name === "phm" || name === "probe") { if (name === "phm") I("⚙", "Étalonner (tampons pH 7,00 puis 4,01)", doCal, { s: ST.pm.cal >= 2 ? "déjà étalonné" : "à faire d'abord" }); if (ST.pm.at.startsWith("bk")) I("📝", "Lire et noter le pH", doReadPM, { s: "bécher " + LETN[+ST.pm.at.slice(2)] }); I("🚿", "Rincer la sonde", doRinse, { s: ST.pm.rinsed ? "propre" : "à rincer" }); ST.bk.forEach((b, i) => { if (b.w > 10 && ST.pm.at !== "bk" + i) I("⬇", "Plonger dans le bécher " + LETN[i], () => doProbe(i), { s: b.pm != null ? "déjà mesuré" : "" }); }); if (ST.pm.at !== "home") I("⤴", "Ranger la sonde", doProbeHome); }
  if (name === "buf7" || name === "buf4") I("⚙", "Étalonner le pH-mètre", doCal);
  if (/^wg\d$/.test(name)) { const i = +name[2], w = ST.wg[i]; if (!w.soil) I("🤏", "Pincée de " + SOILS[SK[i]].nl, () => scoopTo(i, "wg")); I("💧", "3 gouttes de HCl dilué", () => doHcl(i)); if (w.soil || w.hcl) I("🗑", "Vider aux déchets", () => emptyWg(i), { d: true }); }
  if (name === "hcl") ST.wg.forEach((w, i) => I("💧", "3 gouttes → verre de montre " + LETN[i], () => doHcl(i), { s: w.soil ? SOILS[w.soil].n : "vide", d: !w.soil }));
  if (name === "fH") I("⬇", "Verser 20 mL dans le bécher de mélange", () => doFiltrate("h"));
  if (name === "fA") I("⬇", "Verser 20 mL dans le bécher de mélange", () => doFiltrate("a"));
  if (name === "mb") { if (ST.mb.h + ST.mb.a > 10) I("⬇", "Répartir dans les tubes 1 et 2", doSplit); if (ST.mb.h + ST.mb.a > 0.5) I("🗑", "Vider aux déchets", emptyMb, { d: true }); if (ST.mb.h + ST.mb.a <= 10) { I("⬇", "Verser le filtrat d'humus", () => doFiltrate("h")); I("⬇", "Verser le filtrat d'argile", () => doFiltrate("a")); } }
  if (name === "cacl") [0, 1].forEach((k) => I("💧", "8 gouttes → tube " + (k + 1), () => doCa(k), { s: k === 0 ? "le témoin !" : "", d: k === 0 }));
  if (/^tb\d$/.test(name)) { const k = +name[2]; I("💧", "8 gouttes de CaCl₂", () => doCa(k), { d: k === 0 }); I("🔍", "Observer de près", () => { look("tb" + k); showTable(); }); if (ST.tb[k].v > 0.5) I("🗑", "Vider le tube", () => emptyTb(k), { d: true }); }
  if (name === "fS") I("⬇", "Remplir le tube en U", doFillU);
  if (name === "utube") { if (ST.u.fill < 0.99) I("⬇", "Remplir de suspension argilo-humique", doFillU); I("⚡", ST.u.on ? "Éteindre le générateur" : "Allumer le générateur", doGen); I("🔍", "Observer de près", () => { look("uz"); showTable(); }); if (ST.u.fill > 0) I("🗑", "Vider le tube en U", emptyU, { d: true }); }
  if (name === "gen") { I("⚡", ST.u.on ? "Éteindre (OFF)" : "Allumer (ON) · 12 V", doGen); I("🔁", "Inverser les fils", doSwap); }
  if (name === "terre") { [0, 1].forEach((k) => { if (!ST.pf[k].soil) I("🥄", "Garnir l'entonnoir " + "AB"[k], () => doTerre(k)); }); if (X.terre.userData.cap.userData.off) I("🔒", "Revisser le bouchon", () => doLid("terre")); }
  if (name === "fB" || name === "fE") [0, 1].forEach((k) => I("⬇", "Verser 10 mL sur l'entonnoir " + "AB"[k], () => doDye(k, name === "fB" ? "b" : "e"), { s: ST.pf[k].dye ? "déjà utilisé" : ST.pf[k].soil ? "terre" : "sans terre" }));
  if (/^p[ft]\d$/.test(name)) { const k = +name[2], p = ST.pf[k]; if (!p.soil && !p.dye) I("🥄", "Garnir de terre", () => doTerre(k)); if (!p.dye) { I("🔵", "Verser le bleu de méthylène", () => doDye(k, "b")); I("🌸", "Verser l'éosine", () => doDye(k, "e")); } I("🔍", "Observer le filtrat", () => { look("pt" + k); showTable(); }); if (p.soil || p.dye) I("🗑", "Vider (déchets)", () => emptyPf(k), { d: true }); }
  if (name === "bin") I("🗑", "Les sols et solutions usés vont ici", () => toast("Clique sur un récipient pour le vider."));
  return items;
}
const NAMES = { spoon: "Cuillère-mesure", rod: "Baguette de verre", paper: "Papier pH", tile: "Plaque à bandelettes", chart: "Échelle de teintes", phm: "pH-mètre", probe: "Sonde de pH", buf7: "Tampon pH 7,00", buf4: "Tampon pH 4,01", wash: "Pissette", hcl: "HCl dilué", fH: "Filtrat d'humus", fA: "Filtrat d'argile", mb: "Bécher de mélange", cacl: "CaCl₂", fS: "Suspension argilo-humique", utube: "Tube en U", gen: "Générateur", terre: "Terre de jardin", fB: "Bleu de méthylène", fE: "Éosine", bin: "Déchets" };
const HELP_KEY = { spoon: 0, rod: 2, paper: 3, tile: 3, chart: 3, phm: 4, probe: 4, buf7: 4, buf4: 4, wash: 1, hcl: 5, fH: 6, fA: 6, mb: 6, cacl: 6, tb0: 6, tb1: 6, fS: 7, utube: 7, gen: 7, terre: 8, fB: 8, fE: 8, pf0: 8, pf1: 8, pt0: 8, pt1: 8, bin: 9 };
SK.forEach((k, i) => { NAMES["jar" + i] = "Bocal · " + SOILS[k].n; NAMES["bk" + i] = "Bécher " + LETN[i] + " · " + SOILS[k].n; NAMES["wg" + i] = "Verre de montre " + LETN[i]; HELP_KEY["jar" + i] = 0; HELP_KEY["bk" + i] = 1; HELP_KEY["wg" + i] = 5; });
SK.forEach((k, i) => (NAMES["strip" + i] = "Bandelette " + LETN[i])); NAMES.tb0 = "Tube 1"; NAMES.tb1 = "Tube 2"; NAMES.pf0 = NAMES.pt0 = "Entonnoir A"; NAMES.pf1 = NAMES.pt1 = "Entonnoir B";
function closeMenu() { $("#menu").hidden = true; }
function openMenu(name, x, y) {
  const items = menuFor(name); if (!items.length) return;
  if (items.length === 1 && !items[0].hold) { closeMenu(); stepFollow(name); items[0].run(); return; }
  const m = $("#menu"); m.innerHTML = `<div class="mh"><span>${NAMES[name] || name}</span><button type="button" class="mq">? aide</button></div>${INFO[name] ? `<div class="minfo">${INFO[name]}</div>` : ""}`;
  m.querySelector(".mq").onclick = () => { closeMenu(); openPanel(); const d = $("#toolHelp").children[HELP_KEY[name]]; if (d) { d.open = true; d.scrollIntoView({ block: "center" }); } };
  for (const it of items) {
    const b = document.createElement("button"); b.type = "button"; b.className = "mi" + (it.hold ? " hold" : "") + (it.d ? " danger" : ""); b.innerHTML = `<span class="ic">${it.ic}</span><span>${it.t}</span>${it.s ? "<small>" + it.s + "</small>" : ""}`;
    if (it.hold) { b.addEventListener("pointerdown", (e) => { e.preventDefault(); stepFollow(name); it.start(); }); const stop = () => { if (it.on()) { it.stop(); closeMenu(); } }; b.addEventListener("pointerup", stop); b.addEventListener("pointerleave", stop); b.addEventListener("pointercancel", stop); }
    else b.onclick = () => { closeMenu(); stepFollow(name); it.run(); };
    m.append(b);
  }
  m.hidden = false; const r = m.getBoundingClientRect(); m.style.left = clamp(x + 12, 8, window.innerWidth - r.width - 8) + "px"; m.style.top = clamp(y - 20, 8, window.innerHeight - r.height - 8) + "px";
}
function onClick(name, x, y) { /*resultat-clic*/ if (name && ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && camFocus !== RESVIEW[name]) { focusTool(name); return; } /* expérience finie : 1er clic = résultat légendé, 2e clic = menu */ if (!name) return; focusTool(name); ST.zone = ZONE_OF(name) || ST.zone; openMenu(name, x || window.innerWidth / 2, y || window.innerHeight / 2); }
