# Exercice de physique, ch. 6 (dipôle RC), niveau facile n° 8 : charge à courant constant puis K ouvert ;
# q = I₀·t par i = dq/dt, u_C(t) LINÉAIRE (pas l'exponentielle du RC), pente → C, charge à t₁, palier : i = C·du_C/dt = 0.
# Écrit en Python pour un JSON sûr (outils communs : scripts/exercices/outils_ex.py).
#
# Sources comparées (lecture seule, rien de copié) :
#  - carte du national backend/data/carte_national.json, phys_ch6_dipole_RC/C1 : 2025 N « Exprimer u_C(t) en fonction de
#    I₀, C₀ et t » (attendus : q = I₀·t, q = C₀·u_C, u_C = (I₀/C₀)·t), 2019 N « Montrer que la capacité du condensateur
#    est … » ; piège « générateur de courant : u_C linéaire, pas l'exponentielle du dipôle RC » (2025 N, 2020 R).
#    C2 (secondaire) : 2025 N « Vérifier que C₀ = 1 µF » (pente k, I₀/C₀ = k, piège du µ oublié).
#  - examen backend/data/exams/physique/2025-normale/exam.json, exercice 3, questions 1.1 et 1.2 (0,5 + 0,5 pt) :
#    structure et verbes repris, situation et nombres à nous (I₀ = 6 µA, pente 4 V/s, K rouvert à t₁ = 8 s).
#  - exploration backend/data/curriculum/exploration/dipole_RC.json : cas_type « generateur_courant », pièges
#    « oublier de convertir µF / µA », « dire que le courant traverse le condensateur ».
#  - différent de phys_ex_ch6_rc_2 (même chapitre, même montage) : ici q = I₀·t se MONTRE par i = dq/dt, le piège de
#    l'exponentielle est travaillé, et la courbe a un palier (K ouvert) : i = C·du_C/dt = 0, la charge est gardée.
#  - cours phys_ch6_dipole_RC : simulations generateur-courant.html (réglée sur I0_uA = 6, C_uF = 1,5 : points lus
#    (2 s ; 8 V) et (6 s ; 24 V), k = 4 V/s, C = 1,5 µF) et intensite.html (courant_constant, tangente, pente_nulle).
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from outils_ex import *

ID = "phys_ex_ch6_rc_8"
SIMD = "/media/simulations/physics/dipole-rc-tableau/"
GEN = SIMD + "generateur-courant.html"
INT = SIMD + "intensite.html"


def montage(titre):
    """Générateur idéal de courant I₀ (flèche vers le haut), interrupteur K, condensateur C ; A = armature du haut."""
    return schema(titre, 7, 4.4,
        dipole([1, 0.8], [1, 3.6], "I", "I₀", pos="o"),
        fil([1, 3.6], [2, 3.6]),
        dipole([2, 3.6], [4, 3.6], "K", "K"),
        fil([4, 3.6], [5.6, 3.6]),
        dipole([5.6, 3.6], [5.6, 0.8], "C", "C", pos="o"),
        fil([5.6, 0.8], [1, 0.8]),
        courant([4.9, 3.6], "d", "I₀"),
        tension([6.2, 1.4], [6.2, 3.0], "u_C", pos="e"),
        borne([5.6, 3.6], "A", "n"), borne([5.6, 0.8], "B", "s"))


def courbe(I0_uA, C_uF, t1, umax, du, titre):
    """u_C(t) = (I₀/C)·t jusqu'à t₁ (K fermé), puis constante (K ouvert : plus de courant)."""
    k = I0_uA / C_uF
    u = lambda t: k * min(t, t1)
    els = []
    for x in range(0, 11):
        els.append({"f": "ligne", "pts": [[x, 0], [x, umax]], "couleur": "faible"})
    for y in range(0, umax + 1, du):
        els.append({"f": "ligne", "pts": [[0, y], [10, y]], "couleur": "faible"})
    els.append({"f": "ligne", "pts": pts(u, 0, 10, n=100), "couleur": "rouge"})
    els.append({"f": "texte", "at": [t1 + 1, k * t1 + du * 0.4], "t": "u_C(t)", "couleur": "rouge"})
    return figure_courbe(titre, axe("t", 0, 10, "s", list(range(0, 11))),
                         axe("u_C", 0, umax, "V", list(range(0, umax + 1, du))), els,
                         legende=f"K fermé à t = 0, ouvert à t₁ = {t1} s.")


# ---------------------------------------------------------------- données (construites à rebours) et contrôles
I0, C, T1 = 6e-6, 1.5e-6, 8
K = I0 / C                                 # 4 V/s
U2, U6 = K * 2, K * 6                      # 8 V et 24 V : lus sur des nœuds du quadrillage
K_LU = (U6 - U2) / (6 - 2)
C_DED = I0 / K_LU                          # 1,5·10⁻⁶ F
U1 = K * T1                                # 32 V
Q1 = I0 * T1                               # 4,8·10⁻⁵ C
assert abs(U2 - 8) < 1e-9 and abs(U6 - 24) < 1e-9 and abs(K_LU - 4) < 1e-9
assert abs(C_DED - 1.5e-6) < 1e-15 and abs(U1 - 32) < 1e-9 and abs(Q1 - 4.8e-5) < 1e-15 and abs(C * U1 - Q1) < 1e-15
# semblable : I₀ = 9 µA, C = 3 µF → k = 3 V/s ; points (2 s ; 6 V), (6 s ; 18 V) ; t₁ = 7 s → U₁ = 21 V, Q₁ = 6,3·10⁻⁵ C
I0B, CB, T1B = 9e-6, 3e-6, 7
KB = I0B / CB
assert abs(KB - 3) < 1e-9 and abs(KB * 2 - 6) < 1e-9 and abs(KB * 6 - 18) < 1e-9
assert abs(I0B / KB - 3e-6) < 1e-15 and abs(I0B * T1B - 6.3e-5) < 1e-15 and abs(CB * KB * T1B - 6.3e-5) < 1e-15

