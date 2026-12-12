# thor-animation · Spine 4.3 + PixiJS preview

| folder | what |
|---|---|
| `spine/` | **Spine source.** `thor.json` (4.3.26) + `images/`. Spine 4.3 → Import Data → `spine/thor.json`, images folder `spine/images/` → Save As `thor.spine`. After that the Spine project is the master. |
| `export/` | **Game files.** `thor.json` + `thor.atlas` + `thor.png` / `thor2.png` (straight alpha). For spine-pixi-v8 / spine-unity **4.3** runtime. |
| `preview/` | **Offline preview.** Double-click `preview/index.html`. Runtime: spine-pixi-v8 4.3.13 + Pixi v8 (in `lib/`). |
| `tools/` | `spine_anim.py` (keys + validate), `thor_anims.py` (key spec), `add_fx2.py` (FX bones/slots + blink mesh), `pack_atlas.py`, `bake_preview.py`. |
| `fx_source/` | Your hammer GIF and eye GIF, as delivered. |

## v88
- Toolbar: only **Test balance**, **Landscape / Portrait**, **Expand** (other controls hidden by CSS in index.html; still in the code).
- Logo, Board and UI **on by default**.
- Fixed animation speeds: idle 1.1 · attack 1.1 · miss 1.2 · win 1.3 · charge 1.1 (`C2.speed`).

## v87
- **No delay** between loops of idle and charge (`C2_PAUSE` default none).
- **Feature end**: character `win` starts the moment the TOTAL win banner appears (game.js calls `charReact('featTotal')` right before it), loops while the banner shows, then idle. Zero-total features: starts with the "FEATURE WIN" text.

## v86
- **Idle** = new 240-frame `ah-idle` render; **attack** = new `attck` render (ground slam with sparks, 2 s, same size as idle).
- **Delay between loops**: idle 1 s, charge 4 s (holds the first frame; `C2_PAUSE = { idle, charge }` in index.html).

## v85
- **Attack** = new `custom` render (240 frames @60 → 120 @30, 4 s), scaled to the idle character size.
- **Idle / charge loop straight**, no rest (`C2_PAUSE` default 0; set e.g. 2 to get a 2 s rest back).
- **Position**: centred under the logo (title layer x, follows layout changes) and raised 4.5 % of the old box height (`C2_UP`), still on the platform.
- **Size** 95 % of v84 (`C2_SIZE` 1.03 → .98).

## v84
- New `ah-idle` and `custom` (attack) renders swapped in (attack now same size as idle). Sheets re-made with `tools/prep_char_hr.py`.
- **2 s rest** between cycles of `idle` and `charge` (holds the loop frame; `window.C2_PAUSE`, default 2).
- **Feature end → `win`** plays once, then idle.
- **Shadow**: soft contact shadow under the feet (texture in `char2_meta.js`, drawn behind the character; `C2_SHADOW_W` width, `C2_SHADOW_A` strength).
- **Character 20 % bigger** (`C2_SIZE` .86 → 1.03).

## v83 — high-res Asgardian-2 (idle / attack / miss / win / charge), seamless loops, speed controls
- Sources (not packed, 870 MB): `asgardian-2_ah-idle / ah-charge / ah-miss / ah-win / custom _png_sequence` (1000 px, 60 fps). Re-make: `python3 tools/prep_char_hr.py <folder with the 5 sequences>` then bake.
- `tools/prep_char_hr.py`: 60 → 30 fps, every anim scaled to the same character size (win was rendered 1.31× bigger, custom 0.8× smaller) and feet-aligned, ×0.72 (character ≈ 575 px), 3×3 frames / WebP sheet (`preview/bgfx_tex/ah_*.webp`, 27 MB) + `preview/char2_meta.js`.
- **Seamless loops**: where last → first jumped (idle 3.0×, charge 2.1×, miss 2.4×, win 2.3× a normal frame step) the last 10 frames are cross-faded into the first 10 (premultiplied alpha). Attack (custom) already loops clean (0.8×).
- **Logic** (`C2` in index.html, `roundEnd` call in game.js):
  | When | Animation |
  |---|---|
  | base | `idle` loop |
  | end of a spin round with a win (hammer opened treasure) | `attack` (custom) once |
  | end of a spin round with no win | `miss` once |
  | win banner (big win) | `win`, loops while the banner shows, then idle |
  | feature | `charge` loops until the feature ends — no attack / miss / win during it |
