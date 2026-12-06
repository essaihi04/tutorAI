"""Câblage des exercices du national sur le programme (05/12/2026).

Chaque exercice des 60 examens (et chaque question de restitution prise seule) est rangé dans
``backend/data/examens_cablage.json`` avec son chapitre, son cours, ses compétences (la principale d'abord) et
3 à 8 notions précises. Ce fichier est produit par ``backend/scripts/cablage_examens/construire.py`` après une
relecture des énoncés ; on ne le modifie pas à la main.

La recherche du mode libre passe d'abord par ce câblage : quand les mots du tuteur désignent des notions ou une
compétence, on ne propose que des exercices câblés dessus, classés par recouvrement des notions, puis le vrai
exercice avant la question de restitution, puis le plus récent. La recherche par mots-clés de l'énoncé ne sert
plus que de secours.
"""
from __future__ import annotations

import json
import logging
import math
import re
import unicodedata
from functools import lru_cache
from pathlib import Path
from typing import Iterable, Optional

_log = logging.getLogger(__name__)

FICHIER = Path(__file__).resolve().parent.parent.parent / "data" / "examens_cablage.json"

# Mots de la demande qui ne désignent aucune notion.
_MOTS_VIDES = set("""
a au aux avec ce ces cet cette d dans de des du en et est il elle je la le les leur leurs l lui ma me mes moi mon
ne ni nos notre on ou par pas pour qu que quel quelle qui sa se ses si son sont sur ta te tes toi ton tu un une vos
votre y c s n m j t ca cela ceci tout tous toute toutes tres plus moins bien fait faire donne donner donnez veux
veut voudrais peux peut aide aider propose proposer ouvre ouvrir montre montrer exercice exercices exo exos bac
examen examens national nationale nationaux sujet sujets question questions partie parties notion notions cours
chapitre type entrainement entrainer entraine reviser revision travailler travail sur autre nouveau nouvel
nouvelle encore simple facile difficile svt pc physique chimie math maths mathematiques mathematique
""".split())

_RE_COMPETENCE = re.compile(r"^\s*([a-z][a-z0-9_]*_[a-z0-9_]+)\s*[:/]\s*([CK]\d{1,2})\b", re.I)
_RE_DECK = re.compile(r"^\s*((?:svt|phys|pc|math)_[a-z0-9_]+)\s*[:]\s*", re.I)


# Deux écritures d'une même notion (« dosage acido-basique » = « dosage acide-base » = « titrage »).
_SYNONYMES = {"acido": "acide", "basique": "base", "titrage": "dosage", "titre": "dosage", "rlc": "rlc",
              "arn": "arn", "messager": "arnm", "radioactivite": "radioactif", "radioactive": "radioactif"}


def _norm(s: Optional[str]) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", s or "") if unicodedata.category(c) != "Mn").lower()


def _singulier(m: str) -> str:
    return m[:-1] if len(m) > 3 and m[-1] in "sx" else m


def mots(texte: Optional[str]) -> list[str]:
    """Mots porteurs d'un texte : sans accents, au singulier, sans les mots vides."""
    out = []
    for m in re.findall(r"[a-z0-9]+", _norm(texte).replace("'", " ").replace("’", " ")):
        if m in _MOTS_VIDES or len(m) < 2:
            continue
        m = _singulier(m)
        out.append(_SYNONYMES.get(m, m))
    return out


def meme_mot(a: str, b: str) -> bool:
    """« myogramme » = « myogrammes », « radioactif » = « radioactivité » ; « sommation » ≠ « consommation »."""
    if a == b:
        return True
    court = min(len(a), len(b))
    if court < 5:
        return False
    n = 0
    for x, y in zip(a, b):
        if x != y:
            break
        n += 1
    return n >= max(5, court - 3)


def cle_unite(exam_id: str, exercise_name: Optional[str], part_name: Optional[str],
              question_index: Optional[int] = None) -> str:
    """Clé d'une unité : examen + exercice + partie ; + index de la question quand il n'y a pas d'exercice
    (restitution des connaissances, questions indépendantes prises une par une)."""
    cle = f"{exam_id}|{exercise_name or ''}|{part_name or ''}"
    return cle if exercise_name else f"{cle}|{question_index}"


