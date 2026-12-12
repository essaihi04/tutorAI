# Exercice facile de physique (ch. 4, décroissance radioactive) n° 8 : le strontium 90, composition d'un noyau,
# nombre de nucléons à partir des protons et des neutrons, isotopes, écart de neutrons entre deux isotopes.
# Écrit en Python pour un JSON sûr (outils communs : scripts/exercices/outils_ex.py).
#
# Sources comparées (lecture seule, rien de copié) :
#  - carte_national.json « phys_ch4_radioactivite/C1 » : formulations « Donner la composition du noyau de tellure 138 »
#    (2026 R), « Déterminer la composition du noyau de l'iridium 192 » (2024 N), « … uranium 234 » (2020 R) ; piège
#    « A n'est pas le nombre de neutrons : A = protons + neutrons » ; attendus « Z = … protons ; N = A − Z ; A.N. ».
#    Barème du national : 0,25 à 0,5 par question de composition.
#  - exploration radioactivite.json : cas_types « composition » (deux lignes : Z protons, N = A − Z) et « isotopes »
#    (même Z, A différents) ; pièges « N = A + Z », « isotopes = même Z seulement », « élément trouvé par A ».
#  - exercices de la banque : phys_ex_ch4_noyau_1 (azote 13) ; ici une autre chaîne : composition, puis le chemin
#    inverse (protons + neutrons → A et symbole), isotopes, écart de neutrons entre deux isotopes.
#  - simulations du cours : noyau.html (vue notation, exemple cobalt 60 : N = 60 − 27 = 33 ; vue atome : carbone 14,
#    6 protons, 8 neutrons, A = 14 ; vue isotopes) et segre.html?vue=isotopes (¹²C et ¹⁴C sur la verticale Z = 6).
# Données réelles : ⁹⁰₃₈Sr radioactif β⁻ (produit de fission, se fixe dans les os à la place du calcium) → ⁹⁰₃₉Y ;
# ⁸⁸₃₈Sr stable ; similaire : ¹³⁷₅₅Cs (β⁻ → ¹³⁷₅₆Ba), ¹³³₅₅Cs seul isotope stable du césium.
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from outils_ex import *

ID = "phys_ex_ch4_isotopes_8"
SIM = "/media/simulations/physics/radioactivite-tableau/"
_SUP = str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹")
_SUB = str.maketrans("-0123456789", "₋₀₁₂₃₄₅₆₇₈₉")


def noy(A, Z, X):
    return f"{str(A).translate(_SUP)}{str(Z).translate(_SUB)}{X}"


# ---------- données (choisies d'abord, puis vérifiées) ----------
# exercice : strontium 90 / strontium 88 / yttrium 90
A1, Z1 = 90, 38          # ⁹⁰₃₈Sr
A2, Z2 = 88, 38          # ⁸⁸₃₈Sr
ZY, NY = 39, 51          # yttrium : 39 protons, 51 neutrons
N1, N2, AY = A1 - Z1, A2 - Z2, ZY + NY
assert (N1, N2, AY, N1 - N2) == (52, 50, 90, 2)
# similaire : césium 137 / césium 133 / baryum
B1, W1 = 137, 55
B2, W2 = 133, 55
ZB, NB = 56, 81
M1, M2, AB = B1 - W1, B2 - W2, ZB + NB
assert (M1, M2, AB, M1 - M2) == (82, 78, 137, 4)

SR90, SR88, Y90 = noy(A1, Z1, "Sr"), noy(A2, Z2, "Sr"), noy(AY, ZY, "Y")
CS137, CS133, BA137 = noy(B1, W1, "Cs"), noy(B2, W2, "Cs"), noy(AB, ZB, "Ba")


