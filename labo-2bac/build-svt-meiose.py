import re
# Assemble svt-meiose.html (SVT · 2ᵉ Bac PC BIOF : observation de la méiose dans les anthères d'un jeune bouton floral de lis,
# écrasement dans le carmin acétique, microscope optique) : tête commune du moteur (CSS, HTML, briques 3D, salle) prise dans
# chimie-dosage-acide-base.html + queue de la manip (svt-meiose-tail.js + svt-meiose-tail2.js).
# Le microscope, la lame, la lamelle et la vue dans l'oculaire reprennent ceux de svt-oignon (build-svt-oignon.py).
# La CSS du guide vertical et du tableau des mesures est reprise de build-svt-eau.py.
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
            return css[: css.index("#btnZoom.on")] if "#btnZoom.on" in css else css
    raise SystemExit("CSS de build-svt-eau.py introuvable")


rep("<title>Dosage acide-base 2BAC</title>", "<title>Observation de la méiose 2BAC</title>")
rep('<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Dosage</span></div>', '<div><b>Labo SVT</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Méiose</span></div>')
rep('<button class="ib" id="btnPanel" type="button">Carnet</button>', '<button class="ib" id="btnSpeed" type="button" title="Accélération du temps de l\'expérience (coloration au carmin acétique)">⏩ ×10</button>\n  <button class="ib" id="btnTable" type="button">Mesures</button>\n  <button class="ib" id="btnPanel" type="button">Carnet</button>')
i = head.index('<div id="exao" hidden>'); j = head.index("</div></div></div>", i) + len("</div></div></div>")
head = head[:i] + '<div id="exao" hidden><div class="tc"><div class="th"><b>Tableau des phases de la méiose</b><span>Une phase s\'inscrit quand tu as reconnu une cellule dans l\'oculaire · à toi de compter les chromosomes (clavier, puis Entrée) et de choisir 2n ou n</span><button class="sb" id="closeExao" type="button">Masquer</button></div><div id="tbl"></div><div class="tf"><span>lis : cellule mère 2n · microspores n</span><button class="sb p" id="exaoEval" type="button">Évaluer</button></div></div></div>' + head[j:]
i = head.index('<div id="overlay">'); j = head.index("</div>\n</div>", i) + len("</div>\n</div>")
head = head[:i] + '''<div id="overlay">
  <div class="card">
    <p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">SVT · 2ᵉ Bac PC BIOF · Transmission de l'information génétique au cours de la reproduction sexuée</p>
    <h1>Observation de la méiose</h1>
    <p>Dans les <b>anthères</b> d'un <b>jeune bouton floral de lis</b>, les cellules mères des grains de pollen sont en <b>méiose</b>. Choisis un bouton, prélève une anthère, <b>écrase-la dans le carmin acétique</b> (il colore les chromosomes en rouge), laisse colorer, pose la lamelle, puis observe au <b>microscope</b>.</p>
    <ul>
      <li>Clique sur un objet : s'il n'a qu'un usage, le geste se fait aussitôt ; sinon un menu te laisse choisir. Tout est permis, dans l'ordre que tu veux.</li>
      <li>Dans l'oculaire (objectif ×40) : <b>clique sur une cellule</b> et dis en quelle phase de la méiose elle est. Fais glisser l'image pour déplacer la lame.</li>
      <li>Dans <b>Mesures</b> : compte les chromosomes de chaque phase reconnue (2n ou n). Le temps de coloration est accéléré (⏩ en haut).</li>
    </ul>
    <div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button><button class="btn ghost" id="startDemo" type="button">▶ Voir la démonstration</button></div>
  </div>
</div>''' + head[j:]
rep('"Ne jamais pipeter à la bouche"', '"Carmin acétique : acide, gants et lunettes"')
rep("</style>", css_eau().replace("</style>", "") + ".mt.st td.in select,#tbl .cq select{background:rgba(255,255,255,.06);border:1px dashed var(--accent);border-radius:8px;color:var(--fg);font:inherit;font-size:13px;padding:4px 6px;cursor:pointer;max-width:100%}.mt.st td.in select option,#tbl .cq select option{color:#111}.mt.st td.in.wq{white-space:normal}\n</style>")
tail = open("svt-meiose-tail.js", encoding="utf-8").read() + "\n" + open("svt-meiose-tail2.js", encoding="utf-8").read()
out = head + tail + "\n})();\n</script>\n"
out = re.sub(r'<script id="labmains">.*?</script>\s*', "", out, flags=re.S)  # pas de mains dans cette manip
open("svt-meiose.html", "w", encoding="utf-8").write(out)
print("ok", len(out.split("\n")), "lignes")
