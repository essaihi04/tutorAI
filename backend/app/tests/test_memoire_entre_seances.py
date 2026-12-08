"""La mémoire de l'élève d'une séance libre à l'autre (08/12/2026, campagne lot G : scripts/campagne/g_memoire.py)."""
import pytest

from app.services import fiche_libre, memoire_libre, questions_repondues as qr
from app.tests.test_parcours_mode_libre import _envoyer, _evenements, _run, _seance, banc  # noqa: F401  (fixture)

Q_MIT = "واخا. Dans quelle phase de la mitose les chromatides se séparent-elles ? <eval>aucune</eval>"
Q_LIM = "واخا. Que vaut la limite de 1/x en plus l'infini ? <eval>aucune</eval>"


@pytest.fixture
def dossier_qr(tmp_path, monkeypatch):
    monkeypatch.setattr(qr, "DOSSIER", tmp_path / "qr")


def _libres(dossier):
    return [(e["deck_id"], e["correct"]) for e in _evenements(dossier) if e.get("type") == "libre" and e.get("cle") == "q"]


def test_une_demande_qui_nomme_une_notion_change_de_sujet():
    assert fiche_libre.nouvelle_question("donne-moi un exercice sur la mitose")
    assert fiche_libre.nouvelle_question("on révise la glycolyse")
    assert not fiche_libre.nouvelle_question("donne-moi un autre exercice")
    assert not fiche_libre.nouvelle_question("عطيني تمرين آخر")
    assert not fiche_libre.nouvelle_question("la seconde")


def test_matiere_devinee_pese_moins_qu_une_matiere_nommee():
    c = fiche_libre.trouver("établir l'équation différentielle du dipôle RC", matiere="maths", matiere_sure=False)
    assert c and c["deck_id"].startswith("phys_")


def test_reponse_d_examen_ne_juge_pas_la_question_libre(banc, dossier_qr):
    ia, dossier = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        ia.reponses = [Q_MIT, "لا، c'est en anaphase. <eval>faux</eval>"]
        await _envoyer(h, type="text_input", text="explique-moi la mitose")
        await _envoyer(h, type="text_input", text="en prophase")
        ia.reponses = ["مزيان، صحيح. <eval>correct</eval>"]
        await _envoyer(h, type="text_input", text="Ma réponse à la question 1: B", exam_context=True,
                       suppress_whiteboard=True, exam_question_number=1)
    _run(parcours())
    # 09/12/2026 : en cours particulier, le tuteur ne pose pas de question orale ; la phrase de fin de la séance
    # (« نكملو ل… ؟ ») n'est plus prise pour une question en attente, donc « en prophase » ne note rien — et la
    # réponse d'examen qui suit non plus. (Avant : un QCM raté sur une notion était écrit faux sur celle d'avant.)
    assert _libres(dossier) == []


def test_sujet_change_abandonne_la_question_en_suspens(banc, dossier_qr):
    ia, dossier = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        ia.reponses = [Q_LIM, Q_MIT, "صحيح ! <eval>correct</eval>"]
        await _envoyer(h, type="text_input", text="explique-moi les limites en maths")
        await _envoyer(h, type="text_input", text="explique-moi la mitose")
        await _envoyer(h, type="text_input", text="en anaphase")
    _run(parcours())
    # rien n'est écrit sur les limites (le sujet a changé), ni sur la mitose (aucune question n'était posée, 09/12)
    assert _libres(dossier) == []


def test_demande_d_exercice_apres_un_autre_cours(banc, dossier_qr):
    ia, _ = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        ia.reponses = ["مزيان. Quelle est l'unité de tau ? <eval>aucune</eval>"]
        await _envoyer(h, type="text_input", text="on révise le dipôle RC")
        h.websocket.out.clear()
        await _envoyer(h, type="text_input", text="donne-moi un exercice sur la mitose")
        return [m["exercice"]["id"] for m in h.websocket.de_type("ouvrir_exercice")]
    ids = _run(parcours())
    assert ids and "mitose" in ids[-1]


