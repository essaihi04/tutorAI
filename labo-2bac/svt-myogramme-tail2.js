/* ============================================================ SVT · Myogramme (suite) : caméra, légendes, guide, écran ExAO, menus, rendu, tableau, bilan, démonstration
   Blocs communs (légendes, caméra « produit », étapes libres, cadrages, rendu à la demande, démonstration pilotable) repris de physique-rc-tail.js. */
/* ------------------------------------------------------------ caméra, guide */
const CAMS = { wide: { p: [0.05, 0.64, 1.0], t: [0.05, 0.1, -0.1] }, prep: { p: [MX - 0.1, 0.27, MZ + 0.32], t: [MX + 0.02, 0.185, MZ] }, stim: { p: [-0.29, 0.26, 0.25], t: [-0.4, 0.075, -0.12] },
  ringer: { p: [-0.1, 0.3, 0.46], t: [-0.08, 0.1, 0.0] }, pc: { p: [0.36, 0.4, 0.36], t: [0.44, 0.12, -0.13] } };
let camFocus = null, camBusy = false; // dernière vue voulue (action ou guide), rétablie à la fin de chaque geste
const look = (k) => { camFocus = k; const c = CAMS[k]; focusCam(typeof c === "function" ? c() : c); };
/*legende*/ /* légende d'une vue d'observation : chaque objet ou résultat est nommé (étiquette + trait de rappel), sans donner la réponse attendue dans le tableau */
const RESVIEW = {}; // expérience finie (bilan vu) : clic sur un objet → vue de son résultat, légendée (RESVIEW[outil] = clé de vue)
const LEGS = {}; // LEGS[clé de vue] = [{ at: () => [x, y, z] (repère de la paillasse), t: "nom", m: "précision", c: "#couleur", on: () => vrai si affichée }]
/*leg-btn*/ /* bouton « Masquer / Afficher la légende » (demande de l'enseignant, nov. 2026) : visible dès qu'une légende existe pour la vue ; légende masquée par défaut, le choix est gardé d'une manip à l'autre */
function legBtn(avail) {
  let b = document.getElementById("legBtn");
  if (!b) {
    window.__legOff = true; try { window.__legOff = localStorage.getItem("labLegOn") !== "1"; } catch (e) {} // légende masquée jusqu'à ce que l'élève la demande (demande de l'enseignant)
    const st = document.createElement("style"); st.textContent = '#legBtn{position:fixed;left:50%;top:100px;transform:translateX(-50%);z-index:6;font:700 13px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;border:1px solid #c9d2dc;background:#fff;color:#1d2836;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer}#legBtn:hover{background:#eef3f8}#legBtn.off{top:62px}#legBtn[hidden]{display:none}@media (max-width:640px),(max-height:440px){#legBtn,#legBtn.off{top:auto;bottom:10px;left:14px;transform:none;font-size:12px;padding:5px 10px}}'; document.head.appendChild(st);
    b = document.createElement("button"); b.id = "legBtn"; b.type = "button"; document.body.appendChild(b);
    b.onclick = (e) => { e.stopPropagation(); window.__legOff = !window.__legOff; try { localStorage.setItem("labLegOn", window.__legOff ? "0" : "1"); } catch (er) {} legBtn(true); };
  }
  if (b.hidden !== !avail) b.hidden = !avail;
  const t = window.__legOff ? "🏷 Afficher la légende" : "🏷 Masquer la légende"; if (b.textContent !== t) { b.textContent = t; b.classList.toggle("off", !!window.__legOff); }
}
function legendTick() {
  let el = document.getElementById("labLeg");
  if (!el) {
    el = document.createElement("div"); el.id = "labLeg"; el.innerHTML = '<svg></svg><div class="ttl">Légende</div><div class="tags"></div>'; document.body.appendChild(el);
    const st = document.createElement("style"); st.textContent = '#labLeg{position:fixed;inset:0;pointer-events:none;z-index:4}#labLeg[hidden]{display:none}#labLeg svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#labLeg .tag{position:absolute;transform:translateY(-50%);background:rgba(255,255,255,.96);color:#18202b;font:700 13px/1.25 "Atkinson Hyperlegible",Arial,sans-serif;padding:5px 9px;border-radius:7px;border-left:5px solid var(--c);box-shadow:0 2px 10px rgba(0,0,0,.28);max-width:min(280px,38vw)}#labLeg .tag small{display:block;font-weight:400;font-size:12px;color:#3c4652}#labLeg .tag.L{transform:translate(-100%,-50%);border-left:0;border-right:5px solid var(--c);text-align:right}#labLeg .ttl{position:absolute;left:50%;top:62px;transform:translateX(-50%);background:#1d2836;color:#fff;font:700 14px "Atkinson Hyperlegible",Arial,sans-serif;padding:6px 14px;border-radius:999px;box-shadow:0 2px 10px rgba(0,0,0,.3)}@media (max-width:640px),(max-height:440px){#labLeg .tag{font-size:11px;padding:3px 6px}#labLeg .tag small{font-size:10px}}';
    document.head.appendChild(st);
  }
  const list = (LEGS[camFocus] || []).filter((i) => (!i.on || i.on()) && (!i.fin || ST.fini)), ov = document.getElementById("overlay"); // fin : résultat, montré seulement quand l'expérience est finie
  const can = list.length > 0 && !L.tw && !ST.q.length && !(ov && ov.hidden === false); legBtn(can); const show = can && !window.__legOff;
  el.hidden = !show; if (!show) return; el.querySelector(".ttl").textContent = list.some((i) => i.fin) ? "Résultat de l'expérience" : "Légende";
  const W = window.innerWidth, H = window.innerHeight, P = (a) => { const v = L.g.localToWorld(new THREE.Vector3(a[0], a[1], a[2])).project(L.cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H, v.z]; };
  const val = (v) => (typeof v === "function" ? v() : v), it = list.map((i) => { const a = P(i.at()); return { ...i, t: val(i.t), m: val(i.m), a, s: a[0] < W / 2 ? "L" : "R" }; }).filter((i) => i.a[2] < 1);
  for (const side of ["L", "R"]) { const g = it.filter((i) => i.s === side).sort((a, b) => a.a[1] - b.a[1]); g.forEach((i, k) => { i.x = side === "L" ? Math.min(...g.map((j) => j.a[0])) - 60 : Math.max(...g.map((j) => j.a[0])) + 60; i.y = i.a[1]; if (k && i.y - g[k - 1].y < 46) i.y = g[k - 1].y + 46; }); }
  const tags = el.querySelector(".tags"); tags.innerHTML = it.map((i) => `<div class="tag ${i.s}" style="--c:${i.c || "#5d6670"};left:${i.x}px;top:${i.y}px">${i.t}${i.m ? "<small>" + i.m + "</small>" : ""}</div>`).join("");
  const box = (id) => { const e = document.getElementById(id); return e && !e.hidden && e.offsetWidth ? e.getBoundingClientRect() : null; }, gb = box("instr") || box("demo"), tb = box("exao"); // les étiquettes restent hors du guide et du tableau
  [...tags.children].forEach((t, k) => { const i = it[k], w = t.offsetWidth, lb = gb && i.y < gb.bottom + 20 ? gb.right + 6 : 8, rb = tb && i.y < tb.bottom + 20 ? tb.left - 6 : W - 8; if (i.s === "L" && i.x - w < lb) i.x = w + lb; if (i.s === "R" && i.x + w > rb) i.x = rb - w; t.style.left = i.x + "px"; });
  el.querySelector("svg").innerHTML = it.map((i) => `<line x1="${i.a[0]}" y1="${i.a[1]}" x2="${i.x}" y2="${i.y}" stroke="${i.c || "#5d6670"}" stroke-width="2"/><circle cx="${i.a[0]}" cy="${i.a[1]}" r="4" fill="none" stroke="${i.c || "#5d6670"}" stroke-width="2"/>`).join("");
}
/*camera-produit*/ /* produit utilisé : la caméra montre d'abord son étiquette (nom lisible), puis le geste en entier */
const CAM_FIX = new Set(["@lbl", "@pour", "@obs"]); // vues fixes : la caméra ne suit pas l'objet qui bouge
function camLabel(obj, side = null, up = 0.55) { // side null : on essaie plusieurs côtés et on garde le premier d'où l'étiquette n'est pas cachée
  const b = new THREE.Box3().setFromObject(obj), c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3()); L.g.worldToLocal(c);
  const d = Math.max(sz.y, sz.x) * 1.5 + 0.11; c.y -= sz.y * 0.1;
  const at = (s) => ({ p: [c.x + Math.sin(s) * d * 0.9, c.y + d * up, c.z + Math.cos(s) * d * 0.9], t: [c.x, c.y, c.z] });
  if (side != null) return at(side);
  const mine = new Set(); obj.traverse((o) => mine.add(o)); const rc = new THREE.Raycaster(), W = (a) => L.g.localToWorld(new THREE.Vector3(a[0], a[1], a[2]));
  for (const s of [0, 0.55, -0.55, 0.95, -0.95, 1.35, -1.35]) {
    const k = at(s), p = W(k.p), t = W(k.t), dir = t.clone().sub(p), dist = dir.length(); rc.set(p, dir.normalize()); rc.far = dist - 0.01;
    const hit = rc.intersectObjects(L.g.children, true).find((h) => { const o = h.object, m = o.material; if (mine.has(o) || !o.visible || !m || m.visible === false) return false; let q = o; while (q) { if (!q.visible) return false; q = q.parent; } return !(m.transparent && m.opacity < 0.5); });
    if (!hit) return k;
  }
  return at(0);
}
const camPour = (N, k = 1) => ({ p: [N.x - 0.01, N.y + 0.12 - 0.07 * (k - 1), N.z + 0.44 * k], t: [N.x - 0.045, N.y - 0.03 - 0.07 * (k - 1), N.z] });
function showProduct(obj, after, trigger, side, up, wait = 0.9) { CAMS["@lbl"] = camLabel(obj, side, up); look("@lbl"); if (wait > 0) ST.q.push({ obj: new THREE.Object3D(), to: [0, 0, 0], dur: wait, up: 0 }); ST.camNext = after ? { obj: trigger || obj, cam: after } : null; }
function lookAt(key, cam) { CAMS[key] = cam; look(key); }
const isBusy = () => ST.busy || ST.q.length > 0;
const busyToast = () => { toast("Attends la fin du geste."); return true; };
/* ------------------------------------------------------------ étapes libres (demande de l'enseignant, nov. 2026)
   L'élève peut passer une étape ou changer l'ordre. Le guide d'origine (suggestAll) est parcouru dans l'ordre conseillé :
   la première étape qui n'est pas passée est proposée, les étapes passées sont franchies. « Passer l'étape » retire du
   guide tout ce geste ; « Rétablir » le fait revenir. Quand l'élève agit sur l'objet d'une étape plus loin, le guide le
   suit : il propose les étapes de cet objet tant qu'il en reste, puis revient à l'ordre conseillé sans déplacer la caméra.
   La dernière étape (bilan, Évaluer) ne se passe pas. */
