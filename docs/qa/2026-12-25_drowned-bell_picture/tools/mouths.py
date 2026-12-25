# mouth timing of every voiced line, as the engine plays it (js/engine/faces.js clean()): changes a second, shut at the end,
# m/b/p in the text against shut shapes, long holds. usage: python3 mouths.py -> mouths.json + the odd ones
import json,subprocess,re
D=json.loads(subprocess.check_output(['node','-e',"const D=require('./load.cjs');console.log(JSON.stringify({L:D.LIPSYNC,N:D.LINES}))"]))
L=D['L'];N=D['N'];out=[]
def clean(c,d):
    o=[]
    for k,(t0,v) in enumerate(c):
        t1=c[k+1][0] if k+1<len(c) else d
        if o and o[-1][1]==v: continue
        if o and t1-t0<(.05 if v=='A' else .07) and k+1<len(c): continue
        o.append((t0,v))
    return o
for w,S in L.items():
    for i,(d,c) in S.items():
        q=clean(c,d);ch=len(q)-1
        # busiest second
        ts=[t for t,_ in q[1:]];mx=max([sum(1 for u in ts if t<=u<t+1) for t in ts] or [0])
        seg=[(v,(q[k+1][0] if k+1<len(q) else d)-t) for k,(t,v) in enumerate(q)]
        tail=seg[-1][1] if seg[-1][0] in 'XA' else 0
        oh=max([s for v,s in seg if v not in 'XA'] or [0]);sh=max([s for k,(v,s) in enumerate(seg) if v in 'XA' and 0<k<len(seg)-1] or [0])
        lead=seg[0][1] if seg[0][0] in 'XA' else 0
        txt=N.get(i,['',''])[1] if i in N else None
        lips=len(re.findall(r'[mbp]+',(txt or '').lower()));shut=sum(1 for v,_ in seg if v in 'XA')
        o=sum(s for v,s in seg if v not in 'XA')/d if d else 0
        out.append(dict(who=w,id=i,d=d,ch=ch,rate=round(ch/d,1) if d else 0,busy=mx,last=seg[-1][0],tail=round(tail,2),openhold=round(oh,2),shutmid=round(sh,2),lead=round(lead,2),openshare=round(o,2),lips=lips,shut=shut,intext=txt is not None,cues=len(c)))
json.dump(out,open('mouths.json','w'))
if __name__=='__main__':
    n=len(out);print(n,'lines')
    P=lambda name,f:print(name,len(X:=[x for x in out if f(x)]),[(x['id'],x['rate'],x['busy'],x['tail'],x['openhold'],x['shutmid'],x['openshare']) for x in X][:14])
    P('rate>8',lambda x:x['rate']>8);P('busiest second>10',lambda x:x['busy']>10)
    P('not shut at end',lambda x:x['last'] not in 'XA');P('open hold>.9s',lambda x:x['openhold']>.9);P('shut in the middle>1.2',lambda x:x['shutmid']>1.2)
    P('lead>.6',lambda x:x['lead']>.6);P('open share<.35',lambda x:x['openshare']<.35);P('open share>.95',lambda x:x['openshare']>.95)
    P('never shut, m/b/p>=3',lambda x:x['shut']<=1 and x['lips']>=3);P('shut far fewer than m/b/p',lambda x:x['lips']>=6 and x['shut']<x['lips']*.35);P('not in text',lambda x:not x['intext'])
    P('single cue',lambda x:x['cues']<3)
    import collections
    miss=[k for k in N if not any(k in S for S in L.values())];print('lines without timing',len(miss),collections.Counter(N[k][0] for k in miss).most_common(20));print(sum(x['rate'] for x in out)/n)
