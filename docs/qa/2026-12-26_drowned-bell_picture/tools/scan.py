# faults of movement in a recording: a standing picture flashed between two walks, jumps, flips without a turn, the same person twice,
# lines spoken in a painting without a mouth, long see-through dissolves. usage: python3 scan.py <recDir>... (needs dump.json, spr of FACES)
import json,sys,subprocess,re,collections
FM=json.loads(subprocess.check_output(['node','-e',"const D=require('./load.cjs');const o={};for(const k in D.FACES)o[k]=D.FACES[k].ok===true?D.FACES[k].mouths.length:0;console.log(JSON.stringify(o))"]))
LN=json.loads(subprocess.check_output(['node','-e',"const D=require('./load.cjs');const o={};for(const k in D.LINES)o[k]=D.LINES[k][0];console.log(JSON.stringify(o))"]))
W=lambda k:bool(re.search(r'walk|_w24|_w\d',k)) and 'start' not in k and 'stop' not in k
SP={'alan':'ALAN'}
for D in sys.argv[1:]:
    R=[json.loads(l) for l in open(D+'/rows.jsonl')];out=[]
    runs=collections.defaultdict(list);noM=collections.Counter();noL={};spk=collections.Counter()
    pv=None
    for r in R:
        cover=r['f']>.9 or (r['s'] and r['s'][1]>.95)
        for w,a in r['a'].items():
            L=runs[w]
            if L and L[-1][0]==a[0] and L[-1][5]==r['r'] and r['t']-L[-1][2]<80: L[-1][2]=r['t']
            else: L.append([a[0],r['t'],r['t'],cover,a[1],r['r'],a[13],a[7]])
            if pv and pv['r']==r['r'] and r['t']-pv['t']<80 and w in pv['a'] and not cover:
                b=pv['a'][w];dx,dy=a[10]-b[10],a[11]-b[11]
                if abs(dx)>14 or abs(dy)>9: out.append((r['t'],'JUMP',w,b[0],a[0],round(dx),round(dy),'fade',a[7]))
                if a[0]==b[0] and a[1]!=b[1] and not re.search('front|back',a[0]): out.append((r['t'],'FLIP',w,a[0],'fade',a[7]))
                if abs(a[12]/max(1,b[12])-1)>.03 : out.append((r['t'],'SIZE',w,b[0],a[0],b[12],a[12]))
        al=r['a'].get('ALAN')
        if al and al[0].startswith('pair_') and not cover:
            for w in r['a']:
                if w!='ALAN' and w in al[0]: out.append((r['t'],'TWICE',w,al[0]))
        if r['l'] and not cover:
            who=LN.get(r['l'],'')
            if who and who!='narr':
                act='ALAN' if who=='alan' else next((w for w in r['a'] if w==who or w=='npc_'+who),None)
                cur=None
                if act and act in r['a']: cur=r['a'][act][0]
                k=(al[0]+'__'+who) if al and (al[0]+'__'+who) in FM else None
                has=(FM.get(k) if k else None) or (FM.get(cur) if cur else None)
                if not has and not(al and al[0].startswith('pair') and FM.get(al[0]) and who=='alan'):
                    q=(r['l'],cur or (al and al[0]+' (no actor)'));noM[q]+=1;noL.setdefault(q,r['t'])
        pv=r
    for w,L in runs.items():
        for a,b,c in zip(L,L[1:],L[2:]):
            if W(a[0]) and W(c[0]) and not W(b[0]) and b[2]-b[1]<330 and not b[3] and a[5]==c[5]: out.append((b[1],'HICCUP',w,a[0],b[0],c[0],'ms',b[2]-b[1]+33,'turn' if a[6]!=c[6] else 'same dir'))
        for a,b in zip(L,L[1:]):
            if a[2]-a[1]<120 and False: pass
    last={}
    out.sort();c=collections.Counter(o[1] for o in out);print('==',D,len(R)/30,'s',dict(c))
    seen=collections.Counter()
    for o in out:
        k=(o[1],o[2],o[3] if o[1]!='JUMP' else o[2]);seen[k]+=1
        if seen[k]<=(6 if o[1]=='HICCUP' else 2): print('  ',*o)
    for (l,cur),n in noM.most_common(60):
        if n>=8: print('   NOMOUTH',l,cur,f'{n/30:.1f}s at {noL[(l,cur)]}')
