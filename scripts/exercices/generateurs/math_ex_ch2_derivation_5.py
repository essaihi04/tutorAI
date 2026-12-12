# Exercice de maths, ch. 2 (dérivation et étude des fonctions), niveau MOYEN (le niveau du national) :
# polynôme de degré 3 : f′ factorisée, variations, f″ et concavité, point d'inflexion, tangente au point d'inflexion,
# centre de symétrie.
# Sources comparées (lecture seule, rien de copié) :
#  - exploration/derivation_etude_fonctions.json : cas types montrer_derivee, signe_derivee_variations, point_inflexion,
#    tangente_equation ; pièges « point d'inflexion = solution de f″(x) = 0 », « donner l'abscisse quand on demande le
#    point », « centre de symétrie sans la condition (2a − x) ∈ Df » ; erreurs_examen (point d'inflexion).
#  - vidéos des profs (maths variés : concavité ; Prof fati : carte du chapitre ; Mouad Tahiri : résumé, symétrie).
#  - nationaux 2016-2025 : point d'inflexion dans 11 sujets ; symétrie 0 au national mais présente aux contrôles
#    (fonctions ln/exp, non reprises).
#  - séries en ligne repérées (titres et résumés de recherche ; sites non joignables depuis la session) : Lycée Mohammed
#    Serraj (monstremath : exercice 5, concavité et points d'inflexion), talamidi exercices non corrigés 2 (point
#    d'inflexion), alloschool (polynômes), cours Atmani (moutamadris) : le polynôme de degré 3 symétrique par rapport à
#    son point d'inflexion est l'exercice classique.
# Différent de l'exemple du cours (x³ − 3x, inflexion en O).
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from _commun import *  # noqa

D = "/media/simulations/maths/derivation-tableau/"
ID = "math_ex_ch2_derivation_5"


def figure(nom, expr, xmin, xmax, ymin, ymax, ix, iy, titre, pt="I"):
    return {"type": "courbe", "titre": titre,
            "axes": {"x": {"min": xmin, "max": xmax, "nom": "x", "graduations": list(range(int(xmin) + 1, int(xmax) + 1))},
                     "y": {"min": ymin, "max": ymax, "nom": "y", "graduations": list(range(int(ymin) + 1, int(ymax) + 1, 2 if ymax - ymin <= 12 else 6))}},
            "legende": f"Allure de ({nom}) ; le point {pt} d'abscisse {str(ix).replace('-', '−')} sera étudié.",
            "elements": [{"f": "courbe", "expr": expr, "de": xmin, "a": xmax, "couleur": "cyan", "texte": f"({nom})", "texte_x": xmax - 0.4, "pos": "no"},
                         {"f": "point", "at": [ix, iy], "couleur": "jaune", "t": pt, "pos": "ne"}]}


Q1 = {"id": "1", "texte": "Montrer que pour tout x de ℝ : f′(x) = 3(x − 1)(x − 3).",
      "texte_dit": "السؤال un: بين بلي لكل x من R: f prime de x égale trois، facteur de x moins un، facteur de x moins trois.",
      "reponse": phrase("f est dérivable sur ℝ ; f′(x) = 3x² − 12x + 9 = 3(x² − 4x + 3) = 3(x − 1)(x − 3)."),
      "clavier": {"aides": ["f′(x) = 3x² − 12x + 9", "3(x² − 4x + 3)", "(x − 1)(x − 3)"], "pieges": ["3x² − 12x + 9 − 2", "3(x + 1)(x + 3)"]},
      "aides": [aide("Dérive terme à terme ; la constante −2 donne 0.", "derive كل terme بوحدو؛ la constante moins deux كتعطي zéro."),
                aide("Mets 3 en facteur ; 1 est une racine évidente de x² − 4x + 3 (1 − 4 + 3 = 0).",
                     "خرج trois facteur. un هو racine évidente ديال x carré moins quatre x plus trois: un moins quatre plus trois، égale zéro.")],
      "correction": correction([
          ("1 : f est dérivable sur ℝ et f′(x) = 3x² − 12x + 9", "trois x carré moins douze x plus neuf"),
          ("= 3(x² − 4x + 3)", "كنخرجو trois facteur"),
          ("= 3(x − 1)(x − 3)  (car (x − 1)(x − 3) = x² − 4x + 3)", "x moins un، fois، x moins trois")],
          "السؤال un. f dérivable sur R، و f prime de x égale trois x carré moins douze x plus neuf. كنخرجو trois facteur: x carré moins quatre x plus trois. un racine évidente، وكيتفك: x moins un، fois، x moins trois. ونشر كيرجعنا لنفس الشي."),
      "explication": "ex_d5_1", "facile": "fa_d5_1"}

