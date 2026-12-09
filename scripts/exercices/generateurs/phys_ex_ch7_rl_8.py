# Exercice de physique, ch. 7 (dipôle RL), niveau moyen n° 8 : visualiser i par u_R — brancher le système
# d'acquisition, reconnaître u_R(t) parmi deux courbes, puis exploiter : I_p, r, τ par la tangente, L.
# Écrit en Python pour un JSON sûr (outils communs : scripts/exercices/outils_ex.py).
#
# Sources comparées (lecture seule, rien de copié) :
#  - carte_national phys_ch7_dipole_RL/C3 : formulations « Recopier le schéma … indiquer comment est branché le système
#    d'acquisition pour visualiser u_R(t) » (2022 R), « Choisir parmi les courbes (1) et (2) celle qui représente u_R(t) »
#    (2019 R) ; attendus 2022 R (entrée au point commun R–bobine, masse au point commun R–générateur) ; pièges « brancher
#    sur la bobine », « oublier r ». C7 : attendus 2026 N (asymptote, r, τ par la tangente, L = τ(R + r)).
#  - nationaux ouverts : 2022 R ex. 3 (1.1 à 1.5 : branchement 0,25 ; U₀ 0,25 ; r 0,5 ; L 0,25) et 2019 R ex. 3
#    (I-1 à I-6 : choisir u_R 0,5 ; r 0,5 ; τ 0,25 ; L 0,25) : même enchaînement « brancher → choisir → lire → déduire »,
#    mêmes verbes, barème de même ordre ; situation et nombres à nous (E = 8 V, R = 70 Ω, L = 0,32 H, r = 10 Ω).
#  - exploration backend/data/curriculum/exploration/dipole_RL.json : cas_types « permanent », « r », « L » ;
#    erreurs_examen « identifier les courbes : confondre u_R et u_b », « I₀ = E/R », « unités ms non converties ».
#  - cours phys_ch7_dipole_RL : rl_m1_montage (circuit-rl.html?vue=montage), rl_m2_fermeture (vue etablissement),
#    rl_m4_I0, rl_l1_tangente (courbe.html?vue=tangente), rl_l3_r / rl_l4_L (figures.html?fig=fig_r_L).
#  - séries en ligne : non ouvertes (domaines bloqués dans le conteneur) ; on suit la forme des nationaux ci-dessus.
#    Nos données sont réglées dans circuit-rl.html (E = 8 V, R = 70 Ω, L = 0,32 H ; r = 10 Ω fixe de la simulation) :
#    l'explication montre les mêmes valeurs (U_R = 7 V, I₀ = 100 mA).
import sys, math, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from outils_ex import *

ID = "phys_ex_ch7_rl_8"
SIMD = "/media/simulations/physics/dipole-rl-tableau/"
E, R, r, L = 8, 70, 10, 0.32
PAR = f"&E={E}&R_ohm={R}&L_H={L}"
MONTAGE = SIMD + "circuit-rl.html?vue=montage" + PAR
ETAB = SIMD + "circuit-rl.html?vue=etablissement" + PAR
TANG = SIMD + "courbe.html?vue=tangente"
FIG_RL = SIMD + "figures.html?fig=fig_r_L"

IP = E / (R + r)                 # 0,1 A
UR = R * IP                      # 7 V
UB = r * IP                      # 1 V
TAU = L / (R + r)                # 4 ms
assert abs(IP - 0.1) < 1e-12 and abs(UR - 7) < 1e-12 and abs(UB - 1) < 1e-12 and abs(TAU - 4e-3) < 1e-12
assert abs(UR / R - IP) < 1e-12 and abs(E / IP - R - r) < 1e-9 and abs(TAU * (R + r) - L) < 1e-12
# semblable : autre bobine, autre générateur ; la courbe de u_R est cette fois la (2)
E2, R2, r2, L2 = 12, 40, 20, 0.3
IP2, UR2, UB2, TAU2 = E2 / (R2 + r2), R2 * E2 / (R2 + r2), r2 * E2 / (R2 + r2), L2 / (R2 + r2)
assert abs(IP2 - 0.2) < 1e-12 and abs(UR2 - 8) < 1e-12 and abs(UB2 - 4) < 1e-12 and abs(TAU2 - 5e-3) < 1e-12
assert abs(E2 / IP2 - R2 - r2) < 1e-9 and abs(TAU2 * (R2 + r2) - L2) < 1e-12


def montage(titre):
    """E à gauche, K et la bobine en haut, R à droite (entre la bobine et le retour au générateur) ; A : point commun de la
    bobine et de R ; B : point commun de R et du générateur ; le système d'acquisition (entrée Y, masse M) à brancher."""
    return schema(titre, 11, 5.0,
        dipole([1, 0.8], [1, 3.8], "G", "E", pos="o"),
        fil([1, 3.8], [1.5, 3.8]),
        dipole([1.5, 3.8], [3.1, 3.8], "K", "K"),
        dipole([3.1, 3.8], [6.1, 3.8], "L", "(L, r)", pos="s"),
        fil([6.1, 3.8], [7, 3.8]),
        dipole([7, 3.8], [7, 0.8], "R", "R", pos="o"),
        fil([7, 0.8], [1, 0.8]),
        borne([7, 3.8], "A", pos="ne"), borne([7, 0.8], "B", pos="se"),
        courant([7, 3.3], "b", "i"),
        tension([7.6, 1.8], [7.6, 2.8], "u_R", couleur="vert", pos="e"),
        tension([5.3, 4.4], [3.9, 4.4], "u_b", couleur="orange", pos="n"),
        [{"f": "rect", "de": [8.7, 1.3], "a": [10.8, 3.3]}],
        borne([8.7, 2.9], "", pos="o"), texte([8.85, 2.9], "entrée Y", ancre="gauche"),
        texte([9.75, 2.3], "système", taille="petit"), texte([9.75, 1.95], "d'acquisition", taille="petit"),
        borne([8.7, 1.6], "", pos="o"), texte([8.85, 1.6], "masse M", ancre="gauche"))


