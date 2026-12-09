# Exercice SVT ch. 1 (réactions responsables de la libération de l'énergie) — niveau moyen, « comme le bac ».
# Compétence visée : svt_ch1_reactions_responsables_liberation_energie/C7 (comparer la fermentation lactique et la
# fermentation alcoolique), avec C9 (décrire, déduire), C10 (tableau comparatif), C8 (bilans).
# Ce qu'il entraîne : décrire des courbes avec des valeurs (milieu A puis milieu B) ; déduire le type de fermentation
# (produit final, CO₂, absence d'O₂) ; écrire les deux réactions globales avec l'ATP ; vérifier par le calcul le rapport
# produit / glucose (2, comme dans l'équation) ; comparer les deux voies (points communs, différences, accepteur final
# des hydrogènes : acide pyruvique ou éthanal).
# Sources comparées (lecture seule, rien de copié) :
#   - carte_national.json, C7 : formulations « Définir la fermentation lactique » (2024 R), « montrer la relation entre
#     les voies métaboliques… » (2023 N) ; pièges 2026 R (l'acide pyruvique est intermédiaire, pas produit final ;
#     l'acide lactique n'est pas un produit de la levure ; vérifier H et NAD⁺ des deux côtés) ; attendus 2026 R
#     (suggestions a–d : produit, intermédiaire, réaction globale, coenzyme A) ;
#   - nationaux 2026 R (restitution, suggestions sur les produits des fermentations) et 2019 R (deux souches de levures) :
#     modèles de forme ; ici deux micro-organismes différents en anaérobiose, des courbes de concentrations ;
#   - banque : svt_ex_ch1_fermentations_1 (levures aérées / sans O₂, rendement), _levures_1 (ExAO), _glucose_marque_1,
#     _bilan_energetique_1, _mitochondries_1 : aucun ne compare la fermentation lactique et la fermentation alcoolique.
# Données construites à l'envers : produit = 2 × glucose consommé à chaque instant (1 glucose → 2 produits), puis vérifiées.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _outils import rep, qcm_facile, vf_facile, assoc_facile, diapo_sim, correction, aide, phrase, valeur, ecrire
from _svt_bac import *

SIM = "/media/simulations/svt/reactions_responsables_liberation_energie-tableau/"
LAC = SIM + "fermentations.html?vue=lactique&depart=0"
ALC = SIM + "fermentations.html?vue=alcoolique&depart=0"
GLY = SIM + "glycolyse.html?depart=0"
COMP = SIM + "comparer.html"

T = [0, 2, 4, 6, 8, 10]


def jeu(g0, conso_a, conso_b):
    """conso_x : glucose consommé à chaque instant (mmol/L) ; le produit vaut 2 × consommé."""
    assert conso_a[0] == conso_b[0] == 0 and all(x < y for x, y in zip(conso_a, conso_a[1:])) and all(x < y for x, y in zip(conso_b, conso_b[1:]))
    d = {"g0": g0,
         "ga": [g0 - c for c in conso_a], "lac": [2 * c for c in conso_a],
         "gb": [g0 - c for c in conso_b], "eth": [2 * c for c in conso_b]}
    d["ca"], d["cb"] = conso_a[-1], conso_b[-1]
    d["lac_f"], d["eth_f"] = d["lac"][-1], d["eth"][-1]
    d["co2_b"] = d["eth_f"]                                # 1 glucose → 2 éthanol + 2 CO₂
    d["ra"], d["rb"] = d["lac_f"] / d["ca"], d["eth_f"] / d["cb"]
    assert d["ra"] == d["rb"] == 2
    return d


A = jeu(20, [0, 3, 7, 11, 14, 15], [0, 2, 5, 8, 11, 12])
assert A["ga"] == [20, 17, 13, 9, 6, 5] and A["lac"][-1] == 30 and A["gb"][-1] == 8 and A["eth_f"] == 24
B = jeu(30, [0, 4, 9, 14, 17, 18], [0, 3, 7, 11, 14, 15])
assert B["ga"][-1] == 12 and B["lac_f"] == 36 and B["gb"][-1] == 15 and B["eth_f"] == 30


