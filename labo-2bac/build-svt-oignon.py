import re
# Assemble svt-oignon.html (1re Bac Sc. Ex. : turgescence et plasmolyse des cellules d'épiderme d'oignon violet, microscope optique) :
# tête commune du moteur (CSS, HTML, briques 3D, salle) prise dans chimie-dosage-acide-base.html + queue de la manip
# (svt-oignon-tail.js + svt-oignon-tail2.js). La CSS du guide vertical et du tableau des mesures est reprise de build-svt-eau.py.
import ast

src = open("chimie-dosage-acide-base.html", encoding="utf-8").read().split("\n")
cut = next(i for i, l in enumerate(src) if l.startswith("const BKR"))  # fin des briques communes
head = "\n".join(src[:cut]) + "\n"


def rep(a, b):
    global head
    assert head.count(a) == 1 or a == "</style>", (head.count(a), a[:70])
    head = head.replace(a, b, 1)


def css_eau():
    tree = ast.parse(open("build-svt-eau.py", encoding="utf-8").read())
    for n in ast.walk(tree):
        if isinstance(n, ast.Call) and getattr(n.func, "id", "") == "rep" and isinstance(n.args[0], ast.Constant) and n.args[0].value == "</style>":
            css = ast.literal_eval(n.args[1])
            return css[: css.index("#btnZoom.on")] + "</style>"
    raise SystemExit("CSS de build-svt-eau.py introuvable")


rep("<title>Dosage acide-base 2BAC</title>", "<title>Turgescence et plasmolyse 1BAC</title>")
rep('<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Dosage</span></div>', '<div><b>Labo SVT</b> <span class="sub">· 1ʳᵉ Bac Sc. Ex. · BIOF · Absorption de l\'eau</span></div>')
rep('<button class="ib" id="btnPanel" type="button">Carnet</button>', '<button class="ib" id="btnSpeed" type="button" title="Accélération du temps de l\'expérience (séjour des fragments dans les solutions)">⏩ ×10</button>\n  <button class="ib" id="btnTable" type="button">Mesures</button>\n  <button class="ib" id="btnPanel" type="button">Carnet</button>')
i = head.index('<div id="exao" hidden>'); j = head.index("</div></div></div>", i) + len("</div></div></div>")
head = head[:i] + '<div id="exao" hidden><div class="tc"><div class="th"><b>Tableau des observations</b><span>Les observations s\'écrivent seules · à toi de calculer G (clavier, puis Entrée) et de choisir ce que tu vois</span><button class="sb" id="closeExao" type="button">Masquer</button></div><div id="tbl"></div><div class="tf"><span>G = G(objectif) × G(oculaire)</span><button class="sb p" id="exaoEval" type="button">Évaluer</button></div></div></div>' + head[j:]
i = head.index('<div id="overlay">'); j = head.index("</div>\n</div>", i) + len("</div>\n</div>")
head = head[:i] + '''<div id="overlay">
  <div class="card">
    <p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">SVT · 1ʳᵉ Bac Sciences expérimentales · Absorption de l'eau chez les plantes</p>
    <h1>Turgescence et plasmolyse</h1>
    <p>Les cellules de l'épiderme d'une écaille d'oignon violet ont une vacuole colorée. Prélève deux fragments d'épiderme : l'un reste <b>3 min</b> dans NaCl à <b>2 g/L</b> (verre A), l'autre dans NaCl à <b>50 g/L</b> (verre B). Monte chacun entre lame et lamelle dans une goutte de la même solution, puis observe-les au <b>microscope</b> : au faible grossissement d'abord, puis au moyen et au fort grossissement.</p>
    <ul>
      <li>Clique sur un objet : s'il n'a qu'un usage, le geste se fait aussitôt ; sinon un menu te laisse choisir. Tout est permis, dans l'ordre que tu veux.</li>
      <li>Dans l'oculaire : change d'objectif (×4, ×10, ×40) et d'oculaire (×10, ×15), règle la netteté avec les vis macrométrique et micrométrique, la lumière et le diaphragme, et déplace la lame en faisant glisser l'image.</li>
      <li>Le temps est accéléré (⏩ en haut). Le guide à gauche conseille la prochaine étape ; le <b>Carnet</b> explique chaque geste ; <b>Mesures</b> rassemble tes observations.</li>
    </ul>
    <div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button><button class="btn ghost" id="startDemo" type="button">▶ Voir la démonstration</button></div>
  </div>
</div>''' + head[j:]
rep('"Ne jamais pipeter à la bouche"', '"Lames et lamelles : verre fragile"')
rep("</style>", css_eau())
tail = open("svt-oignon-tail.js", encoding="utf-8").read() + "\n" + open("svt-oignon-tail2.js", encoding="utf-8").read()
out = head + tail + "\n})();\n</script>\n"
out = re.sub(r'<script id="labmains">.*?</script>\s*', "", out, flags=re.S)  # pas de mains dans cette manip
open("svt-oignon.html", "w", encoding="utf-8").write(out)
print("ok", len(out.split("\n")), "lignes")
