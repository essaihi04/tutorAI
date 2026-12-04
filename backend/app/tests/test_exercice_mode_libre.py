from app.websockets.session_handler import _MATIERES_FICTIVES


def test_mes_matieres_n_est_pas_une_matiere():
    # 04/12 en prod : « Mes matières » filtrait la recherche du national → 0 exercice, rien d'affiché.
    assert "Mes matières".lower() in _MATIERES_FICTIVES
    assert "Mode Libre".lower() in _MATIERES_FICTIVES
    assert "svt" not in _MATIERES_FICTIVES


def test_un_exercice_sur_les_myogrammes_existe_sans_filtre_de_matiere():
    from app.services.exam_bank_service import exam_bank
    r = exam_bank.search_full_exercises(query="myogramme secousse sommation tétanos muscle contraction",
                                        subject=None, count=1)
    assert r
