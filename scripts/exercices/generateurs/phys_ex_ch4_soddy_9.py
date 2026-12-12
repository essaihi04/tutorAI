# Exercice moyen de physique (ch. 4, décroissance radioactive) n° 9 : le radon 222 des maisons et sa famille ;
# définition de la radioactivité, lois de Soddy, équations α et β⁻, critique d'une équation fausse.
# Écrit en Python pour un JSON sûr (outils communs : scripts/exercices/outils_ex.py).
#
# Sources comparées (lecture seule, rien de copié) :
#  - carte_national.json « phys_ch4_radioactivite/C3 » : « Écrire l'équation de la réaction de désintégration du noyau
#    du tritium » (2023 N), « Écrire l'équation de désintégration du polonium 210 en déterminant A et Z » (2020 N),
#    « Déterminer les nombres A et Z du noyau d'hélium » (2016 N) ; pièges « l'électron β⁻ a Z = −1 et A = 0, ne
#    l'écris pas ⁰₁e », « α est ⁴₂He : A = 4 et Z = 2 » ; attendus « conservation du nombre de masse : 3 = A + 0 ;
#    conservation du nombre de charge : 1 = Z + (−1) ; identification par Z ». « …/C4 » (secondaire) : 2026 N (soufre 35,
#    identifier ᴬ'_Z' e et Y), 2024 N (iridium 192, préciser le type), 2021 N (plutonium 238, identifier le fils).
#    Barème du national : 0,25 à 0,75 par question.
#  - exam 2023 N ex. 2 (tritium β⁻ : équation à 0,25) ; exam 2025 N ex. 2 q. 2 (cadmium 107 : ᴬ_Z e à trouver, type).
#  - exploration radioactivite.json : cas_types « equation » (A puis Z, Z cherché dans l'extrait du tableau), « type » ;
#    pièges « le nombre de protons se conserve » (à ne pas dire), « élément trouvé par A » ; a_ne_pas_dire
#    « conservation de la masse » → « conservation du nombre de nucléons ».
#  - simulations du cours : desintegration.html (types alpha : ²¹⁰₈₄Po → ²⁰⁶₈₂Pb + ⁴₂He ; beta_moins : ¹⁴₆C → ¹⁴₇N + ⁰₋₁e ;
#    soddy ; inconnu : ³²₁₅P → ᴬ_Z X + ⁰₋₁e, tableau 13 Al … 16 S), les valeurs dites sont celles qu'elles écrivent.
# Données réelles (famille de l'uranium 238) : ²²²₈₆Rn α → ²¹⁸₈₄Po ; ²¹⁸₈₄Po α → ²¹⁴₈₂Pb ; ²¹⁴₈₂Pb β⁻ → ²¹⁴₈₃Bi ;
# ²¹⁴₈₃Bi β⁻ → ²¹⁴₈₄Po. Similaire (famille du thorium 232, le « thoron ») : ²²⁰₈₆Rn α → ²¹⁶₈₄Po ; ²¹⁶₈₄Po α → ²¹²₈₂Pb ;
# ²¹²₈₂Pb β⁻ → ²¹²₈₃Bi ; ²¹²₈₃Bi β⁻ → ²¹²₈₄Po (branche β⁻, 64 %).
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from outils_ex import *

ID = "phys_ex_ch4_soddy_9"
SIM = "/media/simulations/physics/radioactivite-tableau/desintegration.html"
_SUP = str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹")
_SUB = str.maketrans("-0123456789", "₋₀₁₂₃₄₅₆₇₈₉")


def noy(A, Z, X):
    return f"{str(A).translate(_SUP)}{str(Z).translate(_SUB)}{X}"


HE, EM, EP = noy(4, 2, "He"), noy(0, -1, "e"), noy(0, 1, "e")

# ---------- données (choisies d'abord, puis vérifiées par Soddy) ----------
TAB = {82: "Pb", 83: "Bi", 84: "Po", 85: "At", 86: "Rn"}
RN = (222, 86)
FILS1 = (RN[0] - 4, RN[1] - 2)                       # α
PB, BI = (214, 82), (214, 83)
PART2 = (PB[0] - BI[0], PB[1] - BI[1])              # particule de ²¹⁴Pb → ²¹⁴Bi
PO = (214, 84)
FAUX_Z = PO[1] + 1                                  # ce que donne l'écriture fausse avec ⁰₁e
assert FILS1 == (218, 84) and TAB[FILS1[1]] == "Po"
assert PART2 == (0, -1)
assert FAUX_Z == 85 != BI[1] and PO[1] + (-1) == BI[1] and PO[0] + 0 == BI[0]
# similaire (famille du thorium 232 : le thoron)
RN2 = (220, 86)
FILS1B = (RN2[0] - 4, RN2[1] - 2)
PB2, BI2, PO2 = (212, 82), (212, 83), (212, 84)
PART2B = (PB2[0] - BI2[0], PB2[1] - BI2[1])
assert FILS1B == (216, 84) and TAB[FILS1B[1]] == "Po" and PART2B == (0, -1)
assert PO2[1] + 1 != BI2[1] and PO2[1] - 1 == BI2[1]

RN222, PO218, PB214, BI214, PO214 = noy(*RN, "Rn"), noy(*FILS1, "Po"), noy(*PB, "Pb"), noy(*BI, "Bi"), noy(*PO, "Po")
RN220, PO216, PB212, BI212, PO212 = noy(*RN2, "Rn"), noy(*FILS1B, "Po"), noy(*PB2, "Pb"), noy(*BI2, "Bi"), noy(*PO2, "Po")


