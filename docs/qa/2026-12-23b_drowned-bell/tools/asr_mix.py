# Usage: HF_HUB_OFFLINE=1 python3 asr_mix.py <js/lines.js> <recording dir>... : how much of each spoken line a recogniser gets from the full mix (voice under music and effects)
import numpy as np
import sys,re,json,difflib,subprocess
from faster_whisper import WhisperModel
src=open(sys.argv[1],encoding='utf8').read(); L={}
for m in re.finditer(r"""^\s*([a-z0-9_]+): \['([a-z_0-9]+)',\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')""",src,re.M): L[m[1]]=(m[2],re.sub(r'\[[^\]]*\]\s*','',m[3][1:-1].replace("\\'","'").replace('\\"','"')))
n=lambda s: re.sub(r"[^a-z0-9' ]+",' ',s.lower()).split()
M=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=2)
for d in sys.argv[2:]:
    j=json.load(open(d+'/log.json')); j=j if isinstance(j,list) else j.get('log')
    # the capture starts when the audio context does: found from the 2 kHz sync pip
    x=np.frombuffer(subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-t','12','-i',d+'/audio.webm','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    e=[abs((x[i:i+320]*np.exp(-2j*np.pi*2000*np.arange(320)/16000)).sum()) for i in range(0,len(x)-320,160)]; pip=int(np.argmax(e))*.01
    mark=[x[0] for x in j if x[1]=='mark'][0]; T0=mark-pip; v=[(x[0],x[2]) for x in j if x[1]=='voice']; tot=ok=0
    for i,(t,k) in enumerate(v):
        dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',sys.argv[1].replace('js/lines.js','audio/voice/')+k+'.mp3'],capture_output=True,text=True).stdout or 0)
        o='/tmp/asr_mix_tmp.wav'; subprocess.run(['ffmpeg','-y','-nostdin','-loglevel','error','-ss',str(max(0,t-T0-.3)),'-t',str(dur+1),'-i',d+'/audio.webm','-ar','16000','-ac','1',o])
        h=' '.join(s.text for s in M.transcribe(o,beam_size=1)[0]); a,b=n(L.get(k,('',''))[1]),n(h)
        hit=sum(x.size for x in difflib.SequenceMatcher(None,a,b,autojunk=False).get_matching_blocks()); tot+=len(a); ok+=hit
        if a and hit/len(a)<.8: print(f'  {k}: {hit}/{len(a)} | {" ".join(a)[:90]} | {h[:90]}')
    print(d.split('/')[-1],'words recognised',ok,'/',tot,round(ok/max(1,tot),3))
