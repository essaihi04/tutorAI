# Exercice de maths, ch. 3 (suites numériques), niveau MOYEN (le niveau du national) : uₙ₊₁ = f(uₙ) jusqu'à la limite
# (compétence K7, 13 questions au national 2017-2026), avec f(x) = (x² + 6)/5 : deux points fixes 2 et 3, la suite monte
# vers 2 et la limite se choisit en écartant 3 (piège du national 2026 N : « 1 aussi vérifie φ(x) = x, l'écarter »).
# Sources comparées (lecture seule, rien de copié) :
#  - carte_national.json, K7 : formulations « En déduire que la suite (uₙ) est convergente et déterminer sa limite »
#    (2026 N), « Déterminer la limite de la suite (uₙ) » (2025 N) ; pièges « citer la continuité de f en ℓ et ℓ ∈ I avant
#    f(ℓ) = ℓ » (2025 N), « l'autre solution de φ(x) = x, à écarter par u₀ ≤ ℓ » (2026 N) ; attendus 2026 N
#    (croissante et majorée ⇒ convergente ; f(ℓ) = ℓ ; encadrer ℓ ; garder la seule solution).
#  - nationaux modèles : 2026 N, fin du problème (1 : récurrence 1 < uₙ < α ; 2 : croissante ; 3 : convergence et limite) ;
#    2026 R (0 ≤ uₙ ≤ ln 2, décroissante, limite) ; fonctions exp/ln, non reprises.
#  - exploration suites_definition : redaction_nationale recurrence_f_croissante, monotonie_f, limite_point_fixe.
# Différent de math_ex_ch3_suites_5 (√(2x + 3), un seul point fixe positif) : ici un polynôme et DEUX points fixes.
# Données propres à Moalim : f(x) = (x² + 6)/5, u₀ = 0, I = [0 ; 2], f(x) − x = (x − 2)(x − 3)/5, ℓ = 2.
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _commun import *  # noqa

S = "/media/simulations/maths/suites-tableau/"
ID = "math_ex_ch3_suites_8"


def Q(qid, texte, dit, reponse, cl_aides, cl_pieges, aides, lignes, parole, ex, fa, points):
    return {"id": qid, "texte": texte, "texte_dit": dit, "reponse": reponse,
            "clavier": {"aides": cl_aides, "pieges": cl_pieges}, "aides": [aide(*a) for a in aides],
            "correction": correction(lignes, parole), "explication": ex, "facile": fa, "points": points}


def QS(qid, texte, reponse, cl_aides, cl_pieges, lignes, parole, points):
    return {"id": qid, "texte": texte, "reponse": reponse, "clavier": {"aides": cl_aides, "pieges": cl_pieges},
            "correction": correction(lignes, parole), "points": points}


def figure(c, d, u0, nom, l):
    """La courbe de (x² + c)/d, la droite y = x et l'escalier depuis u₀ (trois marches)."""
    f = lambda v: (v * v + c) / d
    u = [float(u0)]
    for _ in range(3):
        u.append(f(u[-1]))
    pts = [[round(u[0], 3), 0]]
    for k in range(3):
        pts += [[round(u[k], 3), round(u[k + 1], 3)], [round(u[k + 1], 3), round(u[k + 1], 3)]]
    m = l + 1.5
    el = [{"f": "courbe", "expr": f"(x^2+{c})/{d}", "de": 0, "a": m, "couleur": "cyan", "texte": f"(C_{nom})", "texte_x": m - 0.4, "pos": "no"},
          {"f": "courbe", "expr": "x", "de": 0, "a": m, "couleur": "blanc", "texte": "(Δ) : y = x", "texte_x": m - 0.3, "pos": "se"},
          {"f": "ligne", "pts": pts, "couleur": "jaune"}]
    for k in range(3):
        if k:
            el.append({"f": "ligne", "pts": [[round(u[k], 3), round(u[k], 3)], [round(u[k], 3), 0]], "trait": "pointille", "couleur": "faible"})
        el.append({"f": "point", "at": [round(u[k], 3), 0], "couleur": "orange", "t": "u" + "₀₁₂"[k], "pos": "s"})
    return {"type": "courbe", "titre": f"La courbe de {nom}, la droite y = x et les premiers termes",
            "axes": {"x": {"min": 0, "max": m, "nom": "x", "graduations": list(range(1, int(m) + 1))},
                     "y": {"min": 0, "max": m, "nom": "y", "graduations": list(range(1, int(m) + 1))}},
            "legende": "Les termes u₀, u₁, u₂ sont placés sur l'axe des abscisses grâce à la courbe et à la droite y = x (conjecture seulement).",
            "ratio": 0.8, "elements": el}


