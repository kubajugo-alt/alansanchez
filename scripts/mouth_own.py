#!/usr/bin/env python3
# Lip-sync for paintings whose mouth is wide open already (a shout through the hands, a belly laugh), where another mouth
# can't be laid: his own painted mouth, its jaw closed by steps (2026-12-23). python3 scripts/mouth_own.py [frame ...]
import json, os, sys
import cv2, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import face_kit as FK
from mouth_carry import faces, ROOT
# frame: middle x, the opening's top and bottom, its half width, where the chin's movement has died away (sprite px), tilt (degrees)
OWN = {'amalia_sing1': (141, 66, 75, 11, 94, -8), 'amalia_sing2': (211, 69, 80, 9, 101, -8), 'amalia_sing3': (234, 66, 77, 9, 98, -16), 'amalia_sing4': (143, 68, 82, 11, 103, -32),
       'amalia_sing5': (149, 68, 79, 11, 100, -27), 'guitar_floor3': (160, 81, 92, 13, 112, -22), 
       'ines_tied_shout': (81, 92, 106, 12, 119, 0), 'ines_tied_struggle': (137, 90, 98, 15, 113, -3), 'vasco_callup': (168, 62, 68, 9, 84, 25),
       'celeste_shout': (147, 62, 80, 9, 99, 0), 'npc_fish_b': (199, 75, 101, 13, 119, 0), 'robe_surge': (298, 63, 75, 9, 89, 0), 'robe_terror': (147, 80, 95, 16, 111, -18),
       'ines_laugh': (125, 81, 92, 20, 108, 0), 'npc_washer1_laugh': (192, 59, 70, 15, 86, 20), 'npc_washer1_howl': (57, 94, 107, 19, 126, -5),
       'npc_washer2_cackle': (205, 81, 91, 16, 109, 10), 'npc_washer2_wheeze': (72, 124, 136, 18, 152, -12), 'npc_laundry_shock': (206, 87, 103, 12, 119, 0),
       'lino_bass3': (148, 56, 72, 22, 91, -20), 'npc_washer1_shock': (227, 91, 109, 11, 123, 0),
       'ze_shout': (286, 94, 114, 12, 134, 20), 'ze_brace': (323, 114, 123, 14, 141, 3)}
JAW = {'A': .1, 'B': .3, 'C': .65, 'D': 1., 'E': .8, 'F': .4}   # how far each shape opens it
JAWS = {'ze_brace': {'A': .15, 'B': .7, 'C': 1.3, 'D': 1.7, 'E': 1.45, 'F': .5}}   # teeth painted together: the wide shapes open them further
D = faces()
for fr in sys.argv[1:] or OWN:
    cx, t, b, hw, end, tilt = OWN[fr]; a = np.asarray(Image.open(FK.sprite_file(fr)).convert('RGBA')).astype(np.float32); H, W = a.shape[:2]
    pre = a.copy(); pre[..., :3] *= a[..., 3:] / 255; h, E, th = b - t, end - t, np.radians(tilt)
    x0, x1, y0, y1 = max(0, int(cx - hw * 1.8 - 6)), min(W, int(cx + hw * 1.8 + 6)), max(0, t - int(hw * .8) - 2), min(H, end + int(hw * .6) + 2)
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32); dx, dy = xx - cx, yy - t
    u, v = dx * np.cos(th) + dy * np.sin(th), -dx * np.sin(th) + dy * np.cos(th)
    w = np.clip((1.7 - np.abs(u) / hw) / .9, 0, 1); w = w * w * (3 - 2 * w)
    for s, k in JAWS.get(fr, JAW).items():
        K = 1 - (1 - k) * w; m = h * K; sv = np.where(v <= 0, v, np.where(v < m, v / K, np.where(v < E, h + (v - m) * (E - h) / (E - m), v)))
        sx, sy = cx + u * np.cos(th) - sv * np.sin(th), t + u * np.sin(th) + sv * np.cos(th)
        q = cv2.remap(pre, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_AREA if k < .5 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        al = np.clip(q[..., 3:], 0, 255); q = np.dstack([np.clip(q[..., :3] * 255 / np.maximum(al, 1), 0, 255), al])
        if k == 1: q = a[y0:y1, x0:x1]
        Image.fromarray(q.astype(np.uint8), 'RGBA').save(f'{ROOT}/art/faces/{fr}_{s}.webp', lossless=True, exact=True)
    D[fr] = {'box': [x0, y0, x1 - x0, y1 - y0], 'mouths': list(JAW), 'eyes': [], 'ok': True}
if __name__ == '__main__':
    p = ROOT + '/js/faces.js'; t = open(p).read(); open(p, 'w').write(t.split('window.FACES = ', 1)[0] + 'window.FACES = ' + json.dumps(D, indent=1) + ';\n')
