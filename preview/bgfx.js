// Background FX config for the preview. Universal: another game swaps the textures (tools/prep_bgfx.py + bake) and this list.
//
// layer : scene layer the FX sit on (a 'cover' image layer = back plate). FX are drawn above it in list order and follow its fit/crop.
//         Extra BG plates (tree, platform) are plain 'sprite' items with no group, so effects can sit between them.
// space : size of the BG image in px. Every x / y / w / h below is in BG image px (measure on the BG itself).
// groups: on/off buttons in the panel (Background FX).
// groups[].opacity: show an opacity slider for that group (start value 0–1).
// blur  : optional { group, strength, targets } = blur filter on plates while that group is on (not used).
// items : one effect each. Common keys: group, tex (name in BGFX_DATA), blend ('add' | 'normal' | 'screen'),
//         alpha (number, or [min, max] = breathing), period (s), phase (0..1).
//   type 'sprite' : x, y, anchor [ax, ay], w (target width) and/or h (target height), rot = sway in degrees, rotPeriod.
//   type 'drift'  : sprite that slides on x and wraps: y, w, vx (px/s), range [x0, x1], copies, fade (edge fraction), bob (px).
//   type 'sweep'  : sprite that travels from -> to in dur s, then waits gap s; alpha fades in/out along the way.
//   type 'tiling' : texture scrolled inside a soft mask: rect [x0, y0, x1, y1], mask (tex name, same size as rect),
//                   tileScale, speed [vx, vy] px/s.
//   type 'flipbook': sprite-sheet animation: tex, grid [cols, rows], frames, fps, x, y, anchor, w, h, tint,
//                   every [min, max] s = play once at random gaps (else loop), flipRand = random mirror,
//                   emph { dim, flash } = while it plays the sky gets darker (dim) and flashes (flash) to make it pop.
//   type 'skydim'  : darkens the SKY plate itself (tint; target '@layer' = base sky image, else the mode's sky: true sprite):
//                   color = darkest tint, alpha = rest amount (0..1). Lightning (emph.dim) pushes it while it strikes; effects stay bright.
//   type 'flash'   : full-size additive white flash driven by the flipbooks' emph.flash.
//   type 'rain'    : streaks: count, len, speed (px/s), angle (deg from vertical, + = to the right), width, color, alpha.
//   type 'shade'   : full-size dark overlay over the plates (feature rounds); alpha = 'Feature darkness' slider.
//   type 'motes'   : glowing dots rising (glow: soft halo): count, color, size [min, max], speed [min, max] (px/s up), area [x0, y0, x1, y1].
//   type 'leaves'  : sprites (tex) blown across by gusting wind: count, size [min, max], speed [min, max] px/s, area [y0, y1], dir 1 = to the right, -1 = to the left.
// modes : alternative BG sets (feature rounds). Same item list format; 'items' above = the base game.
//         The page switches with window.setBgMode(name) (game.js does it when a feature starts / ends).
window.BGFX = {
  layer: 'bg',
  space: [1672, 941],
  groups: [
    { id: 'bigfog', label: 'Big fog', opacity: 0.6 },   // opacity = slider in the panel (0–1), scales the group's alpha
    { id: 'fog', label: 'Ground fog' },
    { id: 'rays', label: 'God rays' },
    { id: 'storm', label: 'Lightning' },
    { id: 'rain', label: 'Rain' },
    { id: 'leaves', label: 'Leaves' },
    { id: 'motes', label: 'Particles' },
    { id: 'shade', label: 'Feature darkness', opacity: 0.15 },
  ],
  modeLabels: { base: 'Base', thunder: 'Thunderstrike', sb: 'Stormbreaker', gh: 'Godhammer', rag: 'Ragnarok' },
  items: [
    // BG stack: sky (layer image) → tree → big fog → god rays → platform → ground fog (in front of the floor)

    // tree plate
    { type: 'sprite', tex: 'bg_tree', x: 0, y: 0, anchor: [0, 0], w: 1672, h: 941, blend: 'normal', alpha: 1 },

    // big fog: your 3 fog clouds (bigfog_1..3), large, rolling slowly right over the tree + sky; alpha × opacity slider
    { group: 'bigfog', type: 'drift', tex: 'bigfog_1', y: 330, w: 1500, h: 760, vx: 14, range: [-800, 2470], copies: 2, fade: 0.15, bob: 8, period: 13, blend: 'normal', alpha: 0.85 },
    { group: 'bigfog', type: 'drift', tex: 'bigfog_2', y: 200, w: 1400, h: 700, vx: 10, range: [-750, 2420], copies: 2, fade: 0.15, bob: 8, period: 15, phase: 0.55, blend: 'normal', alpha: 0.75 },
    { group: 'bigfog', type: 'drift', tex: 'bigfog_3', y: 520, w: 1600, h: 760, vx: 18, range: [-850, 2520], copies: 2, fade: 0.15, bob: 6, period: 11, phase: 0.3, blend: 'normal', alpha: 0.7 },

    // god rays: sky light falling on the tree, slow breathing + tiny sway around the tip
    { group: 'rays', type: 'sprite', tex: 'ray_4', x: 840, y: -30, anchor: [0.49, 0.03], w: 620, h: 420, blend: 'add', alpha: [0.04, 0.16], period: 7, phase: 0, rot: 1.5, rotPeriod: 11 },
    { group: 'rays', type: 'sprite', tex: 'ray_2', x: 1460, y: -20, anchor: [0.93, 0.03], w: 600, h: 400, blend: 'add', alpha: [0.03, 0.14], period: 9, phase: 0.35, rot: 1.2, rotPeriod: 13 },
    { group: 'rays', type: 'sprite', tex: 'ray_1', x: 1250, y: -10, anchor: [0.95, 0.02], w: 320, h: 400, blend: 'add', alpha: [0.03, 0.16], period: 6, phase: 0.6, rot: 2, rotPeriod: 9 },
    { group: 'rays', type: 'sprite', tex: 'ray_3', x: 560, y: -20, anchor: [0.53, 0.03], w: 180, h: 380, blend: 'add', alpha: [0.03, 0.14], period: 8, phase: 0.15, rot: 1.5, rotPeriod: 10 },

    // platform / pillars plate
    { type: 'sprite', tex: 'bg_platform', x: 0, y: 0, anchor: [0, 0], w: 1672, h: 941, blend: 'normal', alpha: 1 },
    { type: 'cloth', tex: 'banner_left', x: 128, y: 252, w: 68, h: 236, amp: 1, period: 3.4, phase: 0 },   // red banners: animated cloth, pinned under the rods
    { type: 'cloth', tex: 'banner_right', x: 1576, y: 258, w: 66, h: 232, amp: 1, period: 3.8, phase: 1.9 },

    // ground fog: IN FRONT of the platform, on the floor's back edge (y ≈ 705), drifting right
    { group: 'fog', type: 'drift', tex: 'fog_2', y: 715, w: 950, h: 120, vx: 38, range: [-600, 2270], copies: 3, fade: 0.12, bob: 4, period: 6, blend: 'normal', alpha: 0.75 },
    { group: 'fog', type: 'drift', tex: 'fog_1', y: 700, w: 820, h: 100, vx: 55, range: [-550, 2220], copies: 3, fade: 0.12, bob: 3, period: 5, phase: 0.3, blend: 'normal', alpha: 0.65 },
    { group: 'fog', type: 'drift', tex: 'fog_3', y: 728, w: 760, h: 90, vx: 26, range: [-500, 2170], copies: 3, fade: 0.14, bob: 3, period: 7, phase: 0.6, blend: 'normal', alpha: 0.6 },
  ],
  modes: {
    // Thunderstrike: base plates, no fog, rain, thin white-blue lightning left + right, blue particles
    thunder: [
      { type: 'skydim', target: '@layer', color: 0x1a2a55, alpha: 0.1 },
      { type: 'flash', color: 0xcfe6ff },
      { group: 'storm', type: 'flipbook', texs: ['bolt1_blue', 'bolt2_blue', 'bolt3_blue'], grid: [4, 3], frames: 12, fps: 16, x: 560, y: -40, jitter: 80, anchor: [0.5, 0], w: 760, h: 760, blend: 'add', alpha: 1, every: [2.5, 5], phase: 0, flipRand: true, emph: { dim: 0.35, flash: 0.2 } },
      { group: 'storm', type: 'flipbook', texs: ['bolt1_blue', 'bolt2_blue', 'bolt3_blue'], grid: [4, 3], frames: 12, fps: 16, x: 1560, y: -40, jitter: 80, anchor: [0.5, 0], w: 760, h: 760, blend: 'add', alpha: 1, every: [2.5, 5], phase: 0.5, flipRand: true, emph: { dim: 0.35, flash: 0.2 } },
      { type: 'sprite', tex: 'bg_tree', x: 0, y: 0, anchor: [0, 0], w: 1672, h: 941, blend: 'normal', alpha: 1 },
      { group: 'fog', type: 'drift', tex: 'fog_2', y: 690, w: 700, h: 60, vx: 22, range: [-500, 2170], copies: 3, fade: 0.14, bob: 3, period: 7, blend: 'normal', alpha: 0.55, tint: 0xdbe8ff },   // small fog behind the platform
      { group: 'fog', type: 'drift', tex: 'fog_1', y: 670, w: 620, h: 50, vx: 30, range: [-450, 2120], copies: 2, fade: 0.14, bob: 3, period: 6, phase: 0.4, blend: 'normal', alpha: 0.45, tint: 0xdbe8ff },
      { group: 'motes', type: 'motes', count: 70, color: 0x8fd0ff, size: [1.2, 4], opacity: [1, 1], speed: [12, 40], area: [330, 90, 1340, 700], glow: true },   // blue particles, mixed size, full opacity, rise bottom → top then vanish, around the tree, behind the platform
      { group: 'rain', type: 'rain', count: 300, len: 30, speed: 1150, angle: 10, width: 2, color: 0xeaf4ff, alpha: 0.6 },
      { type: 'sprite', tex: 'bg_platform', x: 0, y: 0, anchor: [0, 0], w: 1672, h: 941, blend: 'normal', alpha: 1 },
      { type: 'cloth', tex: 'banner_left', x: 128, y: 252, w: 68, h: 236, amp: 1, period: 3.4, phase: 0 },   // red banners: animated cloth, pinned under the rods
      { type: 'cloth', tex: 'banner_right', x: 1576, y: 258, w: 66, h: 232, amp: 1, period: 3.8, phase: 1.9 },
      { group: 'shade', type: 'shade', color: 0x05030a },                     // feature darkness (slider in the panel)
    ],
    // Stormbreaker (_sb): storm sky, thin white-blue lightning left + right, heavy rain, blown leaves, blue particles
    sb: [
      { type: 'sprite', sky: true, tex: 'sky_sb', x: 0, y: 0, anchor: [0, 0], w: 1672, h: 941, blend: 'normal', alpha: 1 },
      { type: 'skydim', color: 0x203060, alpha: 0.05 },
      { type: 'flash', color: 0xcfe0ff },
      { group: 'storm', type: 'flipbook', texs: ['bolt1_blue', 'bolt2_blue', 'bolt3_blue'], grid: [4, 3], frames: 12, fps: 16, x: 560, y: -40, jitter: 80, anchor: [0.5, 0], w: 760, h: 760, blend: 'add', alpha: 1, every: [1.8, 3.8], phase: 0.2, flipRand: true, emph: { dim: 0.4, flash: 0.28 } },
      { group: 'storm', type: 'flipbook', texs: ['bolt1_blue', 'bolt2_blue', 'bolt3_blue'], grid: [4, 3], frames: 12, fps: 16, x: 1560, y: -40, jitter: 80, anchor: [0.5, 0], w: 760, h: 760, blend: 'add', alpha: 1, every: [1.8, 3.8], phase: 0.7, flipRand: true, emph: { dim: 0.4, flash: 0.28 } },
      { type: 'sprite', tex: 'tree_sb', x: 0, y: 0, anchor: [0, 0], w: 1672, h: 941, blend: 'normal', alpha: 1 },
      { group: 'leaves', type: 'leaves', tex: 'leave_sb', dir: -1, count: 10, size: [22, 38], speed: [260, 460], area: [120, 620], alpha: 0.9 },
      { group: 'fog', type: 'drift', tex: 'fog_2', y: 690, w: 700, h: 60, vx: 22, range: [-500, 2170], copies: 3, fade: 0.14, bob: 3, period: 7, blend: 'normal', alpha: 0.55, tint: 0xc8d8f0 },   // small fog behind the platform
      { group: 'fog', type: 'drift', tex: 'fog_1', y: 670, w: 620, h: 50, vx: 30, range: [-450, 2120], copies: 2, fade: 0.14, bob: 3, period: 6, phase: 0.4, blend: 'normal', alpha: 0.45, tint: 0xc8d8f0 },
      { group: 'motes', type: 'motes', count: 70, color: 0x8fd0ff, size: [1.2, 4], opacity: [1, 1], speed: [12, 40], area: [330, 90, 1340, 700], glow: true },   // blue particles, mixed size, full opacity, rise bottom → top then vanish, around the tree, behind the platform
      { group: 'rain', type: 'rain', count: 560, len: 34, speed: 1500, angle: -14, width: 1.8, color: 0xe2ecff, alpha: 0.5 },
      { type: 'sprite', tex: 'platform_sb', x: 0, y: 0, anchor: [0, 0], w: 1672, h: 941, blend: 'normal', alpha: 1 },
      { type: 'cloth', tex: 'banner_left', x: 128, y: 252, w: 68, h: 236, amp: 1, period: 3.4, phase: 0, tint: 0xd6dcf0 },   // red banners: animated cloth, pinned under the rods
      { type: 'cloth', tex: 'banner_right', x: 1576, y: 258, w: 66, h: 232, amp: 1, period: 3.8, phase: 1.9, tint: 0xd6dcf0 },
      { group: 'shade', type: 'shade', color: 0x05030a },                     // feature darkness (slider in the panel)
      { group: 'leaves', type: 'leaves', tex: 'leave_sb', dir: -1, count: 9, size: [36, 60], speed: [380, 620], area: [80, 860], alpha: 1 },
    ],
    // Godhammer (_gh): golden sky, light burst + god rays always on, gold radiance under the tree, gold particles. No sky alpha change.
    gh: [
      { type: 'sprite', sky: true, tex: 'sky_gh', x: 0, y: 0, anchor: [0, 0], w: 1672, h: 941, blend: 'normal', alpha: 1 },
      { group: 'rays', type: 'flipbook', tex: 'sprite_gh', grid: [6, 6], frames: 36, fps: 12, x: 836, y: -80, anchor: [0.5, 0], w: 1250, h: 700, blend: 'add', alpha: 0.75 },
      { group: 'rays', type: 'sprite', tex: 'ray_4', x: 840, y: -30, anchor: [0.49, 0.03], w: 760, h: 600, blend: 'add', alpha: 0.32, tint: 0xffd480 },
      { group: 'rays', type: 'sprite', tex: 'ray_2', x: 1460, y: -20, anchor: [0.93, 0.03], w: 600, h: 400, blend: 'add', alpha: 0.24, tint: 0xffd480 },
      { type: 'sprite', tex: 'tree_gh', x: 0, y: 0, anchor: [0, 0], w: 1672, h: 941, blend: 'normal', alpha: 1 },
      { group: 'rays', type: 'sprite', tex: 'glow_gold', x: 836, y: 640, anchor: [0.5, 0.5], w: 1500, h: 520, blend: 'add', alpha: [0.45, 0.7], period: 5 },   // gold radiance at the roots
      { group: 'fog', type: 'drift', tex: 'fog_2', y: 690, w: 700, h: 60, vx: 22, range: [-500, 2170], copies: 3, fade: 0.14, bob: 3, period: 7, blend: 'normal', alpha: 0.55, tint: 0xffe6b0 },   // small fog behind the platform
      { group: 'fog', type: 'drift', tex: 'fog_1', y: 670, w: 620, h: 50, vx: 30, range: [-450, 2120], copies: 2, fade: 0.14, bob: 3, period: 6, phase: 0.4, blend: 'normal', alpha: 0.45, tint: 0xffe6b0 },
      { group: 'motes', type: 'motes', count: 80, color: 0xffd66b, size: [1.2, 4], opacity: [1, 1], speed: [14, 45], area: [330, 90, 1340, 700], glow: true },   // gold particles, mixed size, full opacity, rise bottom → top then vanish, around the tree, behind the platform
      { type: 'sprite', tex: 'platform_gh', x: 0, y: 0, anchor: [0, 0], w: 1672, h: 941, blend: 'normal', alpha: 1 },
      { type: 'cloth', tex: 'banner_left', x: 128, y: 252, w: 68, h: 236, amp: 1, period: 3.4, phase: 0, tint: 0xfff0d0 },   // red banners: animated cloth, pinned under the rods
      { type: 'cloth', tex: 'banner_right', x: 1576, y: 258, w: 66, h: 232, amp: 1, period: 3.8, phase: 1.9, tint: 0xfff0d0 },
      { group: 'rays', type: 'sprite', tex: 'glow_gold', x: 836, y: 760, anchor: [0.5, 0.5], w: 1700, h: 360, blend: 'add', alpha: [0.25, 0.4], period: 7, phase: 0.4 },   // glow spilling onto the floor
      { group: 'shade', type: 'shade', color: 0x05030a },                     // feature darkness (slider in the panel)
    ],
    // Ragnarok (_rag): burning sky, red lightning left + right, red particles (sky red)
    rag: [
      { type: 'sprite', sky: true, tex: 'sky_rag', x: 0, y: 0, anchor: [0, 0], w: 1672, h: 941, blend: 'normal', alpha: 1 },
      { type: 'skydim', color: 0x3a0a20, alpha: 0.05 },
      { type: 'flash', color: 0xffc0a0 },
      { group: 'storm', type: 'flipbook', texs: ['bolt1_red', 'bolt2_red', 'bolt3_red'], grid: [4, 3], frames: 12, fps: 16, x: 560, y: -40, jitter: 80, anchor: [0.5, 0], w: 760, h: 760, blend: 'add', alpha: 1, every: [2, 4.2], phase: 0.1, flipRand: true, emph: { dim: 0.42, flash: 0.25 } },
      { group: 'storm', type: 'flipbook', texs: ['bolt1_red', 'bolt2_red', 'bolt3_red'], grid: [4, 3], frames: 12, fps: 16, x: 1560, y: -40, jitter: 80, anchor: [0.5, 0], w: 760, h: 760, blend: 'add', alpha: 1, every: [2, 4.2], phase: 0.6, flipRand: true, emph: { dim: 0.42, flash: 0.25 } },
      { type: 'sprite', tex: 'tree_rag', x: 0, y: 0, anchor: [0, 0], w: 1672, h: 941, blend: 'normal', alpha: 1 },
      { group: 'fog', type: 'drift', tex: 'fog_2', y: 690, w: 700, h: 60, vx: 22, range: [-500, 2170], copies: 3, fade: 0.14, bob: 3, period: 7, blend: 'normal', alpha: 0.55, tint: 0xff9a8a },   // small fog behind the platform
      { group: 'fog', type: 'drift', tex: 'fog_1', y: 670, w: 620, h: 50, vx: 30, range: [-450, 2120], copies: 2, fade: 0.14, bob: 3, period: 6, phase: 0.4, blend: 'normal', alpha: 0.45, tint: 0xff9a8a },
      { group: 'motes', type: 'motes', count: 90, color: 0xff3b4e, size: [1.2, 4], opacity: [1, 1], speed: [18, 60], area: [330, 90, 1340, 700], glow: true },   // red particles (sky red), mixed size, full opacity, rise bottom → top then vanish, around the tree, behind the platform
      { type: 'sprite', tex: 'platform_rag', x: 0, y: 0, anchor: [0, 0], w: 1672, h: 941, blend: 'normal', alpha: 1 },
      { type: 'cloth', tex: 'banner_left', x: 128, y: 252, w: 68, h: 236, amp: 1, period: 3.4, phase: 0, tint: 0xffc8b8 },   // red banners: animated cloth, pinned under the rods
      { type: 'cloth', tex: 'banner_right', x: 1576, y: 258, w: 66, h: 232, amp: 1, period: 3.8, phase: 1.9, tint: 0xffc8b8 },
      { group: 'shade', type: 'shade', color: 0x05030a },                     // feature darkness (slider in the panel)
    ],
  },
};
