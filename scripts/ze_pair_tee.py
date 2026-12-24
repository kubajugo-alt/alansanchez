#!/usr/bin/env python3
"""Zé's three pair paintings, by hand: Alan wears a round-neck T-shirt in all of them (the kiss and the foreheads had an
open placket), and the white specks round his hair, the gap in the strap, the blue on the tee and Zé's trousers in the
first are put right. usage: ze_pair_tee.py <folder with the originals> <output folder>"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
src, out = sys.argv[1:3]; K = 8
load = lambda k: Image.open(f'{src}/pair_{k}.webp').convert('RGBA')
curve = lambda a, c, b, n=40: [tuple((1-t)**2*a[i]+2*t*(1-t)*c[i]+t*t*b[i] for i in (0, 1)) for t in np.linspace(0, 1, n)]

def tee(im, neck, below, whites, box):
    """fill under the neck curve with shirt, then the collar band and its line"""
    x0, y0, x1, y1 = box; big = im.crop(box).resize(((x1-x0)*K, (y1-y0)*K), 3); up = lambda P: [((x-x0)*K, (y-y0)*K) for x, y in P]
    c = curve(*neck); a = np.asarray(big).astype(float); H, W = a.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]; w = 0; acc = 0            # the shirt's own whites, spread over the filled part
    for (px, py), col in whites:
        d = 1/(((xx/K+x0-px)**2+(yy/K+y0-py)**2)+6); acc = acc+d[..., None]*np.array(col, float); w = w+d
    fill = acc/w[..., None]
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(up(c+below), fill=255)
    hard = m; m = np.asarray(m.filter(ImageFilter.GaussianBlur(K*.55)))/255.
    a[..., :3] = a[..., :3]*(1-m[..., None])+fill*m[..., None]
    def line(P, col, width, k, blur):
        l = Image.new('L', (W, H), 0); ImageDraw.Draw(l).line(up(P), fill=255, width=int(width*K), joint='curve')
        l = np.asarray(l.filter(ImageFilter.GaussianBlur(blur*K)))/255.*k; a[..., :3] = a[..., :3]*(1-l[..., None])+np.array(col, float)*l[..., None]
    n = np.array(neck[1], float)-(np.array(neck[0])+np.array(neck[2]))/2; n /= np.hypot(*n)
    rib = [(x+n[0]*3.4*np.sin(np.pi*(.12+.76*i/39)), y+n[1]*3.4*np.sin(np.pi*(.12+.76*i/39))) for i, (x, y) in enumerate(c)]
    line(rib, (150, 138, 130), .9, .75, .3)                  # the seam under the band
    line(c, (74, 40, 22), 1.3, .95, .25)                     # the edge against the skin
    small = Image.fromarray(np.clip(a, 0, 255).astype('uint8')).resize((x1-x0, y1-y0), Image.LANCZOS)
    keep = np.asarray(im.crop(box))[..., 3]; s = np.asarray(small).copy(); s[..., 3] = keep
    touched = Image.new('L', (W, H), 0); d = ImageDraw.Draw(touched); d.polygon(up(c+below), fill=255); d.line(up(c), fill=255, width=2*K)
    t = np.asarray(touched.filter(ImageFilter.MaxFilter(9)).resize((x1-x0, y1-y0), Image.BOX)) > 0
    o = np.asarray(im).copy(); r = o[y0:y1, x0:x1]; r[t] = s[t]; return Image.fromarray(o)

def specks(im, hair):
    """pale matte left at the edge of Alan's hair takes the dark of the hair beside it"""
    a = np.asarray(im).copy(); f = a.astype(float); x0, y0, x1, y1 = hair
    al = Image.fromarray(a[..., 3]); edge = np.asarray(al.filter(ImageFilter.MinFilter(9))) < 200
    lum = f[..., :3].mean(2); sat = f[..., :3].max(2)-f[..., :3].min(2)
    m = edge & (a[..., 3] > 0) & (lum > 62) & (sat < 45); z = np.zeros_like(m); z[y0:y1, x0:x1] = True; m &= z
    a[m, :3] = (26, 20, 16); print('specks', int(m.sum())); return Image.fromarray(a)

def pale_gap(im, box):
    a = np.asarray(im).copy(); f = a.astype(float); x0, y0, x1, y1 = box; z = np.zeros(a.shape[:2], bool); z[y0:y1, x0:x1] = True
    m = z & (f[..., :3].min(2) > 135); m = np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(3))) > 0
    m &= z & (f[..., 2] > 70); a[m, 3] = 0; print('gap', int(m.sum())); return Image.fromarray(a)

kiss = load('kiss'); k = tee(kiss, ((233.5, 143), (221, 167), (246.5, 157)), [(243, 162), (232, 172), (219, 184), (207, 192), (203, 188), (207, 176), (214, 163), (222, 151)], [((205, 176), (222, 217, 212)), ((213, 163), (206, 199, 193)), ((228, 178), (238, 235, 232)), ((236, 166), (224, 219, 214)), ((218, 190), (240, 238, 236))], (190, 130, 260, 200))
k = specks(k, (225, 20, 340, 145)); k = pale_gap(k, (0, 345, 60, 420)); k.save(f'{out}/pair_kiss.webp', quality=95, method=6, exact=True)
brow = load('brow'); b = tee(brow, ((222, 155), (214, 168.5), (227.5, 161)), [(222, 167), (214, 177), (206, 187), (200, 190), (199, 184), (205, 173), (213, 163)], [((201, 180), (214, 208, 202)), ((212, 164), (200, 193, 186)), ((208, 184), (232, 229, 225)), ((218, 170), (220, 214, 208))], (190, 145, 235, 200))
b = specks(b, (205, 40, 312, 150)); b = pale_gap(b, (206, 66, 224, 90)); b.save(f'{out}/pair_brow.webp', quality=95, method=6, exact=True)
u = specks(load('unbutton'), (190, 0, 332, 110)); a = np.asarray(u).copy(); f = a[..., :3].astype(float)
m = (f[..., 2] > f[..., 0]-9) & (f.min(2) > 135); z = np.zeros_like(m); z[110:320, 180:260] = True
m = np.asarray(Image.fromarray(((m & z)*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1)))/255.
l = f.mean(2, keepdims=True); f = f*(1-m[..., None])+l*np.array([1.03, .995, .955])*m[..., None]
# the trousers: the first painting's orange brought to the yellow of the other two
def yellow(q): return (q[..., 0] > 110) & (q[..., 2] < q[..., 0]*.42) & (q[..., 1] > q[..., 0]*.5)
def tr(im, x1): q = np.asarray(im)[320:560, :x1].astype(float); s = yellow(q[..., :3]) & (q[..., 3] > 250); return q[..., :3][s].mean(0)
g = tr(kiss, 110)/tr(load('unbutton'), 160); print('trousers', g)
yy, xx = np.mgrid[0:f.shape[0], 0:f.shape[1]]; ref = np.asarray(load('unbutton'))[..., :3].astype(float)
hue = np.clip((ref[..., 1]/(ref[..., 0]+1)-.52)/.08, 0, 1)*(ref[..., 2] < ref[..., 0]*.5); reg = np.clip((yy-262)/14, 0, 1)*(yy < 640)*(xx < 178)
m = np.asarray(Image.fromarray((hue*reg*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.5)))/255.
f = f*(1+(g-1)*m[..., None]); a[..., :3] = np.clip(f, 0, 255); Image.fromarray(a).save(f'{out}/pair_unbutton.webp', quality=95, method=6, exact=True)
