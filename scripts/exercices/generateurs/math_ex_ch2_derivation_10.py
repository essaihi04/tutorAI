# Exercice de maths, ch. 2 (dérivation et étude des fonctions), niveau MOYEN (le niveau du national) : la fonction
# réciproque et sa dérivée en un point (compétence K10, 6 questions au national 2016-2026, souvent 0,5 point).
# f(x) = x³/(x² + 3) sur ℝ : f′(x) = x²(x² + 9)/(x² + 3)² ≥ 0, nulle seulement en 0 : f est strictement croissante,
# réciproque sur J = ℝ ; (f⁻¹)′(1/4) = 1/f′(1) = 8/5 ; (f⁻¹)′(9/4) = 1/f′(3) = 8/9 (piège : 1/f′(9/4)) ;
# f′(0) = 0 : f⁻¹ n'est pas dérivable en 0, tangente verticale à (C_f⁻¹) en O ; tangente en 1/4 : y = (8/5)x + 3/5.
# Sources comparées (lecture seule, rien de copié) :
#  - carte_national.json, K10 : formulations « Vérifier que g⁻¹ est dérivable en 1 et calculer (g⁻¹)′(1) » (2024 N),
#    « Montrer que φ⁻¹ est dérivable en ln(5/4) et que (φ⁻¹)′(ln(5/4)) = 5/3 » (2026 R), « Vérifier que f⁻¹ est dérivable
#    en ln 2 et calculer (f⁻¹)′(ln 2) » (2024 R) ; pièges « (φ⁻¹)′(0) = 1/φ′(α) et non 1/φ′(0) » (2025 N), « 1/g′(1) faux :
#    1/g′(g⁻¹(1)) » (2024 N) ; attendus 2025 N (antécédent, f′ ≠ 0, formule, calcul).
#  - nationaux modèles : 2026 R 7-a/7-b/7-c (réciproque sur J, φ⁻¹(ln(5/4)) = ln 2, dérivée 5/3) ; 2025 N 4-a/4-b.
#  - cours : rappels K10 (f′(x₀) = 0 ⇒ tangente verticale), calculs rec5 (x³ + x), miroir.html.
# Différent du cours (x³ + x, x² + 1) et de math_ex_ch2_derivation_6 (x − a√x).
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _commun import *  # noqa

D = "/media/simulations/maths/derivation-tableau/"
ID = "math_ex_ch2_derivation_10"


def Q(qid, texte, dit, reponse, cl_aides, cl_pieges, aides, lignes, parole, ex, fa, points):
    return {"id": qid, "texte": texte, "texte_dit": dit, "reponse": reponse,
            "clavier": {"aides": cl_aides, "pieges": cl_pieges}, "aides": [aide(*a) for a in aides],
            "correction": correction(lignes, parole), "explication": ex, "facile": fa, "points": points}


def QS(qid, texte, reponse, cl_aides, cl_pieges, lignes, parole, points):
    return {"id": qid, "texte": texte, "reponse": reponse, "clavier": {"aides": cl_aides, "pieges": cl_pieges},
            "correction": correction(lignes, parole), "points": points}


def figure(nom, expr, titre):
    return {"type": "courbe", "titre": titre,
            "axes": {"x": {"min": -4, "max": 4, "nom": "x", "graduations": [-3, -2, -1, 1, 2, 3]},
                     "y": {"min": -4, "max": 4, "nom": "y", "graduations": [-3, -2, -1, 1, 2, 3]}},
            "legende": f"Allure de ({nom}) dans un repère orthonormé, et la droite y = x (pointillé) ; la courbe de la réciproque en est le reflet.",
            "elements": [{"f": "courbe", "expr": expr, "de": -4, "a": 4, "couleur": "cyan", "texte": f"({nom})", "texte_x": 3.4, "pos": "se"},
                         {"f": "courbe", "expr": "x", "de": -4, "a": 4, "couleur": "violet", "trait": "pointille", "texte": "y = x", "texte_x": -3.2, "pos": "no"}]}


