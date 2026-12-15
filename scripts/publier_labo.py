"""Publie le labo virtuel 3D (Desktop/labo-2bac) sur le site : https://moalim.online/labo/

Les manips sont écrites et testées dans le dossier de travail `labo-2bac` (voir la skill
labo-virtuel-2bac). Ce script les copie dans `frontend/public/labo/`, que Vite recopie dans le
build et que nginx sert tel quel :

- `index.html` (préparation de NaOH) devient `solution-naoh.html` ; `/labo/` est une page
  d'accueil générée ici, qui liste les manips par matière ;
- le menu « 📚 Manips… » de chaque page pointait vers les liens claude.ai : il pointe désormais
  vers les pages du site et s'ouvre dans le même onglet, avec un retour au sommaire ;
- chaque page reçoit le squelette que claude.ai ajoutait (doctype, charset UTF-8, viewport) ;
- three.js r128 et OrbitControls sont chargés depuis le site (`labo/vendor/`) au lieu des CDN ;
- seules les pages HTML partent (les .py, .js de queue et .md restent dans le dossier de travail :
  les queues sont déjà assemblées dans les pages).

Usage :  python -I scripts/publier_labo.py [chemin du dossier labo-2bac]
Puis commit, push et déploiement habituels (deploy/deploy-ubuntu.sh sur le VPS).
"""
from __future__ import annotations

import hashlib
import html
import io
import json
import re
import shutil
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[1]
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / "Desktop" / "labo-2bac"
CIBLE = RACINE / "frontend" / "public" / "labo"

# Fichier source → fichier publié. Les deux dernières sont des versions antérieures, sans menu.
PAGES = {
    "index.html": "solution-naoh.html",
    "chimie-dosage-acide-base.html": "chimie-dosage-acide-base.html",
    "chimie-linalyle.html": "chimie-linalyle.html",
    "svt-oignon.html": "svt-oignon.html",
    "svt-osmose.html": "svt-osmose.html",
    "svt-exao-levures.html": "svt-exao-levures.html",
    "svt-sol-retention.html": "svt-sol-retention.html",
    "svt-sol-ph.html": "svt-sol-ph.html",
    "svt-sol-calcaire.html": "svt-sol-calcaire.html",
    "svt-sol-cah.html": "svt-sol-cah.html",
    "svt-sol-cations.html": "svt-sol-cations.html",
    "svt-sol-eau.html": "svt-sol-eau.html",
    "svt-sol-lombrics.html": "svt-sol-lombrics.html",
    "chimie-cinetique.html": "chimie-cinetique.html",
    "physique-ultrasons.html": "physique-ultrasons.html",
    "physique-rc.html": "physique-rc.html",
    "physique-diffraction.html": "physique-diffraction.html",
    "physique-rl.html": "physique-rl.html",
    "physique-rlc.html": "physique-rlc.html",
    "chimie-equilibre.html": "chimie-equilibre.html",
    "svt-myogramme.html": "svt-myogramme.html",
    "svt-mitose.html": "svt-mitose.html",
    "svt-electrophorese.html": "svt-electrophorese.html",
    "svt-meiose.html": "svt-meiose.html",
    "svt-croisements.html": "svt-croisements.html",
    "physique-5-stations.html": "physique-5-stations.html",
    "labo-3-manips.html": "labo-3-manips.html",
}
ANCIENNES = {
    "physique-5-stations.html": ("Physique · 2ᵉ Bac PC BIOF", "Cinq stations de physique (première version)"),
    "labo-3-manips.html": ("Physique-Chimie · 2ᵉ Bac PC BIOF", "Trois manips de chimie (première version)"),
}
# Pages retirées (manips découpées ou retirées du programme) : leur adresse renvoie au sommaire au lieu de tomber sur l'application.
RETIREES = ["svt-sol-chimie.html", "chimie-savon.html"]  # savon : retiré du 2ᵉ Bac (demande de l'enseignant, nov. 2026), remplacé par l'acétate de linalyle (tronc commun)

