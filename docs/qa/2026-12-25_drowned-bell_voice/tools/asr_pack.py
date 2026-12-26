# usage: ASR_MODEL=modelb python asr_pack.py lines.json <voicedir> out.jsonl   (offline whisper; several short recordings per 30 s window with 0.9 s of silence between, so ~4x faster than one by one; diff by asr_diff.py)
import sys,json,os,subprocess
import numpy as np
from faster_whisper import WhisperModel
def dec(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
W=os.environ.get('WORK','.')
L=[x for x in json.load(open(sys.argv[1])) if x['mp3']];V=sys.argv[2];O=sys.argv[3]
done=set()
if os.path.exists(O):
  for l in open(O): done|=set(json.loads(l)['ids'])
m=WhisperModel(W+'/'+os.environ.get('ASR_MODEL','modelb'),device='cpu',compute_type='int8',cpu_threads=int(os.environ.get('TH','2')))
pack=[];n=0;gap=np.zeros(int(.9*16000),np.float32)
def flush():
  global pack,n
  if not pack: return
  y=np.concatenate([np.concatenate([a,gap]) for _,a in pack])
  seg,_=m.transcribe(y,language='en',beam_size=int(os.environ.get('BEAM','1')),condition_on_previous_text=False)
  with open(O,'a') as f: f.write(json.dumps(dict(ids=[i for i,_ in pack],text=' '.join(s.text.strip() for s in seg)),ensure_ascii=False)+'\n')
  pack=[];n=0
for x in L:
  if x['id'] in done: continue
  a=dec(f"{V}/{x['id']}.mp3")
  if n+len(a)+len(gap)>29.5*16000: flush()
  pack.append((x['id'],a)); n+=len(a)+len(gap)
flush()
