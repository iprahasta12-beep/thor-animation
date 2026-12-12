"""Sparkling sky lightning (feature): 600 frames 1024x576 @120 fps, seamless 5 s loop
-> every 5th frame, crop x 20-1012, scale .3, alpha boosted -> 120 cells 298x173 @24 fps (preview/bgfx_tex/cfx_sky.webp).
Arc web hangs from the top edge: sprite anchor = top centre."""
import numpy as np
from PIL import Image
S, O, X0, X1, K = 'bgfx_source/charfx/sparkle600', 'preview/bgfx_tex', 20, 1012, .3
fw, fh = round((X1 - X0) * K), round(576 * K); out = Image.new('RGBA', (fw * 12, fh * 10))
for k, i in enumerate(range(1, 601, 5)):
    im = Image.open(f'{S}/sparkling_lightning_{i:04d}.png').convert('RGBA').crop((X0, 0, X1, 576)).resize((fw, fh), Image.LANCZOS)
    a = np.asarray(im).astype(float); al = a[..., 3] / 255
    a[..., 3] = 255 * np.clip((al * 3.4) ** .75, 0, 1); a[..., :3] = np.clip(a[..., :3] * 1.15 + 12, 0, 255)
    out.paste(Image.fromarray(a.astype('uint8')), (k % 12 * fw, k // 12 * fh))
out.save(f'{O}/cfx_sky.webp', quality=86, method=6); print('cell', fw, fh)
