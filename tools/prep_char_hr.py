"""Asgardian-2 HIGH-RES PNG sequences (1000 px, 60 fps) -> preview/bgfx_tex/ah_<anim>_<sheet>.webp + preview/char2_meta.js.
- every STEP-th frame (60 -> 30 fps), each anim scaled to the idle character size (SCALE) x G, feet aligned (FOOT per anim, from frame 1)
- seamless loop: if last->first jump > 1.6 x the average step, the last K frames are cross-faded (premultiplied) into the first K, which are then dropped
- 9 frames per sheet (3x3), WebP q90. Usage: python3 tools/prep_char_hr.py <folder with the 5 *_png_sequence dirs>"""
import glob, json, os, sys, cv2, numpy as np
SRC = sys.argv[1] if len(sys.argv) > 1 else 'char_source_hr'; OUT = 'preview/bgfx_tex'
G, STEP, K, COLS, PER = .72, 2, 10, 3, 9
#          key       folder                                  scale vs idle   feet (x, y) in the source frame
A = {'idle':   ('asgardian-2_ah-idle_png_sequence',   1.0,         (433, 899)),
     'charge': ('asgardian-2_ah-charge_png_sequence', 1.0,         (433, 899)),
     'miss':   ('asgardian-2_ah-miss_png_sequence',   1.0,         (433, 899)),
     'win':    ('asgardian-2_ah-win_png_sequence',    798 / 1045,  (412, 1412)),   # rendered bigger (1000x1778 frame)
     'attack': ('asgardian-2_custom_png_sequence',    1.0,         (433, 899))}    # attack (v86: 'attck' ground slam, 120 frames, same size as idle)
def prem(a): a = a.astype(np.float32); a[..., :3] *= a[..., 3:] / 255; return a
def unprem(p): a = p.copy(); al = np.maximum(a[..., 3:] / 255, 1e-4); a[..., :3] = np.clip(a[..., :3] / al, 0, 255); a[..., :3] *= (p[..., 3:] > .5); return np.clip(a, 0, 255).astype(np.uint8)
for f in glob.glob(f'{OUT}/ah_*.webp') + glob.glob(f'{OUT}/ag_*.webp'): os.remove(f)
meta = {'cols': COLS, 'per': PER, 'standH': round(798 * G), 'anims': {}}
for k, (d, sc, (fx, fy)) in A.items():
    files = sorted(glob.glob(f'{SRC}/{d}/*.png'))[::STEP]; s = sc * G
    F = [prem(cv2.resize(cv2.imread(p, cv2.IMREAD_UNCHANGED), None, fx=s, fy=s, interpolation=cv2.INTER_AREA)) for p in files]
    n = len(F); step = np.mean([np.abs(F[i][..., 3] - F[i + 1][..., 3]).mean() + np.abs(F[i][..., :3] - F[i + 1][..., :3]).mean() for i in range(0, n - 1, 3)])
    jump = np.abs(F[-1][..., 3] - F[0][..., 3]).mean() + np.abs(F[-1][..., :3] - F[0][..., :3]).mean(); xf = jump > 1.6 * step
    if xf: F = F[K:n - K] + [F[n - K + j] * (1 - (j + 1) / (K + 1)) + F[j] * ((j + 1) / (K + 1)) for j in range(K)]
    al = np.max([f[..., 3] for f in F], 0); ys, xs = np.nonzero(al > 6)
    x0, y0, x1, y1 = max(0, xs.min() - 2), max(0, ys.min() - 2), min(al.shape[1], xs.max() + 3), min(al.shape[0], ys.max() + 3); fw, fh = x1 - x0, y1 - y0
    sheets = (len(F) + PER - 1) // PER
    for si in range(sheets):
        part = F[si * PER:(si + 1) * PER]; rows = (len(part) + COLS - 1) // COLS; sh = np.zeros((fh * rows, fw * COLS, 4), np.uint8)
        for i, p in enumerate(part): sh[i // COLS * fh:(i // COLS + 1) * fh, i % COLS * fw:(i % COLS + 1) * fw] = unprem(p[y0:y1, x0:x1])
        bgra = sh  # cv2 reads BGRA; keep channel order for imwrite
        cv2.imwrite(f'{OUT}/ah_{k}_{si}.webp', bgra, [cv2.IMWRITE_WEBP_QUALITY, 88])
    meta['anims'][k] = {'n': len(F), 'sheets': sheets, 'fps': 60 / STEP, 'fw': int(fw), 'fh': int(fh), 'ax': float((fx * s - x0) / fw), 'ay': float((fy * s - y0) / fh), 'loopFrom': 0}
    print(k, len(F), 'frames', (fw, fh), 'sheets', sheets, 'loop x-fade' if xf else 'loop clean', 'jump/step', round(jump / step, 2))
import base64, io
from PIL import Image
yy, xx = np.mgrid[0:96, 0:512]; dd = np.sqrt(((xx - 256) / 256) ** 2 + ((yy - 48) / 48) ** 2); sh = np.zeros((96, 512, 4), np.uint8); sh[..., 3] = (np.clip(1 - dd, 0, 1) ** 1.2 * .95 * 255).astype(np.uint8)
bb = io.BytesIO(); Image.fromarray(sh).save(bb, 'PNG'); meta['shadow'] = 'data:image/png;base64,' + base64.b64encode(bb.getvalue()).decode()   # soft ground shadow
open('preview/char2_meta.js', 'w').write('window.CHAR2 = ' + json.dumps(meta) + ';\n')
