# Exercice de physique, ch. 8 (oscillations libres d'un circuit RLC série), niveau moyen n° 8 :
# la décharge d'un condensateur dans R et une bobine : q₀ = C·E, i(0⁺) = 0 et u_b(0⁺) par l'additivité, signe de i
# par la pente de u_C (piège : u_C < 0 mais i > 0), i(t₁) = C·du_C/dt par une tangente tracée, puis T et T₀.
# Écrit en Python pour un JSON sûr (outils communs : scripts/exercices/outils_ex.py).
#
# Sources comparées (lecture seule, rien de copié) :
#  - carte du national backend/data/carte_national.json, phys_ch8_circuit_RLC/C1 : 2025 N (signe de i entre t_A et t_B :
#    u_C décroissante ⇒ du_C/dt < 0 ⇒ i = C₀·du_C/dt < 0 ; piège « ne pas juger le signe de i sur le signe de u_C »),
#    2024 R (u_b(0⁺) par l'additivité, i(0⁺) = 0, piège « le signe dépend des flèches choisies ») ; C5 (secondaire) :
#    « lire T, T ≈ T₀ = 2π√(LC), π² = 10 », piège « l'écart sommet–creux n'est que T/2 ».
#  - examens backend/data/exams/physique/2025-normale/exam.json (exercice 3, 2.2.1 et 2.2.2, 0,5 + 0,5 pt) et
#    2024-rattrapage/exam.json (exercice 4, 2.1.1, 0,25 pt) : structure, verbes et barème repris ; situation à nous.
#  - pas de fichier d'exploration pour ce chapitre ; cours phys_ch8_circuit_RLC : lc_d5_signe (solution.html?vue=cos,
#    moments courbe / signe_i), lc_d6_depart (equation.html, moments fleches / ub_initial / additivite), lc_rp1_condensateur
#    (intensite.html : i est la pente de la tangente), circuit-lc.html?vue=montage (charge : u_C = E = 6 V),
#    oscillogramme.html?vue=pseudo (R + r ≈ 20 Ω, T ≈ 4 ms, T₀ = 2π√(LC) ≈ 4 ms).
#  - nos données sont celles des simulations du cours (E = 6 V, C = 4 µF, L = 0,1 H, R = 10 Ω) ; la résistance r de la
#    bobine n'est pas donnée : elle est choisie (≈ 11,5 Ω) pour que la tangente tracée passe EXACTEMENT par les nœuds
#    (1 ms ; 0 V) et (2 ms ; −7 V) du quadrillage (pente −7 V/ms lisible sans approximation).
import sys, math, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from outils_ex import *

ID = "phys_ex_ch8_rlc_8"
SIMD = "/media/simulations/physics/circuit-rlc-tableau/"
INT = "/media/simulations/physics/dipole-rc-tableau/intensite.html"


def montage(titre):
    """Générateur E (position 1), condensateur, R et bobine (L, r) (position 2) ; i orienté vers A ; flèches en
    convention récepteur dans la maille de décharge : u_C + u_R + u_b = 0."""
    g = [dipole([0.8, 0.8], [0.8, 3.6], "G", "E", pos="o"),
         fil([0.8, 3.6], [2.9, 3.6]),
         inverseur([3.4, 2.8], [2.9, 3.6], [3.9, 3.6], t="K", pos_t=[3.95, 2.75]),
         dipole([3.4, 2.8], [3.4, 0.8], "C", "C", pos="e"),
         borne([3.4, 2.05], "A", "o"), borne([3.4, 0.8], "B", "s"),
         tension([2.1, 1.2], [2.1, 2.4], "u_C", pos="o"),
         fil([3.9, 3.6], [4.6, 3.6]),
         dipole([4.6, 3.6], [6.6, 3.6], "R", "R", pos="s"),
         tension([5.0, 4.2], [6.2, 4.2], "u_R", pos="n"),
         fil([6.6, 3.6], [7.6, 3.6]),
         dipole([7.6, 3.6], [7.6, 0.8], "L", "(L, r)", pos="o"),
         tension([8.3, 3.2], [8.3, 1.2], "u_b", pos="e"),
         fil([7.6, 0.8], [0.8, 0.8]),
         courant([4.1, 0.8], "d")]
    return schema(titre, 9.8, 4.9, *g)


def bissection(f, a, b, n=200):
    fa = f(a)
    for _ in range(n):
        m = (a + b) / 2; fm = f(m)
        if fa * fm <= 0: b = m
        else: a, fa = m, fm
    return (a + b) / 2


def decharge(E, L, C, Rt):
    """Solution exacte de L·q'' + Rt·q' + q/C = 0 avec u_C(0) = E, i(0) = 0 ; t en s, u en V."""
    lam = Rt / (2 * L); w = math.sqrt(1 / (L * C) - lam ** 2)
    u = lambda t: E * math.exp(-lam * t) * (math.cos(w * t) + lam / w * math.sin(w * t))
    du = lambda t: -E * (w ** 2 + lam ** 2) / w * math.exp(-lam * t) * math.sin(w * t)
    return u, du, w


def tangente(E, L, C, Rt, s):
    """Point t₁ (après le quart de période) où du_C/dt = s, et ordonnée à l'origine de la tangente en ce point."""
    u, du, w = decharge(E, L, C, Rt)
    t1 = bissection(lambda t: du(t) - s, 0.9 * (math.pi / 2) / w, math.pi / w)
    return t1, u(t1) - s * t1


def construire(E, L, C, R, s, c):
    """Résistance totale R + r telle que la tangente de pente s (V/s) passe par (0 ; c) : u = c + s·t (nœuds du quadrillage)."""
    Rt = bissection(lambda x: tangente(E, L, C, x, s)[1] - c, R, R + 20)
    t1, cc = tangente(E, L, C, Rt, s)
    u, du, w = decharge(E, L, C, Rt)
    assert abs(cc - c) < 1e-9 and abs(du(t1) - s) < 1e-6
    return Rt, t1, u, du, 2 * math.pi / w


