// Takes the photographs that posters are printed from, with the kit's own people and props in a studio with real lights.
// They are kept in tools/photographs, and kit/posters.mjs puts the words on. Take them again after changing the people:
// node tools/photographs.mjs [name ...], and then draw the textures
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { person } from '../scripts/lib/person.js'
import { loadArt } from '../scripts/lib/sheet.js'
import { neededBy, scene } from '../scripts/lib/mesh.js'
import { stage } from '../scripts/lib/stage.js'
import { encodeRgbaPng } from '../scripts/lib/png.js'
import { colors } from '../scripts/lib/palette.js'
import { box, panel, tube, ball, lathe } from './prop-lib.mjs'
import { ink, g1, g2, g3, g5, white, n2, n3, a3, a4, b1, b2, k1, k2 } from './lib.mjs'
import { bayer, clamp, range } from './pixels.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url)), OUT = join(ROOT, 'tools', 'photographs')
const read = file => JSON.parse(readFileSync(join(ROOT, file), 'utf8'))
const props = read('src/props.json'), surfaces = read('src/textures/surfaces.json'), fits = Object.fromEntries(Object.entries(surfaces).map(([name, s]) => [name, s.fit]))
// Every pixel of a photograph is a square of this many rendered ones a side
const FINE = 4, rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
const floor = (texture, more) => panel(texture, [24, 24], [0, 0, 8], { turn: [-90, 0, 0], tile: 1.2, ...more }), wall = (texture, z = -1.6, more) => panel(texture, [14, 8], [0, 0, z], { tile: 1.2, ...more })
// Light from one side with a little of the sky behind it, and a second lamp from behind to draw the edge of a figure
const lit = (back, { side = -1, key = 2.2, tint = '#fff0dc', rim = '#ffffff', edge = 2.4, fill = 0.32 } = {}) => ({ sky: { zenith: back[0], horizon: back[1] }, ambient: back[1], fill, key: { from: [side * 0.75, 0.65, 0.7], color: tint, power: key }, lamps: [{ at: [-side * 1.1, 2.2, -1.1], color: rim, power: edge, reach: 2.6 }] })

const COAT = { face: 'feminine_sharp', build: 'slim', top: 'tweed', sleeve: 'tweed', robe: undefined, skirt: 'tweed', hem: 0.66, legs: 'cotton_black', feet: 'leather_black', gloves: 'leather_black', skin: 'deep', iris: 'amber', eyes: 'upturned', brows: 'arched', hair: 'black', cut: 'bun', mouth: 'berry', marks: ['eyeshadow', 'kohl'], collar: 'fur', gear: ['scarf:wool_navy'] }
const GOWN = { face: 'feminine', build: 'slim', top: 'satin_gold', skirt: 'satin_gold', hem: 0.94, sleeves: 'none', sleeve: 'satin_gold', legs: 'satin_gold', skin: 'umber', iris: 'dark', eyes: 'lashes', brows: 'soft', hair: 'curly_black', cut: 'afro', mouth: 'red', marks: ['eyeshadow'] }
const SUIT = { face: 'masculine_sharp', build: 'slim', top: 'garment_suit', sleeve: 'cotton_black', legs: 'cotton_black', feet: 'leather_black', skin: 'golden', iris: 'dark', eyes: 'narrow', brows: 'straight', hair: 'black', cut: 'swept' }
const RED = { face: 'feminine_strong', build: 'average', top: 'velvet_red', skirt: 'velvet_red', hem: 0.9, sleeve: 'velvet_red', legs: 'velvet_red', feet: 'leather_black', skin: 'porcelain', iris: 'green', eyes: 'lashes', brows: 'arched', hair: 'auburn', cut: 'long', mouth: 'red', marks: ['eyeshadow'] }
const PUFFER = { face: 'youth', build: 'slim', top: 'puffer_nylon', sleeve: 'puffer_nylon', legs: 'corduroy', feet: 'shoe_canvas', collar: 'puffer_nylon', skin: 'tan', iris: 'hazel', hair: 'pink', cut: 'undercut', mouth: 'thin', worn: 'sunglasses', gear: ['beanie'] }

