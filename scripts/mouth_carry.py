#!/usr/bin/env python3
# Lip-sync and blinks for a character's paintings and Ludo frames from ONE set of his (2026-12-23):
#   python3 scripts/mouth_carry.py <char> [frame ...]     (heads and landmarks first: FACE_CHAR=<char> scripts/face_kit.py find)
# The set: his mouth sheet (art/review/mouths/<char>_out.png, scripts/mouth_grid.py), or a frame that has its patches already
# (SOURCE). The set's head is laid on each frame's head (the face's landmarks, then an affine fit on the face round the mouth),
# mirrored where he looks the other way; the mouth and chin (and the eyelids) are carried over in the frame's own colours, the
# painted mouth gone from under them. Writes art/faces/<frame>_<state>.webp and js/faces.js. A bad fit is printed and left out.
import functools, json, os, re, sys
import cv2, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mouth_grid import BASE, CELLS, ROOT, OUT
CELL, BG = 480, np.array((60, 64, 80), np.float32)
SOURCE = {'guitar': ['duarte_dn_stand', 'pair_duarte_terms', 'pair_duarte_lesson'], 'cop': ['cop_visit', 'npc_phone_door_talk', 'npc_phone_proud'], 'vasco': ['vasco_talk', 'vasco', 'vasco_idle2'],
          'ines': ['ines_talk', 'ines', 'ines_idle2'], 'alan': ['alan_side', 'alan_talk']}   # the best fit of these is taken
SPEAKER = {'cop': 'phone'}
SKIP = re.compile(r'walk|pass\d|_w24|_carry|amalia_sing|amalia_lu_am_sing|npc_bench_doze|npc_bench_drowsy|washer\d_giggle|washer1_peek|washer2_shock|rui_idle2|rui_lu_rui_sip_a0[6-9]|vasco_back_read|alan_yawn|alan_asleep|vasco_kneel_down$|(kiss)'
                  # keep their own painted mouths: turned to the front, laughing, or a hand or a neck of an instrument over the lips
                  r'|ze_strip1|ze_dress|lino_reach2|lino_bass[34]|lino_pour_offer|cards_listen|npc_fish_b|washer1_(laugh|howl)|washer2_(cackle|wheeze)|guitar_floor3|alan_bn_|pair_guitar|pair_duarte|vasco_coffee_sip_run_a0[6-9]|rosa_call_run_a0[678]|robe_surge|robe_terror|alan_bn_|pair_guitar|pair_duarte|du_fado_arm|duarte_play2|am_toast_raise_a0[2-6]|lac_robe_lunge|lino_unhook')
HANDS = ('rui_smoke', 'npc_bench_confide', 'npc_nun_talk', 'npc_washer1_lift', 'abilio_read')
NO_LIDS = ('npc_bench_wistful', 'robe_read')
gray = lambda a: cv2.cvtColor((a[..., :3] / 255).astype(np.float32), cv2.COLOR_RGB2GRAY)
WORK = lambda c: os.path.join(ROOT, f'art/review/{c}/faces/')


def faces():
    return json.loads(open(os.path.join(ROOT, 'js/faces.js')).read().split('window.FACES = ', 1)[1].rstrip().rstrip(';'))


def on_bg(im): a = np.asarray(im).astype(np.float32); al = a[..., 3:] / 255; return a[..., :3] * al + BG * (1 - al)


def lm(info, size):   # his landmarks in a head picture of this size
    k = size / info['head'][2]; o = np.array(info['head'][:2], np.float32); bx, by, bw, bh = info['box']
    ins = lambda p: bx - .1 * bw <= p[0] <= bx + 1.1 * bw
    def two(a, b): return [a if ins(a) else b, b if ins(b) else a]
    e = two(*info['eyes']); m = two(*info['mouth']); f = lambda p: (np.array(p, np.float32) - o) * k
    return dict(e=(f(e[0]) + f(e[1])) / 2, n=f(info['nose']), m=(f(m[0]) + f(m[1])) / 2, w=bw * k, h=bh * k, right=np.mean([p[0] for p in e]) < info['nose'][0])


