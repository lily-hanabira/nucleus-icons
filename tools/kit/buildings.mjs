// Whole buildings and the shops in them, each a place of its own that can be set down in another place. A building has its
// front in line with z 0, facing +z, and goes back from there. Walls have real holes with windows in them and rooms behind
import { range } from '../pixels.mjs'
import { box, panel, lathe, tube, ball, each } from '../prop-lib.mjs'
import { HOLES } from './structures.mjs'

export const STOREY = 3.2
const flat = list => [list].flat(9).filter(Boolean)
const put = (prop, x, z, turn = 0, y = 0, more) => ({ prop, at: [x, y, z], ...(turn && { turn: [0, turn, 0] }), ...more })
// How far off the floor things start
const FOOT = [[/office/, 0.8], [/tall/, 0.3], [/bay/, 0.5], [/bathroom/, 1.3], [/barred/, 1.2], [/window/, 0.95], [/balcony/, 0.1], [/door_(back|fire|front)/, 0.15], [/./, 0]]
const footOf = name => FOOT.find(([test]) => test.test(name))[1]
const HOMES = ['room_living', 'room_drawn', 'room_bedroom', 'room_kitchen', 'room_drawn', 'room_study', 'room_bedroom'], home = n => HOMES[n % HOMES.length]
// Places for n things along a wall, gap metres from one to the next
const along = (n, gap) => range(0, n).map(i => (i - (n - 1) / 2) * gap)

// One side of a building. rows are storeys, each [height of its floor, [[x, prop, room], ...]] with x from the middle of the side
function side({ at: [x0, z0] = [0, 0], turn = 0, w, from = 0, high, wall, tile = 1, rows = [] }) {
  const a = turn / 57.2958, to = (x, y, z = 0) => [x * Math.cos(a) + z * Math.sin(a) + x0, y, z * Math.cos(a) - x * Math.sin(a) + z0], spun = turn && { turn: [0, turn, 0] }
  const all = rows.flatMap(([y, list]) => list.map(([x, prop, room]) => ({ x, y, prop, room })))
  return {
    parts: [{ shape: 'wall', texture: wall, size: [w, high - from], at: to(0, from), holes: all.filter(o => HOLES[o.prop]).map(({ x, y, prop }) => [x, y + footOf(prop) - from, ...HOLES[prop]]), thick: 0.3, reveal: 'plaster', tile, ...spun }],
    props: all.flatMap(({ x, y, prop, room }) => [{ prop, at: to(x, y + (HOLES[prop] ? footOf(prop) : 0)), ...spun }, room && { prop: room, at: to(x, y + 0.02), ...spun }].filter(Boolean)),
  }
}
// A flat roof with a wall round it
const roof = (w, d, y, wall, { high = 0.7, rim = 'concrete' } = {}) => [
  box('roof_felt', [w - 0.1, 0.2, d - 0.1], [0, y - 0.12, -d / 2], { tile: 1.2 }), each([[w, 0.28, 0, -0.14], [w, 0.28, 0, 0.14 - d], [0.28, d, 0.14 - w / 2, -d / 2], [0.28, d, w / 2 - 0.14, -d / 2]], ([a, b, x, z]) => [box(wall, [a, high, b], [x, y, z], { tile: 1 }), box(rim, [a + 0.1, 0.08, b + 0.1], [x, y + high, z], { tile: 0.8 })]),
]
// Two slopes with a ridge along x
const gable = (w, d, y, high, tiles, wall) => [box(tiles, [w + 0.1, high, d + 0.5], [0, y, -d / 2], { taper: [1, 0.02], tile: 1.1, faces: { left: wall, right: wall, bottom: 'plaster' } }), box('enamel_white', [w + 0.1, 0.12, 0.14], [0, y - 0.1, 0.26]), box('enamel_white', [w + 0.1, 0.12, 0.14], [0, y - 0.1, -d - 0.26])]
const pipe = (x, z, storeys, foot, turn = 0) => [put('drainpipe_foot', x, z, turn, 0), ...range(1, storeys + 1).map(k => put('drainpipe', x, z, turn, foot + (k - 1) * STOREY))]
const escape = (x, z, storeys, foot, turn = 180) => [put('fire_escape_ladder', x, z, turn, foot - 3.25), ...range(0, storeys).map(k => put('fire_escape', x, z, turn, foot + k * STOREY))]

// The street a building is seen on when it stands alone. It stays behind when the building goes somewhere else
const alone = (w = 60, d = 60) => [panel('paving_stone', [w, d], [0, -0.005, d / 2 - 6], { turn: [-90, 0, 0], tile: 1.2, shadow: false, alone: true })]
const seen = (title, kind, eye, look, more) => ({ title, kind, eye, look, fov: 58, hour: 14, shadows: 2048, key: { from: [0.55, 0.75, 0.62], color: '#fff0c8', power: 1.55 }, ambient: '#a9d6f7', fill: 0.5, sky: { zenith: '#2f86e0', horizon: '#d6eefc', cubes: [['skybox_fair', 1]] }, lamps: [], sprites: [], ...more })

