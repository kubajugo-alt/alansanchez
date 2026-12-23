#!/usr/bin/env python3
"""What can be seen through each door when it opens (js/story/doors.js): art/layers/door_*.webp.
Cut from the game's own paintings, softened, as something a few metres off.   python3 scripts/door_views.py"""
import cv2, numpy as np
B = 'art/bg2x/'
def cut(room, x0, y0, x1, y1, w, h, blur=1.6, gain=1.0, tint=(1, 1, 1)):
    im = cv2.imread(B + room + '.jpg')[y0 * 2:y1 * 2, x0 * 2:x1 * 2]
    im = cv2.GaussianBlur(cv2.resize(im, (w * 2, h * 2), interpolation=cv2.INTER_AREA), (0, 0), blur).astype(np.float32)
    return np.clip(im * gain * np.array(tint, np.float32), 0, 255)
def save(name, im): cv2.imwrite(f'art/layers/{name}.webp', im.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
save('door_street', cut('street', 620, 60, 860, 594, 184, 487))
save('door_street_night', cut('street_night', 620, 60, 860, 594, 184, 487))
save('door_shop', cut('shop', 10, 60, 125, 480, 60, 223, 1.0, 1.0))
save('door_tavern', cut('tavern', 820, 60, 1010, 560, 87, 226, 1.0, 1.35))
# The police door is in the side wall, so what's through it is worked out in the room's own perspective: the thickness of
# the wall, then a corridor running alongside the office, its far wall and floor taken from the office's own paint.
def corridor():
    im = cv2.imread(B + 'police.jpg').astype(np.float32); VX, VY = 762, 310; H, C, TOP = .356, .5, .368; T, D = 1.045, .40  # (unit: eye to side wall)
    x, y = np.meshgrid(91 + (np.arange(174) + .5) / 2, 63 + (np.arange(972) + .5) / 2); dx, dy = VX - x, y - VY
    def paint(px, py): return cv2.remap(im, (px * 2).astype(np.float32), (py * 2).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    W = T + D; z = W / dx; Y = dy * z                                              # the corridor's far wall
    u = np.abs(((z - z.min()) / (z.max() - z.min()) * 1.7) % 2 - 1) * 44 + 1; out = paint(u, VY + Y * (VX - u)) * .62
    f = Y > H; zf = H / np.maximum(dy, 1); X = dx * zf                              # its floor
    fl = paint(VX - (X - .55) / (zf * .72), VY + H / (zf * .72)) * .55; out[f] = fl[f]
    ed = np.exp(-np.maximum(0, Y - H + .012) * 60) ; out *= np.where(f, .75 + .25 * (1 - np.exp(-(Y - H) * 14)), 1)[..., None]
    out *= np.clip(1.12 - .55 * (Y + C) / (H + C), .3, 1.1)[..., None]              # lit from a strip light overhead
    wood = cv2.remap(im, ((178 + (x - 91) * .12) * 2).astype(np.float32), (y * 2).astype(np.float32), cv2.INTER_LINEAR)
    hx = VX - (VX - 178) * T; j = x > hx; out[j] = (wood * .62)[j]                  # the jamb at the hinges
    l = dy * T / dx < -TOP; out[l] = (wood * .34)[l]                                # under the lintel
    s = dy * T / dx > H; s &= ~j; k = s & (dy / dx <= H); out[k] = (wood * .5)[k]   # the sill
    out[np.abs(x - hx) < .6] *= .45; return cv2.GaussianBlur(np.clip(out, 0, 255), (0, 0), .8)
save('door_corridor', corridor())
save('door_reserve', cut('se_store', 300, 60, 420, 460, 84, 245, 1.4, .6))
save('door_museum', cut('se_museum', 600, 20, 690, 420, 68, 316, 1.4, .8))
# down the hatch: dark, the cabin's lamplight, the head of the ladder
h = np.zeros((190, 480, 3), np.float32); yy, xx = np.mgrid[0:190, 0:480]
h += np.exp(-(((xx - 150) / 150) ** 2 + ((yy - 200) / 130) ** 2))[..., None] * np.array([28, 74, 128], np.float32) + np.array([8, 10, 13], np.float32)
l = cv2.resize(cv2.imread(B + 'cabin.jpg')[270:640, 880:1240], (190, 230), interpolation=cv2.INTER_AREA).astype(np.float32)[:190]
m = np.zeros((190, 190), np.float32); m[:, 8:182] = 1; m = cv2.GaussianBlur(m, (0, 0), 9)[..., None] * np.linspace(1, .35, 190, dtype=np.float32)[:, None, None]
h[:, 160:350] = h[:, 160:350] * (1 - m) + l * .8 * m
save('door_below', h)

# Prof. Bastos's building in Graça (js/story/graca.js): the street, the staircase, his flat, and Dona Ofélia's hall, whose open
# painting has the leaf in it: wallpaper, skirting and the other half of the coat are carried on behind it.
def graca():
    sv = lambda n, i, q=88: cv2.imwrite(f'art/layers/{n}.webp', np.clip(i, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])
    # the neighbour's hall: opening x 861..1000, y 157..449 (1280 scale); leaf from x 963 on: wallpaper and floor continued behind it
    im=cv2.imread(B+'bastos_landing_open.jpg').astype(np.float32); x0,x1,y0,y1=1722,2000,320,898; v=im[y0:y1,x0:x1].copy(); h,w=v.shape[:2]
    lx=1925-x0-6 # leaf's left edge
    n=w-lx; # paper: a clean piece (right of the lamp, left of the coat), quilted; skirting and floor: columns left of the leaf, mirrored
    pw=44; px=104; paper=v[20:430,px:px+pw].copy(); hx=v.copy()
    for i in range(0,n+pw,pw):
      t=paper if (i//pw)%2 else paper[:,::-1]
      a0=lx+i; e=min(w,a0+pw)
      if a0<w: hx[20:430,a0:e]=t[:,:e-a0]
    hx[0:20,lx:]=hx[20:40,lx:][::-1]
    hx[430:,lx:]=v[430:,lx-n:lx][:,::-1]
    tgt=np.linspace(.8,.45,n)[None,:,None]
    low=cv2.GaussianBlur(hx[:,lx:],(0,0),22); tone=v[:,[lx-70]]; tone=cv2.GaussianBlur(np.repeat(tone,n,1),(0,0),18)
    hx[:430,lx:]=(hx[:430,lx:]/np.maximum(low[:430],8)*tone[:430])
    hx[:,lx:]*=tgt/.8*.95
    cw=46; coat=v[88:432,lx-cw:lx][:,::-1]; al=np.linspace(1,1,cw)[None,:,None]; hx[88:432,lx:lx+cw]=coat*.92
    v=hx; v[:,:6]=v[:,6:7]*np.linspace(.55,1,6)[None,:,None]; v[-6:]=v[-7:-6]
    sv('door_ofelia',cv2.GaussianBlur(v,(0,0),.6))
    f=cv2.imread(B+'bastos.jpg').astype(np.float32)
    def piece(im,x0,y0,x1,y1,W,H,b,g=1): c=cv2.resize(im[y0*2:y1*2,x0*2:x1*2],(W*2,H*2),interpolation=cv2.INTER_AREA); return cv2.GaussianBlur(c,(0,0),b)*g
    sv('door_bastos',piece(f,360,30,620,610,126,280,1.2,1.0))
    s=cv2.imread(B+'bastos_out.jpg').astype(np.float32); sv('door_graca',piece(s,960,230,1100,690,94,330,2.0,1.02))
    t=cv2.imread(B+'bastos_stair.jpg').astype(np.float32); sv('door_bstair',piece(t,560,150,760,712,80,236,1.4,.62))
graca()
