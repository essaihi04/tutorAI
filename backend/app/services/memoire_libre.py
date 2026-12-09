"""La mémoire de l'élève dans le mode libre (07/12/2026, « un prof qui connaît son élève »).

Le mode cours avait déjà une mémoire longue (services/memoire_longue.py) : l'échelle des rappels espacés J+1, J+3, J+7,
J+21, puis avant l'examen. Le mode libre ne s'en servait pas : il ne disait jamais « la dernière fois tu bloquais sur le
dipôle RC », et un rappel dû n'y était jamais posé. Ce module fait le pont, sans nouvelle donnée : tout vient du suivi des
acquis (`suivi_acquis.lire`), où les réponses du cours ET du mode libre sont déjà notées.

* `souvenirs` : les rappels dus dans les matières de l'élève (les plus en retard d'abord) et les notions récemment
  ratées ou « pas comprises » (dernière réponse fausse, moins de trois semaines) ;
* `bloc_ouverture` : la consigne du salut — UN souvenir précis, proposé, jamais imposé ;
* `suggestion_rappel` / `rappel_demande` : le bouton « Rappel » de l'accueil et sa reconnaissance par le serveur ;
* `consigne_rappel` / `evenement_rappel` : le tuteur pose la question du cours telle quelle, et le résultat fait monter
  ou redescendre la compétence sur l'échelle, exactement comme un rappel du mode cours.
"""
from __future__ import annotations

import re
import unicodedata
from datetime import datetime
from typing import Iterable, Optional

from app.services import memoire_longue as ml

#: matière de l'accès (subject_access_service) → matière de la mémoire longue (physique et chimie vont ensemble)
MATIERE_MEMOIRE = {"physique": "physique-chimie", "chimie": "physique-chimie", "physique-chimie": "physique-chimie",
                   "svt": "svt", "mathematiques": "mathematiques"}
TOUTES = ("physique-chimie", "svt", "mathematiques")

JOURS_A_REPRENDRE = 21
MAX_RAPPELS, MAX_A_REPRENDRE = 3, 3
#: un rappel posé qui ne reçoit pas de réponse jugée dans ces tours est abandonné (l'élève est passé à autre chose)
TOURS_MAX_RAPPEL = 3

PREFIXE_RAPPEL = "Rappel du jour : pose-moi la question sur "


def _plain(t: str) -> str:
    t = unicodedata.normalize("NFKD", t or "")
    return re.sub(r"\s+", " ", "".join(c for c in t if not unicodedata.combining(c)).lower().replace("’", "'")).strip()


def matieres_memoire(allowed_keys: Iterable[str] = ()) -> list[str]:
    """Les matières de la mémoire longue ouvertes à l'élève (toutes si l'accès n'est pas géré)."""
    out = []
    for k in allowed_keys or ():
        m = MATIERE_MEMOIRE.get(k)
        if m and m not in out:
            out.append(m)
    return out or list(TOUTES)


def rappels_dus(evenements: list[dict], matieres: Iterable[str], maintenant: Optional[datetime] = None,
                cours: Optional[dict[str, dict]] = None, n: int = MAX_RAPPELS) -> list[dict]:
    """Les rappels dus de toutes les matières de l'élève, les plus en retard d'abord (ceux « en avance » après)."""
    cours = ml.tous_les_cours() if cours is None else cours
    tous = []
    for m in matieres:
        tous += ml.rappels_du_jour(evenements, m, maintenant, cours)["questions"]
    tous.sort(key=lambda r: (r["en_avance"], -r["jours_de_retard"], r["marche"]))
    return tous[:n]


def _instant(e: dict) -> Optional[datetime]:
    try:
        return datetime.fromisoformat(str(e.get("quand")))
    except (TypeError, ValueError):
        return None


