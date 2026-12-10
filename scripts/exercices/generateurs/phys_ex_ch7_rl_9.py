# Exercice de physique, ch. 7 (dipôle RL), niveau difficile n° 9 : u_R et u_b sur le même graphe, E et r inconnues —
# brancher pour visualiser l'image de i, reconnaître les deux courbes et lire E, montrer que u_b(∞)/u_R(∞) = r/R,
# τ sans tangente tracée puis L, et l'énergie de la bobine au point où les deux courbes se coupent.
# Écrit en Python pour un JSON sûr (outils communs : scripts/exercices/outils_ex.py).
#
# Sources comparées (lecture seule, rien de copié) :
#  - carte_national phys_ch7_dipole_RL/C3 (2022 R : brancher le système d'acquisition pour u_R ; 2019 R : choisir u_R
#    parmi (1) et (2)) ; C7 (attendus 2026 N : asymptote, r, τ, L) ; C8 (énergie ½·L·i² à un instant donné, 2026 N) ;
#    pièges « brancher sur la bobine », « oublier r », « 63 % de E au lieu de la valeur finale ».
#  - nationaux ouverts : 2019 R ex. 3 (I-1 à I-6 : u_R, U_R = R·E/(R + r), r, τ, L) et 2022 R ex. 3 (1.1 à 1.5) ;
#    au-dessus du national ici : E non donnée (lue sur u_b(0)), r tirée du rapport des deux asymptotes (« montrer que »),
#    pas de tangente tracée, énergie à un instant repéré par l'intersection des courbes (C3 + C7 + C8 combinées).
#  - exploration backend/data/curriculum/exploration/dipole_RL.json : cas_types « permanent », « r » (méthode
#    c : r = u_b(∞)/I₀), « L », « energie » ; erreurs_examen « confondre u_R et u_b », « énergie : I₀ au lieu de i(t) ».
#  - cours phys_ch7_dipole_RL : rl_m1_montage (circuit-rl.html?vue=montage), rl_l6_ub, figures.html?fig=fig_2019R
#    (I-1, I-3, I-4 : la méthode du cours sur le national 2019 R, dite comme telle), rl_l2_pourcent
#    (courbe.html?vue=pourcent), rl_l7_energie (energie.html?vue=barre).
#  - séries en ligne : non ouvertes (domaines bloqués dans le conteneur). Données : E = 6 V, R = 30 Ω, r = 10 Ω,
#    L = 0,2 H (réglables dans circuit-rl.html, r = 10 Ω fixe de la simulation).
import sys, math, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from outils_ex import *

ID = "phys_ex_ch7_rl_9"
SIMD = "/media/simulations/physics/dipole-rl-tableau/"
E, R, r, L = 6, 30, 10, 0.2
MONTAGE = SIMD + f"circuit-rl.html?vue=montage&E={E}&R_ohm={R}&L_H={L}"
F2019 = SIMD + "figures.html?fig=fig_2019R"
POURCENT = SIMD + "courbe.html?vue=pourcent"
ENERGIE = SIMD + "energie.html?vue=barre"

IP = E / (R + r)                 # 0,15 A
UR = R * IP                      # 4,5 V
UB = r * IP                      # 1,5 V
TAU = L / (R + r)                # 5 ms
UP = E / 2                       # 3 V : u_R = u_b au point P
IPP = UP / R                     # 0,1 A
EM = 0.5 * L * IPP ** 2          # 1·10⁻³ J
TP = -TAU * math.log(1 - UP / UR)  # instant de P (≈ 5,49 ms), non demandé
assert abs(IP - 0.15) < 1e-12 and abs(UR - 4.5) < 1e-12 and abs(UB - 1.5) < 1e-12 and abs(TAU - 5e-3) < 1e-12
assert abs(R * UB / UR - r) < 1e-9 and abs(UR + UB - E) < 1e-12 and abs(IPP - 0.1) < 1e-12 and abs(EM - 1e-3) < 1e-12
assert abs(UR * (1 - math.exp(-TP / TAU)) - UP) < 1e-9
# semblable : u_R est cette fois la courbe (a)
E2, R2, r2, L2 = 12, 60, 20, 0.4
IP2, UR2, UB2, TAU2 = E2 / (R2 + r2), R2 * E2 / (R2 + r2), r2 * E2 / (R2 + r2), L2 / (R2 + r2)
IPP2 = E2 / 2 / R2
EM2 = 0.5 * L2 * IPP2 ** 2
assert abs(IP2 - 0.15) < 1e-12 and abs(UR2 - 9) < 1e-12 and abs(UB2 - 3) < 1e-12 and abs(TAU2 - 5e-3) < 1e-12
assert abs(R2 * UB2 / UR2 - r2) < 1e-9 and abs(IPP2 - 0.1) < 1e-12 and abs(EM2 - 2e-3) < 1e-12


def montage(titre):
    """Même disposition que rl_8, sans lettres aux points : le système d'acquisition (entrée Y, masse M) à brancher."""
    return schema(titre, 11, 5.0,
        dipole([1, 0.8], [1, 3.8], "G", "E", pos="o"),
        fil([1, 3.8], [1.5, 3.8]),
        dipole([1.5, 3.8], [3.1, 3.8], "K", "K"),
        dipole([3.1, 3.8], [6.1, 3.8], "L", "(L, r)", pos="s"),
        fil([6.1, 3.8], [7, 3.8]),
        dipole([7, 3.8], [7, 0.8], "R", "R", pos="o"),
        fil([7, 0.8], [1, 0.8]),
        courant([7, 3.3], "b", "i"),
        [{"f": "rect", "de": [8.7, 1.3], "a": [10.8, 3.3]}],
        borne([8.7, 2.9], "", pos="o"), texte([8.85, 2.9], "entrée Y", ancre="gauche"),
        texte([9.75, 2.3], "système", taille="petit"), texte([9.75, 1.95], "d'acquisition", taille="petit"),
        borne([8.7, 1.6], "", pos="o"), texte([8.85, 1.6], "masse M", ancre="gauche"))


