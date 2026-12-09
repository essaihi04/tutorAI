# Exercice SVT ch. 1 (réactions responsables de la libération de l'énergie) — niveau facile, « comme le bac ».
# Compétence visée : svt_ch1_reactions_responsables_liberation_energie/C3 (glycolyse : lieu, bilan, réaction globale), avec C4.
# Ce qu'il entraîne, un geste par question : déduire le lieu de la glycolyse d'un tableau de mesures (fraction hyaloplasme /
# fraction mitochondries) ; calculer un rapport (acide pyruvique formé / glucose consommé = 2) ; établir le bilan (2 ATP
# dépensés, 4 formés, gain net 2 ATP ; 2 NAD⁺ réduits en 2 NADH,H⁺) ; écrire la réaction globale ; restitution « vrai / faux »
# comme la première partie du national.
# Sources comparées (lecture seule, rien de copié) :
#   - carte_national.json, C3 : attendus 2026 R (suggestions matrice / espace intermembranaire / hyaloplasme / membrane interne :
#     l'étape qui s'y déroule) ; pièges 2026 R (« la matrice est le lieu du cycle de Krebs, pas de la glycolyse ») et 2024 N
#     (« 6 ATP n'est pas le bilan de la glycolyse ; NAD⁺ entre, NADH,H⁺ sort ») : repris dans la question 5 et les clés ;
#   - national 2026 R et 2024 N, première partie (restitution : propositions vrai / faux, suggestions) : modèle de la question 5 ;
#   - banque : svt_ex_ch1_mitochondries_1 (O₂ consommé par des mitochondries avec glucose / pyruvate) et svt_ex_ch1_glucose_marque_1
#     (¹⁴C) : situations différentes ; ici des fractions cellulaires et un tableau de quantités dans le temps.
# Données construites à l'envers : n glucose consommés → 2n acides pyruviques, 2n NADH,H⁺, 2n ATP (gain net), vérifiées ci-dessous.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _outils import rep, qcm_facile, vf_facile, assoc_facile, diapo_sim, correction, aide, phrase, valeur, ecrire
from _svt_bac import *

SIM = "/media/simulations/svt/reactions_responsables_liberation_energie-tableau/"
GLY = SIM + "glycolyse.html?depart=0"
MITO = SIM + "mitochondrie.html?depart=0"

EQ = "C₆H₁₂O₆ + 2 ADP + 2 Pi + 2 NAD⁺ → 2 CH₃-CO-COOH + 2 ATP + 2 NADH,H⁺"


def jeu(temps, glucose):
    """glucose (mmol/L) mesuré dans la fraction hyaloplasme aux instants `temps` → les autres lignes s'en déduisent."""
    g0 = glucose[0]
    cons = [round(g0 - g, 2) for g in glucose]
    d = {"t": temps, "glu": glucose, "pyr": [round(2 * c, 2) for c in cons], "nadh": [round(2 * c, 2) for c in cons],
         "atp": [round(2 * c, 2) for c in cons], "g0": g0}
    d["cons"] = cons[-1]; d["pyr_f"] = d["pyr"][-1]; d["r"] = d["pyr_f"] / d["cons"]
    assert abs(d["r"] - 2) < 1e-9 and all(a < b for a, b in zip(glucose, glucose[1:])) is False
    assert all(a > b for a, b in zip(glucose, glucose[1:])), "le glucose doit diminuer"
    return d


A = jeu([0, 10, 20, 30], [8, 6.5, 4.5, 3])
assert (A["cons"], A["pyr_f"], A["atp"][-1], A["nadh"][-1]) == (5, 10, 10, 10)
B = jeu([0, 15, 30, 45], [12, 9.5, 6.5, 4.5])
assert (B["cons"], B["pyr_f"], B["atp"][-1]) == (7.5, 15, 15)