def a_reprendre(evenements: Iterable[dict], maintenant: Optional[datetime] = None,
                cours: Optional[dict[str, dict]] = None, n: int = MAX_A_REPRENDRE) -> list[dict]:
    """Les notions dont la DERNIÈRE réponse jugée (cours, mode libre, bouton « pas compris » ou rappel) est fausse,
    il y a moins de `JOURS_A_REPRENDRE` jours ; la plus récente d'abord."""
    cours = ml.tous_les_cours() if cours is None else cours
    t0 = maintenant or ml.maintenant_utc()
    derniere: dict[tuple[str, str], tuple[datetime, bool]] = {}
    for e in evenements:
        t = _instant(e)
        if t is None:
            continue
        genre = e.get("evenement") or "reponse"
        if genre == "reponse" and e.get("deck_id") and e.get("correct") is not None:
            cid = ml.cours_id(e["deck_id"], cours)
            ok = bool(e["correct"]) or e.get("correct_2") is True
            cles = [(cid, c) for c in e.get("competence_ids") or [] if c]
        elif genre == "rappel" and e.get("cours_id") and e.get("competence_id") and e.get("correct") is not None:
            ok = e["correct"] is True or e.get("correct_2") is True
            cles = [(ml.cours_id(e["cours_id"], cours), e["competence_id"])]
        else:
            continue
        for cle in cles:
            if cle not in derniere or derniere[cle][0] <= t:
                derniere[cle] = (t, ok)
    out = []
    for (cid, comp), (t, ok) in sorted(derniere.items(), key=lambda kv: kv[1][0], reverse=True):
        jours = (ml.jour_local(t0) - ml.jour_local(t)).days
        if ok or jours > JOURS_A_REPRENDRE:
            continue
        deck = cours.get(cid) or {}
        c = ml._competence(deck, comp) or {}
        out.append({"cours_id": cid, "competence_id": comp, "label": c.get("label") or comp,
                    "cours_titre": deck.get("title", cid), "jours": jours})
        if len(out) >= n:
            break
    return out


def derniere_activite(evenements: Iterable[dict], maintenant: Optional[datetime] = None) -> Optional[int]:
    """Il y a combien de jours l'élève a travaillé pour la dernière fois (None : jamais)."""
    ts = [t for e in evenements if (t := _instant(e))]
    if not ts:
        return None
    return (ml.jour_local(maintenant or ml.maintenant_utc()) - ml.jour_local(max(ts))).days


def souvenirs(student_id: str, allowed_keys: Iterable[str] = (), maintenant: Optional[datetime] = None,
              evenements: Optional[list[dict]] = None, cours: Optional[dict[str, dict]] = None) -> dict:
    from app.services import suivi_acquis
    evs = suivi_acquis.lire(str(student_id)) if evenements is None else evenements
    cours = ml.tous_les_cours() if cours is None else cours
    return {"rappels": rappels_dus(evs, matieres_memoire(allowed_keys), maintenant, cours),
            "a_reprendre": a_reprendre(evs, maintenant, cours),
            "derniere_activite": derniere_activite(evs, maintenant),
            # 08/12/2026 : la séance libre suit la précédente (le dernier cours, la notion suivante de son plan)
            "suite": _suite(evs, maintenant),
            "fermees": _fermees(evs)}


def _suite(evs: list[dict], maintenant: Optional[datetime]) -> Optional[dict]:
    try:
        from app.services import seances_libres
        return seances_libres.suite(evs, maintenant)
    except Exception:  # noqa: BLE001
        return None


def _fermees(evs: list[dict]) -> set:
    from app.services import seances_libres
    return seances_libres.fermees(evs)


def _court(label: str, n: int = 70) -> str:
    t = str(label or "").strip()
    return t if len(t) <= n else t[: n - 1].rsplit(" ", 1)[0] + "…"


