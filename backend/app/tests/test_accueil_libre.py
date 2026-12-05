from app.services import accueil_libre as al


def _s(source, comp, label):
    return {"source": source, "competence": comp, "label": label, "prompt": label}


def test_une_de_chaque_source_d_abord_puis_on_complete():
    out = al.suggestions("x", {"examen": [_s("examen", "a", "A"), _s("examen", "b", "B")],
                               "exercice": [_s("exercice", "e", "E")],
                               "cours": [_s("cours", "c", "C"), _s("cours", "d", "D")]})
    assert [s["source"] for s in out] == ["examen", "exercice", "cours", "examen"]


def test_jamais_deux_fois_la_meme_competence():
    out = al.suggestions("x", {"examen": [_s("examen", "a", "A")], "exercice": [],
                               "cours": [_s("cours", "a", "A bis"), _s("cours", "c", "C")]})
    assert [s["competence"] for s in out[:2]] == ["a", "c"]


def test_sans_lacune_les_propositions_generales():
    out = al.suggestions("x", {"examen": [], "exercice": [], "cours": []})
    assert len(out) == 4 and all(s["source"] == "autre" for s in out)


def test_le_bouton_reste_court():
    assert al.court("Dater un échantillon : t = (1/λ)·ln(a₀/a)") == "Dater un échantillon"
    assert len(al.court("x " * 60)) <= 42


def test_reprendre_un_cours_garde_son_titre(monkeypatch):
    from app.services import profil_eleve
    monkeypatch.setattr(profil_eleve, "profil", lambda sid: {"a_faire": [
        {"type": "cours", "cours": "phys_ch4", "titre_cours": "Décroissance radioactive", "diapo": {"titre": "La loi"},
         "vu_pourcent": 40}]})
    s = al._depuis_cours("x")[0]
    assert s["label"] == "Reprendre Décroissance radioactive" and "La loi" in s["prompt"]