var STEP = { list: null, first: false, found: null, skip: new Set(), focus: null };
const STEP_STOP = {}, stepKey = (g) => g.k + "|" + g.on, skipKey = (g) => g.why || g.k, stepSkipped = (g) => STEP.skip.has(skipKey(g));
function __step(g) {
  if (!g) return;
  if (STEP.first) { if (!stepSkipped(g)) { STEP.found = g; throw STEP_STOP; } return; }
  if (STEP.list && !STEP.list.some((h) => stepKey(h) === stepKey(g))) STEP.list.push(g);
}
function allSteps() { STEP.list = []; try { suggestAll(); } catch (e) { console.error(e); } const l = STEP.list; STEP.list = null; return l; }
function firstStep() { STEP.first = true; STEP.found = null; try { suggestAll(); } catch (e) { if (e !== STEP_STOP) console.error(e); } STEP.first = false; return STEP.found; }
function suggest() {
  const all = allSteps(), last = all[all.length - 1]; let g = firstStep() || last;
  if (STEP.focus) { const f = all.slice(0, -1).find((s) => s.on === STEP.focus && !stepSkipped(s)); if (f) g = f; else { STEP.focus = null; if (g) g = Object.assign({}, g, { cam: null }); } }
  const u = $("#btnUnskip"); if (u) { u.hidden = !STEP.skip.size; u.textContent = "↺ Rétablir les étapes passées (" + STEP.skip.size + ")"; }
  const sk = $("#btnSkip"); if (sk) sk.hidden = !g || !last || stepKey(g) === stepKey(last);
  if (g && STEP.quiet > performance.now()) g = Object.assign({}, g, { cam: null }); // juste après un clic, la caméra reste sur l'objet cliqué
  return g || { on: null, k: "Libre", t: "Manipule librement, puis clique sur Évaluer.", why: "" };
}
function stepFollow(name) {
  if (!name || ST.demo) return; const g = firstStep(); if (g && g.on === name) { STEP.focus = null; return; }
  STEP.focus = allSteps().slice(0, -1).some((s) => s.on === name && !stepSkipped(s)) ? name : null;
}
function stepButtons() {
  const sk = $("#btnSkip"), u = $("#btnUnskip"); if (!sk || sk.dataset.on) return; sk.dataset.on = "1";
  sk.onclick = () => { const g = ST.cur; if (!g || !g.on) return; STEP.skip.add(skipKey(g)); if (STEP.focus === g.on) STEP.focus = null; log("info", "Étape passée : « " + g.k + " ». Le guide ne la propose plus (« Rétablir » la fait revenir).", typeof WHY !== "undefined" && WHY[g.why] ? g.why : undefined); toast("Étape passée : " + g.k + ". Tu restes libre de la faire quand tu veux.", ""); };
  u.onclick = () => { STEP.skip.clear(); STEP.focus = null; toast("Le guide reprend toutes les étapes.", ""); };
}
/* ------------------------------------------------------------ cadrages automatiques (demande de l'enseignant, nov. 2026)
   Clic sur un instrument : la caméra cadre l'expérience où il sert (la vue de l'étape du guide qui l'utilise, sinon l'objet
   lui-même, vu de la même direction). Mesure lancée : la caméra se place face à l'écran de l'appareil (CAMS.scr). */
function frameOf(obj, k = 2.6) {
  const b = new THREE.Box3(), bb = new THREE.Box3(); obj.updateWorldMatrix(true, true);
  obj.traverseVisible((o) => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.union(bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); });
  if (b.isEmpty()) { obj.getWorldPosition(b.min); b.max.copy(b.min); }
  const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), d = clamp(Math.max(s.x, s.y, s.z) * k, 0.22, 0.8);
  const dir = L.cam.position.clone().sub(L.ctl.target); dir.y = Math.max(dir.y, 0.5 * Math.hypot(dir.x, dir.z)); dir.normalize();
  const p = c.clone().addScaledVector(dir, d); return { p: [p.x, p.y - BENCH, p.z], t: [c.x, c.y - BENCH, c.z] };
}
function frameScreen(m, d = 0.36) {
  m.updateWorldMatrix(true, false); const c = m.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).transformDirection(m.matrixWorld);
  const p = c.clone().addScaledVector(n.multiplyScalar(0.9).add(new THREE.Vector3(0, 0.42, 0)).normalize(), d); return { p: [p.x, p.y - BENCH, p.z], t: [c.x, c.y - BENCH, c.z] };
}
function cadrages() { const m = X.lcdC; if (m) CAMS.scr = () => frameScreen(m, scrDist()); }
const freeW = () => { const W = window.innerWidth, b = (id) => { const e = $(id); return e && !e.hidden && e.offsetWidth && e.offsetWidth < W * 0.7 ? e.getBoundingClientRect() : null; }, g = b("#instr") || b("#demo"), t = b("#exao"); return { W, l: g ? g.right : 0, r: t ? W - t.left : 0 }; };
const scrDist = () => { const f = freeW(), a = window.innerWidth / window.innerHeight, free = Math.max(160, f.W - f.l - f.r); return (a < 1.2 ? 0.62 : 0.44) * clamp((f.W * 0.62) / free, 1, 2.3); };
function focusTool(name) {
  /*resultat*/ if (ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && !ST.demo) { STEP.quiet = performance.now() + 4000; look(RESVIEW[name]); return; } // expérience finie : résultat légendé
  if (typeof resolveName === "function") name = resolveName(name);
  if (!name || ST.demo || !TOOLS[name]) return;
  STEP.quiet = performance.now() + 1500; const s = allSteps().slice(0, -1).find((g) => g.on === name && g.cam && CAMS[g.cam]); if (s) { look(s.cam); return; }
  CAMS.__obj = frameOf(TOOLS[name].obj); look("__obj");
}

const acqOK = (mode) => !!(ST.acq && ST.acq.mode === mode && ST.acq.done);
const okSingles = () => Object.values(ST.singles).filter((s) => s.ok).sort((a, b) => a.I - b.I);
function seuilFound() { const S = okSingles(); return S.some((s) => s.F > 0.005 && S.some((t) => Math.abs(t.I - (s.I - 0.1)) < 1e-6 && t.F <= 0.005)); }
function maxFound() { const S = okSingles().filter((s) => s.F > 0.005); if (S.length < 3) return false; const a = S[S.length - 1], b = S[S.length - 2], mx = Math.max(...S.map((s) => s.F)); return Math.abs(a.F - b.F) <= 0.04 * mx && Math.min(a.F, b.F) >= 0.95 * mx && S[0].F < 0.8 * mx; }
const readSet = () => !!(ST.read.t1 && ST.read.t2 && ST.read.t3);
const tetRow = () => Object.values(ST.trains).filter((r) => r.ans === "parfait").sort((a, b) => b.F - a.F)[0];
const twitchMaxDone = () => { const A = ST.acq; return !!(A && A.done && A.mode === "unique" && A.frac >= 0.999 && A.win === 0.2 && A.wetOK); };
function suggestAll() {
  if (ST.wet < 0.5) __step({ on: "ringer", k: "Humidifier", t: ST.wet < 0.25 && !ST.acqN ? "Humidifie d'abord le muscle avec le liquide de Ringer (pissette)." : "Le muscle se dessèche : arrose-le de liquide de Ringer.", why: "ringer", cam: "ringer" });
  if (ST.elec !== "muscle") __step({ on: "elec", k: "Électrodes", t: ST.elec === "tendon" ? "Les électrodes sont sur le tendon : replace-les au contact du muscle (ventre musculaire)." : "Place les électrodes excitatrices au contact du muscle.", why: ST.elec === "tendon" ? "elecTendon" : "elec", cam: "prep" });
  if (!ST.on) __step({ on: "stim", k: "Stimulateur", t: "Allume le stimulateur électrique.", why: "stim", cam: "stim" });
  if (ST.ans.seuil == null) {
    if (!seuilFound()) {
      if (ST.mode !== "unique") __step({ on: "mode", k: "Excitation unique", t: "Choisis le mode « excitation unique » sur le stimulateur.", why: "secousse", cam: "stim" });
      if (ST.win !== 0.2) __step({ on: "pc", k: "Durée 0,2 s", t: "Dans le logiciel, choisis une durée d'acquisition de 0,2 s.", why: "win", cam: "pc" });
      __step({ on: "exc", k: "Chercher le seuil", t: "Excite (bouton EXCITER). Pas de réponse ? Augmente l'intensité de 0,1 V et recommence, jusqu'à la première réponse.", why: "seuil", cam: acqRun() ? "scr" : "stim", v: fV(ST.I) });
    } else __step({ on: "scr", k: "Seuil", t: "Écris le seuil d'excitation dans le tableau (plus petite intensité qui donne une réponse).", why: "seuil", cam: "scr" });
  }
  if (!ST.sel.rec) {
    if (!maxFound()) __step({ on: "int", k: "Recrutement", t: "Augmente l'intensité (par 0,5 V) et excite à chaque fois : l'amplitude grandit, puis ne change plus.", why: "recrut", cam: acqRun() ? "scr" : "stim", v: fV(ST.I) });
    else __step({ on: "scr", k: "Recrutement", t: "Dans le tableau, choisis ton explication de la variation de l'amplitude avec l'intensité.", why: "recrut", cam: "scr" });
  }
  if (!readSet()) {
    if (ST.mode !== "unique") __step({ on: "mode", k: "Excitation unique", t: "Mode « excitation unique » pour une secousse isolée.", why: "secousse", cam: "stim" });
    if (ST.win !== 0.2) __step({ on: "pc", k: "Durée 0,2 s", t: "La secousse dure environ 0,1 s : choisis une durée d'acquisition de 0,2 s.", why: "win", cam: "pc" });
    if (!twitchMaxDone() && !(ST.read.t1 || ST.read.t2 || ST.read.t3)) __step({ on: "exc", k: "Secousse isolée", t: "À l'intensité qui donne l'amplitude maximale, excite une fois : une secousse isolée.", why: "secousse", cam: acqRun() ? "scr" : "stim", v: fV(ST.I) });
    else { const m = !ST.read.t1 ? "t1" : !ST.read.t2 ? "t2" : "t3"; __step({ on: "scr", k: "Lire les phases", t: "Clique sur l'écran et place le curseur : " + { t1: "début de la contraction (t₁)", t2: "sommet de la secousse (t₂, amplitude)", t3: "fin du relâchement (t₃)" }[m] + ".", why: "cursor", cam: "scr" }); }
  }
  if (readSet() && (ST.ans.a == null || ST.ans.b == null || ST.ans.c == null)) __step({ on: "scr", k: "Durées des phases", t: "Dans le tableau, calcule la durée de chaque phase (en ms, 2 chiffres après la virgule).", why: "cursor", cam: "scr" });
  for (const dt of [60, 20]) {
    const r = ST.doubles[dt]; if (r && r.ans) continue;
    if (r && r.full && ST.acq && ST.acq.mode === "double" && ST.acq.dt === dt && ST.acq.done) { __step({ on: "scr", k: "Deux excitations", t: "Dans le tableau, nomme le tracé obtenu avec Δt = " + dt + " ms.", why: "double", cam: "scr" }); break; }
    if (ST.mode !== "double") __step({ on: "mode", k: "Deux excitations", t: "Choisis le mode « deux excitations ».", why: "double", cam: "stim" });
    if (ST.win !== 0.5) __step({ on: "pc", k: "Durée 0,5 s", t: "Deux excitations : choisis une durée d'acquisition de 0,5 s.", why: "win", cam: "pc" });
    if (ST.dt !== dt) __step({ on: "freq", k: "Intervalle Δt", t: "Règle l'intervalle entre les deux excitations : Δt = " + dt + " ms.", why: "double", cam: "stim", v: "Δt = " + ST.dt + " ms" });
    __step({ on: "exc", k: "Deux excitations", t: "Excite : deux excitations séparées de " + dt + " ms.", why: "double", cam: acqRun() ? "scr" : "stim" });
    break;
  }
  const pending = Object.values(ST.trains).find((r) => !r.ans && r.full && r.kind !== "none");
  if (pending) __step({ on: "scr", k: "Excitations répétées", t: "Dans le tableau, nomme le tracé obtenu à " + pending.f + " Hz.", why: "train", cam: "scr" });
  if (!tetRow()) {
    if (ST.mode !== "train") __step({ on: "mode", k: "Excitations répétées", t: "Choisis le mode « excitations répétées ».", why: "train", cam: "stim" });
    if (ST.win !== 1.5) __step({ on: "pc", k: "Durée 1,5 s", t: "Le train d'excitations dure 1 s : choisis une durée d'acquisition de 1,5 s.", why: "win", cam: "pc" });
    __step({ on: "freq", k: "Tétanos", t: "Excite à différentes fréquences (bouton Δt · FRÉQUENCE puis EXCITER) : augmente-la jusqu'à obtenir un plateau lisse.", why: "train", cam: acqRun() ? "scr" : "stim", v: ST.f + " Hz" });
  } else if (ST.ans.d == null && ST.read.t2) __step({ on: "scr", k: "Rapport tétanos / secousse", t: "Dans le tableau, calcule le rapport F(tétanos parfait) ÷ F(secousse).", why: "ratio", cam: "scr" });
  if (!ST.fat || !ST.fat.full) {
    if (ST.mode !== "fatigue") __step({ on: "mode", k: "Fatigue", t: "Choisis le mode « série prolongée » pour étudier la fatigue.", why: "fatigue", cam: "stim" });
    if (ST.win !== 40) __step({ on: "pc", k: "Durée 40 s", t: "La série dure environ 40 s : choisis une durée d'acquisition de 40 s.", why: "win", cam: "pc" });
    __step({ on: "exc", k: "Fatigue", t: "Excite : une longue série de secousses (2 par seconde).", why: "fatigue", cam: acqRun() ? "scr" : "stim" });
  } else if (!ST.fat.ans || ST.ans.e == null) __step({ on: "scr", k: "Fatigue", t: "Dans le tableau : ce qui change au cours de la série, puis la baisse d'amplitude en %.", why: "fatigue", cam: "scr" });
  { __step({ on: "pc", k: "Bilan", t: "Clique sur Évaluer pour le bilan.", why: "bilan", cam: "wide" }); }
}
let lastKey = "";
function updGuide() {
  const g = suggest(), el = $("#instr"); ST.cur = g;
  $("#instr .v").textContent = g.v || ""; $("#stepno").textContent = g.k; $("#steptxt").textContent = g.t;
  $("#btnEval").hidden = !ST.acqN;
  const key = g.on + g.t; if (key === lastKey) return; lastKey = key;
  el.querySelector(".n").textContent = "Guide"; el.querySelector(".k").textContent = g.k; el.querySelector(".t").textContent = g.t; el.querySelector(".h").textContent = g.h || "";
  /*guide-tient*/ if (g.cam && ST.guide && !ST.demo && !(CAM_FIX.has(camFocus) && (ST.busy || ST.q.length || ST.camNext || ST.legend))) look(g.cam);
}

