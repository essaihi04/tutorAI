"""(VPS, 03/12/2026) ESSAI : voix en direct sur Modal (voix v8 + MoulSot v7-profs), même serveur.py que le kernel
Kaggle academy-tts-direct, servi en HTTPS fixe par Modal (pas de tunnel, pas d'annonce au backend de prod).
Construire : python construire_direct.py (écrit /srv/tmp_modal/direct/serveur.py) ; déployer : modal deploy modal_direct.py"""
import modal, os, subprocess, sys

image = (modal.Image.debian_slim(python_version="3.11")
         .apt_install("git", "wget", "ffmpeg", "libsndfile1")
         .pip_install("torch==2.6.0", "torchaudio==2.6.0", "numpy<2.3", "scipy", "librosa==0.11.0", "soundfile",
                      "transformers==4.57.6", "tokenizers==0.22.1", "accelerate==1.12.0", "huggingface-hub==0.36.0",
                      "resemble-perth", "conformer", "diffusers", "s3tokenizer", "omegaconf", "einops", "safetensors",
                      "fastapi", "uvicorn", "num2words", "requests", "pykakasi")
         .run_commands("pip install -q --no-deps --target /opt/qa qwen-asr==0.0.6 qwen-omni-utils soynlp==0.0.493")
         .add_local_file("/srv/tmp_modal/direct/serveur.py", "/root/serveur.py"))
app = modal.App(os.environ.get("DIRECT_APP", "moalim-voix-direct"), image=image)
kin = modal.Volume.from_name("moalim-kin")


@app.function(gpu=os.environ.get("DIRECT_GPU", "L4"), volumes={"/kin": kin}, region=os.environ.get("DIRECT_REGION") or None, cpu=4, memory=24576, timeout=24 * 3600,
              scaledown_window=int(os.environ.get("DIRECT_VEILLE", "300")), max_containers=1)
@modal.concurrent(max_inputs=8)
@modal.web_server(8000, startup_timeout=900)
def voix():
    os.makedirs("/root/kw", exist_ok=True)
    subprocess.Popen([sys.executable, "-u", "/root/serveur.py"], cwd="/root/kw")
