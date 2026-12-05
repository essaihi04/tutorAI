# Assemble chimie-equilibre.html (2ᵉ Bac PC BIOF · transformations dans les deux sens, état d'équilibre :
# avancement final et constante d'équilibre de l'acide éthanoïque par pH-métrie) : tête commune du moteur (CSS, HTML,
# briques 3D, salle) prise dans chimie-dosage-acide-base.html (coupée à « const BKR »), + chimie-equilibre-tail.js
# + chimie-equilibre-tail2.js. La CSS du guide vertical et du tableau ancré en haut à droite est reprise de build-svt-eau.py
# (comme build-chimie-cinetique.py).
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


rep("<title>Dosage acide-base 2BAC</title>", "<title>Avancement final et constante d'équilibre 2BAC</title>")
rep('<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Dosage</span></div>', '<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · État d\'équilibre</span></div>')
rep('<button class="ib" id="btnPanel" type="button">Carnet</button>', '<button class="ib" id="btnTable" type="button">Mesures</button>\n  <button class="ib" id="btnPanel" type="button">Carnet</button>')
i = head.index('<div id="exao" hidden>'); j = head.index("</div></div></div>", i) + len("</div></div></div>")
head = head[:i] + '<div id="exao" hidden><div class="tc"><div class="th"><b>Mesures : pH des solutions d\'acide éthanoïque</b><span>le pH s\'écrit quand tu le notes · à toi de calculer (2 chiffres après la virgule, puis Entrée)</span><button class="sb" id="closeExao" type="button">Masquer</button></div><div id="tbl"></div><div class="tf"><span>τ = x_f/x_max = [H₃O⁺]éq/C · Qr,éq = [H₃O⁺]éq²/(C − [H₃O⁺]éq)</span><button class="sb p" id="exaoEval" type="button">Évaluer</button></div></div></div>' + head[j:]
i = head.index('<div id="overlay">'); j = head.index("</div>\n</div>", i) + len("</div>\n</div>")
head = head[:i] + '''<div id="overlay">
  <div class="card">
    <p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Chimie · Transformations dans les deux sens · État d'équilibre</p>
    <h1>Avancement final et constante d'équilibre</h1>
    <p>L'acide éthanoïque réagit avec l'eau : CH₃COOH(aq) + H₂O(l) ⇌ CH₃COO⁻(aq) + H₃O⁺(aq). On mesure au <b>pH-mètre</b> le pH de trois solutions de concentrations différentes : S0 (solution mère, C₀ = 1,00·10⁻² mol/L), S1 et S2 préparées par <b>dilution</b>.</p>
    <p>Étalonne le pH-mètre (tampons pH 7,00 et pH 4,00), prépare S1 (fiole de 50 mL) et S2 (fiole de 100 mL) avec 10,0 mL de S0, mesure les pH en rinçant l'électrode, puis calcule [H₃O⁺]éq, x_f, x_max, le taux d'avancement final τ et Qr,éq.</p>
    <ul>
      <li>Clique sur un objet : s'il n'a qu'un usage, le geste se fait aussitôt ; sinon un menu te laisse choisir. Tout est permis, dans l'ordre que tu veux.</li>
      <li>Le guide à gauche conseille la prochaine étape ; le <b>Carnet</b> explique chaque geste ; <b>Mesures</b> rassemble le tableau des pH et tes calculs.</li>
    </ul>
    <div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button><button class="btn ghost" id="startDemo" type="button">▶ Voir la démonstration</button></div>
  </div>
</div>''' + head[j:]
rep('"Soude : corrosif, gants"', '"Acides : lunettes, gants"')
CSS = (
    "#exao{width:min(600px,calc(100vw - 330px))}"
    "#tbl .mt.eq td,#tbl .mt.eq th{text-align:center}#tbl .mt.eq2{margin-top:6px}#exao .mt.st td.c,#exao .mt.st th.c{color:var(--accent)}"
    ".mt.st td.in input{width:64px}"
    "#tbl .cq{margin:4px 2px;font-size:13px}#tbl .cq select{background:rgba(255,255,255,.06);border:1px dashed var(--accent);border-radius:8px;color:var(--fg);font:inherit;font-size:13px;padding:4px 6px;cursor:pointer}#tbl .cq select option{color:#111}"
    "@media (max-height:520px) and (min-width:641px){#instr,#demo{width:210px;padding:8px 10px;gap:4px;max-height:calc(100vh - 126px);overflow:auto}#instr .t,#demo .t{font-size:13px;line-height:1.3}#instr .v{font-size:17px}#demo .w{font-size:12px}#instr .b .sb,#demo .b .sb{padding:3px 8px;font-size:12px}"
    "#exao{right:6px;width:min(470px,calc(100vw - 236px))}#demo .w{max-height:64px;overflow:auto}body #legBtn,body #legBtn.off{top:auto;bottom:8px;left:8px;right:auto;transform:none}#exao .tc{max-height:calc(100vh - 66px);padding:6px 8px}#exao .th span{display:none}.mt.st{font-size:11.5px}.mt.st td,.mt.st th{padding:2px 3px}.mt.st td.in input{width:50px;font-size:12px;padding:2px 3px}.mt.st td.in button{padding:1px 4px}.mt.st td small{font-size:9.5px}#exao .tf{display:none}#tbl .cq{font-size:12px;margin:2px}}"
    "@media (max-width:900px){#top{gap:6px;padding-left:8px;padding-right:8px}#top>div:first-child{display:none}#top .ib{padding:5px 9px;font-size:12.5px}.labnav select{max-width:170px!important;font-size:12.5px}}"
    "@media (max-width:640px){#exao{width:calc(100vw - 16px)}}\n</style>"
)
rep("</style>", css_eau().replace("</style>", "") + CSS)
tail = open("chimie-equilibre-tail.js", encoding="utf-8").read() + open("chimie-equilibre-tail2.js", encoding="utf-8").read()
out = head + tail + "\n})();\n</script>\n"
out = re.sub(r'<script id="labmains">.*?</script>\s*', "", out, flags=re.S)  # pas de mains
open("chimie-equilibre.html", "w", encoding="utf-8").write(out)
print("ok", len(out.split("\n")), "lignes")