Q2 = {"id": "2", "texte": "Sachant que lim f(x) = −∞ en −∞ et lim f(x) = +∞ en +∞, dresser le tableau de variations de f.",
      "texte_dit": "السؤال deux: عارفين بلي la limite ف moins l'infini هي moins l'infini، وف plus l'infini هي plus l'infini. دير le tableau de variations ديال f.",
      "reponse": phrase("f′ a le signe de (x − 1)(x − 3) : + sur ]−∞ ; 1[, − sur ]1 ; 3[, + sur ]3 ; +∞[ ; f(1) = 2 (maximum local), f(3) = −2 (minimum local) ; f : −∞ ↗ 2 ↘ −2 ↗ +∞."),
      "clavier": {"aides": ["f(1) = 2", "f(3) = −2", "↗", "↘"], "pieges": ["f(1) = −2", "f(3) = 2"]},
      "aides": [aide("3 > 0 : f′(x) a le signe de (x − 1)(x − 3), positif à l'extérieur des racines.",
                     "trois positif: f prime عندها le signe ديال، x moins un، fois، x moins trois: positif برا من les racines."),
                aide("Calcule f(1) et f(3) pour le bout des flèches.", "حسب f de un و f de trois باش تكتب الراس ديال les flèches.")],
      "correction": correction([
          ("2 : f′(x) a le signe de (x − 1)(x − 3) : + sur ]−∞ ; 1[, − sur ]1 ; 3[, + sur ]3 ; +∞[", "le signe ديال f prime"),
          ("f(1) = 1 − 6 + 9 − 2 = 2 ;  f(3) = 27 − 54 + 27 − 2 = −2", "f de un égale deux"),
          ("f : −∞ ↗ 2 ↘ −2 ↗ +∞", "le tableau")],
          "السؤال deux. le signe ديال f prime: positif قبل un، négatif بين un و trois، و positif من بعد trois. f de un égale deux، و f de trois égale moins deux. le tableau: طالعة من moins l'infini حتى deux، هابطة حتى moins deux، ومن بعد طالعة حتى plus l'infini."),
      "explication": "ex_d5_2", "facile": "fa_d5_2"}

