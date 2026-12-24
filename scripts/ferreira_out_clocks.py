#!/usr/bin/env python3
"""The dials in Ferreira's shop window (the street scene art/bg/ferreira_out.jpg), set to 03:12 like every clock of his (docs/STORY.md).
The picture was painted with other times on them: before it became a room painting, the hands were taken out of the faces and
drawn again here, in the painted hands' own colour.      python3 scripts/ferreira_out_clocks.py <painting.png> <out.png>"""
import sys, cv2, numpy as np
sys.path.insert(0, 'scripts')
from ferreira_clocks import hand, HOUR, MINUTE
im = cv2.imread(sys.argv[1]); H, W = im.shape[:2]; k = W / 1280; out = im.copy(); rng = np.random.default_rng(3)
# hub x, y, radius of the face (scene px); how much of the face the hands live in; darkness of the hands against the face
for x, y, r, inner in [(784.3, 290.2, 31.7, .575), (808.2, 398, 26.2, .60), (678, 293.3, 15.8, .66), (871.5, 315, 13, .62)]:
    c = (int(round(x * k)), int(round(y * k))); R = r * k; g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
    disc = np.zeros((H, W), np.uint8); cv2.circle(disc, c, int(R * inner), 255, -1)
    med = np.median(g[disc > 0]); col = np.percentile(im[(disc > 0) & (g < med * .5)], 20, axis=0)
    dark = cv2.dilate(((np.abs(g - med) > med * .13) & (disc > 0)).astype(np.uint8), np.ones((7, 7)))
    clean = cv2.GaussianBlur(cv2.inpaint(im, dark, 7, cv2.INPAINT_TELEA), (0, 0), R * .09).astype(np.float32)
    clean += cv2.GaussianBlur(rng.normal(0, 1, (H, W)), (0, 0), 1.3)[..., None] * 5.5 # the paint's own grain
    a = cv2.GaussianBlur(disc.astype(np.float32) / 255, (0, 0), 1.6)[..., None]; out = (out * (1 - a) + clean * a)
    m = np.zeros((H, W), np.uint8)
    for ang, ln, wd, tl in [(HOUR, .43, .05, .10), (MINUTE, .70, .032, .14)]: hand(m, c[0], c[1], ang, R * ln, max(2, R * wd), R * tl, 255)
    cv2.circle(m, c, max(3, int(R * .065)), 255, -1, cv2.LINE_AA)
    mf = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 1.0)[..., None]; out = out * (1 - mf) + col * mf; out = np.clip(out, 0, 255)
cv2.imwrite(sys.argv[2], out.astype(np.uint8))