def source(c, index, fr=None):
    """state -> his head picture (CELL px) with that mouth or those eyelids, 'same' the painting; its landmarks"""
    if c in BASE and not fr:
        g = Image.open(OUT + c + '_out.png').convert('RGB'); w = g.width // 3; S = {}
        for i, s in enumerate(CELLS): S[s] = np.asarray(g.crop((i % 3 * w, i // 3 * w, i % 3 * w + w, i // 3 * w + w)).resize((CELL, CELL), Image.LANCZOS)).astype(np.float32)
        for s in S: g0 = 255. * ~ground(S[s]); S[s] = np.dstack([bled(S[s], (g0 / 255).astype(np.float32)), g0]).astype(np.float32)
        return S, lm(index[BASE[c]], CELL)
    D = faces()[fr + '__' + SPEAKER.get(c, c) if fr.startswith('pair_') and c != 'alan' else fr]; key = fr + '__' + SPEAKER.get(c, c) if fr.startswith('pair_') and c != 'alan' else fr; import face_kit as FK; spr = Image.open(FK.sprite_file(fr)).convert('RGBA'); x, y, bw, bh = D['box']; hb = index[fr]['head']; S = {}
    def head(im):
        h = Image.new('RGBA', (hb[2], hb[3])); q = im.crop((hb[0], hb[1], hb[0] + hb[2], hb[1] + hb[3])); h.alpha_composite(q); q = np.asarray(h.resize((CELL, CELL), Image.LANCZOS)).astype(np.float32); al = np.clip((q[..., 3] - 115) * 2, 0, 255); return np.dstack([bled(q[..., :3], cv2.erode(al, np.ones((3, 3), np.uint8)) / 255), al]).astype(np.float32)
    S['same'] = head(spr)
    for s in D['mouths'] + ['eyes_' + e for e in D['eyes']]:
        im = spr.copy(); p = Image.open(os.path.join(ROOT, f'art/faces/{key}_{s}.webp')).convert('RGBA')
        if s.startswith('eyes_'): im.alpha_composite(p, (x, y))
        else: im.paste(p, (x, y))
        S[s.replace('eyes_', '')] = head(im)
    return S, lm(index[fr], CELL)


def bled(rgb, a):   # his colours carried out over the ground, so no edge keeps any of the ground's
    a = cv2.erode(a, np.ones((3, 3), np.uint8)); a = np.where(a > .97, 1., 0.).astype(np.float32); c, w = rgb * a[..., None], a; out = rgb.copy(); need = a < 1
    for sg in (2, 5, 14, 40):
        W = cv2.GaussianBlur(w, (0, 0), sg); q = cv2.GaussianBlur(c, (0, 0), sg) / np.maximum(W, 1e-5)[..., None]; hit = need & (W > .02); out[hit] = q[hit]; need &= ~hit
    return out


comp = lambda q: q[..., :3] * q[..., 3:] / 255 + BG * (1 - q[..., 3:] / 255)
empty = lambda q: q[..., 3] < 128


def ground(a):   # a painted sheet's flat ground round his head, joined to the picture's edge
    m = (np.abs(a - BG).max(-1) < 16).astype(np.uint8); n, lab = cv2.connectedComponents(m)
    edge = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]); return np.isin(lab, edge[edge > 0])


yy, xx = np.mgrid[0:CELL, 0:CELL].astype(np.float32); crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 120, 1e-5)