def salut(prenom: str, s: Optional[dict]) -> str:
    """(08/12/2026, l'utilisateur : « bien formuler l'accueil du tuteur ») L'accueil du mode libre, dit tel quel, sans
    le modèle : le salut, UN souvenir vrai tiré du suivi de l'élève, et la porte ouverte à sa question.

    L'accueil écrit par le modèle inventait (« الباك اليوم », « 16 ساعة و81 دقيقة »), cassait des mots (« فالمعاث »),
    envoyait des emojis à la voix et changeait d'une séance à l'autre. Celui-ci ne dit que ce qui est dans le suivi."""
    p = (prenom or "").strip()
    bonjour = f"السلام {p}، مرحبا بيك." if p and p not in ("mon ami", "l'étudiant") else "السلام، مرحبا بيك."
    s = s or {}
    reprendre, rappels, suite = s.get("a_reprendre") or [], s.get("rappels") or [], s.get("suite")
    jours = s.get("derniere_activite")
    absence = " شحال هادي ما شفناك، مزيان اللي رجعتي." if jours and jours >= 4 else ""
    if reprendre:
        r = reprendre[0]
        return (f"{bonjour}{absence} المرة اللي فاتت بقات ليك شوية ديال الصعوبة ف « {_court(r['label'], 60)} ». نشوفوها "
                "دقيقة، ولا عندك شي سؤال آخر؟")
    if rappels:
        r = rappels[0]
        return (f"{bonjour}{absence} عندي ليك سؤال صغير باش ما تنساش « {_court(r['competence'], 60)} ». نبداو بيه، ولا "
                "عندك شي سؤال آخر؟")
    if suite:
        if suite.get("meme"):
            return (f"{bonjour}{absence} المرة اللي فاتت بدينا « {_court(suite['vu'], 60)} » وما كملناهاش. نكملوها، ولا "
                    "عندك شي سؤال آخر؟")
        return (f"{bonjour}{absence} المرة اللي فاتت سالينا « {_court(suite['vu'], 60)} ». نكملو ب « "
                f"{_court(suite['comp']['label'], 60)} »، ولا عندك شي سؤال آخر؟")
    return f"{bonjour}{absence} سولني على أي حاجة ف الدروس ديالك، وأنا نشرحها ليك. شنو بغيتي نراجعو اليوم؟"


def proposition_du_salut(s: Optional[dict]) -> Optional[tuple[str, str]]:
    """(09/12/2026) Ce que `salut` vient de proposer : (cours, compétence), dans le même ordre de priorité. « واخا »
    juste après l'accueil prend CETTE notion (audit : quatre cours sur vingt-quatre partaient ailleurs, ou nulle part)."""
    s = s or {}
    reprendre, rappels, suite = s.get("a_reprendre") or [], s.get("rappels") or [], s.get("suite")
    if reprendre:
        return str(reprendre[0].get("cours_id") or ""), str(reprendre[0].get("competence_id") or "")
    if rappels:
        return None                       # un rappel est une question courte : il a son propre chemin
    if suite:
        c = suite.get("comp") or {}
        if c.get("deck_id") and c.get("id"):
            return str(c["deck_id"]), str(c["id"])
    return None


