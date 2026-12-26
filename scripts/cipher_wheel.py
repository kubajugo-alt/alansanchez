# The cipher wheel on the Weeping Stone (js/story/ch3.js openCipher): the stone's own round relief, taken from its painting
# (art/layers/convent_stone.webp) and squared up, inside two plain stone rings; the letters are cut into the rings by the game.
#   python3 scripts/cipher_wheel.py   ->  art/layers/cipher_wheel.webp (relief, inner ring), cipher_ring.webp (the ring that turns)
import numpy as np
from PIL import Image, ImageFilter
N = 960; rng = np.random.default_rng(1755)
yy, xx = np.mgrid[0:N, 0:N]; dx, dy = (xx - N / 2 + .5) / (N / 2), (yy - N / 2 + .5) / (N / 2); r = np.hypot(dx, dy)
def noise(k, stretch=(1, 1)):
    a = Image.fromarray((rng.random((max(2, int(N / k / stretch[1])), max(2, int(N / k / stretch[0])))) * 255).astype('uint8'))
    return np.asarray(a.resize((N, N), Image.BICUBIC), float) / 255 - .5
grain = noise(150) * .5 + noise(60, (1.6, 1)) * .45 + noise(24, (2.2, 1)) * .3 + noise(8, (2.5, 1)) * .16 + noise(3) * .07
cracks = np.clip(np.abs(noise(110) + noise(40) * .35) * 26, 0, 1)                   # hair cracks where the noise crosses nought
stone = np.array([134, 118, 90.])[None, None] * (1 + .42 * grain)[..., None] * (.72 + .28 * cracks)[..., None]
def ring(a, b, w=.016):  # light on a flat ring with rounded edges, lit from the upper left
    s = np.zeros((N, N)); lit = (-dx * .6 - dy * .8) / np.maximum(r, .01)
    for e, sg in ((a, -1), (b, 1)): s += sg * lit * np.exp(-((r - e) / w) ** 2)
    return s
def save(rgb, al, f): Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(al, 0, 1) * 255]).astype('uint8')).save(f, quality=90)
edge = lambda a, b: np.clip((r - a) * N / 2 + .5, 0, 1) * np.clip((b - r) * N / 2 + .5, 0, 1)
src = Image.open('art/layers/convent_stone.webp').convert('RGB')
cx, cy, ax, ay = 251, 497, 112, 163                                               # the relief's round frame, seen at an angle
D = int(N * .56); rel = src.crop((cx - ax, cy - ay, cx + ax, cy + ay)).resize((D, D), Image.LANCZOS).filter(ImageFilter.UnsharpMask(3, 90, 2))
base = np.zeros((N, N, 3)); o = (N - D) // 2; base[o:o + D, o:o + D] = np.asarray(rel, float) * 1.22 + np.asarray(rel, float) * 0
g = noise(5) * .1 + noise(16) * .1; base *= (1 + g)[..., None]
inner = stone * (.84 + .55 * ring(.56, .755))[..., None]
m = edge(.545, .77)[..., None]; out = base * (1 - m) + inner * m
out *= (1 - .75 * np.exp(-((r - .55) / .012) ** 2) - .8 * np.exp(-((r - .77) / .008) ** 2))[..., None]
save(out, np.clip((.775 - r) * N / 2, 0, 1), 'art/layers/cipher_wheel.webp')
flat = np.exp(-((r - .785) / .010) ** 2) + np.exp(-((r - .985) / .012) ** 2)           # (it turns: no side of it is lit here)
save(np.roll(stone, 211, 1) * (.98 - .5 * flat)[..., None], edge(.775, .992), 'art/layers/cipher_ring.webp')
