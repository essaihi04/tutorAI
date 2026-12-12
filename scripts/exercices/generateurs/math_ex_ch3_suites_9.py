# Exercice de maths, ch. 3 (suites numériques), niveau DIFFICILE (« Supérieur » : au-dessus du national, même forme) :
# uₙ₊₁ = f(uₙ) jusqu'à la limite (compétence K7) avec f(x) = (x² + 4)/(2x) : il faut d'abord ÉTUDIER f (elle n'est pas
# croissante sur tout ]0 ; +∞[, seulement sur [2 ; +∞[), la suite DÉCROÎT vers 2, la limite écarte −2, puis une vitesse
# de convergence : uₙ₊₁ − 2 = (uₙ − 2)²/(2uₙ) ≤ (1/2)(uₙ − 2) et 0 < uₙ − 2 ≤ 3(1/2)ⁿ.
# Sources comparées (lecture seule, rien de copié) :
#  - carte_national.json, K7 : formulations 2026 N, 2025 N, 2025 R (« Vérifier que uₙ₊₁ = 3 − 4/(2 + uₙ) ») ; pièges
#    (continuité de f en ℓ et ℓ ∈ I avant f(ℓ) = ℓ ; écarter l'autre solution) ; attendus 2026 N.
#  - nationaux modèles : 2026 R (0 ≤ uₙ ≤ ln 2, DÉcroissante, limite) ; 2025 N fin (1 < uₙ, décroissante, convergente,
#    limite) ; 2020 N 3-a (« au plus les 2/5 du précédent ») et 2025 R (0 < 2 − uₙ ≤ (1/2)(2/7)ⁿ) pour la question 6.
#  - cours : escalier.html (zone sous la droite, choix de ℓ), gendarmes.html (inégalités recollées), variations.html.
# Plus difficile que le national : f non monotone sur son domaine (le bon intervalle est à trouver), aucune borne donnée
# d'avance pour la monotonie, et une majoration de uₙ − 2 qui redonne la limite.
# Données propres à Moalim : f(x) = (x² + 4)/(2x), u₀ = 5, u₁ = 2,9, ℓ = 2.
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _commun import *  # noqa

S = "/media/simulations/maths/suites-tableau/"
D = "/media/simulations/maths/derivation-tableau/"
ID = "math_ex_ch3_suites_9"


def Q(qid, texte, dit, reponse, cl_aides, cl_pieges, aides, lignes, parole, ex, fa, points):
    return {"id": qid, "texte": texte, "texte_dit": dit, "reponse": reponse,
            "clavier": {"aides": cl_aides, "pieges": cl_pieges}, "aides": [aide(*a) for a in aides],
            "correction": correction(lignes, parole), "explication": ex, "facile": fa, "points": points}


def QS(qid, texte, reponse, cl_aides, cl_pieges, lignes, parole, points):
    return {"id": qid, "texte": texte, "reponse": reponse, "clavier": {"aides": cl_aides, "pieges": cl_pieges},
            "correction": correction(lignes, parole), "points": points}


def figure(c, u0, nom, m):
    """La courbe de (x² + c)/(2x), la droite y = x et l'escalier qui descend depuis u₀ (trois marches)."""
    f = lambda v: (v * v + c) / (2 * v)
    u = [float(u0)]
    for _ in range(3):
        u.append(f(u[-1]))
    pts = [[round(u[0], 3), 0]]
    for k in range(3):
        pts += [[round(u[k], 3), round(u[k + 1], 3)], [round(u[k + 1], 3), round(u[k + 1], 3)]]
    el = [{"f": "courbe", "expr": f"(x^2+{c})/(2*x)", "de": 0.6, "a": m, "couleur": "cyan", "texte": f"(C_{nom})", "texte_x": 0.9, "pos": "ne"},
          {"f": "courbe", "expr": "x", "de": 0, "a": m, "couleur": "blanc", "texte": "(Δ) : y = x", "texte_x": m - 0.4, "pos": "se"},
          {"f": "ligne", "pts": pts, "couleur": "jaune"}]
    for k in range(3):
        if k:
            el.append({"f": "ligne", "pts": [[round(u[k], 3), round(u[k], 3)], [round(u[k], 3), 0]], "trait": "pointille", "couleur": "faible"})
        el.append({"f": "point", "at": [round(u[k], 3), 0], "couleur": "orange", "t": "u" + "₀₁₂"[k], "pos": "s"})
    return {"type": "courbe", "titre": f"La courbe de {nom}, la droite y = x et les premiers termes",
            "axes": {"x": {"min": 0, "max": m, "nom": "x", "graduations": list(range(1, int(m) + 1))},
                     "y": {"min": 0, "max": m, "nom": "y", "graduations": list(range(1, int(m) + 1))}},
            "legende": "Les termes u₀, u₁, u₂ placés sur l'axe des abscisses : l'escalier descend (conjecture à démontrer).",
            "ratio": 0.8, "elements": el}