- **Speed per animation**: toolbar "Char speed" (idle / attack / miss / win / charge, 0.1–4, saved). Test button plays attack → miss → win.
- GPU memory: only idle + the playing anim stay uploaded (others unloaded on switch).

## v82 — new idle / win / charge sequences, seamless loops
- `char_source/`: idle, win, charge replaced with the new sequences (75 frames each, 15 fps). attack + hammer-toss idle unchanged.
- `tools/prep_char2.py` now crops each anim to its own content box (charge lightning is wider: 522×406) with its own feet anchor, so the character never jumps between anims.
- **Loops made seamless**: last 8 frames cross-faded (premultiplied alpha) into the frames before the loop start.
  idle: loops whole clip (67 frames) · win: whole clip (67) · charge: intro 0–44, then loops 45–74.
  Checked: jump at the loop point is smaller than an average frame-to-frame step (idle 4.2 vs 8.4, win 8.7 vs 11.7, charge 7.6 vs 9.5).

## v81 — character changed to Asgardian-2 (PNG sequences)
- Sources: `char_source/asgardian-2_*_png_sequence/` (720×720, 15 fps): idle 75, idle_1 (hammer toss) 75, attack 60, win 75, charge 75.
- `tools/prep_char2.py` → crop 380×357 (content box of all frames) → `preview/bgfx_tex/ag_<anim>_<n>.webp` (25 frames / sheet, 6.9 MB) + `preview/char2_meta.js`. Re-run, then bake.
- Preview (`C2` in index.html): sprite sits in the Spine container (Spine Thor hidden with `skeleton.color.a = 0`, bones kept for placement / lightning anchors).
  | Game event | Animation |
  |---|---|
  | base idle | `idle` loop; `idle2` hammer toss once every 10–18 s |
  | hammer hit | `attack` once at 24 fps (2.5 s); hits during attack / win are ignored |
  | win banner | `win` once (5 s), then back |
  | feature | `charge` from start, then loops its lightning part (frames 46–75); back to idle after feature |
- Size / place: `window.C2_SIZE` (default .86 of the old Thor height) and `C2_X` (.66 across the old box).
- Hammer-emblem strike / belt sparkle of the old Thor reactions are off (they were pinned to Spine bones); shake, flash, feature strikes and sky webs stay.

## v80 — new cape art on the v78 rig
- Cape bones back to v78: 3 chains × 4 bones (`cape_o/m/i 1-4`), v78 anims, physics and wind (base subtle, feature a bit strong).
- Cape art = new plain red cape (`spine_source/cape6/cape_src.png`, `tools/make_cape6.py`): fitted bbox-to-bbox onto the v56 cape frame (scale .8616) — outline matches the old cape 98.8 % (IoU), so bones / weights fit unchanged.

## v79 — cape 2 chains
- Cape bones 3 chains → **2 chains × 4 bones** (`cape_o1-4` left edge, `cape_i1-4` right edge; middle `cape_m*` removed). Mesh weights rebuilt between the two chains; 8 physics constraints (was 12).
- Animation kept: middle-chain keys dropped; where the right edge had no key it takes half of the middle's, so the cloth middle moves about as before. Physics / wind same as v78.

## v78 — v56 cape back (art + rig + animation), base subtle / feature a bit strong
- **Cape art** = v56 cape (`spine_source/cape_v56.png`, same 877×1357 frame as v56), single piece.
- **Rig / anims** = v56: 3 chains × 4 bones, 72-vertex mesh, v56 cape keys in hit / win. v77 cape modes + toolbar removed.
- **Physics** = v56 values (inertia .7, strength 70, damping .9, mass 2.5, gravity 0) + wind 4 for the preview gusts.
- **Wind** (`phys()` in index.html): base = subtle breathing billow; feature = a bit strong — gusts to the left (≈ −1.4…−2.5 × wind) + two-speed flutter. Fades with feature.
- Win / hit changes from v77 kept (smaller arm swing, softer head on hit).

## v77 — gold-border cape, cape alternatives, softer win + hit
- **Cape art** = gold-border cape (`spine_source/cape5/cape_src.png`, `tools/make_cape5.py`, tip pinned on the shoulder, scale 1.1). Cape bones re-laid along it (3 chains × 6 bones), mesh + weights rebuilt.
- **Cape alternatives** (toolbar → Cape, click = plays now, **Auto** = follow the game; choice saved):

