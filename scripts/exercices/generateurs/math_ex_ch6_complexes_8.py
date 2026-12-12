# Exercice ch. 6 (nombres complexes), niveau FACILE (s'entraîner) : forme algébrique, i² = −1, puissances de i
# (compétence K1), un geste par question.
# Sources comparées (lecture seule, rien de copié) :
#  - carte_national.json, K1 : formulations « Écrire sous forme algébrique » (2025 N, 2023 R), « Vérifier que … est solution
#    de l'équation » (2024 N), « Déterminer les réels x et y tels que » ; pièges « i² = −1, pas 1 », « Im(z) est un réel :
#    Im(3 + i) = 1, pas i », « 0 est à la fois réel et imaginaire pur ».
#  - cours : nombre-i.html (cycle de période 4), calculs.html (c1, c2, a5), plan.html (réels et imaginaires purs).
# Différent des exercices math_ex_ch6_complexes_1 à 7 et des exemples du cours (i²⁰²⁶ du rappel, (1 + i)², (3 + i)(2 − i)).
# Données propres à Moalim : i⁴¹ = i, i⁵⁰ = −1 ; (2 + i)² − 3i = 3 + i ; z_m = (m² − 1) + (m + 1)i ;
# (x + 2y) + (x − y)i = 5 + 2i ⇒ (3 ; 1) ; z² − 4z + 13 = 0 a pour solutions 2 ± 3i.
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _commun import *  # noqa
from _commun_ch6 import plan

C = "/media/simulations/maths/operations-formes-tableau/"
ID = "math_ex_ch6_complexes_8"


def Q(qid, texte, dit, reponse, cl_aides, cl_pieges, aides, lignes, parole, ex, fa, points):
    return {"id": qid, "texte": texte, "texte_dit": dit, "reponse": reponse,
            "clavier": {"aides": cl_aides, "pieges": cl_pieges}, "aides": [aide(*a) for a in aides],
            "correction": correction(lignes, parole), "explication": ex, "facile": fa, "points": points}


def QS(qid, texte, reponse, cl_aides, cl_pieges, lignes, parole, points):
    return {"id": qid, "texte": texte, "reponse": reponse, "clavier": {"aides": cl_aides, "pieges": cl_pieges},
            "correction": correction(lignes, parole), "points": points}


def fig(points):
    return plan("Le plan complexe", "Le plan complexe, où l'on placera M₁ et M₂ à la question 5 ; tout se calcule par écrit, rien ne se lit.",
                points, xs=(-3, 4), ys=(-4, 4))


Q1 = Q("1", "Calculer i³ et i⁴, puis en déduire i⁴¹ et i⁵⁰.",
       "السؤال un: حسب i puissance trois و i puissance quatre، ومن بعد استنتج i puissance quarante et un و i puissance cinquante.",
       phrase("i³ = i² × i = −i ; i⁴ = (i²)² = 1. 41 = 4 × 10 + 1, donc i⁴¹ = (i⁴)¹⁰ × i = i ; 50 = 4 × 12 + 2, donc i⁵⁰ = (i⁴)¹² × i² = −1."),
       ["i² = −1", "i³ = −i", "i⁴ = 1", "41 = 4 × 10 + 1", "50 = 4 × 12 + 2", "(i⁴)ᵏ = 1", "i⁴¹ = i", "i⁵⁰ = −1"],
       ["i⁴ = −1", "i³ = i", "i⁵⁰ = 1"],
       [("i³ = i² × i et i⁴ = i² × i², avec i² = −1.", "i puissance trois égale i carré fois i، و i carré égale moins un."),
        ("i⁴ = 1 : divise l'exposant par 4 et garde seulement le reste.", "i puissance quatre égale un: قسم l'exposant على quatre، وخلي غير الباقي.")],
       [("1 : i³ = i² × i = −i ; i⁴ = (i²)² = 1", "i puissance quatre égale un"),
        ("41 = 4 × 10 + 1 : i⁴¹ = (i⁴)¹⁰ × i = i", "i puissance quarante et un égale i"),
        ("50 = 4 × 12 + 2 : i⁵⁰ = (i⁴)¹² × i² = −1", "i puissance cinquante égale moins un")],
       "السؤال un. i puissance trois égale i carré fois i، يعني moins i. و i puissance quatre égale un. quarante et un égale quatre fois dix plus un، إذن i puissance quarante et un égale i. و cinquante égale quatre fois douze plus deux، إذن i puissance cinquante égale i carré، يعني i puissance cinquante égale moins un.",
       "ex_c8_1", "fa_c8_1", 0.5)

