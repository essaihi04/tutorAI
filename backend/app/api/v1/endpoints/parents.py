"""Les messages aux parents, côté admin (10 décembre 2026).

- GET  /admin/parents/bilans : pour chaque élève qui a un compte OUVERT — créé depuis une demande d'inscription ou à
  la main dans « Utilisateurs » — la semaine, l'absence et les deux messages prêts (bilan du dimanche, alerte
  d'absence), en français et en darija ;
- PUT  /admin/parents/numero : enregistre le numéro du parent sur le compte de l'élève ;
- POST /admin/parents/envois : note qu'un message a été envoyé (l'envoi lui-même se fait par un lien WhatsApp).

Le numéro du parent : celui du compte (`students.parent_phone`, saisi dans l'admin) d'abord, sinon celui donné à
l'inscription (`registration_requests.parent_phone`). Les comptes admin ne sont pas des élèves : absents.
Routes en `def` simple : FastAPI les fait tourner hors de la boucle, la lecture des fichiers ne bloque personne.
"""
import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator

from app.api.v1.endpoints.admin import _verify_admin_token
from app.schemas.registration import _numero_parent
from app.services import bilan_parents
from app.supabase_client import get_supabase_admin

logger = logging.getLogger(__name__)

admin_router = APIRouter(prefix="/admin/parents", tags=["admin-parents"])


def _compte_ouvert(s: dict, maintenant: datetime) -> bool:
    if not s or s.get("is_active") is False:
        return False
    fin = s.get("expires_at")
    if not fin:
        return True
    try:
        t = datetime.fromisoformat(str(fin).replace("Z", "+00:00"))
    except ValueError:
        return True
    return (t if t.tzinfo else t.replace(tzinfo=timezone.utc)) > maintenant


def _prenom_nom(compte: dict, demande: dict) -> tuple[str, str]:
    if demande.get("prenom"):
        return str(demande["prenom"]).strip(), str(demande.get("nom") or "").strip()
    mots = str(compte.get("full_name") or compte.get("username") or "").split()
    return (mots[0] if mots else "Élève"), " ".join(mots[1:])


@admin_router.get("/bilans")
def lire_bilans(admin: bool = Depends(_verify_admin_token)):
    sb = get_supabase_admin()
    maintenant = datetime.now(timezone.utc)
    comptes = [s for s in (sb.table("students").select("*").execute().data or [])
               if not s.get("is_admin") and _compte_ouvert(s, maintenant)]
    demandes = {str(d["created_user_id"]): d
                for d in (sb.table("registration_requests").select("*").execute().data or []) if d.get("created_user_id")}
    envois = bilan_parents.derniers_envois()
    aujourdhui = bilan_parents.ml.jour_local(maintenant)
    eleves = []
    for s in comptes:
        sid = str(s["id"])
        d = demandes.get(sid) or {}
        try:
            b = bilan_parents.bilan(sid, maintenant)
        except Exception:  # noqa: BLE001 — un élève illisible ne cache pas les autres
            logger.exception("Bilan parent illisible pour %s", sid)
            continue
        prenom, nom = _prenom_nom(s, d)
        eleves.append({
            "student_id": sid, "request_id": d.get("id"), "origine": "demande" if d else "manuel",
            "prenom": prenom, "nom": nom, "phone": d.get("phone") or "",
            # élève d'une promotion passée : mis de côté dans l'onglet, jamais compté dans « à alerter »
            "ancien": bilan_parents.est_ancien(s.get("created_at"), b["dernier_jour"], aujourdhui),
            "parent_phone": s.get("parent_phone") or d.get("parent_phone") or "",
            # un envoi noté avant le 10/12/2026 l'était sous l'identifiant de la demande
            "semaine": b, "envois": {**envois.get(str(d.get("id") or ""), {}), **envois.get(sid, {})},
            "messages": {
                "bilan": {l: bilan_parents.message_bilan(prenom, b, l) for l in ("fr", "ar")},
                "absence": {l: bilan_parents.message_absence(prenom, b, l) for l in ("fr", "ar")},
            },
        })
    eleves.sort(key=lambda e: (e["ancien"], not e["semaine"]["alerte"], not e["semaine"]["a_commence"],
                               -(e["semaine"]["absence_jours"] or 0), e["prenom"]))
    return {"eleves": eleves, "seuil_absence": bilan_parents.SEUIL_ABSENCE,
            "debut_annee": bilan_parents.debut_annee(aujourdhui).isoformat(),
            "anciens": sum(1 for e in eleves if e["ancien"]),
            "sans_parent": sum(1 for e in eleves if not e["ancien"] and not e["parent_phone"]),
            "a_alerter": sum(1 for e in eleves if not e["ancien"] and e["semaine"]["alerte"])}


def _compte(sb, student_id: str) -> dict:
    res = sb.table("students").select("id").eq("id", student_id).execute()
    if not res.data:
        raise HTTPException(404, "Élève introuvable")
    return res.data[0]


class NumeroParent(BaseModel):
    student_id: str = Field(..., min_length=1, max_length=80)
    parent_phone: str = Field(..., min_length=1, max_length=30)

    @field_validator("parent_phone")
    @classmethod
    def _propre(cls, v: str) -> str:
        n = _numero_parent(v)
        if not n:
            raise ValueError("Numéro du parent invalide")
        return n


@admin_router.put("/numero")
def enregistrer_numero(body: NumeroParent, admin: bool = Depends(_verify_admin_token)):
    sb = get_supabase_admin()
    _compte(sb, body.student_id)
    sb.table("students").update({"parent_phone": body.parent_phone}).eq("id", body.student_id).execute()
    return {"student_id": body.student_id, "parent_phone": body.parent_phone}


class Envoi(BaseModel):
    student_id: str = Field(..., min_length=1, max_length=80)
    type: str = Field(..., pattern="^(bilan|absence)$")


@admin_router.post("/envois")
def noter_envoi(body: Envoi, admin: bool = Depends(_verify_admin_token)):
    _compte(get_supabase_admin(), body.student_id)
    return {"envoi": bilan_parents.noter_envoi(body.student_id, body.type)}
