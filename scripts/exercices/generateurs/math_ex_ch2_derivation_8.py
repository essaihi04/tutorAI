# Exercice de maths, ch. 2 (dérivation et étude des fonctions), niveau MOYEN (le niveau du national) :
# position relative d'une courbe et d'une droite (compétence K7, 23 questions au national 2016-2026), d'abord avec
# l'asymptote oblique (Δ), puis avec la tangente (T) au point commun : la courbe traverse (T), point d'inflexion.
# Sources comparées (lecture seule, rien de copié) :
#  - carte_national.json, K7 : verbes « montrer, déduire, justifier, vérifier » ; formulations « Étudier la position
#    relative de (C) et (Δ) », « Montrer que pour tout x … f(x) − x … » (2025 R) ; pièges 2026 N « en x = 1 il y a
#    égalité : intervalles ouverts », « le point commun appartient aux deux » ; attendus 2026 N (point commun, puis
#    strictement en dessous / au-dessus sur chaque intervalle ouvert).
#  - nationaux modèles : 2026 R, 5-c (position de (C_f) et de (Δ) sur [0 ; +∞[ après « f(x) ≤ x ») ;
#    2025 N, 1-c et 3-c (asymptote y = x puis « f(x) ≤ x ») ; fonctions exp/ln, non reprises ici.
#  - exploration derivation_etude_fonctions : cas types asymptote_oblique_donnee, position_relative, montrer_derivee,
#    tangente ; piège « limite de f(x) − y au lieu de son signe ».
# Données propres à Moalim : f(x) = x + 1 − 4x/(x² + 1), (Δ) : y = x + 1, A(0 ; 1), (T) : y = −3x + 1,
# f(x) − (−3x + 1) = 4x³/(x² + 1). Différent de math_ex_ch2_derivation_4 ((x² + x + 2)/(x − 1)) et des exemples du cours.
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _commun import *  # noqa

D = "/media/simulations/maths/derivation-tableau/"
ID = "math_ex_ch2_derivation_8"


def Q(qid, texte, dit, reponse, cl_aides, cl_pieges, aides, lignes, parole, ex, fa, points):
    return {"id": qid, "texte": texte, "texte_dit": dit, "reponse": reponse,
            "clavier": {"aides": cl_aides, "pieges": cl_pieges}, "aides": [aide(*a) for a in aides],
            "correction": correction(lignes, parole), "explication": ex, "facile": fa, "points": points}


def QS(qid, texte, reponse, cl_aides, cl_pieges, lignes, parole, points):
    return {"id": qid, "texte": texte, "reponse": reponse, "clavier": {"aides": cl_aides, "pieges": cl_pieges},
            "correction": correction(lignes, parole), "points": points}


def figure(nom, expr, droite, nom_d, pt, titre):
    return {"type": "courbe", "titre": titre,
            "axes": {"x": {"min": -5, "max": 5, "nom": "x", "graduations": [-4, -3, -2, -1, 1, 2, 3, 4]},
                     "y": {"min": -6, "max": 7, "nom": "y", "graduations": [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]}},
            "legende": f"Allure de ({nom}) et de la droite {nom_d} (pointillé) ; les positions sont à justifier par le calcul.",
            "elements": [{"f": "courbe", "expr": expr, "de": -5, "a": 5, "couleur": "cyan", "texte": f"({nom})", "texte_x": 4.2, "pos": "se"},
                         {"f": "courbe", "expr": droite, "de": -5, "a": 5, "couleur": "orange", "trait": "pointille", "texte": nom_d, "texte_x": -4, "pos": "no"},
                         {"f": "point", "at": list(pt), "couleur": "jaune", "t": "A" if nom == "C" else "B", "pos": "no"}]}


