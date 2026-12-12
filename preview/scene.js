// Scene config for the preview. Universal: copy this file to another game and change only it (and animations.js).
//
// canvas     : frame size per layout.
// order      : draw order back -> front. 'char' = the Spine character; every other id = a layer below.
// keepVisible: how much of the character / a layer must stay inside the canvas when dragged (0.35 = 35 %).
// layers     : id, label,
//   fit        'cover' (fills the canvas, not movable, e.g. background) or 'free' (movable / scalable)
//   removable  false = always shown, no on/off button          (default true → on/off button in Scene)
//   upload     false = no ⬆ upload button for this layer         (default true)
//   fixed      true = locked at its place (no drag / size); an uploaded image is fitted inside the placeholder box
//   type       'dom' = HTML game panel (game.js): w, h = size at scale 1; el = element id (default: layer id)
//              'code-ui' = simple UI bar drawn in code (values / colors), no image
//              'code-board' = board drawn in code (board: cols, rows, colours) until a board image is uploaded
//   placeholder { w, h, color } = slot size in canvas px (flat box / code board until an image is loaded)
//   copies     [[dx, dy], ...] = draw the slot several times, offsets from the place point (one image → every copy)
//   anchor [ax, ay] (0..1; x/y below place this point), perLayout (own image per layout),
//   place.{landscape,portrait} = { x, y, scale } in canvas px.
// char       : default character placement (feet point) per layout; on: false = hidden by default in that layout
//              (landscape has no character). The character always has an on/off button.
// BG FX      : bgfx.js (config) + textures baked into data.js (tools/prep_bgfx.py → tools/bake_preview.py --fx).
// Images: baked into data.js by tools/bake_preview.py (--layer id=file), or uploaded in the page.
window.SCENE = {
  title: 'Asgardian Hammer',
  charLabel: 'Character',
  canvas: { landscape: [1920, 1080], portrait: [1080, 1920] },
  order: ['bg', 'char', 'hBoard', 'vs', 'tBoard', 'mult', 'title', 'feat', 'bar'],
  uiLayer: 'bar',
  keepVisible: 0.35,
  char: { locked: true, landscape: { x: 300, y: 935, scale: 0.43 }, portrait: { x: 330, y: 1790, scale: 0.5, on: false } },   // locked: always shown, no drag / on-off
  layers: [
    { id: 'bg', label: 'BG', on: true, fit: 'cover', upload: false, removable: false },
    { id: 'title', label: 'Game title', placeFeat: { portrait: { x: 285, y: 118, scale: 1.0 } },   // portrait feature: title stays on top, feature board beside it
      fixed: true, removable: false, fit: 'free', anchor: [0.5, 0.5],
      placeholder: { w: 360, h: 170, color: 0x434343 },
      place: { landscape: { x: 300, y: 112, scale: 1.0 }, portrait: { x: 540, y: 100, scale: 1.1 } } },
    // game panels (HTML, game.js / game.css — ported from the Asgardian Hammer artifact). w × h = panel size at scale 1.
    { id: 'hBoard', label: 'Hammer board', type: 'dom', fixed: true, removable: false, w: 700, h: 333, anchor: [0.5, 0.5],
      place: { landscape: { x: 962, y: 196, scale: 1.093 }, portrait: { x: 540, y: 659, scale: 1.4 } } },
    { id: 'vs', label: 'Middle bar (VS)', type: 'dom', fixed: true, removable: false, w: 780, h: 150, anchor: [0.5, 0.5],
      place: { landscape: { x: 961, y: 470, scale: 1.095 }, portrait: { x: 540, y: 1001, scale: 1.3 } } },
    { id: 'tBoard', label: 'Treasure board', type: 'dom', fixed: true, removable: false, w: 700, h: 333, anchor: [0.5, 0.5],
      place: { landscape: { x: 962, y: 744, scale: 1.093 }, portrait: { x: 540, y: 1344, scale: 1.4 } } },
    { id: 'mult', label: 'Multiplier', type: 'dom', placeFeat: { landscape: { y: 389 } },   // feature: multiplier + feature board centred together
      size: { portrait: [1000, 170] }, fixed: true, removable: false, w: 300, h: 452, anchor: [0.5, 0.5],
      place: { landscape: { x: 1578, y: 480, scale: 1.083 }, portrait: { x: 540, y: 320, scale: 1 } } },
    { id: 'feat', label: 'Feature board', type: 'dom', size: { portrait: [500, 170] }, fixed: true, removable: false, w: 300, h: 150, anchor: [0.5, 0.5],
      place: { landscape: { x: 1578, y: 735, scale: 1.08 }, portrait: { x: 790, y: 118, scale: 1 } } },   // shown only during a feature
    { id: 'bar', label: 'UI', type: 'dom', size: { portrait: [1040, 280] }, fixed: true, removable: false, w: 1638, h: 95, anchor: [0.5, 1],
      place: { landscape: { x: 962, y: 1064, scale: 1.1 }, portrait: { x: 540, y: 1905, scale: 1 } } },
  ],
};
