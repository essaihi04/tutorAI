# Campagne de scénarios d'élèves (08/12/2026)

De vrais tours dans le vrai `SessionHandler` ; seule l'IA est écrite d'avance, sous la forme de ses balises
(`<exam_exercise>`, `<ui>`, `<eval>`…). Ce que le serveur décide seul y est vérifié : quel examen s'ouvre, la matière
et la notion reconnues, les figures proposées, ce qui s'ouvre et se ferme à l'écran, la mémoire.

    cd backend
    python3 -W ignore scripts/campagne/a_examens.py      # les 66 examens demandés un par un (3 façons de répondre)
    python3 -W ignore scripts/campagne/b_dans_examen.py  # dans un examen : vérifier, aide, voix, fermer, revenir
    python3 -W ignore scripts/campagne/c_notions.py      # 32 questions de cours (fr, darija)
    python3 -W ignore scripts/campagne/d_exercices.py    # 12 exercices d'entraînement
    python3 -W ignore scripts/campagne/e_parcours.py     # 17 enchaînements et cas limites
    python3 -W ignore scripts/campagne/f_figures.py      # 100 questions de cours : chaque type de figure ouvert
    python3 -W ignore scripts/campagne/g_memoire.py      # 4 séances du même élève : ce que le tuteur retrouve

Les bugs trouvés sont gardés en tests : `app/tests/test_campagne_examens.py` et `app/tests/test_memoire_entre_seances.py`.
Les réponses réelles du modèle (style, langue) ne sont PAS testées ici : il faut la clé du modèle.