Q3 = {"id": "3", "texte": "Calculer f″(x), étudier la concavité de (C) et montrer que le point I(2 ; 0) est un point d'inflexion de (C).",
      "texte_dit": "السؤال trois: حسب f seconde de x، درس la concavité ديال la courbe، وبين بلي النقطة I، اللي الإحداثيات ديالها deux و zéro، point d'inflexion.",
      "reponse": phrase("f″(x) = 6x − 12 = 6(x − 2) : f″ < 0 sur ]−∞ ; 2[, (C) concave ; f″ > 0 sur ]2 ; +∞[, (C) convexe. f″ s'annule en 2 en changeant de signe et f(2) = 0 : I(2 ; 0) est un point d'inflexion."),
      "clavier": {"aides": ["f″(x) = 6x − 12", "6(x − 2)", "s'annule en changeant de signe", "f(2) = 0", "concave", "convexe"], "pieges": ["f″(2) = 0 donc inflexion", "f″(x) = 6x"]},
      "aides": [aide("f″ est la dérivée de f′(x) = 3x² − 12x + 9.", "f seconde هي la dérivée ديال f prime: trois x carré moins douze x plus neuf."),
                aide("Étudie le signe de 6(x − 2) de part et d'autre de 2. Pour l'inflexion, il faut « s'annule EN CHANGEANT DE SIGNE », et le point doit être sur (C) : calcule f(2).",
                     "شوف le signe ديال six، facteur de x moins deux، قبل deux ومن بعد. باش يكون point d'inflexion، خاص f seconde، s'annule en changeant de signe، و النقطة تكون على la courbe: حسب f de deux.")],
      "correction": correction([
          ("3 : f″(x) = 6x − 12 = 6(x − 2)", "f seconde de x égale six x moins douze"),
          ("f″(x) < 0 sur ]−∞ ; 2[ : (C) concave ;  f″(x) > 0 sur ]2 ; +∞[ : (C) convexe", "concave"),
          ("f″ s'annule en 2 en changeant de signe et f(2) = 8 − 24 + 18 − 2 = 0", "s'annule en deux en changeant de signe"),
          ("donc I(2 ; 0) est un point d'inflexion de (C)", "point d'inflexion")],
          "السؤال trois. f seconde de x égale six x moins douze، يعني six، facteur de x moins deux. قبل deux négative: la courbe concave. من بعد deux positive: la courbe convexe. f seconde، s'annule en deux en changeant de signe، و f de deux égale zéro. إذن I، deux، zéro، est un point d'inflexion."),
      "explication": "ex_d5_3", "facile": "fa_d5_3"}

Q4 = {"id": "4", "texte": "Déterminer une équation de la tangente (T) à (C) au point I.",
      "texte_dit": "السؤال quatre: لقا l'équation ديال la tangente T ل la courbe فالنقطة I.",
      "reponse": phrase("f′(2) = 3(1)(−1) = −3 ; (T) : y = f′(2)(x − 2) + f(2) = −3(x − 2) + 0, soit y = −3x + 6."),
      "clavier": {"aides": ["y = f′(2)(x − 2) + f(2)", "f′(2) = −3", "y ="], "pieges": ["f′(2) = 3", "y = −3x"]},
      "aides": [aide("Calcule f′(2) avec la forme factorisée de la question 1.", "حسب f prime de deux بالشكل ديال السؤال un."),
                aide("Applique y = f′(2)(x − 2) + f(2), avec f(2) = 0.", "طبق: y égale f prime de deux، facteur de x moins deux، plus f de deux، و f de deux égale zéro.")],
      "correction": correction([
          ("4 : f′(2) = 3 × (2 − 1)(2 − 3) = −3", "f prime de deux égale moins trois"),
          ("(T) : y = −3(x − 2) + 0", "moins trois، facteur de x moins deux"),
          ("(T) : y = −3x + 6", "y égale moins trois x plus six")],
          "السؤال quatre. trois، fois un، fois moins un، كيعطي moins trois: إذن f prime de deux égale moins trois. l'équation: y égale moins trois، facteur de x moins deux، plus zéro. إذن y égale moins trois x plus six. وفهاد النقطة la tangente كتقطع la courbe، حيت point d'inflexion."),
      "explication": "ex_d5_4", "facile": "fa_d5_4"}

