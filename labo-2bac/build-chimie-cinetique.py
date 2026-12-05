# Assemble chimie-cinetique.html (2ᵉ Bac PC BIOF · suivi temporel d'une transformation par conductimétrie :
# hydrolyse du 2-chloro-2-méthylpropane) : tête commune du moteur (CSS, HTML, briques 3D, salle) prise dans
# chimie-dosage-acide-base.html (coupée à « const BKR »), + la queue chimie-cinetique-tail.js.
# La CSS du guide vertical, du tableau ancré en haut à droite est reprise de build-svt-eau.py (comme build-svt-lombrics.py).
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


rep("<title>Dosage acide-base 2BAC</title>", "<title>Suivi cinétique par conductimétrie 2BAC</title>")
rep('<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Dosage</span></div>', '<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Suivi temporel</span></div>')
rep('<button class="ib" id="btnPanel" type="button">Carnet</button>', '<button class="ib" id="btnAcc" type="button" title="Temps de l\'expérience accéléré (jamais pendant un geste)">⏩ ×1</button>\n  <button class="ib" id="btnTable" type="button">Mesures</button>\n  <button class="ib" id="btnPanel" type="button">Carnet</button>')
i = head.index('<div id="exao" hidden>'); j = head.index("</div></div></div>", i) + len("</div></div></div>")
head = head[:i] + '<div id="exao" hidden><div class="tc"><div class="th"><b>Mesures : σ(t)</b><span>t et σ s\'écrivent seuls · à toi de calculer (2 chiffres après la virgule, puis Entrée)</span><button class="sb" id="closeExao" type="button">Masquer</button></div><div id="tbl"></div><div class="tf"><span>x = x_max·σ/σ_f · t₁/₂ : σ = σ_f/2</span><button class="sb p" id="exaoEval" type="button">Évaluer</button></div></div></div>' + head[j:]
i = head.index('<div id="overlay">'); j = head.index("</div>\n</div>", i) + len("</div>\n</div>")
head = head[:i] + '''<div id="overlay">
  <div class="card">
    <p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Chimie · Suivi temporel d'une transformation, vitesse de réaction</p>
    <h1>Suivi cinétique par conductimétrie</h1>
    <p>On suit l'<b>hydrolyse du 2-chloro-2-méthylpropane</b> dans un mélange eau-acétone à 25 °C : (CH₃)₃C–Cl + 2 H₂O → (CH₃)₃C–OH + H₃O⁺ + Cl⁻. Les ions formés rendent la solution conductrice : σ(t) = σ_f·x(t)/x_max.</p>
    <p>Étalonne le conductimètre, verse 50,0 mL de mélange et 1,00 mL de RCl, déclenche le chronomètre ; σ s'écrit seule dans le tableau. Calcule ensuite x/x_max, x_max, x et le temps de demi-réaction t₁/₂.</p>
    <ul>
      <li>Clique sur un objet : s'il n'a qu'un usage, le geste se fait aussitôt ; sinon un menu te laisse choisir. Tout est permis, dans l'ordre que tu veux.</li>
      <li>Le temps de l'expérience peut être accéléré (⏩ en haut), jamais pendant un geste.</li>
      <li>Le guide à gauche conseille la prochaine étape ; le <b>Carnet</b> explique chaque geste ; <b>Mesures</b> rassemble le tableau et la courbe σ(t).</li>
    </ul>
    <div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button><button class="btn ghost" id="startDemo" type="button">▶ Voir la démonstration</button></div>
  </div>
</div>''' + head[j:]
rep('"Soude : corrosif, gants"', '"Acétone, RCl : inflammables"')
CSS = (
    "#btnAcc.on{border-color:var(--accent);color:var(--accent)}"
    "#exao{width:min(560px,calc(100vw - 330px))}#exao .tw{display:flex;gap:10px;align-items:flex-start}#exao .tw>table{flex:0 0 auto;width:auto}#exao .tg{flex:1;min-width:0}"
    "#grC{display:block;width:100%;height:auto;border-radius:8px;margin:4px 0 2px}#exao .mt.st td.c{color:var(--accent)}"
    "#tbl .cq{margin:4px 2px;font-size:13px}#tbl .cq select{background:rgba(255,255,255,.06);border:1px dashed var(--accent);border-radius:8px;color:var(--fg);font:inherit;font-size:13px;padding:4px 6px;cursor:pointer}#tbl .cq select option{color:#111}"
    "@media (max-height:520px) and (min-width:641px){#instr,#demo{width:210px;padding:8px 10px;gap:4px;max-height:calc(100vh - 70px)}#instr .t,#demo .t{font-size:13px;line-height:1.3}#instr .v{font-size:17px}#demo .w{font-size:12px}#instr .b .sb,#demo .b .sb{padding:3px 8px;font-size:12px}"
    "#exao{right:6px;width:min(460px,calc(100vw - 262px))}#grC{max-width:300px}#demo .w{max-height:64px;overflow:auto}body #legBtn,body #legBtn.off{top:auto;bottom:8px;left:8px;right:auto;transform:none}#exao .tc{max-height:calc(100vh - 66px);padding:6px 8px}#exao .th span{display:none}.mt.st{font-size:12px}.mt.st td{padding:2px 4px}.mt.st td.in input{width:62px;font-size:12.5px;padding:2px 4px}#exao .tf{display:none}}"
    "@media (max-width:900px){#top{gap:6px;padding-left:8px;padding-right:8px}#top>div:first-child{display:none}#top .ib{padding:5px 9px;font-size:12.5px}.labnav select{max-width:170px!important;font-size:12.5px}}"
    "@media (max-width:640px){#exao .tw{flex-direction:column}#exao{width:calc(100vw - 16px)}}\n</style>"
)
rep("</style>", css_eau().replace("</style>", "") + CSS)
tail = open("chimie-cinetique-tail.js", encoding="utf-8").read()
out = head + tail + "\n})();\n</script>\n"
out = re.sub(r'<script id="labmains">.*?</script>\s*', "", out, flags=re.S)  # pas de mains
open("chimie-cinetique.html", "w", encoding="utf-8").write(out)
print("ok", len(out.split("\n")), "lignes")
