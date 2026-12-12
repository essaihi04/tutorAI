# Exercice de maths, ch. 2 (dérivation et étude des fonctions), niveau DIFFICILE (« Supérieur » : au-dessus du national,
# même forme) : position relative (compétence K7) d'une courbe avec racine, f(x) = x + √(x² + 3), par rapport à ses deux
# asymptotes (horizontale en −∞, oblique en +∞), à une tangente (comparaison de deux nombres positifs par leurs carrés,
# égalité en un seul point) et encadrement « 0 < f(x) − 2x ≤ 1 » (formulation du national 2025 R « −1 < f(x) − x < 1 »).
# Sources comparées (lecture seule, rien de copié) :
#  - carte_national.json, K7 : formulations « Montrer que pour tout x … −1 < f(x) − x < 1 » (2025 R), « Étudier la position
#    relative » ; pièges 2026 N (égalité en un point : ≤ et non <, intervalles ouverts) ; attendus 2026 N.
#  - nationaux modèles : 2026 R 3-a/5-b/5-c/5-d (asymptote oblique, f(x) ≤ x, position, encadrement de f(x) − (x − ln 2)) ;
#    2025 N 1-c et 3-c ; fonctions exp/ln, non reprises.
#  - cours : quantité conjuguée (calculs nd4), branches infinies (branches.html), position (position.html), concavité.
# Plus difficile que le national : deux asymptotes différentes en −∞ et en +∞, la quantité conjuguée dans les deux sens,
# une position par rapport à une tangente sans dérivée seconde (carrés de deux nombres positifs, cas x < −3 à part).
# Données propres à Moalim : f(x) = x + √(x² + 3) ; f = 3/(√(x² + 3) − x) ; f − 2x = 3/(√(x² + 3) + x) ;
# f′ = f/√(x² + 3) ; (T) en 1 : y = (3/2)x + 3/2 ; (x² + 3) − ((x + 3)/2)² = 3(x − 1)²/4.
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _commun import *  # noqa

D = "/media/simulations/maths/derivation-tableau/"
ID = "math_ex_ch2_derivation_9"


def Q(qid, texte, dit, reponse, cl_aides, cl_pieges, aides, lignes, parole, ex, fa, points):
    return {"id": qid, "texte": texte, "texte_dit": dit, "reponse": reponse,
            "clavier": {"aides": cl_aides, "pieges": cl_pieges}, "aides": [aide(*a) for a in aides],
            "correction": correction(lignes, parole), "explication": ex, "facile": fa, "points": points}


def QS(qid, texte, reponse, cl_aides, cl_pieges, lignes, parole, points):
    return {"id": qid, "texte": texte, "reponse": reponse, "clavier": {"aides": cl_aides, "pieges": cl_pieges},
            "correction": correction(lignes, parole), "points": points}


def figure(nom, expr, tangente, pt, titre, nom_t="T"):
    return {"type": "courbe", "titre": titre,
            "axes": {"x": {"min": -6, "max": 4, "nom": "x", "graduations": [-5, -4, -3, -2, -1, 1, 2, 3]},
                     "y": {"min": -1, "max": 9, "nom": "y", "graduations": [1, 2, 3, 4, 5, 6, 7, 8]}},
            "legende": f"Allure de ({nom}), de la droite (Δ) : y = 2x et de la tangente ({nom_t}) au point d'abscisse 1 (pointillés) ; les positions sont à démontrer.",
            "elements": [{"f": "courbe", "expr": expr, "de": -6, "a": 4, "couleur": "cyan", "texte": f"({nom})", "texte_x": 3, "pos": "no"},
                         {"f": "courbe", "expr": "2*x", "de": -0.5, "a": 4, "couleur": "orange", "trait": "pointille", "texte": "(Δ)", "texte_x": 3.6, "pos": "se"},
                         {"f": "courbe", "expr": tangente, "de": -3, "a": 4, "couleur": "violet", "trait": "pointille", "texte": f"({nom_t})", "texte_x": -2.5, "pos": "no"},
                         {"f": "point", "at": list(pt), "couleur": "jaune", "t": "A", "pos": "no"}]}


Q1 = Q("1", "Vérifier que pour tout x ∈ ℝ : f(x) = 3/(√(x² + 3) − x), puis calculer lim f(x) quand x → −∞ et interpréter géométriquement le résultat.",
       "السؤال un: تحقق بلي لكل x من R، f de x égale trois، sur، racine de x carré plus trois، moins x. ومن بعد حسب la limite ديال f ف moins l'infini، و interpréter géométriquement.",
       phrase("√(x² + 3) > √(x²) = |x| ≥ x, donc √(x² + 3) − x > 0 ; f(x) = (√(x² + 3) + x)(√(x² + 3) − x)/(√(x² + 3) − x) = (x² + 3 − x²)/(√(x² + 3) − x) = 3/(√(x² + 3) − x). Quand x → −∞ : √(x² + 3) → +∞ et −x → +∞, donc lim f(x) = 0. La droite d'équation y = 0 (l'axe des abscisses) est une asymptote horizontale à (C) au voisinage de −∞."),
       ["√(x² + 3) > |x|", "√(x² + 3) − x > 0", "quantité conjuguée", "(a + b)(a − b) = a² − b²", "x² + 3 − x²",
        "−x → +∞", "lim f(x) = 0", "asymptote horizontale", "y = 0", "au voisinage de −∞"],
       ["forme ∞ − ∞ donc lim = 0", "asymptote verticale x = 0", "lim f(x) = −∞"],
       [("En −∞, x → −∞ et √(x² + 3) → +∞ : forme indéterminée. Multiplie et divise par la quantité conjuguée √(x² + 3) − x (qui n'est jamais nulle : pourquoi ?).",
         "ف moins l'infini، forme indéterminée. ضرب وقسم على la quantité conjuguée، racine de x carré plus trois moins x. علاش عمرها ما كتساوي zéro؟"),
        ("En haut : (√(x² + 3))² − x² = 3. En bas, les deux termes tendent vers +∞. Si f(x) tend vers un nombre b, la droite y = b est asymptote horizontale.",
         "الفوق: x carré plus trois moins x carré، égale trois. التحت كيمشي ل plus l'infini. ويلا f كتمشي ل عدد b، la droite y égale b، asymptote horizontale.")],
       [("1 : √(x² + 3) > |x| ≥ x, donc √(x² + 3) − x > 0", "ديما positif"),
        ("f(x) = (√(x² + 3) + x)(√(x² + 3) − x)/(√(x² + 3) − x) = 3/(√(x² + 3) − x)", "la quantité conjuguée"),
        ("x → −∞ : √(x² + 3) − x → +∞, donc lim f(x) = 0", "la limite égale zéro"),
        ("la droite d'équation y = 0 est une asymptote horizontale à (C) au voisinage de −∞", "asymptote horizontale")],
       "السؤال un. racine de x carré plus trois، كبر من la valeur absolue ديال x، إذن racine de x carré plus trois moins x، ديما positif، ماشي zéro. كنضربو وكنقسمو على la quantité conjuguée: الفوق كيولي x carré plus trois moins x carré، يعني trois. إذن f de x égale trois، sur، racine de x carré plus trois moins x. ف moins l'infini، التحت كيمشي ل plus l'infini، إذن la limite égale zéro. التفسير: la droite y égale zéro، est une asymptote horizontale à la courbe، au voisinage de moins l'infini.",
       "ex_d9_1", "fa_d9_1", 0.75)

