# Three things laid over a repainted room, repainted with it so they're as sharp: the open filing drawer, the washed
# stone, the clapper in Lacerda's case. Each was composited onto the new room, repainted, and only its own box is kept,
# lined up and tone matched, as a layer at twice the scene's size.
#   python3 scripts/repaint_variants.py <folder with v_<name>.jpg (sent) and v_<name>.png (repainted)>
import sys, os, numpy as np, cv2
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = sys.argv[1]; sys.argv = ['', D, D]
sys.path.insert(0, ROOT + '/scripts'); from repaint_build import tone, BL
from PIL import Image
V = {'drawer': ('police_drawer', 'police', (1006, 452, 1212, 655)), 'stone': ('convent_stone', 'convent', (14, 88, 246, 512)), 'tongue': ('antiques_case_tongue', 'antiques', (668, 276, 880, 440))}
for v, (name, bg, (x0, y0, x1, y1)) in V.items():
    base = cv2.imread(f'{ROOT}/art/bg2x/{bg}.jpg').astype(np.float32); sent = cv2.imread(f'{D}/v_{v}.jpg').astype(np.float32)
    im = tone(cv2.resize(cv2.imread(f'{D}/v_{v}.png'), (2560, 1440), interpolation=cv2.INTER_AREA).astype(np.float32), sent)
    s = (slice(y0 * 2, y1 * 2), slice(x0 * 2, x1 * 2)); g = lambda a: cv2.cvtColor(a[s].clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
    (dx, dy), r = cv2.phaseCorrelate(g(BL(sent, 2)), g(BL(im, 2)), cv2.createHanningWindow((s[1].stop - s[1].start, s[0].stop - s[0].start), cv2.CV_32F)); print(name, 'shift', round(dx, 1), round(dy, 1), 'match', round(r, 2))
    # kept only where it differs from the bare room (and a margin), inside its box, soft edged
    d = BL(np.abs(im - base).mean(2), 3); m = np.zeros(d.shape, np.uint8); m[s] = (d[s] > 9).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((41, 41), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((15, 15), np.uint8)); m = cv2.dilate(m, np.ones((13, 13), np.uint8))
    k = np.zeros_like(m); k[y0 * 2 + 12:y1 * 2 - 12, x0 * 2 + 12:x1 * 2 - 12] = 1; a = BL((m & k).astype(np.float32), 5)[s]
    out = np.dstack([im[s][..., ::-1].clip(0, 255), a.clip(0, 1) * 255]).astype(np.uint8); Image.fromarray(out, 'RGBA').save(f'{ROOT}/art/layers/{name}.webp', 'WEBP', quality=92, method=6)

# The desk phone with its receiver off (Teixeira has it): the receiver painted out of the new room, the wall behind it filled
# in row by row from the wall either side. Points in px of the 2560 painting x3, from (1560, 670).
b = cv2.cvtColor(cv2.imread(f'{ROOT}/art/bg2x/police.jpg'), cv2.COLOR_BGR2RGB).astype(np.float32)
P = [(138, 190), (160, 138), (240, 106), (370, 91), (500, 101), (595, 128), (645, 178), (656, 220), (645, 266), (590, 268), (560, 252), (530, 218), (520, 178), (506, 170), (505, 152), (480, 150), (478, 159), (342, 159), (340, 153), (308, 153), (306, 185), (301, 238), (270, 256), (195, 270), (150, 262), (140, 225)]
m = np.zeros(b.shape[:2], np.float32); cv2.fillPoly(m, [np.int32([[1560 + x / 3, 670 + y / 3] for x, y in P])], 1); m = BL(m, 1.0)[..., None]
f = b.copy(); l, r = b[:, 1560:1576].mean(1), b[:, 1784:1796].mean(1)
for y in range(695, 765):
    t = np.linspace(0, 1, 190)[:, None]; f[y, 1600:1790] = l[y] * (1 - t) + r[y] * t
f[695:765, 1600:1790] = BL(f[695:765, 1600:1790], 1.5) + (b[695:765, 1790:1980] - BL(b[695:765, 1790:1980], 3))[:, ::-1] * .7
out = np.dstack([f.clip(0, 255), m * 255])[680:780, 1592:1800].astype(np.uint8); Image.fromarray(out, 'RGBA').save(f'{ROOT}/art/layers/police_cradle.webp', 'WEBP', quality=92, method=6)
