"""Asgardian Win Banners artifact (saved HTML) -> preview/win_assets.js (window.WIN_ASSETS).
Usage: python3 tools/import_winbanner.py "Asgardian Win Banners.html" preview/win_assets.js
The artifact keeps its art as `const A={"key":"data:image/webp;base64,..."}` — this copies that object as-is.
A zip/folder of the banner parts also works: every .png/.webp becomes a key named after the file."""
import sys, os, re, json, io, base64, zipfile
from PIL import Image
src, out = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'preview/win_assets.js')

def enc(data):
    im = Image.open(io.BytesIO(data)).convert('RGBA'); b = io.BytesIO(); im.save(b, 'WEBP', quality=90, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

A = {}
if src.lower().endswith(('.html', '.htm')):
    s = open(src, encoding='utf-8', errors='replace').read()
    m = re.search(r'const\s+A\s*=\s*(\{.*?\})\s*;\s*\n?\s*const\s*\{', s, re.S)
    if not m: sys.exit('no `const A={...}` asset block found in ' + src)
    A = json.loads(m.group(1))
elif src.lower().endswith('.zip'):
    with zipfile.ZipFile(src) as z:
        for n in z.namelist():
            if n.lower().endswith(('.png', '.webp')) and not n.startswith('__MACOSX'): A[os.path.splitext(os.path.basename(n))[0]] = enc(z.read(n))
else:
    for f in sorted(os.listdir(src)):
        if f.lower().endswith(('.png', '.webp')): A[os.path.splitext(f)[0]] = enc(open(os.path.join(src, f), 'rb').read())
if 'flag' not in A and 'cloth_blue' in A: A['flag'] = A['cloth_blue']
open(out, 'w').write('window.WIN_ASSETS = ' + json.dumps(A) + ';\n')
print(out, round(os.path.getsize(out) / 1024), 'KB', sorted(A))
