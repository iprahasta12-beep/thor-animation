# thor-animation · Spine 4.3 + PixiJS preview

| folder | what |
|---|---|
| `spine/` | **Spine source.** `thor.json` (4.3.26) + `images/`. Spine 4.3 → Import Data → `spine/thor.json`, images folder `spine/images/` → Save As `thor.spine`. After that the Spine project is the master. |
| `export/` | **Game files.** `thor.json` + `thor.atlas` + `thor.png` / `thor2.png` (straight alpha). For spine-pixi-v8 / spine-unity **4.3** runtime. |
| `preview/` | **Offline preview.** Double-click `preview/index.html`. Runtime: spine-pixi-v8 4.3.13 + Pixi v8 (in `lib/`). |
| `tools/` | `spine_anim.py` (keys + validate), `thor_anims.py` (key spec), `add_fx2.py` (FX bones/slots + blink mesh), `pack_atlas.py`, `bake_preview.py`. |
| `fx_source/` | Your hammer GIF and eye GIF, as delivered. |

## v42
- Treasures follow prize_level_1..5 art in prize order: Coin Pouch 0.40× (p1), Gold Stack 1.80× (p2), Ruby Chest 6× (p3), Amethyst Vault 22× (p4), Diamond Vault 60× (p5). Names updated in boards, rules table, examples, feature text.

## v41
- Settings menu fixed for portrait: toggles, speed buttons and Details sized in em of the dialog text size (scale with it, no overflow); Game Speed buttons on their own row; ON/OFF label clear of the knob.

## v40
- Game rules title tab no longer clipped (same tab style as Buy Feature); dialog keeps fixed size, body scrolls.
- All dialog body text (rules, settings, buy, autoplay, round details) uses one size `--dfs` = max(18px, 14px / canvas scale) → 14 px on screen minimum. Headings, buy prices/names and autoplay counts stay larger.

## v39
- Buy cards: equal height in every row/layout, price buttons pinned to the card bottom (aligned).

## v38
- Buy dialog: 90 % of canvas width; card text centred; on-screen text ≥ 14 px (css var `--sc` = canvas scale, sizes use max(stage px, 14px / --sc)); button = price on top (big) + "N× BET" below (14 px), no BUY word; prototype-odds line removed.

## v37
- TOTAL WIN: coin fountain pivot = top (mouth) of the coin pouch (fountain [0,150]); fountain coins spawn behind the pouch so they rise out of it; pouch landing burst uses the same point.

## v36
- Right panel removed. Top tool bar: Landscape / Portrait, Expand, Test balance (+10K / +100K / +1M) for buying features.
- Game rules dialog: one fixed size on every tab (content scrolls inside).
- No WIN / NO WIN text after a round.
- Portrait: title stays on top in feature mode too (feature board 500×170 beside it). Multiplier panel 1000×170 (shorter), slots stretch to the CURRENT box height, MULTIPLIER heading 30 px like the board titles.

## v35
- Buy dialog = 70 % of the canvas width (both layouts).
- Win banners: width (no rays) up to 500 px, default 500; panel slider 250–500 (localStorage `ah-win3`).
- Feature board: title inside the box + ROUND + FEATURE WIN only (perks removed). Landscape panel 300×150, multiplier + board stack re-centred (mult y 389, feat y 735); portrait 1000×130.

