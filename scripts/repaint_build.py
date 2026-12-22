# Turns the raw repaints (Higgsfield, 2720x1536 or larger PNGs named <picture>__<id>.png) into finished pictures:
# lined up with the original painting, tone matched to it, the quay joined from two repaints, and the variants of a
# room (drawer open, night...) composited onto that room's own repaint so nothing but the changed part differs.
#   python3 scripts/repaint_build.py <folder of raw PNGs> <out folder> [name ...]
# Rooms come out at 2560x1440, stills at 1920x1080.
import sys, os, glob, numpy as np, cv2
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW, OUT = sys.argv[1:3]; ONLY = sys.argv[3:]
isstill = lambda n: n.startswith('still_')
size = lambda n: (1920, 1080) if isstill(n) else (2560, 1440)
def rd(p): return cv2.imread(p).astype(np.float32)
def orig(n): return cv2.resize(rd(f"{ROOT}/{'art/review/bg' if '_tall_' in n else 'art/stills' if isstill(n) else 'art/bg'}/{n}.jpg"), size(n), interpolation=cv2.INTER_CUBIC).clip(0, 255)
def raw(n, sz=None):
    f = sorted(glob.glob(f'{RAW}/{n}__*.png'), key=os.path.getmtime)
    return cv2.resize(rd(f[-1]), sz or size(n), interpolation=cv2.INTER_AREA)
def BL(a, s):  # (a wide blur is taken on a small copy: same result, much quicker)
    if s < 16: return cv2.GaussianBlur(a, (0, 0), s)
    h, w = a.shape[:2]; k = 8
    return cv2.resize(cv2.GaussianBlur(cv2.resize(a, (w // k, h // k), interpolation=cv2.INTER_AREA), (0, 0), s / k), (w, h), interpolation=cv2.INTER_CUBIC)
def BF(a):  # an edge-keeping blur, on a half-size copy
    h, w = a.shape[:2]
    return cv2.resize(cv2.bilateralFilter(cv2.resize(a, (w // 2, h // 2), interpolation=cv2.INTER_AREA), 9, 30, 4), (w, h), interpolation=cv2.INTER_LINEAR)
def punch(r, old):  # and its contrast: the local light and dark as strong as they were (ink lines count for less)
    w = r.shape[1] * .03; br, bo = BL(r, w), BL(old, w); top = 1.35 if r.shape[1] > 2000 else 1.25
    return (br + (r - br) * float(np.clip((old - bo).std() / ((r - br).std() + 1e-3), 1, top))).clip(0, 255)
def tone(new, old, k=1.0, s=0.022):
    # the original's broad light and colour, the repaint's detail: a clamped low-frequency gain, then its overall contrast
    w = new.shape[1] * s
    a, b = BL(old, w) + 3, BL(new, w) + 3
    return punch(new * np.clip(a / b, 0.3, 1.6) ** k, old)
def feather(shape, box, f):  # box in 1280 px
    m = np.zeros(shape[:2], np.float32); q = shape[1] / 1280
    x0, y0, x1, y1 = [int(v * q) for v in box]; m[max(0, y0):y1, max(0, x0):x1] = 1
    return BL(m, f * q)[..., None]
def cais():
    a = raw('cais'); b = raw('caisboats', size('cais'))           # the phone box from one, the boats from the other
    o = orig('cais'); q = 2
    b = b * np.clip((BL(a, 90) + 3) / (BL(b, 90) + 3), .7, 1.4)
    m = np.zeros(a.shape[:2], np.float32); cv2.fillPoly(m, [np.int32([[560, 60], [1280, 60], [1280, 720], [1010, 720], [900, 640], [560, 460]]) * q], 1)
    m = BL(m, 14)[..., None]; j = a * (1 - m) + b * m
    return tone(j, o, .8, .06)
VAR = {  # variant: (base, where it may differ, 1280 px boxes)
    'shop_drawer_nomag': ('shop', [(196, 408, 350, 540)]), 'shop_nomag': ('shop', [(262, 408, 350, 456)]), 'shop_drawer': ('shop', [(196, 464, 300, 540)]),
    'ferreira_drawer': ('ferreira', [(540, 455, 765, 550)]), 'ferreira_drawer_empty': ('ferreira', [(540, 455, 765, 550)]),
    'lavadouro_tall_smalltowel': ('lavadouro', [(832, 396, 1290, 730)]), 'lavadouro_tall_notowel': ('lavadouro', [(832, 396, 1290, 730)]),
    'tavern_noguitar': ('tavern', [(695, 128, 815, 375)])}
SRC = {'shop_nomag': 'shop_drawer_nomag', 'shop_drawer': 'shop_drawer_nomag'}
done = {}
def make(n):
    if n in done: return done[n]
    if n == 'cais': r = cais()
    elif n in VAR:
        base, boxes = VAR[n]; b = make(base); v = tone(raw(SRC.get(n, n)), orig(n if n not in SRC else SRC[n])); r = b
        for bx in boxes: m = feather(b.shape, bx, 3); r = r * (1 - m) + v * m
    elif n in ('shop_night', 'tavern_night'):                       # the new day painting under the old night's light
        base = n.split('_')[0]; d, o, od = make(base), orig(n), orig(base)
        g = np.clip((BF(o) + 1) / (BF(od) + 1), 0, 1.5); r = punch(d * BL(g, 3), o)
    else:
        o = orig(n); a = raw(n)
        if n == 'still_tr5_cistern':                               # the second repaint only for its clean pillar (it painted people in)
            m = feather(a.shape, (1010, 0, 1172, 470), 5); a = cv2.resize(rd(f'{RAW}/{n}__a88c.png'), size(n), interpolation=cv2.INTER_AREA) * (1 - m) + a * m
        fix = {'cistern': (1000, 20, 1170, 500), 'still_tr5_cistern': (1010, 20, 1180, 500)}.get(n)
        r = tone(a, o)
        if fix: m = feather(a.shape, fix, 12); r = r * (1 - m) + tone(a, o, 1, .12) * m
    if n == 'still_newspaper':                                     # its lettering stays the original's: the repaint misspells the small print
        o4 = cv2.warpAffine(orig(n), np.float32([[1, 0, 3], [0, 1, 4]]), (r.shape[1], r.shape[0]), borderMode=cv2.BORDER_REPLICATE)
        m = np.zeros(r.shape[:2], np.float32); cv2.fillPoly(m, [np.int32([[296, 456], [1048, 372], [1108, 588], [330, 684]])], 1); m = BL(m, 3)[..., None]
        ink = np.clip(o4 / (cv2.dilate(cv2.medianBlur(o4.clip(0, 255).astype(np.uint8), 5), np.ones((25, 25), np.uint8)).astype(np.float32) + 1), 0, 1)
        paper = BL(cv2.morphologyEx(r.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((31, 31), np.uint8)).astype(np.float32), 4)
        r = r * (1 - m) + (paper * ink) * m
    done[n] = r; return r
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    names = ONLY or sorted({os.path.basename(f).split('__')[0] for f in glob.glob(RAW + '/*__*.png')} - {'caisboats'} | set(VAR) | {'shop_night', 'tavern_night'})
    for n in names:
        cv2.imwrite(f'{OUT}/{n}.jpg', make(n).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90]); print(n, end=' ', flush=True)
