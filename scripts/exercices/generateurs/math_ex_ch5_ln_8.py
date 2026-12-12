# Exercice ch. 5 (fonctions logarithmiques), niveau FACILE (s'entraîner) : connaître la fonction ln (compétence K1 :
# ln 1 = 0, ln e = 1, ln(eʳ) = r, (ln x)′ = 1/x, ln strictement croissante, signe de ln x), un geste par question.
# Sources comparées (lecture seule, rien de copié) :
#  - carte_national.json, K1 : formulations « Calculer g(1) et h(1) » (2026 N), « Calculer f(0) et vérifier que f(x) > 0 »
#    (2024 R), « Calculer g(1) » (2018 R) ; pièges « e^{x−1} en x = 1 vaut e⁰, pas e » (2026 N), « ln t > 0 seulement si
#    t > 1, pas si t > 0 » (2024 R) ; attendus 2026 N (remplacer x par 1, ln 1 = 0, comparer).
#  - nationaux modèles : 2026 N partie I 1-a (g(x) = 1 − ln x : calculer g(1)) ; 2024 R (signe de ln) ; 2018 R.
#  - cours : naissance.html (ln 1 = 0, (ln x)′ = 1/x), courbe.html (e, puissances de e, croissance, signe, comparaison).
# Différent de math_ex_ch5_ln_5 (lecture graphique de a + b ln x) et des exemples du cours.
# Données propres à Moalim : g(x) = 2 − ln x, h(x) = x + ln x sur ]0 ; +∞[ ; g(e²) = 0 ; e < 3 < e² ⇒ 0 < g(3) < 1.
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _commun import *  # noqa

L = "/media/simulations/maths/ln-tableau/"
ID = "math_ex_ch5_ln_8"


def Q(qid, texte, dit, reponse, cl_aides, cl_pieges, aides, lignes, parole, ex, fa, points):
    return {"id": qid, "texte": texte, "texte_dit": dit, "reponse": reponse,
            "clavier": {"aides": cl_aides, "pieges": cl_pieges}, "aides": [aide(*a) for a in aides],
            "correction": correction(lignes, parole), "explication": ex, "facile": fa, "points": points}


def QS(qid, texte, reponse, cl_aides, cl_pieges, lignes, parole, points):
    return {"id": qid, "texte": texte, "reponse": reponse, "clavier": {"aides": cl_aides, "pieges": cl_pieges},
            "correction": correction(lignes, parole), "points": points}


def figure(eg, eh, titre):
    return {"type": "courbe", "titre": titre,
            "axes": {"x": {"min": 0, "max": 8, "nom": "x", "graduations": [1, 2, 3, 4, 5, 6, 7]},
                     "y": {"min": -3, "max": 6, "nom": "y", "graduations": [-2, -1, 1, 2, 3, 4, 5]}},
            "legende": "Les courbes (C_g) (cyan) et (C_h) (orange) sur ]0 ; +∞[ ; les valeurs sont à calculer, pas à lire.",
            "elements": [{"f": "courbe", "expr": eg, "de": 0.08, "a": 8, "couleur": "cyan", "texte": "(C_g)", "texte_x": 1.2, "pos": "ne"},
                         {"f": "courbe", "expr": eh, "de": 0.12, "a": 4.2, "couleur": "orange", "texte": "(C_h)", "texte_x": 3.6, "pos": "no"}]}


