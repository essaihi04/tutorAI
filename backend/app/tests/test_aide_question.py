"""« Aide au tableau » porte sur LA question affichée du panneau d'examen, et seulement elle (05/12/2026).

Retour de l'utilisateur : plusieurs questions d'un même exercice donnaient la même explication, et l'aide parlait de
questions que l'élève n'avait pas encore vues."""
import json

import pytest

from app.services import aide_question as aq
from app.websockets.session_handler import SessionHandler, _BOUTON_AIDE, _BOUTON_APRES_REPONSE

EXAM = "physique_2023_normale"


@pytest.fixture(scope="module")
def exercice():
    from app.services.exam_bank_service import exam_bank
    exam_bank._ensure_loaded()
    qs = [q for q in exam_bank._questions if q["exam_id"] == EXAM and q["exercise_name"].startswith("Exercice 1")]
    assert len(qs) >= 4
    return sorted(qs, key=lambda q: q["question_index"])


def _vue(qs, i):
    """La vue que le panneau envoie pour la question i (ExamExercisePanel.tsx, panelView)."""
    q = qs[i]
    return {
        "exam_id": q["exam_id"], "subject": q["subject"], "year": q["year"], "session": q["session"],
        "exercise_name": q["exercise_name"], "part_name": q["part_name"], "topic": q["topic"],
        "exercise_context": q["exercise_context"], "question_index": q["question_index"],
        "question_number": i + 1, "question_total": len(qs), "question_content": q["content"],
        "question_correction": q["correction"], "question_documents": [],
        "previous_questions": [p["content"][:200] for p in qs[:i]],
    }


@pytest.fixture
def dossier(tmp_path, monkeypatch):
    monkeypatch.setattr(aq, "DOSSIER", tmp_path)
    aq._cache.clear()
    (tmp_path / "physique").mkdir()
    yield tmp_path
    aq._cache.clear()


def _ecrire(dossier, contenu, exam_id=EXAM):
    p = dossier / "physique" / f"{exam_id}.json"
    p.write_text(contenu if isinstance(contenu, str) else json.dumps(contenu, ensure_ascii=False), encoding="utf-8")
    return p


def _fichier_exemple(qs):
    def entree(q, idee, comp):
        return {"enonce_debut": q["content"][:80], "competence": comp, "notions": ["acide", "pH"], "idee": idee,
                "methode": ["écrire l'équation", "tableau d'avancement"], "tableau": ["AH + H2O ⇌ A⁻ + H3O⁺"],
                "figure_banque": None, "piege": "ne pas oublier l'eau"}
    return {"exam_id": EXAM, "audit": [], "questions": {
        aq.cle_question(qs[0]["exercise_name"], qs[0]["part_name"], qs[0]["question_index"]):
            entree(qs[0], "IDEE-Q1 : l'acide cède un proton à l'eau.", None),
        aq.cle_question(qs[2]["exercise_name"], qs[2]["part_name"], qs[2]["question_index"]):
            entree(qs[2], "IDEE-Q3 : pKA se lit quand les deux formes sont égales.", None),
    }}


# ── Deux questions, deux aides ────────────────────────────────────────────────────────────────────────────────

def test_deux_questions_du_meme_exercice_deux_competences(exercice):
    c1, _ = aq.competence_de_la_question(_vue(exercice, 0))
    c3, _ = aq.competence_de_la_question(_vue(exercice, 2))
    assert c1 and c3
    assert (c1["deck_id"], c1["id"]) != (c3["deck_id"], c3["id"])


def test_le_handler_donne_la_competence_de_la_question_affichee(exercice):
    h = SessionHandler.__new__(SessionHandler)
    h._tour_exam_context = True
    vus = set()
    for i in (0, 2):
        h.current_exam_view = _vue(exercice, i)
        c = h._competence_de_l_examen()
        vus.add((c["deck_id"], c["id"]))
    assert len(vus) == 2


