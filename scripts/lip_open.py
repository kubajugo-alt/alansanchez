# Mouth cues for a whole cast from Rhubarb's: python3 scripts/lip_open.py [line_id ...] (after scripts/lipsync.py; no ids = every line not done yet)
# lip_level.py's loudness, then: every stressed syllable opens the mouth, Rhubarb's lips-together (m, b, p) stays shut for 60 ms or more on
# the quietest spot near it, nothing wide on a quiet sound, at most 8 changes a second. A line done is marked "o" in its json, so it isn't
# done twice; lipsync.py clears the mark with a new recording. Lines of lip_align.py (its json) and those named in lip_open.json (the pit,
# judged one by one) keep their own cues.
import hashlib, json, os, sys
from multiprocessing import Pool
import lipsync as LS
import lip_align as A
import lip_level as LL

HERE = os.path.dirname(os.path.abspath(__file__))
O = LL.OPEN


def finish(c, d, v, base):
    n = len(v); g = A.grid(c, n)
    for i in A.peaks(v):
        if max(O[q] for q in g[max(0, i - 5):i + 6]) < 1.7:
            a, b = max(0, i - 4), min(n, i + 5); g[a:b] = ['C'] * (b - a)
    for k, (t, s) in enumerate(base):
        if s != 'A': continue
        e = base[k + 1][0] if k + 1 < len(base) else d
        a = int(t * 100); b = min(n, max(a + 6, int(e * 100)))
        if set(g[max(0, a - 4):b + 4]) & set('AX'): continue
        lo, hi = max(0, a - 6), min(n - 7, b + 6)
        if hi <= lo: continue
        m = min(range(lo, hi), key=lambda i: v[i:i + 7].max())
        if v[m:m + 7].max() < .55: g[m:m + 7] = ['A'] * 7
    return A.runs(g, d)


def one(a):
    k, who = a
    p, mp3 = os.path.join(LS.ROOT, 'lipsync', who, k + '.json'), os.path.join(LS.ROOT, 'audio/voice', k + '.mp3')
    if not os.path.exists(p) or not os.path.exists(mp3): return None
    D = json.load(open(p))
    if D.get('o'): return None
    if D['src'] != hashlib.sha1(open(mp3, 'rb').read()).hexdigest(): return k + ': run scripts/lipsync.py first'
    v, full = LL.level(mp3); b, d = D['c'], D['d']
    D['c'] = A.ease(finish(LL.refine([list(x) for x in b], d, v, full), d, v, b), d, v); D['o'] = 1
    json.dump(D, open(p, 'w'), separators=(',', ':'))
    return ''


if __name__ == '__main__':
    L = LS.lines(); own = set(json.load(open(os.path.join(HERE, 'lip_align.json')))) | set(json.load(open(os.path.join(HERE, 'lip_open.json'))))
    with Pool() as pool: R = pool.map(one, [(k, L[k][0]) for k in (sys.argv[1:] or L) if k not in own], 8)
    print(sum(r == '' for r in R), 'lines done'); [print(r) for r in R if r]
    LS.bundle(L)