Q1 = Q("1", "Calculer g(1) et h(1).",
       "السؤال un: حسب g de un، و h de un.",
       phrase("g(1) = 2 − ln 1 = 2 − 0 = 2 ; h(1) = 1 + ln 1 = 1 + 0 = 1."),
       ["ln 1 = 0", "g(1) = 2 − ln 1", "h(1) = 1 + ln 1", "on remplace x par 1", "2 − 0", "1 + 0", "=", "et"],
       ["ln 1 = 1", "g(1) = 1", "ln 1 = e"],
       [("Remplace x par 1 dans chaque expression.", "عوض x ب un ف كل expression."),
        ("ln 1 = 0 : c'est le premier fait à connaître sur ln.", "ln de un égale zéro: هادي أول حاجة كنعرفوها على ln.")],
       [("1 : g(1) = 2 − ln 1 = 2 − 0 = 2", "g de un égale deux"),
        ("h(1) = 1 + ln 1 = 1 + 0 = 1", "h de un égale un")],
       "السؤال un. ln de un égale zéro. إذن g de un égale deux moins zéro، يعني g de un égale deux. و h de un égale un plus zéro، يعني h de un égale un.",
       "ex_l8_1", "fa_l8_1", 0.5)

Q2 = Q("2", "Calculer g(e).",
       "السؤال deux: حسب g de e.",
       valeur("g(e)", 1, "g(e) = 2 − ln e = 2 − 1 = 1"),
       ["ln e = 1", "g(e) = 2 − ln e", "on remplace x par e", "2 − 1", "e ≈ 2,72", "=", "le nombre e", "ln(e) ="],
       ["ln e = e", "ln e = 0", "g(e) = 2 − e"],
       [("Remplace x par e : g(e) = 2 − ln e.", "عوض x ب e: g de e égale deux moins ln de e."),
        ("Le nombre e est celui dont le ln vaut 1 : ln e = 1.", "le nombre e هو العدد اللي ln ديالو égale un.")],
       [("2 : g(e) = 2 − ln e", "deux moins ln de e"),
        ("= 2 − 1 = 1", "g de e égale un")],
       "السؤال deux. g de e égale deux moins ln de e. و ln de e égale un. إذن g de e égale un.",
       "ex_l8_2", "fa_l8_2", 0.5)

Q3 = Q("3", "Montrer que g(e²) = 0, puis en déduire le point d'intersection de la courbe (C_g) avec l'axe des abscisses.",
       "السؤال trois: بين بلي g de e carré égale zéro، ومن بعد استنتج النقطة اللي فيها la courbe ديال g كتقطع l'axe des abscisses.",
       phrase("ln(e²) = 2 ln e = 2, donc g(e²) = 2 − 2 = 0. De plus g(x) = 0 ⇔ ln x = 2 ⇔ ln x = ln(e²) ⇔ x = e², donc e² est la seule solution : (C_g) coupe l'axe des abscisses au seul point A(e² ; 0)."),
       ["ln(eʳ) = r", "ln(e²) = 2", "g(e²) = 2 − 2", "g(x) = 0", "A(e² ; 0)", "axe des abscisses : y = 0", "donc", "abscisse e²"],
       ["ln(e²) = e", "A(0 ; e²)", "ln(e²) = 1"],
       [("ln(eʳ) = r : ln(e²) vaut 2.", "ln de e puissance r égale r: إذن ln de e carré égale deux."),
        ("Un point de l'axe des abscisses a une ordonnée nulle : g(x) = 0. Écris ses deux coordonnées.",
         "نقطة على l'axe des abscisses، l'ordonnée ديالها zéro: g de x égale zéro. كتب les deux coordonnées.")],
       [("3 : ln(e²) = 2 ln e = 2", "ln de e carré égale deux"),
        ("g(e²) = 2 − 2 = 0", "إذن g de e carré égale deux moins deux"),
        ("(C_g) coupe l'axe des abscisses au point A(e² ; 0)", "النقطة A")],
       "السؤال trois. ln de e carré égale deux fois ln de e، يعني deux. إذن g de e carré égale deux moins deux، يعني zéro. و g de x égale zéro يعني ln x égale deux، يعني x égale e carré: إذن هادي هي الوحيدة. la courbe كتقطع l'axe des abscisses ف النقطة A، e carré، zéro.",
       "ex_l8_3", "fa_l8_3", 0.5)