_LIGNE_LAB = re.compile(r'\{\s*g:\s*"([^"]*)",\s*t:\s*"([^"]*)",\s*n:\s*"([^"]*)",\s*u:\s*"([^"]*)"\s*\}')
# Seules les manips du 2ᵉ Bac PC BIOF sont proposées (demande de l'enseignant, déc. 2026) : celles du tronc commun et de
# 1ʳᵉ Bac restent publiées à leur adresse mais disparaissent du menu des manips, du sommaire et de la partie Labo du site.
VISIBLE = "2ᵉ Bac"
_LIGNE_LAB_ENTIERE = re.compile(r'^[ \t]*\{\s*g:\s*"([^"]*)",\s*t:\s*"[^"]*",\s*n:\s*"[^"]*",\s*u:\s*"[^"]*"\s*\},?[ \t]*\n', re.M)
_OUVERTURE = re.compile(
    r'const w = window\.open\(l\.u, "_blank", "noopener"\); if \(!w\) \{ try \{ window\.top\.location\.href = l\.u; \} '
    r'catch \(e\) \{ location\.href = l\.u; \} \}'
)


def squelette(page: str) -> str:
    """Les manips sont des fragments d'artefact : claude.ai les enveloppait d'un doctype et d'un charset.

    Servies telles quelles, le navigateur lit l'UTF-8 comme du Latin-1 (« PrÃ©parer ») et passe en
    mode quirks. On ajoute donc le même squelette en tête ; head et body restent implicites.
    """
    if page.lstrip().lower().startswith("<!doctype"):
        return page
    return ('<!doctype html>\n<html lang="fr"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1">\n' + page)


#: three.js r128 et OrbitControls, servis par le site (frontend/public/labo/vendor, cache d'un an dans nginx :
#: la version est dans le nom du fichier). Évite deux connexions vers deux CDN au premier chargement.
_CDN_LOCAL = {
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>':
        '<script src="vendor/three-r128.min.js"></script>',
    '<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js"></script>':
        '<script src="vendor/OrbitControls-r128.js"></script>',
}
_SECOURS_UNPKG = re.compile(r'<script>if \(window\.THREE && !THREE\.OrbitControls\) document\.write\([^\n]*?</script>\n?')


def bibliotheques_locales(page: str, nom: str) -> str:
    # Une page sans 3D (physique-5-stations) n'en charge aucun ; une page 3D doit charger les deux.
    trouves = [page.count(cdn) for cdn in _CDN_LOCAL]
    if trouves not in ([0, 0], [1, 1]):
        sys.exit(f"{nom} : scripts three.js inattendus {trouves}")
    for cdn, local in _CDN_LOCAL.items():
        page = page.replace(cdn, local)
    return _SECOURS_UNPKG.sub("", page)


#: Voix « Bodi » et tuteur 3D de la démonstration (déc. 2026) : le kit `labo-voix-tuteur.js` et le fichier de voix de la
#: manip (`voix/<page publiée sans .html>.json`) sont ajoutés à chaque page qui a une démonstration, avec deux crochets :
#: début de chaque étape de runDemo (la voix annonce le geste, la démo attend la fin de la phrase précédente) et caméra
#: exposée (le kit décale la vue de la paillasse pour que le panneau du tuteur ne la masque jamais).
_BOUCLE_DEMO = "for (let i = 0; i < DEMO.length && ST.demo; i++) {"
#: (11/12/2026) synchronisation parole / geste : le geste de l'étape attend le début de la phrase qui le décrit (LabVoix.geste)
_GESTE = "await s.run();"
_CAMERA = "const cam = new THREE.PerspectiveCamera(40, 1.6, 0.02, 40);"
_GLTF = '<script src="vendor/GLTFLoader-r128.js"></script>'
#: Le professeur pilote l'expérience avec les fonctions de l'élève (menu de chaque objet, démo, remise à zéro).
_MENU = "function openMenu(name, x, y) {"
_CTL = ('window.__labCtl = { DEMO: () => DEMO, NAMES: () => (typeof NAMES !== "undefined" ? NAMES : {}), '
        'INFO: () => (typeof INFO !== "undefined" ? INFO : {}), hold: (it, on) => (on ? (it.start || startPour)() : (it.stop || stopPour)()), '
        'focusTool: (n) => focusTool(n), openMenu: (n, x, y) => openMenu(n, x, y), closeMenu: () => closeMenu(), '
        'runDemo: () => runDemo(), stopDemo: () => stopDemo(), reset: () => resetState(), evaluate: () => evaluate() };\n')


