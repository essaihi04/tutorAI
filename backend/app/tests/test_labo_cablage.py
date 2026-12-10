"""Le câblage du labo : chaque lien vise un cours publié et des compétences qui existent ; la manip existe au catalogue."""
import json
from pathlib import Path

from app.services import labo_cablage, stats_cours

RACINE = Path(__file__).resolve().parents[3]


def test_chaque_lien_vise_un_cours_et_des_competences_qui_existent():
    cours = stats_cours.cours_alleges()
    assert labo_cablage.liens()
    for lien in labo_cablage.liens():
        deck = cours.get(lien["cours"])
        assert deck, lien["cours"]
        connues = {c["id"] for c in deck.get("competences") or []}
        assert set(lien["competences"]) <= connues, (lien["cours"], lien["competences"])
        diapos = {s["id"]: set(s.get("competence_ids") or []) for a in deck["activities"] for s in a["slides"]}
        d = lien["diapo"]             # une seule diapositive : elle existe et elle traite la compétence
        assert d in diapos, (lien["cours"], d)
        assert diapos[d] & set(lien["competences"]), (lien["cours"], d)


def test_la_manip_est_au_catalogue_du_labo():
    catalogue = RACINE / "frontend" / "public" / "labo" / "manips.json"
    if not catalogue.is_file():
        return
    fichiers = {m["fichier"] for m in json.loads(catalogue.read_text(encoding="utf-8"))["manips"]}
    for lien in labo_cablage.liens():
        assert lien["manip"] in fichiers, lien["manip"]


def test_pour_competence():
    assert labo_cablage.pour_competence("phys_ch6_dipole_RC", "C6")["manip"] == "physique-rc.html"
    assert labo_cablage.pour_competence("phys_ch6_dipole_RC", "C1") is None