def extraire_competence(requete: Optional[str]) -> tuple[Optional[str], str]:
    """« svt_ch2_role_muscle_strie_squelettique:K3 myogramme sommation » → (« deck/K3 », « myogramme sommation »).

    Accepte « deck:C1 » et « deck/C1 » ; un identifiant de cours seul (« phys_ch6_dipole_RC: charge ») vise le
    chapitre (« deck »)."""
    texte = requete or ""
    m = _RE_COMPETENCE.match(texte)
    if m:
        return f"{m.group(1)}/{m.group(2).upper()}", texte[m.end():].strip(" :,-")
    m = _RE_DECK.match(texte)
    if m:
        return m.group(1), texte[m.end():].strip(" :,-")
    return None, texte


class _Cablage:
    def __init__(self, data: dict):
        self.chapitres: dict = data.get("chapitres") or {}
        self.libelles: dict = data.get("competences") or {}
        self.entrees: dict[str, dict] = {}
        for e in data.get("exercices") or []:
            e = dict(e)
            e["_notions"] = [mots(n) for n in e.get("notions") or []]
            e["_notions"] = [n for n in e["_notions"] if n]
            faible = set()
            for ch in e.get("chapitres") or []:
                faible.update(mots((self.chapitres.get(ch) or {}).get("titre")))
            for c in e.get("competences") or []:
                faible.update(m for m in mots(self.libelles.get(c)) if len(m) >= 5)
            e["_faible"] = sorted(faible)
            e["_titre"] = mots((self.chapitres.get(e.get("chapitre") or "") or {}).get("titre"))
            self.entrees[e["cle"]] = e
        n = max(len(self.entrees), 1)
        df: dict[str, int] = {}
        df_f: dict[str, int] = {}
        for e in self.entrees.values():
            for m in {m for nn in e["_notions"] for m in nn}:
                df[m] = df.get(m, 0) + 1
            for m in set(e["_faible"]):
                df_f[m] = df_f.get(m, 0) + 1
        self.idf = {m: math.log(1 + n / d) for m, d in df.items()}
        self.idf_f = {m: math.log(1 + n / d) for m, d in df_f.items()}
        self._idf_q: dict[str, float] = {}

    # ------------------------------------------------------------------ #
    def sujet_du_chapitre(self, chapitre: Optional[str]) -> Optional[str]:
        ch = self.chapitres.get(chapitre or "")
        if not ch:
            return None
        if ch["matiere"] == "svt":
            return "SVT"
        if ch["matiere"] == "maths":
            return "Mathématiques"
        return "Chimie" if ch.get("domaine") == "chimie" else "Physique"

    def competence_connue(self, competence: Optional[str]) -> Optional[str]:
        """« deck/K3 » et « deck/C3 » désignent la même compétence : les cours de maths numérotent en K, les
        autres en C ; le tuteur peut se tromper de lettre."""
        if not competence or "/" not in competence or competence in self.libelles:
            return competence
        deck, cid = competence.split("/", 1)
        autre = f"{deck}/{'C' if cid[:1].upper() == 'K' else 'K'}{cid[1:]}"
        return autre if autre in self.libelles else competence

    def idf_requete(self, qm: str) -> float:
        """Rareté d'un mot de la demande : le nombre d'unités dont une notion le contient, sous toutes ses formes
        (« pollution » touche « pollution » et « polluant » : même poids pour les deux)."""
        if qm not in self._idf_q:
            df = sum(1 for e in self.entrees.values() if any(meme_mot(qm, m) for nn in e["_notions"] for m in nn))
            self._idf_q[qm] = math.log(1 + len(self.entrees) / df) if df else 0.0
        return self._idf_q[qm]

    def _faible(self, mots_e: list[str], q: Iterable[str], poids: float) -> float:
        return sum(poids * max((self.idf_f.get(m, 0.0) for m in mots_e if meme_mot(qm, m)), default=0.0) for qm in q)

    def score(self, e: dict, q: list[str]) -> float:
        """Recouvrement pondéré : chaque mot de la demande rapporte la rareté du mot de notion qu'il touche ;
        une notion de plusieurs mots touchée en entier rapporte en plus ; le titre du chapitre principal et le
        libellé des compétences comptent peu (ils départagent « cinétique » entre le chapitre de la cinétique et
        un exercice de dosage qui la croise)."""
        fort = 0.0
        touches: set[str] = set()
        pris = set()
        for qm in q:
            vu = False
            for nn in e["_notions"]:
                for m in nn:
                    if meme_mot(qm, m):
                        touches.add(m)
                        vu = True
            if vu:
                pris.add(qm)
                fort += self.idf_requete(qm)
        titre = self._faible(e["_titre"], q, 0.4)
        if not fort:
            return self._faible(e["_faible"], q, 0.3) + titre
        bonus = sum(0.5 * sum(self.idf.get(m, 0.0) for m in nn)
                    for nn in e["_notions"] if len(nn) >= 2 and all(m in touches for m in nn))
        return fort + bonus + titre + self._faible(e["_faible"], [qm for qm in q if qm not in pris], 0.3)

    def classer(self, requete: str, cles: Iterable[str], competence: Optional[str] = None,
                indice: Optional[str] = None, chapitre_seul: bool = False) -> list[tuple[float, dict]]:
        """Les unités câblées de ``cles`` qui répondent à la demande, la meilleure d'abord. Liste vide : la
        demande ne désigne aucune notion ni compétence connue (la recherche par mots-clés prend le relais).

        Compétence visée : seules les unités qui la servent (la principale d'abord) ; si aucune ne touche les
        mots de la demande, on élargit au chapitre de la compétence (le tuteur s'est trompé de numéro), puis, si
        rien n'y est câblé, on retombe sur la recherche par notions."""
        q = mots(requete)
        candidates = [self.entrees[c] for c in cles if c in self.entrees]
        competence = self.competence_connue(competence)
        indice = self.competence_connue(indice)
        if competence:
            deck = competence.split("/")[0]
            du_chapitre = [e for e in candidates if deck in (e.get("chapitres") or [])]
            vises = [e for e in du_chapitre if competence in (e.get("competences") or [])] if "/" in competence else []
            notes = {e["cle"]: (self.score(e, q) if q else 0.0) for e in du_chapitre}
            if not vises or (q and not any(notes[e["cle"]] > 0 for e in vises)
                             and any(notes[e["cle"]] > 0 for e in du_chapitre)):
                vises = [e for e in du_chapitre if not q or notes[e["cle"]] > 0] or du_chapitre
            if vises:
                out = []
                for e in vises:
                    s = notes[e["cle"]]
                    if "/" in competence and e.get("competence_principale") == competence:
                        s += 1.0
                    elif competence in (e.get("competences") or []):
                        s += 0.5
                    elif indice and indice in (e.get("competences") or []):
                        s += 0.5          # chapitre visé par la compétence du tour : la sienne d'abord
                    elif e.get("chapitre") == deck:
                        s += 0.3
                    out.append((s, e))
                return self._trier(out, q, principal=deck if chapitre_seul else None)
        if not q:
            return []
        out = []
        for e in candidates:
            s = self.score(e, q)
            if s <= 0:
                continue
            if indice and indice in (e.get("competences") or []):
                s += 0.3
            out.append((s, e))
        return self._trier(out, q)

    @staticmethod
    def central(e: dict, q: list[str]) -> bool:
        """La demande touche l'une des deux premières notions de l'unité (celles qui la résument)."""
        return any(meme_mot(qm, m) for nn in e["_notions"][:2] for m in nn for qm in q)

    @staticmethod
    def couverture(e: dict, q: list[str]) -> float:
        """Part des notions de l'unité que la demande touche : à recouvrement égal, l'unité qui n'est faite que
        de ce qui est demandé passe devant celle qui en contient beaucoup d'autres."""
        if not e["_notions"]:
            return 0.0
        return sum(1 for nn in e["_notions"] if all(any(meme_mot(qm, m) for qm in q) for m in nn)) / len(e["_notions"])

    def _trier(self, out: list[tuple[float, dict]], q: Optional[list[str]] = None,
               principal: Optional[str] = None) -> list[tuple[float, dict]]:
        """06/12/2026 (l'utilisateur : « exercice de limites » ouvrait une partie de suites qui finit par « déterminer
        sa limite » ; « acide-base » ouvrait un exercice de piles) : quand la demande ne nomme que le chapitre, les
        unités dont c'est le chapitre PRINCIPAL passent devant celles qui ne font que l'effleurer (une demande faite
        de notions précises garde l'ordre de ses notions).

        Puis recouvrement des notions, puis vrai exercice avant question de restitution, puis l'unité dont la
        notion demandée est centrale, puis la mieux couverte par la demande, puis la plus récente (session
        normale d'abord)."""
        q = q or []
        return sorted(out, key=lambda x: (bool(principal) and x[1].get("chapitre") != principal,
                                          -round(x[0], 2), x[1].get("type") != "exercice", not self.central(x[1], q),
                                          -round(self.couverture(x[1], q), 2),
                                          -(x[1].get("annee") or 0), x[1].get("session") != "normale"))


