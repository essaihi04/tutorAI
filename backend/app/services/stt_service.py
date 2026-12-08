"""
Speech-to-Text service using Gemini 1.5 Flash (multimodal).

Advantages over Google Cloud Speech-to-Text:
  • No separate GCP credentials needed (reuses gemini_api_key)
  • Native multilingual support (French, Arabic MSA, Darija, code-switching)
  • Better accuracy for Moroccan Darija than ar-MA model
  • Pay-per-token pricing (~$0.075 / 1M input tokens for audio)
"""
from __future__ import annotations

import base64
import sys
from typing import Optional

import httpx

from app.config import get_settings


settings = get_settings()


def _safe_log(*parts):
    message = " ".join(str(p) for p in parts)
    try:
        print(message)
    except UnicodeEncodeError:
        enc = sys.stdout.encoding or "utf-8"
        print(message.encode(enc, errors="replace").decode(enc, errors="replace"))


# Gemini 1.5 Flash: native multilingual STT (FR, MSA, Darija),
# $0.075 / 1M input tokens (audio = 32 tokens/s → ~$0.009 / hour of audio).
# gemini-2.5-flash supports audio input. gemini-1.5-flash and gemini-2.0-flash
# have been retired for newly created API keys (return 404).
# Override with env var GEMINI_STT_MODEL if needed.
import os as _os
_GEMINI_STT_MODEL = _os.environ.get("GEMINI_STT_MODEL", "gemini-2.5-flash")
_GEMINI_STT_URL = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    "{model}:generateContent?key={key}"
)


def _mime_for(audio_bytes: bytes) -> str:
    """Guess audio MIME type from magic bytes (covers what MediaRecorder emits)."""
    if len(audio_bytes) < 16:
        return "audio/webm"
    head = audio_bytes[:16]
    # WebM / Matroska
    if head[:4] == b"\x1a\x45\xdf\xa3":
        return "audio/webm"
    # OGG
    if head[:4] == b"OggS":
        return "audio/ogg"
    # WAV (RIFF…WAVE)
    if head[:4] == b"RIFF" and head[8:12] == b"WAVE":
        return "audio/wav"
    # MP3 (ID3 tag or 0xFFFB frame)
    if head[:3] == b"ID3" or (head[0] == 0xFF and (head[1] & 0xE0) == 0xE0):
        return "audio/mpeg"
    # MP4 / M4A
    if head[4:8] == b"ftyp":
        return "audio/mp4"
    return "audio/webm"


def _prompt_for(language: str) -> str:
    """Transcription prompt tuned by session language."""
    if language in ("mixed", "darija"):
        return (
            "Transcris cet audio en darija marocaine. "
            "Écris les mots en darija en ALPHABET ARABE uniquement. "
            "Garde les termes techniques/scientifiques en FRANÇAIS (la vitesse, "
            "la force, la dérivée, etc.). Ne traduis rien. "
            "Réponds UNIQUEMENT avec la transcription, sans préfixe ni commentaire."
        )
    if language == "ar":
        return (
            "Transcris cet audio en arabe standard moderne (MSA). "
            "Utilise les termes scientifiques officiels. "
            "Réponds UNIQUEMENT avec la transcription."
        )
    # fr / unknown
    return (
        "Transcris cet audio en français. Ponctue correctement. "
        "Réponds UNIQUEMENT avec la transcription, sans préfixe ni commentaire."
    )


async def _transcrire_kaggle(audio_content: bytes, language: str) -> Optional[str]:
    """MoulSot dans le kernel de la voix (même GPU, tunnel déjà ouvert). None = indisponible -> Gemini."""
    if not settings.kaggle_stt_modele:
        return None
    from app.services.kaggle_tts import pilote
    cible = pilote.cible()
    if not cible:
        pilote.besoin_de_voix("stt")          # la réponse aura besoin de la voix : on réveille
        return None
    url, jeton = cible
    import time as _t
    t0 = _t.time()
    try:
        # (07/12/2026) Client partagé : la connexion TLS vers Modal reste ouverte d'une phrase à l'autre.
        from app.services.kaggle_tts import client_voix
        import httpx as _httpx

        async def _envoyer(delai: float):
            return await client_voix().post(f"{url}/stt", params={"langue": language}, content=audio_content,
                                            headers={"Authorization": f"Bearer {jeton}",
                                                     "Content-Type": _mime_for(audio_content)},
                                            timeout=delai)
        try:
            r = await _envoyer(settings.kaggle_stt_delai_s)
        except _httpx.TimeoutException:
            # (08/12/2026, prod) Un calcul de MoulSot monte parfois à 6-8 s : la question de 7 s de l'élève était
            # perdue (micro ouvert sur téléphone : pas de reconnaissance du navigateur en repli). Une seconde chance,
            # plus longue, plutôt que « répète ».
            _safe_log(f"[STT][Kaggle] délai de {settings.kaggle_stt_delai_s:.0f} s dépassé — second essai")
            r = await _envoyer(max(15.0, settings.kaggle_stt_delai_s * 2))
        if r.status_code != 200:
            _safe_log(f"[STT][Kaggle] HTTP {r.status_code} — repli côté navigateur")
            return None
        d = r.json()
        texte = (d.get("texte") or "").strip()
        _safe_log(f"[STT] MoulSot lang={language} {d.get('duree_s')}s audio, calcul {d.get('calcul_ms')} ms, "
                  f"aller-retour {int((_t.time() - t0) * 1000)} ms, chars={len(texte)}")
        pilote.besoin_de_voix("parole")
        return texte or None
    except Exception as e:  # noqa: BLE001
        _safe_log(f"[STT][Kaggle] {type(e).__name__} — repli côté navigateur")
        return None