@functools.lru_cache(None)
def ready(c, src=None):   # once a worker: the set, lined up, and where its mouths and eyelids are
    S, L = source(c, json.load(open(WORK(c) + 'index.json')), src)
    states = [s for s in S if s != 'same']; mouths = [s for s in states if s[0] in 'ABCDEF']; lids = [s for s in states if s in ('half', 'closed')]
    # every state of the set lined up on its own unchanged head first (a painted sheet can drift a pixel or two)
    drop = max(L['m'][1] - L['n'][1], L['h'] * .14); mw = L['w'] * .36
    side = 1 if L['right'] else -1
    mz = (((xx - L['m'][0]) / (mw * 1.35)) ** 2 + ((yy - (L['m'][1] + drop * .5)) / (drop * 2.1)) ** 2 < 1) & (yy > L['n'][1] + drop * .12)
    ez = ((xx - L['e'][0]) / (L['w'] * .52)) ** 2 + ((yy - L['e'][1]) / (L['h'] * .15)) ** 2 < 1
    keep = (~empty(S['same'])).astype(np.uint8) * 255; keep[mz | ez] = 0
    for s in states if not src else ():   # (patches of a painting lie exactly on it)
        try:
            cc, w = cv2.findTransformECC(gray(comp(S['same'])), gray(comp(S[s])), np.eye(2, 3, dtype=np.float32), cv2.MOTION_AFFINE, crit, keep, 5)
            if np.abs(w - np.eye(2, 3)).max() < 14: S[s] = cv2.warpAffine(S[s], w, (CELL, CELL), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
        except cv2.error: pass
    def region(names, zone, thr):
        R = np.zeros((CELL, CELL), np.float32)
        for s in names: R = np.maximum(R, ((np.abs(cv2.GaussianBlur(comp(S[s]) - comp(S['same']), (0, 0), 1.5)).max(-1) > thr) & zone).astype(np.float32))
        R = cv2.morphologyEx(R, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); R = cv2.morphologyEx(R, cv2.MORPH_CLOSE, np.ones((21, 21), np.uint8))
        return cv2.dilate(R, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17)))
    RM, RE = region(mouths, mz, 16), region(lids, ez, 16) if lids else None
    return S, L, mouths, lids, RM, RE, drop, mw


AGAIN = {'lino': ['npc_lino_talk', 'npc_lino_talkr'], 'guitar': ['npc_guitar_talk2', 'npc_guitar_talk1', 'guitar_floor2', 'guitar_visit_talk', 'npc_guitar_lu_du_play_loop_a06']}   # (--again: what is still missing, from sets made here)


def carry(job):
    c = job[0]
    if c in BASE and '--again' not in sys.argv: return lay(job, None)
    have = json.load(open(WORK(c) + 'index.json')); best = None
    for src in AGAIN[c] if '--again' in sys.argv else SOURCE[c]:   # which of his sets lies best on this head: measured first, laid once
        if src in have:
            q = lay(job, src, True)
            if best is None or (q[1] is not None, q[2]) > (best[1][1] is not None, best[1][2]): best = (src, q)
    return lay(job, best[0]) if best and best[1][1] is not None else best[1] if best else (job[1], None, 0, 'no set')


