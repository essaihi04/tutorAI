"""Publication automatique des Shorts Qalb Salim sur YouTube (API YouTube Data v3).

Chaque vidéo est envoyée en privé avec une date de publication programmée (publishAt) :
YouTube la rend publique tout seul, un jour après l'autre. Pas besoin de laisser l'ordinateur allumé.

Le quota gratuit de l'API permet environ 6 envois par jour : relancez la commande chaque jour
(ou via le planificateur de tâches) jusqu'à ce que toutes les vidéos soient envoyées.

Exemples :
    python publish_youtube.py --dry-run
    python publish_youtube.py --start 2026-12-05 --time 19:00
"""
import argparse
import json
import sys
import time
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent
VIDEOS_JSON = ROOT / "videos.json"
VIDEOS_DIR = ROOT / "videos"
STATE = ROOT / "state_youtube.json"
CLIENT_SECRET = ROOT / "client_secret.json"
TOKEN = ROOT / "token_youtube.json"
SCOPES = ["https://www.googleapis.com/auth/youtube.upload"]
CATEGORY_EDUCATION = "27"


def load_json(path, default):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default


def save_state(state):
    STATE.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")


def schedule(videos, start, at, tz):
    """Date de publication de chaque vidéo : une par jour à partir de `start`, à l'heure `at` (heure locale)."""
    h, m = map(int, at.split(":"))
    out = {}
    for i, v in enumerate(videos):
        local = datetime.combine(start + timedelta(days=i), datetime.min.time()).replace(hour=h, minute=m, tzinfo=tz)
        out[v["id"]] = local
    return out


def youtube_service():
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build

    creds = Credentials.from_authorized_user_file(str(TOKEN), SCOPES) if TOKEN.exists() else None
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not CLIENT_SECRET.exists():
                sys.exit(f"Fichier manquant : {CLIENT_SECRET.name} (voir README, étape 1).")
            flow = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET), SCOPES)
            creds = flow.run_local_server(port=0)  # ouvre le navigateur pour vous connecter à Google
        TOKEN.write_text(creds.to_json(), encoding="utf-8")
    return build("youtube", "v3", credentials=creds)


def upload(yt, path, video, publish_at):
    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaFileUpload

    body = {
        "snippet": {
            "title": video["title"],
            "description": video["description"],
            "tags": video.get("tags", []),
            "categoryId": CATEGORY_EDUCATION,
            "defaultLanguage": "en",
        },
        "status": {
            "privacyStatus": "private",
            "publishAt": publish_at.astimezone(ZoneInfo("UTC")).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "selfDeclaredMadeForKids": False,
        },
    }
    media = MediaFileUpload(str(path), mimetype="video/mp4", chunksize=-1, resumable=True)
    req = yt.videos().insert(part="snippet,status", body=body, media_body=media)
    response, retry = None, 0
    while response is None:
        try:
            _, response = req.next_chunk()
        except HttpError as e:
            if e.resp.status in (500, 502, 503, 504) and retry < 5:
                retry += 1
                time.sleep(2 ** retry)
                continue
            raise
    return response["id"]


def main():
    ap = argparse.ArgumentParser(description="Programme les Shorts Qalb Salim sur YouTube.")
    ap.add_argument("--start", help="Date de la 1re publication (AAAA-MM-JJ). Par défaut : demain.")
    ap.add_argument("--time", default="19:00", help="Heure de publication locale (HH:MM). Défaut 19:00.")
    ap.add_argument("--tz", default="Africa/Casablanca", help="Fuseau horaire. Défaut Africa/Casablanca.")
    ap.add_argument("--max", type=int, default=6, help="Nombre max d'envois par exécution (quota API). Défaut 6.")
    ap.add_argument("--dry-run", action="store_true", help="Affiche le planning sans rien envoyer.")
    args = ap.parse_args()

    videos = load_json(VIDEOS_JSON, [])
    state = load_json(STATE, {"start": None, "uploaded": {}})
    tz = ZoneInfo(args.tz)
    # la date de départ est mémorisée au premier lancement pour garder le même planning ensuite
    start = date.fromisoformat(args.start or state.get("start") or (date.today() + timedelta(days=1)).isoformat())
    plan = schedule(videos, start, args.time, tz)
    now = datetime.now(tz)

    todo = [v for v in videos if v["id"] not in state["uploaded"]]
    print(f"{len(videos) - len(todo)}/{len(videos)} vidéos déjà envoyées. Départ : {start} à {args.time} ({args.tz}).")
    if args.dry_run:
        for v in todo:
            ok = "OK " if (VIDEOS_DIR / v["file"]).exists() else "MANQUANT"
            print(f"  [{ok}] {plan[v['id']]:%a %d/%m %H:%M}  {v['file']}  {v['title']}")
        return

    yt = None
    if state.get("start") is None:
        state["start"] = start.isoformat()
    for v in todo[: args.max]:
        path = VIDEOS_DIR / v["file"]
        if not path.exists():
            print(f"Ignorée (fichier absent) : {path.name}")
            continue
        when = plan[v["id"]]
        if when <= now + timedelta(minutes=30):
            sys.exit(f"La date prévue pour {v['file']} ({when:%d/%m %H:%M}) est déjà passée. "
                     f"Relancez avec --start pour choisir une nouvelle date de départ.")
        yt = yt or youtube_service()
        print(f"Envoi de {path.name} → publication le {when:%d/%m/%Y %H:%M} …", flush=True)
        vid = upload(yt, path, v, when)
        state["uploaded"][v["id"]] = {"youtube_id": vid, "publish_at": when.isoformat()}
        save_state(state)
        print(f"  OK : https://youtube.com/shorts/{vid}")
    left = len([v for v in videos if v["id"] not in state["uploaded"]])
    print(f"Terminé. Reste à envoyer : {left}." + (" Relancez demain (quota API)." if left else ""))


if __name__ == "__main__":
    main()
