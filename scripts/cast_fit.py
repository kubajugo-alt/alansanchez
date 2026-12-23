#!/usr/bin/env python3
# The cast's Ludo runs (scripts/ludo_cast.json, ludo_cast2.json) made into game frames:
#   python3 scripts/cast_fit.py fit <run> ...   the frames picked, placed and coloured: art/review/ludo/<run>/cast.json + .webp in cast/
#   python3 scripts/cast_fit.py install         every fitted run in PLAN: art/sprites, js/sprites.js and js/story/cast.js (its wiring)
# The run's paintings were composed on one canvas at one scale (scripts/ludo_compose.py), so one fit per keyframe places
# every frame. Still ends are dropped and the rest sampled evenly by motion (loops: evenly in time). Colours are moved toward
# the paintings', the size is brought to the game's (H px for a 720-high figure). PLAN says how many frames each stretch
# keeps, its speed and what it is wired to; js/story/cast.js is one script tag: without it the game is as it was before.
import glob, json, os, shutil, sys, time
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ludo_fit as LF
from cast_plan import PLAN
ROOT = LF.ROOT; H = 760
RUN = lambda n: os.path.join(ROOT, 'art/review/ludo', n)


def key(ref):
    b = os.path.join(ROOT, 'art/review/ludo/keys', ref[5:]); return Image.open(b + '.png').convert('RGBA'), json.load(open(b + '.json'))


def cycle(sm):
    N = len(sm); return min(range(8, N - 2), key=lambda L: np.mean([np.abs(sm[i] - sm[i + L]).mean() for i in range(N - L)]) * (1 + .002 * L))