Q1 = Q("1", "Montrer que pour tout x ∈ ℝ : f′(x) = x²(x² + 9)/(x² + 3)².",
       "السؤال un: بين بلي لكل x من R: f prime de x égale x carré، fois x carré plus neuf، sur، x carré plus trois au carré.",
       phrase("f est dérivable sur ℝ (quotient, x² + 3 ≠ 0) et f′(x) = (3x²(x² + 3) − x³ × 2x)/(x² + 3)² = (3x⁴ + 9x² − 2x⁴)/(x² + 3)² = (x⁴ + 9x²)/(x² + 3)² = x²(x² + 9)/(x² + 3)²."),
       ["(u/v)′ = (u′v − uv′)/v²", "u = x³, u′ = 3x²", "v = x² + 3, v′ = 2x", "3x⁴ + 9x² − 2x⁴", "x⁴ + 9x²",
        "factoriser par x²", "x² + 3 ≠ 0", "donc"],
       ["(u/v)′ = u′/v′", "u′v + uv′", "développer (x² + 3)²"],
       [("C'est un quotient u/v avec u = x³ et v = x² + 3. Écris u′ et v′.",
         "هادا quotient: u égale x puissance trois، و v égale x carré plus trois. كتب u prime و v prime."),
        ("Applique (u′v − uv′)/v², développe le numérateur seulement, puis mets x² en facteur.",
         "طبق u prime v moins u v prime، sur v carré. دير le développement غير فالفوق، ومن بعد خرج x carré facteur.")],
       [("1 : f est dérivable sur ℝ et f′(x) = (3x²(x² + 3) − x³ × 2x)/(x² + 3)²", "la règle du quotient"),
        ("= (3x⁴ + 9x² − 2x⁴)/(x² + 3)² = (x⁴ + 9x²)/(x² + 3)²", "x puissance quatre plus neuf x carré"),
        ("= x²(x² + 9)/(x² + 3)²", "x carré facteur")],
       "السؤال un. f dérivable sur R. ب la règle du quotient: trois x carré، fois x carré plus trois، moins x puissance trois fois deux x، sur، x carré plus trois au carré. الفوق: trois x puissance quatre plus neuf x carré moins deux x puissance quatre، يعني x puissance quatre plus neuf x carré. كنخرجو x carré facteur: x carré، fois x carré plus neuf.",
       "ex_d10_1", "fa_d10_1", 0.5)

Q2 = Q("2", "En déduire que f est strictement croissante sur ℝ, puis que f admet une fonction réciproque f⁻¹ définie sur un intervalle J que l'on déterminera (on admet que lim f(x) = −∞ en −∞ et lim f(x) = +∞ en +∞).",
       "السؤال deux: استنتج بلي f strictement croissante على R، ومن بعد بلي f عندها une fonction réciproque، f moins un، معرفة على un intervalle J، حددو.",
       phrase("f′(x) = x²(x² + 9)/(x² + 3)² ≥ 0 et f′ ne s'annule qu'en 0 (valeur isolée) : f est strictement croissante sur ℝ. f est continue et strictement croissante sur ℝ, donc elle admet une fonction réciproque f⁻¹ définie sur J = f(ℝ) = ]lim en −∞ ; lim en +∞[ = ]−∞ ; +∞[ = ℝ."),
       ["f′(x) ≥ 0", "s'annule seulement en 0", "strictement croissante", "continue sur ℝ", "J = f(ℝ)",
        "]−∞ ; +∞[", "admet une fonction réciproque", "donc"],
       ["f′(0) = 0 donc pas monotone", "J = [0 ; +∞[", "f est paire"],
       [("x², x² + 9 et (x² + 3)² sont positifs : f′(x) ≥ 0. Où f′ s'annule-t-elle ? Une annulation en un seul point n'empêche pas la stricte croissance.",
         "x carré، x carré plus neuf، و le dénominateur، كلهم positifs: f prime positif. فين كتساوي zéro؟ zéro ف نقطة وحدة، و f كتبقى strictement croissante."),
        ("Continue et strictement monotone sur ℝ : réciproque sur J = f(ℝ), l'intervalle entre les deux limites.",
         "continue و strictement monotone: عندها réciproque على J، اللي هو بين les deux limites.")],
       [("2 : f′(x) ≥ 0 sur ℝ et f′(x) = 0 seulement pour x = 0", "غير ف zéro"),
        ("donc f est strictement croissante sur ℝ", "strictement croissante"),
        ("f est continue et strictement croissante sur ℝ : elle admet une réciproque f⁻¹", "une fonction réciproque"),
        ("définie sur J = f(ℝ) = ]−∞ ; +∞[ = ℝ", "J égale R")],
       "السؤال deux. f prime positif، و كيساوي zéro غير ف zéro: إذن f strictement croissante sur R. f continue و strictement croissante، إذن عندها une fonction réciproque. J هو l'image ديال R: من moins l'infini حتى plus l'infini، يعني J égale R.",
       "ex_d10_2", "fa_d10_2", 0.5)

