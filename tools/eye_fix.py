"""Lower the painted irises a little so the gaze reads straight ahead (not up). In: head png, out: png."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
src, dst = sys.argv[1:3]
im = np.array(Image.open(src).convert('RGBA')).astype(float); out = im.copy()
EYES = [(96, 54, 130, 70, 2), (160, 54, 186, 70, 2)]      # x0, y0, x1, y1 box per eye (head image px), shift down px
for x0, y0, x1, y1, dy in EYES:
    sub = im[y0:y1, x0:x1]; R, G, B = sub[..., 0], sub[..., 1], sub[..., 2]
    iris = nd.binary_closing((B > R + 15) | ((R + G + B) < 150), iterations=1)
    eye = nd.binary_closing(iris | ((R > 170) & (G > 170) & (B > 170)) | (B > R), iterations=2)
    sh = np.zeros_like(sub); m2 = np.zeros_like(iris); sh[dy:] = sub[:-dy]; m2[dy:] = iris[:-dy]; m2 &= eye
    res = sub.copy(); vac = iris & ~m2
    for yy, xx in zip(*np.where(vac)):                    # vacated top of iris -> upper-lid colour from just above, darker
        k = yy
        while k > 0 and (vac[k, xx] or iris[k, xx]): k -= 1
        res[yy, xx, :3] = sub[k, xx, :3] * 0.72
    res[m2] = sh[m2]
    res[..., :3] = np.where(vac[..., None], nd.uniform_filter(res[..., :3], size=(2, 2, 1)), res[..., :3])
    out[y0:y1, x0:x1] = res
Image.fromarray(out.clip(0, 255).astype('uint8')).save(dst)
