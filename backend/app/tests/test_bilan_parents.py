"""Le bilan de la semaine et l'alerte d'absence pour les parents (services/bilan_parents.py, endpoints/parents.py)."""
from datetime import datetime, timezone
from types import SimpleNamespace

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.api.v1.endpoints import parents, registration
from app.schemas.registration import RegistrationRequestCreate, RegistrationRequestUpdate
from app.services import bilan_parents as bp, suivi_acquis

DIMANCHE = datetime(2026, 12, 13, 18, 0, tzinfo=timezone.utc)
DECK = {"id": "d1", "stable_id": "d1", "title": "Ondes", "competences": [{"id": "c1", "label": "Ondes périodiques"},
                                                                         {"id": "c2", "label": "Dipôle RC"}],
        "activities": [{"id": "a1", "title": "A", "slides": [{"id": "s1", "title": "", "competence_ids": ["c1"]},
                                                              {"id": "s2", "title": "", "competence_ids": ["c2"]}]}],
        "blocs": {}}


def temps(jour: str, secondes: int) -> dict:
    return {"type": "temps", "deck_id": "d1", "quand": f"{jour}T17:00:00+00:00", "secondes": secondes}


def reponse(jour: str, diapo: str, juste: bool) -> dict:
    return {"deck_id": "d1", "slide_id": diapo, "question_id": f"q-{diapo}", "correct": juste, "tentative": 1,
            "quand": f"{jour}T17:05:00+00:00"}


def test_semaine_jours_et_temps():
    stats = [temps("2026-12-06", 600),                     # il y a 7 jours : hors de la semaine
             temps("2026-12-08", 1800), temps("2026-12-08", 600), temps("2026-12-11", 1200)]
    acquis = [{"evenement": "seance_bilan", "type": "libre", "quand": "2026-12-12T10:00:00+00:00", "duree_s": 900}]
    b = bp.bilan("e1", DIMANCHE, {"d1": DECK}, acquis, stats)
    assert (b["du"], b["au"]) == ("2026-12-07", "2026-12-13")
    assert b["jours"] == 3 and b["minutes"] == 75
    assert b["dernier_jour"] == "2026-12-12" and b["absence_jours"] == 1 and not b["alerte"]


def test_nouveau_acquis_seulement_cette_semaine():
    """Une compétence déjà acquise avant la semaine n'est pas « nouvelle » ; celle réussie cette semaine l'est."""
    acquis = [reponse("2026-12-01", "s1", True), reponse("2026-12-09", "s2", True)]
    statuts = {c["id"]: c["statut"] for c in suivi_acquis.bilan(acquis, DECK)["competences"]}
    b = bp.bilan("e1", DIMANCHE, {"d1": DECK}, acquis, [])
    assert b["nouveaux"] == [c["label"] for c in DECK["competences"] if c["id"] == "c2" and statuts["c2"] == "acquis"]
    assert "Ondes périodiques" not in b["nouveaux"]


def test_alerte_apres_cinq_jours_et_jamais_sans_debut():
    b = bp.bilan("e1", DIMANCHE, {"d1": DECK}, [], [temps("2026-12-08", 600)])
    assert b["absence_jours"] == 5 and b["alerte"] and b["jours"] == 1
    assert not bp.bilan("e1", DIMANCHE, {"d1": DECK}, [], [temps("2026-12-09", 600)])["alerte"]
    vide = bp.bilan("e1", DIMANCHE, {"d1": DECK}, [], [])
    assert vide["absence_jours"] is None and not vide["alerte"] and not vide["a_commence"]


def test_messages_sans_detail_des_erreurs():
    b = {"jours": 4, "minutes": 190, "nouveaux": ["Ondes périodiques"], "nouveaux_total": 3, "a_revoir": ["Dipôle RC"],
         "absence_jours": 6, "dernier_jour": "2026-12-07"}
    fr = bp.message_bilan("Yassine", b)
    assert "Yassine" in fr and "4 sur 7" in fr and "3 h 10" in fr and "Ondes périodiques (+2)" in fr and "Dipôle RC" in fr
    ar = bp.message_bilan("Yassine", b, "ar")
    assert "Yassine" in ar and "4 من 7" in ar and "Ondes périodiques" in ar     # le terme scientifique reste en français
    assert "pas travaillé" in bp.message_bilan("Yassine", {**b, "jours": 0})
    assert "depuis 6 jours" in bp.message_absence("Yassine", b) and "7 décembre" in bp.message_absence("Yassine", b)
    assert "pas encore commencé" in bp.message_absence("Yassine", {**b, "absence_jours": None})
    assert "6" in bp.message_absence("Yassine", b, "ar")


