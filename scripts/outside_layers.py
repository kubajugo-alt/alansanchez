#!/usr/bin/env python3
"""What is drawn over the outsides' and the passages' paintings (js/story/outside.js, passages.js): art/layers/out_*.webp,
pass_*.webp, and what is seen through their doors (door_*_in.webp). Every piece is cut from, or shaded with, the paintings
themselves, so it takes their light; the paintings never change.      python3 scripts/outside_layers.py [name ...]
Layers are at twice the scene's size (drawn at k 0.5); `at` prints where each one goes, in scene px."""
import sys, cv2, numpy as np
B = 'art/bg2x/'
only = sys.argv[1:]
rng = np.random.default_rng(12)
def bg(n): return cv2.imread(B + n + '.jpg').astype(np.float32)
def want(n): return not only or any(n.startswith(o) for o in only)
def save(name, im, x=None, y=None):
    cv2.imwrite(f'art/layers/{name}.webp', np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    print(name, 'at', x, y, 'size', im.shape[1] / 2, im.shape[0] / 2)
def rgba(c, a): return np.dstack([c, np.clip(a, 0, 1) * 255])
def poly(shape, pts, x0=0, y0=0, soft=1.0):
    m = np.zeros(shape[:2], np.float32)
    cv2.fillPoly(m, [np.round((np.array(pts, np.float32) - [x0, y0]) * 2 * 16).astype(np.int32)], 1.0, cv2.LINE_AA, 4)
    return cv2.GaussianBlur(m, (0, 0), soft) if soft else m
def noise(h, w, s):  # smooth noise, 0 to 1
    n = cv2.GaussianBlur(rng.random((h, w)).astype(np.float32), (0, 0), s); return (n - n.min()) / (n.max() - n.min() + 1e-6)
def smooth(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def crop(im, x0, y0, x1, y1): return im[int(y0 * 2):int(y1 * 2), int(x0 * 2):int(x1 * 2)].copy()
def write(S, t, at, f, size, col, w, *_):
    m = np.zeros(S.shape[:2], np.uint8); cv2.putText(m, t, at, f, size, 255, w, cv2.LINE_AA); m = (m / 255.)[..., None]; S[:] = S * (1 - m) + np.array(col) * m
def lum(im): return im @ np.array([.114, .587, .299], np.float32)

# ---------------------------------------------------------------- the station: tickets on Rui's car, the light in his window
def ticket(quad, name):
    x0, y0, x1, y1 = 1130, 420, 1200, 480; W, H = 120, 160
    p = np.full((H, W, 3), (188, 206, 212), np.float32); p *= (0.9 + .14 * noise(H, W, 9))[..., None]
    cv2.rectangle(p, (8, 8), (W - 9, 30), (96, 84, 70), -1)
    for i, y in enumerate(range(46, 140, 13)): cv2.line(p, (12, y), (12 + [92, 70, 88, 50, 94, 76, 40, 60][i], y), (112, 112, 108), 4)
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [W, 0], [W, H], [0, H]]), np.float32((np.array(quad) - [x0, y0]) * 2))
    sz = ((x1 - x0) * 2, (y1 - y0) * 2)
    im = cv2.warpPerspective(p, M, sz, flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
    a = cv2.warpPerspective(np.ones((H, W), np.float32), M, sz, flags=cv2.INTER_AREA)
    sh = np.roll(cv2.GaussianBlur(a, (0, 0), 2.2), (3, 2), (0, 1)) * .55
    im = im * .86 * a[..., None]; al = a + sh * (1 - a)
    return im / np.maximum(al, 1e-3)[..., None], al, x0, y0
if want('out_ticket'):
    im, a, x, y = ticket([[1163, 437], [1177, 439], [1162, 460], [1147, 457]], '1'); save('out_ticket1', rgba(im, a), x, y)
    im, a, x, y = ticket([[1175, 434], [1189, 433], [1180, 456], [1166, 457]], '2'); save('out_ticket2', rgba(im, a), x, y)
if want('out_pjwindow'):
    im = crop(bg('police_out'), 545, 0, 716, 80); L = lum(im); h, w = L.shape
    xx, yy = np.meshgrid(np.arange(w) / 2 + 545, np.arange(h) / 2)
    glass = smooth(L, 70, 104) * poly(im.shape, [[553, -4], [626, -4], [626, 73], [553, 73]], 545, 0, 1) + smooth(L, 70, 104) * poly(im.shape, [[636, -4], [707, -4], [707, 73], [636, 73]], 545, 0, 1)
    lamp = .45 + .75 * np.exp(-(((xx - 655) / 60) ** 2 + ((yy + 6) / 60) ** 2))
    warm = np.dstack([L * .62, L * 1.12, L * 1.5]) * lamp[..., None] + np.array([10, 34, 58]) * lamp[..., None]
    save('out_pjwindow', rgba(warm, cv2.GaussianBlur(glass, (0, 0), .8) * .92), 545, 0)

# ---------------------------------------------------------------- the washhouse: the council's tin sign, by day and at dusk
if want('out_lavsign'):
    x0, y0, w, h = 539, 332, 42, 32
    for name, room in (('out_lavsign', 'lavadouro_out'), ('out_lavsign_dusk', 'lavadouro_out_dusk')):
        rng = np.random.default_rng(5)
        S = np.full((h * 2, w * 2, 3), 0, np.float32); a = np.zeros((h * 2, w * 2), np.float32)
        cv2.rectangle(a, (6, 7), (75, 55), 1, -1); a = cv2.GaussianBlur(a, (0, 0), .7)
        S[:] = (196, 206, 206); cv2.rectangle(S, (9, 10), (72, 52), (126, 74, 40), 2)
        write(S, 'C.M.L.', (27, 20), cv2.FONT_HERSHEY_SIMPLEX, .26, (110, 62, 34), 1, cv2.LINE_AA)
        for i, y in enumerate((28, 35, 42)): cv2.line(S, (15, y), (15 + [50, 46, 36][i], y), (96, 72, 58), 2, cv2.LINE_AA)
        for cx, cy in ((11, 12), (70, 12), (11, 50), (70, 50)): # its nails, and what they have wept
            cv2.circle(S, (cx, cy), 2, (40, 58, 88), -1, cv2.LINE_AA)
        r = smooth(noise(h * 2, w * 2, 3), .58, .8) * .6; yy, xx = np.mgrid[0:h * 2, 0:w * 2]
        for cx, l in ((11, 26), (70, 34)): r = np.maximum(r, np.exp(-((xx - cx) / 1.8) ** 2) * ((yy > 12) & (yy < 12 + l)) * .6)
        S = S * (1 - r[..., None]) + np.array([46, 86, 134], np.float32) * r[..., None]; S *= (.9 + .16 * noise(h * 2, w * 2, 6))[..., None]
        wall = cv2.GaussianBlur(crop(bg(room), x0, y0, x0 + w, y0 + h), (0, 0), 12); day = cv2.GaussianBlur(crop(bg('lavadouro_out'), x0, y0, x0 + w, y0 + h), (0, 0), 12)
        S = S * np.clip(wall / day, .1, 1.4) * .82
        sh = np.roll(cv2.GaussianBlur(a, (0, 0), 2.2), (3, 2), (0, 1)) * .5; al = a + sh * (1 - a)
        save(name, rgba(cv2.GaussianBlur(S, (0, 0), .6) * a[..., None] / np.maximum(al, 1e-3)[..., None], al), x0, y0)

# ---------------------------------------------------------------- the Carmo at midnight: Rui's car, the green in the door, the full basin
CAR = [[1280, 375], [1262, 374], [1259, 381], [1244, 382], [1241, 406], [1206, 409], [1186, 414], [1160, 432], [1127, 464], [1080, 470], [1022, 478], [990, 485], [980, 496], [979, 510], [970, 517], [971, 534], [984, 545], [992, 556], [1026, 562], [1034, 572], [1056, 586], [1086, 592], [1118, 588], [1134, 566], [1280, 563]]
if want('out_ruicar_night'):
    x0, y0 = 960, 365; im = crop(bg('police_out'), x0, y0, 1280, 610); h, w = im.shape[:2]
    m = np.full((h, w), cv2.GC_BGD, np.uint8); wide = poly(im.shape, CAR, x0, y0, 0)
    m[cv2.dilate(wide, np.ones((13, 13))) > 0] = cv2.GC_PR_BGD; m[wide > 0] = cv2.GC_PR_FGD; m[cv2.erode(wide, np.ones((17, 17)), borderValue=1) > 0] = cv2.GC_FGD
    cv2.grabCut(im.astype(np.uint8), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    a = ((m == 1) | (m == 3)).astype(np.float32); a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((5, 5)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(a.astype(np.uint8)); a = (lab == 1 + np.argmax(st[1:, 4])).astype(np.float32)
    a = cv2.GaussianBlur(cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((11, 11))), (0, 0), 1.3); a = smooth(a, .35, .95)
    L = lum(im); hi = smooth(L, 120, 215)[..., None]
    nite = np.dstack([L * .62 + 7, L * .38 + 3, L * .29 + 2]) * 1.12 * (.92 + .1 * noise(h, w, 20))[..., None] + hi * np.array([90, 66, 50])
    amber = smooth(im[..., 2] - im[..., 0], 60, 110)[..., None]; nite = nite * (1 - amber * .5) + np.array([14, 30, 58]) * amber * .5
    # under it, its shadow on the stones
    sh = np.zeros((h, w), np.float32); cv2.ellipse(sh, (int((1150 - x0) * 2), int((580 - y0) * 2)), (330, 24), 0, 0, 360, 1, -1); sh = cv2.GaussianBlur(sh, (0, 0), 11) * .72
    al = a + sh * (1 - a)
    save('out_ruicar_night', rgba(nite * a[..., None] / np.maximum(al, 1e-3)[..., None], al), x0, y0 + 45)
if want('out_carmogreen'):
    x0, y0 = 915, 300; im = crop(bg('carmo_out_night'), x0, y0, 970, 500); L = lum(im)
    a = poly(im.shape, [[925, 312], [957, 312], [957, 482], [925, 482]], x0, y0, 1.4) * smooth(im[..., 0] - im[..., 2], 26, 60)
    yy = (np.arange(im.shape[0]) / 2 + y0)[:, None]; k = (.55 + 1.15 * smooth(yy, 330, 486))[..., None]
    save('out_carmogreen', rgba(np.dstack([L * .95, L * 1.32 + 5, L * .62]) * k, a), x0, y0)
if want('out_basin'):
    x0, y0 = 70, 452; im = crop(bg('carmo_out_night'), x0, y0, 255, 476); h, w = im.shape[:2]
    a = poly(im.shape, [[82, 462.6], [100, 460.2], [150, 459.2], [215, 459.8], [246, 462.4], [246, 465], [160, 465.8], [82, 465]], x0, y0, 1.1)
    a *= 1 - poly(im.shape, [[127, 440], [159, 440], [159, 480], [127, 480]], x0, y0, 1.0) # the column in front
    a *= 1 - poly(im.shape, [[166, 440], [190, 440], [190, 480], [166, 480]], x0, y0, 2.0) * .0
    xx = np.arange(w)[None] / 2 + x0; k = np.exp(-((xx - 205) / 26) ** 2) * .9 + np.exp(-((xx - 108) / 12) ** 2) * .5
    c = np.array([92, 52, 30], np.float32) + k[..., None] * np.array([140, 128, 104]); c = np.repeat(c, h, 0)
    save('out_basin', rgba(c, a * .95), x0, y0)

# ---------------------------------------------------------------- Lacerda's: the barometer, the small gold letters, the dry stones
if want('out_barometer'):
    s = 26 * 2; q = 8; S = np.zeros((s * q, s * q, 3), np.float32); a = np.zeros((s * q, s * q), np.float32); c = (s * q // 2, s * q // 2); R = int(20 * q)
    cv2.circle(a, c, R, 1, -1, cv2.LINE_AA); yy, xx = np.mgrid[0:s * q, 0:s * q]; d = ((xx - c[0]) * -.6 + (yy - c[1]) * -.8) / R
    S[:] = np.array([44, 104, 150]); S *= (1 + .55 * d)[..., None]
    f = np.zeros_like(a); cv2.circle(f, c, int(14.6 * q), 1, -1, cv2.LINE_AA); S = S * (1 - f[..., None]) + np.array([92, 148, 178]) * (.95 + .12 * d)[..., None] * f[..., None]
    for t in np.linspace(-220, 40, 14): p = np.deg2rad(t); cv2.line(S, tuple(int(c[i] + (np.cos(p), np.sin(p))[i] * 13.6 * q) for i in (0, 1)), tuple(int(c[i] + (np.cos(p), np.sin(p))[i] * 11.4 * q) for i in (0, 1)), (48, 60, 72), q, cv2.LINE_AA)
    write(S, 'BOM', (c[0] + 1 * q, c[1] + 6 * q), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (40, 50, 62), 5, cv2.LINE_AA)
    p = np.deg2rad(8); cv2.line(S, (int(c[0] - np.cos(p) * 5 * q), int(c[1] - np.sin(p) * 5 * q)), (int(c[0] + np.cos(p) * 13 * q), int(c[1] + np.sin(p) * 13 * q)), (20, 22, 30), int(1.7 * q), cv2.LINE_AA); cv2.circle(S, c, int(2 * q), (40, 110, 160), -1, cv2.LINE_AA)
    S = cv2.resize(S, (s, s), interpolation=cv2.INTER_AREA); a = cv2.resize(a, (s, s), interpolation=cv2.INTER_AREA)
    sh = cv2.GaussianBlur(a, (0, 0), 3) * .5; al = a + sh * (1 - a); S = S * .9 * a[..., None] / np.maximum(al, 1e-3)[..., None]
    # hung on the wall of the repainted window (2026-12-25): a dark turned-wood surround on a cord, with its shadow, the dial in the lamp's light
    l = np.asarray(rgba(S, al)).astype(np.float32); l = l if l.shape[2] == 4 else None; N = 96; c = 48; q = 8; P = lambda x, y: (int(x * q), int(y * q))
    def m(f):
        g = np.zeros((N * q, N * q), np.uint8); f(g); return cv2.resize(g, (N, N), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    body = m(lambda g: (cv2.circle(g, P(c, c), 27 * q, 255, -1, 16), cv2.fillPoly(g, [np.int32([P(c - 6, c - 24), P(c + 6, c - 24), P(c + 3, c - 34), P(c - 3, c - 34)])], 255)))
    cord = m(lambda g: cv2.line(g, P(c, c - 33), P(c, 2), 255, int(1.3 * q))); yy, xx = np.mgrid[0:N, 0:N]; r = np.hypot(xx - c, yy - c)
    wood = np.array([22, 36, 62.]) * np.clip(.75 - .022 * ((xx - c) + (yy - c)) / 1.4, .35, 1.25)[..., None] + np.random.default_rng(2).normal(0, 3, (N, N, 1)); wood *= 1 - .6 * np.exp(-((r - 23.5) / 1.1) ** 2)[..., None]
    A = (cv2.GaussianBlur(np.roll(body, (5, 4), (0, 1)), (0, 0), 3.5) * .6)[..., None]; C = np.zeros((N, N, 3)); f = np.zeros((N, N, 4), np.float32); f[22:74, 22:74] = l
    for cc, k in ((np.array([14, 20, 30.]), cord * .8), (wood, body), (f[..., :3] * np.array([.52, .60, .66]), f[..., 3] / 255)):
        k = k[..., None]; o = k + A * (1 - k); C = np.where(o > 0, (cc * k + C * A * (1 - k)) / np.maximum(o, 1e-4), 0); A = o
    save('out_barometer', rgba(C.astype(np.float32), A[..., 0].astype(np.float32)), 411, 226)
if want('out_goldletters'):
    from PIL import Image, ImageDraw, ImageFont
    import glob
    x0, y0, w, h = 632, 366, 100, 46; q = 4
    F = [f for f in glob.glob('/usr/share/fonts/**/*erif*Bold.ttf', recursive=True) if 'Serif' in f and 'Condensed' not in f] or glob.glob('/usr/share/fonts/**/*.ttf', recursive=True)
    P = Image.new('L', (w * 2 * q, h * 2 * q), 0); D = ImageDraw.Draw(P)
    for cx, rows in ((655, ('ESTATES', 'BOUGHT')), (705.5, ('DISCRETION', 'ASSURED'))):
        for i, r in enumerate(rows):
            size = 60
            while ImageFont.truetype(F[0], size).getlength(r) > (33 if len(r) < 9 else 35) * 2 * q: size -= 1
            size = min(size, 11 * q); D.text(((cx - x0) * 2 * q, (381 + i * 10 - y0) * 2 * q), r, 255, ImageFont.truetype(F[0], size), anchor='mm')
    a = np.asarray(P.resize((w * 2, h * 2), Image.LANCZOS), np.float32) / 255
    S = np.zeros((h * 2, w * 2, 3), np.float32); S[:] = (70, 158, 208); S *= (.72 + .5 * noise(h * 2, w * 2, 7))[..., None]
    sh = np.roll(cv2.GaussianBlur(a, (0, 0), 1.2), (1, 1), (0, 1)) * .7; al = a + sh * (1 - a)
    save('out_goldletters', rgba(S * a[..., None] / np.maximum(al, 1e-3)[..., None], al), x0, y0)
if want('out_drystones'):
    x0, y0, x1, y1 = 130, 496, 800, 632; src = bg('antiques_out'); im = crop(src, x0, y0, x1, y1); h, w = im.shape[:2]; L = lum(im)
    # dry: the same stones without the shine: the broad glare taken down to its middle tone, each stone's own grain kept, a little warmer and paler
    base = cv2.GaussianBlur(L, (0, 0), 26); det = L - cv2.GaussianBlur(L, (0, 0), 7); det = np.where(det > 0, np.tanh(det / 16) * 9, np.tanh(det / 30) * 24)
    yy, xx = np.mgrid[0:h, 0:w]; X = xx / 2 + x0; Y = yy / 2 + y0
    tone = 50 + 7 * noise(h, w, 34) + (base - base.mean()) * .18; g = tone + det * 1.05
    dry = np.dstack([g * .80, g * .95, g * 1.07])
    n = noise(h, w, 13) - .5
    e = ((X - 465) / 318) ** 2 + (np.maximum(0, Y - 520) / 106) ** 2 + n * .30
    a = 1 - smooth(e, .62, 1.0); a *= smooth(Y, 520, 531)
    save('out_drystones', rgba(dry, a * .93), x0, y0)

# ---------------------------------------------------------------- under the Carmo: soot, footprints, the worn rim
if want('pass_soot'):
    x0, y0, x1, y1 = 215, 150, 325, 470; h, w = (y1 - y0) * 2, (x1 - x0) * 2
    way = np.array([[236, 176], [246, 226], [257, 276], [268, 322], [281, 372], [296, 432]], np.float32); a = np.zeros((h, w), np.float32)
    n1 = noise(h, w, 5); n2 = noise(h, w, 16)
    for i in range(420): # a trembling line, thicker where the arm tired and the lamp touched the wall
        t = i / 419 * (len(way) - 1); j = min(int(t), len(way) - 2); p = way[j] + (way[j + 1] - way[j]) * (t - j)
        p = p + [np.sin(i * .11) * 1.6 + np.sin(i * .031) * 2.5, 0]; s = 3.4 + 3.4 * (np.sin(i * .053) * .5 + .5) + 3 * i / 419
        q = np.round((p - [x0, y0]) * 2).astype(int)
        yy0, yy1, xx0, xx1 = max(0, q[1] - 40), min(h, q[1] + 40), max(0, q[0] - 40), min(w, q[0] + 40); Yy, Xx = np.mgrid[yy0:yy1, xx0:xx1]
        a[yy0:yy1, xx0:xx1] = np.maximum(a[yy0:yy1, xx0:xx1], np.exp(-(((Xx - q[0]) / (s * 1.25)) ** 2 + ((Yy - q[1]) / (s * 1.7)) ** 2)))
    up = np.maximum(a, .55 * cv2.GaussianBlur(np.roll(a, -16, 0), (0, 0), 7)) # the smoke above it
    up *= .45 + .55 * smooth(n1 * .5 + n2 * .5, .30, .56)
    c = np.zeros((h, w, 3), np.float32); c[:] = (7, 8, 10); save('pass_soot', rgba(c, up * .9), x0, y0)
if want('pass_prints'):
    x0, y0, x1, y1 = 60, 395, 1230, 590; src = bg('pass_gallery'); im = crop(src, x0, y0, x1, y1); h, w = im.shape[:2]
    way = np.array([[86, 412], [108, 440], [150, 478], [240, 520], [380, 548], [560, 560], [740, 560], [900, 548], [1040, 524], [1130, 492], [1168, 450], [1190, 408]], np.float32)
    seg = np.linalg.norm(np.diff(way, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
    def at(s): i = min(np.searchsorted(cum, s, 'right') - 1, len(seg) - 1); i = max(i, 0); d = (way[i + 1] - way[i]) / seg[i]; return way[i] + d * (s - cum[i]), d
    feet = np.zeros((h, w), np.float32); heels = np.zeros((h, w), np.float32); s, side = 6., 1
    def blob(m, c, ax, ang, v=1.): cv2.ellipse(m, (int((c[0] - x0) * 32), int((c[1] - y0) * 32)), (max(1, int(ax[0] * 32)), max(1, int(ax[1] * 32))), ang, 0, 360, v, -1, cv2.LINE_AA, 4)
    while s < cum[-1] - 4:
        p, d = at(s); k = np.interp(p[1], [392, 716], [150, 390]) / 170.; fl = np.array([d[0], d[1] / .34]); fl /= np.linalg.norm(fl) # (along the floor, foreshortened to about a third)
        nx = np.array([-fl[1], fl[0]]); pr = lambda u, v: p + np.array([(fl[0] * u + nx[0] * v), (fl[1] * u + nx[1] * v) * .34]) * k
        D = np.array([fl[0], fl[1] * .34]); ang = np.degrees(np.arctan2(D[1], D[0])); ln = np.linalg.norm(D)
        blob(feet, pr(4, side * 5), (7.2 * k * ln, 3.3 * k * (.34 + .66 * abs(fl[1]))), ang); blob(feet, pr(-7, side * 5), (3.4 * k * ln, 2.7 * k * (.34 + .66 * abs(fl[1]))), ang)
        for v in (17, 25): # the other's heels, dragged: two short scores to each of his steps
            A, Bb = pr(-13, v), pr(5, v + .6); cv2.line(heels, tuple(((A - [x0, y0]) * 32).astype(int)), tuple(((Bb - [x0, y0]) * 32).astype(int)), 1., max(1, int(2.2 * k)), cv2.LINE_AA, 4); blob(heels, Bb, (2.4 * k, 1.3 * k), ang)
        s += 27 * k * (ln * .5 + .5); side = -side
    m = np.maximum(feet, heels * .9); m = cv2.GaussianBlur(m, (0, 0), 1.1) * (.62 + .38 * smooth(noise(h, w, 4), .25, .5))
    L = lum(im); base = cv2.GaussianBlur(L, (0, 0), 12); g = base * 1.12 + 34 + (L - cv2.GaussianBlur(L, (0, 0), 5)) * .5
    halo = np.maximum(0, cv2.GaussianBlur(m, (0, 0), 3) - m) * .5; al = np.clip(m * .82 + halo, 0, 1)
    c = np.dstack([g * .74, g * 1.0, g * 1.0]) * (m / np.maximum(m + halo, 1e-3))[..., None]
    save('pass_prints', rgba(c, al), x0, y0)
if want('pass_knees'):
    x0, y0, x1, y1 = 575, 466, 745, 500; im = crop(bg('pass_gallery'), x0, y0, x1, y1); h, w = im.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; X = xx / 2 + x0; Y = yy / 2 + y0
    dk = np.zeros((h, w), np.float32); lt = dk.copy()
    for i, cx in enumerate((599, 620, 656, 676, 713, 735)): # in pairs
        cy = 480.6 + (i % 2) * .7; r = 9.5 + (i % 3) * 1.3
        dk = np.maximum(dk, np.exp(-(((X - cx) / r) ** 2 + ((Y - cy) / 3.6) ** 2) ** 1.6)); lt = np.maximum(lt, np.exp(-(((X - cx) / r) ** 2)) * np.exp(-((Y - cy - 3.5) / 1.1) ** 2))
    al = np.maximum(dk * .62, lt * .7); c = (np.array([16, 26, 20])[None, None] * dk[..., None] + np.array([118, 160, 146])[None, None] * lt[..., None]) / np.maximum(dk + lt, 1e-3)[..., None]
    save('pass_knees', rgba(c, al), x0, y0)

# The gate is painted standing wide open. `pass_gate_clean` takes it away (the arch's own left side, turned round, stands in
# for what it hides) and `pass_gate_leaf` is the gate turned to face us: hinge at the left edge, rail and bars, nothing between them.
if want('pass_gate'):
    x0, y0, x1, y1 = 850, 40, 1010, 500; src = bg('pass_gate'); im = crop(src, x0, y0, x1, y1); AX = 820
    mir = src[:, ::-1]; off = 2560 - 4 * AX  # x' = 2 AX - x
    X0 = int(off + x0 * 2); m = mir[y0 * 2:y1 * 2, X0 + 0:X0 + im.shape[1]]
    hole = poly(im.shape, [[872, 184], [884, 130], [903, 82], [932, 50], [966, 50], [968, 472], [934, 473], [906, 468], [872, 458]], x0, y0, 0)
    foot = poly(im.shape, [[926, 470], [962, 470], [962, 480.5], [932, 480.5]], x0, y0, 0); hole = np.maximum(hole, foot)
    # its light carried on from what is round it: how the two differ outside the hole, smoothed over it
    out = 1 - cv2.dilate(hole, np.ones((13, 13))); lr = np.log((cv2.GaussianBlur(im, (0, 0), 3) + 4) / (cv2.GaussianBlur(m, (0, 0), 3) + 4))
    w1 = cv2.GaussianBlur(out, (0, 0), 34) + 1e-4; done = m * np.exp(np.clip(cv2.GaussianBlur(lr * out[..., None], (0, 0), 34) / w1[..., None], -.7, .7))
    m = done; a = cv2.GaussianBlur(cv2.dilate(hole, np.ones((9, 9))), (0, 0), 5); ch = 1 - poly(im.shape, [[894, 490], [906, 475], [930, 481], [964, 481], [1010, 474], [1010, 500], [894, 500]], x0, y0, 1.5)
    save('pass_gate_clean', rgba(m, a * ch), x0, y0)
    H, T0 = 310., 102; tw, th = 204, 2 * (450 - T0); u, v = np.meshgrid((np.arange(tw) + .5) / tw, T0 + (np.arange(th) + .5) / 2)
    s = 1 / (1 + u * (1 / 1.193 - 1)); X = 880.5 + 61.5 * (s - 1) / .193; Y = H + (v - H) * s
    L = cv2.remap(src, (X * 2).astype(np.float32), (Y * 2).astype(np.float32), cv2.INTER_CUBIC)
    # its far bars are only a pixel or two wide in the painting: each member is laid again in the near stile's own rust
    rust = L[:, tw - 24:tw - 2]; out = np.zeros_like(L); al = np.zeros((th, tw), np.float32)
    arch = np.interp(np.arange(tw) / tw, [0, .02, .14, .36, .66, 1], [243, 238, 206, 168, 131, 101]); arch = (cv2.GaussianBlur(np.pad(arch.astype(np.float32), 30, 'reflect', reflect_type='odd')[None], (0, 0), 7)[0][30:-30] - T0) * 2
    yy, xx = np.mgrid[0:th, 0:tw].astype(np.float32); ins = yy > arch[None] - 1
    def member(d, half, along, k):  # d: signed distance across it, px; along: the way down its rust
        global_ = np.clip(d / half, -1, 1); c = cv2.remap(rust, ((global_ * .5 + .5) * 20 + .5).astype(np.float32), ((along * 1.0) % (th - 1)).astype(np.float32), cv2.INTER_LINEAR)
        c = c * (k * (1.12 - .5 * np.abs(global_ + .25)))[..., None]; m = np.clip(half - np.abs(d) + .5, 0, 1) * ins
        out[:] = out * (1 - m[..., None]) + c * m[..., None]; al[:] = np.maximum(al, m)
    for i, bx in enumerate((48, 86, 124, 160)): member(xx - bx - 1.2 * np.sin(yy * .021 + i * 2), 5.0, yy * .9 + i * 137, .9)
    for i, by in enumerate((210, 430, 612, 680)): member(yy - by, 11 if i < 3 else 13, xx * 1.3 + i * 211 + 40, 1.0)
    for i, (sx, hw) in enumerate(((9, 9), (tw - 13, 12.5))): member(xx - sx, hw, yy + i * 0, 1.0)
    slope = np.gradient(arch); member((yy - arch[None] - 12) / np.sqrt(1 + slope[None] ** 2), 11, xx * 1.6 + yy * .4 + 300, 1.0)
    dots = np.zeros((th, tw), np.float32); lit = dots.copy()
    for by in (210, 430, 612, 680):
        for bx in (9, 48, 86, 124, 160, tw - 13):
            if by > arch[bx] + 8: cv2.circle(dots, (bx, by), 4, 1, -1, cv2.LINE_AA); cv2.circle(lit, (bx - 1, by - 1), 2, 1, -1, cv2.LINE_AA)
    out = out * (1 - .45 * cv2.GaussianBlur(dots, (0, 0), 1.2)[..., None]) + np.array([34, 58, 84]) * cv2.GaussianBlur(lit, (0, 0), .8)[..., None] * .8
    cv2.ellipse(out, (tw - 34, 446), (10, 15), 0, 0, 360, (18, 34, 50), 5, cv2.LINE_AA); cv2.ellipse(out, (tw - 35, 445), (10, 15), 0, 60, 230, (42, 76, 108), 2, cv2.LINE_AA) # the ring it is pulled by
    rg = np.zeros((th, tw), np.float32); cv2.ellipse(rg, (tw - 34, 446), (10, 15), 0, 0, 360, 1, 5, cv2.LINE_AA); al = np.maximum(al, rg); L = out
    save('pass_gate_leaf', rgba(L, cv2.GaussianBlur(al, (0, 0), .7)), 0, T0)

# ---------------------------------------------------------------- what is seen through the doors
def view(name, room, x0, y0, x1, y1, w, h, blur=1.6, gain=1.0, tint=(1, 1, 1)):
    if not want(name): return
    im = cv2.GaussianBlur(cv2.resize(crop(bg(room), x0, y0, x1, y1), (int(w * 2), int(h * 2)), interpolation=cv2.INTER_AREA), (0, 0), blur)
    save(name, im * gain * np.array(tint, np.float32))
view('door_police_in', 'police', 330, 40, 470, 470, 104, 300, 2.0, .62)
view('door_lav_in', 'lavadouro', 560, 60, 790, 480, 112, 208, 1.4, .85)
view('door_nave_in', 'convent', 560, 60, 860, 500, 120, 170, 1.4, .85)
if want('door_nave_night_in'): # the ajar door: what is painted in its gap already, in the green light, carried on behind the leaf
    im = crop(bg('carmo_out_night'), 925, 312, 982, 482); gl = cv2.imread('art/layers/out_carmogreen.webp', cv2.IMREAD_UNCHANGED).astype(np.float32)[24:364, 20:110]; al = gl[..., 3:] / 255
    im[:, :90] = im[:, :90] * (1 - al) + gl[..., :3] * al; im[:, 62:114] = im[:, 10:62][:, ::-1]; save('door_nave_night_in', im)
view('door_se_in', 'se_museum', 560, 40, 730, 480, 133, 183, 1.8, .55)
view('door_ferreira_in', 'ferreira', 330, 60, 480, 500, 120, 294, 1.8, .34, (1.15, 1, .92)) # no light in there but the door's
view('door_antiques_in', 'antiques', 540, 60, 760, 480, 109, 236, 1.4, .85)
