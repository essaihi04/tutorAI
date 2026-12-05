# Assemble physique-ultrasons.html (Physique · 2ᵉ Bac PC BIOF : célérité des ultrasons dans l'air, méthode des coïncidences
# λ = d / k, v = λ · N, et méthode des salves v = d / τ) : tête commune du moteur (CSS, HTML, briques 3D, salle) prise dans
# chimie-dosage-acide-base.html + queue physique-ultrasons-tail.js. CSS du guide vertical et du tableau reprise de build-svt-eau.py.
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


rep("<title>Dosage acide-base 2BAC</title>", "<title>Célérité des ultrasons 2BAC</title>")
rep('<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Dosage</span></div>', '<div><b>Labo Physique</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Ondes</span></div>')
rep('<button class="ib" id="btnPanel" type="button">Carnet</button>', '<button class="ib" id="btnTable" type="button">Mesures</button>\n  <button class="ib" id="btnPanel" type="button">Carnet</button>')
i = head.index('<div id="exao" hidden>'); j = head.index("</div></div></div>", i) + len("</div></div></div>")
head = head[:i] + '<div id="exao" hidden><div class="tc"><div class="th"><b>Tableau des mesures</b><span>Mesures notées seules · calculs à toi (2 chiffres après la virgule, puis Entrée)</span><button class="sb" id="closeExao" type="button">Masquer</button></div><div id="tbl"></div><div class="tf"><span>λ = d / k · v = λ · N · v = d / τ</span><button class="sb p" id="exaoEval" type="button">Évaluer</button></div></div></div>' + head[j:]
i = head.index('<div id="overlay">'); j = head.index("</div>\n</div>", i) + len("</div>\n</div>")
head = head[:i] + '''<div id="overlay">
  <div class="card">
    <p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">Physique · Ondes mécaniques progressives périodiques</p>
    <h1>Mesurer la célérité des ultrasons dans l'air</h1>
    <p>Un émetteur E (N ≈ 40 kHz) envoie des ultrasons vers deux récepteurs : R₁ fixe (voie 1 de l'oscilloscope) et R₂ mobile sur une règle graduée (voie 2).</p>
    <p><b>A. Coïncidences</b> : on éloigne R₂ et on compte les retours en phase des deux courbes ; λ = d / k, puis v = λ · N. <b>B. Salves</b> : on mesure le retard τ entre les deux salves ; v = d / τ.</p>
    <ul>
      <li>Clique sur un objet : s'il n'a qu'un usage, le geste se fait aussitôt ; sinon un menu te laisse choisir. Tout est permis, dans l'ordre que tu veux.</li>
      <li>Le guide à gauche conseille la prochaine étape ; le <b>Carnet</b> explique chaque geste ; <b>Mesures</b> rassemble tes mesures et tes calculs.</li>
    </ul>
    <div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button><button class="btn ghost" id="startDemo" type="button">▶ Voir la démonstration</button></div>
  </div>
</div>''' + head[j:]
rep('"Soude : corrosif, gants"', '"Couper le générateur avant de rebrancher"')
EXTRA = (
    "#exao{width:min(400px,calc(100vw - 24px))}#exao .tc{padding:8px 10px}.mt.st td:first-child{font-size:12.5px}.mt.st td.c{color:var(--accent);font-family:var(--f-mono);font-weight:700}"
    "#menu{max-height:calc(100vh - 16px);overflow:auto}#menu .minfo{font-size:12.5px;color:var(--muted);padding:0 10px 6px;line-height:1.35}"
    "#cntChip{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:5;background:var(--glass);border:1px solid #5fd8ff;color:#cfefff;border-radius:999px;padding:5px 14px;font:700 13.5px var(--f-mono);backdrop-filter:blur(8px);pointer-events:none;white-space:nowrap}"
    "@media (max-height:520px){#top{padding-top:4px;padding-bottom:4px}#top b{font-size:14px}.ib{padding:4px 9px;font-size:12.5px}"
    "#instr,#demo{top:calc(44px + env(safe-area-inset-top,0px));width:min(210px,calc(100vw - 28px));max-height:calc(100vh - 56px);padding:8px 10px;gap:3px}#instr .t,#demo .t{font-size:12.5px;line-height:1.3}#instr .v{font-size:15px}#demo .w{display:none}"
    "#instr .b .sb,#demo .b .sb{padding:2px 8px;font-size:11.5px;width:auto}#demo .b,#instr .b{gap:4px;flex-direction:row;flex-wrap:wrap}#top .labnav select{max-width:118px;font-size:12px}#demo .dh{flex-direction:row}"
    "#exao .th b{font-size:12.5px}#exao .th .sb,#exao .tf .sb{padding:2px 8px;font-size:11.5px}#exao .th{gap:6px}"
    "#exao{top:calc(44px + env(safe-area-inset-top,0px));width:min(250px,calc(100vw - 24px))}#exao .tc{max-height:calc(100vh - 56px);padding:6px 8px}#exao .th span,#exao .tf span{display:none}"
    ".mt.st{font-size:11.5px;margin:2px 0 4px}.mt.st td{padding:2px 4px}.mt.st td:first-child{font-size:11px}.mt.st td.in input{width:62px;font-size:12px;padding:3px 5px}.mt.st th{font-size:10.5px}"
    "#menu .mi{padding:5px 8px;font-size:13px}#menu .minfo{display:none}#cntChip{font-size:11.5px;padding:3px 10px;bottom:6px;left:14px;transform:none}#legBtn,#legBtn.off{top:46px}#labLeg .ttl{top:46px}#toast{bottom:40px;font-size:13px}.card h1{font-size:19px}.card p,.card li{font-size:13.5px}.card{padding:14px}}"
)
rep("</style>", css_eau().replace("</style>", "") + EXTRA + "\n</style>")
tail = open("physique-ultrasons-tail.js", encoding="utf-8").read()
out = head + tail + "\n})();\n</script>\n"
out = re.sub(r'<script id="labmains">.*?</script>\s*', "", out, flags=re.S)  # pas de mains
open("physique-ultrasons.html", "w", encoding="utf-8").write(out)
print("ok", len(out.split("\n")), "lignes")
