"""Ground energy (feature): 600 frames 1024x576 @120 fps, seamless 5 s loop
-> every 5th frame, crop y 80-576 (content sits on the bottom edge), scale .3, alpha boosted
-> 120 cells 307x149 @24 fps in preview/bgfx_tex/cfx_ground.webp. Anchor = bottom centre (feet)."""
import sys, numpy as np
from PIL import Image
S = sys.argv[1] if len(sys.argv) > 1 else 'bgfx_source/charfx/energy600'
O, Y0, K = 'preview/bgfx_tex', 80, .3
fw, fh = round(1024 * K), round((576 - Y0) * K); out = Image.new('RGBA', (fw * 12, fh * 10))
for k, i in enumerate(range(1, 601, 5)):
    im = Image.open(f'{S}/white_blue_energy_{i:04d}.png').convert('RGBA').crop((0, Y0, 1024, 576)).resize((fw, fh), Image.LANCZOS)
    a = np.asarray(im).astype(float); al = a[..., 3] / 255
    a[..., 3] = 255 * np.clip((al * 2.4) ** .8, 0, 1)
    out.paste(Image.fromarray(a.astype('uint8')), (k % 12 * fw, k // 12 * fh))
out.save(f'{O}/cfx_ground.webp', quality=86, method=6); print('cell', fw, fh)
