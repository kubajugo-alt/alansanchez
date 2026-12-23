#!/usr/bin/env python3
# Contact sheet of finished Ludo runs, one row each (every nth frame and the last):
#   python3 scripts/ludo_sheet.py out.jpg [--n 12] run ...
import glob, os, sys
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
a = sys.argv[1:]; N = 12
if '--n' in a: i = a.index('--n'); N = int(a[i + 1]); del a[i:i + 2]
rows = []
for n in a[1:]:
    fs = sorted(glob.glob(os.path.join(ROOT, 'art/review/ludo', n, 'up/f*.png')))
    if not fs: print('no frames:', n); continue
    st = max(1, len(fs) // N); fs = fs[::st][:N] + [fs[-1]]
    ims = [Image.open(f).convert('RGBA') for f in fs]; h = 215; w = int(ims[0].width * h / ims[0].height)
    r = Image.new('RGB', (w * len(ims), h), (90, 96, 92))
    for i, im in enumerate(ims): t = im.resize((w, h)); r.paste(t, (i * w, 0), t)
    if r.width > 1900: r = r.resize((1900, int(h * 1900 / r.width)))
    ImageDraw.Draw(r).text((3, 2), n, fill=(255, 240, 200)); rows.append(r)
o = Image.new('RGB', (1900, sum(r.height + 4 for r in rows))); y = 0
for r in rows: o.paste(r, (0, y)); y += r.height + 4
o.save(a[0], quality=88); print(a[0], o.size)
