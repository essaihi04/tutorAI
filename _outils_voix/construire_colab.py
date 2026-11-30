"""(VPS, 24/11/2026) Construit le serveur.py d un lot sans le pousser sur Kaggle (pour Colab) : python construire_colab.py LISTE SORTIE"""
import sys, shutil
sys.argv = [sys.argv[0]] + sys.argv[1:]
import lot_sans_tunnel as L
liste, sortie = sys.argv[1], sys.argv[2]
garde = {}
L.kaggle = lambda *a, **k: "PAS POUSSÉ (Colab)"
vrai_rmtree = shutil.rmtree
def copie(d, *a, **k):
    if str(d).find("kaggle_lot_") >= 0: shutil.copytree(d, sortie, dirs_exist_ok=True)
    vrai_rmtree(d, *a, **k)
shutil.rmtree = copie
L.pousser(liste)
print("serveur.py ->", sortie)
