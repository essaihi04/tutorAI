# Insère (ou met à jour) le menu de navigation commun labs-nav.html dans chaque manip écrite à la main.
# Les manips des sols le reçoivent par la tête de chimie-dosage-acide-base.html : relancer ensuite
# python -I build-svt-sol.py et python -I build-svt-solchim.py, puis republier les 5 manips.
import io, re
nav = io.open("labs-nav.html", encoding="utf-8").read().strip()
anchor = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
for f in ["index.html", "svt-exao-levures.html", "chimie-dosage-acide-base.html"]:
    s = io.open(f, encoding="utf-8").read()
    if "<!--labnav-->" in s:
        s = re.sub(r"<!--labnav-->.*?<!--/labnav-->", lambda m: nav, s, flags=re.S)
    else:
        assert s.count(anchor) == 1, f
        s = s.replace(anchor, nav + "\n" + anchor)
    io.open(f, "w", encoding="utf-8").write(s)
    print("ok", f)
