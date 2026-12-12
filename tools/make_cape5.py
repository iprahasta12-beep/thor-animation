"""v77 cape: gold-trim blown cape (newart/cape5/cape_src.png, 800x1200, tip at 449,120) -> in/images/02_cape.png.
Tip pinned on the shoulder tip (526, 21 in the cape layer frame 940x1357; build2 reads newart/cape3/frame.json), scale S."""
import json, sys
from PIL import Image
S, W2, H2, TX, TY = float(sys.argv[1]) if len(sys.argv) > 1 else 1.1, 940, 1357, 449, 120
im = Image.open('newart/cape5/cape_src.png').convert('RGBA'); im = im.resize((round(im.width * S), round(im.height * S)), Image.LANCZOS)
c = Image.new('RGBA', (W2, H2)); c.paste(im, (round(526 - TX * S), round(21 - TY * S)), im)
c.save('in/images/02_cape.png'); json.dump({'w': W2, 'h': H2, 'S': S}, open('newart/cape3/frame.json', 'w')); print(c.getbbox())
