"""python3 -X utf8 mots.py <deck.json> <id> [<id>…] : mots rares (vus < 3 fois par la voix) des textes dits de ces diapositives.
(même contrôle que scripts/voix/verifier_mots.py, mais sur un deck d'essai)"""
import json, os, re, sys
R = '/home/user/tutorAI'
sys.path[:0] = [R + '/scripts/voix', R + '/backend/kaggle_tts']
from texte_parle import parle
src = open(R + '/scripts/voix/verifier_mots.py', encoding='utf-8').read()
F = json.load(open(R + '/backend/data/voix/frequences_corpus_v4.json', encoding='utf-8'))['mots']
ns = {}
exec(re.search(r'^MOT = .*?(?=^deck, ids)', src, re.S | re.M).group(0), {'re': re, 'F': F}, ns)
MOT, PREFIXES = ns['MOT'], ns['PREFIXES']
def frequence(w):
    if re.match(r"[ء-ي]", w):
        vus = [F.get(w, 0)]
        for p in PREFIXES:
            if w.startswith(p) and len(w) - len(p) >= 2: vus.append(F.get(w[len(p):], 0))
        return max(vus), 'darija'
    w = re.sub(r"^(l|d|qu|n|s|j|c)'", '', w).strip("'-")
    return F.get(w, 0), 'français'
deck = json.load(open(sys.argv[1], encoding='utf-8'))
S = {s['id']: s for a in deck['activities'] for s in a['slides']}
for i in sys.argv[2:]:
    t = parle(S[i]['speech_text']['mixed']).lower().replace('’', "'")
    rares = [f'{w} ({l}, {n})' for w in sorted(set(MOT.findall(t))) if len(w) >= 3 for n, l in [frequence(w)] if n < 3]
    print(i, ':', ', '.join(rares) or 'aucun mot rare')
