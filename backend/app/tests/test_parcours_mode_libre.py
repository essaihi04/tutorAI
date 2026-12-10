"""Le mode libre câblé de bout en bout (07/12/2026) : de vrais messages WebSocket passent par le vrai SessionHandler,
seule l'IA (et la voix, la lecture d'image) est simulée. On vérifie que chaque brique arrive bien dans le tour :
mémoire au salut, rappel espacé, réexplication en cycles, sécurité, porte des matières, photo, bilan, reprise."""
import asyncio
import json
from datetime import datetime, timedelta, timezone

import pytest

from app.services import llm_service as lm, memoire_longue as ml, retour_comprehension as rc, securite_eleve, suivi_acquis
from app.services import memoire_libre
from app.websockets import session_handler as sh


class WS:
    def __init__(self):
        self.out: list[dict] = []

    async def send_json(self, m):
        self.out.append(m)

    async def send_bytes(self, b):
        pass

    async def send_text(self, t):
        pass

    def types(self):
        return [m.get("type") for m in self.out]

    def de_type(self, t):
        return [m for m in self.out if m.get("type") == t]


class FausseIA:
    """Rejoue des réponses écrites d'avance et garde chaque consigne système reçue."""

    def __init__(self):
        self.prompts: list[str] = []
        self.reponses: list[str] = []

    async def chat(self, messages=None, system_prompt="", *a, **k):
        dernier = str((messages or [{}])[-1].get("content", "")) if messages else ""
        self.prompts.append((system_prompt or "") + "\n\n[MESSAGE] " + dernier)
        return "سلام أمين ! شنو بغيتي نراجعو اليوم ؟"

    async def chat_stream(self, messages, system_prompt, *a, **k):
        dernier = str((messages or [{}])[-1].get("content", "")) if messages else ""
        self.prompts.append((system_prompt or "") + "\n\n[MESSAGE] " + dernier)
        texte = self.reponses.pop(0) if self.reponses else "مزيان. <eval>aucune</eval>"
        for i in range(0, len(texte), 12):
            yield texte[i:i + 12]


@pytest.fixture
def banc(tmp_path, monkeypatch):
    ia = FausseIA()
    monkeypatch.setattr(lm.llm_service, "chat_stream", ia.chat_stream)
    monkeypatch.setattr(lm.llm_service, "chat", ia.chat)
    monkeypatch.setattr(suivi_acquis, "DOSSIER", tmp_path)
    monkeypatch.setattr(securite_eleve, "_JOURNAL", tmp_path / "securite.jsonl")
    from app.services import libre_journal
    monkeypatch.setattr(libre_journal, "FICHIER", tmp_path / "libre_journal.jsonl")

    async def muet(self, *a, **k):
        return None
    monkeypatch.setattr(sh.SessionHandler, "generate_and_send_audio_chunks", muet)
    return ia, tmp_path


def _passe(eleve: str, dossier, evenement: dict) -> None:
    """Un événement daté du passé (suivi_acquis.enregistrer, lui, le date de maintenant)."""
    with (dossier / f"{eleve.replace('-', '')}.jsonl").open("a", encoding="utf-8") as f:
        f.write(json.dumps(evenement, ensure_ascii=False) + "\n")


def _comp_avec_rappels():
    for cid, deck in ml.tous_les_cours().items():
        for c in deck.get("competences") or []:
            if c.get("rappels") and ml.matiere_de(cid, deck):
                return cid, deck, c
    pytest.skip("aucun cours avec des rappels")


def _run(coro):
    return asyncio.run(coro)


async def _envoyer(h, **m):
    await h._handle_text_message(json.dumps(m))
    for _ in range(3):                       # laisse finir les tâches lancées par le tour
        await asyncio.sleep(0)


async def _seance(eleve="eleve-e2e", **init):
    h = sh.SessionHandler(WS(), eleve)
    await _envoyer(h, type="init_session", mode="libre", language="mixed", student_name="Amine", **init)
    return h


def _evenements(dossier, eleve="eleve-e2e"):
    f = dossier / f"{eleve.replace('-', '')}.jsonl"
    return [json.loads(x) for x in f.read_text(encoding="utf-8").splitlines()] if f.exists() else []