const SHOTS = {
  // Maison Odette, winter: a low lens, one hard light, and cloth you could touch
  odette_coat: { people: [{ ...COAT, turn: 24, pose: { move: 'relax', action: 'hands_on_hips', mood: 'smug', look: [-1.2, 1.7, 3] } }], eye: [0.25, 0.95, 2.5], look: [0, 1.28, 0], fov: 19, ...lit([n2, n3], { rim: '#ffd9a0', edge: 3 }) },
  odette_gown: { people: [{ ...GOWN, turn: -42, pose: { move: 'walk', seconds: 0.1, mood: 'calm', look: [1.2, 1.8, 2.4] } }], eye: [0, 0.6, 3.6], look: [0, 1.02, 0], fov: 23, ...lit([b1, b2], { side: 1, tint: '#ffe9c0', rim: '#9ad3fa', edge: 4 }), parts: [floor('marble_dark')] },
  odette_portrait: { people: [{ ...RED, gear: ['fedora'], turn: 32, pose: { move: 'relax', mood: 'calm', look: [0.3, 1.58, 3] } }], eye: [0, 1.56, 1.1], look: [0.02, 1.6, 0], fov: 20, ...lit([ink, g2], { key: 0.95, fill: 0.2, edge: 3 }), grade: [ink, ink, g1, g2, g3, g5, white] },
  odette_wide: { size: [256, 128], people: [{ ...SUIT, at: [-0.52, 0, 0], turn: 30, pose: { move: 'relax', action: 'fold_arms', look: [0.4, 1.6, 3] } }, { ...RED, at: [0.06, 0, 0.3], turn: -14, pose: { move: 'relax', action: 'hands_on_hips', look: [-0.6, 1.6, 3] } }, { ...PUFFER, at: [0.62, 0, -0.1], turn: -34, pose: { move: 'relax', look: [0.2, 1.6, 3] } }], eye: [0, 1.0, 3.2], look: [0.05, 1.36, 0], fov: 33, ...lit([k1, k2], { rim: '#ffffff', edge: 3 }) },
  // The barber's four heads, as photographs from the chair
  ...Object.fromEntries([['cut_swept', { ...SUIT }], ['cut_afro', { face: 'masculine', skin: 'deep', iris: 'dark', hair: 'curly_black', cut: 'afro', beard: 'short', mouth: 'smile', top: 'garment_tshirt' }], ['cut_mohawk', { face: 'feminine_sharp', skin: 'fair', iris: 'blue', hair: 'pink', cut: 'mohawk', mouth: 'smirk', marks: ['kohl'], top: 'leather_black' }], ['cut_beard', { face: 'elder_masculine', skin: 'olive', iris: 'grey', hair: 'grey', cut: 'cropped', beard: 'full', brows: 'thick', mouth: 'smile', marks: ['wrinkles_eyes'], top: 'garment_shirt_flannel' }]].map(([name, who], i) => [name, { size: [64, 96], people: [{ ...who, turn: i % 2 ? -26 : 26, pose: { move: 'relax', look: [0, 1.62, 3] } }], eye: [0, 1.63, 1.3], look: [0, 1.63, 0], fov: 15, ...lit([['#1f5fb8', '#9ad3fa'], ['#a8621a', '#fbe08a'], ['#4c2a8c', '#d9b8f5'], ['#1f6b2a', '#a9ea9a']][i]) }])),
  smile: { people: [{ face: 'feminine_soft', skin: 'brown', iris: 'hazel', eyes: 'closed_happy', hair: 'curly_brown', cut: 'curly', mouth: 'laugh', marks: ['dimples'], top: 'cotton_yellow', sleeve: 'cotton_yellow', turn: 16, pose: { move: 'relax', look: [0.1, 1.7, 3], mood: 'joyful' } }], eye: [0.02, 1.6, 1.15], look: [0.02, 1.58, 0], fov: 20, ...lit(['#3fc9c3', '#d6f7f4'], { key: 1.9, fill: 0.5 }) },
  new_home: { people: [{ face: 'masculine_soft', skin: 'brown', hair: 'curly_black', cut: 'curly', worn: 'glasses_round', mouth: 'grin', beard: 'stubble', top: 'garment_shirt_flannel', sleeve: 'flannel_plaid', at: [-0.3, 0, 0], turn: 16, pose: { move: 'relax', action: 'hold_both', mood: 'happy', look: [0.3, 1.6, 3] } }, { face: 'feminine', skin: 'rose', hair: 'blonde', cut: 'bob', mouth: 'laugh', eyes: 'lashes', top: 'aran_cable', sleeve: 'aran_cable', at: [0.32, 0, 0.1], turn: -14, pose: { move: 'relax', action: 'cheer', seconds: 0.5, mood: 'joyful', look: [0, 1.6, 3] } }], eye: [0, 1.4, 2.5], look: [0, 1.38, 0], fov: 26, parts: [box('cardboard', [0.36, 0.28, 0.3], [-0.2, 1.02, 0.42], { turn: [0, 16, 0], tile: 1.6 })], ...lit([a3, a4], { fill: 0.5 }) },
  lighthouse: { people: [{ face: 'masculine', build: 'athletic', skin: 'fair', hair: 'brown', cut: 'swept', beard: 'short', top: 'wool_navy', sleeve: 'wool_navy', skirt: 'wool_navy', hem: 0.6, legs: 'cotton_black', feet: 'leather_black', gear: ['lantern'], at: [0.16, 0, 0.5], turn: 150, pose: { action: 'hold' } }], parts: [tube('enamel_white', 0.5, 5, [-1.7, 0, -7], { top: 0.34, sides: 16, tile: 1 }), tube('light_bulb', 0.26, 0.5, [-1.7, 5, -7], { sides: 12 }), lathe('plastic_red', [[0.44, 0], [0.05, 0.4]], [-1.7, 5.5, -7], { sides: 14 }), ball('basalt', 1.9, [-1.5, -1.6, -6.6], { sides: 14, tile: 1 }), ball('basalt', 3, [2.6, -3.4, -5], { sides: 14, tile: 1 }), floor('basalt', { size: [5, 4], at: [0, 0, 0] })], eye: [0.5, 0.8, 4.2], look: [-0.3, 1.9, -1], fov: 33, sky: { zenith: '#0b1a33', horizon: '#179e9a' }, ambient: '#1f5fb8', fill: 0.4, key: { from: [0.6, 0.5, -0.4], color: '#9ad3fa', power: 1.2 }, lamps: [{ at: [-1.7, 5.3, -6.4], color: '#ffe08a', power: 5, reach: 4 }, { at: [0.5, 0.9, 0.7], color: '#ffb04a', power: 2, reach: 1 }] },
  // Things, with the light low so that they have a side
  croissant: { props: [{ prop: 'croissant', at: [0, 0.02, 0], turn: 200, scale: 1 }, { prop: 'croissant', at: [0.13, 0.02, -0.13], turn: 150 }, { prop: 'croissant', at: [-0.14, 0.02, -0.15], turn: 240 }], parts: [tube('ceramic_blue', 0.26, 0.02, [0, 0, -0.05], { sides: 30, tile: 0.5 }), floor('gingham_red', { tile: 0.3 }), ...range(0, 14).map(i => box('bread_crust', [0.008, 0.003, 0.006], [Math.cos(i * 2.4) * (0.1 + i * 0.008), 0.02, 0.06 + Math.sin(i * 2.4) * 0.07], { turn: [0, i * 40, 0] }))], eye: [0.03, 0.2, 0.36], look: [0, 0.045, -0.03], fov: 34, ...lit(['#e58aa8', '#fbd6e3'], { key: 1.9, tint: '#ffe2b8', fill: 0.36 }) },
  cake: { props: [{ prop: 'cake', at: [0, 0.16, 0], turn: 30 }], parts: [tube('porcelain', 0.2, 0.02, [0, 0.14, 0], { sides: 24 }), tube('porcelain', 0.05, 0.14, [0, 0, 0], { top: 0.04, sides: 14 }), floor('satin_gold', { tile: 0.5 })], eye: [0, 0.38, 0.72], look: [0, 0.19, 0], fov: 31, ...lit(['#0f6a6a', '#3fc9c3'], { key: 2, edge: 3 }) },
  coffee: { props: [{ prop: 'coffee_cup', at: [0, 0, 0], turn: 30 }], parts: [floor('leather_brown', { tile: 0.3 }), ...range(0, 16).map(i => ball('wood_walnut', 0.009, [Math.cos(i * 2.4) * (0.1 + i * 0.008), 0, Math.sin(i * 2.4) * (0.1 + i * 0.006)], { stretch: [1.3, 0.8, 1], sides: 6, rings: 4, tile: 0.1 }))], eye: [0, 0.15, 0.36], look: [0, 0.065, 0], fov: 27, ...lit(['#8a3a12', '#f7a733'], { key: 2.6, tint: '#ffe0b0', edge: 3 }) },
  roadster: { size: [256, 128], props: [{ prop: 'car_sports', at: [-0.15, 0, 0], turn: 52 }], parts: [floor('asphalt', { size: [80, 80], at: [0, 0, 20], tile: 2 })], eye: [0, 0.75, 6.4], look: [0, 0.62, 0], fov: 42, sky: { zenith: '#2a1a5c', horizon: '#f58aa8' }, ambient: '#b88ad9', fill: 0.4, key: { from: [0.8, 0.35, 0.5], color: '#ffb87a', power: 2.4 }, lamps: [{ at: [-3, 1.6, -2], color: '#5cb0f2', power: 4, reach: 4 }, { at: [2.6, 1.2, 2.8], color: '#ff9ac0', power: 2, reach: 3 }] },
  phone: { parts: [box('plastic_black', [0.09, 0.19, 0.01], [0, 0.05, 0], { turn: [-8, 28, 8], faces: { front: 'phone_screen' } }), box('chrome', [0.094, 0.194, 0.007], [0, 0.048, 0], { turn: [-8, 28, 8] }), ball('satin_violet', 0.12, [-0.1, 0, -0.16], { sides: 20, rings: 12, tile: 0.3 }), ball('chrome', 0.04, [0.09, 0, -0.03], { sides: 18, rings: 10 }), ball('chrome', 0.022, [-0.075, 0, 0.05], { sides: 14, rings: 8 }), floor('satin_violet', { tile: 0.8 })], eye: [0, 0.22, 0.66], look: [0, 0.13, 0], fov: 26, ...lit(['#4c2a8c', '#b48af0'], { key: 2.4, edge: 2, rim: '#ff9ac0' }) },
}

