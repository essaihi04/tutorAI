# Assemble les manips de chimie du sol (une expérience par manip, demande de l'enseignant, nov. 2026) :
# tête commune du moteur (CSS, HTML, briques 3D, salle) + queue commune svt-solchim-1..4.js + objet VAR propre à chaque manip
# (postes gardés, textes, vues, bac et cahier). Style du tableau : svt-solchim-style.css.
# Ancienne manip unique « Propriétés chimiques du sol » (svt-sol-chimie.html) : remplacée par les quatre pages ci-dessous.
import json

PRE = "SVT · Tronc commun · Les facteurs édaphiques"
VARIANTS = [
    dict(file="svt-sol-ph.html", title="Le pH du sol", sub="pH du sol",
         intro="Prépare une suspension de quatre sols (sable, argile, calcaire, sol de forêt) : 10 g de sol + 25 mL d'eau distillée, agite, laisse décanter. Mesure le pH au papier pH, puis au pH-mètre étalonné, et déduis la nature de chaque sol : acide, neutre ou basique.",
         slow="La décantation est accélérée (×30, réglable en haut).", safety="Sols : lavage des mains",
         hint="Le pH-mètre s'écrit seul · à toi d'écrire le pH lu sur le papier (clavier, Entrée) et de choisir la nature du sol", tf="acide &lt; 6,5 · neutre 6,5 – 7,5 · basique &gt; 7,5",
         VAR=dict(id="ph", zones=["ph"], bin=[-0.13, 0.02], cahier=[0.06, -0.05], wide={"p": [-0.5, 0.75, 0.75], "t": [-0.5, 0.08, -0.12]},
                  cahierLines=[{"t": "TP · Le pH du sol", "b": True, "s": 0.042, "y": 0.08}, {"t": "10 g de sol + 25 mL d'eau distillée", "s": 0.033, "y": 0.18}, {"t": "agiter · décanter · mesurer", "s": 0.033, "y": 0.26}, {"t": "papier pH : ± 1 unité", "s": 0.033, "y": 0.34}, {"t": "pH-mètre étalonné : ± 0,05", "s": 0.033, "y": 0.42}, {"t": "acide < 6,5 · neutre · basique > 7,5", "s": 0.033, "y": 0.5}],
                  bilanStep="Clique sur Évaluer pour le bilan : pH et nature des quatre sols.", bilanTitle="le pH du sol", t2="", why=["nature", "plants"], help=[0, 1, 2, 3, 4, 9],
                  demoEnd="Le pH du sol dépend de sa nature : le sol calcaire est basique, le sol de forêt humifère est acide. À toi : mesure aussi le sable et l'argile.",
                  goal="mesurer le pH de quatre sols au papier pH et au pH-mètre, et en déduire leur nature (acide, neutre, basique).")),
    dict(file="svt-sol-calcaire.html", title="Le calcaire du sol", sub="calcaire du sol",
         intro="Dépose une pincée de chaque sol (sable, argile, calcaire, sol de forêt) sur un verre de montre et verse quelques gouttes d'acide chlorhydrique dilué : une effervescence (dégagement de CO₂) révèle le calcaire, d'autant plus vive que le sol en est riche.",
         slow="L'effervescence dure quelques secondes : observe-la tout de suite.", safety="HCl dilué : lunettes, gants",
         hint="Choisis l'effervescence observée sur chaque verre de montre (juste = Bravo en vert)", tf="CaCO₃ + 2 H⁺ → Ca²⁺ + CO₂ + H₂O",
         VAR=dict(id="hcl", zones=["hcl"], bin=[-0.24, -0.06], spoonAt=[-0.76, 0.02], cahier=[0.02, -0.12], wide={"p": [-0.55, 0.6, 0.62], "t": [-0.55, 0.04, -0.15]},
                  wx=[-0.8, -0.7, -0.6, -0.5], wz=-0.15, hclAt=[-0.38, -0.22], camHcl={"p": [-0.6, 0.34, 0.26], "t": [-0.6, 0.02, -0.17]},
                  cahierLines=[{"t": "TP · Le calcaire du sol", "b": True, "s": 0.042, "y": 0.08}, {"t": "une pincée de sol sec", "s": 0.033, "y": 0.18}, {"t": "+ quelques gouttes de HCl dilué", "s": 0.033, "y": 0.26}, {"t": "CaCO₃ + 2 H⁺ → Ca²⁺ + CO₂ + H₂O", "s": 0.033, "y": 0.36}, {"t": "effervescence vive = sol calcaire", "s": 0.033, "y": 0.46}],
                  bilanStep="Clique sur Évaluer pour le bilan : calcaire des quatre sols.", bilanTitle="le calcaire du sol", t2="", why=["hcl"], help=[0, 5, 9],
                  demoEnd="Seul le sol calcaire fait une vive effervescence : il contient du carbonate de calcium. À toi : refais le test, observe bien chaque verre de montre.",
                  goal="rechercher le calcaire dans quatre sols avec l'acide chlorhydrique dilué.")),
    dict(file="svt-sol-cah.html", title="Le complexe argilo-humique", sub="complexe argilo-humique",
         intro="Mélange un filtrat d'humus et un filtrat d'argile : les colloïdes restent dispersés. Ajoute des ions Ca²⁺ (CaCl₂) dans un seul des deux tubes : floculation. Puis place la suspension dans un tube en U sous tension : les colloïdes migrent vers l'électrode +, ils sont chargés négativement.",
         slow="La floculation et l'électrophorèse sont accélérées (×30, réglable en haut).", safety="CaCl₂ : lunettes · générateur 12 V",
         hint="Les conditions s'écrivent seules · à toi de choisir tes observations (juste = Bravo en vert)", tf="colloïdes (−) + Ca²⁺ → floculation · migration vers l'électrode +",
         VAR=dict(id="cah", zones=["cah", "elec"], bin=[0.36, 0.03], cahier=[0.62, 0.13], wide={"p": [0.3, 0.68, 0.75], "t": [0.3, 0.12, -0.2]},
                  cahierLines=[{"t": "TP · Le complexe argilo-humique", "b": True, "s": 0.04, "y": 0.08}, {"t": "filtrat d'humus + filtrat d'argile", "s": 0.033, "y": 0.18}, {"t": "tube 1 témoin · tube 2 + CaCl₂", "s": 0.033, "y": 0.26}, {"t": "Ca²⁺ relie les colloïdes → floculation", "s": 0.031, "y": 0.34}, {"t": "électrophorèse : migration vers +", "s": 0.033, "y": 0.43}, {"t": "colloïdes chargés négativement", "s": 0.033, "y": 0.5}],
                  bilanStep="Clique sur Évaluer pour le bilan : floculation et électrophorèse.", bilanTitle="le complexe argilo-humique", t2="Complexe argilo-humique", why=["cah", "floc", "electro"], help=[6, 7, 9],
                  demoEnd="Les colloïdes d'argile et d'humus, chargés négativement, sont reliés par les ions Ca²⁺ : c'est le complexe argilo-humique.",
                  goal="mettre en évidence le complexe argilo-humique (floculation par Ca²⁺) et sa charge négative (électrophorèse).")),
    dict(file="svt-sol-cations.html", title="Fixation des cations par le sol", sub="fixation des cations",
         intro="Garnis deux entonnoirs de terre de jardin. Verse du bleu de méthylène (colorant cationique, +) sur l'un et de l'éosine (colorant anionique, −) sur l'autre, puis compare les filtrats : le complexe argilo-humique, chargé négativement, retient les cations.",
         slow="La filtration est accélérée (×30, réglable en haut).", safety="Colorants : gants, ils tachent",
         hint="Les conditions s'écrivent seules · à toi de choisir la couleur de chaque filtrat (juste = Bravo en vert)", tf="CAH (−) retient les cations (+) · laisse passer les anions (−)",
         VAR=dict(id="dye", zones=["dye"], bin=[0.5, 0.03], spoonAt=[0.6, 0.07], cahier=[0.4, -0.2], wide={"p": [0.7, 0.62, 0.62], "t": [0.7, 0.1, -0.15]},
                  cahierLines=[{"t": "TP · Fixation des cations", "b": True, "s": 0.042, "y": 0.08}, {"t": "entonnoirs garnis de terre de jardin", "s": 0.033, "y": 0.18}, {"t": "A : bleu de méthylène (cation +)", "s": 0.033, "y": 0.26}, {"t": "B : éosine (anion −)", "s": 0.033, "y": 0.34}, {"t": "le CAH (−) retient les cations", "s": 0.033, "y": 0.43}, {"t": "réserve de Ca²⁺, K⁺, Mg²⁺, NH₄⁺", "s": 0.033, "y": 0.5}],
                  bilanStep="Clique sur Évaluer pour le bilan : colorants retenus ou non par la terre.", bilanTitle="fixation des cations", t2="Fixation des cations", why=["dye", "plants"], help=[8, 9],
                  demoEnd="Le bleu de méthylène (cation) est retenu par la terre, l'éosine (anion) passe : le sol fixe les cations, réserve d'éléments nutritifs pour les plantes.",
                  goal="montrer que le sol retient les cations (bleu de méthylène) et laisse passer les anions (éosine).")),
]

