# Exercice moyen de physique (ch. 4, décroissance radioactive) n° 10 : lire un diagramme (N, Z) des noyaux légers —
# lecture d'un point, isotopes sur une verticale, prévision de la stabilité et du type (β⁻ au-dessus de la vallée, β⁺
# au-dessous, α pour les noyaux lourds), équation et place du noyau fils, « choisir l'affirmation juste ».
# Écrit en Python pour un JSON sûr (outils communs : scripts/exercices/outils_ex.py).
#
# Sources comparées (lecture seule, rien de copié) :
#  - carte_national.json « phys_ch4_radioactivite/C2 » : 2025 N ex. 2 q. 1 (0,5 pt) « Choisir parmi les affirmations
#    suivantes l'affirmation juste » (affirmation juste : « dans le diagramme (N, Z), les isotopes sont sur une ligne
#    perpendiculaire à l'axe des Z ») ; pièges « ne pas confondre Z et N = A − Z » ; attendus « vérifier chaque
#    affirmation par sa définition ; isotopes : même Z ; une seule affirmation juste ».
#    « …/C5 » 2024 R : diagramme lu point par point (Z, A), flèches → type ; piège « ne pas inverser les axes ».
#    « …/C4 » (secondaire) : écrire l'équation et préciser le type (2025 N cadmium 107, β⁺).
#  - exploration radioactivite.json : cas_types « diagramme » (lire (Z, N), A = N + Z ; β⁻ : Z + 1, N − 1 ; β⁺ : Z − 1,
#    N + 1 ; α : Z − 2, N − 2), « isotopes » (même verticale) ; pièges « lit le diagramme à l'envers », « stable si N = Z »
#    (les lourds stables ont N > Z) ; a_ne_pas_dire « zone β⁺ : N < Z » → « trop de protons par rapport aux noyaux
#    stables de même Z » ; exclus : capture électronique, émission de proton (nos diagrammes : stable, β⁻, β⁺, α).
#  - simulation segre.html (vues vallee, isotopes, zones ; noyau-curseur réglé par noyau_Z / noyau_N) : Z en abscisse,
#    N en ordonnée, comme notre document ; mêmes noyaux stables (table STABLES de la simulation).
# Données réelles : stables ¹H … ²⁶Mg (table de la simulation) ; ¹⁴₆C β⁻ ; ¹⁵₈O β⁺ ; ²⁴₁₁Na β⁻ ; ¹⁵₇N stable ;
# ²²⁶₈₈Ra α. Similaire : ¹⁶₇N β⁻ ; ¹⁷₉F β⁺ ; ²⁸₁₂Mg β⁻ ; ¹⁷₈O stable ; ²³⁸₉₂U α.
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from outils_ex import *

ID = "phys_ex_ch4_segre_10"
SIM = "/media/simulations/physics/radioactivite-tableau/segre.html"
_SUP = str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹")
_SUB = str.maketrans("-0123456789", "₋₀₁₂₃₄₅₆₇₈₉")


def noy(A, Z, X):
    return f"{str(A).translate(_SUP)}{str(Z).translate(_SUB)}{X}"


SYM = {1: "H", 2: "He", 3: "Li", 4: "Be", 5: "B", 6: "C", 7: "N", 8: "O", 9: "F", 10: "Ne", 11: "Na", 12: "Mg"}
# noyaux stables (Z → N), même table que segre.html
STABLES = {1: [0, 1], 2: [1, 2], 3: [3, 4], 4: [5], 5: [5, 6], 6: [6, 7], 7: [7, 8], 8: [8, 9, 10], 9: [10],
           10: [10, 11, 12], 11: [12], 12: [12, 13, 14]}


def zone(Z, N):
    """Même règle que la simulation (Z ≤ 82) : stable, sinon au-dessus du centre de la vallée → β⁻, au-dessous → β⁺."""
    if N in STABLES[Z]:
        return "stable"
    c = sum(STABLES[Z]) / len(STABLES[Z])
    return "beta_moins" if N > c else "beta_plus"


def fils_beta_plus(Z, N):
    return Z - 1, N + 1


# ---------- données (choisies d'abord, puis vérifiées) ----------
# exercice
PTS = {"¹⁴₆C": (6, 8), "X": (8, 7), "²⁴₁₁Na": (11, 13)}
STABLE_LABEL = ("¹²₆C", (6, 6))
ZX, NX = PTS["X"]
AX = ZX + NX
FZ, FN = fils_beta_plus(ZX, NX)
assert AX == 15 and SYM[ZX] == "O"
assert zone(6, 8) == "beta_moins" and zone(ZX, NX) == "beta_plus" and zone(11, 13) == "beta_moins" and zone(6, 6) == "stable"
assert (FZ, FN) == (7, 8) and zone(FZ, FN) == "stable"
# similaire
PTS_B = {"¹⁶₇N": (7, 9), "Y": (9, 8), "²⁸₁₂Mg": (12, 16)}
STABLE_LABEL_B = ("¹⁴₇N", (7, 7))
ZY, NY = PTS_B["Y"]
AY = ZY + NY
FZB, FNB = fils_beta_plus(ZY, NY)
assert AY == 17 and SYM[ZY] == "F"
assert zone(7, 9) == "beta_moins" and zone(ZY, NY) == "beta_plus" and zone(12, 16) == "beta_moins" and zone(7, 7) == "stable"
assert (FZB, FNB) == (8, 9) and zone(FZB, FNB) == "stable"

O15, N15, F17, O17 = noy(15, 8, "O"), noy(15, 7, "N"), noy(17, 9, "F"), noy(17, 8, "O")
EP = noy(0, 1, "e")


