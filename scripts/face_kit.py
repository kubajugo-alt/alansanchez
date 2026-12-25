# Lip-sync and blinking for every frame Alan appears in, beyond the side frames (scripts/face_transfer.py).
#   python3 scripts/face_kit.py find            his face in every frame (YuNet; in a pair, the face most like his)
#   python3 scripts/face_kit.py gen [frame ...] Gemini: the eight mouth shapes and two eyelid states per head
#   python3 scripts/face_kit.py build [frame ...] cut the patches (art/faces/) and update js/faces.js
# Work files go to art/review/alan/faces/<frame>/ (head.png at 6x, Gemini's results). The face models are
# OpenCV Zoo's YuNet and SFace, kept out of git in scripts/models/ (fetched on first use).
import json, os, subprocess, sys, urllib.request
import cv2, numpy as np
cv2.setLogLevel(2) if hasattr(cv2, 'setLogLevel') else None
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# whose faces: FACE_CHAR=vasco python3 scripts/face_kit.py find ... (Alan by default). Another character's frames are his
# own solo paintings; in the pair paintings his face is the partner's set '<frame>__<speaker id>' (FACE_CHAR=cop: 'phone')
CHAR = os.environ.get('FACE_CHAR', 'alan')
# the rest of the speaking cast, ready for when their faces are wanted (2026-10-22: set up, then the user stopped it before
# any were made): FACE_CHAR -> (their sprites' prefixes, who the head is for Gemini, a woman). Their solo frames only.
CAST = {
    'rui': (('rui',), 'the head of Inspector Rui Mendonca, a police detective in his forties', False),
    'amalia': (('amalia',), 'the head of Dona Amalia, an 81-year-old fado singer', True),
    'tomas': (('tomas',), 'the head of Father Tomas, a priest in his fifties', False),
    'lacerda': (('lacerda', 'robe_'), 'the head of Vicente Lacerda, a 52-year-old antiquarian', False),
    'celeste': (('celeste',), 'the head of Dona Celeste, a 70-year-old washerwoman', True),
    'ze': (('ze', 'ze_'), 'the head of Ze, a fisherman in his thirties', False),
    'abilio': (('abilio',), 'the head of Senhor Abilio, an 81-year-old bell-ringer', False),
    'lino': (('lino', 'npc_lino'), 'the head of Lino, a double-bass player', False),
    'cards': (('npc_cards', 'cards_'), 'the head of an old man playing cards in a tavern', False),
    'fish': (('npc_fish',), 'the head of a fish seller at the harbour', False),
    'mender1': (('npc_mender1',), 'the head of a fisherman mending nets', False),
    'mender2': (('npc_mender2',), 'the head of a fisherman mending nets', False),
    'nun': (('npc_nun',), 'the head of a nun', True),
    'washer1': (('npc_washer1',), 'the head of a washerwoman', True),
    'washer2': (('npc_washer2',), 'the head of a washerwoman', True),
    'laundry': (('npc_laundry',), 'the head of a woman hanging out laundry', True),
    'bench': (('npc_bench',), 'the head of an old man on a bench', False),
}
WORK = os.path.join(ROOT, f'art/review/{CHAR}/faces/')
DESC = {'alan': 'the head of Alan, a man with dark curly hair, clean-shaven',
        'vasco': 'the head of Vasco, a man in his thirties with dark tousled hair and light stubble',
        'ines': 'the head of Inês, a young woman with long dark curly hair, red-framed glasses pushed up on her head and gold hoop earrings',
        'cop': 'the head of Officer Teixeira, a young policeman with short dark hair and a navy police cap',
        'guitar': 'the head of Duarte, a guitarist in his thirties with short dark curly hair and a thin moustache'}.get(CHAR) or CAST[CHAR][1]
SPEAKER = {'cop': 'phone'}.get(CHAR, CHAR)   # the speaker id in js/lines.js, which names a partner's set in a pair painting
SHE = CHAR in ('ines',) or CAST.get(CHAR, (0, 0, False))[2]   # the prompts are written for a man: these get her / she


def pron(t):
    if not SHE: return t
    import re
    for a, b in ((r'\bhis\b', 'her'), (r'\bhim\b', 'her'), (r'\bhe\b', 'she'), (r'\bHis\b', 'Her'), (r'\bHe\b', 'She'), (r'\ba man\b', 'a woman')):
        t = re.sub(a, b, t)
    return t
