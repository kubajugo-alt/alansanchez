# Usage: python3 lsum.py <out.csv of loud.py> <js/lines.js> : loudness by kind of file and by speaker
import csv,sys,statistics as S,json,re
R=list(csv.DictReader(open(sys.argv[1])))
L=open(sys.argv[2]).read()
who=dict(re.findall(r"^\s*([a-z0-9_]+): \['([a-z_0-9]+)'",L,re.M))
def f(x):
    try: return float(x)
    except: return None
g={}
for r in R:
    k=r['file'].split('/')[0]
    if k=='voice':
        i=r['file'].split('/')[-1].rsplit('.',1)[0]; k='voice:'+who.get(i,'?')
    g.setdefault(k,[]).append(r)
for k,v in sorted(g.items()):
    l=[f(r['lufs']) for r in v if f(r['lufs']) is not None and f(r['lufs'])>-60]; t=[f(r['tp']) for r in v if f(r['tp']) is not None]
    if l: print(f"{k:28} n={len(v):4} LUFS med {S.median(l):6.1f} min {min(l):6.1f} max {max(l):6.1f} | tp max {max(t):5.1f} n>-0.1dB {sum(x>-0.1 for x in t)} | dur {sum(float(r['dur']) for r in v):7.0f}")
print('voice lead>0.5', [(r['file'],r['lead']) for r in R if r['file'].startswith('voice') and float(r['lead'])>0.5][:15])
print('voice trail>1', [(r['file'],r['trail']) for r in R if r['file'].startswith('voice') and float(r['trail'])>1][:15])
print('zero', [r['file'] for r in R if float(r['dur'])==0][:10])
print('quiet voices', sorted([(f(r['lufs']),r['file']) for r in R if r['file'].startswith('voice') and f(r['lufs']) is not None and float(r['dur'])>1])[:12])
print('loud voices', sorted([(f(r['lufs']),r['file']) for r in R if r['file'].startswith('voice') and f(r['lufs']) is not None and float(r['dur'])>1])[-8:])
print('music', [(r['file'],r['lufs'],r['tp'],r['dur']) for r in R if r['file'].startswith('music')])