def lay(job, src, only=False):
    c, fr, info, key, base = job; S, L, mouths, lids, RM, RE, drop, mw = ready(c, src)
    head = Image.open(WORK(c) + fr + '/head.png').convert('RGBA').resize((CELL, CELL), Image.LANCZOS); T = on_bg(head); t = lm(info, CELL)
    # the set's head on this one: his landmarks, then the face itself
    flip = L['right'] != t['right']; A0 = [L['e'], L['n'], L['m']]; B0 = [t['e'], t['n'], t['m']]
    if flip:   # (copies: the set itself is kept)
        S = {k: v[:, ::-1].copy() for k, v in S.items()}; RM = RM[:, ::-1].copy(); RE = RE[:, ::-1].copy() if RE is not None else None
        A0 = [np.array([CELL - 1 - p[0], p[1]], np.float32) for p in A0]
    A0, B0 = np.array(A0, np.float32), np.array(B0, np.float32)
    zone = (((xx - t['m'][0] * .5 - t['n'][0] * .5) / (t['w'] * .62)) ** 2 + ((yy - t['n'][1]) / (t['h'] * .5)) ** 2 < 1)
    msk = (zone & (np.asarray(head)[..., 3] > 200) & ~(((xx - t['m'][0]) / (mw * .8)) ** 2 + ((yy - t['m'][1] - drop * .2) / (drop * .8)) ** 2 < 1)).astype(np.uint8) * 255
    best = None; sim, _ = cv2.estimateAffinePartial2D(B0, A0, method=cv2.LMEDS); k = t['w'] / L['w']; mid = B0.mean(0), A0.mean(0)
    plain = np.array([[1 / k, 0, mid[1][0] - mid[0][0] / k], [0, 1 / k, mid[1][1] - mid[0][1] / k]], np.float32)
    for w0 in ([sim.astype(np.float32)] if sim is not None else []) + [plain, plain + np.float32([[0, 0, 8], [0, 0, 0]]), plain - np.float32([[0, 0, 8], [0, 0, 0]])]:
        sc = np.hypot(w0[0, 0], w0[1, 0])
        if not .55 / k < sc < 1.8 / k: continue
        w = w0.copy(); cc = 0
        try:
            for blur, mode in ((15, cv2.MOTION_EUCLIDEAN), (9, cv2.MOTION_AFFINE), (5, cv2.MOTION_AFFINE))[:2 if only else 3]:
                cc, w = cv2.findTransformECC(gray(T), gray(comp(S['same'])), w, mode if mode == cv2.MOTION_AFFINE or abs(sc - 1) < .02 else cv2.MOTION_AFFINE, (crit[0], 30 if only else 120, 1e-4 if only else 1e-5), msk, blur)
        except cv2.error: continue
        if best is None or cc > best[0]: best = (cc, w)
    if best is None: return fr, None, 0, 'no fit'
    cc, w = best; a, b = w[:, 0], w[:, 1]; s1, s2 = np.linalg.norm(a), np.linalg.norm(b); sk = abs(a @ b) / (s1 * s2)
    moved = np.linalg.norm(w @ np.array([*t['m'], 1], np.float32) - A0[2]) / L['w']
    why = 'fit %.2f' % cc + (' STRETCH' if not .72 < s1 / s2 < 1.38 or sk > .35 else '') + (' MOVED %.2f' % moved if moved > .3 else '')
    if cc < .62 or 'STRETCH' in why or 'MOVED' in why: return fr, None, cc, why
    if only: return fr, True, cc, why
    W = lambda im: cv2.warpAffine(im, w, (CELL, CELL), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
    own = (((xx - t['m'][0]) / (t['w'] * .27)) ** 2 + ((yy - t['m'][1] - t['h'] * .03) / (t['h'] * .13)) ** 2 < 1).astype(np.float32)   # his painted mouth goes too
    hard = np.maximum(W(RM), own * (W(np.ones((CELL, CELL), np.float32)) > .9)); rm = cv2.GaussianBlur((hard > .5).astype(np.float32), (0, 0), 5)
    re_ = cv2.GaussianBlur((W(RE) > .5).astype(np.float32), (0, 0), 4) if RE is not None else None
    ones = W(np.ones((CELL, CELL), np.float32)) > .9; same4 = W(S['same']); same, none = same4[..., :3], (same4[..., 3] < 128) | ~ones; al = np.asarray(head)[..., 3] / 255.
    def tone(R):
        if 'blush' in fr: return 1., 0.   # (his red cheeks are not his mouth's colour)   # his colours here against the set's, just outside the patch
        ring = (cv2.dilate((R > .05).astype(np.uint8), np.ones((31, 31), np.uint8)) > 0) & (R < .05) & (al > .95) & ~none & zone
        if ring.sum() < 60: return 1., 0.
        p, q = T[ring], same[ring]
        if src: return np.clip((p.mean(0) + 6) / (q.mean(0) + 6), .7, 1.4), 0.   # (light to light: his blacks stay black)
        g = np.clip((p.std(0) + 4) / (q.std(0) + 4), .8, 1.25); return g, p.mean(0) - q.mean(0) * g
    hb = info['head']; up = CELL / hb[2]; spr = Image.open(base).convert('RGBA'); res = {'box': None, 'mouths': [], 'eyes': [], 'ok': True}
    Rall = rm if re_ is None else np.maximum(rm, re_); ys, xs = np.nonzero(Rall > .02)
    x0, y0, x1, y1 = int(xs.min() // up) - 1, int(ys.min() // up) - 1, int(xs.max() // up) + 3, int(ys.max() // up) + 3
    x0, y0 = max(x0, -hb[0]), max(y0, -hb[1]); x1, y1 = min(x1, spr.width - hb[0]), min(y1, spr.height - hb[1]); bw, bh = x1 - x0, y1 - y0
    M = np.float32([[1 / up, 0, -x0 + .5 / up - .5], [0, 1 / up, -y0 + .5 / up - .5]])
    small = lambda q: cv2.warpAffine(cv2.GaussianBlur(q.astype(np.float32), (0, 0), max(.01, up * .32)), M, (bw, bh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    bx = np.asarray(spr.crop((hb[0] + x0, hb[1] + y0, hb[0] + x1, hb[1] + y1))).astype(np.float32); res['box'] = [hb[0] + x0, hb[1] + y0, bw, bh]
    skin = (T[..., 0] > T[..., 1] * 1.12) & (T[..., 1] > T[..., 2] * 1.08) & (T.max(-1) > 105)
    behind = (al > .9) & none & (~skin | (fr in HANDS)); behind = cv2.morphologyEx(behind.astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    behind = cv2.dilate(behind, np.ones((9, 9), np.uint8)) * ((al > .9) & none)   # clothes (or a hand) behind the face: not his to rub out
    gm, om = tone(rm)
    for s in mouths:
        g = W(S[s]); A0 = np.where(ones, g[..., 3], 0); out = A0 < 128; g = np.clip(g[..., :3] * gm + om, 0, 255)
        r, A = small(rm * (1 - cv2.GaussianBlur((behind * out).astype(np.float32), (0, 0), 1.5)))[..., None], small(A0)[..., None]; col = small(g)
        a0 = bx[..., 3:]; aN = a0 * (1 - r) + A * r
        if fr.startswith('cop_side'): aN = np.minimum(aN, a0)   # a true profile: nothing past his own outline
        wN = np.where(a0 < 8, 1., r) ; p = np.dstack([bx[..., :3] * (1 - wN) + col * wN, aN])
        Image.fromarray(np.clip(p, 0, 255).astype(np.uint8), 'RGBA').save(os.path.join(ROOT, f'art/faces/{key}_{s}.webp'), lossless='_lu_' not in fr, quality=90, method=5, exact=True); res['mouths'].append(s)
    if re_ is not None and '_lu_' not in fr and fr not in NO_LIDS:
        gm, om = tone(re_); p, q = T[re_ > .5].mean(0), same[re_ > .5].mean(0); gm, om = (1., np.clip(p - q, -28, 28)) if not src else (gm, om)   # eyelids: his skin's shade, never its contrast
        for s in lids:
            g = np.clip(W(S[s])[..., :3] * gm + om, 0, 255); p = np.dstack([small(g), small(re_) * bx[..., 3]])
            Image.fromarray(np.clip(p, 0, 255).astype(np.uint8), 'RGBA').save(os.path.join(ROOT, f'art/faces/{key}_eyes_{s}.webp'), lossless=True, method=5, exact=True); res['eyes'].append(s)
    return fr, res, cc, why


def main(c, names):
    index = json.load(open(WORK(c) + 'index.json')); D = faces(); import face_kit as FK
    again = names == ['--all']; new = names == ['--new']; names = [] if names[:1] and names[0][:2] == '--' else names   # --all: also the ones that have a set
    if new:   # --new: again, all that the last commit did not have
        import subprocess
        kept = json.loads(subprocess.run(['git', 'show', 'HEAD:js/faces.js'], cwd=ROOT, capture_output=True, text=True).stdout.split('window.FACES = ', 1)[1].rstrip().rstrip(';'))
        for k in [k for k in D if k not in kept]: D.pop(k) if any(k == (fr + '__' + SPEAKER.get(c, c) if fr.startswith('pair_') and c != 'alan' else fr) for fr in index) else None
    KEY = lambda fr: fr + '__' + SPEAKER.get(c, c) if fr.startswith('pair_') and c != 'alan' else fr
    jobs = [(c, fr, index[fr], KEY(fr), FK.sprite_file(fr)) for fr in (names or index) if fr in index and os.path.exists(FK.sprite_file(fr)) and (names or not SKIP.search(fr) or c == 'lino' and '--again' in sys.argv) and (names or again or KEY(fr) not in D)]
    print(c, len(jobs), 'frames', flush=True); bad = []
    with ProcessPoolExecutor(3) as ex:
        for (fr, r, cc, why), j in zip(ex.map(carry, jobs), jobs):
            if r: D[j[3]] = r
            else: bad.append(f'{fr} ({why})'); D.pop(j[3], None)
    txt = open(os.path.join(ROOT, 'js/faces.js')).read(); open(os.path.join(ROOT, 'js/faces.js'), 'w').write(txt.split('window.FACES = ', 1)[0] + 'window.FACES = ' + json.dumps(D, indent=1) + ';\n')
    print(c, 'left out:', ', '.join(bad) or 'none')


if __name__ == '__main__': cv2.setNumThreads(1); main(sys.argv[1], sys.argv[2:])