def figures(d, ymax):
    gr = list(range(0, ymax + 1, 10))
    fa = courbes("Document 1, figure a : milieu A (bactéries lactiques)", "Concentrations dans le milieu A, privé de dioxygène.",
                 "t", "h", 11, T, "concentration", "mmol/L", ymax, gr,
                 [(list(zip(T, d["ga"])), "cyan", "glucose"), (list(zip(T, d["lac"])), "orange", "acide lactique")])
    fb = courbes("Document 1, figure b : milieu B (levures)", "Concentrations dans le milieu B, privé de dioxygène.",
                 "t", "h", 11, T, "concentration", "mmol/L", ymax, gr,
                 [(list(zip(T, d["gb"])), "cyan", "glucose"), (list(zip(T, d["eth"])), "vert", "éthanol")])
    tb = tableau("Document 2 : autres mesures à t = 10 h", "Mêmes conditions : 30 °C, sans dioxygène, même volume.",
                 ["Mesure", "Milieu A", "Milieu B"],
                 [["CO₂ dégagé (mmol/L)", "0", str(d["co2_b"])],
                  ["Dioxygène dans le milieu", "absent", "absent"],
                  ["Mitochondries", "aucune (bactérie)", "peu développées"]], [4.2, 2.9, 2.9])
    return [fa, fb, tb]


def donnees(d):
    f = lambda v: " ; ".join(f"{t} h : {x}" for t, x in zip(T, v))
    return [f"Milieu A, glucose (mmol/L) : {f(d['ga'])}", f"Milieu A, acide lactique (mmol/L) : {f(d['lac'])}",
            f"Milieu B, glucose (mmol/L) : {f(d['gb'])}", f"Milieu B, éthanol (mmol/L) : {f(d['eth'])}",
            f"CO₂ dégagé à 10 h : milieu A 0 mmol/L ; milieu B {d['co2_b']} mmol/L"]


# ───────────── réponses ─────────────
EQ_L = "C₆H₁₂O₆ + 2 ADP + 2 Pi → 2 CH₃-CHOH-COOH + 2 ATP"
EQ_A = "C₆H₁₂O₆ + 2 ADP + 2 Pi → 2 CH₃-CH₂-OH + 2 CO₂ + 2 ATP"


def R1(d):
    return (f"Milieu A : entre 0 et 10 h, la concentration du glucose diminue de {d['g0']} à {d['ga'][-1]} mmol/L, tandis que celle de l'acide lactique "
            f"augmente de 0 à {d['lac_f']} mmol/L. Milieu B : le glucose diminue de {d['g0']} à {d['gb'][-1]} mmol/L, tandis que l'éthanol augmente de 0 à {d['eth_f']} mmol/L.")


def C1(d):
    return correction([
        (f"1 : A : glucose : diminution de {d['g0']} à {d['ga'][-1]} mmol/L ; acide lactique : augmentation de 0 à {d['lac_f']} mmol/L", "ف le milieu A"),
        (f"B : glucose : diminution de {d['g0']} à {d['gb'][-1]} mmol/L ; éthanol : augmentation de 0 à {d['eth_f']} mmol/L", "ف le milieu B")],
        f"question un. ف le milieu A، entre zéro et dix heures، le glucose كينقص من {dit(d['g0'])} حتى ل {dit(d['ga'][-1])} millimoles par litre، "
        f"و l'acide lactique كيزيد من zéro حتى ل {dit(d['lac_f'])}. ف le milieu B، le glucose كينقص من {dit(d['g0'])} حتى ل {dit(d['gb'][-1])}، "
        f"و l'éthanol كيزيد من zéro حتى ل {dit(d['eth_f'])} millimoles par litre.")


def R2(d):
    return ("Milieu A : fermentation lactique, car le glucose est consommé sans dioxygène et le produit final est l'acide lactique, sans dégagement de CO₂. "
            f"Milieu B : fermentation alcoolique, car le glucose est consommé sans dioxygène avec production d'éthanol et dégagement de CO₂ ({d['co2_b']} mmol/L).")


def C2(d):
    return correction([
        ("2 : A : sans O₂, acide lactique, pas de CO₂ → fermentation lactique", "fermentation lactique"),
        (f"B : sans O₂, éthanol + CO₂ ({d['co2_b']} mmol/L) → fermentation alcoolique", "fermentation alcoolique")],
        "question deux. ف الجوج، ما كاينش le dioxygène. le milieu A كيعطي l'acide lactique، بلا C O deux: هادي fermentation lactique. "
        f"le milieu B كيعطي l'éthanol، و كيطلق C O deux، {dit(d['co2_b'])} millimoles par litre: هادي fermentation alcoolique.")


