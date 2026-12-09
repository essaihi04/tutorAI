"""Une seule langue par groupe de mots, dans ce que la voix dit (07/12/2026).

Règle de l'utilisateur, prise de nos profs (skill parler-comme-nos-profs) ; le 08/12/2026, mesurée sur les 51 704
extraits des profs, il a choisi « comme les profs » : l'ordre (« la partie اللولة »), « كامل », « آخر », la taille
(« mitochondries كبار »), « جديد / قديم », « زايد », « مهم », « ساهل / صعيب » restent en darija comme ils les disent ;
les adjectifs scientifiques (100 % en français chez eux), les couleurs (90 %), « différent » (97 %), « fille / mère »
passent en français :
- un nom et son adjectif se disent dans la MÊME langue : « la deuxième question » ou « السؤال الثاني », jamais
  « la question الثانية » ; « la cellule fille », jamais « la cellule البنت » ni « الخلية fille » ;
- un nombre se dit en entier en français : « deux mille dix-sept », jamais « ألفين و dix-sept » ni « ألفين وسبعطاش ».

La consigne le demande au modèle ; il l'oublie parfois. Ici, la copie destinée à la voix est corrigée avant la
synthèse (speech_normalizer.normalize_for_speech) : le français l'emporte, comme pour les termes de l'examen.
"""
from __future__ import annotations

import re

from num2words import num2words

_L = "ء-غف-ي"          # lettres arabes (sans « ، » ni « ؟ »)

# ── Les nombres ─────────────────────────────────────────────────────────────

_UNITES = {
    "واحد": 1, "جوج": 2, "زوج": 2, "اثنين": 2, "تلاتة": 3, "ثلاثة": 3, "تلاثة": 3, "ربعة": 4, "أربعة": 4,
    "اربعة": 4, "أربع": 4, "اربع": 4, "ثلاث": 3, "خمسة": 5, "ستة": 6, "سبعة": 7, "تمنية": 8, "ثمانية": 8, "تمانية": 8, "تسعة": 9, "تسعود": 9,
    "عشرة": 10, "حداش": 11, "طناش": 12, "تلطاش": 13, "تلتاش": 13, "ربعطاش": 14, "ربعتاش": 14, "خمسطاش": 15,
    "خمستاش": 15, "سطاش": 16, "ستاش": 16, "سبعطاش": 17, "سبعتاش": 17, "تمنطاش": 18, "تمنتاش": 18,
    "تسعطاش": 19, "تسعتاش": 19,
    # (08/12/2026) les dizaines composées de l'arabe écrit : « خمسة عشر نقطة » sortait en « cinq عشر نقطة »
    "أحد عشر": 11, "احد عشر": 11, "اثنا عشر": 12, "ثلاثة عشر": 13, "أربعة عشر": 14, "اربعة عشر": 14, "خمسة عشر": 15,
    "ستة عشر": 16, "سبعة عشر": 17, "ثمانية عشر": 18, "تسعة عشر": 19,
    "عشرين": 20, "تلاتين": 30, "ثلاثين": 30, "ربعين": 40, "أربعين": 40, "اربعين": 40, "خمسين": 50, "ستين": 60,
    "سبعين": 70, "تمانين": 80, "ثمانين": 80, "تسعين": 90,
    "مية": 100, "مائة": 100, "ميا": 100, "ميتين": 200, "تلتمية": 300, "ثلاثمية": 300, "ربعمية": 400,
    "خمسمية": 500, "ستمية": 600, "سبعمية": 700, "تمنمية": 800, "ثمانمية": 800, "تسعمية": 900,
    "ألفين": 2000, "الفين": 2000,
}
_MILLE = {"ألف", "الف", "آلاف", "الاف"}
_MOT_NOMBRE = "|".join(sorted([*map(re.escape, _UNITES), *map(re.escape, _MILLE)], key=len, reverse=True))
_JETON = rf"(?:\d+|(?:{_MOT_NOMBRE}))"
# une suite de nombres liés par « و » (collé ou non) : « ألفين و 17 », « ألفين وسبعطاش », « واحد و عشرين »
_SUITE = re.compile(rf"(?<![{_L}\w])(?:{_JETON})(?:\s*(?:و\s*)?(?:{_JETON}))*(?![{_L}\w])")