Q1 = Q("1", "Calculer u₁.",
       "السؤال un: حسب u un.",
       valeur("u₁", 2.9, "u₁ = f(u₀) = (5² + 4)/(2 × 5) = 29/10 = 2,9"),
       ["u₁ = f(u₀)", "u₀ = 5", "(5² + 4)/(2 × 5)", "29/10", "f(x) = (x² + 4)/(2x)", "on remplace x par 5", "=", "virgule"],
       ["u₁ = 29/5", "u₁ = 5,8", "u₁ = f(1)"],
       [("u₁ = f(u₀) : remplace x par u₀ = 5.", "u un égale f de u zéro: عوض x ب cinq."),
        ("En haut 5² + 4 = 29, en bas 2 × 5 = 10.", "الفوق vingt-neuf، والتحت dix.")],
       [("1 : u₁ = f(5) = (25 + 4)/10", "f de cinq"),
        ("= 29/10 = 2,9", "deux virgule neuf")],
       "السؤال un. u un égale f de cinq: vingt-cinq plus quatre، sur dix، يعني vingt-neuf sur dix، deux virgule neuf.",
       "ex_s9_1", "fa_s9_1", 0.25)

Q2 = Q("2", "Montrer que pour tout x > 0 : f′(x) = (x² − 4)/(2x²), puis dresser le tableau de variations de f sur ]0 ; +∞[ (on admet que lim f(x) = +∞ quand x → 0⁺ et quand x → +∞).",
       "السؤال deux: بين بلي f prime de x égale x carré moins quatre، sur deux x carré. ومن بعد دير le tableau de variations ديال f على zéro، plus l'infini.",
       phrase("f(x) = x/2 + 2/x, donc f′(x) = 1/2 − 2/x² = (x² − 4)/(2x²) = (x − 2)(x + 2)/(2x²). Sur ]0 ; +∞[, x + 2 > 0 et 2x² > 0 : f′(x) a le signe de x − 2. f est strictement décroissante sur ]0 ; 2] et strictement croissante sur [2 ; +∞[ ; minimum f(2) = (4 + 4)/4 = 2. Tableau : x : 0, 2, +∞ ; f′ : − 0 + ; f : +∞ ↘ 2 ↗ +∞."),
       ["f(x) = x/2 + 2/x", "f′(x) = 1/2 − 2/x²", "(x − 2)(x + 2)", "le signe de x − 2", "décroissante sur ]0 ; 2]",
        "croissante sur [2 ; +∞[", "minimum f(2) = 2", "+∞ ↘ 2 ↗ +∞"],
       ["f croissante sur ]0 ; +∞[", "f′(x) = 2x/2", "minimum f(2) = 4"],
       [("Écris f(x) = x/2 + 2/x : c'est plus simple à dériver. Puis mets au même dénominateur 2x².",
         "كتب f de x égale x sur deux، plus deux sur x: أسهل ف la dérivée. ومن بعد حط على نفس le dénominateur، deux x carré."),
        ("x² − 4 = (x − 2)(x + 2), et x + 2 > 0 pour x > 0 : le signe de f′ est celui de x − 2. Calcule f(2).",
         "x carré moins quatre، égale x moins deux، fois x plus deux. x plus deux positif: le signe ديال f prime هو ديال x moins deux. حسب f de deux.")],
       [("2 : f(x) = x/2 + 2/x, f′(x) = 1/2 − 2/x² = (x² − 4)/(2x²)", "un demi moins deux sur x carré"),
        ("= (x − 2)(x + 2)/(2x²) : sur ]0 ; +∞[, f′(x) a le signe de x − 2", "le signe ديال x moins deux"),
        ("f strictement décroissante sur ]0 ; 2], strictement croissante sur [2 ; +∞[, f(2) = 2", "f de deux égale deux"),
        ("x : 0, 2, +∞ ; f′ : − 0 + ; f : +∞ ↘ 2 ↗ +∞", "le tableau")],
       "السؤال deux. f de x égale x sur deux، plus deux sur x. f prime de x égale un demi moins deux sur x carré، يعني x carré moins quatre، sur deux x carré. يعني x moins deux، fois x plus deux، sur deux x carré. x plus deux positif، إذن le signe ديال x moins deux. f décroissante من zéro حتى deux، و croissante من deux حتى plus l'infini. f de deux égale deux، le minimum. le tableau: plus l'infini، هابطة حتى deux، طالعة حتى plus l'infini.",
       "ex_s9_2", "fa_s9_2", 0.75)