R3 = f"Fermentation lactique (milieu A) : {EQ_L}. Fermentation alcoolique (milieu B) : {EQ_A}."
C3 = correction([
    (f"3 : A : {EQ_L}", "la fermentation lactique"),
    (f"B : {EQ_A}", "la fermentation alcoolique")],
    "question trois. la fermentation lactique: glucose، plus deux A D P، plus deux phosphates، كيعطي deux acides lactiques و deux A T P. "
    "la fermentation alcoolique: glucose، plus deux A D P، plus deux phosphates، كيعطي deux éthanols، deux C O deux، و deux A T P.")


def R4(d):
    return f"Milieu B : rapport = éthanol produit / glucose consommé = {d['eth_f']}/({d['g0']} − {d['gb'][-1]}) = {d['eth_f']}/{d['cb']} = 2"


def C4(d):
    return correction([
        (f"4 : glucose consommé dans B : {d['g0']} − {d['gb'][-1]} = {d['cb']} mmol/L", "le glucose consommé"),
        (f"rapport = {d['eth_f']}/{d['cb']} = 2 (de même dans A : {d['lac_f']}/{d['ca']} = 2)", "le rapport"),
        ("conforme à l'équation : 1 glucose → 2 éthanol (ou 2 acides lactiques)", "كيعطي deux")],
        f"question quatre. le glucose consommé ف le milieu B: {dit(d['g0'])} moins {dit(d['gb'][-1])}، égale {dit(d['cb'])} millimoles par litre. "
        f"le rapport: {dit(d['eth_f'])} sur {dit(d['cb'])}، égale deux. ف le milieu A حتى هو: {dit(d['lac_f'])} sur {dit(d['ca'])}، égale deux. "
        "بحال l'équation: glucose واحد كيعطي deux.")


R5 = ("Points communs : les deux fermentations se déroulent dans le hyaloplasme, sans dioxygène ; elles commencent par la glycolyse "
      "(glucose → 2 acides pyruviques + 2 NADH,H⁺) ; elles régénèrent le NAD⁺ ; elles produisent 2 ATP par glucose ; la dégradation est incomplète "
      "(résidu organique riche en énergie). Différences : dans la fermentation lactique, l'acide pyruvique reçoit directement les hydrogènes de NADH,H⁺ "
      "et devient acide lactique, sans CO₂ ; dans la fermentation alcoolique, l'acide pyruvique est d'abord décarboxylé en éthanal (CH₃-CHO) avec "
      "dégagement de CO₂, puis l'éthanal reçoit les hydrogènes et devient éthanol. Accepteur final des hydrogènes : acide pyruvique (lactique), éthanal (alcoolique).")
C5 = correction([
    ("5 : communs : hyaloplasme, sans O₂, glycolyse, 2 ATP, NAD⁺ régénéré, résidu organique", "points communs"),
    ("lactique : CH₃-CO-COOH + NADH,H⁺ → CH₃-CHOH-COOH + NAD⁺ (pas de CO₂)", "l'acide pyruvique كياخد"),
    ("alcoolique : CH₃-CO-COOH → CH₃-CHO + CO₂ puis CH₃-CHO + NADH,H⁺ → CH₃-CH₂-OH + NAD⁺", "l'éthanal"),
    ("accepteur final des H : acide pyruvique (lactique) ; éthanal (alcoolique)", "l'accepteur final")],
    "question cinq. les points communs: ف le hyaloplasme، بلا dioxygène، كيبداو ب la glycolyse، deux A T P، le NAD plus كيرجع، و كيبقى résidu organique. "
    "الفرق: ف la fermentation lactique، l'acide pyruvique كياخد les hydrogènes ديال NADH مباشرة، وكيولي acide lactique، بلا C O deux. "
    "ف la fermentation alcoolique، l'acide pyruvique كيطلق C O deux و كيولي l'éthanal، و l'éthanal هو اللي كياخد les hydrogènes و كيولي éthanol. "
    "إذن l'accepteur final: l'acide pyruvique ف اللولة، و l'éthanal ف الثانية.")

CLAV1 = clavier(["concentration", "glucose", "acide lactique", "éthanol", "diminue de … à …", "augmente de 0 à …", "mmol/L", "entre 0 et 10 h", "tandis que"],
                ["reste constante", "le glucose augmente"])
CLAV2 = clavier(["fermentation lactique", "fermentation alcoolique", "sans dioxygène", "produit final", "acide lactique", "éthanol", "dégagement de CO₂", "car"],
                ["respiration", "fermentation lactique chez la levure"])
CLAV3 = clavier(["C₆H₁₂O₆", "2 ADP + 2 Pi", "2 ATP", "2 CH₃-CHOH-COOH", "2 CH₃-CH₂-OH", "2 CO₂", "→", "+"],
                ["6 O₂", "38 ATP", "2 CH₃-CO-COOH"])
