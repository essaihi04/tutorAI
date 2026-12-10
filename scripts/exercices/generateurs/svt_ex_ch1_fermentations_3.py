# Exercice SVT ch. 1 (réactions responsables de la libération de l'énergie) — niveau difficile (« Supérieur »), « comme le bac ».
# Compétence visée : svt_ch1_reactions_responsables_liberation_energie/C7 (comparer la fermentation lactique et la
# fermentation alcoolique), avec C9 (exploiter trois documents), C3 (glycolyse et NAD⁺), C8 (rendement).
# Ce qu'il entraîne : comparer deux courbes (pH, CO₂) puis déduire avec un tableau d'enzymes ; exploiter une expérience sur
# extraits (tubes) pour écrire les réactions qui transforment l'acide pyruvique, en vérifiant les H et le NAD⁺ des deux
# côtés (piège 2026 R) ; « montrer que » la fermentation régénère le NAD⁺ nécessaire à la glycolyse ; prévoir le
# comportement d'un mutant (raisonnement en chaîne) ; calculer le rendement et expliquer pourquoi il est le même.
# Sources comparées (lecture seule, rien de copié) :
#   - carte_national.json, C7 : formulations 2024 R (définir la fermentation lactique), 2023 N (relation voies métaboliques
#     – symptômes) ; pièges 2026 R (acide pyruvique intermédiaire ; acide lactique ≠ levure ; vérifier H et NAD⁺) ;
#     attendus 2026 R (suggestions sur les produits, l'intermédiaire, la réaction globale, le coenzyme A) ;
#   - nationaux 2026 R (restitution) et 2024 R exercice 1 (documents enchaînés, « vérifier l'hypothèse ») : modèles de forme ;
#   - cours : décarboxylation de l'acide pyruvique en éthanal, puis réduction de l'éthanal ; l'acide pyruvique accepteur
#     final dans la fermentation lactique ; décarboxylases et déshydrogénases citées comme enzymes ;
#   - banque : svt_ex_ch1_fermentations_1 (levures, respiration / fermentation), _fermentations_2 (deux fermentations
#     décrites et comparées) : ici on va plus loin (enzymes, extraits, NAD⁺, mutant).
# Données construites puis vérifiées ci-dessous (pH monotone, CO₂ croissant, tableau des tubes cohérent avec les enzymes).
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _outils import rep, qcm_facile, vf_facile, assoc_facile, diapo_sim, correction, aide, phrase, valeur, ecrire
from _svt_bac import *

SIM = "/media/simulations/svt/reactions_responsables_liberation_energie-tableau/"
LAC = SIM + "fermentations.html?vue=lactique&depart=0"
ALC = SIM + "fermentations.html?vue=alcoolique&depart=0"
COMP = SIM + "comparer.html"

T = [0, 2, 4, 6, 8, 10, 12]
ENZ = {"lactique": {"LDH": True, "PDC": False, "ADH": False}, "alcoolique": {"LDH": False, "PDC": True, "ADH": True}}
NOM_ENZ = {"LDH": "lactate déshydrogénase", "PDC": "pyruvate décarboxylase", "ADH": "alcool déshydrogénase"}


def tubes(enz_x, enz_y):
    """Ce que chaque tube produit, déduit des enzymes présentes (tube 1 : X + pyruvate + NADH ; 2 : Y + pyruvate + NADH ;
    3 : Y + pyruvate sans NADH)."""
    def prod(e, nadh):
        lact = e["LDH"] and nadh
        ethanal_forme = e["PDC"]
        ethanol = ethanal_forme and e["ADH"] and nadh
        return {"acide lactique": lact, "éthanal": ethanal_forme and not ethanol, "éthanol": ethanol,
                "CO₂": ethanal_forme, "NAD⁺ formé": lact or ethanol}
    return [prod(enz_x, True), prod(enz_y, True), prod(enz_y, False)]


def jeu(X, Y, phx, phy, co2y, mutant):
    assert all(a > b for a, b in zip(phx, phx[1:])) and phx[0] - phx[-1] >= 2
    assert all(a >= b for a, b in zip(phy, phy[1:])) and phy[0] - phy[-1] <= 0.3
    assert co2y[0] == 0 and all(a < b for a, b in zip(co2y, co2y[1:]))
    tb = tubes(ENZ["lactique"], ENZ["alcoolique"])
    assert tb[0] == {"acide lactique": True, "éthanal": False, "éthanol": False, "CO₂": False, "NAD⁺ formé": True}
    assert tb[1] == {"acide lactique": False, "éthanal": False, "éthanol": True, "CO₂": True, "NAD⁺ formé": True}
    assert tb[2] == {"acide lactique": False, "éthanal": True, "éthanol": False, "CO₂": True, "NAD⁺ formé": False}
    return {"X": X, "Y": Y, "phx": phx, "phy": phy, "co2y": co2y, "tubes": tb, "mutant": mutant}


A = jeu("X", "Y", [6.8, 6.4, 5.8, 5.2, 4.8, 4.6, 4.5], [6.8, 6.8, 6.7, 6.7, 6.6, 6.6, 6.6], [0, 6, 14, 22, 30, 36, 40], "PDC")
B = jeu("M", "N", [6.6, 6.1, 5.5, 5.0, 4.6, 4.4, 4.3], [6.6, 6.6, 6.6, 6.5, 6.5, 6.5, 6.5], [0, 4, 10, 17, 24, 29, 32], "ADH")
RDT = round(2 * 30.5 / 2860 * 100, 2)
assert RDT == 2.13


