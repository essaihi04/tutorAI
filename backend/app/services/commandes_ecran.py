"""L'élève pilote l'écran à la voix (07/12/2026, « le jonglage tableau / image / examen n'est pas bien contrôlé »).

Avant : « ferme le tableau », « سد التصويرة », « remontre-moi le tableau » partaient au modèle comme des questions ;
rien ne se fermait ni ne se rouvrait (le modèle répondait « واخا » et l'écran restait tel quel). Ici, une phrase qui
n'est QUE cette commande est exécutée par le serveur, sans appel au modèle ; une phrase qui demande aussi autre chose
(« ferme le tableau et explique la mitose ») n'est pas une commande : elle suit le chemin normal.
"""
from __future__ import annotations

import re
import unicodedata
from typing import Optional

_FERMER = r"(?:ferm\w*|cach\w*|enl[eè]v\w*|retir\w*|efface\w*|close|سد\w*|سدّ\w*|نسدو|شيل\w*|حيد\w*|حيّد\w*|غبر\w*|خبي\w*|مسح\w*|fermi|sed|sedd)"
_MONTRER = (r"(?:remontr\w*|rouvr\w*|r[ée]ouvr\w*|r[ée]affich\w*|revien\w*|retour\w*|montre\w*|affich\w*|ouvr\w*|"
            r"رجع\w*|ارجع\w*|نرجع\w*|عاود\w*|وريني|وري\w*|بين\w*|حل\w*)")
_TABLEAU = r"(?:l[ea]?\s*tableau|tableau|board|التابلو|تابلو|السبورة|سبورة|اللوح|لوح)"
_FIGURE = (r"(?:l'?\s*image|image|photo|la\s+figure|figure|l'?\s*animation|animation|la\s+simulation|simulation|"
           r"la\s+vid[ée]o|vid[ée]o|la\s+sc[èe]ne|sc[èe]ne|le\s+sch[ée]ma|sch[ée]ma|التصويرة|تصويرة|الصورة|صورة|"
           r"الرسم|رسم|الفيديو|فيديو|الأنيماسيون|انيماسيون)")
_TOUT = r"(?:tout|l'?\s*[ée]cran|كلشي|كولشي|الشاشة)"

#: mots qui ne comptent pas pour décider si la phrase n'est QUE la commande
_REMPLISSAGE = set("""
s'il te plait stp svp plait moi me m le la les l de du des un une et a à au aux pour maintenant deja déjà encore
juste vite merci please wakha wa5a safi daba dak dik had hadi hada
عافاك عفاك دابا ليا لي هاد هادي هادا واخا صافي شي من فضلك
""".split())


def _plain(t: str) -> str:
    t = unicodedata.normalize("NFKC", t or "").lower().replace("’", "'")
    t = re.sub(r"[\u064B-\u0652\u0640]", "", t)          # harakat, chadda, tatwil : « ورّيني » = « وريني »
    return re.sub(r"\s+", " ", t).strip(" .!?؟،,")


def _seule(texte: str, motif: re.Pattern) -> bool:
    """La phrase n'est (presque) que la commande : au plus un mot de plus, hors remplissage."""
    reste = motif.sub(" ", texte)
    mots = [m for m in re.findall(r"[\w'’]+", reste) if m.strip("'’") not in _REMPLISSAGE]
    return len(mots) <= 1


_SEP = r"[\s\-'’]*(?:\w+[\s\-'’]+)?"
_SEP2 = r"[\s\-'’]*(?:\w+[\s\-'’]+){0,2}?"

_RE = {
    "fermer_tout": re.compile(rf"{_FERMER}{_SEP}{_TOUT}", re.IGNORECASE),
    "fermer_tableau": re.compile(rf"{_FERMER}{_SEP}{_TABLEAU}|{_TABLEAU}\s+{_FERMER}", re.IGNORECASE),
    "fermer_figure": re.compile(rf"{_FERMER}{_SEP}{_FIGURE}|{_FIGURE}\s+{_FERMER}", re.IGNORECASE),
    "montrer_tableau": re.compile(rf"{_MONTRER}{_SEP2}{_TABLEAU}", re.IGNORECASE),
    "montrer_figure": re.compile(rf"{_MONTRER}{_SEP2}{_FIGURE}", re.IGNORECASE),
}
#: « montre-moi une image de la mitose » est une DEMANDE de figure, pas « remontre la figure d'avant »
_NOUVELLE_FIGURE = re.compile(r"\b(?:une|un|des|d'?autres?|nouvelle|autre)\b\s+(?:\w+\s+)?(?:image|figure|animation|"
                              r"simulation|vid[ée]o|sc[èe]ne|sch[ée]ma|photo)|\b(?:de|du|des|sur)\b\s+\w+", re.IGNORECASE)


def lire(texte: str) -> Optional[str]:
    """La commande d'écran que la phrase est, ou None (une vraie question suit le chemin normal)."""
    t = _plain(texte)
    if not t or len(t) > 80:
        return None
    for cas in ("fermer_tout", "fermer_tableau", "fermer_figure", "montrer_tableau", "montrer_figure"):
        m = _RE[cas]
        trouve = m.search(t)
        if trouve and _seule(t, m):
            apres = t[trouve.end():].strip()
            if cas.startswith("montrer") and (re.match(r"(?:d'|de |du |des )", apres) or
                                              (cas == "montrer_figure" and _NOUVELLE_FIGURE.search(t[:trouve.start()] + " " + trouve.group(0)))):
                return None          # « le tableau d'avancement », « une image de la mitose » : une demande, pas un rappel
            return cas
    return None


MESSAGES = {
    "fait": {"fr": "D'accord.", "ar": "حسنا.", "darija": "واخا."},
    "rien_tableau": {"fr": "Il n'y a pas de tableau à remontrer pour l'instant. Pose-moi ta question.",
                     "ar": "لا يوجد سبورة لإعادة عرضها الآن. اطرح سؤالك.",
                     "darija": "ما كاين حتى تابلو دابا. سولني على اللي بغيتي."},
    "rien_figure": {"fr": "Il n'y a pas de figure à remontrer pour l'instant. Dis-moi ce que tu veux voir.",
                    "ar": "لا توجد صورة لإعادة عرضها الآن. قل لي ماذا تريد أن ترى.",
                    "darija": "ما كاينة حتى تصويرة دابا. قول ليا شنو بغيتي تشوف."},
}


def message(cle: str, langue: str) -> str:
    return MESSAGES[cle]["fr" if langue == "fr" else ("ar" if langue == "ar" else "darija")]