Q3 = Q("3", "Calculer f(1), puis montrer que f⁻¹ est dérivable en 1/4 et que (f⁻¹)′(1/4) = 8/5.",
       "السؤال trois: حسب f de un، ومن بعد بين بلي f moins un dérivable ف un quart، و la dérivée ديالها ف un quart égale huit cinquièmes.",
       phrase("f(1) = 1/(1 + 3) = 1/4, donc f⁻¹(1/4) = 1. f est dérivable en 1 et f′(1) = 1 × 10/16 = 5/8 ≠ 0, donc f⁻¹ est dérivable en 1/4 et (f⁻¹)′(1/4) = 1/f′(f⁻¹(1/4)) = 1/f′(1) = 8/5."),
       ["f(1) = 1/4", "f⁻¹(1/4) = 1", "f′(1) = 5/8", "f′(1) ≠ 0", "(f⁻¹)′(b) = 1/f′(f⁻¹(b))", "1/f′(1)",
        "dérivable en 1/4", "donc"],
       ["(f⁻¹)′(1/4) = 1/f′(1/4)", "(f⁻¹)′(1/4) = f′(1)", "f(1) = 1/3"],
       [("Trouve d'abord l'antécédent : f(1) = 1/4 veut dire f⁻¹(1/4) = 1.",
         "لقا l'antécédent الأول: f de un égale un quart، يعني f moins un de un quart égale un."),
        ("Puis vérifie f′(1) ≠ 0 et utilise (f⁻¹)′(1/4) = 1/f′(1), PAS 1/f′(1/4).",
         "ومن بعد تأكد بلي f prime de un ماشي zéro، وخدم ب un sur f prime de un، ماشي un sur f prime de un quart.")],
       [("3 : f(1) = 1/(1 + 3) = 1/4, donc f⁻¹(1/4) = 1", "l'antécédent"),
        ("f′(1) = 1 × (1 + 9)/(1 + 3)² = 10/16 = 5/8 ≠ 0", "يعني cinq huitièmes"),
        ("donc f⁻¹ est dérivable en 1/4 et (f⁻¹)′(1/4) = 1/f′(1) = 8/5", "huit cinquièmes")],
       "السؤال trois. f de un égale un sur quatre، يعني un quart. إذن l'antécédent ديال un quart هو un. f prime de un: un fois dix، sur seize، يعني cinq huitièmes، ماشي zéro. إذن f moins un dérivable ف un quart، و la dérivée ديالها égale un sur f prime de un، يعني huit cinquièmes.",
       "ex_d10_3", "fa_d10_3", 0.5)

Q4 = Q("4", "Vérifier que f(3) = 9/4, puis calculer (f⁻¹)′(9/4).",
       "السؤال quatre: تحقق بلي f de trois égale neuf quarts، ومن بعد حسب la dérivée ديال f moins un ف neuf quarts.",
       phrase("f(3) = 27/(9 + 3) = 27/12 = 9/4, donc f⁻¹(9/4) = 3. f′(3) = 9 × 18/144 = 9/8 ≠ 0, donc f⁻¹ est dérivable en 9/4 et (f⁻¹)′(9/4) = 1/f′(3) = 8/9."),
       ["f(3) = 27/12", "f⁻¹(9/4) = 3", "f′(3) = 9/8", "≠ 0", "1/f′(3)", "(f⁻¹)′(9/4) =", "dérivable en 9/4"],
       ["1/f′(9/4)", "(f⁻¹)′(9/4) = 9/8", "f′(3) = 9/4"],
       [("Même méthode qu'à la question 3 : l'antécédent de 9/4 est 3.",
         "نفس الطريقة ديال السؤال trois: l'antécédent ديال neuf quarts هو trois."),
        ("Calcule f′(3) avec la forme factorisée : 3² = 9, 3² + 9 = 18, (3² + 3)² = 144. Puis prends l'inverse.",
         "حسب f prime de trois بالشكل factorisé: neuf، dix-huit، و cent quarante-quatre. ومن بعد خود l'inverse.")],
       [("4 : f(3) = 27/(9 + 3) = 9/4, donc f⁻¹(9/4) = 3", "l'antécédent هو trois"),
        ("f′(3) = 9 × 18/144 = 9/8 ≠ 0", "neuf huitièmes"),
        ("(f⁻¹)′(9/4) = 1/f′(3) = 8/9", "huit neuvièmes")],
       "السؤال quatre. f de trois égale vingt-sept sur douze، يعني neuf quarts، إذن l'antécédent هو trois. f prime de trois égale neuf fois dix-huit، sur cent quarante-quatre، يعني neuf huitièmes، ماشي zéro. إذن la dérivée ديال f moins un ف neuf quarts، égale un sur f prime de trois، يعني huit neuvièmes.",
       "ex_d10_4", "fa_d10_4", 0.5)

