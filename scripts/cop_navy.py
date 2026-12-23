# Officer Teixeira's trousers in one navy (his standing painting's): in some paintings they came out grey. A colour shift only.
#   python3 scripts/cop_navy.py <sprite.webp> ...    in place
import sys, numpy as np, os
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ludo_fit as LF
from scipy import ndimage as ndi


def trousers(L, a, top):
    # dark, nearly without colour, below the belt, not the black shoes: his, never Alan's jeans
    H = a.shape[0]; y = np.arange(H)[:, None] / H; C = np.hypot(L[..., 1], L[..., 2])
    m = (a > .5) & (y > top) & (y < .90) & (L[..., 0] > 7) & (L[..., 0] < 36) & (C < 19) & (L[..., 2] < 4)
    m = ndi.binary_opening(m, iterations=2); lab, n = ndi.label(m)
    return lab == 1 + int(np.argmax(ndi.sum(m, lab, range(1, n + 1)))) if n else m


ref = Image.open(os.path.join(LF.ROOT, 'art/sprites/cop_visit.webp')).convert('RGBA'); RL = LF.lab(ref); RM = RL[trousers(RL, np.asarray(ref.getchannel('A')) / 255, .5)].mean(0)
for f in sys.argv[1:]:
    im = Image.open(f).convert('RGBA'); L = LF.lab(im); al = np.asarray(im.getchannel('A')); m = trousers(L, al / 255, .47)
    d = (RM - L[m].mean(0)) * [.5, 1, 1]; w = ndi.gaussian_filter(ndi.binary_closing(m, iterations=3).astype(float), 2)[..., None]
    print(os.path.basename(f), 'shift', d.round(1), 'area', round(float(m.sum() / (al > 127).sum()), 2))
    Image.fromarray(np.dstack([LF.unlab(L + d * w), al]), 'RGBA').save(f, 'WEBP', quality=92, method=6, exact=True)
