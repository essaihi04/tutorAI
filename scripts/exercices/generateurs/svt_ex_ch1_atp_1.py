# Exercice SVT ch. 1 (réactions responsables de la libération de l'énergie) — niveau facile, « comme le bac ».
# Compétence visée : svt_ch1_reactions_responsables_liberation_energie/C1 (utilisation et régénération de l'ATP), avec C4, C3, C8.
# Ce qu'il entraîne, un geste par question : écrire l'hydrolyse de l'ATP (30,5 kJ/mol) ; calculer combien de fois chaque ATP
# est régénéré par jour (petit stock, grosse consommation : « on admet que ») ; écrire la phosphorylation de l'ADP et dire
# d'où vient son énergie ; déduire d'un tableau de fractions les lieux de la phosphorylation de l'ADP (hyaloplasme : glycolyse ;
# matrice : cycle de Krebs ; membrane interne : ATP synthase) ; juger une proposition comme au national.
# Sources comparées (lecture seule, rien de copié) :
#   - carte_national.json, C1 : attendus 2026 R (lieu de la phosphorylation de l'ADP pendant la glycolyse ; lieux dans la
#     mitochondrie, cycle de Krebs et ATP synthase ; jugement des deux lieux d'une proposition) ; pièges 2026 R (« pas d'ATP
#     seulement dans la mitochondrie : la glycolyse aussi en donne ») et 2023 R (« l'hydrolyse casse l'ATP : ne pas la
#     choisir parce qu'elle contient ADP ») : repris dans les questions 3 et 5 et dans les clés ;
#   - national 2026 R et 2023 R, première partie (restitution : propositions à juger) : modèle de la question 5 ;
#   - cours (diapositive le_a1_monnaie : hydrolyse, phosphorylation, régénération permanente ; le_o1 : contraction, croissance,
#     multiplication) ; banque : aucun exercice principal sur C1 (svt_ex_ch2_voies_atp_1 traite les voies du muscle).
# Données construites à l'envers : ATP formés par fraction = 2 (glycolyse) + 2 (Krebs) + 34 (chaîne et ATP synthase) = 38.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _outils import rep, qcm_facile, vf_facile, assoc_facile, diapo_sim, correction, aide, phrase, valeur, ecrire
from _svt_bac import *

SIM = "/media/simulations/svt/reactions_responsables_liberation_energie-tableau/"
ATP = SIM + "atp.html"
MITO = SIM + "mitochondrie.html?depart=0"
GLY = SIM + "glycolyse.html?depart=0"

HYD = "ATP + H₂O → ADP + Pi + énergie (30,5 kJ par mole d'ATP)"
PHO = "ADP + Pi + énergie → ATP"


def jeu(qui, stock_g, jour_kg, facteur):
    n = jour_kg * 1000 / stock_g
    assert n == int(n)
    fr_ = {"hyaloplasme + glucose": 2 * facteur, "matrice isolée + acide pyruvique": 2 * facteur,
           "vésicules de membrane interne (avec sphères pédonculées) + NADH,H⁺ + O₂": 34 * facteur, "membrane externe + NADH,H⁺ + O₂": 0}
    assert sum(fr_.values()) == 38 * facteur
    return {"qui": qui, "stock": stock_g, "jour": jour_kg, "n": int(n), "fr": fr_, "f": facteur}


A = jeu("un adulte au repos", 50, 40, 1)
B = jeu("un sportif pendant une journée d'entraînement", 60, 75, 2)
assert (A["n"], B["n"]) == (800, 1250)


def doc1(d):
    return tableau("Document 1 : l'ATP dans l'organisme (valeurs admises)", "Masse d'ATP présente à un instant donné, et masse d'ATP hydrolysée en une journée.",
                   ["", "Valeur"],
                   [["ATP présent dans l'organisme", f"{fr(d['stock'])} g"],
                    ["ATP hydrolysé en une journée", f"{fr(d['jour'])} kg"]], [6.0, 3.0])