Q5 = Q("5", "La fonction f⁻¹ est-elle dérivable en 0 ? Justifier, puis interpréter graphiquement le résultat.",
       "السؤال cinq: واش f moins un dérivable ف zéro؟ علل، ومن بعد interpréter graphiquement.",
       phrase("f(0) = 0, donc f⁻¹(0) = 0 ; f′(0) = 0. D'après le cours, si f′(a) = 0, alors f⁻¹ n'est pas dérivable en f(a) et sa courbe admet au point d'abscisse f(a) une tangente verticale ; ici a = 0, donc f⁻¹ n'est pas dérivable en 0. La tangente à (C) en O est horizontale ; son reflet par la droite y = x est vertical : la courbe de f⁻¹ admet au point O une tangente verticale (l'axe des ordonnées)."),
       ["f(0) = 0", "f⁻¹(0) = 0", "f′(0) = 0", "d'après le cours", "n'est pas dérivable en 0", "tangente horizontale à (C)",
        "reflet par y = x", "tangente verticale", "l'axe des ordonnées"],
       ["(f⁻¹)′(0) = 0", "point anguleux", "tangente horizontale à la courbe de f⁻¹"],
       [("Cherche l'antécédent de 0, puis calcule f′ en cet antécédent. Rappel du cours : si f′(a) = 0, f⁻¹ n'est pas dérivable en f(a).",
         "قلب على l'antécédent ديال zéro، ومن بعد حسب f prime فيه. تفكر الدرس: إلا كان f prime de a égale zéro، f moins un ماشي dérivable ف f de a."),
        ("f′(0) = 0 : la tangente à (C) en O est horizontale. Par le miroir y = x, une droite horizontale devient verticale.",
         "f prime de zéro égale zéro: la tangente horizontale. ف المراية y égale x، droite horizontale كتولي verticale.")],
       [("5 : f(0) = 0, donc f⁻¹(0) = 0, et f′(0) = 0", "f prime de zéro égale zéro"),
        ("d'après le cours (f′(0) = 0) : f⁻¹ n'est pas dérivable en f(0) = 0", "ماشي dérivable"),
        ("la courbe de f⁻¹ admet en O une tangente verticale (reflet de la tangente horizontale de (C))", "tangente verticale")],
       "السؤال cinq. f de zéro égale zéro، إذن f moins un de zéro égale zéro. و f prime de zéro égale zéro. حسب الدرس: إلا كان f prime de a égale zéro، f moins un ماشي dérivable ف f de a. إذن f moins un ماشي dérivable ف zéro. التفسير: la tangente ديال la courbe ف O horizontale، و الصورة ديالها ف المراية verticale: la courbe ديال f moins un عندها tangente verticale ف O.",
       "ex_d10_5", "fa_d10_5", 0.5)

Q6 = Q("6", "Écrire l'équation de la tangente à la courbe (C′) de f⁻¹ au point d'abscisse 1/4.",
       "السؤال six: كتب l'équation ديال la tangente ل la courbe ديال f moins un، ف النقطة اللي l'abscisse ديالها un quart.",
       phrase("f⁻¹(1/4) = 1 et (f⁻¹)′(1/4) = 8/5 : y = (f⁻¹)′(1/4)(x − 1/4) + f⁻¹(1/4) = (8/5)(x − 1/4) + 1 = (8/5)x − 2/5 + 1, soit y = (8/5)x + 3/5."),
       ["y = (f⁻¹)′(a)(x − a) + f⁻¹(a)", "a = 1/4", "f⁻¹(1/4) = 1", "(f⁻¹)′(1/4) = 8/5", "(8/5)(x − 1/4) + 1", "− 2/5 + 1", "y ="],
       ["y = (8/5)x + 1", "y = (5/8)x + 3/5", "f(1/4)"],
       [("Même formule que pour toute tangente, avec la fonction f⁻¹ au point a = 1/4.",
         "نفس la formule ديال la tangente، ولكن ب f moins un، ف a égale un quart."),
        ("Les deux nombres viennent de la question 3 : f⁻¹(1/4) = 1 et (f⁻¹)′(1/4) = 8/5.",
         "les deux nombres جاو من السؤال trois: un، و huit cinquièmes.")],
       [("6 : y = (f⁻¹)′(1/4)(x − 1/4) + f⁻¹(1/4)", "la formule"),
        ("y = (8/5)(x − 1/4) + 1 = (8/5)x − 2/5 + 1", "huit cinquièmes، fois x moins un quart"),
        ("donc y = (8/5)x + 3/5", "plus trois cinquièmes")],
       "السؤال six. la formule: y égale la dérivée ديال f moins un ف un quart، fois x moins un quart، plus f moins un de un quart. يعني huit cinquièmes، fois x moins un quart، plus un. huit cinquièmes fois un quart، égale deux cinquièmes. إذن y égale huit cinquièmes x، plus trois cinquièmes.",
       "ex_d10_6", "fa_d10_6", 0.5)

SIM1 = sim("ex_d10_1", "Question 1 : la dérivée d'un quotient",
           "(u/v)′ = (u′v − uv′)/v² ; le dénominateur reste factorisé.",
           D + "calculs.html?vue=dv2", "La règle du quotient sur (2x + 1)/(x − 3)",
           "شوف القاعدة: u sur v، la dérivée ديالها u prime v moins u v prime، sur v carré. l'exemple: deux x plus un، sur x moins trois. كنعوضو u و v. النتيجة moins sept، sur x moins trois au carré. رد البال: le dénominateur كيبقى factorisé. فالتمرين ديالك: u égale x puissance trois، و v égale x carré plus trois.",
           [("u = x³, v = x² + 3 : f′(x) = (3x²(x² + 3) − 2x⁴)/(x² + 3)²", "فالتمرين ديالك")],
           [jusqua("شوف القاعدة", "quotient"), jusqua("l'exemple", "uv"), jusqua("كنعوضو", "remplace"),
            jusqua("النتيجة moins sept", "resultat"), jusqua("رد البال", "piege"), montre("فالتمرين ديالك", "centre:0")])