Q5 = {"id": "5", "texte": "Montrer que pour tout x de ℝ : f(4 − x) + f(x) = 0. En déduire que I est un centre de symétrie de (C).",
      "texte_dit": "السؤال cinq: بين بلي لكل x من R: f de quatre moins x، plus f de x، égale zéro. واستنتج بلي I centre de symétrie ديال la courbe.",
      "reponse": phrase("Pour tout x réel, 4 − x ∈ ℝ. f(x) = (x − 2)³ − 3(x − 2), donc f(4 − x) = (2 − x)³ − 3(2 − x) = −[(x − 2)³ − 3(x − 2)] = −f(x) : f(4 − x) + f(x) = 0 = 2 × 0, donc I(2 ; 0) est un centre de symétrie de (C)."),
      "clavier": {"aides": ["(4 − x) ∈ ℝ", "f(2a − x) + f(x) = 2b", "a = 2, b = 0", "(x − 2)³ − 3(x − 2)"], "pieges": ["f(4 − x) = f(x)", "oublier (4 − x) ∈ Df"]},
      "aides": [aide("Un centre Ω(a ; b) : (2a − x) ∈ Df et f(2a − x) + f(x) = 2b. Ici a = 2, b = 0.",
                     "centre de symétrie oméga، a و b: deux a moins x فالمجال، و f de deux a moins x، plus f de x، égale deux b. هنا a égale deux و b égale zéro."),
                aide("Astuce : vérifie que f(x) = (x − 2)³ − 3(x − 2) en développant, puis remplace x par 4 − x : x − 2 devient 2 − x.",
                     "حيلة: تأكد بلي f de x égale، x moins deux au cube، moins trois، facteur de x moins deux. ومن بعد عوض x ب quatre moins x: x moins deux كتولي deux moins x.")],
      "correction": correction([
          ("5 : pour tout x ∈ ℝ, (4 − x) ∈ ℝ", "quatre moins x فالمجال"),
          ("f(x) = (x − 2)³ − 3(x − 2) (on développe pour vérifier)", "x moins deux au cube"),
          ("f(4 − x) = (2 − x)³ − 3(2 − x) = −f(x)", "f de quatre moins x égale moins f de x"),
          ("f(4 − x) + f(x) = 0 = 2 × 0 : I(2 ; 0) est un centre de symétrie de (C)", "centre de symétrie")],
          "السؤال cinq. لكل x، quatre moins x فالمجال. كنكتبو f de x égale، x moins deux au cube، moins trois، facteur de x moins deux، ونشر كيتأكدنا. ملي كنعوضو x ب quatre moins x، x moins deux كتولي deux moins x، وكنلقاو f de quatre moins x égale moins f de x. إذن المجموع égale zéro، يعني deux fois zéro. إذن I، deux، zéro، centre de symétrie."),
      "explication": "ex_d5_5", "facile": "fa_d5_5"}

SIM1 = sim("ex_d5_1", "Question 1 : dériver puis factoriser",
           "f′ factorisée : son signe se lit facteur par facteur.",
           D + "calculs.html?vue=va3", "Le calcul de f′ pour x³ − 3x au tableau",
           "نشوفو la méthode على هاد l'exemple: f de x égale x au cube moins trois x. f dérivable sur R. f prime de x égale trois x carré moins trois. كنخرجو trois facteur، و x carré moins un كيتفك: x moins un، fois، x plus un. فالتمرين ديالك: derive، خرج trois، و لقا les racines ديال le trinôme.",
           [("dériver, factoriser par 3", "كنخرجو trois facteur")],
           [jusqua("نشوفو la méthode", "derivable"), jusqua("كنخرجو trois facteur", "factorise"), montre("كنخرجو trois facteur", "centre:0"), jusqua("فالتمرين ديالك", "phrase")])

SIM2 = sim("ex_d5_2", "Question 2 : le tableau de variations",
           "f′ > 0 : ↗ ; f′ < 0 : ↘ ; les extremums au bout des flèches.",
           D + "variations.html?vue=glisse", "La courbe de x³ − 3x et son tableau qui se remplit",
           "نشوفو على هاد l'exemple: x au cube moins trois x. النقطة P كتطلع، f prime positive. فالقمة، f prime égale zéro، و f de moins un égale deux. من بعد كتهبط حتى القاع، f de un égale moins deux، ومن بعد كتطلع. le tableau كامل. فالتمرين ديالك: الأعداد هوما un و trois.",
           [("+ ↗ ; − ↘", "f prime positive")],
           [jusqua("النقطة P كتطلع", "monte"), montre("f prime positive", "centre:0"), jusqua("فالقمة", "sommet"), jusqua("من بعد كتهبط حتى القاع", "creux"),
            jusqua("le tableau كامل", "tableau_complet")])