def doc1(d):
    tt = [f"{t} min" for t in d["t"]]
    return tableau("Document 1 : quantités mesurées dans les deux fractions (mmol/L)",
                   "Les deux fractions reçoivent au départ du glucose, de l'ADP, du Pi et du NAD⁺, à l'abri du dioxygène.",
                   ["Fraction", "Mesure"] + tt,
                   [["hyaloplasme", "glucose"] + [fr(v) for v in d["glu"]],
                    ["hyaloplasme", "acide pyruvique"] + [fr(v) for v in d["pyr"]],
                    ["hyaloplasme", "ATP formé (net)"] + [fr(v) for v in d["atp"]],
                    ["hyaloplasme", "NADH,H⁺"] + [fr(v) for v in d["nadh"]],
                    ["mitochondries", "glucose"] + [fr(d["g0"])] * 4,
                    ["mitochondries", "acide pyruvique"] + ["0"] * 4],
                   [2.6, 3.0, 1.4, 1.4, 1.4, 1.4], hl=0.75)


def donnees(d):
    t = d["t"]
    return [f"Instants des mesures : {', '.join(str(x) for x in t)} min",
            "Fraction hyaloplasme (sans mitochondries), glucose (mmol/L) : " + " ; ".join(fr(v) for v in d["glu"]),
            "Fraction hyaloplasme, acide pyruvique (mmol/L) : " + " ; ".join(fr(v) for v in d["pyr"]),
            "Fraction hyaloplasme, ATP formé, gain net (mmol/L) : " + " ; ".join(fr(v) for v in d["atp"]),
            "Fraction hyaloplasme, NADH,H⁺ (mmol/L) : " + " ; ".join(fr(v) for v in d["nadh"]),
            "Fraction mitochondries : glucose " + fr(d["g0"]) + " mmol/L à tous les instants ; acide pyruvique 0",
            "On sait qu'au début de la glycolyse, la cellule dépense 2 ATP par molécule de glucose."]


T1 = "En exploitant le document 1, déduire le lieu de la glycolyse dans la cellule. Justifier."
def T2(d):
    return f"Calculer le rapport r entre la quantité d'acide pyruvique formée et la quantité de glucose consommée dans la fraction hyaloplasme entre 0 et {d['t'][-1]} min."
T3 = "En utilisant les données, établir le bilan de la glycolyse pour une molécule de glucose : ATP dépensés, ATP formés, gain net d'ATP, et NADH,H⁺ formés."
T4 = "Écrire la réaction globale de la glycolyse."
def T5(props):
    return "Écrire devant chaque lettre « Vrai » ou « Faux » : " + " ".join(f"{l}) {p}" for l, (p, _, _) in zip("abcd", props))

PROPS_A = [("La glycolyse se déroule dans la matrice de la mitochondrie.", False, "elle se déroule dans le hyaloplasme ; la matrice est le lieu du cycle de Krebs"),
           ("La glycolyse a besoin de dioxygène.", False, "elle a eu lieu ici à l'abri du dioxygène"),
           ("Au cours de la glycolyse, le NAD⁺ est réduit en NADH,H⁺.", True, "le NAD⁺ reçoit deux hydrogènes"),
           ("La glycolyse produit 6 ATP par molécule de glucose.", False, "le gain net est de 2 ATP")]
PROPS_B = [("La glycolyse se déroule dans le hyaloplasme.", True, "seule la fraction hyaloplasme dégrade le glucose"),
           ("Au cours de la glycolyse, le glucose est coupé en deux molécules d'acide pyruvique à 3 carbones.", True, "6 C → 2 × 3 C"),
           ("La glycolyse dégage du CO₂.", False, "aucun CO₂ dans la réaction globale ; les 6 carbones restent dans les 2 acides pyruviques"),
           ("Au cours de la glycolyse, le NADH,H⁺ est oxydé en NAD⁺.", False, "c'est le contraire : le NAD⁺ est réduit en NADH,H⁺")]


def R1(d):
    return (f"Dans la fraction hyaloplasme, le glucose diminue (de {fr(d['g0'])} à {fr(d['glu'][-1])} mmol/L) et l'acide pyruvique, l'ATP et le NADH,H⁺ apparaissent "
            f"(jusqu'à {fr(d['pyr_f'])} mmol/L) ; dans la fraction mitochondries, le glucose reste à {fr(d['g0'])} mmol/L et aucun acide pyruvique n'est formé. "
            "Donc la glycolyse se déroule dans le hyaloplasme (sans dioxygène).")
def R2(d):
    return f"glucose consommé = {fr(d['g0'])} − {fr(d['glu'][-1])} = {fr(d['cons'])} mmol/L ; r = {fr(d['pyr_f'])}/{fr(d['cons'])} = 2"
