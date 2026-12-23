#!/usr/bin/env python3
"""A contact sheet from a film (scripts/tests/film.mjs), each frame marked with its time in ms.
  film_sheet.py <filmDir> <out.jpg> [--from MS] [--to MS] [--n 12] [--cols 4] [--crop x,y,w,h] [--w 480] [--at MS,MS,...]
--n frames spread evenly between --from and --to (or the ones nearest each --at time); --crop in game px (1280x720)."""
import argparse, os, re
from PIL import Image, ImageDraw
a = argparse.ArgumentParser(); a.add_argument('dir'); a.add_argument('out')
for k, t, d in (('from', int, 0), ('to', int, 10**9), ('n', int, 12), ('cols', int, 4), ('w', int, 480)): a.add_argument('--' + k, type=t, default=d, dest=k + '_')
a.add_argument('--crop'); a.add_argument('--at'); A = a.parse_args()
F = sorted((int(m[1]), f) for f in os.listdir(A.dir) if (m := re.match(r'f_(\d+)\.jpg$', f)))
if A.at: P = [min(F, key=lambda f: abs(f[0] - int(t))) for t in A.at.split(',')]
else:
    R = [f for f in F if A.from_ <= f[0] <= A.to_]; n = min(A.n_, len(R)); P = [R[round(i * (len(R) - 1) / max(1, n - 1))] for i in range(n)]
if not P: raise SystemExit('no frames in that range')
T = []
for t, f in P:
    im = Image.open(os.path.join(A.dir, f)).convert('RGB'); k = im.width / 1280
    if A.crop: x, y, w, h = map(float, A.crop.split(',')); im = im.crop([round(v * k) for v in (x, y, x + w, y + h)])
    im = im.resize((A.w_, round(im.height * A.w_ / im.width)), Image.LANCZOS); d = ImageDraw.Draw(im); d.rectangle([0, 0, 62, 13], fill=0); d.text((3, 1), str(t), fill=(255, 230, 90)); T.append(im)
c = min(A.cols_, len(T)); h = T[0].height; S = Image.new('RGB', (c * A.w_, -(-len(T) // c) * h))
for i, im in enumerate(T): S.paste(im, (i % c * A.w_, i // c * h))
S.save(A.out, quality=88); print(A.out, S.size, len(T), 'frames')
