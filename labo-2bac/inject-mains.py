# Recopie mains.js (les deux mains gantées) dans les manips et branche l'installation après `window.__lab = …`.
# Idempotent : remplace le bloc s'il existe déjà. À relancer après toute modification de mains.js, puis
# régénérer les manips assemblées (build-svt-sol.py, build-svt-solchim.py, build-svt-eau.py prennent la tête du dosage).
import re, sys
from pathlib import Path

D = Path(__file__).resolve().parent
code = (D / "mains.js").read_text(encoding="utf-8")
BLOC = '<script id="labmains">\n' + code.strip() + "\n</script>"
ANCRE = "<script>if (window.THREE && !THREE.OrbitControls)"
INSTALL = ('if (window.LabMains) { runQueue = LabMains.install({ ST, TOOLS, L, runQueue, '
           'startPour: typeof startPour === "function" ? startPour : null, stopPour: typeof stopPour === "function" ? stopPour : null }); '
           'menuFor = LabMains.wrapMenu(menuFor); } /*labmains*/')

PAGES = ["index.html", "chimie-dosage-acide-base.html", "svt-exao-levures.html",
         "svt-sol-retention.html", "svt-sol-ph.html", "svt-sol-calcaire.html", "svt-sol-cah.html",
         "svt-sol-cations.html", "svt-sol-eau.html"]
QUEUES = ["svt-sol-tail.js", "svt-solchim-4.js", "svt-sol-eau-tail.js"]

# fins de ligne conservées telles quelles (LF pour les sources, CRLF pour les manips assemblées)
def lire(p): return open(p, encoding="utf-8", newline="").read()
def ecrire(p, s): open(p, "w", encoding="utf-8", newline="").write(s)

def brancher(src, nom):
    # retire l'ancienne ligne avec son saut de ligne (sans toucher à ce qui suit, ex. la fin « })(); » de la manip)
    src = re.sub(r"if \(window\.LabMains\) \{ runQueue.*?/\*labmains\*/(\r?\n)?", "", src)
    i = src.rfind("window.__lab = {")
    if i < 0: sys.exit(nom + " : window.__lab introuvable")
    j = src.index("\n", i)
    return src[:j + 1] + INSTALL + fin(src) + src[j + 1:]

def fin(src): return "\r\n" if "\r\n" in src else "\n"

for nom in PAGES:
    p = D / nom; src = lire(p); eol = fin(src); bloc = BLOC.replace("\n", eol)
    if '<script id="labmains">' in src:
        i = src.index('<script id="labmains">'); j = src.index("</script>", i) + len("</script>")
        src = src[:i] + bloc + src[j:]
    else:
        if src.count(ANCRE) != 1: sys.exit(nom + " : ancre des scripts three.js introuvable")
        i = src.index(ANCRE); j = src.index("</script>", i) + len("</script>")
        src = src[:j] + eol + bloc + src[j:]
    src = brancher(src, nom)
    ecrire(p, src); print("ok", nom)

for nom in QUEUES:
    p = D / nom; src = lire(p)
    ecrire(p, brancher(src, nom)); print("ok", nom)
