/* Win banners — port of the "Asgardian Win Banners" artifact (BIG WIN / MEGA WIN / TOTAL WIN) into the game.
   Draws on its own transparent Pixi canvas inside #gstage (above the boards and the UI bar), so it scales and moves
   with the game canvas.  Art: window.WIN_ASSETS (win_assets.js, made by tools/import_winbanner.py from the artifact's
   HTML).  Until that file exists, drawn stand-ins are used so the flow still plays.
   API (window.WinBanner):
     init(gstage)                 create the layer (game.js calls it)
     fit(W, H, k)                 canvas size in stage px + current css scale
     play(kind, amount, o)        kind 'big' | 'mega' | 'total' | 'seq' (big → mega).  amount = number shown.
                                  o.fmt(v) → text, o.hold seconds before the outro.  Returns a Promise (after the outro).
     skip()                       click / Space: finish the count, or start the outro
     overlay  (get/set 0..1)      darkness behind the banner
     size     (get/set px)       BIG WIN width on the stage
     active   (get)               true while a banner is up                                                   */
(function () {
const PIXI = window.PIXI; if (!PIXI) return;
const { Application, Container, Sprite, Texture, Graphics, Text, MeshPlane } = PIXI;
const E = {
  lin: t => t, outCubic: t => 1 - (1 - t) ** 3, inQuad: t => t * t,
  inBack: t => 2.70158 * t * t * t - 1.70158 * t * t,
  outBack: t => { const c = 1.70158; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; },
  outElastic: t => t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * 2 * Math.PI / 3) + 1,
  outBounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
  outSine: t => Math.sin(t * Math.PI / 2)
};
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- tiny tween engine ---------- */
let tweens = [], timers = [];
const getP = (o, k) => k === 'sx' ? o.scale.x : k === 'sy' ? o.scale.y : k === 's' ? o.scale.x : o[k];
const setP = (o, k, v) => { if (k === 'sx') o.scale.x = v; else if (k === 'sy') o.scale.y = v; else if (k === 's') o.scale.set(v); else o[k] = v; };
function tw(o, to, { d = .4, delay = 0, ease = E.outCubic, from, done } = {}) { if (from) for (const k in from) setP(o, k, from[k]); tweens.push({ o, to, d, delay, ease, done, t: 0, f: null }); }
function killTweens(o) { tweens = tweens.filter(x => x.o !== o); }
function stepTweens(dt) {
  const keep = [];
  for (const x of tweens) {
    if (x.o.destroyed) continue; x.t += dt;
    if (x.t < x.delay) { keep.push(x); continue; }
    if (!x.f) { x.f = {}; for (const k in x.to) x.f[k] = getP(x.o, k); }
    const p = Math.min(1, (x.t - x.delay) / x.d), e = x.ease(p);
    for (const k in x.to) setP(x.o, k, x.f[k] + (x.to[k] - x.f[k]) * e);
    if (p < 1) keep.push(x); else if (x.done) x.done();
  }
  tweens = keep;
}
const after = (s, fn) => timers.push({ t: s, fn });

/* ---------- textures: artifact art, or drawn stand-ins ---------- */
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
function raysCanvas() { const [c, g] = cv(512, 512); const gr = g.createRadialGradient(256, 256, 10, 256, 256, 256);
  gr.addColorStop(0, 'rgba(255,230,140,.95)'); gr.addColorStop(.45, 'rgba(255,190,60,.35)'); gr.addColorStop(1, 'rgba(255,170,40,0)'); g.fillStyle = gr;
  const n = 18; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, w = Math.PI / n * .55; g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, 256, a - w, a + w); g.closePath(); g.fill(); } return c; }
function shineCanvas() { const [c, g] = cv(64, 8); const gr = g.createLinearGradient(0, 0, 64, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,240,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 8); return c; }
function wordCanvas(word) {
  const [m, mg] = cv(10, 10); mg.font = '900 170px Cinzel, Georgia, serif'; const w = Math.ceil(mg.measureText(word).width) + 60;
  const [c, g] = cv(w, 230); g.font = '900 170px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const gr = g.createLinearGradient(0, 40, 0, 200); gr.addColorStop(0, '#fff6c2'); gr.addColorStop(.45, '#ffcf3d'); gr.addColorStop(.55, '#e39a12'); gr.addColorStop(1, '#ffe27a');
  g.lineWidth = 26; g.strokeStyle = '#3a1400'; g.strokeText(word, w / 2, 122); g.lineWidth = 10; g.strokeStyle = '#a0600c'; g.strokeText(word, w / 2, 122); g.fillStyle = gr; g.fillText(word, w / 2, 122); return c; }