def test_deux_questions_deux_explications_preparees(exercice, dossier):
    _ecrire(dossier, _fichier_exemple(exercice))
    _, p1 = aq.competence_de_la_question(_vue(exercice, 0))
    _, p3 = aq.competence_de_la_question(_vue(exercice, 2))
    assert p1["idee"].startswith("IDEE-Q1") and p3["idee"].startswith("IDEE-Q3")
    b1, b3 = aq.bloc_question(_vue(exercice, 0), p1), aq.bloc_question(_vue(exercice, 2), p3)
    assert "IDEE-Q1" in b1 and "IDEE-Q3" not in b1
    assert "IDEE-Q3" in b3 and "IDEE-Q1" not in b3
    _, p2 = aq.competence_de_la_question(_vue(exercice, 1))
    assert p2 is None                   # pas préparée : l'aide est générée, ciblée


# ── Jamais une question suivante ──────────────────────────────────────────────────────────────────────────────

def _debut(q):
    return q["content"].strip()[:60]


def test_le_bloc_ne_contient_jamais_une_question_suivante(exercice):
    for i in range(len(exercice)):
        bloc = aq.bloc_question(_vue(exercice, i))
        assert _debut(exercice[i]) in bloc
        for suivante in exercice[i + 1:]:
            if _debut(suivante) and _debut(suivante) not in exercice[i]["content"]:
                assert _debut(suivante) not in bloc, (i, suivante["question_index"])
        assert "suivantes" in bloc and "n'annonce PAS la réponse" in bloc


def test_la_demande_rapprochee_est_la_question_seule(exercice):
    h = SessionHandler.__new__(SessionHandler)
    h._tour_exam_context = True
    h._prep_question = None
    h.conversation_history = [{"role": "user", "content": "Explique-moi comment résoudre la question 1 au tableau"}]
    h._derniere_demande = lambda: "Explique-moi comment résoudre la question 1 au tableau, donne-moi la méthode."
    h.current_exam_view = _vue(exercice, 0)
    demande = h._demande_a_rapprocher()
    assert _debut(exercice[0]) in demande
    for suivante in exercice[1:]:
        assert _debut(suivante) not in demande


def test_la_correction_n_est_pas_a_annoncer_avant_la_reponse(exercice):
    avant = aq.bloc_question(_vue(exercice, 0))
    apres = aq.bloc_question(_vue(exercice, 0), apres_reponse=True)
    assert "POUR TOI SEULEMENT" in avant and "n'annonce PAS" in avant
    assert "l'élève a déjà répondu" in apres


def test_les_phrases_du_bouton_sont_reconnues():
    assert _BOUTON_AIDE.match("Explique-moi comment résoudre la question 3 au tableau, donne-moi la méthode.")
    assert _BOUTON_AIDE.match("Explique-moi la correction de la question 2 au tableau, étape par étape.")
    assert _BOUTON_APRES_REPONSE.match("Explique-moi la correction de la question 2 au tableau, étape par étape.")
    assert not _BOUTON_AIDE.match("[RÉPONSE D'EXAMEN SOUMISE POUR CORRECTION]")


# ── Le chargeur ───────────────────────────────────────────────────────────────────────────────────────────────

def test_chargeur_fichier_exemple_par_index_puis_par_enonce(exercice, dossier):
    _ecrire(dossier, _fichier_exemple(exercice))
    q = exercice[0]
    e = aq.explication_preparee(EXAM, q["exercise_name"], q["part_name"], q["question_index"])
    assert e["idee"].startswith("IDEE-Q1") and e["tableau"] == ["AH + H2O ⇌ A⁻ + H3O⁺"]
    # index absent ou différent (restitution prise seule) : retrouvée par le début de l'énoncé
    e = aq.explication_preparee(EXAM, q["exercise_name"], q["part_name"], 999, enonce=q["content"])
    assert e and e["idee"].startswith("IDEE-Q1")
    e = aq.explication_preparee(EXAM, "", "", None, enonce=exercice[2]["content"])
    assert e and e["idee"].startswith("IDEE-Q3")
    assert aq.explication_preparee(EXAM, "", "", None, enonce="Une tout autre question sur les ondes.") is None