def _valeur(jetons: list[str]) -> int | None:
    total, courant = 0, 0
    for j in jetons:
        if j.isdigit():
            courant += int(j)
        elif j in _MILLE:
            total += (courant or 1) * 1000
            courant = 0
        elif j in ("ألفين", "الفين"):
            total += 2000
        elif j in _UNITES:
            courant += _UNITES[j]
        else:
            return None
    return total + courant


def nombres_en_francais(texte: str, ecrit: bool = False) -> str:
    """Un nombre écrit à moitié en darija (« ألفين و 17 ») ou en darija (« ألفين وسبعطاش ») se dit en français.
    « واحد » seul reste : c'est aussi l'article (« واحد السؤال »). Les chiffres seuls sont laissés à la suite."""
    def remplacer(m: re.Match[str]) -> str:
        brut = m.group(0)
        if re.match(r"\s*(?:في|ب|ف)\s*ال?م(?:ائ|ي)", m.string[m.end():]):
            return brut                 # « خمسين في المائة » : le pourcentage est dit plus loin, en entier
        jetons = re.findall(_JETON, brut)
        arabes = [j for j in jetons if not j.isdigit()]
        if not arabes or (len(jetons) == 1 and jetons[0] == "واحد"):
            return brut
        if len(jetons) > 1 and not re.fullmatch(rf"{_JETON}(?:\s*و\s*{_JETON})*|{_JETON}\s+(?:ألف|الف|آلاف|الاف)",
                                                 brut.strip()):
            # deux nombres côte à côte sans « و » (« جوج 3 ») : on les dit chacun
            return " ".join(nombres_en_francais(j, ecrit) for j in brut.split())
        if ecrit and len(jetons) == 1:
            return brut                 # à l'écrit, « جوج طرق » reste : un comptage tout en darija est permis
        v = _valeur(jetons)
        if v is None:
            return brut
        return str(v) if ecrit else num2words(v, lang="fr")
    return _SUITE.sub(remplacer, texte)


# ── Le nom et son adjectif ──────────────────────────────────────────────────

#: adjectif arabe (masculin, sans article) → (masculin, féminin, placé AVANT le nom en français)
_ADJ = {
    "أول": ("premier", "première", True), "اول": ("premier", "première", True), "لول": ("premier", "première", True),
    "ثاني": ("deuxième", "deuxième", True), "تاني": ("deuxième", "deuxième", True),
    "ثالث": ("troisième", "troisième", True), "تالت": ("troisième", "troisième", True),
    "رابع": ("quatrième", "quatrième", True), "خامس": ("cinquième", "cinquième", True),
    "أخير": ("dernier", "dernière", True), "اخير": ("dernier", "dernière", True), "لاخر": ("dernier", "dernière", True),
    "جديد": ("nouveau", "nouvelle", True), "كبير": ("grand", "grande", True), "صغير": ("petit", "petite", True),
    "بنت": ("fille", "fille", False), "أم": ("mère", "mère", False), "ام": ("mère", "mère", False),
    "عادي": ("normal", "normale", False), "استدراكي": ("de rattrapage", "de rattrapage", False),
    "كيميائي": ("chimique", "chimique", False), "فيزيائي": ("physique", "physique", False),
    "ضوئي": ("lumineux", "lumineuse", False), "كهربائي": ("électrique", "électrique", False),
    "مغناطيسي": ("magnétique", "magnétique", False), "وراثي": ("génétique", "génétique", False),
    "خلوي": ("cellulaire", "cellulaire", False), "صحيح": ("correct", "correcte", False),
    "خاطئ": ("faux", "fausse", False), "غالط": ("faux", "fausse", False), "مهم": ("important", "importante", False),
    "ساهل": ("facile", "facile", False), "صعيب": ("difficile", "difficile", False),
    "كامل": ("complet", "complète", False), "ثابت": ("constant", "constante", False),
    "متغير": ("variable", "variable", False), "نهائي": ("final", "finale", False),
    "أساسي": ("fondamental", "fondamentale", False), "اساسي": ("fondamental", "fondamentale", False),
}
_ADJ.update({
    "حمر": ("rouge", "rouge", False), "خضر": ("vert", "verte", False), "زرق": ("bleu", "bleue", False),
    "كحل": ("noir", "noire", False), "بيض": ("blanc", "blanche", False), "صفر": ("jaune", "jaune", False),
    "مختلف": ("différent", "différente", False),
})
#: (08/12/2026, l'utilisateur : « comme les profs ») ces adjectifs restent en darija après un nom français
_COMME_LES_PROFS = {"أول", "اول", "لول", "ثاني", "تاني", "ثالث", "تالت", "رابع", "خامس", "أخير", "اخير", "لاخر",
                    "جديد", "كبير", "صغير", "كامل", "مهم", "ساهل", "صعيب"}