Q2 = Q("2", "Écrire le nombre z = (2 + i)² − 3i sous forme algébrique, puis donner Re(z) et Im(z).",
       "السؤال deux: كتب z égale deux plus i، الكل au carré، moins trois i، sous forme algébrique، ومن بعد عطي la partie réelle و la partie imaginaire.",
       phrase("(2 + i)² = 4 + 4i + i² = 4 + 4i − 1 = 3 + 4i, donc z = 3 + 4i − 3i = 3 + i : Re(z) = 3 et Im(z) = 1."),
       ["(a + b)² = a² + 2ab + b²", "i² = −1", "(2 + i)² = 3 + 4i", "z = 3 + i", "Re(z) = 3", "Im(z) = 1", "4 + 4i − 1", "−3i"],
       ["(2 + i)² = 4 + i²", "Im(z) = i", "(2 + i)² = 5 + 4i"],
       [("Développe avec (a + b)² = a² + 2ab + b², puis remplace i² par −1.", "نشر ب l'identité remarquable، ومن بعد بدل i carré ب moins un."),
        ("Im(z) est un réel : c'est le nombre devant i, sans le i.", "la partie imaginaire عدد réel: هو العدد اللي قدام i، بلا i.")],
       [("2 : (2 + i)² = 4 + 4i + i² = 3 + 4i", "deux plus i au carré"),
        ("z = 3 + 4i − 3i = 3 + i", "z égale trois plus i"),
        ("Re(z) = 3 ; Im(z) = 1", "la partie imaginaire égale un")],
       "السؤال deux. deux plus i au carré égale quatre plus quatre i plus i carré. و i carré égale moins un، إذن trois plus quatre i. ناقص trois i: z égale trois plus i. la partie réelle égale trois، و la partie imaginaire égale un، ماشي i.",
       "ex_c8_2", "fa_c8_2", 0.5)

Q3 = Q("3", "Pour tout réel m, on pose z_m = (m² − 1) + (m + 1)i. Déterminer les valeurs de m pour lesquelles z_m est réel, puis celles pour lesquelles z_m est imaginaire pur.",
       "السؤال trois: z m égale m carré moins un، plus m plus un، fois i. عطي les valeurs ديال m اللي فيهم z m réel، ومن بعد اللي فيهم z m imaginaire pur.",
       phrase("z_m est réel ⇔ Im(z_m) = 0 ⇔ m + 1 = 0 ⇔ m = −1. z_m est imaginaire pur ⇔ Re(z_m) = 0 ⇔ m² − 1 = 0 ⇔ m = 1 ou m = −1. Pour m = −1, z_m = 0, à la fois réel et imaginaire pur."),
       ["réel ⇔ Im = 0", "imaginaire pur ⇔ Re = 0", "m + 1 = 0", "m² − 1 = 0", "m = −1", "m = 1 ou m = −1", "(m − 1)(m + 1)", "z = 0"],
       ["réel ⇔ Re = 0", "m² − 1 = 0 ⇔ m = 1", "imaginaire pur ⇔ Im = 0"],
       [("Réel : la partie imaginaire est nulle. Imaginaire pur : la partie réelle est nulle.",
         "réel: la partie imaginaire zéro. imaginaire pur: la partie réelle zéro."),
        ("m² − 1 = (m − 1)(m + 1) : il y a deux valeurs. Que vaut z_m pour m = −1 ?",
         "m carré moins un égale m moins un fois m plus un: كاينين جوج valeurs. شحال كيساوي z m ملي m égale moins un؟")],
       [("3 : z_m réel ⇔ m + 1 = 0 ⇔ m = −1", "m égale moins un"),
        ("z_m imaginaire pur ⇔ m² − 1 = 0 ⇔ m = 1 ou m = −1", "m égale un ولا m égale moins un"),
        ("pour m = −1 : z_m = 0, réel et imaginaire pur", "zéro réel و imaginaire pur ف نفس الوقت")],
       "السؤال trois. z m réel ملي la partie imaginaire zéro: m plus un égale zéro، إذن m égale moins un. z m imaginaire pur ملي la partie réelle zéro: m carré moins un égale zéro، إذن m égale un ولا m égale moins un. و ملي m égale moins un، z m égale zéro: zéro réel و imaginaire pur ف نفس الوقت.",
       "ex_c8_3", "fa_c8_3", 0.75)

