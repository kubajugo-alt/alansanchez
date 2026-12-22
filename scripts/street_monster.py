#!/usr/bin/env python3
# The sea-monster azulejo on the Alfama street (the "Sea-monster tile" hotspot, ch1.js; ines_monster, alan_look_monster:
# "It's holding a bell"). The street painting (art/bg/street*.jpg, unchanged) has only patterned tiles there, so the
# panel is an overlay layer: a Canva painting (art/review/fixes/sea_monster_panel.jpg) with its bronze bell turned
# cobalt like the rest of the glaze, its white and blue mapped onto the facade's own tile white and blue at that spot
# (day and night separately), softened to the painting's brushwork.
#   python3 scripts/street_monster.py  -> art/layers/street_monster.webp, street_monster_night.webp (240x180, at 300,230)
import os
import cv2, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PANEL = os.path.join(ROOT, 'art/review/fixes/sea_monster_panel.jpg')
X, Y, W, H = 300, 230, 120, 90                       # the hotspot, in scene px; the layer is drawn there at 2x
K = 2


def anchors(img):
    # the glaze white (the brightest fifth) and the tile ink blue (blue-dominant, darker half) of a patch
    f = img.reshape(-1, 3).astype(np.float32); lum = f.mean(1)
    white = f[lum >= np.percentile(lum, 80)].mean(0)
    blueish = f[(f[:, 0] > f[:, 2] + 12) & (lum < np.percentile(lum, 50))]
    blue = blueish.mean(0) if len(blueish) > 50 else f[lum <= np.percentile(lum, 20)].mean(0)
    return white, blue


def main():
    p = cv2.imread(PANEL)
    p = cv2.resize(p, (W * K, H * K), interpolation=cv2.INTER_AREA)
    # the bell in cobalt: its warm pixels take the panel's own blue scale by their darkness
    pw, pb = anchors(p)
    lum = p.mean(2, keepdims=True).astype(np.float32)
    t = np.clip((pw.mean() - lum) / max(1, pw.mean() - pb.mean()), 0, 1.2)
    as_blue = pw * (1 - t) + pb * t
    hsv = cv2.cvtColor(p, cv2.COLOR_BGR2HSV)
    bh, bw = p.shape[:2]
    bell = np.zeros((bh, bw), bool); bell[int(bh * 0.36):int(bh * 0.76), int(bw * 0.6):int(bw * 0.8)] = True
    # the bronze (and its verdigris) is whatever in that box is not glaze blue or glaze white
    warm = bell & (p[..., 0].astype(int) < p[..., 2].astype(int) + 25) & (hsv[..., 1] > 25)
    warm = cv2.dilate(warm.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    p = np.where(warm[..., None], as_blue, p).astype(np.float32)
    for bg, out in (('street', 'street_monster'), ('street_night', 'street_monster_night')):
        wall = cv2.imread(os.path.join(ROOT, f'art/bg2x/{bg}.jpg'))
        region = wall[Y * K:(Y + H) * K, X * K:(X + W) * K]
        tw, tb = anchors(region)
        # two-point map per channel: the panel's white onto the wall's white, its blue onto the wall's blue
        q = tw + (p - pw) * (tw - tb) / np.where(np.abs(pw - pb) < 1, 1, pw - pb)
        # the wall's light across the spot (fog, shade), as its low frequencies, carried onto the panel
        shade = cv2.GaussianBlur(region.astype(np.float32).mean(2), (0, 0), 25); shade /= shade.mean()
        q = np.clip(q * shade[..., None], 0, 255)
        q = cv2.GaussianBlur(q, (0, 0), 0.45)           # as crisp as the repainted tiles round it (log 107)
        q = q * 0.88 + region.astype(np.float32) * 0.12  # a little of the wall's own grime and brushwork through the glaze
        a = np.full(q.shape[:2], 255, np.uint8); a[:1, :] = a[-1:, :] = 180; a[:, :1] = a[:, -1:] = 180
        cv2.imwrite(os.path.join(ROOT, f'art/layers/{out}.webp'), np.dstack([q.astype(np.uint8), a]), [cv2.IMWRITE_WEBP_QUALITY, 92])
        print(out, 'white', tw.round(), 'blue', tb.round())


if __name__ == '__main__':
    main()