def voix_et_tuteur(page: str, publie: str) -> str:
    if "const DEMO = [" not in page:
        return page
    fichier = SOURCE / "voix" / (Path(publie).stem + ".json")
    if not fichier.is_file():
        sys.exit(f"{publie} : démonstration sans fichier de voix ({fichier.name})")
    voix = json.loads(io.open(fichier, encoding="utf-8").read())
    # phrases communes à toutes les manips (essai raté, fin de la manip, bilan de l'évaluation)
    commun = SOURCE / "voix" / "_commun.json"
    if commun.is_file():
        voix["phrases"] = voix.get("phrases", []) + json.loads(io.open(commun, encoding="utf-8").read()).get("phrases", [])
    # Un MP3 ne sert que s'il a été généré pour le texte actuel (empreinte posée par voix/poser_audio.py).
    for ph in voix.get("phrases", []):
        mp3 = ph.pop("mp3", None)
        if mp3 and ph.pop("mp3_texte", None) == empreinte(ph["texte"]) and (SOURCE / mp3).is_file():
            ph["mp3"] = mp3
        ph.pop("mp3_texte", None)
    for avant, apres in (
        (_BOUCLE_DEMO, _BOUCLE_DEMO + " await (window.LabVoix ? LabVoix.avant(i, DEMO[i] && DEMO[i].k) : 0); if (!ST.demo) break;"),
        (_CAMERA, _CAMERA + " window.__labCam = cam;"),
        (_GESTE, "await (window.LabVoix ? LabVoix.geste(i) : 0); if (!ST.demo) break; " + _GESTE),
        ("window.__lab = { /*lab-test*/", "window.__labToast = (a, b) => toast(a, b); window.__lab = { /*lab-test*/"),
        (_MENU, _CTL + _MENU),
        ('<script src="vendor/OrbitControls-r128.js"></script>', '<script src="vendor/OrbitControls-r128.js"></script>\n' + _GLTF),
    ):
        if avant == _MENU and page.count(avant) == 0:              # variante avec un paramètre de plus (ex. physique-rlc : again)
            m = re.findall(r"function openMenu\(name, x, y[^)]*\) \{", page)
            if len(m) == 1:
                avant, apres = m[0], _CTL + m[0]
        if page.count(avant) != 1:
            sys.exit(f"{publie} : crochet de la voix introuvable ou multiple : {avant[:50]}")
        page = page.replace(avant, apres)
    kit = lire("labo-voix-tuteur.js")
    donnees = json.dumps(voix, ensure_ascii=False).replace("</", "<\\/")
    fiche = SOURCE / "fiches" / (Path(publie).stem + ".json")
    if not fiche.is_file():
        print(f"  ({publie} : pas encore de fiche du tuteur, labo-2bac/fiches/{fiche.name})")
    f_json = json.dumps(json.loads(io.open(fiche, encoding="utf-8").read()), ensure_ascii=False).replace("</", "<\\/") if fiche.is_file() else "null"
    return (page.rstrip("\n") + f"\n<script>window.__VOIX = {donnees}; window.__FICHE = {f_json};</script>\n<script>\n{kit}</script>\n")


