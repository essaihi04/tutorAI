# Exercice de physique (ch. 2, ondes mécaniques progressives périodiques), niveau FACILE n° 8 : trois enregistrements
# du mouvement d'un point d'une corde ; reconnaître l'onde progressive périodique, la définir, la sinusoïdale, puis
# T, N et λ sur le chronogramme sinusoïdal.
# Écrit en Python pour un JSON sûr (outils communs : scripts/exercices/outils_ex.py).
#
# Sources comparées (lecture seule, rien de copié) :
#  - carte du national, phys_ch2_ondes_periodiques/C1 « Reconnaître une onde progressive périodique et la définir » :
#    présente dans les exercices 2017 N et 2024 N (en QCM « une onde progressive périodique est caractérisée par… »
#    en 2024 N) ; C2 (lire T puis N, 2017 N … 2026 R) et C4 (λ = v·T) enchaînés comme dans 2017 N ex. II.
#  - exploration ondes_mecaniques_periodiques.json : pièges « prend deux motifs pour une période », « répond T = 4
#    (des divisions) », « laisse T en ms dans le calcul » ; « deux points pareils : même hauteur ET même sens ».
#  - cours phys_ch2_ondes_periodiques : op_o3_periodique (« se refait identique, après la même durée »),
#    op_o4_definition, op_o5_sinusoidale, op_t8_non_sinusoidale (diapason / guitare : toute sinusoïdale est
#    périodique, pas l'inverse), op_t1_periode, op_t4_inverse, op_c1_avance / op_c2_relation.
#  - exercices de la banque phys_ex_ch2_*_1..7 : vibreur, phase, air, cuve, fente, dispersif, ultrasons ; aucun ne fait
#    reconnaître une onde périodique parmi plusieurs enregistrements (piège : bosses identiques mais intervalles inégaux).
#  - simulations ondes-periodiques-tableau : corde.html (V = 1,0 m/s, T = 0,5 s, λ = 0,5 m ; vues vibreur, periode,
#    avance), sons.html (diapason / guitare, T = 2 ms), frequence.html (T = 0,5 s, N = 2 Hz) : la voix dit les
#    valeurs de la simulation, puis « فالتمرين » applique celles de l'exercice.
import sys, pathlib, math
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from outils_ex import *

ID = "phys_ex_ch2_periodique_8"
SIMD = "/media/simulations/physics/ondes-periodiques-tableau/"
CORDE = SIMD + "corde.html"
SONS = SIMD + "sons.html"
FREQ = SIMD + "frequence.html"

LARG_BOSSE = 10.0            # durée d'une bosse (ms)
AMP = 3.0                    # amplitude (mm)


def bosses(departs):
    def f(t):
        for d in departs:
            if d <= t <= d + LARG_BOSSE:
                return AMP * math.sin(math.pi * (t - d) / LARG_BOSSE)
        return 0.0
    return f


def sinus(T):
    return lambda t: AMP * math.sin(2 * math.pi * t / T)


def chrono(lettre, f, tmax, legende):
    return figure_courbe(f"Enregistrement ({lettre}) : élongation y_M(t) du point M",
                         axe("t", 0, tmax, "ms", [10 * k for k in range(1, int(tmax / 10) + 1)]),
                         axe("y_M", -4, 4, "mm", [-3, 3]),
                         [{"f": "ligne", "pts": pts(f, 0, tmax, n=int(tmax * 4), nd=4), "couleur": "orange", "epais": True}],
                         legende=legende, ratio=0.32)


# ---------------------------------------------------------------- données (construites à l'envers)
TMAX, TS, V = 80, 20, 10                         # ms, ms, m/s
DEP_A, DEP_B = [5, 25, 60], [5, 30, 55]          # (a) intervalles 20 puis 35 ms ; (b) période 25 ms
T_S = TS * 1e-3
N = 1 / T_S                                      # 50 Hz
LAM = V * T_S                                    # 0,2 m
assert TMAX % TS == 0 and TMAX // TS == 4 and abs(N - 50) < 1e-9 and abs(LAM - 0.2) < 1e-12
assert len({b - a for a, b in zip(DEP_A, DEP_A[1:])}) > 1 and len({b - a for a, b in zip(DEP_B, DEP_B[1:])}) == 1
assert DEP_B[-1] + LARG_BOSSE <= TMAX and DEP_A[-1] + LARG_BOSSE <= TMAX
# semblable : (a) sinusoïdale, (b) non périodique, (c) périodique non sinusoïdale
TMAXb, TSb, Vb = 100, 25, 12
DEP_Bb, DEP_Cb = [5, 40, 60], [10, 40, 70]       # (b) 35 puis 20 ms ; (c) période 30 ms
T_Sb = TSb * 1e-3
Nb = 1 / T_Sb                                    # 40 Hz
LAMb = Vb * T_Sb                                 # 0,3 m
assert TMAXb // TSb == 4 and TMAXb % TSb == 0 and abs(Nb - 40) < 1e-9 and abs(LAMb - 0.3) < 1e-12
assert len({b - a for a, b in zip(DEP_Bb, DEP_Bb[1:])}) > 1 and len({b - a for a, b in zip(DEP_Cb, DEP_Cb[1:])}) == 1

