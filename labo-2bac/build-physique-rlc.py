# Assemble physique-rlc.html (Physique · 2ᵉ Bac PC BIOF : oscillations libres d'un circuit RLC série, TP du cadre de référence) :
# tête commune du moteur (CSS, HTML, briques 3D, salle) prise dans chimie-dosage-acide-base.html + queue physique-rlc-tail.js.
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


rep("<title>Dosage acide-base 2BAC</title>", "<title>Oscillations libres RLC 2BAC</title>")
rep('<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Dosage</span></div>', '<div><b>Labo Physique</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Circuit RLC</span></div>')
rep('<button class="ib" id="btnPanel" type="button">Carnet</button>', '<button class="ib" id="btnTable" type="button">Mesures</button>\n  <button class="ib" id="btnPanel" type="button">Carnet</button>')
i = head.index('<div id="exao" hidden>'); j = head.index("</div></div></div>", i) + len("</div></div></div>")
head = head[:i] + '<div id="exao" hidden><div class="tc"><div class="th"><b>Tableau des mesures</b><span>Les réglages et Δt lu entre les curseurs s\'écrivent seuls · à toi de compter et de calculer (2 chiffres après la virgule, puis Entrée)</span><button class="sb" id="closeExao" type="button">Masquer</button></div><div id="tbl"></div><div class="tf"><span>T = Δt ÷ n · T₀ = 2π√(LC)</span><button class="sb p" id="exaoEval" type="button">Évaluer</button></div></div></div>' + head[j:]
i = head.index('<div id="overlay">'); j = head.index("</div>\n</div>", i) + len("</div>\n</div>")
head = head[:i] + '''<div id="overlay">
  <div class="card">
    <p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Physique · 2ᵉ Bac PC · Circuit RLC série · TP du programme</p>
    <h1>Oscillations libres d'un circuit RLC série</h1>
    <p>Un générateur de tension continue E charge un condensateur C (interrupteur K en position 1). En position 2, le condensateur se décharge dans une bobine (L, r) en série avec un conducteur ohmique R. L'oscilloscope à mémoire trace u<sub>C</sub>(t) : mesure la pseudo-période T sur plusieurs oscillations et compare-la à T<sub>0</sub> = 2π√(LC) ; observe l'effet de R sur l'amortissement.</p>
    <ul>
      <li>Clique sur un objet : s'il n'a qu'un usage, le geste se fait aussitôt ; sinon un menu te laisse choisir. Tout est permis, dans l'ordre que tu veux.</li>
      <li>Le balayage de l'écran est ralenti pour que tu voies la courbe se tracer ; les durées affichées sont les vraies (en ms).</li>
      <li>Le guide à gauche conseille la prochaine étape ; le <b>Carnet</b> explique chaque geste ; <b>Mesures</b> rassemble tes lectures, tes calculs et tes observations.</li>
    </ul>
    <div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button><button class="btn ghost" id="startDemo" type="button">▶ Voir la démonstration</button></div>
  </div>
</div>''' + head[j:]
rep('"Soude : corrosif, gants"', '"Électricité : câbler hors tension"')
extra = ("#exao{width:min(580px,calc(100vw - 24px))}.mt.st td small{display:block}.mt.st td.in input{width:76px}"
         "#tbl .cq select{background:rgba(255,255,255,.06);border:1px dashed var(--accent);border-radius:8px;color:var(--fg);font:inherit;font-size:13px;padding:5px 7px;cursor:pointer}#tbl .cq select option{color:#111}"
         "@media (max-width:980px){#exao{width:min(520px,calc(100vw - 300px));min-width:330px}}"
         "@media (max-width:900px){#top{gap:6px}#top .ib{padding:5px 9px;font-size:12.5px}.labnav select{max-width:130px}#top>div:first-child b{font-size:14px}#top .sub{display:none}}@media (max-width:780px){#top>div:first-child{display:none}#top{gap:5px;padding-left:10px;padding-right:10px}}"
         "@media (max-height:440px){#instr,#demo{max-height:calc(100vh - 66px);padding:8px 10px;gap:3px;width:min(230px,calc(100vw - 28px))}#instr .t,#demo .t{font-size:13px;line-height:1.3}#demo .w{display:none}#instr .b,#demo .b{flex-direction:row;flex-wrap:wrap}#instr .b .sb,#demo .b .sb{width:auto;font-size:11.5px;padding:4px 7px}"
         "#exao .tc{max-height:calc(100vh - 66px);padding:6px 8px}#exao .th span{display:none}.mt.st{font-size:11.5px;margin:2px 0 4px}.mt.st td,.mt.st th{padding:3px 4px}#top{padding-top:6px;padding-bottom:6px}}\n")
rep("</style>", css_eau().replace("</style>", "") + extra + "</style>")
tail = open("physique-rlc-tail.js", encoding="utf-8").read()
out = head + tail + "\n})();\n</script>\n"
out = re.sub(r'<script id="labmains">.*?</script>\s*', "", out, flags=re.S)  # pas de mains
open("physique-rlc.html", "w", encoding="utf-8").write(out)
print("ok", len(out.split("\n")), "lignes")
