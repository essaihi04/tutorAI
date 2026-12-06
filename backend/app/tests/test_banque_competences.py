"""Banque indexée par compétence et méthode de l'élève par matière, récente (05/12/2026).

Constat de l'utilisateur : sur « asymptote verticale », le tuteur a dessiné à main levée une courbe fausse au lieu de
prendre la figure de la banque. La banque range maintenant chaque figure sous ses compétences, avec son approche, et
la méthode qui marche avec l'élève se calcule par matière en pesant les essais récents plus que les anciens.
"""
import json
from datetime import datetime, timedelta, timezone

from app.services import banque, fiche_libre, profil_eleve, suivi_acquis

D1, D2 = "math_ch1_limites_continuite", "math_ch2_derivation_etude_fonctions"
MAINTENANT = datetime(2026, 12, 5, 12, tzinfo=timezone.utc)


def _ev(deck, slide, comp, visuel, correct, tentative=1, jours=0.0):
    quand = (MAINTENANT - timedelta(days=jours)).isoformat(timespec="seconds")
    return {"deck_id": deck, "slide_id": slide, "cle": "q", "competence_ids": [comp], "methodes": {"visuel": visuel},
            "correct": correct, "tentative": tentative, "quand": quand}


# ── La banque, par compétence ──────────────────────────────────────────────

def test_les_scenes_des_cours_portent_les_competences_de_leurs_diapositives():
    items = banque.banque_fixe()
    k1 = banque.de_la_competence(items, f"{D1}/K1")
    assert len(k1) >= 5 and all(it["methode"] for it in k1)
    assert all(it["type"] in banque.TYPES for it in items)
    assert all(it["methode"] in banque.METHODES for it in items)


def test_les_cours_refaits_entrent_dans_la_banque_avec_leurs_images():
    # les scènes des cours `en_attente/` (servis aux élèves) et les images réelles des diapositives
    urls = {it["ouvrir"].get("url") for it in banque.banque_fixe()}
    for f in sorted(banque.COURS.glob("en_attente/svt_ch4*.json")):
        cours = json.loads(f.read_text(encoding="utf-8"))
        for a in cours["activities"]:
            for s in a["slides"]:
                v = s.get("visual") or {}
                # sauf la feuille d'un sujet du national (06/12/2026 : jamais montrée comme figure en mode libre)
                if (v.get("kind") == "simulation" and "/shared/" not in v["url"]
                        and not banque.feuille_d_examen({"ouvrir": v, "titre": v.get("caption", "")})):
                    assert v["url"] in urls
                if v.get("kind") == "image" and v["url"].startswith("/media/images/"):
                    assert v["url"] in urls
    assert any(it["type"] == "image" and it["ouvrir"].get("media_type") == "image" for it in banque.banque_fixe())


def test_l_index_range_et_cree(tmp_path, monkeypatch):
    (tmp_path / "math_x.json").write_text(json.dumps({
        "deck_id": "math_x", "titre": "Limites",
        "competences": {"K1": {"cle": True, "difficile": True, "pourquoi": "national"}},
        "existants": [{"id": "schema:math_croquis_tvi", "competences": ["K1"], "methode": "croquis"}],
        "nouveaux": [{"id": "visuel:maths_essai", "titre": "Asymptote verticale exacte",
                      "url": "/media/simulations/banque/maths/essai.html", "methode": "manipulable",
                      "competences": ["K1"], "notions": ["asymptote verticale"]}],
    }), encoding="utf-8")
    monkeypatch.setattr(banque, "INDEX", tmp_path)
    banque.banque_fixe.cache_clear()
    try:
        items = {it["id"]: it for it in banque.banque_fixe()}
        cree = items["visuel:maths_essai"]
        assert cree["type"] == "simulation" and cree["methode"] == "manipulable" and cree["matiere"] == "maths"
        assert cree["competences"] == ["math_x/K1"] and cree["ouvrir"]["url"].endswith("essai.html")
        assert "math_x/K1" in items["schema:math_croquis_tvi"]["competences"]
        choisis = banque.candidats("explique", items.values(), competence="math_x/K1")
        assert {c["id"] for c in choisis} == {"visuel:maths_essai", "schema:math_croquis_tvi"}
    finally:
        banque.banque_fixe.cache_clear()


