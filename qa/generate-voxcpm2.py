import json, os, subprocess, hashlib
from pathlib import Path
import numpy as np
import soundfile as sf
import torch
from voxcpm import VoxCPM
torch.set_num_threads(4)
model=VoxCPM.from_pretrained("openbmb/VoxCPM2",load_denoiser=False,optimize=False,device="cpu")
items=json.loads(Path("qa/voice-prompts-v4.json").read_text())
assert len(items)==49
out=Path("voices-voxcpm2");out.mkdir(exist_ok=True)
style="Adult female DJ mentor, native Castilian Spanish from Madrid, conversational, warm, confident, expressive natural rhythm, clear pronunciation, no theatrical delivery"
ref=out/"reference.wav"
if not ref.exists():
    wav=model.generate(text="("+style+")Hola, soy Aura. Vamos a aprender a mezclar música, a tu ritmo.",cfg_value=2.0,inference_timesteps=10,seed=42)
    sf.write(ref,wav,model.tts_model.sample_rate)
manifest=[]
for item in items:
    dest=out/item["file"]
    if not dest.exists():
        wav=model.generate(text="("+style+")"+item["text"],reference_wav_path=str(ref),cfg_value=2.0,inference_timesteps=10,seed=42)
        assert np.isfinite(wav).all() and np.max(np.abs(wav))>.001
        tmp=out/"temp.wav";sf.write(tmp,wav,model.tts_model.sample_rate)
        subprocess.run(["ffmpeg","-v","error","-y","-i",str(tmp),"-b:a","128k",str(dest)],check=True)
        tmp.unlink()
    duration=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(dest)]))
    assert duration>.5
    manifest.append({"file":item["file"],"duration":duration,"sha256":hashlib.sha256(dest.read_bytes()).hexdigest()})
    print("VERIFIED",item["file"],duration,flush=True)
(out/"manifest.json").write_text(json.dumps({"model":"openbmb/VoxCPM2","clips":manifest},indent=2))
