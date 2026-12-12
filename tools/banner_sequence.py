"""Render the cloth animation of the left / right banners to looping PNG sequences (same motion as bgfx 'cloth', loop-safe).
Usage: python3 tools/banner_sequence.py OUT_DIR [fps] [seconds]"""
import sys, os, numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
OUT = sys.argv[1]; FPS = int(sys.argv[2]) if len(sys.argv) > 2 else 30; DUR = float(sys.argv[3]) if len(sys.argv) > 3 else 3.6
N = round(FPS * DUR); w = 2 * np.pi / DUR
for name, ph in [('banner_left', 0.0), ('banner_right', 1.9)]:
    im = Image.open(f'bgfx_source/{name}.png').convert('RGBA'); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox())
    src = np.array(im).astype(np.float32); src[..., :3] *= src[..., 3:] / 255      # premultiply → clean edges when resampling
    H, W = src.shape[:2]; pad = int(W * .16); OW, OH = W + 2 * pad, H + int(H * .02)
    yy, xx = np.mgrid[:OH, :OW].astype(np.float32); fy = np.clip(yy / H, 0, 1); k = fy ** 1.4
    d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True)
    for i in range(N):
        t = i / FPS
        sway = np.sin(w * t + ph) * .6 + np.sin(2 * w * t + ph * 2) * .4          # integer harmonics → perfect loop
        dx = W * k * (.07 * sway + .035 * np.sin(2 * w * t - fy * 5 + ph))
        dy = -H * k * .008 * (1 - np.cos(w * t + ph)) + H * .004 * k * np.sin(3 * w * t + (xx - pad) / W * 6 + ph)
        sx, sy = xx - pad - dx, yy - dy
        out = np.stack([map_coordinates(src[..., c], [sy, sx], order=1, mode='constant', cval=0) for c in range(4)], -1)
        a = out[..., 3:]; out[..., :3] = np.where(a > 0, out[..., :3] * 255 / np.maximum(a, 1e-3), 0)
        Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(f'{d}/{name}_{i:03d}.png', optimize=True)
    print(name, N, 'frames', (OW, OH))
