/* ------------------------------------------------------------ préparation vue au microscope : calculée d'après l'état réel
   L'extrémité de racine écrasée est une bande de cellules en files (µm, axe x le long de la racine) : coiffe au bout (x < −1000),
   méristème (−1000 < x < 450 : petites cellules ≈ 30 µm à gros noyau, les seules qui se divisent), zone d'élongation
   (x > 450 : cellules de plus en plus allongées, petit noyau). Phase de chaque cellule tirée une fois (aléa : indice mitotique et
   proportions propres à cet oignon). Qualité : sans hydrolyse ou sans écrasement → cellules superposées (amas) ; écrasement trop fort
   → cellules éclatées ; coloration courte → chromosomes pâles. Segment de la zone d'élongation → aucune division. */
const fovUm = () => (MV.oc === 15 ? 12000 : 18000) / MV.obj;
const Gnow = () => MV.obj * MV.oc;
const retUm = () => 0.62 * fovUm();
function genPrep() {
  const S = ST.sl, t = S.tip, P = { cells: [], grid: new Map(), pan0: [1400, 0], tipZ: true, XM: -1000, XE: 450, X0: -1350, X1: 2600, HW: 430 };
  if (!t) return P;
  const R = rng(ST.seed * 3 + ST.attempts * 17 + 5), tipZ = t.zone === "tip", { XM, XE, X0, X1, HW } = P; P.tipZ = tipZ; let id = 0, acc = R(), nd = 0; const cn = { P: 0, M: 0, A: 0, T: 0 }; /* tirage « stratifié » : la proportion de cellules en division et la répartition des phases suivent ST.par sur toute la préparation (moins de bruit qu'un tirage indépendant cellule par cellule) */
  for (let y = -HW; y < HW; ) {
    const h = 25 + R() * 7; let x = (tipZ ? X0 : -1300) + R() * 30;
    while (x < X1) {
      const z = !tipZ ? "e" : x < XM ? "c" : x < XE ? "m" : "e";
      const w = z === "c" ? 24 + R() * 16 : z === "m" ? 27 + R() * 9 : (tipZ ? lerp(42, 150, clamp((x - XE) / 1500, 0, 1)) : 90 + R() * 60) * (0.85 + R() * 0.3);
      const cx = x + w / 2, cy = y + h / 2, half = tipZ ? HW * Math.sqrt(clamp((cx - X0 + 30) / 430, 0, 1)) : HW;
      if (Math.abs(cy) < half - 4) {
        let ph = "I";
        if (z === "m") { const taper = clamp((cx - XM) / 150, 0, 1) * clamp((XE - cx) / 220, 0, 1); acc += ST.par.im * taper * 1.04 * (0.4 + R() * 1.2); if (acc >= 1) { acc -= 1; nd++; const f = ST.par.f; ph = ["P", "M", "A", "T"].reduce((b, q) => (f[q] * nd - cn[q] > f[b] * nd - cn[b] ? q : b), "P"); cn[ph]++; } }
        P.cells.push({ id: id++, x: cx, y: cy, w, h: h - 1, a: z === "c" ? (R() - 0.5) * 0.6 : (R() - 0.5) * 0.12, z, ph, sa: (R() - 0.5) * 0.45, s: Math.floor(R() * 1e6), ox: (R() - 0.5) * 5, oy: (R() - 0.5) * 4, ex: (R() - 0.5) * 0.4 });
      }
      x += w;
    }
    y += h;
  }
  for (const c of P.cells) { const k = Math.floor(c.x / 100) + "," + Math.floor(c.y / 100); if (!P.grid.has(k)) P.grid.set(k, []); P.grid.get(k).push(c); }
  P.pan0 = [1250 + R() * 450, (R() - 0.5) * 200];
  return P;
}
function zoneAt(x, y) { const P = ST.prep; if (!P || !P.cells.length) return null; if (Math.abs(y) > P.HW || x < P.X0 || x > P.X1) return "out"; if (!P.tipZ) return "e"; return x < P.XM ? "c" : x < P.XE ? "m" : "e"; }
function prepQ() { const S = ST.sl, t = S.tip; if (!t) return null; return { amas: t.h < 0.6 || !S.squash, burst: S.squash === 2, c: t.c }; }
const isBurst = (c, Q) => Q && Q.burst && c.s % 100 < 55;
function rr(b, x, y, w, h, r) { b.beginPath(); b.moveTo(x + r, y); b.arcTo(x + w, y, x + w, y + h, r); b.arcTo(x + w, y + h, x, y + h, r); b.arcTo(x, y + h, x, y, r); b.arcTo(x, y, x + w, y, r); b.closePath(); }
function drawCell(b, c, tx, sc, Q, lo) {
  const p = tx([c.x + c.ox, c.y + c.oy]), burst = isBurst(c, Q), al = 0.1 + 0.88 * Q.c, st = (a) => `rgba(98,16,54,${Math.min(1, al * a).toFixed(3)})`;
  b.save(); b.translate(p[0], p[1]); b.rotate(c.a); b.scale(sc, sc);
  const w = c.w * (Q.amas ? 1 : 0.93), h = c.h * (Q.amas ? 1 : 0.92), px = 1 / sc;
  b.fillStyle = c.z === "e" ? "rgba(241,229,226,.6)" : `rgba(236,${Math.round(214 - 26 * Q.c)},${Math.round(216 - 18 * Q.c)},.78)`;
  if (burst) {
    const R = rng(c.s + 9); b.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283, r = 0.55 * w * (0.6 + R() * 0.6); b[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r * (h / w)); } b.closePath(); b.fill();
    b.strokeStyle = "rgba(120,90,88,.7)"; b.lineWidth = Math.max(px * 0.7, 0.9); b.beginPath(); b.moveTo(-w / 2, -h / 2); b.lineTo(w * 0.1, -h / 2); b.moveTo(w / 2, -h * 0.1); b.lineTo(w / 2, h / 2); b.lineTo(-w * 0.2, h / 2); b.stroke();
    if (!lo) { b.strokeStyle = st(0.9); b.lineWidth = 1.2; for (let i = 0; i < 14; i++) { const a = R() * 6.28, r = 5 + R() * 18, x = Math.cos(a) * r, y = Math.sin(a) * r, o = R() * 6.28; b.beginPath(); b.moveTo(x - Math.cos(o) * 2, y - Math.sin(o) * 2); b.lineTo(x + Math.cos(o) * 2, y + Math.sin(o) * 2); b.stroke(); } }
    b.restore(); return;
  }
  rr(b, -w / 2, -h / 2, w, h, Math.min(4, h / 4)); b.fill(); b.strokeStyle = "rgba(118,88,86,.85)"; b.lineWidth = Math.max(px * 0.7, 1.1); b.stroke();
  const nx = c.z === "e" ? c.ex * w : 0, nr = c.z === "e" ? 5.5 : c.z === "c" ? 6 : 7.6;
  if (lo) { b.fillStyle = st(c.ph === "I" ? 0.75 : 0.95); b.beginPath(); if (c.ph === "A" || c.ph === "T") { b.ellipse(-w * 0.25, 0, 3.5, h * 0.3, 0, 0, 7); b.ellipse(w * 0.25, 0, 3.5, h * 0.3, 0, 0, 7); } else if (c.ph === "M") b.ellipse(0, 0, 3, h * 0.36, 0, 0, 7); else b.ellipse(nx, 0, nr, nr * 0.92, 0, 0, 7); b.fill(); b.restore(); return; }
  const R = rng(c.s);
  if (c.ph === "I") {
    b.beginPath(); b.ellipse(nx, 0, nr, nr * 0.92, R() - 0.5, 0, 7); b.fillStyle = st(0.55); b.fill(); b.strokeStyle = st(0.85); b.lineWidth = Math.max(px * 0.6, 0.7); b.stroke();
    if (sc > 0.8) { b.fillStyle = st(0.9); for (let i = 0; i < 14; i++) { const a = R() * 6.28, r = R() * nr * 0.8; b.beginPath(); b.arc(nx + Math.cos(a) * r, Math.sin(a) * r * 0.9, 0.6, 0, 7); b.fill(); } }
    b.fillStyle = "rgba(246,226,234,.8)"; b.beginPath(); b.arc(nx + (R() - 0.5) * nr * 0.6, (R() - 0.5) * nr * 0.5, 1.7, 0, 7); b.fill();
  } else {
    b.rotate(c.sa); b.lineCap = "round"; b.strokeStyle = st(1);
    if (c.ph === "P") {
      b.beginPath(); b.ellipse(0, 0, nr * 1.12, nr * 1.05, 0, 0, 7); b.fillStyle = st(0.2); b.fill(); b.strokeStyle = st(0.55); b.lineWidth = Math.max(px * 0.5, 0.6); b.stroke();
      b.strokeStyle = st(1); b.lineWidth = Math.max(px * 0.9, 1.05);
      for (let i = 0; i < 9; i++) { let a = R() * 6.28, r = R() * nr * 0.7, x = Math.cos(a) * r, y = Math.sin(a) * r, d = R() * 6.28; b.beginPath(); b.moveTo(x, y); for (let j = 0; j < 6; j++) { d += (R() - 0.5) * 1.6; let nx2 = x + Math.cos(d) * 2.1, ny2 = y + Math.sin(d) * 2.1; if (Math.hypot(nx2, ny2) > nr * 0.95) { d += Math.PI; nx2 = x + Math.cos(d) * 2.1; ny2 = y + Math.sin(d) * 2.1; } b.quadraticCurveTo(x + Math.cos(d + 0.5) * 1.2, y + Math.sin(d + 0.5) * 1.2, nx2, ny2); x = nx2; y = ny2; } b.stroke(); }
    } else if (c.ph === "M") {
      if (sc > 0.8) { b.strokeStyle = "rgba(150,120,130,.28)"; b.lineWidth = 0.4; for (let i = 0; i < 7; i++) { const y = (i / 6 - 0.5) * h * 0.6; b.beginPath(); b.moveTo(-w * 0.44, 0); b.lineTo(0, y); b.lineTo(w * 0.44, 0); b.stroke(); } b.strokeStyle = st(1); }
      b.lineWidth = Math.max(px * 1.1, 1.5); for (let i = 0; i < 16; i++) { const y = (i / 15 - 0.5) * h * 0.72 + (R() - 0.5) * 1.2, o = (R() - 0.5) * 0.7, l = 2.2 + R() * 1.4; b.beginPath(); b.moveTo(-Math.cos(o) * l, y - Math.sin(o) * l); b.lineTo(Math.cos(o) * l, y + Math.sin(o) * l); b.stroke(); }
    } else if (c.ph === "A") {
      const d = w * 0.19 + R() * 2; b.lineWidth = Math.max(px * 1, 1.3);
      for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { const y = (i / 15 - 0.5) * h * 0.58 + (R() - 0.5), ax = s * (d + 2.4), l = 2.6 + R() * 1.2; b.beginPath(); b.moveTo(ax - s * l, y - 1.3); b.lineTo(ax, y); b.lineTo(ax - s * l, y + 1.3); b.stroke(); }
    } else if (c.ph === "T") {
      b.strokeStyle = "rgba(140,104,94,.8)"; b.lineWidth = Math.max(px * 0.8, 1.1); b.beginPath(); b.moveTo(0, -h * 0.46); b.lineTo(0, h * 0.46); b.stroke();
      for (const s of [-1, 1]) { const x = s * w * 0.29; b.beginPath(); b.ellipse(x, 0, 4.6, h * 0.36, 0, 0, 7); b.strokeStyle = st(0.35); b.lineWidth = Math.max(px * 0.5, 0.5); b.stroke(); b.beginPath(); b.ellipse(x, 0, 3.1, h * 0.29, 0, 0, 7); b.fillStyle = st(0.92); b.fill(); if (sc > 0.8) { b.fillStyle = "rgba(60,8,30,.5)"; for (let i = 0; i < 8; i++) { b.beginPath(); b.arc(x + (R() - 0.5) * 4, (R() - 0.5) * h * 0.5, 0.7, 0, 7); b.fill(); } } }
    }
  }
  b.restore();
}

