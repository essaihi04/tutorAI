# Assemble svt-sol-lombrics.html (SVT · tronc commun : rôle de la faune du sol, action mécanique et action chimique des lombrics) :
# tête commune du moteur (CSS, HTML, briques 3D, salle) prise dans chimie-dosage-acide-base.html + queue svt-sol-lombrics-tail.js.
# La CSS du guide vertical, du tableau et de la bulle de zoom est reprise de build-svt-eau.py.
import ast
import re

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
            return ast.literal_eval(n.args[1])
    raise SystemExit("CSS de build-svt-eau.py introuvable")


rep("<title>Dosage acide-base 2BAC</title>", "<title>Rôle de la faune du sol</title>")
rep('<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Dosage</span></div>', '<div><b>Labo SVT</b> <span class="sub">· Tronc commun · BIOF · Facteurs édaphiques</span></div>')
rep('<button class="ib" id="btnPanel" type="button">Carnet</button>', '<button class="ib" id="btnZoom" type="button" title="Zoom : un lombric avale le sol et rejette ses turricules">🔍 Lombric</button>\n  <button class="ib" id="btnTable" type="button">Mesures</button>\n  <button class="ib" id="btnPanel" type="button">Carnet</button>')
i = head.index('<div id="exao" hidden>'); j = head.index("</div></div></div>", i) + len("</div></div></div>")
head = head[:i] + '<div id="exao" hidden><div class="tc"><div class="th"><b>Tableau des observations et des mesures</b><span>Choisis tes observations dans les listes · les teneurs s\'écrivent seules · à toi de calculer les rapports (2 chiffres après la virgule, puis Entrée)</span><button class="sb" id="closeExao" type="button">Masquer</button></div><div id="tbl"></div><div class="tf"><span>rapport = teneur dans les turricules ÷ teneur dans le sol</span><button class="sb p" id="exaoEval" type="button">Évaluer</button></div></div></div>' + head[j:]
i = head.index('<div id="overlay">'); j = head.index("</div>\n</div>", i) + len("</div>\n</div>")
head = head[:i] + '''<div id="overlay">
  <div class="card">
    <p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">SVT · Tronc commun · Les facteurs édaphiques</p>
    <h1>Rôle de la faune du sol : les lombrics</h1>
    <p><b>A. Action mécanique</b> : dans un aquarium, des couches de sols différents (sable, terreau, argile) et la litière en surface ; on y met une dizaine de lombrics, dans l'obscurité, sol humide. Un mois plus tard, que sont devenues les couches et la litière ?</p>
    <p><b>B. Action chimique</b> : les lombrics avalent le sol et rejettent des déjections, les <b>turricules</b>. On compare leur teneur en calcium, phosphore, azote et potassium à celle du sol prélevé à la même profondeur.</p>
    <ul>
      <li>Clique sur un objet : s'il n'a qu'un usage, le geste se fait aussitôt ; sinon un menu te laisse choisir. Tout est permis, dans l'ordre que tu veux.</li>
      <li>Le temps est accéléré : une semaine passe en un clic sur le calendrier. Le zoom 🔍 montre un lombric au travail.</li>
      <li>Le guide à gauche conseille la prochaine étape ; le <b>Carnet</b> explique chaque geste ; <b>Mesures</b> rassemble tes observations et tes calculs.</li>
    </ul>
    <div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button><button class="btn ghost" id="startDemo" type="button">▶ Voir la démonstration</button></div>
  </div>
</div>''' + head[j:]
rep('"Soude : corrosif, gants"', '"Sols et lombrics : se laver les mains"')
rep("</style>", css_eau().replace("</style>", "") + ".mt.st td.in select,#tbl .cq select{background:rgba(255,255,255,.06);border:1px dashed var(--accent);border-radius:8px;color:var(--fg);font:inherit;font-size:13.5px;padding:5px 7px;cursor:pointer}.mt.st td.in select option,#tbl .cq select option{color:#111}.mt.st th[colspan]{font-size:12.5px;color:var(--fg)}#zoom .bt{color:#e8b8a8}\n</style>")
tail = open("svt-sol-lombrics-tail.js", encoding="utf-8").read()
out = head + tail + "\n})();\n</script>\n"
out = re.sub(r'<script id="labmains">.*?</script>\s*', "", out, flags=re.S)  # pas de mains
open("svt-sol-lombrics.html", "w", encoding="utf-8").write(out)
print("ok", len(out.split("\n")), "lignes")