def diagramme(pts, stable_label, zmax, nmax, titre):
    """Diagramme (N, Z) : Z en abscisse, N en ordonnée (comme segre.html) ; vallée = bande + carrés des noyaux stables ;
    droite N = Z en pointillé ; les noyaux de l'énoncé en points nommés."""
    els = []
    zs = [Z for Z in STABLES if Z <= zmax]
    bas = [[Z, max(min(STABLES[Z]) - 0.5, 0)] for Z in zs]          # bande coupée à N = 0 (axe)
    haut = [[Z, max(STABLES[Z]) + 0.5] for Z in reversed(zs)]
    # bouts de la bande : une demi-case avant le premier Z et après le dernier, pour couvrir les carrés des bords
    bas = [[zs[0] - 0.45, bas[0][1]]] + bas + [[zs[-1] + 0.45, bas[-1][1]]]
    haut = [[zs[-1] + 0.45, haut[0][1]]] + haut + [[zs[0] - 0.45, haut[-1][1]]]
    els.append({"f": "ligne", "pts": bas + haut, "ferme": True, "couleur": "faible", "remplir": "faible"})
    for Z in zs:
        for N in STABLES[Z]:
            if N <= nmax:
                els.append({"f": "rect", "de": [Z - 0.3, max(N - 0.3, 0)], "a": [Z + 0.3, N + 0.3], "couleur": "blanc", "remplir": "blanc"})
    els.append({"f": "courbe", "expr": "x", "de": 0, "a": min(zmax, nmax), "couleur": "cyan", "trait": "pointille",
                "texte": "N = Z", "texte_x": min(zmax, nmax) - 1.2, "pos": "se"})
    nom, (zs_, ns_) = stable_label
    els.append({"f": "texte", "at": [zs_ - 0.55, ns_ - 0.15], "t": nom, "couleur": "vert", "ancre": "droite"})
    for t, (Z, N) in pts.items():
        els.append({"f": "point", "at": [Z, N], "couleur": "rose", "t": t, "pos": "no" if Z < zmax - 1 else "o"})
    els.append({"f": "texte", "at": [1.0, nmax - 1.0], "t": "■ noyaux stables (vallée de stabilité)", "couleur": "blanc", "ancre": "gauche", "taille": "petit"})
    els.append({"f": "texte", "at": [1.0, nmax - 2.2], "t": "● noyaux étudiés", "couleur": "rose", "ancre": "gauche", "taille": "petit"})
    return figure_courbe(titre, axe("Z", 0, zmax, None, list(range(0, zmax + 1, 2))),
                         axe("N", 0, nmax, None, list(range(0, nmax + 1, 2))), els,
                         legende="Z (nombre de protons) en abscisse, N (nombre de neutrons) en ordonnée ; un carré = un noyau stable ; "
                                 "la bande grise est la vallée de stabilité ; pointillé : droite N = Z.",
                         ratio=round(nmax / zmax, 2))


def pt(q, p):
    q["points"] = p
    return q


ATT3 = ("¹⁴₆C : N = 8, au-dessus des noyaux stables du carbone (N = 6 et 7) : trop de neutrons, instable, émetteur β⁻. "
        "X (¹⁵₈O) : N = 7, au-dessous des noyaux stables de l'oxygène (N = 8, 9, 10) : trop de protons, instable, émetteur β⁺. "
        "²⁴₁₁Na : N = 13, au-dessus du noyau stable du sodium (N = 12) : trop de neutrons, instable, émetteur β⁻.")
ATT3B = ("¹⁶₇N : N = 9, au-dessus des noyaux stables de l'azote (N = 7 et 8) : trop de neutrons, émetteur β⁻. "
         "Y (¹⁷₉F) : N = 8, au-dessous du noyau stable du fluor (N = 10) : trop de protons, émetteur β⁺. "
         "²⁸₁₂Mg : N = 16, au-dessus des noyaux stables du magnésium (N = 12, 13, 14) : trop de neutrons, émetteur β⁻.")
QCM = ["A. Sur le diagramme, les isotopes du carbone sont sur une droite parallèle à l'axe des Z.",
       "B. Tous les noyaux stables du diagramme sont sur la droite N = Z.",
       "C. Le radium ²²⁶₈₈Ra, noyau lourd situé au-delà du plomb (Z > 82), est émetteur α.",
       "D. Un noyau situé au-dessus de la vallée de stabilité a trop de protons : il est émetteur β⁺."]
QCM_B = ["A. L'uranium ²³⁸₉₂U, noyau lourd situé au-delà du plomb (Z > 82), est émetteur α.",
         "B. Sur le diagramme, les isotopes de l'azote sont sur une droite perpendiculaire à l'axe des N.",
         "C. Un noyau situé au-dessous de la vallée de stabilité a trop de neutrons : il est émetteur β⁻.",
         "D. Pour les noyaux lourds stables, le nombre de neutrons N est égal au nombre de protons Z."]

