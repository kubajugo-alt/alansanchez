# The icon of the second sheet (sino_sheet): Duarte's sheet (lyrics_sheet) with a bell in the waves for the note, bluer, leaning the other way.
import cv2, numpy as np
from PIL import Image, ImageDraw
K = 8
a = np.array(Image.open('art/icons/lyrics_sheet.webp').convert('RGBA')); rgb, al = a[..., :3], a[..., 3]
m = np.zeros(al.shape, np.uint8); m[116:152, 134:160] = 255
hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(int); red = ((hsv[..., 0] < 8) | (hsv[..., 0] > 172)) & (hsv[..., 1] > 75) & (hsv[..., 2] > 150)
m[cv2.dilate(red.astype(np.uint8), np.ones((3, 3))) > 0] = 255
rgb = cv2.inpaint(rgb, m, 4, cv2.INPAINT_TELEA).astype(np.float32) * [0.90, 0.97, 1.08]
im = Image.fromarray(np.dstack([rgb.clip(0, 255), al]).astype(np.uint8), 'RGBA').resize((192 * K, 192 * K), Image.LANCZOS)
ink = Image.new('RGBA', (56 * K, 56 * K)); d = ImageDraw.Draw(ink); c = (38, 62, 118, 235); w = int(2.6 * K)
p = lambda pts: [(x * K, y * K) for x, y in pts]
bell = [(15, 34), (18, 29), (19, 18), (22, 11), (28, 8), (34, 11), (37, 18), (38, 29), (41, 34)]
d.polygon(p(bell), fill=(38, 62, 118, 90)); d.line(p(bell + [bell[0]]), fill=c, width=w, joint='curve'); d.ellipse(p([(25.5, 3), (30.5, 8)]), outline=c, width=w - 6); d.ellipse(p([(25.5, 34), (30.5, 39)]), fill=c)
for y in (43, 49): d.line(p([(x, y + 1.7 * np.sin((x - 8) / 40 * 2 * np.pi * 2.5)) for x in np.linspace(8, 48, 60)]), fill=c, width=w - 4, joint='curve')
ink = ink.rotate(14, Image.BICUBIC); im.alpha_composite(ink, (116 * K, 104 * K))
im = im.rotate(-27, Image.BICUBIC, expand=True); im = im.crop(im.getbbox()); s = 184 / max(im.size) * 1
im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS); o = Image.new('RGBA', (192, 192)); o.paste(im, ((192 - im.width) // 2, (192 - im.height) // 2))
o.save('art/icons/sino_sheet.webp', quality=92, method=6)
