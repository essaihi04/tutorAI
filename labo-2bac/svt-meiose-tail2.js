/* ------------------------------------------------------------ vue dans l'oculaire : image calculée d'après l'état réel de la préparation
   Anthère écrasée : cellules mères des grains de pollen étalées (≈ 50–60 µm), chacune à sa phase (tirée au hasard selon le stade du
   bouton) ; chromosomes colorés par le carmin (intensité = avancement de la coloration) ; anthère non écrasée : masse opaque.
   Flou = écart à la mise au point / profondeur de champ. On clique sur une cellule pour nommer sa phase. */
const fovUm = () => (MV.oc === 15 ? 12000 : 18000) / MV.obj;
const Gnow = () => MV.obj * MV.oc;
/* ---- champ de la préparation : positions des cellules et phases (aléa : graine de l'essai, bouton, avancement de la méiose) */
function genField() {
  const s = ST.sl; if (!s.anth) return null; if (s.field) return s.field;
  const b = ST.buds[s.anth.bud], R = rng(ST.seed * 3 + s.anth.bud * 101 + ST.attempts * 7 + ST.used.length * 13), crushed = s.anth.crushed;
  const sp = b.stage === "old" ? 108 : 74, RX = crushed ? 2300 : 1000, RY = crushed ? 1700 : 420, cells = [];
  for (let gy = -RY, row = 0; gy <= RY; gy += sp * 0.87, row++) for (let gx = -RX; gx <= RX; gx += sp) {
    const x = gx + (row & 1 ? sp / 2 : 0) + (R() - 0.5) * sp * 0.3, y = gy + (R() - 0.5) * sp * 0.26, e = (x / RX) ** 2 + (y / RY) ** 2;
    if (e > 1 || (crushed && R() < 0.22 + 0.55 * e)) continue;
    cells.push({ x, y, rot: R() * 6.28, seed: Math.floor(R() * 1e9), r: 25 + R() * 5, hid: !crushed });
  }
  if (!crushed) for (let i = 0; i < 6; i++) { const a = R() * 6.28; cells.push({ x: Math.cos(a) * RX * 1.12, y: Math.sin(a) * RY * 1.35, rot: R() * 6.28, seed: Math.floor(R() * 1e9), r: 25 + R() * 5, hid: false }); }
  const W = b.stage === "young" ? { int: 0.7, P1: 0.3 } : b.stage === "old" ? { POL: 1 } : { int: 0.35, P1: 2.6 - 1.4 * b.bias, M1: 1.3, A1: 0.9, T1: 1.0, P2: 0.9, M2: 1.0, A2: 0.9, T2: 0.9, TET: 0.9 + 2 * b.bias };
  const keys = Object.keys(W), tot = keys.reduce((a, k) => a + W[k], 0), pick = () => { let r = R() * tot; for (const k of keys) { r -= W[k]; if (r <= 0) return k; } return keys[0]; };
  for (const c of cells) c.ph = pick();
  if (b.stage === "meio" && crushed) { const vis = cells.filter((c) => !c.hid); for (const p of PH_ROWS) { let n = vis.filter((c) => c.ph === p).length; while (n < 3) { const cnt = {}; vis.forEach((c) => (cnt[c.ph] = (cnt[c.ph] || 0) + 1)); const pool = vis.filter((c) => c.ph !== p && cnt[c.ph] > 4); if (!pool.length) break; pool[Math.floor(R() * pool.length)].ph = p; n++; } } } // au moins 3 cellules de chaque phase
  for (const c of cells) if (c.ph === "POL") c.r = 46;
  const deb = []; if (crushed) for (let i = 0; i < 12; i++) { const cx = (R() - 0.5) * RX * 1.6, cy = (R() - 0.5) * RY * 1.6, n = 7, a0 = R() * 6.28, sz = 90 + R() * 160, pts = []; for (let k = 0; k < n; k++) { const a = a0 + (k / n) * 6.28, rr = sz * (0.5 + R() * 0.6); pts.push([cx + Math.cos(a) * rr * 1.6, cy + Math.sin(a) * rr * 0.6]); } deb.push(pts); }
  s.field = { cells, deb, mass: crushed ? null : { rx: RX * 1.04, ry: RY * 1.12 } }; return s.field;
}
/* ---- géométrie d'une cellule selon sa phase (µm, repère de la cellule) : contours, cloisons, noyaux, chromosomes, fuseau */
function cellGeo(c) {
  if (c.g) return c.g; const R = rng(c.seed), r = c.r, g = { parts: [], walls: [], nuc: [], ch: [], sp: [], dots: [] }, J = (a) => (R() - 0.5) * a;
  const thread = (cx, cy, rad, n, len) => { const p = []; let u = cx + J(rad), v = cy + J(rad), a = R() * 6.28; for (let i = 0; i < n; i++) { p.push([u, v]); a += J(1.6); u += Math.cos(a) * len; v += Math.sin(a) * len; const d = Math.hypot(u - cx, v - cy); if (d > rad) { u = cx + ((u - cx) * rad * 0.9) / d; v = cy + ((v - cy) * rad * 0.9) / d; a += Math.PI * 0.7; } } return p; };
  const dotsIn = (cx, cy, rad, n) => { for (let i = 0; i < n; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * rad; g.dots.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); } };
  const dyad = () => { g.parts.push([-0.52 * r, 0, 0.56 * r, 0.72 * r], [0.52 * r, 0, 0.56 * r, 0.72 * r]); g.walls.push([[0, -0.6 * r], [0, 0.6 * r]]); };
  const halves = [-0.52 * r, 0.52 * r];
  switch (c.ph) {
    case "int": g.parts.push([0, 0, r, r * 0.95]); g.nuc.push([J(4), J(4), 0.42 * r]); dotsIn(g.nuc[0][0], g.nuc[0][1], 0.36 * r, 34); break;
    case "P1": { g.parts.push([0, 0, r, r * 0.96]); const nr = 0.64 * r; g.nuc.push([0, 0, nr]); for (let i = 0; i < 12; i++) { const p = thread(0, 0, nr * 0.85, 7, 3.4); g.ch.push({ p, w: 0.9 }); g.ch.push({ p: p.map(([u, v], k) => [u + 0.95 + (k % 3 === 1 ? -0.8 : 0), v + 0.55]), w: 0.9 }); } break; } // homologues appariés (bivalents), chiasmas
    case "M1": { g.parts.push([0, 0, r, r * 0.95]); for (let i = 0; i < 12; i++) { const v = -0.62 * r + (1.24 * r * i) / 11 + J(1.2), j = J(1.4); g.ch.push({ p: [[-0.8, v], [-4.4, v + j]], w: 2.3 }); g.ch.push({ p: [[0.8, v + j * 0.3], [4.4, v - j]], w: 2.3 }); g.sp.push([-0.92 * r, 0, -4.4, v + j], [0.92 * r, 0, 4.4, v - j]); } break; } // 12 bivalents : plaque équatoriale double
    case "A1": { g.parts.push([0, 0, 1.12 * r, 0.92 * r]); for (const sg of [-1, 1]) for (let i = 0; i < 12; i++) { const v = -0.46 * r + (0.92 * r * i) / 11 + J(2), u0 = sg * (0.52 * r + J(4)); g.ch.push({ p: [[u0 - sg * 4.4, v - 1.9], [u0, v], [u0 - sg * 4.4, v + 1.7]], w: 1.3 }); g.sp.push([sg * 1.02 * r, 0, u0, v]); } break; } // 2 lots de 12 chromosomes à 2 chromatides
    case "T1": dyad(); for (const cx of halves) { g.nuc.push([cx, 0, 0.3 * r]); for (let i = 0; i < 12; i++) g.ch.push({ p: thread(cx, 0, 0.25 * r, 4, 2.3), w: 0.95 }); } break;
    case "P2": dyad(); for (const cx of halves) for (let i = 0; i < 12; i++) { const u = cx + J(0.55 * r), v = J(0.9 * r), a = R() * 3.14, d = [Math.cos(a) * 2.3, Math.sin(a) * 2.3], e = [Math.cos(a + 0.5) * 2.3, Math.sin(a + 0.5) * 2.3]; g.ch.push({ p: [[u - d[0], v - d[1]], [u + d[0], v + d[1]]], w: 1.2 }); g.ch.push({ p: [[u - e[0], v - e[1]], [u + e[0], v + e[1]]], w: 1.2 }); } break;
    case "M2": dyad(); for (const cx of halves) for (let i = 0; i < 12; i++) { const v = -0.5 * r + (1.0 * r * i) / 11 + J(1); g.ch.push({ p: [[cx - 1.7, v], [cx + 1.7, v + J(0.6)]], w: 1.3 }); g.sp.push([cx - 0.45 * r, 0, cx - 1.7, v], [cx + 0.45 * r, 0, cx + 1.7, v]); } break; // plaque simple dans chaque cellule
    case "A2": dyad(); for (const cx of halves) for (const sg of [-1, 1]) for (let i = 0; i < 12; i++) { const v = -0.42 * r + (0.84 * r * i) / 11 + J(1.5), u = cx + sg * (0.25 * r + J(2)); g.ch.push({ p: [[u, v], [u - sg * 3, v + J(1)]], w: 0.85 }); } break; // 4 lots de 12 chromatides
    case "T2": dyad(); for (const cx of halves) for (const sg of [-1, 1]) { const u = cx + sg * 0.27 * r; g.nuc.push([u, 0, 0.17 * r]); dotsIn(u, 0, 0.14 * r, 12); } break;
    case "TET": { const R2 = r * 1.08; g.parts.push([0, 0, R2, R2 * 0.96]); g.walls.push([[-R2, 0], [R2, 0]], [[0, -R2 * 0.96], [0, R2 * 0.96]]); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const u = a * 0.45 * R2, v = b * 0.42 * R2; g.nuc.push([u, v, 0.17 * r]); dotsIn(u, v, 0.14 * r, 10); } g.thick = true; break; }
    case "POL": g.parts.push([0, 0, 46, 29]); g.pol = true; g.nuc.push([J(8) - 6, J(5), 9]); g.nuc.push([12 + J(4), J(4), 3.5]); dotsIn(12, 0, 3, 8); break;
  }
  c.g = g; return g;
}
const L2 = (c, u, v) => { const co = Math.cos(c.rot), si = Math.sin(c.rot); return [c.x + u * co - v * si, c.y + u * si + v * co]; };
function drawCell(b, c, tx, sc, k, carm) {
  const g = cellGeo(c), P = (u, v) => tx(L2(c, u, v)), lw = (w) => Math.max(0.5, w * sc), small = c.r * sc < 7;
  b.fillStyle = g.pol ? "rgba(226,196,120,.88)" : carm ? "rgba(240,200,207,.82)" : "rgba(236,232,222,.72)";
  b.beginPath(); for (const [u, v, a, bb] of g.parts) { const p = P(u, v); b.moveTo(p[0] + a * sc, p[1]); b.ellipse(p[0], p[1], a * sc, bb * sc, c.rot, 0, 6.29); } b.fill();
  const ca = 0.04 + 0.9 * clamp((k - 0.12) / 0.7, 0, 1), chc = carm ? `rgba(104,6,36,${ca.toFixed(3)})` : "rgba(110,100,95,.1)";
  if (small) { if (g.ch.length || g.dots.length) { const p = P(0, 0); b.fillStyle = carm ? `rgba(120,10,40,${(ca * 0.6).toFixed(3)})` : "rgba(110,100,95,.08)"; b.beginPath(); b.arc(p[0], p[1], Math.max(0.8, c.r * 0.4 * sc), 0, 6.29); b.fill(); } return; }
  b.strokeStyle = g.pol ? "rgba(140,100,40,.8)" : "rgba(122,70,82,.7)"; b.lineWidth = lw(g.thick ? 2.4 : g.pol ? 2.6 : 1.1); b.beginPath(); for (const [u, v, a, bb] of g.parts) { const p = P(u, v); b.moveTo(p[0] + a * sc * Math.cos(c.rot), p[1] + a * sc * Math.sin(c.rot)); b.ellipse(p[0], p[1], a * sc, bb * sc, c.rot, 0, 6.29); } b.stroke();
  if (g.pol) { const p = P(0, 0); b.save(); b.beginPath(); b.ellipse(p[0], p[1], 44 * sc, 27 * sc, c.rot, 0, 6.29); b.clip(); b.strokeStyle = "rgba(150,110,45,.4)"; b.lineWidth = lw(0.7); b.beginPath(); for (let i = -12; i <= 12; i++) { const a = P(i * 4, -40), e = P(i * 4, 40), a2 = P(-50, i * 4), e2 = P(50, i * 4); b.moveTo(a[0], a[1]); b.lineTo(e[0], e[1]); b.moveTo(a2[0], a2[1]); b.lineTo(e2[0], e2[1]); } b.stroke(); b.restore(); }
  b.strokeStyle = "rgba(122,70,82,.75)"; b.lineWidth = lw(g.thick ? 1.8 : 1.2); b.beginPath(); for (const [p1, p2] of g.walls) { const a = P(p1[0], p1[1]), e = P(p2[0], p2[1]); b.moveTo(a[0], a[1]); b.lineTo(e[0], e[1]); } b.stroke();
  for (const [u, v, rr] of g.nuc) { const p = P(u, v); b.fillStyle = g.pol ? "rgba(205,170,100,.7)" : carm ? `rgba(226,170,182,${(0.35 + 0.3 * k).toFixed(3)})` : "rgba(225,220,210,.6)"; b.beginPath(); b.arc(p[0], p[1], rr * sc, 0, 6.29); b.fill(); b.strokeStyle = "rgba(130,80,90,.35)"; b.lineWidth = lw(0.4); b.stroke(); }
  if (g.sp.length && sc > 1.2) { b.strokeStyle = carm ? `rgba(150,80,95,${(0.16 * ca).toFixed(3)})` : "rgba(0,0,0,0)"; b.lineWidth = lw(0.35); b.beginPath(); for (const [u1, v1, u2, v2] of g.sp) { const a = P(u1, v1), e = P(u2, v2); b.moveTo(a[0], a[1]); b.lineTo(e[0], e[1]); } b.stroke(); }
  b.strokeStyle = chc; b.lineCap = "round"; b.lineJoin = "round";
  for (const ch of g.ch) { b.lineWidth = lw(ch.w); b.beginPath(); ch.p.forEach(([u, v], i) => { const p = P(u, v); i ? b.lineTo(p[0], p[1]) : b.moveTo(p[0], p[1]); }); b.stroke(); }
  b.fillStyle = chc; for (const [u, v] of g.dots) { const p = P(u, v); b.beginPath(); b.arc(p[0], p[1], Math.max(0.5, 0.75 * sc), 0, 6.29); b.fill(); }
}

