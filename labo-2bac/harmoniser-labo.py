"""Harmonise toutes les manips avec les règles de la manip savon (demandes de l'enseignant, 14 nov. 2026).

Idempotent : chaque modification porte un repère /*…*/ et n'est faite qu'une fois.
  1. pas de mains gantées : bloc <script id="labmains"> et ligne d'installation retirés ;
  2. liquides mats et colorés (peu de reflets du ciel, émissif = couleur), dessinés après le verre ;
  3. kit commun recopié depuis labo-kit.js juste après « const look = … » :
     - caméra « produit » : showProduct() montre l'étiquette (côté choisi sans obstacle) puis le geste entier ;
     - légendes des vues d'observation : LEGS[clé de vue] = [{ at, t, m, c, on }] ;
     et ses crochets au début de tick(dt) (positions à jour, légende, couleur des liquides) ;
  4. bouton « Masquer / Afficher la légende » (legBtn) ;
  5. le guide ne reprend pas la caméra au milieu d'un geste ; tick et CAMS exposés dans window.__lab (tests).
Sources : pages autonomes + queues assemblées (relancer ensuite build-svt-sol.py, build-svt-solchim.py,
build-svt-eau.py, build-chimie-savon.py). Une nouvelle manip : l'ajouter à PAGES ou QUEUES.
Usage : python -I harmoniser-labo.py
"""
import io
import os
import re

os.chdir(os.path.dirname(os.path.abspath(__file__)))

PAGES = ["index.html", "chimie-dosage-acide-base.html", "svt-exao-levures.html", "labo-3-manips.html"]
QUEUES = ["svt-sol-tail.js", "svt-solchim-2.js", "svt-solchim-4.js", "svt-sol-eau-tail.js", "chimie-linalyle-tail.js", "chimie-linalyle-tail2.js", "svt-sol-lombrics-tail.js"]

KIT = io.open("labo-kit.js", encoding="utf-8").read()
KIT_DEFS = KIT[KIT.index("/*legende*/"): KIT.index("/*TICK*/")]
KIT_TICK = KIT[KIT.index("/*TICK*/") + len("/*TICK*/\n"):]
KIT_LEGBTN = KIT[KIT.index("/*leg-btn*/"): KIT.index("function legendTick() {")]
SHOW_OLD = "const show = list.length > 0 && !L.tw && !ST.q.length && !(ov && ov.hidden === false);"
SHOW_NEW = "const can = list.length > 0 && !L.tw && !ST.q.length && !(ov && ov.hidden === false); legBtn(can); const show = can && !window.__legOff;"

LIQ_OLD = re.compile(r"function liquidMat\(color, op = 0\.42\) \{ return new THREE\.MeshPhysicalMaterial\(\{[^}]*\}\); \}")
LIQ_NEW = ("function liquidMat(color, op = 0.42) { /*liquide-mat*/ const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.6, reflectivity: 0.05, "
           "envMapIntensity: 0.15, transparent: true, opacity: op, clearcoat: 0, depthWrite: false }); (window.__LIQS || (window.__LIQS = [])).push(m); return m; }")
FOLLOW_OLD = "  if (ST.q[0] && ST.q[0].obj && !L.tw) {"
FOLLOW_NEW = ("  /*camera-suivi*/ if (ST.camNext && ST.q[0] && ST.q[0].obj === ST.camNext.obj) { CAMS[\"@pour\"] = ST.camNext.cam; ST.camNext = null; look(\"@pour\"); } else if (ST.camNext && !ST.q.length) ST.camNext = null;\n"
              "  if (ST.q[0] && ST.q[0].obj && !L.tw && !CAM_FIX.has(camFocus)) {")
GUIDE = ["  if (g.cam && ST.guide && !ST.demo) focusCam(CAMS[g.cam]);", "  if (g.cam && ST.guide && !ST.demo) look(g.cam);"]
GUIDE_COND = "/*guide-tient*/ if (g.cam && ST.guide && !ST.demo && !(CAM_FIX.has(camFocus) && (ST.busy || ST.q.length || ST.camNext || ST.pouring || ST.legend)))"


def patch(p):
    s = io.open(p, encoding="utf-8").read(); s0 = s; done = []
    s2 = re.sub(r'<script id="labmains">.*?</script>\s*', "", s, flags=re.S)
    s2 = re.sub(r"\n[^\n]*/\*labmains\*/[^\n]*", "\n/* pas de mains gantées (demande de l'enseignant, nov. 2026) */", s2)
    if s2 != s: done.append("mains"); s = s2
    if "/*liquide-mat*/" not in s and LIQ_OLD.search(s): s = LIQ_OLD.sub(LIQ_NEW, s); done.append("liquidMat")
    if "/*legende-tick*/" not in s and "function tick(dt) {\n" in s:
        s = s.replace("function tick(dt) {\n", "function tick(dt) {\n" + KIT_TICK, 1); done.append("tick")
    if "/*camera-produit*/" not in s:
        m = re.search(r"\nconst look = \(k\) => \{[^\n]*\n", s)
        if m: s = s[: m.end()] + KIT_DEFS + s[m.end():]; done.append("kit")
    if "/*leg-btn*/" not in s and "function legendTick() {" in s:  # bouton Masquer / Afficher la légende
        s = s.replace("function legendTick() {", KIT_LEGBTN + "function legendTick() {", 1).replace(SHOW_OLD, SHOW_NEW, 1); done.append("bouton légende")
    if "/*camera-suivi*/" not in s and FOLLOW_OLD in s: s = s.replace(FOLLOW_OLD, FOLLOW_NEW, 1); done.append("suivi")
    if "/*guide-tient*/" not in s:
        for a in GUIDE:
            if a in s: s = s.replace(a, a.replace("if (g.cam && ST.guide && !ST.demo)", GUIDE_COND), 1); done.append("guide"); break
    if "/*lab-test*/" not in s and "window.__lab = {" in s and "function tick(" in s:
        s = s.replace("window.__lab = {", "window.__lab = { /*lab-test*/ tick, CAMS, LEGS, RESVIEW, camKey: () => camFocus,", 1); done.append("lab-test")
    if s != s0: io.open(p, "w", encoding="utf-8", newline="").write(s)
    print(p, ":", ", ".join(done) or "déjà à jour")


for p in PAGES + QUEUES:
    patch(p)