Q1 = Q("1", "Montrer que lim [f(x) − (x + 1)] = 0 quand x → +∞ et quand x → −∞, puis interpréter géométriquement le résultat.",
       "السؤال un: بين بلي la limite ديال f de x moins، x plus un، égale zéro، ف plus l'infini و ف moins l'infini. ومن بعد interpréter géométriquement.",
       phrase("f(x) − (x + 1) = −4x/(x² + 1) ; lim −4x/(x² + 1) = lim −4x/x² = lim −4/x = 0 en +∞ et en −∞. Donc la droite (Δ) : y = x + 1 est une asymptote oblique à (C) au voisinage de +∞ et de −∞."),
       ["f(x) − (x + 1) =", "−4x/(x² + 1)", "termes de plus haut degré", "lim −4/x = 0", "au voisinage de +∞", "au voisinage de −∞",
        "asymptote oblique", "la droite (Δ) : y = x + 1", "donc"],
       ["asymptote horizontale y = 0", "lim f(x) = 0", "asymptote verticale x = 1"],
       [("Écris d'abord la différence : f(x) − (x + 1). Il ne reste qu'une fraction.",
         "كتب الفرق الأول: f de x moins، x plus un. كيبقى غير une fraction."),
        ("Une fraction rationnelle en l'infini a la limite du quotient des termes de plus haut degré : −4x/x² = −4/x.",
         "une fraction rationnelle ف l'infini، la limite ديالها هي la limite ديال les termes de plus haut degré: moins quatre x sur x carré، يعني moins quatre sur x.")],
       [("1 : f(x) − (x + 1) = −4x/(x² + 1)", "الفرق"),
        ("lim_{x→±∞} −4x/(x² + 1) = lim_{x→±∞} −4x/x² = lim_{x→±∞} −4/x = 0", "كيمشي ل zéro"),
        ("donc (Δ) : y = x + 1 est une asymptote oblique à (C) au voisinage de +∞ et de −∞", "asymptote oblique")],
       "السؤال un. الفرق: f de x moins، x plus un، égale moins quatre x، sur x carré plus un. ف l'infini كناخدو les termes de plus haut degré: moins quatre x sur x carré، يعني moins quatre sur x. وهادا كيمشي ل zéro، ف plus l'infini و ف moins l'infini. إذن la droite delta، y égale x plus un، est une asymptote oblique à la courbe، au voisinage de plus l'infini et de moins l'infini.",
       "ex_d8_1", "fa_d8_1", 0.5)

Q2 = Q("2", "Étudier le signe de f(x) − (x + 1) sur ℝ, puis en déduire la position relative de (C) et de (Δ).",
       "السؤال deux: درس le signe ديال f de x moins، x plus un، على R، ومن بعد استنتج la position relative ديال la courbe و la droite delta.",
       phrase("x² + 1 > 0, donc f(x) − (x + 1) = −4x/(x² + 1) a le signe de −4x : il est > 0 sur ]−∞ ; 0[ et < 0 sur ]0 ; +∞[, nul en 0. Donc (C) est strictement au-dessus de (Δ) sur ]−∞ ; 0[, strictement en dessous de (Δ) sur ]0 ; +∞[, et (C) coupe (Δ) au point d'abscisse 0."),
       ["x² + 1 > 0", "le signe de −4x", "sur ]−∞ ; 0[", "sur ]0 ; +∞[", "f(x) − (x + 1) > 0", "f(x) − (x + 1) < 0",
        "(C) au-dessus de (Δ)", "(C) en dessous de (Δ)", "se coupent en x = 0", "donc"],
       ["lim [f(x) − (x + 1)] = 0 donc confondues", "(C) au-dessus de (Δ) sur ℝ", "le signe de x"],
       [("La position se lit avec le SIGNE de f(x) − (x + 1), pas avec sa limite. Quel est le signe du dénominateur x² + 1 ?",
         "la position كتقرا ب le signe ديال الفرق، ماشي ب la limite ديالو. شنو le signe ديال le dénominateur، x carré plus un؟"),
        ("x² + 1 est toujours positif : le signe est celui de −4x, l'opposé du signe de x. Positif : (C) au-dessus ; négatif : en dessous.",
         "x carré plus un ديما positif: le signe هو le signe ديال moins quatre x، يعني العكس ديال le signe ديال x. positif: la courbe الفوق، négatif: التحت.")],
       [("2 : x² + 1 > 0, donc f(x) − (x + 1) a le signe de −4x", "le signe ديال moins quatre x"),
        ("sur ]−∞ ; 0[ : f(x) − (x + 1) > 0, (C) est au-dessus de (Δ)", "au-dessus"),
        ("sur ]0 ; +∞[ : f(x) − (x + 1) < 0, (C) est en dessous de (Δ)", "en dessous"),
        ("en x = 0 : f(x) − (x + 1) = 0, (C) coupe (Δ)", "كتقطعها")],
       "السؤال deux. x carré plus un positif، إذن الفرق عندو le signe ديال moins quatre x. قبل zéro، x négatif، إذن الفرق positif: la courbe au-dessus de la droite delta. من بعد zéro، الفرق négatif: la courbe en dessous de delta. وف zéro، الفرق égale zéro: la courbe كتقطعها.",
       "ex_d8_2", "fa_d8_2", 0.75)