// To the colours of the set. Those that fall between two are woven from both. Lightness counts for most, and then whether it is
// warm or cold, so that skin in the shade stays skin
const palette = colors.map(c => ({ hex: c.hex, at: c.rgb }))
const closest = ([r, g, b]) => palette.reduce((best, c) => {
  const red = c.at[0] - r, green = c.at[1] - g, blue = c.at[2] - b, light = red * 0.3 + green * 0.59 + blue * 0.11
  const d = light ** 2 * 2.2 + (red - green) ** 2 * 1.5 + (green - blue) ** 2 * 0.22
  return d < best.d ? { d, at: c.at } : best
}, { d: Infinity }).at
function print(name, { size: [w, h] = [128, 192], people = [], props: things = [], parts = [], grade, seconds = 0, ...shot }) {
  const models = { ...props }
  people.forEach(({ at, turn, ...who }, i) => (models[`model_${i}`] = person(who)))
  const place = { lamps: [], sprites: [], ...shot, parts: parts.flat(9), props: [...things, ...people.map(({ at = [0, 0, 0], turn = 0 }, i) => ({ prop: `model_${i}`, at, turn: [0, turn, 0] }))].map(p => ({ ...p, turn: Array.isArray(p.turn) ? p.turn : [0, p.turn ?? 0, 0] })) }
  const art = loadArt(join(ROOT, 'src'), { textures: neededBy(place, models), sprites: [] }), W = w * FINE, H = h * FINE
  const seen = stage(scene(place, models, fits, art.textures)(seconds, place.eye), art, { ...place, width: W, height: H, dither: false, shadows: 1024 }), out = new Uint8Array(w * h * 4)
  // Who and what is in it, without the backdrop, so that words can go behind them
  const bare = stage(scene(place, models, fits, art.textures)(seconds, place.eye), art, { ...place, sky: undefined, lamps: [], width: w, height: h, dither: false, shadows: 64 })
  const ramp = grade?.map(rgb)
  for (const y of range(0, h)) for (const x of range(0, w)) {
    const sum = [0, 0, 0]
    for (const j of range(0, FINE)) for (const i of range(0, FINE)) for (const c of [0, 1, 2]) sum[c] += seen[((y * FINE + j) * W + x * FINE + i) * 4 + c] / FINE ** 2
    const weave = (bayer[y % 4][x % 4] + 0.5) / 16 - 0.5, light = (sum[0] * 0.3 + sum[1] * 0.59 + sum[2] * 0.11) / 255
    const found = ramp ? ramp[clamp(Math.floor(light * 1.15 * ramp.length + weave * 0.8), 0, ramp.length - 1)] : closest(sum.map(v => clamp((v - 128) * 1.12 + 128 + weave * 22, 0, 255)))
    out.set([...found, bare[(y * w + x) * 4 + 3] ? 255 : 254], (y * w + x) * 4)
  }
  writeFileSync(join(OUT, `${name}.png`), encodeRgbaPng(out, w, h))
  console.log(name)
}

