"""Ce que le tuteur du mode libre DESSINE sur son tableau (11/12/2026) : la courbe d'une fonction, calculée par la
séance, ou un schéma du catalogue proposé pour la question. Jamais un dessin inventé."""
import json
import math

from app.services import dessin_du_tuteur as dd
from app.services import enchainement_cours as ec
from app.services import fiche_libre
from app.services.schema_catalog import SCHEMA_IDS


def _lignes(ui: str) -> list:
    return json.loads(ui[len("<ui>"):-len("</ui>")])["actions"][0]["payload"]["lines"]


# ── La courbe ────────────────────────────────────────────────────────────────────────────────────────────────

def test_une_parabole_est_tracee_avec_des_points_justes():
    g = dd.ligne_courbe(["courbe: f(x) = x² − 4x + 3 sur [−1 ; 5]"])
    assert g["type"] == "graph" and g["xRange"] == [-1.0, 5.0]
    pts = [p for c in g["curves"] for p in c["points"]]
    assert all(abs(p["y"] - (p["x"] ** 2 - 4 * p["x"] + 3)) < 0.02 for p in pts)
    assert g["yRange"][0] <= -1 and g["yRange"][1] >= 8          # le sommet (2 ; −1) et f(−1) = 8 sont dans le cadre


def test_la_multiplication_sous_entendue_et_les_ecritures_du_tableau():
    for ecrit, f in (("courbe: f(x) = 2x + 1", lambda x: 2 * x + 1),
                     ("courbe: g(x) = xe^(-x) sur [0 ; 6]", lambda x: x * math.exp(-x)),
                     ("courbe: $f(x) = \\dfrac{x}{2} + \\sqrt{x}$ sur [0 ; 8]", lambda x: x / 2 + math.sqrt(x)),
                     ("courbe: f(x) = 2 ln x − x sur [0 ; 8]", lambda x: 2 * math.log(x) - x),
                     ("courbe: y = |x − 2|", lambda x: abs(x - 2)),
                     ("courbe: h(x) = 0,5x³ sur [-2 ; 2]", lambda x: 0.5 * x ** 3)):
        g = dd.ligne_courbe([ecrit])
        assert g, ecrit
        pts = [p for c in g["curves"] for p in c["points"]]
        dans = [p for p in pts if g["yRange"][0] < p["y"] < g["yRange"][1]]
        assert dans and all(abs(p["y"] - f(p["x"])) < 0.02 for p in dans), ecrit


def test_ln_n_est_tracee_que_la_ou_elle_existe():
    g = dd.ligne_courbe(["courbe: f(x) = ln(x)"])
    assert g["xRange"][0] == 0.0
    assert all(p["x"] > 0 for c in g["curves"] for p in c["points"])


def test_une_asymptote_verticale_n_est_jamais_traversee():
    """05/12/2026 : une asymptote dessinée en pic. Ici 1/x donne DEUX morceaux, aucun trait ne passe par x = 0."""
    g = dd.ligne_courbe(["courbe: f(x) = 1/x sur [-4 ; 4]"])
    assert len(g["curves"]) == 2
    for c in g["curves"]:
        signes = {p["x"] > 0 for p in c["points"]}
        assert len(signes) == 1
    assert g["yRange"] == [-6.0, 6.0]


def test_la_variable_peut_etre_t():
    g = dd.ligne_courbe(["courbe: u_C(t) = 5(1 − e^(−t/2)) sur [0 ; 10]"])
    assert g["xLabel"] == "t" and g["yLabel"] == "u_C(t)"
    dernier = g["curves"][0]["points"][-1]
    assert abs(dernier["y"] - 5 * (1 - math.exp(-5))) < 0.01


def test_ce_qui_n_est_pas_sur_n_est_pas_trace():
    for ecrit in ("courbe: u(t) = E(1 − e^(−t/τ))",          # des lettres sans valeur
                  "courbe: f(x) = x + 100",                   # loin de l'origine : l'écran ne sait pas le cadrer
                  "courbe: N(t) = 1000 e^(−0,1t)",            # cadre trop grand
                  "courbe: f(x) = 3",                         # une constante
                  "courbe: f(x) = x sur [0 ; 500]",           # intervalle trop grand
                  "courbe: la fonction ln",
                  "courbe: f(x) = \\int_0^x t\\,dt"):
        assert dd.ligne_courbe([ecrit]) is None, ecrit


def test_deux_courbes_sur_le_meme_repere():
    g = dd.ligne_courbe(["courbe: f(x) = ln(x) sur [-3 ; 5]", "courbe: g(x) = e^x"])
    assert {c.get("label") for c in g["curves"]} >= {"f(x)", "g(x)"}
    assert {c["color"] for c in g["curves"]} == {"blue", "orange"}