Q2 = Q("2", "Montrer que pour tout x ∈ ℝ : f(x) − 2x = 3/(√(x² + 3) + x), puis que la droite (Δ) d'équation y = 2x est une asymptote oblique à (C) au voisinage de +∞.",
       "السؤال deux: بين بلي لكل x، f de x moins deux x، égale trois، sur، racine de x carré plus trois، plus x. ومن بعد بين بلي la droite delta، y égale deux x، asymptote oblique، au voisinage de plus l'infini.",
       phrase("√(x² + 3) > |x| ≥ −x, donc √(x² + 3) + x > 0. f(x) − 2x = √(x² + 3) − x = (x² + 3 − x²)/(√(x² + 3) + x) = 3/(√(x² + 3) + x). Quand x → +∞ : √(x² + 3) + x → +∞, donc lim [f(x) − 2x] = 0 : (Δ) : y = 2x est une asymptote oblique à (C) au voisinage de +∞."),
       ["f(x) − 2x = √(x² + 3) − x", "√(x² + 3) + x > 0", "quantité conjuguée", "x² + 3 − x² = 3", "lim [f(x) − 2x] = 0",
        "asymptote oblique", "(Δ) : y = 2x", "au voisinage de +∞", "donc"],
       ["lim f(x)/x = 2 suffit", "asymptote en −∞", "y = x"],
       [("f(x) − 2x = √(x² + 3) − x : encore une forme ∞ − ∞ en +∞. Utilise l'autre quantité conjuguée √(x² + 3) + x.",
         "f de x moins deux x، égale racine de x carré plus trois moins x. حتى هي forme indéterminée ف plus l'infini. خدم بالـ quantité conjuguée الأخرى، racine plus x."),
        ("Le haut vaut 3, le bas tend vers +∞ : la différence tend vers 0. Écris la phrase avec l'équation et le voisinage.",
         "الفوق trois، والتحت كيمشي ل plus l'infini: الفرق كيمشي ل zéro. كتب الجملة مع l'équation و le voisinage.")],
       [("2 : √(x² + 3) > |x| ≥ −x, donc √(x² + 3) + x > 0", "ديما positif"),
        ("f(x) − 2x = √(x² + 3) − x = (x² + 3 − x²)/(√(x² + 3) + x) = 3/(√(x² + 3) + x)", "trois، sur"),
        ("x → +∞ : √(x² + 3) + x → +∞, donc lim [f(x) − 2x] = 0", "كيمشي ل zéro"),
        ("(Δ) : y = 2x est une asymptote oblique à (C) au voisinage de +∞", "asymptote oblique")],
       "السؤال deux. هاد المرة، racine de x carré plus trois، plus x، ديما positif. f de x moins deux x، égale racine de x carré plus trois moins x. كنضربو وكنقسمو على la quantité conjuguée، racine plus x: كنلقاو trois، sur، racine de x carré plus trois، plus x. ف plus l'infini، التحت كيمشي ل plus l'infini، والفرق كيمشي ل zéro. إذن la droite delta، y égale deux x، asymptote oblique، au voisinage de plus l'infini.",
       "ex_d9_2", "fa_d9_2", 0.75)

Q3 = Q("3", "Étudier la position relative de (C) et de (Δ), puis la position de (C) par rapport à l'axe des abscisses.",
       "السؤال trois: درس la position relative ديال la courbe و delta، ومن بعد la position ديال la courbe بالنسبة ل l'axe des abscisses.",
       phrase("D'après la question 2, f(x) − 2x = 3/(√(x² + 3) + x) > 0 pour tout x : (C) est strictement au-dessus de (Δ) sur ℝ. D'après la question 1, f(x) = 3/(√(x² + 3) − x) > 0 pour tout x : (C) est strictement au-dessus de l'axe des abscisses sur ℝ."),
       ["f(x) − 2x > 0", "f(x) > 0", "pour tout x ∈ ℝ", "d'après la question 2", "d'après la question 1",
        "(C) au-dessus de (Δ)", "au-dessus de l'axe des abscisses", "numérateur et dénominateur positifs"],
       ["(C) coupe (Δ) en 0", "en dessous sur ]−∞ ; 0[", "f(x) − 2x → 0 donc confondues"],
       [("Les écritures des questions 1 et 2 sont des fractions : quel est le signe du numérateur 3 et des dénominateurs ?",
         "الكتابات ديال السؤال un و deux، fractions. شنو le signe ديال trois، و ديال les dénominateurs؟"),
        ("Une différence toujours positive : la courbe est au-dessus sur tout ℝ, sans point commun.",
         "فرق ديما positif: la courbe الفوق على R كاملة، بلا حتى نقطة مشتركة.")],
       [("3 : f(x) − 2x = 3/(√(x² + 3) + x) > 0 pour tout x ∈ ℝ", "الفرق ديما positif"),
        ("donc (C) est strictement au-dessus de (Δ) sur ℝ", "au-dessus de delta"),
        ("f(x) = 3/(√(x² + 3) − x) > 0 : (C) est au-dessus de l'axe des abscisses sur ℝ", "l'axe des abscisses")],
       "السؤال trois. الفرق ديما positif: trois positif، و le dénominateur positif. إذن la courbe au-dessus de delta على R كاملة. و f de x حتى هي positif: إذن la courbe au-dessus de l'axe des abscisses.",
       "ex_d9_3", "fa_d9_3", 0.5)

