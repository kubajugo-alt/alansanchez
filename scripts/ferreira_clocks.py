#!/usr/bin/env python3
# Ferreira's wall clocks stopped at 03:12, as the story has it ("every clock in the shop says 03:12"; alan_clocks).
# The painting (art/bg/ferreira*.jpg, unchanged) shows them at about 10:10 and noon. This makes an overlay layer
# instead: for each wall clock, the painted hands are taken out of the face (inpainted from the face around them) and
# new hands are drawn at 03:12 in the painting's own dark hand colour, softened to its brushwork. Only the face discs
# are in the layer; everything else is transparent. The brass tide clock on the bench (its own puzzle) is left alone.
#   python3 scripts/ferreira_clocks.py            -> art/layers/ferreira_0312.webp (2560x1440, drawn at 1280x720)
#   python3 scripts/ferreira_clocks.py --preview  -> also a before/after sheet in the scratchpad given by $OUT
import json, math, os, sys
import cv2, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'art/bg2x/ferreira.jpg')          # the 2x upscale of the painting (art/bg2x, approved)
OUT = os.path.join(ROOT, 'art/layers/ferreira_0312.webp')
# each wall clock's face, by eye on a 1600x900 view: (x, y, radius); refined to the painted face below
GUESS = [(375, 110, 40), (530, 105, 45), (722, 110, 52), (937, 118, 35), (1073, 95, 22), (1205, 85, 37), (1380, 97, 42),
         (1530, 95, 30), (282, 70, 14), (1270, 180, 15), (260, 240, 25), (343, 240, 25), (437, 215, 22), (637, 245, 25),
         (790, 260, 18), (833, 188, 22), (1024, 225, 15), (1137, 212, 18), (260, 355, 20), (420, 325, 20), (508, 365, 33),
         (587, 330, 20), (647, 355, 18), (722, 400, 28), (780, 340, 18), (838, 320, 20), (900, 395, 27), (992, 355, 22),
         (1075, 312, 33), (255, 463, 17), (325, 425, 20), (392, 420, 20), (450, 465, 17), (585, 435, 15), (815, 430, 16),
         (1120, 425, 18), (1250, 655, 22)]
K = 2560 / 1600
HOUR, MINUTE = (3 + 12 / 60) / 12 * 360, 12 / 60 * 360     # 03:12: 96 and 72 degrees from twelve


def refine(gray, x, y, r):
    # the strongest circle near the guess, within a third of its radius
    pad = int(r * 1.6); x0, y0 = max(0, x - pad), max(0, y - pad)
    crop = cv2.GaussianBlur(gray[y0:y + pad, x0:x + pad], (0, 0), 1.5)
    cs = cv2.HoughCircles(crop, cv2.HOUGH_GRADIENT, dp=1, minDist=r, param1=60, param2=18, minRadius=int(r * 0.7), maxRadius=int(r * 1.3))
    if cs is None: return x, y, r, False
    best = min(cs[0], key=lambda c: math.hypot(c[0] + x0 - x, c[1] + y0 - y) + abs(c[2] - r) * 0.5)
    bx, by, br = best[0] + x0, best[1] + y0, best[2]
    if math.hypot(bx - x, by - y) > r * 0.45: return x, y, r, False
    return int(round(bx)), int(round(by)), int(round(br)), True


def hand(img, cx, cy, ang, length, width, tail, col):
    # a painted clock hand: a thin shaft from a short tail through the hub, a small spade near the tip, then a point
    a = math.radians(ang); dx, dy = math.sin(a), -math.cos(a); px, py = -dy, dx
    P = lambda d, s=0: (cx + dx * d + px * s, cy + dy * d + py * s)
    shaft = np.array([P(-tail, width * 0.5), P(length * 0.78, width * 0.35), P(length * 0.78, -width * 0.35), P(-tail, -width * 0.5)], np.float32)
    spade = np.array([P(length * 0.66), P(length * 0.76, width * 1.4), P(length), P(length * 0.76, -width * 1.4)], np.float32)
    for poly in (shaft, spade): cv2.fillPoly(img, [np.round(poly * 8).astype(np.int32)], col, lineType=cv2.LINE_AA, shift=3)