Q1 = Q("1", "Calculer u₁.",
       "السؤال un: حسب u un.",
       valeur("u₁", 1.2, "u₁ = f(u₀) = (0² + 6)/5 = 6/5 = 1,2"),
       ["u₁ = f(u₀)", "u₀ = 0", "(0² + 6)/5", "6/5", "on remplace x par u₀", "f(x) = (x² + 6)/5", "=", "virgule"],
       ["u₁ = u₀ + 1", "u₁ = 6", "u₁ = f(1)"],
       [("La relation donne u₁ à partir de u₀ : u₁ = f(u₀).",
         "la relation كتعطي u un من u zéro: u un égale f de u zéro."),
        ("Remplace x par u₀ = 0 dans f(x) = (x² + 6)/5.",
         "عوض x ب u zéro، يعني zéro، ف f de x.")],
       [("1 : u₁ = f(u₀) = f(0)", "u un égale f de u zéro"),
        ("= (0² + 6)/5 = 6/5 = 1,2", "six cinquièmes")],
       "السؤال un. u un égale f de u zéro، يعني f de zéro: zéro au carré plus six، sur cinq، égale six cinquièmes، يعني un virgule deux.",
       "ex_s8_1", "fa_s8_1", 0.25)

Q2 = Q("2", "Montrer que f est strictement croissante sur [0 ; +∞[, puis que f([0 ; 2]) ⊂ [0 ; 2].",
       "السؤال deux: بين بلي f strictement croissante على zéro، plus l'infini، ومن بعد بلي l'image ديال المجال zéro، deux، كاينة فيه.",
       phrase("f est dérivable sur ℝ et f′(x) = 2x/5 > 0 pour x > 0 (nulle seulement en 0) : f est strictement croissante sur [0 ; +∞[. f est continue et croissante sur [0 ; 2], donc f([0 ; 2]) = [f(0) ; f(2)] = [6/5 ; 2] ⊂ [0 ; 2]."),
       ["f′(x) = 2x/5", "f′(x) > 0 pour x > 0", "strictement croissante", "f([0 ; 2]) = [f(0) ; f(2)]", "f(0) = 6/5", "f(2) = 2",
        "[6/5 ; 2] ⊂ [0 ; 2]", "continue", "donc"],
       ["f′(x) = 2x", "f([0 ; 2]) = [0 ; 2]", "f(2) = 10/5"],
       [("Dérive f : (x² + 6)/5 a pour dérivée 2x/5. Quel est son signe sur [0 ; +∞[ ?",
         "derive f: la dérivée ديال x carré plus six sur cinq هي deux x sur cinq. شنو le signe ديالها؟"),
        ("Une fonction continue et croissante envoie [a ; b] sur [f(a) ; f(b)]. Calcule f(0) et f(2).",
         "fonction continue و croissante كتصيفط a، b، ل f de a، f de b. حسب f de zéro و f de deux.")],
       [("2 : f′(x) = 2x/5 > 0 sur ]0 ; +∞[, nulle en 0 : f strictement croissante sur [0 ; +∞[", "strictement croissante"),
        ("f([0 ; 2]) = [f(0) ; f(2)] = [6/5 ; 2]", "six cinquièmes، deux"),
        ("[6/5 ; 2] ⊂ [0 ; 2]", "كاين ف zéro، deux")],
       "السؤال deux. f prime de x égale deux x sur cinq، positif على zéro، plus l'infini: f strictement croissante. f continue و croissante، إذن l'image ديال zéro، deux، هي f de zéro، f de deux، يعني six cinquièmes، deux. وهادا كاين ف zéro، deux.",
       "ex_s8_2", "fa_s8_2", 0.5)

