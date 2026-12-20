from pathlib import Path
import json, subprocess, tempfile
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
out=Path('voices');out.mkdir(exist_ok=True)
model=Kokoro('/tmp/kokoro-v1.0.int8.onnx','/tmp/voices-v1.0.bin')
items=json.loads(Path('qa/voice-prompts.json').read_text())
for item in items:
    dest=out/item['file']
    if dest.exists() and dest.stat().st_size>1000: continue
    samples,rate=model.create(item['text'], voice='em_santa', speed=0.98, lang='es')
    assert len(samples)>rate*.4 and np.max(np.abs(samples))>0.005
    with tempfile.NamedTemporaryFile(suffix='.wav') as wav:
        sf.write(wav.name,samples,rate)
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',wav.name,'-codec:a','libmp3lame','-b:a','64k',str(dest)],check=True)
    assert dest.stat().st_size>1000
    print('VOICE',item['file'],round(len(samples)/rate,2),flush=True)
assert all((out/x['file']).stat().st_size>1000 for x in items)
print('COMPLETE',len(items),flush=True)
