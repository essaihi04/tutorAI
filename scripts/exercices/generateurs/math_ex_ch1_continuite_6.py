# Exercice de maths (ch. 1, limites et continuité) — niveau MOYEN :
# racine cubique — puissances rationnelles, continuité d'une composée ∛u et limite directe.
# Audit cadre (13/12) : retirés « 0/0 » et « +∞ − ∞ » avec a³ − b³ et l'équation avec une racine cubique
# (hors cadre 1.2.4 : définition, règles de calcul, continuité et limite de ⁿ√u seulement).
# Sources comparées (lues, rien de copié) :
#  - exploration limites_continuite.json : cadre LC10-LC12 (ⁿ√x = y ⇔ x = yⁿ, x^(p/q), a³ − b³ = (a − b)(a² + ab + b²),
#    lim ⁿ√u) ; redaction_nationale « racine_equation » (condition, puissance n, vérification) ; erreurs_examen « racines
#    n-ièmes (devoirs) » ; exclus_hors_programme « racine n-ième d'un nombre négatif » (on reste sur x + 7 ≥ 0) ;
#  - vidéos des profs (Chadyyy : a³ − b³ appliqué à ∛… ; Aderdour Mustapha : décomposer en puissances d'un même nombre
#    premier ; Driss DOTCOM : ∛u continue si u continue et positive) ;
#  - nationaux : aucune question dédiée à ⁿ√ (sources.frequences_examens) ; on garde la forme du national (« montrer que
#    lim … = … », « résoudre dans D ») ; aucune fonction reprise ;
#  - séries en ligne (sommaires lus par recherche) : Talamidi séries 1 et 2 (racine n-ième, puissances rationnelles),
#    Moutamadris cours 2bac PC/SVT (racine n-ième), Alloschool cours « limite et continuité », Pr. Haddad (sigmaths).
import sys
from _commun import *

ID = "math_ex_ch1_continuite_6"
DEF = "/media/simulations/maths/limites-continuite-tableau/racine.html?vue=defaire"
CN = "/media/simulations/maths/limites-continuite-tableau/composee.html?vue=racine_n"
TROUS = "/media/simulations/maths/limites-continuite-tableau/approche.html?vue=trois_trous"
EQ = "/media/simulations/maths/limites-continuite-tableau/racine.html?vue=equation"
ECART = "/media/simulations/maths/limites-continuite-tableau/infini.html?vue=ecart"


def figure(c):
    return {"type": "courbe", "titre": f"La courbe de f(x) = ∛(x + {c})",
            "axes": {"x": {"min": -c - 1, "max": 12, "nom": "x", "graduations": [-c, 0, 1, 5, 10]},
                     "y": {"min": -0.5, "max": 4, "nom": "y", "graduations": [0, 1, 2, 3, 4]}},
            "legende": f"f est définie à partir de x = −{c}, où x + {c} = 0, et elle monte sans s'arrêter.",
            "elements": [{"f": "courbe", "expr": f"(x+{c})^(1/3)", "de": -c, "a": 12, "couleur": "cyan", "texte": "(C_f)", "texte_x": 10, "pos": "no"},
                         {"f": "point", "at": [-c, 0], "couleur": "cyan"}]}


