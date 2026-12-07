"""Le bilan de fin de séance du mode libre (07/12/2026, « un prof qui conclut »).

Un vrai prof termine par : ce qu'on a vu, ce qui est acquis, ce qu'il faut revoir, et quoi faire la prochaine fois.
Avant, l'élève quittait la séance libre sans aucune trace. Le bilan est construit à partir de ce que la séance a
réellement noté (pas par le LLM, qui pourrait inventer) :

* les notions travaillées (la compétence de chaque tour) ;
* les réponses jugées (justes / fausses) ;
* les notions « pas comprises » ou ratées et pas rattrapées ensuite — à revoir, elles reviennent au prochain salut ;
* les rappels espacés faits ;
* les photos d'exercices envoyées.
"""
from __future__ import annotations

import time
from dataclasses import dataclass, field
from typing import Optional

MAX_NOTIONS = 5


def _cle(comp: Optional[dict]) -> str:
    return f"{(comp or {}).get('deck_id')}/{(comp or {}).get('id')}" if comp and comp.get("id") else ""


@dataclass
class JournalSeance:
    debut: float = field(default_factory=time.time)
    notions: dict[str, str] = field(default_factory=dict)        # dans l'ordre où elles sont venues
    a_revoir: dict[str, str] = field(default_factory=dict)
    justes: int = 0
    fausses: int = 0
    rappels: list[dict] = field(default_factory=list)
    photos: int = 0

    def notion(self, comp: Optional[dict]) -> None:
        if (cle := _cle(comp)) and cle not in self.notions:
            self.notions[cle] = str(comp.get("label") or comp.get("id"))

    def reponse(self, comp: Optional[dict], correct: bool) -> None:
        self.notion(comp)
        cle = _cle(comp)
        if correct:
            self.justes += 1
            self.a_revoir.pop(cle, None)
        else:
            self.fausses += 1
            if cle:
                self.a_revoir[cle] = self.notions[cle]

    def pas_compris(self, comp: Optional[dict]) -> None:
        self.notion(comp)
        if cle := _cle(comp):
            self.a_revoir[cle] = self.notions[cle]

    def compris(self, comp: Optional[dict]) -> None:
        self.a_revoir.pop(_cle(comp), None)

    def rappel(self, label: str, reussi: bool) -> None:
        self.rappels.append({"label": str(label), "ok": bool(reussi)})

    @property
    def vide(self) -> bool:
        return not (self.notions or self.justes or self.fausses or self.rappels or self.photos)

    def bilan(self, maintenant: Optional[float] = None) -> dict:
        duree = max(0, int(((maintenant or time.time()) - self.debut) // 60))
        notions = list(self.notions.values())[:MAX_NOTIONS]
        a_revoir = list(self.a_revoir.values())[:3]
        if a_revoir:
            conseil = f"Demain, je te repose une question rapide sur « {a_revoir[0]} » : on la fixe à tête reposée."
        elif notions and self.justes:
            conseil = f"Bien joué ! La prochaine fois, entraîne-toi sur un exercice du bac sur « {notions[-1]} »."
        elif notions:
            conseil = f"La prochaine fois, vérifie avec une question rapide sur « {notions[-1]} »."
        else:
            conseil = "La prochaine fois, pose-moi une question de ton cours ou demande un exercice du bac."
        return {
            "duree_min": duree,
            "notions": notions,
            "justes": self.justes,
            "total": self.justes + self.fausses,
            "a_revoir": a_revoir,
            "rappels": self.rappels[:5],
            "photos": self.photos,
            "conseil": conseil,
        }