Q4 = Q("4", "Montrer que pour tout x ∈ ℝ : f′(x) = f(x)/√(x² + 3), puis en déduire que f est strictement croissante sur ℝ.",
       "السؤال quatre: بين بلي f prime de x égale f de x، sur، racine de x carré plus trois. ومن بعد استنتج بلي f strictement croissante على R.",
       phrase("x² + 3 > 0, donc f est dérivable sur ℝ et f′(x) = 1 + 2x/(2√(x² + 3)) = 1 + x/√(x² + 3) = (√(x² + 3) + x)/√(x² + 3) = f(x)/√(x² + 3). Comme f(x) > 0 (question 3) et √(x² + 3) > 0, f′(x) > 0 : f est strictement croissante sur ℝ."),
       ["(√u)′ = u′/(2√u)", "u = x² + 3 > 0", "1 + x/√(x² + 3)", "même dénominateur", "f(x) > 0", "√(x² + 3) > 0",
        "f′(x) > 0", "strictement croissante"],
       ["(√u)′ = 1/(2√u)", "f′(x) = 1 + 2x", "croissante car f(x) > 0"],
       [("Dérive √(x² + 3) avec (√u)′ = u′/(2√u), u = x² + 3 > 0 sur ℝ.",
         "derive racine de x carré plus trois ب la formule: u prime، sur، deux racine de u، مع u égale x carré plus trois."),
        ("Mets 1 + x/√(x² + 3) au même dénominateur : le numérateur est √(x² + 3) + x = f(x). Son signe est connu (question 3).",
         "حط un plus x sur racine على نفس le dénominateur: الفوق هو racine de x carré plus trois plus x، يعني f de x. le signe ديالو عرفناه فالسؤال trois.")],
       [("4 : f est dérivable sur ℝ (x² + 3 > 0) et f′(x) = 1 + 2x/(2√(x² + 3))", "la dérivée ديال la racine"),
        ("= (√(x² + 3) + x)/√(x² + 3) = f(x)/√(x² + 3)", "f de x، sur"),
        ("f(x) > 0 et √(x² + 3) > 0, donc f′(x) > 0 : f est strictement croissante sur ℝ", "strictement croissante")],
       "السؤال quatre. x carré plus trois positif، إذن f dérivable. la dérivée ديال la racine: u prime، sur، deux racine de u، يعني x sur racine de x carré plus trois. f prime de x égale un plus هادشي. على نفس le dénominateur، الفوق هو racine plus x، يعني f de x. إذن f prime de x égale f de x، sur، racine de x carré plus trois. f de x positif و la racine positif: f prime positif، و f strictement croissante.",
       "ex_d9_4", "fa_d9_4", 0.5)

Q5 = Q("5", "Écrire l'équation de la tangente (T) à (C) au point A d'abscisse 1.",
       "السؤال cinq: كتب l'équation ديال la tangente T ف النقطة A، اللي l'abscisse ديالها un.",
       phrase("f(1) = 1 + √4 = 3 ; f′(1) = f(1)/√4 = 3/2 ; (T) : y = f′(1)(x − 1) + f(1) = (3/2)(x − 1) + 3, soit (T) : y = (3/2)x + 3/2."),
       ["f(1) = 1 + √4", "f′(1) = f(1)/√4", "y = f′(1)(x − 1) + f(1)", "(3/2)(x − 1) + 3", "(T) : y =", "A(1 ; 3)", "donc"],
       ["(T) : y = (3/2)x + 3", "f′(1) = 1/2", "y = f(1)(x − 1) + f′(1)"],
       [("Calcule f(1) et f′(1) avec l'écriture f′(x) = f(x)/√(x² + 3) de la question 4.",
         "حسب f de un، و f prime de un، بالكتابة ديال السؤال quatre."),
        ("Puis (T) : y = f′(1)(x − 1) + f(1), et développe.",
         "ومن بعد: y égale f prime de un، fois x moins un، plus f de un. ودير le développement.")],
       [("5 : f(1) = 1 + √4 = 3 et f′(1) = 3/√4 = 3/2", "f de un égale un plus racine de quatre"),
        ("(T) : y = (3/2)(x − 1) + 3", "la formule"),
        ("donc (T) : y = (3/2)x + 3/2", "trois demis x، plus trois demis")],
       "السؤال cinq. f de un égale un plus racine de quatre، يعني trois. f prime de un égale trois sur deux. la formule: y égale trois demis، fois x moins un، plus trois. إذن la tangente: y égale trois demis x، plus trois demis.",
       "ex_d9_5", "fa_d9_5", 0.5)