Q4 = Q("4", "Déterminer les réels x et y tels que (x + 2y) + (x − y)i = 5 + 2i.",
       "السؤال quatre: لقا les réels x و y بحيث x plus deux y، plus x moins y fois i، égale cinq plus deux i.",
       phrase("Deux complexes sont égaux si leurs parties réelles et leurs parties imaginaires sont égales : x + 2y = 5 et x − y = 2. En soustrayant : 3y = 3, donc y = 1 et x = 3."),
       ["parties réelles égales", "parties imaginaires égales", "x + 2y = 5", "x − y = 2", "3y = 3", "y = 1", "x = 3", "système"],
       ["x + 2y = 5 + 2i", "x − y = 2i", "y = −1"],
       [("Identifie : partie réelle avec partie réelle, partie imaginaire avec partie imaginaire.",
         "قارن: la partie réelle مع la partie réelle، و la partie imaginaire مع la partie imaginaire."),
        ("Tu obtiens un système : soustrais la deuxième équation de la première.", "كيعطيك système: نقص l'équation الثانية من الأولى.")],
       [("4 : x + 2y = 5 et x − y = 2", "système"),
        ("on soustrait : 3y = 3, donc y = 1", "y égale un"),
        ("x = 2 + y = 3", "x égale trois")],
       "السؤال quatre. جوج complexes متساويين ملي les parties réelles متساويين و les parties imaginaires متساويين. كيعطينا système: x plus deux y égale cinq، و x moins y égale deux. ملي كننقصو: trois y égale trois، إذن y égale un، و x égale trois.",
       "ex_c8_4", "fa_c8_4", 0.5)

Q5 = Q("5", "Vérifier que z₁ = 2 + 3i et z₂ = 2 − 3i sont solutions de l'équation z² − 4z + 13 = 0, puis placer les points M₁ et M₂ d'affixes z₁ et z₂.",
       "السؤال cinq: عندنا l'équation z carré moins quatre z plus treize égale zéro. تحقق بلي z un égale deux plus trois i، و z deux égale deux moins trois i، حلول ديالها. ومن بعد حط les points M un و M deux.",
       phrase("z₁² = 4 + 12i + 9i² = −5 + 12i, donc z₁² − 4z₁ + 13 = −5 + 12i − 8 − 12i + 13 = 0. z₂² = 4 − 12i − 9 = −5 − 12i, donc z₂² − 4z₂ + 13 = −5 − 12i − 8 + 12i + 13 = 0. M₁(2 ; 3) et M₂(2 ; −3), symétriques par rapport à l'axe réel."),
       ["z₁² = −5 + 12i", "z₂² = −5 − 12i", "−4z₁ = −8 − 12i", "−4z₂ = −8 + 12i", "= 0", "M₁(2 ; 3)", "M₂(2 ; −3)", "i² = −1"],
       ["z₁² = 4 + 9i²", "z₁² = 13 + 12i", "M₁(3 ; 2)"],
       [("Remplace z par z₁ : calcule d'abord z₁² = (2 + 3i)², puis −4z₁.", "عوض z ب z un: حسب الأول z un carré، ومن بعد moins quatre z un."),
        ("Le point d'affixe a + ib est M(a ; b).", "النقطة اللي l'affixe ديالها a plus i b هي M a، b.")],
       [("5 : z₁² = (2 + 3i)² = −5 + 12i", "z un carré"),
        ("z₁² − 4z₁ + 13 = −5 + 12i − 8 − 12i + 13 = 0", "z un حل"),
        ("z₂² − 4z₂ + 13 = −5 − 12i − 8 + 12i + 13 = 0", "z deux حتى هو حل"),
        ("M₁(2 ; 3) et M₂(2 ; −3)", "M un و M deux")],
       "السؤال cinq. z un carré égale quatre plus douze i plus neuf i carré، يعني moins cinq plus douze i. ناقص quatre z un، يعني ناقص huit ناقص douze i، و plus treize: كيعطي zéro. إذن z un حل. نفس الحساب: z deux حتى هو حل. M un و M deux: deux، trois، و deux، moins trois.",
       "ex_c8_5", "fa_c8_5", 0.75)