def test_journal_des_envois(tmp_path, monkeypatch):
    monkeypatch.setattr(bp, "JOURNAL", tmp_path / "m" / "journal.jsonl")
    assert bp.derniers_envois() == {}
    bp.noter_envoi("e1", "bilan", datetime(2026, 12, 6, tzinfo=timezone.utc))
    bp.noter_envoi("e1", "bilan", DIMANCHE)
    bp.noter_envoi("e1", "absence", DIMANCHE)
    assert bp.derniers_envois()["e1"] == {"bilan": DIMANCHE.isoformat(timespec="seconds"), "absence": DIMANCHE.isoformat(timespec="seconds")}
    with pytest.raises(ValueError):
        bp.noter_envoi("e1", "autre")


def test_numero_du_parent_dans_le_schema():
    base = {"nom": "El Amrani", "prenom": "Yassine", "phone": "0612345678", "ville": "Rabat"}
    assert RegistrationRequestCreate(**base).parent_phone is None                      # ancien formulaire en cache
    assert RegistrationRequestCreate(**base, parent_phone="  ").parent_phone is None
    assert RegistrationRequestCreate(**base, parent_phone="06 61-22 33 44").parent_phone == "0661223344"
    with pytest.raises(ValueError):
        RegistrationRequestCreate(**base, parent_phone="123")
    assert RegistrationRequestUpdate(parent_phone="+212 661 223344").parent_phone == "+212661223344"


def test_annee_scolaire_et_anciens_eleves():
    from datetime import date
    assert bp.debut_annee(date(2026, 12, 10)) == date(2026, 7, 1)
    assert bp.debut_annee(date(2027, 3, 1)) == date(2026, 7, 1) and bp.debut_annee(date(2027, 7, 1)) == date(2027, 7, 1)
    j = date(2026, 12, 10)
    assert bp.est_ancien("2026-05-02T10:00:00+00:00", None, j)                 # créé au printemps, plus rien depuis
    assert bp.est_ancien("2026-05-02T10:00:00+00:00", "2026-05-30", j)
    assert not bp.est_ancien("2026-05-02T10:00:00+00:00", "2026-12-08", j)     # a retravaillé cette année
    assert not bp.est_ancien("2026-11-20T10:00:00+00:00", None, j)             # compte de cette année, pas commencé
    assert not bp.est_ancien(None, None, j)


# ── Les routes de l'admin ─────────────────────────────────────────────────────

class Requete:
    def __init__(self, base, table):
        self.base, self.table, self.filtres, self.maj, self.dans = base, table, {}, None, None

    def select(self, *_a):
        return self

    def order(self, *_a, **_k):
        return self

    def eq(self, k, v):
        self.filtres[k] = v
        return self

    def in_(self, k, v):
        self.dans = (k, set(v))
        return self

    def update(self, d):
        self.maj = d
        return self

    def execute(self):
        lignes = [l for l in self.base[self.table] if all(l.get(k) == v for k, v in self.filtres.items())
                  and (not self.dans or l.get(self.dans[0]) in self.dans[1])]
        if self.maj is not None:
            for l in lignes:
                l.update(self.maj)
        return SimpleNamespace(data=[dict(l) for l in lignes])


@pytest.fixture
def banc(monkeypatch, tmp_path):
    base = {
        "registration_requests": [
            {"id": "d1", "prenom": "Yassine", "nom": "A", "phone": "0611", "parent_phone": "0661223344", "created_user_id": "e1", "status": "activated"},
            {"id": "d2", "prenom": "Salma", "nom": "B", "phone": "0622", "parent_phone": None, "created_user_id": "e2", "status": "activated"},
            {"id": "d3", "prenom": "Omar", "nom": "C", "phone": "0633", "parent_phone": None, "created_user_id": None, "status": "pending"},
            {"id": "d4", "prenom": "Fini", "nom": "D", "phone": "0644", "parent_phone": "0655", "created_user_id": "e4", "status": "activated"},
        ],
        "students": [{"id": "e1", "is_active": True, "expires_at": None}, {"id": "e2", "is_active": True, "expires_at": None},
                     {"id": "e4", "is_active": True, "expires_at": "2020-01-01T00:00:00+00:00"},
                     {"id": "e5", "is_active": True, "expires_at": None, "full_name": "Hiba Alaoui Idrissi"},   # créé à la main
                     {"id": "e8", "is_active": True, "expires_at": None, "full_name": "Ancien Eleve", "created_at": "2026-05-02T10:00:00+00:00"},
                     {"id": "e6", "is_active": False, "expires_at": None, "full_name": "Compte Fermé"},
                     {"id": "e7", "is_active": True, "expires_at": None, "full_name": "Admin", "is_admin": True}],
    }
    faux = SimpleNamespace(table=lambda t: Requete(base, t))
    for module in (parents, registration):
        monkeypatch.setattr(module, "get_supabase_admin", lambda: faux)
    monkeypatch.setattr(bp, "JOURNAL", tmp_path / "journal.jsonl")
    semaines = {"e1": [temps("2026-12-01", 600)], "e2": [], "e5": [temps("2026-12-12", 1200)]}
    vrai = bp.bilan
    monkeypatch.setattr(bp, "bilan", lambda sid, maintenant=None: vrai(sid, DIMANCHE, {"d1": DECK}, [], semaines.get(sid, [])))
    app = FastAPI()
    app.include_router(parents.admin_router)
    app.include_router(registration.admin_router)
    app.dependency_overrides[parents._verify_admin_token] = lambda: True
    return TestClient(app), base


