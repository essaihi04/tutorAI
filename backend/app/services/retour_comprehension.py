"""Raccourcis « J'ai compris » / « Pas compris » du mode libre (06/12/2026, demande de l'utilisateur).

« Ajouter des raccourcis dans le mode libre pour savoir si l'élève a compris ou pas, pour brancher avec la méthode qui
marche bien. » Le bouton envoie une phrase fixe (le texte reste lisible dans la discussion) ; le serveur la reconnaît :

- le retour entre dans le suivi des acquis avec la MÉTHODE de la dernière figure montrée (croquis, animation, scène,
  manipulable…) et la compétence du tour : « compris » compte comme une réussite de cette méthode, « pas compris » comme
  un échec sur cette compétence. `suivi_acquis.methode_a_essayer` en tient compte dès le tour suivant (et les séances
  d'après) : la méthode qui a marché remonte, celle qui a échoué ici n'est plus proposée en premier ;
- le tour reste sur la MÊME compétence (la phrase du bouton ne parle d'aucune notion) ;
- une consigne dit au tuteur quoi faire : réexpliquer autrement, avec l'autre approche et une autre figure de la banque,
  ou vérifier d'une question courte puis avancer.
"""
from __future__ import annotations

import re
import time
from typing import Optional

COMPRIS = "✅ J'ai compris"
PAS_COMPRIS = "❓ Je n'ai pas compris"

_RE_PAS = re.compile(r"^\s*❓?\s*(?:je\s+n'?ai\s+pas\s+compris|pas\s+compris)\s*[.!]*\s*$", re.IGNORECASE)
_RE_OUI = re.compile(r"^\s*✅?\s*(?:j'?ai\s+compris|compris)\s*[.!]*\s*$", re.IGNORECASE)

NOMS = {"croquis": "le croquis", "schema": "le schéma", "animation": "l'animation", "scene": "la scène animée",
        "manipulable": "la simulation à manipuler", "modele3d": "le modèle 3D", "image": "l'image"}


def lire(texte: str) -> Optional[str]:
    """« pas_compris », « compris » ou None (une phrase ordinaire de l'élève)."""
    t = (texte or "").replace("’", "'").strip()
    if _RE_PAS.match(t):
        return "pas_compris"
    if _RE_OUI.match(t):
        return "compris"
    return None


#: (07/12/2026) « ما فهمتش » tapé ou dit au micro, pas seulement le bouton : l'élève parle comme à un prof.
_RE_PAS_LIBRE = re.compile(
    r"(?:je\s+n'?\s*ai\s+pas\s+(?:bien\s+|tr[eè]s\s+bien\s+)?compris|j'?\s*ai\s+pas\s+(?:bien\s+)?compris"
    r"|j'?\s*ai\s+rien\s+compris|je\s+(?:ne\s+)?comprends?\s+(?:pas|rien)|pas\s+compris|c'?\s*est\s+pas\s+clair"
    r"|je\s+suis\s+perdue?|ما\s*فهمتش|ما\s*فهمت\s+(?:والو|حتى\s+حاجة|مزيان)|ما\s*فاهمش|ماشي\s+واضح|لم\s+[أا]فهم"
    r"|ma\s*fh[ae]?m(?:t|e?t)\s*(?:ch|sh|walo)|mafh[ae]?mt?ch)",
    re.IGNORECASE)
#: les mots qui peuvent accompagner « pas compris » sans désigner une AUTRE notion
_REMPLISSAGE = {
    "ca", "ça", "cela", "ce", "c'est", "la", "le", "les", "l", "de", "du", "des", "un", "une", "partie", "truc", "chose",
    "dernier", "derniere", "dernière", "encore", "bien", "rien", "stp", "svp", "prof", "monsieur", "explique", "réexplique",
    "reexplique", "refais", "redis", "moi", "là", "la-bas", "toujours", "vraiment", "trop", "désolé", "desole", "et", "mais",
    "هادي", "هادشي", "هاد", "شي", "عاود", "شرح", "ليا", "عافاك", "أستاذ", "استاذ", "والو", "مزيان", "بزاف", "حتى", "حاجة",
    "walo", "had", "hadi", "3afak", "3awd", "chr7", "liya", "ustad",
}