| Base (subtle) | | Feature (clearly moving) | |
|---|---|---|---|
| **B1 Soft sway** (default) | slow sway, ≈1–3° at the hem | **F1 Strong wind** (default) | held out left, random gusts lift it, waves run to the hem, hem flutter |
| B2 Soft breeze | still, soft breeze every 4–7.5 s | F2 Flag wave | steady flag waves |
| B3 Slow ripple | slow wave shoulder → hem | F3 Gusty billow | slower, bigger billows on gusts |
  Physics only softens the cape now (no wind push). Code: `CAPE_MODES` / `capeWind()` in index.html.
- **Win**: arm swing reduced ~22 % (shoulder −22° → −17°, forearm −16° → −12°, hammer 6° → 5°, overshoot ×1.12 → ×1.08 at the burst).
- **Hit**: head move halved (chin up 3.2° → 1.7°).

## v76 — treasure animations (from the Treasure Animation Preview artifact)
- `treasure_preview/` = the artifact page + its 40 frames (`frames/<name>-1..8.png`), open `treasure_preview/index.html` to review.
- In game: `preview/treasure_anim.js` (`window.TREASURE_ANIM`, 8 webp frames per treasure, 256 px, 826 KB) loaded before game.js.
  Coin Pouch = bag · Gold Stack = coins · Ruby Chest = red_chest · Amethyst Vault = purple_chest · Diamond Vault = diamond_chest.
- Each hammer hit opens the treasure a bit more (frame = damage / cost, frames 1–7, played at 16 fps × game speed); the last frame lands when it opens (with the existing burst / coins). Gold Stack has no lid: each hit plays its coin-flip once, opening lands on frame 8. Board cells start on frame 1.

## v75 — feature cape blown by the wind
- `capeWind()` in index.html: wind strength = slow swell + random gust bursts (every 1.2–3.8 s, 0.9–2.3 s long). Cape streams out to the left, **lifts on each gust and sags in the lulls**; the gust reaches the hem later (lag per bone) so it rolls down the cape; ripples speed up and grow with the wind; hem flutters fast. Fades in / out with feature. Base game unchanged.
- Tweak: `FLAG.hold` (how far out), `FLAG.amp` / `amp2` (ripples), `FLAG.lag` (gust travel), gust timing in `capeWind()`.

## v74 — feature cape waves like a flag
- **Bones**: cape chains now 6 bones each (was 4), same paths (rig2.py); mesh budget 72 → 130 vertices for smooth waves. Hit / win cape keys spread over 6 bones (same strength).
- **Feature = flag** (`capeWind()` + `FLAG` in index.html): cape held out to the left (hold angle per bone, strongest at the shoulder) + travelling wave shoulder → free edge (5.2 rad/s, amplitude grows to the hem, phase shift across the 3 chains) + a faster 2nd ripple + slow gust swell. Fades in / out with feature.
- **Physics in feature**: cape wind cut to a light left push and physics mix lowered to 25 % so it only softens the flag motion (the v61 storm flattened the cape into a slab). Base game: unchanged (v61 physics).
- Tweak live: `FLAG.amp` (wave size), `FLAG.w` (speed), `FLAG.hold` (how far out).

## v73 — cape animation reverted to v61 (thor-animation-cap.zip), single dark cape
- One cape only: dark-red blown cape (`spine_source/cape3/cape_blown_src.png`, `tools/make_cape3.py`). No lining. Hanging cape (v72) removed.
- Cape animation = v61: physics only (cape inertia .85, strength 45, damping .88, mass 2.2, wind 6, gravity 25); base = gentle gusting wind, feature = storm wind to the left (×3.5–6) + flutter; hit / win keep their baked cape keys (W5 cape pose as v61).
- v71/v72 cape modes (B1–B7, F1–F8, R1–R4) and their toolbar removed.
- Everything else unchanged from v72 (braids removed, Hit H3, Win W5, lightning, toolbar).

## v72 — hanging cape, braids removed, click-to-play cape controls
- **Cape** = new hanging cape art (`spine_source/cape4/cape_hang_src.png`), placed exactly like the reference (`ref_char.png`, registered to the rig: scale 1.224, offset +144,−20; `tools/make_cape4.py`). Cape bones re-laid shoulder → hem (left edge / middle / right edge), mesh + weights rebuilt; physics gravity back to normal for a hanging cape.
- **Braids removed**: layers `12_braid_r` / `18_braid_l` (slots braid_r / braid_l) out of the rig (bones + physics kept, unused).
- **Cape controls** (toolbar → Cape): one button per mode — **click = the cape plays it now**, feature modes too (no need to enter feature). Highlighted = playing. **Auto** = follow the game (base mode in base, feature mode in feature); the last clicked B / F mode is what Auto uses. A real feature start / end returns to Auto. **React R1–R4**: click = play that reaction now (R2 / R3 run 2.5 s); in the game all four are always on.