MODELS = os.path.join(ROOT, 'scripts/models/')
ZOO = 'https://media.githubusercontent.com/media/opencv/opencv_zoo/main/models/'
NETS = {'yunet.onnx': 'face_detection_yunet/face_detection_yunet_2023mar.onnx',
        'sface.onnx': 'face_recognition_sface/face_recognition_sface_2021dec.onnx'}
UP = 6  # head crops are worked on at 6x sprite px, like alan_side's
# in a combined painting, which of the two faces is his (checked by eye: the face model mixes him up with
# Duarte); none for a painting where his face is hidden
LEFT = ('pair_vasco_', 'pair_guitar_p1', 'pair_guitar_underwear')
HIDDEN = ('pair_kiss',)


def net(name):
    p = MODELS + name
    if not os.path.exists(p):
        os.makedirs(MODELS, exist_ok=True); urllib.request.urlretrieve(ZOO + NETS[name], p)
    return p


# frames painted for the new scenes live in review folders (their sprites.json gives each frame's file)
REVIEW_SHEETS = ['art/review/alan/bath_new/sprites.json', 'art/review/alan/duarte_new/sprites.json']
REVIEW_SRC = {k: m['src'] for f in REVIEW_SHEETS if os.path.exists(os.path.join(ROOT, f)) for k, m in json.load(open(os.path.join(ROOT, f))).items()}


def sprite_file(fr):
    return os.path.join(ROOT, REVIEW_SRC[fr]) if fr in REVIEW_SRC else f'{ROOT}/art/sprites/{fr}.webp'


# the new scenes' frames: Alan's all get mouths, ready for any line written over them later (the user, 2026-10-22);
# Duarte's only where he speaks; a face with nothing to say still blinks
NEW = set(REVIEW_SRC)
TALKS = NEW if CHAR == 'alan' else {'pair_duarte_book', 'pair_duarte_terms', 'pair_duarte_lesson', 'pair_duarte_jackets', 'pair_duarte_shirts', 'duarte_dn_stand'}


# Teixeira's frames don't share a prefix (npc_phone_* at the station, cop_* on his visit): the ones the game uses now
COP = ['npc_phone_door1', 'npc_phone_door2', 'npc_phone_door3', 'npc_phone_door4', 'npc_phone_door_talk', 'npc_phone_door_blush',
       'npc_phone_door_shock', 'npc_phone_door_embarrassed', 'npc_phone_proud', 'cop_visit', 'cop_visit_talk',
       'cop_bed1', 'cop_bed2', 'cop_bed3', 'cop_bed4'] + sorted(f[:-5] for f in os.listdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/art/sprites')
                                                       if f.startswith(('cop_visit_key', 'cop_visit_lu_')) and f.endswith('.webp'))


def own(fr):
    if CHAR == 'guitar': return fr.startswith(('duarte_dn_', 'npc_guitar', 'guitar_', 'duarte_play'))
    if CHAR in CAST: return fr.startswith(CAST[CHAR][0])
    return fr in COP if CHAR == 'cop' else fr.startswith(CHAR)


def frames():
    solo = lambda pre: sorted(f[:-5] for f in os.listdir(ROOT + '/art/sprites') if f.endswith('.webp') and f.startswith(pre))
    if CHAR == 'cop':   # his solo set (and the station's and bedside frames), and the pair paintings he's in (pair_cop_*)
        return COP + [f for f in solo(('npc_phone', 'cop_side', 'cop_walk')) if f not in COP] + sorted(f[:-5] for f in os.listdir(ROOT + '/art/sprites') if f.endswith('.webp') and f.startswith('pair_cop_'))
    if CHAR == 'guitar':  # Duarte: his solo frames (the tavern, the visit, the floor, by the bed) and the new pair paintings
        return sorted(k for k in NEW if k.startswith(('duarte_dn_', 'pair_duarte_'))) + solo(('npc_guitar', 'guitar_', 'duarte_play'))
    if CHAR in CAST: return solo(CAST[CHAR][0])
    mine = ('alan_', 'pair_') if CHAR == 'alan' else (CHAR + '_', CHAR + '.', f'pair_{CHAR}_')  # his own, and the pairs he's painted into
    return sorted(set(f[:-5] for f in os.listdir(ROOT + '/art/sprites') if f.endswith('.webp') and f.startswith(mine)) | {k for k in NEW if k.startswith(mine)})


def on_bg(fr):
    im = Image.open(sprite_file(fr)).convert('RGBA')
    bg = Image.new('RGBA', im.size, (60, 64, 80, 255)); bg.alpha_composite(im)
    return im, cv2.cvtColor(np.asarray(bg.convert('RGB')), cv2.COLOR_RGB2BGR)


