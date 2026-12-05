import re
# Assemble svt-osmose.html (1re Bac SVT : la loi de l'osmose avec un osmomètre) : tête commune du moteur (CSS, HTML, briques 3D, salle)
# prise dans chimie-dosage-acide-base.html + queue de la manip (svt-osmose-tail.js + svt-osmose-tail2.js).
# La CSS du guide vertical et du tableau des mesures est reprise de build-svt-eau.py (sans le zoom microscopique), comme pour l'acétate de linalyle.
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


rep("<title>Dosage acide-base 2BAC</title>", "<title>La loi de l'osmose 1BAC SVT</title>")
rep('<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Dosage</span></div>', '<div><b>Labo SVT</b> <span class="sub">· 1ʳᵉ Bac Sc. exp. · BIOF · Absorption de l\'eau</span></div>')
rep('<button class="ib" id="btnPanel" type="button">Carnet</button>', '<button class="ib" id="btnSpeed" type="button" title="Accélération du temps de l\'expérience (après le repère h0)">⏩ ×30</button>\n  <button class="ib" id="btnTable" type="button">Mesures</button>\n  <button class="ib" id="btnPanel" type="button">Carnet</button>')
i = head.index('<div id="exao" hidden>'); j = head.index("</div></div></div>", i) + len("</div></div></div>")
head = head[:i] + '<div id="exao" hidden><div class="tc"><div class="th"><b>Tableau des mesures</b><span>Les hauteurs s\'écrivent seules toutes les 10 min · à toi de calculer et de répondre</span><button class="sb" id="closeExao" type="button">Masquer</button></div><div id="tbl"></div><div class="tf"><span>Po = n · R · T · C / M</span><button class="sb p" id="exaoEval" type="button">Évaluer</button></div></div></div>' + head[j:]
i = head.index('<div id="overlay">'); j = head.index("</div>\n</div>", i) + len("</div>\n</div>")
head = head[:i] + '''<div id="overlay">
  <div class="card">
    <p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">SVT · 1ʳᵉ Bac Sciences expérimentales · Absorption de l'eau et des sels minéraux</p>
    <h1>La loi de l'osmose : l'osmomètre</h1>
    <p>Un tube en entonnoir est fermé par une <b>membrane semi-perméable</b> et rempli d'une solution de <b>sulfate de cuivre</b> (bleue). On le plonge dans un bécher d'<b>eau distillée</b>, on repère le niveau de départ <b>h0</b>, puis on observe le niveau dans le tube pendant une heure. Que devient-il, et pourquoi ?</p>
    <ul>
      <li>Clique sur un objet : s'il n'a qu'un usage, le geste se fait aussitôt ; sinon un menu te laisse choisir. Tout est permis, dans l'ordre que tu veux, même les erreurs.</li>
      <li>Le temps de l'expérience est accéléré après le repère h0 (⏩ en haut) : une heure dure environ deux minutes.</li>
      <li>Le guide à gauche conseille la prochaine étape ; le <b>Carnet</b> explique chaque geste ; <b>Mesures</b> rassemble les hauteurs, tes calculs et les questions.</li>
    </ul>
    <div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button><button class="btn ghost" id="startDemo" type="button">▶ Voir la démonstration</button></div>
  </div>
</div>''' + head[j:]
rep('"Ne jamais pipeter à la bouche"', '"Sulfate de cuivre : gants, bidon"')
rep("</style>", css_eau())
tail = open("svt-osmose-tail.js", encoding="utf-8").read() + "\n" + open("svt-osmose-tail2.js", encoding="utf-8").read()
out = head + tail + "\n})();\n</script>\n"
out = re.sub(r'<script id="labmains">.*?</script>\s*', "", out, flags=re.S)  # pas de mains dans cette manip
open("svt-osmose.html", "w", encoding="utf-8").write(out)
print("ok", len(out.split("\n")), "lignes")