## v71 — new dark-red cape art + all cape animations with controls
- Cape art swapped to the new darker cape (same outline, `spine_source/cape3/cape_blown_src.png`), same rig / bones as v70.
- Cape motion is now **all runtime** (no baked cape keys in any anim). Toolbar → **Cape**: base mode ▾ · feature mode ▾ · R1–R4 on/off · Test. Saved in localStorage (`thor_cape`). Base and feature modes blend with the feature fade.

| Base | Motion |
|---|---|
| B1 Breathing billow | soft left wind, slow swell |
| B2 Slow ripple | one soft wave shoulder → hem every 3.6 s |
| B3 Hem flutter | only the lower half flicks |
| B4 Idle sway | sways with the breathing rhythm, lag down the chain, no wind |
| B5 Random breeze | still, then a soft gust every 4–8 s lifts it |
| B6 Edge curl | outer edge rolls in / out slowly |
| **B7 Breathing + breeze** (default) | B1 + B5 |

| Feature | Motion |
|---|---|
| F1 Storm gusts | strong left wind, uneven gusts, 2-speed flutter |
| F2 Flag wave | waves travel across the cape, biggest at the hem |
| F3 Heavy snap | gust every 1.2–2.2 s whips it up, hem snaps back with bounce |
| F4 Lift and hold | held lifted out to the left, edges flutter |
| F5 Lightning sync | lighter storm + a hard kick on every strike |
| F6 Mode-based | Thunderstrike = F1 ×0.85 · Stormbreaker = F2 · Godhammer = F3 · Ragnarok = F8 ×1.35 |
| F7 Build-up | F1 growing from 40 % to 120 % over 30 s of feature |
| **F8 Storm + strike kick** (default) | F1 + kick on every strike |

| Reaction | Motion |
|---|---|
| R1 Hit kick | small flick on each hammer hit |
| R2 Win flare | cape flares out left on the win burst, held while the banner shows |
| R3 Win hold flutter | hard flutter while the banner shows |
| R4 Hit gust | a wave runs down the cape on each hit, bigger on strong hits |
Code: `CAPE`, `CAPE_MODES`, `capeEval()`, `capeWind()` in index.html (per bone: rotation offset on setup + wind factor for the cape physics).

## v70 — cape animation fixed for the new (blown) cape art
- **Cape bones re-laid** along the new art (rig2.py): `cape_o` = left edge, `cape_m` = middle, `cape_i` = right edge, each shoulder → hem (old chains hung below the new shorter cape and left its right side unweighted). Mesh weights rebuilt.
- **Physics** (tune_physics.py): cape stiffer + almost no gravity (inertia .8, strength 60, damping .9, mass 2, gravity 8) so it keeps its painted blown shape instead of sagging.
- **Wind** (`phys()` in index.html): cape always gets a little wind to the LEFT (the old base wind blew it right, behind Thor, so it disappeared). Base = soft breathing billow; feature = stronger gusts + two-speed flutter (much less than the v61 storm, which flattened the new art into a flag).
- **Win**: cape flares out to the left on the burst (was pushed right behind the legs).

## v69 — new cape art, lining removed
- Dark lining removed (slot `cape_in`, chain `cape_l*`, its physics + anim copies gone).
- Cape = new blown cape art (`spine_source/cape3/cape_blown_src.png`, `tools/make_cape3.py`): tip pinned on the old cape's shoulder tip, scale 1.0, layer frame widened to 940×1357 (to the right; build2.py frame override). Mesh + weights rebuilt from the new outline on the same cape bones; physics / feature storm wind same as v68.
- Size tweak: `python3 tools/make_cape3.py <scale>` then rebuild.

## v68 — cape back to the v61 waving (from thor-animation-cap.zip)
- Restored the v61 cape: front `02_cape` + dark lining `02_cape_in` (slot `cape_in`, behind), lining chain `cape_lo/lm/li 1-4` with looser physics (inertia .9, strength 34, wind 7) so it lags and peeks out in wind; lining follows every cape key (incl. hit / win).
- Feature wind = v61 physics storm (cape wind −(3.5…6)× to the left + flutter). v62/v63 held silhouette off (`CAPE_WIND = {}`).
- Everything else unchanged from v67 (Hit H3, Win W5, emblem strikes, sparkle web, no foot / idle lightning, toolbar).

