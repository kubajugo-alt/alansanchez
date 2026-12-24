# Usage: HF_HUB_OFFLINE=1 python3 asr_check.py <js/lines.js> <audio/voice dir> <out.tsv> : transcribes every line (faster-whisper small.en), word error against the caption
import sys,re,os,difflib
from faster_whisper import WhisperModel
src=open(sys.argv[1],encoding='utf8').read(); vd=sys.argv[2]
L={}
for m in re.finditer(r"""^\s*([a-z0-9_]+): \['([a-z_0-9]+)',\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)""",src,re.M):
    t=re.sub(r'\[[^\]]*\]\s*','',m[3][1:-1].replace("\\'","'").replace('\\"','"')); L[m[1]]=(m[2],t)
norm=lambda s: re.sub(r"[^a-z0-9' ]+",' ',s.lower().replace('’',"'")).split()
M=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=2)
done=set(l.split('\t')[0] for l in open(sys.argv[3],encoding='utf8')) if os.path.exists(sys.argv[3]) else set()
with open(sys.argv[3],'a',encoding='utf8') as o:
    for i,(w,t) in L.items():
        f=os.path.join(vd,i+'.mp3')
        if i in done or not os.path.exists(f): continue
        h=' '.join(s.text for s in M.transcribe(f,beam_size=1,condition_on_previous_text=False)[0]).strip()
        a,b=norm(t),norm(h); r=1-difflib.SequenceMatcher(None,a,b,autojunk=False).ratio() if a else 0
        o.write(f'{i}\t{w}\t{r:.2f}\t{t}\t{h}\n'); o.flush()
