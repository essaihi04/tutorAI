# Assemble svt-mitose.html (SVT · 2ᵉ Bac PC BIOF : observation de la mitose dans l'extrémité des racines d'oignon,
# cours « Notion de l'information génétique », cadre NIG3 / NIG4) :
# tête commune du moteur (CSS, HTML, briques 3D, salle) prise dans chimie-dosage-acide-base.html + queue svt-mitose-tail.js
# + svt-mitose-tail2.js. La CSS du guide vertical et du tableau est reprise de build-svt-eau.py (comme build-physique-rc.py).
# Usage (depuis labo-2bac/) : python3 -I build-svt-mitose.py
import ast
import os
import re

os.chdir(os.path.dirname(os.path.abspath(__file__)))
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
            return css[: css.index("#btnZoom.on")] + "</style>" if "#btnZoom.on" in css else css
    raise SystemExit("CSS de build-svt-eau.py introuvable")


rep("<title>Dosage acide-base 2BAC</title>", "<title>Observation de la mitose 2BAC</title>")
rep('<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Dosage</span></div>', '<div><b>Labo SVT</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Information génétique</span></div>')
rep('<button class="ib" id="btnPanel" type="button">Carnet</button>', '<button class="ib" id="btnSpeed" type="button" title="Accélération du temps de l\'expérience (fixation, hydrolyse, coloration)">⏩ ×30</button>\n  <button class="ib" id="btnTable" type="button">Mesures</button>\n  <button class="ib" id="btnPanel" type="button">Carnet</button>')
i = head.index('<div id="exao" hidden>'); j = head.index("</div></div></div>", i) + len("</div></div></div>")
head = head[:i] + '<div id="exao" hidden><div class="tc"><div class="th"><b>Tableau du comptage</b><span>Les effectifs s\'écrivent seuls d\'après tes classements · à toi de calculer (clique dans une case, 2 chiffres après la virgule, puis Entrée)</span><button class="sb" id="closeExao" type="button">Masquer</button></div><div id="tbl"></div><div class="tf"><span>% = effectif / N × 100 · durée = %/100 × durée du cycle</span><button class="sb p" id="exaoEval" type="button">Évaluer</button></div></div></div>' + head[j:]
i = head.index('<div id="overlay">'); j = head.index("</div>\n</div>", i) + len("</div>\n</div>")
head = head[:i] + '''<div id="overlay">
  <div class="card">
    <p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">SVT · 2ᵉ Bac PC · Notion de l'information génétique</p>
    <h1>Observation de la mitose</h1>
    <p>Dans l'<b>extrémité des racines</b> d'un oignon germé, des cellules se divisent sans arrêt par <b>mitose</b>. Coupe l'extrémité de trois racines, fixe-les, hydrolyse-les dans <b>HCl à 60 °C</b>, colore-les à l'<b>orcéine acétique</b>, puis écrase-en une entre lame et lamelle. Au microscope, trouve la zone où les cellules se divisent, classe les cellules (<b>interphase, prophase, métaphase, anaphase, télophase</b>) et compte-les.</p>
    <p>L'<b>indice mitotique</b> (IM) est la proportion de cellules en mitose parmi les cellules comptées : IM = (P + M + A + T) / N × 100. Durée du cycle cellulaire de ces cellules : <b>20 h</b> (donnée).</p>
    <ul>
      <li>Clique sur un objet : s'il n'a qu'un usage, le geste se fait aussitôt ; sinon un menu te laisse choisir. Tout est permis, dans l'ordre que tu veux.</li>
      <li>Dans l'oculaire : objectifs ×4, ×10, ×40, vis macrométrique et micrométrique ; fais glisser l'image pour déplacer la lame ; au ×40, clique une cellule du cadre de comptage pour choisir sa phase.</li>
      <li>Le temps est accéléré (⏩ en haut). Le guide à gauche conseille la prochaine étape ; le <b>Carnet</b> explique chaque geste ; <b>Mesures</b> rassemble ton comptage et tes calculs.</li>
    </ul>
    <div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button><button class="btn ghost" id="startDemo" type="button">▶ Voir la démonstration</button></div>
  </div>
</div>''' + head[j:]
rep('"Soude : corrosif, gants"', '"HCl : corrosif, gants et lunettes"')
extra = ("#exao{width:min(520px,calc(100vw - 24px))}.mt.st td small{display:block}.mt.st td.in input{width:76px}.mt.st td b small{display:block;font-weight:400;font-size:11px;color:var(--muted);font-family:var(--f-mono)}"
         "#tbl .cq select,.mt.st td.in select{background:rgba(255,255,255,.06);border:1px dashed var(--accent);border-radius:8px;color:var(--fg);font:inherit;font-size:13px;padding:5px 7px;cursor:pointer;max-width:240px}#tbl select option{color:#111}"
         "@media (max-width:980px){#exao{width:min(480px,calc(100vw - 280px));min-width:330px}}"
         "@media (max-width:900px){#top{gap:6px}#top .ib{padding:5px 9px;font-size:12.5px}.labnav select{max-width:130px}#top>div:first-child b{font-size:14px}#top .sub{display:none}}@media (max-width:780px){#top>div:first-child{display:none}#top{gap:5px;padding-left:10px;padding-right:10px}}"
         "@media (max-height:440px){#instr,#demo{max-height:calc(100vh - 66px);padding:8px 10px;gap:3px;width:min(230px,calc(100vw - 28px))}#instr .t,#demo .t{font-size:13px;line-height:1.3}#demo .w{display:none}#instr .b,#demo .b{flex-direction:row;flex-wrap:wrap}#instr .b .sb,#demo .b .sb{width:auto;font-size:11.5px;padding:4px 7px}"
         "#exao .tc{max-height:calc(100vh - 66px);padding:6px 8px}#exao .th span{display:none}.mt.st{font-size:11.5px;margin:2px 0 4px}.mt.st td,.mt.st th{padding:3px 4px}#top{padding-top:6px;padding-bottom:6px}}\n")
rep("</style>", css_eau().replace("</style>", "") + extra + "</style>")
tail = open("svt-mitose-tail.js", encoding="utf-8").read() + "\n" + open("svt-mitose-tail2.js", encoding="utf-8").read()
out = head + tail + "\n})();\n</script>\n"
out = re.sub(r'<script id="labmains">.*?</script>\s*', "", out, flags=re.S)  # pas de mains
open("svt-mitose.html", "w", encoding="utf-8").write(out)
print("ok", len(out.split("\n")), "lignes")