let MVV = null;
function buildView() {
  const st = document.createElement("style");
  st.textContent = `#mv{position:fixed;top:calc(58px + env(safe-area-inset-top,0px));left:max(600px,47vw);right:12px;bottom:12px;z-index:7;display:flex;gap:14px;align-items:center;justify-content:center;background:radial-gradient(circle at 40% 50%,#15191f,#07090c 70%);border:1px solid var(--line);border-radius:18px;box-shadow:0 18px 50px rgba(0,0,0,.55);padding:12px}#mv[hidden]{display:none}
#mv .mvw{position:relative;flex:0 0 auto}#mvc{display:block;border-radius:50%;cursor:crosshair;touch-action:none;box-shadow:0 0 0 6px #050608,0 0 0 8px #2a2f36}
#mvLeg{position:absolute;inset:0;pointer-events:none}#mvLeg .tag{white-space:nowrap}#mvLeg svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#mvLeg .ttl{position:absolute;left:50%;top:-6px;transform:translate(-50%,-100%);background:#1d2836;color:#fff;font:700 14px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;white-space:nowrap}#mvLeg .ttl:empty{display:none}
#mv .mvc{width:250px;flex:0 0 250px;display:flex;flex-direction:column;gap:8px;color:var(--fg);font-size:13px;max-height:100%;overflow:auto}
#mv .mvh{display:flex;justify-content:space-between;align-items:center;gap:8px}#mv .mvh b{font-size:15px}
#mv .mvg{background:rgba(255,255,255,.05);border:1px solid var(--line);border-radius:12px;padding:7px 10px}#mv .mvg b{display:block;font-family:var(--f-mono);font-size:24px;color:var(--accent)}#mv .mvg small{color:var(--muted);font-size:12px}
#mv .mvr span{display:block;font-size:11.5px;color:var(--muted);font-weight:700;letter-spacing:.04em;text-transform:uppercase;margin-bottom:4px}
#mv .seg{display:flex;gap:5px;flex-wrap:wrap}#mv .seg button{flex:1;min-width:0;background:rgba(255,255,255,.06);border:1px solid var(--line);color:var(--fg);border-radius:9px;padding:6px 5px;font:inherit;font-weight:700;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:none}#mv .seg button.on{border-color:var(--accent);color:var(--accent);background:rgba(255,197,77,.1)}#mv .seg button:active{background:rgba(255,197,77,.2)}
#mv .seg button i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:0}
#mv input[type=range]{width:100%}#mv .mvt{font-size:12px;color:var(--muted);line-height:1.35}
#mv .mvk{background:rgba(255,255,255,.05);border:1px solid var(--line);border-top:3px solid var(--good);border-radius:12px;padding:7px 9px;display:flex;flex-direction:column;gap:6px}#mv .mvk .cn{font-family:var(--f-mono);font-size:12.5px;line-height:1.5}#mv .mvk .cn i{font-style:normal;font-weight:700;padding:0 4px;border-radius:4px;color:#fff}
#mv .mvk .sb{width:100%}
body.mvon #exao{z-index:9}#mv .mvz{display:flex;align-items:center;gap:8px;font-family:var(--f-mono);font-size:12.5px;color:var(--muted)}#mv .mvz i{flex:1;height:8px;border-radius:4px;background:rgba(255,255,255,.08);position:relative;overflow:hidden}#mv .mvz i b{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#3f6fa3,#ffc54d);border-radius:4px}
@media (max-width:1100px){#mv{left:45vw}}
@media (max-width:1000px){#mv{left:262px;gap:8px;padding:8px}#mv .mvc{width:200px;flex-basis:200px;font-size:12px;gap:6px}#mv .mvg b{font-size:19px}body.mvon #legBtn{left:272px;right:auto;top:auto;bottom:14px}}
@media (max-height:500px){#mv{top:calc(46px + env(safe-area-inset-top,0px));bottom:6px}#mv .mvt{display:none}#mv .mvh b{font-size:13px}}
@media (max-width:640px){#mv{left:6px;right:6px;flex-direction:column;overflow:auto;justify-content:flex-start}#mv .mvc{width:100%;flex:none}}`;
  document.head.appendChild(st);
  const d = document.createElement("div"); d.id = "mv"; d.hidden = true;
  d.innerHTML = `<div class="mvw"><canvas id="mvc"></canvas><div id="mvLeg"><svg></svg><div class="ttl"></div><div class="tags"></div></div></div>
  <div class="mvc"><div class="mvh"><b>🔬 Dans l'oculaire</b><button class="sb" id="mvClose" type="button">✕ Quitter</button></div>
  <div class="mvg"><small>Grossissement G = objectif × oculaire</small><b id="mvG">×40</b><small id="mvF"></small></div>
  <div class="mvk"><span style="font-size:11.5px;color:var(--muted);font-weight:700;letter-spacing:.04em;text-transform:uppercase">Comptage (objectif ×40)</span><div class="cn" id="mvCnt"></div><button class="sb p" id="mvCount" type="button">✓ Compter le cadre</button><button class="sb" id="mvClear" type="button">Effacer le comptage</button></div>
  <div class="mvr"><span>Objectif (revolver)</span><div class="seg" id="mvObj">${OBJS.map((o) => `<button type="button" data-o="${o}"><i style="background:${{ 4: "#d0302a", 10: "#e4c022", 40: "#2b7fd6" }[o]}"></i>×${o}</button>`).join("")}</div></div>
  <div class="mvr"><span>Oculaire</span><div class="seg" id="mvOc"><button type="button" data-c="10">×10</button><button type="button" data-c="15">×15</button></div></div>
  <div class="mvr"><span>Vis macrométrique (rapide)</span><div class="seg"><button type="button" data-h="macro,1">▲ monter</button><button type="button" data-h="macro,-1">▼ descendre</button></div></div>
  <div class="mvr"><span>Vis micrométrique (fine)</span><div class="seg"><button type="button" data-h="micro,1">▲ monter</button><button type="button" data-h="micro,-1">▼ descendre</button></div></div>
  <div class="mvr"><span>Hauteur de la platine</span><div class="mvz"><i><b id="mvZb"></b></i><em id="mvZ"></em></div></div>
  <div class="mvr"><span>Lumière</span><input type="range" id="mvL" min="0" max="100" value="75" aria-label="Intensité de la lampe"></div>
  <div class="mvr"><span>Diaphragme (contraste)</span><input type="range" id="mvD" min="0" max="100" value="70" aria-label="Ouverture du diaphragme"></div>
  <div class="mvt" id="mvT"></div></div>`;
  document.body.appendChild(d);
  const cv = $("#mvc"), buf = document.createElement("canvas"); MVV = { cv, buf, leg: $("#mvLeg"), size: 0 };
  $("#mvClose").onclick = () => closeView();
  d.querySelectorAll("#mvObj button").forEach((b) => (b.onclick = () => { stepFollow("micro"); setObj(+b.dataset.o); }));
  d.querySelectorAll("#mvOc button").forEach((b) => (b.onclick = () => setOc(+b.dataset.c)));
  d.querySelectorAll("[data-h]").forEach((b) => { const [k, s] = b.dataset.h.split(","), on = (e) => { e.preventDefault(); MV.hold = { kind: k, dir: +s }; MV.goal = null; if (k === "macro" && +s > 0 && MV.obj === 40) once("macro40", "warn", "Vis macrométrique avec l'objectif ×40 : la platine monte vite vers l'objectif.", "crash"); }, off = () => { if (MV.hold && MV.hold.kind === k) MV.hold = null; }; b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off); });
  $("#mvL").oninput = (e) => { MV.light = e.target.value / 100; MV.dirty = true; if (ST.lamp) X.lampM.emissiveIntensity = 0.9 * (0.4 + 0.6 * MV.light); };
  $("#mvD").oninput = (e) => { MV.diaph = e.target.value / 100; MV.dirty = true; X.diaphLever.rotation.y = (MV.diaph - 0.5) * 0.8; };
  $("#mvCount").onclick = () => countField(); $("#mvClear").onclick = () => clearCount();
  cv.addEventListener("pointerdown", (e) => { closeMenu(); MV.drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => { if (!MV.drag) return; const k = fovUm() / (MVV.size || 1); MV.pan[0] = clamp(MV.pan[0] - (e.clientX - MV.drag.x) * k, -2200, 3200); MV.pan[1] = clamp(MV.pan[1] - (e.clientY - MV.drag.y) * k, -900, 900); MV.drag.x = e.clientX; MV.drag.y = e.clientY; MV.dirty = true; });
  const upc = (e) => { const d0 = MV.drag; MV.drag = null; if (d0 && Math.hypot(e.clientX - d0.x0, e.clientY - d0.y0) < 6) { const r = cv.getBoundingClientRect(); mvClick(e.clientX - r.left, e.clientY - r.top, e.clientX, e.clientY); } };
  cv.addEventListener("pointerup", upc); cv.addEventListener("pointercancel", () => (MV.drag = null));
  cv.addEventListener("wheel", (e) => { e.preventDefault(); moveZ(-Math.sign(e.deltaY) * 2); }, { passive: false });
}
function moveZ(dz) { MV.z = clamp(MV.z + dz, 0, MAX_Z); if (ST.sl.on && MV.obj === 40 && MV.z > zf() + 380) crash(); stage3d(); MV.dirty = true; }
function openView() {
  if (!MVV) buildView(); MV.open = true; MV.dirty = true; $("#mv").hidden = false; document.body.classList.add("mvon"); closeMenu(); showTip(null); look("mview");
  if (ST.sl.on && !ST.prep) ST.prep = genPrep();
  if (!ST.lamp) toast("Tout est noir : allume la lampe du microscope.", "bad");
  once("view", "info", "Œil à l'oculaire. On commence au plus faible grossissement (objectif ×4).", "low");
}
function closeView(silent) { const was = MV.open; MV.open = false; MV.hold = null; MV.goal = null; if (MVV) $("#mv").hidden = true; document.body.classList.remove("mvon"); knobGlow(null); closeMenu(); if (was && !silent && L.cam) look("micro"); if (ST.tblPend && !ST.demo) { ST.tblPend = false; showTable(); } }
function viewOffset() {
  const W = window.innerWidth, H = window.innerHeight;
  if (MV.open && W >= 760 && MVV) { const left = $("#mv").getBoundingClientRect().left, l0 = W >= 1100 && !$("#instr").hidden ? 290 : W >= 1100 && !$("#demo").hidden ? 320 : 0, cx = (l0 + left) / 2; L.cam.setViewOffset(W, H, W / 2 - cx, 0, W, H); }
  else if (!MV.open && W < 1100 && W >= 560 && (!$("#instr").hidden || !$("#demo").hidden)) { /* téléphone paysage : le guide couvre la gauche, on centre la vue dans la place restante */
    const g = !$("#instr").hidden ? $("#instr") : $("#demo"), gr = g.getBoundingClientRect().right, dx = Math.round(W / 2 - (gr + W) / 2);
    if (!(L.cam.view && L.cam.view.enabled && L.cam.view.offsetX === dx && L.cam.view.fullWidth === W && L.cam.view.fullHeight === H)) L.cam.setViewOffset(W, H, dx, 0, W, H);
  } else if (L.cam.view && L.cam.view.enabled) L.cam.clearViewOffset();
}
function knobGlow(kind) { for (const k of ["macro", "micro"]) { const m = X["knobM_" + k]; if (m) { m.emissive.setHex(0xffb020); m.emissiveIntensity = kind === k ? 0.55 : 0; } } }
function mvLegAvail() { return !!(MV.open && MVV && MVV.legN); }

function drawMicro() {
  const V = MVV; if (!V) return; const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const pr0 = $("#mv").getBoundingClientRect(), small = window.innerWidth <= 640, cw = $("#mv .mvc").offsetWidth;
  const avW = small ? window.innerWidth - 40 : pr0.width - cw - 34, avH = small ? window.innerHeight * 0.5 : pr0.height - 30;
  $("#mvZ").textContent = fmt(MV.z / 1000, 2) + " mm"; $("#mvZb").style.width = (100 * MV.z) / MAX_Z + "%";
  const css = Math.round(clamp(Math.min(avW, avH), 160, 720)); if (V.size !== css) { V.size = css; V.cv.style.width = V.cv.style.height = css + "px"; V.cv.width = V.cv.height = V.buf.width = V.buf.height = Math.round(css * dpr); }
  const D = V.cv.width, R0 = D / 2, b = V.buf.getContext("2d"), ctx = V.cv.getContext("2d"), S = ST.sl;
  if (S.on && S.tip && !ST.prep) ST.prep = genPrep();
  const P = S.on ? ST.prep : null, Q = S.on ? prepQ() : null, fov = fovUm(), sc = D / fov, cx0 = MV.pan[0], cy0 = MV.pan[1];
  const tx = (p) => [R0 + (p[0] - cx0) * sc, R0 + (p[1] - cy0) * sc];
  b.setTransform(1, 0, 0, 1, 0, 0); b.fillStyle = S.on ? (S.drop ? "#f4ece9" : "#f2efe6") : "#fbfaf4"; b.fillRect(0, 0, D, D);
  if (P && Q && P.cells.length) {
    const half = fov / 2 + 170, vis = P.cells.filter((c) => Math.abs(c.x - cx0) < half && Math.abs(c.y - cy0) < half), lo = sc < 0.3;
    for (const c of vis) drawCell(b, c, tx, sc, Q, lo);
    if (Q.amas) { b.save(); b.globalAlpha = 0.55; const tx2 = (p) => tx([p[0] + 13, p[1] + 9]); for (const c of vis) drawCell(b, c, tx2, sc, Q, lo); b.globalAlpha = 0.4; const tx3 = (p) => tx([p[0] - 9, p[1] + 15]); for (const c of vis) drawCell(b, c, tx3, sc, Q, lo); b.restore(); b.fillStyle = "rgba(90,30,55,.28)"; b.fillRect(0, 0, D, D); }
  }
  if (S.on) for (const bu of S.bubbles) { const c = tx([bu.x, bu.y]), r = bu.r * sc; if (c[0] + r < 0 || c[0] - r > D || c[1] + r < 0 || c[1] - r > D) continue; const g = b.createRadialGradient(c[0], c[1], r * 0.5, c[0], c[1], r); g.addColorStop(0, "rgba(255,255,255,0.25)"); g.addColorStop(0.72, "rgba(90,90,90,0.12)"); g.addColorStop(0.86, "rgba(25,25,25,0.85)"); g.addColorStop(1, "rgba(255,255,255,0)"); b.fillStyle = g; b.beginPath(); b.arc(c[0], c[1], r, 0, 7); b.fill(); }
  if (S.on && S.broken) { const R = rng(ST.seed + 999); b.strokeStyle = "rgba(30,30,30,.8)"; b.lineWidth = Math.max(1.2, 3 * sc); for (let k = 0; k < 3; k++) { let x = (R() - 0.5) * 2400, y = (R() - 0.5) * 900; const a = R() * 6.28; b.beginPath(); b.moveTo(...tx([x, y])); for (let j = 0; j < 9; j++) { x += Math.cos(a + (R() - 0.5) * 0.9) * 300; y += Math.sin(a + (R() - 0.5) * 0.9) * 300; b.lineTo(...tx([x, y])); } b.stroke(); } }
  const fq = focusQ(), blur = S.on ? Math.min(18, Math.max(0, fq - 0.45) * 1.5) * dpr + (S.wet ? 7 * dpr : 0) + (Q && Q.amas ? 2.6 * dpr : 0) : 0;
  const br = ST.lamp ? (0.3 + 0.85 * MV.light) * (0.5 + 0.5 * MV.diaph) * (Q && Q.amas ? 0.78 : 1) : 0, ct = (0.82 + (1 - MV.diaph) * 0.65) * (S.wet ? 0.6 : 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, D, D); ctx.save(); ctx.beginPath(); ctx.arc(R0, R0, R0, 0, 7); ctx.clip(); ctx.fillStyle = "#020203"; ctx.fillRect(0, 0, D, D);
  if (br > 0.02) {
    ctx.filter = `blur(${blur.toFixed(1)}px) brightness(${br.toFixed(3)}) contrast(${ct.toFixed(3)})`; ctx.drawImage(V.buf, 0, 0); ctx.filter = "none";
    if (P && MV.obj === 40 && sc > 0.5) { // repères des cellules classées (cercle blanc) et comptées (pastille pleine)
      const ft = Math.max(9, Math.min(16, 9 * sc)) | 0; ctx.font = `700 ${ft}px Arial`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const half = fov / 2 + 60, mark = (c, lab, full) => { if (Math.abs(c.x - cx0) > half || Math.abs(c.y - cy0) > half) return; const p = tx([c.x + c.w * 0.3, c.y - c.h * 0.28]), r = ft * 0.72; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fillStyle = full ? PHC[lab] : "rgba(255,255,255,.92)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = PHC[lab]; ctx.stroke(); ctx.fillStyle = full ? "#fff" : PHC[lab]; ctx.fillText(lab, p[0], p[1] + 0.5); };
      for (const c of P.cells) { const k = ST.cnt.get(c.id); if (k && k.lab !== "I") mark(c, k.lab, true); }
      for (const [id, lab] of ST.cls) mark(P.cells[id], lab, false);
    }
    if (S.on && MV.obj === 40) { const rs = retUm() * sc; ctx.strokeStyle = "rgba(10,10,14,.75)"; ctx.lineWidth = Math.max(1.5, 2 * dpr); ctx.strokeRect(R0 - rs / 2, R0 - rs / 2, rs, rs); ctx.strokeStyle = "rgba(10,10,14,.25)"; ctx.lineWidth = 1; for (const f of [1 / 3, 2 / 3]) { ctx.beginPath(); ctx.moveTo(R0 - rs / 2 + rs * f, R0 - rs / 2); ctx.lineTo(R0 - rs / 2 + rs * f, R0 + rs / 2); ctx.moveTo(R0 - rs / 2, R0 - rs / 2 + rs * f); ctx.lineTo(R0 + rs / 2, R0 - rs / 2 + rs * f); ctx.stroke(); } }
    for (const [x, y, r] of [[0.32, 0.27, 0.012], [0.71, 0.62, 0.008]]) { const g = ctx.createRadialGradient(x * D, y * D, 0, x * D, y * D, r * D); g.addColorStop(0, `rgba(60,55,50,${0.28 * br})`); g.addColorStop(1, "rgba(60,55,50,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x * D, y * D, r * D, 0, 7); ctx.fill(); }
  }
  const vg = ctx.createRadialGradient(R0, R0, R0 * 0.55, R0, R0, R0); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(0.85, "rgba(0,0,0,.18)"); vg.addColorStop(1, "rgba(0,0,0,.85)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, D, D); ctx.restore();
  $("#mvG").textContent = "×" + Gnow(); $("#mvF").textContent = "objectif ×" + MV.obj + " · oculaire ×" + MV.oc + " · champ ≈ " + (fov >= 1000 ? fmt(fov / 1000, 1) + " mm" : Math.round(fov) + " µm");
  document.querySelectorAll("#mvObj button").forEach((x) => x.classList.toggle("on", +x.dataset.o === MV.obj)); document.querySelectorAll("#mvOc button").forEach((x) => x.classList.toggle("on", +x.dataset.c === MV.oc));
  $("#mvT").textContent = !ST.lamp ? "Lampe éteinte : allume-la (menu du microscope)." : !S.on ? "Aucune lame sur la platine." : MV.obj === 40 ? "Clique une cellule en division du cadre et choisis sa phase. Fais glisser l'image pour changer de champ ; molette : vis micrométrique." : "Fais glisser l'image pour déplacer la lame. Molette de la souris sur l'image : vis micrométrique.";
  const k = countsOf(), pend = ST.cls.size; $("#mvCnt").innerHTML = PH.map((p) => `<i style="background:${PHC[p]}">${p}</i> ${k[p]}`).join(" · ") + `<br>total N = ${k.N}${pend ? " · " + pend + " classée(s) à compter" : ""}`;
  $("#mvCount").disabled = MV.obj !== 40; $("#mvClear").hidden = !k.N;
  drawMvLegend(P, Q, sc, tx, dpr, fq, br);
}
function drawMvLegend(P, Q, sc, tx, dpr, fq, br) {
  const V = MVV, el = V.leg, show = !window.__legOff, items = [], k = 1 / dpr, S0 = V.size / 2; V.legN = 0;
  const T = (p) => { const t = tx(p); return [t[0] * k, t[1] * k]; }, inC = (a) => Math.hypot(a[0] - S0, a[1] - S0) < S0 * 0.9;
  if (P && Q && P.cells.length && br > 0.15 && fq < 2.2) {
    if (Gnow() < 100) {
      if (P.tipZ) { items.push({ a: T([-1230, 0]), t: "coiffe", m: "extrémité de la racine", c: "#7a6a5a" }); items.push({ a: T([-350, 120]), t: ST.fini ? "méristème" : "petites cellules serrées", m: ST.fini ? "zone de divisions" : "gros noyau", c: "#a3306f" }); }
      items.push({ a: T([1500, -150]), t: ST.fini ? "zone d'élongation" : "cellules allongées", m: ST.fini ? "les cellules ne se divisent plus" : "petit noyau", c: "#3f6fa3" });
    } else if (!Q.amas) {
      const near = (f) => P.cells.filter((c) => f(c) && !isBurst(c, Q)).map((c) => ({ c, d: Math.hypot(c.x - MV.pan[0], c.y - MV.pan[1]) })).filter((o) => o.d < fovUm() * 0.36).sort((a, b) => a.d - b.d)[0];
      const ci = near((c) => c.ph === "I");
      if (ci) { const c = ci.c, nx = c.z === "e" ? c.ex * c.w : 0; items.push({ a: T([c.x + c.ox + nx * Math.cos(c.a), c.y + c.oy + nx * Math.sin(c.a)]), t: "noyau", m: "chromatine colorée", c: "#7a1838" }); items.push({ a: T([c.x + c.ox, c.y + c.oy - c.h * 0.46]), t: "paroi", m: "membrane squelettique", c: "#8a7a5a" }); }
      if (ST.fini) for (const p of ["P", "M", "A", "T"]) { const o = near((c) => c.ph === p); if (o) items.push({ a: T([o.c.x + o.c.ox, o.c.y + o.c.oy]), t: PHN[p], c: PHC[p] }); }
      else { const o = near((c) => c.ph !== "I"); if (o) items.push({ a: T([o.c.x + o.c.ox, o.c.y + o.c.oy]), t: "chromosomes", m: "cellule en division", c: "#5d1036" }); }
      if (MV.obj === 40) { const rs = retUm() * sc * k; items.push({ a: [S0 - rs / 2, S0 - rs / 2], t: "cadre de comptage", c: "#1d2836" }); }
    }
  }
  for (let n = items.length - 1; n >= 0; n--) if (!inC(items[n].a)) items.splice(n, 1);
  V.legN = items.length; const svg = el.querySelector("svg"), tags = el.querySelector(".tags"), ttl = el.querySelector(".ttl");
  if (!show || !items.length) { svg.innerHTML = ""; tags.innerHTML = ""; ttl.textContent = ""; return; }
  const Sz = V.size; items.forEach((i) => (i.s = i.a[0] < Sz / 2 ? "L" : "R"));
  for (const side of ["L", "R"]) { const g = items.filter((i) => i.s === side).sort((a, b) => a.a[1] - b.a[1]); g.forEach((i, n) => { i.x = side === "L" ? 8 : Sz - 8; i.y = clamp(i.a[1], 16, Sz - 16); if (n && i.y - g[n - 1].y < 40) i.y = g[n - 1].y + 40; }); }
  if (Sz < 340) { const Lg = items.filter((i) => i.s === "L"); items.filter((i) => i.s === "R").forEach((i) => { for (const o of Lg) if (Math.abs(i.y - o.y) < 40) i.y = o.y + (o.y > Sz / 2 ? -42 : 42); i.y = clamp(i.y, 16, Sz - 16); }); } /* petit oculaire : étiquettes gauche et droite se chevaucheraient */
  ttl.textContent = ST.fini ? "Résultat de l'observation" : "";
  tags.innerHTML = items.map((i) => `<div class="tag ${i.s === "L" ? "" : "L"}" style="--c:${i.c};left:${i.x}px;top:${i.y}px">${i.t}${i.m ? "<small>" + i.m + "</small>" : ""}</div>`).join("");
  svg.innerHTML = items.map((i) => `<line x1="${i.a[0]}" y1="${i.a[1]}" x2="${i.x}" y2="${i.y}" stroke="#ffffff" stroke-width="3.5" opacity=".75"/><line x1="${i.a[0]}" y1="${i.a[1]}" x2="${i.x}" y2="${i.y}" stroke="${i.c}" stroke-width="2"/><circle cx="${i.a[0]}" cy="${i.a[1]}" r="4" fill="none" stroke="${i.c}" stroke-width="2"/>`).join("");
}

/* ------------------------------------------------------------ classer et compter les cellules du cadre */
function countsOf() { const k = { I: 0, P: 0, M: 0, A: 0, T: 0, N: 0 }; for (const v of ST.cnt.values()) { k[v.lab]++; k.N++; } return k; }
function realOf() { const k = { I: 0, P: 0, M: 0, A: 0, T: 0, N: 0 }; for (const v of ST.cnt.values()) { k[v.ph]++; k.N++; } return k; }
const inRet = (c, rs = retUm()) => Math.abs(c.x - MV.pan[0]) < rs / 2 && Math.abs(c.y - MV.pan[1]) < rs / 2;
function canClassify(quiet) {
  const S = ST.sl, Q = prepQ(), say = (m) => { if (!quiet || quiet === "warn") toast(m, "bad"); return false; };
  if (!S.on || !ST.prep || !ST.prep.cells.length) return say("Aucune préparation sur la platine.");
  if (!ST.lamp) return say("Allume d'abord la lampe.");
  if (MV.obj !== 40) return say("Classe et compte les cellules au fort grossissement (objectif ×40).");
  if (focusQ() >= 1.6 || S.wet) return say("L'image n'est pas nette : règle la vis micrométrique.");
  if (Q.amas) { ST.flags.tryAmas = true; once("tryAmas", "warn", "Les cellules sont superposées en plusieurs couches : impossible de distinguer chaque cellule et ses chromosomes.", S.tip.h < 0.6 ? "noHcl" : "noSquash"); return say("Cellules superposées : on ne distingue pas chaque cellule."); }
  return true;
}
function cellAt(px, py) {
  const P = ST.prep, s = MVV.size / fovUm(), x = MV.pan[0] + (px - MVV.size / 2) / s, y = MV.pan[1] + (py - MVV.size / 2) / s, gx = Math.floor(x / 100), gy = Math.floor(y / 100);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const c of P.grid.get(gx + i + "," + (gy + j)) || []) { const dx = x - c.x - c.ox, dy = y - c.y - c.oy, ca = Math.cos(-c.a), sa = Math.sin(-c.a), u = dx * ca - dy * sa, v = dx * sa + dy * ca; if (Math.abs(u) < c.w / 2 && Math.abs(v) < c.h / 2) return c; }
  return null;
}
function mvClick(px, py, cx, cy) {
  if (!canClassify()) return; const c = cellAt(px, py); if (!c) return toast("Clique sur une cellule.");
  if (!inRet(c)) return toast("Classe les cellules à l'intérieur du cadre de comptage.");
  if (ST.cnt.has(c.id)) return toast("Cette cellule est déjà comptée.");
  if (isBurst(c, prepQ())) { once("burstClick", "warn", "Cellule éclatée par l'écrasement : ses chromosomes sont dispersés, sa phase ne se reconnaît plus.", "squashHard"); return toast("Cellule éclatée : sa phase ne se reconnaît plus.", "bad"); }
  const m = $("#menu"), cur = ST.cls.get(c.id); m.style.zIndex = 12;
  m.innerHTML = `<div class="mh"><span>Phase de cette cellule ?</span><button type="button" class="mq">? aide</button></div><div class="minfo">${prepQ().c < 0.7 ? "Coloration pâle : regarde bien les chromosomes." : "Regarde le noyau ou les chromosomes."}</div>`;
  m.querySelector(".mq").onclick = () => { closeMenu(); openPanel(); log("info", "Rappel : reconnaître les phases.", "phases"); };
  for (const p of PH) { const b = document.createElement("button"); b.type = "button"; b.className = "mi"; b.innerHTML = `<span class="ic" style="color:${PHC[p]};font-weight:700">${p}</span><span>${PHN[p][0].toUpperCase() + PHN[p].slice(1)}</span>${cur === p ? "<small>choix actuel</small>" : ""}`; b.onclick = () => { closeMenu(); classify(c.id, p); }; m.append(b); }
  if (cur) { const b = document.createElement("button"); b.type = "button"; b.className = "mi danger"; b.innerHTML = `<span class="ic">✖</span><span>Retirer mon choix</span>`; b.onclick = () => { closeMenu(); ST.cls.delete(c.id); MV.dirty = true; }; m.append(b); }
  m.hidden = false; const r = m.getBoundingClientRect(); m.style.left = clamp(cx + 12, 8, window.innerWidth - r.width - 8) + "px"; m.style.top = clamp(cy - 20, 8, window.innerHeight - r.height - 8) + "px";
}
function classify(id, p) { ST.cls.set(id, p); MV.dirty = true; once("cls1", "info", "Première cellule classée : " + PHN[p] + ". Classe toutes les cellules en division du cadre, puis « Compter le cadre ».", "phases"); }
function countField() {
  if (!canClassify("warn")) return; const P = ST.prep, Q = prepQ(), rs = retUm(); let n = 0, ne = 0, nb = 0;
  for (const c of P.cells) { if (!inRet(c, rs) || ST.cnt.has(c.id)) continue; if (isBurst(c, Q)) { nb++; continue; } const lab = ST.cls.get(c.id) || "I"; ST.cnt.set(c.id, { lab, ph: c.ph, z: c.z }); n++; if (c.z !== "m") ne++; }
  ST.cls.clear(); MV.dirty = true; if (!n) return toast("Toutes les cellules de ce cadre sont déjà comptées : déplace la lame vers un autre champ.");
  ST.fields++; const k = countsOf();
  log("good", "Champ " + ST.fields + " compté : " + n + " cellules ajoutées (total N = " + k.N + ").", "count");
  if (ne > n / 2) { ST.flags.elongField = true; log("warn", "Ce champ n'est pas dans le méristème : les cellules y sont allongées (ou dans la coiffe) et ne se divisent pas.", "field"); }
  if (nb) once("burstCount", "warn", nb + " cellule(s) éclatée(s) dans le cadre n'ont pas pu être comptées.", "squashHard");
  if (Q.c < 0.7) ST.flags.palCount = true;
  ST.tblPend = true; renderTable();
}
function clearCount() { if (!ST.cnt.size) return; ST.cnt.clear(); ST.cls.clear(); ST.fields = 0; MV.dirty = true; renderTable(); log("info", "Comptage effacé : tu peux recompter.", "count"); }

/* ------------------------------------------------------------ rendu à la demande, caméra, souris */
const L = {};
const RD = { a: new Float64Array(8192), s: new Float64Array(4096), n: 0, ns: 0, np: -1, nsp: -1, ch: false, chS: false, last: 0 };
function rdW(x) { if (RD.n >= RD.a.length) { const b = new Float64Array(RD.a.length * 2); b.set(RD.a); RD.a = b; } if (RD.a[RD.n] !== x) { RD.a[RD.n] = x; RD.ch = true; } RD.n++; }
function rdS(x) { if (RD.ns >= RD.s.length) { const b = new Float64Array(RD.s.length * 2); b.set(RD.s); RD.s = b; } if (RD.s[RD.ns] !== x) { RD.s[RD.ns] = x; RD.chS = true; } RD.ns++; }
function rdTex(t) { if (!t) return; rdW(t.id); rdW(t.version); }
function rdMat(m) { if (!m) return; rdW(m.id); rdW(m.version); rdW(m.opacity); rdW(m.visible ? 1 : 0); if (m.color) { rdW(m.color.r); rdW(m.color.g); rdW(m.color.b); } if (m.emissive) { rdW(m.emissive.r); rdW(m.emissive.g); rdW(m.emissive.b); rdW(m.emissiveIntensity); } rdTex(m.map); rdTex(m.emissiveMap); }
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
    if (g) { rdW(g.id); if (p) { rdW(p.version); rdW(p.count); } }
    if (Array.isArray(o.material)) o.material.forEach(rdMat); else rdMat(o.material);
    if (o.castShadow) { rdS(o.id); for (let i = 0; i < 16; i++) rdS(e[i]); if (g) rdS(g.id); }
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
  const ctl = new THREE.OrbitControls(cam, R.domElement); Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, minDistance: 0.06, maxDistance: 2.6, maxPolarAngle: Math.PI * 0.48, enablePan: true, screenSpacePanning: true, panSpeed: 0.5, rotateSpeed: 0.6 }); ctl.target.set(0, BENCH + 0.15, -0.15);
  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x6f6b66, 0.55));
  const sun = new THREE.DirectionalLight(0xfff3e4, 1.25); sun.position.set(1.8, 4.4, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.2, bottom: -1.2, near: 1, far: 9 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.012; sun.shadow.radius = 4; sun.target.position.set(0, BENCH, -0.2); scene.add(sun, sun.target);
  const back = new THREE.DirectionalLight(0xdbe7ff, 0.35); back.position.set(0, 2.6, -3); scene.add(back);
  initMats(); buildRoom(scene); const g = new THREE.Group(); g.position.set(0, BENCH, 0); scene.add(g); Object.assign(L, { g }); buildBench(g); linColors(scene); g.updateMatrixWorld(true);
  Object.assign(L, { R, scene, cam, ctl, el, g, tw: null, ray: new THREE.Raycaster(), ptr: new THREE.Vector2() });
  const fit = () => { R.setSize(window.innerWidth, window.innerHeight, false); cam.aspect = window.innerWidth / window.innerHeight; cam.updateProjectionMatrix(); MV.dirty = true; }; window.addEventListener("resize", fit); fit();
  let down = null; const pick = (ev) => { L.ptr.set((ev.clientX / window.innerWidth) * 2 - 1, -(ev.clientY / window.innerHeight) * 2 + 1); L.ray.setFromCamera(L.ptr, cam); for (const h of L.ray.intersectObjects(g.children, true)) { let o = h.object, vis = true; while (o) { if (o.visible === false) { vis = false; break; } o = o.parent; } if (!vis) continue; if (h.object.userData.tool) return h.object.userData.tool; } return null; };
  L.pick = pick;
  R.domElement.addEventListener("pointerdown", (ev) => { closeMenu(); showTip(null); down = { x: ev.clientX, y: ev.clientY, t: performance.now() }; });
  R.domElement.addEventListener("pointermove", (ev) => { if (down) return; const n = pick(ev); el.classList.toggle("hot", !!n); showTip(n, ev.clientX, ev.clientY); });
  R.domElement.addEventListener("pointerleave", () => showTip(null));
  const upp = (ev) => { if (!down) return; const short = Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 8 && performance.now() - down.t < 400; if (short) onClick(pick(ev), ev.clientX, ev.clientY); down = null; };
  R.domElement.addEventListener("pointerup", upp); R.domElement.addEventListener("pointercancel", () => { down = null; });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeMenu(); if (MV.open) closeView(); else $("#exao").hidden = true; } });
  R.domElement.addEventListener("dblclick", () => { if (ST.cur && ST.cur.cam) look(ST.cur.cam); });
  let pend = false; const raf = (f) => { if (pend) return; pend = true; requestAnimationFrame((t) => { pend = false; f(t); }); };
  let prev = performance.now(); const loop = (now) => { raf(loop); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; tick(dt * demoMul(), dt); ctl.update(); viewOffset(); if (aRedessiner(R, scene, cam)) R.render(scene, cam); placeLabels(); }; raf(loop); setInterval(() => { if (performance.now() - prev > 250) loop(performance.now()); }, 120);
}
function focusCam(c) { if (!c) return; const p1 = new THREE.Vector3(c.p[0], BENCH + c.p[1], c.p[2]), q1 = new THREE.Vector3(c.t[0], BENCH + c.t[1], c.t[2]); if (L.cam.position.distanceTo(p1) < 0.01 && L.ctl.target.distanceTo(q1) < 0.01) return; L.tw = { t0: performance.now(), p0: L.cam.position.clone(), p1, q0: L.ctl.target.clone(), q1 }; }

/* ------------------------------------------------------------ simulation : chaque image */
const COL0 = [0.953, 0.937, 0.894], COLH = [0.91, 0.87, 0.78], COLS = [0.5, 0.1, 0.24], COLE = [0.34, 0.05, 0.15];
function tint(mat, h, c, dark) { const k = Math.round(h * 50) + "|" + Math.round(c * 50) + "|" + dark; if (mat.userData.k === k) return; mat.userData.k = k; const a = COL0.map((v, i) => lerp(v, COLH[i], h)), t = dark ? COLE : COLS, f = dark ? c : c * 0.85; mat.color.setRGB(lerp(a[0], t[0], f), lerp(a[1], t[1], f), lerp(a[2], t[2], f)).convertSRGBToLinear(); }
function tick(dt, rdt = dt) {
  /*maj-positions*/ L.g.updateMatrixWorld();
  /*legende-tick*/ try { legendTick(); } catch (e) { console.error(e); }
  if ($("#overlay").hidden === false) { if (MV.open && MV.dirty) { MV.dirty = false; drawMicro(); } return; }
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt);
  /*camera-suivi*/ if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q[0] && ST.q[0].obj && ST.q[0].obj.parent && !L.tw && !CAM_FIX.has(camFocus) && !MV.open) { const wp = new THREE.Vector3(); ST.q[0].obj.getWorldPosition(wp); wp.y -= 0.03; const d = wp.sub(L.ctl.target).multiplyScalar(Math.min(1, dt * 3)); L.ctl.target.add(d); L.cam.position.add(d); } if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); }
  for (const m of LIQS) m.emissive.copy(m.color).multiplyScalar(0.45);
  L.g.updateMatrixWorld();
  dropTick(dt); if (X.steam) X.steam.tick(Math.min(dt, 0.1));
  if (ST.fall) { const f = ST.fall; f.t += dt; const k = clamp(f.t / f.dur, 0, 1); X.drop.visible = k < 1; X.drop.position.lerpVectors(f.a, f.b, k); X.drop.position.y = lerp(f.a.y, f.b.y, k * k); if (k >= 1) ST.fall = null; }
  if (ST.tipFall) { const f = ST.tipFall; f.t += dt; const k = clamp(f.t / f.dur, 0, 1); X.tips.position.lerpVectors(f.a, f.b, k); X.tips.position.y = lerp(f.a.y, f.b.y, k * k); if (k >= 1) { X.tips.rotation.set(...f.rot); ST.tipFall = null; } }
  // temps de l'expérience (accéléré, mais pas pendant un geste) : fixation, hydrolyse, coloration
  const lot = ST.lot, dtm = (dt * (isBusy() ? 1 : ST.acc)) / 60;
  if (lot && lot.n > 0 && lot.at !== "bin") { ST.simT += dtm; if (lot.at === "fix") lot.tFix += dtm; else if (lot.at === "hcl") lot.tH += dtm; else if (lot.at === "orc") lot.tO += dtm; }
  if (lot) tint(X.tipM, lot.noHcl ? 0 : hOf(lot.tH), cOf(lot.tO), false), tint(X.tipEndM, lot.noHcl ? 0 : hOf(lot.tH), cOf(lot.tO), true);
  if (ST.sl.tip) { const t = ST.sl.tip; tint(X.slTipM, t.h, t.c, true); }
  X.lcdF.set("FIX " + (lot ? clk(lot.tFix) : "--:--")); X.lcdH.set("HCl " + (lot && (lot.tH > 0 || lot.at === "hcl") ? clk(lot.tH) : "--:--")); X.lcdO.set("ORC " + (lot && (lot.tO > 0 || lot.at === "orc") ? clk(lot.tO) : "--:--"));
  // microscope : vis maintenues, mise au point automatique de la démo, observation enregistrée
  knobGlow(MV.hold ? MV.hold.kind : MV.goal ? MV.goal.kind : null);
  if (MV.hold) { const rate = MV.hold.kind === "macro" ? 1500 : 9; moveZ(MV.hold.dir * rate * rdt * (ST.demo ? demoMul() : 1)); }
  if (MV.goal) { const G = MV.goal, rate = (G.kind === "macro" ? 1500 : 9) * rdt * demoMul(), d = G.z - MV.z; if (Math.abs(d) <= rate) { MV.z = G.z; MV.goal = null; } else MV.z += Math.sign(d) * rate; stage3d(); MV.dirty = true; }
  if (MV.panGoal) { const G = MV.panGoal, d = [G[0] - MV.pan[0], G[1] - MV.pan[1]], l = Math.hypot(d[0], d[1]), v = 900 * rdt * demoMul(); if (l <= v) { MV.pan = G.slice(); MV.panGoal = null; } else { MV.pan[0] += (d[0] / l) * v; MV.pan[1] += (d[1] / l) * v; } MV.dirty = true; }
  const S = ST.sl;
  if (MV.open && S.on && S.tip && ST.lamp && MV.light > 0.15 && focusQ() < 1.6 && !S.wet && !S.seen[MV.obj]) {
    S.seen[MV.obj] = true; if (MV.obj === 40 && !S.seen[4] && !S.seen[10]) { ST.flags.skipLow = true; once("skipLow", "warn", "Observation directe au fort grossissement : on commence par l'objectif ×4 pour trouver le méristème.", "low"); }
    log("good", "Image nette de la préparation à G = ×" + Gnow() + ".", MV.obj === 4 ? "low" : "micro");
  }
  if (MV.open && (MV.dirty || performance.now() - MV.last > 1000)) { MV.dirty = false; MV.last = performance.now(); drawMicro(); }
  const sp = $("#btnSpeed"); if (sp && sp.dataset.v !== String(ST.acc)) { sp.dataset.v = String(ST.acc); sp.textContent = "⏩ ×" + ST.acc; }
  updGuide();
}
function placeLabels() {
  const box = $("#labels"), g = ST.cur, overlayUp = $("#overlay").hidden === false, showMain = g && ST.guide && !ST.demo && !overlayUp && !MV.open;
  if (!showMain) { box.innerHTML = ""; return; }
  if (!box.firstChild) box.innerHTML = '<div class="ring"></div><div class="chip"><span class="k"></span> <span class="v"></span></div>';
  const [ring, chip] = box.children, t = TOOLS[g.on], v = t ? t.anchor.clone() : null; if (t) { t.obj.localToWorld(v); v.project(L.cam); }
  if (!t || v.z > 1) ring.style.display = chip.style.display = "none";
  else { const x = ((v.x + 1) / 2) * window.innerWidth, y = ((1 - v.y) / 2) * window.innerHeight; ring.style.display = chip.style.display = ""; ring.style.left = chip.style.left = x + "px"; ring.style.top = chip.style.top = y + "px"; chip.querySelector(".k").textContent = g.k; chip.querySelector(".v").textContent = g.v ? "· " + g.v : ""; }
}
function openPanel() {
  const lot = ST.lot, S = ST.sl, k = countsOf();
  const rows = [["Racines", lot ? (lot.zone === "tip" ? "extrémités (≈ 1 cm)" : "segments de la zone d'élongation") + " · " + ({ fix: "dans le fixateur", hcl: "dans l'HCl à 60 °C", orc: "dans l'orcéine" }[lot.at] || "—") + " · reste " + lot.n : "pas encore coupées"],
    ["Temps", lot ? "fixation " + clk(lot.tFix) + " · HCl " + (lot.noHcl ? "aucune" : clk(lot.tH)) + " · orcéine " + clk(lot.tO) : "—"],
    ["Lame", (S.drop ? "goutte d'orcéine" : "pas de goutte") + " · " + (S.tip ? "extrémité de racine" : "pas de racine") + " · " + (S.lam === 1 ? "lamelle" : S.lam === 2 ? "lamelle à plat (bulles)" : "sans lamelle") + " · " + ["non écrasée", "écrasée", "écrasée trop fort"][S.squash] + (S.on ? " · sur la platine" : "") + (S.broken ? " · lamelle fêlée" : "")],
    ["Microscope", (ST.lamp ? "lampe allumée" : "lampe éteinte") + " · objectif ×" + MV.obj + " · oculaire ×" + MV.oc + " · G = ×" + Gnow()],
    ["Comptage", k.N ? PH.map((p) => p + " " + k[p]).join(" · ") + " · N = " + k.N + " (" + ST.fields + " champ(s))" : "aucune cellule comptée"], ["Essai nº", String(ST.attempts)]];
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}

/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o)), lot = ST.lot, S = ST.sl, busyLot = lot && lot.n > 0 && lot.at !== "bin";
  if (name === "oignon" || name === "ciseaux") { if (!busyLot) { I("✂", "Couper l'extrémité de 3 racines (≈ 1 cm) → fixateur", () => cutTips("tip")); I("✂", "Couper 3 segments plus haut (2 à 3 cm du bout) → fixateur", () => cutTips("elong"), { d: true }); } else I("ℹ", "Racines déjà coupées", () => toast("Les racines coupées sont en préparation : suis-les avec le minuteur.")); }
  if (name === "fix" || (name === "pince" && lotIn("fix"))) { if (lotIn("fix")) { I("🥢", "Racines → tube d'HCl au bain-marie (hydrolyse)", toHcl, { s: "fixées depuis " + clk(lot.tFix) }); I("🥢", "Racines → orcéine, sans hydrolyse", () => toOrc("fix"), { d: true }); } else if (name === "fix") I("ℹ", "Fixateur : alcool + acide acétique", () => toast("Les extrémités coupées tombent directement dans ce fixateur.")); }
  if (name === "hcl" || (name === "pince" && lotIn("hcl"))) { if (lotIn("hcl")) I("🥢", "Racines → verre de montre d'orcéine", () => toOrc("hcl"), { s: "dans l'HCl depuis " + clk(lot.tH) }); else if (name === "hcl") I("ℹ", "HCl 1 mol/L à 60 °C", () => toast("Tube d'HCl dans le bain-marie à 60 °C : on y met les racines fixées.")); }
  if (name === "bain") I("🌡", "Lire la température : 60 °C", () => { look("bain"); toast("Bain-marie réglé à 60 °C : l'hydrolyse se fait à chaud."); });
  if (name === "orc" || (name === "pince" && lotIn("orc"))) { if (lotIn("orc") && !S.tip && !S.on && !S.lam) I("🥢", "Une extrémité de racine → lame (dans la goutte)", tipToSlide, { s: "colorée depuis " + clk(lot.tO) }); else if (name === "orc") I("ℹ", "Orcéine acétique", () => toast(lotIn("orc") ? "Racines en coloration : " + clk(lot.tO) + " (10 min conseillées)." : "Colorant des chromosomes : les racines hydrolysées y restent 10 min.")); }
  if (name === "pince" && !items.length) I("ℹ", "Pince fine", () => toast("Elle transporte les racines d'un bain à l'autre (clique sur le récipient)."));
  if (name === "orcfl") { if (!S.lam && !S.on) I("💧", "Une goutte d'orcéine au centre de la lame", dropOn); else I("ℹ", "Orcéine acétique", () => toast("Une goutte se dépose sur la lame avant la racine.")); }
  if (name === "lame") {
    if (!S.on) {
      if (!S.lam) I("💧", "Déposer une goutte d'orcéine", dropOn, { s: "flacon compte-gouttes" });
      if (!S.tip && !S.lam && lotIn("orc")) I("🥢", "Y placer une extrémité de racine colorée", tipToSlide, { s: clk(lot.tO) + " dans l'orcéine" });
      if (!S.lam && (S.tip || S.drop)) { I("🔲", "Poser la lamelle (inclinée, descendue doucement)", () => lamelle(false)); I("🔲", "Lâcher la lamelle à plat", () => lamelle(true), { d: true }); }
      if (S.lam) { I("✏", "Écraser : tapoter la lamelle avec la gomme du crayon", () => squash(false)); I("✏", "Écraser très fort", () => squash(true), { d: true }); }
      if (S.tip) I("🔬", "Placer sur la platine du microscope", slideToStage);
      if (S.tip || S.drop) I("🗑", "Jeter la préparation", trashSlide, { d: true });
    } else { I("🔬", "Regarder dans l'oculaire", openView); I("⬆", "Retirer de la platine", slideBack); }
    if (!items.length) I("ℹ", "Lame propre", () => toast("Une goutte d'orcéine, une extrémité de racine colorée, la lamelle, puis écraser."));
  }
  if (name === "crayon") { if (S.lam && !S.on) { I("✏", "Écraser : tapoter la lamelle avec la gomme", () => squash(false)); I("✏", "Écraser très fort", () => squash(true), { d: true }); } else I("ℹ", "Crayon à gomme", () => toast(S.on ? "Retire d'abord la lame de la platine." : "On écrase à travers la lamelle : pose-la d'abord.")); }
  if (name === "lamelles") I("ℹ", "Lamelles 22 × 22 mm", () => toast("Elles se posent depuis le menu de la lame."));
  if (name === "micro") {
    I(ST.lamp ? "⏻" : "💡", ST.lamp ? "Éteindre la lampe" : "Allumer la lampe", () => setLamp(!ST.lamp));
    I("🔬", "Regarder dans l'oculaire", openView);
    if (!S.on && S.tip) I("⬇", "Placer la lame sur la platine", slideToStage);
    if (S.on) I("⬆", "Retirer la lame", slideBack);
  }
  if (name === "minuteur") I("⏱", "Temps des racines dans chaque bain", () => toast(lot ? "Fixateur " + clk(lot.tFix) + " · HCl " + clk(lot.tH) + " · orcéine " + clk(lot.tO) + " (conseillé : 10 · 6 · 10 min)." : "Aucune racine coupée."));
  if (name === "bin") I("🗑", "Tout vider et recommencer (nouvel essai)", emptyAll, { d: true });
  return items;
}
function emptyAll() { if (isBusy()) return busyToast(); closeView(); resetState(true); look("wide"); log("info", "Paillasse vidée et nettoyée : essai nº " + ST.attempts + " (un autre oignon germé).", null); }
const NAMES = { oignon: "Oignon germé", ciseaux: "Ciseaux fins", pince: "Pince fine", fix: "Fixateur", hcl: "Tube d'HCl 1 mol/L", bain: "Bain-marie à 60 °C", orc: "Orcéine acétique (verre de montre)", orcfl: "Flacon d'orcéine acétique", lame: "Lame", lamelles: "Lamelles", crayon: "Crayon à gomme", micro: "Microscope optique", minuteur: "Minuteur", bin: "Déchets" };
const INFO = {
  oignon: "<b>Oignon germé</b> : ses racines poussent par leur extrémité, où les cellules se divisent par mitose.",
  ciseaux: "<b>Ciseaux fins</b> : coupent l'extrémité des racines (≈ 1 cm).",
  pince: "<b>Pince fine</b> : transporte les racines d'un bain à l'autre, puis une extrémité sur la lame.",
  fix: "<b>Fixateur</b> (alcool + acide acétique 3 : 1) : tue les cellules et les fige dans leur phase.",
  hcl: "<b>Acide chlorhydrique 1 mol/L</b> (ions H₃O⁺ et Cl⁻), à 60 °C : hydrolyse, les cellules se séparent. Corrosif.",
  bain: "<b>Bain-marie</b> : garde le tube d'HCl à 60 °C.",
  orc: "<b>Orcéine acétique</b> : colorant qui se fixe sur la chromatine et les chromosomes (rouge violacé).",
  orcfl: "<b>Flacon d'orcéine acétique</b> : une goutte sur la lame pour monter la racine.",
  lame: "<b>Lame</b> : goutte d'orcéine, extrémité de racine, lamelle, écrasement.",
  lamelles: "<b>Lamelles</b> : couvrent la préparation et transmettent l'écrasement.",
  crayon: "<b>Crayon à gomme</b> : on tapote la lamelle pour étaler les cellules en une seule couche.",
  micro: "<b>Microscope optique</b> : ×4 pour trouver le méristème, ×40 pour classer et compter les cellules. G = objectif × oculaire.",
  minuteur: "<b>Minuteur</b> : temps des racines dans le fixateur, l'HCl et l'orcéine.",
  bin: "<b>Déchets</b> : lames, lamelles et végétaux usagés.",
};
function showTip(name, x, y) {
  let t = $("#tip"); if (!t) { t = document.createElement("div"); t.id = "tip"; t.className = "tip"; document.body.append(t); }
  if (!name || !INFO[name] || !$("#menu").hidden || $("#overlay").hidden === false || MV.open) { t.hidden = true; return; }
  if (t.dataset.n !== name) { t.dataset.n = name; t.innerHTML = INFO[name]; }
  t.hidden = false; const r = t.getBoundingClientRect(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  t.style.left = lim(x + 16, 8, window.innerWidth - r.width - 8) + "px"; t.style.top = lim(y + 18, 8, window.innerHeight - r.height - 8) + "px";
}
const HELP_KEY = { oignon: 0, ciseaux: 1, fix: 2, hcl: 3, bain: 3, orc: 4, orcfl: 4, pince: 5, lame: 6, lamelles: 6, crayon: 6, micro: 7, minuteur: 8, bin: 9 };
function closeMenu() { const m = $("#menu"); m.hidden = true; m.style.zIndex = ""; }
function openMenu(name, x, y) {
  const items = menuFor(name); if (!items.length) return;
  if (items.length === 1 && !items[0].hold) { closeMenu(); stepFollow(name); items[0].run(); return; }
  const m = $("#menu"); m.style.zIndex = ""; m.innerHTML = `<div class="mh"><span>${NAMES[name] || name}</span><button type="button" class="mq">? aide</button></div>${INFO[name] ? `<div class="minfo">${INFO[name]}</div>` : ""}`;
  m.querySelector(".mq").onclick = () => { closeMenu(); openPanel(); const d = $("#toolHelp").children[HELP_KEY[name]]; if (d) { d.open = true; d.scrollIntoView({ block: "center" }); } };
  for (const it of items) { const b = document.createElement("button"); b.type = "button"; b.className = "mi" + (it.d ? " danger" : ""); b.innerHTML = `<span class="ic">${it.ic}</span><span>${it.t}</span>${it.s ? "<small>" + it.s + "</small>" : ""}`; b.onclick = () => { closeMenu(); stepFollow(name); it.run(); }; m.append(b); }
  m.style.maxHeight = window.innerHeight - 16 + "px"; m.style.overflowY = "auto";
  m.hidden = false; const r = m.getBoundingClientRect(); m.style.left = clamp(x + 12, 8, window.innerWidth - r.width - 8) + "px"; m.style.top = clamp(y - 20, 8, window.innerHeight - r.height - 8) + "px";
}
function onClick(name, x, y) { /*resultat-clic*/ if (name && ST.fini && RESVIEW[name] && camFocus !== RESVIEW[name]) { focusTool(name); return; } if (!name) return; focusTool(name); openMenu(name, x || window.innerWidth / 2, y || window.innerHeight / 2); }

/* ------------------------------------------------------------ tableau : effectifs notés seuls (d'après tes classements), calculs laissés à l'élève */
const QS = {
  q1: { t: "D'après tes effectifs, la phase de la mitose la plus longue est…", o: ["la prophase", "la métaphase", "l'anaphase", "la télophase"], ok: () => { const k = countsOf(), m = Math.max(k.P, k.M, k.A, k.T); return ["P", "M", "A", "T"].map((p, i) => (k[p] === m ? i : -1)).filter((i) => i >= 0); }, need: () => { const k = countsOf(); return k.N > 0 && k.P + k.M + k.A + k.T > 0; }, why: "duree" },
  q2: { t: "Plus une phase dure longtemps…", o: ["plus on trouve de cellules dans cette phase", "moins on trouve de cellules dans cette phase", "le nombre de cellules ne dépend pas de sa durée"], ok: () => [0], need: () => { const k = countsOf(); return k.N > 0 && k.P + k.M + k.A + k.T > 0; }, why: "duree" },
};
function want(key) { const k = countsOf(); if (!k.N) return null; if (key[0] === "p" && key.length === 2) return (k[key[1]] / k.N) * 100; const im = ((k.N - k.I) / k.N) * 100; if (key === "im") return im; if (key === "dm") return (r2(im) / 100) * CYCLE_H; return null; }
function checkAns(key, txt) {
  const v = parseFloat(String(txt).replace(/\s|%|h/gi, "").replace(",", ".")), w = want(key);
  if (w == null) { toast("Compte d'abord des cellules au microscope.", "bad"); return false; } if (isNaN(v)) { toast("Écris un nombre, par exemple 12,50.", "bad"); return false; }
  if (Math.abs(v - r2(w)) <= 0.0101 || (key === "dm" && Math.abs(v - (w)) <= 0.0101)) { ST.ans[key] = r2(w); log("good", (key === "im" ? "Indice mitotique" : key === "dm" ? "Durée de la mitose" : "Pourcentage de " + PHN[key[1]]) + " juste : " + fmt(r2(w), 2) + (key === "dm" ? " h" : " %") + ". Bravo !", key === "im" ? "IM" : key === "dm" ? "duree" : "pct"); toast("Bravo ! " + fmt(r2(w), 2), "good"); renderTable(); return true; }
  ST.miss++; log("warn", "Calcul refusé (" + (key === "im" ? "indice mitotique" : key === "dm" ? "durée de la mitose" : PHN[key[1]]) + ") : " + String(txt).trim() + ".", key === "im" ? "IM" : key === "dm" ? "duree" : "pct"); toast("Faux, refusé : recalcule (2 chiffres après la virgule).", "bad"); return false;
}
function checkQ(k, i) {
  const q = QS[k]; if (!q.need()) { toast("Compte d'abord des cellules en division.", "bad"); return false; }
  if (q.ok().includes(i)) { ST.ans[k] = i; log("good", "Réponse juste : " + q.t + " " + q.o[i] + ".", q.why); toast("Bravo ! " + q.o[i], "good"); renderTable(); return true; }
  ST.miss++; log("warn", "Réponse refusée : " + q.t, q.why); toast("Ce n'est pas ce que montrent tes effectifs : regarde le tableau.", "bad"); renderTable(); return false;
}
function renderTable(soft) {
  const box = $("#tbl"); if (!box || !ST.ans) return; const k = countsOf(), key = PH.map((p) => k[p]).join("|");
  if (ST.ansK !== key) { if (ST.ansK) ST.ans = {}; ST.ansK = key; }
  const sig = JSON.stringify([key, ST.ans]); if (soft && box.dataset.sig === sig) return; box.dataset.sig = sig;
  if (soft && box.contains(document.activeElement)) return;
  const inp = (kk, ph, unit) => ST.ans[kk] != null ? `<td class="ok">${fmt(ST.ans[kk], 2)} ${unit}<small>✓ Bravo !</small></td>` : !k.N ? '<td class="na">—</td>' : `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-a="${kk}" placeholder="${ph}" aria-label="${kk}"><button type="button" title="Valider">✓</button></td>`;
  const row = (p) => `<tr><td><b style="color:${PHC[p]}">${PHN[p][0].toUpperCase() + PHN[p].slice(1)}</b></td><td class="au">${k.N ? k[p] : "—"}</td>${inp("p" + p, "% = ?", "%")}</tr>`;
  const qrow = (kk) => { const q = QS[kk]; const cell = ST.ans[kk] != null ? `<td class="ok">${q.o[ST.ans[kk]]}<small>✓ Bravo !</small></td>` : !q.need() ? '<td class="na">— (à compter)</td>' : `<td class="in"><select data-q="${kk}" aria-label="${q.t}"><option value="">choisis…</option>${q.o.map((o, i) => `<option value="${i}">${o}</option>`).join("")}</select></td>`; return `<tr><td><b>${q.t}</b></td>${cell}</tr>`; };
  box.innerHTML = `<table class="mt st"><tr><th>Phase</th><th>Effectif<br>(tes classements)</th><th class="c">Pourcentage<br>des cellules</th></tr>${PH.map(row).join("")}<tr><td><b>Total</b></td><td class="au">N = ${k.N}</td><td class="na">${k.N ? ST.fields + " champ(s)" : "—"}</td></tr>
  <tr><td><b>Indice mitotique</b><small>IM = (P + M + A + T) / N × 100</small></td><td class="au">${k.N ? "P+M+A+T = " + (k.N - k.I) : "—"}</td>${inp("im", "IM = ?", "%")}</tr>
  <tr><td><b>Durée de la mitose</b><small>cycle de ${CYCLE_H} h (donnée)</small></td><td class="au">${k.N ? "IM × " + CYCLE_H + " h / 100" : "—"}</td>${inp("dm", "h = ?", "h")}</tr></table>
  <table class="mt st"><tr><th>Question</th><th>Ta réponse</th></tr>${Object.keys(QS).map(qrow).join("")}</table>`;
  box.querySelectorAll("input[data-a]").forEach((el) => { const kk = el.dataset.a, go1 = () => { if (!el.value.trim()) return; if (!checkAns(kk, el.value)) { el.value = ""; const td = el.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; el.focus(); } }; el.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") go1(); }); el.nextElementSibling.onclick = go1; });
  box.querySelectorAll("select[data-q]").forEach((s) => (s.onchange = () => { if (s.value !== "") checkQ(s.dataset.q, +s.value); }));
}
function showTable() { ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }

/* ------------------------------------------------------------ bilan : ce que tu as compté / ce que montrent vraiment les cellules */
function evaluate() { /*fini*/
  if (!ST.cnt.size && !ST.flags.tryAmas) { toast("Compte d'abord des cellules au microscope (objectif ×40, « Compter le cadre »).", "bad"); return; }
  closeView(true); ST.fini = true; MV.dirty = true; setTimeout(() => toast("Expérience finie : clique sur un objet pour voir son résultat légendé ; dans l'oculaire, la légende nomme les phases.", "good"), 1200);
  const k = countsOf(), r = realOf(), S = ST.sl, t = S.tip || {}, pts = [], im = k.N ? ((k.N - k.I) / k.N) * 100 : 0, imR = r.N ? ((r.N - r.I) / r.N) * 100 : 0;
  let at = 0, ta = 0, miss = 0, other = 0, ne = 0; for (const v of ST.cnt.values()) { if (v.ph === "A" && v.lab === "T") at++; else if (v.ph === "T" && v.lab === "A") ta++; else if (v.ph !== "I" && v.lab === "I") miss++; else if (v.ph !== v.lab) other++; if (v.z !== "m") ne++; }
  if (ST.flags.elongCut || t.zone === "elong") pts.push("Segments coupés à 2–3 cm du bout : seulement des cellules de la zone d'élongation, qui ne se divisent plus. Il faut l'extrémité de la racine (≈ 1 cm).");
  if (ne > r.N * 0.3) pts.push(ne + " cellules comptées hors du méristème (zone d'élongation ou coiffe) : elles ne se divisent pas, l'indice mitotique est faussement bas.");
  if (ST.flags.noHcl || (t.h != null && t.h < 0.6)) pts.push("Pas d'hydrolyse (ou trop courte) : les cellules sont restées soudées et superposées, on ne les distingue pas.");
  if (ST.flags.shortFix) pts.push("Fixation trop courte : les cellules sont moins bien figées.");
  if (S.tip && !S.squash) pts.push("Pas d'écrasement : l'extrémité de racine est restée épaisse, cellules superposées.");
  if (ST.flags.squashHard) pts.push("Écrasement trop fort : lamelle fêlée et cellules éclatées, chromosomes dispersés ; ces cellules n'ont pas pu être classées.");
  if (ST.flags.short || (t.c != null && t.c < 0.7)) pts.push("Coloration trop courte (" + clk(t.tO || 0) + " dans l'orcéine, 10 min conseillées) : chromosomes pâles, phases difficiles à reconnaître.");
  if (ST.flags.skipLow) pts.push("Observation commencée directement au fort grossissement : on commence par l'objectif ×4 pour trouver le méristème.");
  if (ST.flags.crash) pts.push("Lamelle écrasée par l'objectif ×40 : la vis macrométrique ne s'utilise qu'au faible grossissement.");
  if (ST.flags.wet) pts.push("Objectif ×40 plongé dans la goutte (pas de lamelle).");
  if (at + ta) pts.push("Confusion anaphase / télophase : " + (at ? at + " cellule(s) en anaphase classée(s) en télophase" : "") + (at && ta ? " et " : "") + (ta ? ta + " cellule(s) en télophase classée(s) en anaphase" : "") + ". Anaphase : chromatides en V en chemin vers les pôles ; télophase : deux amas aux pôles et une nouvelle paroi.");
  if (miss) pts.push(miss + " cellule(s) en division non repérée(s), comptée(s) comme en interphase.");
  if (other) pts.push(other + " autre(s) cellule(s) mal classée(s).");
  if (k.N < 100) pts.push("Seulement " + k.N + " cellules comptées : il en faut au moins 100 (plusieurs champs) pour des pourcentages fiables.");
  if (ST.miss) pts.push(ST.miss + " réponse(s) refusée(s) dans le tableau.");
  const nAns = ["pI", "pP", "pM", "pA", "pT", "im", "dm", "q1", "q2"].filter((x) => ST.ans[x] != null).length, ok = !pts.length && nAns === 9;
  const row = (p) => `<span>${PHN[p][0].toUpperCase() + PHN[p].slice(1)}</span><b>${k[p]} compté(s) · ${r[p]} en réalité</b>`;
  const o = $("#overlay"); o.hidden = false;
  o.innerHTML = `<div class="card"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · essai nº ${ST.attempts}</p><h1>${ok ? "Manipulations correctes : mitose observée et comptée" : "Observation à reprendre"}</h1>
  <div class="res">${PH.map(row).join("")}<span>Cellules comptées</span><b>N = ${k.N} (${ST.fields} champ(s))</b><span>Indice mitotique</span><b>${k.N ? fmt(im, 2) + " % d'après toi · " + fmt(imR, 2) + " % en réalité" : "non mesurable : aucune cellule distincte"}</b><span>Calculs et réponses justes</span><b>${nAns} / 9</b></div>
  <p>${r.N - r.I > 0 ? "Dans les cellules comptées, environ " + fmt(imR, 0) + " % sont en mitose au moment de la fixation. Ordre des phases de la mitose, de la plus fréquente à la plus rare : " + ["P", "M", "A", "T"].sort((x, y) => r[y] - r[x]).map((p) => PHN[p] + " (" + r[p] + ")").join(", ") + ". Plus une phase dure longtemps, plus on trouve de cellules dans cette phase. Avec un cycle de 20 h, durée d'une phase = (% de cellules dans la phase)/100 × 20 h." : "Aucune cellule en division dans ton comptage : les cellules comptées ne viennent pas du méristème, ou la préparation ne permet pas de les reconnaître."}</p>
  ${pts.length ? "<p><b>Ce qui a influencé le résultat :</b></p><ul>" + pts.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation relevée.</p>"}
  <div class="row"><button class="btn" id="again" type="button">Vider et recommencer</button><button class="btn ghost" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="seeLog" type="button">Voir le carnet</button></div></div>`;
  $("#again").onclick = () => { o.hidden = true; emptyAll(); }; $("#look").onclick = () => { o.hidden = true; }; $("#seeLog").onclick = () => { o.hidden = true; openPanel(); };
}

/* ------------------------------------------------------------ démonstration : les mêmes gestes que l'élève, cadrés et expliqués */
const until = async (cond) => { while (!cond()) await demoTick(); };
const fast = async (cond) => { const a = ST.acc; ST.acc = 60; try { await until(cond); } finally { ST.acc = a; } };
async function focusTo(kind, off = 0) { MV.goal = { z: zf() + off, kind }; await until(() => !MV.goal); }
async function panTo(p) { MV.panGoal = p; await until(() => !MV.panGoal); }
async function demoCountField() {
  const P = ST.prep, Q = prepQ(), rs = retUm();
  for (const c of P.cells) { if (!inRet(c, rs) || ST.cnt.has(c.id) || c.ph === "I" || isBurst(c, Q)) continue; classify(c.id, c.ph); await demoWait(0.25); }
  await demoWait(0.6); countField(); await demoWait(0.8);
}
const DEMO = [
  { k: "Racines", t: "On soulève l'oignon germé et on coupe l'extrémité de trois racines, sur environ 1 cm : elles tombent dans le pilulier de fixateur.", why: "racine", cam: "oignon", run: () => cutTips("tip"), wait: 0.5 },
  { k: "Fixation", t: "Les racines restent 10 min dans le fixateur (temps accéléré) : les cellules sont figées dans leur phase.", why: "fix", cam: "timer", run: () => fast(() => ST.lot.tFix >= T_FIX + 0.05), wait: 0.5 },
  { k: "Hydrolyse", t: "La pince met les racines dans le tube d'HCl à 1 mol/L, au bain-marie à 60 °C ; elles y restent 6 min.", why: "hcl", cam: "bain", run: async () => { toHcl(); await until(() => !isBusy()); look("timer"); await fast(() => ST.lot.tH >= T_HCL + 0.05); }, wait: 0.5 },
  { k: "Coloration", t: "Les racines passent dans l'orcéine acétique pendant 10 min : leur extrémité devient rouge violacé.", why: "orc", cam: "orc", run: async () => { toOrc("hcl"); await until(() => !isBusy()); await fast(() => ST.lot.tO >= T_ORC + 0.05); }, wait: 0.8 },
  { k: "Goutte", t: "Une goutte d'orcéine acétique au centre de la lame, avec la pipette compte-gouttes du flacon.", why: "drop", cam: "lames", run: () => dropOn(), wait: 0.5 },
  { k: "Racine sur la lame", t: "Avec la pince, une extrémité de racine colorée est placée dans la goutte.", why: "drop", cam: "lame", run: () => tipToSlide(), wait: 0.5 },
  { k: "Lamelle", t: "La lamelle touche la goutte, inclinée, puis on la laisse descendre doucement.", why: "lamelle", cam: "lame", run: () => lamelle(false), wait: 0.6 },
  { k: "Écrasement", t: "On tapote la lamelle avec la gomme du crayon, sans la faire glisser : les cellules s'étalent en une seule couche.", why: "squash", cam: "lame", run: () => squash(false), wait: 0.6 },
  { k: "Platine", t: "La lame se place sur la platine, sous les valets, et on allume la lampe.", why: "stage", cam: "stage", run: async () => { slideToStage(); await until(() => !isBusy()); setLamp(true); }, wait: 0.6 },
  { k: "Objectif ×4", t: "Faible grossissement, G = 4 × 10 = ×40 : mise au point à la vis macrométrique. On voit toute l'extrémité de la racine.", why: "low", cam: "micro", run: async () => { openView(); setObj(4); setOc(10); MV.z = 6000; stage3d(); await demoWait(0.6); await focusTo("macro", 25); await demoWait(0.6); await focusTo("micro"); }, wait: 1.5 },
  { k: "Méristème", t: "On déplace la lame : la zone de petites cellules serrées, juste derrière la coiffe, vient au centre. Puis objectif ×10, vis micrométrique.", why: "field", cam: "micro", run: async () => { await panTo([-520, 0]); await demoWait(0.6); setObj(10); await demoWait(0.6); await focusTo("micro"); }, wait: 1.5 },
  { k: "Objectif ×40", t: "Fort grossissement, G = 40 × 10 = ×400, vis micrométrique seulement : on distingue les chromosomes. Le cadre de comptage apparaît.", why: "micro", cam: "micro", run: async () => { setObj(40); await demoWait(0.6); await focusTo("micro"); }, wait: 2 },
  { k: "Comptage", t: "Chaque cellule en division du cadre est classée : prophase, métaphase, anaphase ou télophase ; les autres sont en interphase. On compte plusieurs champs, au moins 100 cellules.", why: "count", cam: "micro", run: async () => { const rs = retUm(); let x = -560; while (countsOf().N < 110 && x < 300) { await panTo([x, 0]); await demoWait(0.5); await demoCountField(); x += rs * 1.02; } }, wait: 1.5 },
  { k: "Bilan", t: "Dans le tableau : pourcentage de chaque phase, indice mitotique, durée de la mitose, puis le lien entre durée et effectif. Bilan.", why: "duree", cam: "wide", run: async () => { closeView(true); for (const kk of ["pI", "pP", "pM", "pA", "pT", "im", "dm"]) ST.ans[kk] = r2(want(kk)); for (const kk in QS) if (QS[kk].need()) ST.ans[kk] = QS[kk].ok()[0]; showTable(); await demoWait(3); evaluate(); }, wait: 0.5 },
];
const demoTick = () => new Promise((r) => setTimeout(r, 100)).then(async () => { while (ST.demo && ST.demoPaused) await new Promise((r) => setTimeout(r, 100)); if (!ST.demo) throw DEMO_STOP; });
async function demoWait(s) { const t0 = performance.now(); while (ST.demo && ((performance.now() - t0) * demoMul() < s * 1000 || ST.busy || ST.q.length)) { await demoTick(); if (ST.demoSkip) { ST.demoSkip = false; break; } } if (!ST.demo) throw DEMO_STOP; }
const DEMO_STOP = {};
function demoMul() { return ST.demo ? (ST.demoFF ? 12 : ST.demoSpeed || 1) : 1; }
function demoButtons() {
  const b = $("#dSpeed"); if (!b || b.dataset.on) return; b.dataset.on = "1"; b.textContent = "Vitesse ×" + (ST.demoSpeed || 1);
  b.onclick = () => { const v = [1, 2, 4], k = (v.indexOf(ST.demoSpeed || 1) + 1) % v.length; ST.demoSpeed = v[k]; b.textContent = "Vitesse ×" + ST.demoSpeed; toast("Démonstration ×" + ST.demoSpeed + ".", ""); };
}
function stopFlows() { MV.hold = null; MV.goal = null; MV.panGoal = null; }
async function runDemo() {
  resetState(); $("#overlay").hidden = true; $("#panel").hidden = true; closeMenu(); ST.demo = true; ST.demoPaused = false; const d = $("#demo"); setGuide(true);
  try { for (let i = 0; i < DEMO.length && ST.demo; i++) {
    ST.demoFF = false;
    const s = DEMO[i]; d.querySelector(".n").textContent = "Démo " + (i + 1) + "/" + DEMO.length; d.querySelector(".k").textContent = s.k; d.querySelector(".t").textContent = s.t; d.querySelector(".w").innerHTML = s.why ? WHY[s.why] : ""; d.querySelector(".bar i").style.width = ((i + 1) / DEMO.length) * 100 + "%";
    if (!MV.open || s.cam !== "micro") look(s.cam); await demoWait(1.2); if (!ST.demo) break;
    while (ST.demo && isBusy()) await demoTick(); if (!ST.demo) break;
    await s.run(); if (!ST.demo) break; while (ST.demo && (ST.q.length || ST.busy)) await demoTick(); await demoWait(s.wait);
  } } catch (e) { if (e !== DEMO_STOP) console.error(e); }
  if (ST.demo) { ST.demo = false; setGuide(ST.guide); }
}
function stopDemo() { ST.demo = false; ST.demoPaused = false; stopFlows(); setGuide(ST.guide); ST.demoFF = false; toast("Démo arrêtée : continue toi-même, la paillasse est dans l'état où la démo l'a laissée.", ""); }
$("#btnDemo").onclick = () => { if (ST.demo) stopDemo(); else runDemo(); };
$("#startDemo").onclick = runDemo;
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; if (ST.demoPaused) stopFlows(); $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dQuit").onclick = stopDemo;
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); log("info", "Entrée au labo. Objectif : observer les phases de la mitose dans l'extrémité des racines d'oignon, les compter et calculer l'indice mitotique.", "racine"); };
$("#reset").onclick = () => { if (isBusy()) return busyToast(); ST.q = []; resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); };
$("#btnTable").onclick = openTable;
$("#btnSpeed").onclick = () => { const v = [1, 10, 30, 60], k = (v.indexOf(ST.acc) + 1) % v.length; ST.acc = v[k]; toast("Temps de l'expérience accéléré ×" + ST.acc + " (fixation, hydrolyse, coloration).", ""); };
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); buildView(); resetState(); stepButtons(); demoButtons();
/*legendes-mitose*/ /* légendes des vues de la paillasse ; dans l'oculaire, la légende est dessinée sur l'image (drawMvLegend) */
{
  const P = (o, a) => () => gpos(o, a).toArray(), lotAt = (w) => () => lotIn(w);
  LEGS.oignon = [
    { at: P(X.onion, [0, 0.04, 0.02]), t: "bulbe d'oignon germé", c: "#a0773e" },
    { at: () => { const r = X.roots[5]; return gpos(X.onion, X.rootEnd(r, 0.012)).toArray(); }, t: "racines", m: "elles poussent par leur extrémité", c: "#8a8070" },
    { at: () => { const r = X.roots[5]; return gpos(X.onion, X.rootEnd(r, 0.001)).toArray(); }, t: "méristème", m: "à 1–2 mm du bout : les cellules s'y divisent", c: "#a3306f", fin: true },
    { at: P(X.fix, [0, 0.03, 0.014]), t: "pilulier de fixateur", m: "alcool + acide acétique (3 : 1)", c: "#4f6275" },
    { at: P(X.ciseaux, [0.04, 0, 0]), t: "ciseaux fins", c: "#5d6670" }, { at: P(X.pince, [0.04, 0, 0]), t: "pince fine", c: "#5d6670" },
  ];
  LEGS.bain = [
    { at: P(X.tube, [0, 0.1, 0.008]), t: "tube d'HCl 1 mol/L", m: "acide chlorhydrique, corrosif", c: "#b2342a" },
    { at: P(X.bain, [0.04, 0.09, 0.03]), t: "bain-marie", m: "eau à 60 °C", c: "#2e5c9a" },
    { at: P(X.tube, [0, 0.015, 0]), t: "racines", m: () => "hydrolyse depuis " + clk(ST.lot.tH), c: "#a3306f", on: lotAt("hcl") },
  ];
  LEGS.orc = [
    { at: P(X.orc, [0.03, 0.006, 0]), t: "orcéine acétique", m: "colore les chromosomes", c: "#7a1838" },
    { at: () => X.tips.position.toArray(), t: "racines", m: () => "coloration depuis " + clk(ST.lot.tO), c: "#a3306f", on: lotAt("orc") },
    { at: P(X.orcfl, [0, 0.05, 0.018]), t: "flacon d'orcéine", m: "pipette compte-gouttes", c: "#7a3a0c" },
  ];
  const slLeg = [
    { at: P(X.lame, [0.03, 0.001, 0]), t: "lame", c: "#5d6670", on: () => !ST.sl.on },
    { at: P(X.lame, [-0.004, 0.0012, 0.006]), t: "goutte d'orcéine", c: "#7a1838", on: () => ST.sl.drop > 0 && !ST.sl.lam && !ST.sl.on },
    { at: P(X.lame, [-0.004, 0.0012, -0.003]), t: () => (ST.sl.squash ? "racine écrasée" : "extrémité de racine"), m: () => (ST.sl.squash === 2 ? "écrasée très fort" : ST.sl.squash ? "cellules étalées" : "colorée à l'orcéine"), c: "#a3306f", on: () => !!ST.sl.tip && !ST.sl.on },
    { at: P(X.lame, [-0.014, 0.001, 0.009]), t: "lamelle", m: () => (ST.sl.broken ? "fêlée" : ST.sl.lam === 2 ? "lâchée à plat : bulles" : "posée inclinée"), c: "#7a8899", on: () => ST.sl.lam > 0 && !ST.sl.on },
    { at: P(X.crayon, [0, -0.066, 0]), t: "gomme du crayon", m: "pour écraser", c: "#c0607a", on: () => !ST.sl.on },
  ];
  LEGS.lame = slLeg; LEGS.lames = slLeg;
  LEGS.micro = [
    { at: P(X.ocG, [0, 0.012, 0]), t: "oculaire", m: () => "×" + MV.oc, c: "#2b3440" },
    { at: P(X.rev, [-0.028, 0, 0]), t: "revolver", m: "objectifs ×4, ×10, ×40", c: "#5d6670" },
    { at: () => gpos(X.objs[MV.obj], [0.009, -0.02, 0]).toArray(), t: () => "objectif ×" + MV.obj, c: { 4: "#d0302a", 10: "#b8961a", 40: "#2b7fd6" }[MV.obj] },
    { at: P(X.stage, [0.055, 0.004, 0.03]), t: "platine", m: "monte et descend avec les vis", c: "#33404d" },
    { at: P(X.mic, [0, 0.038, 0.04]), t: "lampe", m: () => (ST.lamp ? "allumée" : "éteinte"), c: "#c99a1a" },
    { at: P(X.mic, [-0.034, 0.105, -0.075]), t: "vis macrométrique", m: "mise au point rapide (faible grossissement)", c: "#1d2024" },
    { at: P(X.mic, [0.046, 0.105, -0.075]), t: "vis micrométrique", m: "mise au point fine (fort grossissement)", c: "#1d2024" },
  ];
  LEGS.mview = [
    { at: P(X.mic, [-0.034, 0.105, -0.075]), t: "vis macrométrique", m: () => (MV.hold && MV.hold.kind === "macro" ? "en train de tourner" : "mise au point rapide"), c: "#b07a10" },
    { at: P(X.mic, [0.046, 0.105, -0.075]), t: "vis micrométrique", m: () => (MV.hold && MV.hold.kind === "micro" ? "en train de tourner" : "mise au point fine"), c: "#b07a10" },
    { at: P(X.stage, [0.055, 0.004, 0.03]), t: "platine", m: () => fmt(MV.z / 1000, 2) + " mm", c: "#33404d" },
    { at: () => gpos(X.objs[MV.obj], [0.009, -0.02, 0]).toArray(), t: () => "objectif ×" + MV.obj, c: { 4: "#d0302a", 10: "#b8961a", 40: "#2b7fd6" }[MV.obj] },
  ];
  LEGS.stage = [
    { at: () => gpos(X.lame, [-0.004, 0.001, 0]).toArray(), t: "préparation", m: "au-dessus du trou de la platine", c: "#a3306f", on: () => ST.sl.on },
    { at: P(X.clips[0], [0, 0.002, 0.03]), t: "valet", c: "#7a8899" },
    { at: () => gpos(X.objs[MV.obj], [0.009, -0.03, 0]).toArray(), t: () => "objectif ×" + MV.obj, c: "#2b7fd6" },
  ];
  LEGS.timer = [{ at: P(X.timer, [0, 0.035, 0.013]), t: "minuteur", m: "fixateur · HCl · orcéine", c: "#33404d" }];
  Object.assign(RESVIEW, { micro: "micro", lame: "lame", oignon: "oignon", ciseaux: "oignon", orc: "orc", hcl: "bain", bain: "bain", minuteur: "timer" });
}
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, onClick, ST, evaluate, openMenu, focusTool, closeMenu, resetState, NAMES, INFO, DEMO, TOOLS, menuFor, MV, X, L, suggest, look, placeLabels, cutTips, toHcl, toOrc, tipToSlide, dropOn, lamelle, squash, slideToStage, slideBack, trashSlide, setLamp, setObj, setOc, openView, closeView, moveZ, zf, focusQ, drawMicro, genPrep, prepQ, countField, clearCount, classify, countsOf, realOf, cellAt, inRet, retUm, checkAns, checkQ, want, renderTable, runDemo, stopDemo, runQueue, emptyAll, QS };
/* pas de mains (demande de l'enseignant, nov. 2026) */
