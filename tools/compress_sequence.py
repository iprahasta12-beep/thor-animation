"""Shrink banner PNG sequences to ≤ LIMIT bytes per frame: one scale per banner (all frames same size), 256-colour palette PNG with alpha (libimagequant)."""
import sys, os, glob, io, imagequant
from PIL import Image
SRC, OUT, LIMIT = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 200_000
def enc(im, s):
    if s < 1: im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    q = imagequant.quantize_pil_image(im, dithering_level=0.5, max_colors=256, min_quality=0, max_quality=98)
    b = io.BytesIO(); q.save(b, 'PNG', optimize=True); return b.getvalue(), im.size
for d in sorted(glob.glob(os.path.join(SRC, '*'))):
    fs = sorted(glob.glob(d + '/*.png')); ims = [Image.open(f).convert('RGBA') for f in fs]; s = 1.0
    while True:
        out = [enc(im, s) for im in ims]; mx = max(len(o[0]) for o in out)
        if mx <= LIMIT * .98: break
        s = round(s * (LIMIT * .96 / mx) ** .5, 3)
    od = os.path.join(OUT, os.path.basename(d)); os.makedirs(od, exist_ok=True)
    for f, (b, sz) in zip(fs, out): open(os.path.join(od, os.path.basename(f)), 'wb').write(b)
    print(os.path.basename(d), 'scale', s, 'size', out[0][1], 'max', mx // 1024, 'KB', 'total', sum(len(o[0]) for o in out) // 1024 // 1024, 'MB')