Q3 = Q("3", "Montrer par récurrence que pour tout n ∈ ℕ : uₙ > 2.",
       "السؤال trois: بين بالـ récurrence بلي لكل n، u n كبر من deux.",
       phrase("Initialisation : u₀ = 5 > 2. Hérédité : supposons uₙ > 2 ; f est strictement croissante sur [2 ; +∞[, donc f(uₙ) > f(2), soit uₙ₊₁ > 2. Conclusion : pour tout n ∈ ℕ, uₙ > 2."),
       ["Initialisation", "u₀ = 5 > 2", "Hérédité", "supposons uₙ > 2", "f strictement croissante sur [2 ; +∞[",
        "f(uₙ) > f(2)", "f(2) = 2", "Conclusion", "pour tout n ∈ ℕ"],
       ["f croissante sur ]0 ; +∞[", "uₙ₊₁ ≥ 2 suffit", "f décroissante sur [2 ; +∞["],
       [("Pour l'hérédité, uₙ > 2 : sur quel intervalle travaille-t-on ? Que dit le tableau de la question 2 sur cet intervalle ?",
         "فالـ hérédité، u n كبر من deux: فشمن مجال حنا؟ شنو كيقول le tableau ديال السؤال deux على هاد المجال؟"),
        ("f est strictement croissante sur [2 ; +∞[ : appliquée à uₙ > 2, elle donne f(uₙ) > f(2) = 2.",
         "f strictement croissante على deux، plus l'infini: u n كبر من deux، كيعطي f de u n كبر من f de deux، يعني deux.")],
       [("3 : Initialisation : u₀ = 5 > 2", "l'initialisation"),
        ("Hérédité : si uₙ > 2, comme f est strictement croissante sur [2 ; +∞[, f(uₙ) > f(2) = 2", "l'hérédité"),
        ("soit uₙ₊₁ > 2", "u n plus un كبر من deux"),
        ("Conclusion : pour tout n ∈ ℕ, uₙ > 2", "la conclusion")],
       "السؤال trois. l'initialisation: u zéro égale cinq، كبر من deux. l'hérédité: نفرضو u n كبر من deux. f strictement croissante على deux، plus l'infini، إذن f de u n كبر من f de deux، اللي هو deux. يعني u n plus un كبر من deux. la conclusion: لكل n، u n كبر من deux.",
       "ex_s9_3", "fa_s9_3", 0.5)

Q4 = Q("4", "Montrer que pour tout x > 0 : f(x) − x = (4 − x²)/(2x), puis en déduire que la suite (uₙ) est strictement décroissante.",
       "السؤال quatre: بين بلي f de x moins x، égale quatre moins x carré، sur deux x. ومن بعد استنتج بلي la suite strictement décroissante.",
       phrase("f(x) − x = (x² + 4 − 2x²)/(2x) = (4 − x²)/(2x). Pour tout n : uₙ₊₁ − uₙ = f(uₙ) − uₙ = (2 − uₙ)(2 + uₙ)/(2uₙ) ; uₙ > 2 donc 2 − uₙ < 0, 2 + uₙ > 0 et 2uₙ > 0 : uₙ₊₁ − uₙ < 0. Donc (uₙ) est strictement décroissante."),
       ["(x² + 4 − 2x²)/(2x)", "4 − x² = (2 − x)(2 + x)", "uₙ₊₁ − uₙ = f(uₙ) − uₙ", "uₙ > 2", "2 − uₙ < 0", "2 + uₙ > 0",
        "uₙ₊₁ − uₙ < 0", "strictement décroissante"],
       ["(x² − 4)/(2x)", "strictement croissante", "2 − uₙ > 0"],
       [("Mets f(x) − x au même dénominateur 2x.", "حط f de x moins x على نفس le dénominateur، deux x."),
        ("Factorise 4 − x² = (2 − x)(2 + x) et utilise uₙ > 2 (question 3) pour le signe de uₙ₊₁ − uₙ.",
         "factorise quatre moins x carré: deux moins x، fois deux plus x. وخدم ب u n كبر من deux.")],
       [("4 : f(x) − x = (x² + 4 − 2x²)/(2x) = (4 − x²)/(2x)", "نفس le dénominateur"),
        ("uₙ₊₁ − uₙ = (2 − uₙ)(2 + uₙ)/(2uₙ)", "u n plus un moins u n"),
        ("uₙ > 2 : 2 − uₙ < 0, 2 + uₙ > 0, 2uₙ > 0, donc uₙ₊₁ − uₙ < 0", "négatif"),
        ("(uₙ) est strictement décroissante", "strictement décroissante")],
       "السؤال quatre. على نفس le dénominateur: x carré plus quatre moins deux x carré، sur deux x، يعني quatre moins x carré، sur deux x. دابا u n plus un moins u n، égale deux moins u n، fois deux plus u n، sur deux u n. u n كبر من deux: الأول négatif، والباقي positif. إذن الفرق négatif، و la suite strictement décroissante.",
       "ex_s9_4", "fa_s9_4", 0.5)

Q5 = Q("5", "En déduire que la suite (uₙ) est convergente, puis déterminer sa limite.",
       "السؤال cinq: استنتج بلي la suite convergente، ومن بعد حدد la limite ديالها.",
       valeur("lim uₙ", 2, "(uₙ) est décroissante et minorée par 2 : elle converge ; soit ℓ sa limite. f est continue sur I = [2 ; +∞[, f(I) = [2 ; +∞[ ⊂ I et u₀ ∈ I, donc ℓ ∈ I et f(ℓ) = ℓ ⇔ ℓ² + 4 = 2ℓ² ⇔ ℓ² = 4 ⇔ ℓ = 2 ou ℓ = −2 ; −2 ∉ I, donc lim uₙ = 2"),
       ["décroissante et minorée", "convergente", "f continue sur I = [2 ; +∞[", "f(I) ⊂ I", "u₀ ∈ I", "f(ℓ) = ℓ",
        "ℓ² = 4", "−2 ∉ I", "ℓ ∈ [2 ; +∞["],
       ["lim uₙ = −2", "décroissante donc tend vers −∞", "lim uₙ = 0"],
       [("Décroissante et minorée : convergente. Prends I = [2 ; +∞[ : f y est continue et f(I) ⊂ I (tableau de la question 2).",
         "décroissante و minorée: convergente. خود I égale deux، plus l'infini: f continue فيه، و l'image ديالو كاينة فيه."),
        ("f(ℓ) = ℓ donne ℓ² = 4 : deux solutions. Laquelle est dans I ?",
         "f de l égale l، كتعطي l carré égale quatre: deux solutions. شمن وحدة ف I؟")],
       [("5 : (uₙ) décroissante et minorée par 2 : convergente ; ℓ = lim uₙ", "décroissante و minorée"),
        ("f continue sur I = [2 ; +∞[, f(I) ⊂ I, u₀ ∈ I : ℓ ∈ I et f(ℓ) = ℓ", "les conditions"),
        ("f(ℓ) = ℓ ⇔ ℓ² = 4 ⇔ ℓ = 2 ou ℓ = −2", "l carré égale quatre"),
        ("−2 ∉ I, donc lim uₙ = 2", "la limite égale deux")],
       "السؤال cinq. la suite décroissante و minorée par deux: convergente. نسميو la limite l. les conditions: f continue على deux، plus l'infini، l'image ديالو فيه، و u zéro فيه. إذن f de l égale l: l carré plus quatre، égale deux l carré، يعني l carré égale quatre: deux ولا moins deux. moins deux ماشي ف I. إذن la limite égale deux.",
       "ex_s9_5", "fa_s9_5", 0.75)

