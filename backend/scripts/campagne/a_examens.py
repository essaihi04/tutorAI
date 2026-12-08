"""Lot A : les 66 examens demandés un par un."""
import json, sys, itertools
sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent))
from commun import *
from num2words import num2words

INDEX = json.load(open(str(__import__("pathlib").Path(__file__).resolve().parents[2] / "data/exams/index.json")))
MAT = {"SVT": ("la SVT", "SVT", "علوم الحياة والأرض"), "Physique-Chimie": ("la physique-chimie", "PC", "الفيزياء"),
       "Mathematiques": ("les maths", "maths", "الرياضيات")}
def phrase(i, e):
    fr, court, ar = MAT[e["subject"]]
    y, s = e["year"], e["session"]
    s_fr = "session normale" if s == "Normale" else "session de rattrapage"
    s_ar = "الدورة العادية" if s == "Normale" else "الدورة الاستدراكية"
    modeles = [
        f"ouvre-moi l'examen national de {fr} {y} {s_fr}",
        f"بغيت l'examen ديال {court} {y} {s_ar}",
        f"je veux faire le bac {court} {num2words(y, lang='fr')} {('normal' if s=='Normale' else 'rattrapage')}",
        f"عطيني امتحان {ar} ديال {y} {s_ar}",
        f"donne moi le national {court} {s_fr} {y}",
        f"examen {court} {y} {'rattrapage' if s=='Rattrapage' else 'normale'} stp",
    ]
    return modeles[i % len(modeles)]
def reponse(i, e):
    fr, court, _ = MAT[e["subject"]]
    s = e["session"].lower()
    return [f"ها هو l'examen. <exam_exercise>{court} | {e['year']} {s}</exam_exercise>",
            f"يلاه نبداو. <exam_exercise>{court}</exam_exercise>",
            "يلاه نبداو، ها هو."][i % 3]

async def un(i, e):
    s = Seance(); await s.ouvrir()
    r = await s.dire(phrase(i, e), reponse(i, e))
    ex = examen_envoye(r)
    ids = sorted({x.get("exam_id") for x in ex}) if ex else []
    ok = ids == [e["id"]]
    return {"i": i, "attendu": e["id"], "phrase": phrase(i, e), "ia": reponse(i, e)[:60], "recu": ids, "ok": ok,
            "nb_exercices": len(ex or []), "types": r["types"],
            "logs": [l for l in r["logs"] if "Sujet visé" in l or "SubjectDetect" in l or "fallback" in l.lower()][:6]}

res = [jouer(un(i, e)) for i, e in enumerate(INDEX)]
json.dump(res, open(__import__("tempfile").gettempdir() + "/campagne_a.json", "w"), ensure_ascii=False, indent=1)
ko = [r for r in res if not r["ok"]]
print(f"{len(res) - len(ko)}/{len(res)} examens ouverts justes")
for r in ko:
    print(f"✗ {r['attendu']:<32} reçu={r['recu']}  « {r['phrase']} »  ia={r['ia']!r}")