Q3 = Q("3", "Déterminer les coordonnées du point A d'intersection de (C) et de (Δ).",
       "السؤال trois: حدد les coordonnées ديال النقطة A، اللي فيها la courbe كتقطع la droite delta.",
       phrase("f(x) = x + 1 ⇔ −4x/(x² + 1) = 0 ⇔ x = 0 ; f(0) = 0 + 1 − 0 = 1, donc A(0 ; 1)."),
       ["f(x) = x + 1", "⇔ −4x = 0", "⇔ x = 0", "f(0) =", "A(… ; …)", "abscisse", "ordonnée", "donc"],
       ["A(1 ; 0)", "A(0 ; 0)", "x = 1"],
       [("Un point commun vérifie f(x) = x + 1, c'est-à-dire f(x) − (x + 1) = 0 : tu l'as vu à la question 2.",
         "نقطة مشتركة كتحقق f de x égale x plus un، يعني الفرق égale zéro. شفتيها فالسؤال deux."),
        ("Une fraction est nulle quand son numérateur est nul : −4x = 0. Calcule ensuite l'ordonnée f(0).",
         "une fraction كتساوي zéro ملي le numérateur كيساوي zéro: moins quatre x égale zéro. ومن بعد حسب l'ordonnée، f de zéro.")],
       [("3 : f(x) = x + 1 ⇔ −4x/(x² + 1) = 0 ⇔ x = 0", "x égale zéro"),
        ("f(0) = 0 + 1 − 0 = 1", "f de zéro égale un"),
        ("donc A(0 ; 1)", "A، zéro، un")],
       "السؤال trois. f de x égale x plus un، يعني moins quatre x sur x carré plus un، égale zéro، إذن x égale zéro. f de zéro égale un. إذن A، zéro، un.",
       "ex_d8_3", "fa_d8_3", 0.25)

Q4 = Q("4", "Montrer que pour tout x ∈ ℝ : f′(x) = (x⁴ + 6x² − 3)/(x² + 1)², puis écrire l'équation de la tangente (T) à (C) au point A.",
       "السؤال quatre: بين بلي لكل x من R: f prime de x égale، x puissance quatre plus six x carré moins trois، sur، x carré plus un au carré. ومن بعد كتب l'équation ديال la tangente T، ف النقطة A.",
       phrase("f est dérivable sur ℝ ; (x/(x² + 1))′ = (x² + 1 − 2x²)/(x² + 1)² = (1 − x²)/(x² + 1)², donc f′(x) = 1 − 4(1 − x²)/(x² + 1)² = (x⁴ + 2x² + 1 − 4 + 4x²)/(x² + 1)² = (x⁴ + 6x² − 3)/(x² + 1)². f′(0) = −3 et f(0) = 1 : (T) : y = f′(0)(x − 0) + f(0), soit (T) : y = −3x + 1."),
       ["(u/v)′ = (u′v − uv′)/v²", "(1 − x²)/(x² + 1)²", "même dénominateur", "(x² + 1)² = x⁴ + 2x² + 1",
        "y = f′(0)(x − 0) + f(0)", "f′(0) = −3", "f(0) = 1", "(T) : y ="],
       ["f′(x) = 1 − 4/(2x)", "(T) : y = −3x", "y = f(0)(x − 0) + f′(0)"],
       [("Dérive x + 1 (ça donne 1), puis 4x/(x² + 1) avec la règle du quotient (u/v)′ = (u′v − uv′)/v².",
         "derive x plus un، كتعطي un. ومن بعد quatre x sur x carré plus un، ب la règle du quotient."),
        ("Mets au même dénominateur (x² + 1)², développe, puis la tangente en 0 : y = f′(0)x + f(0).",
         "حط على نفس le dénominateur، x carré plus un au carré، ودير le développement. ومن بعد la tangente ف zéro: y égale f prime de zéro fois x، plus f de zéro.")],
       [("4 : f′(x) = 1 − 4(1 − x²)/(x² + 1)²", "f prime de x égale un moins quatre"),
        ("= ((x² + 1)² − 4 + 4x²)/(x² + 1)² = (x⁴ + 6x² − 3)/(x² + 1)²", "نفس le dénominateur"),
        ("f′(0) = −3/1 = −3 et f(0) = 1", "f prime de zéro égale moins trois"),
        ("(T) : y = f′(0)(x − 0) + f(0), donc (T) : y = −3x + 1", "y égale moins trois x plus un")],
       "السؤال quatre. la dérivée ديال x sur x carré plus un، ب la règle du quotient، هي un moins x carré، sur، x carré plus un au carré. إذن f prime de x égale un moins quatre fois هادشي. على نفس le dénominateur: x puissance quatre plus deux x carré plus un، moins quatre، plus quatre x carré، كتعطي x puissance quatre plus six x carré moins trois. f prime de zéro égale moins trois، و f de zéro égale un. إذن la tangente: y égale moins trois x plus un.",
       "ex_d8_4", "fa_d8_4", 0.75)