LEG_A = "Main de l'élève : secousses données de temps en temps."
LEG_B = "Roue à came : une secousse identique à chaque tour de la roue."
LEG_C = "Vibreur alimenté par un générateur basse fréquence."
FIGS = [chrono("a", bosses(DEP_A), TMAX, LEG_A), chrono("b", bosses(DEP_B), TMAX, LEG_B), chrono("c", sinus(TS), TMAX, LEG_C)]
FIGSb = [chrono("a", sinus(TSb), TMAXb, LEG_C), chrono("b", bosses(DEP_Bb), TMAXb, LEG_A), chrono("c", bosses(DEP_Cb), TMAXb, LEG_B)]

INTRO = ("Une longue corde élastique est tendue horizontalement. On met son extrémité S en mouvement de trois façons : "
         "à la main, avec une roue à came, puis avec un vibreur. Un capteur placé en un point M de la corde enregistre "
         "à chaque fois l'élongation y_M(t) de M ; les trois enregistrements (a), (b) et (c) sont donnés sur la figure 1 "
         "(même échelle). On néglige l'amortissement.")
INTRO_DIT = ("دابا نقراو l'énoncé. عندنا une longue corde. كنحركو l'extrémité S ب trois façons: باليد، ب une roue à came، "
             "ومن بعد ب un vibreur. un capteur ف le point M كيسجل l'élongation ديال M en fonction du temps. "
             "عندنا les trois enregistrements: a، b، و c.")

ATT1 = ("Une onde progressive est périodique si la perturbation se reproduit identique à elle-même à intervalles de temps "
        "égaux ; elle présente une double périodicité : temporelle (période T) et spatiale (longueur d'onde λ).")
ATT2 = ("(b) et (c) correspondent à une onde progressive périodique : le même motif se reproduit identique à intervalles "
        "de temps égaux (25 ms pour (b), 20 ms pour (c)). (a) n'est pas périodique : les bosses sont identiques mais "
        "séparées par des durées différentes (20 ms puis 35 ms). (c) est sinusoïdale : l'élongation de M varie de façon "
        "sinusoïdale au cours du temps ; (b) est périodique mais non sinusoïdale.")
ATT2b = ("(a) et (c) correspondent à une onde progressive périodique : le même motif se reproduit identique à intervalles "
         "de temps égaux (25 ms pour (a), 30 ms pour (c)). (b) n'est pas périodique : les bosses sont séparées par des "
         "durées différentes (35 ms puis 20 ms). (a) est sinusoïdale ; (c) est périodique mais non sinusoïdale.")


def P(q, p):
    q["points"] = p
    return q