## v34
- Win banner layout re-measured from the reference sheet (BIG / MEGA / TOTAL): text, flags, rod, frame, gems, hammers, ribbon, pile, pouch placed and sized to match. Parts trimmed to their art before use.
- Banner width (without rays) = 350 px max on the stage; panel slider "Width" 200–350 (localStorage `ah-win2`).
- Autoplay "Stop when a feature starts" checkbox fixed (class clashed with the bar's `.gbox` after popups moved into the canvas). Round-details nav buttons guarded too.

## v33
- Win banner art in: `win_source/` (parts zip + flag, rod, FX sheet uploads) → `python3 tools/prep_winparts.py` → `preview/win_assets.js`.
  White backgrounds removed (flag, rod); FX sheet (glow, star12, sparkle, streak, burst — peak frame each) turned into additive light with white-hot cores.
- Hammer entry = anticipation from the video: rays + glow flare behind the hammer, hammer swells ×1.3 and brightens (0.5 s), then glides (no spin) and swings into the prize.
- Board titles: upright stacked letters (H/A/M/M/E/R/S).
- Banner timing uses up to 0.1 s steps so slow machines still finish the outro.

## v32
- Left panel removed: canvas + right panel only. Character idle = `idle_grip` (animations.js `idle`).
- Right panel: Background FX section replaced by **Win banners** controller (Big / Mega / Total / Big→Mega, Skip/outro, Overlay %, Size px; saved in localStorage `ah-win`).
- Win banners = port of the "Asgardian Win Banners" artifact (`preview/winbanner.js`), own transparent Pixi layer inside the game canvas.
  Game: round ≥ 15× bet → BIG (≥ 40× → BIG→MEGA); every feature end → TOTAL WIN. Click / Space / Spin = finish count → outro.
  Art: `preview/win_assets.js` from `python3 tools/import_winbanner.py "<artifact>.html" preview/win_assets.js` (or a zip/folder of parts). Without it: drawn stand-ins.
- Coins fly into WIN on every treasure opened and on every round award.
- Attack hammer: grows ×1.9 with glow, no spinning — wind-up tilt then swing head-first; impact + prize hit unchanged.
- Vertical HAMMERS / TREASURES titles on both boards (both layouts).
- Middle list: treasures not opened grey out (grayscale, 50 %).
- Feature entry scene: mode banner (`game_assets/banners/<mode>.png` → `bn_<mode>`), "<MODE> START", rules line. Tap / Space / 3.4 s.
- All popups (menu, info, buy, autoplay, round details, intro) now inside the game canvas.

## v31
- Feature start particle burst removed: normal particle count from round 1 (`burst` option still supported in bgfx.js, unused).

## v30
- Middle board keeps HAMMERS VS TREASURES during feature (round info on feature board only).
- Particles: full opacity, rise bottom → top, fade in at bottom, vanish at top (all modes).
- Feature start: ×3 particle burst (extra motes spread over area, die off as they reach the top).
- Feature darkness default 15 %. Storage key → `spv13_` so new defaults load.
- Portrait: HAMMERS / TREASURES tabs removed; info + settings centred on Buy row (CSS specificity fix); stack re-spaced, no overlaps (feat 116, mult 312, hBoard 659, vs 1001, tBoard 1344).

## v29
- Particles: mixed size 1.2–4 px, opacity 70–100 % (all modes).
- Landscape base: multiplier centred vertically on board area (y 480).
- Landscape feature: multiplier + feature board stack centred (mult y 338, feat y 741). `placeAll` now global → feature layout applies.
- Feature fog behind platform: thinner (h 60/50), more visible (alpha 0.55/0.45).
- Lightning: 3 new sheets (4×3, 12 frames) → `tools/prep_bolts.py` → `bolt{1,2,3}_{red,blue}.webp`. Clean alpha (haze < 6 % dropped, white core kept, soft halo, feathered cell edges).
  Flipbook `texs: [...]` = random sheet per strike + random flip + x jitter. Thunderstrike/Stormbreaker blue, Ragnarok red, Godhammer none.
- Old sprite_bw/rag/sb sheets moved to `bgfx_source/unused/`.
- Test hook: `fxStrike()` in console fires all bolts of current mode.

## v28
- Landscape: title above Thor (300, 112), Thor feet 935 ×0.43. Middle VS bar 1.5× taller (150 px; boards re-spaced).
- Feature modes: small fog + particles + rain now BEHIND the platform; particles only around the tree, one size (2.2 px), random
  opacity. Lightning / ray sheets cleaned (`tools/clean_fx.py`): no box / haze, feathered frame edges.
- Buy dialog: 4 small cards in one row (no scrolling in landscape; 2×2 on tall screens).
- Portrait: feature board replaces the title during a feature (scene.js `placeFeat`); bar = one panel, Spin inside, even spacing.

## v27
- Skies: new clean `sky_sb` / `sky_gh` / `sky_rag` (no painted bolts) for the 3 modes.
- Lightning in Thunderstrike + Stormbreaker = Ragnarok bolt sheet recoloured white-blue (`sprite_bw`, thinner); left + right.
- Feature darkness: dark overlay over the scene in every feature mode, slider "Feature darkness opacity" (default 35 %).
- Thunderstrike rain: 300 streaks, brighter, wider. Particles per mode (mixed sizes 1.5–7 px, soft halo): blue (Thunderstrike,
  Stormbreaker), gold (Godhammer), sky red (Ragnarok). Godhammer: no sky alpha change, gold radiance glow at the tree roots + floor.
- Feature board = plain text lines (no chips). Landscape: title under Thor (Thor scale 0.43, feet y 785), right side = multiplier +
  feature board only.

## v26
- New skies `sky_sb`, `sky_gh`, `sky_rag` (painted bolts / sun). Flipbook lightning sits on the painted bolts (sb: x 360 / 1330,
  rag: x 270 / 1360). Godhammer light burst loops nonstop over the sun + constant god rays (always shining).
- Sky emphasis = `skydim` now TINTS THE SKY PLATE only, and only while lightning strikes; lightning / rays are never dimmed.
- Feature board (`feat` layer, shown only during a feature): name tab · ROUND n / N · FEATURE WIN (× bet) · perks.
  Landscape: under the multiplier. Portrait: top, over the title.
- Auto / Turbo = text buttons, balance-box style (28 px). Auto: "AUTO" → round counter while running. Turbo: "TURBO" →
  ×1.8 / ×3 with 3 level bars.

## Feature rounds + BG modes (v25)
- **Buy** opens 4 cards with your thumbnails (Thunderstrike 60×, Stormbreaker 70×, Godhammer 100×, Ragnarok 320× bet). Buying
  (or 3–6 scatters in a base spin) plays the feature: 9 / 11 / 13 / 16 free rounds, +1–3 hammers / +0–3 treasures, Gold and
  Crown Vaults (reveal ×2/×3), one guaranteed vault round (7 Thunder Hammers), Ragnarok opens box 1 automatically every round.
  VS bar shows "FEATURE · ROUND n / N"; WIN counts the feature total; FEATURE WIN at the end, then back to the base BG.
- **BG switches** with the feature (cross-fade, `window.setBgMode(id)`; preview buttons under *BG mode*). Config `preview/bgfx.js` → `modes`:

| mode | plates | effects |
|---|---|---|
| Thunderstrike `thunder` | base sky / tree / platform | no fog · light rain · blue lightning left + right (`sprite_sb`) |
| Stormbreaker `sb` | `sky_sb` `tree_sb` `platform_sb` | heavy slanted rain · lightning left + right · leaves (`leave_sb`) blown by gusting wind, flutter + spin |
| Godhammer `gh` | `sky_gh` `tree_gh` `platform_gh` | light-burst sheet `sprite_gh` over the crown · gold god rays · rising gold motes · warm ground fog |
| Ragnarok `rag` | `sky_rag` `tree_rag` `platform_rag` | red lightning `sprite_rag` left + right · rising embers |

  Every strike / burst darkens the sky (`skydim` alpha) and flashes it (`flash`) for emphasis. Sheets: `sprite_sb` 12×6,
  `sprite_gh` 6×6, `sprite_rag` 6×5 frames. Sources: `bgfx_source/modes/` → `tools/prep_bgfx.py`.
- **Scatter** = green hex gem (`game_assets/symbols/scatter.png`). Thumbnails: `game_assets/thumbs/`.
- **Portrait** (1080×1920) follows your mobile reference: title · horizontal MULTIPLIER (3 boxes + CURRENT) · HAMMERS tab board ·
  VS bar · TREASURES tab board · 2-row bar (info, settings, Buy, big Spin, Auto, Turbo / Balance, Win, Bet). No character in portrait.

## Layout lock (v22)
- `scene.js` → every object always shown at its `place` (matched to your reference screenshot): no drag, resize or on/off. Right panel = layout, BG FX, title upload only.
- Buy = gold-rimmed hexagon with rounded corners, same size as Spin, scatter icon + BUY inside. Key Hammer art = `game_assets/symbols/key_hammer.png` (new).

## Preview (universal: `preview/scene.js` + `animations.js` + `bgfx.js` + game UI `game.js` / `game.css` / `game_sym.js`)
- **Left panel = animation control.** **Right panel = scene / UI controller** (layout, objects on/off, BG FX + Big fog opacity,
  title upload, move/size, slot sizes). ⛶ Expand = canvas alone up to real size (Esc / ✕ to close).
- **Game UI (playable)** — ported from the *Asgardian's Hammer Mascot* artifact, HTML panels over the canvas:

| panel (layer id) | size @1 | landscape | portrait | edit |
|---|---|---|---|---|
| Hammer board (`hBoard`, 5×3) | 700 × 333 | 960, 201 ×1.1 | 540, 420 ×1.2 | drag / wheel / Size-X-Y |
| Middle bar VS (`vs`) | 780 × 100 | 960, 457 ×1.1 | 540, 700 ×1.2 | drag / wheel |
| Treasure board (`tBoard`, 5×3) | 700 × 333 | 960, 712 ×1.1 | 540, 980 ×1.2 | drag / wheel |
| Multiplier (`mult`, 3 boxes + current) | 300 × 452 | 1576, 456 ×1.1 | 880, 1440 ×0.9 | drag / wheel |
| UI bar (`bar`) | 1638 × 95 | bottom ×1.1 | bottom ×0.62 | locked, on/off (U) |

  Bar works: Settings (sound, music, speed, spacebar, intro, round history) · Info (rules, 8 tabs) · Buy (feature list,
  disabled as in the artifact) · Balance · Bet −/+ · Win (round details) · Auto (10–500 rounds) · **Spin** (Space; during a
  round = speed up) · Turbo (3 speeds). Spin plays the artifact base game: symbols drop, hammers line up weakest first,
  power counts up, boost ×1/2/5, key hammers fly ×2–×5 into the boxes, hammers fly + strike treasures with carry-over,
  treasures open and pay, Twin Scatter Cache, BIG WIN. Odds = artifact prototype values (not certified math).
- Symbols: `game_assets/symbols/` (prize_level_1..5 = Pouch, Coins, Chest, Gold Vault, Crown Vault; hammer_level_1..5 =
  Wood, Bronze, Iron, Gold, Thunder; key_hammer; scatter) → `python3 tools/prep_game.py game_assets/symbols preview/game_sym.js`.
- Keys: Space = spin · P = pause character animation · U = UI bar · F = BG FX · Esc = close dialog / expand.
- Landscape: no character by default (Character button shows it). Game title upload + drag as before.
- Old stone boards / old multiplier art kept in `game_assets/` (not used by the game UI).

## BG FX (your 4 sheets → `bgfx_source/`)
| group | texture | how (code) |
|---|---|---|
| Big fog | `bigfog_1..3` (your 3 fog clouds, `bgfx_source/bigfog_*.png`) | 3 large clouds × 2 copies rolling right over sky + tree at 10–18 px/s, wrap; **opacity slider** (default 60 %) |
| Ground fog | `fog_1..3` | 3 strips × 3 copies **in front of the platform**, on the floor's back edge (y ≈ 700–730), drift right 26–55 px/s |
| God rays | `ray_1..4` | additive shafts from the top onto the tree, slow breathing + ±1–2° sway around the tip |

All positions are in BG image px (`bgfx.js`), measured on this BG. New BG → re-measure there. New sheets:
```
python3 tools/prep_bgfx.py bgfx_source preview/bgfx_tex      # cut sheets, make tileable water + masks
python3 tools/bake_preview.py export thor preview --layer bg=bgfx_source/bg_sky.jpg --layer title=preview/baked_layers/logo.webp --fx preview/bgfx_tex
```

## After editing in Spine
Export JSON + atlas (name `thor`) into `export/`, then the bake line above (the `--layer id=file` options bake your title, boards and multiplier in).

## Forward gaze (v15)
- Setup pose: neck −4°, head −15° (`tools/pose_fix.py`) → chin down, face level instead of looking up.
- `13_head.png`: irises lowered 2 px, upper lid filled (`tools/eye_fix.py`); original look = un-fixed slice in your PSD.
- `idle_look` no longer tilts up (chin dips 1.8° instead); `idle_breath` head lift 0.8° → 0.4°.

## Animations (v6)
| name | track | loop | length | what | made by |
|---|---|---|---|---|---|
| idle_breath | 0 | yes | 4.00s | breath, cape flag wave, free arm, blink @2.6s | keys (`tools/thor_anims.py`) |
| idle_look | 0 | yes | 4.00s | slight chin dip (forward gaze), cape, free arm, blinks @0.6s + 3.5s | keys |
| idle_grip | 0 | yes | 4.00s | hammer heft, cape, free arm, blink @3.0s, event `sfx_grip` @0.5s | keys |
| fx_hammer | 1 | yes | 7.00s | energy dome + rising arcs, plays once (1.1 s) every 7 s, **pivot on the hammer head emblem** | your hammer GIF (`fx_source/hammer_fx.gif`), 22 fr @ 20 fps → sequence `fx2/hammer_01..22` |
| fx_eyes | 2 | yes | 9.00s | eye burst (bolt → star → smoke + sparks) on both eyes, far eye 0.04 s later and smaller, once every 9 s | your eye GIF (`fx_source/eye_fx.gif`), one cycle = 20 fr @ 25 fps → sequence `fx2/eyeg_01..20` |

FX tracks never key a body bone. Play an idle on track 0 and the FX loops on tracks 1 and 2 on top.

FX frame prep: hammer GIF on black → brightness = alpha. Eye GIF has a dark vignette background → removed with a
median background plate and an "unscreen" ((frame − bg) / (1 − bg)) so the white core stays white; one burst cycle
(GIF frames 28–47) centred on the burst, stored at 336 px (shown at 0.91 / 0.70 scale).

## Art
- **Cape:** your latest painting (registered, re-meshed, 3 chains × 4 bones, hem free).
- **Blink:** `13_head_blink` linked mesh of `13_head`, used by the idles.
