/* Asgardian Hammer — base game, ported from the "Asgardian's Hammer Mascot" artifact into the Thor preview.
   Builds its own DOM inside #stage (#gstage = canvas-sized layer drawn over the Pixi canvas) and the dialogs.
   The preview (index.html) places the panels (#hBoard, #vs, #tBoard, #mult, #bar) from scene.js layers of type 'dom'
   and calls window.gameFit(scale, W, H) whenever the canvas is resized or the layout changes.
   Symbols: window.GAME_SYM (game_sym.js, made by tools/prep_game.py).
   Odds are prototype values from the artifact, not certified math. */
(function () {
const SYM = window.GAME_SYM || {};
const $ = s => document.querySelector(s);
const host = $('#stage'); if (!host) return;

/* ---------- markup ---------- */
const GS = document.createElement('div'); GS.id = 'gstage';
GS.innerHTML = `
  <section class="panel" id="hBoard"><div class="ptab">HAMMERS</div><div class="vtitle"><span>HAMMERS</span></div><div class="grid" id="hGrid"></div></section>
  <section class="panel" id="vs">
    <div class="vs-t">HAMMERS<br>VS<br>TREASURES</div>
    <div class="vs-mid"><div class="vrow" id="vsHam"></div><hr><div class="vrow" id="vsTre"></div>
      <div class="rule" id="rule" hidden><span>WEAKEST HAMMER STRIKES FIRST</span><hr><span>LOWEST PRIZE OPENS FIRST</span></div></div>
    <div class="vs-p"><span>POWER</span><b id="power">0</b><small id="boost">BOOST ×1</small></div>
  </section>
  <section class="panel" id="tBoard"><div class="ptab">TREASURES</div><div class="vtitle"><span>TREASURES</span></div><div class="grid" id="tGrid"></div></section>
  <section class="panel" id="mult"><h2>MULTIPLIER</h2>
    <div class="mbox"><div class="mslot" id="m0"></div><div class="op">+</div><div class="mslot" id="m1"></div><div class="op">+</div><div class="mslot" id="m2"></div></div>
    <div class="cur"><small>CURRENT</small><b id="curMult">×1</b></div>
  </section>
  <div class="panel" id="bar">
    <button class="cb" id="menu" type="button" aria-label="Settings"><svg viewBox="0 0 24 24" class="ico"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>
    <button class="cb" id="info" type="button" aria-label="Game rules"><svg viewBox="0 0 24 24" class="ico"><circle cx="12" cy="12" r="10"/><path d="M12 16V12"/><path d="M12 8H12.01"/></svg></button>
    <button id="buy" type="button" aria-label="Buy feature"><svg class="hex" viewBox="0 0 136 136" aria-hidden="true"><defs><linearGradient id="buyRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#e8c46a"/><stop offset="1" stop-color="#8a6420"/></linearGradient><radialGradient id="buyFill" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#3a7a6e"/><stop offset=".55" stop-color="#1f4a44"/><stop offset="1" stop-color="#0f2a26"/></radialGradient></defs><polygon points="68,8 120,38 120,98 68,128 16,98 16,38" fill="url(#buyFill)" stroke="url(#buyRim)" stroke-width="10" stroke-linejoin="round"/></svg><img id="buyImg" alt=""><b>BUY</b></button>
    <div class="gbox" id="balBox"><span>BALANCE</span><b id="bal">10,000.00</b></div>
    <div class="gbox" id="betBox"><button class="cb" id="betDn" type="button" aria-label="Lower bet"><svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg></button><span>BET</span><b id="bet">100.00</b><button class="cb" id="betUp" type="button" aria-label="Raise bet"><svg viewBox="0 0 24 24"><path d="M6 12h12M12 6v12"/></svg></button></div>
    <button class="gbox" id="winBox" type="button" aria-label="Win. Open round details"><span>WIN</span><b id="win">0.00</b><svg class="hist" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg></button>
    <button class="gbox tbtn" id="auto" type="button" aria-label="Autoplay" aria-pressed="false"><span id="autoLbl" hidden>AUTO</span><b id="autoTxt">AUTO</b></button>
    <button id="spin" type="button" aria-label="Spin"><svg viewBox="0 0 24 24"><path d="M19 8a8 8 0 0 0-14 1M5 16a8 8 0 0 0 14-1M19 3v5h-5M5 21v-5h5"/></svg>SPIN</button>
    <button class="gbox tbtn" id="turbo" type="button" aria-label="Turbo speed 1 of 3"><span id="turboLbl" hidden>TURBO</span><b id="turboTxt">TURBO</b><span class="lv"><i class="on"></i><i></i><i></i></span></button>
  </div>
  <section class="panel" id="feat"><div class="ftab" id="featName">FEATURE</div>
    <div class="frow"><div><small>ROUND</small><b id="featRound">1 / 9</b></div><div><small>FEATURE WIN</small><b id="featWin">0.00×</b></div></div>
    <div class="perks" id="featPerks"></div></section>
  <canvas id="fx"></canvas><div id="featIntro" hidden></div>`;
host.appendChild(GS);
const WB = window.WinBanner, WB_READY = WB ? WB.init(GS) : Promise.resolve();   // win banners (winbanner.js) draw on their own layer inside #gstage
GS.insertAdjacentHTML('beforeend', `<div id="dlgWrap" hidden><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlgT">
  <div class="dlg-tab"><h3 id="dlgT">MENU</h3></div>
  <button class="dlg-x" id="dlgX" type="button" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <div class="dlg-body" id="dlgBody"></div></div></div><div id="intro" hidden></div>`);

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let SPEED = 1; // turbo: 1 normal, 1.8 fast, 3 super — scales every wait and every Web Animation (game elements only)
const wait = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 80) : ms / SPEED));
const anim = (el, k, o) => { if (typeof o === 'number') o = o / SPEED; else if (o && SPEED !== 1) { o = { ...o }; if (o.duration) o.duration /= SPEED; if (o.delay) o.delay /= SPEED; } return el.animate(k, o); };
const all = (...p) => Promise.all(p);
const LV_COL = { 1: [205, 212, 222], 2: [238, 170, 70], 3: [255, 80, 60], 4: [185, 90, 255], 5: [95, 227, 255] };
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

/* ===== FX canvas, sized to the canvas layout, scaled with the preview ===== */
const fx = $('#fx'), fctx = fx.getContext('2d'); let parts = [];
let GW = 1920, GH = 1080, SC = 1;
window.gameFit = (k, W, H) => { SC = k || 1; GS.style.setProperty('--sc', SC);   // --sc: css px → screen px (keeps min text sizes on screen)
  if (W) { GW = W; GH = H; GS.style.width = W + 'px'; GS.style.height = H + 'px'; } sizeFx(); WB_READY.then(() => WB?.fit(GW, GH, SC)); };
function sizeFx() { const d = Math.min(2, (devicePixelRatio || 1) * SC); fx.width = GW * d; fx.height = GH * d; fx.style.width = GW + 'px'; fx.style.height = GH + 'px'; fctx.setTransform(d, 0, 0, d, 0, 0); }
const now = () => performance.now();
function elToStage(el, fx_ = .5, fy = .5) { const s = GS.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: (r.left - s.left + r.width * fx_) / SC, y: (r.top - s.top + r.height * fy) / SC }; }
const sizeOf = el => el.getBoundingClientRect().width / SC;
function sparks(at, n = 26, spread = 1, speed = 1, c = null) { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.6 * spread, v = (3 + Math.random() * 7) * speed;
  parts.push({ k: 'spark', x: at.x, y: at.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 350 + Math.random() * 350, t0: now(), w: 1.5 + Math.random() * 2, c }); } }
function coins(at, n = 24, spread = 1) { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 1.9 * spread, v = 4 + Math.random() * 6;
  parts.push({ k: 'coin', x: at.x, y: at.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 4 + Math.random() * 4, life: 900 + Math.random() * 500, t0: now(), spin: Math.random() * 6 }); } }
function coinsTo(from, n = 8, done) {   // gold coins arc from a win into the WIN box; the box bumps as they land
  const to = elToStage($('#winBox'), .5, .55);
  for (let i = 0; i < n; i++) parts.push({ k: 'cfly', x: from.x + (Math.random() - .5) * 40, y: from.y + (Math.random() - .5) * 30, tx: to.x + (Math.random() - .5) * 30, ty: to.y, delay: i * 45 + Math.random() * 30,
    life: 560 + Math.random() * 160, t0: now(), arc: -120 - Math.random() * 120, r: 7 + Math.random() * 4, spin: Math.random() * 6, last: i === n - 1 ? done : null, hit: i % 3 === 0 }); }
