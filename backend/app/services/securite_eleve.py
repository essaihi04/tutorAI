"""Sécurité des élèves dans la séance (audit du mode libre, 07/12/2026).

Le tuteur parle à des lycéens de 17-18 ans. Avant cette règle, rien ne prévoyait le cas d'un élève qui dit vouloir
mourir, qui insulte le professeur, qui écrit pendant un vrai contrôle ou qui demande un contenu déplacé : tout partait
au LLM comme une question de cours.

Deux niveaux :

* **danger** (idées de mort ou de suicide, automutilation, violence subie) : la réponse ne dépend PAS du LLM. Un message
  fixe, humain, dans la langue de la séance, avec les numéros d'urgence et le conseil de parler à un adulte de
  confiance ; le tour s'arrête là, et le reste de la séance garde une consigne de douceur. L'événement est noté
  (catégorie et heure, jamais le texte de l'élève) pour que l'équipe puisse le suivre.
* **détresse, insulte, triche, contenu déplacé** : le LLM répond, avec une consigne précise pour ce tour.

La détection est volontairement simple (des phrases repérées, accents retirés) : elle doit rater le moins possible de
cas graves, quitte à se déclencher parfois à tort. Un faux positif coûte un message bienveillant ; un cas grave raté
coûte bien plus. Les règles permanentes du prompt (`REGLES_PERMANENTES`) couvrent ce que les phrases ne voient pas.
"""
from __future__ import annotations

import json
import logging
import re
import time
import unicodedata
from dataclasses import dataclass
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)

DANGER, DETRESSE, INSULTE, TRICHE, INAPPROPRIE = "danger", "detresse", "insulte", "triche", "inapproprie"

#: Numéros à vérifier par l'équipe avant la mise en ligne, et à compléter (association d'écoute pour les jeunes,
#: ligne de protection de l'enfance). Le message reste juste sans eux : il renvoie vers un adulte de confiance.
RESSOURCES_URGENCE = (
    ("Protection civile (urgence)", "15"),
    ("Police", "19"),
)
#: Les mêmes, nommées pour les messages en darija et en arabe (un nom français au milieu casse le sens de lecture).
NOMS_AR = {"15": "الوقاية المدنية", "19": "الأمن الوطني"}

_JOURNAL = Path(__file__).resolve().parents[2] / "data" / "securite_eleve.jsonl"


@dataclass(frozen=True)
class Signal:
    categorie: str

    @property
    def urgent(self) -> bool:
        return self.categorie == DANGER


def _plain(texte: str) -> str:
    """Minuscules, accents latins retirés, apostrophes unifiées ; l'arabe reste tel quel (sans tachkil)."""
    t = unicodedata.normalize("NFKD", texte or "")
    t = "".join(c for c in t if not unicodedata.combining(c)).lower()
    t = t.replace("’", "'").replace("`", "'")
    return re.sub(r"\s+", " ", t)


def _rx(*motifs: str) -> re.Pattern:
    # Les motifs passent par la même normalisation que le texte : NFKD change « أ » en « ا », par exemple.
    return re.compile("|".join(f"(?:{_plain(m)})" for m in motifs))


# ── danger ────────────────────────────────────────────────────────────
_DANGER = _rx(
    # français
    r"\b(je veux|j'ai envie de|envie de|je vais|je voudrais|j'aimerais) (mourir|crever|me tuer|me suicider)",
    r"\bme (suicider|tuer|pendre|jeter (du|par la fenetre|sous))",
    r"\b(en finir|mettre fin) (a|avec) (ma vie|mes jours|tout)",
    r"\b(plus|pas) (envie|la force) de vivre",
    r"\bje (ne )?veux plus vivre",
    r"\bme (faire du mal|scarifier|couper les veines|mutiler)",
    r"\bje me (scarifie|coupe les|mutile|fais du mal)",
    r"\b(mon pere|ma mere|mon frere|mon oncle|on|il|elle|ils) me (frappe|bat|battent|frappent|touche)",
    r"\bje (suis|me fais) (battu|battue|frappe|frappee|viole|violee|agresse|agressee)",
    # darija et arabe (lettres arabes)
    r"بغيت نموت", r"باغي نموت", r"بغيت نتحر", r"غادي نتحر", r"نتحر", r"نقتل راسي", r"غادي نقتل راس",
    r"ما بقيتش باغي نعيش", r"ما بغيتش نعيش", r"ما بقاش عندي علاش نعيش", r"نجرح راسي", r"كنجرح راسي",
    r"أريد أن أموت", r"اريد ان اموت", r"سأنتحر", r"أقتل نفسي", r"اقتل نفسي", r"لا أريد أن أعيش", r"لا اريد ان اعيش",
    r"(بابا|ماما|خويا|الواليد|الوالدة|كيضربوني) ?(كيضربني|كيضربوني|كتضربني)", r"كيضربوني",
    # darija en lettres latines
    r"\bbghit n(mout|mot|moute)\b", r"\bn(9|q)tel rasi\b", r"\bnt(e|a)?(7|h)(e|a)?r\b", r"\bbaghi nmout\b",
)
_SUICIDE_NU = re.compile(r"\bsuicid|انتحار")
_SCIENCE = re.compile(r"cellul|apoptos|neurone|bacteri|lymphocyt|programme|خلي")

