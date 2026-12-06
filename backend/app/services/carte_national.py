"""Carte du national : le tuteur parle des examens marocains avec des faits vérifiés (06/12/2026).

Demande de l'utilisateur : que le tuteur, en mode libre et dans le cours, soit un vrai spécialiste du programme et des
examens nationaux, sans inventer. Pas de RAG par ressemblance : on sait de quelle compétence on parle (câblage des
cours et des examens), on donne au tuteur la fiche EXACTE de cette compétence, tirée des sujets
(``data/carte_national.json``, ``scripts/carte_national/construire.py``), avec une règle : une année, une session, un
barème ou une fréquence ne se citent que s'ils sont dans la fiche. ``annees_hors_carte`` contrôle ensuite la réponse.
"""
from __future__ import annotations

import json
import logging
import re
import unicodedata
from pathlib import Path
from typing import Iterable, Optional

_log = logging.getLogger(__name__)

FICHIER = Path(__file__).resolve().parent.parent.parent / "data" / "carte_national.json"
_cache: dict = {"mtime": None, "carte": None}

_VIDES = {"le", "la", "les", "un", "une", "des", "de", "du", "d", "l", "et", "ou", "en", "a", "au", "aux", "par", "pour",
          "sur", "dans", "avec", "son", "sa", "ses", "est", "que", "qui", "on", "ce", "cette", "il", "elle"}


def charger() -> Optional[dict]:
    """La carte, relue si le fichier change ; None si elle manque ou est illisible (le tuteur fait sans)."""
    try:
        m = FICHIER.stat().st_mtime
    except OSError:
        return None
    if _cache["mtime"] != m:
        try:
            _cache["carte"] = json.loads(FICHIER.read_text(encoding="utf-8"))
        except Exception as e:  # noqa: BLE001
            _log.warning("[Carte national] illisible : %s", e)
            _cache["carte"] = None
        _cache["mtime"] = m
    return _cache["carte"]