let MVV = null; // éléments de la vue (canvas, tampon, légende)
function buildView() {
  const st = document.createElement("style");
  st.textContent = `#mv{position:fixed;top:calc(58px + env(safe-area-inset-top,0px));left:max(600px,47vw);right:12px;bottom:12px;z-index:7;display:flex;gap:14px;align-items:center;justify-content:center;background:radial-gradient(circle at 40% 50%,#15191f,#07090c 70%);border:1px solid var(--line);border-radius:18px;box-shadow:0 18px 50px rgba(0,0,0,.55);padding:12px}#mv[hidden]{display:none}
#mv .mvw{position:relative;flex:0 0 auto}#mvc{display:block;border-radius:50%;cursor:crosshair;touch-action:none;box-shadow:0 0 0 6px #050608,0 0 0 8px #2a2f36}#mvc:active{cursor:grabbing}
#mvLeg{position:absolute;inset:0;pointer-events:none}#mvLeg svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#mvLeg .ttl{position:absolute;left:50%;top:-6px;transform:translate(-50%,-100%);background:#1d2836;color:#fff;font:700 14px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;white-space:nowrap}#mvLeg .ttl:empty{display:none}
#mv .mvc{width:250px;flex:0 0 250px;display:flex;flex-direction:column;gap:9px;color:var(--fg);font-size:13px;max-height:100%;overflow:auto}
#mv .mvh{display:flex;justify-content:space-between;align-items:center;gap:8px}#mv .mvh b{font-size:15px}
#mv .mvg{background:rgba(255,255,255,.05);border:1px solid var(--line);border-radius:12px;padding:8px 10px}#mv .mvg b{display:block;font-family:var(--f-mono);font-size:26px;color:var(--accent)}#mv .mvg small{color:var(--muted);font-size:12px}
#mv .mvr span{display:block;font-size:11.5px;color:var(--muted);font-weight:700;letter-spacing:.04em;text-transform:uppercase;margin-bottom:4px}
#mv .seg{display:flex;gap:5px;flex-wrap:wrap}#mv .seg button{flex:1;min-width:0;background:rgba(255,255,255,.06);border:1px solid var(--line);color:var(--fg);border-radius:9px;padding:7px 6px;font:inherit;font-weight:700;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:none}#mv .seg button.on{border-color:var(--accent);color:var(--accent);background:rgba(255,197,77,.1)}#mv .seg button:active{background:rgba(255,197,77,.2)}
#mv .seg button i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:0}
#mv input[type=range]{width:100%}#mv .mvt{font-size:12px;color:var(--muted);line-height:1.35}#mv .mvt b{color:var(--accent)}
body.mvon #exao{z-index:9}#mv .mvz{display:flex;align-items:center;gap:8px;font-family:var(--f-mono);font-size:12.5px;color:var(--muted)}#mv .mvz i{flex:1;height:8px;border-radius:4px;background:rgba(255,255,255,.08);position:relative;overflow:hidden}#mv .mvz i b{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,#3f6fa3,#ffc54d);border-radius:4px}
#mvPick{position:fixed;z-index:12;background:#fff;color:#18202b;border-radius:12px;padding:8px;box-shadow:0 8px 28px rgba(0,0,0,.45);width:min(300px,calc(100vw - 16px));font:13px "Atkinson Hyperlegible",Arial,sans-serif}#mvPick[hidden]{display:none}#mvPick .ph{font-weight:700;margin:0 2px 6px;display:flex;justify-content:space-between;gap:6px}#mvPick .ph button{border:0;background:none;font:inherit;cursor:pointer;color:#555}#mvPick .gr{display:grid;grid-template-columns:1fr 1fr;gap:4px}#mvPick .gr button{background:#f1f4f8;border:1px solid #cfd7e1;border-radius:8px;padding:6px 5px;font:inherit;font-weight:700;color:#1d2836;cursor:pointer;text-align:left}#mvPick .gr button:hover{background:#e3ebf5}#mvPick .gr button.w{grid-column:1 / -1}
@media (max-width:1100px){#mv{left:45vw}}@media (max-width:760px){#mv{flex-direction:column;left:8px;right:8px;bottom:8px;overflow:auto;justify-content:flex-start}#mv .mvc{width:100%;flex:none}}@media (max-height:420px){#mvPick{padding:5px}#mvPick .gr button{padding:3px 4px;font-size:12px}}`;
  document.head.appendChild(st);
  const d = document.createElement("div"); d.id = "mv"; d.hidden = true;
  d.innerHTML = `<div class="mvw"><canvas id="mvc"></canvas><div id="mvLeg"><svg></svg><div class="ttl"></div><div class="tags"></div></div></div>
  <div class="mvc"><div class="mvh"><b>🔬 Dans l'oculaire</b><button class="sb" id="mvClose" type="button">✕ Quitter</button></div>
  <div class="mvg"><small>Grossissement G = objectif × oculaire</small><b id="mvG">×40</b><small id="mvF"></small></div>
  <div class="mvt" id="mvT"></div>
  <div class="mvr"><span>Objectif (revolver)</span><div class="seg" id="mvObj">${OBJS.map((o) => `<button type="button" data-o="${o}"><i style="background:${{ 4: "#d0302a", 10: "#e4c022", 40: "#2b7fd6" }[o]}"></i>×${o}</button>`).join("")}</div></div>
  <div class="mvr"><span>Oculaire</span><div class="seg" id="mvOc"><button type="button" data-c="10">×10</button><button type="button" data-c="15">×15</button></div></div>
  <div class="mvr"><span>Vis macrométrique (rapide)</span><div class="seg"><button type="button" data-h="macro,1">▲ monter</button><button type="button" data-h="macro,-1">▼ descendre</button></div></div>
  <div class="mvr"><span>Vis micrométrique (fine)</span><div class="seg"><button type="button" data-h="micro,1">▲ monter</button><button type="button" data-h="micro,-1">▼ descendre</button></div></div>
  <div class="mvr"><span>Hauteur de la platine</span><div class="mvz"><i><b id="mvZb"></b></i><em id="mvZ"></em></div></div>
  <div class="mvr"><span>Lumière</span><input type="range" id="mvL" min="0" max="100" value="75" aria-label="Intensité de la lampe"></div>
  <div class="mvr"><span>Diaphragme (contraste)</span><input type="range" id="mvD" min="0" max="100" value="70" aria-label="Ouverture du diaphragme"></div></div>`;
  document.body.appendChild(d);
  const pk = document.createElement("div"); pk.id = "mvPick"; pk.hidden = true; document.body.appendChild(pk);
  const cv = $("#mvc"), buf = document.createElement("canvas"); MVV = { cv, buf, leg: $("#mvLeg"), size: 0, hits: [] };
  $("#mvClose").onclick = () => closeView();
  d.querySelectorAll("#mvObj button").forEach((b) => (b.onclick = () => { stepFollow("micro"); setObj(+b.dataset.o); }));
  d.querySelectorAll("#mvOc button").forEach((b) => (b.onclick = () => setOc(+b.dataset.c)));
  d.querySelectorAll("[data-h]").forEach((b) => { const [k, s] = b.dataset.h.split(","), on = (e) => { e.preventDefault(); MV.hold = { kind: k, dir: +s }; MV.goal = null; if (k === "macro" && +s > 0 && MV.obj === 40) once("macro40", "warn", "Vis macrométrique avec l'objectif ×40 : la platine monte vite vers l'objectif.", "crash"); }, off = () => { if (MV.hold && MV.hold.kind === k) MV.hold = null; }; b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off); });
  $("#mvL").oninput = (e) => { MV.light = e.target.value / 100; MV.dirty = true; if (ST.lamp) X.lampM.emissiveIntensity = 0.9 * (0.4 + 0.6 * MV.light); };
  $("#mvD").oninput = (e) => { MV.diaph = e.target.value / 100; MV.dirty = true; X.diaphLever.rotation.y = (MV.diaph - 0.5) * 0.8; };
  cv.addEventListener("pointerdown", (e) => { closePick(); MV.drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => { if (!MV.drag) return; const k = fovUm() / (MVV.size || 1); MV.pan[0] = clamp(MV.pan[0] - (e.clientX - MV.drag.x) * k, -2600, 2600); MV.pan[1] = clamp(MV.pan[1] - (e.clientY - MV.drag.y) * k, -2000, 2000); MV.drag.x = e.clientX; MV.drag.y = e.clientY; MV.dirty = true; });
  const up = (e) => { const D = MV.drag; MV.drag = null; if (D && e.type === "pointerup" && Math.hypot(e.clientX - D.x0, e.clientY - D.y0) < 6 && performance.now() - D.t < 600) pickAt(e.clientX, e.clientY); }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", (e) => { e.preventDefault(); moveZ(-Math.sign(e.deltaY) * 2); }, { passive: false });
}
function moveZ(dz) { MV.z = clamp(MV.z + dz, 0, MAX_Z); if (ST.sl.on && MV.obj === 40 && MV.z > zf() + 380) crash(); stage3d(); MV.dirty = true; }
function openView() {
  if (!MVV) buildView(); MV.open = true; MV.dirty = true; $("#mv").hidden = false; document.body.classList.add("mvon"); closeMenu(); showTip(null); look("mview");
  if (!ST.lamp) toast("Tout est noir : allume la lampe du microscope.", "bad");
  once("view", "info", "Œil à l'oculaire. On commence au plus faible grossissement (objectif ×4).", "low");
}
function closeView(silent) { const was = MV.open; MV.open = false; MV.hold = null; MV.goal = null; closePick(); if (MVV) $("#mv").hidden = true; document.body.classList.remove("mvon"); knobGlow(null); if (was && !silent && L.cam) look("micro"); if (ST.tblPend) { ST.tblPend = false; showTable(); } }
function viewOffset() {
  const W = window.innerWidth, H = window.innerHeight;
  if (MV.open && W >= 760 && MVV) { const left = $("#mv").getBoundingClientRect().left, l0 = W >= 1100 && !$("#instr").hidden ? 290 : W >= 1100 && !$("#demo").hidden ? 320 : 0, cx = (l0 + left) / 2; L.cam.setViewOffset(W, H, W / 2 - cx, 0, W, H); }
  else if (L.cam.view && L.cam.view.enabled) L.cam.clearViewOffset();
}
function knobGlow(kind) { for (const k of ["macro", "micro"]) { const m = X["knobM_" + k]; if (m) { m.emissive.setHex(0xffb020); m.emissiveIntensity = kind === k ? 0.55 : 0; } } }
function mvLegAvail() { return !!(MV.open && MVV && MVV.legN); }

/* ---- reconnaissance d'une phase : clic sur une cellule de l'image */
function closePick() { const p = $("#mvPick"); if (p) p.hidden = true; }
function cellAt(cx, cy) { if (!MVV) return -1; const r = MVV.cv.getBoundingClientRect(), x = cx - r.left, y = cy - r.top; let best = -1, bd = 1e9; for (const h of MVV.hits) { const d = Math.hypot(h.x - x, h.y - y); if (d < h.r * 1.1 && d < bd) { bd = d; best = h.i; } } return best; }
function idBlock() { // conditions pour reconnaître une phase ; renvoie le message qui bloque, ou ""
  const s = ST.sl; if (!s.on || !s.anth) return "Aucune préparation sur la platine."; if (!ST.lamp || MV.light < 0.15) return "Image trop sombre : allume la lampe.";
  if (s.wet) return "Objectif souillé : image laiteuse."; if (MV.obj !== 40) return "Passe à l'objectif ×40 pour reconnaître les chromosomes."; if (focusQ() > 1.6) return "Image floue : règle la netteté à la vis micrométrique.";
  if (!s.carm) { once("noStainId", "warn", "Pas de carmin : les chromosomes sont incolores, impossible de reconnaître la phase.", "noStain"); ST.flags.noStain = true; return "Chromosomes incolores : la préparation n'a pas de carmin acétique."; }
  if (stainK() < STAIN_OK) { ST.flags.pale = true; once("paleId", "warn", "Chromosomes trop pâles (coloration de " + clk(s.stainT) + ") : phase impossible à reconnaître.", s.anth.dry ? "dry" : "pale"); return s.anth.dry ? "Cellules écrasées à sec : le carmin les colore mal." : "Chromosomes encore trop pâles : laisse le carmin colorer plus longtemps."; }
  return "";
}
function pickAt(x, y) {
  const i = cellAt(x, y); if (i < 0) { toast("Clique au centre d'une cellule pour dire en quelle phase elle est.", ""); return; }
  const blk = idBlock(); if (blk) { toast(blk, "bad"); return; }
  const p = $("#mvPick"), c = ST.sl.field.cells[i];
  p.innerHTML = `<div class="ph"><span>Cette cellule est en…</span><button type="button" data-x="1">✕</button></div><div class="gr">${PH_ROWS.map((k) => `<button type="button" data-p="${k}">${PH[k]}</button>`).join("")}<button type="button" class="w" data-p="none">pas en division (interphase ou grain de pollen)</button></div>`;
  p.hidden = false; const r = p.getBoundingClientRect(), side = x + 60 + r.width < window.innerWidth - 8 ? x + 60 : x - 60 - r.width; p.style.left = clamp(side, 8, window.innerWidth - r.width - 8) + "px"; p.style.top = clamp(y - r.height / 2, 8, window.innerHeight - r.height - 8) + "px";
  p.querySelector("[data-x]").onclick = closePick; p.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { closePick(); identify(i, b.dataset.p); }));
  ST.pickCell = c;
}
function identify(i, a) {
  const s = ST.sl, f = s.field, c = f && f.cells[i]; if (!c) return false; const blk = idBlock(); if (blk) { toast(blk, "bad"); return false; }
  const truth = c.ph, tw = truth === "int" || truth === "POL" ? "none" : truth; ST.picks++;
  if (a === tw) {
    c.idOk = a; MV.dirty = true;
    if (a === "none") { log("info", "Juste : cette cellule n'est pas en division (" + (truth === "POL" ? "grain de pollen" : "interphase") + ").", truth === "POL" ? "old" : "young"); toast("Juste : cette cellule n'est pas en division.", "good"); return true; }
    const first = ST.found[a] == null; ST.found[a] = i; log("good", "Cellule reconnue : " + PH[a] + ". Bravo !", /1$/.test(a) ? "meioI" : "meioII"); toast("Bravo ! " + PH[a], "good");
    if (first) { renderTable(); if (!ST.tblShown) ST.tblPend = true; } return true;
  }
  ST.miss++; const pair = (x, y) => (a === x && tw === y) || (a === y && tw === x); let why = "phases", msg = "Ce n'est pas cette phase : regarde les chromosomes (appariés ou non, à l'équateur ou vers les pôles) et le nombre de cellules.";
  if (pair("M1", "M2")) { ST.flags.confM = true; why = "confM"; msg = "Métaphase I ou II ? Bivalents dans une seule cellule, ou plaque simple dans chacune des deux cellules ?"; }
  else if (pair("A1", "A2")) { ST.flags.confA = true; why = "confA"; msg = "Anaphase I ou II ? Deux lots de chromosomes à deux chromatides, ou quatre lots de chromatides ?"; }
  log("warn", "Réponse refusée : cette cellule n'est pas " + (a === "none" ? "au repos" : "en " + PH[a]) + ".", why); toast(msg, "bad"); return false;
}

function drawMicro() {
  const V = MVV; if (!V) return; const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const pr0 = $("#mv").getBoundingClientRect(), avW = window.innerWidth < 760 ? window.innerWidth - 40 : pr0.width - 250 - 14 - 26, avH = window.innerWidth < 760 ? window.innerHeight - 330 : pr0.height - 60;
  $("#mvZ").textContent = fmt(MV.z / 1000, 2) + " mm"; $("#mvZb").style.width = (100 * MV.z) / MAX_Z + "%";
  const css = Math.round(clamp(Math.min(avW, avH), 220, 720)); if (V.size !== css) { V.size = css; V.cv.style.width = V.cv.style.height = css + "px"; V.cv.width = V.cv.height = V.buf.width = V.buf.height = Math.round(css * dpr); }
  const D = V.cv.width, R0 = D / 2, b = V.buf.getContext("2d"), ctx = V.cv.getContext("2d");
  const s = ST.sl.on ? ST.sl : null, f = s && s.anth ? genField() : null, fov = fovUm(), sc = D / fov, cx0 = MV.pan[0], cy0 = MV.pan[1];
  const tx = (p) => [R0 + (p[0] - cx0) * sc, R0 + (p[1] - cy0) * sc];
  b.setTransform(1, 0, 0, 1, 0, 0); b.fillStyle = s ? (s.carm ? "#f5e6e8" : "#f2efe6") : "#fbfaf4"; b.fillRect(0, 0, D, D);
  V.hits = []; let best = null, bd = 1e9; const k = stainK();
  if (f) {
    const half = fov / 2 + 80;
    for (const pts of f.deb) { b.beginPath(); pts.forEach((p, i) => { const t = tx(p); i ? b.lineTo(t[0], t[1]) : b.moveTo(t[0], t[1]); }); b.closePath(); b.fillStyle = s.carm ? "rgba(170,90,60,.35)" : "rgba(200,160,60,.4)"; b.fill(); b.strokeStyle = "rgba(120,70,40,.35)"; b.lineWidth = Math.max(0.6, 2 * sc); b.stroke(); }
    if (f.mass) { const m = f.mass, c = tx([0, 0]); b.fillStyle = s.carm ? "rgba(92,18,34,.94)" : "rgba(150,112,38,.93)"; b.beginPath(); b.ellipse(c[0], c[1], m.rx * sc, m.ry * sc, 0, 0, 6.29); b.fill(); const Rr = rng(ST.seed + 5); b.fillStyle = s.carm ? "rgba(140,40,60,.35)" : "rgba(190,150,60,.35)"; for (let i = 0; i < 160; i++) { const a = Rr() * 6.28, d = Math.sqrt(Rr()), p = tx([Math.cos(a) * d * m.rx * 0.95, Math.sin(a) * d * m.ry * 0.9]); b.beginPath(); b.arc(p[0], p[1], Math.max(0.8, (15 + Rr() * 30) * sc), 0, 6.29); b.fill(); } }
    for (let i = 0; i < f.cells.length; i++) {
      const c = f.cells[i]; if (c.hid || Math.abs(c.x - cx0) > half || Math.abs(c.y - cy0) > half) continue;
      drawCell(b, c, tx, sc, k, s.carm > 0);
      const t = tx([c.x, c.y]), rr = c.r * sc * (c.ph === "TET" ? 1.08 : c.ph === "A1" ? 1.06 : 1); V.hits.push({ x: t[0] / dpr, y: t[1] / dpr, r: Math.max(6, rr / dpr), i });
      const dd = Math.hypot(t[0] - R0, t[1] - R0); if (dd < bd && dd < R0 * 0.5) { bd = dd; best = c; }
      if (c.idOk && c.idOk !== "none" && rr > 10) { b.strokeStyle = "rgba(30,150,80,.85)"; b.lineWidth = Math.max(1.5, 2.2 * dpr); b.setLineDash([6 * dpr, 4 * dpr]); b.beginPath(); b.arc(t[0], t[1], rr * 1.25, 0, 6.29); b.stroke(); b.setLineDash([]); }
    }
  }
  if (s) {
    for (const bu of s.bubbles) { const c = tx([bu.x, bu.y]), r = bu.r * sc; if (c[0] + r < 0 || c[0] - r > D || c[1] + r < 0 || c[1] - r > D) continue; const g = b.createRadialGradient(c[0], c[1], r * 0.5, c[0], c[1], r); g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(0.72, "rgba(235,235,235,0.85)"); g.addColorStop(0.86, "rgba(25,25,25,0.9)"); g.addColorStop(0.95, "rgba(40,40,40,0.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); b.fillStyle = g; b.beginPath(); b.arc(c[0], c[1], r, 0, 7); b.fill(); }
    if (s.cracks) { b.strokeStyle = "rgba(30,30,30,.8)"; b.lineWidth = Math.max(1.2, 3 * sc); for (const cr of s.cracks) { b.beginPath(); cr.forEach((p, i) => { const c = tx(p); i ? b.lineTo(c[0], c[1]) : b.moveTo(c[0], c[1]); }); b.stroke(); } }
    V.hits = V.hits.filter((h) => !s.bubbles.some((bu) => { const c = tx([bu.x, bu.y]); return Math.hypot(c[0] / dpr - h.x, c[1] / dpr - h.y) < (bu.r * sc) / dpr; })); // cellule cachée par une bulle : pas cliquable
  }
  const fq = focusQ(), blur = s ? Math.min(18, Math.max(0, fq - 0.45) * 1.5) * dpr + (s.wet ? 7 * dpr : 0) + (!s.lam && MV.obj >= 10 ? 1.2 * dpr : 0) : 0;
  const br = ST.lamp ? (0.3 + 0.85 * MV.light) * (0.5 + 0.5 * MV.diaph) * (s && s.wet ? 1.1 : 1) : 0, ct = (0.82 + (1 - MV.diaph) * 0.65) * (s && s.wet ? 0.6 : 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, D, D); ctx.save(); ctx.beginPath(); ctx.arc(R0, R0, R0, 0, 7); ctx.clip(); ctx.fillStyle = "#020203"; ctx.fillRect(0, 0, D, D);
  if (br > 0.02) { ctx.filter = `blur(${blur.toFixed(1)}px) brightness(${br.toFixed(3)}) contrast(${ct.toFixed(3)})`; ctx.drawImage(V.buf, 0, 0); ctx.filter = "none"; }
  const vg = ctx.createRadialGradient(R0, R0, R0 * 0.55, R0, R0, R0); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(0.85, "rgba(0,0,0,.18)"); vg.addColorStop(1, "rgba(0,0,0,.85)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, D, D); ctx.restore();
  if (br <= 0.15 || fq > 2.2) V.hits = [];
  $("#mvG").textContent = "×" + Gnow(); $("#mvF").textContent = "objectif ×" + MV.obj + " · oculaire ×" + MV.oc + " · champ ≈ " + (fov >= 1000 ? fmt(fov / 1000, 1) + " mm" : Math.round(fov) + " µm");
  document.querySelectorAll("#mvObj button").forEach((x) => x.classList.toggle("on", +x.dataset.o === MV.obj)); document.querySelectorAll("#mvOc button").forEach((x) => x.classList.toggle("on", +x.dataset.c === MV.oc));
  const nf = PH_REQ.filter((p) => ST.found[p] != null).length;
  $("#mvT").innerHTML = !ST.lamp ? "Lampe éteinte : allume-la (menu du microscope)." : !s ? "Aucune lame sur la platine." : MV.obj === 40 ? "<b>Clique sur une cellule</b> pour dire en quelle phase elle est (" + nf + " / " + PH_REQ.length + " phases trouvées). Fais glisser l'image pour déplacer la lame ; molette : vis micrométrique." : "Fais glisser l'image pour déplacer la lame. Molette de la souris sur l'image : vis micrométrique. Les phases se reconnaissent à l'objectif ×40.";
  drawMvLegend(best, f, s, sc, tx, dpr, fq, br, k);
}
function drawMvLegend(c, f, s, sc, tx, dpr, fq, br, k) {
  const V = MVV, el = V.leg, show = !window.__legOff; V.legN = 0; const items = [], q = 1 / dpr, T = (p) => { const t = tx(p); return [t[0] * q, t[1] * q]; };
  if (f && br > 0.15 && fq < 2.2) {
    if (f.mass && Math.hypot(MV.pan[0], MV.pan[1]) < f.mass.rx) items.push({ a: T([MV.pan[0] * 0.5, MV.pan[1] * 0.5]), t: "anthère entière", m: "masse épaisse et opaque", c: "#7a2a3a" });
    if (c && Gnow() >= 400) {
      const g = cellGeo(c), P = (u, v) => T(L2(c, u, v));
      items.push({ a: P(g.parts[0][2] * 0.9 + (g.parts[0][0] || 0), 0), t: g.pol ? "grain (paroi épaisse sculptée)" : "cellule", m: g.pol ? "" : g.parts.length > 1 ? "deux cellules accolées" : g.walls.length > 1 ? "quatre cellules dans une même enveloppe" : "issue de l'anthère", c: "#a3306f" });
      if (g.ch.length && s.carm && k > 0.3) { const ch = g.ch[Math.floor(g.ch.length / 2)], p = ch.p[Math.floor(ch.p.length / 2)]; items.push({ a: P(p[0], p[1]), t: "chromosomes", m: "colorés par le carmin", c: "#68062a" }); }
      if (g.nuc.length) { const n = g.nuc[0]; items.push({ a: P(n[0], n[1]), t: "noyau", c: "#8a5a68" }); }
      if (g.walls.length) { const w = g.walls[0]; items.push({ a: P((w[0][0] + w[1][0]) * 0.5 + w[1][0] * 0.3, (w[0][1] + w[1][1]) * 0.5 + w[1][1] * 0.3), t: "cloison", c: "#7a4a5a" }); }
    } else if (c) items.push({ a: T([c.x, c.y]), t: "une cellule", m: "grossis davantage pour voir ses chromosomes", c: "#a3306f" });
  }
  if (s && br > 0.15) { const bu = s.bubbles.find((b) => { const t = tx([b.x, b.y]), D = V.cv.width; return Math.hypot(t[0] - D / 2, t[1] - D / 2) < D * 0.42; }); if (bu) { const t = tx([bu.x + bu.r * 0.7, bu.y]); items.push({ a: [t[0] * q, t[1] * q], t: "bulle d'air", m: "cercle à bord noir épais", c: "#33404d" }); } }
  { const S0 = V.size / 2; for (let n = items.length - 1; n >= 0; n--) { const a = items[n].a; if (Math.hypot(a[0] - S0, a[1] - S0) > S0 * 0.93) items.splice(n, 1); } }
  V.legN = items.length; const svg = el.querySelector("svg"), tags = el.querySelector(".tags"), ttl = el.querySelector(".ttl");
  if (!show || !items.length) { svg.innerHTML = ""; tags.innerHTML = ""; ttl.textContent = ""; return; }
  const S = V.size; items.forEach((i) => (i.s = i.a[0] < S / 2 ? "L" : "R"));
  for (const side of ["L", "R"]) { const g = items.filter((i) => i.s === side).sort((a, b) => a.a[1] - b.a[1]); g.forEach((i, n) => { i.x = side === "L" ? 10 : S - 10; i.y = clamp(i.a[1], 20, S - 20); if (n && i.y - g[n - 1].y < 44) i.y = g[n - 1].y + 44; }); }
  ttl.textContent = ST.fini && c && Gnow() >= 400 ? PH[c.ph].replace(/^./, (x) => x.toUpperCase()) + (c.ph === "M1" ? " : bivalents à l'équateur" : c.ph === "A1" ? " : séparation des homologues" : c.ph === "A2" ? " : séparation des chromatides" : c.ph === "M2" ? " : plaque simple, 12 chromosomes" : "") : "";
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
  const ctl = new THREE.OrbitControls(cam, R.domElement); Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, minDistance: 0.05, maxDistance: 2.6, maxPolarAngle: Math.PI * 0.48, enablePan: true, screenSpacePanning: true, panSpeed: 0.5, rotateSpeed: 0.6 }); ctl.target.set(0, BENCH + 0.15, -0.15);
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
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeMenu(); closePick(); if (MV.open) closeView(); else $("#exao").hidden = true; } });
  R.domElement.addEventListener("dblclick", () => { if (ST.cur && ST.cur.cam) look(ST.cur.cam); });
  let pend = false; const raf = (f) => { if (pend) return; pend = true; requestAnimationFrame((t) => { pend = false; f(t); }); };
  let prev = performance.now(); const loop = (now) => { raf(loop); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; tick(dt * demoMul(), dt); ctl.update(); viewOffset(); R.render(scene, cam); placeLabels(); }; raf(loop); setInterval(() => { if (performance.now() - prev > 250) loop(performance.now()); }, 120);
}
function focusCam(c) { if (!c) return; const p1 = new THREE.Vector3(c.p[0], BENCH + c.p[1], c.p[2]), q1 = new THREE.Vector3(c.t[0], BENCH + c.t[1], c.t[2]); if (L.cam.position.distanceTo(p1) < 0.03 && L.ctl.target.distanceTo(q1) < 0.03) return; L.tw = { t0: performance.now(), p0: L.cam.position.clone(), p1, q0: L.ctl.target.clone(), q1 }; }

/* ------------------------------------------------------------ simulation : chaque image */
const COL_Y = new THREE.Color(0xe8c23a).convertSRGBToLinear(), COL_R = new THREE.Color(0x8a1030).convertSRGBToLinear(), COL_D = new THREE.Color(0xb98a2a).convertSRGBToLinear();
function tick(dt, rdt = dt) {
  L.g.updateMatrixWorld();
  try { legendTick(); } catch (e) { console.error(e); }
  if ($("#overlay").hidden === false) { if (MV.open && MV.dirty) { MV.dirty = false; drawMicro(); } return; }
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt);
  if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q[0] && ST.q[0].obj && ST.q[0].obj.parent && !L.tw && !CAM_FIX.has(camFocus) && !MV.open) { const wp = new THREE.Vector3(); ST.q[0].obj.getWorldPosition(wp); wp.y -= 0.03; const d = wp.sub(L.ctl.target).multiplyScalar(Math.min(1, dt * 3)); L.ctl.target.add(d); L.cam.position.add(d); } if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); }
  for (const m of LIQS) m.emissive.copy(m.color).multiplyScalar(0.45);
  L.g.updateMatrixWorld();
  dropTick(dt);
  if (ST.fall) { const f = ST.fall; f.t += dt; const k = clamp(f.t / f.dur, 0, 1); X.drop.visible = k < 1; X.drop.position.lerpVectors(f.a, f.b, k); X.drop.position.y = lerp(f.a.y, f.b.y, k * k); if (k >= 1) ST.fall = null; }
  { const u = X.dropper.userData; u.liq.visible = X.dropper.parent !== X.carmin; }
  // --- temps de l'expérience (accéléré, sauf pendant un geste) : coloration au carmin acétique
  const s = ST.sl, dtm = (dt * (isBusy() ? 1 : ST.acc)) / 60;
  if (s.anth && s.carm) { const k0 = stainK(); ST.simT += dtm; s.stainT += dtm * (s.anth.crushed ? 1 : 0.25); if (MV.open && Math.abs(stainK() - k0) > 2e-4) MV.dirty = true; }
  X.lcdA.set("COL " + (s.anth && s.carm ? clk(s.stainT) : "--:--"));
  { const k = stainK(); X.debM.color.copy(s.anth && s.anth.dry ? COL_D : COL_Y).lerp(COL_R, s.carm ? Math.max(0.35, k) : 0); X.anthM.color.copy(ST.sl.anth && budOf().stage === "old" ? COL_D : COL_Y).lerp(COL_R, s.carm ? 0.35 + 0.25 * k : 0); }
  // --- microscope : vis maintenues, mise au point automatique de la démo, observation enregistrée
  knobGlow(MV.hold ? MV.hold.kind : MV.goal ? MV.goal.kind : null);
  if (MV.hold) { const rate = MV.hold.kind === "macro" ? 1500 : 9; moveZ(MV.hold.dir * rate * rdt * (ST.demo ? demoMul() : 1)); }
  if (MV.goal) { const G = MV.goal, rate = (G.kind === "macro" ? 1500 : 9) * rdt * demoMul(), d = G.z - MV.z; if (Math.abs(d) <= rate) { MV.z = G.z; MV.goal = null; } else MV.z += Math.sign(d) * rate; stage3d(); MV.dirty = true; }
  if (MV.pTo) { const P = MV.pTo; P.t += rdt * demoMul(); const e = clamp(P.t / P.dur, 0, 1), w = e * e * (3 - 2 * e); MV.pan = [lerp(P.a[0], P.b[0], w), lerp(P.a[1], P.b[1], w)]; MV.dirty = true; if (e >= 1) MV.pTo = null; }
  if (MV.open && s.on && s.anth && ST.lamp && MV.light > 0.15 && focusQ() < 1.6 && !s.wet) {
    if (!s.seen[MV.obj]) { s.seen[MV.obj] = true; if (MV.obj === 40 && !s.seen[4] && !s.seen[10]) once("skipLow", "warn", "Observation directe au fort grossissement : on commence par l'objectif ×4 pour trouver la préparation.", "low"); log("good", "Image nette de la préparation à G = ×" + Gnow() + ".", MV.obj === 4 ? "low" : "micro"); if (MV.obj >= 10 && !s.anth.crushed) once("seeMass", "warn", "On ne voit qu'une masse opaque : l'anthère n'a pas été écrasée.", "noCrush"); if (MV.obj >= 10 && s.anth.crushed) { const st = budOf().stage; if (st === "old") once("seeOld", "warn", "Que des grains de pollen : aucune cellule en division dans cette anthère.", "old"); if (st === "young") once("seeYoung", "warn", "Les cellules sont presque toutes au repos : peu de phases visibles.", "young"); } }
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
  const s = ST.sl, b = budOf();
  const rows = [["Boutons", ST.buds.map((x, i) => i + 1 + " : ≈ " + fmt(x.len, 1) + " mm").join(" · ")], ["Lame", (s.anth ? "anthère du bouton " + (s.anth.bud + 1) + (s.anth.crushed ? (s.anth.dry ? " écrasée à sec" : " écrasée") : " entière") : "pas d'anthère") + " · " + (s.carm ? s.carm + " goutte(s) de carmin" : "pas de carmin") + " · " + (s.lam === 1 ? "lamelle" : s.lam === 2 ? "lamelle à plat (bulles)" : "sans lamelle") + (s.on ? " · sur la platine" : "") + (s.broken ? " · lamelle fêlée" : "")], ["Coloration", s.carm && s.anth ? clk(s.stainT) + " (≈ 5 min conseillées)" : "—"], ["Microscope", (ST.lamp ? "lampe allumée" : "lampe éteinte") + " · objectif ×" + MV.obj + " · oculaire ×" + MV.oc + " · G = ×" + Gnow()], ["Phases reconnues", PH_ROWS.filter((p) => ST.found[p] != null).map((p) => PH[p]).join(", ") || "aucune"], ["Essai nº", String(ST.attempts)]];
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}

/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o)), s = ST.sl;
  const budItem = (i) => I("🔪", "Bouton " + (i + 1) + " (≈ " + fmt(ST.buds[i].len, 1) + " mm) : prélever une anthère", () => prelever(i), { s: ST.buds[i].cut ? "déjà ouvert" : "" });
  if (name === "boite" || name === "scalpel" || name === "pince") { if (s.anth) I("ℹ", "La lame porte déjà une anthère", () => toast("Pour changer de bouton, jette d'abord la préparation (menu de la lame).")); else for (let i = 0; i < 3; i++) budItem(i); }
  if (/^bouton\d$/.test(name)) { const i = +name.slice(6) - 1; if (s.anth) I("ℹ", "La lame porte déjà une anthère", () => toast("Pour changer de bouton, jette d'abord la préparation (menu de la lame).")); else budItem(i); }
  if (name === "carmin") { if (!s.lam && !s.on) I("💧", "Déposer deux gouttes de carmin acétique sur la lame", dropCarmin, { s: s.anth ? "sur l'anthère" : "pas encore d'anthère" }); else I("ℹ", "Carmin acétique", () => toast(s.lam ? "La lamelle est posée : le carmin se dépose avant." : "Retire d'abord la lame de la platine.")); }
  if (name === "aiguille") { if (s.anth && !s.anth.crushed && !s.lam && !s.on) I("🪡", "Écraser l'anthère" + (s.carm ? " dans le carmin" : " (pas encore de carmin)"), crush, { d: !s.carm }); else I("ℹ", "Aiguille lancéolée", () => toast(!s.anth ? "Pose d'abord une anthère sur la lame." : s.anth.crushed ? "L'anthère est déjà écrasée." : "La lamelle est posée : on écrase avant.")); }
  if (name === "lame") {
    if (!s.on) {
      if (!s.lam) { if (!s.carm || s.carm < 4) I("💧", "Déposer deux gouttes de carmin acétique", dropCarmin); if (s.anth && !s.anth.crushed) I("🪡", "Écraser l'anthère (aiguille lancéolée)", crush, { d: !s.carm }); }
      if (!s.anth && !s.lam) I("🔪", "Y poser une anthère (choisir un bouton)", () => openMenu("boite", window.innerWidth / 2, window.innerHeight / 2));
      if (!s.lam && (s.anth || s.carm)) { I("🔲", "Poser la lamelle (inclinée à 45°, descendue doucement)", () => lamelle(false)); I("🔲", "Lâcher la lamelle à plat", () => lamelle(true), { d: true }); }
      if (s.anth) I("🔬", "Placer sur la platine du microscope", slideToStage);
      if (s.anth || s.carm) I("🗑", "Jeter la préparation", trashSlide, { d: true });
    } else { I("🔬", "Regarder dans l'oculaire", openView); I("⬆", "Retirer de la platine", slideBack); }
    if (!items.length) I("ℹ", "Lame propre", () => toast("Une anthère, deux gouttes de carmin, l'écraser, colorer, puis la lamelle."));
  }
  if (name === "lamelles") I("ℹ", "Lamelles 22 × 22 mm", () => toast("Elle se pose depuis le menu de la lame."));
  if (name === "micro") {
    I(ST.lamp ? "⏻" : "💡", ST.lamp ? "Éteindre la lampe" : "Allumer la lampe", () => setLamp(!ST.lamp));
    I("🔬", "Regarder dans l'oculaire", openView);
    if (!s.on && s.anth) I("⬇", "Placer la lame sur la platine", slideToStage);
    if (s.on) I("⬆", "Retirer la lame", slideBack);
  }
  if (name === "minuteur") I("⏱", "Durée de la coloration", () => toast(s.anth && s.carm ? "Coloration au carmin depuis " + clk(s.stainT) + " (≈ 5 min conseillées)." : "La coloration démarre quand le carmin touche l'anthère."));
  if (name === "bin") I("🗑", "Tout vider et recommencer (nouvel essai)", emptyAll, { d: true });
  return items;
}
function emptyAll() { if (isBusy()) return busyToast(); closeView(); resetState(true); look("wide"); log("info", "Paillasse vidée et nettoyée : essai nº " + ST.attempts + " (de nouveaux boutons).", null); }
const NAMES = { boite: "Boutons floraux de lis", bouton1: "Bouton 1", bouton2: "Bouton 2", bouton3: "Bouton 3", scalpel: "Scalpel", pince: "Pince fine", aiguille: "Aiguille lancéolée", carmin: "Carmin acétique", lame: "Lame", lamelles: "Lamelles", micro: "Microscope optique", minuteur: "Minuteur", bin: "Déchets" };
const INFO = {
  boite: "<b>Boutons floraux de lis</b> de tailles différentes, sur papier filtre humide ; la règle donne leur longueur. La méiose se fait dans les anthères.",
  bouton1: "<b>Bouton floral de lis</b> : ses 6 étamines portent les anthères où se forment les grains de pollen.", bouton2: "<b>Bouton floral de lis</b> : ses 6 étamines portent les anthères où se forment les grains de pollen.", bouton3: "<b>Bouton floral de lis</b> : ses 6 étamines portent les anthères où se forment les grains de pollen.",
  scalpel: "<b>Scalpel</b> : fend le bouton pour atteindre les anthères.",
  pince: "<b>Pince fine</b> : prélève une anthère et la pose sur la lame.",
  aiguille: "<b>Aiguille lancéolée</b> : écrase l'anthère dans le carmin pour libérer les cellules mères des grains de pollen.",
  carmin: "<b>Carmin acétique</b> : colorant acide qui fixe les cellules et colore les chromosomes en rouge (gants, lunettes).",
  lame: "<b>Lame</b> : anthère, carmin, écrasement, coloration, puis lamelle.",
  lamelles: "<b>Lamelles</b> : fines plaques de verre qui couvrent la préparation.",
  micro: "<b>Microscope optique</b> : objectifs ×4, ×10, ×40, oculaire ×10 ou ×15. Les phases de la méiose se reconnaissent au ×40.",
  minuteur: "<b>Minuteur</b> : durée de la coloration au carmin acétique.",
  bin: "<b>Déchets</b> : lames, lamelles et végétaux usagés.",
};
function showTip(name, x, y) {
  let t = $("#tip"); if (!t) { t = document.createElement("div"); t.id = "tip"; t.className = "tip"; document.body.append(t); }
  if (!name || !INFO[name] || !$("#menu").hidden || $("#overlay").hidden === false || MV.open) { t.hidden = true; return; }
  if (t.dataset.n !== name) { t.dataset.n = name; t.innerHTML = INFO[name]; }
  t.hidden = false; const r = t.getBoundingClientRect(), lim = (v, a, b) => Math.max(a, Math.min(b, v));
  t.style.left = lim(x + 16, 8, window.innerWidth - r.width - 8) + "px"; t.style.top = lim(y + 18, 8, window.innerHeight - r.height - 8) + "px";
}
const HELP_KEY = { boite: 0, bouton1: 0, bouton2: 0, bouton3: 0, carmin: 1, aiguille: 2, scalpel: 3, pince: 3, lame: 4, lamelles: 4, micro: 5, minuteur: 6, bin: 7 };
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

/* ------------------------------------------------------------ tableau : phases reconnues, chromosomes comptés par l'élève, 2n ou n */
const QS = {
  q1: { t: "Ce qui distingue la métaphase I d'une métaphase de mitose :", o: ["les chromosomes ont deux chromatides", "les chromosomes homologues sont appariés en bivalents à l'équateur", "il n'y a pas de fuseau"], ok: 1, need: () => ST.found.M1 != null, why: "mitose" },
  q2: { t: "Le nombre de chromosomes passe de 2n à n :", o: ["à l'anaphase II, par séparation des chromatides", "à la fécondation", "à l'anaphase I, par séparation des chromosomes homologues"], ok: 2, need: () => ST.found.A1 != null && ST.found.A2 != null, why: "meioI" },
  q3: { t: "Une cellule mère (2n = 24) donne à la fin de la méiose :", o: ["4 cellules à n = 12 chromosomes", "2 cellules à 2n = 24 chromosomes", "4 cellules à 2n = 24 chromosomes"], ok: 0, need: () => ST.found.TET != null, why: "meioII" },
  q4: { t: "Le caryotype du lis reste constant de génération en génération parce que :", o: ["la mitose double le nombre de chromosomes", "la méiose donne des cellules à n chromosomes et la fécondation rétablit 2n", "les gamètes ont 2n chromosomes"], ok: 1, need: () => ST.found.TET != null && ST.found.M1 != null, why: "caryo" },
};
const qOk = (q) => q.ok;
function checkN(p, txt) {
  if (ST.found[p] == null) { toast("Reconnais d'abord une cellule en " + PH[p] + " dans l'oculaire.", "bad"); return false; }
  const v = parseFloat(String(txt).replace(/\s/g, "").replace(",", ".")); if (isNaN(v)) { toast("Écris un nombre entier, par exemple 12.", "bad"); return false; }
  if (Math.abs(v - PH_N[p]) < 0.01) { ST.ans["n" + p] = PH_N[p]; log("good", PH[p].replace(/^./, (x) => x.toUpperCase()) + " : " + PH_N[p] + " chromosomes " + (/^A/.test(p) ? "par lot" : "par cellule") + ". Bravo !", "count"); toast("Bravo ! " + PH_N[p] + " chromosomes", "good"); renderTable(); return true; }
  ST.miss++; log("warn", "Nombre de chromosomes refusé (" + PH[p] + ") : " + String(txt).trim() + ".", "count"); toast(p === "M1" || p === "P1" ? "Faux, refusé : compte les bivalents, chacun réunit deux chromosomes homologues." : "Faux, refusé : compte les chromosomes d'une cellule (ou d'un lot qui part vers un pôle).", "bad"); return false;
}
function checkGarn(p, v) {
  if (ST.found[p] == null) return toast("Reconnais d'abord cette phase.", "bad");
  if (v === PH_G[p]) { ST.ans["g" + p] = v; log("good", PH[p] + " : " + (v ? "n (haploïde)" : "2n (diploïde)") + ". Bravo !", v ? "meioI" : "count"); toast("Bravo !", "good"); }
  else { ST.miss++; log("warn", "Réponse refusée : garniture chromosomique en " + PH[p] + ".", "meioI"); toast("Les homologues sont-ils encore ensemble dans la cellule (2n) ou déjà séparés (n) ?", "bad"); }
  renderTable();
}
function checkQ(k, i) {
  const q = QS[k]; if (!q.need()) { toast("Reconnais d'abord les phases utiles dans l'oculaire.", "bad"); return false; }
  if (i === qOk(q)) { ST.ans[k] = i; log("good", "Réponse juste : " + q.t + " " + q.o[i] + ".", q.why); toast("Bravo !", "good"); renderTable(); return true; }
  ST.miss++; log("warn", "Réponse refusée : " + q.t, q.why); toast("Ce n'est pas ce que montre l'observation : relis le « Pourquoi ? » du carnet.", "bad"); renderTable(); return false;
}
function renderTable(soft) {
  const box = $("#tbl"); if (!box || !ST.ans) return;
  const sig = JSON.stringify([ST.found, ST.ans]); if (soft && box.dataset.sig === sig) return; box.dataset.sig = sig;
  if (soft && box.contains(document.activeElement)) return;
  const na = (t = "—") => `<td class="na">${t}</td>`;
  const row = (p) => { const f = ST.found[p] != null, opt = !PH_REQ.includes(p);
    const nc = !f ? na() : ST.ans["n" + p] != null ? `<td class="ok">${PH_N[p]}<small>✓ Bravo !</small></td>` : `<td class="in"><input type="text" inputmode="numeric" autocomplete="off" spellcheck="false" data-n="${p}" placeholder="nombre ?" aria-label="Nombre de chromosomes ${PH[p]}"><button type="button" title="Valider">✓</button></td>`;
    const gc = !f ? na() : ST.ans["g" + p] != null ? `<td class="ok">${ST.ans["g" + p] ? "n" : "2n"}<small>✓ Bravo !</small></td>` : `<td class="in"><select data-g="${p}" aria-label="2n ou n"><option value="">choisis…</option>${GARN.map((o, j) => `<option value="${j}">${o}</option>`).join("")}</select></td>`;
    return `<tr><td><b>${PH[p]}</b>${opt ? "<small>facultatif</small>" : ""}</td>${f ? '<td class="au">✓ repérée</td>' : na("— à repérer")}${nc}${gc}</tr>`; };
  const qrow = (k) => { const q = QS[k]; const cell = ST.ans[k] != null ? `<td class="ok" style="white-space:normal">${q.o[ST.ans[k]]}<small>✓ Bravo !</small></td>` : !q.need() ? na("— (à observer)") : `<td class="in wq"><select data-q="${k}" aria-label="${q.t}"><option value="">choisis…</option>${q.o.map((o, i) => `<option value="${i}">${o}</option>`).join("")}</select></td>`; return `<tr><td><b>${q.t}</b></td>${cell}</tr>`; };
  box.innerHTML = `<table class="mt st"><tr><th>Phase</th><th>Cellule<br>(objectif ×40)</th><th class="c">Chromosomes par cellule<br>(par lot en anaphase)</th><th class="c">2n ou n ?</th></tr>${PH_ROWS.map(row).join("")}</table><table class="mt st"><tr><th>Question</th><th>Ta réponse</th></tr>${Object.keys(QS).map(qrow).join("")}</table>`;
  box.querySelectorAll("input[data-n]").forEach((inp) => { const p = inp.dataset.n, go1 = () => { if (!inp.value.trim()) return; if (!checkN(p, inp.value)) { inp.value = ""; const td = inp.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recompte"; inp.focus(); } }; inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") go1(); }); inp.nextElementSibling.onclick = go1; });
  box.querySelectorAll("select[data-g]").forEach((s) => (s.onchange = () => { if (s.value !== "") checkGarn(s.dataset.g, +s.value); }));
  box.querySelectorAll("select[data-q]").forEach((s) => (s.onchange = () => { if (s.value !== "") checkQ(s.dataset.q, +s.value); }));
}
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }

/* ------------------------------------------------------------ bilan */
function evaluate() { /*fini*/
  const s = ST.sl; if (!s.seen[10] && !s.seen[40] && !ST.used.length) { toast("Prépare d'abord une anthère et observe-la nettement au microscope (objectif ×10 ou ×40).", "bad"); return; }
  ST.fini = true; MV.dirty = true; setTimeout(() => toast("Expérience finie : clique sur un objet pour voir son résultat ; dans l'oculaire, la légende nomme la phase de la cellule du centre.", "good"), 1200);
  const pts = [], b = budOf(), fReq = PH_REQ.filter((p) => ST.found[p] != null), rowsOk = PH_ROWS.filter((p) => ST.found[p] != null).every((p) => ST.ans["n" + p] != null && ST.ans["g" + p] != null);
  const usedSt = (st) => ST.used.filter((i) => ST.buds[i].stage === st).map((i) => i + 1);
  if (usedSt("old").length) pts.push("Anthère d'un bouton trop âgé (bouton " + usedSt("old").join(", ") + ", ≈ " + fmt(ST.buds[usedSt("old")[0] - 1].len, 1) + " mm) : la méiose est terminée, l'anthère ne contient que des grains de pollen.");
  if (usedSt("young").length) pts.push("Anthère d'un bouton trop jeune (bouton " + usedSt("young").join(", ") + ", ≈ " + fmt(ST.buds[usedSt("young")[0] - 1].len, 1) + " mm) : cellules mères encore en interphase ou au début de la prophase I.");
  if ((s.anth && !s.anth.crushed) || ST.flags.lamNoCrush || ST.flags.seeMass) pts.push("Anthère non écrasée : les cellules restent enfermées, on ne voit qu'une masse opaque.");
  if (ST.flags.dry) pts.push("Anthère écrasée à sec, avant le carmin : cellules desséchées, mal colorées.");
  if (ST.flags.noStain || (s.anth && !s.carm)) pts.push("Pas de carmin acétique : chromosomes incolores.");
  if (ST.flags.pale) pts.push("Coloration trop courte : chromosomes trop pâles pour reconnaître les phases (≈ 5 min de carmin conseillées).");
  if (ST.flags.confM) pts.push("Confusion entre métaphase I (bivalents, une seule cellule) et métaphase II (plaque simple dans chacune des deux cellules).");
  if (ST.flags.confA) pts.push("Confusion entre anaphase I (deux lots de chromosomes à deux chromatides) et anaphase II (quatre lots de chromatides).");
  if (s.lam === 2) pts.push("Lamelle lâchée à plat : " + s.bubbles.length + " bulle(s) d'air cachent des cellules.");
  if (ST.flags.noLam) pts.push("Lame placée sans lamelle sur la platine.");
  if (ST.flags.crash) pts.push("Lamelle écrasée par l'objectif ×40 : la vis macrométrique ne s'utilise qu'au faible grossissement.");
  if (ST.flags.wet) pts.push("Objectif ×40 plongé dans la goutte de carmin (pas de lamelle) : image laiteuse.");
  if (ST.flags.skipLow) pts.push("Mise au point commencée directement au fort grossissement : on commence par l'objectif ×4.");
  if (fReq.length < PH_REQ.length) pts.push("Phases non reconnues : " + PH_REQ.filter((p) => ST.found[p] == null).map((p) => PH[p]).join(", ") + ".");
  if (ST.miss) pts.push(ST.miss + " réponse(s) refusée(s) (phases, nombres de chromosomes, questions).");
  const ok = b && b.stage === "meio" && s.anth.crushed && !s.anth.dry && fReq.length === PH_REQ.length && rowsOk, nAns = Object.keys(QS).filter((k) => ST.ans[k] != null).length;
  const o = $("#overlay"); o.hidden = false;
  o.innerHTML = `<div class="card"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · essai nº ${ST.attempts}</p><h1>${ok ? "Méiose observée : 2n = 24 → n = 12" : "Observation à compléter"}</h1>
  <div class="res"><span>Bouton utilisé</span><b>${b ? "bouton " + (s.anth.bud + 1) + " (≈ " + fmt(b.len, 1) + " mm) : " + (b.stage === "meio" ? "anthère en méiose" : b.stage === "old" ? "trop âgé (pollen)" : "trop jeune") : "—"}</b><span>Coloration</span><b>${s.anth && s.carm ? clk(s.stainT) + (stainK() >= STAIN_OK ? " · chromosomes bien colorés" : " · trop pâle") : "pas de carmin"}</b><span>Phases reconnues</span><b>${fReq.length} / ${PH_REQ.length}${PH_ROWS.filter((p) => !PH_REQ.includes(p) && ST.found[p] != null).length ? " (+ " + PH_ROWS.filter((p) => !PH_REQ.includes(p) && ST.found[p] != null).length + " facultative·s)" : ""}</b><span>Questions justes</span><b>${nAns} / ${Object.keys(QS).length}</b></div>
  <p>${ok ? "Dans l'anthère du jeune bouton, les cellules mères des grains de pollen (2n = 24) sont en méiose. Méiose I (réductionnelle) : appariement des homologues en prophase I, 12 bivalents sur la plaque équatoriale en métaphase I, séparation des homologues en anaphase I, deux cellules à n = 12 en télophase I. Méiose II (équationnelle) : séparation des chromatides, puis tétrades de 4 microspores à n = 12. La fécondation (n + n = 2n) rétablit le caryotype de l'espèce." : b && b.stage !== "meio" ? "Le bouton choisi n'était pas au stade de la méiose : prélève une anthère d'un bouton d'environ 1 à 2 cm." : "Il te manque des phases reconnues ou des nombres de chromosomes dans le tableau."}</p>
  ${pts.length ? "<p><b>Ce qui a influencé le résultat :</b></p><ul>" + pts.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation relevée.</p>"}
  <div class="row"><button class="btn" id="again" type="button">Vider et recommencer</button><button class="btn ghost" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="seeLog" type="button">Voir le carnet</button></div></div>`;
  $("#again").onclick = () => { o.hidden = true; emptyAll(); }; $("#look").onclick = () => { o.hidden = true; }; $("#seeLog").onclick = () => { o.hidden = true; openPanel(); };
}

/* ------------------------------------------------------------ démonstration : les mêmes gestes que l'élève, cadrés et expliqués */
const until = async (cond) => { while (!cond()) await demoTick(); };
const fast = async (cond) => { const a = ST.acc; ST.acc = 30; await until(cond); ST.acc = a; };
async function focusTo(kind, off = 0) { MV.goal = { z: zf() + off, kind }; await until(() => !MV.goal); }
async function demoLook() { if (!MV.open) openView(); setObj(4); setOc(10); MV.z = 6000; stage3d(); MV.pan = [0, 0]; await demoWait(0.8); await focusTo("macro", 25); await demoWait(1.2); await focusTo("micro"); await demoWait(1.2); }
function cellFor(p) { const f = genField(); let best = -1, bd = 1e9; f.cells.forEach((c, i) => { if (c.hid || c.ph !== p) return; const d = Math.hypot(c.x - MV.pan[0], c.y - MV.pan[1]) + (ST.sl.bubbles.some((b) => Math.hypot(b.x - c.x, b.y - c.y) < b.r + c.r) ? 1e6 : 0); if (d < bd) { bd = d; best = i; } }); return best; }
async function showPhase(p, w = 1.6) { const i = cellFor(p); if (i < 0) return; const c = ST.sl.field.cells[i]; MV.pTo = { a: [...MV.pan], b: [c.x, c.y], t: 0, dur: 1.1 }; await until(() => !MV.pTo); await demoWait(w); identify(i, p); await demoWait(0.9); }
const DEMO = [
  { k: "Bouton floral", t: "On choisit le bouton qui mesure entre 1 et 2 cm (la règle donne sa longueur). Le scalpel le fend, la pince fine prélève une anthère et la pose au centre de la lame.", why: "bouton", cam: "boutons", run: () => prelever(ST.buds.findIndex((b) => b.stage === "meio")), wait: 0.6 },
  { k: "Carmin acétique", t: "Deux gouttes de carmin acétique sur l'anthère : il fixe les cellules et colore les chromosomes en rouge.", why: "carmin", cam: "lame", run: () => dropCarmin(), wait: 0.6 },
  { k: "Écraser", t: "L'aiguille lancéolée écrase l'anthère dans le carmin : les cellules mères des grains de pollen s'étalent dans la goutte.", why: "ecraser", cam: "lame", run: () => crush(), wait: 0.6 },
  { k: "Coloration", t: "On laisse le carmin agir 5 minutes (temps accéléré) : le minuteur compte la durée de la coloration.", why: "stain", cam: "timer", run: () => fast(() => ST.sl.stainT >= STAIN_MIN + 0.05), wait: 0.8 },
  { k: "Lamelle", t: "La lamelle touche la goutte inclinée à 45°, puis descend doucement : le liquide chasse l'air.", why: "lamelle", cam: "lame", run: () => lamelle(false), wait: 0.6 },
  { k: "Platine", t: "La lame se place sur la platine, la préparation au-dessus du trou, tenue par les valets.", why: "stage", cam: "stage", run: () => slideToStage(), wait: 0.6 },
  { k: "Lampe", t: "On allume la lampe du microscope ; le diaphragme règle le contraste.", why: "lamp", cam: "micro", run: () => setLamp(true), wait: 0.6 },
  { k: "Objectif ×4", t: "Faible grossissement, G = 4 × 10 = ×40 : on trouve la préparation et on fait la mise au point à la vis macrométrique, puis à la vis micrométrique.", why: "low", cam: "micro", run: () => demoLook(), wait: 1.5 },
  { k: "Objectif ×10", t: "Moyen grossissement, G = ×100 : les objectifs sont parfocaux, la vis micrométrique suffit. Les cellules mères sont étalées en une seule couche.", why: "micro", cam: "micro", run: async () => { setObj(10); await demoWait(0.6); await focusTo("micro"); }, wait: 1.8 },
  { k: "Métaphase I", t: "Objectif ×40, G = ×400, vis micrométrique seulement. Cette cellule montre 12 bivalents alignés sur la plaque équatoriale : c'est la métaphase I.", why: "meioI", cam: "micro", run: async () => { setObj(40); await demoWait(0.6); await focusTo("micro"); await showPhase("M1", 2.2); }, wait: 1.5 },
  { k: "Méiose I", t: "Prophase I : les homologues appariés en longs filaments. Anaphase I : deux lots de 12 chromosomes à deux chromatides. Télophase I : deux cellules à n = 12.", why: "meioI", cam: "micro", run: async () => { for (const p of ["P1", "A1", "T1"]) await showPhase(p); }, wait: 1 },
  { k: "Méiose II", t: "Métaphase II : une plaque simple de 12 chromosomes dans chaque cellule. Anaphase II : les chromatides se séparent. Puis la tétrade de 4 microspores à n = 12.", why: "meioII", cam: "micro", run: async () => { for (const p of ["M2", "A2", "TET"]) await showPhase(p); }, wait: 1.5 },
  { k: "Mesures", t: "Dans le tableau : 24 chromosomes (2n) en prophase I et métaphase I, puis 12 chromosomes (n) après l'anaphase I ; puis les questions sur la mitose et le caryotype.", why: "caryo", cam: "micro", run: async () => { closeView(); showTable(); for (const p of PH_ROWS) if (ST.found[p] != null) { checkN(p, String(PH_N[p])); checkGarn(p, PH_G[p]); } for (const k in QS) if (QS[k].need()) checkQ(k, qOk(QS[k])); await demoWait(1); }, wait: 2.5 },
  { k: "Bilan", t: "Fin de la démonstration : à toi de refaire la préparation, avec ou sans erreurs.", why: null, cam: "wide", run: () => { closeView(); evaluate(); }, wait: 0.5 },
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
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); log("info", "Entrée au labo. Objectif : observer et reconnaître les phases de la méiose dans une anthère de jeune bouton de lis.", "bouton"); };
$("#reset").onclick = () => { if (isBusy()) return busyToast(); ST.q = []; resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre (de nouveaux boutons)."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); };
$("#btnTable").onclick = openTable;
$("#btnSpeed").onclick = () => { const v = [1, 5, 10, 30], k = (v.indexOf(ST.acc) + 1) % v.length; ST.acc = v[k]; toast("Temps de l'expérience accéléré ×" + ST.acc + " (coloration au carmin).", ""); };
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);
init3d(); buildView(); resetState(); stepButtons(); demoButtons();
/*legendes-meiose*/ /* légendes des vues de la paillasse ; dans l'oculaire, la légende est dessinée sur l'image (drawMvLegend) */
{
  const P = (o, a) => () => gpos(o, a).toArray(), lamOn = () => ST.sl.on;
  LEGS.micro = [
    { at: P(X.ocG, [0, 0.012, 0]), t: "oculaire", m: () => "×" + MV.oc, c: "#2b3440" },
    { at: P(X.rev, [-0.028, 0, 0]), t: "revolver", m: "porte les objectifs ×4, ×10, ×40", c: "#5d6670" },
    { at: () => gpos(X.objs[MV.obj], [0.009, -0.02, 0]).toArray(), t: () => "objectif ×" + MV.obj, m: "sur l'axe optique", c: { 4: "#d0302a", 10: "#b8961a", 40: "#2b7fd6" }[MV.obj] },
    { at: P(X.stage, [0.055, 0.004, 0.03]), t: "platine", m: "monte et descend avec les vis", c: "#33404d" },
    { at: P(X.clips[1], [0, 0.002, 0.03]), t: "valets", m: "tiennent la lame", c: "#7a8899" },
    { at: P(X.mic, [0, 0.038, 0.04]), t: "lampe", m: () => (ST.lamp ? "allumée" : "éteinte"), c: "#c99a1a" },
    { at: P(X.mic, [-0.034, 0.105, -0.075]), t: "vis macrométrique", m: "mise au point rapide (faible grossissement)", c: "#1d2024" },
    { at: P(X.mic, [0.046, 0.105, -0.075]), t: "vis micrométrique", m: "mise au point fine (fort grossissement)", c: "#1d2024" },
  ];
  LEGS.mview = [
    { at: P(X.mic, [-0.034, 0.105, -0.075]), t: "vis macrométrique", m: () => (MV.hold && MV.hold.kind === "macro" ? "en train de tourner" : "grande vis : mise au point rapide"), c: "#b07a10" },
    { at: P(X.mic, [0.046, 0.105, -0.075]), t: "vis micrométrique", m: () => (MV.hold && MV.hold.kind === "micro" ? "en train de tourner" : "petite vis : mise au point fine"), c: "#b07a10" },
    { at: P(X.stage, [0.055, 0.004, 0.03]), t: "platine", m: () => "monte et descend · " + fmt(MV.z / 1000, 2) + " mm", c: "#33404d" },
    { at: () => gpos(X.objs[MV.obj], [0.009, -0.02, 0]).toArray(), t: () => "objectif ×" + MV.obj, c: { 4: "#d0302a", 10: "#b8961a", 40: "#2b7fd6" }[MV.obj] },
  ];
  LEGS.stage = [
    { at: () => gpos(X.lame, [-0.004, 0.001, 0]).toArray(), t: "préparation", m: "au-dessus du trou de la platine", c: "#a3306f", on: lamOn },
    { at: P(X.clips[0], [0, 0.002, 0.03]), t: "valet", c: "#7a8899" },
    { at: () => gpos(X.objs[MV.obj], [0.009, -0.03, 0]).toArray(), t: () => "objectif ×" + MV.obj, c: "#2b7fd6" },
  ];
  LEGS.lame = [
    { at: P(X.lame, [0.03, 0.001, 0]), t: "lame porte-objet", c: "#5d6670", on: () => !ST.sl.on },
    { at: P(X.lame, [-0.004, 0.0016, -0.003]), t: () => (ST.sl.anth && ST.sl.anth.crushed ? "anthère écrasée" : "anthère"), m: () => "bouton " + (ST.sl.anth.bud + 1), c: "#c99a1a", on: () => !!ST.sl.anth && !ST.sl.on },
    { at: P(X.lame, [-0.004, 0.0012, 0.006]), t: "carmin acétique", m: () => ST.sl.carm + " gouttes", c: "#8a0f2a", on: () => ST.sl.carm > 0 && !ST.sl.lam && !ST.sl.on },
    { at: P(X.lame, [-0.014, 0.001, 0.009]), t: "lamelle", m: () => (ST.sl.lam === 2 ? "lâchée à plat : bulles d'air" : "posée inclinée à 45°"), c: "#7a8899", on: () => ST.sl.lam > 0 && !ST.sl.on },
    { at: () => gpos(X.aiguille, [0.045, 0, 0]).toArray(), t: "aiguille lancéolée", c: "#5d6670", on: () => isBusy() || !ST.sl.anth || !ST.sl.anth.crushed },
  ];
  LEGS.boutons = [
    ...[0, 1, 2].map((i) => ({ at: P(X.buds[i], [0, 0.003, 0]), t: "bouton " + (i + 1), m: () => "≈ " + fmt(ST.buds[i].len, 1) + " mm" + (ST.fini ? (ST.buds[i].stage === "meio" ? " · en méiose" : ST.buds[i].stage === "old" ? " · pollen formé" : " · trop jeune") : ""), c: "#5f8a2c" })),
    { at: P(X.ruler, [0.03, 0.001, 0]), t: "règle", m: "graduée en mm", c: "#5d6670" },
    { at: P(X.petri, [-0.035, 0.004, -0.03]), t: "boîte de Petri", m: "papier filtre humide", c: "#7a8899" },
  ];
  LEGS.timer = [{ at: P(X.timer, [0, 0.03, 0.013]), t: "minuteur", m: "durée de la coloration", c: "#33404d" }];
  LEGS.flac = [{ at: P(X.carmin, [0, 0.03, 0.022]), t: "carmin acétique", m: "colore les chromosomes", c: "#8a0f2a" }, { at: P(X.dropper, [0, 0.02, 0]), t: "pipette compte-gouttes", c: "#33404d" }];
  Object.assign(RESVIEW, { micro: "micro", lame: "lame", boite: "boutons", bouton1: "boutons", bouton2: "boutons", bouton3: "boutons", minuteur: "timer" });
}
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, placeLabels, onClick, openMenu, focusTool, closeMenu, resetState, ST, MV, evaluate, TOOLS, X, suggest, L, look, menuFor, NAMES, INFO, DEMO, prelever, dropCarmin, crush, lamelle, slideToStage, slideBack, trashSlide, setLamp, setObj, setOc, openView, closeView, moveZ, zf, focusQ, drawMicro, genField, cellFor, identify, pickAt, stainK, checkN, checkGarn, checkQ, renderTable, runDemo, stopDemo, runQueue, emptyAll, QS, PH, PH_REQ, PH_N, PH_G };
/* pas de mains gantées */
