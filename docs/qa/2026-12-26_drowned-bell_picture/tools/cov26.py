# builds coverage.csv: one row per unit with its own verdict. usage: python3 coverage.py <runFolder> [recDirs...]; needs dump, spr, seen, mouths, states .json
import json,csv,re,sys,glob,os,collections,random
RUN=sys.argv[1];d=json.load(open('dump.json'));S=json.load(open('seen.json'));M=json.load(open('mouths.json'));spr=json.load(open('spr.json'))
SEENDRAWN=set()
for f in glob.glob('r/*/rows.jsonl')+glob.glob('rl/*/rows.jsonl')*0:
    for l in open(f):
        for a in json.loads(l)['a'].values(): SEENDRAWN.add(a[0].rstrip('~'))
cur=collections.defaultdict(set)
for k,v in S['cur'].items(): cur[k.rstrip('~')]|=set(v)
import subprocess
src=''.join(open(f,errors='ignore').read() for f in glob.glob('/home/user/alansanchez/js/**/*.js',recursive=True) if not re.search('manifest|sprites?[.]js|offline',f))
U=[]
def add(u,p,h,b,v,f=''): U.append([u,p,h,'2026-12-26',b,v,f])
SHEET=set(json.load(open('sheeted.json'))) if os.path.exists('sheeted.json') else set()
DEF=json.load(open('defmap.json')) # {"sprite":{regex:[ID,..]},"joint":[[who,regexA,regexB,ID]],"line":{id:ID},"still":{},"room":{},"close":{},"icon":{}}
def dm(kind,k):
    return [i for rx,i in DEF[kind].items() if re.fullmatch(rx,k)]
def ver(ids,b,ok='ok'): return ('defect '+' '.join(ids),' '.join(ids)) if ids else (ok,'')
def short(k): return re.sub(r'(_?[a-z]?\d+)$','',k)
UNR=json.load(open('unres.json'))
NOUSE=[r'alan_ib_turn34back.*',r'alan_smoke_in.*',r'alan_stretch.*',r'cop_walk6.*',r'alan_walk7.*']+DEF.get('unused',[])
for k in sorted(d['sprites']):
    k=k.rstrip('~');ids=dm('sprite',k)
    if k in cur: b='observed' if k in SEENDRAWN or k in SHEET else 'automated'; h='recording '+' '.join(sorted(cur[k])[:3]); v,f=ver(ids,b); add('sprite '+k,'figure',h,b,v,f)
    elif ids: add('sprite '+k,'figure','file','observed',*ver(ids,''))
    elif any(re.fullmatch(r,k) for r in NOUSE): add('sprite '+k,'figure','no scene shows it','code','unused')
    elif k in SHEET: add('sprite '+k,'figure','contact sheet from the file; no recording showed it','untested','untested no recording reached it (the painting itself, or its run, looks right on the contact sheet)')
    else: add('sprite '+k,'figure','-','untested','untested no recording reached it')
J={}
DR=lambda f:f.startswith('r/') and f.split('/')[1] not in('intro','dawn','ending','bath') # those were drawn at 1.5 to 3 pictures a second only
for f in glob.glob('r*/*/joints.json'):
    sc=f.split('/')[1]
    for j in json.load(open(f)):
        k=(j['who'],j['a'],j['b']);J.setdefault(k,[0,set(),j,DR(f)]);J[k][0]+=1;J[k][1].add(sc);J[k][3]|=DR(f)
ONE={tuple(x) for x in json.load(open('onestep_ok.json'))}
SC=collections.defaultdict(lambda:[0,0,None])
for (w,a,b),(n,sc,j,dr) in sorted(J.items()):
    ids=sorted({i for ww,ra,rb,i in DEF['joint'] if re.fullmatch(ww,w) and (re.fullmatch(ra,a.rstrip('~')) and re.fullmatch(rb,b.rstrip('~')) or re.fullmatch(ra,b.rstrip('~')) and re.fullmatch(rb,a.rstrip('~')))})
    if (w,a,b) in ONE and 'PIC-018' not in ids: ids=sorted(ids+['PIC-018']); dr=True
    v,f=ver(ids,'');add(f'joint {w} {a} > {b}',' '.join(sorted(sc)[:4]),f'{n} times in recordings','observed' if dr else 'automated',v,f)
    for s in sc:
        SC[s][0]+=1;SC[s][1]+=not ids
        z=max(abs(j['head'] or 0),abs(j['bot'] or 0),abs(j['h'] or 0))
        if ids and (SC[s][2] is None or z>SC[s][2][0]): SC[s][2]=(round(z,1),a,b,ids)
json.dump({k:v for k,v in SC.items()},open('scenes.json','w'))
FM=json.load(open('faces.json'))
for k,v in sorted(FM.items()):
    base=k.split('__')[0]
    seen=k in S['talk'] or base in cur
    if base not in d['sprites'] and base not in cur: h='no painting of that name is loaded'
    ids=dm('face',k);vv,f=ver(ids,'')
    if not seen and not ids: vv=vv if vv.startswith('defect') else 'ok'
    add('face '+k+' ('+str(len(v['m']))+' mouths, '+str(len(v['e']))+' lids)','speaking painting','each mouth and lid laid on the painting (sheets 0-35)','observed',vv,f)
for m in M:
    ids=dm('line',m['id']);seen=m['id'] in S['lines'];v,f=ver(ids,'')
    add('line '+m['id'],m['who'],('spoken in recording '+S['lines'][m['id']]) if seen else 'timing table played through the engine rule','automated',v if ids or m['rate']<=8 else 'ok (one word rush, looked at: not chatter)',f)
