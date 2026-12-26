# fills report26.tpl from coverage.csv, defects.json, scenes.json, dropped26.md. usage: python3 report26.py <runFolder>
import json,csv,sys,collections
RUN=sys.argv[1];t=open('report26.tpl').read();D=json.load(open(RUN+'/defects.json'));C=list(csv.DictReader(open(RUN+'/coverage.csv')));SC=json.load(open('scenes.json'));ST=json.load(open('oldstate.json'))
c=collections.Counter(d['severity'] for d in D)
for k in('P2','P3','P4'): t=t.replace('@'+k+'@',str(c[k]))
K=[('sprite','figure paintings'),('face','speaking paintings with their mouths and lids'),('joint','different changes from one painting to the next'),('line','spoken lines, mouth timing'),('still','cutscene paintings'),('cuts','sets of cuts between paintings'),('background','backgrounds'),('close-up','close-ups'),('layer','room layers'),('depth','depth and sky masks'),('icon','bag icons'),('room','room states, each in two settings'),('moving','moving details'),('screen','interface screens'),('settings','setting checks')]
rows=['| units | total | ok | in a finding | unused | untested |','|---|---|---|---|---|---|'];T=collections.Counter()
for k,n in K:
    q=[r for r in C if r['unit'].split()[0]==k or k=='depth' and r['unit'].split()[0]=='mask'];v=collections.Counter(r['verdict'].split()[0].rstrip(':') for r in q)
    x=[len(q),v['ok'],v['defect'],v['unused'],v['untested']];rows.append(f'| {n} | '+' | '.join(f'{a:,}' for a in x)+' |')
    for i,a in enumerate(x):T[i]+=a
assert T[0]==len(C),(T,len(C));rows.append('| **all** | '+' | '.join(f'**{T[i]:,}**' for i in range(5))+' |')
b=collections.Counter(r['basis'] for r in C);nm=sum('no recording reached it' in r['verdict'] for r in C)
t=t.replace('@TOTAL@','\n'.join(rows)+f'\n\n{b["observed"]:,} looked at, {b["automated"]:,} measured only, {b["code"]:,} settled from the code. The untested ones are figure paintings that no recording showed (see below).')
t=t.replace('@NM@',f'{nm:,}').replace('@CARRY@',f"{sum('carried over' in r['how_reached'] for r in C):,}").replace('@DATE25@',f"{sum('carried over' in r['how_reached'] and r['checked_at']=='2026-12-25' for r in C):,}")
ad=[l.split() for l in open('artdiff.txt') if 'art/' in l];t=t.replace('@NEWST@',str(sum('art/stills/' in x[1] and x[0]!='D' for x in ad)))
t=t.replace('@OLD@','\n'.join(f"| {d['id']} | {d['severity']} | {ST[d['id']][0]} | {d['title']}: {ST[d['id']][1]} |" for d in D if d['id'] in ST))
o=[];SV=['P2','P3','P4']
for d in sorted(D,key=lambda d:(SV.index(d['severity']),d['id'] in ST,d['id'])):
    l=d['location'];new=d['id'] not in ST;kn=(' · already known as '+', '.join(d['known_as'])) if d.get('known_as') else ''
    o.append(f"### {d['id']} · {d['severity']} · {'new' if new else 'open since the last run'} · {d['title']}\n")
    if new:
        o.append(f"- **Where:** {l['place']}, chapter {l['chapter']}; `{l['subject']}`{kn}\n- **How to see it:** {' '.join(d['steps'])}\n- **What happens:** {d['actual']}\n- **Seen:** {d['frequency']}. {d['classification'].capitalize()}, {d['basis']}.\n- **Evidence:** {', '.join('`'+e+'`' for e in d['evidence'])}\n- **Cause:** {d['suspected_cause']}\n- **Fix ({d['effort']}):** {d['recommendation']}\n- **Fixed when:** {'; '.join(d['acceptance_criteria'])}.\n")
    else:
        o.append(f"- **Where:** {l['place']}, chapter {l['chapter']}; `{l['subject']}`{kn}\n- **What happens:** {d['actual']}\n- **Today:** {ST[d['id']][1]}\n- **Evidence:** {', '.join('`'+e+'`' for e in d['evidence'][:4])}\n- **Cause:** {d['suspected_cause']}\n- **Fix ({d['effort']}):** {d['recommendation']}\n- **Fixed when:** {'; '.join(d['acceptance_criteria'])}.\n")
t=t.replace('@FINDINGS@','\n'.join(o))
r=['| scene or room | joints | passed | worst |','|---|---|---|---|']
main='intro kiss pit cop copfloor cop2 copbed copguard copreturn guitarv gv guitar duarteines romance cabin bath sech3 clap vascostore thursday thu2 thu3 ending finale race finalerace lacdoor'.split()
for k in sorted(SC,key=lambda k:(main.index(k) if k in main else 99,k)):
    n,p,w=SC[k];r.append(f"| {k} | {n} | {p} | "+(f"`{w[1]}` > `{w[2]}` ({w[0]} px, {', '.join(w[3])})" if w else 'none failed')+' |')
t=t.replace('@SCENES@','\n'.join(r)).replace('@DROPPED@',open('dropped26.md').read().strip())
import re;assert not re.search(r'@[A-Z0-9]+@',t),re.findall(r'@[A-Z0-9]+@',t);open(RUN+'/report_2026-12-26.md','w').write(t);print(len(t),T)