/* ------------------------------------------------------------ écran ExAO (dessiné d'après l'état) */
const CW = 1000, CH = 640, GL = 92, GT = 96, GW = 860, GH = 420, FMAXS = 1.2;
function acqEl(A) { return A ? Math.min(A.win, ((ST.clk - A.c0) * A.win) / A.sweep) : 0; }
function curvePts(A, tEnd) {
  const n = 900, ts = []; for (let i = 0; i <= n; i++) ts.push((tEnd * i) / n);
  if (A.A0) for (const e of A.exc) { const k = [e.t, e.t + A.lat, e.t + A.lat + A.tc, e.t + A.lat + A.tc + e.tr * 0.5, e.t + A.lat + A.tc + e.tr]; for (const t of k) if (t <= tEnd) ts.push(t); }
  return ts.sort((a, b) => a - b);
}
function drawScreen() {
  const S = X.scr, A = ST.acq, el = acqEl(A), rd = ST.read;
  const key = [A ? A.id : 0, A ? Math.round((el / A.win) * 400) : 0, A && A.done ? 1 : 0, ["t1", "t2", "t3"].map((k) => (rd[k] ? rd[k].v : "")).join(","), ST.on ? 1 : 0, ST.I, ST.mode, ST.win, ST.dt, ST.f].join("|");
  if (key === S.key) return; S.key = key;
  const c = S.ctx, win = A ? A.win : ST.win, px = (t) => GL + (t / win) * GW, py = (F) => GT + GH - (F / FMAXS) * GH;
  c.fillStyle = "#eef2f7"; c.fillRect(0, 0, CW, CH); c.fillStyle = "#2a5cb8"; c.fillRect(0, 0, CW, 46);
  c.fillStyle = "#fff"; c.font = "bold 26px Arial"; c.textAlign = "left"; c.fillText("ExAO · Myogramme : force F (N) = f(t)", 16, 32);
  c.textAlign = "right"; c.fillStyle = A ? (A.done ? "#a8f0c6" : "#ffd27a") : "#dfe6f0"; c.fillText(A ? (A.done ? "■ MÉMOIRE" : "● ACQUISITION…") : "ATTENTE", CW - 16, 32);
  c.fillStyle = "#1d2836"; c.font = "22px Arial"; c.textAlign = "left";
  const info = A ? fV(A.I) + " · " + MODES[A.mode] + (A.mode === "double" ? " · Δt = " + A.dt + " ms" : A.mode === "train" ? " · " + A.f + " Hz" : A.mode === "fatigue" ? " · 2 excitations/s" : "") + " · durée " + fW(A.win) : "Réglages : " + fV(ST.I) + " · " + MODES[ST.mode] + " · durée " + fW(ST.win);
  c.fillText(info, 16, 76);
  c.fillStyle = "#fff"; c.fillRect(GL, GT, GW, GH); c.strokeStyle = "#d5dce5"; c.lineWidth = 1.5; c.beginPath();
  for (let i = 0; i <= 10; i++) { c.moveTo(px((win * i) / 10), GT); c.lineTo(px((win * i) / 10), GT + GH); } for (let j = 0; j <= 6; j++) { c.moveTo(GL, py((FMAXS * j) / 6)); c.lineTo(GL + GW, py((FMAXS * j) / 6)); } c.stroke();
  if (win <= 0.2) { c.strokeStyle = "#eef1f5"; c.beginPath(); for (let i = 0; i <= 50; i++) { c.moveTo(px((win * i) / 50), GT + GH - 8); c.lineTo(px((win * i) / 50), GT + GH); } c.stroke(); }
  c.strokeStyle = "#333"; c.lineWidth = 2.5; c.strokeRect(GL, GT, GW, GH);
  c.fillStyle = "#333"; c.font = "20px Arial"; c.textAlign = "right"; for (let j = 0; j <= 6; j++) c.fillText(fmt((FMAXS * j) / 6, 1), GL - 8, py((FMAXS * j) / 6) + 7); c.textAlign = "left"; c.fillText("F (N)", 8, GT - 8);
  c.textAlign = "center"; const dg = win < 0.5 ? 2 : win < 2 ? 2 : 0; for (let i = 0; i <= 10; i += win >= 40 ? 2 : 1) c.fillText(fmt((win * i) / 10, dg), px((win * i) / 10), GT + GH + 64);
  c.textAlign = "right"; c.fillText("t (s)", GL + GW, GT + GH + 88);
  c.fillStyle = "#c8302b"; c.textAlign = "left"; c.font = "bold 18px Arial"; c.fillText("S", GL - 30, GT + GH + 34);
  c.strokeStyle = "#999"; c.lineWidth = 1; c.beginPath(); c.moveTo(GL, GT + GH + 36); c.lineTo(GL + GW, GT + GH + 36); c.stroke();
  if (A) {
    if (A.on) { c.strokeStyle = "#c8302b"; c.lineWidth = A.mode === "fatigue" ? 1.5 : 3; c.beginPath(); for (const t of A.excAll) { if (t > el) break; c.moveTo(px(t), GT + GH + 36); c.lineTo(px(t), GT + GH + 14); } c.stroke(); }
    c.save(); c.beginPath(); c.rect(GL, GT, GW, GH); c.clip();
    c.strokeStyle = "#1f56c9"; c.lineWidth = 3.5; c.lineJoin = "round"; c.beginPath(); curvePts(A, el).forEach((t, i) => { const x = px(t), y = py(Fof(A, t)); if (i) c.lineTo(x, y); else c.moveTo(x, y); }); c.stroke();
    if (!A.done) { c.fillStyle = "#1f56c9"; c.beginPath(); c.arc(px(el), py(Fof(A, el)), 6, 0, 7); c.fill(); }
    const cur = ["t1", "t2", "t3"].filter((k) => rd[k] && rd[k].id === A.id);
    if (cur.length) {
      c.setLineDash([12, 8]); c.lineWidth = 2.5; c.strokeStyle = "#d9480f"; c.fillStyle = "#d9480f"; c.font = "bold 22px Arial"; c.textAlign = "center";
      c.beginPath(); c.moveTo(px(TS), GT); c.lineTo(px(TS), GT + GH); c.stroke(); c.fillText("tS", px(TS), GT + 24);
      for (const k of cur) { const t = rd[k].v / 1000; c.beginPath(); c.moveTo(px(t), GT); c.lineTo(px(t), GT + GH); c.stroke(); c.fillText({ t1: "t₁", t2: "t₂", t3: "t₃" }[k], px(t) + (k === "t1" ? -14 : 14), GT + 24); }
      if (rd.t2 && rd.t2.id === A.id) { c.strokeStyle = "#2b8a3e"; c.beginPath(); c.moveTo(GL, py(rd.t2.F)); c.lineTo(GL + GW, py(rd.t2.F)); c.stroke(); }
      c.setLineDash([]);
      const bx = GL + GW - 300, by = GT + 14; c.fillStyle = "rgba(255,255,255,.92)"; c.fillRect(bx, by, 288, 34 + cur.length * 28 + (rd.t2 && rd.t2.id === A.id ? 28 : 0)); c.strokeStyle = "#d9480f"; c.lineWidth = 2; c.strokeRect(bx, by, 288, 34 + cur.length * 28 + (rd.t2 && rd.t2.id === A.id ? 28 : 0));
      c.font = "bold 21px 'JetBrains Mono', Consolas, monospace"; c.textAlign = "left"; c.fillStyle = "#1d2836"; c.fillText("tS = " + fmt(TS * 1000, 2) + " ms", bx + 12, by + 26);
      cur.forEach((k, i) => c.fillText({ t1: "t₁", t2: "t₂", t3: "t₃" }[k] + " = " + fmt(rd[k].v, 2) + " ms", bx + 12, by + 54 + i * 28));
      if (rd.t2 && rd.t2.id === A.id) { c.fillStyle = "#2b8a3e"; c.fillText("F  = " + fN(rd.t2.F), bx + 12, by + 54 + cur.length * 28); }
    }
    c.restore();
    if (A.mode === "fatigue" && A.done && A.A0) { // encart : première et dernière secousse superposées (zoom 0,2 s)
      const ix = GL + GW - 330, iy = GT + 10, iw = 316, ih = 170, e0 = A.exc[0], e1 = A.exc[A.exc.length - 1], X_ = (t) => ix + 10 + (t / 0.2) * (iw - 20), Y_ = (F) => iy + ih - 12 - (F / 0.6) * (ih - 44);
      c.fillStyle = "rgba(255,255,255,.95)"; c.fillRect(ix, iy, iw, ih); c.strokeStyle = "#5d6670"; c.lineWidth = 1.5; c.strokeRect(ix, iy, iw, ih);
      c.fillStyle = "#1d2836"; c.font = "bold 17px Arial"; c.textAlign = "left"; c.fillText("Zoom 0,2 s : 1ʳᵉ et dernière secousse", ix + 8, iy + 20);
      [[e0, "#8a929b"], [e1, "#1f56c9"]].forEach(([e, col]) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 200; i++) { const t = (0.2 * i) / 200, F = A.A0 * e.a * Sat(e.w * shape(t, A.lat, A.tc, e.tr)); if (i) c.lineTo(X_(t), Y_(F)); else c.moveTo(X_(t), Y_(F)); } c.stroke(); });
    }
  } else { c.fillStyle = "#6b7685"; c.font = "24px Arial"; c.textAlign = "center"; c.fillText("En attente d'une excitation (bouton EXCITER)…", GL + GW / 2, GT + GH / 2); }
  S.tex.needsUpdate = true;
}
function rebuildCables() {
  const k = X.elecRod.position.x.toFixed(4) + "|" + X.elecArm.position.y.toFixed(4); if (k === X.cabKey) return; X.cabKey = k;
  const back = gpos(X.elecRod, [0.18, 0, 0]);
  [[0.03, 0.026, 0.1], [0.06, 0.026, 0.1]].forEach((p, i) => { const s = gpos(X.stim, p); tubeAlong(X.cabE[i], [new THREE.Vector3(back.x, back.y, back.z + (i ? -0.004 : 0.004)), new THREE.Vector3(back.x + 0.04, back.y + 0.02, back.z + 0.05), new THREE.Vector3((back.x + s.x) / 2, 0.012, (back.z + s.z) / 2 + 0.12), new THREE.Vector3(s.x, 0.02, s.z + 0.05), s], 0.0016); });
}
function animPrep(dt) {
  const A = ST.acq, el = acqEl(A), F = A && !A.done ? Fof(A, el) : 0, c = clamp(F / 1.0, 0, 1.3);
  /* contraction visible (passe de réalisme) : la force fléchit la poutre du capteur, son crochet descend ; le fil reste tendu
     (longueur constante), donc le muscle raccourcit d'autant et son ventre se gonfle (volume ≈ constant) ; les électrodes
     restent posées sur la surface qui bombe ; une étincelle brille à leurs pointes à chaque excitation */
  const th = 0.075 * c, hk = HOOK - 0.006 - X.beamLen * Math.sin(th), L0 = HOOK - 0.006 - (MB + ML + TEND), top = hk - L0, sy = (top - TEND - MB) / ML, sx = 1 / Math.sqrt(Math.max(0.6, sy)) + 0.1 * c;
  X.belly.scale.set(sx, sy, sx); X.tendon.position.y = ML * sy; X.thread.scale.y = Math.max(0.001, hk - top); X.thread.position.y = (hk + top) / 2;
  X.beam.rotation.z = -th;
  if (ST.elec === "muscle" && !ST.q.length) { const hy = 0.034 / (ML * sy), s1 = Math.min(1, hy * 1.02), rr = 0.0035 + 0.0105 * Math.pow(Math.sin(Math.PI * s1), 0.75) * (1 - 0.32 * hy); X.elecRod.position.x = MX + rr * sx + 0.0011 + 0.011 - EX; X.elecArm.position.y = MB + 0.034 * (0.5 + 0.5 * sy); }
  const spk = A && !A.done && A.on && ST.elec && A.excAll.some((t) => el - t >= 0 && el - t < Math.max(0.006, A.win / 90)); X.spark.visible = !!spk; if (spk) X.spark.scale.setScalar(0.7 + Math.random() * 0.6);
  const fl = A && !A.done && A.on && A.excAll.some((t) => el - t >= 0 && el - t < A.win / 60); X.excLed.material.emissive.setHex(fl ? 0xff3322 : 0x000000);
  X.stLed.material.emissive.setHex(ST.on ? 0x22ff55 : 0x000000); X.ifLed.material.emissive.setHex(A && !A.done ? 0x22cc55 : 0x000000);
  const w = ST.wet, wk = Math.round(w * 40); if (X.wetK !== wk) { X.wetK = wk; setCol(M.muscle, new THREE.Color(0xffffff).lerp(new THREE.Color(0x8a6a5c), (1 - w) * 0.6)); M.muscle.clearcoat = 0.15 + 0.85 * w; M.muscle.roughness = 0.75 - 0.35 * w; }
  X.dishLiq.scale.y = ST.dishV; X.dishLiq.position.y = 0.004 + ST.dishV / 2;
  if (ST.jetT) { const a = gpos(X.wash, X.washTip), b = new THREE.Vector3(MX - 0.012, MB + 0.042, MZ + 0.004), m = new THREE.Vector3((a.x + b.x) / 2, Math.max(a.y, b.y) + 0.012, (a.z + b.z) / 2); X.jet.visible = true; tubeAlong(X.jet, [a, m, b], 0.0014); }
  else if (X.jet.visible) X.jet.visible = false;
}