function frameCanvas(c0, c1) { const [c, g] = cv(640, 330); const gr = g.createLinearGradient(0, 0, 0, 330); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
  g.fillStyle = gr; g.strokeStyle = '#e8b947'; g.lineWidth = 18; g.beginPath(); g.roundRect(14, 14, 612, 302, 70); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,240,190,.55)'; g.lineWidth = 4; g.beginPath(); g.roundRect(34, 34, 572, 262, 54); g.stroke(); return c; }
function gemCanvas() { const [c, g] = cv(200, 220); const gr = g.createLinearGradient(40, 0, 160, 220); gr.addColorStop(0, '#bff4ff'); gr.addColorStop(.5, '#2f8cff'); gr.addColorStop(1, '#0b2a8a');
  g.fillStyle = gr; g.strokeStyle = '#ffe08a'; g.lineWidth = 10; g.beginPath(); g.moveTo(100, 8); g.lineTo(190, 80); g.lineTo(100, 212); g.lineTo(10, 80); g.closePath(); g.fill(); g.stroke(); return c; }
function coinCanvas() { const [c, g] = cv(128, 128); const gr = g.createRadialGradient(46, 44, 6, 64, 64, 60); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(.5, '#f3c54b'); gr.addColorStop(1, '#a8741c');
  g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.strokeStyle = '#7a4e10'; g.lineWidth = 6; g.stroke(); g.strokeStyle = 'rgba(255,240,190,.8)'; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 40, 0, 7); g.stroke(); return c; }
function flagCanvas() { const [c, g] = cv(200, 620); const gr = g.createLinearGradient(0, 0, 200, 0); gr.addColorStop(0, '#0e2a6e'); gr.addColorStop(.5, '#2d5fd0'); gr.addColorStop(1, '#0e2a6e');
  g.fillStyle = gr; g.beginPath(); g.moveTo(10, 0); g.lineTo(190, 0); g.lineTo(190, 600); g.lineTo(100, 540); g.lineTo(10, 600); g.closePath(); g.fill(); g.strokeStyle = '#e8b947'; g.lineWidth = 10; g.stroke(); return c; }
function barCanvas(w, h, c0, c1) { const [c, g] = cv(w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c0); gr.addColorStop(.5, c1); gr.addColorStop(1, c0);
  g.fillStyle = gr; g.beginPath(); g.roundRect(0, 0, w, h, h / 2); g.fill(); return c; }
function radial(size, stops) { const [c, g] = cv(size, size); const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); stops.forEach(([o, s]) => gr.addColorStop(o, s)); g.fillStyle = gr; g.fillRect(0, 0, size, size); return c; }
function starCanvas(n, size, inner) { const [c, g] = cv(size, size), r = size / 2; g.translate(r, r); g.fillStyle = 'rgba(255,248,210,1)'; g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * inner : r * .98; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath();
  g.shadowColor = 'rgba(255,220,120,1)'; g.shadowBlur = size * .08; g.fill(); return c; }
function streakCanvas() { const [c, g] = cv(256, 40); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(255,230,150,0)'); gr.addColorStop(.7, 'rgba(255,240,200,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); g.ellipse(128, 20, 128, 9, 0, 0, 7); g.fill(); return c; }
const imgTex = async src => { const im = new Image(); im.src = src; await im.decode(); return Texture.from(im); };

const T = {};
async function loadTextures() {
  const A = window.WIN_ASSETS || {}, S = window.GAME_SYM || {};
  await Promise.all(Object.entries(A).map(async ([k, u]) => { try { T[k] = await imgTex(u); } catch (e) { console.warn('win asset', k, e); } }));
  if (!T.flag && T.cloth_blue) T.flag = T.cloth_blue;
  const fb = {
    text_big: () => wordCanvas('BIG'), text_mega: () => wordCanvas('MEGA'), text_total: () => wordCanvas('TOTAL'), text_win: () => wordCanvas('WIN'),
    frame_green: () => frameCanvas('#1f6a48', '#0b2a1e'), frame_purple: () => frameCanvas('#5a2a8a', '#221036'), frame_red: () => frameCanvas('#8a1f24', '#33090c'),
    gem_blue: gemCanvas, coin_single: coinCanvas, flag: flagCanvas, rod: () => barCanvas(1000, 44, '#7a4e10', '#ffe08a'), ribbon_red: () => barCanvas(900, 150, '#5a0c10', '#d03038'),
    fx_glow: () => radial(256, [[0, 'rgba(255,240,190,1)'], [.35, 'rgba(255,200,90,.55)'], [1, 'rgba(255,170,40,0)']]),
    fx_burst: () => starCanvas(16, 256, .35), fx_streak: streakCanvas, fx_sparkle: () => starCanvas(4, 128, .18), fx_star12: () => starCanvas(12, 128, .42)
  };
  for (const [k, f] of Object.entries(fb)) if (!T[k]) T[k] = Texture.from(f());
  if (!T.hammer_steel) T.hammer_steel = S.h3 ? await imgTex(S.h3) : Texture.from(coinCanvas());
  if (!T.coin_pile) T.coin_pile = S.p2 ? await imgTex(S.p2) : T.coin_single;
  if (!T.coin_pouch) T.coin_pouch = S.p1 ? await imgTex(S.p1) : T.coin_single;
  T.rays = Texture.from(raysCanvas()); T.shine = Texture.from(shineCanvas());
}