SIM3 = sim("ex_d5_3", "Question 3 : la tangente roule, concavité et inflexion",
           "f″ < 0 : concave ; f″ > 0 : convexe ; f″ s'annule en changeant de signe : inflexion.",
           D + "concavite.html?vue=roule", "Une tangente roule sur la courbe de x³ − 3x",
           "نشوفو على هاد l'exemple: x au cube moins trois x. la tangente كتدور على la courbe. فاليسار، la courbe تحت la tangente: concave. ف zéro، la tangente كتقطع la courbe: هادا هو le point d'inflexion. فاليمين، la courbe فوق la tangente: convexe. الحساب: f seconde de x égale six x: négative قبل zéro، positive من بعد. f seconde، s'annule en changeant de signe. فالتمرين ديالك: f seconde de x égale six، facteur de x moins deux.",
           [("f″ < 0 : concave ; f″ > 0 : convexe", "الحساب"), ("f″ s'annule en changeant de signe ⇒ inflexion", "f seconde، s'annule en changeant de signe")],
           [jusqua("فاليسار", "courbe_sous_tangente"), jusqua("ف zéro، la tangente كتقطع la courbe", "tangente_traverse"), {"mot": "ف zéro، la tangente كتقطع la courbe", "repere": "point_i"},
            jusqua("فاليمين", "courbe_au_dessus"), jusqua("الحساب", "ligne_f_seconde"), montre("الحساب", "centre:0"), montre("f seconde، s'annule en changeant de signe", "centre:1")])

SIM4 = sim("ex_d5_4", "Question 4 : la tangente au point d'inflexion",
           "Au point d'inflexion, la tangente traverse la courbe.",
           D + "concavite.html?vue=roule", "La tangente en I(0 ; 0) à la courbe de x³ − 3x",
           "نشوفو على هاد l'exemple: النقطة ديال le contact ف zéro. la tangente هي y égale moins trois x: la pente ديالها f prime de zéro، égale moins trois. شوف: على اليسار la courbe تحت la tangente، وعلى اليمين فوقها. la tangente كتقطع la courbe فالنقطة ديال l'inflexion. فالتمرين ديالك: حسب f prime de deux و f de deux، وطبق l'équation ديال la tangente.",
           [("(T) : y = f′(x₀)(x − x₀) + f(x₀)", "la tangente هي y égale moins trois x")],
           [regle("نشوفو على هاد l'exemple", x_t=0), jusqua("la tangente هي y égale moins trois x", "tangente_traverse"),
            montre("la tangente هي y égale moins trois x", "centre:0"), {"mot": "la tangente كتقطع la courbe", "repere": "point_i"}])

SIM5 = sim("ex_d5_5", "Question 5 : centre de symétrie",
           "Ω(a ; b) : (2a − x) ∈ Df et f(2a − x) + f(x) = 2b.",
           D + "symetrie.html?vue=centre", "M et M′ d'abscisses x et 4 − x : leur milieu est Ω",
           "نشوفو على هاد l'exemple: x plus un، sur x moins deux، و النقطة oméga، deux، un. ناخدو M فx، و M prime ف quatre moins x. الوسط ديال القطعة ديما على oméga. الحساب: f de quatre moins x، plus f de x، égale deux، يعني deux fois un. القاعدة: deux a moins x فالمجال، و f de deux a moins x، plus f de x، égale deux b. فالتمرين ديالك: a égale deux، و b égale zéro.",
           [("(2a − x) ∈ Df et f(2a − x) + f(x) = 2b", "القاعدة")],
           [jusqua("نشوفو على هاد l'exemple", "omega_place"), {"mot": "نشوفو على هاد l'exemple", "repere": "omega"},
            jusqua("ناخدو M فx", "deux_points"), jusqua("الوسط ديال القطعة", "milieu_sur_omega"), {"mot": "الوسط ديال القطعة", "repere": "milieu"},
            jusqua("القاعدة", "relation_ecrite"), montre("القاعدة", "centre:0")])