def figures(d):
    fph = courbes("Document 1, figure a : pH du milieu", f"Cultures de {d['X']} et de {d['Y']} sans dioxygène, glucose au départ.",
                  "t", "h", 13, T, "pH", "", 7.4, [4, 5, 6, 7],
                  [(list(zip(T, d["phx"])), "cyan", d["X"]), (list(zip(T, d["phy"])), "orange", d["Y"])], ymin=4)
    fco = courbes("Document 1, figure b : CO₂ dégagé", "CO₂ cumulé dégagé par chaque culture.",
                  "t", "h", 13, T, "CO₂", "mmol/L", 45, [0, 10, 20, 30, 40],
                  [(list(zip(T, [0] * len(T))), "cyan", d["X"]), (list(zip(T, d["co2y"])), "orange", d["Y"])])
    ez = tableau("Document 2 : enzymes présentes dans le hyaloplasme", "+ : enzyme présente ; − : enzyme absente.",
                 ["Enzyme", d["X"], d["Y"]],
                 [[NOM_ENZ[k], "+" if ENZ["lactique"][k] else "−", "+" if ENZ["alcoolique"][k] else "−"] for k in ("LDH", "PDC", "ADH")],
                 [4.8, 2.0, 2.0])
    lignes = [[p] + ["+" if t[p] else "−" for t in d["tubes"]] for p in ("acide lactique", "éthanal", "éthanol", "CO₂", "NAD⁺ formé")]
    tb = tableau("Document 3 : extraits cellulaires et acide pyruvique (30 min)", "+ : détecté ; − : non détecté.",
                 ["Produit", "Tube 1", "Tube 2", "Tube 3"], lignes, [3.4, 2.1, 2.1, 2.1])
    return [fph, fco, ez, tb]


def donnees(d):
    f = lambda v: " ; ".join(f"{t} h : {fr(x, 1)}" for t, x in zip(T, v))
    return [f"pH, culture {d['X']} : {f(d['phx'])}", f"pH, culture {d['Y']} : {f(d['phy'])}",
            f"CO₂ dégagé (mmol/L), culture {d['X']} : {f([0] * len(T))}", f"CO₂ dégagé (mmol/L), culture {d['Y']} : {f(d['co2y'])}",
            f"Enzymes : {d['X']} : lactate déshydrogénase ; {d['Y']} : pyruvate décarboxylase et alcool déshydrogénase",
            f"Tube 1 : extrait de {d['X']} + acide pyruvique + NADH,H⁺ ; tube 2 : extrait de {d['Y']} + acide pyruvique + NADH,H⁺ ; tube 3 : extrait de {d['Y']} + acide pyruvique, sans NADH,H⁺",
            "Une mole d'ATP : 30,5 kJ ; une mole de glucose : 2860 kJ"]


EQ_LDH = "CH₃-CO-COOH + NADH,H⁺ → CH₃-CHOH-COOH + NAD⁺"
EQ_PDC = "CH₃-CO-COOH → CH₃-CHO + CO₂"
EQ_ADH = "CH₃-CHO + NADH,H⁺ → CH₃-CH₂-OH + NAD⁺"
EQ_GLY = "C₆H₁₂O₆ + 2 ADP + 2 Pi + 2 NAD⁺ → 2 CH₃-CO-COOH + 2 ATP + 2 NADH,H⁺"


def R1(d):
    return (f"Le pH de la culture {d['X']} diminue de {fr(d['phx'][0], 1)} à {fr(d['phx'][-1], 1)}, alors que celui de {d['Y']} reste presque constant "
            f"(de {fr(d['phy'][0], 1)} à {fr(d['phy'][-1], 1)}). {d['X']} ne dégage pas de CO₂ (0 mmol/L), alors que le CO₂ dégagé par {d['Y']} augmente de 0 à {d['co2y'][-1]} mmol/L. "
            f"{d['X']} possède la lactate déshydrogénase : il produit un acide (acide lactique) sans CO₂ : fermentation lactique. "
            f"{d['Y']} possède la pyruvate décarboxylase et l'alcool déshydrogénase et dégage du CO₂ : fermentation alcoolique.")


def C1(d):
    return correction([
        (f"1 : pH : {d['X']} : {fr(d['phx'][0], 1)} → {fr(d['phx'][-1], 1)} (diminue) ; {d['Y']} : presque constant ({fr(d['phy'][0], 1)} → {fr(d['phy'][-1], 1)})", "le pH"),
        (f"CO₂ : {d['X']} : 0 ; {d['Y']} : de 0 à {d['co2y'][-1]} mmol/L", "C O deux"),
        (f"{d['X']} : lactate déshydrogénase, acide sans CO₂ → fermentation lactique", "fermentation lactique"),
        (f"{d['Y']} : pyruvate décarboxylase + alcool déshydrogénase, CO₂ → fermentation alcoolique", "fermentation alcoolique")],
        f"question un. le pH ديال {d['X']} كينقص من {dit(fr(d['phx'][0], 1))} حتى ل {dit(fr(d['phx'][-1], 1))}، و le pH ديال {d['Y']} كيبقى تقريبا ثابت. "
        f"{d['X']} ما كيطلق حتى C O deux، و {d['Y']} كيطلق من zéro حتى ل {dit(d['co2y'][-1])} millimoles par litre. "
        f"{d['X']} عندو la lactate déshydrogénase، كيعطي acide بلا C O deux: fermentation lactique. "
        f"{d['Y']} عندو la pyruvate décarboxylase و l'alcool déshydrogénase، و كيطلق C O deux: fermentation alcoolique.")