def figure(n1, n2, comp, titre, legende):
    """Les trois noyaux de l'énoncé : deux écrits ᴬ_Z X, le troisième donné par sa composition."""
    return schema(titre, 6.6, 2.6,
        [{"f": "cercle", "c": [1.1, 1.5], "r": 0.6, "couleur": "orange", "remplir": "faible"}],
        texte([1.1, 1.42], n1, "blanc", taille="grand"), texte([1.1, 0.55], "radioactif", "orange", taille="petit"),
        [{"f": "cercle", "c": [3.3, 1.5], "r": 0.6, "couleur": "vert", "remplir": "faible"}],
        texte([3.3, 1.42], n2, "blanc", taille="grand"), texte([3.3, 0.55], "stable", "vert", taille="petit"),
        [{"f": "cercle", "c": [5.5, 1.5], "r": 0.6, "couleur": "cyan", "remplir": "faible"}],
        texte([5.5, 1.62], comp[0], "rose", taille="petit"), texte([5.5, 1.28], comp[1], "faible", taille="petit"),
        texte([5.5, 0.55], comp[2], "cyan", taille="petit"),
        legende=legende)


def pt(q, p):
    q["points"] = p
    return q


EX = {
  "id": ID, "type": "exercice", "version": 1, "status": "published",
  "matiere": "physique", "chapitre": "radioactivite", "cours": "phys_ch4_radioactivite",
  "titre": "Le strontium 90 : composition d'un noyau et isotopes", "niveau": "facile", "duree_min": 12,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre ou d'une série).",
  "competences": ["Donner la composition d'un noyau ᴬ_Z X (Z protons, N = A − Z neutrons)",
                  "Trouver A à partir des protons et des neutrons (A = Z + N)",
                  "Reconnaître des isotopes (même Z, A différents)"],
  "enonce": {
    "intro": (f"Après un accident de centrale nucléaire, du strontium 90 ({SR90}), radioactif, peut passer dans le lait : "
              f"il se fixe dans les os à la place du calcium. Le strontium naturel contient surtout le noyau stable {SR88}. "
              "En se désintégrant, le strontium 90 donne un noyau d'yttrium Y qui contient 39 protons et 51 neutrons."),
    "intro_dit": ("دابا نقراو l'énoncé. من بعد شي accident ديال centrale nucléaire، le strontium quatre-vingt-dix، اللي هو radioactif، "
                  "يقدر يدخل فالحليب، وكيتشد فالعظام فبلاصة le calcium. le strontium naturel فيه بزاف le strontium quatre-vingt-huit، اللي هو stable. "
                  "ملي كيتفكك le strontium quatre-vingt-dix، كيعطي noyau d'yttrium، فيه trente-neuf protons et cinquante et un neutrons."),
    "figures": [figure(SR90, SR88, ("noyau d'yttrium", "Y", "39 protons, 51 neutrons"), "Les noyaux de l'exercice",
                       "Deux noyaux de strontium écrits ᴬ_Z X, et le noyau d'yttrium donné par sa composition.")],
    "donnees": [f"Strontium 90 : {SR90} (radioactif)", f"Strontium 88 : {SR88} (stable)",
                "Noyau d'yttrium Y : 39 protons et 51 neutrons", "Notation ᴬ_Z X : A nombre de nucléons, Z nombre de charge"],
    "questions": [
      pt(question("1", f"Donner la composition du noyau de strontium 90 {SR90}.",
        "Question un: عطي la composition ديال le noyau de strontium quatre-vingt-dix.",
        valeur("N", N1, "neutrons", f"Z = {Z1} protons ; N = A − Z = {A1} − {Z1} = {N1} neutrons"),
        ["Z = 38", "A = 90", "N = A − Z", "protons", "neutrons", "nombre de charge Z", "nombre de nucléons A", "90 − 38", ";", "donc"],
        ["A = 90 neutrons", "N = A + Z", "N = Z = 38"],
        [aide(f"Dans {SR90}, le nombre du haut est A (tous les nucléons), celui du bas est Z (les protons). A n'est pas le nombre de neutrons.",
              "شوف la notation: العدد اللي الفوق هو A، كاع les nucléons. العدد اللي التحت هو Z، les protons. رد البال: A ماشي هو العدد ديال les neutrons."),
         aide("Les neutrons sont les nucléons qui ne sont pas des protons : N = A − Z. Écris deux lignes : les protons, puis les neutrons.",
              "les neutrons هوما les nucléons اللي ماشي protons. إذن N égale A moins Z. كتب deux lignes: les protons، ومن بعد les neutrons.")],
        corr([("1 : Z = 38 protons", "Z égale trente-huit protons"),
              ("N = A − Z = 90 − 38", "N égale A moins Z"),
              ("N = 52 neutrons", "cinquante-deux neutrons")],
             "Question un. le noyau de strontium quatre-vingt-dix: Z égale trente-huit protons. و les neutrons: N égale A moins Z، soit quatre-vingt-dix moins trente-huit، كتعطي cinquante-deux neutrons. رد البال: quatre-vingt-dix هو A، كاع les nucléons، ماشي les neutrons."),
        "ex8_1", "fa8_1"), 0.5),
      pt(question("2", "Le noyau d'yttrium formé contient 39 protons et 51 neutrons. Déterminer son nombre de nucléons A, puis écrire son symbole sous la forme ᴬ_Z Y.",
        "Question deux: le noyau d'yttrium فيه trente-neuf protons et cinquante et un neutrons. لقا le nombre de nucléons A، ومن بعد كتب le symbole ديالو.",
        valeur("A", AY, "nucléons", f"A = Z + N = {ZY} + {NY} = {AY} nucléons, donc le noyau s'écrit {Y90}"),
        ["A = Z + N", "Z = 39", "N = 51", "nucléons", "protons + neutrons", "A en haut", "Z en bas", "Y", "donc"],
        ["A = 51", "A = N − Z", "⁵¹₃₉Y"],
        [aide("A compte tous les nucléons du noyau : les protons ET les neutrons.",
              "A كيحسب كاع les nucléons ديال le noyau: les protons، و les neutrons تاني."),
         aide("A = Z + N. Dans ᴬ_Z Y, A s'écrit en haut à gauche, Z (les protons) en bas à gauche.",
              "A égale Z plus N. فالكتابة، A كيتكتب الفوق على اليسار، و Z، les protons، التحت على اليسار.")],
        corr([("2 : A = Z + N = 39 + 51", "A égale Z plus N"),
              ("A = 90 nucléons", "quatre-vingt-dix nucléons"),
              (f"Le noyau d'yttrium s'écrit {Y90}", "le symbole")],
             "Question deux. A égale Z plus N، soit trente-neuf plus cinquante et un، كتعطي quatre-vingt-dix nucléons. إذن le symbole: Y، مع quatre-vingt-dix الفوق، و trente-neuf التحت."),
        "ex8_2", "fa8_2"), 0.5),
      pt(question("3", f"Parmi les noyaux {SR90}, {SR88} et {Y90}, lesquels sont des isotopes ? Justifier.",
        "Question trois: من بين هاد les noyaux التلاتة، شكون هوما les isotopes؟ علل الجواب ديالك.",
        phrase(f"{SR90} et {SR88} sont des isotopes : même nombre de charge Z = 38 (même élément, le strontium) et nombres de nucléons différents (90 et 88). "
               f"{Y90} n'est pas un isotope du strontium : il a le même A = 90 que {SR90}, mais Z = 39 ≠ 38."),
        ["isotopes", "même Z", "Z = 38", "A différents", "90 et 88", "même élément", "Z = 39", "≠", "car", "donc", "mais"],
        ["même A", "même nombre de neutrons", "⁹⁰₃₈Sr et ⁹⁰₃₉Y isotopes"],
        [aide("Compare d'abord les nombres du bas (Z) des trois noyaux, puis ceux du haut (A).",
              "قارن الأول الأعداد اللي التحت، Z، ديال les noyaux التلاتة. من بعد قارن الأعداد اللي الفوق، A."),
         aide("Des isotopes ont le même Z et des A différents. Avoir le même A ne suffit pas : c'est Z qui fixe l'élément.",
              "les isotopes عندهم نفس Z، و A مختلف. نفس A ما كافيش: Z هو اللي كيحدد l'élément.")],
        corr([(f"3 : {SR90} et {SR88} : même Z = 38, A différents (90 et 88)", "نفس Z égale trente-huit"),
              ("donc ce sont des isotopes du strontium", "إذن هوما des isotopes"),
              (f"{Y90} : Z = 39 ≠ 38 : ce n'est pas un isotope du strontium", "Z égale trente-neuf")],
             "Question trois. le strontium quatre-vingt-dix و le strontium quatre-vingt-huit: نفس Z égale trente-huit، و A مختلف. إذن هوما des isotopes. أما l'yttrium، عندو نفس A égale quatre-vingt-dix، ولكن Z égale trente-neuf: ماشي نفس l'élément، إذن ماشي isotope ديال le strontium."),
        "ex8_3", "fa8_3"), 0.5),
      pt(question("4", f"Calculer combien de neutrons le noyau {SR90} a de plus que le noyau {SR88}.",
        "Question quatre: حسب شحال ديال les neutrons زايدين ف le strontium quatre-vingt-dix على le strontium quatre-vingt-huit.",
        valeur("ΔN", N1 - N2, "neutrons", f"N(Sr 90) − N(Sr 88) = (90 − 38) − (88 − 38) = 52 − 50 = {N1 - N2} neutrons"),
        ["N = A − Z", "N(Sr 90)", "N(Sr 88)", "même Z", "52", "88 − 38", "différence", "−", "neutrons"],
        ["90 − 88 protons", "N = A", "52 + 50"],
        [aide("Calcule le nombre de neutrons de chaque noyau avec N = A − Z.",
              "حسب العدد ديال les neutrons ف كل noyau، ب N égale A moins Z."),
         aide("Les deux isotopes ont le même nombre de protons : la différence de A vient seulement des neutrons.",
              "les deux isotopes عندهم نفس العدد ديال les protons: الفرق ف A جاي غير من les neutrons.")],
        corr([("4 : N(Sr 90) = 90 − 38 = 52 ; N(Sr 88) = 88 − 38 = 50", "cinquante-deux et cinquante"),
              ("52 − 50 = 2 neutrons de plus", "deux neutrons")],
             "Question quatre. le strontium quatre-vingt-dix فيه cinquante-deux et le strontium quatre-vingt-huit فيه cinquante: cinquante-deux et cinquante. الفرق: deux neutrons. نفس les protons، غير les neutrons اللي كيتبدلو."),
        "ex8_4", "fa8_4"), 0.25),
    ]},
  "explication": deck("explication", "Explication animée", [
    diapo_sim("ex8_1", "Question 1 : la composition d'un noyau",
      "En haut A (nucléons), en bas Z (protons) : N = A − Z.",
      SIM + "noyau.html?vue=notation&noyau=Co60", "La notation ᴬ_Z X, puis l'exemple du cobalt 60",
      ("شوف كيفاش كنكتبو le noyau. الحرف X هو le symbole. الفوق على اليسار، A: كاع les nucléons. التحت على اليسار، Z: les protons. "
       "و les neutrons، كنحسبوهم: N égale A moins Z. فالسبورة، le cobalt soixante: vingt-sept protons، و soixante moins vingt-sept، trente-trois neutrons. "
       "فالتمرين، le strontium quatre-vingt-dix: Z égale trente-huit protons، و N égale quatre-vingt-dix moins trente-huit، soit cinquante-deux neutrons. "
       "ماشي quatre-vingt-dix neutrons: quatre-vingt-dix هو A."),
      [("N = A − Z", "N égale A moins Z"), ("N = 90 − 38 = 52 neutrons", "soit cinquante-deux neutrons")],
      [{"mot": "شوف كيفاش كنكتبو", "commande": "play_until", "parametres": {"moment": "symbole"}},
       {"mot": "الفوق على اليسار", "commande": "play_until", "parametres": {"moment": "nombre_A"}},
       {"mot": "التحت على اليسار", "commande": "play_until", "parametres": {"moment": "nombre_Z"}},
       {"mot": "كنحسبوهم", "commande": "play_until", "parametres": {"moment": "formule_N"}},
       {"mot": "N égale A moins Z", "cible": "centre:0"},
       {"mot": "فالسبورة، le cobalt soixante", "commande": "play_until", "parametres": {"moment": "exemple_U"}},
       {"mot": "soit cinquante-deux neutrons", "cible": "centre:1"}]),
    diapo_sim("ex8_2", "Question 2 : de la composition au nombre A",
      "A = Z + N : on compte tous les nucléons.",
      SIM + "noyau.html?vue=atome", "Le noyau du carbone 14 : 6 protons, 8 neutrons, 14 nucléons",
      ("شوف l'atome de carbone quatorze. le noyau صغير بزاف فالوسط. نكبروه: فيه des protons و des neutrons. "
       "les protons كيخرجو: six protons، Z égale six. من بعد les neutrons: huit neutrons. "
       "و A، كاع les nucléons: six plus huit، quatorze. إذن A égale Z plus N. "
       "فالتمرين، l'yttrium: trente-neuf plus cinquante et un، كتعطي quatre-vingt-dix nucléons. كنكتبو Y، مع quatre-vingt-dix الفوق، و trente-neuf التحت."),
      [("A = Z + N", "إذن A égale Z plus N"), ("A = 39 + 51 = 90 : ⁹⁰₃₉Y", "كتعطي quatre-vingt-dix nucléons")],
      [{"mot": "شوف l'atome de carbone quatorze", "commande": "play_until", "parametres": {"moment": "atome"}},
       {"mot": "نكبروه", "commande": "play_until", "parametres": {"moment": "zoom_noyau"}},
       {"mot": "les protons كيخرجو", "commande": "play_until", "parametres": {"moment": "protons"}},
       {"mot": "من بعد les neutrons", "commande": "play_until", "parametres": {"moment": "neutrons"}},
       {"mot": "و A، كاع les nucléons", "commande": "play_until", "parametres": {"moment": "nucleons"}},
       {"mot": "إذن A égale Z plus N", "cible": "centre:0"},
       {"mot": "كتعطي quatre-vingt-dix nucléons", "cible": "centre:1"}]),
    diapo_sim("ex8_3", "Question 3 : reconnaître des isotopes",
      "Isotopes : même Z, A différents.",
      SIM + "noyau.html?vue=isotopes", "Les isotopes de l'hydrogène et du carbone",
      ("شوف هاد les noyaux ديال l'hydrogène. كلهم عندهم un seul proton: نفس Z. ولكن ماعندهومش نفس العدد ديال les neutrons: A مختلف. "
       "نفس الشي ل le carbone douze و le carbone quatorze. هادو des isotopes. "
       "فالتمرين، le strontium quatre-vingt-dix و le strontium quatre-vingt-huit: نفس Z égale trente-huit، و A مختلف. إذن هوما des isotopes. "
       "l'yttrium عندو نفس A، ولكن Z égale trente-neuf: ماشي نفس l'élément."),
      [("Isotopes : même Z, A différents", "هادو des isotopes"), ("⁹⁰₃₈Sr et ⁸⁸₃₈Sr : isotopes", "إذن هوما des isotopes")],
      [{"mot": "شوف هاد les noyaux", "commande": "play_until", "parametres": {"moment": "hydrogene"}},
       {"mot": "كلهم عندهم un seul proton", "commande": "play_until", "parametres": {"moment": "meme_Z"}},
       {"mot": "ولكن ماعندهومش", "commande": "play_until", "parametres": {"moment": "A_different"}},
       {"mot": "نفس الشي ل le carbone", "commande": "play_until", "parametres": {"moment": "carbone"}},
       {"mot": "هادو des isotopes", "commande": "play_until", "parametres": {"moment": "definition"}},
       {"mot": "هادو des isotopes", "cible": "centre:0"},
       {"mot": "إذن هوما des isotopes", "cible": "centre:1"}]),
    diapo_sim("ex8_4", "Question 4 : deux isotopes, des neutrons en plus",
      "Même Z : la différence de A, ce sont des neutrons.",
      SIM + "segre.html?vue=isotopes", "Sur le diagramme (N, Z), les isotopes du carbone sont sur une même verticale",
      ("شوف le diagramme. les isotopes ديال le carbone كلهم عندهم Z égale six: كاينين على نفس الخط العمودي. "
       "le carbone douze فيه six neutrons، و le carbone quatorze فيه huit neutrons: deux neutrons زايدين، ونفس les protons. "
       "فالتمرين: cinquante-deux moins cinquante، كتعطي deux neutrons زايدين ف le strontium quatre-vingt-dix."),
      [("N(¹⁴C) − N(¹²C) = 8 − 6 = 2", "deux neutrons زايدين، ونفس les protons"), ("52 − 50 = 2 neutrons", "كتعطي deux neutrons")],
      [{"mot": "شوف le diagramme", "commande": "play_until", "parametres": {"moment": "vallee"}},
       {"mot": "كاينين على نفس الخط العمودي", "commande": "play_until", "parametres": {"moment": "ligne_isotopes"}},
       {"mot": "le carbone douze فيه six neutrons", "repere": "carbone_12"},
       {"mot": "و le carbone quatorze فيه huit neutrons", "repere": "carbone_14"},
       {"mot": "deux neutrons زايدين، ونفس les protons", "cible": "centre:0"},
       {"mot": "كتعطي deux neutrons", "cible": "centre:1"}]),
  ]),
  "facile": deck("facile", "Plus facile, pour s'entraîner", [
    qcm_facile("fa8_1", "Plus facile : la composition", "نتمرنو بسؤال ساهل. اختار الجواب الصحيح.",
      f"Le noyau {SR90} contient…", ["38 protons et 90 neutrons", "90 protons et 38 neutrons", "38 protons et 52 neutrons"], 2, {
        "2": {"juste": rep("مزيان! Z égale trente-huit protons، و N égale quatre-vingt-dix moins trente-huit، soit cinquante-deux neutrons.", "Juste : Z = 38 protons, N = 90 − 38 = 52 neutrons.")},
        "0": {"1": rep("ما تقلقش. quatre-vingt-dix هو A، كاع les nucléons، ماشي غير les neutrons. عاود اختار.", "90, c'est A : tous les nucléons, pas seulement les neutrons. Réessaie."),
              "2": rep("la réponse: trente-huit protons et cinquante-deux neutrons. N égale A moins Z.", "Réponse : 38 protons et 52 neutrons (N = A − Z = 90 − 38).")},
        "1": {"1": rep("رد البال: العدد اللي التحت هو Z، les protons. عاود اختار.", "Le nombre du bas, Z, compte les protons. Réessaie."),
              "2": rep("la réponse: trente-huit protons et cinquante-deux neutrons. قلبتي A و Z.", "Réponse : 38 protons et 52 neutrons ; tu as inversé A et Z.")}},
      "Le noyau de strontium quatre-vingt-dix contient ?"),
    qcm_facile("fa8_2", "Plus facile : le nombre de nucléons", "سؤال ساهل: شحال كيساوي A؟",
      "Un noyau contient 39 protons et 51 neutrons. Son nombre de nucléons est A = …", ["51", "90", "12"], 1, {
        "1": {"juste": rep("مزيان! A égale Z plus N، trente-neuf plus cinquante et un، quatre-vingt-dix.", "Juste : A = Z + N = 39 + 51 = 90.")},
        "0": {"1": rep("cinquante et un هوما غير les neutrons. A كيحسب حتى les protons. عاود.", "51, ce sont seulement les neutrons ; A compte aussi les protons. Réessaie."),
              "2": rep("la réponse: quatre-vingt-dix. A égale Z plus N.", "Réponse : A = Z + N = 90.")},
        "2": {"1": rep("douze هو الفرق، ماشي المجموع. A هو المجموع ديال les protons و les neutrons. عاود.", "12 est une différence ; A est une somme. Réessaie."),
              "2": rep("la réponse: quatre-vingt-dix. A égale Z plus N، ماشي N moins Z.", "Réponse : A = Z + N = 90 (pas N − Z).")}},
      "Un noyau contient trente-neuf protons et cinquante et un neutrons. A égale ?"),
    vrai_faux_facile("fa8_3", "Plus facile : vrai ou faux", "سؤال ساهل: قول واش كل جملة صحيحة ولا غالطة.",
      f"Les noyaux {SR90}, {SR88} et {Y90}.", [
        (f"{SR90} et {SR88} sont des isotopes.", True, "Même Z = 38 et A différents (90 et 88) : ce sont des isotopes."),
        (f"{SR90} et {Y90} sont des isotopes, car ils ont le même A.", False, "Des isotopes ont le même Z ; ici Z = 38 et Z = 39 : deux éléments différents."),
        ("Deux isotopes ont le même nombre de neutrons.", False, "Deux isotopes ont le même nombre de protons ; ce sont leurs neutrons qui diffèrent.")]),
    qcm_facile("fa8_4", "Plus facile : neutrons en plus", "سؤال ساهل على les neutrons.",
      f"{SR90} a 52 neutrons et {SR88} en a 50. Le strontium 90 a donc…", ["2 neutrons de plus", "2 protons de plus", "le même nombre de neutrons"], 0, {
        "0": {"juste": rep("مزيان! نفس les protons، و deux neutrons زايدين.", "Juste : même nombre de protons, 2 neutrons de plus.")},
        "1": {"1": rep("les deux عندهم Z égale trente-huit: نفس العدد ديال les protons. شنو اللي تبدل؟ عاود.", "Les deux ont Z = 38 : mêmes protons. Qu'est-ce qui change ? Réessaie."),
              "2": rep("la réponse: deux neutrons de plus. les protons ما تبدلوش.", "Réponse : 2 neutrons de plus ; les protons ne changent pas.")},
        "2": {"1": rep("cinquante-deux و cinquante ماشي نفس العدد. عاود.", "52 et 50 ne sont pas égaux. Réessaie."),
              "2": rep("la réponse: deux neutrons de plus، cinquante-deux moins cinquante.", "Réponse : 52 − 50 = 2 neutrons de plus.")}},
      "Le strontium quatre-vingt-dix a cinquante-deux neutrons, le strontium quatre-vingt-huit en a cinquante. Alors ?"),
  ]),
  "similaire": {
    "id": ID + "_b", "titre": "Même exercice, autres données : le césium 137",
    "enonce": {
      "intro": (f"Le césium 137 ({CS137}), radioactif, est lui aussi un produit des centrales nucléaires. Le césium naturel ne contient que "
                f"le noyau stable {CS133}. En se désintégrant, le césium 137 donne un noyau de baryum Ba qui contient 56 protons et 81 neutrons."),
      "intro_dit": ("نفس التمرين، بقيم أخرى. le césium cent trente-sept، radioactif، كيجي حتى هو من les centrales nucléaires. "
                    "le césium naturel فيه غير le césium cent trente-trois، stable. ملي كيتفكك le césium cent trente-sept، كيعطي noyau de baryum، "
                    "فيه cinquante-six protons et quatre-vingt-un neutrons."),
      "figures": [figure(CS137, CS133, ("noyau de baryum", "Ba", "56 protons, 81 neutrons"), "Les noyaux de l'exercice",
                         "Deux noyaux de césium écrits ᴬ_Z X, et le noyau de baryum donné par sa composition.")],
      "donnees": [f"Césium 137 : {CS137} (radioactif)", f"Césium 133 : {CS133} (stable)",
                  "Noyau de baryum Ba : 56 protons et 81 neutrons", "Notation ᴬ_Z X : A nombre de nucléons, Z nombre de charge"],
      "questions": [
        pt(question_semblable("1", f"Donner la composition du noyau de césium 137 {CS137}.",
          valeur("N", M1, "neutrons", f"Z = {W1} protons ; N = A − Z = {B1} − {W1} = {M1} neutrons"),
          ["Z = 55", "A = 137", "N = A − Z", "protons", "neutrons", "nombre de charge Z", "nombre de nucléons A", "137 − 55"],
          ["A = 137 neutrons", "N = A + Z"],
          corr([("1 : Z = 55 protons", "Z égale cinquante-cinq protons"),
                ("N = A − Z = 137 − 55 = 82 neutrons", "quatre-vingt-deux neutrons")],
               "Z égale cinquante-cinq protons. N égale A moins Z، soit cent trente-sept moins cinquante-cinq، كتعطي quatre-vingt-deux neutrons.")), 0.5),
        pt(question_semblable("2", "Le noyau de baryum formé contient 56 protons et 81 neutrons. Déterminer son nombre de nucléons A, puis écrire son symbole sous la forme ᴬ_Z Ba.",
          valeur("A", AB, "nucléons", f"A = Z + N = {ZB} + {NB} = {AB} nucléons, donc le noyau s'écrit {BA137}"),
          ["A = Z + N", "Z = 56", "N = 81", "nucléons", "A en haut", "Z en bas", "Ba", "donc"],
          ["A = 81", "A = N − Z"],
          corr([("2 : A = Z + N = 56 + 81 = 137 nucléons", "cent trente-sept nucléons"),
                (f"Le noyau de baryum s'écrit {BA137}", "le symbole")],
               "A égale Z plus N، soit cinquante-six plus quatre-vingt-un، كتعطي cent trente-sept nucléons. إذن le symbole: Ba، مع cent trente-sept الفوق، و cinquante-six التحت.")), 0.5),
        pt(question_semblable("3", f"Parmi les noyaux {CS137}, {CS133} et {BA137}, lesquels sont des isotopes ? Justifier.",
          phrase(f"{CS137} et {CS133} sont des isotopes : même Z = 55, A différents (137 et 133). "
                 f"{BA137} n'est pas un isotope du césium : même A = 137 que {CS137}, mais Z = 56 ≠ 55."),
          ["isotopes", "même Z", "Z = 55", "A différents", "137 et 133", "Z = 56", "≠", "car", "donc"],
          ["même A", "même nombre de neutrons"],
          corr([(f"3 : {CS137} et {CS133} : même Z = 55, A différents : isotopes", "نفس Z égale cinquante-cinq"),
                (f"{BA137} : Z = 56 ≠ 55 : pas un isotope du césium", "Z égale cinquante-six")],
               "le césium cent trente-sept و le césium cent trente-trois: نفس Z égale cinquante-cinq، و A مختلف: des isotopes. le baryum عندو Z égale cinquante-six: ماشي isotope ديال le césium.")), 0.5),
        pt(question_semblable("4", f"Calculer combien de neutrons le noyau {CS137} a de plus que le noyau {CS133}.",
          valeur("ΔN", M1 - M2, "neutrons", f"N(Cs 137) − N(Cs 133) = (137 − 55) − (133 − 55) = 82 − 78 = {M1 - M2} neutrons"),
          ["N = A − Z", "N(Cs 137)", "N(Cs 133)", "même Z", "différence", "−", "neutrons", "133 − 55"],
          ["137 − 133 protons", "82 + 78"],
          corr([("4 : N(Cs 137) = 82 ; N(Cs 133) = 133 − 55 = 78", "quatre-vingt-deux et soixante-dix-huit"),
                ("82 − 78 = 4 neutrons de plus", "quatre neutrons")],
               "le césium cent trente-sept فيه quatre-vingt-deux et le césium cent trente-trois فيه soixante-dix-huit: quatre-vingt-deux et soixante-dix-huit. الفرق: quatre neutrons.")), 0.25),
      ]}}
}

# --- Corrections de l'audit du 12/12/2026 (mêmes textes que le JSON publié) ---
_AUDIT_1212 = [('ex8_4', 'N(¹⁴C) − N(¹²C) = 8 − 6 = 2', 'Isotopes : même Z, des neutrons en plus', 1), ('ex8_4', '52 − 50 = 2 neutrons', 'N(⁹⁰Sr) − N(⁸⁸Sr) = 52 − 50 = 2 neutrons', 1)]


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
    pb = ecrire(EX)
    sys.exit(1 if pb else 0)
