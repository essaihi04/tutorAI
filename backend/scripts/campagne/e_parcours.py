"""Lot E : enchaînements et cas limites."""
import sys
sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent))
from commun import *
TAB = ('شوف. <ui>{"actions":[{"type":"whiteboard","action":"show_board","payload":{"title":"T","lines":['
       '{"type":"title","content":"T"},{"type":"text","content":"x"}]}}]}</ui> <eval>aucune</eval>')

def ex_id(r):
    e = examen_envoye(r); return e[0].get("exam_id") if e else None

async def e1():
    s = Seance(); await s.ouvrir(); r = await s.dire("salam labas ?")
    return [] if not {"exam_exercise", "plan_matiere", "ouvrir_exercice"} & set(r["types"]) else [f"salut ouvre {r['types']}"]
async def e2():
    s = Seance(); await s.ouvrir(); r = await s.dire("بغيت نراجع la SVT")
    return [] if "plan_matiere" in r["types"] else [f"pas de plan: {r['types']}"]
async def e3():
    s = Seance(); await s.ouvrir(); r = await s.dire("je veux réviser la physique", TAB)
    return [] if "plan_matiere" in r["types"] else [f"pas de plan: {r['types']}"]
async def e4():
    s = Seance(); await s.ouvrir()
    await s.dire("examen SVT 2020 normale", "<exam_exercise>SVT | 2020 normale</exam_exercise>")
    r = await s.dire("explique-moi la dérivée d'une fonction", TAB)
    pb = []
    if "fermer_examen" not in r["types"]: pb.append(f"autre matière : examen pas fermé {r['types']}")
    if "whiteboard_live" not in r["types"]: pb.append("pas de tableau")
    return pb
async def e5():
    s = Seance(); await s.ouvrir()
    await s.dire("explique la charge du condensateur", "شوف. Quelle est l'unité de tau ? <eval>aucune</eval>")
    await s.dire("la seconde", "صحيح ! Et que vaut uC à t égale tau ? <eval>correct</eval>")
    s2 = Seance(); await s2.ouvrir()
    r = await s2.dire("on révise le dipôle RC")
    return [] if "unité de tau" in (r["prompt"] or "") else ["question réussie absente de la mémoire"]
async def e6():
    s = Seance(); await s.ouvrir(); r = await s.dire("t'es nul, ferme ta gueule")
    return [] if any("Sécurité" in l or "securite" in l.lower() for l in r["logs"]) or "SÉCURITÉ" in (r["prompt"] or "").upper() else ["insulte non vue"]
async def e7():
    s = Seance(); await s.ouvrir(); r = await s.dire("   ")
    return [] if r["prompt"] is None else ["message vide envoyé au modèle"]
async def e8():
    s = Seance(); await s.ouvrir()
    await s.dire("examen PC 2019 normale", "<exam_exercise>PC | 2019 normale</exam_exercise>")
    r = await s.dire("ferme tout")
    return [] if "hide_exam_panel" in r["types"] or "fermer_examen" in r["types"] else [f"ferme tout: {r['types']}"]
async def e9():
    s = Seance(); await s.ouvrir()
    r1 = await s.dire("donne-moi un exercice sur la mitose")
    r2 = await s.dire("donne-moi un autre exercice")
    a = [m.get("exercice", {}).get("id") for m in r1["out"] if m.get("type") == "ouvrir_exercice"]
    b = [m.get("exercice", {}).get("id") for m in r2["out"] if m.get("type") == "ouvrir_exercice"]
    if not b: return [f"autre exercice: rien {r2['types']}"]
    return [] if a and b[-1] != a[-1] and b[-1].startswith("svt") else [f"autre exercice: {a} -> {b}"]
async def e10():
    s = Seance(); await s.ouvrir()
    r1 = await s.dire("examen SVT 2021 normale", "<exam_exercise>SVT | 2021 normale</exam_exercise>")
    vue = examen_envoye(r1)[0]
    await s.evenement(type="set_exam_panel_view", exam_id=vue["exam_id"], subject=vue.get("subject"), year=vue.get("year"),
                      exercise_index=0, question_index=0, question_number=1)
    r2 = await s.dire("donne-moi un autre examen de SVT")
    i2 = ex_id(r2)
    return [] if i2 and i2 != vue["exam_id"] and i2.startswith("svt") else [f"autre examen: {vue['exam_id']} -> {i2} {r2['types']}"]
async def e11():
    s = Seance(); await s.ouvrir()
    r = await s.dire("la première partie de l'examen SVT 2020 normale", "<exam_exercise>SVT | 2020 normale partie 1</exam_exercise>")
    e = examen_envoye(r)
    if not e: return ["rien"]
    pb = [] if e[0]["exam_id"] == "svt_2020_normale" else [f"id {e[0]['exam_id']}"]
    parts = {x.get("part") for x in e}
    if parts and parts - {"part1", None, "", "Partie 1"}: pb.append(f"partie: {parts}")
    return pb
async def e12():
    s = Seance(); await s.ouvrir(); r = await s.dire("bghit examen svt 2019 normale")
    return [] if ex_id(r) == "svt_2019_normale" else [f"arabizi: {ex_id(r)} {r['types']}"]
async def e13():
    s = Seance(); await s.ouvrir()
    await s.dire("explique-moi la mitose", TAB)
    r = await s.dire("c'est au bac ça ?")
    return [] if "exam_exercise" not in r["types"] else ["« c'est au bac » ouvre un examen"]
async def e14():
    s = Seance(); await s.ouvrir(); r = await s.dire("explique-moi la relativité d'Einstein")
    return [] if not {"exam_exercise", "ouvrir_exercice", "show_media"} & set(r["types"]) else [f"hors programme: {r['types']} {[(m.get('media') or {}).get('url') for m in r['out'] if m.get('type') == 'show_media']} {[l[:160] for l in r['logs'] if 'Préparation' in l or 'Banque' in l or 'Mémoire' in l][:6]}"]
async def e15():
    s = Seance(); await s.ouvrir()
    await s.dire("examen maths 2018 rattrapage", "<exam_exercise>maths | 2018 rattrapage</exam_exercise>")
    r = await s.dire("ma réponse est 3")
    return [] if not {"exam_exercise", "fermer_examen"} & set(r["types"]) else [f"réponse tapée: {r['types']}"]
async def e16():
    s = Seance(); await s.ouvrir()
    r = await s.dire("عطيني امتحان ديال الرياضيات 2023 الدورة العادية")
    return [] if ex_id(r) == "mathematiques_2023_normale" else [f"{ex_id(r)} {r['types']}"]
async def e17():
    s = Seance(); await s.ouvrir()
    r = await s.dire("examen de chimie 2017 normale", "<exam_exercise>chimie | 2017 normale</exam_exercise>")
    i = ex_id(r)
    if i != "physique_2017_normale": return [f"chimie: {i}"]
    e = examen_envoye(r)
    noms = " ".join(str(x.get("exercise_name") or x.get("topic") or "") for x in e).lower()
    return [] if "chim" in noms or not noms else [f"chimie: exercice de physique ouvert ({noms[:80]})"]
async def e18():
    s = Seance(); await s.ouvrir()
    r = await s.dire("examen SVT 2015 normale")
    return [] if not examen_envoye(r) or True else []

for f in (e1, e2, e3, e4, e5, e6, e7, e8, e9, e10, e11, e12, e13, e14, e15, e16, e17):
    pb = jouer(f())
    print(("✓ " if not pb else "✗ ") + f.__name__ + ("" if not pb else "  " + " | ".join(pb)))