def R2(d):
    return (f"Chez {d['X']} (tube 1) : {EQ_LDH} ; l'acide pyruvique reçoit les hydrogènes de NADH,H⁺ (lactate déshydrogénase). "
            f"Chez {d['Y']} : la pyruvate décarboxylase décarboxyle l'acide pyruvique, même sans NADH,H⁺ (tube 3 : éthanal et CO₂) : {EQ_PDC} ; "
            f"puis l'alcool déshydrogénase réduit l'éthanal grâce à NADH,H⁺ (tube 2 : éthanol) : {EQ_ADH}. "
            "Dans les deux cas, NADH,H⁺ cède ses hydrogènes et redevient NAD⁺ (NAD⁺ formé dans les tubes 1 et 2, pas dans le tube 3).")


def C2(d):
    return correction([
        (f"2 : {d['X']} : {EQ_LDH}", "l'acide pyruvique كياخد"),
        (f"{d['Y']} : {EQ_PDC} (tube 3 : sans NADH,H⁺)", "كيطلق C O deux"),
        (f"{d['Y']} : {EQ_ADH} (tube 2)", "l'éthanal كياخد"),
        ("NADH,H⁺ cède ses H et redevient NAD⁺", "و كيرجع NAD plus")],
        f"question deux. عند {d['X']}، l'acide pyruvique كياخد les hydrogènes ديال NADH و كيولي acide lactique. "
        f"عند {d['Y']}، l'acide pyruvique اللول كيطلق C O deux و كيولي éthanal، حتى بلا NADH، شوف le tube trois. "
        "من بعد، l'éthanal كياخد les hydrogènes ديال NADH و كيولي éthanol، le tube deux. "
        "ف الجوج، NADH كيعطي les hydrogènes، و كيرجع NAD plus.")


R3 = (f"La glycolyse consomme du NAD⁺ : {EQ_GLY}. La cellule ne contient qu'une petite quantité de NAD⁺ ; sans dioxygène, la chaîne respiratoire "
      "ne peut pas réoxyder NADH,H⁺. Les réactions de fermentation réoxydent les 2 NADH,H⁺ formés par glucose en 2 NAD⁺ (acide pyruvique ou éthanal = accepteur final des hydrogènes). "
      "Le NAD⁺ ainsi régénéré permet à la glycolyse de continuer, donc à la cellule de produire 2 ATP par glucose.")
C3 = correction([
    (f"3 : {EQ_GLY}", "la glycolyse كتستهلك"),
    ("sans O₂ : NADH,H⁺ non réoxydé par la chaîne respiratoire ; NAD⁺ en petite quantité", "بلا dioxygène"),
    ("fermentation : 2 NADH,H⁺ → 2 NAD⁺ par glucose", "la fermentation كترجع"),
    ("→ la glycolyse continue → 2 ATP", "la glycolyse كتكمل")],
    "question trois. la glycolyse كتستهلك deux NAD plus، و كتعطي deux NADH. la cellule فيها شوية ديال NAD plus. "
    "بلا dioxygène، la chaîne respiratoire ما كتخدمش، و NADH ما كيرجعش NAD plus. "
    "la fermentation كترجع les deux NADH ل deux NAD plus. إذن la glycolyse كتكمل، و la cellule كتصاوب deux A T P.")


def R4(d):
    if d["mutant"] == "PDC":
        return (f"Sans pyruvate décarboxylase, le mutant de {d['Y']} ne peut pas décarboxyler l'acide pyruvique : pas d'éthanal, donc pas de CO₂ ni d'éthanol. "
                f"Il ne possède pas non plus de lactate déshydrogénase : NADH,H⁺ n'est pas réoxydé. Le NAD⁺ s'épuise, la glycolyse s'arrête, "
                "aucun ATP n'est plus produit : en absence de dioxygène, le mutant ne peut pas se multiplier.")
    return (f"Sans alcool déshydrogénase, le mutant de {d['Y']} décarboxyle encore l'acide pyruvique (un peu d'éthanal et de CO₂ au début), "
            "mais l'éthanal n'est pas réduit : pas d'éthanol, et NADH,H⁺ n'est pas réoxydé. Il ne possède pas de lactate déshydrogénase. Le NAD⁺ s'épuise, "
            "la glycolyse s'arrête et aucun ATP n'est plus produit : en absence de dioxygène, le mutant ne peut pas se multiplier.")


def C4(d):
    if d["mutant"] == "PDC":
        l1 = ("4 : pas de pyruvate décarboxylase : pas d'éthanal, ni CO₂, ni éthanol", "ما كاينش l'éthanal")
        p1 = "بلا la pyruvate décarboxylase، l'acide pyruvique ما كيطلقش C O deux، و ما كاينش l'éthanal، و لا l'éthanol."
    else:
        l1 = ("4 : pas d'alcool déshydrogénase : éthanal non réduit, pas d'éthanol", "ما كاينش l'éthanol")
        p1 = "بلا l'alcool déshydrogénase، شوية ديال l'éthanal و C O deux ف البداية، ولكن l'éthanal ما كيتحولش، و ما كاينش l'éthanol."
    return correction([l1,
        ("pas de lactate déshydrogénase : NADH,H⁺ non réoxydé → NAD⁺ épuisé", "NAD plus كيسالي"),
        ("→ glycolyse arrêtée → plus d'ATP → pas de multiplication sans O₂", "ما كاينش A T P")],
        f"question quatre. {p1} و ما عندوش la lactate déshydrogénase: NADH ما كيرجعش، و NAD plus كيسالي. "
        "la glycolyse كتحبس، و ما كاينش A T P: le mutant ما يقدرش يتكاثر بلا dioxygène.")


