# Mouth cues that follow the voice's own loudness, where Rhubarb's keep the mouth nearly shut on a stressed syllable or
# open through a pause: python3 scripts/lip_level.py <line_id> ... (after scripts/lipsync.py; run it once per recording)
# A stressed vowel (a peak of the voice between 150 and 1200 Hz) opens the mouth, C, or D on the loudest; the dip between
# two of them lets it come back; a silence shuts it. Rhubarb's lips-together (A), rounded shapes and quiet syllables stay.
import hashlib, json, os, subprocess, sys
import numpy as np
import lipsync as LS

OPEN = dict(X=0, A=0, B=.25, G=0, F=1.75, H=2, C=2.75, E=3.25, D=6.25)


def level(mp3):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16) / 32768
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / 16000); v = np.fft.irfft(X * ((f > 150) & (f < 1200)), len(x))
    n = len(x) // 160
    env = lambda s, w: np.convolve(np.sqrt((s[:n * 160].reshape(n, 160) ** 2).mean(1)), np.hanning(w + 2)[1:-1] / np.hanning(w + 2).sum(), 'same')
    a, b = env(v, 7), env(x, 5)
    return a / np.percentile(a, 97), b / np.percentile(b, 97)


def refine(c, d, vow, full):
    n = len(vow); g = ['X'] * n
    for (t0, s), nx in zip(c, c[1:] + [[d + 1, 'X']]):
        for i in range(int(round(t0 * 100)), min(n, int(round(nx[0] * 100)))): g[i] = s
    pk = []
    for i in range(1, n - 1):
        if vow[i] >= .3 and vow[i] >= vow[i - 1] and vow[i] > vow[i + 1]:
            if pk and vow[pk[-1]:i + 1].min() > .72 * min(vow[pk[-1]], vow[i]):  # the same syllable
                if vow[i] > vow[pk[-1]]: pk[-1] = i
            else: pk.append(i)
    for j, i in enumerate(pk):
        lo = pk[j - 1] + int(np.argmin(vow[pk[j - 1]:i + 1])) if j else max(0, i - 20)
        hi = i + int(np.argmin(vow[i:pk[j + 1] + 1])) if j + 1 < len(pk) else min(n, i + 20)
        a, b = max(lo + 2, i - 8), min(hi - 1, i + 8)
        if b - a < 8: a, b = max(0, i - 4), min(n, i + 4)
        s = 'D' if vow[i] > .9 else 'C'
        seen = g[max(0, i - 5):i + 6]
        if vow[i] >= .42 and max(OPEN[q] for q in seen) < 1.7 or (vow[i] > .9 and not set(seen) & set('DEF')): g[a:b] = [s] * (b - a)
        if j + 1 < len(pk) and vow[hi] < .55 * min(vow[i], vow[pk[j + 1]]) and min(OPEN[q] for q in g[max(0, hi - 5):hi + 6]) > 1:
            g[max(0, hi - 4):hi + 4] = ['B'] * (min(n, hi + 4) - max(0, hi - 4))
    i = 0
    while i < n:  # silences
        j = i
        while j < n and full[j] < .045: j += 1
        if j - i >= 13: g[i + 3 if i else 0:j - 4 if j < n else n] = ['X'] * ((j - 4 if j < n else n) - (i + 3 if i else 0))
        i = max(j, i + 1)
    out = []
    for i, s in enumerate(g):
        if not out or out[-1][1] != s: out.append([round(i / 100, 2), s])
    keep = []  # too short to be seen: the one before it goes on
    for k, (t, s) in enumerate(out):
        t1 = out[k + 1][0] if k + 1 < len(out) else d
        if keep and (keep[-1][1] == s or t1 - t < (.05 if s in 'AX' else .07)): continue
        keep.append([t, s])
    if keep[-1][1] != 'X': keep.append([round(min(d, n / 100), 2), 'X'])
    return keep


if __name__ == '__main__':
    L = LS.lines()
    for k in sys.argv[1:]:
        p, mp3 = os.path.join(LS.ROOT, 'lipsync', L[k][0], k + '.json'), os.path.join(LS.ROOT, 'audio/voice', k + '.mp3')
        D = json.load(open(p))
        if D['src'] != hashlib.sha1(open(mp3, 'rb').read()).hexdigest(): sys.exit(k + ': run scripts/lipsync.py first')
        D['c'] = refine(D['c'], D['d'], *level(mp3)); json.dump(D, open(p, 'w'), separators=(',', ':'))
    LS.bundle(L)
