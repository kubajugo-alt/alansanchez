#!/usr/bin/env python3
# The keyframes of a cast run (scripts/ludo_cast.json) on one shared canvas: every painting at the same scale (its own
# standing height, as the game draws it) with its anchor on the same spot, so Ludo sees the figure hold still and
# keep its size between them. Called by scripts/ludo.py for runs that have a 'char'; on its own it only makes the
# files and a sheet to look at:
#   python3 scripts/ludo_compose.py scripts/ludo_cast.json [--sheet out.jpg] [run ...]
# Writes art/review/ludo/keys/<run>_<a|m|b>.png and .json (the painting's sprite data on that canvas, 'sprite': its
# name), used as 'file:<run>_a'. A run's "scale": {"<painting>": 0.9} corrects a painting drawn too large or small.
import json, os, sys
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KEYS = os.path.join(ROOT, 'art/review/ludo/keys')
H = 720.0   # standing height on the canvas (px), as most paintings have it


def sprites():
    sys.path.insert(0, os.path.join(ROOT, 'scripts')); import ludo_fit
    return ludo_fit.sprites()


def compose(run, S, H=H):
    """{'a': 'file:..', 'mid': .., 'b': ..} for the paintings the run names."""
    put = {}
    for slot in ('a', 'mid', 'b'):
        name = run.get(slot)
        if not name: continue
        mir = name.endswith('~'); k = name.rstrip('~'); m = S[k]
        p = os.path.join(ROOT, 'art/sprites', k + '.webp')
        if not os.path.exists(p): p = os.path.join(ROOT, m['src'])
        im = Image.open(p).convert('RGBA'); ax, px = m['ax'], m.get('px')
        # as the sprite data has them when it differs from the file (a painting stored at 1.5x)
        q = im.width / m['w']
        if mir != bool(m.get('facesLeft')):
            im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = m['w'] - ax; px = None if px is None else m['w'] - px
        s = H / m['h'] * (run.get('scale') or {}).get(k, 1.0)
        im = im.resize((max(1, round(im.width / q * s)), max(1, round(im.height / q * s))), Image.LANCZOS)
        dx = (run.get('dx') or {}).get(k, 0)   # a painting whose anchor is off: moved across, px
        put[slot] = dict(im=im, ax=ax * s - dx, fy=m['fy'] * s, px=None if px is None else px * s - dx, pfy=m['pfy'] * s if 'pfy' in m else None, top=m['top'] * s, sprite=k, s=s)
    L = max(v['ax'] for v in put.values()); T = max(v['fy'] for v in put.values())
    R = max(v['im'].width - v['ax'] for v in put.values()); B = max(v['im'].height - v['fy'] for v in put.values())
    pad = run.get('pad', 24); W, HH = round(L + R + 2 * pad), round(T + B + 2 * pad)
    if W * HH > 1000000: return compose(run, S, H * (990000 / (W * HH)) ** 0.5)   # Ludo takes a megapixel at most
    os.makedirs(KEYS, exist_ok=True); out = {}
    for slot, v in put.items():
        x, y = round(pad + L - v['ax']), round(pad + T - v['fy'])
        c = Image.new('RGBA', (W, HH)); c.alpha_composite(v['im'], (x, y))
        meta = {'w': W, 'hh': HH, 'h': H, 'ax': v['ax'] + x, 'fy': v['fy'] + y, 'top': v['top'] + y, 'sprite': v['sprite']}
        if v['px'] is not None: meta.update(px=v['px'] + x, pfy=v['pfy'] + y, rigid=True)
        n = f'{run["name"]}_{slot[0]}'
        c.save(os.path.join(KEYS, n + '.png')); json.dump(meta, open(os.path.join(KEYS, n + '.json'), 'w'), indent=1)
        out[slot] = 'file:' + n
    return out


def main():
    args = sys.argv[1:]; sheet = None
    if '--sheet' in args: i = args.index('--sheet'); sheet = args[i + 1]; del args[i:i + 2]
    spec = json.load(open(args[0]))['runs']; S = sprites(); rows = []
    for r in spec:
        if args[1:] and r['name'] not in args[1:]: continue
        ks = compose(r, S)
        if sheet: rows.append((r['name'], [Image.open(os.path.join(KEYS, v[5:] + '.png')) for v in ks.values()]))
    if not sheet: return
    ch, cells = 230, []
    for n, ims in rows:
        s = min(ch / ims[0].height, 230 / ims[0].width); w, h = int(ims[0].width * s), int(ims[0].height * s)
        c = Image.new('RGB', (w * len(ims) + 8, ch + 18), (90, 96, 92)); ImageDraw.Draw(c).text((3, 2), n, fill=(255, 240, 200))
        for i, im in enumerate(ims): t = im.resize((w, h), Image.LANCZOS); c.paste(t, (i * w, 16), t)
        cells.append(c)
    x = y = 0; W = 1560; pos = []
    for c in cells:
        if x + c.width > W: x = 0; y += ch + 22
        pos.append((x, y)); x += c.width + 4
    o = Image.new('RGB', (W, y + ch + 22), (24, 24, 24))
    for c, p in zip(cells, pos): o.paste(c, p)
    o.save(sheet, quality=88); print(sheet, o.size)


if __name__ == '__main__': main()
