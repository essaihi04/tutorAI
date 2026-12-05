import re
# Assemble chimie-linalyle.html (tronc commun : synthèse de l'acétate de linalyle à reflux, lavages à l'ampoule à décanter, filtration) : tête commune du moteur (CSS, HTML,
# briques 3D, salle, mains) prise dans chimie-dosage-acide-base.html + queue de la manip (chimie-linalyle-tail.js + chimie-linalyle-tail2.js).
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


rep("<title>Dosage acide-base 2BAC</title>", "<title>Synthèse de l'acétate de linalyle TC</title>")
rep('<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Dosage</span></div>', '<div><b>Labo Chimie</b> <span class="sub">· Tronc commun · Synthèse des espèces chimiques</span></div>')
rep('<button class="ib" id="btnPanel" type="button">Carnet</button>', '<button class="ib" id="btnSpeed" type="button" title="Accélération du temps de l\'expérience (chauffage, refroidissement, décantation)">⏩ ×30</button>\n  <button class="ib" id="btnTable" type="button">Mesures</button>\n  <button class="ib" id="btnPanel" type="button">Carnet</button>')
i = head.index('<div id="exao" hidden>'); j = head.index("</div></div></div>", i) + len("</div></div></div>")
head = head[:i] + '<div id="exao" hidden><div class="tc"><div class="th"><b>Tableau des mesures</b><span>Les volumes s\'écrivent seuls · à toi de répondre aux questions (choisis dans la liste)</span><button class="sb" id="closeExao" type="button">Masquer</button></div><div id="tbl"></div><div class="tf"><span>C₁₀H₁₈O + C₄H₆O₃ → C₁₂H₂₀O₂ + C₂H₄O₂</span><button class="sb p" id="exaoEval" type="button">Évaluer</button></div></div></div>' + head[j:]
i = head.index('<div id="overlay">'); j = head.index("</div>\n</div>", i) + len("</div>\n</div>")
head = head[:i] + '''<div id="overlay">
  <div class="card">
    <p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Chimie · Tronc commun · Synthèse des espèces chimiques</p>
    <h1>Synthèse de l'acétate de linalyle</h1>
    <p>L'acétate de linalyle, constituant principal de l'huile essentielle de lavande, se synthétise au laboratoire. <b>Étape 1</b> : 10 mL d'anhydride acétique + 5 mL de linalol dans un ballon, chauffage à reflux (réfrigérant à boules, eau froide) pour accélérer la réaction. <b>Étape 2</b> : on ajoute de l'eau distillée au mélange, décantation ; on ajoute à la phase organique une solution d'hydrogénocarbonate de sodium pour neutraliser l'acide acétique, nouvelle décantation, puis filtration.</p>
    <ul>
      <li>Clique sur un objet : s'il n'a qu'un usage, le geste se fait aussitôt ; sinon un menu te laisse choisir. Tout est permis, dans l'ordre que tu veux.</li>
      <li>Le temps de l'expérience est accéléré (⏩ en haut) : 30 min de reflux durent environ une minute.</li>
      <li>Le guide à gauche conseille la prochaine étape ; le <b>Carnet</b> explique chaque geste ; <b>Mesures</b> rassemble tes volumes et les questions.</li>
    </ul>
    <div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button><button class="btn ghost" id="startDemo" type="button">▶ Voir la démonstration</button></div>
  </div>
</div>''' + head[j:]
rep('"Ne jamais pipeter à la bouche"', '"Anhydride acétique : gants et lunettes"')
rep("</style>", css_eau())
tail = open("chimie-linalyle-tail.js", encoding="utf-8").read() + "\n" + open("chimie-linalyle-tail2.js", encoding="utf-8").read()
out = head + tail + "\n})();\n</script>\n"
out = re.sub(r'<script id="labmains">.*?</script>\s*', "", out, flags=re.S)  # pas de mains dans cette manip
open("chimie-linalyle.html", "w", encoding="utf-8").write(out)
print("ok", len(out.split("\n")), "lignes")
