# usage: python3 cap_check.py dur.json run.json...   caption time on screen against the recording's length, gaps between lines, and the same effect twice within 10 s
import json,sys
D=json.load(open(sys.argv[1]))
for f in sys.argv[2:]:
    j=json.load(open(f)); t0=j['t0']; caps=j['cap']; L=j['lines']; n=0; bad=[]
    for i,c in enumerate(caps):
        if len(c)<2: continue
        line=[x for x in L if abs(x[1]-c[0])<120]
        if not line or line[0][0] not in D: continue
        end=caps[i+1][0] if i+1<len(caps) else None
        if end is None: continue
        n+=1; d=(end-c[0])/1000-D[line[0][0]]
        if d<0.0 or d>1.2: bad.append((line[0][0],round(d,2)))
    s=[(x[3]-t0,x[1][0]) for x in j['snd'] if x[0] in('sfx','sfxAt')]; rep=[(b,round(q/1000,1),round((t-q)/1000,1)) for k,(t,b) in enumerate(s) for q,c in s[:k] if b==c and t-q<10000]
    print(f.split('/')[-1],'captions',n,'off:',bad,'\n   twice in 10 s:',rep[:14])
