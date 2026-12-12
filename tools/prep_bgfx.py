"""Cut BG FX sheets into textures + masks for preview/bgfx.js.
Usage: python3 prep_bgfx.py SRC_DIR OUT_DIR
SRC_DIR holds: fog.png (3 fog strips), rays.png (4 rays), bg.png.
Sheets are transparent PNGs; pieces are found as separate alpha blobs, sorted top->bottom, left->right."""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
SRC, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)

def pieces(name, min_px=3000):
    im = Image.open(os.path.join(SRC, name)).convert('RGBA'); a = np.array(im)[..., 3]
    lab, n = nd.label(nd.binary_closing(a > 25, iterations=8))
    out = []
    for i, s in enumerate(nd.find_objects(lab)):
        if (lab[s] == i + 1).sum() < min_px: continue
        pad = 12; x0, y0 = max(0, s[1].start - pad), max(0, s[0].start - pad)
        x1, y1 = min(im.width, s[1].stop + pad), min(im.height, s[0].stop + pad)
        out.append(((y0 // 150, x0), im.crop((x0, y0, x1, y1))))
    return [p for _, p in sorted(out, key=lambda t: t[0])]

def save(im, name, k=1.0):
    if k != 1: im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.png'), optimize=True); print(name, im.size)

def seamless(im, axis_x=True, axis_y=True, inset=0.18):
    """Crop the dense middle and cross-fade it with itself shifted by half, so it tiles."""
    w, h = im.size; im = im.crop((int(w * inset), int(h * inset), int(w * (1 - inset)), int(h * (1 - inset))))
    a = np.array(im).astype(np.float32); H, W = a.shape[:2]
    if axis_x:
        r = np.roll(a, W // 2, axis=1); t = np.abs(np.linspace(-1, 1, W))[None, :, None]; a = a * (1 - t) + r * t
    if axis_y:
        r = np.roll(a, H // 2, axis=0); t = np.abs(np.linspace(-1, 1, H))[:, None, None]; a = a * (1 - t) + r * t
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

fog = pieces('fog.png');   [save(p, f'fog_{i + 1}', 1.0) for i, p in enumerate(fog)]
rays = pieces('rays.png'); [save(p, f'ray_{i + 1}', 0.5) for i, p in enumerate(rays)]

# ---- feature-mode BG sets (bgfx_source/modes: sky_X, tree_X, platform_X, sprite_X sheets, leave_sb) ----
MD = os.path.join(SRC, 'modes')
if os.path.isdir(MD):
    for f in sorted(os.listdir(MD)):
        if not f.endswith('.png'): continue
        n = f[:-4]; im = Image.open(os.path.join(MD, f)).convert('RGBA')
        if n.startswith('leave'): im = im.crop(im.getbbox()); im = im.resize((220, round(220 * im.height / im.width)), Image.LANCZOS)
        elif not n.startswith('sprite'): im = im.resize((1672, 941), Image.LANCZOS)
        q = 82 if n.startswith('sky') else 88
        im.save(os.path.join(OUT, n + '.webp'), quality=q, method=6); print(n, im.size)