Q5 = Q("5", "Vérifier que pour tout x ∈ ℝ : f(x) − (−3x + 1) = 4x³/(x² + 1), puis étudier la position relative de (C) et de (T). Que représente le point A pour la courbe (C) ?",
       "السؤال cinq: تحقق بلي f de x moins، moins trois x plus un، égale quatre x puissance trois، sur x carré plus un. ومن بعد درس la position relative ديال la courbe و la tangente T. شنو كتمثل النقطة A بالنسبة ل la courbe؟",
       phrase("f(x) − (−3x + 1) = 4x − 4x/(x² + 1) = 4x(x² + 1 − 1)/(x² + 1) = 4x³/(x² + 1), du signe de x (x² + 1 > 0). Sur ]−∞ ; 0[ : (C) est en dessous de (T) ; sur ]0 ; +∞[ : (C) est au-dessus de (T) ; en A elles se touchent. (C) traverse sa tangente en A : A(0 ; 1) est un point d'inflexion de (C)."),
       ["4x − 4x/(x² + 1)", "factoriser par 4x", "le signe de x³", "x² + 1 > 0", "sur ]−∞ ; 0[", "sur ]0 ; +∞[",
        "(C) en dessous de (T)", "(C) au-dessus de (T)", "traverse sa tangente", "point d'inflexion"],
       ["(C) au-dessus de (T) sur ℝ", "A est un extremum", "le signe de x² "],
       [("Remplace f(x) : x + 1 − 4x/(x² + 1) + 3x − 1 = 4x − 4x/(x² + 1). Mets 4x en facteur.",
         "عوض f de x: كيبقى quatre x moins quatre x sur x carré plus un. خرج quatre x facteur."),
        ("4x³ a le signe de x. Une courbe qui passe d'un côté de sa tangente à l'autre au point de contact : c'est un point d'inflexion.",
         "quatre x puissance trois عندو le signe ديال x. courbe كتدوز من جهة ديال la tangente للجهة الأخرى ف هاد النقطة: هادي point d'inflexion.")],
       [("5 : f(x) − (−3x + 1) = 4x − 4x/(x² + 1) = 4x(x² + 1 − 1)/(x² + 1) = 4x³/(x² + 1)", "quatre x puissance trois"),
        ("x² + 1 > 0 : le signe est celui de x³, donc celui de x", "le signe ديال x"),
        ("sur ]−∞ ; 0[ : (C) en dessous de (T) ; sur ]0 ; +∞[ : (C) au-dessus de (T)", "en dessous"),
        ("(C) traverse (T) en A : A(0 ; 1) est un point d'inflexion de (C)", "point d'inflexion")],
       "السؤال cinq. f de x moins، moins trois x plus un، égale quatre x moins quatre x sur x carré plus un. كنخرجو quatre x: x carré plus un moins un، يعني x carré. إذن quatre x puissance trois، sur x carré plus un. عندو le signe ديال x. قبل zéro، la courbe en dessous de la tangente، ومن بعد zéro، au-dessus. la courbe كتقطع la tangente ديالها ف A: إذن A point d'inflexion.",
       "ex_d8_5", "fa_d8_5", 0.75)

SIM1 = sim("ex_d8_1", "Question 1 : la différence tend vers 0",
           "f(x) − (ax + b) → 0 en l'infini : asymptote oblique y = ax + b.",
           D + "calculs.html?vue=bi7", "La méthode écrite au tableau sur (x² − 2x + 2)/(x − 1)",
           "نشوفو la méthode على l'exemple ديال الدرس: f de x égale x moins un، plus un sur x moins un. كنحسبو الفرق: f de x moins، x moins un، égale un sur x moins un. la limite ديالو ف plus l'infini égale zéro. إذن la droite y égale x moins un، asymptote oblique، au voisinage de plus l'infini. فالتمرين ديالك: الفرق هو moins quatre x، sur x carré plus un، و خاصك la limite ف plus l'infini و ف moins l'infini.",
           [("f(x) − (x + 1) = −4x/(x² + 1) → 0", "فالتمرين ديالك"), ("asymptote oblique : équation + voisinage", "au voisinage de plus l'infini")],
           [jusqua("نشوفو la méthode", "enonce"), jusqua("كنحسبو الفرق", "difference"), jusqua("la limite ديالو", "limite"),
            jusqua("au voisinage de plus l'infini", "conclusion"), montre("au voisinage de plus l'infini", "centre:1"),
            jusqua("فالتمرين ديالك", "remarque"), montre("فالتمرين ديالك", "centre:0")])

