"""La phrase entendue par le micro ouvert s'adresse-t-elle au prof ? (07/12/2026)

En mode conversation, le micro reste ouvert et un simple détecteur de volume ouvre une prise dès qu'une voix
s'élève : la famille, la télé, un petit frère. Le 07/12 au soir, en prod, le tuteur a répondu à « ماما ماما ماما…
أنا واركة baby », « الراجلة كاينة فالطواليط », « طوطو طوطو » — chaque fois « ما وصلاتنيش الجملة », parfois une scène
ouverte, et la voix du prof coupée par ces mêmes voix (54 réponses coupées avant le premier son).

Ce qui distingue l'élève qui parle au prof, lu sur les 293 phrases de cette journée :

* il code-switche : un mot français ou un nombre presque toujours (« شرح ليا les limites », « H trois O plus ») ;
* sinon il demande ou répond (« تقدر تشرح ليا », « عاود », « كيفاش ؟ », « صفر فاصلة صفر », « آه ») ;
* la pièce, elle, parle darija seule, de la maison (« بابا », « الطواليط »), se répète (« سير سير سير ») et
  s'étale : beaucoup de secondes pour peu de mots, une voix lointaine que MoulSot ne saisit qu'à moitié.

Le doute profite à l'élève : une phrase n'est écartée que si RIEN ne la rattache au cours ou au prof. Seul le
micro ouvert (prise WAV) passe ici ; un clic sur le micro est une prise voulue, elle n'est jamais écartée.
"""

from __future__ import annotations

import re
from collections import Counter

#: L'élève s'adresse au prof : il demande, refuse, fait répéter, change de sujet, nomme le cours ou l'examen.
_DEMANDE = re.compile(
    r"شرح|فسر|عاود|كرر|عفاك|عافاك|بافاك|الله يخليك|كيفاش|علاش|فهم|ماعرفت|ما عرفت|جاوبت|"
    r"دير ليا|زيد ليا|جبد ليا|جبد لينا|دوز ليا|عطيني|نبداو|نكملو|نرجعو|كمل ليا|الدرس|درس |تمرين|التمرين|سؤال|"
    r"السؤال|الجواب|الباك|الوطني|امتحان|الامتحان|الماط|الفيزيك|الكيمياء|الشيمي|اس في تي|ألفين|الفين",
)
#: Il répond à une question de calcul : un nombre dit en darija.
_NOMBRE = re.compile(
    r"(?<![ء-ي])(?:صفر|واحد|جوج|زوج|تلاتة|ثلاثة|ربعة|خمسة|ستة|سبعة|تمنية|تسعة|عشرة|فاصلة|نص|ضرب|"
    r"قسم|زائد|ناقص|كيساوي|كنزيدو|كنزيد|كنضرب|كنقسم|كنحيد|كنطرح)(?![ء-ي])")
#: Des mots qui s'adressent à quelqu'un — le prof ou un frère : ils ne comptent que dans une phrase courte et nette.
_ADRESSE_FAIBLE = re.compile(
    r"(?<![ء-ي])(?:واش|شنو|شنا|اشنو|أشنو|ليا|لينا|بغيت|بغينا|باغي|تقدر|نقدر|قول ليا|زيد|"
    r"أستاذ|استاذ|الأستاذ|يلاه|يالاه)(?![ء-ي])")
#: Réponse brève à une question du prof (« واش فهمتي ؟ » → « آه »).
_ACQUIESCE = re.compile(r"^(?:آه|اه|إيه|ايه|اييه|لا|واخا|نعم|صافي|مزيان|oui|non|ok|okay|d'accord|ouais|wah|wa?ha)$",
                        re.IGNORECASE)
#: La maison, pas le cours.
_MAISON = re.compile(r"ماما|بابا|بابي|خويا|خوتي|أختي|اختي|الطواليط|طواليط|pipi|toilette|baby|ههه",
                     re.IGNORECASE)
_LATIN = re.compile(r"[A-Za-zÀ-ÿ]{2,}")
_CHIFFRE = re.compile(r"\d")
_MOT = re.compile(r"[\w'’]+", re.UNICODE)
#: Mots latins qui ne disent rien du cours.
_LATIN_VIDE = {"baby", "ok", "okay", "thank", "you", "bye", "allo", "allô", "hello", "hi", "pipi", "toilette"}