def lire_libre(texte: str) -> Optional[str]:
    """« pas_compris » pour une phrase libre (« ما فهمتش هادي », « j'ai pas compris là ») qui ne nomme pas d'autre
    notion ; None sinon (« je n'ai pas compris la loi de Newton » est une NOUVELLE demande, pas un retour)."""
    t = (texte or "").replace("’", "'").strip()
    m = _RE_PAS_LIBRE.search(t)
    if not m or len(t) > 120:
        return None
    reste = (t[:m.start()] + " " + t[m.end():]).lower()
    mots = [w for w in re.findall(r"[\w'\u0600-\u06FF]+", reste) if w.strip("'") and w.strip("'") not in _REMPLISSAGE]
    return "pas_compris" if len(mots) <= 1 else None


def evenement(comp: dict, methode: str, compris: bool) -> dict:
    """Le retour, au format du suivi des acquis (même forme qu'une réponse jugée du mode libre)."""
    from app.services import fiche_libre
    return {**fiche_libre.evenement_libre(comp, methode, "Raccourci « " + (COMPRIS if compris else PAS_COMPRIS) + " »",
                                          "", compris, 1, f"retour-{time.time_ns()}"),
            "source": "raccourci"}


def consigne(retour: str, methode_montree: str = "", methode: Optional[dict] = None, cycle: int = 1) -> str:
    """Ce que le tuteur fait de ce retour, ajouté à la préparation du tour.

    `cycle` (07/12/2026) : la n-ième fois de suite que l'élève ne comprend pas la MÊME notion. Comme un prof : une
    autre entrée d'abord, puis un exemple chiffré pas à pas, puis l'essentiel au cahier et on y revient demain — on ne
    tourne pas en rond."""
    vue = NOMS.get(methode_montree or "", "")
    if retour == "pas_compris" and cycle == 2:
        return ("\n\nRETOUR DE L'ÉLÈVE : il n'a TOUJOURS PAS compris (2e fois sur cette notion). Change complètement de "
                "porte : un EXEMPLE CONCRET avec des chiffres simples, raisonné à voix haute étape par étape, une idée par "
                "phrase, des phrases très courtes ; relie-le ensuite à la figure. Puis UNE question JUMELLE très simple "
                "(même notion, autres valeurs ou autre forme), jamais la même question. Rassure-le : c'est normal de bloquer.")
    if retour == "pas_compris" and cycle >= 3:
        return ("\n\nRETOUR DE L'ÉLÈVE : 3e « pas compris » sur la même notion. Ne réexplique plus longuement : donne "
                "l'idée essentielle en DEUX phrases avec la relation du cours, puis UNE phrase à écrire au cahier (en "
                "français, au tableau). Dis-lui que c'est normal, que la notion est notée et qu'on la reprendra demain à "
                "tête reposée (rappel). Propose ensuite de vérifier un PRÉREQUIS plus simple ou de passer à autre chose ; "
                "pas de nouvelle question difficile.")
    if retour == "compris":
        return ("\n\nRETOUR DE L'ÉLÈVE (bouton) : il dit avoir COMPRIS" + (f" avec {vue}" if vue else "") + ". "
                "Ne réexplique pas. Une phrase courte pour l'encourager, puis UNE question courte qui vérifie "
                "vraiment (pas « tu as compris ? »), ou, s'il l'a déjà réussie, la notion suivante du cours.")
    autre = (methode or {}).get("d_abord") or (methode or {}).get("sinon") or ""
    if autre and autre == methode_montree:
        autre = (methode or {}).get("sinon") or ""
    return ("\n\nRETOUR DE L'ÉLÈVE (bouton) : il n'a PAS COMPRIS" + (f" l'explication avec {vue}" if vue else "")
            + ". Réexplique la MÊME notion AUTREMENT : une autre entrée, plus simple, un exemple concret de la vie, "
            + (f"avec {NOMS.get(autre, autre)} (choisis-la dans la banque ci-dessous)" if autre
               else "avec une AUTRE figure de la banque ci-dessous")
            + (", pas de nouveau " + vue if vue else "") + ". Ne répète pas tes phrases d'avant ; "
            "une idée à la fois, puis une question très simple pour voir si ça passe.")
