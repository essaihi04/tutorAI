# Exercice de physique (ch. 1, ondes mécaniques progressives), niveau MOYEN n° 8 : un long ressort, deux façons de le
# perturber, une clochette ; transversale / longitudinale, dimension, puis célérité, θ et retard lus sur l'aspect.
# Écrit en Python pour un JSON sûr (outils communs : scripts/exercices/outils_ex.py).
#
# Sources comparées (lecture seule, rien de copié) :
#  - carte du national backend/data/carte_national.json, compétence phys_ch1_waves_exemple/C2 (7 questions, 2018 N à
#    2024 R) : verbes « définir », « justifier » ; formulation 2024 R « Définir une onde mécanique longitudinale »
#    (0,25 pt) ; pièges « transversale = perturbation perpendiculaire à la propagation » (2024 R) et « le son dans
#    l'air : compressions et dilatations, longitudinale » (2022 N, vrai/faux « l'onde sonore est transversale »).
#  - nationaux ouverts : 2024 R ex. 2 (définir l'onde longitudinale 0,25 → retard lu → distance 0,75) et 2022 N ex. 2
#    (nature du son 0,25 → Δt lu → v = L/Δt 0,5) : même enchaînement « nature de l'onde → lecture → calculs » ;
#    situation, données et figure à nous (ressort, aspect daté, clochette).
#  - cours phys_ch1_waves_exemple : wx_i3_types, wx_i3b_longitudinale (le ressort secoué perpendiculairement porte une
#    onde transversale ; dimension 1, 2, 3), wx_i3c_son, wx_c1_celerite, wx_r2_duree_longueur, wx_r2b_dates.
#  - exploration ondes_mecaniques_periodiques.json (partie ch1) : pièges « mesurer jusqu'à l'arrière de l'onde »,
#    « confondre θ, τ » ; L = v·θ ; date de retour au repos t_M + θ.
#  - exercices déjà dans la banque (phys_ex_ch1_*_1..7) : corde, eau, micros, sonar, rail, aspect, deux courbes ;
#    aucun ne porte sur le ressort ni sur « définir / justifier » la nature et la dimension : situation nouvelle.
#  - simulations : ondes-tableau/types.html (moments corde, ressort, son, eau, fin ; repères fleches_ressort,
#    ressort_type, corde_type, son_type, dim_*), corde.html (V = 1,0 m/s, θ = 0,4 s ; vue front : photos à 0,6 s
#    et 1,4 s, d = 0,80 m ; vue longueur : L = 0,40 m, M à 0,5 m atteint à 0,5 s) : la voix dit d'abord les valeurs
#    de la simulation, puis « فالتمرين » applique celles de l'exercice.
import sys, pathlib, math
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from outils_ex import *

ID = "phys_ex_ch1_ressort_8"
SIMD = "/media/simulations/physics/ondes-tableau/"
TYPES = SIMD + "types.html"
CORDE = SIMD + "corde.html"

# ---------------------------------------------------------------- données (construites à l'envers)
LONG = 2.4                     # longueur du ressort (m)
PAS = 0.04                     # écart des spires au repos (m)
# énoncé
T1, XF, XQ, SM = 0.5, 1.5, 1.2, 2.1
V = XF / T1                    # 3 m/s
LZ = XF - XQ                   # 0,3 m
TH = LZ / V                    # 0,1 s
TAU = SM / V                   # 0,7 s
TFIN = TAU + TH                # 0,8 s
assert abs(V - 3) < 1e-12 and abs(LZ - 0.3) < 1e-12 and abs(TH - 0.1) < 1e-12
assert abs(TAU - 0.7) < 1e-12 and abs(TFIN - 0.8) < 1e-12 and SM < LONG
# semblable
T1b, XFb, XQb, SMb = 0.4, 1.6, 1.0, 2.2
Vb = XFb / T1b                 # 4 m/s
LZb = XFb - XQb                # 0,6 m
THb = LZb / Vb                 # 0,15 s
TAUb = SMb / Vb                # 0,55 s
TFINb = TAUb + THb             # 0,7 s
assert abs(Vb - 4) < 1e-12 and abs(LZb - 0.6) < 1e-12 and abs(THb - 0.15) < 1e-12
assert abs(TAUb - 0.55) < 1e-12 and abs(TFINb - 0.7) < 1e-12 and SMb < LONG


def fr_(x, d=2):
    s = f"{x:.{d}f}".rstrip("0").rstrip(".")
    return s.replace(".", ",")


def deplacement(x, t, v, th, D):
    """Déplacement longitudinal d'une spire de repos x : D·sin(π ξ), ξ = (t − x/v)/θ dans [0, 1] (spire poussée vers
    l'avant puis revenue) : à l'avant de la zone les spires sont serrées (compression), à l'arrière écartées."""
    xi = (t - x / v) / th
    return D * math.sin(math.pi * xi) if 0 <= xi <= 1 else 0.0


