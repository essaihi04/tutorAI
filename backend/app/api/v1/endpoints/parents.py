"""Les messages aux parents, côté admin (10 décembre 2026).

- GET  /admin/parents/bilans : pour chaque élève qui a un compte, la semaine, l'absence et les deux messages prêts
  (bilan du dimanche, alerte d'absence), en français et en darija ;
- POST /admin/parents/envois : note qu'un message a été envoyé (l'envoi lui-même se fait par un lien WhatsApp).

Le numéro du parent est sur la demande d'inscription (`registration_requests.parent_phone`).
Routes en `def` simple : FastAPI les fait tourner hors de la boucle, la lecture des fichiers ne bloque personne.
"""
import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.api.v1.endpoints.admin import _verify_admin_token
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


@admin_router.get("/bilans")
def lire_bilans(admin: bool = Depends(_verify_admin_token)):
    sb = get_supabase_admin()
    demandes = [d for d in (sb.table("registration_requests").select("*").order("created_at", desc=True).execute().data or [])
                if d.get("created_user_id")]
    ids = [str(d["created_user_id"]) for d in demandes]
    comptes = {}
    if ids:
        comptes = {str(s["id"]): s for s in
                   (sb.table("students").select("id,is_active,expires_at").in_("id", ids).execute().data or [])}
    maintenant = datetime.now(timezone.utc)
    envois = bilan_parents.derniers_envois()
    eleves = []
    for d in demandes:
        sid = str(d["created_user_id"])
        if not _compte_ouvert(comptes.get(sid) or {}, maintenant):
            continue
        try:
            b = bilan_parents.bilan(sid, maintenant)
        except Exception:  # noqa: BLE001 — un élève illisible ne cache pas les autres
            logger.exception("Bilan parent illisible pour %s", sid)
            continue
        prenom = (d.get("prenom") or "").strip()
        eleves.append({
            "request_id": d["id"], "student_id": sid, "prenom": prenom, "nom": (d.get("nom") or "").strip(),
            "phone": d.get("phone") or "", "parent_phone": d.get("parent_phone") or "",
            "semaine": b, "envois": envois.get(str(d["id"]), {}),
            "messages": {
                "bilan": {l: bilan_parents.message_bilan(prenom, b, l) for l in ("fr", "ar")},
                "absence": {l: bilan_parents.message_absence(prenom, b, l) for l in ("fr", "ar")},
            },
        })
    eleves.sort(key=lambda e: (not e["semaine"]["alerte"], -(e["semaine"]["absence_jours"] or 0), e["prenom"]))
    return {"eleves": eleves, "seuil_absence": bilan_parents.SEUIL_ABSENCE,
            "sans_parent": sum(1 for e in eleves if not e["parent_phone"]),
            "a_alerter": sum(1 for e in eleves if e["semaine"]["alerte"])}


class Envoi(BaseModel):
    request_id: str = Field(..., min_length=1, max_length=80)
    type: str = Field(..., pattern="^(bilan|absence)$")


@admin_router.post("/envois")
def noter_envoi(body: Envoi, admin: bool = Depends(_verify_admin_token)):
    sb = get_supabase_admin()
    if not sb.table("registration_requests").select("id").eq("id", body.request_id).execute().data:
        raise HTTPException(404, "Demande introuvable")
    return {"envoi": bilan_parents.noter_envoi(body.request_id, body.type)}