def test_l_ecran_recoit_un_cadre_qu_il_sait_graduer():
    for ecrit in ("courbe: f(x) = e^x", "courbe: f(x) = x^3 - 3x sur [-3;3]", "courbe: f(x) = tan(x) sur [-pi ; pi]"):
        g = dd.ligne_courbe([ecrit])
        assert g["xRange"][0] <= 0 <= g["xRange"][1] and g["yRange"][0] <= 0 <= g["yRange"][1]
        assert g["xRange"][1] - g["xRange"][0] <= dd.LARGEUR_MAX
        assert g["yRange"][1] - g["yRange"][0] <= dd.HAUTEUR_MAX
        assert all(g["yRange"][0] - 1e-6 <= p["y"] <= g["yRange"][1] + 1e-6 for c in g["curves"] for p in c["points"])


# ── Le schéma ────────────────────────────────────────────────────────────────────────────────────────────────

def test_les_schemas_proposes_portent_les_mots_de_la_question():
    cas = (("فين كيكون l'acide prédominant على حساب pH و pKa", "pc", "phys_ch13_predominance"),
           ("كيفاش نحسب le module و l'argument ديال 1 + i√3", "maths", "math_ch6_croquis_module_argument"),
           ("كيفاش نوازن la demi-équation ديال MnO4- / Mn2+", "pc", "phys_ch9_demi_equation_4_gestes"),
           ("شرح ليا le cycle de Krebs", "svt", "svt_croquis_krebs|svt_cycle_krebs"),   # deux schémas justes de Krebs
           ("les trois régimes ديال RLC", "pc", "phys_ch8_rlc_croquis_trois_regimes"))
    for question, matiere, attendu in cas:
        ids = [s["id"] for s in dd.schemas_proposes(question, {"matiere": matiere, "deck_titre": ""})]
        assert ids and ids[0] in attendu.split("|"), (question, ids)
        assert set(ids) <= SCHEMA_IDS and len(ids) <= 3


def test_aucun_schema_quand_rien_ne_colle():
    for question, matiere in (("شنو الدور ديال le calcium", "svt"), ("علاش كتبان étincelle ملي كنحلو le circuit", "pc"),
                              ("ما فهمتش", "pc"), ("كيفاش نبين بلي une suite croissante و majorée est convergente", "maths")):
        assert dd.schemas_proposes(question, {"matiere": matiere, "deck_titre": ""}) == [], question


def test_un_schema_d_une_autre_matiere_n_est_pas_propose():
    assert dd.schemas_proposes("شرح ليا le cycle de Krebs", {"matiere": "maths", "deck_titre": ""}) == []


def test_seul_un_schema_propose_ce_tour_s_ouvre():
    permis = [{"id": "phys_ch13_predominance", "titre": "Domaines de prédominance"}]
    assert dd.ligne_schema("schema: phys_ch13_predominance", permis)["schema_id"] == "phys_ch13_predominance"
    assert dd.ligne_schema("Schéma : schema:phys_ch13_predominance.", permis)["schema_id"] == "phys_ch13_predominance"
    assert dd.ligne_schema("schema: svt_cycle_krebs", permis) is None          # existe, mais pas proposé ce tour
    assert dd.ligne_schema("schema: circuit_rc_invente", permis) is None
    assert dd.ligne_schema("schema: phys_ch13_predominance", []) is None


# ── Dans le tableau du tuteur ────────────────────────────────────────────────────────────────────────────────

def test_le_tableau_pose_le_schema_sous_le_titre_et_garde_trois_lignes():
    permis = [{"id": "phys_ch13_predominance", "titre": "x"}]
    ui = ec.tableau_en_ui("<tableau>\nDomaines de prédominance\n1. pH < pKa : l'acide AH prédomine\n"
                          "schema: phys_ch13_predominance\n2. pH > pKa : la base A⁻ prédomine\n"
                          "3. pH = pKa : [AH] = [A⁻]\nune ligne de trop\n</tableau>", permis)
    lignes = _lignes(ui)
    assert [l["type"] for l in lignes] == ["title", "schema", "step", "step", "box"]
    assert lignes[1]["schema_id"] == "phys_ch13_predominance"


def test_un_schema_invente_n_ouvre_rien_et_n_est_pas_ecrit():
    ui = ec.tableau_en_ui("<tableau>\nLe circuit RC\nschema: circuit_rc_serie\n1. u_R + u_C = E\n2. τ = R·C\n</tableau>", [])
    lignes = _lignes(ui)
    assert [l["type"] for l in lignes] == ["title", "step", "box"]
    assert "schema" not in ui.lower().replace("show_board", "")