_FEMININ_SPECIAL = {"حمرا": "حمر", "حمراء": "حمر", "خضرا": "خضر", "خضراء": "خضر", "زرقا": "زرق", "زرقاء": "زرق",
                    "كحلة": "كحل", "بيضا": "بيض", "بيضاء": "بيض", "صفرا": "صفر", "صفراء": "صفر",
                    "أولى": "أول", "اولى": "أول", "لولة": "لول", "لولى": "لول", "لخرة": "لاخر", "لاخرة": "لاخر"}


def _lire_adjectif(mot: str) -> tuple[str, str, bool, bool] | None:
    """(masc, fém, avant, féminin_en_arabe) pour une forme arabe, article compris."""
    for art in ("ال", ""):
        if art and not mot.startswith(art):
            continue
        reste = mot[len(art):]
        if reste in _FEMININ_SPECIAL:
            if _FEMININ_SPECIAL[reste] in _COMME_LES_PROFS:
                return None
            m, f, avant = _ADJ[_FEMININ_SPECIAL[reste]]
            return m, f, avant, True
        fem = reste.endswith("ة")
        tige = reste[:-1] if fem else reste
        for forme in (tige, tige[:-1] if tige.endswith("ي") and tige[:-1] in _ADJ else None):
            if forme and forme in _COMME_LES_PROFS:
                return None
            if forme and forme in _ADJ:
                m, f, avant = _ADJ[forme]
                return m, f, avant, fem
        if reste.endswith(("ين", "ات")) and reste[:-2] in _ADJ and reste[:-2] not in _COMME_LES_PROFS:          # pluriel arabe
            m, f, avant = _ADJ[reste[:-2]]
            return m, f, avant, reste.endswith("ات")
    return None


def _pluriel(adj: str) -> str:
    if adj.endswith(("s", "x")) or " " in adj:
        return adj
    if adj.endswith("eau"):
        return adj + "x"
    if adj.endswith("al") and adj not in ("final",):
        return adj[:-2] + "aux"
    return adj + "s"


_VOYELLE = re.compile(r"^[aeiouyhâàéèêëîïôûAEIOUYHÉ]")
_ART = r"(?P<art>\b(?:la|le|les|l['’]|une|un|des|cette|ce|cet|ces))"
_NOM_ADJ = re.compile(rf"{_ART}\s*(?P<nom>[A-Za-zÀ-ÖØ-öø-ÿ-]{{2,}})\s+(?P<adj>[{_L}]+)(?![{_L}])", re.I)


def _accorder(art: str, nom: str, adj_ar: str) -> str | None:
    lu = _lire_adjectif(adj_ar)
    if not lu:
        return None
    masc, fem, avant, fem_ar = lu
    if avant and not adj_ar.startswith(("ال", "ل")):
        # sans article, c'est un attribut : « l'énergie كبيرة » = « l'énergie est grande », pas « la grande énergie »
        return None
    a = art.lower().replace("’", "'")
    feminin = a in ("la", "une", "cette") or (a in ("l'", "les", "des", "ces") and fem_ar)
    pluriel = a in ("les", "des", "ces")
    adj = fem if feminin else masc
    if pluriel:
        adj = _pluriel(adj)
    if not avant:
        return f"{art}{'' if art.endswith(('’', chr(39))) else ' '}{nom} {adj}"
    # adjectif devant le nom : « l'exercice الأول » → « le premier exercice »
    if a == "l'":
        art_fr = "la" if feminin else "le"
    elif a == "cet":
        art_fr = "ce"
    else:
        art_fr = art
    if adj == "nouveau" and _VOYELLE.match(nom):
        adj = "nouvel"
    if art_fr.lower() == "ce" and _VOYELLE.match(adj):
        art_fr = "cet"
    return f"{art_fr} {adj} {nom}"