def figure_ressort(t1, v, th, xq, xf, pas_grad, titre):
    """Aspect du ressort à la date t1, dessiné en schéma : 1 unité = 0,1 m ; S en X = 1 ; règle graduée dessous."""
    D = 0.14 * v * th                    # |du/dx| max = π·0,14 ≈ 0,44 : les spires ne se croisent jamais
    X = lambda x: round(1 + 10 * x, 3)
    els = []
    n = int(round(LONG / PAS))
    for i in range(n + 1):
        x0 = i * PAS
        xx = x0 + deplacement(x0, t1, v, th, D)
        els.append({"f": "ligne", "pts": [[X(xx), 2.4], [X(xx), 4.0]], "couleur": "cyan"})
    els.append({"f": "ligne", "pts": [[X(0), 3.2], [X(LONG), 3.2]], "couleur": "faible"})
    els.append({"f": "point", "at": [X(0), 4.0], "t": "S", "pos": "n", "couleur": "orange"})
    els.append({"f": "point", "at": [X(xq), 4.0], "t": "Q", "pos": "n", "couleur": "rose"})
    els.append({"f": "point", "at": [X(xf), 4.0], "t": "F", "pos": "n", "couleur": "jaune"})
    els.append({"f": "fleche", "de": [X(0.2), 5.3], "a": [X(0.9), 5.3], "texte": "sens de propagation", "couleur": "vert", "pos": "n"})
    # règle : graduations tous les pas_grad m, petits traits tous les 0,1 m
    els.append({"f": "ligne", "pts": [[X(0), 1.2], [X(LONG), 1.2]], "couleur": "blanc"})
    k = 0
    while k * 0.1 <= LONG + 1e-9:
        x = round(k * 0.1, 3)
        grande = abs(x / pas_grad - round(x / pas_grad)) < 1e-9
        els.append({"f": "ligne", "pts": [[X(x), 1.2], [X(x), 1.75 if grande else 1.5]], "couleur": "blanc"})
        if grande:
            els.append({"f": "texte", "at": [X(x), 0.35], "t": fr_(x), "ancre": "centre"})
        k += 1
    els.append({"f": "texte", "at": [X(LONG) + 1.3, 0.35], "t": "x (m)", "ancre": "gauche"})
    return {"type": "schema", "titre": titre, "cadre": {"l": 29.5, "h": 6.2}, "elements": els,
            "legende": (f"Spires du ressort à la date t₁ = {fr_(t1)} s. S : extrémité perturbée à t = 0 ; F : front de "
                        "l'onde ; Q : fin de la zone perturbée. Règle graduée en mètres, origine en S.")}


FIG = figure_ressort(T1, V, TH, XQ, XF, 0.3, "Figure 1 : aspect du ressort à la date t₁ = 0,5 s")
FIGb = figure_ressort(T1b, Vb, THb, XQb, XFb, 0.2, "Figure 1 : aspect du ressort à la date t₁ = 0,4 s")

INTRO = ("Un long ressort à spires non jointives, de longueur 2,4 m, est posé sur une table horizontale. "
         "Expérience 1 : à la date t = 0, on comprime brusquement quelques spires de l'extrémité S, dans la direction de "
         "l'axe du ressort, puis on les lâche ; une perturbation se propage le long du ressort. La figure 1 donne l'aspect "
         "du ressort à la date t₁. À l'autre extrémité, une petite clochette tinte quand la perturbation l'atteint ; "
         "tous les élèves de la classe l'entendent. "
         "Expérience 2 : on secoue brusquement l'extrémité S perpendiculairement à l'axe du ressort ; une bosse se "
         "propage le long du ressort.")
INTRO_DIT = ("دابا نقراو l'énoncé. عندنا un long ressort فوق la table. فl'expérience un، فt égale zéro، كنضغطو شي spires "
             "فl'extrémité S، فالاتجاه ديال l'axe ديال le ressort، ومن بعد كنطلقوهم. la perturbation كتمشي على طول le ressort. "
             "la figure un كتعطينا l'aspect ديال le ressort فla date t un. فالطرف الآخر، كاينة une clochette، كتصوني ملي "
             "كتوصلها la perturbation، وكاع les élèves ديال القسم كيسمعوها. فl'expérience deux، كنحركو l'extrémité S "
             "perpendiculairement على l'axe ديال le ressort، وكتمشي une bosse على طول le ressort.")

ATT1 = ("Une onde mécanique longitudinale est une onde mécanique (propagation d'une perturbation dans un milieu matériel) "
        "pour laquelle la direction de la perturbation est parallèle à la direction de propagation.")
ATT2 = ("Expérience 1 : chaque spire avance puis recule suivant l'axe du ressort, c'est-à-dire dans la direction de "
        "propagation : perturbation parallèle à la propagation, l'onde est longitudinale. Expérience 2 : chaque spire se "
        "déplace perpendiculairement à l'axe alors que l'onde se propage le long de l'axe : l'onde est transversale.")
ATT3 = ("Le son de la clochette est une onde longitudinale : l'air subit des compressions et des dilatations dans la "
        "direction de propagation. Le long du ressort, l'onde se propage dans une seule direction : une dimension. "
        "Le son se propage dans l'air dans toutes les directions de l'espace : trois dimensions.")


def P(q, p):
    q["points"] = p
    return q


