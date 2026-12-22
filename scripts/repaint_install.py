# Puts the repainted pictures (art/review/repaint, made by scripts/repaint_build.py) into the game, and refreshes every
# layer cut from a painting so it matches the new one. Run once per repaint, from the state BEFORE it: the layers'
# outlines come from the old layers. (The paintings before the repaint of 2026-12-22 are in git: 162abb79.)
#   python3 scripts/repaint_install.py
# Layers taken from a painting are saved at twice the scene's size (`k: 0.5` in the room's `layers`), like art/bg2x.
import os, glob, json, numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
SRC = 'art/review/repaint/'
new = {os.path.basename(f)[:-4]: f for f in glob.glob(SRC + '*.jpg')}
rgb = lambda p: np.asarray(Image.open(p).convert('RGB'))
save = lambda im, p, q: im.save(p, 'JPEG', quality=q, optimize=True, progressive=True, subsampling=0 if q > 90 else 2)
old = {}
def OLD(bg):
    if bg not in old: old[bg] = rgb(f'art/bg/{bg}.jpg')
    return old[bg]

L = lambda n: f'art/layers/{n}.webp'
def layer(n): return np.asarray(Image.open(L(n)).convert('RGBA'))
def put(n, col, a, k=2):  # col, a: full painting size (2560); returns its place in scene px
    ys, xs = np.where(a > 0.01); y0, x0 = ys.min() // 2 * 2, xs.min() // 2 * 2; y1, x1 = ys.max() + 1, xs.max() + 1
    out = np.dstack([col[y0:y1, x0:x1], np.clip(a[y0:y1, x0:x1], 0, 1) * 255]).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(L(n), 'WEBP', quality=92, method=6)
    print(json.dumps({n: [int(x0 // 2), int(y0 // 2)], 'size': [int(x1 - x0), int(y1 - y0)]}))
def alpha2(n, x, y):  # a layer's outline, on the 2560 painting
    a = layer(n)[..., 3].astype(np.float32) / 255; h, w = a.shape; f = np.zeros((1440, 2560), np.float32)
    b = cv2.resize(a, (w * 2, h * 2), interpolation=cv2.INTER_CUBIC); f[y * 2:(y + h) * 2, x * 2:(x + w) * 2] = b; return f
def under(bg, hole, soft=3):
    col = rgb(new[bg]); m = (hole > 0.35).astype(np.uint8) * 255
    s = cv2.resize(col, (1280, 720), interpolation=cv2.INTER_AREA); ms = cv2.dilate(cv2.resize(m, (1280, 720), interpolation=cv2.INTER_NEAREST), np.ones((3, 3), np.uint8))
    f = cv2.resize(cv2.inpaint(np.ascontiguousarray(s), ms, 7, cv2.INPAINT_TELEA), (2560, 1440), interpolation=cv2.INTER_CUBIC)
    return f, cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), soft)
def swing(n, bg, xy, uxy):  # the same outlines, the new painting's pixels
    a, u = alpha2(n, *xy), alpha2(n + '_under', *uxy); f, ua = under(bg, u); put(n, rgb(new[bg]), a); put(n + '_under', f, ua)
def poly(pts):
    m = np.zeros((1440, 2560), np.uint8); cv2.fillPoly(m, [np.int32(np.array(pts) * 2)], 1); return m
def traced(n, bg, m, margin):
    a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.2); hole = cv2.dilate(m, np.ones((margin * 4 + 1,) * 2, np.uint8)).astype(np.float32)
    f, ua = under(bg, hole); put(n, rgb(new[bg]), a); put(n + '_under', f, ua)
def pixels(n, bg, x=0, y=0): put(n, rgb(new[bg]), alpha2(n, x, y))   # part of the painting itself
def plate(n, bg, x=0, y=0):  # what's behind a thing that's gone: its own picture, in the new painting's light round it
    l = layer(n); h, w = l.shape[:2]; o = OLD(bg).astype(np.float32); c = cv2.resize(rgb(new[bg]), (1280, 720), interpolation=cv2.INTER_AREA).astype(np.float32)
    B = lambda im: cv2.GaussianBlur(im, (0, 0), 14)
    r = np.clip((B(c) + 2) / (B(o) + 2), .75, 1.35)[y:y + h, x:x + w]
    q = np.dstack([(l[..., :3] * r).clip(0, 255), l[..., 3]]).astype(np.uint8); Image.fromarray(q, 'RGBA').save(L(n), 'WEBP', quality=92, method=6)

# ---- the layers first (they need the old paintings)
for s in ('', '_night'):
    N = s != ''
    swing('street_sign' + s, 'street' + s, (1147, 263), (1140, 256)); swing('street_lantern' + s, 'street' + s, (1112, 287 if N else 304), (1105, 280 if N else 297))
    swing('tavern_lantern_l' + s, 'tavern' + s, (427, 56), (417, 46)); swing('tavern_lantern_r' + s, 'tavern' + s, (956 if N else 957, 66), (946 if N else 947, 56))
swing('lav_lamp', 'lavadouro', (691, 66), (683, 58)); swing('store_lamp', 'se_store', (619, 45), (611, 37))
traced('cabin_lantern', 'cabin', poly([[221, 161], [213, 167], [210, 185], [211, 193], [204, 195], [203, 215], [199, 238], [204, 246], [204, 259], [241, 259], [240, 247], [246, 239], [240, 196], [233, 193], [233, 170], [229, 164]]), 5)
b = poly([[868, 425], [905, 396], [909, 382], [934, 384], [940, 399], [952, 390], [990, 368], [993, 358], [990, 316], [980, 312], [981, 302], [1040, 296], [1088, 297], [1090, 281], [1112, 280], [1118, 296], [1137, 303], [1136, 317], [1130, 319], [1130, 357], [1148, 372], [1150, 392], [1230, 388], [1230, 398], [1221, 426], [1232, 440], [1244, 470], [1242, 494], [1222, 496], [1216, 520], [1202, 546], [1170, 572], [1120, 584], [1040, 594], [945, 603], [932, 605], [923, 600], [913, 565], [893, 520], [878, 480], [867, 445]])
col = rgb(new['cais'])[..., ::-1].copy(); k = np.full(b.shape, cv2.GC_BGD, np.uint8); k[b > 0] = cv2.GC_PR_FGD; k[cv2.erode(b, np.ones((29, 29), np.uint8)) > 0] = cv2.GC_FGD
k[600:1220, 1700:2520] = k[600:1220, 1700:2520]; box = (slice(520, 1240), slice(1680, 2540)); kk = np.ascontiguousarray(k[box])
cv2.grabCut(np.ascontiguousarray(col[box]), kk, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK); g = np.zeros_like(b); g[box] = np.isin(kk, (1, 3))
g = cv2.morphologyEx(g, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); n_, lab, st, _ = cv2.connectedComponentsWithStats(g, 8); g = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
g = cv2.dilate(g, np.ones((3, 3), np.uint8)); traced('cais_boats', 'cais', g, 4); boat = g
pixels('antiques_pendulum', 'antiques', 544, 224); pixels('antiques_weights', 'antiques', 543, 228); pixels('cistern_bell', 'cistern')
for n, bg, x, y in (('antiques_clock', 'antiques', 539, 218), ('antiques_case', 'antiques', 686, 291), ('antiques_case_tongue', 'antiques', 0, 0), ('antiques_photo', 'antiques', 372, 322), ('boat_noline', 'boat', 0, 0),
    ('cabin_notile', 'cabin', 0, 0), ('cistern_plate', 'cistern', 0, 0), ('convent_stone', 'convent', 0, 0), ('police_drawer', 'police', 0, 0), ('police_cradle', 'police', 0, 0)): plate(n, bg, x, y)

# ---- depth maps (parallax): the things that grew stand at the depth they stood at
d = np.asarray(Image.open('art/bg/cais_depth.png')).copy()
def stand(m, v): 
    global d; a = cv2.GaussianBlur(cv2.resize(m.astype(np.float32), (1280, 720), interpolation=cv2.INTER_AREA), (0, 0), 2); d = (d * (1 - a) + v * a).astype(np.uint8)
stand(poly([[84, 216], [100, 203], [148, 191], [190, 203], [212, 225], [217, 492], [190, 504], [113, 500], [84, 455]]), float(np.median(d[300:480, 110:200])))
v = float(np.median(d[470:560, 960:1160])); stand(boat, np.maximum(d, v))
Image.fromarray(d).save('art/bg/cais_depth.png')

# ---- the paintings
for n, f in new.items():
    im = Image.open(f).convert('RGB')
    if n.startswith('still_'): save(im, f'art/stills/{n}.jpg', 88); continue
    save(im.resize((1920, 1080) if n == 'title' else (1280, 720), Image.LANCZOS), f'art/bg/{n}.jpg', 91)
    if n != 'title': save(im, f'art/bg2x/{n}.jpg', 88)
print('ok', len(new))