def main():
    im = cv2.imread(SRC); H, W = im.shape[:2]
    gray = cv2.cvtColor(cv2.convertScaleAbs(im, alpha=2.2, beta=10), cv2.COLOR_BGR2GRAY)
    out = im.copy(); alpha = np.zeros((H, W), np.float32); faces = []
    for gx, gy, gr in GUESS:
        x, y, r, ok = refine(gray, int(gx * K), int(gy * K), int(gr * K))
        faces.append((x, y, r, ok))
        R = int(r * 0.70)                                     # the hands live inside the ring of numerals
        disc = np.zeros((H, W), np.uint8); cv2.circle(disc, (x, y), R, 255, -1)
        lum = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
        face_v = np.median(lum[disc > 0])
        # the painted hands: clearly darker than the face around them, inside the disc
        dark = ((lum < face_v * 0.72) & (disc > 0)).astype(np.uint8) * 255
        dark = cv2.dilate(dark, np.ones((5, 5), np.uint8))
        hp = (dark > 0) & (lum < face_v * 0.6)                 # the old hands' own ink: the darkest of their pixels
        col = np.percentile(im[hp], 12, axis=0) if hp.sum() > 20 else np.array([18, 20, 24])
        clean = cv2.inpaint(out, dark, 5, cv2.INPAINT_TELEA)
        out[disc > 0] = clean[disc > 0]
        # new hands at 03:12, in the old hands' colour, lit as the face is (darker where the face is in shadow)
        hands = np.zeros_like(out); m = np.zeros((H, W), np.uint8)
        for ang, ln, wd, tl in [(HOUR, 0.44, 0.045, 0.10), (MINUTE, 0.66, 0.028, 0.14)]:
            hand(hands, x, y, ang, r * ln, max(1.6, r * wd), r * tl, tuple(int(v) for v in col))
            hand(m, x, y, ang, r * ln, max(1.6, r * wd), r * tl, 255)
        cv2.circle(hands, (x, y), max(2, int(r * 0.055)), tuple(int(v) for v in col), -1, cv2.LINE_AA); cv2.circle(m, (x, y), max(2, int(r * 0.055)), 255, -1, cv2.LINE_AA)
        mf = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 0.9)[..., None]   # as soft as the painted lines
        out = (out * (1 - mf) + hands * mf).astype(np.uint8)
        a = np.zeros((H, W), np.float32); cv2.circle(a, (x, y), int(r * 0.74), 1, -1)
        alpha = np.maximum(alpha, cv2.GaussianBlur(a, (0, 0), 2))
    rgba = np.dstack([out, (alpha * 255).astype(np.uint8)])
    cv2.imwrite(OUT, rgba, [cv2.IMWRITE_WEBP_QUALITY, 92])
    print(OUT, f'{sum(1 for f in faces if f[3])} of {len(faces)} faces refined')
    json.dump(faces, open(os.path.join(os.environ.get('OUT', '/tmp'), 'ferreira_faces.json'), 'w'))
    if '--preview' in sys.argv:
        d = os.environ.get('OUT', '/tmp')
        b = cv2.convertScaleAbs(im, alpha=2.2, beta=10); a2 = cv2.convertScaleAbs(out, alpha=2.2, beta=10)
        for x, y, r, ok in faces: cv2.circle(b, (x, y), r, (0, 255, 0) if ok else (0, 0, 255), 2)
        cv2.imwrite(os.path.join(d, 'ferreira_before.jpg'), cv2.resize(b, (1600, 900)))
        cv2.imwrite(os.path.join(d, 'ferreira_after.jpg'), cv2.resize(a2, (1600, 900)))


if __name__ == '__main__':
    main()