Q3 = Q("3", "Montrer par récurrence que pour tout n ∈ ℕ : 0 ≤ uₙ < 2.",
       "السؤال trois: بين بالـ récurrence بلي لكل n: zéro inférieur ou égal u n، و u n صغر من deux.",
       phrase("Initialisation : u₀ = 0, et 0 ≤ 0 < 2. Hérédité : supposons 0 ≤ uₙ < 2 ; f est strictement croissante sur [0 ; +∞[, donc f(0) ≤ f(uₙ) < f(2), soit 6/5 ≤ uₙ₊₁ < 2, donc 0 ≤ uₙ₊₁ < 2. Conclusion : pour tout n ∈ ℕ, 0 ≤ uₙ < 2."),
       ["Initialisation", "u₀ = 0", "Hérédité", "supposons 0 ≤ uₙ < 2", "f strictement croissante", "f(0) ≤ f(uₙ) < f(2)",
        "6/5 ≤ uₙ₊₁ < 2", "Conclusion", "pour tout n ∈ ℕ"],
       ["uₙ₊₁ = uₙ + 1", "f(uₙ) ≤ f(2) donc uₙ₊₁ ≤ 2 seulement", "f décroissante"],
       [("Initialisation avec u₀ = 0. Pour l'hérédité, pars de 0 ≤ uₙ < 2 et applique f, qui est croissante (question 2).",
         "l'initialisation ب u zéro. فالـ hérédité، بدا من zéro inférieur ou égal u n صغر من deux، وطبق f، اللي croissante."),
        ("Strictement croissante garde l'inégalité stricte : uₙ < 2 donne f(uₙ) < f(2) = 2.",
         "strictement croissante كتحافظ على strictement: u n صغر من deux، كيعطي f de u n صغر من f de deux، يعني deux.")],
       [("3 : Initialisation : u₀ = 0, donc 0 ≤ u₀ < 2", "l'initialisation"),
        ("Hérédité : si 0 ≤ uₙ < 2, f strictement croissante sur [0 ; +∞[ : f(0) ≤ f(uₙ) < f(2)", "l'hérédité"),
        ("soit 6/5 ≤ uₙ₊₁ < 2, donc 0 ≤ uₙ₊₁ < 2", "u n plus un صغر من deux"),
        ("Conclusion : pour tout n ∈ ℕ, 0 ≤ uₙ < 2", "la conclusion")],
       "السؤال trois. l'initialisation: u zéro égale zéro، صحيح. l'hérédité: نفرضو zéro inférieur ou égal u n صغر من deux. f strictement croissante، إذن f de zéro inférieur ou égal f de u n، صغر من f de deux. يعني six cinquièmes inférieur ou égal u n plus un صغر من deux. إذن u n plus un صغر من deux. la conclusion: لكل n، zéro inférieur ou égal u n صغر من deux.",
       "ex_s8_3", "fa_s8_3", 0.5)

Q4 = Q("4", "Vérifier que pour tout x ∈ ℝ : f(x) − x = (x − 2)(x − 3)/5, puis en déduire que la suite (uₙ) est strictement croissante.",
       "السؤال quatre: تحقق بلي f de x moins x، égale x moins deux، fois x moins trois، sur cinq. ومن بعد استنتج بلي la suite strictement croissante.",
       phrase("f(x) − x = (x² + 6 − 5x)/5 = (x² − 5x + 6)/5 = (x − 2)(x − 3)/5. Pour tout n : uₙ₊₁ − uₙ = f(uₙ) − uₙ = (uₙ − 2)(uₙ − 3)/5 ; or uₙ < 2, donc uₙ − 2 < 0 et uₙ − 3 < 0 : le produit est > 0. Donc uₙ₊₁ > uₙ : (uₙ) est strictement croissante."),
       ["(x² − 5x + 6)/5", "(x − 2)(x − 3)", "uₙ₊₁ − uₙ = f(uₙ) − uₙ", "uₙ < 2", "uₙ − 2 < 0", "uₙ − 3 < 0",
        "produit de deux négatifs", "uₙ₊₁ − uₙ > 0", "strictement croissante"],
       ["uₙ − 3 > 0", "(x − 2)(x + 3)", "décroissante"],
       [("Mets f(x) − x au même dénominateur 5, puis vérifie en développant (x − 2)(x − 3).",
         "حط f de x moins x على نفس le dénominateur cinq، ومن بعد تحقق ب le développement ديال x moins deux، fois x moins trois."),
        ("uₙ₊₁ − uₙ = f(uₙ) − uₙ. Avec uₙ < 2 (question 3), quel est le signe de uₙ − 2 et de uₙ − 3 ?",
         "u n plus un moins u n، égale f de u n moins u n. ب u n صغر من deux، شنو le signe ديال u n moins deux و u n moins trois؟")],
       [("4 : f(x) − x = (x² + 6 − 5x)/5 = (x − 2)(x − 3)/5", "x moins deux، fois x moins trois"),
        ("uₙ₊₁ − uₙ = f(uₙ) − uₙ = (uₙ − 2)(uₙ − 3)/5", "u n plus un moins u n"),
        ("uₙ < 2 : uₙ − 2 < 0 et uₙ − 3 < 0, donc uₙ₊₁ − uₙ > 0", "deux négatifs"),
        ("donc (uₙ) est strictement croissante", "strictement croissante")],
       "السؤال quatre. f de x moins x، égale x carré plus six moins cinq x، sur cinq. و x moins deux، fois x moins trois، كيعطي x carré moins cinq x plus six. إذن صحيح. دابا u n plus un moins u n، égale f de u n moins u n، يعني u n moins deux، fois u n moins trois، sur cinq. u n صغر من deux: les deux facteurs négatifs، deux négatifs كيعطيو positif. إذن la suite strictement croissante.",
       "ex_s8_4", "fa_s8_4", 0.5)