Q6 = Q("6", "a) Montrer que pour tout n ∈ ℕ : uₙ₊₁ − 2 = (uₙ − 2)²/(2uₙ), puis que uₙ₊₁ − 2 ≤ (1/2)(uₙ − 2). b) En déduire que pour tout n ∈ ℕ : 0 < uₙ − 2 ≤ 3(1/2)ⁿ, et retrouver la limite de (uₙ).",
       "السؤال six. a: بين بلي u n plus un moins deux، égale u n moins deux au carré، sur deux u n. ومن بعد بين بلي u n plus un moins deux، inférieur ou égal un demi، fois u n moins deux. b: استنتج بلي u n moins deux بين zéro و trois fois un demi puissance n، وعاود لقا la limite.",
       phrase("a) uₙ₊₁ − 2 = (uₙ² + 4 − 4uₙ)/(2uₙ) = (uₙ − 2)²/(2uₙ) = (uₙ − 2) × (uₙ − 2)/(2uₙ). Comme 0 < uₙ − 2 < uₙ, on a (uₙ − 2)/(2uₙ) < 1/2, donc uₙ₊₁ − 2 ≤ (1/2)(uₙ − 2). b) Par récurrence : u₀ − 2 = 3 = 3(1/2)⁰ ; si uₙ − 2 ≤ 3(1/2)ⁿ alors uₙ₊₁ − 2 ≤ (1/2) × 3(1/2)ⁿ = 3(1/2)ⁿ⁺¹ ; et uₙ − 2 > 0 (question 3). Comme −1 < 1/2 < 1, lim 3(1/2)ⁿ = 0 : par encadrement, lim (uₙ − 2) = 0, donc lim uₙ = 2."),
       ["(uₙ − 2)²/(2uₙ)", "uₙ² − 4uₙ + 4", "0 < uₙ − 2 < uₙ", "(uₙ − 2)/(2uₙ) < 1/2", "par récurrence", "u₀ − 2 = 3",
        "3(1/2)ⁿ⁺¹", "lim (1/2)ⁿ = 0", "par encadrement", "lim uₙ = 2"],
       ["(uₙ − 2)/(2uₙ) ≤ 2", "uₙ − 2 ≤ (1/2)ⁿ", "lim (1/2)ⁿ = 1/2"],
       [("Calcule uₙ₊₁ − 2 = f(uₙ) − 2 au même dénominateur : tu dois reconnaître une identité remarquable. Puis écris (uₙ − 2)² = (uₙ − 2) × (uₙ − 2).",
         "حسب u n plus un moins deux، على نفس le dénominateur: غادي تلقى identité remarquable. ومن بعد فرق le carré على جوج."),
        ("(uₙ − 2)/(2uₙ) < 1/2 car uₙ − 2 < uₙ. Pour b), recolle les inégalités (récurrence), puis utilise lim (1/2)ⁿ = 0.",
         "u n moins deux، sur deux u n، صغر من un demi، حيت u n moins deux صغر من u n. ف b، ربط les inégalités ب la récurrence، ومن بعد un demi puissance n كيمشي ل zéro.")],
       [("6-a : uₙ₊₁ − 2 = (uₙ² − 4uₙ + 4)/(2uₙ) = (uₙ − 2)²/(2uₙ)", "identité remarquable"),
        ("0 < uₙ − 2 < uₙ, donc (uₙ − 2)/(2uₙ) < 1/2 et uₙ₊₁ − 2 ≤ (1/2)(uₙ − 2)", "صغر من un demi"),
        ("6-b : u₀ − 2 = 3 ; si uₙ − 2 ≤ 3(1/2)ⁿ alors uₙ₊₁ − 2 ≤ 3(1/2)ⁿ⁺¹ ; donc 0 < uₙ − 2 ≤ 3(1/2)ⁿ", "la récurrence"),
        ("−1 < 1/2 < 1 : lim 3(1/2)ⁿ = 0, donc lim uₙ = 2", "la limite égale deux")],
       "السؤال six. a: u n plus un moins deux، على نفس le dénominateur، كيعطي u n carré moins quatre u n plus quatre، sur deux u n. يعني identité remarquable: u n moins deux au carré، sur deux u n. و u n moins deux صغر من u n، إذن u n moins deux، sur deux u n، صغر من un demi. b: ب la récurrence: u zéro moins deux égale trois، وكل مرة كنضربو ف un demi. إذن u n moins deux بين zéro و trois fois un demi puissance n. un demi بين moins un و un: un demi puissance n كيمشي ل zéro. إذن la limite égale deux.",
       "ex_s9_6", "fa_s9_6", 1)

