"""Game symbols -> preview/game_sym.js (window.GAME_SYM, base64 webp, 256 px).
Usage: python3 prep_game.py SYMBOL_DIR preview/game_sym.js
SYMBOL_DIR: prize_level_1..5.png (p1 Coin Pouch, p2 Gold Stack, p3 Ruby Chest, p4 Amethyst Vault, p5 Diamond Vault),
            hammer_level_1..5.png (h1 Wood .. h5 Thunder), key_hammer.png, scatter.png"""
import sys, os, io, base64, json
from PIL import Image
SRC, OUT = sys.argv[1:3]
NAMES = {**{f'p{i}': f'prize_level_{i}' for i in range(1, 6)}, **{f'h{i}': f'hammer_level_{i}' for i in range(1, 6)},
         'key': 'key_hammer', 'scatter': 'scatter'}
THUMBS = os.path.join(os.path.dirname(SRC.rstrip('/')), 'thumbs')   # buy-feature thumbnails (game_assets/thumbs/*.png)
D = {}
for k, n in NAMES.items():
    im = Image.open(os.path.join(SRC, n + '.png')).convert('RGBA'); im = im.crop(im.getbbox())
    s = 256 / max(im.size); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=90, method=6); D[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
if os.path.isdir(THUMBS):
    for f in sorted(os.listdir(THUMBS)):
        if f.endswith('.png'):
            im = Image.open(os.path.join(THUMBS, f)).convert('RGBA'); b = io.BytesIO(); im.save(b, 'WEBP', quality=88, method=6)
            D['th_' + f[:-4]] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
BANNERS = os.path.join(os.path.dirname(SRC.rstrip('/')), 'banners')   # feature entry banners (game_assets/banners/<mode id>.png)
if os.path.isdir(BANNERS):
    for f in sorted(os.listdir(BANNERS)):
        if f.endswith('.png'):
            im = Image.open(os.path.join(BANNERS, f)).convert('RGBA'); b = io.BytesIO(); im.save(b, 'WEBP', quality=90, method=6)
            D['bn_' + f[:-4]] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
open(OUT, 'w').write('window.GAME_SYM = ' + json.dumps(D) + ';\n'); print(OUT, round(os.path.getsize(OUT) / 1024), 'KB', list(D))