Q5 = Q("5", "En déduire que la suite (uₙ) est convergente, puis déterminer sa limite.",
       "السؤال cinq: استنتج بلي la suite convergente، ومن بعد حدد la limite ديالها.",
       valeur("lim uₙ", 2, "(uₙ) est croissante et majorée par 2 : elle converge ; soit ℓ sa limite. f est continue sur I = [0 ; 2], f(I) ⊂ I et u₀ ∈ I, donc ℓ ∈ [0 ; 2] et f(ℓ) = ℓ ⇔ (ℓ − 2)(ℓ − 3) = 0 ⇔ ℓ = 2 ou ℓ = 3 ; 3 ∉ [0 ; 2], donc lim uₙ = 2"),
       ["croissante et majorée", "convergente", "f continue sur I = [0 ; 2]", "f(I) ⊂ I", "u₀ ∈ I", "f(ℓ) = ℓ",
        "ℓ = 2 ou ℓ = 3", "3 ∉ [0 ; 2]", "ℓ ∈ [0 ; 2]"],
       ["lim uₙ = 3", "croissante donc tend vers +∞", "ℓ = f(ℓ) sans conditions"],
       [("Croissante et majorée : convergente. Pour la limite ℓ, écris les conditions (f continue sur I, f(I) ⊂ I, u₀ ∈ I) puis résous f(ℓ) = ℓ.",
         "croissante و majorée: convergente. باش تلقى ℓ، كتب les conditions، ومن بعد حل f de ℓ égale ℓ.".replace("ℓ", "l")),
        ("L'équation donne deux solutions. Les termes sont dans [0 ; 2] : la limite aussi. Laquelle garder ?",
         "l'équation كتعطي deux solutions. les termes كاينين ف zéro، deux: حتى la limite. شمن وحدة كنخليو؟")],
       [("5 : (uₙ) croissante et majorée par 2 : (uₙ) est convergente ; ℓ = lim uₙ", "croissante و majorée"),
        ("f continue sur I = [0 ; 2], f(I) ⊂ I, u₀ ∈ I : ℓ ∈ I et f(ℓ) = ℓ", "les conditions"),
        ("f(ℓ) = ℓ ⇔ (ℓ − 2)(ℓ − 3) = 0 ⇔ ℓ = 2 ou ℓ = 3", "deux solutions"),
        ("3 ∉ [0 ; 2], donc lim uₙ = 2", "la limite égale deux")],
       "السؤال cinq. la suite croissante و majorée par deux، إذن convergente. نسميو la limite ديالها l. les conditions: f continue على zéro، deux، l'image ديالو كاينة فيه، و u zéro فيه. إذن l فيه، و f de l égale l. هادي كتعطي، l moins deux، fois، l moins trois، égale zéro: deux solutions، deux ولا trois. trois ماشي ف zéro، deux. إذن la limite égale deux.",
       "ex_s8_5", "fa_s8_5", 0.75)

