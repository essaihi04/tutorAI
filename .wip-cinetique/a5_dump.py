import json,sys
sys.path.insert(0,'/tmp/claude-0/s/590461873582/scratchpad')
from outils_deck import *
d=json.load(open(sys.argv[1])) if sys.argv[1].endswith('.json') else origine()
S={s['id']:s for s in diapos(d)}
def strip(o):
    if isinstance(o,dict):
        return {k:strip(v) for k,v in o.items() if k not in ('audio','reponses','retours','feedback','exercices_fin_de_cours','reponses_fin_de_cours','enonce_dit') }
    if isinstance(o,list): return [strip(x) for x in o]
    return o
for m in sys.argv[2:]:
    s=strip(S[m])
    print('='*30,m)
    print(json.dumps(s,ensure_ascii=False,indent=1))
