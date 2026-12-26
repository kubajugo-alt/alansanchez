# usage: python3 capv.py run.json...   (run beside lines.json) from rt.mjs runs: each caption against its voice: characters a second, voice late, caption gone before or long after the voice
import json,re,sys
L={x['id']:x['text'] for x in json.load(open('lines.json'))}
for f in sys.argv[1:]:
    j=json.load(open(f)); vo=j['vo']; caps={}; cur=None; voice=[]; on=None
    for t,k,v in vo:
        if k=='cap':
            if cur and caps[cur][1] is None: caps[cur][1]=t
            cur=v
            if v: caps[v]=[t,None]
        else:
            if v: on=t
            elif on: voice.append((on,t)); on=None
    bad=0
    for i,(a,b) in caps.items():
        if not b: continue
        txt=re.sub(r'\[[^\]]*\]\s*','',L.get(i,'')); v=[(x,y) for x,y in voice if x<b-30 and y>a+30]; d=(b-a)/1000
        ve=b-v[-1][1] if v else None; vs=v[0][0]-a if v else None
        if len(txt)/d>17 or ve is None or ve<-60 or ve>900 or vs>400: bad+=1; print('  ',i,'s',round(d,2),'cps',round(len(txt)/d,1),'lag',vs,'after',ve)
    print(f,'captions',len(caps),'odd',bad,'lines',len(j['lines']),'errors over',len(j['over']))