SIM2 = sim("ex_d10_2", "Question 2 : la réciproque, un reflet",
           "Continue et strictement monotone sur I : réciproque sur J = f(I).",
           D + "miroir.html?vue=reflet", "La courbe de x² + 1 et son reflet par la droite y = x",
           "شوف la courbe ديال x carré plus un على zéro، plus l'infini: continue و strictement croissante. la droite y égale x هي المراية. النقطة A على la courbe، والصورة ديالها A prime: f de a égale b، يعني f moins un de b égale a. la courbe ديال f moins un هي الصورة ديال la courbe كاملة. فالتمرين ديالك: f continue و strictement croissante على R، و J égale R.",
           [("f continue, strictement croissante sur ℝ : J = f(ℝ) = ℝ", "فالتمرين ديالك")],
           [jusqua("شوف la courbe", "courbe_f"), jusqua("هي المراية", "miroir"), jusqua("النقطة A", "point_a_place"),
            jusqua("والصورة ديالها A prime", "reflet_du_point"), jusqua("la courbe ديال f moins un", "courbe_reciproque"),
            montre("فالتمرين ديالك", "centre:0")])

SIM3 = sim("ex_d10_3", "Question 3 : (f⁻¹)′(b) = 1/f′(a)",
           "D'abord l'antécédent a, puis f′(a) ≠ 0, puis l'inverse.",
           D + "calculs.html?vue=rec5", "Les trois étapes sur x³ + x",
           "نشوفو les étapes على l'exemple ديال الدرس: f de x égale x puissance trois plus x. أولا l'antécédent: f de un égale deux، إذن f moins un de deux égale un. ثانيا الشرط: f prime de un égale quatre، ماشي zéro. ثالثا: f moins un dérivable ف deux، و la dérivée égale un sur f prime de un، يعني un quart. فالتمرين ديالك: f de un égale un quart، و f prime de un égale cinq huitièmes.",
           [("f⁻¹(1/4) = 1 ; f′(1) = 5/8 ≠ 0 ; (f⁻¹)′(1/4) = 8/5", "فالتمرين ديالك")],
           [jusqua("أولا l'antécédent", "antecedent"), jusqua("ثانيا الشرط", "condition"), jusqua("ثالثا", "conclusion"),
            jusqua("يعني un quart", "formule"), montre("فالتمرين ديالك", "centre:0")])

SIM4 = sim("ex_d10_4", "Question 4 : des pentes inverses",
           "La tangente reflétée a la pente 1/f′(a) : on prend f′ en l'antécédent.",
           D + "miroir.html?vue=pentes", "La tangente en A(2 ; 5) et son reflet en A′(5 ; 2)",
           "شوف la tangente ف A، deux، cinq: la pente ديالها f prime de deux، يعني quatre. الصورة ديالها ف A prime، cinq، deux. la pente ديال الصورة هي un quart: les deux pentes inverses. إذن la dérivée ديال f moins un ف cinq، égale un sur f prime de deux، ماشي un sur f prime de cinq. فالتمرين ديالك: ف neuf quarts، l'antécédent هو trois.",
           [("(f⁻¹)′(9/4) = 1/f′(3), pas 1/f′(9/4)", "فالتمرين ديالك")],
           [jusqua("شوف la tangente", "tangente_en_a"), jusqua("الصورة ديالها ف A prime", "tangente_reflet"),
            jusqua("les deux pentes inverses", "pentes_inverses"), jusqua("إذن la dérivée", "formule"),
            montre("فالتمرين ديالك", "centre:0")])

SIM5 = sim("ex_d10_5", "Question 5 : f′ = 0, tangente verticale",
           "Si f′(a) = 0, f⁻¹ n'est pas dérivable en f(a) : tangente verticale.",
           D + "miroir.html?vue=verticale", "A glisse vers (0 ; 1) : la tangente reflétée se redresse",
           "شوف النقطة A كتمشي حتى zéro، un. la pente ديالها كتصغر حتى zéro: la tangente horizontale. الصورة ديالها ف un، zéro، كتولي verticale. un sur zéro ما كاينش: f moins un ماشي dérivable ف un. فالتمرين ديالك: f prime de zéro égale zéro، إذن f moins un ماشي dérivable ف zéro، و tangente verticale ف O.",
           [("f′(0) = 0 : f⁻¹ non dérivable en 0 ; tangente verticale en O", "فالتمرين ديالك")],
           [jusqua("شوف النقطة A كتمشي", "a_glisse"), jusqua("la tangente horizontale", "tangente_horizontale"),
            jusqua("كتولي verticale", "tangente_verticale"), jusqua("un sur zéro ما كاينش", "conclusion"),
            montre("فالتمرين ديالك", "centre:0")])

