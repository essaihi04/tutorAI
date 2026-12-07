"""La réponse de l'élève s'ouvre au tableau (07/12/2026).

L'utilisateur : « s'il demande une question, il peut ouvrir un QCM… ou laisser un espace libre pour qu'on met la
réponse », sans passer par la discussion. Le tuteur pose sa question à l'oral, puis choisit la forme de la réponse :

    <reponse_tableau>{"forme": "qcm", "choix": ["…", "…", "…"]}</reponse_tableau>
    <reponse_tableau>{"forme": "vrai_faux"}</reponse_tableau>
    <reponse_tableau>{"forme": "ecrit"}</reponse_tableau>

La séance envoie l'événement ``reponse_tableau`` ; la page ouvre la carte au tableau ; ce que l'élève choisit ou
écrit repart au tuteur comme une réponse ordinaire, qu'il juge avec la correction des profs.

Sans balise, la forme se déduit : des boutons <suggestions> donnent un QCM, une question seule donne une case à
écrire. Un simple « واش فهمتي؟ » n'ouvre rien.
"""
from __future__ import annotations

import json
import re
from typing import Optional

FORMES = ("qcm", "vrai_faux", "ecrit")

#: La consigne lue par le tuteur du mode libre, juste avant d'écrire.
CONSIGNE = (
    "RÉPONSE AU TABLEAU — quand tu termines par une question, sa réponse s'ouvre au tableau : l'élève y répond sans "
    "écrire dans la discussion. Juste après ta question, choisis la forme, en JSON strict, et rien d'autre dans la "
    "balise :\n"
    "- un choix entre quelques réponses (lieu, signe, sens de variation, bonne formule…) : "
    "<reponse_tableau>{\"forme\":\"qcm\",\"choix\":[\"…\",\"…\",\"…\"]}</reponse_tableau> — 3 ou 4 choix courts "
    "(5 mots au plus ; une formule s'écrit en notation entre $…$, ex. $u_{n+1} = q u_n$), un seul juste, les autres sont les erreurs que font vraiment les élèves, dans le désordre ; "
    "jamais « je ne sais pas » (la carte l'a déjà) ;\n"
    "- une affirmation à juger : <reponse_tableau>{\"forme\":\"vrai_faux\"}</reponse_tableau> ;\n"
    "- un calcul, un mot, une phrase, une justification : <reponse_tableau>{\"forme\":\"ecrit\"}</reponse_tableau> "
    "(une case vide où il écrit, dit ou photographie sa réponse).\n"
    "Pas de balise pour « واش فهمتي؟ » ni quand tu ne poses pas de question. La bonne réponse ne s'écrit nulle part. "
    "Quand l'élève répond, juge sa réponse comme d'habitude (« لا، … » si c'est faux)."
)

_BALISE = re.compile(r"<reponse_tableau>\s*([\s\S]*?)\s*(?:</reponse_tableau>|$)", re.IGNORECASE)

# « واش فهمتي؟ », « مفهوم؟ », « C'est clair ? » : un contrôle, pas une question qui attend une réponse à écrire.
_CONTROLE = re.compile(
    r"^\s*(?:و?اش\s+)?(?:فهمتي|فهمت|مفهوم|واضح|واضحة|ياك|صافي|نكملو|نزيدو|نمشيو|بغيتي\s+نكمل\w*)"
    r"|c'?est\s+clair|t'as\s+compris|tu\s+as\s+compris|on\s+continue|compris\s*\?",
    re.IGNORECASE,
)

_FIN_DE_PHRASE = re.compile(r"(?<=[.!؟?。])\s+|\n+")


def question_posee(texte_dit: str) -> str:
    """La dernière phrase, si c'est une question ; sinon une chaîne vide."""
    t = (texte_dit or "").strip()
    if not t or t[-1] not in "?؟":
        # une question suivie d'un emoji ou d'un « ».
        t = t.rstrip(" »\"'*")
        if not t or t[-1] not in "?؟":
            return ""
    phrases = [p.strip() for p in _FIN_DE_PHRASE.split(t) if p.strip()]
    return phrases[-1] if phrases else ""


def est_un_controle(question: str) -> bool:
    return bool(_CONTROLE.search(question or ""))


def _choix(valeurs) -> list[str]:
    vus, sortie = set(), []
    for v in valeurs or []:
        s = re.sub(r"\s+", " ", str(v or "")).strip()
        if not s or s.lower() in vus or re.fullmatch(r"(?i)je ne sais pas|ما\s*عرفتش", s):
            continue
        vus.add(s.lower())
        # une notation laissée nue (« u_{n+1} = q u_n ») : la page la rend en formule
        if "$" not in s and re.search(r"[_^]\{|[A-Za-z]_[A-Za-z0-9]|\^[0-9-]", s) and not re.search(r"[؀-ۿ]", s):
            s = f"${s}$"
        sortie.append(s[:80])
    return sortie[:5]


def lire(ai_response: str, texte_dit: str, suggestions: Optional[list[dict]] = None) -> Optional[dict]:
    """La carte à ouvrir au tableau, ou None.

    ``texte_dit`` : la réponse sans ses balises (ce que l'élève entend) ; ``suggestions`` : les boutons déjà lus.
    """
    question = question_posee(texte_dit)
    m = _BALISE.search(ai_response or "")
    if m:
        brut = m.group(1).strip()
        # une commande LaTeX écrite avec un seul « \ » (\frac, \infty, \,) n'est pas du JSON valide, ou pire
        # se lit comme un saut de page (\f) : on double ces barres avant de lire
        brut = re.sub(r"(?<!\\)\\(?=[A-Za-z]{2,}|[,;:!])", r"\\\\", brut)
        try:
            data = json.loads(brut)
        except Exception:
            # « qcm », « ecrit » écrits sans JSON
            mot = re.sub(r"[^a-z_]", "", brut.lower())
            data = {"forme": mot}
        if isinstance(data, str):
            data = {"forme": data}
        if not isinstance(data, dict):
            return None
        forme = str(data.get("forme") or data.get("type") or "").strip().lower()
        forme = re.sub(r"[\s/-]+", "_", forme)
        forme = {"vrai_ou_faux": "vrai_faux", "vraifaux": "vrai_faux", "libre": "ecrit", "écrit": "ecrit",
                 "texte": "ecrit", "choix": "qcm"}.get(forme, forme)
        if forme not in FORMES:
            return None
        carte = {"forme": forme, "question": question[:300]}
        if forme == "qcm":
            choix = _choix(data.get("choix") or data.get("choices") or data.get("options"))
            if len(choix) < 2:
                # un QCM sans choix lisibles reste une question : la case à écrire
                carte["forme"] = "ecrit"
            else:
                carte["choix"] = choix
        return carte
    # Sans balise : on déduit, seulement quand il y a vraiment une question qui attend une réponse.
    if not question or est_un_controle(question):
        return None
    choix = _choix([s.get("label") for s in (suggestions or []) if isinstance(s, dict)])
    if len(choix) >= 2:
        return {"forme": "qcm", "question": question[:300], "choix": choix, "deduite": True}
    return {"forme": "ecrit", "question": question[:300], "deduite": True}