Q4 = Q("4", "Calculer g′(x) et h′(x) pour tout x ∈ ]0 ; +∞[, puis donner le sens de variation de g et de h sur ]0 ; +∞[.",
       "السؤال quatre: حسب g prime de x و h prime de x، ومن بعد عطي le sens de variation ديال g و h.",
       phrase("(ln x)′ = 1/x. g′(x) = −1/x < 0 sur ]0 ; +∞[ : g est strictement décroissante. h′(x) = 1 + 1/x > 0 sur ]0 ; +∞[ : h est strictement croissante."),
       ["(ln x)′ = 1/x", "g′(x) = −1/x", "h′(x) = 1 + 1/x", "x > 0", "−1/x < 0", "1 + 1/x > 0", "strictement décroissante",
        "strictement croissante"],
       ["(ln x)′ = ln x", "g′(x) = 1/x", "(ln x)′ = 1/ln x"],
       [("La dérivée de ln x est 1/x ; celle d'une constante est 0.", "la dérivée ديال ln x هي un sur x، و la dérivée ديال constante هي zéro."),
        ("x > 0 : 1/x > 0. Quel est alors le signe de −1/x, et de 1 + 1/x ?", "x positif: un sur x positif. إذن شنو le signe ديال moins un sur x، و un plus un sur x؟")],
       [("4 : (ln x)′ = 1/x", "la dérivée ديال ln"),
        ("g′(x) = −1/x < 0 : g est strictement décroissante sur ]0 ; +∞[", "décroissante"),
        ("h′(x) = 1 + 1/x > 0 : h est strictement croissante sur ]0 ; +∞[", "croissante")],
       "السؤال quatre. la dérivée ديال ln x هي un sur x. g prime de x égale moins un sur x، négatif: g strictement décroissante. h prime de x égale un plus un sur x، positif: h strictement croissante.",
       "ex_l8_4", "fa_l8_4", 0.5)

Q5 = Q("5", "Donner le signe de ln x sur ]0 ; 1[ et sur ]1 ; +∞[, puis en déduire que h(x) > 0 pour tout x ∈ [1 ; +∞[.",
       "السؤال cinq: عطي le signe ديال ln x على zéro، un، و على un، plus l'infini. ومن بعد استنتج بلي h de x positif لكل x من un حتى plus l'infini.",
       phrase("ln x < 0 sur ]0 ; 1[, ln 1 = 0 et ln x > 0 sur ]1 ; +∞[. Pour x ≥ 1 : ln x ≥ 0 et x ≥ 1, donc h(x) = x + ln x ≥ 1 > 0."),
       ["ln x < 0 sur ]0 ; 1[", "ln x > 0 sur ]1 ; +∞[", "ln 1 = 0", "x ≥ 1", "ln x ≥ 0", "h(x) = x + ln x", "h(x) ≥ 1", "donc"],
       ["ln x > 0 sur ]0 ; +∞[", "ln x < 0 sur ]1 ; +∞[", "h(x) ≥ 0 car x > 0"],
       [("ln est croissante et ln 1 = 0 : avant 1, ln x est en dessous de 0 ; après 1, au-dessus.",
         "ln croissante و ln de un égale zéro: قبل un، ln x négatif، ومن بعد un، positif."),
        ("Pour x ≥ 1, additionne deux nombres : x ≥ 1 et ln x ≥ 0.", "لكل x كبر من un، جمع جوج أعداد: x كبر من un، و ln x positif.")],
       [("5 : ln x < 0 sur ]0 ; 1[ ; ln 1 = 0 ; ln x > 0 sur ]1 ; +∞[", "ln x négatif"),
        ("pour x ≥ 1 : x ≥ 1 et ln x ≥ 0", "x كبر من un"),
        ("donc h(x) = x + ln x ≥ 1 > 0", "h de x positif")],
       "السؤال cinq. ln x négatif على zéro، un، و ln de un égale zéro، و ln x positif من بعد un. دابا لكل x كبر من un: x كبر من un، و ln x positif ولا zéro. إذن h de x كبر من un، يعني h de x positif.",
       "ex_l8_5", "fa_l8_5", 0.5)