SIM2 = sim("ex_d8_2", "Question 2 : le signe donne la position",
           "f(x) − y > 0 : au-dessus ; f(x) − y < 0 : en dessous.",
           D + "position.html?vue=ecart", "Un segment entre (Δ) et la courbe de 2x + 1 + 1/x",
           "شوف هاد l'exemple: la courbe ديال deux x plus un، plus un sur x، و la droite y égale deux x plus un. الفرق هو un sur x. ف x égale un، القطعة خضرا: الفرق positif، la courbe au-dessus. ف x égale moins un، القطعة حمرا: الفرق négatif، la courbe en dessous. le tableau ديال le signe كيعطي la position. فالتمرين ديالك العكس: الفرق moins quatre x sur x carré plus un، positif قبل zéro، و négatif من بعد.",
           [("−4x/(x² + 1) : + sur ]−∞ ; 0[, − sur ]0 ; +∞[", "فالتمرين ديالك العكس")],
           [jusqua("شوف هاد l'exemple", "droite_tracee"), jusqua("القطعة خضرا", "ecart_positif"),
            jusqua("القطعة حمرا", "ecart_negatif"), jusqua("le tableau ديال le signe", "tableau_rempli"),
            montre("فالتمرين ديالك العكس", "centre:0")])

SIM3 = sim("ex_d8_3", "Question 3 : un point sur la droite",
           "Un point est sur une droite quand ses coordonnées vérifient l'équation.",
           D + "rappels.html?vue=equation", "Le test d'un point sur la droite y = 2x − 1",
           "شوف la droite y égale deux x moins un. ف x égale zéro، y égale moins un. النقطة deux، trois: deux fois deux moins un، كتعطي trois، إذن النقطة فوق la droite. النقطة un، trois: كتعطي un، ماشي trois، إذن ماشي فوقها. فالتمرين ديالك: النقطة المشتركة كتحقق f de x égale x plus un. كتلقى x égale zéro، و y égale un.",
           [("f(x) = x + 1 ⇔ x = 0 ; A(0 ; 1)", "فالتمرين ديالك")],
           [jusqua("شوف la droite", "droite"), jusqua("ف x égale zéro", "origine"), jusqua("النقطة deux، trois", "point_test"),
            jusqua("النقطة un، trois", "point_faux"), jusqua("فالتمرين ديالك", "bilan"), montre("فالتمرين ديالك", "centre:0")])

SIM4 = sim("ex_d8_4", "Question 4 : l'équation de la tangente",
           "(T) : y = f′(a)(x − a) + f(a).",
           D + "calculs.html?vue=tg2", "La tangente en 2 à la courbe de x + 1/x",
           "نشوفو la méthode على l'exemple ديال الدرس: f de x égale x plus un sur x، ف deux. f de deux égale cinq demis. f prime de deux égale trois quarts. la formule: y égale f prime de a، fois x moins a، plus f de a. كنعوضو، وكنلقاو y égale trois quarts x plus un. فالتمرين ديالك: a égale zéro، f prime de zéro égale moins trois، و f de zéro égale un.",
           [("f′(0) = −3, f(0) = 1 : (T) : y = −3x + 1", "فالتمرين ديالك")],
           [jusqua("نشوفو la méthode", "enonce"), jusqua("f de deux égale", "f2"), jusqua("f prime de deux", "fp2"),
            jusqua("la formule", "formule"), jusqua("كنعوضو", "remplace"), jusqua("y égale trois quarts x plus un", "resultat"),
            montre("فالتمرين ديالك", "centre:0")])

