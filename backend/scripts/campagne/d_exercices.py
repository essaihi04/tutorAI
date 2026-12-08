"""Lot D : exercices d'entraînement demandés."""
import sys
sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent))
from commun import *
D = [("donne-moi un exercice sur la mitose", "svt"), ("عطيني تمرين على la glycolyse", "svt"),
     ("entraîne-moi sur la contraction musculaire", "svt"), ("teste-moi sur la transcription", "svt"),
     ("donne-moi un exercice sur le dipôle RC", "phys"), ("بغيت تمرين ف la radioactivité", "phys"),
     ("un exercice sur les ondes lumineuses stp", "phys"), ("exercice sur le dosage acide base", "chem|phys"),
     ("donne-moi un exercice sur les limites", "math"), ("عطيني تمرين ف les nombres complexes", "math"),
     ("entraîne-moi sur les suites", "math"), ("exercice sur la fonction ln", "math")]
import re
async def un(t, pref):
    s = Seance(); await s.ouvrir()
    r = await s.dire(t, "يلاه. <eval>aucune</eval>")
    ex = [m for m in r["out"] if m.get("type") == "ouvrir_exercice"]
    exam = examen_envoye(r)
    if exam:
        return f"examen au lieu d'un exercice: {exam[0].get('exam_id')}"
    if not ex:
        return f"rien d'ouvert: {r['types']}"
    e = ex[-1].get("exercice") or {}
    ident = str(e.get("id") or ex[-1].get("id") or "")
    if not re.search(rf"({pref})", ident):
        return f"mauvaise matière: {ident}"
    return f"ok {ident}"
for t, p in D:
    res = jouer(un(t, p))
    print(("✓ " if res.startswith("ok") else "✗ ") + t + "  →  " + res)