EX = {
  "id": ID, "type": "exercice", "version": 1, "status": "published",
  "matiere": "physique", "chapitre": "radioactivite", "cours": "phys_ch4_radioactivite",
  "titre": "Lire le diagramme (N, Z) : stabilité et type de désintégration", "niveau": "moyen", "duree_min": 22,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre ou d'une série).",
  "competences": ["Lire les coordonnées (Z, N) d'un noyau sur le diagramme (N, Z) et en déduire A",
                  "Placer des isotopes sur le diagramme (verticale, perpendiculaire à l'axe des Z)",
                  "Prévoir la stabilité et le type de désintégration (β⁻ au-dessus de la vallée, β⁺ au-dessous, α pour les noyaux lourds)",
                  "Écrire une équation β⁺ et placer le noyau fils"],
  "enonce": {
    "intro": ("Le document représente une partie du diagramme (N, Z) des noyaux légers : en abscisse le nombre de charge Z, en ordonnée "
              "le nombre de neutrons N. Les carrés sont les noyaux stables ; ils forment la vallée de stabilité. Trois noyaux "
              "radioactifs sont placés en points : le carbone 14 (¹⁴₆C), le sodium 24 (²⁴₁₁Na) et un noyau X."),
    "intro_dit": ("دابا نقراو l'énoncé. le document هو جزء من le diagramme N Z ديال les noyaux légers: فالمحور اللي ناعس le nombre de charge Z، "
                  "وفالمحور اللي واقف le nombre de neutrons N. les carrés هوما les noyaux stables، وكيكونو la vallée de stabilité. "
                  "وعندنا trois noyaux radioactifs مرسومين بنقط: le carbone quatorze، le sodium vingt-quatre، و un noyau X."),
    "figures": [diagramme(PTS, STABLE_LABEL, 13, 16, "Document : diagramme (N, Z) des noyaux légers")],
    "donnees": ["Z : 6 C ; 7 N ; 8 O ; 9 F ; 10 Ne ; 11 Na ; 12 Mg",
                f"Particules : noyau d'hélium ⁴₂He ; électron ⁰₋₁e ; positon {EP}"],
    "questions": [
      pt(question("1", "Lire sur le diagramme le nombre de charge Z et le nombre de neutrons N du noyau X. En déduire son nombre de nucléons A et l'identifier.",
        "Question une: قرا فle diagramme Z و N ديال le noyau X. استنتج A، وعرف X.",
        valeur("A", AX, "nucléons", f"Z = 8 (abscisse) et N = 7 (ordonnée) ; X est {O15}, avec A = Z + N = 8 + 7 = {AX} nucléons"),
        ["abscisse", "ordonnée", "Z = 8", "N = 7", "A = Z + N", "nucléons", "oxygène O", "donc", "lecture"],
        ["Z = 7 et N = 8", "A = N − Z", "A = 8"],
        [aide("Nomme d'abord les axes : Z se lit en bas (abscisse), N à gauche (ordonnée). Descends du point X vers l'axe des Z, puis va vers l'axe des N.",
              "سمي الأول les axes: Z كيتقرا لتحت، l'abscisse، و N على اليسار، l'ordonnée. نزل من النقطة X ل l'axe des Z، ومن بعد مشي ل l'axe des N."),
         aide("A compte tous les nucléons : A = Z + N. C'est Z qui donne l'élément (voir la liste des Z).",
              "A كيحسب كاع les nucléons: A égale Z plus N. و Z هو اللي كيعطيك l'élément، شوف la liste ديال Z.")],
        corr([("1 : lecture : Z = 8 (abscisse), N = 7 (ordonnée)", "Z égale huit"),
              ("A = Z + N = 8 + 7 = 15 nucléons", "quinze nucléons"),
              (f"Z = 8 : oxygène ; X = {O15}", "l'oxygène quinze")],
             "Question une. على l'axe des Z نقراو Z égale huit، وعلى l'axe des N نقراو N égale sept. A égale Z plus N، huit plus sept، كتعطي quinze nucléons. Z égale huit هو l'oxygène: X هو l'oxygène quinze."),
        "ex10_1", "fa10_1"), 0.5),
      pt(question("2", "Parmi les noyaux nommés sur le diagramme, citer deux isotopes. Comment sont placés des isotopes sur le diagramme (N, Z) ? Justifier.",
        "Question deux: من بين les noyaux المكتوبين فle diagramme، عطي deux isotopes. وكيفاش كيبانو les isotopes فle diagramme؟ علل.",
        phrase("¹²₆C et ¹⁴₆C sont des isotopes : même Z = 6, N différents (6 et 8), donc A différents (12 et 14). "
               "Des isotopes ont la même abscisse Z : ils sont sur une même droite verticale, perpendiculaire à l'axe des Z."),
        ["¹²₆C", "¹⁴₆C", "même Z", "même abscisse", "verticale", "perpendiculaire à l'axe des Z", "N différents", "isotopes", "donc"],
        ["parallèle à l'axe des Z", "même N", "même A"],
        [aide("Des isotopes ont le même Z. Sur ce diagramme, Z est l'abscisse : que partagent deux points de même abscisse ?",
              "les isotopes عندهم نفس Z. فهاد le diagramme، Z هو l'abscisse: deux points عندهم نفس l'abscisse، فين كيكونو؟"),
         aide("Cherche deux noyaux nommés qui ont le même Z (même nombre du bas dans leur symbole).",
              "قلب على deux noyaux مكتوبين عندهم نفس Z، نفس العدد اللي التحت فle symbole.")],
        corr([("2 : ¹²₆C et ¹⁴₆C : même Z = 6, N différents (6 et 8) : isotopes", "نفس Z égale six"),
              ("Même abscisse Z : sur une même verticale, perpendiculaire à l'axe des Z", "perpendiculaire à l'axe des Z")],
             "Question deux. le carbone douze و le carbone quatorze: نفس Z égale six، و N مختلف، six et huit. إذن des isotopes. عندهم نفس l'abscisse: كاينين على نفس الخط العمودي، perpendiculaire à l'axe des Z."),
        "ex10_2", "fa10_2"), 0.5),
      pt(question("3", "En exploitant le diagramme, préciser pour chacun des noyaux ¹⁴₆C, X et ²⁴₁₁Na s'il est stable, et prévoir son type de désintégration (β⁻ ou β⁺). Justifier.",
        "Question trois: استعمل le diagramme، وقول ل كل noyau واش stable، وشنو le type ديال la désintégration ديالو، bêta moins ولا bêta plus. علل.",
        phrase(ATT3),
        ["au-dessus de la vallée", "au-dessous de la vallée", "trop de neutrons", "trop de protons", "instable", "β⁻", "β⁺",
         "noyaux stables de même Z", "car", "donc"],
        ["stable car N ≈ Z", "au-dessus : β⁺", "α"],
        [aide("Pour chaque point, regarde les carrés stables sur la même verticale (même Z) : le point est-il au-dessus ou au-dessous d'eux ?",
              "ل كل نقطة، شوف les carrés stables اللي على نفس الخط العمودي، نفس Z: واش النقطة فوق هاد les carrés ولا تحت منهم؟"),
         aide("Au-dessus de la vallée : trop de neutrons, un neutron devient proton (β⁻). Au-dessous : trop de protons, un proton devient neutron (β⁺).",
              "فوق la vallée: بزاف ديال les neutrons، neutron كيولي proton، bêta moins. تحت la vallée: بزاف ديال les protons، proton كيولي neutron، bêta plus.")],
        corr([("3 : ¹⁴₆C : N = 8 au-dessus des stables (6, 7) : instable, β⁻", "le carbone quatorze فوق la vallée"),
              ("X = ¹⁵₈O : N = 7 au-dessous des stables (8, 9, 10) : instable, β⁺", "l'oxygène quinze تحت la vallée"),
              ("²⁴₁₁Na : N = 13 au-dessus du stable (12) : instable, β⁻", "le sodium vingt-quatre فوق la vallée")],
             "Question trois. le carbone quatorze فوق la vallée: N égale huit، و les carbones stables عندهم six et sept. بزاف ديال les neutrons: bêta moins. l'oxygène quinze تحت la vallée: N égale sept، و les oxygènes stables عندهم huit، neuf et dix. بزاف ديال les protons: bêta plus. le sodium vingt-quatre فوق la vallée: N égale treize، و le sodium stable عندو douze: bêta moins."),
        "ex10_3", "fa10_3"), 0.75),
      pt(question("4", "Écrire l'équation de la désintégration du noyau X, puis donner les coordonnées (Z, N) du noyau fils sur le diagramme. Ce noyau fils est-il stable ?",
        "Question quatre: كتب l'équation ديال la désintégration ديال X، ومن بعد عطي les coordonnées Z و N ديال le noyau fils. واش هو stable؟",
        phrase(f"X est émetteur β⁺ : {O15} → ᴬ_Z Y + {EP}. Soddy : 15 = A + 0, donc A = 15 ; 8 = Z + 1, donc Z = 7 : azote. "
               f"{O15} → {N15} + {EP}. Le fils a Z = 7 et N = 15 − 7 = 8 : le point (7, 8), un carré de la vallée : il est stable."),
        ["β⁺", EP, "15 = A + 0", "8 = Z + 1", "Z = 7", "N = A − Z", "(Z − 1, N + 1)", "carré stable", "donc"],
        ["⁰₋₁e", "(Z + 1, N − 1)", "¹⁵₉F"],
        [aide(f"X est émetteur β⁺ (question 3) : la particule est le positon {EP}. Applique les deux lois de Soddy.",
              "X كيدير bêta plus، السؤال trois: la particule هي le positon. طبق les deux lois de Soddy."),
         aide("Le fils a Z − 1 protons et N + 1 neutrons : place ce point et regarde s'il tombe sur un carré.",
              "le fils عندو Z moins un protons، و N plus un neutrons. حط هاد النقطة، وشوف واش طاحت على un carré.")],
        corr([(f"4 : {O15} → ᴬ_Z Y + {EP} ; 15 = A + 0 ; 8 = Z + 1", "l'oxygène quinze كيعطي Y"),
              (f"A = 15, Z = 7 : {O15} → {N15} + {EP}", "l'azote quinze"),
              ("Fils : Z = 7, N = 15 − 7 = 8 : point (7, 8), un carré : stable", "un carré: stable")],
             "Question quatre. l'oxygène quinze كيعطي Y، plus le positon. Soddy: quinze égale A plus zéro، A égale quinze. huit égale Z plus un، Z égale sept: l'azote. l'azote quinze: Z égale sept، و N égale huit. فle diagramme، النقطة sept huit هي un carré: stable."),
        "ex10_4", "fa10_4"), 0.75),
      pt(question("5", "Choisir, parmi les affirmations suivantes, l'affirmation juste :\n" + "\n".join(QCM),
        "Question cinq: اختار من بين les affirmations اللي جاية، l'affirmation الصحيحة.",
        phrase("C. Le radium ²²⁶₈₈Ra, noyau lourd au-delà du plomb (Z > 82), est émetteur α. "
               "A est fausse : les isotopes sont sur une verticale, perpendiculaire à l'axe des Z. "
               "B est fausse : ¹³₆C ou ²³₁₁Na sont stables hors de la droite N = Z. D est fausse : au-dessus de la vallée, trop de neutrons, β⁻."),
        ["C", "noyau lourd", "au-delà du plomb", "α", "perpendiculaire à l'axe des Z", "N ≈ Z pour les légers", "au-dessus : β⁻", "fausse", "car"],
        ["A", "B", "D"],
        [aide("Teste chaque affirmation avec le diagramme et le cours : où sont les isotopes ? Les stables sont-ils tous sur N = Z ? Que fait un noyau au-dessus ?",
              "جرب كل affirmation بle diagramme و le cours: فين كاينين les isotopes؟ واش كاع les stables على N égale Z؟ و le noyau اللي فوق la vallée شنو كيدير؟"),
         aide("Les noyaux très lourds, au-delà du plomb, se désintègrent en émettant un noyau d'hélium.",
              "les noyaux lourds بزاف، من بعد le plomb، كيتفككو وكيخرجو le noyau d'hélium.")],
        corr([("5 : l'affirmation juste est C (noyau lourd au-delà du plomb : α)", "l'affirmation الصحيحة هي C"),
              ("A : verticale, pas parallèle à l'axe des Z ; B : ¹³₆C stable et N ≠ Z ; D : au-dessus : β⁻", "A و B و D غالطين")],
             "Question cinq. l'affirmation الصحيحة هي C: le radium، noyau lourd من بعد le plomb، كيدير alpha. A و B و D غالطين: les isotopes على خط عمودي، le carbone treize stable وماشي على N égale Z، و فوق la vallée كيكون bêta moins."),
        "ex10_5", "fa10_5"), 0.5),
    ]},
  "explication": deck("explication", "Explication animée", [
    diapo_sim("ex10_1", "Question 1 : lire un point du diagramme",
      "Z en abscisse, N en ordonnée ; A = Z + N.",
      SIM + f"?vue=vallee&noyau_Z={ZX}&noyau_N={NX}", "Le diagramme (N, Z) et le noyau-curseur placé en Z = 8, N = 7",
      ("غادي نحطو les noyaux على le diagramme. المحور اللي ناعس، هو Z، les protons. المحور اللي واقف، هو N، les neutrons. "
       "كنرسمو حتى الخط N égale Z. شوف le noyau-curseur: Z égale huit، و N égale sept. "
       "إذن A égale huit plus sept، quinze nucléons. و Z égale huit هو l'oxygène: X هو l'oxygène quinze."),
      [("Z = 8 ; N = 7", "Z égale huit، و N égale sept"), ("A = 8 + 7 = 15 : ¹⁵₈O", "quinze nucléons")],
      [{"mot": "المحور اللي ناعس", "commande": "play_until", "parametres": {"moment": "axes"}},
       {"mot": "المحور اللي ناعس", "repere": "axe_Z"},
       {"mot": "المحور اللي واقف", "repere": "axe_N"},
       {"mot": "كنرسمو حتى الخط", "commande": "play_until", "parametres": {"moment": "droite_N_egal_Z"}},
       {"mot": "شوف le noyau-curseur", "repere": "curseur"},
       {"mot": "Z égale huit، و N égale sept", "cible": "centre:0"},
       {"mot": "quinze nucléons", "cible": "centre:1"}]),
    diapo_sim("ex10_2", "Question 2 : les isotopes sur une verticale",
      "Même Z = même abscisse : une verticale, perpendiculaire à l'axe des Z.",
      SIM + "?vue=isotopes", "Les isotopes du carbone sur la verticale Z = 6",
      ("شوف le diagramme و la vallée. les isotopes ديال le carbone كلهم عندهم Z égale six: نفس l'abscisse. "
       "كاينين على نفس الخط العمودي، perpendiculaire à l'axe des Z. "
       "le carbone douze وسط la vallée، و le carbone quatorze فوقها. هوما بجوج فالتمرين: des isotopes."),
      [("Isotopes : même Z, même abscisse", "نفس l'abscisse"), ("verticale ⟂ axe des Z", "perpendiculaire à l'axe des Z")],
      [{"mot": "شوف le diagramme", "commande": "play_until", "parametres": {"moment": "vallee"}},
       {"mot": "نفس l'abscisse", "cible": "centre:0"},
       {"mot": "كاينين على نفس الخط العمودي", "commande": "play_until", "parametres": {"moment": "ligne_isotopes"}},
       {"mot": "perpendiculaire à l'axe des Z", "cible": "centre:1"},
       {"mot": "le carbone douze وسط la vallée", "repere": "carbone_12"},
       {"mot": "و le carbone quatorze فوقها", "repere": "carbone_14"}]),
    diapo_sim("ex10_3", "Question 3 : au-dessus β⁻, au-dessous β⁺",
      "Au-dessus de la vallée : β⁻ ; au-dessous : β⁺ ; lourds : α.",
      SIM + "?vue=zones&noyau_Z=6&noyau_N=8", "Les zones du diagramme ; le curseur sur le carbone 14",
      ("برا la vallée، كنسولو راسنا: le noyau، شنو اللي عندو كتر من اللازم؟ فوق la vallée، بزاف ديال les neutrons: bêta moins. "
       "تحت la vallée، بزاف ديال les protons: bêta plus. والفوق على اليمين، les noyaux lourds: alpha. "
       "le curseur هو le carbone quatorze: فوق la vallée، bêta moins. بحالو le sodium vingt-quatre. أما X، l'oxygène quinze، تحت la vallée: bêta plus."),
      [("au-dessus : trop de neutrons → β⁻", "فوق la vallée، بزاف ديال les neutrons"), ("au-dessous : trop de protons → β⁺", "تحت la vallée، بزاف ديال les protons")],
      [{"mot": "برا la vallée", "commande": "play_until", "parametres": {"moment": "vallee"}},
       {"mot": "فوق la vallée، بزاف ديال les neutrons", "commande": "play_until", "parametres": {"moment": "zone_beta_moins"}},
       {"mot": "فوق la vallée، بزاف ديال les neutrons", "cible": "centre:0"},
       {"mot": "تحت la vallée، بزاف ديال les protons", "commande": "play_until", "parametres": {"moment": "zone_beta_plus"}},
       {"mot": "تحت la vallée، بزاف ديال les protons", "cible": "centre:1"},
       {"mot": "والفوق على اليمين", "commande": "play_until", "parametres": {"moment": "zone_alpha"}},
       {"mot": "le curseur هو le carbone quatorze", "repere": "curseur"}]),
    diapo_sim("ex10_4", "Question 4 : β⁺ ramène X vers la vallée",
      "β⁺ : (Z, N) → (Z − 1, N + 1).",
      SIM + f"?vue=zones&noyau_Z={ZX}&noyau_N={NX}", "Les trois flèches : β⁻, β⁺ et α ; le curseur sur X",
      ("كل désintégration كتقرب le noyau ل la vallée. شوف les flèches. bêta plus: proton كيولي neutron، إذن Z كينقص ب un، و N كيزيد ب un: "
       "خطوة لليسار، وخطوة لفوق. فالتمرين، X: Z égale huit و N égale sept. le fils: Z égale sept، و N égale huit. "
       "l'équation: l'oxygène quinze كيعطي l'azote quinze plus le positon. النقطة sept huit هي un carré: stable."),
      [("¹⁵₈O → ¹⁵₇N + ⁰₁e", "l'oxygène quinze كيعطي l'azote quinze"), ("fils : (7, 8), stable", "هي un carré: stable")],
      [{"mot": "شوف les flèches", "commande": "play_until", "parametres": {"moment": "fleches"}},
       {"mot": "bêta plus: proton كيولي neutron", "repere": "fleche_beta_plus"},
       {"mot": "فالتمرين، X", "repere": "curseur"},
       {"mot": "l'oxygène quinze كيعطي l'azote quinze", "cible": "centre:0"},
       {"mot": "هي un carré: stable", "cible": "centre:1"}]),
    diapo_sim("ex10_5", "Question 5 : l'affirmation juste",
      "Légers stables : N ≈ Z ; lourds stables : N > Z ; au-delà du plomb : α.",
      SIM + "?vue=vallee", "La vallée suit N = Z pour les légers, puis passe au-dessus pour les lourds",
      ("شوف la vallée. بالنسبة ل les noyaux légers، كتمشي مع الخط N égale Z، ولكن ماشي بالضبط. "
       "بالنسبة ل les noyaux lourds، كتطلع فوق: neutrons كتر من protons. إذن B غالطة. "
       "من بعد le plomb، ما كاينش noyau stable: les noyaux lourds بحال le radium كيديرو alpha. إذن C هي الصحيحة."),
      [("légers : N ≈ Z ; lourds : N > Z", "neutrons كتر من protons"), ("C : ²²⁶₈₈Ra, au-delà du plomb : α", "إذن C هي الصحيحة")],
      [{"mot": "شوف la vallée", "commande": "play_until", "parametres": {"moment": "vallee"}},
       {"mot": "بالنسبة ل les noyaux légers", "commande": "play_until", "parametres": {"moment": "legers"}},
       {"mot": "بالنسبة ل les noyaux lourds", "commande": "play_until", "parametres": {"moment": "lourds"}},
       {"mot": "neutrons كتر من protons", "cible": "centre:0"},
       {"mot": "من بعد le plomb", "repere": "plomb_208"},
       {"mot": "إذن C هي الصحيحة", "cible": "centre:1"}]),
  ]),
  "facile": deck("facile", "Plus facile, pour s'entraîner", [
    qcm_facile("fa10_1", "Plus facile : lire un point", "نتمرنو بسؤال ساهل: قرا النقطة.",
      "Sur le diagramme, Z est en abscisse et N en ordonnée. Le point X est en abscisse 8 et en ordonnée 7. Alors…",
      ["Z = 8, N = 7, A = 15", "Z = 7, N = 8, A = 15", "Z = 8, N = 7, A = 1"], 0, {
        "0": {"juste": rep("مزيان! Z égale huit، N égale sept، و A égale quinze.", "Juste : Z = 8, N = 7, A = Z + N = 15.")},
        "1": {"1": rep("قلبتي les axes: Z هو l'abscisse، لتحت. عاود.", "Tu as inversé les axes : Z est l'abscisse. Réessaie."),
              "2": rep("la réponse: Z égale huit، N égale sept. Z لتحت، N على اليسار.", "Réponse : Z = 8 (abscisse), N = 7 (ordonnée), A = 15.")},
        "2": {"1": rep("A ماشي الفرق: A كيحسب كاع les nucléons. عاود.", "A n'est pas une différence : il compte tous les nucléons. Réessaie."),
              "2": rep("la réponse: A égale Z plus N، quinze.", "Réponse : A = Z + N = 8 + 7 = 15.")}},
      "Le point X est en abscisse huit et en ordonnée sept. Alors ?"),
    vrai_faux_facile("fa10_2", "Plus facile : les isotopes sur le diagramme", "سؤال ساهل: قول واش صحيح ولا غالط.",
      "Diagramme (N, Z) : Z en abscisse, N en ordonnée.", [
        ("¹²₆C et ¹⁴₆C sont sur une même droite verticale.", True, "Même Z = 6, donc même abscisse : une verticale."),
        ("Des isotopes sont sur une droite parallèle à l'axe des Z.", False, "Ils ont le même Z : la droite est perpendiculaire à l'axe des Z."),
        ("¹²₆C et ¹⁴₆C ont le même nombre de neutrons.", False, "Ils ont le même nombre de protons ; N vaut 6 et 8.")]),
    association_facile("fa10_3", "Plus facile : la place et le type", "سؤال ساهل: ربط كل بلاصة مع le type.",
      "Relie la place du noyau sur le diagramme à son comportement.", "Relie chaque place au comportement du noyau.",
      [("1", "au-dessus de la vallée"), ("2", "au-dessous de la vallée"), ("3", "noyau lourd au-delà du plomb")],
      [("a", "émetteur β⁻ (trop de neutrons)"), ("b", "émetteur β⁺ (trop de protons)"), ("c", "émetteur α")],
      {"1": "a", "2": "b", "3": "c"},
      {"1-a": (True, "Oui : au-dessus, trop de neutrons : un neutron devient proton, β⁻.", "مزيان: فوق la vallée، بزاف ديال les neutrons: bêta moins."),
       "1-b": (False, "Au-dessus, c'est trop de neutrons, pas trop de protons.", "لا، فوق la vallée بزاف ديال les neutrons، ماشي les protons."),
       "1-c": (False, "α concerne les noyaux lourds ; au-dessus de la vallée des légers, c'est β⁻.", "لا، alpha ديال les noyaux lourds. فوق la vallée: bêta moins."),
       "2-a": (False, "Au-dessous, il manque des neutrons : trop de protons, c'est β⁺.", "لا، تحت la vallée بزاف ديال les protons: bêta plus."),
       "2-b": (True, "Oui : au-dessous, trop de protons : un proton devient neutron, β⁺.", "مزيان: تحت la vallée، بزاف ديال les protons: bêta plus."),
       "2-c": (False, "α concerne les noyaux lourds, pas les noyaux sous la vallée.", "لا، alpha ديال les noyaux lourds."),
       "3-a": (False, "Les noyaux lourds au-delà du plomb émettent surtout des noyaux d'hélium : α.", "لا، les noyaux lourds من بعد le plomb كيديرو alpha."),
       "3-b": (False, "Au-delà du plomb, c'est α.", "لا، من بعد le plomb كيكون alpha."),
       "3-c": (True, "Oui : noyau lourd au-delà du plomb : α.", "مزيان: noyau lourd من بعد le plomb: alpha.")},
      "Au-dessus → β⁻ ; au-dessous → β⁺ ; lourds au-delà du plomb → α.",
      "فوق la vallée bêta moins، تحت la vallée bêta plus، و les noyaux lourds alpha."),
    qcm_facile("fa10_4", "Plus facile : où va le fils β⁺ ?", "سؤال ساهل: فين كيمشي le fils؟",
      "X est en (Z = 8, N = 7) et se désintègre par β⁺. Le noyau fils est en…", ["(7, 8)", "(9, 6)", "(6, 5)"], 0, {
        "0": {"juste": rep("مزيان! bêta plus: Z moins un، N plus un: sept huit.", "Juste : β⁺ : (Z − 1, N + 1) = (7, 8).")},
        "1": {"1": rep("هادي ديال bêta moins: Z كيزيد. ف bêta plus، proton كيولي neutron. عاود.", "(Z + 1, N − 1), c'est β⁻. Réessaie."),
              "2": rep("la réponse: sept huit. bêta plus: Z moins un، N plus un.", "Réponse : (7, 8) ; β⁺ : Z − 1, N + 1.")},
        "2": {"1": rep("هادي ديال alpha: Z و N كينقصو ب deux. عاود.", "(Z − 2, N − 2), c'est α. Réessaie."),
              "2": rep("la réponse: sept huit. bêta plus: Z moins un، N plus un.", "Réponse : (7, 8).")}},
      "X est en Z égale huit, N égale sept, et fait bêta plus. Le fils est en ?"),
    qcm_facile("fa10_5", "Plus facile : une affirmation juste", "سؤال ساهل: اختار الجملة الصحيحة.",
      "Quelle affirmation est juste ?",
      ["Les noyaux lourds stables ont plus de neutrons que de protons.", "Tous les noyaux stables ont N = Z.", "Un noyau au-dessus de la vallée est émetteur β⁺."], 0, {
        "0": {"juste": rep("مزيان! la vallée كتطلع فوق الخط N égale Z ل les noyaux lourds.", "Juste : pour les lourds stables, N > Z.")},
        "1": {"1": rep("شوف le plomb deux cent huit: quatre-vingt-deux protons et cent vingt-six neutrons، و هو stable. عاود.", "Le plomb 208 est stable avec 82 protons et 126 neutrons. Réessaie."),
              "2": rep("la réponse: les noyaux lourds stables عندهم neutrons كتر من protons.", "Réponse : les lourds stables ont N > Z.")},
        "2": {"1": rep("فوق la vallée، بزاف ديال les neutrons: شنو كيدير؟ عاود.", "Au-dessus : trop de neutrons. Réessaie."),
              "2": rep("la réponse: الجملة الأولى. فوق la vallée كيكون bêta moins.", "Réponse : la première ; au-dessus, c'est β⁻.")}},
      "Quelle affirmation est juste ?"),
  ]),
  "similaire": {
    "id": ID + "_b", "titre": "Même exercice, autres données : azote 16, fluor 17, magnésium 28",
    "enonce": {
      "intro": ("Le document représente une partie du diagramme (N, Z) des noyaux légers : en abscisse le nombre de charge Z, en ordonnée "
                "le nombre de neutrons N. Les carrés sont les noyaux stables ; ils forment la vallée de stabilité. Trois noyaux "
                "radioactifs sont placés en points : l'azote 16 (¹⁶₇N), le magnésium 28 (²⁸₁₂Mg) et un noyau Y."),
      "intro_dit": ("نفس التمرين، بقيم أخرى. le diagramme N Z ديال les noyaux légers، Z فالمحور اللي ناعس، و N فالمحور اللي واقف. "
                    "وعندنا trois noyaux radioactifs: l'azote seize، le magnésium vingt-huit، و un noyau Y."),
      "figures": [diagramme(PTS_B, STABLE_LABEL_B, 13, 18, "Document : diagramme (N, Z) des noyaux légers")],
      "donnees": ["Z : 6 C ; 7 N ; 8 O ; 9 F ; 10 Ne ; 11 Na ; 12 Mg",
                  f"Particules : noyau d'hélium ⁴₂He ; électron ⁰₋₁e ; positon {EP}"],
      "questions": [
        pt(question_semblable("1", "Lire sur le diagramme le nombre de charge Z et le nombre de neutrons N du noyau Y. En déduire son nombre de nucléons A et l'identifier.",
          valeur("A", AY, "nucléons", f"Z = 9 (abscisse) et N = 8 (ordonnée) ; Y est {F17}, avec A = Z + N = 9 + 8 = {AY} nucléons"),
          ["abscisse", "ordonnée", "Z = 9", "N = 8", "A = Z + N", "nucléons", "fluor F", "donc"],
          ["Z = 8 et N = 9", "A = N − Z"],
          corr([("1 : lecture : Z = 9 (abscisse), N = 8 (ordonnée)", "Z égale neuf"),
                (f"A = Z + N = 9 + 8 = 17 nucléons : Y = {F17}", "dix-sept nucléons")],
               "Z égale neuf، و N égale huit. A égale neuf plus huit، كتعطي dix-sept nucléons. Z égale neuf هو le fluor: Y هو le fluor dix-sept.")), 0.5),
        pt(question_semblable("2", "Parmi les noyaux nommés sur le diagramme, citer deux isotopes. Comment sont placés des isotopes sur le diagramme (N, Z) ? Justifier.",
          phrase("¹⁴₇N et ¹⁶₇N sont des isotopes : même Z = 7, N différents (7 et 9). "
                 "Des isotopes ont la même abscisse Z : ils sont sur une même verticale, perpendiculaire à l'axe des Z."),
          ["¹⁴₇N", "¹⁶₇N", "même Z", "même abscisse", "verticale", "perpendiculaire à l'axe des Z", "N différents", "donc"],
          ["parallèle à l'axe des Z", "même A"],
          corr([("2 : ¹⁴₇N et ¹⁶₇N : même Z = 7, N différents : isotopes", "نفس Z égale sept"),
                ("Même abscisse : sur une verticale, perpendiculaire à l'axe des Z", "perpendiculaire à l'axe des Z")],
               "l'azote quatorze و l'azote seize: نفس Z égale sept، و N مختلف: des isotopes. كاينين على نفس الخط العمودي، perpendiculaire à l'axe des Z.")), 0.5),
        pt(question_semblable("3", "En exploitant le diagramme, préciser pour chacun des noyaux ¹⁶₇N, Y et ²⁸₁₂Mg s'il est stable, et prévoir son type de désintégration (β⁻ ou β⁺). Justifier.",
          phrase(ATT3B),
          ["au-dessus de la vallée", "au-dessous de la vallée", "trop de neutrons", "trop de protons", "instable", "β⁻", "β⁺", "car", "donc"],
          ["stable car N ≈ Z", "au-dessus : β⁺"],
          corr([("3 : ¹⁶₇N : N = 9 au-dessus des stables (7, 8) : β⁻", "l'azote seize فوق la vallée"),
                ("Y = ¹⁷₉F : N = 8 au-dessous du stable (10) : β⁺", "le fluor dix-sept تحت la vallée"),
                ("²⁸₁₂Mg : N = 16 au-dessus des stables (12, 13, 14) : β⁻", "le magnésium vingt-huit فوق la vallée")],
               "l'azote seize فوق la vallée: bêta moins. le fluor dix-sept تحت la vallée: bêta plus. le magnésium vingt-huit فوق la vallée: bêta moins.")), 0.75),
        pt(question_semblable("4", "Écrire l'équation de la désintégration du noyau Y, puis donner les coordonnées (Z, N) du noyau fils sur le diagramme. Ce noyau fils est-il stable ?",
          phrase(f"Y est émetteur β⁺ : {F17} → ᴬ_Z W + {EP}. 17 = A + 0, donc A = 17 ; 9 = Z + 1, donc Z = 8 : oxygène. "
                 f"{F17} → {O17} + {EP}. Le fils a Z = 8 et N = 17 − 8 = 9 : le point (8, 9), un carré de la vallée : stable."),
          ["β⁺", EP, "17 = A + 0", "9 = Z + 1", "Z = 8", "N = A − Z", "(Z − 1, N + 1)", "carré stable", "donc"],
          ["⁰₋₁e", "(Z + 1, N − 1)"],
          corr([(f"4 : {F17} → ᴬ_Z W + {EP} ; 17 = A + 0 ; 9 = Z + 1", "le fluor dix-sept كيعطي W"),
                (f"{F17} → {O17} + {EP} ; fils (8, 9) : un carré, stable", "un carré: stable")],
               "le fluor dix-sept كيعطي W، plus le positon. A égale dix-sept، و Z égale huit: l'oxygène dix-sept. النقطة huit neuf هي un carré: stable.")), 0.75),
        pt(question_semblable("5", "Choisir, parmi les affirmations suivantes, l'affirmation juste :\n" + "\n".join(QCM_B),
          phrase("A. L'uranium ²³⁸₉₂U, noyau lourd au-delà du plomb (Z > 82), est émetteur α. "
                 "B est fausse : les isotopes sont sur une droite perpendiculaire à l'axe des Z (verticale). "
                 "C est fausse : au-dessous de la vallée, trop de protons, β⁺. D est fausse : pour les lourds stables, N > Z."),
          ["A", "noyau lourd", "au-delà du plomb", "α", "perpendiculaire à l'axe des Z", "au-dessous : β⁺", "N > Z", "fausse", "car"],
          ["B", "C", "D"],
          corr([("5 : l'affirmation juste est A (noyau lourd au-delà du plomb : α)", "l'affirmation الصحيحة هي A"),
                ("B : verticale ⟂ axe des Z ; C : au-dessous : β⁺ ; D : lourds stables : N > Z", "B و C و D غالطين")],
               "l'affirmation الصحيحة هي A: l'uranium، noyau lourd، كيدير alpha. B و C و D غالطين.")), 0.5),
      ]}}
}

if __name__ == "__main__":
    pb = ecrire(EX)
    sys.exit(1 if pb else 0)