def test_le_tableau_trace_la_courbe_demandee():
    ui = ec.tableau_en_ui("<tableau>\nCourbe de ln\ncourbe: f(x) = ln(x) sur [0 ; 6]\n1. Définie sur ]0 ; +∞[\n"
                          "2. $\\ln 1 = 0$\n</tableau>")
    lignes = _lignes(ui)
    assert [l["type"] for l in lignes] == ["title", "graph", "step", "box"]
    assert lignes[1]["curves"] and "fn" not in lignes[1]["curves"][0]      # des points calculés, pas une formule à évaluer


def test_une_courbe_qu_on_ne_sait_pas_tracer_laisse_le_tableau_ecrit():
    ui = ec.tableau_en_ui("<tableau>\nCharge du condensateur\ncourbe: u_C(t) = E(1 − e^(−t/τ))\n"
                          "1. $u_C(t) = E(1 - e^{-t/\\tau})$\n2. τ = R·C\n</tableau>")
    assert [l["type"] for l in _lignes(ui)] == ["title", "step", "box"]


def test_un_seul_dessin_par_tableau_le_schema_d_abord():
    permis = [{"id": "math_ch5_ln_croquis_courbe_reference", "titre": "x"}]
    ui = ec.tableau_en_ui("<tableau>\nCourbe de ln\ncourbe: f(x) = ln(x)\nschema: math_ch5_ln_croquis_courbe_reference\n"
                          "1. ln 1 = 0\n</tableau>", permis)
    assert [l["type"] for l in _lignes(ui)] == ["title", "schema", "step"]


def test_le_dessin_passe_la_craie_courte_et_devient_une_etape_de_l_ecran():
    from app.services.craie_courte import raccourcir_lignes
    ui = ec.tableau_en_ui("<tableau>\nCourbe de ln\ncourbe: f(x) = ln(x)\n1. ln 1 = 0\n2. ln e = 1\n</tableau>")
    lignes, _ = raccourcir_lignes(_lignes(ui))
    assert [l["type"] for l in lignes] == ["title", "graph", "step", "box"]


def test_la_consigne_ne_nomme_que_les_schemas_proposes():
    c = ec.consigne_tableau(schemas=[{"id": "phys_ch13_predominance", "titre": "Domaines de prédominance"}])
    assert "phys_ch13_predominance" in c and "courbe:" in c
    sans = ec.consigne_tableau()
    assert "aucun schéma prêt" in sans and "phys_" not in sans


def test_demander_la_courbe_d_une_fonction_ouvre_le_tableau_du_tuteur():
    assert ec.a_ecrire("رسم ليا la courbe ديال f(x) = x² − 4x + 3")
    assert ec.a_ecrire("trace la courbe de ln x")
    assert not ec.a_ecrire("شنو هي la courbe d'Aston")


# ── Les petits restes du rejeu ───────────────────────────────────────────────────────────────────────────────

def test_module_et_argument_d_un_nombre_n_ouvre_plus_la_diapositive_du_produit():
    q = "كيفاش نحسب le module و l'argument ديال 1 + i√3"
    comp = fiche_libre.trouver(q)
    d = ec.pour_la_demande(comp, q)
    assert d and d["deck_id"] == "math_ch6_nombres_complexes"
    assert "produit" not in d["titre"].lower()
    assert "argument" in d["titre"].lower() or "module" in d["titre"].lower()


def test_une_ligne_trop_longue_est_coupee_a_une_idee_entiere():
    assert ec._ligne_entiere("4. Les sites de l'actine se libèrent : la myosine peut se fixer sur l'actine") == \
        "4. Les sites de l'actine se libèrent"
    court = "1. Ouverture du circuit : i passe brusquement à zéro"
    assert ec._ligne_entiere(court) == court


# ── Vu à l'écran (724×350 et 1366×768, 12/12/2026) ───────────────────────────────────────────────────────────

def test_une_division_que_l_ecran_casserait_reste_ecrite_en_clair():
    """« τ = x_f / x_max = 10^(−pH) / C » s'affichait en LaTeX brut, en rouge : l'écran en faisait une fraction."""
    assert "∕ C" in ec._sans_piege_d_ecran("3. τ = x_f / x_max = 10^(−pH) / C")
    for sure in ("v = d / Δt", "τ = x_f / x_max", "K_A = [A⁻]·[H₃O⁺] / [AH]", "$\\tau = \\dfrac{x_f}{x_{max}}$"):
        assert ec._sans_piege_d_ecran(sure) == sure


