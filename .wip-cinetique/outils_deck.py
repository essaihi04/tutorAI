import json, re, subprocess, importlib.util, glob, os, copy
RACINE = '/home/user/tutorAI'
CHEMIN = 'backend/data/courses/phys_ch10_cinetique.json'
ICI = os.path.dirname(os.path.abspath(__file__))
LIMITE = 900

def origine(chemin=CHEMIN):
    return json.loads(subprocess.run(['git', '-C', RACINE, 'show', 'ORIG_COURS:' + chemin], capture_output=True, text=True, check=True).stdout)

def diapos(deck):
    return [s for a in deck['activities'] for s in a['slides']]

def appliquer(deck, numeros):
    S = {s['id']: s for s in diapos(deck)}
    nouvelles = []
    def _inserer(ref, d, apres):
        assert d['id'] not in S, 'id déjà pris : ' + d['id']
        assert d['id'].startswith('ci_'), d['id']
        for a in deck['activities']:
            ids = [s['id'] for s in a['slides']]
            if ref in ids:
                a['slides'].insert(ids.index(ref) + (1 if apres else 0), d); break
        else: raise KeyError(ref)
        for se in deck.get('seances', []):
            for b in se.get('blocs', []):
                if ref in b.get('slide_ids', []):
                    b['slide_ids'].insert(b['slide_ids'].index(ref) + (1 if apres else 0), d['id'])
        for c in deck.get('competences', []):
            if c['id'] in d.get('competence_ids', []) and d['id'] not in c.get('slide_ids', []):
                l = c.setdefault('slide_ids', [])
                l.insert(l.index(ref) + (1 if apres else 0), d['id']) if ref in l else l.append(d['id'])
        S[d['id']] = d; nouvelles.append((d['id'], ref, apres))
    for n in numeros:
        f = os.path.join(ICI, f'patch_{n}.py')
        spec = importlib.util.spec_from_file_location(f'patch_{n}', f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
        m.apply(deck, S, lambda ref, d: _inserer(ref, d, False), lambda ref, d: _inserer(ref, d, True))
    return nouvelles

def mixed(s): return ((s.get('speech_text') or {}).get('mixed') or '')

SYMB = re.compile(r'[0-9₀-₉⁰-⁹=+×÷/<>≤≥→⇌%°·\[\]_^{}#*]|[ً-ْ]')
def controle(s):
    """Défauts d'une diapositive : texte dit et mots du pointage."""
    d, t = [], mixed(s)
    if len(t) > LIMITE: d.append(f'texte dit trop long : {len(t)} caractères (limite {LIMITE})')
    m = SYMB.findall(t)
    if m: d.append('chiffres/symboles/tashkil dans le texte dit : ' + ' '.join(sorted(set(m))))
    # mot français collé à des lettres arabes dans le même mot (hors articles collés ف/ل/ب/و/ال + mot français, style du corpus)
    c = s.get('concentration') or {}
    pos = -1
    for p in c.get('pointage') or []:
        mot = p.get('mot')
        if mot is None: continue
        i = t.find(mot)
        if i < 0: d.append(f'pointage : mot introuvable « {mot} »')
        elif i < pos: d.append(f'pointage : mot hors de l’ordre de la parole « {mot} »')
        else: pos = i
    for p in c.get('centre') or []:
        if p.get('mot') and p['mot'] not in t: d.append(f'centre : mot introuvable « {p["mot"]} »')
    o = c.get('observation')
    if o and o.get('apres_mot') and o['apres_mot'] not in t: d.append('observation.apres_mot introuvable')
    q = s.get('question') or {}
    for cle in ('demonstration',):
        dm = q.get(cle)
        if dm:
            for l in dm.get('lignes', []):
                if l.get('mot') and l['mot'] not in dm.get('parole', ''): d.append(f'démonstration : mot introuvable « {l["mot"]} »')
    return d