#: nom arabe courant suivi d'un adjectif français : tout le groupe passe en français
_NOMS = {"الخلية": "la cellule", "الخلايا": "les cellules", "السؤال": "la question", "التمرين": "l'exercice",
         "الجزء": "la partie", "الدورة": "la session", "الامتحان": "l'examen", "المعادلة": "l'équation",
         "الدالة": "la fonction", "الطريقة": "la méthode", "الجواب": "la réponse", "النتيجة": "le résultat",
         "المرحلة": "la phase", "التفاعل": "la réaction", "الموجة": "l'onde"}
_ADJ_FR = sorted({x for m, f, _ in _ADJ.values() for x in (m, f, _pluriel(m), _pluriel(f))}, key=len, reverse=True)
_NOM_AR_ADJ_FR = re.compile(rf"(?<![{_L}])(?P<nom>{'|'.join(map(re.escape, _NOMS))})\s+"
                            rf"(?P<adj>{'|'.join(map(re.escape, _ADJ_FR))})(?![\w-])")


def groupes_d_une_langue(texte: str) -> str:
    """Le nom et son adjectif dans la même langue (le français l'emporte)."""
    def fr_ar(m: re.Match[str]) -> str:
        return _accorder(m.group("art"), m.group("nom"), m.group("adj")) or m.group(0)

    def ar_fr(m: re.Match[str]) -> str:
        art, nom = _NOMS[m.group("nom")].rsplit(" ", 1) if " " in _NOMS[m.group("nom")] else ("", _NOMS[m.group("nom")])
        adj = m.group("adj")
        groupe = _NOMS[m.group("nom")]
        ordinal = any(adj.startswith(x) for x in ("premi", "deuxi", "troisi", "quatri", "cinqui", "derni", "nouv",
                                                  "grand", "petit"))
        if not ordinal:
            return f"{groupe} {adj}"
        if groupe.startswith("l'"):
            nom_fr = groupe[2:]
            art_fr = "la" if adj.endswith(("e", "es")) and not adj.startswith(("deuxi", "troisi", "quatri", "cinqui")) \
                else "le"
            return f"{art_fr} {adj} {nom_fr}"
        art_fr, nom_fr = groupe.split(" ", 1)
        return f"{art_fr} {adj} {nom_fr}"

    texte = _NOM_ADJ.sub(fr_ar, texte)
    return _NOM_AR_ADJ_FR.sub(ar_fr, texte)


# ── Les termes scientifiques français écrits en lettres arabes (09/12/2026, l'utilisateur : « le gène et la
#    transcription doivent être dits en français, et les autres termes scientifiques aussi, toujours ») ─────────────
_CLITIQUES = {"وال": "و ", "فال": "ف ", "بال": "ب ", "كال": "بحال ", "لل": "ل ", "دال": "ديال ", "ال": "",
              "و": "و ", "ف": "ف ", "ب": "ب ", "ل": "ل ", "د": "ديال "}
_AVEC_ARTICLE = ("وال", "فال", "بال", "كال", "لل", "دال", "ال")
_DETERMINANT_AVANT = re.compile(r"(?:(?<![A-Za-zÀ-ÿ])(?:la|le|les|une|un|des|du|de|cette|ce|cet|ces|deux|trois|chaque)\s+|(?<![A-Za-zÀ-ÿ])l['’])$", re.I)
_SANS_ARTICLE = re.compile(r"^(?:la |le |les |l['’])", re.I)
_motif_translitteres = None