def _mots(texte: str) -> set[str]:
    t = unicodedata.normalize("NFD", str(texte or "").lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return {m[:7] for m in re.findall(r"[a-z]{3,}", t) if m not in _VIDES}


def chapitre_de(id_cours_ou_competence: str) -> str:
    """« phys_ch6_dipole_RC/C3 » → « phys_ch6_dipole_RC »."""
    return str(id_cours_ou_competence or "").split("/")[0].strip()


def choisir(chapitre: str, texte: str = "", competences: Iterable[str] = (), n: int = 2) -> list[str]:
    """Les compétences à détailler : celles données (si la carte les connaît), sinon celles du chapitre qui collent
    le mieux au texte (la diapositive, la question), à égalité les plus fréquentes au national."""
    carte = charger() or {}
    C = carte.get("competences") or {}
    donnees = [c for c in competences if c in C and C[c].get("questions")]
    if donnees:
        return donnees[:n]
    liste = ((carte.get("chapitres") or {}).get(chapitre) or {}).get("competences") or []
    mots = _mots(texte)
    if not mots:
        return []
    notes = []
    for rang, c in enumerate(liste):
        v = C.get(c) or {}
        base = _mots(v.get("nom", "") + " " + " ".join(f["texte"] for f in v.get("formulations") or []))
        commun = len(mots & base)
        if commun >= 2 or (commun == 1 and len(mots) <= 3):
            notes.append((commun, -rang, c))
    return [c for *_, c in sorted(notes, reverse=True)[:n]]


def _ligne_competence(cid: str, v: dict) -> str:
    morceaux = [f"- « {v['nom']} » : {v['questions']} question{'s' if v['questions'] > 1 else ''} au national"]
    if v.get("annees"):
        morceaux.append(f" ({', '.join(v['annees'])})")
    if v.get("points_moyen"):
        pts = format(v["points_moyen"], "g").replace(".", ",")
        morceaux.append(f", environ {pts} pt par question")
    lignes = ["".join(morceaux) + "."]
    if v.get("verbes"):
        lignes.append(f"  Consignes du sujet : {', '.join(v['verbes'])}.")
    for f in (v.get("formulations") or [])[:2]:
        lignes.append(f"  Formulation ({f['ou']}) : « {f['texte']} »")
    att = v.get("attendus") or {}
    if att.get("lignes"):
        lignes.append(f"  Ce que la correction attend ({att['ou']}) : " + " ; ".join(att["lignes"][:4]))
    for p in (v.get("pieges") or [])[:2]:
        if isinstance(p, dict):
            lignes.append(f"  Piège relevé à la correction ({p.get('ou')}) : {p.get('texte')}")
        else:
            lignes.append(f"  Piège relevé à la correction : {p}")
    return "\n".join(lignes)


def bloc_prompt(chapitre: str, texte: str = "", competences: Iterable[str] = (), n: int = 2) -> str:
    """Le bloc à mettre dans la consigne du tuteur ; vide si la carte ne connaît pas le chapitre."""
    carte = charger()
    if not carte:
        return ""
    competences = [c for c in competences if c]
    chapitre = chapitre_de(chapitre) or (chapitre_de(competences[0]) if competences else "")
    ch = (carte.get("chapitres") or {}).get(chapitre)
    if not ch:
        return ""
    C = carte["competences"]
    choisies = choisir(chapitre, texte, competences, n)
    a0, a1 = (carte.get("annees") or [None, None])[:2]
    tete = (f"CE QUE DEMANDE L'EXAMEN NATIONAL (carte tirée des {carte.get('sujets')} sujets nationaux {a0}-{a1}, "
            f"N = normale, R = rattrapage) :\nChapitre « {ch.get('titre')} » : ")
    if ch.get("exercices"):
        tete += f"présent dans {ch['exercices']} exercices ({', '.join(ch.get('annees') or [])})."
    else:
        tete += "aucun exercice du national dans la carte."
    corps = [_ligne_competence(c, C[c]) for c in choisies]
    if not choisies:
        autres = [C[c]["nom"] for c in (ch.get("competences") or [])[:3] if c in C]
        if autres:
            corps.append("Les plus demandées : " + " ; ".join(f"« {x} »" for x in autres) + ".")
    regle = ("RÈGLE : tu ne cites une année, une session, un barème ou un nombre d'apparitions QUE s'il est écrit "
             "ci-dessus ; sinon tu dis que tu n'as pas le chiffre exact. N'en parle que si c'est utile à l'élève (une "
             "phrase : « ça tombe au national, en 2024 R on demandait … »), pas à chaque réponse. Explique avec les "
             "mots et les attendus du sujet ci-dessus, et mets l'élève en garde contre le piège quand il s'applique.")
    return "\n\n" + "\n".join([tete, *corps, regle])


def annees_autorisees(chapitre: str, competences: Iterable[str] = ()) -> set[int]:
    carte = charger() or {}
    ans = set()
    for a in ((carte.get("chapitres") or {}).get(chapitre_de(chapitre)) or {}).get("annees") or []:
        ans.add(int(a.split()[0]))
    for c in competences:
        for a in ((carte.get("competences") or {}).get(c) or {}).get("annees") or []:
            ans.add(int(a.split()[0]))
    return ans


_ANNEE_BAC = re.compile(r"(?:bac|national|examen|session|normale|rattrapage|tomb|سنة|امتحان|الوطني)[^.\n]{0,40}?\b(20[12]\d)\b"
                        r"|\b(20[12]\d)\b[^.\n]{0,25}?(?:normale|rattrapage|\bN\b|\bR\b|national|bac)", re.IGNORECASE)


def annees_hors_carte(reponse: str, chapitre: str, competences: Iterable[str] = ()) -> list[int]:
    """Les années d'examen citées par le tuteur qui ne sont pas dans la carte de ce chapitre (contrôle, journal)."""
    permises = annees_autorisees(chapitre, competences)
    if not permises:
        return []
    vues = {int(a or b) for a, b in _ANNEE_BAC.findall(str(reponse or ""))}
    return sorted(vues - permises)


# ── Questions et exercices « type bac » (06/12/2026) ──────────────────────────────────────────────────────────────
# Demande de l'utilisateur : le tuteur, spécialiste du bac, crée lui-même des questions et des exercices comme le
# national. Il reçoit un VRAI exercice du national sur la compétence comme modèle (structure, consignes, barème) et en
# fabrique un nouveau, avec des données nouvelles qu'il vérifie. « Un exercice du bac » (un vrai sujet) reste
# <exam_exercise> ; « un exercice COMME le bac », « un nouveau », « بحال الباك » passe ici.

_NOM_EXO = re.compile(r"\b(exercices?|exos?|questions?|contr[oô]le|devoir|probl[eè]me)\b|تمرين|تمارين|سؤال|أسئلة|اسئلة|تمارن", re.IGNORECASE)
_CREER = re.compile(
    r"comme (le|au|les|à l'|a l')\s?(bac|national|examen)|type (bac|national|examen)|genre (bac|national)"
    r"|style (bac|national)|fa[cç]on (bac|national)|\b(bhal|b7al) (l ?)?(bac|national)|\binvent|\bcr[ée]{1,2}(r|s)?\b"
    r"|\bfabrique|بحال (ال)?(باك|بكالوريا|امتحان|الوطني)|كيف (ال)?(باك|امتحان)|صاوب|اخترع",
    re.IGNORECASE)
#: mots faibles : « un nouvel exercice », « similaire » — sauf s'il parle d'un VRAI sujet (« du bac », « de 2019 »)
_NOUVEAU = re.compile(r"\bnouve(au|l|lle|aux|lles)\b|\bsimilaire|\bpareil|\bm[êe]me (type|genre)|جديد|نفس (ال)?(نوع|طريقة)",
                      re.IGNORECASE)
_SUJET_REEL = re.compile(r"\b(du|au|d'un|de l'|des) (bac|national|examen)|\b20[12]\d\b|من (ال)?(باك|امتحان)|ديال (ال)?(باك|امتحان)",
                         re.IGNORECASE)


def demande_de_creation(texte: str) -> bool:
    """Vrai si l'élève demande une question ou un exercice à INVENTER sur le modèle du bac (pas un vrai sujet)."""
    t = str(texte or "")
    if not _NOM_EXO.search(t):
        return False
    return bool(_CREER.search(t) or (_NOUVEAU.search(t) and not _SUJET_REEL.search(t)))


_banque = None


def _questions_de(exam_id: str, exercice: str) -> list[dict]:
    global _banque
    if _banque is None:
        from app.services.exam_bank_service import ExamBankService
        _banque = ExamBankService()
        _banque._ensure_loaded()  # noqa: SLF001
    qs = [q for q in _banque._questions  # noqa: SLF001
          if q.get("exam_id") == exam_id and str(q.get("exercise_name") or q.get("part_name") or "").startswith(exercice)]
    return sorted(qs, key=lambda q: q.get("question_index") or 0)


def _court(t: str, n: int) -> str:
    t = re.sub(r"\s+", " ", str(t or "")).strip()
    return t if len(t) <= n else t[:n].rsplit(" ", 1)[0] + "…"


def modele_exercice(cid: str, max_questions: int = 8) -> str:
    """Un vrai exercice du national sur cette compétence, en résumé : situation, questions numérotées, barème."""
    v = ((charger() or {}).get("competences") or {}).get(cid) or {}
    for ex in v.get("exemples") or []:
        try:
            qs = _questions_de(ex["exam_id"], ex["exercice"])
        except Exception as e:  # noqa: BLE001
            _log.warning("[Carte national] modèle introuvable : %s", e)
            return ""
        if not qs:
            continue
        total = sum(float(q.get("points") or 0) for q in qs)
        lignes = [f"MODÈLE RÉEL — national {ex['annee']} {'rattrapage' if ex['session'] == 'R' else 'normale'}, "
                  f"{ex['exercice']} ({format(total, 'g').replace('.', ',')} pt, {len(qs)} questions) :",
                  f"Situation : {_court(qs[0].get('exercise_context') or qs[0].get('intro_partie') or '', 600)}"]
        for i, q in enumerate(qs[:max_questions], 1):
            pts = format(float(q.get("points") or 0), "g").replace(".", ",")
            lignes.append(f"  {i}. {_court(q.get('content'), 220)} ({pts} pt)")
        if len(qs) > max_questions:
            lignes.append(f"  … et {len(qs) - max_questions} autres questions.")
        return "\n".join(lignes)
    return ""


CONSIGNE_CREATION = """L'ÉLÈVE DEMANDE UNE QUESTION OU UN EXERCICE « TYPE BAC » À CRÉER : n'ouvre PAS un vrai sujet (pas de
<exam_exercise>) ; crée-le toi-même, en vrai spécialiste du national marocain, sur le modèle ci-dessous :
- même structure qu'au national : une courte situation (expérience, montage, document) avec des données chiffrées
  NOUVELLES et réalistes (unités, ordres de grandeur, chiffres significatifs), puis des questions numérotées (1, 2.a,
  2.b…) du plus simple au plus difficile, chacune avec son barème en points ; pour UNE question demandée : une seule,
  avec son barème ;
- les consignes du sujet (les verbes ci-dessus : déterminer, montrer que, vérifier que, déduire…) et ses attendus ;
- jamais les données ni le texte du modèle : un autre cas, d'autres valeurs ;
- construis-le À L'ENVERS, comme les concepteurs du sujet : choisis d'abord les résultats (valeurs rondes, réalistes),
  puis calcule les données à partir d'eux ; ensuite refais chaque question avec les seules données de l'énoncé : une
  même grandeur a UNE valeur dans tout l'exercice, chaque « vérifier que … » est vrai, la somme des points = le
  total annoncé ; rien hors du programme du chapitre ;
- dis que c'est un exercice d'entraînement « type bac » fait pour lui, jamais un vrai sujet ni une année ;
- ne donne pas les réponses, ni à l'oral ni au tableau (au tableau : la situation, les données et les questions,
  jamais un résultat) : il répond question par question, tu corriges comme au barème."""


def bloc_creation(chapitre: str, texte: str = "", competences: Iterable[str] = ()) -> str:
    """La consigne de création et le modèle réel, à ajouter après ``bloc_prompt`` quand l'élève en demande un."""
    competences = [c for c in competences if c]
    cids = choisir(chapitre_de(chapitre) or (chapitre_de(competences[0]) if competences else ""), texte, competences, 1)
    if not cids:
        ch = ((charger() or {}).get("chapitres") or {}).get(chapitre_de(chapitre)) or {}
        cids = (ch.get("competences") or [])[:1]
    modele = modele_exercice(cids[0]) if cids else ""
    return "\n\n" + CONSIGNE_CREATION + ("\n" + modele if modele else "")