EX = {
  "id": ID, "type": "exercice", "version": 1, "status": "published",
  "matiere": "physique", "chapitre": "ondes_mecaniques", "cours": "phys_ch1_waves_exemple",
  "titre": "Un long ressort et une clochette : longitudinale ou transversale ?", "niveau": "facile", "duree_min": 25,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre ou d'une série).",
  "competences": ["Définir une onde mécanique longitudinale",
                  "Justifier la nature transversale ou longitudinale d'une onde, et sa dimension de propagation",
                  "Lire l'aspect d'un milieu et calculer la célérité v = d/Δt",
                  "Relier L et θ (L = v·θ), puis utiliser le retard τ = SM/v"],
  "enonce": {
    "intro": INTRO, "intro_dit": INTRO_DIT,
    "figures": [FIG],
    "donnees": ["Longueur du ressort : 2,4 m", "Date de la figure 1 : t₁ = 0,5 s",
                "La perturbation part de S à la date t = 0", "Spire M du ressort : SM = 2,1 m",
                "Le ressort est un milieu homogène"],
    "questions": [
      P(question("1", "Définir une onde mécanique longitudinale.",
        "السؤال un: عرف une onde mécanique longitudinale.",
        phrase(ATT1),
        ["onde mécanique", "propagation d'une perturbation", "milieu matériel", "direction de la perturbation",
         "parallèle à", "direction de propagation", "est une onde", "pour laquelle"],
        ["perpendiculaire à la direction de propagation", "avec transport de matière"],
        [aide("Une onde longitudinale est d'abord une onde mécanique : que se propage-t-il, et dans quoi ? Puis compare deux directions.",
              "l'onde longitudinale هي الأول une onde mécanique: شنو اللي كيتنقل، وفين؟ ومن بعد قارن les deux directions."),
         aide("Les deux directions à comparer : celle de la perturbation (le mouvement d'un point) et celle de la propagation. Longitudinale : elles sont dans la même direction.",
              "الاتجاهات اللي كنقارنو: la direction de la perturbation، و la direction de propagation. فl'onde longitudinale، les deux فنفس الاتجاه.")],
        corr([("1 : Une onde mécanique est la propagation d'une perturbation dans un milieu matériel.", "la propagation d'une perturbation"),
              ("Elle est longitudinale si la direction de la perturbation est parallèle à la direction de propagation.", "parallèle à la direction de propagation")],
             "السؤال un. une onde mécanique هي la propagation d'une perturbation، dans un milieu matériel. وكتكون longitudinale، إلى كانت la direction de la perturbation، parallèle à la direction de propagation."),
        "ex_res8_1", "fa_res8_1"), 0.25),
      P(question("2", "Préciser, en justifiant, si l'onde est transversale ou longitudinale dans l'expérience 1, puis dans l'expérience 2.",
        "السؤال deux: قول، مع التبرير، واش l'onde transversale ولا longitudinale فl'expérience un، ومن بعد فl'expérience deux.",
        phrase(ATT2),
        ["expérience 1", "expérience 2", "la spire avance et recule", "suivant l'axe du ressort", "perpendiculairement à l'axe",
         "direction de propagation", "parallèle", "perpendiculaire", "donc", "longitudinale", "transversale"],
        ["un ressort porte toujours une onde longitudinale", "la spire avance avec l'onde jusqu'au bout"],
        [aide("Pour chaque expérience, regarde comment bouge UNE spire, et dans quelle direction l'onde avance (le long de l'axe).",
              "فكل expérience، شوف كيفاش كتتحرك spire وحدة، وفين كتمشي l'onde: على طول l'axe."),
         aide("Même direction (parallèle) : longitudinale ; directions perpendiculaires : transversale. Le même ressort peut porter les deux.",
              "إلى كانو فنفس الاتجاه، longitudinale. إلى كانو perpendiculaires، transversale. نفس le ressort يقدر يعطي les deux.")],
        corr([("2 : Expérience 1 : une spire avance puis recule suivant l'axe, direction de la propagation.", "كتمشي للقدام وكترجع"),
              ("Perturbation parallèle à la propagation : l'onde est longitudinale.", "إذن l'onde longitudinale"),
              ("Expérience 2 : une spire se déplace perpendiculairement à l'axe, l'onde avance le long de l'axe : l'onde est transversale.", "إذن l'onde transversale")],
             "السؤال deux. فl'expérience un، كل spire كتمشي للقدام وكترجع، على l'axe ديال le ressort، يعني فنفس الاتجاه ديال la propagation: parallèle، إذن l'onde longitudinale. فl'expérience deux، la spire كتتحرك perpendiculairement على l'axe، و l'onde كتمشي على طول l'axe: perpendiculaires، إذن l'onde transversale."),
        "ex_res8_2", "fa_res8_2"), 0.5),
      P(question("3", "Le son de la clochette est-il une onde transversale ou longitudinale ? Préciser, en justifiant, la dimension de propagation de l'onde le long du ressort, puis celle du son dans l'air.",
        "السؤال trois: le son ديال la clochette، واش onde transversale ولا longitudinale؟ ومن بعد عطي، مع التبرير، la dimension ديال la propagation على le ressort، و ديال le son فالهوا.",
        phrase(ATT3),
        ["onde longitudinale", "compressions et dilatations de l'air", "une seule direction", "une dimension",
         "toutes les directions de l'espace", "trois dimensions", "car", "dans l'air"],
        ["le son est une onde transversale", "le son se propage dans le vide", "deux dimensions pour le son"],
        [aide("Dans l'air, une tranche d'air est poussée puis revient : dans quelle direction, par rapport à celle où va le son ?",
              "فالهوا، الهوا كيمشي وكيرجع: فأشمن اتجاه، مقارنة مع الاتجاه فين كيمشي le son؟"),
         aide("Dimension : compte les directions offertes à l'onde. Le ressort : une ligne. Toute la classe entend la clochette : l'espace autour.",
              "la dimension: حسب الاتجاهات اللي عند l'onde. le ressort: خط وحيد. القسم كامل كيسمع la clochette: الفضاء كامل.")],
        corr([("3 : Le son est une onde longitudinale : compressions et dilatations de l'air dans la direction de propagation.", "les compressions و les dilatations"),
              ("Le long du ressort : une seule direction, onde à une dimension.", "une dimension"),
              ("Le son dans l'air : toutes les directions de l'espace, onde à trois dimensions.", "trois dimensions")],
             "السؤال trois. le son onde longitudinale: الهوا كيعرف les compressions و les dilatations، فالاتجاه ديال la propagation. على le ressort، l'onde كتمشي فdirection وحدة: une dimension. و le son فالهوا كيمشي فجميع الاتجاهات: trois dimensions."),
        "ex_res8_3", "fa_res8_3"), 0.5),
      P(question("4", "En exploitant la figure 1, déterminer la célérité v de l'onde le long du ressort (expérience 1).",
        "السؤال quatre: استعمل la figure un، وحدد la célérité v ديال l'onde على le ressort.",
        valeur("v", 3, "m/s", "SF = 1,5 m parcourue pendant t₁ = 0,5 s ; v = SF/t₁ = 1,5/0,5 = 3 m/s"),
        ["v = d/Δt", "SF", "t₁", "le front F", "lu sur la règle", "m/s", "A.N."],
        ["v = SQ/t₁", "v = t₁/SF", "v = 1,2/0,5"],
        [aide("Pendant t₁, le FRONT de l'onde est parti de S et est arrivé en F : lis la distance SF sur la règle.",
              "فt un، le front خرج من S ووصل ل F. قرا la distance SF على la règle."),
         aide("v = d/Δt avec d = SF (en m) et Δt = t₁ (en s). Ne mesure pas jusqu'à Q, la fin de la perturbation.",
              "v égale d sur delta t، مع d هي SF، و delta t هي t un. ماشي حتى ل Q.")],
        corr([("4 : Sur la figure 1, le front F est à SF = 1,5 m de S.", "SF égale un virgule cinq mètre"),
              ("v = SF/t₁ ; A.N. : v = 1,5/0,5", "v égale SF sur t un"),
              ("v = 3 m/s", "trois mètres par seconde")],
             "السؤال quatre. فla figure un، le front F بعيد على S ب SF égale un virgule cinq mètre. v égale SF sur t un، يعني un virgule cinq sur zéro virgule cinq، كتعطي trois mètres par seconde."),
        "ex_res8_4", "fa_res8_4"), 0.75),
      P(question("5", "Lire sur la figure 1 la longueur L de la zone perturbée, puis en déduire la durée θ pendant laquelle une spire est perturbée.",
        "السؤال cinq: قرا فla figure un la longueur L ديال la zone perturbée، ومن بعد استنتج la durée teta اللي كتبقى فيها spire perturbée.",
        valeur("θ", 0.1, "s", "L = SF − SQ = 1,5 − 1,2 = 0,3 m ; θ = L/v = 0,3/3 = 0,1 s"),
        ["L = SF − SQ", "L = v·θ", "θ = L/v", "de Q à F", "s"],
        ["θ = L·v", "θ = 0,3 s", "θ = t₁"],
        [aide("La zone perturbée va de Q (fin de la perturbation) à F (front) : lis les deux abscisses sur la règle.",
              "la zone perturbée كتبدا من Q وكتسالي ف F. قرا les deux abscisses على la règle."),
         aide("Pendant θ, le front avance de L : L = v·θ, donc θ = L/v avec v de la question 4.",
              "فla durée teta، le front كيمشي L. إذن L égale v fois teta، و teta égale L sur v.")],
        corr([("5 : L = SF − SQ = 1,5 − 1,2 = 0,3 m", "L égale un virgule cinq moins un virgule deux"),
              ("L = v·θ donc θ = L/v = 0,3/3", "teta égale L sur v"),
              ("θ = 0,1 s", "zéro virgule un seconde")],
             "السؤال cinq. L égale un virgule cinq moins un virgule deux، يعني zéro virgule trois mètre. L égale v fois teta، إذن teta égale L sur v، يعني zéro virgule trois sur trois، كتعطي zéro virgule un seconde."),
        "ex_res8_5", "fa_res8_5"), 0.5),
      P(question("6", "La spire M est à la distance SM = 2,1 m de S. Calculer le retard τ de son mouvement par rapport à S, puis la date t₂ à laquelle M revient au repos.",
        "السؤال six: la spire M بعيدة على S ب deux virgule un mètre. حسب le retard tau ديال M، ومن بعد la date t deux فاش كترجع M للراحة.",
        valeur("t₂", 0.8, "s", "τ = SM/v = 2,1/3 = 0,7 s ; t₂ = τ + θ = 0,7 + 0,1 = 0,8 s"),
        ["τ = SM/v", "t₂ = τ + θ", "la perturbation arrive en M", "M bouge pendant θ", "s"],
        ["t₂ = τ", "t₂ = τ − θ", "τ = v/SM"],
        [aide("La perturbation part de S à t = 0 et arrive en M après le retard τ = SM/v.",
              "la perturbation كتخرج من S فt égale zéro، وكتوصل ل M من بعد le retard tau، tau égale SM sur v."),
         aide("Une fois atteinte, la spire M bouge pendant θ (question 5) : elle revient au repos à t₂ = τ + θ.",
              "ملي كتوصلها، la spire M كتتحرك المدة teta، إذن كترجع للراحة فt deux égale tau plus teta.")],
        corr([("6 : τ = SM/v = 2,1/3 = 0,7 s", "tau égale SM sur v"),
              ("M bouge pendant θ : t₂ = τ + θ = 0,7 + 0,1", "t deux égale tau plus teta"),
              ("t₂ = 0,8 s", "zéro virgule huit seconde")],
             "السؤال six. tau égale SM sur v، يعني deux virgule un sur trois، كتعطي zéro virgule sept seconde. M كتتحرك المدة teta، إذن t deux égale tau plus teta، يعني zéro virgule sept plus zéro virgule un، كتعطي zéro virgule huit seconde."),
        "ex_res8_6", "fa_res8_6"), 0.75),
    ]
  },
  "explication": deck("explication", "Explication animée", [
    diapo_sim("ex_res8_1", "Question 1 : l'onde longitudinale",
      "Onde mécanique : une perturbation se propage dans un milieu matériel. Longitudinale : perturbation parallèle à la propagation.",
      TYPES + "?depart=corde", "Le ressort : la spire M avance et recule dans la direction où va l'onde",
      "la définition فيها deux parties. الأول: une onde mécanique، هي la propagation d'une perturbation، dans un milieu matériel. الثاني: longitudinale. شوف le ressort. la spire M كتمشي للقدام وكترجع، و l'onde كتمشي على طول le ressort. les deux directions فنفس الخط: parallèles. هادي هي l'onde longitudinale. نعاود نقرا: une onde mécanique est longitudinale، si la direction de la perturbation est parallèle à la direction de propagation.",
      centre=[("Onde mécanique : propagation d'une perturbation dans un milieu matériel", "la propagation d'une perturbation"),
              ("Longitudinale : direction de la perturbation ∥ direction de propagation", "si la direction de la perturbation est parallèle")],
      pointage=[{"mot": "la propagation d'une perturbation", "cible": "centre:0"},
                {"mot": "شوف le ressort", "commande": "play_until", "parametres": {"moment": "ressort"}},
                {"mot": "la spire M كتمشي للقدام وكترجع", "repere": "fleches_ressort"},
                {"mot": "هادي هي l'onde longitudinale", "repere": "ressort_type"},
                {"mot": "si la direction de la perturbation est parallèle", "cible": "centre:1"}]),
    diapo_sim("ex_res8_2", "Question 2 : un même ressort, deux ondes",
      "Expérience 1 : la spire va et vient suivant l'axe : longitudinale. Expérience 2 : elle bouge perpendiculairement à l'axe : transversale.",
      TYPES, "On compare toujours deux directions : celle du point et celle de l'onde",
      "ديما كنقارنو les deux directions. شوف la corde: النقطة M كتطلع وكتهبط، و l'onde كتمشي لليمين. perpendiculaires: onde transversale. دابا le ressort: la spire M كتمشي للقدام وكترجع، فنفس الاتجاه ديال l'onde: onde longitudinale. فالتمرين، l'expérience un بحال هاد le ressort: كنضغطو على طول l'axe، إذن longitudinale. و l'expérience deux، كنحركو S perpendiculairement على l'axe، بحال la corde: إذن transversale. رد البال: le ressort ماشي ديما longitudinale.",
      centre=[("Expérience 1 : spire ∥ propagation → longitudinale", "إذن longitudinale"),
              ("Expérience 2 : spire ⊥ propagation → transversale", "بحال la corde: إذن transversale")],
      pointage=[{"mot": "شوف la corde", "commande": "play_until", "parametres": {"moment": "corde"}},
                {"mot": "النقطة M كتطلع وكتهبط", "repere": "fleches_corde"},
                {"mot": "perpendiculaires: onde transversale", "repere": "corde_type"},
                {"mot": "دابا le ressort", "commande": "play_until", "parametres": {"moment": "ressort"}},
                {"mot": "فنفس الاتجاه ديال l'onde", "repere": "fleches_ressort"},
                {"mot": "onde longitudinale. فالتمرين", "repere": "ressort_type"},
                {"mot": "إذن longitudinale", "cible": "centre:0"},
                {"mot": "بحال la corde: إذن transversale", "cible": "centre:1"}]),
    diapo_sim("ex_res8_3", "Question 3 : le son et la dimension",
      "Le son dans l'air : compressions et dilatations dans la direction de propagation, longitudinal. Ressort : 1 dimension ; son : 3 dimensions.",
      TYPES + "?depart=ressort", "Le son sort du haut-parleur dans toutes les directions ; le ressort n'offre qu'une ligne",
      "شوف le son فالهوا. le haut-parleur كيحرك الهوا: كاينين les compressions و les dilatations، فنفس الاتجاه ديال le son. إذن le son onde longitudinale، ماشي transversale. دابا la dimension. le ressort عندو غير direction وحدة: une dimension. فوق الما، l'onde كتمشي فالسطح: deux dimensions. و le son كيمشي فجميع الاتجاهات ديال الفضاء: trois dimensions. فالتمرين، القسم كامل كيسمع la clochette: le son ديالها trois dimensions.",
      centre=[("Son dans l'air : compressions et dilatations ∥ propagation → longitudinale", "إذن le son onde longitudinale"),
              ("Ressort : 1 dimension ; son dans l'air : 3 dimensions", "le son ديالها trois dimensions")],
      pointage=[{"mot": "شوف le son فالهوا", "commande": "play_until", "parametres": {"moment": "son"}},
                {"mot": "le haut-parleur كيدفع الهوا", "repere": "son"},
                {"mot": "إذن le son onde longitudinale", "repere": "son_type"},
                {"mot": "إذن le son onde longitudinale", "cible": "centre:0"},
                {"mot": "دابا la dimension", "commande": "play_until", "parametres": {"moment": "fin"}},
                {"mot": "غير direction وحدة: une dimension", "repere": "dim_ressort"},
                {"mot": "فوق الما", "repere": "dim_eau"},
                {"mot": "فجميع الاتجاهات ديال الفضاء", "repere": "dim_son"},
                {"mot": "le son ديالها trois dimensions", "cible": "centre:1"}]),
    diapo_sim("ex_res8_4", "Question 4 : v = d/Δt, de S au front",
      "Simulation : d = 0,8 m en 0,8 s, v = 1 m/s. Exercice : le front F est à 1,5 m de S à t₁ = 0,5 s ; v = 1,5/0,5 = 3 m/s.",
      CORDE + "?vue=front", "La distance se mesure toujours jusqu'au front",
      "la célérité هي la vitesse ديال la perturbation. فla simulation، عندنا deux photos ديال la corde: à zéro virgule six seconde، و à un virgule quatre seconde. le front مشا zéro virgule huit mètre، en zéro virgule huit seconde: v égale un mètre par seconde. ديما كنقيسو حتى ل le front. فالتمرين، la perturbation خرجات من S فt égale zéro، وفt un égale zéro virgule cinq seconde، le front F كاين عند un virgule cinq mètre. ماشي Q، Q هي اللخر ديال la perturbation. v égale un virgule cinq sur zéro virgule cinq، كتعطي trois mètres par seconde.",
      centre=[("v = d/Δt (d mesurée jusqu'au front)", "ديما كنقيسو حتى ل le front"),
              ("v = SF/t₁ = 1,5/0,5 = 3 m/s", "كتعطي trois mètres par seconde")],
      pointage=[{"mot": "عندنا deux photos", "commande": "play_until", "parametres": {"moment": "fin"}},
                {"mot": "le front مشا zéro virgule huit mètre", "repere": "distance_d"},
                {"mot": "ديما كنقيسو حتى ل le front", "cible": "centre:0"},
                {"mot": "كتعطي trois mètres par seconde", "cible": "centre:1"}]),
    diapo_sim("ex_res8_5", "Question 5 : L = v·θ",
      "Simulation : L = 1,0 × 0,4 = 0,4 m. Exercice : L = 1,5 − 1,2 = 0,3 m, donc θ = L/v = 0,3/3 = 0,1 s.",
      CORDE + "?vue=longueur", "Sur l'aspect on lit L ; sur le film d'un point on lit θ",
      "كل perturbation عندها le front وعندها اللخر. فla simulation، شوف la perturbation كاملة فوق la corde: الطول ديالها L égale zéro virgule quatre mètre. ودابا النقطة M: كتبقى كتتحرك المدة teta égale zéro virgule quatre seconde. فهاد المدة، le front كيمشي v fois teta: L égale v fois teta. فالتمرين، كنقراو L من Q حتى ل F: un virgule cinq moins un virgule deux، يعني zéro virgule trois mètre. إذن teta égale L sur v، zéro virgule trois sur trois، كتعطي zéro virgule un seconde.",
      centre=[("L = v·θ ⇒ θ = L/v", "L égale v fois teta"),
              ("θ = 0,3/3 = 0,1 s", "كتعطي zéro virgule un seconde")],
      pointage=[{"mot": "شوف la perturbation كاملة", "commande": "play_until", "parametres": {"moment": "toute_sur_corde"}},
                {"mot": "الطول ديالها L", "repere": "longueur_l"},
                {"mot": "ودابا النقطة M", "commande": "play_until", "parametres": {"moment": "m_revenu"}},
                {"mot": "كتبقى كتتحرك المدة teta", "repere": "duree_theta"},
                {"mot": "L égale v fois teta", "cible": "centre:0"},
                {"mot": "كتعطي zéro virgule un seconde", "cible": "centre:1"}]),
    diapo_sim("ex_res8_6", "Question 6 : arrivée en M, puis retour au repos",
      "M est atteint après τ = SM/v, bouge pendant θ, et revient au repos à t₂ = τ + θ = 0,7 + 0,1 = 0,8 s.",
      CORDE + "?vue=longueur&depart=source_monte", "M est atteint, bouge pendant θ, puis revient au repos",
      "النقطة M، فوقاش كتبدا تتحرك، وفوقاش كتوقف؟ فla simulation، M بعيدة على S ب zéro virgule cinq mètre، و v égale un mètre par seconde. شوف: la perturbation وصلات ل M من بعد tau égale zéro virgule cinq seconde. من بعد، M كتبقى كتتحرك المدة teta. شوف: M رجعات لبلاصتها، فt M plus teta. فالتمرين، tau égale SM sur v، يعني deux virgule un sur trois، كتعطي zéro virgule sept seconde. ومن بعد teta égale zéro virgule un seconde: t deux égale zéro virgule sept plus zéro virgule un، يعني zéro virgule huit seconde.",
      centre=[("τ = SM/v = 2,1/3 = 0,7 s", "كتعطي zéro virgule sept seconde"),
              ("t₂ = τ + θ = 0,8 s", "يعني zéro virgule huit seconde")],
      pointage=[{"mot": "شوف: la perturbation وصلات ل M", "commande": "play_until", "parametres": {"moment": "m_atteint"}},
                {"mot": "شوف: la perturbation وصلات ل M", "repere": "point_m"},
                {"mot": "شوف: M رجعات لبلاصتها", "commande": "play_until", "parametres": {"moment": "m_revenu"}},
                {"mot": "شوف: M رجعات لبلاصتها", "repere": "duree_theta"},
                {"mot": "كتعطي zéro virgule sept seconde", "cible": "centre:0"},
                {"mot": "يعني zéro virgule huit seconde", "cible": "centre:1"}]),
  ]),
  "facile": deck("facile", "Plus facile, pour s'entraîner", [
    qcm_facile("fa_res8_1", "Plus facile : la définition", "سؤال ساهل على la définition ديال l'onde longitudinale.",
      "Une onde mécanique est longitudinale lorsque la direction de la perturbation est…",
      ["parallèle à la direction de propagation", "perpendiculaire à la direction de propagation", "toujours verticale"], 0, {
        "0": {"juste": rep("برافو! la perturbation و la propagation فنفس الاتجاه: longitudinale.", "Juste : perturbation parallèle à la propagation.")},
        "1": {"1": rep("perpendiculaire، هادي هي l'onde transversale، بحال la corde. عاود.", "Perpendiculaire, c'est l'onde transversale (la corde). Réessaie."),
              "2": rep("الجواب هو parallèle à la direction de propagation. perpendiculaire هي transversale.", "Réponse : parallèle ; perpendiculaire définit l'onde transversale.")},
        "2": {"1": rep("ماشي مسألة ديال الفوق والتحت. قارن la perturbation مع la propagation. عاود.", "Ce n'est pas une question de verticale : compare avec la propagation. Réessaie."),
              "2": rep("الجواب هو parallèle à la direction de propagation.", "Réponse : parallèle à la direction de propagation.")}},
      "une onde mécanique est longitudinale، lorsque la direction de la perturbation est ?"),
    vrai_faux_facile("fa_res8_2", "Plus facile : un ressort, deux ondes", "سؤال ساهل على les deux expériences ديال le ressort.",
      "Un long ressort : expérience 1 (spires comprimées suivant l'axe), expérience 2 (S secouée perpendiculairement à l'axe).",
      [("Dans l'expérience 1, l'onde est longitudinale.", True, "Chaque spire va et vient suivant l'axe, direction de la propagation : longitudinale."),
       ("Dans l'expérience 2, l'onde est encore longitudinale, car c'est un ressort.", False, "Le milieu ne décide pas : la spire bouge perpendiculairement à l'axe, l'onde est transversale."),
       ("Dans l'expérience 1, chaque spire est emportée jusqu'à la clochette.", False, "Une onde transporte de l'énergie sans transport de matière : la spire revient à sa place.")]),
    association_facile("fa_res8_3", "Plus facile : la dimension", "سؤال ساهل: ربط كل onde ب la dimension ديالها.",
      "Une onde se propage dans toutes les directions qui lui sont offertes.",
      "Associe chaque onde à sa dimension de propagation.",
      [("1", "l'onde le long du ressort"), ("2", "une ride sur l'eau d'un bassin"), ("3", "le son de la clochette dans la classe")],
      [("a", "une dimension"), ("b", "deux dimensions"), ("c", "trois dimensions")],
      {"1": "a", "2": "b", "3": "c"},
      {"1-a": (True, "Juste : le ressort n'offre qu'une direction.", "صحيح: le ressort عندو غير direction وحدة."),
       "1-b": (False, "Le ressort est une ligne : une seule direction, pas un plan.", "le ressort خط، ماشي سطح."),
       "1-c": (False, "L'onde reste dans le ressort : elle ne s'étale pas dans l'espace.", "l'onde كتبقى فle ressort، ما كتمشيش فالفضاء كامل."),
       "2-a": (False, "La ride s'étale en cercles sur la surface : un plan.", "la ride كتوسع فالسطح ديال الما: un plan."),
       "2-b": (True, "Juste : la surface de l'eau est un plan, deux dimensions.", "صحيح: السطح ديال الما، deux dimensions."),
       "2-c": (False, "La ride reste à la surface : elle ne va pas dans tout le volume.", "la ride كتبقى فالسطح."),
       "3-a": (False, "Toute la classe entend : le son ne suit pas une seule ligne.", "القسم كامل كيسمع، إذن ماشي خط وحيد."),
       "3-b": (False, "Le son monte, descend, va devant et derrière : tout l'espace.", "le son كيمشي فجميع الاتجاهات ديال الفضاء."),
       "3-c": (True, "Juste : le son se propage dans tout l'espace, trois dimensions.", "صحيح: le son، trois dimensions.")},
      "(1 ; a) (2 ; b) (3 ; c) : ressort 1 D, eau 2 D, son 3 D.",
      "الجواب: un مع a، deux مع b، trois مع c."),
    qcm_facile("fa_res8_4", "Plus facile : la célérité", "سؤال ساهل على la célérité.",
      "À t₁ = 0,5 s, le front F est à 1,5 m de S et la fin Q de la perturbation à 1,2 m. La célérité vaut…",
      ["3 m/s", "2,4 m/s", "0,33 m/s"], 0, {
        "0": {"juste": rep("برافو! un virgule cinq sur zéro virgule cinq، كتعطي trois mètres par seconde.", "Juste : v = 1,5/0,5 = 3 m/s.")},
        "1": {"1": rep("خديتي Q، اللخر ديال la perturbation. خاص le front. عاود.", "Tu as pris Q, la fin de la perturbation ; il faut le front F. Réessaie."),
              "2": rep("الجواب هو trois mètres par seconde: SF sur t un.", "Réponse : v = SF/t₁ = 3 m/s.")},
        "2": {"1": rep("قلبتي la relation: v égale la distance sur la durée. عاود.", "Tu as inversé : v = distance / durée. Réessaie."),
              "2": rep("الجواب هو trois mètres par seconde: un virgule cinq sur zéro virgule cinq.", "Réponse : 1,5/0,5 = 3 m/s.")}},
      "le front F est à un virgule cinq mètre de S، à t un égale zéro virgule cinq seconde. la célérité vaut ?"),
    qcm_facile("fa_res8_5", "Plus facile : la durée θ", "سؤال ساهل على la durée teta.",
      "L = 0,3 m et v = 3 m/s. La durée θ pendant laquelle une spire est perturbée vaut…",
      ["0,1 s", "0,9 s", "0,3 s"], 0, {
        "0": {"juste": rep("برافو! teta égale L sur v، zéro virgule trois sur trois، zéro virgule un seconde.", "Juste : θ = L/v = 0,1 s.")},
        "1": {"1": rep("ضربتي L فv. L égale v fois teta، إذن teta كنقسمو. عاود.", "Tu as multiplié L par v ; θ = L/v. Réessaie."),
              "2": rep("الجواب هو zéro virgule un seconde: L sur v.", "Réponse : θ = L/v = 0,1 s.")},
        "2": {"1": rep("L طول، teta مدة. ماشي نفس الحاجة. عاود.", "L est une longueur, θ une durée : il faut diviser par v. Réessaie."),
              "2": rep("الجواب هو zéro virgule un seconde.", "Réponse : θ = 0,3/3 = 0,1 s.")}},
      "L égale zéro virgule trois mètre، v égale trois mètres par seconde. teta vaut ?"),
    qcm_facile("fa_res8_6", "Plus facile : retour au repos", "سؤال ساهل على la date ديال الرجوع للراحة.",
      "τ = 0,7 s et θ = 0,1 s. La spire M revient au repos à la date…",
      ["0,8 s", "0,7 s", "0,6 s"], 0, {
        "0": {"juste": rep("برافو! tau plus teta، zéro virgule huit seconde.", "Juste : t₂ = τ + θ = 0,8 s.")},
        "1": {"1": rep("à zéro virgule sept seconde، M عاد كتبدا تتحرك. عاود.", "À τ, M commence seulement à bouger. Réessaie."),
              "2": rep("الجواب هو zéro virgule huit seconde: tau plus teta.", "Réponse : τ + θ = 0,8 s.")},
        "2": {"1": rep("نقصتي teta، والصحيح نزيدوها. عاود.", "Il faut ajouter θ, pas la retrancher. Réessaie."),
              "2": rep("الجواب هو zéro virgule huit seconde.", "Réponse : τ + θ = 0,8 s.")}},
      "tau égale zéro virgule sept seconde، teta égale zéro virgule un seconde. M revient au repos à ?"),
  ]),
  "similaire": {
    "id": ID + "_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": INTRO.replace("t₁. À", "t₁ = 0,4 s. À"),
      "intro_dit": "نفس التمرين، بقيم أخرى. la figure un كتعطي l'aspect ديال le ressort فt un égale zéro virgule quatre seconde، و la spire M بعيدة على S ب deux virgule deux mètre.",
      "figures": [FIGb],
      "donnees": ["Longueur du ressort : 2,4 m", "Date de la figure 1 : t₁ = 0,4 s",
                  "La perturbation part de S à la date t = 0", "Spire M du ressort : SM = 2,2 m",
                  "Le ressort est un milieu homogène"],
      "questions": [
        P(question_semblable("1", "Définir une onde mécanique longitudinale.",
          phrase(ATT1), ["onde mécanique", "milieu matériel", "direction de la perturbation", "parallèle à", "direction de propagation"],
          ["perpendiculaire à la direction de propagation"],
          corr([("1 : Onde mécanique : propagation d'une perturbation dans un milieu matériel ; longitudinale : perturbation parallèle à la propagation.", "parallèle à la direction de propagation")],
               "une onde mécanique هي la propagation d'une perturbation dans un milieu matériel، وكتكون longitudinale إلى كانت la direction de la perturbation parallèle à la direction de propagation.")), 0.25),
        P(question_semblable("2", "Préciser, en justifiant, si l'onde est transversale ou longitudinale dans l'expérience 1, puis dans l'expérience 2.",
          phrase(ATT2), ["suivant l'axe", "perpendiculairement à l'axe", "longitudinale", "transversale", "donc"],
          ["un ressort porte toujours une onde longitudinale"],
          corr([("2 : Expérience 1 : spire parallèle à la propagation, longitudinale.", "إذن longitudinale"),
                ("Expérience 2 : spire perpendiculaire à la propagation, transversale.", "إذن transversale")],
               "فl'expérience un، la spire كتتحرك على l'axe، فاتجاه la propagation، إذن longitudinale. فl'expérience deux، كتتحرك perpendiculairement، إذن transversale.")), 0.5),
        P(question_semblable("3", "Le son de la clochette est-il une onde transversale ou longitudinale ? Préciser, en justifiant, la dimension de propagation de l'onde le long du ressort, puis celle du son dans l'air.",
          phrase(ATT3), ["compressions et dilatations", "longitudinale", "une dimension", "trois dimensions"],
          ["le son est une onde transversale", "deux dimensions pour le son"],
          corr([("3 : Son : longitudinal (compressions et dilatations de l'air dans la direction de propagation).", "les compressions و les dilatations"),
                ("Ressort : une dimension ; son dans l'air : trois dimensions.", "trois dimensions")],
               "le son longitudinale: les compressions و les dilatations ديال الهوا. le ressort: une dimension. le son فالهوا: trois dimensions.")), 0.5),
        P(question_semblable("4", "En exploitant la figure 1, déterminer la célérité v de l'onde le long du ressort (expérience 1).",
          valeur("v", 4, "m/s", "SF = 1,6 m pendant t₁ = 0,4 s ; v = SF/t₁ = 1,6/0,4 = 4 m/s"),
          ["v = d/Δt", "SF", "t₁", "m/s"], ["v = SQ/t₁", "v = 1,0/0,4"],
          corr([("4 : SF = 1,6 m ; v = SF/t₁ = 1,6/0,4", "un virgule six sur zéro virgule quatre"), ("v = 4 m/s", "quatre mètres par seconde")],
               "SF égale un virgule six mètre. v égale SF sur t un، يعني un virgule six sur zéro virgule quatre، كتعطي quatre mètres par seconde.")), 0.75),
        P(question_semblable("5", "Lire sur la figure 1 la longueur L de la zone perturbée, puis en déduire la durée θ pendant laquelle une spire est perturbée.",
          valeur("θ", 0.15, "s", "L = 1,6 − 1,0 = 0,6 m ; θ = L/v = 0,6/4 = 0,15 s"),
          ["L = SF − SQ", "θ = L/v", "s"], ["θ = L·v", "θ = 0,6 s"],
          corr([("5 : L = 1,6 − 1,0 = 0,6 m", "L égale zéro virgule six mètre"), ("θ = L/v = 0,6/4 = 0,15 s", "zéro virgule quinze seconde")],
               "L égale un virgule six moins un، يعني L égale zéro virgule six mètre. teta égale L sur v، zéro virgule six sur quatre، كتعطي zéro virgule quinze seconde.")), 0.5),
        P(question_semblable("6", "La spire M est à la distance SM = 2,2 m de S. Calculer le retard τ de son mouvement par rapport à S, puis la date t₂ à laquelle M revient au repos.",
          valeur("t₂", 0.7, "s", "τ = SM/v = 2,2/4 = 0,55 s ; t₂ = τ + θ = 0,55 + 0,15 = 0,7 s"),
          ["τ = SM/v", "t₂ = τ + θ", "s"], ["t₂ = τ", "t₂ = τ − θ"],
          corr([("6 : τ = SM/v = 2,2/4 = 0,55 s", "zéro virgule cinquante-cinq seconde"), ("t₂ = τ + θ = 0,55 + 0,15 = 0,7 s", "zéro virgule sept seconde")],
               "tau égale deux virgule deux sur quatre، كتعطي zéro virgule cinquante-cinq seconde. t deux égale tau plus teta، كتعطي zéro virgule sept seconde.")), 0.75),
      ]}}
}