FIG1 = montage("Figure 1 : le montage")
FIG2 = courbe(6, 1.5, T1, 40, 4, "Figure 2 : la tension u_C(t)")
FIG2B = courbe(9, 3, T1B, 30, 3, "Figure 2 : la tension u_C(t)")

ATT1 = ("i = dq/dt et, K fermé, i = I₀ (constante) : la charge q de l'armature A augmente de I₀ chaque seconde. "
        "Une fonction dont la dérivée est la constante I₀ s'écrit q(t) = I₀·t + q(0), et q(0) = 0 (condensateur "
        "initialement déchargé). Donc q(t) = I₀·t.")
ATT2 = ("q = C·u_C, donc u_C = q/C = (I₀·t)/C : u_C(t) = (I₀/C)·t. C'est une fonction linéaire du temps (une droite "
        "qui passe par l'origine), et non l'exponentielle E·(1 − e^(−t/RC)) de la charge sous une tension E.")
ATT5 = ("Pour t > t₁, u_C est constante : du_C/dt = 0, donc i = C·du_C/dt = 0 (K ouvert, aucun courant). "
        "La charge ne varie plus : le condensateur garde q = Q₁ = C·u_C(t₁) = 4,8·10⁻⁵ C.")
ATT5B = ATT5.replace("4,8·10⁻⁵ C", "6,3·10⁻⁵ C")

SET = {"commande": "set_parameters", "parametres": {"I0_uA": 6, "C_uF": 1.5}}
def regler(mot):
    d = {"mot": mot}; d.update(SET); return d


def avec_points(q, p):
    q["points"] = p
    return q