SIM5 = sim("ex_d8_5", "Question 5 : la courbe traverse sa tangente",
           "Au point d'inflexion, la courbe passe d'un côté de sa tangente à l'autre.",
           D + "concavite.html?vue=roule", "La tangente roule sur la courbe de x³ − 3x",
           "شوف la courbe ديال x puissance trois moins trois x. la tangente كتمشي عليها: قبل zéro، la courbe تحت la tangente. ف zéro، la tangente y égale moins trois x كتقطع la courbe: هادي point d'inflexion. من بعد zéro، la courbe فوق la tangente. فالتمرين ديالك نفس الشي: الفرق quatre x puissance trois sur x carré plus un، négatif قبل zéro و positif من بعد. إذن A point d'inflexion.",
           [("f(x) − (−3x + 1) = 4x³/(x² + 1) : − puis +", "فالتمرين ديالك"), ("A(0 ; 1) point d'inflexion", "إذن A point d'inflexion")],
           [jusqua("شوف la courbe", "courbe_tracee"), jusqua("قبل zéro، la courbe تحت", "courbe_sous_tangente"),
            jusqua("كتقطع la courbe", "tangente_traverse"), jusqua("من بعد zéro، la courbe فوق", "courbe_au_dessus"),
            montre("فالتمرين ديالك", "centre:0"), montre("إذن A point d'inflexion", "centre:1")])

FA1 = qcm("fa_d8_1", "Plus facile : la limite d'une fraction", "نتمرنو بسؤال ساهل: la limite ديال une fraction ف l'infini.",
          "lim −4x/(x² + 1) quand x → +∞ vaut…", ["−4", "0", "−∞"], 1, [
              (("ما تقلقش. moins quatre هو le coefficient، ولكن ف l'infini خاص les termes de plus haut degré: moins quatre x sur x carré. عاود اختار.", "Garde les termes de plus haut degré : −4x/x². Réessaie."),
               ("الجواب: zéro، حيت moins quatre sur x كيمشي ل zéro.", "Réponse : 0, car −4x/x² = −4/x → 0.")),
              ("برافو! moins quatre x sur x carré، يعني moins quatre sur x، كيمشي ل zéro.", "Juste : −4x/x² = −4/x → 0."),
              (("قريب! ولكن le dénominateur فيه x carré، كيكبر أسرع من le numérateur. عاود اختار.", "Le bas (x²) grandit plus vite que le haut. Réessaie."),
               ("الجواب: zéro.", "Réponse : 0."))],
          "la limite de moins quatre x sur x carré plus un، en plus l'infini، vaut ?")

FA2 = association("fa_d8_2", "Plus facile : signe et position", "Relie chaque intervalle à la position de (C).",
                  "نتمرنو: ربط كل intervalle مع la position ديال la courbe.", "Relie chaque intervalle à la position de (C) par rapport à (Δ).",
                  [("1", "]−∞ ; 0["), ("2", "]0 ; +∞[")],
                  [("a", "(C) au-dessus de (Δ)"), ("b", "(C) en dessous de (Δ)")],
                  {"1": "a", "2": "b"},
                  {"1-a": ("Oui : x < 0 donne −4x > 0, la différence est positive.", "برافو: x négatif، moins quatre x positif، الفرق positif."),
                   "1-b": ("Teste x = −1 : −4 × (−1)/2 = 2 > 0.", "لا، جرب x égale moins un: كتلقى deux، positif."),
                   "2-a": ("Teste x = 1 : −4/2 = −2 < 0.", "لا، جرب x égale un: كتلقى moins deux، négatif."),
                   "2-b": ("Oui : x > 0 donne −4x < 0, la différence est négative.", "برافو: x positif، الفرق négatif، la courbe التحت.")},
                  ("(1 ; a) (2 ; b) : le signe de f(x) − (x + 1) donne la position.", "le signe ديال الفرق كيعطي la position."))

FA3 = qcm("fa_d8_3", "Plus facile : le point commun", "سؤال ساهل على النقطة المشتركة.",
          "(C) et (Δ) se coupent quand −4x/(x² + 1) = 0, c'est-à-dire en…", ["x = 0", "x = 1", "x = −4"], 0, [
              ("برافو! une fraction كتساوي zéro ملي le numérateur zéro: moins quatre x égale zéro، x égale zéro.", "Juste : −4x = 0 ⇔ x = 0."),
              (("ما تقلقش. ف x égale un، le numérateur moins quatre، ماشي zéro. عاود اختار.", "En x = 1, −4x = −4 ≠ 0. Réessaie."),
               ("الجواب: x égale zéro.", "Réponse : x = 0.")),
              (("قريب! ولكن moins quatre هو le coefficient، ماشي la valeur ديال x. عاود اختار.", "−4 est le coefficient, pas la valeur de x. Réessaie."),
               ("الجواب: x égale zéro.", "Réponse : x = 0."))],
          "la courbe et la droite se coupent en ?")