def _items_d_essai():
    def it(ident, methode, titre):
        return banque._item(ident, banque.TYPE_DE_METHODE[methode], titre, "maths", "Limites", [titre],
                            {"url": f"/x/{ident}"}, ["d/K1"], methode)
    return [it("a", "scene", "Scène limite"), it("b", "scene", "Autre scène limite"),
            it("c", "croquis", "Croquis limite"), it("d", "manipulable", "Simulation limite"),
            it("e", "animation", "Animation limite"),
            banque._item("z", "croquis", "Hors compétence", "maths", "", ["limite"], {"url": "/z"})]


def test_la_competence_du_tour_donne_une_approche_de_chaque_famille():
    # une demande sans aucun mot (« يلاه ») : la compétence suffit pour avoir des figures de la banque
    choisis = banque.candidats("يلاه", _items_d_essai(), competence="d/K1")
    familles = [banque.FAMILLE[c["methode"]] for c in choisis]
    assert len(choisis) >= 3 and len(set(familles[:3])) == 3            # dérouler, fixer, manipuler
    assert "z" not in {c["id"] for c in choisis}


def test_l_approche_preferee_d_abord_celle_qui_a_echoue_en_dernier():
    choisis = banque.candidats("limite", _items_d_essai(), competence="d/K1", methodes_preferees=["croquis"],
                               methodes_evitees=["manipulable"])
    assert choisis[0]["methode"] == "croquis"
    places = [c["methode"] for c in choisis]
    assert places.index("manipulable") > places.index("scene")


def test_le_bloc_dit_l_approche_et_interdit_le_dessin_improvise():
    choisis = banque.candidats("limite", _items_d_essai(), competence="d/K1")
    bloc = banque.bloc_prompt(choisis, {"d_abord": "manipulable", "sinon": "croquis"})
    assert "simulation à manipuler" in bloc and "croquis légendé" in bloc
    # 06/12/2026 : la règle couvre aussi les croquis (en mode libre, seule la banque dessine)
    assert "JAMAIS de croquis, de courbe" in bloc and "d'abord avec CET élève" in bloc


def test_asymptote_verticale_la_banque_propose_une_figure_de_la_competence():
    comp = fiche_libre.trouver("c'est quoi une asymptote verticale", "", "maths")
    assert comp is not None
    choisis = banque.candidats("c'est quoi une asymptote verticale", banque.banque_fixe(), matiere="maths",
                               chapitre_vise=comp["deck_titre"], competence=banque.cle_competence(comp))
    assert choisis and choisis[0]["competences"] and banque.cle_competence(comp) in choisis[0]["competences"]
    assert any("asymptote" in c["titre"].lower() for c in choisis)


# ── La méthode de l'élève : par matière, récente ───────────────────────────

def test_la_methode_se_calcule_par_matiere():
    evs = [_ev(D1, "a", "K1", "croquis", True), _ev(D1, "b", "K2", "croquis", True),
           _ev("svt_ch2_role_muscle_strie_squelettique", "c", "K1", "croquis", False, 1),
           _ev("svt_ch2_role_muscle_strie_squelettique", "c", "K1", "croquis", False, 2)]
    par = suivi_acquis.methodes_par_matiere(evs, MAINTENANT)
    assert par["maths"]["croquis"]["taux"] > 0.5 > par["svt"]["croquis"]["taux"]
    assert suivi_acquis.methode_a_essayer(evs, "maths", maintenant=MAINTENANT)["d_abord"] == "croquis"
    assert suivi_acquis.methode_a_essayer(evs, "svt", maintenant=MAINTENANT)["d_abord"] != "croquis"


def test_les_essais_recents_pesent_plus_que_les_anciens():
    # il réussissait avec les scènes il y a deux mois ; ces derniers jours, il échoue avec elles et réussit en manipulant
    evs = [_ev(D1, f"v{i}", "K1", "simulation", True, jours=60) for i in range(4)]
    evs += [_ev(D2, "r1", "K2", "simulation", False, 1, jours=1), _ev(D2, "r1", "K2", "simulation", False, 2, jours=1),
            _ev(D2, "r2", "K3", "manipulable", True, jours=1)]
    par = suivi_acquis.methodes_par_matiere(evs, MAINTENANT)["maths"]
    assert par["manipulable"]["taux"] > par["scene"]["taux"]
    assert suivi_acquis.methode_a_essayer(evs, "maths", maintenant=MAINTENANT)["d_abord"] == "manipulable"
    # sans pondération par la récence, les 4 anciens succès l'emporteraient
    assert par["scene"]["essais"] == 5


