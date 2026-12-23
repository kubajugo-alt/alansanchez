#!/usr/bin/env python3
# Clocks that must show the time the story gives them: Lacerda's four tagged clocks (art/closeups/close_clocks.jpg: 03:12,
# 13:28, 06:01, 18:23, the tags of S.showClocks in js/story/docs.js) and, in the epilogue's shelf (art/stills/still_shelf.jpg),
# the clock beside the lit one, stopped at twenty-five to one (narr_post). The painted hands are taken out of the face (filled
# with its own colour, up to the numerals) and new ones drawn in their own colour; each face keeps its hub. Reads the pictures from git
# (REV), so it can run again.   python3 scripts/clock_hands.py <outdir>
import io, math, os, subprocess, sys
import cv2, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); REV = '0a39e874'
# per clock: centre and half size of a square round it (px), hub in it, the old hands (in 500ths of that square: end, width), the new time, where the numerals begin
JOBS = {
    'art/closeups/close_clocks.jpg': [
        ((182, 297, 90), (252, 248), [((134, 178), 36), ((306, 306), 26), ((250, 352), 34)], (3, 12), 133),
        ((440, 316, 75), (252, 254), [((158, 184), 46), ((338, 318), 48), ((170, 326), 46)], (1, 28), 117),
        ((697, 302, 85), (250, 252), [((148, 178), 42), ((348, 194), 30), ((326, 310), 40)], (6, 1), 115),
        ((986, 290, 105), (250, 250), [((150, 178), 44), ((346, 188), 32)], (6, 23), 114)],
    'art/stills/still_shelf.jpg': [((1501, 562, 65), (252, 250), [((160, 178), 34), ((378, 172), 34), ((253, 138), 32), ((290, 284), 34), ((250, 330), 18)], (12, 35), 124)],
}


def hand(ang, length, width, tail, hub, spade):   # polygons in 500ths
    a = math.radians(ang); dx, dy = math.sin(a), -math.cos(a); P = lambda d, s=0: (hub[0] + dx * d - dy * s, hub[1] + dy * d + dx * s)
    yield [P(-tail, width * .5), P(length * .8, width * .4), P(length * .8, -width * .4), P(-tail, -width * .5)]
    yield [P(length * .62, width * .3), P(length * .74, spade), P(length), P(length * .74, -spade), P(length * .62, -width * .3)]


def main(out):
    os.makedirs(out, exist_ok=True)
    for path, clocks in JOBS.items():
        raw = subprocess.run(['git', 'show', f'{REV}:{path}'], cwd=ROOT, capture_output=True, check=True).stdout
        im = cv2.imdecode(np.frombuffer(raw, np.uint8), 1)
        for (cx, cy, r), hub, old, (h, m), inner in clocks:
            k, Z = 2 * r / 500, 8                                         # Z: drawn eight times larger, then reduced
            box = im[cy - r:cy + r, cx - r:cx + r]; src = box.copy(); n = 2 * r
            big = lambda: np.zeros((n * Z, n * Z), np.uint8); S = lambda p: tuple(int(round(v * k * Z)) for v in p)
            down = lambda g: cv2.resize(g, (n, n), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
            g = big()
            for end, w in old: cv2.line(g, S(hub), S(end), 255, max(1, int(w * k * Z)), cv2.LINE_AA)
            hubm = big(); cv2.circle(hubm, S(hub), int(24 * k * Z), 255, -1, cv2.LINE_AA); hubm = down(hubm)
            hole = (down(np.maximum(g, (hubm.repeat(Z, 0).repeat(Z, 1) * 255).astype(np.uint8))) > .05).astype(np.uint8)
            # filled with the face's own colour round about: a blur that counts only bare face (no hands, their shadows or numerals)
            hole = cv2.dilate(hole, np.ones((3, 3), np.uint8)); L = src.astype(np.float32).mean(2); yy, xx = np.mgrid[0:n, 0:n]; rad = np.hypot(xx - hub[0] * k, yy - hub[1] * k)
            hole = (hole > 0) & (rad < inner * k); hole = hole.astype(np.uint8)
            face = (rad < 130 * k) & (hole == 0); near = cv2.GaussianBlur(np.where(face, L, 0), (0, 0), 30 * k) / np.maximum(cv2.GaussianBlur(face.astype(np.float32), (0, 0), 30 * k), 1e-3)
            bare = (face & (L > near * .93)).astype(np.float32); den = cv2.GaussianBlur(bare, (0, 0), 22 * k)[..., None]
            fill = cv2.GaussianBlur(src.astype(np.float32) * bare[..., None], (0, 0), 22 * k) / np.maximum(den, 1e-4)
            soft = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 1.0)[..., None]; soft = np.maximum(soft, hole[..., None] * .97) * (rad[..., None] < (inner + 3) * k)
            clean = src * (1 - soft) + fill * soft
            # the face's own grain back on the filled parts
            blur = cv2.GaussianBlur(src.astype(np.float32), (0, 0), 1.6); grain = src - blur
            ring = (rad < 105 * k) & (hole == 0); pool = grain[ring]
            pool = pool[np.abs(pool).max(1) < 10]; rng = np.random.default_rng(3)
            clean += cv2.GaussianBlur(hole.astype(np.float32), (0, 0), .7)[..., None] * pool[rng.integers(0, len(pool), (n, n))] * .8
            lum = src.mean(2); ink = np.percentile(src[(hole > 0) & (lum < np.percentile(lum[hole > 0], 25))], 25, axis=0)
            g = big()
            for ang, ln, w, tl, sp in (((h % 12 + m / 60) * 30, 104, 13, 20, 13), (m * 6, 158, 9, 26, 8)):
                for poly in hand(ang, ln, w, tl, hub, sp): cv2.fillPoly(g, [np.array([S(p) for p in poly], np.int32)], 255, cv2.LINE_AA)
            a = cv2.GaussianBlur(down(g), (0, 0), .45)[..., None]
            sh = cv2.GaussianBlur(np.roll(down(g), (max(1, round(5 * k)), max(1, round(4 * k))), (0, 1)), (0, 0), 1.6)[..., None]   # the hands' soft shadow on the face
            res = clean * (1 - .28 * sh) * (1 - a) + ink * a
            hb = cv2.GaussianBlur(hubm, (0, 0), .5)[..., None]; res = res * (1 - hb) + src * hb
            box[:] = np.clip(res, 0, 255).astype(np.uint8)
        f = os.path.join(out, os.path.basename(path)); cv2.imwrite(f, im, [cv2.IMWRITE_JPEG_QUALITY, 93]); print(f)


if __name__ == '__main__': main(sys.argv[1])