SIM1 = sim("ex_s8_1", "Question 1 : la machine fabrique le terme suivant",
           "uₙ₊₁ = f(uₙ) : on remplace x par le terme précédent.",
           S + "axe.html?vue=machine", "La machine « × ¼ puis + 12 » du cours",
           "شوف الماكينة ديال الدرس: u n كيدخل من اليسار، و u n plus un كيخرج من اليمين. كتدخل dix-sept، وكيخرج seize virgule vingt-cinq: هادا u un. ومن بعد الخارج كيرجع يدخل. فالتمرين ديالك الماكينة هي f: x carré plus six، sur cinq. كتدخل zéro، وكيخرج six cinquièmes.",
           [("u₁ = f(0) = 6/5 = 1,2", "فالتمرين ديالك")],
           [jusqua("شوف الماكينة", "machine"), jusqua("كتدخل dix-sept", "u1"), jusqua("ومن بعد الخارج كيرجع", "u2_u3"),
            montre("فالتمرين ديالك", "centre:0")])

SIM2 = sim("ex_s8_2", "Question 2 : f croissante garde l'intervalle",
           "f croissante sur [a ; b] : f([a ; b]) = [f(a) ; f(b)].",
           S + "escalier.html?vue=boite", "f(x) = 2x/(x + 1) envoie [1 ; 2] dans [1 ; 4/3]",
           "شوف la courbe ديال deux x sur x plus un، croissante. المجال un، deux، بالأخضر على l'axe des abscisses. f de un égale un، و f de deux égale quatre tiers. l'image هي un، quatre tiers، وكاينة ف un، deux. فالتمرين ديالك: f de zéro égale six cinquièmes، و f de deux égale deux.",
           [("f([0 ; 2]) = [6/5 ; 2] ⊂ [0 ; 2]", "فالتمرين ديالك")],
           [jusqua("شوف la courbe", "courbe"), jusqua("المجال un، deux", "boite_x"), jusqua("f de un égale un", "images"),
            jusqua("l'image هي", "boite_y"), montre("فالتمرين ديالك", "centre:0")])

SIM3 = sim("ex_s8_3", "Question 3 : la récurrence, comme des dominos",
           "Initialisation, hérédité (avec f croissante), conclusion.",
           S + "dominos.html?vue=principe", "Le premier domino tombe, chacun fait tomber le suivant",
           "la récurrence بحال les dominos. initialisation: الأول كيطيح، u zéro égale zéro. hérédité: كل واحد كيطيح اللي من بعدو: ملي u n بين zéro و deux، f croissante كتعطي u n plus un بين six cinquièmes و deux. conclusion: كلهم كيطيحو.",
           [("0 ≤ uₙ < 2 ⇒ f(0) ≤ f(uₙ) < f(2)", "hérédité")],
           [jusqua("la récurrence بحال les dominos", "rangee"), jusqua("initialisation", "premier_tombe"),
            jusqua("hérédité", "passage"), montre("hérédité", "centre:0"), jusqua("conclusion", "tous")])

SIM4 = sim("ex_s8_4", "Question 4 : le signe de f(x) − x",
           "uₙ₊₁ − uₙ = f(uₙ) − uₙ : le signe de f(x) − x sur I donne le sens.",
           S + "national.html?vue=g_signe", "Le signe de g(x) − x pour une suite du national",
           "شوف la courbe ديال g و la droite y égale x. كنحسبو g de x moins x، وكنديرو la factorisation: trois moins x، fois x plus un، sur x plus deux. le tableau de signes على un، trois: positif. la courbe فوق la droite، و l'escalier طالع. إذن la suite croissante. فالتمرين ديالك: x moins deux، fois x moins trois، sur cinq، و u n صغر من deux: deux négatifs، positif.",
           [("(uₙ − 2)(uₙ − 3)/5 > 0 car uₙ < 2", "فالتمرين ديالك")],
           [jusqua("شوف la courbe", "courbe_et_droite"), jusqua("كنحسبو g de x moins x", "difference"),
            jusqua("وكنديرو la factorisation", "factorise"), jusqua("le tableau de signes", "signe_g"), jusqua("la courbe فوق la droite", "zone"),
            jusqua("و l'escalier طالع", "escalier"), jusqua("إذن la suite croissante", "conclusion"), montre("فالتمرين ديالك", "centre:0")])

