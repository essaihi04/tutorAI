# Exercice de maths (ch. 1, limites et continuité) — niveau MOYEN (niveau du national) : théorème des valeurs
# intermédiaires — solution unique α, encadrement, signe de f (la dichotomie, hors cadre depuis le 15/11/2026,
# est remplacée par un seul encadrement donné : 0 < α < 0,5 ; audit cadre 13/12 : la question « 0,25 < α < 0,5 »,
# second encadrement qui refaisait la dichotomie, est retirée — le national ne demande qu'un encadrement).
# Sources comparées (lues, rien de copié) :
#  - exploration limites_continuite.json : cas_types tvi_unicite / dichotomie / exploiter_alpha ; redaction_nationale
#    « tvi_unicite_segment » et « dichotomie » ; erreurs_examen « solution unique α » (une des trois conditions manque,
#    « strictement », α dans le fermé) ; pièges « monotone » sans « strictement », « mauvaise moitié » en dichotomie ;
#  - vidéos des profs (Chadyyy contrôle complet PhSC-Ghwt1g ; exercice bilan de -C8NBroUPNM ; Aderdour Mustapha :
#    dichotomie en tableau à trois colonnes) ;
#  - nationaux : 2020 N, 2020 R, 2024 N, 2025 N (solution unique α dans un intervalle, 0,5 à 0,75 point) — fonctions
#    avec ln et exp, rien repris ; la dichotomie n'y tombe pas (devoirs surveillés) ;
#  - séries en ligne (sommaires lus par recherche) : Talamidi séries 1 et 2 (TVI « admet au moins une solution »),
#    Pr. Haddad (sigmaths), Moutamadris résumé 2bac PC/SVT, Alloschool cours « TVI et applications ».
import sys
from _commun import *

ID = "math_ex_ch1_continuite_4"
SIGNE_D = "/media/simulations/maths/limites-continuite-tableau/national.html?vue=q2_signe"
ALPHA = "/media/simulations/maths/limites-continuite-tableau/traversee.html?vue=alpha"
ENC = "/media/simulations/maths/limites-continuite-tableau/national.html?vue=q3_encadrement"
UNE = "/media/simulations/maths/limites-continuite-tableau/traversee.html?vue=une"
SIGNE = "/media/simulations/maths/limites-continuite-tableau/traversee.html?vue=signe"


def figure(expr, nom, ymin, ymax):
    return {"type": "courbe", "titre": f"La courbe de {nom} sur [0 ; 1]",
            "axes": {"x": {"min": -0.1, "max": 1.15, "nom": "x", "graduations": [0, 0.5, 1]},
                     "y": {"min": ymin, "max": ymax, "nom": "y", "graduations": list(range(int(ymin), int(ymax) + 1))}},
            "legende": "La courbe descend de x = 0 à x = 1 et coupe l'axe des abscisses une seule fois.",
            "elements": [{"f": "courbe", "expr": expr, "de": 0, "a": 1, "couleur": "cyan", "texte": "(C_f)", "texte_x": 0.85, "pos": "ne"},
                         {"f": "repere", "x": 1, "couleur": "faible"}]}


