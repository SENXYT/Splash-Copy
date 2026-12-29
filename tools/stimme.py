"""Erzeugt die Werwolf-Stimme. Aufruf: python stimme.py <base-modell> <referenz.wav> <stimme.json> <ausgabe-ordner>
Modell: Qwen3-TTS-12Hz-1.7B-Base (Apache-2.0). Referenz: selbst entworfene Kunststimme (VoiceDesign), keine echte Person."""
import json,sys,os,torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
mod,ref,skript,out=sys.argv[1:5]; seed=int(sys.argv[5]) if len(sys.argv)>5 else 11; nur=set(sys.argv[6:])
torch.set_num_threads(3)
m=Qwen3TTSModel.from_pretrained(mod,device_map="cpu",dtype=torch.bfloat16)
rt="Die Nacht senkt sich über das Dorf. Ein Licht nach dem anderen erlischt. Schließt jetzt alle die Augen … und schlaft ein. … Werwölfe, erwacht. Seht euch an … und wählt euer Opfer."
pr=m.create_voice_clone_prompt(ref_audio=ref,ref_text=rt)
for k,v in json.load(open(skript)).items():
    for i,t in enumerate(v,1):
        n=f"{k}-{i}"; p=f"{out}/{n}.wav"
        if (nur and n not in nur) or (not nur and os.path.exists(p)): continue
        torch.manual_seed(seed); w,sr=m.generate_voice_clone(text=t,language="German",voice_clone_prompt=pr)
        sf.write(p,w[0],sr); print(n,round(len(w[0])/sr,1),flush=True)