def test_route_bilans_et_envoi(banc):
    client, base = banc
    r = client.get("/admin/parents/bilans").json()
    # l'alerte d'abord, puis ceux qui travaillent, puis ceux qui n'ont pas commencé ; fermé, expiré, admin : absents
    assert [e["prenom"] for e in r["eleves"]] == ["Yassine", "Hiba", "Salma", "Ancien"]      # l'ancien élève à la fin
    assert [e["ancien"] for e in r["eleves"]] == [False, False, False, True] and r["anciens"] == 1
    assert r["a_alerter"] == 1 and r["sans_parent"] == 2 and r["seuil_absence"] == 5        # l'ancien n'est pas compté
    y, h = r["eleves"][0], r["eleves"][1]
    assert y["semaine"]["alerte"] and "Yassine" in y["messages"]["absence"]["fr"] and y["messages"]["bilan"]["ar"]
    assert (y["origine"], y["request_id"], y["parent_phone"]) == ("demande", "d1", "0661223344")
    # le compte créé à la main : prénom tiré du nom complet, pas de demande, pas encore de numéro
    assert (h["origine"], h["request_id"], h["nom"], h["parent_phone"]) == ("manuel", None, "Alaoui Idrissi", "")
    assert h["semaine"]["jours"] == 1 and "Hiba" in h["messages"]["bilan"]["fr"]

    assert client.post("/admin/parents/envois", json={"student_id": "e1", "type": "absence"}).status_code == 200
    assert client.post("/admin/parents/envois", json={"student_id": "e1", "type": "sms"}).status_code == 422
    assert client.post("/admin/parents/envois", json={"student_id": "inconnu", "type": "bilan"}).status_code == 404
    assert "absence" in client.get("/admin/parents/bilans").json()["eleves"][0]["envois"]

    # le numéro manquant se saisit depuis l'admin et se garde sur le compte, quelle que soit l'origine du compte
    assert client.put("/admin/parents/numero", json={"student_id": "e5", "parent_phone": "06 77 88 99 00"}).status_code == 200
    assert client.put("/admin/parents/numero", json={"student_id": "e2", "parent_phone": "+212 655 443322"}).status_code == 200
    assert client.put("/admin/parents/numero", json={"student_id": "e5", "parent_phone": "123"}).status_code == 422
    assert client.put("/admin/parents/numero", json={"student_id": "inconnu", "parent_phone": "0677889900"}).status_code == 404
    r = client.get("/admin/parents/bilans").json()
    assert r["sans_parent"] == 0 and {e["prenom"]: e["parent_phone"] for e in r["eleves"] if not e["ancien"]} == {
        "Yassine": "0661223344", "Hiba": "0677889900", "Salma": "+212655443322"}
    # le numéro saisi dans l'admin passe avant celui de la demande
    assert client.put("/admin/parents/numero", json={"student_id": "e1", "parent_phone": "0600000001"}).status_code == 200
    assert client.get("/admin/parents/bilans").json()["eleves"][0]["parent_phone"] == "0600000001"


def test_envoi_note_avant_sous_la_demande(banc, tmp_path):
    """Un envoi noté sous l'identifiant de la demande (première version) reste affiché."""
    client, _ = banc
    bp.JOURNAL.write_text('{"request_id": "d1", "type": "bilan", "quand": "2026-12-10T10:00:00+00:00"}\n', encoding="utf-8")
    assert client.get("/admin/parents/bilans").json()["eleves"][0]["envois"] == {"bilan": "2026-12-10T10:00:00+00:00"}


def test_routes_refusees_sans_admin():
    app = FastAPI()
    app.include_router(parents.admin_router)
    assert TestClient(app).get("/admin/parents/bilans").status_code in (401, 403)
