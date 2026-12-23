#!/usr/bin/env python3
# Fitted runs of the cast (scripts/cast_fit.py) placed as the game places them, one row each, their paintings (red names) between:
#   python3 scripts/cast_sheet.py out.jpg run ...   (every frame stands on its own anchor over a yellow foot line)
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ludo_fit as LF
from PIL import Image, ImageDraw
S = LF.sprites(); R = 190; rows = []
def cell(im, m, w, name=None):
    q = im.width / m['w']; s = R * .8 / m['h']; im = im.resize((max(1, round(im.width / q * s)), max(1, round(im.height / q * s))))
    ax = m['ax']
    if m.get('facesLeft'): im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = m['w'] - ax
    c = Image.new('RGB', (w, R), (92, 98, 104)); d = ImageDraw.Draw(c); y = R - 12; d.line((0, y, w, y), fill=(200, 180, 60)); d.line((w // 2, y - 3, w // 2, y + 8), fill=(255, 90, 90))
    c.paste(im, (round(w / 2 - ax * s), round(y - m['fy'] * s)), im)
    if name: d.text((2, R - 11), name[-16:], fill=(255, 120, 120))
    return c
for n in sys.argv[2:]:
    d = os.path.join(LF.ROOT, 'art/review/ludo', n); r = json.load(open(d + '/cast.json')); job = json.load(open(d + '/job.json'))['spec']
    ks = [json.load(open(os.path.join(LF.ROOT, 'art/review/ludo/keys', k[5:] + '.json')))['sprite'] for k in (job['a'], job.get('mid'), job.get('b')) if k]
    seq = []
    for j, k in enumerate(ks):
        seq.append((k, *LF.load_key(k, S), k))
        if j < len(r['segs']): seq += [(c, Image.open(f'{d}/cast/{c}.webp').convert('RGBA'), r['meta'][c], None) for c in r['segs'][j]]
    w = max(60, min(170, 1900 // len(seq))); w = max(w, 95); cells = [cell(i, m, w, t) for _, i, m, t in seq]
    per = 1900 // w
    for a in range(0, len(cells), per):
        c = Image.new('RGB', (1900, R + 2)); [c.paste(x, (i * w, 0)) for i, x in enumerate(cells[a:a + per])]; ImageDraw.Draw(c).text((3, 2), n, fill='white'); rows.append(c)
o = Image.new('RGB', (1900, len(rows) * (R + 2))); [o.paste(c, (0, i * (R + 2))) for i, c in enumerate(rows)]; o.save(sys.argv[1], quality=86); print(o.size)
