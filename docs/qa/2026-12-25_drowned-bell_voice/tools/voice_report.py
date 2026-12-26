# usage: python voice_report.py lines.json m_voice.json   outliers per speaker: loudness, pitch, colour (mfcc distance), silences, clicks, true peak
import sys,json,re,statistics as st,collections,math
L={x['id']:x for x in json.load(open(sys.argv[1]))}; M={x['id']:x for x in json.load(open(sys.argv[2]))}
g=collections.defaultdict(list)
for i,x in L.items():
    if i in M: g[x['sp']].append(M[i])
med={}
print('speaker n medLUFS p5 p95 f0 out>2LU')
for s,v in sorted(g.items()):
    l=[a['lufs'] for a in v if a['lufs'] and a['lufs']>-70]; m=st.median(l); f=[a['f0'] for a in v if a.get('f0')]; med[s]=(m,st.median(f) if f else 0,st.pstdev(f) if len(f)>1 else 1)
    q=sorted(l); print(f"{s:9} {len(v):4} {m:.1f} {q[int(.05*len(q))]:.1f} {q[int(.95*len(q))-1]:.1f} f0 {med[s][1]:.0f}±{med[s][2]:.0f}  >2LU: {sum(abs(a-m)>2 for a in l)} >4LU: {sum(abs(a-m)>4 for a in l)}")
print('\nLOUDNESS >3 LU from the speaker:')
for s,v in g.items():
    for a in v:
        d=(a['lufs'] or -99)-med[s][0]
        if abs(d)>3: print(f"  {d:+.1f} {a['id']} ({a['dur']}s) {L[a['id']]['text'][:70]}")
print('\nTRUE PEAK > -1:',[(a['id'],a['tp']) for a in M.values() if a['id'] in L and a['tp']>-1])
print('\nLEAD >0.45:',[(a['id'],a['lead']) for a in M.values() if a['id'] in L and a['lead']>.45])
print('\nTAIL >0.9:',[(a['id'],a['tail']) for a in M.values() if a['id'] in L and a['tail']>.9])
print('\nCUT START (loud in the first 20 ms):',[(a['id'],a['startlev']) for a in M.values() if a['id'] in L and a['startlev']>-14])
print('\nCUT END (loud in the last 30 ms):',[(a['id'],a['endlev']) for a in M.values() if a['id'] in L and a['endlev']>-16])
print('\nPAUSE >1.6:',[(a['id'],a['pause'],a['pause_at'], 'P' if re.search('pause|beat',L[a['id']]['text']) else '-') for a in M.values() if a['id'] in L and a['pause']>1.6])
print('\nCLICKS:',[(a['id'],a['clicks'],a['click_at']) for a in M.values() if a['id'] in L and a['clicks']])
print('\nPITCH outliers (z>3):')
for s,v in g.items():
    if len(v)<6: continue
    for a in v:
        if a.get('f0') and a['dur']>1.2 and abs(12*math.log2(a['f0']/med[s][1]))>5: print(f"  {s} {a['id']} f0 {a['f0']} ({12*math.log2(a['f0']/med[s][1]):+.1f} st) {L[a['id']]['text'][:70]}")
print('\nCOLOUR outliers:')
for s,v in g.items():
    w=[a for a in v if a.get('mfcc') and a['dur']>1.5]
    if len(w)<8: continue
    c=[st.median(a['mfcc'][k] for a in w) for k in range(1,13)]; sd=[st.pstdev(a['mfcc'][k] for a in w)+1e-3 for k in range(1,13)]
    z=sorted(((math.sqrt(sum(((a['mfcc'][k]-c[k-1])/sd[k-1])**2 for k in range(1,13))/12),a['id']) for a in w),reverse=True)
    print(' ',s,[(i,round(q,1)) for q,i in z[:6] if q>1.9])