Q6 = Q("6", "Sachant que e ≈ 2,72, justifier que e < 3 < e², puis en déduire que 0 < g(3) < 1.",
       "السؤال six: عارفين بلي e environ deux virgule soixante-douze. علل بلي e صغر من trois، و trois صغر من e carré، ومن بعد استنتج بلي g de trois بين zéro و un.",
       phrase("e ≈ 2,72 < 3 et e² ≈ 7,39 > 3, donc e < 3 < e². ln est strictement croissante : ln e < ln 3 < ln(e²), soit 1 < ln 3 < 2. Donc −2 < −ln 3 < −1, et 0 < 2 − ln 3 < 1 : 0 < g(3) < 1."),
       ["e² ≈ 7,39", "e < 3 < e²", "ln strictement croissante", "ln e < ln 3 < ln(e²)", "1 < ln 3 < 2", "× (−1) : le sens change",
        "2 − ln 3", "donc"],
       ["ln 3 > 3", "−1 < −ln 3 < −2", "ln 3 = 3 ln e"],
       [("e² ≈ 2,72² ≈ 7,4. Range e, 3 et e² dans l'ordre, puis applique ln, qui garde l'ordre.",
         "e carré environ sept virgule quatre. رتب e، trois، و e carré، ومن بعد طبق ln: كتحافظ على الترتيب."),
        ("1 < ln 3 < 2. Pour passer à 2 − ln 3, multiplie par −1 (le sens change) puis ajoute 2.",
         "un صغر من ln trois صغر من deux. ضرب ف moins un، والترتيب كيتقلب، ومن بعد زيد deux.")],
       [("6 : e ≈ 2,72 < 3 et e² ≈ 7,39 > 3 : e < 3 < e²", "e environ deux virgule soixante-douze"),
        ("ln strictement croissante : ln e < ln 3 < ln(e²), soit 1 < ln 3 < 2", "ln strictement croissante"),
        ("−2 < −ln 3 < −1, donc 0 < 2 − ln 3 < 1", "le sens كيتقلب"),
        ("donc 0 < g(3) < 1", "g de trois")],
       "السؤال six. e environ deux virgule soixante-douze، صغر من trois. و e carré environ sept virgule trente-neuf، كبر من trois. ln strictement croissante: ln de e صغر من ln trois صغر من ln de e carré، يعني un صغر من ln trois صغر من deux. ملي كنضربو ف moins un، le sens كيتقلب، ومن بعد كنزيدو deux. إذن g de trois بين zéro و un.",
       "ex_l8_6", "fa_l8_6", 0.5)

SIM1 = sim("ex_l8_1", "Question 1 : ln 1 = 0",
           "La courbe de ln passe par le point (1 ; 0).",
           L + "naissance.html?vue=pente", "La courbe de ln et le point (1 ; 0)",
           "شوف la courbe ديال ln. كتدوز من النقطة un، zéro. إذن ln de un égale zéro. فالتمرين ديالك: g de un égale deux moins zéro، و h de un égale un plus zéro.",
           [("g(1) = 2 − 0 = 2 ; h(1) = 1 + 0 = 1", "فالتمرين ديالك")],
           [jusqua("شوف la courbe", "courbe"), jusqua("إذن ln de un égale zéro", "ln1"), montre("فالتمرين ديالك", "centre:0")])

SIM2 = sim("ex_l8_2", "Question 2 : ln e = 1",
           "e est le nombre dont le ln vaut 1.",
           L + "courbe.html?vue=puissances_e", "Le point (e ; 1) sur la courbe de ln",
           "شوف la courbe ديال ln. النقطة الصفرا: e، un. ln de e égale un. فالتمرين ديالك: g de e égale deux moins un، يعني un.",
           [("g(e) = 2 − ln e = 2 − 1 = 1", "فالتمرين ديالك")],
           [jusqua("شوف la courbe", "courbe"), jusqua("ln de e égale un", "e"), montre("فالتمرين ديالك", "centre:0")])