/* ------------------------------------------------------------ menus */
function menuFor(name) {
  const items = [], I = (ic, t, run, o = {}) => items.push(Object.assign({ ic, t, run }, o));
  if (name === "ringer" || name === "muscle") I("💧", "Humidifier le muscle (liquide de Ringer)", doWet, { s: ST.wet < 0.5 ? "le muscle se dessèche" : "" });
  if (name === "muscle" || name === "sensor") I("👁", "Observer la préparation de près", () => look("prep"));
  if (name === "elec" || name === "muscle") {
    if (ST.elec !== "muscle") I("⚡", "Électrodes au contact du muscle (ventre musculaire)", () => placeElec("muscle"));
    if (ST.elec !== "tendon") I("⚡", "Électrodes sur le tendon d'Achille", () => placeElec("tendon"), { d: true });
    if (ST.elec) I("↔", "Écarter les électrodes", () => placeElec(null));
  }
  if (name === "stim") {
    I("⏻", ST.on ? "Éteindre le stimulateur" : "Allumer le stimulateur", () => stimOn(!ST.on));
    I("⚡", "EXCITER", excite, { s: fV(ST.I) + " · " + MODES[ST.mode] });
    I("🎚", "Régler l'intensité…", () => openMenu("int", window.innerWidth / 2, window.innerHeight / 3), { s: fV(ST.I) });
    I("☰", "Choisir le mode…", () => openMenu("mode", window.innerWidth / 2, window.innerHeight / 3), { s: MODES[ST.mode] });
    if (ST.mode === "double" || ST.mode === "train") I("⏱", ST.mode === "double" ? "Régler l'intervalle Δt…" : "Régler la fréquence…", () => openMenu("freq", window.innerWidth / 2, window.innerHeight / 3), { s: ST.mode === "double" ? "Δt = " + ST.dt + " ms" : ST.f + " Hz" });
  }
  if (name === "int") { for (const d of [0.1, 0.5, -0.1, -0.5]) { const v = r2(ST.I + d); if (v >= 0 && v <= IMAX) I(d > 0 ? "▲" : "▼", "Intensité " + (d > 0 ? "+ " : "− ") + fmt(Math.abs(d), 1) + " V → " + fV(v), () => setI(v)); } }
  if (name === "mode") Object.keys(MODES).forEach((m) => { if (m !== ST.mode) I("☰", "Mode : " + MODES[m], () => setMode(m)); });
  if (name === "freq") {
    if (ST.mode === "double") DTS.forEach((d) => { if (d !== ST.dt) I("⏱", "Δt = " + d + " ms", () => setDt(d)); });
    else if (ST.mode === "train") FREQS.forEach((f) => { if (f !== ST.f) I("⏱", "Fréquence " + f + " Hz", () => setF(f), { s: "une excitation toutes les " + fmt(1000 / f, 0) + " ms" }); });
    else I("ℹ", "Ce bouton règle Δt (deux excitations) ou la fréquence (excitations répétées)", () => openMenu("mode", window.innerWidth / 2, window.innerHeight / 3));
  }
  if (name === "exc") I("⚡", "EXCITER", excite);
  if (name === "pc" || name === "scr" || name === "iface") {
    const A = ST.acq;
    I("👁", "Regarder l'écran de près", () => look("scr"));
    I("⏱", "Durée d'acquisition…", () => openMenu("win", window.innerWidth / 2, window.innerHeight / 3), { s: fW(ST.win) });
    if (A && A.done && A.mode === "unique" && A.A0) { I("📏", "Curseur : début de la contraction (t₁)", () => doCursor("t1")); I("📏", "Curseur : sommet de la secousse (t₂ et amplitude)", () => doCursor("t2")); I("📏", "Curseur : fin du relâchement (t₃)", () => doCursor("t3")); }
    I("📋", "Voir le tableau des mesures", () => { showTable(); $("#exao").hidden = false; });
  }
  if (name === "win") WINS.forEach((w) => { if (w !== ST.win) I("⏱", "Durée d'acquisition " + fW(w), () => setWin(w), { s: w === 0.2 ? "une secousse" : w === 0.5 ? "deux excitations" : w === 1.5 ? "excitations répétées" : "série de fatigue" }); });
  return items;
}
const NAMES = { ringer: "Pissette de liquide de Ringer", muscle: "Muscle gastrocnémien", sensor: "Capteur de force", elec: "Électrodes excitatrices", stim: "Stimulateur électrique", int: "Intensité de l'excitation", mode: "Mode du stimulateur", freq: "Intervalle Δt · fréquence", exc: "Bouton EXCITER", iface: "Interface ExAO", pc: "Ordinateur ExAO", scr: "Écran ExAO (myogramme)", win: "Durée d'acquisition" };
const INFO = {
  ringer: "<b>Liquide de Ringer</b> : liquide physiologique (NaCl, KCl, CaCl₂…) qui garde le muscle isolé humide et vivant.",
  muscle: "<b>Muscle gastrocnémien de grenouille</b> : excitable et contractile ; l'os est fixé dans la pince, le tendon tire sur le capteur de force.",
  sensor: "<b>Capteur de force</b> : poutre à jauge de contrainte ; la force exercée par le muscle sur le fil devient un signal électrique.",
  elec: "<b>Électrodes excitatrices</b> : apportent l'excitation électrique du stimulateur ; à poser au contact du muscle.",
  stim: "<b>Stimulateur</b> : excitations électriques d'intensité réglable (V) ; unique, deux excitations (Δt) ou répétées (fréquence f).",
  int: "<b>Intensité</b> de l'excitation, en volts : sous le seuil, aucune réponse.", mode: "<b>Mode</b> : excitation unique, deux excitations, excitations répétées, série prolongée (fatigue).",
  freq: "<b>Δt</b> entre deux excitations (ms) ou <b>fréquence</b> des excitations répétées (Hz).", exc: "<b>EXCITER</b> : délivre l'excitation et déclenche l'acquisition.",
  iface: "<b>Interface ExAO</b> : convertit la force et le signal d'excitation en données pour l'ordinateur.",
  pc: "<b>Ordinateur ExAO</b> : trace le myogramme F = f(t) ; durée d'acquisition et curseurs pour lire les instants.",
  scr: "<b>Myogramme</b> : force en fonction du temps ; sous l'axe, le signal d'excitation S (traits rouges).", win: "<b>Durée d'acquisition</b> : la fenêtre de temps affichée.",
};
const HELP_KEY = { muscle: 0, sensor: 3, elec: 1, stim: 2, int: 2, mode: 2, freq: 2, exc: 2, iface: 4, pc: 4, scr: 4, win: 4, ringer: 5 };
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
    const b = document.createElement("button"); b.type = "button"; b.className = "mi" + (it.d ? " danger" : ""); b.innerHTML = `<span class="ic">${it.ic}</span><span>${it.t}</span>${it.s ? "<small>" + it.s + "</small>" : ""}`;
    b.onclick = () => { closeMenu(); stepFollow(name); it.run(); }; m.append(b);
  }
  m.style.maxHeight = window.innerHeight - 16 + "px"; m.style.overflowY = "auto";
  m.hidden = false; const r = m.getBoundingClientRect(); m.style.left = clamp(x + 12, 8, window.innerWidth - r.width - 8) + "px"; m.style.top = clamp(y - 20, 8, window.innerHeight - r.height - 8) + "px";
}
function onClick(name, x, y) { /*resultat-clic*/ if (name && ST.fini && typeof RESVIEW !== "undefined" && RESVIEW[name] && camFocus !== RESVIEW[name]) { focusTool(name); return; } /* expérience finie : 1er clic = résultat légendé, 2e clic = menu */ if (!name) return; focusTool(name); openMenu(name, x || window.innerWidth / 2, y || window.innerHeight / 2); }

