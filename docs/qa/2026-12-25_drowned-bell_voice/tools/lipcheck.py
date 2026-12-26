# usage: python3 lipcheck.py <repo> <out.json>   js/lipsync.js against the recordings: mouth open in silence, mouth shut in loud speech, changes per second, end of the last cue; suspects first
import sys,json,re,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
R,O=sys.argv[1:3]; s=open(R+'/js/lipsync.js',encoding='utf8').read(); s=s[s.index('{',s.index('window.LIPSYNC')):]; J,_=json.JSONDecoder().raw_decode(s)
def one(a):
    who,i,(dur,cues)=a
    raw=subprocess.run(['ffmpeg','-v','quiet','-i',f'{R}/audio/voice/{i}.mp3','-ar','8000','-ac','1','-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(raw,np.float32); n=80; k=len(x)//n; e=20*np.log10(np.sqrt((x[:k*n].reshape(k,n)**2).mean(1))+1e-6); p=np.percentile(e,95)
    e=np.convolve(e,np.ones(5)/5,'same'); sh=np.array(['X']*k,dtype=object)
    for j,(t,c) in enumerate(cues): sh[int(t*100):int((cues[j+1][0] if j+1<len(cues) else dur)*100)]=c
    quiet=e<p-32; loud=e>p-9
    # only pauses of 250 ms and more
    run=0; pause=np.zeros(k,bool)
    for q in range(k+1):
        if q<k and quiet[q]: run+=1
        else:
            if run>=25: pause[q-run+8:q-8]=True
            run=0
    opened=~np.isin(sh,['A','X']); return dict(id=i,who=who,dur=dur,pause=int(pause.sum())*10,open_in_pause=int((opened&pause).sum())*10,loud=int(loud.sum())*10,shut_in_loud=int(((~opened)&loud).sum())*10,per_s=round(len(cues)/max(dur,.1),1),shapes=len({c for _,c in cues}))
L=[(w,i,v) for w,q in J.items() for i,v in q.items()]
with ThreadPoolExecutor(3) as ex: out=list(ex.map(one,L))
json.dump(out,open(O,'w')); P=sum(x['pause'] for x in out); print(len(out),'lines; open in pauses',round(100*sum(x['open_in_pause'] for x in out)/max(P,1),1),'% of',P//1000,'s; shut in loud speech',round(100*sum(x['shut_in_loud'] for x in out)/sum(x['loud'] for x in out),1),'%; changes a second median',sorted(x['per_s'] for x in out)[len(out)//2])
for k,l in(('open_in_pause',300),('shut_in_loud',450)): print(k,[(x['id'],x[k],x['pause' if 'pause' in k else 'loud']) for x in sorted(out,key=lambda x:-x[k]) if x[k]>l][:25])
print('fast',[(x['id'],x['per_s']) for x in sorted(out,key=lambda x:-x['per_s'])[:8]],'dead',[x['id'] for x in out if x['shapes']<3][:20])