SIM3 = sim("ex_l8_3", "Question 3 : ln(eʳ) = r",
           "ln(e²) = 2 : la courbe de ln monte d'une unité à chaque facteur e.",
           L + "courbe.html?vue=puissances_e", "Les points (e ; 1), (e² ; 2), (1/e ; −1) sur la courbe de ln",
           "شوف: ln de e égale un. ومن بعد النقطة e carré، deux: ln de e carré égale deux. و un sur e كتعطي moins un. القاعدة: ln de e puissance r égale r. فالتمرين ديالك: g de e carré égale deux moins deux، يعني zéro.",
           [("ln(e²) = 2 ; g(e²) = 0 ; A(e² ; 0)", "فالتمرين ديالك")],
           [jusqua("شوف", "e"), jusqua("ومن بعد النقطة e carré", "e2"), jusqua("و un sur e", "inv_e"), jusqua("القاعدة", "regle"),
            montre("فالتمرين ديالك", "centre:0")])

SIM4 = sim("ex_l8_4", "Question 4 : (ln x)′ = 1/x, ln monte",
           "1/x > 0 sur ]0 ; +∞[ : ln est strictement croissante ; −ln x descend.",
           L + "courbe.html?vue=monte", "La courbe de ln tracée point par point ; elle monte",
           "شوف les points: un demi، un، deux، quatre. la courbe ديال ln كتدوز منهم. النقطة كتمشي والـ tangente ديالها طالعة. la dérivée un sur x positif: ln strictement croissante. فالتمرين ديالك: g فيها moins ln x، إذن هابطة، و h فيها plus ln x و plus x، إذن طالعة.",
           [("g′(x) = −1/x < 0 ; h′(x) = 1 + 1/x > 0", "فالتمرين ديالك")],
           [jusqua("شوف les points", "points"), jusqua("la courbe ديال ln كتدوز", "trace"), jusqua("النقطة كتزلق", "glisse"),
            jusqua("la dérivée un sur x positif", "croissante"), montre("فالتمرين ديالك", "centre:0")])

SIM5 = sim("ex_l8_5", "Question 5 : le signe de ln x",
           "ln x < 0 sur ]0 ; 1[, ln 1 = 0, ln x > 0 sur ]1 ; +∞[.",
           L + "courbe.html?vue=signe", "La courbe de ln : sous l'axe avant 1, au-dessus après",
           "شوف la courbe ديال ln. قبل un، تحت l'axe: ln x négatif. ف un، ln de un égale zéro. من بعد un، فوق l'axe: ln x positif. le tableau de signe كيلخص. رد البال: ln x positif غير ملي x كبر من un. فالتمرين ديالك: x كبر من un، و ln x positif، إذن h de x كبر من un.",
           [("x ≥ 1 : ln x ≥ 0, donc h(x) = x + ln x ≥ 1 > 0", "فالتمرين ديالك")],
           [jusqua("شوف la courbe", "courbe"), jusqua("قبل un", "negatif"), jusqua("ف un، ln de un", "zero"),
            jusqua("من بعد un", "positif"), jusqua("le tableau de signe", "tableau"), jusqua("رد البال", "exemple"),
            montre("فالتمرين ديالك", "centre:0")])

SIM6 = sim("ex_l8_6", "Question 6 : ln garde l'ordre",
           "a < b ⇔ ln a < ln b (a et b positifs).",
           L + "courbe.html?vue=compare", "Deux nombres et leurs ln, dans le même ordre",
           "شوف deux et cinq على l'axe. les hauteurs ديالهم ln deux و ln cinq. نفس الترتيب: a صغر من b، يعني ln a صغر من ln b. فالتمرين ديالك: e صغر من trois صغر من e carré، إذن un صغر من ln trois صغر من deux.",
           [("e < 3 < e² ⇒ 1 < ln 3 < 2 ⇒ 0 < 2 − ln 3 < 1", "فالتمرين ديالك")],
           [jusqua("شوف deux et cinq", "deux_points"), jusqua("نفس الترتيب", "ordre"), montre("فالتمرين ديالك", "centre:0")])