CLAV4 = clavier(["éthanol produit", "glucose consommé", "rapport", "concentration initiale − finale", "mmol/L", "/", "=", "équation"],
                ["glucose restant", "rapport = 1"])
CLAV5 = clavier(["points communs", "différences", "hyaloplasme", "glycolyse", "2 ATP", "NAD⁺ régénéré", "résidu organique", "éthanal CH₃-CHO",
                 "décarboxylation", "accepteur final des hydrogènes", "acide pyruvique"], ["mitochondrie", "38 ATP", "O₂ accepteur final"])

T1 = "En exploitant le document 1, décrire l'évolution de la concentration du glucose et du produit formé dans le milieu A, puis dans le milieu B."
T2 = "En utilisant les documents 1 et 2, déduire le type de fermentation réalisé dans chaque milieu. Justifier."
T3 = "Écrire la réaction globale (avec l'ATP) de la fermentation réalisée dans chaque milieu."
T4 = "Calculer, pour le milieu B, le rapport entre la quantité d'éthanol produite et la quantité de glucose consommée entre 0 et 10 h, puis montrer que ce résultat est conforme à la réaction globale."
T5 = "Comparer les deux fermentations : citer leurs points communs et leurs différences, en précisant l'accepteur final des hydrogènes dans chacune."

sans_chiffre(C1(A)["parole"], C2(A)["parole"], C3["parole"], C4(A)["parole"], C5["parole"])