SIM5 = sim("ex_s8_5", "Question 5 : la limite, et la solution à écarter",
           "ℓ = f(ℓ) avec ℓ dans l'intervalle I : on écarte la solution hors de I.",
           S + "national.html?vue=g_limite", "ℓ = g(ℓ) : deux solutions, une seule dans I",
           "شوف: la suite croissante و majorée، إذن convergente. les conditions: g continue على I، l'image ديال I كاينة فيه، و u zéro فيه. إذن l égale g de l. l'équation كتعطي deux solutions: trois و moins un. moins un ماشي ف I، إذن la limite trois. فالتمرين ديالك: deux و trois، و trois ماشي ف zéro، deux، إذن la limite deux.",
           [("f(ℓ) = ℓ ⇔ ℓ = 2 ou ℓ = 3 ; 3 ∉ [0 ; 2] ⇒ ℓ = 2", "فالتمرين ديالك")],
           [jusqua("إذن convergente", "converge"), jusqua("les conditions", "continue"), jusqua("l'image ديال I", "stable"),
            jusqua("و u zéro فيه", "u0"), jusqua("إذن l égale g de l", "equation"), jusqua("deux solutions", "resoudre"),
            jusqua("moins un ماشي ف I", "choix"), montre("فالتمرين ديالك", "centre:0")])

FA1 = qcm("fa_s8_1", "Plus facile : le premier terme", "نتمرنو: حسب u un.",
          "u₀ = 0 et uₙ₊₁ = (uₙ² + 6)/5. Alors u₁ = …", ["6/5", "1", "6"], 0, [
              ("برافو! zéro au carré plus six، sur cinq، six cinquièmes.", "Juste : u₁ = (0 + 6)/5 = 6/5."),
              (("ما تقلقش. عوض u zéro ب zéro: zéro au carré plus six، sur cinq. عاود اختار.", "Remplace u₀ par 0. Réessaie."),
               ("الجواب: six cinquièmes.", "Réponse : 6/5.")),
              (("قريب! ولكن نسيتي تقسم على cinq. عاود اختار.", "Tu as oublié de diviser par 5. Réessaie."),
               ("الجواب: six cinquièmes.", "Réponse : 6/5."))],
          "u un égale ?")

FA2 = qcm("fa_s8_2", "Plus facile : l'image d'un intervalle", "سؤال ساهل: l'image ديال مجال ب fonction croissante.",
          "f est continue et croissante sur [0 ; 2], f(0) = 6/5, f(2) = 2. Alors f([0 ; 2]) = …", ["[6/5 ; 2]", "[0 ; 2]", "[2 ; 6/5]"], 0, [
              ("برافو! fonction croissante: من f de zéro حتى f de deux.", "Juste : [f(0) ; f(2)] = [6/5 ; 2]."),
              (("ما تقلقش. l'image ماشي هي المجال نفسو: خاص f de zéro و f de deux. عاود اختار.", "L'image n'est pas l'intervalle de départ. Réessaie."),
               ("الجواب: six cinquièmes، deux.", "Réponse : [6/5 ; 2].")),
              (("قريب! ولكن f croissante، الصغير هو f de zéro. عاود اختار.", "f est croissante : la plus petite borne est f(0). Réessaie."),
               ("الجواب: six cinquièmes، deux.", "Réponse : [6/5 ; 2]."))],
          "l'image de l'intervalle zéro، deux est ?")

FA3 = vrai_faux("fa_s8_3", "Plus facile : vrai ou faux", "f est strictement croissante sur [0 ; +∞[.", "سؤال ساهل: صحيح ولا غالط؟", [
    ("Si 0 ≤ uₙ < 2, alors f(0) ≤ f(uₙ) < f(2).", True, "f strictement croissante garde l'ordre, et l'inégalité stricte."),
    ("L'initialisation se fait avec u₁.", False, "La propriété commence à n = 0 : on vérifie u₀."),
    ("f(2) = 2.", True, "(4 + 6)/5 = 10/5 = 2.")])