SIM1 = sim("ex_s9_1", "Question 1 : la machine f",
           "uₙ₊₁ = f(uₙ) : le terme suivant sort de la machine.",
           S + "axe.html?vue=machine", "La machine « × ¼ puis + 12 » du cours",
           "شوف الماكينة: u n كيدخل، u n plus un كيخرج. كتدخل dix-sept، وكيخرج seize virgule vingt-cinq. ومن بعد الخارج كيرجع يدخل. فالتمرين ديالك الماكينة هي f: كتدخل cinq، وكيخرج vingt-neuf sur dix.",
           [("u₁ = f(5) = 29/10 = 2,9", "فالتمرين ديالك")],
           [jusqua("شوف الماكينة", "machine"), jusqua("كتدخل dix-sept", "u1"), jusqua("ومن بعد الخارج", "u2_u3"),
            montre("فالتمرين ديالك", "centre:0")])

SIM2 = sim("ex_s9_2", "Question 2 : le signe de f′ donne le tableau",
           "f′ < 0 : f descend ; f′ = 0 : le creux ; f′ > 0 : f monte.",
           D + "variations.html?vue=glisse", "La tangente glisse sur une courbe ; le tableau se remplit",
           "شوف النقطة P كتمشي على la courbe. ملي la tangente هابطة، f prime négatif و la courbe هابطة. ف le creux، la tangente horizontale و f prime égale zéro: minimum. من بعد، f prime positif و la courbe طالعة. فالتمرين ديالك: f prime عندو le signe ديال x moins deux: هابطة حتى deux، le minimum f de deux égale deux، ومن بعد طالعة.",
           [("f′(x) = (x − 2)(x + 2)/(2x²) : − sur ]0 ; 2[, + sur ]2 ; +∞[ ; min f(2) = 2", "فالتمرين ديالك")],
           [jusqua("شوف النقطة P", "courbe_tracee"), jusqua("ملي la tangente مايلة للتحت", "descend"), jusqua("ف le creux", "creux"),
            jusqua("من بعد، f prime positif", "remonte"), montre("فالتمرين ديالك", "centre:0")])

SIM3 = sim("ex_s9_3", "Question 3 : récurrence, f croissante sur le bon intervalle",
           "On applique f croissante sur [2 ; +∞[, là où sont les termes.",
           S + "dominos.html?vue=principe", "Les dominos : initialisation, hérédité, conclusion",
           "la récurrence بحال les dominos. initialisation: الأول كيطيح: u zéro égale cinq، كبر من deux. hérédité: ملي u n كبر من deux، f croissante على deux، plus l'infini، كتعطي u n plus un كبر من deux. رد البال: f ماشي croissante على zéro، deux. conclusion: كلهم كيطيحو.",
           [("uₙ > 2 ⇒ f(uₙ) > f(2) = 2 (f croissante sur [2 ; +∞[)", "hérédité")],
           [jusqua("la récurrence بحال les dominos", "rangee"), jusqua("initialisation", "premier_tombe"),
            jusqua("hérédité", "passage"), montre("hérédité", "centre:0"), jusqua("conclusion", "tous")])

SIM4 = sim("ex_s9_4", "Question 4 : la courbe sous la droite, la suite descend",
           "f(x) − x ≤ 0 sur I et uₙ ∈ I : uₙ₊₁ ≤ uₙ.",
           S + "escalier.html?vue=zone", "Courbe sous la droite y = x : l'escalier descend",
           "شوف la courbe و la droite y égale x. فوق هاد المجال، la courbe تحت la droite: f de x صغر من x. l'escalier كيبدا من u zéro وكيهبط درجة درجة. إذن u n plus un صغر من u n. فالتمرين ديالك: f de x moins x، égale quatre moins x carré، sur deux x، négatif ملي x كبر من deux.",
           [("f(x) − x = (4 − x²)/(2x) < 0 pour x > 2", "فالتمرين ديالك")],
           [jusqua("شوف la courbe", "courbe_et_droite"), jusqua("la courbe تحت la droite", "zone_sous_droite"),
            jusqua("l'escalier كيبدا", "escalier"), jusqua("إذن u n plus un", "conclusion"), montre("فالتمرين ديالك", "centre:0")])

