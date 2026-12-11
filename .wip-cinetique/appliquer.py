"""python3 appliquer.py <N | tous> <sortie.json> : cours du dépôt (version d'origine) + correctif(s) → deck d'essai, avec contrôles."""
import sys, json, glob, os, re, copy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from outils_deck import *
n, sortie = sys.argv[1], sys.argv[2]
nums = sorted(int(re.search(r'patch_(\d+)\.py', f).group(1)) for f in glob.glob(os.path.join(ICI, 'patch_*.py'))) if n == 'tous' else [int(n)]
avant = origine(); deck = copy.deepcopy(avant)
A = {s['id']: s for s in diapos(avant)}
nouvelles = appliquer(deck, nums)
changes = []
for s in diapos(deck):
    o = A.get(s['id'])
    if o is None: s.pop('audio', None); continue
    if mixed(s) != mixed(o):
        s.pop('audio', None); changes.append(s['id'])
    for k in ('competence_ids', 'question', 'exercises'):
        if s.get(k) != o.get(k): print(f'!! {s["id"]} : « {k} » a changé (interdit sauf accord)')
    if (s.get('concentration') or {}).get('reponses') != (o.get('concentration') or {}).get('reponses'): print(f'!! {s["id"]} : concentration.reponses a changé')
manquantes = set(A) - {s['id'] for s in diapos(deck)}
if manquantes: print('!! diapositives disparues :', manquantes)
for i in ('ci_h2_lecture', 'ci_n5_trois', 'ci_r1_litres'):
    if i in changes: print(f'!! {i} : texte dit changé (interdit)')
json.dump(deck, open(sortie, 'w', encoding='utf-8'), ensure_ascii=False, indent=2); open(sortie, 'a').write('\n')
touchees = [s for s in diapos(deck) if s['id'] not in A or s != A[s['id']]]
print(f'{len(touchees)} diapositives touchées ; texte dit changé : {changes} ; nouvelles : {[x[0] for x in nouvelles]}')
for s in touchees:
    for d in controle(s): print(f'  [{s["id"]}] {d}')
blocs = [i for se in deck['seances'] for b in se['blocs'] for i in b['slide_ids']]
ids = [s['id'] for s in diapos(deck)]
if blocs != ids: print('!! les blocs des séances ne suivent plus l’ordre des diapositives :', [i for i in ids if i not in blocs], [i for i in blocs if i not in ids])
print('écrit :', sortie)