@lru_cache(maxsize=1)
def cablage() -> Optional[_Cablage]:
    try:
        data = json.loads(FICHIER.read_text(encoding="utf-8"))
    except FileNotFoundError:
        _log.warning("[Cablage] %s introuvable : recherche par mots-clés seulement", FICHIER)
        return None
    except Exception as e:  # fichier abîmé : on garde la recherche historique
        _log.error("[Cablage] lecture impossible de %s : %s", FICHIER, e)
        return None
    return _Cablage(data)


def matiere_du_deck(competence: Optional[str]) -> str:
    """« math_ch5_fonctions_ln/K5 » → « maths » ; svt_ → svt ; phys_/chem_ → pc (comme le câblage) ; sinon ""."""
    deck = str(competence or "").split("/")[0].split(":")[0]
    for prefixe, matiere in (("svt", "svt"), ("math", "maths"), ("phys", "pc"), ("chem", "pc")):
        if deck.startswith(prefixe):
            return matiere
    return ""


def au_national(demande: Optional[str], matiere: str = "") -> Optional[dict]:
    """L'unité du national dont la demande nomme une notion, ou None (05/12/2026).

    Essai réel en prod : « exercice du bac sur le pergélisol » — le tuteur répondait « hors programme », alors que
    le pergélisol est tombé au national 2026. Une notion du national est dans le programme : c'est la preuve qu'on
    donne au tuteur. Exigé : la demande touche EN ENTIER une notion de l'unité, et cette notion est rare dans la
    banque (un mot comme « exercice » ou « ATP » ne suffit pas).

    ``matiere`` (06/12/2026, prod) : seulement les unités de cette matière — « limites logarithme croissances
    comparées » (maths) touchait une notion d'un examen de SVT 2025 par « croissance »."""
    c = cablage()
    q = mots(demande)
    if c is None or not q:
        return None
    meilleur, note_max = None, 0.0
    for e in c.entrees.values():
        if matiere and e.get("matiere") != matiere:
            continue
        entieres = [nn for nn in e["_notions"] if all(any(meme_mot(qm, m) for qm in q) for m in nn)]
        if not entieres:
            continue
        rarete = max(sum(c.idf.get(m, 0.0) for m in nn) for nn in entieres)
        if rarete < 3.0:
            continue
        note = c.score(e, q) + (0.5 if e.get("type") == "exercice" else 0.0) + 0.01 * (e.get("annee") or 0) / 100
        if note > note_max:
            meilleur, note_max = e, note
    return meilleur