SIM5 = sim("ex_s9_5", "Question 5 : choisir la bonne solution",
           "ℓ = f(ℓ) a deux solutions ; on garde celle de l'intervalle des termes.",
           S + "escalier.html?vue=point", "L'escalier descend vers (1 ; 1) ; le point (0 ; 0) est écarté",
           "شوف l'escalier كيهبط نحو نقطة التقاطع. la courbe كتقطع la droite ف جوج نقط. les termes كلهم ف المجال الأخضر. النقطة اللي برا المجال كنحيدوها. فالتمرين ديالك: l carré égale quatre: deux ولا moins deux، و moins deux برا deux، plus l'infini.",
           [("ℓ² = 4 : ℓ = 2 ou ℓ = −2 ; −2 ∉ [2 ; +∞[ ⇒ ℓ = 2", "فالتمرين ديالك")],
           [jusqua("شوف l'escalier", "escalier"), jusqua("la courbe كتقطع la droite", "point_intersection"),
            jusqua("les termes كلهم", "intervalle"), jusqua("النقطة اللي برا", "choix"), montre("فالتمرين ديالك", "centre:0")])

SIM6 = sim("ex_s9_6", "Question 6 : on recolle les inégalités",
           "uₙ₊₁ − ℓ ≤ k(uₙ − ℓ) ⇒ uₙ − ℓ ≤ kⁿ(u₀ − ℓ).",
           S + "gendarmes.html?vue=membre", "Les inégalités recollées ligne par ligne",
           "شوف: السطر الأول، u un صغر من deux cinquièmes u zéro. السطر الثاني، u deux صغر من deux cinquièmes u un، وكنعوضو ب السطر الأول: deux cinquièmes au carré. وهكا حتى u n. البرهان الصحيح: la récurrence. فالتمرين ديالك: k égale un demi، و u zéro moins deux égale trois.",
           [("uₙ − 2 ≤ (1/2)ⁿ(u₀ − 2) = 3(1/2)ⁿ → 0", "فالتمرين ديالك")],
           [jusqua("السطر الأول", "ligne1"), jusqua("السطر الثاني", "ligne2"), jusqua("وكنلصقو", "recolle"),
            jusqua("وهكا حتى u n", "ligne_n"), montre("فالتمرين ديالك", "centre:0")])

FA1 = qcm("fa_s9_1", "Plus facile : le premier terme", "نتمرنو: حسب u un.",
          "u₀ = 5 et uₙ₊₁ = (uₙ² + 4)/(2uₙ). Alors u₁ = …", ["2,9", "5,8", "14,5"], 0, [
              ("برافو! vingt-neuf sur dix.", "Juste : (25 + 4)/10 = 2,9."),
              (("ما تقلقش. التحت هو deux fois cinq، يعني dix، ماشي cinq. عاود اختار.", "Le bas vaut 2 × 5 = 10. Réessaie."),
               ("الجواب: deux virgule neuf.", "Réponse : 2,9.")),
              (("قريب! ولكن نسيتي deux فالتحت. عاود اختار.", "Tu as oublié le 2 du dénominateur. Réessaie."),
               ("الجواب: deux virgule neuf.", "Réponse : 2,9."))],
          "u un égale ?")

FA2 = association("fa_s9_2", "Plus facile : signe de f′ et sens de f", "Relie chaque intervalle au sens de variation de f.",
                  "نتمرنو: ربط كل intervalle مع le sens ديال f.", "f′(x) a le signe de x − 2 sur ]0 ; +∞[. Relie.",
                  [("1", "]0 ; 2]"), ("2", "[2 ; +∞[")],
                  [("a", "f strictement décroissante"), ("b", "f strictement croissante")],
                  {"1": "a", "2": "b"},
                  {"1-a": ("Oui : x − 2 < 0, f′ < 0.", "برافو: قبل deux، f prime négatif."),
                   "1-b": ("Teste x = 1 : 1 − 2 < 0, f′ < 0.", "لا، جرب x égale un: négatif."),
                   "2-a": ("Teste x = 3 : 3 − 2 > 0, f′ > 0.", "لا، جرب x égale trois: positif."),
                   "2-b": ("Oui : x − 2 > 0, f′ > 0.", "برافو: من بعد deux، f prime positif.")},
                  ("(1 ; a) (2 ; b) : minimum f(2) = 2.", "le minimum ف deux."))

FA3 = vrai_faux("fa_s9_3", "Plus facile : vrai ou faux", "f décroît sur ]0 ; 2], croît sur [2 ; +∞[, f(2) = 2.", "سؤال ساهل: صحيح ولا غالط؟", [
    ("Si uₙ > 2, alors f(uₙ) > f(2).", True, "f est strictement croissante sur [2 ; +∞[ et uₙ y est."),
    ("f est croissante sur ]0 ; +∞[.", False, "f décroît sur ]0 ; 2] : on ne peut appliquer la croissance que sur [2 ; +∞[."),
    ("f(x) ≥ 2 pour tout x > 0.", True, "2 est le minimum de f sur ]0 ; +∞[.")])

FA4 = qcm("fa_s9_4", "Plus facile : le signe de f(x) − x", "سؤال ساهل على le signe.",
          "Pour x > 2, f(x) − x = (4 − x²)/(2x) est…", ["négatif", "positif", "nul"], 0, [
              ("برافو! x كبر من deux: x carré كبر من quatre، الفوق négatif.", "Juste : x² > 4, le numérateur est négatif."),
              (("ما تقلقش. جرب x égale trois: quatre moins neuf. عاود اختار.", "Teste x = 3 : 4 − 9 < 0. Réessaie."),
               ("الجواب: négatif.", "Réponse : négatif.")),
              (("قريب! ولكن كيساوي zéro غير ف deux. عاود اختار.", "Il ne s'annule qu'en 2. Réessaie."),
               ("الجواب: négatif.", "Réponse : négatif."))],
          "pour x plus grand que deux، f de x moins x est ?")