def famille(n1, n3, n4, n5, titre, legende):
    """La chaîne de l'énoncé : n1 –(1)→ X ? –(2)→ n3 –(3)→ n4 –(4)→ n5."""
    els = []
    xs = [0.8, 2.9, 5.0, 7.1, 9.2]
    noms = [n1, "X ?", n3, n4, n5]
    couls = ["orange", "rose", "cyan", "cyan", "vert"]
    for x, n, c in zip(xs, noms, couls):
        els.append({"f": "cercle", "c": [x, 1.3], "r": 0.6, "couleur": c, "remplir": "faible"})
        els.append({"f": "texte", "at": [x, 1.22], "t": n, "couleur": "blanc", "ancre": "centre"})
    etiq = ["(1) α", "(2) α", "(3) x ?", "(4)"]
    for k in range(4):
        els.append({"f": "fleche", "de": [xs[k] + 0.65, 1.3], "a": [xs[k + 1] - 0.65, 1.3], "couleur": "jaune",
                    "texte": etiq[k], "pos": "n"})
    return {"type": "schema", "titre": titre, "cadre": {"l": 10.0, "h": 2.4}, "legende": legende, "elements": els}


def pt(q, p):
    q["points"] = p
    return q


DEF = ("La radioactivité est la désintégration spontanée d'un noyau instable (noyau père) en un noyau plus stable "
       "(noyau fils), avec émission d'une particule (α, β⁻ ou β⁺) et souvent d'un rayonnement γ. Elle est spontanée, "
       "aléatoire et inéluctable.")
SODDY = ("Lors d'une désintégration ᴬ_Z X → ᴬ¹_Z¹ Y + ᴬ²_Z² x, il y a conservation du nombre de nucléons : A = A₁ + A₂, "
         "et conservation du nombre de charge : Z = Z₁ + Z₂.")