def courbes(E_, UR_, tau_ms, tmax, pas_t, umax, pas_u, ur_est, titre):
    """u_R(t) = U_R(1 − e^(−t/τ)) et u_b(t) = E − u_R(t), calculées point par point ; ur_est : numéro de la courbe de u_R."""
    fur = lambda t: UR_ * (1 - math.exp(-t / tau_ms))
    fub = lambda t: E_ - fur(t)
    nb = 2 if ur_est == 1 else 1
    return figure_courbe(titre, axe("t", 0, tmax, "ms", list(range(0, tmax + 1, pas_t))),
        axe("u", 0, umax, "V", list(range(0, umax + 1, pas_u))),
        [{"f": "ligne", "pts": pts(fur, 0, tmax), "lisse": True, "couleur": "vert"},
         {"f": "ligne", "pts": pts(fub, 0, tmax), "lisse": True, "couleur": "orange"},
         {"f": "texte", "at": [tmax * 0.82, UR_ + 0.45 * pas_u], "t": f"({ur_est})", "couleur": "vert"},
         {"f": "texte", "at": [tmax * 0.82, E_ - UR_ + 0.45 * pas_u], "t": f"({nb})", "couleur": "orange"},
         {"f": "ligne", "pts": [[0, 0], [1.2 * tau_ms, 1.2 * UR_]], "couleur": "faible", "trait": "pointille"},
         {"f": "texte", "at": [1.2 * tau_ms + 0.04 * tmax, 1.2 * UR_], "t": "(T)", "couleur": "faible"},
         {"f": "repere", "y": UR_, "couleur": "faible"}],
        legende=f"Courbes (1) et (2) : les tensions u_R(t) et u_b(t) après la fermeture de K à t = 0 ; (T) : tangente à la courbe ({ur_est}) en t = 0.")


def P(q, p):
    q["points"] = p
    return q


ATT1 = ("Le système d'acquisition se branche en dérivation aux bornes du conducteur ohmique R : l'entrée Y est reliée au "
        "point A (point commun de R et de la bobine) et la masse M au point B (point commun de R et du générateur). "
        "Il mesure u_AB = u_R = R·i, image de i.")
ATT2 = ("La courbe (1) représente u_R(t) : à t = 0, i(0) = 0 (la bobine s'oppose à l'établissement du courant), donc "
        "u_R(0) = R·i(0) = 0 ; seule la courbe (1) part de l'origine. La courbe (2) part de E = 8 V : c'est u_b(t).")
ATT1_B = ATT1
ATT2_B = ("La courbe (2) représente u_R(t) : i(0) = 0 donc u_R(0) = R·i(0) = 0 ; seule la courbe (2) part de l'origine. "
          "La courbe (1) part de E = 12 V : c'est u_b(t).")