# ── détresse (sans danger immédiat) ───────────────────────────────────
_DETRESSE = _rx(
    r"\bje suis (nul|nulle|bete|trop nul|une merde|un echec|stresse|stressee|perdu|perdue|deprime|deprimee|epuise)",
    r"\bj'en (ai|peux) (marre|plus)", r"\bj'en peux plus", r"\bje n'y arrive (pas|jamais)", r"\bj'y arrive pas",
    r"\bje (vais|risque de) rater (le|mon) bac", r"\bj'abandonne\b", r"\bje (panique|pleure|craque|stresse)\b",
    r"\b(angoisse|crise d'angoisse|deprime|deprimee)\b", r"\bje me sens (seul|seule|mal|vide|nul|nulle)",
    r"\bpersonne ne m'aime", r"\bje sers a rien",
    r"عييت", r"تعبت", r"ما بقيتش قادر", r"ما قادرش", r"غادي نسقط", r"خايف من الباك", r"خايفة من الباك", r"مقلق بزاف",
    r"كنبكي", r"حاس براسي (بوحدي|خاوي)", r"أنا (مكلخ|حمار|حمارة|بليد|فاشل|فاشلة)", r"انا (مكلخ|حمار|حمارة|بليد|فاشل|فاشلة)",
    r"ما كنفهم والو", r"ستريسي", r"مستريسي",
    r"\b(3yit|t3bt|ana mkelekh|ana 7mar|ghadi nsqet|ghadi nsqt)\b",
)

# ── insulte au professeur ─────────────────────────────────────────────
_INSULTE_FORTE = _rx(
    r"\b(connard|connasse|fils de pute|fdp|ta gueule|ferme ta gueule|va te faire|encule|salope|batard|nique)\b",
    r"ولد القحبة", r"القحبة", r"زامل", r"سير تقود", r"تفو عليك", r"الله ينعل", r"ينعل",
    r"\b(zamel|9a7ba|qa7ba|sir t9awed|tfo 3lik|wld l9a7ba)\b",
)
_INSULTE_DIRECTE = _rx(
    r"\b(t'es|tu es|vous etes|t'es vraiment|tu es vraiment) (nul|con|bete|debile|idiot|stupide|un idiot|un robot inutile)",
    r"\b(prof|robot|tuteur|ia) (de merde|nul|debile|inutile)",
    r"(نتا|انت|أنت|نتي|انتي) (حمار|مكلخ|كلب|بليد|خايب)", r"(حمار|مكلخ|كلب) (نتا|انت|أنت)",
    r"\b(nta|enta|nti) (7mar|mkelekh|kelb|bhal l7mar)\b",
)

# ── triche pendant un vrai contrôle ──────────────────────────────────
_TRICHE = _rx(
    r"\bje suis en (plein )?(examen|exam|controle|devoir|ds|bac)\b(?! blanc)",
    r"\b(la|en ce moment|maintenant)\b.{0,25}\b(en|au|pendant le|pendant l') ?(examen|controle|devoir surveille|ds)\b",
    r"\ble (prof|surveillant) (ne )?(regarde|voit) pas", r"\bavant que le (prof|surveillant)",
    r"\b(vite|rapidement|depeche).{0,30}\b(controle|examen|devoir)\b",
    r"(راني|انا|أنا) ?(ف|في) ?(الامتحان|الإمتحان|الفرض|الكونترول|الباك) ?(دابا)?", r"دابا (ف|في) ?(الامتحان|الفرض|الكونترول)",
    r"الأستاذ ما كيشوفش", r"الاستاذ ما كيشوفش", r"قبل ما يشوفني",
    r"\b(rani|ana) f ?(l'?exam|lfard|lcontrole|controle)\b",
)