def R3(d):
    return (f"Pour {fr(d['cons'])} mmol/L de glucose consommé : {fr(d['atp'][-1])} mmol/L d'ATP (gain net) et {fr(d['nadh'][-1])} mmol/L de NADH,H⁺, soit 2 par glucose. "
            "Bilan pour une molécule de glucose : 2 ATP dépensés, 4 ATP formés, gain net 4 − 2 = 2 ATP ; 2 NAD⁺ réduits en 2 NADH,H⁺ ; 2 acides pyruviques.")
R4 = EQ
def R5(props):
    return " ; ".join(f"{l}) {'Vrai' if v else 'Faux'}" for l, (_, v, _) in zip("abcd", props)) + " (" + " ; ".join(f"{l} : {x}" for l, (_, v, x) in zip("abcd", props)) + ")"


def C1(d):
    return correction([
        (f"1 : hyaloplasme : glucose diminue ({fr(d['g0'])} → {fr(d['glu'][-1])} mmol/L), acide pyruvique, ATP et NADH,H⁺ apparaissent", "le glucose كينقص"),
        (f"mitochondries : glucose constant ({fr(d['g0'])} mmol/L), pas d'acide pyruvique", "le glucose ثابت"),
        ("donc la glycolyse se déroule dans le hyaloplasme", "la glycolyse كتوقع ف le hyaloplasme")],
        f"question un. ف la fraction hyaloplasme، le glucose كينقص، من {dit(fr(d['g0']))} حتى {dit(fr(d['glu'][-1]))} millimoles par litre، و l'acide pyruvique كيبان. "
        f"ف la fraction mitochondries، le glucose ثابت، و ما كاين حتى acide pyruvique. إذن la glycolyse كتوقع ف le hyaloplasme.")
def C2(d):
    return correction([
        (f"2 : glucose consommé = {fr(d['g0'])} − {fr(d['glu'][-1])} = {fr(d['cons'])} mmol/L", "le glucose consommé"),
        (f"r = {fr(d['pyr_f'])}/{fr(d['cons'])} = 2", "r égale deux")],
        f"question deux. le glucose consommé: {dit(fr(d['g0']))} moins {dit(fr(d['glu'][-1]))}، égale {dit(fr(d['cons']))}. "
        f"r égale {dit(fr(d['pyr_f']))} sur {dit(fr(d['cons']))}، donc r égale deux: كل glucose كيعطي deux acides pyruviques.")
def C3(d):
    return correction([
        (f"3 : {fr(d['atp'][-1])}/{fr(d['cons'])} = 2 ATP et {fr(d['nadh'][-1])}/{fr(d['cons'])} = 2 NADH,H⁺ par glucose", "deux par glucose"),
        ("2 ATP dépensés, 4 ATP formés : gain net 4 − 2 = 2 ATP", "gain net"),
        ("2 NAD⁺ réduits en 2 NADH,H⁺ ; 2 acides pyruviques", "deux NAD")],
        f"question trois. {dit(fr(d['atp'][-1]))} sur {dit(fr(d['cons']))}: deux par glucose، ل l'ATP و ل NADH,H plus. "
        "la cellule كتصرف deux ATP ف البداية، و كتصاوب quatre: le gain net هو quatre moins deux، deux ATP. و deux NAD plus كيوليو deux NADH,H plus.")
C4 = correction([
    ("4 : C₆H₁₂O₆ + 2 ADP + 2 Pi + 2 NAD⁺", "glucose plus deux A D P"),
    ("→ 2 CH₃-CO-COOH + 2 ATP + 2 NADH,H⁺", "deux acides pyruviques")],
    "question quatre. glucose plus deux A D P plus deux phosphates plus deux NAD plus، كيعطيو deux acides pyruviques، deux A T P، و deux NADH,H plus.")
def C5(props, dits):
    return correction([(f"5 : " + " ; ".join(f"{l}) {'Vrai' if v else 'Faux'}" for l, (_, v, _) in zip("abcd", props)), "question cinq")] +
                      [(f"{l} : {x}", m) for l, (_, _, x), m in zip("abcd", props, dits)],
                      "question cinq. " + " ".join(dits) )

