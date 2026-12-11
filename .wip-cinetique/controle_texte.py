"""python3 controle_texte.py <deck.json> <id> [<id>…] : longueur, chiffres, symboles, mots du pointage introuvables."""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from outils_deck import *
deck = json.load(open(sys.argv[1], encoding='utf-8'))
S = {s['id']: s for s in diapos(deck)}
for i in sys.argv[2:] or list(S):
    s = S[i]; d = controle(s)
    print(f'{i} : {len(mixed(s))} caractères', '— OK' if not d else '')
    for x in d: print('   ', x)
