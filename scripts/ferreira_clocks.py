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
# each wall clock's face in the 2026-12-22 repaint, in px of the 2x painting: hub x, y, half width, half height (most are
# oval), read off the painted hands (log 107)
FACES = [(603, 195, 63, 63), (854, 178, 83, 85), (1155, 185, 87, 90), (1501, 205, 57, 60), (1719, 147, 38, 39), (1929, 146, 61, 68),
         (2209, 160, 75, 79), (2457, 170, 59, 60), (446, 105, 20, 23), (2031, 288, 21, 26), (415, 391, 37, 45), (551, 386, 43, 45),
         (701, 347, 36, 47), (1022, 395, 40, 53), (1266, 417, 22, 27), (1335, 304, 40, 48), (1642, 360, 30, 36), (1820, 339, 34, 41),
         (416, 568, 26, 33), (673, 531, 32, 43), (810, 595, 52, 68), (938, 543, 26, 35), (1036, 576, 24, 31), (1155, 634, 33, 55),
         (1248, 554, 26, 35), (1345, 513, 37, 47), (1446, 637, 43, 50), (1589, 574, 35, 42), (1723, 506, 54, 70), (409, 739, 23, 33),
         (517, 691, 29, 41), (625, 682, 35, 45), (717, 758, 17, 33), (936, 693, 21, 22), (1308, 685, 21, 26), (1793, 679, 25, 33),
         (1998, 1054, 39, 43)]
HOUR, MINUTE = (3 + 12 / 60) / 12 * 360, 12 / 60 * 360     # 03:12: 96 and 72 degrees from twelve


def hand(img, cx, cy, ang, length, width, tail, col):
    # a painted clock hand: a thin shaft from a short tail through the hub, a small spade near the tip, then a point
    a = math.radians(ang); dx, dy = math.sin(a), -math.cos(a); px, py = -dy, dx
    P = lambda d, s=0: (cx + dx * d + px * s, cy + dy * d + py * s)
    shaft = np.array([P(-tail, width * 0.5), P(length * 0.78, width * 0.35), P(length * 0.78, -width * 0.35), P(-tail, -width * 0.5)], np.float32)
    spade = np.array([P(length * 0.66), P(length * 0.76, width * 1.4), P(length), P(length * 0.76, -width * 1.4)], np.float32)
    for poly in (shaft, spade): cv2.fillPoly(img, [np.round(poly * 8).astype(np.int32)], col, lineType=cv2.LINE_AA, shift=3)


def main():
    im = cv2.imread(SRC); H, W = im.shape[:2]
    out = im.copy(); alpha = np.zeros((H, W), np.float32); faces = []
    for x, y, r, ry in FACES:
        faces.append((x, y, r, True))
        disc = np.zeros((H, W), np.uint8); cv2.ellipse(disc, (x, y), (int(r * 0.70), int(ry * 0.70)), 0, 0, 360, 255, -1)   # the hands live inside the numerals
        lum = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
        face_v = np.median(lum[disc > 0])
        # the painted hands: clearly darker than the face around them, inside the disc
        dark = ((lum < face_v * 0.80) & (disc > 0)).astype(np.uint8) * 255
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
        a = np.zeros((H, W), np.float32); cv2.ellipse(a, (x, y), (int(r * 0.76), int(ry * 0.76)), 0, 0, 360, 1, -1)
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