EX = {
  "id": ID, "type": "exercice", "version": 1, "status": "published",
  "matiere": "mathematiques", "chapitre": "limites_continuite", "cours": "math_ch1_limites_continuite",
  "titre": "Une solution unique α : existence, encadrement, signe de f", "niveau": "moyen", "duree_min": 20,
  "origine": ORIGINE,
  "competences": ["Étudier le sens de variation avec le signe de f′", "Appliquer le théorème des valeurs intermédiaires (solution unique)",
                  "Encadrer α (images de signes contraires)", "Déduire le signe de f à partir de α"],
  "enonce": {
    "intro": "On considère la fonction f définie sur ℝ par f(x) = x³ − 3x + 1. On étudie f sur l'intervalle [0 ; 1].",
    "intro_dit": "دابا نقراو l'énoncé. f de x égale x cube، moins trois x، plus un. غادي نخدمو على l'intervalle من zéro حتى un.",
    "figures": [figure("x^3-3*x+1", "f", -1, 1)],
    "donnees": ["f(x) = x³ − 3x + 1, x ∈ ℝ", "intervalle d'étude : [0 ; 1]"],
    "questions": [
      {"id": "1", "texte": "Calculer f′(x), puis montrer que f est strictement décroissante sur [0 ; 1].",
       "texte_dit": "السؤال un: حسب f prime de x، ومن بعد montrer que f est strictement décroissante sur l'intervalle zéro، un.",
       "reponse": phrase("f′(x) = 3x² − 3 = 3(x − 1)(x + 1) ; pour x ∈ [0 ; 1[, x − 1 < 0 et x + 1 > 0, donc f′(x) < 0 (et f′(1) = 0) : f est strictement décroissante sur [0 ; 1]."),
       "clavier": {"aides": ["f′(x) = 3x² − 3", "3(x − 1)(x + 1)", "f′(x) < 0", "strictement décroissante"], "pieges": ["f′(x) = 3x² − 3x", "décroissante"]},
       "aides": [aide("La dérivée de x³ est 3x², celle de −3x est −3, celle de 1 est 0. Puis factorise 3x² − 3.",
                      "la dérivée ديال x cube هي trois x carré، وديال moins trois x هي moins trois، وديال un هي zéro. ومن بعد factorise trois x carré moins trois."),
                 aide("3x² − 3 = 3(x − 1)(x + 1). Sur [0 ; 1[, quel est le signe de x − 1 ? de x + 1 ?",
                      "trois x carré moins trois égale trois، x moins un، fois، x plus un. على l'intervalle، شنو هي le signe ديال x moins un؟ وديال x plus un؟")],
       "correction": correction([("1 : f′(x) = 3x² − 3 = 3(x − 1)(x + 1)", "f prime de x égale trois x carré moins trois"),
                                 ("sur [0 ; 1[ : x − 1 < 0 et x + 1 > 0, donc f′(x) < 0 ; f′(1) = 0", "f prime négative"),
                                 ("donc f est strictement décroissante sur [0 ; 1]", "strictement décroissante")],
         "السؤال un. f prime de x égale trois x carré moins trois، يعني trois، x moins un، fois، x plus un. على l'intervalle، x moins un négatif وx plus un positif، إذن f prime négative، وكتولي zéro غير فun. إذن f est strictement décroissante sur l'intervalle zéro، un."),
       "explication": "ex_1", "facile": "fa_1"},
      {"id": "2", "texte": "Montrer que l'équation f(x) = 0 admet une solution unique α dans l'intervalle ]0 ; 1[.",
       "texte_dit": "السؤال deux: montrer que l'équation f de x égale zéro، admet une solution unique alpha، فl'intervalle المفتوح zéro، un.",
       "reponse": phrase("f est continue sur [0 ; 1] (polynôme), strictement décroissante sur [0 ; 1], f(0) = 1 > 0 et f(1) = −1 < 0 donc f(0) × f(1) < 0 ; d'après le théorème des valeurs intermédiaires, f(x) = 0 admet une solution unique α dans ]0 ; 1[."),
       "clavier": {"aides": ["continue sur [0 ; 1]", "strictement décroissante", "f(0) × f(1) < 0", "théorème des valeurs intermédiaires", "α ∈ ]0 ; 1["],
                   "pieges": ["α ∈ [0 ; 1]", "monotone"]},
       "aides": [aide("Il faut trois conditions : f continue sur [0 ; 1], f strictement monotone sur [0 ; 1], et f(0), f(1) de signes contraires.",
                      "خاصنا ثلاث شروط: f continue على l'intervalle المغلق، وf strictement monotone، وf de zéro وf de un عندهم des signes contraires."),
                 aide("Calcule f(0) et f(1), puis cite le théorème des valeurs intermédiaires. La solution est dans l'intervalle ouvert.",
                      "حسب f de zéro وf de un، ومن بعد قول le théorème des valeurs intermédiaires. la solution كاينة فl'intervalle المفتوح.")],
       "correction": correction([("2 : f est continue sur [0 ; 1] (fonction polynôme)", "f continue"),
                                 ("f est strictement décroissante sur [0 ; 1] (question 1)", "strictement décroissante"),
                                 ("f(0) = 1 > 0 et f(1) = −1 < 0, donc f(0) × f(1) < 0", "f de zéro fois f de un négatif"),
                                 ("d'après le théorème des valeurs intermédiaires, f(x) = 0 admet une solution unique α dans ]0 ; 1[", "solution unique alpha")],
         "السؤال deux. f continue على l'intervalle zéro، un، حيت polynôme. وf strictement décroissante، من السؤال un. f de zéro égale un، positif، وf de un égale moins un، négatif. إذن f de zéro fois f de un négatif. d'après le théorème des valeurs intermédiaires، l'équation admet une solution unique alpha، فl'intervalle المفتوح zéro، un."),
       "explication": "ex_2", "facile": "fa_2"},
      {"id": "3", "texte": "Calculer f(0,5), puis en déduire que 0 < α < 0,5.",
       "texte_dit": "السؤال trois: حسب f de zéro virgule cinq، ومن بعد déduire que alpha محصورة بين zéro وzéro virgule cinq.",
       "reponse": valeur("f(0,5)", -0.375, "f(0,5) = 0,125 − 1,5 + 1 = −0,375 < 0 ; f(0) > 0, donc f(0) × f(0,5) < 0 et 0 < α < 0,5"),
       "clavier": {"aides": ["f(0,5) =", "0,5³ = 0,125", "f(0) × f(0,5) < 0", "0 < α < 0,5"], "pieges": ["0,5³ = 1,5", "0,5 < α < 1"]},
       "aides": [aide("Remplace x par 0,5 : 0,5³ = 0,125 et 3 × 0,5 = 1,5.",
                      "عوض x ب zéro virgule cinq: zéro virgule cinq au cube égale zéro virgule un deux cinq، وtrois fois zéro virgule cinq égale un virgule cinq."),
                 aide("Compare le signe de f(0,5) avec celui de f(0) : α est entre deux images de signes contraires.",
                      "قارن le signe ديال f de zéro virgule cinq مع f de zéro. alpha كاينة بين جوج images عندهم des signes contraires.")],
       "correction": correction([("3 : f(0,5) = 0,125 − 1,5 + 1 = −0,375 < 0", "f de zéro virgule cinq égale moins zéro virgule trois sept cinq"),
                                 ("f(0) = 1 > 0, donc f(0) × f(0,5) < 0", "f de zéro positif"),
                                 ("donc 0 < α < 0,5", "alpha بين zéro وzéro virgule cinq")],
         "السؤال trois. f de zéro virgule cinq égale moins zéro virgule trois sept cinq، négatif. وf de zéro positif، إذن f de zéro fois f de zéro virgule cinq négatif. إذن alpha بين zéro وzéro virgule cinq."),
       "explication": "ex_3", "facile": "fa_3"},
      {"id": "4", "texte": "En déduire le signe de f(x) sur [0 ; 1].",
       "texte_dit": "السؤال quatre: déduire le signe ديال f de x على l'intervalle zéro، un.",
       "reponse": phrase("f est strictement décroissante et f(α) = 0 : pour 0 ≤ x < α, f(x) > f(α) = 0 ; f(α) = 0 ; pour α < x ≤ 1, f(x) < 0."),
       "clavier": {"aides": ["f(α) = 0", "x < α ⇒ f(x) > f(α)", "f(x) > 0", "f(x) < 0"], "pieges": ["f(x) < 0 sur [0 ; α["]},
       "aides": [aide("Utilise f(α) = 0 et le sens de variation : f est décroissante, elle renverse l'ordre.",
                      "خدم ب f de alpha égale zéro وle sens de variation: f décroissante، كتقلب l'ordre."),
                 aide("Si x < α, alors f(x) > f(α). Et si x > α ?",
                      "يلا كان x صغير من alpha، f de x كبيرة من f de alpha. ويلا كان x كبير من alpha؟")],
       "correction": correction([("4 : f strictement décroissante sur [0 ; 1] et f(α) = 0", "f de alpha égale zéro"),
                                 ("si 0 ≤ x < α : f(x) > f(α), donc f(x) > 0", "f de x positive"),
                                 ("si α < x ≤ 1 : f(x) < f(α), donc f(x) < 0", "f de x négative")],
         "السؤال quatre. f strictement décroissante، وf de alpha égale zéro. قبل alpha، f de x كبيرة من zéro: f de x positive. من بعد alpha، f de x صغيرة من zéro: f de x négative."),
       "explication": "ex_5", "facile": "fa_5"}
    ]
  },
  "explication": deck("explication", "Explication animée", [
    sim("ex_1", "Question 1 : le signe de f′ donne le sens de variation", "f′ < 0 : f strictement décroissante ; f′ > 0 : strictement croissante.",
        SIGNE_D, "Le signe de la dérivée, écrit pas à pas",
        "نشوفو la méthode على هاد l'exemple: f de x égale x cube plus x moins un. f prime de x égale trois x carré plus un. x carré ديما positif، إذن f prime ديما positive، وla courbe ديال f prime ديما فوق l'axe. إذن هاد f strictement croissante. فالتمرين ديالنا f prime de x égale trois x carré moins trois، يعني trois، x moins un، fois، x plus un. على l'intervalle zéro، un، x moins un négatif، إذن f prime négative، وf strictement décroissante.",
        [("f′(x) = 3x² − 3 = 3(x − 1)(x + 1)", "يعني trois، x moins un"), ("x ∈ [0 ; 1[ : f′(x) < 0 ⇒ f strictement décroissante", "وf strictement décroissante")],
        [jusqua("نشوفو la méthode", "enonce"), jusqua("f prime de x égale trois x carré plus un", "derivee"), jusqua("x carré ديما positif", "carre"),
         jusqua("وla courbe ديال f prime", "parabole"), jusqua("إذن هاد f strictement croissante", "conclusion"),
         montre("يعني trois، x moins un", "centre:0"), montre("وf strictement décroissante", "centre:1")]),
    sim("ex_2", "Question 2 : trois conditions pour une solution unique", "Continue sur [a ; b], strictement monotone, f(a) × f(b) < 0 : solution unique dans ]a ; b[.",
        ALPHA, "Une courbe strictement monotone coupe l'axe une seule fois",
        "نشوفو la méthode على هاد l'exemple: la courbe ديال x cube plus x moins un، من f de zéro égale moins un، حتى f de un égale un. هي strictement croissante: كتطلع وما كترجعش. إذن كتقطع l'axe مرة وحدة، فalpha. ثلاث شروط: continue sur l'intervalle fermé، strictement monotone، وf de a fois f de b négatif. فالتمرين ديالنا: f continue، strictement décroissante، f de zéro égale un وf de un égale moins un. إذن solution unique alpha فl'intervalle ouvert zéro، un.",
        [("① continue sur [0 ; 1] ② strictement décroissante ③ f(0) × f(1) < 0", "ثلاث شروط"), ("solution unique α ∈ ]0 ; 1[", "إذن solution unique alpha")],
        [jusqua("نشوفو la méthode", "courbe_tracee"), jusqua("هي strictement croissante", "monotone"), jusqua("كتقطع l'axe مرة وحدة", "alpha_nomme"),
         jusqua("ثلاث شروط", "conclusion"), montre("ثلاث شروط", "centre:0"), montre("إذن solution unique alpha", "centre:1")]),
    sim("ex_3", "Question 3 : une image au milieu pour encadrer α", "Deux images de signes contraires : α est entre les deux.",
        ENC, "Une image négative, une image positive : α est entre",
        "نشوفو la méthode على هاد l'exemple: x cube plus x moins un. f de un demi égale moins trois huitièmes: négatif، النقطة الحمراء تحت l'axe. f de un égale un: positif، النقطة الخضراء فوق l'axe. إذن f de un demi fois f de un négatif. la courbe كتقطع l'axe بيناتهم: alpha بين un demi وun. فالتمرين ديالنا: f de zéro positif، وf de zéro virgule cinq égale moins zéro virgule trois sept cinq، négatif. إذن alpha بين zéro وzéro virgule cinq.",
        [("f(0,5) = −0,375 < 0 et f(0) = 1 > 0", "négatif. إذن alpha"), ("0 < α < 0,5", "إذن alpha بين zéro وzéro virgule cinq")],
        [jusqua("f de un demi égale", "f_demi"), jusqua("f de un égale un", "f_un"), jusqua("إذن f de un demi fois", "produit"),
         jusqua("la courbe كتقطع l'axe", "alpha"), jusqua("alpha بين un demi", "encadrement"),
         montre("négatif. إذن alpha", "centre:0"), montre("إذن alpha بين zéro وzéro virgule cinq", "centre:1")]),
    sim("ex_5", "Question 4 : le signe de f avant et après α", "f(α) = 0 et le sens de variation donnent le signe de f.",
        SIGNE, "Avant α, après α",
        "نشوفو la méthode على هاد l'exemple: x cube plus x moins un، strictement croissante. f de alpha égale zéro. قبل alpha، la courbe تحت l'axe: f négative. من بعد alpha، فوق l'axe: f positive. فالتمرين ديالنا f décroissante، إذن العكس: قبل alpha f positive، ومن بعد alpha f négative.",
        [("0 ≤ x < α : f(x) > 0", "قبل alpha f positive"), ("α < x ≤ 1 : f(x) < 0", "ومن بعد alpha f négative")],
        [jusqua("نشوفو la méthode", "courbe_tracee"), jusqua("f de alpha égale zéro", "alpha_nomme"), jusqua("قبل alpha، la courbe", "signe_avant"),
         jusqua("من بعد alpha، فوق", "signe_apres"), montre("قبل alpha f positive", "centre:0"), montre("ومن بعد alpha f négative", "centre:1")]),
  ]),
  "facile": deck("facile", "Plus facile, pour s'entraîner", [
    qcm("fa_1", "Plus facile : le signe de la dérivée", "نتمرنو بسؤال ساهل على le signe ديال f prime.",
        "Si f′(x) < 0 sur [0 ; 1[ et f′(1) = 0, alors sur [0 ; 1] f est :", ["strictement croissante", "constante", "strictement décroissante"], 2, [
          (("لا، f prime négative كتعني la courbe كتهبط. عاود اختار.", "f′ < 0 : la courbe descend. Réessaie."),
           ("الجواب: strictement décroissante، حيت f prime négative، وكتولي zéro غير فنقطة وحدة.", "Réponse : strictement décroissante.")),
          (("لا، constante كتعني f prime égale zéro فكل نقطة. هنا zéro غير فun. عاود اختار.", "Constante : f′ = 0 partout ; ici seulement en 1. Réessaie."),
           ("الجواب: strictement décroissante.", "Réponse : strictement décroissante.")),
          ("برافو! f prime négative، وzéro غير فنقطة وحدة: f strictement décroissante.", "Juste : f′ < 0 sauf en un point : strictement décroissante.")],
        "Si f prime est négative sur zéro, un, et nulle en un, alors f est ?"),
    association("fa_2", "Plus facile : chaque condition et son rôle", "Relie chaque condition du théorème à ce qu'elle assure.",
        "سؤال ساهل: ربط كل شرط مع الدور ديالو.", "Relie chaque condition à ce qu'elle assure.",
        [("1", "f continue sur [0 ; 1]"), ("2", "f(0) × f(1) < 0"), ("3", "f strictement monotone")],
        [("a", "la courbe ne saute pas par-dessus l'axe"), ("b", "la courbe part d'un côté de l'axe et arrive de l'autre"), ("c", "la courbe coupe l'axe une seule fois")],
        {"1": "a", "2": "b", "3": "c"},
        {"1-a": ("Oui : continue, la courbe se trace d'un trait, sans saut.", "برافو: continue، la courbe كترسم بلا ما تنقز."),
         "1-b": ("Non : les signes de f(0) et f(1), c'est la condition du produit.", "لا، les signes ديال f de zéro وf de un، هادي ديال le produit."),
         "1-c": ("Non : « une seule fois », c'est la stricte monotonie.", "لا، مرة وحدة، هادي ديال strictement monotone."),
         "2-a": ("Non : sans continuité, la courbe pourrait sauter malgré les signes.", "لا، بلا continuité، la courbe تقدر تنقز."),
         "2-b": ("Oui : signes contraires, un bout sous l'axe, l'autre au-dessus.", "برافو: des signes contraires، طرف تحت l'axe، وطرف فوق."),
         "2-c": ("Non : le produit ne dit pas combien de fois elle coupe.", "لا، le produit ما كيقولش شحال من مرة كتقطع."),
         "3-a": ("Non : ne pas sauter, c'est la continuité.", "لا، بلا ما تنقز، هادي la continuité."),
         "3-b": ("Non : les côtés de l'axe, c'est le produit des images.", "لا، الجهات ديال l'axe، هادي le produit."),
         "3-c": ("Oui : strictement monotone, elle ne revient pas : une seule solution.", "برافو: strictement monotone، ما كترجعش: solution وحدة.")},
        ("(1 ; a) (2 ; b) (3 ; c) : les trois conditions écrites, puis « solution unique α dans ]0 ; 1[ ».",
         "les trois conditions، ومن بعد solution unique alpha فl'intervalle المفتوح.")),
    qcm("fa_3", "Plus facile : où est α ?", "سؤال ساهل: فين كاينة alpha؟",
        "f(0) = 1 et f(0,5) = −0,375. Alors :", ["0,5 < α < 1", "0 < α < 0,5", "α = 0,5"], 1, [
          (("لا، بين zéro virgule cinq وun جوج images négatives. شوف فين تبدلات le signe. عاود اختار.", "Cherche où le signe change. Réessaie."),
           ("الجواب: alpha بين zéro وzéro virgule cinq، حيت f de zéro positif وf de zéro virgule cinq négatif.", "Réponse : 0 < α < 0,5.")),
          ("برافو! f de zéro positif وf de zéro virgule cinq négatif: alpha بيناتهم.", "Juste : signes contraires en 0 et 0,5."),
          (("لا، f de zéro virgule cinq ماشي zéro. عاود اختار.", "f(0,5) n'est pas nul. Réessaie."),
           ("الجواب: alpha بين zéro وzéro virgule cinq.", "Réponse : 0 < α < 0,5."))],
        "f de zéro égale un, et f de zéro virgule cinq égale moins zéro virgule trois sept cinq. Alors ?"),
    vrai_faux("fa_5", "Plus facile : le signe de f", "f strictement décroissante sur [0 ; 1], f(α) = 0.",
        "سؤال ساهل: قول واش هاد الجمل صحيحة ولا غالطة.", [
          ("Pour x < α, f(x) > 0.", True, "f décroissante : x < α donne f(x) > f(α) = 0."),
          ("Pour x > α, f(x) > 0.", False, "x > α donne f(x) < f(α) = 0 : f(x) est négatif.")]),
  ]),
  "similaire": {
    "id": ID + "_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": "On considère la fonction f définie sur ℝ par f(x) = x³ − 6x + 2, étudiée sur [0 ; 1].",
      "intro_dit": "نفس التمرين، بدالة أخرى: f de x égale x cube، moins six x، plus deux، على l'intervalle zéro، un.",
      "figures": [figure("x^3-6*x+2", "f", -3, 2)],
      "donnees": ["f(x) = x³ − 6x + 2", "intervalle d'étude : [0 ; 1]"],
      "questions": [
        {"id": "1", "texte": "Calculer f′(x), puis montrer que f est strictement décroissante sur [0 ; 1].",
         "reponse": phrase("f′(x) = 3x² − 6 ; sur [0 ; 1], 3x² ≤ 3 < 6, donc f′(x) < 0 : f est strictement décroissante sur [0 ; 1]."),
         "clavier": {"aides": ["f′(x) = 3x² − 6", "3x² ≤ 3"], "pieges": ["f′(x) = 3x² − 6x"]},
         "correction": correction([("1 : f′(x) = 3x² − 6 ; 0 ≤ x ≤ 1 donc 3x² ≤ 3 < 6, f′(x) < 0", "f prime négative"), ("f strictement décroissante sur [0 ; 1]", "strictement décroissante")],
           "f prime de x égale trois x carré moins six. trois x carré صغير من six، إذن f prime négative، وf strictement décroissante.")},
        {"id": "2", "texte": "Montrer que f(x) = 0 admet une solution unique α dans ]0 ; 1[.",
         "reponse": phrase("f continue sur [0 ; 1], strictement décroissante, f(0) = 2 > 0, f(1) = −3 < 0 : d'après le TVI, solution unique α ∈ ]0 ; 1[."),
         "clavier": {"aides": ["f(0) × f(1) < 0", "théorème des valeurs intermédiaires"], "pieges": ["α ∈ [0 ; 1]"]},
         "correction": correction([("2 : f continue, strictement décroissante sur [0 ; 1] ; f(0) = 2, f(1) = −3 ; f(0) × f(1) < 0", "f de zéro fois f de un négatif"), ("solution unique α dans ]0 ; 1[", "solution unique alpha")],
           "f continue وstrictement décroissante، وf de zéro fois f de un négatif. إذن solution unique alpha فl'intervalle المفتوح.")},
        {"id": "3", "texte": "Calculer f(0,5), puis en déduire que 0 < α < 0,5.",
         "reponse": valeur("f(0,5)", -0.875, "f(0,5) = 0,125 − 3 + 2 = −0,875 < 0, donc 0 < α < 0,5"),
         "clavier": {"aides": ["f(0,5) ="], "pieges": ["0,5 < α < 1"]},
         "correction": correction([("3 : f(0,5) = −0,875 < 0 et f(0) > 0", "moins zéro virgule huit sept cinq"), ("donc 0 < α < 0,5", "alpha بين zéro وzéro virgule cinq")],
           "f de zéro virgule cinq égale moins zéro virgule huit sept cinq، négatif، وf de zéro positif. إذن alpha بين zéro وzéro virgule cinq.")},
        {"id": "4", "texte": "En déduire le signe de f(x) sur [0 ; 1].",
         "reponse": phrase("f(x) > 0 sur [0 ; α[, f(α) = 0, f(x) < 0 sur ]α ; 1]."),
         "clavier": {"aides": ["f(α) = 0"], "pieges": ["f(x) < 0 sur [0 ; α["]},
         "correction": correction([("4 : f(x) > 0 si 0 ≤ x < α ; f(x) < 0 si α < x ≤ 1", "قبل alpha f positive")],
           "f décroissante وf de alpha égale zéro: قبل alpha f positive، ومن بعد alpha f négative.")},
      ]}}
}
ecrire(EX)
