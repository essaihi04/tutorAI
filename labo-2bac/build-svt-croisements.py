# Assemble svt-croisements.html (SVT · 2ᵉ Bac PC BIOF : croisements de drosophiles, monohybridisme, dihybridisme, hérédité liée au sexe) :
# tête commune du moteur (CSS, HTML, briques 3D, salle) prise dans chimie-dosage-acide-base.html + queue de la manip
# (svt-croisements-tail.js + svt-croisements-tail2.js). CSS du guide vertical et du tableau reprise de build-svt-eau.py (comme build-physique-rc.py).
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


rep("<title>Dosage acide-base 2BAC</title>", "<title>Croisements de drosophiles 2BAC</title>")
rep('<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Dosage</span></div>', '<div><b>Labo SVT</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Génétique</span></div>')
rep('<button class="ib" id="btnPanel" type="button">Carnet</button>', '<button class="ib" id="btnTable" type="button">Mesures</button>\n  <button class="ib" id="btnPanel" type="button">Carnet</button>')
i = head.index('<div id="exao" hidden>'); j = head.index("</div></div></div>", i) + len("</div></div></div>")
head = head[:i] + '<div id="exao" hidden><div class="tc"><div class="th"><b>Tableau des comptages</b><span>Les effectifs s\'écrivent seuls (compteur) · à toi de calculer les proportions (2 chiffres après la virgule, puis Entrée), de choisir l\'interprétation et de compléter l\'échiquier</span><button class="sb" id="closeExao" type="button">Masquer</button></div><div id="tbl"></div><div class="tf"><span>proportion = effectif ÷ effectif total</span><button class="sb p" id="exaoEval" type="button">Évaluer</button></div></div></div>' + head[j:]
i = head.index('<div id="overlay">'); j = head.index("</div>\n</div>", i) + len("</div>\n</div>")
head = head[:i] + '''<div id="overlay">
  <div class="card">
    <p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">SVT · 2ᵉ Bac PC · Lois statistiques de la transmission des caractères héréditaires</p>
    <h1>Croisements de drosophiles</h1>
    <p>Des <b>lignées pures</b> de drosophiles : sauvage (ailes longues, corps gris, yeux rouges), vg (ailes vestigiales), vg eb (ailes vestigiales, corps ebony) et w (yeux blancs, gène porté par le chromosome X). Croise-les dans des flacons d'élevage, endors les descendants à l'éther, trie-les sous la loupe et compte-les : <b>monohybridisme</b> (F1, F2, croisement-test), <b>dihybridisme</b> et <b>hérédité liée au sexe</b> (croisements réciproques).</p>
    <ul>
      <li>Clique sur un objet : s'il n'a qu'un usage, le geste se fait aussitôt ; sinon un menu te laisse choisir. Tout est permis, dans l'ordre que tu veux.</li>
      <li>Le temps est accéléré : le <b>calendrier</b> avance de plusieurs jours en quelques secondes (cycle de 10 jours à 25 °C).</li>
      <li>Le guide à gauche conseille la prochaine étape ; le <b>Carnet</b> explique chaque geste ; <b>Mesures</b> rassemble tes comptages, tes calculs et les échiquiers.</li>
    </ul>
    <div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button><button class="btn ghost" id="startDemo" type="button">▶ Voir la démonstration</button></div>
  </div>
</div>''' + head[j:]
rep('"Soude : corrosif, gants"', '"Éther : très inflammable"')
extra = ("#exao{width:min(560px,calc(100vw - 24px))}.mt.st td small{display:block}.mt.st td.in input{width:92px}"
         "#tbl .cq select,#tbl .ech select{background:rgba(255,255,255,.06);border:1px dashed var(--accent);border-radius:8px;color:var(--fg);font:inherit;font-size:13px;padding:4px 6px;cursor:pointer;max-width:100%}#tbl select option{color:#111}"
         "#tbl .fb{border:1px solid var(--line);border-radius:10px;padding:6px 8px;margin:6px 0 10px}#tbl .fh{font-size:13.5px}#tbl .fh small{display:block;color:var(--muted);font-size:12px}#tbl .cq{margin:2px 2px 4px;font-size:13px}"
         "#tbl .ech{font-size:13px;margin-top:4px;display:flex;flex-direction:column;gap:4px}#tbl .ech small{color:var(--muted);font-size:11.5px}#tbl .ech .sb{align-self:flex-start}"
         ".eg{border-collapse:collapse;font-size:12px;font-family:var(--f-mono);margin:2px 0}.eg th,.eg td{border:1px solid var(--line);padding:4px 6px;text-align:center}.eg th{color:var(--accent)}.eg small{display:block;color:var(--muted);font-family:var(--f-body)}"
         "#loupeV{position:fixed;left:50%;transform:translateX(-30%);bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:5;background:var(--glass);border:1px solid var(--line);border-top:3px solid #6fb3ff;border-radius:16px;padding:6px 10px 8px;backdrop-filter:blur(10px);box-shadow:0 12px 30px rgba(0,0,0,.4);pointer-events:none}"
         "#loupeV .bh{font-size:11.5px;color:var(--muted);font-weight:700;letter-spacing:.06em;text-transform:uppercase}#loupeV canvas{display:block;width:min(300px,30vw,calc(100vh - 200px));height:auto;aspect-ratio:1/1;margin:4px auto}#loupeV .bd{font-size:12.5px;color:var(--fg);max-width:300px}"
         "@media (max-width:980px){#exao{width:min(520px,calc(100vw - 300px));min-width:330px}}"
         "@media (max-width:900px){#top{gap:6px}#top .ib{padding:5px 9px;font-size:12.5px}.labnav select{max-width:130px}#top>div:first-child b{font-size:14px}#top .sub{display:none}}@media (max-width:780px){#top>div:first-child{display:none}#top{gap:5px;padding-left:10px;padding-right:10px}}"
         "@media (max-height:440px){#instr,#demo{max-height:calc(100vh - 66px);padding:8px 10px;gap:3px;width:min(230px,calc(100vw - 28px))}#instr .t,#demo .t{font-size:13px;line-height:1.3}#demo .w{display:none}#instr .b,#demo .b{flex-direction:row;flex-wrap:wrap}#instr .b .sb,#demo .b .sb{width:auto;font-size:11.5px;padding:4px 7px}"
         "#exao .tc{max-height:calc(100vh - 66px);padding:6px 8px}#exao .th span{display:none}.mt.st{font-size:11.5px;margin:2px 0 4px}.mt.st td,.mt.st th{padding:3px 4px}#top{padding-top:6px;padding-bottom:6px}"
         "#loupeV{padding:3px 6px 4px;transform:none;left:auto;right:10px}#loupeV .bh{display:none}#loupeV canvas{width:min(200px,calc(100vh - 150px))}#loupeV .bd{font-size:11px;max-width:200px}}\n")
rep("</style>", css_eau().replace("</style>", "") + extra + "</style>")
tail = open("svt-croisements-tail.js", encoding="utf-8").read() + "\n" + open("svt-croisements-tail2.js", encoding="utf-8").read()
out = head + tail + "\n})();\n</script>\n"
out = re.sub(r'<script id="labmains">.*?</script>\s*', "", out, flags=re.S)  # pas de mains
open("svt-croisements.html", "w", encoding="utf-8").write(out)
print("ok", len(out.split("\n")), "lignes")