SIM6 = sim("ex_d10_6", "Question 6 : la tangente à la courbe de f⁻¹",
           "y = (f⁻¹)′(a)(x − a) + f⁻¹(a).",
           D + "calculs.html?vue=tg2", "L'équation d'une tangente, étape par étape",
           "نشوفو la méthode: f de deux، f prime de deux، la formule، ومن بعد كنعوضو، وكنلقاو y égale trois quarts x plus un. نفس الشي ل f moins un: فالتمرين ديالك، a égale un quart، f moins un de un quart égale un، و la dérivée huit cinquièmes.",
           [("y = (8/5)(x − 1/4) + 1 = (8/5)x + 3/5", "فالتمرين ديالك")],
           [jusqua("نشوفو la méthode", "f2"), jusqua("f prime de deux", "fp2"), jusqua("la formule", "formule"),
            jusqua("كنعوضو", "remplace"), jusqua("y égale trois quarts x plus un", "resultat"), montre("فالتمرين ديالك", "centre:0")])

FA1 = qcm("fa_d10_1", "Plus facile : la règle du quotient", "نتمرنو: la dérivée ديال quotient.",
          "(u/v)′ = …", ["(u′v − uv′)/v²", "(u′v + uv′)/v²", "u′/v′"], 0, [
              ("برافو! u prime v moins u v prime، sur v carré.", "Juste : (u/v)′ = (u′v − uv′)/v²."),
              (("ما تقلقش. plus هي ديال le produit. فالـ quotient كاين moins. عاود اختار.", "Le « + » est celui du produit. Réessaie."),
               ("الجواب: u prime v moins u v prime، sur v carré.", "Réponse : (u′v − uv′)/v².")),
              (("قريب! ولكن ما كنقسموش les dérivées. عاود اختار.", "On ne divise pas les dérivées. Réessaie."),
               ("الجواب: u prime v moins u v prime، sur v carré.", "Réponse : (u′v − uv′)/v²."))],
          "la dérivée de u sur v est ?")

FA2 = vrai_faux("fa_d10_2", "Plus facile : vrai ou faux", "f′(x) = x²(x² + 9)/(x² + 3)².", "سؤال ساهل: صحيح ولا غالط؟", [
    ("f′(x) ≥ 0 pour tout x réel.", True, "Un carré, une somme positive, un carré : tout est positif."),
    ("Comme f′(0) = 0, f n'est pas strictement croissante sur ℝ.", False, "f′ ne s'annule qu'en un point isolé : f reste strictement croissante."),
    ("f continue et strictement croissante sur ℝ admet une réciproque définie sur f(ℝ).", True, "C'est le théorème de la fonction réciproque.")])

FA3 = qcm("fa_d10_3", "Plus facile : l'antécédent d'abord", "سؤال ساهل: l'antécédent.",
          "f(1) = 1/4. Alors f⁻¹(1/4) = …", ["1", "1/4", "4"], 0, [
              ("برافو! f de un égale un quart، يعني f moins un de un quart égale un.", "Juste : f(1) = 1/4 ⇔ f⁻¹(1/4) = 1."),
              (("ما تقلقش. f moins un كتعطينا l'antécédent. عاود اختار.", "f⁻¹ renvoie à l'antécédent. Réessaie."),
               ("الجواب: un.", "Réponse : 1.")),
              (("قريب! ولكن f moins un ماشي l'inverse ديال العدد. عاود اختار.", "f⁻¹ n'est pas l'inverse du nombre. Réessaie."),
               ("الجواب: un.", "Réponse : 1."))],
          "f de un égale un quart. Alors f moins un de un quart égale ?")

FA4 = qcm("fa_d10_4", "Plus facile : le bon point", "سؤال ساهل: فين كنحسبو f prime؟",
          "f(3) = 9/4. (f⁻¹)′(9/4) = …", ["1/f′(3)", "1/f′(9/4)", "f′(3)"], 0, [
              ("برافو! كنحسبو f prime ف l'antécédent، trois.", "Juste : (f⁻¹)′(9/4) = 1/f′(f⁻¹(9/4)) = 1/f′(3)."),
              (("ما تقلقش. هادا هو الفخ: f prime كتحسب ف l'antécédent، ماشي ف neuf quarts. عاود اختار.", "Le piège : f′ se prend en l'antécédent, pas en 9/4. Réessaie."),
               ("الجواب: un sur f prime de trois.", "Réponse : 1/f′(3).")),
              (("قريب! ولكن خاص l'inverse. عاود اختار.", "Il faut l'inverse. Réessaie."),
               ("الجواب: un sur f prime de trois.", "Réponse : 1/f′(3)."))],
          "f de trois égale neuf quarts. la dérivée de f moins un en neuf quarts est ?")