EX = {
  "id": ID, "type": "exercice", "version": 1, "status": "published",
  "matiere": "physique", "chapitre": "ondes_mecaniques_periodiques", "cours": "phys_ch2_ondes_periodiques",
  "titre": "Trois enregistrements : laquelle est une onde périodique ?", "niveau": "facile", "duree_min": 15,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre ou d'une série).",
  "competences": ["Définir une onde progressive périodique",
                  "Reconnaître une onde progressive périodique, et une onde sinusoïdale, sur un enregistrement",
                  "Lire la période T et calculer la fréquence N = 1/T", "Calculer λ = v·T"],
  "enonce": {
    "intro": INTRO, "intro_dit": INTRO_DIT,
    "figures": FIGS,
    "donnees": ["Célérité de l'onde le long de la corde : v = 10 m/s", "Les trois enregistrements ont la même échelle",
                "1 ms = 10⁻³ s"],
    "questions": [
      P(question("1", "Définir une onde progressive périodique.",
        "السؤال un: عرف une onde progressive périodique.",
        phrase(ATT1),
        ["la perturbation", "se reproduit", "identique à elle-même", "à intervalles de temps égaux",
         "double périodicité", "temporelle (T)", "spatiale (λ)", "est périodique si"],
        ["se produit une seule fois", "la célérité change à chaque période"],
        [aide("Qu'est-ce qui se propage dans une onde ? Qu'est-ce qui se répète quand la source ne s'arrête plus ?",
              "شنو اللي كيتنقل فl'onde؟ وشنو اللي كيتعاود ملي la source ما كتحبسش؟"),
         aide("Trois mots : la perturbation, identique à elle-même, à intervalles de temps égaux. Puis les deux périodicités : dans le temps (T) et dans l'espace (λ).",
              "trois mots: la perturbation، identique à elle-même، à intervalles de temps égaux. ومن بعد la double périodicité: فالوقت T، وفl'espace lambda.")],
        corr([("1 : Une onde progressive est périodique si la perturbation se reproduit identique à elle-même à intervalles de temps égaux.", "à intervalles de temps égaux"),
              ("Double périodicité : temporelle (période T) et spatiale (longueur d'onde λ).", "la double périodicité")],
             "السؤال un. une onde progressive est périodique، si la perturbation se reproduit، identique à elle-même، à intervalles de temps égaux. وعندها la double périodicité: temporelle، la période T، و spatiale، la longueur d'onde lambda."),
        "ex_per8_1", "fa_per8_1"), 0.5),
      P(question("2", "En exploitant la figure 1, indiquer, en justifiant, les enregistrements qui correspondent à une onde progressive périodique, puis celui qui correspond à une onde sinusoïdale.",
        "السؤال deux: استعمل la figure un، وقول، مع التبرير، أشمن enregistrements فيهم une onde progressive périodique، ومن بعد أشمن enregistrement فيه onde sinusoïdale.",
        phrase(ATT2),
        ["(a)", "(b)", "(c)", "le même motif", "identique", "intervalles de temps égaux", "durées différentes",
         "sinusoïdale", "non sinusoïdale", "car", "donc"],
        ["(a) est périodique car les bosses sont identiques", "(b) est sinusoïdale", "seule (c) est périodique"],
        [aide("Pour chaque enregistrement, mesure sur l'axe du temps la durée entre deux motifs voisins : est-elle toujours la même ?",
              "فكل enregistrement، قيس على l'axe du temps la durée بين deux formes حدا بعضياتهم: واش ديما نفس الشي؟"),
         aide("Périodique : motif identique ET intervalles égaux (les deux à la fois). Sinusoïdale : la courbe est une sinusoïde. Toute onde sinusoïdale est périodique, pas l'inverse.",
              "périodique: نفس la forme، و نفس l'intervalle، بجوج مجموعين. sinusoïdale: la courbe sinusoïde. كل onde sinusoïdale périodique، ولكن ماشي العكس.")],
        corr([("2 : (b) et (c) : le même motif se reproduit identique à intervalles de temps égaux (25 ms et 20 ms) : ondes progressives périodiques.", "ondes progressives périodiques"),
              ("(a) : bosses identiques mais intervalles différents (20 ms puis 35 ms) : pas périodique.", "ماشي périodique"),
              ("(c) est sinusoïdale ; (b) est périodique non sinusoïdale.", "c هي sinusoïdale")],
             "السؤال deux. ف b و c، نفس الشكل كيتعاود، بحال بحال، à intervalles de temps égaux: vingt-cinq millisecondes ف b، و vingt millisecondes ف c. إذن ondes progressives périodiques. ف a، les bosses بحال بحال، ولكن l'intervalle كيتبدل: vingt millisecondes، ومن بعد trente-cinq: ماشي périodique. وفاللخر، c هي sinusoïdale، و b périodique non sinusoïdale."),
        "ex_per8_2", "fa_per8_2"), 0.75),
      P(question("3", "Déterminer, en ms, la période T de l'onde sinusoïdale.",
        "السؤال trois: حدد la période T ديال l'onde sinusoïdale، بla milliseconde.",
        valeur("T", 20, "ms", "4T = 80 ms donc T = 80/4 = 20 ms"),
        ["T", "4T", "motifs identiques voisins", "même état", "ms", "donc"],
        ["T = 10 ms", "T = 80 ms", "T = 4"],
        [aide("Sur l'enregistrement sinusoïdal, compte le nombre de motifs complets entre t = 0 et la fin de l'axe.",
              "على l'enregistrement sinusoïdal، حسب شحال من مرة كيتعاود الشكل كامل بين t égale zéro و اللخر ديال l'axe."),
         aide("Deux points dans le même état (même hauteur ET même sens) sont séparés d'une période : n·T = durée lue, donc T = durée/n.",
              "deux points ف نفس l'état، نفس الطول ونفس الاتجاه، بيناتهم période وحدة. إذن n fois T égale la durée، و T égale la durée sur n.")],
        corr([("3 : Sur l'enregistrement (c), 4 périodes occupent 80 ms : 4T = 80 ms", "quatre T égale quatre-vingts millisecondes"),
              ("T = 80/4 = 20 ms", "vingt millisecondes")],
             "السؤال trois. ف l'enregistrement c، quatre périodes كياخدو quatre-vingts millisecondes: quatre T égale quatre-vingts millisecondes. إذن T égale quatre-vingts sur quatre، يعني vingt millisecondes."),
        "ex_per8_3", "fa_per8_3"), 0.5),
      P(question("4", "En déduire la fréquence N de cette onde (en Hz).",
        "السؤال quatre: استنتج la fréquence N ديال هاد l'onde، بle hertz.",
        valeur("N", 50, "Hz", "N = 1/T = 1/(20 × 10⁻³) = 50 Hz"),
        ["N = 1/T", "T en s", "10⁻³", "Hz", "A.N."],
        ["N = 1/20 = 0,05 Hz", "N = T", "N = 20 Hz"],
        [aide("La fréquence est le nombre de périodes en une seconde : elle est l'inverse de la période.",
              "la fréquence هي عدد les périodes ف une seconde: هي l'inverse ديال la période."),
         aide("N = 1/T avec T en secondes : convertis d'abord 20 ms en s.",
              "N égale un sur T، و T خاصها بla seconde: حول vingt millisecondes ل la seconde قبل.")],
        corr([("4 : N = 1/T avec T = 20 ms = 20 × 10⁻³ s", "N égale un sur T"),
              ("N = 1/(20 × 10⁻³) = 50 Hz", "cinquante hertz")],
             "السؤال quatre. N égale un sur T، مع T égale vingt fois dix puissance moins trois seconde. N égale un sur vingt fois dix puissance moins trois، كتعطي cinquante hertz."),
        "ex_per8_4", "fa_per8_4"), 0.25),
      P(question("5", "Calculer la longueur d'onde λ de l'onde sinusoïdale.",
        "السؤال cinq: حسب la longueur d'onde lambda ديال l'onde sinusoïdale.",
        valeur("λ", 0.2, "m", "λ = v·T = 10 × 20 × 10⁻³ = 0,2 m"),
        ["λ = v·T", "v = 10 m/s", "T en s", "m", "A.N."],
        ["λ = v/T", "λ = 10 × 20 = 200 m", "λ = T/v"],
        [aide("Pendant une période T, l'onde avance d'une longueur d'onde λ.",
              "فواحد la période T، l'onde كتمشي lambda."),
         aide("λ = v·T, avec v en m/s et T en s (20 ms = 20 × 10⁻³ s).",
              "lambda égale v fois T، v بmètre par seconde و T بla seconde.")],
        corr([("5 : λ = v·T", "lambda égale v fois T"),
              ("A.N. : λ = 10 × 20 × 10⁻³ = 0,2 m", "zéro virgule deux mètre")],
             "السؤال cinq. lambda égale v fois T. l'application numérique: dix fois vingt fois dix puissance moins trois، كتعطي zéro virgule deux mètre."),
        "ex_per8_5", "fa_per8_5"), 0.5),
    ]
  },
  "explication": deck("explication", "Explication animée", [
    diapo_sim("ex_per8_1", "Question 1 : la définition",
      "La perturbation se reproduit identique à elle-même à intervalles de temps égaux : double périodicité, T et λ.",
      CORDE + "?vue=vibreur", "Le vibreur ne s'arrête plus : chaque point refait le même mouvement",
      "شوف le vibreur: آلة كتطلع وكتهبط بلا ما تحبس. le vibreur بدا، و la perturbation كتمشي فوق la corde. شوف النقطة M: ملي كيوصل ليها le front، كتطلع، كتهبط، ومن بعد كتعاود نفس الحركة، كل نفس المدة. هادي هي la définition: une onde progressive est périodique، si la perturbation se reproduit identique à elle-même، à intervalles de temps égaux. وعندها la double périodicité: فالوقت، la période T، وفla corde، نفس الشكل كيتعاود كل lambda.",
      centre=[("Périodique : la perturbation se reproduit identique à elle-même à intervalles de temps égaux", "si la perturbation se reproduit"),
              ("Double périodicité : temporelle (T) et spatiale (λ)", "la double périodicité")],
      pointage=[{"mot": "شوف le vibreur", "repere": "vibreur"},
                {"mot": "le vibreur بدا", "commande": "play_until", "parametres": {"moment": "vibreur_demarre"}},
                {"mot": "شوف النقطة M", "repere": "point_m"},
                {"mot": "ملي كيوصلها le front", "commande": "play_until", "parametres": {"moment": "front_atteint_m"}},
                {"mot": "ومن بعد كتعاود نفس الحركة", "commande": "play_until", "parametres": {"moment": "m_meme_etat"}},
                {"mot": "si la perturbation se reproduit", "cible": "centre:0"},
                {"mot": "la double périodicité", "cible": "centre:1"}]),
    diapo_sim("ex_per8_2", "Question 2 : périodique ? sinusoïdale ?",
      "Périodique : même motif ET intervalles égaux. (a) intervalles inégaux : non. (b), (c) : oui. (c) sinusoïdale.",
      SONS, "Le diapason donne une sinusoïde ; la guitare, un motif périodique non sinusoïdal",
      "شوف l'oscilloscope. اللول، le diapason: la courbe sinusoïde، كتعاود بنفس المدة: onde sinusoïdale. الثاني، la guitare: la courbe كتعاود نفس الشكل، بنفس المدة، ولكن ماشي sinusoïde: périodique non sinusoïdale. شوف الشكل: كيتعاود بحال بحال. فالتمرين، c بحال le diapason: sinusoïdale. b بحال la guitare: نفس la bosse، كل vingt-cinq millisecondes: périodique non sinusoïdale. و a؟ les bosses بحال بحال، ولكن l'intervalle كيتبدل، vingt millisecondes ومن بعد trente-cinq: ماشي périodique. خاص بجوج: نفس الشكل، ونفس l'intervalle.",
      centre=[("(b) et (c) : même motif, intervalles égaux → périodiques ; (a) : intervalles inégaux → non", "ماشي périodique"),
              ("(c) sinusoïdale ; (b) périodique non sinusoïdale", "c بحال le diapason: sinusoïdale")],
      pointage=[{"mot": "اللول، le diapason", "commande": "play_until", "parametres": {"moment": "diapason"}},
                {"mot": "اللول، le diapason", "repere": "voie_1"},
                {"mot": "الثاني، la guitare", "commande": "play_until", "parametres": {"moment": "guitare"}},
                {"mot": "الثاني، la guitare", "repere": "voie_2"},
                {"mot": "شوف le motif", "commande": "play_until", "parametres": {"moment": "motifs"}},
                {"mot": "شوف le motif", "repere": "motif"},
                {"mot": "c بحال le diapason: sinusoïdale", "cible": "centre:1"},
                {"mot": "ماشي périodique", "cible": "centre:0"}]),
    diapo_sim("ex_per8_3", "Question 3 : lire la période T",
      "T : la plus petite durée pour revenir dans le même état. Sur (c), 4T = 80 ms, donc T = 20 ms.",
      CORDE + "?vue=periode", "Le point M revient dans le même état au bout d'une période",
      "هنا عندنا la corde، وفيها النقطة M. لتحت، la courbe ديال M، y en fonction de t. شوف M: وصلات للفوق، نبداو le chrono. دابا كتهبط، وكترجع لنفس الحالة: نفس البلاصة ونفس الاتجاه. le chrono كيقول zéro virgule cinq seconde: هادي هي la période T. فالتمرين، على l'enregistrement c، كنحسبو شحال من مرة كيتعاود الشكل: quatre fois كاملين ف quatre-vingts millisecondes. quatre T égale quatre-vingts millisecondes، إذن T égale vingt millisecondes.",
      centre=[("T : durée d'un motif (même état : même position, même sens)", "هادي هي la période T"),
              ("4T = 80 ms ⇒ T = 20 ms", "إذن T égale vingt millisecondes")],
      pointage=[{"mot": "هنا عندنا la corde", "repere": "point_m"},
                {"mot": "la courbe ديال M", "repere": "courbe_ym"},
                {"mot": "شوف M: وصلات للفوق", "commande": "play_until", "parametres": {"moment": "m_premier_sommet"}},
                {"mot": "وكترجع لنفس الحالة", "commande": "play_until", "parametres": {"moment": "m_meme_etat"}},
                {"mot": "le chrono كيقول", "repere": "chrono"},
                {"mot": "هادي هي la période T", "cible": "centre:0"},
                {"mot": "إذن T égale vingt millisecondes", "cible": "centre:1"}]),
    diapo_sim("ex_per8_4", "Question 4 : N = 1/T",
      "Simulation : T = 0,5 s, N = 2 Hz. Exercice : N = 1/(20 × 10⁻³) = 50 Hz.",
      FREQ, "En une seconde, M fait 1/T périodes",
      "فla simulation، T égale zéro virgule cinq seconde. ف une seconde، M كدير deux périodes: N égale deux hertz. و un sur zéro virgule cinq كتعطي deux. إذن N égale un sur T. ورد البال: T بla seconde، و N بle hertz. فالتمرين، T égale vingt millisecondes، يعني vingt fois dix puissance moins trois seconde. N égale un sur vingt fois dix puissance moins trois، كتعطي cinquante hertz.",
      centre=[("N = 1/T (T en s, N en Hz)", "إذن N égale un sur T"),
              ("N = 1/(20 × 10⁻³) = 50 Hz", "كتعطي cinquante hertz")],
      pointage=[{"mot": "T égale zéro virgule cinq seconde", "commande": "play_until", "parametres": {"moment": "periode"}},
                {"mot": "T égale zéro virgule cinq seconde", "repere": "T"},
                {"mot": "M كدير deux périodes", "commande": "play_until", "parametres": {"moment": "une_seconde"}},
                {"mot": "M كدير deux périodes", "repere": "N"},
                {"mot": "و un sur zéro virgule cinq", "commande": "play_until", "parametres": {"moment": "calcul"}},
                {"mot": "إذن N égale un sur T", "cible": "centre:0"},
                {"mot": "ورد البال", "repere": "unites"},
                {"mot": "كتعطي cinquante hertz", "cible": "centre:1"}]),
    diapo_sim("ex_per8_5", "Question 5 : λ = v·T",
      "Pendant une période, l'onde avance de λ : λ = v·T = 10 × 0,02 = 0,2 m.",
      CORDE + "?vue=avance", "Pendant une période, le front avance d'un motif",
      "شوف le front ديال l'onde، والنقطة M. le chrono كيبدا. M كدير دورة كاملة، وفهاد الوقت le front مشا مسافة كاملة: lambda. فla simulation، v égale un mètre par seconde، و T égale zéro virgule cinq seconde، إذن lambda égale zéro virgule cinq mètre. la relation: lambda égale v fois T. فالتمرين، lambda égale dix fois vingt fois dix puissance moins trois، كتعطي zéro virgule deux mètre.",
      centre=[("λ = v·T", "la relation: lambda égale v fois T"),
              ("λ = 10 × 20 × 10⁻³ = 0,2 m", "كتعطي zéro virgule deux mètre")],
      pointage=[{"mot": "شوف le front", "repere": "front"},
                {"mot": "والنقطة M", "repere": "point_m"},
                {"mot": "le chrono كيبدا", "repere": "chrono"},
                {"mot": "le front مشا un motif", "commande": "play_until", "parametres": {"moment": "front_a_une_lambda"}},
                {"mot": "le front مشا un motif", "repere": "regle"},
                {"mot": "la relation: lambda égale v fois T", "cible": "centre:0"},
                {"mot": "كتعطي zéro virgule deux mètre", "cible": "centre:1"}]),
  ]),
  "facile": deck("facile", "Plus facile, pour s'entraîner", [
    qcm_facile("fa_per8_1", "Plus facile : la définition", "سؤال ساهل على la définition.",
      "Une onde progressive est périodique si la perturbation…",
      ["se reproduit identique à elle-même à intervalles de temps égaux", "ne se produit qu'une seule fois",
       "change de forme à chaque fois"], 0, {
        "0": {"juste": rep("برافو! identique à elle-même، à intervalles de temps égaux.", "Juste : identique à elle-même, à intervalles de temps égaux.")},
        "1": {"1": rep("مرة وحدة، هادي une onde progressive عادية، بحال الضربة ديال اليد. عاود.", "Une seule fois, c'est une perturbation unique, pas périodique. Réessaie."),
              "2": rep("الجواب هو: se reproduit identique à elle-même، à intervalles de temps égaux.", "Réponse : elle se reproduit identique à elle-même à intervalles de temps égaux.")},
        "2": {"1": rep("إلى تبدل الشكل، ما كاينش نفس الشكل. عاود.", "Si la forme change, il n'y a plus de motif qui se répète. Réessaie."),
              "2": rep("الجواب هو: identique à elle-même، à intervalles de temps égaux.", "Réponse : identique à elle-même, à intervalles égaux.")}},
      "une onde progressive est périodique، si la perturbation ?"),
    vrai_faux_facile("fa_per8_2", "Plus facile : les trois enregistrements", "سؤال ساهل على les trois enregistrements.",
      "(a) bosses identiques séparées de 20 ms puis 35 ms ; (b) bosse identique toutes les 25 ms ; (c) sinusoïde.",
      [("(a) est périodique, car ses bosses sont identiques.", False, "Il faut aussi des intervalles égaux : 20 ms puis 35 ms, ce n'est pas périodique."),
       ("(b) est périodique, mais pas sinusoïdale.", True, "Même bosse toutes les 25 ms : périodique ; la courbe n'est pas une sinusoïde."),
       ("(c) est sinusoïdale, donc périodique.", True, "Toute onde sinusoïdale est périodique.")]),
    qcm_facile("fa_per8_3", "Plus facile : la période", "سؤال ساهل على la période.",
      "Sur l'enregistrement (c), 4 motifs complets occupent 80 ms. La période vaut…",
      ["20 ms", "80 ms", "10 ms"], 0, {
        "0": {"juste": rep("برافو! quatre-vingts sur quatre، vingt millisecondes.", "Juste : T = 80/4 = 20 ms.")},
        "1": {"1": rep("ف quatre-vingts millisecondes، الشكل كيتعاود quatre fois، ماشي une seule fois. عاود.", "80 ms, ce sont 4 motifs, pas un seul. Réessaie."),
              "2": rep("الجواب هو vingt millisecondes: quatre-vingts sur quatre.", "Réponse : 80/4 = 20 ms.")},
        "2": {"1": rep("من la crête حتى le creux، غير نص période. عاود.", "De la crête au creux, ce n'est qu'une demi-période. Réessaie."),
              "2": rep("الجواب هو vingt millisecondes.", "Réponse : T = 20 ms.")}},
      "la forme se répète quatre fois en quatre-vingts millisecondes. la période vaut ?"),
    qcm_facile("fa_per8_4", "Plus facile : la fréquence", "سؤال ساهل على la fréquence.",
      "T = 20 ms. La fréquence N vaut…",
      ["50 Hz", "0,05 Hz", "20 Hz"], 0, {
        "0": {"juste": rep("برافو! un sur vingt fois dix puissance moins trois، cinquante hertz.", "Juste : N = 1/0,02 = 50 Hz.")},
        "1": {"1": rep("ما حولتيش T ل la seconde. عاود.", "Tu n'as pas converti T en secondes. Réessaie."),
              "2": rep("الجواب هو cinquante hertz: T égale zéro virgule zéro deux seconde.", "Réponse : T = 0,02 s, N = 50 Hz.")},
        "2": {"1": rep("N هي l'inverse ديال T، ماشي نفس العدد. عاود.", "N est l'inverse de T, pas le même nombre. Réessaie."),
              "2": rep("الجواب هو cinquante hertz.", "Réponse : N = 1/T = 50 Hz.")}},
      "T égale vingt millisecondes. la fréquence vaut ?"),
    qcm_facile("fa_per8_5", "Plus facile : la longueur d'onde", "سؤال ساهل على la longueur d'onde.",
      "v = 10 m/s et T = 20 ms. La longueur d'onde λ vaut…",
      ["0,2 m", "200 m", "500 m"], 0, {
        "0": {"juste": rep("برافو! dix fois zéro virgule zéro deux، zéro virgule deux mètre.", "Juste : λ = 10 × 0,02 = 0,2 m.")},
        "1": {"1": rep("خليتي T بla milliseconde. حولها ل la seconde. عاود.", "T est resté en ms : convertis en s. Réessaie."),
              "2": rep("الجواب هو zéro virgule deux mètre.", "Réponse : λ = 10 × 0,02 = 0,2 m.")},
        "2": {"1": rep("قسمتي v على T. la relation هي lambda égale v fois T. عاود.", "Tu as divisé v par T ; λ = v·T. Réessaie."),
              "2": rep("الجواب هو zéro virgule deux mètre: v fois T.", "Réponse : λ = v·T = 0,2 m.")}},
      "v égale dix mètres par seconde، T égale vingt millisecondes. lambda vaut ?"),
  ]),
  "similaire": {
    "id": ID + "_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": ("Une longue corde élastique est tendue horizontalement. On met son extrémité S en mouvement de trois "
                "façons : avec un vibreur, à la main, puis avec une roue à came. Un capteur placé en un point M de la corde "
                "enregistre à chaque fois l'élongation y_M(t) de M ; les trois enregistrements (a), (b) et (c) sont donnés "
                "sur la figure 1 (même échelle). On néglige l'amortissement."),
      "intro_dit": "نفس التمرين، بقيم أخرى و enregistrements أخرين. v égale douze mètres par seconde.",
      "figures": FIGSb,
      "donnees": ["Célérité de l'onde le long de la corde : v = 12 m/s", "Les trois enregistrements ont la même échelle",
                  "1 ms = 10⁻³ s"],
      "questions": [
        P(question_semblable("1", "Définir une onde progressive périodique.",
          phrase(ATT1), ["la perturbation", "identique à elle-même", "à intervalles de temps égaux", "double périodicité"],
          ["se produit une seule fois"],
          corr([("1 : La perturbation se reproduit identique à elle-même à intervalles de temps égaux ; double périodicité T et λ.", "à intervalles de temps égaux")],
               "la perturbation se reproduit identique à elle-même، à intervalles de temps égaux، و عندها la double périodicité.")), 0.5),
        P(question_semblable("2", "En exploitant la figure 1, indiquer, en justifiant, les enregistrements qui correspondent à une onde progressive périodique, puis celui qui correspond à une onde sinusoïdale.",
          phrase(ATT2b), ["(a)", "(b)", "(c)", "le même motif", "intervalles de temps égaux", "sinusoïdale"],
          ["(b) est périodique car les bosses sont identiques", "(c) est sinusoïdale"],
          corr([("2 : (a) et (c) : même motif, intervalles égaux (25 ms et 30 ms) : périodiques ; (b) : 35 ms puis 20 ms, pas périodique.", "ماشي périodique"),
                ("(a) est sinusoïdale ; (c) est périodique non sinusoïdale.", "a هي sinusoïdale")],
               "a و c: نفس الشكل، à intervalles de temps égaux، إذن périodiques. b: l'intervalle كيتبدل، ماشي périodique. a هي sinusoïdale، و c périodique non sinusoïdale.")), 0.75),
        P(question_semblable("3", "Déterminer, en ms, la période T de l'onde sinusoïdale.",
          valeur("T", 25, "ms", "4T = 100 ms donc T = 100/4 = 25 ms"), ["4T", "T", "ms"], ["T = 100 ms", "T = 12,5 ms"],
          corr([("3 : Sur (a), 4T = 100 ms", "quatre T égale cent millisecondes"), ("T = 25 ms", "vingt-cinq millisecondes")],
               "quatre T égale cent millisecondes، إذن T égale vingt-cinq millisecondes.")), 0.5),
        P(question_semblable("4", "En déduire la fréquence N de cette onde (en Hz).",
          valeur("N", 40, "Hz", "N = 1/T = 1/(25 × 10⁻³) = 40 Hz"), ["N = 1/T", "Hz"], ["N = 0,04 Hz"],
          corr([("4 : N = 1/T = 1/(25 × 10⁻³) = 40 Hz", "quarante hertz")],
               "N égale un sur vingt-cinq fois dix puissance moins trois، كتعطي quarante hertz.")), 0.25),
        P(question_semblable("5", "Calculer la longueur d'onde λ de l'onde sinusoïdale.",
          valeur("λ", 0.3, "m", "λ = v·T = 12 × 25 × 10⁻³ = 0,3 m"), ["λ = v·T", "m"], ["λ = 300 m", "λ = v/T"],
          corr([("5 : λ = v·T = 12 × 25 × 10⁻³ = 0,3 m", "zéro virgule trois mètre")],
               "lambda égale v fois T، douze fois vingt-cinq fois dix puissance moins trois، كتعطي zéro virgule trois mètre.")), 0.5),
      ]}}
}