def _mots(texte: str) -> list[str]:
    return [m.lower() for m in _MOT.findall(texte or "")]


def _repetitive(mots: list[str]) -> bool:
    """« سير سير سير سير », « ماما ماما ماما » : un mot fait l'essentiel de la phrase."""
    if len(mots) < 3:
        return False
    mot, n = Counter(mots).most_common(1)[0]
    return n >= 3 and n / len(mots) >= 0.4


def _latin_utile(texte: str) -> bool:
    return any(m.lower() not in _LATIN_VIDE for m in _LATIN.findall(texte or ""))


def juger(texte: str, secondes: float = 0.0) -> tuple[bool, str]:
    """(adressée, raison). `secondes` : durée de la prise (0 si inconnue)."""
    t = (texte or "").strip()
    if not t:
        return False, "vide"
    mots = _mots(t)
    if not mots:
        return False, "sans mot"
    latin = _latin_utile(t)
    demande = bool(_DEMANDE.search(t)) or bool(_NOMBRE.search(t))
    faible = bool(_ADRESSE_FAIBLE.search(t))
    question = "?" in t or "؟" in t
    maison = bool(_MAISON.search(t))
    repetee = _repetitive(mots)
    # voix lointaine : beaucoup de secondes, peu de lettres (une voix proche : 10 à 15 caractères par seconde)
    clairsemee = secondes >= 6.0 and len(t) / secondes < 3.5
    courte = len(mots) <= 12

    if maison and not latin:
        return False, "la maison"
    if latin or _CHIFFRE.search(t):
        # 08/12/2026 (prod) : « Oui ? » (7 s de prise, la réponse au prof) était écarté comme voix lointaine. La pièce
        # parle darija ; un mot français, c'est l'élève qui répond au prof.
        return True, "mot du cours"
    if demande:
        if repetee and not courte:
            return False, "répétition"
        if clairsemee and len(mots) <= 3:
            return False, "voix lointaine"
        return True, "demande au prof"
    if repetee:
        return False, "répétition"
    if clairsemee and not (faible and len(mots) <= 5):
        return False, "voix lointaine"
    if faible and courte:
        return True, "adressée au prof"
    if len(mots) <= 3 and any(_ACQUIESCE.match(m) for m in mots):
        return True, "réponse brève"
    if question and len(mots) <= 6:
        return True, "question"
    return False, "rien du cours ni du prof"


def secondes_du_wav(audio: bytes) -> float:
    """Durée d'une prise WAV (en-tête RIFF lu) ; 0 si ce n'est pas un WAV."""
    if len(audio) < 44 or audio[:4] != b"RIFF" or audio[8:12] != b"WAVE":
        return 0.0
    try:
        octets_par_seconde = int.from_bytes(audio[28:32], "little")
        return max(0.0, (len(audio) - 44) / octets_par_seconde) if octets_par_seconde else 0.0
    except Exception:  # noqa: BLE001
        return 0.0


_PHRASES = re.compile(r"(?<=[.!?؟…])\s+|\n+")


def _mots_reperes(texte: str) -> set[str]:
    return {m for m in _mots(texte) if len(m) >= 3}


def reprise(texte: str, phrase_dite: str) -> int | None:
    """Où reprendre la réponse : le début de la phrase que la voix disait (mots en commun), ou None.

    La voix lit un texte un peu réécrit pour l'oral (nombres en mots) : on compare les mots, pas les lettres."""
    dits = _mots_reperes(phrase_dite)
    if not dits:
        return None
    meilleur, score_max = None, 0.0
    pos = 0
    for morceau in _PHRASES.split(texte or ""):
        debut = (texte or "").find(morceau, pos)
        if debut < 0:
            continue
        pos = debut + len(morceau)
        mots = _mots_reperes(morceau)
        if not mots:
            continue
        score = len(mots & dits) / len(mots)
        if score > score_max:
            meilleur, score_max = debut, score
    return meilleur if score_max >= 0.5 else None
