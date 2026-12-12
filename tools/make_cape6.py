"""v80 cape: newart/cape6/cape_src.png (1008x1560) fitted bbox-to-bbox onto the v56 cape frame (877x1357) -> in/images/02_cape.png."""
from PIL import Image
import numpy as np
S = (1347 - 15) / (1558 - 12); DX, DY = 5 - 6 * S, 15 - 12 * S
im = Image.open('newart/cape6/cape_src.png').convert('RGBA'); im = im.resize((round(im.width * S), round(im.height * S)), Image.LANCZOS)
c = Image.new('RGBA', (877, 1357)); c.paste(im, (round(DX), round(DY)), im); c.save('in/images/02_cape.png')
a = np.asarray(c)[..., 3] > 128; b = np.asarray(Image.open('newart/cape2/02_cape_v59.png'))[..., 3] > 128
print('scale', round(S, 4), 'IoU vs v56 cape', round((a & b).sum() / (a | b).sum(), 3))