EX = {
  "id": ID, "type": "exercice", "version": 1, "status": "published",
  "matiere": "physique", "chapitre": "dipole_RL", "cours": "phys_ch7_dipole_RL",
  "titre": "Visualiser i par u_R : brancher, choisir la courbe, exploiter", "niveau": "moyen", "duree_min": 25,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre).",
  "competences": ["Brancher un système d'acquisition pour visualiser u_R(t), image de i(t)",
                  "Reconnaître u_R(t) et u_b(t) par leurs valeurs à t = 0",
                  "Lire U_R en régime permanent et en déduire I_p et r",
                  "Déterminer τ par la tangente à l'origine et en déduire L"],
  "enonce": {
    "intro": "On réalise le montage de la figure 1 : un générateur idéal de tension de f.é.m. E, un interrupteur K, une bobine d'inductance L et de résistance r, et un conducteur ohmique de résistance R, montés en série. On veut visualiser, avec un système d'acquisition informatisé (entrée Y, masse M), l'évolution de l'intensité i(t) du courant après la fermeture de K à l'instant t = 0. On enregistre les tensions u_R(t) et u_b(t) : on obtient les courbes (1) et (2) de la figure 2 ; (T) est la tangente à l'une d'elles en t = 0.",
    "intro_dit": "دابا نقراو l'énoncé. عندنا un générateur idéal، la force électromotrice ديالو E، l'interrupteur K، une bobine، l'inductance ديالها L و la résistance ديالها r، و un conducteur ohmique R، كلشي en série. بغينا نشوفو i en fonction de t ب un système d'acquisition، فيه l'entrée Y و la masse M. ف t égale zéro، كنسدو K. كنسجلو u R و u b، وكنلقاو les courbes un و deux ديال la figure deux. و T هي la tangente لوحدة منهم ف t égale zéro.",
    "figures": [montage("Figure 1 : le montage (système d'acquisition à brancher)"),
                courbes(E, UR, TAU * 1000, 24, 2, 9, 1, 1, "Figure 2 : les courbes (1) et (2)")],
    "donnees": ["E = 8 V", "R = 70 Ω", "Bobine : L et r inconnues", "u_b = L·di/dt + r·i"],
    "questions": [
      P(question("1", "Recopier le schéma de la figure 1 et indiquer comment brancher le système d'acquisition pour visualiser la tension u_R(t).",
        "السؤال un: نقل le schéma ديال la figure un، وبين كيفاش نربطو le système d'acquisition باش نشوفو la tension u R en fonction de t.",
        phrase(ATT1),
        ["en dérivation", "aux bornes de R", "entrée Y", "masse M", "point A", "point B", "point commun", "u_R = R·i", "image de i", "et", "car"],
        ["entrée Y et masse aux bornes de la bobine", "en série avec R", "masse au point A, entrée au point B"],
        [aide("La tension à visualiser est u_R : entre quels points du schéma se trouve le conducteur ohmique R ?",
              "la tension اللي بغينا هي u R. بين أشمن deux points كاين le conducteur ohmique R ف le schéma؟"),
         aide("Le système mesure la tension « entrée moins masse » : pour obtenir u_AB = u_R, l'entrée va du côté où le courant entre dans R.",
              "le système كيقيس la tension ديال l'entrée moins la masse. باش نلقاو u A B، يعني u R، l'entrée كتمشي من الجهة فين كيدخل le courant ف R.")],
        corr([("1 : le système d'acquisition est branché en dérivation aux bornes de R.", "en dérivation aux bornes de R"),
              ("Entrée Y au point A (point commun de R et de la bobine).", "l'entrée Y ف le point A"),
              ("Masse M au point B (point commun de R et du générateur) : il mesure u_AB = u_R = R·i.", "la masse M ف le point B")],
             "السؤال un. le système d'acquisition كيتربط en dérivation aux bornes de R. l'entrée Y ف le point A، le point commun ديال R و la bobine. و la masse M ف le point B، le point commun ديال R و le générateur. هكا كيقيس u A B، يعني u R égale R fois i، و u R هي l'image ديال i. ما خاصناش نربطو على la bobine: u b ماشي l'image ديال i."),
        "ex_rl8_1", "fa_rl8_1"), 0.5),
      P(question("2", "Choisir, parmi les courbes (1) et (2) de la figure 2, celle qui représente l'évolution de la tension u_R(t). Justifier.",
        "السؤال deux: ختار، من بين les courbes un و deux ديال la figure deux، اللي كتمثل u R en fonction de t. برر.",
        phrase(ATT2),
        ["à t = 0", "i(0) = 0", "u_R(0) = R·i(0) = 0", "part de l'origine", "courbe (1)", "courbe (2)", "u_b(0) = E", "donc", "car"],
        ["u_R(0) = E", "la courbe qui descend est u_R", "u_b(0) = 0"],
        [aide("Que vaut i juste après la fermeture de K, sachant que la bobine s'oppose à l'établissement du courant ?",
              "شحال كتساوي i مباشرة من بعد ما كنسدو K؟ عقل بلي la bobine كتعارض l'établissement ديال le courant."),
         aide("u_R = R·i : calcule u_R(0), puis regarde quelle courbe part de cette valeur à t = 0.",
              "u R égale R fois i. حسب u R ف zéro، ومن بعد شوف أشمن courbe كتبدا من هاد la valeur ف t égale zéro.")],
        corr([("2 : à t = 0, i(0) = 0 (la bobine s'oppose à l'établissement du courant)", "i de zéro égale zéro"),
              ("u_R(0) = R·i(0) = 0 : seule la courbe (1) part de l'origine.", "u R de zéro égale zéro"),
              ("La courbe (1) représente u_R(t) ; la courbe (2), qui part de E = 8 V, est u_b(t).", "la courbe un هي u R")],
             "السؤال deux. ف t égale zéro، i de zéro égale zéro، حيت la bobine كتعارض l'établissement ديال le courant. إذن u R de zéro égale R fois i de zéro، يعني u R de zéro égale zéro. غير la courbe un اللي كتبدا من l'origine. إذن la courbe un هي u R. و la courbe deux كتبدا من E، huit volts: هي u b."),
        "ex_rl8_2", "fa_rl8_2"), 0.5),
      P(question("3", "Déterminer graphiquement la valeur U_Rmax de la tension u_R en régime permanent, puis en déduire l'intensité I_p du courant en régime permanent.",
        "السؤال trois: لقا بالمبيان U R max، la tension u R ف le régime permanent، ومن بعد استنتج I p، le courant ف le régime permanent.",
        valeur("I_p", 0.1, "A", "U_Rmax = 7 V ; I_p = U_Rmax/R = 7/70 = 0,1 A"),
        ["asymptote", "régime permanent", "U_Rmax", "u_R = R·i", "I_p = U_Rmax/R", "A"],
        ["I_p = E/R", "I_p = U_Rmax × R", "I_p = 7/80"],
        [aide("En régime permanent, la courbe de u_R devient horizontale : lis la valeur de son asymptote sur l'axe des tensions.",
              "ف le régime permanent، la courbe ديال u R كتولي horizontale. قرا la valeur ديال l'asymptote ديالها على l'axe ديال les tensions."),
         aide("u_R = R·i à chaque instant, donc en régime permanent U_Rmax = R·I_p.",
              "u R égale R fois i ف كل لحظة. إذن ف le régime permanent، U R max égale R fois I p.")],
        corr([("3 : l'asymptote de la courbe (1) donne U_Rmax = 7 V", "U R max égale sept volts"),
              ("U_Rmax = R·I_p ⇒ I_p = U_Rmax/R = 7/70", "I p égale U R max sur R"),
              ("I_p = 0,1 A", "zéro virgule un ampère")],
             "السؤال trois. l'asymptote ديال la courbe un كتعطي U R max égale sept volts. و U R max égale R fois I p، إذن I p égale U R max sur R، يعني sept sur soixante-dix، كتعطي zéro virgule un ampère."),
        "ex_rl8_3", "fa_rl8_3"), 0.5),
      P(question("4", "En déduire la valeur de la résistance r de la bobine.",
        "السؤال quatre: استنتج la valeur ديال r، la résistance ديال la bobine.",
        valeur("r", 10, "Ω", "I_p = E/(R + r) ⇒ r = E/I_p − R = 8/0,1 − 70 = 10 Ω"),
        ["I_p = E/(R + r)", "R + r = E/I_p", "r = E/I_p − R", "u_b = r·I_p", "Ω"],
        ["r = 0 (bobine idéale)", "r = E/I_p", "r = U_Rmax/I_p"],
        [aide("En régime permanent, la bobine se comporte comme un conducteur ohmique de résistance r : quelle relation relie E, I_p, R et r ?",
              "ف le régime permanent، la bobine كتولي بحال un conducteur ohmique ديال la résistance r. أشمن relation كتربط E و I p و R و r؟"),
         aide("I_p = E/(R + r), donc R + r = E/I_p. Tu peux vérifier avec l'asymptote de u_b : r·I_p.",
              "I p égale E sur R plus r، إذن R plus r égale E sur I p. وتقدر تتأكد ب l'asymptote ديال u b: r fois I p.")],
        corr([("4 : en régime permanent, I_p = E/(R + r)", "I p égale E sur R plus r"),
              ("r = E/I_p − R = 8/0,1 − 70 = 80 − 70", "r égale E sur I p moins R"),
              ("r = 10 Ω (vérification : u_b → r·I_p = 10 × 0,1 = 1 V, asymptote de la courbe (2))", "r égale dix ohms")],
             "السؤال quatre. ف le régime permanent، I p égale E sur R plus r. إذن r égale E sur I p moins R: huit sur zéro virgule un، يعني quatre-vingts، moins soixante-dix. r égale dix ohms. و كنتأكدو: u b كتمشي ل r fois I p، يعني un volt، و هادي هي l'asymptote ديال la courbe deux."),
        "ex_rl8_4", "fa_rl8_4"), 0.75),
      P(question("5", "Déterminer graphiquement la valeur de la constante de temps τ du dipôle RL.",
        "السؤال cinq: لقا بالمبيان la valeur ديال tau، la constante de temps ديال le dipôle R L.",
        valeur("τ", 4, "ms", "la tangente (T) coupe l'asymptote u = U_Rmax à l'instant t = τ, donc τ = 4 ms"),
        ["tangente (T) à l'origine", "asymptote", "abscisse du point d'intersection", "t = τ", "ms"],
        ["τ = 24 ms (fin de la courbe)", "τ lu à 5τ", "τ = 1 ms"],
        [aide("Repère le point où la tangente (T) rencontre l'asymptote horizontale de la courbe (1).",
              "قلب على النقطة فين la tangente T كتلاقى مع l'asymptote الأفقية ديال la courbe un."),
         aide("L'abscisse de ce point est τ ; tu peux vérifier : u_R(τ) = 0,63 × U_Rmax.",
              "l'abscisse ديال هاد النقطة هي tau. وتقدر تتأكد: u R de tau égale zéro virgule soixante-trois fois U R max.")],
        corr([("5 : la tangente (T) à l'origine coupe l'asymptote u = 7 V au point d'abscisse t = τ", "كتقطع l'asymptote ديال sept volts"),
              ("On lit τ = 4 ms (vérification : u_R(τ) = 0,63 × 7 ≈ 4,4 V)", "tau égale quatre millisecondes")],
             "السؤال cinq. la tangente T à l'origine كتقطع l'asymptote ديال sept volts، ف النقطة اللي l'abscisse ديالها هي tau. كنقراو tau égale quatre millisecondes. و كنتأكدو: u R de tau égale zéro virgule soixante-trois fois sept، يعني environ quatre virgule quatre volts."),
        "ex_rl8_5", "fa_rl8_5"), 0.5),
      P(question("6", "En déduire la valeur de l'inductance L de la bobine.",
        "السؤال six: استنتج la valeur ديال L، l'inductance ديال la bobine.",
        valeur("L", 0.32, "H", "τ = L/(R + r) ⇒ L = τ·(R + r) = 4·10⁻³ × (70 + 10) = 0,32 H"),
        ["τ = L/(R + r)", "L = τ·(R + r)", "ms → s", "10⁻³", "H"],
        ["L = τ·R", "L = τ/(R + r)", "L = 4 × 80"],
        [aide("Quelle relation relie τ, L et la résistance totale du circuit ? N'oublie pas la résistance de la bobine.",
              "أشمن relation كتربط tau و L و la résistance totale ديال le circuit؟ ما تنساش la résistance ديال la bobine."),
         aide("L = τ·(R + r), avec τ en secondes : 4 ms = 4·10⁻³ s.",
              "L égale tau fois R plus r، و tau ب la seconde: quatre millisecondes هي quatre fois dix puissance moins trois seconde.")],
        corr([("6 : τ = L/(R + r) ⇒ L = τ·(R + r)", "L égale tau fois R plus r"),
              ("A.N. : L = 4·10⁻³ × (70 + 10)", "quatre fois dix puissance moins trois"),
              ("L = 0,32 H", "zéro virgule trente-deux henry")],
             "السؤال six. tau égale L sur R plus r، إذن L égale tau fois R plus r. l'application numérique: quatre fois dix puissance moins trois، fois quatre-vingts. L égale zéro virgule trente-deux henry."),
        "ex_rl8_6", "fa_rl8_6"), 0.75),
    ]
  },
  "explication": deck("explication", "Explication animée", [
    diapo_sim("ex_rl8_1", "Question 1 : en dérivation aux bornes de R", "u_R = R·i est l'image de i : on branche le système aux bornes de R (entrée en A, masse en B).",
      MONTAGE, "Le montage du cours avec nos valeurs : E = 8 V, R = 70 Ω, L = 0,32 H",
      "شوف le montage: le générateur، l'interrupteur K، le conducteur ohmique R، و la bobine. نحطو les flèches: i، و u R عكس i. دابا l'appareil de mesure. شوف la voie un: مربوطة en dérivation sur R، حيت u R égale R fois i، و u R هي l'image ديال i. ما خاصناش نربطو على la bobine، حيت u b فيها L dé i sur dé t: ماشي l'image ديال i. ف التمرين ديالنا، R جات حدا le générateur. l'entrée Y ف le point A، بين R و la bobine. و la masse M ف le point B، بين R و le générateur.",
      centre=[("En dérivation aux bornes de R : u_R = R·i", "مربوطة en dérivation sur R"),
              ("Entrée Y en A (R–bobine) ; masse M en B (R–générateur)", "l'entrée Y ف le point A")],
      pointage=[{"mot": "شوف le montage", "commande": "play_until", "parametres": {"moment": "montage"}},
                {"mot": "le conducteur ohmique R", "repere": "resistance"},
                {"mot": "و la bobine", "repere": "bobine"},
                {"mot": "نحطو les flèches", "commande": "play_until", "parametres": {"moment": "fleches"}},
                {"mot": "دابا l'appareil de mesure", "commande": "play_until", "parametres": {"moment": "oscillo"}},
                {"mot": "شوف la voie un", "repere": "voie_1"},
                {"mot": "مربوطة en dérivation sur R", "cible": "centre:0"},
                {"mot": "l'entrée Y ف le point A", "cible": "centre:1"}]),
    diapo_sim("ex_rl8_2", "Question 2 : la courbe qui part de zéro", "i(0) = 0 donc u_R(0) = 0 : u_R part de l'origine ; u_b = E − u_R part de E = 8 V.",
      ETAB, "Nos valeurs : u_R part de 0 et monte vers 7 V",
      "دابا كنسدو K. شوف l'écran: la courbe ديال u R كتبدا من zéro. علاش؟ la bobine كتعارض l'établissement ديال le courant: i de zéro égale zéro، إذن u R de zéro égale R fois zéro، يعني zéro. و u b؟ u b égale E moins u R: ف t égale zéro، u b égale E، huit volts. إذن la courbe اللي كتبدا من l'origine هي u R: la courbe un. و la courbe اللي كتبدا من huit volts هي u b.",
      centre=[("i(0) = 0 ⇒ u_R(0) = 0", "u R de zéro égale R fois zéro"), ("u_b(0) = E = 8 V", "u b égale E، huit volts")],
      pointage=[{"mot": "دابا كنسدو K", "commande": "play_until", "parametres": {"moment": "fermeture"}},
                {"mot": "شوف l'écran", "repere": "ecran"},
                {"mot": "la courbe ديال u R كتبدا من zéro", "commande": "play_until", "parametres": {"moment": "courbe_i"}},
                {"mot": "u R de zéro égale R fois zéro", "cible": "centre:0"},
                {"mot": "u b égale E، huit volts", "cible": "centre:1"},
                {"mot": "هي u R: la courbe un", "repere": "courbe"}]),
    diapo_sim("ex_rl8_3", "Question 3 : U_Rmax puis I_p", "U_Rmax = 7 V ; I_p = U_Rmax/R = 7/70 = 0,1 A = 100 mA.",
      ETAB, "Le régime permanent : u_R ne bouge plus, i = I₀ = 100 mA",
      "شوف la courbe ديال u R: كتطلع، ومن بعد كتولي horizontale. هادا le régime permanent. la valeur ديالها: sept volts، هادي U R max. و u R égale R fois i، إذن I p égale U R max sur R: sept sur soixante-dix، كتعطي zéro virgule un ampère، يعني cent milliampères. شوف، la simulation كتكتب نفس la valeur.",
      centre=[("U_Rmax = 7 V", "هادي U R max"), ("I_p = U_Rmax/R = 7/70 = 0,1 A", "كتعطي zéro virgule un ampère")],
      pointage=[{"mot": "شوف la courbe ديال u R", "commande": "play_until", "parametres": {"moment": "courbe_i"}},
                {"mot": "هادا le régime permanent", "commande": "play_until", "parametres": {"moment": "permanent"}},
                {"mot": "هادي U R max", "cible": "centre:0"},
                {"mot": "كتعطي zéro virgule un ampère", "cible": "centre:1"},
                {"mot": "la simulation كتكتب نفس la valeur", "repere": "regime_permanent"}]),
    diapo_sim("ex_rl8_4", "Question 4 : r à partir de I_p", "Méthode du cours (E = 6 V, R = 50 Ω) ; ici r = E/I_p − R = 8/0,1 − 70 = 10 Ω.",
      FIG_RL, "La méthode sur l'exemple du cours, puis nos valeurs",
      "نشوفو الطريقة ف المثال ديال الدرس. المعطيات: E égale six volts، R égale cinquante ohms، و U R max égale cinq volts. الأول I zéro égale U R max sur R. من بعد I zéro égale E sur R plus r، إذن r égale E sur I zéro moins R، ف المثال dix ohms. دابا التمرين ديالنا: I p égale zéro virgule un ampère، E égale huit volts. r égale huit sur zéro virgule un، يعني quatre-vingts، moins soixante-dix: r égale dix ohms.",
      centre=[("r = E/I_p − R", "r égale E sur I zéro moins R"), ("r = 8/0,1 − 70 = 10 Ω", "r égale dix ohms")],
      pointage=[{"mot": "المعطيات:", "commande": "play_until", "parametres": {"moment": "donnees"}},
                {"mot": "الأول I zéro égale U R max sur R", "commande": "play_until", "parametres": {"moment": "I0"}},
                {"mot": "من بعد I zéro égale E sur R plus r", "commande": "play_until", "parametres": {"moment": "r"}},
                {"mot": "r égale E sur I zéro moins R", "cible": "centre:0"},
                {"mot": "r égale dix ohms", "cible": "centre:1"}]),
    diapo_sim("ex_rl8_5", "Question 5 : τ par la tangente", "La tangente à l'origine coupe l'asymptote à t = τ (cours : 2 ms) ; sur la figure 2 : τ = 4 ms.",
      TANG, "La méthode de la tangente sur la courbe du cours",
      "نشوفو الطريقة على la courbe ديال الدرس. هادي la courbe. شوف l'asymptote، la valeur النهائية. دابا la tangente à l'origine: كتطلع نيشان، وكتقطع l'asymptote. l'abscisse ديال هاد النقطة هي tau، هنا deux millisecondes. ف la figure deux ديال التمرين، نفس الخطوات: la tangente T كتقطع l'asymptote ديال sept volts ف quatre millisecondes. إذن tau égale quatre millisecondes.",
      centre=[("(T) ∩ asymptote : t = τ", "l'abscisse ديال هاد النقطة هي tau"), ("Figure 2 : τ = 4 ms", "إذن tau égale quatre millisecondes")],
      pointage=[{"mot": "هادي la courbe", "commande": "play_until", "parametres": {"moment": "courbe"}},
                {"mot": "شوف l'asymptote", "commande": "play_until", "parametres": {"moment": "asymptote"}},
                {"mot": "دابا la tangente à l'origine", "commande": "play_until", "parametres": {"moment": "tangente"}},
                {"mot": "l'abscisse ديال هاد النقطة هي tau", "repere": "tau"},
                {"mot": "إذن tau égale quatre millisecondes", "cible": "centre:1"}]),
    diapo_sim("ex_rl8_6", "Question 6 : L = τ·(R + r)", "L = τ·(R + r) = 4·10⁻³ × 80 = 0,32 H (τ en secondes, r comptée).",
      FIG_RL, "La dernière ligne de la méthode : L = τ·(R + r)",
      "آخر خطوة ف الطريقة: tau égale L sur R plus r، إذن L égale tau fois R plus r. ف المثال ديال الدرس، deux millisecondes fois soixante. ف التمرين ديالنا: tau égale quatre millisecondes، يعني quatre fois dix puissance moins trois seconde. و R plus r égale quatre-vingts ohms، ما تنساش r. L égale zéro virgule trente-deux henry.",
      centre=[("L = τ·(R + r)", "L égale tau fois R plus r"), ("L = 4·10⁻³ × 80 = 0,32 H", "L égale zéro virgule trente-deux henry")],
      pointage=[{"mot": "آخر خطوة ف الطريقة", "commande": "play_until", "parametres": {"moment": "L"}},
                {"mot": "L égale tau fois R plus r", "cible": "centre:0"},
                {"mot": "ما تنساش r", "repere": "L"},
                {"mot": "L égale zéro virgule trente-deux henry", "cible": "centre:1"}]),
  ]),
  "facile": deck("facile", "Plus facile, pour s'entraîner", [
    qcm_facile("fa_rl8_1", "Plus facile : où brancher ?", "سؤال ساهل على le branchement.",
      "Figure 1 : A entre la bobine et R, B entre R et le générateur. Pour visualiser u_R, on branche…",
      ["l'entrée Y en A et la masse M en B", "l'entrée Y en B et la masse M en A", "l'entrée Y et la masse M aux bornes de la bobine"], 0, {
        "0": {"juste": rep("برافو! en dérivation sur R: l'entrée ف A، و la masse ف B. هكا كنقيسو u A B، يعني u R.", "Juste : entrée en A, masse en B : on mesure u_AB = u_R.")},
        "1": {"1": rep("هادا كيعطي u B A، يعني moins u R: la courbe مقلوبة. l'entrée فين كيدخل le courant ف R. عاود.", "Tu obtiens u_BA = −u_R (courbe inversée). Réessaie."),
              "2": rep("الجواب: l'entrée ف A و la masse ف B، باش نقيسو u R ماشي moins u R.", "Réponse : entrée en A, masse en B.")},
        "2": {"1": rep("هادي u b، ماشي u R. و u b ماشي l'image ديال i. عاود.", "Là, tu visualises u_b, qui n'est pas l'image de i. Réessaie."),
              "2": rep("الجواب: aux bornes de R، l'entrée ف A و la masse ف B. u R égale R fois i.", "Réponse : aux bornes de R, entrée en A, masse en B.")}},
      "Pour visualiser u R، on branche l'entrée et la masse où ?"),
    vrai_faux_facile("fa_rl8_2", "Plus facile : les valeurs à t = 0", "سؤال ساهل على les tensions ف t égale zéro.",
      "On ferme K à t = 0 (E = 8 V).",
      [("u_R(0) = 0, car i(0) = 0.", True, "La bobine s'oppose à l'établissement du courant : i(0) = 0, donc u_R(0) = R·i(0) = 0."),
       ("u_b(0) = 0, car i(0) = 0.", False, "u_b = E − u_R : à t = 0, u_b(0) = E = 8 V (di/dt est maximal, pas nul)."),
       ("La courbe qui part de l'origine est u_R(t).", True, "u_R(0) = 0 : la courbe de u_R part de l'origine, celle de u_b part de E.")]),
    qcm_facile("fa_rl8_3", "Plus facile : I_p", "سؤال ساهل باش نحسبو I p.",
      "U_Rmax = 7 V et R = 70 Ω. En régime permanent, I_p vaut…",
      ["0,1 A", "490 A", "0,0875 A"], 0, {
        "0": {"juste": rep("برافو! I p égale U R max sur R: sept sur soixante-dix، zéro virgule un ampère.", "Juste : I_p = 7/70 = 0,1 A.")},
        "1": {"1": rep("ضربتي، والصحيح نقسمو: u R égale R fois i، إذن i égale u R sur R. عاود.", "Il faut diviser : I_p = U_Rmax/R. Réessaie."),
              "2": rep("الجواب هو zéro virgule un ampère: sept sur soixante-dix.", "Réponse : 7/70 = 0,1 A.")},
        "2": {"1": rep("قسمتي على R plus r، ولكن U R max هي la tension ديال R بوحدها. عاود.", "U_Rmax est la tension de R seule : divise par R. Réessaie."),
              "2": rep("الجواب هو zéro virgule un ampère: U R max sur R، ماشي sur R plus r.", "Réponse : 7/70 = 0,1 A.")}},
      "U R max égale sept volts، R égale soixante-dix ohms. I p vaut ?"),
    qcm_facile("fa_rl8_4", "Plus facile : r", "سؤال ساهل باش نحسبو r.",
      "E = 8 V, I_p = 0,1 A, R = 70 Ω. La résistance r de la bobine vaut…",
      ["10 Ω", "0 Ω", "80 Ω"], 0, {
        "0": {"juste": rep("برافو! r égale E sur I p moins R: quatre-vingts moins soixante-dix، dix ohms.", "Juste : r = 8/0,1 − 70 = 10 Ω.")},
        "1": {"1": rep("la bobine ماشي idéale هنا: u b ف le régime permanent ماشي zéro. عاود.", "La bobine n'est pas idéale : u_b ne tend pas vers 0. Réessaie."),
              "2": rep("الجواب هو dix ohms: E sur I p égale quatre-vingts، moins soixante-dix.", "Réponse : r = 80 − 70 = 10 Ω.")},
        "2": {"1": rep("quatre-vingts هي R plus r، ماشي r بوحدها. عاود.", "80 Ω, c'est R + r. Réessaie."),
              "2": rep("الجواب هو dix ohms: R plus r égale quatre-vingts، و R égale soixante-dix.", "Réponse : r = 80 − 70 = 10 Ω.")}},
      "E égale huit volts، I p égale zéro virgule un ampère، R égale soixante-dix ohms. r vaut ?"),
    qcm_facile("fa_rl8_5", "Plus facile : lire τ", "سؤال ساهل على la tangente.",
      "La tangente à l'origine de la courbe u_R(t) coupe l'asymptote horizontale à l'instant…",
      ["t = τ", "t = 5τ", "t = 0,63·τ"], 0, {
        "0": {"juste": rep("برافو! la tangente à l'origine كتقطع l'asymptote ف t égale tau.", "Juste : en t = τ.")},
        "1": {"1": rep("cinq tau هي فين كيبدا le régime permanent. la tangente كتقطع قبل. عاود.", "5τ marque le régime permanent. Réessaie."),
              "2": rep("الجواب: t égale tau.", "Réponse : t = τ.")},
        "2": {"1": rep("zéro virgule soixante-trois كتخص la valeur ديال u، ماشي الوقت. عاود.", "0,63 concerne la tension u_R(τ), pas le temps. Réessaie."),
              "2": rep("الجواب: t égale tau، و u R de tau égale zéro virgule soixante-trois fois U R max.", "Réponse : t = τ.")}},
      "La tangente à l'origine coupe l'asymptote à quel instant ?"),
    qcm_facile("fa_rl8_6", "Plus facile : calculer L", "سؤال ساهل باش نحسبو L.",
      "τ = 4 ms, R = 70 Ω, r = 10 Ω. L vaut…",
      ["0,32 H", "0,28 H", "320 H"], 0, {
        "0": {"juste": rep("برافو! quatre fois dix puissance moins trois، fois quatre-vingts، zéro virgule trente-deux henry.", "Juste : L = 4·10⁻³ × 80 = 0,32 H.")},
        "1": {"1": rep("ضربتي غير ف R، و نسيتي r. عاود.", "Tu as oublié r : il faut R + r. Réessaie."),
              "2": rep("الجواب هو zéro virgule trente-deux henry: tau fois R plus r.", "Réponse : 0,32 H.")},
        "2": {"1": rep("tau خاصها تكون ب la seconde: quatre millisecondes هي quatre fois dix puissance moins trois. عاود.", "τ en secondes. Réessaie."),
              "2": rep("الجواب هو zéro virgule trente-deux henry.", "Réponse : 0,32 H (τ = 4·10⁻³ s).")}},
      "tau égale quatre millisecondes، R plus r égale quatre-vingts ohms. L vaut ?"),
  ]),
  "similaire": {
    "id": ID + "_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": "Même montage (figure 1) avec un autre générateur et une autre bobine : E = 12 V, R = 40 Ω, bobine (L, r) inconnue. On ferme K à t = 0 et on enregistre u_R(t) et u_b(t) : courbes (1) et (2) de la figure 2 ; (T) est la tangente à l'une d'elles en t = 0.",
      "intro_dit": "نفس التمرين، بقيم أخرى. E égale douze volts، R égale quarante ohms، و la bobine ما معروفاش.",
      "figures": [montage("Figure 1 : le montage (système d'acquisition à brancher)"),
                  courbes(E2, UR2, TAU2 * 1000, 30, 5, 14, 2, 2, "Figure 2 : les courbes (1) et (2)")],
      "donnees": ["E = 12 V", "R = 40 Ω", "Bobine : L et r inconnues", "u_b = L·di/dt + r·i"],
      "questions": [
        P(question_semblable("1", "Recopier le schéma de la figure 1 et indiquer comment brancher le système d'acquisition pour visualiser la tension u_R(t).",
          phrase(ATT1_B), ["en dérivation", "aux bornes de R", "entrée Y", "masse M", "point A", "point B", "u_R = R·i"], ["aux bornes de la bobine"],
          corr([("1 : en dérivation aux bornes de R : entrée Y en A (R–bobine), masse M en B (R–générateur).", "l'entrée Y ف A"),
                ("Il mesure u_AB = u_R = R·i, image de i.", "u R égale R fois i")],
               "en dérivation aux bornes de R: l'entrée Y ف A، و la masse M ف B. هكا كنقيسو u R égale R fois i.")), 0.5),
        P(question_semblable("2", "Choisir, parmi les courbes (1) et (2) de la figure 2, celle qui représente l'évolution de la tension u_R(t). Justifier.",
          phrase(ATT2_B), ["i(0) = 0", "u_R(0) = 0", "part de l'origine", "courbe (2)"], ["u_R(0) = E"],
          corr([("2 : i(0) = 0 ⇒ u_R(0) = R·i(0) = 0 : seule la courbe (2) part de l'origine.", "u R de zéro égale zéro"),
                ("La courbe (2) représente u_R(t) ; la courbe (1), qui part de E = 12 V, est u_b(t).", "la courbe deux هي u R")],
               "i de zéro égale zéro، إذن u R de zéro égale zéro. la courbe deux هي u R، و la courbe un كتبدا من douze volts: هي u b.")), 0.5),
        P(question_semblable("3", "Déterminer graphiquement la valeur U_Rmax de la tension u_R en régime permanent, puis en déduire l'intensité I_p du courant en régime permanent.",
          valeur("I_p", 0.2, "A", "U_Rmax = 8 V ; I_p = U_Rmax/R = 8/40 = 0,2 A"), ["U_Rmax", "I_p = U_Rmax/R", "A"], ["I_p = E/R"],
          corr([("3 : asymptote de la courbe (2) : U_Rmax = 8 V", "U R max égale huit volts"), ("I_p = U_Rmax/R = 8/40 = 0,2 A", "zéro virgule deux ampère")],
               "U R max égale huit volts. I p égale huit sur quarante، كتعطي zéro virgule deux ampère.")), 0.5),
        P(question_semblable("4", "En déduire la valeur de la résistance r de la bobine.",
          valeur("r", 20, "Ω", "r = E/I_p − R = 12/0,2 − 40 = 20 Ω"), ["I_p = E/(R + r)", "r = E/I_p − R", "Ω"], ["r = 0"],
          corr([("4 : I_p = E/(R + r) ⇒ r = E/I_p − R = 12/0,2 − 40", "r égale E sur I p moins R"),
                ("r = 20 Ω (vérification : r·I_p = 4 V, asymptote de la courbe (1))", "r égale vingt ohms")],
               "r égale E sur I p moins R: soixante moins quarante. r égale vingt ohms. و r fois I p égale quatre volts، l'asymptote ديال la courbe un.")), 0.75),
        P(question_semblable("5", "Déterminer graphiquement la valeur de la constante de temps τ du dipôle RL.",
          valeur("τ", 5, "ms", "la tangente (T) coupe l'asymptote u = U_Rmax à l'instant t = τ, donc τ = 5 ms"), ["tangente (T)", "asymptote", "ms"], ["τ = 30 ms"],
          corr([("5 : (T) coupe l'asymptote u = 8 V à t = τ", "la tangente T كتقطع l'asymptote"), ("τ = 5 ms", "tau égale cinq millisecondes")],
               "la tangente T كتقطع l'asymptote ديال huit volts ف tau. tau égale cinq millisecondes.")), 0.5),
        P(question_semblable("6", "En déduire la valeur de l'inductance L de la bobine.",
          valeur("L", 0.3, "H", "L = τ·(R + r) = 5·10⁻³ × (40 + 20) = 0,3 H"), ["L = τ·(R + r)", "10⁻³", "H"], ["L = τ·R"],
          corr([("6 : L = τ·(R + r) = 5·10⁻³ × 60", "L égale tau fois R plus r"), ("L = 0,3 H", "zéro virgule trois henry")],
               "L égale tau fois R plus r: cinq fois dix puissance moins trois، fois soixante. L égale zéro virgule trois henry.")), 0.75),
      ]}}
}

if __name__ == "__main__":
    ecrire(EX)