EX = {
  "id": ID, "type": "exercice", "version": 1, "status": "published",
  "matiere": "physique", "chapitre": "dipole_RC", "cours": "phys_ch6_dipole_RC",
  "titre": "Courant constant puis K ouvert : la droite et le palier de u_C", "niveau": "facile", "duree_min": 15,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre).",
  "competences": ["Utiliser i = dq/dt pour montrer que q = I₀·t à courant constant",
                  "Exprimer u_C(t) = (I₀/C)·t avec q = C·u_C (droite, pas exponentielle)",
                  "Déterminer C à partir de la pente de la droite u_C(t)",
                  "Utiliser i = C·du_C/dt pour interpréter un palier de u_C"],
  "enonce": {
    "intro": "Un condensateur de capacité C inconnue, initialement déchargé, est branché en série avec un interrupteur K aux bornes d'un générateur idéal de courant qui débite un courant d'intensité constante I₀ = 6 µA (figure 1) ; le courant arrive sur l'armature A. À t = 0, on ferme K ; à la date t₁ = 8 s, on ouvre K. Un système d'acquisition enregistre la tension u_C(t) = u_AB aux bornes du condensateur (figure 2).",
    "intro_dit": "دابا نقراو l'énoncé. عندنا un condensateur، la capacité ديالو C ما معروفاش، وفالبداية déchargé. مربوط en série مع l'interrupteur K، مع un générateur idéal de courant، كيعطي un courant ثابت، I zéro égale six microampères، وle courant كيدخل من l'armature A. فt égale zéro، كنسدو K. وفt un égale huit secondes، كنحلو K. و كنسجلو la tension u C، وهي la figure deux.",
    "figures": [FIG1, FIG2],
    "donnees": ["I₀ = 6 µA = 6·10⁻⁶ A", "t₁ = 8 s", "Le condensateur est déchargé à t = 0.", "i = dq/dt ; q = C·u_C"],
    "questions": [
      avec_points(question("1", "En utilisant la relation i = dq/dt, montrer que, pour 0 ≤ t ≤ t₁, la charge de l'armature A s'écrit q(t) = I₀·t.",
        "السؤال un: استعمل la relation i égale dé q sur dé t. وبين بلي، بين zéro و t un، la charge ديال l'armature A هي q égale I zéro fois t.",
        phrase(ATT1),
        ["i = dq/dt", "i = I₀", "constante", "dérivée", "q(0) = 0", "déchargé", "donc", "car"],
        ["q = C·I₀·t", "q(0) = I₀", "q = I₀/t"],
        [aide("K fermé, quelle est l'intensité i du courant qui arrive sur A ? Elle change ou elle reste la même ?",
              "ملي K مسدود، شحال l'intensité i ديال le courant اللي كيوصل لA؟ كتبدل ولا كتبقى هي هي؟"),
         aide("dq/dt = I₀ constante : q est une fonction de t de dérivée constante. N'oublie pas la valeur de q à t = 0.",
              "dé q sur dé t égale I zéro، ثابتة: q fonction ديال t، la dérivée ديالها ثابتة. ما تنساش la valeur ديال q فt égale zéro.")],
        corr([("1 : i = dq/dt et i = I₀ = constante", "i égale dé q sur dé t"),
              ("donc q(t) = I₀·t + q(0)", "q de t égale I zéro fois t plus q de zéro"),
              ("q(0) = 0 (condensateur déchargé) : q(t) = I₀·t", "q de zéro égale zéro")],
             "السؤال un. i égale dé q sur dé t، وi égale I zéro، ثابتة. إذن q de t égale I zéro fois t plus q de zéro. وle condensateur كان déchargé، إذن q de zéro égale zéro، وq égale I zéro fois t."),
        "ex_rc8_1", "fa_rc8_1"), 0.5),
      avec_points(question("2", "Sachant que q = C·u_C, exprimer la tension u_C(t) en fonction de I₀, C et t pour 0 ≤ t ≤ t₁.",
        "السؤال deux: عارفين بلي q égale C fois u C. عبر على la tension u C en fonction de I zéro و C و t، بين zéro و t un.",
        phrase(ATT2),
        ["q = C·u_C", "u_C = q/C", "q = I₀·t", "u_C(t) = (I₀/C)·…", "linéaire", "droite", "origine", "donc", "pas d'exponentielle"],
        ["u_C = E·(1 − e^(−t/RC))", "u_C = I₀·C·t", "u_C = C/(I₀·t)"],
        [aide("Ici, pas de tension E ni de résistance R : c'est un générateur de courant. Pars de q = C·u_C et isole u_C.",
              "هنا ما كاينش E ولا R: هادا générateur de courant. بدا من q égale C fois u C، وخلي u C بوحدها."),
         aide("u_C = q/C, puis remplace q par l'expression trouvée à la question 1.",
              "u C égale q sur C، ومن بعد عوض q بl'expression ديال السؤال un.")],
        corr([("2 : q = C·u_C donc u_C = q/C", "u C égale q sur C"),
              ("u_C(t) = (I₀/C)·t", "u C égale I zéro sur C، fois t"),
              ("fonction linéaire : une droite par l'origine (pas d'exponentielle)", "droite كتدوز من l'origine")],
             "السؤال deux. q égale C fois u C، إذن u C égale q sur C. كنعوضو q ب I zéro fois t: u C égale I zéro sur C، fois t. هادي fonction linéaire، droite كتدوز من l'origine، ماشي l'exponentielle ديال la charge تحت E."),
        "ex_rc8_2", "fa_rc8_2"), 0.5),
      avec_points(question("3", "En exploitant la figure 2, déterminer la pente k de la partie rectiligne de la courbe, puis en déduire la valeur de la capacité C.",
        "السؤال trois: استعمل la figure deux، وحدد la pente k ديال الجزء المستقيم، ومن بعد استنتج la valeur ديال la capacité C.",
        valeur("C", 1.5e-6, "F", "k = (24 − 8)/(6 − 2) = 4 V/s ; I₀/C = k donc C = I₀/k = 6·10⁻⁶/4 = 1,5·10⁻⁶ F"),
        ["k = Δu_C/Δt", "deux points éloignés", "I₀/C = k", "C = I₀/k", "6·10⁻⁶", "V/s", "F", "µF"],
        ["C = k/I₀", "C = I₀·k", "I₀ = 6 A"],
        [aide("Lis deux points de la droite sur des nœuds du quadrillage, bien éloignés : par exemple à t = 2 s et à t = 6 s.",
              "قرا deux points ديال la droite، بعاد على بعضهم، فين كيتلاقاو les lignes ديال le quadrillage: مثلا t égale deux secondes و t égale six secondes."),
         aide("k = Δu_C/Δt. D'après la question 2, la pente vaut aussi I₀/C : donc C = I₀/k, avec I₀ en ampères.",
              "k égale delta u C sur delta t. ومن السؤال deux، la pente هي I zéro sur C. إذن C égale I zéro sur k، وI zéro بl'ampère.")],
        corr([("3 : on lit (2 s ; 8 V) et (6 s ; 24 V) : k = (24 − 8)/(6 − 2) = 4 V/s", "k égale quatre volts par seconde"),
              ("u_C = (I₀/C)·t donc I₀/C = k et C = I₀/k", "C égale I zéro sur k"),
              ("C = 6·10⁻⁶/4 = 1,5·10⁻⁶ F = 1,5 µF", "un virgule cinq fois dix puissance moins six farad")],
             "السؤال trois. كنقراو deux points: deux secondes، huit volts، و six secondes، vingt-quatre volts. k égale seize sur quatre، k égale quatre volts par seconde. وla pente هي I zéro sur C، إذن C égale I zéro sur k: six fois dix puissance moins six، sur quatre. C égale un virgule cinq fois dix puissance moins six farad، يعني un virgule cinq microfarad."),
        "ex_rc8_3", "fa_rc8_3"), 0.75),
      avec_points(question("4", "Calculer la charge Q₁ de l'armature A à la date t₁.",
        "السؤال quatre: حسب la charge Q un ديال l'armature A فla date t un.",
        valeur("Q₁", 4.8e-5, "C", "Q₁ = I₀·t₁ = 6·10⁻⁶ × 8 = 4,8·10⁻⁵ C"),
        ["q = I₀·t", "q = C·u_C", "t₁ = 8 s", "I₀ = 6·10⁻⁶ A", "u_C(t₁) = 32 V", "10⁻⁶", "C (coulomb)", "vérification"],
        ["Q₁ = 6 × 8 = 48 C", "Q₁ = I₀/t₁", "Q₁ = C/u_C"],
        [aide("Deux chemins : q = I₀·t à la date t₁, ou q = C·u_C avec la tension u_C(t₁) lue sur la figure 2.",
              "كاينين جوج طرق: q égale I zéro fois t فt un، ولا q égale C fois u C، مع u C ديال t un اللي كتقراها فla figure deux."),
         aide("Q₁ = I₀·t₁ avec I₀ = 6·10⁻⁶ A et t₁ = 8 s ; vérifie avec C·u_C(t₁) = 1,5·10⁻⁶ × 32.",
              "Q un égale I zéro fois t un، مع I zéro égale six fois dix puissance moins six ampère، وt un égale huit secondes. وتأكد ب C fois u C، يعني un virgule cinq fois dix puissance moins six، fois trente-deux.")],
        corr([("4 : Q₁ = I₀·t₁ = 6·10⁻⁶ × 8", "Q un égale I zéro fois t un"),
              ("Q₁ = 4,8·10⁻⁵ C", "quatre virgule huit fois dix puissance moins cinq coulomb"),
              ("vérification : C·u_C(t₁) = 1,5·10⁻⁶ × 32 = 4,8·10⁻⁵ C", "C fois u C de t un")],
             "السؤال quatre. Q un égale I zéro fois t un، يعني six fois dix puissance moins six، fois huit. Q un égale quatre virgule huit fois dix puissance moins cinq coulomb. و كنتأكدو: C fois u C de t un، un virgule cinq fois dix puissance moins six، fois trente-deux volts، كتعطي نفس النتيجة."),
        "ex_rc8_4", "fa_rc8_4"), 0.5),
      avec_points(question("5", "Pour t > t₁, la tension u_C reste constante (figure 2). En utilisant la relation i = C·du_C/dt, justifier que l'intensité du courant est nulle, puis préciser la charge du condensateur.",
        "السؤال cinq: من بعد t un، la tension u C كتبقى ثابتة. استعمل la relation i égale C dé u C sur dé t، وبين بلي هاد le palier كيأكد بلي K محلول، يعني i égale zéro، ومن بعد عطي la charge ديال le condensateur.",
        phrase(ATT5),
        ["i = C·du_C/dt", "u_C constante", "du_C/dt = 0", "palier", "pente nulle", "Q₁", "garde sa charge", "K ouvert", "donc"],
        ["i = I₀ après t₁", "le condensateur se décharge", "q = 0"],
        [aide("Sur le palier, la courbe u_C(t) est horizontale : que vaut sa pente du_C/dt ?",
              "فle palier، la courbe ديال u C أفقية: شحال la pente ديالها، dé u C sur dé t؟"),
         aide("i = C·du_C/dt : si la pente est nulle, i est nul ; la charge q = C·u_C ne change plus.",
              "i égale C dé u C sur dé t: إلى كانت la pente صفر، i صفر. وla charge q égale C fois u C ما بقاتش كتبدل.")],
        corr([("5 : pour t > t₁, u_C = constante donc du_C/dt = 0", "dé u C sur dé t égale zéro"),
              ("i = C·du_C/dt = 0 : aucun courant (K ouvert)", "i égale zéro"),
              ("le condensateur garde sa charge : q = Q₁ = 4,8·10⁻⁵ C", "كيحافظ على la charge ديالو")],
             "السؤال cinq. من بعد t un، u C ثابتة، إذن dé u C sur dé t égale zéro. وi égale C dé u C sur dé t، إذن i égale zéro: ما كاين حتى courant، حيت K محلول. وle condensateur كيحافظ على la charge ديالو: q égale Q un، quatre virgule huit fois dix puissance moins cinq coulomb."),
        "ex_rc8_5", "fa_rc8_5"), 0.5),
    ]
  },
  "explication": deck("explication", "Explication animée", [
    diapo_sim("ex_rc8_1", "Question 1 : q = I₀·t par i = dq/dt", "i = dq/dt = I₀ constante, q(0) = 0 : q(t) = I₀·t.",
      INT, "L'intensité est la pente de q(t) : une pente constante donne une droite",
      "شوف la courbe ديال la charge q en fonction de t. أول حاجة: un courant ثابت، I zéro. la pente ثابتة، إذن q كتطلع بنفس السرعة: droite كتدوز من l'origine، q égale I zéro fois t. وعلاش من l'origine؟ حيت le condensateur كان déchargé: q de zéro égale zéro. دابا القاعدة العامة: كنديرو delta t صغير بزاف، وla corde كتولي la tangente. i égale dé q sur dé t، هي la pente ديال la tangente. فالتمرين ديالنا، i égale I zéro ديما، إذن q égale I zéro fois t.",
      centre=[("i = dq/dt = I₀ (constante)", "i égale dé q sur dé t"), ("q(0) = 0 ⇒ q(t) = I₀·t", "q de zéro égale zéro")],
      pointage=[{"mot": "شوف la courbe ديال la charge", "repere": "courbe"},
                {"mot": "أول حاجة: un courant ثابت", "commande": "play_until", "parametres": {"moment": "courant_constant"}},
                {"mot": "droite كتدوز من l'origine", "repere": "droite_I0"},
                {"mot": "q de zéro égale zéro", "cible": "centre:1"},
                {"mot": "كنصغرو delta t", "commande": "play_until", "parametres": {"moment": "tangente"}},
                {"mot": "i égale dé q sur dé t", "cible": "centre:0"},
                {"mot": "هي la pente ديال la tangente", "repere": "tangente"}]),
    diapo_sim("ex_rc8_2", "Question 2 : u_C = (I₀/C)·t", "Générateur de courant : u_C = q/C = (I₀/C)·t, une droite, pas une exponentielle.",
      GEN, "Générateur de tension : E constante ; générateur de courant : I₀ constant, u_C monte en droite",
      "شوف الفوق: les deux générateurs. le générateur de tension كيعطي E ثابتة، وتما u C كتطلع بl'exponentielle. ولكن فالتمرين ديالنا، le générateur de courant: I zéro ثابت، six microampères. دابا شوف la courbe ديال l'enregistrement: u C كتطلع droite، كتدوز من l'origine. علاش؟ u C égale q sur C، وq égale I zéro fois t. إذن u C égale I zéro sur C، fois t. ما كاينش exponentielle هنا.",
      centre=[("u_C = q/C = (I₀/C)·t", "إذن u C égale I zéro sur C، fois t"), ("droite par l'origine, pas d'exponentielle", "ما كاينش exponentielle هنا")],
      pointage=[regler("شوف الفوق"),
                {"mot": "les deux générateurs", "commande": "play_until", "parametres": {"moment": "carte_generateurs"}},
                {"mot": "le générateur de tension كيعطي E ثابتة", "repere": "generateur_tension"},
                {"mot": "ولكن فالتمرين ديالنا، le générateur de courant", "repere": "generateur_courant"},
                {"mot": "دابا شوف la courbe كتسجل", "commande": "play_until", "parametres": {"moment": "droite"}},
                {"mot": "u C كتطلع droite", "repere": "droite"},
                {"mot": "إذن u C égale I zéro sur C، fois t", "cible": "centre:0"},
                {"mot": "ما كاينش exponentielle هنا", "cible": "centre:1"}]),
    diapo_sim("ex_rc8_3", "Question 3 : la pente, puis C", "k = (24 − 8)/(6 − 2) = 4 V/s ; C = I₀/k = 1,5 µF.",
      GEN, "I₀ = 6 µA et C = 1,5 µF : points (2 s ; 8 V) et (6 s ; 24 V)",
      "دابا كنحطو les valeurs ديال التمرين: I zéro égale six microampères. كناخدو deux points بعاد على بعضهم. le point un: deux secondes، huit volts. le point deux: six secondes، vingt-quatre volts. la pente: k égale delta u C sur delta t، seize sur quatre، يعني quatre volts par seconde. وla pente هي I zéro sur C، إذن C égale I zéro sur k: six fois dix puissance moins six، sur quatre. C égale un virgule cinq microfarad.",
      centre=[("k = (24 − 8)/(6 − 2) = 4 V/s", "يعني quatre volts par seconde"), ("C = I₀/k = 6·10⁻⁶/4 = 1,5·10⁻⁶ F", "C égale un virgule cinq microfarad")],
      pointage=[regler("دابا كنحطو les valeurs ديال التمرين"),
                {"mot": "كناخدو deux points", "commande": "play_until", "parametres": {"moment": "deux_points"}},
                {"mot": "le point un", "repere": "point_1"},
                {"mot": "le point deux", "repere": "point_2"},
                {"mot": "la pente: k égale", "commande": "play_until", "parametres": {"moment": "pente"}},
                {"mot": "يعني quatre volts par seconde", "cible": "centre:0"},
                {"mot": "إذن C égale I zéro sur k", "commande": "play_until", "parametres": {"moment": "C_deduite"}},
                {"mot": "C égale un virgule cinq microfarad", "cible": "centre:1"}]),
    diapo_sim("ex_rc8_4", "Question 4 : la charge à t₁", "Q₁ = I₀·t₁ = 6·10⁻⁶ × 8 = 4,8·10⁻⁵ C = C·u_C(t₁).",
      GEN, "La droite u_C(t) : à t₁ = 8 s, u_C = 32 V",
      "شوف la droite ديال u C، مع I zéro égale six microampères. فt un égale huit secondes، la droite كتوصل ل trente-deux volts، حيت quatre fois huit égale trente-deux. la charge: Q un égale I zéro fois t un، six fois dix puissance moins six، fois huit. كتعطي quatre virgule huit fois dix puissance moins cinq coulomb. و كنتأكدو ب q égale C fois u C: un virgule cinq fois dix puissance moins six، fois trente-deux، نفس النتيجة.",
      centre=[("Q₁ = I₀·t₁ = 6·10⁻⁶ × 8 = 4,8·10⁻⁵ C", "كتعطي quatre virgule huit fois dix puissance moins cinq coulomb"),
              ("C·u_C(t₁) = 1,5·10⁻⁶ × 32 = 4,8·10⁻⁵ C", "وكنتأكدو بq égale C fois u C")],
      pointage=[regler("شوف la droite ديال u C"),
                {"mot": "مع I zéro égale six microampères", "commande": "play_until", "parametres": {"moment": "droite"}},
                {"mot": "la droite كتوصل ل trente-deux volts", "repere": "droite"},
                {"mot": "كتعطي quatre virgule huit fois dix puissance moins cinq coulomb", "cible": "centre:0"},
                {"mot": "وكنتأكدو بq égale C fois u C", "cible": "centre:1"},
                {"mot": "نفس النتيجة", "repere": "condensateur"}]),
    diapo_sim("ex_rc8_5", "Question 5 : le palier, i = 0", "u_C constante ⇒ du_C/dt = 0 ⇒ i = C·du_C/dt = 0 ; la charge est gardée.",
      INT, "Au palier, la tangente est horizontale : i = 0",
      "شوف la courbe ديال la charge. i هي la pente ديال la tangente. دابا النقطة كتطلع حتى le palier. شوف la tangente: ولات أفقية، la pente zéro، إذن i égale zéro. فالتمرين ديالنا، من بعد t un، u C ثابتة، إذن q égale C fois u C ثابتة حتى هي. dé u C sur dé t égale zéro، إذن i égale C dé u C sur dé t égale zéro. le condensateur كيحافظ على la charge ديالو، Q un.",
      centre=[("palier : du_C/dt = 0 ⇒ i = 0", "إذن i égale C dé u C sur dé t égale zéro"), ("q = Q₁ reste constante", "le condensateur كيحافظ على la charge ديالو")],
      pointage=[{"mot": "شوف la courbe ديال la charge", "repere": "courbe"},
                {"mot": "i هي la pente ديال la tangente", "commande": "play_until", "parametres": {"moment": "tangente"}},
                {"mot": "دابا النقطة كتطلع حتى le palier", "commande": "play_until", "parametres": {"moment": "pente_nulle"}},
                {"mot": "ولات أفقية", "repere": "pente_nulle"},
                {"mot": "إذن i égale C dé u C sur dé t égale zéro", "cible": "centre:0"},
                {"mot": "le condensateur كيحافظ على la charge ديالو", "cible": "centre:1"}]),
  ]),
  "facile": deck("facile", "Plus facile, pour s'entraîner", [
    vrai_faux_facile("fa_rc8_1", "Plus facile : i = dq/dt", "سؤال ساهل على i égale dé q sur dé t.",
      "K fermé : le générateur de courant impose i = I₀ = 6 µA ; le condensateur est déchargé à t = 0.",
      [("i = dq/dt : l'intensité est la vitesse de variation de la charge de A.", True, "Oui : i = dq/dt, c'est la pente de q(t)."),
       ("Avec i = I₀ constante et q(0) = 0, on obtient q(t) = I₀·t.", True, "Une dérivée constante I₀ donne q = I₀·t + q(0), et q(0) = 0."),
       ("La charge s'écrit q(t) = C·I₀·t.", False, "C n'intervient pas : dq/dt = I₀ donne q = I₀·t. C sert à passer de q à u_C (q = C·u_C).")]),
    qcm_facile("fa_rc8_2", "Plus facile : la forme de u_C(t)", "سؤال ساهل على la forme ديال u C.",
      "Charge par un générateur idéal de courant I₀ (condensateur initialement déchargé). u_C(t) = …",
      ["E·(1 − e^(−t/RC))", "(I₀/C)·t", "I₀·C·t"], 1, {
        "1": {"juste": rep("برافو! u C égale q sur C، وq égale I zéro fois t: u C égale I zéro sur C، fois t. droite.", "Juste : u_C = q/C = (I₀/C)·t, une droite par l'origine.")},
        "0": {"1": rep("هادي l'exponentielle ديال la charge تحت une tension E مع R. هنا générateur de courant، ما كاينش E ولا R. عاود.", "C'est la charge sous une tension E à travers R ; ici, c'est un générateur de courant. Réessaie."),
              "2": rep("الجواب هو I zéro sur C، fois t. مع générateur de courant، u C droite، ماشي exponentielle.", "Réponse : u_C = (I₀/C)·t ; pas d'exponentielle avec un générateur de courant.")},
        "2": {"1": rep("قريب، ولكن شوف: u C égale q sur C، إذن C فالمقام. عاود.", "Presque : u_C = q/C, donc C est au dénominateur. Réessaie."),
              "2": rep("الجواب هو I zéro sur C، fois t، حيت u C égale q sur C.", "Réponse : u_C = q/C = (I₀/C)·t.")}},
      "Charge par un générateur idéal de courant I zéro. u C de t égale ?"),
    qcm_facile("fa_rc8_3", "Plus facile : de la pente à C", "سؤال ساهل: من la pente ل la capacité.",
      "La droite u_C(t) passe par (2 s ; 8 V) et (6 s ; 24 V), et I₀ = 6 µA. La capacité C vaut…",
      ["1,5 µF", "24 µF", "0,67 µF"], 0, {
        "0": {"juste": rep("برافو! k égale seize sur quatre، quatre volts par seconde، وC égale I zéro sur k، un virgule cinq microfarad.", "Juste : k = 16/4 = 4 V/s et C = I₀/k = 6/4 = 1,5 µF.")},
        "1": {"1": rep("ضربتي I zéro fois k. ولكن la pente هي I zéro sur C، إذن C égale I zéro sur k. عاود.", "Tu as multiplié I₀ par k ; or k = I₀/C, donc C = I₀/k. Réessaie."),
              "2": rep("الجواب هو un virgule cinq microfarad: six sur quatre.", "Réponse : C = I₀/k = 6 µA / 4 V/s = 1,5 µF.")},
        "2": {"1": rep("قسمتي k على I zéro، المقلوب. عاود.", "Tu as calculé k/I₀, c'est l'inverse. Réessaie."),
              "2": rep("الجواب هو un virgule cinq microfarad: C égale I zéro sur k.", "Réponse : C = I₀/k = 1,5 µF.")}},
      "La droite passe par deux secondes، huit volts، et six secondes، vingt-quatre volts. I zéro égale six microampères. C vaut ?"),
    qcm_facile("fa_rc8_4", "Plus facile : la charge à t₁", "سؤال ساهل على la charge.",
      "I₀ = 6 µA pendant t₁ = 8 s (condensateur déchargé au départ). La charge Q₁ vaut…",
      ["4,8·10⁻⁵ C", "48 C", "6·10⁻⁶ C"], 0, {
        "0": {"juste": rep("برافو! six fois dix puissance moins six، fois huit، كتعطي quatre virgule huit fois dix puissance moins cinq coulomb.", "Juste : Q₁ = 6·10⁻⁶ × 8 = 4,8·10⁻⁵ C.")},
        "1": {"1": rep("نسيتي micro: six microampères ماشي six ampères. عاود.", "Tu as oublié le micro : 6 µA = 6·10⁻⁶ A. Réessaie."),
              "2": rep("الجواب هو quatre virgule huit fois dix puissance moins cinq coulomb، مع I zéro égale six fois dix puissance moins six ampère.", "Réponse : Q₁ = 6·10⁻⁶ × 8 = 4,8·10⁻⁵ C.")},
        "2": {"1": rep("هادي غير la charge ديال seconde وحدة. شحال ديال les secondes دازو؟ عاود.", "C'est la charge d'une seule seconde ; combien de secondes ? Réessaie."),
              "2": rep("الجواب هو quatre virgule huit fois dix puissance moins cinq coulomb: خاصك تضرب fois huit secondes.", "Réponse : Q₁ = I₀·t₁ = 4,8·10⁻⁵ C.")}},
      "I zéro égale six microampères pendant huit secondes. La charge Q un vaut ?"),
    association_facile("fa_rc8_5", "Plus facile : la pente et le courant", "سؤال ساهل: ربط كل grandeur بla valeur ديالها.",
      "I₀ = 6 µA, C = 1,5 µF ; K fermé jusqu'à t₁, puis ouvert (palier de u_C).",
      "Associe chaque grandeur (1, 2, 3) à sa valeur (a, b, c).",
      [("1", "du_C/dt pour t < t₁"), ("2", "i pour t < t₁"), ("3", "i pour t > t₁")],
      [("a", "4 V/s"), ("b", "6 µA"), ("c", "0")],
      {"1": "a", "2": "b", "3": "c"},
      {"1-a": (True, "Oui : la pente de la droite, I₀/C = 4 V/s.", "صحيح: la pente ديال la droite، quatre volts par seconde."),
       "1-b": (False, "6 µA est une intensité ; du_C/dt se mesure en V/s.", "six microampères هي intensité، ودé u C sur dé t كتقاس بvolt par seconde."),
       "1-c": (False, "Avant t₁, u_C monte : sa pente n'est pas nulle.", "قبل t un، u C كتطلع: la pente ديالها ماشي صفر."),
       "2-a": (False, "4 V/s est une pente, pas une intensité.", "quatre volts par seconde هي la pente، ماشي l'intensité."),
       "2-b": (True, "Oui : i = C·du_C/dt = 1,5·10⁻⁶ × 4 = 6·10⁻⁶ A = I₀.", "صحيح: i égale C dé u C sur dé t، كتعطي six microampères، يعني I zéro."),
       "2-c": (False, "Avant t₁, K est fermé et le générateur débite I₀.", "قبل t un، K مسدود وle générateur كيعطي I zéro."),
       "3-a": (False, "Après t₁, u_C est constante : la pente est nulle.", "من بعد t un، u C ثابتة: la pente صفر."),
       "3-b": (False, "K est ouvert après t₁ : le courant ne passe plus.", "من بعد t un، K محلول: le courant ما بقاش كيدوز."),
       "3-c": (True, "Oui : palier, du_C/dt = 0, donc i = 0.", "صحيح: le palier، dé u C sur dé t égale zéro، إذن i égale zéro.")},
      "(1 ; a) (2 ; b) (3 ; c) : i = C·du_C/dt vaut I₀ sur la droite et 0 sur le palier.",
      "الخلاصة: i égale C dé u C sur dé t. فla droite كتساوي I zéro، وفle palier كتساوي zéro."),
  ]),
  "similaire": {
    "id": ID + "_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": "Même montage (figure 1) avec un autre condensateur, initialement déchargé, et un générateur idéal de courant qui débite I₀ = 9 µA. À t = 0, on ferme K ; à la date t₁ = 7 s, on ouvre K. La figure 2 donne u_C(t).",
      "intro_dit": "نفس التمرين، بقيم أخرى. I zéro égale neuf microampères. فt égale zéro كنسدو K، وفt un égale sept secondes كنحلو K. la figure deux كتعطي u C.",
      "figures": [FIG1, FIG2B],
      "donnees": ["I₀ = 9 µA = 9·10⁻⁶ A", "t₁ = 7 s", "Le condensateur est déchargé à t = 0.", "i = dq/dt ; q = C·u_C"],
      "questions": [
        avec_points(question_semblable("1", "En utilisant la relation i = dq/dt, montrer que, pour 0 ≤ t ≤ t₁, q(t) = I₀·t.",
          phrase(ATT1), ["i = dq/dt", "i = I₀", "constante", "dérivée", "q(0) = 0", "déchargé", "donc", "car"], ["q = C·I₀·t", "q = I₀/t", "q(0) = I₀"],
          corr([("1 : i = dq/dt = I₀ constante donc q(t) = I₀·t + q(0)", "i égale dé q sur dé t"),
                ("q(0) = 0 : q(t) = I₀·t", "q de zéro égale zéro")],
               "i égale dé q sur dé t، وهي I zéro ثابتة. إذن q égale I zéro fois t plus q de zéro، وq de zéro égale zéro.")), 0.5),
        avec_points(question_semblable("2", "Sachant que q = C·u_C, exprimer u_C(t) en fonction de I₀, C et t pour 0 ≤ t ≤ t₁.",
          phrase(ATT2), ["q = C·u_C", "u_C = q/C", "q = I₀·t", "linéaire", "droite", "origine", "donc", "pas d'exponentielle"], ["u_C = E·(1 − e^(−t/RC))", "u_C = I₀·C·t", "u_C = C/(I₀·t)"],
          corr([("2 : u_C = q/C = (I₀/C)·t", "u C égale I zéro sur C، fois t"),
                ("droite par l'origine (pas d'exponentielle)", "droite كتدوز من l'origine")],
               "u C égale q sur C، يعني u C égale I zéro sur C، fois t: droite كتدوز من l'origine.")), 0.5),
        avec_points(question_semblable("3", "En exploitant la figure 2, déterminer la pente k de la partie rectiligne, puis en déduire C.",
          valeur("C", 3e-6, "F", "k = (18 − 6)/(6 − 2) = 3 V/s ; C = I₀/k = 9·10⁻⁶/3 = 3·10⁻⁶ F"),
          ["k = Δu_C/Δt", "deux points éloignés", "I₀/C = k", "C = I₀/k", "9·10⁻⁶", "V/s", "F", "µF"], ["C = k/I₀", "C = I₀·k", "I₀ = 9 A"],
          corr([("3 : (2 s ; 6 V) et (6 s ; 18 V) : k = 12/4 = 3 V/s", "k égale trois volts par seconde"),
                ("C = I₀/k = 9·10⁻⁶/3 = 3·10⁻⁶ F", "trois fois dix puissance moins six farad")],
               "كنقراو deux secondes، six volts، و six secondes، dix-huit volts: k égale trois volts par seconde. C égale I zéro sur k، neuf fois dix puissance moins six sur trois، C égale trois fois dix puissance moins six farad.")), 0.75),
        avec_points(question_semblable("4", "Calculer la charge Q₁ de l'armature A à la date t₁.",
          valeur("Q₁", 6.3e-5, "C", "Q₁ = I₀·t₁ = 9·10⁻⁶ × 7 = 6,3·10⁻⁵ C"),
          ["q = I₀·t", "q = C·u_C", "t₁ = 7 s", "I₀ = 9·10⁻⁶ A", "u_C(t₁)", "10⁻⁶", "C (coulomb)", "vérification"], ["Q₁ = 63 C", "Q₁ = I₀/t₁", "Q₁ = C/u_C"],
          corr([("4 : Q₁ = I₀·t₁ = 9·10⁻⁶ × 7", "Q un égale I zéro fois t un"),
                ("Q₁ = 6,3·10⁻⁵ C (= C·u_C(t₁) = 3·10⁻⁶ × 21)", "six virgule trois fois dix puissance moins cinq coulomb")],
               "Q un égale I zéro fois t un، neuf fois dix puissance moins six، fois sept. Q un égale six virgule trois fois dix puissance moins cinq coulomb.")), 0.5),
        avec_points(question_semblable("5", "Pour t > t₁, u_C reste constante. En utilisant i = C·du_C/dt, justifier que i = 0, puis préciser la charge du condensateur.",
          phrase(ATT5B), ["i = C·du_C/dt", "u_C constante", "du_C/dt = 0", "palier", "pente nulle", "Q₁", "garde sa charge", "donc"], ["i = I₀ après t₁", "q = 0", "le condensateur se décharge"],
          corr([("5 : u_C constante : du_C/dt = 0 donc i = 0", "i égale zéro"),
                ("q = Q₁ = 6,3·10⁻⁵ C (charge gardée)", "q égale Q un")],
               "u C ثابتة، إذن dé u C sur dé t égale zéro، وi égale zéro. le condensateur كيحافظ على la charge: q égale Q un.")), 0.5),
      ]}}
}

# --- Corrections de l'audit du 12/12/2026 (mêmes textes que le JSON publié) ---
_AUDIT_1212 = [('E:5', "justifier que l'intensité du courant est nulle, puis préciser", 'montrer que ce palier confirme que K est ouvert (i = 0), puis préciser', 1), (None, 'donc i = C·du_C/dt = 0 (K ouvert, aucun courant).', 'donc i = C·du_C/dt = 0 : aucun courant, ce qui confirme que K est ouvert.', 2), ('E:5', 'i = C·du_C/dt = 0 : aucun courant (K ouvert)', 'i = C·du_C/dt = 0 : aucun courant, ce qui confirme que K est ouvert', 1), ('E:5', 'ما كاين حتى courant، حيت K محلول.', 'ما كاين حتى courant، وهادشي كيأكد بلي K محلول.', 1), ('S:5', 'justifier que i = 0, puis', 'montrer que ce palier confirme que K est ouvert (i = 0), puis', 1)]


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
