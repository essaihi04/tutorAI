"""Lot B : dans un examen ouvert."""
import json, sys
sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent))
from commun import *

INDEX = json.load(open(str(__import__("pathlib").Path(__file__).resolve().parents[2] / "data/exams/index.json")))
CHOIX = [e for e in INDEX if e["year"] in (2016, 2019, 2022, 2025, 2026) and e["session"] == ("Normale" if e["year"] % 2 == 0 else "Rattrapage")]
COURT = {"SVT": "SVT", "Physique-Chimie": "PC", "Mathematiques": "maths"}
TABLEAU = ('شوف. <ui>{"actions":[{"type":"whiteboard","action":"show_board","payload":{"title":"Méthode","lines":['
           '{"type":"title","content":"Méthode"},{"type":"text","content":"Étape 1"}]}}]}</ui> <eval>aucune</eval>')
AUTRE = {"SVT": ("PC", "physique"), "Physique-Chimie": ("maths", "mathematiques"), "Mathematiques": ("SVT", "svt")}

async def scenario(e):
    pb = []
    s = Seance(); await s.ouvrir()
    r = await s.dire(f"examen {COURT[e['subject']]} {e['year']} {e['session'].lower()}",
                     f"ها هو. <exam_exercise>{COURT[e['subject']]} | {e['year']} {e['session'].lower()}</exam_exercise>")
    ex = examen_envoye(r)
    if not ex or ex[0].get("exam_id") != e["id"]:
        return [f"ouverture: {ex and ex[0].get('exam_id')}"]
    x0 = ex[0]; q = (x0.get("questions") or [{}])
    vue = {"exam_id": x0.get("exam_id"), "subject": x0.get("subject"), "year": x0.get("year"), "session": x0.get("session"),
           "exercise_index": 0, "exercise_total": len(ex), "exercise_name": x0.get("exercise_name", ""),
           "question_index": 0, "question_number": 1, "question_content": q[0].get("content", "")}
    await s.evenement(type="set_exam_panel_view", **vue)
    # 1. vérifier ma réponse
    r = await s.dire("Ma réponse à la question 1: je pense que c'est la réponse B", "مزيان، صحيح. <eval>correct</eval>",
                     exam_context=True, suppress_whiteboard=True, exam_question_number=1, exam_total_questions=len(q))
    bad = {"whiteboard_live", "exam_exercise", "fermer_examen", "hide_exam_panel"} & set(r["types"])
    if bad: pb.append(f"vérifier → {sorted(bad)}")
    # 2. aide au tableau
    r = await s.dire("Explique-moi comment résoudre la question 1 au tableau, donne-moi la méthode.", TABLEAU,
                     exam_context=True, exam_help="methode", exam_question=vue)
    if {"fermer_examen", "exam_exercise"} & set(r["types"]): pb.append(f"aide → {r['types']}")
    if not ({"whiteboard_live", "show_media"} & set(r["types"])): pb.append(f"aide sans tableau ni scène → {r['types']}")
    # 3. question 2 à la voix
    if len(q) > 1:
        r = await s.dire("explique-moi la question 2", TABLEAU)
        if "exam_exercise" in r["types"] or "fermer_examen" in r["types"]: pb.append(f"q2 voix → {r['types']}")
        if "whiteboard_live" not in r["types"]: pb.append(f"q2 voix sans tableau → {r['types']}")
        if not any("question d'examen parlée" in l for l in r["logs"]): pb.append("q2 voix non rattachée à l'examen")
    # 4. ferme l'examen
    r = await s.dire("ferme l'examen")
    if "fermer_examen" not in r["types"] or "exam_exercise" in r["types"]: pb.append(f"fermer → {r['types']}")
    # 5. je reviens à l'examen
    r = await s.dire("je reviens à l'examen")
    ex2 = examen_envoye(r)
    if not ex2 or ex2[0].get("exam_id") != e["id"]: pb.append(f"retour → {ex2 and ex2[0].get('exam_id')} {r['types']}")
    # 6. autre matière
    court, pref = AUTRE[e["subject"]]
    r = await s.dire(f"maintenant donne-moi l'examen de {court} 2021 normale",
                     f"ها هو. <exam_exercise>{court} | 2021 normale</exam_exercise>")
    ex3 = examen_envoye(r)
    if not ex3 or ex3[0].get("exam_id") != f"{pref}_2021_normale": pb.append(f"autre matière → {ex3 and ex3[0].get('exam_id')}")
    return pb

tot = 0
for e in CHOIX:
    pb = jouer(scenario(e))
    tot += 1
    print(("✓ " if not pb else "✗ ") + e["id"] + ("" if not pb else "\n     " + "\n     ".join(pb)))
