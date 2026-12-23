#!/usr/bin/env python3
# A look at the lip-sync sets as the game lays them: python3 scripts/mouth_sheet.py out.jpg <char>[:regex] ... (one row a frame:
# the painting, A-F, eyelids). Patches as js/engine/faces.js composes them: mouths replace the rectangle, eyelids over it.
import json, os, re, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import face_kit as FK
from mouth_grid import ROOT
from mouth_carry import faces, SPEAKER
D = faces(); T = []; w = 150
for a in sys.argv[2:]:
    c, _, rx = a.partition(':'); ix = json.load(open(f'{ROOT}/art/review/{c}/faces/index.json'))
    for fr in ix:
        key = fr + '__' + SPEAKER.get(c, c) if fr.startswith('pair_') and c != 'alan' else fr
        if key in D and (not rx or re.search(rx, fr)): T.append((fr, key, ix[fr]['head']))
cols = 2 if len(T) > 7 else 1; per = -(-len(T) // cols); o = Image.new('RGB', (cols * (w * 9 + 8), per * w), (30, 30, 30)); d = ImageDraw.Draw(o)
for i, (fr, key, h) in enumerate(T):
    S = D[key]; spr = Image.open(FK.sprite_file(fr)).convert('RGBA'); x0, y0 = i // per * (w * 9 + 8), i % per * w
    for k, s in enumerate(['', *S['mouths'], *['eyes_' + e for e in S['eyes']]][:9]):
        im = spr.copy()
        if s:
            p = Image.open(f'{ROOT}/art/faces/{key}_{s}.webp').convert('RGBA'); x, y = map(int, S["box"][:2])
            im.alpha_composite(p, (x, y)) if s.startswith('eyes') else im.paste(p, (x, y))
        bg = Image.new('RGBA', (h[2], h[3]), (110, 115, 125, 255)); q = im.crop((h[0], h[1], h[0] + h[2], h[1] + h[3])); bg.alpha_composite(q); o.paste(bg.resize((w, w), Image.LANCZOS).convert('RGB'), (x0 + k * w, y0))
    d.text((x0 + 3, y0 + 2), fr, fill=(255, 255, 0))
o.save(sys.argv[1], quality=88); print(o.size, len(T))