SIM1 = sim("ex_c8_1", "Question 1 : le cycle des puissances de i",
           "i⁴ = 1 : les puissances de i reviennent tous les 4.",
           C + "nombre-i.html?vue=cycle", "Le cycle i, −1, −i, 1",
           "شوف: i puissance zéro égale un. كل مرة كنضربو ف i، كندورو quart de tour. من بعد quatre tours كنرجعو للبداية: i puissance quatre égale un. باش تحسب i puissance n، خد الباقي ديال n على quatre. فالتمرين ديالك: quarante et un، الباقي un، إذن i. و cinquante، الباقي deux، إذن moins un.",
           [("i⁴¹ = i ; i⁵⁰ = i² = −1", "فالتمرين ديالك")],
           [jusqua("شوف", "un"), jusqua("كل مرة", "tours"), jusqua("من بعد quatre tours", "cycle"), jusqua("باش تحسب", "compteur"),
            montre("فالتمرين ديالك", "centre:0")])

SIM2 = sim("ex_c8_2", "Question 2 : un carré, puis i² = −1",
           "(a + b)² = a² + 2ab + b², puis i² = −1.",
           C + "calculs.html?vue=c2", "Le développement de (1 + i)²",
           "شوف: un plus i au carré، l'identité remarquable. بدل i carré ب moins un. كيعطي deux i. نفس الطريقة مع un moins i، و مع la puissance quatre. فالتمرين ديالك: deux plus i au carré égale trois plus quatre i، ناقص trois i، يعني trois plus i.",
           [("(2 + i)² = 3 + 4i ; z = 3 + i", "فالتمرين ديالك")],
           [jusqua("شوف", "identite"), jusqua("بدل i carré", "remplace"), jusqua("كيعطي deux i", "carre"),
            jusqua("نفس الطريقة", "puissance"), montre("فالتمرين ديالك", "centre:0")])

SIM3 = sim("ex_c8_3", "Question 3 : réels et imaginaires purs",
           "Réel : Im = 0 (axe réel). Imaginaire pur : Re = 0 (axe imaginaire). 0 est les deux.",
           C + "plan.html?vue=purs", "Les réels sur l'axe réel, les imaginaires purs sur l'axe imaginaire",
           "شوف le plan complexe. les réels على l'axe réel: la partie imaginaire zéro. les imaginaires purs على l'axe imaginaire: la partie réelle zéro. و zéro ف جوج: réel و imaginaire pur. فالتمرين ديالك: z m réel ملي m égale moins un، و imaginaire pur ملي m égale un ولا moins un.",
           [("réel : m = −1 ; imaginaire pur : m = 1 ou m = −1", "فالتمرين ديالك")],
           [jusqua("شوف le plan", "axes"), jusqua("les réels", "reels"), jusqua("les imaginaires purs", "imaginaires"),
            jusqua("و zéro ف جوج", "zero"), montre("فالتمرين ديالك", "centre:0")])

