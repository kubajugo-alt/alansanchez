# usage: python3 coverage.py <repo> <workdir> <old coverage.csv> <base commit> <out.csv>   every unit with its verdict: takes the last register's rows, carries over what is unchanged since <base commit> (marked so), gives lines with new recordings, new texts and new sounds their own row; workdir holds lines.json, old/lines.json, newvoice.txt, trace_play.jsonl, ctx.jsonl, m_voice.json, sfx_all.json, rt/*.json, verd.json ({unit: [verdict, finding]})
import sys,json,re,csv,collections,glob,os,subprocess
R,W,OLD,BASE,OUT=sys.argv[1:6]; J=lambda f:json.load(open(W+'/'+f)); os.chdir(W)
changed=set(subprocess.run(['git','-C',R,'diff','--name-only',BASE,'HEAD','--','js','index.html','audio'],capture_output=True,text=True).stdout.split())
L={x['id']:x for x in J('lines.json')}; new={l.strip() for l in open('newvoice.txt')}; V=J('verd.json')
T=json.loads(open('trace_play.jsonl').readline()); heard={}
for i,ms,room,ch,ck in T['lines']: heard.setdefault(i,f"{room or 'opening'}, ch.{ch}, {ck}")
ctx={}
if os.path.exists('ctx.jsonl'):
    for l in open('ctx.jsonl'):
        q=json.loads(l)
        for i in q.get('said') or []:
            if isinstance(i,str): ctx.setdefault(i,f"{q['room']}, ch.{q['ch']}, state {q['snap']:03d}: {q['target']} ({q['verb']})")
rt={}
for f in glob.glob('rt/*.json'):
    for l in json.load(open(f))['lines']: rt.setdefault(l[0],os.path.basename(f)[:-5])
src={}
for n,l in enumerate(open(R+'/js/lines.js'),1):
    m=re.match(r"\s*(\w+): \['?\"?\w+",l)
    if m: src[m[1]]=n
old=list(csv.DictReader(open(OLD))); O={r['unit']:r for r in old}; out=[]; un=set(V['_unused'])
def put(u,p,h,at,b,v='ok',f=''):
    if u in V: v,f=V[u]
    out.append([u,p,h,at,b,v,f])
for i in L:
    u='line:'+i; at=f"js/lines.js:{src.get(i,'?')}; audio/voice/{i}.mp3"; o=O.get(u)
    if i in un: out.append([u,'-','never shown',at,'read (no trigger in the code reaches it)','unused','']); continue
    place=heard.get(i) or ctx.get(i) or (o['place'] if o else V['_place'].get(i,'read in the code'))
    how='; '.join(x for x in(('played today: new game to end' if i in heard else ''),('played today from a saved state' if i in ctx and i not in heard else ''),('heard today at real speed: '+rt[i] if i in rt else '')) if x) or 'read in the code (not reached in today\'s runs)'
    if i in new or not o:
        put(u,place,how,at,('observed at real speed; ' if i in rt else 'text and moment read; ')+'new take: recording automated (words by two recognisers where doubtful, loudness, peak, ends, pitch, mouth timing)')
    else:
        v,f=(o['verdict'],o['finding']) if u not in V else V[u]
        if v.startswith('defect') and f in V['_fixed']: v,f='ok',''
        out.append([u,place,how,at,('observed at real speed today; ' if i in rt else '')+'carried over from 25 December: text and recording unchanged since '+BASE,v,f])
sfx=J('sfx_all.json'); drop=set(V['_gone_sounds'])
def carry(r):
    v,f=r['verdict'],r['finding']; u=r['unit']
    if u in V: v,f=V[u]
    elif f in V['_fixed']: v,f='ok',''
    return v,f
seen=set()
for r in old:
    u=r['unit']; k=u.split(':')[0]
    if k in('line',): continue
    if k=='sound' and '@js/story/' in u or k=='sound' and '@js/' in u: continue
    if k in('soundfile','file set') and u.split(':')[1] in drop: continue
    if k=='text' and any(g in u for g in V['_gone_texts']): continue
    v,f=carry(r); out.append([u,r['place'],r['how_reached'],r['checked_at'],'carried over from 25 December (file unchanged since '+BASE+')' if not u.startswith('fact') else 'read again against the new lines',v,f]); seen.add(u)
oldsound={(r['unit'].split(':')[1].split('@')[0],r['unit'].split('@')[1].split(':')[0]) for r in old if r['unit'].startswith('sound:') and '@js/' in r['unit']}
played={s[1][0] for s in T['snd'] if s[0] in('sfx','sfxAt') and s[1]}
for f in glob.glob('rt/*.json'): played|={s[1][0] for s in json.load(open(f))['snd'] if s[0] in('sfx','sfxAt') and s[1]}
for e,sites in sorted(sfx.items()):
    if e.startswith('amb_'): continue
    for q in sorted(set(sites)):
        u=f'sound:{e}@{q}'; same=(e,q.split(':')[0]) in oldsound
        put(u,'see the code place','triggered in today\'s runs' if e in played else 'read in the code',q,('carried over: call known from 25 December' if same and q.split(':')[0] not in changed else 'call read; file unchanged' if same else 'call read today; file automated'))
nice={'#dialog.open button':'choice','#toast':'notice','#card':'chapter card','#clock':'clock','#closeup:not(.hidden)':'document','#hover':'name under the pointer'}
have={re.sub(r'\W+','',u.lower())[-60:] for u in seen}
for s,v in T['text'].items():
    for t,a in v.items():
        t=re.sub(r'\s+',' ',t).strip(); u=f"text:{nice.get(s,s.strip('#'))}:{t[:110]}"
        if t and u not in seen and u not in O: seen.add(u); put(u,f"{a[0] if a else ''}",'played today: new game to end',s,'read as shown')
for u,p,at,b in V['_extra']: put(u,p,'today',at,b)
with open(OUT,'w',newline='') as f:
    w=csv.writer(f); w.writerow('unit place how_reached checked_at basis verdict finding'.split()); w.writerows(out)
c=collections.OrderedDict()
for r in out: c.setdefault(r[0].split(':')[0].split('@')[0],collections.Counter())[r[5].split(' ')[0]]+=1
print(len(out)); [print(k,dict(v)) for k,v in c.items()]
nh=[i for i in L if i not in heard and i not in ctx and i not in rt and i not in un]; print('not reached today',len(nh),'of them new',[i for i in nh if i in new]); open('notheard.txt','w').write('\n'.join(nh))
print('carried over', sum('carried over' in r[4] for r in out))
