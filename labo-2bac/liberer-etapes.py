# Étapes libres dans toutes les manips guidées (demande de l'enseignant, nov. 2026) :
# - chaque « return {on: …} » de suggest() / ZONES.x devient « __step(…) » : le guide peut franchir une étape passée
#   (et lister toutes les étapes, pour suivre l'élève) ; suggest() propose la première étape non passée ;
# - bouton « Passer l'étape ⏭ » (tout ce geste sort du guide) et « ↺ Rétablir » ;
# - le guide suit l'élève : agir sur l'objet d'une étape plus loin fait proposer les étapes de cet objet tant qu'il en reste.
# Idempotent. Usage : python -I liberer-etapes.py, puis relancer les scripts d'assemblage des manips des sols.
import io, re

STEP = r'''/* ------------------------------------------------------------ étapes libres (demande de l'enseignant, nov. 2026)
   L'élève peut passer une étape ou changer l'ordre. Le guide d'origine (suggestAll) est parcouru dans l'ordre conseillé :
   la première étape qui n'est pas passée est proposée, les étapes passées sont franchies. « Passer l'étape » retire du
   guide tout ce geste (ex. papier pH : la goutte et la lecture, pour tous les béchers) ; « Rétablir » le fait revenir.
   Quand l'élève agit sur l'objet d'une étape plus loin (ex. le pH-mètre avant le papier pH), le guide le suit : il propose
   les étapes de cet objet tant qu'il en reste, puis revient à l'ordre conseillé sans déplacer la caméra. La dernière étape
   (bilan, Évaluer) ne se passe pas. */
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
'''

BTN_OLD = re.compile(r'(<button class="sb" id="btnWhy" type="button">Pourquoi \?</button>)(<button class="sb" id="btnGuide" type="button">[^<]*</button>)')
BTN_NEW = r"""\1<button class="sb" id="btnSkip" type="button" title="Le guide ne proposera plus cette étape">Passer l'étape ⏭</button>\2<button class="sb" id="btnUnskip" type="button" hidden>↺ Rétablir</button>"""


def body_end(s, i):
    """Indice de l'accolade fermante qui répond à l'accolade ouvrante s[i] (chaînes, gabarits et commentaires sautés)."""
    depth, k, stack = 0, i, []
    while k < len(s):
        c = s[k]
        if c in "\"'":
            k += 1
            while s[k] != c: k += 2 if s[k] == "\\" else 1
        elif c == "`":
            k += 1
            while s[k] != "`":
                if s[k] == "\\": k += 2; continue
                if s.startswith("${", k): k = body_end(s, k + 1);
                k += 1
        elif s.startswith("//", k): k = s.index("\n", k)
        elif s.startswith("/*", k): k = s.index("*/", k) + 1
        elif c == "{": depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0: return k
        k += 1
    raise ValueError("accolade non fermée")


def stmt_end(s, i):
    """Fin de l'expression d'un return commençant en i : « ; » au niveau 0, ou accolade fermante du bloc."""
    depth, k = 0, i
    while k < len(s):
        c = s[k]
        if c in "\"'":
            k += 1
            while s[k] != c: k += 2 if s[k] == "\\" else 1
        elif c == "`":
            k += 1
            while s[k] != "`":
                if s[k] == "\\": k += 2; continue
                if s.startswith("${", k): k = body_end(s, k + 1)
                k += 1
        elif c in "([{": depth += 1
        elif c in ")]}":
            if depth == 0: return k, False
            depth -= 1
        elif c == ";" and depth == 0: return k, True
        k += 1
    raise ValueError("return non terminé")


def guard_returns(s, start, end):
    """Dans s[start:end], chaque « return EXPR; » dont EXPR décrit une étape (on:) devient « { __step(EXPR); } »."""
    out, k = [], start
    rx = re.compile(r"\breturn\b")
    while True:
        m = rx.search(s, k, end)
        if not m: break
        e, semi = stmt_end(s, m.end())
        expr = s[m.end():e].strip()
        out.append(s[k:m.start()])
        out.append("{ __step(" + expr + "); }" if "on:" in expr else s[m.start():e + (1 if semi else 0)])
        k = e + (1 if semi else 0)
    out.append(s[k:end])
    return "".join(out)


def patch_guide(s, name):
    if "function suggestAll()" in s: return s
    # corps à transformer : suggest() et, s'il y en a, les guides par poste ZONES.x = () => { … }
    spans = []
    for m in re.finditer(r"function suggest\(\) \{|ZONES\.\w+ = \(\) => \{", s):
        o = m.end() - 1; spans.append((o, body_end(s, o)))
    assert spans, name
    for o, c in sorted(spans, reverse=True):
        s = s[:o] + guard_returns(s, o, c) + s[c:]
    i = s.index("function suggest() {")
    return s[:i] + STEP + s[i:].replace("function suggest() {", "function suggestAll() {", 1)


def patch_menu(s, name):
    if "stepFollow(name); items[0].run();" in s: return s
    n1 = s.count("closeMenu(); items[0].run(); return; }"); n2 = s.count("b.onclick = () => { closeMenu(); it.run(); };")
    assert n1 == 1 and n2 == 1, (name, n1, n2)
    s = s.replace("closeMenu(); items[0].run(); return; }", "closeMenu(); stepFollow(name); items[0].run(); return; }")
    s = s.replace("b.onclick = () => { closeMenu(); it.run(); };", "b.onclick = () => { closeMenu(); stepFollow(name); it.run(); };")
    s = s.replace('b.addEventListener("pointerdown", (e) => { e.preventDefault(); ', 'b.addEventListener("pointerdown", (e) => { e.preventDefault(); stepFollow(name); ')
    return s


def patch_reset(s, name):
    if "} // étapes libres" in s: return s
    assert s.count("function resetState() {") == 1, name
    return s.replace("function resetState() {", "function resetState() {\n  if (STEP) { STEP.skip.clear(); STEP.focus = null; } // étapes libres", 1)


def patch_init(s, name):
    # les boutons du guide sont branchés au démarrage, après la création du DOM
    if "stepButtons();" in s: return s
    assert s.count("\ninit3d(); resetState();") == 1, name
    return s.replace("\ninit3d(); resetState();", "\ninit3d(); resetState(); stepButtons();", 1)


def edit(path, *fns):
    s = io.open(path, encoding="utf-8").read(); s0 = s
    for f in fns: s = f(s, path)
    if s != s0: io.open(path, "w", encoding="utf-8", newline="").write(s); print("modifié :", path)
    else: print("déjà fait :", path)


def head(s, name):
    if 'id="btnSkip"' in s: return s
    s, n = BTN_OLD.subn(BTN_NEW, s); assert n == 1, (name, n); return s


# manips écrites d'un seul tenant
for f in ["index.html", "chimie-dosage-acide-base.html", "svt-exao-levures.html"]:
    edit(f, head, patch_guide, patch_menu, patch_reset, patch_init)
# queues des manips assemblées (la tête vient de chimie-dosage-acide-base.html, déjà modifiée ci-dessus)
edit("svt-sol-tail.js", patch_guide, patch_menu, patch_reset, patch_init)
edit("svt-sol-eau-tail.js", patch_guide, patch_menu, patch_reset, patch_init)
edit("svt-solchim-2.js", patch_guide, patch_reset)
edit("svt-solchim-3.js", patch_menu)
edit("svt-solchim-4.js", patch_init)