def empreinte(texte: str) -> str:
    return hashlib.sha1(texte.strip().encode("utf-8")).hexdigest()[:12]


def copier_audio() -> None:
    """MP3 de la voix Bodi : labo-2bac/audio/<manip>/<id>.mp3 -> labo/audio/<manip>/<id>.mp3."""
    src = SOURCE / "audio"
    if not src.is_dir():
        return
    n = 0
    for f in src.rglob("*.mp3"):
        dest = CIBLE / "audio" / f.relative_to(src)
        dest.parent.mkdir(parents=True, exist_ok=True)
        if not dest.is_file() or dest.read_bytes() != f.read_bytes():
            shutil.copyfile(f, dest)
        n += 1
    print(f"audio de la voix                 -> labo/audio/ ({n} MP3)")


SITE_LABO = "https://moalim.online/labo/"


def entete(page: str, publie: str, nom: str, groupe: str) -> str:
    """Description, adresse de référence et aperçu de partage : ce que lisent Google, Bing et les robots d'IA."""
    if 'rel="canonical"' in page:
        return page
    ech = lambda x: html.escape(x, quote=True)
    niveau = groupe.split("·")[-1].strip()
    desc = f"{nom}. Manipulation en 3D du labo virtuel Moalim ({niveau}) : à faire dans le navigateur, avec démonstration, mesures et bilan."
    url = SITE_LABO + publie
    balises = (f'<meta name="description" content="{ech(desc)}">\n<link rel="canonical" href="{url}">\n'
               f'<meta property="og:title" content="{ech(nom)} — labo virtuel Moalim">\n<meta property="og:description" content="{ech(desc)}">\n'
               f'<meta property="og:url" content="{url}">\n<meta property="og:type" content="website">\n')
    return page.replace("</title>", "</title>\n" + balises.rstrip("\n"), 1)


def titre(page: str) -> str:
    m = re.search(r"<title>([^<]*)</title>", page)
    return m.group(1).strip() if m else ""


def lire(nom: str) -> str:
    return io.open(SOURCE / nom, encoding="utf-8").read()


