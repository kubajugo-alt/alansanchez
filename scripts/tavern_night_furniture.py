# The tavern's card table with its two chairs upside down on it, and Duarte's stool, as painted layers.
#   python3 scripts/tavern_night_furniture.py art/review/cards/closing_time.png
# The painting (Canva, from the empty furniture of npc_cards and the stool of npc_guitar) is flat green behind: the table left,
# the stool right. Table: its legs stand where npc_cards' table stands (355, 610). Stool: seat and legs the size and place
# of the one in npc_guitar (676, 606; in the shop 866, 684). Layers are at 2x (k 0.5): tav_table_night, tav_stool, tav_stool_night, shop_stool.
import os, sys
import numpy as np
from PIL import Image, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'art/layers')
src = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)


def key(a):
    """Green to alpha, the spill taken off the edges."""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.maximum(r, b)
    al = np.clip(1 - (g - m - 12) / 90, 0, 1); al[al < 0.06] = 0
    rgb = a.copy(); rgb[..., 1] = np.minimum(g, m * 0.8 + 4)
    return Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).astype(np.uint8), 'RGBA')


def cut(box, sx, sy):
    im = key(src[box[1]:box[3], box[0]:box[2]])
    p = np.asarray(im).astype(np.float32); p[..., :3] *= p[..., 3:] / 255
    w, h = round(im.width * sx), round(im.height * sy)
    ch = [Image.fromarray(p[..., i]).resize((w, h), Image.LANCZOS) for i in range(4)]
    p = np.dstack([np.asarray(c) for c in ch]); a = p[..., 3:].clip(0, 255); p[..., :3] = p[..., :3] / np.maximum(a / 255, 1e-3)
    return np.dstack([p[..., :3].clip(0, 255), a])


def lit(p, left, right, grey=0):
    """The room's light on it: left and right are the colour at each edge (the night lantern hangs on the right)."""
    x = np.linspace(0, 1, p.shape[1])[None, :, None] ** 1.3
    q = p.copy(); c = p[..., :3] * (1 - grey) + p[..., :3].mean(2, keepdims=True) * grey; q[..., :3] = c * (np.array(left) * (1 - x) + np.array(right) * x); return q


def save(name, p, feet, pad, dark, blur=9):
    """Its soft shadow on the floor under the feet, then the thing itself; prints where the layer goes."""
    h, w = p.shape[:2]; W, H = w + pad * 2, h + pad
    sh = np.zeros((H, W), np.float32); yy, xx = np.mgrid[0:H, 0:W]
    for x, y, rx, ry, k in feet: sh = np.maximum(sh, k * np.clip(1.25 - ((xx - x - pad) / rx) ** 2 - ((yy - y) / ry) ** 2, 0, 1))
    sh = np.asarray(Image.fromarray((sh * 255 * dark).astype(np.uint8)).filter(ImageFilter.GaussianBlur(blur)))
    out = Image.fromarray(np.dstack([np.zeros((H, W, 3), np.uint8), sh]).astype(np.uint8), 'RGBA')
    top = Image.new('RGBA', (W, H)); top.paste(Image.fromarray(p.clip(0, 255).astype(np.uint8), 'RGBA'), (pad, 0))
    out.alpha_composite(top); out.save(os.path.join(OUT, name + '.webp'), quality=92, method=6); print(name, W, H)


T, S = (280, 70, 1160, 1015), (1495, 370, 1840, 970)
ts = 355 / 545 * 292 / 723.84                       # painting px to room px: the table's legs as tall as by day
kx, ky = 0.56 * 326 / 720, 0.48 * 326 / 720         # the stool's
print('table at', 355.8 - (722.5 - T[0]) * ts, 610 - (1003 - T[1]) * ts, 'stool at', 682 - (1667 - S[0]) * kx, 574 - (960 - S[1]) * ky)
t = cut(T, ts * 2, ts * 2); s = cut(S, kx * 2, ky * 2)
f = lambda x, y, b, a, c: ((x - b[0]) * a * 2, (y - b[1]) * c * 2)
tf = [(*f(537, 1000, T, ts, ts), 34, 9, 1), (*f(908, 1000, T, ts, ts), 34, 9, 1), (*f(575, 872, T, ts, ts), 26, 7, .8), (*f(870, 872, T, ts, ts), 26, 7, .8), (*f(715, 945, T, ts, ts), 190, 40, .6)]
sf = [(*f(x, y, S, kx, ky), 18, 6, 1) for x, y in ((1524, 912), (1710, 955), (1808, 902), (1625, 862))] + [(*f(1667, 908, S, kx, ky), 78, 24, .6)]
NL, NR = (0.27, 0.27, 0.37), (0.50, 0.38, 0.36) # (brighter than the room's own dark: the narrator talks about it, so it has to be seen)
save('tav_table_night', lit(t, NL, NR, 0.4), tf, 24, 0.75)
save('tav_stool_night', lit(s, (0.33, 0.29, 0.34), (0.52, 0.38, 0.35), 0.35), sf, 24, 0.75)
save('tav_stool', lit(s, (0.66, 0.54, 0.44), (0.72, 0.58, 0.46)), sf, 24, 0.55)
# in the shop he sits the other way round, at 0.64 of his painting (866, 684)
hx, hy = 0.56 * 0.64, 0.48 * 0.64
p = cut(S, hx * 2, hy * 2)[:, ::-1]
pf = [(p.shape[1] - x * hx / kx, y * hy / ky, a * 1.4, b * 1.4, k) for x, y, a, b, k in sf]
save('shop_stool', lit(p, (0.55, 0.49, 0.44), (0.50, 0.45, 0.40)), pf, 24, 0.55, 12)