def courbes(E_, UR_, tau_ms, tmax, pas_t, umax, grad_u, ur_est, titre):
    """Les deux courbes sur le même graphe, sans tangente ; P : leur intersection (u = E/2)."""
    fur = lambda t: UR_ * (1 - math.exp(-t / tau_ms))
    fub = lambda t: E_ - fur(t)
    lb = "b" if ur_est == "a" else "a"
    tp = -tau_ms * math.log(1 - E_ / 2 / UR_)
    return figure_courbe(titre, axe("t", 0, tmax, "ms", list(range(0, tmax + 1, pas_t))),
        axe("u", 0, umax, "V", grad_u),
        [{"f": "ligne", "pts": pts(fur, 0, tmax), "lisse": True, "couleur": "cyan"},
         {"f": "ligne", "pts": pts(fub, 0, tmax), "lisse": True, "couleur": "cyan"},
         {"f": "texte", "at": [tmax * 0.82, UR_ + 0.06 * umax], "t": f"({ur_est})", "couleur": "cyan"},
         {"f": "texte", "at": [tmax * 0.82, E_ - UR_ + 0.06 * umax], "t": f"({lb})", "couleur": "cyan"},
         {"f": "point", "at": [round(tp, 3), E_ / 2], "t": "P", "pos": "n", "couleur": "jaune"}],
        legende="Courbes (a) et (b) : les tensions u_R(t) et u_b(t) enregistrées après la fermeture de K à t = 0 ; P : point d'intersection des deux courbes.")


def P(q, p):
    q["points"] = p
    return q


ATT1 = ("On visualise u_R = R·i, proportionnelle à i : c'est l'image de i (u_b = L·di/dt + r·i ne l'est pas). Le système "
        "d'acquisition est branché en dérivation aux bornes de R : l'entrée Y au point commun de R et de la bobine, la masse M "
        "au point commun de R et du générateur.")
ATT2 = ("À t = 0, i(0) = 0 donc u_R(0) = R·i(0) = 0 : la courbe (b), qui part de l'origine, est u_R(t). La courbe (a) est "
        "u_b(t) : u_b(0) = E − u_R(0) = E, donc on lit E = 6 V.")
ATT31 = ("En régime permanent i = I_p constante, di/dt = 0 : u_b = r·I_p et u_R = R·I_p ; u_R + u_b = E donne I_p = E/(R + r), "
         "donc u_b(∞) = r·E/(R + r) et u_R(∞) = R·E/(R + r). En divisant : u_b(∞)/u_R(∞) = r/R, d'où r = R·u_b(∞)/u_R(∞).")
ATT2_B = ("À t = 0, u_R(0) = R·i(0) = 0 : la courbe (a), qui part de l'origine, est u_R(t). La courbe (b) est u_b(t) : "
          "u_b(0) = E, donc E = 12 V.")

