import re
# Assemble chimie-savon.html (synthèse d'un savon à reflux + contrôle par CCM) : tête commune du moteur (CSS, HTML,
# briques 3D, salle, mains) prise dans chimie-dosage-acide-base.html + queue de la manip (chimie-savon-tail.js + chimie-savon-tail2.js).
# La CSS du guide vertical et du tableau des mesures est reprise de build-svt-eau.py (sans le zoom microscopique).
import ast

src = open("chimie-dosage-acide-base.html", encoding="utf-8").read().split("\n")
cut = next(i for i, l in enumerate(src) if l.startswith("const BKR"))  # fin des briques communes
head = "\n".join(src[:cut]) + "\n"


def rep(a, b):
    global head
    assert head.count(a) == 1 or a == "</style>", (head.count(a), a[:70])
    head = head.replace(a, b, 1)  # </style> : la 1re balise (le menu de navigation a la sienne)


def css_eau():
    tree = ast.parse(open("build-svt-eau.py", encoding="utf-8").read())
    for n in ast.walk(tree):
        if isinstance(n, ast.Call) and getattr(n.func, "id", "") == "rep" and isinstance(n.args[0], ast.Constant) and n.args[0].value == "</style>":
            css = ast.literal_eval(n.args[1])
            return css[: css.index("#btnZoom.on")] + "</style>"
    raise SystemExit("CSS de build-svt-eau.py introuvable")


rep("<title>Dosage acide-base 2BAC</title>", "<title>Synthèse d'un savon 2BAC</title>")
rep('<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Dosage</span></div>', '<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Synthèse des espèces chimiques</span></div>')
rep('<button class="ib" id="btnPanel" type="button">Carnet</button>', '<button class="ib" id="btnSpeed" type="button" title="Accélération du temps de l\'expérience (chauffage, refroidissement, élution)">⏩ ×30</button>\n  <button class="ib" id="btnTable" type="button">Mesures</button>\n  <button class="ib" id="btnPanel" type="button">Carnet</button>')
i = head.index('<div id="exao" hidden>'); j = head.index("</div></div></div>", i) + len("</div></div></div>")
head = head[:i] + '<div id="exao" hidden><div class="tc"><div class="th"><b>Tableau des mesures</b><span>Les masses et la CCM s\'écrivent seules · à toi de calculer (clique dans une case, écris au clavier, puis Entrée)</span><button class="sb" id="closeExao" type="button">Masquer</button></div><div id="tbl"></div><div class="tf"><span>n = m / 884 · m_max = 3·n·304 · r = m / m_max · Rf = h / h_f</span><button class="sb p" id="exaoEval" type="button">Évaluer</button></div></div></div>' + head[j:]
i = head.index('<div id="overlay">'); j = head.index("</div>\n</div>", i) + len("</div>\n</div>")
head = head[:i] + '''<div id="overlay">
  <div class="card">
    <p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Chimie · Synthèse des espèces chimiques</p>
    <h1>Synthèse d'un savon par chauffage à reflux</h1>
    <p>Saponification de l'huile d'olive (oléine) par la soude, dans l'éthanol, à reflux : ≈ 10 g d'huile, 20 mL de soude à 10 mol/L, 20 mL d'éthanol, pierre ponce, 30 min d'ébullition douce. Puis relargage dans l'eau salée saturée, filtration sur Büchner, lavage, séchage, pesée et <b>rendement</b>. On contrôle enfin la pureté du savon par <b>CCM</b>.</p>
    <ul>
      <li>Clique sur un objet : s'il n'a qu'un usage, le geste se fait aussitôt ; sinon un menu te laisse choisir. Tout est permis, dans l'ordre que tu veux.</li>
      <li>Le temps de l'expérience est accéléré (⏩ en haut) : 30 min de reflux durent environ une minute.</li>
      <li>Le guide à gauche conseille la prochaine étape ; le <b>Carnet</b> explique chaque geste ; <b>Mesures</b> rassemble tes pesées et la CCM.</li>
    </ul>
    <div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button><button class="btn ghost" id="startDemo" type="button">▶ Voir la démonstration</button></div>
  </div>
</div>''' + head[j:]
rep('"Ne jamais pipeter à la bouche"', '"Éthanol inflammable : pas de flamme"')
rep("</style>", css_eau())
tail = open("chimie-savon-tail.js", encoding="utf-8").read() + "\n" + open("chimie-savon-tail2.js", encoding="utf-8").read()
out = head + tail + "\n})();\n</script>\n"
out = re.sub(r'<script id="labmains">.*?</script>\s*', "", out, flags=re.S)  # pas de mains dans cette manip
open("chimie-savon.html", "w", encoding="utf-8").write(out)
print("ok", len(out.split("\n")), "lignes")