R5 = f"r = (2 × 30,5)/2860 × 100 = 61/2860 × 100 ≈ {fr(RDT)} %. Le rendement est le même pour les deux fermentations, car chacune ne produit que les 2 ATP de la glycolyse ; l'essentiel de l'énergie reste dans le produit final organique (acide lactique ou éthanol)."
C5 = correction([
    ("5 : énergie dans l'ATP : 2 × 30,5 = 61 kJ", "deux fois trente virgule cinq"),
    (f"r = 61/2860 × 100 ≈ {fr(RDT)} %", "r égale soixante et un"),
    ("même rendement : 2 ATP de la glycolyse ; énergie restée dans le résidu organique", "نفس le rendement")],
    "question cinq. l'énergie ف l'A T P: deux fois trente virgule cinq، égale soixante et un kilojoules. "
    f"r égale soixante et un sur deux mille huit cent soixante، fois cent، environ {dit(fr(RDT))} pour cent. "
    "نفس le rendement ف الجوج، حيت كل وحدة كتعطي غير deux A T P ديال la glycolyse، و l'énergie كتبقى ف l'acide lactique ولا l'éthanol.")

CLAV1 = clavier(["pH diminue de … à …", "reste presque constant", "CO₂ dégagé de 0 à …", "lactate déshydrogénase",
                 "pyruvate décarboxylase", "alcool déshydrogénase", "fermentation lactique", "fermentation alcoolique", "alors que", "donc"],
                ["respiration", "la levure produit l'acide lactique"])
CLAV2 = clavier(["CH₃-CO-COOH", "NADH,H⁺", "NAD⁺", "CH₃-CHOH-COOH", "CH₃-CHO (éthanal)", "CH₃-CH₂-OH", "CO₂", "→", "+", "décarboxylation"],
                ["CH₃-CO-COOH + NADH,H⁺ → CH₃-CH₂-OH", "NADH,H⁺ + NAD⁺", "O₂"])
CLAV3 = clavier(["C₆H₁₂O₆", "2 NAD⁺", "2 NADH,H⁺", "2 CH₃-CO-COOH", "2 ATP", "réoxydé", "NAD⁺ régénéré", "chaîne respiratoire", "sans dioxygène", "donc"],
                ["la glycolyse produit du NAD⁺", "38 ATP"])
CLAV4 = clavier(["pas de décarboxylation", "pas d'éthanol", "NADH,H⁺ non réoxydé", "NAD⁺ épuisé", "glycolyse arrêtée", "pas d'ATP",
                 "pas de lactate déshydrogénase", "→"], ["il fait la fermentation lactique", "il respire sans O₂"])
CLAV5 = clavier(["r = énergie ATP/énergie glucose", "× 100", "2 × 30,5", "2860", "%", "2 ATP", "glycolyse", "résidu organique", "car"],
                ["38 × 30,5", "2860/61"])

T1 = "En exploitant les documents 1 et 2, comparer l'évolution du pH et du CO₂ dégagé dans les deux cultures, puis déduire le type de fermentation réalisé par chaque micro-organisme."
T2 = "En exploitant le document 3, écrire les réactions qui transforment l'acide pyruvique chez chaque micro-organisme, en précisant le rôle de NADH,H⁺."
T3 = "Sachant que la glycolyse consomme du NAD⁺, montrer que les réactions de la question 2 sont indispensables à la poursuite de la glycolyse en absence de dioxygène."
T4 = lambda d: (f"On isole un mutant de {d['Y']} dépourvu {('d' + chr(39)) if NOM_ENZ[d['mutant']][0] in 'aeiou' else 'de '}{NOM_ENZ[d['mutant']]}. Prévoir, en le justifiant, ce que deviennent chez ce mutant, "
                "en absence de dioxygène, les produits de la fermentation, la glycolyse et la production d'ATP.")
T5 = "Calculer le rendement énergétique de la fermentation chez chaque micro-organisme, puis expliquer pourquoi il est le même."

sans_chiffre(C1(A)["parole"], C2(A)["parole"], C3["parole"], C4(A)["parole"], C4(B)["parole"], C5["parole"])

