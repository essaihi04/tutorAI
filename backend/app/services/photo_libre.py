"""La photo d'un exercice dans le mode libre (07/12/2026, « un prof à qui on montre son cahier »).

L'élève photographie l'énoncé ou son brouillon et demande de l'aide. La lecture de l'image (vision_service) donne le
texte et la description des schémas ; ce module en fait le message pour le tuteur, avec la règle d'un vrai prof :
ne pas faire l'exercice à la place de l'élève, mais trouver où il bloque. Une photo illisible ou trop lourde reçoit une
réponse simple (reprendre la photo) au lieu d'une explication inventée.
"""
from __future__ import annotations

#: au-delà, on refuse (≈ 6 Mo d'image) ; la page compresse à 1600 px en JPEG, soit quelques centaines de Ko
MAX_BASE64 = 8_000_000

TEXTE_PAR_DEFAUT = "📷 Voici la photo de mon exercice : aide-moi."

CONSIGNE = (
    "\n\n[PHOTO DE L'ÉLÈVE] Ci-dessus, ce que la lecture de sa photo a donné (elle peut contenir des erreurs de lecture : "
    "si un passage est douteux, demande-lui de le confirmer). Comme un vrai prof : NE FAIS PAS l'exercice à sa place. "
    "Dis en une phrase de quoi parle l'exercice, puis demande-lui où il bloque (quelle question, ce qu'il a déjà essayé). "
    "S'il a écrit une réponse, dis ce qui est juste avant de corriger, et donne UN indice pour l'étape suivante."
)


def _langue(langue: str) -> str:
    return "fr" if langue == "fr" else ("ar" if langue == "ar" else "darija")


MESSAGES = {
    "illisible": {
        "fr": "Je n'arrive pas à bien lire ta photo. Reprends-la de plus près, bien droite et avec de la lumière, ou "
              "écris-moi l'énoncé.",
        "ar": "لم أتمكن من قراءة الصورة جيدا. أعد التقاطها من قريب، بشكل مستقيم وفي إضاءة جيدة، أو اكتب لي نص التمرين.",
        "darija": "ما قدرتش نقرا التصويرة مزيان. عاود صورها من قريب، نيشان وفين كاين الضو، ولا كتب ليا التمرين.",
    },
    "lourde": {
        "fr": "Ta photo est trop lourde. Reprends-la, ou envoie seulement la partie de l'exercice qui te bloque.",
        "ar": "الصورة كبيرة جدا. أعد التقاطها، أو أرسل فقط الجزء الذي يصعب عليك.",
        "darija": "التصويرة كبيرة بزاف. عاود صورها، ولا صيفط غير الجزء اللي حاصل فيه.",
    },
}


def message(cas: str, langue: str) -> str:
    return MESSAGES[cas][_langue(langue)]


def trop_lourde(image_base64: str) -> bool:
    return len(image_base64 or "") > MAX_BASE64


def texte_pour_le_tuteur(texte_eleve: str, lecture: dict | None) -> str | None:
    """Le message de l'élève enrichi de la lecture de sa photo ; None si la photo n'a rien donné (illisible)."""
    lecture = lecture or {}
    if lecture.get("error"):
        return None
    extrait = str(lecture.get("extracted_text") or "").strip()
    schema = str(lecture.get("diagram_description") or "").strip()
    if len(extrait) + len(schema) < 8:
        return None
    blocs = []
    if extrait:
        blocs.append(f"Texte lu sur la photo :\n{extrait}")
    if schema:
        blocs.append(f"Schéma / figure sur la photo :\n{schema}")
    return ((texte_eleve or "").strip() or TEXTE_PAR_DEFAUT) + (
        "\n\n=== PHOTO DE L'EXERCICE DE L'ÉLÈVE (cahier ou énoncé) ===\n" + "\n\n".join(blocs) + CONSIGNE)