EX = {
  "id": "svt_ex_ch1_fermentations_2", "type": "exercice", "version": 1, "status": "published",
  "matiere": "svt", "chapitre": "reactions_responsables_liberation_energie", "cours": "svt_ch1_reactions_responsables_liberation_energie",
  "titre": "Bactéries lactiques et levures sans dioxygène : deux fermentations comparées", "niveau": "moyen", "duree_min": 30,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre).",
  "competences": ["Décrire des courbes avec des valeurs", "Déduire le type de fermentation", "Écrire les réactions globales des deux fermentations",
                  "Vérifier un bilan par le calcul", "Comparer la fermentation lactique et la fermentation alcoolique"],
  "enonce": {
    "intro": ("On place, dans deux milieux privés de dioxygène et contenant au départ la même concentration de glucose, des bactéries lactiques (milieu A) "
              "et des levures (milieu B). On suit pendant 10 h la concentration du glucose et celle du produit formé (document 1), "
              "et on mesure à 10 h le CO₂ dégagé (document 2)."),
    "intro_dit": ("نقراو l'énoncé. عندنا deux milieux بلا dioxygène، فيهم نفس la concentration ديال le glucose. ف le milieu A، des bactéries lactiques. "
                  "ف le milieu B، des levures. تبعنا pendant dix heures le glucose و le produit اللي كيتكون، ف le document un. "
                  "و قسنا le C O deux ف le document deux."),
    "figures": figures(A, 30),
    "donnees": donnees(A),
    "questions": [
      Q("1", 1, T1, "question un: استعمل le document un، و صف l'évolution ديال la concentration ديال le glucose و le produit، ف le milieu A، و من بعد ف le milieu B.",
        phrase(R1(A)), CLAV1,
        [aide("Lis chaque courbe à t = 0 h et à t = 10 h : la valeur augmente-t-elle ou diminue-t-elle ?", "قرا كل courbe ف zéro heure و ف dix heures: واش la valeur كتزيد ولا كتنقص؟"),
         aide("Une phrase par milieu : « la concentration du glucose diminue de … à … mmol/L, tandis que celle de … augmente de 0 à … mmol/L ».",
              "جملة لكل milieu: la concentration du glucose كتنقص من حتى ل، و الأخرى كتزيد من zéro حتى ل، مع les valeurs.")],
        C1(A), "ex_s1", "fa_s1"),
      Q("2", 0.75, T2, "question deux: استعمل le document un و le document deux، و استنتج نوع la fermentation ف كل milieu، و برر.",
        phrase(R2(A)), CLAV2,
        [aide("Les deux milieux sont sans dioxygène : quel est le produit final de chacun ? Y a-t-il du CO₂ ?", "الجوج بلا dioxygène: شنو le produit final ديال كل واحد؟ واش كاين C O deux؟"),
         aide("Acide lactique sans CO₂ → quelle fermentation ? Éthanol avec CO₂ → quelle fermentation ?", "l'acide lactique بلا C O deux، شمن fermentation؟ و l'éthanol مع C O deux، شمن fermentation؟")],
        C2(A), "ex_s2", "fa_s2"),
      Q("3", 1, T3, "question trois: كتب la réaction globale، مع l'A T P، ديال la fermentation ف كل milieu.",
        phrase(R3), CLAV3,
        [aide("Un glucose donne deux molécules de produit : lesquelles dans chaque milieu ? N'oublie pas le CO₂ là où il se dégage.",
              "glucose واحد كيعطي deux molécules: شمن molécules ف كل milieu؟ و ما تنساش C O deux فين كيطلع."),
         aide("Chaque fermentation donne 2 ATP : mets 2 ADP + 2 Pi à gauche. Vérifie les C, H et O des deux côtés.",
              "كل fermentation كتعطي deux A T P: حط deux A D P و deux phosphates على اليسار. و تأكد من les carbones، les hydrogènes، و les oxygènes.")],
        C3, "ex_s3", "fa_s3"),
      Q("4", 0.75, T4, "question quatre: حسب، ف le milieu B، le rapport بين l'éthanol اللي تكون، و le glucose اللي تستهلك، entre zéro et dix heures. و بين بلي هاد الرقم كيتوافق مع la réaction globale.",
        valeur("rapport", 2, "", R4(A), 0.02), CLAV4,
        [aide("Le glucose consommé n'est pas la valeur finale : c'est la valeur du départ moins la valeur à 10 h.", "le glucose consommé ماشي la valeur finale: هو la valeur ديال البداية، ناقص la valeur ف dix heures."),
         aide("Divise l'éthanol produit à 10 h par le glucose consommé, puis compare au nombre d'éthanols par glucose dans l'équation.",
              "قسم l'éthanol ديال dix heures على le glucose consommé، و قارن مع le nombre ديال l'éthanol ف l'équation.")],
        C4(A), "ex_s4", "fa_s4"),
      Q("5", 1, T5, "question cinq: قارن بين les deux fermentations: النقط المشتركة و الفرق، و حدد l'accepteur final ديال les hydrogènes ف كل وحدة.",
        phrase(R5), CLAV5,
        [aide("Points communs : où ? avec ou sans O₂ ? quelle première étape ? combien d'ATP ? que devient le NAD⁺ ?",
              "النقط المشتركة: فين؟ مع ولا بلا dioxygène؟ شنو المرحلة اللولة؟ شحال من A T P؟ شنو كيوقع ل le NAD plus؟"),
         aide("Différences : suis l'acide pyruvique. Reçoit-il directement les hydrogènes, ou perd-il d'abord un CO₂ ? Quelle molécule reçoit finalement les H ?",
              "الفرق: تبع l'acide pyruvique. واش كياخد les hydrogènes مباشرة، ولا كيطلق اللول C O deux؟ شكون اللي كياخد les hydrogènes ف الأخير؟")],
        C5, "ex_s5", "fa_s5"),
    ]},
  "explication": {"activities": [{"id": "explication", "title": "Explication animée", "slides": [
    diapo_sim("ex_s1", "Question 1 : glucose consommé, acide lactique formé", f"A : glucose {A['g0']} → {A['ga'][-1]} ; acide lactique 0 → {A['lac_f']} mmol/L.",
      LAC, "Sans dioxygène, le glucose devient acide lactique dans le hyaloplasme",
      f"شوف، بلا dioxygène، la mitochondrie واقفة. le glucose كيتحلل ف le hyaloplasme، و كيولي acide lactique. "
      f"هادا علاش ف la courbe، le glucose كينقص من {dit(A['g0'])} حتى ل {dit(A['ga'][-1])}، و l'acide lactique كيزيد من zéro حتى ل {dit(A['lac_f'])}. "
      f"ف le milieu B، نفس الشي: le glucose كينقص حتى ل {dit(A['gb'][-1])}، و l'éthanol كيزيد حتى ل {dit(A['eth_f'])}.",
      [(f"A : glucose ↓ {A['g0']} → {A['ga'][-1]} ; acide lactique ↑ 0 → {A['lac_f']}", "و كيولي acide lactique"),
       (f"B : glucose ↓ {A['g0']} → {A['gb'][-1]} ; éthanol ↑ 0 → {A['eth_f']}", "ف le milieu B")],
      [{"mot": "la mitochondrie واقفة", "commande": "play_until", "parametres": {"moment": "mitochondrie_a_l_arret"}},
       {"mot": "و كيولي acide lactique", "commande": "play_until", "parametres": {"moment": "acide_lactique"}},
       {"mot": "و كيولي acide lactique", "cible": "centre:0"},
       {"mot": "ف le milieu B", "cible": "centre:1"}]),
    diapo_sim("ex_s2", "Question 2 : CO₂ et éthanol chez la levure", "B : éthanol + CO₂ → fermentation alcoolique ; A : acide lactique sans CO₂.",
      ALC, "Chez la levure, l'acide pyruvique perd un CO₂ puis devient éthanol",
      "دابا la levure. حتى هنا بلا dioxygène. l'acide pyruvique كيطلق C O deux، و من بعد كيولي éthanol. "
      "إذن l'éthanol مع C O deux: fermentation alcoolique. و ف le milieu A، l'acide lactique بلا C O deux: fermentation lactique.",
      [("éthanol + CO₂ : fermentation alcoolique", "fermentation alcoolique"), ("acide lactique sans CO₂ : fermentation lactique", "fermentation lactique")],
      [{"mot": "دابا la levure", "commande": "play_until", "parametres": {"moment": "mitochondrie_a_l_arret"}},
       {"mot": "كيطلق C O deux", "commande": "play_until", "parametres": {"moment": "co2_part"}},
       {"mot": "و من بعد كيولي éthanol", "commande": "play_until", "parametres": {"moment": "ethanol"}},
       {"mot": "fermentation alcoolique", "cible": "centre:0"},
       {"mot": "fermentation lactique", "cible": "centre:1"}]),
    diapo_sim("ex_s3", "Question 3 : les deux réactions globales", "Lactique : 2 acides lactiques + 2 ATP. Alcoolique : 2 éthanols + 2 CO₂ + 2 ATP.",
      LAC, "La réaction globale de chaque fermentation",
      "هادي la réaction globale ديال la fermentation lactique: glucose كيعطي deux acides lactiques، و deux A T P. "
      "دابا la levure: l'acide pyruvique كيولي éthanol. و هادي la réaction globale ديال la fermentation alcoolique: deux éthanols، deux C O deux، و deux A T P.",
      [(EQ_L, "deux acides lactiques"), (EQ_A, "deux éthanols")],
      [{"mot": "هادي la réaction globale ديال la fermentation lactique", "commande": "play_until", "parametres": {"moment": "reaction_globale"}},
       {"mot": "deux acides lactiques", "cible": "centre:0"},
       {"mot": "دابا la levure", "commande": "play_until", "parametres": {"moment": "ethanol"}},
       {"mot": "و هادي la réaction globale ديال la fermentation alcoolique", "commande": "play_until", "parametres": {"moment": "reaction_globale"}},
       {"mot": "deux éthanols", "cible": "centre:1"}]),
    diapo_sim("ex_s4", "Question 4 : un glucose, deux molécules", f"B : {A['eth_f']}/{A['cb']} = 2 ; A : {A['lac_f']}/{A['ca']} = 2.",
      GLY, "La glycolyse coupe le glucose en deux acides pyruviques",
      f"علاش deux؟ شوف la glycolyse: le glucose كيتقطع على جوج، و كيعطي deux acides pyruviques. كل acide pyruvique كيعطي éthanol واحد. "
      f"ف le milieu B، le glucose consommé: {dit(A['cb'])}، و l'éthanol: {dit(A['eth_f'])}. le rapport égale deux، بحال l'équation.",
      [("1 glucose → 2 acides pyruviques → 2 éthanols", "deux acides pyruviques"), (f"{A['eth_f']}/{A['cb']} = 2", "le rapport égale deux")],
      [{"mot": "شوف la glycolyse", "commande": "play_until", "parametres": {"moment": "glucose_dans_hyaloplasme"}},
       {"mot": "كيتقطع على جوج", "commande": "play_until", "parametres": {"moment": "coupure_en_deux", "duree_s": 2.6}},
       {"mot": "deux acides pyruviques", "commande": "play_until", "parametres": {"moment": "deux_acides_pyruviques"}},
       {"mot": "deux acides pyruviques", "cible": "centre:0"},
       {"mot": "le rapport égale deux", "cible": "centre:1"}]),
    diapo_sim("ex_s5", "Question 5 : ce qui est commun, ce qui diffère", "Communs : hyaloplasme, glycolyse, 2 ATP, résidu organique. Différence : l'accepteur final des H.",
      COMP, "Sans dioxygène : glycolyse, 2 ATP, dégradation incomplète",
      "بلا dioxygène، les deux fermentations كيبداو ب la glycolyse ف le hyaloplasme. كيعطيو غير deux A T P. و كيبقى résidu organique، فيه بزاف ديال l'énergie: dégradation incomplète. "
      "الفرق ف l'accepteur final ديال les hydrogènes: l'acide pyruvique ف la fermentation lactique، و l'éthanal ف la fermentation alcoolique.",
      [("communs : glycolyse, 2 ATP, résidu organique", "dégradation incomplète"), ("accepteur final : acide pyruvique / éthanal", "الفرق ف l'accepteur final")],
      [{"mot": "بلا dioxygène", "commande": "set_parameters", "parametres": {"o2": False}},
       {"mot": "كيبداو ب la glycolyse", "commande": "play_until", "parametres": {"moment": "glycolyse"}},
       {"mot": "كيعطيو غير deux A T P", "commande": "play_until", "parametres": {"moment": "deux_atp", "duree_s": 1.6}},
       {"mot": "و كيبقى résidu organique", "commande": "play_until", "parametres": {"moment": "residu", "duree_s": 1.6}},
       {"mot": "dégradation incomplète", "commande": "play_until", "parametres": {"moment": "incomplete"}},
       {"mot": "dégradation incomplète", "cible": "centre:0"},
       {"mot": "الفرق ف l'accepteur final", "cible": "centre:1"}]),
  ]}]},
  "facile": {"activities": [{"id": "facile", "title": "Plus facile, pour s'entraîner", "slides": [
    qcm_facile("fa_s1", "Plus facile : lire une courbe", "نتمرنو على قراءة la courbe.",
      f"Dans le milieu A, entre 0 et 10 h, la concentration de l'acide lactique…", [f"diminue de {A['lac_f']} à 0 mmol/L", f"augmente de 0 à {A['lac_f']} mmol/L", "reste constante"], 1, {
        "1": {"juste": rep("برافو! l'acide lactique كيزيد، حيت كيتكون.", "Juste : elle augmente de 0 à " + str(A['lac_f']) + " mmol/L : l'acide lactique est produit.")},
        "0": {"1": rep("قرا la courbe من اليسار ل اليمين: ف zéro heure، شحال؟ عاود اختار.", "Lis la courbe de gauche à droite : quelle valeur à 0 h ? Réessaie."),
              "2": rep("الجواب: كتزيد من zéro. l'acide lactique هو le produit.", "Réponse : elle augmente à partir de 0 ; l'acide lactique est le produit.")},
        "2": {"1": rep("لا، la courbe كتطلع. عاود اختار.", "Non, la courbe monte. Réessaie."),
              "2": rep("الجواب: كتزيد من zéro، حيت l'acide lactique كيتكون.", "Réponse : elle augmente, car l'acide lactique est formé.")}},
      "l'acide lactique ف le milieu A: كيزيد، كينقص، ولا ثابت؟"),
    assoc_facile("fa_s2", "Plus facile : le produit et la fermentation", "نربطو كل produit مع la fermentation ديالو.",
      "Relie chaque observation à ce qu'elle indique.", "Relie chaque observation à sa conclusion.",
      [("1", "Acide lactique, pas de CO₂, sans O₂"), ("2", "Éthanol et CO₂, sans O₂")],
      [("a", "Fermentation lactique"), ("b", "Fermentation alcoolique"), ("c", "Respiration")],
      {"1": "a", "2": "b"},
      {"1-a": (True, "Oui : acide lactique sans CO₂ = fermentation lactique.", "برافو: l'acide lactique بلا C O deux، fermentation lactique."),
       "1-b": (False, "La fermentation alcoolique donne de l'éthanol et du CO₂.", "لا، la fermentation alcoolique كتعطي l'éthanol."),
       "1-c": (False, "La respiration a besoin de dioxygène et ne donne pas d'acide lactique.", "لا، la respiration خاصها le dioxygène."),
       "2-a": (False, "La fermentation lactique ne dégage pas de CO₂.", "لا، la fermentation lactique ما كتعطيش C O deux."),
       "2-b": (True, "Oui : éthanol + CO₂ = fermentation alcoolique.", "برافو: l'éthanol مع C O deux، fermentation alcoolique."),
       "2-c": (False, "Sans O₂ et avec de l'éthanol : ce n'est pas la respiration.", "لا، بلا dioxygène ماشي la respiration.")},
      ("(1 ; a) (2 ; b) : le produit final dit la fermentation.", "le produit final كيقول لينا شمن fermentation.")),
    qcm_facile("fa_s3", "Plus facile : la bonne équation", "سؤال ساهل على l'équation.",
      "La réaction globale de la fermentation alcoolique est…", [EQ_L, EQ_A, "C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + 38 ATP"], 1, {
        "1": {"juste": rep("برافو! deux molécules d'éthanol، deux C O deux، و deux A T P.", "Juste : 2 éthanols, 2 CO₂ et 2 ATP.")},
        "0": {"1": rep("هادي ديال la fermentation lactique. la levure شنو كتعطي؟ عاود اختار.", "C'est la fermentation lactique. Que produit la levure ? Réessaie."),
              "2": rep("الجواب: deux molécules d'éthanol، deux C O deux، deux A T P.", "Réponse : C₆H₁₂O₆ + 2 ADP + 2 Pi → 2 CH₃-CH₂-OH + 2 CO₂ + 2 ATP.")},
        "2": {"1": rep("هادي la respiration، فيها le dioxygène. عاود اختار.", "C'est la respiration, avec O₂. Réessaie."),
              "2": rep("الجواب: deux molécules d'éthanol، deux C O deux، deux A T P، بلا dioxygène.", "Réponse : 2 éthanols + 2 CO₂ + 2 ATP, sans O₂.")}},
      "شمن واحدة هي la réaction globale ديال la fermentation alcoolique؟"),
    qcm_facile("fa_s4", "Plus facile : le glucose consommé", "سؤال ساهل على le calcul.",
      "Le glucose passe de 20 à 8 mmol/L. Le glucose consommé est…", ["8 mmol/L", "12 mmol/L", "28 mmol/L"], 1, {
        "1": {"juste": rep("برافو! vingt moins huit، douze.", "Juste : 20 − 8 = 12 mmol/L.")},
        "0": {"1": rep("هادا هو اللي بقى، ماشي اللي تستهلك. عاود اختار.", "C'est ce qui reste, pas ce qui a été consommé. Réessaie."),
              "2": rep("الجواب: vingt moins huit، douze millimoles par litre.", "Réponse : 20 − 8 = 12 mmol/L.")},
        "2": {"1": rep("لا، ما خاصناش نجمعو. حسب الفرق. عاود اختار.", "On n'additionne pas : on fait la différence. Réessaie."),
              "2": rep("الجواب: douze، le départ ناقص la fin.", "Réponse : 12 mmol/L (départ − fin).")}},
      "le glucose من vingt حتى ل huit: شحال تستهلك؟"),
    vf_facile("fa_s5", "Plus facile : comparer les deux fermentations", "سؤال ساهل: صحيح ولا خطأ.",
      "Fermentation lactique et fermentation alcoolique.", [
        ("Les deux fermentations commencent par la glycolyse dans le hyaloplasme.", True, "Vrai : glucose → 2 acides pyruviques, dans le hyaloplasme."),
        ("Les deux fermentations dégagent du CO₂.", False, "Faux : seule la fermentation alcoolique dégage du CO₂."),
        ("Les deux fermentations produisent 2 ATP par glucose.", True, "Vrai : seulement les 2 ATP de la glycolyse."),
        ("Dans la fermentation alcoolique, l'acide pyruvique reçoit directement les hydrogènes de NADH,H⁺.", False,
         "Faux : il est d'abord décarboxylé en éthanal ; c'est l'éthanal qui reçoit les hydrogènes.")]),
  ]}]},
  "similaire": {
    "id": "svt_ex_ch1_fermentations_2_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": ("Dans deux milieux privés de dioxygène contenant au départ 30 mmol/L de glucose, on place des bactéries lactiques (milieu A) et des levures (milieu B). "
                "On suit pendant 10 h la concentration du glucose et celle du produit formé (document 1), et on mesure à 10 h le CO₂ dégagé (document 2)."),
      "intro_dit": "نفس التمرين، ب des valeurs أخرى. le document un فيه les courbes، و le document deux فيه le C O deux.",
      "figures": figures(B, 40),
      "donnees": donnees(B),
      "questions": [
        QS("1", 1, T1, phrase(R1(B)), CLAV1, C1(B)),
        QS("2", 0.75, T2, phrase(R2(B)), CLAV2, C2(B)),
        QS("3", 1, T3, phrase(R3), CLAV3, C3),
        QS("4", 0.75, T4, valeur("rapport", 2, "", R4(B), 0.02), CLAV4, C4(B)),
        QS("5", 1, T5, phrase(R5), CLAV5, C5),
      ]}}
}
ecrire(EX)
