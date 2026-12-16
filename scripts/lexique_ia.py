"""Le lexique de l'IA : contrôle et classeur Excel lisible (16/12/2026).

    python -X utf8 scripts/lexique_ia.py verifier              chaque page existe, chaque motif se compile
    python -X utf8 scripts/lexique_ia.py excel <sortie.xlsx> [lexique_a_verifier.jsonl]

La source est backend/data/lexique_ia.json. Le classeur se lit ; on n'y corrige rien : il est refait à chaque fois.
"""
import json
import sys
from collections import Counter
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent / "backend"
sys.path.insert(0, str(RACINE))
from app.services import enchainement_cours as ec, fiche_libre, lexique_ia, notions_directes, statistiques_bac as sb  # noqa: E402


def verifier() -> int:
    fautes = []
    for e in lexique_ia.lire()["notions"]:
        if e["page"] not in {d["id"] for d in ec.diapos_du_cours(e["cours"])}:
            fautes.append(f"page absente : {e['cours']} {e['page']}")
        for x in e.get("aussi") or []:
            r = notions_directes.diapo_directe(x)
            if r != (e["cours"], e["page"]):
                fautes.append(f"« {x} » ouvre {r}, pas {e['page']}")
    print("\n".join(fautes) or "lexique correct")
    return len(fautes)


def excel(sortie: str, journal: str = "") -> None:
    from openpyxl import Workbook
    from openpyxl.styles import Alignment, Font, PatternFill
    wb, lex, d = Workbook(), lexique_ia.lire(), sb.donnees()
    matiere = {"svt": "SVT", "pc": "Physique-chimie", "maths": "Maths"}

    def feuille(nom, entetes, lignes, largeurs):
        ws = wb.create_sheet(nom)
        ws.append(entetes)
        for x in lignes:
            ws.append(x)
        for c in ws[1]:
            c.font, c.fill = Font(bold=True, color="FFFFFF"), PatternFill("solid", fgColor="1F5C4A")
        for i, w in enumerate(largeurs):
            ws.column_dimensions["ABCDEFGHIJ"[i]].width = w
        for rang in ws.iter_rows(min_row=1):
            for c in rang:
                c.alignment = Alignment(wrap_text=True, vertical="top")
        ws.freeze_panes = "A2"
        ws.auto_filter.ref = ws.dimensions

    wb.remove(wb.active)
    lignes = []
    for k, c in d["chapitres"].items():
        r = sb.compter((k,))
        lignes.append([matiere[c["matiere"]], sb._titre(k), "oui" if c.get("cours") else "pas encore", len(r["sessions"]),
                       len(d["sessions"][c["matiere"]]), r["points"], ", ".join(f"{a} {s[0]}" for a, s in r["sessions"])])
    lignes.sort(key=lambda x: (x[0], -x[3]))
    feuille("Cours au bac", ["Matière", "Chapitre", "Cours sur le site", "Examens où il tombe", "Sur", "Points de l'exercice (moyenne)", "Lesquels"],
            lignes, [16, 50, 12, 12, 7, 14, 70])
    lignes = []
    for v in d["competences"].values():
        c = d["chapitres"].get(v["chapitre"]) or {}
        lignes.append([matiere.get(c.get("matiere"), ""), sb._titre(v["chapitre"]), v["nom"], v["questions"], len(v["annees"]),
                       v.get("points_moyen"), ", ".join(v["annees"])])
    lignes.sort(key=lambda x: (x[0], x[1], -x[3]))
    feuille("Notions au bac", ["Matière", "Chapitre", "Ce qu'on demande", "Questions", "Examens", "Points en moyenne", "Lesquels"],
            lignes, [16, 36, 64, 10, 10, 10, 60])
    examens = Counter((e["exam_id"], e["matiere"], int(e["annee"]), e["session"]) for e in d["exercices"])
    feuille("Examens", ["Matière", "Année", "Session", "Exercices", "Chapitres"],
            [[matiere[m], a, s, n, " ; ".join(sorted({sb._titre(x) for e in d["exercices"] if e["exam_id"] == i
                                                       for x in e.get("chapitres") or []}))]
             for (i, m, a, s), n in sorted(examens.items(), key=lambda x: (x[0][1], -x[0][2], x[0][3]))], [16, 8, 12, 10, 110])
    feuille("Page ouverte par notion", ["L'élève demande", "Autres façons de le dire", "Cours", "Page ouverte", "Ajouté le"],
            [[e["notion"], ", ".join(e.get("aussi") or []), next((c["deck_titre"] for c in fiche_libre.competences() if c["deck_id"] == e["cours"]), e["cours"]),
              e["titre_de_la_page"], e["ajoute_le"]] for e in lex["notions"]], [34, 40, 46, 50, 12])
    feuille("Façons de demander", ["L'élève dit", "L'IA comprend", "Ajouté le"],
            [[e["dit"], e["veut_dire"].format(dernier=lexique_ia.dernier_national()), e["ajoute_le"]] for e in lex["examens"]], [60, 40, 12])
    feuille("Mots corrigés", ["L'IA écrivait", "Il faut", "Pourquoi", "Ajouté le"],
            [[e["ia_dit"], e["il_faut"] or "(rien)", e["pourquoi"], e["ajoute_le"]] for e in lex["mots"]], [36, 30, 60, 12])
    a_voir = Counter()
    if journal and Path(journal).exists():
        for ligne in Path(journal).read_text(encoding="utf-8").splitlines():
            x = json.loads(ligne)
            a_voir[(x["raison"], x["phrase"])] += 1
    feuille("À vérifier", ["Pas compris parce que", "Phrase de l'élève", "Fois"], [[r, p, n] for (r, p), n in a_voir.most_common()] or [["rien pour le moment", "", ""]],
            [34, 90, 8])
    wb.save(sortie)
    print(sortie)


if __name__ == "__main__":
    if sys.argv[1:2] == ["excel"]:
        excel(*sys.argv[2:4])
    else:
        sys.exit(1 if verifier() else 0)