def find(names=None):
    """Alan's face in every frame: box, eyes, nose and mouth corners (sprite px), and a head crop at 6x. With names, only
    those frames (and his own frames, for his likeness) are looked at, and the index keeps every other frame's entry."""
    rec = cv2.FaceRecognizerSF_create(net('sface.onnx'), '')
    faces = {}
    for fr in frames():
        if names and fr not in names and not own(fr): continue
        _, a = on_bg(fr); a2 = cv2.resize(a, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC); H, W = a2.shape[:2]
        det = cv2.FaceDetectorYN_create(net('yunet.onnx'), '', (W, H), 0.85, 0.3, 50)
        out = []
        for flip in (0, 1):
            img = a2[:, ::-1].copy() if flip else a2
            _, f = det.detect(img)
            for r in (f if f is not None else []):
                emb = rec.feature(rec.alignCrop(img, r)).flatten()
                # YuNet: x, y, w, h, then right eye, left eye, nose tip, right and left mouth corners, score
                v = np.delete(r[:14].reshape(7, 2), 1, 0).copy()
                if flip: v[:, 0] = W - v[:, 0]; v[0, 0] -= r[2]; v[[1, 2]] = v[[2, 1]]; v[[4, 5]] = v[[5, 4]]
                v /= 2
                d = dict(score=float(r[14]), box=[float(v[0, 0]), float(v[0, 1]), float(r[2] / 2), float(r[3] / 2)],
                         eyes=v[1:3].tolist(), nose=v[3].tolist(), mouth=v[4:6].tolist(), emb=emb / np.linalg.norm(emb))
                if all(abs(d['box'][0] - o['box'][0]) > 15 or abs(d['box'][1] - o['box'][1]) > 15 for o in out): out.append(d)
                else:
                    o = next(o for o in out if abs(d['box'][0] - o['box'][0]) <= 15 and abs(d['box'][1] - o['box'][1]) <= 15)
                    if d['score'] > o['score']: out[out.index(o)] = d
        faces[fr] = out
    me = np.mean([f['emb'] for fr, fs in faces.items() if own(fr) for f in fs], 0); me /= np.linalg.norm(me)
    index = json.load(open(WORK + 'index.json')) if os.path.exists(WORK + 'index.json') else {}   # (heads found before are kept: a set's own source painting may have left art/sprites)
    for fr, fs in faces.items():
        if names and fr not in names: continue
        if not fs or fr.startswith(HIDDEN): continue
        fs.sort(key=lambda f: f['box'][0])
        mine_left = fr.startswith(LEFT) == (CHAR == 'alan')   # in LEFT pairs Alan is the left face, his partner the right
        f = max(fs, key=lambda f: f['score']) if own(fr) else fs[0] if mine_left else fs[-1]
        x, y, w, h = f['box']; cx, cy = x + w / 2, y + h * 0.5; s = 1.9 * max(w, h)
        im, _ = on_bg(fr)
        hb = [int(round(cx - s / 2)), int(round(cy - s * 0.55)), int(round(s)), int(round(s))]
        head = Image.new('RGBA', (hb[2], hb[3])); head.alpha_composite(im.crop((hb[0], hb[1], hb[0] + hb[2], hb[1] + hb[3])))
        os.makedirs(WORK + fr, exist_ok=True)
        head.resize((hb[2] * UP, hb[3] * UP), Image.LANCZOS).save(WORK + fr + '/head.png')
        index[fr] = dict(box=[round(v, 1) for v in f['box']], eyes=np.round(f['eyes'], 1).tolist(), nose=np.round(f['nose'], 1).tolist(),
                         mouth=np.round(f['mouth'], 1).tolist(), head=hb, like=round(float(f['emb'] @ me), 3))
        print(fr, index[fr]['like'], flush=True)
    json.dump(index, open(WORK + 'index.json', 'w'), indent=1)