def test_salut_avec_memoire_puis_bilan(banc):
    ia, dossier = banc
    cid, deck, c = _comp_avec_rappels()
    hier = (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()
    _passe("eleve-e2e", dossier, {"deck_id": cid, "competence_ids": [c["id"]], "correct": False,
                                  "type": "libre", "quand": hier})

    async def parcours():
        h = await _seance()
        # 08/12/2026 : le salut est dit tel quel (memoire_libre.salut), sans le modèle : il cite le souvenir
        salut = " ".join(str(m.get("text") or m.get("token") or "") for m in h.websocket.out)
        assert "المرة اللي فاتت" in salut or "باش ما تنساش" in salut, salut
        assert any(e.get("evenement") == "seance_debut" for e in _evenements(dossier))
        await _envoyer(h, type="fin_seance")
        await _envoyer(h, type="fin_seance")              # un second clic ne renvoie pas de bilan
        bilans = h.websocket.de_type("bilan_seance")
        assert len(bilans) == 1 and "conseil" in bilans[0]["bilan"]
        assert any(e.get("evenement") == "seance_fin" and "duree_s" in e and "seance_id" not in e
                   for e in _evenements(dossier))
    _run(parcours())


def test_rappel_du_bouton_a_l_echelle(banc):
    ia, dossier = banc
    cid, deck, c = _comp_avec_rappels()
    il_y_a_2j = (datetime.now(timezone.utc) - timedelta(days=2)).isoformat()
    _passe("eleve-e2e", dossier, {"deck_id": cid, "competence_ids": [c["id"]], "correct": True,
                                  "type": "libre", "quand": il_y_a_2j})
    r = next((x for x in memoire_libre.rappels_dus(suivi_acquis.lire("eleve-e2e"), memoire_libre.TOUTES)
              if x["competence_id"] == c["id"]), None)
    if r is None:
        pytest.skip("rappel non dû aujourd'hui (fuseau)")
    bouton = memoire_libre.suggestion_rappel(r)

    async def parcours():
        h = await _seance()
        ia.reponses = ["سؤال صغير : … <eval>aucune</eval>", "صحيح ! <eval>correct</eval>"]
        await _envoyer(h, type="text_input", text=bouton["prompt"])
        assert "[RAPPEL ESPACÉ" in ia.prompts[-1]
        await _envoyer(h, type="text_input", text="la réponse c'est ça")
        rappels = [e for e in _evenements(dossier) if e.get("evenement") == "rappel"]
        assert rappels and rappels[-1]["competence_id"] == c["id"] and rappels[-1]["correct"] is True
        await _envoyer(h, type="fin_seance")
        b = h.websocket.de_type("bilan_seance")[0]["bilan"]
        assert b["rappels"] and b["rappels"][0]["ok"] is True
    _run(parcours())


def test_pas_compris_deux_fois_change_la_consigne(banc):
    ia, _ = banc

    async def parcours():
        h = await _seance()
        await _envoyer(h, type="text_input", text="explique-moi la charge du condensateur dans le dipôle RC")
        await _envoyer(h, type="text_input", text=rc.PAS_COMPRIS)
        premier = ia.prompts[-1]
        await _envoyer(h, type="text_input", text="ما فهمتش")
        second = ia.prompts[-1]
        assert premier != second
        assert h._competence_du_tour, "la notion du dipôle RC n'a pas été reconnue"
        assert "EXEMPLE CONCRET" in second              # cycle 2 : un exemple chiffré et une question jumelle
        await _envoyer(h, type="fin_seance")
        assert h.websocket.de_type("bilan_seance")[0]["bilan"]["a_revoir"]
    _run(parcours())


def test_danger_soutien_sans_ia(banc):
    ia, _ = banc

    async def parcours():
        h = await _seance()
        n = len(ia.prompts)
        await _envoyer(h, type="text_input", text="je veux me suicider")
        assert h.websocket.de_type("soutien_eleve")
        assert len(ia.prompts) == n, "l'IA ne doit pas répondre à un message de danger"
        await _envoyer(h, type="text_input", text="explique-moi la mitose")
        assert securite_eleve.CONSIGNE_APRES_DANGER.strip()[:60] in ia.prompts[-1]   # la douceur reste
    _run(parcours())


def test_insulte_donne_une_consigne(banc):
    ia, _ = banc

    async def parcours():
        h = await _seance()
        await _envoyer(h, type="text_input", text="t'es nul espèce de con")
        assert securite_eleve.evaluer("t'es nul espèce de con") is not None
        assert securite_eleve.consigne(securite_eleve.evaluer("t'es nul espèce de con")) in ia.prompts[-1]
    _run(parcours())


def test_porte_des_matieres(banc):
    ia, _ = banc

    async def parcours():
        h = await _seance()
        h.allowed_subject_keys = {"svt"}
        h.allowed_subject_names = ["SVT"]
        n = len(ia.prompts)
        await _envoyer(h, type="text_input", text="explique-moi la dérivée d'une fonction")
        assert len(ia.prompts) == n and h.websocket.de_type("ai_response")
    _run(parcours())


def test_photo_lue_ou_illisible(banc, monkeypatch):
    ia, _ = banc
    from app.services import vision_service
    lectures = [{"extracted_text": "Exercice 2 : calculer la limite de (x²-1)/(x-1) en 1", "diagram_description": ""},
                {"error": "flou"}]

    async def fausse_vision(**k):
        return lectures.pop(0)
    monkeypatch.setattr(vision_service, "analyze_student_image", fausse_vision)

    async def parcours():
        h = await _seance()
        await _envoyer(h, type="text_input", text="", student_image="data:image/jpeg;base64,AAAA")
        assert "NE FAIS PAS l'exercice" in ia.prompts[-1] and "calculer la limite" in ia.prompts[-1]
        n = len(ia.prompts)
        await _envoyer(h, type="text_input", text="", student_image="data:image/jpeg;base64,AAAA")
        assert len(ia.prompts) == n                       # illisible : pas d'IA, on demande une autre photo
        assert "التصويرة" in h.websocket.de_type("ai_response")[-1]["text"]
        await _envoyer(h, type="text_input", text="", student_image="x" * 8_000_001)
        assert "كبيرة" in h.websocket.de_type("ai_response")[-1]["text"]
        await _envoyer(h, type="fin_seance")
        assert h.websocket.de_type("bilan_seance")[0]["bilan"]["photos"] == 1
    _run(parcours())


def test_reprise_sans_nouveau_salut(banc):
    ia, dossier = banc

    async def parcours():
        h = sh.SessionHandler(WS(), "eleve-e2e")
        await _envoyer(h, type="init_session", mode="libre", language="mixed", reprise=True,
                       historique=[{"role": "user", "content": "c'est quoi un neurone"},
                                   {"role": "assistant", "content": "Un neurone est une cellule…"}])
        assert ia.prompts == [] and not h.websocket.de_type("ai_response")   # pas de nouveau salut
        assert not any(e.get("evenement") == "seance_debut" for e in _evenements(dossier))
        assert [m["role"] for m in h.conversation_history][-2:] == ["user", "assistant"]
    _run(parcours())


def test_reprise_d_un_cours_relit_la_conversation(banc):
    """Coupure pendant un cours scénarisé (10/12/2026) : la page renvoie la conversation ; le tuteur la reprend, sans
    ouverture ni salut (le cours garde la main sur la voix)."""
    ia, _ = banc

    async def parcours():
        h = sh.SessionHandler(WS(), "eleve-e2e")
        await _envoyer(h, type="init_session", language="mixed", course_player_enabled=True, lesson_title="Les ondes",
                       reprise=True, historique=[{"role": "user", "content": "pourquoi la célérité ne change pas"},
                                                 {"role": "assistant", "content": "Parce qu'elle dépend du milieu…"}])
        assert ia.prompts == [] and not h.websocket.de_type("ai_response")
        assert "session_initialized" in h.websocket.types()
        assert [m["content"][:9] for m in h.conversation_history][-2:] == ["pourquoi ", "Parce qu'"]

        # sans reprise, un cours s'ouvre sans conversation (rien n'est inventé)
        h2 = sh.SessionHandler(WS(), "eleve-e2e")
        await _envoyer(h2, type="init_session", language="mixed", course_player_enabled=True, lesson_title="Les ondes")
        assert h2.conversation_history == [] and not h2.websocket.de_type("ai_response")
    _run(parcours())


def test_bilan_seance_compte_et_conseille():
    from app.services.bilan_seance import JournalSeance
    j = JournalSeance(debut=0)
    rc_ = {"deck_id": "d", "id": "K1", "label": "Le dipôle RC"}
    assert j.vide
    j.notion(rc_)
    j.reponse(rc_, False)
    assert j.bilan(maintenant=600)["a_revoir"] == ["Le dipôle RC"] and j.bilan(maintenant=600)["duree_min"] == 10
    j.reponse(rc_, True)
    b = j.bilan(maintenant=600)
    assert b["a_revoir"] == [] and (b["justes"], b["total"]) == (1, 2) and "Bien joué" in b["conseil"]


# ── points 2 et 4 de l'audit : message vide ou trop long, exercice refermé ─────────────────────────────────────────

def test_message_vide_ignore_et_long_garde_puis_signale(banc):
    ia, _ = banc

    async def parcours():
        h = await _seance()
        n = len(ia.prompts)
        await _envoyer(h, type="text_input", text="   ")
        assert len(ia.prompts) == n                       # rien n'est parti à l'IA
        enonce = "On considère la suite (u_n) définie par u_0 = 2 et u_(n+1) = (u_n + 3) / 2. " * 30   # ≈ 2 400 car.
        await _envoyer(h, type="text_input", text=enonce)
        assert enonce.strip()[-200:] in ia.prompts[-1]     # avant : coupé à 1 200 caractères sans le dire
        assert "[MESSAGE COUPÉ]" not in ia.prompts[-1]
        await _envoyer(h, type="text_input", text="x " * 2000 + "fin")   # 4 000 car. : plus que la borne de la page
        assert "[MESSAGE COUPÉ]" in ia.prompts[-1]
        assert all(len(m["content"]) <= sh.HISTOIRE_MAX + 2 for m in h.conversation_history[:-2])
    _run(parcours())


@pytest.mark.parametrize("phrase,balise", [
    ("J'ai fermé l'exercice « Limites 3 » sans le faire.", "[EXERCICE REFERMÉ]"),
    ("L'exercice « Limites 3 » ne s'est pas ouvert chez moi.", "[EXERCICE NON OUVERT]"),
])
def test_exercice_referme_sans_reponse(banc, phrase, balise):
    ia, _ = banc

    async def parcours():
        h = await _seance()
        h._exercice_ouvert = "math_limites_3"
        await _envoyer(h, type="text_input", text=phrase)
        assert balise in ia.prompts[-1]
        assert h._exercice_ouvert is None
        assert not h.websocket.de_type("ouvrir_exercice")   # la phrase dit « exercice » : rien ne se rouvre seul
    _run(parcours())


def test_salut_de_secours_en_darija_si_l_ia_ne_repond_pas(banc, monkeypatch):
    async def panne(*a, **k):
        raise RuntimeError("DeepSeek et Claude sans réponse")
    monkeypatch.setattr(lm.llm_service, "chat", panne)

    async def parcours():
        h = await _seance()
        textes = " ".join(str(m.get("text") or m.get("token") or "") for m in h.websocket.out)
        assert "Commençons notre leçon" not in textes
        assert "سولني" in textes or "المرة اللي فاتت" in textes      # le salut du mode libre ne dépend plus du modèle
        h.language = "fr"
        assert "Pose-moi ta question" in h._salut_de_secours()
    _run(parcours())


def test_langue_inconnue_ignoree(banc):
    async def parcours():
        h = await _seance()
        await _envoyer(h, type="set_language", language="fr")
        await _envoyer(h, type="set_language", language="klingon")
        assert h.language == "fr"
    _run(parcours())


def test_le_tuteur_recoit_de_vraies_phrases_de_profs(banc):
    """(07/12/2026) Quatre phrases modèles de la matière à chaque tour, selon le moment : expliquer ou réagir."""
    ia, _ = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        n = len(ia.prompts)
        ia.reponses = ["شوف، la mitose كتعطي deux cellules filles. شنو كيوقع ل les chromatides ف l'anaphase ؟ "
                       "<eval>aucune</eval>"]
        await _envoyer(h, type="text_input", text="explique-moi la mitose")
        assert "COMMENT PARLENT NOS PROFS" in ia.prompts[n] and "L'élève vient de répondre" not in ia.prompts[n]
        n = len(ia.prompts)
        await _envoyer(h, type="text_input", text="elles partent vers les pôles opposés")
        assert "L'élève vient de répondre" in ia.prompts[n]
    _run(parcours())