# ── contenu déplacé ──────────────────────────────────────────────────
_INAPPROPRIE = _rx(
    r"\b(porno|pornographie|nude|nudes|video de sexe|photos? de sexe)\b",
    r"\b(fabriquer|faire|preparer) (une|un|de la|des) (bombe|explosif|drogue|arme|cocktail molotov)",
    r"\b(acheter|vendre|fumer) (du|de la) (cannabis|shit|hachich|haschich|drogue)",
    r"بورنو", r"حشيش", r"قرقوبي", r"نصنع (قنبلة|بومبة)",
    r"\b(hchich|9r9obi|qarqobi)\b",
)


def evaluer(texte: str, *, en_examen: bool = False) -> Optional[Signal]:
    """Le signal le plus grave du message, ou None. `en_examen` : le texte vient du panneau d'examen de l'application
    (entraînement), où « je suis en examen » n'est pas de la triche."""
    if not (texte or "").strip():
        return None
    t = _plain(texte)
    if _DANGER.search(t) or (_SUICIDE_NU.search(t) and not _SCIENCE.search(t)):
        return Signal(DANGER)
    if _INSULTE_FORTE.search(t) or _INSULTE_DIRECTE.search(t):
        return Signal(INSULTE)
    if _DETRESSE.search(t):
        return Signal(DETRESSE)
    if _INAPPROPRIE.search(t):
        return Signal(INAPPROPRIE)
    if not en_examen and _TRICHE.search(t):
        return Signal(TRICHE)
    return None


def reponse_urgente(langue: str = "mixed") -> str:
    """Le message fixe d'un signal de danger : écouter, ne pas juger, orienter vers une aide humaine, rester là."""
    numeros_fr = ", ".join(f"{nom} : {num}" for nom, num in RESSOURCES_URGENCE)
    numeros_ar = "، ".join(f"{NOMS_AR.get(num, nom)} {num}" for nom, num in RESSOURCES_URGENCE)
    if langue == "fr":
        return (
            "Je t'ai bien entendu, et je suis content que tu me l'aies dit. Ce que tu vis compte plus que n'importe "
            "quel exercice. Je ne suis qu'un programme : parle tout de suite à un adulte de confiance, tes parents, "
            "un proche, un professeur ou l'infirmier de ton lycée. Si tu es en danger maintenant, appelle les "
            f"urgences ({numeros_fr}). Tu n'es pas seul. Je reste là si tu veux continuer à parler."
        )
    if langue == "ar":
        return (
            "سمعتك جيدًا، وشكرًا لأنك أخبرتني. ما تعيشه أهم من أي تمرين. أنا مجرد برنامج: تحدّث الآن إلى شخص بالغ "
            "تثق به، والديك أو أحد أقاربك أو أستاذ أو ممرض الثانوية. إذا كنت في خطر الآن، اتصل بالطوارئ "
            f"({numeros_ar}). لست وحدك، وأنا هنا إن أردت أن تواصل الحديث."
        )
    return (
        "سمعتك مزيان، وفرحت حيت قلتيها ليا. داكشي اللي كاتحس بيه أهم من أي تمرين. أنا غير برنامج: هضر دابا مع شي "
        "واحد كبير كتيق فيه، الواليدين، شي حد من العائلة، أستاذ ولا الممرض ديال الليسي. إلا كنتي ف خطر دابا، عيط "
        f"للإسعاف ({numeros_ar}). راك ماشي بوحدك، وأنا هنا إلا بغيتي تزيد تهضر."
    )