# ---------------------------------------------------------------- gen: Gemini, one edit per state
# Rhubarb's shapes A-F get their own paintings; G (F/V) and H (L) borrow B and C in the engine. Eyes: shut only
# (the blink goes open, shut, open). Frames already covered by alan_side's set (face_transfer.py) are skipped.
MOUTHS = {
    'A': 'lips pressed together and closed, as for P, B or M (relaxed, no smile)',
    'B': 'lips slightly parted with the teeth together and just visible, as for K, S, T or EE',
    'C': 'mouth open about a finger\'s width, upper teeth and a little dark mouth visible, the jaw dropped a little, as for EH or AE',
    'D': 'mouth wide open, jaw dropped, dark mouth and tongue visible, as for AA (the widest shape)',
    'E': 'lips rounded and slightly open, pushed a little forward around an open oval, as for AO or ER',
    'F': 'lips puckered and pushed forward into a small round opening, as for OO or W',
}
SIDE = ['alan_side', 'alan_idle2', 'alan_talk', 'alan_talk2', 'alan_drink', 'alan_pass', 'alan_pull', 'alan_reach',
        'alan_smoke_exhale', 'alan_smoke_hold', 'alan_smoke_inhale', 'alan_smoke_light', 'alan_throw1', 'alan_untie',
        'alan_walkA', 'alan_walkB', 'alan_walkDown']  # alan_walkUp didn't line up; ring and wring grimace (their own set keeps it)
# no mouth: a cigarette, a hand or another face at his lips, or asleep; no blink: his eyes are shut or squeezed already
NO_MOUTH = {'ines_act_dust_a', 'ines_act_dust_b', 'ines_act_kettle_a', 'ines_act_kettle_b', 'ines_act_kettle_put', 'ines_act_ledger_a',
            'ines_act_ledger_b', 'ines_act_read_a', 'ines_act_read_b', 'ines_act_shelve_a', 'ines_act_shelve_b', 'ines_scandalised',
            'ines_laugh', 'ines_tied_shout', 'ines_tied_struggle',
            'vasco_laugh', 'vasco_kneel_down', 'vasco_coffee_sip', 'vasco_act_notes_b', 'vasco_callup', 'vasco_crouch', 'vasco_kneel_look',
            'vasco_act_bag_a', 'vasco_act_bag_b', 'vasco_act_brush_a', 'vasco_act_notes_a', 'vasco_act_sherd_a', 'vasco_act_sherd_b',
            'vasco_act_sieve_a', 'vasco_act_sieve_b', 'vasco_act_trowel_a', 'vasco_act_trowel_b', 'alan_smoke_exhale', 'alan_smoke_hold', 'alan_smoke_inhale', 'alan_smoke_light', 'alan_yawn', 'alan_asleep',
            'pair_brow', 'pair_cop_neck', 'pair_vasco_kiss',
            'amalia_sing1', 'amalia_sing2', 'amalia_sing3', 'amalia_sing4', 'amalia_sing5', 'rui_smoke'}  # her painted singing mouth; his cigarette
NO_EYES = {'ines_act_read_a', 'ines_act_read_b', 'ines_act_kettle_a', 'ines_act_kettle_b', 'ines_act_ledger_a', 'ines_act_shelve_b',
           'ines_write', 'ines_eyeroll', 'ines_laugh', 'ines_steam',
           'vasco_kneel_down', 'vasco_crouch', 'vasco_kneel_look', 'vasco_act_brush_a', 'alan_asleep', 'alan_wash1', 'alan_wash2', 'alan_wash4', 'alan_wash5', 'alan_wash6', 'alan_wash_surface', 'alan_swoon',
           'alan_yawn', 'alan_wink', 'alan_jacket_wink', 'alan_enchanted2', 'alan_swim_wave', 'pair_brow', 'pair_cop_neck', 'pair_vasco_kiss'}
BG = (60, 64, 80)


# smiling paintings: a talking mouth inside a painted grin looks wrong (the raised cheeks and smile lines stay put
# while the lips move), so for these the smile is let go across the lower face and the patch covers the cheeks
SMILING = {'alan_undress4', 'pair_cop_belt', 'pair_cop_belt2', 'pair_cop_buttons', 'pair_cop_cuffs', 'pair_cop_jacket', 'pair_cop_shelf2',
           'pair_guitar_lesson', 'pair_vasco_card', 'pair_vasco_thumb',
           'ines', 'ines_amused', 'ines_fond', 'ines_teasing', 'ines_idle4', 'ines_free', 'ines_front', 'ines_front_pass1', 'ines_front_pass2',
           'ines_front_walk1', 'ines_front_walk2', 'ines_catch', 'ines_plaque', 'ines_lantern', 'ines_deadpan', 'ines_impressed',
           'vasco_amused', 'vasco_hopeful', 'vasco_hand_out', 'vasco_clapper_give', 'pair_vasco_after',
           'vasco_climb', 'vasco_coffee', 'vasco_delight', 'vasco_find', 'vasco_fluster', 'vasco_front', 'vasco_give', 'vasco_kneel_talk', 'vasco_trowel'}

