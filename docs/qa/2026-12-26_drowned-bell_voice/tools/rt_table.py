# usage: python3 rt_table.py run.json [from_s] [to_s]   what rt.mjs recorded, merged in time order: lines, sounds, paintings, captions over a head
import json,sys
j=json.load(open(sys.argv[1])); t0=j['t0']; a=float(sys.argv[2]) if len(sys.argv)>2 else 0; b=float(sys.argv[3]) if len(sys.argv)>3 else 1e9
R=[(x[1],'LINE',x[0]) for x in j['lines']]
for s in j['snd']:
    if s[0] in('playVoice','stopVoice','setRoom'): continue
    R.append((s[3],s[0],' '.join(str(q) for q in s[1])[:70]))
R+=[(x[0],'pic',f"{x[1]}={x[2]}") for x in j['fr']]
R+=[(x[0],'OVER',' '.join(map(str,x[1:]))) for x in j['over']]
for x in j.get('vo',[]):
    if x[1]=='voice': R.append((x[0],'voice','on' if x[2] else 'off'))
import re
P=lambda k:re.sub(r'\d+$','',k)
cur={}
for t,k,v in sorted(R):
    if k=='pic' and v.startswith('still='): k='PAINTING'
    if k=='pic':
        w,p=v.split('=',1); o=cur.get(w,''); cur[w]=p
        if not p or P(p)==P(o) or (not o and P(p)==P(cur.get(w+'!',''))): 
            if p: cur[w+'!']=p
            continue
        cur[w+'!']=p
    elif k in('sfx','sfxAt','LINE'): v+='   ['+' '.join(q for a,q in cur.items() if q and a in('alan',))+']'
    s=(t-t0)/1000
    if a<=s<=b: print(f"{s:7.2f} {k:9} {v}")
