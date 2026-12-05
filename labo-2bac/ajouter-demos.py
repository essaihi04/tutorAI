# Démonstration dans les deux manips qui n'en avaient pas (préparation de NaOH, levures ExAO), demande de l'enseignant,
# nov. 2026. Même panneau et mêmes commandes que les autres manips (piloter-demo.py) : pause, étape suivante (accélérée),
# vitesse ×1/×2/×4, masquer, continuer moi-même. La démo utilise les gestes de l'élève (doTare, doScoop, startPour…).
# Idempotent.
import io, re

DOSAGE = io.open("chimie-dosage-acide-base.html", encoding="utf-8").read().split("\n")
CSS = "\n".join(l for l in DOSAGE[38:50] if l.startswith("#demo")) + "\n"  # styles de base du panneau de démo
PANEL = re.search(r'<div id="demo" hidden>.*?<div class="bar"><i></i></div></div>', "\n".join(DOSAGE)).group(0)

COMMON = r'''/* ------------------------------------------------------------ démonstration automatique (nov. 2026)
   La démo fait les gestes de l'élève, étape par étape, avec l'explication. Pilotable : « Étape suivante » termine l'étape en
   accéléré (×12), « Vitesse » ×1/×2/×4, « Continuer moi-même » arrête la démo en gardant la paillasse dans son état
   (les attentes de la démo lèvent DEMO_STOP, attrapé dans runDemo). */
const DEMO_STOP = {};
function demoMul() { return ST.demo ? (ST.demoFF ? 12 : ST.demoSpeed || 1) : 1; }
const demoTick = () => new Promise((r) => setTimeout(r, 100)).then(async () => { while (ST.demo && ST.demoPaused) await new Promise((r) => setTimeout(r, 100)); if (!ST.demo) throw DEMO_STOP; });
async function demoWait(s) { const t0 = performance.now(); while (ST.demo && ((performance.now() - t0) * demoMul() < s * 1000 || ST.busy || ST.q.length)) { await demoTick(); if (ST.demoSkip) { ST.demoSkip = false; break; } } if (!ST.demo) throw DEMO_STOP; }
async function demoUntil(fn) { while (ST.demo && !fn()) await demoTick(); if (!ST.demo) throw DEMO_STOP; }
function demoShow(on) { $("#demo").hidden = !on; $("#instr").hidden = on || !ST.guide; $("#btnDemo").textContent = on || ST.demo ? "■ Arrêter la démo" : "▶ Démonstration"; }
async function runDemo() {
  resetState(); $("#overlay").hidden = true; $("#panel").hidden = true; closeMenu(); ST.demo = true; ST.demoPaused = false; $("#dPause").textContent = "⏸ Pause"; demoShow(true); const d = $("#demo");
  try { for (let i = 0; i < DEMO.length && ST.demo; i++) {
    ST.demoFF = false; const s = DEMO[i];
    d.querySelector(".n").textContent = "Démo " + (i + 1) + "/" + DEMO.length; d.querySelector(".k").textContent = s.k; d.querySelector(".t").textContent = s.t; d.querySelector(".w").innerHTML = s.why && WHY[s.why] ? WHY[s.why] : ""; d.querySelector(".bar i").style.width = ((i + 1) / DEMO.length) * 100 + "%";
    look(s.cam); await demoWait(1.4); await s.run(); await demoWait(s.wait);
  } } catch (e) { if (e !== DEMO_STOP) console.error(e); } // démo arrêtée : l'étape en cours s'interrompt
  ST.demo = false; ST.demoFF = false; demoShow(false);
}
function stopDemo() { ST.demo = false; ST.demoPaused = false; ST.demoFF = false; if (ST.pouring) stopPour(false); demoShow(false); toast("Démo arrêtée : continue toi-même, la paillasse est dans l'état où la démo l'a laissée.", ""); }
$("#btnDemo").onclick = () => { if (ST.demo && $("#demo").hidden) demoShow(true); else if (ST.demo) stopDemo(); else runDemo(); };
$("#startDemo").onclick = runDemo;
$("#dPause").onclick = () => { ST.demoPaused = !ST.demoPaused; if (ST.demoPaused && ST.pouring) stopPour(false); $("#dPause").textContent = ST.demoPaused ? "▶ Lecture" : "⏸ Pause"; };
$("#dNext").onclick = () => { ST.demoPaused = false; $("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };
$("#dSpeed").onclick = () => { const v = [1, 2, 4], k = (v.indexOf(ST.demoSpeed || 1) + 1) % v.length; ST.demoSpeed = v[k]; $("#dSpeed").textContent = "Vitesse ×" + ST.demoSpeed; toast("Démonstration ×" + ST.demoSpeed + ".", ""); };
$("#dMin").onclick = () => { $("#demo").hidden = true; $("#btnDemo").textContent = "Afficher la démo"; };
$("#dQuit").onclick = stopDemo;
'''

