"""Publication automatique des Reels Qalb Salim sur Instagram (API Instagram Graph, compte Pro).

L'API Instagram ne permet pas de programmer à l'avance : ce script publie LA vidéo du jour.
Lancez-le une fois par jour (planificateur de tâches Windows ou cron).

L'API exige que la vidéo soit accessible par une URL publique (https) :
mettez les MP4 sur un hébergement (votre site, un bucket, etc.) et indiquez l'adresse dans config.json.

Exemples :
    python publish_instagram.py --dry-run
    python publish_instagram.py
"""
import argparse
import json
import sys
import time
from datetime import date
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parent
VIDEOS_JSON = ROOT / "videos.json"
CONFIG = ROOT / "config.json"
STATE = ROOT / "state_instagram.json"


def load_json(path, default):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default


def graph(cfg):
    host = cfg.get("graph_host", "graph.instagram.com")  # "graph.facebook.com" si connexion via Facebook Login
    return f"https://{host}/{cfg.get('graph_version', 'v21.0')}"


def publish_reel(cfg, video_url, caption):
    base, uid, tok = graph(cfg), cfg["ig_user_id"], cfg["access_token"]
    r = requests.post(f"{base}/{uid}/media", data={
        "media_type": "REELS", "video_url": video_url, "caption": caption,
        "share_to_feed": "true", "access_token": tok}, timeout=60)
    r.raise_for_status()
    container = r.json()["id"]
    # Instagram traite la vidéo : on attend qu'elle soit prête (max ~5 min)
    for _ in range(60):
        s = requests.get(f"{base}/{container}", params={"fields": "status_code", "access_token": tok}, timeout=30)
        s.raise_for_status()
        code = s.json().get("status_code")
        if code == "FINISHED":
            break
        if code in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"Instagram a refusé la vidéo (status {code}).")
        time.sleep(5)
    else:
        raise RuntimeError("Délai dépassé pendant le traitement de la vidéo.")
    p = requests.post(f"{base}/{uid}/media_publish", data={"creation_id": container, "access_token": tok}, timeout=60)
    p.raise_for_status()
    return p.json()["id"]


def main():
    ap = argparse.ArgumentParser(description="Publie le Reel Qalb Salim du jour sur Instagram.")
    ap.add_argument("--dry-run", action="store_true", help="Affiche ce qui serait publié, sans publier.")
    args = ap.parse_args()

    cfg = load_json(CONFIG, None)
    if cfg is None:
        sys.exit("Fichier manquant : config.json (copiez config.example.json, voir README).")
    videos = load_json(VIDEOS_JSON, [])
    state = load_json(STATE, {"published": {}, "last_day": None})

    today = date.today().isoformat()
    if state.get("last_day") == today:
        print("Une vidéo a déjà été publiée aujourd'hui. Rien à faire.")
        return
    nxt = next((v for v in videos if v["id"] not in state["published"]), None)
    if nxt is None:
        print("Toutes les vidéos sont publiées. 🤍")
        return
    url = cfg["video_base_url"].rstrip("/") + "/" + nxt["file"]
    caption = nxt["description"]
    print(f"Vidéo du jour : {nxt['file']}\n  URL : {url}")
    if args.dry_run:
        print("  (dry-run : rien n'est publié)\n" + caption)
        return
    media_id = publish_reel(cfg, url, caption)
    state["published"][nxt["id"]] = {"media_id": media_id, "date": today}
    state["last_day"] = today
    STATE.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"  Publié ✔ (id {media_id})")


if __name__ == "__main__":
    main()
