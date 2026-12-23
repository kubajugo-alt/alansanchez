#!/usr/bin/env python3
# A repaint of a sprite on a flat blue or green ground, cut out and given the sprite data of the painting it was
# made from (the reference was sent at a known scale and place: art laid out by REF_BOX on a square canvas).
#   python3 scripts/key_in.py <painting.png> <reference frame> <out.webp> [--grow 1.0] [--legs] [--lines]
# Prints the meta for js/sprites.js. --grow: the figure came out this much larger than its reference; --lines: drop
# thin painted lines (an edge under the hands); --full: match on the whole outline, not the legs.
import argparse, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ludo_fit as LF
REF_BOX = (1400, 1100, 150)   # canvas, the longer side of the sprite on it, its top


def cut(im, lines=False):
    p = np.asarray(im.convert('RGB'), np.float32)
    edge = np.concatenate([p[:12].reshape(-1, 3), p[-12:].reshape(-1, 3)]); key = np.median(edge, 0)
    c = int(np.argmax(key)); o = [i for i in range(3) if i != c]
    # how much more of the key's own channel than of the others, against the ground's
    ex = p[..., c] - np.maximum(p[..., o[0]], p[..., o[1]]); k = ex / (key[c] - max(key[o[0]], key[o[1]]))
    a = 1 - np.clip((k - 0.10) / 0.62, 0, 1)
    if lines:                       # thin lines go, together with specks
        core = ndi.binary_opening(a > .5, iterations=3); a *= ndi.binary_dilation(core, iterations=4)
    lab, n = ndi.label(a > .4); sz = ndi.sum(a > .4, lab, range(1, n + 1)); keep = np.isin(lab, 1 + np.nonzero(sz > max(sz) * .0004)[0])
    a *= ndi.binary_dilation(keep, iterations=2)
    # colours of the half-clear edge without the ground in them, and no spill left
    A = np.clip(a, .05, 1)[..., None]; q = np.where(a[..., None] < .98, (p - key * (1 - A)) / A, p)
    q[..., c] = np.minimum(q[..., c], np.maximum(q[..., o[0]], q[..., o[1]]) + (6 if c == 1 else 14))
    return Image.fromarray(np.dstack([np.clip(q, 0, 255), a * 255]).astype(np.uint8), 'RGBA')


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('ref'); ap.add_argument('out')
    ap.add_argument('--grow', type=float, default=1); ap.add_argument('--lines', action='store_true'); ap.add_argument('--full', action='store_true')
    ap.add_argument('--nofit', action='store_true'); a = ap.parse_args()
    S = LF.sprites(); r, m = LF.load_key(a.ref, S); n = cut(Image.open(a.src), a.lines)
    W, L, T = REF_BOX; f = n.width / W; s = L / max(r.size) * f; ox, oy = (W - r.width * s / f) / 2 * f, T * f
    A = np.asarray(n.getchannel('A')) > 127; best = (0, 1, 0, 0)
    if not a.nofit:
        for g in np.linspace(.95, 1.05, 11):
            R = np.asarray(r.getchannel('A').resize((round(r.width * s * g), round(r.height * s * g)))) > 127
            y0 = 0 if a.full else int(R.shape[0] * .6)
            for dy in range(-24, 25, 3):
                for dx in range(-24, 25, 3):
                    x, y = round(ox + dx - (R.shape[1] - r.width * s) / 2), round(oy + dy - (R.shape[0] - r.height * s))
                    q = A[max(0, y) + y0:y + R.shape[0], max(0, x):x + R.shape[1]]; b = R[y0 - min(0, y):, -min(0, x):][:q.shape[0], :q.shape[1]]; q = q[:b.shape[0], :b.shape[1]]
                    i = (q & b).sum() / max(1, (q | b).sum())
                    if i > best[0]: best = (i, g, dx, dy)
    i, g, dx, dy = best; X, Y = ox + dx - (r.width * s * g - r.width * s) / 2, oy + dy - (r.height * s * g - r.height * s); s *= g
    b = n.getbbox(); b = (max(0, b[0] - 3), max(0, b[1] - 3), min(n.width, b[2] + 3), min(n.height, b[3] + 3)); n = n.crop(b)
    M = {'w': n.width, 'hh': n.height, 'h': round(m['h'] * s * a.grow, 1), 'ax': round(m['ax'] * s + X - b[0], 1), 'fy': round(m['fy'] * s + Y - b[1], 1), 'top': 3}
    for k in ('facesLeft', 'rim'):
        if m.get(k): M[k] = m[k]
    n.save(a.out, 'WEBP', quality=92, method=6, exact=True)
    print(os.path.basename(a.out)[:-5], json.dumps(M), 'match', round(float(i), 3), 'scale', round(float(g), 3), 'moved', dx, dy, file=sys.stdout)


if __name__ == '__main__': main()