def _translitteres():
    global _motif_translitteres
    if _motif_translitteres is None:
        from app.data.termes_translitteres import TERMES_ARABES, TRANSLITTERATIONS
        mots = "|".join(map(re.escape, sorted({*TRANSLITTERATIONS, *TERMES_ARABES}, key=len, reverse=True)))
        liens = "|".join(sorted(_CLITIQUES, key=len, reverse=True))
        _motif_translitteres = re.compile(rf"(?<![{_L}])(?P<lien>{liens})?(?P<mot>{mots})(?![{_L}])")
    return _motif_translitteres


def termes_scientifiques_en_francais(texte: str) -> str:
    """« فحالة الترانسكريبسيون… l'ADN ديال الجين » → « فحالة la transcription… l'ADN ديال le gène ». Le mot de liaison
    collé reste en darija (« فالجين » → « ف le gène »), comme nos profs le disent."""
    if not texte or not re.search(f"[{_L}]", texte):
        return texte
    from app.data.termes_translitteres import (ARTICLE_OBLIGATOIRE, LONGUEUR_NUE, SANS_ARTICLE, TERMES_ARABES,
                                               TRANSLITTERATIONS)

    def remplacer(m: "re.Match[str]") -> str:
        lien, mot = m.group("lien") or "", m.group("mot")
        article = lien in _AVEC_ARTICLE
        if mot in TRANSLITTERATIONS:
            if not article and len(mot) < LONGUEUR_NUE:
                return m.group(0)                  # « جين », « باز » sans article : pas touché
            fr = TRANSLITTERATIONS[mot]
        else:
            # un mot arabe du programme (audit du 09/12/2026) : « الخلية » → « la cellule », « كل خلية » → « كل cellule »
            if not article and (mot in ARTICLE_OBLIGATOIRE or len(mot) < 4 or lien):
                return m.group(0)                  # « بسرعة » (vite), « وحدة », « لحظة » collés : le sens courant
            fr = TERMES_ARABES[mot]
            if not article or mot in SANS_ARTICLE:
                fr = _SANS_ARTICLE.sub("", fr)     # sans « ال » : le terme nu
        if _DETERMINANT_AVANT.search(m.string[:m.start()]) or (
                not lien.strip("ال") and re.search(r"[A-Za-zÀ-ÿ]{2,}\s+$", m.string[:m.start()])):
            # « une پوليميراز » → « une polymérase » ; « ions الصوديوم » → « ions sodium »
            fr = _SANS_ARTICLE.sub("", fr)
        return _CLITIQUES.get(lien, "") + fr
    return _translitteres().sub(remplacer, texte)


#: (09/12/2026, l'utilisateur : « au lieu de ما بأس, c'est mieux de dire واخا نكملو ; toujours les mots simples,
#: couramment utilisés en darija ») Les tournures d'arabe classique que le modèle glisse, et le mot simple à la place.
_MOTS_SIMPLES = [
    (re.compile(rf"(?<![{_L}])(?:لا\s*[،,]\s*)?(?:ما\s?ب[أا]س|لا\s?ب[أا]س|ما\s?عليك(?:ش)?)(?![{_L}])"), "واخا"),
    (re.compile(rf"(?<![{_L}])لا\s?تقلق(?![{_L}])"), "ما تخافش"),
    (re.compile(rf"(?<![{_L}])يمكنك(?![{_L}])"), "تقدر"),
    (re.compile(rf"(?<![{_L}])ولهذا(?![{_L}])"), "داكشي علاش"),
]


def mots_simples(texte: str) -> str:
    for motif, simple in _MOTS_SIMPLES:
        texte = motif.sub(simple, texte)
    return texte


def une_langue(texte: str, ecrit: bool = False) -> str:
    """La voix (`ecrit=False`) : les nombres en mots français. L'écrit du chat (`ecrit=True`) : en chiffres
    (« ألفين و 17 » → « 2017 »), comme un prof l'écrit au tableau."""
    if not texte or not re.search(f"[{_L}]", texte):
        return texte
    return groupes_d_une_langue(nombres_en_francais(termes_scientifiques_en_francais(mots_simples(texte)), ecrit))