FA4 = vrai_faux("fa_d8_4", "Plus facile : vrai ou faux", "f(x) = x + 1 − 4x/(x² + 1).", "سؤال ساهل: صحيح ولا غالط؟", [
    ("La dérivée de x/(x² + 1) est (1 − x²)/(x² + 1)².", True, "(u/v)′ = (u′v − uv′)/v² : (x² + 1 − 2x²)/(x² + 1)²."),
    ("f′(0) = −3.", True, "f′(0) = (0 + 0 − 3)/1 = −3."),
    ("La tangente en A(0 ; 1) a pour équation y = −3x.", False, "y = f′(0)x + f(0) = −3x + 1 : il ne faut pas oublier f(0) = 1.")])

FA5 = qcm("fa_d8_5", "Plus facile : traverser sa tangente", "سؤال ساهل على la position و la tangente.",
          "La courbe est en dessous de sa tangente avant A, au-dessus après A. Alors A est…", ["un point d'inflexion", "un maximum", "un minimum"], 0, [
              ("برافو! la courbe كتقطع la tangente ديالها ف A: point d'inflexion.", "Juste : (C) traverse sa tangente en A."),
              (("ما تقلقش. ف maximum، la courbe كتبقى تحت la tangente من الجهتين. عاود اختار.", "En un maximum, la courbe reste sous sa tangente des deux côtés. Réessaie."),
               ("الجواب: point d'inflexion.", "Réponse : un point d'inflexion.")),
              (("قريب! ف minimum، la courbe كتبقى فوق la tangente من الجهتين. عاود اختار.", "En un minimum, la courbe reste au-dessus des deux côtés. Réessaie."),
               ("الجواب: point d'inflexion.", "Réponse : un point d'inflexion."))],
          "la courbe passe d'un côté de sa tangente à l'autre en A. Alors A est ?")

