# fills report.tpl from coverage.csv, defects.json, scenes.json, dropped.md. usage: python3 report.py <runFolder>
import json,csv,sys,collections
RUN=sys.argv[1];t=open('report.tpl').read();D=json.load(open(RUN+'/defects.json'));C=list(csv.DictReader(open(RUN+'/coverage.csv')));SC=json.load(open('scenes.json'))
c=collections.Counter(d['severity'] for d in D);t=t.replace('@P3@',str(c['P3'])).replace('@P4@',str(c['P4']))
K=[('sprite','figure paintings'),('face','speaking paintings with their mouths and lids'),('joint','different changes from one painting to the next'),('line','spoken lines, mouth timing'),('still','cutscene paintings'),('background','backgrounds'),('close-up','close-ups'),('layer','room layers'),('depth','depth and sky masks'),('icon','bag icons'),('room','room states, each in two settings'),('moving','moving details'),('screen','interface screens'),('settings','setting checks')]
rows=['| units | total | ok | in a finding | unused | untested |','|---|---|---|---|---|---|'];T=collections.Counter()
for k,n in K:
    q=[r for r in C if r['unit'].split()[0]==k or k=='depth' and r['unit'].split()[0]=='mask'];v=collections.Counter(r['verdict'].split()[0].rstrip(':') for r in q)
    x=[len(q),v['ok'],v['defect'],v['unused'],v['untested']];rows.append(f'| {n} | '+' | '.join(f'{a:,}' for a in x)+' |')
    for i,a in enumerate(x):T[i]+=a
assert T[0]==len(C);rows.append('| **all** | '+' | '.join(f'**{T[i]:,}**' for i in range(5))+' |')
b=collections.Counter(r['basis'] for r in C);nm=sum('no recording reached it' in r['verdict'] for r in C)
t=t.replace('@TOTAL@','\n'.join(rows)+f'\n\n{b["observed"]:,} looked at, {b["automated"]:,} measured only, {b["code"]:,} settled from the code. The untested ones are almost all figure paintings that no recording showed (see below).')
t=t.replace('@RANDOM@','117 of 1,179 joints passed by measure. 9 of them changed the whole pose in one step, which the measure had let through. I added that test and ran it over everything: 183 suspects, all looked at, 24 of them explained by the pit\'s edge or by a cutscene painting in between, 159 left (PIC-018).')
t=t.replace('@GAPS@',f'''- {nm:,} figure paintings that no recording showed in motion. I saw them, or every few of a long run, only on contact sheets, where they look right. Most seem to be older versions of the bath, the undressing and the two visits, kept as spares (a guess: they are still named in the code). They cost download size if nothing uses them.
- The pit with Effects Light and calm motion only up to the shirt; the catch, the turn and the climbs with Full effects only.
- The slow line in nine places at 4 Mbit/s. No real phone, no Safari, no Firefox: the phone was a small window (844x390) in Chromium.
- People's idles and gestures in the rooms were recorded with the default settings and mostly measured, not watched. Light and calm motion: ten scenes, and one still view of each room.
- Real-time smoothness: the machine was shared (load 4 to 17), so no statement about frame rate.
- The words of the lines (qa-voice) and the pigeons on the side of the tram (TDB-052), which did not come up.''')
o=[]
for d in D:
    o.append(f"### {d['id']} · {d['severity']} · {d['title']}\n")
    l=d['location'];kn=(' · already known as '+', '.join(d['known_as'])) if d.get('known_as') else ''
    o.append(f"- **Where:** {l['place']}, chapter {l['chapter']}; `{l['subject']}`{kn}\n- **How to see it:** {' '.join(d['steps'])}\n- **What happens:** {d['actual']}\n- **Seen:** {d['frequency']}. {d['classification'].capitalize()}, {d['basis']}.\n- **Evidence:** {', '.join('`'+e+'`' for e in d['evidence'])}\n- **Cause:** {d['suspected_cause']}\n- **Fix ({d['effort']}):** {d['recommendation']}\n- **Fixed when:** {'; '.join(d['acceptance_criteria'])}.\n")
t=t.replace('@FINDINGS@','\n'.join(o))
r=['| scene or room | joints | passed | worst |','|---|---|---|---|']
main='kiss pit pit2 pit3 cop copbed copguard copreturn guitarv guitar duarteines romance cabin hatch bath thursday thu2 dawn finale race finalerace intro'.split()
for k in sorted(SC,key=lambda k:(main.index(k) if k in main else 99,k)):
    n,p,w=SC[k];r.append(f"| {k} | {n} | {p} | "+(f"`{w[1]}` > `{w[2]}` ({w[0]} px, {', '.join(w[3])})" if w else 'none failed')+' |')
t=t.replace('@SCENES@','\n'.join(r)).replace('@DROPPED@',open('dropped.md').read().strip())
assert '@' not in t.replace('@media','');open(RUN+'/report_2026-12-25.md','w').write(t);print(len(t),T)
