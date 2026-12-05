/* ------------------------------------------------------------ vue dans l'oculaire : image calculée d'après l'état réel de la préparation
   Épiderme : rangées de cellules allongées à parois obliques (comme l'épiderme d'écaille d'oignon), une seule couche ;
   chaque cellule : paroi (membrane squelettique), membrane cytoplasmique, cytoplasme pariétal, vacuole violette, noyau.
   Plasmolyse : le protoplaste se rétracte (forme propre à chaque cellule, filaments de cytoplasme vers la paroi),
   la vacuole devient plus petite et plus foncée (anthocyanes plus concentrées). Flou = écart à la mise au point / profondeur de champ. */
const fovUm = () => (MV.oc === 15 ? 12000 : 18000) / MV.obj;
const Gnow = () => MV.obj * MV.oc;
function pipIn(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function resample(P, N) {
  const n = P.length, L = [0]; for (let i = 1; i <= n; i++) { const a = P[i - 1], b = P[i % n]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const out = []; let j = 0; for (let k = 0; k < N; k++) { const s = (L[n] * k) / N; while (L[j + 1] < s) j++; const a = P[j], b = P[(j + 1) % n], t = (s - L[j]) / Math.max(1e-6, L[j + 1] - L[j]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } return out;
}
function inset(P, d) {
  const n = P.length; let A = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const sg = A > 0 ? 1 : -1;
  return P.map((b, i) => { const a = P[(i - 1 + n) % n], c = P[(i + 1) % n]; let n1 = [b[1] - a[1], -(b[0] - a[0])], n2 = [c[1] - b[1], -(c[0] - b[0])]; const l1 = Math.hypot(...n1) || 1, l2 = Math.hypot(...n2) || 1; let nx = n1[0] / l1 + n2[0] / l2, ny = n1[1] / l1 + n2[1] / l2; const l = Math.hypot(nx, ny) || 1; return [b[0] - (sg * nx * d) / l, b[1] - (sg * ny * d) / l]; });
}
function smoothNoise(N, R, amp) { let v = Array.from({ length: N }, () => (R() - 0.5) * 2 * amp); for (let k = 0; k < 3; k++) v = v.map((x, i) => (v[(i - 1 + N) % N] + 2 * x + v[(i + 1) % N]) / 4); const m = Math.max(...v.map(Math.abs)) || 1; return v.map((x) => (x / m) * amp); }
function mkCell(P, cx, cy, R) {
  const N = 40, rs = resample(P, N), pp = inset(rs, 1.2); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const sxb = 0.5 + R() * 0.2, syb = 0.6 + R() * 0.17, nx = smoothNoise(N, R, 0.08), ny = smoothNoise(N, R, 0.07);
  return { P, cx, cy, hl: (x1 - x0) / 2, hw: (y1 - y0) / 2, bb: [x0, y0, x1, y1], pp, sx: nx.map((v) => clamp(sxb + v, 0.4, 0.78)), sy: ny.map((v) => clamp(syb + v, 0.5, 0.82)), shx: (R() - 0.5) * 0.34, shy: (R() - 0.5) * 0.14, k: (R() < 0.12 ? 0.45 : 0.72) + R() * 0.28, d: R() * 0.28, ni: Math.floor(R() * N), nr: R(), st: [Math.floor(R() * N), Math.floor(R() * N)], hue: (R() - 0.5) * 16 };
}
function genCells(f) {
  if (f.cells) return f.cells;
  const R = rng(f.seed), out = fragOutline(f.seed, 64), H = 54, NR = 92, rows = [];
  for (let j = 0; j <= NR; j++) rows.push({ y: (j - NR / 2) * H + (R() - 0.5) * 12, a: 3 + R() * 7, l: 300 + R() * 400, ph: R() * 6.28, a2: 1.5 + R() * 2.5, l2: 80 + R() * 60, ph2: R() * 6.28 });
  const yr = (j, x) => { const r = rows[j]; return r.y + r.a * Math.sin(x / r.l + r.ph) + r.a2 * Math.sin(x / r.l2 + r.ph2); };
  const cells = [], big = out.map((p) => [p[0] * 1.08, p[1] * 1.08]);
  for (let j = 0; j < NR; j++) {
    let pt = -3900 - R() * 300, pb = pt + (R() - 0.5) * 40;
    while (Math.min(pt, pb) < 3900) {
      const Lc = 140 + R() * 240, s = (R() - 0.5) * 46, xm = (pt + pb) / 2 + Lc, nt = xm + s, nb = xm - s, P = [];
      const n1 = Math.max(2, Math.ceil((nt - pt) / 36)), n2 = Math.max(2, Math.ceil((nb - pb) / 36));
      for (let i = 0; i <= n1; i++) { const x = pt + ((nt - pt) * i) / n1; P.push([x, yr(j, x)]); }
      for (let i = n2; i >= 0; i--) { const x = pb + ((nb - pb) * i) / n2; P.push([x, yr(j + 1, x)]); }
      const cx = (pt + pb + nt + nb) / 4, cy = (yr(j, cx) + yr(j + 1, cx)) / 2;
      if (pipIn(big, cx, cy)) cells.push(mkCell(P, cx, cy, R));
      pt = nt; pb = nb;
    }
  }
  f.cells = cells; f.out = out; return cells;
}
const cellQ = (c, p) => { const q = clamp((p - c.d) / (1 - c.d), 0, 1); return q * q * (3 - 2 * q); };
function protoOf(c, q) { // protoplaste : la forme de la cellule rétrécit et s'arrondit (plasmolyse convexe), chaque cellule à sa façon
  const cx = c.cx + q * c.shx * c.hl * 0.5, cy = c.cy + q * c.shy * c.hw * 0.5, A = c.hl * lerp(1, 0.62, q), B = c.hw * lerp(1, 0.72, q), m = 0.6 * q;
  return { cx, cy, P: c.pp.map((p, i) => { const dx = (p[0] - c.cx) * lerp(1, c.sx[i], q), dy = (p[1] - c.cy) * lerp(1, c.sy[i], q), k = 1 / Math.max(1e-6, Math.hypot(dx / A, dy / B)), e = (c.sx[i] + c.sy[i]) / 1.3; return [cx + lerp(dx, dx * k * Math.min(1, e), m), cy + lerp(dy, dy * k * Math.min(1, e), m)]; }) };
}
function vacOf(pr, c, q) { const cyt = 2.2 + 1.6 * q, a = Math.max(8, c.hl * lerp(1, 0.6, q)), b = Math.max(5, c.hw * lerp(1, 0.7, q)), fx = 1 - cyt / a, fy = 1 - cyt / b; return pr.P.map((p) => [pr.cx + (p[0] - pr.cx) * fx, pr.cy + (p[1] - pr.cy) * fy]); }
function smoothPath(ctx, P, tx) { const n = P.length, m = (i) => { const a = P[i % n], b = P[(i + 1) % n]; return tx([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); }; const s = m(n - 1); ctx.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const c = tx(P[i]), e = m(i); ctx.quadraticCurveTo(c[0], c[1], e[0], e[1]); } ctx.closePath(); }
function nucOf(c, pr, q) { const p = pr.P[c.ni], dx = pr.cx - p[0], dy = pr.cy - p[1], l = Math.hypot(dx, dy) || 1, k = 6 + 2 * q; return [p[0] + (dx / l) * k, p[1] + (dy / l) * k]; }

let MVV = null; // éléments de la vue (canvas, tampon, légende)
function buildView() {
  const st = document.createElement("style");
  st.textContent = `#mv{position:fixed;top:calc(58px + env(safe-area-inset-top,0px));left:max(600px,47vw);right:12px;bottom:12px;z-index:7;display:flex;gap:14px;align-items:center;justify-content:center;background:radial-gradient(circle at 40% 50%,#15191f,#07090c 70%);border:1px solid var(--line);border-radius:18px;box-shadow:0 18px 50px rgba(0,0,0,.55);padding:12px}#mv[hidden]{display:none}
#mv .mvw{position:relative;flex:0 0 auto}#mvc{display:block;border-radius:50%;cursor:grab;touch-action:none;box-shadow:0 0 0 6px #050608,0 0 0 8px #2a2f36}#mvc:active{cursor:grabbing}
#mvLeg{position:absolute;inset:0;pointer-events:none}#mvLeg svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#mvLeg .ttl{position:absolute;left:50%;top:-6px;transform:translate(-50%,-100%);background:#1d2836;color:#fff;font:700 14px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;white-space:nowrap}#mvLeg .ttl:empty{display:none}
#mv .mvc{width:250px;flex:0 0 250px;display:flex;flex-direction:column;gap:9px;color:var(--fg);font-size:13px;max-height:100%;overflow:auto}
#mv .mvh{display:flex;justify-content:space-between;align-items:center;gap:8px}#mv .mvh b{font-size:15px}
#mv .mvg{background:rgba(255,255,255,.05);border:1px solid var(--line);border-radius:12px;padding:8px 10px}#mv .mvg b{display:block;font-family:var(--f-mono);font-size:26px;color:var(--accent)}#mv .mvg small{color:var(--muted);font-size:12px}
#mv .mvr span{display:block;font-size:11.5px;color:var(--muted);font-weight:700;letter-spacing:.04em;text-transform:uppercase;margin-bottom:4px}
#mv .seg{display:flex;gap:5px;flex-wrap:wrap}#mv .seg button{flex:1;min-width:0;background:rgba(255,255,255,.06);border:1px solid var(--line);color:var(--fg);border-radius:9px;padding:7px 6px;font:inherit;font-weight:700;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:none}#mv .seg button.on{border-color:var(--accent);color:var(--accent);background:rgba(255,197,77,.1)}#mv .seg button:active{background:rgba(255,197,77,.2)}
#mv .seg button i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:0}
#mv input[type=range]{width:100%}#mv .mvt{font-size:12px;color:var(--muted);line-height:1.35}
body.mvon #exao{z-index:9}#mv .mvz{display:flex;align-items:center;gap:8px;font-family:var(--f-mono);font-size:12.5px;color:var(--muted)}#mv .mvz i{flex:1;height:8px;border-radius:4px;background:rgba(255,255,255,.08);position:relative;overflow:hidden}#mv .mvz i b{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#3f6fa3,#ffc54d);border-radius:4px}
@media (max-width:1100px){#mv{left:45vw}}@media (max-width:760px){#mv{flex-direction:column;left:8px;right:8px;bottom:8px;overflow:auto;justify-content:flex-start}#mv .mvc{width:100%;flex:none}}`;
  document.head.appendChild(st);
  const d = document.createElement("div"); d.id = "mv"; d.hidden = true;
  d.innerHTML = `<div class="mvw"><canvas id="mvc"></canvas><div id="mvLeg"><svg></svg><div class="ttl"></div><div class="tags"></div></div></div>
  <div class="mvc"><div class="mvh"><b>🔬 Dans l'oculaire</b><button class="sb" id="mvClose" type="button">✕ Quitter</button></div>
  <div class="mvg"><small>Grossissement G = objectif × oculaire</small><b id="mvG">×40</b><small id="mvF"></small></div>
  <div class="mvr"><span>Objectif (revolver)</span><div class="seg" id="mvObj">${OBJS.map((o) => `<button type="button" data-o="${o}"><i style="background:${{ 4: "#d0302a", 10: "#e4c022", 40: "#2b7fd6" }[o]}"></i>×${o}</button>`).join("")}</div></div>
  <div class="mvr"><span>Oculaire</span><div class="seg" id="mvOc"><button type="button" data-c="10">×10</button><button type="button" data-c="15">×15</button></div></div>
  <div class="mvr"><span>Vis macrométrique (rapide)</span><div class="seg"><button type="button" data-h="macro,1">▲ monter</button><button type="button" data-h="macro,-1">▼ descendre</button></div></div>
  <div class="mvr"><span>Vis micrométrique (fine)</span><div class="seg"><button type="button" data-h="micro,1">▲ monter</button><button type="button" data-h="micro,-1">▼ descendre</button></div></div>
  <div class="mvr"><span>Hauteur de la platine</span><div class="mvz"><i><b id="mvZb"></b></i><em id="mvZ"></em></div></div>
  <div class="mvr"><span>Lumière</span><input type="range" id="mvL" min="0" max="100" value="75" aria-label="Intensité de la lampe"></div>
  <div class="mvr"><span>Diaphragme (contraste)</span><input type="range" id="mvD" min="0" max="100" value="70" aria-label="Ouverture du diaphragme"></div>
  <div class="mvt" id="mvT">Fais glisser l'image pour déplacer la lame. Molette de la souris sur l'image : vis micrométrique.</div></div>`;
  document.body.appendChild(d);
  const cv = $("#mvc"), buf = document.createElement("canvas"); MVV = { cv, buf, leg: $("#mvLeg"), size: 0 };
  $("#mvClose").onclick = () => closeView();
  d.querySelectorAll("#mvObj button").forEach((b) => (b.onclick = () => { stepFollow("micro"); setObj(+b.dataset.o); }));
  d.querySelectorAll("#mvOc button").forEach((b) => (b.onclick = () => setOc(+b.dataset.c)));
  d.querySelectorAll("[data-h]").forEach((b) => { const [k, s] = b.dataset.h.split(","), on = (e) => { e.preventDefault(); MV.hold = { kind: k, dir: +s }; MV.goal = null; if (k === "macro" && +s > 0 && MV.obj === 40) once("macro40", "warn", "Vis macrométrique avec l'objectif ×40 : la platine monte vite vers l'objectif.", "crash"); }, off = () => { if (MV.hold && MV.hold.kind === k) MV.hold = null; }; b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off); });
  $("#mvL").oninput = (e) => { MV.light = e.target.value / 100; MV.dirty = true; if (ST.lamp) X.lampM.emissiveIntensity = 0.9 * (0.4 + 0.6 * MV.light); };
  $("#mvD").oninput = (e) => { MV.diaph = e.target.value / 100; MV.dirty = true; X.diaphLever.rotation.y = (MV.diaph - 0.5) * 0.8; };
  cv.addEventListener("pointerdown", (e) => { MV.drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => { if (!MV.drag) return; const k = fovUm() / (MVV.size || 1); MV.pan[0] = clamp(MV.pan[0] - (e.clientX - MV.drag.x) * k, -12000, 12000); MV.pan[1] = clamp(MV.pan[1] - (e.clientY - MV.drag.y) * k, -9000, 9000); MV.drag = { x: e.clientX, y: e.clientY }; MV.dirty = true; });
  const up = () => { MV.drag = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", (e) => { e.preventDefault(); moveZ(-Math.sign(e.deltaY) * 2); }, { passive: false });
}
function moveZ(dz) { const st = onStage(); MV.z = clamp(MV.z + dz, 0, MAX_Z); if (st >= 0 && MV.obj === 40 && MV.z > zf() + 380) crash(st); stage3d(); MV.dirty = true; }
function openView() {
  if (!MVV) buildView(); MV.open = true; MV.dirty = true; $("#mv").hidden = false; $("#exao").hidden = true; // l'œil à l'oculaire : le tableau se range (bouton « Mesures » pour le rouvrir), l'image n'est jamais cachée document.body.classList.add("mvon"); closeMenu(); showTip(null); look("mview"); // le microscope reste visible à gauche de l'oculaire : on voit la platine monter et les vis tourner
  if (!ST.lamp) toast("Tout est noir : allume la lampe du microscope.", "bad");
  once("view", "info", "Œil à l'oculaire. On commence au plus faible grossissement (objectif ×4).", "low");
}
function closeView(silent) { const was = MV.open; MV.open = false; MV.hold = null; MV.goal = null; if (MVV) $("#mv").hidden = true; document.body.classList.remove("mvon"); knobGlow(null); if (was && !silent && L.cam) look("micro"); if (ST.tblPend && !ST.demo) { ST.tblPend = false; showTable(); } }
function viewOffset() { // cadre la paillasse dans la partie visible à gauche du panneau de l'oculaire
  const W = window.innerWidth, H = window.innerHeight;
  if (MV.open && W >= 760 && MVV) { const left = $("#mv").getBoundingClientRect().left, l0 = W >= 1100 && !$("#instr").hidden ? 290 : W >= 1100 && !$("#demo").hidden ? 320 : 0, cx = (l0 + left) / 2; L.cam.setViewOffset(W, H, W / 2 - cx, 0, W, H); }
  else if (L.cam.view && L.cam.view.enabled) L.cam.clearViewOffset();
}
function knobGlow(kind) { for (const k of ["macro", "micro"]) { const m = X["knobM_" + k]; if (m) { m.emissive.setHex(0xffb020); m.emissiveIntensity = kind === k ? 0.55 : 0; } } }
function mvLegAvail() { return !!(MV.open && MVV && MVV.legN); }

function drawMicro() {
  const V = MVV; if (!V) return; const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const pr0 = $("#mv").getBoundingClientRect(), avW = window.innerWidth < 760 ? window.innerWidth - 40 : pr0.width - 250 - 14 - 26, avH = window.innerWidth < 760 ? window.innerHeight - 330 : pr0.height - 60;
  $("#mvZ").textContent = fmt(MV.z / 1000, 2) + " mm"; $("#mvZb").style.width = (100 * MV.z) / MAX_Z + "%";
  const css = Math.round(clamp(Math.min(avW, avH), 220, 720)); if (V.size !== css) { V.size = css; V.cv.style.width = V.cv.style.height = css + "px"; V.cv.width = V.cv.height = V.buf.width = V.buf.height = Math.round(css * dpr); }
  const D = V.cv.width, R0 = D / 2, b = V.buf.getContext("2d"), ctx = V.cv.getContext("2d");
  const st = onStage(), s = st >= 0 ? ST.sl[st] : null, f = s ? fragOn(st) : null, fov = fovUm(), sc = D / fov, cx0 = MV.pan[0], cy0 = MV.pan[1];
  const tx = (p) => [R0 + (p[0] - cx0) * sc, R0 + (p[1] - cy0) * sc];
  b.setTransform(1, 0, 0, 1, 0, 0); b.fillStyle = s ? (s.drop ? "#f6f3e8" : "#f2efe6") : "#fbfaf4"; b.fillRect(0, 0, D, D);
  let legCell = null;
  if (f) legCell = drawFrag(b, f, s, sc, cx0, cy0, fov, tx, D);
  if (s) {
    for (const bu of s.bubbles) { const c = tx([bu.x, bu.y]), r = bu.r * sc; if (c[0] + r < 0 || c[0] - r > D || c[1] + r < 0 || c[1] - r > D) continue; const g = b.createRadialGradient(c[0], c[1], r * 0.5, c[0], c[1], r); g.addColorStop(0, "rgba(255,255,255,0.25)"); g.addColorStop(0.72, "rgba(90,90,90,0.12)"); g.addColorStop(0.86, "rgba(25,25,25,0.85)"); g.addColorStop(0.95, "rgba(40,40,40,0.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); b.fillStyle = g; b.beginPath(); b.arc(c[0], c[1], r, 0, 7); b.fill(); b.fillStyle = "rgba(255,255,255,.7)"; b.beginPath(); b.arc(c[0] - r * 0.25, c[1] - r * 0.25, Math.max(1, r * 0.08), 0, 7); b.fill(); }
    if (s.cracks) { b.strokeStyle = "rgba(30,30,30,.8)"; b.lineWidth = Math.max(1.2, 3 * sc); for (const cr of s.cracks) { b.beginPath(); cr.forEach((p, i) => { const c = tx(p); i ? b.lineTo(c[0], c[1]) : b.moveTo(c[0], c[1]); }); b.stroke(); } b.strokeStyle = "rgba(255,255,255,.6)"; b.lineWidth = Math.max(0.6, 1 * sc); for (const cr of s.cracks) { b.beginPath(); cr.forEach((p, i) => { const c = tx([p[0] + 4, p[1] + 4]); i ? b.lineTo(c[0], c[1]) : b.moveTo(c[0], c[1]); }); b.stroke(); } }
  }
  // composition : flou de mise au point, lumière et diaphragme, poussières de l'oculaire, vignetage
  const fq = focusQ(), blur = s ? Math.min(18, Math.max(0, fq - 0.45) * 1.5) * dpr + (s.wet ? 7 * dpr : 0) + (f && f.thick ? 2.2 * dpr : 0) + (!s.lam && MV.obj >= 10 ? 1.2 * dpr : 0) : 0;
  const br = ST.lamp ? (0.3 + 0.85 * MV.light) * (0.5 + 0.5 * MV.diaph) * (f && f.thick ? 0.72 : 1) * (s && s.wet ? 1.1 : 1) : 0, ct = (0.82 + (1 - MV.diaph) * 0.65) * (s && s.wet ? 0.6 : 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, D, D); ctx.save(); ctx.beginPath(); ctx.arc(R0, R0, R0, 0, 7); ctx.clip(); ctx.fillStyle = "#020203"; ctx.fillRect(0, 0, D, D);
  if (br > 0.02) { ctx.filter = `blur(${blur.toFixed(1)}px) brightness(${br.toFixed(3)}) contrast(${ct.toFixed(3)})`; ctx.drawImage(V.buf, 0, 0); ctx.filter = "none";
    for (const [x, y, r] of [[0.32, 0.27, 0.012], [0.71, 0.62, 0.008], [0.58, 0.18, 0.006]]) { const g = ctx.createRadialGradient(x * D, y * D, 0, x * D, y * D, r * D); g.addColorStop(0, `rgba(60,55,50,${0.28 * br})`); g.addColorStop(1, "rgba(60,55,50,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x * D, y * D, r * D, 0, 7); ctx.fill(); } }
  const vg = ctx.createRadialGradient(R0, R0, R0 * 0.55, R0, R0, R0); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(0.85, "rgba(0,0,0,.18)"); vg.addColorStop(1, "rgba(0,0,0,.85)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, D, D); ctx.restore();
  // panneau : grossissement, champ, boutons actifs
  $("#mvG").textContent = "×" + Gnow(); $("#mvF").textContent = "objectif ×" + MV.obj + " · oculaire ×" + MV.oc + " · champ ≈ " + (fov >= 1000 ? fmt(fov / 1000, 1) + " mm" : Math.round(fov) + " µm");
  document.querySelectorAll("#mvObj button").forEach((x) => x.classList.toggle("on", +x.dataset.o === MV.obj)); document.querySelectorAll("#mvOc button").forEach((x) => x.classList.toggle("on", +x.dataset.c === MV.oc));
  $("#mvT").textContent = !ST.lamp ? "Lampe éteinte : allume-la (menu du microscope)." : !s ? "Aucune lame sur la platine." : "Fais glisser l'image pour déplacer la lame. Molette de la souris sur l'image : vis micrométrique.";
  drawMvLegend(legCell, f, s, sc, tx, dpr, fq, br);
}
function drawFrag(b, f, s, sc, cx0, cy0, fov, tx0, D) {
  const cells = genCells(f), ox = f.ox, oy = f.oy, tx = (p) => tx0([p[0] + ox, p[1] + oy]), p = f.p, half = fov / 2 + 60;
  const wx0 = cx0 - ox - half, wx1 = cx0 - ox + half, wy0 = cy0 - oy - half, wy1 = cy0 - oy + half;
  b.save(); b.beginPath(); f.out.forEach((q, i) => { const c = tx(q); i ? b.lineTo(c[0], c[1]) : b.moveTo(c[0], c[1]); }); b.closePath();
  b.fillStyle = "rgba(236,228,214,.55)"; b.fill(); b.clip();
  const vis = cells.filter((c) => c.bb[2] > wx0 && c.bb[0] < wx1 && c.bb[3] > wy0 && c.bb[1] < wy1);
  const detail = sc * 10, nuc = sc * 12 > 2.4, mem = sc > 0.22;
  const T = (x, y) => tx([x, y]);
  let best = null, bd = 1e9; const R0 = D / 2;
  for (const c of vis) {
    const q = cellQ(c, p), pr = protoOf(c, q), vac = vacOf(pr, c, q), k = c.k;
    b.beginPath(); smoothPath(b, pr.P, tx); b.fillStyle = `rgba(238,232,222,${0.5 + 0.2 * q})`; b.fill();
    const r = Math.round(lerp(214, 150, q) + c.hue), gg = Math.round(lerp(96, 22, q)), bl = Math.round(lerp(168, 98, q)), a = lerp(0.36 + 0.36 * k, 0.72 + 0.24 * k, q);
    b.beginPath(); smoothPath(b, vac, tx); b.fillStyle = `rgba(${r},${gg},${bl},${a.toFixed(3)})`; b.fill();
    if (mem) { b.beginPath(); smoothPath(b, pr.P, tx); b.strokeStyle = `rgba(110,80,100,${0.35 + 0.3 * q})`; b.lineWidth = Math.max(0.5, 0.7 * sc); b.stroke(); }
    if (q > 0.2 && detail > 1.5) { b.strokeStyle = `rgba(150,130,135,${0.5 * q})`; b.lineWidth = Math.max(0.4, 0.5 * sc); for (const i of c.st) { const a1 = tx(pr.P[i]), a2 = tx(c.pp[i]); b.beginPath(); b.moveTo(a1[0], a1[1]); b.quadraticCurveTo((a1[0] + a2[0]) / 2 + 2, (a1[1] + a2[1]) / 2 - 2, a2[0], a2[1]); b.stroke(); } }
    if (nuc) { const n = tx(nucOf(c, pr, q)), rx = 7.5 * sc, ry = 5 * sc; b.beginPath(); b.ellipse(n[0], n[1], rx, ry, 0.1, 0, 7); b.fillStyle = "rgba(205,196,200,.75)"; b.fill(); b.strokeStyle = "rgba(95,85,95,.7)"; b.lineWidth = Math.max(0.5, 0.6 * sc); b.stroke(); b.beginPath(); b.arc(n[0] + rx * 0.2, n[1], Math.max(0.6, 1.6 * sc), 0, 7); b.fillStyle = "rgba(90,70,90,.8)"; b.fill(); }
    const sc0 = tx([c.cx, c.cy]), dd = Math.hypot(sc0[0] - R0, sc0[1] - R0); if (dd < bd && dd < R0 * 0.45 && c.k > 0.6) { bd = dd; best = { c, q, pr, vac }; }
  }
  // parois (membrane squelettique) : un seul tracé, puis un reflet clair (paroi vue en épaisseur)
  b.beginPath(); for (const c of vis) { c.P.forEach((q, i) => { const t = tx(q); i ? b.lineTo(t[0], t[1]) : b.moveTo(t[0], t[1]); }); b.closePath(); }
  b.strokeStyle = "rgba(108,100,86,.85)"; b.lineWidth = Math.max(0.7, 2.3 * sc); b.lineJoin = "round"; b.stroke(); if (sc > 0.35) { b.strokeStyle = "rgba(255,253,245,.5)"; b.lineWidth = Math.max(0.35, 0.7 * sc); b.stroke(); }
  if (f.thick) { const R = rng(f.seed + 5); for (let i = 0; i < 160; i++) { const x = (R() - 0.5) * 6000, y = (R() - 0.5) * 4000, c = tx([x, y]), r = (80 + R() * 160) * sc; b.fillStyle = `rgba(${120 + R() * 40},${70 + R() * 30},${90 + R() * 30},${0.18 + R() * 0.2})`; b.beginPath(); b.ellipse(c[0], c[1], r * 1.4, r, R() * 3, 0, 7); b.fill(); } b.fillStyle = "rgba(90,60,70,.28)"; b.fillRect(-1e4, -1e4, 3e4, 3e4); }
  b.restore();
  b.beginPath(); f.out.forEach((q, i) => { const c = tx(q); i ? b.lineTo(c[0], c[1]) : b.moveTo(c[0], c[1]); }); b.closePath(); b.strokeStyle = "rgba(120,70,95,.45)"; b.lineWidth = Math.max(1, 7 * sc); b.stroke(); // bord déchiré, un peu enroulé
  if (best) { best.tx = tx; best.near = (u) => tx(u); }
  return best;
}
function drawMvLegend(L0, f, s, sc, tx, dpr, fq, br) {
  const V = MVV, el = V.leg, show = !window.__legOff; V.legN = 0;
  const items = []; const k = 1 / dpr;
  if (f && L0 && br > 0.15 && fq < 2.2) {
    const { c, q, pr, vac } = L0, T = (p) => { const t = L0.tx(p); return [t[0] * k, t[1] * k]; };
    if (Gnow() >= 100) {
      const S0 = V.size / 2, dC = (p) => { const t = T(p); return Math.hypot(t[0] - S0, t[1] - S0); }, arg = (arr, f) => arr.reduce((b, p, i) => (f(p) < f(arr[b]) ? i : b), 0);
      const wallP = c.P[arg(c.P, (p) => dC(p) + (p[1] > c.cy ? 1e6 : 0))], memI = arg(pr.P, (p) => dC(p) + (p[1] < pr.cy ? 1e6 : 0)), cytI = (arg(pr.P, (p) => dC(p) + (p[0] < pr.cx ? 1e6 : 0)) + 2) % pr.P.length; // repères pris dans le champ : paroi en haut, membrane en bas, cytoplasme à droite
      items.push({ a: T(wallP), t: "membrane squelettique", m: "paroi cellulosique", c: "#8a7a5a" });
      items.push({ a: T(pr.P[memI]), t: "membrane cytoplasmique", c: "#7a4a6a" });
      const cp = pr.P[cytI], cv = vac[cytI]; items.push({ a: T([(cp[0] + cv[0]) / 2, (cp[1] + cv[1]) / 2]), t: "cytoplasme", c: "#9a8f80" });
      items.push({ a: T([pr.cx + (vac[0][0] - pr.cx) * 0.3, pr.cy]), t: "vacuole", m: "suc vacuolaire coloré", c: "#a3306f" });
      if (sc * 12 > 2.4) items.push({ a: T(nucOf(c, pr, q)), t: "noyau", c: "#5d5560" });
      if (q > 0.35) { const i = c.st[0], a = pr.P[i], w = c.pp[i]; items.push({ a: T([(a[0] + w[0]) / 2, (a[1] + w[1]) / 2]), t: "filament de cytoplasme", c: "#8a8085" }); const j = Math.floor(c.pp.length / 2), wa = c.pp[j], pa = pr.P[j]; items.push({ a: T([(wa[0] * 0.65 + pa[0] * 0.35), (wa[1] * 0.65 + pa[1] * 0.35)]), t: ST.fini ? "solution extérieure" : "espace incolore", m: ST.fini ? "remplit l'espace laissé par l'eau sortie" : "entre la paroi et la membrane", c: "#3f6fa3" }); }
    } else items.push({ a: T([c.cx, c.cy]), t: "une cellule de l'épiderme", m: "grossis davantage pour voir ses parties", c: "#a3306f" });
  }
  if (s && br > 0.15) { const bu = s.bubbles.find((b) => { const t = tx([b.x, b.y]), D = V.cv.width; return Math.hypot(t[0] - D / 2, t[1] - D / 2) < D * 0.42; }); if (bu) { const t = tx([bu.x + bu.r * 0.7, bu.y]); items.push({ a: [t[0] * k, t[1] * k], t: "bulle d'air", m: "cercle à bord noir épais", c: "#33404d" }); } }
  { const S0 = V.size / 2; for (let n = items.length - 1; n >= 0; n--) { const a = items[n].a; if (Math.hypot(a[0] - S0, a[1] - S0) > S0 * 0.93) items.splice(n, 1); } } // repère hors du champ : pas d'étiquette
  V.legN = items.length; const svg = el.querySelector("svg"), tags = el.querySelector(".tags"), ttl = el.querySelector(".ttl");
  if (!show || !items.length) { svg.innerHTML = ""; tags.innerHTML = ""; ttl.textContent = ""; return; }
  const S = V.size; items.forEach((i) => (i.s = i.a[0] < S / 2 ? "L" : "R"));
  for (const side of ["L", "R"]) { const g = items.filter((i) => i.s === side).sort((a, b) => a.a[1] - b.a[1]); g.forEach((i, n) => { i.x = side === "L" ? 10 : S - 10; i.y = clamp(i.a[1], 20, S - 20); if (n && i.y - g[n - 1].y < 44) i.y = g[n - 1].y + 44; }); }
  ttl.textContent = ST.fini && L0 && Gnow() >= 100 ? (L0.q > 0.5 ? "Cellule plasmolysée" : L0.q < 0.2 ? "Cellule turgescente" : "Cellule en cours de plasmolyse") : "";
  tags.innerHTML = items.map((i) => `<div class="tag ${i.s === "L" ? "" : "L"}" style="--c:${i.c};left:${i.x}px;top:${i.y}px">${i.t}${i.m ? "<small>" + i.m + "</small>" : ""}</div>`).join("");
  svg.innerHTML = items.map((i) => `<line x1="${i.a[0]}" y1="${i.a[1]}" x2="${i.x}" y2="${i.y}" stroke="#ffffff" stroke-width="3.5" opacity=".75"/><line x1="${i.a[0]}" y1="${i.a[1]}" x2="${i.x}" y2="${i.y}" stroke="${i.c}" stroke-width="2"/><circle cx="${i.a[0]}" cy="${i.a[1]}" r="4" fill="none" stroke="${i.c}" stroke-width="2"/>`).join("");
}

/* ------------------------------------------------------------ rendu, caméra, souris */
const L = {};
function init3d() {
  const el = $("#scene3d");
  const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: !!window.__shots });
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; el.append(R.domElement);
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
  const up = (ev) => { if (!down) return; const short = Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 8 && performance.now() - down.t < 400; if (short) onClick(pick(ev), ev.clientX, ev.clientY); down = null; };
  R.domElement.addEventListener("pointerup", up); R.domElement.addEventListener("pointercancel", () => { down = null; });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeMenu(); if (MV.open) closeView(); else $("#exao").hidden = true; } });
  R.domElement.addEventListener("dblclick", () => { if (ST.cur && ST.cur.cam) look(ST.cur.cam); });
  let pend = false; const raf = (f) => { if (pend) return; pend = true; requestAnimationFrame((t) => { pend = false; f(t); }); };
  let prev = performance.now(); const loop = (now) => { raf(loop); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; tick(dt * demoMul(), dt); ctl.update(); viewOffset(); R.render(scene, cam); placeLabels(); }; raf(loop); setInterval(() => { if (performance.now() - prev > 250) loop(performance.now()); }, 120);
}
function focusCam(c) { if (!c) return; const p1 = new THREE.Vector3(c.p[0], BENCH + c.p[1], c.p[2]), q1 = new THREE.Vector3(c.t[0], BENCH + c.t[1], c.t[2]); if (L.cam.position.distanceTo(p1) < 0.03 && L.ctl.target.distanceTo(q1) < 0.03) return; L.tw = { t0: performance.now(), p0: L.cam.position.clone(), p1, q0: L.ctl.target.clone(), q1 }; }

/* ------------------------------------------------------------ simulation : chaque image */
function wgMesh(k) {
  const G = ST.gl[k], m = X["wgLiq" + k], key = Math.round(G.v * 20); if (m.userData.k === key) return; m.userData.k = key; m.visible = G.v > 0.05; if (!m.visible) return;
  const h = wgH(G.v), r = Math.sqrt(h / WG_A), pts = []; for (let i = 0; i <= 10; i++) { const rr = (r * i) / 10; pts.push(new THREE.Vector2(rr * 0.985, 0.0012 + WG_A * rr * rr)); } pts.push(new THREE.Vector2(0, 0.0012 + h));
  if (m.geometry) m.geometry.dispose(); m.geometry = new THREE.LatheGeometry(pts, 40);
  const fr = G.frag != null ? ST.frags[G.frag] : null; if (fr && fr.mesh.parent === X["wg" + k]) fr.mesh.position.y = 0.0012 + h + 0.0004;
}
function tick(dt, rdt = dt) {
  L.g.updateMatrixWorld();
  try { legendTick(); } catch (e) { console.error(e); }
  if ($("#overlay").hidden === false) { if (MV.open && MV.dirty) { MV.dirty = false; drawMicro(); } return; }
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt);
  if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q[0] && ST.q[0].obj && ST.q[0].obj.parent && !L.tw && !CAM_FIX.has(camFocus) && !MV.open) { const wp = new THREE.Vector3(); ST.q[0].obj.getWorldPosition(wp); wp.y -= 0.03; const d = wp.sub(L.ctl.target).multiplyScalar(Math.min(1, dt * 3)); L.ctl.target.add(d); L.cam.position.add(d); } if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); }
  for (const m of LIQS) m.emissive.copy(m.color).multiplyScalar(0.35);
  L.g.updateMatrixWorld();
  // --- versement des flacons dans les verres de montre
  X.arcPour.visible = false;
  if (ST.pourArc) { const P = ST.pourArc; P.t -= dt; const j = P.sol === 2 ? X.b2 : X.b50; if (P.t > 0) arcPour(X.arcPour, gpos(j, [0, 0.136, 0]), wgSurf(P.k), 0.0014, 0.2); else ST.pourArc = null; }
  for (const bt of [X.b2, X.b50]) { const u = bt.userData, kk = clamp((Math.abs(bt.rotation.z) - 1.15) / 0.5, 0, 1); u.liq.scale.y = 1 - 0.25 * kk; u.liq.position.y = lerp(0.047, 0.1 - (0.085 * 0.75) / 2, kk); }
  if (ST.fall) { const f = ST.fall; f.t += dt; const k = clamp(f.t / f.dur, 0, 1); X.drop.visible = k < 1; X.drop.position.lerpVectors(f.a, f.b, k); X.drop.position.y = lerp(f.a.y, f.b.y, k * k); if (k >= 1) ST.fall = null; }
  wgMesh("A"); wgMesh("B"); dropTick(dt);
  // --- temps de l'expérience (accéléré) : échanges d'eau dans chaque fragment
  const dtm = (dt * ST.acc) / 60; if (ST.frags.some((f) => f.at !== "bin")) ST.simT += dtm;
  const st = onStage(), fOn = st >= 0 ? fragOn(st) : null;
  for (const f of ST.frags) {
    if (f.at === "bin") continue; const c = bathOf(f); if (f.at === "A" || f.at === "B") f.tG += dtm; else if (f.at === 0 || f.at === 1) f.tSlide = (f.tSlide || 0) + dtm;
    const pt = pTarget(c), tau = c == null ? 3 : pt > f.p ? 0.7 : 1.8, p0 = f.p; f.p += (pt - f.p) * (1 - Math.exp(-dtm / tau)); if (f === fOn && Math.abs(f.p - p0) > 1e-5) MV.dirty = true;
    if (f.mesh && f.mesh.material === X.filmM) { /* le fragment plasmolysé paraît plus pâle (vacuoles réduites) */ }
  }
  { const fa = fragIn("A"), fb = fragIn("B"); X.lcdA.set("A " + (fa ? clk(fa.tG) : "--:--")); X.lcdB.set("B " + (fb ? clk(fb.tG) : "--:--")); }
  // --- microscope : vis maintenues, mise au point automatique de la démo, observation enregistrée
  knobGlow(MV.hold ? MV.hold.kind : MV.goal ? MV.goal.kind : null);
  if (MV.hold) { const rate = MV.hold.kind === "macro" ? 1500 : 9; moveZ(MV.hold.dir * rate * rdt * (ST.demo ? demoMul() : 1)); }
  if (MV.goal) { const G = MV.goal, rate = (G.kind === "macro" ? 1500 : 9) * rdt * demoMul(), d = G.z - MV.z; if (Math.abs(d) <= rate) { MV.z = G.z; MV.goal = null; } else MV.z += Math.sign(d) * rate; stage3d(); MV.dirty = true; }
  if (MV.open && st >= 0 && fOn && ST.lamp && MV.light > 0.15 && focusQ() < 1.6 && !ST.sl[st].wet) {
    const s = ST.sl[st]; if (!s.seen[MV.obj]) { s.seen[MV.obj] = true; if (MV.obj === 40 && !s.seen[4] && !s.seen[10]) once("skipLow" + st, "warn", "Observation directe au fort grossissement : on commence par l'objectif ×4 pour trouver la préparation.", "low"); log("good", "Image nette de la préparation " + (st + 1) + " à G = ×" + Gnow() + ".", MV.obj === 4 ? "low" : "micro"); }
    if (MV.obj >= 10) { const o = ST.obs[st] || { G: 0 }; ST.obs[st] = { G: Math.max(o.G, Gnow()), obj: Gnow() >= o.G ? MV.obj : o.obj, oc: Gnow() >= o.G ? MV.oc : o.oc, p: fOn.p, c: bathOf(fOn), from: fOn.from, tG: fOn.tG, thick: fOn.thick }; if (!ST.tblShown && ST.obs[st].G >= 100) ST.tblPend = true; }
  }
  if (MV.open && (MV.dirty || performance.now() - MV.last > 1000)) { MV.dirty = false; MV.last = performance.now(); drawMicro(); }
  const sp = $("#btnSpeed"); if (sp && sp.dataset.v !== String(ST.acc)) { sp.dataset.v = String(ST.acc); sp.textContent = "⏩ ×" + ST.acc; }
  if (ST.obs.some(Boolean) && (tick.n = (tick.n || 0) + 1) % 20 === 0) renderTable(true);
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
  const G = ST.gl, gl = (k) => (G[k].v > 0.05 ? g1(G[k].v) + " mL de NaCl " + fmt(G[k].c, 0) + " g/L" : "vide") + (fragIn(k) ? " · fragment depuis " + clk(fragIn(k).tG) : "");
  const sl = (i) => { const s = ST.sl[i], f = fragOn(i); return (s.drop ? s.drop + " goutte(s) NaCl " + fmt(s.c, 0) + " g/L" : "pas de goutte") + " · " + (f ? "fragment du verre " + f.from + (f.thick ? " (épais)" : "") : "pas de fragment") + " · " + (s.lam === 1 ? "lamelle" : s.lam === 2 ? "lamelle à plat (bulles)" : "sans lamelle") + (s.on ? " · sur la platine" : "") + (s.broken ? " · lamelle fêlée" : ""); };
  const rows = [["Verre A", gl("A")], ["Verre B", gl("B")], ["Lame 1", sl(0)], ["Lame 2", sl(1)], ["Microscope", (ST.lamp ? "lampe allumée" : "lampe éteinte") + " · objectif ×" + MV.obj + " · oculaire ×" + MV.oc + " · G = ×" + Gnow()], ["Essai nº", String(ST.attempts)]];
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}

/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o));
  const freeG = ["A", "B"].filter((k) => ST.gl[k].frag == null);
  if (name === "oignon" || name === "scalpel") { for (const k of freeG) I("🔪", "Prélever un fragment d'épiderme → verre " + k, () => prelever(k)); if (freeG.length) I("🔪", "Couper un morceau épais d'écaille → verre " + freeG[0], () => prelever(freeG[0], true), { d: true }); if (!freeG.length) I("ℹ", "Les deux verres ont déjà un fragment", () => toast("Transfère d'abord les fragments sur les lames, ou vide un verre.")); }
  if (name === "nacl2" || name === "nacl50") { const sol = name === "nacl2" ? 2 : 50, best = sol === 2 ? "A" : "B"; for (const k of [best, best === "A" ? "B" : "A"]) I("⬇", "Verser ≈ 4 mL dans le verre de montre " + k, () => pourGlass(k, sol), { s: k === best ? "" : "carton : NaCl " + (k === "A" ? 2 : 50) + " g/L" }); }
  if (name === "wgA" || name === "wgB") { const k = name.slice(2), G = ST.gl[k]; if (G.frag != null) for (let i = 0; i < 2; i++) if (ST.sl[i].frag == null && !ST.sl[i].on) I("🥢", "Fragment → lame " + (i + 1) + " (pince)", () => fragToSlide(k, i), { s: "depuis " + clk(fragIn(k).tG) }); if (G.v > 0.1 || G.frag != null) I("🗑", "Vider le verre " + k + " (déchets)", () => emptyGlass(k), { d: true }); if (!items.length) I("ℹ", "Verre vide", () => toast("Verse d'abord la solution prévue sur le carton.")); }
  if (name === "pince") { for (const k of ["A", "B"]) if (ST.gl[k].frag != null) for (let i = 0; i < 2; i++) if (ST.sl[i].frag == null && !ST.sl[i].on) I("🥢", "Fragment du verre " + k + " → lame " + (i + 1), () => fragToSlide(k, i)); for (const k of freeG) I("🔪", "Prélever un fragment d'épiderme → verre " + k, () => prelever(k)); }
  if (name === "pipA" || name === "pipB") { const k = name.slice(3); for (let i = 0; i < 2; i++) if (!ST.sl[i].lam && !ST.sl[i].on) I("💧", "Une goutte du verre " + k + " sur la lame " + (i + 1), () => dropOn(k, i)); }
  if (name === "lame1" || name === "lame2") {
    const i = +name.slice(4) - 1, s = ST.sl[i];
    if (!s.on) {
      if (!s.lam) for (const k of ["A", "B"]) if (ST.gl[k].v > 0.3) I("💧", "Déposer une goutte du verre " + k, () => dropOn(k, i), { s: "pipette " + k });
      if (s.frag == null) for (const k of ["A", "B"]) if (ST.gl[k].frag != null) I("🥢", "Y placer le fragment du verre " + k, () => fragToSlide(k, i), { s: clk(fragIn(k).tG) + " dans la solution" });
      if (!s.lam && (s.frag != null || s.drop)) { I("🔲", "Poser la lamelle (inclinée à 45°, descendue doucement)", () => lamelle(i, false)); I("🔲", "Lâcher la lamelle à plat", () => lamelle(i, true), { d: true }); }
      if (s.frag != null) I("🔬", "Placer sur la platine du microscope", () => slideToStage(i));
      if (s.frag != null || s.drop) I("🗑", "Jeter la préparation", () => trashSlide(i), { d: true });
    } else { I("🔬", "Regarder dans l'oculaire", openView); I("⬆", "Retirer de la platine", () => slideBack(i)); }
    if (!items.length) I("ℹ", "Lame propre", () => toast("Une goutte de solution, le fragment, puis la lamelle."));
  }
  if (name === "lamelles") I("ℹ", "Lamelles 22 × 22 mm", () => toast("Elles se posent depuis le menu de chaque lame."));
  if (name === "micro") {
    const st = onStage();
    I(ST.lamp ? "⏻" : "💡", ST.lamp ? "Éteindre la lampe" : "Allumer la lampe", () => setLamp(!ST.lamp));
    I("🔬", "Regarder dans l'oculaire", openView);
    if (st < 0) for (let i = 0; i < 2; i++) if (ST.sl[i].frag != null) I("⬇", "Placer la lame " + (i + 1) + " sur la platine", () => slideToStage(i));
    if (st >= 0) I("⬆", "Retirer la lame " + (st + 1), () => slideBack(st));
  }
  if (name === "minuteur") I("⏱", "Temps dans les verres", () => toast("A : " + (fragIn("A") ? clk(fragIn("A").tG) : "pas de fragment") + " · B : " + (fragIn("B") ? clk(fragIn("B").tG) : "pas de fragment") + " (3 min conseillées)."));
  if (name === "bin") I("🗑", "Tout vider et recommencer (nouvel essai)", emptyAll, { d: true });
  return items;
}
function emptyAll() { if (isBusy()) return busyToast(); closeView(); resetState(true); look("wide"); log("info", "Paillasse vidée et nettoyée : essai nº " + ST.attempts + ".", null); }
const NAMES = { oignon: "Oignon violet", scalpel: "Scalpel", pince: "Pince fine", nacl2: "NaCl 2 g/L", nacl50: "NaCl 50 g/L", wgA: "Verre de montre A", wgB: "Verre de montre B", pipA: "Pipette A", pipB: "Pipette B", lame1: "Lame 1", lame2: "Lame 2", lamelles: "Lamelles", micro: "Microscope optique", minuteur: "Minuteur", bin: "Déchets" };
const INFO = {
  oignon: "<b>Écaille d'oignon violet</b> : son épiderme est une seule couche de cellules dont la vacuole est colorée en violet (anthocyanes).",
  scalpel: "<b>Scalpel</b> : petite incision dans l'écaille, pour peler l'épiderme avec la pince.",
  pince: "<b>Pince fine</b> : pèle l'épiderme et transporte le fragment du verre de montre à la lame.",
  nacl2: "<b>Solution de NaCl à 2 g/L</b> (ions Na⁺ et Cl⁻) : moins concentrée que le suc vacuolaire.",
  nacl50: "<b>Solution de NaCl à 50 g/L</b> (ions Na⁺ et Cl⁻) : beaucoup plus concentrée que le suc vacuolaire.",
  wgA: "<b>Verre de montre A</b> : NaCl 2 g/L ; le fragment y reste 3 min.",
  wgB: "<b>Verre de montre B</b> : NaCl 50 g/L ; le fragment y reste 3 min.",
  pipA: "<b>Pipette compte-gouttes A</b> : une goutte de la solution du verre A sur la lame.",
  pipB: "<b>Pipette compte-gouttes B</b> : une goutte de la solution du verre B sur la lame.",
  lame1: "<b>Lame 1</b> : goutte de solution, fragment étalé, lamelle.", lame2: "<b>Lame 2</b> : goutte de solution, fragment étalé, lamelle.",
  lamelles: "<b>Lamelles</b> : fines plaques de verre qui couvrent la préparation.",
  micro: "<b>Microscope optique</b> : objectifs ×4, ×10, ×40 sur le revolver, oculaire ×10 ou ×15. G = objectif × oculaire.",
  minuteur: "<b>Minuteur</b> : temps passé par chaque fragment dans son verre de montre.",
  bin: "<b>Déchets</b> : lames, lamelles et végétaux usagés.",
};
function showTip(name, x, y) {
  let t = $("#tip"); if (!t) { t = document.createElement("div"); t.id = "tip"; t.className = "tip"; document.body.append(t); }
  if (!name || !INFO[name] || !$("#menu").hidden || $("#overlay").hidden === false || MV.open) { t.hidden = true; return; }
  if (t.dataset.n !== name) { t.dataset.n = name; t.innerHTML = INFO[name]; }
  t.hidden = false; const r = t.getBoundingClientRect(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  t.style.left = lim(x + 16, 8, window.innerWidth - r.width - 8) + "px"; t.style.top = lim(y + 18, 8, window.innerHeight - r.height - 8) + "px";
}
const HELP_KEY = { oignon: 0, scalpel: 0, nacl2: 1, nacl50: 1, wgA: 2, wgB: 2, pipA: 3, pipB: 3, pince: 4, lame1: 5, lame2: 5, lamelles: 5, micro: 6, minuteur: 7, bin: 8 };
function closeMenu() { $("#menu").hidden = true; }
function openMenu(name, x, y) {
  const items = menuFor(name); if (!items.length) return;
  if (items.length === 1 && !items[0].hold) { closeMenu(); stepFollow(name); items[0].run(); return; }
  const m = $("#menu"); m.innerHTML = `<div class="mh"><span>${NAMES[name] || name}</span><button type="button" class="mq">? aide</button></div>${INFO[name] ? `<div class="minfo">${INFO[name]}</div>` : ""}`;
  m.querySelector(".mq").onclick = () => { closeMenu(); openPanel(); const d = $("#toolHelp").children[HELP_KEY[name]]; if (d) { d.open = true; d.scrollIntoView({ block: "center" }); } };
  for (const it of items) { const b = document.createElement("button"); b.type = "button"; b.className = "mi" + (it.d ? " danger" : ""); b.innerHTML = `<span class="ic">${it.ic}</span><span>${it.t}</span>${it.s ? "<small>" + it.s + "</small>" : ""}`; b.onclick = () => { closeMenu(); stepFollow(name); it.run(); }; m.append(b); }
  m.hidden = false; const r = m.getBoundingClientRect(); m.style.left = clamp(x + 12, 8, window.innerWidth - r.width - 8) + "px"; m.style.top = clamp(y - 20, 8, window.innerHeight - r.height - 8) + "px";
}
function onClick(name, x, y) { /*resultat-clic*/ if (name && ST.fini && RESVIEW[name] && camFocus !== RESVIEW[name]) { focusTool(name); return; } if (!name) return; focusTool(name); openMenu(name, x || window.innerWidth / 2, y || window.innerHeight / 2); }

/* ------------------------------------------------------------ tableau : observations notées seules, G calculé par l'élève, état des cellules choisi */
const QS = {
  q1: { t: "Dans la solution à 50 g/L, l'eau…", o: ["sort de la vacuole vers le milieu extérieur", "entre dans la vacuole"], ok: 0, need: () => ST.obs.some((o) => o && o.p > 0.6), why: "plasm" },
  q2: { t: "Ce passage de l'eau à travers les membranes s'appelle…", o: ["la diffusion", "l'osmose", "le transport actif"], ok: 1, need: () => ST.obs.some((o) => o && o.p > 0.6) && ST.obs.some((o) => o && o.p < 0.3), why: "osmose" },
  q3: { t: "L'eau se déplace…", o: ["du milieu hypotonique vers le milieu hypertonique", "du milieu hypertonique vers le milieu hypotonique"], ok: 0, need: () => ST.obs.some((o) => o && o.p > 0.6) && ST.obs.some((o) => o && o.p < 0.3), why: "osmose" },
};
const ETATS = ["turgescentes : la vacuole occupe toute la cellule", "plasmolysées : vacuole réduite, membrane décollée de la paroi"], MILIEUX = ["hypotonique (moins concentré)", "hypertonique (plus concentré)"];
function rowKey(i) { const o = ST.obs[i]; return o ? [o.G, o.c, stateWord(o.p)].join("|") : ""; }
function checkG(i, txt) {
  const o = ST.obs[i], v = parseFloat(String(txt).replace(/[\s×x]/gi, "").replace(",", "."));
  if (!o) { toast("Observe d'abord cette préparation au microscope.", "bad"); return false; } if (isNaN(v)) { toast("Écris un nombre, par exemple 400.", "bad"); return false; }
  if (Math.abs(v - o.G) < 0.5) { ST.ans["g" + i] = o.G; log("good", "Grossissement juste : G = " + o.obj + " × " + o.oc + " = ×" + o.G + ". Bravo !", "G"); toast("Bravo ! G = ×" + o.G, "good"); renderTable(); return true; }
  ST.miss++; log("warn", "Grossissement refusé : " + String(txt).trim() + ".", "G"); toast("Faux, refusé : G = grossissement de l'objectif × grossissement de l'oculaire.", "bad"); return false;
}
function checkSel(kind, i, v) {
  const o = ST.obs[i]; if (!o) return toast("Observe d'abord cette préparation.", "bad");
  if (kind === "e") { const w = stateWord(o.p); if (w === "mid") { toast("Les cellules sont en train de changer : observe encore un peu.", ""); renderTable(); return; } const ok = w === "turg" ? 0 : 1; if (v === ok) { ST.ans["e" + i] = v; log("good", "Préparation " + (i + 1) + " : cellules " + (ok ? "plasmolysées" : "turgescentes") + ". Bravo !", ok ? "plasm" : "turg"); toast("Bravo !", "good"); } else { ST.miss++; log("warn", "Réponse refusée : état des cellules de la préparation " + (i + 1) + ".", ok ? "plasm" : "turg"); toast("Ce n'est pas ce que montre le microscope : regarde la vacuole et la paroi.", "bad"); } }
  if (kind === "m") { if (o.c == null) return toast("Cette préparation n'a pas de goutte de solution.", "bad"); const ok = o.c < CC_ISO ? 0 : 1; if (v === ok) { ST.ans["m" + i] = v; log("good", "NaCl " + fmt(o.c, 0) + " g/L : milieu " + (ok ? "hypertonique" : "hypotonique") + " par rapport au suc vacuolaire. Bravo !", ok ? "plasm" : "turg"); toast("Bravo !", "good"); } else { ST.miss++; log("warn", "Réponse refusée : milieu de la préparation " + (i + 1) + ".", "osmose"); toast("Compare la concentration de la solution à celle du suc vacuolaire (≈ 7 g/L).", "bad"); } }
  renderTable();
}
const qOk = (q) => (typeof q.ok === "function" ? q.ok() : q.ok);
function checkQ(k, i) {
  const q = QS[k]; if (!q.need()) { toast("Observe d'abord les deux préparations nettement.", "bad"); return false; }
  if (i === qOk(q)) { ST.ans[k] = i; log("good", "Réponse juste : " + q.t + " " + q.o[i] + ".", q.why); toast("Bravo ! " + q.o[i], "good"); renderTable(); return true; }
  ST.miss++; log("warn", "Réponse refusée : " + q.t, q.why); toast("Ce n'est pas ce que montre l'expérience : regarde de nouveau.", "bad"); renderTable(); return false;
}
function renderTable(soft) {
  const box = $("#tbl"); if (!box || !ST.ans) return;
  for (let i = 0; i < 2; i++) { const k = rowKey(i); if (ST.ansK[i] !== k) { if (ST.ansK[i] !== undefined) ["g", "e", "m"].forEach((p) => delete ST.ans[p + i]); ST.ansK[i] = k; } }
  const sig = JSON.stringify([ST.obs.map((o) => o && [o.G, o.obj, o.oc, o.c, stateWord(o.p), Math.round(o.tG * 6)]), ST.ans]); if (soft && box.dataset.sig === sig) return; box.dataset.sig = sig;
  if (soft && box.contains(document.activeElement)) return;
  const na = '<td class="na">—</td>', au = (x) => `<td class="au">${x}</td>`, sel = (k, i, opts, a) => (a != null ? `<td class="ok">${opts[a].split(" :")[0].split(" (")[0]}<small>✓ Bravo !</small></td>` : `<td class="in"><select data-k="${k}" data-i="${i}" aria-label="${k}"><option value="">choisis…</option>${opts.map((o, j) => `<option value="${j}">${o}</option>`).join("")}</select></td>`);
  const row = (i) => { const o = ST.obs[i]; if (!o) return `<tr><td><b>Préparation ${i + 1}</b><small>lame ${i + 1}</small></td>${na}${na}${na}<td class="na">— (à observer)</td>${na}${na}</tr>`;
    const gc = ST.ans["g" + i] != null ? `<td class="ok">×${o.G}<small>✓ Bravo !</small></td>` : `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-g="${i}" placeholder="G = ?" aria-label="Grossissement"><button type="button" title="Valider">✓</button></td>`;
    return `<tr><td><b>Préparation ${i + 1}</b><small>fragment du verre ${o.from}${o.thick ? " (épais)" : ""}</small></td>${au(o.c == null ? "aucune" : "NaCl " + fmt(o.c, 0) + " g/L")}${au(clk(o.tG))}${au("×" + o.obj + " · ×" + o.oc)}${gc}${sel("e", i, ETATS, ST.ans["e" + i])}${o.c == null ? na : sel("m", i, MILIEUX, ST.ans["m" + i])}</tr>`; };
  const qrow = (k) => { const q = QS[k]; const cell = ST.ans[k] != null ? `<td class="ok">${q.o[ST.ans[k]]}<small>✓ Bravo !</small></td>` : !q.need() ? '<td class="na">— (à observer)</td>' : `<td class="in"><select data-q="${k}" aria-label="${q.t}"><option value="">choisis…</option>${q.o.map((o, i) => `<option value="${i}">${o}</option>`).join("")}</select></td>`; return `<tr><td><b>${q.t}</b></td>${cell}</tr>`; };
  box.innerHTML = `<table class="mt st"><tr><th>Préparation</th><th>Solution<br>de montage</th><th>Durée dans<br>le verre</th><th>Objectif ·<br>oculaire</th><th class="c">Grossissement<br>G</th><th class="c">État des<br>cellules</th><th class="c">Milieu / suc<br>vacuolaire</th></tr>${row(0)}${row(1)}</table><table class="mt st"><tr><th>Question</th><th>Ta réponse</th></tr>${Object.keys(QS).map(qrow).join("")}</table>`;
  box.querySelectorAll("input[data-g]").forEach((inp) => { const i = +inp.dataset.g, go1 = () => { if (!inp.value.trim()) return; if (!checkG(i, inp.value)) { inp.value = ""; const td = inp.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; inp.focus(); } }; inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") go1(); }); inp.nextElementSibling.onclick = go1; });
  box.querySelectorAll("select[data-k]").forEach((s) => (s.onchange = () => { if (s.value !== "") checkSel(s.dataset.k, +s.dataset.i, +s.value); }));
  box.querySelectorAll("select[data-q]").forEach((s) => (s.onchange = () => { if (s.value !== "") checkQ(s.dataset.q, +s.value); }));
}
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }

/* ------------------------------------------------------------ bilan */
function evaluate() { /*fini*/
  if (!ST.obs.some(Boolean)) { toast("Observe d'abord au moins une préparation nettement au microscope (objectif ×10 ou ×40).", "bad"); return; }
  ST.fini = true; MV.dirty = true; setTimeout(() => toast("Expérience finie : clique sur un objet pour voir son résultat légendé ; dans l'oculaire, la légende nomme l'état des cellules.", "good"), 1200);
  const pts = [], O = ST.obs, desc = (i) => { const o = O[i]; if (!o) return "non observée"; const w = stateWord(o.p); return (w === "turg" ? "cellules turgescentes" : w === "plasm" ? "cellules plasmolysées" : "plasmolyse en cours") + " (NaCl " + (o.c == null ? "—" : fmt(o.c, 0)) + " g/L, G = ×" + o.G + ")"; };
  for (const k of ["A", "B"]) { const want = k === "A" ? 2 : 50, f = ST.frags.find((x) => x.from === k && x.at !== "bin"); if (ST.flags["mix" + k]) pts.push("Verre " + k + " : solution différente de celle du carton (NaCl " + want + " g/L attendu)."); if (f && f.at !== k && f.tG < 2.5) pts.push("Fragment " + k + " resté seulement " + clk(f.tG) + " dans son verre (3 min conseillées) : les échanges d'eau n'étaient pas terminés."); }
  if (ST.frags.some((f) => f.thick)) pts.push("Un fragment trop épais (morceau d'écaille) : plusieurs couches de cellules, image sombre et floue. On ne prélève que l'épiderme.");
  for (let i = 0; i < 2; i++) { const s = ST.sl[i], f = fragOn(i); if (!f) continue; if (!s.drop) pts.push("Lame " + (i + 1) + " sans goutte : fragment à l'air, bulles d'air, cellules desséchées."); else if (s.srcG && s.srcG !== f.from) pts.push("Lame " + (i + 1) + " : goutte d'une autre solution que celle du verre du fragment : le milieu a changé sous la lamelle."); if (s.lam === 2) pts.push("Lame " + (i + 1) + " : lamelle lâchée à plat, " + s.bubbles.length + " bulle(s) d'air dans la préparation."); if (!s.lam) pts.push("Lame " + (i + 1) + " sans lamelle."); }
  if (ST.flags.crash) pts.push("Lamelle écrasée par l'objectif ×40 : la vis macrométrique ne s'utilise qu'au faible grossissement.");
  if (ST.flags.wet) pts.push("Objectif ×40 plongé dans la goutte (pas de lamelle) : image laiteuse.");
  if (ST.flags.skipLow0 || ST.flags.skipLow1) pts.push("Observation commencée directement au fort grossissement : on commence par l'objectif ×4.");
  if (!O.some((o) => o && o.G >= 400)) pts.push("Pas d'observation au fort grossissement (objectif ×40) : le noyau et la membrane se voient mal.");
  if (ST.miss) pts.push(ST.miss + " réponse(s) refusée(s) dans le tableau.");
  const turg = O.some((o) => o && o.p < 0.3), plas = O.some((o) => o && o.p > 0.6), ok = turg && plas, nAns = Object.keys(QS).filter((k) => ST.ans[k] != null).length;
  const o = $("#overlay"); o.hidden = false;
  o.innerHTML = `<div class="card"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · essai nº ${ST.attempts}</p><h1>${ok ? "Turgescence et plasmolyse observées" : "Observation à compléter"}</h1>
  <div class="res"><span>Préparation 1</span><b>${desc(0)}</b><span>Préparation 2</span><b>${desc(1)}</b><span>Plus fort grossissement utilisé</span><b>×${Math.max(0, ...O.map((x) => (x ? x.G : 0)))}</b><span>Questions justes</span><b>${nAns} / ${Object.keys(QS).length}</b></div>
  <p>${ok ? "Dans NaCl à 2 g/L (milieu hypotonique), l'eau est entrée dans les vacuoles : cellules turgescentes. Dans NaCl à 50 g/L (milieu hypertonique), l'eau est sortie des vacuoles, qui ont rétréci, et la membrane cytoplasmique s'est décollée de la paroi : cellules plasmolysées. L'eau va du milieu hypotonique vers le milieu hypertonique : c'est l'osmose." : "Il te manque l'observation " + (turg ? "de cellules plasmolysées (fragment dans NaCl à 50 g/L)." : plas ? "de cellules turgescentes (fragment dans NaCl à 2 g/L)." : "nette des deux états des cellules.")}</p>
  ${pts.length ? "<p><b>Ce qui a influencé le résultat :</b></p><ul>" + pts.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation relevée.</p>"}
  <div class="row"><button class="btn" id="again" type="button">Vider et recommencer</button><button class="btn ghost" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="seeLog" type="button">Voir le carnet</button></div></div>`;
  $("#again").onclick = () => { o.hidden = true; emptyAll(); }; $("#look").onclick = () => { o.hidden = true; }; $("#seeLog").onclick = () => { o.hidden = true; openPanel(); };
}

/* ------------------------------------------------------------ démonstration : les mêmes gestes que l'élève, cadrés et expliqués */
const until = async (cond) => { while (!cond()) await demoTick(); };
const fast = async (cond) => { const a = ST.acc; ST.acc = 30; await until(cond); ST.acc = a; };
async function focusTo(kind, off = 0) { MV.goal = { z: zf() + off, kind }; await until(() => !MV.goal); }
async function demoLook(i) { // trouver la préparation au ×4, puis ×10 et ×40 à la vis micrométrique
  if (!MV.open) openView(); setObj(4); setOc(10); MV.z = 6000; stage3d(); MV.pan = [0, 0]; await demoWait(0.8);
  await focusTo("macro", 25); await demoWait(1.2); await focusTo("micro"); await demoWait(1.5);
}
const DEMO = [
  { k: "Verre A", t: "On verse la solution de NaCl à 2 g/L dans le verre de montre A.", why: "verre", cam: "verres", run: () => pourGlass("A", 2), wait: 0.6 },
  { k: "Verre B", t: "On verse la solution de NaCl à 50 g/L dans le verre de montre B.", why: "verre", cam: "verres", run: () => pourGlass("B", 50), wait: 0.6 },
  { k: "Épiderme", t: "Petite incision au scalpel dans l'écaille violette ; la pince pèle une pellicule fine et transparente : l'épiderme. Le fragment va dans le verre A.", why: "oignon", cam: "oignon", run: () => prelever("A"), wait: 0.6 },
  { k: "Épiderme", t: "Un deuxième fragment, de la même écaille, va dans le verre B.", why: "oignon", cam: "oignon", run: () => prelever("B"), wait: 0.6 },
  { k: "3 minutes", t: "Les fragments baignent 3 min dans leur solution (temps accéléré) : le minuteur compte pour chaque verre.", why: "wait", cam: "timer", run: () => fast(() => fragIn("A").tG >= 3.05 && fragIn("B").tG >= 3.05), wait: 0.8 },
  { k: "Lame 1", t: "Pipette A : une goutte de la solution du verre A au centre de la lame 1.", why: "drop", cam: "lames", run: () => dropOn("A", 0), wait: 0.5 },
  { k: "Lame 1", t: "Avec la pince, le fragment du verre A est étalé dans la goutte.", why: "drop", cam: "lames", run: () => fragToSlide("A", 0), wait: 0.5 },
  { k: "Lamelle", t: "La lamelle touche la goutte inclinée à 45°, puis on la laisse descendre : le liquide chasse l'air.", why: "lamelle", cam: "lame0", run: () => lamelle(0, false), wait: 0.8 },
  { k: "Lame 2", t: "Même montage pour le fragment B, dans une goutte de la solution du verre B.", why: "drop", cam: "lames", run: async () => { dropOn("B", 1); await until(() => !isBusy()); fragToSlide("B", 1); }, wait: 0.5 },
  { k: "Lamelle", t: "Lamelle inclinée, descendue doucement.", why: "lamelle", cam: "lame1", run: () => lamelle(1, false), wait: 0.8 },
  { k: "Platine", t: "La lame 1 se place sur la platine, la préparation au-dessus du trou, tenue par les valets.", why: "stage", cam: "stage", run: () => slideToStage(0), wait: 0.8 },
  { k: "Lampe", t: "On allume la lampe ; le diaphragme règle le contraste.", why: "lamp", cam: "micro", run: () => setLamp(true), wait: 0.8 },
  { k: "Objectif ×4", t: "Faible grossissement (G = 4 × 10 = ×40) : on trouve le fragment et on fait la mise au point à la vis macrométrique, puis à la vis micrométrique.", why: "low", cam: "micro", run: () => demoLook(0), wait: 2 },
  { k: "Objectif ×10", t: "Moyen grossissement (G = ×100) : les objectifs sont parfocaux, la vis micrométrique suffit.", why: "micro", cam: "micro", run: async () => { setObj(10); await demoWait(0.6); await focusTo("micro"); }, wait: 2.5 },
  { k: "Objectif ×40", t: "Fort grossissement : objectif ×40 et oculaire ×15, G = 40 × 15 = ×600. Vis micrométrique seulement. Dans NaCl à 2 g/L, la vacuole violette occupe toute la cellule.", why: "turg", cam: "micro", run: async () => { setObj(40); setOc(15); await demoWait(0.6); await focusTo("micro"); }, wait: 6 },
  { k: "Lame 2", t: "On revient au ×4, on retire la lame 1 et on place la lame 2.", why: "stage", cam: "stage", run: async () => { setObj(4); await until(() => !isBusy()); closeView(); slideBack(0); await until(() => !isBusy()); slideToStage(1); }, wait: 0.6 },
  { k: "Préparation 2", t: "Même méthode : ×4 et vis macrométrique, puis ×10 à la vis micrométrique.", why: "low", cam: "micro", run: async () => { await demoLook(1); setObj(10); await demoWait(0.6); await focusTo("micro"); }, wait: 2 },
  { k: "Plasmolyse", t: "Objectif ×40, G = ×600 : dans NaCl à 50 g/L, la vacuole a rétréci et la membrane cytoplasmique s'est décollée de la paroi. Le bouton « 🏷 Afficher la légende » nomme chaque partie de la cellule.", why: "plasm", cam: "micro", run: async () => { setObj(40); setOc(15); await demoWait(0.6); await focusTo("micro"); }, wait: 7 },
  { k: "Mesures", t: "Dans le tableau : G = objectif × oculaire, l'état des cellules et le milieu (hypotonique ou hypertonique) pour chaque préparation, puis l'osmose.", why: "osmose", cam: "micro", run: () => { for (let i = 0; i < 2; i++) { const o = ST.obs[i]; if (!o) continue; ST.ans["g" + i] = o.G; ST.ans["e" + i] = stateWord(o.p) === "plasm" ? 1 : 0; if (o.c != null) ST.ans["m" + i] = o.c < CC_ISO ? 0 : 1; } for (const k in QS) if (QS[k].need()) ST.ans[k] = qOk(QS[k]); renderTable(); showTable(); $("#exao").hidden = false; }, wait: 3 },
  { k: "Bilan", t: "Fin de la démonstration : à toi de refaire les deux préparations, avec ou sans erreurs.", why: null, cam: "wide", run: () => { closeView(); evaluate(); }, wait: 0.5 },
];
const demoTick = () => new Promise((r) => setTimeout(r, 100)).then(async () => { while (ST.demo && ST.demoPaused) await new Promise((r) => setTimeout(r, 100)); if (!ST.demo) throw DEMO_STOP; });
async function demoWait(s) { const t0 = performance.now(); while (ST.demo && ((performance.now() - t0) * demoMul() < s * 1000 || ST.busy || ST.q.length)) { await demoTick(); if (ST.demoSkip) { ST.demoSkip = false; break; } } if (!ST.demo) throw DEMO_STOP; }
const DEMO_STOP = {};
function demoMul() { return ST.demo ? (ST.demoFF ? 12 : ST.demoSpeed || 1) : 1; }
function demoButtons() {
  const b = $("#dSpeed"); if (!b || b.dataset.on) return; b.dataset.on = "1"; b.textContent = "Vitesse ×" + (ST.demoSpeed || 1);
  b.onclick = () => { const v = [1, 2, 4], k = (v.indexOf(ST.demoSpeed || 1) + 1) % v.length; ST.demoSpeed = v[k]; b.textContent = "Vitesse ×" + ST.demoSpeed; toast("Démonstration ×" + ST.demoSpeed + ".", ""); };
}
function stopFlows() { MV.hold = null; MV.goal = null; }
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
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); log("info", "Entrée au labo. Objectif : observer les échanges d'eau entre les cellules de l'épiderme d'oignon et deux solutions de NaCl.", "oignon"); };
$("#reset").onclick = () => { if (isBusy()) return busyToast(); ST.q = []; resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); };
$("#btnTable").onclick = openTable;
$("#btnSpeed").onclick = () => { const v = [1, 5, 10, 30], k = (v.indexOf(ST.acc) + 1) % v.length; ST.acc = v[k]; toast("Temps de l'expérience accéléré ×" + ST.acc + " (séjour dans les solutions, échanges d'eau).", ""); };
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); buildView(); resetState(); stepButtons(); demoButtons();
/*legendes-oignon*/ /* légendes des vues de la paillasse ; dans l'oculaire, la légende est dessinée sur l'image (drawMvLegend) */
{
  const P = (o, a) => () => gpos(o, a).toArray(), lamOn = () => onStage() >= 0;
  LEGS.micro = [
    { at: P(X.ocG, [0, 0.012, 0]), t: "oculaire", m: () => "×" + MV.oc, c: "#2b3440" },
    { at: P(X.rev, [-0.028, 0, 0]), t: "revolver", m: "porte les objectifs ×4, ×10, ×40", c: "#5d6670" },
    { at: () => gpos(X.objs[MV.obj], [0.009, -0.02, 0]).toArray(), t: () => "objectif ×" + MV.obj, m: "sur l'axe optique", c: { 4: "#d0302a", 10: "#b8961a", 40: "#2b7fd6" }[MV.obj] },
    { at: P(X.stage, [0.055, 0.004, 0.03]), t: "platine", m: "monte et descend avec les vis", c: "#33404d" },
    { at: P(X.clips[1], [0, 0.002, 0.03]), t: "valets", m: "tiennent la lame", c: "#7a8899" },
    { at: P(X.mic, [0.018, 0.11, 0.025]), t: "condenseur et diaphragme", m: "concentrent la lumière, règlent le contraste", c: "#5d6670" },
    { at: P(X.mic, [0, 0.038, 0.04]), t: "lampe", m: () => (ST.lamp ? "allumée" : "éteinte"), c: "#c99a1a" },
    { at: P(X.mic, [-0.034, 0.105, -0.075]), t: "vis macrométrique", m: "mise au point rapide (faible grossissement)", c: "#1d2024" },
    { at: P(X.mic, [0.046, 0.105, -0.075]), t: "vis micrométrique", m: "mise au point fine (fort grossissement)", c: "#1d2024" },
    { at: P(X.mic, [0, 0.16, -0.098]), t: "potence", c: "#9aa3ad" },
  ];
  LEGS.mview = [
    { at: P(X.mic, [-0.034, 0.105, -0.075]), t: "vis macrométrique", m: () => (MV.hold && MV.hold.kind === "macro" ? "en train de tourner" : "grande vis : mise au point rapide"), c: "#b07a10" },
    { at: P(X.mic, [0.046, 0.105, -0.075]), t: "vis micrométrique", m: () => (MV.hold && MV.hold.kind === "micro" ? "en train de tourner" : "petite vis : mise au point fine"), c: "#b07a10" },
    { at: P(X.stage, [0.055, 0.004, 0.03]), t: "platine", m: () => "monte et descend · " + fmt(MV.z / 1000, 2) + " mm", c: "#33404d" },
    { at: () => gpos(X.objs[MV.obj], [0.009, -0.02, 0]).toArray(), t: () => "objectif ×" + MV.obj, c: { 4: "#d0302a", 10: "#b8961a", 40: "#2b7fd6" }[MV.obj] },
    { at: P(X.ocG, [0, 0.012, 0]), t: () => "oculaire ×" + MV.oc, c: "#2b3440" },
  ];
  LEGS.stage = [
    { at: () => { const st = onStage(); return gpos(X["lame" + st], [-0.004, 0.001, 0]).toArray(); }, t: () => "préparation " + (onStage() + 1), m: "au-dessus du trou de la platine", c: "#a3306f", on: lamOn },
    { at: P(X.clips[0], [0, 0.002, 0.03]), t: "valet", c: "#7a8899" },
    { at: () => gpos(X.objs[MV.obj], [0.009, -0.03, 0]).toArray(), t: () => "objectif ×" + MV.obj, c: "#2b7fd6" },
    { at: P(X.stage, [-0.05, 0.004, 0.03]), t: "platine", c: "#33404d" },
  ];
  const wgLeg = (k) => [
    { at: P(X["wg" + k], [0.03, 0.006, 0]), t: () => "verre de montre " + k, m: () => (ST.gl[k].v > 0.05 ? "NaCl " + fmt(ST.gl[k].c, 0) + " g/L" : "vide"), c: k === "A" ? "#1f5fae" : "#a32b22" },
    { at: () => gpos(X["wg" + k], [0, 0.0012 + (ST.gl[k].v > 0.05 ? wgH(ST.gl[k].v) : 0), 0]).toArray(), t: () => "fragment " + k, m: () => (fragIn(k) ? clk(fragIn(k).tG) + " dans la solution" : ""), c: "#a3306f", on: () => !!fragIn(k) },
  ];
  LEGS.verres = [...wgLeg("A"), ...wgLeg("B")];
  const slLeg = (i) => [
    { at: P(X["lame" + i], [0.03, 0.001, 0]), t: () => "lame " + (i + 1), m: () => { const f = fragOn(i); return f ? "fragment du verre " + f.from : "lame porte-objet"; }, c: "#5d6670", on: () => !ST.sl[i].on },
    { at: P(X["lame" + i], [-0.004, 0.0012, 0.006]), t: "goutte de solution", m: () => "NaCl " + fmt(ST.sl[i].c, 0) + " g/L", c: "#3f6fa3", on: () => ST.sl[i].drop > 0 && !ST.sl[i].lam && !ST.sl[i].on },
    { at: P(X["lame" + i], [-0.004, 0.001, -0.004]), t: "épiderme d'oignon", m: "une seule couche de cellules", c: "#a3306f", on: () => ST.sl[i].frag != null && !ST.sl[i].on },
    { at: P(X["lame" + i], [-0.014, 0.001, 0.009]), t: "lamelle", m: () => (ST.sl[i].lam === 2 ? "lâchée à plat : bulles d'air" : "posée inclinée à 45°"), c: "#7a8899", on: () => ST.sl[i].lam > 0 && !ST.sl[i].on },
  ];
  LEGS.lames = [...slLeg(0), ...slLeg(1)]; LEGS.lame0 = slLeg(0); LEGS.lame1 = slLeg(1);
  LEGS.oignon = [
    { at: P(X.ecaille, [0, 0.01, 0]), t: "écaille d'oignon violet", m: "l'épiderme se pèle sur sa face violette", c: "#a3306f" },
    { at: P(X.onion, [0.02, 0.05, 0.002]), t: "bulbe coupé", m: "écailles emboîtées", c: "#7e2c46" },
    { at: P(X.scalpel, [0.05, 0, 0]), t: "scalpel", c: "#5d6670" },
    { at: P(X.pince, [0.04, 0, 0]), t: "pince fine", c: "#5d6670" },
  ];
  LEGS.timer = [{ at: P(X.timer, [0, 0.03, 0.013]), t: "minuteur", m: "temps de chaque fragment dans son verre", c: "#33404d" }];
  Object.assign(RESVIEW, { micro: "micro", lame1: "lames", lame2: "lames", wgA: "verres", wgB: "verres", oignon: "oignon", minuteur: "timer" });
}
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, placeLabels, onClick, ST, MV, evaluate, TOOLS, X, suggest, L, look, menuFor, pourGlass, prelever, fragToSlide, dropOn, lamelle, slideToStage, slideBack, trashSlide, setLamp, setObj, setOc, openView, closeView, moveZ, zf, focusQ, drawMicro, genCells, checkG, checkSel, checkQ, renderTable, runDemo, stopDemo, runQueue, emptyAll, QS };
/* pas de mains gantées (comme l'acétate de linalyle) */
