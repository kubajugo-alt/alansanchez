# collects every painting, still, line and room that the recordings showed. usage: python3 seen.py recDir... -> seen.json
import json,sys,collections
cur=collections.defaultdict(set);talk=collections.defaultdict(set);st=set();lines={};rooms=set();jn={}
for D in sys.argv[1:]:
    n=0;p={}
    for l in open(D+'/rows.jsonl'):
        r=json.loads(l)
        if r.get('s'): st.add(str(r['s'][0] if isinstance(r['s'],list) else r['s']))
        for w,a in (r.get('a') or {}).items():
            cur[a[0]].add(D.split('/')[-1])
            if p.get(w) and p[w]!=a[0]: n+=1
            p[w]=a[0]
            if len(a)>14 and a[14]: talk[a[0]].add(str(a[14]))
        if r.get('l'): lines.setdefault(r['l'] if isinstance(r['l'],str) else r['l'][0],D.split('/')[-1])
    jn[D.split('/')[-1]]=n
    for l in open(D+'/ev.txt'):
        q=l.split()
        if len(q)>2 and q[1]=='ROOM': rooms.add(q[2])
        if len(q)>2 and q[1]=='STILL': st.add(q[2])
json.dump(dict(cur={k:sorted(v) for k,v in cur.items()},talk={k:sorted(v) for k,v in talk.items()},stills=sorted(st),lines=lines,rooms=sorted(rooms),joints=jn),open('seen.json','w'))
print(len(cur),'paintings',len(talk),'talked in',len(st),'stills',len(lines),'lines',len(rooms),'rooms',jn)