Q6 = Q("6", "Vérifier que pour tout x ∈ ℝ : (x² + 3) − ((x + 3)/2)² = 3(x − 1)²/4. En déduire la position relative de (C) et de (T) (on distinguera x < −3 et x ≥ −3).",
       "السؤال six: تحقق بلي x carré plus trois، moins، x plus trois sur deux au carré، égale trois، x moins un au carré، sur quatre. ومن بعد استنتج la position relative ديال la courbe و la tangente T. فرق بين x صغر من moins trois، و x كبر من moins trois.",
       phrase("(x² + 3) − (x² + 6x + 9)/4 = (3x² − 6x + 3)/4 = 3(x − 1)²/4. f(x) − ((3/2)x + 3/2) = √(x² + 3) − (x + 3)/2. Si x < −3 : (x + 3)/2 < 0 < √(x² + 3), la différence est > 0. Si x ≥ −3 : les deux nombres sont positifs, donc la différence a le signe de (x² + 3) − ((x + 3)/2)² = 3(x − 1)²/4 ≥ 0, nulle seulement en x = 1. Donc (C) est au-dessus de (T) sur ℝ, et (C) et (T) n'ont que le point A(1 ; 3) en commun."),
       ["f(x) − y = √(x² + 3) − (x + 3)/2", "si x < −3", "si x ≥ −3", "deux nombres positifs", "comparer leurs carrés",
        "3(x − 1)²/4 ≥ 0", "nulle seulement en x = 1", "(C) au-dessus de (T)", "seul point commun A(1 ; 3)", "donc"],
       ["(C) strictement au-dessus de (T) sur ℝ", "(C) traverse (T) en A", "√a − b a le signe de a − b"],
       [("f(x) − ((3/2)x + 3/2) = √(x² + 3) − (x + 3)/2. Si (x + 3)/2 est négatif, le signe est évident.",
         "الفرق هو racine de x carré plus trois، moins، x plus trois sur deux. يلا x plus trois sur deux négatif، le signe واضح."),
        ("Si a ≥ 0 et b ≥ 0, a − b a le signe de a² − b² (car a − b = (a² − b²)/(a + b)). Ici a² − b² = 3(x − 1)²/4 : un carré, nul en 1.",
         "يلا a و b positifs، a moins b عندو le signe ديال a carré moins b carré. هنا كيعطي trois، x moins un au carré، sur quatre: carré، كيساوي zéro غير ف un.")],
       [("6 : (x² + 3) − (x² + 6x + 9)/4 = (3x² − 6x + 3)/4 = 3(x − 1)²/4", "trois، x moins un au carré"),
        ("f(x) − ((3/2)x + 3/2) = √(x² + 3) − (x + 3)/2", "الفرق"),
        ("si x < −3 : (x + 3)/2 < 0 < √(x² + 3), la différence est > 0", "قبل moins trois"),
        ("si x ≥ −3 : deux nombres positifs, la différence a le signe de 3(x − 1)²/4 ≥ 0, nulle seulement en 1", "deux nombres positifs"),
        ("donc (C) est au-dessus de (T) sur ℝ, avec un seul point commun A(1 ; 3)", "au-dessus de la tangente")],
       "السؤال six. x carré plus trois، moins، x carré plus six x plus neuf sur quatre، كتعطي trois x carré moins six x plus trois، sur quatre، يعني trois، x moins un au carré، sur quatre. الفرق بين la courbe و la tangente هو racine de x carré plus trois، moins، x plus trois sur deux. قبل moins trois، الجزء الثاني négatif، إذن الفرق positif. من بعد moins trois، deux nombres positifs: كنقارنو les carrés، والفرق ديال les carrés هو trois، x moins un au carré، sur quatre، positif، و zéro غير ف un. إذن la courbe au-dessus de la tangente على R، و النقطة المشتركة الوحيدة هي A.",
       "ex_d9_6", "fa_d9_6", 1)

Q7 = Q("7", "Montrer que pour tout x ∈ [1 ; +∞[ : 0 < f(x) − 2x ≤ 1. Interpréter ce résultat pour les courbes.",
       "السؤال sept: بين بلي لكل x من un حتى plus l'infini: zéro صغر من f de x moins deux x، و هادا صغر ولا يساوي un. فسر هاد النتيجة.",
       phrase("Pour x ≥ 1 : √(x² + 3) ≥ √4 = 2 et x ≥ 1, donc √(x² + 3) + x ≥ 3 > 0 ; ainsi 0 < 3/(√(x² + 3) + x) ≤ 3/3 = 1, c'est-à-dire 0 < f(x) − 2x ≤ 1 (égalité en x = 1). Sur [1 ; +∞[, (C) est au-dessus de (Δ) et l'écart vertical entre (C) et (Δ) ne dépasse pas 1."),
       ["x ≥ 1", "√(x² + 3) ≥ 2", "√(x² + 3) + x ≥ 3", "minorer le dénominateur", "1/a ≤ 1/3", "f(x) − 2x = 3/(√(x² + 3) + x)",
        "égalité en x = 1", "l'écart vertical", "ne dépasse pas 1"],
       ["0 < f(x) − 2x < 1", "√(x² + 3) ≥ 3", "majorer le dénominateur"],
       [("Pars de l'écriture de la question 2 : f(x) − 2x = 3/(√(x² + 3) + x). Pour x ≥ 1, minore le dénominateur.",
         "بدا من الكتابة ديال السؤال deux. لكل x كبر من un، صغر le dénominateur، يعني لقا ليه minorant."),
        ("Un dénominateur plus grand donne une fraction plus petite : 3/(√(x² + 3) + x) ≤ 3/3. Attention, en x = 1 il y a égalité : ≤, pas <.",
         "dénominateur كبير كيعطي fraction صغيرة. رد البال: ف x égale un كاين égalité، إذن inférieur ou égal، ماشي strictement.")],
       [("7 : x ≥ 1 : √(x² + 3) ≥ 2 et x ≥ 1, donc √(x² + 3) + x ≥ 3", "le dénominateur كبر من trois"),
        ("0 < 3/(√(x² + 3) + x) ≤ 3/3 = 1", "inférieur ou égal à un"),
        ("donc 0 < f(x) − 2x ≤ 1 (égalité en x = 1)", "égalité ف un"),
        ("sur [1 ; +∞[, (C) est au-dessus de (Δ), à une distance verticale au plus 1", "au plus un")],
       "السؤال sept. لكل x كبر من un: racine de x carré plus trois كبر من deux، و x كبر من un، إذن le dénominateur كبر من trois. كنقلبو: الفرق صغر ولا يساوي trois sur trois، يعني inférieur ou égal à un، و égalité ف un. وهو positif. التفسير: على هاد l'intervalle، la courbe فوق delta، والمسافة العمودية بيناتهم au plus un.",
       "ex_d9_7", "fa_d9_7", 0.5)