## v67
- **Win strike pivot = hammer head emblem** (`fx_dome` bone, measured from the emblem on `23_hammer_head.png`). Strike sprite anchor fixed to the bolt's real touch-down point (19 % of the cell width, was 50 %) → bolts now land exactly on their target (also the feature strikes at Thor's side).
- **Hammer lightning on the emblem during win**: dome (`fx_hammer`) + small sparkle web on the emblem at the release and on every repeat (1.1 s) while the banner holds.

## v66 — final reactions: Hit = H3, Win = W5
- Only two reaction anims left: `hit` (chest pump) and `win_in` → `win_hold` (loop) → `win_out` (charge & release). All other hit / win anims and the style / test controls removed (Reactions **On** toggle kept). Small wins: no reaction.
- **Hit**: chest pump, scaled by power; hammer lightning + eye lightning; sparkle web flash pivoted on the **belt** (`spine` bone).
- **Win**: hunch 0.65 s → arm swings out + up with the hammer level beside the fist (one clean hammer, head never over the forearm/bracer: hammer 6°, shoulder_l −22°, forearm_l −16°) + roar; strike on the hammer head, web on the torso, shake + flash; strikes repeat while the banner holds. **No foot lightning.**
- **Foot (ground) lightning removed** everywhere (feature too). Texture / prep / source moved to `bgfx_source/unused/charfx/`.
- **Base game: no idle hammer / eye lightning loops** (`auto: false` in animations.js). They now play only on hit / win. Feature: hammer lightning loops every 7 s; eyes stay white, no eye fx.

## v65 — reaction alternatives + controller
Small win reaction **removed** (game.js no longer calls it). Two reactions: **Hit** (each hammer hit) and **Win** (win banner, old big win).
Toolbar → Reactions: **On** · Hit style ▾ + **Hit** test · Win style ▾ + **Win** test (3.5 s). Choice saved in localStorage (`thor_rc`).

| Hit style | Motion (anim) | FX (existing lightning) |
|---|---|---|
| Mix by power (default) | power <3: H2 at 70 %, 3–5: H2, 6+: recoil + roar (`hit_mix_big`) | hammer dome, shake, eye burst |
| H1 Grip pulse | `hit_1` fist squeeze, shoulder dip, nod | hammer dome (power 3+) |
| H2 Hammer charge | `hit_2` hammer lifts, snaps toward board, lean in | hammer dome + shake at the snap |
| H3 Chest pump | `hit_3` chest out, shoulders back, chin up, fist clench | sparkle web flash on torso |
| H4 Jab push | `hit_4` right fist punches toward board | sparkle spark at the fist + shake |
| H5 Head roar | `hit_5` head + neck snap, shout | eye burst |
| H6 Recoil | `hit_6` upper body kicks back, cape + hair whip | hammer dome + strong shake |
Motion strength scales with power (additive alpha .65 / .85 / 1).

| Win style | Motion (in → hold loop → out) | FX |
|---|---|---|
| W1 Hammer up (v56) | `win_big_*` | hammer + eye lightning |
| W2 Summon storm | `win2_*` hammer 48°, looks up, roar | strike lands on the hammer head (repeats 1.2 s), sparkle web on torso, ground energy surge, shake |
| W3 Power stance | `win3_*` squared shoulders, slow breath, chin up | white eyes, ground energy flare (pulses), cape lifts |
| W4 Victory shout | `win4_*` head back + shout, chest heaves, fist pumps ×2 / loop | eye burst, shake on every pump |
| W5 Charge & release (default) | `win5_in` hunch 0.65 s → explode into W2 pose; hold/out = W2 | charge spark + ground build → flash, strike on hammer, big shake, web, surge; strikes repeat |
| W6 Thunder lord | `win6_*` slow rise, hammer 62°, held still | camera zoom-in 1.07, white eyes, cape blown, strikes all around every 0.55 s, webs, ground energy |
Reaction FX also run in the base game (not only feature). Camera shake / zoom / flash act on the Pixi scene (`CAM` in index.html).

## v64
- **No blink in feature**: blink face swapped to the white-eye face while a feature runs (`WHITE` map).
- **Lightning 2 (sparkle web)**: every 3 s, web crossing pinned on the torso centre (`chest` bone), behind Thor; random width, tilt, mirror, start frame; life 1.6–2.6 s.
- **Lightning 3 (ground energy)** (`bgfx_source/charfx/energy600/`, `tools/prep_energy.py` → `preview/bgfx_tex/cfx_ground.webp`, 120 cells 307×149 @24 fps seamless loop): pivot bottom centre on the feet, centred on the character; always on in feature, fades with feature; drawn behind Thor + a light additive glow over the boots. Source frames not packed (see FRAMES_NOT_INCLUDED.txt).

