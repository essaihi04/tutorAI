# Démonstration pilotable dans toutes les manips qui en ont une (demande de l'enseignant, nov. 2026) :
# « ⏭ Étape suivante » termine l'étape en cours en accéléré puis reprend normalement ; « Vitesse ×1/×2/×4 » ;
# « ✋ Continuer moi-même » arrête la démo en laissant la paillasse dans son état, le guide reprend. Idempotent.
# Puis relancer les scripts d'assemblage (les manips des sols reçoivent les boutons par la tête du dosage).
import io

DEMOX = r'''/* ------------------------------------------------------------ démonstration pilotable (demande de l'enseignant, nov. 2026)
   « Vitesse » : ×1, ×2 ou ×4 (gestes, temps de l'expérience et pauses de la démo). « Étape suivante » : l'étape en cours se
   termine en accéléré (×12) pour que la paillasse reste cohérente, puis la démo reprend normalement. « Continuer moi-même » :
   la démo s'arrête, la paillasse reste dans l'état où elle est et le guide reprend pour la suite. */
const DEMO_STOP = {}; // levé par les attentes de la démo quand l'élève l'arrête
function demoMul() { return ST.demo ? (ST.demoFF ? 12 : ST.demoSpeed || 1) : 1; }
function demoButtons() {
  const b = $("#dSpeed"); if (!b || b.dataset.on) return; b.dataset.on = "1"; b.textContent = "Vitesse ×" + (ST.demoSpeed || 1);
  b.onclick = () => { const v = [1, 2, 4], k = (v.indexOf(ST.demoSpeed || 1) + 1) % v.length; ST.demoSpeed = v[k]; b.textContent = "Vitesse ×" + ST.demoSpeed; toast("Démonstration ×" + ST.demoSpeed + ".", ""); };
}
'''


def rep(s, a, b, name):
    if b in s: return s
    assert s.count(a) == 1, (name, s.count(a), a[:80]); return s.replace(a, b)


def head(s, name):
    return rep(s, '<button class="sb" id="dNext" type="button">Suivant ⏭</button><button class="sb" id="dMin" type="button">Masquer</button><button class="sb" id="dQuit" type="button">Quitter la démo</button>',
               '<button class="sb" id="dNext" type="button" title="Termine l\'étape en cours en accéléré">Étape suivante ⏭</button><button class="sb" id="dSpeed" type="button" title="Vitesse de la démonstration">Vitesse ×1</button><button class="sb" id="dMin" type="button">Masquer</button><button class="sb" id="dQuit" type="button" title="Arrête la démo et garde la paillasse dans son état">✋ Continuer moi-même</button>', name)


def demo(s, name):
    s = rep(s, "tick(dt); ctl.update();", "tick(dt * demoMul()); ctl.update();", name)
    s = rep(s, "while (ST.demo && (performance.now() - t0 < s * 1000 ||", "while (ST.demo && ((performance.now() - t0) * demoMul() < s * 1000 ||", name)
    s = rep(s, "  for (let i = 0; i < DEMO.length && ST.demo; i++) {\n", "  for (let i = 0; i < DEMO.length && ST.demo; i++) {\n    ST.demoFF = false;\n", name)
    s = rep(s, '$("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; };', '$("#dPause").textContent = "⏸ Pause"; ST.demoSkip = true; ST.demoFF = true; toast("Étape terminée en accéléré…", ""); };', name)
    s = rep(s, "async function runDemo() {", DEMOX + "async function runDemo() {", name)
    s = rep(s, 'toast("Démonstration arrêtée : la paillasse est à toi.", ""); }', 'ST.demoFF = false; toast("Démo arrêtée : continue toi-même, la paillasse est dans l\'état où la démo l\'a laissée.", ""); }', name)
    s = rep(s, "stepButtons(); cadrages();", "stepButtons(); cadrages(); demoButtons();", name)
    # « Continuer moi-même » interrompt vraiment l'étape en cours : toute attente de la démo lève DEMO_STOP
    s = rep(s, "while (ST.demo && ST.demoPaused) await new Promise((r) => setTimeout(r, 100)); });", "while (ST.demo && ST.demoPaused) await new Promise((r) => setTimeout(r, 100)); if (!ST.demo) throw DEMO_STOP; });", name)
    s = rep(s, "if (ST.demoSkip) { ST.demoSkip = false; break; } } }", "if (ST.demoSkip) { ST.demoSkip = false; break; } } if (!ST.demo) throw DEMO_STOP; }", name)
    s = rep(s, "  for (let i = 0; i < DEMO.length && ST.demo; i++) {\n    ST.demoFF = false;\n", "  try { for (let i = 0; i < DEMO.length && ST.demo; i++) {\n    ST.demoFF = false;\n", name)
    s = rep(s, "  }\n  if (ST.demo) { ST.demo = false; setGuide(ST.guide); }", "  } } catch (e) { if (e !== DEMO_STOP) console.error(e); } // démo arrêtée : l'étape en cours s'interrompt\n  if (ST.demo) { ST.demo = false; setGuide(ST.guide); }", name)
    return s


def edit(path, *fns):
    s = io.open(path, encoding="utf-8").read(); s0 = s
    for f in fns: s = f(s, path)
    if s != s0: io.open(path, "w", encoding="utf-8", newline="").write(s); print("modifie :", path)
    else: print("deja fait :", path)


edit("chimie-dosage-acide-base.html", head, demo)
for f in ["svt-sol-tail.js", "svt-sol-eau-tail.js", "svt-solchim-4.js"]: edit(f, demo)