# --- Corrections de l'audit du 12/12/2026 (mêmes textes que le JSON publié) ---
_AUDIT_1212 = [('ex_per8_4', 'Simulation : T = 0,5 s, N = 2 Hz. Exercice : N = 1/(20 × 10⁻³) = 50 Hz.', 'Exercice : T = 20 ms = 20 × 10⁻³ s ; N = 1/T = 1/(20 × 10⁻³) = 50 Hz.', 1)]


def _audit_noeud(o, ident):
    if isinstance(o, dict):
        if o.get("id") == ident:
            return o
        for v in o.values():
            r = _audit_noeud(v, ident)
            if r is not None:
                return r
    elif isinstance(o, list):
        for v in o:
            r = _audit_noeud(v, ident)
            if r is not None:
                return r
    return None


def _audit_rep(o, a, b):
    n = 0
    if isinstance(o, dict):
        for k, v in o.items():
            if isinstance(v, str) and a in v:
                o[k] = v.replace(a, b); n += v.count(a)
            else:
                n += _audit_rep(v, a, b)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            if isinstance(v, str) and a in v:
                o[i] = v.replace(a, b); n += v.count(a)
            else:
                n += _audit_rep(v, a, b)
    return n


for _p, _a, _b, _n in _AUDIT_1212:
    if _p is None:
        _r = EX
    elif _p == "E":
        _r = EX["enonce"]
    elif _p == "S":
        _r = EX["similaire"]
    elif _p[:2] in ("E:", "S:"):
        _en = EX["enonce"] if _p[0] == "E" else EX["similaire"]["enonce"]
        _r = next(q for q in _en["questions"] if q["id"] == _p[2:])
    else:
        _r = _audit_noeud(EX, _p)
    if _audit_rep(_r, _a, _b) != _n:
        print("audit 12/12 : texte non retrouvé :", _a[:60])
# --- fin des corrections de l'audit ---


if __name__ == "__main__":
    ecrire(EX)
