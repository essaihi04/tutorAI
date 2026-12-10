from fastapi import APIRouter
from app.api.v1.endpoints import auth, content, sessions, coaching, libre, exam, admin, exam_extraction, registration, parents, mock_exam, concours, tts, course_player, kaggle_tts, public_cours, public_tronc_commun, public_2bacpcf, public_tcf, public_classe, public_relais, memoire, exercices, labo
from app.api import resources

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router)
api_router.include_router(content.router)
api_router.include_router(sessions.router)
api_router.include_router(coaching.router)
api_router.include_router(libre.router)
api_router.include_router(exam.router)
api_router.include_router(admin.router)
api_router.include_router(exam_extraction.router)
api_router.include_router(registration.public_router)
api_router.include_router(registration.admin_router)
api_router.include_router(parents.admin_router)
api_router.include_router(mock_exam.router)
api_router.include_router(concours.router)
api_router.include_router(tts.router)
api_router.include_router(kaggle_tts.router)
api_router.include_router(memoire.router)   # rappels espacés, cycle des blocs, notifications (11 novembre 2026)
api_router.include_router(course_player.router)
api_router.include_router(labo.router)   # tuteur du labo virtuel 3D : questions pendant une manip (déc. 2026)
api_router.include_router(exercices.router)   # résultats des exercices, progression cours + exercices (22/11/2026)
api_router.include_router(public_cours.router)   # page publique du cours des ondes (sans compte, plafonnée)
api_router.include_router(public_tronc_commun.router)   # lien libre du Tronc Commun : fiche de l'élève et suivi
api_router.include_router(public_2bacpcf.router)   # lien libre /2bacpcf : fiche de l'élève et suivi (23/11/2026)
api_router.include_router(public_tcf.router)   # lien libre /TCF : Tronc Commun physique-chimie, fiche et suivi (25/11/2026)
api_router.include_router(public_classe.router)   # mode classe : évaluation projetée, réponses photographiées, en mémoire seulement (24/11/2026)
api_router.include_router(public_relais.router)   # relais photo : le téléphone de l'élève photographie sa feuille pour son PC (24/11/2026)

# Admin resources management
api_router.include_router(resources.router, prefix="/admin-resources", tags=["admin-resources"])
