# Mouth cues from the sounds themselves: python3 scripts/lip_align.py <line_id> ... (straight after scripts/lipsync.py, in place of lip_level.py,
# which it uses). Needs each line's phones with their times in scripts/lip_align.json: [name, start s, length s], ARPAbet, by pocketsphinx (align() below).
import hashlib, json, os, subprocess, sys
import numpy as np
import lipsync as LS
import lip_level as LL

HERE = os.path.dirname(os.path.abspath(__file__))
SHAPE={'AA':'D','AY':'DB','AW':'DF','AE':'D','AH':'C','EH':'C','EY':'CB','IH':'c','IY':'B','AO':'E','OW':'EF','OY':'EB','ER':'E','UW':'F','UH':'F','W':'F','M':'A','B':'A','P':'A','F':'G','V':'G','L':'H','R':'E','Y':'B','HH':'-','SIL':'X','<s>':'X','</s>':'X','<sil>':'X'}
OPEN = LL.OPEN


def align(mp3, words, extra={}):  # the phones of a line whose words are known (pip install pocketsphinx); a line with long pauses goes in parts
    from pocketsphinx import Decoder
    x = np.concatenate([np.zeros(3200, np.int16), pcm(mp3), np.zeros(4800, np.int16)]).tobytes()
    d = Decoder(samprate=16000, loglevel='FATAL', beam=1e-80, wbeam=1e-80, pbeam=1e-80, lm=None)
    for w, p in extra.items(): d.add_word(w, p, True)
    d.set_align_text(words)
    for again in (0, 1):
        d.start_utt(); d.process_raw(x, full_utt=True); d.end_utt()
        if not again: d.set_alignment()
    return [[p.name, round(p.start / 100 - .2, 2), p.duration / 100] for p in d.get_alignment().phones()]


def pcm(mp3): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16)


# sounds -> shapes, a vowel as wide as it is loud
def build(P,a):
    dur=len(a)/16000; rms=lambda t0,t1:float(np.sqrt((a[max(0,int(t0*16000)):max(1,int(t1*16000))]**2).mean()+1)) if t1>t0 else 0
    P=[tuple(p) for p in P]; P=([('SIL',0,P[0][1])] if P[0][1]>.09 else [])+P; vows=[rms(p[1],p[1]+p[2]) for p in P if len(p[0])==2 and p[0][0] in 'AEIOU']; ref=np.percentile(vows,75)
    c=[]; add=lambda t,s:(c.append([round(max(0,t),2),s]) if not c or c[-1][1]!=s else None)
    for n,p in enumerate(P):
        nm,t0=p[0],p[1]; t1=P[n+1][1] if n+1<len(P) else dur; s=SHAPE.get(nm,'B'); l=rms(t0,t1)/ref
        if t1<=t0: continue
        if nm in('SIL','<s>','</s>','<sil>'):
            if t1-t0<.09 and n: continue     # too short for the mouth to rest
            k=t0; 
            while k<t1-.02: add(k,'B' if rms(k,min(k+.08,t1))>max(450,.16*ref) else 'X'); k+=.08
            continue
        if s=='-': s=(SHAPE.get(P[n+1][0],'B') if n+1<len(P) else 'B')[0]
        if len(s)==2:
            x,y=s
            if x=='D' and l<.45: x='C'
            if x=='C' and l<.3: x='B'
            if x=='C' and l>.95: x='D' if nm!='EY' else 'C'
            add(t0,x); 
            if t1-t0>.13: add(t0+(t1-t0)*.62,y)
            continue
        if s=='D' and l<.45: s='C'
        elif s=='C': s='B' if l<.3 else 'C'
        elif s=='c': s='C' if l>.6 else 'B'
        elif s=='B' and nm=='IY' and l>1.0 and t1-t0>.09: s='C'
        add(t0,s)
    add(dur-.02,'X')
    # a closing must last to be seen: 80 ms, taken from the shape after it
    for k in range(len(c)-1):
        if c[k][1]=='A' and c[k+1][0]-c[k][0]<.08: c[k+1][0]=round(min(c[k][0]+.08,(c[k+2][0]-.03) if k+2<len(c) else dur),2)
    # X between words, ends: rest. shapes under 45 ms go
    d=[]
    for k,(t,s) in enumerate(c):
        t1=c[k+1][0] if k+1<len(c) else dur+.1
        if t1-t<.045 and s not in 'AX' and d: continue
        if d and d[-1][1]==s: continue
        d.append([t,s])
    if d[0][0]>0: d.insert(0,[0.0,'X'])
    return d


