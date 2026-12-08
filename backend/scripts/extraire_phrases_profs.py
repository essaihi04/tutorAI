"""Extrait les 100 phrases modèles des rapports du skill parler-comme-nos-profs vers backend/data/phrases_profs.json."""
import json, re, sys, unicodedata
from pathlib import Path
RACINE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RACINE / "backend"))
from app.services.une_langue import une_langue, _UNITES

R = str(RACINE / ".agents/skills/parler-comme-nos-profs/references/rapports") + "/"
FICHIERS = {"svt": "style_svt.md", "physique": "style_physique.md", "chimie": "style_chimie.md", "maths": "style_maths.md"}
PLURIEL = {"قارنو", "كتبو", "ليكم", "عليكم", "الشباب", "أخوتي", "الدراري"}

def geste(etiquette):
    e = "".join(c for c in unicodedata.normalize("NFD", etiquette.lower()) if unicodedata.category(c) != "Mn")
    for cle, mots in [("piege", ("piege", "mise en garde")), ("correction", ("correction",)),
                      ("encouragement", ("encourag", "validation")), ("verification", ("verification",)),
                      ("question", ("question",)), ("lecture", ("lecture",)), ("definition", ("definition",)),
                      ("annonce", ("annonce", "fil rouge", "scene")), ("methode", ("methode", "simplification")),
                      ("analogie", ("analogie",)), ("examen", ("remarque d'examen",)),
                      ("bilan", ("bilan", "fermeture", "equivalence", "sens d'evolution", "q r", "predominance"))]:
        if any(m in e for m in mots):
            return cle
    return "explication"

out, ecartees = {}, []
for mat, f in FICHIERS.items():
    texte = open(R + f, encoding="utf-8").read()
    bloc = re.split(r"^## \d+\. (?:Vingt-cinq|25)[^\n]*\n", texte, flags=re.M)[1]
    bloc = re.split(r"^(?:---|## )", bloc, flags=re.M)[0]
    phrases = []
    for m in re.finditer(r"^\d+\. \*\*\[([^\]]+)\]\*\* (.+)$", bloc, re.M):
        etiquette, t = m.group(1), m.group(2).strip().strip("«»").strip()
        mots = set(re.findall(r"[\w']+", t))
        raison = ("se répond à soi-même" if "propre" in etiquette.lower()
                  else "pluriel de classe" if mots & PLURIEL
                  else "mélange de langues ou nombre en darija" if (une_langue(t, ecrit=True) != t
                                                                    or (mots & set(_UNITES)) - {"واحد"})
                  else "")
        if raison:
            ecartees.append((mat, t, raison))
            continue
        phrases.append({"geste": geste(etiquette), "texte": t})
    out[mat] = phrases
json.dump({"_source": "skill parler-comme-nos-profs, rapports/style_*.md § « Vingt-cinq phrases modèles » "
           "(369 vidéos de profs, 07/12/2026). Régénérer : scripts/extraire_phrases_profs.py",
           **out}, open(RACINE / "backend/data/phrases_profs.json", "w", encoding="utf-8"),
          ensure_ascii=False, indent=1)
for k, v in out.items():
    print(k, len(v), sorted({p["geste"] for p in v}))
for e in ecartees:
    print("ÉCARTÉE", e)
