#!/usr/bin/env python3
"""Father Tomas's sweep: one even stroke out and back, 44 paintings, from his own (tomas_lu_to_sweep_b03, b04, b05, b06).

The old loop went through two strokes of different length, its head and size jumping between paintings of two series. Here
his feet and the skirts of the cassock are one painting that stands still; chest, arms and hands are bent from one painting
to the next (optical flow, both ways); the broom is one painting of the broom, held where his lower hand is, its straw
trailing a little behind the stroke. Out and back are eased, so nothing stops dead and nothing starts at once.
Writes art/sprites/tomas_sweep_NN.webp; their entries are in js/story/ch3.js.

  python3 scripts/tomas_sweep.py [outdir]
"""
import json, math, os, re, sys
import numpy as np
import cv2
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPR = os.path.join(ROOT, 'art/sprites')
OUT = sys.argv[1] if len(sys.argv) > 1 else SPR
N = 44
W, H, AX, FY, TALL = 760, 760, 250, 690, 720
SRC = open(os.path.join(ROOT, 'js/sprites.js')).read()
# painting, how far it is moved so that his feet stay put, the stick at the lower hand's near edge, the stick at the straw
KEYS = [('b03', 10, 2, (280, 357), (352, 552)), ('b04', 0, 0, (300, 357), (395, 545)), ('b05', 0, 0, (305, 362), (405, 545)), ('b06', 0, -2, (330, 378), (432, 556))]
BROOM = 2
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
sm = lambda a, b, v: (lambda u: u * u * (3 - 2 * u))(np.clip((v - a) / (b - a), 0, 1))


def load(k, dx, dy):
    k = 'tomas_lu_to_sweep_' + k
    m = json.loads(re.search(r'"%s":\s*(\{[^}]*\})' % k, SRC).group(1)); f = TALL / m['h']
    a = np.asarray(Image.open(f'{SPR}/{k}.webp').convert('RGBA')).astype(np.float32) / 255; a = a.copy(); a[..., :3] *= a[..., 3:]
    M = np.float32([[f, 0, AX + dx - m['ax'] * f], [0, f, FY + dy - m['fy'] * f]])
    return cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_AREA if f < 1 else cv2.INTER_LINEAR)


def stick(h, n):
    """how far across the stick, and how far down it from the hand (0) to the straw (1)"""
    d = np.array(n, float) - h; L = np.hypot(*d); d /= L
    return np.abs((xx - h[0]) * d[1] - (yy - h[1]) * d[0]), ((xx - h[0]) * d[0] + (yy - h[1]) * d[1]) / L


def wood(a):
    al = np.maximum(a[..., 3], 1e-3); r, b = a[..., 0] / al, a[..., 2] / al
    return sm(0.1, 0.2, r - b) * (a[..., 3] > 0.02)


def split(i, a):
    """the broom below his lower hand, and him without it"""
    _, _, _, h, n = KEYS[i]; d, u = stick(h, n)
    straw = ((u > 0.93) & (d < 26 + (u - 0.93) * 330)).astype(np.float32)
    band = ((d < 10) & (u > -0.01) & (u < 1.02)).astype(np.float32)
    broom = np.maximum(band * (d < 8.5), straw) * a[..., 3]
    cut = np.maximum(cv2.dilate(band, np.ones((5, 5))), cv2.dilate(straw, np.ones((5, 5))))
    return broom, cut


pics = [load(k, dx, dy) for k, dx, dy, _, _ in KEYS]
# the broom, from one painting
b_a, _ = split(BROOM, pics[BROOM]); w5 = np.maximum(cv2.GaussianBlur(wood(pics[BROOM]), (0, 0), 1.0), 0)
b_a = b_a * ((xx > 380) | (yy < 530))  # (not his shoe nor his hem)
d5, u5 = stick(*KEYS[BROOM][3:]); keep = np.where(u5 > 0.99, 1, np.clip(w5 * 1.6, 0, 1)) * (b_a > 0)
broom = pics[BROOM] * keep[..., None]
# him without it: the cassock closed over the stick
bodies = []
for i, a in enumerate(pics):
    _, cut = split(i, a); d, u = stick(*KEYS[i][3:])
    m = ((cut > 0) & (u < 1)).astype(np.uint8); u8 = lambda v: (np.clip(v, 0, 1) * 255).astype(np.uint8)
    rgb = cv2.inpaint(u8(a[..., :3]), m, 7, cv2.INPAINT_TELEA).astype(np.float32) / 255
    al = cv2.GaussianBlur(cv2.inpaint(u8(a[..., 3]), m, 7, cv2.INPAINT_NS).astype(np.float32) / 255, (0, 0), 1.5); al = sm(0.35, 0.65, al)
    al = np.where(m > 0, al, a[..., 3])[..., None]
    bodies.append(np.concatenate([np.where(m[..., None] > 0, np.minimum(rgb, 0.13) * al, a[..., :3]), al], -1).astype(np.float32))
