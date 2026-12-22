#!/usr/bin/env python3
# Father Tomás redrawn at 51 (design A, approved 2026-12-22): fit each Canva redraw onto the frame it replaces.
# The redraws keep each old frame's pose on a plain light ground. Here the ground is keyed out (flood from the
# border, so the light broom straw inside the figure is kept), then the figure is scaled and moved so its outline
# best overlaps the old frame's (feet and hands where the engine's anchors expect them), on the old canvas size.
#   python3 scripts/tomas51_fit.py <src_dir>   src_dir holds <frame>.jpg for each frame below
#   -> art/sprites/<frame>.webp (the old ones are kept as art/review/tomas80/<frame>.webp)
import os, sys, shutil
import cv2, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOPS = {}
FRAMES = ['tomas', 'tomas_talk', 'tomas_night', 'tomas_night_talk', 'tomas_kneel', 'tomas_sweep', 'tomas_sweepL', 'tomas_sweepR']


def key(img):
    # alpha: everything not connected to the border through ground-coloured pixels
    h, w = img.shape[:2]
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
    ground = np.median(np.concatenate([lab[:8].reshape(-1, 3), lab[-8:].reshape(-1, 3), lab[:, :8].reshape(-1, 3), lab[:, -8:].reshape(-1, 3)]), 0)
    d = np.linalg.norm(lab - ground, axis=2)
    near = (d < 14).astype(np.uint8)
    n, cc = cv2.connectedComponents(near)
    border = set(np.unique(np.concatenate([cc[0], cc[-1], cc[:, 0], cc[:, -1]]))) - {0}
    bg = np.isin(cc, list(border))
    # ground enclosed by the figure (between an arm and the body): large ground-coloured holes go too
    for i in range(1, n):
        if i not in border and (cc == i).sum() > 400: bg |= cc == i
    a = (~bg).astype(np.float32)
    # soft edge: ramp over the ground distance in a thin band round the figure
    band = cv2.dilate(bg.astype(np.uint8), np.ones((5, 5), np.uint8)) & cv2.dilate((~bg).astype(np.uint8), np.ones((5, 5), np.uint8))
    a = np.where(band > 0, np.clip((d - 10) / 22, 0, 1), a)
    a = cv2.erode(a, np.ones((2, 2), np.uint8))                # one pixel in: no pale rim on hair and sleeves
    keep = cv2.morphologyEx((a > 0.5).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, cc, st, _ = cv2.connectedComponentsWithStats(keep)
    if n > 1:
        big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); a = a * (cv2.dilate((cc == big).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0)
    # take the ground's light out of the soft edge pixels (no pale halo on dark rooms)
    g = cv2.cvtColor(np.uint8([[ground]]), cv2.COLOR_LAB2BGR)[0, 0].astype(np.float32)
    af = np.clip(a, 1e-3, 1)[..., None]
    rgb = np.clip((img.astype(np.float32) - g * (1 - af)) / af, 0, 255)
    return rgb.astype(np.uint8), (a * 255).astype(np.uint8)


def fit(new_rgb, new_a, old_a):
    # scale by height, then search scale and offset for the best outline overlap with the old frame
    H, W = old_a.shape
    oy, ox = np.nonzero(old_a > 128); ny, nx = np.nonzero(new_a > 128)
    s0 = (oy.max() - oy.min()) / (ny.max() - ny.min())
    best = None
    for s in s0 * np.linspace(0.94, 1.06, 13):
        a = cv2.resize(new_a, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
        ys, xs = np.nonzero(a > 128)
        # put the feet on the old feet line and the centres together, then refine by a small search
        dy0 = oy.max() - ys.max(); dx0 = int(ox.mean() - xs.mean())
        for dy in range(dy0 - 8, dy0 + 9, 2):
            for dx in range(dx0 - 24, dx0 + 25, 3):
                M = np.float32([[1, 0, dx], [0, 1, dy]])
                w = cv2.warpAffine(a, M, (W, H)) > 128
                o = old_a > 128
                iou = (w & o).sum() / max(1, (w | o).sum())
                if best is None or iou > best[0]: best = (iou, s, dx, dy)
    iou, s, dx, dy = best
    M = np.float32([[s, 0, dx], [0, s, dy]])
    rgb = cv2.warpAffine(new_rgb, M, (W, H), flags=cv2.INTER_AREA)
    a = cv2.warpAffine(new_a, M, (W, H), flags=cv2.INTER_AREA)
    return rgb, a, iou


LEG = {'tomas_sweepL', 'tomas_sweepR'}
FEET = {'tomas', 'tomas_talk', 'tomas_sweep', 'tomas_sweepL', 'tomas_sweepR'}


def anchors(a, name):
    # scripts/matte.py's rules: head-band centre (leg band for the wide sweeps), feet line, head top
    a = a > 128
    rows = np.where(a.any(1))[0]; top, feet = rows.min(), rows.max()
    hx = np.where(a[top: top + max(8, int((feet - top) * 0.09))].any(0))[0]; ax = (hx.min() + hx.max()) / 2; figh = feet - top
    if name in LEG:
        c = np.where(a[top + int(figh * 0.72): top + int(figh * 0.9)].any(0))[0]; ax = (c.min() + c.max()) / 2
    if name in FEET:
        c0, c1 = int(max(0, ax - figh * 0.11)), int(ax + figh * 0.11); feet = np.where(a[:, c0:c1].any(1))[0].max()
    return ax, feet, top


def main():
    src = sys.argv[1]
    keep = os.path.join(ROOT, 'art/review/tomas80'); os.makedirs(keep, exist_ok=True)
    for f in FRAMES:
        p = os.path.join(src, f + '.jpg')
        if not os.path.exists(p): print(f, 'missing'); continue
        old_p = os.path.join(ROOT, 'art/sprites', f + '.webp')
        if not os.path.exists(os.path.join(keep, f + '.webp')): shutil.copy(old_p, keep)
        old = cv2.imread(os.path.join(keep, f + '.webp'), cv2.IMREAD_UNCHANGED)
        img = cv2.imread(p)
        k = 1400 / img.shape[0]                                  # work at about twice the sprite's size
        img = cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        rgb, a = key(img)
        rgb, a, iou = fit(rgb, a, old[..., 3])
        # then onto the old frame's anchors, so js/sprites.js's ax and fy still hold (small moves only)
        oax, ofy, _ = anchors(old[..., 3], f); nax, nfy, _ = anchors(a, f)
        dx, dy = float(np.clip(oax - nax, -12, 12)), float(np.clip(ofy - nfy, -5, 5))
        M = np.float32([[1, 0, dx], [0, 1, dy]]); H, W = a.shape
        rgb = cv2.warpAffine(rgb, M, (W, H)); a = cv2.warpAffine(a, M, (W, H))
        TOPS[f] = int(anchors(a, f)[2])
        cv2.imwrite(old_p, np.dstack([rgb, a]), [cv2.IMWRITE_WEBP_QUALITY, 92])
        print(f, old.shape[1::-1], f'outline overlap {iou:.2f}, moved {dx:+.1f},{dy:+.1f}, head top {TOPS[f]}')
    # the head top in js/sprites.js (the only anchor the new heads change)
    js = os.path.join(ROOT, 'js/sprites.js'); s = open(js).read()
    import re
    for f, top in TOPS.items():
        s, n = re.subn(r'(\n "' + f + r'": \{[^}]*?"top": )[0-9.]+', lambda m: m.group(1) + str(top), s)
        assert n == 1, f
    open(js, 'w').write(s)


if __name__ == '__main__':
    main()