export function buildings() {
  const places = {}
  // ---- Shops, six metres wide and as deep, for the ground floor of any building. The front is out in the street, and all
  // the rest is a room with lamps of its own
  const shop = (name, title, { floor, wall, back = wall, when = 'shop', color = '#fdf5d9', power = 1.5, parts, props }) => {
    const R = { room: 'shop' }, w = 5.84, d = 6, z0 = -0.2, lights = [[-1.5, -1.9], [1.5, -1.9], [-1.5, -4.4], [1.5, -4.4]]
    places[`shop_${name}`] = seen(title, 'shop', [1.2, 1.7, 4.6], [0.1, 1.5, -2], {
      fov: 66, lamps: [...[[0, 2.9, -1.8], [0, 2.9, -4.4]].map(at => ({ at, color, power, reach: 3.2, when, ...R })), { at: [-0.6, 1.5, 1.3], color, power: 0.8, reach: 1.9, when: 'dark' }],
      parts: flat([alone(), flat([
        panel(floor, [w, d], [0, 0.01, z0], { turn: [-90, 0, 0], tile: 1, shadow: false }), panel('plaster', [w, d], [0, 3.36, z0 - d], { turn: [90, 0, 0], tile: 1, shadow: false }), panel(back, [w, 3.36], [0, 0, z0 - d], { tile: 1 }), each([-1, 1], s => panel(wall, [d, 3.36], [s * w / 2, 0, z0 - d / 2], { turn: [0, s * -90, 0], tile: 1 })),
        lights.map(([x, z]) => panel('light_panel', [0.9, 0.35], [x, 3.35, z], { turn: [90, 0, 0], shadow: false, when })), parts,
      ]).map(p => ({ ...p, ...R }))]),
      props: [put(`shop_front_${name}`, 0, 0), ...props.map(p => ({ ...p, ...R }))],
    })
  }
  const keeps = (x, z, look) => put('shopkeeper', x, z, 0, 0, { play: { move: 'relax', mood: 'happy', look } })
  shop('cafe', 'Café', {
    floor: 'laminate_walnut', wall: 'paint_two_tone', back: 'brick_white',
    parts: [box('wood_walnut', [3.2, 1.02, 0.6], [-1, 0, -4.4], { tile: 0.8 }), box('marble_dark', [3.3, 0.05, 0.7], [-1, 1.02, -4.4], { tile: 1 }), each([1.5, 1.95], y => [box('wood_oak', [2.6, 0.04, 0.26], [-1, y, -6.05], { tile: 0.8 }), each(range(0, 9), i => lathe('porcelain', [[0.04, 0], [0.055, 0.1]], [-2.1 + i * 0.27, y + 0.04, -6.05], { open: 'top', double: true, sides: 7 }))]), panel('sign_coffee', [1.5, 0.5], [-1, 2.45, -6.17]), box('wood_walnut', [0.5, 0.9, 1.6], [2.6, 0, -4.9], { tile: 0.8 }),
      each([-1.9, -1, -0.1], x => [tube('rubber', 0.008, 0.8, [x, 2.56, -4.4], { sides: 4 }), tube('lamp_shade', 0.16, 0.18, [x, 2.4, -4.4], { top: 0.06, sides: 9, when: 'shop' })])],
    props: [put('coffee_machine', -2.1, -4.45, 180, 1.07), put('till', 0.2, -4.45, 180, 1.07), put('cake', -1.2, -4.35, 0, 1.07), put('coffee_machine', 2.6, -5.2, -90, 0.9), keeps(-0.6, -5.2, [0.9, 1.4, -3.2]), put('cafe_table', -1.7, -2.2), put('cafe_chair', -2.35, -2.2, 90), put('cafe_chair', -1.05, -2.2, -90), put('drinker', -2.35, -2.2, 90, 0, { play: { move: 'sit', action: 'drink', mood: 'happy' } }), put('flowers_vase', -1.7, -2.2, 0, 0.74), put('cafe_table', 0.5, -2.7), put('cafe_chair', 0.5, -3.3, 0), put('planter', 2.5, -1.6, 90)],
  })
  shop('bakery', 'Bakery', {
    floor: 'tile_floor', wall: 'tile_metro',
    parts: [box('tile_metro', [3.4, 0.95, 0.6], [-1, 0, -4], { tile: 0.8 }), box('wood_oak', [3.5, 0.05, 0.7], [-1, 0.95, -4], { tile: 1 }), panel('sign_bakery', [1.6, 0.5], [-1, 2.6, -6.17]), each([1.1, 1.6, 2.1], y => [box('wood_oak', [3.2, 0.04, 0.4], [-1, y, -5.95], { turn: [6, 0, 0], tile: 0.8 }), each(range(0, 8), i => ball((i * 3 + y * 10) % 4 < 1 ? 'bread_crumb' : 'bread_crust', 0.15, [-2.4 + i * 0.4, y + 0.04, -5.92], { squash: 0.62, sides: 8, rings: 5, tile: 0.4 }))]),
      each(range(0, 5), i => ball('bread_crust', 0.12, [-2.4 + i * 0.3, 1, -3.9], { squash: 0.6, sides: 8, rings: 4, tile: 0.4 }))],
    props: [put('till', 0.3, -4, 180, 1), put('cake', -0.5, -3.95, 0, 1), keeps(-0.4, -4.9, [1.2, 1.4, -2.4]), put('stand_bakery', 2.6, -3.2, -90), put('person_dress', 0.6, -2.7, 190, 0, { play: { move: 'relax', action: 'talk', mood: 'happy', look: [-0.4, 1.5, -4.9] } })],
  })
  const shelves = [...[-1.6, -2.9, -4.2].flatMap(z => [put('bookcase', -2.66, z, 90), put('bookcase', 2.66, z - 0.9, -90)]), ...[-1.9, -0.65, 0.6, 1.85].map(x => put('bookcase', x, -5.95))]
  shop('books', 'Bookshop', {
    floor: 'laminate_oak', wall: 'wallpaper_damask_green', when: 'shop', color: '#fbe08a',
    parts: [panel('carpet_red', [1.8, 2.6], [0, 0.016, -1.8], { turn: [-90, 0, 0] }), box('wood_walnut', [1.5, 0.7, 0.8], [-0.4, 0, -3], { tile: 0.8 }), each(range(0, 6), i => box(['leather_brown', 'book_holy', 'leather_tan'][i % 3], [0.2, 0.05 + (i % 3) * 0.04, 0.26], [-1 + i * 0.24, 0.7, -3 + (i % 2) * 0.16], { turn: [0, i * 17, 0] }))],
    props: [...shelves, put('armchair', 1.5, -4.4, -40), put('lamp_floor', 2.2, -5.2), put('books_stacked', 0.8, -4.9), put('cat_black_asleep', 0.7, -4), put('reader', -1.2, -4.3, 30, 0, { play: { action: 'read' } })],
  })
  shop('arcade', 'Arcade', {
    floor: 'carpet_ornate', wall: 'void_black', back: 'led_matrix', when: 'late', color: '#d78ad2', power: 1.8,
    parts: [each([[-2.4, -1.7, 90], [-2.4, -2.7, 90], [-2.4, -3.7, 90], [-1.2, -5.5, 0], [0, -5.5, 0], [1.2, -5.5, 0], [2.4, -3.4, -90], [2.4, -4.4, -90]], ([x, z, a], i) => {
      const s = Math.sin(a / 57.3), c = Math.cos(a / 57.3), to = (u, y, v) => [x + u * c + v * s, y, z + v * c - u * s], skin = ['plastic_red', 'plastic_blue', 'plastic_green', 'plastic_yellow'][i % 4], turn = [0, a, 0]
      return [box(skin, [0.72, 0.9, 0.7], to(0, 0, 0), { turn, tile: 0.8 }), box(skin, [0.72, 0.95, 0.42], to(0, 0.9, -0.14), { turn, tile: 0.8 }), box('plastic_black', [0.66, 0.05, 0.3], to(0, 0.9, 0.2), { turn }), panel(['screen_radar', 'screen_chart', 'screen_targeting', 'screen_starmap'][i % 4], [0.54, 0.46], to(0, 1.05, 0.08), { turn, when: 'late' }), box(skin, [0.72, 0.24, 0.5], to(0, 1.85, -0.1), { turn, faces: { front: ['neon_pink', 'neon_blue', 'neon_green'][i % 3] }, when: 'late' }), tube('plastic_red', 0.02, 0.1, to(-0.16, 0.95, 0.24), { sides: 5 }), ball('plastic_yellow', 0.035, to(-0.16, 1.03, 0.24), { sides: 6, rings: 4 })]
    }), each([['neon_pink', 2.7], ['neon_blue', 2.85]], ([t, y]) => box(t, [5.6, 0.05, 0.05], [0, y, -6.1], { when: 'late' })), each([-2.86, 2.86], x => box('neon_pink', [0.05, 0.05, 5.4], [x, 2.75, -3.2], { when: 'late' }))],
    props: [put('stool', -1.6, -2.7, 90), put('person_tshirt', -1.45, -1.7, -90, 0, { play: { move: 'relax', action: 'hold_both', mood: 'joyful', look: [-2.4, 1.2, -1.7] } }), put('person_casual', 0, -4.6, 180, 0, { play: { action: 'hands_on_hips', look: [0, 1.2, -5.5] } }), put('slush_machine', 2.55, -1.9, -90, 0.9), put('crate_metal', 2.5, -1.9, 90)],
  })
  const bucket = (x, y, z, i, r = 0.14) => [tube('metal_corrugated', r * 0.8, r * 1.9, [x, y, z], { top: r, sides: 8, tile: 0.3 }), ball('leaves', r * 1.25, [x, y + r * 1.7, z], { sides: 7, rings: 4, tile: 0.4 }), each([[-0.5, 2.4], [0.5, 2.6], [0, 3]], ([u, v], k) => ball(['plastic_red', 'plastic_yellow', 'plastic_white', 'neon_pink'][(i + k) % 3], r * 0.38, [x + u * r, y + v * r, z + r * 0.5], { sides: 6, rings: 3 }))]
  shop('flowers', 'Flower shop', {
    floor: 'tile_floor', wall: 'paint_white', back: 'panel_beadboard',
    parts: [each([[0, -5.8], [0.45, -5.4], [0.9, -5]], ([y, z], k) => [box('wood_planks_painted', [3.6, 0.45, 0.42], [-0.8, y, z - k * 0.82], { tile: 0.8 })]).slice(0, 2), each(range(0, 8), i => bucket(-2.4 + i * 0.46, 0.46, -5.7, i)), each(range(0, 6), i => bucket(-2.55, 0, -1.8 - i * 0.5, i, 0.18)), box('wood_oak', [1.4, 0.95, 0.6], [1.6, 0, -4.6], { tile: 0.8 }), each(range(0, 4), i => bucket(0 + i * 0.4, 0, -2.6 + (i % 2) * 0.4, i + 1, 0.16))],
    props: [put('till', 1.9, -4.6, 180, 0.95), put('flowers_vase', 1.3, -4.6, 0, 0.95), keeps(1.6, -5.4, [0.6, 1.4, -3]), put('planter', 2.5, -2.4, 90), put('tree_blossom', 2.3, -1.2, 0, 0, { scale: 0.34 }), put('person_flannel', 0.2, -3.8, 60, 0, { play: { action: 'hold', look: [1.6, 1.2, -5.4] } })],
  })

  // ---- Buildings. on is the floor of the first storey, over whatever the ground floor is
  const build = (name, title, { w, d, on, storeys, wall, top = 0.35, sides, parts = [], props = [], eye, look, cornice }) => {
    const high = on + storeys * STOREY + top, made = sides.map(s => side({ high, wall, ...s }))
    places[`building_${name}`] = seen(title, 'building', eye ?? [w * 0.55, 1.8, Math.max(w, high) * 0.95 + 2], look ?? [0, high * 0.42, -d * 0.2], { parts: flat([alone(90, 90), made.map(s => s.parts), cornice && box(cornice, [w + 0.3, 0.4, 0.5], [0, high - 0.2, 0.05]), parts]), props: flat([made.map(s => s.props), props]) })
  }
  const up = (on, n, list, from = 0) => range(from, n).map(k => [on + k * STOREY, list(k)])
  const left = (w, d) => ({ at: [-w / 2, -d / 2], turn: -90, w: d }), right = (w, d) => ({ at: [w / 2, -d / 2], turn: 90, w: d }), rear = (w, d) => ({ at: [0, -d], turn: 180, w })
  const inside = (place, x, y = 0, z = 0, more) => ({ place, at: [x, y, z], ...more })
  const pier = (x, high, texture, wide = 0.2) => box(texture, [wide, high, 0.5], [x, 0, -0.25], { tile: 1 })

  // Red brick on a corner, with two shops under three floors of flats
  {
    const w = 12.4, d = 9, on = 3.6, n = 3, cols = along(4, 3.04), kinds = ['window_sash', 'window_boxed', 'window_sash_open', 'window_sash']
    build('corner', 'Corner flats over shops', {
      w, d, on, storeys: n, wall: 'brick_red', cornice: 'trim_dentil',
      sides: [{ w, from: 3.46, rows: up(on, n, k => cols.map((x, i) => ((i + k) % 4 === 1 && k ? [x, 'balcony_iron', home(i + k * 3)] : [x, kinds[(i * 3 + k) % 4], home(i + k * 3)]))) }, { ...right(w, d), rows: up(on, n, k => along(2, 4).map((x, i) => [x, kinds[(i + k) % 4], home(i + k)])) }, { ...left(w, d), rows: up(on, n, k => [[0, 'window_sash', home(k + 1)]]) },
        { ...rear(w, d), rows: [[0, [[-4.4, 'door_back'], [-1.4, 'window_barred', 'room_drawn'], [1.4, 'door_back'], [4.4, 'window_barred', 'room_drawn']]], ...up(on, n, k => [[-4.4, 'window_sash', home(k + 4)], [-2.2, 'window_bathroom', 'room_drawn'], [1.2, 'door_fire'], [4.4, 'window_casement', home(k + 2)]])] }],
      parts: [roof(w, d, on + n * STOREY + 0.35, 'brick_red'), each([-6.1, 6.1], x => pier(x, 3.5, 'stone_blocks_sand')), box('concrete', [w + 0.1, 0.16, 0.4], [0, 3.46, -0.08], { tile: 0.8 })],
      props: [inside('shop_cafe', -3), inside('shop_flowers', 3), pipe(-6, 0, n, on), pipe(5.9, -d, n, on, 180), escape(-1.2, -d, n, on), put('air_conditioner', -5.6, -d, 180, 3), put('extractor', 5.6, -d, 180, 2.6), put('roof_plant', -2, -5, 0, on + n * STOREY + 0.4), put('satellite_dish', 4.6, 0, 0, on + STOREY * 2.2), put('chimney', 4.6, -4.4, 90, on + n * STOREY + 0.3), put('air_conditioner', w / 2, -6.6, 90, on + STOREY + 0.2)],
    })
  }
  // Old and pale, with shutters
  {
    const w = 12.4, d = 9, on = 3.6, n = 2, cols = along(4, 3.04)
    build('arcade', 'Shuttered flats over shops', {
      w, d, on, storeys: n, wall: 'stucco', cornice: 'trim_egg_dart',
      sides: [{ w, from: 3.46, rows: up(on, n, k => cols.map((x, i) => [x, k ? 'window_shutters' : i % 3 ? 'window_tall' : 'balcony_iron', home(i * 2 + k)])) }, { ...right(w, d), rows: up(on, n, k => [[-2, 'window_shutters', home(k)]]) }, { ...left(w, d), rows: up(on, n, k => [[2, 'window_shutters', home(k + 3)]]) }, { ...rear(w, d), rows: [[0, [[-4, 'door_back'], [4, 'door_back'], [0.4, 'window_barred', 'room_drawn']]], ...up(on, n, k => along(3, 3.8).map((x, i) => [x, i % 2 ? 'window_casement' : 'window_sash', home(i + k)]))] }],
      parts: [gable(w, d, on + n * STOREY + 0.3, 2.2, 'roof_tiles_red', 'stucco'), each([-6.1, 6.1], x => pier(x, 3.5, 'stucco')), box('trim_greek_key', [w + 0.1, 0.2, 0.36], [0, 3.46, -0.06])],
      props: [inside('shop_books', -3), inside('shop_arcade', 3), pipe(6, 0, n, on), put('chimney', -3.6, -6.2, 0, on + n * STOREY + 1.2), put('satellite_dish', -5.6, 0, 0, on + 4.6), put('meter_box', 2.4, -d, 180, 1), put('air_conditioner', -2, -d, 180, 3)],
    })
  }
  // One shop wide
  {
    const w = 6.4, d = 8.4, on = 3.6, n = 2
    build('bakery', 'Bakery with rooms above', {
      w, d, on, storeys: n, wall: 'brick_white',
      sides: [{ w, from: 3.46, rows: up(on, n, k => (k ? along(2, 2.9).map((x, i) => [x, 'window_casement', home(i + 5)]) : [[-1.45, 'window_bay', 'room_living'], [1.45, 'window_sash', 'room_kitchen']])) }, { ...right(w, d), rows: up(on, n, k => [[1.6, 'window_sash', home(k + 2)]]) }, { ...left(w, d), rows: up(on, n, k => [[0, 'window_bathroom', 'room_drawn']]) }, { ...rear(w, d), rows: [[0, [[-1.6, 'door_back'], [1.5, 'window_barred', 'room_drawn']]], ...up(on, n, k => along(2, 2.9).map((x, i) => [x, 'window_sash_open', home(i + k * 2)]))] }],
      parts: [gable(w, d, on + n * STOREY + 0.3, 2.4, 'roof_slate', 'brick_white'), each([-3.1, 3.1], x => pier(x, 3.5, 'brick_white'))], props: [inside('shop_bakery', 0), pipe(-3, 0, n, on), put('chimney', 2.3, -4.2, 90, on + n * STOREY + 2), put('extractor', -2.5, -d, 180, 2.4)],
    })
  }
  // A house in a row, with its steps in front and its yard behind
  {
    const w = 5.8, d = 8.4, on = 3.4, n = 2, end = -d - 5
    build('terrace', 'Town house with a back yard', {
      w, d, on, storeys: n, wall: 'brick_old', cornice: 'trim_dentil', eye: [5, 2, 11], look: [-0.4, 3.6, -1],
      sides: [{ w, rows: [[0, [[1.7, 'door_front', null], [-1.25, 'window_bay', 'room_living']]], ...up(on, n, k => along(2, 2.9).map((x, i) => [x, k ? 'window_sash' : 'window_tall', home(i * 2 + k + 2)]))] }, { ...right(w, d) }, { ...left(w, d) }, { ...rear(w, d), rows: [[0, [[-1.6, 'door_back'], [1.3, 'window_casement', 'room_kitchen']]], ...up(on, n, k => [[-1.45, 'window_sash', home(k + 5)], [1.2, 'window_bathroom', 'room_drawn']])] }],
      parts: [gable(w, d, on + n * STOREY + 0.3, 2.2, 'roof_slate', 'brick_old'), panel('grass_short', [w - 0.2, 3.2], [0, 0.008, end + 3.3], { turn: [-90, 0, 0], tile: 1.4, shadow: false }), panel('paving_stone', [w - 0.2, 1.9], [0, 0.008, -d], { turn: [-90, 0, 0], tile: 1, shadow: false })],
      props: [put('railings', -1.6, 1.15), put('railings', 2.86, 0.16, 90, 0, { scale: 0.5 }), pipe(-2.75, 0, n, on), put('chimney', 2.1, -4.2, 90, on + n * STOREY + 1.8), range(0, 2).flatMap(i => [put('fence_boards', -2.86, -d - 1.1 - i * 2, 90), put('fence_boards', 2.86, -d - 1.1 - i * 2, 90)]), put('fence_boards', -1.8, end), put('fence_broken', 0.25, end), put('fence_boards', 2.2, end, 0, 0, { scale: 0.7 }), put('bin_wheelie_black', -2.3, -d - 0.5, 180), put('bin_wheelie_green', -1.6, -d - 0.5, 176), put('laundry_line', 0.6, end + 1.7, 0), put('hedge', 2.4, end + 1.6, 90, 0, { scale: 0.7 }), put('satellite_dish', 2.4, -d, 180, 6)],
    })
  }
  // Concrete, with a balcony for nearly everyone
  {
    const w = 15.4, d = 9.6, on = 3.6, n = 5, cols = along(5, 3), kinds = ['balcony_washing', 'window_casement', 'balcony_glass', 'window_casement', 'balcony_washing']
    build('flats', 'Block of flats', {
      w, d, on, storeys: n, wall: 'concrete_board', eye: [9.5, 1.8, 17],
      sides: [{ w, rows: [[0, [[0, 'door_lobby', 'lobby_flats'], [-6, 'window_barred', 'room_drawn'], [-3.6, 'window_barred', 'room_drawn'], [3.8, 'window_casement', 'room_study'], [6.2, 'window_bathroom', 'room_drawn']]], ...up(on, n, k => cols.map((x, i) => [x, kinds[i], home(i * 2 + k * 3)]))] }, { ...right(w, d), rows: up(on, n, k => along(2, 4).map((x, i) => [x, 'window_casement', home(i + k)])) }, { ...left(w, d), rows: up(on, n, k => along(2, 4).map((x, i) => [x, 'window_casement', home(i + k + 3)])) },
        { ...rear(w, d), rows: [[0, [[-5, 'door_back'], [0, 'door_back'], [5, 'window_barred', 'room_drawn']]], ...up(on, n, k => cols.map((x, i) => [x, i === 2 ? 'window_bathroom' : 'window_casement', home(i + k * 2)]))] }],
      parts: [roof(w, d, on + n * STOREY + 0.35, 'concrete_board', { high: 0.5 }), each(range(0, n + 1), k => box('paint_white', [w + 0.06, 0.18, 0.06], [0, on - 0.2 + k * STOREY, 0.02], { tile: 1 }))],
      props: [put('roof_stairs', -3, -5, 0, on + n * STOREY + 0.4), put('roof_tank', 3.6, -5.6, 0, on + n * STOREY + 0.4), put('satellite_dish', -1.4, 0, 0, on + 5.4), put('satellite_dish', 4.6, 0, 0, on + 8.6), put('meter_box', -5, 0, 0, 1), each([-6.4, -5.7, 5.6], (x, i) => put(`bin_wheelie_${['black', 'blue', 'green'][i]}`, x, 0.5, i * 4)), put('bicycle_stand', 3.6, 1.2, 90)],
    })
  }
  // Offices behind brick, with someone to ask in the hall
  {
    const w = 14.8, d = 10, on = 4, n = 5, cols = along(4, 3.6)
    build('office', 'Offices with a reception', {
      w, d, on, storeys: n, wall: 'brick_brown', cornice: 'trim_greek_key', eye: [8, 1.8, 16],
      sides: [{ w, rows: [[0, [[0, 'door_lobby', 'lobby_office'], [-5.6, 'window_office', 'room_office'], [5.6, 'window_office', 'room_meeting']]], ...up(on, n, k => cols.map((x, i) => [x, 'window_office', (i + k * 3) % 5 === 2 ? 'room_meeting' : 'room_office']))] }, ...[right, left].map(f => ({ ...f(w, d), rows: up(on, n, () => along(2, 4).map(x => [x, 'window_office', 'room_drawn'])) })), { ...rear(w, d), rows: [[0, [[-4.6, 'door_loading'], [2, 'door_back'], [5.4, 'window_barred', 'room_drawn']]], ...up(on, n, k => [[-5, 'window_office', 'room_drawn'], [-1.6, 'window_office', 'room_drawn'], [1.9, 'door_fire'], [5.4, 'window_office', 'room_drawn']])] }],
      parts: [roof(w, d, on + n * STOREY + 0.35, 'brick_brown'), box('stone_blocks_sand', [w + 0.08, 0.3, 0.12], [0, on - 0.35, 0], { tile: 1 }), each([-7.2, -3.9, 3.9, 7.2], x => box('stone_blocks_sand', [0.5, on - 0.35, 0.12], [x, 0, 0.02], { tile: 1 }))],
      props: [put('roof_plant', -3, -5, 0, on + n * STOREY + 0.4), put('roof_plant', 2.4, -6, 90, on + n * STOREY + 0.4), put('roof_stairs', 5, -5, 0, on + n * STOREY + 0.4), escape(-1.9, -d, n, on), each([-6.2, -4.6], (x, i) => put('air_conditioner', x, -d, 180, on + i * STOREY - 0.8)), put('planter', -2.9, 0.7), put('planter', 2.9, 0.7), put('security_camera', 2.4, 0.1, 0, 3)],
    })
  }
  // Glass from the pavement to the sky. One sees the floors, the lamps and the desks on them
  {
    const w = 15, d = 15, on = 4.2, n = 12, rise = 3.4, high = on + n * rise, floors = range(0, n + 1).map(k => (k ? on + (k - 1) * rise : 0))
    const faces = [[0, 0, 0], [w / 2, -d / 2, 90], [0, -d, 180], [-w / 2, -d / 2, -90]], R = k => ({ room: `floor_${k}` })
    places.building_tower = seen('Glass tower', 'building', [12, 1.8, 24], [0, 14, -4], {
      lamps: floors.map((y, k) => ({ at: [0, y + (k ? 3 : 3.8), -3.4], color: k ? '#eef4ff' : '#fdf5d9', power: 1.7, reach: 5.5, when: k ? 'office' : 'always', ...R(k) })),
      parts: flat([
        alone(90, 90), floors.map((y, k) => {
          const h = k ? rise : on, top = y + h, when = k ? 'office' : 'always'
          return [
            box('concrete', [w - 0.1, 0.3, d - 0.1], [0, top - 0.3, -d / 2], { tile: 1.2, faces: { bottom: null } }), faces.map(([x, z, turn]) => [panel('window_tower', [w, h - 0.5], [x, y + 0.2, z], { turn: [0, turn, 0], tile: 3.4, double: true, shadow: false }), panel('metal_plate_dark', [w, 0.5], [x, top - 0.3, z], { turn: [0, turn, 0], tile: 1.2 })]),
            [panel(k ? 'carpet_office' : 'marble', [w - 0.2, d - 0.2], [0, y + 0.01, -0.1], { turn: [-90, 0, 0], tile: 1.4, shadow: false }), panel('plaster', [w - 0.2, d - 0.2], [0, top - 0.31, 0.1 - d], { turn: [90, 0, 0], tile: 1.4, shadow: false }), box(k ? 'paint_white' : 'panel_walnut', [6, h - 0.32, 6], [0, y, -d / 2 - 1], { tile: 1.4 }), each([-5, -1.7, 1.7, 5], x => panel('light_panel', [0.7, 1.6], [x, top - 0.32, -3.4], { turn: [90, 0, 0], shadow: false, when })), each([-5.6, 5.6], x => each([-6.4, -11], z => panel('light_panel', [0.7, 1.6], [x, top - 0.32, z], { turn: [90, 0, 0], shadow: false, when }))),
              k && each([-5.4, -2, 2, 5.4].filter((_, i) => (i + k) % 4), x => [box('laminate_oak', [1.6, 0.05, 0.8], [x, y + 0.72, -2.2], { tile: 1 }), box('plastic_grey', [1.5, 0.7, 0.06], [x, y, -2], { tile: 0.8 }), box('plastic_black', [0.6, 0.36, 0.04], [x, y + 0.84, -2.2], { faces: { back: 'screen_chart' } }), box('denim', [0.46, 0.9, 0.1], [x, y + 0.2, -3.1], { tile: 0.5 })])].flat(9).filter(Boolean).map(p => ({ ...p, ...R(k) })),
          ]
        }), faces.map(([x, z, turn]) => along(6, 2.95).map(u => box('aluminium', [0.1, high, 0.16], [x + u * Math.cos(turn / 57.2958), 0, z - u * Math.sin(turn / 57.2958)], { turn: [0, turn, 0], tile: 1.2 }))), roof(w, d, high, 'metal_plate_dark', { high: 1.1, rim: 'aluminium' }),
      ]),
      props: [put('door_lobby', 0, 0.22), put('roof_plant', -3, -6, 0, high + 0.1), put('roof_plant', 3, -8, 90, high + 0.1), put('sofa', -4.6, -2.4, 180, 0.02, R(0)), put('planter', 4.8, -1.8, 0, 0.02, R(0)), put('planter', -6.4, -1.6, 90, 0.02, R(0)), put('table_low', -4.6, -3.6, 0, 0.02, R(0))],
    })
  }
  // The supermarket, whole, with flats on top and its deliveries round the back
  {
    const w = 11.8, d = 12.8, on = 4.9, n = 3, cols = along(4, 2.94)
    build('market', 'Supermarket with flats above', {
      w, d, on, storeys: n, wall: 'brick_brown', cornice: 'trim_dentil',
      sides: [{ w, from: 4.6, rows: up(on, n, k => cols.map((x, i) => [x, ['window_sash', 'balcony_iron', 'window_casement', 'window_boxed'][(i + k * 2) % 4], home(i * 3 + k)])) }, { ...right(w, d), rows: up(on, n, k => along(3, 4).map((x, i) => [x, i === 1 ? 'balcony_glass' : 'window_casement', home(i + k * 2)])) }, { ...left(w, d), rows: up(on, n, k => [[0, 'window_sash', home(k)]]) }, { ...rear(w, d), rows: [[0, [[-3.4, 'door_loading'], [0.6, 'door_back'], [4, 'window_barred', 'room_drawn']]], ...up(on, n, k => [[-4.2, 'window_casement', home(k + 1)], [-1.4, 'window_bathroom', 'room_drawn'], [1, 'window_sash', home(k + 5)], [4.2, 'door_fire']])] }],
      parts: [roof(w, d, on + n * STOREY + 0.35, 'brick_brown'), each([-5.75, 5.75], x => pier(x, 4.62, 'stone_blocks_sand', 0.3))],
      props: [inside('supermarket', 0, 0.02, -6.5, { room: true, bright: 2 }), put('shop_front_melfood', 0, -0.06), escape(-4.2, -d, n, on), pipe(5.7, -d, n, on, 180), each([-1.2, -2.4], (x, i) => put('air_conditioner', x - 1, -d, 180, 2.6)), put('extractor', -2.3, -d, 180, 3.2), put('roof_plant', -2.6, -6, 0, on + n * STOREY + 0.4), put('roof_tank', 3, -8, 0, on + n * STOREY + 0.4), put('window_stickered', w / 2 + 0.05, -3.4, 90, 0.6), put('billboard_buzz_original', w / 2 + 0.1, -9, 90, 0.4)],
    })
  }
  // Where things are kept before they are sold
  {
    const w = 13, d = 9, on = 4, n = 1
    build('warehouse', 'Warehouse', {
      w, d, on, storeys: n, wall: 'brick_old', eye: [6, 1.8, 11], look: [-0.5, 2.6, -1],
      sides: [{ w, rows: [[0, [[-3.8, 'door_loading'], [0.2, 'door_loading'], [3.4, 'door_back'], [5.2, 'window_barred', 'room_drawn']]], [on, along(5, 2.5).map(x => [x, 'window_barred', 'room_drawn'])]] }, { ...right(w, d), rows: [[on, along(3, 2.6).map(x => [x, 'window_barred', 'room_drawn'])]] }, { ...left(w, d), rows: [[on, along(3, 2.6).map(x => [x, 'window_barred', 'room_drawn'])]] }, { ...rear(w, d), rows: [[on, along(4, 2.8).map(x => [x, 'window_barred', 'room_drawn'])]] }],
      parts: [gable(w, d, on + STOREY + 0.3, 1.8, 'metal_corrugated', 'brick_old')], props: [pipe(6.3, 0, n, on), put('extractor', 6, 0, 0, 2.6), put('gas_bottles', 4.4, 0.4), put('pallet_stocked', -5.8, 0.9, 12), put('cardboard_stack', 2, 0.6, 20), put('roll_cage', -1.8, 0.6)],
    })
  }
  return places
}
