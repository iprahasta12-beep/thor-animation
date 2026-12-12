"""Lightning sheets (4×3 frames, transparent) → clean additive sheets in two colours (red = Ragnarok, blue = Thunderstrike /
Stormbreaker). Drops faint haze (alpha < 6 %), white-hot core kept, frame edges feathered so no box ever shows."""
import numpy as np, os
from PIL import Image, ImageFilter
SRC, OUT = 'bgfx_source/lightning', 'preview/bgfx_tex'
COL = {'red': (255, 60, 50), 'blue': (70, 150, 255)}
for i in (1, 2, 3):
    a = np.array(Image.open(f'{SRC}/bolt_{i}.png').convert('RGBA')).astype(float); H, W = a.shape[:2]; cw, ch = W // 4, H // 3
    al = a[..., 3] / 255; core = np.clip((a[..., :3].min(2) / 255 - 0.55) / 0.4, 0, 1) * al        # white core
    m = np.clip((al - 0.06) / 0.94, 0, 1) ** (0.55 if i == 3 else 0.8)
    gl = np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7))) / 255.0   # soft halo
    m = np.clip(np.maximum(m * 1.25, gl * 1.6), 0, 1)
    yy, xx = np.mgrid[:H, :W]; d = np.minimum.reduce([xx % cw, cw - 1 - xx % cw, yy % ch, ch - 1 - yy % ch]) / 18.0
    e = np.clip(d, 0, 1); m *= e * e * (3 - 2 * e)
    for name, c in COL.items():
        rgb = np.array(c, float)[None, None] * (1 - core[..., None]) + 255 * core[..., None]
        out = np.dstack([rgb, m * 255]).clip(0, 255).astype(np.uint8)
        Image.fromarray(out).save(f'{OUT}/bolt{i}_{name}.webp', quality=90, method=6)
print('bolts ok')