EX = {
    "id": ID, "type": "exercice", "version": 1, "status": "published",
    "matiere": "mathematiques", "chapitre": "derivation_etude_fonctions", "cours": "math_ch2_derivation_etude_fonctions",
    "titre": "Position relative : asymptote oblique, puis tangente traversée", "niveau": "moyen", "duree_min": 30, "origine": ORIGINE,
    "competences": ["Montrer qu'une droite est asymptote oblique", "Étudier la position relative d'une courbe et d'une droite",
                    "Trouver le point d'intersection d'une courbe et d'une droite", "Montrer que f′(x) = une forme donnée ; tangente",
                    "Position par rapport à une tangente ; point d'inflexion"],
    "enonce": {
        "intro": "On considère la fonction f définie sur ℝ par f(x) = x + 1 − 4x/(x² + 1), (C) sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗), et (Δ) la droite d'équation y = x + 1.",
        "intro_dit": "دابا نقراو l'énoncé. f معرفة على R: f de x égale x plus un، moins quatre x sur x carré plus un. C هي la courbe ديالها، و delta هي la droite اللي l'équation ديالها y égale x plus un.",
        "figures": [figure("C", "x+1-4*x/(x^2+1)", "x+1", "(Δ)", (0, 1), "Allure de (C) et de (Δ)")],
        "donnees": ["f(x) = x + 1 − 4x/(x² + 1), x ∈ ℝ", "(Δ) : y = x + 1", "(T) : la tangente à (C) au point A, intersection de (C) et (Δ)"],
        "questions": [Q1, Q2, Q3, Q4, Q5]},
    "explication": deck("explication", "Explication animée", [SIM1, SIM2, SIM3, SIM4, SIM5]),
    "facile": deck("facile", "Plus facile, pour s'entraîner", [FA1, FA2, FA3, FA4, FA5]),
    "similaire": {"id": ID + "_b", "titre": "Même exercice, autres données", "enonce": {
        "intro": "On considère la fonction g définie sur ℝ par g(x) = x − 2 + 2x/(x² + 1), (C′) sa courbe représentative et (Δ′) la droite d'équation y = x − 2.",
        "intro_dit": "نفس التمرين، بدالة أخرى: g de x égale x moins deux، plus deux x sur x carré plus un، و la droite delta prime: y égale x moins deux.",
        "figures": [figure("C′", "x-2+2*x/(x^2+1)", "x-2", "(Δ′)", (0, -2), "Allure de (C′) et de (Δ′)")],
        "donnees": ["g(x) = x − 2 + 2x/(x² + 1), x ∈ ℝ", "(Δ′) : y = x − 2", "(T′) : la tangente à (C′) au point B, intersection de (C′) et (Δ′)"],
        "questions": [
            QS("1", "Montrer que lim [g(x) − (x − 2)] = 0 en +∞ et en −∞, puis interpréter géométriquement.",
               phrase("g(x) − (x − 2) = 2x/(x² + 1) ; lim 2x/x² = lim 2/x = 0 en ±∞ : (Δ′) : y = x − 2 est asymptote oblique à (C′) au voisinage de +∞ et de −∞."),
               ["2x/(x² + 1)", "lim 2/x = 0", "asymptote oblique"], ["asymptote horizontale"],
               [("1 : g(x) − (x − 2) = 2x/(x² + 1) → 0 en ±∞", "كيمشي ل zéro"),
                ("donc (Δ′) : y = x − 2 est asymptote oblique à (C′) au voisinage de ±∞", "asymptote oblique")],
               "الفرق deux x sur x carré plus un، كيمشي ل zéro ف l'infini. إذن delta prime asymptote oblique.", 0.5),
            QS("2", "Étudier le signe de g(x) − (x − 2) sur ℝ et en déduire la position relative de (C′) et (Δ′).",
               phrase("x² + 1 > 0 : g(x) − (x − 2) a le signe de x ; (C′) est en dessous de (Δ′) sur ]−∞ ; 0[, au-dessus sur ]0 ; +∞[, et coupe (Δ′) en x = 0."),
               ["le signe de x", "au-dessus", "en dessous"], ["le signe de −x"],
               [("2 : g(x) − (x − 2) a le signe de x (x² + 1 > 0)", "le signe ديال x"),
                ("en dessous de (Δ′) sur ]−∞ ; 0[, au-dessus sur ]0 ; +∞[", "au-dessus")],
               "الفرق عندو le signe ديال x: قبل zéro la courbe en dessous، ومن بعد zéro au-dessus.", 0.75),
            QS("3", "Déterminer les coordonnées du point B d'intersection de (C′) et de (Δ′).",
               phrase("g(x) = x − 2 ⇔ 2x = 0 ⇔ x = 0 ; g(0) = −2 : B(0 ; −2)."),
               ["x = 0", "g(0) ="], ["B(−2 ; 0)"],
               [("3 : g(x) = x − 2 ⇔ x = 0 ; g(0) = −2, donc B(0 ; −2)", "B، zéro، moins deux")],
               "deux x égale zéro، x égale zéro، و g de zéro égale moins deux: B، zéro، moins deux.", 0.25),
            QS("4", "Montrer que g′(x) = (x⁴ + 3)/(x² + 1)², puis écrire l'équation de la tangente (T′) à (C′) en B.",
               phrase("g′(x) = 1 + 2(1 − x²)/(x² + 1)² = (x⁴ + 2x² + 1 + 2 − 2x²)/(x² + 1)² = (x⁴ + 3)/(x² + 1)² ; g′(0) = 3, g(0) = −2 : (T′) : y = 3x − 2."),
               ["(1 − x²)/(x² + 1)²", "g′(0) = 3", "y = g′(0)x + g(0)"], ["(T′) : y = 3x"],
               [("4 : g′(x) = 1 + 2(1 − x²)/(x² + 1)² = (x⁴ + 3)/(x² + 1)²", "g prime de x"),
                ("g′(0) = 3, g(0) = −2 : (T′) : y = 3x − 2", "y égale trois x moins deux")],
               "g prime de x égale x puissance quatre plus trois، sur x carré plus un au carré. g prime de zéro égale trois: la tangente y égale trois x moins deux.", 0.75),
            QS("5", "Vérifier que g(x) − (3x − 2) = −2x³/(x² + 1), étudier la position relative de (C′) et (T′) ; que représente B ?",
               phrase("g(x) − (3x − 2) = −2x + 2x/(x² + 1) = −2x³/(x² + 1), du signe de −x : (C′) au-dessus de (T′) sur ]−∞ ; 0[, en dessous sur ]0 ; +∞[ ; (C′) traverse (T′) en B : B(0 ; −2) est un point d'inflexion."),
               ["−2x³/(x² + 1)", "le signe de −x", "point d'inflexion"], ["B est un maximum"],
               [("5 : g(x) − (3x − 2) = −2x³/(x² + 1), du signe de −x", "le signe ديال moins x"),
                ("au-dessus de (T′) sur ]−∞ ; 0[, en dessous sur ]0 ; +∞[ : B point d'inflexion", "point d'inflexion")],
               "الفرق moins deux x puissance trois، sur x carré plus un، عندو le signe ديال moins x: قبل zéro فوق la tangente، ومن بعد تحت. إذن B point d'inflexion.", 0.75)]}}
}

if __name__ == "__main__":
    ecrire(EX)
