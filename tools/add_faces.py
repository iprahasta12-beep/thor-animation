"""Extra head faces (same framing as 13_head): shout, white eyes, shout + white eyes -> out/images + linkedmesh attachments.
Alpha = 13_head alpha (keeps its feathered neck). Shout keeps the current (eye-fixed) eyes; white eyes pasted from the white face."""
import json, sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
J = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/out/thor.json'; IMG = '/home/claude/out/images'
base = Image.open(f'{IMG}/13_head.png').convert('RGBA'); W, H = base.size; B = np.array(base).astype(float)
ld = lambda f: np.array(Image.open(f'/home/claude/newart/{f}').convert('RGBA').resize((W, H), Image.LANCZOS)).astype(float)
S, Wt = ld('head_shout_src.png'), ld('head_white_src.png')
d = np.abs(Wt[..., :3] - S[..., :3]).sum(2); yy = np.mgrid[:H, :W][0]
eye = (d > 90) & (yy < H * .36); eye = ndimage.binary_dilation(ndimage.binary_opening(eye, iterations=1), iterations=3)
em = ndimage.gaussian_filter(eye.astype(float), 1.5)[..., None]            # eye region (white eyes)
nk = np.clip((yy - H * .68) / (H * .1), 0, 1)                               # neck: use the base feather
def mk(rgb, al, name):
    a2 = al * (1 - nk) + np.minimum(al, B[..., 3]) * nk
    out = np.dstack([rgb, a2]).clip(0, 255).astype(np.uint8); Image.fromarray(out).save(f'{IMG}/{name}.png')
shout = S[..., :3] * (1 - em) + B[..., :3] * em                            # shout face, current (eye-fixed) eyes
mk(shout, S[..., 3], '13_head_shout'); mk(B[..., :3] * (1 - em) + Wt[..., :3] * em, B[..., 3], '13_head_white')
mk(S[..., :3] * (1 - em) + Wt[..., :3] * em, S[..., 3], '13_head_shout_white')
j = json.load(open(J)); skin = j['skins'][0]['attachments']; h = skin['head']['13_head']
for n in ['13_head_shout', '13_head_white', '13_head_shout_white']:
    skin['head'][n] = {'type': 'linkedmesh', 'source': '13_head', 'width': h['width'], 'height': h['height'], 'timelines': True}
json.dump(j, open(J, 'w')); print('faces ok', int(eye.sum()))