FA1 = qcm("fa_l8_1", "Plus facile : ln 1", "نتمرنو: شحال كيساوي ln de un؟",
          "ln 1 = …", ["0", "1", "e"], 0, [
              ("برافو! ln de un égale zéro.", "Juste : ln 1 = 0."),
              (("ما تقلقش. un هو ln de e، ماشي ln de un. عاود اختار.", "C'est ln e qui vaut 1. Réessaie."),
               ("الجواب: zéro.", "Réponse : 0.")),
              (("قريب! ولكن e هو العدد، ماشي ln ديالو. عاود اختار.", "e est un nombre, pas la valeur de ln 1. Réessaie."),
               ("الجواب: zéro.", "Réponse : 0."))],
          "ln de un égale ?")

FA2 = qcm("fa_l8_2", "Plus facile : ln e", "سؤال ساهل: ln de e.",
          "ln e = …", ["1", "0", "2,72"], 0, [
              ("برافو! e هو العدد اللي ln ديالو un.", "Juste : ln e = 1."),
              (("ما تقلقش. zéro هو ln de un. عاود اختار.", "C'est ln 1 qui vaut 0. Réessaie."),
               ("الجواب: un.", "Réponse : 1.")),
              (("قريب! deux virgule soixante-douze هي e نفسها، ماشي ln de e. عاود اختار.", "2,72 est e lui-même. Réessaie."),
               ("الجواب: un.", "Réponse : 1."))],
          "ln de e égale ?")

FA3 = vrai_faux("fa_l8_3", "Plus facile : vrai ou faux", "ln(eʳ) = r.", "سؤال ساهل: صحيح ولا غالط؟", [
    ("ln(e²) = 2.", True, "ln(eʳ) = r avec r = 2."),
    ("ln(e²) = e.", False, "ln(e²) = 2 ln e = 2."),
    ("Un point de l'axe des abscisses a une ordonnée nulle.", True, "L'axe des abscisses a pour équation y = 0.")])

FA4 = association("fa_l8_4", "Plus facile : dérivée et sens", "Relie chaque fonction à sa dérivée.",
                  "نتمرنو: ربط كل fonction مع la dérivée ديالها.", "Relie chaque fonction à sa dérivée sur ]0 ; +∞[.",
                  [("1", "ln x"), ("2", "2 − ln x"), ("3", "x + ln x")],
                  [("a", "1/x"), ("b", "−1/x"), ("c", "1 + 1/x")],
                  {"1": "a", "2": "b", "3": "c"},
                  {"1-a": ("Oui : (ln x)′ = 1/x.", "برافو."), "1-b": ("Le signe moins n'est pas là : (ln x)′ = 1/x.", "لا، ماكاينش moins."),
                   "1-c": ("Il n'y a pas de x à dériver ici.", "لا، ماكاينش x."),
                   "2-a": ("La dérivée de −ln x est −1/x.", "لا، رد البال ل moins."), "2-b": ("Oui : 0 − 1/x.", "برافو."),
                   "2-c": ("2 est une constante : sa dérivée est 0.", "لا، deux constante."),
                   "3-a": ("Tu as oublié la dérivée de x, qui vaut 1.", "لا، نسيتي la dérivée ديال x."),
                   "3-b": ("x + ln x : les deux termes se dérivent en positif.", "لا."), "3-c": ("Oui : 1 + 1/x.", "برافو.")},
                  ("(1 ; a) (2 ; b) (3 ; c).", "la dérivée ديال ln x هي un sur x."))