SIM1 = sim("ex_d9_1", "Question 1 : une asymptote horizontale",
           "lim f(x) = b en l'infini : la droite y = b est asymptote horizontale.",
           D + "branches.html?vue=horizontale", "Un point M part vers la droite sur la courbe de 1/(x − 2) + 1",
           "شوف هاد l'exemple ديال الدرس: la courbe ديال un sur x moins deux، plus un، و la droite y égale un. النقطة M كتمشي لليمين. l'écart بين la courbe و la droite كيصغر. la limite égale un، إذن la droite y égale un، asymptote horizontale. فالتمرين ديالك: ف moins l'infini، بعد la quantité conjuguée، f de x égale trois sur un nombre كيكبر بلا حد، إذن la limite zéro، و l'asymptote هي y égale zéro.",
           [("f(x) = 3/(√(x² + 3) − x) → 0 en −∞", "فالتمرين ديالك"), ("y = 0 asymptote horizontale au voisinage de −∞", "و l'asymptote هي y égale zéro")],
           [jusqua("شوف هاد l'exemple", "droite_tracee"), jusqua("النقطة M كتمشي", "m_part"), jusqua("كيذوب", "ecart_fond"),
            jusqua("la limite égale un", "limite_ecrite"), montre("فالتمرين ديالك", "centre:0"), montre("و l'asymptote هي y égale zéro", "centre:1")])

SIM2 = sim("ex_d9_2", "Question 2 : la différence tend vers 0",
           "f(x) − (ax + b) → 0 en +∞ : asymptote oblique y = ax + b.",
           D + "calculs.html?vue=bi7", "La méthode écrite au tableau sur (x² − 2x + 2)/(x − 1)",
           "نشوفو la méthode: f de x égale x moins un، plus un sur x moins un. الفرق: f de x moins، x moins un، égale un sur x moins un. la limite ديالو ف plus l'infini égale zéro: asymptote oblique. limite وحدة كافية. فالتمرين ديالك: الفرق هو racine de x carré plus trois moins x، و ب la quantité conjuguée كيولي trois sur racine plus x.",
           [("f(x) − 2x = 3/(√(x² + 3) + x) → 0", "فالتمرين ديالك")],
           [jusqua("نشوفو la méthode", "enonce"), jusqua("الفرق", "difference"), jusqua("la limite ديالو", "limite"),
            jusqua("asymptote oblique", "conclusion"), jusqua("limite وحدة كافية", "remarque"), montre("فالتمرين ديالك", "centre:0")])

SIM3 = sim("ex_d9_3", "Question 3 : une différence toujours positive",
           "f(x) − y > 0 pour tout x : la courbe est au-dessus partout.",
           D + "position.html?vue=ecart", "Un segment entre (Δ) et la courbe de 2x + 1 + 1/x",
           "شوف l'exemple: الفرق un sur x. ف x égale un، القطعة خضرا: la courbe الفوق. ف x égale moins un، القطعة حمرا: la courbe التحت. le tableau كيعطي la position. فالتمرين ديالك ما كاينش أحمر: الفرق trois sur un nombre positif، ديما positif، إذن la courbe ديما فوق delta.",
           [("3/(√(x² + 3) + x) > 0 : (C) au-dessus de (Δ) sur ℝ", "فالتمرين ديالك")],
           [jusqua("شوف l'exemple", "droite_tracee"), jusqua("القطعة خضرا", "ecart_positif"), jusqua("القطعة حمرا", "ecart_negatif"),
            jusqua("le tableau", "tableau_rempli"), montre("فالتمرين ديالك", "centre:0")])

SIM4 = sim("ex_d9_4", "Question 4 : f′ positive, f monte",
           "f′ > 0 sur un intervalle : f y est strictement croissante.",
           D + "variations.html?vue=glisse", "La tangente glisse sur la courbe de x³ − 3x",
           "شوف النقطة P على la courbe ديال x puissance trois moins trois x. ملي la tangente مايلة للفوق، f prime positif و la courbe طالعة. ملي مايلة للتحت، f prime négatif و la courbe هابطة. le tableau كيتعمر بهاد les signes. فالتمرين ديالك: f prime égale f de x sur la racine، والجوج positifs، إذن f prime ديما positif، و f strictement croissante على R.",
           [("f′(x) = f(x)/√(x² + 3) > 0", "فالتمرين ديالك")],
           [jusqua("شوف النقطة P", "courbe_tracee"), jusqua("ملي la tangente مايلة للفوق", "monte"), jusqua("ملي مايلة للتحت", "descend"),
            jusqua("le tableau كيتعمر", "tableau_complet"), montre("فالتمرين ديالك", "centre:0")])

SIM5 = sim("ex_d9_5", "Question 5 : l'équation de la tangente",
           "(T) : y = f′(a)(x − a) + f(a).",
           D + "secante.html?vue=equation", "La tangente en un point A de la courbe de x + 1/x",
           "شوف la courbe، والنقطة A اللي فيها la tangente. la pente ديال la tangente هي f prime de a. la formule: y égale f prime de a، fois x moins a، plus f de a. قريب من A، la courbe كتقرب بزاف من la tangente ديالها. فالتمرين ديالك: a égale un، f de un égale trois، و f prime de un égale trois demis.",
           [("(T) : y = (3/2)(x − 1) + 3 = (3/2)x + 3/2", "فالتمرين ديالك")],
           [jusqua("شوف la courbe", "point_contact"), jusqua("la pente ديال la tangente", "pente_tangente"),
            jusqua("la formule", "equation_generale"), jusqua("قريب من A", "se_confond"), montre("فالتمرين ديالك", "centre:0")])