FA4 = qcm("fa_s8_4", "Plus facile : le signe d'un produit", "سؤال ساهل على le signe.",
          "Si uₙ < 2, le produit (uₙ − 2)(uₙ − 3) est…", ["positif", "négatif", "nul"], 0, [
              ("برافو! جوج facteurs négatifs: le produit positif.", "Juste : deux facteurs négatifs, produit positif."),
              (("ما تقلقش. u n moins deux négatif، و u n moins trois حتى هو négatif. عاود اختار.", "Les deux facteurs sont négatifs. Réessaie."),
               ("الجواب: positif.", "Réponse : positif.")),
              (("قريب! ولكن u n صغر من deux، ماشي égal. عاود اختار.", "uₙ < 2 : aucun facteur n'est nul. Réessaie."),
               ("الجواب: positif.", "Réponse : positif."))],
          "si u n est plus petit que deux، le produit est ?")

FA5 = association("fa_s8_5", "Plus facile : garder la bonne solution", "Relie chaque solution de f(ℓ) = ℓ à son sort.",
                  "نتمرنو: شمن solution كنخليو؟", "Les termes sont dans [0 ; 2]. Relie chaque solution à ce qu'on en fait.",
                  [("1", "ℓ = 2"), ("2", "ℓ = 3")],
                  [("a", "gardée : c'est la limite"), ("b", "écartée : hors de [0 ; 2]")],
                  {"1": "a", "2": "b"},
                  {"1-a": ("Oui : 2 ∈ [0 ; 2].", "برافو: deux كاين ف zéro، deux."),
                   "1-b": ("2 est bien dans [0 ; 2].", "لا، deux كاين ف المجال."),
                   "2-a": ("3 n'est pas dans [0 ; 2] : la limite ne peut pas être 3.", "لا، trois ماشي ف zéro، deux."),
                   "2-b": ("Oui : 3 ∉ [0 ; 2].", "برافو: trois خارج المجال.")},
                  ("(1 ; a) (2 ; b) : ℓ ∈ [0 ; 2], donc ℓ = 2.", "la limite deux."))

