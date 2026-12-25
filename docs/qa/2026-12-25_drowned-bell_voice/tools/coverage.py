# usage: python3 coverage.py <workdir> <verdicts.json> <coverage.csv>   builds the list of every unit (lines, texts, facts, sounds, music, rooms' sound, changes between them) with its verdict; verdicts.json = {"unit": [verdict, finding]}
import sys,json,re,csv,collections,random
W,V,O=sys.argv[1:4]; R='/home/user/alansanchez/'
J=lambda f:json.load(open(W+'/'+f))
L=J('lines.json'); U=J('usage_real.json'); M={x['id']:x for x in J('m_voice.json')}; D=json.load(open(V))
heard=collections.OrderedDict(); snd=collections.defaultdict(list); text=collections.defaultdict(dict)
names=['play']+[l.split()[1] for l in open(W+'/smoke.log') if re.match('(PASS|FAIL) ',l)]
rows=[json.loads(l) for l in open(W+'/trace_play.jsonl')]+[json.loads(l) for l in open(W+'/trace_smoke.jsonl')]
rt=json.load(open(W+'/rt_heard.json')) if __import__('os').path.exists(W+'/rt_heard.json') else {}
for n,T in zip(names+['?']*99,rows):
    for i,ms,room,ch,ck in T['lines']: heard.setdefault(i,(n,room,ch,ck))
    for s in T['snd']: snd[(s[0],str(s[1][0]) if s[1] else '')].append((n,s[4],s[5],s[2]))
    for s,v in T['text'].items():
        for t,a in v.items(): text[s].setdefault(re.sub(r'\s+',' ',t).strip(),(n,)+tuple(a))
import os
for f,who in (('ctx.jsonl','saved state '),('ctxfail.jsonl','saved state '),('../qa_play/out/table.jsonl','table of qa-play, state ')): # lines heard in saved states
    if os.path.exists(W+'/'+f):
        for l in open(W+'/'+f):
            try: q=json.loads(l)
            except ValueError: continue
            for i in q.get('said') or []:
                if isinstance(i,str): heard.setdefault(i,(who+f"{q['snap']:03d}",q.get('room') or q.get('from'),q['ch'],f"{q['target']}: {q['verb']}"))
asr={}
for f in ('diff.tsv','diff_small.tsv'):
    try:
        for l in open(W+'/'+f): s,i,c,d=l.rstrip('\n').split('\t'); asr[i]=(float(s),d)
    except FileNotFoundError: pass
unused=set(D['_unused']); src={}
for n,l in enumerate(open(R+'js/lines.js'),1):
    m=re.match(r"\s*(\w+): \['?\"?\w+",l)
    if m: src[m[1]]=n
out=[]
def add(u,p,h,at,b,v=None,f=''):
    if u in D: v,f=D[u]
    out.append([u,p,h,at,b,v or 'ok',f])
for x in L:
    i=x['id']; u='line:'+i; at=f"js/lines.js:{src.get(i,'?')}; audio/voice/{i}.mp3"
    if i in unused: out.append([u,'-','never shown',at,'read (no trigger in the code reaches it)','unused','']); continue
    h=heard.get(i); use=[q for q in U.get(i,[]) if 'core.js' not in q or len(U[i])<2][:2]
    if h: place=f"{h[1] or 'opening'}, ch.{h[2]}, {h[3]}"; how='played: '+('new game to end' if h[0]=='play' else h[0] if 'state' in h[0] else '?scene='+h[0])
    else: place=', '.join(q.split('/')[-1] for q in use) or 'built name'; how='read in the code (not reached in the traced runs)'
    b='text and moment read; recording automated (words, loudness, peak, ends)'
    if i in rt: how+='; heard at real speed: ?scene='+rt[i]; b='observed at real speed; recording automated'
    if i in asr and asr[i][0]>=.3 and u not in D: add(u,place,how,at,b,'untested words not settled by speech recognition: listen','')
    else: add(u,place,how,at,b)
nice={'#dialog.open button':'choice','#toast':'notice','#card':'chapter card','#clock':'clock','#closeup:not(.hidden)':'document','#hover':'name under the pointer'}
seen=set()
for s,v in text.items():
    for t,a in v.items():
        k=nice.get(s,s.strip('#')); u=f"text:{k}:{t[:110]}"
        if t and u not in seen: seen.add(u); add(u,f"{a[1] or 'title'}, ch.{a[2]}, {a[3]}",'played: '+a[0],s,'read as shown')
for k,f,n,t in J('texts.json'):
    u=f"text:{k}:{t[:110]}"
    if u not in seen: seen.add(u); add(u,f.split('/')[-1],'read in the code',f"{f}:{n}",'read')
for i,t in J('labels.json').items() if isinstance(J('labels.json'),dict) else J('labels.json'):
    u=f"text:choice label:{i}:{str(t)[:90]}"
    if u not in seen: seen.add(u); add(u,'menus of choices','read against its line','js/story/core.js S.LABELS','read')
for u,p,at in D['_texts']: add('text:'+u,p,'read in the code',at,'read')
for u,p,at in D['_facts']: add('fact:'+u,p,'read against every line that names it, in every order the game allows',at,'read')
used=J('sfx_used.json'); ms={x['id']:x for x in J('m_sfx.json')}
for e,sites in sorted(used.items()):
    t=snd.get(('sfx',e),[])+snd.get(('sfxAt',e),[])
    for q in (sites if isinstance(sites,list) else [sites]): add(f"sound:{e}@{str(q)[:60]}",', '.join(sorted({f'{a[1]}' for a in t})[:4]) or '-','triggered in the traced runs' if t else 'read in the code',str(q),'call read; file automated')
for e in D['_unused_sounds']: out.append([f"soundfile:{e}",'-','never asked for',f"audio/sfx/{e}.mp3",'read','unused',''])
for u,p,at,b in D['_music']: add(u,p,'room settings read; changes logged in the traced runs',at,b)
with open(O,'w',newline='') as f:
    w=csv.writer(f); w.writerow('unit place how_reached checked_at basis verdict finding'.split()); w.writerows(out)
c=collections.Counter((r[0].split(':')[0].split('@')[0],r[5].split(' ')[0]) for r in out); print(len(out)); [print(k,v) for k,v in sorted(c.items())]
nh=[x['id'] for x in L if x['id'] not in heard and x['id'] not in unused]; print('not heard in traces',len(nh)); open(W+'/notheard.txt','w').write('\n'.join(nh))
