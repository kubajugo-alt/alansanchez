# usage: python3 asr_diff.py lines.json asr_pack.jsonl   recognised words against the captions, per line: score and the words that differ (worst first)
import sys,json,re,difflib,unicodedata
L={x['id']:re.sub(r'\[[^\]]*\]\s*','',x['text']) for x in json.load(open(sys.argv[1]))}
ones='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); tens='x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def num(n):
    if n<20: return ones[n]
    if n<100: return tens[n//10]+(' '+ones[n%10] if n%10 else '')
    if 1100<=n<2000: return num(n//100)+' '+('hundred' if n%100==0 else ('oh '+ones[n%100] if n%100<10 else num(n%100)))
    if n<1000: return ones[n//100]+' hundred'+(' and '+num(n%100) if n%100 else '')
    return str(n)
def words(t):
    t=unicodedata.normalize('NFKD',t.lower().replace('’',"'")).encode('ascii','ignore').decode()
    t=re.sub(r'(\d+):(\d+)',lambda m:num(int(m[1]))+' '+num(int(m[2])),t); t=re.sub(r'(\d),(\d{3})',r'\1\2',t); t=re.sub(r'(\d+)(st|nd|rd|th)?\b',lambda m:num(int(m[1])),t)
    return [w.strip("'") for w in re.findall(r"[a-z']+",t.replace('-',' ')) if w.strip("'")]
out={}
for l in open(sys.argv[2]):
    j=json.loads(l); ids=j['ids'] if 'ids' in j else [j['id']]
    ref=[];own=[]
    for i in ids:
        w=words(L[i]); ref+=w; own+=[i]*len(w)
    h=words(j['text']); sm=difflib.SequenceMatcher(None,ref,h,autojunk=False)
    for i in ids: out.setdefault(i,[words(L[i]).__len__(),0,[]])
    for op,a,b,c,d in sm.get_opcodes():
        if op=='equal': continue
        x,y=''.join(ref[a:b]),''.join(h[c:d]); sim=difflib.SequenceMatcher(None,x,y).ratio() if x and y else 0
        i=own[min(a,len(own)-1)]
        cost=max(b-a,d-c)*(1-sim); out[i][1]+=cost
        out[i][2].append(f"{op[0]}:{' '.join(ref[a:b])}>{' '.join(h[c:d])}")
r=sorted(((v[1]/max(3,v[0]),k,v) for k,v in out.items()),reverse=True)
for s,k,v in r: print(f"{s:.2f}\t{k}\t{v[0]}\t{' | '.join(v[2])}")