def test_chargeur_tolere_absent_et_mal_forme(dossier):
    assert aq.charger_explications("svt_1999_normale") is None
    assert aq.explication_preparee("svt_1999_normale", "Ex", "P", 1, "énoncé quelconque assez long") is None
    _ecrire(dossier, "{ pas du json")
    assert aq.charger_explications(EXAM) is None
    aq._cache.clear()
    _ecrire(dossier, {"exam_id": EXAM, "questions": ["pas", "un", "dict"]})
    assert aq.charger_explications(EXAM) is None
    aq._cache.clear()
    _ecrire(dossier, {"exam_id": EXAM, "questions": {"a|b|1": "texte", "a|b|2": {"idee": ""},
                                                     "a|b|3": {"idee": "ok", "methode": "une étape",
                                                               "tableau": [1, None, "x"] * 4, "competence": "sans"}}})
    d = aq.charger_explications(EXAM)
    assert list(d["questions"]) == ["a|b|3"]
    e = d["questions"]["a|b|3"]
    assert e["methode"] == ["une étape"] and len(e["tableau"]) == 6 and e["competence"] is None
    assert aq.charger_explications("../../etc/passwd") is None


def test_la_figure_preparee_est_dans_le_bloc(exercice):
    prep = {"idee": "x", "methode": [], "tableau": [], "figure_banque": "schema:svt_croquis_glycolyse",
            "piege": None, "notions": ["glycolyse"]}
    bloc = aq.bloc_question(_vue(exercice, 0), prep)
    assert "<montrer>schema:svt_croquis_glycolyse</montrer>" in bloc
    assert "glycolyse" in aq.demande_de_la_question(_vue(exercice, 0), prep)


def test_explications_des_branches_cloud_lues_et_recalees():
    """06/12/2026 : dossiers « pc » et « maths », compléments « .ch34 », index recalés sur la banque."""
    from app.services import aide_question as aq
    from app.services.exam_bank_service import exam_bank
    exam_bank.search_full_exercises("ATP", "SVT", 1)
    qs = [q for q in exam_bank._questions if q["exam_id"] == "mathematiques_2025_normale"
          and str(q.get("exercise_name", "")).startswith("Exercice 2")]
    q = min(qs, key=lambda q: q["question_index"])          # 1re question de l'exercice 2 (index 8 de l'examen)
    e = aq.explication_preparee(q["exam_id"], q["exercise_name"], q["part_name"], q["question_index"], q["content"])
    assert e and aq._norm_enonce(e["enonce_debut"])[:20] == aq._norm_enonce(q["content"])[:20]
    assert aq.charger_explications("physique_2016_normale")
    base = aq.charger_explications("svt_2017_normale")["questions"]
    assert any(k.startswith("Exercice 1|Deuxième partie") for k in base)   # vient du fichier .ch34


# ── 06/12/2026 : la scène préparée d'abord, et les éléments de réponse officiels ──────────────────────────────

import asyncio  # noqa: E402

from app.services import banque  # noqa: E402
from app.services.session_mode import ModeSession  # noqa: E402

ELEMENTS = ["relation v = d / Δt", "justifier la mesure de Δt sur le document", "unité : m/s"]


def _scene_de_la_banque() -> dict:
    return next(i for i in banque.banque_fixe() if i["id"].startswith("scene:") and "url" in i["ouvrir"])


def _prep(banque_id, moment="figer la scène quand l'onde atteint M, pointer le retard τ"):
    return {"idee": "IDEE", "methode": ["mesurer le retard", "calculer la célérité"], "tableau": ["v = d / τ"],
            "figure_banque": None, "piege": None, "notions": ["onde"], "competence": None,
            "animation": {"banque_id": banque_id, "moment": moment, "a_creer": None},
            "elements_reponse": ELEMENTS}


class _Ws:
    def __init__(self):
        self.envoyes = []

    async def send_json(self, m):
        self.envoyes.append(m)


def _handler(prep):
    ws = _Ws()
    h = SessionHandler(ws, "eleve-aide")
    h._mode = ModeSession("libre")
    h._tour_aide_question = True
    h._tour_exam_context = True
    h._prep_question = prep
    return h, ws