def figure(titre, E, u, t1, s, c, tan_de, tan_a):
    """u_C(t) en ms : quadrillage 0,5 ms × 1 V, courbe par pts() (formule exacte), tangente (T) au point M d'abscisse t₁."""
    els = []
    for k in range(0, 17):
        x = k * 0.5
        els.append({"f": "ligne", "pts": [[x, -8], [x, 8]], "couleur": "faible"})
    for y in range(-8, 9):
        els.append({"f": "ligne", "pts": [[0, y], [8, y]], "couleur": "faible"})
    els.append({"f": "ligne", "pts": pts(lambda x: u(x / 1000), 0, 8, n=400), "couleur": "rouge"})
    sm = s / 1000                                   # V/ms
    els.append({"f": "ligne", "pts": [[tan_de, round(c + sm * tan_de, 4)], [tan_a, round(c + sm * tan_a, 4)]], "couleur": "vert"})
    els.append({"f": "texte", "at": [tan_de + 0.15, round(c + sm * tan_de, 2) + 0.3], "t": "(T)", "couleur": "vert", "ancre": "gauche"})
    tm = t1 * 1000
    els.append({"f": "point", "at": [round(tm, 4), round(u(t1), 4)], "t": "M", "pos": "e", "couleur": "jaune"})
    return figure_courbe(titre, axe("t", 0, 8, "ms", list(range(0, 9))),
                         axe("u_C", -8, 8, "V", list(range(-8, 9, 2))), els,
                         legende="Quadrillage : 0,5 ms et 1 V par carreau. (T) : tangente à la courbe au point M d'abscisse t₁.")


# ---------------------------------------------------------------- données (construites à rebours) et contrôles
E, C, L, R = 6, 4e-6, 0.1, 10
S, C0 = -7000.0, 7.0                     # tangente u = 7 − 7·t (t en ms) : nœuds (1 ms ; 0 V) et (2 ms ; −7 V)
RT, T1, U, DU, T_VRAI = construire(E, L, C, R, S, C0)
Q0 = C * E                                # 2,4·10⁻⁵ C
UB0 = -E                                  # u_b(0⁺) = −u_C(0) − R·i(0⁺) = −6 V
PENTE_LUE = (-7 - 0) / (2 - 1) * 1000     # V/s, lue sur (T)
I1 = C * PENTE_LUE                        # −2,8·10⁻² A
T_LU = 8 / 2                              # 2T lus de t = 0 au troisième sommet (8 ms) : T = 4 ms
T0 = 2 * math.sqrt(10) * math.sqrt(L * C) * 1000   # ms avec π² = 10
assert abs(Q0 - 2.4e-5) < 1e-15 and abs(I1 + 2.8e-2) < 1e-12 and abs(T0 - 4) < 1e-9
assert abs(2 * T_VRAI * 1000 - 8) < 0.05 and abs(U(0) - E) < 1e-12 and DU(0) == 0
assert U(2.5e-3) < 0 and U(3.5e-3) > 0 and all(DU(t * 1e-5) > 0 for t in range(250, 351))   # i > 0 sur [t₂ ; t₃]
assert 10 < RT - R < 13                   # r ≈ 11,5 Ω, de l'ordre de la simulation (r = 10 Ω)
FIG2 = figure("Figure 2 : u_C(t) après la bascule de K en position 2", E, U, T1, S, C0, 0.4, 2.1)
# semblable : E = 8 V, C = 2 µF, L = 0,2 H, R = 20 Ω ; tangente u = 7 − 8·t : nœuds (0,5 ms ; 3 V) et (1,5 ms ; −5 V)
EB, CB, LB, RB, SB, CB0 = 8, 2e-6, 0.2, 20, -8000.0, 7.0
RTB, T1B, UB, DUB, TB_VRAI = construire(EB, LB, CB, RB, SB, CB0)
assert abs(CB * EB - 1.6e-5) < 1e-15 and abs(CB * SB + 1.6e-2) < 1e-12
assert abs(2 * math.sqrt(10) * math.sqrt(LB * CB) * 1000 - 4) < 1e-9 and abs(2 * TB_VRAI * 1000 - 8) < 0.06
assert UB(2.5e-3) < 0 and UB(3.5e-3) > 0 and all(DUB(t * 1e-5) > 0 for t in range(250, 351))
FIG2B = figure("Figure 2 : u_C(t) après la bascule de K en position 2", EB, UB, T1B, SB, CB0, 0.3, 1.8)
FIG1 = montage("Figure 1 : le montage")

ATT21 = ("Avant la bascule (K en 1), aucun courant ne traverse la bobine : i(0⁻) = 0. La bobine s'oppose aux variations "
         "du courant : l'intensité est continue dans un circuit qui contient une bobine, donc i(0⁺) = i(0⁻) = 0. "
         "(On le voit aussi sur la figure 2 : à t = 0, la tangente à u_C(t) est horizontale, i = C·du_C/dt = 0.)")
ATT3 = ("Entre t₂ et t₃, u_C(t) est croissante (elle passe d'une valeur négative à une valeur positive) : du_C/dt > 0. "
        "Or i = C·du_C/dt avec C > 0, donc i > 0 : le courant circule dans le sens positif choisi (vers l'armature A), "
        "même lorsque u_C est négative.")

