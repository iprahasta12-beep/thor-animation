"""Soft contact shadow under the character: slot 'shadow' (first = behind everything) on a bone under root.
Image is generated (black, gaussian ellipse). Edit SIZE / CENTER / ALPHA to tune."""
import json, sys, numpy as np
from PIL import Image
PATH, IMG = sys.argv[1], sys.argv[2]
SIZE = (780, 140)        # px (skeleton units)
CENTER = (58, 2)         # world x, y (y up) under the boots, root = feet point
ALPHA = 1.0              # peak darkness
w, h = SIZE; yy, xx = np.mgrid[:h, :w]
r = ((xx - w / 2 + .5) / (w / 2)) ** 2 + ((yy - h / 2 + .5) / (h / 2)) ** 2
a = np.clip(1 - r, 0, 1) ** 0.75                                                    # dark core, soft rim, 0 at the edge
im = np.zeros((h, w, 4), np.uint8); im[..., 3] = (a * ALPHA * 255).round().astype(np.uint8)
Image.fromarray(im).save(f'{IMG}/shadow.png')
d = json.load(open(PATH))
d['bones'] = [b for b in d['bones'] if b['name'] != 'shadow']
d['slots'] = [s for s in d['slots'] if s['name'] != 'shadow']
root = next(b for b in d['bones'] if b['name'] == 'root'); rr = np.radians(root.get('rotation', 0))
lx = CENTER[0] * np.cos(-rr) - CENTER[1] * np.sin(-rr); ly = CENTER[0] * np.sin(-rr) + CENTER[1] * np.cos(-rr)
d['bones'].append({'name': 'shadow', 'parent': 'root', 'x': round(lx, 2), 'y': round(ly, 2), 'rotation': -root.get('rotation', 0)})
d['slots'].insert(0, {'name': 'shadow', 'bone': 'shadow', 'attachment': 'shadow'})
d['skins'][0]['attachments']['shadow'] = {'shadow': {'width': w, 'height': h}}
json.dump(d, open(PATH, 'w'), indent=1)
print('shadow', SIZE, CENTER, ALPHA)