FA5 = association("fa_s9_5", "Plus facile : garder la bonne solution", "Relie chaque solution de ℓ² = 4 à son sort.",
                  "نتمرنو: شمن solution كنخليو؟", "Les termes sont dans [2 ; +∞[. Relie chaque solution à ce qu'on en fait.",
                  [("1", "ℓ = 2"), ("2", "ℓ = −2")],
                  [("a", "gardée : c'est la limite"), ("b", "écartée : hors de [2 ; +∞[")],
                  {"1": "a", "2": "b"},
                  {"1-a": ("Oui : 2 ∈ [2 ; +∞[.", "برافو: deux فالمجال."),
                   "1-b": ("2 est bien dans [2 ; +∞[ (crochet fermé).", "لا، deux فالمجال."),
                   "2-a": ("Les termes sont > 2 : leur limite ne peut pas être −2.", "لا، moins deux برا المجال."),
                   "2-b": ("Oui : −2 ∉ [2 ; +∞[.", "برافو: moins deux كنحيدوها.")},
                  ("(1 ; a) (2 ; b) : ℓ = 2.", "la limite deux."))

FA6 = qcm("fa_s9_6", "Plus facile : la puissance qui tend vers 0", "سؤال ساهل على qⁿ.".replace("ⁿ", " puissance n"),
          "lim 3(1/2)ⁿ quand n → +∞ vaut…", ["0", "3", "+∞"], 0, [
              ("برافو! un demi بين moins un و un: la puissance كتمشي ل zéro.", "Juste : −1 < 1/2 < 1, donc (1/2)ⁿ → 0."),
              (("ما تقلقش. trois ثابت، ولكن un demi puissance n كتصغر. عاود اختار.", "3 est fixe mais (1/2)ⁿ diminue. Réessaie."),
               ("الجواب: zéro.", "Réponse : 0.")),
              (("قريب! ولكن un demi صغر من un: كتصغر، ماشي كتكبر. عاود اختار.", "1/2 < 1 : la puissance diminue. Réessaie."),
               ("الجواب: zéro.", "Réponse : 0."))],
          "la limite de trois fois un demi puissance n vaut ?")