def test_a_cote_d_un_dessin_une_longue_formule_n_est_pas_ecrite():
    """La colonne écrite est étroite à côté d'un dessin : « lim 1/x = +∞ » était coupé après le « + »."""
    ui = ec.tableau_en_ui("<tableau>\nCourbe de 1/x\ncourbe: f(x) = 1/x sur [-4 ; 4]\n"
                          "1. $\\lim_{x \\to 0^+} \\dfrac{1}{x} = +\\infty$\n2. Asymptote verticale : x = 0\n"
                          "3. $\\ln 1 = 0$\n</tableau>")
    lignes = _lignes(ui)
    assert [l["type"] for l in lignes] == ["title", "graph", "step", "box"]
    assert not any("lim" in l.get("content", "") for l in lignes)
    # sans dessin, la même formule a toute la largeur : elle est écrite
    seul = _lignes(ec.tableau_en_ui("<tableau>\nLimite en 0\n1. $\\lim_{x \\to 0^+} \\dfrac{1}{x} = +\\infty$\n"
                                    "2. Asymptote verticale : x = 0\n</tableau>"))
    assert any("lim" in l["content"] for l in seul)


# ── Vu au rejeu avec le vrai modèle (12/12/2026) ─────────────────────────────────────────────────────────────

def test_la_ligne_de_dessin_ecrite_hors_du_tableau_ou_entre_chevrons_est_tracee():
    """Le modèle a écrit « <courbe: …> » après </tableau>, puis « <montrer>courbe: …</montrer> » : la ligne brute
    s'affichait dans le cadre vert du résultat."""
    for brut in ("<tableau>\nCourbe de ln x\n1. Domaine : x > 0\n2. ln 1 = 0\n</tableau>\n\n<courbe: f(x) = ln(x) sur [0 ; 6]>",
                 "<tableau>\nCourbe de ln x\n1. Domaine : x > 0\n2. ln 1 = 0\n</tableau>\n"
                 "<montrer>courbe: f(x) = ln(x) sur [0 ; 6]</montrer>",
                 "<tableau>\nCourbe de ln x\n`courbe: f(x) = ln(x) sur [0 ; 6]`\n1. Domaine : x > 0\n2. ln 1 = 0\n</tableau>"):
        lignes = _lignes(ec.tableau_en_ui(brut))
        assert [l["type"] for l in lignes] == ["title", "graph", "step", "box"], brut
        assert not any("courbe:" in str(l.get("content", "")).lower() for l in lignes if l["type"] != "graph")


def test_demander_de_tracer_une_courbe_est_une_question():
    assert fiche_libre.nouvelle_question("رسم ليا la courbe ديال f(x) = x² − 4x + 3")
    assert fiche_libre.nouvelle_question("trace la courbe de f(x) = 1/x")


def test_la_carte_du_chapitre_ne_repond_pas_a_une_question_precise():
    q = "كيفاش كتجي la courbe ديال uC ف la charge ديال condensateur"
    d = ec.pour_la_demande(fiche_libre.trouver(q), q)
    assert d is None or not d["titre"].lower().startswith("la carte du chapitre")


def test_une_formule_n_est_pas_un_genotype():
    """« lim 1/x » s'affichait avec une barre sur x : le correcteur des génotypes (deux barres) prenait toute
    fraction courte pour un génotype."""
    from app.websockets.session_handler import _promote_diploid_genotype as deux_barres
    for formule in ("\\lim_{x\\to 0^+} \\dfrac{1}{x} = +\\infty", "\\tau = \\dfrac{L}{R}", "\\dfrac{dq}{dt}",
                    "\\dfrac{1}{2}", "i = \\dfrac{E}{R}"):
        assert deux_barres(formule) == formule, formule
    assert deux_barres("\\dfrac{L}{r}") == "\\dfrac{L}{\\overline{r}}"          # le génotype garde ses deux barres
    assert deux_barres("\\dfrac{A}{}") == "\\dfrac{A}{}"                        # le gamète, une seule


def test_la_courbe_calculee_passe_le_filtre_du_mode_libre_pas_celle_du_modele():
    """Au rejeu, `croquis_libre` (« seule la banque dessine ») retirait la courbe de 1/x calculée par la séance."""
    from app.services import croquis_libre
    g = dd.ligne_courbe(["courbe: f(x) = 1/x sur [-4 ; 4]"])
    titre = {"action": "write", "line": {"type": "title", "content": "Courbe de 1/x"}}
    message, retire = croquis_libre.filtrer({"type": "whiteboard_live", "title": "t",
                                             "steps": [titre, {"action": "bloc", "line": g}]})
    assert retire == 0 and any(e["action"] == "bloc" for e in message["steps"])
    du_modele = {"type": "graph", "content": "x", "curves": [{"fn": "1/x"}], "sceau": "invente"}
    message, retire = croquis_libre.filtrer({"type": "whiteboard_live", "title": "t",
                                             "steps": [titre, {"action": "bloc", "line": du_modele}]})
    assert retire == 1 and not any(e["action"] == "bloc" for e in message["steps"])