EX = {
    "id": ID, "type": "exercice", "version": 1, "status": "published",
    "matiere": "mathematiques", "chapitre": "suites_definition", "cours": "math_ch3_suites_numeriques",
    "titre": "Suite uₙ₊₁ = f(uₙ) : encadrement, monotonie et limite à choisir", "niveau": "moyen", "duree_min": 30, "origine": ORIGINE,
    "competences": ["Calculer un terme de uₙ₊₁ = f(uₙ)", "Utiliser la croissance de f : f(I) ⊂ I",
                    "Démontrer un encadrement par récurrence", "Monotonie par le signe de f(x) − x",
                    "Convergence et limite par f(ℓ) = ℓ, en écartant la solution hors de I"],
    "enonce": {
        "intro": "Soit f la fonction définie sur ℝ par f(x) = (x² + 6)/5, (C_f) sa courbe et (Δ) la droite d'équation y = x. On considère la suite (uₙ) définie par u₀ = 0 et uₙ₊₁ = f(uₙ) pour tout entier naturel n.",
        "intro_dit": "دابا نقراو l'énoncé. f de x égale x carré plus six، sur cinq. la suite: u zéro égale zéro، و u n plus un égale f de u n.",
        "figures": [figure(6, 5, 0, "f", 3)],
        "donnees": ["f(x) = (x² + 6)/5", "u₀ = 0 ; uₙ₊₁ = f(uₙ)", "(Δ) : y = x"],
        "questions": [Q1, Q2, Q3, Q4, Q5]},
    "explication": deck("explication", "Explication animée", [SIM1, SIM2, SIM3, SIM4, SIM5]),
    "facile": deck("facile", "Plus facile, pour s'entraîner", [FA1, FA2, FA3, FA4, FA5]),
    "similaire": {"id": ID + "_b", "titre": "Même exercice, autres données", "enonce": {
        "intro": "Soit g la fonction définie sur ℝ par g(x) = (x² + 12)/7. On considère la suite (uₙ) définie par u₀ = 1 et uₙ₊₁ = g(uₙ) pour tout entier naturel n.",
        "intro_dit": "نفس التمرين، بأعداد أخرى: g de x égale x carré plus douze، sur sept، و u zéro égale un.",
        "figures": [figure(12, 7, 1, "g", 4)],
        "donnees": ["g(x) = (x² + 12)/7", "u₀ = 1 ; uₙ₊₁ = g(uₙ)"],
        "questions": [
            QS("1", "Calculer u₁ (valeur approchée à 10⁻³ près).",
               valeur("u₁", 13 / 7, "u₁ = g(1) = (1 + 12)/7 = 13/7 ≈ 1,857"),
               ["u₁ = g(u₀)", "13/7"], ["u₁ = 12/7"],
               [("1 : u₁ = g(1) = 13/7 ≈ 1,857", "treize septièmes")],
               "u un égale g de un، يعني treize septièmes، environ un virgule huit cent cinquante-sept.", 0.25),
            QS("2", "Montrer que g est strictement croissante sur [0 ; +∞[, puis que g([0 ; 3]) ⊂ [0 ; 3].",
               phrase("g′(x) = 2x/7 > 0 sur ]0 ; +∞[ : g strictement croissante sur [0 ; +∞[ ; g([0 ; 3]) = [g(0) ; g(3)] = [12/7 ; 3] ⊂ [0 ; 3]."),
               ["g′(x) = 2x/7", "g(3) = 3"], ["g([0 ; 3]) = [0 ; 3]"],
               [("2 : g′(x) = 2x/7 > 0 sur ]0 ; +∞[ ; g([0 ; 3]) = [12/7 ; 3] ⊂ [0 ; 3]", "strictement croissante")],
               "g prime positif: g strictement croissante. l'image ديال zéro، trois هي douze septièmes، trois.", 0.5),
            QS("3", "Montrer par récurrence que pour tout n ∈ ℕ : 0 ≤ uₙ < 3.",
               phrase("u₀ = 1 ∈ [0 ; 3[ ; si 0 ≤ uₙ < 3, g strictement croissante : 12/7 ≤ uₙ₊₁ < g(3) = 3 ; donc pour tout n, 0 ≤ uₙ < 3."),
               ["Initialisation", "Hérédité", "g(3) = 3"], ["uₙ₊₁ ≤ 3 seulement"],
               [("3 : u₀ = 1 ; si 0 ≤ uₙ < 3 alors g(0) ≤ uₙ₊₁ < g(3) = 3", "l'hérédité"),
                ("donc pour tout n, 0 ≤ uₙ < 3", "la conclusion")],
               "l'initialisation: u zéro égale un. l'hérédité ب g croissante. la conclusion: zéro inférieur ou égal u n صغر من trois.", 0.5),
            QS("4", "Vérifier que g(x) − x = (x − 3)(x − 4)/7, puis en déduire que (uₙ) est strictement croissante.",
               phrase("g(x) − x = (x² − 7x + 12)/7 = (x − 3)(x − 4)/7 ; uₙ < 3 : uₙ − 3 < 0 et uₙ − 4 < 0, donc uₙ₊₁ − uₙ > 0 : (uₙ) est strictement croissante."),
               ["(x − 3)(x − 4)", "uₙ − 3 < 0"], ["décroissante"],
               [("4 : g(x) − x = (x − 3)(x − 4)/7 ; uₙ₊₁ − uₙ > 0 : strictement croissante", "strictement croissante")],
               "g de x moins x، égale x moins trois، fois x moins quatre، sur sept. deux négatifs: positif. la suite strictement croissante.", 0.5),
            QS("5", "En déduire que (uₙ) est convergente et déterminer sa limite.",
               valeur("lim uₙ", 3, "croissante et majorée par 3 : convergente ; g continue sur [0 ; 3], g([0 ; 3]) ⊂ [0 ; 3] : g(ℓ) = ℓ ⇔ ℓ = 3 ou ℓ = 4 ; 4 ∉ [0 ; 3], donc lim uₙ = 3"),
               ["g(ℓ) = ℓ", "4 ∉ [0 ; 3]"], ["lim uₙ = 4"],
               [("5 : convergente ; g(ℓ) = ℓ ⇔ ℓ = 3 ou ℓ = 4 ; ℓ ∈ [0 ; 3], donc lim uₙ = 3", "la limite égale trois")],
               "convergente. g de l égale l: trois ولا quatre. quatre ماشي ف المجال، إذن la limite égale trois.", 0.75)]}}
}

if __name__ == "__main__":
    ecrire(EX)