FA5 = qcm("fa_l8_5", "Plus facile : le signe de ln", "سؤال ساهل على le signe ديال ln.",
          "ln x > 0 exactement quand…", ["x > 1", "x > 0", "x > e"], 0, [
              ("برافو! ln x positif غير ملي x كبر من un.", "Juste : ln x > 0 ⇔ x > 1."),
              (("ما تقلقش. هادا هو الفخ: x كبر من zéro هو le domaine، ولكن ln un demi négatif. عاود اختار.", "C'est le piège : ln(0,5) < 0. Réessaie."),
               ("الجواب: x كبر من un.", "Réponse : x > 1.")),
              (("قريب! ولكن ln deux حتى هو positif، و deux صغر من e. عاود اختار.", "ln 2 > 0 aussi, et 2 < e. Réessaie."),
               ("الجواب: x كبر من un.", "Réponse : x > 1."))],
          "ln x est positif exactement quand ?")

FA6 = qcm("fa_l8_6", "Plus facile : ln garde l'ordre", "سؤال ساهل: ln كتحافظ على الترتيب.",
          "e < 3 < e². Alors…", ["1 < ln 3 < 2", "e < ln 3 < e²", "ln 3 > 3"], 0, [
              ("برافو! ln croissante: ln de e، un، و ln de e carré، deux.", "Juste : ln e = 1 < ln 3 < ln(e²) = 2."),
              (("ما تقلقش. خاص تطبق ln على كل جهة. عاود اختار.", "Applique ln aux trois membres. Réessaie."),
               ("الجواب: un صغر من ln trois صغر من deux.", "Réponse : 1 < ln 3 < 2.")),
              (("قريب! ولكن ln x ديما صغر من x. عاود اختار.", "ln x est toujours plus petit que x. Réessaie."),
               ("الجواب: un صغر من ln trois صغر من deux.", "Réponse : 1 < ln 3 < 2."))],
          "e plus petit que trois plus petit que e carré. Alors ?")