# ── Vu au troisième rejeu (12/12/2026) ───────────────────────────────────────────────────────────────────────

def test_une_ligne_n_est_jamais_coupee_dans_une_parenthese():
    """« 2. ln 1 = 0 : la courbe passe par (1 ; 0) » finissait par « (1 » à l'écran."""
    coupee = ec._ligne_entiere("2. ln 1 = 0 : la courbe passe par le point de coordonnées bien connues (1 ; 0) du repère")
    assert coupee.count("(") == coupee.count(")")
    assert not coupee.rstrip().endswith(("(1", "…"))


def test_une_ligne_ecrite_par_le_tuteur_n_est_pas_recoupee_par_la_craie_courte():
    from app.services import craie_courte
    ligne = {"type": "step", "content": "Le sommet de la parabole est le point (2 ; −1) du repère", "entiere": True}
    sortie, _ = craie_courte.raccourcir_lignes([{"type": "title", "content": "Parabole"}, ligne])
    assert sortie[1]["content"] == ligne["content"] and "entiere" not in sortie[1]


def test_la_courbe_demandee_est_posee_meme_si_le_modele_l_oublie():
    """« رسم ليا la courbe ديال f(x) = 1/x » : le tableau parlait de l'asymptote, sans la courbe."""
    q = "رسم ليا la courbe ديال f(x) = 1/x"
    g = dd.courbe_de_la_question(q)
    assert g and g["type"] == "graph" and dd.calculee_ici(g)
    lignes = _lignes(ec.tableau_en_ui("<tableau>\nCourbe de 1/x\n1. Asymptote verticale : x = 0\n"
                                      "2. Asymptote horizontale : y = 0\n</tableau>", question=q))
    assert [l["type"] for l in lignes][:2] == ["title", "graph"]
    # une grandeur de physique sans expression calculable : rien n'est inventé
    assert dd.courbe_de_la_question("رسم ليا la courbe ديال uC ف la charge") is None
    assert dd.courbe_de_la_question("شنو هي la dérivée ديال f(x) = x²") is None


def test_hors_diapositive_le_titre_de_la_diapositive_n_est_pas_donne_au_tuteur():
    """« la courbe ديال f(x) = x² − 4x + 3 » : le tuteur expliquait « Le miroir y = x », la diapositive gardée."""
    q = "رسم ليا la courbe ديال f(x) = x² − 4x + 3"
    comp = fiche_libre.trouver("la fonction réciproque")
    d = next(x for x in ec.diapos_du_cours(str(comp["deck_id"])) if x["figure"])
    bloc = ec.bloc_explication(d, None, question=q, hors_diapo=True, tableau="oui")
    assert d["titre"] not in bloc and d["legende"] not in bloc
    assert d["titre"] in ec.bloc_explication(d, None, question=q)


def test_une_division_dans_une_egalite_n_est_pas_un_gamete():
    """« Sommet : x = -b/(2a) = 2 » s'affichait avec deux fractions vides (l'écriture des gamètes)."""
    from app.websockets.session_handler import _rewrite_ascii_genetics
    for formule in ("Sommet : x = -b/(2a) = 2", "x_S = -b / (2a)", "v = -d/2"):
        assert _rewrite_ascii_genetics(formule) == formule
    assert "\\dfrac{D}{}" in _rewrite_ascii_genetics("Gamètes : DO/ et dø/")
    assert "\\dfrac{D}{d}" in _rewrite_ascii_genetics("F1 = DO//dø")


def test_une_grandeur_dite_par_son_symbole_choisit_sa_diapositive():
    """« la courbe ديال uC ف la charge » ouvrait la décharge (« On bascule K : le condensateur rend ses charges »)."""
    for q, titre in (("كيفاش كتجي la courbe ديال uC ف la charge ديال condensateur", "K en position 1 : que fait u_C ?"),
                     ("رسم ليا la courbe ديال uC ف la charge", "K en position 1 : que fait u_C ?"),
                     ("كيفاش كتجي uC ف la décharge", "La décharge : u_C = E·e^(−t/τ)")):
        assert ec.pour_la_demande(fiche_libre.trouver(q), q)["titre"] == titre, q