## v63
- **Sparkle sky lightning behind Thor**: x now random around his body (skeleton x −260…+360), width 35–55 % of screen, still hangs from the top of the screen, drawn behind him.
- **Strike**: every 1 s.
- **Cape wind, more natural** (`capeWind()`): held blown-left silhouette + irregular gust envelope (3 mixed sines) that flares the top and rolls the hem; travelling wave down each chain (3 mixed frequencies, more at the hem, outer edge flutters most, phase shifted across the cape); small billow (scaleX pulse) on the lower bones. `window.CAPE_FLUT` scales the flutter (1 = default).

## v62
- **Lining removed** (slot `cape_in` + `cape_l*` chain gone). Cape = front art only.
- **Feature cape silhouette**: cape bends into a fixed blown-left shape fitted to the ref art and **holds it** while the wind blows — `CAPE_WIND` in index.html = extra rotation (deg) + scaleX per cape bone, faded in with the feature wind; a small travelling flutter runs down the chain on top; storm physics on the cape cut to a light extra. Base game unchanged.
- **2nd lightning — sparkling sky web** (`bgfx_source/charfx/sparkle600/`, `tools/prep_sparkle.py` → `preview/bgfx_tex/cfx_sky.webp`, 120 cells 298×173 @24 fps loop, alpha boosted). Hangs from the **top of the screen** (pivot top centre); random x, width (45–75 % of screen), height, tilt, mirror, start frame and life (1.4–3 s, fades in / out); one at a time, 0.4–2 s gaps. Feature only, behind Thor, with the "Strike" toggle.

## v61
- **Hammer head always in front of the wrist** (hand + bracer): setup slot order now `… hand_l, bracer_l, hammer_head, fx_hammer …` (rig2.py layer order; fx_hammer after hammer_head in add_fx2.py). Fixes win / hit / big win; drawOrder timelines removed.
- **New 2-part cape** (`spine_source/cape2/`): front `02_cape` + dark lining `02_cape_in` (slot `cape_in`, behind the front), registered with the old cape transform (scale .86, +2,+10 → 877×1357). Lining has its own bone chain `cape_lo/lm/li 1-4` (same pose; follows every cape key in the animations) with looser physics (inertia .9, strength 34, wind 7) → it lags the front and peeks out at the edges in wind.
- **Strike mirror**: still random, but max 3 strikes in a row facing the same way, then it flips (`cfxFlip()` in index.html).

## v60
- **Eye lightning removed** in feature (v59 arcs + spine eye fx hidden while feature runs; white eyes stay). Arc source + prep moved to `bgfx_source/unused/charfx/`.
- **Strike beside Thor**: every 2 s exactly (random spot + flip kept).
- **Cape in feature**: storm wind blows to the LEFT of the screen (negative wind), strong gusts + flutter; hair / braids / fur follow lighter. Base game keeps the gentle wind.
- **Stormbreaker**: leaves blow right → left (`dir: -1` on `leaves` items in bgfx.js); rain slant flipped to lean left with the same wind.

## v59
- **Eye lightning (feature)**: new 180-frame arc (`bgfx_source/charfx/eyes180/`) → every 3rd frame, cropped, 60 cells 232×230 @40 fps in `preview/bgfx_tex/cfx_eyes.webp` (`tools/prep_eyefx.py`). Spark pinned to each eye bone (`fx_eye_l_b` / `fx_eye_r_b`, far eye 78 % size, tiny delay); both arcs share a random direction left / right (horizontal flip) + small tilt; repeats with 0.1–0.55 s pauses so eyes always crackle. Spine eye fx hidden in feature (arcs replace them); base game unchanged. Size: `EYE_W` in index.html.
- **Strike beside Thor**: random left / right / behind + random horizontal flip on every strike.
- **Cape in feature**: storm wind fades in — cape wind up to ×5.5 with gusts + faster flutter, hair / braids / fur ×2.5. Back to calm wind after feature.