def doc2(d):
    return tableau("Document 2 : ATP formé par différentes fractions cellulaires (UA)",
                   "Chaque fraction reçoit de l'ADP, du Pi et la substance indiquée, en quantités qui correspondent à la dégradation d'une même quantité de glucose.",
                   ["Fraction et substance ajoutée", "ATP formé (UA)"],
                   [["hyaloplasme + glucose", fr(d["fr"]["hyaloplasme + glucose"])],
                    ["matrice isolée + acide pyruvique", fr(d["fr"]["matrice isolée + acide pyruvique"])],
                    [["vésicules de membrane interne", "(sphères pédonculées) + NADH,H⁺ + O₂"], fr(d["fr"]["vésicules de membrane interne (avec sphères pédonculées) + NADH,H⁺ + O₂"])],
                    ["membrane externe + NADH,H⁺ + O₂", "0"]], [7.0, 2.6])


def donnees(d):
    return [f"On admet que, chez {d['qui']}, l'organisme contient {fr(d['stock'])} g d'ATP à un instant donné",
            f"On admet que, chez {d['qui']}, {fr(d['jour'])} kg d'ATP sont hydrolysés en une journée (1 kg = 1000 g)",
            "Hydrolyse d'une mole d'ATP : 30,5 kJ libérés"] + \
           [f"ATP formé (UA) — {k} : {fr(v)}" for k, v in d["fr"].items()]


T1 = "Écrire la réaction d'hydrolyse de l'ATP et préciser l'énergie libérée par mole d'ATP."
def T2(d):
    return f"Calculer le nombre n de fois où, en moyenne, chaque molécule d'ATP est régénérée en une journée chez {d['qui']}."
T3 = "En vous basant sur le résultat de la question 2, montrer que l'ATP doit être régénéré en permanence ; écrire la réaction de cette régénération et préciser l'origine de son énergie."
T4 = "En exploitant le document 2, déterminer les lieux de la cellule où l'ADP est phosphorylé en ATP, en précisant l'étape qui se déroule dans chacun."
T5 = "Un élève affirme : « La cellule ne forme de l'ATP que dans la mitochondrie. » Juger cette affirmation en vous basant sur le document 2."


def R2(d):
    return f"{fr(d['jour'])} kg = {d['jour'] * 1000} g ; n = {d['jour'] * 1000}/{fr(d['stock'])} = {d['n']}"
def R3(d):
    return (f"Le stock d'ATP ({fr(d['stock'])} g) est très petit devant la consommation d'une journée ({fr(d['jour'])} kg) : chaque ATP est régénéré environ {d['n']} fois par jour, "
            f"donc l'ATP n'est pas mis en réserve, il est régénéré en permanence. Régénération (phosphorylation de l'ADP) : {PHO}. "
            "L'énergie vient de la dégradation de la matière organique (le glucose), par la respiration ou la fermentation.")
def R4(d):
    v = list(d["fr"].values())
    return (f"Hyaloplasme ({fr(v[0])} UA) : glycolyse ; matrice ({fr(v[1])} UA) : cycle de Krebs ; membrane interne avec ses sphères pédonculées ({fr(v[2])} UA) : "
            "chaîne respiratoire et ATP synthase (phosphorylation oxydative). La membrane externe ne forme pas d'ATP (0).")
def R5(d):
    v = list(d["fr"].values())
    return (f"L'affirmation est fausse : la fraction hyaloplasme, sans mitochondries, forme de l'ATP ({fr(v[0])} UA) grâce à la glycolyse. "
            f"La mitochondrie forme bien de l'ATP (matrice : {fr(v[1])} UA ; membrane interne : {fr(v[2])} UA), mais pas seulement elle.")

C1 = correction([("1 : ATP + H₂O → ADP + Pi + énergie", "A T P plus H deux O"), ("énergie libérée : 30,5 kJ par mole d'ATP", "trente virgule cinq")],
                "question un. A T P plus H deux O، كيعطيو A D P plus phosphate plus énergie: هادي l'hydrolyse. و كتحرر trente virgule cinq kilojoules par mole d'ATP.")
