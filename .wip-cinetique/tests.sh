#!/bin/bash
# Tests du dépôt qui lisent backend/data/courses (+ câblage du labo), puis les vérificateurs du cours.
cd /home/user/tutorAI/backend
K=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiJ9.x
export SUPABASE_URL=http://localhost:54321 SUPABASE_KEY=$K SUPABASE_SERVICE_KEY=$K SUPABASE_SERVICE_ROLE_KEY=$K SUPABASE_ANON_KEY=$K
timeout 600 python -m pytest -q app/tests/test_labo_cablage.py app/tests/test_enchainement_cours.py app/tests/test_verifier_parcours.py app/tests/test_course_player.py app/tests/test_examens_cablage.py app/tests/test_planning_eleve.py app/tests/test_suite_programme.py app/tests/test_public_cours.py app/tests/test_stats_cours.py app/tests/test_admin_course_editor.py 2>&1 | tail -4
timeout 900 python -m pytest -q app/tests -k "course or cours or concentration or labo or revision or fiche" 2>&1 | tail -3
cd /home/user/tutorAI
C=backend/data/courses/phys_ch10_cinetique.json
python3 -X utf8 scripts/verifier_pointage.py $C | tail -1
python3 -I backend/scripts/verifier_parcours.py $C
python3 -I scripts/verifier_formules.py $C | tail -1
python3 -X utf8 scripts/voix/nombres_fr.py phys_ch10_cinetique | tail -1
python3 -X utf8 scripts/revision/verifier_fiches.py 2>&1 | tail -2
python3 backend/scripts/verifier_figures_cahier.py $C 2>&1 | tail -1
(cd frontend && ls tests/*.mjs >/dev/null 2>&1 && timeout 200 node --test tests/ 2>&1 | grep -E "^# (pass|fail)")