# --- Corrections de l'audit du 12/12/2026 (mêmes textes que le JSON publié) ---
_AUDIT_1212 = [('ex_res8_4', 'Simulation : d = 0,8 m en 0,8 s, v = 1 m/s. Exercice : le front F est à 1,5 m de S à t₁ = 0,5 s ; v = 1,5/0,5 = 3 m/s.', 'Exercice : le front F est à 1,5 m de S à t₁ = 0,5 s : v = SF/t₁ = 1,5/0,5 = 3 m/s.', 1), ('ex_res8_5', 'Simulation : L = 1,0 × 0,4 = 0,4 m. Exercice : L = 1,5 − 1,2 = 0,3 m, donc θ = L/v = 0,3/3 = 0,1 s.', 'Exercice : L = QF = 1,5 − 1,2 = 0,3 m, donc θ = L/v = 0,3/3 = 0,1 s.', 1)]


def _audit_noeud(o, ident):
    if isinstance(o, dict):
        if o.get("id") == ident:
            return o
        for v in o.values():
            r = _audit_noeud(v, ident)
            if r is not None:
                return r
    elif isinstance(o, list):
        for v in o:
            r = _audit_noeud(v, ident)
            if r is not None:
                return r
    return None


def _audit_rep(o, a, b):
    n = 0
    if isinstance(o, dict):
        for k, v in o.items():
            if isinstance(v, str) and a in v:
                o[k] = v.replace(a, b); n += v.count(a)
            else:
                n += _audit_rep(v, a, b)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            if isinstance(v, str) and a in v:
                o[i] = v.replace(a, b); n += v.count(a)
            else:
                n += _audit_rep(v, a, b)
    return n


for _p, _a, _b, _n in _AUDIT_1212:
    if _p is None:
        _r = EX
    elif _p == "E":
        _r = EX["enonce"]
    elif _p == "S":
        _r = EX["similaire"]
    elif _p[:2] in ("E:", "S:"):
        _en = EX["enonce"] if _p[0] == "E" else EX["similaire"]["enonce"]
        _r = next(q for q in _en["questions"] if q["id"] == _p[2:])
    else:
        _r = _audit_noeud(EX, _p)
    if _audit_rep(_r, _a, _b) != _n:
        print("audit 12/12 : texte non retrouvé :", _a[:60])
# --- fin des corrections de l'audit ---


if __name__ == "__main__":
    ecrire(EX)