def main() -> None:
    if not SOURCE.is_dir():
        sys.exit(f"Dossier introuvable : {SOURCE}")
    pages = {nom: lire(nom) for nom in PAGES if (SOURCE / nom).is_file()}
    manquantes = sorted(set(PAGES) - set(pages))
    if manquantes:
        print("absentes, ignorées :", ", ".join(manquantes))

    # Le menu identifie chaque manip par le titre exact de sa page : titre → fichier publié.
    publie_par_titre = {titre(src): PAGES[nom] for nom, src in pages.items() if "<!--labnav-->" in src}
    nav = lire("labs-nav.html")
    labs = _LIGNE_LAB.findall(nav)
    if not labs:
        sys.exit("labs-nav.html : tableau LABS introuvable")

    noms = {publie_par_titre[t]: (g, n) for g, t, n, _u in labs if t in publie_par_titre}
    visibles = [l for l in labs if VISIBLE in l[0]]
    CIBLE.mkdir(parents=True, exist_ok=True)
    for ancien in CIBLE.glob("*.html"):
        ancien.unlink()

    for nom, src in pages.items():
        sortie = src
        if "<!--labnav-->" in sortie:
            # Liens claude.ai → pages du site, et un retour au sommaire en tête de liste.
            for g, t, n, u in labs:
                fichier = publie_par_titre.get(t)
                if not fichier:
                    sys.exit(f"Manip du menu sans page : « {t} »")
                sortie = sortie.replace(f'u: "{u}"', f'u: "{fichier}"')
            sortie = _LIGNE_LAB_ENTIERE.sub(lambda m: m.group(0) if VISIBLE in m.group(1) else "", sortie)
            sortie, remplacements = _OUVERTURE.subn("location.href = l.u;", sortie)
            if remplacements != 1:
                sys.exit(f"{nom} : ouverture du menu non reconnue ({remplacements})")
            sortie = sortie.replace(
                'head.textContent = "📚 Manips…"; head.value = ""; if (cur < 0) head.selected = true; sel.append(head);',
                'head.textContent = "📚 Manips…"; head.value = ""; if (cur < 0) head.selected = true; sel.append(head);'
                ' const home = document.createElement("option"); home.value = "home"; home.textContent = "🏠 Toutes les manips"; sel.append(home);',
                1,
            )
            sortie = sortie.replace(
                "const l = LABS[+sel.value]; if (!l || +sel.value === cur) return;",
                'if (sel.value === "home") { if (window.parent !== window) { try { window.parent.postMessage({ labo: "fermer" }, location.origin); return; } catch (e) {} } location.href = "./"; return; } const l = LABS[+sel.value]; if (!l || +sel.value === cur) return;',
                1,
            )
            if "claude.ai/artifact" in sortie:
                sys.exit(f"{nom} : un lien claude.ai reste dans la page")
        sortie = bibliotheques_locales(sortie, nom)
        sortie = voix_et_tuteur(sortie, PAGES[nom])
        sortie = squelette(sortie)
        g, n = noms.get(PAGES[nom]) or ANCIENNES.get(PAGES[nom], ("", ""))
        if n:
            sortie = entete(sortie, PAGES[nom], n, g)
        io.open(CIBLE / PAGES[nom], "w", encoding="utf-8", newline="\n").write(sortie)
        print(f"{nom:32s} -> labo/{PAGES[nom]}  ({len(sortie) // 1024} Ko)")

    copier_audio()
    groupes: dict[str, list[tuple[str, str]]] = {}
    for g, t, n, _u in visibles:
        groupes.setdefault(g, []).append((n, publie_par_titre[t]))
    io.open(CIBLE / "index.html", "w", encoding="utf-8", newline="\n").write(sommaire(groupes, pages))
    io.open(CIBLE / "manips.json", "w", encoding="utf-8", newline="\n").write(catalogue(visibles, publie_par_titre, pages))
    print("catalogue (partie Labo du site)  -> labo/manips.json")
    print("sommaire                         -> labo/index.html")
    for nom in RETIREES:
        io.open(CIBLE / nom, "w", encoding="utf-8", newline="\n").write(
            '<!doctype html>\n<html lang="fr"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=./">'
            '<title>Labo virtuel 3D</title></head><body><p>Cette manip a été retirée ou découpée : <a href="./">voir toutes les manips</a>.</p></body></html>\n')
        print(f"{nom:32s} -> renvoi vers le sommaire")


def catalogue(labs, publie_par_titre: dict[str, str], pages: dict[str, str]) -> str:
    """Liste des manips pour la partie « Labo » de l'application (frontend/src/pages/LaboHub.tsx) : matière, niveau, lien."""
    source_de = {v: k for k, v in PAGES.items()}
    manips = []
    for g, t, n, _u in labs:
        f = publie_par_titre[t]
        src = pages.get(source_de.get(f, ""), "")
        matiere = "svt" if f.startswith("svt-") else "physique" if f.startswith("physique-") else "chimie"
        niveau = "2bac" if "2ᵉ Bac" in g else "1bac" if "1ʳᵉ Bac" in g else "tc"
        voix = SOURCE / "voix" / (Path(f).stem + ".json")
        audio = 0
        if voix.is_file():
            audio = sum(1 for ph in json.loads(io.open(voix, encoding="utf-8").read()).get("phrases", []) if ph.get("mp3"))
        manips.append({"fichier": f, "titre": n, "groupe": g, "matiere": matiere, "niveau": niveau,
                       "demo": "const DEMO = [" in src, "voix": voix.is_file(), "audio": audio})
    return json.dumps({"manips": manips}, ensure_ascii=False, indent=1) + "\n"


