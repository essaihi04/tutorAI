"""Registration request schemas (pre-inscription)."""
from pydantic import BaseModel, Field, field_validator
from typing import Optional
from datetime import datetime


def _numero_parent(v: Optional[str]) -> Optional[str]:
    """Vide → pas de numéro ; sinon chiffres et « + » seulement, 8 chiffres au moins."""
    if v is None or not v.strip():
        return None
    cleaned = "".join(c for c in v if c.isdigit() or c == "+")
    if len(cleaned.lstrip("+")) < 8:
        raise ValueError("Numéro du parent invalide")
    return cleaned


class RegistrationRequestCreate(BaseModel):
    nom: str = Field(..., min_length=2, max_length=80)
    prenom: str = Field(..., min_length=2, max_length=80)
    phone: str = Field(..., min_length=6, max_length=30)
    ville: str = Field(..., min_length=2, max_length=80)
    email: Optional[str] = Field(None, max_length=120)
    niveau: Optional[str] = Field(None, max_length=80)
    promo_code: Optional[str] = Field(None, max_length=80)
    message: Optional[str] = Field(None, max_length=500)
    parent_phone: Optional[str] = Field(None, max_length=30)   # WhatsApp d'un parent : bilan de la semaine, absence

    @field_validator("parent_phone")
    @classmethod
    def _clean_parent_phone(cls, v: Optional[str]) -> Optional[str]:
        return _numero_parent(v)

    @field_validator("nom", "prenom", "ville")
    @classmethod
    def _strip(cls, v: str) -> str:
        return v.strip()

    @field_validator("phone")
    @classmethod
    def _clean_phone(cls, v: str) -> str:
        cleaned = "".join(c for c in v if c.isdigit() or c == "+")
        if len(cleaned) < 6:
            raise ValueError("Numéro de téléphone invalide")
        return cleaned


STATUTS = ("pending", "contacted", "paid", "activated", "rejected")
MOYENS_DE_PAIEMENT = ("especes", "virement", "cashplus", "wafacash", "offert", "autre")


class RegistrationRequestUpdate(BaseModel):
    status: Optional[str] = None   # pending | contacted | paid | activated | rejected
    admin_notes: Optional[str] = None
    parent_phone: Optional[str] = Field(None, max_length=30)

    @field_validator("parent_phone")
    @classmethod
    def _clean_parent_phone(cls, v: Optional[str]) -> Optional[str]:
        return _numero_parent(v)

    @field_validator("status")
    @classmethod
    def _statut_connu(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in STATUTS:
            raise ValueError("Statut inconnu")
        return v


class PaymentRecord(BaseModel):
    """Le paiement noté par l'admin après l'appel. Montant 0 + moyen « offert » = accès offert."""
    amount: float = Field(..., ge=0, le=100000)
    method: str = Field(..., max_length=20)

    @field_validator("method")
    @classmethod
    def _moyen_connu(cls, v: str) -> str:
        v = (v or "").strip().lower()
        if v not in MOYENS_DE_PAIEMENT:
            raise ValueError("Moyen de paiement inconnu")
        return v


class RegistrationRequestOut(BaseModel):
    id: str
    nom: str
    prenom: str
    phone: str
    ville: str
    email: Optional[str] = None
    niveau: Optional[str] = None
    promo_code: Optional[str] = None
    message: Optional[str] = None
    parent_phone: Optional[str] = None
    status: str
    admin_notes: Optional[str] = None
    contacted_at: Optional[datetime] = None
    activated_at: Optional[datetime] = None
    paid_at: Optional[datetime] = None
    paid_amount: Optional[float] = None
    paid_method: Optional[str] = None
    created_at: datetime
    updated_at: datetime
