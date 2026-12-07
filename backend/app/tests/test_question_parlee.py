"""07/12/2026 (prod) : une question d'examen demandée à la voix porte sur l'examen ouvert, pas sur celui d'avant."""
from app.services import memoire_seance as m


def _ex(exam_id, sujet, qs):
    return [{"exam_id": exam_id, "subject": sujet, "year": 2026, "session": "Normale", "exercise_name": "Exercice 1",
             "questions": [{"question_index": i, "content": c, "type": "open", "points": 0.5, "correction": ""}
                           for i, c in enumerate(qs)]}]


def test_numero_et_detection():
    assert m.numero_de_question("عاود شرح ليا la question un ف l'examen") == 1
    assert m.numero_de_question("شرح ليا la question deux") == 2
    assert m.numero_de_question("السؤال الثاني") == 2
    assert m.parle_d_une_question_d_examen("شرح ليا la question deux")
    assert m.parle_d_une_question_d_examen("عاود شرح ليا la question un ف l'examen")
    assert not m.parle_d_une_question_d_examen("دابا نجاوبو على l'examen ولا نجاوبو على la question ديالك")
    assert not m.parle_d_une_question_d_examen("شنو هي la glycolyse")


def test_fermeture():
    assert m.est_fermeture_examen("صحلي بعدا fermé l'examen, fermé l'examen وعاد نبداو درس جديد, صافي?")
    assert m.est_fermeture_examen("نسدو l'examen")
    assert not m.est_fermeture_examen("يلا نرجعو ل l'examen")


def test_vue_de_la_question_du_dernier_examen():
    mem = m.MemoireSeance()
    mem.examen_ouvert(_ex("pc2026", "Physique-Chimie", ["Écrire l'équation acide butanoïque", "Expression de K_A"]))
    mem.examen_ouvert(_ex("svt2026", "SVT", ["Décrire la teneur en HCN selon la cuisson", "Expliquer", "Conclure"]))
    v = mem.vue_question(1)
    assert v["subject"] == "SVT" and "HCN" in v["question_content"] and v["question_number"] == 1
    assert mem.vue_question(2, m.cle_de_vue({"exam_id": "pc2026", "exercise_name": "Exercice 1"}))["question_content"] \
        == "Expression de K_A"
    bloc = mem.bloc_prompt(rouvert=True)
    assert "FERMÉS" in bloc and "Physique-Chimie" in bloc