FA5 = qcm("fa_d10_5", "Plus facile : une tangente horizontale reflétée", "سؤال ساهل على المراية.",
          "La tangente à (C) en O est horizontale. Son reflet par la droite y = x est…", ["verticale", "horizontale", "la droite y = x"], 0, [
              ("برافو! المراية y égale x كتبدل horizontale ب verticale.", "Juste : le reflet d'une horizontale est une verticale."),
              (("ما تقلقش. المراية كتبدل x و y. عاود اختار.", "Le miroir échange x et y. Réessaie."),
               ("الجواب: verticale.", "Réponse : verticale.")),
              (("قريب! ولكن la tangente ماشي هي المراية. عاود اختار.", "La tangente n'est pas le miroir. Réessaie."),
               ("الجواب: verticale.", "Réponse : verticale."))],
          "le symétrique d'une tangente horizontale par rapport à la droite y égale x est ?")

FA6 = qcm("fa_d10_6", "Plus facile : la tangente de f⁻¹", "سؤال ساهل على la tangente.",
          "f⁻¹(1/4) = 1 et (f⁻¹)′(1/4) = 8/5. La tangente en 1/4 est…", ["y = (8/5)(x − 1/4) + 1", "y = (8/5)(x − 1) + 1/4", "y = (5/8)(x − 1/4) + 1"], 0, [
              ("برافو! la pente huit cinquièmes، a égale un quart، و f moins un de a égale un.", "Juste : y = (8/5)(x − 1/4) + 1."),
              (("ما تقلقش. بدلتي a و f moins un de a. عاود اختار.", "Tu as échangé a et f⁻¹(a). Réessaie."),
               ("الجواب: y égale huit cinquièmes، fois x moins un quart، plus un.", "Réponse : y = (8/5)(x − 1/4) + 1.")),
              (("قريب! ولكن cinq huitièmes هي f prime de un، ماشي la dérivée ديال f moins un. عاود اختار.", "5/8 est f′(1), pas (f⁻¹)′(1/4). Réessaie."),
               ("الجواب: la pente huit cinquièmes.", "Réponse : y = (8/5)(x − 1/4) + 1."))],
          "la tangente à la courbe de f moins un en un quart est ?")