/* ---------- banner specs (design units = concept-art px, origin = frame centre) ---------- */
/* layout measured from the reference sheet (ref px × 2.5), origin = frame centre; sizes are trimmed-art sizes.
   cw = composition width without rays → scaled to SIZE (default / max 500 px on the stage). */
const SPECS = {
  big: { fw: 480, cw: 968, fountain: [0, 40], rate: 14, mode: 'fly', counterY: 345, parts: [
    { r: 'flag', x: -255, y: -225, w: 235, h: 500, l: 'back' }, { r: 'flag', x: 255, y: -225, w: 235, h: 500, l: 'back', ph: 1.7 },
    { r: 'rod', t: 'rod', x: 0, y: -218, w: 800, h: 58, l: 'back' },
    { r: 'frame', t: 'frame_green', x: 0, y: 0, w: 480, h: 500, l: 'frame' },
    { r: 'gem', t: 'gem_blue', x: 0, y: 160, h: 132, l: 'mid', d: .8 },
    { r: 'text', t: 'text_big', x: -238, y: 0, w: 450, l: 'text', i: 0 },
    { r: 'text', t: 'text_win', x: 240, y: 0, w: 462, l: 'text', i: 1 }] },
  mega: { fw: 675, cw: 1180, fountain: [0, 60], rate: 24, mode: 'fly', counterY: 450, parts: [
    { r: 'hammer', x: -385, y: -300, w: 290, l: 'back', side: -1 }, { r: 'hammer', x: 385, y: -300, w: 290, l: 'back', side: 1 },
    { r: 'ribbon', t: 'ribbon_red', x: 0, y: 272, w: 750, l: 'back' },
    { r: 'frame', t: 'frame_purple', x: 0, y: 0, w: 675, l: 'frame' },
    { r: 'pile', t: 'coin_pile', x: 0, y: 120, w: 338, l: 'mid' },
    { r: 'gemTop', t: 'gem_blue', x: 0, y: -278, h: 238, l: 'mid' },
    { r: 'text', t: 'text_mega', x: -268, y: -72, w: 635, l: 'text', i: 0 },
    { r: 'text', t: 'text_win', x: 330, y: -72, w: 535, l: 'text', i: 1 }] },
  total: { fw: 775, cw: 1330, fountain: [0, 150], rate: 90, counterY: 480, parts: [   // fountain pivot = top (mouth) of the coin pouch
    { r: 'hammer', x: -520, y: -250, w: 285, l: 'back', side: -1 }, { r: 'hammer', x: 520, y: -250, w: 285, l: 'back', side: 1 },
    { r: 'flag', x: -445, y: -140, w: 190, h: 512, l: 'back' }, { r: 'flag', x: 445, y: -140, w: 190, h: 512, l: 'back', ph: 1.7 },
    { r: 'rod', t: 'rod', x: 0, y: -128, w: 1183, h: 70, l: 'back' },
    { r: 'frame', t: 'frame_red', x: 0, y: 0, w: 775, l: 'frame' },
    { r: 'gemTop', t: 'gem_blue', x: 0, y: -252, h: 350, l: 'mid' },
    { r: 'text', t: 'text_total', x: -252, y: 15, w: 618, l: 'text', i: 0 },
    { r: 'text', t: 'text_win', x: 318, y: 15, w: 488, l: 'text', i: 1 },
    { r: 'gem', t: 'gem_blue', x: -290, y: 198, h: 188, l: 'front', d: 1.0 }, { r: 'gem', t: 'gem_blue', x: 290, y: 198, h: 188, l: 'front', d: 1.1 },
    { r: 'pouch', t: 'coin_pouch', x: 0, y: 265, w: 262, l: 'front' }] }
};
const BIG_W = 980;   // design width of BIG WIN

