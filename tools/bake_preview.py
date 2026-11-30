"""Bake a Spine export (+ optional scene layer images) into preview/data.js (works from file://, no server).
Usage: python3 bake_preview.py EXPORT_DIR NAME PREVIEW_DIR [--layer id=img[:portrait_img]] ... [--fx TEX_DIR]
  e.g. --layer bg=bg.jpg --layer board=board.png --fx preview/bgfx_tex
  --fx: every .png / .webp in TEX_DIR -> window.BGFX_DATA[name] (textures used by preview/bgfx.js).
Layer ids must match preview/scene.js. Old form (two extra positional images = BG landscape/portrait) still works."""
import sys, os, json, base64
args = sys.argv[1:]; EXP, NAME, PREV = args[:3]; rest = args[3:]
layers = {}; pos = []; fxdir = None
i = 0
while i < len(rest):
    if rest[i] == '--fx': fxdir = rest[i + 1]; i += 2
    elif rest[i] == '--layer': k, v = rest[i + 1].split('=', 1); layers[k] = v.split(':'); i += 2
    else: pos.append(rest[i]); i += 1
if pos: layers.setdefault('bg', pos[:2])
def uri(p):
    ext = os.path.splitext(p)[1].lower().strip('.'); mt = 'jpeg' if ext in ('jpg', 'jpeg') else ext
    return f"data:image/{mt};base64," + base64.b64encode(open(p, 'rb').read()).decode()
atlas = open(os.path.join(EXP, NAME + '.atlas')).read()
pages = {}; lines = atlas.splitlines()
for j, l in enumerate(lines):
    if l.strip().lower().endswith(('.png', '.webp', '.jpg')) and (j == 0 or not lines[j - 1].strip()):
        pages[l.strip()] = uri(os.path.join(EXP, l.strip()))
D = {"name": NAME, "atlas": atlas, "pages": pages}
js = os.path.join(EXP, NAME + '.json')
if os.path.exists(js): D["json"] = json.load(open(js))
else: D["skelB64"] = base64.b64encode(open(os.path.join(EXP, NAME + '.skel'), 'rb').read()).decode()
out = "window.SPINE_DATA = " + json.dumps(D, separators=(',', ':')) + ";\n"
LD = {}
for k, files in layers.items():
    files = [f for f in files if f]
    if len(files) == 1: LD[k] = uri(files[0])
    elif files: LD[k] = {"landscape": uri(files[0]), "portrait": uri(files[1])}
out += "window.LAYER_DATA = " + json.dumps(LD) + ";\n"
FX = {}
if fxdir:
    for f in sorted(os.listdir(fxdir)):
        if f.lower().endswith(('.png', '.webp')): FX[os.path.splitext(f)[0]] = uri(os.path.join(fxdir, f))
out += "window.BGFX_DATA = " + json.dumps(FX) + ";\n"
open(os.path.join(PREV, 'data.js'), 'w').write(out)
print('data.js', round(len(out) / 1e6, 1), 'MB', list(pages), 'layers:', list(LD), 'fx:', len(FX))
