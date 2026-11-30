"""Win banner parts -> preview/win_assets.js.
win_source/: the parts zip (transparent PNGs) + three white-background uploads:
  _flag_white.png (red hanging flag), _rod_white.png (gold rod), _fx_sheet.png (5 rows x 8 frames: glow, star12, sparkle, streak, burst).
White backgrounds are removed here; FX frames get alpha from their gold-on-white tint, hot white cores stay opaque."""
import os, io, json, base64, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
SRC, OUT = 'win_source', 'preview/win_assets.js'
def b64(im, q=90):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def cut_white(im, thr=236):          # opaque art on white: flood the border-connected white away, soften the edge
    a = np.array(im.convert('RGB')).astype(float); wh = a.min(2) > thr
    lab, _ = ndimage.label(wh); border = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    bg = np.isin(lab, list(border)); m = (~bg).astype(np.uint8) * 255
    m = np.array(Image.fromarray(m).filter(ImageFilter.GaussianBlur(1.2)))
    out = Image.fromarray(np.dstack([a.astype(np.uint8), m])); return out.crop(out.getbbox())
def fx_alpha(im):                    # glow on white -> light for additive blending: gold where the sheet is tinted, white-hot core inside
    a = np.array(im.convert('RGB')).astype(float); H, W = a.shape[:2]
    I = np.clip((255 - a[..., 2]) / 190, 0, 1)                              # gold coverage (blue deficit)
    filled = ndimage.binary_fill_holes(ndimage.binary_closing(I > .3, iterations=4)); core = filled & (I < .5) & (a.min(2) > 200)
    core = ndimage.binary_dilation(core, iterations=2) & filled
    wcore = ndimage.gaussian_filter(core.astype(float), 1.6)
    I = np.maximum(I, wcore); I = ndimage.gaussian_filter(I, .8)
    yy, xx = np.mgrid[:H, :W]; e = np.minimum.reduce([xx, W - 1 - xx, yy, H - 1 - yy]) / 14.0; e = np.clip(e, 0, 1)
    al = np.clip((I - .04) / .96, 0, 1) ** 1.25 * e * e * (3 - 2 * e)
    gold = np.array([255, 196, 92], float); c = gold * (1 - wcore[..., None]) + 255 * wcore[..., None]
    return Image.fromarray(np.dstack([c, al * 255]).clip(0, 255).astype(np.uint8))
A = {}
for f in sorted(os.listdir(SRC)):
    if f.endswith('.png') and not f.startswith('_'):          # trimmed to the art (2 px margin) so sizes in the banner specs are art sizes
        im = Image.open(os.path.join(SRC, f)).convert('RGBA'); x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
        A[f[:-4]] = b64(im.crop((max(0, x0 - 2), max(0, y0 - 2), min(im.width, x1 + 2), min(im.height, y1 + 2))))
A['flag'] = b64(cut_white(Image.open(f'{SRC}/_flag_white.png')).resize((300, 450), Image.LANCZOS))
rod = cut_white(Image.open(f'{SRC}/_rod_white.png')); A['rod'] = b64(rod.resize((1000, round(1000 * rod.height / rod.width)), Image.LANCZOS))
sh = Image.open(f'{SRC}/_fx_sheet.png'); cw, ch = sh.width / 8, sh.height / 5
for r, k in enumerate(['fx_glow', 'fx_star12', 'fx_sparkle', 'fx_streak', 'fx_burst']):
    cell = sh.crop((round(4 * cw), round(r * ch), round(5 * cw), round((r + 1) * ch)))
    fr = fx_alpha(cell); bb = fr.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
    fr = fr.crop(bb); s = 256 / max(fr.size); fr = fr.resize((max(1, round(fr.width * s)), max(1, round(fr.height * s))), Image.LANCZOS)
    A[k] = b64(fr, 92); fr.save(f'/tmp/{k}.png')
open(OUT, 'w').write('window.WIN_ASSETS = ' + json.dumps(A) + ';\n'); print(OUT, round(os.path.getsize(OUT) / 1024), 'KB', sorted(A))