def test_apres_un_echec_sur_la_competence_une_autre_approche():
    evs = [_ev(D2, "x", "K2", "croquis", True), _ev(D2, "y", "K3", "croquis", True),
           _ev(D1, "a", "K1", "croquis", False, 1), _ev(D1, "a", "K1", "croquis", False, 2)]
    m = suivi_acquis.methode_a_essayer(evs, "maths", D1, "K1", maintenant=MAINTENANT)
    assert m["echouees_ici"] == ["croquis"] and m["d_abord"] != "croquis"
    assert banque.FAMILLE[m["sinon"]] != banque.FAMILLE[m["d_abord"]]
    # sur une autre compétence, le croquis (qui marche en maths) reste le premier choix
    assert suivi_acquis.methode_a_essayer(evs, "maths", D2, "K4", maintenant=MAINTENANT)["d_abord"] == "croquis"
    # une réussite ensuite avec le croquis sur K1 efface l'échec
    evs.append(_ev(D1, "a2", "K1", "croquis", True, jours=-0.01))
    assert suivi_acquis.methode_a_essayer(evs, "maths", D1, "K1", maintenant=MAINTENANT)["echouees_ici"] == []


def test_sans_rien_savoir_l_ordre_par_defaut_de_la_matiere():
    m = suivi_acquis.methode_a_essayer([], "maths")
    assert m["d_abord"] == suivi_acquis.ORDRE_PAR_DEFAUT["maths"][0] and not m["connu"]
    assert banque.FAMILLE[m["sinon"]] != banque.FAMILLE[m["d_abord"]]


def test_la_preparation_dit_l_approche_d_abord_puis_l_autre():
    comp = fiche_libre.trouver("c'est quoi une asymptote verticale", "", "maths")
    evs = [_ev(comp["deck_id"], "a", comp["id"], "croquis", False, 1),
           _ev(comp["deck_id"], "a", comp["id"], "croquis", False, 2)]
    etat = fiche_libre.etat_de_l_eleve(evs, comp)
    assert etat["methode"]["echouees_ici"] == ["croquis"]
    bloc = fiche_libre.bloc_prompt("c'est quoi une asymptote verticale", comp, etat)
    assert "APPROCHE" in bloc and "croquis légendé n'a pas suffi" in bloc and "AUTREMENT" in bloc
    assert "change d'approche" in bloc


def test_une_reponse_libre_note_l_approche_de_la_banque():
    comp = fiche_libre.trouver("c'est quoi une asymptote verticale", "", "maths")
    e = fiche_libre.evenement_libre(comp, "manipulable", "Que vaut la limite ?", "+∞", True, 1, "1")
    e["quand"] = MAINTENANT.isoformat()
    par = suivi_acquis.methodes_par_matiere([e], MAINTENANT)
    assert "manipulable" in par["maths"]


def test_le_profil_expose_la_methode_par_matiere(monkeypatch):
    evs = [_ev(D1, "a", "K1", "croquis", True), _ev(D1, "b", "K2", "croquis", True)]
    monkeypatch.setattr(suivi_acquis, "lire", lambda student_id, deck_id=None: evs)
    m = profil_eleve.methodes_par_matiere("x")
    assert set(m) == {"maths", "pc", "svt"}
    assert m["maths"]["d_abord"] == "croquis" and m["maths"]["connu"] and not m["svt"]["connu"]
    assert m["maths"]["classement"][0]["methode"] == "croquis"


def test_les_figures_inexactes_sont_ecartees_de_la_banque():
    # 05/12/2026 : le croquis des asymptotes en courbes de Bézier sortait en tête pour « asymptote verticale »
    ids = {it["id"] for it in banque.banque_fixe()}
    assert "schema:math_croquis_asymptotes" in banque.ecartes()
    assert not (banque.ecartes() & ids)