def ground(F, i0, i1, s, h):
    # how far the floor goes by under a walk in one frame of Ludo's (in the figure's heights): the shift of what touches it
    d = []; band = lambda f, y: np.asarray(f.getchannel('A'), np.float32)[y - round(.035 * h * s):y - 2] / 255
    for i in range(i0, i1):
        a, b = F[i], F[(i + 1 - i0) % (i1 - i0) + i0]; A, B = band(a, a.getbbox()[3]).max(0), band(b, b.getbbox()[3]).max(0); m = round(.12 * h * s)
        c = [np.abs(np.roll(A, -k)[m:-m] - B[m:-m]).sum() for k in range(-m // 3, m)]; k = int(np.argmin(c)) - m // 3
        if k > 0: d.append(k)
    return float(np.median(d)) / (h * s) if d else 0


def fit(name):
    p = PLAN[name]; job = json.load(open(os.path.join(RUN(name), 'job.json')))['spec']
    char = p.get('char') or job.get('char') or 'alan'; keys = [key(k) for k in (job['a'], job.get('mid'), job.get('b')) if k]
    F = [Image.open(f).convert('RGBA') for f in sorted(glob.glob(os.path.join(RUN(name), 'up/f*.png')))]
    sm = [LF.small(f) for f in F]; N = len(F); step = [0.] + [float(np.abs(sm[i] - sm[i - 1]).mean()) for i in range(1, N)]
    left = bool(LF.sprites()[keys[0][1]['sprite']].get('facesLeft'))
    loop = p.get('loop'); at = [0]; fits = [LF.fit(keys[0][0], F[0])]
    if not loop:
        if len(keys) == 3:   # the middle painting: the frame most like it, where it is
            ks = LF.small(keys[1][0].resize((F[0].width, F[0].height))); lo, hi = max(3, N // 5), N - max(3, N // 5)
            f1 = LF.fit(keys[1][0], F[N // 2]); g = Image.new('RGBA', F[0].size); im = keys[1][0]
            im = im.resize((round(im.width * fits[0]['s']), round(im.height * fits[0]['s']))); g.paste(im, (round(fits[0]['ox']), round(fits[0]['oy']))); gs = LF.small(g)
            i = p.get('mid') or min(range(lo, hi), key=lambda i: np.abs(sm[i] - gs).mean()); at.append(i); fits.append(LF.fit(keys[1][0], F[i]))
        at.append(N - 1)
        if len(keys) == 1: keys = keys * 2; fits.append(fits[0])   # (from one painting to wherever the run ends)
        else: fits.append(LF.fit(keys[-1][0], F[-1]))
        # one framing for the run when the fits agree (they do unless Ludo zoomed): no swimming between the ends
        S = [f['s'] for f in fits if f['iou'] > .8] or [fits[0]['s']]
        if max(S) / min(S) < 1.05:
            good = [f for f in fits if f['iou'] > .8] or fits[:1]; one = {k: float(np.mean([f[k] for f in good])) for k in ('s', 'ox', 'oy')}; one['iou'] = min(f['iou'] for f in good); fits = [dict(one) for _ in fits]
    else: at.append(N); fits.append(fits[0]); keys = [keys[0], keys[0]]
    out = os.path.join(RUN(name), 'cast'); shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
    rep = {'char': char, 'fits': [[round(f['iou'], 3), round(f['s'], 3), round(f['ox']), round(f['oy'])] for f in fits], 'at': at, 'segs': [], 'meta': {}}
    for j, n in enumerate(p['n'] if isinstance(p['n'], list) else [p['n']]):
        (ia, ma), (ib, mb) = keys[j], keys[j + 1]; i0, i1 = at[j], at[j + 1]
        if loop:
            i0, i1 = p.get('span') or ((0, cycle(sm)) if p.get('cycle') else (0, N)); picks = [i0 + int(k * (i1 - i0) / n) for k in range(n)]; T = [0.] * n
            if p.get('cycle'): rep['step'] = round(ground(F, i0, i1, fits[0]['s'], ma['h']) * (i1 - i0) / n, 4)
        else:
            if p.get('span') and len(at) == 2: i0, i1 = p['span']
            thr = .15 * max(step[i0 + 1:i1 + 1])
            while i0 < i1 - 1 and step[i0 + 1] < thr: i0 += 1
            while i1 > i0 + 1 and step[i1] < thr: i1 -= 1
            cum = np.cumsum([0] + step[i0 + 1:i1 + 1]); cum /= max(cum[-1], 1e-6); picks, T = [], []
            for q in range(1, n + 1):
                i = min(max(i0 + int(np.searchsorted(cum, q / (n + 1))), i0 + 1), i1 - 1)
                if i not in picks: picks.append(i); T.append(float(cum[i - i0]))
        sa, sb = LF.stats(ia), LF.stats(ib); ids = []
        for q, (i, t) in enumerate(zip(picks, T)):
            u = (i - at[j]) / max(1, at[j + 1] - at[j])   # (a zoom of Ludo's goes on evenly in time)
            f = {k: fits[j][k] * (1 - u) + fits[j + 1][k] * u for k in ('s', 'ox', 'oy')}; fr = F[i]
            if p.get('stand'):   # he stands all through: his height and his soles, frame by frame, where Ludo's zoom wasn't even
                bb = fr.getchannel('A').point(lambda v: 255 * (v > 127)).getbbox(); e = [k[0].getchannel('A').point(lambda v: 255 * (v > 127)).getbbox() for k in (keys[j], keys[j + 1])]
                top, bot = (e[0][q] * (1 - t) + e[1][q] * t for q in (1, 3)); cx = f['ox'] + f['s'] * ia.width / 2; s1 = (bb[3] - bb[1]) / (bot - top)
                f = {'s': s1, 'ox': cx - s1 * ia.width / 2, 'oy': bb[3] - bot * s1}
            mu, sd = LF.stats(fr); tm, ts = sa[0] * (1 - t) + sb[0] * t, sa[1] * (1 - t) + sb[1] * t
            L = (LF.lab(fr) - mu) * np.clip(ts / sd, .85, 1.18) + mu + np.clip(tm - mu, -9, 9)
            im = Image.fromarray(np.dstack([LF.unlab(L), np.asarray(fr.getchannel('A'))]), 'RGBA')
            b = im.getbbox(); b = (max(0, b[0] - 4), max(0, b[1] - 4), min(im.width, b[2] + 4), min(im.height, b[3] + 4)); im = im.crop(b)
            lerp = lambda k: ma[k] * (1 - t) + mb[k] * t; z = min(1., H / (lerp('h') * f['s'])); g = lambda v, o, c: round((v * f['s'] + o - c) * z, 1)
            im = im.resize((max(1, round(im.width * z)), max(1, round(im.height * z))), Image.LANCZOS)
            m = {'w': im.width, 'hh': im.height, 'h': round(lerp('h') * f['s'] * z, 1), 'ax': g(lerp('ax'), f['ox'], b[0]), 'fy': g(lerp('fy'), f['oy'], b[1]), 'top': round(4 * z, 1)}
            if 'px' in ma and 'px' in mb: m.update(px=g(lerp('px'), f['ox'], b[0]), pfy=g(lerp('pfy'), f['oy'], b[1]), rigid=True)
            cid = f'{char}_lu_{name}_{"abc"[j]}{q + 1:02d}'
            if left:   # painted facing left in the game: turned back, as its paintings are
                im = im.transpose(Image.FLIP_LEFT_RIGHT); m['ax'] = round(im.width - m['ax'], 1); m['facesLeft'] = True
                if 'px' in m: m['px'] = round(im.width - m['px'], 1)
            im.save(os.path.join(out, cid + '.webp'), 'WEBP', quality=88, method=5, exact=True); rep['meta'][cid] = m; ids.append(cid)
        rep['segs'].append(ids)
    json.dump(rep, open(os.path.join(RUN(name), 'cast.json'), 'w'), indent=1)
    print(f'{name:24s} fits', rep['fits'], 'at', at, 'frames', [len(s) for s in rep['segs']])


def install():
    t = open(os.path.join(ROOT, 'js/sprites.js')).read(); i, j = t.index('{'), t.rindex('}') + 1; S = json.loads(t[i:j])
    old = os.path.join(ROOT, 'js/story/cast.js'); gone = set()
    if os.path.exists(old):
        q = open(old).read(); gone = set(json.loads(q[q.index('/*F*/') + 5:q.index('/*F-*/')]))
    wires, frames = [], []
    for name, p in PLAN.items():
        f = os.path.join(RUN(name), 'cast.json')
        if p.get('off') or not os.path.exists(f): continue
        r = json.load(open(f)); segs = r['segs']; W = p['wire'](*segs)
        for (r0, r1), ids in zip(p.get('rim', []), segs):
            for q, cid in enumerate(ids): r['meta'][cid]['rim'] = round(r0 + (r1 - r0) * (q + 1) / (len(ids) + 1), 3)
        if r.get('step'): W['carryStep' if 'carryRun' in W else 'walkStep'] = p.get('step') or r['step']
        for cid, m in r['meta'].items():
            shutil.copy(os.path.join(RUN(name), 'cast', cid + '.webp'), os.path.join(ROOT, 'art/sprites', cid + '.webp')); S[cid] = m; frames.append(cid)
        for ch, w in (W if isinstance(W, list) else [(r['char'], W)]): wires.append({'run': name, 'char': ch, 'wire': w})
    for k in gone - set(frames):   # frames of an earlier install that no run has now
        S.pop(k, None); f = os.path.join(ROOT, 'art/sprites', k + '.webp'); os.path.exists(f) and os.remove(f)
    open(os.path.join(ROOT, 'js/sprites.js'), 'w').write(t[:i] + json.dumps(S, indent=1) + t[j:])
    open(old, 'w').write('// Generated by scripts/cast_fit.py from scripts/cast_plan.py: the cast\'s Ludo runs and what each is wired to\n'
        '// (S.applyCandidate puts them in, js/story/main.js). Without this file\'s script tag the game plays without them.\n'
        '(window.S = window.S || {}).CAST_RUNS = [\n' + ',\n'.join(json.dumps(w) for w in wires) + '\n];\n'
        '// its frames, for the next install to clear: /*F*/' + json.dumps(frames) + '/*F-*/\n')
    print(len(wires), 'wirings,', len(frames), 'frames,', round(sum(os.path.getsize(os.path.join(ROOT, 'art/sprites', k + '.webp')) for k in frames) / 1e6, 1), 'MB')


if __name__ == '__main__':
    if sys.argv[1] == 'install': install()
    else:
        from concurrent.futures import ProcessPoolExecutor
        ns = [n for n in (sys.argv[2:] or PLAN) if glob.glob(os.path.join(RUN(n), 'up/f*.png')) and (sys.argv[2:] or not os.path.exists(os.path.join(RUN(n), 'cast.json')))]
        busy = [n for n in ns if time.time() - os.path.getmtime(os.path.join(RUN(n), 'up')) < 40]   # (still downloading)
        if busy: print('still downloading:', *busy)
        ns = [n for n in ns if n not in busy]
        with ProcessPoolExecutor(3) as ex: list(ex.map(fit, ns))
