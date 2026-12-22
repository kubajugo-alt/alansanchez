# The chapter IV still: the repaint (art/review/repaint) with Father Tomás's head at 51, as approved in log 99, taken
# from the still of that change (git f9e5e60c), lined up, tone matched, blended in through a soft ellipse.
#   python3 scripts/repaint_tomas_still.py <the still with the new head.jpg>
import sys, os, numpy as np, cv2
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
a = cv2.imread(ROOT + '/art/review/repaint/still_tr3_tomas.jpg'); a = cv2.resize(a, (1920, 1080), interpolation=cv2.INTER_AREA).astype(np.float32)
b = cv2.resize(cv2.imread(sys.argv[1]), (1920, 1080), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
g = lambda i: cv2.GaussianBlur(cv2.cvtColor(i.clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY), (0, 0), 3)
m = np.zeros((1080, 1920), np.uint8); m[380:900, 330:1080] = 255          # the body and the hands, the same in both
M = np.eye(2, 3, dtype=np.float32); cc, M = cv2.findTransformECC(g(a), g(b), M, cv2.MOTION_AFFINE, (3, 200, 1e-6), m, 5); print('match', round(cc, 3), M.round(3).tolist())
b = cv2.warpAffine(b, M, (1920, 1080), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REFLECT)
e = np.zeros((1080, 1920), np.float32); cv2.ellipse(e, (694, 306), (112, 142), 0, 0, 360, 1, -1); e = cv2.GaussianBlur(e, (0, 0), 9)[..., None]
np.save('/tmp/e.npy', e) if 0 else None
out = a * (1 - e) + b * e; cv2.imwrite(ROOT + '/art/stills/still_tr3_tomas.jpg', out.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])