def sommaire(groupes: dict[str, list[tuple[str, str]]], pages: dict[str, str]) -> str:
    cartes = []
    for g, manips in groupes.items():
        items = "".join(
            f'<li><a href="{html.escape(f)}"><span class="nom">{html.escape(n)}</span><span class="go">Ouvrir ›</span></a></li>'
            for n, f in manips
        )
        cartes.append(f"<section><h2>{html.escape(g)}</h2><ul>{items}</ul></section>")
    anciennes = "".join(
        f'<li><a href="{html.escape(PAGES[nom])}"><span class="nom">{html.escape(lib)}</span><span class="go">Ouvrir ›</span></a></li>'
        for nom, (_g, lib) in ANCIENNES.items() if nom in pages
    )
    if anciennes:
        cartes.append(f'<section class="old"><h2>Premières versions</h2><ul>{anciennes}</ul></section>')
    return f"""<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Labo virtuel 3D · 2ᵉ Bac PC BIOF — Moalim</title>
<meta name="description" content="Laboratoire virtuel 3D de physique-chimie et SVT pour le 2ᵉ Bac PC BIOF : manipulations libres, mesures, bilan.">
<link rel="canonical" href="https://moalim.online/labo/">
<meta property="og:title" content="Labo virtuel 3D — 2ᵉ Bac PC BIOF, Moalim">
<meta property="og:url" content="https://moalim.online/labo/">
<meta property="og:image" content="https://moalim.online/media/avatar/moalim-professeur.png">
<link rel="icon" href="/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&display=swap" rel="stylesheet">
<style>
:root{{--bg:#0b111a;--card:#121a27;--line:#24324a;--fg:#e8eef7;--mut:#9fb0c8;--accent:#ffc54d}}
*{{box-sizing:border-box}}body{{margin:0;min-height:100vh;background:radial-gradient(circle at 20% 0,#1a2740 0,var(--bg) 55%);color:var(--fg);font:16px/1.5 "Atkinson Hyperlegible",system-ui,sans-serif}}
main{{max-width:880px;margin:0 auto;padding:48px 16px 64px}}
.kicker{{color:var(--accent);font-size:13px;letter-spacing:.14em;text-transform:uppercase;font-weight:700}}
h1{{font:800 clamp(28px,5vw,44px)/1.1 "Bricolage Grotesque",system-ui,sans-serif;margin:.3em 0 .4em}}
.intro{{color:var(--mut);max-width:62ch;margin:0 0 32px}}
section{{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px 18px 8px;margin:0 0 18px}}
h2{{font:700 15px/1.3 "Bricolage Grotesque",system-ui,sans-serif;color:var(--accent);margin:0 0 10px;letter-spacing:.02em}}
ul{{list-style:none;margin:0;padding:0}}li{{border-top:1px solid var(--line)}}li:first-child{{border-top:0}}
a{{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:14px 4px;color:var(--fg);text-decoration:none}}
a:hover .nom,a:focus-visible .nom{{color:var(--accent)}}a:focus-visible{{outline:2px solid var(--accent);outline-offset:2px;border-radius:8px}}
.go{{flex:none;color:var(--mut);font-size:14px}}
.old{{opacity:.75}}
footer{{color:var(--mut);font-size:14px;margin-top:28px}}footer a{{display:inline;padding:0;color:var(--accent)}}
</style></head>
<body><main>
<div class="kicker">Moalim · laboratoire virtuel</div>
<h1>Labo virtuel 3D — 2ᵉ Bac PC BIOF</h1>
<p class="intro">Manipulations libres sur une paillasse en 3D : on pèse, on verse, on mesure comme au lycée, on peut se tromper et recommencer. Chaque manip a un mode démonstration, un carnet qui explique chaque geste et un bilan qui compare ce que tu crois à ce qui est vraiment dans le récipient. À ouvrir sur ordinateur de préférence.</p>
{''.join(cartes)}
<footer>Retour au <a href="/">site Moalim</a>.</footer>
</main></body></html>
"""


if __name__ == "__main__":
    main()
