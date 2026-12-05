# Assemble svt-myogramme.html (SVT · 2ᵉ Bac PC BIOF : myogramme du muscle gastrocnémien de grenouille, ExAO, cours « Rôle du
# muscle strié squelettique dans la conversion de l'énergie ») : tête commune du moteur (CSS, HTML, briques 3D, salle) prise dans
# chimie-dosage-acide-base.html + queues svt-myogramme-tail.js (matériel, état, actions) et svt-myogramme-tail2.js (guide, écran, rendu, tableau, bilan, démo).
# Remplace l'ancienne version 2D du myogramme de labo-3-manips.html.
# La CSS du guide vertical et du tableau est reprise de build-svt-eau.py (comme build-svt-lombrics.py).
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


rep("<title>Dosage acide-base 2BAC</title>", "<title>Myogramme 2BAC</title>")
rep('<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Dosage</span></div>', '<div><b>Labo SVT</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Myogramme</span></div>')
rep('<button class="ib" id="btnPanel" type="button">Carnet</button>', '<button class="ib" id="btnTable" type="button">Mesures</button>\n  <button class="ib" id="btnPanel" type="button">Carnet</button>')
i = head.index('<div id="exao" hidden>'); j = head.index("</div></div></div>", i) + len("</div></div></div>")
head = head[:i] + '<div id="exao" hidden><div class="tc"><div class="th"><b>Tableau des mesures</b><span>Les réglages et les instants lus sur l\'écran s\'écrivent seuls · à toi de calculer et de nommer les tracés (2 chiffres après la virgule, puis Entrée)</span><button class="sb" id="closeExao" type="button">Masquer</button></div><div id="tbl"></div><div class="tf"><span>durée d\'une phase = t fin − t début</span><button class="sb p" id="exaoEval" type="button">Évaluer</button></div></div></div>' + head[j:]
i = head.index('<div id="overlay">'); j = head.index("</div>\n</div>", i) + len("</div>\n</div>")
head = head[:i] + '''<div id="overlay">
  <div class="card">
    <p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">SVT · 2ᵉ Bac PC · Rôle du muscle strié squelettique · ExAO</p>
    <h1>Myogramme du muscle gastrocnémien</h1>
    <p>Un muscle gastrocnémien de grenouille (préparation isolée) est fixé par l'os ; son tendon tire sur un capteur de force. Des électrodes reliées au stimulateur l'excitent ; l'ordinateur ExAO trace le <b>myogramme</b> F = f(t). Cherche le <b>seuil</b> et le <b>recrutement</b>, lis les phases d'une <b>secousse</b>, rapproche deux excitations (<b>fusion</b>), répète-les (<b>tétanos</b>), puis observe la <b>fatigue</b>.</p>
    <ul>
      <li>Clique sur un objet : s'il n'a qu'un usage, le geste se fait aussitôt ; sinon un menu te laisse choisir. Tout est permis, dans l'ordre que tu veux.</li>
      <li>Le tracé est ralenti pour que tu le voies se dessiner ; les instants affichés sont les vrais. Le dessèchement du muscle et la fatigue sont accélérés.</li>
      <li>Le guide à gauche conseille la prochaine étape ; le <b>Carnet</b> explique chaque geste ; <b>Mesures</b> rassemble tes relevés, tes calculs et tes observations.</li>
    </ul>
    <div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button><button class="btn ghost" id="startDemo" type="button">▶ Voir la démonstration</button></div>
  </div>
</div>''' + head[j:]
rep('"Soude : corrosif, gants"', '"Préparation biologique : garder humide"')
extra = ("#exao{width:min(560px,calc(100vw - 24px))}#tbl .sec{margin:6px 2px 2px;font-size:13px;color:var(--muted)}#tbl .sec b{color:var(--fg)}#tbl .chips{display:flex;flex-wrap:wrap;gap:4px;margin:2px 0 4px}#tbl .chips span{font-size:12px;background:rgba(255,255,255,.07);border:1px solid var(--line);border-radius:999px;padding:2px 8px}#tbl td.cq{min-width:150px}#tbl td.cq small{display:block;color:var(--muted)}.mt.st td small{display:block}.mt.st td.in input{width:76px}"
         "#tbl .cq select{max-width:240px;background:rgba(255,255,255,.06);border:1px dashed var(--accent);border-radius:8px;color:var(--fg);font:inherit;font-size:13px;padding:5px 7px;cursor:pointer}#tbl .cq select option{color:#111}"
         "@media (max-width:980px){#exao{width:min(520px,calc(100vw - 300px));min-width:330px}}"
         "@media (max-width:900px){#top{gap:6px}#top .ib{padding:5px 9px;font-size:12.5px}.labnav select{max-width:130px}#top>div:first-child b{font-size:14px}#top .sub{display:none}}@media (max-width:780px){#top>div:first-child{display:none}#top{gap:5px;padding-left:10px;padding-right:10px}}"
         "@media (max-height:440px){#instr,#demo{max-height:calc(100vh - 66px);padding:8px 10px;gap:3px;width:min(230px,calc(100vw - 28px))}#instr .t,#demo .t{font-size:13px;line-height:1.3}#demo .w{display:none}#instr .b,#demo .b{flex-direction:row;flex-wrap:wrap}#instr .b .sb,#demo .b .sb{width:auto;font-size:11.5px;padding:4px 7px}"
         "#exao .tc{max-height:calc(100vh - 66px);padding:6px 8px}#exao .th span{display:none}.mt.st{font-size:11.5px;margin:2px 0 4px}.mt.st td,.mt.st th{padding:3px 4px}#top{padding-top:6px;padding-bottom:6px}}\n")
rep("</style>", css_eau().replace("</style>", "") + extra + "</style>")
tail = open("svt-myogramme-tail.js", encoding="utf-8").read() + "\n" + open("svt-myogramme-tail2.js", encoding="utf-8").read()
out = head + tail + "\n})();\n</script>\n"
out = re.sub(r'<script id="labmains">.*?</script>\s*', "", out, flags=re.S)  # pas de mains
open("svt-myogramme.html", "w", encoding="utf-8").write(out)
print("ok", len(out.split("\n")), "lignes")
