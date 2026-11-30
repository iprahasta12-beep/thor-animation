"""Clean FX sprite sheets for additive use: remove the faint haze / box per frame, feather each cell's edges.
alpha = clamp((lum·a − cell background) / (cell peak − background))^0.8 × edge feather."""
import sys, numpy as np
from PIL import Image
def clean(src, dst, cols, rows, feather=0.14, gamma=0.8, floor=0.0):
    a = np.array(Image.open(src).convert('RGBA')).astype(float); H, W = a.shape[:2]; cw, ch = W // cols, H // rows
    out = a.copy()
    for r in range(rows):
        for c in range(cols):
            y0, x0 = r * ch, c * cw; cell = a[y0:y0 + ch, x0:x0 + cw]
            v = (cell[..., :3].max(2) / 255) * (cell[..., 3] / 255)
            b = np.concatenate([v[:6].ravel(), v[-6:].ravel(), v[:, :6].ravel(), v[:, -6:].ravel()])
            bg = max(floor, np.percentile(b, 90) * 1.15 + 0.02); pk = max(bg + 0.05, np.percentile(v, 99.7))
            m = np.clip((v - bg) / (pk - bg), 0, 1) ** gamma
            yy, xx = np.mgrid[:ch, :cw]; d = np.minimum.reduce([xx, cw - 1 - xx, yy, ch - 1 - yy]) / (min(cw, ch) * feather)
            e = np.clip(d, 0, 1); e = e * e * (3 - 2 * e)
            o = out[y0:y0 + ch, x0:x0 + cw]; o[..., 3] = 255 * m * e
            o[..., :3] = np.clip(cell[..., :3] * 1.1, 0, 255)
    Image.fromarray(out.astype(np.uint8)).save(dst, quality=88, method=6) if dst.endswith('.webp') else Image.fromarray(out.astype(np.uint8)).save(dst)
if __name__ == '__main__':
    S, O = 'bgfx_source/modes/', 'preview/bgfx_tex/'
    # lightning now comes from tools/prep_bolts.py
    # clean(S + 'sprite_bw.png', O + 'sprite_bw.webp', 6, 5, gamma=1.4, floor=0.42)   # keep the bolt, drop the glow cloud
    # clean(S + 'sprite_rag.png', O + 'sprite_rag.webp', 6, 5, gamma=1.4, floor=0.42)
    clean(S + 'sprite_gh.png', O + 'sprite_gh.webp', 6, 6, feather=0.2, gamma=1.0)
    for i in range(1, 5): clean(f'/tmp/ray_{i}.png' if __import__('os').path.exists(f'/tmp/ray_{i}.png') else O + f'ray_{i}.png', O + f'ray_{i}.png', 1, 1, feather=0.22, gamma=1.0)
    print('clean ok')