EX = {
  "id": ID, "type": "exercice", "version": 1, "status": "published",
  "matiere": "physique", "chapitre": "circuit_RLC", "cours": "phys_ch8_circuit_RLC",
  "titre": "La décharge dans une bobine : u_b(0⁺), le signe de i et une tangente", "niveau": "difficile", "duree_min": 25,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre).",
  "competences": ["Calculer la charge initiale q₀ = C·E", "Justifier i(0⁺) = 0 (continuité du courant dans une bobine)",
                  "Trouver u_b(0⁺) par la loi d'additivité des tensions", "Trouver le signe de i par la pente de u_C(t)",
                  "Calculer i = C·du_C/dt à partir d'une tangente", "Lire la pseudo-période T et la comparer à T₀ = 2π√(LC)"],
  "enonce": {
    "intro": "On réalise le montage de la figure 1 : un générateur idéal de tension E = 6 V, un condensateur de capacité C = 4 µF, un conducteur ohmique de résistance R = 10 Ω, une bobine d'inductance L = 0,1 H et de résistance r, et un interrupteur K à deux positions. Le condensateur est d'abord chargé totalement, K en position 1. À t = 0, on bascule K en position 2. Un système d'acquisition enregistre la tension u_C(t) = u_AB (figure 2) ; le courant i est orienté vers l'armature A, et i = dq/dt, où q est la charge de l'armature A.",
    "intro_dit": "دابا نقراو l'énoncé. عندنا un générateur idéal، E égale six volts، un condensateur، C égale quatre microfarads. و un conducteur ohmique، R égale dix ohms، و une bobine، L égale zéro virgule un henry، و la résistance ديالها r. واللول، K فla position un، وle condensateur كيتشارجا كامل. فt égale zéro، كنقلبو K لla position deux. و كنسجلو la tension u C، وهي la figure deux. la flèche ديال le courant i موجهة نحو l'armature A، و i égale dé q sur dé t.",
    "figures": [FIG1, FIG2],
    "donnees": ["E = 6 V", "C = 4 µF = 4·10⁻⁶ F", "R = 10 Ω", "L = 0,1 H", "i = dq/dt ; q = C·u_C", "On prend π² = 10."],
    "questions": [
      dict(question("1", "En exploitant la figure 2, donner la valeur de u_C(0), puis calculer la charge q₀ de l'armature A à t = 0.",
        "السؤال un: استعمل la figure deux، وعطي la valeur ديال u C de zéro، ومن بعد حسب la charge q zéro ديال l'armature A فt égale zéro.",
        valeur("q₀", 2.4e-5, "C", "u_C(0) = E = 6 V ; q₀ = C·u_C(0) = 4·10⁻⁶ × 6 = 2,4·10⁻⁵ C"),
        ["u_C(0) = E", "lu à t = 0", "q = C·u_C", "q₀ = C·u_C(0)", "4·10⁻⁶ F", "6 V", "µF", "C (coulomb)"], ["q₀ = C/E", "q₀ = 4 × 6 = 24 C", "q₀ = 0"],
        [aide("Lis la valeur de u_C sur l'axe des tensions à t = 0 : le condensateur était chargé totalement sous E.",
              "قرا la valeur ديال u C فt égale zéro: le condensateur كان مشارجي كامل تحت E."),
         aide("q₀ = C·u_C(0), avec C en farads : 4 µF = 4·10⁻⁶ F.",
              "q zéro égale C fois u C de zéro، وC بle farad: quatre microfarads، يعني quatre fois dix puissance moins six farad.")],
        corr([("1 : à t = 0, u_C(0) = E = 6 V (lu sur la figure 2)", "u C de zéro égale six volts"),
              ("q₀ = C·u_C(0) = 4·10⁻⁶ × 6", "q zéro égale C fois u C de zéro"),
              ("q₀ = 2,4·10⁻⁵ C", "deux virgule quatre fois dix puissance moins cinq coulomb")],
             "السؤال un. فt égale zéro، u C de zéro égale six volts، يعني E. q zéro égale C fois u C de zéro، quatre fois dix puissance moins six، fois six. q zéro égale deux virgule quatre fois dix puissance moins cinq coulomb."),
        "ex_lc8_1", "fa_lc8_1"), points=0.5),
      dict(question("2-1", "Justifier que l'intensité du courant juste après la bascule est nulle : i(0⁺) = 0.",
        "السؤال deux un: برر بلي l'intensité ديال le courant مباشرة من بعد la bascule صفر، i de zéro plus égale zéro.",
        phrase(ATT21),
        ["i(0⁻) = 0", "bobine", "continuité de l'intensité", "s'oppose aux variations", "tangente horizontale", "i = C·du_C/dt", "donc", "car"],
        ["i(0⁺) = E/R", "i(0⁺) = q₀/C", "le condensateur bloque le courant"],
        [aide("Avant la bascule, K est en 1 et le condensateur est chargé : passe-t-il un courant dans la bobine ?",
              "قبل la bascule، K فla position un وle condensateur مشارجي: واش كيدوز شي courant فla bobine؟"),
         aide("La bobine s'oppose aux variations de i : l'intensité ne peut pas sauter d'un coup. Tu peux aussi regarder la tangente à u_C(t) à t = 0.",
              "la bobine كتعارض les variations ديال i: l'intensité ما تقدرش تنقز دقة وحدة. وتقدر تشوف حتى la tangente ديال u C فt égale zéro.")],
        corr([("2-1 : avant la bascule, aucun courant dans la bobine : i(0⁻) = 0", "i de zéro moins égale zéro"),
              ("la bobine impose la continuité de l'intensité : i(0⁺) = i(0⁻) = 0", "la bobine كتفرض la continuité"),
              ("(figure 2 : tangente horizontale à t = 0, i = C·du_C/dt = 0)", "la tangente أفقية")],
             "السؤال deux un. قبل la bascule، ما كان حتى courant فla bobine: i de zéro moins égale zéro. وla bobine كتفرض la continuité ديال l'intensité، إذن i de zéro plus égale zéro. وفla figure deux، la tangente أفقية فt égale zéro: i égale C dé u C sur dé t، égale zéro."),
        "ex_lc8_21", "fa_lc8_21"), points=0.5),
      dict(question("2-2", "En appliquant la loi d'additivité des tensions à la maille de décharge (orientations de la figure 1), déterminer la valeur de la tension u_b(0⁺) aux bornes de la bobine juste après la bascule.",
        "السؤال deux deux: طبق la loi d'additivité ديال les tensions فla maille ديال la décharge، بالاتجاهات ديال la figure un. وحدد la valeur ديال u b de zéro plus، مباشرة من بعد la bascule.",
        valeur("u_b(0⁺)", -6, "V", "u_C + u_R + u_b = 0 ; u_R(0⁺) = R·i(0⁺) = 0 ; u_b(0⁺) = −u_C(0) = −6 V"),
        ["u_C + u_R + u_b = 0", "pas de générateur", "u_R = R·i", "i(0⁺) = 0", "u_R(0⁺) = 0", "u_C(0) = E", "−u_C(0)", "flèches de la figure 1", "V"],
        ["u_b(0⁺) = 0", "u_b(0⁺) = +6 V", "u_C + u_R + u_b = E"],
        [aide("K en 2 : la maille contient C, R et la bobine, sans générateur. Avec les flèches de la figure 1, quelle est la somme u_C + u_R + u_b ?",
              "K فla position deux: la maille فيها C و R و la bobine، بلا générateur. بles flèches ديال la figure un، شحال كيساوي u C plus u R plus u b؟"),
         aide("u_R(0⁺) = R·i(0⁺) et i(0⁺) = 0 (question 2-1) ; u_C ne saute pas : u_C(0⁺) = E.",
              "u R de zéro plus égale R fois i de zéro plus، وi de zéro plus égale zéro. وu C ما كتنقزش: u C de zéro plus égale E.")],
        corr([("2-2 : maille de décharge, pas de générateur : u_C + u_R + u_b = 0", "u C plus u R plus u b égale zéro"),
              ("à t = 0⁺ : u_R = R·i(0⁺) = 0 et u_C = E", "u R égale R fois zéro"),
              ("u_b(0⁺) = −u_C(0) = −E = −6 V", "u b de zéro plus égale moins six volts")],
             "السؤال deux deux. فla maille ديال la décharge، ما كاينش générateur: u C plus u R plus u b égale zéro. فt égale zéro plus، u R égale R fois zéro، يعني zéro، وu C égale E. إذن u b de zéro plus égale moins u C de zéro: u b de zéro plus égale moins six volts. le signe moins جا من les flèches ديال la figure un."),
        "ex_lc8_22", "fa_lc8_22"), points=0.75),
      dict(question("3", "Déterminer, en justifiant, le signe de l'intensité i du courant entre les dates t₂ = 2,5 ms et t₃ = 3,5 ms.",
        "السؤال trois: حدد، مع التبرير، le signe ديال l'intensité i بين t deux égale deux virgule cinq millisecondes و t trois égale trois virgule cinq millisecondes.",
        phrase(ATT3),
        ["u_C croissante", "du_C/dt > 0", "i = C·du_C/dt", "C > 0", "la pente", "sens positif", "donc", "même si"],
        ["i < 0 car u_C < 0", "i change de signe en même temps que u_C", "i = 0"],
        [aide("Ne regarde pas le signe de u_C, mais son sens de variation entre t₂ et t₃ : monte-t-elle ou descend-elle ?",
              "ما تشوفش le signe ديال u C، شوف واش كتطلع ولا كتهبط بين t deux و t trois."),
         aide("i = C·du_C/dt : le signe de i est celui de la pente de u_C(t), car C > 0.",
              "i égale C dé u C sur dé t: le signe ديال i هو le signe ديال la pente ديال u C، حيت C موجبة.")],
        corr([("3 : entre t₂ et t₃, u_C(t) est croissante : du_C/dt > 0", "u C كتطلع"),
              ("i = C·du_C/dt et C > 0", "i égale C dé u C sur dé t"),
              ("donc i > 0 (sens positif, vers A), même quand u_C < 0", "i موجبة")],
             "السؤال trois. بين t deux و t trois، u C كتطلع، من قيمة سالبة لقيمة موجبة: dé u C sur dé t موجبة. وi égale C dé u C sur dé t، وC موجبة. إذن i موجبة: le courant كيدوز فle sens positif، نحو l'armature A، حتى ملي u C سالبة."),
        "ex_lc8_3", "fa_lc8_3"), points=0.5),
      dict(question("4", "La droite (T) de la figure 2 est la tangente à la courbe u_C(t) au point M d'abscisse t₁. Calculer l'intensité i(t₁) du courant à la date t₁.",
        "السؤال quatre: la droite T فla figure deux هي la tangente ديال la courbe فle point M، l'abscisse ديالو t un. حسب l'intensité i de t un.",
        valeur("i(t₁)", -2.8e-2, "A", "pente de (T) : (−7 − 0)/(2 − 1) = −7 V/ms = −7·10³ V/s ; i(t₁) = C·du_C/dt = 4·10⁻⁶ × (−7·10³) = −2,8·10⁻² A"),
        ["i = C·du_C/dt", "pente de (T)", "Δu_C/Δt", "deux points de (T)", "10⁻³ s", "−", "A", "mA"],
        ["i = −7 A", "i = +2,8·10⁻² A", "i = u_C/R"],
        [aide("du_C/dt à la date t₁ est la pente de (T). Lis deux points de (T) sur des nœuds du quadrillage, par exemple là où elle coupe l'axe des temps.",
              "dé u C sur dé t فt un هي la pente ديال T. قرا deux points ديال T، فين كيتلاقاو les lignes ديال le quadrillage، مثلا فين كتقطع l'axe des temps."),
         aide("La pente est en V/ms : convertis en V/s (1 ms = 10⁻³ s), puis i = C·du_C/dt. Garde le signe.",
              "la pente بvolt par milliseconde: حولها ل volt par seconde، un milliseconde égale dix puissance moins trois seconde. ومن بعد i égale C dé u C sur dé t. حافظ على le signe.")],
        corr([("4 : (T) passe par (1 ms ; 0 V) et (2 ms ; −7 V)", "un milliseconde، zéro volt"),
              ("du_C/dt (t₁) = (−7 − 0)/(2 − 1) = −7 V/ms = −7·10³ V/s", "moins sept fois dix puissance trois volts par seconde"),
              ("i(t₁) = C·du_C/dt = 4·10⁻⁶ × (−7·10³) = −2,8·10⁻² A", "moins deux virgule huit fois dix puissance moins deux ampère")],
             "السؤال quatre. la tangente T كتدوز من un milliseconde، zéro volt، ومن deux millisecondes، moins sept volts. la pente: moins sept sur un، moins sept volts par milliseconde، يعني moins sept fois dix puissance trois volts par seconde. i de t un égale C fois la pente: quatre fois dix puissance moins six، fois moins sept fois dix puissance trois. i égale moins deux virgule huit fois dix puissance moins deux ampère، يعني moins vingt-huit milliampères. سالبة، حيت u C كتهبط فt un."),
        "ex_lc8_4", "fa_lc8_4"), points=0.75),
      dict(question("5", "Déterminer la pseudo-période T des oscillations, puis vérifier qu'elle est voisine de la période propre T₀ = 2π√(LC).",
        "السؤال cinq: حدد la pseudo-période T، ومن بعد تأكد بلي قريبة من la période propre T zéro égale deux pi racine de L C.",
        valeur("T", 4, "ms", "T₀ = 2π√(LC) = √(40 × 0,1 × 4·10⁻⁶) = 4·10⁻³ s, voisine de T ; du sommet t = 0 au troisième sommet : 2T = 8 ms, donc T = 4 ms"),
        ["deux sommets successifs", "plusieurs pseudo-périodes", "2T", "T₀ = 2π√(LC)", "T₀ = √(4π²·L·C)", "π² = 10", "4π² = 40", "ms", "voisine de"],
        ["T = 2 ms (sommet → creux)", "T = 8 ms", "T₀ = 2π·L·C"],
        [aide("Mesure la durée entre le sommet de t = 0 et un sommet plus loin (pas un creux) ; compte combien de pseudo-périodes elle contient.",
              "قيس la durée بين le sommet ديال t égale zéro وsommet آخر بعيد، ماشي creux. وحسب شحال فيها ديال les pseudo-périodes."),
         aide("Pour T₀ : T₀ = 2π√(LC) = √(4π²·L·C), avec 4π² = 40, L = 0,1 H et C = 4·10⁻⁶ F.",
              "T zéro égale deux pi racine de L C، يعني racine de quatre pi carré fois L fois C، و quatre pi carré égale quarante.")],
        corr([("5 : du sommet de t = 0 au troisième sommet : 2T = 8 ms, donc T = 4 ms", "deux T égale huit millisecondes"),
              ("T₀ = 2π√(LC) = √(40 × 0,1 × 4·10⁻⁶) = 4·10⁻³ s", "T zéro égale quatre fois dix puissance moins trois seconde"),
              ("T ≈ T₀ = 4 ms (amortissement faible)", "T قريبة من T zéro")],
             "السؤال cinq. من le sommet ديال t égale zéro حتى le troisième sommet، كاينين deux pseudo-périodes: deux T égale huit millisecondes، إذن T égale quatre millisecondes. T zéro égale racine de quarante fois zéro virgule un fois quatre fois dix puissance moins six: T zéro égale quatre fois dix puissance moins trois seconde، quatre millisecondes. إذن T قريبة من T zéro، حيت l'amortissement ضعيف."),
        "ex_lc8_5", "fa_lc8_5"), points=0.5),
    ]
  },
  "explication": deck("explication", "Explication animée", [
    diapo_sim("ex_lc8_1", "Question 1 : q₀ = C·E", "K en 1 : u_C = E = 6 V ; q₀ = C·E = 4·10⁻⁶ × 6 = 2,4·10⁻⁵ C.",
      SIMD + "circuit-lc.html?vue=montage", "Le montage : K en 1, le générateur charge le condensateur jusqu'à u_C = E = 6 V",
      "شوف le montage: le générateur، E égale six volts، l'interrupteur K à deux positions، le condensateur، le conducteur ohmique R و la bobine. K فla position un: le générateur كيشارجي le condensateur. شوف l'armature A: ولات موجبة. فاللخر، u C égale E، six volts. هادا هو le sommet ديال la figure deux، فt égale zéro. إذن q zéro égale C fois E: quatre fois dix puissance moins six، fois six، كتعطي deux virgule quatre fois dix puissance moins cinq coulomb.",
      centre=[("u_C(0) = E = 6 V", "u C égale E، six volts"), ("q₀ = C·E = 2,4·10⁻⁵ C", "كتعطي deux virgule quatre fois dix puissance moins cinq coulomb")],
      pointage=[{"mot": "شوف le montage", "commande": "play_until", "parametres": {"moment": "montage"}},
                {"mot": "le générateur، E égale six volts", "repere": "generateur"},
                {"mot": "l'interrupteur K", "repere": "interrupteur"},
                {"mot": "K فla position un", "commande": "play_until", "parametres": {"moment": "charge"}},
                {"mot": "شوف l'armature A", "repere": "armature_A"},
                {"mot": "u C égale E، six volts", "cible": "centre:0"},
                {"mot": "كتعطي deux virgule quatre fois dix puissance moins cinq coulomb", "cible": "centre:1"}]),
    diapo_sim("ex_lc8_21", "Question 2-1 : i(0⁺) = 0", "Avant la bascule i = 0 dans la bobine ; la bobine impose la continuité : i(0⁺) = 0.",
      SIMD + "equation.html", "La maille de décharge orientée ; juste après la bascule, i(0⁺) = 0",
      "شوف la maille ديال la décharge: le condensateur، le conducteur ohmique R، و la bobine، بلا générateur. la flèche ديال i موجهة نحو l'armature A. قبل la bascule، حتى courant ما كان كيدوز فla bobine. وla bobine كتعارض les variations ديال le courant: i ما كتنقزش. إذن مباشرة من بعد la bascule، i de zéro plus égale zéro.",
      centre=[("i(0⁻) = 0 dans la bobine", "حتى courant ما كان كيدوز فla bobine"), ("continuité : i(0⁺) = i(0⁻) = 0", "i de zéro plus égale zéro")],
      pointage=[{"mot": "شوف la maille ديال la décharge", "commande": "play_until", "parametres": {"moment": "fleches"}},
                {"mot": "le condensateur", "repere": "condensateur"},
                {"mot": "le résistor R", "repere": "resistance"},
                {"mot": "la flèche ديال i", "repere": "fleche_i"},
                {"mot": "حتى courant ما كان كيدوز فla bobine", "cible": "centre:0"},
                {"mot": "وla bobine كتعارض", "repere": "bobine"},
                {"mot": "مباشرة من بعد la bascule", "commande": "play_until", "parametres": {"moment": "ub_initial"}},
                {"mot": "i de zéro plus égale zéro", "cible": "centre:1"}]),
    diapo_sim("ex_lc8_22", "Question 2-2 : u_b(0⁺) = −6 V", "u_C + u_R + u_b = 0 ; u_R(0⁺) = 0 ; u_b(0⁺) = −u_C(0) = −6 V.",
      SIMD + "equation.html", "Les flèches en convention récepteur : la somme des trois tensions est nulle",
      "شوف les flèches: u C، u R و u b، كلهم عكس i، فla convention récepteur. ما كاينش générateur فهاد la maille، إذن u C plus u R plus u b égale zéro. فt égale zéro plus، i égale zéro، إذن u R égale R fois zéro، يعني zéro. وu C ما كتنقزش: كتبقى six volts. إذن u b égale moins u C: moins six volts. رد البال: le signe moins جا من les flèches ديال la figure.",
      centre=[("u_C + u_R + u_b = 0", "إذن u C plus u R plus u b égale zéro"), ("u_b(0⁺) = −u_C(0) = −6 V", "إذن u b égale moins u C: moins six volts")],
      pointage=[{"mot": "شوف les flèches", "commande": "play_until", "parametres": {"moment": "fleches"}},
                {"mot": "u C، u R و u b", "repere": "fleche_ub"},
                {"mot": "إذن u C plus u R plus u b égale zéro", "cible": "centre:0"},
                {"mot": "فt égale zéro plus", "commande": "play_until", "parametres": {"moment": "ub_initial"}},
                {"mot": "إذن u b égale moins u C: moins six volts", "repere": "ub_initial"},
                {"mot": "إذن u b égale moins u C: moins six volts", "cible": "centre:1"},
                {"mot": "رد البال", "commande": "play_until", "parametres": {"moment": "additivite"}}]),
    diapo_sim("ex_lc8_3", "Question 3 : le signe de i", "u_C croissante ⇒ du_C/dt > 0 ⇒ i = C·du_C/dt > 0, même si u_C < 0.",
      SIMD + "solution.html?vue=cos", "u_C(t) en rouge et i(t) = C·du_C/dt en vert : le signe de i suit la pente de u_C",
      "شوف la courbe الحمرا، u C en fonction de t، كتبدا من six volts. و تحتها la courbe الخضرا، i. i égale C dé u C sur dé t. فين u C كتهبط، la pente سالبة، إذن i سالبة. وفين u C كتطلع، la pente موجبة، إذن i موجبة. شوف من بعد le creux: u C مازال سالبة، ولكن كتطلع: i موجبة. هادا هو التمرين ديالك: بين t deux و t trois، u C كتطلع، إذن i موجبة.",
      centre=[("i = C·du_C/dt : signe de i = signe de la pente", "i égale C dé u C sur dé t"), ("t₂ → t₃ : u_C monte ⇒ i > 0", "u C كتطلع، إذن i موجبة")],
      pointage=[{"mot": "شوف la courbe الحمرا", "commande": "play_until", "parametres": {"moment": "courbe"}},
                {"mot": "u C en fonction de t", "repere": "courbe"},
                {"mot": "وتحتها la courbe الخضرا", "commande": "play_until", "parametres": {"moment": "signe_i"}},
                {"mot": "i égale C dé u C sur dé t", "cible": "centre:0"},
                {"mot": "فين u C كتهبط", "repere": "signe_i"},
                {"mot": "شوف من بعد le creux", "repere": "courbe_i"},
                {"mot": "u C كتطلع، إذن i موجبة", "cible": "centre:1"}]),
    diapo_sim("ex_lc8_4", "Question 4 : i par la tangente", "pente de (T) = −7 V/ms = −7·10³ V/s ; i(t₁) = 4·10⁻⁶ × (−7·10³) = −2,8·10⁻² A.",
      INT, "La pente de la tangente donne i : ici i = dq/dt = C·du_C/dt",
      "شوف la courbe: i هي la pente ديال la tangente. كناخدو corde بين t و t plus delta t، ومن بعد كنديرو delta t صغير بزاف: la corde كتولي la tangente. i égale dé q sur dé t، وq égale C u C، إذن i égale C dé u C sur dé t. فالتمرين ديالك، la tangente T كتدوز من un milliseconde، zéro volt، ومن deux millisecondes، moins sept volts: la pente moins sept fois dix puissance trois volts par seconde. i égale quatre fois dix puissance moins six، fois moins sept fois dix puissance trois: moins vingt-huit milliampères.",
      centre=[("i = C·du_C/dt = C × pente de (T)", "إذن i égale C dé u C sur dé t"), ("i(t₁) = 4·10⁻⁶ × (−7·10³) = −2,8·10⁻² A", "moins vingt-huit milliampères")],
      pointage=[{"mot": "شوف la courbe", "repere": "courbe"},
                {"mot": "كناخدو corde", "commande": "play_until", "parametres": {"moment": "corde"}},
                {"mot": "ومن بعد كنصغرو delta t", "commande": "play_until", "parametres": {"moment": "tangente"}},
                {"mot": "la corde كتولي la tangente", "repere": "tangente"},
                {"mot": "إذن i égale C dé u C sur dé t", "cible": "centre:0"},
                {"mot": "moins vingt-huit milliampères", "cible": "centre:1"}]),
    diapo_sim("ex_lc8_5", "Question 5 : T et T₀", "2T = 8 ms ⇒ T = 4 ms ; T₀ = 2π√(LC) = 4 ms (π² = 10).",
      SIMD + "oscillogramme.html?vue=pseudo", "R + r ≈ 20 Ω, L = 0,1 H, C = 4 µF : T ≈ 4 ms, voisine de T₀",
      "شوف l'écran: u C كتترسم، مع L égale zéro virgule un henry وC égale quatre microfarads. les sommets كيبانو، وكينقصو شوية. باش نقيسو T مزيان، كناخدو بزاف ديال les pseudo-périodes، من sommet ل sommet، ماشي من sommet ل creux. فالتمرين ديالك: deux T égale huit millisecondes، إذن T égale quatre millisecondes. وT zéro égale deux pi racine de L C: racine de quarante fois zéro virgule un fois quatre fois dix puissance moins six، كتعطي quatre millisecondes. T قريبة من T zéro.",
      centre=[("2T = 8 ms ⇒ T = 4 ms", "إذن T égale quatre millisecondes"), ("T₀ = 2π√(LC) = 4 ms ≈ T", "T قريبة من T zéro")],
      pointage=[{"mot": "شوف l'écran", "commande": "play_until", "parametres": {"moment": "trace"}},
                {"mot": "les sommets كيبانو", "commande": "play_until", "parametres": {"moment": "sommets_decroissants"}},
                {"mot": "باش نقيسو T مزيان", "commande": "play_until", "parametres": {"moment": "mesure_nT"}},
                {"mot": "من sommet ل sommet", "repere": "mesure"},
                {"mot": "إذن T égale quatre millisecondes", "cible": "centre:0"},
                {"mot": "وT zéro égale deux pi racine de L C", "commande": "play_until", "parametres": {"moment": "T_voisine_T0"}},
                {"mot": "T قريبة من T zéro", "cible": "centre:1"}]),
  ]),
  "facile": deck("facile", "Plus facile, pour s'entraîner", [
    qcm_facile("fa_lc8_1", "Plus facile : la charge initiale", "سؤال ساهل على la charge ديال le condensateur.",
      "C = 4 µF, chargé sous E = 6 V. La charge q₀ de l'armature A vaut…",
      ["2,4·10⁻⁵ C", "24 C", "6,7·10⁻⁷ C"], 0, {
        "0": {"juste": rep("برافو! q zéro égale C fois E، quatre fois dix puissance moins six، fois six.", "Juste : q₀ = C·E = 4·10⁻⁶ × 6 = 2,4·10⁻⁵ C.")},
        "1": {"1": rep("نسيتي micro: quatre microfarads ماشي quatre farads. عاود.", "Tu as oublié le micro : 4 µF = 4·10⁻⁶ F. Réessaie."),
              "2": rep("الجواب هو deux virgule quatre fois dix puissance moins cinq coulomb.", "Réponse : q₀ = 4·10⁻⁶ × 6 = 2,4·10⁻⁵ C.")},
        "2": {"1": rep("قسمتي C على E. ولكن q égale C fois u C. عاود.", "Tu as calculé C/E ; or q = C·u_C. Réessaie."),
              "2": rep("الجواب هو deux virgule quatre fois dix puissance moins cinq coulomb: C fois E.", "Réponse : q₀ = C·E = 2,4·10⁻⁵ C.")}},
      "C égale quatre microfarads، chargé sous E égale six volts. La charge q zéro vaut ?"),
    vrai_faux_facile("fa_lc8_21", "Plus facile : juste après la bascule", "سؤال ساهل على l'intensité مباشرة من بعد la bascule.",
      "Le condensateur chargé (K en 1) est basculé à t = 0 sur R et la bobine (K en 2).",
      [("Avant la bascule, aucun courant ne traverse la bobine.", True, "K en 1 : la bobine n'est pas dans le circuit de charge, et la charge est finie."),
       ("Juste après la bascule, i(0⁺) = E/R.", False, "La bobine impose la continuité de i : i(0⁺) = i(0⁻) = 0."),
       ("À t = 0, la tangente à u_C(t) est horizontale, donc i = C·du_C/dt = 0.", True, "u_C(0) est un sommet : pente nulle, i(0) = 0.")]),
    qcm_facile("fa_lc8_22", "Plus facile : u_b juste après la bascule", "سؤال ساهل على u b.",
      "u_C + u_R + u_b = 0, u_C(0) = 6 V et i(0⁺) = 0. Alors u_b(0⁺) vaut…",
      ["0 V", "−6 V", "+6 V"], 1, {
        "1": {"juste": rep("برافو! u R égale zéro، إذن u b égale moins u C، moins six volts.", "Juste : u_R(0⁺) = 0, donc u_b(0⁺) = −u_C(0) = −6 V.")},
        "0": {"1": rep("i هي اللي صفر، ماشي u b. u R صفر، ولكن u C six volts. عاود.", "C'est i qui est nul, pas u_b : u_R = 0 mais u_C = 6 V. Réessaie."),
              "2": rep("الجواب هو moins six volts: u b égale moins u C.", "Réponse : u_b(0⁺) = −u_C(0) = −6 V.")},
        "2": {"1": rep("قريب، ولكن شوف le signe: u C plus u b égale zéro. عاود.", "Presque : u_C + u_b = 0, regarde le signe. Réessaie."),
              "2": rep("الجواب هو moins six volts، حيت المجموع صفر.", "Réponse : −6 V, car la somme est nulle.")}},
      "u C plus u R plus u b égale zéro، u C de zéro égale six volts، i de zéro plus égale zéro. u b de zéro plus vaut ?"),
    qcm_facile("fa_lc8_3", "Plus facile : le signe de i", "سؤال ساهل على le signe ديال i.",
      "Entre t₂ et t₃, u_C est négative mais croissante. Avec i = C·du_C/dt, i est…",
      ["négative, comme u_C", "positive", "nulle"], 1, {
        "1": {"juste": rep("برافو! u C كتطلع، la pente موجبة، إذن i موجبة.", "Juste : du_C/dt > 0, donc i > 0.")},
        "0": {"1": rep("le signe ديال i ماشي هو le signe ديال u C. شوف la pente. عاود.", "Le signe de i n'est pas celui de u_C : regarde la pente. Réessaie."),
              "2": rep("الجواب: موجبة. i égale C dé u C sur dé t، وu C كتطلع.", "Réponse : positive, car u_C croît.")},
        "2": {"1": rep("i صفر غير فle sommet ولا le creux. هنا u C كتطلع. عاود.", "i n'est nul qu'à un sommet ou un creux ; ici u_C croît. Réessaie."),
              "2": rep("الجواب: موجبة، حيت la pente موجبة.", "Réponse : positive, la pente est positive.")}},
      "Entre t deux et t trois، u C est négative mais croissante. i est ?"),
    qcm_facile("fa_lc8_4", "Plus facile : i par la pente", "سؤال ساهل: i من la pente.",
      "C = 4 µF ; la tangente (T) a une pente de −7 V/ms. i(t₁) vaut…",
      ["−2,8·10⁻² A", "−2,8·10⁻⁵ A", "+2,8·10⁻² A"], 0, {
        "0": {"juste": rep("برافو! moins sept volts par milliseconde، يعني moins sept fois dix puissance trois volts par seconde، fois quatre fois dix puissance moins six.", "Juste : i = 4·10⁻⁶ × (−7·10³) = −2,8·10⁻² A.")},
        "1": {"1": rep("ما حولتيش les millisecondes ل secondes. عاود.", "Tu n'as pas converti les ms en s : −7 V/ms = −7·10³ V/s. Réessaie."),
              "2": rep("الجواب هو moins deux virgule huit fois dix puissance moins deux ampère.", "Réponse : −2,8·10⁻² A (pente en V/s).")},
        "2": {"1": rep("رد البال لle signe: la pente سالبة. عاود.", "Attention au signe : la pente est négative. Réessaie."),
              "2": rep("الجواب هو moins deux virgule huit fois dix puissance moins deux ampère: u C كتهبط.", "Réponse : −2,8·10⁻² A, car u_C décroît.")}},
      "C égale quatre microfarads، la pente de T vaut moins sept volts par milliseconde. i de t un vaut ?"),
    association_facile("fa_lc8_5", "Plus facile : les durées de l'oscillogramme", "سؤال ساهل: ربط كل durée بالمعنى ديالها.",
      "u_C(t) pseudo-périodique, avec L = 0,1 H et C = 4 µF (π² = 10).",
      "Associe chaque durée (1, 2, 3) à ce qui la définit (a, b, c).",
      [("1", "T (pseudo-période)"), ("2", "T₀ (période propre)"), ("3", "T/2")],
      [("a", "durée entre deux sommets successifs"), ("b", "2π√(LC)"), ("c", "durée entre un sommet et le creux suivant")],
      {"1": "a", "2": "b", "3": "c"},
      {"1-a": (True, "Oui : T se mesure entre deux sommets successifs.", "صحيح: T كتقاس بين deux sommets متتابعين."),
       "1-b": (False, "2π√(LC) est T₀ ; T se mesure sur la courbe.", "deux pi racine de L C هي T zéro. T كتقاس فla courbe."),
       "1-c": (False, "Sommet → creux, ce n'est que la moitié de T.", "من sommet ل creux، غير la moitié ديال T."),
       "2-a": (False, "Deux sommets donnent T, mesurée ; T₀ se calcule.", "بين deux sommets هي T. T zéro كتحسب."),
       "2-b": (True, "Oui : T₀ = 2π√(LC) = 4 ms ici.", "صحيح: T zéro égale deux pi racine de L C، quatre millisecondes."),
       "2-c": (False, "Sommet → creux, c'est T/2, pas T₀.", "من sommet ل creux هي la moitié ديال T."),
       "3-a": (False, "Deux sommets successifs : une période entière.", "بين deux sommets: période كاملة."),
       "3-b": (False, "2π√(LC) est une période entière, pas une demi.", "deux pi racine de L C هي période كاملة."),
       "3-c": (True, "Oui : du sommet au creux suivant, une demi-période.", "صحيح: من sommet ل creux، la moitié.")},
      "(1 ; a) (2 ; b) (3 ; c) : T entre deux sommets, T₀ = 2π√(LC), et T/2 du sommet au creux.",
      "الخلاصة: T بين deux sommets، T zéro égale deux pi racine de L C، وla moitié من sommet ل creux."),
  ]),
  "similaire": {
    "id": ID + "_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": "Même montage (figure 1) avec E = 8 V, un condensateur de capacité C = 2 µF, R = 20 Ω et une bobine d'inductance L = 0,2 H et de résistance r. Le condensateur est chargé totalement (K en 1), puis, à t = 0, on bascule K en position 2 ; la figure 2 donne u_C(t) et la tangente (T) au point M d'abscisse t₁.",
      "intro_dit": "نفس التمرين، بقيم أخرى. E égale huit volts، C égale deux microfarads، R égale vingt ohms، وL égale zéro virgule deux henry. فt égale zéro، كنقلبو K لla position deux.",
      "figures": [FIG1, FIG2B],
      "donnees": ["E = 8 V", "C = 2 µF = 2·10⁻⁶ F", "R = 20 Ω", "L = 0,2 H", "i = dq/dt ; q = C·u_C", "On prend π² = 10."],
      "questions": [
        dict(question_semblable("1", "En exploitant la figure 2, donner u_C(0), puis calculer la charge q₀ de l'armature A à t = 0.",
          valeur("q₀", 1.6e-5, "C", "u_C(0) = 8 V ; q₀ = C·u_C(0) = 2·10⁻⁶ × 8 = 1,6·10⁻⁵ C"),
          ["u_C(0) = E", "lu à t = 0", "q = C·u_C", "q₀ = C·u_C(0)", "2·10⁻⁶ F", "8 V", "µF", "C (coulomb)"], ["q₀ = 16 C", "q₀ = C/E", "q₀ = 0"],
          corr([("1 : u_C(0) = E = 8 V", "huit volts"), ("q₀ = 2·10⁻⁶ × 8 = 1,6·10⁻⁵ C", "un virgule six fois dix puissance moins cinq coulomb")],
               "u C de zéro égale huit volts. q zéro égale C fois u C de zéro: deux fois dix puissance moins six، fois huit، q zéro égale un virgule six fois dix puissance moins cinq coulomb.")), points=0.5),
        dict(question_semblable("2-1", "Justifier que i(0⁺) = 0.",
          phrase(ATT21), ["i(0⁻) = 0", "bobine", "continuité de l'intensité", "s'oppose aux variations", "tangente horizontale", "i = C·du_C/dt", "donc", "car"], ["i(0⁺) = E/R", "i(0⁺) = q₀/C", "le condensateur bloque le courant"],
          corr([("2-1 : i(0⁻) = 0 et la bobine impose la continuité de i : i(0⁺) = 0", "la continuité ديال i")],
               "قبل la bascule، i égale zéro فla bobine، وla bobine كتفرض la continuité ديال i: i de zéro plus égale zéro.")), points=0.5),
        dict(question_semblable("2-2", "En appliquant la loi d'additivité des tensions (orientations de la figure 1), déterminer u_b(0⁺).",
          valeur("u_b(0⁺)", -8, "V", "u_C + u_R + u_b = 0 ; u_R(0⁺) = 0 ; u_b(0⁺) = −u_C(0) = −8 V"),
          ["u_C + u_R + u_b = 0", "pas de générateur", "u_R = R·i", "i(0⁺) = 0", "u_R(0⁺) = 0", "u_C(0) = E", "−u_C(0)", "V"], ["u_b(0⁺) = +8 V", "u_b(0⁺) = 0", "u_C + u_R + u_b = E"],
          corr([("2-2 : u_C + u_R + u_b = 0 et u_R(0⁺) = R·i(0⁺) = 0", "u C plus u R plus u b égale zéro"),
                ("u_b(0⁺) = −u_C(0) = −8 V", "moins huit volts")],
               "u C plus u R plus u b égale zéro، وu R de zéro plus égale zéro. إذن u b de zéro plus égale moins u C de zéro، moins huit volts.")), points=0.75),
        dict(question_semblable("3", "Déterminer, en justifiant, le signe de i entre t₂ = 2,5 ms et t₃ = 3,5 ms.",
          phrase(ATT3), ["u_C croissante", "du_C/dt > 0", "i = C·du_C/dt", "C > 0", "la pente", "sens positif", "donc", "même si"], ["i < 0 car u_C < 0", "i = 0", "i change de signe en même temps que u_C"],
          corr([("3 : u_C croissante entre t₂ et t₃ : du_C/dt > 0", "u C كتطلع"),
                ("i = C·du_C/dt > 0 (même quand u_C < 0)", "i موجبة")],
               "بين t deux و t trois، u C كتطلع: dé u C sur dé t موجبة. i égale C dé u C sur dé t، إذن i موجبة، حتى ملي u C سالبة.")), points=0.5),
        dict(question_semblable("4", "La droite (T) est la tangente à u_C(t) au point M d'abscisse t₁. Calculer i(t₁).",
          valeur("i(t₁)", -1.6e-2, "A", "(T) passe par (0,5 ms ; 3 V) et (1,5 ms ; −5 V) : pente −8 V/ms = −8·10³ V/s ; i(t₁) = 2·10⁻⁶ × (−8·10³) = −1,6·10⁻² A"),
          ["i = C·du_C/dt", "pente de (T)", "Δu_C/Δt", "deux points de (T)", "10⁻³ s", "−", "A", "mA"], ["i = −8 A", "i = +1,6·10⁻² A", "i = u_C/R"],
          corr([("4 : pente de (T) = (−5 − 3)/(1,5 − 0,5) = −8 V/ms = −8·10³ V/s", "moins huit volts par milliseconde"),
                ("i(t₁) = 2·10⁻⁶ × (−8·10³) = −1,6·10⁻² A", "moins un virgule six fois dix puissance moins deux ampère")],
               "la tangente كتدوز من zéro virgule cinq milliseconde، trois volts، ومن un virgule cinq milliseconde، moins cinq volts: la pente moins huit volts par milliseconde. i égale deux fois dix puissance moins six، fois moins huit fois dix puissance trois: moins un virgule six fois dix puissance moins deux ampère.")), points=0.75),
        dict(question_semblable("5", "Déterminer la pseudo-période T, puis vérifier qu'elle est voisine de T₀ = 2π√(LC).",
          valeur("T", 4, "ms", "T₀ = √(40 × 0,2 × 2·10⁻⁶) = 4·10⁻³ s, voisine de T ; 2T = 8 ms donc T = 4 ms"),
          ["deux sommets successifs", "plusieurs pseudo-périodes", "2T", "T₀ = 2π√(LC)", "T₀ = √(4π²·L·C)", "4π² = 40", "ms", "voisine de"], ["T = 2 ms (sommet → creux)", "T = 8 ms", "T₀ = 2π·L·C"],
          corr([("5 : 2T = 8 ms, donc T = 4 ms", "T égale quatre millisecondes"),
                ("T₀ = √(40 × 0,2 × 2·10⁻⁶) = 4·10⁻³ s ≈ T", "T zéro égale quatre millisecondes")],
               "deux T égale huit millisecondes، إذن T égale quatre millisecondes. T zéro égale racine de quarante fois zéro virgule deux fois deux fois dix puissance moins six: T zéro égale quatre millisecondes، قريبة من T.")), points=0.5),
      ]}}
}

if __name__ == "__main__":
    ecrire(EX)
