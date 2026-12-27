#!/usr/bin/env python3
"""Colour matches between a figure's paintings (handoff 191): the skin of Alan's undressed sets, painted yellower than he is
dressed and than Teixeira beside him, brought to his dressed tone; Teixeira's uniform in the two pair paintings at the station
and in his reactions brought to the uniform of his standing set. Only colour moves: the drawing, the outline and the clothes stay.
Face patches (art/faces) of the same paintings get the same change, or a mouth would show as a yellow square.
  python3 scripts/tone_match.py <folder with the untouched art/sprites and art/faces>   (writes into art/)
Always run it from the untouched files (git show <commit before 191>), never on its own output."""
import sys, os, re, glob
from multiprocessing import Pool
import numpy as np
from PIL import Image
from skimage.color import rgb2lab, lab2rgb
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# painting (by name) -> (red kept, yellow kept); the first that matches
SKIN = [(r'alan_(bt_|sore)', (.94, .83)), (r'alan_bn_(tw|dressed)', (.94, .83)), (r'alan_bn_', (.83, .80)), (r'alan_swim', (.92, .87)),
        (r'alan_(undress|dress)', (.95, .88)), (r'alan_jacket_grin', None), (r'alan_jacket_wink', (.92, .87)), (r'alan_jacket', (.84, .81)),
        (r'alan_yawn', (.93, .82)), (r'alan_stretch', (.95, .86)), (r'alan_dn_lie', (.74, .83)), (r'alan_pull', (.95, .90)),
        (r'duarte_dn_', (.80, .82)), (r'guitar_floor', (.98, .90)), (r'pair_dr[5-8]_', (.80, .84)),
        (r'pair_duarte_(jackets|push|shirts|tee)', (.82, .83)), (r'pair_duarte_', (.92, .92))]
UNIFORM = r'pair_cop_(chest|arm)$|pair_(lu|ib)_cop_in_(chest|arm)|pair_ib_cop_(chest|arm)_|npc_phone_door_|npc_phone_lu_cop_door_'
REF = 'npc_phone_door1'
BELT = .41                 # shirt above, trousers below (of the picture's height)
JEANS = {'pair_cop_chest': .547, 'pair_cop_arm': .565}   # right of this, below the belt, are Alan's jeans
def ss(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def factors(n):
    n = re.sub(r'^alan_(lu|ib)_', 'alan_', n)   # (the in-betweens go with their sets)
    m = re.match(r'pair_dr4_(\d+)', n)   # one film with dr5 after it: eased in along it, so nothing jumps
    if m: t = int(m[1]) / 116; return 1 - .20 * t, 1 - .16 * t
    for r, f in SKIN:
        if re.match(r, n): return f
def skin(q, f):
    L = rgb2lab(q[..., :3] / 255.); l, a, b = L[..., 0], L[..., 1], L[..., 2]; h = np.degrees(np.arctan2(b, a))
    w = ss(l, 24, 40) * ss(np.hypot(a, b), 22, 34) * ss(h, 38, 48)
    L[..., 1] = a * (1 - w * (1 - f[0])); L[..., 2] = b * (1 - w * (1 - f[1]))
    o = q.copy(); o[..., :3] = np.round(np.clip(lab2rgb(L), 0, 1) * 255); return o
def navy(L): return ss(-L[..., 2], .5, 3.5) * ss(44 - L[..., 0], 0, 8) * ss(6 - np.abs(L[..., 1]), 0, 3)
def halves(q, jeans=None):
    h, w = q.shape[:2]; y, x = np.mgrid[0:h, 0:w]; top = (y < BELT * h).astype(float)
    low = (y >= BELT * h) & ((x < jeans * w) if jeans else True); return top, low.astype(float)
def uniform(q, jeans, ref):
    L = rgb2lab(q[..., :3] / 255.); w0 = navy(L); D = np.zeros_like(L)
    for part, r in zip(halves(q, jeans), ref):
        m = (q[..., 3] > 250) & (w0 > .8) & (part > 0); s = np.median(L[m], 0); D += ((r - s) * part[..., None])
    L = L + D * w0[..., None]; o = q.copy(); o[..., :3] = np.round(np.clip(lab2rgb(L), 0, 1) * 255); return o
def gap(q):                # where the two of them part below the belt: the emptiest column near the middle
    h, w = q.shape[:2]; c = (q[int(.5 * h):int(.8 * h), :, 3] > 60).sum(0); lo, hi = int(.38 * w), int(.68 * w); m = np.convolve(c, np.ones(5), 'same')[lo:hi]
    return (lo + np.flatnonzero(m <= m.min() + 1).mean()) / w
def refs(base):
    q = np.asarray(Image.open(f'{base}/art/sprites/{REF}.webp').convert('RGBA')); L = rgb2lab(q[..., :3] / 255.); w = navy(L)
    return [np.median(L[(q[..., 3] > 250) & (w > .8) & (p > 0)], 0) for p in halves(q)]
def one(job):
    base, sub, n, ref = job; q = np.asarray(Image.open(f'{base}/{sub}/{n}.webp').convert('RGBA'))
    f = factors(n)
    if f: o = skin(q, f)
    else: o = uniform(q, JEANS.get(n) or (gap(q) if n.startswith('pair_') else None), ref)
    Image.fromarray(o).save(f'{ROOT}/{sub}/{n}.webp', 'webp', quality=90, method=5, alpha_quality=100); return n
if __name__ == '__main__':
    base = sys.argv[1]; ref = refs(base); jobs = []
    only = sys.argv[2] if len(sys.argv) > 2 else ''   # (a pattern: just these)
    for sub in ('art/sprites', 'art/faces', 'art/review/candidates'):
        for p in sorted(glob.glob(f'{base}/{sub}/*.webp')):
            n = os.path.basename(p)[:-5]
            if not re.search(only, n): continue
            if factors(n) or (sub != 'art/faces' and re.match(UNIFORM, n)): jobs.append((base, sub, n, ref))
    with Pool() as pool: done = pool.map(one, jobs, chunksize=16)
    print(len(done), 'files')