def test_banque_id_ouvre_la_scene_avant_tout_tableau():
    scene = _scene_de_la_banque()
    h, ws = _handler(_prep(scene["id"]))
    assert asyncio.run(h._ouvrir_animation_de_la_question()) is True
    assert h._animation_examen["id"] == scene["id"]
    types = [m["type"] for m in ws.envoyes]
    assert types[:2] == ["hide_exercise", "show_media"]          # le panneau se range, la scène s'ouvre
    assert ws.envoyes[1]["media"]["type"] == "simulation"
    assert not any(t.startswith("whiteboard") or t == "board" for t in types)
    # la réponse du tuteur pilote la scène et écrit un tableau : le tableau ne remplace pas la scène
    reponse = ('شوف الموجة. <ui>{"actions":[{"type":"whiteboard","action":"show_board","payload":'
               '{"title":"Méthode","lines":[{"type":"text","content":"v = d / τ"}]}}]}</ui> <suite>Le tableau</suite>')
    ws.envoyes.clear()
    asyncio.run(h._execute_ai_commands(reponse, exam_context=True, student_text="aide"))
    types = [m["type"] for m in ws.envoyes]
    assert "hide_media" not in types and "whiteboard_board" not in types and "show_board" not in types, types
    assert not any(t.startswith("whiteboard") for t in types), types
    assert {"type": "suite_disponible", "titre": "Le tableau"} in ws.envoyes


def test_le_bloc_dit_que_la_scene_est_ouverte_et_le_tableau_apres(exercice):
    scene = _scene_de_la_banque()
    prep = _prep(scene["id"])
    bloc = aq.bloc_question(_vue(exercice, 0), prep, animation=scene)
    assert "DÉJÀ OUVERTE" in bloc and scene["id"] in bloc and "pointer le retard τ" in bloc
    assert "play_until" in bloc and "highlight" in bloc and "<suite>" in bloc
    assert bloc.index("DÉJÀ OUVERTE") < bloc.index("CONSIGNE")


def test_elements_reponse_dans_le_prompt(exercice):
    bloc = aq.bloc_question(_vue(exercice, 0), _prep(None))
    assert "ÉLÉMENTS DE RÉPONSE DE LA CORRECTION OFFICIELLE" in bloc
    for e in ELEMENTS:
        assert e in bloc
    assert "sans donner le résultat final" in bloc
    assert "DÉJÀ OUVERTE" not in bloc                  # pas de scène : comportement d'avant


def test_banque_id_inconnu_ignore_sans_erreur(exercice):
    h, ws = _handler(_prep("scene:nexistepas_42"))
    assert asyncio.run(h._ouvrir_animation_de_la_question()) is False
    assert h._animation_examen is None and ws.envoyes == []
    # sans scène, l'aide garde son comportement : la figure de la banque si le tuteur la choisit
    asyncio.run(h._execute_ai_commands("Une réponse orale.", exam_context=True, student_text="aide"))
    assert "DÉJÀ OUVERTE" not in aq.bloc_question(_vue(exercice, 0), h._prep_question,
                                                  animation=h._animation_examen)


def test_les_nouveaux_champs_lus_et_fichier_sans_eux(exercice, dossier):
    # fichier d'avant (sans animation ni elements_reponse) : tout marche comme avant
    _ecrire(dossier, _fichier_exemple(exercice))
    q = exercice[0]
    e = aq.explication_preparee(EXAM, q["exercise_name"], q["part_name"], q["question_index"])
    assert e["animation"] is None and e["elements_reponse"] == []
    assert aq.banque_id_de(e) is None
    bloc = aq.bloc_question(_vue(exercice, 0), e)
    assert "IDEE-Q1" in bloc and "ÉLÉMENTS DE RÉPONSE" not in bloc
    h, ws = _handler(e)
    assert asyncio.run(h._ouvrir_animation_de_la_question()) is False and ws.envoyes == []
    # fichier mis à jour : les champs sont gardés par _nettoyer
    aq._cache.clear()
    contenu = _fichier_exemple(exercice)
    cle = next(iter(contenu["questions"]))
    contenu["questions"][cle]["animation"] = {"banque_id": "scene:abc", "moment": "t = 2 s", "a_creer": None}
    contenu["questions"][cle]["elements_reponse"] = ELEMENTS
    contenu["questions"]["x|y|1"] = {"animation": "pas un dict", "elements_reponse": "une seule ligne", "idee": "i"}
    _ecrire(dossier, contenu)
    d = aq.charger_explications(EXAM)["questions"]
    assert d[cle]["animation"] == {"banque_id": "scene:abc", "moment": "t = 2 s", "a_creer": None}
    assert d[cle]["elements_reponse"] == ELEMENTS
    assert d["x|y|1"]["animation"] is None and d["x|y|1"]["elements_reponse"] == ["une seule ligne"]