FA1 = qcm("fa_d5_1", "Plus facile : la racine évidente", "سؤال ساهل على la factorisation.",
          "x² − 4x + 3 est égal à…", ["(x − 1)(x − 3)", "(x + 1)(x + 3)", "(x − 1)(x + 3)"], 0, [
              ("برافو! x moins un، fois، x moins trois: نشرو، كنلقاو x carré moins quatre x plus trois.", "Juste : (x − 1)(x − 3) = x² − 4x + 3."),
              (("قريب! نشرو: x carré plus quatre x plus trois، le signe ديال quatre x غالط. عاود اختار.", "(x + 1)(x + 3) = x² + 4x + 3. Réessaie."),
               ("الجواب: x moins un، fois، x moins trois.", "Réponse : (x − 1)(x − 3).")),
              (("ما تقلقش. نشرو: x carré plus deux x moins trois. عاود اختار.", "(x − 1)(x + 3) = x² + 2x − 3. Réessaie."),
               ("الجواب: x moins un، fois، x moins trois.", "Réponse : (x − 1)(x − 3)."))],
          "x carré moins quatre x plus trois est égal à ?")

FA2 = association("fa_d5_2", "Plus facile : les extremums", "Relie chaque nombre à son rôle.",
                  "نتمرنو: ربط كل عدد مع الدور ديالو.", "Relie chaque élément à sa valeur.",
                  [("1", "maximum local"), ("2", "minimum local")],
                  [("a", "f(1) = 2"), ("b", "f(3) = −2"), ("c", "f(2) = 0")],
                  {"1": "a", "2": "b"},
                  {"1-a": ("Oui : f′ passe de + à − en 1.", "برافو: ف un، f prime كتبدل من plus ل moins."),
                   "1-b": ("En 3, f′ passe de − à + : c'est un minimum.", "لا، ف trois f prime كتبدل من moins ل plus: هادا minimum."),
                   "1-c": ("En 2, f′ ne s'annule pas : f′(2) = −3.", "لا، f prime de deux égale moins trois، ماشي zéro."),
                   "2-a": ("En 1, f′ passe de + à − : c'est un maximum.", "لا، ف un هادا maximum."),
                   "2-b": ("Oui : f′ passe de − à + en 3.", "برافو: ف trois، f prime كتبدل من moins ل plus."),
                   "2-c": ("En 2, c'est le point d'inflexion, pas un extremum.", "لا، ف deux كاين le point d'inflexion، ماشي extremum.")},
                  ("(1 ; a) (2 ; b) : maximum local 2, minimum local −2.", "maximum local deux، و minimum local moins deux."))

FA3 = vrai_faux("fa_d5_3", "Plus facile : vrai ou faux", "f″(x) = 6(x − 2).", "سؤال ساهل: صحيح ولا غالط؟", [
    ("I est un point d'inflexion parce que f″(2) = 0, cela suffit.", False, "Il faut que f″ s'annule EN CHANGEANT DE SIGNE."),
    ("f″ change de signe en 2 : (C) passe de concave à convexe.", True, "f″ < 0 avant 2, f″ > 0 après."),
    ("Sur ]2 ; +∞[, (C) est convexe.", True, "f″(x) = 6(x − 2) > 0 quand x > 2.")])

FA4 = qcm("fa_d5_4", "Plus facile : la pente en I", "سؤال ساهل على la pente.",
          "La pente de la tangente en I(2 ; 0) est f′(2) = …", ["3", "0", "−3"], 2, [
              (("قريب! حسب مزيان: trois، fois un، fois moins un. عاود اختار.", "3 × 1 × (−1) = −3. Réessaie."),
               ("الجواب: moins trois.", "Réponse : −3.")),
              (("ما تقلقش. f prime de deux ماشي zéro: zéro كتكون ف un و trois. عاود اختار.", "f′ s'annule en 1 et 3, pas en 2. Réessaie."),
               ("الجواب: moins trois.", "Réponse : −3.")),
              ("برافو! trois، fois un، fois moins un، égale moins trois.", "Juste : f′(2) = −3.")],
          "La pente de la tangente en I est ?")