## v58
- **Toolbar "Show"**: Logo / Board / UI toggles, **all off by default** (each load). Board = hammer board, VS bar, treasure board, multiplier, feature board. UI = bottom bar. `U` key = UI toggle. Hidden only in preview (`VIEW` in index.html); game still runs under.
- **Toolbar "Mode"**: Base / Thunderstrike / Stormbreaker / Godhammer / Ragnarok — enters feature mode without a spin (BG set, feature board, white eyes, eye + strike lightning). `window.previewFeature(id)` in game.js. Locked while a round runs; a real spin / buy returns to Base first; real features sync the select.

## v57
- **Big win pose**: v56 pose kept (hammer 22°). `hammer_head` drawn in front of wrist (hand + bracer) during win_big_in/hold (drawOrder timeline), back to setup order at win_out .3 s. `spine_anim.py` now supports `"drawOrder": [(t, {slot: offset})]`.
- **Lightning strike**: new original 240-frame lightning (`bgfx_source/charfx/lightning240/`) → every 4th frame, 60 cells 133×288 in `preview/bgfx_tex/cfx_strike.webp` (`tools/prep_charfx.py`). Old strike6 sheet moved to `bgfx_source/unused/charfx/`.
- **Feature mode**: eye lightning (track 2) held on — loop clamped inside burst window while `GAME_FEAT`.
- **Physics**: `tools/tune_physics.py` — cape (inertia .85, str 45, wind 6), hair (.75/75, wind 4), braids (.7/90, wind 3), fur (.5/150, wind 1.5); mix rises down chain .7→1. Preview varies wind as slow gusts + per-bone flutter (`phys()` in index.html).

## v56
- Character reactions (track 3, additive over the idle, base + feature): `hit_s` / `hit_m` / `hit_l` on every attack-hammer impact (power 1-2 / 3-5 / 6+; hit_l shouts, hit_m/l also fire the hammer dome, hit_l the eye burst), `win_s` on every small win, `win_big_in` → `win_big_hold` (loop) → `win_out` around every BIG / MEGA / TOTAL banner. Hammer lift max ~22° (no raised-hammer art). Defined in `tools/thor_anims.py`, in the Spine export.
- New head faces (`spine_source/head_*_src.png` → `tools/add_faces.py`): `13_head_shout`, `13_head_white`, `13_head_shout_white` (linked meshes of 13_head). Shout used by hit_l, win_s, win_big_in.
- White eyes during features: head attachment swapped to the white version after the animations apply (blink + shout still work).
- Feature strike = new vertical bolt sheet `bgfx_source/charfx/strike6_sheet.png` → `cfx_strike`, screen top → foot level, random left / right / behind.
- Toolbar: Reactions On + test buttons Hit / Win / Big. Game hooks: `window.charReact('hit', power | 'win' | 'bigwin' | 'bigwin_end')`.

## v55
- Strike beside Thor = new sheet `bgfx_source/charfx/strike5_sheet.png` (8×8, 64 frames: thin bolt drops → hits → shock rings → fade) via `tools/prep_charfx.py` → `cfx_strike` (250×225 cells, alpha lifted). Each frame split in two: bolt part stretched from the very top of the screen, ground rings kept at natural shape with their centre at foot level. Random spot left / right / behind, 30 fps, solid + glow copy. Previous sheets in `bgfx_source/unused/charfx/`.

## v54
- Strike beside Thor = new sheet `bgfx_source/charfx/strike4_sheet.png` (8×4, 30 frames: bolt hits → diagonal re-strikes → sparks fade) via `tools/prep_charfx.py` → `cfx_strike` (full cells, impact point at 50 % / 86 % of the cell). Bolt starts at the screen top, impact lands at foot level, random spot left / right / behind, 22 fps, solid + glow copy.
- White eyes removed.

## v53
- Strike beside Thor = new sheet `bgfx_source/charfx/strike3_sheet.png` (8×4, 32 frames: cloud flash → bolt grows down → fades) → `tools/prep_charfx.py` → `cfx_strike` (haze removed, edges feathered, 2×). Stretched from the very top of the screen to foot level, random spot left / right / behind, 24 fps, solid + additive glow copy. Same bolt in every mode.
- White eyes in feature mode again (glow + bright core on the eye bones, fades with the feature).

## v52
- Strike beside Thor now uses the same bolt sheets as each mode's background lightning (`bolt1-3_blue` Thunderstrike/Stormbreaker, `bolt1-3_red` Ragnarok, blue tinted gold for Godhammer), random sheet per strike, trimmed to the bolt and stretched from the very top of the screen to foot level, random spot left / right / behind, normal + additive glow copy, 14 fps. GIF bolt retired (`bgfx_source/unused/charfx/`).

