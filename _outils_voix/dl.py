import os, shutil, sys
from google.colab import files
lot = os.environ.get("LOT_DL", "pont")
n = sum(len(f) for _, _, f in os.walk("/content/kw/voix"))
print("fichiers dans /content/kw :", sorted(os.listdir("/content/kw")), "| wav :", n)
z = shutil.make_archive(f"/content/sortie_{lot}_dl", "zip", "/content/kw")
print(z, round(os.path.getsize(z) / 1e6, 1), "Mo")
files.download(z)