FA5 = qcm("fa_d5_5", "Plus facile : la formule du centre", "سؤال ساهل على centre de symétrie.",
          "I(2 ; 0) est centre de symétrie de (C) si, pour tout x…", ["f(4 − x) = f(x)", "f(4 − x) + f(x) = 0", "f(2 − x) + f(x) = 2"], 1, [
              (("قريب! f de quatre moins x égale f de x كتعطي axe de symétrie، ماشي centre. عاود اختار.", "f(4 − x) = f(x) donne un axe. Réessaie."),
               ("الجواب: f de quatre moins x، plus f de x، égale zéro، حيت deux b égale zéro.", "Réponse : f(4 − x) + f(x) = 2 × 0 = 0.")),
              ("برافو! a égale deux، و b égale zéro: deux b égale zéro.", "Juste : f(2a − x) + f(x) = 2b avec a = 2, b = 0."),
              (("ما تقلقش. deux a moins x هنا هو quatre moins x، و deux b هو zéro. عاود اختار.", "2a − x = 4 − x et 2b = 0. Réessaie."),
               ("الجواب: f de quatre moins x، plus f de x، égale zéro.", "Réponse : f(4 − x) + f(x) = 0."))],
          "I est centre de symétrie si ?")

EX = {
    "id": ID, "type": "exercice", "version": 1, "status": "published",
    "matiere": "mathematiques", "chapitre": "derivation_etude_fonctions", "cours": "math_ch2_derivation_etude_fonctions",
    "titre": "Concavité, point d'inflexion et centre de symétrie", "niveau": "moyen", "duree_min": 35, "origine": ORIGINE,
    "competences": ["Montrer que f′(x) = une forme donnée", "Dresser un tableau de variations", "Étudier la concavité et un point d'inflexion", "Écrire la tangente en un point", "Justifier un centre de symétrie"],
    "enonce": {
        "intro": "On considère la fonction f définie sur ℝ par f(x) = x³ − 6x² + 9x − 2, et (C) sa courbe représentative dans un repère orthonormé.",
        "intro_dit": "دابا نقراو l'énoncé. f معرفة على R: f de x égale x au cube moins six x carré plus neuf x moins deux. و C هي la courbe ديالها.",
        "figures": [figure("C", "x^3-6*x^2+9*x-2", -0.5, 4.5, -4, 4, 2, 0, "Allure de (C) : f(x) = x³ − 6x² + 9x − 2")],
        "donnees": ["f(x) = x³ − 6x² + 9x − 2, pour tout x réel", "lim f(x) = −∞ en −∞, lim f(x) = +∞ en +∞"],
        "questions": [Q1, Q2, Q3, Q4, Q5]},
    "explication": deck("explication", "Explication animée", [SIM1, SIM2, SIM3, SIM4, SIM5]),
    "facile": deck("facile", "Plus facile, pour s'entraîner", [FA1, FA2, FA3, FA4, FA5]),
    "similaire": {"id": ID + "_b", "titre": "Même exercice, autres données", "enonce": {
        "intro": "On considère la fonction g définie sur ℝ par g(x) = x³ + 3x² − 9x, et (C′) sa courbe ; on admet lim g = −∞ en −∞ et +∞ en +∞.",
        "intro_dit": "نفس التمرين، بدالة أخرى: g de x égale x au cube plus trois x carré moins neuf x.",
        "figures": [figure("C′", "x^3+3*x^2-9*x", -4.5, 2.5, -8, 30, -1, 11, "Allure de (C′) : g(x) = x³ + 3x² − 9x", pt="J")],
        "donnees": ["g(x) = x³ + 3x² − 9x, pour tout x réel"],
        "questions": [
            {"id": "1", "texte": "Montrer que g′(x) = 3(x − 1)(x + 3).",
             "reponse": phrase("g′(x) = 3x² + 6x − 9 = 3(x² + 2x − 3) = 3(x − 1)(x + 3)."),
             "clavier": {"aides": ["3x² + 6x − 9", "3(x² + 2x − 3)"], "pieges": ["3(x + 1)(x − 3)"]},
             "correction": correction([("1 : g′(x) = 3x² + 6x − 9 = 3(x² + 2x − 3) = 3(x − 1)(x + 3)", "trois x carré plus six x moins neuf")],
                                      "g prime de x égale trois x carré plus six x moins neuf، يعني trois، facteur de x moins un، facteur de x plus trois.")},
            {"id": "2", "texte": "Dresser le tableau de variations de g.",
             "reponse": phrase("g′ : + sur ]−∞ ; −3[, − sur ]−3 ; 1[, + sur ]1 ; +∞[ ; g(−3) = 27, g(1) = −5 ; g : −∞ ↗ 27 ↘ −5 ↗ +∞."),
             "clavier": {"aides": ["g(−3) = 27", "g(1) = −5"], "pieges": ["g(−3) = −27"]},
             "correction": correction([("2 : g(−3) = −27 + 27 + 27 = 27 ; g(1) = 1 + 3 − 9 = −5", "g de moins trois égale vingt-sept"),
                                       ("g : −∞ ↗ 27 ↘ −5 ↗ +∞", "le tableau")],
                                      "g de moins trois égale vingt-sept، و g de un égale moins cinq. le tableau: طالعة حتى vingt-sept، هابطة حتى moins cinq، ومن بعد طالعة.")},
            {"id": "3", "texte": "Calculer g″(x), étudier la concavité de (C′) et montrer que J(−1 ; 11) est un point d'inflexion.",
             "reponse": phrase("g″(x) = 6x + 6 = 6(x + 1) : concave sur ]−∞ ; −1[, convexe sur ]−1 ; +∞[ ; g″ s'annule en −1 en changeant de signe et g(−1) = 11 : J(−1 ; 11) point d'inflexion."),
             "clavier": {"aides": ["g″(x) = 6(x + 1)", "g(−1) = 11"], "pieges": ["g″(−1) = 0 suffit"]},
             "correction": correction([("3 : g″(x) = 6(x + 1) : − sur ]−∞ ; −1[ (concave), + sur ]−1 ; +∞[ (convexe)", "g seconde de x égale six"),
                                       ("g″ s'annule en −1 en changeant de signe, g(−1) = −1 + 3 + 9 = 11 : J(−1 ; 11) point d'inflexion", "point d'inflexion")],
                                      "g seconde de x égale six، facteur de x plus un. g seconde، s'annule en moins un، en changeant de signe، و g de moins un égale onze. إذن J est un point d'inflexion.")},
            {"id": "4", "texte": "Déterminer une équation de la tangente à (C′) au point J.",
             "reponse": phrase("g′(−1) = 3(−2)(2) = −12 ; y = −12(x + 1) + 11, soit y = −12x − 1."),
             "clavier": {"aides": ["g′(−1) = −12", "y = g′(−1)(x + 1) + g(−1)"], "pieges": ["y = −12x + 11"]},
             "correction": correction([("4 : g′(−1) = −12 ; y = −12(x + 1) + 11 = −12x − 1", "y égale moins douze x moins un")],
                                      "g prime de moins un égale moins douze. y égale moins douze، facteur de x plus un، plus onze، يعني y égale moins douze x moins un.")},
            {"id": "5", "texte": "Montrer que pour tout x : g(−2 − x) + g(x) = 22. En déduire que J est centre de symétrie de (C′).",
             "reponse": phrase("(−2 − x) ∈ ℝ ; g(x) = (x + 1)³ − 12(x + 1) + 11, donc g(−2 − x) = −(x + 1)³ + 12(x + 1) + 11 et g(−2 − x) + g(x) = 22 = 2 × 11 : J(−1 ; 11) centre de symétrie."),
             "clavier": {"aides": ["g(2a − x) + g(x) = 2b", "a = −1, b = 11"], "pieges": ["g(−2 − x) = g(x)"]},
             "correction": correction([("5 : g(x) = (x + 1)³ − 12(x + 1) + 11", "x plus un au cube"),
                                       ("g(−2 − x) + g(x) = 22 = 2 × 11 : J(−1 ; 11) est un centre de symétrie de (C′)", "centre de symétrie")],
                                      "كنكتبو g de x égale، x plus un au cube، moins douze، facteur de x plus un، plus onze. ملي كنعوضو x ب moins deux moins x، x plus un كتولي moins، x plus un. المجموع كيعطي vingt-deux، يعني deux fois onze. إذن J centre de symétrie.")}]}}
}
ecrire(EX)