SIM6 = sim("ex_d9_6", "Question 6 : la courbe au-dessus de sa tangente",
           "Pour comparer deux nombres positifs, on compare leurs carrés.",
           D + "concavite.html?vue=roule", "La tangente roule sur la courbe de x³ − 3x",
           "شوف la tangente كتمشي على la courbe. قبل zéro، la courbe تحت la tangente. ف zéro كتقطعها. من بعد zéro، la courbe فوق la tangente ديالها. فالتمرين ديالك la courbe فوق la tangente T. ولكن ما غاديش نستعملو f seconde: كنقارنو deux nombres positifs ب les carrés ديالهم. والفرق ديال les carrés هو trois، x moins un au carré، sur quatre، zéro غير ف un.",
           [("√(x² + 3) − (x + 3)/2 : signe de 3(x − 1)²/4 si x ≥ −3", "ب les carrés ديالهم"), ("(C) au-dessus de (T), contact seulement en A(1 ; 3)", "فالتمرين ديالك")],
           [jusqua("شوف la tangente", "courbe_sous_tangente"), jusqua("ف zéro كتقطعها", "tangente_traverse"),
            jusqua("من بعد zéro", "courbe_au_dessus"), montre("فالتمرين ديالك", "centre:1"), montre("ب les carrés ديالهم", "centre:0")])

SIM7 = sim("ex_d9_7", "Question 7 : minorer le dénominateur",
           "Un dénominateur plus grand donne une fraction plus petite.",
           "/media/simulations/maths/suites-tableau/calculs.html?vue=c5", "La méthode « minorer le dénominateur » écrite au tableau",
           "شوف la méthode فهاد l'exemple ديال les suites: une fraction، و le dénominateur ديالها كبر من cinq. إذن un sur le dénominateur صغر من un sur cinq. هادي هي: minorer le dénominateur باش نصغرو la fraction. فالتمرين ديالك: لكل x كبر من un، le dénominateur كبر من trois، إذن الفرق صغر ولا يساوي un.",
           [("√(x² + 3) + x ≥ 3 ⇒ 3/(√(x² + 3) + x) ≤ 1", "فالتمرين ديالك")],
           [jusqua("شوف la méthode", "enonce"), jusqua("le dénominateur ديالها كبر", "methode1"),
            jusqua("صغر من un sur cinq", "minorer"), montre("فالتمرين ديالك", "centre:0")])

FA1 = qcm("fa_d9_1", "Plus facile : la quantité conjuguée", "نتمرنو: شنو كيعطي le produit ديال la racine مع la quantité conjuguée؟",
          "(√(x² + 3) + x)(√(x² + 3) − x) = …", ["3", "2x² + 3", "x² + 3 − x"], 0, [
              ("برافو! a carré moins b carré: x carré plus trois moins x carré، égale trois.", "Juste : (a + b)(a − b) = a² − b² = x² + 3 − x² = 3."),
              (("ما تقلقش. a carré moins b carré، ماشي a carré plus b carré. عاود اختار.", "C'est a² − b², pas a² + b². Réessaie."),
               ("الجواب: trois.", "Réponse : 3.")),
              (("قريب! ولكن x خاصو يتربع: a carré moins b carré. عاود اختار.", "b = x doit être élevé au carré. Réessaie."),
               ("الجواب: trois.", "Réponse : 3."))],
          "racine plus x، fois، racine moins x، égale ?")

FA2 = vrai_faux("fa_d9_2", "Plus facile : vrai ou faux", "f(x) − 2x = √(x² + 3) − x.", "سؤال ساهل: صحيح ولا غالط؟", [
    ("√(x² + 3) + x est strictement positif pour tout réel x.", True, "√(x² + 3) > |x| ≥ −x."),
    ("lim [f(x) − 2x] = 0 en +∞ montre que y = 2x est asymptote oblique au voisinage de +∞.", True, "C'est la définition de l'asymptote oblique."),
    ("(Δ) : y = 2x est aussi asymptote oblique au voisinage de −∞.", False, "En −∞, f(x) → 0 : c'est y = 0 qui est asymptote.")])

FA3 = qcm("fa_d9_3", "Plus facile : le signe de la différence", "سؤال ساهل على le signe.",
          "Pour tout x, f(x) − 2x = 3/(√(x² + 3) + x) avec √(x² + 3) + x > 0. Donc (C) est…", ["au-dessus de (Δ) sur ℝ", "en dessous de (Δ) sur ℝ", "au-dessus seulement pour x > 0"], 0, [
              ("برافو! fraction ديال deux nombres positifs، الفرق positif ديما.", "Juste : la différence est positive pour tout x."),
              (("ما تقلقش. trois positif و le dénominateur positif: le signe ديال الفرق؟ عاود اختار.", "3 > 0 et le dénominateur > 0 : quel signe ? Réessaie."),
               ("الجواب: au-dessus sur R.", "Réponse : au-dessus de (Δ) sur ℝ.")),
              (("قريب! ولكن le dénominateur positif حتى ف x négatif. عاود اختار.", "Le dénominateur est positif même pour x < 0. Réessaie."),
               ("الجواب: au-dessus sur R كاملة.", "Réponse : au-dessus de (Δ) sur ℝ."))],
          "la différence est positive pour tout x. Donc la courbe est ?")

FA4 = qcm("fa_d9_4", "Plus facile : dériver une racine", "سؤال ساهل: la dérivée ديال la racine.",
          "La dérivée de √(x² + 3) est…", ["x/√(x² + 3)", "1/(2√(x² + 3))", "2x/√(x² + 3)"], 0, [
              ("برافو! u prime، deux x، sur deux racine de u: x sur racine.", "Juste : 2x/(2√(x² + 3)) = x/√(x² + 3)."),
              (("ما تقلقش. نسيتي u prime فالفوق. عاود اختار.", "Tu as oublié u′ = 2x en haut. Réessaie."),
               ("الجواب: x sur racine de x carré plus trois.", "Réponse : x/√(x² + 3).")),
              (("قريب! ولكن نسيتي deux فالتحت. عاود اختار.", "Tu as oublié le 2 du bas : (√u)′ = u′/(2√u). Réessaie."),
               ("الجواب: x sur racine.", "Réponse : x/√(x² + 3)."))],
          "la dérivée de racine de x carré plus trois est ?")

