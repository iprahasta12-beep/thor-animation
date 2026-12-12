"""Platforms without banners + the loose red banner -> preview/bgfx_tex (banner is animated as cloth in bgfx.js)."""
from PIL import Image
S, O = 'bgfx_source', 'preview/bgfx_tex'
for src, n in [(f'{S}/bg_platform.png', 'bg_platform'), (f'{S}/modes/platform_gh.png', 'platform_gh'), (f'{S}/modes/platform_sb.png', 'platform_sb'), (f'{S}/modes/platform_rag.png', 'platform_rag')]:
    Image.open(src).convert('RGBA').resize((1672, 941), Image.LANCZOS).save(f'{O}/{n}.webp', quality=88, method=6)
for n in ['banner_left', 'banner_right']:
    b = Image.open(f'{S}/{n}.png').convert('RGBA'); b = b.crop(b.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox())
    b.resize((220, round(220 * b.height / b.width)), Image.LANCZOS).save(f'{O}/{n}.webp', quality=90, method=6); print(n, b.size)