/* ------------------------------------------------------------ rendu, caméra, souris */
const L = {};
/* ------------------------------------------------------------ rendu à la demande (performance)
   L'image n'est redessinée que si quelque chose a changé à l'écran : caméra, taille de la fenêtre, position ou visibilité
   d'un objet, couleur, opacité ou texture d'un matériau (afficheurs, écran ExAO, muscle humide), géométrie modifiée (câbles, jet).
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
  const cam = new THREE.PerspectiveCamera(40, 1.6, 0.02, 40); cam.position.set(0.0, BENCH + 0.75, 1.4);
  const ctl = new THREE.OrbitControls(cam, R.domElement); Object.assign(ctl, { enableDamping: true, dampingFactor: 0.08, minDistance: 0.12, maxDistance: 2.8, maxPolarAngle: Math.PI * 0.48, enablePan: true, screenSpacePanning: true, panSpeed: 0.5, rotateSpeed: 0.6 }); ctl.target.set(0, BENCH + 0.1, -0.1);
  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x6f6b66, 0.55));
  const sun = new THREE.DirectionalLight(0xfff3e4, 1.25); sun.position.set(1.8, 4.4, 2.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.2, bottom: -1.2, near: 1, far: 9 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.012; sun.shadow.radius = 4; sun.target.position.set(0, BENCH, -0.2); scene.add(sun, sun.target);
  const back = new THREE.DirectionalLight(0xdbe7ff, 0.35); back.position.set(0, 2.6, -3); scene.add(back);
  initMats(); buildRoom(scene); const g = new THREE.Group(); g.position.set(0, BENCH, 0); scene.add(g); buildBench(g); linColors(scene); g.updateMatrixWorld(true);
  Object.assign(L, { R, scene, cam, ctl, el, g, tw: null, ray: new THREE.Raycaster(), ptr: new THREE.Vector2() });
  const fit = () => { R.setSize(window.innerWidth, window.innerHeight, false); cam.aspect = window.innerWidth / window.innerHeight; cam.updateProjectionMatrix(); L.vsK = ""; }; window.addEventListener("resize", fit); fit();
  let down = null; const pick = (ev) => { L.ptr.set((ev.clientX / window.innerWidth) * 2 - 1, -(ev.clientY / window.innerHeight) * 2 + 1); L.ray.setFromCamera(L.ptr, cam); for (const h of L.ray.intersectObjects(g.children, true)) { let o = h.object, vis = true; while (o) { if (o.visible === false) { vis = false; break; } o = o.parent; } if (!vis) continue; if (h.object.userData.tool) return h.object.userData.tool; } return null; };
  L.pick = pick;
  R.domElement.addEventListener("pointerdown", (ev) => { closeMenu(); showTip(null); down = { x: ev.clientX, y: ev.clientY, t: performance.now() }; });
  R.domElement.addEventListener("pointermove", (ev) => { if (down) return; const n = resolveName(pick(ev)); el.classList.toggle("hot", !!n); showTip(n, ev.clientX, ev.clientY); });
  R.domElement.addEventListener("pointerleave", () => showTip(null));
  const up = (ev) => { if (!down) return; const short = Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 8 && performance.now() - down.t < 400; if (short) onClick(pick(ev), ev.clientX, ev.clientY); down = null; };
  R.domElement.addEventListener("pointerup", up); R.domElement.addEventListener("pointercancel", () => { down = null; });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeMenu(); $("#exao").hidden = true; } });
  R.domElement.addEventListener("dblclick", () => { if (ST.cur && ST.cur.cam) look(ST.cur.cam); });
  let pend = false; const raf = (f) => { if (pend) return; pend = true; requestAnimationFrame((t) => { pend = false; f(t); }); };
  /* le muscle en direct à côté de la courbe : pendant que l'écran ExAO est regardé, une incrustation montre le muscle
     (même scène, seconde caméra), qui se contracte en temps réel pendant le tracé */
  const pipCam = new THREE.PerspectiveCamera(26, 1, 0.01, 10), pipEl = document.createElement("div");
  pipEl.id = "pipMuscle"; pipEl.innerHTML = "<span>💪 Muscle en direct</span>";
  pipEl.style.cssText = "position:fixed;z-index:4;pointer-events:none;border:2px solid #f5c04d;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.45);display:none";
  pipEl.firstChild.style.cssText = "position:absolute;left:8px;top:6px;font:700 12px/1.2 system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.55);padding:3px 8px;border-radius:999px";
  document.body.appendChild(pipEl);
  const pipRect = () => { const W = innerWidth, H = innerHeight, w = Math.round(Math.min(W * 0.24, 250, (H - 130) * 0.8)), h = Math.round(w * 1.15);
    const r = { x: Math.max(10, W * 0.012), y: H - h - (H < 420 ? 50 : 74), w, h };
    const g = [$("#demo"), $("#instr")].find((e) => e && !e.hidden && e.offsetWidth), b = g && g.getBoundingClientRect(); // l'incrustation ne passe jamais sous le guide ou la démo
    if (b && b.bottom > r.y - 6 && b.right > r.x) { const hb = H - Math.round(b.bottom + 8) - 12; // sous le panneau s'il reste de la place, sinon à droite de l'écran
      if (hb >= 140) { r.y = Math.round(b.bottom + 8); r.h = Math.min(h, hb); r.w = Math.round(r.h / 1.15); r.y = H - r.h - 12; } else { const k = H < 420 ? Math.min(1, 140 / h) : 1; r.w = Math.round(w * k); r.h = Math.round(h * k); r.x = W - r.w - 10; r.y = H - r.h - 10; } }
    return r; };
  const pipOn = () => !ST.demoPaused && (camFocus === "scr" || camFocus === "pc") && !!ST.acq && innerHeight > 300;
  const pipShow = (on) => { if (on) { const r = pipRect(); Object.assign(pipEl.style, { display: "block", left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px" }); } else pipEl.style.display = "none"; pipEl.dataset.on = on ? "1" : ""; };
  const drawPip = (R, scene) => {
    const r = pipRect(), H = innerHeight; pipCam.aspect = r.w / r.h; pipCam.updateProjectionMatrix();
    const c = X.mus.localToWorld(new THREE.Vector3(0, ML * 0.55, 0));             // le muscle tel qu'il est dans la scène
    pipCam.position.set(c.x + 0.05, c.y + 0.035, c.z + 0.19); pipCam.lookAt(c.x, c.y, c.z);
    R.setScissorTest(true); R.setScissor(r.x, H - r.y - r.h, r.w, r.h); R.setViewport(r.x, H - r.y - r.h, r.w, r.h);
    R.render(scene, pipCam); R.setScissorTest(false); R.setViewport(0, 0, innerWidth, innerHeight);
  };
  let prev = performance.now(); const loop = (now) => { raf(loop); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; tick(dt * demoMul()); ctl.update(); const pip = pipOn(); if (aRedessiner(R, scene, cam) || pip || pipEl.dataset.on === "1") { R.render(scene, cam); if (pip) drawPip(R, scene); } pipShow(pip); placeLabels(now); }; raf(loop); setInterval(() => { if (performance.now() - prev > 250) loop(performance.now()); }, 120);
}
function focusCam(c) { if (!c) return; const p1 = new THREE.Vector3(c.p[0], BENCH + c.p[1], c.p[2]), q1 = new THREE.Vector3(c.t[0], BENCH + c.t[1], c.t[2]); if (L.cam.position.distanceTo(p1) < 0.01 && L.ctl.target.distanceTo(q1) < 0.01) return; L.tw = { t0: performance.now(), p0: L.cam.position.clone(), p1, q0: L.ctl.target.clone(), q1 }; }


function tick(dt) {
  /*maj-positions*/ L.g.updateMatrixWorld();
  /*legende-tick*/ try { legendTick(); } catch (e) { console.error(e); }
  /*liquide-vif*/ if (window.__LIQS) { for (const m of window.__LIQS) m.emissive.copy(m.color).multiplyScalar(0.45); }
  if ($("#overlay").hidden === false) return;
  ST.clk += dt;
  if (L.tw) { const k = Math.min(1, (performance.now() - L.tw.t0) / 1200), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; L.cam.position.lerpVectors(L.tw.p0, L.tw.p1, e); L.ctl.target.lerpVectors(L.tw.q0, L.tw.q1, e); if (k >= 1) L.tw = null; }
  runQueue(dt);
  /*camera-suivi*/ if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS["@pour"] = ST.camNext.cam; ST.camNext = null; look("@pour"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;
  if (ST.q.length) camBusy = true; else if (camBusy) { camBusy = false; if (camFocus) look(camFocus); }
  // acquisition ExAO : tracé ralenti, instants réels
  const A = ST.acq; if (A && !A.done && acqEl(A) >= A.win) acqDone(A);
  // le muscle se dessèche (accéléré, signalé) ; récupération lente au repos
  const w0 = ST.wet; ST.wet = Math.max(0, ST.wet - dt / 420); if (w0 >= 0.5 && ST.wet < 0.5) log("warn", "Le muscle commence à se dessécher : arrose-le de liquide de Ringer.", "dry");
  if (ST.clk - ST.lastExc > 3) ST.R = Math.min(1, ST.R + dt * 0.03 * (wetOK() ? 1 : 0.25));
  drawScreen(); animPrep(dt);
  X.lcdI.set(ST.on ? fmt(ST.I, 1) : "", ST.on ? "V" : "");
  X.lcdM.set(ST.on ? (ST.mode === "unique" ? "UNIQUE" : ST.mode === "double" ? "2 EXC Δt " + ST.dt + " ms" : ST.mode === "train" ? "RÉPÉTÉES " + ST.f + " Hz" : "SÉRIE 2 Hz") : "", "");
  const ease = (o, a) => { o.rotation.y += (a - o.rotation.y) * Math.min(1, dt * (window.__fast ? 99 : 8)); };
  ease(X.kI, -(ST.I / IMAX - 0.5) * 2.4); ease(X.kF, ST.mode === "double" ? -(DTS.indexOf(ST.dt) - 1.5) * 0.6 : -(FREQS.indexOf(ST.f) - 3) * 0.4);
  rebuildCables(); viewShift(); updGuide();
}
function openPanel() {
  const A = ST.acq;
  const rows = [["Muscle", (ST.wet >= 0.5 ? "humide" : ST.wet > 0.25 ? "commence à se dessécher" : "sec : à humidifier") + " · réserve " + Math.round(ST.R * 100) + " %"], ["Électrodes", ST.elec === "muscle" ? "au contact du muscle" : ST.elec === "tendon" ? "sur le tendon" : "écartées"],
    ["Stimulateur", ST.on ? "allumé · " + fV(ST.I) + " · " + MODES[ST.mode] + (ST.mode === "double" ? " (Δt = " + ST.dt + " ms)" : ST.mode === "train" ? " (" + ST.f + " Hz)" : "") : "éteint"], ["Durée d'acquisition", fW(ST.win)],
    ["Dernière acquisition", A ? MODES[A.mode] + (A.done ? " (en mémoire)" : " (en cours)") : "aucune"], ["Intensités essayées (excitation unique)", okSingles().map((s) => fmt(s.I, 1)).join(" · ") || "—"], ["Essai nº", String(ST.attempts)]];
  $("#diag").innerHTML = rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b>`).join(""); if (!$("#toolHelp").firstChild) $("#toolHelp").innerHTML = TOOL_HELP.map((t) => `<details><summary>${t[0]}</summary><p>${t[1]}</p></details>`).join(""); $("#panel").hidden = false;
}

/* ------------------------------------------------------------ tableau des mesures : relevés (automatiques), calculs et observations de l'élève */
const want = {
  a: () => (ST.read.t1 ? r2(ST.read.t1.v - TS * 1000) : null),
  b: () => (ST.read.t1 && ST.read.t2 ? r2(ST.read.t2.v - ST.read.t1.v) : null),
  c: () => (ST.read.t2 && ST.read.t3 ? r2(ST.read.t3.v - ST.read.t2.v) : null),
  d: () => { const T = tetRow(); return T && ST.read.t2 && ST.read.t2.F > 0 ? r2(T.F / ST.read.t2.F) : null; },
  e: () => (ST.fat && ST.fat.ok && ST.fat.full ? r2(((ST.fat.F1 - ST.fat.Fn) / ST.fat.F1) * 100) : null),
};
const LAB = { seuil: "seuil d'excitation", a: "temps de latence", b: "durée de la contraction", c: "durée du relâchement", d: "rapport F(tétanos) ÷ F(secousse)", e: "baisse d'amplitude" };
const UNIT = { seuil: " V", a: " ms", b: " ms", c: " ms", d: "", e: " %" };
const WK = { seuil: "seuil", a: "cursor", b: "cursor", c: "cursor", d: "ratio", e: "fatigue" };
function checkSeuil(v) {
  const S = okSingles(), resp = S.filter((s) => s.F > 0.005), none = S.filter((s) => s.F <= 0.005);
  if (!resp.length) { toast(ST.flags.tendon && ST.elec !== "muscle" ? "Aucune réponse : vérifie la place des électrodes." : "Aucune réponse obtenue pour l'instant : augmente l'intensité.", "bad"); return false; }
  if (Math.abs(v - ST.Is) <= 0.011 && seuilFound()) return true;
  const lo = Math.min(...resp.map((s) => s.I)), hi = Math.max(-1, ...none.filter((s) => s.I < lo).map((s) => s.I));
  if (Math.abs(v - lo) <= 0.011 && !seuilFound()) { toast("Observe encore : teste l'intensité juste en dessous (" + fV(lo - 0.1) + ").", ""); return null; }
  return false;
}
function checkAns(k, txt) {
  const v = numIn(txt);
  if (isNaN(v)) { toast("Écris un nombre, par exemple 0,7.", "bad"); return false; }
  if (k === "seuil") {
    const r = checkSeuil(v); if (r === null) return true;
    if (r) { ST.ans.seuil = ST.Is; log("good", "Seuil d'excitation = " + fV(ST.Is) + ". Bravo !", "seuil"); toast("✓ Bravo ! Seuil = " + fV(ST.Is), "good"); renderTable(); return true; }
    ST.miss.seuil = (ST.miss.seuil || 0) + 1; ST.refus++; log("warn", "Seuil refusé : " + String(txt).trim() + " V.", "seuil"); toast("✗ Refusé : le seuil est la plus petite intensité qui donne une réponse.", "bad"); return false;
  }
  const w = want[k]();
  if (w == null) { toast("Il manque une mesure pour ce calcul.", "bad"); return false; }
  if (Math.abs(v - w) <= 0.011) { ST.ans[k] = w; log("good", LAB[k] + " = " + fmt(w, 2) + UNIT[k] + ". Bravo !", WK[k]); toast("✓ Bravo ! " + LAB[k] + " = " + fmt(w, 2) + UNIT[k], "good"); renderTable(); return true; }
  if (k === "a" && Math.abs(v - ST.read.t1.v) <= 0.011) { ST.miss.a = (ST.miss.a || 0) + 1; ST.refus++; toast("Refusé : la latence commence à l'excitation (tS = 20 ms), pas à t = 0.", "bad"); return false; }
  ST.miss[k] = (ST.miss[k] || 0) + 1; ST.refus++; log("warn", LAB[k] + " refusé : " + String(txt).trim() + ".", WK[k]); toast("✗ Faux, refusé : recalcule (2 chiffres après la virgule).", "bad"); return false;
}
const OBS = {
  rec: [["fort", "chaque fibre se contracte plus fort"], ["recrut", "de plus en plus de fibres répondent (recrutement), puis toutes"], ["fatig", "le muscle se fatigue"]],
  dbl: [["isolees", "deux secousses isolées"], ["incomplete", "fusion incomplète (deux sommets, le 2ᵉ plus haut)"], ["complete", "fusion complète (un seul sommet, plus haut)"], ["seule", "une seule secousse"], ["none", "aucune réponse"]],
  trn: [["isolees", "secousses isolées"], ["imparfait", "tétanos imparfait (plateau dentelé)"], ["parfait", "tétanos parfait (plateau lisse)"], ["none", "aucune réponse"]],
  fat: [["baisse", "l'amplitude diminue et le relâchement s'allonge"], ["hausse", "l'amplitude augmente"], ["rien", "rien ne change"]],
};
const obsTxt = (t, v) => (OBS[t].find((o) => o[0] === v) || ["", v])[1];
function checkSel(t, key, v) {
  if (!v) return;
  if (t === "rec") {
    if (!maxFound()) { toast("Observe encore : augmente l'intensité jusqu'à ce que l'amplitude ne change plus.", ""); renderTable(); return; }
    if (v === "recrut") { ST.sel.rec = v; log("good", "Au-dessus du seuil, de plus en plus de fibres répondent : recrutement, jusqu'à l'amplitude maximale.", "recrut"); toast("✓ Bravo ! C'est le recrutement des fibres.", "good"); }
    else { ST.miss.rec = (ST.miss.rec || 0) + 1; ST.refus++; log("warn", "Explication refusée : « " + obsTxt(t, v) + " ».", "recrut"); toast("✗ Refusé : regarde comment l'amplitude varie, puis se stabilise.", "bad"); }
  } else {
    const row = t === "dbl" ? ST.doubles[key] : t === "trn" ? ST.trains[key] : ST.fat; if (!row) return;
    if (!row.full) { toast("Observe encore : la durée d'acquisition est trop courte, la fin du tracé sort de l'écran.", ""); renderTable(); return; }
    const good = t === "fat" ? (row.ok ? "baisse" : "rien") : row.kind;
    if (v === good) { row.ans = v; log("good", (t === "dbl" ? "Δt = " + key + " ms : " : t === "trn" ? key + " Hz : " : "Série prolongée : ") + obsTxt(t, v) + ".", t === "dbl" ? "double" : t === "trn" ? "train" : "fatigue"); toast("✓ Bravo ! " + obsTxt(t, v), "good"); }
    else { ST.miss[t] = (ST.miss[t] || 0) + 1; ST.refus++; if (t === "trn" && v === "parfait") ST.flags.lowFclaim = true; log("warn", "Observation refusée : « " + obsTxt(t, v) + " ».", t === "trn" && v === "parfait" ? "lowF" : t === "dbl" ? "double" : t === "trn" ? "train" : "fatigue"); toast("✗ Refusé : regarde de nouveau le tracé sur l'écran.", "bad"); }
  }
  renderTable();
}
function renderTable() {
  const box = $("#tbl"); if (!box || !ST.ans) return;
  const a = document.activeElement, keep = a && a.tagName === "INPUT" && box.contains(a) ? { k: a.dataset.k, v: a.value } : null;
  const rd = ST.read, auto = (v, s) => `<td class="au">${v}${s ? "<small>" + s + "</small>" : ""}</td>`;
  const inp = (k, ph, unit, ok) => ST.ans[k] != null ? `<td class="ok">${fmt(ST.ans[k], 2)}${unit}<small>✓ Bravo !</small></td>` : !ok ? '<td class="na">—</td>' : `<td class="in"><input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-k="${k}" placeholder="${ph}"><button type="button" data-k="${k}" title="Valider">✓</button>${unit}</td>`;
  const sel = (t, key, cur, dis) => cur ? `<td class="ok">${obsTxt(t, cur)} ✓</td>` : `<td class="cq"><select data-s="${t}" data-key="${key}"${dis ? " disabled" : ""}><option value="">choisis…</option>${OBS[t].map((o) => `<option value="${o[0]}">${o[1]}</option>`).join("")}</select>${dis ? "<small>" + dis + "</small>" : ""}</td>`;
  const S = okSingles(), parts = [];
  parts.push(`<p class="sec"><b>1. Seuil et recrutement</b> (excitation unique)</p><div class="chips">${S.length ? S.map((s) => `<span>${fmt(s.I, 1)} V → ${s.F > 0.005 ? fN(s.F) : "0"}</span>`).join("") : "<span>aucune excitation pour l'instant</span>"}</div>
  <table class="mt st"><tr><td><b>Seuil d'excitation</b><small>plus petite intensité efficace</small></td>${inp("seuil", "seuil", " V", S.length > 0)}</tr>
  <tr><td><b>Au-dessus du seuil, l'amplitude augmente parce que…</b></td>${sel("rec", "rec", ST.sel.rec, null)}</tr></table>`);
  if (S.some((s) => s.F > 0.005) || readSet()) {
    const v = (k) => (rd[k] ? fmt(rd[k].v, 2) + " ms" : "—");
    parts.push(`<p class="sec"><b>2. Secousse isolée</b> (curseurs de l'écran)</p><table class="mt st"><tr><th>tS</th><th>t₁</th><th>t₂</th><th>t₃</th><th>Amplitude</th></tr><tr>${auto("20,00 ms", "excitation")}${auto(v("t1"), "début")}${auto(v("t2"), "sommet")}${auto(v("t3"), "fin")}${auto(rd.t2 ? fN(rd.t2.F) : "—", rd.t1 || rd.t2 || rd.t3 ? "durée " + fW((rd.t1 || rd.t2 || rd.t3).win) : "")}</tr></table>
    <table class="mt st"><tr><td><b>Temps de latence</b><small>t₁ − tS</small></td>${inp("a", "t₁ − tS", " ms", want.a() != null)}</tr><tr><td><b>Phase de contraction</b><small>t₂ − t₁</small></td>${inp("b", "t₂ − t₁", " ms", want.b() != null)}</tr><tr><td><b>Phase de relâchement</b><small>t₃ − t₂</small></td>${inp("c", "t₃ − t₂", " ms", want.c() != null)}</tr></table>`);
  }
  const D = Object.values(ST.doubles).sort((x, y) => y.dt - x.dt);
  if (D.length) parts.push(`<p class="sec"><b>3. Deux excitations</b></p><table class="mt st"><tr><th>Δt</th><th>F max</th><th class="c">Tracé obtenu</th></tr>${D.map((r) => `<tr>${auto(r.dt + " ms")}${auto(fN(r.F))}${sel("dbl", r.dt, r.ans, r.full ? null : "fin du tracé hors écran")}</tr>`).join("")}</table>`);
  const T = Object.values(ST.trains).sort((x, y) => x.f - y.f);
  if (T.length) parts.push(`<p class="sec"><b>4. Excitations répétées</b> (1 s)</p><table class="mt st"><tr><th>f</th><th>F max</th><th class="c">Tracé obtenu</th></tr>${T.map((r) => `<tr>${auto(r.f + " Hz")}${auto(fN(r.F))}${sel("trn", r.f, r.ans, r.full ? null : "fin du tracé hors écran")}</tr>`).join("")}
    <tr><td colspan="2"><b>F(tétanos parfait) ÷ F(secousse)</b></td>${inp("d", "rapport", "", want.d() != null)}</tr></table>`);
  if (ST.fat) parts.push(`<p class="sec"><b>5. Fatigue</b> (série prolongée)</p><table class="mt st"><tr><th>F₁ (1ʳᵉ secousse)</th><th>Fₙ (dernière)</th><th class="c">Au cours de la série</th></tr><tr>${auto(ST.fat.full ? fN(ST.fat.F1) : "—")}${auto(ST.fat.full ? fN(ST.fat.Fn) : "—")}${sel("fat", "fat", ST.fat.ans, ST.fat.full ? null : "fin du tracé hors écran")}</tr>
    <tr><td colspan="2"><b>Baisse d'amplitude</b><small>(F₁ − Fₙ) ÷ F₁ × 100</small></td>${inp("e", "baisse", " %", want.e() != null)}</tr></table>`);
  box.innerHTML = parts.join("");
  box.querySelectorAll("select[data-s]").forEach((s) => (s.onchange = () => s.value && checkSel(s.dataset.s, s.dataset.key, s.value)));
  box.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") submit(i); }));
  box.querySelectorAll("td.in button").forEach((b) => (b.onclick = () => submit(b.previousElementSibling)));
  if (keep) { const i = box.querySelector(`input[data-k="${keep.k}"]`); if (i) { i.value = keep.v; i.focus(); } }
}
function submit(inp) { const k = inp.dataset.k; if (!inp.value.trim()) return; if (!checkAns(k, inp.value)) { inp.value = ""; const td = inp.parentElement; td.classList.remove("no"); void td.offsetWidth; td.classList.add("no"); let m = td.querySelector("small"); if (!m) { m = document.createElement("small"); td.append(m); } m.textContent = "✗ faux, refusé : recalcule"; inp.focus(); } }
function showTable() { if (ST.tblShown) return; ST.tblShown = true; $("#exao").hidden = false; renderTable(); }
function openTable() { const e = $("#exao"); e.hidden = !e.hidden; ST.tblShown = true; renderTable(); }

/* ------------------------------------------------------------ bilan */
function evaluate() { /*fini*/
  if (!ST.acqN) { toast("Fais d'abord au moins une acquisition (bouton EXCITER).", "bad"); return; }
  ST.fini = true; $("#exao").hidden = true;       // fin de l'expérience : le tableau des résultats se range
  setTimeout(() => toast("Expérience finie : clique sur l'ordinateur ou sur le muscle pour voir le résultat légendé.", "good"), 1200);
  const pts = [], calc = [], rd = ST.read, T = Object.values(ST.trains), tet = T.filter((r) => r.kind === "parfait" && r.full);
  const r0 = rd.t1 || rd.t2 || rd.t3;
  if (!readSet()) pts.push("Les instants de la secousse isolée n'ont pas tous été relevés (t₁, t₂, t₃) : durées des phases inconnues.");
  if (r0) {
    if (r0.win > 0.2) pts.push("Phases lues sur une mauvaise base de temps (durée d'acquisition " + fW(r0.win) + " au lieu de 0,2 s) : chaque point de l'écran vaut " + fmt((r0.win / 250) * 1000, 1) + " ms, les instants lus sont grossiers et les durées fausses.");
    if (r0.frac < 0.999) pts.push("Secousse lue à " + fV(r0.I) + ", intensité inférieure à l'intensité maximale : toutes les fibres ne répondaient pas, amplitude trop faible.");
    if (!r0.wetOK) pts.push("Secousse lue sur un muscle non humidifié : fatigue précoce, amplitude diminuée et relâchement allongé.");
    else if (r0.R0 < 0.75) pts.push("Secousse lue sur un muscle déjà fatigué (réserve " + Math.round(r0.R0 * 100) + " %) : amplitude diminuée, relâchement allongé.");
  }
  if (ST.flags.tendon) pts.push("Électrodes posées sur le tendon : le tendon n'est pas excitable, les excitations y restaient sans réponse.");
  if (ST.flags.dry) pts.push("Excitations sur un muscle non humidifié au liquide de Ringer : il s'est fatigué très vite (fatigue précoce).");
  if (ST.flags.subTrain) pts.push("Deux excitations ou excitations répétées avec une intensité inférieure au seuil : aucune réponse, ni fusion ni tétanos.");
  if (!tet.length) pts.push(T.length ? "Aucun tétanos parfait obtenu : fréquence trop basse (au plus " + Math.max(...T.map((r) => r.f)) + " Hz essayé) ; chaque excitation tombait pendant le relâchement de la précédente." : "Les excitations répétées n'ont pas été faites : pas de tétanos.");
  if (ST.flags.lowFclaim) pts.push("Un tétanos imparfait (ou des secousses isolées) a été pris pour un tétanos parfait : le plateau doit être lisse.");
  if (ST.flags.short) pts.push("Durée d'acquisition trop courte pour certains essais : la fin du phénomène sortait de l'écran.");
  if (ST.ans.seuil == null) calc.push("Seuil d'excitation à déterminer.");
  if (!ST.sel.rec) calc.push("Explication de la variation de l'amplitude avec l'intensité à choisir.");
  ["a", "b", "c", "d", "e"].forEach((k) => { if (ST.ans[k] == null) calc.push("À calculer : " + LAB[k] + "."); });
  if (!Object.values(ST.doubles).some((r) => r.ans)) calc.push("Deux excitations : aucun tracé nommé.");
  if (!ST.fat || !ST.fat.ans) calc.push("Fatigue : série prolongée à faire et à décrire.");
  if (ST.refus) calc.push(ST.refus + " réponse(s) refusée(s) avant la bonne.");
  const ok = !pts.length, o = $("#overlay"); o.hidden = false;
  const A = ST.acq, latR = ST.lat * 1000, tcR = ST.tc * 1000, trR0 = ST.tr * 1000;
  const cmp = (k, real) => (k != null ? fmt(k, 2) + " ms" : "—") + " / " + fmt(real, 1) + " ms";
  ST.bil = { tet: tet.length ? Math.min(...tet.map((r) => r.f)) : null };
  o.innerHTML = `<div class="card" style="max-width:900px"><p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Bilan · myogramme du muscle gastrocnémien (ExAO)</p><h1>${ok ? "Manipulations correctes : myogramme bien enregistré et bien lu" : "Manipulations à revoir"}</h1>
  <table class="mt"><tr><th>Mesure</th><th>Ta valeur / valeur réelle de la préparation</th></tr>
  <tr><td>Seuil d'excitation</td><td>${ST.ans.seuil != null ? fV(ST.ans.seuil) + " ✓" : "—"} / ${fV(ST.Is)}</td></tr>
  <tr><td>Temps de latence</td><td>${cmp(ST.ans.a, latR)}</td></tr><tr><td>Phase de contraction</td><td>${cmp(ST.ans.b, tcR)}</td></tr><tr><td>Phase de relâchement</td><td>${cmp(ST.ans.c, (r0 && rd.t3 ? (rd.t3.true - (rd.t2 ? rd.t2.true : 0)) : trR0))}</td></tr>
  <tr><td>Amplitude de la secousse maximale</td><td>${rd.t2 ? fN(rd.t2.F) : "—"} / ${fN(ST.Amax)} (muscle reposé)</td></tr>
  <tr><td>Tétanos parfait</td><td>${tet.length ? "obtenu à " + tet.map((r) => r.f + " Hz").join(", ") + (ST.ans.d != null ? " · " + fmt(ST.ans.d, 2) + " fois la secousse" : "") : "non obtenu"}</td></tr>
  <tr><td>Fatigue</td><td>${ST.fat && ST.fat.full ? "F₁ = " + fN(ST.fat.F1) + " → Fₙ = " + fN(ST.fat.Fn) + (ST.ans.e != null ? " (baisse de " + fmt(ST.ans.e, 2) + " %)" : "") : "non étudiée"}</td></tr></table>
  <p style="font-size:13.5px;color:var(--muted)">Chaque préparation est différente (seuil, durées des phases, force) : les valeurs se lisent sur le myogramme, l'ordre de grandeur est une secousse d'environ 0,1 s (latence ≈ 0,01 s, contraction ≈ 0,04 s, relâchement ≈ 0,05 s).</p>
  ${calc.length ? "<p><b>Tableau :</b></p><ul>" + calc.map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p><b>Tableau :</b> relevés, calculs et observations justes. Bravo !</p>"}
  ${WHY.bilan}
  ${pts.length ? "<p><b>Ce qui a faussé ou gêné les mesures :</b></p><ul>" + [...new Set(pts)].map((p) => "<li>" + p + "</li>").join("") + "</ul>" : "<p>Aucune erreur de manipulation : muscle humidifié, électrodes au contact du muscle, seuil cherché par petits pas, secousse maximale lue sur 0,2 s, fréquence assez élevée pour un tétanos parfait, fatigue observée sur une longue série.</p>"}
  <div class="row"><button class="btn" id="look" type="button">Continuer à explorer</button><button class="btn ghost" id="again" type="button">Tout remettre en ordre</button></div></div>`;
  $("#look").onclick = () => { o.hidden = true; }; $("#again").onclick = () => { o.hidden = true; resetState(); setGuide(ST.guide); };
}

/* ------------------------------------------------------------ démonstration automatique */
async function demoType(k, val) { $("#exao").hidden = false; ST.tblShown = true; renderTable(); const q = () => $(`#tbl input[data-k="${k}"]`); if (!q()) return; q().focus(); for (const ch of fmt(val, k === "seuil" ? 1 : 2)) { const el = q(); if (!el || !ST.demo) return; el.value += ch; await demoWait(0.1); } await demoWait(0.4); if (q()) submit(q()); await demoWait(0.6); }
async function demoSel(t, key, val) { $("#exao").hidden = false; ST.tblShown = true; renderTable(); const s = $(`#tbl select[data-s="${t}"][data-key="${key}"]`); if (!s) return; s.focus(); await demoWait(0.5); s.value = val; s.dispatchEvent(new Event("change")); await demoWait(0.8); }
async function untilD(cond) { while (ST.demo && !cond()) await demoTick(); if (!ST.demo) throw DEMO_STOP; }
async function demoExcite() { const n = ST.acqN; excite(); await untilD(() => ST.acqN > n && ST.acq.done && !isBusy()); }
const DEMO = [
  { k: "Préparation", t: "On lit l'étiquette du liquide de Ringer et on arrose le muscle (il doit rester humide), puis on pose les électrodes excitatrices au contact du muscle, sur le ventre musculaire.", why: "ringer", cam: "ringer", run: async () => { await doWet(); await untilD(() => !isBusy()); look("prep"); await demoWait(0.6); placeElec("muscle"); }, wait: 0.8 },
  { k: "Réglages", t: "On allume le stimulateur : excitation unique, intensité faible (0,3 V) ; dans le logiciel, durée d'acquisition 0,2 s.", why: "stim", cam: "stim", run: async () => { stimOn(true); await untilD(() => !isBusy()); setMode("unique"); setI(0.3); await demoWait(0.6); setWin(0.2); }, wait: 1 },
  { k: "Seuil", t: "On excite, puis on augmente l'intensité de 0,1 V à chaque essai : la première réponse donne le seuil d'excitation.", why: "seuil", cam: "scr", run: async () => { for (let n = 0; n < 30; n++) { await demoExcite(); if (ST.acq.A0 > 0) break; await demoWait(0.4); setI(ST.I + 0.1); } await demoWait(0.6); await demoType("seuil", ST.I); }, wait: 0.8 },
  { k: "Recrutement", t: "On augmente l'intensité par 0,5 V : l'amplitude grandit (de plus en plus de fibres répondent), puis ne change plus.", why: "recrut", cam: "scr", run: async () => { for (let n = 0; n < 12 && !maxFound(); n++) { setI(ST.I + 0.5); await demoWait(0.4); await demoExcite(); } await demoSel("rec", "rec", "recrut"); }, wait: 0.8 },
  { k: "Secousse isolée", t: "À l'intensité maximale, une seule excitation : une secousse, sur 0,2 s.", why: "secousse", cam: "scr", run: async () => { await demoWait(1); await demoExcite(); }, wait: 1 },
  { k: "Phases de la secousse", t: "On place les curseurs (début de la contraction t₁, sommet t₂, fin du relâchement t₃), puis latence = t₁ − tS, contraction = t₂ − t₁, relâchement = t₃ − t₂ : le relâchement est le plus long.", why: "cursor", cam: "scr", run: async () => { doCursor("t1"); await demoWait(1); doCursor("t2"); await demoWait(1); doCursor("t3"); await demoWait(1.2); await demoType("a", want.a()); await demoType("b", want.b()); await demoType("c", want.c()); }, wait: 0.8 },
  { k: "Sommation", t: "Deux excitations séparées de 60 ms, sur 0,5 s : la seconde tombe pendant le relâchement, deux sommets (fusion incomplète). Avec Δt = 20 ms, elle tombe pendant la contraction : un seul sommet, plus haut (fusion complète).", why: "double", cam: "scr", run: async () => { setMode("double"); setDt(60); setWin(0.5); await demoWait(0.8); await demoExcite(); await demoSel("dbl", 60, ST.doubles[60].kind); await demoWait(0.8); setDt(20); await demoWait(0.8); await demoExcite(); await demoSel("dbl", 20, ST.doubles[20].kind); }, wait: 0.8 },
  { k: "Tétanos", t: "Excitations répétées pendant 1 s, sur 1,5 s : à 15 Hz, chacune tombe pendant le relâchement de la précédente, plateau dentelé (tétanos imparfait) ; à 40 Hz, plateau lisse, la contraction la plus forte (tétanos parfait).", why: "train", cam: "scr", run: async () => { setMode("train"); setF(15); setWin(1.5); await demoWait(0.8); await demoExcite(); await demoSel("trn", 15, ST.trains[15].kind); await demoWait(0.8); setF(40); await demoWait(0.8); await demoExcite(); await demoSel("trn", 40, ST.trains[40].kind); await demoType("d", want.d()); }, wait: 0.8 },
  { k: "Fatigue", t: "Série prolongée (2 excitations par seconde) sur 40 s : l'amplitude diminue et le relâchement s'allonge.", why: "fatigue", cam: "scr", run: async () => { setMode("fatigue"); setWin(40); await demoWait(0.8); await demoExcite(); await demoSel("fat", "fat", "baisse"); await demoType("e", want.e()); }, wait: 0.8 },
  { k: "Bilan", t: "Secousse, seuil et recrutement, sommation et tétanos, fatigue : le muscle convertit l'énergie de l'ATP en travail mécanique.", why: "bilan", cam: "wide", run: evaluate, wait: 0.5 },
];

function viewShift() { // le guide (ou la démo) couvre la gauche de l'écran, le tableau la droite : la vue est décalée pour centrer la paillasse dans la partie libre
  const e = !$("#instr").hidden ? $("#instr") : !$("#demo").hidden ? $("#demo") : null, W = window.innerWidth, H = window.innerHeight;
  const f = freeW(), dx = Math.round((f.l - f.r) / 2), k = dx + "|" + W + "|" + H + "|" + !!e; // le tableau (à droite) compte aussi
  if (k === L.vsK) return; L.vsK = k; if (dx) L.cam.setViewOffset(W, H, -dx, 0, W, H); else L.cam.clearViewOffset();
  if (camFocus === "scr") look("scr"); // la distance à l'écran dépend de la place libre
}
function placeLabels() {
  const box = $("#labels"), g = ST.cur, overlayUp = $("#overlay").hidden === false, showMain = g && ST.guide && !ST.demo && !overlayUp;
  const proj = (v) => { v.project(L.cam); return v.z > 1 ? null : [((v.x + 1) / 2) * window.innerWidth, ((1 - v.y) / 2) * window.innerHeight]; };
  if (!showMain) { box.innerHTML = ""; return; }
  if (!box.firstChild) box.innerHTML = '<div class="ring"></div><div class="chip"><span class="k"></span> <span class="v"></span></div>';
  const [ring, chip] = box.children, t = TOOLS[g.on], v = t ? t.anchor.clone() : null; if (t) t.obj.localToWorld(v); const p = v ? proj(v) : null;
  if (!p) ring.style.display = chip.style.display = "none";
  else { ring.style.display = chip.style.display = ""; ring.style.left = chip.style.left = p[0] + "px"; ring.style.top = chip.style.top = p[1] + "px"; chip.querySelector(".k").textContent = g.k; chip.querySelector(".v").textContent = g.v ? "· " + g.v : ""; }
}

const demoTick = () => new Promise((r) => setTimeout(r, 100)).then(async () => { while (ST.demo && ST.demoPaused) await new Promise((r) => setTimeout(r, 100)); if (!ST.demo) throw DEMO_STOP; });
async function demoWait(s) { const t0 = performance.now(); while (ST.demo && ((performance.now() - t0) * demoMul() < s * 1000 || isBusy())) { await demoTick(); if (ST.demoSkip) { ST.demoSkip = false; break; } } if (!ST.demo) throw DEMO_STOP; }
/* ------------------------------------------------------------ démonstration pilotable (demande de l'enseignant, nov. 2026)
   « Vitesse » : ×1, ×2 ou ×4 (gestes, tracé de l'écran et pauses de la démo). « Étape suivante » : l'étape en cours se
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
    look(s.cam); await demoWait(1.6); if (!ST.demo) break;
    await s.run(); if (!ST.demo) break; while (ST.demo && isBusy()) await demoTick(); await demoWait(s.wait);
  } } catch (e) { if (e !== DEMO_STOP) console.error(e); } // démo arrêtée : l'étape en cours s'interrompt
  if (ST.demo) { ST.demo = false; setGuide(ST.guide); }
}
function stopDemo() { ST.demo = false; ST.demoPaused = false; setGuide(ST.guide); ST.demoFF = false; toast("Démo arrêtée : continue toi-même, la paillasse est dans l'état où la démo l'a laissée.", ""); }
$("#btnDemo").onclick = () => { if (ST.demo) stopDemo(); else runDemo(); };
$("#startDemo").onclick = runDemo;
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dQuit").onclick = stopDemo;
$("#start").onclick = () => { $("#overlay").hidden = true; setGuide(ST.guide); look("wide"); log("info", "Entrée au labo. Objectif : enregistrer et analyser le myogramme du muscle gastrocnémien (seuil, secousse, sommation, tétanos, fatigue).", "montage"); };
$("#reset").onclick = () => { resetState(); $("#panel").hidden = true; toast("Paillasse remise en ordre."); };
$("#btnPanel").onclick = openPanel; $("#closePanel").onclick = () => ($("#panel").hidden = true); $("#btnEval").onclick = evaluate; $("#closeExao").onclick = () => ($("#exao").hidden = true); $("#exaoEval").onclick = () => { $("#exao").hidden = true; evaluate(); }; $("#btnTable").onclick = openTable;
$("#btnWhy").onclick = () => { if (!ST.cur) return; const w = WHY[ST.cur.why] || ""; openPanel(); const d = document.createElement("div"); d.className = "ev info open"; d.innerHTML = `<b>${ST.cur.k}</b><div class="why">${w}</div>`; $("#events").prepend(d); };
function setGuide(on) { ST.guide = on; const demo = !!ST.demo; $("#instr").hidden = demo || !on; $("#demo").hidden = !demo || !on; $("#showGuide").hidden = on; $("#showGuide").textContent = demo ? "Afficher la démo ▸" : "Afficher le guide ▸"; }
$("#btnGuide").onclick = () => setGuide(false); $("#dMin").onclick = () => setGuide(false); $("#showGuide").onclick = () => setGuide(true);

init3d(); resetState(); stepButtons(); cadrages(); demoButtons();
/*legendes-myogramme*/ // légendes : on nomme la préparation, le matériel et les repères de l'écran ; le résultat seulement après le bilan
{ const sp = (xp, yp) => gpos(X.lcdC, [(xp / CW - 0.5) * X.scrW, (0.5 - yp / CH) * X.scrH, 0.001]).toArray();
  LEGS.prep = [{ at: () => gpos(X.mus, [0.012, ML * 0.45, 0]).toArray(), t: "Muscle gastrocnémien", m: () => (ST.wet >= 0.5 ? "préparation humide" : "préparation qui se dessèche"), c: "#b03a32" },
    { at: () => gpos(X.tendon, [0.002, TEND * 0.6, 0]).toArray(), t: "Tendon d'Achille", m: "relié au capteur par un fil", c: "#8a7a5a" },
    { at: () => [MX - 0.012, 0.135, MZ], t: "Os dans la pince", m: "attache fixe du muscle", c: "#6b5a3a" },
    { at: () => gpos(X.beam, [X.beamLen * 0.45, 0.008, 0]).toArray(), t: "Capteur de force", m: "jauge de contrainte · vers l'interface", c: "#2156a8" },
    { at: () => gpos(X.elecRod, [0, 0, 0]).toArray(), t: "Électrodes excitatrices", m: () => (ST.elec === "muscle" ? "au contact du muscle" : ST.elec === "tendon" ? "sur le tendon" : "écartées"), c: "#c9a020" },
    { at: () => [MX + 0.045, 0.03, MZ], t: "Cristallisoir", m: "liquide de Ringer égoutté", c: "#2a7fd4" },
    { fin: true, at: () => gpos(X.mus, [-0.014, ML * 0.6, 0]).toArray(), t: "Résultat", m: () => (ST.ans.a != null ? "latence " + fmt(ST.ans.a, 2) + " ms · contraction " + fmt(ST.ans.b, 2) + " ms · relâchement " + fmt(ST.ans.c, 2) + " ms" : "phases non mesurées"), c: "#1f7a4d" }];
  LEGS.scr = [{ at: () => sp(GL + GW * 0.55, GT + GH * 0.55), t: "Myogramme", m: "force F (N) en fonction du temps", c: "#1f56c9", on: () => !!ST.acq },
    { at: () => sp(GL + 20, GT + GH + 26), t: "Signal d'excitation (S)", m: "un trait rouge par excitation", c: "#c8302b" },
    { at: () => sp(GL + GW * 0.85, GT + GH + 60), t: "Axe du temps", m: () => "durée d'acquisition " + fW(ST.acq ? ST.acq.win : ST.win), c: "#5d6670" },
    { at: () => sp(GL - 40, GT + 30), t: "Axe des forces", m: "en newtons", c: "#5d6670" },
    { at: () => sp(GL + GW - 150, GT + 40), t: "Curseurs", m: "instants lus (ms) et amplitude", c: "#d9480f", on: () => !!(ST.acq && ["t1", "t2", "t3"].some((k) => ST.read[k] && ST.read[k].id === ST.acq.id)) },
    { fin: true, at: () => sp(GL + GW * 0.3, GT + GH * 0.3), t: "Résultat", m: () => "seuil " + (ST.ans.seuil != null ? fV(ST.ans.seuil) : "—") + " · tétanos parfait " + (ST.bil && ST.bil.tet ? "dès " + ST.bil.tet + " Hz essayé" : "non obtenu") + (ST.fat && ST.fat.full ? " · fatigue : " + fN(ST.fat.F1) + " → " + fN(ST.fat.Fn) : ""), c: "#1f7a4d" }];
  LEGS.stim = [{ at: () => gpos(X.stim, [-0.058, 0.092, 0.092]).toArray(), t: "Intensité (V)", c: "#d9480f" }, { at: () => gpos(X.stim, [-0.058, 0.06, 0.092]).toArray(), t: "Mode", m: "unique · deux · répétées · série", c: "#2b8a3e" },
    { at: () => gpos(X.stim, [0.085, 0.055, 0.094]).toArray(), t: "Bouton EXCITER", c: "#c0392b" }, { at: () => gpos(X.stim, [0.045, 0.026, 0.095]).toArray(), t: "Sortie", m: "vers les électrodes", c: "#1d2836" }, { at: () => gpos(X.stim, [0.1, 0.026, 0.095]).toArray(), t: "Synchro", m: "vers l'interface (signal S)", c: "#c9a020" }];
  RESVIEW.pc = RESVIEW.scr = RESVIEW.iface = RESVIEW.stim = RESVIEW.int = RESVIEW.freq = RESVIEW.mode = RESVIEW.exc = "scr"; RESVIEW.muscle = RESVIEW.elec = RESVIEW.sensor = RESVIEW.ringer = "prep";
}
window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus, onClick, ST, evaluate, TOOLS, X, suggest, L, look, menuFor, openMenu, focusTool, closeMenu, resetState, NAMES, INFO, DEMO, doWet, placeElec, stimOn, setI, setMode, setDt, setF, setWin, excite, doCursor, checkAns, checkSel, want, renderTable, runDemo, stopDemo, drawScreen, runQueue, Fof, maxFound, seuilFound };
/* pas de mains gantées (demande de l'enseignant, nov. 2026) */
