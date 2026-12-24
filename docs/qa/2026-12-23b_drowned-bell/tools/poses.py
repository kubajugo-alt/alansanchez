# Usage: python3 poses.py <log.txt of watch_scene.js> ... : body-pose changes per spoken line
import re,sys
for f in sys.argv[1:]:
    L=open(f).read().splitlines(); cur=None; t0=0; rows=[]; sw={}
    for l in L:
        m=re.match(r'\s*(\d+)\s+(\S+)\s*(.*)',l)
        if not m: continue
        t=int(m[1])/1000
        if m[2] in('LINE','END'):
            if cur: rows.append((cur,t-t0,dict(sw)))
            cur=m[3][:60]; t0=t; sw={}
        elif m[2]=='frame':
            q=re.match(r'(\S+) (\S+) -> (\S+)',m[3])
            if q:
                a,b=re.sub(r'_lu_.*','_run',q[2]),re.sub(r'_lu_.*','_run',q[3])
                if a!=b: sw.setdefault(q[1],[]).append(b)
    print('##',f)
    for c,d,s in rows: print(f"{d:5.1f}s {c} | "+'; '.join(f"{k}:{len(v)} [{' '.join(v)[:140]}]" for k,v in s.items()))
