"""Parcours d'inscription : demande → appel → paiement noté → compte activé (10 décembre 2026)."""
from types import SimpleNamespace

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.api.v1.endpoints import registration


class FausseBase:
    """Juste ce que les routes utilisent : table(...).select/update/insert(...).eq(...).execute()."""

    def __init__(self, demande):
        self.tables = {"registration_requests": [dict(demande)], "students": [], "student_profiles": []}
        self.ecritures = []
        self.auth = SimpleNamespace(admin=SimpleNamespace(
            create_user=lambda _d: SimpleNamespace(user=SimpleNamespace(id="eleve-1"))))

    def table(self, nom):
        return _Requete(self, nom)


class _Requete:
    def __init__(self, base, nom):
        self.base, self.nom, self.action, self.valeurs, self.filtres = base, nom, "select", None, {}

    def select(self, *_a):
        return self

    def update(self, valeurs):
        self.action, self.valeurs = "update", valeurs
        return self

    def insert(self, valeurs):
        self.action, self.valeurs = "insert", valeurs
        return self

    def eq(self, cle, valeur):
        self.filtres[cle] = valeur
        return self

    def execute(self):
        lignes = self.base.tables.setdefault(self.nom, [])
        if self.action == "insert":
            lignes.append(dict(self.valeurs))
            self.base.ecritures.append((self.nom, "insert", dict(self.valeurs)))
            return SimpleNamespace(data=[dict(self.valeurs)])
        trouvees = [ligne for ligne in lignes if all(ligne.get(k) == v for k, v in self.filtres.items())]
        if self.action == "update":
            self.base.ecritures.append((self.nom, "update", dict(self.valeurs), dict(self.filtres)))
            for ligne in trouvees:
                ligne.update(self.valeurs)
        return SimpleNamespace(data=[dict(ligne) for ligne in trouvees])


DEMANDE = {"id": "d1", "prenom": "Sara", "nom": "El Amrani", "phone": "0612345678", "ville": "Rabat",
           "status": "contacted", "created_user_id": None, "paid_at": None, "promo_code": None}


@pytest.fixture
def banc(monkeypatch):
    def monter(**champs):
        base = FausseBase({**DEMANDE, **champs})
        monkeypatch.setattr(registration, "get_supabase_admin", lambda: base)
        app = FastAPI()
        app.include_router(registration.admin_router)
        app.dependency_overrides[registration._verify_admin_token] = lambda: True
        return base, TestClient(app)
    return monter


def test_compte_permanent_refuse_sans_paiement(banc):
    base, client = banc()
    r = client.post("/admin/registration-requests/d1/activate", json={"password": "secret12", "account_type": "permanent"})
    assert r.status_code == 400
    assert "Paiement non noté" in r.json()["detail"]
    assert not base.tables["students"], "aucun compte ne doit être créé"


def test_compte_d_essai_possible_sans_paiement(banc):
    base, client = banc()
    r = client.post("/admin/registration-requests/d1/activate", json={"password": "secret12", "account_type": "test"})
    assert r.status_code == 200
    assert r.json()["expires_at"], "l'essai expire"
    assert base.tables["students"][0]["expires_at"]


def test_paiement_note_puis_compte_permanent(banc):
    base, client = banc()
    r = client.post("/admin/registration-requests/d1/payment", json={"amount": 149, "method": "especes"})
    assert r.status_code == 200
    demande = base.tables["registration_requests"][0]
    assert demande["status"] == "paid" and demande["paid_amount"] == 149 and demande["paid_method"] == "especes" and demande["paid_at"]
    assert r.json()["account_made_permanent"] is False

    r = client.post("/admin/registration-requests/d1/activate", json={"password": "secret12", "account_type": "permanent"})
    assert r.status_code == 200
    assert base.tables["students"][0]["expires_at"] is None
    assert base.tables["registration_requests"][0]["status"] == "activated"


def test_paiement_rend_permanent_le_compte_d_essai(banc):
    base, client = banc(status="activated", created_user_id="eleve-1")
    r = client.post("/admin/registration-requests/d1/payment", json={"amount": 149, "method": "cashplus"})
    assert r.status_code == 200 and r.json()["account_made_permanent"] is True
    assert base.tables["registration_requests"][0]["status"] == "activated"
    assert ("students", "update", {"expires_at": None, "is_active": True}, {"id": "eleve-1"}) in base.ecritures


def test_acces_offert(banc):
    base, client = banc()
    assert client.post("/admin/registration-requests/d1/payment", json={"amount": 0, "method": "offert"}).status_code == 200
    assert client.post("/admin/registration-requests/d1/activate", json={"password": "secret12"}).status_code == 200


@pytest.mark.parametrize("corps", [{"amount": -5, "method": "especes"}, {"amount": 149, "method": "bitcoin"}, {"method": "especes"}])
def test_paiement_invalide_refuse(banc, corps):
    base, client = banc()
    assert client.post("/admin/registration-requests/d1/payment", json=corps).status_code == 422
    assert base.tables["registration_requests"][0]["paid_at"] is None


def test_statut_paye_ne_se_pose_pas_a_la_main(banc):
    base, client = banc()
    assert client.patch("/admin/registration-requests/d1", json={"status": "paid"}).status_code == 400
    assert client.patch("/admin/registration-requests/d1", json={"status": "nimporte"}).status_code == 422
    assert client.patch("/admin/registration-requests/d1", json={"status": "rejected"}).status_code == 200
    assert client.post("/admin/registration-requests/d1/payment", json={"amount": 149, "method": "especes"}).status_code == 400