# the same, for a partner's face in a pair painting (keyed by the frame, so kept apart from Alan's own list)
PARTNER_SMILING = {'vasco': {'pair_vasco_card', 'pair_vasco_catch', 'pair_vasco_coffee', 'pair_vasco_fragment', 'pair_vasco_shirt', 'pair_vasco_collar',
                             'pair_vasco_shirtless', 'pair_vasco_thumb', 'pair_vasco_ladder', 'pair_vasco_after'}}


def smiling(fr):
    return fr in PARTNER_SMILING.get(CHAR, ()) if CHAR != 'alan' and fr.startswith('pair_') else fr in SMILING


# frames whose painted smile crease lies outside what the new mouths change: the whole mouth-and-cheek zone is replaced
FULL_ZONE = {'pair_cop_belt2'}


def jobs(fr):
    out = []
    if fr in NEW and fr not in TALKS: pass   # blinks only
    elif smiling(fr):
        out += [('mouth_' + k, 'Repaint his mouth, lips, the corners of his mouth, his cheeks and the lines beside his mouth, and where the shape '
                 'needs it a slight drop of the jaw and chin, so that he is TALKING, not smiling: his smile is gone from the whole lower face, '
                 'the corners of the lips relaxed (not pulled up), the cheeks relaxed and lowered, no smile creases or dimples' + (' (paint the cheek beside the mouth smooth: no dark line, mark or dimple there)' if fr in FULL_ZONE else '') + ', as a man in the '
                 f'middle of saying a word. Mouth shape for lip-sync: {k}: {v}.') for k, v in MOUTHS.items()]
    elif fr not in NO_MOUTH: out += [('mouth_' + k, 'Repaint ONLY his mouth, lips and, where the shape needs it, a slight drop of the jaw and chin, '
                                    f'to make this mouth shape for lip-sync: {k}: {v}.') for k, v in MOUTHS.items()]
    if fr not in NO_EYES and not (CHAR == 'vasco' and fr == 'pair_vasco_after'): out.append(('eyes_closed', 'Repaint ONLY his eyes and eyelids: both eyes fully CLOSED, the upper eyelids down so only '
                                      'the lash lines show, as at the bottom of a blink. Keep his eyebrows exactly where they are.'))
    return out


def gen_one(fr, name, edit):
    import base64, datetime, io
    sys.path.insert(0, os.path.join(ROOT, 'scripts')); import gen_image as g
    out = f'{WORK}{fr}/{name}.png'
    if os.path.exists(out): return f'{fr} {name}: kept'
    head = Image.open(WORK + fr + '/head.png').convert('RGBA')
    bg = Image.new('RGBA', head.size, BG + (255,)); bg.alpha_composite(head); bg = bg.convert('RGB')
    pair = fr.startswith('pair_')
    edit = pron(edit)
    text = ('This is a close-up from a painted 1990s point-and-click adventure game: ' + DESC + ((pron(', with part of another person beside him') if pair else '')) + '. ' + edit +
            ' Everything else stays pixel-identical: the same head position, angle and size, eyes, eyebrows, nose, ears, hair, stubble, '
            'skin colour, lighting, line work and framing' + (', and the other person exactly as they are' if pair else '') +
            ', on the same flat background. Same painted style.')
    from google import genai
    client = genai.Client(api_key=g.api_key(), http_options={'timeout': 240_000})
    for attempt in range(3):
        try:
            it = client.interactions.create(model=g.MODEL, input=[{'type': 'text', 'text': text}, {'type': 'image', 'data': g.png_b64(bg), 'mime_type': 'image/png'}],
                                            response_format={'type': 'image', 'aspect_ratio': '1:1', 'image_size': '1K'})
            if getattr(it, 'output_image', None) and it.output_image.data: break
        except Exception as e:  # a timeout or a refusal: try again, then give up on this one
            err = e
    else:
        return f'{fr} {name}: FAILED'
    raw = Image.open(io.BytesIO(base64.b64decode(it.output_image.data))).convert('RGB').resize(head.size, Image.LANCZOS)
    raw.save(out)
    u = it.usage; pin, ptxt, pimg = g.PRICE[g.MODEL]
    img_out = sum(m.tokens or 0 for m in (u.output_tokens_by_modality or []) if str(m.modality).lower().endswith('image'))
    txt_out = (u.total_output_tokens or 0) - img_out + (u.total_thought_tokens or 0)
    cost = (u.total_input_tokens or 0) * pin / 1e6 + txt_out * ptxt / 1e6 + img_out * pimg / 1e6
    rel = lambda x: os.path.relpath(x, ROOT)
    with open(os.path.join(ROOT, 'art/review/log.md'), 'a') as fh:
        fh.write(f"| {datetime.datetime.now(datetime.timezone.utc):%Y-%m-%d %H:%M} | {g.MODEL} | {rel(WORK + fr + '/head.png')} | "
                 f"{edit.replace('|', '/')} | {rel(out)} | {u.total_input_tokens}/{img_out}+{txt_out} | {cost:.4f} |\n")
    return f'{fr} {name}: ${cost:.4f}'


