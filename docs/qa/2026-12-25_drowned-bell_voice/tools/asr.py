# usage: asr.py lines.json voicedir out.jsonl [ids...]  offline whisper small.en, transcribes each recording, with word times
import sys,json,os,subprocess
import numpy as np
from faster_whisper import WhisperModel
def dec(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
L=json.load(open(sys.argv[1]));V=sys.argv[2];O=sys.argv[3];ids=set(sys.argv[4:])
done=set()
if os.path.exists(O): done={json.loads(l)['id'] for l in open(O)}
m=WhisperModel(os.path.dirname(os.path.abspath(__file__))+'/'+os.environ.get('ASR_MODEL','modelb'),device='cpu',compute_type='int8',cpu_threads=2)
with open(O,'a') as f:
  for x in L:
    if x['id'] in done or (ids and x['id'] not in ids) or not x['mp3']: continue
    seg,info=m.transcribe(dec(f"{V}/{x['id']}.mp3"),language='en',beam_size=int(os.environ.get("BEAM","2")),condition_on_previous_text=False,word_timestamps=bool(os.environ.get("WORDS")))
    seg=list(seg)
    w=[[round(q.start,2),round(q.end,2),q.word.strip(),round(q.probability,2)] for s in seg for q in (s.words or [])]
    f.write(json.dumps(dict(id=x['id'],dur=round(info.duration,2),text=' '.join(s.text.strip() for s in seg),lp=round(min([s.avg_logprob for s in seg] or [-9]),2),w=w),ensure_ascii=False)+'\n');f.flush()