EX = {
  "id": ID, "type": "exercice", "version": 1, "status": "published",
  "matiere": "physique", "chapitre": "radioactivite", "cours": "phys_ch4_radioactivite",
  "titre": "Le radon des maisons : lois de Soddy et équations de désintégration", "niveau": "facile", "duree_min": 22,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre ou d'une série).",
  "competences": ["Définir la radioactivité", "Énoncer et appliquer les lois de Soddy (conservation de A et de Z)",
                  "Écrire une équation α et identifier le noyau fils avec l'extrait du tableau",
                  "Identifier la particule émise (⁴₂He, ⁰₋₁e, ⁰₁e) et le type de désintégration"],
  "enonce": {
    "intro": (f"Le radon 222 ({RN222}) est un gaz radioactif qui sort de certaines roches et s'accumule dans les maisons mal aérées. "
              "Il appartient à une famille radioactive (document) : il se désintègre par émission α (flèche 1) en un noyau X, "
              f"qui se désintègre à son tour par émission α (flèche 2) en plomb {PB214}. Le plomb 214 donne ensuite du bismuth {BI214} "
              f"(flèche 3), qui donne du polonium {PO214} (flèche 4)."),
    "intro_dit": ("دابا نقراو l'énoncé. le radon deux cent vingt-deux، غاز radioactif، كيخرج من بعض الصخور، وكيتجمع فالديور اللي ما فيهومش التهوية. "
                  "هو من une famille radioactive. كيتفكك ب émission alpha، la flèche une، وكيعطي noyau X. "
                  "و X حتى هو كيدير émission alpha، la flèche deux، وكيعطي le plomb deux cent quatorze. "
                  "le plomb كيعطي le bismuth deux cent quatorze، la flèche trois، و le bismuth كيعطي le polonium deux cent quatorze، la flèche quatre."),
    "figures": [famille(RN222, PB214, BI214, PO214, "Document : une partie de la famille du radon 222",
                        "Chaque flèche est une désintégration ; X et la particule x de la flèche (3) sont à trouver.")],
    "donnees": ["Extrait du tableau périodique : ₈₂Pb ; ₈₃Bi ; ₈₄Po ; ₈₅At ; ₈₆Rn",
                f"Particules : noyau d'hélium {HE} ; électron {EM} ; positon {EP}"],
    "questions": [
      pt(question("1", "Définir la radioactivité.",
        "Question une: عرف la radioactivité.",
        phrase(DEF),
        ["désintégration", "spontanée", "noyau instable", "noyau père", "noyau fils", "plus stable", "émission d'une particule",
         "rayonnement γ", "aléatoire", "inéluctable", "avec"],
        ["provoquée par la chaleur", "noyau stable", "l'électron du cortège"],
        [aide("Pense à ce que tu as vu dans la simulation : qui se transforme, tout seul ou non, et qu'est-ce qui sort ?",
              "تفكر شنو شفنا ف la simulation: شكون اللي كيتبدل، واش بوحدو ولا لا، وشنو اللي كيخرج؟"),
         aide("La définition a trois morceaux : un noyau instable ; il se désintègre spontanément ; il donne un noyau fils et émet une particule.",
              "la définition فيها trois morceaux: noyau instable، كيتفكك spontanément، كيعطي noyau fils وكيخرج منو une particule.")],
        corr([("1 : désintégration spontanée d'un noyau instable (père)", "la désintégration spontanée"),
              ("en un noyau plus stable (fils), avec émission d'une particule α, β⁻ ou β⁺ (et souvent γ)", "avec émission d'une particule")],
             "Question une. la radioactivité، c'est la désintégration spontanée d'un noyau instable، le noyau père، en un noyau plus stable، le noyau fils. وكتكون avec émission d'une particule، alpha، bêta moins ou bêta plus، و مرات حتى le rayonnement gamma."),
        "ex9_1", "fa9_1"), 0.5),
      pt(question("2", "Énoncer les deux lois de Soddy pour une désintégration ᴬ_Z X → ᴬ¹_Z¹ Y + ᴬ²_Z² x.",
        "Question deux: عطي les deux lois de Soddy.",
        phrase(SODDY),
        ["conservation", "nombre de nucléons", "nombre de charge", "A = A₁ + A₂", "Z = Z₁ + Z₂", "père", "fils", "particule", "et"],
        ["conservation de la masse", "conservation du nombre de protons", "conservation des neutrons"],
        [aide("Les lois de Soddy parlent des deux nombres écrits à gauche du symbole : celui du haut et celui du bas.",
              "les lois de Soddy كيهضرو على les deux nombres اللي على اليسار ديال le symbole: اللي الفوق، واللي التحت."),
         aide("Ce qui se conserve, c'est le total : celui du père égale la somme de ceux du fils et de la particule. Ce ne sont ni la masse, ni le nombre de protons.",
              "اللي كيبقى هو هو، هو المجموع: ديال le père كيساوي ديال le fils plus ديال la particule. ماشي la masse، وماشي le nombre de protons.")],
        corr([("2 : conservation du nombre de nucléons : A = A₁ + A₂", "conservation du nombre de nucléons"),
              ("conservation du nombre de charge : Z = Z₁ + Z₂", "conservation du nombre de charge")],
             "Question deux. la première loi: conservation du nombre de nucléons، A égale A un plus A deux. la deuxième: conservation du nombre de charge، Z égale Z un plus Z deux. ماشي la masse، وماشي le nombre de protons."),
        "ex9_2", "fa9_2"), 0.5),
      pt(question("3-1", f"Écrire l'équation de la désintégration (1) du radon 222 en déterminant A et Z du noyau X, puis identifier X à l'aide de l'extrait du tableau.",
        "Question trois un: كتب l'équation ديال la désintégration une ديال le radon، ولقا A و Z ديال le noyau X، ومن بعد عرف X بالجدول.",
        phrase(f"{RN222} → ᴬ_Z X + {HE}. Conservation de A : 222 = A + 4, donc A = 218 ; conservation de Z : 86 = Z + 2, donc Z = 84. "
               f"Z = 84 : X est le polonium. {RN222} → {PO218} + {HE}."),
        ["→", HE, "ᴬ_Z X", "222 = A + 4", "86 = Z + 2", "Z = 84", "polonium Po", "conservation de A", "conservation de Z", "donc"],
        [f"{EM}", "²²⁶₈₈Ra", "A = 226"],
        [aide(f"Écris d'abord {RN222} → ᴬ_Z X + {HE}, puis une ligne pour A et une ligne pour Z.",
              "كتب الأول le radon كيعطي X plus le noyau d'hélium. من بعد سطر ل A، وسطر ل Z."),
         aide("La particule α, c'est ⁴₂He : A = 4 et Z = 2, à retrancher. C'est Z, pas A, qui donne le nom de l'élément dans le tableau.",
              "la particule alpha هي le noyau d'hélium: A égale quatre، و Z égale deux. و Z، ماشي A، هو اللي كيعطيك l'élément فالجدول.")],
        corr([(f"3-1 : {RN222} → ᴬ_Z X + {HE}", "le radon كيعطي X"),
              ("Conservation de A : 222 = A + 4 ⇒ A = 218", "A égale deux cent dix-huit"),
              ("Conservation de Z : 86 = Z + 2 ⇒ Z = 84 : polonium", "Z égale quatre-vingt-quatre"),
              (f"{RN222} → {PO218} + {HE}", "le polonium deux cent dix-huit")],
             "Question trois un. le radon كيعطي X، plus le noyau d'hélium. conservation de A: deux cent vingt-deux égale A plus quatre، إذن A égale deux cent dix-huit. conservation de Z: quatre-vingt-six égale Z plus deux، إذن Z égale quatre-vingt-quatre. فالجدول، quatre-vingt-quatre هو le polonium. l'équation: le radon كيعطي le polonium deux cent dix-huit، plus le noyau d'hélium."),
        "ex9_3_1", "fa9_3_1"), 0.75),
      pt(question("3-2", f"Lors de la désintégration (3), le noyau {PB214} donne le noyau {BI214} et une particule ᴬ_Z x. En appliquant les lois de Soddy, déterminer A et Z de x, l'identifier et préciser le type de cette désintégration.",
        "Question trois deux: le plomb deux cent quatorze كيعطي le bismuth deux cent quatorze، و une particule x. طبق les lois de Soddy، لقا A و Z ديال x، قول شنو هي x، وقول le type ديال la désintégration.",
        phrase(f"{PB214} → {BI214} + ᴬ_Z x. Conservation de A : 214 = 214 + A, donc A = 0 ; conservation de Z : 82 = 83 + Z, donc Z = −1. "
               f"x est un électron {EM} : {PB214} → {BI214} + {EM}. C'est une désintégration β⁻."),
        ["→", "214 = 214 + A", "82 = 83 + Z", "A = 0", "électron", "β⁻", "conservation de A", "conservation de Z", "donc", "Z négatif"],
        [EP, "Z = 1", "β⁺"],
        [aide("Écris l'équation avec x inconnu, puis les deux lignes de Soddy. Attention au signe : 82 = 83 + Z.",
              "كتب l'équation مع x، ومن بعد les deux lignes ديال Soddy. رد البال للإشارة: quatre-vingt-deux égale quatre-vingt-trois plus Z."),
         aide(f"A et Z de la particule disent son nom : {HE} → α ; {EM} → β⁻ (Z = −1) ; {EP} → β⁺ (Z = +1).",
              "A و Z ديال la particule كيعطيوك السمية ديالها: le noyau d'hélium هو alpha، l'électron، Z égale moins un، هو bêta moins، le positon هو bêta plus.")],
        corr([(f"3-2 : {PB214} → {BI214} + ᴬ_Z x", "le plomb كيعطي le bismuth"),
              ("214 = 214 + A ⇒ A = 0 ; 82 = 83 + Z ⇒ Z = −1", "Z égale moins un"),
              (f"x = {EM} : un électron ; désintégration β⁻", "désintégration bêta moins")],
             "Question trois deux. le plomb كيعطي le bismuth، plus x. pour A: deux cent quatorze égale deux cent quatorze plus A، إذن A égale zéro. pour Z: quatre-vingt-deux égale quatre-vingt-trois plus Z، إذن Z égale moins un. x هو l'électron: désintégration bêta moins."),
        "ex9_3_2", "fa9_3_2"), 0.75),
      pt(question("4", f"Pour la désintégration (4), un élève écrit : {BI214} → {PO214} + {EP}. Montrer, à l'aide d'une loi de Soddy, que cette équation est fausse, puis l'écrire correctement et préciser le type.",
        "Question quatre: un élève كتب: le bismuth كيعطي le polonium plus le positon. بين بواحد loi de Soddy بلي هاد l'équation غالطة، ومن بعد كتبها صحيحة وقول le type.",
        phrase(f"Avec {EP} : nombre de charge à droite 84 + 1 = 85 ≠ 83 : Z n'est pas conservé, l'équation est fausse. "
               f"Correction : 83 = 84 + Z, donc Z = −1 et A = 214 − 214 = 0 : la particule est {EM}. "
               f"{BI214} → {PO214} + {EM} : désintégration β⁻."),
        ["84 + 1 = 85", "≠ 83", "Z non conservé", "83 = 84 + Z", "Z = −1", EM, "β⁻", "conservation de Z", "donc", "or"],
        ["A non conservé", "β⁺", "Z = 1"],
        [aide("Vérifie les deux lois sur l'équation de l'élève : additionne les nombres du bas à droite, compare à 83. Fais de même pour A.",
              "تحقق من les deux lois فl'équation ديال التلميذ: جمع الأعداد اللي التحت على اليمين، وقارن المجموع مع quatre-vingt-trois. ودير نفس الشي ل A."),
         aide("Cherche ensuite le Z de la particule qui rend l'égalité vraie : 83 = 84 + Z.",
              "من بعد قلب على Z ديال la particule اللي كيخلي l'égalité صحيحة: quatre-vingt-trois égale quatre-vingt-quatre plus Z.")],
        corr([("4 : à droite, Z = 84 + 1 = 85 ≠ 83 : Z n'est pas conservé, équation fausse", "Z n'est pas conservé"),
              (f"83 = 84 + Z ⇒ Z = −1 ; A = 0 : la particule est {EM}", "la particule هي l'électron"),
              (f"{BI214} → {PO214} + {EM} : désintégration β⁻", "désintégration bêta moins")],
             "Question quatre. فالجهة اليمنى، quatre-vingt-quatre plus un، كتعطي quatre-vingt-cinq، ماشي quatre-vingt-trois: la conservation ديال Z ما كايناش، إذن l'équation غالطة. الصحيح: quatre-vingt-trois égale quatre-vingt-quatre plus Z، إذن Z égale moins un، و A égale zéro: la particule هي l'électron. le bismuth كيعطي le polonium plus l'électron: désintégration bêta moins."),
        "ex9_4", "fa9_4"), 0.75),
    ]},
  "explication": deck("explication", "Explication animée", [
    diapo_sim("ex9_1", "Question 1 : définir la radioactivité",
      "Un noyau instable se désintègre spontanément : noyau fils + particule.",
      SIM + "?type=alpha", "Le polonium 210 se désintègre : le père, la particule α, le fils",
      ("شوف هاد le noyau: le polonium deux cent dix، noyau instable، le noyau père. ما درنا ليه والو: بوحدو، spontanément، "
       "فجأة كتخرج منو une particule alpha. داكشي اللي بقا هو le plomb deux cent six، le noyau fils، plus stable. "
       "إذن la radioactivité: la désintégration spontanée d'un noyau instable en un noyau plus stable، avec émission d'une particule. "
       "le radon ديال الديور كيدير بحال هكا: كيخرج منو alpha."),
      [("Radioactivité : désintégration spontanée d'un noyau instable", "la désintégration spontanée"),
       ("noyau père → noyau fils + particule", "avec émission d'une particule")],
      [{"mot": "شوف هاد le noyau", "commande": "play_until", "parametres": {"moment": "noyau_pere"}},
       {"mot": "فجأة كتخرج منو", "commande": "play_until", "parametres": {"moment": "emission"}},
       {"mot": "داكشي اللي بقا", "commande": "play_until", "parametres": {"moment": "noyau_fils"}},
       {"mot": "la désintégration spontanée", "cible": "centre:0"},
       {"mot": "avec émission d'une particule", "cible": "centre:1"}]),
    diapo_sim("ex9_2", "Question 2 : les lois de Soddy",
      "A = A₁ + A₂ et Z = Z₁ + Z₂.",
      SIM + "?type=soddy", "Le père, le fils, la particule : deux nombres conservés",
      ("فكل désintégration، deux nombres كيبقاو هوما هوما. ها هو le père، و le fils، و la particule. "
       "الأولى: كنجمعو الأعداد ديال الفوق. A égale A un plus A deux: conservation du nombre de nucléons. "
       "التانية: كنجمعو الأعداد ديال التحت. Z égale Z un plus Z deux: conservation du nombre de charge. "
       "رد البال: ماشي le nombre de protons، و ماشي la masse."),
      [("A = A₁ + A₂", "conservation du nombre de nucléons"), ("Z = Z₁ + Z₂", "conservation du nombre de charge")],
      [{"mot": "ها هو le père", "commande": "play_until", "parametres": {"moment": "pere"}},
       {"mot": "و le fils", "commande": "play_until", "parametres": {"moment": "fils"}},
       {"mot": "و la particule", "commande": "play_until", "parametres": {"moment": "particule"}},
       {"mot": "الأولى:", "commande": "play_until", "parametres": {"moment": "loi_A"}},
       {"mot": "conservation du nombre de nucléons", "cible": "centre:0"},
       {"mot": "التانية:", "commande": "play_until", "parametres": {"moment": "loi_Z"}},
       {"mot": "conservation du nombre de charge", "cible": "centre:1"}]),
    diapo_sim("ex9_3_1", "Question 3-1 : l'équation α et le noyau fils",
      "α = ⁴₂He : A − 4 et Z − 2 ; Z donne l'élément.",
      SIM + "?type=alpha", "²¹⁰₈₄Po → ²⁰⁶₈₂Pb + ⁴₂He, avec les deux lignes de Soddy",
      ("شوف l'équation ديال le polonium deux cent dix: كيعطي le plomb deux cent six plus le noyau d'hélium. "
       "Soddy pour A: deux cent dix égale deux cent six plus quatre. pour Z: quatre-vingt-quatre égale quatre-vingt-deux plus deux. "
       "فالتمرين، le radon: deux cent vingt-deux égale A plus quatre، إذن A égale deux cent dix-huit. "
       "quatre-vingt-six égale Z plus deux، إذن Z égale quatre-vingt-quatre: فالجدول، هو le polonium."),
      [("222 = A + 4 ⇒ A = 218 ; 86 = Z + 2 ⇒ Z = 84", "إذن A égale deux cent dix-huit"),
       ("²²²₈₆Rn → ²¹⁸₈₄Po + ⁴₂He", "هو le polonium")],
      [{"mot": "شوف l'équation", "commande": "play_until", "parametres": {"moment": "equation"}},
       {"mot": "Soddy pour A", "commande": "play_until", "parametres": {"moment": "soddy_A"}},
       {"mot": "pour Z: quatre-vingt-quatre", "commande": "play_until", "parametres": {"moment": "soddy_Z"}},
       {"mot": "إذن A égale deux cent dix-huit", "cible": "centre:0"},
       {"mot": "هو le polonium", "commande": "play_until", "parametres": {"moment": "conclusion"}},
       {"mot": "هو le polonium", "cible": "centre:1"}]),
    diapo_sim("ex9_3_2", "Question 3-2 : trouver la particule",
      "A = 0 et Z = −1 : un électron, β⁻.",
      SIM + "?type=beta_moins", "Le carbone 14 : un neutron devient proton, un électron sort",
      ("شوف le carbone quatorze. لداخل le noyau، neutron كيولي proton، وكيخرج l'électron. "
       "l'équation: le carbone quatorze كيعطي l'azote quatorze plus l'électron. "
       "Soddy pour A: quatorze égale quatorze plus zéro. pour Z: six égale sept plus moins un. "
       "فالتمرين، le plomb كيعطي le bismuth: quatre-vingt-deux égale quatre-vingt-trois plus Z، إذن Z égale moins un، و A égale zéro. "
       "هادا هو l'électron: désintégration bêta moins."),
      [("214 = 214 + A ⇒ A = 0 ; 82 = 83 + Z ⇒ Z = −1", "إذن Z égale moins un"), ("x = ⁰₋₁e : β⁻", "désintégration bêta moins")],
      [{"mot": "شوف le carbone quatorze", "commande": "play_until", "parametres": {"moment": "noyau_pere"}},
       {"mot": "neutron كيولي proton", "commande": "play_until", "parametres": {"moment": "transformation"}},
       {"mot": "وكيخرج l'électron", "commande": "play_until", "parametres": {"moment": "emission"}},
       {"mot": "l'équation:", "commande": "play_until", "parametres": {"moment": "equation"}},
       {"mot": "Soddy pour A", "commande": "play_until", "parametres": {"moment": "soddy_A"}},
       {"mot": "pour Z: six", "commande": "play_until", "parametres": {"moment": "soddy_Z"}},
       {"mot": "إذن Z égale moins un", "cible": "centre:0"},
       {"mot": "désintégration bêta moins", "commande": "play_until", "parametres": {"moment": "conclusion"}},
       {"mot": "désintégration bêta moins", "cible": "centre:1"}]),
    diapo_sim("ex9_4", "Question 4 : repérer une équation fausse",
      "On vérifie Z des deux côtés : l'électron a Z = −1.",
      SIM + "?type=inconnu", "³²₁₅P → ᴬ_Z X + ⁰₋₁e : la ligne de Z avec le moins un",
      ("شوف le phosphore trente-deux، كيخرج منو l'électron. السطر الأول: trente-deux égale A plus zéro. "
       "السطر التاني: quinze égale Z moins un: l'électron عندو Z égale moins un، ماشي plus un. "
       "فالجدول، Z égale seize، هو le soufre. "
       "فالتمرين، التلميذ كتب le positon: quatre-vingt-quatre plus un، كتعطي quatre-vingt-cinq، ماشي quatre-vingt-trois. Z n'est pas conservé. "
       "مع l'électron: quatre-vingt-quatre moins un، quatre-vingt-trois. صحيح: bêta moins."),
      [("84 + 1 = 85 ≠ 83 : faux", "Z n'est pas conservé"), ("²¹⁴₈₃Bi → ²¹⁴₈₄Po + ⁰₋₁e", "صحيح: bêta moins")],
      [{"mot": "شوف le phosphore", "commande": "play_until", "parametres": {"moment": "equation"}},
       {"mot": "السطر الأول", "commande": "play_until", "parametres": {"moment": "ligne_A"}},
       {"mot": "السطر التاني", "commande": "play_until", "parametres": {"moment": "ligne_Z"}},
       {"mot": "فالجدول", "commande": "play_until", "parametres": {"moment": "tableau"}},
       {"mot": "هو le soufre", "commande": "play_until", "parametres": {"moment": "fils"}},
       {"mot": "Z n'est pas conservé", "cible": "centre:0"},
       {"mot": "صحيح: bêta moins", "cible": "centre:1"}]),
  ]),
  "facile": deck("facile", "Plus facile, pour s'entraîner", [
    vrai_faux_facile("fa9_1", "Plus facile : la radioactivité", "سؤال ساهل: قول واش كل جملة صحيحة ولا غالطة.",
      "Le radon 222 est radioactif.", [
        ("Un noyau de radon se désintègre spontanément, sans qu'on intervienne.", True, "La désintégration est spontanée : personne ne la déclenche."),
        ("En chauffant le radon, on accélère sa désintégration.", False, "La radioactivité ne dépend ni de la température ni de la pression : on ne peut ni l'accélérer ni l'arrêter."),
        ("Le noyau fils obtenu est plus stable que le noyau père.", True, "Le noyau instable se désintègre en un noyau plus stable, en émettant une particule.")]),
    qcm_facile("fa9_2", "Plus facile : ce que Soddy conserve", "سؤال ساهل: شنو اللي كيبقى نفسو؟",
      "Lors d'une désintégration, les lois de Soddy conservent…",
      ["le nombre de nucléons A et le nombre de charge Z", "la masse et le nombre de protons", "le nombre de neutrons"], 0, {
        "0": {"juste": rep("مزيان! A égale A un plus A deux، و Z égale Z un plus Z deux.", "Juste : A = A₁ + A₂ et Z = Z₁ + Z₂.")},
        "1": {"1": rep("ف bêta moins، le nombre de protons كيتبدل: neutron كيولي proton. عاود.", "En β⁻, un neutron devient proton : le nombre de protons change. Réessaie."),
              "2": rep("la réponse: le nombre de nucléons و le nombre de charge. ماشي la masse، وماشي les protons.", "Réponse : A et Z ; ni la masse, ni le nombre de protons.")},
        "2": {"1": rep("فbêta moins، neutron كيولي proton: les neutrons كيتبدلو. عاود.", "En β⁻, un neutron disparaît : les neutrons changent. Réessaie."),
              "2": rep("la réponse: le nombre de nucléons A و le nombre de charge Z.", "Réponse : le nombre de nucléons A et le nombre de charge Z.")}},
      "Les lois de Soddy conservent ?"),
    qcm_facile("fa9_3_1", "Plus facile : le noyau fils de l'émission α", "سؤال ساهل: شنو هو le noyau fils؟",
      f"{RN222} → X + {HE}. Le noyau X est…", [PO218, noy(226, 88, "Ra"), noy(218, 82, "Pb")], 0, {
        "0": {"juste": rep("مزيان! deux cent vingt-deux moins quatre، deux cent dix-huit، و quatre-vingt-six moins deux، quatre-vingt-quatre: le polonium.", "Juste : A = 222 − 4 = 218, Z = 86 − 2 = 84 : polonium.")},
        "1": {"1": rep("زدتي quatre و deux. la particule كتخرج: خاصك تنقص. عاود.", "Tu as ajouté 4 et 2 ; la particule part : il faut retrancher. Réessaie."),
              "2": rep("la réponse: le polonium deux cent dix-huit. A moins quatre، Z moins deux.", "Réponse : ²¹⁸₈₄Po (A − 4, Z − 2).")},
        "2": {"1": rep("A صحيح، ولكن Z: le noyau d'hélium عندو Z égale deux، ماشي quatre. عاود.", "A est juste, mais ⁴₂He a Z = 2, pas 4. Réessaie."),
              "2": rep("la réponse: le polonium deux cent dix-huit، Z égale quatre-vingt-six moins deux.", "Réponse : ²¹⁸₈₄Po (Z = 86 − 2 = 84).")}},
      "Le radon deux cent vingt-deux donne X plus un noyau d'hélium. X est ?"),
    association_facile("fa9_3_2", "Plus facile : chaque particule et sa notation", "سؤال ساهل: ربط كل particule مع l'écriture ديالها.",
      "Relie chaque type de désintégration à la particule émise.", "Relie chaque type à sa particule.",
      [("1", "α"), ("2", "β⁻"), ("3", "β⁺")],
      [("a", f"{HE} (noyau d'hélium)"), ("b", f"{EM} (électron)"), ("c", f"{EP} (positon)")],
      {"1": "a", "2": "b", "3": "c"},
      {"1-a": (True, "Oui : α, c'est un noyau d'hélium ⁴₂He.", "مزيان: alpha هي le noyau d'hélium."),
       "1-b": (False, "α émet 4 nucléons ; l'électron n'a aucun nucléon.", "لا، alpha فيها quatre nucléons، l'électron ما فيه حتى nucléon."),
       "1-c": (False, "α émet un noyau d'hélium, pas un positon.", "لا، alpha هي le noyau d'hélium، ماشي le positon."),
       "2-a": (False, "β⁻ émet un électron ; ⁴₂He, c'est α.", "لا، bêta moins كتخرج l'électron. le noyau d'hélium هو alpha."),
       "2-b": (True, "Oui : β⁻, c'est un électron ⁰₋₁e, Z = −1.", "مزيان: bêta moins هي l'électron، Z égale moins un."),
       "2-c": (False, "Le positon a Z = +1 : c'est β⁺, pas β⁻.", "لا، le positon عندو Z égale plus un: هادي bêta plus."),
       "3-a": (False, "β⁺ émet un positon ; ⁴₂He, c'est α.", "لا، bêta plus كتخرج le positon، ماشي le noyau d'hélium."),
       "3-b": (False, "L'électron a Z = −1 : c'est β⁻.", "لا، l'électron عندو Z égale moins un: هادي bêta moins."),
       "3-c": (True, "Oui : β⁺, c'est un positon ⁰₁e, Z = +1.", "مزيان: bêta plus هي le positon، Z égale plus un.")},
      "α → ⁴₂He ; β⁻ → ⁰₋₁e ; β⁺ → ⁰₁e.",
      "alpha هي le noyau d'hélium، bêta moins هي l'électron، bêta plus هي le positon."),
    qcm_facile("fa9_4", "Plus facile : la bonne particule", "سؤال ساهل: كمل l'équation.",
      f"{BI214} → {PO214} + ?", [EP, EM, HE], 1, {
        "1": {"juste": rep("مزيان! quatre-vingt-quatre moins un، quatre-vingt-trois: كاينة la conservation ديال Z. bêta moins.", "Juste : 84 + (−1) = 83, Z est conservé : β⁻.")},
        "0": {"1": rep("حسب: quatre-vingt-quatre plus un، كتعطي quatre-vingt-cinq، ماشي quatre-vingt-trois. عاود.", "84 + 1 = 85 ≠ 83. Réessaie."),
              "2": rep("la réponse: l'électron. Z égale moins un، باش quatre-vingt-quatre moins un يعطي quatre-vingt-trois.", "Réponse : ⁰₋₁e, car 84 − 1 = 83.")},
        "2": {"1": rep("A ما تبدلش: deux cent quatorze فالجهتين. le noyau d'hélium عندو A égale quatre. عاود.", "A ne change pas (214 des deux côtés) : ⁴₂He a A = 4. Réessaie."),
              "2": rep("la réponse: l'électron، A égale zéro و Z égale moins un.", "Réponse : ⁰₋₁e (A = 0, Z = −1).")}},
      "Le bismuth deux cent quatorze donne le polonium deux cent quatorze plus quelle particule ?"),
  ]),
  "similaire": {
    "id": ID + "_b", "titre": "Même exercice, autres données : le radon 220 (thoron)",
    "enonce": {
      "intro": (f"Le radon 220 ({RN220}), appelé thoron, est un gaz radioactif qui sort des sols riches en thorium. Il se désintègre par "
                f"émission α (flèche 1) en un noyau X, qui se désintègre à son tour par émission α (flèche 2) en plomb {PB212}. "
                f"Le plomb 212 donne ensuite du bismuth {BI212} (flèche 3), qui donne du polonium {PO212} (flèche 4)."),
      "intro_dit": ("نفس التمرين، بقيم أخرى. le radon deux cent vingt، اللي كيسميوه le thoron، غاز radioactif كيخرج من الأرض اللي فيها le thorium. "
                    "كيتفكك ب émission alpha وكيعطي noyau X، و X كيدير émission alpha وكيعطي le plomb deux cent douze. "
                    "le plomb كيعطي le bismuth deux cent douze، و le bismuth كيعطي le polonium deux cent douze."),
      "figures": [famille(RN220, PB212, BI212, PO212, "Document : une partie de la famille du radon 220",
                          "Chaque flèche est une désintégration ; X et la particule x de la flèche (3) sont à trouver.")],
      "donnees": ["Extrait du tableau périodique : ₈₂Pb ; ₈₃Bi ; ₈₄Po ; ₈₅At ; ₈₆Rn",
                  f"Particules : noyau d'hélium {HE} ; électron {EM} ; positon {EP}"],
      "questions": [
        pt(question_semblable("1", "Définir la radioactivité.",
          phrase(DEF),
          ["désintégration", "spontanée", "noyau instable", "noyau fils", "plus stable", "émission d'une particule", "aléatoire", "avec"],
          ["provoquée par la chaleur", "noyau stable"],
          corr([("1 : désintégration spontanée d'un noyau instable (père)", "la désintégration spontanée"),
                ("en un noyau plus stable (fils), avec émission d'une particule (et souvent γ)", "avec émission d'une particule")],
               "la radioactivité، c'est la désintégration spontanée d'un noyau instable en un noyau plus stable، avec émission d'une particule.")), 0.5),
        pt(question_semblable("2", "Énoncer les deux lois de Soddy pour une désintégration ᴬ_Z X → ᴬ¹_Z¹ Y + ᴬ²_Z² x.",
          phrase(SODDY),
          ["conservation", "nombre de nucléons", "nombre de charge", "A = A₁ + A₂", "Z = Z₁ + Z₂", "et"],
          ["conservation de la masse", "conservation du nombre de protons"],
          corr([("2 : conservation du nombre de nucléons : A = A₁ + A₂", "conservation du nombre de nucléons"),
                ("conservation du nombre de charge : Z = Z₁ + Z₂", "conservation du nombre de charge")],
               "conservation du nombre de nucléons، A égale A un plus A deux، و conservation du nombre de charge، Z égale Z un plus Z deux.")), 0.5),
        pt(question_semblable("3-1", "Écrire l'équation de la désintégration (1) du radon 220 en déterminant A et Z du noyau X, puis identifier X à l'aide de l'extrait du tableau.",
          phrase(f"{RN220} → ᴬ_Z X + {HE}. Conservation de A : 220 = A + 4, donc A = 216 ; conservation de Z : 86 = Z + 2, donc Z = 84. "
                 f"Z = 84 : X est le polonium. {RN220} → {PO216} + {HE}."),
          ["→", HE, "220 = A + 4", "86 = Z + 2", "polonium Po", "conservation de A", "conservation de Z", "donc"],
          [EM, "²²⁴₈₈Ra"],
          corr([(f"3-1 : {RN220} → ᴬ_Z X + {HE}", "le radon كيعطي X"),
                ("220 = A + 4 ⇒ A = 216 ; 86 = Z + 2 ⇒ Z = 84 : polonium", "Z égale quatre-vingt-quatre"),
                (f"{RN220} → {PO216} + {HE}", "le polonium deux cent seize")],
               "le radon كيعطي X، plus le noyau d'hélium. deux cent vingt égale A plus quatre، A égale deux cent seize. quatre-vingt-six égale Z plus deux، Z égale quatre-vingt-quatre: le polonium. إذن le polonium deux cent seize.")), 0.75),
        pt(question_semblable("3-2", f"Lors de la désintégration (3), le noyau {PB212} donne le noyau {BI212} et une particule ᴬ_Z x. En appliquant les lois de Soddy, déterminer A et Z de x, l'identifier et préciser le type de cette désintégration.",
          phrase(f"{PB212} → {BI212} + ᴬ_Z x. 212 = 212 + A, donc A = 0 ; 82 = 83 + Z, donc Z = −1. "
                 f"x est un électron {EM} : {PB212} → {BI212} + {EM}. C'est une désintégration β⁻."),
          ["→", "212 = 212 + A", "82 = 83 + Z", "électron", "β⁻", "conservation de A", "conservation de Z", "donc"],
          [EP, "β⁺"],
          corr([(f"3-2 : {PB212} → {BI212} + ᴬ_Z x", "le plomb كيعطي le bismuth"),
                ("212 = 212 + A ⇒ A = 0 ; 82 = 83 + Z ⇒ Z = −1", "Z égale moins un"),
                (f"x = {EM} : désintégration β⁻", "désintégration bêta moins")],
               "le plomb كيعطي le bismuth، plus x. A égale zéro، و quatre-vingt-deux égale quatre-vingt-trois plus Z، إذن Z égale moins un: l'électron، désintégration bêta moins.")), 0.75),
        pt(question_semblable("4", f"Pour la désintégration (4), un élève écrit : {BI212} → {PO212} + {EP}. Montrer, à l'aide d'une loi de Soddy, que cette équation est fausse, puis l'écrire correctement et préciser le type.",
          phrase(f"Avec {EP} : 84 + 1 = 85 ≠ 83 : Z n'est pas conservé, l'équation est fausse. 83 = 84 + Z, donc Z = −1 et A = 0 : "
                 f"{BI212} → {PO212} + {EM} : désintégration β⁻."),
          ["84 + 1 = 85", "≠ 83", "Z non conservé", "83 = 84 + Z", "Z = −1", EM, "β⁻", "donc"],
          ["A non conservé", "β⁺"],
          corr([("4 : à droite, Z = 84 + 1 = 85 ≠ 83 : Z n'est pas conservé", "Z n'est pas conservé"),
                (f"83 = 84 + Z ⇒ Z = −1 : {BI212} → {PO212} + {EM}, β⁻", "désintégration bêta moins")],
               "quatre-vingt-quatre plus un، quatre-vingt-cinq، ماشي quatre-vingt-trois: la conservation ديال Z ما كايناش. الصحيح: Z égale moins un، l'électron: désintégration bêta moins.")), 0.75),
      ]}}
}

if __name__ == "__main__":
    pb = ecrire(EX)
    sys.exit(1 if pb else 0)