EX = {
    "id": ID, "type": "exercice", "version": 1, "status": "published",
    "matiere": "mathematiques", "chapitre": "fonctions_ln", "cours": "math_ch5_fonctions_ln",
    "titre": "La fonction ln : valeurs, dérivée, signe et ordre", "niveau": "facile", "duree_min": 15, "origine": ORIGINE,
    "competences": ["ln 1 = 0", "ln e = 1 et ln(eʳ) = r", "(ln x)′ = 1/x et sens de variation", "Signe de ln x", "ln est strictement croissante : comparer"],
    "enonce": {
        "intro": "On considère les fonctions g et h définies sur ]0 ; +∞[ par g(x) = 2 − ln x et h(x) = x + ln x, et (C_g), (C_h) leurs courbes dans un repère orthonormé.",
        "intro_dit": "دابا نقراو l'énoncé. g de x égale deux moins ln x، و h de x égale x plus ln x، على zéro، plus l'infini.",
        "figures": [figure("2-ln(x)", "x+ln(x)", "Les courbes (C_g) et (C_h)")],
        "donnees": ["g(x) = 2 − ln x et h(x) = x + ln x, x > 0", "e ≈ 2,72"],
        "questions": [Q1, Q2, Q3, Q4, Q5, Q6]},
    "explication": deck("explication", "Explication animée", [SIM1, SIM2, SIM3, SIM4, SIM5, SIM6]),
    "facile": deck("facile", "Plus facile, pour s'entraîner", [FA1, FA2, FA3, FA4, FA5, FA6]),
    "similaire": {"id": ID + "_b", "titre": "Même exercice, autres données", "enonce": {
        "intro": "On considère les fonctions g et h définies sur ]0 ; +∞[ par g(x) = 3 − ln x et h(x) = 2x + ln x.",
        "intro_dit": "نفس التمرين، بأعداد أخرى: g de x égale trois moins ln x، و h de x égale deux x plus ln x.",
        "figures": [figure("3-ln(x)", "2*x+ln(x)", "Les courbes (C_g) et (C_h)")],
        "donnees": ["g(x) = 3 − ln x et h(x) = 2x + ln x, x > 0", "e ≈ 2,72"],
        "questions": [
            QS("1", "Calculer g(1) et h(1).", phrase("g(1) = 3 − ln 1 = 3 ; h(1) = 2 + ln 1 = 2."),
               ["ln 1 = 0"], ["ln 1 = 1"],
               [("1 : g(1) = 3 − 0 = 3 ; h(1) = 2 + 0 = 2", "g de un égale trois")],
               "ln de un égale zéro: g de un égale trois، و h de un égale deux.", 0.5),
            QS("2", "Calculer g(e).", valeur("g(e)", 2, "g(e) = 3 − ln e = 3 − 1 = 2"),
               ["ln e = 1"], ["g(e) = 3 − e"],
               [("2 : g(e) = 3 − ln e = 3 − 1 = 2", "g de e égale deux")],
               "ln de e égale un: g de e égale deux.", 0.5),
            QS("3", "Montrer que g(e³) = 0, puis en déduire le point d'intersection de (C_g) avec l'axe des abscisses.",
               phrase("ln(e³) = 3, donc g(e³) = 3 − 3 = 0 ; (C_g) coupe l'axe des abscisses en A(e³ ; 0)."),
               ["ln(e³) = 3", "A(e³ ; 0)"], ["A(0 ; e³)"],
               [("3 : g(e³) = 3 − 3 = 0 ; A(e³ ; 0)", "g de e cube égale zéro")],
               "ln de e cube égale trois: g de e cube égale zéro، و النقطة A، e cube، zéro.", 0.5),
            QS("4", "Calculer g′(x) et h′(x), puis donner le sens de variation de g et de h sur ]0 ; +∞[.",
               phrase("g′(x) = −1/x < 0 : g strictement décroissante ; h′(x) = 2 + 1/x > 0 : h strictement croissante."),
               ["(ln x)′ = 1/x", "h′(x) = 2 + 1/x"], ["h′(x) = 2x + 1/x"],
               [("4 : g′(x) = −1/x < 0 ; h′(x) = 2 + 1/x > 0", "décroissante")],
               "g prime égale moins un sur x: g décroissante. h prime égale deux plus un sur x: h croissante.", 0.5),
            QS("5", "Donner le signe de ln x sur ]0 ; 1[ et sur ]1 ; +∞[, puis en déduire que h(x) > 0 pour tout x ∈ [1 ; +∞[.",
               phrase("ln x < 0 sur ]0 ; 1[, ln x > 0 sur ]1 ; +∞[ ; pour x ≥ 1 : 2x ≥ 2 et ln x ≥ 0, donc h(x) ≥ 2 > 0."),
               ["ln x > 0 sur ]1 ; +∞[", "h(x) ≥ 2"], ["ln x > 0 sur ]0 ; +∞["],
               [("5 : x ≥ 1 : 2x ≥ 2 et ln x ≥ 0, donc h(x) ≥ 2 > 0", "h de x positif")],
               "لكل x كبر من un: deux x كبر من deux، و ln x positif، إذن h de x positif.", 0.5),
            QS("6", "Sachant que e ≈ 2,72, justifier que e < 5 < e², puis en déduire que 1 < g(5) < 2.",
               phrase("e ≈ 2,72 < 5 < e² ≈ 7,39 ; ln strictement croissante : 1 < ln 5 < 2, donc −2 < −ln 5 < −1 et 1 < 3 − ln 5 < 2 : 1 < g(5) < 2."),
               ["1 < ln 5 < 2", "le sens change"], ["−1 < −ln 5 < −2"],
               [("6 : e < 5 < e², donc 1 < ln 5 < 2 et 1 < 3 − ln 5 < 2", "ln strictement croissante")],
               "e صغر من cinq صغر من e carré. ln strictement croissante: un صغر من ln cinq صغر من deux. إذن g de cinq بين un و deux.", 0.5)]}}
}

if __name__ == "__main__":
    ecrire(EX)
