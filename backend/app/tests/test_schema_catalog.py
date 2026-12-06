"""Le rapprochement entre une séance et un schéma déjà dessiné.

Ce chemin décide si l'élève voit un schéma validé ou un croquis improvisé.
Ses erreurs sont silencieuses : personne ne remarque qu'un mot-clé n'a pas
répondu, on voit seulement un dessin à main levée à la place du bon schéma.
"""

import json
from pathlib import Path

from app.services.schema_catalog import (
    SCHEMA_CATALOG,
    SCHEMA_IDS,
    classer_schemas,
    match_schema,
    schema_title,
)


PROJECT_ROOT = Path(__file__).resolve().parents[3]


def test_un_mot_cle_ne_repond_pas_au_milieu_d_un_autre_mot():
    """`exp` est dans « expansion », `ln` dans dix mots : cherchés en
    sous-chaîne, ils proposaient les fonctions exponentielles à un cours de
    géologie."""
    schema_id, _ = match_schema("la dorsale océanique et l'expansion des fonds océaniques")

    assert schema_id == "svt_dorsale_accretion"


def test_le_vrai_cours_d_exponentielle_repond_toujours():
    schema_id, score = match_schema("cours sur la fonction exponentielle et le logarithme népérien")

    assert schema_id == "math_exp_ln"
    assert score >= 2


def test_le_pluriel_et_les_accents_absents_repondent():
    """Un cours parle des « myofibrilles », un élève tape « accretion » sans
    accent : le mot-clé est au singulier et accentué, il doit répondre quand
    même."""
    avec, _ = match_schema("les myofibrilles et le réticulum sarcoplasmique de la fibre musculaire")
    sans_accent, _ = match_schema("la dorsale et l'accretion oceanique")

    assert avec == "svt_fibre_musculaire"
    assert sans_accent == "svt_dorsale_accretion"


def test_un_contexte_vide_ou_hors_sujet_ne_propose_rien():
    assert match_schema("") == (None, 0)
    assert match_schema("   ") == (None, 0)
    assert match_schema("bonjour ça va merci") == (None, 0)


def test_tout_identifiant_propose_existe_vraiment():
    """Proposer un identifiant absent de la bibliothèque afficherait du vide."""
    for entry in SCHEMA_CATALOG:
        contexte = " ".join(entry["keywords"][:3])
        schema_id, _ = match_schema(contexte)
        assert schema_id is None or schema_id in SCHEMA_IDS


def test_chaque_schema_porte_des_mots_cles_et_un_titre():
    for entry in SCHEMA_CATALOG:
        assert entry["keywords"], f"{entry['id']} n'a aucun mot-clé : introuvable"
        assert schema_title(entry["id"]) == entry["title"]


def test_le_mot_cle_le_plus_precis_l_emporte():
    """« fibre musculaire » designe une figure, « muscle » designe un chapitre.

    Sans ponderation ni depart au plus long, les deux schemas du muscle
    arrivaient a egalite et c'est l'ordre du fichier qui tranchait : un cours
    sur la fibre musculaire se voyait proposer le sarcomere.
    """
    fibre, _ = match_schema("structure du muscle strié, faisceaux et fibre musculaire")
    sarcomere, _ = match_schema("contraction musculaire, actine et myosine, strie Z")

    assert fibre == "svt_fibre_musculaire"
    assert sarcomere == "svt_muscle_sarcomere"


def test_le_verbe_de_la_demande_ne_designe_aucune_figure():
    """« dessine » dit ce que l'élève VEUT, pas de quoi il parle.

    Les neuf croquis SVT portaient ce verbe — et « croquis », et « رسم ليا » —
    parmi leurs mots-clés. Toute demande de dessin les touchait donc TOUS, à
    égalité, et l'ordre du catalogue tranchait : « dessine-moi le montage de
    conductimétrie » repartait avec la mitochondrie. L'intention se lit
    ailleurs (`demande_un_croquis`), la notion seule rapproche une figure.
    """
    hors_sujet, _ = match_schema("dessine-moi le montage de la conductimétrie")
    autre_matiere, _ = match_schema("dessine-moi une onde sur une corde")

    assert not (hors_sujet or "").startswith("svt_")
    assert not (autre_matiere or "").startswith("svt_")


def test_les_deux_versions_d_une_notion_restent_toutes_deux_atteignables():
    """Le classement rapproche la planche ET le croquis ; c'est la carte des
    visuels qui choisit ensuite, selon ce que l'élève a demandé."""
    trouves = dict(classer_schemas("dessine la glycolyse au tableau"))

    assert "svt_glycolyse" in trouves
    assert "svt_croquis_glycolyse" in trouves


def test_une_forme_verbale_retrouve_le_mot_cle_nominal():
    """Le catalogue dit « contraction », l'élève écrit « se contracte »."""
    trouve, score = match_schema("comment le muscle se contracte pendant l'effort")

    assert trouve == "svt_muscle_sarcomere"
    assert score >= 2