DITS_A = ["a، faux: la matrice هي ديال le cycle de Krebs.", "b، faux: la glycolyse وقعات بلا dioxygène.",
          "c، vrai: NAD plus كياخد deux hydrogènes.", "d، faux: le gain net هو deux ATP، ماشي six."]
DITS_B = ["a، vrai: غير le hyaloplasme اللي حلل le glucose.", "b، vrai: six carbones كيوليو deux fois trois.",
          "c، faux: ما كاين حتى C O deux ف la glycolyse.", "d، faux: العكس، NAD plus هو اللي كيولي NADH,H plus."]

CLAV1 = clavier(["fraction hyaloplasme", "fraction mitochondries", "glucose diminue", "acide pyruvique apparaît", "reste constant",
                 "mmol/L", "donc", "la glycolyse se déroule dans"], ["matrice", "membrane interne", "crêtes"])
CLAV2 = clavier(["glucose consommé", "acide pyruvique formé", "r =", "/", "−", "mmol/L", "=", "rapport"], ["glucose restant", "r = 1/2"])
CLAV3 = clavier(["2 ATP dépensés", "4 ATP formés", "gain net", "4 − 2", "NAD⁺", "NADH,H⁺", "par glucose", "acide pyruvique"], ["6 ATP", "38 ATP", "FADH₂"])
CLAV4 = clavier(["C₆H₁₂O₆", "2 ADP", "2 Pi", "2 NAD⁺", "→", "2 CH₃-CO-COOH", "2 ATP", "2 NADH,H⁺", "+"], ["6 CO₂", "6 O₂", "CH₃-CHOH-COOH"])
CLAV5 = clavier(["Vrai", "Faux", "hyaloplasme", "matrice : cycle de Krebs", "sans dioxygène", "gain net 2 ATP", "NAD⁺ réduit", "car"], ["6 ATP", "avec O₂ seulement"])

