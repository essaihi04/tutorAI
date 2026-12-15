from pathlib import Path
import os

from pydantic_settings import BaseSettings
from functools import lru_cache

# Le fichier vit a cote du paquet, pas dans le repertoire d'ou on lance.
# Avec un chemin relatif, `uvicorn --app-dir backend` demarre depuis la
# racine du depot, ne trouve rien, et l'application meurt sur
# « supabase_url is required » — une erreur qui ne dit pas qu'il s'agit
# d'un probleme de repertoire courant.
_FICHIER_ENV = Path(__file__).resolve().parent.parent / ".env"


class Settings(BaseSettings):
    # Supabase
    supabase_url: str = ""
    supabase_anon_key: str = ""
    supabase_service_role_key: str = ""
    supabase_jwt_secret: str = ""

    # Database
    database_url: str = "postgresql+asyncpg://postgres:password@localhost:5432/ai_tutor_bac"
    database_url_sync: str = "postgresql://postgres:password@localhost:5432/ai_tutor_bac"

    # Redis
    redis_url: str = "redis://localhost:6379/0"

    # JWT Auth
    secret_key: str = ""
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    # DeepSeek API
    deepseek_api_key: str = ""
    deepseek_base_url: str = "https://api.deepseek.com/v1"
    deepseek_api_url: str = "https://api.deepseek.com/chat/completions"
    deepseek_model: str = "deepseek-chat"
    # 03/12/2026 (demande de l'utilisateur : « utiliser DeepSeek au lieu de Claude, partout, aussi pour la lecture des
    # images ») : DeepSeek répond d'abord dans tous les modes ; Claude ne sert plus qu'en secours si DeepSeek échoue.
    # Mesuré le 03/12 : premier mot en 0,35-0,5 s (Claude Haiku : ~5 s pour une réponse question-élève entière).
    # "claude" remet l'ancien ordre (Claude d'abord, DeepSeek en secours).
    llm_principal: str = "deepseek"
    deepseek_tuteur_model: str = "deepseek-flash"      # DeepSeek V4.1 Flash, réflexion coupée : rapide
    deepseek_notation_model: str = "deepseek-v4-pro"   # notation au barème (remplace Claude Sonnet), réflexion coupée
    deepseek_vision_model: str = "deepseek-flash"      # lit les photos (texte + dessins) ; V4-Pro ne lit pas les images

    # Claude (Anthropic) : modèle principal du tuteur depuis le 11 novembre 2026, DeepSeek reste en secours
    # (llm_service.chat / chat_stream). Clé dans /etc/moalim/backend.env : ANTHROPIC_API_KEY=… (jamais dans le dépôt).
    anthropic_api_key: str = ""
    anthropic_model: str = "claude-haiku-5-5"   # tuteur en direct : rapide (2–3 s) et économe ; claude-sonnet-5-5 ou claude-opus-5-5 possibles
    anthropic_effort: str = "low"
    # Lecture des photos des feuilles d'élèves (24/11/2026, demande de l'utilisateur : « utiliser Claude pour la lecture
    # des photos ») : Claude d'abord, puis Mistral OCR + DeepSeek en secours (le compte Mistral était bloqué).
    anthropic_ocr_model: str = "claude-sonnet-5-5"   # 24/11/2026 : Sonnet pour le moment (demande de l'utilisateur)
    anthropic_ocr_effort: str = "low"

    # Google Cloud (not used - using Gemini API key instead)
    # google_application_credentials: str = ""
    # google_cloud_project_id: str = ""
    # google_cloud_credentials_path: str = ""
    # gcp_project_id: str = ""
    # vertex_project_id: str = ""
    # vertex_location: str = ""

    # ⚠️ AUCUNE CLÉ EN DUR ICI. Ce dépôt est public : une clé écrite dans ce
    # fichier finit indexée, et Google la révoque — c'est exactement ce qui est
    # arrivé à la clé TTS (« Your API key was reported as leaked »), qui a fait
    # tomber le dernier repli vocal le jour où le tunnel Colab s'est coupé.
    # Toutes les valeurs ci-dessous vivent dans backend/.env (et son jumeau de
    # déploiement deploy/backend.env), tous deux ignorés par git.

    # Gemini API (used for LLM, NOT for TTS)
    gemini_api_key: str = ""

    # Gemini TTS (using 2.5 Flash Preview for fast multilingual TTS)
    # Used ONLY for Darija (mixed) — expressive voice needed for dialect
    gemini_tts_api_key: str = ""
    gemini_tts_model: str = "gemini-2.5-flash-preview-tts"
    gemini_tts_voice: str = "Kore"  # Fast, clear female voice

    # Google Cloud Text-to-Speech (Standard voices, ~4$/1M chars)
    # Used for Arabic MSA (ar-XA). French uses browser Web Speech API (free).
    # Reuses Gemini API key by default — requires Cloud TTS API enabled on the same project.
    google_cloud_tts_api_key: str = ""   # falls back to gemini_tts_api_key if empty
    google_cloud_tts_voice_ar: str = "ar-XA-Standard-D"  # female MSA standard voice
    google_cloud_tts_voice_fr: str = "fr-FR-Standard-C"  # used only if frontend fallback fails

    # Self-hosted Darija TTS (Gradio endpoint — e.g. Chatterbox on Colab)
    # Set this to your Gradio public URL; leave empty to disable.
    # ⚠️ Une URL gradio.live expire en ~72 h. En laisser une périmée en dur ne
    # sert à rien et coûte un aller-retour 404 à CHAQUE échec d'Academy, juste
    # avant le repli utile. Vide = repli désactivé ; la remettre via GRADIO_TTS_URL.
    gradio_tts_url: str = ""
    gradio_tts_exaggeration: float = 0.5
    gradio_tts_temperature: float = 0.8
    gradio_tts_cfg_weight: float = 0.5

    # Academy Darija-FR TTS (modèle fine-tuné auto-hébergé — Colab + tunnel).
    # API FastAPI : POST /tts (WAV brut), GET /health, GET /voices.
    # ⚠️ URL et JETON vivent dans backend/.env (jamais dans le dépôt) :
    #    ACADEMY_TTS_URL=https://…trycloudflare.com
    #    ACADEMY_TTS_TOKEN=…
    # L'URL du tunnel change à chaque redémarrage du notebook Colab.
    academy_tts_url: str = ""
    academy_tts_token: str = ""
    academy_tts_voice: str = ""          # vide = première voix du serveur
    academy_tts_normaliser: int = 1      # applique l'orthographe darija (ال → ل)
    academy_tts_exaggeration: float = 0.45   # > 0.6 dérive sur les phrases longues
    # 0.7 → 0.5 le 2026-08-19. Le serveur tire chaque jeton de parole au sort ;
    # plus la température est haute, plus la queue de la distribution pèse — et
    # c'est là que se logent les prononciations fautives. Un nom sortait juste
    # une fois sur deux. Le serveur pose désormais une graine dérivée du texte
    # (cf. `_fixer_graine`, dépôt DARIJA TTS), donc le rendu est reproductible ;
    # baisser la température réduit en plus la probabilité de tomber sur le
    # mauvais chemin. 0.3 = quasi déterministe mais prosodie plate. Réglable
    # par variable d'environnement, sans redéploiement.
    academy_tts_temperature: float = 0.5
    academy_tts_cfg_weight: float = 0.3      # bas = debit plus lent et pose ;
    #                                        0.7 colle au texte mais accelere
    # Flux continu (/tts/stream) : premier son ~5x plus tôt (2,9 s au lieu de
    # 14,5 s, mesuré). La perte de ~0,7 s en fin d'énoncé est corrigée côté
    # serveur depuis le 2026-08-19 (rognage du cache de phase HiFiGAN, présent
    # dans `academy_api_colab.ipynb`) — à condition que le Colab tourne bien sur
    # cette version. Mettre à 0 pour revenir au chemin par segments complets,
    # sans redéploiement de code.
    academy_tts_stream: int = 1

    # Voix du prof sur Kaggle, allumée à la demande (app/services/kaggle_tts.py).
    # Le backend pousse le kernel `kaggle_tts_kernel` quand une séance s'ouvre ;
    # le kernel annonce son tunnel, sert la voix Amine, et s'éteint seul après
    # `kaggle_tts_veille_s` sans parler. Tant qu'il n'est pas prêt, la voix
    # retombe sur ACADEMY_TTS_URL (s'il est renseigné) puis sur Google Cloud.
    kaggle_tts_actif: int = 0
    kaggle_username: str = ""
    kaggle_api_token: str = ""            # KAGGLE_API_TOKEN (jamais dans le dépôt)
    kaggle_sources_proprietaire: str = ""   # compte qui possède academy-v5-bodi et le socle (vide = kaggle_username)
    kaggle_tts_kernel: str = "academy-tts-direct"
    kaggle_tts_modele: str = "academy-v6-bodi"   # v5 + 78 clips Bodi externes contrôlés sur les nombres (2026-11-24, choisi à l'écoute ;
                                                 # v5 = "academy-v5-bodi"). Ne jamais relancer ces kernels : leur sortie porte les poids
    kaggle_tts_reference: str = "reference_bodi.flac"   # voix Bodi choisie le 2026-11-10 (écoute à l'aveugle : affiné gagne en darija)
    kaggle_tts_socle: str = ""            # "academy-tts-socle" une fois ce kernel créé (démarrage plus court)
    kaggle_tts_annonce_url: str = "https://moalim.online/api/v1/tts-kaggle/annonce"
    kaggle_tts_veille_s: int = 300        # extinction après 5 min sans parler
    kaggle_tts_duree_max_s: int = 3 * 3600
    kaggle_tts_demarrage_max_s: int = 600  # au-delà, le lancement est tenu pour raté
    kaggle_tts_budget_h_semaine: float = 25.0  # quota Kaggle = 30 h GPU / semaine   (par compte)
    # Plusieurs comptes (11 novembre 2026) : KAGGLE2_USERNAME / KAGGLE2_API_TOKEN … KAGGLE10_… dans l'environnement
    # (cf. app/services/kaggle_tts.py). Le principal parle tant qu'il n'a pas plus de `kaggle_tts_attente_max`
    # requêtes de voix en attente ; au-delà, la voix passe au compte suivant.
    kaggle_tts_comptes_max: int = 10
    kaggle_tts_attente_max: int = 3
    kaggle_tts_file_kaggle_max_s: int = 180   # kernel encore dans la file de Kaggle : on réveille UN compte de plus
    kaggle_tts_etat_path: str = "data/kaggle_tts_etat.json"
    # Voix en direct servie par Modal (GPU A10G, adresse HTTPS fixe, sans tunnel ; essai du 2026-12-03 : premier son
    # 1,6 à 3 s, MoulSot 0,7 à 0,9 s de calcul, démarrage 35 à 80 s). Vide = Kaggle seul, comme avant. Rempli : Modal
    # parle d'abord, réveillé par un /health ; Kaggle reprend s'il ne démarre pas (VPS : voix_lot/modal_direct.py).
    modal_voix_url: str = ""
    modal_voix_jeton: str = ""
    modal_voix_sommeil_s: int = 540          # Modal endort le conteneur après 600 s sans requête (scaledown_window)
    modal_voix_demarrage_max_s: int = 125    # (240 avant le 15/12/2026 ; réveil réel : 43 à 69 s, le relais abandonne à 120 s) au-delà, Modal est tenu pour en panne : Kaggle prend la main
    modal_voix_reveil_page_s: int = 1800     # (plus utilisé depuis le 11/12/2026 : une page ouverte ne réveille plus la carte)
    # (04/12/2026) La voix Modal se réveille en ~7 s (snapshot GPU) : la phrase en cours attend la voix du prof
    # jusqu'à ce délai au lieu de partir sur la voix Google ; au-delà (1er réveil après un déploiement, ~85 s), repli.
    modal_voix_attente_s: float = 25.0
    # Voix vLLM (03/12/2026) : le service calcule jusqu'à 16 morceaux ensemble (lots continus) ; au-delà, il les met
    # en file lui-même, du plus urgent au moins urgent. Avant : 2 à la fois, comme un kernel Kaggle à deux cartes.
    modal_voix_paralleles: int = 16
    kaggle_tts_fp16: int = 0              # calcul en demi-précision (cf. banc_fp16.py)
    kaggle_tts_pas_flow: int = 4          # passages du flow S3Gen (lahgtna : 10). Écoute à l'aveugle du 2026-11-05 :
                                          # 4 jamais jugé moins net que 10 (2 mieux, 3 pareil) et premier son −0,6 s
    # Reconnaissance vocale MoulSot dans le même kernel que la voix (POST /stt), Gemini en secours tant que le
    # kernel dort. "" = désactivée. Valeurs : "atlasia/moulsot.v0.3" (Hugging Face) ou "moulsot_v4" (dossier de
    # la sortie du kernel `kaggle_stt_source`, attachée au kernel de la voix).
    # MoulSot v4 (2026-11-09) : affiné sur le corpus v4 (95 h), CER 10,8 % -> 9,5 % sur 841 extraits de vidéos jamais
    # vues, darija générale stable (12,5 -> 12,7 %). Ne JAMAIS relancer le kernel source : sa sortie porte les poids.
    # MoulSot v5 (2026-11-24, choisi par l'utilisateur) : v4 + voix Bodi (2 jeux) ; CER Bodi 4,1 -> 2,9 %, profs 9,6 -> 9,9 %.
    # Source « compte/kernel » quand les poids sont sur un autre compte que kaggle_sources_proprietaire.
    kaggle_stt_modele: str = "moulsot_v5"
    kaggle_stt_source: str = "zouhairessaihi/academy-moulsot-v5"   # v4 : "moulsot_v4" / "academy-moulsot-v4"
    kaggle_stt_delai_s: float = 8.0       # au-delà, Gemini prend la main

    # TTS cache (filesystem)
    tts_cache_enabled: int = 1
    tts_cache_dir: str = "data/tts_cache"
    # Grain de sel du cache. La clé inclut désormais les réglages de
    # génération, mais elle ne peut PAS voir quel checkpoint le Colab sert
    # sous un nom de voix donné. Quand tu changes le modèle servi, incrémente
    # cette valeur : tout le cache devient inatteignable d'un coup, sans rien
    # supprimer, et les anciens fichiers s'effacent d'eux-mêmes par LRU.
    tts_cache_salt: str = ""
    tts_cache_max_bytes: int = 500 * 1024 * 1024  # 500 MB cap
    # Global kill-switch: set to 1 to disable all server-side TTS (costs $0)
    tts_disabled: int = 1

    # Mistral OCR API (for extracting text from images)
    mistral_api_key: str = ""
    mistral_ocr_model: str = "mistral-ocr-latest"

    # Google Cloud Vertex AI (not used - using Gemini API key instead)
    # gcp_project_id: str = ""
    # vertex_project_id: str = ""
    # vertex_location: str = ""

    # Admin Dashboard
    admin_password: str = ""  # Fail closed until explicitly configured.
    admin_token_expire_minutes: int = 60

    # App
    app_env: str = "development"
    cors_origins: str = "http://localhost:5173"
    
    @property
    def allowed_origins(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.cors_origins.split(",") if o.strip() and o.strip() != "*"]

    # RAG
    rag_disabled: int = 0

    class Config:
        env_file = _FICHIER_ENV
        case_sensitive = False
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    # systemd loads the protected EnvironmentFile before dropping privileges.
    return Settings(_env_file=None) if os.environ.get('APP_ENV') == 'production' else Settings()
