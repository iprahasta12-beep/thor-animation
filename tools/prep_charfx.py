"""Feature strike beside Thor: bgfx_source/charfx/lightning240/ (240 transparent PNGs, 1024x576, 120 fps, 2 s, blue-white bolt)
-> preview/bgfx_tex/cfx_strike.webp: every 4th frame (60 frames → 30 fps, 2 s), crop x 330-596 (bolt area, full height),
half size → 133x288 cells, 10 x 6 grid. Alpha boosted (source glow is faint), edges feathered."""
import numpy as np
from PIL import Image
S, O, X0, X1 = 'bgfx_source/charfx/lightning240', 'preview/bgfx_tex', 330, 596
fw, fh = (X1 - X0) // 2, 288; out = Image.new('RGBA', (fw * 10, fh * 6))
for k, i in enumerate(range(1, 241, 4)):
    im = Image.open(f'{S}/lightning_{i:04d}.png').convert('RGBA').crop((X0, 0, X1, 576)).resize((fw, fh), Image.LANCZOS)
    out.paste(im, ((k % 10) * fw, (k // 10) * fh))
o = np.array(out).astype(float); al = o[..., 3] / 255
yy, xx = np.mgrid[:o.shape[0], :o.shape[1]]; ex = xx % fw; e = np.clip(np.minimum(ex, fw - 1 - ex) / 5, 0, 1)
o[..., 3] = 255 * np.clip((al * 2.6) ** .8, 0, 1) * e
Image.fromarray(o.astype(np.uint8)).save(f'{O}/cfx_strike.webp', quality=90, method=6); print('cell', fw, fh)
