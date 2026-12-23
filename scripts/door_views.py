#!/usr/bin/env python3
"""What can be seen through each door when it opens (js/story/doors.js): art/layers/door_*.webp.
Cut from the game's own paintings, softened, as something a few metres off.   python3 scripts/door_views.py"""
import cv2, numpy as np
B = 'art/bg2x/'
def cut(room, x0, y0, x1, y1, w, h, blur=1.6, gain=1.0, tint=(1, 1, 1)):
    im = cv2.imread(B + room + '.jpg')[y0 * 2:y1 * 2, x0 * 2:x1 * 2]
    im = cv2.GaussianBlur(cv2.resize(im, (w * 2, h * 2), interpolation=cv2.INTER_AREA), (0, 0), blur).astype(np.float32)
    return np.clip(im * gain * np.array(tint, np.float32), 0, 255)
def save(name, im): cv2.imwrite(f'art/layers/{name}.webp', im.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
save('door_street', cut('street', 620, 60, 860, 594, 184, 487))
save('door_street_night', cut('street_night', 620, 60, 860, 594, 184, 487))
save('door_shop', cut('shop', 10, 60, 125, 480, 60, 223, 1.0, 1.0))
save('door_tavern', cut('tavern', 820, 60, 1010, 560, 87, 226, 1.0, 1.35))
# The police door is in the side wall, so what's through it is worked out in the room's own perspective: the thickness of
# the wall, then a corridor running alongside the office, its far wall and floor taken from the office's own paint.
def corridor():
    im = cv2.imread(B + 'police.jpg').astype(np.float32); VX, VY = 762, 310; H, C, TOP = .356, .5, .368; T, D = 1.045, .40  # (unit: eye to side wall)
    x, y = np.meshgrid(91 + (np.arange(174) + .5) / 2, 63 + (np.arange(972) + .5) / 2); dx, dy = VX - x, y - VY
    def paint(px, py): return cv2.remap(im, (px * 2).astype(np.float32), (py * 2).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    W = T + D; z = W / dx; Y = dy * z                                              # the corridor's far wall
    u = np.abs(((z - z.min()) / (z.max() - z.min()) * 1.7) % 2 - 1) * 44 + 1; out = paint(u, VY + Y * (VX - u)) * .62
    f = Y > H; zf = H / np.maximum(dy, 1); X = dx * zf                              # its floor
    fl = paint(VX - (X - .55) / (zf * .72), VY + H / (zf * .72)) * .55; out[f] = fl[f]
    ed = np.exp(-np.maximum(0, Y - H + .012) * 60) ; out *= np.where(f, .75 + .25 * (1 - np.exp(-(Y - H) * 14)), 1)[..., None]
    out *= np.clip(1.12 - .55 * (Y + C) / (H + C), .3, 1.1)[..., None]              # lit from a strip light overhead
    wood = cv2.remap(im, ((178 + (x - 91) * .12) * 2).astype(np.float32), (y * 2).astype(np.float32), cv2.INTER_LINEAR)
    hx = VX - (VX - 178) * T; j = x > hx; out[j] = (wood * .62)[j]                  # the jamb at the hinges
    l = dy * T / dx < -TOP; out[l] = (wood * .34)[l]                                # under the lintel
    s = dy * T / dx > H; s &= ~j; k = s & (dy / dx <= H); out[k] = (wood * .5)[k]   # the sill
    out[np.abs(x - hx) < .6] *= .45; return cv2.GaussianBlur(np.clip(out, 0, 255), (0, 0), .8)
save('door_corridor', corridor())
save('door_reserve', cut('se_store', 300, 60, 420, 460, 84, 245, 1.4, .6))
save('door_museum', cut('se_museum', 600, 20, 690, 420, 68, 316, 1.4, .8))
# down the hatch: dark, the cabin's lamplight, the head of the ladder
h = np.zeros((190, 480, 3), np.float32); yy, xx = np.mgrid[0:190, 0:480]
h += np.exp(-(((xx - 150) / 150) ** 2 + ((yy - 200) / 130) ** 2))[..., None] * np.array([28, 74, 128], np.float32) + np.array([8, 10, 13], np.float32)
l = cv2.resize(cv2.imread(B + 'cabin.jpg')[270:640, 880:1240], (190, 230), interpolation=cv2.INTER_AREA).astype(np.float32)[:190]
m = np.zeros((190, 190), np.float32); m[:, 8:182] = 1; m = cv2.GaussianBlur(m, (0, 0), 9)[..., None] * np.linspace(1, .35, 190, dtype=np.float32)[:, None, None]
h[:, 160:350] = h[:, 160:350] * (1 - m) + l * .8 * m
save('door_below', h)