def test_un_sigle_du_programme_vaut_une_notion():
    """« ATP » fait trois lettres et ne désigne rien d'autre que l'ATP.

    Sous le seuil des six lettres, il ne valait qu'un point : « c'est quoi
    l'ATP ? » ne sortait ni le croquis ATP–ADP ni la scène du cycle."""
    trouve, score = match_schema("c'est quoi l'ATP ?")

    assert trouve is not None
    assert score >= 2


def _ids_des_croquis_de_la_banque() -> set:
    import re
    from pathlib import Path
    dossier = Path(__file__).resolve().parents[3] / "frontend/src/components/session/schemas/cours"
    ids = set()
    for p in dossier.glob("*.ts"):
        ids |= set(re.findall(r"\bid:\s*'([^']+)',\s*(?://[^\n]*\s*)*title:", p.read_text(encoding="utf-8")))
    return ids


_CROQUIS_DE_LA_BANQUE = _ids_des_croquis_de_la_banque()


def test_les_croquis_de_la_banque_sont_au_catalogue_avec_leur_cours():
    """(05/12/2026) Les croquis créés pour la banque, un fichier par cours : tous au catalogue, avec le cours
    auquel ils appartiennent et ce qu'il faut au tuteur pour les choisir (métadonnées lues sur les objets)."""
    from pathlib import Path
    par_id = {e["id"]: e for e in SCHEMA_CATALOG}
    cours = {p.stem for p in (Path(__file__).resolve().parents[2] / "data" / "banque" / "index").glob("*.json")}
    assert len(_CROQUIS_DE_LA_BANQUE) >= 100
    for ident in _CROQUIS_DE_LA_BANQUE:
        assert ident in par_id, ident
        m = par_id[ident].get("metadata") or {}
        assert m.get("courseId") in cours, ident
        assert m.get("lesson") and m.get("llmIntents"), ident


def test_les_croquis_des_premiers_cours_portent_les_metadonnees_llm():
    croquis = [
        entry for entry in SCHEMA_CATALOG
        if (entry.get("metadata") or {}).get("resourceRole") == "teacher_sketch"
        and entry["id"] not in _CROQUIS_DE_LA_BANQUE
    ]

    assert len(croquis) == 42
    assert {
        subject: len([entry for entry in croquis if entry["subject"] == subject])
        for subject in {entry["subject"] for entry in croquis}
    } == {"svt": 15, "physics": 10, "chemistry": 10, "math": 7}
    for entry in croquis:
        metadata = entry["metadata"]
        assert metadata["visualStyle"] == "pencil"
        assert metadata["lesson"]
        assert metadata["learningObjectives"]
        assert metadata["llmIntents"]
        assert metadata["drawingSteps"]

        if entry["subject"] != "svt":
            assert metadata["paletteId"] == "bac-pencil-v1"
            assert metadata["auditStatus"] in {"video_reviewed", "curriculum_reviewed"}


def test_les_croquis_audites_sur_video_conservent_leur_provenance():
    video_croquis = [
        entry for entry in SCHEMA_CATALOG
        if (entry.get("metadata") or {}).get("auditStatus") == "video_reviewed"
    ]

    assert len(video_croquis) == 14
    for entry in video_croquis:
        metadata = entry["metadata"]
        assert metadata["sourceUrl"].startswith("https://www.youtube.com/watch?v=")
        assert metadata["sourceTeacher"]
        assert metadata["sourceVideoTitle"]
        assert metadata["sourceTimecodes"]


def test_les_demandes_complexes_selectionnent_les_croquis_explications():
    signaux, _ = match_schema("dessine les deux signaux homologues et leur retard")
    catalyseur, _ = match_schema("dessine le profil énergie activation avec catalyseur régénéré")
    tvi, _ = match_schema("dessine le TVI continuité changement de signe et unicité")

    assert signaux == "phys_croquis_signaux_retard"
    assert catalyseur == "chem_croquis_catalyseur"
    assert tvi == "math_croquis_tvi"


def test_le_cours_du_muscle_couvre_ses_cinq_besoins_visuels():
    attendus = {
        "svt_croquis_hierarchie_muscle",
        "svt_croquis_myogrammes",
        "svt_croquis_cycle_actomyosine",
        "svt_croquis_chaleurs_muscle",
        "svt_croquis_filieres_muscle",
    }
    trouves = {
        entry["id"] for entry in SCHEMA_CATALOG
        if (entry.get("metadata") or {}).get("courseId") == "svt_ch1_muscle"
    }

    assert trouves == attendus


def test_les_trois_cours_ne_referencent_que_des_schemas_enregistres():
    for relative_path in [
        "backend/data/courses/phys_ch1_waves_course_v1.json",
        "backend/data/courses/chem_ch1_kinetics_course_v1.json",
        "backend/data/courses/math_ch1_limits_course_v1.json",
    ]:
        course = json.loads((PROJECT_ROOT / relative_path).read_text(encoding="utf-8"))
        schema_ids = [
            slide["visual"]["schema_id"]
            for activity in course["activities"]
            for slide in activity["slides"]
            if (slide.get("visual") or {}).get("kind") == "schema"
        ]

        assert schema_ids
        assert set(schema_ids) <= SCHEMA_IDS