SIM4 = sim("ex_c8_4", "Question 4 : identifier les parties",
           "z = z′ ⇔ Re(z) = Re(z′) et Im(z) = Im(z′).",
           C + "calculs.html?vue=a5", "Égalité de deux complexes",
           "شوف la règle: جوج complexes متساويين ملي les parties réelles متساويين و les parties imaginaires متساويين. l'énoncé. les parties réelles. les parties imaginaires. la solution، و la vérification. فالتمرين ديالك: x plus deux y égale cinq، و x moins y égale deux، إذن x égale trois و y égale un.",
           [("x + 2y = 5 et x − y = 2 : x = 3, y = 1", "فالتمرين ديالك")],
           [jusqua("شوف la règle", "regle"), jusqua("l'énoncé", "enonce"), jusqua("les parties réelles.", "reelles"),
            jusqua("les parties imaginaires.", "imaginaires"), jusqua("la solution", "solution"), jusqua("و la vérification", "verification"),
            montre("فالتمرين ديالك", "centre:0")])

SIM5 = sim("ex_c8_5", "Question 5 : calculer avec i",
           "Développer, remplacer i² par −1, regrouper.",
           C + "calculs.html?vue=c1", "Somme et produit de deux complexes",
           "شوف la somme: كنجمعو les parties réelles و les parties imaginaires. le produit: كننشرو. بدل i carré ب moins un. كنجمعو. النتيجة، و كنقراو la partie réelle و la partie imaginaire. فالتمرين ديالك: z un carré moins quatre z un plus treize، الحساب كيعطي zéro.",
           [("z₁² − 4z₁ + 13 = −5 + 12i − 8 − 12i + 13 = 0", "فالتمرين ديالك")],
           [jusqua("شوف la somme", "somme"), jusqua("le produit", "developpe"), jusqua("بدل i carré", "remplace"),
            jusqua("كنجمعو.", "regroupe"), jusqua("النتيجة", "resultat"), jusqua("و كنقراو", "lecture"), montre("فالتمرين ديالك", "centre:0")])

FA1 = qcm("fa_c8_1", "Plus facile : i⁴", "نتمرنو على les puissances ديال i.",
          "i⁴ = …", ["1", "−1", "i"], 0, [
              ("برافو! i puissance quatre égale i carré fois i carré، يعني un.", "Juste : i⁴ = (−1)² = 1."),
              (("ما تقلقش. moins un هو i carré. عاود اختار.", "C'est i² qui vaut −1. Réessaie."),
               ("الجواب: un.", "Réponse : 1.")),
              (("قريب! i هو i puissance un ولا i puissance cinq. عاود اختار.", "i, c'est i¹ ou i⁵. Réessaie."),
               ("الجواب: un.", "Réponse : 1."))],
          "i puissance quatre égale ?")

FA2 = qcm("fa_c8_2", "Plus facile : la partie imaginaire", "سؤال ساهل على la partie imaginaire.",
          "Im(3 + i) = …", ["1", "i", "3"], 0, [
              ("برافو! la partie imaginaire عدد réel: un.", "Juste : Im(3 + i) = 1."),
              (("ما تقلقش. هادا هو الفخ: la partie imaginaire réel، بلا i. عاود اختار.", "Im(z) est un réel, sans le i. Réessaie."),
               ("الجواب: un.", "Réponse : 1.")),
              (("قريب! trois هي la partie réelle. عاود اختار.", "3, c'est Re(z). Réessaie."),
               ("الجواب: un.", "Réponse : 1."))],
          "la partie imaginaire ديال trois plus i ?")

FA3 = vrai_faux("fa_c8_3", "Plus facile : vrai ou faux", "Réel : Im = 0 ; imaginaire pur : Re = 0.", "سؤال ساهل: صحيح ولا غالط؟", [
    ("5i est imaginaire pur.", True, "Re(5i) = 0."),
    ("2 + 0i est réel.", True, "Im = 0."),
    ("0 n'est ni réel ni imaginaire pur.", False, "0 est à la fois réel et imaginaire pur.")])

