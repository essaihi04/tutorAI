"""Socle de la campagne : vrai SessionHandler, IA écrite d'avance (balises comme le vrai modèle)."""
import asyncio, json, re, sys, tempfile, os, logging
sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parents[2]))
for k in ("SUPABASE_URL", "SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_JWT_SECRET"):
    os.environ.setdefault(k, "http://localhost:1" if k == "SUPABASE_URL" else "x")
from pathlib import Path
tmp = Path(tempfile.mkdtemp())
os.environ["QUESTIONS_REPONDUES_DIR"] = str(tmp / "qr")
os.environ["LIBRE_JOURNAL_PATH"] = str(tmp / "lj.jsonl")
from app.services import llm_service as lm, suivi_acquis, securite_eleve, libre_journal, questions_repondues
from app.websockets import session_handler as sh
suivi_acquis.DOSSIER = tmp; securite_eleve._JOURNAL = tmp / "s.jsonl"; libre_journal.FICHIER = tmp / "l.jsonl"
questions_repondues.DOSSIER = tmp / "qr"
async def muet(self, *a, **k): return None
sh.SessionHandler.generate_and_send_audio_chunks = muet
LOGS = []
_orig = sh._safe_log
def _log(m, *a, **k):
    LOGS.append(str(m))
sh._safe_log = _log

class IA:
    def __init__(self): self.reponses = []; self.prompts = []
    async def chat(self, messages=None, system_prompt="", *a, **k):
        return "السلام ! شنو بغيتي نراجعو اليوم ؟"
    async def chat_stream(self, messages, system_prompt, *a, **k):
        self.prompts.append(system_prompt)
        r = self.reponses.pop(0) if self.reponses else "مزيان. <eval>aucune</eval>"
        if callable(r):
            r = r(system_prompt)
        ids = re.findall(r"^- (\S+) \| ", system_prompt or "", re.M)
        r = r.replace("{FIG}", ids[0] if ids else "AUCUNE_FIGURE")
        exos = re.findall(r"<exercice>([^<]+)</exercice>|^\s*[-•] (ex[_a-z0-9]+)\b", system_prompt or "", re.M)
        for i in range(0, len(r), 30):
            yield r[i:i + 30]

class WS:
    def __init__(self): self.out = []
    async def send_json(self, m): self.out.append(m)
    async def send_bytes(self, b): pass
    async def send_text(self, t): pass

class Seance:
    def __init__(self):
        self.ia = IA()
        lm.llm_service.chat_stream = self.ia.chat_stream
        lm.llm_service.chat = self.ia.chat
        self.h = sh.SessionHandler(WS(), "eleve-campagne")
    async def ouvrir(self):
        await self.h._handle_text_message(json.dumps({"type": "init_session", "mode": "libre", "language": "mixed",
                                                      "student_name": "Amine", "subject": "Mes matières"}))
    async def dire(self, texte, ia=None, **extra):
        self.h.websocket.out.clear(); del LOGS[:]
        self.ia.reponses = [ia] if ia else []
        n = len(self.ia.prompts)
        await self.h._handle_text_message(json.dumps({"type": "text_input", "text": texte, **extra}))
        for _ in range(5): await asyncio.sleep(0)
        out = list(self.h.websocket.out)
        return {"out": out, "types": [m.get("type") for m in out], "logs": list(LOGS),
                "prompt": self.ia.prompts[n] if len(self.ia.prompts) > n else None,
                "texte": "".join(m.get("token", "") for m in out if m.get("type") == "ai_response_chunk")
                         + " ".join(m.get("text", "") for m in out if m.get("type") == "ai_response")}
    async def evenement(self, **m):
        self.h.websocket.out.clear()
        await self.h._handle_text_message(json.dumps(m))
        return list(self.h.websocket.out)

def examen_envoye(r):
    ex = [m for m in r["out"] if m.get("type") == "exam_exercise" and m.get("exercises")]
    return ex[-1]["exercises"] if ex else None

def jouer(coro):
    return asyncio.run(coro)