def C2(d):
    return correction([(f"2 : {fr(d['jour'])} kg = {d['jour'] * 1000} g", "par jour"), (f"n = {d['jour'] * 1000}/{fr(d['stock'])} = {d['n']}", f"n égale {dit(d['n'])}")],
                      f"question deux. {dit(d['jour'])} kilogrammes par jour، يعني {dit(d['jour'] * 1000)} grammes. n égale {dit(d['jour'] * 1000)} sur {dit(d['stock'])}. "
                      f"n égale {dit(d['n'])}: كل ATP كيتجدد {dit(d['n'])} fois ف النهار.")
def C3(d):
    return correction([(f"3 : stock très petit, chaque ATP régénéré {d['n']} fois par jour : régénération permanente", "كيتجدد ديما"),
                       (f"phosphorylation de l'ADP : {PHO}", "A D P plus phosphate"),
                       ("énergie : dégradation du glucose (respiration ou fermentation)", "la dégradation du glucose")],
                      f"question trois. le stock صغير بزاف، و كل ATP كيتجدد {dit(d['n'])} fois: إذن l'ATP ما كيتخزنش، كيتجدد ديما. "
                      "A D P plus phosphate plus énergie، كيعطيو A T P: هادي la phosphorylation. و l'énergie جاية من la dégradation du glucose، ب la respiration ولا la fermentation.")
def C4(d):
    v = list(d["fr"].values())
    return correction([(f"4 : hyaloplasme ({fr(v[0])} UA) : glycolyse", "le hyaloplasme"),
                       (f"matrice ({fr(v[1])} UA) : cycle de Krebs", "la matrice"),
                       (f"membrane interne ({fr(v[2])} UA) : chaîne respiratoire et ATP synthase", "la membrane interne"),
                       ("membrane externe : 0, pas de phosphorylation", "la membrane externe")],
                      f"question quatre. le hyaloplasme، {dit(v[0])}: la glycolyse. la matrice، {dit(v[1])}: le cycle de Krebs. "
                      f"la membrane interne، {dit(v[2])}: la chaîne respiratoire و l'ATP synthase. و la membrane externe، zéro: ما كتصاوب حتى ATP.")
def C5(d):
    v = list(d["fr"].values())
    return correction([("5 : affirmation fausse", "غالط"),
                       (f"hyaloplasme sans mitochondries : {fr(v[0])} UA d'ATP (glycolyse)", "حتى le hyaloplasme"),
                       ("la mitochondrie forme aussi de l'ATP, mais pas seulement elle", "ماشي غير هي")],
                      f"question cinq. هاد الكلام غالط. حتى le hyaloplasme، بلا mitochondries، صاوب {dit(v[0])} unités d'ATP، ب la glycolyse. "
                      "la mitochondrie كتصاوب l'ATP، ولكن ماشي غير هي.")

CLAV1 = clavier(["ATP", "H₂O", "ADP", "Pi", "énergie", "→", "+", "30,5 kJ", "par mole"], ["ADP + Pi + énergie → ATP", "38 kJ"])
def CLAV2(d):
    return clavier(["n =", "masse hydrolysée par jour", "masse présente", "/", "1 kg = 1000 g", "=", "fois par jour", "g"],
                   [f"{d['stock']}/{d['jour']}", f"{d['jour']}/{d['stock']}"])
CLAV3 = clavier(["stock très petit", "régénéré en permanence", "phosphorylation de l'ADP", "ADP + Pi + énergie", "→ ATP",
                 "dégradation du glucose", "respiration", "fermentation"], ["hydrolyse de l'ATP", "ATP mis en réserve"])
CLAV4 = clavier(["hyaloplasme", "glycolyse", "matrice", "cycle de Krebs", "membrane interne", "ATP synthase", "chaîne respiratoire", "UA"],
                ["membrane externe : Krebs", "matrice : glycolyse"])
CLAV5 = clavier(["affirmation fausse", "hyaloplasme", "sans mitochondries", "glycolyse", "forme de l'ATP", "aussi", "UA", "car"],
                ["affirmation juste", "seulement la matrice"])