EX = {
    "id": ID, "type": "exercice", "version": 1, "status": "published",
    "matiere": "mathematiques", "chapitre": "suites_definition", "cours": "math_ch3_suites_numeriques",
    "titre": "Suite uₙ₊₁ = f(uₙ) décroissante : étude de f, limite et encadrement de l'écart", "niveau": "difficile", "duree_min": 40, "origine": ORIGINE,
    "competences": ["Calculer un terme de uₙ₊₁ = f(uₙ)", "Étudier f pour trouver l'intervalle où elle est croissante",
                    "Démontrer une minoration par récurrence", "Monotonie par le signe de f(x) − x",
                    "Convergence et limite par f(ℓ) = ℓ", "Majorer uₙ − ℓ par une suite géométrique et conclure"],
    "enonce": {
        "intro": "Soit f la fonction définie sur ]0 ; +∞[ par f(x) = (x² + 4)/(2x), (C_f) sa courbe et (Δ) la droite d'équation y = x. On considère la suite (uₙ) définie par u₀ = 5 et uₙ₊₁ = f(uₙ) pour tout entier naturel n.",
        "intro_dit": "دابا نقراو l'énoncé. f معرفة على zéro، plus l'infini: f de x égale x carré plus quatre، sur deux x. la suite: u zéro égale cinq، و u n plus un égale f de u n.",
        "figures": [figure(4, 5, "f", 6)],
        "donnees": ["f(x) = (x² + 4)/(2x), x > 0", "u₀ = 5 ; uₙ₊₁ = f(uₙ)", "(Δ) : y = x"],
        "questions": [Q1, Q2, Q3, Q4, Q5, Q6]},
    "explication": deck("explication", "Explication animée", [SIM1, SIM2, SIM3, SIM4, SIM5, SIM6]),
    "facile": deck("facile", "Plus facile, pour s'entraîner", [FA1, FA2, FA3, FA4, FA5, FA6]),
    "similaire": {"id": ID + "_b", "titre": "Même exercice, autres données", "enonce": {
        "intro": "Soit g la fonction définie sur ]0 ; +∞[ par g(x) = (x² + 9)/(2x). On considère la suite (uₙ) définie par u₀ = 7 et uₙ₊₁ = g(uₙ) pour tout entier naturel n.",
        "intro_dit": "نفس التمرين، بأعداد أخرى: g de x égale x carré plus neuf، sur deux x، و u zéro égale sept.",
        "figures": [figure(9, 7, "g", 8)],
        "donnees": ["g(x) = (x² + 9)/(2x), x > 0", "u₀ = 7 ; uₙ₊₁ = g(uₙ)"],
        "questions": [
            QS("1", "Calculer u₁ (valeur approchée à 10⁻³ près).",
               valeur("u₁", 29 / 7, "u₁ = g(7) = (49 + 9)/14 = 29/7 ≈ 4,143"),
               ["u₁ = g(u₀)", "58/14"], ["u₁ = 58/7"],
               [("1 : u₁ = g(7) = 58/14 = 29/7 ≈ 4,143", "vingt-neuf septièmes")],
               "u un égale g de sept: cinquante-huit sur quatorze، يعني vingt-neuf septièmes، environ quatre virgule cent quarante-trois.", 0.25),
            QS("2", "Montrer que g′(x) = (x² − 9)/(2x²), puis dresser le tableau de variations de g sur ]0 ; +∞[ (limites +∞ en 0⁺ et en +∞ admises).",
               phrase("g′(x) = 1/2 − 9/(2x²) = (x² − 9)/(2x²) = (x − 3)(x + 3)/(2x²), du signe de x − 3 : g décroissante sur ]0 ; 3], croissante sur [3 ; +∞[, minimum g(3) = 3 ; g : +∞ ↘ 3 ↗ +∞."),
               ["(x − 3)(x + 3)", "minimum g(3) = 3"], ["g croissante sur ]0 ; +∞["],
               [("2 : g′(x) = (x − 3)(x + 3)/(2x²), du signe de x − 3", "le signe ديال x moins trois"),
                ("g ↘ sur ]0 ; 3], ↗ sur [3 ; +∞[, minimum g(3) = 3", "le minimum")],
               "g prime عندو le signe ديال x moins trois: هابطة حتى trois، ومن بعد طالعة. le minimum g de trois égale trois.", 0.75),
            QS("3", "Montrer par récurrence que pour tout n ∈ ℕ : uₙ > 3.",
               phrase("u₀ = 7 > 3 ; si uₙ > 3, g strictement croissante sur [3 ; +∞[ : uₙ₊₁ = g(uₙ) > g(3) = 3 ; donc pour tout n, uₙ > 3."),
               ["g croissante sur [3 ; +∞[", "g(3) = 3"], ["g croissante sur ]0 ; +∞["],
               [("3 : u₀ = 7 > 3 ; uₙ > 3 ⇒ g(uₙ) > g(3) = 3", "l'hérédité"),
                ("donc pour tout n, uₙ > 3", "la conclusion")],
               "l'initialisation: sept كبر من trois. l'hérédité ب g croissante على trois، plus l'infini. la conclusion: u n كبر من trois.", 0.5),
            QS("4", "Montrer que g(x) − x = (9 − x²)/(2x), puis en déduire que (uₙ) est strictement décroissante.",
               phrase("g(x) − x = (9 − x²)/(2x) ; uₙ > 3 : 9 − uₙ² < 0, donc uₙ₊₁ − uₙ < 0 : (uₙ) est strictement décroissante."),
               ["(9 − x²)/(2x)", "uₙ > 3"], ["strictement croissante"],
               [("4 : g(x) − x = (9 − x²)/(2x) < 0 pour x > 3 : (uₙ) strictement décroissante", "strictement décroissante")],
               "g de x moins x، égale neuf moins x carré، sur deux x، négatif ملي x كبر من trois: la suite strictement décroissante.", 0.5),
            QS("5", "En déduire que (uₙ) est convergente et déterminer sa limite.",
               valeur("lim uₙ", 3, "décroissante et minorée par 3 : convergente ; g continue sur I = [3 ; +∞[, g(I) ⊂ I : g(ℓ) = ℓ ⇔ ℓ² = 9 ⇔ ℓ = 3 ou ℓ = −3 ; −3 ∉ I, donc lim uₙ = 3"),
               ["ℓ² = 9", "−3 ∉ I"], ["lim uₙ = −3"],
               [("5 : convergente ; ℓ² = 9 ; −3 ∉ [3 ; +∞[, donc lim uₙ = 3", "la limite égale trois")],
               "convergente. l carré égale neuf: trois ولا moins trois. moins trois برا المجال، إذن la limite égale trois.", 0.75),
            QS("6", "a) Montrer que uₙ₊₁ − 3 = (uₙ − 3)²/(2uₙ), puis que uₙ₊₁ − 3 ≤ (1/2)(uₙ − 3). b) En déduire que 0 < uₙ − 3 ≤ 4(1/2)ⁿ et retrouver la limite.",
               phrase("a) uₙ₊₁ − 3 = (uₙ² − 6uₙ + 9)/(2uₙ) = (uₙ − 3)²/(2uₙ) ; 0 < uₙ − 3 < uₙ, donc uₙ₊₁ − 3 ≤ (1/2)(uₙ − 3). b) u₀ − 3 = 4 ; par récurrence 0 < uₙ − 3 ≤ 4(1/2)ⁿ ; lim 4(1/2)ⁿ = 0, donc lim uₙ = 3."),
               ["(uₙ − 3)²/(2uₙ)", "u₀ − 3 = 4", "4(1/2)ⁿ"], ["uₙ − 3 ≤ 3(1/2)ⁿ"],
               [("6 : uₙ₊₁ − 3 = (uₙ − 3)²/(2uₙ) ≤ (1/2)(uₙ − 3)", "un demi"),
                ("0 < uₙ − 3 ≤ 4(1/2)ⁿ → 0, donc lim uₙ = 3", "la limite égale trois")],
               "u n plus un moins trois، égale u n moins trois au carré، sur deux u n، صغر من un demi fois u n moins trois. إذن u n moins trois صغر من quatre fois un demi puissance n، و la limite égale trois.", 1)]}}
}

if __name__ == "__main__":
    ecrire(EX)