def grid(c, n):
    g = ['X'] * n
    for (t, s), nx in zip(c, c[1:] + [[99, 'X']]):
        for i in range(int(round(t * 100)), min(n, int(round(nx[0] * 100)))): g[i] = s
    return g


def runs(g, d, mn=.05):
    out = []
    for i, s in enumerate(g):
        if not out or out[-1][1] != s: out.append([round(i / 100, 2), s])
    keep = []
    for k, (t, s) in enumerate(out):
        t1 = out[k + 1][0] if k + 1 < len(out) else d
        if keep and (keep[-1][1] == s or t1 - t < mn): continue
        keep.append([t, s])
    if keep[-1][1] != 'X': keep.append([round(min(d, len(g) / 100), 2), 'X'])
    return keep


def peaks(v, lo=.42):
    pk = []
    for i in range(1, len(v) - 1):
        if v[i] >= lo and v[i] >= v[i - 1] and v[i] > v[i + 1]:
            if pk and v[pk[-1]:i + 1].min() > .72 * min(v[pk[-1]], v[i]):
                if v[i] > v[pk[-1]]: pk[-1] = i
            else: pk.append(i)
    return pk


def finish(c, d, v, ph):  # what lip_level left: every stressed syllable open, every m, b, p shut
    n = len(v)
    for _ in range(2):
        g = grid(c, n)
        for i in peaks(v):
            if max(OPEN[q] for q in g[max(0, i - 5):i + 6]) < 1.7: g[max(0, i - 4):i + 5] = ['C'] * len(g[max(0, i - 4):i + 5])
        for p in ph:
            if p[0] in ('M', 'B', 'P'):
                a = int(p[1] * 100); b = max(a + 6, min(a + 9, int((p[1] + p[2]) * 100)))
                if not set(g[max(0, a - 4):b + 4]) & set('AX'): g[a:b] = ['A'] * len(g[a:b])
        c = runs(g, d)
    return c


def ease(c, d, v):  # calmer: nothing wide on a quiet sound, no more than 8 changes in a second
    e = lambda k: (c[k + 1][0] if k + 1 < len(c) else d)
    for k, (t, s) in enumerate(c):
        q = v[int(t * 100):max(int(t * 100) + 1, int(e(k) * 100))]
        if len(q) and s in 'DE' and q.max() < .4: c[k][1] = 'C'
        elif len(q) and s == 'C' and q.max() < .12: c[k][1] = 'B'
    c = [x for k, x in enumerate(c) if not k or c[k - 1][1] != x[1]]
    while True:
        busy = [k for k in range(1, len(c) - 1) if sum(abs(x[0] - c[k][0]) <= .5 for x in c[1:]) > 8]
        cand = [k for k in busy if c[k][1] not in 'AX']
        if not cand: return c
        st = peaks(v)
        cost = lambda k: abs(OPEN[c[k][1]] - OPEN[c[k - 1][1]]) + (9 if any(c[k][0] - .05 <= i / 100 <= e(k) + .05 for i in st) and OPEN[c[k][1]] >= 1.7 else 0) + (e(k) - c[k][0]) * 5
        k = min(cand, key=cost); c.pop(k)
        c = [x for j, x in enumerate(c) if not j or c[j - 1][1] != x[1]]


def cues(k, mp3, d):
    ph = json.load(open(os.path.join(HERE, 'lip_align.json')))[k]; v, full = LL.level(mp3)
    return ease(finish(LL.refine(build(ph, pcm(mp3).astype(float)), d, v, full), d, v, ph), d, v)


if __name__ == '__main__':
    L = LS.lines()
    for k in sys.argv[1:]:
        p, mp3 = os.path.join(LS.ROOT, 'lipsync', L[k][0], k + '.json'), os.path.join(LS.ROOT, 'audio/voice', k + '.mp3')
        D = json.load(open(p))
        if D['src'] != hashlib.sha1(open(mp3, 'rb').read()).hexdigest(): sys.exit(k + ': run scripts/lipsync.py first')
        D['c'] = cues(k, mp3, D['d']); json.dump(D, open(p, 'w'), separators=(',', ':'))
    LS.bundle(L)