class STTService:
    async def transcribe_audio(
        self,
        audio_content: bytes,
        language: str = "fr",
        gemini_seul: bool = False,
    ) -> Optional[str]:
        """MoulSot (kernel de la voix) s'il est prêt, sinon Gemini. Returns text or None.

        `gemini_seul` : directement Gemini 2.5 Flash (micro de la page publique du cours, 8 novembre 2026).
        """
        if not audio_content:
            return None
        if not gemini_seul:
            texte = await _transcrire_kaggle(audio_content, language)
            if texte:
                return texte
            # (04/12/2026) Plus de Gemini en secours : rien ne part vers Gemini (et la clé était refusée, HTTP 400
            # à chaque appel). Le mode libre a son propre repli : le texte de la reconnaissance du navigateur.
            _safe_log("[STT] MoulSot indisponible — aucun texte (repli côté navigateur)")
            return None

        key = settings.gemini_tts_api_key or settings.gemini_api_key
        if not key:
            _safe_log("[STT] No Gemini API key configured")
            return None

        mime = _mime_for(audio_content)
        audio_b64 = base64.b64encode(audio_content).decode("ascii")
        prompt = _prompt_for(language)

        payload = {
            "contents": [{
                "parts": [
                    {"text": prompt},
                    {"inlineData": {"mimeType": mime, "data": audio_b64}},
                ]
            }],
            "generationConfig": {
                "temperature": 0.0,
                "maxOutputTokens": 1024,
                # Gemini 2.5 « réfléchit » avant de répondre par défaut : inutile pour une transcription, et lent.
                **({"thinkingConfig": {"thinkingBudget": 0}} if "2.5-flash" in _GEMINI_STT_MODEL else {}),
            },
        }

        url = _GEMINI_STT_URL.format(model=_GEMINI_STT_MODEL, key=key)
        import time as _t
        t0 = _t.time()
        try:
            async with httpx.AsyncClient(timeout=45.0) as client:
                resp = await client.post(
                    url,
                    json=payload,
                    headers={"Content-Type": "application/json"},
                )
            if resp.status_code != 200:
                _safe_log(f"[STT][Gemini] HTTP {resp.status_code}: {resp.text[:300]}")
                return None
            data = resp.json()
            candidates = data.get("candidates") or []
            if not candidates:
                _safe_log(f"[STT][Gemini] No candidates: {str(data)[:300]}")
                return None
            cand = candidates[0]
            finish_reason = cand.get("finishReason", "?")
            parts = cand.get("content", {}).get("parts", [])
            text_chunks = [p.get("text", "") for p in parts if p.get("text")]
            transcript = "".join(text_chunks).strip()
            for prefix in ("Transcription :", "Transcription:", "Texte :", "Texte:"):
                if transcript.startswith(prefix):
                    transcript = transcript[len(prefix):].strip()
            _safe_log(
                f"[STT] Gemini lang={language} mime={mime} "
                f"bytes={len(audio_content)} chars={len(transcript)} "
                f"finish={finish_reason} {int((_t.time() - t0) * 1000)} ms"
            )
            if not transcript:
                _safe_log(f"[STT][Gemini] Empty body: {str(data)[:500]}")
            return transcript or None
        except httpx.TimeoutException:
            _safe_log("[STT][Gemini] Timeout after 45s")
            return None
        except Exception as e:
            _safe_log(f"[STT][Gemini] Exception: {e}")
            return None


stt_service = STTService()
