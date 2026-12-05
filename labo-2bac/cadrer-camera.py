# Cadrages automatiques dans toutes les manips guidées (demande de l'enseignant, nov. 2026) :
# - clic sur un instrument : la caméra cadre l'expérience où il sert (vue de l'étape du guide qui l'utilise, sinon
#   l'objet lui-même, vu de la même direction) ;
# - mesure lancée (sonde plongée, point noté, lecture) : la caméra se place face à l'écran de l'appareil (CAMS.scr) et
#   les étapes du guide pendant la mesure gardent cette vue.
# À lancer après liberer-etapes.py (s'appuie sur allSteps). Idempotent. Puis relancer les scripts d'assemblage.
import io

CAMX = r'''/* ------------------------------------------------------------ cadrages automatiques (demande de l'enseignant, nov. 2026)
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
function cadrages() { const m = X.lcdC || X.lcdPH; if (m) CAMS.scr = frameScreen(m); }
function focusTool(name) {
  if (typeof resolveName === "function") name = resolveName(name);
  if (!name || ST.demo || !TOOLS[name]) return;
  STEP.quiet = performance.now() + 1500; const s = allSteps().slice(0, -1).find((g) => g.on === name && g.cam && CAMS[g.cam]); if (s) { look(s.cam); return; }
  CAMS.__obj = frameOf(TOOLS[name].obj); look("__obj");
}
'''


def rep(s, a, b, name, n=1):
    assert s.count(a) == n, (name, s.count(a), a[:80]); return s.replace(a, b)


def block(s, name):
    if "function focusTool(" in s: return s
    return rep(s, "function suggestAll() {", CAMX + "function suggestAll() {", name)


def click(s, name):
    if "focusTool(name);" in s: return s
    return rep(s, "function onClick(name, x, y) { if (!name) return; ", "function onClick(name, x, y) { if (!name) return; focusTool(name); ", name)


def init(s, name):
    if "cadrages();" in s: return s
    return rep(s, "\ninit3d(); resetState(); stepButtons();", "\ninit3d(); resetState(); stepButtons(); cadrages();", name)


def naoh(s, name):  # conductimètre : sonde plongée → écran ; dernière étape (lecture de σ) → écran
    s = s.replace('ST.probeIn = true; setTimeout(() => look("cm"), 900);', 'ST.probeIn = true; setTimeout(() => look("scr"), 900);')
    return s.replace('{ __step({ on: "cm", k: "Conductimètre", t: "Attends une valeur stable, puis clique sur Évaluer en haut.", v: "σ = " + fmt(ST.sigma, 1) + " mS/cm", why: "eval", cam: "cm" }); }',
                     '{ __step({ on: "cm", k: "Conductimètre", t: "Attends une valeur stable, puis clique sur Évaluer en haut.", v: "σ = " + fmt(ST.sigma, 1) + " mS/cm", why: "eval", cam: ST.probeIn ? "scr" : "cm" }); }')


def dosage(s, name):  # pH-mètre du dosage : sonde plongée, point noté → écran
    s = s.replace('at: () => { ST.probeIn = true; log("good", "Sonde de pH plongée dans le bécher.", "probe"); }', 'at: () => { ST.probeIn = true; look("scr"); log("good", "Sonde de pH plongée dans le bécher.", "probe"); }')
    return s.replace('return toast("Plonge d\'abord la sonde dans le bécher."); look("ph"); ST.pts.push', 'return toast("Plonge d\'abord la sonde dans le bécher."); look("scr"); ST.pts.push')


def solchim3(s, name):  # pH-mètre des sols : sonde dans un bécher, lecture notée → écran
    s = s.replace('probeMove("bk" + i, { at: () => { const p = pHsusp(i);', 'probeMove("bk" + i, { at: () => { look("scr"); const p = pHsusp(i);')
    return s.replace('const at = ST.pm.at; if (!at.startsWith("bk")) return toast("Plonge d\'abord la sonde dans un bécher.");', 'const at = ST.pm.at; if (!at.startsWith("bk")) return toast("Plonge d\'abord la sonde dans un bécher."); look("scr");')


def solchim2(s, name):  # étape « Lecture » du guide : rester sur l'écran
    return s.replace('why: "probe", cam: "bk" + i, v:', 'why: "probe", cam: "scr", v:')


def edit(path, *fns):
    s = io.open(path, encoding="utf-8").read(); s0 = s
    for f in fns: s = f(s, path)
    if s != s0: io.open(path, "w", encoding="utf-8", newline="").write(s); print("modifie :", path)
    else: print("deja fait :", path)


edit("index.html", block, click, init, naoh)
edit("chimie-dosage-acide-base.html", block, click, init, dosage)
edit("svt-exao-levures.html", block, click, init)
edit("svt-sol-tail.js", block, click, init)
edit("svt-sol-eau-tail.js", block, click, init)
edit("svt-solchim-2.js", block, solchim2)
edit("svt-solchim-3.js", click, solchim3)
edit("svt-solchim-4.js", init)
for f, keys in [("index.html", ['look("scr"), 900', 'ST.probeIn ? "scr"']), ("chimie-dosage-acide-base.html", ['ST.probeIn = true; look("scr")', 'look("scr"); ST.pts.push']), ("svt-solchim-3.js", ['at: () => { look("scr"); const p', 'bécher."); look("scr");']), ("svt-solchim-2.js", ['cam: "scr", v:'])]:
    s = io.open(f, encoding="utf-8").read()
    for k in keys: assert k in s, (f, k)
print("ecrans ok")