/* ---------- state ---------- */
let app, host, world, dim, flash, counterC, counter, cur = null, ready = null, GW = 1920, GH = 1080, SC = 1;
let OVERLAY = 0.62, SIZE = 500, FMT = v => v.toFixed(2), onDone = null, holdT = 0;
const cnt = { on: false, v: 0, from: 0, to: 0, t: 0, d: 1, up: null, done: false };
const shake = { a: 0, t: 0 };
try { const s = JSON.parse(localStorage.getItem('ah-win3') || '{}'); if (s.overlay != null) OVERLAY = s.overlay; if (s.size) SIZE = Math.min(500, s.size); } catch (e) {}
const save = () => { try { localStorage.setItem('ah-win3', JSON.stringify({ overlay: OVERLAY, size: SIZE })); } catch (e) {} };

function sprite(tex, { w, h, ax = .5, ay = .5 } = {}) { const s = new Sprite(T[tex]); s.anchor.set(ax, ay); const k = w ? w / s.texture.width : h ? h / s.texture.height : 1; s.scale.set(k); return s; }
function fx(layer, tex, x, y, { size = 200, s0 = 0, s1 = 1, a0 = 1, a1 = 0, d = .5, rot = 0, vr = 0, ease = E.outCubic, tint } = {}) {
  const s = sprite(tex, { w: size }); s.blendMode = 'add'; s.position.set(x, y); s.rotation = rot; if (tint) s.tint = tint;
  const k = s.scale.x; layer.addChild(s); s.scale.set(k * s0); s.alpha = a0;
  tw(s, { s: k * s1, alpha: a1, rotation: rot + vr }, { d, ease, done: () => s.destroy() }); return s;
}
function addShine(inner, tex, k, alpha, ky = k) {
  const box = new Container(); box.scale.set(k, ky); inner.addChild(box);
  const m = new Sprite(T[tex]); m.anchor.set(.5); box.addChild(m);
  const sh = new Sprite(T.shine); sh.anchor.set(.5); sh.blendMode = 'add'; sh.alpha = alpha;
  sh.height = m.texture.height * 2.2; sh.width = m.texture.height * .55; sh.rotation = .35; const span = m.texture.width / 2 + m.texture.height; sh.x = -span; box.addChild(sh); sh.mask = m;   // parked just outside the mask (a far-off x makes the mask texture huge)
  return { sh, span };
}
function makePart(p, L) {
  const h = new Container(); h.position.set(p.x, p.y); h.p = p; h.base = { x: p.x, y: p.y };
  const inner = new Container(); h.addChild(inner); h.inner = inner;
  if (p.r === 'flag') {
    const tex = T.flag, k = p.h / tex.height, kx = p.w ? p.w / tex.width : k;
    try { const m = new MeshPlane({ texture: tex, verticesX: 4, verticesY: 14 }); m.x = -tex.width / 2; const box = new Container(); box.scale.set(kx, k); box.addChild(m); inner.addChild(box);
      h.mesh = m; h.basePos = Float32Array.from(m.geometry.positions); h.tw = tex.width; h.th = tex.height; }
    catch (e) { const s = sprite('flag', { h: p.h, ay: 0 }); inner.addChild(s); h.fallback = s; }
  } else if (p.r === 'hammer') {
    const s = sprite('hammer_steel', { w: p.w, ax: .82, ay: .9 }); const W = p.w, H = p.w * s.texture.height / s.texture.width;
    if (p.side > 0) s.scale.x *= -1; inner.addChild(s);
    h.position.set(p.x - p.side * .32 * W, p.y + .4 * H); h.base = { x: h.x, y: h.y }; h.head = { x: p.x + p.side * .15 * W, y: p.y - .2 * H };
  } else {
    const s = sprite(p.t, { w: p.w, h: p.h }); if (p.w && p.h) s.scale.y = p.h / s.texture.height; inner.addChild(s); h.sp = s;
    if (p.r === 'text') h.shine = addShine(inner, p.t, s.scale.x, .85);
    if (p.r === 'frame') h.shine = addShine(inner, p.t, s.scale.x, .35, s.scale.y);
  }
  L[p.l].addChild(h); return h;
}
function buildComp(key) {
  const S = SPECS[key], root = new Container(), L = {};
  for (const n of ['rays', 'glow', 'cBack', 'back', 'frame', 'cMid', 'mid', 'text', 'front', 'cFront', 'fx']) { L[n] = new Container(); root.addChild(L[n]); }
  const rays = sprite('rays', { w: S.fw * 2.6 }); rays.blendMode = 'add'; rays.alpha = 0; L.rays.addChild(rays);
  const glow = sprite('fx_glow', { w: S.fw * 2 }); glow.blendMode = 'add'; glow.alpha = 0; L.glow.addChild(glow);
  const parts = S.parts.map(p => makePart(p, L));
  return { key, S, root, L, parts, rays, glow, t: 0, emit: false, acc: 0, coins: [], nextShine: 1.3, nextGlint: 1, nextTw: .3, alive: true };
}
function impact(c, x, y, big) {
  fx(c.L.fx, 'fx_burst', x, y, { size: big ? 420 : 300, s0: .2, s1: 1.6, d: .45 });
  fx(c.L.fx, 'fx_glow', x, y, { size: big ? 500 : 360, s0: .3, s1: 1.4, a0: .9, d: .5 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + rnd(-.3, .3); const s = fx(c.L.fx, 'fx_streak', x, y, { size: 180, s0: .4, s1: 1, d: .4, rot: a - .56 }); tw(s, { x: x + Math.cos(a) * 220, y: y + Math.sin(a) * 220 }, { d: .4 }); }
  shake.a = big ? 16 : 10; shake.t = .28;
}
function intro(c) {
  tw(c.rays, { alpha: .55 }, { d: .6, delay: .2 }); tw(c.glow, { alpha: .7 }, { d: .5 });
  fx(c.L.fx, 'fx_glow', 0, 0, { size: 300, s0: 0, s1: 6, a0: 1, d: .6 });
  for (const h of c.parts) {
    const p = h.p, b = h.base; h.alpha = 0;
    switch (p.r) {
      case 'frame': tw(h, { s: 1, alpha: 1, rotation: 0 }, { d: .5, ease: E.outBack, from: { s: 0, rotation: -.5 } }); break;
      case 'rod': tw(h, { y: b.y, alpha: 1 }, { d: .35, delay: .1, ease: E.outBack, from: { y: b.y - 90 } }); break;
      case 'flag': tw(h, { alpha: 1 }, { d: .08, delay: .2 }); tw(h, { sy: 1 }, { d: .7, delay: .2, ease: E.outElastic, from: { sy: 0 } }); break;
      case 'ribbon': tw(h, { alpha: 1 }, { d: .1, delay: .3 }); tw(h, { sx: 1 }, { d: .45, delay: .3, ease: E.outBack, from: { sx: 0 } }); break;
      case 'hammer': { const sd = p.side; tw(h, { alpha: 1 }, { d: .1, delay: .28 });
        tw(h, { rotation: 0, x: b.x }, { d: .3, delay: .28, ease: E.inQuad, from: { rotation: sd * -1.3, x: b.x + sd * 120 }, done: () => {
          impact(c, h.head.x, h.head.y, false); tw(h, { rotation: sd * -.07 }, { d: .08, done: () => tw(h, { rotation: 0 }, { d: .5, ease: E.outElastic }) }); } }); break; }
      case 'gemTop': tw(h, { y: b.y, alpha: 1 }, { d: .5, delay: .45, ease: E.outBounce, from: { y: b.y - 300 } }); after(.95, () => glint(c, h)); break;
      case 'gem': tw(h, { s: 1, alpha: 1 }, { d: .35, delay: p.d, ease: E.outBack, from: { s: 0 } }); after(p.d + .3, () => glint(c, h)); break;
      case 'pile': tw(h, { s: 1, alpha: 1 }, { d: .4, delay: .7, ease: E.outBack, from: { s: 0 } }); break;
      case 'pouch': tw(h, { s: 1, alpha: 1, y: b.y }, { d: .4, delay: .75, ease: E.outBack, from: { s: .2, y: b.y + 80 }, done: () => {
        tw(h, { sx: 1.15, sy: .85 }, { d: .07, done: () => tw(h, { sx: 1, sy: 1 }, { d: .5, ease: E.outElastic }) }); coinBurst(c, 14, c.S.fountain); } }); break;
      case 'text': { const dl = .45 + p.i * .15;
        tw(h, { s: 1, alpha: 1 }, { d: .22, delay: dl, ease: E.inQuad, from: { s: 2.6 }, done: () => {
          tw(h, { sx: 1.14, sy: .86 }, { d: .06, done: () => tw(h, { sx: 1, sy: 1 }, { d: .55, ease: E.outElastic }) });
          impact(c, b.x, b.y, p.i === 1); if (p.i === 1) { c.emit = true; coinBurst(c, c.S.mode === 'fly' ? 16 : 30); } } }); break; }
    }
  }
}
function glint(c, h) { if (!c.alive || h.destroyed) return; const sz = (h.p.h || h.p.w) * .9;
  fx(c.L.fx, 'fx_sparkle', h.base.x - sz * .15, h.base.y - sz * .22, { size: sz, s0: 0, s1: 1, a0: 1, a1: 0, d: .55, vr: .8, ease: E.outSine }); }
function twinkle(c) { const a = rnd(0, Math.PI * 2), r = c.S.fw * rnd(.35, .62);
  fx(c.L.fx, Math.random() < .5 ? 'fx_star12' : 'fx_sparkle', Math.cos(a) * r, Math.sin(a) * r, { size: rnd(60, 130), s0: 0, s1: 1, a0: 1, a1: 0, d: rnd(.4, .8), vr: rnd(-1, 1), ease: E.outSine }); }

/* ---------- coin fountain ---------- */
function spawnCoin(c, burst, origin) {
  const [ox, oy] = origin || c.S.fountain, r = Math.random();
  if (c.S.mode === 'fly') {
    const layer = r < .4 ? c.L.cMid : c.L.cFront, s = sprite('coin_single', { w: rnd(50, 76) }); layer.addChild(s);
    const k = s.scale.x, ang = rnd(0, Math.PI * 2), sp = burst ? rnd(700, 1200) : rnd(500, 900);
    c.coins.push({ s, k, x: ox + Math.cos(ang) * 40, y: oy + Math.sin(ang) * 40, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 150, g: 500, grow: 1.1, ph: rnd(0, 6), fs: rnd(6, 12), vr: rnd(-3, 3), age: 0 }); return;
  }
  const layer = r < .25 ? c.L.cBack : c.L.cMid, s = sprite('coin_single', { w: rnd(56, 88) }); layer.addChild(s);   // behind the pouch → coins rise out of its mouth
  const k = s.scale.x, ang = -Math.PI / 2 + rnd(-.55, .55), sp = burst ? rnd(950, 1600) : rnd(950, 1500);
  c.coins.push({ s, k, x: ox + rnd(-35, 35), y: oy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: 2700, grow: 0, ph: rnd(0, 6), fs: rnd(7, 14), vr: rnd(-4, 4), age: 0 });
}
function coinBurst(c, n, o) { for (let i = 0; i < n; i++) spawnCoin(c, true, o); }
function stepCoins(c, dt) {
  if (c.emit) { c.acc += dt * c.S.rate; while (c.acc >= 1) { c.acc--; spawnCoin(c); } }
  const lim = Math.max(GW, GH) / world.scale.x;   // coins leave the screen → removed
  c.coins = c.coins.filter(q => {
    q.age += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.ph += q.fs * dt;
    const cs = Math.cos(q.ph), kk = q.k * (1 + q.grow * Math.min(q.age, 1.5)); q.s.position.set(q.x, q.y); q.s.scale.set(kk * Math.max(.08, Math.abs(cs)), kk);
    if (Math.abs(q.x) > lim || q.y > lim) { q.s.destroy(); return false; }
    q.s.rotation += q.vr * dt; q.s.tint = Math.abs(cs) < .35 ? 0xc08a30 : 0xffffff;
    if (q.y > 650) q.s.alpha = Math.max(0, 1 - (q.y - 650) / 400);
    return true;
  });
}

/* ---------- idle loop ---------- */
function idle(c, dt) {
  c.t += dt; const t = c.t;
  c.rays.rotation += dt * (c.key === 'total' ? .35 : .2);
  c.glow.alpha = c.glow.alpha > 0 ? .55 + .15 * Math.sin(t * 3) : 0;
  for (const h of c.parts) {
    const p = h.p, i = h.inner;
    if (p.r === 'text') i.scale.set(1 + .025 * Math.sin(t * 3.2 + p.i * .6));
    else if (p.r === 'gem' || p.r === 'gemTop') i.scale.set(1 + .03 * Math.sin(t * 4 + (p.x || 0)));
    else if (p.r === 'ribbon') { i.skew.x = .05 * Math.sin(t * 3); i.scale.y = 1 + .06 * Math.sin(t * 3.6 + 1); }
    else if (p.r === 'hammer') i.rotation = .025 * Math.sin(t * 2 + p.side);
    else if (p.r === 'pile' || p.r === 'pouch') i.scale.set(1 + .012 * Math.sin(t * 5), 1 - .012 * Math.sin(t * 5));
    else if (p.r === 'flag') { const ph = p.ph || 0;
      if (h.mesh) { const pos = h.mesh.geometry.positions, b = h.basePos;
        for (let v = 0; v < pos.length; v += 2) { const fy = b[v + 1] / h.th; pos[v] = b[v] + Math.sin(t * 2.6 + fy * 4 + ph) * h.tw * .05 * fy; pos[v + 1] = b[v + 1] + Math.sin(t * 2.1 + b[v] / h.tw * 3 + ph) * h.th * .006 * fy; }
        h.mesh.geometry.getBuffer('aPosition').update(); }
      else if (h.fallback) h.fallback.skew.x = .04 * Math.sin(t * 2.6 + ph); }
  }
  if (t > c.nextShine) { c.nextShine = t + 2.6;
    for (const h of c.parts) if (h.shine) { const { sh, span } = h.shine, dl = h.p.r === 'frame' ? .5 : h.p.i * .22; tw(sh, { x: span }, { d: .55, delay: dl, ease: E.lin, from: { x: -span } }); } }
  if (t > c.nextGlint) { c.nextGlint = t + rnd(1, 1.8); const gs = c.parts.filter(h => h.p.r === 'gem' || h.p.r === 'gemTop'); if (gs.length) glint(c, gs[Math.floor(Math.random() * gs.length)]); }
  if (t > c.nextTw) { c.nextTw = t + (c.key === 'big' ? .3 : c.key === 'mega' ? .2 : .12); twinkle(c); }
  stepCoins(c, dt);
}

/* ---------- flow ---------- */
function startComp(key, upgrade) {
  if (cur) { const old = cur; old.alive = false; old.emit = false;
    if (upgrade) tw(old.root, { s: 1.25, alpha: 0 }, { d: .2, done: () => old.root.destroy({ children: true }) }); else killComp(old); }
  if (upgrade) { flash.alpha = 1; tw(flash, { alpha: 0 }, { d: .45 }); }
  cur = buildComp(key); world.addChildAt(cur.root, 0); intro(cur); scaleWorld();
  tw(counterC, { y: cur.S.counterY }, { d: .3 });
}
function killComp(c) { c.alive = false; killTweens(c.root); c.root.destroy({ children: true }); }
function finishCount() {
  if (cnt.up) { startComp(cnt.up.key, true); cnt.up = null; }
  cnt.v = cnt.to; cnt.on = false; cnt.done = true; counter.text = FMT(cnt.to);
  if (cur) cur.emit = false;
  tw(counterC, { s: 1 }, { d: .6, ease: E.outElastic, from: { s: 1.35 } });
  if (cur) impact(cur, 0, cur.S.counterY, true);
}
function outro() {
  if (!cur) return; const c = cur; cur = null; c.alive = false; c.emit = false; cnt.on = false; cnt.done = false;
  tw(c.root, { s: 1.08 }, { d: .12, done: () => tw(c.root, { s: 0, alpha: 0 }, { d: .32, ease: E.inBack, done: () => c.root.destroy({ children: true }) }) });
  tw(counterC, { alpha: 0, s: .5 }, { d: .3, ease: E.inBack }); tw(dim, { alpha: 0 }, { d: .5, delay: .2 });
  after(.75, () => { app.canvas.style.pointerEvents = 'none'; app.ticker.stop(); app.render(); const f = onDone; onDone = null; f && f(); });
}
function scaleWorld() { if (!world) return; const cw = cur ? cur.S.cw : SPECS.big.cw; world.scale.set(Math.min(SIZE, GW * .9) / cw); }   // banner (no rays) = SIZE px wide
function layout() {
  if (!app) return;
  app.renderer.resolution = Math.min(2, (devicePixelRatio || 1) * SC);
  app.renderer.resize(GW, GH); app.canvas.style.width = GW + 'px'; app.canvas.style.height = GH + 'px';
  dim.clear().rect(0, 0, GW, GH).fill({ color: 0x000000 }); flash.clear().rect(0, 0, GW, GH).fill({ color: 0xfff3c0 });
  const port = GH > GW; world.base = { x: GW / 2, y: port ? GH * .42 : GH * .44 }; scaleWorld();
}

window.WinBanner = {
  async init(gs) {
    host = gs; app = new Application();
    await app.init({ width: GW, height: GH, backgroundAlpha: 0, antialias: true, autoDensity: false, resolution: 1 });
    const c = app.canvas; c.id = 'winfx'; Object.assign(c.style, { position: 'absolute', left: 0, top: 0, zIndex: 70, pointerEvents: 'none' }); host.appendChild(c);
    c.addEventListener('pointerdown', e => { e.stopPropagation(); this.skip(); });
    await loadTextures();
    try { await Promise.race([document.fonts.load('900 64px Cinzel'), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
    dim = new Graphics(); dim.alpha = 0; app.stage.addChild(dim);
    world = new Container(); world.base = { x: 960, y: 480 }; app.stage.addChild(world);
    counterC = new Container(); counterC.alpha = 0; world.addChild(counterC);
    counter = new Text({ text: '', style: { fontFamily: 'Cinzel, Georgia, serif', fontWeight: '900', fontSize: 150, fill: 0xffd968,
      stroke: { color: 0x4a1e00, width: 16, join: 'round' }, dropShadow: { color: 0x000000, alpha: .65, blur: 8, distance: 8, angle: Math.PI / 2 }, letterSpacing: 4 } });
    counter.anchor.set(.5); counterC.addChild(counter);
    flash = new Graphics(); flash.alpha = 0; flash.blendMode = 'add'; app.stage.addChild(flash);
    layout();
    app.ticker.add(tk => {
      const dt = Math.min(.1, tk.deltaMS / 1000);
      stepTweens(dt); timers = timers.filter(x => { x.t -= dt; if (x.t <= 0) { x.fn(); return false; } return true; });
      if (cnt.on) { cnt.t += dt; const p = Math.min(1, cnt.t / cnt.d); cnt.v = cnt.from + (cnt.to - cnt.from) * E.outSine(p); counter.text = FMT(cnt.v);
        if (cnt.up && cnt.v >= cnt.up.at) { startComp(cnt.up.key, true); cnt.up = null; }
        if (p >= 1) finishCount(); }
      else if (cnt.done && onDone) { holdT -= dt; if (holdT <= 0) outro(); }
      if (cur) idle(cur, dt);
      let ox = 0, oy = 0; if (shake.t > 0) { shake.t -= dt; const a = shake.a * Math.max(0, shake.t / .28); ox = rnd(-a, a); oy = rnd(-a, a); }
      world.position.set(world.base.x + ox, world.base.y + oy);
    });
    app.ticker.stop(); app.render();
  },
  ready() { return ready; },
  fit(W, H, k) { GW = W; GH = H; SC = k || 1; layout(); if (app && !app.ticker.started) app.render(); },
  /* amount: value shown; upAt: for 'seq' the value where BIG becomes MEGA */
  play(kind, amount, o = {}) {
    if (!app) return Promise.resolve();
    if (o.fmt) FMT = o.fmt;
    timers = []; if (cur) killComp(cur); cur = null; if (onDone) { const f = onDone; onDone = null; f(); }
    const key = kind === 'seq' ? 'big' : kind; startComp(key, false);
    const d = o.dur ?? (kind === 'seq' ? 6 : kind === 'total' ? 5 : 4);
    Object.assign(cnt, { on: true, v: 0, from: 0, to: amount, t: 0, d, up: kind === 'seq' ? { at: o.upAt ?? amount * .5, key: 'mega' } : null, done: false });
    counter.text = FMT(0); counterC.alpha = 0; counterC.scale.set(.4);
    tw(counterC, { alpha: 1, s: 1 }, { d: .4, delay: .85, ease: E.outBack }); tw(dim, { alpha: OVERLAY }, { d: .4 });
    holdT = o.hold ?? 1.8; app.canvas.style.pointerEvents = 'auto'; app.ticker.start();
    return new Promise(r => { onDone = r; });
  },
  skip() { if (!app || !cur) return; if (cnt.on) finishCount(); else if (cnt.done) outro(); },
  get active() { return !!cur; },
  get overlay() { return OVERLAY; }, set overlay(v) { OVERLAY = v; save(); if (cur && dim) dim.alpha = v; },
  get size() { return SIZE; }, set size(v) { SIZE = Math.min(500, v); save(); layout(); if (app && !app.ticker.started) app.render(); },
  get artLoaded() { return !!window.WIN_ASSETS; },
  _dbg() { return { timers: timers.map(t => +t.t.toFixed(2)), started: app.ticker.started, cur: !!cur, done: cnt.done, on: cnt.on, last: app.ticker.lastTime }; }
};
})();