NAOH = r'''const DEMO = [
  { k: "Balance", t: "Nacelle vide sur le plateau : on appuie sur TARE, l'afficheur revient à 0,00 g.", why: "tare", cam: "bal", run: doTare, wait: 1.2 },
  { k: "Pesée", t: "On prélève les pastilles à la spatule, pincée par pincée, en lisant la balance, jusqu'à 0,40 g : n = C·V = 0,010 mol, m = n·M = 0,40 g.", why: "weigh", cam: "bal", run: async () => { for (let k = 0; k < 20 && ST.mBoat < 0.37; k++) { doScoop(); await demoWait(0.3); } for (let k = 0; k < 5 && ST.mBoat > 0.43; k++) { doRemove(); await demoWait(0.3); } }, wait: 1 },
  { k: "Bouchon", t: "On referme aussitôt le flacon : les pastilles absorbent l'humidité et le CO₂ de l'air.", why: "lid", cam: "bal", run: async () => { if (ST.lidOpen) doLid(); }, wait: 1 },
  { k: "Transfert", t: "On verse les pastilles de la nacelle dans le bécher.", why: "transfer", cam: "bk", run: doTransfer, wait: 1 },
  { k: "Eau distillée", t: "On ajoute de l'eau distillée à la pissette jusqu'au trait de 100 mL.", why: "water", cam: "bk", run: async () => { await demoWait(0.2); startPour(); ST.addTo = 100; await demoUntil(() => !ST.pouring); }, wait: 1 },
  { k: "Agitation", t: "On allume l'agitateur : les pastilles se dissolvent en quelques secondes.", why: "stir", cam: "bk", run: async () => { if (!ST.stirring) doStir(); await demoUntil(() => ST.diss >= 0.99); }, wait: 1 },
  { k: "Conductimètre", t: "La sonde plonge dans la solution ; on attend que la valeur se stabilise : σ ≈ 24,9 mS/cm pour C = 0,10 mol/L.", why: "probe", cam: "cm", run: async () => { doProbe(); await demoWait(4); }, wait: 1.5 },
  { k: "Bilan", t: "On évalue : masse pesée, volume, concentration réelle et conductivité.", why: "eval", cam: "cm", run: evaluate, wait: 0.5 },
];
'''

YEAST = r'''const DEMO = [
  { k: "Suspension", t: "On verse 100 mL de suspension de levures dans l'enceinte de l'ExAO.", why: "yeast", cam: "enc", run: doPourYeast, wait: 1 },
  { k: "Agitation", t: "On allume l'agitateur magnétique : la suspension reste homogène et la sonde lit une valeur juste.", why: "stir", cam: "enc", run: async () => { if (!ST.stir) doStir(); }, wait: 1 },
  { k: "Étalonnage", t: "On étalonne la sonde à O₂ à l'air (100 % de saturation) avant de la plonger.", why: "cal", cam: "enc", run: doCal, wait: 1 },
  { k: "Sondes", t: "On place la sonde O₂ puis la sonde CO₂ dans l'enceinte.", why: "probes", cam: "enc", run: async () => { placeProbe("pO2"); await demoWait(0.3); placeProbe("pCO2"); }, wait: 1 },
  { k: "Couvercle", t: "On ferme le couvercle : la suspension est isolée de l'air.", why: "lid", cam: "enc", run: async () => { if (!ST.lidOn) doLid(); }, wait: 1 },
  { k: "Acquisition", t: "On démarre l'acquisition et on enregistre une ligne de base d'au moins 30 s : sans glucose, O₂ reste presque stable.", why: "acq", cam: "pc", run: async () => { if (!ST.acq) doAcq(); await demoUntil(() => ST.ts - ST.acqT0 >= 32); }, wait: 0.5 },
  { k: "Glucose", t: "On remplit la seringue au flacon de glucose et on l'injecte par le passage du couvercle.", why: "inj", cam: "enc", run: async () => { doRefill(); await demoWait(0.3); doInject(); }, wait: 0.5 },
  { k: "Respiration", t: "Après l'injection, O₂ diminue et CO₂ augmente : les levures respirent le glucose. On observe la pente pendant 60 s.", why: "slope", cam: "pc", run: () => demoUntil(() => sinceInj() >= 65), wait: 0.5 },
  { k: "Bilan", t: "On arrête l'acquisition et on compare les pentes avant et après l'injection.", why: "slope", cam: "pc", run: async () => { if (ST.acq) doAcq(); evaluate(); }, wait: 0.5 },
];
'''


def rep(s, a, b, name):
    if b in s: return s
    assert s.count(a) == 1, (name, s.count(a), a[:80]); return s.replace(a, b)


def patch(path, demo):
    s = io.open(path, encoding="utf-8").read()
    if "async function runDemo()" in s: print("deja fait :", path); return
    i = s.index("\n#instr{top:calc(58px"); s = s[:i + 1] + CSS + s[i + 1:]
    s = rep(s, '<button class="ib" id="btnPanel" type="button">Carnet</button>', '<button class="ib" id="btnDemo" type="button">▶ Démonstration</button>\n  <button class="ib" id="btnPanel" type="button">Carnet</button>', path)
    s = rep(s, '<div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button></div>', '<div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button><button class="btn ghost" id="startDemo" type="button">▶ Voir la démonstration</button></div>', path)
    s = rep(s, '<div id="toast" role="status"></div>', '<div id="toast" role="status"></div>\n' + PANEL, path)
    s = rep(s, "tick(dt);", "tick(dt * demoMul());", path)
    s = rep(s, "if (g.cam && ST.guide) focusCam(CAMS[g.cam]);", "if (g.cam && ST.guide && !ST.demo) focusCam(CAMS[g.cam]);", path)
    s = rep(s, '  if (!g || !ST.guide || $("#overlay").hidden === false) { box.innerHTML = ""; return; }', '  if (!g || !ST.guide || ST.demo || $("#overlay").hidden === false) { box.innerHTML = ""; return; }', path)
    s = rep(s, "\ninit3d(); resetState(); stepButtons(); cadrages();", "\n" + COMMON + demo + "init3d(); resetState(); stepButtons(); cadrages();", path)
    io.open(path, "w", encoding="utf-8", newline="").write(s); print("modifie :", path)


patch("index.html", NAOH)
patch("svt-exao-levures.html", YEAST)
