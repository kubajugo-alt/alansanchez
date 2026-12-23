#!/usr/bin/env python3
# NOTE: the bookshop's till, telephone and sideboard things were brought to scale after this script (handoff entry 115): running
# it again would bring the old sizes back.
# Objects swapped inside the room paintings (the user, 2026-12-23): the police typewriter turned to its typist, the
# desk phone without its receiver (layer), a smaller till facing the shopkeeper, an open payphone on the quay, the Sé
# stair without its chain (layer), a smaller music box at Lacerda's, the sea-monster panel built into the bookshop's
# wall. Canva repainted a crop of each room; only the outlined patch is taken, laid over the painting it came from
# (art/bg2x and art/bg), relit for the room's other versions (night, morning). Everything outside the patch is untouched.
#   python3 scripts/room_objects.py <outdir>      sources: art/review/objects/src/*.jpg (the repainted crops)
#   (reads the paintings as they were at BASE, so it can be run again)
import cv2, numpy as np, subprocess, sys, os
BASE = '0a39e874'; SRC = 'art/review/objects/src/'; OUT = sys.argv[1].rstrip('/') + '/'
def base(p): return cv2.imdecode(np.frombuffer(subprocess.check_output(['git', 'show', f'{BASE}:{p}']), np.uint8), 1)
# source crop, room versions, crop box in the 2560x1440 painting, patch outlines (1920 px wide crop), feather, layer name or None
JOBS = [
  ('typewriter', ['police'], (600, 440, 1880, 1160), [[(150, 245), (566, 245), (566, 575), (150, 575)]], 7, None),
  ('phone', ['police'], (600, 440, 1880, 1160), [[(1404, 372), (1800, 372), (1800, 566), (1404, 566)]], 5, 'police_cradle'),
  ('till', ['shop', 'shop_night', 'shop_drawer', 'shop_drawer_nomag', 'shop_nomag'], (1440, 300, 2560, 930), [[(428, 195), (1090, 195), (1090, 735), (1200, 750), (1200, 890), (800, 890), (700, 850), (428, 780)]], 9, None),
  ('payphone', ['cais'], (0, 300, 1280, 1020), [[(195, 85), (725, 85), (725, 1068), (350, 1068), (350, 935), (262, 925), (262, 735), (195, 735)]], 12, None),
  ('stair', ['se_cloister', 'se_cloister_morning'], (0, 640, 1280, 1360), [[(96, 215), (560, 215), (665, 235), (665, 330), (540, 430), (470, 560), (300, 560), (170, 470), (96, 330)]], 8, 'se_stair_open'),
  ('musicbox', ['antiques'], (1680, 560, 2320, 1040), [[(508, 150), (1352, 150), (1352, 1004), (508, 1004)]], 6, None),
  ('monster', ['street', 'street_night'], (280, 340, 1240, 880), [[(690, 195), (1096, 240), (1096, 612), (690, 565)]], 4, None),
]
def align(a, b, polys): # (told from what's round the patch, never from the object itself)
    b = cv2.resize(b, (a.shape[1], a.shape[0]), interpolation=cv2.INTER_CUBIC); o = cv2.SIFT_create(6000); M = np.full(a.shape[:2], 255, np.uint8); [cv2.fillPoly(M, [np.int32(p)], 0) for p in polys]
    ka, da = o.detectAndCompute(cv2.cvtColor(a, 6), M); kb, db = o.detectAndCompute(cv2.cvtColor(b, 6), M)
    m = [x for x, y in cv2.BFMatcher().knnMatch(db, da, k=2) if x.distance < .7 * y.distance]
    H, k = cv2.findHomography(np.float32([kb[x.queryIdx].pt for x in m]), np.float32([ka[x.trainIdx].pt for x in m]), cv2.RANSAC, 3)
    return cv2.warpPerspective(b, H, (a.shape[1], a.shape[0]), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
os.makedirs(OUT, exist_ok=True); done = {}
for name, rooms, (x0, y0, x1, y1), polys, feather, layer in JOBS:
    if len(sys.argv) > 2 and name not in sys.argv[2:]: continue
    if not os.path.exists(SRC + name + '.jpg') or not polys: print('skip', name); continue
    b0 = base(f'art/bg2x/{rooms[0]}.jpg')[y0:y1, x0:x1].astype(np.float32); W, H = x1 - x0, y1 - y0
    H2 = round(1920 * H / W); up = cv2.resize(b0.astype(np.uint8), (1920, H2), interpolation=cv2.INTER_CUBIC)
    new = cv2.resize(align(up, cv2.imread(SRC + name + '.jpg'), polys), (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)
    m = np.zeros((H2, 1920), np.uint8)
    for p in polys: cv2.fillPoly(m, [np.int32(p)], 255)
    m = cv2.resize(cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), feather), (W, H))[..., None]
    # the repaint's own drift in tone, evened out at the patch's edge
    rim = ((m[..., 0] > .02) & (m[..., 0] < .6)).astype(np.float32)[..., None]
    w = cv2.GaussianBlur(rim, (0, 0), 40)[..., None] + 1e-4; new = np.clip(new + cv2.GaussianBlur((b0 - new) * rim, (0, 0), 40) / w * .9, 0, 255)
    for r in rooms:
        key2, key1 = f'bg2x/{r}.jpg', f'bg/{r}.jpg'
        for k in (key2, key1):
            if k not in done: done[k] = base('art/' + k).astype(np.float32)
        v = base('art/' + key2)[y0:y1, x0:x1].astype(np.float32)
        q = new if r == rooms[0] else np.clip(new * (cv2.GaussianBlur(v, (0, 0), 22) + 2) / (cv2.GaussianBlur(b0, (0, 0), 22) + 2), 0, 255)
        if layer: # a separate picture laid over the painting while it applies
            ys, xs = np.where(m[..., 0] > .004); a0, a1, c0, c1 = ys.min() // 2 * 2, ys.max() + 1, xs.min() // 2 * 2, xs.max() + 1
            n = layer + ('' if r == rooms[0] else r.replace(rooms[0], ''))
            im = np.dstack([q, m * 255])[a0:a1, c0:c1].astype(np.uint8); cv2.imwrite(OUT + n + '.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 92])
            print(n, 'at', ((x0 + c0) / 2, (y0 + a0) / 2), 'k 0.5', im.shape); continue
        d = done[key2][y0:y1, x0:x1]; d[:] = d * (1 - m) + q * m
        s = (W // 2, H // 2); d = done[key1][y0 // 2:y1 // 2, x0 // 2:x1 // 2]; mm = cv2.resize(m, s, interpolation=cv2.INTER_AREA)[..., None]
        d[:] = d * (1 - mm) + cv2.resize(q, s, interpolation=cv2.INTER_AREA) * mm
        done[key2 + '!'] = 1
for k, v in done.items():
    if k.endswith('!') or not (k + '!' in done or k.replace('bg/', 'bg2x/') + '!' in done): continue
    os.makedirs(os.path.dirname(OUT + k), exist_ok=True); cv2.imwrite(OUT + k, np.clip(v + .5, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 92])