EX = {
  "id": "svt_ex_ch1_fermentations_3", "type": "exercice", "version": 1, "status": "published",
  "matiere": "svt", "chapitre": "reactions_responsables_liberation_energie", "cours": "svt_ch1_reactions_responsables_liberation_energie",
  "titre": "Deux micro-organismes sans dioxygène : enzymes, NAD⁺ et un mutant", "niveau": "difficile", "duree_min": 40,
  "origine": "Exercice original écrit pour Moalim (ni sujet du national, ni copie d'un livre).",
  "competences": ["Comparer des courbes puis déduire avec un tableau d'enzymes", "Écrire les réactions de transformation de l'acide pyruvique",
                  "Montrer le rôle des fermentations dans la régénération du NAD⁺", "Prévoir l'effet d'une mutation sur le métabolisme", "Calculer et expliquer un rendement"],
  "enonce": {
    "intro": ("On cultive deux micro-organismes, X et Y, dans un milieu contenant du glucose et privé de dioxygène. On suit le pH du milieu et le CO₂ dégagé "
              "(document 1). Le document 2 indique les enzymes présentes dans leur hyaloplasme. On prépare ensuite des extraits cellulaires (sans mitochondries) "
              "qu'on incube 30 min avec de l'acide pyruvique, avec ou sans NADH,H⁺ (document 3)."),
    "intro_dit": ("نقراو l'énoncé. عندنا deux micro-organismes، X و Y، ف milieu فيه le glucose، بلا dioxygène. تبعنا le pH و le C O deux ف le document un. "
                  "le document deux فيه les enzymes ديال كل واحد. و ف le document trois، حطينا des extraits مع l'acide pyruvique، مع ولا بلا NADH."),
    "figures": figures(A),
    "donnees": donnees(A),
    "questions": [
      Q("1", 1, T1, "question un: استعمل le document un و le document deux، قارن le pH و le C O deux ف les deux milieux، و استنتج نوع la fermentation ديال كل micro-organisme.",
        phrase(R1(A)), CLAV1,
        [aide("Lis les deux courbes de pH à 0 h et à 12 h, puis les deux courbes de CO₂. Laquelle change vraiment ?", "قرا les courbes ديال le pH ف zéro heure و ف douze heures، و من بعد le C O deux. شمن واحدة كتبدل بصح؟"),
         aide("Un acide sans CO₂ et la lactate déshydrogénase → quelle fermentation ? Du CO₂ avec une décarboxylase → quelle fermentation ?",
              "acide بلا C O deux مع la lactate déshydrogénase، شمن fermentation؟ و C O deux مع une décarboxylase، شمن fermentation؟")],
        C1(A), "ex_s1", "fa_s1"),
      Q("2", 1.25, T2, "question deux: استعمل le document trois، و كتب les réactions اللي كتحول l'acide pyruvique عند كل micro-organisme، و حدد الدور ديال NADH.",
        phrase(R2(A)), CLAV2,
        [aide("Compare les tubes 2 et 3 : que se forme-t-il encore sans NADH,H⁺ ? Cette étape n'a donc pas besoin des hydrogènes.",
              "قارن le tube deux و le tube trois: شنو كيتكون حتى بلا NADH؟ إذن هاد المرحلة ما محتاجاش les hydrogènes."),
         aide("Écris chaque réaction et compte les H des deux côtés : NADH,H⁺ apporte deux hydrogènes et redevient NAD⁺.",
              "كتب كل réaction، و حسب les hydrogènes ف الجوج جهات: NADH كيجيب deux hydrogènes، و كيرجع NAD plus.")],
        C2(A), "ex_s2", "fa_s2"),
      Q("3", 1, T3, "question trois: la glycolyse كتستهلك NAD plus. بين بلي les réactions ديال la question deux ضروريين باش la glycolyse تكمل بلا dioxygène.",
        phrase(R3), CLAV3,
        [aide("Écris la réaction globale de la glycolyse : que devient le NAD⁺ ? La cellule en a-t-elle une réserve illimitée ?",
              "كتب la réaction globale ديال la glycolyse: شنو كيوقع ل NAD plus؟ واش la cellule عندها بزاف منو؟"),
         aide("Sans O₂, qui peut retransformer NADH,H⁺ en NAD⁺ ? Que se passerait-il pour la glycolyse sinon ?",
              "بلا dioxygène، شكون يقدر يرجع NADH ل NAD plus؟ و إلا ما رجعش، شنو يوقع ل la glycolyse؟")],
        C3, "ex_s3", "fa_s3"),
      Q("4", 1, T4(A), "question quatre: عندنا mutant ديال Y، ما عندوش la pyruvate décarboxylase. توقع، و علل، شنو يوقع بلا dioxygène ل les produits، ل la glycolyse، و ل l'A T P.",
        phrase(R4(A)), CLAV4,
        [aide("Quelle étape manque chez ce mutant (question 2) ? Quels produits disparaissent ?", "شمن مرحلة ناقصة عند هاد le mutant؟ شمن produits ما كاينينش؟"),
         aide("Le mutant peut-il encore réoxyder NADH,H⁺ (regarde aussi le document 2) ? Enchaîne : NAD⁺ → glycolyse → ATP.",
              "واش le mutant باقي يقدر يرجع NADH ل NAD plus؟ شوف حتى le document deux. و ربط: NAD plus، la glycolyse، l'A T P.")],
        C4(A), "ex_s4", "fa_s4"),
      Q("5", 0.75, T5, "question cinq: حسب le rendement énergétique ديال la fermentation عند كل micro-organisme، و فسر علاش هو نفسو.",
        valeur("r", RDT, "%", R5, 0.02), CLAV5,
        [aide("Combien d'ATP une fermentation produit-elle par glucose ? Multiplie par l'énergie d'une mole d'ATP.",
              "شحال من A T P كتعطي la fermentation لكل glucose؟ ضرب ف l'énergie ديال mole d'A T P."),
         aide("Divise par l'énergie d'une mole de glucose (2860 kJ) puis multiplie par 100. Où reste le reste de l'énergie ?",
              "قسم على l'énergie ديال mole de glucose، و من بعد fois cent. فين كيبقى باقي l'énergie؟")],
        C5, "ex_s5", "fa_s5"),
    ]},
  "explication": {"activities": [{"id": "explication", "title": "Explication animée", "slides": [
    diapo_sim("ex_s1", "Question 1 : un acide sans CO₂, ou du CO₂", "X : pH ↓, pas de CO₂ → lactique. Y : CO₂ ↑, pH ≈ constant → alcoolique.",
      LAC, "Fermentation lactique puis fermentation alcoolique",
      "شوف، بلا dioxygène، la mitochondrie واقفة. ف la fermentation lactique، l'acide pyruvique كيولي acide lactique: هادا acide، و هو اللي كينقص le pH، بلا C O deux. "
      f"هادا هو X: le pH من {dit('6,8')} حتى ل {dit('4,5')}. دابا la levure: l'acide pyruvique كيطلق C O deux، و كيولي éthanol. هادا هو Y.",
      [("X : acide lactique → pH ↓, pas de CO₂", "هادا هو X"), ("Y : CO₂ + éthanol", "هادا هو Y")],
      [{"mot": "la mitochondrie واقفة", "commande": "play_until", "parametres": {"moment": "mitochondrie_a_l_arret"}},
       {"mot": "كيولي acide lactique", "commande": "play_until", "parametres": {"moment": "acide_lactique"}},
       {"mot": "هادا هو X", "cible": "centre:0"},
       {"mot": "دابا la levure", "commande": "play_until", "parametres": {"moment": "co2_part"}},
       {"mot": "و كيولي éthanol", "commande": "play_until", "parametres": {"moment": "ethanol"}},
       {"mot": "هادا هو Y", "cible": "centre:1"}]),
    diapo_sim("ex_s2", "Question 2 : décarboxylation, puis réduction", "Y : CH₃-CO-COOH → CH₃-CHO + CO₂ ; CH₃-CHO + NADH,H⁺ → CH₃-CH₂-OH + NAD⁺.",
      ALC, "Chez la levure : l'acide pyruvique perd un CO₂, puis l'éthanal reçoit les H",
      "عند la levure، اللول، l'acide pyruvique كيطلق C O deux: هادي la décarboxylation، و كتعطي l'éthanal، بلا NADH. "
      "من بعد، NADH كيعطي les hydrogènes ل l'éthanal، و كيولي éthanol، و NADH كيرجع NAD plus. "
      "دابا X: l'acide pyruvique كياخد مباشرة les hydrogènes، و كيولي acide lactique.",
      [(EQ_PDC, "هادي la décarboxylation"), (EQ_ADH, "و كيولي éthanol"), (EQ_LDH, "دابا X")],
      [{"mot": "كيطلق C O deux", "commande": "play_until", "parametres": {"moment": "co2_part"}},
       {"mot": "هادي la décarboxylation", "cible": "centre:0"},
       {"mot": "NADH كيعطي les hydrogènes", "commande": "play_until", "parametres": {"moment": "taxi_rend_2h"}},
       {"mot": "و كيولي éthanol", "commande": "play_until", "parametres": {"moment": "ethanol"}},
       {"mot": "و كيولي éthanol", "cible": "centre:1"},
       {"mot": "دابا X", "commande": "play_until", "parametres": {"moment": "acide_lactique"}},
       {"mot": "دابا X", "cible": "centre:2"}]),
    diapo_sim("ex_s3", "Question 3 : rendre le NAD⁺ à la glycolyse", "Glycolyse : 2 NAD⁺ → 2 NADH,H⁺ ; fermentation : 2 NADH,H⁺ → 2 NAD⁺.",
      LAC, "Le « taxi » NAD⁺ doit repartir vide vers la glycolyse",
      "la glycolyse كتعمر les taxis: NAD plus كيولي NADH. بلا dioxygène، la mitochondrie واقفة، و les taxis ما يقدروش يفرغو تما: كيخصو les taxis الخاويين. "
      "la fermentation كتفرغهم: NADH كيعطي les hydrogènes ل l'acide pyruvique. و le taxi كيرجع خاوي ل la glycolyse. إذن la glycolyse كتكمل، و كتعطي deux A T P.",
      [("sans O₂ : NAD⁺ manque", "كيخصو les taxis الخاويين"), ("fermentation : NAD⁺ régénéré", "و le taxi كيرجع خاوي"), ("glycolyse continue : 2 ATP", "إذن la glycolyse كتكمل")],
      [{"mot": "بلا dioxygène، la mitochondrie واقفة", "commande": "play_until", "parametres": {"moment": "mitochondrie_a_l_arret"}},
       {"mot": "كيخصو les taxis الخاويين", "commande": "play_until", "parametres": {"moment": "manque_taxis"}},
       {"mot": "كيخصو les taxis الخاويين", "cible": "centre:0"},
       {"mot": "NADH كيعطي les hydrogènes", "commande": "play_until", "parametres": {"moment": "taxi_rend_2h"}},
       {"mot": "و le taxi كيرجع خاوي", "commande": "play_until", "parametres": {"moment": "taxi_reparti_vide"}},
       {"mot": "و le taxi كيرجع خاوي", "cible": "centre:1"},
       {"mot": "إذن la glycolyse كتكمل", "commande": "play_until", "parametres": {"moment": "deux_atp"}},
       {"mot": "إذن la glycolyse كتكمل", "cible": "centre:2"}]),
    diapo_sim("ex_s4", "Question 4 : une enzyme en moins", "Pas de décarboxylation → NADH,H⁺ non réoxydé → glycolyse arrêtée → plus d'ATP.",
      ALC, "Chez le mutant, l'étape de décarboxylation ne se fait pas",
      "شوف la levure بلا dioxygène. كيخصها les taxis الخاويين. عادة، l'acide pyruvique كيطلق C O deux و كيولي éthanal. "
      "عند le mutant، هاد la décarboxylation ما كتوقعش: ما كاينش l'éthanal، و NADH ما عندو لمن يعطي les hydrogènes. "
      "NAD plus كيسالي، la glycolyse كتحبس، و ما كاينش A T P.",
      [("pas d'éthanal : NADH,H⁺ non réoxydé", "ما كاينش l'éthanal"), ("glycolyse arrêtée : pas d'ATP", "la glycolyse كتحبس")],
      [{"mot": "شوف la levure", "commande": "play_until", "parametres": {"moment": "mitochondrie_a_l_arret"}},
       {"mot": "كيخصها les taxis الخاويين", "commande": "play_until", "parametres": {"moment": "manque_taxis"}},
       {"mot": "كيطلق C O deux و كيولي éthanal", "commande": "play_until", "parametres": {"moment": "co2_part"}},
       {"mot": "ما كاينش l'éthanal", "cible": "centre:0"},
       {"mot": "la glycolyse كتحبس", "cible": "centre:1"}]),
    diapo_sim("ex_s5", "Question 5 : 2 ATP seulement", f"r = 61/2860 × 100 ≈ {fr(RDT)} % pour les deux.",
      COMP, "Sans dioxygène : 2 ATP et un résidu organique",
      f"بلا dioxygène، غير la glycolyse اللي كتعطي l'A T P: deux A T P. le rendement: deux fois trente virgule cinq، sur deux mille huit cent soixante، fois cent: {dit(fr(RDT))} pour cent. "
      "و l'énergie الباقية كتبقى ف le résidu organique: l'acide lactique ولا l'éthanol. هادا علاش le rendement نفسو ف الجوج.",
      [("2 ATP par glucose", "deux A T P"), (f"r ≈ {fr(RDT)} %", "pour cent"), ("énergie restée dans le résidu organique", "le résidu organique")],
      [{"mot": "بلا dioxygène", "commande": "set_parameters", "parametres": {"o2": False}},
       {"mot": "deux A T P", "commande": "play_until", "parametres": {"moment": "deux_atp", "duree_s": 1.6}},
       {"mot": "deux A T P", "cible": "centre:0"},
       {"mot": "le rendement", "commande": "play_until", "parametres": {"moment": "rendement"}},
       {"mot": "pour cent", "cible": "centre:1"},
       {"mot": "le résidu organique", "commande": "play_until", "parametres": {"moment": "residu", "duree_s": 1.6}},
       {"mot": "le résidu organique", "cible": "centre:2"}]),
  ]}]},
  "facile": {"activities": [{"id": "facile", "title": "Plus facile, pour s'entraîner", "slides": [
    assoc_facile("fa_s1", "Plus facile : l'enzyme et la fermentation", "نربطو كل enzyme مع la fermentation ديالها.",
      "Relie chaque enzyme à la fermentation où elle agit.", "Relie chaque enzyme à sa fermentation.",
      [("1", "Lactate déshydrogénase"), ("2", "Pyruvate décarboxylase")],
      [("a", "Fermentation lactique"), ("b", "Fermentation alcoolique"), ("c", "Glycolyse seulement")],
      {"1": "a", "2": "b"},
      {"1-a": (True, "Oui : elle donne l'acide lactique.", "برافو: كتعطي l'acide lactique."),
       "1-b": (False, "La levure n'a pas besoin d'elle : elle donne l'acide lactique.", "لا، هادي كتعطي l'acide lactique."),
       "1-c": (False, "Elle agit après la glycolyse, sur l'acide pyruvique.", "لا، كتخدم من بعد la glycolyse."),
       "2-a": (False, "La fermentation lactique ne dégage pas de CO₂.", "لا، la fermentation lactique ما كتعطيش C O deux."),
       "2-b": (True, "Oui : elle enlève un CO₂ à l'acide pyruvique (éthanal).", "برافو: كتحيد C O deux، و كتعطي l'éthanal."),
       "2-c": (False, "Elle agit sur l'acide pyruvique, après la glycolyse.", "لا، كتخدم من بعد la glycolyse.")},
      ("(1 ; a) (2 ; b).", "la lactate déshydrogénase ل la fermentation lactique، و la décarboxylase ل la fermentation alcoolique.")),
    qcm_facile("fa_s2", "Plus facile : une réaction équilibrée", "سؤال ساهل على les hydrogènes.",
      "Quelle réaction est juste ?", ["CH₃-CO-COOH + NADH,H⁺ → CH₃-CH₂-OH + NAD⁺", EQ_ADH, "CH₃-CHO + NAD⁺ → CH₃-CH₂-OH + NADH,H⁺"], 1, {
        "1": {"juste": rep("برافو! l'éthanal كياخد les hydrogènes ديال NADH و كيولي éthanol.", "Juste : l'éthanal reçoit les H de NADH,H⁺ et devient éthanol.")},
        "0": {"1": rep("شوف les carbones: l'acide pyruvique فيه trois، و l'éthanol فيه deux. فين مشى C O deux؟ عاود اختار.", "Compte les C : 3 à gauche, 2 à droite. Où est passé le CO₂ ? Réessaie."),
              "2": rep("الجواب: l'éthanal و NADH كيعطيو l'éthanol و NAD plus.", "Réponse : CH₃-CHO + NADH,H⁺ → CH₃-CH₂-OH + NAD⁺.")},
        "2": {"1": rep("لا، NAD plus ما عندو حتى hydrogène يعطيه. عاود اختار.", "NAD⁺ n'a pas d'hydrogènes à donner. Réessaie."),
              "2": rep("الجواب: NADH هو اللي كيعطي les hydrogènes، و كيرجع NAD plus.", "Réponse : c'est NADH,H⁺ qui cède ses H et redevient NAD⁺.")}},
      "شمن réaction صحيحة؟"),
    vf_facile("fa_s3", "Plus facile : NAD⁺ et glycolyse", "سؤال ساهل: صحيح ولا خطأ.",
      "La glycolyse et le NAD⁺.", [
        ("La glycolyse transforme du NAD⁺ en NADH,H⁺.", True, "Vrai : 2 NAD⁺ → 2 NADH,H⁺ par glucose."),
        ("Sans dioxygène, la chaîne respiratoire réoxyde NADH,H⁺.", False, "Faux : sans O₂, la chaîne respiratoire est à l'arrêt."),
        ("La fermentation régénère le NAD⁺.", True, "Vrai : NADH,H⁺ cède ses H à l'acide pyruvique ou à l'éthanal."),
        ("Sans NAD⁺, la glycolyse continue.", False, "Faux : elle s'arrête, faute de NAD⁺.")]),
    qcm_facile("fa_s4", "Plus facile : le mutant", "سؤال ساهل على le mutant.",
      "Une levure sans pyruvate décarboxylase, privée de dioxygène…", ["produit de l'éthanol plus vite", "ne régénère plus le NAD⁺ : sa glycolyse s'arrête", "fait la fermentation lactique"], 1, {
        "1": {"juste": rep("برافو! بلا l'éthanal، NADH ما كيرجعش، و la glycolyse كتحبس.", "Juste : sans éthanal, NADH,H⁺ n'est pas réoxydé et la glycolyse s'arrête.")},
        "0": {"1": rep("بلا l'éthanal، واش يقدر يتكون l'éthanol؟ عاود اختار.", "Sans éthanal, l'éthanol peut-il se former ? Réessaie."),
              "2": rep("الجواب: NAD plus ما كيرجعش، و la glycolyse كتحبس.", "Réponse : le NAD⁺ n'est plus régénéré, la glycolyse s'arrête.")},
        "2": {"1": rep("شوف le document deux: واش la levure عندها la lactate déshydrogénase؟ عاود اختار.", "Regarde le document 2 : la levure a-t-elle la lactate déshydrogénase ? Réessaie."),
              "2": rep("الجواب: la glycolyse كتحبس. la levure ما عندهاش la lactate déshydrogénase.", "Réponse : la glycolyse s'arrête ; la levure n'a pas de lactate déshydrogénase.")}},
      "levure بلا la pyruvate décarboxylase: شنو يوقع؟"),
    qcm_facile("fa_s5", "Plus facile : le rendement", "سؤال ساهل على le rendement.",
      "Le rendement d'une fermentation est…", ["(38 × 30,5)/2860 × 100 ≈ 40,5 %", "(2 × 30,5)/2860 × 100 ≈ 2,13 %", "2860/(2 × 30,5) ≈ 46,9"], 1, {
        "1": {"juste": rep("برافو! deux A T P، environ deux virgule treize pour cent.", "Juste : 2 ATP, environ 2,13 %.")},
        "0": {"1": rep("هادا ديال la respiration. la fermentation شحال كتعطي ديال A T P؟ عاود اختار.", "C'est la respiration. Combien d'ATP donne une fermentation ? Réessaie."),
              "2": rep("الجواب: deux fois trente virgule cinq، sur deux mille huit cent soixante، fois cent.", "Réponse : (2 × 30,5)/2860 × 100 ≈ 2,13 %.")},
        "2": {"1": rep("قلبتي la fraction. l'énergie ف l'A T P هي اللي لفوق. عاود اختار.", "Fraction inversée : l'énergie dans l'ATP est au numérateur. Réessaie."),
              "2": rep("الجواب: deux virgule treize pour cent.", "Réponse : 2,13 %.")}},
      "شحال le rendement ديال la fermentation؟"),
  ]}]},
  "similaire": {
    "id": "svt_ex_ch1_fermentations_3_b", "titre": "Même exercice, autres données",
    "enonce": {
      "intro": ("On cultive deux micro-organismes, M et N, dans un milieu contenant du glucose et privé de dioxygène. On suit le pH du milieu et le CO₂ dégagé "
                "(document 1). Le document 2 indique les enzymes présentes dans leur hyaloplasme. Des extraits cellulaires (sans mitochondries) sont incubés "
                "30 min avec de l'acide pyruvique, avec ou sans NADH,H⁺ (document 3)."),
      "intro_dit": "نفس التمرين، ب M و N، و des valeurs أخرى.",
      "figures": figures(B),
      "donnees": donnees(B),
      "questions": [
        QS("1", 1, T1, phrase(R1(B)), CLAV1, C1(B)),
        QS("2", 1.25, T2, phrase(R2(B)), CLAV2, C2(B)),
        QS("3", 1, T3, phrase(R3), CLAV3, C3),
        QS("4", 1, T4(B), phrase(R4(B)), CLAV4, C4(B)),
        QS("5", 0.75, T5, valeur("r", RDT, "%", R5, 0.02), CLAV5, C5),
      ]}}
}
ecrire(EX)