FA4 = association("fa_c8_4", "Plus facile : identifier", "Relie chaque égalité à ce qu'elle donne.",
                  "نتمرنو: ربط كل égalité مع النتيجة ديالها.", "x et y sont réels. Relie chaque égalité à sa solution.",
                  [("1", "x + yi = 4 − i"), ("2", "x + yi = 3i"), ("3", "x + yi = 2")],
                  [("a", "x = 4 et y = −1"), ("b", "x = 0 et y = 3"), ("c", "x = 2 et y = 0")],
                  {"1": "a", "2": "b", "3": "c"},
                  {"1-a": ("Oui : Re = 4, Im = −1.", "برافو."), "1-b": ("La partie réelle de 4 − i est 4, pas 0.", "لا، la partie réelle quatre."),
                   "1-c": ("La partie réelle de 4 − i est 4, pas 2.", "لا."),
                   "2-a": ("3i n'a pas de partie réelle : x = 0.", "لا، x égale zéro."), "2-b": ("Oui : 3i = 0 + 3i.", "برافو."),
                   "2-c": ("3i est imaginaire pur : x = 0.", "لا."),
                   "3-a": ("2 est réel : y = 0.", "لا، y égale zéro."), "3-b": ("2 est réel, pas imaginaire pur.", "لا."),
                   "3-c": ("Oui : 2 = 2 + 0i.", "برافو.")},
                  ("(1 ; a) (2 ; b) (3 ; c).", "كنقارنو la partie réelle مع la partie réelle، و la partie imaginaire مع la partie imaginaire."))

FA5 = qcm("fa_c8_5", "Plus facile : (3i)²", "سؤال ساهل: i carré égale moins un.",
          "(3i)² = …", ["−9", "9", "6i"], 0, [
              ("برافو! neuf fois i carré، يعني moins neuf.", "Juste : (3i)² = 9i² = −9."),
              (("ما تقلقش. نسيتي i carré égale moins un. عاود اختار.", "Tu as oublié i² = −1. Réessaie."),
               ("الجواب: moins neuf.", "Réponse : −9.")),
              (("قريب! ولكن au carré، ماشي fois deux. عاود اختار.", "Le carré n'est pas le double. Réessaie."),
               ("الجواب: moins neuf.", "Réponse : −9."))],
          "trois i au carré égale ?")

# M₁ et M₂ ne sont plus dessinés : la question 5 demande à l'élève de les placer (audit du 12/12/2026).
PTS = []
PTS_B = []

