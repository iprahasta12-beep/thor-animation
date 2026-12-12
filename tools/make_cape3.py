"""v69 cape: blown cape art (newart/cape3/cape_blown_src.png) -> in/images/02_cape.png.
Tip of the new art pinned on the old cape's shoulder tip (526, 21 in the 877x1357 frame), scale S; frame widened to the right (W2)."""
import json, sys
from PIL import Image
S, W2, H2 = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0, 940, 1357
im = Image.open('newart/cape3/cape_blown_src.png').convert('RGBA')
im = im.resize((round(im.width * S), round(im.height * S)), Image.LANCZOS)
c = Image.new('RGBA', (W2, H2)); c.alpha_composite(im, (round(526 - 641 * S), round(21 - 110 * S)))
c.save('in/images/02_cape.png'); json.dump({'w': W2, 'h': H2, 'S': S}, open('newart/cape3/frame.json', 'w')); print(c.getbbox())