# from below the knees down: the painting whose broom is furthest out (nothing of it over the hem or the shoes)
legs = bodies[-1].copy(); legs[(xx > 374) & (yy > 440)] = 0


def grey(a): return (cv2.cvtColor((a[..., :3] + (1 - a[..., 3:]) * np.array([.2, .9, .4], np.float32)).astype(np.float32), cv2.COLOR_RGB2GRAY) * 255).clip(0, 255).astype(np.uint8)


def flow(a, b):
    d = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); d.setFinestScale(1); d.setPatchSize(12); d.setPatchStride(4); d.setVariationalRefinementIterations(10)
    return cv2.GaussianBlur(d.calc(grey(a), grey(b), None), (0, 0), 3)


FL = [(flow(bodies[i], bodies[i + 1]), flow(bodies[i + 1], bodies[i])) for i in range(len(KEYS) - 1)]
warp = lambda a, f, t: cv2.remap(a, xx - t * f[..., 0], yy - t * f[..., 1], cv2.INTER_LINEAR)
POS = [k[4][0] for k in KEYS]


def at(u):
    x = POS[0] + (POS[-1] - POS[0]) * u; i = max(0, min(len(POS) - 2, int(np.searchsorted(POS, x, 'right')) - 1))
    return i, (x - POS[i]) / (POS[i + 1] - POS[i])


def frame(u, v):
    i, t = at(u); a, b = bodies[i], bodies[i + 1]; F, B = FL[i]
    s = sm(0.25, 0.75, t)  # (the pictures change over in the middle of the way, the movement runs evenly)
    up = warp(a, F, t) * (1 - s) + warp(b, B, 1 - t) * s
    # the cassock's edge beside the stick: from the painting where the stick is nowhere near it, under his hand
    al = np.maximum(up[..., 3], 1e-3); skin = cv2.GaussianBlur(cv2.dilate(sm(0.08, 0.16, (up[..., 0] - up[..., 2]) / al) * (up[..., 0] / al > 0.3) * (yy < 392) * (up[..., 3] > 0.5), np.ones((3, 3))), (0, 0), 1)
    j = (sm(346, 364, yy) * sm(296, 306, xx) * (1 - np.clip(skin, 0, 1)))[..., None]; up = up * (1 - j) + bodies[0] * j
    k = sm(446, 486, yy)[..., None]; body = up * (1 - k) + legs * k
    P = lambda j: tuple(KEYS[i][j][c] * (1 - t) + KEYS[i + 1][j][c] * t for c in (0, 1))
    h, n = P(3), P(4); h0, n0 = KEYS[BROOM][3:]
    an = math.atan2(n[1] - h[1], n[0] - h[0]) - math.atan2(n0[1] - h0[1], n0[0] - h0[0])
    # where each point of the broom comes from; the straw below its binding turned a little further, against the stroke
    X, Y = xx - h[0], yy - h[1]; c, q = math.cos(an), math.sin(an); X, Y = c * X + q * Y, -q * X + c * Y
    d = np.array([n0[0] - h0[0], n0[1] - h0[1]], float); L = np.hypot(*d); d /= L
    lo = sm(L * 1.12, L * 1.62, X * d[0] + Y * d[1]) * math.radians(7.5) * v
    X2, Y2 = X - d[0] * L, Y - d[1] * L; X, Y = np.cos(lo) * X2 + np.sin(lo) * Y2 + d[0] * L, -np.sin(lo) * X2 + np.cos(lo) * Y2 + d[1] * L
    br = cv2.remap(broom, (X + h0[0]).astype(np.float32), (Y + h0[1]).astype(np.float32), cv2.INTER_LINEAR)
    out = br + body * (1 - br[..., 3:])
    return out


BOX = (110, 40, 570, 712)
if __name__ == '__main__':
    out = 20  # paintings on the way out; a little more leisurely back
    for f in range(N):
        g = f / out if f < out else 1 + (f - out) / (N - out)
        u = (1 - math.cos(math.pi * g)) / 2; v = math.sin(math.pi * g)
        o = np.clip(frame(u, v), 0, 1); al = np.maximum(o[..., 3:], 1e-4); o = np.concatenate([np.clip(o[..., :3] / al, 0, 1), o[..., 3:]], -1)
        Image.fromarray((o * 255 + 0.5).astype(np.uint8), 'RGBA').crop(BOX).save(f'{OUT}/tomas_sweep_{f:02d}.webp', quality=86, method=4)
    print(json.dumps({'w': BOX[2] - BOX[0], 'hh': BOX[3] - BOX[1], 'h': TALL, 'ax': AX - BOX[0], 'fy': FY - BOX[1], 'top': 12}))