css = open("svt-solchim-style.css", encoding="utf-8").read()
tail = "".join(open(f, encoding="utf-8").read() for f in ["svt-solchim-1.js", "svt-solchim-2.js", "svt-solchim-3.js", "svt-solchim-4.js"])
src = open("chimie-dosage-acide-base.html", encoding="utf-8").read().split("\n")
cut = next(i for i, l in enumerate(src) if l.startswith("const BKR"))  # fin des briques communes
for V in VARIANTS:
    head = "\n".join(src[:cut]) + "\n"

    def rep(a, b):
        global head
        assert head.count(a) == 1 or a == "</style>", (head.count(a), a[:70]); head = head.replace(a, b, 1)  # </style> : la 1re balise (le menu de navigation a la sienne)

    rep("<title>Dosage acide-base 2BAC</title>", "<title>" + V["title"] + "</title>")
    rep('<div><b>Labo Chimie</b> <span class="sub">· 2ᵉ Bac PC · BIOF · Dosage</span></div>', '<div><b>Labo SVT</b> <span class="sub">· Tronc commun · BIOF · ' + V["sub"] + "</span></div>")
    rep('<button class="ib" id="btnPanel" type="button">Carnet</button>', '<button class="ib" id="btnSpeed" type="button" title="Accélération du temps de l\'expérience">⏩ ×30</button>\n  <button class="ib" id="btnTable" type="button">Résultats</button>\n  <button class="ib" id="btnPanel" type="button">Carnet</button>')
    i = head.index('<div id="exao" hidden>'); j = head.index("</div></div></div>", i) + len("</div></div></div>")
    head = head[:i] + '<div id="exao" hidden><div class="tc"><div class="th"><b>Tableau des résultats</b><span>' + V["hint"] + '</span><button class="sb" id="closeExao" type="button">Masquer</button></div><div id="tbl"></div><div class="tf"><span>' + V["tf"] + '</span><button class="sb p" id="exaoEval" type="button">Évaluer</button></div></div></div>' + head[j:]
    i = head.index('<div id="overlay">'); j = head.index("</div>\n</div>", i) + len("</div>\n</div>")
    head = head[:i] + f'''<div id="overlay">
  <div class="card">
    <p class="sub" style="margin:0;font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--muted)">{PRE}</p>
    <h1>{V["title"]}</h1>
    <p>{V["intro"]}</p>
    <ul>
      <li>Clique sur un objet : s'il n'a qu'un usage, le geste se fait aussitôt ; sinon un menu te laisse choisir. Tout est permis, dans l'ordre que tu veux.</li>
      <li>{V["slow"]}</li>
      <li>Le guide à gauche conseille la prochaine étape (tu peux la passer) ; le <b>Carnet</b> explique chaque geste ; <b>Résultats</b> : le tableau où tu écris tes observations (juste = Bravo en vert).</li>
    </ul>
    <div class="row"><button class="btn" id="start" type="button">Entrer au labo →</button><button class="btn ghost" id="startDemo" type="button">▶ Voir la démonstration</button></div>
  </div>
</div>''' + head[j:]
    rep('"Soude : corrosif, gants"', json.dumps(V["safety"], ensure_ascii=False))
    rep("</style>", css + "</style>")
    out = head + "const VAR = " + json.dumps(V["VAR"], ensure_ascii=False) + "; // manip assemblée par build-svt-solchim.py\n" + tail + "\n})();\n</script>\n"
    open(V["file"], "w", encoding="utf-8").write(out)
    print("ok", V["file"], len(out.split("\n")), "lignes")
