import asyncio,json,os,subprocess
from pathlib import Path
import edge_tts
out=Path('voices-v4');out.mkdir(exist_ok=True)
items=json.loads(Path('qa/voice-prompts-v4.json').read_text())
VOICE='es-ES-ElviraNeural'
async def run():
    for i,item in enumerate(items):
        dest=out/item['file'];tmp=dest.with_suffix('.tmp.mp3')
        if dest.exists() and dest.stat().st_size>1000: continue
        text=item['text'].replace('PLAY','plei').replace('SYNC','sinc').replace('CUE','kiu').replace('MASTER','máster').replace('BPM','be pe eme').replace('PITCH','pich').replace('LOW','lou').replace('MID','mid').replace('HIGH','jai').replace('Neon District','Neon Dístrict').replace('Sol de Medianoche','Sol de Medianoche')
        # Natural spoken punctuation and a modestly lower pitch.
        rate=['-3%','+0%','-5%','+2%'][i%4]
        await edge_tts.Communicate(text,VOICE,rate=rate,pitch='-4Hz').save(str(tmp))
        assert tmp.stat().st_size>1000
        # A very subtle short-room tail, no metallic vocoder and no voice cloning.
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(tmp),'-af','highpass=f=65,lowpass=f=14500,acompressor=threshold=-19dB:ratio=1.6:attack=15:release=120,aecho=0.9:0.94:38:0.055,alimiter=limit=0.92','-c:a','libmp3lame','-b:a','96k',str(dest)],check=True)
        tmp.unlink()
        dur=subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',str(dest)]).decode().strip()
        assert float(dur)>.5 and dest.stat().st_size>1000
        print('VOICE',item['file'],dur,flush=True)
    print('COMPLETE',len(items),flush=True)
asyncio.run(run())
