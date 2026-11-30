"""Clean FX sprite sheets for additive use: remove the hazy alpha 'box' around every frame.
Per frame: brightness = alpha × luminance; subtract the frame's haze level (percentile), re-normalise, and fade
to 0 at the frame edges, so nothing square shows when the frame is added over the sky.
Usage: python3 clean_sheets.py SRC_PNG OUT_WEBP COLS ROWS [PCT]"""
import sys, numpy as np
from PIL import Image
src, out, cols, rows = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); pct = float(sys.argv[5]) if len(sys.argv) > 5 else 55
im = np.array(Image.open(src).convert('RGBA')).astype(float) / 255; H, W = im.shape[:2]; fh, fw = H // rows, W // cols
res = np.zeros_like(im)
for r in range(rows):
    for c in range(cols):
        f = im[r*fh:(r+1)*fh, c*fw:(c+1)*fw]; a = f[..., 3]; lum = f[..., :3] @ [.3, .59, .11]
        b = a * (0.35 + 0.65 * lum); fl = np.percentile(b, pct)
        a2 = np.clip((b - fl) / max(1e-3, b.max() - fl), 0, 1) ** 1.1
        yy = np.minimum(np.arange(fh), np.arange(fh)[::-1]) / (fh * .12); xx = np.minimum(np.arange(fw), np.arange(fw)[::-1]) / (fw * .12)
        win = np.clip(yy, 0, 1)[:, None] * np.clip(xx, 0, 1)[None, :]; win = win * win * (3 - 2 * win)
        g = res[r*fh:(r+1)*fh, c*fw:(c+1)*fw]; g[..., :3] = f[..., :3]; g[..., 3] = a2 * win
Image.fromarray((res * 255).round().astype(np.uint8)).save(out, quality=88, method=6); print(out)