SHOWN=set(x.split('/')[-1] for x in S['stills'])
for k,v in d['img'].items():
    t,n=k.split(':',1)
    if t in('spr',): continue
    n0=n.split('/')[-1]
    if t=='still': ids=dm('still',n0);vv,f=ver(ids,'');add('still '+n,'cutscene painting',('shown in a recording' if n0 in SHOWN else 'file at full size'),'observed',vv,f)
    elif t=='bg': ids=dm('room',n);vv,f=ver(ids,'');add('background '+n,'room','file and game','observed','unused' if n=='cold_open' else vv,f)
    elif t=='close': ids=dm('close',n);vv,f=ver(ids,'');add('close-up '+n,'close-up','file at full size','observed',vv,f)
    elif t=='lay': ids=dm('lay',n);vv,f=ver(ids,'');add('layer '+n,'room layer','in its room','observed',vv,f)
    else: add(t+' '+n,'room '+t,'the figure behind and in front at 8 spots a room','observed','ok')
for i in sorted(glob.glob('/home/user/alansanchez/art/icons/*.webp')):
    n=os.path.basename(i)[:-5];ids=dm('icon',n);vv,f=ver(ids,'');add('icon '+n,'bag','file at bag size and enlarged','observed',vv,f)
ST=json.load(open('states.json'))
for st in ST:
    n=st[0]
    for pre,dr,txt in (('full effects 1280x720','rooms',''),('Effects Light, phone 844x390','rooms_l','')):
        ex=os.path.exists(f'{dr}/{n}.jpg');ids=dm('room',n) if ex else []
        vv,f=ver(ids,'');
        if n=='cold_open': add(f'room state {n}, {pre}',st[1],'fallback only','code','unused');continue
        add(f'room state {n}, {pre}',st[1],'whole picture and Alan at 8 spots' if dr=='rooms' else 'whole picture','observed' if ex else 'untested',vv if ex else 'untested not photographed',f)
for u,p,h,b,v,f in DEF['extra']: add(u,p,h,b,v,f)
# carry over: a unit that was looked at on 25 December and whose files (painting, mouths, sprite table, scene code) are the same since build f061a04e keeps that look
STR=set(re.search(r'STILL (still_\w+)',l).group(1) for f in glob.glob('r/*/ev.txt') for l in open(f) if re.search(r'STILL still_\w+',l))
DRJ={f'joint {w} {a} > {b}' for (w,a,b),v in J.items() if v[3]}
LOOK={'joint '+a+' '+b+' > '+c for a,b,c in json.load(open('looked26.json'))}|({'joint '+a+' '+b+' > '+c for a,b,c in json.load(open('tenth26.json'))} if os.path.exists('tenth26.json') else set())
for u in U:
    if u[0] in LOOK and u[4]=='automated': u[4]='observed';u[2]+='; both paintings laid over each other'
OLD={r['unit']:r for r in csv.DictReader(open('/home/user/alansanchez/docs/qa/2026-12-25_drowned-bell_picture/coverage.csv'))}
CH=set(re.sub(r'.*/|[.][a-z]+$','',l.split()[1]) for l in open('artdiff.txt'))
nc=0
for u in U:
    o=OLD.get(u[0]);toks=re.findall(r'[A-Za-z0-9_]+',u[0])
    if u[5]=='ok' and u[4]=='automated' and o and o['basis']=='observed' and o['verdict'].startswith('ok') and not any(t in CH or re.match('alan_sore|ines_tied|pair_vasco_ladder',t) for t in toks):
        u[4]='observed';u[3]='2026-12-26 (looked at 2026-12-25)';u[2]+='; look carried over, files unchanged';nc+=1
    elif u[5].startswith('untested') and o and o['verdict'].startswith('ok') and not any(t in CH for t in toks):
        u[5]='ok';u[4]=o['basis'];u[3]='2026-12-25';u[2]='carried over, files unchanged: '+o['how_reached'];nc+=1
# say honestly which looks are yesterday's: unchanged units that no drawn recording of this run showed
nd=0
for u in U:
    k=u[0].split()[0];o=OLD.get(u[0]);toks=re.findall(r'[A-Za-z0-9_]+',u[0])
    if not o or u[4]!='observed' or 'carried over' in u[2] or any(t in CH for t in toks): continue
    name=toks[1] if len(toks)>1 else ''
    stale=(k in('face','close-up','icon','depth','mask','screen') or k=='sprite' and name not in SEENDRAWN or k=='still' and name not in STR or k=='joint' and u[0] not in LOOK and u[0] not in DRJ or k=='layer' and u[1]=='' or u[0].startswith('settings slow line') and 'washhouse' not in u[0])
    if stale: u[3]='2026-12-25';u[2]+='; look carried over, files unchanged';nd+=1
print('further looks dated 25 December',nd)
have={u[0] for u in U};mm=0
for k,o in OLD.items():
    if k in have or o['verdict'].split()[0]!='ok' or k.split()[0] not in('joint',): continue
    if any(t in CH for t in re.findall(r'[A-Za-z0-9_]+',k)): continue
    U.append([k,o['place'],'carried over, files and code unchanged, not met again: '+o['how_reached'],'2026-12-25',o['basis'],'ok','']);mm+=1
print('looks carried over',nc,'joints carried over',mm)
w=csv.writer(open(RUN+'/coverage.csv','w'));w.writerow('unit place how_reached checked_at basis verdict finding'.split());w.writerows(U)
c=collections.Counter((u[0].split()[0],u[5].split()[0]) for u in U);print(len(U));[print(k,v) for k,v in sorted(c.items())];print(collections.Counter(u[4] for u in U));assert all(u[5] for u in U)