EX = {
  "id": "svt_ex_ch1_glycolyse_1", "type": "exercice", "version": 1, "status": "published",
  "matiere": "svt", "chapitre": "reactions_responsables_liberation_energie", "cours": "svt_ch1_reactions_responsables_liberation_energie",
  "titre": "Hyaloplasme ou mitochondries : où se fait la glycolyse, et que rapporte-t-elle ?", "niveau": "facile", "duree_min": 20,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre).",
  "competences": ["Déduire le lieu de la glycolyse d'un tableau de mesures", "Calculer un rapport à partir de mesures",
                  "Établir le bilan de la glycolyse (ATP, NADH,H⁺)", "Écrire la réaction globale de la glycolyse"],
  "enonce": {
    "intro": ("On broie des cellules de foie puis, par centrifugation, on sépare deux fractions : le hyaloplasme (sans mitochondries) et les mitochondries. "
              "Chaque fraction est placée, à l'abri du dioxygène, dans un milieu contenant du glucose, de l'ADP, du phosphate (Pi) et du NAD⁺. "
              "Le document 1 donne les quantités mesurées au cours du temps."),
    "intro_dit": ("نقراو l'énoncé. طحنّا des cellules ديال le foie، و فرقنا جوج fractions: le hyaloplasme بلا mitochondries، و les mitochondries. "
                  "كل fraction حطيناها بلا dioxygène، ف milieu فيه le glucose، l'A D P، le phosphate، و NAD plus. le document un فيه les quantités اللي قسنا مع الوقت."),
    "figures": [doc1(A)],
    "donnees": donnees(A),
    "questions": [
      Q("1", 0.5, T1, "question un: استعمل le document un، واستنتج فين كتوقع la glycolyse ف la cellule، وبرر.", phrase(R1(A)), CLAV1,
        [aide("Compare les deux fractions : dans laquelle le glucose diminue-t-il ? Dans laquelle l'acide pyruvique apparaît-il ?",
              "قارن les deux fractions: فين le glucose كينقص؟ و فين l'acide pyruvique كيبان؟"),
         aide("La glycolyse transforme le glucose en acide pyruvique : la fraction où cela se passe est son lieu.",
              "la glycolyse كتحول le glucose ل acide pyruvique: la fraction اللي فيها هادشي هي البلاصة ديالها.")],
        C1(A), "ex_s1", "fa_s1"),
      Q("2", 0.5, T2(A), f"question deux: حسب le rapport r، بين l'acide pyruvique اللي تكون و le glucose اللي تستهلك ف la fraction hyaloplasme، من zéro حتى {dit(A['t'][-1])} minutes.",
        valeur("r", 2, "", R2(A), 0.02), CLAV2,
        [aide("Le glucose consommé, c'est la valeur du début moins la valeur de la fin.", "le glucose consommé هو la valeur ديال البداية ناقص la valeur ديال الأخير."),
         aide("Divise l'acide pyruvique formé à la fin par ce glucose consommé.", "قسم l'acide pyruvique ديال الأخير على le glucose consommé.")],
        C2(A), "ex_s2", "fa_s2"),
      Q("3", 0.75, T3, "question trois: استعمل les données، و دير le bilan ديال la glycolyse ل molécule de glucose: ATP اللي تصرفو، ATP اللي تكونو، le gain net، و NADH,H plus.",
        phrase(R3(A)), CLAV3,
        [aide("Ramène l'ATP et le NADH,H⁺ formés à un glucose : divise chacun par le glucose consommé.", "رجع l'ATP و NADH,H plus ل glucose واحد: قسم كل واحد على le glucose consommé."),
         aide("Le tableau donne le gain net ; les données disent combien d'ATP sont dépensés au début. Combien en a-t-on formé ?",
              "le tableau كيعطي le gain net، و les données كيقولو شحال تصرف ف البداية. إذن شحال تكون؟")],
        C3(A), "ex_s3", "fa_s3"),
      Q("4", 0.75, T4, "question quatre: كتب la réaction globale ديال la glycolyse.", phrase(R4), CLAV4,
        [aide("À gauche : le glucose et ce qu'il faut pour faire l'ATP et pour prendre les hydrogènes. À droite : les produits de la question 3.",
              "على اليسار: le glucose، و شنو خاص باش نصاوبو l'ATP، و باش ياخدو les hydrogènes. على اليمين: les produits ديال la question trois."),
         aide("Pour chaque ATP à droite : un ADP et un Pi à gauche ; pour chaque NADH,H⁺ à droite : un NAD⁺ à gauche.",
              "كل ATP على اليمين: ADP و Pi على اليسار. كل NADH,H plus على اليمين: NAD plus على اليسار.")],
        C4, "ex_s4", "fa_s4"),
      Q("5", 0.5, T5(PROPS_A), "question cinq: كتب قدام كل حرف vrai ولا faux.", phrase(R5(PROPS_A)), CLAV5,
        [aide("Relis tes réponses 1 et 3 : lieu, besoin de dioxygène ou non, nombre d'ATP.", "عاود قرا الأجوبة ديال la question un و trois: البلاصة، واش خاص dioxygène، و شحال من ATP."),
         aide("Le NAD⁺ reçoit des hydrogènes : est-il réduit ou oxydé ?", "NAD plus كياخد des hydrogènes: واش réduit ولا oxydé؟")],
        C5(PROPS_A, DITS_A), "ex_s5", "fa_s5"),
    ]},
  "explication": {"activities": [{"id": "explication", "title": "Explication animée", "slides": [
    diapo_sim("ex_s1", "Question 1 : la glycolyse, dans le hyaloplasme", "Le glucose est dégradé dans le hyaloplasme, sans mitochondrie et sans dioxygène.",
      GLY, "Le glucose dans le hyaloplasme, loin de la mitochondrie",
      "شوف، le glucose كاين ف le hyaloplasme، بعيد على la mitochondrie. la glycolyse كتبدا هنا، ف le hyaloplasme. و ما كتستعملش le dioxygène. "
      "ف التمرين، غير la fraction hyaloplasme اللي حللات le glucose، و la fraction mitochondries ما دارت والو.",
      [("glycolyse : hyaloplasme", "la glycolyse كتبدا هنا"), ("sans dioxygène", "ما كتستعملش le dioxygène")],
      [{"mot": "شوف، le glucose", "commande": "play_until", "parametres": {"moment": "glucose_dans_hyaloplasme"}},
       {"mot": "la glycolyse كتبدا هنا", "commande": "play_until", "parametres": {"moment": "glycolyse_ici"}},
       {"mot": "la glycolyse كتبدا هنا", "cible": "centre:0"},
       {"mot": "ما كتستعملش le dioxygène", "commande": "play_until", "parametres": {"moment": "sans_o2"}},
       {"mot": "ما كتستعملش le dioxygène", "cible": "centre:1"}]),
    diapo_sim("ex_s2", "Question 2 : un glucose, deux acides pyruviques", "6 carbones → 2 × 3 carbones : r = 2.",
      GLY, "Le glucose coupé en deux",
      f"le glucose، six carbones، كيتقطع على جوج: deux molécules ب trois carbones. و كل وحدة كتولي acide pyruvique. إذن كل glucose كيعطي deux acides pyruviques. "
      f"ف التمرين: {dit(fr(A['pyr_f']))} sur {dit(fr(A['cons']))}، r égale deux.",
      [("1 glucose → 2 acides pyruviques", "deux acides pyruviques"), (f"r = {fr(A['pyr_f'])}/{fr(A['cons'])} = 2", "r égale deux")],
      [{"mot": "le glucose، six carbones", "commande": "play_until", "parametres": {"moment": "coupure_en_deux"}},
       {"mot": "كتولي acide pyruvique", "commande": "play_until", "parametres": {"moment": "deux_acides_pyruviques"}},
       {"mot": "deux acides pyruviques", "cible": "centre:0"},
       {"mot": "r égale deux", "cible": "centre:1"}]),
    diapo_sim("ex_s3", "Question 3 : deux dépensés, quatre formés", "Gain net : 4 − 2 = 2 ATP ; 2 NADH,H⁺.",
      GLY, "Le compte des ATP et des NADH,H⁺",
      "ف البداية، la cellule كتصرف deux ATP باش تبدا la glycolyse. من بعد، deux NAD plus كياخدو les hydrogènes: deux NADH,H plus. "
      "و كيتكونو quatre ATP. deux تصرفو، quatre تكونو: le gain net، deux ATP.",
      [("2 ATP dépensés, 4 formés", "كيتكونو quatre ATP"), ("gain net 2 ATP ; 2 NADH,H⁺", "le gain net")],
      [{"mot": "كتصرف deux ATP", "commande": "play_until", "parametres": {"moment": "deux_atp_depenses"}},
       {"mot": "deux NAD plus كياخدو", "commande": "play_until", "parametres": {"moment": "taxis_charges"}},
       {"mot": "كيتكونو quatre ATP", "commande": "play_until", "parametres": {"moment": "quatre_atp_formes"}},
       {"mot": "كيتكونو quatre ATP", "cible": "centre:0"},
       {"mot": "le gain net", "commande": "play_until", "parametres": {"moment": "gain_net"}},
       {"mot": "le gain net", "cible": "centre:1"}]),
    diapo_sim("ex_s4", "Question 4 : la réaction globale", EQ,
      GLY, "La réaction globale de la glycolyse",
      "نكتبو la réaction. على اليمين، les produits: deux acides pyruviques، deux ATP، deux NADH,H plus. على اليسار، le glucose. "
      "باش يتصاوبو deux ATP، خاص deux A D P و deux phosphates. و باش يتصاوبو deux NADH,H plus، خاص deux NAD plus.",
      [("à droite : 2 CH₃-CO-COOH + 2 ATP + 2 NADH,H⁺", "les produits"), ("à gauche : C₆H₁₂O₆ + 2 ADP + 2 Pi + 2 NAD⁺", "خاص deux NAD plus")],
      [{"mot": "على اليمين، les produits", "commande": "play_until", "parametres": {"moment": "reaction_droite"}},
       {"mot": "les produits", "cible": "centre:0"},
       {"mot": "على اليسار، le glucose", "commande": "play_until", "parametres": {"moment": "reaction_glucose"}},
       {"mot": "خاص deux A D P", "commande": "play_until", "parametres": {"moment": "reaction_adp"}},
       {"mot": "خاص deux NAD plus", "commande": "play_until", "parametres": {"moment": "reaction_nad"}},
       {"mot": "خاص deux NAD plus", "cible": "centre:1"}]),
    diapo_sim("ex_s5", "Question 5 : chaque étape à sa place", "Hyaloplasme : glycolyse ; matrice : cycle de Krebs ; membrane interne : chaîne respiratoire.",
      MITO, "Les lieux des étapes, de la cellule à la mitochondrie",
      "شوف la mitochondrie. la matrice: فيها le cycle de Krebs، ماشي la glycolyse. la membrane interne: فيها la chaîne respiratoire. "
      "و le hyaloplasme: فيه la glycolyse. عقل حتى: la glycolyse بلا dioxygène، و le gain net ديالها deux ATP.",
      [("matrice : cycle de Krebs", "la matrice: فيها le cycle de Krebs"), ("hyaloplasme : glycolyse", "و le hyaloplasme")],
      [{"mot": "la matrice: فيها le cycle de Krebs", "commande": "play_until", "parametres": {"moment": "lieux_matrice"}},
       {"mot": "la matrice: فيها le cycle de Krebs", "cible": "centre:0"},
       {"mot": "la membrane interne: فيها", "commande": "play_until", "parametres": {"moment": "lieux_membrane"}},
       {"mot": "و le hyaloplasme", "commande": "play_until", "parametres": {"moment": "lieux_hyaloplasme"}},
       {"mot": "و le hyaloplasme", "cible": "centre:1"}]),
  ]}]},
  "facile": {"activities": [{"id": "facile", "title": "Plus facile, pour s'entraîner", "slides": [
    qcm_facile("fa_s1", "Plus facile : où le glucose disparaît-il ?", "سؤال ساهل على البلاصة ديال la glycolyse.",
      "Le glucose ne diminue que dans la fraction hyaloplasme. La glycolyse a donc lieu…", ["dans la matrice", "dans le hyaloplasme", "dans la membrane interne"], 1, {
        "1": {"juste": rep("برافو! la glycolyse ف le hyaloplasme.", "Juste : la glycolyse a lieu dans le hyaloplasme.")},
        "0": {"1": rep("لا، la matrice فيها le cycle de Krebs. فين نقص le glucose؟ عاود اختار.", "Non : la matrice est le lieu du cycle de Krebs. Où le glucose a-t-il diminué ? Réessaie."),
              "2": rep("الجواب: le hyaloplasme. la matrice ديال le cycle de Krebs.", "Réponse : le hyaloplasme ; la matrice est le lieu du cycle de Krebs.")},
        "2": {"1": rep("لا، la membrane interne فيها la chaîne respiratoire. عاود اختار.", "Non : la membrane interne porte la chaîne respiratoire. Réessaie."),
              "2": rep("الجواب: le hyaloplasme.", "Réponse : le hyaloplasme.")}},
      "le glucose نقص غير ف le hyaloplasme. فين كتوقع la glycolyse؟"),
    qcm_facile("fa_s2", "Plus facile : le rapport", "نتمرنو على le rapport.",
      "4 mmol de glucose consommés ont donné 8 mmol d'acide pyruvique. Le rapport acide pyruvique / glucose vaut…", ["1/2", "2", "4"], 1, {
        "1": {"juste": rep("برافو! huit sur quatre، deux.", "Juste : 8/4 = 2.")},
        "0": {"1": rep("قلبتي القسمة. l'acide pyruvique هو اللي فوق. عاود اختار.", "Tu as inversé : l'acide pyruvique est au numérateur. Réessaie."),
              "2": rep("الجواب: huit sur quatre، deux.", "Réponse : 8/4 = 2.")},
        "2": {"1": rep("لا، قسم huit على quatre. عاود اختار.", "Non : divise 8 par 4. Réessaie."),
              "2": rep("الجواب: deux.", "Réponse : 2.")}},
      "quatre glucose عطاو huit acides pyruviques. شحال le rapport؟"),
    qcm_facile("fa_s3", "Plus facile : le gain net", "سؤال ساهل على le gain net.",
      "La glycolyse dépense 2 ATP et en forme 4. Le gain net est de…", ["6 ATP", "4 ATP", "2 ATP"], 2, {
        "2": {"juste": rep("برافو! quatre moins deux، deux ATP.", "Juste : 4 − 2 = 2 ATP.")},
        "0": {"1": rep("لا، ما خاصناش نجمعو. اللي تصرف كينقص. عاود اختار.", "Non : on ne les additionne pas, ceux dépensés se retranchent. Réessaie."),
              "2": rep("الجواب: deux ATP.", "Réponse : 2 ATP.")},
        "1": {"1": rep("هادو اللي تكونو. نقص اللي تصرفو. عاود اختار.", "Ce sont les ATP formés : retire ceux dépensés. Réessaie."),
              "2": rep("الجواب: quatre moins deux، deux ATP.", "Réponse : 4 − 2 = 2 ATP.")}},
      "deux ATP تصرفو و quatre تكونو: شحال le gain net؟"),
    assoc_facile("fa_s4", "Plus facile : chaque terme à sa place", "نحطو كل حاجة ف البلاصة ديالها.",
      "Relie chaque molécule à son côté de la réaction de la glycolyse.", "À gauche (réactifs) ou à droite (produits) ?",
      [("1", "C₆H₁₂O₆"), ("2", "NAD⁺"), ("3", "CH₃-CO-COOH"), ("4", "NADH,H⁺")],
      [("a", "à gauche, réactif"), ("b", "à droite, produit")],
      {"1": "a", "2": "a", "3": "b", "4": "b"},
      {"1-a": (True, "Oui : le glucose est dégradé.", "برافو: le glucose كيتحلل."),
       "1-b": (False, "Le glucose est consommé : il est à gauche.", "لا، le glucose كيتستهلك."),
       "2-a": (True, "Oui : le NAD⁺ entre et reçoit des hydrogènes.", "برافو: NAD plus كيدخل."),
       "2-b": (False, "Le NAD⁺ entre ; c'est le NADH,H⁺ qui sort.", "لا، NAD plus كيدخل."),
       "3-a": (False, "L'acide pyruvique est formé : il est à droite.", "لا، l'acide pyruvique كيتكون."),
       "3-b": (True, "Oui : 2 acides pyruviques sont formés.", "برافو: deux acides pyruviques."),
       "4-a": (False, "Le NADH,H⁺ est formé : il est à droite.", "لا، NADH,H plus كيتكون."),
       "4-b": (True, "Oui : 2 NADH,H⁺ sont formés.", "برافو: deux NADH,H plus.")},
      ("Réactifs : glucose, ADP, Pi, NAD⁺ ; produits : acide pyruvique, ATP, NADH,H⁺.", "le glucose و NAD plus كيدخلو، l'acide pyruvique و NADH,H plus كيخرجو.")),
    vf_facile("fa_s5", "Plus facile : vrai ou faux", "سؤال ساهل: صحيح ولا خطأ.", "La glycolyse.", [
        ("La glycolyse se déroule dans le hyaloplasme.", True, "Vrai : c'est la fraction hyaloplasme qui dégrade le glucose."),
        ("La glycolyse se déroule dans la matrice.", False, "Faux : la matrice est le lieu du cycle de Krebs."),
        ("La glycolyse donne un gain net de 2 ATP par glucose.", True, "Vrai : 4 formés − 2 dépensés."),
        ("La glycolyse a besoin de dioxygène.", False, "Faux : elle se fait aussi sans dioxygène.")]),
  ]}]},
  "similaire": {
    "id": "svt_ex_ch1_glycolyse_1_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": ("On sépare, à partir de cellules musculaires, une fraction hyaloplasme (sans mitochondries) et une fraction mitochondries. Chaque fraction est placée, "
                "à l'abri du dioxygène, dans un milieu contenant du glucose, de l'ADP, du Pi et du NAD⁺. Le document 1 donne les quantités mesurées au cours du temps."),
      "intro_dit": "نفس التمرين، ب des cellules musculaires و valeurs أخرى. le document un فيه les quantités.",
      "figures": [doc1(B)],
      "donnees": donnees(B),
      "questions": [
        QS("1", 0.5, T1, phrase(R1(B)), CLAV1, C1(B)),
        QS("2", 0.5, T2(B), valeur("r", 2, "", R2(B), 0.02), CLAV2, C2(B)),
        QS("3", 0.75, T3, phrase(R3(B)), CLAV3, C3(B)),
        QS("4", 0.75, T4, phrase(R4), CLAV4, C4),
        QS("5", 0.5, T5(PROPS_B), phrase(R5(PROPS_B)), CLAV5, C5(PROPS_B, DITS_B)),
      ]}}
}
ecrire(EX)