EX = {
    "id": ID, "type": "exercice", "version": 1, "status": "published",
    "matiere": "mathematiques", "chapitre": "derivation_etude_fonctions", "cours": "math_ch2_derivation_etude_fonctions",
    "titre": "Fonction réciproque : dérivée en un point et tangente verticale", "niveau": "moyen", "duree_min": 30, "origine": ORIGINE,
    "competences": ["Dériver un quotient", "Justifier l'existence d'une réciproque et son intervalle J",
                    "Calculer (f⁻¹)′(b) = 1/f′(a) avec f(a) = b", "Reconnaître une tangente verticale à la courbe de f⁻¹",
                    "Écrire la tangente à la courbe de f⁻¹"],
    "enonce": {
        "intro": "On considère la fonction f définie sur ℝ par f(x) = x³/(x² + 3), et (C) sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗).",
        "intro_dit": "دابا نقراو l'énoncé. f معرفة على R: f de x égale x puissance trois، sur x carré plus trois. C هي la courbe ديالها.",
        "figures": [figure("C", "x^3/(x^2+3)", "Allure de (C)")],
        "donnees": ["f(x) = x³/(x² + 3), x ∈ ℝ", "lim f(x) = −∞ en −∞ ; lim f(x) = +∞ en +∞ (admis)"],
        "questions": [Q1, Q2, Q3, Q4, Q5, Q6]},
    "explication": deck("explication", "Explication animée", [SIM1, SIM2, SIM3, SIM4, SIM5, SIM6]),
    "facile": deck("facile", "Plus facile, pour s'entraîner", [FA1, FA2, FA3, FA4, FA5, FA6]),
    "similaire": {"id": ID + "_b", "titre": "Même exercice, autres données", "enonce": {
        "intro": "On considère la fonction g définie sur ℝ par g(x) = x³/(x² + 1), et (C′) sa courbe représentative dans un repère orthonormé.",
        "intro_dit": "نفس التمرين، بدالة أخرى: g de x égale x puissance trois، sur x carré plus un.",
        "figures": [figure("C′", "x^3/(x^2+1)", "Allure de (C′)")],
        "donnees": ["g(x) = x³/(x² + 1), x ∈ ℝ", "lim g(x) = −∞ en −∞ ; lim g(x) = +∞ en +∞ (admis)"],
        "questions": [
            QS("1", "Montrer que pour tout x ∈ ℝ : g′(x) = x²(x² + 3)/(x² + 1)².",
               phrase("g′(x) = (3x²(x² + 1) − 2x⁴)/(x² + 1)² = (x⁴ + 3x²)/(x² + 1)² = x²(x² + 3)/(x² + 1)²."),
               ["(u/v)′ = (u′v − uv′)/v²", "x⁴ + 3x²"], ["u′/v′"],
               [("1 : g′(x) = (3x²(x² + 1) − 2x⁴)/(x² + 1)² = x²(x² + 3)/(x² + 1)²", "x carré facteur")],
               "ب la règle du quotient: الفوق x puissance quatre plus trois x carré، كنخرجو x carré facteur.", 0.5),
            QS("2", "En déduire que g est strictement croissante sur ℝ et admet une réciproque g⁻¹ définie sur un intervalle J à déterminer.",
               phrase("g′(x) ≥ 0, nulle seulement en 0 : g strictement croissante ; g continue et strictement croissante sur ℝ : réciproque g⁻¹ sur J = g(ℝ) = ℝ."),
               ["g′(x) ≥ 0", "J = ℝ"], ["J = [0 ; +∞["],
               [("2 : g′(x) ≥ 0, nulle seulement en 0 : g strictement croissante", "strictement croissante"),
                ("g admet une réciproque g⁻¹ définie sur J = ℝ", "J égale R")],
               "g prime positif، zéro غير ف zéro: g strictement croissante، و عندها réciproque على J égale R.", 0.5),
            QS("3", "Calculer g(2), puis montrer que g⁻¹ est dérivable en 8/5 et que (g⁻¹)′(8/5) = 25/28.",
               phrase("g(2) = 8/5, donc g⁻¹(8/5) = 2 ; g′(2) = 4 × 7/25 = 28/25 ≠ 0 : g⁻¹ est dérivable en 8/5 et (g⁻¹)′(8/5) = 1/g′(2) = 25/28."),
               ["g⁻¹(8/5) = 2", "g′(2) = 28/25"], ["1/g′(8/5)"],
               [("3 : g(2) = 8/5 ; g′(2) = 28/25 ≠ 0", "vingt-huit sur vingt-cinq"),
                ("(g⁻¹)′(8/5) = 1/g′(2) = 25/28", "vingt-cinq sur vingt-huit")],
               "g de deux égale huit cinquièmes. g prime de deux égale vingt-huit sur vingt-cinq، ماشي zéro. إذن la dérivée ديال g moins un، égale vingt-cinq sur vingt-huit.", 0.5),
            QS("4", "Vérifier que g(1) = 1/2, puis calculer (g⁻¹)′(1/2).",
               phrase("g(1) = 1/2, donc g⁻¹(1/2) = 1 ; g′(1) = 1 × 4/4 = 1 ≠ 0 ; (g⁻¹)′(1/2) = 1/g′(1) = 1."),
               ["g⁻¹(1/2) = 1", "1/g′(1)"], ["1/g′(1/2)"],
               [("4 : g⁻¹(1/2) = 1 ; g′(1) = 1 ; (g⁻¹)′(1/2) = 1/g′(1) = 1", "un sur g prime de un")],
               "l'antécédent ديال un demi هو un. g prime de un égale un، إذن la dérivée égale un sur g prime de un، يعني un.", 0.5),
            QS("5", "La fonction g⁻¹ est-elle dérivable en 0 ? Justifier et interpréter graphiquement.",
               phrase("g(0) = 0 et g′(0) = 0 : d'après le cours, g⁻¹ n'est pas dérivable en g(0) = 0 ; la courbe de g⁻¹ admet en O une tangente verticale."),
               ["g′(0) = 0", "tangente verticale"], ["(g⁻¹)′(0) = 0"],
               [("5 : g′(0) = 0 : g⁻¹ n'est pas dérivable en 0, tangente verticale en O", "tangente verticale")],
               "g prime de zéro égale zéro: g moins un ماشي dérivable ف zéro، و la courbe ديالها عندها tangente verticale ف O.", 0.5),
            QS("6", "Écrire l'équation de la tangente à la courbe de g⁻¹ au point d'abscisse 8/5.",
               phrase("y = (25/28)(x − 8/5) + 2 = (25/28)x − 10/7 + 2, soit y = (25/28)x + 4/7."),
               ["(25/28)(x − 8/5) + 2"], ["y = (28/25)x + 4/7"],
               [("6 : y = (25/28)(x − 8/5) + 2 = (25/28)x + 4/7", "quatre septièmes")],
               "y égale vingt-cinq sur vingt-huit، fois x moins huit cinquièmes، plus deux، يعني vingt-cinq sur vingt-huit x، plus quatre septièmes.", 0.5)]}}
}

if __name__ == "__main__":
    ecrire(EX)