EX = {
  "id": ID, "type": "exercice", "version": 1, "status": "published",
  "matiere": "physique", "chapitre": "dipole_RL", "cours": "phys_ch7_dipole_RL",
  "titre": "u_R et u_b sur le même graphe : E, r, L et l'énergie au croisement", "niveau": "difficile", "duree_min": 35,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre).",
  "competences": ["Brancher le système d'acquisition et justifier le choix de u_R pour visualiser i",
                  "Reconnaître u_R(t) et u_b(t) sur un même graphe et lire E",
                  "Montrer que u_b(∞)/u_R(∞) = r/R et calculer r",
                  "Déterminer τ sans tangente tracée et en déduire L",
                  "Calculer l'énergie magnétique à un instant repéré sur le graphe"],
  "enonce": {
    "intro": "Un générateur idéal de f.é.m. E inconnue alimente, à travers un interrupteur K, une bobine d'inductance L et de résistance r inconnues, en série avec un conducteur ohmique de résistance R = 30 Ω (figure 1). À t = 0, on ferme K. Un système d'acquisition informatisé permet d'enregistrer les tensions u_R(t) aux bornes de R et u_b(t) aux bornes de la bobine : on obtient les courbes (a) et (b) de la figure 2, qui se coupent au point P. Aucune tangente n'est tracée.",
    "intro_dit": "دابا نقراو l'énoncé. un générateur idéal، E ديالو ما معروفاش، l'interrupteur K، une bobine، ما عارفينش L و r ديالها، و un conducteur ohmique، R égale trente ohms. ف t égale zéro، كنسدو K. كنسجلو u R و u b، وكنلقاو les courbes a و b ديال la figure deux، اللي كيتلاقاو ف le point P. و ما كايناش tangente مرسومة.",
    "figures": [montage("Figure 1 : le montage"),
                courbes(E, UR, TAU * 1000, 30, 5, 7, [x / 2 for x in range(0, 15)], "b", "Figure 2 : les courbes (a) et (b)")],
    "donnees": ["R = 30 Ω", "E, L et r inconnues", "u_b = L·di/dt + r·i", "On prend 1 − e⁻¹ ≈ 0,63", "E_m = ½·L·i²"],
    "questions": [
      P(question("1", "On veut visualiser une tension image de l'intensité i(t). Indiquer sur le schéma le branchement du système d'acquisition, et justifier le choix de la tension visualisée.",
        "السؤال un: بغينا نشوفو une tension اللي هي l'image ديال i. بين ف le schéma كيفاش نربطو le système d'acquisition، وبرر علاش ختارينا هاد la tension.",
        phrase(ATT1),
        ["u_R = R·i", "proportionnelle à i", "image de i", "en dérivation", "aux bornes de R", "entrée Y", "masse M", "point commun", "générateur", "bobine", "car"],
        ["u_b est l'image de i", "masse au point commun de la bobine et du générateur", "en série avec R"],
        [aide("Laquelle des deux tensions est proportionnelle à i à chaque instant : u_R = R·i ou u_b = L·di/dt + r·i ?",
              "عندنا les deux tensions. أشمن وحدة فيهم proportionnelle ل i ف كل لحظة؟ u R égale R fois i، ولا u b égale L dé i sur dé t plus r i؟"),
         aide("Le système mesure « entrée moins masse » : l'entrée du côté où le courant entre dans R, la masse de l'autre côté de R.",
              "le système كيقيس l'entrée moins la masse. l'entrée من الجهة فين كيدخل le courant ف R، و la masse ف الجهة الأخرى ديال R.")],
        corr([("1 : u_R = R·i est proportionnelle à i : c'est l'image de i (pas u_b, à cause du terme L·di/dt).", "u R égale R fois i"),
              ("Branchement en dérivation aux bornes de R.", "en dérivation aux bornes de R"),
              ("Entrée Y au point commun de R et de la bobine ; masse M au point commun de R et du générateur.", "l'entrée Y ف le point commun ديال R و la bobine")],
             "السؤال un. u R égale R fois i: proportionnelle ل i، إذن هي l'image ديال i. أما u b، فيها L dé i sur dé t، ماشي l'image ديال i. إذن كنربطو en dérivation aux bornes de R. l'entrée Y ف le point commun ديال R و la bobine، و la masse M ف le point commun ديال R و le générateur."),
        "ex_rl9_1", "fa_rl9_1"), 0.75),
      P(question("2", "Identifier, en justifiant, la courbe qui représente u_R(t) et celle qui représente u_b(t), puis en déduire la valeur de E.",
        "السؤال deux: عرف، مع التبرير، أشمن courbe هي u R و أشمن هي u b، ومن بعد استنتج la valeur ديال E.",
        phrase(ATT2),
        ["à t = 0", "i(0) = 0", "u_R(0) = 0", "u_b(0) = E", "u_R + u_b = E", "courbe (a)", "courbe (b)", "part de l'origine", "donc"],
        ["u_R(0) = E", "u_b(0) = 0", "E = 4,5 V (asymptote)"],
        [aide("Que vaut i juste après la fermeture de K ? Déduis-en u_R(0), puis u_b(0) avec la loi d'additivité.",
              "شحال كتساوي i مباشرة من بعد ما كنسدو K؟ استنتج u R ف zéro، ومن بعد u b ف zéro ب la loi d'additivité."),
         aide("u_R + u_b = E à chaque instant : la valeur de départ de u_b se lit sur l'axe des tensions.",
              "u R plus u b égale E ف كل لحظة. la valeur ديال البداية ديال u b كتقرا على l'axe ديال les tensions.")],
        corr([("2 : à t = 0, i(0) = 0 donc u_R(0) = R·i(0) = 0 : la courbe (b), qui part de l'origine, est u_R(t).", "la courbe b هي u R"),
              ("La courbe (a) est u_b(t) ; u_R + u_b = E donne u_b(0) = E.", "u b de zéro égale E"),
              ("On lit u_b(0) = 6 V, donc E = 6 V.", "E égale six volts")],
             "السؤال deux. ف t égale zéro، i de zéro égale zéro، إذن u R de zéro égale zéro: la courbe b هي u R، حيت كتبدا من l'origine. و la courbe a هي u b. و u R plus u b égale E، إذن u b de zéro égale E. كنقراو six volts: E égale six volts."),
        "ex_rl9_2", "fa_rl9_2"), 0.75),
      P(question("3-1", "Montrer qu'en régime permanent u_b(∞) = r·E/(R + r) et u_R(∞) = R·E/(R + r), puis que r = R·u_b(∞)/u_R(∞).",
        "السؤال trois un: بين بلي ف le régime permanent، u b égale r E sur R plus r، و u R égale R E sur R plus r. ومن بعد بين بلي r égale R fois u b sur u R.",
        phrase(ATT31),
        ["di/dt = 0", "i = I_p", "u_b = r·I_p", "u_R = R·I_p", "I_p = E/(R + r)", "en divisant", "u_b(∞)/u_R(∞) = r/R", "donc"],
        ["u_b(∞) = 0", "u_b(∞) = L·I_p", "r = R·u_R(∞)/u_b(∞)"],
        [aide("En régime permanent, i ne varie plus : que devient le terme L·di/dt dans u_b ?",
              "ف le régime permanent، i ما بقاتش كتتبدل. شنو كيولي L dé i sur dé t ف u b؟"),
         aide("u_b = r·I_p et u_R = R·I_p, avec I_p = E/(R + r) (additivité). Divise ensuite u_b(∞) par u_R(∞).",
              "u b égale r I p، و u R égale R I p، مع I p égale E sur R plus r. ومن بعد قسم u b sur u R.")],
        corr([("3-1 : régime permanent : di/dt = 0, i = I_p ⇒ u_b = r·I_p et u_R = R·I_p", "dé i sur dé t égale zéro"),
              ("u_R + u_b = E ⇒ I_p = E/(R + r) ⇒ u_b(∞) = r·E/(R + r) ; u_R(∞) = R·E/(R + r)", "u b égale r E sur R plus r"),
              ("u_b(∞)/u_R(∞) = r/R ⇒ r = R·u_b(∞)/u_R(∞)", "r égale R fois u b sur u R")],
             "السؤال trois un. ف le régime permanent، dé i sur dé t égale zéro، و i égale I p. إذن u b égale r I p، و u R égale R I p. l'additivité: R I p plus r I p égale E، إذن I p égale E sur R plus r. إذن u b égale r E sur R plus r، و u R égale R E sur R plus r. كنقسمو: u b sur u R égale r sur R، إذن r égale R fois u b sur u R."),
        "ex_rl9_31", "fa_rl9_31"), 0.5),
      P(question("3-2", "Calculer la valeur de r.",
        "السؤال trois deux: حسب la valeur ديال r.",
        valeur("r", 10, "Ω", "u_R(∞) = 4,5 V ; u_b(∞) = 1,5 V ; r = R·u_b(∞)/u_R(∞) = 30 × 1,5/4,5 = 10 Ω"),
        ["asymptote de (a)", "asymptote de (b)", "r = R·u_b(∞)/u_R(∞)", "Ω"],
        ["r = R·u_R(∞)/u_b(∞) = 90 Ω", "r = u_b(∞) = 1,5 Ω", "r = 0"],
        [aide("Lis les deux asymptotes horizontales : celle de u_R (courbe b) et celle de u_b (courbe a).",
              "قرا les deux asymptotes الأفقية: ديال u R، la courbe b، و ديال u b، la courbe a."),
         aide("Remplace dans r = R·u_b(∞)/u_R(∞) avec R = 30 Ω. Vérifie : u_R(∞) + u_b(∞) doit redonner E.",
              "عوض ف r égale R fois u b sur u R، مع R égale trente ohms. وتأكد: u R plus u b خاصها تعطي E.")],
        corr([("3-2 : on lit u_R(∞) = 4,5 V (courbe b) et u_b(∞) = 1,5 V (courbe a) ; 4,5 + 1,5 = 6 V = E", "quatre virgule cinq volts"),
              ("r = R·u_b(∞)/u_R(∞) = 30 × 1,5/4,5", "trente fois un virgule cinq sur quatre virgule cinq"),
              ("r = 10 Ω", "r égale dix ohms")],
             "السؤال trois deux. كنقراو u R ف le régime permanent égale quatre virgule cinq volts، و u b égale un virgule cinq volt. المجموع six volts، هي E. r égale R fois u b sur u R: trente fois un virgule cinq sur quatre virgule cinq. r égale dix ohms."),
        "ex_rl9_32", "fa_rl9_32"), 0.5),
      P(question("4", "Déterminer graphiquement la constante de temps τ (préciser la méthode), puis calculer l'inductance L.",
        "السؤال quatre: لقا بالمبيان tau، وقول أشمن طريقة استعملتي، ومن بعد حسب L.",
        valeur("L", 0.2, "H", "u_R(τ) = 0,63 × 4,5 ≈ 2,8 V ⇒ τ = 5 ms ; L = τ·(R + r) = 5·10⁻³ × (30 + 10) = 0,2 H"),
        ["0,63 × u_R(∞)", "horizontale jusqu'à la courbe (b)", "τ = L/(R + r)", "L = τ·(R + r)", "10⁻³", "H"],
        ["0,63 × E", "L = τ·R", "τ = abscisse de P"],
        [aide("Sans tangente tracée : à t = τ, u_R vaut 63 % de sa valeur finale (pas de E). Calcule cette valeur et projette.",
              "بلا tangente: ف t égale tau، u R égale soixante-trois pour cent ديال la valeur النهائية ديالها، ماشي ديال E. حسبها و projette على l'axe des temps."),
         aide("0,63 × 4,5 ≈ 2,8 V sur la courbe (b), puis L = τ·(R + r) avec τ en secondes.",
              "zéro virgule soixante-trois fois quatre virgule cinq، يعني environ deux virgule huit volts على la courbe b. ومن بعد L égale tau fois R plus r، و tau ب la seconde.")],
        corr([("4 : à t = τ, u_R = 0,63 × u_R(∞) = 0,63 × 4,5 ≈ 2,8 V : horizontale jusqu'à (b), puis on lit τ = 5 ms", "tau égale cinq millisecondes"),
              ("τ = L/(R + r) ⇒ L = τ·(R + r) = 5·10⁻³ × 40", "L égale tau fois R plus r"),
              ("L = 0,2 H", "L égale zéro virgule deux henry")],
             "السؤال quatre. ف t égale tau، u R égale zéro virgule soixante-trois fois quatre virgule cinq، يعني environ deux virgule huit volts. كنرسمو l'horizontale حتى ل la courbe b، ومن بعد كنهبطو: tau égale cinq millisecondes. L égale tau fois R plus r: cinq fois dix puissance moins trois، fois quarante. L égale zéro virgule deux henry."),
        "ex_rl9_4", "fa_rl9_4"), 1),
      P(question("5", "Les deux courbes se coupent au point P, à l'instant t_P. Montrer que i(t_P) = E/(2R), puis calculer l'énergie magnétique E_m emmagasinée dans la bobine à cet instant.",
        "السؤال cinq: les deux courbes كيتلاقاو ف le point P، ف اللحظة t P. بين بلي i de t P égale E sur deux R، ومن بعد حسب l'énergie magnétique E m اللي مخزونة ف la bobine ف هاد اللحظة.",
        valeur("E_m", 1e-3, "J", "u_R(t_P) = u_b(t_P) = E/2 ⇒ i(t_P) = E/(2R) = 6/60 = 0,1 A ; E_m = ½·L·i² = ½ × 0,2 × 0,1² = 1·10⁻³ J"),
        ["u_R = u_b", "u_R + u_b = E", "u_R = E/2", "i = u_R/R", "E_m = ½·L·i²", "J"],
        ["E_m = ½·L·I_p²", "E_m = ½·L·i", "E_m = L·i²"],
        [aide("Au point P, u_R = u_b. Combine avec u_R + u_b = E : que vaut u_R(t_P) ? (lis-le aussi sur le graphe)",
              "ف le point P، u R égale u b. استعمل معاها u R plus u b égale E: شحال كتساوي u R ف t P؟ وقراها حتى ف المبيان."),
         aide("i(t_P) = u_R(t_P)/R, puis E_m = ½·L·i² avec i à l'instant t_P, pas I_p.",
              "i de t P égale u R sur R، ومن بعد E m égale un demi L i au carré، مع i ديال اللحظة t P، ماشي I p.")],
        corr([("5 : en P, u_R = u_b et u_R + u_b = E ⇒ u_R(t_P) = E/2 (on lit 3 V)", "u R égale E sur deux"),
              ("i(t_P) = u_R(t_P)/R = E/(2R) = 6/60 = 0,1 A", "i de t P égale E sur deux R"),
              ("E_m = ½·L·i² = ½ × 0,2 × 0,1² = 1·10⁻³ J", "un fois dix puissance moins trois joule")],
             "السؤال cinq. ف le point P، u R égale u b، و u R plus u b égale E. إذن deux u R égale E، يعني u R égale E sur deux، trois volts، وهادشي اللي كنقراو. i de t P égale u R sur R، إذن i de t P égale E sur deux R: six sur soixante، zéro virgule un ampère. E m égale un demi L i au carré: un demi fois zéro virgule deux fois zéro virgule un au carré، كتعطي un fois dix puissance moins trois joule."),
        "ex_rl9_5", "fa_rl9_5"), 1),
    ]
  },
  "explication": deck("explication", "Explication animée", [
    diapo_sim("ex_rl9_1", "Question 1 : pourquoi u_R, et où brancher", "u_R = R·i est l'image de i ; branchement en dérivation aux bornes de R.",
      MONTAGE, "Le montage du cours avec nos valeurs : E = 6 V, R = 30 Ω, L = 0,2 H",
      "شوف le montage: le générateur، l'interrupteur K، le conducteur ohmique R، و la bobine. دابا les flèches: i، و u R و u b عكس i. علاش كنشوفو u R؟ u R égale R fois i: proportionnelle ل i، بحال الظل ديالها. أما u b، فيها L dé i sur dé t: ماشي l'image ديال i. دابا l'appareil de mesure: شوف la voie un، en dérivation aux bornes de R. ف التمرين ديالنا، R حدا le générateur. l'entrée Y ف le point commun ديال R و la bobine، و la masse M ف le point commun ديال R و le générateur.",
      centre=[("u_R = R·i : image de i", "proportionnelle ل i"), ("Entrée Y : R–bobine ; masse M : R–générateur", "l'entrée Y ف le point commun")],
      pointage=[{"mot": "شوف le montage", "commande": "play_until", "parametres": {"moment": "montage"}},
                {"mot": "le conducteur ohmique R", "repere": "resistance"},
                {"mot": "و la bobine", "repere": "bobine"},
                {"mot": "دابا les flèches", "commande": "play_until", "parametres": {"moment": "fleches"}},
                {"mot": "proportionnelle ل i", "cible": "centre:0"},
                {"mot": "دابا l'appareil de mesure", "commande": "play_until", "parametres": {"moment": "oscillo"}},
                {"mot": "شوف la voie un", "repere": "voie_1"},
                {"mot": "l'entrée Y ف le point commun", "cible": "centre:1"}]),
    diapo_sim("ex_rl9_2", "Question 2 : qui part de zéro ?", "Méthode du national 2019 R : u_R(0) = 0. Ici : (b) = u_R, (a) = u_b, u_b(0) = E = 6 V.",
      F2019, "La méthode du cours sur le national 2019 R, puis nos courbes",
      "نشوفو الطريقة ف le national deux mille dix-neuf rattrapage. شوف les courbes un و deux. ف t égale zéro، i égale zéro، إذن u R de zéro égale zéro: la courbe اللي كتبدا من l'origine هي u R. ف التمرين ديالنا، la courbe b هي اللي كتبدا من l'origine: هي u R. و la courbe a هي u b. و u R plus u b égale E، إذن u b de zéro égale E: كنقراو six volts.",
      centre=[("u_R(0) = R·i(0) = 0", "إذن u R de zéro égale zéro"), ("(b) : u_R ; (a) : u_b ; E = u_b(0) = 6 V", "كنقراو six volts")],
      pointage=[{"mot": "نشوفو الطريقة", "commande": "play_until", "parametres": {"moment": "enonce"}},
                {"mot": "شوف les courbes un و deux", "commande": "play_until", "parametres": {"moment": "courbes"}},
                {"mot": "إذن u R de zéro égale zéro", "commande": "play_until", "parametres": {"moment": "origine"}},
                {"mot": "هي u R. و la courbe a", "cible": "centre:0"},
                {"mot": "كنقراو six volts", "cible": "centre:1"}]),
    diapo_sim("ex_rl9_31", "Question 3-1 : les deux asymptotes", "Régime permanent : u_R = R·I_p, u_b = r·I_p, I_p = E/(R + r) ; u_b/u_R = r/R.",
      F2019, "La ligne I-3 du national 2019 R : U_R = R·E/(R + r)",
      "شوف السطر ديال le régime permanent ف le national: dé u R sur dé t égale zéro، و U R égale R E sur R plus r. نفس الشي ل la bobine: dé i sur dé t égale zéro، إذن u b égale r fois I p، يعني r E sur R plus r. دابا كنقسمو u b sur u R: E و R plus r كيمشيو. كيبقى r sur R. إذن r égale R fois u b sur u R.",
      centre=[("u_b(∞) = r·E/(R + r) ; u_R(∞) = R·E/(R + r)", "يعني r E sur R plus r"), ("u_b(∞)/u_R(∞) = r/R", "كيبقى r sur R")],
      pointage=[{"mot": "شوف السطر ديال le régime permanent", "commande": "play_until", "parametres": {"moment": "permanent"}},
                {"mot": "و U R égale R E sur R plus r", "repere": "permanent"},
                {"mot": "يعني r E sur R plus r", "cible": "centre:0"},
                {"mot": "كيبقى r sur R", "cible": "centre:1"}]),
    diapo_sim("ex_rl9_32", "Question 3-2 : r à partir des deux asymptotes", "Ici : r = 30 × 1,5/4,5 = 10 Ω ; contrôle : 4,5 + 1,5 = 6 V = E.",
      F2019, "Le calcul de r dans le national 2019 R, puis avec nos asymptotes",
      "ف le national، كيقراو U R égale huit volts، و r égale dix ohms. ف التمرين ديالنا، عندنا les deux asymptotes: u R ف le régime permanent égale quatre virgule cinq volts، و u b égale un virgule cinq volt. r égale R fois u b sur u R: trente fois un virgule cinq sur quatre virgule cinq، كتعطي dix ohms. و كنتأكدو: quatre virgule cinq plus un virgule cinq، six volts، هي E.",
      centre=[("r = R·u_b(∞)/u_R(∞) = 30 × 1,5/4,5", "r égale R fois u b sur u R"), ("r = 10 Ω", "كتعطي dix ohms")],
      pointage=[{"mot": "ف le national، كيقراو", "commande": "play_until", "parametres": {"moment": "r"}},
                {"mot": "r égale dix ohms. ف", "repere": "r"},
                {"mot": "r égale R fois u b sur u R", "cible": "centre:0"},
                {"mot": "كتعطي dix ohms", "cible": "centre:1"}]),
    diapo_sim("ex_rl9_4", "Question 4 : τ par les 63 %, puis L", "Sans tangente : u_R(τ) = 0,63 × 4,5 ≈ 2,8 V ⇒ τ = 5 ms ; L = 5·10⁻³ × 40 = 0,2 H.",
      POURCENT, "La méthode des 63 % sur la courbe du cours",
      "ما كايناش tangente. نخدمو ب soixante-trois pour cent. ف الدرس: soixante-trois pour cent ديال cent milliampères. كنرسمو l'horizontale حتى ل la courbe، ماشي حتى ل شي خط آخر. من بعد كنهبطو ل l'axe des temps، وكنقراو tau. ف التمرين ديالنا: zéro virgule soixante-trois fois quatre virgule cinq، يعني environ deux virgule huit volts، على la courbe b. كنقراو tau égale cinq millisecondes. إذن L égale tau fois R plus r: cinq fois dix puissance moins trois، fois quarante، كتعطي zéro virgule deux henry.",
      centre=[("u_R(τ) = 0,63 × 4,5 ≈ 2,8 V ⇒ τ = 5 ms", "كنقراو tau égale cinq millisecondes"), ("L = τ·(R + r) = 0,2 H", "كتعطي zéro virgule deux henry")],
      pointage=[{"mot": "ما كايناش tangente", "commande": "play_until", "parametres": {"moment": "courbe"}},
                {"mot": "كنرسمو l'horizontale", "commande": "play_until", "parametres": {"moment": "ligne_63"}},
                {"mot": "من بعد كنهبطو", "commande": "play_until", "parametres": {"moment": "projection"}},
                {"mot": "وكنقراو tau", "repere": "tau"},
                {"mot": "كنقراو tau égale cinq millisecondes", "cible": "centre:0"},
                {"mot": "كتعطي zéro virgule deux henry", "cible": "centre:1"}]),
    diapo_sim("ex_rl9_5", "Question 5 : l'énergie au point P", "En P : u_R = E/2 = 3 V, i = 3/30 = 0,1 A ; E_m = ½ × 0,2 × 0,1² = 1·10⁻³ J.",
      ENERGIE, "La barre E_m suit i² : on prend i à l'instant demandé",
      "شوف: كنسدو l'interrupteur. i كتطلع، و la barre ديال l'énergie كتطلع معاها: E m égale un demi L i au carré، مع i ديال اللحظة. ف التمرين ديالنا، اللحظة هي t P: u R égale u b، إذن u R égale E sur deux، trois volts. i égale trois sur trente، zéro virgule un ampère. E m égale un demi fois zéro virgule deux fois zéro virgule un au carré: un fois dix puissance moins trois joule. ماشي le maximum، حيت ف le régime permanent i كتوصل ل zéro virgule quinze ampère.",
      centre=[("i(t_P) = (E/2)/R = 0,1 A", "zéro virgule un ampère"), ("E_m = ½·L·i² = 1·10⁻³ J", "un fois dix puissance moins trois joule")],
      pointage=[{"mot": "i كتطلع", "commande": "play_until", "parametres": {"moment": "monte"}},
                {"mot": "la barre ديال l'énergie", "repere": "barre"},
                {"mot": "E m égale un demi L i au carré", "repere": "formule"},
                {"mot": "zéro virgule un ampère", "cible": "centre:0"},
                {"mot": "un fois dix puissance moins trois joule", "cible": "centre:1"},
                {"mot": "ماشي le maximum", "commande": "play_until", "parametres": {"moment": "maximum"}}]),
  ]),
  "facile": deck("facile", "Plus facile, pour s'entraîner", [
    qcm_facile("fa_rl9_1", "Plus facile : l'image de i", "سؤال ساهل على l'image ديال i.",
      "Pour visualiser une tension image de i(t), on visualise…",
      ["u_R, car u_R = R·i", "u_b, car la bobine est traversée par i", "E, la tension du générateur"], 0, {
        "0": {"juste": rep("برافو! u R égale R fois i: proportionnelle ل i.", "Juste : u_R = R·i est proportionnelle à i.")},
        "1": {"1": rep("u b فيها L dé i sur dé t: ماشي proportionnelle ل i. عاود.", "u_b contient L·di/dt : elle n'est pas proportionnelle à i. Réessaie."),
              "2": rep("الجواب هو u R، حيت u R égale R fois i.", "Réponse : u_R = R·i.")},
        "2": {"1": rep("E ثابتة، ما كتبدلش مع i. عاود.", "E est constante, elle ne suit pas i. Réessaie."),
              "2": rep("الجواب هو u R: u R égale R fois i.", "Réponse : u_R = R·i.")}},
      "Pour visualiser l'image de i، on visualise quelle tension ?"),
    vrai_faux_facile("fa_rl9_2", "Plus facile : les deux courbes", "سؤال ساهل على u R و u b.",
      "On ferme K à t = 0 ; u_R et u_b sont enregistrées.",
      [("u_b(0) = E.", True, "i(0) = 0 donc u_R(0) = 0, et u_R + u_b = E donne u_b(0) = E."),
       ("À chaque instant, u_R + u_b = E.", True, "C'est la loi d'additivité des tensions dans la maille."),
       ("La courbe qui monte depuis 0 est u_b.", False, "C'est u_R qui part de 0 et monte ; u_b part de E et descend vers r·I_p.")]),
    association_facile("fa_rl9_31", "Plus facile : le régime permanent", "سؤال ساهل: ربط كل grandeur ب l'expression ديالها ف le régime permanent.",
      "Régime permanent : di/dt = 0, i = I_p = E/(R + r).",
      "Associe chaque grandeur à son expression.",
      [("1", "u_R(∞)"), ("2", "u_b(∞)"), ("3", "u_b(∞)/u_R(∞)")],
      [("a", "R·E/(R + r)"), ("b", "r·E/(R + r)"), ("c", "r/R")],
      {"1": "a", "2": "b", "3": "c"},
      {"1-a": (True, "Juste : u_R = R·I_p = R·E/(R + r).", "صحيح: u R égale R I p، يعني R E sur R plus r."),
       "1-b": (False, "r·I_p, c'est la tension de la bobine, pas celle de R.", "r I p هي la tension ديال la bobine، ماشي ديال R."),
       "1-c": (False, "r/R est un rapport sans unité, pas une tension.", "r sur R ماشي tension، هادا rapport."),
       "2-a": (False, "R·I_p, c'est u_R ; pour la bobine il reste r·I_p.", "R I p هي u R. ل la bobine كيبقى r I p."),
       "2-b": (True, "Juste : di/dt = 0, donc u_b = r·I_p = r·E/(R + r).", "صحيح: dé i sur dé t égale zéro، إذن u b égale r I p."),
       "2-c": (False, "r/R n'est pas une tension.", "r sur R ماشي tension."),
       "3-a": (False, "Le quotient de deux tensions n'a pas d'unité : E se simplifie.", "le quotient ديال deux tensions، E كتمشي. عاود."),
       "3-b": (False, "En divisant, E et (R + r) se simplifient.", "ملي كنقسمو، E و R plus r كيمشيو."),
       "3-c": (True, "Juste : (r·I_p)/(R·I_p) = r/R.", "صحيح: r I p sur R I p égale r sur R.")},
      "(1 ; a) (2 ; b) (3 ; c) : u_b(∞)/u_R(∞) = r/R, donc r = R·u_b(∞)/u_R(∞).",
      "الجواب: un مع a، deux مع b، trois مع c. إذن r égale R fois u b sur u R."),
    qcm_facile("fa_rl9_32", "Plus facile : calculer r", "سؤال ساهل باش نحسبو r.",
      "u_R(∞) = 4,5 V, u_b(∞) = 1,5 V, R = 30 Ω. r = R·u_b(∞)/u_R(∞) vaut…",
      ["10 Ω", "90 Ω", "1,5 Ω"], 0, {
        "0": {"juste": rep("برافو! trente fois un virgule cinq sur quatre virgule cinq، dix ohms.", "Juste : r = 30 × 1,5/4,5 = 10 Ω.")},
        "1": {"1": rep("قلبتي le rapport: u b فوق، و u R لتحت. عاود.", "Rapport inversé : u_b au numérateur. Réessaie."),
              "2": rep("الجواب هو dix ohms: R fois u b sur u R.", "Réponse : 10 Ω.")},
        "2": {"1": rep("un virgule cinq هي tension ب volt، ماشي résistance. عاود.", "1,5 V est une tension, pas une résistance. Réessaie."),
              "2": rep("الجواب هو dix ohms.", "Réponse : r = 30 × 1,5/4,5 = 10 Ω.")}},
      "u R égale quatre virgule cinq volts، u b égale un virgule cinq volt، R égale trente ohms. r vaut ?"),
    qcm_facile("fa_rl9_4", "Plus facile : 63 % de quoi ?", "سؤال ساهل على la méthode ديال soixante-trois pour cent.",
      "u_R(∞) = 4,5 V et E = 6 V. Pour lire τ sur la courbe de u_R, on cherche le point d'ordonnée…",
      ["≈ 2,8 V", "≈ 3,8 V", "≈ 1,7 V"], 0, {
        "0": {"juste": rep("برافو! zéro virgule soixante-trois fois quatre virgule cinq، environ deux virgule huit volts.", "Juste : 0,63 × 4,5 ≈ 2,8 V.")},
        "1": {"1": rep("خديتي soixante-trois pour cent ديال E. خاص la valeur النهائية ديال u R. عاود.", "Tu as pris 63 % de E ; il faut 63 % de u_R(∞). Réessaie."),
              "2": rep("الجواب: environ deux virgule huit volts، soixante-trois pour cent ديال quatre virgule cinq.", "Réponse : 0,63 × 4,5 ≈ 2,8 V.")},
        "2": {"1": rep("هادي trente-sept pour cent، ديال la décharge ماشي l'établissement. عاود.", "Ça, c'est 37 % : pas pour une courbe qui monte. Réessaie."),
              "2": rep("الجواب: environ deux virgule huit volts.", "Réponse : 0,63 × 4,5 ≈ 2,8 V.")}},
      "u R max égale quatre virgule cinq volts. On cherche quelle ordonnée ?"),
    qcm_facile("fa_rl9_5", "Plus facile : l'énergie", "سؤال ساهل على l'énergie ديال la bobine.",
      "L = 0,2 H et, à l'instant t_P, i = 0,1 A. E_m = ½·L·i² vaut…",
      ["1·10⁻³ J", "1·10⁻² J", "2·10⁻³ J"], 0, {
        "0": {"juste": rep("برافو! un demi fois zéro virgule deux fois zéro virgule zéro un، un fois dix puissance moins trois joule.", "Juste : ½ × 0,2 × 0,01 = 1·10⁻³ J.")},
        "1": {"1": rep("نسيتي le carré ديال i. عاود.", "Tu as oublié le carré de i. Réessaie."),
              "2": rep("الجواب: un fois dix puissance moins trois joule، i au carré.", "Réponse : 1·10⁻³ J (i²).")},
        "2": {"1": rep("نسيتي un demi. عاود.", "Tu as oublié le ½. Réessaie."),
              "2": rep("الجواب: un fois dix puissance moins trois joule، مع un demi.", "Réponse : 1·10⁻³ J (avec ½).")}},
      "L égale zéro virgule deux henry، i égale zéro virgule un ampère. E m vaut ?"),
  ]),
  "similaire": {
    "id": ID + "_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": "Même montage (figure 1) avec un autre générateur (E inconnue), une autre bobine (L, r inconnues) et R = 60 Ω. À t = 0, on ferme K ; on enregistre u_R(t) et u_b(t) : courbes (a) et (b) de la figure 2, qui se coupent au point P. Aucune tangente n'est tracée.",
      "intro_dit": "نفس التمرين، بقيم أخرى. R égale soixante ohms، و ما عارفينش E و L و r.",
      "figures": [montage("Figure 1 : le montage"),
                  courbes(E2, UR2, TAU2 * 1000, 30, 5, 13, list(range(0, 14)), "a", "Figure 2 : les courbes (a) et (b)")],
      "donnees": ["R = 60 Ω", "E, L et r inconnues", "u_b = L·di/dt + r·i", "On prend 1 − e⁻¹ ≈ 0,63", "E_m = ½·L·i²"],
      "questions": [
        P(question_semblable("1", "On veut visualiser une tension image de l'intensité i(t). Indiquer sur le schéma le branchement du système d'acquisition, et justifier le choix de la tension visualisée.",
          phrase(ATT1), ["u_R = R·i", "image de i", "en dérivation", "aux bornes de R", "entrée Y", "masse M"], ["u_b est l'image de i"],
          corr([("1 : u_R = R·i est l'image de i ; en dérivation aux bornes de R.", "u R égale R fois i"),
                ("Entrée Y au point commun de R et de la bobine ; masse M au point commun de R et du générateur.", "l'entrée Y ف le point commun ديال R و la bobine")],
               "u R égale R fois i، هي l'image ديال i. l'entrée Y ف le point commun ديال R و la bobine، و la masse M ف le point commun ديال R و le générateur.")), 0.75),
        P(question_semblable("2", "Identifier, en justifiant, la courbe qui représente u_R(t) et celle qui représente u_b(t), puis en déduire la valeur de E.",
          phrase(ATT2_B), ["u_R(0) = 0", "u_b(0) = E", "courbe (a)", "courbe (b)"], ["u_R(0) = E"],
          corr([("2 : u_R(0) = R·i(0) = 0 : la courbe (a) est u_R(t) ; la courbe (b) est u_b(t).", "la courbe a هي u R"),
                ("u_b(0) = E : on lit E = 12 V.", "E égale douze volts")],
               "u R de zéro égale zéro، إذن la courbe a هي u R، و la courbe b هي u b. u b de zéro égale E: E égale douze volts.")), 0.75),
        P(question_semblable("3-1", "Montrer qu'en régime permanent u_b(∞) = r·E/(R + r) et u_R(∞) = R·E/(R + r), puis que r = R·u_b(∞)/u_R(∞).",
          phrase(ATT31), ["di/dt = 0", "u_b = r·I_p", "u_R = R·I_p", "I_p = E/(R + r)"], ["u_b(∞) = 0"],
          corr([("3-1 : di/dt = 0 : u_b = r·I_p, u_R = R·I_p, I_p = E/(R + r)", "dé i sur dé t égale zéro"),
                ("u_b(∞)/u_R(∞) = r/R ⇒ r = R·u_b(∞)/u_R(∞)", "r égale R fois u b sur u R")],
               "dé i sur dé t égale zéro: u b égale r I p، و u R égale R I p. كنقسمو: r égale R fois u b sur u R.")), 0.5),
        P(question_semblable("3-2", "Calculer la valeur de r.",
          valeur("r", 20, "Ω", "u_R(∞) = 9 V ; u_b(∞) = 3 V ; r = R·u_b(∞)/u_R(∞) = 60 × 3/9 = 20 Ω"), ["r = R·u_b(∞)/u_R(∞)", "Ω"], ["r = R·u_R(∞)/u_b(∞)"],
          corr([("3-2 : u_R(∞) = 9 V ; u_b(∞) = 3 V ; r = 60 × 3/9", "soixante fois trois sur neuf"), ("r = 20 Ω", "r égale vingt ohms")],
               "u R égale neuf volts، u b égale trois volts. r égale soixante fois trois sur neuf. r égale vingt ohms.")), 0.5),
        P(question_semblable("4", "Déterminer graphiquement la constante de temps τ (préciser la méthode), puis calculer l'inductance L.",
          valeur("L", 0.4, "H", "u_R(τ) = 0,63 × 9 ≈ 5,7 V ⇒ τ = 5 ms ; L = τ·(R + r) = 5·10⁻³ × (60 + 20) = 0,4 H"), ["0,63 × u_R(∞)", "L = τ·(R + r)", "H"], ["0,63 × E", "L = τ·R"],
          corr([("4 : u_R(τ) = 0,63 × 9 ≈ 5,7 V ⇒ τ = 5 ms", "tau égale cinq millisecondes"), ("L = τ·(R + r) = 5·10⁻³ × 80 = 0,4 H", "zéro virgule quatre henry")],
               "zéro virgule soixante-trois fois neuf، environ cinq virgule sept volts: tau égale cinq millisecondes. L égale tau fois R plus r: zéro virgule quatre henry.")), 1),
        P(question_semblable("5", "Les deux courbes se coupent au point P, à l'instant t_P. Montrer que i(t_P) = E/(2R), puis calculer l'énergie magnétique E_m emmagasinée dans la bobine à cet instant.",
          valeur("E_m", 2e-3, "J", "u_R(t_P) = E/2 ⇒ i(t_P) = E/(2R) = 12/120 = 0,1 A ; E_m = ½·L·i² = ½ × 0,4 × 0,1² = 2·10⁻³ J"), ["u_R = u_b", "u_R = E/2", "E_m = ½·L·i²", "J"], ["E_m = ½·L·I_p²"],
          corr([("5 : en P, u_R = u_b = E/2 ⇒ i(t_P) = E/(2R) = 12/120 = 0,1 A", "i de t P égale E sur deux R"),
                ("E_m = ½ × 0,4 × 0,1² = 2·10⁻³ J", "deux fois dix puissance moins trois joule")],
               "ف P، u R égale u b égale E sur deux. i de t P égale E sur deux R: douze sur cent vingt، zéro virgule un ampère. E m égale un demi fois zéro virgule quatre fois zéro virgule un au carré: deux fois dix puissance moins trois joule.")), 1),
      ]}}
}

if __name__ == "__main__":
    ecrire(EX)
