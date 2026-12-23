#!/usr/bin/env python3
# The speaking cast's lip-sync from one painted sheet per character (2026-12-23): nine times the same head on a 3x3 sheet,
# painted over by an image model into the six mouth shapes and the eyelids; then carried onto every painting and Ludo
# frame of that character (scripts/mouth_carry.py).
#   python3 scripts/mouth_grid.py sheet            art/review/mouths/<char>_in.png and prompts.json, to send off
# The sheet that came back is kept as art/review/mouths/<char>_out.png. Needs scripts/face_kit.py find (heads, landmarks).
import json, os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'art/review/mouths/')
BASE = {'rui': 'rui', 'amalia': 'amalia_talk', 'tomas': 'tomas_night_empty', 'lacerda': 'lacerda_talk', 'celeste': 'celeste_talk', 'ze': 'ze_talk',
        'abilio': 'abilio_idle2', 'lino': 'npc_lino_b', 'cards': 'npc_cards', 'fish': 'npc_fish', 'mender1': 'npc_mender1', 'mender2': 'npc_mender2',
        'nun': 'npc_nun', 'washer1': 'npc_washer1', 'washer2': 'npc_washer2_hips', 'laundry': 'npc_laundry_glance', 'bench': 'npc_bench_talk1'}
CELLS = ['A', 'B', 'C', 'D', 'E', 'F', 'half', 'closed', 'same']   # row by row
BG, CELL = (60, 64, 80), 680
SHAPES = ('Row 1 left: lips gently closed, relaxed, no smile. Row 1 middle: lips slightly parted, teeth together and just visible (as in "ee" or "s"). '
          'Row 1 right: mouth open about a finger\'s width, upper teeth and a little dark mouth visible (as in "eh"). '
          'Row 2 left: mouth wide open, jaw dropped, dark mouth and tongue visible (as in "aah"). Row 2 middle: lips rounded around a small open oval (as in "oh"). '
          'Row 2 right: lips puckered into a small round opening (as in "oo"). '
          'Row 3 left: mouth as in the original, eyes half closed. Row 3 middle: mouth as in the original, eyes fully closed (lash line only). Row 3 right: exactly the original, unchanged.')


def sheet(only=None):
    import re
    src = open(os.path.join(ROOT, 'scripts/face_kit.py')).read(); C = {}
    exec(src[src.index('CAST = {'):src.index('\n}\n', src.index('CAST = {')) + 3], C); P = {}
    if only: P = json.load(open(OUT + 'prompts.json'))
    for c, fr in BASE.items():
        if only and c not in only: continue
        head = Image.open(os.path.join(ROOT, f'art/review/{c}/faces/{fr}/head.png')).convert('RGBA').resize((CELL, CELL), Image.LANCZOS)
        cell = Image.new('RGBA', (CELL, CELL), BG + (255,)); cell.alpha_composite(head); o = Image.new('RGB', (CELL * 3, CELL * 3))
        for i in range(9): o.paste(cell.convert('RGB'), (i % 3 * CELL, i // 3 * CELL))
        o.save(OUT + c + '_in.png')
        P[c] = ('A 3x3 sheet from a painted 1990s point-and-click adventure game: nine identical copies of ' + C['CAST'][c][1] + '. Edit it into a lip-sync mouth chart. '
                'In every cell the head keeps exactly the same position, size, angle, hair, nose, ears, moustache or beard, skin colour, lighting, line work and painted style, on the same flat background; '
                'only the mouth, lips and jaw (or the eyelids) change. ' + SHAPES + ' The mouth differences must be clear and natural, as in a cel animator\'s mouth chart. No text, no labels, no lines between cells.')
    json.dump(P, open(OUT + 'prompts.json', 'w'), indent=1, ensure_ascii=False)


def gemini(c):   # the same order to Gemini (key and price list as in gen_image.py), logged with the rest
    import base64, datetime, io
    import gen_image as G
    from google import genai
    it = genai.Client(api_key=G.api_key(), http_options={'timeout': 240_000}).interactions.create(model=G.MODEL, input=[
        {'type': 'text', 'text': json.load(open(OUT + 'prompts.json'))[c]}, {'type': 'image', 'data': G.png_b64(Image.open(OUT + c + '_in.png'), 1536), 'mime_type': 'image/png'}],
        response_format={'type': 'image', 'aspect_ratio': '1:1', 'image_size': '2K'})
    Image.open(io.BytesIO(base64.b64decode(it.output_image.data))).convert('RGB').save(OUT + c + '_out.png')
    u = it.usage; pin, ptxt, pimg = G.PRICE[G.MODEL]; img = sum(m.tokens or 0 for m in (u.output_tokens_by_modality or []) if str(m.modality).lower().endswith('image'))
    txt = (u.total_output_tokens or 0) - img + (u.total_thought_tokens or 0); cost = (u.total_input_tokens or 0) * pin / 1e6 + txt * ptxt / 1e6 + img * pimg / 1e6
    open(os.path.join(ROOT, 'art/review/log.md'), 'a').write(f'| {datetime.date.today()} | {G.MODEL} | art/review/mouths/{c}_in.png | mouth chart | art/review/mouths/{c}_out.png | {u.total_input_tokens}/{img}+{txt} | {cost:.4f} |\n'); print(c, f'${cost:.4f}')


if __name__ == '__main__':
    import sys
    if sys.argv[1:2] == ['gemini']: sheet(sys.argv[2:]); [gemini(c) for c in sys.argv[2:]]
    else: sheet()
