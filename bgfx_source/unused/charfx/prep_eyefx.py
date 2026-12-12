"""Eye lightning arc (feature mode): 180 frames 1024x576 @120 fps -> every 3rd frame, cropped to the arc, 60 cells @40 fps.
Arc grows from the eye spark (source px 665,292) to the left. Anchor = spark."""
import numpy as np
from PIL import Image
S, O = 'bgfx_source/charfx/eyes180', 'preview/bgfx_tex'
X0, X1, Y0, Y1, K = 260, 840, 0, 576, .4
fw, fh = round((X1 - X0) * K), round((Y1 - Y0) * K)
out = Image.new('RGBA', (fw * 10, fh * 6))
for k, i in enumerate(range(1, 181, 3)):
    im = Image.open(f'{S}/eyes_lightning_{i:04d}.png').convert('RGBA').crop((X0, Y0, X1, Y1)).resize((fw, fh), Image.LANCZOS)
    a = np.asarray(im).astype(float); a[..., 3] = np.clip(a[..., 3] * 1.25, 0, 255)
    out.paste(Image.fromarray(a.astype('uint8')), (k % 10 * fw, k // 10 * fh))
out.save(f'{O}/cfx_eyes.webp', quality=88, method=6)
print('cell', fw, fh, 'anchor', round((665 - X0) / (X1 - X0), 3), round((292 - Y0) / (Y1 - Y0), 3))
