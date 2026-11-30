"""(VPS, 24/11/2026) Adresses signées (temporaires) des poids v6 + MoulSot v5 sur Kaggle -> fichiers.json pour Colab."""
import os, sys, json, requests
from kaggle.api.kaggle_api_extended import KaggleApi
from kaggle.api.kaggle_api_extended import ApiListKernelSessionOutputRequest
def urls(compte, cle, kernel, garder):
    os.environ["KAGGLE_USERNAME"], os.environ["KAGGLE_API_TOKEN"] = compte, cle
    api = KaggleApi(); api.authenticate(); out = {}
    with api.build_kaggle_client() as k:
        tok = None
        while True:
            r = ApiListKernelSessionOutputRequest(); r.user_name, r.kernel_slug = kernel.split("/"); r.page_size = 200
            if tok: r.page_token = tok
            rep = k.kernels.kernels_api_client.list_kernel_session_output(r)
            for it in rep.files or []:
                if garder(it.file_name): out[it.file_name] = it.url
            tok = rep.next_page_token
            if not tok: break
    return out
e = os.environ
res = {}
for nom, url in urls(e["KAGGLE_USERNAME"], e["KAGGLE_API_TOKEN"], "ferdaous04/academy-v6-bodi",
                     lambda f: f in ("t3_mtl23ls_v2.safetensors",)).items():
    res[f"academy-v6-bodi/{nom}"] = url
for nom, url in urls(e["KAGGLE2_USERNAME"], e["KAGGLE2_API_TOKEN"], "zouhairessaihi/academy-moulsot-v5",
                     lambda f: f.startswith("moulsot_v5/")).items():
    res[f"academy-moulsot-v5/{nom}"] = url
F = {}
for ch, u in res.items():
    h = requests.head(u, allow_redirects=True, timeout=30)
    F[ch] = {"url": u, "taille": int(h.headers.get("Content-Length", -1))}
json.dump(F, open(sys.argv[1], "w"), indent=1)
print({k: v["taille"] for k, v in F.items()})