def bloc_ouverture(s: Optional[dict]) -> str:
    """La consigne du salut : UN souvenir précis, proposé en une phrase ; l'élève choisit (jamais imposé)."""
    if not s:
        return ""
    reprendre, rappels = s.get("a_reprendre") or [], s.get("rappels") or []
    jours = s.get("derniere_activite")
    if reprendre:
        r = reprendre[0]
        quand = "aujourd'hui" if r["jours"] == 0 else ("hier" if r["jours"] == 1 else f"il y a {r['jours']} jours")
        souvenir = (f"{quand}, il bloquait sur « {_court(r['label'])} » (cours « {r['cours_titre']} »). Propose d'y "
                    "revenir une minute (« المرة اللي فاتت كنتي حاصل ف … نشوفوها دقيقة؟ »)")
    elif rappels:
        r = rappels[0]
        souvenir = (f"{len(rappels)} rappel(s) l'attendent pour ne pas oublier ; le premier porte sur « {_court(r['competence'])} » "
                    f"(cours « {r['cours_titre']} »). Propose une question rapide (« عندك سؤال صغير باش ما تنساش … ؟ »)")
    elif s.get("suite"):
        r = s["suite"]
        quand = "aujourd'hui" if r["jours"] == 0 else ("hier" if r["jours"] == 1 else f"il y a {r['jours']} jours")
        if r["meme"]:
            souvenir = (f"{quand}, vous travailliez « {_court(r['vu'])} » (cours « {r['cours_titre']} ») sans la "
                        "finir. Propose de la continuer (« المرة اللي فاتت بدينا … نكملوها؟ »)")
        else:
            souvenir = (f"{quand}, il a réussi « {_court(r['vu'])} » (cours « {r['cours_titre']} »). Propose la suite "
                        f"du cours, « {_court(r['comp']['label'])} » (« المرة اللي فاتت سالينا … دابا نكملو بـ … ؟ »)")
    else:
        return ""
    absence = f" Il n'avait pas travaillé depuis {jours} jours : accueille-le sans reproche." if jours and jours >= 4 else ""
    return ("\n\n[MÉMOIRE DE L'ÉLÈVE] Comme un prof qui connaît son élève : " + souvenir + ", en UNE phrase après le "
            "salut et son évolution (c'est la partie « ce qui reste à travailler »), puis laisse-le choisir — il peut aussi poser sa propre question. N'explique rien maintenant." + absence)


def suggestion_rappel(r: dict) -> dict:
    """Le bouton « Rappel » de l'accueil du mode libre."""
    return {"source": "rappel", "competence": f"{r['cours_id']}/{r['competence_id']}",
            "label": _court(r["competence"], 42),
            "prompt": f"{PREFIXE_RAPPEL}« {r['competence']} » ({r['cours_titre']})."}


def rappel_demande(texte: str, rappels: Iterable[dict]) -> Optional[dict]:
    """Le rappel que l'élève vient de demander (bouton de l'accueil), ou None."""
    t = _plain(texte)
    if not t.startswith(_plain(PREFIXE_RAPPEL)):
        return None
    for r in rappels or ():
        if _plain(r["competence"]) in t:
            return r
    return None


def consigne_rappel(r: dict) -> str:
    """Ce tour : poser la question de rappel du cours, telle quelle, sans réexpliquer avant."""
    q = r.get("question") or {}
    if q.get("options") and isinstance(q.get("correct"), int):
        forme = ("QCM (choix : " + " | ".join(str(o) for o in q["options"]) + f" ; bonne réponse : "
                 f"{q['options'][q['correct']] if 0 <= q['correct'] < len(q['options']) else '?'})")
    else:
        forme = f"question ouverte (réponse attendue : {q.get('attendu') or '—'})"
    return (f"\n\n[RAPPEL ESPACÉ — « {r['competence']} », cours « {r['cours_titre']} »] L'élève a choisi son rappel du "
            f"jour. Pose CETTE question, sans réexpliquer la notion avant (c'est un test de mémoire) : « {q.get('prompt', '')} » "
            f"— {forme}. Une phrase d'intro au plus. Quand il répond, juge-le comme d'habitude (<eval>) ; s'il se trompe, "
            "réexplique brièvement et dis-lui qu'on la reverra bientôt.")


def evenement_rappel(r: dict, correct: bool, correct_2: Optional[bool] = None) -> dict:
    """Le résultat, au format de `memoire_longue` (même forme qu'un rappel du mode cours)."""
    e = {"evenement": "rappel", "cours_id": r["cours_id"], "competence_id": r["competence_id"],
         "rappel_id": (r.get("question") or {}).get("id"), "enonce": str((r.get("question") or {}).get("prompt", ""))[:600],
         "correct": bool(correct), "source": "mode_libre"}
    if r.get("en_avance"):
        e["en_avance"] = True
    if correct_2 is not None:
        e["correct_2"] = bool(correct_2)
    return e