def meme_chapitre(unite: Optional[dict], competence: Optional[str]) -> bool:
    """L'unité du national est-elle câblée sur le chapitre (cours) de cette compétence ? (06/12/2026)"""
    deck = str(competence or "").split("/")[0]
    if not unite or not deck:
        return False
    return deck in (unite.get("chapitres") or []) or any(
        str(x).split("/")[0] == deck for x in unite.get("competences") or [])


def chapitre_touche(competence: Optional[str], demande: Optional[str]) -> bool:
    """Les mots touchent-ils au moins une unité câblée sur le chapitre de cette compétence ? (06/12/2026)

    Banc sur tous les cours : « Qr dans l'état initial », « régime permanent » nommaient une notion d'un exercice
    d'un autre chapitre et la compétence du tuteur (état d'équilibre, dipôle RL) était écartée. Elle ne l'est plus
    que si ses propres exercices ne répondent à AUCUN mot de la demande (« pergélisol » pour le muscle)."""
    c = cablage()
    q = mots(demande)
    deck = str(competence or "").split("/")[0]
    if c is None or not q or not deck:
        return False
    return any(c.score(e, q) > 0 for e in c.entrees.values() if meme_chapitre(e, deck))


def competence_nomme(competence: Optional[str], demande: Optional[str]) -> bool:
    """Une unité câblée sur cette compétence (ou ce chapitre) a-t-elle une notion nommée EN ENTIER par la demande ?"""
    c = cablage()
    q = mots(demande)
    if c is None or not q or not competence:
        return False
    deck = competence.split("/")[0]
    for e in c.entrees.values():
        comps = e.get("competences") or []
        if competence in comps or ("/" not in competence and any(str(x).split("/")[0] == deck for x in comps)):
            if any(all(any(meme_mot(qm, m) for qm in q) for m in nn) for nn in e["_notions"]):
                return True
    return False