FA5 = qcm("fa_d9_5", "Plus facile : la tangente en 1", "سؤال ساهل على la tangente.",
          "f(1) = 3 et f′(1) = 3/2. La tangente en A(1 ; 3) est…", ["y = (3/2)x + 3/2", "y = (3/2)x + 3", "y = 3x + 3/2"], 0, [
              ("برافو! trois demis، fois x moins un، plus trois: trois demis x plus trois demis.", "Juste : (3/2)(x − 1) + 3 = (3/2)x + 3/2."),
              (("ما تقلقش. نسيتي moins un ف x moins un. عاود اختار.", "Tu as oublié le « − 1 » de (x − 1). Réessaie."),
               ("الجواب: y égale trois demis x plus trois demis.", "Réponse : y = (3/2)x + 3/2.")),
              (("قريب! ولكن بدلتي f de un و f prime de un. la pente هي f prime. عاود اختار.", "La pente est f′(1), pas f(1). Réessaie."),
               ("الجواب: y égale trois demis x plus trois demis.", "Réponse : y = (3/2)x + 3/2."))],
          "la tangente en A est ?")

FA6 = vrai_faux("fa_d9_6", "Plus facile : comparer avec les carrés", "a et b sont deux nombres positifs.", "سؤال ساهل: صحيح ولا غالط؟", [
    ("Si a ≥ 0 et b ≥ 0, alors a − b a le même signe que a² − b².", True, "a − b = (a² − b²)/(a + b), et a + b > 0 (sauf a = b = 0)."),
    ("Si b < 0, alors √(x² + 3) − b est positif.", True, "Une racine moins un négatif : une somme de positifs."),
    ("3(x − 1)²/4 ≥ 0 veut dire que (C) coupe (T) en deux points.", False, "Le carré est nul seulement en x = 1 : un seul point commun, A.")])

FA7 = qcm("fa_d9_7", "Plus facile : grand dénominateur, petite fraction", "سؤال ساهل: minorer le dénominateur.",
          "Si D ≥ 3, alors 3/D est…", ["≤ 1", "≥ 1", "≤ 3"], 0, [
              ("برافو! dénominateur كبر من trois، la fraction صغر من trois sur trois، يعني un.", "Juste : D ≥ 3 ⇒ 3/D ≤ 3/3 = 1."),
              (("ما تقلقش. ملي le dénominateur كيكبر، la fraction كتصغر. عاود اختار.", "Quand le dénominateur grandit, la fraction diminue. Réessaie."),
               ("الجواب: inférieur ou égal à un.", "Réponse : 3/D ≤ 1.")),
              (("قريب! صحيح، ولكن ماشي أحسن جواب: trois sur trois égale un. عاود اختار.", "Vrai mais pas le meilleur : 3/3 = 1. Réessaie."),
               ("الجواب: inférieur ou égal à un.", "Réponse : 3/D ≤ 1."))],
          "si D est plus grand que trois، trois sur D est ?")