EX = {
  "id": "svt_ex_ch1_atp_1", "type": "exercice", "version": 1, "status": "published",
  "matiere": "svt", "chapitre": "reactions_responsables_liberation_energie", "cours": "svt_ch1_reactions_responsables_liberation_energie",
  "titre": "L'ATP, une monnaie qui se recharge sans cesse : où et comment ?", "niveau": "facile", "duree_min": 20,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre).",
  "competences": ["Écrire l'hydrolyse et la phosphorylation de l'ATP", "Calculer un nombre de régénérations à partir de données",
                  "Déduire les lieux de formation de l'ATP dans la cellule", "Juger une proposition à partir d'un document"],
  "enonce": {
    "intro": (f"Toute cellule utilise l'énergie libérée par l'hydrolyse de l'ATP (contraction d'un muscle, croissance, multiplication des cellules). "
              f"Le document 1 donne des valeurs admises chez {A['qui']}. Pour savoir où l'ATP est formé, on sépare différentes fractions de cellules de foie et on mesure l'ATP "
              "que chacune forme à partir d'ADP et de Pi (document 2)."),
    "intro_dit": ("نقراو l'énoncé. كل cellule كتستعمل l'énergie ديال l'hydrolyse ديال l'ATP: le muscle باش يتقلص، و la croissance، و la multiplication. "
                  "le document un فيه des valeurs عند un adulte au repos. و باش نعرفو فين كيتصاوب l'ATP، فرقنا des fractions ديال la cellule، و قسنا l'ATP اللي كتصاوب كل وحدة: le document deux."),
    "figures": [doc1(A), doc2(A)],
    "donnees": donnees(A),
    "questions": [
      Q("1", 0.5, T1, "question un: كتب la réaction ديال l'hydrolyse ديال l'ATP، وعطي l'énergie اللي كتحرر par mole.", phrase(HYD), CLAV1,
        [aide("Hydrolyse : l'eau coupe la dernière liaison de l'ATP. Que reste-t-il ?", "l'hydrolyse: الماء كيقطع آخر liaison ديال l'ATP. شنو كيبقى؟"),
         aide("Il reste l'ADP et un phosphate, et de l'énergie est libérée : combien par mole ?", "كيبقى l'ADP و phosphate، و كتحرر l'énergie: شحال par mole؟")],
        C1, "ex_s1", "fa_s1"),
      Q("2", 0.5, T2(A), "question deux: حسب n، شحال من مرة كيتجدد كل ATP ف النهار.", valeur("n", A["n"], "fois par jour", R2(A), 0.01), CLAV2(A),
        [aide("Mets les deux masses dans la même unité (des grammes).", "حط الجوج masses ف نفس l'unité، les grammes."),
         aide("n = masse hydrolysée en une journée / masse présente à un instant.", "n égale la masse اللي كتستعمل ف النهار، على la masse اللي كاينة.")],
        C2(A), "ex_s2", "fa_s2"),
      Q("3", 0.75, T3, "question trois: استعمل la question deux، و بين بلي l'ATP خاصو يتجدد ديما. كتب la réaction، و قول منين جات l'énergie ديالها.",
        phrase(R3(A)), CLAV3,
        [aide("Le stock suffirait-il pour une journée ? Que doit faire la cellule avec l'ADP formé ?", "واش le stock يكفي نهار؟ شنو خاص la cellule دير ب l'ADP؟"),
         aide("C'est la réaction inverse de l'hydrolyse : elle consomme de l'énergie. Quelle molécule la cellule dégrade-t-elle pour la fournir ?",
              "هي العكس ديال l'hydrolyse، و كتستهلك l'énergie. شمن molécule كتستهلك la cellule باش تعطيها؟")],
        C3(A), "ex_s3", "fa_s3"),
      Q("4", 1, T4, "question quatre: استعمل le document deux، و حدد فين كيتصاوب l'ATP ف la cellule، و شنو l'étape اللي كتوقع ف كل بلاصة.",
        phrase(R4(A)), CLAV4,
        [aide("Repère les fractions qui forment de l'ATP (valeur différente de 0).", "شوف les fractions اللي كتصاوب l'ATP، اللي la valeur ديالها ماشي zéro."),
         aide("Pour chacune, quelle étape du cours s'y déroule : glycolyse, cycle de Krebs, chaîne respiratoire ?", "لكل وحدة: شمن étape كتوقع فيها؟ la glycolyse، le cycle de Krebs، ولا la chaîne respiratoire؟")],
        C4(A), "ex_s4", "fa_s4"),
      Q("5", 0.5, T5, "question five", phrase(R5(A)), CLAV5,
        [aide("Regarde la première ligne du document 2 : cette fraction contient-elle des mitochondries ?", "شوف la première ligne ف le document deux: واش فيها des mitochondries؟"),
         aide("Une seule ligne qui contredit l'affirmation suffit pour la juger.", "ligne وحدة اللي كتعارض هاد الفكرة كتكفي.")],
        C5(A), "ex_s5", "fa_s5"),
    ]},
  "explication": {"activities": [{"id": "explication", "title": "Explication animée", "slides": [
    diapo_sim("ex_s1", "Question 1 : l'hydrolyse de l'ATP", HYD, ATP, "L'ATP perd son dernier phosphate",
      "شوف l'ATP: une adénosine و trois phosphates. la dernière liaison كتتقطع، و le phosphate كيخرج. l'énergie اللي تحررات كتخدم: la fibre كتتقلص. "
      "كيبقى A D P plus phosphate. هادي l'hydrolyse ديال l'ATP، و كتعطي trente virgule cinq kilojoules par mole.",
      [("ATP + H₂O → ADP + Pi + énergie", "هادي l'hydrolyse"), ("30,5 kJ par mole", "trente virgule cinq kilojoules")],
      [{"mot": "شوف l'ATP", "commande": "play_until", "parametres": {"moment": "atp_entier"}},
       {"mot": "la dernière liaison كتتقطع", "commande": "play_until", "parametres": {"moment": "liaison_rompue"}},
       {"mot": "l'énergie اللي تحررات كتخدم", "commande": "play_until", "parametres": {"moment": "energie_liberee"}},
       {"mot": "كيبقى A D P plus phosphate", "commande": "play_until", "parametres": {"moment": "adp_pi"}},
       {"mot": "هادي l'hydrolyse", "commande": "play_until", "parametres": {"moment": "hydrolyse"}},
       {"mot": "هادي l'hydrolyse", "cible": "centre:0"},
       {"mot": "trente virgule cinq kilojoules", "commande": "play_until", "parametres": {"moment": "kj"}},
       {"mot": "trente virgule cinq kilojoules", "cible": "centre:1"}]),
    diapo_sim("ex_s2", "Question 2 : un petit stock, une grosse dépense", f"n = {A['jour'] * 1000}/{A['stock']} = {A['n']} fois par jour.", ATP, "Hydrolyse d'un côté, phosphorylation de l'autre",
      f"l'ATP كيتصرف من جهة، و كيتجدد من الجهة الأخرى: هادا cycle. ف التمرين: {dit(A['jour'] * 1000)} grammes ف النهار، و غير {dit(A['stock'])} grammes كاينين. "
      f"n égale {dit(A['n'])}. l'ATP ما كيتخزنش، كيتجدد ديما.",
      [(f"n = {A['jour'] * 1000}/{A['stock']} = {A['n']}", f"n égale {dit(A['n'])}"), ("l'ATP est régénéré en permanence", "كيتجدد ديما")],
      [{"mot": "l'ATP كيتصرف من جهة", "commande": "play_until", "parametres": {"moment": "cycle_hydrolyse"}},
       {"mot": "كيتجدد من الجهة الأخرى", "commande": "play_until", "parametres": {"moment": "cycle_phosphorylation"}},
       {"mot": f"n égale {dit(A['n'])}", "cible": "centre:0"},
       {"mot": "كيتجدد ديما", "commande": "play_until", "parametres": {"moment": "regenere"}},
       {"mot": "كيتجدد ديما", "cible": "centre:1"}]),
    diapo_sim("ex_s3", "Question 3 : recharger l'ATP", PHO, ATP, "L'énergie du glucose raccroche le phosphate",
      "دابا العكس. l'énergie ديال la dégradation du glucose كتجي. le phosphate كيرجع يتزاد: l'ATP تكون من جديد. A D P plus phosphate plus énergie، كيعطيو A T P: هادي la phosphorylation.",
      [("énergie : dégradation du glucose", "la dégradation du glucose كتجي"), ("ADP + Pi + énergie → ATP", "هادي la phosphorylation")],
      [{"mot": "دابا العكس", "commande": "play_until", "parametres": {"moment": "recharge"}},
       {"mot": "la dégradation du glucose كتجي", "cible": "centre:0"},
       {"mot": "le phosphate كيرجع يتشد", "commande": "play_until", "parametres": {"moment": "atp_reforme"}},
       {"mot": "هادي la phosphorylation", "commande": "play_until", "parametres": {"moment": "phosphorylation"}},
       {"mot": "هادي la phosphorylation", "cible": "centre:1"}]),
    diapo_sim("ex_s4", "Question 4 : trois lieux de phosphorylation", "Hyaloplasme : glycolyse ; matrice : Krebs ; membrane interne : ATP synthase.", MITO, "Les lieux de chaque étape",
      "شوف. la matrice: فيها le cycle de Krebs، و كيتصاوب ATP. la membrane interne: فيها la chaîne respiratoire و l'ATP synthase، و تما كيتصاوب أكثر ATP. "
      "و le hyaloplasme: فيه la glycolyse، و حتى هو كيصاوب l'ATP.",
      [("matrice : cycle de Krebs", "la matrice: فيها le cycle de Krebs"), ("membrane interne : ATP synthase", "l'ATP synthase"), ("hyaloplasme : glycolyse", "و le hyaloplasme")],
      [{"mot": "la matrice: فيها le cycle de Krebs", "commande": "play_until", "parametres": {"moment": "lieux_matrice"}},
       {"mot": "la matrice: فيها le cycle de Krebs", "cible": "centre:0"},
       {"mot": "la membrane interne: فيها", "commande": "play_until", "parametres": {"moment": "lieux_membrane"}},
       {"mot": "l'ATP synthase", "cible": "centre:1"},
       {"mot": "و le hyaloplasme", "commande": "play_until", "parametres": {"moment": "lieux_hyaloplasme"}},
       {"mot": "و le hyaloplasme", "cible": "centre:2"}]),
    diapo_sim("ex_s5", "Question 5 : pas seulement la mitochondrie", "La glycolyse, dans le hyaloplasme, forme aussi de l'ATP.", GLY, "La glycolyse forme de l'ATP hors de la mitochondrie",
      "شوف la glycolyse: كتوقع ف le hyaloplasme، بعيد على la mitochondrie. و كيتكونو quatre ATP، و le gain net deux ATP. إذن la cellule كتصاوب l'ATP حتى برا la mitochondrie: الفكرة ديال التلميذ غالطة.",
      [("hyaloplasme : ATP de la glycolyse", "كيتكونو quatre ATP"), ("affirmation fausse", "غالط")],
      [{"mot": "كتوقع ف le hyaloplasme", "commande": "play_until", "parametres": {"moment": "glycolyse_ici"}},
       {"mot": "كيتكونو quatre ATP", "commande": "play_until", "parametres": {"moment": "quatre_atp_formes"}},
       {"mot": "كيتكونو quatre ATP", "cible": "centre:0"},
       {"mot": "le gain net deux ATP", "commande": "play_until", "parametres": {"moment": "gain_net"}},
       {"mot": "غالط", "cible": "centre:1"}]),
  ]}]},
  "facile": {"activities": [{"id": "facile", "title": "Plus facile, pour s'entraîner", "slides": [
    qcm_facile("fa_s1", "Plus facile : l'hydrolyse", "سؤال ساهل على l'hydrolyse.", "L'hydrolyse de l'ATP s'écrit…",
      ["ADP + Pi + énergie → ATP", "ATP + H₂O → ADP + Pi + énergie", "ATP → ADP + énergie + CO₂"], 1, {
        "1": {"juste": rep("برافو! l'hydrolyse كتقطع l'ATP و كتحرر l'énergie.", "Juste : l'hydrolyse coupe l'ATP et libère de l'énergie.")},
        "0": {"1": rep("هادي العكس: la phosphorylation. فيها ADP ولكن كتصاوب l'ATP. عاود اختار.", "Ça, c'est l'inverse : la phosphorylation. Réessaie."),
              "2": rep("الجواب: A T P plus H deux O كيعطيو A D P plus phosphate plus énergie.", "Réponse : ATP + H₂O → ADP + Pi + énergie.")},
        "2": {"1": rep("لا، l'hydrolyse ما كتعطيش C O deux. عاود اختار.", "Non : pas de CO₂ dans l'hydrolyse. Réessaie."),
              "2": rep("الجواب: A T P plus H deux O كيعطيو A D P plus phosphate plus énergie.", "Réponse : ATP + H₂O → ADP + Pi + énergie.")}},
      "كيفاش كتكتب l'hydrolyse ديال l'ATP؟"),
    qcm_facile("fa_s2", "Plus facile : le calcul", "نتمرنو على نفس الحساب.", "Un stock de 20 g d'ATP et 10 kg hydrolysés par jour : chaque ATP est régénéré…",
      ["2 fois par jour", "500 fois par jour", "200 fois par jour"], 1, {
        "1": {"juste": rep("برافو! dix mille grammes sur vingt، cinq cents.", "Juste : 10 000/20 = 500.")},
        "0": {"1": rep("ما نسيتيش تحول les kilogrammes ل grammes؟ عاود اختار.", "As-tu converti les kilogrammes en grammes ? Réessaie."),
              "2": rep("الجواب: dix mille sur vingt، cinq cents fois.", "Réponse : 10 000/20 = 500 fois.")},
        "2": {"1": rep("قريب، ولكن عاود القسمة: dix mille sur vingt. عاود اختار.", "Presque : refais 10 000/20. Réessaie."),
              "2": rep("الجواب: cinq cents fois.", "Réponse : 500 fois.")}},
      "vingt grammes ديال l'ATP، و dix kilogrammes ف النهار: شحال من مرة؟"),
    vf_facile("fa_s3", "Plus facile : régénérer l'ATP", "سؤال ساهل: صحيح ولا خطأ.", "La régénération de l'ATP.", [
        ("La régénération de l'ATP est une phosphorylation de l'ADP.", True, "Vrai : ADP + Pi + énergie → ATP."),
        ("L'énergie de la régénération vient de la dégradation du glucose.", True, "Vrai : par la respiration ou la fermentation."),
        ("La cellule garde une grande réserve d'ATP.", False, "Faux : le stock est petit, l'ATP est régénéré en permanence."),
        ("La régénération de l'ATP libère de l'énergie.", False, "Faux : elle en consomme ; c'est l'hydrolyse qui en libère.")]),
    assoc_facile("fa_s4", "Plus facile : chaque lieu, son étape", "نربطو كل بلاصة مع l'étape ديالها.",
      "Relie chaque lieu à l'étape qui y forme de l'ATP.", "Relie chaque lieu à son étape.",
      [("1", "hyaloplasme"), ("2", "matrice"), ("3", "membrane interne")],
      [("a", "glycolyse"), ("b", "cycle de Krebs"), ("c", "chaîne respiratoire et ATP synthase")],
      {"1": "a", "2": "b", "3": "c"},
      {"1-a": (True, "Oui : la glycolyse se fait dans le hyaloplasme.", "برافو: la glycolyse ف le hyaloplasme."),
       "1-b": (False, "Le cycle de Krebs est dans la matrice.", "لا، le cycle de Krebs ف la matrice."),
       "1-c": (False, "La chaîne respiratoire est dans la membrane interne.", "لا، la chaîne respiratoire ف la membrane interne."),
       "2-a": (False, "La glycolyse ne se fait pas dans la matrice.", "لا، la glycolyse ماشي ف la matrice."),
       "2-b": (True, "Oui : le cycle de Krebs se fait dans la matrice.", "برافو: le cycle de Krebs ف la matrice."),
       "2-c": (False, "La chaîne respiratoire est dans la membrane interne.", "لا، هادي ف la membrane interne."),
       "3-a": (False, "La glycolyse est dans le hyaloplasme.", "لا، la glycolyse ف le hyaloplasme."),
       "3-b": (False, "Le cycle de Krebs est dans la matrice.", "لا، le cycle de Krebs ف la matrice."),
       "3-c": (True, "Oui : chaîne respiratoire et ATP synthase dans la membrane interne.", "برافو: la chaîne respiratoire و l'ATP synthase ف la membrane interne.")},
      ("(1 ; a) (2 ; b) (3 ; c).", "le hyaloplasme la glycolyse، la matrice le cycle de Krebs، و la membrane interne l'ATP synthase.")),
    qcm_facile("fa_s5", "Plus facile : juger", "سؤال ساهل باش تعرف واش الفكرة صحيحة.", "Une fraction SANS mitochondries forme de l'ATP. Donc…",
      ["l'ATP est formé seulement dans la mitochondrie", "l'ATP est aussi formé hors de la mitochondrie", "cette fraction ne fait rien"], 1, {
        "1": {"juste": rep("برافو! la glycolyse ف le hyaloplasme كتصاوب حتى هي l'ATP.", "Juste : la glycolyse forme de l'ATP dans le hyaloplasme.")},
        "0": {"1": rep("لا، هاد la fraction ما فيهاش mitochondries و كتصاوب l'ATP. عاود اختار.", "Non : cette fraction n'a pas de mitochondries et forme de l'ATP. Réessaie."),
              "2": rep("الجواب: l'ATP كيتصاوب حتى برا la mitochondrie.", "Réponse : l'ATP est aussi formé hors de la mitochondrie.")},
        "2": {"1": rep("لا، راه كتصاوب l'ATP. عاود اختار.", "Non : elle forme de l'ATP. Réessaie."),
              "2": rep("الجواب: l'ATP كيتصاوب حتى برا la mitochondrie.", "Réponse : l'ATP est aussi formé hors de la mitochondrie.")}},
      "fraction بلا mitochondries كتصاوب l'ATP. شنو نستنتجو؟"),
  ]}]},
  "similaire": {
    "id": "svt_ex_ch1_atp_1_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": (f"Toute cellule utilise l'énergie libérée par l'hydrolyse de l'ATP. Le document 1 donne des valeurs admises chez {B['qui']}. "
                "On sépare différentes fractions de cellules musculaires et on mesure l'ATP que chacune forme à partir d'ADP et de Pi (document 2)."),
      "intro_dit": "نفس التمرين، عند un sportif، ب valeurs أخرى.",
      "figures": [doc1(B), doc2(B)],
      "donnees": donnees(B),
      "questions": [
        QS("1", 0.5, T1, phrase(HYD), CLAV1, C1),
        QS("2", 0.5, T2(B), valeur("n", B["n"], "fois par jour", R2(B), 0.01), CLAV2(B), C2(B)),
        QS("3", 0.75, T3, phrase(R3(B)), CLAV3, C3(B)),
        QS("4", 1, T4, phrase(R4(B)), CLAV4, C4(B)),
        QS("5", 0.5, T5, phrase(R5(B)), CLAV5, C5(B)),
      ]}}
}
EX["enonce"]["questions"][4]["texte_dit"] = "question cinq: واحد التلميذ كيقول: la cellule ما كتصاوب l'ATP غير ف la mitochondrie. قول واش هاد الفكرة صحيحة ولا غالطة، و استعمل le document deux."
ecrire(EX)
