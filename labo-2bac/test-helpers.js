// Aide aux tests par script (non publiée) : coller dans la console de la page d'une manip.
window.T = { l: window.__lab };
T.run = (s, step = 0.1) => { for (let i = 0; i < s / step; i++) T.l.tick(step); };
T.settle = () => { const l = T.l; let i = 0; while ((l.ST.q.length || l.L.tw) && i++ < 600) l.tick(0.05); return i; };
T.cam = (k) => { const l = T.l, c = typeof k === "string" ? (typeof l.CAMS[k] === "function" ? l.CAMS[k]() : l.CAMS[k]) : k; l.L.tw = null; l.L.cam.position.set(c.p[0], c.p[1] + 0.92, c.p[2]); l.L.ctl.target.set(c.t[0], c.t[1] + 0.92, c.t[2]); l.L.ctl.update(); };
T.snap = async (n, k) => { const l = T.l; if (k) T.cam(k); else { if (l.L.tw) { l.L.cam.position.copy(l.L.tw.p1); l.L.ctl.target.copy(l.L.tw.q1); l.L.tw = null; } l.L.ctl.update(); } if (window.__lab.placeLabels) try { window.__lab.placeLabels(); } catch (e) {} l.L.R.render(l.L.scene, l.L.cam); const d = l.L.R.domElement.toDataURL("image/jpeg", 0.85); await fetch("http://127.0.0.1:8799/?n=" + n, { method: "POST", body: d }); return n; };
T.W = () => { const l = T.l; let i = 0; while (l.ST.q.length && i++ < 1500) l.tick(0.05); l.tick(0.05); return i; };
T.free = () => { const l = T.l; let i = 0; while ((l.ST.q.length || l.ST.oFlow || l.ST.epFlow || l.ST.wPour > 0) && i++ < 3000) l.tick(0.05); l.tick(0.05); return i; };
T.until = (f, max = 4000) => { const l = T.l; let i = 0; while (!f() && i++ < max) l.tick(0.05); l.tick(0.05); return i; };
// fait avancer la file jusqu'à ce que l'objet o soit en tête (ou la file vide)
T.toObj = (o) => T.until(() => !T.l.ST.q.length || T.l.ST.q[0].obj === o);
T.part1 = async () => {
  const l = T.l, X = l.X;
  l.moveBallon("bal"); T.W(); l.doTare();
  l.startOil(); T.run(0.3); await T.snap("a01_lbl_huile"); T.W(); T.run(4.6); await T.snap("a02_pour_huile"); l.stopOil(); T.free();
  l.startEp("s"); T.run(0.3); await T.snap("a03_lbl_soude"); T.W(); T.run(4.5); await T.snap("a04_pour_soude"); l.stopEp(); T.free();
  l.epToBallon(); T.until(() => l.ST.pourArc); T.run(0.5); await T.snap("a05_ep_ballon"); T.W();
  l.startEp("e"); T.run(0.3); await T.snap("a06_lbl_eth"); T.W(); T.run(5); await T.snap("a07_pour_eth"); l.stopEp(); T.free();
  l.epToBallon(); T.W();
  l.moveBallon("valet"); T.W(); l.moveBallon("heat"); T.W();
  l.addPonce(); T.run(0.3); await T.snap("a08_lbl_ponce"); T.until(() => l.ST.fall); T.run(0.3); await T.snap("a09_ponce"); T.W();
  return [l.ST.mOil.toFixed(2), l.ST.Vs.toFixed(1), l.ST.Ve.toFixed(1), l.ST.ponce];
};
T.part2 = async () => {
  const l = T.l, X = l.X, ST = l.ST;
  l.refrDown(); T.W(); l.plugHose("bas"); T.W(); l.setWater(true); T.W(); l.setHeat(true);
  T.until(() => ST.reflux >= 31, 6000); await T.snap("c01_reflux"); l.setHeat(false); T.until(() => ST.T < 38, 6000); l.setWater(false); T.W(); l.refrUp(); T.W();
  l.pourBallon("sale"); T.run(0.3); await T.snap("c02_lbl_sale"); T.until(() => ST.pourArc); T.run(0.4); await T.snap("c03_pour_sale"); T.W(); await T.snap("c04_relg", "relg");
  l.filterBeaker("sale"); T.until(() => ST.pourArc); T.run(0.4); await T.snap("c05_pour_buch"); T.W(); T.run(0.2); await T.snap("c06_buch");
  l.washCake(); T.run(0.3); await T.snap("c07_lbl_pis"); T.until(() => ST.wPour > 0); T.run(0.4); await T.snap("c08_wash"); T.free();
  return [ST.reflux.toFixed(1), ST.x.toFixed(2), !!ST.cake];
};
T.part3 = async () => {
  const l = T.l, X = l.X, ST = l.ST;
  l.vmToBal(); T.W(); l.doTare(); l.vmHome(); T.W(); l.scrape(); T.W(); l.dry(); T.W(); T.run(3); T.W(); l.vmToBal(); T.W();
  l.ccmDeposit(); T.until(() => ST.ccm.dep === 1); T.run(0.2); await T.snap("d01_depot"); T.W();
  l.ccmElute(); T.run(0.3); await T.snap("d02_lbl_cuve"); T.until(() => ST.ccm.inTank); const a = ST.acc; ST.acc = 60; T.until(() => l.ccmD() >= 3); await T.snap("d03_elution"); T.until(() => l.ccmD() >= 5.2); ST.acc = a; l.ccmOut(); T.W(); T.run(0.2);
  l.ccmReveal(); T.run(0.3); await T.snap("d04_lbl_iode"); T.W(); T.run(0.3);
  return [ST.ccm.hf, ST.ccm.hH, ST.ccm.rev, l.L ? "" : ""];
};
// capture avec la légende HTML de la CCM recomposée par-dessus l'image 3D
T.snapLeg = async (n) => {
  const l = T.l; l.L.ctl.update(); l.L.R.render(l.L.scene, l.L.cam); try { l.placeLabels && l.placeLabels(); } catch (e) {} l.tick(0.001);
  const W = innerWidth, H = innerHeight, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"); x.drawImage(l.L.R.domElement, 0, 0, W, H);
  const el = [document.getElementById("ccmLeg"), document.getElementById("labLeg")].find((e) => e && !e.hidden); if (el) {
    el.querySelectorAll("line").forEach((ln) => { x.strokeStyle = ln.getAttribute("stroke"); x.lineWidth = 2; x.beginPath(); x.moveTo(+ln.getAttribute("x1"), +ln.getAttribute("y1")); x.lineTo(+ln.getAttribute("x2"), +ln.getAttribute("y2")); x.stroke(); });
    el.querySelectorAll(".tag").forEach((t) => { const r = t.getBoundingClientRect(); x.fillStyle = "rgba(255,255,255,.96)"; x.fillRect(r.left, r.top, r.width, r.height); x.fillStyle = "#18202b"; x.font = "bold 13px Arial"; x.fillText(t.childNodes[0].textContent, r.left + 8, r.top + 16); x.font = "12px Arial"; x.fillText((t.querySelector("small") || { textContent: "" }).textContent, r.left + 8, r.top + 32); });
    const tt = el.querySelector(".ttl").getBoundingClientRect(); x.fillStyle = "#1d2836"; x.fillRect(tt.left, tt.top, tt.width, tt.height); x.fillStyle = "#fff"; x.font = "bold 14px Arial"; x.fillText(el.querySelector(".ttl").textContent, tt.left + 14, tt.top + 20);
  }
  await fetch("http://127.0.0.1:8799/?n=" + n, { method: "POST", body: c.toDataURL("image/jpeg", 0.85) }); return [W, H, el && !el.hidden];
};
