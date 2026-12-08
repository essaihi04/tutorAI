"""Lot G : la mémoire de l'élève d'une séance libre à l'autre (même élève, séances successives)."""
import sys, re
sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent))
from commun import *

SALUTS = []
async def chat(messages=None, system_prompt="", *a, **k):
    SALUTS.append((system_prompt or "") + "\n" + "\n".join(str(m.get("content", "")) for m in (messages or []) if isinstance(m, dict)))
    return "السلام ! شنو بغيتي نراجعو اليوم ؟"

Q_RC = "مزيان. Quelle est l'unité de la constante de temps tau du dipôle RC ? <eval>aucune</eval>"
Q_MIT = "واخا. Dans quelle phase de la mitose les chromatides se séparent-elles ? <eval>aucune</eval>"
OK = []

def verif(nom, cond, detail=""):
    OK.append(bool(cond))
    print(("✓ " if cond else "✗ ") + nom + ("" if cond else f"   [{detail}]"))

async def seance1():
    s = Seance(); lm.llm_service.chat = chat; await s.ouvrir()
    await s.dire("explique-moi la charge du condensateur dans le dipôle RC", Q_RC)
    await s.dire("la seconde", "صحيح ! C'est bien la seconde. <eval>correct</eval>")
    await s.dire("explique-moi la mitose", Q_MIT)
    await s.dire("en prophase", "لا، c'est en anaphase. <eval>faux</eval>")
    r = await s.dire("donne-moi un exercice sur la mitose", "يلاه. <eval>aucune</eval>")
    exo = [m for m in r["out"] if m.get("type") == "ouvrir_exercice"]
    exo_id = exo and str((exo[-1].get("exercice") or {}).get("id") or exo[-1].get("id"))
    r = await s.dire("examen PC 2019 normale", "ها هو. <exam_exercise>PC | 2019 normale</exam_exercise>")
    ex = examen_envoye(r); x0 = ex[0]; q = x0.get("questions") or [{}]
    vue = {"exam_id": x0.get("exam_id"), "subject": x0.get("subject"), "year": x0.get("year"), "session": x0.get("session"),
           "exercise_index": 0, "exercise_total": len(ex), "exercise_name": x0.get("exercise_name", ""), "part_name": x0.get("part_name") or "",
           "question_index": 0, "question_number": 1, "question_total": len(q), "question_content": q[0].get("content", "")}
    await s.evenement(type="set_exam_panel_view", view=vue)
    await s.dire("Ma réponse à la question 1: la réponse B", "مزيان، صحيح. <eval>correct</eval>",
                 exam_context=True, suppress_whiteboard=True, exam_question_number=1, exam_total_questions=len(q))
    await s.evenement(type="fin_seance")
    return exo_id, x0.get("exam_id"), x0.get("exercise_name")

async def seance2(exo_id, exam_id, exo_name):
    del SALUTS[:]
    s = Seance(); lm.llm_service.chat = chat; await s.ouvrir()
    salut = "\n".join(SALUTS)
    verif("salut : bloc [MÉMOIRE DE L'ÉLÈVE]", "MÉMOIRE DE L'ÉLÈVE" in salut, salut[-400:])
    verif("salut : propose de reprendre la mitose", "mitose" in salut.lower() or "anaphase" in salut.lower() or "chromatides" in salut.lower(),
          re.findall(r"\[MÉMOIRE.*", salut)[:1])
    r = await s.dire("on révise le dipôle RC", Q_RC)
    p = r["prompt"] or ""
    verif("tour 1 : [QUESTIONS DÉJÀ RÉPONDUES] avec la question RC", "QUESTIONS DÉJÀ RÉPONDUES" in p and "constante de temps" in p)
    verif("tour 1 : la question ratée (mitose) est notée ✗", "chromatides" in p, "absente (bloc filtré par matière ?)")
    verif("tour 1 : acquis de l'élève présents", "ACQUIS" in p.upper(), "")
    verif("tour 1 : question RC reposée repérée", getattr(s.h, "_question_reposee", None))
    r = await s.dire("donne-moi un exercice sur la mitose", "يلاه. <eval>aucune</eval>")
    exo = [m for m in r["out"] if m.get("type") == "ouvrir_exercice"]
    exo2 = exo and str((exo[-1].get("exercice") or {}).get("id") or exo[-1].get("id"))
    verif(f"exercice : un exercice de mitose s'ouvre après le RC ({exo2})", exo2 and "mitose" in exo2, r["types"])
    r = await s.dire("examen PC 2019 normale", "ها هو. <exam_exercise>PC | 2019 normale</exam_exercise>")
    ex = examen_envoye(r)
    verif("examen : même sujet rouvert", ex and ex[0].get("exam_id") == exam_id, ex and ex[0].get("exam_id"))
    depart = ex and ex[0].get("question_depart")
    verif("examen : le panneau repart après la question 1 déjà faite", (depart or 0) >= 1, f"question_depart={depart}")
    p = r["prompt"] or ""
    verif("examen : le tuteur sait que la Q1 est faite", "séance précédente" in p and ("déjà faites" in p or "DÉJÀ répondues" in p),
          re.findall(r".*Sujet du national.*|.*Examen travaillé.*", p)[:2])

async def seance3():
    """Séance 3, en maths d'abord : la mitose ratée est toujours proposée, puis réussie ; séance 4 : plus proposée."""
    del SALUTS[:]
    s = Seance(); lm.llm_service.chat = chat; await s.ouvrir()
    verif("séance 3 : le salut propose encore la mitose", "MÉMOIRE DE L'ÉLÈVE" in SALUTS[-1] and "mitose" in SALUTS[-1].lower())
    await s.dire("explique-moi les limites en maths", "واخا. Que vaut la limite de 1/x en plus l'infini ? <eval>aucune</eval>")
    r = await s.dire("explique-moi la mitose", Q_MIT)
    p = r["prompt"] or ""
    verif("séance 3 : en revenant à la mitose, le tuteur sait qu'elle a été ratée", "chromatides" in p and "PARTIEL" in p or "NON ACQUIS" in p.upper(),
          re.findall(r".*mitose.*", p)[:3])
    await s.dire("en anaphase", "صحيح ! <eval>correct</eval>")
    await s.evenement(type="fin_seance")
    del SALUTS[:]
    s = Seance(); lm.llm_service.chat = chat; await s.ouvrir()
    verif("séance 4 : la mitose réussie n'est plus proposée au salut", "mitose" not in SALUTS[-1].split("[MÉMOIRE")[-1].lower()
          if "[MÉMOIRE" in SALUTS[-1] else True, re.findall(r"\[MÉMOIRE.*", SALUTS[-1]))

ids = jouer(seance1())
print("séance 1 :", ids)
jouer(seance2(*ids))
jouer(seance3())
print(f"\n{sum(OK)}/{len(OK)}")
if "--debug" in sys.argv:
    from app.services import memoire_libre
    evs = suivi_acquis.lire("eleve-campagne")
    print([ (e.get("evenement"), e.get("resultat"), e.get("cle") or e.get("competence_id")) for e in evs])
    print(memoire_libre.souvenirs("eleve-campagne"))
    print([l for l in SALUTS[-1].splitlines() if "mitose" in l.lower()][:3])