## v51
- Strike back to the blue GIF bolt (`bgfx_source/charfx/bolt_gif.gif` → `tools/prep_charfx.py` → `cfx_bolt`), glow reduced (blue haze dropped, only bolt + thin edge kept). Stretched from the very top of the game screen down to foot level, random spot left / right / behind Thor, random 18-frame segment (0.7 s), quick fade in/out. Previous smoke-strike sheet in `bgfx_source/unused/charfx/`.

## v50
- Feature character FX reduced to one lightning strike: new sheet (`bgfx_source/charfx/strike2_sheet.png`, 8×8 = 64 frames bolt → impact → smoke → fade) → `tools/prep_charfx3.py` → `cfx_strike2` (haze removed, cell edges feathered). Plays at 30 fps at a random spot each time: left of Thor, right of Thor, or behind him (behind = drawn behind the body, sides = in front). Every 1.8–4.2 s, random flip/size.
- Removed: white eyes, eye bolt, code charge-up. Toolbar: single "Strike" toggle.

## v49
- L1 charge-up now drawn in code (`charFxCharge`): jagged arcs between body points (shoulders, forearms, fists, chest, neck, hips, thighs, knees, feet; bones follow the pose), 3 strokes (blue glow / light blue / white core), re-rolled every 50 ms, builds ~1 s → peak flash → fades (1.6 s). Every 3 s + with the eye flash. Charge sheet retired.
- Eye bolt removed (white eyes kept, toggle "Eyes").
- L2 strike: one bolt per strike at one random spot of the three reference places.

## v48
- Feature lightning rebuilt from the 3 new sheets (`bgfx_source/charfx/*_sheet.png` → `tools/prep_charfx2.py` → `cfx_strike / cfx_charge / cfx_eyebolt`, alpha lifted); GIF bolt retired.
  L2 strike: thin bolt screen-top → foot level at the reference spots (behind cape, behind body = above head + between legs, right of the fist), 1–2 at a time, normal + additive glow copy.
  L1 body: charge sprite crawling over the whole silhouette every 3 s + with the eye flash.
  Eyes: white glowing eyes (follow eye bones) all feature long + eye bolt from eye to temple. Toolbar toggle "Eyes" added. Test hooks `cfxStrike()`, `cfxEye()`. References in `bgfx_source/charfx/ref_*.png`.

## v47
- Lightning 2 (strike): thin (≈⅓ of the mascot width) and tall — from the top of the game screen down to foot level, left or right beside Thor.
- Lightning 1 (body): every 3 s, 5 bolts crackle ON the body (in front, additive): both arms, chest, both thighs; still also fires with the eye lightning.
- Toolbar: "Feature lightning" L1 body / L2 strike on-off toggles (saved, `KEY_lt`).

## v46
- Lightning 1 (body aura sheet) removed. Strike beside the mascot now uses the new blue GIF bolt (`bgfx_source/charfx/bolt_gif.gif`, 82 frames → `cfx_bolt` grid; blue haze dropped, bolt + tight glow kept); random 16-frame segment each strike, ground glow.
- Eye lightning (fx_eyes, track 2, every 9 s) now also fires 6 GIF bolts around the body (sides, shoulders, legs, behind the mascot) at the same moment. Feature only, landscape only. Test hook: `cfxEye()`.

## v45
- Feature-only character lightning (index.html `charFx*`): sheets in `bgfx_source/charfx/` → `tools/prep_charfx.py` → `cfx_aura`, `cfx_bolt`.
  Aura: yellow sheet recoloured white-hot / blue, 3 looping flipbooks (head, torso, legs) crackling over the body.
  Strike: blue bolt hits the ground left or right of the mascot every 1.6–4.4 s (random side + flip), drawn behind him, body aura flares with each hit. Fades in/out with the feature; landscape only (character hidden in portrait).

## v44
- Banner art replaced: `banner_left.png` (left rod) and `banner_right.png` (right rod) → `tools/prep_banner.py`. Old banner in `bgfx_source/unused/`.

## v43
- Platforms replaced with banner-free versions (base/thunder, Stormbreaker, Godhammer, Ragnarok); old ones in `bgfx_source/unused/platform_with_banner/`.
- Red banner (`bgfx_source/banner_red.png` → `tools/prep_banner.py`) animated as cloth: new bgfx item type `cloth` (MeshPlane 5×16, pinned top, slow irregular sway + ripple running down, tip moves most). Two per platform, hung on the rods (x 128 / 1576), different period/phase. Light tint per mode (blue-grey SB, warm GH, red RAG).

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
