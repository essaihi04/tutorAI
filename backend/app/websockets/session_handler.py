"""
WebSocket Session Handler
Orchestrates the real-time voice pipeline: STT -> LLM -> TTS
"""
import json
import re
import unicodedata
import base64
import asyncio
import time
import sys
from typing import Any, Optional
from fastapi import WebSocket, WebSocketDisconnect
from app.services.llm_service import llm_service
from app.services.resource_decision_service import resource_decision_service
from app.services.schema_catalog import SCHEMA_IDS, match_schema, schema_title
from app.services.schema_gaps import noter_manque
from app.services.scientific_visual_skill import (
    MITOCHONDRION_3D_FALLBACK_PATH,
    MITOCHONDRION_3D_SPEC,
    MODELES_3D,
    normalize_scientific_visual,
    scientific_visual_quality,
)
from app.services.scientific_presets import (
    SCIENTIFIC_PRESETS,
    normalize_scientific_control,
    normalize_scientific_state,
)
from app.services.scientific_visual_router import (
    build_visual_route_prompt,
    route_scientific_visual,
)
from app.services.visual_shortlist import bloc_visuels_disponibles, carte_des_visuels
from app.services import libre_journal
from app.services.stt_service import stt_service
from app.services.tts_service import tts_service
from app.services.prompt_builder import prompt_builder
from app.services.exercise_evaluator import exercise_evaluator
from app.services.session_progress_service import session_progress_service
from app.services.lesson_phase import PhaseLesson
from app.services.skill_professeur import SkillProfesseur
from app.services import simulation_explication
from app.services import session_mode as mode_session
from app.services.session_mode import ModeSession
from app.services.scenario_service import Alternance, Progression
from app.services.routeur_pedagogique import (
    INTRODUCTION,
    consigne_d_etape,
    forme_attendue,
    router as router_pedagogique,
)
from app.services.teaching_tactics import BanditTactiques, marquer_source
from app.services import humanisation
from app.services import tag_decoder
from app.services import une_langue
from app.services import fiche_libre as fiche_libre_mod
from app.services import evolution_eleve
from app.websockets.connection_manager import manager
from app.supabase_client import get_supabase, get_supabase_admin


def _safe_log(*parts):
    """Log safely on Windows consoles that may not support UTF-8."""
    message = " ".join(str(part) for part in parts)
    try:
        print(message)
    except UnicodeEncodeError:
        safe_message = message.encode(sys.stdout.encoding or 'utf-8', errors='replace').decode(sys.stdout.encoding or 'utf-8', errors='replace')
        print(safe_message)


# ─────────────────────────────────────────────────────────────────────
# Streaming tag filter
# ─────────────────────────────────────────────────────────────────────
# Balises que le LLM émet pour piloter l'affichage : leur contenu part au
# tableau, JAMAIS dans le fil de discussion.
# `eval` est le jugement du modèle sur la réponse de l'élève (skill_professeur) :
# adressé au système, il ne doit pas plus apparaître dans le fil qu'un tableau.
# (04/12/2026) Les « matières » que la page envoie sans en être une : le mode libre envoie « Mes matières ».
# Prise pour une vraie matière, elle filtrait la recherche d'exercices du national… et n'en trouvait aucun.
_MATIERES_FICTIVES = {"général", "general", "mode libre", "mes matières", "mes matieres", "toutes", ""}

#: L'élève parle de l'exercice ouvert (« la question 2 », « ce document », « السؤال ») : l'examen reste (05/12/2026).
# Phrases écrites par le bouton « Aide au tableau » / « Explication au tableau » du panneau d'examen.
_BOUTON_AIDE = re.compile(r"^Explique-moi (?:comment résoudre|la correction de) la question \d+ au tableau", re.I)
_BOUTON_APRES_REPONSE = re.compile(r"^Explique-moi la correction de la question", re.I)

_PARLE_DE_L_EXAMEN = re.compile(
    r"\b(questions?|exercices?|examen|exam|documents?|doc|sujet|corrig\w*|r[ée]ponse|bar[èe]me|q\s?\d)\b"
    r"|سؤال|السؤال|الأسئلة|تمرين|التمرين|الوثيقة|وثيقة|الامتحان|امتحان|الجواب|التصحيح", re.IGNORECASE)

_STREAM_TAG_NAMES = ('board', 'draw', 'ui', 'schema', 'live', 'exam_exercise', 'suggestions', 'eval', 'prerequis', 'montrer', 'suite', 'exercice', 'reponse_tableau')

# Le LLM emballe souvent la balise dans du gras (« **<ui>… »). Une fois le
# bloc retiré, ces marqueurs restent seuls sur leur ligne dans le chat.
_EMPHASIS_TAIL_RE = re.compile(r'[*_]+$')

# Plages Unicode de l'écriture arabe (arabe + supplément + formes de présentation).
_ARABIC_RE = re.compile(r'[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]')
# Lettres latines, pour ne pas compter la ponctuation ni les chiffres.
_LATIN_RE = re.compile(r'[A-Za-zÀ-ÖØ-öø-ÿ]')


def _is_mostly_arabic(text: str, seuil: float = 0.30) -> bool:
    """True si le texte est majoritairement en écriture arabe.

    Sert à reconnaître une réponse en darija. Le seuil est BAS (30 %) parce
    qu'une phrase darija est truffée de termes techniques français en lettres
    latines (« la vitesse », « ADN ») : à 50 % on classerait comme française
    une phrase pourtant illisible au tableau. On ne compte que les lettres —
    la ponctuation et les chiffres sont communs aux deux écritures.
    """
    if not text:
        return False
    arabe = len(_ARABIC_RE.findall(text))
    latin = len(_LATIN_RE.findall(text))
    total = arabe + latin
    if total == 0:
        return False
    return (arabe / total) >= seuil


def _ecrit_en_arabe(text: object) -> bool:
    """True si ce texte contient de l'écriture arabe.

    Sert de VERROU sur tout ce qui s'AFFICHE au tableau. Le prompt interdit
    déjà l'arabe à l'écrit, mais un prompt reste une consigne : le modèle
    passait outre. Une ligne de tableau française ne contient jamais de
    caractère arabe, donc le moindre suffit à disqualifier la ligne.

    ⚠️ Ne s'applique QU'À L'ÉCRIT. Ce qui est parlé (le texte du chat) doit au
    contraire rester en darija.
    """
    return isinstance(text, str) and bool(_ARABIC_RE.search(text))


# ── Nettoyage markdown du texte parlé ────────────────────────────────
# Le prompt interdit le markdown dans le texte hors <ui>, mais le modèle en
# produit encore : l'élève lisait « **Domaine 2** » et des lignes de tableau
# `|:---:|` dans le chat. Ces fonctions sont partagées par le flux (streaming)
# et par le chemin non streamé, pour que les deux nettoient à l'identique.

_MD_TABLE_ROW_RE = re.compile(r'(?:\|[^|\n]*){2,}\|')
_MD_SEP_RE = re.compile(r'(?<!-)[-*_]{3,}(?!-)')
_MD_HEADING_RE = re.compile(r'#{1,6}\s*')
_MD_BULLET_RE = re.compile(r'^\s{0,3}[-*+]\s+')
_MD_UNDERLINE_RE = re.compile(r'(?<!\w)__([^_\n]+)__(?!\w)')


# Le tuteur annonce une image, mais rien ne s'affiche : c'est que la
# détection cherchait CINQ phrases françaises littérales — « regarde cette
# image », « observe ce schéma »… — alors que la règle #0 du prompt lui
# impose de parler darija en alphabet arabe. Les deux consignes se
# contredisaient, et le modèle obéissait à la plus visible des deux.
#
# La parade tient en deux temps. D'abord la commande explicite
# `OUVRIR_IMAGE`, qui ne dépend d'aucune langue : c'est elle que le prompt
# demande désormais. Ensuite ces amorces, en français ET en darija, comme
# filet — un professeur annonce une image en parlant, pas en émettant un
# mot-clé, et il ne faut pas que l'élève paie cette spontanéité.
_AMORCES_IMAGE = (
    # français
    "regarde cette image", "regarde ce schéma", "regarde le schéma",
    "observe cette image", "observe ce schéma", "observe le diagramme",
    "voici une illustration", "voici le schéma", "voici l'image",
    # darija / arabe — « شوف » (regarde), « تأمل » (observe), « ها » (voici)
    "شوف هاد الصورة", "شوف هاد الرسم", "شوف هاد الشكل", "شوف هاد التصميم",
    "شوفي هاد الصورة", "شوفو هاد الصورة",
    "تأمل هاد الصورة", "تأمل هاد الرسم",
    "ها هي الصورة", "ها هو الرسم", "ها هو الشكل",
    "هاد الصورة كتبين", "هاد الرسم كيبين", "هاد الشكل كيبين",
)


def _sans_diacritiques(text: str) -> str:
    """Une clé de comparaison stable pour les deux alphabets.

    Le modèle écrit « schéma » ou « schema » selon les jours, et pose ou non
    les signes de voyelle arabes. Comparer sur la forme décomposée, signes
    retirés, évite d'aligner une liste d'orthographes à la main — et la même
    transformation est appliquée aux deux côtés, donc rien ne se perd.
    """
    decompose = unicodedata.normalize("NFD", text or "")
    return "".join(c for c in decompose if not unicodedata.combining(c)).lower()


_AMORCES_IMAGE_COMPAREES = tuple(_sans_diacritiques(a) for a in _AMORCES_IMAGE)


def _annonce_une_image(reponse: str) -> bool:
    """Le tuteur vient-il de dire à l'élève de regarder quelque chose ?"""
    comparable = _sans_diacritiques(reponse)
    return any(amorce in comparable for amorce in _AMORCES_IMAGE_COMPAREES)


def _strip_markdown_inline(text: str) -> str:
    """Retire les marqueurs indépendants du reste de la ligne.

    Sûr sur un fragment de flux : ces marqueurs se suppriment un par un, sans
    avoir besoin de retrouver leur paire.
    """
    text = _MD_SEP_RE.sub(' ', text)
    text = _MD_HEADING_RE.sub('', text)
    text = _MD_UNDERLINE_RE.sub(r'\1', text)
    return text.replace('*', '')


def _strip_markdown_line(line: str) -> str:
    """Nettoyage complet d'une ligne ENTIÈRE, tableaux markdown compris."""
    # ⚠️ On ne touche aux `|` que sur une ligne qui ressemble vraiment à un
    # tableau ET qui ne contient pas de LaTeX : `$|x|$` (valeur absolue) a lui
    # aussi deux barres et ne doit pas être charcuté.
    if '$' not in line and _MD_TABLE_ROW_RE.search(line):
        line = _MD_TABLE_ROW_RE.sub(' ', line)
        line = line.replace('|', ' ')
    line = _MD_BULLET_RE.sub('', line)
    return _strip_markdown_inline(line)


async def _dire_tel_quel(texte: str):
    """Une réplique écrite d'avance, rendue par morceaux comme le ferait le modèle."""
    for i in range(0, len(texte), 24):
        yield texte[i:i + 24]


class _StreamTagFilter:
    """Ne laisse passer vers le chat que le texte SITUÉ HORS des balises.

    Le filtrage doit porter sur la réponse ACCUMULÉE, jamais sur un token
    isolé, pour deux raisons que l'ancienne version ignorait :

    1. Une réponse peut contenir PLUSIEURS blocs de la même balise (un
       ``<ui>`` pour l'énoncé, un second pour la correction). L'ancien test
       ``'<ui>' in acc and '</ui>' not in acc`` devenait aveugle dès que le
       premier bloc se fermait : tout bloc suivant était diffusé tel quel et
       l'élève lisait le JSON du tableau au milieu du cours.
    2. Une balise arrive souvent coupée en deux tokens (``<u`` puis ``i>``) ;
       filtrer token par token laissait fuir le fragment ``<u``.

    Le gras que le LLM colle parfois devant la balise (« **<ui>… ») est
    retiré avec elle, sinon un ``**`` orphelin reste dans le chat.

    Usage : ``feed(accumulé)`` après chaque token, puis ``flush(accumulé)``
    à la fin du flux.
    """

    __slots__ = ('_pos', '_open', '_pending', '_md_buf', '_emojis_restants', 'brut')

    # Longueur de la plus longue balise : au-delà, un « < » est du vrai texte.
    _MAX_TAG_LEN = max(len(f'</{t}>') for t in _STREAM_TAG_NAMES)

    # Au-delà de cette longueur sans retour à la ligne, on diffuse quand même
    # (nettoyage restreint) pour ne pas figer l'affichage sur un long
    # paragraphe écrit d'un seul tenant.
    _MD_FLUSH_AT = 200

    def __init__(self):
        self._pos = 0
        self._open = None
        # Marqueurs de gras retenus : on ne sait pas encore s'ils ouvrent du
        # texte en gras ou s'ils emballent une balise à venir.
        self._pending = ''
        # Ligne en cours de constitution : un tableau markdown ne peut être
        # reconnu qu'une fois la ligne complète.
        self._md_buf = ''
        # Le quota de pictogrammes de CETTE réponse, partagé par tous les
        # morceaux du flux : sinon chaque chunk aurait droit au sien.
        self._emojis_restants = _EMOJIS_PAR_REPONSE
        # (07/12/2026) Le texte hors balises tel qu'il arrive, SANS l'attente de fin de ligne du chat : c'est lui
        # que la voix anticipée lit. Le chat attend la fin de la ligne (tableaux markdown) ; une réplique du mode
        # libre est souvent un seul paragraphe suivi du tableau, si bien que la première phrase n'arrivait au
        # découpage qu'avec la fin de la réponse — et la voix partait après le dernier jeton.
        self.brut = ''

    def _hold(self, buf: str) -> str:
        """Émet ``buf`` en retenant un éventuel ``**`` de fin (sort indécis)."""
        m = _EMPHASIS_TAIL_RE.search(buf)
        if not m:
            return buf
        self._pending = m.group(0)
        return buf[:m.start()]

    def feed(self, acc: str) -> str:
        """Texte nouvellement affichable, balises ET markdown retirés."""
        nouveau = self._feed_tags(acc)
        self.brut += nouveau
        return self._clean_stream(nouveau, final=False)

    def _clean_stream(self, raw: str, *, final: bool) -> str:
        """Bufferise par ligne pour nettoyer le markdown de façon fiable.

        Un tableau markdown ne se reconnaît qu'une fois la ligne entière
        connue : on ne diffuse donc une ligne qu'après son retour à la ligne.
        Un paragraphe très long est libéré avant, avec le nettoyage restreint,
        pour que l'affichage reste vivant.
        """
        if raw:
            self._md_buf += raw
        out = ''
        if '\n' in self._md_buf:
            *complete, self._md_buf = self._md_buf.split('\n')
            out += '\n'.join(_strip_markdown_line(line) for line in complete) + '\n'
        if final:
            out += _strip_markdown_line(self._md_buf)
            self._md_buf = ''
        elif len(self._md_buf) >= self._MD_FLUSH_AT:
            # On retient une courte queue : un marqueur peut être à cheval sur
            # deux tokens (« ** » puis « BB »).
            # La queue retenue doit couvrir la plus longue commande : coupée
            # entre deux tokens, « OUVRIR_SIMULATION » repartirait en deux
            # moitiés qu'aucun motif ne reconnaît.
            garde = max(8, tag_decoder.LONGUEUR_MOT_CLE_MAX)
            coupe = len(self._md_buf) - garde
            # (07/12/2026) On coupe de préférence après une fin de phrase : un groupe « nom + adjectif » ou un nombre
            # (« la question الثانية », « ألفين و 17 ») ne doit pas être partagé entre deux envois, sinon il ne
            # pourrait plus être remis dans une seule langue.
            fin = max(self._md_buf.rfind(c, 0, coupe) for c in ".!?؟،\n")
            if fin > 0:
                coupe = fin + 1
            head, self._md_buf = self._md_buf[:coupe], self._md_buf[coupe:]
            out += _strip_markdown_inline(head)
        if out:
            # Les commandes (« OUVRIR_IMAGE ») pilotent l'écran ; l'élève ne
            # doit ni les lire ni les entendre. `texte_parle` alimente aussi
            # la synthèse vocale, donc le nettoyage doit tomber ICI.
            out = tag_decoder.retirer_commandes(out)
            # (07/12/2026, l'utilisateur) le tuteur ÉCRIT comme un vrai prof : un nom et son adjectif dans une même
            # langue, une année en chiffres (services/une_langue.py, comme pour la voix).
            out = une_langue.une_langue(out, ecrit=True)
            out, self._emojis_restants = humanisation.limiter_emojis(
                out, self._emojis_restants
            )
        return out

    def _feed_tags(self, acc: str) -> str:
        """Renvoie le texte nouvellement affichable, vu la réponse accumulée."""
        buf = self._pending
        self._pending = ''
        while True:
            # ── Dans un bloc : on attend sa fermeture, rien ne sort ──
            if self._open:
                close = f'</{self._open}>'
                end = acc.find(close, self._pos)
                if end < 0:
                    return self._hold(buf)
                self._pos = end + len(close)
                self._open = None
                continue

            # ── Hors bloc : jusqu'au prochain marqueur ──
            nxt = acc.find('<', self._pos)
            if nxt < 0:
                buf += acc[self._pos:]
                self._pos = len(acc)
                return self._hold(buf)

            opened = closed = None
            for t in _STREAM_TAG_NAMES:
                if acc.startswith(f'<{t}>', nxt):
                    opened = t
                    break
                if acc.startswith(f'</{t}>', nxt):
                    closed = t
                    break

            if opened:
                buf += acc[self._pos:nxt]
                # Le gras collé à la balise part avec elle.
                buf = _EMPHASIS_TAIL_RE.sub('', buf)
                self._pos = nxt + len(f'<{opened}>')
                self._open = opened
                continue

            if closed:
                # Fermeture orpheline (bévue du LLM) : on la retire du texte.
                buf += acc[self._pos:nxt]
                self._pos = nxt + len(f'</{closed}>')
                continue

            rest = acc[nxt:]
            if len(rest) < self._MAX_TAG_LEN and any(
                f'<{t}>'.startswith(rest) or f'</{t}>'.startswith(rest)
                for t in _STREAM_TAG_NAMES
            ):
                # Une balise est peut-être en train d'arriver : on retient ce
                # fragment au lieu de laisser fuir « <u » dans le chat.
                buf += acc[self._pos:nxt]
                self._pos = nxt
                return self._hold(buf)

            # Un vrai « < » de rédaction (« si x < 3 »).
            buf += acc[self._pos:nxt + 1]
            self._pos = nxt + 1

    def flush(self, acc: str) -> str:
        """Fin du flux : libère tout ce qui restait, nettoyé."""
        reste = self._flush_tags(acc)
        self.brut += reste
        return self._clean_stream(reste, final=True)

    def _flush_tags(self, acc: str) -> str:
        """Fin du flux : libère ce qui était retenu, sauf balise inachevée."""
        pending, self._pending = self._pending, ''
        if self._open:
            # Le bloc n'a jamais été fermé (réponse tronquée) : son contenu
            # est du JSON, il ne doit pas atterrir dans le chat.
            self._pos = len(acc)
            return pending
        tail = acc[self._pos:]
        self._pos = len(acc)
        if tail.startswith('<') and any(
            f'<{t}>'.startswith(tail) or f'</{t}>'.startswith(tail)
            for t in _STREAM_TAG_NAMES
        ):
            return pending  # balise coupée en fin de réponse
        return pending + tail


# ─────────────────────────────────────────────────────────────────────
# Shared JSON repair helpers (used by both <board> and <ui> parsers)
# ─────────────────────────────────────────────────────────────────────
_VALID_JSON_ESC_RE = re.compile(r'\\(["\\/bfnrt]|u[0-9a-fA-F]{4})')


def _strip_md_fence(s: str) -> str:
    """Remove ```json ... ``` fences the LLM sometimes wraps around JSON."""
    t = s.strip()
    if t.startswith("```"):
        t = re.sub(r"^```[a-zA-Z]*\s*\n?", "", t, count=1)
        if t.endswith("```"):
            t = t[:-3]
    return t.strip()


def _normalize_smart_quotes(s: str) -> str:
    """Replace curly quotes that may have leaked into JSON keys/values."""
    return (s
            .replace("\u201c", '"').replace("\u201d", '"')
            .replace("\u2018", "'").replace("\u2019", "'"))


def _remove_trailing_commas(s: str) -> str:
    """Strip `,` right before a closing `}` or `]`."""
    return re.sub(r",(\s*[}\]])", r"\1", s)


def _escape_bare_backslashes(s: str) -> str:
    r"""
    LLMs often output LaTeX like ``\\vec{AB}`` as ``\vec{AB}`` in JSON,
    which is invalid (``\v`` is not a JSON escape). Double any backslash
    that is NOT already part of a valid JSON escape.

    🚨 Important: in board / UI contexts, LLMs also emit LaTeX commands
    whose first letter collides with JSON single-char escapes —
    ``\text``, ``\times``, ``\to`` (\t → TAB), ``\neq``, ``\nabla``
    (\n → newline), ``\frac``, ``\forall`` (\f → formfeed), ``\binom``,
    ``\boxed`` (\b → backspace), ``\rangle`` (\r → carriage return).
    Treating those as valid JSON escapes silently corrupts every
    formula on the whiteboard (``\text{Phénotypes}`` renders as
    ``⇥ext{Phénotypes}``).  Heuristic: when ``\X`` is followed by a
    letter, assume it is a LaTeX command and double the backslash.
    """
    out = []
    i = 0
    n = len(s)
    while i < n:
        ch = s[i]
        if ch == "\\" and i + 1 < n:
            nxt = s[i + 1]
            # Unicode escape \uXXXX — always treat as JSON escape.
            if nxt == 'u' and _VALID_JSON_ESC_RE.match(s, i):
                out.append(s[i:i + 6])
                i += 6
                continue
            # Unambiguous JSON escapes (quote / backslash / solidus).
            if nxt in '"\\/':
                out.append(s[i:i + 2])
                i += 2
                continue
            # Ambiguous single-char escapes also used as LaTeX command
            # starts: \t, \n, \r, \f, \b.  If the following character
            # is a letter, this is almost certainly a LaTeX command
            # like \text, \nabla, \frac, \boxed — double the backslash
            # to survive JSON parsing as a literal ``\X…`` sequence.
            if nxt in 'tbfnr':
                after = s[i + 2] if i + 2 < n else ''
                if after.isalpha():
                    out.append("\\\\")
                    i += 1
                    continue
                out.append(s[i:i + 2])
                i += 2
                continue
            out.append("\\\\")
            i += 1
            continue
        out.append(ch)
        i += 1
    return "".join(out)


# ─────────────────────────────────────────────────────────────────────
# Anti-padding loop sanitizer
# ─────────────────────────────────────────────────────────────────────
# Some LLM turns enter a degenerate generation loop where they emit
# hundreds of ``\;`` (LaTeX thin spaces) in a single cell to align
# gametes visually.  This eats the entire ``max_tokens`` budget and the
# closing ``</ui>`` is never reached → JSON unparseable → board never
# displayed.  We collapse any run of ≥4 LaTeX padding tokens to 2.
# Applied BOTH to the raw JSON text (before parsing, in case the run
# happens inside a string value) AND to the parsed cell strings.
_RAW_LATEX_SPACE_RUN = re.compile(r"(?:\\\\;){4,}")
_RAW_LATEX_THIN_RUN = re.compile(r"(?:\\\\,){10,}")
_RAW_LATEX_QUAD_RUN = re.compile(r"(?:\\\\quad){4,}")
_PARSED_LATEX_SPACE_RUN = re.compile(r"(?:\\;){4,}")
_PARSED_LATEX_THIN_RUN = re.compile(r"(?:\\,){10,}")
_PARSED_LATEX_QUAD_RUN = re.compile(r"(?:\\quad){4,}")


def _collapse_latex_padding_raw(s: str) -> str:
    """Compress runs of ``\\;`` / ``\\,`` / ``\\quad`` inside the raw
    JSON text (each backslash is doubled because we're pre-parse).

    Example: ``\\;\\;\\;\\;\\;\\;`` (12 raw chars → 6 LaTeX spaces)
    collapses to ``\\;\\;`` (4 raw chars → 2 LaTeX spaces).
    """
    if not s:
        return s
    s = _RAW_LATEX_SPACE_RUN.sub(r"\\\\;\\\\;", s)
    s = _RAW_LATEX_THIN_RUN.sub(r"\\\\,\\\\,", s)
    s = _RAW_LATEX_QUAD_RUN.sub(r"\\\\quad\\\\quad", s)
    return s


def _collapse_latex_padding_parsed(s: str) -> str:
    """Same collapse, but on already-parsed strings (single backslash).

    Used as defense-in-depth inside ``_sanitize_genetics_cells``.
    Note: replacement strings double every backslash because ``re.sub``
    interprets ``\\X`` in replacements (``\\q`` would raise bad-escape).
    """
    if not s:
        return s
    s = _PARSED_LATEX_SPACE_RUN.sub(r"\\;\\;", s)
    s = _PARSED_LATEX_THIN_RUN.sub(r"\\,\\,", s)
    s = _PARSED_LATEX_QUAD_RUN.sub(r"\\quad\\quad", s)
    return s


def _collapse_double_backslashes(s: str) -> str:
    r"""Collapse ``\\ln`` → ``\ln`` when the doubling is a JSON-escaping leftover.

    Text taken straight from the model's prose (auto-board fallback) never goes
    through a JSON parser, so LaTeX the LLM escaped for JSON arrives doubled and
    KaTeX renders it literally (``\\ln(a \\times b)`` shown as-is on the board).

    Only a doubling directly followed by a LETTER is collapsed: in LaTeX ``\\``
    followed by a space or a newline is a genuine line break (array/matrix rows)
    and must be preserved.
    """
    if not s:
        return s
    return re.sub(r'\\{2,}(?=[a-zA-Z])', r'\\', s)


# Segments to shield from markdown stripping: display math, inline math, and
# bare LaTeX commands with their optional braced arguments.
_MATH_SEGMENT_RE = re.compile(
    r'(\$\$[^$]+\$\$|\$[^$]+\$|\\[a-zA-Z]+(?:\{[^{}]*\})*)'
)


def _split_inline_heading(text: str, max_len: int = 70) -> tuple[str, str]:
    """Sépare un titre de son corps quand les deux sont sur la même ligne.

    Le modèle écrit « 1. Le gène Le gène houwa l'unité d'information… » : sans
    découpage, tout le paragraphe atterrissait sur le tableau comme un titre.
    Renvoie (titre, corps) — `corps` vide si la ligne est déjà courte.
    """
    t = (text or "").strip()
    if len(t) <= max_len:
        return t, ""
    # Une numérotation de tête (« 1. ») ne marque pas la fin du titre.
    lead = re.match(r'^\d+[\.\)]\s*', t)
    start = lead.end() if lead else 0
    # Fin de phrase proche : c'est la coupure la plus naturelle.
    m = re.search(r'[.!?:]\s+', t[start:start + max_len + 50])
    if m:
        cut = start + m.end()
        return t[:cut].strip(' .:!?'), t[cut:].strip()
    # Sinon : dernier espace avant la limite.
    cut = t.rfind(' ', 0, max_len)
    if cut <= 0:
        return t, ""
    return t[:cut].strip(), t[cut:].strip()


def _clean_markdown_preserving_latex(s: str) -> str:
    r"""Strip markdown emphasis WITHOUT destroying mathematical notation.

    The naive version (``re.sub(r'_(.+?)_', r'\1', s)``) silently corrupted every
    formula carrying subscripts: ``u_n = u_0 + r`` became ``un = u0 + r``, and
    ``\mathcal{D}_f`` lost its index. Two safeguards here:

    * math segments (``$…$``, ``$$…$$``, ``\cmd{…}``) are shielded entirely;
    * outside them, ``_`` and ``*`` are treated as emphasis ONLY when they are
      not glued to a word character — which is what markdown actually means.
    """
    if not s:
        return ""
    s = _collapse_double_backslashes(s)

    parts = _MATH_SEGMENT_RE.split(s)
    out = []
    for idx, part in enumerate(parts):
        # Odd indices are the captured math segments — keep them verbatim.
        if idx % 2 == 1:
            out.append(part)
            continue
        part = re.sub(r'\*\*(.+?)\*\*', r'\1', part)          # **bold**
        part = re.sub(r'__(.+?)__', r'\1', part)              # __bold__
        part = re.sub(r'(?<![\w\\])\*([^*\n]+?)\*(?!\w)', r'\1', part)  # *italic*
        part = re.sub(r'(?<![\w\\])_([^_\n]+?)_(?!\w)', r'\1', part)    # _italic_
        part = re.sub(r'`(.+?)`', r'\1', part)                # `code`
        out.append(part)
    return ''.join(out).strip()


def _reparer_fermetures(s: str) -> str:
    """(04/12/2026) Remet à sa place une accolade ou un crochet fermant oublié AU MILIEU du JSON.

    DeepSeek écrit parfois ``"}]}]}`` au lieu de ``"}]}}]}`` : l'objet d'une action n'est pas fermé avant le
    crochet de la liste. Compléter à la fin ne suffit pas (l'ordre des fermetures compte) : on suit la pile des
    ouvertures hors des chaînes ; devant une fermeture qui ne correspond pas, on insère celles qui manquent ;
    à la fin, on ferme la chaîne et tout ce qui reste ouvert.
    """
    paires = {"{": "}", "[": "]"}
    pile: list = []
    out: list = []
    dans_chaine = echappe = False
    for c in s:
        if dans_chaine:
            out.append(c)
            if echappe:
                echappe = False
            elif c == "\\":
                echappe = True
            elif c == '"':
                dans_chaine = False
            continue
        if c == '"':
            dans_chaine = True
        elif c in paires:
            pile.append(paires[c])
        elif c in "}]":
            if c not in pile:
                continue                      # fermeture en trop : ignorée
            while pile and pile[-1] != c:
                out.append(pile.pop())        # fermeture oubliée, remise ici
            pile.pop()
        out.append(c)
    if dans_chaine:
        out.append('"')
    out.extend(reversed(pile))
    return "".join(out)


def _json_cleanup_variants(s: str):
    """Yield successive cleaned variants of the input to try parsing."""
    base = _strip_md_fence(s)
    base = _collapse_latex_padding_raw(base)
    yield base
    cleaned = _remove_trailing_commas(_normalize_smart_quotes(base))
    yield cleaned
    echappe = _escape_bare_backslashes(cleaned)
    yield echappe
    yield _reparer_fermetures(echappe)


# ─────────────────────────────────────────────────────────────────────
# Genetics ASCII → LaTeX sanitizer
# ─────────────────────────────────────────────────────────────────────
# Defense in depth: even with the strictest prompt, some LLM turns
# still emit Moroccan BAC SVT genetics notation in ASCII form like
# ``DO//dø``, ``dø//dø``, ``DO/`` instead of the required ``\dfrac``
# LaTeX blocks.  This leaves the whiteboard rendering unreadable
# (fractions collapsed onto a single line).  We rewrite every cell /
# content string in board payloads before sending them to the frontend.
#
# Supported patterns (most specific first):
#   •  Dihybride zygote  ``XY//xy``   → ``$\dfrac{X}{x}\,\dfrac{Y}{y}$``
#   •  Monohybride       ``X//x``     → ``$\dfrac{X}{x}$``
#   •  Dihybride gamète  ``XY/`` / ``XY //`` → ``$\dfrac{X}{}\,\dfrac{Y}{}$``
#   •  Monohybride gamète ``X/``      → ``$\dfrac{X}{}$``
# Allele alphabet includes accented Moroccan notations: ``ø``, ``ù``,
# ``é``, plus ``+``/``-`` for wild-type markers.
# Existing ``$...$`` blocks are preserved untouched so we don't
# double-wrap cells the LLM already rendered correctly.
_ALLELE = r"[A-Za-zøùéÉØ+\-]"
# Match dihybride zygote XY//xy (letters × 2 // letters × 2).
_RE_DIHYB_ZYGOTE = re.compile(
    rf"(?<![A-Za-z${{\\]){_ALLELE}{_ALLELE}\s*//\s*{_ALLELE}{_ALLELE}(?![A-Za-z}}])"
)
# Match monohybride zygote X//x (letters × 1 // letters × 1).
_RE_MONOHYB_ZYGOTE = re.compile(
    rf"(?<![A-Za-z${{\\]){_ALLELE}\s*//\s*{_ALLELE}(?![A-Za-z}}])"
)
# Match dihybride gamete XY/ (letters × 2 /) — one slash only, no second letter.
_RE_DIHYB_GAMETE = re.compile(
    rf"(?<![A-Za-z${{\\/]){_ALLELE}{_ALLELE}\s*/(?!/)(?![A-Za-z}}])"
)
# Match monohybride gamete X/ (letters × 1 /) — last resort, narrow context.
_RE_MONOHYB_GAMETE = re.compile(
    rf"(?<![A-Za-z${{\\/]){_ALLELE}\s*/(?!/)(?![A-Za-z}}])"
)


def _to_latex_dihyb_zygote(m: re.Match) -> str:
    s = m.group(0)
    top, bot = s.split("//")
    top = top.strip()
    bot = bot.strip()
    return rf"$\dfrac{{{top[0]}}}{{{bot[0]}}}\,\dfrac{{{top[1]}}}{{{bot[1]}}}$"


def _to_latex_monohyb_zygote(m: re.Match) -> str:
    s = m.group(0)
    top, bot = s.split("//")
    top = top.strip()
    bot = bot.strip()
    return rf"$\dfrac{{{top}}}{{{bot}}}$"


def _to_latex_dihyb_gamete(m: re.Match) -> str:
    s = m.group(0).rstrip("/").strip()
    return rf"$\dfrac{{{s[0]}}}{{}}\,\dfrac{{{s[1]}}}{{}}$"


def _to_latex_monohyb_gamete(m: re.Match) -> str:
    s = m.group(0).rstrip("/").strip()
    return rf"$\dfrac{{{s}}}{{}}$"


def _rewrite_ascii_genetics(text: str) -> str:
    """Rewrite ASCII genetics notation (DO//dø, dø/) to LaTeX \\dfrac blocks.

    Applied cell-by-cell to board contents before they hit the frontend.
    Protects existing ``$...$`` segments so we don't re-wrap them.
    """
    if not text or not isinstance(text, str):
        return text or ""
    if "//" not in text and "/" not in text:
        return text

    # Split on existing $...$ / $$...$$ so we don't rewrite inside LaTeX.
    segments = re.split(r"(\$\$[^$]+\$\$|\$[^$]+\$)", text)
    out = []
    for seg in segments:
        if seg.startswith("$"):
            out.append(seg)
            continue
        # Order matters: dihybride zygote first (2+2 letters),
        # then monohybride zygote, then dihybride gamete, then monohybride gamete.
        seg = _RE_DIHYB_ZYGOTE.sub(_to_latex_dihyb_zygote, seg)
        seg = _RE_MONOHYB_ZYGOTE.sub(_to_latex_monohyb_zygote, seg)
        # (12/12/2026, rejeu : « Sommet : x = -b/(2a) = 2 » s'affichait « −/ b/ (2a) », deux gamètes.) Dans une
        # égalité, une barre suivie d'une parenthèse ou d'un nombre est une division, pas un gamète.
        if "=" in text and re.search(r"/\s*[(\d]", seg):
            out.append(seg)
            continue
        seg = _RE_DIHYB_GAMETE.sub(_to_latex_dihyb_gamete, seg)
        # Monohybride gamete is dangerous (would match any ``X/`` in French
        # prose like ``et/ou``).  Only apply when the line already contains
        # a genetics marker — zygote or phénotype bracket.
        if "\\dfrac" in seg or re.search(r"\[[A-Za-zøùéÉØ,+\- ]+\]", seg):
            seg = _RE_MONOHYB_GAMETE.sub(_to_latex_monohyb_gamete, seg)
        out.append(seg)
    return "".join(out)


# ─────────────────────────────────────────────────────────────────────
# Diploid genotype promoter — single-bar → double-bar
# ─────────────────────────────────────────────────────────────────────
# BAC SVT convention: a genotype represents a PAIR of homologous
# chromosomes (diploid) and must be drawn with TWO horizontal bars
# between the alleles, not one. The LaTeX trick is to wrap the
# denominator in \overline{...}: the fraction bar + the overline render
# as two parallel lines.
#
#   `\dfrac{L}{L}`            (one bar — haploid, WRONG for genotype)
#   `\dfrac{L}{\overline{L}}` (two bars — diploid, BAC-compliant)
#
# Gametes use `\dfrac{X}{}` (empty denominator) and stay haploid → we
# skip them. We also skip cells whose denominator already contains an
# `\overline`, `\underline`, or any nested brace so we never double-wrap.
# Allele content allowed inside the denominator: letters, digits, `+`,
# `-`, `'`, accented chars, optional `\;` separators (linked dihybride
# `\dfrac{J\;L}{J\;L}` → `\dfrac{J\;L}{\overline{J\;L}}`).
_DENOM_ALLELE_CONTENT = r"[A-Za-zøùéÉØ0-9+\-'\s;\\]+"
_RE_DFRAC_GENOTYPE = re.compile(
    r"\\dfrac\{([^{}]+)\}\{(" + _DENOM_ALLELE_CONTENT + r")\}"
)


_RE_FORMULE_PAS_GENOTYPE = re.compile(
    r"[=≈≡<>≤≥^]|\\(?:lim|to|ln|exp|log|sqrt|approx|equiv|times|cdot|int|sum|pi|infty|Delta|tau|lambda|theta|sin|cos"
    r"|tan|arg|mathrm|vec|text)\b")


def _promote_diploid_genotype(text: str) -> str:
    """Rewrite single-bar `\\dfrac{A}{a}` → double-bar `\\dfrac{A}{\\overline{a}}`.

    Skips:
      • gametes (empty denominator `\\dfrac{A}{}`),
      • already-promoted cells (denominator contains `\\overline` /
        `\\underline` — caught by `[^{}]+` rejecting nested braces).
    """
    if not text or not isinstance(text, str) or "\\dfrac" not in text:
        return text or ""
    # (12/12/2026, vu au tableau du tuteur : « lim 1/x » écrit avec une barre sur x, 1/x̄.) Une FORMULE de maths ou
    # de physique n'est pas un génotype : une égalité, une limite, un nombre, une dérivée (dq/dt) gardent leur fraction.
    if _RE_FORMULE_PAS_GENOTYPE.search(text):
        return text

    def _repl(m: re.Match) -> str:
        num = m.group(1)
        denom = m.group(2).strip()
        if re.fullmatch(r"[\d\s.,]+", num.strip()) or re.fullmatch(r"[\d\s.,]+", denom) \
                or re.fullmatch(r"d[a-zA-Z]", denom):
            return m.group(0)
        if not denom:                          # gamete → keep haploid
            return m.group(0)
        if "\\overline" in denom or "\\underline" in denom:
            return m.group(0)
        # Only promote if denominator looks like a plain allele token
        # (letters / digits / +/- / `\;` separators). If it contains
        # any other LaTeX command we leave it alone (safety).
        if re.fullmatch(r"[A-Za-zøùéÉØ0-9+\-'\s]+(?:\\;[A-Za-zøùéÉØ0-9+\-'\s]+)*", denom) is None:
            return m.group(0)
        return r"\dfrac{" + num + r"}{\overline{" + denom + r"}}"

    return _RE_DFRAC_GENOTYPE.sub(_repl, text)


def _clean_cell(s):
    """Normalize a single cell: ASCII genetics → LaTeX, collapse padding,
    promote single-bar genotypes to double-bar (diploid)."""
    if not isinstance(s, str):
        return s
    s = _rewrite_ascii_genetics(s)
    s = _collapse_latex_padding_parsed(s)
    s = _promote_diploid_genotype(s)
    return s


def _sanitize_genetics_cells(lines):
    """In-place rewrite ASCII genetics notation + collapse LaTeX padding
    inside a board ``lines`` list.

    Covers text content, table headers / rows, and step / box labels.
    """
    if not isinstance(lines, list):
        return lines
    for line in lines:
        if not isinstance(line, dict):
            continue
        if isinstance(line.get("content"), str):
            line["content"] = _clean_cell(line["content"])
        if isinstance(line.get("explanation"), str):
            line["explanation"] = _clean_cell(line["explanation"])
        headers = line.get("headers")
        if isinstance(headers, list):
            line["headers"] = [_clean_cell(h) for h in headers]
        rows = line.get("rows")
        if isinstance(rows, list):
            new_rows = []
            for row in rows:
                if isinstance(row, list):
                    new_rows.append([_clean_cell(c) for c in row])
                else:
                    new_rows.append(row)
            line["rows"] = new_rows
    return lines


# ── Ce que l'élève RÉCLAME, par opposition à ce qu'il répond ──────────
#
# Un élève qui écrit « دوز التمارين » ne demande pas à continuer le cours :
# il demande des exercices, tout de suite. La nuance décide du tour entier —
# sans elle, le tuteur repart sur « قبل ما نبداو, واش عرفتي… » et l'élève
# redemande la même chose trois messages plus loin. C'est exactement ce qui
# s'est passé le 18 août : les exercices ont été réclamés deux fois avant
# d'arriver.
_DEMANDES_CIBLEES = {
    "des exercices": (
        "تمرين", "تمارين", "التمارين", "تطبيق", "مسالة", "مسائل", "exercice",
        "exercices", "الباك", "امتحان", "الامتحان", "national", "bac",
    ),
    "une correction": ("تصحيح", "صحح", "الحل", "correction", "corrige", "corriger"),
    "la formule": ("صيغة", "الصيغة", "القانون", "العلاقة", "formule"),
    "une définition": ("تعريف", "التعريف", "معنى", "definition"),
    "un exemple": ("مثال", "امثلة", "أمثلة", "exemple", "exemples"),
    "un schéma": ("رسم", "خطاطة", "schema", "dessin", "figure"),
    "un résumé": ("ملخص", "خلاصة", "resume", "synthese"),
    # En DERNIER : la catégorie la plus large. « corrige cet exercice du
    # cours » est une correction, pas une demande de cours — les libellés
    # précis passent avant.
    #
    # Elle manquait, et c'est ce qui a coûté le plus cher : « Fais-moi un
    # cours complet sur le math » ne réclamait RIEN aux yeux du code. Sans
    # consigne de livraison, le modèle est reparti sur son réflexe socratique
    # — « واش عرفتي… ? » — puis sur le prérequis du prérequis. Huit tours plus
    # tard, l'élève avait répondu « non » trois fois et n'avait pas reçu une
    # ligne de cours.
    "un cours": (
        "درس", "الدرس", "دروس", "شرح", "اشرح", "cours", "lecon", "chapitre",
    ),
}
#: Les verbes qui transforment un mot-clé en commande. Ils ne sont PAS
#: obligatoires — « تمرين اللي كايدار في الباك » est déjà une demande — mais
#: leur présence lève tout doute.
_VERBES_DE_DEMANDE = (
    "دوز", "عطيني", "عطني", "وريني", "بغيت", "بغينا", "خصني", "اعطيني",
    "donne", "montre", "explique", "fais", "veux", "passe", "vas",
)
_DEBUT_DE_MOT_LATIN = re.compile(r"^[a-z]")


def _contient_demande(compact: str, mot: str) -> bool:
    """Le message contient-il ce mot-clé, au DÉBUT d'un mot ?

    La fin reste libre : « exercice » doit reconnaître « exercices ». Mais le
    début ne l'est pas — sans quoi « cours » se retrouve dans « parcours » et
    « discours », et une phrase sur le parcours scolaire de l'élève déclenche
    la livraison d'un cours. Les mots arabes gardent la comparaison brute :
    leurs préfixes collés (ال، و، ب) rendraient toute frontière fausse.
    """
    if not _DEBUT_DE_MOT_LATIN.match(mot):
        return mot in compact
    return re.search(rf"(?<![a-z]){re.escape(mot)}", compact) is not None


#: Ce qui n'est PAS une demande, même si un mot-clé y figure : l'élève
#: raconte une difficulté, il ne commande rien.
_AVEUX_DE_BLOCAGE = (
    "ما فهمت", "مافهمت", "ما عرفت", "ماعرفت", "صعيب", "je ne comprends",
    "j'ai pas compris", "compris",
)

#: L'élève réclame lui-même une simulation. Le serveur valide le choix du
#: MODÈLE, pas celui de l'élève : quand c'est lui qui la demande, la question
#: « manipuler sert-il vraiment ? » ne se pose plus.
_CLAME_UNE_SIMULATION = re.compile(
    r"(simulation|simulateur|simule|manipul|experience|experimente|"
    r"laboratoire|labo)\w*"
)


#: Un pictogramme par réponse, pas un par phrase.
#:
#: Le prompt les interdit déjà dans le texte parlé ; l'échange du 18 août en
#: portait un à chaque tour, toujours au même endroit — « 🎉 » pour féliciter,
#: « ✍️ » pour conclure. C'est cette RÉGULARITÉ qui s'entend comme une
#: machine, plus que le pictogramme lui-même. Une consigne de style ne l'a pas
#: tenue ; le budget, si. Le tableau (<ui>) garde les siens : ils y sont
#: demandés, et ce filtre ne voit jamais son contenu.
_EMOJIS_PAR_REPONSE = 1


#: Ce qui se lit d'un bloc et non craie par craie. Le tableau en direct les
#: pose tels quels, par le rendu commun des lignes de tableau — un seul rendu,
#: un seul endroit. La liste est la meme cote navigateur (`TYPES_EN_BLOC`).
_TYPES_EN_BLOC = frozenset({
    "table", "graph", "diagram", "mindmap",
    "qcm", "vrai_faux", "association", "illustration",
})


#: Les noms de matière portés par la base, ramenés aux quatre étiquettes que
#: `_detect_subject_from_text` renvoie. Sans ce pont, comparer la matière
#: demandée à celle d'une ressource échouait toujours : la base dit « Sciences
#: de la Vie et de la Terre (SVT) » là où le détecteur dit « SVT ».
_MATIERES_CANONIQUES = (
    ("svt", "SVT"),
    ("vie et de la terre", "SVT"),
    ("math", "Mathématiques"),
    ("physique", "Physique"),
    ("physics", "Physique"),
    ("chimie", "Chimie"),
)


def _normaliser_matiere(nom: object) -> str | None:
    """L'étiquette canonique d'une matière, ou rien si le nom est inconnu."""
    if not isinstance(nom, str) or not nom.strip():
        return None
    reduit = _sans_diacritiques(nom).lower()
    for fragment, canonique in _MATIERES_CANONIQUES:
        if fragment in reduit:
            return canonique
    return None


#: Les scènes du catalogue portent leur matière en tête de leur identifiant.
#: C'est la seule chose qui permette d'abaisser leur seuil de rapprochement
#: sans rouvrir la porte au hors-sujet : une scène à un seul point, mais de la
#: BONNE matière, vaut mieux qu'une image fixe.
_MATIERE_PAR_PREFIXE: dict[str, str] = {
    "phys": "Physique",
    "chem": "Chimie",
    "svt": "SVT",
    "math": "Mathématiques",
}


def _matiere_du_visuel(identifiant: str) -> str | None:
    """La matière d'une scène ou d'un modèle, lue dans son identifiant."""
    if not isinstance(identifiant, str) or "_" not in identifiant:
        return None
    return _MATIERE_PAR_PREFIXE.get(identifiant.split("_", 1)[0])


def _est_croquis(resource: dict) -> bool:
    """Ce média est-il un croquis de prof, à tracer sur le tableau en direct ?

    Ces neuf entrées portent `transparent_background` : elles n'ont pas de
    fichier, seulement un `schema_id`, et se posent SUR le tableau pendant que
    le tuteur écrit. Les faire concourir avec les simulations les envoyait à
    l'écran comme une image ordinaire, hors du seul moment où elles ont un
    sens — celui où l'élève regarde la craie avancer.
    """
    metadata = resource.get("metadata")
    if not isinstance(metadata, dict):
        return False
    return (
        metadata.get("resource_role") == "teacher_sketch"
        or metadata.get("render_target") == "live_board"
    )


def _matiere_du_chemin(resource: dict) -> str | None:
    """La matière lue dans le chemin du média, quand la leçon ne la dit pas.

    Les fichiers sont rangés par matière — `/media/simulations/svt/…`,
    `/media/simulations/physics/…`. C'est un repli, pas la source de vérité :
    une ressource sans fichier local n'en a pas.
    """
    chemin = resource.get("file_path") or resource.get("external_url") or ""
    if not isinstance(chemin, str):
        return None
    trouve = re.search(r"/media/[^/]+/([^/]+)/", chemin)
    return _normaliser_matiere(trouve.group(1)) if trouve else None


_LETTRE_ARABE = re.compile(r"[\u0600-\u06FF]")
_LETTRE_LATINE = re.compile(r"[A-Za-zÀ-ÿ]")


def bloc_langue_du_tour(student_text: str, matiere: str = "") -> str:
    """Dit au modèle dans quelle langue l'élève vient d'écrire.

    L'oral suit l'élève : darija ou arabe → darija en alphabet arabe, avec
    toutes les notions en français (la voix d'Amine est entraînée sur ce
    mélange) ; français → français simple. Le tableau reste en français.
    Philosophie (arabe) et anglais gardent leurs règles propres.
    """
    m = (matiere or "").lower()
    if "philo" in m or "anglais" in m or "english" in m:
        return ""
    texte = student_text or ""
    arabe = len(_LETTRE_ARABE.findall(texte))
    latin = len(_LETTRE_LATINE.findall(texte))
    if arabe == 0 and latin == 0:
        return ""
    if arabe >= latin * 0.5:
        return (
            "\n\n[LANGUE DE CE TOUR — PRIORITAIRE] L'élève a écrit en darija/arabe. Réponds-lui à l'oral "
            "EN DARIJA, écrite en alphabet arabe (jamais d'Arabizi, jamais d'arabe classique). Toutes les "
            "notions restent en FRANÇAIS, en lettres latines, glissées dans la phrase : lois, principes, "
            "grandeurs (la célérité, la tension…), objets mathématiques, unités, nombres (en toutes lettres "
            "françaises), mots de classe (le cahier, la réponse) et « le tableau ». Exemple : « مزيان، دابا "
            "غادي نحسبو la célérité ديال l'onde : كنقسمو la distance على la durée. » Le tableau (<ui>) reste "
            "entièrement en français. Pour ce tour, cette consigne passe avant toute règle qui imposerait "
            "le français à l'oral.\n"
        )
    return (
        "\n\n[LANGUE DE CE TOUR] L'élève a écrit en français : explique en français simple ; quelques "
        "mots de darija (alphabet arabe) restent possibles pour une transition ou un encouragement.\n"
    )


#: un message de l'élève tapé (même borne que la page : MAX_MESSAGE, VoiceInput.tsx)
MAX_MESSAGE_ELEVE = 3000
#: le message du tour en cours, lecture d'une photo comprise
TOUR_ELEVE_MAX = 7000
#: un message plus ancien de l'historique (le contexte reste compact)
HISTOIRE_MAX = 1200


def _journal_de(h):
    """Le journal de la séance pour le bilan de fin (services/bilan_seance.py), créé au premier usage."""
    from app.services.bilan_seance import JournalSeance
    if getattr(h, "_journal_seance", None) is None:
        h._journal_seance = JournalSeance()
    return h._journal_seance


class SessionHandler:
    """Handles a single tutoring session's voice pipeline."""

    def __init__(self, websocket: WebSocket, student_id: str):
        # 05/12/2026 : en mode libre, aucun croquis du tuteur ne sort ; seule la banque dessine (croquis_libre.py).
        from app.services.croquis_libre import PorteLibre
        self.websocket = PorteLibre(websocket, lambda: getattr(self, "session_mode", None) == "libre", _safe_log)
        self.student_id = student_id
        self.conversation_history: list[dict] = []
        self.session_context: dict = {}
        # La phase n'est plus un simple attribut : c'est un état arbitré par
        # `PhaseLesson`, seul juge des transitions (voir lesson_phase.py).
        # `current_phase` reste lisible et assignable comme avant — la
        # propriété plus bas valide chaque écriture au passage.
        self._phase = PhaseLesson()
        # Le mode n'est plus une route choisie par l'élève : c'est un état que
        # le tuteur demande avec `<mode>` et que `ModeSession` arbitre. Les
        # ~30 lectures de `session_mode` continuent de voir 'coaching' /
        # 'libre' / 'explain' — la propriété plus bas traduit dans les deux
        # sens (voir session_mode.py).
        self._mode = ModeSession()
        self.allowed_subject_names: list[str] = []
        self.allowed_subject_keys: set[str] = set()
        # Ce que le tuteur sait de l'élève avant qu'il ait parlé. Calculé UNE
        # fois à l'ouverture : ces faits ne bougent pas pendant une séance, et
        # les recalculer à chaque tour rachèterait des requêtes déjà payées
        # (cf. briefing_service).
        self.briefing: str = ""
        # Le plan de séance décidé côté serveur. Le modèle l'exécute, il ne
        # le choisit pas — sinon deux élèves identiques reçoivent deux
        # parcours différents.
        self.scenario: str = ""
        #: Sur quoi porte la séance, pour réécrire la consigne après une étape.
        self.scenario_sujet: str = ""
        #: Compte les preuves et décide des changements d'étape.
        self._progression = Progression()
        #: Fait tourner les sujets d'exercice (alternance / interleaving).
        self._alternance = Alternance()
        #: Apprend quelle façon d'expliquer marche pour CET élève.
        self._bandit = BanditTactiques()
        self._tactique_en_cours: Optional[str] = None
        self._tactique_echouee: Optional[str] = None
        self._resume_proficiency: Optional[dict] = None
        # Darija par défaut : c'est la langue d'enseignement, et la seule que
        # notre modèle vocal sait réellement dire. Le front envoie de toute
        # façon `set_language` à l'ouverture, mais si ce message se perd, mieux
        # vaut retomber sur la darija que sur du français.
        self.language: str = "mixed"
        self.lesson_resources: list[dict] = []  # Cached lesson resources
        # Matière de chaque leçon, pour ne pas ouvrir un labo de SVT quand
        # l'élève demande une scène de physique. En mode libre la table est
        # chargée en entier, toutes matières confondues.
        self.lesson_subjects: dict[str, str] = {}
        # Vrai quand la dernière simulation attend la fin du tableau pour
        # prendre la surface : le tableau ne doit alors pas être masqué.
        self._media_en_attente: bool = False
        # Les surfaces déjà servies pour le micro-objectif en cours. Elles
        # empêchent de reposer la même image à chaque tour faute de mieux, et
        # se vident dès que l'objectif change.
        self.surfaces_du_micro_objectif: list[str] = []
        #: La dernière étape décidée par le routeur, lue par le prompt.
        self.derniere_etape = None
        #: Le geste de prof du tour : quand expliquer, questionner, laisser
        #: chercher, donner la réponse (voir skill_professeur.py).
        self.skill_prof = SkillProfesseur()
        #: La matière du micro-objectif en cours. En changer rouvre toutes
        #: les surfaces.
        self._matiere_du_micro_objectif: str | None = None
        #: Le plan de la séance a-t-il été annoncé pour la notion en cours ?
        #: En question libre l'élève arrive sans briefing : il faut lui dire
        #: d'où il part et où on l'emmène avant d'ouvrir quoi que ce soit.
        self._plan_annonce: bool = False
        #: Vrai pendant le seul tour de présentation. Aucun support ne s'ouvre
        #: alors : le tableau porte le plan, et rien d'autre.
        self._tour_d_introduction: bool = False
        self.current_lesson_id: str = None
        self.simulation_state: dict = {}  # Track current simulation state
        self.simulation_history: list[dict] = []  # Track all simulation actions
        self.recent_resource_modes: list[str] = []
        # Surface réellement ouverte par le dernier repli de ressource.
        # `True` seul ne suffit pas : un preset ou un schéma vit au tableau et
        # ne doit surtout pas être masqué comme un média HTML juste après.
        self._last_resource_surface: str | None = None
        #: Les visuels DÉJÀ apparus à l'écran, du plus ancien au plus récent.
        #:
        #: Le tuteur affiche désormais une figure sans attendre que l'élève la
        #: demande : c'est ce qui rend la bibliothèque utile, mais la carte des
        #: ressources est recalculée à CHAQUE tour et rapproche la même notion
        #: tant que la conversation ne bouge pas. Sans mémoire, « affiche-en
        #: une » devient « renvoie la même à chaque phrase », et l'élève voit
        #: son tableau se réinitialiser pendant qu'il réfléchit.
        self._visuels_affiches: list[str] = []
        self.simulation_orchestration: dict = {}
        # Currently-open exam panel view (kept in sync by frontend).
        # Used to inject accurate exam metadata into the LLM system prompt
        # so the model never hallucinates the wrong year/session/exercise/question.
        self.current_exam_view: dict | None = None
        #: Défaut d'accord oral/tableau constaté au tour précédent. La voix du
        #: tour fautif est déjà partie ; ce rappel corrige le tour suivant.
        self._defaut_accord: str = ""

    @property
    def session_mode(self) -> str:
        """La valeur historique ('coaching' / 'libre' / 'explain')."""
        return self._mode.legacy

    @session_mode.setter
    def session_mode(self, valeur: str) -> None:
        """Écriture validée, comme pour la phase.

        Le navigateur envoie encore le mode à l'ouverture ; s'il désigne déjà
        le mode courant, on ne bouge pas — « coaching » ne doit pas ramener à
        « cours » un élève que le tuteur vient de mettre en « exercice ».
        """
        if valeur == self._mode.legacy:
            return
        self._mode.demander(valeur, par="eleve")

    @property
    def current_phase(self) -> str:
        return self._phase.courante

    @current_phase.setter
    def current_phase(self, valeur: str) -> None:
        """Écriture validée : une phase inconnue est REFUSÉE, pas stockée.

        C'est le garde-fou central. Auparavant n'importe quelle chaîne
        arrivait ici — y compris depuis le navigateur — et faisait ensuite
        lever `phase_order.index()` dans la progression des objectifs.
        """
        self._phase.definir(valeur)

    def _scenario_peut_imposer_le_mode(self, message: dict) -> bool:
        """Le conseil adaptatif peut-il choisir l'activité d'ouverture ?

        `/libre` est déjà un choix explicite de l'élève. L'absence de chapitre
        y est normale, pas un blanc que le scénario doit remplir avec sa
        recommandation (souvent un examen blanc).
        """
        return (
            self._mode.courant != "question"
            and not message.get("chapter_id")
            and not message.get("lesson_id")
        )

    def _sanitize_history_content(self, content: str, limite: int = HISTOIRE_MAX) -> str:
        """Remove heavy command payloads before re-sending history to the LLM."""
        if not content:
            return ""

        cleaned = content
        # CRITICAL: Strip ALL UI command blocks completely — leave NO replacement
        # text at all. The LLM mimics ANY text it sees in its history (whether
        # [ui], (contenu affiché), or anything else). Removing them silently is
        # the only safe approach.
        # Le vocabulaire vit dans `tag_decoder` : le recopier ici, comme
        # c'était le cas, obligeait à tenir deux listes synchronisées à la
        # main — et à les retrouver pour comprendre ce que le prof pilote.
        cleaned = tag_decoder.retirer_balises(cleaned)
        cleaned = re.sub(r'DESSINER_SCHEMA:.*?(\n|$)', '', cleaned)
        cleaned = re.sub(r'\[CMD:[^\]]+\]', '', cleaned)
        # Also remove any leftover placeholder-like patterns the AI might have generated
        cleaned = re.sub(r'\(contenu affiché[^)]*\)', '', cleaned)
        cleaned = re.sub(r'\(dessin affiché[^)]*\)', '', cleaned)
        cleaned = re.sub(r'\(schéma affiché[^)]*\)', '', cleaned)
        cleaned = re.sub(r'\s+', ' ', cleaned).strip()

        # Keep context compact to avoid progressively overloading the LLM.
        if len(cleaned) > limite:
            cleaned = cleaned[:limite].rsplit(' ', 1)[0].strip() + ' …'

        return cleaned

    def _reprendre_la_conversation(self, message: dict) -> int:
        """Après une coupure : les derniers échanges renvoyés par la page, et la douceur d'après un signal de danger
        (elle survit à la coupure). Renvoie le nombre de messages repris."""
        repris = self._restaurer_historique(message.get("historique"))
        from app.services import securite_eleve as _sec
        self._eleve_fragile = any(
            m.get("role") == "user" and (sig := _sec.evaluer(m.get("content", ""))) is not None and sig.urgent
            for m in self.conversation_history)
        return repris

    def _restaurer_historique(self, historique: object) -> int:
        """Reprend les derniers échanges envoyés par la page après une reconnexion. Renvoie le nombre repris.

        Seuls les rôles user / assistant et des textes passent ; `_append_history` coupe et borne comme d'habitude.
        """
        if not isinstance(historique, list):
            return 0
        repris = 0
        for entree in historique[-20:]:
            if not isinstance(entree, dict):
                continue
            role, contenu = entree.get("role"), entree.get("content")
            if role in ("user", "assistant") and isinstance(contenu, str) and contenu.strip():
                self._append_history(role, contenu[:4000])
                repris += 1
        return repris

    def _append_history(self, role: str, content: str):
        """Append compact conversation history and keep only recent turns."""
        # (07/12/2026, point 2 de l'audit) Le message de l'élève du tour en cours passe EN ENTIER (jusqu'à
        # TOUR_ELEVE_MAX : un énoncé collé, la lecture d'une photo) ; avant, il était coupé à 1200 caractères sans que
        # personne le sache. Les anciens messages sont ramenés à HISTOIRE_MAX dès qu'un nouveau arrive.
        sanitized = self._sanitize_history_content(content, TOUR_ELEVE_MAX if role == "user" else HISTOIRE_MAX)
        for ancien in self.conversation_history[-2:]:
            if len(ancien.get("content") or "") > HISTOIRE_MAX:
                ancien["content"] = ancien["content"][:HISTOIRE_MAX].rsplit(" ", 1)[0].strip() + " …"
        self.conversation_history.append({"role": role, "content": sanitized})

        # Keep only last 10 exchanges (20 messages)
        if len(self.conversation_history) > 20:
            self.conversation_history = self.conversation_history[-20:]

    @staticmethod
    def _replier(texte: str) -> str:
        """Forme comparable d'un message : sans diacritiques, sans casse."""
        decompose = unicodedata.normalize("NFKD", (texte or "").strip())
        decompose = "".join(c for c in decompose if unicodedata.category(c) != "Mn")
        return re.sub(r"\s+", " ", decompose.lower()).strip()

    @staticmethod
    def _categorie_demandee(compact: str) -> Optional[str]:
        """Ce que l'élève RÉCLAME nommément, ou None s'il ne réclame rien.

        On écarte d'abord les aveux de blocage : « ما فهمتش التمرين » contient
        « تمرين » sans être une commande, et le traiter comme telle enverrait
        un exercice à un élève qui vient de dire qu'il est perdu.
        """
        if any(aveu in compact for aveu in _AVEUX_DE_BLOCAGE):
            return None
        for libelle, mots in _DEMANDES_CIBLEES.items():
            if any(_contient_demande(compact, mot) for mot in mots):
                return libelle
        return None

    @classmethod
    def _demande_deja_faite(cls, historique, categorie: str, tours: int = 8) -> bool:
        """L'élève a-t-il déjà réclamé la même chose plus tôt dans la séance ?

        Le dernier message utilisateur est exclu : c'est celui qu'on est en
        train de traiter, il compterait toujours pour un doublon.
        """
        if not historique or not categorie:
            return False
        anciens = [m for m in historique if m.get("role") == "user"][:-1]
        return any(
            cls._categorie_demandee(cls._replier(str(m.get("content") or ""))) == categorie
            for m in anciens[-tours:]
        )

    @classmethod
    def _build_turn_guidance(cls, student_text: str, historique=None) -> str:
        """Give the LLM a small deterministic hint about short user turns.

        The full conversation remains available to the model, but short voice
        transcripts such as « passe » or « 7 » are easy to misread when the
        previous answer contains several questions. This block tells the
        model how to handle the intent without copying the student's text into
        the system prompt.
        """
        raw = (student_text or "").strip()
        if not raw:
            return ""
        compact = cls._replier(raw)
        words = compact.split()
        guidance: list[str] = []

        # ── Une demande nommée passe avant tout le reste ──────────────
        #
        # Elle est traitée en premier ET en exclusivité : dire au modèle
        # « livre les exercices » puis « reprends où tu en étais » dans le
        # même bloc, c'est lui laisser le choix — et il reprend le cours.
        categorie = cls._categorie_demandee(compact)
        if categorie and (
            len(words) <= 8
            or any(verbe in compact for verbe in _VERBES_DE_DEMANDE)
        ):
            if cls._demande_deja_faite(historique, categorie):
                guidance.append(
                    f"L'élève réclame {categorie} POUR LA DEUXIÈME FOIS. Il ne l'a pas obtenu "
                    "au tour précédent. Livre-le maintenant, en entier, dès ta première phrase. "
                    "Aucune question de prérequis, aucun « قبل ما نبداو » : redemander une "
                    "troisième fois est le moment où un élève ferme l'application."
                )
            else:
                guidance.append(
                    f"L'élève demande {categorie}. Donne-le DANS CETTE RÉPONSE. Tu vérifies ce "
                    "qu'il sait PENDANT, à travers ce qu'il fait — pas avant, à sa place. Un "
                    "quiz de prérequis posé en barrage se lit comme un refus."
                )
            return (
                "\n\n[GUIDAGE DÉTERMINISTE DU DERNIER MESSAGE]\n- "
                + "\n- ".join(guidance)
                + "\n"
            )

        progress_words = {
            "passe", "passer", "continue", "continuer", "suivant", "suivante",
            "next", "دوز", "كمل", "كملي", "نكمل", "التالية", "صافي",
        }
        acknowledge_words = {
            "ok", "okay", "daccord", "oui", "yes", "واخا", "تمام", "مزيان",
        }
        if compact in progress_words or (len(words) <= 3 and any(w in progress_words for w in words)):
            guidance.append(
                "L'élève demande de passer à la suite. Continue exactement au point courant; "
                "ne répète pas la définition ni la question précédente."
            )
        elif compact in acknowledge_words:
            guidance.append(
                "L'élève confirme brièvement. Accuse réception en une phrase et avance d'un seul pas; "
                "ne relance pas tout le cours."
            )

        # « non », « nn », « ma3aeftch » : la reconnaissance vocale rend l'aveu
        # dans les trois écritures, et aucune des trois ne figurait ici. Une
        # liste de plus aurait manqué la suivante — `humanisation` en tient
        # UNE, celle qui sert aussi à compter les refus d'affilée.
        if humanisation.sans_contenu(raw):
            guidance.append(
                "L'élève ne connaît pas la réponse. Explique la plus petite notion manquante, "
                "donne un exemple concret, puis pose une seule question simple."
            )

        # L'élève dit que le tableau est vide. C'est LUI qui voit l'écran :
        # le fait n'est pas discutable, et la réponse attendue n'est pas une
        # excuse. Au 20 août 2026 le tuteur a répondu « عندك الحق، سامحني »
        # puis a REFAIT exactement la même chose — annoncer un tableau sans
        # jamais l'envoyer — trois tours de suite.
        if humanisation.signale_un_ecran_vide(raw):
            guidance.append(
                "L'élève voit un écran VIDE : ta réponse précédente a promis un "
                "tableau qu'elle n'a pas envoyé. Ne t'excuse pas et ne redis pas "
                "la même explication — il l'a déjà lue. Cette réponse contient "
                "un bloc <ui> RÉEL, complet, avec le schéma annoncé. Une phrase "
                "courte à l'oral, le tableau fait le reste."
            )

        if any(phrase in compact for phrase in (
            "tu l'as deja ecrit", "tu as deja ecrit", "deja au tableau", "deja ecrit",
            "راك كتبتيها", "راه كتبتيها", "باينه فاللوح", "باينة فاللوح",
        )):
            guidance.append(
                "L'élève signale que la réponse est déjà écrite. Reconnais-le et explique directement; "
                "ne lui demande pas de recopier une seconde fois."
            )

        direct_question = (
            "?" in raw
            or compact.startswith(("شنو ", "علاش ", "كيفاش ", "اشنو ", "why ", "how ", "comment "))
        )
        if direct_question:
            guidance.append(
                "Il y a une question directe. Réponds d'abord à cette question, puis ajoute au maximum "
                "une vérification courte."
            )
        elif len(words) <= 4 and not guidance:
            guidance.append(
                "La réponse est très courte. Compare-la à la dernière question posée; si elle est ambiguë, "
                "demande à quoi l'élève répond au lieu d'inventer un contexte."
            )

        if not guidance:
            return ""
        return (
            "\n\n[GUIDAGE DÉTERMINISTE DU DERNIER MESSAGE]\n- "
            + "\n- ".join(guidance)
            + "\n"
        )

    def _rappel_accord(self) -> str:
        """Sert UNE fois le défaut d'accord relevé au tour précédent."""
        defaut, self._defaut_accord = self._defaut_accord, ""
        if not defaut:
            return ""
        return f"\n\n[ACCORD ORAL ↔ TABLEAU — À RÉPARER MAINTENANT]\n{defaut}\n"

    def _speech_language(self) -> str:
        """Language code for STT & TTS. Darija is Arabic-based."""
        if self.language == "mixed":
            return "ar"
        return self.language

    def _prompt_language(self) -> str:
        if self.language == "mixed":
            return (
                "la langue de l'élève à l'oral (voir [LANGUE DE CE TOUR]) : français simple s'il écrit en "
                "français, darija en alphabet arabe s'il écrit en darija ou en arabe. Dans les deux cas, les "
                "notions, les consignes de classe, les nombres, les unités, les méthodes et les règles sont "
                "nommés en français (jamais d'Arabizi type '3la' ou 'ghadi'). "
                "Les termes techniques/scientifiques restent en français, écrits en lettres latines "
                "(ex : la vitesse, l'accélération, la force, l'énergie cinétique, la dérivée, la fonction, "
                "le vecteur, la molécule, la mitose, l'équation). Les sigles restent en lettres latines comme au "
                "tableau (l'ATP, l'ADN, le pH, la SVT), jamais en lettres arabes. Les mots français "
                "s'écrivent en français correct (l'énergie), jamais en espagnol ou en anglais. "
                "N'utilise JAMAIS la traduction arabe classique de ces termes (السرعة، التسارع، القوة…). "
                "Ne transforme jamais une règle, une définition ou une méthode en phrase arabe. "
                "N'écris JAMAIS de tashkīl (voyelles courtes) : la voix n'en a jamais vu à "
                "l'entraînement et les ajouter dégrade la prononciation au lieu de la corriger. "
                "Un mot arabe qu'il faudrait vocaliser pour qu'il soit bien dit s'écrit DIRECTEMENT "
                "en français, seul, sans l'arabe à côté ni parenthèses (pas de « مُعَادِل (équivalent) », "
                "mais « équivalent »). Les mots de classe (cahier, tableau, exercice…) restent en français, "
                "même glissés dans une phrase en darija. "
                "SE DISENT TOUJOURS EN FRANÇAIS, sans exception : toute LOI, tout PRINCIPE, tout "
                "THÉORÈME (« la loi de Newton », « la loi d'Ohm », « les lois de Mendel », « le "
                "principe d'inertie » — jamais قانون نيوتن ni مبدأ القصور) ; toute GRANDEUR (la "
                "vitesse, l'accélération, la force, la masse, la tension, l'intensité du courant, "
                "la résistance, la concentration, la température) ; tout OBJET MATHÉMATIQUE (la "
                "fonction, la dérivée, l'équation, la formule, la suite, la propriété) ; et le "
                "TABLEAU lui-même (« شوف le tableau », jamais « شوف اللوح »). "
                "Les mots simples, explications, consignes, nombres, unités, méthodes et "
                "règles pédagogiques doivent être en français simple. Pour les nombres scolaires, "
                "écris-les en toutes lettres françaises (3 → trois, 25 % → vingt-cinq pour cent). "
                "Traduis systématiquement الكراس, كناش et كوراس par cahier; اللوح et السبورة par tableau; "
                "التمرين par exercice; المثال par exemple; التعريف par définition; الجواب par réponse; "
                "احسب par calcule; كتب par écris; et من بعد par ensuite. "
                "Utilise aussi feuille, stylo, idée, problème, règle, résultat, calcul, donnée, valeur, "
                "nombre, fraction, numérateur, dénominateur, ici, maintenant, donc et étape par étape; "
                "dis zéro, un, deux, trois et quatre en français. "
                "Dans un circuit RC, dis la recharge et le condensateur se recharge; ne dis jamais "
                "شحن, الشحن, كيتشحن ou كيشحن dans le texte pédagogique. "
                "Pour les probabilités, dis toujours les pourcentages en français : cinq pour cent, "
                "vingt-cinq pour cent, cinquante pour cent. Ne dis jamais خمسين في المائة, خمسون بالمائة "
                "ou 50 في المائة; dis cinquante pour cent. Traduis النصف par la moitié. "
                "En génétique, ne laisse jamais Aa, aa, AA, Bb, A/a ou Xx bruts dans le texte parlé : "
                "dis Aa comme A majuscule et a minuscule, aa comme deux a minuscules, AA comme deux A "
                "majuscules, Bb comme B majuscule et b minuscule, A/a comme A majuscule sur a minuscule, "
                "et allèle A/allèle a comme allèle A majuscule/allèle a minuscule. "
                "Le tableau peut garder la notation Aa, aa ou AA pour que l'élève la recopie; seule la "
                "phrase audible doit expliciter la casse. "
                "Le PRÉNOM de l'élève s'écrit en alphabet arabe dans la phrase parlée destinée au TTS. "
                "Transcris-le phonétiquement (« Zouhair » devient زهير, « Ferdaous » devient فردوس) "
                "et ne laisse jamais sa forme latine dans le texte audible. "
                "Exemples corrects dans le chat :\n"
                "  « Très bien, Zouhair. Maintenant, nous allons étudier la vitesse initiale. »\n"
                "  « Regarde le tableau : la dérivée de cette fonction est égale à deux x. »\n"
                "  « Écris la réponse dans ton cahier, puis calcule la limite suivante. »"
            )
        return "français" if self.language == "fr" else "arabe"

    def _detect_subject_from_text(self, text: str) -> Optional[str]:
        """Detect subject from a text string using **scored** keyword matching.

        Instead of a waterfall (first-match wins), we count how many keywords
        from each subject appear in the text. Multi-word phrases are weighted
        by their word count so that specific compound terms like
        "matière organique" (SVT, 2 words → +2) beat the single word
        "organique" (Chimie, 1 word → +1). The subject with the highest
        cumulative score wins; ties are broken by list order (rare).
        """
        if not text:
            return None
        t = text.lower()

        math_kw = [
            "math", "maths", "mathématique", "mathématiques", "limite", "limites",
            "continuité", "continuite", "dérivation", "derivation", "dérivée", "derivee",
            "dérivées", "derivees", "fonction", "fonctions", "suite", "suites",
            "numérique", "numériques", "série", "séries", "primitive", "primitives",
            "intégrale", "intégrales", "integrale", "integrales", "logarithme", "logarithmes",
            "logarithmique", "exponentielle", "exponentielles", "exponentiel", "probabilité",
            "probabilités", "probabilite", "probabilites", "complexe", "complexes",
            "nombre complexe", "nombres complexes", "équation différentielle",
            "équations différentielles", "equation differentielle", "equations differentielles",
            "géométrie", "geometrie", "dénombrement", "denombrement", "combinatoire",
            "trigonométrie", "trigonometrie", "polynôme", "polynome",
        ]
        phys_kw = [
            "physique", "phys", "mécanique", "mecanique", "onde", "ondes", "newton", "rc", "rlc",
            "électricité", "electricite", "dipôle", "dipole", "condensateur", "inductance",
            "bobine", "résistance", "resistance", "circuit", "oscillateur", "pendule",
            "vitesse", "accélération", "acceleration", "force", "énergie cinétique",
            "energie cinetique", "travail", "puissance", "thermodynamique", "chaleur",
            "température", "électrique", "electrique", "électromagnétique",
            "electromagnetique", "magnétique", "magnetique", "champ", "lorentz",
            "ampère", "ampere", "faraday", "lenz", "induction", "optique",
            "interférence", "diffraction", "lentille", "miroir", "quantique", "photons",
            "photoélectrique", "radioactivité", "radioactivite", "noyau atomique",
            # (07/12/2026) « décroissance radioactive demi-vie » sortait en SVT : « vie » comptait dans « demi-vie »
            "radioactive", "radioactif", "radioactifs", "désintégration", "desintegration", "désintégrations",
            "desintegrations", "demi-vie", "nucléaire", "nucleaire", "nucléide", "nucleide", "becquerel",
            "fission", "fusion nucléaire", "fusion nucleaire",
            # ── Mécanique du point ──
            # Absents jusqu'au 28 août 2026 : « explique-moi la chute libre
            # d'une bille » ne marquait AUCUN point de physique, la matière
            # sortait indéterminée, et la bibliothèque ouvrait un labo de SVT.
            "chute libre", "chute verticale", "gravité", "gravite", "pesanteur",
            "gravitation", "projectile", "cinématique", "cinematique",
            "trajectoire", "quantité de mouvement", "quantite de mouvement",
            "référentiel", "referentiel", "ressort", "oscillation", "oscillations",
            "longueur d'onde", "célérité", "celerite", "diapason",
        ]
        chem_kw = [
            "chimie", "chim", "acide", "base", "ph", "titrage", "réaction", "reaction",
            "cinétique chimique", "cinetique chimique", "esterification", "molécule",
            "moleculaire", "atome", "atomique", "liaison", "covalente", "ionique",
            "métallique", "orbitale", "électron", "electron", "proton", "neutron",
            "concentration", "molarité", "solution", "oxydoréduction", "oxydo", "redox",
            "potentiel", "pile", "électrolyse", "electrolyse", "électrode", "electrode",
            "anode", "cathode", "catalyse", "catalyseur", "ordre", "équilibre chimique",
            "equilibre chimique", "avancement", "ester", "saponification", "alcool",
            "aldéhyde", "aldehyde", "cétone", "cetone", "acide carboxylique", "amine",
            "amide", "chimie organique", "isomérie", "isomerie", "stéréochimie",
            "stereochimie", "chiralité", "chiralite",
        ]
        svt_kw = [
            "svt", "biologie", "vie", "terre", "géologie", "geologie",
            # ── Compound disambiguation phrases (high weight) ──
            "matière organique", "matiere organique", "matières organiques",
            "matieres organiques", "consommation de la matière",
            "consommation de la matiere", "consommation de matière",
            "consommation de matiere", "utilisation de la matière",
            "utilisation de matiere", "respiration cellulaire",
            "bilan énergétique", "bilan energetique",
            "chaîne respiratoire", "chaine respiratoire",
            "cycle de krebs", "noyau cellulaire",
            # ── Écologie / environnement (programme SVT 2BAC) ──
            "écosystème", "ecosysteme",
            "déchet", "déchets", "dechet", "dechets", "pollution", "polluant", "polluants",
            "polluante", "polluantes", "environnement", "environnemental", "environnementale",
            "écologie", "ecologie", "écologique", "ecologique",
            "biodégradable", "biodegradable", "recyclage", "recycler",
            "atmosphère", "atmosphere", "climat", "climatique",
            "réchauffement", "rechauffement", "effet de serre", "ozone",
            "ressource naturelle", "ressources naturelles",
            "gestion des déchets", "gestion des dechets", "gestion des ressources",
            "développement durable", "developpement durable",
            "eau usée", "eau usées", "eau usee", "eau usees",
            "lixiviat", "compost", "compostage", "incinération", "incineration",
            "tri sélectif", "tri selectif", "valorisation",
            # ── Biologie cellulaire / métabolisme ──
            "cellule", "cellulaire", "membrane", "cytoplasme",
            "mitochondrie", "chloroplaste", "ribosome", "adn", "arn", "nucléotide",
            "nucleotide", "génétique", "genetique", "chromosome", "gène", "gene",
            "allèle", "allele", "mutation", "réplication", "replication", "transcription",
            "traduction", "protéine", "proteine", "enzyme", "métabolisme", "metabolisme",
            "glycolyse", "respiration", "fermentation", "krebs",
            "respiratoire", "atp", "mitose", "méiose",
            "meiose", "interphase", "prophase", "métaphase",
            "metaphase", "anaphase", "télophase", "telophase", "cytocinèse", "cytocinese",
            "photosynthèse", "photosynthese", "autotrophe", "hétérotrophe", "heterotrophe",
            # ── Immunologie ──
            "plasmide", "clonage", "bacterie", "bactérie", "virus", "vaccin", "immunité",
            "immunite", "anticorps", "antigène", "antigene", "lymphocyte", "macrophage",
            "phagocytose", "inflammation", "immunitaire",
            # ── Écologie / chaînes alimentaires ──
            "population", "communauté", "communaute", "habitat", "niche", "trophique",
            "alimentaire", "producteur", "consommateur", "décomposeur",
            "decomposeur", "biomasse", "pyramide",
            "biogéochimique", "biogeochimique", "succession",
            "biodiversité", "biodiversite", "endémisme",
            "endemisme", "évolution", "evolution", "darwin", "sélection naturelle",
            "selection naturelle", "spéciation", "speciation", "adaptation",
            # ── Géologie ──
            "tectonique", "plaque", "subduction", "dorsale", "faille",
            "séisme", "seisme", "volcan", "magma", "lave", "roche",
            "sédimentaire", "sedimentaire", "métamorphique", "metamorphique",
            "magmatique", "fossile", "datation", "stratigraphie",
        ]

        # ── Score each subject: count matches, weighted by word count ──
        # CRITICAL: use word-boundary matching, NOT plain substring, otherwise
        # short keywords like "rc" (RC circuit) would falsely match inside
        # "exe**rc**ice", "ph" inside "ph**ph**enomenon", etc., giving every
        # query containing "exercice" a phantom Physique point that beats
        # SVT (1 vs 1, ties broken by iteration order favouring Physique).
        # Accent-stripped comparison so "génétique" matches "genetique".
        import unicodedata as _ud
        def _strip(s: str) -> str:
            return "".join(c for c in _ud.normalize("NFD", s) if _ud.category(c) != "Mn")
        t_norm = _strip(t)

        def _kw_matches(kw: str, haystack: str) -> bool:
            kw_norm = _strip(kw.lower())
            # Multi-word phrases: substring match is safe because spaces act as
            # natural boundaries.
            if " " in kw_norm or "-" in kw_norm:
                return kw_norm in haystack
            # Single token: require word boundaries.
            # le trait d'union lie un mot : « vie » ne compte pas dans « demi-vie » (07/12/2026)
            return re.search(rf"(?<![a-zA-Z0-9-]){re.escape(kw_norm)}(?![a-zA-Z0-9-])", haystack) is not None

        _subjects = {
            "Mathématiques": math_kw,
            "Physique": phys_kw,
            "Chimie": chem_kw,
            "SVT": svt_kw,
        }
        scores: dict[str, int] = {}
        for subj, kw_list in _subjects.items():
            scores[subj] = sum(
                len(kw.split()) for kw in kw_list if _kw_matches(kw, t_norm)
            )
        # (07/12/2026, campagne des 66 examens) la matière NOMMÉE par l'élève (« PC », « الفيزياء », « SVT »,
        # « الرياضيات ») passe devant les mots-clés : « l'examen ديال PC 2024 » ouvrait l'examen de maths.
        try:
            from app.services import plan_matiere as _pm
            _fam, _partie = _pm.matiere_nommee(text)
            _nommee = {"svt": "SVT", "maths": "Mathématiques"}.get(_fam) or (
                ("Chimie" if _partie == "chimie" else "Physique") if _fam == "pc" else None)
            if _nommee:
                scores[_nommee] = scores.get(_nommee, 0) + 3
        except Exception:  # noqa: BLE001
            pass
        best_score = max(scores.values()) if scores else 0
        if best_score <= 0:
            return None
        # On ties, prefer SVT > Chimie > Mathématiques > Physique because the
        # Physique list contains very common words ("force", "champ", "circuit",
        # "résistance") that easily appear in SVT/Chimie texts.
        priority = ["SVT", "Chimie", "Mathématiques", "Physique"]
        for subj in priority:
            if scores.get(subj, 0) == best_score:
                return subj
        return None

    def _infer_subject_from_context(self, fallback: Optional[str] = "SVT") -> Optional[str]:
        ctx = self.session_context or {}
        explicit_subject = (ctx.get("subject") or "").strip()
        if explicit_subject and explicit_subject.lower() not in _MATIERES_FICTIVES:
            return explicit_subject

        text_parts = []
        for key in ["lesson_title", "chapter_title", "objective", "scenario"]:
            if key == "objective" and self.session_mode == "libre":
                # 07/12/2026 (prod) : l'objectif du mode libre énumère TOUTES les matières (« physique, chimie, svt,
                # mathematiques… ») : la détection lisait la consigne et répondait SVT à chaque tour.
                continue
            value = ctx.get(key)
            if isinstance(value, str) and value.strip():
                text_parts.append(value.lower())
        for msg in self.conversation_history[-6:]:
            if isinstance(msg, dict) and msg.get("role") == "user":
                content = msg.get("content", "")
                if isinstance(content, str):
                    text_parts.append(content.lower())

        text = " ".join(text_parts)
        _safe_log(f"[SubjectDetect] infer_from_context: text_len={len(text)} text='{text[:200]}'")

        # Delegate to the canonical word-boundary + accent-insensitive detector
        # so we avoid the "rc" inside "exercice" / "ph" inside "phenomene"
        # phantom-match pitfall.
        detected = self._detect_subject_from_text(text)
        best_subject = detected or fallback

        _safe_log(f"[SubjectDetect] infer_from_context result: best_subject={best_subject}")
        return best_subject

    def _matiere_de_la_conversation(self, reponse_du_tour: str = "") -> Optional[str]:
        """La matière dont on parlait AVANT ce tour (mode libre), au nom de la banque d'examens, ou None.

        La compétence du tour d'abord (son chapitre dit sa matière, Physique ≠ Chimie), puis celle que le profil
        proposait, puis les derniers messages du tuteur — sans la réponse de ce tour, qui peut s'être égarée."""
        try:
            from app.services.examens_cablage import cablage
            cab = cablage()
            for comp in (getattr(self, "_competence_du_tour", None), getattr(self, "_profil_seulement", None),
                         (getattr(self, "_dernier_visuel_libre", None) or {}).get("comp")):
                if isinstance(comp, dict) and comp.get("deck_id") and cab:
                    sujet = cab.sujet_du_chapitre(str(comp["deck_id"]))
                    if sujet:
                        return sujet
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[SubjectDetect] matière de la compétence non lue : {e}")
        reponse = (reponse_du_tour or "").strip()
        vus = 0
        for msg in reversed(self.conversation_history or []):
            if not isinstance(msg, dict) or msg.get("role") != "assistant":
                continue
            texte = str(msg.get("content") or "")
            if reponse and texte.strip() == reponse:
                continue
            sujet = self._detect_subject_from_text(texte[:600])
            if sujet:
                return sujet
            vus += 1
            if vus >= 3:
                break
        return None

    def _try_fix_ui_json(self, s: str):
        try:
            return json.loads(s)
        except json.JSONDecodeError:
            pass

        stripped = str(s).strip()
        if not stripped:
            return None

        first_brace = stripped.find('{')
        last_brace = stripped.rfind('}')
        if first_brace >= 0 and last_brace > first_brace:
            try:
                return json.loads(stripped[first_brace:last_brace + 1])
            except json.JSONDecodeError:
                pass

        candidate = stripped[first_brace:] if first_brace >= 0 else stripped
        if candidate.count('"') % 2 != 0:
            candidate += '"'
        candidate += ']' * max(0, candidate.count('[') - candidate.count(']'))
        candidate += '}' * max(0, candidate.count('{') - candidate.count('}'))

        try:
            return json.loads(candidate)
        except (json.JSONDecodeError, ValueError):
            return None

    def _get_structured_response_issue(self, ai_response: str, expected_structured: bool = False):
        text = (ai_response or "").strip()
        if not text:
            return "empty_response"

        placeholder_markers = ['[tableau]', '[dessin]', '[schema]', '[board]', '[ui]']
        if any(marker in text.lower() for marker in placeholder_markers):
            return "placeholder_detected"

        structured_tags = ["ui", "draw", "schema", "board", "live", "exam_exercise"]
        for tag in structured_tags:
            open_count = text.count(f"<{tag}>")
            close_count = text.count(f"</{tag}>")
            if open_count != close_count:
                return f"unbalanced_{tag}_tag"

        ui_blocks = re.findall(r'<ui>(.*?)</ui>', text, re.DOTALL)
        if not ui_blocks:
            fallback_ui = re.search(r'<ui>(.*)', text, re.DOTALL)
            if fallback_ui:
                ui_blocks = [fallback_ui.group(1)]

        if ui_blocks:
            valid_ui_found = False
            for ui_json_str in ui_blocks:
                ui_data = self._try_fix_ui_json(str(ui_json_str).strip().replace('</ui>', '').strip())
                if isinstance(ui_data, dict):
                    valid_ui_found = True
                    break
            if not valid_ui_found:
                return "invalid_ui_json"

        has_structured_content = any(
            marker in text
            for marker in [
                "<ui>", "<draw>", "<schema>", "<board>", "<live>", "<exam_exercise>",
                "OUVRIR_IMAGE", "OUVRIR_SIMULATION", "OUVRIR_EXERCICE",
                "DESSINER_SCHEMA:", "EXERCICE:"
            ]
        )
        if expected_structured and not has_structured_content:
            return "missing_structured_block"

        return None

    def _extract_display_text(self, ai_response: str) -> str:
        text = ai_response or ""
        # Même vocabulaire que l'historique : une seule liste, un seul endroit.
        text = tag_decoder.retirer_balises(text)
        text = re.sub(r'\[CMD:[^\]]+\]', '', text)
        # Marqueurs de diction destinés au modèle vocal ([pause], [breath]…) :
        # ils pilotent la voix du professeur mais ne doivent JAMAIS apparaître
        # dans la bulle de chat lue par l'élève.
        text = re.sub(r'\[(?:pause|hes|breath|laugh)\]', ' ', text, flags=re.IGNORECASE)

        # Même vocabulaire que le flux streamé et que la voix : une seule
        # liste, dans `tag_decoder`, sinon les trois sorties divergent — et
        # c'est exactement ce qui laissait « OUVRIR_IMAGE » dans le chat.
        text = tag_decoder.retirer_commandes(text)

        # ── Markdown résiduel ──
        # Le prompt l'interdit dans le texte parlé, mais le modèle en produit
        # encore (tableaux `|…|`, titres `###`, `**gras**`). Ces symboles
        # s'affichaient tels quels dans la bulle de chat ET se retrouvaient
        # dans la voix (« étoile étoile »). On les retire ici, à l'unique
        # endroit par lequel passe le texte affiché.
        # ⚠️ Le modèle écrit ces marqueurs AU MILIEU des lignes, pas seulement
        # en début : des motifs ancrés sur `^` laissaient tout passer.
        # Même nettoyage que le flux streamé (fonctions partagées), ligne par
        # ligne pour que les tableaux markdown soient reconnus.
        text = '\n'.join(_strip_markdown_line(line) for line in text.split('\n'))

        # Même quota de pictogrammes que le chemin streamé : les deux
        # aboutissent à la même bulle de chat, ils doivent se ressembler.
        text, _ = humanisation.limiter_emojis(text, _EMOJIS_PAR_REPONSE)

        text = re.sub(r'[ \t]+\n', '\n', text)
        text = re.sub(r'\n{3,}', '\n\n', text)
        text = re.sub(r'[ \t]{2,}', ' ', text)
        return text.strip()

    async def _extract_and_send_suggestions(
        self, ai_response: str, sans_la_reponse: bool = False
    ) -> None:
        """Parse <suggestions>[{"label":"...","prompt":"..."}]</suggestions>
        from the AI response and send the list to the frontend as contextual
        quick-reply buttons aligned on the question the AI just asked.

        ``sans_la_reponse`` : le tour posait une question et son tableau y
        répondait (cf. `humanisation.tableau_qui_donne_la_reponse`). Le
        tableau a été retenu ; les boutons qui recopiaient ses lignes le sont
        aussi, sans quoi la réponse repasse simplement par l'autre porte.
        """
        cleaned: list[dict] = []
        try:
            if ai_response and "<suggestions>" in ai_response:
                cleaned = self._lire_suggestions(ai_response, sans_la_reponse)
            if cleaned:
                await self.websocket.send_json({
                    "type": "quick_suggestions",
                    "suggestions": cleaned,
                })
        except Exception as e:
            _safe_log(f"[AI Commands] Failed to send quick_suggestions: {e}")
        await self._ouvrir_reponse_au_tableau(ai_response, cleaned)

    async def _ouvrir_reponse_au_tableau(self, ai_response: str, suggestions: list[dict]) -> None:
        """(07/12/2026) Mode libre : la question du tuteur ouvre sa réponse au tableau — QCM, vrai/faux ou case à
        écrire (services/reponse_tableau.py). L'élève répond là, sans passer par la discussion."""
        if self.session_mode != "libre" or not ai_response:
            return
        plan = getattr(self, "_plan_a_envoyer", None)
        if plan:
            self._plan_a_envoyer = None
            try:
                from app.services import plan_matiere
                await self.websocket.send_json(plan_matiere.pour_la_page(plan))
            except Exception as e:  # noqa: BLE001
                _safe_log(f"[Plan] non envoyé : {e}")
            return
        try:
            from app.services import reponse_tableau
            carte = reponse_tableau.lire(ai_response, self._extract_display_text(ai_response), suggestions)
            tour = getattr(self, "_tour_etape", None)
            if tour:
                # 08/12/2026 : pendant une étape du cours, la carte ne dépend pas de la balise du tuteur — le QCM de la
                # diapositive (ses choix exacts), le choix « exercice / continuer », ou rien
                from app.services import enchainement_cours
                q = getattr(self, "_qcm_du_tour", None)
                if tour == "explique" and q:
                    carte = {"forme": "qcm", "question": (q["ecrit"] or q["enonce"])[:300],
                             "choix": reponse_tableau._choix(q["options"])}
                elif tour == "propose_exercice":
                    carte = {"forme": "qcm", "question": "", "choix": list(enchainement_cours.CHOIX_EXERCICE)}
                else:
                    carte = None
            if not carte:
                return
            if carte.get("forme") == "ecrit":
                # 07/12/2026 (l'utilisateur) : « ne pas afficher pour les réponses libres, nous avons déjà la place pour
                # y répondre » : la barre (saisie, micro) suffit ; la carte ne s'ouvre que pour un QCM ou un vrai/faux
                _safe_log(f"[Réponse au tableau] réponse libre : rien d'ouvert (la barre suffit)")
                return
            _safe_log(f"[Réponse au tableau] {carte['forme']}{' (déduite)' if carte.get('deduite') else ''} : "
                      f"{carte.get('question', '')[:60]}")
            await self.websocket.send_json({"type": "reponse_tableau", **carte})
        except Exception as e:
            _safe_log(f"[Réponse au tableau] non envoyée : {e}")

    def _lire_suggestions(self, ai_response: str, sans_la_reponse: bool) -> list[dict]:
        """Les boutons <suggestions> nettoyés (vide si la balise est illisible)."""
        m = re.search(r'<suggestions>\s*(\[[\s\S]*?\])\s*</suggestions>', ai_response, re.DOTALL)
        if not m:
            m = re.search(r'<suggestions>\s*(\[[\s\S]*)', ai_response, re.DOTALL)
        if not m:
            return []
        raw = m.group(1).strip()
        # Best-effort close of truncated JSON arrays
        try:
            data = json.loads(raw)
        except Exception:
            try:
                candidate = raw
                open_braces = candidate.count('{')
                close_braces = candidate.count('}')
                open_brackets = candidate.count('[')
                close_brackets = candidate.count(']')
                if candidate.count('"') % 2 != 0:
                    candidate += '"'
                candidate += '}' * max(0, open_braces - close_braces)
                candidate += ']' * max(0, open_brackets - close_brackets)
                data = json.loads(candidate)
            except Exception:
                return []
        if not isinstance(data, list):
            return []
        cleaned: list[dict] = []
        for idx, item in enumerate(data[:6]):
            if not isinstance(item, dict):
                continue
            label = str(item.get("label", "")).strip()
            prompt = str(item.get("prompt") or item.get("text") or label).strip()
            if not label or not prompt:
                continue
            if sans_la_reponse and (
                humanisation.suggestion_donne_la_reponse(label, ai_response)
                or humanisation.suggestion_donne_la_reponse(prompt, ai_response)
            ):
                _safe_log(f"[AI Commands] Bouton retiré, il recopiait le tableau : {label[:40]}")
                continue
            if len(label) > 40:
                label = label[:37] + "…"
            cleaned.append({
                "id": f"ctx_{idx}",
                "icon": str(item.get("icon", "💬")),
                "label": label,
                "prompt": prompt,
                "mode": "send",
            })
        return cleaned

    async def _send_ai_response_text(self, ai_response: str):
        display_text = une_langue.une_langue(self._extract_display_text(ai_response), ecrit=True)
        if display_text:
            # Send entire text in ONE chunk — the full response is already available
            # (not streaming), so chunking only adds network round-trip latency.
            await self.websocket.send_json({
                "type": "ai_response_chunk",
                "token": display_text,
            })
        await self.websocket.send_json({"type": "ai_response_done"})
        # Contextual quick-reply buttons aligned on what the AI just asked
        await self._extract_and_send_suggestions(ai_response)

    async def _generate_validated_ai_response(
        self,
        messages: list[dict],
        system_prompt: str,
        max_tokens: int,
        expected_structured: bool = False,
        context_label: str = "chat",
    ) -> str:
        attempt_messages = [dict(message) for message in messages]
        last_response = ""

        for attempt in range(3):
            attempt_max_tokens = max_tokens if attempt == 0 else max(max_tokens + 600 * attempt, 1800 if expected_structured else max_tokens)
            temperature = 0.7 if attempt == 0 else 0.2
            last_response = await llm_service.chat(
                messages=attempt_messages,
                system_prompt=system_prompt,
                temperature=temperature,
                max_tokens=attempt_max_tokens,
            )

            issue = self._get_structured_response_issue(last_response, expected_structured=expected_structured)
            if not issue:
                if attempt > 0:
                    _safe_log(f"[LLM Guard] {context_label} repaired on attempt {attempt + 1}")
                return last_response

            _safe_log(f"[LLM Guard] {context_label} invalid on attempt {attempt + 1}: {issue}")
            if attempt == 2:
                return last_response

            repair_instruction = (
                "Ta réponse précédente est invalide ou incomplète. Regénère UNE réponse finale complète et exploitable. "
                f"Problème détecté: {issue}. "
                "Règles obligatoires: aucun placeholder comme [ui] ou [tableau]; si tu utilises <ui>, le JSON doit être complet, valide et fermé par </ui>; "
                "si un affichage structuré est attendu, fournis-le entièrement dans cette même réponse; ne coupe pas le JSON; garde aussi le texte pédagogique utile."
            )
            attempt_messages = attempt_messages + [
                {"role": "assistant", "content": last_response},
                {"role": "user", "content": repair_instruction},
            ]

        return last_response

    def _build_explain_scenario_block(self) -> str:
        """Build a high-priority block injected at the TOP of the system prompt
        for explain mode (mode entraînement after BAC exam). Persists the
        official correction + student answer + evaluator feedback across ALL
        follow-up turns so the LLM never drifts from the official correction
        when the student asks "et pourquoi cette étape ?", "donne un autre
        exemple", etc.
        """
        ctx = self.session_context
        scenario_raw = ctx.get("scenario", "") or ""
        if not scenario_raw:
            return ""
        try:
            data = json.loads(scenario_raw) if isinstance(scenario_raw, str) else dict(scenario_raw)
        except Exception:
            return ""

        q_content = (data.get("questionContent") or "").strip()
        q_type = (data.get("questionType") or "open").strip()
        q_points = data.get("points") or 0
        q_correction = (data.get("correction") or "").strip()
        student_answer = (data.get("studentAnswer") or "").strip()
        student_score = data.get("studentScore")
        student_points_max = data.get("studentPointsMax")
        evaluator_feedback = (data.get("evaluatorFeedback") or "").strip()
        has_answer = bool(data.get("hasAnswer"))
        subject = (data.get("subject") or "").strip()
        exam_title = (data.get("examTitle") or "").strip()

        if not q_content and not q_correction:
            return ""

        # Cap heavy fields so the system prompt stays small enough.
        def _trim(s: str, n: int) -> str:
            s = s.strip()
            return s if len(s) <= n else s[:n].rstrip() + " […]"

        lines = [
            "[CONTEXTE EXAMEN — MODE ENTRAÎNEMENT / EXPLICATION DE CORRECTION]",
            "⚠️ L'étudiant travaille sur UNE question d'examen BAC précise. "
            "Tu DOIS baser TOUTE ta correction et tes explications sur la "
            "CORRECTION OFFICIELLE ci-dessous, et non sur tes connaissances "
            "générales. NE T'ÉLOIGNE JAMAIS de cette question.",
            "",
            "🎓 [VERROU NIVEAU 2BAC PC BIOF — APPLICABLE AU CHAT ET AUX TABLEAUX <ui>/<board>]",
            "Tu enseignes à un LYCÉEN 17-18 ans qui passe l'examen national marocain. "
            "TOUTE explication, TOUTE formule, TOUTE notation, TOUTE démonstration "
            "doit rester strictement dans les limites du programme officiel 2BAC PC BIOF.",
            "",
            "✓ AUTORISÉ : méthodes/formules/notations qui apparaissent dans la "
            "correction officielle ci-dessous OU dans le manuel marocain officiel.",
            "✗ INTERDIT (jargon supérieur — JAMAIS dans le chat NI dans le tableau) :",
            "  • Maths : espace vectoriel, endomorphisme, polynôme caractéristique, "
            "diagonalisation, dérivées partielles, séries entières, transformée "
            "de Laplace/Fourier, jacobien, Hilbert, opérateur linéaire, ε-δ.",
            "  • Physique : équation de Schrödinger, lagrangien, hamiltonien, "
            "Euler-Lagrange, équations de Maxwell, transformations de Lorentz, "
            "relativité restreinte, ∇·, ∇×, opérateurs vectoriels avancés.",
            "  • Chimie : équation de Nernst, Henderson-Hasselbalch, énergie libre "
            "de Gibbs, ΔG/ΔS, mécanismes SN1/SN2/E1/E2, RMN, VSEPR, orbitales "
            "hybrides, diagramme E-pH, cristallographie.",
            "  • SVT : photosynthèse, cycle de Calvin, immunologie, cycle menstruel, "
            "PCR/CRISPR, Hardy-Weinberg, sélection naturelle.",
            "",
            "🔒 RÈGLE D'OR — la correction officielle ci-dessous est PLAFOND ET PLANCHER :",
            "- Tu ne donnes JAMAIS une démonstration plus rigoureuse / générale / "
            "élégante que la correction officielle. Si la correction utilise une "
            "méthode lycée, tu utilises CETTE méthode-là, pas une variante sup.",
            "- Tu ne réécris pas la formule en notation plus avancée (ex : ne "
            "remplace pas $\\frac{dy}{dx}$ par $\\partial_x y$, ne remplace pas "
            "$\\vec{F}$ par $F^\\mu$, ne remplace pas $K_a$ par une activité "
            "thermodynamique).",
            "- Si la correction est silencieuse sur un détail, tu DIS qu'elle est "
            "silencieuse — tu ne complètes PAS avec une dérivation universitaire.",
            "- Si l'élève demande une « méthode plus générale / plus rigoureuse », "
            "tu refuses poliment : « Pour le BAC tu ne dois maîtriser QUE cette "
            "méthode du programme. La version plus générale est universitaire et "
            "te ferait perdre du temps le jour J. »",
            "",
        ]
        if exam_title:
            lines.append(f"📚 Examen : {exam_title}" + (f" ({subject})" if subject else ""))
        lines.append(f"❓ Question ({q_type}, {q_points} pt) :")
        lines.append(_trim(q_content, 1200))
        lines.append("")
        lines.append("✅ CORRECTION OFFICIELLE (source de vérité — tu te bases sur ce contenu) :")
        lines.append(_trim(q_correction, 1500) if q_correction else "(non fournie)")

        if has_answer:
            lines.append("")
            if student_answer:
                lines.append("📝 RÉPONSE DE L'ÉLÈVE (à citer textuellement entre guillemets) :")
                lines.append(f"« {_trim(student_answer, 800)} »")
            else:
                lines.append("📝 L'élève n'a pas écrit de texte (peut-être un schéma uniquement).")
            if student_score is not None and student_points_max:
                lines.append(f"🔢 Note évaluateur automatique : {student_score}/{student_points_max}")
            if evaluator_feedback:
                lines.append("🧮 Feedback évaluateur (référence interne, NE PAS citer mot-à-mot) :")
                lines.append(_trim(evaluator_feedback, 800))

        lines.append("")
        lines.append("RÈGLES STRICTES POUR CETTE SESSION :")
        lines.append("- Reste TOUJOURS sur cette question — ne change pas de sujet sauf demande explicite.")
        lines.append("- Quand l'élève demande « pourquoi », « explique cette étape », « un autre exemple », tu réponds en t'appuyant DIRECTEMENT sur la correction officielle ci-dessus.")
        lines.append("- Tu cites la réponse de l'élève entre guillemets avant de la critiquer ou féliciter.")
        lines.append("- Tu n'inventes JAMAIS d'éléments absents de la correction officielle ; si la correction est silencieuse sur un détail, dis-le.")
        lines.append("- Le contenu des tableaux <ui>/<board> doit OBLIGATOIREMENT respecter le verrou niveau 2BAC ci-dessus (formules, notations, vocabulaire).")
        lines.append("- Une « version modèle » ou « rédaction parfaite » que tu donnes ne doit JAMAIS être plus avancée que la correction officielle. C'est un copier-coller stylisé du programme, pas une généralisation.")
        lines.append("")
        lines.append("✍️ RÈGLE DE RÉDACTION (style copie BAC) — APPLICABLE À TOUTE « réponse modèle / éléments de réponse / version idéale » que tu produis dans cette session :")
        lines.append("- PHRASES COMPLÈTES avec connecteurs scientifiques, JAMAIS de mots-clés télégraphiques.")
        lines.append("- Comparaison → commence par « On remarque que… », « On constate que… », « En comparant X et Y, on note que… ».")
        lines.append("- Déduction → « On en déduit que… », « Par conséquent… », « Il en résulte que… ».")
        lines.append("- Observation → « D'après le document N°…, on observe que… ».")
        lines.append("- Justification → « Cela s'explique par le fait que… », « En effet,… », « Car… ».")
        lines.append("- Dans un TABLEAU comparatif, chaque cellule « Réponse modèle » est UNE PHRASE COMPLÈTE (sujet + verbe + complément). Mots-clés isolés (« mitose », « prophase », « plus rapide ») = INTERDIT.")
        lines.append("- Chaque ligne du tableau traite UN critère DIFFÉRENT — interdit de répéter le même élément de réponse sur plusieurs lignes.")
        lines.append("- COMPLÉTUDE TABLEAU : la cellule « Réponse modèle » contient la RÉDACTION COMPLÈTE du critère (mêmes phrases que celles que tu écrirais dans le chat) — JAMAIS « Idem », « Voir ci-dessus », « cf. chat », « Mêmes éléments », ou une version raccourcie. Le tableau doit pouvoir se lire tout seul, sans le chat, et donner à l'élève une copie BAC complète.")
        lines.append("")
        lines.append("🧬 RÈGLE GÉNÉTIQUE (si la question porte sur un croisement / hérédité) :")
        lines.append("- L'interprétation chromosomique va OBLIGATOIREMENT dans un bloc <ui> show_board, avec : phénotypes, génotypes en `\\\\dfrac`, gamètes, ÉCHIQUIER de fécondation en `type=table`, résultats. Cf. PROTOCOLE_GÉNÉTIQUE en haut.")
        lines.append("- INTERDIT dans le texte parlé OU dans les cellules : notations ASCII type `DO//dø`, `D O / d o`, `J/J;L/L`. Uniquement du LaTeX `\\\\dfrac{D}{\\\\overline{d}}\\\\,\\\\dfrac{O}{\\\\overline{o}}` (2 backslashes JSON).")
        lines.append("- 🧬 GÉNOTYPE = DIPLOÏDE → DEUX BARRES horizontales obligatoires : `\\\\dfrac{A}{\\\\overline{a}}` (la barre de fraction + l'overline simulent la paire de chromosomes homologues). JAMAIS `\\\\dfrac{A}{a}` (une seule barre = haploïde, FAUX pour un génotype). Les GAMÈTES, eux, restent en UNE seule barre `\\\\dfrac{A}{}` (dénominateur vide, sans overline) car ils sont haploïdes.")
        lines.append("- La rédaction texte (« On constate que… », « On en déduit que… ») COEXISTE avec l'échiquier <ui> ; elle ne le remplace pas.")
        return "\n".join(lines)

    def _bloc_schema_disponible(self) -> str:
        """Choisir un schéma validé ou préparer sa génération déclarative.

        Une absence dans le registre n'aboutit plus à un tableau textuel par
        défaut : le routeur choisit JSXGraph, Cytoscape, Matter.js ou Rough.js
        et injecte les critères scientifiques propres à la notion demandée.
        """
        contexte = self._contexte_de_rapprochement()
        demande = self._derniere_demande()
        schema_id, score = self._auto_match_schema()
        if not schema_id or score < 2:
            # Le serveur SAIT ici que la bibliothèque ne couvre pas la séance.
            # Il le notait à personne : c'est l'élève qui découvrait le trou,
            # devant un tableau à la place d'un schéma. Désormais le manque
            # s'écrit, et la liste se lit comme une liste de courses.
            noter_manque(contexte, schema_id, score)

        # La route dit COMMENT produire une figure ; elle ne dit pas ce qui
        # existe déjà. Un seul identifiant en sortait, et seulement quand le
        # registre SVG gagnait — les croquis au crayon, les scènes animées, le
        # modèle 3D et les simulations du cours restaient hors de vue. La carte
        # les nomme tous, pour la question que l'élève vient de poser.
        carte = bloc_visuels_disponibles(
            contexte,
            demande,
            simulations=self.lesson_resources,
            # En question libre, la séance n'a ni leçon ni objectif pour
            # orienter le tuteur : c'est le mode où la bibliothèque servait le
            # moins alors que l'élève y travaille le plus souvent seul.
            insister=self.session_mode in ("libre", "explain"),
            deja_affiches=self._visuels_affiches,
        )

        # ── Première moitié du journal : ce qu'on lui a PROPOSÉ ──
        #
        # La seconde moitié — ce qu'il en a fait — n'arrive qu'après sa
        # réponse. Les deux se rejoignent dans `libre_journal`, faute de quoi
        # on ne peut jamais dire si le tuteur a ignoré une ressource ou s'il
        # n'y en avait aucune. C'est la seule question que pose un élève qui
        # dit « ça ne marche toujours pas ».
        if self.session_mode in ("libre", "explain"):
            libre_journal.retenir_offre(
                str(self.student_id),
                demande,
                carte_des_visuels(
                contexte, demande, self.lesson_resources,
                lecon_rattachee=True,
            ),
                route_scientific_visual(contexte, demande),
            )

        if not carte:
            return build_visual_route_prompt(contexte, demande)

        # Les deux blocs se contrediraient sur le seul cas qu'ils traitent tous
        # les deux : « affiche `svt_mitochondrie_structure`, NE LE REDESSINE
        # PAS » juste après « l'élève a dit dessine, envoie le croquis ». La
        # carte connaît la même planche ET ses alternatives, et elle sait
        # laquelle la demande appelle : c'est elle qui parle. La route garde la
        # main dès qu'il faut GÉNÉRER — c'est ce qu'elle seule sait cadrer.
        if route_scientific_visual(contexte, demande)["source"] == "schema":
            return carte
        # Les deux blocs partent ensemble, et le second dit « dessine » pendant
        # que le premier dit « affiche ». L'ordre entre eux n'était écrit nulle
        # part : le tuteur tranchait au hasard, et c'est le dessin improvisé qui
        # gagnait — devant une scène du catalogue déjà réglée sur la notion.
        return (
            f"{carte}\n\n"
            "[ORDRE ENTRE LES DEUX BLOCS] La bibliothèque ci-dessus passe "
            "D'ABORD. Le bloc suivant dit comment fabriquer une figure : il ne "
            "vaut que pour ce que la bibliothèque ne couvre PAS — un point de "
            "ton explication qui n'a pas sa ressource, ou la suite de la "
            "séance.\n\n"
            f"{build_visual_route_prompt(contexte, demande)}"
        )

    # ── La banque (04/12/2026) ──────────────────────────────────────────────
    def _items_de_la_banque(self) -> dict:
        """Toute la banque de la séance, par identifiant : figures fixes + bibliothèque chargée."""
        cache = getattr(self, "_banque_items", None)
        nb = len(self.lesson_resources or [])
        if cache is None or getattr(self, "_banque_nb_ressources", -1) != nb:
            from app.services import banque
            items = list(banque.banque_fixe()) + banque.items_des_ressources(
                self.lesson_resources or [], getattr(self, "lesson_subjects", {}) or {})
            cache = {it["id"]: it for it in items}
            self._banque_items, self._banque_nb_ressources = cache, nb
        return cache

    #: Mots des annonces (« شوف هاد la scène ديال le cours ») : ils ne disent pas DE QUOI parle la figure.
    _MOTS_D_ANNONCE = frozenset({"scene", "figure", "cours", "schema", "animation", "simulation", "croquis", "image",
                                 "tableau", "dessin", "video", "regarde", "voici"})

    def _figure_la_plus_proche(self, proposes: list, texte: str, reponse: Optional[str] = None):
        """Parmi les figures proposées au tour, celle dont les mots recoupent le plus ce que le tuteur vient de dire
        et la demande (06/12/2026, prod : « les ondes mécaniques » ouvrait la scène du muscle, 1re proposée, alors
        que le tuteur parlait de la corde et que le schéma des ondes mécaniques était 6e). Égalité → ordre proposé ;
        une ressource n'est prise que s'il n'y a rien d'autre."""
        if not proposes:
            return None
        from app.services import banque
        items = self._items_de_la_banque()
        mots = banque.mots(texte or "")
        if reponse is not None:
            # 08/12/2026 (prod, l'utilisateur : « il ne doit pas afficher une simulation d'un autre cours ») : le tuteur
            # parlait des cinq réponses du muscle ; la préparation avait pris les maths, et l'animation du signe de
            # e^{2x} − 1 s'est ouverte. Sans balise, seule une figure qui parle de ce que le tuteur DIT s'ouvre ;
            # aucune → rien, plutôt qu'une figure d'un autre cours.
            dits = banque.mots(reponse) - self._MOTS_D_ANNONCE
            proposes = [p for p in proposes if dits & ((items.get(p) or {}).get("_mots") or set())]
            if not proposes:
                return None

        def score(rang_p):
            rang, p = rang_p
            it = items.get(p) or {}
            return (not str(p).startswith("resource:"), len(mots & (it.get("_mots") or set())), -rang)

        return max(enumerate(proposes), key=score)[1]

    def _bloc_banque(self) -> str:
        """Les quelques figures de la banque les plus proches de la question, proposées au tuteur."""
        if getattr(self, "_examen_competence", None) == "?" and not getattr(self, "_competence_du_tour", None):
            # (16/12/2026) l'examen porte sur un chapitre sans cours (la sphère, maths 2025) : ses « figures proches »
            # étaient d'un autre cours, et un croquis du dipôle RL s'ouvrait
            self._banque_proposes = []
            return ""
        if self._une_seule_figure_ce_tour():
            # 08/12/2026 (prod, l'utilisateur : « plusieurs schémas ou des diapos sans relation avec ce qui est dit ») :
            # la figure de la diapositive est ouverte par la séance ; le tuteur n'en choisit pas une deuxième
            fig = getattr(self, "_figure_etape", "") or ""
            self._banque_proposes = [fig] if fig else []
            return ""
        if getattr(self, "_profil_seulement", None) and not getattr(self, "_competence_du_tour", None):
            return ""  # 07/12/2026 : demande sans sujet, le profil ne fait que proposer : rien à montrer ce tour
        try:
            from app.services import banque
            demande = self._demande_a_rapprocher()
            dernier_prof = next((m.get("content", "") for m in reversed(self.conversation_history or [])
                                 if isinstance(m, dict) and m.get("role") == "assistant"), "")
            contexte = f"{self._contexte_de_rapprochement()} {str(dernier_prof)[:400]}"
            matiere = fiche_libre_mod.matiere_nommee(demande) or banque.matiere_de(
                str(self._detect_subject_from_text(demande) or ""))
            comp_vise = getattr(self, "_competence_du_tour", None)
            # 05/12/2026 : la compétence du tour fait remonter SES figures, une approche de chaque sorte, celle qui
            # marche avec l'élève dans la matière d'abord, celles qui ont échoué ici en dernier.
            methode = (getattr(self, "_etat_du_tour", None) or {}).get("methode") if comp_vise else None
            choisis = banque.candidats(demande, self._items_de_la_banque().values(), contexte=contexte,
                                       matiere=(comp_vise or {}).get("matiere") or matiere,
                                       deja_montres=getattr(self, "_banque_deja", []),
                                       chapitre_vise=(comp_vise or {}).get("deck_titre", ""),
                                       competence=banque.cle_competence(comp_vise),
                                       methodes_preferees=[m for m in ((methode or {}).get("d_abord"),
                                                                       (methode or {}).get("sinon")) if m],
                                       methodes_evitees=(methode or {}).get("echouees_ici") or [])
            comp = getattr(self, "_competence_du_tour", None)
            if not choisis and comp:
                # demande vague mais compétence connue (préparation) : on cherche avec la compétence
                requete = f"{comp['label']} {comp['deck_titre']}"
                choisis = banque.candidats(requete, self._items_de_la_banque().values(), contexte=contexte,
                                           matiere=comp.get("matiere") or matiere,
                                           deja_montres=getattr(self, "_banque_deja", []))
            sans_cours = getattr(self, "_notion_sans_cours", None)
            if sans_cours:
                # 05/12/2026 : notion sans cours (génétique mendélienne) — seules les figures qui en parlent vraiment ;
                # sinon rien, plutôt qu'une figure de l'ARNm ou du muscle venue par le mot « génétique » ou le contexte.
                choisis = [c for c in banque.candidats(demande, self._items_de_la_banque().values(),
                                                       matiere=sans_cours["matiere"])
                           if c.get("_mots", set()) & sans_cours["mots"]]
            fig = (getattr(self, "_prep_question", None) or {}).get("figure_banque")
            if fig and getattr(self, "_tour_aide_question", False):
                it = banque.retrouver(fig, self._items_de_la_banque(), [])
                if it and it["id"] not in [c["id"] for c in choisis]:
                    choisis = [it] + list(choisis)
            _safe_log(f"[Banque] {len(choisis)} proposée(s) : {[c['id'] for c in choisis][:8]}")
            self._banque_proposes = [c["id"] for c in choisis]
            libre_journal.retenir_offre_banque(str(self.student_id), self._derniere_demande(),
                                               self._banque_proposes)
            if not choisis and demande:
                banque.noter_manque(demande, matiere)
            return banque.bloc_prompt(choisis, methode)
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Banque] bloc non construit : {e}")
            return ""

    def _bloc_banque_exercices(self) -> str:
        """06/12/2026 : les exercices de la banque (partie Exercices) proposés au tuteur pour CE tour. Il n'en invente
        plus : il choisit (<exercice>ID</exercice>) ou ouvre un vrai sujet du national (<exam_exercise>)."""
        if getattr(self, "_tour_etape", None) in ("retour_qcm", "propose_exercice", "ouvre_exercice", "retour_exercice",
                                                  "hors_programme"):
            # le bloc de l'étape dit déjà quoi faire de l'exercice ce tour ; rien ne s'ouvre tout seul
            self._demande_entrainement = False
            return ""
        if getattr(self, "_profil_seulement", None) and not getattr(self, "_competence_du_tour", None):
            return ""  # 07/12/2026 : demande sans sujet, le profil ne fait que proposer : rien à montrer ce tour
        try:
            from app.services import banque, banque_exercices, fiche_libre, suivi_acquis
            demande = self._derniere_demande()
            comp = getattr(self, "_competence_du_tour", None)
            etat = (getattr(self, "_etat_du_tour", None) or {}).get("statut", "")
            statuts = banque_exercices.statuts(str(self.student_id))
            matiere = (comp or {}).get("matiere") or banque.matiere_de(str(self._detect_subject_from_text(demande) or ""))
            choisis = banque_exercices.candidats(
                competence=banque.cle_competence(comp), cours=(comp or {}).get("deck_id", ""),
                matiere={"maths": "mathematiques", "pc": "physique"}.get(matiere, matiere),
                demande=f"{demande} {(comp or {}).get('label', '')}", etat_competence=etat, deja_faits=statuts,
                deja_ouverts=[x["id"] for x in self._memoire().exercices])
            self._exercices_proposes = [c["id"] for c in choisis]
            from app.services import memoire_seance as _mem_s
            # « je reviens à l'exercice » rouvre l'examen (mémoire de séance) : ce n'est pas une demande d'entraînement
            entrainement = (banque_exercices.demande_d_entrainement(demande) and not _mem_s.est_retour_examen(demande)
                            and not getattr(self, "_examen_rouvert_ce_tour", False))
            self._demande_entrainement = entrainement
            fini = None
            ouvert = getattr(self, "_exercice_ouvert", None)
            if ouvert:
                fini = banque_exercices.resume_resultat(str(self.student_id), ouvert)
                if fini:
                    self._exercice_ouvert = None      # dit une fois au tuteur
            referme = banque_exercices.fermeture(demande) if ouvert else None
            if referme:
                self._exercice_ouvert = None              # plus de résultat à attendre
                # la phrase contient « exercice » : ce n'est pas une demande d'entraînement, rien ne se rouvre seul
                self._demande_entrainement = False
                self._exercices_proposes = []
                _safe_log(f"[Exercices] {ouvert} refermé sans réponse ({referme})")
                return banque_exercices.consigne_fermeture(referme)
            if entrainement and not choisis:
                banque_exercices.noter_manque(demande, banque.cle_competence(comp), str(matiere or ""))
            if not (choisis or entrainement or fini):
                return ""
            _safe_log(f"[Exercices] {len(choisis)} proposé(s) : {[c['id'] for c in choisis]}"
                      f"{' — demande d entraînement' if entrainement else ''}")
            return banque_exercices.bloc_prompt(choisis, statuts, entrainement, fini)
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Exercices] bloc non construit : {e}")
            return ""

    async def _ouvrir_exercice_de_la_banque(self, ident: str) -> bool:
        """Ouvre dans la séance l'exercice choisi : la même page que la partie Exercices (résultats, marqué fait)."""
        from app.services import banque_exercices
        it = banque_exercices.retrouver(ident, getattr(self, "_exercices_proposes", []))
        if not it or not it.get("servable"):
            _safe_log(f"[Exercices] identifiant inconnu ou écarté : {ident!r}")
            return False
        comp = getattr(self, "_competence_du_tour", None)
        if (comp and it.get("cours") and it["cours"] != comp.get("deck_id")
                and it["id"] not in (getattr(self, "_exercices_proposes", None) or [])):
            # 08/12/2026 (l'utilisateur, prod) : en pleine contraction musculaire, le tuteur ouvrait l'exercice des
            # suites numériques que le profil lui listait (« à reprendre »). Un exercice d'un AUTRE cours ne s'ouvre
            # que s'il a été proposé pour ce tour (l'élève l'a demandé).
            _safe_log(f"[Exercices] refusé : {it['id']} ({it['cours']}) hors du sujet en cours ({comp.get('deck_id')})")
            return False
        await self.websocket.send_json({"type": "ouvrir_exercice", "exercice": {
            "id": it["id"], "titre": it["titre"], "niveau": it["niveau"], "cours_titre": it["cours_titre"]}})
        self._exercice_ouvert = it["id"]
        self._exercice_ouvert_ce_tour = True
        self._memoire().exercice_ouvert(it["id"], it.get("titre", ""))
        _safe_log(f"[Exercices] ouvert : {it['id']} ({it['niveau']}) — {it['titre'][:60]}")
        return True

    def _memoire(self):
        """Mémoire de la séance (06/12/2026) : examens et exercices ouverts, questions déjà expliquées.
        07/12/2026 : elle part des questions d'examen faites lors des séances précédentes (suivi de l'élève)."""
        m = getattr(self, "_memoire_seance", None)
        if m is None:
            from app.services.memoire_seance import MemoireSeance
            m = self._memoire_seance = MemoireSeance()
            try:
                from app.services import suivi_acquis
                n = m.charger_passe(suivi_acquis.lire(str(self.student_id)))
                if n:
                    _safe_log(f"[Mémoire] {n} question(s) d'examen faites lors des séances précédentes")
            except Exception as e:  # noqa: BLE001
                _safe_log(f"[Mémoire] séances précédentes non lues : {e}")
        return m

    def _noter_question_examen(self, resultat: str, view: Optional[dict] = None) -> None:
        """(07/12/2026) Une question d'examen jugée : retenue pour la séance et écrite au suivi (séances suivantes)."""
        try:
            mem = self._memoire()
            view = view or self.current_exam_view
            if not view:
                # le panneau s'est fermé (une figure est venue l'expliquer) : la réponse porte encore sur la question
                # affichée si l'on parle du même cours
                comp = getattr(self, "_competence_du_tour", None) or {}
                if mem.derniere_vue and mem.deck_vue and comp.get("deck_id") == mem.deck_vue:
                    view = mem.derniere_vue
            ev = mem.question_faite(view, resultat)
            if not ev:
                return
            from app.services import suivi_acquis
            suivi_acquis.enregistrer(str(self.student_id), ev)
            _safe_log(f"[Mémoire] question d'examen faite : {ev['libelle']} — question {ev['question']} ({resultat})")
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Mémoire] question d'examen non notée : {e}")

    async def _envoyer_examen(self, message: dict) -> None:
        """Envoie un sujet du national au panneau et le retient (pour y revenir sans nouvelle recherche)."""
        try:
            mem = self._memoire()
            exercises = message.get("exercises") or []
            mem.examen_ouvert(exercises, str(message.get("query") or ""))
            # (08/12/2026) un sujet déjà travaillé (cette séance ou une d'avant) s'ouvre à la première question pas
            # encore faite, comme le tuteur le croit : le panneau partait de la question 1
            e = mem.dernier_examen()
            if exercises and e and e["question"] > (exercises[0].get("question_depart") or 0):
                exercises[0]["question_depart"] = e["question"]
                _safe_log(f"[Mémoire] examen déjà travaillé : reprise à la question {e['question'] + 1}")
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Mémoire] examen non retenu : {e}")
        await self.websocket.send_json(message)

    def _bloc_memoire(self) -> str:
        try:
            return self._memoire().bloc_prompt(rouvert=bool(getattr(self, "_examen_rouvert_ce_tour", False)))
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Mémoire] bloc non construit : {e}")
            return ""

    async def _rouvrir_examen_si_demande(self, texte: str) -> None:
        """« retourner sur l'examen » : le MÊME examen, à la question où l'élève en était (06/12/2026 : il ouvrait un
        nouvel examen)."""
        from app.services import memoire_seance
        self._examen_rouvert_ce_tour = False
        if not memoire_seance.est_retour_examen(texte):
            return
        mem = self._memoire()
        n = memoire_seance.numero_de_question(texte)
        e = mem.dernier_examen()
        if e and n and 1 <= n <= max(e["total"], 1):
            e["question"] = n - 1           # « عاود شرح ليا la question un ف l'examen » : celle-là, même faite
            msg = mem.message_reouverture() if (n not in (mem.faites.get(e["cle"]) or {})) else None
            if msg is None:
                exercises = [dict(x) for x in e["exercises"]]
                exercises[0]["question_depart"] = n - 1
                msg = {"type": "exam_exercise", "exercises": exercises, "query": e["query"], "reouverture": True}
        else:
            msg = mem.message_reouverture()
        if not msg:
            return
        await self.websocket.send_json({"type": "hide_whiteboard"})
        await self.websocket.send_json({"type": "hide_media"})
        await self.websocket.send_json(msg)
        self._examen_rouvert_ce_tour = True
        e = self._memoire().dernier_examen()
        _safe_log(f"[Mémoire] examen rouvert : {e['libelle']} à la question {e['question'] + 1}")
        vue = self._memoire().vue_question(e["question"] + 1)
        if vue:
            # le tour parle de CETTE question : son énoncé va au modèle (bloc « examen affiché »), pas celle de
            # l'historique (07/12/2026, prod : la question 1 de chimie réexpliquée pour l'examen de SVT)
            self.current_exam_view = vue
            self._tour_exam_context = True

    async def _repondre_statistiques(self, texte: str) -> bool:
        """(16/12/2026, l'utilisateur : « qu'il sache tout, toutes les statistiques, comme un ordinateur de bac »)
        « شحال من مرة طاحت la génétique ؟ » : compté sur les 66 sujets et dit tel quel, sans le modèle, avec son tableau
        (services/statistiques_bac.py). Renvoie True si le tour s'arrête là."""
        try:
            from app.services import lexique_ia, statistiques_bac
            d = getattr(self, "_diapo", None) or getattr(self, "_competence_du_tour", None) or {}
            vue = self.current_exam_view if isinstance(self.current_exam_view, dict) and self.current_exam_view.get("exam_id") \
                else None
            courant = statistiques_bac.chapitre_de(vue) if vue else str(d.get("deck_id") or "")
            r = statistiques_bac.repondre(texte, courant, getattr(self, "language", "mixed"))
            if not r:
                return False
            self._arreter_les_gestes()
            if vue:                             # son examen reste à l'écran : les chiffres sont dits, pas écrits dessus
                r["texte"] = re.sub(r" (?:الأرقام كاملين|الترتيب كامل) ف le tableau\.| (?:Les chiffres sont|Le classement complet est) au tableau\.",
                                    "", r["texte"])
            if r.get("inconnu"):
                lexique_ia.noter("notion absente des examens", texte)
            _safe_log(f"[Statistiques] {texte[:60]!r} → {r['texte'][:90]}")
            self._append_history("user", texte)
            self._append_history("assistant", r["texte"])
            if r["lignes"] and not vue:
                await self.websocket.send_json({"type": "hide_exercise"})
                await self.websocket.send_json({"type": "hide_media"})
                await self.websocket.send_json({"type": "clear_whiteboard"})
                await self.websocket.send_json({"type": "whiteboard_board", "title": r["titre"], "lines": r["lignes"]})
                self._remember_mode("whiteboard")
            await self.websocket.send_json({"type": "ai_response", "text": r["texte"]})
            asyncio.create_task(self.generate_and_send_audio_chunks(r["texte"]))
            return True
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Statistiques] non calculées, le modèle répond : {e!r}")
            return False

    async def _ouvrir_sujet_demande(self, texte: str) -> bool:
        """(16/12/2026, prod) « داكشي exam ديال الوطني ديال SVT ألفين وستة وعشرين » : le sujet s'ouvre D'ABORD, puis le
        tuteur dit ce qui est affiché (services/demande_examen.py). Avant, le modèle parlait sans avoir vu le sujet, avec
        les documents du cours d'avant : il annonçait une question de chimie devant un examen de SVT.
        Renvoie True si le tour s'arrête là."""
        from app.services import aide_question, banque, demande_examen
        vue = self.current_exam_view if isinstance(self.current_exam_view, dict) and self.current_exam_view.get("exam_id") \
            else None
        if not vue and getattr(self, "_examen_competence", None):
            vue = self._memoire().vue_question()    # rangé derrière une figure, l'examen reste le sujet en cours
        n = demande_examen.numero_exercice(texte)
        meme_sujet = bool(vue and n and vue.get("year") and not getattr(self, "_tour_exam_context", False)
                          and not getattr(self, "_demande_de_sujet", False) and len(texte.split()) <= 8
                          and not demande_examen.parle_sur_l_examen(texte))       # « دوز ل l'exercice 2 »
        if not meme_sujet and not (getattr(self, "_demande_de_sujet", False) and demande_examen.est_directe(texte)):
            return False
        try:
            from app.services.exam_bank_service import exam_bank
            langue = getattr(self, "language", "mixed")
            if meme_sujet:
                sujet = str(vue.get("subject") or "")
                ex = demande_examen.choisir(exam_bank, f"{texte} {vue.get('year')} {vue.get('session') or ''}", sujet,
                                            exam_id=str(vue["exam_id"]))
                if not ex:
                    return False
            else:
                sujet = (demande_examen.matiere(texte) or self._detect_subject_from_text(texte)
                         or self._matiere_de_la_conversation())
                if not sujet:
                    return False                # aucune matière : le modèle la demande
                ex = demande_examen.choisir(exam_bank, texte, sujet, exam_ouvert=str((vue or {}).get("exam_id") or ""))
            if ex:
                self._arreter_les_gestes()      # ceux de la page d'avant
                await self.websocket.send_json({"type": "hide_whiteboard"})
                await self.websocket.send_json({"type": "hide_media", "oublier": True})
                await self._envoyer_examen({"type": "exam_exercise", "exercises": [ex], "query": texte})
                affichee = self._memoire().vue_question()
                self.current_exam_view = affichee
                # la suite de la conversation porte sur ce sujet, plus sur le cours d'avant
                comp = aide_question.competence_de_la_question(affichee or {})[0]
                self._competence_du_tour = comp
                self._examen_competence = banque.cle_competence(comp) or "?"
                self._tour_etape = None
                reponse = demande_examen.annonce(ex, (affichee or {}).get("question_number") or 1, langue)
                _safe_log(f"[Sujet demandé] ouvert avant de parler : {ex.get('subject')} {ex.get('year')} {ex.get('session')} "
                          f"— {ex.get('exercise_name') or ex.get('part_name')}")
            else:
                reponse = demande_examen.absent(texte, sujet, demande_examen.annees(exam_bank, sujet), langue)
                _safe_log(f"[Sujet demandé] absent de la banque : {sujet} {texte[:60]!r}")
                from app.services import lexique_ia
                lexique_ia.noter("examen absent", texte)
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Sujet demandé] non ouvert, le modèle prend la suite : {e!r}")
            return False
        self._append_history("user", texte)
        self._append_history("assistant", reponse)
        await self.websocket.send_json({"type": "ai_response", "text": reponse})
        try:
            asyncio.create_task(self.generate_and_send_audio_chunks(reponse))
        except RuntimeError:
            pass
        return True

    def _question_d_examen_parlee(self, texte: str) -> None:
        """(07/12/2026, prod) « explique la question deux » à la voix : la question de l'examen ouvert (ou du dernier
        examen), comme un clic dans le panneau. Avant, seul le panneau rattachait la demande à une question."""
        from app.services import demande_examen, memoire_seance
        # (16/12/2026) l'examen ouvert devant lui, « ما فهمتش », « شرح ليا هاد السؤال » visent la question affichée
        devant = bool(isinstance(self.current_exam_view, dict) and self.current_exam_view.get("exam_id")
                      and demande_examen.vise_la_question_affichee(texte))
        if getattr(self, "_examen_rouvert_ce_tour", False) or not (
                devant or memoire_seance.parle_d_une_question_d_examen(texte)):
            return
        mem = self._memoire()
        n = memoire_seance.numero_de_question(texte)
        v = self.current_exam_view if isinstance(self.current_exam_view, dict) and self.current_exam_view.get("exam_id") \
            else None
        if v and (n is None or n == v.get("question_number")):
            vue = v
        else:
            vue = mem.vue_question(n, memoire_seance.cle_de_vue(v) if v else None)
        if not vue:
            return
        self.current_exam_view = vue
        self._tour_exam_context = True
        if demande_examen.demande_d_aide(texte):
            # (16/12/2026) « شرح ليا هاد السؤال » dit ou écrit vaut le bouton « Aide au tableau » : la méthode et la scène
            # préparées de la question, sans donner la réponse
            self._tour_aide_question = True
            mem.question_expliquee(vue)
        mem.vue(vue)
        _safe_log(f"[Mémoire] question d'examen parlée : {vue.get('subject')} {vue.get('year')} {vue.get('session')} "
                  f"— question {vue.get('question_number')}")

    async def _fermer_examen_demande(self, texte: str) -> bool:
        """« fermé l'examen », « نسدو l'examen » : le panneau se ferme ; aucun autre examen ne s'ouvre (07/12/2026,
        prod : « fermé l'examen وعاد نبداو درس جديد » ouvrait l'examen de SVT 2019)."""
        from app.services import memoire_seance
        if not memoire_seance.est_fermeture_examen(texte) or memoire_seance.est_retour_examen(texte):
            return False
        self.current_exam_view = None
        self._examen_competence = None
        try:
            await self.websocket.send_json({"type": "fermer_examen"})
        except Exception:  # noqa: BLE001
            pass
        _safe_log("[Mémoire] examen fermé à la demande de l'élève")
        return True

    async def _commande_ecran(self, texte: str) -> bool:
        """« ferme le tableau », « سد التصويرة », « رجع التابلو » (services/commandes_ecran.py) : exécuté ici, sans le
        modèle. Renvoie True si le tour s'arrête là. Rien à remontrer : la phrase suit le chemin normal (le tuteur
        peut ouvrir ce qu'on lui demande)."""
        from app.services import commandes_ecran
        cas = commandes_ecran.lire(texte)
        if not cas:
            return False
        ecran = getattr(self.websocket, "ecran", None) or {}
        envois = {
            "fermer_tableau": [{"type": "hide_whiteboard"}],
            "fermer_figure": [{"type": "hide_media"}],
            "fermer_tout": [{"type": "hide_whiteboard"}, {"type": "hide_media"}, {"type": "hide_exam_panel"}],
            "montrer_tableau": [{"type": "montrer_tableau"}] if ecran.get("tableau") else None,
            "montrer_figure": [{"type": "montrer_figure"}] if ecran.get("figure") else None,
        }[cas]
        if envois is None:
            return False
        for m in envois:
            await self.websocket.send_json(m)
        reponse = commandes_ecran.message("fait", getattr(self, "language", "mixed"))
        self._append_history("user", texte)
        self._append_history("assistant", reponse)
        await self.websocket.send_json({"type": "ai_response", "text": reponse})
        _safe_log(f"[Écran] commande de l'élève : {cas}")
        return True

    async def _fermer_examen_passe(self, exam_context: bool) -> None:
        """Nouvelle notion, nouvelle page (05/12/2026, demande de l'utilisateur).

        « Il doit fermer la page précédente et ouvrir une nouvelle page ; la page de l'examen reste seulement si
        l'élève demande une explication pour y revenir. » Avant : la figure des ondes restait affichée pendant
        l'explication de la radioactivité, et l'examen des myogrammes restait chargé (« Retour à l'examen ») quand
        l'élève demandait la génétique mendélienne.

        - L'élève change de sujet (autre cours, ou notion sans cours) : la figure et le tableau d'avant se ferment
          AVANT la réponse ; ce que le tuteur ouvre ensuite arrive sur une page vide.
        - Un examen ouvert se ferme dès que la demande ne porte plus sur sa compétence ; il reste pour une question
          venue du panneau (exam_context) ou une explication sur cette même compétence."""
        if self.session_mode != "libre" or exam_context:
            return
        from app.services import banque, fiche_libre
        demande = self._derniere_demande()
        if (not demande.strip() or getattr(self, "_retour_comprehension", None) or getattr(self, "_bouton_suite", False)
                or getattr(self, "_examen_rouvert_ce_tour", False) or fiche_libre.demande_vague(demande)):
            return              # « ok », « علاش », bouton « compris / pas compris » : l'élève reste sur la même page
        comp = getattr(self, "_competence_du_tour", None)
        nouvelle = banque.cle_competence(comp)
        sans_cours = getattr(self, "_notion_sans_cours", None)
        ouvert = getattr(self, "_examen_competence", None)
        parle_de_l_examen = bool(_PARLE_DE_L_EXAMEN.search(demande))
        # (07/12/2026) même COURS que l'examen (« c'est quoi la demi-vie ? » pendant l'examen de radioactivité) : l'examen
        # reste, derrière le tableau, avec « Retour à l'examen » ; avant, la compétence voisine le fermait pour de bon.
        meme_cours = bool(nouvelle and ouvert and nouvelle.split("/")[0] == ouvert.split("/")[0])
        if ouvert and not parle_de_l_examen and (sans_cours or (nouvelle and nouvelle != ouvert and not meme_cours)):
            self._examen_competence = None
            self.current_exam_view = None
            _safe_log(f"[Exam] fermé : l'élève passe de {ouvert} à {nouvelle or 'une autre notion'}")
            try:
                await self.websocket.send_json({"type": "fermer_examen"})
            except Exception:  # noqa: BLE001
                pass
        if getattr(self, "_sujet_change", False) and not (ouvert and parle_de_l_examen):
            _safe_log(f"[Page] nouvelle notion ({nouvelle or (sans_cours or {}).get('id', '?')}) : page précédente fermée")
            try:
                # `oublier` : la figure de l'ancienne notion ne reste pas derrière le bouton « Image » de l'en-tête
                await self.websocket.send_json({"type": "hide_media", "oublier": True})
                await self.websocket.send_json({"type": "clear_whiteboard"})
                await self.websocket.send_json({"type": "hide_whiteboard"})
            except Exception:  # noqa: BLE001
                pass

    def _noter_retour_comprehension(self, texte: str) -> Optional[str]:
        """Bouton « J'ai compris / Pas compris » du mode libre (services/retour_comprehension.py) : le retour entre
        dans le suivi avec la méthode de la dernière figure montrée, et le tour garde la compétence."""
        try:
            from app.services import retour_comprehension, suivi_acquis
            # (07/12/2026) « ما فهمتش » tapé ou dit compte comme le bouton, s'il ne nomme pas une autre notion
            retour = retour_comprehension.lire(texte) or retour_comprehension.lire_libre(texte)
            self._retour_comprehension = retour
            if not retour:
                return None
            comp = getattr(self, "_competence_du_tour", None)
            vu = getattr(self, "_dernier_visuel_libre", None) or {}
            meme = comp and (vu.get("comp") or {}).get("deck_id") == comp.get("deck_id")
            # Cycle de reprise : combien de fois de suite CETTE notion n'est pas comprise (autre entrée, puis exemple
            # chiffré, puis l'essentiel au cahier et un rappel demain — retour_comprehension.consigne).
            cycles = self.__dict__.setdefault("_cycles_reprise", {})
            cle = f"{comp.get('deck_id')}/{comp.get('id')}" if comp else ""
            if retour == "pas_compris":
                cycles[cle] = cycles.get(cle, 0) + 1
                self._cycle_reprise = cycles[cle]
                _journal_de(self).pas_compris(comp)
            else:
                cycles.pop(cle, None)
                self._cycle_reprise = 0
                _journal_de(self).compris(comp)
            # (09/12/2026, simulé) « ما فهمتش » après un QCM raté écrivait une 2e puis une 3e erreur sur la même
            # notion, et deux « ما فهمتش » de suite deux erreurs sans aucune question posée : UN échec par notion
            # et par séance au dossier (le QCM raté compte déjà) ; le cycle de reprise, lui, continue de compter
            notes = self.__dict__.setdefault("_echecs_au_dossier", set())
            if retour == "pas_compris" and cle in notes:
                _safe_log(f"[Retour élève] pas_compris — {cle} : échec déjà au dossier dans cette séance, pas recompté")
                return retour
            if retour == "pas_compris" and cle:
                notes.add(cle)
            if comp and vu.get("methode") and meme:
                suivi_acquis.enregistrer(str(self.student_id), retour_comprehension.evenement(
                    comp, vu["methode"], retour == "compris"))
            elif comp and retour == "pas_compris":
                # sans figure de cette notion : l'échec est noté quand même, pour que la séance suivante y revienne
                suivi_acquis.enregistrer(str(self.student_id), retour_comprehension.evenement(comp, "aucun", False))
            _safe_log(f"[Retour élève] {retour} — {comp['id'] if comp else 'aucune compétence'}"
                      f" ; méthode jugée : {vu.get('methode') if meme else '-'} ({vu.get('id') if meme else '-'})")
            return retour
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Retour élève] non noté : {e}")
            return None

    @staticmethod
    def _reste_sur_la_question(demande: str, comp: dict, comp_question: dict) -> bool:
        """Une réponse (sans « ? ») trouvée dans un AUTRE cours reste sur le cours de la question du tuteur si elle
        a un mot de ce cours ET au moins autant de mots en commun avec lui qu'avec le nouveau cours."""
        from app.services import banque
        if "?" in demande or "؟" in demande or comp.get("deck_id") == comp_question.get("deck_id"):
            return False
        m = banque.mots(demande)
        avec_question = len(m & (comp_question.get("_mots") or set()))
        return avec_question > 0 and avec_question >= len(m & (comp.get("_mots") or set()))

    def _bloc_preparation(self) -> str:
        """Mode libre : ce que le tuteur doit savoir avant de répondre (services/fiche_libre.py)."""
        self._sujet_change = False
        self._profil_seulement = None
        # l'état de l'étape du cours vaut pour CE tour seulement (toute sortie anticipée plus bas le laisse vide)
        self._tour_etape, self._figure_etape, self._bloc_etape, self._qcm_du_tour = None, "", "", None
        self._tableau_propre = ""
        self._schemas_du_tour = []
        apres_hors_programme, self._hors_programme_avant = getattr(self, "_hors_programme_avant", False), False
        try:
            from app.services import banque, fiche_libre, suivi_acquis
            from app.services import banque_exercices as _bx
            # la question d'examen affichée d'abord : son explication préparée nourrit la demande à rapprocher
            comp_examen = self._competence_de_l_examen()
            if getattr(self, "_tour_exam_context", False) and not comp_examen and self.current_exam_view:
                # (16/12/2026) une question d'un chapitre sans cours (géométrie dans l'espace, maths 2024) : la question
                # affichée suffit (bloc « examen affiché ») ; ses mots ouvraient un cours voisin, les nombres complexes
                self._competence_du_tour = self._notion_sans_cours = self._plan_a_envoyer = None
                _safe_log("[Préparation] question d'examen affichée, chapitre sans cours : aucun cours ouvert")
                return ""
            demande = self._demande_a_rapprocher()
            if not demande.strip():
                return ""
            dit_a_ce_tour = getattr(self, "_dernier_texte_libre", "") or demande
            if self.session_mode == "libre" and not comp_examen:
                from app.services import enchainement_cours
                if ((fiche_libre.nouvelle_question(dit_a_ce_tour) or fiche_libre.formule_comme_une_demande(dit_a_ce_tour))
                        and self._hors_programme_partout(dit_a_ce_tour)):
                    # 08/12/2026 (séances simulées) : « شرح ليا les purines » ne tombait sur aucun cours, et le modèle
                    # l'enseignait ; « les matrices » ouvrait la matrice de la mitochondrie
                    self._tour_etape = "hors_programme"
                    self._replique_fixe = enchainement_cours.replique_hors_programme()
                    self._hors_programme_avant = True
                    return ""
                if (not getattr(self, "_diapo", None) and not getattr(self, "_premier_tour_fait", False)
                        and not getattr(self, "_apres_coupure", False)
                        and enchainement_cours.accepte_la_suite(dit_a_ce_tour)):
                    prop = getattr(self, "_accueil_propose", None)
                    if not prop and not (self._souvenirs().get("rappels") or []):
                        # il dit « واخا » alors que l'accueil n'a rien proposé : on ne choisit pas un cours pour lui
                        self._premier_tour_fait = True
                        self._tour_etape = "hors_programme"
                        self._replique_fixe = enchainement_cours.replique_quel_cours()
                        return ""
                self._premier_tour_fait = True
                ouvert_ex = getattr(self, "_exercice_ouvert", None)
                if ouvert_ex and not getattr(self, "_diapo", None) and enchainement_cours.dit_avoir_fini(dit_a_ce_tour):
                    # (09/12/2026, dix élèves par cours) « ساليت » alors que l'exercice a été demandé d'entrée, sans
                    # cours ouvert, et qu'aucune réponse n'est arrivée : le modèle ouvrait un autre exercice
                    from app.services import banque_exercices as _bxs
                    if not _bxs.resume_resultat(str(self.student_id), ouvert_ex):
                        self._tour_etape = "hors_programme"
                        self._replique_fixe = enchainement_cours.replique_exercice_sans_reponse()
                        self._demande_entrainement = False
                        return ""
                if enchainement_cours.est_un_salut(dit_a_ce_tour) and not getattr(self, "_diapo", None):
                    # (09/12/2026, profils) « سلام » après l'accueil : le modèle refaisait tout un accueil
                    self._tour_etape = "hors_programme"
                    self._replique_fixe = enchainement_cours.replique_salut()
                    return ""
                if enchainement_cours.est_inquiet(dit_a_ce_tour):
                    self._tour_etape = "hors_programme"
                    self._replique_fixe = enchainement_cours.replique_inquiet()
                    self._hors_programme_avant = True
                    return ""
                if enchainement_cours.veut_une_autre_matiere(dit_a_ce_tour):
                    # « est-ce que je peux passer à une autre matière ? » : oui — laquelle ? (prod, 08/12 : le tuteur
                    # répondait « الدرس اللي عندنا دابا هو la SVT » et continuait)
                    self._tour_etape = "hors_programme"
                    self._replique_fixe = enchainement_cours.replique_quelle_matiere()
                    self._hors_programme_avant = True
                    return ""
                if apres_hors_programme and enchainement_cours.accepte_la_suite(dit_a_ce_tour):
                    # « واخا » après « ce n'est pas au programme » : on lui demande quel cours, on n'en choisit pas un
                    self._tour_etape = "hors_programme"
                    self._replique_fixe = enchainement_cours.replique_quel_cours()
                    self._hors_programme_avant = True
                    return ""
            dernier_prof = next((m.get("content", "") for m in reversed(self.conversation_history or [])
                                 if isinstance(m, dict) and m.get("role") == "assistant"), "")
            contexte = str(dernier_prof)[:600]
            # 05/12/2026 (prod) : la matière vient de la DEMANDE seule. Devinée sur « demande + dernier message du
            # tuteur », elle restait celle du sujet d'avant : « les transformations rapides et lentes » juste après
            # le muscle → SVT (muscle C7), « c'est quoi une asymptote ? » juste après le dipôle RC → RC.
            matiere = fiche_libre_mod.matiere_nommee(demande) or banque.matiere_de(
                str(self._detect_subject_from_text(demande) or ""))
            sans_cours = fiche_libre.notion_sans_cours(demande)
            self._notion_sans_cours = sans_cours
            comp = fiche_libre.trouver(demande, contexte, matiere,
                                       matiere_sure=bool(fiche_libre_mod.matiere_nommee(demande)))
            if comp is None and matiere and not sans_cours:
                # la matière devinée peut être fausse (repli sur l'objectif de la séance) : on réessaie sans elle
                comp = fiche_libre.trouver(demande, contexte, "")
            if comp is None and not sans_cours and fiche_libre.nouvelle_question(demande):
                from app.services import lexique_ia
                lexique_ia.noter("notion non trouvée", demande)
            if (self.session_mode == "libre" and not comp_examen and not getattr(self, "_competence_du_tour", None)
                    and (getattr(self, "_apres_coupure", False) or getattr(self, "_retour_comprehension", None))):
                # 09/12/2026 (prod, l'utilisateur : « la connexion est rétablie, il est retourné tout seul aux limites ») :
                # après une coupure le serveur ne sait plus quel cours était ouvert, et « ✅ J'ai compris » se rapproche
                # des limites par le mot « compris ». Tant que l'élève ne demande pas autre chose, on reprend le dernier
                # cours travaillé (suivi : notion expliquée, diapositive faite, question jugée, moins de deux heures).
                from app.services import enchainement_cours as _ec
                self._apres_coupure = False
                if not _ec.veut_changer(dit_a_ce_tour):
                    reprise = self._sujet_recent()
                    if reprise:
                        comp, sans_cours = reprise, None
                        self._notion_sans_cours = None
                        self._reprise_faite = True
                        _safe_log(f"[Préparation] reprise après coupure : {reprise['deck_id']}/{reprise['id']}")
            # 07/12/2026 (l'utilisateur) : changement de matière → le plan de la matière au tableau, cliquable ; un clic
            # dans ce plan impose sa compétence (services/plan_matiere.py)
            from app.services import plan_matiere
            self._plan_a_envoyer = None
            forcee = getattr(self, "_competence_forcee", "")
            self._competence_forcee = ""
            choisie = None
            if forcee and ":" in forcee:
                deck_f, comp_f = forcee.split(":", 1)
                choisie = next((c for c in fiche_libre.competences()
                                if c["deck_id"] == deck_f and c["id"] == comp_f), None)
            famille, partie = plan_matiere.matiere_nommee(demande)
            if choisie:
                comp, sans_cours = choisie, None
                self._notion_sans_cours = None
                _safe_log(f"[Plan] compétence choisie au plan : {forcee}")
            elif (famille and fiche_libre.demande_vague(demande) and not getattr(self, "_tour_exam_context", False)
                  and not getattr(self, "_demande_de_sujet", False)):
                # (07/12/2026, campagne) « عطيني امتحان الفيزياء ديال 2026 » : un sujet du national, pas le plan
                # 07/12/2026 (l'utilisateur) : « je demande la SVT : il ne doit pas commencer par le premier cours » ;
                # la matière nommée sans notion ouvre toujours son écran, même déjà en cours dans cette matière
                plan = plan_matiere.plan(str(self.student_id), famille, partie)
                if plan["cours"]:
                    self._plan_a_envoyer = plan
                    conseil = plan.get("conseil") or {}
                    # sans lacune ni cours commencé, aucune compétence : rien ne s'explique avant son choix
                    comp = next((c for c in fiche_libre.competences() if c["deck_id"] == conseil.get("deck_id")
                                 and c["id"] == conseil.get("competence")), None)
                    sans_cours = None
                    self._notion_sans_cours = None
                    _safe_log(f"[Plan] {plan['nom']} : où = {(plan.get('ou') or {}).get('deck_id')} ; "
                              f"conseil = {conseil.get('deck_id')}/{conseil.get('competence')}")
            q_libre = getattr(self, "_question_libre", None)
            if choisie or self._plan_a_envoyer:
                q_libre = None
            if q_libre and fiche_libre.nouvelle_question(demande):
                # 05/12/2026 (prod) : « الفرق بين transformation rapide و lente », « شرح ليا la glycolyse » juste après
                # une question du tuteur sur le muscle restaient sur le muscle (les fibres « rapides/lentes », la
                # glycolyse y sont aussi). Une NOUVELLE question de l'élève n'est pas une réponse : elle ne garde
                # pas la compétence de la question d'avant.
                q_libre = None
            if comp is None and not sans_cours and q_libre:
                comp = q_libre["comp"]        # il répond à la question : même compétence
            elif comp and q_libre and not sans_cours and self._reste_sur_la_question(demande, comp, q_libre["comp"]):
                # 05/12/2026 : une RÉPONSE à la question du tuteur qui contient un mot du cours de la question reste
                # sur ce cours (« l'ATP » répond à une question du muscle, même si l'ATP est aussi au chapitre 1).
                # 06/12/2026 (prod) : seulement si elle colle au moins autant à ce cours qu'au nouveau — « les ondes
                # mécaniques » après une question du muscle restait sur le muscle par le seul mot « mécanique »
                # (4 mots en commun avec le cours des ondes).
                comp = q_libre["comp"]
            if (comp is None and not sans_cours and self.session_mode == "libre" and not choisie
                    and not self._plan_a_envoyer and not comp_examen):
                from app.services import enchainement_cours as _ecp
                prop, self._accueil_propose = getattr(self, "_accueil_propose", None), None
                if prop and not getattr(self, "_diapo", None) and _ecp.accepte_la_suite(dit_a_ce_tour):
                    comp = next((c for c in fiche_libre.competences()
                                 if c["deck_id"] == prop[0] and c["id"] == prop[1]), None)
                    if comp:
                        _safe_log(f"[Préparation] « واخا » après l'accueil : {prop[0]}/{prop[1]}")
                if comp is None and (fiche_libre.nouvelle_question(dit_a_ce_tour)
                                     or fiche_libre.formule_comme_une_demande(dit_a_ce_tour)):
                    par_titre = _ecp.diapo_par_titre(dit_a_ce_tour)
                    if par_titre:
                        comp = _ecp.competence_de(par_titre)
                        _safe_log(f"[Préparation] notion retrouvée par le titre d'une diapositive : {par_titre['id']}")
            en_cours = getattr(self, "_diapo", None) if self.session_mode == "libre" else None
            if comp is None and not sans_cours and en_cours and not choisie and not self._plan_a_envoyer:
                # (09/12/2026, profils) une diapositive du cours est ouverte : « واخا كمل », une réponse au QCM,
                # « ساليت », « donne-moi un exercice » restent sur ce cours. Avant, seule la phrase de fin « نكملو ل… ؟ »,
                # prise pour une question en attente, gardait le sujet ; sans elle, le profil proposait un autre cours
                # et la séance sortait du cours particulier (question orale, autre figure, QCM jamais corrigé).
                from app.services import enchainement_cours as _ec
                if (_ec.veut_un_exercice(dit_a_ce_tour) or _ec.question_sur_la_diapo(dit_a_ce_tour)
                        or not (fiche_libre.nouvelle_question(dit_a_ce_tour)
                                or fiche_libre.formule_comme_une_demande(dit_a_ce_tour))):
                    # la diapositive d'ouverture d'un cours n'a pas de compétence : celle du tour d'avant, sinon la
                    # première du cours (sans elle, « ساليت » après un exercice sortait du cours particulier)
                    avant_c = getattr(self, "_competence_du_tour", None)
                    comp = _ec.competence_de(en_cours) or (
                        avant_c if (avant_c or {}).get("deck_id") == en_cours["deck_id"] else None) or next(
                        (c for c in (_ec.competence_de(x) for x in _ec.diapos_du_cours(en_cours["deck_id"])
                                     if x["competence"]) if c), None)
            if (comp is None and not sans_cours and not choisie and not self._plan_a_envoyer
                    and not getattr(self, "_competence_du_tour", None) and not getattr(self, "_reprise_faite", False)
                    # (08/12/2026, campagne) une DEMANDE n'est pas une réponse : « explique-moi la relativité » au début
                    # d'une séance reprenait le dipôle RC de la veille et ouvrait sa figure
                    and not fiche_libre.formule_comme_une_demande(demande)):
                # 08/12/2026 (prod) : après une reconnexion (serveur redémarré), le tuteur parlait encore de l'ADN mais
                # le sujet était perdu ; « je sais pas », « Purine » (des réponses) prenaient les suites du profil. Le
                # sujet de la dernière question jugée (moins de 2 h) est repris.
                self._reprise_faite = True
                reprise = self._sujet_recent()
                if reprise:
                    comp = reprise
                    _safe_log(f"[Préparation] reprise du sujet en cours : {reprise['deck_id']}/{reprise['id']}")
            if (comp is None and not sans_cours and getattr(self, "briefing", "") and fiche_libre.demande_vague(demande)
                    and not choisie and not self._plan_a_envoyer):
                # « يلاه أجي », « نبداو » : rien à rapprocher dans la demande ; le tuteur part alors de ce que le profil
                # de l'élève met en tête (le briefing), et la banque reçoit la même compétence (04/12/2026).
                comp = fiche_libre.trouver(str(self.briefing), "", matiere)
                if matiere and (not comp or comp.get("matiere") != matiere):
                    # 07/12/2026 (prod) : « دوز ليا ال SVT » prenait la compétence de maths du profil
                    comp = fiche_libre.premiere_de_la_matiere(matiere, str(self.briefing))
                if comp:
                    # 07/12/2026 (prod, l'utilisateur : « pourquoi il donne toujours la diapo des suites ») : « آه »
                    # faisait des suites (en tête du profil) le sujet du tour, avec leurs scènes. Le profil PROPOSE ;
                    # le cours ne devient le sujet que si l'élève accepte au tour suivant.
                    cle = f"{comp['deck_id']}/{comp['id']}"
                    from app.services.plan_du_cours import veut_avancer as _veut_avancer
                    if getattr(self, "_profil_propose", "") == cle and _veut_avancer(demande):
                        _safe_log(f"[Préparation] demande vague après la proposition : compétence du profil ({cle})")
                    else:
                        self._profil_propose = cle
                        self._profil_seulement = comp
                        if self.session_mode == "libre" and not getattr(self, "_diapo", None):
                            from app.services import enchainement_cours as _ecq
                            self._tour_etape = "hors_programme"
                            if (fiche_libre.nouvelle_question(dit_a_ce_tour)
                                    or fiche_libre.formule_comme_une_demande(dit_a_ce_tour)):
                                # il a demandé quelque chose de précis qu'on n'a pas reconnu (audit : « شرح ليا σ = Σ… »
                                # recevait « نقدرو نبداو ب les primitives ») : on lui demande le cours
                                self._replique_fixe = _ecq.replique_pas_reconnu()
                                self._profil_propose = ""
                            else:
                                self._replique_fixe = _ecq.replique_proposer_notion(comp)
                        _safe_log(f"[Préparation] demande vague : le profil propose {cle}, rien n'est ouvert")
                        comp = None
            if ((getattr(self, "_retour_comprehension", None) or getattr(self, "_bouton_suite", False))
                    and getattr(self, "_competence_du_tour", None)):
                # bouton « compris / pas compris » : la phrase ne parle d'aucune notion, on reste sur celle du tour
                comp, sans_cours = self._competence_du_tour, None
                self._notion_sans_cours = None
            precedente_tour = getattr(self, "_competence_du_tour", None)
            # 08/12/2026 (l'utilisateur) : « une continuité de cours : il tourne sur la même activité, il doit avoir un
            # plan en tête pour le finir ». Compétence réussie, ou « passe à autre chose » sans rien nommer : la
            # suivante du plan du cours devient le sujet (services/plan_du_cours.py).
            from app.services import notions_directes, plan_du_cours
            if ((precedente_tour or getattr(self, "_a_suivre", None)) and not comp_examen
                    and not getattr(self, "_tour_exam_context", False)
                    and not choisie and not self._plan_a_envoyer and not sans_cours
                    and not fiche_libre.matiere_nommee(demande) and plan_du_cours.veut_avancer(demande)):
                nomme_rien = comp is None or not (
                    (fiche_libre._mots_utiles(demande) - fiche_libre._NOMS_DE_MATIERES) & comp["_mots"])
                a_suivre = getattr(self, "_a_suivre", None)
                if precedente_tour and fiche_libre._CHANGEMENT_DE_SUJET.search(demande) and nomme_rien:
                    a_suivre = plan_du_cours.suivante(precedente_tour, getattr(self, "_plan_fermees", set()))
                if a_suivre and nomme_rien:
                    _safe_log(f"[Plan du cours] suite : {plan_du_cours.cle(precedente_tour) or 'séance précédente'} → "
                              f"{plan_du_cours.cle(a_suivre)} (« {demande[:40]} »)")
                    comp = a_suivre
                    self._profil_seulement = None
                    self._a_suivre = None
            if (not comp_examen and not getattr(self, "_tour_exam_context", False) and not choisie
                    and not self._plan_a_envoyer
                    and not notions_directes.diapo_directe(demande)     # la notion est nommée telle quelle : on y va
                    and fiche_libre.reste_sur_le_sujet(demande, precedente_tour, comp, matiere, sans_cours)):
                # 07/12/2026 (l'utilisateur, prod) : une réponse, un calcul, « continuer » restent sur le sujet en
                # cours ; un seul mot commun (« trois », « résultat ») n'ouvre plus un autre cours.
                if comp is None or comp.get("deck_id") != precedente_tour.get("deck_id") or sans_cours:
                    _safe_log(f"[Préparation] même sujet gardé ({precedente_tour['deck_id']} / {precedente_tour['id']})"
                              f" au lieu de {(comp or {}).get('deck_id') or (sans_cours or {}).get('id') or 'aucun'}")
                    comp, sans_cours = precedente_tour, None
                    self._notion_sans_cours = None
            if comp_examen:
                # 05/12/2026 : l'aide sur une question d'examen porte sur la compétence de CETTE question (câblage des
                # examens), pas sur les mots de la phrase du bouton.
                comp = comp_examen
                _safe_log(f"[Préparation] question d'examen affichée : {comp['deck_id']} / {comp['id']}")
                self._memoire().deck_vue = str(comp.get("deck_id") or "")
            if (comp and not comp_examen and self.session_mode == "libre" and not sans_cours
                    and not self._plan_a_envoyer and not getattr(self, "_profil_seulement", None)
                    and not getattr(self, "_photo_ce_tour", False)
                    and not getattr(self, "_demande_de_sujet", False)    # 16/12/2026 : un sujet demandé, pas la diapo
                    # « j'ai fermé l'exercice », « il ne s'est pas ouvert » : la consigne des exercices répond, pas une étape
                    and not (getattr(self, "_exercice_ouvert", None) and _bx.fermeture(demande))):
                # 08/12/2026 (l'utilisateur) : le cours particulier — la diapositive du mode cours qui répond à sa
                # question, sans question orale, puis la suite du plan. Pas pendant le plan d'une matière ni une
                # simple proposition du profil (prod : la figure d'un autre cours s'ouvrait sous une autre parole).
                comp = self._etape_du_cours(comp, demande) or comp
            precedente = getattr(self, "_competence_du_tour", None)
            nouvelle = not (precedente and comp and precedente.get("deck_id") == comp.get("deck_id"))
            # changement de sujet : un autre cours que le tour d'avant, ou une notion sans cours nouvelle
            precedente_sans = getattr(self, "_notion_sans_cours_avant", None)
            self._sujet_change = bool(
                (comp and precedente and precedente.get("deck_id") != comp.get("deck_id"))
                or (comp and not precedente and precedente_sans)
                or (sans_cours and (precedente or (precedente_sans or {}).get("id") != sans_cours["id"])))
            self._notion_sans_cours_avant = sans_cours
            self._competence_du_tour = comp
            _journal_de(self).notion(comp)
            etat, perimetre_txt = None, ""
            self._etat_du_tour = None
            if comp:
                etat = fiche_libre.etat_de_l_eleve(suivi_acquis.lire(str(self.student_id)), comp)
                self._etat_du_tour = etat
                try:
                    from app.services import perimetre, prerequis
                    nom = {"svt": "SVT", "maths": "Mathématiques"}.get(
                        comp["matiere"], "Chimie" if str(comp["deck_id"]).startswith("chem") else "Physique")
                    chapitre = prerequis.trouver_chapitre(nom, f"{comp['deck_titre']} {comp['chapitre_cadre']}")
                    perimetre_txt = perimetre.bloc_prompt(nom, chapitre) if chapitre else ""
                    self._perimetre_du_tour = (nom, chapitre)
                except Exception:  # noqa: BLE001
                    perimetre_txt = ""
            _safe_log(f"[Préparation] {comp['deck_id'] + ' / ' + comp['id'] if comp else 'aucune compétence'}"
                      f" — élève : {(etat or {}).get('statut', '-')} ; marche : {(etat or {}).get('marchent', [])}")
            bloc = fiche_libre.bloc_prompt(demande, comp, etat, perimetre_txt, nouvelle=nouvelle,
                                           sans_question=bool(self._tour_etape))
            if comp and not comp_examen:
                # pendant une étape du cours, le bloc de l'étape dit la suite : pas de « reste jusqu'à ce qu'il réponde »
                plan_txt = "" if self._tour_etape else plan_du_cours.bloc_prompt(
                    comp, getattr(self, "_plan_fermees", set()), precedente_tour)
                if plan_txt:
                    bloc += "\n" + plan_txt
                bloc += self._noter_notion_et_rappeler(comp)
                posees = getattr(self, "_questions_posees", [])[-12:]
                if posees:
                    bloc += ("\n## QUESTIONS DÉJÀ POSÉES CETTE SÉANCE — ne repose JAMAIS l'une d'elles, ni une variante "
                             "(même reformulée, même sur la même notion) : la notion est vérifiée, passe à la suite.\n"
                             + "\n".join(f"- {x}" for x in posees))
                self._envoyer_plan_du_cours(comp)
                self._transition_attendue = bool(precedente_tour and plan_du_cours.cle(precedente_tour)
                                                 != plan_du_cours.cle(comp))
            else:
                self._transition_attendue = False
            propose = self._profil_seulement
            if propose and not comp:
                return bloc + (
                    f"\n── DEMANDE SANS SUJET : l'élève n'a nommé ni matière ni notion. Son suivi met en tête « "
                    f"{propose['label']} » (cours « {propose['deck_titre']} »). Ce tour : propose-le en UNE phrase, ou "
                    "demande quelle matière ou quel cours il veut (« بغيتي نكملو ف … ولا تختار مادة أخرى؟ ») ; "
                    "N'EXPLIQUE RIEN, aucune figure, aucun <montrer>, aucun tableau. ──")
            if self._plan_a_envoyer:
                return bloc + "\n" + plan_matiere.bloc_prompt(self._plan_a_envoyer)
            bloc += self._bloc_carte_national(comp, demande, comp_examen, sans_cours)
            bloc += self._bloc_sujets_national(comp, demande, sans_cours)
            retour = getattr(self, "_retour_comprehension", None)
            if retour:
                from app.services import retour_comprehension
                vu = getattr(self, "_dernier_visuel_libre", None) or {}
                return bloc + retour_comprehension.consigne(retour, vu.get("methode", ""), (etat or {}).get("methode"),
                                                            cycle=max(1, getattr(self, "_cycle_reprise", 1) or 1))
            return bloc + ("" if comp_examen else self._ligne_national(demande))
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Préparation] non construite : {e}")
            return ""

    def _bloc_carte_national(self, comp: Optional[dict], demande: str, comp_examen: Optional[dict],
                             sans_cours: Optional[dict] = None) -> str:
        """06/12/2026 : ce que le national demande sur la compétence du tour (services/carte_national.py), pour que le
        tuteur parle des examens avec des faits vérifiés. La question d'examen affichée donne sa propre compétence."""
        self._carte_du_tour = None
        if not comp and sans_cours and sans_cours.get("chapitre"):
            # 06/12/2026 : une notion d'un chapitre sans cours (2e semestre : géométrie dans l'espace, probabilités…)
            # a aussi sa carte : les compétences du chapitre qui collent à la demande
            comp = {"deck_id": sans_cours["chapitre"], "id": "", "label": sans_cours.get("titre", "")}
        if not comp:
            return ""
        try:
            from app.services import carte_national
            prep = getattr(self, "_prep_question", None) if comp_examen else None
            cids = [prep["competence"]] if isinstance(prep, dict) and prep.get("competence") else []
            if comp.get("id"):
                cids.append(f"{comp.get('deck_id')}/{comp.get('id')}")
            texte = f"{comp.get('label', '')} {demande}"
            bloc = carte_national.bloc_prompt(str(comp.get("deck_id") or ""), texte, cids)
            if bloc:
                self._carte_du_tour = (str(comp.get("deck_id") or ""), cids)
                # 06/12/2026 (soir, l'utilisateur) : le tuteur ne crée plus d'exercice « comme le bac ». La demande
                # va à la banque d'exercices (_bloc_banque_exercices) ; un vrai sujet, à <exam_exercise>.
                creer = False
                _safe_log(f"[Carte national] {comp.get('deck_id')} : {', '.join(cids)}{' — exercice type bac à créer' if creer else ''}")
            return bloc
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Carte national] non construite : {e}")
            return ""

    def _bloc_sujets_national(self, comp: Optional[dict], demande: str, sans_cours: Optional[dict] = None) -> str:
        """07/12/2026 (l'utilisateur) : « toutes les années et toutes les sessions, il doit les savoir, dans toutes les
        matières : à quelle année est tombée cette partie, combien de fois, et me donner un exercice où elle est
        tombée ». Quand la demande parle du national, la fiche des sujets de la matière (services/sujets_national)."""
        try:
            from app.services import sujets_national
            if not sujets_national.parle_du_national(demande):
                return ""
            # « شحال من مرة طاح le dipôle RC فالباك ؟ » en pleine SVT : la fiche du chapitre NOMMÉ
            nomme = fiche_libre_mod.trouver(demande, "", "")
            if nomme and nomme.get("deck_id") != (comp or {}).get("deck_id") and (
                    fiche_libre_mod.banque.mots(demande) & nomme.get("_mots", set())) - fiche_libre_mod._MOTS_DE_L_APPLI                     - sujets_national.MOTS_DU_NATIONAL:
                comp = nomme
            matiere = fiche_libre_mod.matiere_nommee(demande) or (comp or {}).get("matiere") or ""
            chapitre = ""
            if comp and comp.get("matiere") == matiere:
                chapitre = str(comp.get("deck_id") or "")
            elif sans_cours and sans_cours.get("chapitre"):
                chapitre = str(sans_cours["chapitre"])
            if not matiere and sans_cours:
                matiere = str(sans_cours.get("matiere") or "")
            if matiere not in ("svt", "pc", "maths"):
                return ""
            bloc = sujets_national.bloc_prompt(matiere, chapitre, demande)
            if bloc:
                _safe_log(f"[Sujets national] fiche {matiere} ({chapitre or 'sans chapitre'}) : {len(bloc)} caractères")
            return bloc
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Sujets national] non construite : {e}")
            return ""

    def _controler_annees(self, reponse: str) -> None:
        """Contrôle : une année d'examen citée qui n'est pas dans la carte du chapitre est notée au journal."""
        carte = getattr(self, "_carte_du_tour", None)
        if not carte:
            return
        try:
            from app.services import carte_national
            hors = carte_national.annees_hors_carte(reponse, carte[0], carte[1])
            if hors:
                _safe_log(f"[Carte national][ALERTE] années citées hors carte ({carte[0]}) : {hors}")
        except Exception:  # noqa: BLE001
            pass

    @staticmethod
    def _ligne_national(demande: str) -> str:
        """05/12/2026 (essai en prod, exercices 2026) : « exercice du bac sur le pergélisol », « la maladie Konzo » →
        le tuteur répondait « hors programme », alors que ces notions sont tombées au national 2026. Si la demande
        nomme une notion d'un exercice du national, on le lui dit, avec l'examen : c'est la preuve du programme."""
        try:
            from app.services import examens_cablage
            e = examens_cablage.au_national(demande)
        except Exception:  # noqa: BLE001
            e = None
        if not e:
            return ""
        nom = {"svt": "SVT", "physique": "Physique-Chimie", "pc": "Physique-Chimie", "mathematiques": "Mathématiques", "maths": "Mathématiques"}.get(
            str(e.get("matiere")), str(e.get("matiere") or ""))
        ou = f"{nom} {e.get('annee')} {e.get('session') or ''}".strip()
        exo = str(e.get("exercise_name") or "").split(" — ")[0].strip()
        notions = ", ".join(str(n) for n in (e.get("notions") or [])[:4])
        _safe_log(f"[Préparation] notion du national : {e.get('exam_id')} / {exo or e.get('question_index')}")
        return (f"\n\nNotion tombée au bac national ({ou}{', ' + exo if exo else ''} : {notions}). Elle est DANS le "
                "programme : ne dis jamais qu'elle est hors programme, explique-la. Si l'élève demande un exercice "
                "du bac là-dessus, émets <exam_exercise>" + notions + "</exam_exercise>.")

    def _noter_rappel_libre(self, evaluation: str) -> None:
        """Le rappel espacé posé en mode libre (services/memoire_libre.py) : sa réponse jugée fait monter ou redescendre
        la compétence sur l'échelle J+1, J+3, J+7, J+21, comme un rappel du mode cours. Premier essai juste → marche
        suivante ; faux puis juste → même marche ; faux deux fois → retour à J+1."""
        r = getattr(self, "_rappel_en_cours", None)
        if not r:
            return
        try:
            from app.services import memoire_libre, memoire_longue, suivi_acquis
            if not r.get("posee"):            # le tour qui POSE la question ne juge rien
                r["posee"] = True
                return
            r["tours"] = r.get("tours", 0) + 1
            if evaluation not in ("correct", "partiel", "faux"):
                if r["tours"] >= memoire_libre.TOURS_MAX_RAPPEL:
                    _safe_log(f"[Rappel libre] abandonné sans réponse : {r['competence_id']}")
                    self._rappel_en_cours = None
                return
            juste = evaluation == "correct"
            if r.get("premier") is None and not juste:
                r["premier"] = False           # on attend le second essai
                return
            e = (memoire_libre.evenement_rappel(r, True) if r.get("premier") is None
                 else memoire_libre.evenement_rappel(r, False, juste))
            sid = str(self.student_id)
            e = memoire_longue.enrichir_rappel(suivi_acquis.lire(sid), e)
            suivi_acquis.enregistrer(sid, e)
            _journal_de(self).rappel(r.get("competence") or r["competence_id"], e.get("correct") is True or e.get("correct_2") is True)
            _safe_log(f"[Rappel libre] {r['competence_id']} : marche {e.get('marche')} → {e.get('marche_apres')}, "
                      f"prochaine {e.get('prochaine')}")
            self._rappel_en_cours = None
        except Exception as exc:  # noqa: BLE001
            _safe_log(f"[Rappel libre] non noté : {exc}")
            self._rappel_en_cours = None

    def _matiere_du_tour(self, texte: str = "") -> str:
        from app.services import banque
        comp = getattr(self, "_competence_du_tour", None) or {}
        if comp.get("matiere"):
            return str(comp["matiere"])
        try:
            return banque.matiere_de(str(self._detect_subject_from_text(texte) or "")) or ""
        except Exception:  # noqa: BLE001
            return ""

    def _noter_notion_et_rappeler(self, comp: dict) -> str:
        """(08/12/2026) La notion travaillée est gardée dans la mémoire de l'élève (une fois par séance) ; au premier
        tour sur un cours, le rappel de la dernière séance libre sur ce cours (services/seances_libres.py)."""
        try:
            from app.services import plan_du_cours, seances_libres, suivi_acquis
            cle = plan_du_cours.cle(comp)
            notees = self.__dict__.setdefault("_notions_notees", set())
            rappeles = self.__dict__.setdefault("_cours_rappeles", set())
            deck = str(comp.get("deck_id") or "")
            a_rappeler = bool(deck) and deck not in rappeles
            avant = suivi_acquis.lire(str(self.student_id)) if a_rappeler else []
            if cle and cle not in notees:
                notees.add(cle)
                suivi_acquis.enregistrer(str(self.student_id), seances_libres.evenement_notion(comp))
            if not a_rappeler:
                return ""
            rappeles.add(deck)
            souvenir = seances_libres.derniere_sur_le_cours(
                avant, deck, seances_libres.avant_cette_seance(_journal_de(self).debut))
            if souvenir:
                _safe_log(f"[Mémoire libre] rappel de la dernière séance sur {deck} ({souvenir['jour']}) : "
                          f"{souvenir['labels']}")
            texte = seances_libres.bloc_prompt(souvenir, comp)
            return "\n" + texte if texte else ""
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Mémoire libre] notion non notée : {ex}")
            return ""

    def _envoyer_plan_du_cours(self, comp: Optional[dict]) -> None:
        """(08/12/2026, l'utilisateur : « le suivi du plan comme le cours ») La page montre le plan du cours en cours :
        notions faites, en cours, à venir."""
        if not comp or not getattr(self, "websocket", None):
            return
        try:
            from app.services import plan_du_cours
            etat = plan_du_cours.etat(comp, getattr(self, "_plan_fermees", set()))
            if etat:
                asyncio.create_task(self.websocket.send_json({"type": "plan_du_cours", **etat}))
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Plan du cours] non envoyé : {ex}")

    def _avancer_le_plan(self, evaluation: str, reponse: str) -> None:
        """(08/12/2026) Le plan du cours avance : une compétence réussie est fermée, la suivante attend que l'élève
        accepte (« آه », « واخا »). Le journal note une transition oubliée au changement de sujet."""
        try:
            from app.services import plan_du_cours
            comp = getattr(self, "_competence_du_tour", None)
            if getattr(self, "_transition_attendue", False):
                self._transition_attendue = False
                if not plan_du_cours.transition_dite(self._extract_display_text(reponse or "")):
                    _safe_log(f"[Plan du cours][ALERTE] sujet changé sans transition dite ({plan_du_cours.cle(comp)})")
            self._noter_qcm_pose(reponse)
            # 08/12/2026 (l'utilisateur) : « une question, une seule fois ; il conclut que l'élève sait la notion et
            # passe à autre chose ; il peut la revoir vite dans une autre séance, pas la reposer dans la même ».
            # Toute réponse jugée (juste, partielle ou fausse) ferme l'étape ; une réponse fausse est corrigée en une
            # phrase et reste au suivi (rappel J+1 à la séance suivante).
            if evaluation not in ("correct", "partiel", "faux") or not comp:
                return
            fermees = self.__dict__.setdefault("_plan_fermees", set())
            etape = getattr(self, "_diapo", None)
            if etape and etape.get("deck_id") == comp.get("deck_id"):
                # cours particulier : la réponse au QCM marque la diapositive faite ; la notion se ferme quand sa
                # dernière diapositive est expliquée (_etape_du_cours), pas sur une réponse
                self._marquer_faite(etape)
                return
            fermees.add(plan_du_cours.cle(comp))
            self._a_suivre = plan_du_cours.suivante(comp, fermees) or plan_du_cours.cours_suivant(comp, fermees)
            _safe_log(f"[Plan du cours] {plan_du_cours.cle(comp)} réussie ; suivante : "
                      f"{plan_du_cours.cle(self._a_suivre) or 'fin du programme'}")
            self._envoyer_plan_du_cours(comp)
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Plan du cours] non avancé : {ex}")

    def _noter_question_repondue(self, evaluation: str, student_text: str, exam_context: bool) -> None:
        """(07/12/2026) Chaque question du tuteur jugée (<eval>) est gardée avec la réponse de l'élève, même sans
        compétence reconnue (services/questions_repondues.py). Les questions d'examen ont leur propre mémoire."""
        if evaluation not in ("correct", "partiel", "faux") or exam_context \
                or getattr(self, "_tour_exam_context", False) or getattr(self, "_tour_aide_question", False):
            return
        try:
            from app.services import humanisation, questions_repondues
            q = getattr(self, "_question_libre", None)
            # la question à laquelle l'élève répond : celle de la réponse précédente du tuteur
            question = (q or {}).get("enonce") or humanisation.question_ouverte(self.conversation_history[:-1])
            if not question:
                return
            comp = getattr(self, "_competence_du_tour", None) or {}
            e = questions_repondues.enregistrer(
                str(self.student_id), question, student_text, evaluation,
                matiere=self._matiere_du_tour(f"{question} {student_text}"),
                deck_id=str(comp.get("deck_id") or ""), competence_id=str(comp.get("id") or ""))
            self.__dict__.pop("_questions_repondues", None)
            if e:
                _safe_log(f"[Questions] {evaluation} : « {question[:70]} »")
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Questions] non notée : {ex}")

    def _diapos_faites_lues(self) -> set:
        """Les étapes du cours déjà faites (cette séance et les précédentes : événements « diapo_faite »)."""
        if "_diapos_faites" not in self.__dict__:
            faites = set()
            try:
                from app.services import suivi_acquis
                faites = {e.get("diapo") for e in suivi_acquis.lire(str(self.student_id))
                          if e.get("evenement") == "diapo_faite" and e.get("diapo")}
            except Exception as ex:  # noqa: BLE001
                _safe_log(f"[Cours] étapes faites illisibles : {ex}")
            self._diapos_faites = faites
        return self._diapos_faites

    def _jours_depuis_la_diapo(self, diapo_id: str) -> Optional[int]:
        """Il y a combien de jours cette diapositive lui a été expliquée, AVANT cette séance (None : jamais)."""
        try:
            from datetime import datetime, timezone
            from app.services import suivi_acquis
            debut = getattr(self, "_debut_seance_libre", None)
            if debut is None:
                debut = self._debut_seance_libre = time.time()
            dernier = None
            for e in suivi_acquis.lire(str(self.student_id)):
                if e.get("evenement") == "diapo_faite" and e.get("diapo") == diapo_id:
                    try:
                        t = datetime.fromisoformat(str(e.get("quand"))).timestamp()
                    except (TypeError, ValueError):
                        continue
                    if t < debut - 1800 and (dernier is None or t > dernier):
                        dernier = t                    # une explication d'une séance précédente (plus de 30 min avant)
            if dernier is None:
                return None
            return max(0, (datetime.fromtimestamp(time.time(), timezone.utc).date()
                           - datetime.fromtimestamp(dernier, timezone.utc).date()).days)
        except Exception:  # noqa: BLE001
            return None

    def _dossier_du_cours(self, deck_id: str) -> list:
        """Les réponses de l'élève sur ce cours, tous modes confondus (cours, libre, exercices, examens)."""
        try:
            from app.services import suivi_acquis
            return suivi_acquis.lire(str(self.student_id), deck_id)
        except Exception:  # noqa: BLE001
            return []

    def _cours_deja_lu(self, deck_id: str) -> bool:
        """L'élève a-t-il ouvert ce cours dans le mode cours ?"""
        try:
            from app.services import stats_cours
            return any(e.get("deck_id") == deck_id for e in stats_cours.lire(str(self.student_id)))
        except Exception:  # noqa: BLE001
            return False

    def _marquer_faite(self, etape: dict) -> None:
        """La diapositive est faite : écrite au suivi de l'élève, une seule fois."""
        faites = self._diapos_faites_lues()
        if etape["id"] in faites:
            return
        faites.add(etape["id"])
        try:
            from app.services import suivi_acquis
            suivi_acquis.enregistrer(str(self.student_id), {"evenement": "diapo_faite", "deck_id": etape["deck_id"],
                                                            "diapo": etape["id"], "competence": etape["competence"]})
            # 09/12/2026 : la diapositive expliquée ici compte comme VUE dans le mode cours
            from app.services import stats_cours
            stats_cours.noter(str(self.student_id), etape["deck_id"], "libre", etape["id"])
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Cours] étape non écrite : {ex}")

    def _avancer_d_une_etape(self, etape: dict) -> Optional[dict]:
        """L'étape est faite ; la suivante du cours, sinon la première du cours suivant du programme."""
        from app.services import enchainement_cours, plan_du_cours
        self._marquer_faite(etape)
        faites = self._diapos_faites_lues()
        apres = enchainement_cours.suivante(etape, faites)
        if apres is None:
            autre = plan_du_cours.cours_suivant(enchainement_cours.competence_de(etape),
                                                getattr(self, "_plan_fermees", set()))
            apres = enchainement_cours.premiere_de_la_competence(autre, faites) if autre else None
        self._diapo = apres
        return apres

    def _noter_qcm_pose(self, reponse: str) -> None:
        """Après la réponse du tuteur : le QCM de la diapositive a-t-il vraiment été posé ce tour ?"""
        d = getattr(self, "_diapo", None)
        self._qcm_pose = None
        if (getattr(self, "_tour_etape", None) == "explique" and d and getattr(self, "_qcm_du_tour", None)
                and d["id"] not in self.__dict__.setdefault("_qcm_faits", set())):
            self._qcm_pose = {"diapo": d, "qcm": d["qcm"]}
            self._qcm_faits.add(d["id"])
            _safe_log(f"[Cours] QCM de la diapositive {d['id']} posé")

    def _une_seule_figure_ce_tour(self) -> bool:
        """Pendant une étape du cours, la séance ouvre la figure de la diapositive : le tuteur n'en ajoute pas."""
        tour = getattr(self, "_tour_etape", None)
        if not tour:
            return False
        d = getattr(self, "_diapo", None)
        return tour != "explique" or bool(d and (d.get("figure") or d.get("ecran")))

    def _hors_programme_partout(self, demande: str) -> bool:
        try:
            from app.services import enchainement_cours, perimetre
            d = perimetre.detecter_partout(demande, sauf=enchainement_cours.textes_des_cours())
            if d:
                _safe_log(f"[Cours] demande hors programme : « {demande[:60]} » ({d[0].terme})")
            return bool(d)
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Cours] hors programme non vérifié : {ex}")
            return False

    def _demande_hors_programme(self, demande: str, comp: Optional[dict]) -> bool:
        """La demande de l'élève nomme un terme hors programme de la matière et du chapitre de la notion."""
        try:
            from app.services import perimetre, prerequis
            if not comp:
                return False
            m = re.match(r"phys_ch(\d+)_", str(comp.get("deck_id") or ""))
            nom = {"svt": "SVT", "maths": "Mathématiques"}.get(
                comp.get("matiere"), "Chimie" if (m and int(m.group(1)) >= 9) else "Physique")
            chapitre = prerequis.trouver_chapitre(nom, f"{comp.get('deck_titre', '')} {comp.get('chapitre_cadre', '')}")
            return bool(perimetre.detecter(demande, nom, chapitre))
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Cours] hors programme non vérifié : {ex}")
            return False

    def _exercice_jamais_ouvert(self, notion: Optional[dict], national_d_abord: bool = False) -> Optional[dict]:
        """Un exercice de la banque sur la notion, jamais ouvert par cet élève ; sinon un exercice du national sur
        elle, pas encore travaillé ; sinon None (le tuteur n'invente rien)."""
        if not notion:
            return None
        try:
            from app.services import banque, banque_exercices, examens_cablage
            cle = banque.cle_competence(notion)
            statuts = banque_exercices.statuts(str(self.student_id))
            mem = self._memoire()
            ouverts = {x["id"] for x in mem.exercices}
            def de_la_banque() -> Optional[dict]:
                for it in banque_exercices.candidats(competence=cle, cours=str(notion.get("deck_id") or ""),
                                                     deja_faits=statuts, n=8, deja_ouverts=ouverts):
                    jamais = (statuts.get(it["id"]) or {}).get("statut", "a_faire") == "a_faire"
                    if cle in it["competences"] and jamais and it["id"] not in ouverts:
                        return {"id": it["id"], "titre": it["titre"]}
                return None

            def du_national() -> Optional[dict]:
                matiere = examens_cablage.matiere_du_deck(cle)
                e = examens_cablage.au_national(str(notion.get("label") or ""), matiere)
                if not e or not examens_cablage.meme_chapitre(e, cle):
                    return None       # (simulé : « l'état d'équilibre » ouvrait une électrolyse de 2016)
                exam_id = str(e.get("exam_id") or "")
                vus = list(mem.faites) + [str(x.get("cle") or "") for x in mem.examens]
                if not exam_id or any(exam_id in v for v in vus):
                    return None
                quand = f"{e.get('annee') or ''} {str(e.get('session') or '').lower()}".strip()
                return {"id": exam_id, "national": True, "titre": quand,
                        "requete": ", ".join(str(n) for n in (e.get("notions") or [])[:4]) + (f" | {quand}" if quand else "")}
            for chercher in ((du_national, de_la_banque) if national_d_abord else (de_la_banque, du_national)):
                trouve = chercher()
                if trouve:
                    return trouve
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Cours] exercice de fin de notion introuvable : {ex}")
        return None

    def _reprise_de_l_exercice(self, accepte: bool, nouvelle: bool) -> str:
        """(08/12/2026, l'utilisateur : « l'exercice, il doit le suivre avec explication, correction et réexplication
        jusqu'à ce qu'il termine sa compréhension ») Après un exercice fini : chaque point qui a coûté des points est
        corrigé, puis réexpliqué autrement tant que l'élève ne dit pas qu'il a compris. Renvoie le bloc du tour."""
        from app.services import banque_exercices, enchainement_cours, suivi_acquis
        st = getattr(self, "_reprise_exercice", None)
        if st is None:
            ouvert = getattr(self, "_exercice_ouvert", None)
            if not ouvert:
                return ""
            fini = banque_exercices.resume_resultat(str(self.student_id), ouvert)
            if not fini or fini.get("statut") in ("a_faire", "en_cours"):
                return ""
            self._exercice_ouvert = None
            s = banque_exercices.statuts(str(self.student_id)).get(ouvert) or {}
            pertes = list(dict.fromkeys(str(p) for p in (s.get("pertes") or []) if p))[:4]
            st = self._reprise_exercice = {"id": ouvert, "resultat": fini["texte"].split(". Si c'est le moment")[0],
                                           "pertes": pertes, "i": 0, "essais": 0}
            try:
                suivi_acquis.enregistrer(str(self.student_id), {
                    "evenement": "exercice_fait", "type": "libre", "exercice_id": ouvert, "statut": fini.get("statut"),
                    "note": s.get("note"), "sur": s.get("sur"), "pertes": pertes})
            except Exception as ex:  # noqa: BLE001
                _safe_log(f"[Cours] exercice fait non écrit au suivi : {ex}")
            _safe_log(f"[Cours] exercice {ouvert} fini ({fini.get('statut')}) : {len(pertes)} point(s) à reprendre")
            if not pertes:
                self._reprise_exercice = None
                return enchainement_cours.bloc_exercice_reussi(st["resultat"])
        elif nouvelle:
            self._reprise_exercice = None          # il pose une autre question : on le suit
            return ""
        elif accepte:
            st["i"] += 1                           # « واضح », « واخا » : le point suivant
            st["essais"] = 0
        else:
            st["essais"] += 1                      # pas encore compris : on réexplique autrement
        if st["i"] >= len(st["pertes"]):
            self._reprise_exercice = None
            return ""                              # tout est repris : le cours continue (la suite du plan)
        return enchainement_cours.bloc_reprise_exercice(st["resultat"], st["pertes"], st["i"], st["essais"])

    def _etape_du_cours(self, comp: dict, demande: str) -> Optional[dict]:
        """(08/12/2026, l'utilisateur) Le cours particulier. L'élève pose une question : la diapositive du mode cours
        qui y répond s'ouvre et le tuteur l'explique, sans question orale (seul le QCM de la diapositive, s'il y en a
        un). « واخا » : la diapositive suivante du plan. Notion finie : un exercice jamais ouvert est proposé.
        Renvoie la compétence du tour ; prépare `_tour_etape`, `_bloc_etape`, `_figure_etape`."""
        self._tour_etape, self._figure_etape, self._bloc_etape, self._qcm_du_tour = None, "", "", None
        self._tableau_propre = ""
        self._schemas_du_tour = []
        self._fin_du_tour = ""
        self._arreter_les_gestes()
        try:
            from app.services import enchainement_cours as ec, plan_du_cours
            faites = self._diapos_faites_lues()
            d = avant = getattr(self, "_diapo", None)
            pose, self._qcm_pose = getattr(self, "_qcm_pose", None), None
            propose, self._exercice_propose = getattr(self, "_exercice_propose", None), None
            meme_cours = bool(d and d["deck_id"] == comp.get("deck_id"))
            nouvelle = fiche_libre_mod.nouvelle_question(demande)
            accepte = ec.accepte_la_suite(demande)
            fermees = self.__dict__.setdefault("_plan_fermees", set())

            # 0. l'exercice ouvert dans la séance est fini : correction, puis réexplication jusqu'à ce qu'il ait compris
            reprise = self._reprise_de_l_exercice(accepte, nouvelle)
            if reprise:
                self._tour_etape = "retour_exercice"
                self._bloc_etape = reprise
                self._fin_du_tour = ec.fin_du_tour("retour_exercice", d, None, None) if "Point à reprendre" in reprise else ""
                return (ec.competence_du_cours(d) if d else None) or comp

            if d and getattr(self, "_exercice_ouvert", None) and ec.dit_avoir_fini(demande):
                self._tour_etape = "hors_programme"
                self._replique_fixe = ec.replique_exercice_sans_reponse()
                _safe_log(f"[Cours] « {demande[:30]} » sans réponse reçue de l'exercice {self._exercice_ouvert}")
                return ec.competence_du_cours(d) or comp

            # 0 avant tout. « j'ai fermé l'exercice sans le faire » (simulé, 09/12 : la phrase ouvrait le dipôle RL et
            # un autre exercice) : on reste sur le cours, et on lui laisse le choix
            from app.services import banque_exercices as _bxe
            if d and (_bxe.fermeture(demande) or ec.dit_avoir_ferme(demande)):
                self._tour_etape = "hors_programme"
                self._replique_fixe = ec.replique_exercice_ferme()
                return ec.competence_du_cours(d) or comp

            # 0 bis. il demande une notion hors programme : on le dit, sans l'enseigner
            if nouvelle and self._demande_hors_programme(demande, comp):
                self._tour_etape = "hors_programme"
                self._replique_fixe = ec.replique_hors_programme()
                _safe_log(f"[Cours] demande hors programme : « {demande[:60]} »")
                return (ec.competence_du_cours(d) if d else None) or comp

            # 0 ter. il demande un exercice : il s'ouvre, sans explication à côté (« du bac » → un sujet du national)
            if ec.veut_un_exercice(demande) and not propose:
                # (09/12/2026, prod) « donne-moi un exercice de type bac » pendant les ondes lumineuses ouvrait une corde
                # (ondes mécaniques) : la phrase ne nomme aucune notion, et celle devinée d'après ses mots était fausse.
                # L'exercice porte sur le cours OUVERT, sauf si la demande nomme elle-même une autre notion.
                notion = ec.notion_de_l_exercice(demande, comp, d)
                bac = ec.du_bac(demande)
                ex = self._exercice_jamais_ouvert(notion, national_d_abord=bac)
                if ex:
                    self._tour_etape = "ouvre_exercice"
                    self._replique_fixe = ec.replique_exercice_demande(ex, bac)
                    self._exercice_a_ouvrir = ex
                    _safe_log(f"[Cours] exercice demandé : {ex['id']} ({'national' if ex.get('national') else 'banque'})")
                    return notion

            # 1. il répond au QCM de la diapositive : le verdict, puis la proposition de continuer
            # (09/12/2026, relecture SVT) « بغيت ندوز ل les primitives » pendant un QCM n'est pas une réponse au QCM : le
            # tuteur refusait de changer de cours et disait « c'est la bonne réponse » à un élève qui n'avait rien répondu
            change_de_cours = not meme_cours and ec.veut_changer(demande, comp)
            # (11/12/2026, simulé) « ما فهمتش » pendant un QCM n'est pas une réponse au QCM : il recevait le verdict du
            # QCM au lieu d'une autre explication de sa question
            from app.services import retour_comprehension as _rcp
            pas_compris = bool(_rcp._RE_PAS_LIBRE.search(demande or "")) and not accepte
            if (pose and d and pose["diapo"]["id"] == d["id"] and not nouvelle and not accepte and not change_de_cours
                    and not pas_compris
                    and not ec.question_sur_la_diapo(demande) and not ec.dit_avoir_fini(demande)):
                juste = ec.verdict_qcm(pose["qcm"], demande)
                self._marquer_faite(d)
                if juste is not None:
                    # 09/12/2026 : la réponse entre dans les compétences du cours, sous la même clé que le mode cours
                    try:
                        from app.services import suivi_acquis
                        suivi_acquis.enregistrer(str(self.student_id), ec.evenement_qcm(
                            d, pose["qcm"], demande, juste, self._dossier_du_cours(d["deck_id"])))
                        if not juste:
                            self.__dict__.setdefault("_echecs_au_dossier", set()).add(f"{d['deck_id']}/{d['competence']}")
                    except Exception as ex:  # noqa: BLE001
                        _safe_log(f"[Cours] réponse au QCM non écrite au suivi : {ex}")
                self._tour_etape = "retour_qcm"
                self._debut_du_tour, self._phrases_du_tour = ec.debut_du_verdict(juste), 0
                self._bloc_etape = ec.bloc_retour_qcm(d, pose["qcm"], demande, juste, ec.suivante(d, faites))
                if self._debut_du_tour:
                    self._bloc_etape += (f"\nLa séance a DÉJÀ dit « {self._debut_du_tour} » : ne redis ni « لا » ni "
                                         "« مزيان ». Commence directement par la raison (« حيت … »).")
                self._fin_du_tour = ec.fin_du_tour("retour_qcm", d, ec.suivante(d, faites), None)
                _safe_log(f"[Cours] réponse au QCM de {d['id']} : "
                          f"{'juste' if juste else 'fausse' if juste is False else 'à juger'}")
                return ec.competence_de(d) or comp

            # 2. un exercice vient d'être proposé : il l'accepte, ou il continue le cours
            en_attente = bool(d) and getattr(self, "_diapo_en_attente", False) and not nouvelle and accepte
            if propose and not nouvelle:
                if ec.veut_l_exercice(demande):
                    self._tour_etape = "ouvre_exercice"
                    self._replique_fixe = ec.replique_ouvrir_exercice(propose)
                    self._exercice_a_ouvrir = propose
                    self._bloc_etape = ec.bloc_ouvrir_exercice(propose)
                    _safe_log(f"[Cours] exercice de fin de notion accepté : {propose['id']}")
                    return propose.get("notion") or comp
                en_attente = bool(d) and (accepte or ec.CHOIX_EXERCICE[1] in (demande or ""))

            # 3. quelle diapositive ?
            suite = False
            trouvee_par_ses_mots = True          # faux : aucune diapositive ne porte les mots de sa question
            if en_attente:
                pass                                   # la diapositive qui attendait derrière la proposition
            elif meme_cours and accepte and not nouvelle:
                precedente = d
                d = self._avancer_d_une_etape(precedente)          # « واخا », « كمل » : la suivante du plan
                suite = True
                if d is None or d["deck_id"] != precedente["deck_id"] or (
                        d["competence"] != precedente["competence"] and ec.notion_finie(precedente, faites)):
                    notion = ec.competence_de(precedente)          # la notion est finie
                    if notion:
                        fermees.add(plan_du_cours.cle(notion))
                        self._envoyer_plan_du_cours(notion)
                        _safe_log(f"[Plan du cours] {plan_du_cours.cle(notion)} expliquée en entier ; suivante : "
                                  f"{d['titre'][:40] if d else 'fin du programme'}")
                        deja = self.__dict__.setdefault("_exercices_de_notion", set())
                        ex = None if plan_du_cours.cle(notion) in deja else self._exercice_jamais_ouvert(notion)
                        if ex:
                            deja.add(plan_du_cours.cle(notion))
                            self._exercice_propose = {**ex, "notion": notion}
                            self._diapo_en_attente = True          # la suivante attend : pas encore expliquée
                            self._replique_fixe = ec.replique_proposer_exercice(ex, d)
                            self._tour_etape = "propose_exercice"
                            self._bloc_etape = ec.bloc_proposer_exercice(notion, ex, d)
                            _safe_log(f"[Cours] notion finie : exercice proposé ({ex['id']})")
                            return notion
            elif not meme_cours and d and not nouvelle and not accepte and not ec.veut_changer(demande, comp):
                comp = ec.competence_de(d) or comp        # une réponse, un « nn » : on reste sur la diapositive
            elif not meme_cours:
                # (09/12/2026) « رجع ل la glycolyse » : il revient à un cours quitté dans cette séance — la suite de
                # la diapositive quittée, pas la première de la notion (déjà expliquée)
                quittee = self.__dict__.setdefault("_diapos_quittees", {}).get(str(comp.get("deck_id") or ""))
                reprise = ec.reprise_du_cours(quittee, faites) if quittee and ec.veut_revenir(demande) else None
                if reprise:
                    suite = True
                    _safe_log(f"[Cours] retour au cours {reprise['deck_id']} : reprise après « {quittee['titre'][:40]} »")
                par_ses_mots = None if reprise else ec.pour_la_demande(comp, demande)
                trouvee_par_ses_mots = bool(reprise or par_ses_mots)
                d = reprise or par_ses_mots or (
                    ec.diapo_a_reprendre(self._dossier_du_cours(str(comp.get("deck_id") or "")), comp)
                    or ec.premiere_de_la_competence(comp, faites))
            elif nouvelle:
                par_ses_mots = ec.pour_la_demande(comp, demande, d)
                trouvee_par_ses_mots = bool(par_ses_mots)
                d = par_ses_mots or (
                    d if d["competence"] == comp.get("id") else ec.premiere_de_la_competence(comp, faites))
            if avant and d and avant["deck_id"] != d["deck_id"]:
                self.__dict__.setdefault("_diapos_quittees", {})[avant["deck_id"]] = avant      # pour y revenir
            self._diapo = d
            if not d:
                return None

            # 4. il explique la diapositive
            self._diapo_en_attente = False
            change = not avant or avant["id"] != d["id"] or en_attente
            self._tour_etape = "explique"
            if change:
                self._figure_etape = d.get("figure") or ""
                self._ecran_etape = None if d.get("figure") else d.get("ecran")
                _safe_log(f"[Cours] étape {d['rang'] + 1}/{d['total']} de {d['deck_id']} : {d['id']} « {d['titre'][:50]} »"
                          f" ({d['competence']})")
            vus = self.__dict__.setdefault("_cours_ouverts", set())
            self._entree_de_cours = d["deck_id"] not in vus
            if d["deck_id"] not in vus:
                vus.add(d["deck_id"])
                deja_vu = any(x["id"] in faites for x in ec.diapos_du_cours(d["deck_id"]) if x["id"] != d["id"]) \
                    or self._cours_deja_lu(d["deck_id"])
                titre_c = str(d.get("deck_titre") or "")
                entree = ("ENTRÉE : il a déjà travaillé ce cours. Commence par UNE phrase de rappel, comme un prof : "
                          f"« هاد الدرس ديال {titre_c} راه شفناه من قبل، نديرو ليه rappel. », puis la diapositive."
                          if deja_vu else
                          "ENTRÉE : c'est la première fois sur ce cours. Commence par UNE phrase d'introduction, comme un "
                          f"prof : « اليوم معانا الدرس ديال {titre_c}. », puis la diapositive. Ne dis pas « هادي هي la "
                          "physique » ni « هادي فـ ».")
            elif suite or en_attente:
                entree = "ENTRÉE : une transition courte depuis la diapositive d'avant (« دابا… », « من بعد… »)."
            elif not change and ec.question_sur_la_diapo(demande):
                entree = (f"ENTRÉE : il pose une question sur ce qui est à l'écran (« {demande.strip()[:40]} ») : "
                          "réponds-y DIRECTEMENT en deux ou trois phrases, sur la même figure (la raison s'il demande "
                          "pourquoi, UN exemple simple s'il en demande un). Ne réexplique pas toute la diapositive.")
            elif not change and nouvelle:
                entree = ""                           # la consigne « question d'abord » du bloc suffit
            elif not change:
                entree = ec.entree_pas_compris(getattr(self, "_question_du_cours", "") if pas_compris else "",
                                               int(getattr(self, "_cycle_reprise", 0) or 1))
            else:
                entree = "ENTRÉE : réponds d'abord à sa question en une phrase, puis la diapositive."
            # (11/12/2026, 93 tours simulés) la QUESTION de l'élève d'abord : la diapositive vient en appui. Gardée pour
            # le « ما فهمتش » d'après, qui porte sur la réponse à cette question, pas sur la diapositive.
            question = ""
            if nouvelle and not suite and not en_attente:
                question = self._question_du_cours = (demande or "").strip()[:200]
            elif pas_compris and not change:
                question = getattr(self, "_question_du_cours", "")
                precise = _rcp._RE_PAS_LIBRE.sub(" ", demande or "").strip(" ،,.؟?!")
                if question and len(precise) >= 6 and precise not in question:
                    # « ما فهمتش منين جاو 8 H+ » : ce qu'il n'a pas compris, précisément
                    question = f"{question} — il n'a pas compris ceci : {precise}"[:260]
            elif change:
                self._question_du_cours = ""
            if pose and suite:
                # il a dit « واخا » sans répondre au QCM : ce n'est pas une réponse fausse
                bonne = pose["qcm"]["options"][pose["qcm"]["correct"]]
                entree = ("ENTRÉE : il est passé à la suite sans répondre au QCM d'avant. Ce n'est PAS une erreur : ne dis "
                          f"ni « لا » ni « ماشي هكا ». Donne la réponse en UNE phrase (« {bonne} »), puis explique la "
                          "diapositive de ce tour.")
            dossier = self._dossier_du_cours(d["deck_id"])
            if not avant or avant["deck_id"] != d["deck_id"] or avant["competence"] != d["competence"]:
                # il entre dans une notion : ce que son dossier en dit (cours, exercices, examens) règle l'explication
                statut = ec.statut_de_la_competence(dossier, d)
                entree += ec.entree_selon_le_dossier(statut)
                if statut != "non_evalue":
                    _safe_log(f"[Cours] dossier de l'élève sur {d['deck_id']}/{d['competence']} : {statut}")
            # un QCM déjà réussi (en cours ou ici, cette séance ou une autre) n'est pas reposé
            qcm = bool(d.get("qcm")) and d["id"] not in self.__dict__.setdefault("_qcm_faits", set()) \
                and not ec.qcm_deja_reussi(dossier, d)
            self._debut_du_tour, self._phrases_du_tour = "", 0
            jours = self._jours_depuis_la_diapo(d["id"])
            if change and not suite and not en_attente and jours is not None:
                # il redemande une notion déjà expliquée une autre fois : un rappel court, pas toute l'explication
                from app.services import seances_libres as _sl
                self._debut_du_tour, entree = ec.entree_rappel(_sl.quand_en_darija(jours), ec.suivante(d, faites))
                self._phrases_du_tour = 3
                _safe_log(f"[Cours] {d['id']} déjà expliquée il y a {jours} jour(s) : rappel court")
            if question and nouvelle:
                # (11/12/2026, l'utilisateur) « ne pas répéter une chose déjà répondue comme si elle n'avait jamais été
                # expliquée » : la même question, déjà posée dans cette séance, aujourd'hui, hier, ce mois
                try:
                    from app.services import fil_des_seances, seances_libres as _slf
                    fil_evs = self._fil_lu()
                    deja = fil_des_seances.deja_explique(question, fil_evs, seance=self._fil_seance)
                    if deja and not self._debut_du_tour:
                        entree += fil_des_seances.consigne_deja(deja, _slf.quand_en_darija(deja["jours"]))
                        _safe_log(f"[Mémoire] question déjà posée ({deja['tiroir']}, {deja['jours']} j) : rappel court")
                    fil_evs.append(fil_des_seances.noter(str(self.student_id), question, ec.competence_de(d) or comp, d,
                                                         self._fil_seance))
                except Exception as ex:  # noqa: BLE001
                    _safe_log(f"[Mémoire] question non gardée : {ex}")
            self._qcm_du_tour = d["qcm"] if qcm else None
            hors_diapo = bool(question) and not trouvee_par_ses_mots
            # (11/12/2026) son propre tableau : aucune diapositive ne porte la réponse (« oui »), ou il demande un
            # calcul, une équation que la figure ne montre peut-être pas (« si_besoin »)
            if question and ec.a_ecrire(question):
                hors_diapo = True              # un calcul, une équation : il l'écrit lui-même, la figure en appui
            self._tableau_propre = "oui" if hors_diapo else ""
            self._schemas_du_tour = []
            self._question_du_tableau = question if self._tableau_propre else ""
            self._question_ouverte = ec.question_ouverte(question)       # rien à nier : pas de « لا » en tête
            if self._tableau_propre:
                # (11/12/2026) ce qui se DESSINE sur son tableau : un schéma déjà prêt qui porte les mots de la
                # question (il n'en ouvre aucun autre), ou la courbe d'une fonction, calculée par la séance
                try:
                    from app.services import dessin_du_tuteur
                    self._schemas_du_tour = dessin_du_tuteur.schemas_proposes(question, ec.competence_de(d) or comp)
                    if self._schemas_du_tour:
                        _safe_log(f"[Cours] schémas proposés pour son tableau : {[x['id'] for x in self._schemas_du_tour]}")
                except Exception as ex:  # noqa: BLE001
                    _safe_log(f"[Cours] schémas non proposés : {ex}")
            self._bloc_etape = ec.bloc_explication(d, ec.suivante(d, faites), entree, qcm, question=question,
                                                   hors_diapo=hors_diapo, tableau=self._tableau_propre,
                                                   schemas=self._schemas_du_tour)
            if self._tableau_propre:
                _safe_log(f"[Cours] tableau du tuteur permis ({self._tableau_propre})")
            if question:
                _safe_log(f"[Cours] question d'abord (« {question[:40]} ») ; diapositive "
                          f"{'trouvée par ses mots' if trouvee_par_ses_mots else 'gardée faute de mieux'}")
            self._fin_du_tour = ec.fin_du_tour("explique", d, ec.suivante(d, faites), self._qcm_du_tour)
            return ec.competence_de(d) or comp
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Cours] étape introuvable : {ex}")
            return None

    def _arreter_les_gestes(self) -> None:
        t = getattr(self, "_tache_gestes", None)
        if t and not t.done():
            t.cancel()
        self._tache_gestes = None

    def _lancer_les_gestes(self, texte: str) -> None:
        """(09/12/2026) Pendant qu'il parle, la scène de la diapositive est réglée et montrée du doigt, aux mots où
        il le dit (`enchainement_cours.gestes_du_tour`)."""
        try:
            from app.services import enchainement_cours as ec
            d = getattr(self, "_diapo", None)
            if (self.session_mode != "libre" or getattr(self, "_tour_etape", None) != "explique" or not d
                    or not d.get("figure") or getattr(self, "_tableau_propre", "") == "oui"):
                return                         # il écrit sur son tableau : la scène de la diapositive ne bouge pas
            gestes = ec.gestes_du_tour(d, texte)
            if not gestes:
                return
            self._arreter_les_gestes()
            _safe_log(f"[Cours] gestes sur la scène de {d['id']} : "
                      + ", ".join(f"{t:g}s {c} {p}" for t, c, p in gestes)[:300])
            self._tache_gestes = asyncio.create_task(self._jouer_les_gestes(d["figure"], gestes))
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Cours] gestes non lancés : {ex}")

    async def _jouer_les_gestes(self, figure: str, gestes: list) -> None:
        coupure = getattr(self, "_coupure_voix", 0)
        # la voix part environ trois secondes après le début de l'écriture ; une scène met ~1 s à s'ouvrir
        t_llm = getattr(self, "_t_llm", 0) or time.time()
        depart = t_llm + 3.0
        try:
            # (09/12/2026, test de conformité) la voix part parfois bien après ces trois secondes (10 s relevées en
            # prod) : le doigt attend le premier son de ce tour, douze secondes au plus
            if not getattr(self, "_gestes_sans_attente", False):
                while (not getattr(self, "_sans_voix", False) and getattr(self, "_t_premier_son", 0) < t_llm and time.time() < t_llm + 12.0
                       and getattr(self, "_coupure_voix", 0) == coupure):
                    await asyncio.sleep(0.2)
                son = getattr(self, "_t_premier_son", 0)
                # (16/12/2026) sans son (carte en veille, séance muette), tous les gestes en retard partaient d'un coup :
                # la règle suit alors la lecture du texte, à partir de maintenant
                depart = son + 0.3 if son >= t_llm else time.time() + 0.5
            from app.services import enchainement_cours as _ecv
            for t, commande, parametres in gestes:
                # la vraie durée du son (connue dès qu'il est fabriqué) remplace les treize caractères par seconde
                while (not getattr(self, "_gestes_sans_attente", False)
                       and getattr(self, "_coupure_voix", 0) == coupure):
                    attente = depart + t * _ecv.facteur_de_la_voix(
                        x for d0, *x in getattr(self, "_sons_du_tour", []) if d0 >= t_llm) - time.time()
                    if attente <= 0:
                        break
                    await asyncio.sleep(min(attente, 0.4))
                if getattr(self, "_coupure_voix", 0) != coupure:
                    # l'élève a coupé le tuteur : plus de doigt, mais la scène finit dans l'état que la diapositive
                    # explique (ses réglages et ses moments restants partent tout de suite)
                    if commande == "highlight":
                        continue
                # sans identifiant : la scène n'accepte que le sien, ou aucun (kit du tableau)
                await self._send_simulation_control("", commande, parametres)
        except asyncio.CancelledError:
            pass
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Cours] geste non envoyé : {ex}")

    async def _ouvrir_figure_de_l_etape(self) -> None:
        """La figure de l'étape du cours s'ouvre avant la réponse : le tuteur parle de ce qui est à l'écran."""
        ident = getattr(self, "_figure_etape", "") or ""
        self._figure_etape = ""
        ecran, self._ecran_etape = getattr(self, "_ecran_etape", None), None
        if self.session_mode != "libre" or getattr(self, "_tour_exam_context", False):
            return
        if not ident:
            if ecran:
                await self._ouvrir_l_ecran_de_la_diapo(ecran)
            return
        try:
            from app.services import enchainement_cours as _ecg
            self._scene_pilotee = _ecg.scene_pilotee(getattr(self, "_diapo", None))
            if await self._ouvrir_de_la_banque(ident):
                self._figure_etape_ouverte = ident
                _safe_log(f"[Cours] figure de l'étape ouverte : {ident}")
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Cours] figure de l'étape non ouverte : {ex}")

    async def _ouvrir_l_ecran_de_la_diapo(self, ecran: dict) -> None:
        """(09/12/2026) Une diapositive sans scène à la craie montre quand même ce dont le tuteur parle : la feuille
        du sujet, l'image, ou son texte au tableau — l'ancienne scène ne reste pas affichée."""
        try:
            if ecran.get("url"):
                await self.websocket.send_json({"type": "show_media", "media": {
                    "type": ecran.get("type") or "simulation", "url": ecran["url"], "caption": ecran.get("titre") or ""}})
                self._last_resource_surface = "media"
            elif ecran.get("lignes"):
                await self.websocket.send_json({"type": "hide_media"})
                await self.websocket.send_json({"type": "clear_whiteboard"})
                await self.websocket.send_json({"type": "whiteboard_board", "title": ecran.get("titre") or "",
                                                "lines": ecran["lignes"]})
                self._remember_mode("whiteboard")
            _safe_log(f"[Cours] écran de la diapositive sans scène ouvert : {str(ecran.get('url') or 'texte')[-70:]}")
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Cours] écran de la diapositive non ouvert : {ex}")

    def _sujet_recent(self) -> Optional[dict]:
        """La dernière notion travaillée il y a moins de deux heures (reprise après reconnexion) : notion expliquée,
        diapositive faite ou question jugée — la plus récente. (Prod, 08/12 : « ✅ J'ai compris » pendant le dipôle RC
        rouvrait les limites, dernière question jugée.)"""
        try:
            from datetime import datetime, timedelta, timezone
            from app.services import suivi_acquis
            vus = []
            for e in suivi_acquis.lire(str(self.student_id))[-80:]:
                deck = e.get("deck_id") or e.get("cours_id")
                if e.get("evenement") in ("libre_notion", "diapo_faite") and deck and e.get("competence"):
                    vus.append((e.get("quand") or "", str(deck), str(e["competence"])))
            for e in self._questions_repondues_lues()[-20:]:
                if e.get("deck_id") and e.get("competence_id"):
                    vus.append((e.get("quand") or "", str(e["deck_id"]), str(e["competence_id"])))
            vus = [(datetime.fromisoformat(q), d, c) for q, d, c in vus if q]
            if not vus:
                return None
            quand, deck, cid = max(vus, key=lambda x: x[0])
            if datetime.now(timezone.utc) - quand > timedelta(hours=2):
                return None
            return next((c for c in fiche_libre_mod.competences()
                         if c.get("deck_id") == deck and c.get("id") == cid), None)
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Préparation] sujet récent illisible : {ex}")
            return None

    def _questions_repondues_lues(self) -> list:
        if "_questions_repondues" not in self.__dict__:
            from app.services import questions_repondues
            try:
                self._questions_repondues = questions_repondues.lire(str(self.student_id))
            except Exception as ex:  # noqa: BLE001
                _safe_log(f"[Questions] mémoire illisible : {ex}")
                self._questions_repondues = []
        return self._questions_repondues

    def _fil_lu(self) -> list:
        """Les questions de l'élève, par durée (services/fil_des_seances.py) : lues une fois par séance, après avoir
        compacté celles de plus de trente jours."""
        if "_fil_questions" not in self.__dict__:
            self._fil_seance = str(time.time_ns())
            try:
                from app.services import fil_des_seances
                retirees = fil_des_seances.compacter(str(self.student_id))
                if retirees:
                    _safe_log(f"[Mémoire] {retirees} question(s) de plus de trente jours résumée(s) par mois et par cours")
                self._fil_questions = fil_des_seances.lire(str(self.student_id))
            except Exception as ex:  # noqa: BLE001
                _safe_log(f"[Mémoire] questions de l'élève illisibles : {ex}")
                self._fil_questions = []
        return self._fil_questions

    def _bloc_fil(self) -> str:
        try:
            from app.services import fil_des_seances
            evs = self._fil_lu()
            return fil_des_seances.bloc_prompt(evs, seance=self._fil_seance)
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Mémoire] bloc non construit : {ex}")
            return ""

    def _bloc_questions_repondues(self) -> str:
        from app.services import questions_repondues
        comp = getattr(self, "_competence_du_tour", None) or {}
        bloc = questions_repondues.bloc_prompt(
            self._questions_repondues_lues(), matiere=self._matiere_du_tour(getattr(self, "_dernier_texte_libre", "")),
            deck_id=str(comp.get("deck_id") or ""))
        reposee = getattr(self, "_question_reposee", None)
        if reposee:
            bloc += (f"\n⚠️ Au tour précédent, tu as reposé « {reposee['question'][:160]} », que l'élève avait DÉJÀ bien "
                     f"répondue (« {reposee['reponse'][:80]} »). S'il le signale ou répond pareil : reconnais-le, "
                     "félicite-le en une phrase, et passe à une question nouvelle ou à la suite.")
        if self.session_mode == "libre":
            fil = self._bloc_fil()                 # (11/12/2026) ses questions à lui, de cette séance aux mois passés
            if fil:
                bloc = f"{bloc}\n\n{fil}" if bloc else fil
        return bloc

    def _bloc_phrases_profs(self) -> str:
        """(07/12/2026) Quatre vraies phrases de nos profs de la matière, selon le moment (services/phrases_profs.py)."""
        try:
            from app.services import phrases_profs
            comp = getattr(self, "_competence_du_tour", None)
            matiere = fiche_libre_mod.cle_de_matiere(comp) if comp else phrases_profs.matiere_de_style(
                self._detect_subject_from_text(getattr(self, "_dernier_texte_libre", "") or "")
                or self.session_context.get("subject"))
            if not matiere:
                return ""
            # l'élève répond à une question du tuteur (pas au « شنو بغيتي نراجعو ؟ » du salut)
            moment = "reagir" if getattr(self.skill_prof, "question_en_attente", False) else "expliquer"
            vues = self.__dict__.setdefault("_phrases_profs_vues", set())
            choisies = phrases_profs.choisir(matiere, moment, vues)
            vues.update(p["texte"] for p in choisies)
            return phrases_profs.bloc(choisies, moment)
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Style] phrases des profs non données : {ex}")
            return ""

    def _verifier_question_reposee(self, texte_affiche: str) -> None:
        """La question que le tuteur vient de poser était-elle déjà réussie ? Repéré et noté pour le tour suivant."""
        from app.services import humanisation, questions_repondues
        questions = [p for p in re.split(r"(?<=[.!?؟])\s+", texte_affiche or "") if humanisation._est_question(p)]
        deja = questions_repondues.deja_reussie(questions[-1], self._questions_repondues_lues()) if questions else None
        self._question_reposee = deja
        if deja:
            _safe_log(f"[Questions] question déjà réussie reposée : « {deja['question'][:70]} »")

    def _noter_reponse_libre(self, evaluation: str, ai_response: str, texte_affiche: str, student_text: str) -> None:
        """Mode libre : la réponse jugée entre dans le suivi des acquis, avec la méthode qui l'a précédée. C'est
        ce qui apprend au tuteur, de séance en séance, avec quelle méthode CET élève comprend."""
        try:
            from app.services import banque, fiche_libre, suivi_acquis
            if getattr(self, "_tour_etape", None) == "retour_qcm":
                # (09/12/2026, profil « revient ») la séance a noté elle-même la réponse au QCM, sur la compétence de
                # la diapositive : ici, un QCM raté sur K1 était écrit faux sur K2, la notion d'avant
                self._question_libre = None
                return
            q = getattr(self, "_question_libre", None)
            comp_tour = getattr(self, "_competence_du_tour", None) or {}
            if q and getattr(self, "_sujet_change", False) and comp_tour.get("deck_id") != q["comp"].get("deck_id"):
                # 08/12/2026 (campagne, lot G) : l'élève est passé à un autre cours ; la question laissée en suspens
                # recevait la réponse suivante (« en anaphase » comptée juste pour les limites)
                _safe_log(f"[Acquis libre] question en suspens abandonnée ({q['comp'].get('deck_id')}) : sujet changé")
                self._question_libre = q = None
            if q and evaluation in ("correct", "partiel", "faux"):
                suivi_acquis.enregistrer(str(self.student_id), fiche_libre.evenement_libre(
                    q["comp"], q["visuel"], q["enonce"], student_text or "", evaluation == "correct",
                    q["tentative"], q["numero"]))
                _safe_log(f"[Acquis libre] {q['comp']['id']} : {evaluation} (essai {q['tentative']}, {q['visuel']})")
                _journal_de(self).reponse(q["comp"], evaluation == "correct")   # une question compte une fois
                if evaluation == "correct":
                    self.__dict__.setdefault("_cycles_reprise", {}).pop(f"{q['comp'].get('deck_id')}/{q['comp'].get('id')}", None)
                # 08/12/2026 (l'utilisateur) : une question n'est posée qu'UNE fois par séance ; jamais de second essai
                self._question_libre = q = None
            comp = getattr(self, "_competence_du_tour", None)
            # la phrase de fin de la séance (« نكملو ل… ؟ », l'énoncé du QCM) n'est pas une question en attente : la
            # réponse au QCM qui suivait était notée sur la notion du « نكملو » d'avant
            fin_de_seance = bool(getattr(self, "_tour_etape", None) and getattr(self, "_fin_du_tour", ""))
            if comp and self.skill_prof.question_en_attente and not q and not fin_de_seance:
                choix = banque.lire_choix(ai_response)
                it = (banque.retrouver(choix, self._items_de_la_banque(), getattr(self, "_banque_proposes", []))
                      if choix else None)
                if it:
                    # l'approche de la banque (croquis, animation, manipulable…) : la méthode par matière en dépend
                    visuel = it.get("methode") or fiche_libre.VISUEL_DU_TYPE.get(it["type"], "schema")
                else:
                    visuel = "tableau" if "<ui>" in (ai_response or "") else "aucun"
                phrases = [x for x in re.split(r"(?<=[.!?؟])\s+", texte_affiche or "") if x.strip()]
                if phrases:
                    self.__dict__.setdefault("_questions_posees", []).append(phrases[-1][:200])
                self._question_libre = {"comp": comp, "visuel": visuel, "tentative": 1,
                                        "enonce": phrases[-1] if phrases else "",
                                        "numero": f"{int(time.time())}"}
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Acquis libre] non noté : {e}")

    async def _figure_avant_exercice(self, requete: str) -> bool:
        """Mode libre : la figure de la notion d'un exercice du bac, montrée pendant le rappel qui le précède
        (croquis, schéma, animation ou modèle 3D ; pas une scène, qui serait déjà un exercice)."""
        try:
            from app.services import banque
            comp = getattr(self, "_competence_du_tour", None)
            matiere = (comp or {}).get("matiere") or banque.matiere_de(str(self._detect_subject_from_text(requete) or ""))
            texte = f"{requete} {(comp or {}).get('label', '')}".strip()
            choisis = [c for c in banque.candidats(texte, self._items_de_la_banque().values(), matiere=matiere,
                                                   deja_montres=getattr(self, "_banque_deja", []),
                                                   chapitre_vise=(comp or {}).get("deck_titre", ""),
                                                   competence=banque.cle_competence(comp))
                       if not str(c.get("id", "")).startswith(("scene:", "resource:"))]
            if not choisis:
                _safe_log(f"[Banque] aucune figure avant l'exercice « {requete[:60]} »")
                return False
            _safe_log(f"[Banque] figure avant l'exercice : {choisis[0]['id']}")
            return await self._ouvrir_de_la_banque(choisis[0]["id"])
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Banque] figure avant l'exercice impossible : {e}")
            return False

    async def _ouvrir_de_la_banque(self, ident: str) -> bool:
        """Ouvre EXACTEMENT l'élément choisi par le tuteur. Dit s'il est parti."""
        from app.services import banque
        it = banque.retrouver(ident, self._items_de_la_banque(), getattr(self, "_banque_proposes", []))
        if it:
            ident = it["id"]
        if not it:
            _safe_log(f"[Banque] identifiant inconnu : {ident!r}")
            return False
        comp = getattr(self, "_competence_du_tour", None)
        decks = {str(c).split("/")[0] for c in it.get("competences") or []}
        if (comp and decks and comp.get("deck_id") not in decks
                and it["id"] not in (getattr(self, "_banque_proposes", None) or [])):
            # 08/12/2026 (l'utilisateur, prod) : une figure d'un AUTRE cours, pas proposée ce tour (vue plus tôt dans la
            # séance, ou recopiée du profil), ne s'ouvre pas pendant le sujet en cours (les suites pendant le muscle)
            _safe_log(f"[Banque] refusé : {ident} ({', '.join(sorted(decks))}) hors du sujet en cours ({comp.get('deck_id')})")
            return False
        if getattr(self, "_profil_seulement", None) and not getattr(self, "_competence_du_tour", None):
            _safe_log(f"[Banque] refusé : {ident} — demande sans sujet, le profil ne fait que proposer")
            return False
        dite = getattr(self, "_matiere_dite", "")
        if dite and it.get("matiere") and it["matiere"] != dite:
            # 07/12/2026 (prod) : « هادي فـ la SVT… شوف هاد la simulation » ouvrait la scène des suites numériques.
            # La réponse nomme sa matière (phrase SITUER) : aucune figure d'une autre matière ne s'ouvre.
            _safe_log(f"[Banque] refusé : {ident} est de {it['matiere']}, la réponse parle de {dite}")
            return False
        o = it["ouvrir"]
        ok = False
        if "plan_matiere" in o:
            # 07/12/2026 : l'écran de la matière (le national, les cours cliquables), construit pour CET élève
            from app.services import plan_matiere
            p = plan_matiere.plan(str(self.student_id), o["plan_matiere"], o.get("partie") or "")
            if p["cours"]:
                await self.websocket.send_json(plan_matiere.pour_la_page(p))
                ok = True
        elif "schema_id" in o:
            await self.websocket.send_json({"type": "hide_media"})
            await self.websocket.send_json({"type": "clear_whiteboard"})
            await self.websocket.send_json({"type": "whiteboard_schema", "schema_id": o["schema_id"]})
            self._remember_mode("whiteboard")
            ok = True
        elif "preset_id" in o:
            definition = SCIENTIFIC_PRESETS.get(o["preset_id"]) or {}
            ok = await self._afficher_visuel_scientifique(
                normalize_scientific_visual({"engine": "preset", "presetId": o["preset_id"],
                                             "variant": definition.get("default_variant"), "autoplay": True}),
                it["titre"], o["preset_id"])
        elif "model_id" in o:
            ok = await self._afficher_visuel_scientifique(
                normalize_scientific_visual({"engine": "three", "model": o["model_id"], "title": it["titre"],
                                             "autoplay": True, "labels": True, "focus": "all"}),
                it["titre"], o["model_id"])
        elif "url" in o and o.get("media_type") == "image":
            await self.websocket.send_json({"type": "show_media", "media": {
                "type": "image", "url": o["url"], "caption": o.get("caption") or it["titre"]}})
            self._last_resource_surface = "media"
            ok = True
        elif "url" in o:
            # Une scène de cours, seule : `lecture=auto` la fait se dessiner sans le lecteur de cours.
            # (09/12/2026) pendant une étape du cours, la séance conduit la scène (démarrage, moments, réglages) au
            # rythme de ce que dit le tuteur : elle ne se dessine alors pas toute seule d'un coup.
            pilotee, self._scene_pilotee = getattr(self, "_scene_pilotee", False), False
            m_vue = re.search(r"[?&]vue=([^&#]+)", o["url"])
            self._vue_de_la_scene = m_vue.group(1) if m_vue else ""
            url = o["url"] if pilotee else o["url"] + ("&" if "?" in o["url"] else "?") + "lecture=auto"
            await self.websocket.send_json({"type": "show_media", "media": {
                "type": "simulation", "url": url, "caption": o.get("caption") or it["titre"]}})
            self._last_resource_surface = "media"
            ok = True
        elif "resource_id" in o:
            ressource = next((r for r in (self.lesson_resources or []) if r.get("id") == o["resource_id"]), None)
            if ressource:
                await self._display_resource(ressource)
                ok = True
        if ok:
            self._noter_visuel_affiche(ident)
            deja = getattr(self, "_banque_deja", [])
            deja.append(ident)
            self._banque_deja = deja[-30:]
            # la méthode de la dernière figure montrée : c'est elle que « compris / pas compris » juge (06/12/2026)
            self._dernier_visuel_libre = {"id": ident, "methode": it.get("methode") or it.get("type") or "",
                                          "comp": getattr(self, "_competence_du_tour", None)}
            _safe_log(f"[Banque] montré : {ident} ({it['type']}) — {it['titre'][:60]}")
        return ok

    async def _ouvrir_animation_de_la_question(self) -> bool:
        """« Aide au tableau » d'une question d'examen dont l'explication préparée nomme une scène
        (``animation.banque_id``) : la scène s'ouvre AVANT la réponse du tuteur, qui la pilote pendant qu'il parle ;
        le tableau ne vient qu'après (06/12/2026, demande de l'utilisateur : « la vraie scène en mouvement, le tableau
        seulement après »). Identifiant inconnu ou absent : rien ne change (figure la plus proche, sinon tableau).
        Le panneau d'examen se range ; « Retour à l'examen » le rouvre."""
        self._animation_examen = None
        if self.session_mode != "libre" or not getattr(self, "_tour_aide_question", False):
            return False
        try:
            from app.services import aide_question, banque
            prep = getattr(self, "_prep_question", None)
            ident = aide_question.banque_id_de(prep)
            if not ident:
                a_creer = ((prep or {}).get("animation") or {}).get("a_creer")
                if a_creer:
                    _safe_log(f"[Aide question] scène à créer (aucune dans la banque) : {a_creer[:120]}")
                return False
            it = banque.retrouver(ident, self._items_de_la_banque(), [])
            if not it:
                _safe_log(f"[Aide question] animation.banque_id inconnu, ignoré : {ident!r}")
                return False
            await self.websocket.send_json({"type": "hide_exercise"})
            if not await self._ouvrir_de_la_banque(it["id"]):
                return False
            self._animation_examen = it
            proposes = list(getattr(self, "_banque_proposes", []) or [])
            self._banque_proposes = [it["id"]] + [p for p in proposes if p != it["id"]]
            _safe_log(f"[Aide question] scène préparée ouverte avant la réponse : {it['id']}")
            return True
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Aide question] scène préparée non ouverte : {e}")
            return False

    def _competence_de_l_examen(self) -> Optional[dict]:
        """Pendant un tour venu du panneau d'examen : la compétence de LA question affichée ; None sinon.

        05/12/2026 (retour de l'utilisateur : « plusieurs questions donnent la même explication ») : avant, la clé du
        câblage était celle de l'exercice (index de question None), donc la même compétence pour toutes ses questions.
        Maintenant : l'explication préparée de la question si elle existe, sinon, parmi les compétences de
        l'exercice, celle qui colle à l'énoncé (services/aide_question.py)."""
        v = getattr(self, "current_exam_view", None)
        if not (getattr(self, "_tour_exam_context", False) and isinstance(v, dict) and v.get("exam_id")):
            return None
        try:
            from app.services import aide_question
            comp, prep = aide_question.competence_de_la_question(v)
            self._prep_question = prep
            if prep:
                _safe_log(f"[Aide question] explication préparée trouvée : {v.get('exam_id')} / "
                          f"{v.get('exercise_name') or v.get('part_name')} / {v.get('question_index')}")
            return comp
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Préparation] compétence de l'examen introuvable : {e}")
            return None

    def _demande_a_rapprocher(self) -> str:
        """La demande de l'élève ; venue du panneau d'examen, la question affichée s'y ajoute (05/12/2026 : « comment
        résoudre la question 1… la méthode », pour une question sur les ondes sonores, préparait les équations
        avec ln — les mots « résoudre » et « méthode »)."""
        from app.services import sujets_national
        # 07/12/2026 (prod) : « deux mille vingt-six » rapprochait le cours « dans les deux sens » ; l'année et la
        # session ne sont pas des notions (l'examen les lit ailleurs, sur la phrase entière).
        demande = sujets_national.sans_annee_session(self._derniere_demande())
        v = getattr(self, "current_exam_view", None)
        if getattr(self, "_tour_exam_context", False) and isinstance(v, dict):
            # 05/12/2026 : la question affichée SEULE (+ les notions de son explication préparée) ; le thème et le nom
            # de l'exercice faisaient rapprocher toutes ses questions de la même fiche et de la même figure.
            from app.services import aide_question
            question = aide_question.demande_de_la_question(v, getattr(self, "_prep_question", None))
            if question.strip():
                return f"{question} — {demande}"
        return demande

    @staticmethod
    def _figure_promise_sans_balise(reponse: str) -> bool:
        """La réponse annonce une figure (« شوف هاد la scène », « regarde le schéma ») sans rien qui l'affiche :
        ni <montrer>, ni tableau <ui>/<live>/<board>/<draw>, ni visuel scientifique."""
        from app.services import banque, libre_journal
        texte = reponse or ""
        if banque.lire_choix(texte):
            return False
        if re.search(r"<(?:ui|live|board|draw|scientific|schema|visual)\b", texte, re.IGNORECASE):
            return False
        return bool(libre_journal._ANNONCE.search(texte))

    def _derniere_demande(self) -> str:
        """La dernière phrase écrite par l'ÉLÈVE, seule.

        `_contexte_de_rapprochement` mélange volontairement la séance et six
        messages : c'est ce qu'il faut pour rapprocher un schéma. Mais pour
        décider qu'une demande appelle un TABLEAU et non un dessin, le
        mélange trompe — l'objectif « dresser le tableau d'avancement de la
        réaction » resterait dans le contexte toute la séance et enverrait au
        tableau chaque figure demandée ensuite.
        """
        for message in reversed(self.conversation_history or []):
            if isinstance(message, dict) and message.get("role") == "user":
                contenu = message.get("content")
                if isinstance(contenu, str) and contenu.strip():
                    return contenu
        return ""

    def _build_session_system_prompt(self, user_query: str = "", prof_ctx: dict = None) -> str:
        ctx = self.session_context
        if self.session_mode in ("libre", "explain"):
            # Build user_query from recent conversation for RAG lookup
            if not user_query:
                user_query = " ".join(
                    msg.get("content", "")
                    for msg in self.conversation_history[-4:]
                    if isinstance(msg, dict) and msg.get("role") == "user" and isinstance(msg.get("content"), str)
                ).strip()

            # ── Explain mode: enrich user_query with the exam question +
            #    correction content so keyword-driven prompt blocks (RAG,
            #    genetics rendering protocol, exam stats…) fire on the
            #    actual exam topic and not only on what the student typed.
            #    Without this, a SVT genetics exam question would NOT
            #    trigger GENETICS_BOARD_PROTOCOL because the student's
            #    follow-ups ("explique-moi", "pourquoi ?") don't contain
            #    any genetics keyword.
            if self.session_mode == "explain":
                try:
                    scenario_raw = ctx.get("scenario", "") or ""
                    if scenario_raw:
                        sdata = (json.loads(scenario_raw)
                                 if isinstance(scenario_raw, str)
                                 else dict(scenario_raw))
                        scenario_kw = " ".join(filter(None, [
                            sdata.get("subject", ""),
                            sdata.get("questionContent", ""),
                            sdata.get("correction", ""),
                        ]))[:1500]
                        if scenario_kw:
                            user_query = (user_query + " " + scenario_kw).strip()
                except Exception:
                    pass

            # Libre mode: use the multi-subject libre prompt (covers Math, Physics, Chemistry, SVT)
            base_prompt = llm_service.build_libre_prompt(
                language=self._prompt_language(),
                student_name=ctx.get("student_name", "l'étudiant"),
                proficiency=prof_ctx["proficiency"] if prof_ctx else ctx.get("proficiency", "intermédiaire"),
                user_query=user_query,
                allowed_subjects=self.allowed_subject_names,
                briefing=self.briefing,
                scenario=self.scenario,
            )

            # ── EXPLAIN MODE: persist exam-question scenario (official correction
            #    + student answer + evaluator feedback) in the SYSTEM prompt for
            #    EVERY turn, not just the opening. Without this, follow-up
            #    questions (the most common case) lose the correction context
            #    and the LLM falls back to its general/university-level knowledge
            #    instead of grounding feedback on the official correction.
            if self.session_mode == "explain":
                scenario_block = self._build_explain_scenario_block()
                if scenario_block:
                    base_prompt = scenario_block + "\n\n" + base_prompt
            # (04/12/2026) Mode libre : la banque propose, le tuteur choisit (services/banque.py).
            # Son bloc va à la FIN, et la consigne d'étape du routeur (« n'affiche aucun nouvel écran », « tableau
            # ordinaire ») n'entre plus en libre : l'ordre du tour de la séance particulière la remplace, et elle
            # contredisait la banque.
            if self.session_mode == "libre":
                # (04/12/2026) La préparation du tour (demande, compétence, cours, cadre, méthode qui marche), puis
                # la banque : les deux en dernier, juste avant que le modèle écrive.
                preparation = self._bloc_preparation()
                # 07/12/2026 : première moitié du journal (la demande), la banque y ajoute ses figures plus bas
                libre_journal.retenir_offre_banque(str(self.student_id), self._derniere_demande())
                # 07/12/2026 : le tour de changement de matière n'explique rien (le plan s'ouvre au tableau) : ni banque
                # de figures ni d'exercices, et son propre rappel final à la place de « figure, idée, question »
                plan_du_tour = getattr(self, "_plan_a_envoyer", None)
                autres = () if plan_du_tour else (self._bloc_banque(), self._bloc_banque_exercices(), self._bloc_memoire(),
                                                  self._bloc_questions_repondues(), self._bloc_phrases_profs())
                for bloc in (preparation, *autres):
                    if bloc:
                        base_prompt = base_prompt + "\n\n" + bloc
                # (08/12/2026) le cours particulier a sa consigne courte : la préparation du tour et les phrases des profs
                self._prompt_court = ("\n\n".join(b for b in (preparation, autres[-1] if autres else "") if b)
                                      if getattr(self, "_tour_etape", None) and not plan_du_tour else "")
                from app.services.fiche_libre import RAPPEL_FINAL
                from app.services.reponse_tableau import CONSIGNE as CONSIGNE_REPONSE
                from app.services.plan_matiere import RAPPEL_FINAL as RAPPEL_PLAN
                tour_etape = getattr(self, "_tour_etape", None)
                if tour_etape and not plan_du_tour:
                    from app.services.enchainement_cours import rappel_final
                    RAPPEL_FINAL = rappel_final(tour_etape) or RAPPEL_FINAL
                base_prompt = base_prompt + "\n\n" + (RAPPEL_PLAN if plan_du_tour
                                                      else CONSIGNE_REPONSE + "\n\n" + RAPPEL_FINAL)
            else:
                bloc_schema = self._bloc_schema_disponible()
                if bloc_schema:
                    base_prompt = bloc_schema + "\n\n" + base_prompt
                bloc_etape = self._bloc_routeur()
                if bloc_etape:
                    base_prompt = bloc_etape + "\n\n" + base_prompt
            bloc_acquis = self._bloc_acquis()
            if bloc_acquis:
                base_prompt = bloc_acquis + "\n\n" + base_prompt
            return base_prompt
        prompt = llm_service.build_system_prompt(
            subject=ctx.get("subject", "Physique"),
            language=self._prompt_language(),
            chapter_title=ctx.get("chapter_title", ""),
            lesson_title=ctx.get("lesson_title", ""),
            objective=ctx.get("objective", ""),
            scenario_context=ctx.get("scenario", ""),
            student_name=ctx.get("student_name", "l'étudiant"),
            proficiency=prof_ctx["proficiency"] if prof_ctx else ctx.get("proficiency", "intermédiaire"),
            struggles=prof_ctx["struggles"] if prof_ctx else ctx.get("struggles", "aucune identifiée"),
            mastered=prof_ctx["mastered"] if prof_ctx else ctx.get("mastered", "aucun"),
            teaching_mode=ctx.get("teaching_mode", "Socratique"),
            user_query=user_query,  # Pass user_query for RAG context
            briefing=self.briefing,
            scenario=self.scenario,
        )
        bloc_schema = self._bloc_schema_disponible()
        if bloc_schema:
            prompt = f"{bloc_schema}\n\n{prompt}"
        bloc_etape = self._bloc_routeur()
        prompt = f"{bloc_etape}\n\n{prompt}" if bloc_etape else prompt
        bloc_acquis = self._bloc_acquis()
        return f"{bloc_acquis}\n\n{prompt}" if bloc_acquis else prompt

    def _bloc_acquis(self) -> str:
        """Les lacunes de l'élève, par compétence, et la méthode qui marche avec lui (skill `suivi-des-acquis`).

        Mode libre : le tuteur s'appuie sur ce qui est acquis, reprend ce qui ne l'est pas avec une autre
        méthode que celle qui a échoué, et ne tient une notion pour reconquise qu'après une nouvelle réussite.
        Jamais bloquant : sans fichier de suivi, rien n'est ajouté.
        """
        try:
            from app.services import profil_eleve, suivi_acquis
            # 21/11/2026 : le profil complet d'abord (lectures, temps, compétences, ce que l'élève doit faire)
            try:
                profil = profil_eleve.bloc_prompt(
                    profil_eleve.profil(str(self.student_id)),
                    cours_en_cours=str((getattr(self, "_competence_du_tour", None) or {}).get("deck_id") or ""))
            except Exception as e:  # noqa: BLE001
                _safe_log(f"[Profil] non construit : {e}")
                profil = ""
            evenements = [e for e in suivi_acquis.lire(str(self.student_id)) if e.get("deck_id")]
            if not evenements:
                return profil
            par_cours: dict = {}
            for e in evenements:
                par_cours.setdefault(e.get("deck_id") or "", []).append(e)
            blocs = [profil] if profil else []
            en_cours = str((getattr(self, "_competence_du_tour", None) or {}).get("deck_id") or "")
            for deck_id, evs in par_cours.items():
                if en_cours and deck_id != en_cours:
                    continue    # 08/12/2026 : « pose une question dessus dès que l'occasion vient » sur les suites, en SVT

                deck = suivi_acquis.charger_deck(deck_id) or {}
                bloc = suivi_acquis.bloc_prompt(suivi_acquis.bilan(evs, deck), deck.get("title", ""))
                if bloc:
                    blocs.append(bloc)
            return "\n\n".join(blocs)[:5500]
        except Exception as e:  # noqa: BLE001
            _safe_log(f"[Acquis] bloc non construit : {e}")
            return ""

    async def handle_connection(self):
        """Main WebSocket handler loop."""
        await manager.connect(self.student_id, self.websocket)
        # (07/12/2026) identifiant anonyme de la séance pour la voix (X-Eleve, /taire) ; les tâches lancées
        # ensuite le reçoivent avec leur contexte
        try:
            import uuid as _uuid
            from app.services.kaggle_tts import ELEVE_VOIX
            ELEVE_VOIX.set(_uuid.uuid4().hex[:12])
        except Exception:  # noqa: BLE001
            pass

        try:
            # Send ready signal
            await self.websocket.send_json({
                "type": "connected",
                "message": "AI Tutor connected and ready"
            })

            while True:
                data = await self.websocket.receive()

                if "text" in data:
                    await self._handle_text_message(data["text"])
                elif "bytes" in data:
                    await self._handle_audio_message(data["bytes"])

        except WebSocketDisconnect:
            manager.disconnect(self.student_id)
        except RuntimeError:
            manager.disconnect(self.student_id)
        except Exception as e:
            try:
                await self.websocket.send_json({
                    "type": "error",
                    "message": f"An error occurred: {str(e)}"
                })
            except Exception:
                pass
            manager.disconnect(self.student_id)

    async def _handle_text_message(self, raw_text: str):
        """Handle text-based messages (commands, text input)."""
        try:
            message = json.loads(raw_text)
        except json.JSONDecodeError:
            message = {"type": "text_input", "text": raw_text}

        msg_type = message.get("type", "text_input")

        if msg_type == "init_session":
            # Le GPU Kaggle met une à deux minutes à s'allumer : on le réveille
            # dès l'ouverture, pour que la voix du prof soit prête au 1er mot.
            from app.services.kaggle_tts import pilote
            # (16/12/2026, l'utilisateur : « tester sans voix ») séance de test muette : aucune voix produite, la carte
            # louée n'est pas réveillée
            self._sans_voix = bool(message.get("sans_voix"))
            if not self._sans_voix:
                pilote.besoin_de_voix("ouverture de séance")
            await self._init_session(message)
        elif msg_type == "text_input":
            self._derniere_entree_eleve = time.time()
            self._t_entree, self._premier_son_note = time.time(), False
            # Phrase que la page a déjà fait dire au professeur, tout de suite,
            # pendant que cette réponse se prépare (services/reactionVoice.ts).
            self._reaction_dite = str(message.get("reaction_dite") or "")[:120]
            # 07/12/2026 : un clic dans le plan de la matière envoie la compétence choisie (« deck_id:comp_id »)
            self._competence_forcee = str(message.get("competence") or "")[:200]
            from app.services.kaggle_tts import pilote
            if not getattr(self, "_sans_voix", False):
                pilote.eleve_actif()
            student_text = message.get("text", "")
            # (09/12/2026, l'utilisateur) un texte envoyé pendant que le prof parle : sa voix s'arrête, côté serveur aussi
            # (la synthèse de l'ancienne réponse n'envoie plus rien)
            self._coupure_voix = getattr(self, "_coupure_voix", 0) + 1
            exam_context = message.get("exam_context", False)
            exam_question_number = message.get("exam_question_number")
            exam_total_questions = message.get("exam_total_questions")
            # When student submits an answer for verification from the exam panel,
            # the frontend sets suppress_whiteboard=True so the correction stays
            # in the chat/panel instead of opening the whiteboard.
            suppress_whiteboard_flag = bool(message.get("suppress_whiteboard", False))
            course_player_question = bool(message.get("course_player_question", False))
            student_image = message.get("student_image")
            # (07/12/2026, point 2 de l'audit) Un message vide n'est plus envoyé à l'IA ; un message trop long (client
            # qui ne borne pas) est coupé ET le tuteur le dit à l'élève.
            if not isinstance(student_text, str):
                student_text = str(student_text or "")
            if not student_text.strip() and not student_image:
                _safe_log("[Tour] message vide ignoré")
                return
            self._message_coupe = len(student_text) > MAX_MESSAGE_ELEVE
            if self._message_coupe:
                student_text = student_text[:MAX_MESSAGE_ELEVE].rsplit(" ", 1)[0]
            # 07/12/2026 : en mode libre, hors examen, l'image est la PHOTO d'un exercice (📷 de la barre du bas).
            self._photo_ce_tour = bool(student_image)
            if student_image and self.session_mode == "libre" and not exam_context:
                student_text = await self._photo_libre(student_text, student_image)
                if student_text is None:
                    return
                student_image = None
            # If a drawing/photo was attached, run it through the vision service
            # so the LLM can "see" and correct what the student drew.
            if student_image:
                try:
                    from app.services.vision_service import analyze_student_image
                    q_content = message.get("question_content", "") or student_text[:300]
                    q_correction = message.get("question_correction", "")
                    subject = message.get("subject", "") or self.session_context.get("subject", "")
                    await self.websocket.send_json({"type": "processing", "stage": "vision"})
                    _safe_log(f"[Vision] Analyzing student drawing (subject={subject}, q_len={len(q_content)})")
                    vision_result = await analyze_student_image(
                        image_base64=student_image,
                        question_content=q_content,
                        correction_content=q_correction,
                        question_type="open",
                        subject=subject,
                    )
                    extracted = (vision_result or {}).get("extracted_text", "").strip()
                    diagram = (vision_result or {}).get("diagram_description", "").strip()
                    vision_error = (vision_result or {}).get("error")
                    if vision_error:
                        _safe_log(f"[Vision] Error: {vision_error}")
                        student_text += f"\n\n[Note: analyse du dessin partielle - {vision_error}]"
                    else:
                        vision_block = []
                        if extracted:
                            vision_block.append(f"Texte manuscrit extrait du dessin:\n{extracted}")
                        if diagram:
                            vision_block.append(f"Description du schéma/courbe dessinée:\n{diagram}")
                        if vision_block:
                            student_text += "\n\n=== CONTENU DU DESSIN DE L'ÉLÈVE ===\n" + "\n\n".join(vision_block)
                            _safe_log(f"[Vision] Extracted {len(extracted)} chars text + {len(diagram)} chars diagram")
                except Exception as e:
                    _safe_log(f"[Vision] Unexpected error analyzing drawing: {type(e).__name__}: {e}")
            # 05/12/2026 : « Aide au tableau » envoie la question affichée avec le clic (index, énoncé, questions
            # précédentes) : l'aide porte sur ELLE, même si `set_exam_panel_view` n'est pas encore arrivé.
            self._aide_demandee = message.get("exam_help")
            q_affichee = message.get("exam_question")
            if exam_context and isinstance(q_affichee, dict) and q_affichee.get("exam_id"):
                vue = dict(self.current_exam_view) if isinstance(self.current_exam_view, dict) else {}
                if vue.get("exam_id") and vue.get("exam_id") != q_affichee.get("exam_id"):
                    vue = {}
                vue.update({k: v for k, v in q_affichee.items() if v is not None})
                self.current_exam_view = vue
            await self._process_student_input(
                student_text,
                exam_context=exam_context,
                force_suppress_whiteboard=suppress_whiteboard_flag,
                exam_question_number=exam_question_number,
                exam_total_questions=exam_total_questions,
                course_player_question=course_player_question,
            )
        elif msg_type == "fin_seance":
            await self._fin_de_seance()
        elif msg_type == "exam_answer":
            await self._handle_exam_answer(message)
        elif msg_type == "set_exam_panel_view":
            # Frontend tells us which exam/exercise/question is currently visible
            # in the exam panel. We store it so any subsequent free-form message
            # (voice, "Aide au tableau", etc.) is grounded in the real metadata
            # and the LLM cannot hallucinate the year/session/exercise.
            view = message.get("view") or {}
            if isinstance(view, dict) and view:
                self.current_exam_view = view
                self._memoire().vue(view)
                _safe_log(
                    f"[Exam View] Updated: {view.get('subject','?')} {view.get('year','?')} "
                    f"{view.get('session','?')} | {view.get('exercise_name','?')} | "
                    f"Q{view.get('question_number','?')}/{view.get('question_total','?')}"
                )
        elif msg_type == "clear_exam_panel_view":
            if self.current_exam_view is not None:
                _safe_log("[Exam View] Cleared (panel closed)")
            self.current_exam_view = None
        elif msg_type == "simulation_manifest":
            await self._handle_simulation_manifest(message)
        elif msg_type == "simulation_update":
            await self._handle_simulation_update(message)
        elif msg_type == "change_phase":
            # Le navigateur PROPOSE, il n'impose pas : une phase inconnue est
            # refusée et l'état ne bouge pas. On ne répond que si quelque
            # chose a réellement changé, sinon le client se croit d'accord
            # avec un serveur qui ne l'a pas suivi.
            demandee = message.get("phase", "")
            if self._phase.definir(demandee):
                await self.websocket.send_json({
                    "type": "phase_changed",
                    "phase": self.current_phase
                })
            else:
                _safe_log(f"[Phase] change_phase refusé: {demandee!r}")
        elif msg_type == "set_mode":
            # Jarvis obéit aussi. L'élève passe toujours devant le tuteur —
            # y compris pour quitter un examen, que le tuteur ne peut pas
            # interrompre lui-même. Sans cette porte, un modèle qui choisit
            # mal enferme l'élève, et un lycéen ferme l'application.
            demande = message.get("mode", "")
            precedent = self._mode.courant
            nouveau = self._mode.demander(demande, par="eleve")
            if nouveau:
                self._adopter_mode(nouveau)
                await self.websocket.send_json({
                    "type": "mode_changed",
                    "mode": nouveau,
                    "previous": precedent,
                    "reason": "",
                    "phase": self.current_phase,
                })
            else:
                _safe_log(f"[Mode] set_mode refusé: {demande!r}")
        elif msg_type == "set_language":
            # (07/12/2026, point 6) seules les trois langues de la page ; une valeur inconnue ne change rien
            langue = message.get("language")
            if langue in ("fr", "ar", "mixed"):
                self.language = langue
        elif msg_type == "interrompre":
            # (04/12/2026) L'élève a cliqué le micro : comme en cours particulier, le prof se tait.
            self._coupure_voix = getattr(self, "_coupure_voix", 0) + 1
            _safe_log("[TTS] L'élève prend la parole : voix du prof coupée")
            # (08/12/2026) De quoi reprendre la voix si la prise n'était qu'une voix de la pièce (_reprendre_la_voix)
            self._interruption = {"t": time.time(), "parlait": bool(message.get("parlait")),
                                  "phrase": str(message.get("phrase") or "")[:400],
                                  "t_llm": getattr(self, "_t_llm", 0.0)}
            # (07/12/2026) … et la carte aussi : la suite de sa réponse n'est plus calculée, la phrase de l'élève
            # passe tout de suite dans MoulSot.
            try:
                from app.services.kaggle_tts import ELEVE_VOIX, taire
                asyncio.get_running_loop().create_task(taire(ELEVE_VOIX.get()))
            except Exception as e:  # noqa: BLE001
                _safe_log(f"[TTS] /taire non lancé : {e}")
            # (07/12/2026) Il parle : sa phrase va passer par MoulSot puis appeler la voix. Si la voix Modal dort,
            # on la réveille MAINTENANT (~7 s) plutôt qu'à la fin de sa phrase. Rien de plus : pas de veille gardée.
            try:
                from app.services.kaggle_tts import pilote
                if not getattr(self, "_sans_voix", False):
                    pilote.eleve_actif()
            except Exception as e:  # noqa: BLE001
                _safe_log(f"[TTS] réveil de la voix impossible : {e}")

    async def _handle_exam_answer(self, message: dict):
        """Handle structured exam answer from the exam panel for proficiency tracking."""
        try:
            from app.services.student_proficiency_service import proficiency_service

            answer_data = message.get("answer", {})
            subject = answer_data.get("subject", self.session_context.get("subject", ""))
            topic = answer_data.get("topic", "")
            question_content = answer_data.get("question_content", "")
            student_answer = answer_data.get("student_answer", "")
            correct_answer = answer_data.get("correct_answer", "")
            question_type = answer_data.get("question_type", "open")
            max_points = float(answer_data.get("max_points", 1))
            exam_id = answer_data.get("exam_id", "")
            exercise_name = answer_data.get("exercise_name", "")
            part_name = answer_data.get("part_name", "")
            year = answer_data.get("year", "")

            # Auto-evaluate for deterministic types (QCM, vrai/faux)
            is_correct, score = proficiency_service.evaluate_answer(
                question_type=question_type,
                student_answer=student_answer,
                correct_answer=correct_answer,
                max_points=max_points,
            )

            # For open/schema questions, use LLM-provided evaluation if available
            if question_type in ("open", "schema") and "is_correct" in answer_data:
                is_correct = answer_data["is_correct"]
                score = float(answer_data.get("score", max_points if is_correct else 0))

            await proficiency_service.record_answer(
                student_id=self.student_id,
                subject=subject,
                topic=topic,
                question_content=question_content,
                student_answer=student_answer,
                correct_answer=correct_answer,
                is_correct=is_correct,
                question_type=question_type,
                score=score,
                max_score=max_points,
                source="exam",
                exam_id=exam_id,
                exercise_name=exercise_name,
                part_name=part_name,
                year=year,
            )

            # Send confirmation back to frontend
            await self.websocket.send_json({
                "type": "answer_recorded",
                "is_correct": is_correct,
                "score": score,
                "max_score": max_points,
            })

            _safe_log(f"[ExamAnswer] Recorded: subject={subject} topic={topic} "
                      f"type={question_type} correct={is_correct} score={score}/{max_points}")
            if self.session_mode == "libre":
                self._noter_question_examen("correct" if is_correct else "faux")

            # Une réponse du panneau est une preuve PLUS SÛRE que celle
            # devinée dans le chat : le QCM et le vrai/faux sont évalués
            # mécaniquement. Elle compte donc pour la progression au même
            # titre — en examen, la progression n'agit pas de toute façon.
            await self._enregistrer_preuve(bool(is_correct))
        except Exception as e:
            _safe_log(f"[ExamAnswer] Error: {e}")

    async def _detect_and_record_chat_answer(
        self, student_text: str, ai_response: str, prof_ctx: dict = None
    ):
        """
        Detect when a student answers a question during libre/coaching chat
        and record it in the proficiency agent. Runs as background task.

        Detection logic:
        1. Look back at the previous AI message — did it ask a question?
        2. Does the current AI response contain evaluation keywords (correct/incorrect)?
        3. If both true → extract subject/topic from context and record.
        """
        try:
            # Skip very short exchanges or non-answer patterns
            if len(student_text.strip()) < 3 or len(ai_response) < 20:
                return

            # Check if previous AI message contained a question
            prev_ai = None
            for msg in reversed(self.conversation_history[:-1]):
                if isinstance(msg, dict) and msg.get("role") == "assistant":
                    prev_ai = msg.get("content", "")
                    break
            if not prev_ai or "?" not in prev_ai:
                return  # AI didn't ask a question → not an exercise

            ai_lower = ai_response.lower()

            # Detect evaluation patterns in AI response — use STRICT multi-word patterns
            # to avoid false positives (e.g. "correct" alone can appear in explanations)
            correct_patterns = [
                "c'est correct", "bonne réponse", "réponse correcte",
                "c'est juste", "bien joué", "c'est exact",
                "bravo !", "bravo!", "bravo,", "exactement !",
                "très bien !", "excellente réponse", "tu as raison",
            ]
            incorrect_patterns = [
                "ce n'est pas correct", "réponse incorrecte", "pas tout à fait",
                "la bonne réponse est", "la réponse correcte est",
                "pas exactement", "ce n'est pas la bonne",
                "malheureusement", "pas correct", "tu as fait une erreur",
                "la réponse attendue", "il fallait répondre",
            ]

            is_correct = any(p in ai_lower for p in correct_patterns)
            is_wrong = any(p in ai_lower for p in incorrect_patterns)

            if not is_correct and not is_wrong:
                return  # AI didn't evaluate → not an exercise exchange

            # Additional guard: response must be short-ish (evaluation, not lecture)
            # A 2000+ char response is likely a lesson, not an evaluation
            if len(ai_response) > 2000 and not is_wrong:
                return

            # Determine subject from session context
            ctx = self.session_context
            subject = ctx.get("subject", "")
            if not subject and self.session_mode in ("libre", "explain"):
                subject = self._detect_subject(student_text + " " + prev_ai)
            topic = ctx.get("chapter_title", ctx.get("lesson_title", ""))

            from app.services.student_proficiency_service import proficiency_service
            await proficiency_service.record_answer(
                student_id=self.student_id,
                subject=subject or "Général",
                topic=topic or "Conversation",
                question_content=prev_ai[:300] if prev_ai else "",
                student_answer=student_text[:300],
                correct_answer="",  # Not always available in chat
                is_correct=is_correct and not is_wrong,
                question_type="open",
                score=1.0 if (is_correct and not is_wrong) else 0.0,
                max_score=1.0,
                # La tactique employée voyage avec la réponse : c'est ce qui
                # permet au bandit de se reconstruire à la séance suivante,
                # sans nouvelle table (`source` est du texte libre).
                source=marquer_source(
                    "chat_" + self.session_mode,
                    getattr(self, "_tactique_en_cours", None),
                ),
            )
            _safe_log(f"[ChatDetect] Recorded chat answer: subject={subject} "
                      f"correct={is_correct and not is_wrong} mode={self.session_mode}")

            # La même preuve nourrit la progression : c'est elle qui décide
            # si la séance doit changer d'étape.
            await self._enregistrer_preuve(is_correct and not is_wrong)

            # ── AUTO-ADVANCE PROGRESS BAR ──
            # In coaching mode, advance objective after correct answers
            if (is_correct and not is_wrong and
                self.session_mode == "coaching" and
                hasattr(self, 'lesson_objectives') and self.lesson_objectives):

                if not hasattr(self, '_completed_objective_indices'):
                    self._completed_objective_indices = set()

                objective_index = next(
                    (i for i in range(len(self.lesson_objectives))
                     if i not in self._completed_objective_indices),
                    None,
                )
                if objective_index is None:
                    return

                if not hasattr(self, '_objective_evidence'):
                    self._objective_evidence = {}
                evidence = self._objective_evidence.setdefault(
                    objective_index,
                    {"correct_answers": 0, "has_reasoning": False},
                )
                evidence["correct_answers"] += 1

                reasoning_markers = [
                    "analyse", "analy", "interpr", "explique", "justifie",
                    "compare", "déduis", "deduis", "calcule", "calcul",
                    "document", "courbe", "résultat", "resultat", "bilan",
                    "rendement", "hypothèse", "hypothese", "protocole",
                ]
                previous_question = prev_ai.lower()
                if any(marker in previous_question for marker in reasoning_markers):
                    evidence["has_reasoning"] = True

                await self.websocket.send_json({
                    "type": "objective_evidence_updated",
                    "objective_index": objective_index,
                    "correct_answers": evidence["correct_answers"],
                    "has_reasoning": evidence["has_reasoning"],
                    "required_correct_answers": 2,
                })

                # Mastery gate: two correct answers, including one reasoning/data task.
                if evidence["correct_answers"] >= 2 and evidence["has_reasoning"]:
                    await self._advance_next_objective()
        except Exception as e:
            _safe_log(f"[ChatDetect] Error: {e}")

    async def _advance_next_objective(self):
        """Mark the next uncompleted objective as done, save to DB, notify frontend."""
        try:
            if not hasattr(self, '_completed_objective_indices'):
                self._completed_objective_indices = set()
            if not hasattr(self, 'lesson_objectives') or not self.lesson_objectives:
                return
            
            # Find the next uncompleted objective
            next_idx = None
            for i in range(len(self.lesson_objectives)):
                if i not in self._completed_objective_indices:
                    next_idx = i
                    break
            
            if next_idx is None:
                # All objectives already done — nothing to do
                return
            
            self._completed_objective_indices.add(next_idx)
            total_objectives = len(self.lesson_objectives)
            is_lesson_complete = len(self._completed_objective_indices) >= total_objectives
            
            # Save to database
            lesson_id = getattr(self, 'current_lesson_id', None)
            try:
                if lesson_id:
                    await session_progress_service.mark_objective_completed(
                        student_id=self.student_id,
                        lesson_id=lesson_id,
                        objective_index=next_idx,
                        objective_text=self.lesson_objectives[next_idx],
                        key_points=[self.lesson_objectives[next_idx]],
                    )
                    _safe_log(f"[Progress] Saved objective {next_idx} to DB (lesson_id={lesson_id[:8]}..), complete={is_lesson_complete}")
                else:
                    _safe_log(f"[Progress][WARN] No current_lesson_id - progress NOT saved!")
            except Exception as e:
                _safe_log(f"[Progress] Error saving objective {next_idx}: {e}")
            
            # Notify frontend
            await self.websocket.send_json({
                "type": "objective_completed",
                "objective_index": next_idx,
                "objective": self.lesson_objectives[next_idx],
            })
            _safe_log(f"[Progress] Advanced objective {next_idx} ({len(self._completed_objective_indices)}/{total_objectives})")

            next_objective_index = next(
                (i for i in range(total_objectives)
                 if i not in self._completed_objective_indices),
                None,
            )
            if next_objective_index is not None:
                self.session_context["objective"] = self.lesson_objectives[next_objective_index]
                await self.websocket.send_json({
                    "type": "objective_changed",
                    "objective_index": next_objective_index,
                    "objective": self.lesson_objectives[next_objective_index],
                })

            completion_ratio = len(self._completed_objective_indices) / max(total_objectives, 1)
            visee = PhaseLesson.pour_avancement(completion_ratio, is_lesson_complete)
            # `viser` refuse tout recul et toute phase inconnue. Il ne peut
            # plus lever : c'est exactement ce qui interrompait cette méthode
            # avant sa fin, empêchant la détection de fin de leçon juste
            # en dessous.
            if self._phase.viser(visee):
                await self.websocket.send_json({
                    "type": "phase_changed",
                    "phase": self.current_phase,
                    "auto": True,
                })
            
            # Lesson completion
            if is_lesson_complete:
                self._lesson_completed = True
                await self.websocket.send_json({
                    "type": "lesson_completed",
                    "lesson_id": lesson_id,
                    "objectives_total": total_objectives,
                    "message": "Félicitations ! Tu as complété tous les objectifs de cette leçon."
                })
                _safe_log(f"[Progress] 🎉 LESSON COMPLETED: {lesson_id[:8] if lesson_id else '?'}..")
                
                # ── PROPAGATE TO CALENDAR & GLOBAL PROGRESS ──
                # Find matching study_plan_session (chapter-level) and mark it completed.
                if lesson_id:
                    try:
                        from app.supabase_client import get_supabase_admin
                        from app.services.study_plan_service import study_plan_service
                        sb = get_supabase_admin()
                        # Get chapter_id for this lesson
                        lesson_row = sb.table("lessons").select("chapter_id").eq("id", lesson_id).execute()
                        if lesson_row.data:
                            chapter_id = lesson_row.data[0].get("chapter_id")
                            if chapter_id:
                                chapter_complete = await session_progress_service.is_chapter_completed(
                                    student_id=self.student_id,
                                    chapter_id=chapter_id,
                                )
                                if not chapter_complete:
                                    _safe_log(
                                        "[Progress] Lesson complete; study-plan chapter remains pending "
                                        "until all chapter lessons are validated"
                                    )
                                    sps_result = None
                                else:
                                    # Find earliest pending study-plan session for this chapter.
                                    sps_result = sb.table("study_plan_sessions").select("id, plan_id, status").eq(
                                        "chapter_id", chapter_id
                                    ).neq("status", "completed").order("scheduled_date").limit(1).execute()
                                
                                # Must also check it belongs to this student via the plan
                                if sps_result and sps_result.data:
                                    sps = sps_result.data[0]
                                    plan_row = sb.table("study_plans").select("student_id").eq(
                                        "id", sps["plan_id"]
                                    ).execute()
                                    if plan_row.data and plan_row.data[0]["student_id"] == self.student_id:
                                        await study_plan_service.mark_session_completed(
                                            session_id=sps["id"],
                                            student_id=self.student_id,
                                        )
                                        _safe_log(f"[Progress] ✅ Marked study_plan_session {sps['id'][:8]}.. as completed (chapter={chapter_id[:8]}..)")
                                    else:
                                        _safe_log(f"[Progress] Plan session found but belongs to different student")
                                else:
                                    _safe_log(f"[Progress] No pending study_plan_session found for chapter {chapter_id[:8]}..")
                    except Exception as prop_err:
                        _safe_log(f"[Progress] Error propagating completion to calendar: {prop_err}")
        except Exception as e:
            _safe_log(f"[Progress] _advance_next_objective error: {e}")

    def _detect_subject(self, text: str) -> str:
        """Detect subject from text content using keyword matching."""
        text_lower = text.lower()
        subject_keywords = {
            "Mathématiques": ["math", "fonction", "dérivée", "intégral", "suite", "complexe",
                              "probabilit", "limite", "logarithm", "exponentiel", "géométrie"],
            "Physique": ["physique", "onde", "newton", "force", "énergie", "mécanique",
                         "électri", "magnéti", "optique", "noyau", "radioactiv"],
            "Chimie": ["chimie", "réaction", "acide", "base", "pH", "oxydation",
                       "ester", "pile", "électrolyse", "cinétique", "mole"],
            "SVT": ["svt", "biologie", "cellule", "ADN", "génétique", "enzyme",
                    "mitose", "immunolog", "glycolyse", "respiration cellulaire",
                    "fermentation", "géologie", "plaque", "subduction"],
            "Anglais": ["anglais", "english", "reading comprehension", "writing",
                        "grammar", "passive voice", "reported speech", "conditional",
                        "phrasal verb", "vocabulary", "essay", "paragraph",
                        "brain drain", "sustainable development"],
            "Philosophie": ["philosophie", "philosophique", "فلسفة", "مجزوءة",
                            "dissertation", "problématique", "الوضع البشري",
                            "الشخص", "الغير", "الحقيقة", "النظرية والتجربة",
                            "الدولة", "الحق والعدالة", "الواجب", "الحرية",
                            "kant", "descartes", "spinoza", "sartre", "nietzsche"],
        }
        scores = {}
        for subj, keywords in subject_keywords.items():
            scores[subj] = sum(1 for kw in keywords if kw.lower() in text_lower)
        best = max(scores, key=scores.get)
        return best if scores[best] > 0 else ""

    async def _handle_audio_message(self, audio_bytes: bytes):
        """Handle audio input: STT -> process -> TTS."""
        _safe_log(f"[STT] Received audio ({len(audio_bytes)} bytes, lang={self.language})")
        self._coupure_voix = getattr(self, "_coupure_voix", 0) + 1     # il a parlé : l'ancienne voix n'envoie plus rien
        # (07/12/2026) Chronomètre de l'appel : de la phrase reçue au premier son du prof (log [Appel]).
        self._t_entree, self._premier_son_note = time.time(), False
        # Notify frontend that processing started
        await self.websocket.send_json({"type": "processing", "stage": "stt"})

        # Step 1: Speech-to-Text via Gemini (supports Darija natively)
        # Pass the RAW session language (fr/ar/mixed) so the STT prompt
        # can produce Darija in Arabic script for 'mixed'.
        try:
            transcript = await stt_service.transcribe_audio(audio_bytes, self.language or "fr")
        except Exception as e:
            _safe_log(f"[STT] Exception: {e}")
            transcript = None

        if not transcript:
            # (04/12/2026) MoulSot n'a rien rendu (voix endormie, panne) : le navigateur envoie à la place le texte
            # de sa propre reconnaissance, écoutée en même temps ; sans ce texte, il demande à l'élève de répéter.
            _safe_log("[STT] MoulSot sans texte — le navigateur prend le relais")
            await self.websocket.send_json({"type": "transcription_echec"})
            return

        _safe_log(f"[STT] Transcript: {transcript[:100]}")
        _safe_log(f"[Appel] transcription à {int((time.time() - self._t_entree) * 1000)} ms de l'audio reçu")

        # (07/12/2026, prod) Micro ouvert : la famille, la télé passent aussi. Une prise WAV (écoute continue ; un
        # clic sur le micro envoie du webm et n'est jamais écarté) qui ne s'adresse ni au cours ni au prof ne fait
        # pas répondre le tuteur : il répondait « ما وصلاتنيش الجملة » à « ماما ماما ماما », tour après tour.
        if self.session_mode in ("libre", "explain"):
            try:
                from app.services import parole_adressee
                secondes = parole_adressee.secondes_du_wav(audio_bytes)
                if secondes:
                    adressee, raison = parole_adressee.juger(transcript, secondes)
                    if not adressee:
                        self._paroles_ecartees = getattr(self, "_paroles_ecartees", 0) + 1
                        _safe_log(f"[Micro] phrase écartée ({raison}, {secondes:.1f} s) : {transcript[:80]}")
                        await self.websocket.send_json({"type": "parole_ignoree", "text": transcript,
                                                        "raison": raison})
                        await self._reprendre_la_voix()
                        return
            except Exception as e:  # noqa: BLE001 — le filtre ne bloque jamais l'élève
                _safe_log(f"[Micro] filtre non appliqué : {e}")

        # Send transcription to frontend
        await self.websocket.send_json({
            "type": "transcription",
            "text": transcript
        })

        # Le chemin vocal MediaRecorder ne repasse pas par le champ texte du
        # frontend. Résoudre ici évite que le LLM commence une réponse libre
        # alors que l'élève a explicitement demandé d'ouvrir un cours.
        if self.session_mode == "libre":
            try:
                from app.services.course_player_service import course_player_service

                student_result = get_supabase_admin().table("students").select("*").eq(
                    "id", self.student_id
                ).limit(1).execute()
                student = student_result.data[0] if student_result.data else None
                if student:
                    resolution = await course_player_service.resolve_course_intent(
                        transcript, student
                    )
                    if resolution.get("matched"):
                        await self.websocket.send_json({
                            "type": "course_intent_resolved",
                            "request_text": transcript,
                            **resolution,
                        })
                        return
            except Exception as exc:
                _safe_log(f"[CoursePlayer] Spoken intent resolution failed: {exc}")

        # Step 2: Process through LLM
        await self._process_student_input(transcript)

    def _salut_de_secours(self) -> str:
        """Le salut quand l'IA ne répond pas au démarrage : langue de la séance (darija par défaut), et selon le mode."""
        langue = getattr(self, "language", "mixed")
        libre = getattr(self, "session_mode", "") == "libre"
        if langue == "fr":
            return ("Bonjour ! Pose-moi ta question sur tes matières, au micro ou par écrit." if libre
                    else "Bonjour ! On commence la leçon ensemble.")
        if langue == "ar":
            return ("مرحبا ! اطرح سؤالك في موادك، بالصوت أو كتابة." if libre else "مرحبا ! لنبدأ الدرس معا.")
        return ("السلام ! سولني على أي حاجة ف المواد ديالك، بالصوت ولا بالكتابة." if libre
                else "السلام ! يلاه نبداو الدرس مع بعض.")

    async def _reprendre_la_voix(self) -> None:
        """(08/12/2026, prod) Une voix de la pièce a coupé le prof, puis a été écartée : le prof reprend.

        Le prof répondait « ههه، ما بأس… » à l'écran, sans un son : la prise qui l'avait coupé n'était qu'un bruit,
        écarté ensuite, et la réponse restait muette. Il reprend à la phrase qu'il disait (celle que la page lisait),
        ou depuis le début si sa voix n'avait pas encore démarré. Rien si l'élève a parlé entre-temps, si la réponse
        était déjà finie, ou si la coupure date de plus de 40 s."""
        info = getattr(self, "_interruption", None)
        self._interruption = None
        if not info or time.time() - info["t"] > 40:
            return
        historique = self.conversation_history or []
        if not historique or not isinstance(historique[-1], dict) or historique[-1].get("role") != "assistant":
            return
        t_llm = getattr(self, "_t_llm", 0.0)
        texte = self._extract_display_text(str(historique[-1].get("content") or "")).strip()
        if not texte:
            return
        # la réponse était-elle encore en cours ? la page le dit (elle parlait), sinon la durée : la réponse de ce tour
        # a commencé avant la coupure et sa voix (≈ 13 car./s, + 4 s de démarrage) n'était pas finie
        en_cours = info["parlait"] or (t_llm and t_llm <= info["t"] + 2
                                       and info["t"] - t_llm < 4 + len(texte) / 13)
        if not en_cours:
            return
        reste = texte
        phrase = info.get("phrase") or ""
        if phrase:
            from app.services import parole_adressee
            depart = parole_adressee.reprise(texte, phrase)
            if depart is not None:
                reste = texte[depart:]
        _safe_log(f"[TTS] reprise après une voix de la pièce : {len(reste)}/{len(texte)} car.")
        coupure = getattr(self, "_coupure_voix", 0)
        asyncio.create_task(self.generate_and_send_audio_chunks(reste, coupure=coupure))

    def _repli_llm_en_panne(self) -> str:
        """Ce que dit le prof quand le LLM ne répond pas, dans la langue de la séance (darija par défaut)."""
        langue = getattr(self, "language", "mixed")
        if langue == "fr":
            return "Laisse-moi réfléchir un instant... Peux-tu reformuler ta question ?"
        if langue == "ar":
            return "عذرًا، لم أتمكن من الإجابة الآن. أعد صياغة سؤالك من فضلك."
        return "سمح ليا، ما قدرتش نجاوبك دابا. عاود قول ليا السؤال ديالك بطريقة أخرى ؟"

    async def _photo_libre(self, student_text: str, image: str):
        """La photo d'un exercice en mode libre (services/photo_libre.py) : le texte pour le tuteur, ou None si le tour
        s'arrête (photo trop lourde ou illisible : l'élève est invité à la reprendre)."""
        from app.services import photo_libre
        langue = getattr(self, "language", "mixed")
        affiche = (student_text or "").strip() or photo_libre.TEXTE_PAR_DEFAUT
        texte = None
        if not photo_libre.trop_lourde(str(image)):
            try:
                from app.services.vision_service import analyze_student_image
                await self.websocket.send_json({"type": "processing", "stage": "vision"})
                lecture = await analyze_student_image(
                    image_base64=str(image), question_content=(student_text or "")[:300], correction_content="",
                    question_type="open", subject=self.session_context.get("subject", "") if isinstance(
                        getattr(self, "session_context", None), dict) else "")
                texte = photo_libre.texte_pour_le_tuteur(student_text, lecture)
            except Exception as exc:  # noqa: BLE001
                _safe_log(f"[Photo libre] lecture impossible : {type(exc).__name__}: {exc}")
            cas = "illisible"
        else:
            cas = "lourde"
        if texte:
            _journal_de(self).photos += 1
            _safe_log(f"[Photo libre] lue ({len(texte)} car.)")
            return texte
        reponse = photo_libre.message(cas, langue)
        self._append_history("user", affiche)
        self._append_history("assistant", reponse)
        await self.websocket.send_json({"type": "ai_response", "text": reponse})
        return None

    async def _fin_de_seance(self) -> None:
        """L'élève termine la séance : le bilan (ce qu'on a vu, réussi, à revoir, la suite) et la fin notée."""
        if getattr(self, "_bilan_envoye", False):
            return
        self._bilan_envoye = True
        journal = _journal_de(self)
        bilan = journal.bilan()
        try:
            from app.services import suivi_acquis
            if not journal.vide:
                # 08/12/2026 : le bilan est gardé dans la mémoire de l'élève, pour y revenir (seances_libres.py)
                from app.services import seances_libres
                suivi_acquis.enregistrer(str(self.student_id), seances_libres.evenement_bilan(bilan))
            suivi_acquis.enregistrer(str(self.student_id), {"evenement": "seance_fin", "type": "libre",
                                                             "duree_s": round(time.time() - journal.debut)})
        except Exception as exc:  # noqa: BLE001
            _safe_log(f"[Bilan] fin de séance non notée : {exc}")
        _safe_log(f"[Bilan] {len(bilan['notions'])} notions, {bilan['justes']}/{bilan['total']} justes, "
                  f"à revoir : {bilan['a_revoir']}")
        await self.websocket.send_json({"type": "bilan_seance", "bilan": bilan, "vide": journal.vide})

    def _bloc_evolution(self) -> str:
        """(08/12/2026) Son évolution, dite au salut pour le motiver, avant les lacunes (services/evolution_eleve.py)."""
        try:
            from app.services import evolution_eleve, profil_eleve, suivi_acquis
            e = evolution_eleve.evolution(suivi_acquis.lire(str(self.student_id)), profil_eleve.profil(str(self.student_id)))
            _safe_log(f"[Mémoire libre] évolution au salut : {e}")
            return evolution_eleve.bloc(e)
        except Exception as exc:  # noqa: BLE001
            _safe_log(f"[Mémoire libre] évolution non lue : {exc}")
            return ""

    def _bloc_memoire_ouverture(self) -> str:
        """La consigne de mémoire du salut du mode libre (un souvenir précis, proposé)."""
        try:
            from app.services import memoire_libre
            souvenirs = self._souvenirs(frais=True)
            # 08/12/2026 (l'utilisateur : « le mode libre ne part pas toujours de zéro, il suit une continuité ») :
            # le plan du cours sait ce qui est déjà réussi, et la suite de la dernière séance attend un « آه ».
            self._plan_fermees = set(souvenirs.get("fermees") or set()) | set(getattr(self, "_plan_fermees", set()))
            suite = souvenirs.get("suite")
            if suite and suite.get("comp") and not getattr(self, "_a_suivre", None):
                self._a_suivre = suite["comp"]
                _safe_log(f"[Plan du cours] suite de la dernière séance proposée : "
                          f"{suite['comp']['deck_id']}/{suite['comp']['id']}")
            return memoire_libre.bloc_ouverture(souvenirs)
        except Exception as exc:  # noqa: BLE001
            _safe_log(f"[Mémoire libre] ouverture sans souvenir : {exc}")
            return ""

    def _souvenirs(self, frais: bool = False) -> dict:
        """Ce que le tuteur sait de l'élève d'une séance à l'autre (services/memoire_libre.py), lu une fois par séance."""
        if frais or getattr(self, "_souvenirs_eleve", None) is None:
            try:
                from app.services import memoire_libre
                self._souvenirs_eleve = memoire_libre.souvenirs(str(self.student_id),
                                                                getattr(self, "allowed_subject_keys", None) or ())
            except Exception as exc:  # noqa: BLE001
                _safe_log(f"[Mémoire libre] souvenirs non lus : {exc}")
                self._souvenirs_eleve = {}
        return self._souvenirs_eleve or {}

    def _rappel_demande(self, student_text: str) -> str:
        """L'élève a choisi un rappel (bouton « Rappel » de l'accueil) : la consigne du tour, et le rappel suivi."""
        from app.services import memoire_libre
        if not (student_text or "").strip().lower().startswith(memoire_libre.PREFIXE_RAPPEL[:10].lower()):
            return ""
        r = (memoire_libre.rappel_demande(student_text, self._souvenirs().get("rappels"))
             or memoire_libre.rappel_demande(student_text, self._souvenirs(frais=True).get("rappels")))
        if not r:
            return ""
        self._rappel_en_cours = {**r, "posee": False, "tours": 0, "premier": None}
        _safe_log(f"[Rappel libre] posé : {r['competence_id']} ({r['cours_id']}), marche {r['marche']}")
        return memoire_libre.consigne_rappel(r)

    async def _securite_du_tour(self, student_text: str, exam_context: bool = False) -> bool:
        """Sécurité de l'élève (audit du mode libre, 07/12/2026). Renvoie True si le tour s'arrête là.

        Danger (idées de mort, automutilation, violence subie) : message fixe, humain, avec les numéros d'urgence, sans
        passer par le LLM, et la suite de la séance reste douce. Détresse, insulte, triche, contenu déplacé : le LLM
        répond avec une consigne pour ce tour (`self._consigne_securite`). Seule la catégorie est notée, jamais le texte.
        """
        from app.services import securite_eleve as sec

        self._consigne_securite = ""
        signal = sec.evaluer(student_text, en_examen=bool(exam_context))
        if signal is None:
            return False
        sec.journaliser(getattr(self, "student_id", ""), signal, getattr(self, "session_mode", ""))
        if not signal.urgent:
            self._consigne_securite = sec.consigne(signal)
            return False
        self._eleve_fragile = True
        texte = sec.reponse_urgente(getattr(self, "language", "mixed"))
        self._append_history("user", student_text)
        self._append_history("assistant", texte)
        await self.websocket.send_json({"type": "ai_response", "text": texte})
        await self.websocket.send_json({
            "type": "soutien_eleve",
            "texte": texte,
            "ressources": [{"nom": nom, "numero": num} for nom, num in sec.RESSOURCES_URGENCE],
        })
        try:
            asyncio.create_task(self.generate_and_send_audio_chunks(texte))
        except RuntimeError:
            pass
        return True

    async def _porte_des_matieres(self, student_text: str, exam_context: bool = False) -> bool:
        """Mode libre : refuse (en le disant à l'élève) une demande qui porte sur une matière hors de son accès.

        Audit du 07/12/2026 : le bouton « Suite » et un clic dans le plan de la matière ne sont jamais filtrés (ils
        continuent ce que la séance a déjà ouvert) ; ailleurs, on ne refuse que si la demande parle clairement d'une
        matière hors de l'accès ET d'aucune matière permise. Renvoie True si le tour s'arrête là.
        """
        if (self.session_mode != "libre" or not getattr(self, "allowed_subject_keys", None) or exam_context
                or getattr(self, "_bouton_suite", False) or getattr(self, "_competence_forcee", "")):
            return False
        from app.services.subject_access_service import matiere_hors_acces, message_hors_acces

        refusee = matiere_hors_acces(student_text, self.allowed_subject_keys)
        if not refusee:
            return False
        refus = message_hors_acces(refusee, getattr(self, "allowed_subject_names", []), getattr(self, "language", "mixed"))
        self._append_history("user", student_text)
        self._append_history("assistant", refus)
        await self.websocket.send_json({"type": "ai_response", "text": refus})
        return True

    async def _process_student_input(self, student_text: str, exam_context: bool = False, force_suppress_whiteboard: bool = False, exam_question_number: int = None, exam_total_questions: int = None, course_player_question: bool = False):
        """Process student text through streaming LLM and return TTS audio."""
        # 05/12/2026 : le tour vient-il du panneau d'examen (« Aide au tableau », « Vérifier ») ? La préparation et la
        # banque rapprochent alors la QUESTION AFFICHÉE, pas la phrase toute faite du bouton.
        self._tour_exam_context = bool(exam_context)
        aide = getattr(self, "_aide_demandee", None)
        self._aide_demandee = None
        texte_bouton = (student_text or "").strip()
        # Aide sur la question affichée (pas une réponse soumise à corriger) : drapeau du panneau, ou phrase du bouton
        # pour une page qui ne l'envoie pas encore.
        self._tour_aide_question = bool(exam_context and (aide or _BOUTON_AIDE.match(texte_bouton)))
        self._aide_apres_reponse = bool(self._tour_aide_question and (
            aide == "correction" or _BOUTON_APRES_REPONSE.match(texte_bouton)))
        self._prep_question = None
        self._animation_examen = None
        self._retour_comprehension = None
        from app.services import memoire_seance as _mem_s
        # bouton jaune « Suite : <titre> » : la suite de la même explication (06/12/2026 : le mot « Suite » passait
        # pour les suites numériques, fermait l'examen et changeait de notion)
        self._bouton_suite = bool(self.session_mode == "libre" and _mem_s.est_bouton_suite(student_text))
        self._examen_rouvert_ce_tour = False
        if self._tour_aide_question:
            self._memoire().question_expliquee(self.current_exam_view)
        if self.session_mode == "libre" and not exam_context:
            self._noter_retour_comprehension(student_text)
            self._fermeture_examen_ce_tour = await self._fermer_examen_demande(student_text)
            if not self._fermeture_examen_ce_tour:
                await self._rouvrir_examen_si_demande(student_text)
                self._question_d_examen_parlee(student_text)
        else:
            self._fermeture_examen_ce_tour = False
        if not exam_context and (student_text or "").strip():
            self._dernier_texte_libre = student_text
        # (07/12/2026, campagne des 66 examens) « examen SVT 2019 rattrapage », « le bac PC deux mille vingt-cinq » :
        # un sujet du national est demandé, même si le modèle oublie sa balise
        from app.services import demande_examen as _dem_ex
        from app.services import sujets_national as _sn
        self._demande_de_sujet = bool(
            self.session_mode == "libre" and not exam_context and not self._fermeture_examen_ce_tour
            and not getattr(self, "_examen_rouvert_ce_tour", False) and not getattr(self, "_tour_exam_context", False)
            and _sn.demande_de_sujet(student_text) and not _dem_ex.parle_sur_l_examen(student_text))
        if await self._securite_du_tour(student_text, exam_context):
            return
        if self.session_mode == "libre" and not exam_context and await self._commande_ecran(student_text):
            return
        self._consigne_rappel = self._rappel_demande(student_text) if self.session_mode == "libre" and not exam_context else ""
        if await self._porte_des_matieres(student_text, exam_context):
            return
        if self.session_mode == "libre" and await self._repondre_statistiques(student_text):
            return
        if self.session_mode == "libre" and not exam_context and await self._ouvrir_sujet_demande(student_text):
            return

        # ⚠️ Compteur de relances REMIS À ZÉRO À CHAQUE TOUR.
        #
        # Il était cumulatif sur toute la session : chaque réponse sans bloc
        # <ui> l'incrémentait, et il n'était jamais remis à zéro en cas de
        # succès. Au 4ᵉ tour concerné, il valait 3, plus aucune relance
        # n'était tentée, et TOUTES les réponses suivantes tombaient dans le
        # repli auto-board — qui recopie la prose du chat sur le tableau.
        # C'est exactement le « après 3-4 réponses, le tableau affiche la
        # discussion ». Le budget de relances est celui d'UN tour, pas d'une
        # session.
        self._structured_board_retry_count = 0

        # Check if a simulation is waiting for student answer
        handled = await self.handle_simulation_student_answer(student_text)
        if handled:
            return  # Simulation orchestration handled this input

        # ── PROACTIVE EXAM BANK SEARCH ──
        # If student explicitly asks for exam exercises, detect intent and let LLM decide
        # BUT skip if exam_context=True (follow-up question from exam panel like hint/method/course)
        # force_suppress_whiteboard=True when the student clicked "Vérifier ma réponse"
        # in the exam panel — the correction must stay in the chat, not open the board.
        exam_sent = bool(force_suppress_whiteboard)
        self._correction_au_panneau = bool(force_suppress_whiteboard and exam_context)
        is_exam_request = False
        if not exam_context:
            student_lower = student_text.lower()
            # Keywords that indicate user wants exam exercises
            # (04/12/2026) « bac » et « national » seuls retirés : « c'est au bac ? » ou « bactérie »
            # coupaient le tableau d'une simple explication.
            exam_keywords = ["examen", "question bac", "exercice bac", "sujet national",
                             "exercice d'examen", "exercice de examen",
                             "entraîne", "entraine", "évaluation", "evaluation",
                             "teste moi", "tester", "exercice svt", "exercice physique",
                             "exercice chimie", "exercice math"]
            # 07/12/2026 (jonglage) : « explique-moi la question 2 de l'examen » à la voix porte sur l'examen DÉJÀ
            # ouvert (_question_d_examen_parlee) : c'est une aide, pas une demande d'examen. Avant, le mot
            # « examen » renvoyait le même examen et coupait le tableau de l'explication.
            is_exam_request = (any(kw in student_lower for kw in exam_keywords)
                               or getattr(self, "_demande_de_sujet", False)) and not getattr(
                self, "_fermeture_examen_ce_tour", False) and not getattr(self, "_tour_exam_context", False)
        else:
            _safe_log(f"[Exam Context] Follow-up question from exam panel, skipping exam search. AI free to use whiteboard/media.")
        
        if is_exam_request:
            _safe_log(f"[Exam Request] Detected exam intent for '{student_text}', delegating display mode choice to LLM")
            exam_sent = True  # suppress whiteboard to avoid old-format exercise display

        # Notify frontend
        await self.websocket.send_json({"type": "processing", "stage": "llm"})

        # Add to conversation history
        self._append_history("user", student_text)

        # ── FETCH STUDENT PROFICIENCY (from answer history agent) ──
        ctx = self.session_context
        prof_ctx = None
        try:
            from app.services.student_proficiency_service import proficiency_service
            prof_ctx = await proficiency_service.get_llm_context(self.student_id)
        except Exception as e:
            _safe_log(f"[Proficiency] Error fetching context: {e}")

        # ── ENRICH user_query WITH OPEN EXAM QUESTION CONTENT ──
        # When the student clicks "Aide au tableau" / "Explication au tableau"
        # in the exam panel, the frontend sends a GENERIC text such as
        # "Explique-moi comment résoudre la question 1 au tableau, donne-moi
        # la méthode." — with NO topic keyword. As a result, build_libre_prompt
        # would use that generic text as user_query for:
        #   • RAG retrieval (subject-agnostic → returns biased content from
        #     the lesson the student was previously studying, e.g. respiration
        #     cellulaire, instead of the open exam topic, e.g. genetics);
        #   • _detect_subject_from_query (no signal → fallback);
        #   • _maybe_genetics_protocol (no genetics kw → protocol skipped);
        # ⇒ the AI ends up answering about the previous lesson, not about
        # the genetics question actually displayed in the exam panel.
        # We fix this by prepending the open-exam question_content +
        # question_correction to user_query so every keyword-driven prompt
        # block (RAG, protocol, subject detection) fires on the REAL topic.
        rag_query = student_text
        if exam_context and isinstance(self.current_exam_view, dict):
            v = self.current_exam_view
            exam_topic_blob = " ".join(filter(None, [
                str(v.get("subject", "") or ""),
                str(v.get("topic", "") or ""),
                str(v.get("exercise_name", "") or ""),
                str(v.get("question_content", "") or "")[:600],
                str(v.get("question_correction", "") or "")[:600],
            ])).strip()
            if exam_topic_blob:
                rag_query = (student_text + " " + exam_topic_blob).strip()
                _safe_log(
                    f"[Exam Context] user_query enriched with open exam "
                    f"question topic ({len(exam_topic_blob)} chars) "
                    f"to ground RAG/genetics-protocol on the right subject."
                )

        # Build system prompt based on mode, using live proficiency data
        if self.session_mode in ("libre", "explain"):
            system_prompt = self._build_session_system_prompt(user_query=rag_query, prof_ctx=prof_ctx)
            self._socle_du_tour = system_prompt
        else:
            system_prompt = llm_service.build_system_prompt(
                subject=ctx.get("subject", "Physique"),
                language=self._prompt_language(),
                chapter_title=ctx.get("chapter_title", ""),
                lesson_title=ctx.get("lesson_title", ""),
                phase=self.current_phase,
                objective=ctx.get("objective", ""),
                scenario_context=ctx.get("scenario", ""),
                student_name=ctx.get("student_name", "l'étudiant"),
                proficiency=prof_ctx["proficiency"] if prof_ctx else ctx.get("proficiency", "intermédiaire"),
                struggles=prof_ctx["struggles"] if prof_ctx else ctx.get("struggles", "aucune identifiée"),
                mastered=prof_ctx["mastered"] if prof_ctx else ctx.get("mastered", "aucun"),
                teaching_mode=ctx.get("teaching_mode", "Socratique"),
                user_query=rag_query,  # Pass user query for RAG context (enriched with open-exam topic if applicable)
                adaptation_hints=prof_ctx.get("adaptation_hints", "") if prof_ctx else "",
            )
        
        await self._fermer_examen_passe(exam_context)
        await self._ouvrir_animation_de_la_question()
        await self._ouvrir_figure_de_l_etape()

        # ── INJECT CURRENT EXAM PANEL VIEW (anti-hallucination) ──
        # When the exam panel is open on the frontend, we attach the exact
        # exam/exercise/question the student is looking at. This prevents the
        # LLM from inventing a different year/session/exercise (e.g. saying
        # "Rattrapage 2025" while the UI shows "Rattrapage 2023").
        if self.current_exam_view:
            v = self.current_exam_view
            subject = str(v.get("subject", "") or "").strip()
            year = str(v.get("year", "") or "").strip()
            session = str(v.get("session", "") or "").strip()
            exam_title = str(v.get("exam_title", "") or "").strip()
            exercise_name = str(v.get("exercise_name", "") or "").strip()
            ex_idx = v.get("exercise_index")
            ex_total = v.get("exercise_total")
            q_num = v.get("question_number")
            q_total = v.get("question_total")
            q_content = str(v.get("question_content", "") or "").strip()
            q_correction = str(v.get("question_correction", "") or "").strip()
            q_points = v.get("question_points")

            session_label = session.capitalize() if session else ""
            header_bits = [b for b in [subject, session_label, year] if b]
            header = " — ".join(header_bits) if header_bits else (exam_title or "Examen")

            ex_ref = exercise_name or (f"Exercice {ex_idx + 1}" if isinstance(ex_idx, int) else "")
            if isinstance(ex_idx, int) and isinstance(ex_total, int) and ex_total > 1:
                ex_ref = f"{ex_ref} ({ex_idx + 1}/{ex_total})"

            q_ref = ""
            if q_num is not None:
                q_ref = f"Question {q_num}" + (f"/{q_total}" if q_total else "")
                if q_points is not None:
                    q_ref += f" ({q_points} pt)"

            exam_view_block = f"""
[CONTEXTE — EXAMEN ACTUELLEMENT AFFICHÉ À L'ÉTUDIANT]
⚠️ L'étudiant a CE PANNEAU D'EXAMEN ouvert en ce moment. Tu DOIS te baser EXCLUSIVEMENT sur ces informations. NE JAMAIS inventer une autre année, session, exercice ou question.

📚 Examen : {header}
📖 {ex_ref}
❓ {q_ref}
"""
            # (11/12/2026, l'utilisateur) le numéro de la question et de l'exercice sur son tableau, avec l'année et
            # la session pour un sujet du national
            from app.services import numero_au_tableau
            exam_view_block += numero_au_tableau.consigne(v)
            if getattr(self, "_tour_aide_question", False):
                # 05/12/2026 : « Aide au tableau » — l'introduction, les questions d'avant en résumé, la question
                # affichée et son explication préparée ; jamais les questions suivantes (services/aide_question.py).
                from app.services import aide_question
                exam_view_block += "\n" + aide_question.bloc_question(
                    v, getattr(self, "_prep_question", None), apres_reponse=getattr(self, "_aide_apres_reponse", False),
                    animation=getattr(self, "_animation_examen", None),
                ) + "\n"
            else:
                exam_view_block += f"""
ÉNONCÉ EXACT DE LA QUESTION AFFICHÉE :
{q_content if q_content else '(non disponible)'}
"""
                if q_correction:
                    exam_view_block += f"\nCORRECTION OFFICIELLE DE CETTE QUESTION :\n{q_correction}\n"
            exam_view_block += """
RÈGLES STRICTES :
- Si l'étudiant parle de "cette question", "la question N°X", "l'exercice", "l'examen", il parle TOUJOURS de CE qui est affiché ci-dessus.
- Tu cites l'année et la session EXACTES indiquées ci-dessus. JAMAIS d'autres.
- Tu ne mentionnes JAMAIS un examen/année différent à moins que l'étudiant ne te le demande explicitement.

🔄 BASCULE VERS UN AUTRE EXERCICE BAC — RÈGLE ÉLARGIE :
Tu DOIS émettre IMMÉDIATEMENT `<exam_exercise>mots-clés du thème demandé</exam_exercise>` dans CHACUN des cas suivants :
  (a) L'étudiant dit « autre exercice », « nouvel exercice », « ferme et ouvre », « différent », « autre année », « autre session », « change ».
  (b) L'étudiant demande un exercice BAC sur UN THÈME DIFFÉRENT de celui actuellement affiché ci-dessus, même SANS dire « autre ». Exemples :
      → affiché = pollution, étudiant dit « je veux un exercice BAC sur la génétique » → ÉMETTRE `<exam_exercise>génétique</exam_exercise>`
      → affiché = ATP, étudiant dit « donne-moi un exercice BAC sur la radioactivité » → ÉMETTRE `<exam_exercise>radioactivité désintégration noyau</exam_exercise>`
      → affiché = génétique, étudiant dit « exercice bac sur la tectonique » → ÉMETTRE `<exam_exercise>subduction tectonique plaques</exam_exercise>`
  (c) L'étudiant mentionne un thème clairement hors-sujet de l'exercice courant (mot-clé qui n'apparaît pas dans l'énoncé affiché).

RÈGLES STRICTES pour la bascule :
  1. TOUJOURS émettre `<exam_exercise>…</exam_exercise>` — JAMAIS juste du texte ou un `<ui>` whiteboard.
  2. NE PAS fabriquer un faux énoncé d'examen sur le tableau. NE JAMAIS inventer un titre comme « BAC National 2022 — Session Normale » avec un énoncé que tu rédigerais toi-même : seuls les exercices ouverts via `<exam_exercise>` sont des VRAIS exercices BAC.
  3. NE PAS citer une année/session précise dans ta phrase d'introduction — laisse le système choisir l'exercice et afficher les vraies métadonnées dans le panneau.
  4. Annonce brièvement : « D'accord, je t'ouvre un exercice BAC sur [thème] » puis émets le tag IMMÉDIATEMENT après.

- Si l'étudiant veut VRAIMENT continuer sur l'exercice actuel (il parle de « cette question », « la question N », « l'énoncé affiché »), reste sur celui affiché ci-dessus.
- EN CAS DE DOUTE entre « rester » et « basculer », BASCULE — émets le tag. Mieux vaut ouvrir un nouvel exercice que de rester bloqué sur le précédent.
"""
            system_prompt = (system_prompt or "") + "\n\n" + exam_view_block

        # Add exam correction instruction when student submits answer in exam panel
        # (05/12/2026 : pas pour « Aide au tableau » : l'élève n'a rien soumis, et cette consigne lui faisait
        # comparer une réponse inexistante à la correction officielle puis « passer à la question suivante ».)
        if exam_context and not getattr(self, "_tour_aide_question", False):
            question_ref = ""
            if exam_question_number is not None:
                total_str = f"/{exam_total_questions}" if exam_total_questions else ""
                question_ref = f" **QUESTION {exam_question_number}{total_str}**"

            exam_correction_instruction = f"""
[MODE CORRECTION D'EXAMEN — RÉPONSE SPÉCIFIQUE À LA{question_ref}]
⚠️ L'étudiant vient de soumettre sa réponse à la{question_ref} d'un exercice BAC.
CE N'EST PAS une conversation libre — c'est une RÉPONSE SPÉCIFIQUE À ÉVALUER.

TU DOIS OBLIGATOIREMENT:
1. COMMENCER par référencer la question: "Pour la **question {exam_question_number or 'posée'}**..."
2. ÉVALUER précisément la réponse (✅ correcte / ⚠️ partiellement / ❌ incorrecte)
3. COMPARER la réponse de l'étudiant à la correction officielle attendue
4. EXPLIQUER point par point les erreurs (s'il y en a)
5. DONNER la bonne méthode/approche avec rigueur
6. UTILISER le tableau blanc <board> avec les rubriques pédagogiques (définition, piège, à noter, astuce BAC)
7. ÊTRE ENCOURAGEANT et constructif
8. TERMINER en demandant si c'est clair ou s'il veut passer à la question suivante

❌ INTERDIT:
- Ne traite PAS cette réponse comme une conversation libre
- Ne propose PAS d'autres exercices (l'élève est déjà dans un examen)
- Ne change PAS de sujet
- N'ignore PAS le numéro de la question

✅ Ta correction doit être CIBLÉE sur la{question_ref} uniquement.
"""
            system_prompt += exam_correction_instruction

        # ── LESSON COMPLETION CLOSURE ──
        # When all objectives are done, instruct AI to conclude this lesson (not propose other subjects)
        if (self.session_mode == "coaching"
            and getattr(self, '_lesson_completed', False)):
            closure_instruction = f"""

[🎉 LEÇON TERMINÉE — MODE CLÔTURE]
⚠️ L'étudiant a complété TOUS les objectifs de cette leçon ({ctx.get('lesson_title','')}).
La session est en cours de CLÔTURE.

TU DOIS OBLIGATOIREMENT:
1. FÉLICITER chaleureusement l'étudiant pour avoir terminé la leçon
2. FAIRE un récapitulatif des points clés maîtrisés via <board> (rubrique "Bilan")
3. DONNER des conseils pour consolider (fiches, exercices BAC sur ce chapitre)
4. TERMINER par une phrase de clôture: "Tu peux maintenant fermer la session. Cette leçon est marquée comme terminée dans ton tableau de bord."

❌ STRICTEMENT INTERDIT:
- Ne propose PAS de passer à une autre matière
- Ne propose PAS un autre chapitre ou une autre leçon
- Ne pose PAS d'autres questions de contrôle
- Ne change PAS de sujet
- Ne relance PAS la discussion

✅ Reste centré sur la clôture de CETTE leçon uniquement.
"""
            system_prompt += closure_instruction

        # Give the LLM a machine-readable view of the active simulation. This
        # lets it reason from the student's real manipulations and, when useful,
        # emit a validated simulation control action instead of guessing.
        active_simulation_id = self.simulation_state.get("id")
        if active_simulation_id:
            active_orch = self.simulation_orchestration.get(active_simulation_id, {})
            active_manifest = active_orch.get("manifest", {})
            active_capabilities = active_manifest.get("capabilities", {})
            active_commands = active_capabilities.get("commands", [])
            command_schema = active_capabilities.get("command_schema", {})
            simulation_controls = active_capabilities.get("controls", {})
            simulation_config = active_capabilities.get("config", {})
            preset_definition = SCIENTIFIC_PRESETS.get(active_simulation_id)
            if preset_definition:
                active_commands = [
                    "start", "pause", "reset", "next", "previous",
                    "set_variant", "highlight",
                ]
                simulation_controls = {
                    "variants": sorted(preset_definition["variants"]),
                    "max_step": preset_definition["max_step"],
                }
                command_schema = {
                    "set_variant": {"variant": sorted(preset_definition["variants"])},
                    "highlight": {
                        "variant": sorted(preset_definition["variants"]),
                        "step": "0..max_step",
                    },
                }
                if numeric_parameters := preset_definition.get("numeric_parameters"):
                    active_commands.append("set_parameters")
                    simulation_controls["parameters"] = numeric_parameters
                    command_schema["set_parameters"] = numeric_parameters
            simulation_snapshot = {
                "simulation_id": active_simulation_id,
                "title": preset_definition["title"] if preset_definition else simulation_config.get("title"),
                "learning_objectives": simulation_config.get("learning_objectives", []),
                "state": self.simulation_state.get("state", {}),
                "progress": self.simulation_state.get("progress", 0),
                "recent_actions": self.simulation_state.get("actions", [])[-8:],
                "available_commands": active_commands,
                "controls": simulation_controls,
                "command_schema": command_schema,
            }
            snapshot_json = json.dumps(simulation_snapshot, ensure_ascii=False, default=str)
            if len(snapshot_json) > 6000:
                snapshot_json = snapshot_json[:6000] + "…"
            if preset_definition:
                control_example = (
                    '<ui>{"actions":[{"type":"scientific","action":"control",'
                    f'"payload":{{"presetId":"{active_simulation_id}","command":"start"}}'
                    '}]}</ui>'
                )
                launch_instruction = (
                    "Ne déduis pas un résultat absent : invite l'élève à cliquer Démarrer "
                    "ou envoie la commande start."
                )
            else:
                control_example = (
                    '<ui>{"actions":[{"type":"simulation","action":"control",'
                    '"payload":{"command":"set_parameters","parameters":'
                    '{"nom_exact_du_controle":"valeur_valide"}},'
                    '"guidance_text":"Observe ce qui change."}]}</ui>'
                )
                launch_instruction = (
                    "Ne déduis pas un résultat absent : invite l'élève à lancer run_trial "
                    "après avoir formulé sa prédiction."
                )
            system_prompt += f"""

[SIMULATION INTERACTIVE ACTIVE — ÉTAT RÉEL À UTILISER]
{snapshot_json}

RÈGLES:
- Fonde tes observations uniquement sur cet état réel; n'invente aucune manipulation.
- Si l'élève demande une manipulation disponible, ou si elle sert ton explication, utilise une action UI de contrôle. Exemple générique:
  {control_example}
- Choisis exclusivement des commandes de available_commands et respecte command_schema.
- Au plus deux commandes par réponse, dans l'ordre d'exécution (par exemple set_parameters puis start), avec une courte consigne d'observation.
- Pour arrêter la scène à un instant précis (« regarde à t = 2,5 s »), utilise run_until ou set_time avec time_s quand elles figurent dans available_commands ; pause arrête à l'instant courant ; step avance d'un pas.
- Le professeur à l'écran vole jusqu'au bouton et l'appuie lui-même : annonce en une phrase ce que tu fais (« Je lance la corde et j'arrête à 2,5 s »), puis ce qu'il faut observer.
- {launch_instruction}
"""
            # Les laboratoires au tableau annoncent des repères pointables et un script d'explication :
            # le professeur entre dans la simulation et montre du doigt ce que le tuteur explique.
            bloc_geste = simulation_explication.bloc_prompt(
                active_manifest, str(self.simulation_state.get("state", {}).get("current_variant") or "") or None
            )
            if bloc_geste:
                system_prompt += "\n" + bloc_geste + "\n"
            from app.services import simulation_parole
            bloc_reglages = simulation_parole.bloc_prompt(active_manifest)
            if bloc_reglages:
                system_prompt += "\n" + bloc_reglages + "\n"
            if simulation_explication.eleve_ne_comprend_pas(student_text):
                system_prompt += (
                    "\n[L'ÉLÈVE N'A PAS COMPRIS LA SIMULATION] Relance-la toi-même (commande "
                    f"{simulation_explication.commande_relance(active_manifest)}), puis ré-explique autrement, "
                    "repère par repère, en pointant chacun. Pas de nouvelle question avant la fin de la ré-explication.\n"
                )

        # Les réponses vocales très courtes (« passe », « ok », « 7 ») sont
        # faciles à rattacher au mauvais sujet quand le tour précédent
        # contenait plusieurs explications. Donner au modèle une indication
        # déterministe du dernier tour évite les répétitions et les inventions.
        system_prompt += self._build_turn_guidance(student_text, self.conversation_history)
        # Sécurité de l'élève (audit du 07/12/2026) : les règles de toujours, la consigne du tour, et la douceur après un
        # signal de danger plus tôt dans la séance.
        from app.services import securite_eleve as _sec
        system_prompt += "\n\n" + _sec.REGLES_PERMANENTES
        if getattr(self, "_consigne_securite", ""):
            system_prompt += "\n" + self._consigne_securite + "\n"
        if getattr(self, "_eleve_fragile", False):
            system_prompt += "\n" + _sec.CONSIGNE_APRES_DANGER + "\n"
        if getattr(self, "_consigne_rappel", ""):
            system_prompt += self._consigne_rappel + "\n"
        if getattr(self, "_message_coupe", False):
            self._message_coupe = False
            system_prompt += ("\n[MESSAGE COUPÉ] Le message de l'élève était trop long : seul le début t'est parvenu. "
                              "Dis-le-lui en une phrase et réponds sur ce que tu as reçu ; pour un long énoncé, propose "
                              "qu'il l'envoie en photo 📷 ou en deux parties.\n")
        # La langue du message de l'élève décide de celle de l'oral (choix du
        # 2026-10-25) : darija écrite → réponse en darija, notions en français.
        texte_langue = student_text
        if exam_context and self.language == "mixed":
            # 05/12/2026 : « Explique-moi comment résoudre la question 1… » est écrit par le bouton du panneau, pas
            # par l'élève : la langue reste celle de l'élève (darija par défaut dans la salle en darija).
            texte_langue = getattr(self, "_dernier_texte_libre", "") or "شرح ليا"
        system_prompt += bloc_langue_du_tour(texte_langue, self.session_context.get("subject", ""))
        reaction, self._reaction_dite = getattr(self, "_reaction_dite", ""), ""
        if reaction:
            system_prompt += (
                f"\n\n[DÉJÀ DIT À VOIX HAUTE] Tu viens de dire « {reaction} » en réaction immédiate. "
                "Enchaîne directement sur le fond : ne recommence pas par un accusé de réception "
                "(pas de « Bonne question », « مزيان », « D'accord » en tête de réponse). Ne répète pas cette "
                "phrase. Elle ne jugeait pas la réponse de l'élève : c'est toi qui la juges maintenant.\n"
            )
        # Et le miroir de ses propres tours : sans lui, le modèle recopie sa
        # dernière réponse parce qu'elle est le seul exemple de « ce que je
        # dis » qu'il ait sous les yeux (cf. humanisation.py).
        system_prompt += humanisation.bloc_memoire(self.conversation_history)
        # Le personnage animé réagit aux mots du tuteur (frontend/src/services/professorEmotion.js) :
        # le lui dire l'aide à saluer, féliciter et encourager avec des mots que l'élève verra incarnés.
        system_prompt += (
            "\n\n[PROFESSEUR ANIMÉ] Le personnage à l'écran réagit à tes mots : un message qui commence par "
            "« Bonjour / Salut / Salam » → il salue de la main ; « Bravo / Excellent / Mabrouk » → bras levés et "
            "étoiles ; « fier de toi » ou ❤️ → mains sur le cœur et cœurs ; « presque / réessaie / courage » → "
            "hochement d'encouragement ; « Haha / c'est drôle » → il rit ; « Oh ! / Incroyable / Waouh » → "
            "surprise ; « au revoir / à bientôt » → coucou d'adieu. Sois sincère et sobre : une réaction par "
            "message au plus, jamais de félicitations imméritées."
        )
        system_prompt += self._rappel_accord()
        # Les prérequis du chapitre en cours, pour qu'une erreur en amont
        # puisse ouvrir une parenthèse (voir prerequis.py).
        self._proposer_prerequis_du_chapitre()
        # Le périmètre du programme pour ce chapitre : notions, méthodes,
        # termes à ne pas employer (voir perimetre.py).
        system_prompt += getattr(self, "_bloc_perimetre", "")
        # Le geste de prof du tour : décidé ici, avant que le modèle parle.
        geste = self.skill_prof.consigne(student_text, self.current_phase)
        tour_etape = getattr(self, "_tour_etape", None) if self.session_mode == "libre" else None
        if tour_etape:
            # 08/12/2026 (prod) : ce bloc, lu en DERNIER, disait « termine toujours par cette question » — le tuteur
            # interrogeait à chaque diapositive. Pendant une étape du cours, il est remplacé par le geste de l'étape.
            from app.services import enchainement_cours
            geste = enchainement_cours.geste_du_tour(tour_etape, getattr(self, "_bloc_etape", ""))
            socle, court = getattr(self, "_socle_du_tour", ""), getattr(self, "_prompt_court", "")
            if court and socle and system_prompt.startswith(socle):
                # 08/12/2026 (prod) : la consigne du mode libre pèse 186 000 caractères (protocole du tableau, 220
                # schémas, moteurs visuels…) ; le modèle n'en suivait plus la fin — il interrogeait, écrivait un tableau,
                # parlait d'un autre cours. Pendant une étape du cours rien de tout cela ne sert : la séance ouvre la
                # figure. Le socle est remplacé par un rôle court ; ce qui a été ajouté après lui (sécurité, langue,
                # miroir, périmètre) est gardé.
                avant = len(system_prompt)
                system_prompt = (enchainement_cours.role_court(self.session_context.get("student_name") or "")
                                 + court + system_prompt[len(socle):])
                _safe_log(f"[Cours] consigne courte du cours particulier : {len(system_prompt) + len(geste)} caractères "
                          f"(au lieu de {avant + len(geste)})")
        system_prompt += geste
        if getattr(self, "_demande_de_sujet", False):
            from app.services import demande_examen
            system_prompt += demande_examen.CONSIGNE

        decision = resource_decision_service.decide(
            phase=self.current_phase,
            student_text=student_text,
            lesson_title=ctx.get("lesson_title", ""),
            objective=ctx.get("objective", ""),
            proficiency=prof_ctx["proficiency"] if prof_ctx else ctx.get("proficiency", "intermédiaire"),
            available_resource_types=self._available_resource_types(),
            recent_modes=self.recent_resource_modes,
            simulation_active=bool(self.simulation_state.get("id")),
        )
        # If decision engine chose exam mode, also suppress whiteboard
        aide_examen_parlee = bool(not exam_context and getattr(self, "_tour_exam_context", False))
        if aide_examen_parlee and (decision.get("primary_mode") == "exam"
                                   or decision.get("resource_type_for_suggestion") == "exam"):
            # la question parlée de l'examen ouvert : on l'explique (tableau permis), on ne rouvre pas l'examen
            _safe_log("[Exam Context] question de l'examen ouvert posée à la voix — aide, pas de nouvel examen")
            decision = {**decision, "primary_mode": "whiteboard", "resource_type_for_suggestion": None}
        if decision.get("primary_mode") == "exam" or decision.get("resource_type_for_suggestion") == "exam":
            exam_sent = True
        preferred_resource_type = decision.get("preferred_resource_type")
        explicit_media_request = decision.get("explicit_media_request", False)
        needs_drawing = decision.get("should_prepare_whiteboard", False)
        max_tokens = decision.get("max_tokens", 800)  # Minimum 800 to avoid truncated JSON

        # Board/whiteboard triggers that need more tokens for JSON content
        board_triggers = ["démontr", "demonstr", "montre-moi", "écris", "ecris", "tableau",
                          "formule", "équation", "equation", "exercice", "corrig", "calcul",
                          "résou", "resou", "dérive", "derive", "intégr", "integr", "limit",
                          "dessine", "dessin", "schéma", "schema", "interpréta", "interpreta",
                          "punnet", "punnett", "échiquier", "echiquier", "croisement",
                          "cellule", "chromosome", "mitose", "méiose", "meiose",
                          "exemple", "donner", "donner moi", "montrer", "montre", "suite", "fonction",
                          "bac", "examen", "question bac", "entraîne", "entraine", "évaluation", "evaluation",
                          "teste", "tester", "national", "chrah", "fhem", "expliqu", "vas y", "continue"]

        # Both libre and coaching modes need enough tokens for JSON board content
        if self.session_mode in ("libre", "coaching"):
            max_tokens = max(max_tokens, 1200)
            if any(t in student_text.lower() for t in board_triggers):
                max_tokens = max(max_tokens, 2000)

        if needs_drawing or preferred_resource_type == "whiteboard":
            max_tokens = max(max_tokens, 2000)

        # L'étape se décide AVANT que le modèle parle : c'est elle qui lui dit
        # quelle surface il tient, quelle action il doit demander et à quoi il
        # verra que ça a marché. Décidée après, elle n'aurait servi qu'au tour
        # suivant — le modèle aurait déjà promis autre chose.
        self._preparer_l_etape(student_text)

        _safe_log(
            f"[Decision] primary={decision.get('primary_mode')} resource={decision.get('resource_type_for_suggestion')} "
            f"reason={decision.get('reason_code')} confidence={decision.get('confidence')} max_tokens={max_tokens}"
        )

        # La question libre est le mode où l'élève apprend le plus souvent seul,
        # et c'était le seul où le tableau restait facultatif : le tuteur y
        # répondait en prose, et toute la bibliothèque de schémas ne servait à
        # rien. Il y est désormais exigé comme en coaching. Le garde-fou reste
        # le même deux cents lignes plus bas : un tour PUREMENT socratique — une
        # question posée à l'élève, sans contenu — lève l'exigence, sinon on
        # recopierait la question au tableau.
        should_force_schema = needs_drawing or self.session_mode in ("coaching", "libre")
        expected_structured_response = should_force_schema or preferred_resource_type in {"whiteboard", "image", "simulation", "exam"}

        # ── STREAMING RESPONSE (FAST UX) ──
        # Stream tokens to chat as they arrive, filter out tag content (board/draw/ui/schema)
        # so the user sees the pedagogical text immediately while the full response builds up.
        ai_response = ""
        # ── Voix anticipée ────────────────────────────────────────────
        #
        # La synthèse ne démarrait qu'au dernier token : l'élève voyait le
        # texte défiler en silence pendant toute la génération. On prononce
        # donc la PREMIÈRE PHRASE dès qu'elle est écrite, et le reste quand
        # il l'est — le prof parle pendant qu'il rédige, comme un vrai cours.
        texte_parle = ""
        coupe_ouverture = 0
        reste_a_dire: "Optional[asyncio.Future[str]]" = None
        # (07/12/2026) La voix de CE tour se compare à la coupure lue maintenant : si l'élève parle pendant que le
        # LLM écrit encore, la voix lancée à la fin du tour ne doit pas partir (avant, elle relisait le compteur
        # au moment de démarrer, après la coupure, et disait toute la réponse).
        coupure_tour = getattr(self, "_coupure_voix", 0)
        try:
            _filter = _StreamTagFilter()
            _safe_log(f"[LLM Stream] Starting streamed response (max_tokens={max_tokens})")
            self._t_llm = time.time()
            t_llm = time.time()
            if getattr(self, "_t_entree", 0):
                _safe_log(f"[Appel] LLM lancé à {int((t_llm - self._t_entree) * 1000)} ms de l'entrée de l'élève")
            fixe, self._replique_fixe = getattr(self, "_replique_fixe", None), None
            if fixe and self.session_mode == "libre" and getattr(self, "_tour_etape", None):
                _safe_log(f"[Cours] réplique dite telle quelle, sans le modèle ({self._tour_etape})")
                flux = _dire_tel_quel(fixe)
            else:
                etape_tenue = self.session_mode == "libre" and getattr(self, "_tour_etape", None) in (
                    "explique", "retour_qcm", "retour_exercice")
                # pendant une étape, les quatre derniers messages suffisent : le bloc du tour porte tout le reste, et un
                # long historique faisait répéter la diapositive d'avant (11 tours sur 47 en SVT simulée)
                messages_du_tour = self.conversation_history[-4:] if etape_tenue else self.conversation_history
                _d_ecran = getattr(self, "_diapo", None)
                if etape_tenue and self._tour_etape == "explique" and _d_ecran and messages_du_tour \
                        and getattr(self, "_tableau_propre", "") != "oui"                         and messages_du_tour[-1].get("role") == "user" and isinstance(messages_du_tour[-1].get("content"), str):
                    # (09/12/2026, relecture des trois matières : après « واخا », une réponse sur six continuait la
                    # diapositive d'avant) ce qui est à l'écran est redit DANS le message de l'élève, là où le modèle
                    # regarde le plus ; l'historique gardé n'est pas touché
                    essentiel = (_d_ecran.get("trace") or _d_ecran.get("parle") or "")[:400]
                    messages_du_tour = [*messages_du_tour[:-1], {
                        **messages_du_tour[-1],
                        "content": messages_du_tour[-1]["content"] + (
                            f"\n\n[La séance : la diapositive à l'écran est MAINTENANT « {_d_ecran.get('titre', '')} ». "
                            f"Explique celle-là, pas la précédente ni la suivante. Son contenu : {essentiel}]")}]
                flux = llm_service.chat_stream(
                    messages=messages_du_tour,
                    system_prompt=system_prompt,
                    max_tokens=max_tokens,
                    session_type=self.session_mode or "coaching",
                )
                if etape_tenue:
                    # la séance retire les questions du modèle et ajoute la phrase de fin (QCM, « نكملو ل… ؟ »)
                    from app.services import enchainement_cours, perimetre as _perimetre
                    nom_p, chap_p = getattr(self, "_perimetre_du_tour", None) or ("", None)

                    def _hors_cadre(phrase: str, _n=nom_p, _c=chap_p) -> bool:
                        try:
                            return bool(_n) and bool(_perimetre.detecter(phrase, _n, _c))
                        except Exception:  # noqa: BLE001
                            return False
                    _d_tour = getattr(self, "_diapo", None) or {}

                    def _refaire(motif="latin", _sp=system_prompt, _mt=max_tokens, _d=_d_tour):
                        if motif == "autre_chose":
                            _safe_log(f"[Cours] le tuteur expliquait autre chose que {_d.get('id')} : réponse redemandée")
                            rappel = ("\n\nIMPORTANT : tu as commencé à expliquer AUTRE CHOSE. Explique UNIQUEMENT ce "
                                      f"qui suit, avec ses mots : « {_d.get('titre', '')} » — {_d.get('trace', '')} "
                                      f"{(_d.get('parle') or '')[:500]}")
                        else:
                            _safe_log("[Cours] darija en lettres latines : réponse redemandée en lettres arabes")
                            rappel = ("\n\nIMPORTANT : écris la darija en LETTRES ARABES uniquement (« غادي نشوفو », "
                                      "jamais « ghadi nchoufo »). Seuls les mots techniques sont en français.")
                        return llm_service.chat_stream(
                            messages=self.conversation_history[-4:], system_prompt=_sp + rappel,
                            max_tokens=_mt, session_type=self.session_mode or "coaching")

                    _voc = enchainement_cours.vocabulaire_de_la_diapo(_d_tour, self._derniere_demande() or "")
                    # à l'entrée d'un cours ou sur un rappel, la première phrase est celle de la séance : pas de contrôle
                    _controle = (self._tour_etape == "explique" and _d_tour and not getattr(self, "_debut_du_tour", "")
                                 and not getattr(self, "_entree_de_cours", False))
                    flux = enchainement_cours.tenir_la_fin(
                        flux, getattr(self, "_fin_du_tour", "") or "", interdit=_hors_cadre, refaire=_refaire,
                        phrases_max=getattr(self, "_phrases_du_tour", 0) or enchainement_cours.PHRASES_MAX,
                        debut=(getattr(self, "_debut_du_tour", "") if self._tour_etape in ("explique", "retour_qcm")
                               else ""),
                        autre_chose=(lambda ph, _v=_voc: enchainement_cours.parle_d_autre_chose(ph, _v))
                        if _controle and getattr(self, "_tableau_propre", "") != "oui" else None,
                        tableau=bool(self._tour_etape == "explique" and getattr(self, "_tableau_propre", "")),
                        schemas=getattr(self, "_schemas_du_tour", None) or (),
                        question=getattr(self, "_question_du_tableau", "") or "",
                        sans_non=bool(self._tour_etape == "explique"
                                      and getattr(self, "_question_ouverte", False)))
            if self.session_mode == "libre" and not re.search(r"philo|arabe|islam|anglais", str(getattr(self, "session_context", {}).get("subject") or ""), re.I):
                from app.services import enchainement_cours as _ecr
                flux = _ecr.flux_retouche(flux)
            async for token in flux:
                ai_response += token
                clean = _filter.feed(ai_response)
                if clean:
                    await self.websocket.send_json({
                        "type": "ai_response_chunk",
                        "token": clean,
                    })
                    texte_parle += clean
                # `_filter.brut` est le texte pédagogique SEUL, sans les blocs
                # d'affichage, dès qu'il est écrit (le chat, lui, attend la fin
                # de la ligne). C'est donc ce qui doit être prononcé ; la voix
                # le nettoie elle-même (clean_for_tts : markdown, commandes).
                if reste_a_dire is None and _filter.brut:
                    coupe = self._fin_de_premiere_phrase(_filter.brut)
                    if coupe and not getattr(self, "_sans_voix", False) and tts_service.academy_stream_ready():
                        coupe_ouverture = coupe
                        reste_a_dire = asyncio.get_running_loop().create_future()
                        _safe_log(f"[TTS][flux] voix anticipée : 1re phrase ({coupe} car.) "
                                  f"à {int((time.time() - t_llm) * 1000)} ms du début du LLM")
                        asyncio.create_task(self._parler_en_deux_temps(
                            _filter.brut[:coupe],
                            reste_a_dire,
                            self._speech_language_for_tts(),
                            coupure=coupure_tour,
                        ))
            tail = _filter.flush(ai_response)
            if tail:
                await self.websocket.send_json({
                    "type": "ai_response_chunk",
                    "token": tail,
                })
                texte_parle += tail
            await self.websocket.send_json({"type": "ai_response_done"})
            _safe_log(f"[LLM Stream] Completed ({len(ai_response)} chars)")
        except Exception as e:
            _safe_log(f"[LLM Stream] Error: {type(e).__name__}: {str(e)}")
            if not ai_response:
                ai_response = self._repli_llm_en_panne()
                await self._send_ai_response_text(ai_response)
            else:
                # (audit du 07/12/2026) Le flux a cassé APRÈS quelques jetons : sans `ai_response_done`, la page
                # gardait la bulle « en cours d'écriture » et le chat suivant se collait à ce texte coupé.
                try:
                    await self.websocket.send_json({"type": "ai_response_done"})
                except Exception as envoi:
                    _safe_log(f"[LLM Stream] ai_response_done non envoyé : {type(envoi).__name__}")

        # ── Une question dont la réponse est déjà affichée n'en est plus une ──
        #
        # Constaté en séance : le chat demande « واش عرفتي الفرق بين un gène
        # و un allèle؟ » et le tableau affiche les deux définitions, le
        # bouton de réponse avec. Le tableau part APRÈS le texte (plus bas,
        # `_execute_ai_commands`) : il est encore temps de le retenir.
        tableau_vend_la_meche = humanisation.tableau_qui_donne_la_reponse(ai_response)
        if getattr(self, "_plan_a_envoyer", None):
            # 07/12/2026 : le plan de la matière occupe le tableau ce tour ; le tableau que le modèle écrit quand même
            # (sa consigne générale l'exige à chaque réponse) est retenu, comme une question qui attend sa réponse
            _safe_log("[Plan] tableau du modèle retenu : le plan de la matière est au tableau")
            tableau_vend_la_meche = True
        if tableau_vend_la_meche:
            _safe_log("[AI Commands] Le tableau donnait la réponse à la question posée : retiré")

        # Contextual quick-reply buttons aligned on what the AI just asked
        asyncio.create_task(self._extract_and_send_suggestions(
            ai_response, sans_la_reponse=tableau_vend_la_meche
        ))

        # La voix : soit elle a déjà commencé (première phrase prononcée
        # pendant la rédaction) et il ne reste que la suite à livrer, soit
        # rien n'est parti et on synthétise la réponse entière comme avant.
        if reste_a_dire is not None:
            if not reste_a_dire.done():
                reste_a_dire.set_result(_filter.brut[coupe_ouverture:])
        else:
            asyncio.create_task(self.generate_and_send_audio_chunks(ai_response, coupure=coupure_tour))

        # Le jugement déclaré (<eval>) compte les essais ; la dernière phrase dit
        # si une question reste en attente pour le tour suivant.
        evaluation_declaree = self.skill_prof.lire_reponse(ai_response, self._extract_display_text(ai_response))
        if self.session_mode == "libre":
            self._noter_question_repondue(evaluation_declaree, student_text, exam_context)
            # (08/12/2026) une réponse d'examen jugée ne compte pas pour la question libre restée en attente : elle
            # transformait une mitose ratée en mitose réussie, et le salut suivant n'avait plus rien à reprendre
            examen_ce_tour = (exam_context or getattr(self, "_tour_exam_context", False)
                              or getattr(self, "_tour_aide_question", False))
            self._noter_reponse_libre(evaluation_declaree if not examen_ce_tour else "aucune", ai_response,
                                      self._extract_display_text(ai_response), student_text)
            if not exam_context:
                self._verifier_question_reposee(self._extract_display_text(ai_response))
            self._noter_rappel_libre(evaluation_declaree)
            self._avancer_le_plan(evaluation_declaree if not examen_ce_tour else "aucune", ai_response)
            if evaluation_declaree in ("correct", "partiel", "faux") and not getattr(self, "_tour_aide_question", False):
                self._noter_question_examen(evaluation_declaree)
            self._controler_annees(ai_response)
        # Le professeur animé montre le jugement avant même les mots : bras levés, non de la tête, hochement.
        if evaluation_declaree in ("correct", "partiel", "faux"):
            asyncio.create_task(self.websocket.send_json({"type": "professor_reaction", "evaluation": evaluation_declaree}))
        if self.skill_prof.evenement_parenthese:
            asyncio.create_task(self._signaler_parenthese(dict(self.skill_prof.evenement_parenthese)))
        # Le périmètre du programme, en observation : on note ce qui dépasse,
        # on ne corrige pas encore.
        self._observer_perimetre(ai_response)

        # Add AI response to history — telle que l'élève l'a lue (une langue par groupe) : le modèle relit ses
        # propres tours ; un mélange gardé dans l'historique lui servirait de modèle au tour suivant.
        self._append_history("assistant", une_langue.une_langue(ai_response, ecrit=True))

        # ── Chat-based exercise detection: feed proficiency agent ──
        # Detect if the LLM was evaluating a student answer in conversation
        asyncio.create_task(self._detect_and_record_chat_answer(
            student_text, ai_response, prof_ctx
        ))

        # Réinitialisé à chaque tour : le journal ne doit pas attribuer au tour
        # courant la surface ouverte au tour précédent.
        self._last_resource_surface = None
        media_already_sent = False
        resource_type_for_suggestion = decision.get("resource_type_for_suggestion")
        # Skip auto-suggest for exams - use exam panel system instead (exam_exercise WebSocket messages)
        # Pendant un cours, la question de l'élève se répond DANS le cours
        # (bulle + voix) : une ressource suggérée — ou son repli en tableau —
        # remplaçait le lecteur de cours, qui sortait du plein écran et
        # revenait sur son écran d'accueil « cours déjà validé ».
        if (
            decision.get("auto_present_resource")
            and self.session_mode != "libre"      # (04/12/2026) en libre, c'est le tuteur qui choisit (banque)
            and resource_type_for_suggestion
            and resource_type_for_suggestion != "exam"
            and not course_player_question
        ):
            # Le tableau ne s'efface QU'UNE FOIS la ressource affichée. Le
            # faire avant revenait à parier : quand rien ne venait, l'élève
            # perdait son tableau et ne recevait rien à la place — un panneau
            # vide, et un professeur qui parle de ce qu'on ne voit pas.
            media_already_sent = await self._auto_suggest_resource(
                preferred_resource_type=resource_type_for_suggestion,
            )
            if media_already_sent and self._last_resource_surface == "media":
                await self._masquer_tableau_apres_media()
            else:
                _safe_log(
                    "[Auto Suggest] Aucune ressource ouverte : le tableau reste en place"
                )

        # ── Un tour qui n'est QU'UNE question ne s'écrit pas au tableau ──
        #
        # `force_schema` est vrai à CHAQUE tour de coaching. Une question
        # socratique de deux phrases ne contient donc pas le bloc <ui> exigé :
        # trois relances partaient, puis le repli auto-board recopiait la
        # prose du chat sur le tableau. L'élève voyait s'afficher la question
        # qu'on venait de lui poser — et, quand le modèle cédait à la
        # relance, la réponse avec. Ici on constate ce que le tour est
        # VRAIMENT, une fois la réponse écrite, et on lève l'exigence.
        if should_force_schema and (
            humanisation.tour_purement_socratique(ai_response) or tableau_vend_la_meche
        ):
            _safe_log("[AI Commands] Tour purement socratique : aucun tableau forcé")
            should_force_schema = False

        # Ce que l'oral et le tableau se sont dit — ou pas. Le tour est déjà
        # parti ; le constat sert de rappel au suivant (cf. humanisation.py).
        self._defaut_accord = humanisation.defaut_d_accord(ai_response)
        if self._defaut_accord:
            _safe_log("[AI Commands] Tableau affiché sans annonce orale")

        # ── Execute UI commands (board/schema/draw/exam) ──
        # Text already streamed above, just process the commands.
        # Le tableau qui répondait à la question ne va pas plus loin ; les
        # commandes en clair et le mode de la réponse, eux, continuent.
        self._last_system_prompt = system_prompt
        await self._execute_ai_commands(
            humanisation.sans_les_affichages(ai_response)
            if tableau_vend_la_meche else ai_response,
            suppress_draw=not needs_drawing,
            suppress_media=media_already_sent or course_player_question,
            force_schema=should_force_schema and not course_player_question,
            student_text=student_text,
            suppress_whiteboard=exam_sent or course_player_question,
            exam_context=exam_context,
            force_exam_panel=(not course_player_question and not getattr(self, "_fermeture_examen_ce_tour", False)
                              and (decision.get("primary_mode") == "exam" or resource_type_for_suggestion == "exam"
                                   or getattr(self, "_demande_de_sujet", False))),
            question_sans_reponse=tableau_vend_la_meche,
        )

    async def _tts_and_send(self, text: str, index: int):
        """Deprecated chunk-level entry — kept for backward compatibility."""
        _safe_log(f"[TTS] _tts_and_send deprecated, use generate_and_send_audio_chunks (chunk {index})")
        return

    def _voix_coupee(self, coupure: int) -> bool:
        """(07/12/2026) L'élève a pris la parole depuis que `coupure` a été lue."""
        return getattr(self, "_sans_voix", False) or getattr(self, "_coupure_voix", 0) != coupure

    async def generate_and_send_audio_chunks(self, ai_response: str, coupure: Optional[int] = None):
        """
        Intelligent hybrid TTS pipeline.

        The AI response is split into sentence-level segments. Each segment
        is independently routed (Gemini for short/key Darija phrases, Google
        Cloud ar-XA / fr-FR for the rest) and synthesised in parallel.
        Audio is streamed back to the frontend as successive audio_chunk
        messages so the student starts hearing the first sentence while
        later ones are still being generated.

        No Web Speech API fallback — all audio is server-generated.
        """
        if not ai_response or not ai_response.strip():
            return
        if coupure is None:
            coupure = getattr(self, "_coupure_voix", 0)
        if self._voix_coupee(coupure):
            _safe_log("[TTS] réplique non dite : l'élève a pris la parole")
            return

        lang = self._speech_language_for_tts()
        self._repliques_dites = getattr(self, "_repliques_dites", 0) + 1
        tour = self._repliques_dites

        try:
            await self.websocket.send_json({"type": "processing", "stage": "tts"})
        except Exception:
            pass

        # ── Chemin rapide : flux PCM continu ──────────────────────────
        #
        # Le son part dès les premières syllabes au lieu d'attendre qu'un
        # segment entier soit synthétisé. Si Academy n'est pas joignable ou
        # que son streaming est coupé, on retombe sans bruit sur le chemin
        # historique par segments complets, juste en dessous.
        # (07/12/2026) True aussi quand l'élève a coupé le flux, même avant le premier bloc : avant, ce cas
        # rendait False et la réponse ENTIÈRE repartait par segments — « le prof continue de parler ».
        if await self._send_audio_stream(ai_response, lang, coupure=coupure):
            return

        # Progressive streaming: each segment is launched in parallel server-side
        # and forwarded to the client as soon as it is ready, in reading order.
        #
        # `chunk_index` NUMEROTE CE QUI PART, pas le segment d'origine.
        # `stream_synthesize_segments` saute les segments dont la synthese a
        # echoue, en conservant leur indice de depart : le navigateur recevait
        # donc une file trouee, et il attend forcement le morceau n avant de
        # jouer le n+1.
        #   - segment 0 en echec  -> le morceau d'indice 0 n'arrivait jamais et
        #     la lecture ne demarrait PAS DU TOUT : tour entierement muet ;
        #   - segment du milieu en echec -> la voix s'arretait la et le
        #     navigateur patientait 90 s pour rien.
        # Une numerotation contigue supprime les deux cas.
        envoyes = 0
        try:
            async for i, total, seg in tts_service.stream_synthesize_segments(
                ai_response, language=lang
            ):
                if self._voix_coupee(coupure):
                    break         # l'élève a pris la parole
                try:
                    if not envoyes:
                        self._t_premier_son = time.time()
                    await self.websocket.send_json({
                        "type": "audio_chunk",
                        "chunk_index": envoyes,
                        "total_chunks": total,
                        "audio": seg.audio_b64,
                        "format": seg.mime,
                        "provider": seg.provider,
                        "cached": seg.cached,
                        "language": seg.language,
                        "text": seg.text,
                    })
                    envoyes += 1
                except Exception as e:
                    _safe_log(f"[TTS] Failed to send audio_chunk {i}/{total}: {e}")
                    return
        except Exception as e:
            _safe_log(f"[TTS] stream_synthesize_segments() failed: {e}")

        # Le nombre annonce dans `total_chunks` est une PREVISION : si un
        # segment echoue, il ne sera jamais atteint. Ce message dit combien de
        # morceaux existent reellement, pour que le navigateur sache qu'il a
        # tout entendu au lieu d'attendre un morceau qui ne viendra pas.
        try:
            await self.websocket.send_json({
                "type": "audio_chunks_end",
                "total_chunks": envoyes,
            })
        except Exception:
            pass

        if not envoyes and not self._voix_coupee(coupure):
            _safe_log("[TTS] No segments produced (empty or all failed)")
            self._rattraper_replique_muette(ai_response, tour, coupure)

    # Une réplique restée muette pendant que la voix Kaggle démarre est dite
    # quand elle arrive — si rien ne s'est passé entre-temps et qu'elle n'a pas
    # plus de 3 minutes. Sinon elle reste écrite à l'écran, sans voix.
    _RATTRAPAGE_MAX_S = 180

    def _rattraper_replique_muette(self, texte: str, tour: int, coupure: Optional[int] = None):
        from app.services.kaggle_tts import pilote
        if pilote.etat != "demarrage":
            return
        emise = time.time()

        async def plus_tard():
            if not await pilote.attendre_pret(self._RATTRAPAGE_MAX_S):
                return
            if getattr(self, "_repliques_dites", 0) != tour:
                return                      # le prof a déjà dit autre chose
            if getattr(self, "_derniere_entree_eleve", 0) > emise:
                return                      # l'élève est passé à autre chose
            if coupure is not None and self._voix_coupee(coupure):
                return                      # il a pris la parole
            if time.time() - emise > self._RATTRAPAGE_MAX_S:
                return
            _safe_log(f"[TTS] rattrapage de la réplique muette ({time.time() - emise:.0f} s plus tard)")
            # la voix arrive enfin : la règle refait ses gestes avec elle
            self._t_llm = time.time()
            self._lancer_les_gestes(texte)
            try:
                await self.generate_and_send_audio_chunks(texte, coupure=coupure)
            except Exception as e:
                _safe_log(f"[TTS] rattrapage échoué : {e}")

        asyncio.create_task(plus_tard())

    # Longueurs de l'ouverture prononcée pendant que le LLM écrit encore.
    # En dessous de 30 caractères la phrase ne porte aucun sens ; au-delà de
    # 240 on repaie en synthèse ce qu'on gagne en réactivité.
    #
    # Le blanc qu'on entendait à la couture ouverture / suite ne se corrige PAS
    # en allongeant l'ouverture : il venait du lecteur, qui n'avait que 60 ms
    # d'avance sur le serveur (voir le tampon de gigue dans LearningSession).
    _OUVERTURE_MIN = 30
    _OUVERTURE_MAX = 240

    @staticmethod
    def _fin_de_premiere_phrase(texte: str) -> int:
        """Index de fin de la première phrase complète, 0 s'il n'y en a pas.

        On ne coupe QUE sur une ponctuation forte suivie d'un blanc : couper
        au milieu d'une phrase ferait entendre au prof une intonation de fin
        là où il n'y en a pas, et le morceau suivant repartirait de travers.
        """
        if len(texte) < SessionHandler._OUVERTURE_MIN:
            return 0
        limite = min(len(texte), SessionHandler._OUVERTURE_MAX)
        for i in range(SessionHandler._OUVERTURE_MIN - 1, limite):
            if texte[i] in ".!?:؟" and (i + 1 >= len(texte) or texte[i + 1] in " \n"):
                # La PREMIÈRE frontière, pas la dernière : prendre la dernière
                # de la fenêtre ferait avaler deux phrases à l'ouverture et
                # rendrait exactement l'attente qu'on cherche à supprimer.
                return i + 1
        return 0

    async def _parler_en_deux_temps(
        self, ouverture: str, reste: "asyncio.Future[str]", lang: str, coupure: Optional[int] = None
    ):
        """Prononce l'ouverture tout de suite, la suite dès qu'elle est écrite.

        C'est ce qui fait démarrer la voix PENDANT la génération du texte au
        lieu d'attendre le dernier token. Le serveur ne traite qu'une synthèse
        à la fois, donc les deux appels s'enchaînent sans se disputer le GPU,
        et le lecteur du navigateur colle le second flux au bout du premier.
        """
        try:
            await self.websocket.send_json({"type": "processing", "stage": "tts"})
        except Exception:
            pass

        if coupure is None:
            coupure = getattr(self, "_coupure_voix", 0)
        dite = await self._send_audio_stream(ouverture, lang, coupure=coupure)
        try:
            suite = await reste
        except asyncio.CancelledError:
            raise
        except Exception:
            suite = ""
        if self._voix_coupee(coupure):
            return            # l'élève a pris la parole : la suite n'est pas dite

        if not dite:
            # L'ouverture n'a produit aucun son : rien n'a été entendu, on
            # repasse donc la réponse ENTIÈRE par le chemin historique.
            await self.generate_and_send_audio_chunks(ouverture + suite, coupure=coupure)
            return

        if suite.strip() and not await self._send_audio_stream(suite, lang, coupure=coupure):
            await self.generate_and_send_audio_chunks(suite, coupure=coupure)

    async def _send_audio_stream(self, ai_response: str, lang: str, coupure: Optional[int] = None) -> bool:
        """Diffuse la réponse en PCM continu. Renvoie False si rien n'est parti.

        False signifie « ce chemin n'a produit aucun son » — l'appelant doit
        alors employer le repli par segments. Dès qu'un bloc est parti, on
        renvoie True même si le flux s'interrompt ensuite : rejouer la même
        phrase par un autre chemin la ferait entendre deux fois.
        """
        # (07/12/2026) True aussi quand l'élève a pris la parole, même avant le
        # premier bloc : l'appelant ne doit surtout rien rejouer par segments.
        if coupure is None:
            coupure = getattr(self, "_coupure_voix", 0)
        if self._voix_coupee(coupure):
            return True
        cleaned = tts_service.clean_for_tts(ai_response)
        if not cleaned:
            return False

        ouvert = False
        blocs = 0
        son = [time.time(), ai_response, 0.0, False]        # (début, texte, secondes de son, fini) : la règle s'y cale
        self._sons_du_tour = [*getattr(self, "_sons_du_tour", [])[-3:], son]
        try:
            async for sample_rate, pcm in tts_service.stream_academy_pcm(cleaned, lang):
                if self._voix_coupee(coupure):
                    _safe_log(f"[TTS][flux] coupé par l'élève après {blocs} blocs")
                    break
                if not ouvert:
                    if getattr(self, "_t_entree", 0) and not getattr(self, "_premier_son_note", True):
                        self._premier_son_note = True
                        _safe_log(f"[Appel] premier son du prof à {int((time.time() - self._t_entree) * 1000)} ms "
                                  f"de l'entrée de l'élève")
                    self._t_premier_son = time.time()
                    await self.websocket.send_json({
                        "type": "audio_stream_start",
                        "sample_rate": sample_rate,
                        "channels": 1,
                        "format": "pcm_s16le",
                        # 06/12/2026 : le texte que CE flux prononce — la page s'en sert pour poser le doigt du
                        # tuteur sur la phrase dite (avant, elle la devinait sur toute la réponse à 14 car./s).
                        "texte": cleaned,
                    })
                    ouvert = True
                await self.websocket.send_json({
                    "type": "audio_stream_chunk",
                    "pcm": base64.b64encode(pcm).decode("ascii"),
                })
                blocs += 1
                son[2] += len(pcm) / 2 / max(sample_rate, 1)
            son[3] = blocs > 0
        except Exception as e:
            _safe_log(f"[TTS][flux] interrompu après {blocs} blocs: {e}")

        if ouvert:
            try:
                await self.websocket.send_json({"type": "audio_stream_end"})
            except Exception:
                pass
            _safe_log(f"[TTS][flux] {blocs} blocs envoyés")
        return ouvert or self._voix_coupee(coupure)

    def _speech_language_for_tts(self) -> str:
        """Map the session language to the TTS router input."""
        lang = getattr(self, "language", "mixed") or "mixed"
        if lang in ("fr", "ar", "mixed"):
            return lang
        return "mixed"

    async def _init_session(self, message: dict):
        """Initialize session context from lesson data."""
        _safe_log(f"[Session Init] _init_session called with message keys: {list(message.keys())}")
        self._memoire_seance = None      # nouvelle séance, mémoire neuve
        if not message.get("reprise"):
            self._eleve_fragile = False  # une reprise après coupure garde la douceur de la séance
        self._journal_seance = None      # le bilan de fin de séance part de zéro (services/bilan_seance.py)
        self._bilan_envoye = False
        access_context: Optional[dict] = None
        try:
            from app.services.subject_access_service import canonical_subject_key, subject_access_service

            access_context = subject_access_service.get_context_for_student_id(self.student_id)
            self.allowed_subject_names = access_context.get("subject_names") or []
            self.allowed_subject_keys = {
                canonical_subject_key(name) for name in self.allowed_subject_names if name
            }
        except Exception as exc:
            # REST endpoints remain authoritative. A legacy session keeps
            # working if the additive access migration is not installed yet.
            _safe_log(f"[Session Init] Subject access context unavailable: {exc}")
            self.allowed_subject_names = []
            self.allowed_subject_keys = set()
        # Nouvelle session : remise à zéro franche, comme pour la phase plus
        # bas. La propriété `session_mode` protège les écritures en COURS de
        # séance ; ici l'élève ouvre autre chose, et garder le mode de la
        # session précédente le ferait démarrer dans le mauvais écran.
        self._mode = ModeSession(message.get("mode", "coaching"))
        _safe_log(f"[Session Init] Mode: {self._mode.courant} ({self.session_mode})")
        self.session_context = {
            # mode libre sans matière : aucune (avant « Physique » : toute recherche d'examen restait en physique)
            "subject": message.get("subject") or ("Mes matières" if message.get("mode") == "libre" else "Physique"),
            "chapter_title": message.get("chapter_title", ""),
            "lesson_title": message.get("lesson_title", ""),
            "objective": message.get("objective", ""),
            "scenario": message.get("scenario", ""),
            "student_name": message.get("student_name", "l'étudiant"),
            "proficiency": message.get("proficiency", "intermédiaire"),
            "struggles": message.get("struggles", ""),
            "mastered": message.get("mastered", ""),
            "teaching_mode": message.get("teaching_mode", "Socratique"),
            "course_player_enabled": bool(message.get("course_player_enabled", False)),
        }
        self.course_player_enabled = self.session_context["course_player_enabled"]

        # ── CE QUE LE TUTEUR SAIT DE L'ÉLÈVE ──
        # Le profil de compétences est réutilisé par `get_llm_context` plus
        # bas : il est lu ICI une seule fois et prêté aux deux.
        self._resume_proficiency = None
        try:
            from app.services.briefing_service import pour_eleve
            from app.services.student_proficiency_service import proficiency_service

            self._resume_proficiency = await proficiency_service.get_proficiency_summary(
                self.student_id
            )
            briefing = await pour_eleve(
                self.student_id,
                nom_complet=self.session_context.get("student_name", ""),
                acces=access_context,
                resume_proficiency=self._resume_proficiency,
            )
            self.briefing = briefing.texte
            _safe_log(
                f"[Session Init] Briefing: {len(self.briefing)} car., "
                f"{len(briefing.sections)} section(s)"
            )
        except Exception as exc:
            # Un tuteur sans briefing reste un tuteur ; un tuteur qui ne
            # démarre pas n'est rien.
            _safe_log(f"[Session Init] Briefing indisponible: {exc}")
            self.briefing = ""

        # ── CE QUE LE TUTEUR DOIT FAIRE ──
        # Le moteur de décision existait déjà (`get_adaptive_next_session`) ;
        # son résultat n'allait qu'à une page. Il pilote maintenant la séance.
        self.scenario = ""
        try:
            from app.services.scenario_service import pour_eleve as scenario_pour_eleve

            directive = await scenario_pour_eleve(
                self.student_id, resume_proficiency=self._resume_proficiency
            )
            self.scenario = directive.texte
            self.scenario_sujet = directive.sujet
            self._scenario_alternatives = directive.alternatives

            # Le moteur choisit le mode UNIQUEMENT quand l'élève n'a rien
            # demandé de précis. S'il a ouvert un chapitre, c'est son choix
            # qui commande : lui imposer autre chose serait le pire des
            # tuteurs autonomes — celui qui n'écoute pas.
            if directive and self._scenario_peut_imposer_le_mode(message):
                self._mode.demander(directive.mode, par="tuteur")
                _safe_log(f"[Session Init] Scénario impose le mode {self._mode.courant}")
            elif directive and self._mode.courant == "question":
                _safe_log("[Session Init] Mode /libre conservé malgré la recommandation du scénario")
        except Exception as exc:
            _safe_log(f"[Session Init] Scénario indisponible: {exc}")
            self.scenario = ""
            self.scenario_sujet = ""
            self._scenario_alternatives = ()

        # La progression compte à partir du mode réellement adopté : la faire
        # démarrer ailleurs lui ferait appliquer les critères d'une étape que
        # l'élève n'a pas commencée.
        # Ce que l'élève a montré les séances précédentes compte autant
        # qu'aujourd'hui : sans cette relecture, le bandit repartirait de
        # zéro à chaque connexion et passerait sa vie à explorer.
        try:
            from app.services.teaching_tactics import depuis_historique

            self._bandit = depuis_historique(await self._historique_tactiques())
            classement = self._bandit.classement()
            if classement:
                _safe_log(f"[Tactique] historique: {classement}")
        except Exception as exc:
            _safe_log(f"[Tactique] historique indisponible: {exc}")
            self._bandit = BanditTactiques()
        self._tactique_en_cours = None
        self._tactique_echouee = None

        self._progression = Progression(self._mode.courant, self.scenario_sujet)
        self._alternance = Alternance(
            self.scenario_sujet, list(getattr(self, "_scenario_alternatives", ()))
        )

        # Nouvelle session : on repart d'un état neuf plutôt que de corriger
        # l'ancien. Le mode libre n'a pas de progression — « libre » est un
        # état à part entière, pas la première phase d'un cours.
        if self.session_mode == "coaching":
            self._phase = PhaseLesson(message.get("phase") or "activation")
        else:
            self._phase = PhaseLesson("libre")
        self.language = message.get("language", "mixed")
        self.conversation_history = []
        self.simulation_state = {}
        self.simulation_history = []
        self.simulation_orchestration = {}
        
        # Load lesson resources if lesson_id provided
        lesson_id = message.get("lesson_id")
        _safe_log(f"[Session Init] lesson_id received: {lesson_id}")
        
        # Track lesson progress for coaching mode
        self.lesson_progress = None
        self.lesson_objectives = message.get("learning_objectives", [])
        self.is_resumed_session = False
        
        if lesson_id:
            self.current_lesson_id = lesson_id
            await self._load_lesson_resources(lesson_id)
            
            # Load previous progress for this lesson (coaching mode memory)
            if self.session_mode == "coaching":
                try:
                    self.lesson_progress = await session_progress_service.get_resume_context(
                        student_id=self.student_id,
                        lesson_id=lesson_id
                    )
                    if self.lesson_progress and self.lesson_progress.get("has_previous_progress"):
                        self.is_resumed_session = True
                        # Restore completed objectives from database
                        self._completed_objective_indices = set(
                            index for index in self.lesson_progress.get("objectives_completed", [])
                            if isinstance(index, int) and 0 <= index < len(self.lesson_objectives)
                        )
                        objectives_count = len(self.lesson_objectives) if self.lesson_objectives else 4
                        # Content revisions can add or split objectives. Keep valid
                        # achievements, but align the stored total before resuming.
                        if self.lesson_progress.get("objectives_total") != objectives_count:
                            raw_progress = await session_progress_service.get_lesson_progress(
                                student_id=self.student_id,
                                lesson_id=lesson_id,
                            ) or {}
                            await session_progress_service.create_or_update_progress(
                                student_id=self.student_id,
                                lesson_id=lesson_id,
                                objectives_total=objectives_count,
                                objectives_completed=sorted(self._completed_objective_indices),
                                current_objective_index=next(
                                    (i for i in range(objectives_count)
                                     if i not in self._completed_objective_indices),
                                    objectives_count,
                                ),
                                topics_covered=raw_progress.get("topics_covered", []),
                                key_points_learned=raw_progress.get("key_points_learned", []),
                                last_ai_summary=raw_progress.get("last_ai_summary", ""),
                                status=(
                                    "completed"
                                    if len(self._completed_objective_indices) >= objectives_count
                                    else "in_progress"
                                ),
                            )
                        self._objective_evidence = {}
                        current_objective_index = next(
                            (i for i in range(len(self.lesson_objectives))
                             if i not in self._completed_objective_indices),
                            max(0, len(self.lesson_objectives) - 1),
                        )
                        self.lesson_progress.update({
                            "objectives_completed": sorted(self._completed_objective_indices),
                            "objectives_total": objectives_count,
                            "current_objective_index": current_objective_index,
                            "completion_percent": round(
                                len(self._completed_objective_indices) / max(objectives_count, 1) * 100
                            ),
                            "status": (
                                "completed"
                                if len(self._completed_objective_indices) >= objectives_count
                                else "in_progress"
                            ),
                        })
                        if self.lesson_objectives:
                            self.session_context["objective"] = self.lesson_objectives[current_objective_index]
                        # Restore completion flag
                        self._lesson_completed = (
                            self.lesson_progress.get("status") == "completed"
                            or (self.lesson_objectives and
                                len(self._completed_objective_indices) >= len(self.lesson_objectives))
                        )
                        _safe_log(f"[Session Init] Resuming session: {self.lesson_progress.get('completion_percent', 0)}% complete, objectives completed: {self._completed_objective_indices}, lesson_completed={self._lesson_completed}")
                        
                        # Backfill: if lesson is completed but study_plan_session isn't marked, fix it now
                        if self._lesson_completed:
                            try:
                                from app.supabase_client import get_supabase_admin
                                from app.services.study_plan_service import study_plan_service
                                sb = get_supabase_admin()
                                lesson_row = sb.table("lessons").select("chapter_id").eq("id", lesson_id).execute()
                                if lesson_row.data:
                                    chapter_id = lesson_row.data[0].get("chapter_id")
                                    if chapter_id:
                                        chapter_complete = await session_progress_service.is_chapter_completed(
                                            student_id=self.student_id,
                                            chapter_id=chapter_id,
                                        )
                                        if not chapter_complete:
                                            _safe_log(
                                                "[Session Init][Backfill] Chapter still has lessons to validate"
                                            )
                                            sps_result = None
                                        else:
                                            sps_result = sb.table("study_plan_sessions").select("id, plan_id, status").eq(
                                                "chapter_id", chapter_id
                                            ).neq("status", "completed").order("scheduled_date").limit(1).execute()
                                        if sps_result and sps_result.data:
                                            sps = sps_result.data[0]
                                            plan_row = sb.table("study_plans").select("student_id").eq("id", sps["plan_id"]).execute()
                                            if plan_row.data and plan_row.data[0]["student_id"] == self.student_id:
                                                await study_plan_service.mark_session_completed(
                                                    session_id=sps["id"],
                                                    student_id=self.student_id,
                                                )
                                                _safe_log(f"[Session Init][Backfill] ✅ Marked pending study_plan_session for already-completed lesson")
                            except Exception as bf_err:
                                _safe_log(f"[Session Init][Backfill] Error: {bf_err}")
                    else:
                        # Initialize new progress
                        self._completed_objective_indices = set()
                        self._objective_evidence = {}
                        self._lesson_completed = False
                        if self.lesson_objectives:
                            self.session_context["objective"] = self.lesson_objectives[0]
                        objectives_count = len(self.lesson_objectives) if self.lesson_objectives else 4
                        await session_progress_service.create_or_update_progress(
                            student_id=self.student_id,
                            lesson_id=lesson_id,
                            objectives_total=objectives_count,
                        )
                        _safe_log(f"[Session Init] New session started with {objectives_count} objectives")
                except Exception as e:
                    _safe_log(f"[Session Init] Progress load error (non-fatal): {e}")
                    
        elif self.session_mode in ("libre", "explain"):
            # Libre/Explain mode: load ALL available resources so AI can reference official curriculum
            _safe_log(f"[Session Init] {self.session_mode} mode - loading all available resources")
            await self._load_all_resources()
        else:
            _safe_log("[Session Init] WARNING: No lesson_id provided - resources won't be loaded")

        # Send session_initialized with progress info
        _safe_log(f"[Session Init] Sending session_initialized message to frontend")
        init_message = {
            "type": "session_initialized",
            "phase": self.current_phase,
            "context": self.session_context,
            "learning_objectives": self.lesson_objectives,
            "progress": self.lesson_progress if self.lesson_progress else {
                "is_new_session": True,
                "has_previous_progress": False,
                "objectives_completed": [],
                "objectives_total": len(self.lesson_objectives) if self.lesson_objectives else 4,
                "completion_percent": 0,
            },
            "is_resumed": self.is_resumed_session,
        }
        await self.websocket.send_json(init_message)
        _safe_log(f"[Session Init] session_initialized sent")

        # An authored deck owns the lesson opening, pacing and persistent
        # narration. Keep the socket ready for student interruptions, but do
        # not generate a competing AI introduction or a second TTS stream.
        if self.course_player_enabled:
            # Reconnexion pendant un cours (10/12/2026) : la page renvoie la conversation avec le tuteur ; sans elle,
            # la question suivante de l'élève arrivait à un tuteur qui avait tout oublié.
            if message.get("reprise"):
                repris = self._reprendre_la_conversation(message)
                _safe_log(f"[Session Init] Reprise du cours après coupure : {repris} messages repris")
            _safe_log("[Session Init] Authored course player active; AI opening suppressed")
            return

        # Début de séance libre, noté pour la mémoire longue (heure habituelle de l'élève) ; pas après une reconnexion.
        if self.session_mode == "libre" and not message.get("reprise"):
            try:
                from app.services import suivi_acquis
                suivi_acquis.enregistrer(str(self.student_id), {"evenement": "seance_debut", "type": "libre"})
            except Exception as exc:  # noqa: BLE001
                _safe_log(f"[Mémoire libre] début de séance non noté : {exc}")

        # Reconnexion (audit du 07/12/2026) : la page a perdu le WebSocket et rouvre la MÊME séance. On reprend le fil
        # de la conversation qu'elle renvoie, sans redire bonjour ni relancer une ouverture au tableau.
        if message.get("reprise"):
            repris = self._reprendre_la_conversation(message)
            self._apres_coupure = True       # le cours en cours est à retrouver dans le suivi (voir la préparation)
            _safe_log(f"[Session Init] Reprise après coupure : {repris} messages repris, pas d'ouverture")
            return

        # Stream opening message with tag filtering, single TTS at end
        _safe_log(f"[Session Init] Streaming opening message for phase: {self.current_phase}")
        opening = ""

        try:
            ctx = self.session_context
            # Fetch live proficiency for session opening
            _init_prof = None
            try:
                from app.services.student_proficiency_service import proficiency_service
                _init_prof = await proficiency_service.get_llm_context(
                    self.student_id, summary=getattr(self, "_resume_proficiency", None)
                )
            except Exception:
                pass

            if self.session_mode in ("libre", "explain"):
                system_prompt = self._build_session_system_prompt(prof_ctx=_init_prof)
            else:
                system_prompt = llm_service.build_system_prompt(
                    subject=ctx.get("subject", "Physique"),
                    language=self._prompt_language(),
                    chapter_title=ctx.get("chapter_title", ""),
                    lesson_title=ctx.get("lesson_title", ""),
                    phase=self.current_phase,
                    objective=ctx.get("objective", ""),
                    scenario_context=ctx.get("scenario", ""),
                    student_name=ctx.get("student_name", "l'étudiant"),
                    proficiency=_init_prof["proficiency"] if _init_prof else ctx.get("proficiency", "intermédiaire"),
                    struggles=_init_prof["struggles"] if _init_prof else ctx.get("struggles", "aucune identifiée"),
                    mastered=_init_prof["mastered"] if _init_prof else ctx.get("mastered", "aucun"),
                    teaching_mode=ctx.get("teaching_mode", "Socratique"),
                    user_query=ctx.get("chapter_title", ""),  # Use chapter for initial RAG context
                    adaptation_hints=_init_prof.get("adaptation_hints", "") if _init_prof else "",
                    briefing=self.briefing,
                    scenario=self.scenario,
                )

            # Build opening prompt based on whether this is a resumed session
            if self.is_resumed_session and self.lesson_progress:
                # RESUMED SESSION: Start with recap + mini-diagnostic
                topics_covered = self.lesson_progress.get("topics_covered", [])
                key_points = self.lesson_progress.get("key_points_learned", [])
                last_summary = self.lesson_progress.get("last_ai_summary", "")
                completion = self.lesson_progress.get("completion_percent", 0)
                current_obj_idx = self.lesson_progress.get("current_objective_index", 0)
                
                _next_obj = self.lesson_objectives[current_obj_idx] if current_obj_idx < len(self.lesson_objectives) else 'Continuer'
                recap_context = f"""
L'élève REPREND cette leçon (déjà {completion}% complété).

SUJETS DÉJÀ COUVERTS: {', '.join(topics_covered) if topics_covered else 'Aucun enregistré'}
POINTS CLÉS APPRIS: {', '.join(key_points[:5]) if key_points else 'Non enregistrés'}
DERNIER RÉSUMÉ: {last_summary[:200] if last_summary else 'Pas de résumé'}
PROCHAIN OBJECTIF (index {current_obj_idx}): {_next_obj}

CONSIGNES POUR LA REPRISE:
1. Salue l'élève brièvement: "Content de te revoir !"
2. Fais un BREF rappel textuel (1-2 phrases) de ce qui a été vu la dernière fois.
3. Affiche IMMÉDIATEMENT un tableau <board> RICHE et STRUCTURÉ en rubriques pédagogiques (format obligatoire ci-dessous).
4. Pose UNE question rapide pour vérifier la mémoire (mini-diagnostic).
5. TERMINE par un bloc <suggestions> avec 3 boutons de réponse.

⚠️ STRUCTURE OBLIGATOIRE DU TABLEAU DE RAPPEL — utilise AU MOINS 4 rubriques différentes:

<board>{{"title":"📚 Rappel : {_next_obj}","lines":[
  {{"type":"subtitle","content":"📖 Définition","color":"blue"}},
  {{"type":"box","content":"[Définition précise du concept clé déjà vu]","color":"blue"}},
  {{"type":"subtitle","content":"🔑 Formule / Relation clé","color":"purple"}},
  {{"type":"math","content":"[Formule en LaTeX]"}},
  {{"type":"subtitle","content":"⚠️ Piège à éviter","color":"orange"}},
  {{"type":"note","content":"[Erreur fréquente que les élèves font sur ce point]","color":"orange"}},
  {{"type":"subtitle","content":"📝 À noter dans ton cahier","color":"green"}},
  {{"type":"box","content":"[2-3 points essentiels à retenir pour le BAC]","color":"green"}},
  {{"type":"subtitle","content":"💡 Astuce BAC","color":"purple"}},
  {{"type":"note","content":"[Conseil pratique ou type de question qui tombe]","color":"purple"}}
]}}</board>

RÈGLES STRICTES:
- Tu DOIS inclure AU MINIMUM 4 des 5 rubriques ci-dessus (Définition, Formule, Piège, À noter, Astuce BAC)
- NE te contente PAS de "Définition" + "Interprétation" seulement — c'est trop pauvre pour un rappel utile
- Remplace TOUS les [...] par du contenu réel tiré du programme BAC marocain
- Le rappel doit permettre à l'élève de RÉVISER SANS SON COURS — donne le maximum de valeur
"""
                opening_user_msg = recap_context
            else:
                # NEW SESSION: Standard opening prompts
                # For coaching/lesson phases, ALWAYS open with a structured lesson
                # plan grounded on the cadre de référence (what we will study).
                _lesson_topic = ctx.get('lesson_title') or ctx.get('chapter_title') or 'cette leçon'
                # Extract first name from student_name (registered full_name) for a personal greeting
                _full_name = (self.session_context.get("student_name") or "").strip()
                _first_name = _full_name.split()[0] if _full_name and _full_name != "l'étudiant" else "mon ami"

                # ── PAR QUOI LA SÉANCE COMMENCE ──────────────────────
                #
                # L'ouverture écrivait TOUJOURS `OUVRIR_IMAGE` : la séance
                # démarrait sur une image fixe même quand la leçon portait un
                # laboratoire virtuel que l'élève peut régler lui-même. Les
                # simulations du cours sont d'ailleurs rangées en phase
                # `exploration` ou `application`, jamais en `activation` — la
                # première minute d'une séance n'en ouvrait donc jamais une.
                #
                # L'élève ne réclame pas ce qu'il ignore. L'ordre est celui de
                # ce qu'il peut FAIRE : ce qui se manipule d'abord, ce qui se
                # regarde ensuite, et le tableau en dernier.
                _a_une_simulation = "simulation" in self._available_resource_types()
                _ouverture_tag = "OUVRIR_SIMULATION" if _a_une_simulation else "OUVRIR_IMAGE"
                _ouverture_quoi = (
                    "la SIMULATION que l'élève va manipuler lui-même"
                    if _a_une_simulation
                    else "la ressource d'activation"
                )
                _ouverture_suite = (
                    "4. Donne UNE consigne de MANIPULATION très courte — quel réglage changer, quoi comparer — puis ARRÊTE-TOI : c'est à lui d'agir, et c'est le seul moment où il apprend par lui-même. Ta question de compréhension attend le tour SUIVANT, quand il revient dire ce qu'il a vu."
                    if _a_une_simulation
                    else "4. Pose UNE question d'observation très courte sur ce que l'élève voit."
                )
                _ouverture_regle_7 = (
                    "7. RIEN ne s'écrit au tableau tant qu'il n'a pas manipulé PUIS répondu : le tableau CONCLUT ce qu'il a vu, il ne le précède jamais."
                    if _a_une_simulation
                    else "7. Utilise une simulation interactive dès qu'un exercice visuel correspondant est disponible."
                )

                lesson_plan_opening = f"""Démarre la séance « {_lesson_topic} » en MODE VISUEL.

RÈGLES OBLIGATOIRES :
1. Salue l'élève par son prénom en alphabet arabe, en le transcrivant depuis le profil ({_first_name}), en UNE phrase de 15 mots maximum. Ne recopie pas la forme latine.
2. Écris immédiatement {_ouverture_tag} afin d'afficher {_ouverture_quoi}.
3. Ne donne encore aucun paragraphe de cours et n'affiche pas de plan textuel.
{_ouverture_suite}
5. Termine par trois <suggestions> courtes : deux observations plausibles et « Je ne sais pas ».
6. Après sa réponse, alterne ressource visuelle ou simulation puis question. Limite chaque prise de parole à 2 phrases courtes sauf demande explicite d'explication détaillée.
{_ouverture_regle_7}

But : l'élève observe et agit avant de lire l'explication."""

                opening_prompt = {
                    "activation": lesson_plan_opening,
                    "exploration": lesson_plan_opening,
                    "explanation": lesson_plan_opening,
                    "application": f"Salue l'élève par son prénom en alphabet arabe, transcrit depuis le profil ({_first_name}), en une phrase, écris OUVRIR_SIMULATION et laisse-le agir avant toute explication. Ne recopie pas la forme latine.",
                    "consolidation": f"Félicite l'élève par son prénom en alphabet arabe, transcrit depuis le profil ({_first_name}), en une phrase, écris OUVRIR_SIMULATION puis demande une synthèse très courte. Ne recopie pas la forme latine.",
                    "libre": (
                        f"Salue l'étudiant par son prénom en alphabet arabe, transcrit depuis le profil ({_first_name}). "
                        "Ne recopie pas la forme latine. Dans cet ordre : (1) le salut ; (2) son absence s'il n'était pas "
                        "venu depuis des jours, et son évolution, pour le motiver (si c'est donné plus bas) ; (3) ce qui "
                        "reste à travailler (si c'est donné plus bas) ; (4) un conseil pour bien progresser (donné plus "
                        "bas). Sans rien à reprendre, dis-lui qu'il peut poser n'importe quelle question sur "
                        # 08/12/2026 (l'utilisateur) : la philosophie et l'anglais ne sont pas encore branchés : jamais cités
                        + "، ".join(evolution_eleve.matieres_a_dire(getattr(self, "allowed_subject_names", None) or []))
                        + ". Ne cite JAMAIS la philosophie ni l'anglais. 4 phrases courtes au plus, chaleureux et "
                        "encourageant."
                        + (self._bloc_evolution() if self.current_phase == "libre" else "")
                        + (self._bloc_memoire_ouverture() if self.current_phase == "libre" else "")
                    ),
                }
                opening_user_msg = opening_prompt.get(self.current_phase, lesson_plan_opening)

            # EXPLAIN MODE: inject exam question context into opening
            if self.session_mode == "explain":
                scenario_raw = ctx.get("scenario", "")
                try:
                    import json as _json
                    explain_data = _json.loads(scenario_raw) if scenario_raw else {}
                except Exception:
                    explain_data = {}
                q_content = explain_data.get("questionContent", "")
                q_type = explain_data.get("questionType", "open")
                q_points = explain_data.get("points", 0)
                q_parent = explain_data.get("parentContent", "")
                q_exercise_ctx = explain_data.get("exerciseContext", "")
                q_correction = explain_data.get("correction", "")
                has_answer = explain_data.get("hasAnswer", False)
                # Student artefacts (only present when hasAnswer=True)
                student_answer = (explain_data.get("studentAnswer") or "").strip()
                student_score = explain_data.get("studentScore")
                student_points_max = explain_data.get("studentPointsMax")
                evaluator_feedback = (explain_data.get("evaluatorFeedback") or "").strip()
                student_has_image = bool(explain_data.get("studentHasImage"))

                context_parts = [f"Question ({q_type}, {q_points} pts) : {q_content}"]
                if q_parent:
                    context_parts.append(f"Énoncé parent : {q_parent}")
                if q_exercise_ctx:
                    context_parts.append(f"Contexte de l'exercice : {q_exercise_ctx}")
                q_block = "\n".join(context_parts)

                if has_answer:
                    # ── MODE "APRÈS" — Diagnostique + correctif ──
                    # The AI MUST decorticate the student's specific answer:
                    # cite their phrases, point out missing elements, link to course.
                    score_line = ""
                    if student_score is not None and student_points_max:
                        score_line = f"Note obtenue par l'évaluateur automatique : {student_score}/{student_points_max}\n"

                    student_block = (
                        f"RÉPONSE DE L'ÉLÈVE (à analyser, citer textuellement) :\n«{student_answer}»\n"
                        if student_answer
                        else "L'élève n'a pas écrit de texte (peut-être uniquement un schéma/dessin).\n"
                    )
                    if student_has_image and not student_answer:
                        student_block += "Il a soumis une image (schéma ou photo de copie manuscrite).\n"

                    eval_block = ""
                    if evaluator_feedback:
                        eval_block = f"\nRetour de l'évaluateur automatique (référence interne, NE PAS le citer mot pour mot) :\n{evaluator_feedback}\n"

                    opening_user_msg = f"""L'élève a répondu à une question d'examen et veut comprendre EN PROFONDEUR ses points forts et ses erreurs.

{q_block}

{student_block}{score_line}
Correction officielle : {q_correction}{eval_block}

TU ES UN PROFESSEUR EXPÉRIMENTÉ qui corrige une copie. Ne fais PAS un cours générique — décortique la réponse spécifique de cet élève.

STRUCTURE OBLIGATOIRE (texte HORS des balises) :

1. **Salutation brève** — adresse-toi à l'élève comme un prof bienveillant.

2. **Ce qui fonctionne** ✅ — cite TEXTUELLEMENT entre guillemets une ou deux phrases JUSTES de l'élève et explique pourquoi c'est bon. Si rien n'est juste, dis-le honnêtement mais avec tact.

3. **Ce qui manque ou ce qui est imprécis** ⚠️❌ — pour chaque élément ATTENDU dans la correction officielle :
   - dis si l'élève l'a écrit (cite ses mots) ou pas
   - explique pourquoi c'est important pour la note BAC
   - si l'élève a écrit quelque chose de FAUX, cite la phrase et corrige-la AVEC son explication

4. **Comment rédiger pour avoir tous les points** — donne UNE version modèle ENTIÈREMENT RÉDIGÉE, telle qu'un correcteur BAC l'attend sur la copie d'un élève. Pas un copier-coller de la correction : reformule en utilisant le vocabulaire du cours.

   🚨 EXIGENCE DE RÉDACTION (style copie BAC SVT/PC) — la version modèle DOIT contenir des PHRASES COMPLÈTES avec connecteurs scientifiques, JAMAIS des mots-clés télégraphiques.
   - Comparaison : commence par « On remarque que… », « On constate que… », « On observe que… », « En comparant X et Y, on note que… ».
   - Déduction/conclusion : « On en déduit que… », « Ceci permet de conclure que… », « Par conséquent… », « Il en résulte que… ».
   - Observation/description : « D'après le document N°…, on observe que… », « Le document montre que… ».
   - Justification : « Cela s'explique par le fait que… », « En effet,… », « Car… ».
   - Chaque idée = une phrase complète sujet + verbe + complément. PAS de listes de mots-clés type « mitose, prophase, fuseau ».
   - Si la question demande une COMPARAISON, structure la rédaction en 2 temps : (a) « On remarque que [élément 1] présente … alors que [élément 2] présente … », (b) « On en déduit que … ».
   - Si la question demande d'EXPLIQUER un mécanisme, rédige un paragraphe enchaîné de 3 à 5 phrases, pas une liste à puces sans verbes.

   🧬 EXCEPTION GÉNÉTIQUE — si la question concerne un CROISEMENT (monohybridisme, dihybridisme, test-cross, gènes liés, carte factorielle, F1/F2, échiquier de fécondation) :
   - Ta rédaction texte reste OBLIGATOIRE (« On constate que… », « On en déduit que… »)
   - MAIS elle DOIT être ACCOMPAGNÉE d'un bloc `<ui>{{"actions":[{{"type":"whiteboard","action":"show_board","payload":{{...}}}}]}}</ui>` contenant l'interprétation chromosomique COMPLÈTE — Parents → Génotypes en `\\\\dfrac` → Gamètes → Échiquier de fécondation en `type=table` → Résultats — conformément au PROTOCOLE_GÉNÉTIQUE injecté en haut de ton contexte.
   - JAMAIS de notation ASCII inline type `DO//dø`, `dø/`, `D O / d o` — UNIQUEMENT du LaTeX `\\\\dfrac{{D}}{{d}}\\\\,\\\\dfrac{{O}}{{o}}` (échappement JSON `\\\\dfrac`) dans les cellules du tableau.
   - Le texte parlé décrit ; le tableau VISUALISE. Les deux sont REQUIS.

5. **Concept du cours à retenir** — relie les erreurs à un mécanisme/définition/loi précis. Pas de vague.

6. **Piège typique** — mentionne UN piège que beaucoup d'élèves font sur ce genre de question.

7. **Action suivante concrète** — UNE phrase : que doit-il refaire / réviser maintenant ?

8. **APRÈS** ton texte, mets dans `<board>...</board>` (ou `<ui>` show_board) un tableau comparatif "Ta réponse vs Réponse modèle".

   🚨 RÈGLE CRITIQUE — COMPLÉTUDE DU TABLEAU (ce point a été signalé défaillant) :
   - La colonne « Réponse modèle » du tableau DOIT contenir la RÉPONSE COMPLÈTE RÉDIGÉE — pas un résumé, pas des mots-clés, pas « voir ci-dessus », pas « cf. chat ».
   - Si ta version modèle du point 4 fait 5 phrases, la cellule « Réponse modèle » contient CES 5 PHRASES intégralement (ou réparties sur plusieurs lignes du tableau, une phrase par critère).
   - INTERDIT : cellule qui dit « Idem », « Voir rédaction », « Comme expliqué », « Mêmes éléments », ou qui ne contient qu'un fragment.
   - Si le tableau a 3 lignes (Observation / Déduction / Justification), chaque ligne contient la PHRASE RÉDIGÉE complète correspondante, pas un mot-clé.

   🚨 RÈGLE STYLE — chaque cellule « Réponse modèle » est une PHRASE COMPLÈTE avec connecteur scientifique :
   - ❌ MAUVAIS  : « mitose / prophase / fuseau »
   - ✅ BON     : « On observe que la cellule entre en prophase : les chromosomes se condensent et le fuseau mitotique se met en place. »
   - ❌ MAUVAIS  : « plus rapide / plus lent »
   - ✅ BON     : « On remarque que la réaction A est plus rapide que la réaction B car la concentration en ions H⁺ est plus élevée. »
   - ❌ MAUVAIS  : « Voir réponse modèle ci-dessus » / « Idem » / cellule vide
   - ✅ BON     : la phrase rédigée complète, même si elle apparaît aussi dans le texte chat
   Chaque ligne du tableau traite UN critère DIFFÉRENT — ne JAMAIS répéter le même élément de réponse dans plusieurs lignes.

RÈGLES :
- La RÉDACTION DU MODÈLE (point 4) prime sur la concision : 4 à 7 phrases bien construites pour la version modèle, pas des mots-clés.
- Le reste du texte (points 1-3, 5-7) reste CONCIS : 8 à 12 phrases max au total.
- Tu CITES toujours l'élève entre guillemets « … » avant de critiquer ou féliciter.
- Tu n'utilises PAS de jargon vague (« il faut bien », « c'est important ») — sois précis et technique.
- L'élève peut ensuite poser des questions de suivi."""
                else:
                    # ── MODE "AVANT" — Socratique strict ──
                    # The AI must guide WITHOUT revealing the answer.
                    opening_user_msg = f"""L'élève demande de l'aide AVANT de répondre. Ton rôle : un professeur socratique qui guide SANS jamais donner la réponse.

{q_block}

INTERDICTION ABSOLUE :
- Ne révèle JAMAIS la réponse, ni partiellement, ni en exemple, ni en reformulation.
- Ne dis pas « la réponse est… », ni « il faut répondre que… », ni « la bonne option est… ».
- Pour un QCM/Vrai-Faux/Association : ne désigne aucune lettre/option comme correcte.

STRUCTURE OBLIGATOIRE (texte HORS des balises) :

1. **Reformulation** — « En clair, on te demande de… » dans des mots simples.

2. **Le verbe-clé** — identifie le verbe-action de la consigne (décrire / justifier / comparer / démontrer / déduire / interpréter…) et explique en UNE phrase ce que ce verbe impose comme type de rédaction.

3. **Notions du cours à mobiliser** — liste 2 à 4 notions/définitions/lois/mécanismes nécessaires (sans les appliquer à la question).

4. **Plan vide à remplir** — propose un canevas en étapes numérotées (« Étape 1 : … / Étape 2 : … ») avec ce qu'il faut FAIRE à chaque étape, pas le contenu.

5. **Heuristique selon le type de question** :
   - QCM → comment éliminer les distracteurs (chercher le mot piège, comparer 2 options proches…)
   - Vrai/Faux → chercher un contre-exemple ou une exception
   - Association → identifier le critère discriminant qui distingue les éléments
   - Question ouverte → structure attendue (intro courte → développement → conclusion / déduction)

6. **Question socratique de relance** — termine par UNE question ouverte qui aide l'élève à démarrer (« Avant de te lancer, qu'est-ce que tu observes en premier dans le document ? » ou similaire adapté).

7. **APRÈS** ton texte, mets dans `<board>...</board>` un schéma de la MÉTHODE (étapes visuelles, mind-map des notions à mobiliser, ou tableau « ce que je sais / ce que je dois trouver »).

RÈGLES :
- Sois CONCIS : 6 à 10 phrases max au total dans le texte (hors board).
- Sois ENCOURAGEANT mais EXIGEANT — l'élève doit faire l'effort de chercher.
- Si l'élève insiste pour avoir la réponse, refuse poliment et propose un nouvel indice."""

            messages = [{"role": "user", "content": opening_user_msg}]

            # More tokens for resumed sessions; explain mode: concise but rich
            opening_max_tokens = 1200 if (self.is_resumed_session or self.session_mode == "explain") else 800

            # 🧬 Boost for genetics questions: a full dihybride explain
            # response includes a 4×4 crossing grid (16 cells, each with
            # a \dfrac + phenotype), plus parents / gametes / phenotype
            # sections, plus the pedagogical analysis of the student's
            # answer.  1200 tokens is NOT enough — the <ui> block gets
            # truncated mid-table and the student sees no board at all.
            if self.session_mode == "explain":
                genetics_blob = (opening_user_msg + " " +
                                 (self.session_context.get("examQuestion") or "") + " " +
                                 (self.session_context.get("examCorrection") or "")).lower()
                _GENETICS_HINTS = (
                    "croisement", "échiquier", "echiquier", "dihybrid",
                    "monohybrid", "genotype", "génotype", "gamète", "gamete",
                    "allèle", "allele", "f1 ", "f2 ", "mendel", "brassage",
                    "dominant", "récessif", "recessif", "hérédité", "heredite",
                )
                if any(h in genetics_blob for h in _GENETICS_HINTS):
                    opening_max_tokens = max(opening_max_tokens, 3500)
                    _safe_log(f"[Session Init] Genetics question detected — "
                              f"boosting opening max_tokens to {opening_max_tokens}")

            if self.session_mode == "explain":
                # STREAM explain opening — tokens appear on screen within 1-2 seconds
                opening = ""
                _filter = _StreamTagFilter()
                _safe_log("[Session Init] Streaming explain opening via chat_stream")
                async for token in llm_service.chat_stream(
                    messages=messages,
                    system_prompt=system_prompt,
                    max_tokens=opening_max_tokens,
                    session_type="explain",
                ):
                    opening += token
                    clean = _filter.feed(opening)
                    if clean:
                        await self.websocket.send_json({
                            "type": "ai_response_chunk",
                            "token": clean,
                        })
                tail = _filter.flush(opening)
                if tail:
                    await self.websocket.send_json({
                        "type": "ai_response_chunk",
                        "token": tail,
                    })
                await self.websocket.send_json({"type": "ai_response_done"})
            elif self.session_mode == "libre" and self.current_phase == "libre" and not self.is_resumed_session:
                # 08/12/2026 (l'utilisateur) : l'accueil du mode libre est dit tel quel — court, vrai, sans invention
                from app.services import memoire_libre
                nom_complet = (self.session_context.get("student_name") or "").strip()
                prenom = nom_complet.split()[0] if nom_complet and nom_complet != "l'étudiant" else ""
                opening = memoire_libre.salut(prenom, self._souvenirs())
                self._accueil_propose = memoire_libre.proposition_du_salut(self._souvenirs())
                self._debut_seance_libre = time.time()
                _safe_log("[Session Init] accueil du mode libre dit tel quel, sans le modèle")
                await self._send_ai_response_text(opening)
            else:
                opening = await self._generate_validated_ai_response(
                    messages=messages,
                    system_prompt=system_prompt,
                    max_tokens=opening_max_tokens,
                    expected_structured=(self.session_mode == "coaching" or self.is_resumed_session),
                    context_label=f"opening_{self.session_mode}",
                )
                await self._send_ai_response_text(opening)

        except Exception as e:
            _safe_log(f"[Session Init] ERROR in streaming opening: {type(e).__name__}: {str(e)}")
            import traceback
            traceback.print_exc()
        # (07/12/2026, point 9) IA en panne, ou réponse vide : un salut de secours dans la langue et le mode de la
        # séance (avant : « Bienvenue ! Commençons notre leçon. », en français et pour un cours, même en mode libre).
        if not (opening or "").strip():
            opening = self._salut_de_secours()
            await self._send_ai_response_text(opening)

        if opening:
            self._append_history("assistant", opening)
            _safe_log(f"[Session Init] Opening streamed ({len(opening)} chars)")

            # Execute any AI commands (whiteboard, schemas, media, etc.) in the opening
            try:
                await self._execute_ai_commands(
                    opening,
                    force_schema=(self.session_mode in ("coaching", "explain")),
                )
            except Exception as cmd_err:
                _safe_log(f"[Session Init] Command execution error (non-fatal): {cmd_err}")

            # ── Le filet : la séance s'ouvre sur ce qui se manipule ─────
            #
            # `OUVRIR_SIMULATION` est une consigne donnée au modèle, et un
            # modèle en oublie une — l'élève tombait alors sur un écran nu au
            # premier tour, celui qui décide s'il reste. Le serveur, lui, SAIT
            # ce que la leçon contient : quand rien n'a été ouvert et qu'une
            # simulation existe, il l'ouvre à sa place.
            #
            # `_auto_suggest_resource` retombe seul sur une image si aucune
            # simulation n'est présentable : le filet ne peut pas vider l'écran.
            try:
                if self._faut_ouvrir_la_simulation(opening):
                    _safe_log("[Session Init] Ouverture sans ressource — la simulation part quand même")
                    await self._auto_suggest_resource(preferred_resource_type="simulation")
            except Exception as filet_err:
                _safe_log(f"[Session Init] Filet simulation (non-fatal): {filet_err}")

            # Single TTS on full text (non-blocking, reliable)
            asyncio.create_task(self.generate_and_send_audio_chunks(opening))

    # Types de lignes que le tableau live ne sait PAS rejouer progressivement.
    # Leur présence signe un contenu "figé" (données à consulter d'un bloc)
    # qui doit rester sur le tableau statique.
    #
    # ── L'ensemble est VIDE, et c'est l'aboutissement ──────────────
    #
    # Il a longtemps retenu au tableau STATIQUE tout ce que le tableau en
    # direct ne savait pas rejouer : d'abord les tableaux, les courbes, les
    # cartes mentales et les exercices ; puis, un temps, les figures.
    #
    # Le tableau en direct sait maintenant tout poser. Ce qui s'écrit à la
    # craie s'écrit ; ce qui se lit d'un bloc — un échiquier, un QCM — se
    # pose d'un bloc dans la colonne de gauche, à son tour dans le déroulé ;
    # ce qui est une figure va dans la zone de dessin, à droite. Il n'y a
    # donc plus qu'UN tableau, et cet ensemble n'a plus rien à retenir.
    #
    # On le garde vide plutôt que de le supprimer : `_board_is_live_renderable`
    # nomme encore la question qu'il pose, et un type qui se révélerait
    # irrejouable se réinscrirait ici en une ligne.
    _BOARD_ONLY_LINE_TYPES: set[str] = set()

    @classmethod
    def _board_is_live_renderable(cls, lines: list) -> bool:
        """True when a board can be replayed live WITHOUT losing content.

        Live mode is the default for teaching, but it can only write text-like
        lines. A board containing a table, a curve, a mind map or an interactive
        exercise must stay static — converting it would silently drop exactly
        the content the student needs (échiquier génétique, courbe, QCM…).
        """
        if not lines:
            return False
        has_renderable = False
        for line in lines:
            if not isinstance(line, dict):
                continue
            ltype = str(line.get("type", "text")).lower().strip()
            if ltype in cls._BOARD_ONLY_LINE_TYPES:
                return False
            if ltype != "separator":
                has_renderable = True
        return has_renderable

    async def _send_board_or_live(self, title: str, lines: list, *, context: str = ""):
        """Single exit point for every board the student sees.

        Live ("prof en direct") is the DEFAULT in every mode — libre as well as
        coaching. The static board is kept only when the content cannot be
        written progressively without loss (see _board_is_live_renderable).

        Point de passage unique = bon endroit pour le verrou « pas d'arabe au
        tableau » : tout ce que l'élève voit écrit passe par ici.
        """
        avant = len(lines or [])
        lines = [
            ligne for ligne in (lines or [])
            if not (isinstance(ligne, dict) and _ecrit_en_arabe(ligne.get("content")))
        ]
        if len(lines) < avant:
            _safe_log(
                f"[Board] {avant - len(lines)} ligne(s) en arabe rejetée(s) — "
                f"le tableau s'écrit en français"
            )
        if not lines:
            _safe_log("[Board] Tableau abandonné : plus aucune ligne en français")
            return
        if _ecrit_en_arabe(title):
            title = "Cours en direct"

        # (05/12/2026) Mode libre : la craie ne porte que les mots-clés — lignes courtes, peu de lignes. Le prompt le
        # demande ; ici le garde-fou découpe ou resserre ce qui déborde encore (services/craie_courte.py).
        if getattr(self, "session_mode", "") == "libre":
            from app.services.craie_courte import raccourcir_lignes
            lines, retouches = raccourcir_lignes(lines)
            if retouches:
                _safe_log(f"[Board] craie courte : {retouches} ligne(s) découpée(s), resserrée(s) ou écartée(s)")
            if not lines:
                return

        if self._board_is_live_renderable(lines):
            steps = self._board_lines_to_live_steps(lines)
            if steps:
                _safe_log(
                    f"[AI Commands] Live board (défaut){' — ' + context if context else ''}: "
                    f"{len(steps)} steps"
                )
                await self.websocket.send_json({
                    "type": "whiteboard_live",
                    "title": title,
                    "steps": steps,
                })
                self._remember_mode("whiteboard")
                return

        _safe_log(
            f"[AI Commands] Static board{' — ' + context if context else ''}: "
            f"contenu non rejouable en direct ({len(lines)} lignes)"
        )
        await self.websocket.send_json({
            "type": "whiteboard_board",
            "title": title,
            "lines": lines,
        })
        self._remember_mode("whiteboard")

    @staticmethod
    def _board_lines_to_live_steps(lines: list) -> list:
        """Convert a static board payload into a live teaching script.

        Deterministic fallback: when the student explicitly asked for a live
        explanation but the LLM still produced a `show_board`, we replay that
        board as if the professor were writing it — one line at a time, with
        breathing room between sections instead of everything at once.

        Lines the live board cannot render progressively (table, graph,
        mindmap, diagram, and the interactive exercise types) are dropped:
        those belong to the static board and the caller keeps that path.
        """
        RENDERABLE = {
            "title", "subtitle", "text", "math", "step",
            "box", "note", "tip", "warning", "separator", "illustration",
        }
        steps = []
        for line in lines:
            if not isinstance(line, dict):
                continue
            ltype = str(line.get("type", "text")).lower().strip()
            # Une figure part dans la ZONE DE DESSIN, à droite, pendant que le
            # texte s'écrit à gauche. C'est là toute la différence avec le
            # tableau statique : l'élève voit la figure apparaître au moment
            # où le professeur en parle, et non un bloc déjà fini.
            if ltype == "scientific":
                figure = normalize_scientific_visual(line.get("scientific"))
                if figure is None:
                    continue
                etape = {"action": "figure", "scientific": figure}
                legende = line.get("content")
                if isinstance(legende, str) and legende.strip():
                    etape["say"] = legende.strip()
                steps.append(etape)
                continue
            if ltype == "schema":
                schema_id = str(line.get("schema_id") or "").strip()
                if schema_id not in SCHEMA_IDS:
                    _safe_log(f"[Live] Schéma inconnu ignoré: {schema_id!r}")
                    continue
                etape = {"action": "figure", "schema_id": schema_id}
                legende = line.get("content")
                if isinstance(legende, str) and legende.strip():
                    etape["say"] = legende.strip()
                steps.append(etape)
                continue
            # Un échiquier, une courbe, une carte mentale, un QCM : ces
            # choses ne s'écrivent pas craie par craie, mais elles ne se
            # perdent plus pour autant — le tableau en direct les pose telles
            # quelles, à leur tour dans le déroulé.
            if ltype in _TYPES_EN_BLOC:
                steps.append({"action": "bloc", "line": dict(line)})
                continue
            if ltype not in RENDERABLE:
                continue
            content = line.get("content")
            if not isinstance(content, str) or not content.strip():
                continue
            clean = {"type": ltype, "content": content.strip()}
            if line.get("color"):
                clean["color"] = str(line["color"])
            steps.append({"action": "write", "line": clean})

            # A new section starts: let the previous one settle, like a
            # professor pausing before moving on.
            if ltype in ("title", "subtitle"):
                steps.append({"action": "pause", "duration": 700})

        # Une figure seule vaut un tableau : elle occupe la zone de dessin et
        # se commente. Exiger une ligne écrite renverrait au tableau statique
        # le cas le plus fréquent — « dessine-moi la mitochondrie », sans
        # autre texte que la légende.
        if not any(s["action"] in ("write", "figure", "bloc") for s in steps):
            return []
        return steps

    def _normalize_live_steps(self, payload):
        """Validate/normalize a live-teaching script ("Mode Prof en Direct").

        Accepts {"title": ..., "steps": [...]} or a bare list of steps.
        Step actions: write {line:{type,content,color}}, draw {elements:[...]},
        erase {zone}, pause {duration}, narrate {text}.
        Returns (title, steps) or (None, None) if unusable.
        """
        if isinstance(payload, dict):
            steps = payload.get("steps")
            title = payload.get("title", "Cours en direct")
        elif isinstance(payload, list):
            steps = payload
            title = "Cours en direct"
        else:
            return None, None
        if not isinstance(steps, list) or not steps:
            return None, None

        # Les cinq formes de SVT rejoignent les primitives : le tableau en
        # direct sait les tracer à la craie depuis qu'elles ont quitté le
        # canvas. Les refuser ici les aurait laissées sans aucun rendu.
        drawable_types = {
            "line", "arrow", "rect", "circle", "text", "path",
            "mitochondria", "cell", "nucleus", "dna", "membrane",
        }
        normalized = []
        # Garde-fou superposition : les éléments dessinés s'ACCUMULENT dans la
        # zone de croquis tant qu'aucun erase ne passe. Un script qui enchaîne
        # les croquis sans jamais effacer finit en schémas superposés
        # illisibles — au-delà de ce seuil, on efface d'office avant de
        # dessiner la suite. (Un croquis complet fait typiquement 5-10 éléments.)
        _MAX_ELEMENTS_SANS_ERASE = 12
        drawn_since_erase = 0
        for step in steps:
            if not isinstance(step, dict):
                continue
            action = str(step.get("action", "")).lower().strip()
            # Tolerate common synonyms the LLM might emit
            if action in {"text", "ecrire", "write_line"}:
                action = "write"
            elif action in {"dessiner", "sketch"}:
                action = "draw"
            elif action in {"effacer", "clear", "wipe"}:
                action = "erase"
            elif action in {"wait", "attendre"}:
                action = "pause"
            elif action in {"say", "speak", "explain", "parler"}:
                action = "narrate"
            elif action in {"question", "quiz", "check", "checkpoint"}:
                action = "ask"
            elif action in {"focus", "zoom_in", "zoom_out", "dezoom", "unzoom"}:
                action = "zoom"
            elif action in {"scientific", "schema", "simulation", "visuel"}:
                action = "figure"
            elif action in {"table", "tableau", "qcm", "mindmap", "graph", "carte"}:
                action = "bloc"

            if action == "bloc":
                # Un échiquier, une courbe, un QCM. Le type doit être connu :
                # une ligne inventée n'aurait aucun rendu et disparaîtrait.
                ligne = step.get("line") if isinstance(step.get("line"), dict) else None
                if ligne is None and isinstance(step.get("payload"), dict):
                    ligne = step["payload"]
                if not isinstance(ligne, dict):
                    continue
                ltype = str(ligne.get("type", "")).lower().strip()
                if ltype not in _TYPES_EN_BLOC:
                    _safe_log(f"[Live] Bloc de type inconnu ignoré: {ltype!r}")
                    continue
                etape = {"action": "bloc", "line": dict(ligne)}
                dit = step.get("say") or step.get("narration")
                if isinstance(dit, str) and dit.strip():
                    etape["say"] = dit.strip()
                normalized.append(etape)
                continue

            if action == "figure":
                # La figure traverse exactement la même porte que sur le
                # tableau statique : normalisation déclarative puis contrôle
                # de qualité. Un moteur ne reçoit jamais autre chose.
                schema_id = str(step.get("schema_id") or "").strip()
                if schema_id:
                    if schema_id not in SCHEMA_IDS:
                        _safe_log(f"[Live] Schéma inconnu ignoré: {schema_id!r}")
                        continue
                    etape = {"action": "figure", "schema_id": schema_id}
                    dit = step.get("say") or step.get("narration")
                    if isinstance(dit, str) and dit.strip():
                        etape["say"] = dit.strip()
                    normalized.append(etape)
                    self._noter_visuel_affiche(schema_id)
                    continue
                figure = normalize_scientific_visual(step.get("scientific") or step.get("payload"))
                if figure is None:
                    _safe_log("[Live] Figure invalide ignorée")
                    continue
                quality = scientific_visual_quality(figure)
                if not quality["acceptable"]:
                    _safe_log(
                        f"[Live] Figure refusée par la porte de qualité "
                        f"(score={quality['score']}): {quality['issues']}"
                    )
                    continue
                etape = {"action": "figure", "scientific": figure}
                # `say` est ce que le professeur PRONONCE en montrant la
                # figure : la darija y est chez elle, contrairement à ce qui
                # s'écrit au tableau.
                dit = step.get("say") or step.get("narration")
                if isinstance(dit, str) and dit.strip():
                    etape["say"] = dit.strip()
                normalized.append(etape)
                # Une scène du catalogue est identifiée ; une figure générée ne
                # l'est pas, et n'a donc rien à retenir — deux `roughsvg`
                # successifs ne sont pas la même image.
                self._noter_visuel_affiche(figure.get("presetId") or figure.get("model"))
                continue

            if action == "write" or (not action and isinstance(step.get("content"), str)):
                line = step.get("line") if isinstance(step.get("line"), dict) else None
                if line is None and isinstance(step.get("content"), str):
                    line = {k: v for k, v in step.items() if k in ("type", "content", "color")}
                if not isinstance(line, dict):
                    continue
                content = line.get("content")
                if not isinstance(content, str) or not content.strip():
                    continue
                # Le tableau s'écrit en français : une ligne en arabe est
                # rejetée, pas affichée. L'élève recopie ce tableau.
                if _ecrit_en_arabe(content):
                    _safe_log(f"[Live] Ligne écrite en arabe rejetée: {content[:60]!r}")
                    continue
                clean_line = {"type": str(line.get("type", "text")).lower(), "content": content.strip()}
                if line.get("color"):
                    clean_line["color"] = str(line["color"])
                write_step = {"action": "write", "line": clean_line}
                # `say` : phrase que le professeur prononce en écrivant cette
                # ligne. Sans elle, le frontend transcrit la ligne elle-même,
                # ce qui donne une lecture correcte mais plus mécanique.
                say = step.get("say") or step.get("narration")
                if isinstance(say, str) and say.strip():
                    write_step["say"] = say.strip()
                normalized.append(write_step)
            elif action == "draw":
                elements = step.get("elements")
                if isinstance(elements, dict):
                    elements = [elements]
                if not isinstance(elements, list):
                    continue
                clean_els = [
                    el for el in elements
                    if isinstance(el, dict) and str(el.get("type", "")).lower() in drawable_types
                ]
                # Les `label` sont peints sur le croquis : en arabe, on retire
                # l'étiquette et on garde la forme — une flèche sans nom reste
                # utile, une flèche annotée en arabe ne l'est pas.
                for el in clean_els:
                    for champ in ("label", "text"):
                        if _ecrit_en_arabe(el.get(champ)):
                            _safe_log(f"[Live] Label arabe retiré: {el.get(champ)!r}")
                            el.pop(champ, None)
                if clean_els:
                    if drawn_since_erase >= _MAX_ELEMENTS_SANS_ERASE:
                        _safe_log(
                            f"[Live] {drawn_since_erase} éléments dessinés sans erase — "
                            "effacement automatique du croquis pour éviter la superposition"
                        )
                        normalized.append({"action": "erase", "zone": "draw"})
                        drawn_since_erase = 0
                    drawn_since_erase += len(clean_els)
                    draw_step = {"action": "draw", "elements": clean_els}
                    # `say` : le professeur commente le croquis pendant le
                    # tracé (même mécanique vocale que sur les lignes écrites).
                    say = step.get("say") or step.get("narration")
                    if isinstance(say, str) and say.strip():
                        draw_step["say"] = say.strip()
                    normalized.append(draw_step)
            elif action == "erase":
                zone = str(step.get("zone", "all")).lower().strip()
                zone = zone if zone in ("text", "draw", "all") else "all"
                if zone in ("draw", "all"):
                    drawn_since_erase = 0
                normalized.append({"action": "erase", "zone": zone})
            elif action == "pause":
                try:
                    duration = int(step.get("duration", 900))
                except (TypeError, ValueError):
                    duration = 900
                normalized.append({"action": "pause", "duration": max(200, min(8000, duration))})
            elif action == "narrate":
                # `narrate` s'AFFICHE (bulle du tableau) : même règle que les
                # lignes écrites. Le commentaire parlé, lui, est dans le chat.
                text = step.get("text") or step.get("content") or ""
                if isinstance(text, str) and text.strip() and not _ecrit_en_arabe(text):
                    normalized.append({"action": "narrate", "text": text.strip()})
            elif action == "ask":
                # Question de compréhension : le tableau S'ARRÊTE et attend la
                # réponse de l'élève avant de dérouler la suite du script.
                # Question et options sont LUES À L'ÉCRAN par l'élève : en
                # français, donc, comme le reste du tableau.
                text = step.get("text") or step.get("question") or step.get("content") or ""
                if isinstance(text, str) and text.strip() and not _ecrit_en_arabe(text):
                    ask_step = {"action": "ask", "text": text.strip()}
                    options = step.get("options") or step.get("suggestions") or step.get("choices")
                    if isinstance(options, list):
                        clean_opts = [
                            str(o).strip() for o in options
                            if isinstance(o, (str, int, float)) and str(o).strip()
                            and not _ecrit_en_arabe(str(o))
                        ][:4]
                        if clean_opts:
                            ask_step["options"] = clean_opts
                    say = step.get("say")
                    if isinstance(say, str) and say.strip():
                        ask_step["say"] = say.strip()
                    normalized.append(ask_step)
            elif action == "zoom":
                # Zoom du professeur sur une partie du tableau (scale 1 = retour).
                try:
                    scale = float(step.get("scale", 2))
                except (TypeError, ValueError):
                    scale = 2.0
                zoom_step = {"action": "zoom", "scale": max(1.0, min(4.0, scale))}
                target = str(step.get("target", "draw")).lower().strip()
                zoom_step["target"] = "text" if target == "text" else "draw"
                for key in ("x", "y"):
                    value = step.get(key)
                    if isinstance(value, (int, float)):
                        zoom_step[key] = float(value)
                say = step.get("say")
                if isinstance(say, str) and say.strip():
                    zoom_step["say"] = say.strip()
                normalized.append(zoom_step)

        # A usable script must actually write or draw something.
        # ⚠️ Peut désormais échouer parce que TOUTES les lignes étaient en
        # arabe : c'est voulu. Aucun tableau vaut mieux qu'un tableau que
        # l'élève ne peut pas recopier — le chat porte déjà l'explication.
        if not any(s["action"] in ("write", "draw", "figure", "bloc") for s in normalized):
            return None, None
        titre = str(title or "Cours en direct")
        if _ecrit_en_arabe(titre):
            titre = "Cours en direct"
        return titre, normalized

    # ── La parenthèse de prérequis ────────────────────────────────────
    def _proposer_prerequis_du_chapitre(self) -> None:
        """Donne au skill prof les prérequis du chapitre en cours, une fois par
        (matière, titre). Sans chapitre reconnu, rien n'est proposé : on ne
        part pas en parenthèse sur une devinette."""
        ctx = self.session_context or {}
        matiere = str(ctx.get("subject") or "")
        titre = str(ctx.get("chapter_title") or ctx.get("lesson_title") or "")
        cle = (matiere, titre)
        if getattr(self, "_prerequis_cle", None) == cle:
            return
        self._prerequis_cle = cle
        chapitre = None
        try:
            from app.services import prerequis

            chapitre = prerequis.trouver_chapitre(matiere, titre)
            candidats = prerequis.pour_chapitre(matiere, chapitre)
        except Exception as exc:
            _safe_log(f"[Prérequis] carte indisponible: {exc}")
            candidats = []
        self.skill_prof.proposer_prerequis(candidats)
        _safe_log(f"[Prérequis] {matiere} / « {titre[:50]} » → {chapitre or 'chapitre non reconnu'} : "
                  f"{[c.id for c in candidats]}")
        # Le même chapitre sert au périmètre du programme.
        self._chapitre_reconnu = chapitre
        try:
            from app.services import perimetre

            self._bloc_perimetre = perimetre.bloc_prompt(matiere, chapitre)
        except Exception as exc:
            _safe_log(f"[Périmètre] fiche indisponible: {exc}")
            self._bloc_perimetre = ""
        if self._bloc_perimetre:
            _safe_log(f"[Périmètre] fiche injectée pour {chapitre}")
        # Et l'expérience des profs sur ce chapitre : le skill la sert au bon moment.
        try:
            from app.services import experience_profs

            self.skill_prof.proposer_experience(experience_profs.fiche(matiere, chapitre))
        except Exception as exc:
            _safe_log(f"[Expérience] fiche indisponible: {exc}")
            self.skill_prof.proposer_experience(None)

    def _observer_perimetre(self, ai_response: str) -> None:
        """Relit la réponse du tuteur et note les termes hors programme.

        Mode observation : journal et compteur de séance, aucune correction.
        Les listes doivent d'abord faire leurs preuves sur des réponses réelles.
        """
        try:
            from app.services import perimetre

            ctx = self.session_context or {}
            matiere = str(ctx.get("subject") or "")
            chapitre = getattr(self, "_chapitre_reconnu", None)
            texte = self._extract_display_text(ai_response)
            try:
                from app.services import experience_profs

                approximations = experience_profs.detecter(texte, matiere, chapitre)
                if approximations:
                    _safe_log(f"[Expérience] approximation(s) à ne pas reprendre : {[d.terme for d in approximations]}")
                    perimetre.journaliser(approximations, subject=matiere, chapitre=chapitre,
                                          student_id=str(getattr(self, "student_id", "") or ""),
                                          tour=self.skill_prof.tours, chemin=experience_profs.JOURNAL)
            except Exception as exc:
                _safe_log(f"[Expérience] observation impossible: {exc}")
            detections = perimetre.detecter(texte, matiere, chapitre)
            if not detections:
                return
            self._depassements_perimetre = getattr(self, "_depassements_perimetre", 0) + len(detections)
            _safe_log(f"[Périmètre] {len(detections)} terme(s) hors programme ({chapitre or matiere}) : "
                      f"{[d.terme for d in detections]}")
            perimetre.journaliser(detections, subject=matiere, chapitre=chapitre,
                                  student_id=str(getattr(self, "student_id", "") or ""), tour=self.skill_prof.tours,
                                  chemin=perimetre.JOURNAL)
        except Exception as exc:
            _safe_log(f"[Périmètre] observation impossible: {exc}")

    async def _signaler_parenthese(self, evenement: dict) -> None:
        """Une parenthèse vient de s'ouvrir ou de se fermer : l'écran le montre,
        le journal le garde, et la fermeture compte comme une réponse sur le
        prérequis (matière et niveau d'origine) dans l'historique de l'élève."""
        _safe_log(f"[Parenthèse] {evenement}")
        try:
            await self.websocket.send_json({"type": "parenthese", **evenement})
        except Exception as exc:
            _safe_log(f"[Parenthèse] notification impossible: {exc}")
        if evenement.get("etat") != "fermee":
            return
        try:
            from app.services import prerequis
            from app.services.student_proficiency_service import proficiency_service

            p = prerequis.charger().competences.get(evenement["id"])
            await proficiency_service.record_answer(
                student_id=self.student_id,
                subject=p.matiere if p else str(self.session_context.get("subject") or ""),
                topic=f"Prérequis ({evenement['niveau']}) : {evenement['titre']}",
                question_content=p.verification if p else "",
                student_answer="",
                correct_answer=p.rappel if p else "",
                is_correct=bool(evenement.get("reussite")),
                question_type="open",
                score=1.0 if evenement.get("reussite") else 0.0,
                max_score=1.0,
                source="parenthese",
            )
        except Exception as exc:
            _safe_log(f"[Parenthèse] enregistrement impossible: {exc}")

    def _adopter_consigne(self, mode: str) -> None:
        """Réécrit le plan de séance pour l'état courant.

        Appelé à chaque changement de mode ET à chaque changement de sujet :
        laisser une consigne périmée ferait redémarrer le tuteur sur une
        étape franchie, ou sur un chapitre qu'on vient de quitter.
        """
        try:
            from app.services.scenario_service import consigne_de_mode

            self.scenario = consigne_de_mode(
                mode, self.scenario_sujet, self._consigne_tactique(mode)
            )
        except Exception as exc:
            _safe_log(f"[Mode] consigne indisponible: {exc}")

    def _consigne_tactique(self, mode: str) -> str:
        """Choisit COMMENT expliquer, et retient le choix pour l'évaluer.

        Uniquement en mode cours : c'est là qu'on explique. En exercice,
        imposer une forme de raisonnement reviendrait à souffler à l'élève la
        méthode qu'on lui demande justement de choisir.
        """
        if mode != "cours":
            self._tactique_en_cours = None
            return ""

        bandit = getattr(self, "_bandit", None)
        if bandit is None:
            return ""

        # On exclut la tactique qui vient d'échouer : réexpliquer
        # « autrement » est le principe même du retour au cours.
        tactique = bandit.choisir(exclure=self._tactique_echouee)
        self._tactique_en_cours = tactique.cle
        _safe_log(f"[Tactique] {tactique.cle}")
        return tactique.consigne

    def _adopter_mode(self, nouveau: str) -> None:
        """Aligne la séance sur le mode qui vient d'être adopté.

        La consigne suit, et les compteurs repartent de zéro — sans quoi une
        série accumulée dans l'étape précédente ferait franchir la suivante
        immédiatement.

        Un changement de SUJET, lui, ne remet pas les compteurs : l'élève
        reste dans la même étape, et lui reprendre sa série parce que le
        tuteur a changé d'exercice serait une punition sans motif.
        """
        self._adopter_consigne(nouveau)
        # Le suivi de maîtrise est CONSERVÉ à travers les étapes : c'est une
        # connaissance de l'élève, pas un compteur de séance. Ce qu'il a
        # prouvé en cours reste vrai s'il y revient.
        self._progression = Progression(
            nouveau, self.scenario_sujet, suivi=self._progression.suivi
        )

    async def _historique_tactiques(self) -> list:
        """Les réponses passées qui portent une tactique.

        Requête étroite et bornée : deux colonnes, 200 lignes. On la paie une
        fois à l'ouverture, pas à chaque tour.
        """
        from app.supabase_client import get_supabase_admin

        resultat = get_supabase_admin().table("student_answer_history").select(
            "source,is_correct"
        ).eq("student_id", self.student_id).order(
            "created_at", desc=True
        ).limit(200).execute()
        return resultat.data or []

    def _recompenser_tactique(self, reussite: bool) -> None:
        """Note la façon d'expliquer d'après ce que l'élève répond ensuite.

        C'est tout l'apprentissage du bandit : on ne postule pas un « style »
        d'élève, on mesure ce qui a marché pour lui.
        """
        tactique = getattr(self, "_tactique_en_cours", None)
        bandit = getattr(self, "_bandit", None)
        if not tactique or bandit is None:
            return

        bandit.recompenser(tactique, reussite)
        # Retenue seulement en cas d'échec, pour ne pas la rejouer telle
        # quelle à l'explication suivante.
        self._tactique_echouee = None if reussite else tactique
        self._tactique_en_cours = None

    def _alterner_si_besoin(self) -> Optional[str]:
        """Fait tourner le sujet des exercices après quelques répétitions.

        Enchaîner des exercices identiques entraîne à reconnaître un patron ;
        le jour du BAC, on demande de CHOISIR une méthode. L'alternance rend
        la séance un peu plus dure et l'examen nettement plus facile.

        Les sujets viennent des lacunes déjà classées par le moteur : rien
        n'est décidé ici, seulement l'ordre.
        """
        alternance = getattr(self, "_alternance", None)
        if alternance is None:
            return None

        suivant = alternance.enregistrer()
        if not suivant:
            return None

        self.scenario_sujet = suivant
        # La maîtrise est estimée PAR SUJET : sans cette ligne, les réponses
        # sur le nouveau sujet iraient créditer l'ancien, et l'élève
        # passerait en examen sur un chapitre qu'il vient d'ouvrir.
        self._progression.sujet = suivant
        self._adopter_consigne("exercice")
        _safe_log(f"[Alternance] on passe à {suivant}")
        return suivant

    async def _enregistrer_preuve(self, reussite: bool) -> Optional[str]:
        """Une réponse évaluée entre dans la progression, qui peut faire
        changer d'étape.

        C'est la différence entre un tuteur qui démarre bien et un tuteur qui
        fait progresser : le mode ne bouge plus quand le modèle en a envie,
        mais quand l'élève a PROUVÉ quelque chose — deux réussites d'affilée
        pour passer à la pratique, deux erreurs de suite pour revenir sur la
        notion.

        Renvoie le nouveau mode, ou None — le cas de loin le plus fréquent.
        """
        progression = getattr(self, "_progression", None)
        if progression is None:
            return None

        # La tactique employée pour la dernière explication est jugée par
        # cette réponse-ci. Récompenser AVANT de choisir la suivante, sinon
        # le bandit noterait un choix qu'il n'a pas encore fait.
        self._recompenser_tactique(bool(reussite))

        # La preuve est attribuée AVANT toute alternance : elle porte sur
        # l'exercice qui vient d'être résolu, donc sur le sujet courant.
        # Alterner d'abord créditerait la réponse au sujet suivant, que
        # l'élève n'a pas encore vu.
        transition = progression.enregistrer(bool(reussite))

        if transition is None:
            # L'alternance ne concerne que les EXERCICES : elle porte sur la
            # sélection des problèmes, pas sur l'explication. Alterner
            # pendant qu'on installe une notion l'empêcherait au lieu de la
            # consolider.
            if self._mode.courant == "exercice":
                self._alterner_si_besoin()
            return None

        precedent = self._mode.courant
        nouveau = self._mode.demander(transition.mode, par="tuteur")
        if not nouveau:
            # Refus légitime : on ne sort pas d'un examen sur une réponse.
            # La progression, elle, a déjà pris acte — on la remet d'accord
            # avec la session pour qu'elle ne recompte pas depuis un état
            # imaginaire.
            progression.mode = precedent
            _safe_log(f"[Progression] transition {transition.mode} refusée depuis {precedent}")
            return None

        self._adopter_mode(nouveau)
        _safe_log(f"[Progression] {precedent} → {nouveau} ({transition.raison})")
        try:
            await self.websocket.send_json({
                "type": "mode_changed",
                "mode": nouveau,
                "previous": precedent,
                "reason": transition.raison,
                "phase": self.current_phase,
            })
        except Exception as exc:
            _safe_log(f"[Progression] notification impossible: {exc}")
        return nouveau

    async def _appliquer_mode_demande(self, ai_response: str) -> Optional[str]:
        """Exécute le ``<mode>`` de la réponse, s'il y en a un de valide.

        Le DERNIER bloc gagne : si le modèle se ravise dans la même réponse,
        c'est sa conclusion qui compte, pas son premier réflexe.

        Renvoie le nouveau mode, ou None si rien n'a bougé — auquel cas le
        navigateur n'est pas prévenu. Annoncer un changement refusé (mot
        inconnu, sortie d'examen tentée par le tuteur) ferait basculer
        l'écran sans que la session ait suivi.
        """
        if "<mode>" not in ai_response:
            return None

        demande = None
        motif = ""
        for bloc in tag_decoder.extraire(ai_response):
            if bloc.balise != "mode":
                continue
            lu = mode_session.lire_demande(bloc.donnees)
            if lu:
                demande, motif = lu, mode_session.raison(bloc.donnees)

        if not demande:
            _safe_log("[Mode] balise <mode> illisible, mode inchangé")
            return None

        precedent = self._mode.courant
        nouveau = self._mode.demander(demande, par="tuteur")
        if not nouveau:
            _safe_log(f"[Mode] refusé: {precedent} → {demande}")
            return None

        self._adopter_mode(nouveau)
        _safe_log(f"[Mode] {precedent} → {nouveau} ({motif or 'sans raison donnée'})")
        try:
            await self.websocket.send_json({
                "type": "mode_changed",
                "mode": nouveau,
                "previous": precedent,
                "reason": motif,
                # La phase est INCHANGÉE et repart avec : c'est ce qui permet
                # de revenir au cours là où il s'était arrêté.
                "phase": self.current_phase,
            })
        except Exception as exc:
            _safe_log(f"[Mode] notification impossible: {exc}")
        return nouveau

    async def _execute_ai_commands(self, ai_response: str, suppress_draw: bool = False, suppress_media: bool = False, force_schema: bool = False, student_text: str = "", suppress_whiteboard: bool = False, exam_context: bool = False, force_exam_panel: bool = False, question_sans_reponse: bool = False):
        """Detect and execute commands in AI response (media, phase transitions, exercises).

        ``question_sans_reponse`` : ce tour attend la réponse de l'élève, et
        son tableau la donnait — il a été retiré en amont. L'absence de
        tableau est donc VOULUE ici, et le repli automatique ne doit surtout
        pas en fabriquer un (cf. `humanisation.tableau_qui_donne_la_reponse`).
        """
        
        if (exam_context or getattr(self, "_tour_exam_context", False)) and isinstance(self.current_exam_view, dict):
            # (11/12/2026, l'utilisateur) le titre du tableau porte l'exercice, la question, l'année et la session
            try:
                from app.services import numero_au_tableau
                ai_response = numero_au_tableau.numeroter(ai_response, self.current_exam_view)
            except Exception as ex:  # noqa: BLE001
                _safe_log(f"[Tableau] numéro non ajouté : {ex}")
        _safe_log(f"[AI Commands] Checking AI response for commands... (force_schema={force_schema})")
        _safe_log(f"[AI Commands] Response preview: {ai_response[:200]}...")
        # 08/12/2026 : la réponse entière au journal (une ligne), pour vérifier la langue et le style de toute la séance
        _safe_log("[Réponse complète] " + re.sub(r"\s*\n\s*", " ⏎ ", ai_response or "")[:6000])
        self._lancer_les_gestes(ai_response or "")
        tour_etape = getattr(self, "_tour_etape", None) if self.session_mode == "libre" else None
        tableau_du_tuteur = ""
        if tour_etape and not exam_context:
            from app.services import enchainement_cours
            if tour_etape == "explique" and getattr(self, "_tableau_propre", ""):
                # (11/12/2026) son propre tableau, permis ce tour et mis en forme par la séance (`tableau_en_ui`) : il
                # n'est pas « écrit en trop », il s'ouvre après la réponse
                m_tab = re.search(r"<ui>\{.*?\}</ui>\s*$", ai_response or "", re.S)
                if m_tab and '"show_board"' in m_tab.group(0):
                    tableau_du_tuteur, ai_response = m_tab.group(0).strip(), ai_response[:m_tab.start()]
            propre, retire, question = enchainement_cours.nettoyer_reponse(ai_response or "", tour_etape)
            if retire:
                _safe_log(f"[Cours][ALERTE] écrit en trop pendant l'étape ({tour_etape}), non exécuté : {', '.join(retire)}")
            if question:
                _safe_log(f"[Cours][ALERTE] question orale posée malgré la consigne ({tour_etape}) : « {question[:120]} »")
            ai_response = propre + ("\n" + tableau_du_tuteur if tableau_du_tuteur else "")
            if tableau_du_tuteur:
                _safe_log("[Cours] tableau du tuteur gardé : il s'ouvre après la réponse")
        banque_ouverte = False
        self._exercice_ouvert_ce_tour = False
        scene_examen = False   # la scène préparée de la question d'examen est à l'écran : aucun tableau ne la remplace
        # 07/12/2026 (jonglage) : « Vérifier ma réponse » du panneau d'examen demande la correction DANS le panneau
        # (suppress_whiteboard du client). Avant, tout contexte d'examen laissait passer le tableau : il s'ouvrait
        # par-dessus l'examen. « Explication au tableau » n'envoie pas ce drapeau et garde son tableau.
        correction_au_panneau = bool(getattr(self, "_correction_au_panneau", False))
        if self.session_mode == "libre":
            # « Suite » comme dans le cours (04/12/2026) : la réponse a une partie suivante, annoncée par son titre ;
            # l'élève l'obtient d'un clic au lieu de tout recevoir d'un coup.
            m_suite = re.search(r"<suite>(.*?)</suite>", ai_response or "", re.DOTALL)
            titre_suite = re.sub(r"\s+", " ", m_suite.group(1)).strip()[:80] if m_suite else ""
            try:
                await self.websocket.send_json({"type": "suite_disponible", "titre": titre_suite} if titre_suite
                                               else {"type": "suite_disponible", "titre": ""})
            except Exception:  # noqa: BLE001
                pass
        if self.session_mode == "libre":
            from app.services import banque
            # la matière que la réponse nomme dans sa première phrase (« هادي فـ la SVT… ») : garde de la banque
            self._matiere_dite = fiche_libre_mod.matiere_nommee(
                re.split(r"[.!?؟\n]", re.sub(r"<[^>]+>", " ", ai_response or "").strip(), maxsplit=1)[0][:120])
            choix = banque.lire_choix(ai_response)
            self._reponse_du_tour = ai_response  # la simulation ouverte ce tour s'aligne sur elle (manifeste reçu après)
            if not exam_context and self._une_seule_figure_ce_tour():
                if choix:
                    _safe_log(f"[Cours] figure {choix} choisie en plus de celle de la diapositive : non ouverte")
                choix = None
                ai_response = banque.BALISE_MONTRER.sub("", ai_response or "")
                banque_ouverte = not tableau_du_tuteur      # son tableau, permis ce tour, n'est pas supprimé
            if getattr(self, "_animation_examen", None):
                # 06/12/2026 : la scène préparée de la question est déjà ouverte (avant la réponse) ; elle reste à
                # l'écran. Pas d'autre figure, et le tableau attend la suite (<suite>) : il la remplacerait.
                choix = None
                ai_response = banque.BALISE_MONTRER.sub("", ai_response or "")
                banque_ouverte = True
                scene_examen = True
            if exam_context and (choix or self._figure_promise_sans_balise(ai_response))                     and getattr(self, "_banque_proposes", None):
                # 05/12/2026 : l'aide sur une question d'examen peut s'appuyer sur une figure ; le panneau se range
                # (« Retour à l'examen » le rouvre). Avant, la figure choisie n'était jamais ouverte.
                await self.websocket.send_json({"type": "hide_exercise"})
            if choix:
                banque_ouverte = await self._ouvrir_de_la_banque(choix)
            if not banque_ouverte and (choix or self._figure_promise_sans_balise(ai_response)):
                # 05/12/2026 (prod, l'utilisateur : « rien n'est affiché après la troisième question ») : le tuteur
                # dit « شوف هاد la scène » mais oublie <montrer> (2 tours sur 6 au banc) ; la page venait d'être
                # vidée pour la nouvelle notion → écran vide. On ouvre la première figure proposée pour CE tour
                # (déjà rangée par la compétence de la demande) : la voix ne promet jamais un écran vide.
                # Même repli quand l'identifiant écrit n'existe pas (« preset:svt_ch1_glycolyse_etapes », inventé).
                proposes = list(getattr(self, "_banque_proposes", []) or [])
                premier = self._figure_la_plus_proche(
                    proposes, f"{ai_response or ''} {self._demande_a_rapprocher() or ''}",
                    reponse=self._extract_display_text(ai_response or ""))
                if premier:
                    _safe_log(f"[Banque] promesse sans <montrer> : ouverture de {premier}")
                    banque_ouverte = await self._ouvrir_de_la_banque(premier)
                elif proposes:
                    _safe_log("[Banque] promesse sans <montrer> : aucune figure proposée ne parle de ce que dit le "
                              "tuteur — rien d'ouvert (pas de figure d'un autre cours)")
            if not banque_ouverte:
                # 08/12/2026 : la simulation déjà ouverte montre le cas dont parle le tuteur
                sim_active = str((self.simulation_state or {}).get("id") or "")
                if sim_active and sim_active in self.simulation_orchestration:
                    await self._aligner_simulation_sur_la_parole(sim_active, ai_response)
            from app.services import banque_exercices
            choix_ex = banque_exercices.lire_choix(ai_response)
            exercice_ouvert = False
            a_ouvrir, self._exercice_a_ouvrir = getattr(self, "_exercice_a_ouvrir", None), None
            if a_ouvrir and not a_ouvrir.get("national") and not exam_context:
                self._exercices_proposes = [a_ouvrir["id"]]
                exercice_ouvert = await self._ouvrir_exercice_de_la_banque(a_ouvrir["id"])
                _safe_log(f"[Cours] exercice de fin de notion ouvert : {a_ouvrir['id']} ({exercice_ouvert})")
            if choix_ex and not exercice_ouvert and not getattr(self, "_examen_rouvert_ce_tour", False):
                exercice_ouvert = await self._ouvrir_exercice_de_la_banque(choix_ex)
            if (not exercice_ouvert and getattr(self, "_demande_entrainement", False)
                    and "<exam_exercise>" not in (ai_response or "") and getattr(self, "_exercices_proposes", None)
                    and not exam_context):
                # il demandait un exercice, le tuteur l'annonce sans balise (ou avec un identifiant inventé) :
                # le premier de la banque pour CE tour s'ouvre, jamais un exercice écrit au tableau
                _safe_log("[Exercices] demande d'entraînement sans <exercice> valide : premier de la banque")
                exercice_ouvert = await self._ouvrir_exercice_de_la_banque(self._exercices_proposes[0])
            self._demande_entrainement = False
            if exercice_ouvert:
                banque_ouverte = True
            if banque_ouverte:
                # La figure choisie EST le tableau de ce tour : un <ui> écrit en plus l'effacerait.
                suppress_whiteboard = True
        ctx = self.session_context or {}
        sujet_reprise = (
            (student_text or "").strip()
            or self._derniere_demande()
            or str(ctx.get("lesson_title") or ctx.get("chapter_title") or ctx.get("subject") or "").strip()
            or "le contenu pédagogique de la réponse précédente"
        )[:240]
        regle_reprise = (
            f"SUJET À CONSERVER : {sujet_reprise}. "
            "Reprends uniquement le contenu scientifique déjà présent et reste "
            "dans Mathématiques, Physique, Chimie ou SVT. N'introduis aucun "
            "exemple informatique, UML, bibliothèque ou autre domaine. Chaque "
            "ligne utilise les clés `type` et `content` (jamais `text`). "
        )

        # Un tour ne doit être refermé dans le journal qu'après son dernier
        # repli. En particulier, une prose sans <ui> peut encore produire un
        # <live>, réussir une relance structurée ou être convertie en tableau.
        # Journaliser avant ces étapes créerait un faux « rien montré », puis
        # une seconde ligne quand la relance réussit.
        tour_journalise = False

        def _journaliser_tour(actions: list[dict[str, Any]] | None = None) -> None:
            nonlocal tour_journalise
            if tour_journalise or self.session_mode not in ("libre", "explain"):
                return

            envois = list(actions or [])
            # Le moteur de décision peut avoir affiché la ressource juste avant
            # l'analyse de la réponse du modèle. `suppress_media` signifie alors
            # « ne la recouvre pas », pas « rien n'a été montré ».
            surface = getattr(self, "_last_resource_surface", None)
            if banque_ouverte:
                # la figure de la banque est partie : ce n'est pas une promesse non tenue
                envois.append({"action": "show_media",
                               "banque_id": (getattr(self, "_dernier_visuel_libre", None) or {}).get("id")})
            if suppress_media and surface:
                envois.append({
                    "action": "show_media" if surface == "media" else "show_board"
                })

            # la figure du tour d'avant, si la page n'a pas été vidée pour une nouvelle notion
            sur_l_ecran = None
            if not banque_ouverte and not getattr(self, "_sujet_change", False):
                sur_l_ecran = (getattr(self, "_dernier_visuel_libre", None) or {}).get("id")
            libre_journal.noter_tour(
                str(self.student_id),
                ai_response,
                envois,
                mode=self.session_mode,
                deja_a_l_ecran=sur_l_ecran,
            )
            tour_journalise = True

        # Le tuteur décide de ce que l'élève fait maintenant. Traité en
        # PREMIER : les commandes qui suivent (tableau, panneau d'examen)
        # doivent s'exécuter dans le mode que cette réponse vient d'établir.
        await self._appliquer_mode_demande(ai_response)
        # PERF: build system_prompt lazily — it's only needed inside rare retry
        # branches (placeholder / malformed UI JSON). Eager build was causing a
        # duplicate RAG load on EVERY response (visible in logs as a second
        # "[LLM] RAG context loaded" line ≈ 0.5–1 s wasted per turn).
        _cached_system_prompt: list = [None]
        def _get_system_prompt() -> str:
            if _cached_system_prompt[0] is None:
                _cached_system_prompt[0] = self._build_session_system_prompt()
            return _cached_system_prompt[0]
        # Legacy variable kept for minimal diff: only resolves if .__call__ is used.
        class _LazyPrompt:
            def __str__(_self):
                return _get_system_prompt()
        system_prompt = _get_system_prompt  # callable — retries invoke system_prompt()
        
        # Debug: log the raw response around draw commands
        if '<draw>' in ai_response or '[draw]' in ai_response:
            draw_start = ai_response.find('<draw>') if '<draw>' in ai_response else ai_response.find('[draw]')
            if draw_start >= 0:
                _safe_log(f"[AI Commands] Raw draw tag found at position {draw_start}: {repr(ai_response[draw_start:draw_start+100])}")
        
        # Detect AI using placeholder markers instead of actual JSON content
        placeholder_markers = ['[tableau]', '[dessin]', '[schema]', '[board]', '[ui]']
        placeholder_detected = False
        for marker in placeholder_markers:
            if marker in ai_response.lower():
                _safe_log(f"[AI Commands] WARNING: AI used placeholder '{marker}' instead of actual JSON content!")
                placeholder_detected = True
        
        # Auto-correction: if placeholder detected, inject correction message and retry ONCE
        if placeholder_detected and not hasattr(self, '_placeholder_retry_count'):
            self._placeholder_retry_count = 0
        
        if placeholder_detected and self._placeholder_retry_count < 1:
            self._placeholder_retry_count += 1
            _safe_log(f"[AI Commands] Auto-correction: injecting reminder to generate actual JSON (retry {self._placeholder_retry_count}/1)")
            
            # Add AI's faulty response to history
            self.conversation_history.append({"role": "assistant", "content": ai_response})
            
            # Inject correction message
            correction_msg = (
                regle_reprise
                + "ERREUR: tu as utilisé un placeholder. Génère maintenant le "
                "<ui>{...}</ui> complet, sans [ui], [tableau], excuse ni nouveau sujet."
            )
            self.conversation_history.append({"role": "user", "content": correction_msg})
            
            # Retry generation with higher token limit
            try:
                ai_response = ""
                async for token in llm_service.chat_stream(
                    messages=self.conversation_history,
                    system_prompt=getattr(self, '_last_system_prompt', ''),
                    max_tokens=2500,  # Extra tokens for retry
                ):
                    ai_response += token
                
                _safe_log(f"[AI Commands] Retry response preview: {ai_response[:200]}...")
                # Remove the correction exchange from history (keep only the corrected response)
                self.conversation_history = self.conversation_history[:-2]
            except Exception as e:
                _safe_log(f"[AI Commands] Retry failed: {e}")
                self._placeholder_retry_count = 0
        elif placeholder_detected:
            _safe_log(f"[AI Commands] Placeholder detected but retry limit reached")
            self._placeholder_retry_count = 0
        
        # NEW: Unified UI control block — prioritized over legacy tags when present.
        ui_blocks = re.findall(r'<ui>(.*?)</ui>', ai_response, re.DOTALL)
        if not ui_blocks:
            fallback_ui = re.search(r'<ui>(.*)', ai_response, re.DOTALL)
            if fallback_ui:
                ui_blocks = [fallback_ui.group(1)]

        # Existe même sans bloc : la prose pure est précisément le cas que le
        # journal doit voir. `journal_visual_actions` reçoit les replis que le
        # serveur a réellement affichés après une action media/open.
        ui_actions = []
        journal_visual_actions = []

        if ui_blocks:
            def try_fix_ui_json(s):
                """Try to repair a truncated UI control JSON block."""
                # ── First pass: cleanup variants (fences, smart quotes,
                # trailing commas, bare LaTeX backslashes). This fixes the most
                # common LLM issue where \vec{AB}, \parallel, \frac are emitted
                # with single backslashes inside JSON strings.
                for variant in _json_cleanup_variants(s):
                    try:
                        return json.loads(variant)
                    except json.JSONDecodeError:
                        continue
                # Use the most-cleaned variant for downstream truncation repair
                s = _escape_bare_backslashes(
                    _remove_trailing_commas(
                        _normalize_smart_quotes(_strip_md_fence(s))
                    )
                )

                stripped = s.strip()
                if stripped:
                    first_brace = stripped.find('{')
                    last_brace = stripped.rfind('}')
                    if first_brace >= 0 and last_brace > first_brace:
                        try:
                            return json.loads(stripped[first_brace:last_brace + 1])
                        except json.JSONDecodeError:
                            pass

                # Extended suffix combinations for deeply nested structures
                suffixes = [
                    '}',
                    ']}',
                    '"}',
                    '"]}}',
                    '"}]}',
                    '"}]}}',
                    '"}}]}',
                    '"}]}]}',
                    '"}}]}}',
                    '"}]}]}}',
                    '"}}]}]}}',
                    '"}]}}]}}',
                ]
                for suffix in suffixes:
                    try:
                        return json.loads(s + suffix)
                    except json.JSONDecodeError:
                        continue

                # Keep only the JSON object from first { and close any missing quotes/brackets/braces.
                try:
                    start = s.find('{')
                    if start >= 0:
                        candidate = s[start:].strip()
                        if candidate.count('"') % 2 != 0:
                            candidate += '"'
                        open_brackets = candidate.count('[')
                        close_brackets = candidate.count(']')
                        open_braces = candidate.count('{')
                        close_braces = candidate.count('}')
                        candidate += ']' * max(0, open_brackets - close_brackets)
                        candidate += '}' * max(0, open_braces - close_braces)
                        return json.loads(candidate)
                except (json.JSONDecodeError, ValueError):
                    pass

                # Smart truncation: find last complete object
                try:
                    # Count opening/closing brackets and braces
                    open_braces = s.count('{')
                    close_braces = s.count('}')
                    open_brackets = s.count('[')
                    close_brackets = s.count(']')
                    open_quotes = s.count('"')
                    
                    # Build closing sequence
                    closing = ''
                    if open_quotes % 2 != 0:
                        closing += '"'
                    
                    # Close arrays first, then objects
                    closing += ']' * (open_brackets - close_brackets)
                    closing += '}' * (open_braces - close_braces)
                    
                    return json.loads(s + closing)
                except (json.JSONDecodeError, ValueError):
                    pass
                
                # Last resort: truncate to last valid brace
                try:
                    last_brace = s.rfind('}')
                    if last_brace > 0:
                        candidate = s[:last_brace + 1]
                        if candidate.count('"') % 2 != 0:
                            candidate += '"'
                        candidate += ']}'
                        return json.loads(candidate)
                except json.JSONDecodeError:
                    pass
                return None

            for block_idx, ui_json_str in enumerate(ui_blocks):
                ui_json_str = str(ui_json_str).strip().replace('</ui>', '').strip()
                # Fix encoding issues (é -> �)
                if isinstance(ui_json_str, bytes):
                    ui_json_str = ui_json_str.decode('utf-8', errors='replace')
                _safe_log(f"[AI Commands] UI control block detected #{block_idx + 1}: {len(ui_json_str)} chars")
                ui_data = try_fix_ui_json(ui_json_str)

                if not isinstance(ui_data, dict):
                    diag = ""
                    try:
                        json.loads(_strip_md_fence(ui_json_str))
                    except json.JSONDecodeError as e:
                        pos = getattr(e, "pos", 0) or 0
                        start = max(0, pos - 60)
                        end = min(len(ui_json_str), pos + 60)
                        diag = f" | err={e.msg} at pos={pos} ctx=…{ui_json_str[start:end]!r}…"
                    _safe_log(
                        f"[AI Commands][ERROR] Failed to parse UI control JSON "
                        f"block #{block_idx + 1}.{diag} Preview: {ui_json_str[:200]}"
                    )
                    # Last resort: try to extract board content via regex
                    title_match = re.search(r'"title"\s*:\s*"([^"]*)"', ui_json_str)
                    
                    # Try to extract mindmap nodes (mindmapNodes or nodes with level/parent)
                    is_mindmap = '"mindmap"' in ui_json_str or '"mindmapNodes"' in ui_json_str
                    nodes_key = "mindmapNodes" if '"mindmapNodes"' in ui_json_str else "nodes"
                    nodes_match = re.search(rf'"{nodes_key}"\s*:\s*\[', ui_json_str, re.DOTALL)
                    
                    if nodes_match and '"id"' in ui_json_str:
                        # Extract individual node objects with all fields
                        nodes = []
                        node_pattern = r'\{[^{}]*"id"\s*:\s*"([^"]*)"[^{}]*"label"\s*:\s*"([^"]*)"[^{}]*\}'
                        for nm in re.finditer(node_pattern, ui_json_str):
                            node_str = nm.group(0)
                            node_id = nm.group(1)
                            node_label = nm.group(2).strip()
                            # Clean label
                            node_label = re.sub(r'^[-•·]\s*', '', node_label)
                            if len(node_label) > 40:
                                node_label = node_label[:37] + "..."
                            
                            # Extract level
                            level_m = re.search(r'"level"\s*:\s*(\d+)', node_str)
                            level = int(level_m.group(1)) if level_m else 1
                            
                            # Extract parent
                            parent_m = re.search(r'"parent"\s*:\s*"([^"]*)"', node_str)
                            parent = parent_m.group(1) if parent_m else None
                            
                            node = {"id": node_id, "label": node_label, "level": level}
                            if parent:
                                node["parent"] = parent
                            nodes.append(node)
                        
                        if nodes:
                            diagram_title = title_match.group(1) if title_match else "Carte Mentale"
                            
                            # Determine center node
                            center_m = re.search(r'"centerNode"\s*:\s*"([^"]*)"', ui_json_str)
                            center_node = center_m.group(1) if center_m else ""
                            if not center_node:
                                for cn in nodes:
                                    if cn.get("level") == 0:
                                        center_node = cn["id"]
                                        break
                                if not center_node:
                                    center_node = nodes[0]["id"]
                            
                            if is_mindmap or any(n.get("level", 1) == 0 for n in nodes):
                                # Build as mindmap type
                                _safe_log(f"[AI Commands] Regex fallback: extracted mindmap with {len(nodes)} nodes, center={center_node}")
                                lines = [{
                                    "type": "mindmap",
                                    "content": diagram_title,
                                    "centerNode": center_node,
                                    "mindmapNodes": nodes,
                                }]
                            else:
                                # Build as diagram type
                                _safe_log(f"[AI Commands] Regex fallback: extracted diagram with {len(nodes)} nodes")
                                lines = [
                                    {"type": "title", "content": diagram_title},
                                    {"type": "diagram", "content": "", "nodes": nodes, "edges": []}
                                ]
                            
                            ui_actions.append({
                                "type": "whiteboard",
                                "action": "show_board",
                                "payload": {"title": diagram_title, "lines": lines}
                            })
                            continue
                    
                    # Fallback to text extraction
                    content_matches = re.findall(r'"content"\s*:\s*"([^"]*)"', ui_json_str)
                    if title_match and content_matches:
                        _safe_log(f"[AI Commands] Regex fallback: extracted title + {len(content_matches)} content items")
                        lines = [{"type": "title", "content": title_match.group(1)}]
                        for c in content_matches[:10]:
                            lines.append({"type": "text", "content": c})
                        ui_actions.append({
                            "type": "whiteboard",
                            "action": "show_board",
                            "payload": {"title": title_match.group(1), "lines": lines}
                        })
                    continue

                actions = ui_data.get("actions", [])
                if isinstance(actions, dict):
                    actions = [actions]
                elif isinstance(actions, list):
                    actions = actions
                else:
                    actions = [ui_data] if ui_data.get("type") else []

                if not actions and ui_data.get("type"):
                    actions = [ui_data]

                if not actions:
                    _safe_log(f"[AI Commands][WARN] UI block #{block_idx + 1} produced no executable actions. Keys={list(ui_data.keys())}")

                ui_actions.extend([action for action in actions if isinstance(action, dict)])

            _safe_log(f"[AI Commands] UI actions parsed: {len(ui_actions)}")
            if not ui_actions and ui_blocks:
                _safe_log("[AI Commands][WARN] UI control block(s) were present but no valid actions were extracted")
                # Trigger retry if force_schema is True and we have malformed UI blocks
                if force_schema:
                    retry_count = getattr(self, '_ui_parse_retry_count', 0)
                    if retry_count < 2:
                        self._ui_parse_retry_count = retry_count + 1
                        _safe_log(f"[AI Commands] UI parse failed, triggering retry ({self._ui_parse_retry_count}/2)")
                        retry_messages = list(self.conversation_history)
                        retry_messages.append({"role": "assistant", "content": self._sanitize_history_content(ai_response)})
                        retry_messages.append({
                            "role": "user",
                            "content": (
                                regle_reprise
                                +
                                "ERREUR JSON CRITIQUE: Le bloc <ui> est malformé ou tronqué. "
                                "Génère un nouveau bloc <ui> COMPLET avec la STRUCTURE CORRECTE:\n"
                                '<ui>{"actions":[{"type":"whiteboard","action":"show_board","payload":{"title":"Titre","lines":[{"type":"title","content":"..."},{"type":"text","content":"..."}]}}]}</ui>\n'
                                "RÈGLES ESSENTIELLES:\n"
                                '1. "lines" doit être un TABLEAU d\'OBJETS: [{"type":"...", "content":"..."}]\n'
                                '2. Chaque ligne DOIT avoir "type" (title/text/math/step/box) ET "content"\n'
                                "3. NE METS JAMAIS de texte brut dans lines - uniquement des objets JSON\n"
                                "4. Tous les guillemets et accolades doivent être fermés correctement"
                            )
                        })
                        try:
                            retried_response = ""
                            async for token in llm_service.chat_stream(
                                messages=retry_messages,
                                system_prompt=getattr(self, '_last_system_prompt', ''),
                                max_tokens=2400,
                            ):
                                retried_response += token
                            _safe_log(f"[AI Commands] UI parse retry response: {retried_response[:200]}...")
                            self._ui_parse_retry_count = 0
                            await self._execute_ai_commands(
                                retried_response,
                                suppress_draw=suppress_draw,
                                suppress_media=suppress_media,
                                force_schema=True,
                                student_text=student_text,
                                suppress_whiteboard=suppress_whiteboard,
                                exam_context=exam_context,
                                force_exam_panel=force_exam_panel,
                            )
                            return
                        except Exception as e:
                            _safe_log(f"[AI Commands] UI parse retry failed: {e}")
                            self._ui_parse_retry_count = 0
            ui_actions_handled = False

            # Collect all board payloads to merge them into one combined board
            # This prevents multiple show_board actions from replacing each other
            collected_board_payloads = []
            # Une commande de scène doit arriver après son affichage. Le LLM
            # peut demander dans le même bloc « montre puis souligne » ; une
            # émission immédiate serait annulée par le `clear_whiteboard` qui
            # précède encore l'ouverture du tableau.
            collected_scientific_controls = []

            def normalize_board_payload(payload):
                def sanitize_board_text(value, *, inline_math=True):
                    if not isinstance(value, str):
                        return value
                    cleaned = value.strip()
                    # Over-escaped LaTeX ("\\\\ln" in the raw JSON → "\\ln" after
                    # parsing) would reach KaTeX doubled and render literally.
                    cleaned = _collapse_double_backslashes(cleaned)
                    cleaned = re.sub(r'\*\*(.+?)\*\*', r'\1', cleaned)
                    cleaned = re.sub(r'__(.+?)__', r'\1', cleaned)
                    cleaned = re.sub(r'`(.+?)`', r'\1', cleaned)
                    cleaned = re.sub(r'\\\((.+?)\\\)', r'$\1$', cleaned)
                    if not inline_math:
                        cleaned = re.sub(r'\$(.+?)\$', r'\1', cleaned)
                    cleaned = re.sub(r'\s+', ' ', cleaned).strip()
                    return cleaned

                if not isinstance(payload, dict):
                    return None
                lines = payload.get("lines", [])
                if not isinstance(lines, list) or not lines:
                    return None
                normalized_lines = []
                for line in lines:
                    if not isinstance(line, dict):
                        continue
                    normalized = dict(line)
                    if "content" not in normalized and "text" in normalized:
                        normalized["content"] = normalized.pop("text")
                    elif "content" not in normalized:
                        normalized["content"] = ""
                    line_type = str(normalized.get("type", "text")).lower().strip()
                    if line_type == "scientific":
                        scientific = normalize_scientific_visual(normalized.get("scientific"))
                        if scientific is None:
                            _safe_log("[AI Commands][WARN] Invalid scientific visual line ignored")
                            continue
                        quality = scientific_visual_quality(scientific)
                        if not quality["acceptable"]:
                            _safe_log(
                                f"[AI Commands][WARN] Scientific visual rejected by quality gate "
                                f"(score={quality['score']}): {quality['issues']}"
                            )
                            continue
                        normalized["scientific"] = scientific
                    normalized["content"] = sanitize_board_text(
                        normalized.get("content", ""),
                        inline_math=line_type not in {"title", "subtitle"},
                    )
                    if isinstance(normalized.get("label"), str):
                        normalized["label"] = sanitize_board_text(normalized["label"], inline_math=False)
                    if line_type == "table":
                        if isinstance(normalized.get("headers"), list):
                            normalized["headers"] = [sanitize_board_text(h, inline_math=True) for h in normalized["headers"]]
                        if isinstance(normalized.get("rows"), list):
                            normalized_rows = []
                            for row in normalized["rows"]:
                                if isinstance(row, list):
                                    normalized_rows.append([sanitize_board_text(cell, inline_math=True) for cell in row])
                                else:
                                    normalized_rows.append(row)
                            normalized["rows"] = normalized_rows
                    # Normalize mindmap lines — ensure mindmapNodes and centerNode are present
                    if line_type == "mindmap":
                        nodes = normalized.get("mindmapNodes") or normalized.get("nodes") or []
                        center = normalized.get("centerNode") or normalized.get("center_node") or ""
                        if isinstance(nodes, list) and nodes:
                            cleaned_nodes = []
                            for n in nodes:
                                if not isinstance(n, dict):
                                    continue
                                label = str(n.get("label", "")).strip()
                                # Clean label: remove bullet prefixes, limit length
                                label = re.sub(r'^[-•·]\s*', '', label)
                                if len(label) > 40:
                                    label = label[:37] + "..."
                                cleaned_nodes.append({
                                    "id": str(n.get("id", f"n{len(cleaned_nodes)}")),
                                    "label": label,
                                    "level": int(n.get("level", 1)) if str(n.get("level", "")).isdigit() or isinstance(n.get("level"), int) else 1,
                                    **({"parent": str(n["parent"])} if n.get("parent") else {}),
                                    **({"color": str(n["color"])} if n.get("color") else {}),
                                })
                            if cleaned_nodes:
                                normalized["mindmapNodes"] = cleaned_nodes
                                # Auto-detect center node if not specified
                                if not center:
                                    for cn in cleaned_nodes:
                                        if cn.get("level") == 0:
                                            center = cn["id"]
                                            break
                                    if not center:
                                        center = cleaned_nodes[0]["id"]
                                normalized["centerNode"] = center
                                _safe_log(f"[AI Commands] Mindmap normalized: {len(cleaned_nodes)} nodes, center={center}")
                        else:
                            _safe_log(f"[AI Commands][WARN] Mindmap line has no valid nodes")
                    normalized_lines.append(normalized)
                if not normalized_lines:
                    return None
                return {
                    "title": sanitize_board_text(payload.get("title", "Tableau"), inline_math=False),
                    "lines": normalized_lines,
                }

            def normalize_draw_steps(payload):
                if isinstance(payload, dict):
                    steps = payload.get("steps")
                    title = payload.get("title", "Schema")
                elif isinstance(payload, list):
                    steps = payload
                    title = "Schema"
                else:
                    steps = None
                    title = "Schema"

                if not isinstance(steps, list) or not steps:
                    return None, None

                # Ensure each step has an 'elements' array as expected by the frontend
                normalized = []
                for step in steps:
                    if not isinstance(step, dict):
                        continue
                    # Already has elements array — keep as-is
                    if isinstance(step.get("elements"), list) and step["elements"]:
                        normalized.append(step)
                        continue
                    # Convert non-standard step formats to {elements, title, clear}
                    elements = []
                    step_title = step.get("title", "")
                    # If step has 'lines' (board-like format inside draw), convert each line to a text element
                    if isinstance(step.get("lines"), list):
                        y = 30
                        for line in step["lines"]:
                            if isinstance(line, dict):
                                text = line.get("content") or line.get("text") or ""
                                line_type = line.get("type", "text")
                                font_size = 18 if line_type in ("title", "subtitle") else 14
                                color = "#FFD700" if line_type == "title" else "#FFFFFF"
                                elements.append({
                                    "id": f"l{y}",
                                    "type": "text",
                                    "x": 20,
                                    "y": y,
                                    "text": text,
                                    "color": color,
                                    "strokeWidth": 1,
                                    "fontSize": font_size,
                                })
                                y += font_size + 8
                            elif isinstance(line, str):
                                elements.append({
                                    "id": f"l{y}",
                                    "type": "text",
                                    "x": 20,
                                    "y": y,
                                    "text": line,
                                    "color": "#FFFFFF",
                                    "strokeWidth": 1,
                                    "fontSize": 14,
                                })
                                y += 22
                    # If step has other drawable data (points, shapes, etc.)
                    elif isinstance(step.get("points"), list) or step.get("type") in ("line", "arrow", "rect", "circle", "text", "path"):
                        elements.append({**step, "id": step.get("id", "e0"), "color": step.get("color", "#FFFFFF"), "strokeWidth": step.get("strokeWidth", 2)})

                    if elements:
                        normalized.append({
                            "elements": elements,
                            "title": step_title,
                            "clear": step.get("clear", False),
                            "narration": step.get("narration", ""),
                        })

                if not normalized:
                    return None, None
                return title, normalized

            for idx, action in enumerate(ui_actions):
                if not isinstance(action, dict):
                    _safe_log(f"[AI Commands] Skipping invalid UI action at index {idx}: {action!r}")
                    continue

                action_type = str(action.get("type", "")).lower().strip()
                action_name = str(action.get("action", "")).lower().strip()
                payload = action.get("payload") if isinstance(action.get("payload"), (dict, list)) else action
                _safe_log(f"[AI Commands] UI action {idx}: type={action_type} action={action_name}")

                if action_type == "whiteboard":
                    # Allow whiteboard UI action when correcting exam answer (exam_context=True)
                    if suppress_whiteboard and (not exam_context or scene_examen or correction_au_panneau):
                        _safe_log(f"[AI Commands] Whiteboard UI action '{action_name}' suppressed — exam mode active (flow continues to exam fallback)")
                        # Do NOT mark as handled — flow must continue to exam_exercise detection
                        continue
                    if action_name in {"show_schema", "schema", "open_schema"}:
                        schema_id = action.get("schema_id") or (payload.get("schema_id") if isinstance(payload, dict) else None)
                        if schema_id and self._support_interdit_ce_tour(f"Schéma {schema_id}"):
                            ui_actions_handled = True
                        elif schema_id and self._deja_a_l_ecran(schema_id):
                            # Le serveur vient de le poser par le repli du
                            # catalogue ; le modèle le redemande dans le même
                            # tour. Le renvoyer effacerait le tableau pour le
                            # redessiner à l'identique, en pleine phrase.
                            _safe_log(
                                f"[AI Commands] Schéma {schema_id} déjà à l'écran — pas de second envoi"
                            )
                            ui_actions_handled = True
                        elif schema_id:
                            await self.websocket.send_json({"type": "hide_exercise"})
                            await self.websocket.send_json({"type": "hide_media"})
                            await self.websocket.send_json({"type": "clear_whiteboard"})
                            await self.websocket.send_json({
                                "type": "whiteboard_schema",
                                "schema_id": schema_id,
                            })
                            self._noter_visuel_affiche(schema_id)
                            self._remember_mode("whiteboard")
                            journal_visual_actions.append({
                                "action": "show_schema",
                                "schema_id": schema_id,
                            })
                            ui_actions_handled = True
                        else:
                            _safe_log(f"[AI Commands][WARN] whiteboard schema action missing schema_id. action={action!r}")
                    elif action_name in {"show_board", "board"}:
                        board_source = action.get("payload") if isinstance(action.get("payload"), dict) else action.get("board")
                        if not isinstance(board_source, dict):
                            board_source = action
                        board_payload = normalize_board_payload(board_source)
                        if board_payload:
                            collected_board_payloads.append(board_payload)
                            ui_actions_handled = True
                        else:
                            _safe_log(f"[AI Commands][WARN] whiteboard board action had no valid lines/title payload. action={action!r}")
                    elif action_name in {"show_draw", "draw"}:
                        draw_source = action.get("payload") if isinstance(action.get("payload"), (dict, list)) else action.get("draw")
                        if not isinstance(draw_source, (dict, list)):
                            draw_source = action
                        draw_title, draw_steps = normalize_draw_steps(draw_source)
                        if draw_steps:
                            await self.websocket.send_json({"type": "hide_exercise"})
                            await self.websocket.send_json({"type": "hide_media"})
                            await self.websocket.send_json({"type": "clear_whiteboard"})
                            await self.websocket.send_json({
                                "type": "whiteboard_draw",
                                "title": draw_title,
                                "steps": draw_steps,
                            })
                            self._remember_mode("whiteboard")
                            journal_visual_actions.append({"action": "show_draw"})
                            ui_actions_handled = True
                        else:
                            _safe_log(f"[AI Commands][WARN] whiteboard draw action had no valid steps. action={action!r}")
                    elif action_name in {"show_live", "live", "live_board", "teach_live"}:
                        live_source = action.get("payload") if isinstance(action.get("payload"), (dict, list)) else action.get("live")
                        if not isinstance(live_source, (dict, list)):
                            live_source = action
                        live_title, live_steps = self._normalize_live_steps(live_source)
                        if live_steps:
                            await self.websocket.send_json({"type": "hide_exercise"})
                            await self.websocket.send_json({"type": "hide_media"})
                            await self.websocket.send_json({"type": "clear_whiteboard"})
                            await self.websocket.send_json({
                                "type": "whiteboard_live",
                                "title": live_title,
                                "steps": live_steps,
                            })
                            self._remember_mode("whiteboard")
                            journal_visual_actions.append({
                                "action": "show_live",
                                "payload": {"steps": live_steps},
                            })
                            ui_actions_handled = True
                            _safe_log(f"[AI Commands] Live teaching script sent: '{live_title}' ({len(live_steps)} steps)")
                        else:
                            _safe_log(f"[AI Commands][WARN] whiteboard live action had no valid steps. action={action!r}")
                    elif action_name in {"clear", "reset"}:
                        await self.websocket.send_json({"type": "clear_whiteboard"})
                        ui_actions_handled = True
                    elif action_name in {"close", "hide"}:
                        await self.websocket.send_json({"type": "hide_whiteboard"})
                        ui_actions_handled = True

                elif action_type == "media":
                    if action_name in {"open", "show"} and self._support_interdit_ce_tour("Média"):
                        ui_actions_handled = True
                    elif action_name in {"open", "show"}:
                        resource_source = action.get("payload") if isinstance(action.get("payload"), dict) else action
                        resource_type = str(resource_source.get("resource_type", resource_source.get("resource", "image"))).lower().strip()
                        if not resource_type:
                            _safe_log(f"[AI Commands][WARN] media action missing resource_type, defaulting to image. action={action!r}")
                        await self.websocket.send_json({"type": "hide_exercise"})
                        # Même règle qu'au repli automatique : on n'efface pas
                        # le tableau avant de savoir qu'autre chose le
                        # remplace. Sinon l'élève le perd pour rien.
                        ouverte = await self._auto_suggest_resource(
                            preferred_resource_type=(
                                "simulation" if resource_type == "simulation" else "image"
                            ),
                        )
                        if ouverte and self._last_resource_surface == "media":
                            await self._masquer_tableau_apres_media()
                            journal_visual_actions.append({"action": "show_media"})
                        elif ouverte:
                            journal_visual_actions.append({"action": "show_board"})
                        elif resource_type == "simulation":
                            self._noter_simulation_introuvable()
                        ui_actions_handled = True
                    elif action_name in {"close", "hide"}:
                        await self.websocket.send_json({"type": "hide_media"})
                        ui_actions_handled = True

                elif action_type == "simulation":
                    if action_name in {"open", "show"} and self._support_interdit_ce_tour("Simulation"):
                        ui_actions_handled = True
                    elif action_name in {"open", "show"}:
                        ouverte = await self._auto_suggest_resource(
                            preferred_resource_type="simulation",
                        )
                        if ouverte and self._last_resource_surface == "media":
                            await self._masquer_tableau_apres_media()
                            journal_visual_actions.append({"action": "show_media"})
                        elif ouverte:
                            journal_visual_actions.append({"action": "show_board"})
                        else:
                            self._noter_simulation_introuvable()
                        ui_actions_handled = True
                    elif action_name in {"close", "hide"}:
                        await self.websocket.send_json({"type": "hide_media"})
                        ui_actions_handled = True
                    elif action_name in {"control", "manipulate", "command"}:
                        control_source = payload if isinstance(payload, dict) else action
                        command = str(control_source.get("command", "")).strip()
                        parameters = control_source.get("parameters", {})
                        if not isinstance(parameters, dict):
                            parameters = {}
                        guidance_text = str(control_source.get("guidance_text", ""))[:300] or None
                        simulation_id = (
                            control_source.get("simulation_id")
                            or self.simulation_state.get("id")
                            or next(iter(self.simulation_orchestration), None)
                        )

                        orch = self.simulation_orchestration.get(simulation_id, {}) if simulation_id else {}
                        capabilities = orch.get("manifest", {}).get("capabilities", {})
                        allowed_commands = set(capabilities.get("commands", []) or [])
                        # These lifecycle commands are safe for every simulation.
                        allowed_commands.update({"start", "reset", "set_variant", "check", "reveal_hint", "highlight"})

                        if not simulation_id:
                            _safe_log("[AI Commands][WARN] simulation control requested without an active simulation")
                        elif not command or command not in allowed_commands:
                            _safe_log(
                                f"[AI Commands][WARN] rejected simulation command '{command}'. "
                                f"Allowed={sorted(allowed_commands)}"
                            )
                        else:
                            await self._send_simulation_control(
                                simulation_id,
                                command,
                                parameters,
                                guidance_text,
                            )
                            ui_actions_handled = True

                elif action_type == "scientific":
                    if action_name in {"control", "manipulate", "command"}:
                        control_source = payload if isinstance(payload, dict) else action
                        control = normalize_scientific_control(control_source)
                        if control is None:
                            _safe_log(
                                "[AI Commands][WARN] scientific control rejected: "
                                f"{control_source!r}"
                            )
                        else:
                            collected_scientific_controls.append(control)
                            ui_actions_handled = True

                elif action_type == "exercise":
                    if action_name in {"open", "show"}:
                        await self.websocket.send_json({"type": "hide_whiteboard"})
                        await self.websocket.send_json({"type": "hide_media"})
                        await self._auto_suggest_exercise()
                        ui_actions_handled = True
                    elif action_name in {"close", "hide"}:
                        await self.websocket.send_json({"type": "hide_exercise"})
                        ui_actions_handled = True

                elif action_type == "session":
                    if action_name in {"close_all", "close_everything"}:
                        _safe_log("[AI Commands] session close_all received — hiding all resource panels")
                        await self.websocket.send_json({"type": "hide_whiteboard"})
                        await self.websocket.send_json({"type": "hide_media"})
                        await self.websocket.send_json({"type": "hide_exercise"})
                        ui_actions_handled = True
                    elif action_name in {"next_phase", "advance_phase"}:
                        # Close exam panel and other resources before advancing
                        await self.websocket.send_json({"type": "hide_exam_panel"})
                        await self.websocket.send_json({"type": "hide_exercise"})
                        await self._auto_advance_phase()
                        ui_actions_handled = True

            # ── Merge and send all collected board payloads as ONE combined board ──
            if collected_board_payloads:
                merged_title = collected_board_payloads[0]["title"]
                merged_lines = []
                for bp_idx, bp in enumerate(collected_board_payloads):
                    if bp_idx > 0 and bp.get("title") and bp["title"] != merged_title:
                        # Add a separator + subtitle for subsequent boards
                        merged_lines.append({"type": "separator", "content": ""})
                        merged_lines.append({"type": "subtitle", "content": bp["title"]})
                    merged_lines.extend(bp["lines"])
                _safe_log(f"[AI Commands] Merged {len(collected_board_payloads)} board payloads into one ({len(merged_lines)} total lines)")
                # Defense in depth: rewrite any residual ASCII genetics
                # notation (``DO//dø``, ``dø/``) to LaTeX ``\dfrac`` before
                # the board lands on the student's screen.
                merged_lines = _sanitize_genetics_cells(merged_lines)
                await self.websocket.send_json({"type": "hide_exercise"})
                await self.websocket.send_json({"type": "hide_media"})
                await self.websocket.send_json({"type": "clear_whiteboard"})

                await self._send_board_or_live(merged_title, merged_lines, context="<ui> show_board")
                journal_visual_actions.append({
                    "action": "show_board",
                    "payload": {"lines": merged_lines},
                })

            for control in collected_scientific_controls:
                await self.websocket.send_json({
                    "type": "scientific_control",
                    **control,
                })

            # ── Seconde moitié du journal : ce qui est vraiment parti ──
            #
            # Après l'exécution des actions : un `media/open` peut échouer puis
            # descendre vers un preset ou un schéma. Le noter avant cette boucle
            # confondrait encore « geste demandé » et « chose affichée ».
            _journaliser_tour(journal_visual_actions)

            if ui_actions_handled:
                # ── ALWAYS run exam exercise detection even when UI actions
                # were handled.  The AI often emits BOTH a <ui> block (for
                # whiteboard/media) AND an <exam_exercise> tag.  Without
                # this, the early `return` would skip exam detection and
                # leave a stale Chemistry panel visible when the student
                # asked for SVT / Maths / etc.
                exam_ex_match_early = re.search(
                    r'<exam_exercise>(.*?)</exam_exercise>', ai_response, re.DOTALL
                )
                if exam_ex_match_early or (force_exam_panel and not exam_context):
                    _safe_log("[AI Commands] UI actions handled but exam detection still pending — continuing to exam block")
                else:
                    return

        # Support both <draw> and [draw] formats
        draw_data_match = re.search(r'<draw>\s*(\[.*?\])\s*</draw>', ai_response, re.DOTALL)
        if not draw_data_match:
            draw_data_match = re.search(r'<draw>\s*(\[.*)', ai_response, re.DOTALL)
        if not draw_data_match:
            # Support [draw] format (square brackets)
            draw_data_match = re.search(r'\[draw\]\s*(\[.*?\])', ai_response, re.DOTALL)
        if not draw_data_match:
            draw_data_match = re.search(r'\[draw\]\s*(\[.*)', ai_response, re.DOTALL)
        
        lower_response = ai_response.lower()
        
        # ══════════════════════════════════════════════════════════════════════════
        # 0. CLEAR command — must run FIRST before any display commands
        # ══════════════════════════════════════════════════════════════════════════
        if "EFFACER_TABLEAU" in ai_response or "RESET_TABLEAU" in ai_response:
            _safe_log("[AI Commands] EFFACER_TABLEAU/RESET_TABLEAU detected — clearing whiteboard BEFORE new content")
            await self.websocket.send_json({"type": "clear_whiteboard"})

        # ══════════════════════════════════════════════════════════════════════════
        # 1. CONTENT DISPLAY COMMANDS (board, schema, draw)
        # ══════════════════════════════════════════════════════════════════════════
        
        # ── 1a. BOARD detection — structured math/text content for whiteboard ──
        # Suppress whiteboard only if exam exercises were sent AND it's not a correction context
        # When exam_context=True, we're correcting an answer, so allow whiteboard for explanation
        should_suppress_board = suppress_whiteboard and (not exam_context or scene_examen or correction_au_panneau)
        if should_suppress_board:
            _safe_log("[AI Commands] Whiteboard suppressed (figure de la banque, examen ou correction) — skipping board/schema/draw")
        
        # ── 1a-pre. LIVE script tag — professor writes/draws/erases progressively ──
        live_match = re.search(r'<live>(.*?)</live>', ai_response, re.DOTALL)
        if not live_match:
            live_match = re.search(r'<live>(.*)', ai_response, re.DOTALL)
        if live_match and not should_suppress_board:
            live_json_str = live_match.group(1).strip().replace('</live>', '').strip()
            _safe_log(f"[AI Commands] Raw live script JSON length: {len(live_json_str)} chars")
            live_data = self._try_fix_ui_json(live_json_str)
            live_title, live_steps = self._normalize_live_steps(live_data)
            if live_steps:
                await self.websocket.send_json({"type": "hide_exercise"})
                await self.websocket.send_json({"type": "hide_media"})
                await self.websocket.send_json({"type": "clear_whiteboard"})
                await self.websocket.send_json({
                    "type": "whiteboard_live",
                    "title": live_title,
                    "steps": live_steps,
                })
                self._remember_mode("whiteboard")
                _safe_log(f"[AI Commands] Live teaching script sent (tag): '{live_title}' ({len(live_steps)} steps)")
                _journaliser_tour([{"action": "show_live"}])
                return
            else:
                _safe_log("[AI Commands][WARN] <live> tag present but no valid steps could be extracted")

        board_match = re.search(r'<board>(.*?)</board>', ai_response, re.DOTALL)
        if not board_match:
            board_match = re.search(r'<board>(.*)', ai_response, re.DOTALL)
        board_handled = False
        if board_match and not should_suppress_board:
            board_json_str = board_match.group(1).strip().replace('</board>', '').strip()
            _safe_log(f"[AI Commands] Raw board JSON length: {len(board_json_str)} chars")
            
            def try_fix_board_json(s):
                """
                Try several repair strategies on LLM-generated board JSON.
                Uses shared module-level helpers (see _json_cleanup_variants).
                """
                # 1-3. cleanup variants: raw, quotes/commas, LaTeX backslashes
                last_variant = s
                for variant in _json_cleanup_variants(s):
                    last_variant = variant
                    try:
                        return json.loads(variant)
                    except json.JSONDecodeError:
                        continue

                # 4. truncation repair on the most-cleaned variant
                base = last_variant
                for suffix in (']}', '"}]}', '"}}]}', '"]}}', '"}]}}', '}]}', '}'):
                    try:
                        return json.loads(base + suffix)
                    except json.JSONDecodeError:
                        continue
                # Cut at last `}` then close
                last_brace = base.rfind("}")
                if last_brace > 0:
                    candidate = base[: last_brace + 1]
                    if candidate.count('"') % 2 != 0:
                        candidate += '"'
                    for suffix in (']}', '}]}', ''):
                        try:
                            return json.loads(candidate + suffix)
                        except json.JSONDecodeError:
                            continue
                return None
            
            board_data = try_fix_board_json(board_json_str)
            if board_data and isinstance(board_data, dict) and board_data.get("lines"):
                # Normalize lines: AI may use "text" field but frontend expects "content"
                normalized_lines = []
                for line in board_data["lines"]:
                    if isinstance(line, dict):
                        normalized = dict(line)
                        # Map "text" → "content" if "content" is missing
                        if "content" not in normalized and "text" in normalized:
                            normalized["content"] = normalized.pop("text")
                        elif "content" not in normalized:
                            normalized["content"] = ""
                        
                        # Validate and fix table rows: must be array of arrays
                        if normalized.get("type") == "table" and "rows" in normalized:
                            rows = normalized["rows"]
                            if not isinstance(rows, list):
                                # Convert single row to array of rows
                                rows = [rows]
                            
                            MAX_CELL_LEN = 80  # Guard: cells should be keywords, not paragraphs
                            
                            def _clean_cell(c):
                                s = str(c) if c is not None else ""
                                # Truncate if a long paragraph sneaked into a cell
                                if len(s) > MAX_CELL_LEN:
                                    s = s[:MAX_CELL_LEN].rstrip() + "…"
                                return s
                            
                            # Ensure each row is an array
                            fixed_rows = []
                            for row in rows:
                                if isinstance(row, list):
                                    fixed_rows.append([_clean_cell(cell) for cell in row])
                                elif isinstance(row, dict):
                                    fixed_rows.append([_clean_cell(v) for v in row.values()])
                                else:
                                    fixed_rows.append([_clean_cell(row)])
                            normalized["rows"] = fixed_rows
                        
                        # Guard: generic text lines shouldn't contain the entire discussion
                        # (prevent LLM from dumping paragraphs into board content)
                        if normalized.get("type") in ("text", "title", "subtitle", "box", "note", "warning", "tip", "step"):
                            content = normalized.get("content", "")
                            if isinstance(content, str) and len(content) > 400:
                                normalized["content"] = content[:400].rstrip() + "…"
                        
                        normalized_lines.append(normalized)
                
                _safe_log(f"[AI Commands] Board content detected: {board_data.get('title', 'Tableau')} ({len(normalized_lines)} lines)")
                for i, line in enumerate(normalized_lines[:3]):
                    _safe_log(f"[AI Commands]   Line {i}: type={line.get('type')} content={repr(line.get('content', '')[:80])}")

                # Defense in depth: rewrite ASCII genetics (DO//dø) to \dfrac.
                normalized_lines = _sanitize_genetics_cells(normalized_lines)
                await self.websocket.send_json({"type": "hide_media"})
                await self.websocket.send_json({"type": "clear_whiteboard"})

                await self._send_board_or_live(
                    board_data.get("title", "Tableau"), normalized_lines, context="tag <board>"
                )
                board_handled = True
            elif board_data and isinstance(board_data, dict):
                _safe_log(f"[AI Commands][WARN] Board JSON parsed but missing usable 'lines'. Keys: {list(board_data.keys())}")
            else:
                # Re-run a strict parse on the last-cleaned variant so we can
                # pinpoint where the JSON was broken for debugging.
                diag = ""
                try:
                    json.loads(_strip_md_fence(board_json_str))
                except json.JSONDecodeError as e:
                    pos = getattr(e, "pos", 0) or 0
                    start = max(0, pos - 60)
                    end = min(len(board_json_str), pos + 60)
                    diag = f" | err={e.msg} at pos={pos} ctx=…{board_json_str[start:end]!r}…"
                _safe_log(
                    f"[AI Commands][ERROR] Failed to parse board JSON even after "
                    f"fix attempts.{diag} Preview: {board_json_str[:200]}"
                )

        # ── 1. SCHEMA detection (suppressed when exam mode active) ──
        schema_match = re.search(r'<schema>(.*?)</schema>', ai_response, re.DOTALL)
        schema_handled = False
        if schema_match and not board_handled and not should_suppress_board:
            schema_id = schema_match.group(1).strip()
            _safe_log(f"[AI Commands] Schema command detected: {schema_id}")
            await self.websocket.send_json({"type": "hide_media"})
            await self.websocket.send_json({"type": "clear_whiteboard"})
            await self.websocket.send_json({
                "type": "whiteboard_schema",
                "schema_id": schema_id
            })
            self._noter_visuel_affiche(schema_id)
            self._remember_mode("whiteboard")
            schema_handled = True

        # ── 1b. EXAM EXERCISE detection ──
        # Try closed tag first, then fall back to an UNCLOSED tag (truncation
        # or LLM forgot the closing </exam_exercise>). The unclosed variant
        # captures everything until either another opening tag (<ui>, <board>,
        # <schema>, <draw>, <suggestions>) or the end of the response.
        exam_ex_match = re.search(
            r'<exam_exercise>(.*?)</exam_exercise>', ai_response, re.DOTALL
        )
        if not exam_ex_match:
            # Stop at ANY '<' (covers truncated '</exam_exercise' without '>',
            # a following <ui>/<board>/etc., or simple unclosed tag at EOR).
            exam_ex_match = re.search(
                r'<exam_exercise>([^<]*?)(?=<|$)',
                ai_response, re.DOTALL,
            )
            if exam_ex_match:
                _safe_log(
                    "[AI Commands] UNCLOSED <exam_exercise> tag detected — "
                    "recovering content up to next tag / EOR"
                )
        exam_exercises_sent = False
        # Treat empty / whitespace-only tags as no-match so the force_exam_panel
        # cascade can recover using student_text (otherwise we'd fire an empty
        # search, get 0 results, send hide_exam_panel, and the user sees the
        # panel never open even though they clearly asked for a BAC exercise).
        if exam_ex_match and not exam_ex_match.group(1).strip():
            _safe_log(
                "[AI Commands] Empty <exam_exercise> tag — treating as missing "
                "tag so force_exam_panel fallback can recover from student_text"
            )
            exam_ex_match = None
        if exam_ex_match and (getattr(self, "_exercice_ouvert_ce_tour", False)
                              or getattr(self, "_examen_rouvert_ce_tour", False)):
            # 06/12/2026 (l'utilisateur : « il a ouvert deux exercices, de la banque et des examens ») : un seul
            # exercice par tour — celui de la banque, ou l'examen rouvert, est déjà à l'écran
            _safe_log("[AI Commands] <exam_exercise> ignoré : un exercice est déjà ouvert à ce tour")
            exam_ex_match = None
        _cible_examen: dict = {}
        if exam_ex_match:
            exam_query = exam_ex_match.group(1).strip()
            # 07/12/2026 : « notions | 2026 normale partie 1 » — l'année, la session et la partie demandées (balise du
            # tuteur, ou mots de l'élève à ce tour : « deux mille vingt-six, session normale, la partie اللولة »)
            exam_query, _, _cible_txt = exam_query.partition("|")
            exam_query = exam_query.strip() or _cible_txt.strip()
            try:
                from app.services import sujets_national
                _c = sujets_national.annee_session_partie(_cible_txt)
                _e = sujets_national.annee_session_partie(student_text or "")
                _annee = _c["annee"] or _e["annee"]
                if _annee:
                    _cible_examen["annee"] = _annee
                    _cible_examen["session"] = _c["session"] or _e["session"]
                if _c["partie"] or _e["partie"]:
                    _cible_examen["part_filter"] = _c["partie"] or _e["partie"]
                if _cible_examen:
                    _safe_log(f"[AI Commands] Sujet visé : {_cible_examen}")
            except Exception as _ex:  # noqa: BLE001
                _safe_log(f"[AI Commands] année/session non lues : {_ex}")
            # 05/12/2026 : « deck_id:C2 mots-clés » — la compétence visée part à la recherche câblée ; les
            # mots seuls servent à la matière, à la figure et à l'affichage.
            from app.services.examens_cablage import extraire_competence
            from app.services.banque import cle_competence
            exam_requete = exam_query
            _comp_tag, _mots_tag = extraire_competence(exam_query)
            if _comp_tag:
                exam_query = _mots_tag or exam_query
            # Capture the AI's announcement text right before the tag — this often
            # contains the explicit subject name (e.g. "exercice BAC en SVT sur la
            # gestion des déchets") even when the tag content is just a topic.
            exam_pre_text = ai_response[:exam_ex_match.start()][-400:]
            _safe_log(f"[AI Commands] Exam exercise request detected: '{exam_query}'")
            try:
                from app.services.exam_bank_service import exam_bank
                ctx = self.session_context
                subject_hint = ctx.get("subject", None)
                subject_from_user = False
                if subject_hint and subject_hint.lower() in _MATIERES_FICTIVES:
                    subject_hint = None
                elif subject_hint:
                    subject_from_user = True  # Subject explicitly set from session context (coaching mode)
                # 06/12/2026 (banc sur tous les cours) : la compétence écrite par le tuteur dit la matière, mieux que
                # ses mots — « Qr dans un état donné » ne nomme aucune matière, et la banque sépare Physique et Chimie.
                if not subject_hint and _comp_tag:
                    from app.services.examens_cablage import cablage as _cablage
                    _cab = _cablage()
                    subject_hint = _cab.sujet_du_chapitre(_comp_tag.split("/")[0]) if _cab else None
                    if subject_hint:
                        subject_from_user = True
                        _safe_log(f"[SubjectDetect] compétence {_comp_tag} -> {subject_hint}")
                # ── Detect subject from the LLM's exam query text (libre/explain mode) ──
                if not subject_hint and self.session_mode in ("libre", "explain"):
                    subject_hint = self._detect_subject_from_text(exam_query)
                    if subject_hint:
                        subject_from_user = True
                        _safe_log(f"[SubjectDetect] exam_query='{exam_query[:60]}' -> {subject_hint}")
                # ── If the tag content was too vague, fall back to the announcement
                # text immediately before the tag (the AI often says "en SVT…" there).
                if not subject_hint and self.session_mode in ("libre", "explain"):
                    subject_hint = self._detect_subject_from_text(exam_pre_text)
                    if subject_hint:
                        subject_from_user = True
                        _safe_log(f"[SubjectDetect] from_pre_text -> {subject_hint} (preview='{exam_pre_text[-120:]!r}')")
                if not subject_hint and self.session_mode in ("libre", "explain"):
                    subject_hint = self._infer_subject_from_context(None)
                    _safe_log(f"[SubjectDetect] fallback infer_from_context -> {subject_hint}")
                student_level = ctx.get("proficiency", None)
                conv_context = ctx.get("lesson_title", "") or ctx.get("chapter_title", "")
                # ── Exclude the currently-open exam so the LLM's switch
                # intent actually changes the panel. Without this, generic
                # tag keywords ("chromosome", "génétique"…) keep scoring
                # the already-displayed exercise highest, giving the user
                # the perception that "nothing happens" when they ask for
                # another exercise.
                open_exam_id = None
                if isinstance(self.current_exam_view, dict):
                    open_exam_id = self.current_exam_view.get("exam_id") or None
                exercises = exam_bank.search_full_exercises(
                    query=exam_requete,
                    subject=subject_hint,
                    count=1,
                    exclude_exam_id=open_exam_id,
                    student_level=student_level,
                    conversation_context=conv_context if conv_context else None,
                    competence_indice=cle_competence(getattr(self, "_competence_du_tour", None)) or None,
                    **_cible_examen,
                )
                if not exercises and subject_hint:
                    if subject_from_user:
                        _safe_log(f"[AI Commands] No exam exercises found for subject='{subject_hint}' (user explicitly asked for this subject). NOT retrying without subject filter.")
                    else:
                        _safe_log(f"[AI Commands] No exam exercises found with subject='{subject_hint}', retrying without subject filter")
                        exercises = exam_bank.search_full_exercises(
                            query=exam_requete,
                            subject=None,
                            count=1,
                            exclude_exam_id=open_exam_id,
                            student_level=student_level,
                            conversation_context=conv_context if conv_context else None,
                            **_cible_examen,
                        )
                # Very last resort: drop BOTH the exclude_exam_id and the
                # subject filter. This covers the edge case where the exam
                # bank only has one exercise matching the requested topic
                # and that exercise IS the currently-open one — better to
                # reopen it than leave the panel stuck / hidden.
                if not exercises and open_exam_id:
                    _safe_log(f"[AI Commands] Still 0 exercises after exclude_exam_id='{open_exam_id}', retrying WITHOUT exclude (user may only have this one match)")
                    exercises = exam_bank.search_full_exercises(
                        query=exam_requete,
                        subject=subject_hint,
                        count=1,
                        student_level=student_level,
                        conversation_context=conv_context if conv_context else None,
                        **_cible_examen,
                    )
                if exercises:
                    _safe_log(f"[AI Commands] Found {len(exercises)} full exercises for '{exam_query}' with {sum(len(e['questions']) for e in exercises)} questions")
                    # 05/12/2026 (l'utilisateur) : « l'explication à la demande, pas au départ de l'examen » : en
                    # mode libre aussi, l'exercice s'ouvre tout de suite (avant : figure + explication, puis l'exercice).
                    # Hide any whiteboard/media before showing exam panel
                    await self.websocket.send_json({"type": "hide_whiteboard"})
                    await self.websocket.send_json({"type": "hide_media"})
                    await self._envoyer_examen({
                        "type": "exam_exercise",
                        "exercises": exercises,
                        "query": exam_query,
                    })
                    exam_exercises_sent = True
                else:
                    # Defer hide_exam_panel when force_exam_panel fallback is
                    # about to run — otherwise the user sees a close/reopen
                    # flash, or (worse) a close when the fallback succeeds a
                    # moment later. If the fallback is NOT going to run
                    # (force_exam_panel=False or exam_context=True), hide now.
                    if force_exam_panel and not exam_context:
                        _safe_log(
                            f"[AI Commands] No exam exercises found for "
                            f"'{exam_query}' — letting force_exam_panel "
                            "fallback try before hiding panel"
                        )
                    else:
                        _safe_log(
                            f"[AI Commands] No exam exercises found for "
                            f"'{exam_query}' — hiding stale panel"
                        )
                        await self.websocket.send_json({"type": "hide_exam_panel"})
            except Exception as e:
                _safe_log(f"[AI Commands] Error searching exam bank: {e}")

        # ── 1b-bis. Force exam panel when decision chose exam but LLM forgot the tag ──
        if (force_exam_panel and not exam_exercises_sent and not exam_context
                and not getattr(self, "_exercice_ouvert_ce_tour", False)
                and not getattr(self, "_examen_rouvert_ce_tour", False)):
            _safe_log(f"[AI Commands] Force exam panel fallback for: '{student_text}'")
            try:
                from app.services.exam_bank_service import exam_bank
                search_query = student_text or self.session_context.get("lesson_title", "") or self.session_context.get("chapter_title", "")
                subject_hint = self.session_context.get("subject", None)
                # 08/12/2026 (l'utilisateur, prod) : le bouton « Exercice … sur le sujet en cours » pendant la contraction
                # musculaire ouvrait un exercice SVT au hasard (les ordures ménagères) : la phrase ne nomme aucune
                # notion. On cherche alors sur la notion EN COURS, dans sa matière.
                _comp_fb = getattr(self, "_competence_du_tour", None)
                if _comp_fb and self.session_mode == "libre" and not fiche_libre_mod.matiere_nommee(student_text or ""):
                    _trouvee_fb = fiche_libre_mod.trouver(student_text or "")
                    if not _trouvee_fb or _trouvee_fb.get("deck_id") == _comp_fb.get("deck_id") \
                            or fiche_libre_mod.reste_sur_le_sujet(student_text or "", _comp_fb, _trouvee_fb):
                        search_query = f"{_comp_fb.get('dit') or _comp_fb.get('label') or ''} {_comp_fb.get('deck_titre') or ''}"
                        subject_hint = {"svt": "SVT", "maths": "Mathematiques", "pc": "Physique-Chimie",
                                        "physique": "Physique-Chimie", "chimie": "Physique-Chimie"}.get(
                            str(_comp_fb.get("matiere") or ""), subject_hint)
                        _safe_log(f"[AI Commands] Force exam fallback sur la notion en cours : {_comp_fb.get('deck_id')} / "
                                  f"{_comp_fb.get('id')}")
                # subject_from_user is True when we have a strong signal about
                # which subject was requested (explicit session subject, AI
                # announcement keyword, or detection on the AI text). When
                # True, we MUST NOT drop the subject filter as a fallback —
                # otherwise an SVT request silently loads a Physique exercise.
                subject_from_user = False
                if subject_hint and subject_hint.lower() in _MATIERES_FICTIVES:
                    subject_hint = None
                elif subject_hint:
                    subject_from_user = True
                # ── Detect subject from student query text (libre/explain mode) ──
                if not subject_hint:
                    subject_hint = self._detect_subject_from_text(search_query)
                    if subject_hint:
                        subject_from_user = True
                        _safe_log(f"[SubjectDetect] force_fallback query='{search_query[:60]}' -> {subject_hint}")
                # ── 07/12/2026 (prod, l'utilisateur) : « l'examen de 2026 normale » pendant les limites ouvrait la
                # physique — la réponse du tuteur, égarée par le « deux » de l'année, disait « la physique ». La phrase
                # ne nomme pas de matière : c'est celle de la conversation en cours, avant la réponse de ce tour.
                if not subject_hint and self.session_mode in ("libre", "explain"):
                    subject_hint = self._matiere_de_la_conversation(ai_response)
                    if subject_hint:
                        subject_from_user = True
                        _safe_log(f"[SubjectDetect] force_fallback conversation -> {subject_hint}")
                # ── Try the AI's announcement text too — it often says 'en SVT' / 'en Physique' ──
                if not subject_hint and ai_response:
                    subject_hint = self._detect_subject_from_text(ai_response[-600:])
                    if subject_hint:
                        subject_from_user = True
                        _safe_log(f"[SubjectDetect] force_fallback ai_response -> {subject_hint}")
                if not subject_hint and self.session_mode in ("libre", "explain"):
                    subject_hint = self._infer_subject_from_context(None)
                    _safe_log(f"[SubjectDetect] force_fallback fallback infer -> {subject_hint}")
                student_level = self.session_context.get("proficiency", None)
                conv_context = self.session_context.get("lesson_title", "") or self.session_context.get("chapter_title", "")

                # ── Cascading retry so the exam panel ALWAYS opens when the
                # user explicitly requested a BAC exercise. The subject filter
                # is preserved as long as possible — we only drop it when the
                # subject genuinely has zero BAC questions available. This
                # prevents a Chimie student from receiving an SVT exercise.
                # Order:
                #   1. Full exercise + subject + lesson context
                #   2. Full exercise + subject (no lesson filter)
                #   3. Single-question search + subject (more permissive)
                #   4. Single-question search + subject + generic "exercice bac"
                #   5. Only as last resort: drop the subject filter
                # Exclude currently-open exam so the user really gets a
                # DIFFERENT exercise (see primary-path comment above).
                open_exam_id_fb = None
                if isinstance(self.current_exam_view, dict):
                    open_exam_id_fb = self.current_exam_view.get("exam_id") or None
                # 07/12/2026 (prod) : l'année et la session dites (« deux mille vingt-six, normal ») — comme avec la
                # balise ; sans elles, le secours ouvrait « Physique-Chimie 2024 Rattrapage ».
                cible_fb: dict = {}
                try:
                    from app.services import sujets_national
                    _v = sujets_national.annee_session_partie(student_text or "")
                    if _v["annee"]:
                        cible_fb["annee"] = _v["annee"]
                        cible_fb["session"] = _v["session"]
                    if _v["partie"]:
                        cible_fb["part_filter"] = _v["partie"]
                    if cible_fb:
                        _safe_log(f"[AI Commands] Force exam fallback : sujet visé {cible_fb}")
                except Exception as _ex:  # noqa: BLE001
                    _safe_log(f"[AI Commands] Force exam fallback : année/session non lues : {_ex}")
                exercises = exam_bank.search_full_exercises(
                    query=search_query,
                    subject=subject_hint,
                    count=1,
                    exclude_exam_id=open_exam_id_fb,
                    student_level=student_level,
                    conversation_context=conv_context if conv_context else None,
                    **cible_fb,
                )
                if not exercises and conv_context:
                    _safe_log(f"[AI Commands] Force exam fallback: 0 with lesson filter, retrying WITHOUT conversation_context (keeping subject='{subject_hint}')")
                    exercises = exam_bank.search_full_exercises(
                        query=search_query,
                        subject=subject_hint,
                        count=1,
                        exclude_exam_id=open_exam_id_fb,
                        student_level=student_level,
                        conversation_context=None,
                        **cible_fb,
                    )
                if cible_fb.get("annee") and not exercises:
                    # l'année demandée n'existe pas dans cette matière : on le dit plutôt que d'ouvrir une autre année
                    _safe_log(f"[AI Commands] Force exam fallback : aucun exercice {cible_fb} en {subject_hint} — "
                              "pas d'autre année à la place")
                    subject_from_user = True
                # Try single-question search WITH subject before dropping subject
                single_qs = None
                if not exercises and subject_hint and not cible_fb.get("annee"):
                    _safe_log(f"[AI Commands] Force exam fallback: no full exercises, trying single-question search with subject='{subject_hint}'")
                    single_qs = exam_bank.search_exercises(
                        query=search_query,
                        subject=subject_hint,
                        count=2,
                        exclude_exam_id=open_exam_id_fb,
                    )
                    if not single_qs:
                        _safe_log(f"[AI Commands] Force exam fallback: single-question search empty for subject='{subject_hint}', trying generic 'exercice bac' within same subject")
                        single_qs = exam_bank.search_exercises(
                            query="exercice bac",
                            subject=subject_hint,
                            count=2,
                            exclude_exam_id=open_exam_id_fb,
                        )
                # Last resort: drop the subject filter entirely — but ONLY
                # when we DON'T know which subject was requested. If the user
                # (or the AI's announcement) explicitly asked for a specific
                # subject, NEVER load a different-subject exercise as fallback;
                # better to open no exercise than load a Physique RC/RL one
                # when the student asked for SVT/glycolyse.
                if not exercises and not single_qs and not subject_from_user:
                    _safe_log(f"[AI Commands] Force exam fallback: exhausted subject='{subject_hint}', dropping subject filter as last resort (subject_from_user=False)")
                    exercises = exam_bank.search_full_exercises(
                        query=search_query,
                        subject=None,
                        count=1,
                        student_level=student_level,
                        conversation_context=None,
                    )
                    if not exercises:
                        single_qs = exam_bank.search_exercises(
                            query=search_query or "exercice bac",
                            subject=None,
                            count=2,
                        )
                elif not exercises and not single_qs and subject_from_user:
                    _safe_log(f"[AI Commands] Force exam fallback: 0 exercises for subject='{subject_hint}' but subject_from_user=True — NOT cross-loading another subject. Panel will not open.")
                if not exercises and single_qs:
                        # ⚠️ Expand each matched question to its FULL parent
                        # exercise so the student gets Q1..Qn (not only the
                        # specific question whose text matched the query).
                        # A BAC exercise is a coherent whole — earlier
                        # questions introduce the document/variables needed
                        # to answer later ones. Without this expansion, the
                        # student is dropped mid-exercise.
                        seen_ex_keys: set = set()
                        expanded: list = []
                        for q in single_qs:
                            ex_key = (
                                q.get("exam_id", ""),
                                q.get("exercise_name") or "",
                                q.get("part_name") or "",
                            )
                            if ex_key in seen_ex_keys:
                                continue
                            seen_ex_keys.add(ex_key)
                            full_ex = exam_bank.get_full_exercise_for_question(
                                exam_id=ex_key[0],
                                exercise_name=ex_key[1],
                                part_name=ex_key[2],
                            )
                            if full_ex:
                                expanded.append(full_ex)
                            else:
                                # Fallback: wrap the single question if we cannot
                                # find siblings (e.g. legacy / standalone question).
                                expanded.append({
                                    "exam_id": q.get("exam_id", ""),
                                    "exam_label": q.get("exam_label", ""),
                                    "subject": q.get("subject", ""),
                                    "year": q.get("year"),
                                    "session": q.get("session", ""),
                                    "exercise_name": q.get("exercise_name") or q.get("part_name") or "Question BAC",
                                    "exercise_context": q.get("exercise_context", ""),
                                    "part_name": q.get("part_name", ""),
                                    "questions": [q],
                                })
                        exercises = expanded

                if exercises:
                    _safe_log(f"[AI Commands] Force exam panel fallback: found {len(exercises)} exercises")
                    libre_apres = False   # 05/12/2026 : l'exercice s'ouvre tout de suite, l'explication à la demande
                    if libre_apres:
                        # même règle qu'avec la balise : la figure de la notion pendant l'explication, puis l'exercice
                        if not banque_ouverte:
                            banque_ouverte = await self._figure_avant_exercice(search_query)
                    else:
                        await self.websocket.send_json({"type": "hide_whiteboard"})
                        await self.websocket.send_json({"type": "hide_media"})
                    await self._envoyer_examen({
                        "type": "exam_exercise",
                        "exercises": exercises,
                        "query": search_query,
                        **({"apres_explication": True} if libre_apres else {}),
                    })
                    exam_exercises_sent = True
                else:
                    _safe_log(f"[AI Commands] Force exam panel fallback: no exam exercises found for '{search_query}' (all retries exhausted) — hiding stale panel")
                    await self.websocket.send_json({"type": "hide_exam_panel"})
            except Exception as e:
                _safe_log(f"[AI Commands] Force exam panel fallback error: {e}")

        # ── 1c. FALLBACK: Auto-detect exam exercise intent from student text ──
        # Skip fallback when exam_context=True (follow-up from exam panel)
        if False and not exam_exercises_sent and student_text and not exam_context:
            student_lower = student_text.lower()
            # (04/12/2026) « bac » et « national » seuls retirés : « c'est au bac ? » ou « bactérie »
            # coupaient le tableau d'une simple explication.
            exam_keywords = ["examen", "question bac", "exercice bac", "sujet national",
                             "exercice d'examen", "exercice de examen",
                             "entraîne", "entraine", "évaluation", "evaluation",
                             "teste moi", "tester", "exercice svt", "exercice physique",
                             "exercice chimie", "exercice math"]
            is_exam_request = any(kw in student_lower for kw in exam_keywords)
            if is_exam_request:
                _safe_log(f"[AI Commands] Fallback: student asked for exam exercise, auto-searching exam bank")
                try:
                    from app.services.exam_bank_service import exam_bank
                    # Detect subject from student text directly
                    subject_map = {
                        "svt": "SVT", "biologie": "SVT", "vie": "SVT", "terre": "SVT",
                        "physique": "Physique", "phys": "Physique",
                        "chimie": "Chimie", "chim": "Chimie",
                        "math": "Mathématiques", "maths": "Mathématiques",
                        "anglais": "Anglais", "english": "Anglais",
                        "philosophie": "Philosophie", "philo": "Philosophie",
                        "فلسفة": "Philosophie",
                    }
                    subject_hint = None
                    for kw, subj in subject_map.items():
                        if kw in student_lower:
                            subject_hint = subj
                            break
                    # If no subject detected from text, search ALL subjects
                    _safe_log(f"[AI Commands] Fallback: subject_hint='{subject_hint}' for query '{student_text}'")
                    exercises = exam_bank.search_exercises(
                        query=student_text,
                        subject=subject_hint,
                        count=2,
                    )
                    if exercises:
                        _safe_log(f"[AI Commands] Fallback: found {len(exercises)} exam exercises")
                        await self.websocket.send_json({"type": "hide_whiteboard"})
                        await self.websocket.send_json({"type": "hide_media"})
                        await self._envoyer_examen({
                            "type": "exam_exercise",
                            "exercises": exercises,
                            "query": student_text,
                        })
                        exam_exercises_sent = True
                    else:
                        _safe_log(f"[AI Commands] Fallback: no exercises found with subject filter, trying without...")
                        # Retry without subject filter
                        exercises = exam_bank.search_exercises(
                            query=student_text,
                            subject=None,
                            count=2,
                        )
                        if exercises:
                            _safe_log(f"[AI Commands] Fallback (no filter): found {len(exercises)} exam exercises")
                            await self.websocket.send_json({"type": "hide_whiteboard"})
                            await self.websocket.send_json({"type": "hide_media"})
                            await self._envoyer_examen({
                                "type": "exam_exercise",
                                "exercises": exercises,
                                "query": student_text,
                            })
                            exam_exercises_sent = True
                        else:
                            _safe_log(f"[AI Commands] Fallback: no exam exercises found at all for '{student_text}'")
                except Exception as e:
                    _safe_log(f"[AI Commands] Fallback exam search error: {e}")
                    import traceback
                    traceback.print_exc()

        # ── 2. Try to upgrade <draw> to a pre-built schema ONLY if match is very strong ──
        # Score >= 3 required: the LLM explicitly generated <draw> JSON, so we only
        # override it when we're very confident a pre-built SVG covers the exact topic.
        if draw_data_match and not schema_handled and not suppress_whiteboard and self.session_mode != "libre":
            auto_schema_id, auto_score = self._auto_match_schema()
            if auto_schema_id and auto_score >= 3:
                _safe_log(f"[AI Commands] Upgrading <draw> to pre-built schema: {auto_schema_id} (score={auto_score})")
                await self.websocket.send_json({"type": "hide_media"})
                await self.websocket.send_json({"type": "clear_whiteboard"})
                await self.websocket.send_json({
                    "type": "whiteboard_schema",
                    "schema_id": auto_schema_id
                })
                self._noter_visuel_affiche(auto_schema_id)
                self._remember_mode("whiteboard")
                schema_handled = True
            elif auto_schema_id:
                _safe_log(f"[AI Commands] Auto-match {auto_schema_id} score={auto_score} too low to override explicit <draw>, letting canvas draw proceed")

        # ── 3. Fallback: LLM expressed drawing intent but no tag — auto-match schema ──
        if not draw_data_match and not schema_handled and not suppress_whiteboard and self.session_mode != "libre":
            drawing_intent_patterns = [
                r"je vais te dessiner", r"voici le sch[ée]ma", r"je vais te montrer au tableau",
                r"voici le processus", r"voici un sch[ée]ma", r"regarde le sch[ée]ma",
                r"je dessine", r"voici le diagramme", r"je vais te montrer ça au tableau",
                r"dessiner un", r"dessiner une", r"dessiner le", r"dessiner la",
                r"\[draw\]", r"tableau blanc", r"whiteboard",
            ]
            has_drawing_intent = any(re.search(p, lower_response) for p in drawing_intent_patterns)
            
            # Also force auto-match when decision system requested whiteboard
            if has_drawing_intent or force_schema:
                reason = "force_schema=True" if force_schema and not has_drawing_intent else "drawing intent in text"
                _safe_log(f"[AI Commands] Attempting auto-match schema (reason: {reason})")
                auto_schema_id, auto_score = self._auto_match_schema()
                if auto_schema_id and self._deja_a_l_ecran(auto_schema_id):
                    _safe_log(
                        f"[AI Commands] Schéma {auto_schema_id} déjà à l'écran — pas de second envoi"
                    )
                    schema_handled = True
                elif auto_schema_id and auto_score >= 3:
                    _safe_log(f"[AI Commands] Auto-matched schema: {auto_schema_id} (score={auto_score})")
                    await self.websocket.send_json({"type": "hide_media"})
                    await self.websocket.send_json({"type": "clear_whiteboard"})
                    await self.websocket.send_json({
                        "type": "whiteboard_schema",
                        "schema_id": auto_schema_id
                    })
                    self._noter_visuel_affiche(auto_schema_id)
                    self._remember_mode("whiteboard")
                    schema_handled = True
                else:
                    _safe_log(f"[AI Commands] Auto-match score too low ({auto_score}), skipping")

        # ── 4. Natural language media triggers ──
        if (not draw_data_match and not schema_handled and self.session_mode != "libre"
                and _annonce_une_image(lower_response)):
            if suppress_media:
                _safe_log(f"[AI Commands] Media trigger detected but suppressed (already sent explicit media)")
            else:
                _safe_log(f"[AI Commands] Media trigger detected in AI response")
                ouverte = await self._auto_suggest_resource()
                if ouverte:
                    journal_visual_actions.append({
                        "action": (
                            "show_media"
                            if self._last_resource_surface == "media"
                            else "show_board"
                        )
                    })
                if ouverte and self._last_resource_surface == "media":
                    await self._masquer_tableau_apres_media()

        # ── 5. <draw> canvas drawing — suppressed when exam mode active ──
        draw_sent = False
        if draw_data_match and not schema_handled and not should_suppress_board:
            draw_title_match = re.search(r'DESSINER_SCHEMA:(.+?)(?:\n|$)', ai_response)
            draw_title = draw_title_match.group(1).strip() if draw_title_match else "Schema"
            draw_json_str = draw_data_match.group(1).strip()
            draw_json_str = draw_json_str.replace('</draw>', '').strip()
            
            _safe_log(f"[AI Commands] Raw draw JSON length: {len(draw_json_str)} chars")
            
            def try_fix_json(s):
                """Try to fix truncated JSON by closing open brackets."""
                try:
                    return json.loads(s)
                except json.JSONDecodeError:
                    pass
                for suffix in [']', ']}]', ']}', '"}]}]', '"}]}', '"]}}]']:
                    try:
                        return json.loads(s + suffix)
                    except json.JSONDecodeError:
                        continue
                return None
            
            draw_steps = try_fix_json(draw_json_str)
            if draw_steps is not None:
                if not isinstance(draw_steps, list):
                    draw_steps = [draw_steps]
                if not draw_title_match and draw_steps and isinstance(draw_steps[0], dict) and draw_steps[0].get('title'):
                    draw_title = draw_steps[0]['title']
                
                draw_steps = self._fix_overlapping_elements(draw_steps)
                
                # Normalize steps to ensure each has an 'elements' array
                norm_title, norm_steps = normalize_draw_steps({"title": draw_title, "steps": draw_steps})
                if norm_steps:
                    draw_title = norm_title or draw_title
                    draw_steps = norm_steps
                
                _safe_log(f"[AI Commands] Whiteboard drawing detected: {draw_title} ({len(draw_steps)} steps)")
                await self.websocket.send_json({"type": "hide_media"})
                await self.websocket.send_json({
                    "type": "whiteboard_draw",
                    "title": draw_title,
                    "steps": draw_steps
                })
                self._remember_mode("whiteboard")
                draw_sent = True
            else:
                _safe_log(f"[AI Commands][ERROR] Failed to parse draw JSON even after fix attempts. Preview: {draw_json_str[:200]}")

        # ══════════════════════════════════════════════════════════════════════════
        # 6. RESOURCE MANAGEMENT COMMANDS (new unified system)
        # Note: EFFACER_TABLEAU is handled at the beginning of this function
        # ══════════════════════════════════════════════════════════════════════════

        # FERMER_TABLEAU — close whiteboard
        if "FERMER_TABLEAU" in ai_response:
            _safe_log("[AI Commands] FERMER_TABLEAU detected")
            await self.websocket.send_json({"type": "hide_whiteboard"})

        # OUVRIR_IMAGE — open relevant image from lesson resources
        if "OUVRIR_IMAGE" in ai_response:
            _safe_log("[AI Commands] OUVRIR_IMAGE detected")
            ouverte = await self._auto_suggest_resource(preferred_resource_type="image")
            if ouverte:
                journal_visual_actions.append({
                    "action": (
                        "show_media"
                        if self._last_resource_surface == "media"
                        else "show_board"
                    )
                })
            if ouverte and self._last_resource_surface == "media":
                await self._masquer_tableau_apres_media()

        # FERMER_IMAGE — close image/media
        if "FERMER_IMAGE" in ai_response or "CACHER_MEDIA" in ai_response:
            _safe_log("[AI Commands] FERMER_IMAGE/CACHER_MEDIA detected")
            await self.websocket.send_json({"type": "hide_media"})

        # OUVRIR_SIMULATION — open relevant simulation
        if "OUVRIR_SIMULATION" in ai_response:
            _safe_log("[AI Commands] OUVRIR_SIMULATION detected")
            ouverte = await self._auto_suggest_resource(preferred_resource_type="simulation")
            if ouverte:
                journal_visual_actions.append({
                    "action": (
                        "show_media"
                        if self._last_resource_surface == "media"
                        else "show_board"
                    )
                })
            if ouverte and self._last_resource_surface == "media":
                await self._masquer_tableau_apres_media()
            elif not ouverte:
                self._noter_simulation_introuvable()

        # FERMER_SIMULATION — close simulation
        if "FERMER_SIMULATION" in ai_response:
            _safe_log("[AI Commands] FERMER_SIMULATION detected")
            await self.websocket.send_json({"type": "hide_media"})

        # OUVRIR_EXERCICE — open relevant exercise (search exam bank first)
        if "OUVRIR_EXERCICE" in ai_response:
            _safe_log("[AI Commands] OUVRIR_EXERCICE detected")
            await self.websocket.send_json({"type": "hide_whiteboard"})
            await self.websocket.send_json({"type": "hide_media"})
            if not exam_exercises_sent:
                # Try to search exam bank for relevant exercises
                try:
                    from app.services.exam_bank_service import exam_bank
                    ctx = self.session_context
                    subject_hint = ctx.get("subject", None)
                    subject_from_user = False
                    if not subject_hint or subject_hint.lower() in _MATIERES_FICTIVES:
                        subject_hint = self._detect_subject_from_text(student_text)
                        if subject_hint:
                            subject_from_user = True
                            _safe_log(f"[SubjectDetect] OUVRIR_EXERCICE query='{student_text[:60]}' -> {subject_hint}")
                        else:
                            subject_hint = self._infer_subject_from_context(None)
                            _safe_log(f"[SubjectDetect] OUVRIR_EXERCICE fallback infer -> {subject_hint}")
                    query = student_text if student_text else (ctx.get("lesson_title", "") or ctx.get("chapter_title", ""))
                    # Prefer full-exercise search so the student gets Q1..Qn,
                    # not only the question whose text matched the query.
                    exercises = exam_bank.search_full_exercises(
                        query=query, subject=subject_hint, count=1,
                    )
                    if not exercises:
                        single_qs = exam_bank.search_exercises(query=query, subject=subject_hint, count=2)
                        if not single_qs and subject_hint and not (self.session_mode in ("libre", "explain") and subject_from_user):
                            _safe_log(f"[AI Commands] OUVRIR_EXERCICE: no results with subject='{subject_hint}', retrying without subject filter")
                            single_qs = exam_bank.search_exercises(query=query, subject=None, count=2)
                        elif not single_qs and subject_from_user:
                            _safe_log(f"[AI Commands] OUVRIR_EXERCICE: no results for subject='{subject_hint}' (user explicitly asked). NOT retrying without filter.")
                        # Expand each matched question to its FULL parent exercise
                        if single_qs:
                            seen_ex_keys: set = set()
                            expanded: list = []
                            for q in single_qs:
                                ex_key = (
                                    q.get("exam_id", ""),
                                    q.get("exercise_name") or "",
                                    q.get("part_name") or "",
                                )
                                if ex_key in seen_ex_keys:
                                    continue
                                seen_ex_keys.add(ex_key)
                                full_ex = exam_bank.get_full_exercise_for_question(
                                    exam_id=ex_key[0],
                                    exercise_name=ex_key[1],
                                    part_name=ex_key[2],
                                )
                                if full_ex:
                                    expanded.append(full_ex)
                                else:
                                    expanded.append({
                                        "exam_id": q.get("exam_id", ""),
                                        "exam_label": q.get("exam_label", ""),
                                        "subject": q.get("subject", ""),
                                        "year": q.get("year"),
                                        "session": q.get("session", ""),
                                        "exercise_name": q.get("exercise_name") or q.get("part_name") or "Question BAC",
                                        "exercise_context": q.get("exercise_context", ""),
                                        "part_name": q.get("part_name", ""),
                                        "questions": [q],
                                    })
                            exercises = expanded
                    if exercises:
                        _safe_log(f"[AI Commands] OUVRIR_EXERCICE: found {len(exercises)} exam exercises")
                        await self.websocket.send_json({"type": "hide_whiteboard"})
                        await self.websocket.send_json({"type": "hide_media"})
                        await self._envoyer_examen({
                            "type": "exam_exercise",
                            "exercises": exercises,
                            "query": query,
                        })
                        exam_exercises_sent = True
                    else:
                        await self._auto_suggest_exercise()
                except Exception as e:
                    _safe_log(f"[AI Commands] OUVRIR_EXERCICE exam search error: {e}")
                    await self._auto_suggest_exercise()
            else:
                _safe_log("[AI Commands] OUVRIR_EXERCICE: exam exercises already sent")

        # FERMER_EXERCICE — close exercise panel and exam panel
        if "FERMER_EXERCICE" in ai_response:
            _safe_log("[AI Commands] FERMER_EXERCICE detected")
            await self.websocket.send_json({"type": "hide_exercise"})
            await self.websocket.send_json({"type": "hide_exam_panel"})

        # TOUT_FERMER — close everything
        if "TOUT_FERMER" in ai_response:
            _safe_log("[AI Commands] TOUT_FERMER detected")
            await self.websocket.send_json({"type": "hide_whiteboard"})
            await self.websocket.send_json({"type": "hide_media"})
            await self.websocket.send_json({"type": "hide_exercise"})
            await self.websocket.send_json({"type": "hide_exam_panel"})

        # Detect PHASE_SUIVANTE command
        if "PHASE_SUIVANTE" in ai_response:
            await self._auto_advance_phase()
        
        # Detect legacy EXERCICE:id command (specific exercise by ID)
        exercise_match = re.search(r'EXERCICE:(\S+)', ai_response)
        if exercise_match:
            exercise_id = exercise_match.group(1)
            await self.websocket.send_json({
                "type": "show_exercise",
                "exercise_id": exercise_id
            })
            self._remember_mode("exercise")
            _journaliser_tour(journal_visual_actions)
            return

        # ══════════════════════════════════════════════════════════════════════════
        # 7. AUTO-BOARD FALLBACK: Convert AI text to board when no visual command
        #    was generated. This ensures all responses appear on the whiteboard.
        #    SKIP if media was already displayed (suppress_media=True) to avoid
        #    overwriting an image/simulation that was just shown.
        # ══════════════════════════════════════════════════════════════════════════
        if exam_exercises_sent:
            # 05/12/2026 : la compétence de l'examen ouvert, pour le fermer quand l'élève passe à autre chose.
            from app.services import banque as _banque
            self._examen_competence = _banque.cle_competence(getattr(self, "_competence_du_tour", None)) or "?"
        auto_board_sent = False
        has_any_visual = (
            board_handled
            or banque_ouverte
            or self.session_mode == "libre"   # (04/12/2026) pas de tableau fabriqué ni relancé en différé
            or schema_handled
            or exam_exercises_sent
            or (draw_data_match and not suppress_draw)
            or suppress_media  # media was already sent by decision engine
            or "OUVRIR_IMAGE" in ai_response
            or "OUVRIR_SIMULATION" in ai_response
            or "OUVRIR_EXERCICE" in ai_response
            or "FERMER_TABLEAU" in ai_response
            or "TOUT_FERMER" in ai_response
        )
        # ── « شوف le tableau » alors que rien n'est parti ──
        #
        # Le tuteur renvoie l'élève à un tableau qu'il n'a pas envoyé. Sans
        # ce constat, le tour finissait dans le repli « réponse
        # conversationnelle » un peu plus bas — écarté parce que court, ou
        # abandonné parce qu'écrit en darija — et l'élève regardait un écran
        # vide en ayant entendu qu'on venait de lui écrire quelque chose.
        # C'est ce qu'il a signalé en séance : « rien n'est affiché ».
        #
        # La promesse EST la preuve d'intention : le modèle voulait un
        # tableau, il a simplement omis le bloc. On le lui redemande, quelle
        # que soit la longueur de la réponse.
        promesse_de_tableau = (
            not has_any_visual
            and not question_sans_reponse
            and not (suppress_whiteboard and (not exam_context or scene_examen or correction_au_panneau))
            and humanisation.promesse_de_tableau_non_tenue(ai_response)
        )
        if promesse_de_tableau:
            _safe_log(
                "[AI Commands] Tableau ANNONCÉ à l'oral mais aucun bloc <ui> — "
                "relance structurée forcée"
            )
            # Servi au tour SUIVANT si la relance échoue elle aussi. Levé dès
            # qu'un tableau part réellement, juste en dessous : la promesse
            # aura été tenue, avec un tour de retard mais tenue.
            self._defaut_accord = humanisation.RAPPEL_PROMESSE_TABLEAU
        if question_sans_reponse:
            # Le seul cas où « aucun visuel » est le bon résultat : recopier
            # la question au tableau ne l'explique pas, et la relance
            # structurée redemanderait au modèle le tableau qu'on vient de
            # lui retirer.
            _safe_log("[AI Commands] Tour en attente de réponse : aucun repli tableau")
        elif not has_any_visual:
            # Strip command tags but PRESERVE newlines for paragraph splitting.
            # Important: also strip <suggestions> and <exam_exercise> — otherwise
            # their raw JSON body ends up rendered as board lines.
            _strip_tag_re = (
                r'<(?:ui|draw|schema|board|suggestions|exam_exercise)>'
                r'[\s\S]*?'
                r'</(?:ui|draw|schema|board|suggestions|exam_exercise)>'
            )
            clean_text = re.sub(_strip_tag_re, '', ai_response, flags=re.DOTALL)
            # Also handle unterminated tags (e.g. stream cut mid-block)
            clean_text = re.sub(
                r'<(?:ui|draw|schema|board|suggestions|exam_exercise)>[\s\S]*',
                '', clean_text, flags=re.DOTALL
            ).strip()
            # Remove command keywords
            for kw in ["EFFACER_TABLEAU", "RESET_TABLEAU", "FERMER_TABLEAU", "PHASE_SUIVANTE",
                        "FERMER_IMAGE", "CACHER_MEDIA", "FERMER_SIMULATION", "FERMER_EXERCICE"]:
                clean_text = clean_text.replace(kw, "")
            # Only collapse horizontal whitespace, keep newlines intact
            clean_text = re.sub(r'[^\S\n]+', ' ', clean_text).strip()

            # ── SKIP auto-board for conversational / short / chit-chat responses ──
            # These shouldn't pollute the whiteboard with raw discussion text.
            _clean_lower = clean_text.lower()
            conversational_markers = [
                "d'accord", "super !", "super!", "parfait !", "parfait!",
                "content de te revoir", "tu progresses", "très bien !", "excellent !",
                "bravo", "tu as raison", "je comprends que tu",
                "es-tu prêt", "es tu prêt", "prêt pour",
                "on peut passer", "on passe à", "passons à", "passons a",
                "félicitations", "bonne continuation",
            ]
            is_conversational = (
                len(clean_text) < 300
                or any(m in _clean_lower for m in conversational_markers)
            )
            # Also skip if response has no substantial educational content markers
            has_educational_content = (
                any(m in _clean_lower for m in [
                    "définition", "formule", "théorème", "propriété",
                    "démonstration", "étape ", "exemple :", "exemple:",
                    "$", "\\(", "\\[",  # LaTeX math
                    "voici la correction", "correction détaillée",
                ])
                or len(clean_text) > 600
            )
            if is_conversational and not has_educational_content and not force_schema and not promesse_de_tableau:
                _safe_log(f"[AI Commands] Skipping auto-board fallback (conversational response, {len(clean_text)} chars)")
                _journaliser_tour(journal_visual_actions)
                return

            if len(clean_text) > 20:
                # ⚠️ La relance n'était tentée qu'en coaching/explain
                # (`force_schema`). En mode LIBRE, une vraie leçon sans bloc
                # <ui> tombait donc directement dans le repli automatique :
                # le cours restait dans le chat et le tableau n'affichait
                # qu'une étape. On relance désormais dès que la réponse a un
                # contenu réellement pédagogique — le bavardage, lui, a déjà
                # été écarté plus haut et ne déclenche aucune relance.
                if force_schema or has_educational_content or promesse_de_tableau:
                    retry_count = getattr(self, '_structured_board_retry_count', 0)
                    max_retries = 3  # Increased from 1 to 3 retries
                    if retry_count < max_retries:
                        self._structured_board_retry_count = retry_count + 1
                        _safe_log(f"[AI Commands] Structured whiteboard retry triggered ({self._structured_board_retry_count}/{max_retries})")
                        
                        # Escalating retry messages - more strict each time
                        retry_prompts = [
                            # Retry 1: Gentle reminder
                            (
                                regle_reprise
                                +
                                "Tu n'as pas généré le contenu visuel demandé. Réessaie maintenant en produisant UNIQUEMENT le contenu visuel final. "
                                "Génère un bloc <ui>{\"actions\":[{\"type\":\"whiteboard\",\"action\":\"show_board\",\"payload\":{\"title\":\"...\",\"lines\":[...]}}]}</ui> complet. "
                                "Ne paraphrase pas. Donne directement le JSON structuré."
                            ),
                            # Retry 2: More strict
                            (
                                regle_reprise
                                +
                                "ERREUR: Ta réponse ne contient pas de tableau structuré valide. "
                                "Tu DOIS générer UNIQUEMENT un bloc <ui> avec le JSON complet du tableau. "
                                "Format EXACT requis: <ui>{\"actions\":[{\"type\":\"whiteboard\",\"action\":\"show_board\",\"payload\":{\"title\":\"TITRE\",\"lines\":[{\"type\":\"title\",\"content\":\"...\"}]}}]}</ui> "
                                "AUCUN texte avant ou après le bloc <ui>. Juste le JSON."
                            ),
                            # Retry 3: Final warning - very strict
                            (
                                regle_reprise
                                +
                                "DERNIÈRE TENTATIVE. Tu as échoué 2 fois à générer un tableau. "
                                "Génère MAINTENANT ce bloc EXACT (remplace les ... par le contenu): "
                                "<ui>{\"actions\":[{\"type\":\"whiteboard\",\"action\":\"show_board\",\"payload\":{\"title\":\"...\",\"lines\":[{\"type\":\"title\",\"content\":\"...\"},{\"type\":\"text\",\"content\":\"...\"}]}}]}</ui> "
                                "RIEN D'AUTRE. PAS DE TEXTE. JUSTE LE BLOC <ui>."
                            ),
                        ]
                        
                        retry_messages = list(self.conversation_history)
                        retry_messages.append({"role": "assistant", "content": self._sanitize_history_content(ai_response)})
                        retry_messages.append({
                            "role": "user",
                            "content": retry_prompts[min(retry_count, len(retry_prompts) - 1)]
                        })
                        try:
                            retried_response = ""
                            async for token in llm_service.chat_stream(
                                messages=retry_messages,
                                system_prompt=getattr(self, '_last_system_prompt', ''),
                                max_tokens=2400,
                            ):
                                retried_response += token
                            _safe_log(f"[AI Commands] Structured retry response preview: {retried_response[:200]}...")
                            
                            # Validate the retry response has a valid <ui> block
                            has_valid_ui = bool(re.search(r'<ui>\s*\{.*"actions".*"whiteboard".*"payload".*\}\s*</ui>', retried_response, re.DOTALL))
                            
                            if has_valid_ui:
                                # La promesse est tenue : le tableau part. Le
                                # rappel n'a plus lieu d'être.
                                if promesse_de_tableau:
                                    self._defaut_accord = ""
                                # Retry: first attempt failed to display (suppressed whiteboard + exam fallback failed).
                                # Allow whiteboard through and disable exam fallback to avoid infinite loop.
                                await self._execute_ai_commands(
                                    retried_response,
                                    suppress_draw=suppress_draw,
                                    suppress_media=suppress_media,
                                    force_schema=True,
                                    student_text=student_text,
                                    suppress_whiteboard=False,
                                    exam_context=exam_context,
                                    force_exam_panel=False,
                                )
                                return
                            else:
                                _safe_log(f"[AI Commands] Max retries ({max_retries}) reached, falling back to auto-board")
                                self._structured_board_retry_count = 0
                        except Exception as e:
                            _safe_log(f"[AI Commands] Structured whiteboard retry failed: {e}")
                            self._structured_board_retry_count = 0

                # ⚠️ DERNIER REMPART — après les relances, pas avant.
                #
                # Le repli qui suit recopie la PROSE DU CHAT sur le tableau. En
                # session darija cette prose est en caractères arabes, alors que
                # le tableau s'écrit en français (l'élève le recopie et compose
                # le BAC en français) : on obtenait un tableau rempli de la
                # discussion, exactement le bug signalé.
                #
                # On abandonne donc le repli plutôt que d'afficher ça. Les
                # relances ci-dessus ont déjà eu leurs 3 chances de produire un
                # vrai <ui> français — c'est pour ça que cette garde est ICI et
                # pas plus haut : la placer avant les aurait court-circuitées.
                # Rien n'est perdu : le chat porte l'explication, et c'est lui
                # que l'élève entend.
                if _is_mostly_arabic(clean_text):
                    _safe_log(
                        "[AI Commands] Repli auto-board abandonné : réponse en "
                        "darija, le tableau s'écrit en français"
                    )
                    _journaliser_tour(journal_visual_actions)
                    return

                auto_lines = []

                # Markdown stripping that leaves formulas intact — the previous
                # inline version mangled subscripts (u_n → un) and left the
                # LLM's doubled backslashes (\\ln) visible on the board.
                _clean_md = _clean_markdown_preserving_latex

                # ── Le modèle écrit souvent TOUT SUR UNE SEULE LIGNE ──
                # Il place ses marqueurs markdown EN MILIEU de phrase
                # (« … fhemtich. --- ### 1. Le gène **Le gène** houwa … »).
                # Sans retour à la ligne, le découpage ci-dessous produisait UNE
                # ligne unique → un tableau d'une seule étape, et toute la leçon
                # restait dans le chat. On rétablit donc la structure à partir
                # des marqueurs eux-mêmes avant de découper.
                structured = clean_text
                # Séparateurs `---` (jamais un mot composé : on exige des
                # frontières non alphanumériques de part et d'autre)
                structured = re.sub(r'\s*(?<![-\w])-{3,}(?![-\w])\s*', '\n\n', structured)
                # Titres `###` inline → nouvelle ligne
                structured = re.sub(r'\s*(#{1,6}\s+)', r'\n\1', structured)
                # Puces « * texte » inline (sans toucher au `**gras**`)
                structured = re.sub(r'\s+\*\s+(?=\S)', '\n- ', structured)
                # Éléments numérotés « 2. » après une fin de phrase
                structured = re.sub(r'(?<=[.!?:])\s+(\d+[\.\)]\s)', r'\n\1', structured)

                # Split by double-newline for paragraphs, or single-newline for lines
                paragraphs = re.split(r'\n{2,}', structured)
                for para in paragraphs:
                    para = para.strip()
                    if not para:
                        continue
                    # Process each line within a paragraph
                    sub_lines = para.split('\n')
                    for raw_line in sub_lines:
                        raw_line = raw_line.strip()
                        if not raw_line:
                            continue
                        # Detect headings
                        # ⚠️ Le modèle enchaîne le corps du texte sur la MÊME
                        # ligne que son titre (« ### 1. Le gène Le gène houwa
                        # l'unité… ») : sans séparation, tout le paragraphe
                        # devenait un titre géant sur le tableau.
                        if raw_line.startswith('### ') or raw_line.startswith('## '):
                            head, body = _split_inline_heading(raw_line.split(' ', 1)[1])
                            auto_lines.append({"type": "subtitle", "content": _clean_md(head)})
                            if body:
                                auto_lines.append({"type": "text", "content": _clean_md(body)})
                        elif raw_line.startswith('# '):
                            head, body = _split_inline_heading(raw_line[2:])
                            auto_lines.append({"type": "title", "content": _clean_md(head)})
                            if body:
                                auto_lines.append({"type": "text", "content": _clean_md(body)})
                        # Detect bold-only lines as subtitles
                        elif re.match(r'^\*\*(.+?)\*\*\s*:?\s*$', raw_line):
                            title_text = re.sub(r'\*\*', '', raw_line).strip().rstrip(':')
                            auto_lines.append({"type": "subtitle", "content": title_text})
                        # Detect bullet points as steps
                        elif re.match(r'^[-•*]\s+', raw_line):
                            bullet_text = re.sub(r'^[-•*]\s+', '', raw_line)
                            auto_lines.append({"type": "step", "content": _clean_md(bullet_text), "label": "•"})
                        # Detect numbered items as steps
                        elif re.match(r'^\d+[\.\)]\s+', raw_line):
                            num_match = re.match(r'^(\d+)[\.\)]\s+(.+)', raw_line)
                            if num_match:
                                auto_lines.append({"type": "step", "content": _clean_md(num_match.group(2)), "label": num_match.group(1)})
                        # Display-mode math ($$...$$)
                        elif raw_line.startswith('$$') and raw_line.endswith('$$'):
                            auto_lines.append({"type": "math", "content": raw_line})
                        # Un pavé de texte n'est pas une ligne de tableau : un
                        # professeur écrit une idée par ligne. On redécoupe en
                        # phrases pour que le cours se déroule progressivement.
                        elif len(raw_line) > 180:
                            sentences = re.split(r'(?<=[.!?؟])\s+(?=[A-ZÀ-ÖØ-Þ؀-ۿ0-9])', raw_line)
                            buf = ""
                            for sentence in sentences:
                                sentence = sentence.strip()
                                if not sentence:
                                    continue
                                # Regroupe les phrases très courtes pour ne pas
                                # émietter le tableau en fragments de 3 mots.
                                if len(buf) + len(sentence) + 1 <= 180:
                                    buf = f"{buf} {sentence}".strip()
                                else:
                                    if buf:
                                        auto_lines.append({"type": "text", "content": _clean_md(buf)})
                                    buf = sentence
                            if buf:
                                auto_lines.append({"type": "text", "content": _clean_md(buf)})
                        else:
                            auto_lines.append({"type": "text", "content": _clean_md(raw_line)})

                    # Add separator between paragraphs
                    if para != paragraphs[-1].strip():
                        auto_lines.append({"type": "separator", "content": ""})

                if auto_lines:
                    _safe_log(f"[AI Commands] Auto-board fallback: converting AI text to board ({len(auto_lines)} lines)")
                    # Defense in depth: rewrite ASCII genetics (DO//dø) to \dfrac.
                    auto_lines = _sanitize_genetics_cells(auto_lines)
                    await self.websocket.send_json({"type": "clear_whiteboard"})
                    await self._send_board_or_live(
                        "Explication", auto_lines, context="auto-board fallback"
                    )
                    auto_board_sent = True

        envois_finaux = list(journal_visual_actions)
        if board_handled or schema_handled or auto_board_sent:
            envois_finaux.append({"action": "show_board"})
        if draw_sent:
            envois_finaux.append({"action": "show_draw"})
        _journaliser_tour(envois_finaux)

    async def _auto_advance_phase(self):
        """Avance d'un cran — déclenché par « PHASE_SUIVANTE » dans la réponse.

        Plus de `try/except ValueError` : `avancer` ne lève pas et renvoie
        False quand il n'y a plus de cran (dernière phase, ou mode libre qui
        n'a pas de progression).
        """
        if self._phase.avancer():
            await self.websocket.send_json({
                "type": "phase_changed",
                "phase": self.current_phase,
                "auto": True
            })
            _safe_log(f"[Phase] Advanced to {self.current_phase}")

    #: Ce qui compte comme « quelque chose de manipulable s'est ouvert ».
    #: Un `<board>` ou un `<live>` n'en est pas : une séance qui démarre sur du
    #: texte écrit est exactement ce qu'on corrige ici.
    _OUVERTURES_VISUELLES = (
        "OUVRIR_SIMULATION", "OUVRIR_IMAGE", "OUVRIR_EXERCICE",
        "<schema>", "scientific",
    )

    def _faut_ouvrir_la_simulation(self, ouverture: str) -> bool:
        """Le premier tour a-t-il laissé l'élève devant un écran nu ?

        `OUVRIR_SIMULATION` est une consigne donnée au modèle, et un modèle en
        oublie une. Le serveur, lui, SAIT ce que la leçon contient : quand rien
        de manipulable n'est parti et qu'une simulation existe, il l'ouvre à sa
        place. Le tour qui décide si l'élève reste est le premier.

        Ne s'applique pas à une séance REPRISE (l'élève retrouve son écran là
        où il l'avait laissé), ni aux modes sans leçon rattachée.
        """
        if self.session_mode in ("libre", "explain") or self.is_resumed_session:
            return False
        if "simulation" not in self._available_resource_types():
            return False
        return not any(tag in (ouverture or "") for tag in self._OUVERTURES_VISUELLES)

    def _available_resource_types(self) -> set[str]:
        return {
            resource.get("resource_type")
            for resource in self.lesson_resources
            if resource.get("resource_type")
        }

    def _remember_mode(self, mode: str):
        if not mode:
            return
        self.recent_resource_modes.append(mode)
        if len(self.recent_resource_modes) > 5:
            self.recent_resource_modes = self.recent_resource_modes[-5:]

    def _deja_a_l_ecran(self, identifiant: Any) -> bool:
        """Cette figure est-elle DÉJÀ celle que l'élève regarde ?

        Le repli du catalogue et le rapprochement automatique tombent souvent
        sur le même schéma dans le même tour. Le second envoi effaçait le
        tableau pour le redessiner à l'identique : un clignotement au milieu
        d'une phrase, et une deuxième surface pour une seule idée.
        """
        return bool(
            isinstance(identifiant, str)
            and identifiant.strip()
            and self._visuels_affiches
            and self._visuels_affiches[-1] == identifiant.strip()
        )

    def _noter_visuel_affiche(self, identifiant: Any) -> None:
        """Retenir ce qui vient d'apparaître à l'écran de l'élève.

        Le tuteur n'attend plus qu'on lui demande une figure : dès que la
        bibliothèque couvre la notion, il en affiche une. Le rapprochement,
        lui, est refait à chaque tour sur un contexte qui bouge peu — la même
        ressource ressort donc trois, quatre, dix fois de suite. La renvoyer
        efface le tableau et le redessine à l'identique, au milieu d'une
        explication : ce qui devait aider devient un clignotement.

        Quatre entrées suffisent : au-delà, l'élève a changé de notion et
        revoir une figure n'est plus une répétition, c'est un rappel.
        """
        if not isinstance(identifiant, str) or not identifiant.strip():
            return
        identifiant = identifiant.strip()
        if self._visuels_affiches and self._visuels_affiches[-1] == identifiant:
            return
        self._visuels_affiches.append(identifiant)
        if len(self._visuels_affiches) > 4:
            self._visuels_affiches = self._visuels_affiches[-4:]

    def _contexte_de_rapprochement(self) -> str:
        """Ce sur quoi porte la séance, vu des mots employés.

        Leçon, chapitre, matière, objectif, et les seuls messages de l'ÉLÈVE :
        les réponses du tuteur énumèrent des dizaines de notions et feraient
        gagner n'importe quel schéma.
        """
        ctx = self.session_context or {}
        if self.session_mode == "libre" or (ctx.get("lesson_title") or "").strip().lower() == "mode libre":
            # (04/12/2026) En mode libre, titre, matière et objectif sont la consigne générique de la page
            # (« Mode Libre », « Mes matières », « Répondre uniquement aux questions… ») : seuls les mots de
            # l'élève disent la notion. Avant, cette consigne faisait gagner phys_rlc à chaque tour.
            morceaux = []
        else:
            morceaux = [
                ctx.get("lesson_title") or "",
                ctx.get("chapter_title") or "",
                ctx.get("subject") or ctx.get("subject_name") or "",
                ctx.get("objective") or "",
            ]
        for message in self.conversation_history[-6:]:
            if isinstance(message, dict) and message.get("role") == "user":
                morceaux.append(message.get("content", ""))
        return " ".join(m for m in morceaux if m).lower()

    def _auto_match_schema(self) -> tuple[str | None, int]:
        """Le schéma de la bibliothèque qui colle à la séance, et son score.

        Les mots-clés viennent du catalogue GÉNÉRÉ depuis la bibliothèque du
        navigateur. Ils étaient auparavant recopiés à la main ici : la liste
        avait déjà pris du retard, et un schéma ajouté restait donc
        introuvable par ce chemin — c'est ainsi qu'un cours sur le muscle
        strié se faisait croquer à main levée alors que
        `svt_fibre_musculaire` existait.
        """
        contexte = self._contexte_de_rapprochement()
        if not contexte.strip():
            # Un tuple, TOUJOURS : les deux appelants dépaquettent le retour.
            _safe_log("[AutoMatch] Contexte vide — aucun rapprochement")
            return (None, 0)

        schema_id, score = match_schema(contexte)
        _safe_log(f"[AutoMatch] {schema_id or 'aucun'} (score={score}) sur « {contexte[:120]} »")
        return (schema_id, score)

    async def _load_all_resources(self):
        """Load ALL resources from lesson_resources table (for libre mode)."""
        try:
            # Lecture strictement côté serveur : `lesson_resources` est sous
            # RLS et le client anon renvoie alors une liste vide sans erreur.
            # C'était la source du trompeur « Loaded 0 total resources »
            # alors que la bibliothèque distante est bien peuplée.
            supabase = get_supabase_admin()
            result = supabase.table("lesson_resources")\
                .select("*")\
                .order("order_index")\
                .execute()
            
            self.lesson_resources = result.data if result.data else []
            _safe_log(f"[Resources] Libre mode: Loaded {len(self.lesson_resources)} total resources from all lessons")
            await self._charger_matieres_des_lecons()
        except Exception as e:
            _safe_log(f"[Resources] Error loading all resources: {e}")
            self.lesson_resources = []

    async def _charger_matieres_des_lecons(self):
        """Rattache chaque leçon à sa matière, une fois pour la séance.

        En question libre la bibliothèque est chargée en entier : 142 médias,
        toutes matières confondues. Sans cette carte, « explique-moi la chute
        libre » ouvrait un laboratoire de physiologie musculaire, parce que le
        score de rapprochement ne regardait que les mots du titre.
        """
        try:
            supabase = get_supabase_admin()
            matieres = {
                ligne["id"]: ligne.get("name_fr") or ligne.get("name") or ""
                for ligne in (supabase.table("subjects").select("id, name_fr").execute().data or [])
            }
            lecons = supabase.table("lessons")                .select("id, chapters(subject_id)")                .execute().data or []
            carte: dict[str, str] = {}
            for lecon in lecons:
                chapitre = lecon.get("chapters") or {}
                if isinstance(chapitre, list):
                    chapitre = chapitre[0] if chapitre else {}
                nom = matieres.get(chapitre.get("subject_id"))
                normalisee = _normaliser_matiere(nom)
                if normalisee:
                    carte[lecon["id"]] = normalisee
            self.lesson_subjects = carte
            _safe_log(f"[Resources] Matières rattachées à {len(carte)} leçons")
        except Exception as e:
            # Sans la carte on ne filtre plus, mais on n'empêche pas la séance.
            _safe_log(f"[Resources] Impossible de rattacher les matières: {e}")
            self.lesson_subjects = {}

    async def _load_lesson_resources(self, lesson_id: str):
        """Load all resources for the current lesson from lesson_resources table."""
        try:
            supabase = get_supabase_admin()
            
            # Load lesson data with chapter info
            lesson_result = supabase.table("lessons")\
                .select("learning_objectives, content, title_fr, chapter_id, chapters(title_fr, subject_id)")\
                .eq("id", lesson_id)\
                .execute()
            
            if lesson_result.data and len(lesson_result.data) > 0:
                lesson_data = lesson_result.data[0]
                self.lesson_objectives = lesson_data.get("learning_objectives", [])
                _safe_log(f"[Resources] Loaded {len(self.lesson_objectives)} learning objectives")
                
                # Update session_context with correct subject from DB
                chapter_data = lesson_data.get("chapters", {})
                if chapter_data:
                    if chapter_data.get("title_fr"):
                        self.session_context["chapter_title"] = chapter_data["title_fr"]
                    
                    # Get subject name from separate query (nested join doesn't work)
                    subject_id = chapter_data.get("subject_id")
                    if subject_id:
                        subj_result = supabase.table("subjects")\
                            .select("name_fr")\
                            .eq("id", subject_id)\
                            .execute()
                        if subj_result.data and subj_result.data[0].get("name_fr"):
                            db_subject = subj_result.data[0]["name_fr"]
                            self.session_context["subject"] = db_subject
                            _safe_log(f"[Resources] Updated subject from DB: {db_subject}")
                
                if lesson_data.get("title_fr"):
                    self.session_context["lesson_title"] = lesson_data["title_fr"]
            
            # Load resources
            result = supabase.table("lesson_resources")\
                .select("*")\
                .eq("lesson_id", lesson_id)\
                .order("order_index")\
                .execute()
            
            self.lesson_resources = result.data if result.data else []
            _safe_log(f"[Resources] Loaded {len(self.lesson_resources)} resources for lesson {lesson_id}")
            
            # Log each resource's file_path to debug local path issue
            for resource in self.lesson_resources:
                file_path = resource.get('file_path', 'N/A')
                title = resource.get('title', 'N/A')
                _safe_log(f"[Resources] - {title}: {file_path}")
                if file_path and file_path.startswith('/media/'):
                    _safe_log(f"[Resources] WARNING: Resource '{title}' has legacy local path: {file_path}")
                if file_path == 'local:metadata':
                    metadata = resource.get('metadata', {})
                    _safe_log(f"[Resources] local:metadata resource '{title}' — metadata keys: {list(metadata.keys()) if isinstance(metadata, dict) else type(metadata)}")
        except Exception as e:
            _safe_log(f"[Resources] Error loading resources: {e}")
            self.lesson_resources = []
            self.lesson_objectives = []

    def _find_best_resource(self, concepts: list[str], resource_type: str = None, phase: str = None) -> dict:
        """Find the best matching resource based on concepts, type, and phase."""
        if not self.lesson_resources:
            return None
        
        phase_filter = phase or self.current_phase
        candidates = [r for r in self.lesson_resources if not r.get('phase') or r.get('phase') == phase_filter]
        
        if resource_type:
            candidates = [r for r in candidates if r.get('resource_type') == resource_type]
        
        if not candidates:
            candidates = self.lesson_resources
        
        scored = []
        for resource in candidates:
            resource_concepts = resource.get('concepts', [])
            if not resource_concepts:
                score = 0
            else:
                matches = sum(1 for c in concepts if any(rc.lower() in c.lower() or c.lower() in rc.lower() for rc in resource_concepts))
                score = matches
            
            scored.append((score, resource))
        
        scored.sort(key=lambda x: x[0], reverse=True)
        
        if scored and scored[0][0] > 0:
            return scored[0][1]
        
        if candidates:
            return candidates[0]
        
        return None

    async def _auto_suggest_exercise(self):
        """Find and suggest a relevant exercise based on current context."""
        try:
            ctx = self.session_context or {}
            lesson_id = ctx.get("lesson_id") or self.current_lesson_id
            
            if not lesson_id:
                _safe_log("[Exercise] No lesson_id available for exercise suggestion")
                return
            
            supabase = get_supabase()
            
            # Try to find exercises for this lesson
            result = supabase.table("exercises")\
                .select("*")\
                .eq("lesson_id", lesson_id)\
                .order("difficulty_level")\
                .limit(5)\
                .execute()
            
            exercises = result.data if result.data else []
            
            if not exercises:
                # Try to find exercises for the chapter
                chapter_id = ctx.get("chapter_id")
                if chapter_id:
                    result = supabase.table("exercises")\
                        .select("*")\
                        .eq("chapter_id", chapter_id)\
                        .order("difficulty_level")\
                        .limit(5)\
                        .execute()
                    exercises = result.data if result.data else []
            
            if exercises:
                # Pick one based on proficiency
                proficiency = ctx.get("proficiency", "intermédiaire")
                if proficiency == "débutant":
                    exercise = exercises[0]  # Easiest
                elif proficiency == "avancé":
                    exercise = exercises[-1]  # Hardest
                else:
                    exercise = exercises[len(exercises) // 2]  # Middle
                
                _safe_log(f"[Exercise] Suggesting exercise: {exercise.get('id')} - {exercise.get('title', 'Sans titre')}")
                await self.websocket.send_json({
                    "type": "show_exercise",
                    "exercise_id": exercise.get("id"),
                    "exercise": exercise
                })
                self._remember_mode("exercise")
            else:
                _safe_log("[Exercise] No exercises found for current context")
                
        except Exception as e:
            _safe_log(f"[Exercise] Error suggesting exercise: {e}")

    def _fix_overlapping_elements(self, draw_steps: list) -> list:
        """Detect and fix overlapping elements by adjusting their positions."""
        try:
            for step in draw_steps:
                if not isinstance(step, dict) or 'elements' not in step:
                    continue
                
                elements = step['elements']
                if not isinstance(elements, list):
                    continue

                def get_bounds(elem: dict) -> tuple[float, float, float, float]:
                    elem_type = elem.get('type')
                    x = float(elem.get('x', 0) or 0)
                    y = float(elem.get('y', 0) or 0)

                    if elem_type in ['cell', 'circle', 'nucleus']:
                        r = float(elem.get('radius', 50) or 50)
                        return (x - r, y - r, x + r, y + r)

                    width = float(elem.get('width', 100) or 100)
                    height = float(elem.get('height', 50) or 50)
                    return (x, y, x + width, y + height)

                def is_contained(inner: dict, outer: dict) -> bool:
                    outer_type = outer.get('type')
                    if outer_type not in ['cell', 'nucleus']:
                        return False

                    ix1, iy1, ix2, iy2 = get_bounds(inner)
                    ox1, oy1, ox2, oy2 = get_bounds(outer)
                    padding = 8
                    return (
                        ix1 >= ox1 + padding and
                        iy1 >= oy1 + padding and
                        ix2 <= ox2 - padding and
                        iy2 <= oy2 - padding
                    )
                
                # Check each pair of elements for overlap
                for i, elem1 in enumerate(elements):
                    if not isinstance(elem1, dict):
                        continue
                    
                    for j, elem2 in enumerate(elements[i+1:], start=i+1):
                        if not isinstance(elem2, dict):
                            continue
                        
                        # Skip if one is text or arrow (they can overlap)
                        if elem1.get('type') in ['text', 'arrow', 'line'] or elem2.get('type') in ['text', 'arrow', 'line']:
                            continue

                        # Allow intentional containment inside biological containers
                        if is_contained(elem2, elem1) or is_contained(elem1, elem2):
                            continue
                        
                        # Get positions and sizes
                        x1 = elem1.get('x', 0)
                        y1 = elem1.get('y', 0)
                        x2 = elem2.get('x', 0)
                        y2 = elem2.get('y', 0)
                        
                        # Calculate sizes
                        if elem1.get('type') in ['cell', 'circle', 'nucleus']:
                            size1 = elem1.get('radius', 50) * 2
                        elif elem1.get('type') == 'mitochondria':
                            size1 = max(elem1.get('width', 100), elem1.get('height', 50))
                        else:
                            size1 = max(elem1.get('width', 100), elem1.get('height', 50))
                        
                        if elem2.get('type') in ['cell', 'circle', 'nucleus']:
                            size2 = elem2.get('radius', 50) * 2
                        elif elem2.get('type') == 'mitochondria':
                            size2 = max(elem2.get('width', 100), elem2.get('height', 50))
                        else:
                            size2 = max(elem2.get('width', 100), elem2.get('height', 50))

                        b1x1, b1y1, b1x2, b1y2 = get_bounds(elem1)
                        b2x1, b2y1, b2x2, b2y2 = get_bounds(elem2)
                        overlap_x = min(b1x2, b2x2) - max(b1x1, b2x1)
                        overlap_y = min(b1y2, b2y2) - max(b1y1, b2y1)

                        # If overlapping, adjust position
                        if overlap_x > 0 and overlap_y > 0:
                            _safe_log(f"[Whiteboard] Overlap detected between {elem1.get('id')} and {elem2.get('id')}, adjusting...")
                            
                            # Move elem2 away from elem1
                            shift = max(overlap_x, overlap_y) + 20
                            
                            # Calculate direction vector
                            if x2 != x1 or y2 != y1:
                                dx = x2 - x1
                                dy = y2 - y1
                                length = (dx**2 + dy**2)**0.5
                                dx /= length
                                dy /= length
                            else:
                                # If same position, move along the less crowded axis
                                dx = 1 if overlap_x <= overlap_y else 0
                                dy = 0 if overlap_x <= overlap_y else 1
                            
                            # Move elem2 away
                            new_x = x2 + dx * shift
                            new_y = y2 + dy * shift
                            
                            # Keep within canvas bounds (30-570 x 20-380)
                            elem2['x'] = max(30, min(570, new_x))
                            elem2['y'] = max(20, min(380, new_y))
                            
                            _safe_log(f"[Whiteboard] Moved {elem2.get('id')} to ({elem2['x']}, {elem2['y']})")
            
            return draw_steps
        except Exception as e:
            _safe_log(f"[Whiteboard] Error fixing overlaps: {e}")
            return draw_steps

    def _noter_simulation_introuvable(self) -> None:
        """Le tuteur a promis une simulation, et le cours n'en a aucune.

        Il ne le savait pas : `OUVRIR_SIMULATION` demande au serveur de
        chercher, et le serveur ne répondait rien quand il ne trouvait pas. Le
        tuteur promettait donc à nouveau au tour suivant, et encore au
        suivant — trois fois le même paragraphe le 24 août 2026, sur la chute
        libre, sans qu'une seule simulation ne s'ouvre.

        Le constat part au tour d'après par le canal qui sert déjà aux
        désaccords entre l'oral et le tableau : cette fois, il devra la
        DESSINER lui-même.
        """
        _safe_log("[Auto Suggest] Aucune simulation dans le cours : le tuteur devra la générer")
        self._defaut_accord = (
            "Au tour précédent, tu as annoncé une simulation à l'élève et tu as "
            "demandé au système de l'ouvrir. Le cours n'en contient AUCUNE sur "
            "cette notion : rien ne s'est affiché, et l'élève a regardé un écran "
            "vide en t'entendant lui dire de regarder.\n"
            "N'utilise PLUS `OUVRIR_SIMULATION` pour cette notion. Produis "
            "MAINTENANT la simulation toi-même : une ligne `scientific` avec le "
            "moteur `matter`, dans un `show_board` ou un pas `figure` de "
            "`show_live`. Elle exige `measures` (une grandeur lue en direct) ou "
            "`parameters` (un réglage) — sans quoi c'est une animation, pas une "
            "simulation. Rappel d'échelle : `scale:100` avec `gravity.y:1` donne "
            "exactement g = 10 m/s², la valeur du BAC.\n"
            "Si le phénomène ne relève pas de la mécanique 2D, dis-le franchement "
            "et montre l'état AVANT et l'état APRÈS — mais ne promets plus rien "
            "que tu n'envoies pas dans la même réponse."
        )

    def _preparer_l_etape(self, demande: str) -> None:
        """Décide l'étape du tour, avant que le modèle ne parle.

        Le routeur a besoin de savoir CE QUI EXISTE. Les scènes et les modèles
        3D se lisent dans le catalogue, les images et les simulations dans la
        bibliothèque de la séance — sans jamais toucher au réseau : cette
        décision est prise à chaque tour, elle doit rester gratuite.
        """
        try:
            contexte = self._contexte_de_rapprochement()
            # Changer de matière, c'est changer de micro-objectif : les
            # surfaces déjà servies ne valent plus rien pour la nouvelle
            # notion, et les garder fermées priverait l'élève de la scène.
            matiere = self._detect_subject_from_text(demande or "")
            if matiere and matiere != self._matiere_du_micro_objectif:
                self._rouvrir_toutes_les_surfaces()
                self._matiere_du_micro_objectif = matiere
                # Nouvelle notion, nouveau plan : l'élève a droit à sa
                # présentation avant qu'on lui montre quoi que ce soit.
                self._plan_annonce = False
            carte = self._scenes_de_la_matiere(carte_des_visuels(
                contexte, demande, self.lesson_resources,
                lecon_rattachee=True,
            ))
            types = self._available_resource_types()
            self.derniere_etape = router_pedagogique(
                demande=demande,
                contexte=contexte,
                scene_disponible=bool(carte.get("presets")),
                image_disponible="image" in types,
                modele_3d_disponible=bool(carte.get("modeles_3d")),
                simulation_disponible="simulation" in types,
                manipulation_exigee=bool(
                    _CLAME_UNE_SIMULATION.search(_sans_diacritiques(demande or "").lower())
                ),
                # Le briefing d'une leçon rattachée tient déjà lieu de plan ;
                # c'est en question libre que l'élève arrive sans rien.
                # (04/12/2026) Plus de tour « plan seul » : en séance particulière, la question reçoit
                # sa réponse tout de suite (le plan éventuel tient en une phrase, dans le même tour).
                plan_annonce=True,
                deja_montre=self.surfaces_du_micro_objectif,
            )
            self._tour_d_introduction = self.derniere_etape.surface == INTRODUCTION
            if self._tour_d_introduction:
                # Le plan est annoncé DANS ce tour : on le note tout de suite
                # pour que le tour suivant passe à l'explication.
                self._plan_annonce = True
            _safe_log(
                f"[Routeur] Tour préparé — étape {self.derniere_etape.rang} "
                f"{self.derniere_etape.surface} "
                f"(forme attendue : {forme_attendue(f'{demande} {contexte}')})"
            )
        except Exception as exc:
            # Une étape manquante ne doit pas coûter le tour : le tuteur
            # retombe sur son comportement d'avant le routeur.
            self.derniere_etape = None
            self._tour_d_introduction = False
            _safe_log(f"[Routeur] Étape non préparée: {exc}")

    def _bloc_routeur(self) -> str:
        """La consigne d'étape, telle que le modèle doit la lire."""
        etape = getattr(self, "derniere_etape", None)
        if etape is None:
            return ""
        entete = "── ÉTAPE EN COURS (le serveur l'a choisie, tiens-la) ──"
        return entete + "\n" + consigne_d_etape(etape)

    def _support_interdit_ce_tour(self, quoi: str) -> bool:
        """Le tour de présentation ne porte QUE le plan.

        Le routeur retenait déjà toute ouverture côté serveur, mais le bloc
        écrit par le modèle passait à côté : le 29 août 2026, le premier tour
        sur les ondes annonçait le plan ET posait un schéma. L'élève voyait
        une figure avant de savoir ce qu'on allait en faire.

        Le tableau écrit reste autorisé — c'est LUI qui porte le plan.
        """
        if not self._tour_d_introduction:
            return False
        _safe_log(f"[Routeur] {quoi} retenu : le tour de présentation ne porte que le plan")
        return True

    def _noter_surface_servie(self, surface: str) -> None:
        """Retient qu'une surface a déjà servi ce micro-objectif."""
        if surface and surface not in self.surfaces_du_micro_objectif:
            self.surfaces_du_micro_objectif.append(surface)

    def _rouvrir_toutes_les_surfaces(self) -> None:
        """Nouveau micro-objectif : toutes les surfaces redeviennent libres."""
        if self.surfaces_du_micro_objectif:
            _safe_log("[Routeur] Nouveau micro-objectif — surfaces rouvertes")
            self.surfaces_du_micro_objectif = []

    async def _afficher_modele_3d(self, carte: dict[str, Any]) -> bool:
        """Pose le modèle 3D le mieux rapproché, quand la profondeur compte."""
        modeles = carte.get("modeles_3d") or []
        if not modeles:
            return False
        model_id = modeles[0][0]
        definition = MODELES_3D[model_id]
        if await self._afficher_visuel_scientifique(
            normalize_scientific_visual({
                "engine": "three",
                "model": model_id,
                "title": definition["title"],
                "autoplay": model_id != "muscle_excitation_contraction",
                "labels": True,
                "focus": "all",
            }),
            definition["title"],
            model_id,
        ):
            _safe_log(f"[Routeur] Modèle 3D {model_id}")
            self._noter_surface_servie("modele_3d")
            return True
        return False

    async def _afficher_visuel_scientifique(
        self,
        scientific: dict[str, Any] | None,
        titre: str,
        identifiant: str,
    ) -> bool:
        """Pose une figure scientifique sur le tableau. Dit si elle est partie."""
        if scientific is None:
            return False
        await self.websocket.send_json({"type": "hide_media"})
        await self.websocket.send_json({"type": "clear_whiteboard"})
        await self._send_board_or_live(
            titre,
            [{
                "type": "scientific",
                "content": titre,
                "scientific": scientific,
            }],
            context="repli catalogue après média absent",
        )
        self._noter_visuel_affiche(identifiant)
        self._last_resource_surface = "whiteboard"
        return True

    async def _afficher_scene_controlable(
        self, carte: dict[str, Any], preferred_resource_type: str | None
    ) -> bool:
        """Ouvre la scène contrôlable la mieux rapprochée, s'il en existe une.

        Ce sont les « scènes contrôlables » de la bibliothèque visuelle : le
        tuteur les pilote pas à pas pendant qu'il parle, là où une simulation
        HTML reste une page fermée qu'il ne fait qu'ouvrir. C'est pour cela
        qu'elles passent AVANT les médias de la table, et non plus seulement
        en repli quand celle-ci n'a rien donné.

        Le seuil de rapprochement d'`apparier_presets` reste le seul juge de
        la pertinence : sans lui, prioriser les scènes reviendrait à en ouvrir
        une hors sujet, exactement le défaut corrigé la veille.
        """
        veut_scene = (
            preferred_resource_type == "simulation"
            or carte.get("veut_mouvement")
            or not carte.get("veut_croquis")
        )
        presets = carte.get("presets") or []
        if not (veut_scene and presets):
            return False
        preset_id = presets[0][0]
        definition = SCIENTIFIC_PRESETS[preset_id]
        if await self._afficher_visuel_scientifique(
            normalize_scientific_visual({
                "engine": "preset",
                "presetId": preset_id,
                "variant": definition["default_variant"],
                "autoplay": True,
            }),
            definition["title"],
            preset_id,
        ):
            _safe_log(f"[Auto Suggest] Scène contrôlable {preset_id}")
            return True
        return False

    async def _afficher_repli_du_catalogue(
        self, preferred_resource_type: str | None = None
    ) -> bool:
        """Descend vers une scène locale, puis vers un schéma validé.

        `lesson_resources` est une bibliothèque de médias de cours ; ce n'est
        pas le catalogue du tableau. Quand la table est vide, les presets et
        les schémas versionnés existent toujours. Les ignorer transformait une
        préférence de simulation en `media/open` sans résultat.
        """
        contexte = self._contexte_de_rapprochement()
        demande = self._derniere_demande()
        carte = carte_des_visuels(
                contexte, demande, self.lesson_resources,
                lecon_rattachee=True,
            )

        afficher_science = self._afficher_visuel_scientifique

        modeles_3d = carte.get("modeles_3d") or []
        if carte.get("veut_profondeur") and modeles_3d:
            model_id = modeles_3d[0][0]
            definition = MODELES_3D[model_id]
            if await afficher_science(
                normalize_scientific_visual({
                    "engine": "three",
                    "model": model_id,
                    "title": definition["title"],
                    "autoplay": model_id != "muscle_excitation_contraction",
                    "labels": True,
                    "focus": "all",
                }),
                definition["title"],
                model_id,
            ):
                _safe_log(f"[Auto Suggest] Repli catalogue: modèle 3D {model_id}")
                return True

        # Ce qui bouge d'abord, le trait ensuite : la scène n'attend plus que
        # la demande contienne un mot de mouvement. Seul un élève qui réclame
        # un croquis la fait passer son tour.
        if await self._afficher_scene_controlable(carte, preferred_resource_type):
            return True

        # Une demande de croquis garde sa forme ; dans les autres cas la
        # planche de référence, plus complète, passe avant le croquis.
        candidat = (
            carte.get("croquis")
            if carte.get("veut_croquis") and carte.get("croquis")
            else carte.get("reference") or carte.get("croquis")
        )
        if candidat:
            schema_id = candidat[0]
            if self._deja_a_l_ecran(schema_id):
                _safe_log(f"[Auto Suggest] Schéma {schema_id} déjà à l'écran — conservé tel quel")
                self._last_resource_surface = "whiteboard"
                return True
            await self.websocket.send_json({"type": "hide_media"})
            await self.websocket.send_json({"type": "clear_whiteboard"})
            await self.websocket.send_json({
                "type": "whiteboard_schema",
                "schema_id": schema_id,
            })
            self._noter_visuel_affiche(schema_id)
            self._remember_mode("whiteboard")
            self._last_resource_surface = "whiteboard"
            _safe_log(
                f"[Auto Suggest] Repli catalogue: schéma {schema_id} "
                f"({schema_title(schema_id)})"
            )
            return True

        # Sans planche ni croquis, un modèle 3D pertinent reste préférable
        # au silence, même si l'élève n'a pas prononcé le mot « 3D ».
        if modeles_3d:
            model_id = modeles_3d[0][0]
            definition = MODELES_3D[model_id]
            if await afficher_science(
                normalize_scientific_visual({
                    "engine": "three",
                    "model": model_id,
                    "title": definition["title"],
                    "autoplay": model_id != "muscle_excitation_contraction",
                    "labels": True,
                    "focus": "all",
                }),
                definition["title"],
                model_id,
            ):
                _safe_log(f"[Auto Suggest] Repli catalogue: modèle 3D {model_id}")
                return True

        return False

    def _scenes_de_la_matiere(self, carte: dict[str, Any]) -> dict[str, Any]:
        """La carte, débarrassée des scènes d'une AUTRE matière.

        Le seuil de rapprochement des scènes est descendu à un point : sans
        lui, la scène du chapitre — celle qui convenait — restait invisible et
        le tuteur ouvrait une photo à la place. Ce qui protégeait du hors-sujet
        n'est plus le seuil mais la matière, qui est un juge bien plus sûr.
        """
        matiere = self._matiere_demandee()
        if not matiere:
            return carte
        filtree = dict(carte)
        for cle in ("presets", "modeles_3d"):
            retenus = [
                item for item in (carte.get(cle) or [])
                if _matiere_du_visuel(item[0]) in (None, matiere)
            ]
            ecartes = len(carte.get(cle) or []) - len(retenus)
            if ecartes:
                _safe_log(f"[Routeur] {ecartes} {cle} d'une autre matière écarté(s)")
            filtree[cle] = retenus
        return filtree

    def _matiere_de_la_ressource(self, resource: dict) -> str | None:
        """La matière d'un média : sa leçon d'abord, son chemin ensuite."""
        par_lecon = self.lesson_subjects.get(resource.get("lesson_id"))
        return par_lecon or _matiere_du_chemin(resource)

    def _matiere_demandee(self) -> str | None:
        """La matière que l'élève vient de nommer, sinon celle de la séance.

        On lit d'abord la seule dernière demande : en question libre l'élève
        change de matière d'un message à l'autre, et le contexte de séance
        garderait la précédente. On ne retombe sur le contexte que si la phrase
        ne dit rien, et jamais sur une matière par défaut — mieux vaut ne pas
        filtrer que filtrer sur une matière inventée.
        """
        depuis_demande = self._detect_subject_from_text(self._derniere_demande())
        if depuis_demande:
            return depuis_demande
        return self._infer_subject_from_context(fallback=None)

    async def _auto_suggest_resource(self, preferred_resource_type: str = None) -> bool:
        """Ouvre la ressource la plus pertinente. Dit si elle en a ouvert une.

        Elle ne le disait pas, et l'appelant masquait le tableau AVANT de
        l'appeler. Quand aucune ressource ne correspondait — le cas le plus
        courant en question libre, où la séance n'a pas de leçon rattachée —
        la fonction sortait en silence par l'un de ses trois `return`, et
        l'élève se retrouvait devant un panneau VIDE : son tableau venait de
        disparaître et rien ne l'avait remplacé.

        Constaté le 24 août 2026, chute libre : « peux-tu créer une
        simulation ? », le tuteur promet, le tableau s'efface, rien n'arrive.
        """
        self._last_resource_surface = None
        if self._tour_d_introduction:
            _safe_log("[Routeur] Tour de présentation — aucun support n'est ouvert")
            return False
        try:
            _safe_log(f"[Auto Suggest] Starting resource suggestion...")

            # Reload resources fresh from DB to get latest updates
            if self.current_lesson_id:
                await self._load_lesson_resources(self.current_lesson_id)
            elif not self.lesson_resources:
                supabase = get_supabase_admin()
                result = supabase.table("lesson_resources")\
                    .select("*")\
                    .order("order_index")\
                    .execute()
                self.lesson_resources = result.data if result.data else []
                _safe_log(f"[Auto Suggest] Fallback loaded {len(self.lesson_resources)} resources without lesson_id")
            
            demande_courante = self._derniere_demande()
            contexte_courant = self._contexte_de_rapprochement()
            carte_scenes = self._scenes_de_la_matiere(carte_des_visuels(
                contexte_courant, demande_courante, self.lesson_resources,
                lecon_rattachee=True,
            ))

            if not self.lesson_resources:
                _safe_log("[Auto Suggest] Aucun média DB — repli vers le catalogue du tableau")
                return await self._afficher_repli_du_catalogue(preferred_resource_type)
            
            _safe_log(f"[Auto Suggest] Available resources: {len(self.lesson_resources)}")
            
            # Get recent conversation context (last AI response + last student input)
            recent_texts = []
            for msg in self.conversation_history[-4:]:
                recent_texts.append(msg.get('content', ''))
            combined_text = " ".join(recent_texts).lower()
            _safe_log(f"[Auto Suggest] Context text length: {len(combined_text)} chars")
            
            target_resource_type = preferred_resource_type or resource_decision_service.choose_resource_type(
                phase=self.current_phase,
                lesson_title=self.session_context.get("lesson_title", ""),
                objective=self.session_context.get("objective", ""),
                proficiency=self.session_context.get("proficiency", "intermédiaire"),
                available_resource_types=self._available_resource_types(),
                recent_modes=self.recent_resource_modes,
                simulation_active=bool(self.simulation_state.get("id")),
            )
            
            # Both Supabase URLs and versioned /media/ assets are valid. Local
            # assets are shipped with the frontend build and served by nginx.
            def has_presentable_payload(resource: dict) -> bool:
                metadata = resource.get("metadata") or {}
                return bool(
                    resource.get("file_path")
                    or resource.get("external_url")
                    or (
                        isinstance(metadata, dict)
                        and (
                            isinstance(metadata.get("scientific"), dict)
                            or metadata.get("schema_id") in SCHEMA_IDS
                        )
                    )
                )

            # Une ressource d'une AUTRE matière est hors sujet, quel que soit
            # son score. Le 28 août 2026, « explique-moi la chute libre »
            # ouvrait le PhysioLab du muscle et « un cours sur les ondes »
            # l'AtmosLab de la pollution : deux laboratoires de SVT, choisis
            # parce que le bonus `is_primary` pesait plus que les mots du
            # titre. Mieux vaut le repli du catalogue qu'un contenu qui parle
            # d'autre chose.
            # Uniquement quand la bibliothèque entière est en jeu. Dans une
            # leçon rattachée, les médias sont déjà ceux de la bonne matière,
            # et certains n'ont ni fichier ni leçon connue : les filtrer les
            # ferait disparaître sans raison.
            matiere_visee = None if self.current_lesson_id else self._matiere_demandee()

            def candidats(type_voulu: str) -> list[dict]:
                retenus = [
                    r for r in self.lesson_resources
                    if r.get('resource_type') == type_voulu
                    and has_presentable_payload(r)
                    and not _est_croquis(r)
                    and (
                        not matiere_visee
                        or self._matiere_de_la_ressource(r) == matiere_visee
                    )
                ]
                return retenus

            # UNE étape, UNE surface, UNE action. L'ordre est fixe — scène,
            # image, modèle 3D, simulation, cahier — et chaque marche a sa
            # condition : la 3D ne sert que si la profondeur compte, la
            # simulation que si manipuler change la compréhension. Le modèle
            # explique ; c'est ici que le serveur valide le choix.
            # L'étape a déjà été décidée AVANT que le modèle parle, et c'est
            # elle qu'il a reçue comme consigne. En recalculer une seconde ici
            # la faisait changer entre-temps — le contexte a grossi de toute la
            # réponse — et le tuteur annonçait une image pendant que le serveur
            # ouvrait autre chose. On rejoue le routeur uniquement quand aucune
            # étape n'a pu être préparée.
            etape = self.derniere_etape
            if etape is None:
                etape = router_pedagogique(
                    demande=demande_courante,
                    contexte=contexte_courant,
                    scene_disponible=bool(carte_scenes.get("presets")),
                    image_disponible=bool(candidats("image")),
                    modele_3d_disponible=bool(carte_scenes.get("modeles_3d")),
                    simulation_disponible=bool(candidats("simulation")),
                    manipulation_exigee=preferred_resource_type == "simulation"
                    and _CLAME_UNE_SIMULATION.search(_sans_diacritiques(demande_courante).lower()) is not None,
                    deja_montre=self.surfaces_du_micro_objectif,
                )
                self.derniere_etape = etape
            _safe_log(
                f"[Routeur] Étape {etape.rang} — {etape.surface} "
                f"({etape.raison}), repli={etape.repli}"
            )

            # Une marche peut échouer à l'affichage même quand le routeur la
            # croyait tenable. On prend alors le REPLI qu'elle porte, pas le
            # cahier : descendre de quatre marges d'un coup priverait l'élève
            # de la simulation que la scène devait seulement précéder.
            surface_a_tenir = etape.surface
            if surface_a_tenir == "scene":
                if await self._afficher_scene_controlable(carte_scenes, preferred_resource_type):
                    self._noter_surface_servie("scene")
                    return True
                _safe_log("[Routeur] Scène indisponible — descente d'une marche")
                surface_a_tenir = etape.repli or "cahier"

            if surface_a_tenir == "modele_3d":
                if await self._afficher_modele_3d(carte_scenes):
                    return True
                _safe_log("[Routeur] Modèle 3D indisponible — descente d'une marche")
                surface_a_tenir = "image"

            target_resource_type = {"image": "image", "simulation": "simulation"}.get(
                surface_a_tenir
            )
            if not target_resource_type:
                # Le cahier : rien à ouvrir, tout à écrire.
                return await self._afficher_repli_du_catalogue(preferred_resource_type)

            candidate_resources = candidats(target_resource_type)
            if matiere_visee:
                _safe_log(
                    f"[Auto Suggest] Matière demandée: {matiere_visee} — "
                    f"{len(candidate_resources)} {target_resource_type}(s) retenu(s)"
                )

            if not candidate_resources:
                _safe_log(
                    f"[Auto Suggest] Aucun média {target_resource_type} valide — "
                    "repli vers le catalogue du tableau"
                )
                return await self._afficher_repli_du_catalogue(preferred_resource_type)
            
            # Score resources by concept match
            best_resource = None
            best_score = -1
            for resource in candidate_resources:
                score = 0
                title = (resource.get('title') or '').lower()
                description = (resource.get('description') or '').lower()
                concepts = resource.get('concepts', []) or []
                metadata = resource.get('metadata', {}) or {}

                # Advanced investigation labs are the preferred simulation
                # surface; short drills remain available for consolidation.
                if metadata.get('is_primary'):
                    score += 12
                if resource.get('phase') == self.current_phase:
                    score += 5
                
                # Check concept matches
                for concept in concepts:
                    if concept.lower() in combined_text:
                        score += 3
                
                # Check title keywords in context
                for word in title.split():
                    if len(word) > 3 and word in combined_text:
                        score += 2
                
                # Check description keywords
                for word in description.split():
                    if len(word) > 3 and word in combined_text:
                        score += 1
                
                if score > best_score:
                    best_score = score
                    best_resource = resource
            
            if best_resource:
                _safe_log(f"[Auto Suggest] Best match: {best_resource.get('title')} (score: {best_score})")
                surface = await self._display_resource(best_resource)
            else:
                # Fallback: show first resource of the preferred type
                _safe_log(f"[Auto Suggest] No concept match, showing first {target_resource_type}")
                surface = await self._display_resource(candidate_resources[0])
            self._last_resource_surface = surface
            if surface:
                self._noter_surface_servie(surface_a_tenir)
                return True
            return await self._afficher_repli_du_catalogue(preferred_resource_type)

        except Exception as e:
            _safe_log(f"[Auto Suggest] ERROR: {str(e)}")
            import traceback
            traceback.print_exc()
            return await self._afficher_repli_du_catalogue(preferred_resource_type)

    async def _masquer_tableau_apres_media(self) -> None:
        """Efface le tableau, sauf quand la simulation attend qu'il ait parlé.

        Le masquage suivait l'ouverture du média sans condition. Depuis que le
        tuteur écrit AVANT de lancer, cet ordre effaçait sa propre annonce à
        la seconde où il venait de l'écrire.
        """
        if self._media_en_attente:
            _safe_log("[Display] Tableau conservé : la simulation attend la fin du script")
            return
        await self.websocket.send_json({"type": "hide_whiteboard"})

    async def _annoncer_au_tableau(
        self, titre: str, description: str, resource: dict
    ) -> bool:
        """Écrit au tableau ce que la simulation va montrer. Dit si c'est parti.

        Le tuteur ouvrait la scène en silence : l'élève voyait un laboratoire
        apparaître sans savoir ce qu'il devait y regarder. Deux lignes de
        craie — ce que c'est, ce qu'on y cherche — suffisent à en faire une
        consigne au lieu d'une image.
        """
        self._media_en_attente = False
        lignes: list[dict] = []
        texte = (description or "").strip()
        if texte:
            lignes.append({"type": "text", "content": texte[:280]})
        notions = resource.get("concepts") or []
        if isinstance(notions, list):
            retenues = [str(n).strip() for n in notions[:4] if str(n).strip()]
            for rang, notion in enumerate(retenues, start=1):
                lignes.append({
                    "type": "step",
                    "label": str(rang),
                    "content": notion,
                })
        if not lignes:
            return False
        await self._send_board_or_live(
            titre or "Ce que tu vas observer",
            lignes,
            context="annonce avant l'ouverture d'une simulation",
        )
        self._media_en_attente = True
        _safe_log(f"[Display Resource] Annonce au tableau avant la simulation: {titre}")
        return True

    async def _display_resource(self, resource: dict):
        """Display a resource and return the surface that really received it."""
        import time

        self._media_en_attente = False
        
        resource_type = resource.get('resource_type')
        file_path = resource.get('file_path')
        title = resource.get('title', '')
        description = resource.get('description', '')
        metadata = resource.get('metadata') or {}
        
        _safe_log(f"[Display Resource] Attempting to display: {title}")
        _safe_log(f"[Display Resource] Type: {resource_type}, Path: {file_path}")

        schema_id = str(metadata.get('schema_id') or '').strip() if isinstance(metadata, dict) else ''
        if schema_id:
            if schema_id not in SCHEMA_IDS:
                _safe_log(f"[Display Resource] Unknown schema_id ignored: {schema_id!r}")
                return None
            await self.websocket.send_json({"type": "hide_media"})
            await self._send_board_or_live(title or "Croquis du cours", [{
                "type": "schema",
                "schema_id": schema_id,
                "content": description,
            }], context="croquis ressource du cours")
            _safe_log(f"[Resources] Displayed schema on Live Board: {schema_id}")
            self._noter_visuel_affiche(schema_id)
            return "whiteboard"
        
        scientific_payload = metadata.get('scientific') if isinstance(metadata, dict) else None
        if file_path == MITOCHONDRION_3D_FALLBACK_PATH and not isinstance(scientific_payload, dict):
            scientific_payload = MITOCHONDRION_3D_SPEC
        scientific = normalize_scientific_visual(scientific_payload)
        if scientific is not None:
            await self.websocket.send_json({"type": "hide_media"})
            await self._send_board_or_live(title or scientific.get("title", "Mitochondrie 3D"), [{
                "type": "scientific",
                "content": description,
                "scientific": scientific,
            }], context="ressource scientifique du cours")
            _safe_log(f"[Resources] Displayed scientific visual: {title}")
            self._noter_visuel_affiche(scientific.get("presetId") or scientific.get("model"))
            return "whiteboard"

        if not file_path and not resource.get('external_url'):
            _safe_log(f"[Display Resource] No file_path or external_url for {title}")
            return None
        
        url = file_path or resource.get('external_url')
        
        # Handle 'local:metadata' — simulation HTML stored in the metadata column
        if url == 'local:metadata':
            import urllib.parse
            metadata = resource.get('metadata', {})
            html_content = metadata.get('html') or metadata.get('content') or metadata.get('simulation_html', '')
            if html_content:
                url = 'data:text/html;charset=utf-8,' + urllib.parse.quote(html_content, safe='')
                _safe_log(f"[Display Resource] Built data:text/html URL from metadata ({len(html_content)} chars)")
            else:
                _safe_log(f"[Display Resource] ERROR: file_path is 'local:metadata' but no HTML found in metadata keys: {list(metadata.keys())}")
                return None
        
        if url.startswith('/media/'):
            _safe_log(f"[Display Resource] Serving versioned frontend asset: {url}")
        
        # Add cache-busting timestamp to force fresh reload of images
        # This prevents browser/CDN from serving stale cached versions
        if url.startswith('data:'):
            url_with_cache_buster = url
        elif '?' in url:
            cache_buster = f"&_t={int(time.time())}"
            url_with_cache_buster = url + cache_buster
        else:
            cache_buster = f"?_t={int(time.time())}"
            url_with_cache_buster = url + cache_buster
        
        _safe_log(f"[Display Resource] URL with cache buster: {url_with_cache_buster}")
        
        if resource_type == 'image':
            await self.websocket.send_json({
                "type": "show_media",
                "media": {
                    "type": "image",
                    "url": url_with_cache_buster,
                    "caption": title,
                    "trigger": description
                }
            })
            self._remember_mode("image")
        elif resource_type == 'video':
            await self.websocket.send_json({
                "type": "show_media",
                "media": {
                    "type": "video",
                    "url": url_with_cache_buster,
                    "caption": title
                }
            })
            self._remember_mode("video")
        elif resource_type == 'simulation':
            # Le tuteur annonce, écrit, PUIS lance. Une simulation posée sans
            # un mot laissait l'élève devant un écran qu'il ne savait pas
            # regarder : le tableau dit d'abord ce qu'il va y voir, et la
            # simulation prend la surface quand le script est fini.
            await self._annoncer_au_tableau(title, description, resource)
            await self.websocket.send_json({
                "type": "show_media",
                "defer": self._media_en_attente,
                "media": {
                    "type": "simulation",
                    "url": url,
                    "caption": title
                }
            })
            self._remember_mode("simulation")
        elif resource_type == 'exam':
            await self.websocket.send_json({
                "type": "show_exam",
                "exam_url": url,
                "title": title,
                "description": description
            })
            self._remember_mode("exam")
        
        _safe_log(f"[Resources] Displayed {resource_type}: {title}")
        return "media" if resource_type in {"image", "video", "simulation"} else "exam"

    async def _handle_simulation_manifest(self, message: dict):
        """Handle simulation manifest — learn about ANY simulation's capabilities."""
        simulation_id = message.get('simulation_id', 'unknown')
        capabilities = message.get('capabilities', {})
        page_text = message.get('page_text', '')

        # The native simulation can announce itself before the frontend's
        # fallback poll. Keep the running state machine and only enrich a
        # duplicate manifest when it contains more capabilities.
        existing_orch = self.simulation_orchestration.get(simulation_id)
        if existing_orch and not existing_orch.get('finalized'):
            # Les laboratoires au tableau renvoient leur manifeste une fois les repères
            # pointables connus (après le premier dessin) : on fusionne ce qu'il apporte.
            existing_manifest = existing_orch.setdefault('manifest', {})
            if simulation_explication.fusionner_manifeste(existing_manifest, {'capabilities': capabilities, 'page_text': page_text}):
                _safe_log(f"[Simulation] Enriched duplicate manifest for '{simulation_id}' "
                          f"(repères={len(simulation_explication.reperes_du_manifeste(existing_manifest))})")
            else:
                _safe_log(f"[Simulation] Ignored duplicate manifest for '{simulation_id}'")
            return

        self.simulation_orchestration[simulation_id] = {
            'manifest': {
                'id': simulation_id,
                'capabilities': capabilities,
                'page_text': page_text,
            },
            'states_seen': [],
            'state_results': {},
            'step_count': 0,
            'finalized': False,
            # ---- STATE MACHINE ----
            # Phases: RUNNING_VARIANT | WAITING_STUDENT | EVALUATING | DONE
            'phase': 'RUNNING_VARIANT',
            'current_variant_index': 0,
            'variants_completed': [],
            'student_answers': [],
            'evaluations': [],
            # Mode libre (04/12/2026) : la scène est une figure de la banque que le tuteur a déjà commentée en la
            # montrant. Pas de commentaire automatique de ce qui s'y est passé, pas de question ni de résumé final.
            'passif': self.session_mode == "libre",
        }

        _safe_log(f"[Simulation] Manifest received for '{simulation_id}'")
        _safe_log(f"[Simulation]   globals: {capabilities.get('globals', [])}")
        _safe_log(f"[Simulation]   buttons: {[b.get('text') for b in capabilities.get('buttons', [])]}")
        _safe_log(f"[Simulation]   page_text: {page_text[:120]}...")

        # Automatically start the first variant to kick off orchestration
        orch = self.simulation_orchestration[simulation_id]
        variants = self._get_simulation_variants(orch)
        if variants:
            # (16/12/2026) une scène à plusieurs expériences s'ouvre sur celle de SON adresse (« vue=manioc_2026 ») : la
            # première de la liste (la VMA de 2016) démarrait pendant que le tuteur expliquait le manioc
            vue = getattr(self, "_vue_de_la_scene", "")
            first = next((v for v in variants if vue and (v.get("params") or {}).get("variant_id") == vue), variants[0])
            orch['current_variant_index'] = variants.index(first)
            _safe_log(f"[Simulation] Auto-starting first variant: {first['label']} ({first['command']})")
            await asyncio.sleep(1.5)  # Give iframe time to fully initialize
            await self._send_simulation_control(
                simulation_id, first['command'], first['params'],
                f"Lancement de la simulation: {first['label']}"
            )
            # Also send 'start' if the command was set_variant (need both)
            if first['command'] != 'start':
                await asyncio.sleep(0.5)
                await self._send_simulation_control(simulation_id, 'start', {})
            await self._aligner_simulation_sur_la_parole(simulation_id)
        else:
            _safe_log(f"[Simulation] No variants found, sending generic start")
            await asyncio.sleep(1.0)
            await self._send_simulation_control(simulation_id, 'start', {})

    async def _handle_simulation_update(self, message: dict):
        """Handle simulation state updates — deterministic state machine.
        
        STATE MACHINE PHASES:
        RUNNING_VARIANT  — simulation is animating, ignore intermediate updates
        INTERPRETING     — variant just finished, LLM interprets + asks question
        WAITING_STUDENT  — waiting for student to answer the question
        EVALUATING       — student answered, LLM evaluates the answer
        SWITCHING        — sending command to start the next variant
        DONE             — all variants explored, final summary sent
        """
        scientific_state = normalize_scientific_state(message)
        if scientific_state:
            self.simulation_state = scientific_state
            self.simulation_history.append({
                'timestamp': message.get('timestamp'),
                'actions': scientific_state['actions'],
                'state': scientific_state['state'],
            })
            # Ces scènes sont pilotées par `scientific_control`, pas par
            # l'orchestrateur des laboratoires HTML et leurs manifests.
            return

        simulation_id = message.get('simulation_id', 'unknown')
        student_actions = message.get('student_actions', [])
        current_state = message.get('current_state', {})
        objective_progress = message.get('objective_progress', 0)

        _safe_log(f"[Simulation] Update: {simulation_id} | actions={len(student_actions)} | progress={objective_progress*100:.0f}%")

        self.simulation_state = {
            'id': simulation_id,
            'state': current_state,
            'actions': student_actions,
            'progress': objective_progress
        }

        self.simulation_history.append({
            'timestamp': message.get('timestamp'),
            'actions': student_actions,
            'state': current_state
        })

        # Find the orchestration entry — try exact ID and any stored ID
        orch = self._find_simulation_orch(simulation_id)
        if not orch:
            _safe_log(f"[Simulation] No orchestration found for '{simulation_id}', ignoring")
            return

        orch.setdefault('states_seen', []).append(current_state)
        orch['step_count'] = orch.get('step_count', 0) + 1

        # L'élève vient de vérifier une réponse dans le laboratoire : indice en pointant le
        # repère qui manque, puis relance et ré-explication s'il échoue encore.
        reaction = simulation_explication.decider_reaction(orch, current_state, student_actions)
        if reaction:
            asyncio.create_task(self._sim_reagir_verification(orch, simulation_id, current_state, reaction))

        phase = orch.get('phase', 'RUNNING_VARIANT')
        _safe_log(f"[Simulation] Phase={phase} | variant_idx={orch.get('current_variant_index', 0)}")

        # ---- DETECT: has a variant just finished? ----
        # Check simulation_status field (new template) or last action (legacy)
        sim_status = current_state.get('simulation_status', '')
        last_action = student_actions[-1] if student_actions else ''
        if isinstance(last_action, dict):
            last_action = last_action.get('action', str(last_action))

        is_finished = (
            sim_status == 'finished'
            or last_action == 'finish_simulation'
            # Legacy fallback: if state has result-like keys
            or 'atp_produced' in current_state
            or ('pathway' in current_state and 'atp_produced' not in current_state and sim_status != 'running')
        )
        variant_just_finished = is_finished and phase == 'RUNNING_VARIANT'

        if variant_just_finished and orch.get('passif'):
            orch['phase'] = 'DONE'
            orch['finalized'] = True
            _safe_log(f"[Simulation] '{simulation_id}' terminée (mode libre) : pas de commentaire automatique")
            return

        if variant_just_finished:
            # Store this variant's results
            variant_idx = orch.get('current_variant_index', 0)
            orch['state_results'][variant_idx] = current_state.copy()
            orch['variants_completed'].append(current_state.copy())
            orch['phase'] = 'INTERPRETING'
            _safe_log(f"[Simulation] Variant {variant_idx} finished! Interpreting...")

            # Determine variant info for LLM
            await self._sim_interpret_and_ask(orch, simulation_id, current_state)

    async def _sim_reagir_verification(self, orch: dict, simulation_id: str, state: dict, reaction: str):
        """Réaction du professeur à une vérification ratée dans le laboratoire.

        ``indice`` : il nomme ce qui est juste et pointe le repère qui manque.
        ``relance`` : il relance la simulation lui-même et la ré-explique autrement,
        repère par repère. Le texte est affiché et dit ; les actions ``<ui>`` passent
        par le circuit habituel (le professeur vole, montre ou appuie).
        """
        manifest = orch.get('manifest', {}) or {}
        variante = str(state.get('current_variant') or '') or None
        echecs = simulation_explication.nombre_echecs(orch, variante)
        prompt = simulation_explication.prompt_reexplication(
            self.session_context or {}, manifest, variante, state, echecs
        )
        try:
            ai_text = await llm_service.chat(
                messages=[{"role": "user", "content": prompt}],
                system_prompt="Tu es un professeur bienveillant et exigeant. Tu réponds en français simple, "
                              "avec les actions <ui> demandées, sans balise <eval>.",
                max_tokens=420,
            )
        except Exception as e:
            _safe_log(f"[Simulation] LLM error in réaction '{reaction}': {e}")
            return
        texte = self._extract_display_text(ai_text).strip()
        if not texte:
            return
        _safe_log(f"[Simulation] Réaction '{reaction}' (échecs={echecs}) : {texte[:100]}…")
        self.conversation_history.append({"role": "assistant", "content": ai_text})
        await self.websocket.send_json({"type": "ai_response", "text": texte})
        asyncio.create_task(self.generate_and_send_audio_chunks(texte))
        try:
            await self._execute_ai_commands(
                ai_text, suppress_draw=True, suppress_media=True, suppress_whiteboard=True,
            )
        except Exception as e:
            _safe_log(f"[Simulation] commandes de la réaction non exécutées : {e}")

    def _find_simulation_orch(self, simulation_id: str):
        """Find orchestration entry, handling ID mismatches."""
        if simulation_id in self.simulation_orchestration:
            return self.simulation_orchestration[simulation_id]
        # Try to find any orchestration entry (there should be only one active)
        for orch_id, orch in self.simulation_orchestration.items():
            if orch.get('manifest'):
                # Link this simulation_id to the existing entry
                _safe_log(f"[Simulation] Linking '{simulation_id}' to existing orch '{orch_id}'")
                self.simulation_orchestration[simulation_id] = orch
                return orch
        return None

    # ---------------------------------------------------------------------------
    # DETERMINISTIC STATE MACHINE ORCHESTRATION
    # Backend controls the flow — LLM is only used for text generation
    # ---------------------------------------------------------------------------

    def _get_simulation_variants(self, orch: dict) -> list:
        """Determine the variants to explore based on manifest capabilities.
        
        Priority:
        1. SIMULATION_CONFIG.variants from manifest (new template)
        2. Button pattern detection (O2 / simulate)
        3. Generic fallback
        """
        caps = orch.get('manifest', {}).get('capabilities', {})
        config = caps.get('config', {})
        buttons = caps.get('buttons', [])
        globals_list = caps.get('globals', [])

        # ── 1) New template: SIMULATION_CONFIG.variants declared ──
        config_variants = config.get('variants', [])
        if config_variants:
            result = []
            for v in config_variants:
                result.append({
                    'label': v.get('label', v.get('id', 'Variante')),
                    'command': 'set_variant',
                    'params': {'variant_id': v.get('id')},
                })
            if result:
                _safe_log(f"[Simulation] Using SIMULATION_CONFIG variants: {[v['label'] for v in result]}")
                return result

        # ── 2) Button pattern: O2/No-O2 ──
        button_texts = ' '.join((b.get('text', '') + ' ' + (b.get('className', ''))) for b in buttons).lower()
        if 'o2' in button_texts or 'oxygène' in button_texts or 'oxygen' in button_texts:
            return [
                {'label': 'Respiration aérobie (avec O₂)', 'command': 'set_oxygen', 'params': {'oxygen_present': True}},
                {'label': 'Fermentation (sans O₂)', 'command': 'set_oxygen', 'params': {'oxygen_present': False}},
            ]

        # ── 3) Global function: simulate(bool) ──
        if 'simulate' in globals_list:
            return [
                {'label': 'Condition 1', 'command': 'call_function', 'params': {'name': 'simulate', 'args': [True]}},
                {'label': 'Condition 2', 'command': 'call_function', 'params': {'name': 'simulate', 'args': [False]}},
            ]

        # ── 4) Multiple buttons → one variant per button ──
        if len(buttons) >= 2:
            result = []
            for i, b in enumerate(buttons):
                btn_text = (b.get('text', '') or '').strip()
                if not btn_text or btn_text.lower() in ('reset', 'réinitialiser', 'pause'):
                    continue
                btn_id = b.get('id')
                if btn_id:
                    result.append({'label': btn_text, 'command': 'click_button', 'params': {'id': btn_id}})
                else:
                    result.append({'label': btn_text, 'command': 'click_button', 'params': {'selector': f'button:nth-child({i+1})'}})
            if result:
                return result

        # ── 5) Fallback: just start ──
        return [
            {'label': 'Simulation', 'command': 'start', 'params': {}},
        ]

    async def _sim_interpret_and_ask(self, orch: dict, simulation_id: str, state: dict):
        """After a variant finishes: LLM interprets results + asks a question. Then WAIT."""
        variant_idx = orch.get('current_variant_index', 0)
        variants = self._get_simulation_variants(orch)
        variant_label = variants[variant_idx]['label'] if variant_idx < len(variants) else f'Variante {variant_idx+1}'
        
        manifest_config = orch.get('manifest', {}).get('capabilities', {}).get('config', {})
        configured_variants = manifest_config.get('variants', []) if isinstance(manifest_config, dict) else []
        variant_objective = ''
        if variant_idx < len(configured_variants):
            variant_objective = configured_variants[variant_idx].get('objective', '')

        # Keep sequences, errors and observations structured so the LLM reads
        # the experiment exactly as the student produced it.
        state_summary = json.dumps(state, ensure_ascii=False, default=str, indent=2) if state else '{}'
        if len(state_summary) > 7000:
            state_summary = state_summary[:7000] + '…'
        ctx = self.session_context

        prompt = f"""Tu es un tuteur IA en {ctx.get('subject', 'Sciences')} pour un élève de 2ème BAC.
Leçon: {ctx.get('lesson_title', '')}
Objectif: {ctx.get('objective', '')}

La simulation vient de terminer la variante: {variant_label}
Objectif scientifique de la variante: {variant_objective or ctx.get('objective', '')}
ÉTAT STRUCTURÉ RÉEL DE L'EXPÉRIENCE:
{state_summary}

CONSIGNE: 
1. Cite une manipulation réellement effectuée par l'élève et une observation présente dans l'état.
2. Explique en 2 phrases maximum le mécanisme scientifique correspondant.
3. Pose UNE question de compréhension fondée sur les séquences ou résultats affichés.

IMPORTANT: N'invente aucune donnée absente de l'état. Sois concis. Parle en français. Termine par ta question."""

        try:
            ai_text = await llm_service.chat(
                messages=[{"role": "user", "content": prompt}],
                system_prompt="Tu es un tuteur scientifique bienveillant. Sois concis et clair.",
                max_tokens=300,
            )
        except Exception as e:
            _safe_log(f"[Simulation] LLM error in interpret: {e}")
            ai_text = f"Nous venons d'observer les résultats de {variant_label}. Qu'as-tu remarqué ?"

        # Send to student
        self.conversation_history.append({"role": "assistant", "content": ai_text})
        await self.websocket.send_json({"type": "ai_response", "text": ai_text})
        asyncio.create_task(self.generate_and_send_audio_chunks(ai_text))

        # Switch phase to WAITING_STUDENT
        orch['phase'] = 'WAITING_STUDENT'
        _safe_log(f"[Simulation] Phase → WAITING_STUDENT (waiting for student answer)")

    async def handle_simulation_student_answer(self, student_text: str):
        """Called when student sends text while simulation is in WAITING_STUDENT phase.
        Returns True if the answer was handled by simulation orchestration."""
        # Find active simulation orchestration
        active_orch = None
        active_sim_id = None
        for sim_id, orch in self.simulation_orchestration.items():
            if orch.get('phase') == 'WAITING_STUDENT':
                active_orch = orch
                active_sim_id = sim_id
                break

        if not active_orch:
            return False  # No simulation waiting — let normal chat handle it

        _safe_log(f"[Simulation] Student answered while WAITING_STUDENT: '{student_text[:80]}...'")
        active_orch['student_answers'].append(student_text)
        active_orch['phase'] = 'EVALUATING'

        # LLM evaluates the student's answer
        variant_idx = active_orch.get('current_variant_index', 0)
        variant_state = active_orch.get('state_results', {}).get(variant_idx, {})
        variants = self._get_simulation_variants(active_orch)
        variant_label = variants[variant_idx]['label'] if variant_idx < len(variants) else f'Variante {variant_idx+1}'
        
        state_summary = json.dumps(variant_state, ensure_ascii=False, default=str, indent=2) if variant_state else '{}'
        if len(state_summary) > 7000:
            state_summary = state_summary[:7000] + '…'
        ctx = self.session_context

        prompt = f"""Tu es un tuteur IA en {ctx.get('subject', 'Sciences')}.
Leçon: {ctx.get('lesson_title', '')}

Variante simulée: {variant_label}
Résultats: {state_summary}

L'élève a répondu: "{student_text}"

CONSIGNE: 
1. Évalue brièvement si la réponse de l'élève est correcte (2 phrases max).
2. Si incorrect, corrige gentiment.
3. Annonce que tu passes à la variante suivante (ou au bilan si c'est la dernière).

Sois concis. Parle en français."""

        try:
            eval_text = await llm_service.chat(
                messages=[{"role": "user", "content": prompt}],
                system_prompt="Tu es un tuteur bienveillant. Évalue la réponse de l'élève de manière constructive.",
                max_tokens=250,
            )
        except Exception as e:
            _safe_log(f"[Simulation] LLM error in evaluate: {e}")
            eval_text = "Merci pour ta réponse ! Passons à la suite."

        active_orch['evaluations'].append(eval_text)

        # Send evaluation to student
        self.conversation_history.append({"role": "assistant", "content": eval_text})
        await self.websocket.send_json({"type": "ai_response", "text": eval_text})
        asyncio.create_task(self.generate_and_send_audio_chunks(eval_text))

        # Move to next variant or final summary
        next_idx = variant_idx + 1
        if next_idx < len(variants):
            # Switch to next variant
            active_orch['current_variant_index'] = next_idx
            active_orch['phase'] = 'SWITCHING'
            _safe_log(f"[Simulation] Phase → SWITCHING to variant {next_idx}")

            # Wait a bit then send the switch command + start
            await asyncio.sleep(2.0)
            next_variant = variants[next_idx]
            await self._send_simulation_control(
                active_sim_id,
                next_variant['command'],
                next_variant['params'],
                f"Passons à: {next_variant['label']}"
            )

            # The switch command (click_button, set_oxygen, etc.) only changes
            # parameters — we must also send 'start' to actually run the animation
            if next_variant['command'] != 'start':
                await asyncio.sleep(0.8)
                await self._send_simulation_control(
                    active_sim_id, 'start', {},
                    None  # no extra guidance text
                )
                _safe_log(f"[Simulation] Sent 'start' after variant switch")

            active_orch['phase'] = 'RUNNING_VARIANT'
            _safe_log(f"[Simulation] Phase → RUNNING_VARIANT (variant {next_idx})")
        else:
            # All variants done — final summary
            active_orch['phase'] = 'DONE'
            _safe_log(f"[Simulation] All variants done! Generating final summary...")
            await self._sim_final_summary(active_orch, active_sim_id)

        return True

    async def _sim_final_summary(self, orch: dict, simulation_id: str):
        """Generate final formative evaluation after all variants explored."""
        ctx = self.session_context
        variants = self._get_simulation_variants(orch)

        results_summary = ""
        for i, state in enumerate(orch.get('variants_completed', [])):
            label = variants[i]['label'] if i < len(variants) else f'Variante {i+1}'
            state_str = json.dumps(state, ensure_ascii=False, default=str)
            if len(state_str) > 3500:
                state_str = state_str[:3500] + '…'
            results_summary += f"\n- {label}: {state_str}"

        answers_summary = ""
        for i, ans in enumerate(orch.get('student_answers', [])):
            answers_summary += f"\n- Réponse {i+1}: \"{ans}\""

        evals_summary = "\n".join(orch.get('evaluations', []))

        prompt = f"""Tu es un tuteur IA en {ctx.get('subject', 'Sciences')}.
Leçon: {ctx.get('lesson_title', '')}
Objectif: {ctx.get('objective', '')}

L'élève vient de terminer une simulation interactive. Voici le récap:

RÉSULTATS DES VARIANTES SIMULÉES: {results_summary}

RÉPONSES DE L'ÉLÈVE: {answers_summary}

ÉVALUATIONS INTERMÉDIAIRES:
{evals_summary}

CONSIGNE: Produis une ÉVALUATION FORMATIVE FINALE:
1. Résumé comparatif des résultats (2-3 phrases)
2. Bilan de compréhension de l'élève basé sur ses réponses verbales
3. Note sur 20 basée UNIQUEMENT sur la qualité des réponses de l'élève (pas sur la simulation)
4. Points forts et points à améliorer
5. Conseil pour la suite

Sois bienveillant mais rigoureux. Parle en français."""

        try:
            summary = await llm_service.chat(
                messages=[{"role": "user", "content": prompt}],
                system_prompt="Tu es un tuteur qui produit des bilans formatifs clairs et motivants.",
                max_tokens=500,
            )
        except Exception as e:
            _safe_log(f"[Simulation] LLM error in final summary: {e}")
            summary = "Bravo pour avoir complété la simulation ! Tu as bien progressé."

        self.conversation_history.append({"role": "assistant", "content": summary})
        await self.websocket.send_json({"type": "ai_response", "text": summary})
        asyncio.create_task(self.generate_and_send_audio_chunks(summary))
        orch['finalized'] = True

    async def _aligner_simulation_sur_la_parole(self, simulation_id: str, reponse: Optional[str] = None) -> bool:
        """(08/12/2026) Mode libre : la simulation montre le cas que le tuteur explique — le réglage standard qu'il
        nomme (« fusion complète » → S2 pendant la contraction) est posé et rejoué (services/simulation_parole.py)."""
        if self.session_mode != "libre":
            return False
        try:
            from app.services import simulation_parole
            if reponse is None:
                reponse = getattr(self, "_reponse_du_tour", None) or next((str(m.get("content") or "") for m in reversed(self.conversation_history or [])
                                if isinstance(m, dict) and m.get("role") == "assistant"), "")
            if not reponse or simulation_parole.pilote_deja(reponse):
                return False
            manifest = (self.simulation_orchestration.get(simulation_id) or {}).get("manifest") or {}
            moment = simulation_parole.moment_dit(self._extract_display_text(reponse), manifest)
            if not moment:
                return False
            _safe_log(f"[Simulation] alignée sur la parole : {simulation_id} → {moment}")
            await asyncio.sleep(0.3)
            await self._send_simulation_control(simulation_id, "play_until", {"moment": moment})
            return True
        except Exception as ex:  # noqa: BLE001
            _safe_log(f"[Simulation] alignement impossible : {ex}")
            return False

    async def _send_simulation_control(self, simulation_id: str, command: str, parameters: dict = None, guidance_text: str = None):
        """Send control command to any simulation."""
        msg = {
            "type": "simulation_control",
            "simulation_id": simulation_id,
            "command": command,
            "parameters": parameters or {},
            "guidance_text": guidance_text
        }
        await self.websocket.send_json(msg)
        _safe_log(f"[Simulation Control] Sent {command} to {simulation_id} params={parameters}")

    # _generate_opening is now inlined in _init_session with streaming support