EX = {
    "id": ID, "type": "exercice", "version": 1, "status": "published",
    "matiere": "mathematiques", "chapitre": "derivation_etude_fonctions", "cours": "math_ch2_derivation_etude_fonctions",
    "titre": "Une courbe, deux asymptotes et une tangente : positions et encadrement", "niveau": "difficile", "duree_min": 45, "origine": ORIGINE,
    "competences": ["Limite par la quantité conjuguée ; asymptote horizontale", "Asymptote oblique d'une fonction avec racine",
                    "Position relative par le signe d'une différence", "Dérivée d'une racine ; sens de variation",
                    "Tangente ; position par rapport à la tangente (carrés de deux positifs)", "Encadrer f(x) − (ax + b)"],
    "enonce": {
        "intro": "On considère la fonction f définie sur ℝ par f(x) = x + √(x² + 3), (C) sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗), (Δ) la droite d'équation y = 2x et (T) la tangente à (C) au point A d'abscisse 1.",
        "intro_dit": "دابا نقراو l'énoncé. f معرفة على R: f de x égale x plus racine de x carré plus trois. C هي la courbe ديالها، delta هي la droite y égale deux x، و T هي la tangente ف النقطة A اللي l'abscisse ديالها un.",
        "figures": [figure("C", "x+sqrt(x^2+3)", "1.5*x+1.5", (1, 3), "Allure de (C), de (Δ) et de (T)")],
        "donnees": ["f(x) = x + √(x² + 3), x ∈ ℝ", "(Δ) : y = 2x", "(T) : tangente à (C) au point A d'abscisse 1"],
        "questions": [Q1, Q2, Q3, Q4, Q5, Q6, Q7]},
    "explication": deck("explication", "Explication animée", [SIM1, SIM2, SIM3, SIM4, SIM5, SIM6, SIM7]),
    "facile": deck("facile", "Plus facile, pour s'entraîner", [FA1, FA2, FA3, FA4, FA5, FA6, FA7]),
    "similaire": {"id": ID + "_b", "titre": "Même exercice, autres données", "enonce": {
        "intro": "On considère la fonction g définie sur ℝ par g(x) = x + √(x² + 8), (C′) sa courbe, (Δ) la droite d'équation y = 2x et (T′) la tangente à (C′) au point A d'abscisse 1.",
        "intro_dit": "نفس التمرين، بدالة أخرى: g de x égale x plus racine de x carré plus huit.",
        "figures": [figure("C′", "x+sqrt(x^2+8)", "4/3*x+8/3", (1, 4), "Allure de (C′), de (Δ) et de (T′)", nom_t="T′")],
        "donnees": ["g(x) = x + √(x² + 8), x ∈ ℝ", "(Δ) : y = 2x", "(T′) : tangente à (C′) au point A d'abscisse 1"],
        "questions": [
            QS("1", "Vérifier que g(x) = 8/(√(x² + 8) − x), puis calculer lim g(x) quand x → −∞ et interpréter.",
               phrase("√(x² + 8) − x > 0 ; g(x) = (x² + 8 − x²)/(√(x² + 8) − x) = 8/(√(x² + 8) − x) → 0 en −∞ : la droite d'équation y = 0 est asymptote horizontale à (C′) au voisinage de −∞."),
               ["quantité conjuguée", "lim g(x) = 0", "y = 0"], ["asymptote verticale"],
               [("1 : g(x) = 8/(√(x² + 8) − x), lim g(x) = 0 en −∞", "la limite égale zéro"),
                ("y = 0 est asymptote horizontale à (C′) au voisinage de −∞", "asymptote horizontale")],
               "ب la quantité conjuguée، g de x égale huit sur racine moins x، و la limite égale zéro ف moins l'infini: asymptote horizontale، y égale zéro.", 0.75),
            QS("2", "Montrer que g(x) − 2x = 8/(√(x² + 8) + x), puis que (Δ) est asymptote oblique à (C′) au voisinage de +∞.",
               phrase("g(x) − 2x = √(x² + 8) − x = 8/(√(x² + 8) + x) → 0 en +∞ : (Δ) : y = 2x est asymptote oblique à (C′) au voisinage de +∞."),
               ["√(x² + 8) + x > 0", "lim [g(x) − 2x] = 0"], ["y = x"],
               [("2 : g(x) − 2x = 8/(√(x² + 8) + x) → 0 en +∞", "كيمشي ل zéro"),
                ("(Δ) : y = 2x asymptote oblique au voisinage de +∞", "asymptote oblique")],
               "الفرق huit sur racine plus x، كيمشي ل zéro ف plus l'infini: delta asymptote oblique.", 0.75),
            QS("3", "Étudier la position relative de (C′) et de (Δ), puis de (C′) et de l'axe des abscisses.",
               phrase("g(x) − 2x > 0 et g(x) > 0 pour tout x : (C′) est au-dessus de (Δ) et au-dessus de l'axe des abscisses sur ℝ."),
               ["g(x) − 2x > 0", "g(x) > 0"], ["(C′) coupe (Δ)"],
               [("3 : g(x) − 2x > 0 et g(x) > 0 : (C′) au-dessus de (Δ) et de l'axe des abscisses", "au-dessus")],
               "الفرق positif و g positif: la courbe au-dessus de delta، و au-dessus de l'axe des abscisses.", 0.5),
            QS("4", "Montrer que g′(x) = g(x)/√(x² + 8) et en déduire que g est strictement croissante sur ℝ.",
               phrase("g′(x) = 1 + x/√(x² + 8) = (√(x² + 8) + x)/√(x² + 8) = g(x)/√(x² + 8) > 0 : g est strictement croissante sur ℝ."),
               ["(√u)′ = u′/(2√u)", "g(x) > 0"], ["g′(x) = 1 + 2x"],
               [("4 : g′(x) = 1 + x/√(x² + 8) = g(x)/√(x² + 8) > 0", "g prime de x"),
                ("g est strictement croissante sur ℝ", "strictement croissante")],
               "g prime de x égale g de x sur la racine، positif: g strictement croissante.", 0.5),
            QS("5", "Écrire l'équation de la tangente (T′) à (C′) au point d'abscisse 1.",
               phrase("g(1) = 1 + 3 = 4 ; g′(1) = 4/3 ; (T′) : y = (4/3)(x − 1) + 4 = (4/3)x + 8/3."),
               ["g(1) = 4", "g′(1) = 4/3"], ["y = (4/3)x + 4"],
               [("5 : g(1) = 4, g′(1) = 4/3 ; (T′) : y = (4/3)x + 8/3", "quatre tiers x")],
               "g de un égale quatre، g prime de un égale quatre tiers: y égale quatre tiers x، plus huit tiers.", 0.5),
            QS("6", "Vérifier que (x² + 8) − ((x + 8)/3)² = 8(x − 1)²/9, puis étudier la position relative de (C′) et de (T′).",
               phrase("(x² + 8) − (x² + 16x + 64)/9 = (8x² − 16x + 8)/9 = 8(x − 1)²/9 ; g(x) − ((4/3)x + 8/3) = √(x² + 8) − (x + 8)/3 : > 0 si x < −8, et du signe de 8(x − 1)²/9 ≥ 0 si x ≥ −8. Donc (C′) est au-dessus de (T′) sur ℝ, avec un seul point commun A(1 ; 4)."),
               ["si x < −8", "si x ≥ −8", "8(x − 1)²/9 ≥ 0"], ["(C′) traverse (T′)"],
               [("6 : (x² + 8) − ((x + 8)/3)² = 8(x − 1)²/9", "huit، x moins un au carré"),
                ("(C′) au-dessus de (T′) sur ℝ, seul point commun A(1 ; 4)", "au-dessus de la tangente")],
               "الفرق ديال les carrés هو huit، x moins un au carré، sur neuf. la courbe au-dessus de la tangente، و A هي النقطة المشتركة الوحيدة.", 1),
            QS("7", "Montrer que pour tout x ∈ [1 ; +∞[ : 0 < g(x) − 2x ≤ 2.",
               phrase("x ≥ 1 : √(x² + 8) ≥ 3 et x ≥ 1, donc √(x² + 8) + x ≥ 4 ; 0 < 8/(√(x² + 8) + x) ≤ 8/4 = 2 : 0 < g(x) − 2x ≤ 2 (égalité en x = 1)."),
               ["√(x² + 8) + x ≥ 4", "8/4 = 2"], ["0 < g(x) − 2x < 2"],
               [("7 : x ≥ 1 : √(x² + 8) + x ≥ 4, donc 0 < g(x) − 2x ≤ 2", "inférieur ou égal à deux")],
               "لكل x كبر من un، le dénominateur كبر من quatre، إذن الفرق inférieur ou égal à deux، و positif.", 0.5)]}}
}

if __name__ == "__main__":
    ecrire(EX)