// ---- Things on their own with nothing behind them, for the boxes they are sold in. [prop, turn, size], with the camera as near as
// it can be without cutting anything off
const card = [12, -24, 0], lying = [58, -28, 0], PRODUCTS = {
  ...Object.fromEntries(['2d', 'accelerator', 'robot', 'passive', 'single', 'white', 'blower', 'gaming', 'flagship'].map(name => [`graphics_${name}`, [`graphics_${name}`, card, [128, 72]]])),
  ...Object.fromEntries(['card_audio', 'card_network', 'card_flash'].map(name => [name, [name, card, [96, 64]]])),
  motherboard_gaming: ['motherboard_gaming', [6, -28, 0], [96, 96]], motherboard_green: ['motherboard_green', [6, -28, 0], [96, 96]], ...Object.fromEntries(['', '_66', '_500', '_900', '_2300', '_dual', '_six'].map(name => [`processor${name}`, [`processor${name}`, [50, 34, 0], [64, 48]]])), cooler_tower: ['cooler_tower', [14, -34, 0], [64, 80]], cooler_stock: ['cooler_stock', [38, 30, 0], [64, 48]],
  memory_green: ['memory_green', card, [96, 32]], memory_gaming: ['memory_gaming', card, [96, 32]], drive_nvme: ['drive_nvme', lying, [96, 48]], drive_ssd_25: ['drive_ssd_25', lying, [64, 64]], drive_hdd_35: ['drive_hdd_35', lying, [64, 64]], drive_dvd: ['drive_dvd', [26, -32, 0], [96, 48]],
  psu_300: ['psu_300', [24, 148, 0], [64, 64]], psu_750: ['psu_750', [30, 40, 0], [64, 64]], ...Object.fromEntries(['tower_beige', 'tower_window', 'computer_gaming', 'computer_gaming_white'].map(name => [name, [name, [10, 38, 0], [80, 96]]])),
  // Parts in other colours, and what is no part at all
  ...Object.fromEntries(['red', 'pink', 'silver'].map(name => [`graphics_${name}`, [`graphics_${name}`, card, [128, 72]]])), card_modem: ['card_modem', card, [96, 64]], motherboard_white: ['motherboard_white', [6, -28, 0], [96, 96]], cooler_white: ['cooler_white', [12, -28, 0], [64, 80]], memory_white: ['memory_white', card, [96, 32]],
  drive_nvme_1tb: ['drive_nvme_1tb', lying, [96, 48]], ...Object.fromEntries(['ssd_4tb', 'hdd_4tb', 'hdd_80gb', 'external'].map(name => [`drive_${name}`, [`drive_${name}`, lying, [64, 64]]])), ...Object.fromEntries(['550', '1000'].map(name => [`psu_${name}`, [`psu_${name}`, [30, 40, 0], [64, 64]]])),
  ...Object.fromEntries(['joystick_classic', 'joystick_flight', 'wheel_racing', 'headset_gaming', 'headphones_studio', 'webcam_ball', 'trackball', 'monitor_lcd_15'].map(name => [name, [name, [16, -28, 0], [80, 80]]])), microphone_desk: ['microphone_desk', [10, -28, 0], [48, 96]], monitor_gaming_27: ['monitor_gaming_27', [8, -24, 0], [96, 80]],
  ...Object.fromEntries(['grey', 'black', 'white', 'red'].map(name => [`gamepad_${name}`, [`gamepad_${name}`, [46, -18, 0], [80, 64]]])), ...Object.fromEntries(['speakers_beige', 'speakers_black', 'router_gaming', 'printer_inkjet'].map(name => [name, [name, [14, -26, 0], [96, 80]]])),
  ...Object.fromEntries(['gaming', 'compact', 'beige'].map(name => [`keyboard_${name}`, [`keyboard_${name}`, [52, -14, 0], [128, 48]]])), tablet_drawing: ['tablet_drawing', [50, -18, 0], [112, 72]],
  ...Object.fromEntries(['office', 'media', 'netbook_blue', 'netbook_pink', 'slim_silver', 'slim_coral', 'studio', 'gaming'].map(name => [`laptop_${name}`, [`laptop_${name}`, [14, -26, 0], [112, 80], { open: { lid: 1 } }]])),
  // On the front of games
  game_starfall: ['ship_fighter', [24, -36, 14], [96, 64]], game_kesh: ['orc', [0, 24, 0], [64, 96], { action: 'cheer', seconds: 0.4, mood: 'angry' }], game_rally: ['car_sports', [8, 40, 0], [96, 48]], game_deep: ['shark', [4, 40, 0], [96, 64]], game_patrol: ['trooper', [0, -24, 0], [64, 96], { action: 'guard' }],
  game_harvest: ['cow_highland', [4, 50, 0], [96, 80]], game_orbital: ['ship_shuttle', [26, 40, 0], [96, 64]], game_kingdoms: ['knight_captain', [0, 20, 0], [64, 96], { action: 'fold_arms' }],
}
function product(name, [prop, turn, [w, h], pose]) {
  const place = { lamps: [], sprites: [], parts: [], props: [{ prop, at: [0, 0, 0], turn, ...(pose && { play: pose }) }], ...lit(['#a9c4e0', '#d6e4f2'], { key: 1.15, fill: 0.42, tint: '#ffffff' }) }, art = loadArt(join(ROOT, 'src'), { textures: neededBy(place, props), sprites: [] }), W = w * FINE, H = h * FINE, far = 60
  const things = scene(place, props, fits, art.textures)(pose?.seconds ?? 0, [0, 0, far]), points = things.flatMap(t => t.p), [[x0, x1], [y0, y1]] = [0, 1].map(k => points.reduce(([a, b], p) => [Math.min(a, p[k]), Math.max(b, p[k])], [Infinity, -Infinity])), mid = [(x0 + x1) / 2, (y0 + y1) / 2, 0]
  const across = Math.max(x1 - x0, ((y1 - y0) * w) / h) * 1.04, away = Math.max(1, across) * 12, size = Math.max(x1 - x0, y1 - y0)
  // Two lamps as far from it as it is large, so that small things are lit like large ones
  const lamps = [[-1, 1.1, 1.2, '#ffffff', 0.5], [1.3, 0.7, -0.7, '#c8e4ff', 1.5], [0.9, -0.2, 1.4, '#ffe6c8', 0.35]].map(([x, y, z, color, power]) => ({ at: [mid[0] + x * size, mid[1] + y * size, z * size], color, power, reach: size * 1.6 }))
  const seen = stage(Object.assign(things, { lamps }), art, { ...place, lamps, sky: undefined, eye: [mid[0], mid[1], away], look: mid, fov: (2 * Math.atan(across / 2 / away) * 180) / Math.PI, width: W, height: H, dither: false, shadows: 1024 }), out = new Uint8Array(w * h * 4)
  for (const y of range(0, h)) for (const x of range(0, w)) {
    const sum = [0, 0, 0]
    let on = 0
    for (const j of range(0, FINE)) for (const i of range(0, FINE)) {
      const k = ((y * FINE + j) * W + x * FINE + i) * 4
      if (!seen[k + 3]) continue
      on += 1
      for (const c of [0, 1, 2]) sum[c] += seen[k + c]
    }
    if (on < (FINE * FINE) / 2) continue
    const weave = (bayer[y % 4][x % 4] + 0.5) / 16 - 0.5
    out.set([...closest(sum.map(v => clamp((v / on - 118) * 1.14 + 128 + weave * 14, 0, 255))), 255], (y * w + x) * 4)
  }
  writeFileSync(join(OUT, `product_${name}.png`), encodeRgbaPng(out, w, h))
  console.log(`product_${name}`)
}

mkdirSync(OUT, { recursive: true })
const wanted = process.argv.slice(2)
for (const [name, shot] of Object.entries(SHOTS)) if (!wanted.length || wanted.includes(name)) print(name, shot)
for (const [name, shot] of Object.entries(PRODUCTS)) if (!wanted.length || wanted.includes('products') || wanted.includes(`product_${name}`)) product(name, shot)