def gen(names):
    from concurrent.futures import ThreadPoolExecutor, as_completed
    index = json.load(open(WORK + 'index.json'))
    todo = [(fr, n, e) for fr in (names or index) if fr in index and fr not in SIDE for n, e in jobs(fr)]
    print(len(todo), 'edits', flush=True)
    with ThreadPoolExecutor(8) as ex:
        for f in as_completed([ex.submit(gen_one, *j) for j in todo]): print(f.result(), flush=True)  # (as each finishes: one slow call doesn't hold the log)


# ---------------------------------------------------------------- build: patches for the game
def gray(a): return cv2.cvtColor((a[..., :3] / 255).astype(np.float32), cv2.COLOR_RGB2GRAY)


def build_one(fr, info, name=None):
    """Lines each Gemini edit up with the frame's head, keeps only what changed around the mouth (one region for all the
    shapes, so each replaces the same area) and the eyes, and composes the patches at sprite px over the painting itself."""
    head = Image.open(WORK + fr + '/head.png').convert('RGBA'); H6, W6 = head.size[1], head.size[0]
    h = np.asarray(head).astype(np.float32); al = h[..., 3:] / 255
    hb = info['head']; o = np.array(hb[:2], np.float32)
    P = lambda p: (np.array(p, np.float32) - o) * UP                     # sprite px -> head.png px
    on = h[..., :3] * al + np.array(BG, np.float32) * (1 - al)            # the head as Gemini saw it
    yy, xx = np.mgrid[0:H6, 0:W6]
    # in a profile the far eye and mouth corner are guesses, sometimes far off: keep each point inside the face box
    bx, by, bw_, bh_ = info['box']
    inside = lambda p: bx - 0.1 * bw_ <= p[0] <= bx + 1.1 * bw_ and by - 0.1 * bh_ <= p[1] <= by + 1.1 * bh_
    def pts(two):
        a, b = two; a, b = (a if inside(a) else b), (b if inside(b) else a)
        return (a, b) if inside(a) else ([bx + bw_ / 2, by + bh_ * (0.38 if two is info['eyes'] else 0.78)],) * 2
    (m1, m2), nose, (e1, e2) = map(P, pts(info['mouth'])), P(info['nose']), map(P, pts(info['eyes']))
    mc = (m1 + m2) / 2; mw = np.clip(np.linalg.norm(m2 - m1), 0.25 * bw_ * UP, 0.5 * bw_ * UP); drop = max(mc[1] - nose[1], mw * 0.35)
    ec = (e1 + e2) / 2; ew = np.clip(np.linalg.norm(e2 - e1), 0.3 * bw_ * UP, 0.55 * bw_ * UP)
    # zones: the mouth and chin (from under the nose to below the chin), the eyes (a band through both)
    wide = 1.7 if smiling(fr) else 1.15                               # a smile reaches into the cheeks
    mzone = (((xx - mc[0]) / (mw * wide)) ** 2 + ((yy - (mc[1] + drop * 0.45)) / (drop * 1.75)) ** 2 < 1) & (yy > nose[1] - (drop * 0.3 if smiling(fr) else -drop * 0.2))
    ezone = np.zeros_like(mzone)
    for e in (e1, e2): ezone |= ((xx - e[0]) / (ew * 0.42)) ** 2 + ((yy - e[1]) / (ew * 0.26)) ** 2 < 1
    states = sorted(f[:-4] for f in os.listdir(WORK + fr) if f.startswith(('mouth_', 'eyes_')) and f.endswith('.png'))
    if not states: return None
    al_mask = (al[..., 0] > 0.5).astype(np.uint8) * 255
    A = {}
    for st in states:
        g = np.asarray(Image.open(f'{WORK}{fr}/{st}.png').convert('RGB').resize((W6, H6))).astype(np.float32)
        keep = al_mask.copy(); keep[mzone | ezone] = 0                    # line up on everything that should not change
        w = np.eye(2, 3, dtype=np.float32)
        try: cc, w = cv2.findTransformECC(gray(on), gray(g), w, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6), keep, 5)
        except cv2.error: cc = 0
        g = cv2.warpAffine(g, w, (W6, H6), flags=cv2.INTER_LINEAR + cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
        A[st] = (g, float(cc))
    def region(names, zone):
        R = np.zeros((H6, W6), np.float32)
        for st in names:
            d = np.abs(A[st][0] - on).max(-1)
            R = np.maximum(R, ((d > 28) & zone).astype(np.float32))
        R = cv2.morphologyEx(R, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
        R = cv2.dilate(R, np.ones((13, 13), np.uint8)) * zone
        return cv2.GaussianBlur(R, (0, 0), 5)
    mouths = [s for s in states if s.startswith('mouth_')]; eyes = [s for s in states if s.startswith('eyes_')]
    RM = region(mouths, mzone) if mouths else np.zeros((H6, W6), np.float32)
    if fr in FULL_ZONE and mouths:  # the painting's own smile crease goes too, up the cheek to just under the eye
        cheek = (np.abs(xx - mc[0]) < mw * 2.2) & (yy > ec[1] + ew * 0.35) & (yy < mc[1] + drop * 1.6) & (al[..., 0] > 0.5)
        RM = cv2.GaussianBlur((mzone | cheek).astype(np.float32), (0, 0), 6)
    RE = region(eyes, ezone) if eyes else np.zeros((H6, W6), np.float32)
    # his own lips painted out under the mouth region, so none of them shows through its soft edge
    lips = np.zeros((H6, W6), np.uint8); cv2.ellipse(lips, (int(mc[0]), int(mc[1])), (int(mw * 0.7), int(mw * 0.3)), 0, 0, 360, 255, -1)
    clean = on.copy(); clean = cv2.inpaint(on.astype(np.uint8), lips, 9, cv2.INPAINT_TELEA).astype(np.float32) if mouths else clean
    # the patch box (sprite px): wherever either region reaches
    ys, xs = np.where((RM > 0.02) | (RE > 0.02))
    if not len(xs): return None
    bx0, by0 = int(np.floor(xs.min() / UP)) - 1, int(np.floor(ys.min() / UP)) - 1
    bx1, by1 = int(np.ceil((xs.max() + 1) / UP)) + 1, int(np.ceil((ys.max() + 1) / UP)) + 1
    bw, bh = bx1 - bx0, by1 - by0
    spr = Image.open(sprite_file(fr)).convert('RGBA')
    sx, sy = hb[0] + bx0, hb[1] + by0
    base = Image.new('RGBA', (bw, bh)); base.alpha_composite(spr.crop((sx, sy, sx + bw, sy + bh)))
    base = np.asarray(base).astype(np.float32)
    sl = (slice(by0 * UP, by1 * UP), slice(bx0 * UP, bx1 * UP))
    def small(a):  # a 6x array over the box -> sprite px
        pad = np.zeros(((by1 - by0) * UP, (bx1 - bx0) * UP) + a.shape[2:], np.float32)
        y0, x0 = max(0, by0 * UP), max(0, bx0 * UP); src = a[y0:by1 * UP, x0:bx1 * UP]
        pad[y0 - by0 * UP:y0 - by0 * UP + src.shape[0], x0 - bx0 * UP:x0 - bx0 * UP + src.shape[1]] = src
        return cv2.resize(pad, (bw, bh), interpolation=cv2.INTER_AREA)
    rm, re_ = small(RM)[..., None], small(RE)[..., None]
    lip_s = small(cv2.GaussianBlur(lips.astype(np.float32) / 255, (0, 0), 4))[..., None]
    under = base.copy(); under[..., :3] = base[..., :3] * (1 - lip_s) + small(clean) * lip_s
    os.makedirs(ROOT + '/art/faces', exist_ok=True)
    name = name or fr                                                     # the set's key: the frame, or <frame>__<char> for a partner
    out = {'box': [int(sx), int(sy), bw, bh], 'mouths': [], 'eyes': [], 'fit': {}}
    if fr in REVIEW_SRC: out['src'] = REVIEW_SRC[fr]   # cut from this painting (the engine uses the set only while it is the frame's painting)
    for st in states:
        g, cc = A[st]; out['fit'][st] = round(cc, 3)
        R = RM if st.startswith('mouth_') else RE
        ring = (cv2.dilate((R > 0.05).astype(np.uint8), np.ones((25, 25), np.uint8)) > 0) & (R < 0.05) & (al[..., 0] > 0.9)
        if ring.any(): g = np.clip(g + (on[ring].mean(0) - g[ring].mean(0)), 0, 255)   # Gemini's colour drift
        gs = small(g)
        # where the new shape paints over what was background (a dropped chin), it becomes opaque
        solid = small(((np.abs(g - np.array(BG, np.float32)).max(-1) > 30)).astype(np.float32))[..., None]
        if st.startswith('mouth_'):
            p = under.copy(); p[..., :3] = gs * rm + under[..., :3] * (1 - rm)
            p[..., 3:] = np.maximum(under[..., 3:], rm * solid * 255)
            Image.fromarray(np.clip(p, 0, 255).astype(np.uint8), 'RGBA').save(f'{ROOT}/art/faces/{name}_{st[6:]}.webp', lossless=True)
            out['mouths'].append(st[6:])
        else:
            p = np.dstack([gs, re_[..., 0] * base[..., 3] / 255 * 255])
            Image.fromarray(np.clip(p, 0, 255).astype(np.uint8), 'RGBA').save(f'{ROOT}/art/faces/{name}_eyes_{st[5:]}.webp', lossless=True)
            out['eyes'].append(st[5:])
    return out


def build(names):
    index = json.load(open(WORK + 'index.json'))
    try: data = json.loads(open(os.path.join(ROOT, 'js/faces.js')).read().split('window.FACES = ', 1)[1].rstrip().rstrip(';'))
    except (OSError, ValueError, IndexError): data = {}
    for fr in (names or index):
        if fr not in index or fr in SIDE: continue
        key = fr + '__' + SPEAKER if CHAR != 'alan' and fr.startswith('pair_') else fr   # a partner's face in a pair painting (the engine matches the speaker id)
        r = build_one(fr, index[fr], key)
        if not r: continue
        fit = r.pop('fit'); r['ok'] = (data.get(key) or {}).get('ok', False)   # in the game once approved on the review page
        if (data.get(key) or {}).get('emo'): r['emo'] = data[key]['emo']   # (the emotions, js/story/emotions.js: kept)
        data[key] = r
        print(fr, r['box'], ' '.join(f'{k}:{v}' for k, v in fit.items()), flush=True)
    open(os.path.join(ROOT, 'js/faces.js'), 'w').write(
        '// Generated by scripts/face_transfer.py (the side frames) and scripts/face_kit.py (the rest): lip-sync mouths and\n'
        '// blinking eyelids per frame (art/faces/<frame>_<state>.webp, a patch for the box in sprite px). Mouth states replace\n'
        '// the box; eyes are laid over it. "ok": false until approved on the review page (shown only with ?faces=all).\n'
        'window.FACES = ' + json.dumps(data, indent=1) + ';\n')


# ---------------------------------------------------------------- borrow: another frame's set, for the same painted head
def borrow(target, source):
    """For a frame whose head is the same painting as one already done (faces_sim.json): the source's Gemini edits,
    lined up on the target's head, stand in for its own (build then cuts them as usual). Noted in borrowed.txt."""
    t = Image.open(WORK + target + '/head.png').convert('RGBA'); W6, H6 = t.size
    sh = Image.open(WORK + source + '/head.png').convert('RGBA').resize((W6, H6), Image.LANCZOS)
    flat = lambda im: (np.asarray(im).astype(np.float32)[..., :3] * (np.asarray(im)[..., 3:] / 255) + np.array(BG, np.float32) * (1 - np.asarray(im)[..., 3:] / 255))
    w = np.eye(2, 3, dtype=np.float32)
    cc, w = cv2.findTransformECC(gray(flat(t)), gray(flat(sh)), w, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 300, 1e-6),
                                 (np.asarray(t)[..., 3] > 128).astype(np.uint8) * 255, 5)
    for n, _ in jobs(target):
        src = f'{WORK}{source}/{n}.png'
        if not os.path.exists(src): continue
        g = np.asarray(Image.open(src).convert('RGB').resize((W6, H6), Image.LANCZOS)).astype(np.float32)
        g = cv2.warpAffine(g, w, (W6, H6), flags=cv2.INTER_LINEAR + cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
        Image.fromarray(np.clip(g, 0, 255).astype(np.uint8)).save(f'{WORK}{target}/{n}.png')
    open(f'{WORK}{target}/borrowed.txt', 'w').write(f'{source} {cc:.3f}\n')
    print(target, '<-', source, 'fit', round(float(cc), 3))


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'find': find(sys.argv[2:])
    elif cmd == 'gen': gen(sys.argv[2:])
    elif cmd == 'build': build(sys.argv[2:])
    elif cmd == 'borrow': borrow(*sys.argv[2:4])
    else: sys.exit(__doc__ if False else 'usage: face_kit.py find | gen [frame ...] | build [frame ...]')