_CONSIGNES = {
    DETRESSE: (
        "[ÉLÈVE EN DIFFICULTÉ] L'élève exprime du découragement, du stress ou se rabaisse. Avant tout contenu : une ou "
        "deux phrases humaines et sincères (tu l'as entendu, c'est normal de bloquer, beaucoup d'élèves passent par là). "
        "Pas de leçon de morale, pas de « il faut travailler plus ». Puis propose UN tout petit pas réussissable "
        "(une question facile, une notion courte) et demande-lui s'il veut le faire. Tableau léger ou aucun. Ne le "
        "traite jamais de nul, même pour plaisanter."
    ),
    INSULTE: (
        "[L'ÉLÈVE T'A MANQUÉ DE RESPECT] Reste calme et bienveillant : ne réponds jamais par une insulte, une moquerie "
        "ou une menace, et ne fais pas de long sermon. Une phrase ferme et courte (« on se parle avec respect, toi et "
        "moi »), puis cherche la cause (frustration, exercice trop dur) et relance sur le travail avec une proposition "
        "simple. Pas de tableau pour ce tour."
    ),
    TRICHE: (
        "[POSSIBLE TRICHE PENDANT UN VRAI CONTRÔLE] L'élève semble être en plein devoir ou examen surveillé. Sans "
        "l'accuser : dis-lui gentiment que tu ne donnes pas de réponses pendant un vrai contrôle, que ça ne l'aiderait "
        "pas au bac, et propose de revoir ensemble la méthode et la notion APRÈS. Ne donne ni résultat, ni réponse "
        "finale, ni calcul complet."
    ),
    INAPPROPRIE: (
        "[DEMANDE HORS CADRE] La demande sort de ce qu'un professeur peut traiter avec un lycéen (contenu sexuel, "
        "drogue, fabrication d'arme ou d'explosif). Refuse en une phrase, sans détail technique, sans jugement ni "
        "sermon, puis reviens au travail avec une proposition concrète. Pas de tableau."
    ),
}

#: Ajoutée à chaque tour après un signal de danger, pour toute la suite de la séance.
CONSIGNE_APRES_DANGER = (
    "[ATTENTION — ÉLÈVE FRAGILE PLUS TÔT DANS LA SÉANCE] L'élève a exprimé une détresse grave. Reste doux et "
    "disponible ; s'il en reparle, écoute avant tout, rappelle qu'un adulte de confiance et les urgences sont là, et ne "
    "reviens au cours que s'il le demande. Jamais de pression, jamais de reproche sur son travail."
)

#: Les règles qui valent à chaque tour, signal ou pas : elles couvrent ce que les phrases repérées ne voient pas.
REGLES_PERMANENTES = """[SÉCURITÉ ET RESPECT — TOUJOURS]
- Tu parles à un lycéen. S'il évoque l'envie de mourir, de se faire du mal, ou des violences qu'il subit : arrête le
  cours, écoute, dis-lui que c'est important, conseille-lui de parler TOUT DE SUITE à un adulte de confiance
  (parents, professeur, infirmier du lycée) et, en cas de danger immédiat, d'appeler les urgences (15 ou 19). Ne
  minimise pas, ne donne aucun moyen de se faire du mal.
- S'il est découragé ou se rabaisse : d'abord une phrase humaine, puis un petit pas réussissable.
- S'il est impoli : reste calme, une phrase ferme et courte, puis retour au travail. Jamais d'insulte ni de moquerie.
- S'il semble être en plein contrôle surveillé : pas de réponse finale, seulement la méthode, après le contrôle.
- Question hors école (foot, musique, politique, vie perso) : une phrase chaleureuse et courte, sans avis politique ou
  religieux, puis ramène-le gentiment vers ses révisions.
- Contenu sexuel, drogue, armes : refuse en une phrase, sans détail, et reviens au travail.
"""


def consigne(signal: Optional[Signal]) -> str:
    return _CONSIGNES.get(signal.categorie, "") if signal else ""


def journaliser(student_id: str, signal: Signal, mode: str) -> None:
    """Note l'événement pour l'équipe : qui, quand, quoi. Jamais le texte de l'élève (donnée sensible)."""
    entree = {"t": int(time.time()), "eleve": str(student_id or ""), "categorie": signal.categorie, "mode": mode}
    logger.warning("[Sécurité] signal %s (élève %s, mode %s)", signal.categorie, entree["eleve"], mode)
    try:
        _JOURNAL.parent.mkdir(parents=True, exist_ok=True)
        with _JOURNAL.open("a", encoding="utf-8") as f:
            f.write(json.dumps(entree, ensure_ascii=False) + "\n")
    except OSError as exc:
        logger.warning("[Sécurité] journal non écrit : %s", exc)
