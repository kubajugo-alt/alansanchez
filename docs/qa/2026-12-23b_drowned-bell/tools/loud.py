# Usage: python3 loud.py <audio root> <out.csv> : integrated loudness (LUFS), true peak (dBTP), duration, leading/trailing silence, of every clip
import subprocess,sys,os,re,csv
from concurrent.futures import ThreadPoolExecutor
root,out=sys.argv[1:3]
fs=[os.path.join(d,f) for d,_,g in os.walk(root) for f in g if f.endswith(('.m4a','.mp3','.ogg','.wav'))]
def m(f):
    e=subprocess.run(['ffmpeg','-nostdin','-hide_banner','-i',f,'-af','silencedetect=n=-50dB:d=0.4,ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    I=re.findall(r'I:\s+(-?[\d.]+) LUFS',e); p=re.findall(r'Peak:\s+(-?[\d.]+|-inf) dBFS',e); d=re.search(r'Duration: (\d+):(\d+):([\d.]+)',e)
    dur=int(d[1])*3600+int(d[2])*60+float(d[3]) if d else 0
    ss=[float(x) for x in re.findall(r'silence_start: (-?[\d.]+)',e)]; se=[float(x) for x in re.findall(r'silence_end: (-?[\d.]+)',e)]
    lead=se[0] if ss and ss[0]<=0.05 and se else 0; trail=dur-ss[-1] if ss and (len(se)<len(ss) or abs(se[-1]-dur)<0.1) else 0
    return [os.path.relpath(f,root),round(dur,2),I[-1] if I else '',p[-1] if p else '',round(lead,2),round(trail,2)]
with ThreadPoolExecutor(2) as x, open(out,'w',newline='') as o:
    w=csv.writer(o); w.writerow('file dur lufs tp lead trail'.split()); [w.writerow(r) for r in x.map(m,fs)]