EX = {
    "id": ID, "type": "exercice", "version": 1, "status": "published",
    "matiere": "mathematiques", "chapitre": "operations_formes", "cours": "math_ch6_nombres_complexes",
    "titre": "Forme algébrique : i², puissances de i, égalité de complexes", "niveau": "facile", "duree_min": 15, "origine": ORIGINE,
    "competences": ["Puissances de i (cycle de 4)", "Forme algébrique : développer et i² = −1", "Réel, imaginaire pur",
                    "Égalité de deux complexes", "Vérifier une solution d'équation"],
    "enonce": {
        "intro": "Le plan complexe est rapporté à un repère orthonormé direct (O ; u⃗, v⃗). On rappelle que i² = −1.",
        "intro_dit": "دابا نقراو l'énoncé. le plan complexe، و i carré égale moins un.",
        "figures": [fig(PTS)],
        "donnees": ["i² = −1", "z = a + ib (a, b réels) : Re(z) = a, Im(z) = b"],
        "questions": [Q1, Q2, Q3, Q4, Q5]},
    "explication": deck("explication", "Explication animée", [SIM1, SIM2, SIM3, SIM4, SIM5]),
    "facile": deck("facile", "Plus facile, pour s'entraîner", [FA1, FA2, FA3, FA4, FA5]),
    "similaire": {"id": ID + "_b", "titre": "Même exercice, autres données", "enonce": {
        "intro": "Le plan complexe est rapporté à un repère orthonormé direct (O ; u⃗, v⃗). On rappelle que i² = −1.",
        "intro_dit": "نفس التمرين، بأعداد أخرى.",
        "figures": [fig(PTS_B)],
        "donnees": ["i² = −1"],
        "questions": [
            QS("1", "Calculer i³ et i⁴, puis en déduire i³⁷ et i⁶³.",
               phrase("i³ = −i ; i⁴ = 1. 37 = 4 × 9 + 1, donc i³⁷ = i ; 63 = 4 × 15 + 3, donc i⁶³ = i³ = −i."),
               ["i⁴ = 1", "37 = 4 × 9 + 1"], ["i⁶³ = i"],
               [("1 : i³⁷ = i ; i⁶³ = i³ = −i", "الباقي un")],
               "trente-sept، الباقي un: i. soixante-trois، الباقي trois: moins i.", 0.5),
            QS("2", "Écrire le nombre z = (1 + 2i)² + 2i sous forme algébrique, puis donner Re(z) et Im(z).",
               phrase("(1 + 2i)² = 1 + 4i − 4 = −3 + 4i, donc z = −3 + 6i : Re(z) = −3 et Im(z) = 6."),
               ["(1 + 2i)² = −3 + 4i"], ["Im(z) = 6i"],
               [("2 : z = −3 + 4i + 2i = −3 + 6i", "z égale moins trois plus six i")],
               "z égale moins trois plus six i: la partie réelle moins trois، la partie imaginaire six.", 0.5),
            QS("3", "Pour tout réel m, on pose z_m = (m² − 4) + (m − 2)i. Déterminer les valeurs de m pour lesquelles z_m est réel, puis celles pour lesquelles z_m est imaginaire pur.",
               phrase("z_m réel ⇔ m − 2 = 0 ⇔ m = 2. z_m imaginaire pur ⇔ m² − 4 = 0 ⇔ m = 2 ou m = −2 (pour m = 2, z_m = 0)."),
               ["réel ⇔ Im = 0", "m = 2 ou m = −2"], ["m² − 4 = 0 ⇔ m = 2"],
               [("3 : réel : m = 2 ; imaginaire pur : m = 2 ou m = −2", "m égale deux")],
               "réel ملي m égale deux. imaginaire pur ملي m égale deux ولا moins deux.", 0.75),
            QS("4", "Déterminer les réels x et y tels que (2x + y) + (x − y)i = 7 − i.",
               phrase("2x + y = 7 et x − y = −1. En additionnant : 3x = 6, donc x = 2 et y = 3."),
               ["2x + y = 7", "x − y = −1"], ["x − y = 1"],
               [("4 : 3x = 6 : x = 2 ; y = 3", "x égale deux")],
               "ملي كنجمعو: trois x égale six، إذن x égale deux و y égale trois.", 0.5),
            QS("5", "Vérifier que z₁ = −1 + 2i et z₂ = −1 − 2i sont solutions de l'équation z² + 2z + 5 = 0, puis placer les points M₁ et M₂ d'affixes z₁ et z₂.",
               phrase("z₁² = 1 − 4i − 4 = −3 − 4i, donc z₁² + 2z₁ + 5 = −3 − 4i − 2 + 4i + 5 = 0 ; z₂² = −3 + 4i, donc z₂² + 2z₂ + 5 = −3 + 4i − 2 − 4i + 5 = 0. M₁(−1 ; 2) et M₂(−1 ; −2)."),
               ["z₁² = −3 − 4i"], ["z₁² = −5 − 4i"],
               [("5 : z₁² + 2z₁ + 5 = −3 − 4i − 2 + 4i + 5 = 0", "z un حل")],
               "z un carré égale moins trois moins quatre i. الحساب كيعطي zéro، إذن z un حل، و z deux حتى هو.", 0.75)]}}
}

if __name__ == "__main__":
    ecrire(EX)