EX = {
  "id": ID, "type": "exercice", "version": 1, "status": "published",
  "matiere": "mathematiques", "chapitre": "limites_continuite", "cours": "math_ch1_limites_continuite",
  "titre": "La racine cubique : puissances et continuité", "niveau": "moyen", "duree_min": 15,
  "origine": ORIGINE,
  "competences": ["Simplifier avec les puissances rationnelles et les racines n-ièmes", "Justifier la continuité de ∛u et calculer une limite directe"],
  "enonce": {
    "intro": "Partie A : on pose B = (8^(2/3) × ⁴√16)/∛64. Partie B : soit f la fonction définie sur D = [−7 ; +∞[ par f(x) = ∛(x + 7).",
    "intro_dit": "دابا نقراو l'énoncé. الجزء الأول: B égale، huit puissance deux tiers، fois، racine quatrième de seize، sur، racine cubique de soixante-quatre. الجزء الثاني: f de x égale، racine cubique de x plus sept، على D، من moins sept حتى plus l'infini.",
    "figures": [figure(7)],
    "donnees": ["B = (8^(2/3) × ⁴√16)/∛64", "f(x) = ∛(x + 7), D = [−7 ; +∞["],
    "questions": [
      {"id": "1", "texte": "Montrer que B est un nombre entier et le calculer.",
       "texte_dit": "السؤال un: montrer que B nombre entier، وحسبو.",
       "reponse": valeur("B", 2, "8^(2/3) = (∛8)² = 2² = 4 ; ⁴√16 = 2 ; ∛64 = 4 ; B = (4 × 2)/4 = 2"),
       "clavier": {"aides": ["8 = 2³", "8^(2/3) = (∛8)²", "⁴√16 = 2", "∛64 = 4", "B ="], "pieges": ["8^(2/3) = 16/3", "⁴√16 = 4"]},
       "aides": [aide("Écris chaque nombre comme une puissance de 2 : 8 = 2³, 16 = 2⁴, 64 = 2⁶.",
                      "كتب كل nombre بحال puissance ديال deux: huit égale deux puissance trois، seize égale deux puissance quatre، soixante-quatre égale deux puissance six."),
                 aide("x^(p/q) = ᑫ√(xᵖ) = (ᑫ√x)ᵖ : 8^(2/3) = (∛8)².",
                      "x puissance p sur q، هي la racine q-ième ديال x puissance p. huit puissance deux tiers، هي racine cubique de huit، au carré.")],
       "correction": correction([("1 : 8^(2/3) = (∛8)² = 2² = 4", "huit puissance deux tiers égale quatre"),
                                 ("⁴√16 = ⁴√(2⁴) = 2 et ∛64 = ∛(4³) = 4", "racine quatrième de seize égale deux"),
                                 ("B = (4 × 2)/4 = 2 : B est un entier", "B égale deux")],
         "السؤال un. racine cubique de huit égale deux، إذن huit puissance deux tiers égale quatre. racine quatrième de seize égale deux، حيت deux puissance quatre égale seize. وracine cubique de soixante-quatre égale quatre. إذن B égale quatre fois deux، sur quatre، يعني B égale deux."),
       "explication": "ex_1", "facile": "fa_1"},
      {"id": "2", "texte": "Montrer que f est continue sur D, puis calculer la limite de f(x) quand x tend vers +∞.",
       "texte_dit": "السؤال deux: montrer que f est continue sur D، ومن بعد حسب la limite ديال f de x، quand x tend vers plus l'infini.",
       "reponse": phrase("u : x ↦ x + 7 est continue sur D et u(x) ≥ 0 pour x ≥ −7, donc f = ∛u est continue sur D. lim_{x→+∞} (x + 7) = +∞, donc lim_{x→+∞} f(x) = +∞."),
       "clavier": {"aides": ["u(x) = x + 7", "x + 7 ≥ 0", "∛u continue", "lim ∛u = +∞"], "pieges": ["lim f(x) = 7", "continue car définie"]},
       "aides": [aide("∛u est continue sur D si u est continue sur D ET u(x) ≥ 0 sur D.",
                      "racine cubique de u continue sur D، يلا كانت u continue، وu positive على D."),
                 aide("Pour la limite : si u(x) tend vers +∞, alors ∛(u(x)) tend vers +∞.",
                      "la limite: يلا u de x كتمشي ل plus l'infini، racine cubique de u حتى هي كتمشي ل plus l'infini.")],
       "correction": correction([("2 : u(x) = x + 7 est continue sur D (polynôme) et x ≥ −7 ⇒ x + 7 ≥ 0", "x plus sept positif"),
                                 ("donc f = ∛u est continue sur D", "f continue sur D"),
                                 ("lim_{x→+∞} (x + 7) = +∞, donc lim_{x→+∞} f(x) = +∞", "la limite égale plus l'infini")],
         "السؤال deux. u de x égale x plus sept، continue، وملي x supérieur ou égal à moins sept، x plus sept positif. إذن f continue sur D. وفplus l'infini، x plus sept كيمشي ل plus l'infini، إذن la limite égale plus l'infini."),
       "explication": "ex_2", "facile": "fa_2"}
    ]
  },
  "explication": deck("explication", "Explication animée", [
    sim("ex_1", "Question 1 : la racine cubique défait le cube", "∛8 = 2 car 2³ = 8 ; 8^(2/3) = (∛8)².",
        DEF, "x ↦ x³ : de 2 à 8, puis de 8 à 2",
        "شوف la courbe ديال x cube. الذهاب: من deux، كنطلعو للcourbe، وكنقراو huit: deux puissance trois égale huit. دابا كنبداو من huit. الرجوع: من huit للcourbe، وكنهبطو ل deux. إذن racine cubique de huit égale deux. فالتمرين: huit puissance deux tiers، هي racine cubique de huit، au carré، يعني quatre. وبنفس الطريقة racine quatrième de seize égale deux، وracine cubique de soixante-quatre égale quatre. إذن B égale deux.",
        [("8^(2/3) = (∛8)² = 2² = 4", "يعني quatre"), ("B = (4 × 2)/4 = 2", "إذن B égale deux")],
        [jusqua("شوف la courbe", "courbe_puissance"), jusqua("الذهاب", "aller"), jusqua("دابا كنبداو من huit", "depart_8"),
         jusqua("الرجوع", "retour_2"), montre("يعني quatre", "centre:0"), montre("إذن B égale deux", "centre:1")]),
    sim("ex_2", "Question 2 : ∛u, deux machines à la suite", "u continue et positive ⇒ ∛u continue ; u → +∞ ⇒ ∛u → +∞.",
        CN, "D'abord u, ensuite la racine cubique",
        "نشوفو la méthode على هاد l'exemple. الماكينة الأولى: u de x égale x plus un. الثانية: la racine cubique. u continue وpositive على l'intervalle، إذن racine cubique de x plus un continue. وملي x كيمشي ل plus l'infini، u حتى هو، والracine cubique حتى هي. فالتمرين ديالنا: u de x égale x plus sept، positive على D. إذن f continue sur D، وla limite égale plus l'infini.",
        [("x ≥ −7 ⇒ x + 7 ≥ 0 ⇒ f continue sur D", "إذن f continue sur D"), ("lim_{x→+∞} f(x) = +∞", "وla limite égale plus l'infini")],
        [jusqua("الماكينة الأولى", "boite_u"), jusqua("الثانية: la racine cubique", "boite_racine_n"), jusqua("u continue وpositive", "continuite"),
         jusqua("وملي x كيمشي", "limite_chaine"), montre("إذن f continue sur D", "centre:0"), montre("وla limite égale plus l'infini", "centre:1")]),
  ]),
  "facile": deck("facile", "Plus facile, pour s'entraîner", [
    association("fa_1", "Plus facile : chaque racine et sa valeur", "Relie chaque nombre à sa valeur.",
        "سؤال ساهل: ربط كل nombre مع القيمة ديالو.", "Relie chaque nombre à sa valeur.",
        [("1", "∛8"), ("2", "⁴√16"), ("3", "∛64"), ("4", "8^(2/3)")],
        [("a", "2"), ("b", "4"), ("c", "8")],
        {"1": "a", "2": "a", "3": "b", "4": "b"},
        {"1-a": ("Oui : 2³ = 8.", "برافو: deux puissance trois égale huit."),
         "1-*": ("Non : cherche le nombre qui, au cube, donne 8.", "لا، قلب على le nombre اللي au cube كيعطي huit."),
         "2-a": ("Oui : 2⁴ = 16.", "برافو: deux puissance quatre égale seize."),
         "2-*": ("Non : cherche le nombre qui, puissance 4, donne 16.", "لا، قلب على le nombre اللي puissance quatre كيعطي seize."),
         "3-b": ("Oui : 4³ = 64.", "برافو: quatre puissance trois égale soixante-quatre."),
         "3-*": ("Non : cherche le nombre qui, au cube, donne 64.", "لا، قلب على le nombre اللي au cube كيعطي soixante-quatre."),
         "4-b": ("Oui : (∛8)² = 2² = 4.", "برافو: racine cubique de huit، au carré، يعني quatre."),
         "4-*": ("Non : 8^(2/3) = (∛8)² ; commence par ∛8.", "لا، huit puissance deux tiers هي racine cubique de huit au carré. بدا ب racine cubique de huit.")},
        ("(1 ; a) (2 ; a) (3 ; b) (4 ; b) ; c = 8 est l'intrus. Donc B = (4 × 2)/4 = 2.",
         "huit هو الزايد. إذن B égale deux.")),
    qcm("fa_2", "Plus facile : la condition de ∛u", "سؤال ساهل على la racine cubique.",
        "x ↦ ∛(x + 7) est continue sur [−7 ; +∞[ car :", ["x + 7 est continue et positive sur cet intervalle", "∛ est toujours continue", "x + 7 ne s'annule pas"], 0, [
          ("برافو! u continue وu positive، إذن racine cubique de u continue.", "Juste : u continue et u ≥ 0."),
          (("ناقص: la racine cubique، فالبرنامج، كتاخد غير positif. خاص الشرط ديال u. عاود اختار.", "Au programme, ∛ prend un positif : il faut une condition sur u. Réessaie."),
           ("الجواب: x plus sept continue وpositive.", "Réponse : x + 7 continue et positive.")),
          (("x plus sept كتولي zéro فmoins sept، وهادشي ماشي مشكل. عاود اختار.", "x + 7 s'annule en −7, et ce n'est pas un problème. Réessaie."),
           ("الجواب: x plus sept continue وpositive.", "Réponse : x + 7 continue et positive."))],
        "Racine cubique de x plus sept est continue sur moins sept, plus l'infini, car ?"),
  ]),
  "similaire": {
    "id": ID + "_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": "Partie A : C = (27^(2/3) × ⁴√81)/∛729. Partie B : f est définie sur D = [−26 ; +∞[ par f(x) = ∛(x + 26).",
      "intro_dit": "نفس التمرين، بأعداد أخرى. C égale، vingt-sept puissance deux tiers، fois، racine quatrième de quatre-vingt-un، sur، racine cubique de sept cent vingt-neuf. وf de x égale، racine cubique de x plus vingt-six.",
      "figures": [figure(26)],
      "donnees": ["C = (27^(2/3) × ⁴√81)/∛729", "f(x) = ∛(x + 26), D = [−26 ; +∞["],
      "questions": [
        {"id": "1", "texte": "Montrer que C est un entier et le calculer.",
         "reponse": valeur("C", 3, "27^(2/3) = (∛27)² = 9 ; ⁴√81 = 3 ; ∛729 = 9 ; C = (9 × 3)/9 = 3"),
         "clavier": {"aides": ["27 = 3³", "⁴√81 = 3", "∛729 = 9"], "pieges": ["27^(2/3) = 18"]},
         "correction": correction([("1 : 27^(2/3) = 9, ⁴√81 = 3, ∛729 = 9", "vingt-sept puissance deux tiers égale neuf"), ("C = (9 × 3)/9 = 3", "C égale trois")],
           "vingt-sept puissance deux tiers égale neuf، racine quatrième de quatre-vingt-un égale trois، وracine cubique de sept cent vingt-neuf égale neuf. إذن C égale trois.")},
        {"id": "2", "texte": "Montrer que f est continue sur D, puis calculer la limite de f en +∞.",
         "reponse": phrase("x + 26 continue et positive sur D, donc f continue sur D ; lim_{x→+∞} f(x) = +∞."),
         "clavier": {"aides": ["x + 26 ≥ 0"], "pieges": ["lim f(x) = 26"]},
         "correction": correction([("2 : x + 26 continue et ≥ 0 sur D : f continue sur D ; lim_{x→+∞} f(x) = +∞", "f continue sur D")],
           "x plus vingt-six continue وpositive، إذن f continue sur D، وla limite égale plus l'infini.")},
      ]}}
}
ecrire(EX)