function blob(at, r, c, life = 650) { parts.push({ k: 'blob', x: at.x, y: at.y, r, c, life, t0: now() }); }
function trail(from, to, n = 14, c = null) { for (let i = 0; i < n; i++) parts.push({ k: 'ember', x: from.x, y: from.y, tx: to.x, ty: to.y, delay: i * 14, life: 380, t0: now(), arc: -60 - Math.random() * 40, c }); }
(function loop(t) {
  fctx.clearRect(0, 0, GW, GH);
  parts = parts.filter(p => t - p.t0 < p.life + (p.delay || 0) + (p.k === 'cfly' ? 40 : 0));
  fctx.save(); fctx.globalCompositeOperation = 'lighter';
  for (const p of parts) {
    if (p.k === 'spark') { p.vy += .18; p.x += p.vx; p.y += p.vy; const k = 1 - (t - p.t0) / p.life;
      fctx.strokeStyle = p.c ? rgba(p.c, k) : `rgba(255,${170 + 60 * k | 0},${80 * k | 0},${k})`; fctx.lineWidth = p.w; fctx.beginPath(); fctx.moveTo(p.x, p.y); fctx.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2); fctx.stroke(); }
    else if (p.k === 'ember') { const k = (t - p.t0 - p.delay) / p.life; if (k < 0 || k > 1) continue; const x = p.x + (p.tx - p.x) * k, y = p.y + (p.ty - p.y) * k + Math.sin(k * Math.PI) * p.arc;
      fctx.fillStyle = p.c ? rgba(p.c, 1 - k * .6) : `rgba(255,${200 - 80 * k | 0},90,${1 - k * .6})`; fctx.beginPath(); fctx.arc(x, y, 3.2, 0, Math.PI * 2); fctx.fill(); }
    else if (p.k === 'blob') { const k = (t - p.t0) / p.life, e = 1 - Math.pow(1 - k, 3), R = p.r * (.35 + e * 1.1), al = (1 - k) * (k < .12 ? k / .12 : 1);
      const g = fctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R); g.addColorStop(0, `rgba(255,255,255,${.9 * al})`); g.addColorStop(.25, rgba(p.c, .75 * al)); g.addColorStop(1, rgba(p.c, 0));
      fctx.fillStyle = g; fctx.beginPath(); fctx.arc(p.x, p.y, R, 0, Math.PI * 2); fctx.fill(); }
  }
  fctx.restore();
  for (const p of parts) { if (p.k !== 'cfly') continue; const k = (t - p.t0 - p.delay) / p.life; if (k < 0) continue;
    if (k >= 1) { if (!p.done) { p.done = true; if (p.hit) { const wb = $('#winBox'); wb.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 160 }); sfx('tick', 3); } p.last && p.last(); } continue; }
    const e = k * k * (3 - 2 * k), x = p.x + (p.tx - p.x) * e, y = p.y + (p.ty - p.y) * e + Math.sin(k * Math.PI) * p.arc, r = p.r * (1 - k * .35);
    fctx.save(); fctx.translate(x, y); fctx.scale(Math.max(.2, Math.abs(Math.cos((t - p.t0) / 80 + p.spin))), 1);
    const g = fctx.createRadialGradient(-r * .3, -r * .3, 1, 0, 0, r); g.addColorStop(0, '#fff6c8'); g.addColorStop(.5, '#f3c54b'); g.addColorStop(1, '#a8741c');
    fctx.fillStyle = g; fctx.shadowColor = 'rgba(255,200,80,.9)'; fctx.shadowBlur = 10; fctx.beginPath(); fctx.arc(0, 0, r, 0, Math.PI * 2); fctx.fill(); fctx.restore(); }
  for (const p of parts) { if (p.k !== 'coin') continue; p.vy += .28; p.x += p.vx; p.y += p.vy; const k = 1 - (t - p.t0) / p.life;
    fctx.save(); fctx.globalAlpha = Math.min(1, k * 2); fctx.translate(p.x, p.y);
    const sx = Math.abs(Math.cos((t - p.t0) / 90 + p.spin)); fctx.scale(Math.max(.2, sx), 1); const g = fctx.createRadialGradient(-p.r * .3, -p.r * .3, 1, 0, 0, p.r);
    g.addColorStop(0, '#fff6c8'); g.addColorStop(.5, '#f3c54b'); g.addColorStop(1, '#a8741c'); fctx.fillStyle = g; fctx.beginPath(); fctx.arc(0, 0, p.r, 0, Math.PI * 2); fctx.fill();
    fctx.restore(); }
  requestAnimationFrame(loop);
})(now());
function shake(px = 8, ms = 260) { if (reduce) return; anim(GS, [0, 1, 2, 3, 4, 5].map(i => ({ translate: i < 5 ? `${(Math.random() - .5) * px}px ${(Math.random() - .5) * px}px` : '0 0' })), { duration: ms }); }
function flash() { GS.classList.remove('flash'); void GS.offsetWidth; GS.classList.add('flash'); }
function sprite(src, at, w, c) { const im = document.createElement('img'); im.src = src; im.alt = ''; im.className = 'fly'; Object.assign(im.style, { left: at.x + 'px', top: at.y + 'px', width: w + 'px', transform: 'translate(-50%,-50%)' }); if (c) im.style.setProperty('--c', rgba(c, .9)); GS.appendChild(im); return im; }
const tf = (x, y, s = 1, r = 0) => `translate(-50%,-50%) translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
function ring(at, size = 90, color = '#f3c54b', ms = 450) { const d = document.createElement('div'); d.className = 'ring'; Object.assign(d.style, { left: at.x + 'px', top: at.y + 'px', width: size + 'px', height: size + 'px', borderColor: color }); GS.appendChild(d);
  anim(d, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.6)', opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' }).finished.then(() => d.remove()); }
function popText(at, text, big = false) { const d = document.createElement('div'); d.className = 'pop' + (big ? ' big' : ''); d.textContent = text; d.style.left = at.x + 'px'; d.style.top = at.y + 'px'; GS.appendChild(d);
  return anim(d, [{ opacity: 0, transform: 'translate(-50%,-30%) scale(.5)' }, { opacity: 1, transform: 'translate(-50%,-90%) scale(1.2)', offset: .3 }, { opacity: 1, transform: 'translate(-50%,-110%) scale(1)', offset: .8 }, { opacity: 0, transform: 'translate(-50%,-160%) scale(1)' }], { duration: big ? 1800 : 1100, easing: 'ease-out', fill: 'forwards' }).finished.then(() => d.remove()); }

/* ===== Game rules (from the artifact), one page with tabs ===== */
const RIMG = k => `<img src="${SYM[k]}" alt="">`;
const RULES = [
 ['play', 'How to Play', () => `<h4>How to Play</h4><ol>
  <li>The Hammer Board and Treasure Board each have 3 rows and 5 columns. Base play can contain up to 11 attack hammers and 3 Key Hammers, alongside 1–4 ordinary treasures plus scatters. Feature rounds can contain up to 15 hammers, including keys, and 8 treasures.</li>
  <li>Visible attack hammers, Key Hammers and ordinary treasures are collected. Scatter Treasures are counted separately and are never struck.</li>
  <li>Treasures are arranged from the lowest to the highest prize. Treasures with equal prizes follow their board position, from top left to bottom right.</li>
  <li>Attack hammers strike from weakest to strongest. Hammers with equal power follow their board position. Damage accumulates on the current treasure. When it opens, unused hammer power carries over to the next treasure within the same round.</li>
  <li>Each opened treasure awards its prize. Base spins and ordinary feature rounds use a treasure boost of ×1, ×2 or ×5. The guaranteed vault round uses ×1. Each Key Hammer unlocks one multiplier box, even if treasures remain closed.</li>
  <li>Each opened box reveals ×2 to ×5. These values are added together and multiply all round awards after the treasure boost, up to ×15. If no boxes open, the box multiplier is ×1.</li>
  <li>Key Hammers deal no treasure damage. Attack hammers cannot unlock boxes. Closed treasures pay nothing. Unused power carries over only within the current round. Boards, damage, boosts and boxes reset each round.</li></ol>
  <h5>Example</h5><div class="ex">${RIMG('h2')}+${RIMG('h2')}=${RIMG('p2')}→ 1.80×</div>
  <p>One Thunder Hammer has 12 power. It spends 2 power on a Coin Pouch, 2 on another Coin Pouch and 6 on a Gold Stack, opening all three for 2.60× before boosts and boxes. Its remaining 2 power damages a Ruby Chest.</p>`],
 ['hammers', 'Hammer Power', () => `<h4>Hammer Power</h4><table><tr><th></th><th>Hammer</th><th>Power or effect</th></tr>
  <tr><td>${RIMG('h1')}</td><td>Wood Hammer</td><td>1 power</td></tr><tr><td>${RIMG('h2')}</td><td>Bronze Hammer</td><td>3 power</td></tr>
  <tr><td>${RIMG('h3')}</td><td>Iron Hammer</td><td>6 power</td></tr><tr><td>${RIMG('h4')}</td><td>Gold Hammer</td><td>9 power</td></tr>
  <tr><td>${RIMG('h5')}</td><td>Thunder Hammer</td><td>12 power</td></tr><tr><td>${RIMG('key')}</td><td>Key Hammer</td><td>Unlocks 1 box</td></tr></table>
  <p>Attack powers remain the same in every mode.</p>
  <p>Each Key Hammer unlocks one nonautomatic multiplier box and deals no treasure damage. Keys occupy reserved grid cells so that feature bonus attack hammers still fit. Once all boxes are open, extra keys award nothing.</p>`],
 ['treasures', 'Treasure Prizes', () => `<h4>Treasure Prizes</h4><p>All prizes are multiples of the ordinary bet. The example amounts below use a 1.00 bet.</p>
  <table><tr><th></th><th>Treasure</th><th>Required power</th><th>Prize</th><th>At 1.00 bet</th><th>Available</th></tr>
  <tr><td>${RIMG('p1')}</td><td>Coin Pouch</td><td>2</td><td>0.40×</td><td>0.40</td><td>Base &amp; feature</td></tr>
  <tr><td>${RIMG('p2')}</td><td>Gold Stack</td><td>6</td><td>1.80×</td><td>1.80</td><td>Base &amp; feature</td></tr>
  <tr><td>${RIMG('p3')}</td><td>Ruby Chest</td><td>12</td><td>6.00×</td><td>6.00</td><td>Base &amp; feature</td></tr>
  <tr><td>${RIMG('p4')}</td><td>Amethyst Vault</td><td>24</td><td>22.00× × 2 or 3</td><td>44.00 or 66.00</td><td>Feature only</td></tr>
  <tr><td>${RIMG('p5')}</td><td>Diamond Vault</td><td>60</td><td>60.00× × 2 or 3</td><td>120.00 or 180.00</td><td>Feature only</td></tr></table>
  <p>Every entry route uses the same treasure values and required power.</p>
  <p>Opened vaults reveal ×2 or ×3. Amethyst Vault pays 44× or 66× before boosts and boxes. Diamond Vault pays 120× or 180× before boosts and boxes. Closed vaults pay nothing.</p>`],
 ['boxes', 'Multiplier Boxes', () => `<h4>Multiplier Boxes</h4>
  <p>Three boxes sit beside the boards. Each Key Hammer unlocks one nonautomatic box in box order, even if treasures remain closed. Attack hammers cannot open boxes.</p>
  <p>Opened boxes reveal ×2 to ×5. Their values are added together and multiply all round winnings after the treasure boost, including the Twin Scatter Cache.</p>
  <p>The maximum box multiplier is ×15. If no boxes open, it is ×1.</p>
  <h5>Example</h5><div class="ex"><span class="bx">×2</span>+<span class="bx">×3</span>+<span class="bx">×5</span>= ×10</div>
  <p class="note">An Amethyst Vault revealing ×3 pays 66×. A ×5 treasure boost increases this to 330×. A combined box multiplier of ×10 increases the award to 3,300×.</p>
  <p class="small">All three boxes close and their values reset before every new round, in both base play and features. In the 6-scatter feature, box 1 opens automatically every round.</p>`],
 ['scatters', 'Scatter Features', () => `<h4>Scatter Features</h4><div class="ex">${RIMG('scatter')}</div>
  <p>Scatter Treasures appear on the Treasure Board in base play. Up to five occupy different columns. A sixth uses an extra cell in one column.</p>
  <p>Hammers never strike scatters. 3 or more scatters start a feature after the base board pays.</p>
  <table><tr><th>Scatters</th><th>Rounds</th><th>Feature rules</th></tr>
  <tr><td>3</td><td>9</td><td>Ordinary rounds: 1 extra attack hammer.</td></tr>
  <tr><td>4</td><td>11</td><td>Ordinary rounds: 1 extra attack hammer and 1 extra treasure.</td></tr>
  <tr><td>5</td><td>13</td><td>Ordinary rounds: 2 extra attack hammers and 2 extra treasures.</td></tr>
  <tr><td>6</td><td>16</td><td>Ordinary rounds: 3 extra attack hammers and 3 extra treasures. Every round: 1 automatic box.</td></tr></table>
  <h5>Twin Scatter Cache</h5><p>Exactly 2 scatters award a 2.00× Twin Scatter Cache, multiplied by that round’s treasure boost and box multiplier. Two scatters do not start a feature.</p>`],
 ['buy', 'Buy Feature', () => `<h4>Buy Feature</h4><p>A direct buy skips the base spin and starts the selected feature immediately.</p>
  <p>Natural and purchased features share the same treasure values, required power, round counts, bonus rules, candidate symbol odds and guaranteed vault boards. Matching outcomes pay identically. Prices and winnings use the ordinary bet.</p>
  <table><tr><th>Option</th><th>Price</th><th>At 1 bet</th><th>Starting feature</th></tr>
  <tr><td>Thunderstrike</td><td>60×</td><td>60.00</td><td>3 scatters: 9 rounds; +1 attack hammer in ordinary rounds.</td></tr>
  <tr><td>Stormbreaker</td><td>70×</td><td>70.00</td><td>4 scatters: 11 rounds; +1 attack hammer and +1 treasure in ordinary rounds.</td></tr>
  <tr><td>Godhammer</td><td>100×</td><td>100.00</td><td>5 scatters: 13 rounds; +2 attack hammers and +2 treasures in ordinary rounds.</td></tr>
  <tr><td>Ragnarok</td><td>320×</td><td>320.00</td><td>6 scatters: 16 rounds; +3 attack hammers and +3 treasures in ordinary rounds; automatic box 1 every round.</td></tr></table>
  <h5>Natural Feature Frequency</h5><p>Average frequency in base spins: 3 scatters once in 280.19 spins; 4 scatters once in 933.97 spins; 5 scatters once in 4,202.86 spins; 6 scatters once in 8,172.22 spins. Any feature occurs on average once in 200 spins.</p>
  <h5>Guaranteed Vault Round</h5><p>Every natural and purchased feature includes one guaranteed vault round containing 7 Thunder Hammers, Coin Pouch, Gold Stack, Ruby Chest and Amethyst Vault.</p>
  <p>This round uses a ×1 treasure boost, with no bonus symbols or random keys. All rounds are shuffled, so the guaranteed vault round can occur at any point during the feature.</p>
  <p>Minimum feature payouts are 52.20× for the 3-, 4- and 5-scatter tiers, and 104.40× for the 6-scatter tier. At a 1.00 bet, Thunderstrike costs 60.00. A payout below the purchase cost is a loss. Profit is not guaranteed.</p>`],
 ['payout', 'Payout & RTP', () => `<h4>Total Payout and RTP</h4><h5>Treasure Boost</h5>
  <p>Base spins and ordinary feature rounds independently draw a shared treasure boost of ×1, ×2 or ×5. The guaranteed vault round uses ×1.</p>
  <p>The treasure boost multiplies opened treasure prizes and any Twin Scatter Cache before the box multiplier is applied. A ×5 boost combined with ×15 boxes gives a total multiplier of ×75. Boosts reset every round.</p>
  <h5>Total Payout</h5><p class="note">Round award = (Opened treasure prizes + Twin Scatter Cache) × Treasure boost × Box multiplier</p>
  <p>All round awards are added across the play. The total is then rounded to the nearest 0.1× the ordinary bet, with halfway values rounded upward. A raw 1.24× settles at 1.20×; 1.25× settles at 1.30×.</p>
  <p>Total payout is capped at 5,000×, including the base spin and every feature round. Raw round awards can exceed the settled total. The result displays the raw total and any final rounding or maximum-win adjustment.</p>
  <h5>Game Modes</h5><table><tr><th>Mode</th><th>Cost</th><th>RTP</th><th>Maximum win</th><th>Volatility</th></tr>
  <tr><td>Base Game</td><td>1×</td><td>96.70%</td><td>4,767.40×</td><td>Low</td></tr><tr><td>Thunderstrike</td><td>60×</td><td>96.70%</td><td>5,000.00×</td><td>Low</td></tr>
  <tr><td>Stormbreaker</td><td>70×</td><td>96.70%</td><td>5,000.00×</td><td>Low</td></tr><tr><td>Godhammer</td><td>100×</td><td>96.70%</td><td>5,000.00×</td><td>Low</td></tr>
  <tr><td>Ragnarok</td><td>320×</td><td>96.70%</td><td>5,000.00×</td><td>Low</td></tr></table>
  <p>Maximum win is 5,000.00× the bet in any purchased feature. The highest base-play result is 4,767.40×.</p>
  <h5>Game Terms</h5><p class="small">Malfunction voids all wins and plays. A consistent internet connection is required. If disconnected, reload the game to finish any uncompleted rounds. The expected return is calculated over many plays. The game display is for illustrative purposes only and does not represent a physical device. Winnings are settled according to the amount received from the Remote Game Server, rather than events displayed in the web browser. TM and © 2026 Stake Engine.</p>`],
 ['controls', 'Controls', () => `<h4>Controls</h4><table><tr><th>Control</th><th>Function</th></tr>
  <tr><td>Spin</td><td>Starts a round. During a round, speeds up the animations.</td></tr>
  <tr><td>Bet − / +</td><td>Changes the bet.</td></tr>
  <tr><td>Turbo</td><td>Switches between normal, turbo and super speed.</td></tr>
  <tr><td>Autoplay</td><td>Plays a selected number of rounds. Press Spin to stop autoplay.</td></tr>
  <tr><td>Space Bar</td><td>Starts a spin or speeds up the current round. Can be disabled in the menu.</td></tr>
  <tr><td>Buy Feature</td><td>Opens the direct-buy options.</td></tr>
  <tr><td>Settings</td><td>Contains sound, music, speed, space bar and intro screen settings.</td></tr>
  <tr><td>Info</td><td>Opens the game rules.</td></tr></table>`]];

/* ================= base game (rules + prototype odds from the artifact) ================= */
const BIG_X = 15, MEGA_X = 40;   // win banners: BIG ≥ 15× bet, MEGA ≥ 40× bet (TOTAL after every feature)
async function bannerWin(kind, amount) { await WB_READY; if (!WB) return; window.charReact?.('bigwin'); await WB.play(kind, amount, { fmt, upAt: MEGA_X * bet(), hold: auto ? 1.2 : 1.8 }); window.charReact?.('bigwin_end'); }
const MAX_WIN = 5000, BETS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
let balance = 10000, betIx = 6, auto = false, turbo = 1;
const bet = () => BETS[betIx], fmt = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const HAMMER = { 1: { img: SYM.h1, name: 'Wood Hammer', tier: 1 }, 3: { img: SYM.h2, name: 'Bronze Hammer', tier: 2 }, 6: { img: SYM.h3, name: 'Iron Hammer', tier: 3 }, 9: { img: SYM.h4, name: 'Gold Hammer', tier: 4 }, 12: { img: SYM.h5, name: 'Thunder Hammer', tier: 5 } };
const TRE = { c: { img: SYM.p1, name: 'Coin Pouch', v: .4, cost: 2 }, b: { img: SYM.p2, name: 'Gold Stack', v: 1.8, cost: 6 }, r: { img: SYM.p3, name: 'Ruby Chest', v: 6, cost: 12 },
  g: { img: SYM.p4, name: 'Amethyst Vault', v: 22, cost: 24, vault: true }, k: { img: SYM.p5, name: 'Diamond Vault', v: 60, cost: 60, vault: true } };   // vaults: feature only, reveal ×2 / ×3
const valOf = tr => TRE[tr.t].v * (tr.mul || 1);
// treasure animations (treasure_anim.js, 8 frames): each hammer hit opens the treasure a bit more (frame follows damage / cost),
// the last frame lands when it opens. Gold Stack (b) has no opening: each hit plays its coin-flip loop once.
const TANIM = window.TREASURE_ANIM || {};
function treAnim(tr, opened) { const F = TANIM[tr.t]; if (!F) return; const img = tCells[tr.i].querySelector('img'); if (!img) return;
  const n = F.length, cur = tr.fr || 0, fps = 16 * SPEED;
  const tgt = tr.t === 'b' ? (opened ? n - 1 : 0) : opened ? n - 1 : Math.min(n - 2, Math.floor(tr.dmg / TRE[tr.t].cost * (n - 1)));
  const seq = []; if (tr.t === 'b' && !opened) for (let i = 1; i < n; i++) seq.push(i), i === n - 1 && seq.push(0); else for (let i = cur + 1; i <= tgt; i++) seq.push(i);
  tr.fr = tgt; clearInterval(tr.fi); if (!seq.length) return; let k = 0;
  tr.fi = setInterval(() => { img.src = F[seq[k++]]; if (k >= seq.length) clearInterval(tr.fi); }, 1000 / fps); }
// buy / natural features: scatters → tier. mode = BG set in bgfx.js
const FEAT = { 3: { id: 'thunder', name: 'Thunderstrike', rounds: 9, atk: 1, tre: 0, price: 60, d: '3 scatters · 9 rounds · +1 attack hammer', th: 'th_thunderstrike' },
  4: { id: 'sb', name: 'Stormbreaker', rounds: 11, atk: 1, tre: 1, price: 70, d: '4 scatters · 11 rounds · +1 hammer, +1 treasure', th: 'th_stormbreaker' },
  5: { id: 'gh', name: 'Godhammer', rounds: 13, atk: 2, tre: 2, price: 100, d: '5 scatters · 13 rounds · +2 hammers, +2 treasures', th: 'th_godhammer' },
  6: { id: 'rag', name: 'Ragnarok', rounds: 16, atk: 3, tre: 3, price: 320, d: '6 scatters · 16 rounds · +3 hammers, +3 treasures, auto box 1', th: 'th_ragnarok', autoBox: true } };
const W_TTF = [['c', 38], ['b', 30], ['r', 20], ['g', 9], ['k', 3]];
const W_ATK = [[0, 4], [1, 10], [2, 16], [3, 18], [4, 16], [5, 12], [6, 9], [7, 6], [8, 4], [9, 2], [10, 2], [11, 1]];
const W_KEY = [[0, 70], [1, 22], [2, 6], [3, 2]], W_POW = [[1, 46], [3, 28], [6, 15], [9, 7], [12, 4]];
const W_NT = [[1, 25], [2, 35], [3, 25], [4, 15]], W_TT = [['c', 45], ['b', 35], ['r', 20]];
const W_SC = [[0, 62], [1, 22], [2, 10], [3, 4], [4, 1.4], [5, .5], [6, .1]], W_BOOST = [[1, 75], [2, 20], [5, 5]], W_BOX = [[2, 40], [3, 30], [4, 20], [5, 10]];
const pickW = w => { let r = Math.random() * w.reduce((a, b) => a + b[1], 0); for (const [k, v] of w) { if ((r -= v) < 0) return k; } return w[0][0]; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let busy = false, R = null;

/* ---------- board cells ---------- */
const mk = g => [...Array(15)].map(() => { const d = document.createElement('div'); d.className = 'cell'; g.appendChild(d); return d; });
const hCells = mk($('#hGrid')), tCells = mk($('#tGrid'));
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.5A1.5 1.5 0 0 1 20 11.5v9A1.5 1.5 0 0 1 18.5 22h-13A1.5 1.5 0 0 1 4 20.5v-9A1.5 1.5 0 0 1 5.5 10zm2.5 0h5V7a2.5 2.5 0 0 0-5 0z"/></svg>';
const slots = [$('#m0'), $('#m1'), $('#m2')];
function lockSlots() { slots.forEach(s => { s.className = 'mslot'; s.innerHTML = `<span class="lock">${LOCK}</span>`; }); $('#curMult').textContent = '×1'; }

/* ---------- outcome ---------- */
function outcome() {
  const hc = shuffle([...Array(15).keys()]), tc = shuffle([...Array(15).keys()]);
  const nAtk = pickW(W_ATK), nKey = pickW(W_KEY);
  const ham = []; for (let k = 0; k < nAtk; k++) ham.push({ i: hc.pop(), pow: pickW(W_POW) }); for (let k = 0; k < nKey; k++) ham.push({ i: hc.pop(), key: true, x: pickW(W_BOX) });
  const nSc = pickW(W_SC), cols = shuffle([0, 1, 2, 3, 4]), sc = [];   // scatters: up to 5 in different columns, a 6th shares a column
  for (let k = 0; k < nSc; k++) { const col = k < 5 ? cols[k] : cols[0]; const free = [0, 1, 2].map(r => r * 5 + col).filter(i => !sc.includes(i)); sc.push(free[Math.floor(Math.random() * free.length)]); }
  const tfree = tc.filter(i => !sc.includes(i)), nT = pickW(W_NT), tre = [];
  for (let k = 0; k < nT; k++) tre.push({ i: tfree.pop(), t: pickW(W_TT) });
  return { ham, tre, sc, boost: pickW(W_BOOST) };
}

function featOutcome(F, vault) {
  const hc = shuffle([...Array(15).keys()]), tc = shuffle([...Array(15).keys()]), ham = [], tre = [];
  if (vault) {            // guaranteed vault round: 7 Thunder Hammers vs Coin Pouch, Gold Stack, Ruby Chest, Amethyst Vault, boost ×1
    for (let k = 0; k < 7; k++) ham.push({ i: hc.pop(), pow: 12 });
    for (const t of ['c', 'b', 'r', 'g']) tre.push({ i: tc.pop(), t, mul: t === 'g' ? 2 + (Math.random() < .5) : 1 });
    return { ham, tre, sc: [], boost: 1 };
  }
  const nAtk = Math.min(13, pickW(W_ATK) + F.atk), nKey = Math.min(15 - nAtk, pickW(W_KEY));
  for (let k = 0; k < nAtk; k++) ham.push({ i: hc.pop(), pow: pickW(W_POW) }); for (let k = 0; k < nKey; k++) ham.push({ i: hc.pop(), key: true, x: pickW(W_BOX) });
  const nT = Math.min(8, pickW(W_NT) + F.tre);
  for (let k = 0; k < nT; k++) { const t = pickW(W_TTF); tre.push({ i: tc.pop(), t, mul: TRE[t].vault ? 2 + (Math.random() < .5) : 1 }); }
  return { ham, tre, sc: [], boost: pickW(W_BOOST), autoBox: F.autoBox ? pickW(W_BOX) : 0 };
}

/* ---------- html ---------- */
function costHTML(t, dmg) { const c = TRE[t].cost;
  return c <= 6 ? `<div class="cost">${[...Array(c)].map((_, k) => `<i class="${k < dmg ? 'on' : ''}">◆</i>`).join('')}</div>`
                : `<div class="cost pill">◆ ${dmg ? dmg + '/' : ''}${c}<span class="bar"><b style="width:${dmg / c * 100}%"></b></span></div>`; }
const treHTML = (t, dmg = 0) => `${costHTML(t, dmg)}<img src="${TANIM[t]?.[0] || TRE[t].img}" alt="${TRE[t].name}"><span class="tval">${TRE[t].v.toFixed(2)}×${TRE[t].vault ? ' ×?' : ''}</span>`;
const scHTML = () => `<img src="${SYM.scatter}" alt="Scatter"><span class="tval sc">SCATTER</span>`;
const hamHTML = h => h.key ? `<img class="keyimg" src="${SYM.key}" alt="Key Hammer ×${h.x}"><span class="badge key">×${h.x}</span>` : `<img src="${HAMMER[h.pow].img}" alt="${HAMMER[h.pow].name}"><span class="badge">${h.pow}</span>`;
const miniH = h => `<div class="mini"><img ${h.key ? 'class="keyimg" ' : ''}src="${h.key ? SYM.key : HAMMER[h.pow].img}" alt=""><span class="mb ${h.key ? 'key' : ''}">${h.key ? '×' + h.x : h.pow}</span></div>`;
const miniT = t => `<div class="mini"><img src="${TRE[t.t].img}" alt=""><span class="mb">${TRE[t.t].cost}</span></div>`;
function setCost(tr) { const c = tCells[tr.i].querySelector('.cost'); c.outerHTML = costHTML(tr.t, tr.dmg); }

/* ---------- spin drop: symbols tumble down each column like reels ---------- */
const GHOSTS = ['h1', 'h2', 'h3', 'h4', 'h5', 'key', 'p1', 'p2', 'p3', 'p4', 'p5', 'scatter'].map(k => SYM[k]);
async function dropBoard(grid, cells, fill) {
  const gw = grid.clientWidth, gh = grid.clientHeight, cw = gw / 5, jobs = [];
  for (let c = 0; c < 5; c++) { const delay = c * 110;
    for (let g = 0; g < 4; g++) { const im = document.createElement('img'); im.className = 'ghost'; im.src = GHOSTS[Math.floor(Math.random() * GHOSTS.length)];
      Object.assign(im.style, { left: (c * cw + cw * .2) + 'px', width: cw * .6 + 'px', top: '0px' }); grid.appendChild(im);
      jobs.push(anim(im, [{ transform: `translateY(${-gh * .45}px)` }, { transform: `translateY(${gh * 1.05}px)` }], { duration: 300, delay: delay + g * 75, easing: 'linear', fill: 'both' }).finished.then(() => im.remove())); }
    for (let r = 0; r < 3; r++) { const i = r * 5 + c; if (!fill[i]) continue; const cell = cells[i];
      jobs.push(wait(delay + 300 + (2 - r) * 40).then(() => { cell.innerHTML = fill[i]; sfx('drop');
        return all(...[...cell.children].map(el => anim(el, [{ transform: el.tagName === 'IMG' ? `translateY(${-gh * .6}px)` : 'translateY(-20px)', opacity: 0 }, { transform: 'translateY(6%)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-in' }).finished)); })); } }
  await all(...jobs);
}

/* ---------- multiplier boxes: Key Hammer carries its multiplier and flies into the next box ---------- */
async function keyToBox(k, cell, x) {
  const slot = slots[k], to = elToStage(slot), img = cell.querySelector('img'), from = elToStage(cell), w = sizeOf(img); R.boxes.push(x);
  cell.classList.add('keyon'); sfx('key'); await wobble(img, 300);
  const ham = sprite(img.src, from, w, [255, 214, 110]), tag = document.createElement('div'); tag.className = 'multfly'; tag.textContent = '×' + x;
  Object.assign(tag.style, { left: from.x + 'px', top: from.y + 'px', transform: 'translate(-50%,-50%)' }); GS.appendChild(tag);
  img.style.opacity = 0; cell.querySelector('.badge').style.opacity = 0;
  const dx = to.x - from.x, dy = to.y - from.y, mid = `${dx / 2}px,${Math.min(0, dy) - 90}px`;
  trail(from, to, 16, [255, 214, 110]);
  const a1 = anim(ham, [{ transform: tf(0, 0, 1, 0) }, { transform: `translate(-50%,-50%) translate(${mid}) rotate(-200deg) scale(1.35)`, offset: .5 }, { transform: tf(dx, dy, .8, -360) }], { duration: 620, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).finished;
  anim(tag, [{ transform: 'translate(-50%,-50%) translate(34px,26px) scale(.9)' }, { transform: `translate(-50%,-50%) translate(${mid}) translate(40px,20px) scale(1.25)`, offset: .5 }, { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(1)` }], { duration: 620, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
  await a1; ham.remove(); tag.remove();
  slot.innerHTML = `<b>×${x}</b>`; slot.classList.add('on'); sfx('box'); sparks(to, 18, 1, .8, [255, 230, 150]); blob(to, 110, [255, 214, 110], 700);
  anim(slot, [{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
  const cur = $('#curMult'); cur.textContent = '×' + Math.min(15, R.boxes.reduce((a, b) => a + b, 0));
  anim(cur, [{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 450, easing: 'ease-out' });
  img.style.opacity = ''; cell.querySelector('.badge').style.opacity = ''; cell.classList.remove('keyon');
  await wait(260);
}

/* ---------- hammer moves ---------- */
function setPower(v) { $('#power').textContent = v; }
async function wobble(img, ms = 320) { await anim(img, [{ transform: 'scale(1)' }, { transform: 'scale(.88,1.1) rotate(-10deg)', offset: .33 }, { transform: 'scale(.92,1.06) rotate(8deg)', offset: .66 }, { transform: 'scale(1)' }], { duration: ms, easing: 'ease-in-out' }).finished; }
// attack hammer: grows big with a glow (no spinning), glides over, winds up and swings head first into the prize.
// art rotated IMPACT° puts the striking face down; WIND is the wind-up tilt before the swing.
const IMPACT = -135, WIND = 22, BIGS = 1.9;
const thH = el => el.getBoundingClientRect().height / SC;
// anticipation (video ref): rays + glow flare behind the hammer, the hammer swells and brightens, then it leaves the cell
async function anticipate(cell, img, c) {
  const r = document.createElement('div'); r.className = 'antic'; r.style.setProperty('--c', rgba(c, .85)); cell.appendChild(r);
  anim(r, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.1) rotate(25deg)', offset: .45 },
    { opacity: .9, transform: 'translate(-50%,-50%) scale(.95) rotate(40deg)', offset: .7 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(1.25) rotate(60deg)' }], { duration: 700, easing: 'ease-out', fill: 'forwards' }).finished.then(() => r.remove());
  sparks(elToStage(cell), 8, 1.4, .45, c);
  await anim(img, [{ transform: 'scale(1)', filter: 'drop-shadow(0 4px 5px rgba(0,0,0,.55))' },
    { transform: 'scale(1.32)', filter: `drop-shadow(0 0 4px #fff) drop-shadow(0 0 16px ${rgba(c, 1)}) brightness(1.35)`, offset: .45 },
    { transform: 'scale(1.18)', filter: `drop-shadow(0 0 3px #fff) drop-shadow(0 0 12px ${rgba(c, 1)}) brightness(1.2)`, offset: .75 },
    { transform: 'scale(1.3)', filter: `drop-shadow(0 0 4px #fff) drop-shadow(0 0 18px ${rgba(c, 1)}) brightness(1.4)` }], { duration: 520, easing: 'ease-in-out' }).finished;
}
async function flyTo(hCell, tCell, c, pow) {
  const hImg = hCell.querySelector('img'), hc = elToStage(hCell), tc = elToStage(tCell), w = sizeOf(hImg), th = thH(tCell);
  const dx = tc.x - hc.x, dy = tc.y - hc.y, lift = -thH(hCell) * .35, ox = w * .3, hy = dy - th * .34, above = hy - w * 1.05;
  await anticipate(hCell, hImg, c);
  const ham = sprite(hImg.src, hc, w, c); ham.classList.add('glow'); hImg.style.opacity = 0; sparks(hc, 10, .6, .5, c); blob(hc, w * 1.2, c, 420);
  await anim(ham, [{ transform: tf(0, 0, 1.3, 0) }, { transform: tf(0, lift, BIGS, WIND * .4) }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1.25)', fill: 'forwards' }).finished;
  trail({ x: hc.x, y: hc.y + lift }, { x: tc.x + ox, y: tc.y + above - dy }, 12, c);
  await anim(ham, [{ transform: tf(0, lift, BIGS, WIND * .4) }, { transform: tf((dx + ox) / 2, Math.min(lift, above) - 50, BIGS * 1.04, WIND * .7), offset: .5 }, { transform: tf(dx + ox, above, BIGS, WIND) }], { duration: 340, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).finished;
  await anim(ham, [{ transform: tf(dx + ox, above, BIGS, WIND) }, { transform: tf(dx + ox, hy, BIGS * .9, IMPACT) }], { duration: 130, easing: 'cubic-bezier(.7,0,1,1)', fill: 'forwards' }).finished;
  const hit = { x: tc.x, y: tc.y - th * .12 }; shake(3 + Math.min(pow, 6), 240); blob(hit, w * (1.1 + Math.min(pow, 8) * .1), c, 650); sfx('slam', pow); window.charReact?.('hit', pow);
  await wait(40 + Math.min(pow, 8) * 14);
  anim(ham, [{ transform: tf(dx + ox, hy, BIGS * .9, IMPACT) }, { transform: tf(dx + ox, hy - 18, BIGS * .82, IMPACT + 10) }], { duration: 200, easing: 'ease-out', fill: 'forwards' });
  return { ham, hc, dx: dx + ox, hy: hy - 18, rot: IMPACT + 10, hImg };
}
async function hopTo(f, tCell, c, pow) { // carried power: the parked hammer lifts, winds up again and swings into the next treasure
  const { ham, hc } = f, tc = elToStage(tCell), th = thH(tCell), w = sizeOf(f.hImg), ox = w * .3, dx = tc.x - hc.x + ox, dy = tc.y - hc.y, hy = dy - th * .34, above = hy - w * 1.05;
  await anim(ham, [{ transform: tf(f.dx, f.hy, BIGS * .82, f.rot) }, { transform: tf((f.dx + dx) / 2, Math.min(f.hy, above) - 50, BIGS, WIND * .5), offset: .5 }, { transform: tf(dx, above, BIGS, WIND) }], { duration: 320, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).finished;
  await anim(ham, [{ transform: tf(dx, above, BIGS, WIND) }, { transform: tf(dx, hy, BIGS * .9, IMPACT) }], { duration: 130, easing: 'cubic-bezier(.7,0,1,1)', fill: 'forwards' }).finished;
  const hit = { x: tc.x, y: tc.y - th * .12 }; shake(3 + Math.min(pow, 6), 220); blob(hit, w * (1.1 + Math.min(pow, 8) * .1), c, 600); sfx('slam', pow); window.charReact?.('hit', pow); await wait(40 + Math.min(pow, 8) * 12);
  anim(ham, [{ transform: tf(dx, hy, BIGS * .9, IMPACT) }, { transform: tf(dx, hy - 18, BIGS * .82, IMPACT + 10) }], { duration: 200, easing: 'ease-out', fill: 'forwards' });
  f.dx = dx; f.hy = hy - 18; f.rot = IMPACT + 10; }
async function flyHome(f) { const { ham, dx, hy, hImg } = f;
  await anim(ham, [{ transform: tf(dx, hy, BIGS * .82, f.rot) }, { transform: tf(dx / 2, Math.min(0, hy) - 50, 1.3, f.rot / 2), offset: .5 }, { transform: tf(0, 0, 1, 0) }], { duration: 380, easing: 'cubic-bezier(.3,0,.7,1)', fill: 'forwards' }).finished;
  ham.remove(); hImg.style.opacity = ''; }

/* ---------- treasure hit: squash + bounce, soft halo flash, '-N' float ---------- */
function hitPrize(tCell, use, c) {
  const img = tCell.querySelector('img'), tc = elToStage(tCell), w = sizeOf(img);
  anim(img, [{ transform: 'none' }, { transform: 'translateY(7%) scale(1.18,.78)', offset: .2 }, { transform: 'translateY(-16%) scale(.9,1.14)', offset: .5 }, { transform: 'translateY(3%) scale(1.06,.95)', offset: .75 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
  const halo = document.createElement('div'); halo.className = 'halo'; tCell.appendChild(halo);
  anim(halo, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.5)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .3 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(1.15)' }], { duration: 620, easing: 'ease-out', fill: 'forwards' }).finished.then(() => halo.remove());
  ring(tc, w * 1.1, '#efe2ff', 420); sparks(tc, 12, 1.6, .7, [235, 220, 255]);
  const d = document.createElement('div'); d.className = 'pop sm'; d.textContent = '-' + use; d.style.left = (tc.x + w * .55) + 'px'; d.style.top = (tc.y - w * .2) + 'px'; GS.appendChild(d);
  anim(d, [{ opacity: 0, transform: 'translate(-50%,-20%) scale(.6)' }, { opacity: 1, transform: 'translate(-50%,-70%) scale(1.1)', offset: .25 }, { opacity: 0, transform: 'translate(-50%,-180%) scale(1)' }], { duration: 900, easing: 'ease-out', fill: 'forwards' }).finished.then(() => d.remove()); }
// running win counter: opened prizes fly into WIN as they open
let winShown = 0;
function countWin(to, ms = 400) { const el = $('#win'), from = winShown, t0 = performance.now(), dur = ms / SPEED; winShown = to;
  (function f(t) { const k = Math.min(1, (t - t0) / dur); el.textContent = fmt(from + (to - from) * k); if (k < 1) requestAnimationFrame(f); })(t0); }
function flyValue(from, text, then) { const to = elToStage($('#winBox')), d = document.createElement('div'); d.className = 'multfly'; d.textContent = text;
  Object.assign(d.style, { left: from.x + 'px', top: from.y + 'px' }); GS.appendChild(d);
  anim(d, [{ transform: 'translate(-50%,-50%) scale(1.3)', opacity: 1 }, { transform: `translate(-50%,-50%) translate(${(to.x - from.x) * .5}px,${(to.y - from.y) * .5 - 60}px) scale(1)`, opacity: 1, offset: .5 }, { transform: `translate(-50%,-50%) translate(${to.x - from.x}px,${to.y - from.y}px) scale(.55)`, opacity: .2 }], { duration: 620, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'forwards' })
   .finished.then(() => { d.remove(); anim($('#winBox'), [{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 220 }); then && then(); }); }

/* ---------- treasure opens ---------- */
async function openTreasure(tr) {
  const cell = tCells[tr.i], tc = elToStage(cell), img = cell.querySelector('img'), T = TRE[tr.t], w = sizeOf(img), V = valOf(tr);
  if (T.vault) { popText({ x: tc.x, y: tc.y - w * .9 }, 'VAULT ×' + tr.mul, true); sparks(tc, 30, 2, 1.2, [255, 230, 150]); await wait(500); }
  treAnim(tr, true); tr.open = true; sfx('open', V); cell.classList.add('open'); blob(tc, w * 1.5, [255, 225, 150], 700); coins(tc, Math.round(6 + Math.sqrt(V) * 4), .7); sparks(tc, 16, 1.4, .9, [255, 230, 160]);
  anim(img, [{ transform: 'none' }, { transform: 'translateY(-30%) scale(1.45)', offset: .28 }, { transform: 'translateY(5%) scale(1.12,.86)', offset: .5 },
    { transform: 'translateY(-10%) scale(.97,1.06)', offset: .66 }, { transform: 'translateY(2%) scale(1.03,.97)', offset: .82 }, { transform: 'none' }], { duration: 760, easing: 'ease-out' });
  const top = { x: tc.x, y: tc.y - w * .45 }; popText(top, V.toFixed(2) + '×');
  setTimeout(() => { coinsTo({ x: tc.x, y: tc.y - w * .3 }, Math.round(5 + Math.min(10, Math.sqrt(V) * 3))); flyValue({ x: tc.x, y: tc.y - w * .6 }, V.toFixed(2) + '×', () => { R.run += V; countWin(winBase + R.run * bet()); }); }, 380 / SPEED);
  const m = R.miniT.get(tr.i); m.insertAdjacentHTML('beforeend', '<span class="ok">✓</span>'); anim(m.lastChild, [{ transform: 'scale(0)' }, { transform: 'scale(1.4)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
  await wait(420);
}

/* ---------- one round ---------- */
async function spin() {
  if (busy) return;
  if (balance < bet()) { anim($('#balBox'), [{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 240 }); setAuto(false); return; }
  if (PREV_FEAT) { window.previewFeature('base'); window.syncFeatSel?.('base'); }   // a real spin / buy leaves preview feature mode
  busy = true; lockUI(true); if (auto) $('#autoTxt').textContent = autoLeft; balance -= bet(); $('#bal').textContent = fmt(balance); $('#win').textContent = fmt(0);
  winBase = 0; await playRound(outcome(), null);
  const ns = R.ns;
  if (ns >= 3) await runFeature(FEAT[ns]);
  busy = false; SPEED = TURBO[turbo - 1]; lockUI(false);
  if (auto) { autoLeft--; if (autoLeft <= 0 || (ns >= 3 && autoStopFeat)) setAuto(false); else { setAuto(true); setTimeout(() => { if (auto && !busy) spin(); }, 350 / SPEED); } }
}
let winBase = 0;
const VS_T = () => $('#gstage .vs-t');
async function featEntry(F) {   // entry scene: mode banner, "<MODE> START", the feature rules line. Tap / Space / 3.4 s
  const el = $('#featIntro');
  el.innerHTML = `<div class="fe"><img src="${SYM['bn_' + F.id] || SYM[F.th]}" alt=""><h2>${F.name.toUpperCase()} START</h2><p>${F.d}</p><small>TAP TO CONTINUE</small></div>`;
  el.hidden = false; sfx('big'); const box = el.firstChild;
  el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'both' });
  box.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: .7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 520, easing: 'ease-out', fill: 'both' });
  await new Promise(res => { const t = setTimeout(go, 3400); function go() { clearTimeout(t); el.removeEventListener('pointerdown', go); removeEventListener('keydown', ky, true); res(); }
    const ky = e => { if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); go(); } };
    setTimeout(() => { el.addEventListener('pointerdown', go); addEventListener('keydown', ky, true); }, 400); });
  await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, fill: 'forwards' }).finished; el.hidden = true; el.getAnimations().forEach(a => a.cancel());
}
// preview control: enter / leave feature mode without a spin (BG set, feature board, white eyes, eye + strike lightning)
let PREV_FEAT = null;
window.previewFeature = id => { if (busy) return false;
  const F = Object.values(FEAT).find(f => f.id === id);
  if (!F) { if (PREV_FEAT) { window.setBgMode?.('base'); GS.classList.remove('infeat'); window.GAME_FEAT = false; PREV_FEAT = null; window.placeAll?.(); } return true; }
  if (!PREV_FEAT) PREV_FEAT = VS_T().innerHTML;
  window.setBgMode?.(F.id); flash(); $('#featName').textContent = F.name.toUpperCase(); $('#featPerks').innerHTML = '';
  $('#featRound').textContent = `0 / ${F.rounds}`; $('#featWin').textContent = '0.00×';
  GS.classList.add('infeat'); window.GAME_FEAT = true; window.placeAll?.(); return true; };
async function runFeature(F, bought) {
  const mid = elToStage($('#vs')), t0 = VS_T().innerHTML; let total = 0; winBase = 0;
  window.setBgMode?.(F.id); flash(); shake(8);
  $('#featName').textContent = F.name.toUpperCase();
  const pl = (n, w) => `+${n} ${w}${n > 1 ? 'S' : ''}`;
  $('#featPerks').innerHTML = '';   // v35: feature board = title + round + feature win only
  const featUI = r => { $('#featRound').textContent = `${r} / ${F.rounds}`; $('#featWin').textContent = (total / bet()).toFixed(2) + '×'; };
  featUI(0); GS.classList.add('infeat'); window.GAME_FEAT = true; window.placeAll?.(); window.syncFeatSel?.(F.id);
  await featEntry(F);
  const vaultAt = Math.floor(Math.random() * F.rounds);
  for (let r = 0; r < F.rounds; r++) {
    featUI(r + 1);   // middle board keeps HAMMERS VS TREASURES; round info lives on the feature board
    await playRound(featOutcome(F, r === vaultAt), F); total += R.win; winBase = total; featUI(r + 1);
    await wait(350);
  }
  countWin(total, 500);
  window.charReact?.('featTotal');   // character win starts with the TOTAL banner
  if (total > 0) { coinsTo(mid, 18); await bannerWin('total', total); } else await popText(mid, 'FEATURE WIN ' + fmt(total), true);
  VS_T().innerHTML = t0; winBase = 0; window.setBgMode?.('base'); GS.classList.remove('infeat'); window.GAME_FEAT = false; PREV_FEAT = null; window.placeAll?.(); window.syncFeatSel?.('base');
  return total;
}
async function playRound(o, F) {
  R = { ...o, boxes: [], log: [], miniT: new Map(), miniH: new Map(), open: 0, run: 0, bet: bet(), feat: F?.name }; winShown = winBase;
  [...hCells, ...tCells].forEach(c => { c.innerHTML = ''; c.className = 'cell'; c.style.removeProperty('--c'); });
  $('#vsHam').innerHTML = ''; $('#vsTre').innerHTML = ''; $('#rule').hidden = false; setPower(0); $('#boost').textContent = 'BOOST ×1'; lockSlots();
  const hFill = Array(15).fill(null), tFill = Array(15).fill(null);
  o.ham.forEach(h => hFill[h.i] = hamHTML(h)); o.tre.forEach(t => { t.dmg = 0; t.fr = 0; tFill[t.i] = treHTML(t.t); }); o.sc.forEach(i => tFill[i] = scHTML());
  await all(dropBoard($('#hGrid'), hCells, hFill), wait(160).then(() => dropBoard($('#tGrid'), tCells, tFill)));
  await wait(250);
  // line up in the VS bar
  const atk = o.ham.filter(h => !h.key).sort((a, b) => a.pow - b.pow || a.i - b.i), keys = o.ham.filter(h => h.key).sort((a, b) => a.i - b.i);
  const tre = [...o.tre].sort((a, b) => valOf(a) - valOf(b) || a.i - b.i);
  $('#rule').hidden = true;
  for (const h of [...atk, ...keys]) { $('#vsHam').insertAdjacentHTML('beforeend', miniH(h)); const m = $('#vsHam').lastElementChild; R.miniH.set(h.i, m);
    anim(m, [{ opacity: 0, transform: 'translateY(-12px) scale(1.4)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' }); await wait(55); }
  for (const t of tre) { $('#vsTre').insertAdjacentHTML('beforeend', miniT(t)); const m = $('#vsTre').lastElementChild; R.miniT.set(t.i, m);
    anim(m, [{ opacity: 0, transform: 'translateY(12px) scale(1.4)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' }); await wait(55); }
  let power = atk.reduce((s, h) => s + h.pow, 0);
  for (let v = 1; v <= power; v++) { setPower(v); await wait(Math.max(12, 240 / power)); }
  // treasure boost
  $('#boost').textContent = 'BOOST ×' + o.boost;
  if (o.boost > 1) { const at = elToStage($('#boost')); popText({ x: at.x, y: at.y - 30 }, 'BOOST ×' + o.boost); sparks(at, 16, 1, .8, [255, 220, 120]); await wait(500); }
  // Ragnarok: box 1 opens by itself every round
  if (o.autoBox) { R.boxes.push(o.autoBox); const sl = slots[0]; sl.innerHTML = `<b>×${o.autoBox}</b>`; sl.classList.add('on'); const at = elToStage(sl); sparks(at, 18, 1, .8, [255, 140, 90]); blob(at, 110, [255, 140, 90], 700);
    $('#curMult').textContent = '×' + o.autoBox; R.log.push({ type: 'auto', x: o.autoBox }); await wait(500); }
  // key hammers → multiplier boxes (no treasure damage)
  for (const h of keys) { if (R.boxes.length > 2) break; const cell = hCells[h.i], k = R.boxes.length;
    await keyToBox(k, cell, h.x); cell.classList.add('spent'); R.miniH.get(h.i).classList.add('spent');
    R.log.push({ type: 'key', h: { i: h.i, x: h.x }, box: k + 1 }); }
  // attack hammers, weakest first; damage carries over
  let ti = 0;
  for (const h of atk) {
    if (ti >= tre.length) break;
    const cell = hCells[h.i], badge = cell.querySelector('.badge'), c = LV_COL[HAMMER[h.pow].tier]; let carry = h.pow, first = true, fly = null;
    cell.style.setProperty('--c', rgba(c, 1)); cell.classList.add('aim');
    while (carry > 0 && ti < tre.length) {
      const tr = tre[ti], tCell = tCells[tr.i], need = TRE[tr.t].cost - tr.dmg, use = Math.min(carry, need);
      tCell.style.setProperty('--c', rgba(c, 1)); tCell.classList.add('aim');
      if (first) fly = await flyTo(cell, tCell, c, h.pow); else await hopTo(fly, tCell, c, h.pow);
      hitPrize(tCell, use, c);
      const step = Math.max(40, Math.min(130, 900 / use)), tc = elToStage(tCell);
      for (let u = 0; u < use; u++) { sfx('tick', u); tr.dmg++; carry--; power--; setPower(power); badge.textContent = carry; setCost(tr); sparks(tc, 4, .6, .4, c); await wait(step); }
      tCell.classList.remove('aim');
      if (tr.dmg < TRE[tr.t].cost) treAnim(tr, false);
      R.log.push({ type: 'hit', h: { i: h.i, pow: h.pow }, t: { i: tr.i, t: tr.t }, v: valOf(tr), use, dmg: tr.dmg, cost: TRE[tr.t].cost, open: tr.dmg >= TRE[tr.t].cost });
      if (tr.dmg >= TRE[tr.t].cost) { await openTreasure(tr); ti++; }
      first = false;
    }
    if (fly) await flyHome(fly);
    cell.classList.remove('aim'); cell.classList.add('spent'); R.miniH.get(h.i).classList.add('spent'); badge.textContent = carry;
  }
  tre.filter(t => !t.open).forEach(t => { tCells[t.i].classList.add('closed'); R.miniT.get(t.i).classList.add('closed'); });
  // scatters
  let cache = 0; const ns = o.sc.length, tb = elToStage($('#tBoard')), mid = elToStage($('#vs'));
  if (ns === 2) { cache = 2; for (const i of o.sc) { const at = elToStage(tCells[i]); ring(at, 110, '#9fe6ff'); sparks(at, 18, 1, .8, [150, 230, 255]); }
    popText(tb, 'TWIN SCATTER CACHE 2.00×'); R.log.push({ type: 'cache', sc: [...o.sc] }); await wait(900); }
  // award
  const opened = tre.filter(t => t.open).reduce((s, t) => s + valOf(t), 0), box = R.boxes.length ? Math.min(15, R.boxes.reduce((a, b) => a + b, 0)) : 1;
  const raw = (opened + cache) * o.boost * box, settled = Math.min(MAX_WIN, Math.floor(raw * 10 + .5 + 1e-9) / 10);
  R.opened = opened; R.cache = cache; R.box = box; R.raw = raw; R.bet = bet(); R.win = settled * bet();
  await wait(300); if (R.win > 0) coinsTo(mid, Math.round(8 + Math.min(16, settled * 2))); countWin(winBase + R.win, 600);
  if (settled >= BIG_X) { flash(); shake(10); await bannerWin(settled >= MEGA_X ? 'seq' : 'big', R.win); }
  if (settled < BIG_X) window.charReact?.('roundEnd', settled);   // v83: end of round -> attack (won) / miss (no win); big wins use the win banner
  // v36: no WIN / NO WIN text after a round
  balance += R.win; $('#bal').textContent = fmt(balance);
  if (ns >= 3) { const f = FEAT[ns]; await popText(tb, `${ns} SCATTERS · ${f.name.toUpperCase()}`, true); R.feature = f.rounds; }
  if (R.win > 0) sfx(settled >= 10 ? 'big' : 'win');
  R.settled = settled; R.ns = ns; HIST.push(snap(R)); if (HIST.length > 100) HIST.shift(); roundNo++;
}

/* ---------- settings (persisted) ---------- */
const ST = { sfx: false, music: false, speed: 1, space: true, intro: false };
try { Object.assign(ST, JSON.parse(localStorage.getItem('ah-settings') || '{}')); } catch (e) {}
const saveST = () => { try { localStorage.setItem('ah-settings', JSON.stringify(ST)); } catch (e) {} };

/* ---------- bottom bar ---------- */
function lockUI(on) { ['#betDn', '#betUp', '#buy', '#menu'].forEach(q => $(q).disabled = on); if (!on) setBet(); }
function setBet() { $('#bet').textContent = fmt(bet()); $('#betDn').disabled = betIx === 0 || busy; $('#betUp').disabled = betIx === BETS.length - 1 || busy; }
$('#betDn').addEventListener('click', () => { if (betIx > 0) { betIx--; setBet(); sfx('click'); } });
$('#betUp').addEventListener('click', () => { if (betIx < BETS.length - 1) { betIx++; setBet(); sfx('click'); } });
let autoLeft = 0, autoN = 25, autoStopFeat = true;
function setAuto(on) { auto = on; if (!on) autoLeft = 0; const b = $('#auto'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
  $('#autoTxt').textContent = on ? autoLeft : 'AUTO'; $('#autoLbl').hidden = !on; b.setAttribute('aria-label', on ? `Stop autoplay, ${autoLeft} rounds left` : 'Autoplay'); }
function showAuto() { sfx('click');
  openDlg('AUTOPLAY', `<div class="ap"><h4>NUMBER OF ROUNDS</h4><div class="ap-n">${[10, 25, 50, 100, 250, 500].map(n => `<button type="button" data-n="${n}" aria-pressed="${n === autoN}">${n}</button>`).join('')}</div>
    <label class="ap-c"><input type="checkbox" id="apStop" ${autoStopFeat ? 'checked' : ''}><span class="apbox" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>STOP WHEN A FEATURE STARTS</label>
    <button type="button" class="go" id="apGo">START AUTOPLAY</button></div>`, 780);
  $('#dlgBody').querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => { autoN = +b.dataset.n; sfx('click'); $('#dlgBody').querySelectorAll('[data-n]').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  $('#apStop').addEventListener('change', e => autoStopFeat = e.target.checked);
  $('#apGo').addEventListener('click', () => { closeDlg(); autoLeft = autoN; setAuto(true); if (!busy) spin(); }); }
$('#auto').addEventListener('click', () => { if (auto) setAuto(false); else showAuto(); });
const TURBO = [1, 1.8, 3], SPEED_NAME = ['Normal', 'Turbo', 'Super'];
function setSpeed(l) { turbo = l; ST.speed = l; saveST(); if (!busy) SPEED = TURBO[l - 1]; const b = $('#turbo'); b.className = 'gbox tbtn l' + l; $('#turboTxt').textContent = l === 1 ? 'TURBO' : '×' + TURBO[l - 1]; $('#turboLbl').hidden = l === 1;
  b.querySelectorAll('.lv i').forEach((d, k) => d.classList.toggle('on', k < l)); b.setAttribute('aria-label', 'Game speed: ' + SPEED_NAME[l - 1]); }
$('#turbo').addEventListener('click', () => { setSpeed(turbo % 3 + 1); sfx('click'); });
function rush() { SPEED = Math.max(SPEED, 4.5); }          // Spin / Space during a round speeds the rest of it up
function press() { if (WB?.active) return WB.skip(); if (busy) return rush(); if (auto) return setAuto(false); spin(); }
$('#spin').addEventListener('click', () => { if (auto) { setAuto(false); return; } press(); });
addEventListener('keydown', e => { if (e.code === 'Space' && ST.space && $('#dlgWrap').hidden && $('#intro').hidden && !/BUTTON|INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && GS.offsetParent) { e.preventDefault(); press(); } });
$('#buyImg').src = SYM.scatter;

/* ---------- sound: small WebAudio synth (no audio files), off by default ---------- */
let AC = null, musicNode = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, dur, type = 'sine', vol = .15, when = 0, slide = 0) { const a = ac(); if (!a) return; const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02); }
function sfx(n, v = 0) { if (!ST.sfx) return;
  if (n === 'slam') { tone(90, .25, 'sine', .35, 0, .4); tone(160 + v * 8, .12, 'square', .06); }
  else if (n === 'tick') tone(620 + v * 40, .06, 'triangle', .08);
  else if (n === 'open') { [784, 988, 1319].forEach((f, k) => tone(f, .22, 'triangle', .12, k * .06)); }
  else if (n === 'key') tone(440, .35, 'sine', .1, 0, 2.2);
  else if (n === 'box') { tone(523, .3, 'triangle', .12); tone(784, .4, 'triangle', .1, .08); }
  else if (n === 'win') { [523, 659, 784, 1047].forEach((f, k) => tone(f, .25, 'triangle', .12, k * .08)); }
  else if (n === 'big') { [523, 659, 784, 1047, 1319, 1568].forEach((f, k) => tone(f, .35, 'triangle', .13, k * .09)); }
  else if (n === 'drop') tone(300, .05, 'triangle', .04, 0, .6);
  else if (n === 'click') tone(880, .04, 'square', .04); }
function setMusic(on) { const a = on ? ac() : AC; if (!a) return;
  if (on && !musicNode) { const g = a.createGain(); g.gain.value = .035; const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(g).connect(a.destination);
    const chords = [[146.8, 220, 293.7], [130.8, 196, 261.6], [110, 164.8, 220], [123.5, 185, 246.9]]; let k = 0, oscs = [];
    const play = () => { oscs.forEach(o => { try { o.stop(a.currentTime + 1.5); } catch (e) {} }); const t = a.currentTime;
      oscs = chords[k++ % 4].flatMap(f => [0, 4].map(dt => { const o = a.createOscillator(), e = a.createGain(); o.type = 'sine'; o.frequency.value = f; o.detune.value = dt;
        e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(.5, t + 1.2); e.gain.exponentialRampToValueAtTime(0.0001, t + 4.6); o.connect(e).connect(lp); o.start(t); o.stop(t + 4.8); return o; })); };
    play(); musicNode = { g, timer: setInterval(play, 4000) }; }
  else if (!on && musicNode) { clearInterval(musicNode.timer); musicNode.g.disconnect(); musicNode = null; } }

/* ---------- dialogs ---------- */
let lastFocus = null;
function openDlg(title, html, w = 720) { lastFocus = document.activeElement; $('#dlgT').textContent = title; $('#dlgBody').innerHTML = html; $('#dlgWrap .dlg').style.setProperty('--w', w + 'px'); $('#dlgWrap').hidden = false; $('#dlgX').focus(); }
function closeDlg() { $('#dlgWrap').hidden = true; if (lastFocus) lastFocus.focus(); }
$('#dlgX').addEventListener('click', closeDlg);
$('#dlgWrap').addEventListener('click', e => { if (e.target.id === 'dlgWrap') closeDlg(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#dlgWrap').hidden) { e.stopImmediatePropagation(); closeDlg(); } }, true);
const ICON = { sfx: '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  music: '<path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  speed: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>', space: '<rect x="2" y="8" width="20" height="9" rx="2"/><path d="M6 13h12"/>',
  intro: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', round: '<path d="M4 6h16M4 12h16M4 18h10"/>' };
const row = (k, label, ctrl) => `<div class="set"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg><b>${label}</b>${ctrl}</div>`;
const tog = k => `<button class="tog" role="switch" type="button" data-k="${k}" aria-checked="${ST[k]}">${ST[k] ? 'ON' : 'OFF'}</button>`;
$('#menu').addEventListener('click', () => { sfx('click');
  openDlg('MENU', row('sfx', 'SOUND EFFECTS', tog('sfx')) + row('music', 'MUSIC', tog('music')) +
    row('speed', 'GAME SPEED', `<div class="seg">${SPEED_NAME.map((n, k) => `<button type="button" data-sp="${k + 1}" aria-pressed="${turbo === k + 1}">${n.toUpperCase()}</button>`).join('')}</div>`) +
    row('space', 'SPACEBAR', tog('space')) + row('intro', 'INTRO SCREEN', tog('intro')) +
    row('round', 'ROUND HISTORY', `<button class="linkbtn" type="button" id="toRound">DETAILS</button>`), 700);
  $('#dlgBody').querySelectorAll('.tog').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; ST[k] = !ST[k]; saveST();
    b.setAttribute('aria-checked', ST[k]); b.textContent = ST[k] ? 'ON' : 'OFF'; if (k === 'music') setMusic(ST.music); if (k === 'sfx' && ST.sfx) sfx('click'); }));
  $('#dlgBody').querySelectorAll('[data-sp]').forEach(b => b.addEventListener('click', () => { setSpeed(+b.dataset.sp);
    $('#dlgBody').querySelectorAll('[data-sp]').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  $('#toRound').addEventListener('click', () => showRound()); });
const HIST = []; let roundNo = 1;
const snap = r => ({ feat: r.feat, n: roundNo, bet: r.bet, boost: r.boost, box: r.box, boxes: [...r.boxes], log: r.log, opened: r.opened, cache: r.cache, raw: r.raw, settled: r.settled, win: r.win, ns: r.ns, feature: r.feature });
const rc = i => `ROW:${Math.floor(i / 5) + 1} COL:${i % 5 + 1}`;
const xf = v => v.toFixed(2) + '×';
function rdRow(e) {
  if (e.type === 'hit') { const H = HAMMER[e.h.pow], T = TRE[e.t.t];
    return `<div class="rd-r"><div class="rd-s"><span class="rd-i"><img src="${H.img}" alt=""><i>${e.h.pow}</i></span><div><b>${H.name.replace(' Hammer', '').toUpperCase()}</b><small>${rc(e.h.i)}</small></div></div>
      <div class="rd-s"><span class="arr">→</span><span class="rd-i"><img src="${T.img}" alt=""><i class="d">◆ ${T.cost}</i></span><div><b>${T.name.toUpperCase()}</b><small>${rc(e.t.i)}</small></div></div>
      <div class="rd-u">−${e.use}</div><div class="rd-res">${e.open ? `<small class="ok">✓ OPEN</small><b>${xf(e.v ?? T.v)}</b>` : `<small>HIT</small><b class="w">${e.dmg}/${e.cost}</b>`}</div></div>`; }
  if (e.type === 'key') return `<div class="rd-r"><div class="rd-s"><span class="rd-i"><img src="${SYM.key}" alt=""><i>×${e.h.x}</i></span><div><b>KEY</b><small>${rc(e.h.i)}</small></div></div>
      <div class="rd-s"><span class="arr">→</span><div><b>BOX ${e.box}</b><small>MULTIPLIER</small></div></div><div class="rd-u n">—</div><div class="rd-res"><small class="ok">✓ UNLOCK</small><b>×${e.h.x}</b></div></div>`;
  if (e.type === 'auto') return `<div class="rd-r"><div class="rd-s"><div><b>RAGNAROK</b><small>AUTOMATIC BOX</small></div></div><div class="rd-s"><span class="arr">→</span><div><b>BOX 1</b><small>MULTIPLIER</small></div></div><div class="rd-u n">—</div><div class="rd-res"><small class="ok">✓ UNLOCK</small><b>×${e.x}</b></div></div>`;
  if (e.type === 'cache') return `<div class="rd-r"><div class="rd-s"><span class="rd-i"><img src="${SYM.scatter}" alt=""></span><div><b>2 SCATTERS</b><small>${e.sc.map(rc).join(' · ')}</small></div></div>
      <div class="rd-s"><span class="arr">→</span><div><b>TWIN CACHE</b><small>NOT STRUCK</small></div></div><div class="rd-u n">—</div><div class="rd-res"><small class="ok">✓ PAY</small><b>2.00×</b></div></div>`;
  return ''; }
function showRound(k = HIST.length - 1) {
  if (!HIST.length) return openDlg('ROUND DETAILS', '<p>Spin to play a round.</p>', 600);
  k = Math.max(0, Math.min(HIST.length - 1, k)); const r = HIST[k], tw = r.settled;
  openDlg('ROUND DETAILS', `<div class="rd">
    <div class="rd-nav"><button type="button" class="cb sm" id="rdPrev" aria-label="Older round" ${k ? '' : 'disabled'}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
      <span>ROUND ${r.n} <small>(${k + 1} OF ${HIST.length} KEPT)</small></span>
      <button type="button" class="cb sm" id="rdNext" aria-label="Newer round" ${k < HIST.length - 1 ? '' : 'disabled'}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
    <div class="rd-head"><span>${r.feat ? r.feat.toUpperCase() : 'BASE GAME'} · BET ${fmt(r.bet)}</span><b>TOTAL WIN ${xf(tw)}</b></div>
    <h4>${r.feat ? 'FREE ROUND' : 'BASE SPIN'}</h4>
    <div class="rd-tiles"><div><small>BOOST</small><b>×${r.boost}</b></div><div><small>BOXES</small><b>×${r.box}${r.boxes.length > 1 ? ` <em>(${r.boxes.map(b => '×' + b).join(' + ')})</em>` : ''}</b></div><div class="hl"><small>ROUND WIN</small><b>${xf(tw)}</b></div></div>
    <p class="rd-note">Each row is one hit, weakest hammer first. The hammer badge is its power; the ◆ badge is the power a treasure needs to open. Power a treasure did not need CARRIES ON to the next treasure. ROW and COL give the cell on the board, counted from the top left.</p>
    <div class="rd-t"><div class="rd-h"><span>HAMMER</span><span>TARGET</span><span>POWER USED</span><span>RESULT</span></div>
      ${r.log.map(rdRow).join('') || '<div class="rd-r empty">No hammer reached a treasure this round.</div>'}</div>
    <div class="rd-f"><div><span><small>TREASURES</small><b>${xf(r.opened)}</b></span>${r.cache ? `<i>+</i><span><small>CACHE</small><b>${xf(r.cache)}</b></span>` : ''}<i>×</i><span><small>BOOST</small><b>×${r.boost}</b></span><i>×</i><span><small>BOXES</small><b>×${r.box}</b></span></div>
      <b class="eq">= ${xf(tw)}${r.win ? ` <small>(${fmt(r.win)})</small>` : ''}</b></div>
    ${Math.abs(r.raw - tw) > 1e-9 ? `<p class="rd-note">Exact ${r.raw.toFixed(3)}× is settled to the nearest 0.1× bet.</p>` : ''}
    ${r.feature ? `<p class="rd-note">${r.ns} scatters landed: a ${r.feature}-round feature started.</p>` : ''}</div>`, 1060);
  $('#rdPrev').addEventListener('click', () => showRound(k - 1)); $('#rdNext').addEventListener('click', () => showRound(k + 1)); }
$('#winBox').addEventListener('click', () => { if (!busy) { sfx('click'); showRound(); } });
function showRules(tab = 'play') {
  openDlg('GAME RULES', `<div class="tabs" role="tablist">${RULES.map(([k, n]) => `<button type="button" role="tab" data-t="${k}" aria-selected="${k === tab}">${n}</button>`).join('')}</div>
    <div class="rules" role="tabpanel" id="rulesBody">${RULES.find(r => r[0] === tab)[2]()}</div>`, 900);
  $('#dlgBody').querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { $('#dlgBody').querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-selected', x === b));
    $('#rulesBody').innerHTML = RULES.find(r => r[0] === b.dataset.t)[2](); $('#dlgBody').scrollTop = 0; })); }
$('#info').addEventListener('click', () => { sfx('click'); showRules(); });
$('#buy').addEventListener('click', () => { if (busy) return; sfx('click');
  openDlg('BUY FEATURE', `<div class="bgrid">${[3, 4, 5, 6].map(n => { const F = FEAT[n], cost = bet() * F.price;
    return `<div class="bcard"><img src="${SYM[F.th]}" alt=""><div class="bc-t"><b>${F.name.toUpperCase()}</b><small>${F.d}</small></div>
      <button type="button" class="bbuy" data-f="${n}" ${balance < cost ? 'disabled' : ''}>${fmt(cost)}<small>${F.price}× BET</small></button></div>`; }).join('')}</div>`, Math.round(GW * .9));
  $('#dlgBody').querySelectorAll('.bbuy').forEach(b => b.addEventListener('click', async () => { const F = FEAT[b.dataset.f], cost = bet() * F.price;
    if (busy || balance < cost) return; closeDlg(); setAuto(false);
    if (PREV_FEAT) { window.previewFeature('base'); window.syncFeatSel?.('base'); }   // a real spin / buy leaves preview feature mode
    busy = true; lockUI(true); balance -= cost; $('#bal').textContent = fmt(balance); $('#win').textContent = fmt(0); winShown = 0;
    await runFeature(F, true); busy = false; SPEED = TURBO[turbo - 1]; lockUI(false); })); });

/* ---------- intro screen ---------- */
function showIntro() { const el = $('#intro');
  el.innerHTML = `<div class="dlg" style="--w:820px" role="dialog" aria-modal="true" aria-labelledby="introT"><div class="dlg-tab"><h3 id="introT">ASGARDIAN HAMMER</h3></div>
    <div class="cards"><div class="card"><img src="${SYM.h2}" alt=""><br>Hammers strike from weakest to strongest. Leftover power carries on.</div>
    <div class="card"><img src="${SYM.key}" alt=""><br>Key Hammers fly their ×2–×5 into the multiplier boxes.</div>
    <div class="card"><img src="${SYM.scatter}" alt=""><br>2 scatters pay 2.00×. 3 or more start a feature.</div></div>
    <button class="go" type="button" id="introGo">CONTINUE</button></div>`;
  el.hidden = false; $('#introGo').focus(); $('#introGo').addEventListener('click', () => { el.hidden = true; if (ST.music) setMusic(true); }); }

/* ---------- first frame: a sample board ---------- */
lockSlots();
(function () { const ham = [{ i: 1, pow: 1 }, { i: 6, pow: 1 }, { i: 3, pow: 3 }, { i: 9, key: true, x: 3 }, { i: 12, pow: 6 }], tre = [{ i: 5, t: 'c' }, { i: 7, t: 'b' }, { i: 13, t: 'r' }]; R = { ham, tre, sc: [11] };
  ham.forEach(h => hCells[h.i].innerHTML = hamHTML(h)); tre.forEach(t => tCells[t.i].innerHTML = treHTML(t.t)); tCells[11].innerHTML = scHTML();
  $('#rule').hidden = false; })();
setBet(); setSpeed(ST.speed || 1); sizeFx(); if (ST.intro) showIntro();
addEventListener('pointerdown', () => { if (ST.music && !musicNode) setMusic(true); }, { once: true });
window.GAME = { spin: () => press(), get busy() { return busy; },
  addBalance: n => { balance += n; $('#bal').textContent = fmt(balance); $('#bal').animate([{ color: '#7dff9a' }, { color: '' }], { duration: 700 }); },
  winDemo: k => bannerWin(k, bet() * ({ big: 25, mega: 62.5, seq: 75.4, total: 248.6 }[k] || 25)) };
})();