def test_examen_deja_travaille_repart_a_la_question_suivante(banc, dossier_qr):
    ia, _ = banc

    async def parcours():
        h = await _seance(subject="Mes matières")
        ia.reponses = ["ها هو. <exam_exercise>PC | 2019 normale</exam_exercise>"]
        await _envoyer(h, type="text_input", text="examen PC 2019 normale")
        x0 = h.websocket.de_type("exam_exercise")[-1]["exercises"][0]
        vue = {k: x0.get(k) for k in ("exam_id", "subject", "year", "session", "exercise_name")}
        vue.update(part_name=x0.get("part_name") or "", question_number=1, question_index=0,
                   question_total=len(x0.get("questions") or []))
        await _envoyer(h, type="set_exam_panel_view", view=vue)
        ia.reponses = ["مزيان، صحيح. <eval>correct</eval>"]
        await _envoyer(h, type="text_input", text="Ma réponse à la question 1: B", exam_context=True,
                       suppress_whiteboard=True, exam_question_number=1)
        # séance suivante : même sujet → le panneau part de la question 2
        h2 = await _seance(subject="Mes matières")
        ia.reponses = ["ها هو. <exam_exercise>PC | 2019 normale</exam_exercise>"]
        await _envoyer(h2, type="text_input", text="examen PC 2019 normale")
        return x0, h2.websocket.de_type("exam_exercise")[-1]["exercises"][0]
    avant, apres = _run(parcours())
    assert apres["exam_id"] == avant["exam_id"] and apres.get("question_depart") == 1


# ── 08/12/2026 (l'utilisateur, prod) : « on parle du muscle mais il ouvre toujours les suites numériques » ──

def _seme_suites_ratees(dossier):
    """Un élève qui a raté les suites hier : son profil les met en tête de « ce qu'il doit faire »."""
    import json
    from datetime import datetime, timedelta, timezone
    c = fiche_libre.trouver("suites numériques suite géométrique raison")
    hier = (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()
    with (dossier / "eleve-e2e".replace("-", "") ).with_suffix(".jsonl").open("a", encoding="utf-8") as f:
        for k in range(2):
            e = fiche_libre.evenement_libre(c, "aucun", "Quelle est la raison ?", "2", False, 1, str(k))
            e["quand"] = hier
            f.write(json.dumps(e, ensure_ascii=False) + "\n")


def test_pendant_le_muscle_rien_des_suites_ne_s_ouvre(banc, dossier_qr):
    ia, dossier = banc
    _seme_suites_ratees(dossier)

    async def parcours():
        h = await _seance(subject="Mes matières")
        ia.reponses = ["شوف. Quel est le rôle du calcium ? <eval>aucune</eval>"]
        await _envoyer(h, type="text_input", text="explique-moi la contraction musculaire")
        n = len(ia.prompts)
        h.websocket.out.clear()
        ia.reponses = ["مزيان. دابا نرجعو ل les suites. <exercice>math_ex_ch3_suites_1</exercice> "
                       "<montrer>anim:math_ch3_suites_numeriques/somme-gauss</montrer> <eval>aucune</eval>"]
        await _envoyer(h, type="text_input", text="faire apparaître le site de fixation de l'actine avec le myosine.")
        return ia.prompts[n], h.websocket.out
    consigne, out = _run(parcours())
    # le profil ne pousse plus les suites pendant le muscle
    assert "math_ex_ch3_suites_1" not in consigne and "[ACQUIS DE L'ÉLÈVE — Suites" not in consigne
    # et ce que le tuteur écrirait quand même ne s'ouvre pas
    assert not [m for m in out if m.get("type") == "ouvrir_exercice"]
    urls = [str((m.get("media") or {}).get("url")) for m in out if m.get("type") == "show_media"]
    assert not any("suites" in u for u in urls)


def test_bouton_exercice_reste_sur_le_sujet_en_cours(banc, dossier_qr):
    ia, _ = banc
    from app.services import sujets_national
    assert not sujets_national.demande_de_sujet(
        "Donne-moi un exercice de type BAC marocain sur le sujet en cours, avec correction détaillée.")
    assert sujets_national.demande_de_sujet("donne-moi le sujet du bac svt 2019")

    async def parcours():
        h = await _seance(subject="Mes matières")
        ia.reponses = ["شوف. Quel est le rôle du calcium ? <eval>aucune</eval>"]
        await _envoyer(h, type="text_input", text="explique-moi la contraction musculaire")
        ia.reponses = ["واخا. <eval>aucune</eval>"]
        await _envoyer(h, type="text_input",
                       text="Donne-moi un exercice de type BAC marocain sur le sujet en cours, avec correction détaillée.")
        return h._competence_du_tour
    comp = _run(parcours())
    assert comp and comp["deck_id"] == "svt_ch2_role_muscle_strie_squelettique"


def test_une_demande_ne_reprend_pas_le_sujet_d_hier():
    """La reprise du sujet récent (après une reconnexion) sert aux RÉPONSES (« Purine », « je sais pas ») ;
    « explique-moi la relativité d'Einstein » au début d'une séance reprenait le dipôle RC de la veille."""
    assert fiche_libre.formule_comme_une_demande("explique-moi la relativité d'Einstein")
    assert fiche_libre.formule_comme_une_demande("donne-moi un exercice")
    assert not fiche_libre.formule_comme_une_demande("Purine ?")
    assert not fiche_libre.formule_comme_une_demande("je sais pas")
